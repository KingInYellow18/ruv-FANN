const { transpileCuda, Runtime } = require('cuda-rust-wasm');
const fs = require('fs').promises;
const path = require('path');

async function main() {
  
  try {
    // Initialize runtime
    const runtime = new Runtime();
    
    // Load and transpile kernels
    const vectorAddCode = await fs.readFile(
      path.join(__dirname, '../kernels/vector_add.cu'), 
      'utf8'
    );
    
    const transpiled = await transpileCuda(vectorAddCode, {
      target: 'wasm',
      optimize: true,
      profile: true
    });
    
    if (transpiled.wasmBinary) {
    }
    
    // Compile kernel
    const kernel = await runtime.compileKernel(transpiled.code, 'vectorAdd');
    
    // Set up test data
    const n = 1024 * 1024; // 1M elements
    const size = n * 4; // float32 = 4 bytes
    
    const hostA = new Float32Array(n);
    const hostB = new Float32Array(n);
    const hostC = new Float32Array(n);
    
    // Initialize with random values
    for (let i = 0; i < n; i++) {
      hostA[i] = Math.random() * 100;
      hostB[i] = Math.random() * 100;
    }
    
    // Allocate device memory
    const deviceA = await runtime.allocate(size);
    const deviceB = await runtime.allocate(size);
    const deviceC = await runtime.allocate(size);
    
    // Copy data to device
    const copyStart = performance.now();
    await deviceA.copyFrom(hostA.buffer);
    await deviceB.copyFrom(hostB.buffer);
    const copyTime = performance.now() - copyStart;
    
    // Configure kernel launch
    const blockSize = 256;
    const gridSize = Math.ceil(n / blockSize);
    
    kernel.setBlockDim(blockSize);
    kernel.setGridDim(gridSize);
    kernel.setBuffer(0, deviceA);
    kernel.setBuffer(1, deviceB);
    kernel.setBuffer(2, deviceC);
    kernel.setArg(3, n);
    
    // Launch kernel with timing
    const kernelStart = performance.now();
    await kernel.launch();
    const kernelTime = performance.now() - kernelStart;
    
    // Copy results back
    const copyBackStart = performance.now();
    await deviceC.copyTo(hostC.buffer);
    const copyBackTime = performance.now() - copyBackStart;
    
    // Verify results
    let errors = 0;
    const tolerance = 1e-5;
    
    for (let i = 0; i < Math.min(n, 1000); i++) {
      const expected = hostA[i] + hostB[i];
      const actual = hostC[i];
      
      if (Math.abs(actual - expected) > tolerance) {
        if (errors < 10) {
          console.log(`   Error at index ${i}: expected ${expected}, got ${actual}`);
        }
        errors++;
      }
    }
    
    if (errors === 0) {
    } else {
      console.log(`❌ Found ${errors} errors`);
    }
    
    // Performance summary
    console.log('\n📊 Performance Summary:');
    
    // Calculate throughput
    const totalElements = n;
    const totalTime = (copyTime + kernelTime + copyBackTime) / 1000; // Convert to seconds
    const throughput = totalElements / totalTime / 1e9; // GOPS
    
    
    // Show profiling data if available
    if (transpiled.profile) {
    }
    
    // Clean up
    await runtime.synchronize();
    
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
    process.exit(1);
  }
}

// Run the example
main().catch(console.error);