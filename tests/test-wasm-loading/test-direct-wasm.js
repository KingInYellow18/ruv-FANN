import fs from 'fs/promises';

const wasmPath = '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/wasm/ruv_swarm_wasm_bg.wasm';

async function testDirectWasmLoading() {
  try {
    
    // Check if file exists
    await fs.access(wasmPath);
    
    // Read the file
    const wasmBuffer = await fs.readFile(wasmPath);
    
    // Try to instantiate
    const imports = {
      env: { 
        memory: new WebAssembly.Memory({ initial: 256, maximum: 4096 }) 
      },
      wasi_snapshot_preview1: {
        proc_exit: (code) => {
          throw new Error(`WASI exit ${code}`);
        },
        fd_write: () => 0,
        random_get: (ptr, len) => {
          return 0;
        },
      },
    };
    
    const { instance, module } = await WebAssembly.instantiate(wasmBuffer, imports);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack);
    }
  }
}

testDirectWasmLoading();