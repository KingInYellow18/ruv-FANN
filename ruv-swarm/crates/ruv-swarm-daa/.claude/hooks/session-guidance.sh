#!/bin/bash
# Display session guidance for parallel agent execution and coordination

cat << 'EOF'
🎯 **ADVANCED TASK COORDINATION ACTIVE**

**Cascade Prevention:**
- Max concurrent agents: 15 (allows multiple coordinator + worker teams)
- Rate limit: 25 spawns per 5min
- Cooldown: 30s between spawns
- Circuit breaker: Auto-stops runaway spawning

**Coordination Model:**
- Coordinator agents: Can spawn and manage worker agents
- Worker agents: Focus on specific task execution
- Mixed teams: 3-5 agents per complex workflow
- Total capacity: Up to 15 concurrent agents for large parallel tasks

**Current Status:** Ready for large-scale coordinated execution
EOF

exit 0