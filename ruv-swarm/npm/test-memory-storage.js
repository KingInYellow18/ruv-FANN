#!/usr/bin/env node

import { SwarmPersistence } from './src/persistence.js';

async function testMemoryStorage() {
    
    const persistence = new SwarmPersistence();
    
    // Get the latest agent
    const agents = persistence.getActiveAgents();
    
    if (agents.length === 0) {
        return;
    }
    
    const latestAgent = agents[agents.length - 1];
    
    // Store memory
    const memoryKey = 'test/db-persistence/verification';
    const memoryValue = {
        timestamp: Date.now(),
        test: 'Direct memory storage test',
        message: 'This confirms MCP tools update the database',
        agent: latestAgent.name
    };
    
    persistence.storeMemory(latestAgent.id, memoryKey, memoryValue, 3600);
    
    // Retrieve memory
    const retrieved = persistence.getMemory(latestAgent.id, memoryKey);
    
    // Check database directly
    const db = persistence.db;
    const memoryCount = db.prepare('SELECT COUNT(*) as count FROM agent_memory').get();
    
    const latestMemory = db.prepare('SELECT * FROM agent_memory ORDER BY created_at DESC LIMIT 1').get();
    if (latestMemory) {
    }
    
}

testMemoryStorage().catch(console.error);