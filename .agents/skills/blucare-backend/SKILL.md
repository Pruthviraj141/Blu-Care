---
name: blucare-backend
description: Use for Python, FastAPI, Clerk, SQLAlchemy, LangChain or LangGraph routing, persistence, session memory, and backend tests in BluCare+.
---

# BluCare+ backend

1. Start with `requirements.txt`, the API router, session service, LangGraph entry points and database models. Check examples against the pinned FastAPI, LangChain and LangGraph versions before choosing an API.
2. Keep identity server-derived. Verify authentication fails closed and enforce ownership before session, assessment, checkpoint or memory access. Cover expired or untrusted tokens and two independent users. Keep sensitive data out of logs, traces and shared caches.
3. Preserve API contracts and safety routing, including failures and retries. Confirm transaction boundaries for concurrent turns and retries, and check deletion across session tables, checkpoints and browser state.
4. Profile CPU and blocking I/O before adding concurrency. Use the existing test suite and mock provider/network calls for deterministic tests. Evaluate persistence or worker changes against SQLite, embedded Qdrant and the EC2 deployment constraints.

See [FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/), [LangGraph reference](https://reference.langchain.com/python/langgraph/), [Clerk verification](https://clerk.com/docs/guides/sessions/manual-jwt-verification) and [SQLAlchemy session basics](https://docs.sqlalchemy.org/en/20/orm/session_basics.html).
