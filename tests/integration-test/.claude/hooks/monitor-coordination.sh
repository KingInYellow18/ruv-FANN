#!/bin/bash
# Real-time Coordination Monitoring Dashboard
# Provides live view of agent spawning, task execution, and resource usage

set -euo pipefail

# Configuration
REFRESH_INTERVAL=2
REGISTRY=".claude-flow/spawn-registry.log"
TASK_REGISTRY=".claude-flow/task-registry.json"
KILLSWITCH=".claude-flow/spawn-killswitch.txt"
EVENTS_LOG=".claude-flow/spawn-events.log"
COORDINATION_LOG=".claude-flow/coordination.log"

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

# Function to get current metrics
get_current_metrics() {
    local current_time recent_spawns concurrent_agents active_tasks
    
    current_time=$(date +%s)
    recent_spawns=$(awk -v cutoff=$((current_time - 300)) '$1 >= cutoff' "$REGISTRY" 2>/dev/null | wc -l || echo 0)
    concurrent_agents=$(ps aux | grep -c "[c]laude.*Task" 2>/dev/null || echo 0)
    
    if command -v jq >/dev/null 2>&1 && [[ -f "$TASK_REGISTRY" ]]; then
        active_tasks=$(jq '[.[] | select(.status == "running" or .status == "spawning")] | length' "$TASK_REGISTRY" 2>/dev/null || echo 0)
    else
        active_tasks="N/A"
    fi
    
    echo "$recent_spawns $concurrent_agents $active_tasks"
}

# Function to display task distribution
show_task_distribution() {
    if command -v jq >/dev/null 2>&1 && [[ -f "$TASK_REGISTRY" ]]; then
        echo -e "${CYAN}📋 ACTIVE TASK DISTRIBUTION:${NC}"
        jq -r '
        [.[] | select(.status == "running" or .status == "spawning")] | 
        group_by(.type) | 
        map("  \(.[0].type): \(length) tasks") | 
        .[]
        ' "$TASK_REGISTRY" 2>/dev/null || echo "  No active tasks"
    else
        echo -e "${CYAN}📋 TASK TRACKING:${NC} JSON registry not available"
    fi
}

# Function to show recent events
show_recent_events() {
    echo -e "\n${CYAN}📝 RECENT EVENTS (Last 5):${NC}"
    if [[ -f "$EVENTS_LOG" ]]; then
        tail -n 5 "$EVENTS_LOG" | while IFS= read -r line; do
            if [[ "$line" == *"BLOCKED"* ]]; then
                echo -e "${RED}$line${NC}"
            elif [[ "$line" == *"APPROVED"* ]]; then
                echo -e "${GREEN}$line${NC}"
            elif [[ "$line" == *"WARNING"* ]]; then
                echo -e "${YELLOW}$line${NC}"
            else
                echo "$line"
            fi
        done
    else
        echo "  No events logged yet"
    fi
}

# Function to show system status
show_system_status() {
    local cpu_usage mem_usage load_avg
    
    echo -e "\n${CYAN}🖥️  SYSTEM RESOURCES:${NC}"
    
    # CPU usage
    if command -v top >/dev/null 2>&1; then
        cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1 2>/dev/null || echo "N/A")
        if [[ "$cpu_usage" != "N/A" ]]; then
            if (( ${cpu_usage%.*} > 80 )); then
                echo -e "  CPU: ${RED}${cpu_usage}%${NC} (HIGH)"
            elif (( ${cpu_usage%.*} > 60 )); then
                echo -e "  CPU: ${YELLOW}${cpu_usage}%${NC} (MODERATE)"
            else
                echo -e "  CPU: ${GREEN}${cpu_usage}%${NC} (OK)"
            fi
        else
            echo "  CPU: N/A"
        fi
    fi
    
    # Memory usage
    if command -v free >/dev/null 2>&1; then
        mem_usage=$(free | grep Mem | awk '{printf "%.1f", $3/$2 * 100.0}' 2>/dev/null || echo "N/A")
        if [[ "$mem_usage" != "N/A" ]]; then
            if (( ${mem_usage%.*} > 85 )); then
                echo -e "  Memory: ${RED}${mem_usage}%${NC} (HIGH)"
            elif (( ${mem_usage%.*} > 70 )); then
                echo -e "  Memory: ${YELLOW}${mem_usage}%${NC} (MODERATE)"
            else
                echo -e "  Memory: ${GREEN}${mem_usage}%${NC} (OK)"
            fi
        else
            echo "  Memory: N/A"
        fi
    fi
    
    # Load average
    if [[ -f /proc/loadavg ]]; then
        load_avg=$(cut -d' ' -f1-3 /proc/loadavg 2>/dev/null || echo "N/A")
        echo "  Load: $load_avg"
    fi
    
    # Disk space for current directory
    if command -v df >/dev/null 2>&1; then
        local disk_usage
        disk_usage=$(df . | tail -1 | awk '{print $5}' | cut -d'%' -f1 2>/dev/null || echo "N/A")
        if [[ "$disk_usage" != "N/A" ]]; then
            echo "  Disk: ${disk_usage}%"
        fi
    fi
}

# Function to show coordination recommendations
show_recommendations() {
    local metrics recent_spawns concurrent_agents active_tasks
    read -r recent_spawns concurrent_agents active_tasks <<< "$(get_current_metrics)"
    
    echo -e "\n${CYAN}💡 COORDINATION RECOMMENDATIONS:${NC}"
    
    if [[ $recent_spawns -gt 20 ]]; then
        echo -e "  ${YELLOW}⚠️  High spawn rate ($recent_spawns/25) - monitor for cascading${NC}"
    fi
    
    if [[ $concurrent_agents -gt 10 ]]; then
        echo -e "  ${YELLOW}⚠️  Many concurrent agents ($concurrent_agents/15) - consider coordination${NC}"
    elif [[ $concurrent_agents -gt 0 ]] && [[ $active_tasks != "N/A" ]] && [[ $active_tasks -gt $concurrent_agents ]]; then
        echo -e "  ${GREEN}✅ Good parallelization: $concurrent_agents agents handling $active_tasks tasks${NC}"
    fi
    
    if [[ $active_tasks != "N/A" ]] && [[ $active_tasks -gt 8 ]]; then
        echo -e "  ${BLUE}📊 High task load - consider using coordinator agents${NC}"
    fi
    
    if [[ $recent_spawns -eq 0 ]] && [[ $concurrent_agents -eq 0 ]]; then
        echo -e "  ${GREEN}✅ System idle - ready for new tasks${NC}"
    fi
}

# Function to check for issues
check_system_health() {
    echo -e "\n${CYAN}🏥 SYSTEM HEALTH:${NC}"
    
    # Check for killswitch
    if [[ -f "$KILLSWITCH" ]]; then
        echo -e "  ${RED}🚨 EMERGENCY KILLSWITCH ACTIVE${NC}"
        echo -e "  ${RED}   All spawning is disabled - run: rm $KILLSWITCH${NC}"
        return
    fi
    
    # Check for circuit breaker
    if [[ -f "$KILLSWITCH" ]] && grep -q "CIRCUIT_BREAKER" "$KILLSWITCH" 2>/dev/null; then
        echo -e "  ${RED}🔌 CIRCUIT BREAKER TRIGGERED${NC}"
        echo -e "  ${RED}   Automatic safety stop due to rapid spawning${NC}"
        return
    fi
    
    # Check file permissions
    local status="OK"
    if [[ ! -r "$REGISTRY" ]]; then
        echo -e "  ${YELLOW}⚠️  Cannot read spawn registry${NC}"
        status="WARNING"
    fi
    
    if [[ ! -x ".claude/hooks/spawn-limiter.sh" ]]; then
        echo -e "  ${YELLOW}⚠️  Spawn limiter script not executable${NC}"
        status="WARNING"
    fi
    
    if [[ "$status" == "OK" ]]; then
        echo -e "  ${GREEN}✅ All systems operational${NC}"
    fi
}

# Main monitoring loop
main_loop() {
    while true; do
        clear
        echo -e "${WHITE}╔══════════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${WHITE}║                    CLAUDE COORDINATION MONITOR                    ║${NC}"
        echo -e "${WHITE}╚══════════════════════════════════════════════════════════════════╝${NC}"
        echo -e "${WHITE}$(date)${NC}\n"
        
        # Get current metrics
        local metrics recent_spawns concurrent_agents active_tasks
        read -r recent_spawns concurrent_agents active_tasks <<< "$(get_current_metrics)"
        
        # Display main metrics
        echo -e "${CYAN}🎯 COORDINATION METRICS:${NC}"
        echo -e "  Recent Spawns (5min): ${WHITE}${recent_spawns}/25${NC}"
        echo -e "  Concurrent Agents: ${WHITE}${concurrent_agents}/15${NC}"
        echo -e "  Active Tasks: ${WHITE}${active_tasks}${NC}"
        
        # Status indicator
        if [[ $recent_spawns -gt 20 ]] || [[ $concurrent_agents -gt 12 ]]; then
            echo -e "  Status: ${RED}🔥 HIGH LOAD${NC}"
        elif [[ $recent_spawns -gt 10 ]] || [[ $concurrent_agents -gt 5 ]]; then
            echo -e "  Status: ${YELLOW}⚡ ACTIVE${NC}"
        else
            echo -e "  Status: ${GREEN}✅ NORMAL${NC}"
        fi
        
        # Show detailed information
        show_task_distribution
        show_recent_events
        show_system_status
        show_recommendations
        check_system_health
        
        echo -e "\n${CYAN}Controls: Ctrl+C to exit | Refresh every ${REFRESH_INTERVAL}s${NC}"
        
        sleep $REFRESH_INTERVAL
    done
}

# Handle script arguments
case "${1:-monitor}" in
    "monitor"|"")
        echo "Starting coordination monitor..."
        main_loop
        ;;
    "status")
        # One-time status check
        metrics=($(get_current_metrics))
        echo "Recent spawns: ${metrics[0]}/25"
        echo "Concurrent agents: ${metrics[1]}/15"  
        echo "Active tasks: ${metrics[2]}"
        ;;
    "reset")
        echo "Resetting coordination system..."
        rm -f "$KILLSWITCH"
        > "$REGISTRY"
        echo '[]' > "$TASK_REGISTRY"
        echo "System reset complete"
        ;;
    *)
        echo "Usage: $0 [monitor|status|reset]"
        echo "  monitor: Real-time dashboard (default)"
        echo "  status:  One-time status check"  
        echo "  reset:   Reset all tracking files"
        exit 1
        ;;
esac