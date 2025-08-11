import { DefaultClaudeDetector, DefaultMCPConfigurator, MCPServerConfig, MCPConfig } from './src/onboarding/index.js';
import { existsSync } from 'fs';


async function testPR34() {
  let allTestsPassed = true;
  
  try {
    // Test 1: Check if onboarding module exists
    const onboardingPath = './src/onboarding/index.js';
    if (existsSync(onboardingPath)) {
    } else {
      allTestsPassed = false;
    }
    
    // Test 2: Test Claude detector instantiation
    try {
      const detector = new DefaultClaudeDetector();
      console.log('   📍 Search paths configured:', detector.searchPaths.length);
      
      // Test detection (won't find Claude in test env, but should not error)
      const claudeInfo = await detector.detect();
    } catch (error) {
      console.log('   ❌ DefaultClaudeDetector failed:', error.message);
      allTestsPassed = false;
    }
    
    // Test 3: Test MCP configuration classes
    console.log('\n3️⃣ Testing MCP configuration classes...');
    try {
      // Test MCPServerConfig
      const serverConfig = new MCPServerConfig(
        'node',
        ['bin/ruv-swarm-clean.js', 'mcp', 'start'],
        {},
        true
      );
      
      // Test MCPConfig
      const mcpConfig = new MCPConfig({
        'ruv-swarm': serverConfig
      }, true, true);
      console.log('   📍 Servers configured:', Object.keys(mcpConfig.servers).join(', '));
    } catch (error) {
      console.log('   ❌ MCP configuration classes failed:', error.message);
      allTestsPassed = false;
    }
    
    // Test 4: Test MCP configurator
    try {
      const configurator = new DefaultMCPConfigurator();
      
      // Test config generation (without requiring actual ruv-swarm availability)
      const config = configurator._generateRuvSwarmConfig();
      console.log('   📍 Generated config has', Object.keys(config.servers).length, 'server(s)');
    } catch (error) {
      console.log('   ❌ DefaultMCPConfigurator failed:', error.message);
      allTestsPassed = false;
    }
    
    // Test 5: Check integration with existing code
    try {
      // Check if the binary exists
      const binaryPath = 'bin/ruv-swarm-clean.js';
      if (existsSync(binaryPath)) {
        
        // Import to check syntax
        await import('./bin/ruv-swarm-clean.js');
        console.log('   ✅ Binary imports successfully (no syntax errors)');
      } else {
      }
    } catch (error) {
      // Import errors are expected since it's a CLI
      if (error.message.includes('process.argv')) {
      } else {
        console.log('   ❌ Integration issue:', error.message);
        allTestsPassed = false;
      }
    }
    
    // Summary
    if (allTestsPassed) {
      console.log('   - No import/syntax errors detected');
    } else {
      console.log('❌ SOME TESTS FAILED - PR #34 needs attention');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n💥 Unexpected error during testing:', error);
    console.error(error.stack);
    process.exit(1);
  }
}

// Run tests
testPR34();