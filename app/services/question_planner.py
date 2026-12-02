import logging
from typing import Optional, List, Dict, Any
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
    "fever": "duration (how many days), severity/temperature (mild, high, or thermometer reading), and associated symptoms (chills, body ache, headache, cough, sore throat, rash, vomiting, or loose motions)",
    "cough": "duration, whether it is dry or has phlegm/mucus, and associated symptoms (fever, sore throat, breathlessness, or chest discomfort)",
    "headache": "when it started, severity (mild, moderate, or severe) and location, and associated symptoms (nausea, light sensitivity, fever, neck stiffness, or dizziness)",
    "stomach pain": "duration, exact location in the abdomen, intensity, and associated symptoms (nausea, vomiting, loose motions, acidity, or fever)",
    "abdominal pain": "duration, exact location in the abdomen, intensity, and associated symptoms (nausea, vomiting, loose motions, acidity, or fever)",
    "sore throat": "duration, pain while swallowing, and associated symptoms (fever, cough, runny nose, or swollen glands)",
    "vomiting": "duration and frequency, ability to keep fluids down, and associated symptoms (loose motions, abdominal pain, or fever)",
    "diarrhea": "duration and frequency, hydration status, and associated symptoms (abdominal cramps, fever, or vomiting)",
    "weakness": "duration, whether it is generalized tiredness or focal limb weakness, and associated symptoms (fever, dizziness, poor appetite, or breathlessness)",
    "dizziness": "when it started, whether the room feels like spinning, and associated symptoms (nausea, headache, blurred vision, or fainting feeling)",
    "rash": "when it appeared, where on the body it is, whether it itches/hurts, and associated symptoms (fever or joint pain)",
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
        """Uses a fast LLM call to craft one natural, tailored doctor question for the missing clinical details."""
        try:
            llm = get_llm(temperature=0.2)
            known_summary = case.to_summary_dict()
            discriminator_hint = SYMPTOM_DISCRIMINATORS.get(
                norm_sym,
                "duration, severity (mild/moderate/severe), and any associated symptoms",
            )
            prompt = (
                "You are an experienced, empathetic Indian doctor speaking to a patient in simple, everyday English.\n"
                f"Known patient facts so far: {known_summary}\n"
                f"Primary symptom: {norm_sym}\n"
                f"Clinical details still needed: {', '.join(missing_parts)}\n"
                f"Important discriminators for {norm_sym}: {discriminator_hint}\n\n"
                "Ask ONE short, natural, easy-to-answer follow-up question (max 2 sentences) that gathers the missing details "
                "so you can accurately narrow down the condition. Do NOT repeat facts the patient already told you. "
                "Return ONLY the question text."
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

        has_dur = bool((primary_rec and primary_rec.duration) or (case.duration and case.duration.value))
        has_sev_or_temp = bool(
            case.measured_temperature
            or (primary_rec and (primary_rec.severity or primary_rec.measured_value))
            or (case.severity and case.severity.value)
        )
        known_other_symptoms = [
            k for k, v in case.symptoms.items() if k != norm_sym and (v.status in ("present", "absent"))
        ]
        has_associated = bool(
            len(known_other_symptoms) > 0
            or case.denied_symptoms
            or case.associated_symptoms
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
                fallback_q = f"Would you describe your {norm_sym} as mild, moderate, or severe, and have you noticed any other symptoms?"
        else:
            category = "associated_symptoms"
            target_field = "associated_symptoms"
            hint = SYMPTOM_DISCRIMINATORS.get(norm_sym, "any other discomfort or symptoms")
            fallback_q = f"Are you experiencing any other symptoms alongside your {norm_sym} ({hint})?"

        return ClinicalGapResult(
            is_complete=False,
            missing_area=target_field,
            next_question=dynamic_q or fallback_q,
            clinical_justification=f"Gathering missing clinical details ({', '.join(missing_parts)}) for {norm_sym}.",
            category=category,
            target_symptom=norm_sym,
            target_field=target_field,
        )
