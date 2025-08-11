import { WasmModuleLoader } from '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/src/wasm-loader.js';

async function traceWasmIssue() {
  
  const loader = new WasmModuleLoader();
  
  try {
    await loader.initialize('progressive');
    
    const status = loader.getModuleStatus();
    
    for (const [name, module] of loader.modules.entries()) {
        isPlaceholder: module.isPlaceholder || false,
        hasMemory: !!module.memory,
        exports: module.exports ? Object.keys(module.exports).slice(0, 5) : []
      });
    }
    
  } catch (error) {
    console.error('\n❌ Error during initialization:', error.message);
    console.error('Stack:', error.stack);
  }
}

// Also check the actual file system
import fs from 'fs';
import path from 'path';

const baseDir = '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/src';
const wasmDir = path.join(baseDir, '..', 'wasm');

try {
  const files = fs.readdirSync(wasmDir);
  console.log('Files found:', files.filter(f => f.endsWith('.wasm') || f.endsWith('.mjs')).join(', '));
} catch (error) {
  console.log('Error:', error.message);
}

traceWasmIssue().catch(console.error);