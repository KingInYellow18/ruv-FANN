#!/usr/bin/env node

/**
 * Test script to demonstrate memory optimization
 */

import { NeuralCLI, MemoryOptimizer, PATTERN_MEMORY_CONFIG } from '../src/neural';
import { NeuralAgentFactory, COGNITIVE_PATTERNS } from '../src/neural-agent';

async function testMemoryOptimization() {

  const neuralCLI = new NeuralCLI();
  await neuralCLI.initialize();

  // Test 1: Check memory usage before optimization

  const beforeOptimization = {};
  for (const pattern of Object.keys(PATTERN_MEMORY_CONFIG)) {
    const memory = await neuralCLI.getPatternMemoryUsage(pattern);
    beforeOptimization[pattern] = memory;
  }

  // Test 2: Initialize memory pools
  await neuralCLI.initializeMemoryPools();

  // Test 3: Check memory usage after optimization

  for (const pattern of Object.keys(PATTERN_MEMORY_CONFIG)) {
    const beforeMem = beforeOptimization[pattern];
    const afterMem = await neuralCLI.getPatternMemoryUsage(pattern);
    const reduction = ((beforeMem - afterMem) / beforeMem * 100).toFixed(1);

      `${pattern.padEnd(12)} | ${beforeMem.toFixed(0).padStart(6)} | ${afterMem.toFixed(0).padStart(6)} | ${reduction.padStart(8)}%`,
    );
  }

  // Test 4: Check memory pool statistics
  const poolStats = neuralCLI.memoryOptimizer.getPoolStats();

  // Test 5: Create neural agents and check their memory
  await NeuralAgentFactory.initializeFactory();

  const agents = [];
  for (const agentType of ['researcher', 'coder', 'analyst']) {
    const agent = NeuralAgentFactory.createNeuralAgent(
      { id: `test-${agentType}`, type: agentType },
      agentType,
    );
    agents.push(agent);

    const status = agent.getStatus();
  }

  // Test 6: Simulate garbage collection
  const collected = await neuralCLI.memoryOptimizer.garbageCollect();

}

// Run the test
testMemoryOptimization().catch(console.error);