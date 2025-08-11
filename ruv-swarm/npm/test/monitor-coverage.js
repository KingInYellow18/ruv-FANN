#!/usr/bin/env node

import { startLiveMonitoring, trackCoverage, generateProgressReport } from './coverage-dashboard.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);


// Initial baseline

async function main() {
  // Get initial coverage
  const initial = await trackCoverage();

  if (initial) {

    if (initial.uncovered.length > 0) {
      initial.uncovered.slice(0, 5).forEach(file => {
      });
    }
  }

  // Store initial metrics
  await execAsync(`npx ruv-swarm hook notification --message "Initial coverage: Lines ${initial?.coverage.lines || 0}%, Branches ${initial?.coverage.branches || 0}%, Functions ${initial?.coverage.functions || 0}%, Statements ${initial?.coverage.statements || 0}%" --telemetry true`);

  // Start live monitoring with 15 second intervals
  const monitoringInterval = await startLiveMonitoring(15000);

  // Also check for test file changes

  // Handle graceful shutdown
  process.on('SIGINT', async() => {
    clearInterval(monitoringInterval);

    const final = await trackCoverage();
    const progress = await generateProgressReport();


    // Store final metrics
    await execAsync(`npx ruv-swarm hook notification --message "Session complete: Achieved ${final.coverage.lines.toFixed(1)}% line coverage" --telemetry true`);

    process.exit(0);
  });
}

// Run the monitoring
main().catch(console.error);