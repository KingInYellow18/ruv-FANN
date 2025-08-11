#!/usr/bin/env node

import { EnhancedMCPTools } from './src/mcp-tools-enhanced.js';
import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function testMCPDatabasePersistence() {
    
    // Database path
    const dbPath = join(__dirname, 'data', 'ruv-swarm.db');
    
    // Open database directly to check counts
    const db = new Database(dbPath);
    
    const getTableCounts = () => {
        const counts = {};
        const tables = ['swarms', 'agents', 'tasks', 'agent_memory'];
        
        for (const table of tables) {
            const row = db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get();
            counts[table] = row.count;
        }
        
        return counts;
    };
    
    // Get initial state
    const initialCounts = getTableCounts();
    
    // Create MCP tools instance
    const mcpTools = new EnhancedMCPTools();
    
    
    try {
        // Test 1: Initialize a swarm
        const swarmResult = await mcpTools.tools.swarm_init({
            topology: 'hierarchical',
            maxAgents: 6,
            strategy: 'adaptive'
        });
        
        // Test 2: Spawn agents
        const agent1 = await mcpTools.tools.agent_spawn({
            type: 'researcher',
            name: 'Research Lead',
            capabilities: ['literature review', 'data analysis']
        });
        
        const agent2 = await mcpTools.tools.agent_spawn({
            type: 'coder',
            name: 'Senior Developer',
            capabilities: ['architecture', 'implementation']
        });
        
        // Test 3: Create a task
        const taskResult = await mcpTools.tools.task_orchestrate({
            task: 'Verify database persistence functionality',
            priority: 'high',
            strategy: 'parallel'
        });
        
        // Test 4: Store memory
        const memoryResult = await mcpTools.tools.memory_usage({
            action: 'store',
            key: 'test/persistence/verification',
            value: {
                timestamp: Date.now(),
                test: 'MCP database persistence test',
                agents: [agent1.agent.id, agent2.agent.id],
                swarm: swarmResult.id,
                verified: true
            }
        });
        
        // Test 5: Retrieve memory
        const retrievedMemory = await mcpTools.tools.memory_usage({
            action: 'retrieve',
            key: 'test/persistence/verification'
        });
        
        // Wait a moment for any async DB operations
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Get final state
        const finalCounts = getTableCounts();
        
        // Calculate changes
        for (const table of Object.keys(initialCounts)) {
            const initial = initialCounts[table];
            const final = finalCounts[table];
            const change = final - initial;
            const emoji = change > 0 ? '✅' : '⚠️';
        }
        
        // Query specific records to verify
        
        // Check swarm
        const swarmRow = db.prepare('SELECT * FROM swarms WHERE id = ?').get(swarmResult.id);
        if (swarmRow) {
        } else {
        }
        
        // Check agents
        const agentRows = db.prepare('SELECT * FROM agents WHERE swarm_id = ?').all(swarmResult.id);
        agentRows.forEach(agent => {
        });
        
        // Check memory
        const memoryRow = db.prepare('SELECT * FROM agent_memory WHERE key = ?').get('test/persistence/verification');
        if (memoryRow) {
        }
        
        // Test swarm status to verify everything is loaded
        const statusResult = await mcpTools.tools.swarm_status({ verbose: true });
        statusResult.swarms.forEach(swarm => {
        });
        
    } catch (error) {
        console.error('\n❌ Test failed:', error);
        console.error('Stack:', error.stack);
    } finally {
        db.close();
    }
    
}

// Run the test
testMCPDatabasePersistence().catch(console.error);