#!/usr/bin/env node

const fs = require('fs');
const path = require('path');


// Check if pkg directory exists
const pkgDir = path.join(__dirname, 'crates/ruv-swarm-wasm/pkg');
if (!fs.existsSync(pkgDir)) {
    console.error('❌ pkg directory not found at:', pkgDir);
    process.exit(1);
}

// Check for required files
const requiredFiles = [
    'ruv_swarm_wasm_bg.wasm',
    'ruv_swarm_wasm.js',
    'ruv_swarm_wasm.d.ts',
    'ruv_swarm_wasm_bg.wasm.d.ts',
    'package.json'
];

let allFilesExist = true;
for (const file of requiredFiles) {
    const filePath = path.join(pkgDir, file);
    if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
    } else {
        allFilesExist = false;
    }
}

if (!allFilesExist) {
    console.error('\n❌ Some required files are missing');
    process.exit(1);
}

// Check WASM file size
const wasmPath = path.join(pkgDir, 'ruv_swarm_wasm_bg.wasm');
const wasmStats = fs.statSync(wasmPath);
const wasmSizeKB = wasmStats.size / 1024;


// Check performance targets
const loadTarget = 500; // ms
const spawnTarget = 100; // ms
const memoryTarget = 50; // MB

console.log('\n🎯 Performance Targets:');

// Read package.json
const packageJsonPath = path.join(pkgDir, 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

