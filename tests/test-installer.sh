#!/usr/bin/env bash
# Test installer on a temp directory
# Bash 3.2 compatible

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
TEMP_DIR=$(mktemp -d)
PASS=0
FAIL=0

check() {
  local desc="$1"
  shift
  if "$@" > /dev/null 2>&1; then
    PASS=$((PASS + 1))
    echo "  ✓ $desc"
  else
    FAIL=$((FAIL + 1))
    echo "  ✗ $desc"
  fi
}

echo ""
echo "[Installer Tests]"

# Run installer with piped inputs: platform=1(claude-code), modules=all, languages=1(typescript)
printf '1\nall\n1\n' | bash "$ROOT/install.sh" "$TEMP_DIR" > /dev/null 2>&1

# Verify config files
check "core config exists" test -f "$TEMP_DIR/_hivemynd/core/config.yaml"
check "lifecycle config exists" test -f "$TEMP_DIR/_hivemynd/lifecycle/config.yaml"
check "quickflow config exists" test -f "$TEMP_DIR/_hivemynd/quickflow/config.yaml"
check "harness config exists" test -f "$TEMP_DIR/_hivemynd/harness/config.yaml"

# Verify module sources
check "core module copied" test -d "$TEMP_DIR/_hivemynd/core/src"
check "lifecycle module copied" test -d "$TEMP_DIR/_hivemynd/lifecycle/src"
check "quickflow module copied" test -d "$TEMP_DIR/_hivemynd/quickflow/src"
check "harness module copied" test -d "$TEMP_DIR/_hivemynd/harness/src"

# Verify hook scripts
check "hook scripts dir exists" test -d "$TEMP_DIR/scripts/hooks"
HOOK_COUNT=$(ls "$TEMP_DIR/scripts/hooks/" 2>/dev/null | wc -l | tr -d ' ')
check "hook scripts copied (got $HOOK_COUNT)" test "$HOOK_COUNT" -gt 10

# Verify platform files
check "AGENTS.md exists" test -f "$TEMP_DIR/AGENTS.md"
check "CLAUDE.md exists" test -f "$TEMP_DIR/CLAUDE.md"
check ".claude dir exists" test -d "$TEMP_DIR/.claude"

# Verify language rules
check "typescript rules exist" test -d "$TEMP_DIR/_hivemynd/harness/rules/typescript"
TS_RULES=$(ls "$TEMP_DIR/_hivemynd/harness/rules/typescript/" 2>/dev/null | wc -l | tr -d ' ')
check "typescript has 5 rule files (got $TS_RULES)" test "$TS_RULES" -eq 5

# Verify utility
check "utility dir exists" test -d "$TEMP_DIR/_hivemynd/utility"

# Verify project-knowledge dir
check "project-knowledge dir exists" test -d "$TEMP_DIR/_hivemynd/project-knowledge"

# Cleanup
rm -rf "$TEMP_DIR"

echo ""
echo "Installer: $PASS passed, $FAIL failed"

# Exit code
if [ "$FAIL" -gt 0 ]; then exit 1; fi
exit 0
