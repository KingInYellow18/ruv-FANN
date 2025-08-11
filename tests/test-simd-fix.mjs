#!/usr/bin/env node

/**
 * Test SIMD fix by forcing new instance
 */

import { RuvSwarm } from './ruv-swarm/npm/src/index-enhanced.js';


// Clear global cache to force new initialization
if (global._ruvSwarmInstance) {
    delete global._ruvSwarmInstance;
    global._ruvSwarmInitialized = 0;
}

// Test static method first
const simdSupported = RuvSwarm.detectSIMDSupport();

// Initialize new instance
try {
    const instance = await RuvSwarm.initialize({
        useSIMD: true,
        debug: false
    });
    
} catch (error) {
    console.log('   Error:', error.message);
}
