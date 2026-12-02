#!/usr/bin/env bash
set -euo pipefail
sudo systemctl restart blucare-backend
sudo systemctl reload nginx
for i in $(seq 1 45); do
  if curl -fsS http://127.0.0.1:8000/health >/dev/null 2>&1; then
    echo "BluCare+ restarted and healthy (${i}s)."
    exit 0
  fi
  sleep 1
done
echo "ERROR: Backend did not become healthy within 45s." >&2
exit 1
