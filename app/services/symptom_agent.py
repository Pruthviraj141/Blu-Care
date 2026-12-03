"""
Dedicated Semantic Symptom Understanding Agent for BluCare+.

Runs inside the LangGraph intake workflow to translate natural user sentences
(including answers like "Nope", "I haven't measured my temperature", or
colloquial descriptions like "my eyes turned yellow and peeing burns") into:
  1. Normalized clinical symptoms & negations
  2. Duration, severity, temperature, or declined/unmeasured flags
  3. Crisp semantic RAG search keywords optimized for Qdrant + CrossEncoder
"""
import logging
import re
from typing import List, Optional
from pydantic import BaseModel, Field, model_validator
from langchain_core.prompts import ChatPromptTemplate

from app.core.llm import get_llm
from app.services.patient_case import PatientCase

logger = logging.getLogger(__name__)


class SemanticIntakeExtraction(BaseModel):
    """Structured semantic output from user utterance + prior question context."""

    present_symptoms: List[str] = Field(
        default_factory=list,
        description="Normalized clinical symptoms the user IS experiencing (e.g. 'fever', 'yellow eyes', 'burning urination', 'one-sided throbbing headache').",
    )
    absent_symptoms: List[str] = Field(
        default_factory=list,
        description="Symptoms the user explicitly denied or said 'no' to (e.g. 'cough', 'vomiting').",
    )
    duration: Optional[str] = Field(
        default=None,
        description="How long symptoms have lasted (e.g. '2 days', 'since yesterday', '6 hours'). Null if not mentioned.",
    )
    severity: Optional[str] = Field(
        default=None,
        description="One of 'mild', 'moderate', 'severe', or 'high' if stated. Null otherwise.",
    )
    measured_temperature: Optional[str] = Field(
        default=None,
        description="Measured thermometer reading (e.g. '101.5 F', '38.5 C') or 'Not measured' if user stated they did not check / have no thermometer / answered nope to thermometer question.",
    )
    answered_or_declined_pending: bool = Field(
        default=False,
        description="True if user answered, negated ('no'/'nope'), or declined ('not measured'/'don't know') the assistant's previous question.",
    )
    semantic_rag_keywords: List[str] = Field(
        default_factory=list,
        description="4 to 8 concise clinical semantic search terms covering ALL of the patient's symptoms so RAG matches the exact disease (e.g. ['yellow eyes', 'jaundice', 'scleral icterus', 'viral hepatitis', 'fever']).",
    )

    @model_validator(mode="before")
    @classmethod
    def coerce_fields(cls, v):
        if isinstance(v, dict):
            v = dict(v)
            for k in ("present_symptoms", "absent_symptoms", "semantic_rag_keywords"):
                val = v.get(k)
                if isinstance(val, str):
                    v[k] = [s.strip() for s in val.split(",") if s.strip()]
                elif not isinstance(val, list):
                    v[k] = []
        return v


SEMANTIC_EXTRACTOR_PROMPT = """You are a clinical NLP Symptom Extraction & Semantic Search Agent in BluCare+.

Analyze the patient's latest message together with the previous assistant question and existing case memory, and output a valid JSON object matching the schema below.

Previous assistant question: {pending_question}
Existing patient facts: {known_facts}
Patient's latest message: {user_message}

Return JSON with these exact keys:
- "present_symptoms": list of normalized clinical symptom names the patient IS having (e.g. ["fever", "yellow eyes"], ["burning urination", "frequent urination"], ["band-like headache"], ["pain behind eyes"]). NEVER include denied/negated symptoms here.
- "absent_symptoms": list of symptoms the patient explicitly denied (e.g. ["cough", "nausea"]).
- "duration": string duration if mentioned (e.g. "2 days", "since yesterday", "all day"), else null.
- "severity": string ("mild", "moderate", "severe", or "high") if mentioned, else null.
- "measured_temperature": string thermometer reading (e.g. "101.5 F") or "Not measured" if user declined/said not measured/nope to temperature, else null.
- "answered_or_declined_pending": boolean true if user answered, negated ("no"/"nope"), or declined ("not measured"/"don't know") the previous assistant question.
- "semantic_rag_keywords": list of 4 to 8 short semantic clinical keywords combining EXISTING patient facts AND new symptoms for RAG medical retrieval (e.g. for fever + eyes turned yellow -> ["yellow eyes", "jaundice", "scleral icterus", "acute viral hepatitis", "dark urine", "fever"]; for peeing burns -> ["burning urination", "dysuria", "urinary frequency", "urinary tract infection"])."""


NEGATIVE_OR_UNMEASURED_RE = re.compile(
    r"^(no|nope|nah|none|nothing|nil|not really|not measured|haven't checked|havent checked|"
    r"didn't check|didnt check|haven't measured|havent measured|not checked|no thermometer|"
    r"don't know|dont know|not sure|i have not measured|i haven't measured)\b",
    re.IGNORECASE,
)


class SemanticSymptomAgent:
    """Dedicated workflow agent that extracts clinical meaning and semantic RAG terms."""

    @classmethod
    def analyze_turn(
        cls,
        user_message: str,
        case: PatientCase,
        pending_question: Optional[str] = None,
    ) -> Optional[SemanticIntakeExtraction]:
        msg = (user_message or "").strip()
        if not msg:
            return None

        # Fast deterministic check for pure negative / unmeasured short replies
        msg_lower = msg.lower().strip(" .,!?")
        if msg_lower in {"no", "nope", "nah", "none", "nothing", "nil", "not sure", "don't know", "dont know"} or (
            "not measured" in msg_lower or "haven't measured" in msg_lower or "havent measured" in msg_lower
            or "haven't checked" in msg_lower or "havent checked" in msg_lower or "no thermometer" in msg_lower
        ):
            asks_temp = bool(
                (pending_question and any(w in pending_question.lower() for w in ("temperature", "thermometer", "reading", "checked")))
                or "temperature" in msg_lower
                or "thermometer" in msg_lower
            )
            return SemanticIntakeExtraction(
                present_symptoms=[],
                absent_symptoms=[],
                measured_temperature="Not measured" if asks_temp else None,
                answered_or_declined_pending=True,
                semantic_rag_keywords=list(case.semantic_keywords or []),
            )

        try:
            llm = get_llm(temperature=0.0)
            structured_llm = llm.with_structured_output(SemanticIntakeExtraction, method="json_mode")
            prompt = ChatPromptTemplate.from_messages([("system", SEMANTIC_EXTRACTOR_PROMPT)])
            chain = prompt | structured_llm
            result: SemanticIntakeExtraction = chain.invoke(
                {
                    "pending_question": pending_question or (case.pending_question or "None"),
                    "known_facts": str(case.to_summary_dict()),
                    "user_message": msg,
                }
            )
            return result
        except Exception as e:
            logger.warning("SemanticSymptomAgent LLM extraction skipped (%s); falling back to deterministic extractor.", e)
            return None
