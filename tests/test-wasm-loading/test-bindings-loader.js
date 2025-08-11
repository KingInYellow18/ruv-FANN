import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
import fs from 'fs/promises';

async function testBindingsLoader() {
  
  const loaderPath = '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/wasm/wasm-bindings-loader.mjs';
  
  try {
    // Check if file exists
    await fs.access(loaderPath);
    
    // Try to import it
    const loaderURL = pathToFileURL(loaderPath).href;
    
    const loaderModule = await import(loaderURL);
    
    if (loaderModule.default) {
      const bindingsLoader = loaderModule.default;
      
      if (typeof bindingsLoader.initialize === 'function') {
        await bindingsLoader.initialize();
        
        // Check what functions are available
        for (const key in bindingsLoader) {
          if (typeof bindingsLoader[key] === 'function' && !key.startsWith('_')) {
          }
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error('\nStack trace:');
      console.error(error.stack.split('\n').slice(0, 5).join('\n'));
    }
  }
}

testBindingsLoader().catch(console.error);