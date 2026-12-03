# BluCare+ Development Instructions (`AGENTS.md`)

## Environment Overview
- **Project directory**: `/home/ubuntu/projects/blucare`
- **Public HTTPS URL**: `https://blucare.65-0-74-235.sslip.io`
- **Python virtualenv**: `/home/ubuntu/projects/blucare/venv` (Python 3.12)
- **Frontend**: `/home/ubuntu/projects/blucare/frontend` (Node.js 22 + Vite, `VITE_API_BASE_URL=/`)
- **Backend service**: `blucare-backend.service` (systemd, `127.0.0.1:8000`, 1 worker)
- **Reverse proxy**: Nginx on ports 80/443 with Let's Encrypt TLS (`certbot.timer` auto-renewal) serving `frontend/dist/` and proxying `/api/`, `/session/`, and `/health` to `127.0.0.1:8000`
- **Antigravity Remote Control**: Running on this host; do NOT stop, reset, or log out `agy`.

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
