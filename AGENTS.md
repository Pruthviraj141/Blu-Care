# BluCare+ Development Instructions (`AGENTS.md`)

## 1. Environment & Project Structure
- **Repository**: `https://github.com/Pruthviraj141/Blu-Care`
- **Shared Development Branch**: `cloud-development` (`main` is protected; never modify or push to `main`).
- **Live HTTPS URL**: `https://blucare.65-0-74-235.sslip.io`
- **Directory Layout**:
  - `app/` — FastAPI backend (`app.main:app`), LangGraph workflow (`app/graph/build_graph.py`), RAG & Qdrant store (`app/rag/`), DB session/models (`app/db/`), triage & symptom services (`app/services/`), facility scraper (`app/facilities/`).
  - `frontend/` — React 19 + Vite 6 + Tailwind CSS v4 (`VITE_API_BASE_URL=/`).
  - `scripts/` — EC2 management & CI/CD control (`deploy.sh`, `cd_ctl.sh`, `start.sh`, `stop.sh`, `restart.sh`, `status.sh`, `logs.sh`).
  - `tests/` & `evaluation/` — Backend tests (`pytest.ini`) and RAG evaluation scripts.
- **Key Dependencies**:
  - Backend: Python 3.12, FastAPI, LangGraph, `langchain-community==0.3.17`, `langchain-core==0.3.79`, `langsmith==0.3.45`, Qdrant (`BAAI/bge-small-en-v1.5`, `BAAI/bge-reranker-base`), SQLite/PostgreSQL, Clerk JWT auth.
  - Frontend: Node.js 22, React 19.1, Vite 6.3, `lucide-react`, `motion`, `gsap`, `sonner`, `vaul`.

## Keep development focused

- Inspect only the files and nearby dependencies relevant to the task. Reuse verified context and expand the review only when the change or a finding warrants it.
- Use only relevant installed skills and MCP tools. Reuse existing dependencies and skills. Install missing tools or research online only when needed for the task.
- Make the smallest complete change. Follow established patterns and avoid speculative abstractions, unrelated refactoring, and formatting churn.
- For small changes, implement directly and run targeted checks. For complex RAG, security, authentication, or medical safety changes, trace affected flows and thoroughly test regressions, failure paths, and applicable safety and isolation guarantees. Preserve required CI/CD checks and deployment safeguards at every scope.
- Report blockers immediately. Retry only when new evidence or a changed condition gives a reason to expect a different result. Finish when the requested work and applicable checks are complete. Keep the final report brief.

## Routine development workflow

1. Fetch and synchronize with the latest `origin/cloud-development`. Preserve unpublished commits and working-tree changes. Use a separate worktree only when necessary.
2. Implement the requested change using relevant skills and tools. Obtain the owner's explicit approval before critical medical safety, authentication, security, destructive database, or deployment infrastructure changes.
3. Run the relevant tests and builds. Resolve failures and respect required CI and branch protections.
4. The owner authorizes routine commits and direct, fast-forward pushes to `cloud-development` without repeated approval, a feature branch, or a PR. If GitHub or Codex restricts the push, report the restriction promptly and stop retrying.
5. Verify automatic EC2 deployment against the pushed SHA using the running release revision or a trusted deployment record after activation. Report any missing evidence.
6. Briefly report the change, tests, pushed revision, and deployment status. End with the [live testing URL](https://blucare.65-0-74-235.sslip.io).

## Git and EC2 boundaries

- Never force-push, overwrite unpublished work, or modify `main`, `master`, or `ImprovedRag`.
- Keep credentials and local data out of history, including `.env`, `frontend/.env.local`, private keys, SQLite files, and `qdrant_local_store/`.
- Use `DEPLOYMENT.md` for EC2 service details. Run EC2 management scripts only in the authorized EC2 context. Preserve Antigravity installation, authentication, and Remote Control.
- If the automatic release fails or cannot be verified, report the blocker and any available deployment evidence. A manual restart does not establish that the automatic release succeeded.

## Project skills

Codex discovers skills under `.agents/skills/`. Read the matching `SKILL.md` before making changes. Combine relevant skills for work that crosses boundaries.

| Task | Skill under `.agents/skills/` |
| --- | --- |
| Retrieval, context prompts, Qdrant, embeddings, query rewriting, reranking, provenance | `blucare-rag` |
| Emergency routing, clinical guardrails, groundedness, offline evaluation | `blucare-safety-evals` |
| Python, FastAPI, Clerk, LangChain, LangGraph, SQLAlchemy, session memory | `blucare-backend`, `fastapi` for compatible FastAPI patterns |
| React, Vite, mobile UX, accessibility, browser testing | `blucare-frontend` |
| Dependency review, GitHub, CI, Docker, EC2 | `blucare-delivery` |

Use existing upstream skills where the project skills call them out. Check examples against the pinned stack and use local synthetic data by default. Keep the existing Antigravity skills and setup in place.

## Development tools

Use official documentation for version-sensitive API guidance and the connected GitHub integration for repository metadata. Use Playwright MCP with isolated browser state for local UI checks with synthetic data. Keep production sessions, credentials and patient information out of MCP workflows and generated artifacts.

## EC2 Remote Control & CI/CD Notes
- **Workspace**: `/home/ubuntu/projects/blucare` (never modified by automatic GitHub polling).
- **Live EC2 preview & shared lock**: `./scripts/deploy.sh` acquires `/home/ubuntu/projects/blucare-cd/state/deploy.lock` and points `/home/ubuntu/projects/blucare-cd/current` to `/home/ubuntu/projects/blucare`. While active, automatic GitHub deployments log `DEFERRED` until `./scripts/cd_ctl.sh resume` is run.
- **Deployment Root**: `/home/ubuntu/projects/blucare-cd/` (`repo/`, `releases/`, `current`, `previous`, `state/`).
- **Automation**: `blucare-autodeploy.timer` polls `origin/cloud-development` every 30s (`blucare-autodeploy.service` -> `/home/ubuntu/projects/blucare-cd/auto_deploy.sh`).
- **Management**: Use `./scripts/cd_ctl.sh {status|deploy|logs|pause|resume|retry|rollback|sync}` and `./scripts/status.sh`.
