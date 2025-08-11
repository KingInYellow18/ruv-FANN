/**
 * SIMD Performance Demo for ruv-swarm WASM
 * 
 * This script demonstrates the SIMD-accelerated neural network operations
 * and benchmarks performance improvements over scalar operations.
 */

// Import the WASM module (assuming it's compiled and available)
import init, { 
    WasmNeuralNetwork,
    SimdVectorOps, 
    SimdMatrixOps, 
    SimdBenchmark,
    get_features,
    detect_simd_capabilities,
    run_simd_verification_suite,
    simd_performance_report,
    validate_simd_implementation,
    ActivationFunction
} from '../pkg/ruv_swarm_wasm.js';

async function runSimdDemo() {
    // Initialize the WASM module
    await init();
    
    console.log('=== RUV-SWARM SIMD Performance Demo ===\n');
    
    // Check feature support
    const features = JSON.parse(get_features());
    
    const simdCaps = JSON.parse(detect_simd_capabilities());
    
    // Validate SIMD implementation
    const isValid = validate_simd_implementation();
    
    // Run verification suite
    const verificationResults = run_simd_verification_suite();
    
    // Performance benchmarks
    console.log('4. Performance Benchmarks:');
    
    // Small vectors (good for mobile/embedded)
    const smallReport = JSON.parse(simd_performance_report(1000, 100));
    
    // Medium vectors (typical neural network layers)
    const mediumReport = JSON.parse(simd_performance_report(10000, 50));
    
    // Large vectors (demanding applications)
    const largeReport = JSON.parse(simd_performance_report(100000, 10));
    
    // Neural network performance comparison
    console.log('5. Neural Network Performance Comparison:');
    await runNeuralNetworkBenchmark();
    
    // Individual operation tests
    testSimdOperations();
    
}

async function runNeuralNetworkBenchmark() {
    const layers = [784, 256, 128, 10]; // MNIST-like network
    const iterations = 100;
    
    // Create neural network
    const network = new WasmNeuralNetwork(layers, ActivationFunction.ReLU);
    network.randomize_weights(-1.0, 1.0);
    
    // Generate test input
    const testInput = Array.from({length: 784}, () => Math.random() * 2 - 1);
    
    // Benchmark neural network inference
    
    const startTime = performance.now();
    for (let i = 0; i < iterations; i++) {
        const output = network.run(testInput);
        // Prevent optimization from removing the computation
        if (i === 0) {
        }
    }
    const endTime = performance.now();
    
    const totalTime = endTime - startTime;
    const avgTime = totalTime / iterations;
    const throughput = 1000 / avgTime; // inferences per second
    
}

function testSimdOperations() {
    const vectorOps = new SimdVectorOps();
    const matrixOps = new SimdMatrixOps();
    
    // Test vector operations
    
    const vecA = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0];
    const vecB = [2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0];
    
    const dotProduct = vectorOps.dot_product(vecA, vecB);
    
    const vectorSum = vectorOps.vector_add(vecA, vecB);
    console.log(`Vector addition: [${vectorSum.slice(0, 4).join(', ')}...] (expected: [3, 5, 7, 9...])`);
    
    const scaledVector = vectorOps.vector_scale(vecA, 2.0);
    console.log(`Scaled vector: [${scaledVector.slice(0, 4).join(', ')}...] (expected: [2, 4, 6, 8...])`);
    
    // Test activation functions
    const testVec = [-2.0, -1.0, 0.0, 1.0, 2.0];
    const reluResult = vectorOps.apply_activation(testVec, 'relu');
    
    const sigmoidResult = vectorOps.apply_activation(testVec, 'sigmoid');
    
    // Test matrix operations
    
    const matrix = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0]; // 2x3 matrix
    const vector = [1.0, 2.0, 3.0];
    
    const matVecResult = matrixOps.matrix_vector_multiply(matrix, vector, 2, 3);
    
    // Test matrix-matrix multiplication
    const matrixA = [1.0, 2.0, 3.0, 4.0]; // 2x2
    const matrixB = [5.0, 6.0, 7.0, 8.0]; // 2x2
    const matMulResult = matrixOps.matrix_multiply(matrixA, matrixB, 2, 2, 2);
}

// Memory usage monitoring
function checkMemoryUsage() {
    if (performance.memory) {
        const memory = performance.memory;
    }
}

// Browser compatibility check
function checkBrowserSupport() {
    console.log(`WebAssembly SIMD: ${typeof WebAssembly !== 'undefined' && WebAssembly.validate ? 'Needs testing' : 'Unknown'}`);
    console.log(`Performance API: ${typeof performance !== 'undefined'}`);
    console.log(`High-resolution time: ${typeof performance.now !== 'undefined'}`);
}

// Error handling wrapper
async function main() {
    try {
        checkBrowserSupport();
        await runSimdDemo();
        checkMemoryUsage();
    } catch (error) {
        console.error('Error running SIMD demo:', error);
        console.error('Stack trace:', error.stack);
    }
}

// Export for different module systems
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { main, runSimdDemo };
} else if (typeof window !== 'undefined') {
    window.runSimdDemo = runSimdDemo;
    window.main = main;
}

// Auto-run if this is the main module
if (typeof require !== 'undefined' && require.main === module) {
    main();
}