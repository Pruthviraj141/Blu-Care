import logging
import sqlite3
import time
from typing import Optional, TypedDict

from fastapi import HTTPException
from langchain_core.messages import HumanMessage, SystemMessage
from langgraph.graph import END, StateGraph

from app.core.config import settings
from app.core.llm import get_llm
from app.db.repository import TriageRepository
from app.db.session import SessionLocal
from app.facilities.distance import format_distance
from app.facilities.maps_urls import (
    build_google_maps_directions_url,
    build_google_maps_search_url,
)
from app.facilities.service import FacilitiesService
from app.rag.citation_validator import CitationValidator
from app.rag.context_builder import AssembledEvidenceContext, assemble_medical_context
from app.rag.query_builder import build_medical_query, prepare_retrieval_query
from app.rag.retrieval_service import MedicalRetrievalService
from app.rag.synthesizer import AyurvedicSynthesizer, EvidenceGroundedSynthesizer
from app.services.patient_case import PatientCase
from app.services.patient_lookup import PatientLookupEngine
from app.services.safety_engine import SafetyEngine
from app.services.symptom_agent import SemanticSymptomAgent
from app.services.symptom_extractor import SymptomExtractor

logger = logging.getLogger(__name__)

FACILITY_TRIGGERS = (
    "nearby hospital",
    "nearby clinic",
    "find hospital",
    "find clinic",
    "nearest hospital",
    "nearest clinic",
    "hospitals near me",
    "clinics near me",
    "find nearby hospital",
    "find nearby clinics",
    "find healthcare",
)


class WorkflowState(TypedDict, total=False):
    thread_id: str
    user_id: str
    message: str
    turn_id: int
    action_id: Optional[str]
    condition_id: Optional[str]
    latitude: Optional[float]
    longitude: Optional[float]

    route: str
    recent_messages: list
    query_intent: Optional[str]

    case_dict: dict
    pending_before: Optional[str]
    state_before: dict

    is_emergency: bool
    emergency_data: Optional[dict]

    greeting_reply: Optional[str]
    repeat_ack: Optional[str]
    intake_complete: bool
    next_question: Optional[str]

    medical_query: Optional[str]
    retrieved_documents: list
    evidence_context: Optional[dict]
    assessment_result: Optional[dict]
    validated_citations: list
    persisted_assessment_id: Optional[str]
    has_assessment: bool
    latest_assessment: Optional[dict]

    bot_reply: str
    stage: str
    risk_level: str
    confidence: float
    sources: list
    assessment: Optional[dict]
    actions: list
    symptom_facts: dict
    is_complete: bool
    facilities: list
    external_search: dict
    ayurvedic_guidance: Optional[dict]
    status: Optional[str]

    safety_metrics: Optional[dict]
    extraction_metrics: Optional[dict]
    question_planning_metrics: Optional[dict]
    retrieval_metrics: Optional[dict]
    rerank_metrics: Optional[dict]
    citation_metrics: Optional[dict]


# ---------------------------------------------------------------------
# 1. ENTRY ROUTER (Explicit UI Actions vs Triage Flow)
# ---------------------------------------------------------------------
def entry_router_node(state: WorkflowState) -> dict:
    """Routes explicit button actions immediately; free-text messages always pass through safety first."""
    action_id = state.get("action_id")
    if action_id == "GET_AYURVEDIC_GUIDANCE":
        return {"route": "ayurvedic"}
    if action_id == "FIND_NEARBY_CLINICS":
        return {"route": "clinics"}
    return {"route": "safety_and_context"}


def route_from_entry(state: WorkflowState) -> str:
    return state.get("route", "safety_and_context")


# ---------------------------------------------------------------------
# 2. SAFETY & CONTEXT LOADING NODE (Single DB Read + Red-Flag Check)
# ---------------------------------------------------------------------
def safety_and_context_node(state: WorkflowState) -> dict:
    """Loads session memory once from SQLite and evaluates deterministic emergency rules."""
    db = SessionLocal()
    try:
        session = TriageRepository.get_session(db, state["thread_id"], clerk_user_id=state["user_id"])
        recent_messages = []
        if not session:
            case = PatientCase()
            pending_before = None
            turn_id = 1
        else:
            case = PatientCase(**session.case_state)
            pending_before = session.pending_question
            case.turn_count += 1
            turn_id = case.turn_count
            msgs = TriageRepository.get_messages(db, session.id)
            recent_messages = [{"role": m.role, "content": m.content} for m in msgs]

        latest_ass = TriageRepository.get_latest_assessment(db, state["thread_id"]) if session else None
        latest_ass_json = latest_ass.assessment_json if (latest_ass and latest_ass.assessment_json) else None
        state_before = case.to_summary_dict()
    finally:
        db.close()

    message = state.get("message", "")
    t0 = time.time()
    evaluation = SafetyEngine.evaluate(
        user_message=message,
        primary_symptom=case.primary_symptom.value,
        associated_symptoms=case.associated_symptoms,
    )
    safety_metrics = {
        "duration_s": round(time.time() - t0, 4),
        "is_emergency": evaluation.is_emergency,
        "rule_id": evaluation.rule_id,
        "outcome": evaluation.outcome,
        "ruleset_version": evaluation.ruleset_version,
    }

    base_out = {
        "case_dict": case.model_dump(),
        "pending_before": pending_before,
        "state_before": state_before,
        "turn_id": turn_id,
        "recent_messages": recent_messages,
        "has_assessment": bool(latest_ass_json),
        "latest_assessment": latest_ass_json,
        "safety_metrics": safety_metrics,
    }

    if evaluation.is_emergency:
        base_out.update({
            "is_emergency": True,
            "route": "emergency_response",
            "emergency_data": {
                "risk_level": "emergency",
                "emergency_message": evaluation.emergency_message,
                "rule_id": evaluation.rule_id,
                "outcome": evaluation.outcome,
            },
        })
        return base_out

    # Free-text hospital discovery runs ONLY after passing the emergency check
    msg_lower = (message or "").strip().lower()
    if any(trigger in msg_lower for trigger in FACILITY_TRIGGERS):
        base_out.update({"is_emergency": False, "route": "facilities_service"})
        return base_out

    base_out.update({"is_emergency": False, "route": "intake_and_plan"})
    return base_out


def route_after_safety(state: WorkflowState) -> str:
    return state.get("route", "intake_and_plan")


# ---------------------------------------------------------------------
# 3. EMERGENCY RESPONSE NODE
# ---------------------------------------------------------------------
def emergency_response_node(state: WorkflowState) -> dict:
    """Returns immediate 112/108 warning and persists emergency turn."""
    db = SessionLocal()
    try:
        emergency_data = state.get("emergency_data") or {}
        bot_reply = emergency_data.get("emergency_message") or (
            "🚨 **EMERGENCY WARNING: Immediate Medical Attention Required**\n\n"
            "Your reported symptoms indicate a potential high-risk medical condition requiring prompt emergency evaluation.\n\n"
            "Please dial 112 (National Emergency) or 108 (Ambulance), or visit the nearest hospital emergency room immediately."
        )
        TriageRepository.add_message(db, state["thread_id"], "user", state["message"], turn_id=state["turn_id"])
        TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=state["turn_id"])
        TriageRepository.update_session_state(
            db,
            session_id=state["thread_id"],
            clerk_user_id=state["user_id"],
            case_state=state["case_dict"],
            pending_question=None,
            status="emergency",
        )
        case = PatientCase(**state["case_dict"])
        return {
            "bot_reply": bot_reply,
            "stage": "emergency",
            "risk_level": emergency_data.get("risk_level", "emergency"),
            "confidence": 1.0,
            "sources": [],
            "assessment": None,
            "actions": [],
            "symptom_facts": case.to_summary_dict(),
            "is_complete": True,
        }
    finally:
        db.close()


# ---------------------------------------------------------------------
# 4. UNIFIED INTAKE & PLANNING NODE (Extract + Plan Next Step)
# ---------------------------------------------------------------------
def _merge_extracted_facts(case: PatientCase, message: str, turn_id: int) -> None:
    """Extracts novel symptom details via LLM when deterministic lookup did not resolve."""
    extracted = SymptomExtractor.extract(message, current_facts=case.to_summary_dict())
    if extracted.symptoms:
        for sym_item in extracted.symptoms:
            case.add_or_update_symptom(
                name=sym_item.name,
                status=sym_item.status,
                duration=sym_item.duration or extracted.duration,
                severity=sym_item.severity or extracted.severity,
                original_wording=sym_item.original_wording,
                turn_id=turn_id,
            )
    elif extracted.primary_symptom:
        case.add_or_update_symptom(
            name=extracted.primary_symptom,
            status="present",
            duration=extracted.duration,
            severity=extracted.severity,
            original_wording=extracted.original_wording,
            turn_id=turn_id,
        )

    target_sym = (case.pending_target.symptom if case.pending_target else None) or case.primary_symptom.value
    if extracted.duration:
        if target_sym:
            case.add_or_update_symptom(name=str(target_sym), duration=extracted.duration, turn_id=turn_id)
        if case.pending_target:
            case.resolve_pending_question(answer_value=extracted.duration, turn_id=turn_id)

    if extracted.severity:
        if target_sym:
            case.add_or_update_symptom(name=str(target_sym), severity=extracted.severity, turn_id=turn_id)
        if case.pending_target:
            case.resolve_pending_question(answer_value=extracted.severity, turn_id=turn_id)

    for sym in extracted.associated_symptoms:
        case.add_or_update_symptom(name=sym, status="present", turn_id=turn_id)
    for den in extracted.denied_symptoms:
        case.add_or_update_symptom(name=den, status="absent", turn_id=turn_id)


def _apply_semantic_extraction(case: PatientCase, message: str, turn_id: int) -> bool:
    """Runs SemanticSymptomAgent and merges symptoms, declines, and RAG semantic keywords into case."""
    ext = SemanticSymptomAgent.analyze_turn(message, case, pending_question=case.pending_question)
    if not ext:
        return False

    merged_any = False
    for sym in ext.present_symptoms:
        norm = case.normalize_symptom_name(sym) or sym.strip().lower()
        if norm:
            case.add_or_update_symptom(
                name=norm,
                status="present",
                duration=ext.duration,
                severity=ext.severity,
                measured_value=ext.measured_temperature if "fever" in norm else None,
                original_wording=sym,
                turn_id=turn_id,
            )
            merged_any = True

    for sym in ext.absent_symptoms:
        norm = case.normalize_symptom_name(sym) or sym.strip().lower()
        if norm:
            case.add_or_update_symptom(name=norm, status="absent", turn_id=turn_id)
            merged_any = True

    if ext.duration:
        case.update_single_fact("duration", ext.duration, "provided", turn_id=turn_id)
    if ext.severity:
        case.update_single_fact("severity", ext.severity, "provided", turn_id=turn_id)
    if ext.measured_temperature:
        case.measured_temperature = ext.measured_temperature
        if ext.measured_temperature == "Not measured" and "measured_temperature" not in case.declined_fields:
            case.declined_fields.append("measured_temperature")

    if ext.semantic_rag_keywords:
        existing = {k.lower() for k in (case.semantic_keywords or [])}
        for kw in ext.semantic_rag_keywords:
            clean_kw = kw.strip()
            if clean_kw and clean_kw.lower() not in existing:
                case.semantic_keywords.append(clean_kw)
                existing.add(clean_kw.lower())
        case.semantic_keywords = case.semantic_keywords[-12:]

    if ext.answered_or_declined_pending and case.pending_target:
        field_name = case.pending_target.field or case.pending_target.category
        if field_name and field_name not in case.declined_fields:
            case.declined_fields.append(field_name)
        case.resolve_pending_question(answer_value=ext.measured_temperature or message.strip() or "Declined", turn_id=turn_id)
        merged_any = True

    return merged_any


def intake_and_plan_node(state: WorkflowState) -> dict:
    """Extracts symptoms, detects intent once, and decides: ask question, follow-up, or diagnose."""
    t0 = time.time()
    case = PatientCase(**state["case_dict"])
    message = state.get("message", "")
    turn_id = state.get("turn_id", 1)

    # 1. Greeting check
    greeting_reply = PatientLookupEngine.check_greeting(message, case)
    if greeting_reply:
        case.record_question_asked(
            category="primary_symptom",
            question_text=greeting_reply,
            field="primary_symptom",
            turn_id=turn_id,
        )
        return {
            "case_dict": case.model_dump(),
            "intake_complete": False,
            "next_question": greeting_reply,
            "route": "ask_one_question",
            "extraction_metrics": {"duration_s": round(time.time() - t0, 4), "is_greeting": True},
        }

    # 2. Single intent classification pass
    _, _, query_intent = prepare_retrieval_query(
        message,
        case=case,
        conversation_history=state.get("recent_messages"),
    )

    # 3. Post-assessment follow-up chat (if user adds new symptoms, re-run RAG with updated case!)
    if state.get("has_assessment") and case.intake_status == "complete":
        merged_followup = PatientLookupEngine.inspect_and_merge_new_symptoms(message, case, turn_id=turn_id)
        sem_followup = _apply_semantic_extraction(case, message, turn_id=turn_id)
        if merged_followup or sem_followup:
            return {
                "case_dict": case.model_dump(),
                "intake_complete": True,
                "next_question": None,
                "query_intent": query_intent,
                "route": "retrieve_and_assess",
                "question_planning_metrics": {"duration_s": round(time.time() - t0, 4), "reason": "post_assessment_new_symptom_reassess"},
            }
        if any(
            kw in message.lower() for kw in ("actually", "started", "days", "hours", "weeks", "no ", "not ", "also ")
        ):
            _merge_extracted_facts(case, message, turn_id)
        return {
            "case_dict": case.model_dump(),
            "intake_complete": True,
            "next_question": None,
            "query_intent": query_intent,
            "route": "post_assessment_chat",
            "question_planning_metrics": {"duration_s": round(time.time() - t0, 4), "reason": "post_assessment_followup"},
        }

    # 4. Standalone educational / differential query -> direct RAG
    if query_intent in ("direct_knowledge", "differential_diagnosis", "out_of_corpus", "ayurvedic_guidance"):
        case.intake_status = "complete"
        case.pending_question = None
        case.pending_target = None
        return {
            "case_dict": case.model_dump(),
            "intake_complete": True,
            "next_question": None,
            "query_intent": query_intent,
            "route": "retrieve_and_assess",
            "question_planning_metrics": {"duration_s": round(time.time() - t0, 4), "reason": "educational_query_direct_rag"},
        }

    # 5. Repeated symptom check
    repeat_ack = PatientLookupEngine.check_already_recorded_symptom(message, case, turn_id=turn_id)
    if repeat_ack:
        return {
            "case_dict": case.model_dump(),
            "intake_complete": False,
            "next_question": repeat_ack,
            "route": "ask_one_question",
            "extraction_metrics": {"duration_s": round(time.time() - t0, 4), "is_repeat": True},
        }

    # 6. Deterministic lookup + combined regex + SemanticSymptomAgent extraction
    answered = PatientLookupEngine.try_deterministic_answer(message, case, turn_id=turn_id)
    merged = PatientLookupEngine.inspect_and_merge_new_symptoms(message, case, turn_id=turn_id)
    # Skip extra LLM call on short deterministic replies ("3 days", "mild", "6/10", "no") already handled cleanly
    is_short_deterministic = answered and len((message or "").split()) <= 4 and not merged
    sem_merged = False if is_short_deterministic else _apply_semantic_extraction(case, message, turn_id=turn_id)
    merged = merged or sem_merged
    # Also extract duration/severity/temperature even when user answered an associated-symptoms or combined prompt
    if case.primary_symptom and case.primary_symptom.value:
        p_sym = str(case.primary_symptom.value)
        dur = PatientLookupEngine.extract_duration_string(message)
        sev = PatientLookupEngine.extract_severity_string(message)
        temp = PatientLookupEngine.extract_measured_temperature(message)
        if dur or sev or temp:
            case.add_or_update_symptom(
                name=p_sym,
                duration=dur,
                severity=sev,
                measured_value=temp,
                turn_id=turn_id,
            )
            if temp:
                case.measured_temperature = temp
            if dur:
                case.update_single_fact("duration", dur, "provided", turn_id=turn_id)
            if sev:
                case.update_single_fact("severity", sev, "provided", turn_id=turn_id)
    if not answered and not merged:
        _merge_extracted_facts(case, message, turn_id)

    # 7. Adaptive question planning (without redundant Qdrant round-trips)
    is_complete, next_question = PatientLookupEngine.select_next_adaptive_question(case, turn_id=turn_id)
    if not is_complete and next_question:
        return {
            "case_dict": case.model_dump(),
            "intake_complete": False,
            "next_question": next_question,
            "route": "ask_one_question",
            "extraction_metrics": {
                "duration_s": round(time.time() - t0, 4),
                "symptoms_count": len(case.symptoms),
                "has_primary": bool(case.primary_symptom.value),
            },
            "question_planning_metrics": {"duration_s": round(time.time() - t0, 4), "planned": True, "is_complete": False},
        }

    case.intake_status = "complete"
    case.pending_question = None
    case.pending_target = None
    return {
        "case_dict": case.model_dump(),
        "intake_complete": True,
        "next_question": None,
        "query_intent": query_intent,
        "route": "retrieve_and_assess",
        "extraction_metrics": {
            "duration_s": round(time.time() - t0, 4),
            "symptoms_count": len(case.symptoms),
            "has_primary": bool(case.primary_symptom.value),
        },
        "question_planning_metrics": {"duration_s": round(time.time() - t0, 4), "planned": False, "is_complete": True},
    }


def route_after_intake(state: WorkflowState) -> str:
    return state.get("route", "ask_one_question")


# ---------------------------------------------------------------------
# 5. ASK ONE QUESTION NODE
# ---------------------------------------------------------------------
def ask_one_question_node(state: WorkflowState) -> dict:
    """Persists the next clarifying question and pauses turn for patient reply."""
    db = SessionLocal()
    try:
        case = PatientCase(**state["case_dict"])
        bot_reply = state.get("next_question") or "What symptoms are you experiencing?"
        TriageRepository.add_message(db, state["thread_id"], "user", state["message"], turn_id=state["turn_id"])
        TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=state["turn_id"])
        TriageRepository.update_session_state(
            db,
            session_id=state["thread_id"],
            clerk_user_id=state["user_id"],
            case_state=case.model_dump(),
            pending_question=case.pending_question,
            status="intake",
        )
        return {
            "bot_reply": bot_reply,
            "stage": "intake",
            "risk_level": "not_assessed",
            "confidence": 0.90,
            "sources": [],
            "assessment": None,
            "actions": [],
            "symptom_facts": case.to_summary_dict(),
            "is_complete": False,
        }
    finally:
        db.close()


# ---------------------------------------------------------------------
# 6. UNIFIED RAG RETRIEVAL, SYNTHESIS & CITATION VALIDATION NODE
# ---------------------------------------------------------------------
def retrieve_and_assess_node(state: WorkflowState) -> dict:
    """Runs Qdrant retrieval + cross-encoder rerank, context assembly, LLM synthesis, and citation validation."""
    t0 = time.time()
    case = PatientCase(**state["case_dict"])
    message = state.get("message", "")
    dense_query, rerank_query, query_intent = prepare_retrieval_query(
        message,
        case=case,
        conversation_history=state.get("recent_messages"),
    )

    retrieval_result = MedicalRetrievalService.retrieve(
        dense_query=dense_query,
        limit=settings.final_k,
        rerank_query=rerank_query,
    )
    docs = retrieval_result.documents
    doc_ids = [d.metadata.get("document_id") or d.metadata.get("id") for d in docs if hasattr(d, "metadata")]
    valid_ids = [did for did in doc_ids if did]

    evidence_ctx = assemble_medical_context(docs)
    sources = evidence_ctx.sources

    # Synthesize assessment or direct educational answer
    if query_intent in ("direct_knowledge", "differential_diagnosis", "out_of_corpus"):
        direct_resp = EvidenceGroundedSynthesizer.generate_direct_knowledge_response(
            user_query=message,
            context=evidence_ctx,
        )
        assessment_data = {
            "direct_response": direct_resp,
            "is_direct": True,
            "sources": sources,
        }
        summary_text = direct_resp
    else:
        assessment = EvidenceGroundedSynthesizer.synthesize(case, evidence_ctx)
        assessment_data = assessment.model_dump()
        summary_text = assessment_data.get("case_summary", "")

    # Validate citations inline
    val_res = CitationValidator.validate(summary_text, sources)
    valid_source_ids = {s.get("document_id") for s in sources if s.get("document_id")}
    valid_source_ids.update({f"[{s.get('document_id')}]" for s in sources if s.get("document_id")})
    valid_source_ids.update({f"[{s.get('ref_id')}]" for s in sources if s.get("ref_id")})

    return {
        "medical_query": dense_query,
        "query_intent": query_intent,
        "retrieved_documents": docs,
        "evidence_context": {
            "formatted_context": evidence_ctx.formatted_context,
            "sources": sources,
            "total_tokens_approx": evidence_ctx.total_tokens_approx,
        },
        "assessment_result": assessment_data,
        "validated_citations": list(valid_source_ids),
        "retrieval_metrics": {
            "query": dense_query,
            "rerank_query": rerank_query,
            "intent": query_intent,
            "duration_s": round(time.time() - t0, 4),
            "status": retrieval_result.status,
            "chunks_retrieved": len(docs),
            "document_ids": valid_ids,
        },
        "rerank_metrics": {"chunks_count": len(docs), "selected_doc_ids": valid_ids},
        "citation_metrics": {
            "valid_citations_count": len(val_res.referenced_sources),
            "unsupported_citations_count": len(val_res.unsupported_citations),
            "is_valid": val_res.is_valid,
        },
    }


# ---------------------------------------------------------------------
# 7. SAVE & RESPOND NODE (Single DB Write + Crisp Response Formatting)
# ---------------------------------------------------------------------
def save_and_respond_node(state: WorkflowState) -> dict:
    """Persists the assessment and messages in one transaction and returns the formatted response."""
    db = SessionLocal()
    try:
        case = PatientCase(**state["case_dict"])
        assessment_data = state.get("assessment_result") or {}
        raw_ctx = state.get("evidence_context") or {}
        raw_sources = raw_ctx.get("sources", [])
        source_ids = [s["document_id"] for s in raw_sources if "document_id" in s]

        persisted_id = None
        try:
            persisted = TriageRepository.save_assessment(
                db=db,
                session_id=state["thread_id"],
                user_id=state["user_id"],
                assessment_json=assessment_data,
                evidence_source_ids=source_ids,
                assessment_version="2.0.0",
                safety_ruleset_version=settings.safety_ruleset_version,
                rag_configuration_version="2.0.0",
            )
            persisted_id = persisted.id
        except Exception as e:
            logger.error("Failed to persist assessment: %s", e)

        sources = [
            {
                "title": s.get("title", "Clinical Reference"),
                "id": s.get("document_id", "REF-01"),
                "ref_id": s.get("ref_id", ""),
                "tag": s.get("publisher", "WHO")[:15],
                "url": s.get("url"),
                "score": s.get("score"),
            }
            for s in raw_sources
        ]

        if assessment_data.get("is_direct"):
            bot_reply = assessment_data.get("direct_response", "")
            actions = [
                {"id": "GET_AYURVEDIC_GUIDANCE", "label": "Explore Ayurvedic guidance", "condition_id": "general-guidance"},
                {"id": "FIND_NEARBY_CLINICS", "label": "Find nearby clinics", "condition_id": "general-guidance"},
            ]
            return {
                "persisted_assessment_id": persisted_id,
                "bot_reply": bot_reply,
                "stage": "complete",
                "risk_level": "informational",
                "confidence": 0.95,
                "sources": sources,
                "assessment": None,
                "actions": actions,
                "symptom_facts": case.to_summary_dict(),
                "is_complete": True,
            }

        conditions = assessment_data.get("possible_conditions", [])
        top_condition = conditions[0]["name"] if conditions else "your symptoms"
        summary_text = (assessment_data.get("case_summary") or "").strip()

        reply_parts = []
        if conditions:
            reply_parts.append(f"**Most Likely Match:** **{top_condition}**")
        if summary_text:
            reply_parts.append(summary_text)
        reply_parts.append("")

        if conditions:
            reply_parts.append("**Ranked Possibilities:**")
            for idx, cond in enumerate(conditions, 1):
                cites = " ".join(cond.get("supporting_evidence_ids", []))
                care = f" ({cond.get('recommended_care_setting')})" if cond.get("recommended_care_setting") else ""
                reply_parts.append(f"{idx}. **{cond.get('name')}**{care} — {cond.get('explanation')} {cites}".strip())
            reply_parts.append("")

        recommended_actions = assessment_data.get("recommended_actions", [])
        if recommended_actions:
            reply_parts.append("**Next Steps:**")
            for act in recommended_actions[:3]:
                cites = " ".join(act.get("supporting_evidence_ids", []))
                reply_parts.append(f"- {act.get('action')} {cites}".strip())
            reply_parts.append("")

        warning_signs = assessment_data.get("warning_signs", [])
        if warning_signs:
            reply_parts.append("**⚠️ Seek Urgent Care If:** " + "; ".join(warning_signs[:3]))
            reply_parts.append("")

        if conditions:
            reply_parts.append(
                f"You can now **Find nearby {top_condition} hospitals & clinics** or **Explore Ayurvedic guidance** below."
            )
        reply_parts.append(
            f"*{assessment_data.get('disclaimer', 'BluCare+ is an AI clinical decision-support tool. Consult a licensed physician for medical diagnosis.')}*"
        )
        bot_reply = "\n".join(reply_parts)

        primary_cond_id = conditions[0]["condition_id"] if conditions else "general-assessment"
        actions = [
            {"id": "GET_AYURVEDIC_GUIDANCE", "label": "Explore Ayurvedic guidance", "condition_id": primary_cond_id},
            {"id": "FIND_NEARBY_CLINICS", "label": "Find nearby clinics", "condition_id": primary_cond_id},
        ]

        structured_assessment = {
            "case_summary": assessment_data.get("case_summary", ""),
            "possible_conditions": conditions,
            "recommended_actions": recommended_actions,
            "warning_signs": warning_signs,
            "sources": sources,
            "evidence_limitations": assessment_data.get("evidence_limitations", []),
        }

        TriageRepository.add_message(db, state["thread_id"], "user", state["message"], turn_id=state["turn_id"])
        TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=state["turn_id"])
        TriageRepository.update_session_state(
            db,
            session_id=state["thread_id"],
            clerk_user_id=state["user_id"],
            case_state=case.model_dump(),
            pending_question=None,
            status="completed",
        )

        return {
            "persisted_assessment_id": persisted_id,
            "bot_reply": bot_reply,
            "stage": "post_prediction",
            "risk_level": "low",
            "confidence": 0.90 if not assessment_data.get("is_insufficient_evidence") else 0.50,
            "sources": sources,
            "assessment": structured_assessment,
            "actions": actions,
            "symptom_facts": case.to_summary_dict(),
            "is_complete": True,
        }
    finally:
        db.close()


# ---------------------------------------------------------------------
# 8. POST-ASSESSMENT ACTION A: AYURVEDIC GUIDANCE NODE
# ---------------------------------------------------------------------
def ayurvedic_guidance_node(state: WorkflowState) -> dict:
    db = SessionLocal()
    try:
        session = TriageRepository.get_session(db, state["thread_id"], clerk_user_id=state["user_id"])
        case = PatientCase(**(session.case_state if session else {}))
        case.turn_count += 1
        turn_id = case.turn_count
        condition_id = state.get("condition_id")

        latest_assessment = TriageRepository.get_latest_assessment(db, state["thread_id"])
        conds = (
            latest_assessment.assessment_json.get("possible_conditions", [])
            if latest_assessment and latest_assessment.assessment_json
            else []
        )

        valid_conditions = [c.get("condition_id") for c in conds if c.get("condition_id")]
        condition_name = next((c.get("name") for c in conds if c.get("condition_id") == condition_id), None)

        # Gracefully resolve generic/missing condition_id instead of failing with HTTP 400
        if not condition_name:
            if conds:
                condition_id = conds[0].get("condition_id") or "general-assessment"
                condition_name = conds[0].get("name")
            else:
                present = [v.name for v in case.symptoms.values() if v.status == "present"]
                condition_id = condition_id or "general-assessment"
                condition_name = ", ".join(present) if present else (str(case.primary_symptom.value) if case.primary_symptom and case.primary_symptom.value else "General Symptoms")

        present_terms = " ".join(v.name for v in case.symptoms.values() if v.status == "present")
        query = f"Ayurvedic clinical guidance traditional diet herbal {condition_name} {present_terms}".strip()
        retrieval_res = MedicalRetrievalService.retrieve(query, limit=10, score_threshold=0.15)
        ayu_docs = [
            d for d in retrieval_res.documents
            if d.metadata.get("clinical_topic", "").startswith("Complementary") or "AYU" in d.metadata.get("document_id", "")
        ]
        # Fallback: scroll AYU-* docs directly from Qdrant if dense search top-10 missed them
        if not ayu_docs:
            from app.rag.store import get_qdrant_client
            from langchain_core.documents import Document
            pts, _ = get_qdrant_client().scroll(settings.qdrant_collection_name, limit=30, with_payload=True)
            ayu_docs = [
                Document(page_content=p.payload.get("page_content", ""), metadata=p.payload.get("metadata", {}))
                for p in pts
                if "AYU-" in str((p.payload or {}).get("metadata", {}).get("document_id", ""))
            ][:3]
        if not ayu_docs:
            ayu_docs = retrieval_res.documents[:2]

        context_text = "\n\n".join([f"[{d.metadata.get('document_id', 'AYU-REF')}] {d.page_content}" for d in ayu_docs])
        source_ids = [d.metadata.get("document_id", "AYU-REF") for d in ayu_docs]

        guidance = AyurvedicSynthesizer.synthesize_guidance(
            condition_id=condition_id,
            condition_name=condition_name,
            case=case,
            context_text=context_text,
            source_ids=source_ids,
        )

        diet_items = [x.strip() for x in (guidance.dietary_and_lifestyle_care or []) if isinstance(x, str) and x.strip()]
        herb_items = [x.strip() for x in (guidance.traditional_herbal_wellness or []) if isinstance(x, str) and x.strip()]
        safety_items = [x.strip() for x in (guidance.safety_and_contraindications or []) if isinstance(x, str) and x.strip()]

        reply_parts = [
            f"🌿 **Ayurvedic Care for {guidance.condition_name}** (*{guidance.traditional_classification}*)\n",
        ]
        if diet_items:
            reply_parts.append("**Diet & Lifestyle:** " + " • ".join(diet_items[:3]))
        if herb_items:
            reply_parts.append("**Herbal Support:** " + " • ".join(herb_items[:3]))
        if safety_items:
            reply_parts.append("**⚠️ Contraindications & Precautions:** " + " • ".join(safety_items[:2]))
        if guidance.citations:
            reply_parts.append(f"**Sources:** {', '.join(guidance.citations)}")
        reply_parts.append(f"*{guidance.clinical_disclaimer}*")
        bot_reply = "\n\n".join(reply_parts)

        sources = [
            {
                "title": d.metadata.get("title", "Ayurvedic Pharmacopoeia"),
                "id": d.metadata.get("document_id", "AYU-01"),
                "tag": d.metadata.get("publisher", "Ministry of AYUSH")[:15],
            }
            for d in ayu_docs
        ]

        TriageRepository.add_message(db, state["thread_id"], "user", f"[Selected Action: Explore Ayurvedic Guidance for {condition_name}]", turn_id=turn_id)
        TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=turn_id)

        return {
            "bot_reply": bot_reply,
            "stage": "post_prediction",
            "risk_level": "low",
            "confidence": 0.90,
            "sources": sources,
            "assessment": None,
            "actions": [],
            "symptom_facts": case.to_summary_dict(),
            "is_complete": True,
            "ayurvedic_guidance": {
                "condition_name": guidance.condition_name,
                "traditional_classification": guidance.traditional_classification,
                "dietary_and_lifestyle_care": guidance.dietary_and_lifestyle_care,
                "traditional_herbal_wellness": guidance.traditional_herbal_wellness,
                "safety_and_contraindications": guidance.safety_and_contraindications,
                "citations": guidance.citations,
                "evidence_limitations": guidance.evidence_limitations,
                "clinical_disclaimer": guidance.clinical_disclaimer,
            },
        }
    finally:
        db.close()


# ---------------------------------------------------------------------
# 9. POST-ASSESSMENT ACTION B: FIND NEARBY HOSPITALS & CLINICS NODE
# ---------------------------------------------------------------------
def facilities_service_node(state: WorkflowState) -> dict:
    db = SessionLocal()
    try:
        session = TriageRepository.get_session(db, state["thread_id"], clerk_user_id=state["user_id"])
        case = PatientCase(**(session.case_state if session else {}))
        case.turn_count += 1
        turn_id = case.turn_count
        condition_id = state.get("condition_id")

        latest_assessment = TriageRepository.get_latest_assessment(db, state["thread_id"])
        condition_name = "general healthcare evaluation"
        if latest_assessment and latest_assessment.assessment_json:
            conds = latest_assessment.assessment_json.get("possible_conditions", [])
            if not condition_id and conds:
                condition_id = conds[0].get("condition_id")
            for c in conds:
                if c.get("condition_id") == condition_id:
                    condition_name = c.get("name") or condition_name
                    break
            if condition_name == "general healthcare evaluation" and conds:
                condition_name = conds[0].get("name", "general healthcare evaluation")

        lat = state.get("latitude")
        lng = state.get("longitude")

        if lat is None or lng is None:
            gmaps_search_url = "https://www.google.com/maps/search/?api=1&query=clinics+and+hospitals+near+me"
            bot_reply = (
                f"### 📍 Location Permission Required for Nearby Facility Discovery\n\n"
                f"To find genuine clinics and hospitals near you for **{condition_name}**, BluCare+ requires your location coordinates.\n\n"
                f"1. **Allow Location**: Please ensure location access is enabled in your browser, then retry finding nearby clinics.\n"
                f"2. **Direct Search**: You can also search directly on Google Maps: [🔍 Search Nearby Clinics & Hospitals on Google Maps]({gmaps_search_url})\n\n"
                f"*BluCare+ prioritizes user privacy and never stores your exact GPS coordinates without your permission.*"
            )
            TriageRepository.add_message(db, state["thread_id"], "user", f"[Selected Action: Find Nearby Clinics for {condition_name}]", turn_id=turn_id)
            TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=turn_id)
            db.commit()
            return {
                "bot_reply": bot_reply,
                "facilities": [],
                "external_search": {
                    "google_maps_clinics": gmaps_search_url,
                    "google_maps_hospitals": gmaps_search_url,
                },
                "status": "location_required",
            }

        nearby_res = FacilitiesService().search_nearby(
            lat=lat,
            lng=lng,
            radius=5000,
            limit=5,
            category="all",
            condition_name=condition_name,
        )
        top_5 = (nearby_res.facilities or [])[:5]

        reply_parts = [
            "### 🏥 Top 5 Nearest Healthcare Facilities",
            f"Searching around location ({lat:.4f}° N, {lng:.4f}° E) for medical facilities regarding **{condition_name}**:\n",
        ]
        if top_5:
            reply_parts.append("**Verified Facilities (Ranked Nearest First):**\n")
            for idx, fac in enumerate(top_5, 1):
                dist = format_distance(fac.distance_meters)
                cat_tag = f" [{fac.category.title()}]" if fac.category else ""
                phone = f" | 📞 {fac.phone}" if fac.phone else ""
                addr = f"\n   - *Address*: {fac.address}" if fac.address else ""
                nav_link = f" [🗺️ Directions]({fac.directions_url or fac.maps_url})" if (fac.directions_url or fac.maps_url) else ""
                reply_parts.append(f"{idx}. **{fac.name}**{cat_tag} (~{dist} away{phone}){addr}{nav_link}\n")
        else:
            reply_parts.append(
                "No verified medical facilities were discovered within 5 km of your coordinates. "
                "You can explore broader Google Maps listings below.\n"
            )

        gmaps_clinics_url = build_google_maps_search_url(lat, lng, "clinics")
        gmaps_hospitals_url = build_google_maps_search_url(lat, lng, "hospitals")
        reply_parts.append("\n**Explore Verified Local Listings on Google Maps:**")
        reply_parts.append(f"- [🔍 Search Nearby Clinics on Google Maps]({gmaps_clinics_url})")
        reply_parts.append(f"- [🏥 Search Nearby Hospitals on Google Maps]({gmaps_hospitals_url})\n")
        reply_parts.append("*Straight-line distances are approximate. Tap Directions for live GPS turn-by-turn navigation.*")
        bot_reply = "\n".join(reply_parts)

        TriageRepository.add_message(db, state["thread_id"], "user", f"[Selected Action: Find Nearby Clinics for {condition_name}]", turn_id=turn_id)
        TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=turn_id)

        facilities_data = [
            {
                "id": getattr(fac, "id", None) or f"fac_{idx}",
                "name": fac.name or f"Verified {fac.category.title()}",
                "category": fac.category,
                "latitude": fac.latitude,
                "longitude": fac.longitude,
                "distance_meters": fac.distance_meters,
                "distance_formatted": format_distance(fac.distance_meters),
                "address": fac.address,
                "phone": fac.phone,
                "opening_hours": fac.opening_hours,
                "emergency": fac.emergency,
                "specialty": getattr(fac, "specialty", None),
                "rating": getattr(fac, "rating", None),
                "review_count": getattr(fac, "review_count", None),
                "maps_url": fac.maps_url,
                "directions_url": fac.directions_url or build_google_maps_directions_url(fac.latitude, fac.longitude),
            }
            for idx, fac in enumerate(top_5, 1)
        ]

        return {
            "bot_reply": bot_reply,
            "stage": "post_prediction",
            "risk_level": "low",
            "confidence": 0.95,
            "sources": [],
            "assessment": None,
            "actions": [],
            "symptom_facts": case.to_summary_dict(),
            "is_complete": True,
            "facilities": facilities_data,
            "external_search": {
                "google_maps_clinics": gmaps_clinics_url,
                "google_maps_hospitals": gmaps_hospitals_url,
                "google_maps": {"clinics_url": gmaps_clinics_url, "hospitals_url": gmaps_hospitals_url},
            },
        }
    finally:
        db.close()


# ---------------------------------------------------------------------
# 10. POST-ASSESSMENT FOLLOW-UP CHAT NODE (Session-Scoped Memory Only)
# ---------------------------------------------------------------------
def post_assessment_chat_node(state: WorkflowState) -> dict:
    db = SessionLocal()
    try:
        case = PatientCase(**state["case_dict"])
        user_msg = (state.get("message") or "").strip()
        latest_ass = state.get("latest_assessment") or {}
        conditions = latest_ass.get("possible_conditions", [])
        top_cond = conditions[0] if conditions else {}
        top_cond_name = top_cond.get("name", "your reported condition")
        top_cond_id = top_cond.get("condition_id", "general-assessment")

        docs = []
        try:
            retrieval_res = MedicalRetrievalService.retrieve(f"{top_cond_name} {user_msg}", limit=3)
            docs = retrieval_res.documents or []
        except Exception as e:
            logger.debug(f"Follow-up retrieval skipped: {e}")

        evidence_text = "\n".join(f"[{d.metadata.get('document_id', 'REF')}] {d.page_content[:500]}" for d in docs)
        recent = (state.get("recent_messages") or [])[-6:]
        history_text = "\n".join(f"{m.get('role', 'user').upper()}: {m.get('content', '')[:300]}" for m in recent)

        system_prompt = (
            "You are BluCare+, a concise clinical decision-support assistant. "
            "Answer the patient's follow-up question using ONLY this chat's memory (their reported symptoms, "
            "the ranked condition from this session, recent turns, and the retrieved evidence below). "
            "Keep your reply short, clear, and easy to read (2-4 crisp sentences or short bullets). "
            "Do not prescribe specific prescription dosages. Remind them to consult a doctor if symptoms worsen."
        )
        user_prompt = (
            f"Session Symptoms: {case.to_summary_dict()}\n"
            f"Ranked Top Condition: {top_cond_name} ({top_cond.get('explanation', '')})\n"
            f"Recent Chat History:\n{history_text}\n\n"
            f"Retrieved Evidence:\n{evidence_text or 'No extra chunks retrieved.'}\n\n"
            f"Patient Follow-up Question: {user_msg}"
        )

        try:
            llm = get_llm(temperature=0.2)
            resp = llm.invoke([SystemMessage(content=system_prompt), HumanMessage(content=user_prompt)])
            bot_reply = (resp.content or "").strip()
        except Exception as e:
            logger.warning(f"Post-assessment follow-up LLM call failed: {e}")
            bot_reply = (
                f"Based on your assessment for **{top_cond_name}**, please monitor your symptoms closely, "
                "stay hydrated, and consult a physician if symptoms persist or worsen."
            )

        sources = [
            {
                "title": d.metadata.get("title", "Clinical Reference"),
                "id": d.metadata.get("document_id", "REF-01"),
                "tag": d.metadata.get("publisher", "WHO")[:15],
                "url": d.metadata.get("url"),
            }
            for d in docs
        ]
        actions = [
            {"id": "GET_AYURVEDIC_GUIDANCE", "label": "Explore Ayurvedic guidance", "condition_id": top_cond_id},
            {"id": "FIND_NEARBY_CLINICS", "label": f"Find nearby {top_cond_name} hospitals", "condition_id": top_cond_id},
        ]

        TriageRepository.add_message(db, state["thread_id"], "user", user_msg, turn_id=state["turn_id"])
        TriageRepository.add_message(db, state["thread_id"], "assistant", bot_reply, turn_id=state["turn_id"])
        TriageRepository.update_session_state(
            db,
            session_id=state["thread_id"],
            clerk_user_id=state["user_id"],
            case_state=case.model_dump(),
            pending_question=None,
            status="completed",
        )

        return {
            "bot_reply": bot_reply,
            "stage": "post_prediction",
            "risk_level": "low",
            "confidence": 0.90,
            "sources": sources,
            "assessment": None,
            "actions": actions,
            "symptom_facts": case.to_summary_dict(),
            "is_complete": True,
        }
    finally:
        db.close()


# ---------------------------------------------------------------------
# 11. BUILD & COMPILE STREAMLINED WORKFLOW
# ---------------------------------------------------------------------
def build_triage_graph():
    workflow = StateGraph(WorkflowState)

    workflow.add_node("entry_router", entry_router_node)
    workflow.add_node("safety_and_context", safety_and_context_node)
    workflow.add_node("emergency_response", emergency_response_node)
    workflow.add_node("intake_and_plan", intake_and_plan_node)
    workflow.add_node("ask_one_question", ask_one_question_node)
    workflow.add_node("retrieve_and_assess", retrieve_and_assess_node)
    workflow.add_node("save_and_respond", save_and_respond_node)
    workflow.add_node("ayurvedic_action", ayurvedic_guidance_node)
    workflow.add_node("facilities_service", facilities_service_node)
    workflow.add_node("post_assessment_chat", post_assessment_chat_node)

    workflow.set_entry_point("entry_router")

    workflow.add_conditional_edges(
        "entry_router",
        route_from_entry,
        {
            "ayurvedic": "ayurvedic_action",
            "clinics": "facilities_service",
            "safety_and_context": "safety_and_context",
        },
    )

    workflow.add_conditional_edges(
        "safety_and_context",
        route_after_safety,
        {
            "emergency_response": "emergency_response",
            "facilities_service": "facilities_service",
            "intake_and_plan": "intake_and_plan",
        },
    )

    workflow.add_conditional_edges(
        "intake_and_plan",
        route_after_intake,
        {
            "ask_one_question": "ask_one_question",
            "post_assessment_chat": "post_assessment_chat",
            "retrieve_and_assess": "retrieve_and_assess",
        },
    )

    workflow.add_edge("retrieve_and_assess", "save_and_respond")
    workflow.add_edge("save_and_respond", END)
    workflow.add_edge("emergency_response", END)
    workflow.add_edge("ask_one_question", END)
    workflow.add_edge("ayurvedic_action", END)
    workflow.add_edge("facilities_service", END)
    workflow.add_edge("post_assessment_chat", END)

    try:
        from langgraph.checkpoint.sqlite import SqliteSaver
        sqlite_conn = sqlite3.connect("checkpoints.sqlite", check_same_thread=False, timeout=30.0)
        sqlite_conn.execute("PRAGMA journal_mode=WAL;")
        sqlite_conn.execute("PRAGMA busy_timeout=30000;")
        checkpointer = SqliteSaver(sqlite_conn)
        logger.info("LangGraph workflow checkpointer: SQLite (checkpoints.sqlite with WAL).")
    except Exception:
        from langgraph.checkpoint.memory import MemorySaver
        checkpointer = MemorySaver()
        logger.info("LangGraph workflow checkpointer: MemorySaver.")

    return workflow.compile(checkpointer=checkpointer)


compiled_triage_graph = build_triage_graph()
compiled_graph = compiled_triage_graph
