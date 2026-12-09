import logging
from typing import Optional, List, Dict, Any, Tuple
from pydantic import BaseModel

from app.core.llm import get_llm
from app.services.patient_case import PatientCase, FactStatus

logger = logging.getLogger(__name__)


class ClinicalGapResult(BaseModel):
    """Result of clinical information gap analysis."""
    is_complete: bool
    missing_area: Optional[str] = None
    next_question: Optional[str] = None
    clinical_justification: Optional[str] = None
    category: Optional[str] = None
    target_symptom: Optional[str] = None
    target_field: Optional[str] = None


# Symptom-specific clinical discriminators used to ask dynamic, doctor-like follow-up questions
SYMPTOM_DISCRIMINATORS: Dict[str, str] = {
    "fever": "duration (how many days), severity/temperature (mild, high, or thermometer reading), and associated symptoms (yellow eyes/skin or dark urine, pain behind the eyes, joint or bone pain, chills/rigors, cough, sore throat, burning urination, rash, vomiting, or loose motions)",
    "yellow eyes": "duration, whether skin looks yellow or urine is dark tea-colored, and associated symptoms (fever, loss of appetite, nausea, vomiting, or upper abdominal discomfort)",
    "jaundice": "duration, whether eyes/skin are yellow or urine is dark tea-colored, and associated symptoms (fever, loss of appetite, nausea, vomiting, or upper abdominal discomfort)",
    "burning urination": "duration, frequency/urgency of urination, and associated symptoms (fever, chills, cloudy urine, lower abdominal pain, or back/flank pain)",
    "cough": "duration, whether it is dry or brings up phlegm/sputum, and associated symptoms (fever, chills, scratchy throat, runny or blocked nose, breathlessness, or chest discomfort)",
    "headache": "when it started, severity (mild, moderate, or severe), pain pattern (dull band-like pressure vs one-sided throbbing/pulsating pain), and associated symptoms (nausea/vomiting, light or sound sensitivity, fever, or dizziness)",
    "stomach pain": "duration, whether there are abdominal cramps, intensity, and associated symptoms (nausea, vomiting, watery loose motions, or fever)",
    "abdominal pain": "duration, whether there are abdominal cramps, intensity, and associated symptoms (nausea, vomiting, watery loose motions, or fever)",
    "sore throat": "duration, whether it feels scratchy or painful while swallowing, and associated symptoms (runny or blocked nose, cough with or without phlegm, fever, or chills)",
    "vomiting": "duration and frequency, ability to keep fluids down, and associated symptoms (watery loose motions, abdominal cramps, headache, or fever)",
    "diarrhea": "duration, whether stools are watery, and associated symptoms (abdominal cramps, fever, or nausea/vomiting)",
    "weakness": "duration, whether it is generalized body ache/weakness or focal limb weakness, and associated symptoms (high fever, chills, joint/bone pain, dizziness, or cough)",
    "dizziness": "when it started, whether the room feels like spinning, and associated symptoms (nausea, headache, light sensitivity, or fever)",
    "rash": "when it appeared, where on the body it is, whether it itches/hurts, and associated symptoms (high fever, pain behind the eyes, or joint/bone pain)",
}


class QuestionPlanner:
    """
    Dynamic Clinical Decision-Support Question Planner.
    Adapts questions to the patient's specific reported symptoms and what is still missing
    before running RAG disease prediction.
    """

    @classmethod
    def _generate_dynamic_question(
        cls,
        case: PatientCase,
        norm_sym: str,
        missing_parts: List[str],
    ) -> Optional[str]:
        """Uses a fast LLM call to craft one natural, tailored doctor question for ONLY the still-missing details."""
        try:
            llm = get_llm(temperature=0.2)
            known_summary = case.to_summary_dict()
            discriminator_hint = SYMPTOM_DISCRIMINATORS.get(
                norm_sym,
                "duration, severity (mild/moderate/severe), and any associated symptoms",
            )
            previously_asked = [q.question_text for q in (case.question_ledger or []) if q.question_text]
            declined_list = list(case.declined_fields or [])
            prompt = (
                "You are an experienced, empathetic Indian doctor speaking to a patient in simple, everyday English.\n"
                f"Known patient facts so far: {known_summary}\n"
                f"Primary symptom: {norm_sym}\n"
                f"Clinical details STILL needed right now: {', '.join(missing_parts)}\n"
                f"Topics ALREADY asked or declined by patient (STRICTLY FORBIDDEN to ask again): {declined_list}\n"
                f"Previous questions already asked (DO NOT repeat or rephrase any part of these): {previously_asked}\n"
                f"Symptom-specific discriminators for {norm_sym}: {discriminator_hint}\n\n"
                "STRICT RULES:\n"
                f"1. Ask ONLY about: {', '.join(missing_parts)}.\n"
                "2. If 'duration' / 'how many days' is NOT in 'Clinical details STILL needed right now', DO NOT ask how many days or when it started.\n"
                "3. If 'temperature' / 'severity' is NOT in 'Clinical details STILL needed right now', DO NOT ask about thermometer reading or severity.\n"
                "4. Keep the question short (1–2 sentences) and easy to answer. Return ONLY the question text."
            )
            res = llm.invoke(prompt)
            text = (res.content or "").strip().strip('"')
            if text and len(text) > 12:
                return text
        except Exception as e:
            logger.debug("Dynamic LLM question generation skipped (%s); using tailored template.", e)
        return None

    @classmethod
    def evaluate_clinical_gap(
        cls,
        case: PatientCase,
        turn_id: int = 1,
        candidate_conditions: Optional[List[Dict[str, Any]]] = None,
    ) -> ClinicalGapResult:
        primary_sym = (
            case.primary_symptom.value.lower()
            if case.primary_symptom and case.primary_symptom.value
            else None
        )
        if not primary_sym and case.symptoms:
            present_syms = [k for k, v in case.symptoms.items() if v.status == "present"]
            if present_syms:
                primary_sym = present_syms[0]

        # Area 1: Primary Symptom
        if not primary_sym or case.primary_symptom.status != FactStatus.PROVIDED:
            if not case.is_question_already_asked("primary_symptom", None, "primary_symptom"):
                return ClinicalGapResult(
                    is_complete=False,
                    missing_area="chief_complaint",
                    next_question="What main symptom or discomfort are you experiencing right now, and since when?",
                    clinical_justification="Primary symptom not yet provided.",
                    category="primary_symptom",
                    target_field="primary_symptom",
                )

        primary_rec = case.get_symptom(primary_sym)
        norm_sym = (primary_rec.normalized_name if primary_rec else primary_sym).lower()

        declined = set(case.declined_fields or [])
        has_dur = bool(
            (primary_rec and primary_rec.duration)
            or (case.duration and case.duration.value)
            or "duration" in declined
            or case.is_question_already_asked("symptom_duration", norm_sym, "duration")
        )
        has_sev_or_temp = bool(
            case.measured_temperature
            or (primary_rec and (primary_rec.severity or primary_rec.measured_value))
            or (case.severity and case.severity.value)
            or "measured_temperature" in declined
            or "severity" in declined
            or case.is_question_already_asked("measured_temperature", norm_sym, "measured_temperature")
            or case.is_question_already_asked("severity", norm_sym, "severity")
        )
        known_other_symptoms = [
            k for k, v in case.symptoms.items() if k != norm_sym and (v.status in ("present", "absent"))
        ]
        has_associated = bool(
            len(known_other_symptoms) > 0
            or case.denied_symptoms
            or case.associated_symptoms
            or "associated_symptoms" in declined
            or case.is_question_already_asked("associated_symptoms", norm_sym, "associated_symptoms")
        )

        # Complete once we have duration + severity/temp + associated symptom context (or after 3 intake turns)
        if (has_dur and has_sev_or_temp and has_associated) or turn_id >= 4:
            logger.info(
                "Intake complete (Primary: %s, Symptoms: %s, Turns: %s)",
                primary_sym,
                list(case.symptoms.keys()),
                case.turn_count,
            )
            return ClinicalGapResult(
                is_complete=True,
                missing_area=None,
                next_question=None,
                clinical_justification="Sufficient clinical context gathered for RAG differential prediction.",
            )

        # Collect all missing dimensions for a dynamic, doctor-like question
        missing_parts = []
        if not has_dur:
            missing_parts.append("how many days / since when it started")
        if not has_sev_or_temp:
            missing_parts.append("whether it is mild, moderate, or high (or any temperature reading)" if "fever" in norm_sym else "severity (mild, moderate, or severe)")
        if not has_associated:
            missing_parts.append("any other accompanying symptoms")

        # Try dynamic LLM question first for natural tailored phrasing
        dynamic_q = cls._generate_dynamic_question(case, norm_sym, missing_parts)
        if dynamic_q:
            dq_lower = dynamic_q.lower()
            if has_dur and any(p in dq_lower for p in ("how many days", "since when", "has it lasted", "fever lasted", "started")):
                dynamic_q = None
            elif has_sev_or_temp and any(p in dq_lower for p in ("thermometer", "measured your temperature", "checked your temperature")):
                dynamic_q = None

        # Determine primary missing category so deterministic parser handles reply accurately
        if not has_dur:
            category = "symptom_duration"
            target_field = "duration"
            fallback_q = (
                f"How many days have you had this {norm_sym}, is it mild or high, and do you have any other symptoms along with it?"
                if len(missing_parts) >= 2
                else f"How many days have you had this {norm_sym}, or when did it start?"
            )
        elif not has_sev_or_temp:
            category = "measured_temperature" if "fever" in norm_sym else "severity"
            target_field = "measured_temperature" if "fever" in norm_sym else "severity"
            if "fever" in norm_sym:
                fallback_q = "Is your fever mild, moderate, or high (have you checked with a thermometer), and do you have any body ache, chills, cough, or rash?"
            else:
                fallback_q = f"Would you rate your {norm_sym} as mild, moderate, or severe (on a scale of 1 to 10), and have you noticed any other symptoms?"
        else:
            category = "associated_symptoms"
            target_field = "associated_symptoms"
            fallback_q = f"Are you experiencing any other symptoms alongside your {norm_sym}, such as pain behind the eyes, yellow eyes, body aches, cough, sore throat, or stomach upset?"

        return ClinicalGapResult(
            is_complete=False,
            missing_area=target_field,
            next_question=dynamic_q or fallback_q,
            clinical_justification=f"Gathering missing clinical details ({', '.join(missing_parts)}) for {norm_sym}.",
            category=category,
            target_symptom=norm_sym,
            target_field=target_field,
        )

    @classmethod
    def evaluate_intake(cls, case: PatientCase) -> Tuple[bool, Optional[str], Optional[str]]:
        """Legacy compatibility wrapper returning (is_complete, missing_area, next_question)."""
        gap = cls.evaluate_clinical_gap(case)
        return gap.is_complete, gap.missing_area, gap.next_question
