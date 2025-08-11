import { default as WasmModuleLoader } from './src/wasm-loader.js';

async function testWasmLoading() {
  try {
    
    const loader = new WasmModuleLoader();
    await loader.initialize('progressive');
    
    
    const core = await loader.loadModule('core');
    
    const status = {
      hasExports: !!core.exports,
      exportKeys: core.exports ? Object.keys(core.exports).filter(k => !k.startsWith('__')).slice(0, 10) : [],
      isPlaceholder: core.isPlaceholder || false,
      memorySize: core.memory ? core.memory.buffer.byteLength : 0,
      hasWasmFunctions: core.exports && typeof core.exports.create_swarm_orchestrator === 'function'
    };
    
    
    // Test a WASM function
    if (core.exports && core.exports.create_swarm_orchestrator) {
      try {
        const result = core.exports.create_swarm_orchestrator('mesh');
      } catch (e) {
        console.log('❌ WASM function error:', e.message);
      }
    }
    
    
  } catch (error) {
    console.error('❌ WASM loading failed:', error);
    console.error('Stack:', error.stack);
  }
}

testWasmLoading();