#!/bin/bash
# block-dev-commands.sh
# Prevents Claude from automatically running dev servers
# Enforces rule: Tell user the command instead, let them run it

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command // empty')

# List of commands to block
BLOCKED_PATTERNS=(
  "npm run dev"
  "npm start"
  "yarn dev"
  "bun run dev"
  "pnpm dev"
  "npm run start"
  "^dev\s"
  "^start\s"
)

for pattern in "${BLOCKED_PATTERNS[@]}"; do
  if echo "$COMMAND" | grep -qi "$pattern"; then
    cat <<EOF
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Rule: Do not run dev servers automatically. Tell the user they should run this command in their terminal: $COMMAND"
  }
}
EOF
    exit 0
  fi
done

exit 0
