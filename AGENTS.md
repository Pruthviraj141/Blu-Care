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

## Development and pull request workflow

1. Fetch the latest `origin/cloud-development` for every development task. Verify its commit and start a dedicated feature branch from that revision. Preserve existing work by using a separate worktree or checkout when necessary.
2. Read the relevant project skills below and use the MCP tools that support the task. Use the GitHub integration for repository and PR checks, and use isolated Playwright with synthetic data for local browser testing.
3. Implement the requested scope and run relevant tests, builds, and smoke checks. Report failures, baseline issues, and checks that could not run. On EC2 the backend test command is `venv/bin/pytest`. In other workspaces, use a local environment compatible with the project pins.
4. For routine changes, the owner authorizes automatic commits, feature-branch pushes, PR creation, and merging through a PR targeting `cloud-development`. For medical safety, authentication, security, destructive database changes, or deployment infrastructure, obtain the owner's explicit approval for the specific change before proceeding. This also applies to mixed-scope tasks.
5. Push the tested feature branch and open its PR. Enable GitHub auto-merge only after confirming that the target branch enforces required checks and that all required checks pass for the current PR revision. Honor review requirements and explicit approval gates. Never bypass a failed test or use an administrator override. If checks are missing, failing, or unverifiable, leave the PR open and report the blocker.
6. After merge, identify the resulting `cloud-development` SHA. Verify that the automatic EC2 deployment completed for that SHA using the running release revision or a trusted deployment record produced after activation. HTTP health alone cannot establish the deployed commit. Report pending, failed, or unverifiable deployment accurately.
7. Every task report must include changes implemented, test results, the GitHub PR URL, deployment status, and the live testing URL. End the report with [the live application URL](https://blucare.65-0-74-235.sslip.io).

## Git and EC2 boundaries

- Never push directly to `cloud-development` or modify `main`, `master`, or `ImprovedRag`. Never force-push or discard uncommitted changes.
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
