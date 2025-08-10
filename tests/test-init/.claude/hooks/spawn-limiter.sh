#!/bin/bash
# Advanced Cascade Prevention System for Claude Code
# Prevents runaway agent spawning through global state tracking

set -euo pipefail

# Configuration
REGISTRY=".claude-flow/spawn-registry.log"
KILLSWITCH=".claude-flow/spawn-killswitch.txt"
CONFIG=".claude-flow/spawn-config.txt"
CURRENT_TIME=$(date +%s)

# Default limits (can be overridden in spawn-config.txt)
TIME_WINDOW=300        # 5 minutes
MAX_RECENT_SPAWNS=25   # Max spawns in time window - increased for parallel execution
MAX_CONCURRENT=15      # Max concurrent agents - increased for parallel teams
# COOLDOWN_PERIOD removed - enables rapid parallel spawning

# Load custom configuration if exists
if [[ -f "$CONFIG" ]]; then
    source "$CONFIG"
fi

# Function to log events
log_event() {
    local event="$1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $event" >> .claude-flow/spawn-events.log
}

# Check for manual killswitch
if [[ -f "$KILLSWITCH" ]]; then
    echo "🚨 MANUAL KILLSWITCH ACTIVE - ALL AGENT SPAWNING DISABLED" >&2
    echo "Run: rm $KILLSWITCH to re-enable spawning" >&2
    log_event "SPAWN BLOCKED: Manual killswitch active"
    exit 1
fi

# Initialize registry if missing
mkdir -p .claude-flow
touch "$REGISTRY"

# Clean old entries from registry (outside time window)
if [[ -f "$REGISTRY" ]]; then
    awk -v cutoff=$((CURRENT_TIME - TIME_WINDOW)) '$1 >= cutoff' "$REGISTRY" > "${REGISTRY}.tmp" && mv "${REGISTRY}.tmp" "$REGISTRY"
fi

# Count recent spawns
RECENT_COUNT=$(wc -l < "$REGISTRY" 2>/dev/null || echo 0)

# Count concurrent agents (approximate via process check)
CONCURRENT=$(ps aux | grep -c "[c]laude.*Task" 2>/dev/null || echo 0)
CONCURRENT=$(echo "$CONCURRENT" | tr -d '\n')

# Last spawn time tracking (for monitoring purposes only)

# Check rate limits
if [[ $RECENT_COUNT -ge $MAX_RECENT_SPAWNS ]]; then
    echo "❌ SPAWN BLOCKED: $RECENT_COUNT/$MAX_RECENT_SPAWNS recent spawns in ${TIME_WINDOW}s window" >&2
    echo "Wait $((TIME_WINDOW - (CURRENT_TIME - $(head -n 1 "$REGISTRY" | cut -d' ' -f1))))s for oldest spawn to expire" >&2
    log_event "SPAWN BLOCKED: Rate limit exceeded ($RECENT_COUNT/$MAX_RECENT_SPAWNS)"
    exit 1
fi

if [[ "$CONCURRENT" -ge "$MAX_CONCURRENT" ]]; then
    echo "❌ SPAWN BLOCKED: $CONCURRENT/$MAX_CONCURRENT concurrent agents running" >&2
    echo "Wait for existing agents to complete or increase MAX_CONCURRENT" >&2
    log_event "SPAWN BLOCKED: Concurrent limit exceeded ($CONCURRENT/$MAX_CONCURRENT)"
    exit 1
fi

# Cooldown period removed to enable rapid parallel spawning
# Rate limiting and concurrent limits provide sufficient protection

# All protection checks completed successfully

# All checks passed - register this spawn
echo "$CURRENT_TIME $(whoami) $$ ${CLAUDE_TASK_TYPE:-GENERAL}" >> "$REGISTRY"

# Success message
echo "✅ Spawn approved: $((RECENT_COUNT + 1))/$MAX_RECENT_SPAWNS recent, $CONCURRENT/$MAX_CONCURRENT concurrent"
log_event "SPAWN APPROVED: Task=${CLAUDE_TASK_TYPE:-GENERAL} PID=$$"

# Optional: Update task registry with spawn info
if command -v jq >/dev/null 2>&1 && [[ -f ".claude-flow/task-registry.json" ]]; then
    TASK_ID="spawn_$(date +%s)_$$"
    jq --arg id "$TASK_ID" \
       --arg type "${CLAUDE_TASK_TYPE:-GENERAL}" \
       --arg desc "${CLAUDE_TASK_DESC:-Agent spawned via Task tool}" \
       --arg start "$CURRENT_TIME" \
       '. += [{"id": $id, "type": $type, "description": $desc, "start": $start, "status": "spawning"}]' \
       .claude-flow/task-registry.json > .claude-flow/task-registry.json.tmp && \
    mv .claude-flow/task-registry.json.tmp .claude-flow/task-registry.json
fi

exit 0