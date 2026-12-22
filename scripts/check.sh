#!/bin/bash
# The checks a change has to pass. Run by CI on every pull request, and by the Stop hook in
# .claude/hooks/on-stop.sh in Claude Code cloud sessions. Runs every check, then lists failures.
cd "$(dirname "$0")/.." || exit 1

if [ ! -d node_modules ]; then
  npm ci || exit 1
fi

failed=()
check() {
  local name="$1"
  shift
  echo "--- $name"
  "$@" || failed+=("$name")
}

same_ai_files() {
  local file result=0
  for file in AGENTS.md GEMINI.md .github/copilot-instructions.md; do
    cmp CLAUDE.md "$file" || result=1
  done
  return $result
}

check "Build" npm run build
check "Formatting (fix with: npm run format)" npm run check-format
check "English and French text" node scripts/check-i18n.mjs
check "CLAUDE.md, AGENTS.md, GEMINI.md and copilot-instructions.md are identical" same_ai_files

echo
if [ ${#failed[@]} -gt 0 ]; then
  echo "Failed:"
  printf '  - %s\n' "${failed[@]}"
  exit 1
fi
echo "All checks passed."
