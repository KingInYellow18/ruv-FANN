#!/usr/bin/env node

/**
 * Test SIMD detection in ruv-swarm
 */

import { RuvSwarm } from './ruv-swarm/npm/src/index-enhanced.js';


// Test the static method directly
try {
    const simdSupported = RuvSwarm.detectSIMDSupport();
} catch (error) {
    console.log('   Error in static method:', error.message);
}

// Test WebAssembly.validate directly
try {
    const simdTestBytes = new Uint8Array([
        0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 7, 8, 1, 4, 116, 101, 115, 116, 0, 0, 10, 15, 1, 13, 0, 65, 0, 253, 15, 253, 98, 11
    ]);
    const isValid = WebAssembly.validate(simdTestBytes);
} catch (error) {
    console.log('   Error in WebAssembly.validate:', error.message);
}

// Test platform capabilities

// Test if WebAssembly is available

// Test SIMD with different bytes
try {
    // This is a minimal SIMD test module that should pass
    const minimalSIMD = new Uint8Array([
        0x00, 0x61, 0x73, 0x6d, // magic
        0x01, 0x00, 0x00, 0x00, // version
        // Type section with SIMD type
        0x01, 0x04, 0x01, 0x60, 0x00, 0x00
    ]);
    const minimal = WebAssembly.validate(minimalSIMD);
} catch (error) {
    console.log('   Error in minimal test:', error.message);
}

// Initialize full ruv-swarm and check features
try {
    const instance = await RuvSwarm.initialize({
        useSIMD: true,
        debug: true
    });
} catch (error) {
    console.log('   Error during initialization:', error.message);
}