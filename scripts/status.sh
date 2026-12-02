#!/usr/bin/env bash
set -euo pipefail
echo "=== systemd: blucare-backend ==="
systemctl is-active blucare-backend || true
echo "=== systemd: nginx ==="
systemctl is-active nginx || true
echo "=== systemd: certbot.timer ==="
systemctl is-active certbot.timer || true
echo "=== Backend Local Health ==="
curl -fsS http://127.0.0.1:8000/health || echo "UNHEALTHY"
echo ""
echo "=== Public HTTPS Health ==="
curl -fsS https://blucare.65-0-74-235.sslip.io/health || echo "UNHEALTHY"
echo ""
echo "=== Resource Usage ==="
free -h
df -h /
