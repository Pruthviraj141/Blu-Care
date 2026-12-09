"""
Offline/Local RAG Retrieval Benchmark for BluCare+.

Evaluates the two-stage retrieval pipeline (BGE-small dense embeddings in Qdrant
+ BGE-reranker-base CrossEncoder) across 24 test cases covering all 12 MED-*
clinical conditions (12 standard + 12 colloquial phrasings).

Usage:
    venv/bin/python scripts/eval_rag.py
"""
import os
import sys
import time
from typing import List, Tuple

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.rag.query_builder import build_medical_query
from app.rag.retrieval_service import MedicalRetrievalService
from app.services.patient_case import PatientCase
from app.services.patient_lookup import PatientLookupEngine


EVAL_CASES: List[Tuple[str, str, str]] = [
    # (expected_doc_id, label, patient_utterance)
    ("MED-TENSION-HEADACHE-01", "Tension Headache (standard)", "mild dull band-like headache around forehead for 1 day, no nausea or light sensitivity"),
    ("MED-TENSION-HEADACHE-01", "Tension Headache (colloquial)", "my head feels like a tight band squeezing my temples since morning, mild, no vomiting"),
    ("MED-MIGRAINE-WITHOUT-AURA-02", "Migraine (standard)", "severe one-sided throbbing headache for 6 hours with nausea and light sensitivity"),
    ("MED-MIGRAINE-WITHOUT-AURA-02", "Migraine (colloquial)", "pulsating pain on one side of my head, bright lights hurt my eyes and I feel nauseous"),
    ("MED-VIRAL-PHARYNGITIS-03", "Viral Pharyngitis (standard)", "scratchy throat, nasal congestion, runny nose and low-grade fever for 3 days"),
    ("MED-VIRAL-PHARYNGITIS-03", "Viral Pharyngitis (colloquial)", "my throat feels scratchy, nose is blocked and slight fever for 2 days"),
    ("MED-ACUTE-GASTROENTERITIS-04", "Gastroenteritis (standard)", "sudden watery diarrhea, abdominal cramps, nausea and vomiting since yesterday"),
    ("MED-ACUTE-GASTROENTERITIS-04", "Gastroenteritis (colloquial)", "loose watery motions, stomach cramps and throwing up since last night"),
    ("MED-ACUTE-BRONCHITIS-05", "Acute Bronchitis (standard)", "persistent cough with phlegm and sputum for 10 days after a cold"),
    ("MED-ACUTE-BRONCHITIS-05", "Acute Bronchitis (colloquial)", "coughing up mucus for 2 weeks after recovering from a cold"),
    ("MED-VIRAL-FEVER-06", "Viral Fever (standard)", "elevated fever for 3 days with generalized malaise, muscle aches and body weakness"),
    ("MED-VIRAL-FEVER-06", "Viral Fever (colloquial)", "mild fever, body ache and feeling weak for 3 days, no cough or rash"),
    ("MED-DENGUE-FEVER-07", "Dengue Fever (standard)", "high fever for 3 days, severe headache, retro-orbital pain behind eyes, joint and bone pain"),
    ("MED-DENGUE-FEVER-07", "Dengue Fever (colloquial)", "very high fever, pain behind my eyes and terrible bone pain with weakness for 3 days"),
    ("MED-INFLUENZA-08", "Influenza (standard)", "acute abrupt high fever, chills, pronounced fatigue, cough and sore throat for 2 days"),
    ("MED-INFLUENZA-08", "Influenza (colloquial)", "sudden fever with shivering chills, sore throat, cough and extreme tiredness"),
    ("MED-HEPATITIS-JAUNDICE-09", "Hepatitis/Jaundice (standard)", "yellow eyes, yellow skin, dark urine, fever and loss of appetite for 3 days"),
    ("MED-HEPATITIS-JAUNDICE-09", "Hepatitis/Jaundice (colloquial)", "mild fever for 2 days and my eyes turned yellow with dark tea-colored urine"),
    ("MED-TYPHOID-FEVER-10", "Typhoid Fever (standard)", "prolonged high fever for 6 days with frontal headache, abdominal pain, constipation and loss of appetite"),
    ("MED-TYPHOID-FEVER-10", "Typhoid Fever (colloquial)", "fever rising every day for a week, no appetite, stomach pain and weakness"),
    ("MED-MALARIA-11", "Malaria (standard)", "cyclical high fever with intense chills, rigors and profuse sweating for 3 days"),
    ("MED-MALARIA-11", "Malaria (colloquial)", "fever comes in cycles with heavy shaking chills and sweating a lot after"),
    ("MED-UTI-12", "UTI (standard)", "burning urination, frequent urination, urinary urgency and cloudy urine for 2 days"),
    ("MED-UTI-12", "UTI (colloquial)", "peeing burns badly and I have to go very often with lower abdominal discomfort"),
]


def run_benchmark() -> None:
    top1_hits = 0
    top3_hits = 0
    reciprocal_ranks = []
    latencies_ms = []

    print(f"Running BluCare+ RAG Retrieval Benchmark across {len(EVAL_CASES)} cases...\n")
    for expected_id, label, utterance in EVAL_CASES:
        case = PatientCase(session_id="eval")
        PatientLookupEngine.inspect_and_merge_new_symptoms(utterance, case, turn_id=1)
        query = build_medical_query(case)

        t0 = time.perf_counter()
        res = MedicalRetrievalService.retrieve(dense_query=query, rerank_query=query, limit=5)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        latencies_ms.append(elapsed_ms)

        ranked_ids = [d.metadata.get("document_id") for d in res.documents]
        rank = ranked_ids.index(expected_id) + 1 if expected_id in ranked_ids else 0

        if rank == 1:
            top1_hits += 1
        if 1 <= rank <= 3:
            top3_hits += 1
        reciprocal_ranks.append(1.0 / rank if rank > 0 else 0.0)

        status = "PASS" if rank == 1 else (f"TOP-{rank}" if rank > 0 else "MISS")
        print(f"[{status:5s}] {label:32s} | got={ranked_ids[:3]} | {elapsed_ms:6.1f} ms")

    n = len(EVAL_CASES)
    top1_acc = (top1_hits / n) * 100.0
    top3_rec = (top3_hits / n) * 100.0
    mrr = sum(reciprocal_ranks) / n
    avg_ms = sum(latencies_ms) / n

    print("\n=== Benchmark Summary ===")
    print(f"Total Cases     : {n}")
    print(f"Top-1 Accuracy  : {top1_hits}/{n} ({top1_acc:.1f}%)")
    print(f"Top-3 Recall    : {top3_hits}/{n} ({top3_rec:.1f}%)")
    print(f"MRR@5           : {mrr:.3f}")
    print(f"Avg Latency     : {avg_ms:.1f} ms")


if __name__ == "__main__":
    run_benchmark()
