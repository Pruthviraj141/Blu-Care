"""
Fast, offline CI unit tests for BluCare+ SemanticSymptomAgent, anti-loop
QuestionPlanner guards, RAG query synonym expansion, and JSON synthesis coercion.
"""
from app.rag.query_builder import build_medical_query, prepare_retrieval_query
from app.rag.synthesizer import GroundedAssessmentResponse
from app.services.patient_case import FactStatus, PatientCase
from app.services.patient_lookup import PatientLookupEngine
from app.services.question_planner import QuestionPlanner
from app.services.symptom_agent import SemanticSymptomAgent


def test_semantic_agent_handles_nope_and_unmeasured_temperature():
    case = PatientCase()
    case.add_or_update_symptom("fever", status="present", turn_id=1)

    ext_nope = SemanticSymptomAgent.analyze_turn(
        "Nope",
        case,
        pending_question="Have you checked your temperature with a thermometer?",
    )
    assert ext_nope is not None
    assert ext_nope.answered_or_declined_pending is True
    assert ext_nope.measured_temperature == "Not measured"

    ext_unmeasured = SemanticSymptomAgent.analyze_turn(
        "I have not measured my temperature",
        case,
        pending_question="What is your fever reading?",
    )
    assert ext_unmeasured is not None
    assert ext_unmeasured.answered_or_declined_pending is True
    assert ext_unmeasured.measured_temperature == "Not measured"


def test_deterministic_answer_records_declined_fields_without_looping():
    case = PatientCase()
    case.add_or_update_symptom("fever", status="present", duration="2 days", turn_id=1)
    case.record_question_asked(
        category="measured_temperature",
        question_text="Have you measured your temperature?",
        symptom="fever",
        field="measured_temperature",
        turn_id=1,
    )

    answered = PatientLookupEngine.try_deterministic_answer("Nope", case, turn_id=2)
    assert answered is True
    assert case.measured_temperature == "Not measured"
    assert "measured_temperature" in case.declined_fields

    gap = QuestionPlanner.evaluate_clinical_gap(case, turn_id=2)
    assert gap.category != "measured_temperature"


def test_build_medical_query_expands_clinical_discriminators_and_rerank_uses_full_case():
    case = PatientCase()
    case.update_single_fact("primary_symptom", "fever", FactStatus.PROVIDED, turn_id=1)
    case.add_or_update_symptom("fever", status="present", duration="2 days", turn_id=1)
    case.add_or_update_symptom("yellow eyes", status="present", turn_id=2)
    case.semantic_keywords = ["scleral icterus", "acute viral hepatitis"]

    dq, rq, intent = prepare_retrieval_query("Nope", case=case)
    assert intent == "symptom_triage"
    assert "jaundice" in dq.lower()
    assert "scleral icterus" in dq.lower()
    assert rq == dq


def test_synthesizer_coerces_string_recommended_actions():
    resp = GroundedAssessmentResponse.model_validate({
        "case_summary": "Persistent cough with phlegm.",
        "possible_conditions": [],
        "recommended_actions": "Drink warm fluids and rest.",
        "warning_signs": "Shortness of breath at rest",
        "evidence_limitations": "None",
        "is_insufficient_evidence": False,
    })
    assert len(resp.recommended_actions) == 1
    assert "Drink warm fluids" in resp.recommended_actions[0].action
    assert resp.warning_signs == ["Shortness of breath at rest"]
