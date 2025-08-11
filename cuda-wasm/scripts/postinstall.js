#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');


// Check if we're in development (npm link) or production
const isDev = process.env.npm_lifecycle_event === 'install' && 
              process.cwd().includes('cuda-rust-wasm');

if (isDev) {
  process.exit(0);
}

// Check for WebAssembly support
try {
  new WebAssembly.Module(new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]));
} catch (e) {
  console.warn('⚠️  WebAssembly not supported in this environment');
  console.warn('   Some features may not be available');
}

// Check for native dependencies
const optionalDeps = [
  { name: 'node-gyp', install: 'npm install -g node-gyp' },
  { name: 'wasm-pack', install: 'cargo install wasm-pack' },
  { name: 'wasm-opt', install: 'npm install -g wasm-opt' }
];

optionalDeps.forEach(dep => {
  try {
    execSync(`which ${dep.name}`, { stdio: 'ignore' });
  } catch (e) {
  }
});

// Create example directory if it doesn't exist
const exampleDir = path.join(process.cwd(), 'cuda-examples');
if (!fs.existsSync(exampleDir)) {
  fs.mkdirSync(exampleDir, { recursive: true });
  
  // Create a simple example
  const exampleContent = `// Example: Vector Addition
const { transpileCuda } = require('cuda-rust-wasm');

const cudaCode = \`
__global__ void vectorAdd(float* a, float* b, float* c, int n) {
    int tid = blockIdx.x * blockDim.x + threadIdx.x;
    if (tid < n) {
        c[tid] = a[tid] + b[tid];
    }
}
\`;

async function main() {
  try {
    const result = await transpileCuda(cudaCode, { 
      target: 'wasm',
      optimize: true 
    });
    
    
    if (result.wasmBinary) {
    }
  } catch (error) {
    console.error('❌ Transpilation failed:', error.message);
  }
}

main();
`;
  
  fs.writeFileSync(
    path.join(exampleDir, 'vector_add.js'),
    exampleContent
  );
  
}
