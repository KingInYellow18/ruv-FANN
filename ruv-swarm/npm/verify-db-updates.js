#!/usr/bin/env node

import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


const dbPath = join(__dirname, 'data', 'ruv-swarm.db');
const db = new Database(dbPath);

// Get counts
const tables = ['swarms', 'agents', 'tasks', 'agent_memory'];
tables.forEach(table => {
    const row = db.prepare(`SELECT COUNT(*) as count FROM ${table}`).get();
});

// Show recent swarms
const swarms = db.prepare('SELECT id, name, topology, created_at FROM swarms ORDER BY created_at DESC LIMIT 5').all();
swarms.forEach(swarm => {
});

// Show recent agents
const agents = db.prepare('SELECT id, name, type, created_at FROM agents ORDER BY created_at DESC LIMIT 5').all();
agents.forEach(agent => {
});

// Check memory
const memoryCount = db.prepare('SELECT COUNT(*) as count FROM agent_memory').get();

if (memoryCount.count > 0) {
    const memories = db.prepare('SELECT key, agent_id, created_at FROM agent_memory ORDER BY created_at DESC LIMIT 3').all();
    memories.forEach(mem => {
    });
}

db.close();
