# BluCare+ EC2 HTTPS Deployment Guide

## Architecture
- **EC2 Instance**: `m7i-flex.large` (2 vCPU, 7.6 GiB RAM, Ubuntu 26.04.1 LTS)
- **Public HTTPS URL**: `https://blucare.65-0-74-235.sslip.io` (HTTP on port 80 redirects to HTTPS on port 443)
- **TLS Certificate**: Let's Encrypt via Certbot (`/etc/letsencrypt/live/blucare.65-0-74-235.sslip.io/`), automatically renewed via `certbot.timer`.
- **Backend**: FastAPI (`app.main:app`) via `uvicorn` on `127.0.0.1:8000` (`--workers 1`), managed by `/etc/systemd/system/blucare-backend.service`.
  - Single worker is intentional to avoid duplicating `BAAI/bge-small-en-v1.5` and `BAAI/bge-reranker-base` in RAM and to avoid file-lock contention on `qdrant_local_store/`.
  - `requirements.txt` on EC2 uses `langchain-community==0.3.17` (matching local `venv`) to satisfy `langsmith==0.3.45` required by `langchain-core==0.3.79`.
- **Frontend**: React + Vite production bundle in `frontend/dist/` using same-origin relative API routes (`VITE_API_BASE_URL=/`), served by Nginx (`/etc/nginx/sites-available/blucare`) with SPA fallback (`try_files $uri $uri/ /index.html`).
- **Databases**: Local SQLite (`triage_data.sqlite`, `checkpoints.sqlite`) and embedded Qdrant (`qdrant_local_store/`) when remote Qdrant/Postgres are unreachable.

## Management Scripts (`scripts/`)
- `./scripts/start.sh` — Start `blucare-backend` and `nginx`.
- `./scripts/stop.sh` — Stop `blucare-backend`.
- `./scripts/restart.sh` — Restart `blucare-backend`, reload `nginx`, and wait for `/health`.
- `./scripts/deploy.sh` — Validate Python import, rebuild `frontend/dist/`, test Nginx config, restart backend, and verify `https://blucare.65-0-74-235.sslip.io/health`.
- `./scripts/status.sh` — Show systemd status (`blucare-backend`, `nginx`, `certbot.timer`), local & HTTPS `/health` output, memory, and disk usage.
- `./scripts/logs.sh [N]` — Show last `N` lines (default 100) of `blucare-backend` journald logs.

## Verification
- Automatic service startup: `systemctl is-enabled blucare-backend nginx certbot.timer`
- Certificate renewal dry run: `sudo certbot renew --dry-run --no-random-sleep-on-renew`
