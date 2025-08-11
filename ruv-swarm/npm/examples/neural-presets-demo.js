#!/usr/bin/env node

/**
 * Neural Presets Demonstration
 * Shows how to use the 40+ production-ready neural network presets
 */

import { NeuralNetworkManager } from '../src/neural-network-manager.js';
import { WasmLoader } from '../src/wasm-loader.js';

// Create mock WASM loader for demonstration
const mockWasmLoader = {
  async loadModule() {
    return { isPlaceholder: true };
  }
};

async function demonstratePresets() {
  
  const neuralManager = new NeuralNetworkManager(mockWasmLoader);

  // 1. Show available presets by category
  const summary = neuralManager.getPresetSummary();
  Object.entries(summary).forEach(([category, info]) => {
    info.presets.slice(0, 3).forEach(preset => console.log(`    - ${preset}`));
    if (info.presets.length > 3) {
    }
  });

  // 2. Create agents from specific presets

  try {
    // NLP: Sentiment Analysis
    const sentimentAgent = await neuralManager.createAgentFromPreset(
      'sentiment-analyzer',
      'nlp',
      'sentiment_analysis_social'
    );
    console.log(`   Performance: ${neuralManager.getPresetPerformance('nlp', 'sentiment_analysis_social').expectedAccuracy}`);

    // Vision: Object Detection
    const detectionAgent = await neuralManager.createAgentFromPreset(
      'object-detector',
      'vision',
      'object_detection_realtime'
    );
    console.log(`   Performance: ${neuralManager.getPresetPerformance('vision', 'object_detection_realtime').expectedAccuracy}`);

    // Time Series: Stock Prediction
    const stockAgent = await neuralManager.createAgentFromPreset(
      'stock-predictor',
      'timeseries',
      'stock_market_prediction'
    );
    console.log(`   Performance: ${neuralManager.getPresetPerformance('timeseries', 'stock_market_prediction').expectedAccuracy}`);

    // Graph: Fraud Detection
    const fraudAgent = await neuralManager.createAgentFromPreset(
      'fraud-detector',
      'graph',
      'fraud_detection_financial'
    );
    console.log(`   Performance: ${neuralManager.getPresetPerformance('graph', 'fraud_detection_financial').expectedAccuracy}`);

  } catch (error) {
    console.error('❌ Error creating agents:', error.message);
  }

  // 3. Create agents by use case

  try {
    const chatbotAgent = await neuralManager.createAgentForUseCase(
      'chatbot-assistant',
      'chatbot'
    );

    const recommendationAgent = await neuralManager.createAgentForUseCase(
      'recommendation-engine',
      'recommendation'
    );

  } catch (error) {
    console.error('❌ Error creating agents by use case:', error.message);
  }

  // 4. Search presets by use case

  const weatherPresets = neuralManager.searchPresets('weather');
  weatherPresets.forEach(result => {
  });

  const medicalPresets = neuralManager.searchPresets('medical');
  medicalPresets.forEach(result => {
  });

  // 5. Batch create agents

  const batchConfigs = [
    { agentId: 'nlp-translator', category: 'nlp', presetName: 'language_translation' },
    { agentId: 'vision-enhancer', category: 'vision', presetName: 'image_enhancement' },
    { agentId: 'timeseries-energy', category: 'timeseries', presetName: 'energy_consumption' },
    { agentId: 'graph-social', category: 'graph', presetName: 'social_network_influence' }
  ];

  try {
    const batchResults = await neuralManager.batchCreateAgentsFromPresets(batchConfigs);
    
    batchResults.results.forEach(result => {
      const presetInfo = neuralManager.getAgentPresetInfo(result.agentId);
    });

    if (batchResults.errors.length > 0) {
      console.log(`❌ Failed to create ${batchResults.errors.length} agents:`);
      batchResults.errors.forEach(error => {
        console.log(`  - ${error.agentId}: ${error.error}`);
      });
    }

  } catch (error) {
    console.error('❌ Error in batch creation:', error.message);
  }

  // 6. Show agent preset information

  const agentIds = ['sentiment-analyzer', 'object-detector', 'stock-predictor', 'fraud-detector'];
  agentIds.forEach(agentId => {
    const presetInfo = neuralManager.getAgentPresetInfo(agentId);
    if (presetInfo) {
      console.log(`  Expected Accuracy: ${presetInfo.performance.expectedAccuracy}`);
      console.log(`  Inference Time: ${presetInfo.performance.inferenceTime}`);
      console.log(`  Memory Usage: ${presetInfo.performance.memoryUsage}`);
    }
  });

  // 7. Performance comparison
  console.log('⚡ Performance Comparison by Category:\n');

  const categories = ['nlp', 'vision', 'timeseries', 'graph'];
  categories.forEach(category => {
    const presets = neuralManager.getAvailablePresets(category);
    
    Object.entries(presets).slice(0, 3).forEach(([name, preset]) => {
      console.log(`    Accuracy: ${preset.performance.expectedAccuracy}`);
      console.log(`    Speed: ${preset.performance.inferenceTime}`);
      console.log(`    Memory: ${preset.performance.memoryUsage}`);
    });
  });

  console.log('  ✓ 40+ production-ready neural network presets');
  console.log('  ✓ Performance metrics and configuration details');
}

// Run demonstration if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  demonstratePresets().catch(console.error);
}

export { demonstratePresets };