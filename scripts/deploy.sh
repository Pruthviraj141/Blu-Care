#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CD_ROOT="/home/ubuntu/projects/blucare-cd"
LOCK_FILE="$CD_ROOT/state/deploy.lock"
cd "$ROOT_DIR"

if [ -d "$CD_ROOT/state" ]; then
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    echo "Waiting for active deployment lock ($LOCK_FILE)..."
    flock 9
  fi
fi

echo "[1/4] Validating Python backend import..."
"$ROOT_DIR/venv/bin/python" -c "from app.main import app; print('Backend import OK')"

echo "[2/4] Building frontend production bundle..."
cd "$ROOT_DIR/frontend"
npm run build
chmod -R a+rX "$ROOT_DIR/frontend/dist"

echo "[3/4] Validating Nginx configuration (preserving HTTPS)..."
if [ -d "$CD_ROOT" ]; then
  ln -sfn "$ROOT_DIR" "$CD_ROOT/current"
fi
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
