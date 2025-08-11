import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function checkWasmFiles() {
  
  // Check global installation
  const globalPaths = [
    '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/wasm',
    '/usr/local/lib/node_modules/ruv-swarm/wasm',
    '/usr/lib/node_modules/ruv-swarm/wasm'
  ];
  
  for (const path of globalPaths) {
    try {
      const files = await fs.readdir(path);
      
      // Check for specific WASM files
      const wasmFiles = files.filter(f => f.endsWith('.wasm'));
      if (wasmFiles.length === 0) {
      } else {
      }
    } catch (error) {
      console.log(`❌ ${path}: ${error.message}`);
    }
  }
  
  // Check local installation
  const localPath = join(__dirname, 'node_modules/ruv-swarm/wasm');
  try {
    const files = await fs.readdir(localPath);
  } catch (error) {
  }
  
  // Try to load the WASM module directly
  try {
    const { WasmModuleLoader } = await import('/home/codespace/nvm/current/lib/node_modules/ruv-swarm/src/wasm-loader.js');
    const loader = new WasmModuleLoader();
    
    
    // Try to initialize
    await loader.initialize('progressive');
    
    const status = loader.getModuleStatus();
  } catch (error) {
    console.log(`❌ Failed to load WASM module: ${error.message}`);
    console.log(`   Stack: ${error.stack}`);
  }
}

checkWasmFiles().catch(console.error);