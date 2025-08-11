import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

async function testProperWasmLoading() {
  
  try {
    // Import the wasm module correctly
    const wasmModulePath = '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/wasm/ruv_swarm_wasm.js';
    
    const wasmModule = await import(wasmModulePath);
    
    // Initialize the WASM module
    const wasmPath = path.join(path.dirname(wasmModulePath), 'ruv_swarm_wasm_bg.wasm');
    
    // Read the WASM file
    const wasmBuffer = await fs.readFile(wasmPath);
    
    // Call the default export (which is __wbg_init)
    await wasmModule.default(wasmBuffer);
    
    // Test some functions
    
    if (wasmModule.get_version) {
      const version = wasmModule.get_version();
    }
    
    if (wasmModule.get_features) {
      const features = wasmModule.get_features();
    }
    
    if (wasmModule.detect_simd_capabilities) {
      const simd = wasmModule.detect_simd_capabilities();
    }
    
    if (wasmModule.create_neural_network) {
      try {
        const nn = wasmModule.create_neural_network(3, 'relu');
      } catch (e) {
        console.log('   ❌ Neural network creation failed:', e.message);
      }
    }
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.stack) {
      console.error('Stack:', error.stack.split('\n').slice(0, 5).join('\n'));
    }
  }
}

testProperWasmLoading().catch(console.error);