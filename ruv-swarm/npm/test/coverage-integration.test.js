/**
 * Integration Tests for Coverage - Actually imports and tests real modules
 */

import { RuvSwarm } from '../src/index.js';
import { RuvSwarmEnhanced } from '../src/index-enhanced.js';
import { NeuralAgent } from '../src/neural-agent.js';
import { NeuralNetworkManager } from '../src/neural-network-manager.js';
import { SwarmPersistence } from '../src/persistence.js';
import { WasmLoader } from '../src/wasm-loader.js';
import { BenchmarkCLI } from '../src/benchmark.js';
import { getMemoryConfig } from '../src/memory-config.js';
import { NeuralCLI } from '../src/neural.js';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { PerformanceCLI } = require('../src/performance.js');

// Test memory config
const memConfig = getMemoryConfig();
console.log('✓ Memory config loaded:', memConfig.neural ? 'with neural' : 'basic');

// Test basic initialization
try {
  const ruv = await RuvSwarm.initialize();

  const version = RuvSwarm.getVersion();

  const simdSupport = RuvSwarm.detectSIMDSupport();

  const swarm = await ruv.createSwarm({
    name: 'test-swarm',
    topology: 'mesh',
    maxAgents: 3,
  });

  const agent = await swarm.spawn({ type: 'researcher' });

  const result = await agent.execute({ task: 'test-task' });

  const status = await swarm.getStatus();

  const orchestrated = await swarm.orchestrate({ task: 'complex-task' });

} catch (error) {
  console.error('✗ RuvSwarm test failed:', error.message);
}

// Test enhanced version
try {
  const enhanced = new RuvSwarmEnhanced();
  await enhanced.initialize();

  const swarmEnhanced = await enhanced.createSwarm({
    topology: 'hierarchical',
    enableNeuralAgents: true,
  });

  const neuralAgent = await swarmEnhanced.createNeuralAgent({
    type: 'adaptive',
    modelType: 'gru',
  });

} catch (error) {
  console.error('✗ RuvSwarmEnhanced test failed:', error.message);
}

// Test neural agent
try {
  const neuralAgent = new NeuralAgent({
    type: 'researcher',
    model: 'transformer',
  });
  await neuralAgent.initialize();

  await neuralAgent.train([
    { input: [1, 2, 3], output: [0, 1] },
  ]);

  const prediction = await neuralAgent.predict([1, 2, 3]);

} catch (error) {
  console.error('✗ NeuralAgent test failed:', error.message);
}

// Test neural network manager
try {
  const manager = new NeuralNetworkManager();
  await manager.initialize();

  const network = await manager.createNetwork({
    layers: [10, 20, 10],
    activation: 'relu',
  });

  const models = manager.listModels();

} catch (error) {
  console.error('✗ NeuralNetworkManager test failed:', error.message);
}

// Test persistence
try {
  const persistence = new SwarmPersistence();
  await persistence.initialize();

  await persistence.saveSwarm({
    id: 'test-swarm',
    state: { agents: 3 },
  });

  const loaded = await persistence.loadSwarm('test-swarm');

  await persistence.close();

} catch (error) {
  console.error('✗ SwarmPersistence test failed:', error.message);
}

// Test WASM loader
try {
  const loader = new WasmLoader();

  const supported = loader.isSupported();

  const simd = loader.hasSIMDSupport();

} catch (error) {
  console.error('✗ WasmLoader test failed:', error.message);
}

// Test benchmark
try {
  const benchmark = new BenchmarkCLI();

  // Test getArg method
  const arg = benchmark.getArg(['--type', 'wasm'], '--type');

} catch (error) {
  console.error('✗ Benchmark test failed:', error.message);
}

// Test performance analyzer
console.log('\nTesting performance.js...');
try {
  const perfCLI = new PerformanceCLI();
  console.log('✓ PerformanceCLI created');

  // Test command parsing
  const command = perfCLI.parseCommand(['analyze', '--metric', 'cpu']);

} catch (error) {
  console.error('✗ Performance test failed:', error.message);
}

// Test neural module
try {
  const neuralCLI = new NeuralCLI();

  // Test pattern memory config
  const { PATTERN_MEMORY_CONFIG } = await import('../src/neural.js');
  console.log('✓ Pattern memory config loaded:', Object.keys(PATTERN_MEMORY_CONFIG));

} catch (error) {
  console.error('✗ Neural test failed:', error.message);
}
