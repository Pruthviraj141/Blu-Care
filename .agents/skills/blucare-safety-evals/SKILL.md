---
name: blucare-safety-evals
description: Use for medical safety, emergency routing, hallucination checks, groundedness evaluations, clinical prompts, or triage quality gates in BluCare+.
---

# BluCare+ safety and evaluations

1. Read `app/services/safety_engine.py`, graph routing, synthesizers, citation validation, `evaluation/` and the existing regression tests. Keep emergency checks and escalation independent of retrieval and LLM availability.
2. Use synthetic or approved de-identified cases. Include urgent symptoms, negation/corrections, repeated turns, sparse evidence, contradictory passages, unsupported claims, and unavailable services. Never use real patient material in external tools.
3. Gate on deterministic safety and isolation assertions. Evaluate whether each material claim is supported by its cited text. Track unsupported claims and correct abstention separately from citation ID validity. Calibrate any model judge on reviewed examples and report cohort size and per-category results.
4. Run local regressions first. Use the existing `evaluate-rag` skill for metric design and official `langchain-eval-engineering` for evaluation patterns compatible with the current stack. Hosted traces and external judges require authorization for the data and provider.

See [NIST AI 600-1](https://doi.org/10.6028/NIST.AI.600-1) and [LangChain evaluation skills](https://github.com/langchain-ai/langchain-skills/tree/9002566fcf20fb3df65f42da4d316f5643f71c9e/skills/langchain-eval-engineering).
