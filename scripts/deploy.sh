#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

echo "[1/4] Validating Python backend import..."
"$ROOT_DIR/venv/bin/python" -c "from app.main import app; print('Backend import OK')"

echo "[2/4] Building frontend production bundle..."
cd "$ROOT_DIR/frontend"
npm run build
chmod -R a+rX "$ROOT_DIR/frontend/dist"

echo "[3/4] Validating Nginx configuration (preserving HTTPS)..."
sudo nginx -t

echo "[4/4] Restarting services and verifying HTTPS health..."
sudo systemctl restart blucare-backend
sudo systemctl reload nginx

for i in $(seq 1 45); do
  if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1; then
    break
  fi
  sleep 1
done

curl -fsS https://blucare.65-0-74-235.sslip.io/health
echo ""
echo "Deployment succeeded and HTTPS /health is OK."
