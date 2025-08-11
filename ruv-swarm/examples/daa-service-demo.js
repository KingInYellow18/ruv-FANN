/**
 * DAA Service Demo
 * Demonstrates comprehensive agent lifecycle management, state persistence,
 * and multi-agent workflow coordination with < 1ms latency
 */

import { daaService } from '../npm/src/daa-service.js';

// Helper to format duration
const formatDuration = (ms) => {
  if (ms < 1) return `${(ms * 1000).toFixed(0)}μs`;
  return `${ms.toFixed(2)}ms`;
};

// Performance monitoring
const measurePerformance = async (name, fn) => {
  const start = performance.now();
  const result = await fn();
  const duration = performance.now() - start;
  return result;
};

async function demonstrateDAAService() {

  try {
    // Initialize the service
    await measurePerformance('Service initialization', async () => {
      await daaService.initialize();
    });

    // Set up event listeners
    daaService.on('decisionMade', ({ agentId, latency, withinThreshold }) => {
      const status = withinThreshold ? '✅' : '⚠️';
    });

    daaService.on('workflowStepCompleted', ({ workflowId, stepId, duration }) => {
    });


    // Create multiple agents with different capabilities
    const agents = await measurePerformance('Batch agent creation', async () => {
      return await daaService.batchCreateAgents([
        { id: 'analyzer-001', capabilities: ['decision_making', 'learning', 'prediction'] },
        { id: 'optimizer-001', capabilities: ['resource_optimization', 'self_monitoring'] },
        { id: 'coordinator-001', capabilities: ['coordination', 'goal_planning'] },
        { id: 'healer-001', capabilities: ['self_healing', 'memory_management'] }
      ]);
    });


    console.log('2️⃣ Cross-Boundary Communication Performance\n');

    // Test decision making latency
    const decisionContext = {
      environment_state: {
        environment_type: 'Dynamic',
        conditions: { temperature: 0.7, pressure: 0.5, volatility: 0.8 },
        stability: 0.4,
        resource_availability: 0.9
      },
      available_actions: [
        {
          id: 'optimize',
          action_type: 'Compute',
          cost: 0.2,
          expected_reward: 0.8,
          risk: 0.1,
          prerequisites: []
        },
        {
          id: 'adapt',
          action_type: 'Learn',
          cost: 0.3,
          expected_reward: 0.9,
          risk: 0.2,
          prerequisites: []
        }
      ],
      goals: [
        {
          id: 'efficiency',
          description: 'Maximize resource efficiency',
          goal_type: 'Efficiency',
          priority: 8,
          progress: 0.6,
          success_criteria: ['resource_usage < 0.7', 'performance > 0.8']
        }
      ],
      history: [],
      constraints: {
        max_memory_mb: 512,
        max_cpu_usage: 0.8,
        max_network_mbps: 100,
        max_execution_time: 60,
        energy_budget: 1000
      },
      time_pressure: 0.3,
      uncertainty: 0.4
    };

    // Make multiple decisions to test latency
    
    for (let i = 0; i < 5; i++) {
      await daaService.makeDecision('analyzer-001', decisionContext);
      await new Promise(resolve => setTimeout(resolve, 100)); // Small delay between calls
    }


    // Create a complex workflow
    const workflow = await daaService.createWorkflow(
      'data-processing-pipeline',
      [
        {
          id: 'analyze',
          name: 'Data Analysis',
          task: {
            method: 'make_decision',
            args: [JSON.stringify(decisionContext)]
          }
        },
        {
          id: 'optimize',
          name: 'Resource Optimization',
          task: {
            method: 'optimize_resources',
            args: []
          }
        },
        {
          id: 'coordinate',
          name: 'Agent Coordination',
          task: async (agent) => {
            // Custom coordination logic
            return `Coordinated by ${agent.id}`;
          }
        },
        {
          id: 'report',
          name: 'Generate Report',
          task: async (agent) => {
            const status = await agent.get_status();
            return { agent: agent.id, status: JSON.parse(status) };
          }
        }
      ],
      {
        'optimize': ['analyze'],
        'coordinate': ['analyze', 'optimize'],
        'report': ['coordinate']
      }
    );


    // Execute workflow steps
    await measurePerformance('Execute analysis step', async () => {
      await daaService.executeWorkflowStep('data-processing-pipeline', 'analyze', ['analyzer-001']);
    });

    await measurePerformance('Execute optimization step', async () => {
      await daaService.executeWorkflowStep('data-processing-pipeline', 'optimize', ['optimizer-001']);
    });

    await measurePerformance('Execute coordination step', async () => {
      await daaService.executeWorkflowStep('data-processing-pipeline', 'coordinate', ['coordinator-001']);
    });

    await measurePerformance('Execute reporting step', async () => {
      await daaService.executeWorkflowStep('data-processing-pipeline', 'report', ['analyzer-001', 'optimizer-001']);
    });

    // Get workflow status
    const workflowStatus = daaService.workflows.getWorkflowStatus('data-processing-pipeline');


    // Synchronize states across agents
    const synchronizedStates = await measurePerformance('State synchronization', async () => {
      return await daaService.synchronizeStates(['analyzer-001', 'optimizer-001', 'coordinator-001']);
    });


    console.log('5️⃣ Performance Metrics\n');

    // Get comprehensive performance metrics
    const metrics = daaService.getPerformanceMetrics();
    
    console.log('System Performance:');
    console.log(`  • Cross-boundary calls: ${formatDuration(metrics.system.averageLatencies.crossBoundaryCall)}`);

    for (const [agentId, agentMetrics] of Object.entries(metrics.agents)) {
      console.log(`    • Errors: ${agentMetrics.errors}`);
    }


    // Optimize resources
    const optimization = await measurePerformance('Resource optimization', async () => {
      return await daaService.optimizeResources();
    });



    // Batch decision making
    const batchDecisions = await measurePerformance('Batch decisions (10 decisions)', async () => {
      const decisions = [];
      for (let i = 0; i < 10; i++) {
        decisions.push({
          agentId: agents[i % agents.length].agent.id,
          context: { ...decisionContext, uncertainty: Math.random() }
        });
      }
      return await daaService.batchMakeDecisions(decisions);
    });

    const successCount = batchDecisions.filter(r => r.success).length;


    // Get comprehensive service status
    const status = daaService.getStatus();


    // Clean up resources
    await measurePerformance('Service cleanup', async () => {
      await daaService.cleanup();
    });


  } catch (error) {
    console.error('❌ Error during demonstration:', error);
  }
}

// Advanced workflow example
async function demonstrateAdvancedWorkflow() {

  await daaService.initialize();

  // Create specialized agents
  const specialists = await daaService.batchCreateAgents([
    { id: 'perception-agent', capabilities: ['self_monitoring', 'prediction'] },
    { id: 'planning-agent', capabilities: ['goal_planning', 'decision_making'] },
    { id: 'execution-agent', capabilities: ['coordination', 'resource_optimization'] },
    { id: 'learning-agent', capabilities: ['learning', 'memory_management'] }
  ]);

  // Create a perception-action-learning loop workflow
  const palWorkflow = await daaService.createWorkflow(
    'perception-action-learning',
    [
      {
        id: 'perceive',
        name: 'Environmental Perception',
        task: async (agent) => {
          // Simulate perception
          return {
            detected: ['obstacle', 'resource', 'threat'],
            confidence: 0.85
          };
        }
      },
      {
        id: 'plan',
        name: 'Action Planning',
        task: async (agent) => {
          // Simulate planning based on perception
          return {
            actions: ['avoid_obstacle', 'collect_resource', 'evade_threat'],
            priority: [0.9, 0.7, 0.95]
          };
        }
      },
      {
        id: 'execute',
        name: 'Action Execution',
        task: async (agent) => {
          // Simulate execution
          return {
            executed: true,
            success_rate: 0.92
          };
        }
      },
      {
        id: 'learn',
        name: 'Experience Learning',
        task: async (agent) => {
          // Simulate learning from experience
          const feedback = daaService.wasmModule.WasmUtils.create_feedback(0.9, 0.85);
          return await agent.adapt(feedback);
        }
      }
    ],
    {
      'plan': ['perceive'],
      'execute': ['plan'],
      'learn': ['execute']
    }
  );

  // Execute the PAL loop

  for (const step of ['perceive', 'plan', 'execute', 'learn']) {
    const agentMap = {
      'perceive': 'perception-agent',
      'plan': 'planning-agent',
      'execute': 'execution-agent',
      'learn': 'learning-agent'
    };

    const result = await daaService.executeWorkflowStep(
      'perception-action-learning',
      step,
      [agentMap[step]]
    );

  }

}

// Run demonstrations
(async () => {
  await demonstrateDAAService();
  await demonstrateAdvancedWorkflow();
})();