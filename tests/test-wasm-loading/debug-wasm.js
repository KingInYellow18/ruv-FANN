import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Simulate the wasm-loader.js environment
const baseDir = '/home/codespace/nvm/current/lib/node_modules/ruv-swarm/src';


const candidates = [
  {
    description: 'Local development (relative to src/)',
    wasmDir: path.join(baseDir, '..', 'wasm'),
  },
  {
    description: 'NPM package installation (adjacent to src/)',
    wasmDir: path.join(baseDir, '..', '..', 'wasm'),
  }
];

for (const candidate of candidates) {
  try {
    fs.accessSync(candidate.wasmDir);
    const files = fs.readdirSync(candidate.wasmDir);
  } catch (error) {
    console.log(`  ❌ Not found: ${error.message}`);
  }
}