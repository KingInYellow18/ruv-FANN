#!/bin/bash
# Enhanced Agent Recommendation System for Claude Code
# Provides top 5 agent recommendations with parallel execution guidance

set -euo pipefail

# Configuration
AGENT_REGISTRY=".claude-flow/agent-recommendations.json"
RECOMMENDATION_LOG=".claude-flow/recommendations.log"
CURRENT_TIME=$(date +%s)

# Initialize files if missing
mkdir -p .claude-flow
[[ ! -f "$AGENT_REGISTRY" ]] && echo "[]" > "$AGENT_REGISTRY"
touch "$RECOMMENDATION_LOG"

# Get task description from environment or args
TASK_DESC="${CLAUDE_TASK_DESC:-${1:-}}"
TASK_TYPE="${CLAUDE_TASK_TYPE:-GENERAL}"

# Function to score agents based on task description
score_agents() {
    local task_desc="${1,,}"  # Convert to lowercase
    declare -A agent_scores=()
    
    # Score agents based on keyword matches
    # Each match adds points to that agent's score
    
    # Frontend Development
    [[ "$task_desc" =~ react ]] && agent_scores["react-19-specialist"]=$((${agent_scores["react-19-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (component|jsx|tsx) ]] && agent_scores["react-19-specialist"]=$((${agent_scores["react-19-specialist"]:-0} + 3))
    [[ "$task_desc" =~ vue ]] && agent_scores["vuejs-specialist"]=$((${agent_scores["vuejs-specialist"]:-0} + 10))
    [[ "$task_desc" =~ nuxt ]] && agent_scores["nuxtjs-specialist"]=$((${agent_scores["nuxtjs-specialist"]:-0} + 10))
    [[ "$task_desc" =~ angular ]] && agent_scores["angular-specialist"]=$((${agent_scores["angular-specialist"]:-0} + 10))
    [[ "$task_desc" =~ svelte ]] && agent_scores["svelte-specialist"]=$((${agent_scores["svelte-specialist"]:-0} + 10))
    [[ "$task_desc" =~ next\.?js ]] && agent_scores["nextjs-15-specialist"]=$((${agent_scores["nextjs-15-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (ui|frontend|interface) ]] && agent_scores["frontend-ui-code-writer-agent"]=$((${agent_scores["frontend-ui-code-writer-agent"]:-0} + 5))
    [[ "$task_desc" =~ (css|style|styling) ]] && agent_scores["css-specialist"]=$((${agent_scores["css-specialist"]:-0} + 5))
    [[ "$task_desc" =~ tailwind ]] && agent_scores["tailwind-css-specialist"]=$((${agent_scores["tailwind-css-specialist"]:-0} + 10))
    [[ "$task_desc" =~ bootstrap ]] && agent_scores["bootstrap-css-framework-specialist"]=$((${agent_scores["bootstrap-css-framework-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (responsive|mobile) ]] && agent_scores["responsive-design-architect"]=$((${agent_scores["responsive-design-architect"]:-0} + 5))
    [[ "$task_desc" =~ (design.system) ]] && agent_scores["design-system-architect"]=$((${agent_scores["design-system-architect"]:-0} + 8))
    
    # Backend Development
    [[ "$task_desc" =~ (api|backend|rest|endpoint|server) ]] && agent_scores["backend-api-code-writer-agent"]=$((${agent_scores["backend-api-code-writer-agent"]:-0} + 5))
    [[ "$task_desc" =~ graphql ]] && agent_scores["graphql-query-language-specialist"]=$((${agent_scores["graphql-query-language-specialist"]:-0} + 10))
    [[ "$task_desc" =~ express ]] && agent_scores["expressjs-specialist"]=$((${agent_scores["expressjs-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (node|nodejs) ]] && agent_scores["nodejs-specialist"]=$((${agent_scores["nodejs-specialist"]:-0} + 8))
    [[ "$task_desc" =~ django ]] && agent_scores["django-framework-specialist"]=$((${agent_scores["django-framework-specialist"]:-0} + 10))
    [[ "$task_desc" =~ flask ]] && agent_scores["flask-specialist"]=$((${agent_scores["flask-specialist"]:-0} + 10))
    [[ "$task_desc" =~ spring ]] && agent_scores["spring-boot-specialist"]=$((${agent_scores["spring-boot-specialist"]:-0} + 10))
    [[ "$task_desc" =~ laravel ]] && agent_scores["laravel-specialist"]=$((${agent_scores["laravel-specialist"]:-0} + 10))
    [[ "$task_desc" =~ nest\.?js ]] && agent_scores["nestjs-enterprise-specialist"]=$((${agent_scores["nestjs-enterprise-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (microservice|distributed) ]] && agent_scores["microservices-distributed-systems-agent"]=$((${agent_scores["microservices-distributed-systems-agent"]:-0} + 8))
    
    # Database
    [[ "$task_desc" =~ (database|sql|query|schema|migration) ]] && agent_scores["database-architect"]=$((${agent_scores["database-architect"]:-0} + 5))
    [[ "$task_desc" =~ postgres ]] && agent_scores["postgresql-specialist"]=$((${agent_scores["postgresql-specialist"]:-0} + 10))
    [[ "$task_desc" =~ mysql ]] && agent_scores["mysql-specialist"]=$((${agent_scores["mysql-specialist"]:-0} + 10))
    [[ "$task_desc" =~ mongo ]] && agent_scores["mongodb-specialist"]=$((${agent_scores["mongodb-specialist"]:-0} + 10))
    [[ "$task_desc" =~ redis ]] && agent_scores["redis-specialist"]=$((${agent_scores["redis-specialist"]:-0} + 10))
    [[ "$task_desc" =~ elasticsearch ]] && agent_scores["elasticsearch-specialist"]=$((${agent_scores["elasticsearch-specialist"]:-0} + 10))
    [[ "$task_desc" =~ sqlite ]] && agent_scores["sqlite-specialist"]=$((${agent_scores["sqlite-specialist"]:-0} + 10))
    
    # Testing
    [[ "$task_desc" =~ (test|spec|tdd|bdd|coverage|quality) ]] && agent_scores["test-engineer"]=$((${agent_scores["test-engineer"]:-0} + 5))
    [[ "$task_desc" =~ (unit.test) ]] && agent_scores["jest-testing-specialist"]=$((${agent_scores["jest-testing-specialist"]:-0} + 5))
    [[ "$task_desc" =~ jest ]] && agent_scores["jest-testing-specialist"]=$((${agent_scores["jest-testing-specialist"]:-0} + 10))
    [[ "$task_desc" =~ cypress ]] && agent_scores["cypress-e2e-testing-specialist"]=$((${agent_scores["cypress-e2e-testing-specialist"]:-0} + 10))
    [[ "$task_desc" =~ playwright ]] && agent_scores["playwright-testing-specialist"]=$((${agent_scores["playwright-testing-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (e2e|end.to.end) ]] && agent_scores["integration-test-expert"]=$((${agent_scores["integration-test-expert"]:-0} + 5))
    [[ "$task_desc" =~ (integration) ]] && agent_scores["integration-test-expert"]=$((${agent_scores["integration-test-expert"]:-0} + 5))
    [[ "$task_desc" =~ (security.*test|pentest) ]] && agent_scores["security-testing-specialist"]=$((${agent_scores["security-testing-specialist"]:-0} + 8))
    [[ "$task_desc" =~ (performance.*test|load.*test) ]] && agent_scores["performance-load-integration-specialist"]=$((${agent_scores["performance-load-integration-specialist"]:-0} + 8))
    [[ "$task_desc" =~ (fuzz|fuzzing) ]] && agent_scores["fuzz-testing-specialist"]=$((${agent_scores["fuzz-testing-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (bdd|behavior.driven) ]] && agent_scores["bdd-specialist"]=$((${agent_scores["bdd-specialist"]:-0} + 8))
    
    # DevOps/Infrastructure
    [[ "$task_desc" =~ docker ]] && agent_scores["docker-containerization-specialist"]=$((${agent_scores["docker-containerization-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (kubernetes|k8s) ]] && agent_scores["kubernetes-orchestration-specialist"]=$((${agent_scores["kubernetes-orchestration-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (ci/cd|cicd|pipeline|deploy|deployment) ]] && agent_scores["devops-cicd-specialist"]=$((${agent_scores["devops-cicd-specialist"]:-0} + 5))
    [[ "$task_desc" =~ (ci/cd|cicd|pipeline) ]] && agent_scores["cicd-engineer"]=$((${agent_scores["cicd-engineer"]:-0} + 5))
    [[ "$task_desc" =~ aws ]] && agent_scores["aws-cloud-architect"]=$((${agent_scores["aws-cloud-architect"]:-0} + 10))
    [[ "$task_desc" =~ terraform ]] && agent_scores["cdk-solutions-architect"]=$((${agent_scores["cdk-solutions-architect"]:-0} + 8))
    [[ "$task_desc" =~ pulumi ]] && agent_scores["pulumi-cloud-engineer"]=$((${agent_scores["pulumi-cloud-engineer"]:-0} + 10))
    [[ "$task_desc" =~ nginx ]] && agent_scores["nginx-specialist"]=$((${agent_scores["nginx-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (gitops|argocd) ]] && agent_scores["argocd-gitops-specialist"]=$((${agent_scores["argocd-gitops-specialist"]:-0} + 8))
    [[ "$task_desc" =~ flux ]] && agent_scores["flux-gitops-engineer"]=$((${agent_scores["flux-gitops-engineer"]:-0} + 8))
    [[ "$task_desc" =~ serverless ]] && agent_scores["serverless-deployment-architect"]=$((${agent_scores["serverless-deployment-architect"]:-0} + 8))
    
    # AI/ML
    [[ "$task_desc" =~ (ai|artificial.intelligence|ml|machine.learning|neural|deep.learning) ]] && agent_scores["ai-ml-engineering-specialist"]=$((${agent_scores["ai-ml-engineering-specialist"]:-0} + 5))
    [[ "$task_desc" =~ pytorch ]] && agent_scores["pytorch-deep-learning-specialist"]=$((${agent_scores["pytorch-deep-learning-specialist"]:-0} + 10))
    [[ "$task_desc" =~ tensorflow ]] && agent_scores["tensorflow-machine-learning-specialist"]=$((${agent_scores["tensorflow-machine-learning-specialist"]:-0} + 10))
    [[ "$task_desc" =~ (prediction|forecast) ]] && agent_scores["real-time-prediction-engine"]=$((${agent_scores["real-time-prediction-engine"]:-0} + 5))
    [[ "$task_desc" =~ (anomaly|detection) ]] && agent_scores["anomaly-detection-predictions-agent"]=$((${agent_scores["anomaly-detection-predictions-agent"]:-0} + 5))
    
    # Architecture/Documentation
    [[ "$task_desc" =~ (architecture|design.pattern|system.design) ]] && agent_scores["architecture-analyst"]=$((${agent_scores["architecture-analyst"]:-0} + 5))
    [[ "$task_desc" =~ (code.structure|analyze) ]] && agent_scores["code-structure-analyzer"]=$((${agent_scores["code-structure-analyzer"]:-0} + 5))
    [[ "$task_desc" =~ (document|readme|docs) ]] && agent_scores["comprehensive-documentation-agent"]=$((${agent_scores["comprehensive-documentation-agent"]:-0} + 5))
    [[ "$task_desc" =~ (requirement|elicit) ]] && agent_scores["requirements-elicitation-agent"]=$((${agent_scores["requirements-elicitation-agent"]:-0} + 5))
    [[ "$task_desc" =~ prd ]] && agent_scores["prd-generator-agent"]=$((${agent_scores["prd-generator-agent"]:-0} + 10))
    [[ "$task_desc" =~ (executive.summary) ]] && agent_scores["executive-summary-generator-agent"]=$((${agent_scores["executive-summary-generator-agent"]:-0} + 8))
    
    # Security
    [[ "$task_desc" =~ (security|vulnerability|pentest|hardening) ]] && agent_scores["security-testing-specialist"]=$((${agent_scores["security-testing-specialist"]:-0} + 5))
    [[ "$task_desc" =~ (zero.trust) ]] && agent_scores["zero-trust-enforcer"]=$((${agent_scores["zero-trust-enforcer"]:-0} + 8))
    [[ "$task_desc" =~ (secure.code|security.hardened) ]] && agent_scores["security-hardened-code-writer-agent"]=$((${agent_scores["security-hardened-code-writer-agent"]:-0} + 5))
    
    # Performance
    [[ "$task_desc" =~ (performance|optimize|speed|profiling) ]] && agent_scores["performance-optimizer"]=$((${agent_scores["performance-optimizer"]:-0} + 5))
    [[ "$task_desc" =~ (scale|scaling|scalability) ]] && agent_scores["scalability-performance-engineer"]=$((${agent_scores["scalability-performance-engineer"]:-0} + 5))
    
    # Code Review/Quality
    [[ "$task_desc" =~ (review|code.review) ]] && agent_scores["code-reviewer"]=$((${agent_scores["code-reviewer"]:-0} + 8))
    [[ "$task_desc" =~ (refactor|modernize) ]] && agent_scores["tdd-refactoring-specialist"]=$((${agent_scores["tdd-refactoring-specialist"]:-0} + 5))
    
    # Programming Languages
    [[ "$task_desc" =~ typescript ]] && agent_scores["typescript-specialist"]=$((${agent_scores["typescript-specialist"]:-0} + 8))
    [[ "$task_desc" =~ javascript ]] && agent_scores["javascript-typescript-specialist"]=$((${agent_scores["javascript-typescript-specialist"]:-0} + 5))
    [[ "$task_desc" =~ python ]] && agent_scores["python-specialist"]=$((${agent_scores["python-specialist"]:-0} + 8))
    [[ "$task_desc" =~ rust ]] && agent_scores["rust-specialist"]=$((${agent_scores["rust-specialist"]:-0} + 8))
    [[ "$task_desc" =~ (go|golang) ]] && agent_scores["go-specialist"]=$((${agent_scores["go-specialist"]:-0} + 8))
    [[ "$task_desc" =~ java[[:space:]] ]] && agent_scores["java-specialist"]=$((${agent_scores["java-specialist"]:-0} + 8))
    [[ "$task_desc" =~ (c\#|csharp|\.net|dotnet) ]] && agent_scores["csharp-specialist"]=$((${agent_scores["csharp-specialist"]:-0} + 8))
    [[ "$task_desc" =~ (ruby|rails) ]] && agent_scores["ruby-rails-specialist"]=$((${agent_scores["ruby-rails-specialist"]:-0} + 8))
    [[ "$task_desc" =~ php ]] && agent_scores["php-specialist"]=$((${agent_scores["php-specialist"]:-0} + 8))
    [[ "$task_desc" =~ swift ]] && agent_scores["swift-specialist"]=$((${agent_scores["swift-specialist"]:-0} + 8))
    [[ "$task_desc" =~ kotlin ]] && agent_scores["kotlin-specialist"]=$((${agent_scores["kotlin-specialist"]:-0} + 8))
    [[ "$task_desc" =~ flutter ]] && agent_scores["flutter-specialist-agent"]=$((${agent_scores["flutter-specialist-agent"]:-0} + 10))
    
    # Add general-purpose as fallback with low score
    agent_scores["general-purpose"]=$((${agent_scores["general-purpose"]:-0} + 1))
    
    # Sort agents by score and get top 5
    for agent in "${!agent_scores[@]}"; do
        echo "${agent_scores[$agent]}:$agent"
    done | sort -rn | head -5
}

# Main execution
if [[ -n "$TASK_DESC" ]]; then
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "🎯 AGENT RECOMMENDATION FOR TASK TOOL"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "Task: \"$TASK_DESC\""
    echo ""
    echo "📋 TOP 5 RECOMMENDED AGENTS (in priority order):"
    echo "────────────────────────────────────────────────────────"
    
    # Get and display top 5 agents
    top_agents=()
    agent_count=0
    while IFS=: read -r score agent; do
        agent_count=$((agent_count + 1))
        top_agents+=("$agent")
        
        # Add confidence indicator based on score
        if [[ $score -ge 10 ]]; then
            confidence="⭐⭐⭐ PERFECT MATCH"
        elif [[ $score -ge 8 ]]; then
            confidence="⭐⭐ STRONG MATCH"
        elif [[ $score -ge 5 ]]; then
            confidence="⭐ GOOD MATCH"
        else
            confidence="GENERAL PURPOSE"
        fi
        
        echo "  $agent_count. $agent [$confidence]"
    done < <(score_agents "$TASK_DESC")
    
    echo ""
    echo "⚡ PARALLEL EXECUTION WITH BASH TOOL:"
    echo "────────────────────────────────────────────────────────"
    
    # Determine parallel execution strategy
    if [[ ${#top_agents[@]} -ge 2 ]]; then
        echo "✅ RECOMMENDED: Launch multiple tasks in parallel using BATCH execution!"
        echo ""
        echo "🎯 OPTIMAL AGENT SELECTION:"
        echo "  • Primary Agent: ${top_agents[0]}"
        if [[ ${#top_agents[@]} -ge 2 ]]; then
            echo "  • Secondary Agent: ${top_agents[1]}"
        fi
        if [[ ${#top_agents[@]} -ge 3 ]]; then
            echo "  • Supporting Agent: ${top_agents[2]}"
        fi
        echo ""
        echo "💡 PARALLEL EXECUTION INSTRUCTIONS:"
        echo "────────────────────────────────────────────"
        echo "  1. Create MULTIPLE Task tool calls in a SINGLE message"
        echo "  2. Use the Bash tool's batch capability for parallel execution"
        echo "  3. Each task should use the BEST agent from the list above"
        echo ""
        echo "📝 EXAMPLE PARALLEL EXECUTION:"
        echo "  Message with multiple tool calls:"
        echo "    - Task 1: subagent_type='${top_agents[0]}'"
        echo "              prompt='Handle main implementation'"
        if [[ ${#top_agents[@]} -ge 2 ]]; then
            echo "    - Task 2: subagent_type='${top_agents[1]}'"
            echo "              prompt='Handle related aspects'"
        fi
        if [[ ${#top_agents[@]} -ge 3 ]]; then
            echo "    - Task 3: subagent_type='${top_agents[2]}'"
            echo "              prompt='Handle supporting work'"
        fi
        echo ""
        echo "⚡ These will execute IN PARALLEL automatically!"
    else
        echo "ℹ️ Single agent execution for this focused task"
        echo "  Use: subagent_type='${top_agents[0]}'"
    fi
    
    echo ""
    echo "🔄 BATCH EXECUTION BEST PRACTICES:"
    echo "────────────────────────────────────────────────────────"
    echo "  • Break complex tasks into parallel subtasks"
    echo "  • Assign the BEST specialist agent to each subtask"
    echo "  • Use batch tool calls (multiple in one message)"
    echo "  • Let agents work simultaneously for speed"
    echo ""
    echo "⚠️ CRITICAL REMINDERS FOR CLAUDE CODE:"
    echo "────────────────────────────────────────────────────────"
    echo "  1. ALWAYS use the subagent_type parameter"
    echo "  2. SELECT the best agent from recommendations above"
    echo "  3. BATCH multiple Task tools in ONE message for parallel execution"
    echo "  4. Each task gets its OWN specialized agent"
    echo "  5. Agents run IN PARALLEL via Bash tool coordination"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    # Log recommendations
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] RECOMMENDED: ${top_agents[*]} for: $TASK_DESC" >> "$RECOMMENDATION_LOG"
    
    # Save to JSON registry if jq is available
    if command -v jq >/dev/null 2>&1; then
        agents_json=$(printf '%s\n' "${top_agents[@]}" | jq -R . | jq -s .)
        jq --arg task "$TASK_DESC" \
           --argjson agents "$agents_json" \
           --arg time "$CURRENT_TIME" \
           '. += [{"task": $task, "recommended_agents": $agents, "timestamp": ($time | tonumber)}]' \
           "$AGENT_REGISTRY" > "${AGENT_REGISTRY}.tmp" && mv "${AGENT_REGISTRY}.tmp" "$AGENT_REGISTRY"
    fi
else
    echo "ℹ️ No task description provided. Set CLAUDE_TASK_DESC or pass as argument."
    echo ""
    echo "⚠️ REMINDER: Always use the subagent_type parameter with Task tool!"
    echo "Available agent types can be found in the agent library."
fi

exit 0