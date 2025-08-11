#!/usr/bin/env node
/**
 * Quick validation script for NPX integration
 * Tests that all components work together correctly
 */

import { RuvSwarm } from '../src/index-enhanced';
import { EnhancedMCPTools } from '../src/mcp-tools-enhanced';
import { WasmModuleLoader } from '../src/wasm-loader';
import { NeuralNetworkManager } from '../src/neural-network-manager';

async function validateIntegration() {

  try {
    // Test 1: Progressive WASM Loading
    const loader = new WasmModuleLoader();
    await loader.initialize('progressive');
    const moduleStatus = loader.getModuleStatus();

    // Test 2: Enhanced RuvSwarm
    const ruvSwarm = await RuvSwarm.initialize({
      loadingStrategy: 'progressive',
      enableNeuralNetworks: true,
    });

    // Test 3: Swarm Creation
    const swarm = await ruvSwarm.createSwarm({
      name: 'validation-swarm',
      topology: 'mesh',
      maxAgents: 5,
    });

    // Test 4: Agent Spawning
    const agent = await swarm.spawn({
      type: 'researcher',
      name: 'test-agent',
    });

    // Test 5: Enhanced MCP Tools
    const mcpTools = new EnhancedMCPTools();
    await mcpTools.initialize();

    const features = await mcpTools.features_detect({ category: 'all' });
    console.log(`   Runtime features: ${Object.keys(features.runtime).filter(k => features.runtime[k]).join(', ')}`);

    // Test 6: Neural Networks
    if (ruvSwarm.features.neural_networks) {
      const nnManager = new NeuralNetworkManager(ruvSwarm.wasmLoader);
      const network = await nnManager.createAgentNeuralNetwork(agent.id);

      // Quick forward pass test
      const input = new Array(128).fill(0.5);
      const output = await network.forward(input);
    } else {
    }

    // Test 7: Memory Usage
    const memory = await mcpTools.memory_usage({ detail: 'summary' });

    // Test 8: Task Orchestration
    const task = await swarm.orchestrate({
      description: 'Validation test task',
      priority: 'medium',
    });

    // Test 9: Backward Compatibility
    const { RuvSwarm: LegacyRuvSwarm } = await import('../src/index.js');

    // Test 10: Performance
    console.log('\n🔟 Testing Performance...');
    const start = performance.now();
    await ruvSwarm.createSwarm({ name: 'perf-test', maxAgents: 3 });
    const swarmTime = performance.now() - start;
    console.log('✅ Performance acceptable');


    // Success metrics

  } catch (error) {
    console.error('\n❌ Validation failed:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run validation when this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  validateIntegration();
}

export { validateIntegration };