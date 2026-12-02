#!/usr/bin/env bash
set -euo pipefail
LINES="${1:-100}"
sudo journalctl -u blucare-backend -n "$LINES" --no-pager
