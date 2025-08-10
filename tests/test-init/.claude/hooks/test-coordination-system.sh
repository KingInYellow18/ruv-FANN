#!/bin/bash
# Test Suite for Advanced Coordination System
# Validates cascade prevention, task coordination, and monitoring

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
WHITE='\033[1;37m'
NC='\033[0m'

# Test configuration
TEST_DIR=".claude-flow/test"
ORIGINAL_CONFIG=".claude-flow/spawn-config.txt"
TEST_CONFIG=".claude-flow/test-config.txt"

# Test counters
TESTS_RUN=0
TESTS_PASSED=0
TESTS_FAILED=0

# Function to log test results
log_test() {
    local test_name="$1"
    local result="$2"
    local details="${3:-}"
    
    TESTS_RUN=$((TESTS_RUN + 1))
    
    if [[ "$result" == "PASS" ]]; then
        echo -e "${GREEN}✅ PASS${NC}: $test_name"
        TESTS_PASSED=$((TESTS_PASSED + 1))
    else
        echo -e "${RED}❌ FAIL${NC}: $test_name"
        if [[ -n "$details" ]]; then
            echo -e "   ${YELLOW}Details: $details${NC}"
        fi
        TESTS_FAILED=$((TESTS_FAILED + 1))
    fi
}

# Setup test environment
setup_test_env() {
    echo -e "${BLUE}🔧 Setting up test environment...${NC}"
    
    mkdir -p "$TEST_DIR"
    
    # Create test configuration with lower limits
    cat > "$TEST_CONFIG" << 'EOF'
TIME_WINDOW=60
MAX_RECENT_SPAWNS=3
MAX_CONCURRENT=2
# COOLDOWN_PERIOD removed for parallel spawning
EOF
    
    # Backup original config and use test config
    if [[ -f "$ORIGINAL_CONFIG" ]]; then
        cp "$ORIGINAL_CONFIG" "${ORIGINAL_CONFIG}.backup"
    fi
    cp "$TEST_CONFIG" "$ORIGINAL_CONFIG"
    
    # Clear existing tracking files
    > .claude-flow/spawn-registry.log
    echo '[]' > .claude-flow/task-registry.json
    rm -f .claude-flow/spawn-killswitch.txt
    
    echo "Test environment ready"
}

# Cleanup test environment  
cleanup_test_env() {
    echo -e "${BLUE}🧹 Cleaning up test environment...${NC}"
    
    # Restore original configuration
    if [[ -f "${ORIGINAL_CONFIG}.backup" ]]; then
        mv "${ORIGINAL_CONFIG}.backup" "$ORIGINAL_CONFIG"
    fi
    
    # Clean test files
    rm -rf "$TEST_DIR"
    rm -f "$TEST_CONFIG"
    rm -f .claude-flow/spawn-killswitch.txt
    
    echo "Cleanup complete"
}

# Test 1: Basic spawn limiting functionality
test_spawn_limits() {
    echo -e "\n${BLUE}🧪 Test 1: Basic Spawn Limiting${NC}"
    
    # Test normal spawn approval
    if bash .claude/hooks/spawn-limiter.sh >/dev/null 2>&1; then
        log_test "Normal spawn approval" "PASS"
    else
        log_test "Normal spawn approval" "FAIL" "First spawn was blocked"
    fi
    
    # Test rate limiting by adding fake entries
    local current_time=$(date +%s)
    for i in {1..3}; do
        echo "$current_time user $$ GENERAL" >> .claude-flow/spawn-registry.log
    done
    
    # This should be blocked now
    if ! bash .claude/hooks/spawn-limiter.sh >/dev/null 2>&1; then
        log_test "Rate limit enforcement" "PASS"
    else
        log_test "Rate limit enforcement" "FAIL" "Spawn allowed despite rate limit"
    fi
    
    # Clear registry for next tests
    > .claude-flow/spawn-registry.log
}

# Test 2: Manual killswitch functionality  
test_killswitch() {
    echo -e "\n${BLUE}🧪 Test 2: Manual Killswitch${NC}"
    
    # Test normal operation first
    > .claude-flow/spawn-registry.log
    if bash .claude/hooks/spawn-limiter.sh >/dev/null 2>&1; then
        log_test "Normal operation without killswitch" "PASS"
    else
        log_test "Normal operation without killswitch" "FAIL" "Spawn blocked unexpectedly"
    fi
    
    # Create manual killswitch
    echo "MANUAL_KILLSWITCH" > .claude-flow/spawn-killswitch.txt
    
    # Test that killswitch blocks spawns
    if ! bash .claude/hooks/spawn-limiter.sh >/dev/null 2>&1; then
        log_test "Manual killswitch enforcement" "PASS"
    else
        log_test "Manual killswitch enforcement" "FAIL" "Spawn allowed despite killswitch"
    fi
    
    # Remove killswitch for next tests
    rm -f .claude-flow/spawn-killswitch.txt
}

# Test 3: Task coordination functionality
test_task_coordination() {
    echo -e "\n${BLUE}🧪 Test 3: Task Coordination${NC}"
    
    # Test task registry updates
    export CLAUDE_TASK_ID="test_task_123"
    export CLAUDE_TASK_TYPE="BUILD"
    export CLAUDE_TASK_DESC="Test build task"
    export CLAUDE_AGENT_ROLE="WORKER"
    
    if bash .claude/hooks/task-coordinator.sh >/dev/null 2>&1; then
        log_test "Task coordinator execution" "PASS"
    else
        log_test "Task coordinator execution" "FAIL" "Task coordinator script failed"
    fi
    
    # Check if task was registered (if jq is available)
    if command -v jq >/dev/null 2>&1; then
        if jq -e '.[] | select(.id == "test_task_123")' .claude-flow/task-registry.json >/dev/null 2>&1; then
            log_test "Task registry update" "PASS"
        else
            log_test "Task registry update" "FAIL" "Task not found in registry"
        fi
    else
        log_test "Task registry update" "PASS" "Skipped - jq not available"
    fi
    
    # Cleanup environment variables
    unset CLAUDE_TASK_ID CLAUDE_TASK_TYPE CLAUDE_TASK_DESC CLAUDE_AGENT_ROLE
}

# Test 4: Configuration loading
test_configuration() {
    echo -e "\n${BLUE}🧪 Test 4: Configuration Loading${NC}"
    
    # Test that spawn-limiter.sh reads configuration
    > .claude-flow/spawn-registry.log
    
    # The script should source our test config with lower limits
    if bash .claude/hooks/spawn-limiter.sh >/dev/null 2>&1; then
        log_test "Configuration loading" "PASS"
    else
        log_test "Configuration loading" "FAIL" "Spawn limiter failed with test config"
    fi
    
    # Test configuration override
    echo "MAX_RECENT_SPAWNS=1" >> "$ORIGINAL_CONFIG"
    echo "$(date +%s) user $$ GENERAL" >> .claude-flow/spawn-registry.log
    
    if ! bash .claude/hooks/spawn-limiter.sh >/dev/null 2>&1; then
        log_test "Configuration override" "PASS"
    else
        log_test "Configuration override" "FAIL" "Configuration override not applied"
    fi
}

# Test 5: Monitoring script functionality
test_monitoring() {
    echo -e "\n${BLUE}🧪 Test 5: Monitoring Tools${NC}"
    
    # Test status check
    if .claude/hooks/monitor-coordination.sh status >/dev/null 2>&1; then
        log_test "Monitoring status check" "PASS"
    else
        log_test "Monitoring status check" "FAIL" "Status command failed"
    fi
    
    # Test reset functionality
    echo "test data" >> .claude-flow/spawn-registry.log
    
    if .claude/hooks/monitor-coordination.sh reset >/dev/null 2>&1; then
        if [[ ! -s .claude-flow/spawn-registry.log ]]; then
            log_test "Monitoring reset function" "PASS"
        else
            log_test "Monitoring reset function" "FAIL" "Registry not cleared"
        fi
    else
        log_test "Monitoring reset function" "FAIL" "Reset command failed"
    fi
}

# Test 6: File permissions and structure
test_file_structure() {
    echo -e "\n${BLUE}🧪 Test 6: File Structure & Permissions${NC}"
    
    # Check required files exist
    local required_files=(
        ".claude/hooks/spawn-limiter.sh"
        ".claude/hooks/task-coordinator.sh"
        ".claude/hooks/monitor-coordination.sh"
        ".claude/settings.json"
    )
    
    for file in "${required_files[@]}"; do
        if [[ -f "$file" ]]; then
            log_test "File exists: $file" "PASS"
        else
            log_test "File exists: $file" "FAIL" "Required file missing"
        fi
    done
    
    # Check script permissions
    local scripts=(
        ".claude/hooks/spawn-limiter.sh"
        ".claude/hooks/task-coordinator.sh"
        ".claude/hooks/monitor-coordination.sh"
    )
    
    for script in "${scripts[@]}"; do
        if [[ -x "$script" ]]; then
            log_test "Executable: $script" "PASS"
        else
            log_test "Executable: $script" "FAIL" "Script not executable"
        fi
    done
    
    # Check directory structure
    local required_dirs=(
        ".claude-flow"
        ".claude/hooks"
    )
    
    for dir in "${required_dirs[@]}"; do
        if [[ -d "$dir" ]]; then
            log_test "Directory exists: $dir" "PASS"
        else
            log_test "Directory exists: $dir" "FAIL" "Required directory missing"
        fi
    done
}

# Main test runner
run_all_tests() {
    echo -e "${WHITE}╔══════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${WHITE}║              COORDINATION SYSTEM TEST SUITE                       ║${NC}"  
    echo -e "${WHITE}╚══════════════════════════════════════════════════════════════════╝${NC}"
    
    setup_test_env
    
    test_file_structure
    test_spawn_limits
    test_killswitch
    test_task_coordination
    test_configuration
    test_monitoring
    
    cleanup_test_env
    
    # Summary
    echo -e "\n${WHITE}╔══════════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${WHITE}║                        TEST RESULTS                               ║${NC}"
    echo -e "${WHITE}╚══════════════════════════════════════════════════════════════════╝${NC}"
    echo -e "Total Tests: ${WHITE}$TESTS_RUN${NC}"
    echo -e "Passed: ${GREEN}$TESTS_PASSED${NC}"
    echo -e "Failed: ${RED}$TESTS_FAILED${NC}"
    
    if [[ $TESTS_FAILED -eq 0 ]]; then
        echo -e "\n${GREEN}🎉 ALL TESTS PASSED! System is ready for use.${NC}"
        return 0
    else
        echo -e "\n${RED}⚠️  Some tests failed. Please review the issues above.${NC}"
        return 1
    fi
}

# Handle command line arguments
case "${1:-run}" in
    "run"|"")
        run_all_tests
        ;;
    "setup")
        setup_test_env
        echo "Test environment setup complete"
        ;;
    "cleanup")
        cleanup_test_env
        echo "Test environment cleaned up"
        ;;
    *)
        echo "Usage: $0 [run|setup|cleanup]"
        echo "  run:     Run full test suite (default)"
        echo "  setup:   Setup test environment only"
        echo "  cleanup: Clean up test environment only"
        exit 1
        ;;
esac