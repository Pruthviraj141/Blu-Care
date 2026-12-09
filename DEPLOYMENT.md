# BluCare+ Unified EC2 & Codex Cloud Deployment Guide

## 1. Architecture Overview
- **EC2 Instance**: `m7i-flex.large` (2 vCPU, ~8 GiB RAM, Ubuntu)
- **Public HTTPS URL**: `https://blucare.65-0-74-235.sslip.io` (Nginx HTTP->HTTPS redirect, Let's Encrypt TLS via `certbot.timer`)
- **Backend**: FastAPI (`app.main:app`) via `uvicorn` on `127.0.0.1:8000` (`--workers 1`), managed by `/etc/systemd/system/blucare-backend.service` with `WorkingDirectory=/home/ubuntu/projects/blucare-cd/current` and `EnvironmentFile=/home/ubuntu/projects/blucare/.env`.
- **Frontend**: React + Vite production bundle (`frontend/dist/`), served by Nginx (`/etc/nginx/sites-available/blucare`) from `/home/ubuntu/projects/blucare-cd/current/frontend/dist`.
- **Persistent Runtime Data** (preserved in `/home/ubuntu/projects/blucare/`, symlinked into each release):
  - `.env`, `venv/`, `triage_data.sqlite*`, `checkpoints.sqlite*`, `qdrant_local_store/`

## 2. How Automatic Deployment Works (Codex Cloud -> GitHub -> EC2)
1. Approve and merge a Codex Cloud PR into `cloud-development` on GitHub.
2. `blucare-autodeploy.timer` triggers `blucare-autodeploy.service` (`/home/ubuntu/projects/blucare-cd/auto_deploy.sh`) every **30 seconds**.
3. `auto_deploy.sh` acquires the shared lock `/home/ubuntu/projects/blucare-cd/state/deploy.lock` (`flock -n`).
4. Fetches only `origin/cloud-development` and exits immediately if the commit has not changed (or if it already failed).
5. Verifies clean state and fast-forward-only history (`git merge-base --is-ancestor` + `git merge --ff-only`).
6. Exports the commit to `/home/ubuntu/projects/blucare-cd/releases/<sha>`, symlinks preserved runtime data, installs `node_modules` only if `package-lock.json` changed, runs Python compile/import/pytest checks, builds `frontend/dist`, and validates `sudo nginx -t` **before** touching the live release.
7. Updates `/home/ubuntu/projects/blucare-cd/previous` and `current`, restarts `blucare-backend`, reloads `nginx`, and verifies `http://127.0.0.1:8000/health` and `https://blucare.65-0-74-235.sslip.io/health`.
8. On any post-switch health failure, automatically rolls back `current` to `previous` and restarts services.

## 3. Switching Between Agents
- **Codex -> Antigravity**:
  1. Merge Codex PR into `cloud-development`; EC2 auto-deploys within 30s.
  2. When opening Antigravity on EC2, run `./scripts/cd_ctl.sh sync` to fast-forward `/home/ubuntu/projects/blucare` safely (never overwrites uncommitted work).
- **Antigravity -> Codex**:
  1. Develop and test in `/home/ubuntu/projects/blucare`; preview live via `./scripts/deploy.sh` (auto-deploys are deferred while an unpublished preview is active).
  2. When satisfied, explicitly ask Antigravity to commit and push to `cloud-development` (and run `./scripts/cd_ctl.sh resume` to return to release mode).
  3. Start your next Codex Cloud task from the updated `cloud-development` branch.

## 4. Operations & Management Commands
- **Check CI/CD status & active commit**: `./scripts/cd_ctl.sh status`
- **View deployment logs**: `./scripts/cd_ctl.sh logs 50` (logs stored in `/home/ubuntu/projects/blucare-cd/state/deploy.log`, rotated weekly via `/etc/logrotate.d/blucare-autodeploy`)
- **Pause automatic deployments**: `./scripts/cd_ctl.sh pause`
- **Resume automatic deployments**: `./scripts/cd_ctl.sh resume`
- **Trigger immediate deploy**: `./scripts/cd_ctl.sh deploy`
- **Retry a failed commit**: `./scripts/cd_ctl.sh retry`
- **Manual rollback to previous release**: `./scripts/cd_ctl.sh rollback` (or `/home/ubuntu/projects/blucare-cd/rollback.sh`)
- **Legacy app scripts**: `./scripts/start.sh`, `./scripts/stop.sh`, `./scripts/restart.sh`, `./scripts/status.sh`, `./scripts/logs.sh`

## 5. Retrieving Changes on Your Fedora Laptop
```bash
git fetch origin
git checkout cloud-development
git pull --ff-only origin cloud-development
```
