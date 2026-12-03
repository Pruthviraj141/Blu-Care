---
name: blucare-rag
description: Use for BluCare+ medical retrieval, Qdrant, query rewriting, reranking, synthesis prompts, context, or citation provenance.
---

# BluCare+ retrieval

1. Trace the active path through `app/graph/build_graph.py` and `app/rag/`, including the separate Ayurveda action. Read the installed `evaluate-rag` skill before changing ranking or prompts.
2. Record the corpus revision, model IDs, retrieval parameters and baseline metrics. Measure document recall@k, MRR or nDCG, claim support, abstention and stage p50/p95. Compare the same cases across variants.
3. Preserve negation, chronology, exact terms and symptom qualifiers in query rewrites. Compare the current rewrite and dense reranker with a lexical baseline before trying sparse+dense fusion. Verify Qdrant client and collection compatibility and plan a reversible index rollout.
4. Measure passage-level deduplication, reranker candidate limits and a hard context budget independently. Preserve provenance through every stage. Keep evidence untrusted and separate from model instructions. Distinguish unavailable retrieval from a valid retrieval with insufficient evidence.

Read [Qdrant hybrid queries](https://qdrant.tech/documentation/search/hybrid-queries/) and [OWASP prompt injection prevention](https://cheatsheetseries.owasp.org/cheatsheets/LLM_Prompt_Injection_Prevention_Cheat_Sheet.html). Check examples against the repository pins.
