#!/usr/bin/env bash
set -euo pipefail
sudo systemctl start blucare-backend
sudo systemctl start nginx
echo "BluCare+ services started."
