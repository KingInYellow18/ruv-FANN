#!/usr/bin/env node

import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { spawn } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function testDatabaseUpdates() {
    
    const dbPath = join(__dirname, 'data', 'ruv-swarm.db');
    const db = new sqlite3.Database(dbPath);
    
    const getCount = (table) => new Promise((resolve, reject) => {
        db.get(`SELECT COUNT(*) as count FROM ${table}`, (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    const getLatestRecord = (table) => new Promise((resolve, reject) => {
        db.get(`SELECT * FROM ${table} ORDER BY id DESC LIMIT 1`, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
    
    // Get initial counts
    const initialCounts = {
        swarms: await getCount('swarms'),
        agents: await getCount('agents'),
        tasks: await getCount('tasks'),
        agent_memory: await getCount('agent_memory')
    };
    
    // Run MCP commands using CLI
    
    // Helper to run commands
    const runCommand = (args) => new Promise((resolve, reject) => {
        const proc = spawn('node', ['bin/ruv-swarm-clean.js', ...args], {
            stdio: 'pipe'
        });
        let output = '';
        proc.stdout.on('data', (data) => output += data.toString());
        proc.stderr.on('data', (data) => output += data.toString());
        proc.on('close', (code) => {
            if (code !== 0) reject(new Error(`Command failed: ${output}`));
            else resolve(output);
        });
    });
    
    // Test swarm init
    try {
        await runCommand(['swarm', 'init', 'mesh', '--max-agents', '5']);
    } catch (e) {
    }
    
    // Test agent spawn
    try {
        await runCommand(['agent', 'spawn', 'researcher']);
        
        await runCommand(['agent', 'spawn', 'coder']);
    } catch (e) {
    }
    
    // Test task creation
    try {
        await runCommand(['task', 'create', 'Test database persistence']);
    } catch (e) {
    }
    
    // Wait for DB writes
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Get final counts
    const finalCounts = {
        swarms: await getCount('swarms'),
        agents: await getCount('agents'),
        tasks: await getCount('tasks'),
        agent_memory: await getCount('agent_memory')
    };
    
    
    // Show latest records
    
    const latestSwarm = await getLatestRecord('swarms');
    if (latestSwarm) {
    }
    
    const latestAgent = await getLatestRecord('agents');
    if (latestAgent) {
    }
    
    db.close();
    
}

// Test using MCP tools directly
async function testMCPTools() {
    
    // Import the enhanced MCP tools
    const { MCPToolsEnhanced } = await import('./src/mcp-tools-enhanced.js');
    const mcpTools = new MCPToolsEnhanced();
    
    
    try {
        // Initialize swarm
        const swarmResult = await mcpTools.tools.swarm_init({
            topology: 'hierarchical',
            maxAgents: 4,
            strategy: 'adaptive'
        });
        
        // Spawn agent
        const agentResult = await mcpTools.tools.agent_spawn({
            type: 'analyst',
            name: 'Data Analyst',
            capabilities: ['data analysis', 'reporting']
        });
        
        // Store memory
        const memoryResult = await mcpTools.tools.memory_usage({
            action: 'store',
            key: 'test/mcp-tools',
            value: {
                timestamp: Date.now(),
                test: 'MCP tools direct test',
                verified: true
            }
        });
        
        // Retrieve memory
        const retrieveResult = await mcpTools.tools.memory_usage({
            action: 'retrieve',
            key: 'test/mcp-tools'
        });
        
    } catch (error) {
        console.error('❌ MCP tools error:', error);
    }
}

// Run all tests
(async () => {
    try {
        await testDatabaseUpdates();
        await testMCPTools();
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
})();