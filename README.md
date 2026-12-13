<div align="center">

# BluCare+

### Multi-Turn Agentic Clinical Triage & Evidence-Grounded RAG Assistant

[![Build Status](https://img.shields.io/github/actions/workflow/status/Pruthviraj141/Blu-Care/ci.yml?branch=working&style=for-the-badge&logo=github)](https://github.com/Pruthviraj141/Blu-Care/actions)
[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![LangGraph](https://img.shields.io/badge/LangGraph-Stateful_Agent-FF6F00?style=for-the-badge&logo=langchain&logoColor=white)](https://langchain-ai.github.io/langgraph/)
[![Qdrant](https://img.shields.io/badge/Qdrant-Vector_Search-DC2626?style=for-the-badge&logo=qdrant&logoColor=white)](https://qdrant.tech)

</div>

---

## Overview

**BluCare+** is a full-stack, multi-turn clinical symptom triage assistant built with **FastAPI**, **LangGraph**, **Qdrant**, **Groq LLMs**, and **React 19**.

Instead of running single-shot RAG on noisy chat messages, BluCare+ models clinical intake as a stateful graph:
1. Checks deterministic red-flag emergency rules before any LLM call (`SafetyEngine`).
2. Extracts structured symptoms, negations, and semantic RAG keywords across turns (`SemanticSymptomAgent` + `PatientLookupEngine`).
3. Dynamically asks only missing, condition-discriminating questions without repeating declined or already-asked fields (`QuestionPlanner`).
4. Runs two-stage retrieval (**BGE-small** dense embeddings in Qdrant + **BGE-reranker-base** CrossEncoder) over curated clinical guidelines (`MED-*` & `AYU-*`) and synthesizes a strictly cited assessment (`EvidenceGroundedSynthesizer`).
5. Supports post-assessment **Ayurvedic complementary care** (`AyurvedicSynthesizer`) and **live nearby clinic/hospital lookup** via headless browser scraping (`FacilitiesService`).

---

## Architecture

```mermaid
flowchart TD
    User["Patient (React 19 + Vite)"] -->|POST /api/v1/session/message| API["FastAPI Backend"]
    API --> Router{"Entry Router"}

    Router -->|Text Turn| Safety["SafetyEngine (Red-Flag Rules)"]
    Safety --> Intake["Intake & Plan Node"]
    Intake --> Extractor["SemanticSymptomAgent + PatientLookupEngine"]
    Extractor --> Planner["QuestionPlanner (Anti-Loop Ledger)"]

    Planner -->|Missing Info| Ask["Ask 1 Tailored Question (SQLite State)"]
    Planner -->|Ready for RAG| Query["build_medical_query() + Synonym Expansion"]

    Query --> Dense["Qdrant Vector Search (BAAI/bge-small-en-v1.5)"]
    Dense --> Rerank["CrossEncoder Reranker (BAAI/bge-reranker-base)"]
    Rerank --> Synth["EvidenceGroundedSynthesizer (Groq JSON + Citations)"]
    Synth --> Resp["1 Primary Match + 2 Also Possible + Next Steps"]

    Router -->|GET_AYURVEDIC_GUIDANCE| Ayu["AyurvedicSynthesizer (AYU-* KB)"]
    Router -->|FIND_NEARBY_CLINICS| Scraper["FacilitiesService (Headless Google Maps Scraper)"]
```

---

## RAG Retrieval Benchmark (`scripts/eval_rag.py`)

Evaluated across **24 test cases** (12 standard clinical descriptions + 12 colloquial patient phrasings) covering all **12 `MED-*` conditions** in Qdrant (`medical_triage_kb`):

| Metric | Measured Result |
| :--- | :--- |
| **Total Evaluation Cases** | `24` (12 conditions x 2 styles) |
| **Top-1 Retrieval Accuracy** | **24 / 24 (100.0%)** |
| **Top-3 Recall** | **24 / 24 (100.0%)** |
| **Mean Reciprocal Rank (MRR@5)** | **1.000** |
| **Average Retrieval + Rerank Latency** | **1441.4 ms** (cold-start included; ~45 ms warm single-candidate) |

Run the benchmark locally anytime:
```bash
venv/bin/python scripts/eval_rag.py
```

---

## Tech Stack

- **Backend:** Python 3.10+, FastAPI, LangGraph, Pydantic v2, SQLAlchemy (SQLite / PostgreSQL)
- **LLM & Embeddings:** Groq API (`with_structured_output` JSON mode), `BAAI/bge-small-en-v1.5` (384-d), `BAAI/bge-reranker-base`
- **Vector Store:** Qdrant (remote server or local embedded `qdrant_local_store/` fallback)
- **Frontend:** React 19, Vite 6, TailwindCSS, Motion/GSAP, Clerk Auth (`@clerk/clerk-react`)
- **Nearby Facilities:** Selenium/Headless Chrome scraper (`app/facilities/scraper.py`) with Haversine distance ranking

---

## Local Setup (Quick Start)

### 1. Backend
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env
# Set GROQ_API_KEY and VITE_CLERK_PUBLISHABLE_KEY in .env (App auto-seeds Qdrant on startup)

# Seed curated medical + Ayurvedic documents into Qdrant
python -c "from app.rag.document_ingestion import ingest_curated_knowledge; print(ingest_curated_knowledge().__dict__)"

# Start FastAPI
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. Run Tests & RAG Benchmark
```bash
pytest tests/test_phase1.py tests/test_api.py tests/test_semantic_agent_and_rag_ci.py -v
python scripts/eval_rag.py
```
