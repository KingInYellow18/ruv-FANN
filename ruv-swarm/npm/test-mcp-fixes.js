#!/usr/bin/env node

/**
 * Test script to verify MCP server fixes for issue #65
 */

import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));


// Start the MCP server
const mcpServer = spawn('node', [join(__dirname, 'bin/ruv-swarm-clean.js'), 'mcp', 'start'], {
    stdio: ['pipe', 'pipe', 'inherit']
});

let serverReady = false;
let testsPassed = 0;
let testsFailed = 0;

// Handle server output
mcpServer.stdout.on('data', (data) => {
    const lines = data.toString().split('\n').filter(line => line.trim());
    
    for (const line of lines) {
        try {
            const message = JSON.parse(line);
            
            if (message.method === 'server.initialized') {
                serverReady = true;
                runTests();
            }
        } catch (e) {
        }
    }
});

// Test functions
function sendRequest(method, params = {}) {
    const request = {
        jsonrpc: '2.0',
        id: Date.now(),
        method,
        params
    };
    
    mcpServer.stdin.write(JSON.stringify(request) + '\n');
    
    return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
            testsFailed++;
            reject(new Error('Timeout'));
        }, 5000);
        
        const handler = (data) => {
            const lines = data.toString().split('\n').filter(line => line.trim());
            for (const line of lines) {
                try {
                    const response = JSON.parse(line);
                    if (response.id === request.id) {
                        clearTimeout(timeout);
                        mcpServer.stdout.removeListener('data', handler);
                        
                        if (response.error) {
                            testsFailed++;
                            console.log(`❌ Error response: ${response.error.message}\n`);
                            reject(response.error);
                        } else {
                            testsPassed++;
                            resolve(response.result);
                        }
                    }
                } catch (e) {
                    // Not JSON, ignore
                }
            }
        };
        
        mcpServer.stdout.on('data', handler);
    });
}

async function runTests() {
    
    try {
        // Test 1: List tools
        await sendRequest('tools/list');
        
        // Test 2: Initialize swarm
        await sendRequest('tools/call', {
            name: 'swarm_init',
            arguments: {
                topology: 'mesh',
                maxAgents: 3
            }
        });
        
        // Test 3: Check swarm status
        await sendRequest('tools/call', {
            name: 'swarm_status',
            arguments: {}
        });
        
        // Test 4: Test connection stability
        await new Promise(resolve => setTimeout(resolve, 30000));
        
        // Test 5: Verify connection still active
        await sendRequest('tools/call', {
            name: 'swarm_status',
            arguments: {}
        });
        
        console.log(`Tests failed: ${testsFailed}`);
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    } finally {
        // Test disconnection handling
        mcpServer.stdin.end();
        
        setTimeout(() => {
            if (mcpServer.exitCode === null) {
                mcpServer.kill();
            } else {
            }
            process.exit(testsFailed > 0 ? 1 : 0);
        }, 2000);
    }
}

// Handle errors
mcpServer.on('error', (error) => {
    console.error('❌ Server error:', error);
    process.exit(1);
});

mcpServer.on('exit', (code, signal) => {
});

// Handle test script termination
process.on('SIGINT', () => {
    mcpServer.kill();
    process.exit(1);
});