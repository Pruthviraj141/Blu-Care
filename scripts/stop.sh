#!/usr/bin/env bash
set -euo pipefail
sudo systemctl stop blucare-backend
echo "BluCare+ backend stopped (Nginx left running)."
