#!/usr/bin/env node

/**
 * Comprehensive orchestration test covering edge cases and different scenarios
 */

import path from 'path';
process.chdir(path.join(__dirname, '..'));

import { EnhancedMCPTools } from '../src/mcp-tools-enhanced';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function comprehensiveOrchestrationTest() {

  const mcpTools = new EnhancedMCPTools();

  try {
    // Test 1: Initialize multiple swarms
    const swarm1 = await mcpTools.swarm_init({
      topology: 'mesh',
      maxAgents: 3,
      strategy: 'balanced',
    });
    const swarm2 = await mcpTools.swarm_init({
      topology: 'star',
      maxAgents: 2,
      strategy: 'balanced',
    });

    // Test 2: Spawn different types of agents
    const agentTypes = ['researcher', 'coder', 'analyst', 'optimizer', 'coordinator'];
    let agentCount = 0;

    for (let i = 0; i < agentTypes.length; i++) {
      await mcpTools.agent_spawn({
        type: agentTypes[i],
        name: `${agentTypes[i]}-agent-${i}`,
        capabilities: [agentTypes[i], 'general', 'task-execution'],
      });
      agentCount++;
    }

    // Test 3: Check agent list functionality
    const allAgents = await mcpTools.agent_list({ filter: 'all' });
    const idleAgents = await mcpTools.agent_list({ filter: 'idle' });

    // Test 4: Test capability-based task assignment
    const capabilityTasks = [
      {
        description: 'Research quantum computing applications',
        capabilities: ['researcher'],
        priority: 'high',
      },
      {
        description: 'Optimize database queries',
        capabilities: ['optimizer'],
        priority: 'medium',
      },
      {
        description: 'Coordinate team activities',
        capabilities: ['coordinator'],
        priority: 'low',
      },
    ];

    const capabilityResults = [];
    for (const task of capabilityTasks) {
      const result = await mcpTools.task_orchestrate({
        task: task.description,
        priority: task.priority,
        requiredCapabilities: task.capabilities,
        maxAgents: 1,
      });
      capabilityResults.push(result);
    }

    // Test 5: Test maxAgents parameter
    const multiAgentTask = await mcpTools.task_orchestrate({
      task: 'Large-scale data analysis requiring multiple agents',
      priority: 'high',
      maxAgents: 3,
      strategy: 'parallel',
    });
    console.log(`✅ Multi-agent task assigned to ${multiAgentTask.assigned_agents.length} agents (max: 3)`);

    // Test 6: Test task queue when all agents are busy
    // First, make all agents busy with long-running tasks
    const longRunningTasks = [];
    for (let i = 0; i < 3; i++) {
      const task = await mcpTools.task_orchestrate({
        task: `Long running task ${i + 1}`,
        priority: 'medium',
        maxAgents: 2,
      });
      longRunningTasks.push(task);
    }

    // Wait a bit, then try to orchestrate when agents are busy
    await delay(100);

    try {
      await mcpTools.task_orchestrate({
        task: 'Task when all agents are busy',
        priority: 'high',
        maxAgents: 1,
      });
    } catch (error) {
      if (error.message.includes('No agents available')) {
      } else {
        throw error;
      }
    }

    // Wait for tasks to complete
    await delay(1000);

    // Test 7: Test task status and results
    for (const taskResult of capabilityResults) {
      const status = await mcpTools.task_status({
        taskId: taskResult.taskId,
        detailed: true,
      });

      if (status.status === 'completed') {
        const results = await mcpTools.task_results({
          taskId: taskResult.taskId,
          format: 'summary',
        });
      }
    }

    // Test 8: Test swarm metrics
    const swarmStatus = await mcpTools.swarm_status({ verbose: true });
    console.log(`🔧 Runtime features: ${Object.keys(swarmStatus.runtime_info.features).filter(f => swarmStatus.runtime_info.features[f]).join(', ')}`);

    // Test 9: Test memory usage tracking
    const memoryUsage = await mcpTools.memory_usage({ detail: 'summary' });
    console.log(`   WASM: ${memoryUsage.wasm_mb.toFixed(2)} MB, JS: ${memoryUsage.javascript_mb.toFixed(2)} MB`);

    // Test 10: Test error handling
    console.log('\n🔟 Testing error handling...');
    try {
      await mcpTools.task_orchestrate({
        task: 'Task with invalid swarm',
        priority: 'high',
      });
      // If we get here, clear the swarms first
      mcpTools.activeSwarms.clear();
      await mcpTools.task_orchestrate({
        task: 'Task with no swarm',
        priority: 'high',
      });
    } catch (error) {
      if (error.message.includes('No active swarm found')) {
        console.log('✅ Correctly handled error when no swarm is available');
      } else {
        throw error;
      }
    }

    console.log('   - Error handling for edge cases');

    return true;

  } catch (error) {
    console.error('\n❌ Comprehensive test failed:', error.message);
    console.error(error.stack);
    return false;
  }
}

// Run the comprehensive test
// Direct execution
comprehensiveOrchestrationTest()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Unhandled error:', error);
    process.exit(1);
  });

export { comprehensiveOrchestrationTest };