#!/bin/bash
# Runs scripts/check.sh when Claude finishes, and sends it back if a check fails.
# Exit code 2 is what sends Claude back; any other error code would let it stop.

# Only in cloud sessions, so teammates without Node.js are not interrupted.
[ "$CLAUDE_CODE_REMOTE" = "true" ] || exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 2

log=/tmp/umdat-check.log
tries=/tmp/umdat-check.tries

if bash scripts/check.sh > "$log" 2>&1 < /dev/null; then
  rm -f "$tries"
  exit 0
fi

# Give up after three tries, so a check that can't pass doesn't keep the session busy.
echo try >> "$tries"
if [ "$(wc -l < "$tries")" -gt 3 ]; then
  rm -f "$tries"
  echo '{"systemMessage": "scripts/check.sh is still failing after three tries"}'
  exit 0
fi

echo "scripts/check.sh failed:" >&2
tail -n 80 "$log" | tail -c 8000 >&2
echo "If a check is wrong or you can't fix it, say what's blocking you instead of working around it." >&2
# Without output here, Claude Code can mistake a failed check for a missing script.
echo "Checks failed"
exit 2
