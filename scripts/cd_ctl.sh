#!/usr/bin/env bash
set -euo pipefail

CD_ROOT="/home/ubuntu/projects/blucare-cd"
DEV_ROOT="/home/ubuntu/projects/blucare"
STATE_DIR="$CD_ROOT/state"
LOG_FILE="$STATE_DIR/deploy.log"
LOCK_FILE="$STATE_DIR/deploy.lock"
LAST_DEPLOYED_FILE="$STATE_DIR/last_deployed_sha"
LAST_ATTEMPTED_FILE="$STATE_DIR/last_attempted_sha"

usage() {
  cat <<'EOF'
Usage: ./scripts/cd_ctl.sh <command> [args]

Commands:
  status      Show CI/CD timer, service, active release, lock, and HTTPS health
  deploy      Trigger an immediate Codex Cloud auto-deploy check
  logs [N]    Show last N lines (default 50) of deploy.log and systemd journal
  pause       Pause automatic 30s GitHub polling (stops blucare-autodeploy.timer)
  resume      Resume automatic polling (and exit Antigravity preview mode if active)
  retry       Clear failed-commit marker and retry deploying origin/cloud-development
  rollback    Roll back to the previous working release (/home/ubuntu/projects/blucare-cd/previous)
  sync        Safely fast-forward /home/ubuntu/projects/blucare to origin/cloud-development
EOF
}

cmd="${1:-}"
case "$cmd" in
  status)
    echo "=== Systemd Timer & Services ==="
    systemctl is-enabled blucare-autodeploy.timer blucare-backend nginx certbot.timer | paste -d' ' - - - -
    systemctl status blucare-autodeploy.timer --no-pager -l | sed -n '1,12p'
    echo ""
    echo "=== Release State ==="
    echo "current:       $(readlink -f "$CD_ROOT/current" 2>/dev/null || echo none)"
    echo "previous:      $(readlink -f "$CD_ROOT/previous" 2>/dev/null || echo none)"
    echo "last_deployed: $(cat "$LAST_DEPLOYED_FILE" 2>/dev/null || echo none)"
    echo "last_attempt:  $(cat "$LAST_ATTEMPTED_FILE" 2>/dev/null || echo none)"
    echo ""
    echo "=== HTTPS Health ==="
    curl -fsS https://blucare.65-0-74-235.sslip.io/health && echo ""
    ;;
  deploy)
    sudo systemctl start blucare-autodeploy.service
    tail -n 5 "$LOG_FILE" 2>/dev/null || true
    ;;
  logs)
    N="${2:-50}"
    echo "=== $LOG_FILE (last $N) ==="
    tail -n "$N" "$LOG_FILE" 2>/dev/null || echo "(empty)"
    echo ""
    echo "=== journalctl -u blucare-autodeploy.service (last $N) ==="
    journalctl -u blucare-autodeploy.service -n "$N" --no-pager
    ;;
  pause)
    sudo systemctl stop blucare-autodeploy.timer
    echo "Automatic deployment timer paused."
    ;;
  resume)
    CURRENT_TARGET="$(readlink -f "$CD_ROOT/current" 2>/dev/null || true)"
    LAST_SHA="$(cat "$LAST_DEPLOYED_FILE" 2>/dev/null || true)"
    if [ "$CURRENT_TARGET" = "$DEV_ROOT" ] && [ -n "$LAST_SHA" ] && [ -d "$CD_ROOT/releases/$LAST_SHA" ]; then
      exec 9>"$LOCK_FILE"
      flock 9
      ln -sfn "$CD_ROOT/releases/$LAST_SHA" "$CD_ROOT/current"
      sudo systemctl restart blucare-backend
      sudo systemctl reload nginx
      echo "Exited Antigravity preview mode; restored release $LAST_SHA."
    fi
    sudo systemctl start blucare-autodeploy.timer
    echo "Automatic deployment timer resumed."
    ;;
  retry)
    rm -f "$LAST_ATTEMPTED_FILE"
    sudo systemctl start blucare-autodeploy.service
    tail -n 5 "$LOG_FILE" 2>/dev/null || true
    ;;
  rollback)
    "$CD_ROOT/rollback.sh"
    ;;
  sync)
    cd "$DEV_ROOT"
    if [ -n "$(git status --porcelain)" ]; then
      echo "ERROR: Uncommitted local changes exist in $DEV_ROOT. Preserving work; aborting sync." >&2
      git status --short
      exit 1
    fi
    CUR_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
    if [ "$CUR_BRANCH" != "cloud-development" ]; then
      echo "INFO: Current branch is '$CUR_BRANCH'. Checking out 'cloud-development'..."
      git checkout cloud-development
    fi
    git fetch --prune origin cloud-development
    LOCAL_SHA="$(git rev-parse HEAD)"
    REMOTE_SHA="$(git rev-parse origin/cloud-development)"
    if [ "$LOCAL_SHA" = "$REMOTE_SHA" ]; then
      echo "Already up to date with origin/cloud-development ($LOCAL_SHA)."
      exit 0
    fi
    if ! git merge-base --is-ancestor "$LOCAL_SHA" "$REMOTE_SHA"; then
      echo "ERROR: Local branch has diverged from origin/cloud-development. Refusing to overwrite; resolve manually." >&2
      exit 1
    fi
    git merge --ff-only origin/cloud-development
    echo "Synchronized $DEV_ROOT to origin/cloud-development ($REMOTE_SHA)."
    ;;
  *)
    usage
    exit 1
    ;;
esac
