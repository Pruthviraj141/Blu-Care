# BluCare+ EC2 Remote Development Instructions (`AGENTS.md`)

## Environment Overview
- **Project directory**: `/home/ubuntu/projects/blucare`
- **Public HTTPS URL**: `https://blucare.65-0-74-235.sslip.io`
- **Python virtualenv**: `/home/ubuntu/projects/blucare/venv` (Python 3.12)
- **Frontend**: `/home/ubuntu/projects/blucare/frontend` (Node.js 22 + Vite, `VITE_API_BASE_URL=/`)
- **Backend service**: `blucare-backend.service` (systemd, `127.0.0.1:8000`, 1 worker)
- **Reverse proxy**: Nginx on ports 80/443 with Let's Encrypt TLS (`certbot.timer` auto-renewal) serving `frontend/dist/` and proxying `/api/`, `/session/`, and `/health` to `127.0.0.1:8000`
- **Antigravity Remote Control**: Running on this host; do NOT stop, reset, or log out `agy`.

## Mandatory Git Rules
1. **Exclusive branch**: All cloud development on this EC2 instance MUST happen on `cloud-development`.
2. **Never push to protected branches**: NEVER push to `main`, `master`, or `ImprovedRag`. A repository-local `.git/hooks/pre-push` hook enforces this.
3. **No automatic commits or pushes**: NEVER commit or push changes unless the user explicitly instructs you to do so.
4. **Before pushing** (when explicitly requested): Show the changed files, commit hash/message, and destination branch (`cloud-development`).
5. **No force-push, no auto-merge, no discarding uncommitted changes**.
6. **Never commit secrets**: NEVER commit `.env`, `frontend/.env.local`, `*.pem`, `*.sqlite`, or `qdrant_local_store/`.

## Development & Deployment Workflow
- Make code changes in `/home/ubuntu/projects/blucare`.
- Run backend tests with `venv/bin/pytest`.
- Validate and redeploy changes with `./scripts/deploy.sh` (preserves Nginx & Let's Encrypt HTTPS configuration).
- Check status with `./scripts/status.sh` and logs with `./scripts/logs.sh`.
