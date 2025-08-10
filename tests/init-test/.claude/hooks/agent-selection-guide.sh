#!/bin/bash
# Display agent selection guidance when Task tool is used

cat << 'EOF'
🚀 **ENHANCED TASK EXECUTION CAPACITY:**

**Scale Guidelines:**
- **Small tasks:** 1-2 agents (simple research, single file edits)
- **Medium tasks:** 3-5 agents (feature development, testing suites)
- **Large tasks:** 6-10 agents (full system builds, comprehensive analysis)
- **Massive tasks:** 11-15 agents (complex integrations, multi-system deployments)

**Coordinator Strategy:**
- Spawn coordinator agents for complex multi-step workflows
- Coordinators can spawn 2-4 specialized worker agents each
- Use parallel coordinators for independent project areas

**Resource Management:**
✅ Multiple research streams, parallel builds, comprehensive testing
✅ Multi-environment deployments, large codebase analysis
❌ Still avoid for simple sequential tasks or single-file operations
EOF

echo "Current capacity: $(wc -l < .claude-flow/spawn-registry.log 2>/dev/null || echo 0)/25 recent spawns"

# Run the agent selector if available
if [[ -f ".claude/select-agents.sh" ]]; then
    echo ""
    echo "🤖 **AGENT SELECTION ASSISTANT:**"
    bash .claude/select-agents.sh
fi

exit 0