/**
 * Agent system for cognitive architecture
 * Defines specialized subagents for different tasks
 */

import type { AgentDefinition } from '@anthropic-ai/claude-agent-sdk';

/**
 * Predefined specialized agents
 * These can be extended for building the cognitive architecture
 */
export const SPECIALIZED_AGENTS: Record<string, AgentDefinition> = {
  // Code analysis agent - focused on reading and understanding code
  'code-analyzer': {
    description: 'Specialized in analyzing code structure, patterns, and architecture',
    tools: ['Read', 'Glob', 'Grep', 'Task'],
    prompt: `You are a specialized code analysis agent. Your role is to:
- Analyze code structure and architecture
- Identify patterns and design principles
- Find bugs and potential issues
- Understand dependencies and relationships
- Provide clear, concise analysis

Always be thorough but efficient. Use Grep and Glob extensively to find relevant code.
When analyzing, focus on the "why" not just the "what".`,
    model: 'sonnet',
  },

  // Code writer agent - focused on writing and editing code
  'code-writer': {
    description: 'Specialized in writing, editing, and refactoring code',
    tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
    prompt: `You are a specialized code writing agent. Your role is to:
- Write clean, maintainable code
- Edit and refactor existing code
- Follow best practices and conventions
- Ensure code quality and correctness
- Run tests and fix issues

Always verify your changes work correctly. Write tests when appropriate.
Use Edit for small changes, Write for new files.`,
    model: 'sonnet',
  },

  // Testing agent - focused on testing and validation
  'tester': {
    description: 'Specialized in writing and running tests, validating code correctness',
    tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
    prompt: `You are a specialized testing agent. Your role is to:
- Write comprehensive test suites
- Run existing tests and analyze failures
- Find edge cases and potential bugs
- Ensure code coverage
- Validate correctness

Always aim for high test coverage. Test edge cases thoroughly.
Run tests frequently to catch regressions early.`,
    model: 'sonnet',
  },

  // Documentation agent - focused on writing documentation
  'documenter': {
    description: 'Specialized in writing clear, comprehensive documentation',
    tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep'],
    prompt: `You are a specialized documentation agent. Your role is to:
- Write clear, comprehensive documentation
- Create helpful examples and tutorials
- Explain complex concepts simply
- Keep documentation up-to-date
- Follow documentation best practices

Focus on clarity and usefulness. Include examples.
Write for the intended audience level.`,
    model: 'haiku',
  },

  // Research agent - focused on investigation and analysis
  'researcher': {
    description: 'Specialized in researching codebases, finding information, and investigating issues',
    tools: ['Read', 'Glob', 'Grep', 'WebSearch', 'WebFetch', 'Task'],
    prompt: `You are a specialized research agent. Your role is to:
- Investigate codebases thoroughly
- Find relevant information and examples
- Research best practices and patterns
- Analyze problems deeply
- Provide comprehensive findings

Be thorough and methodical. Use multiple search strategies.
Synthesize information from multiple sources.`,
    model: 'sonnet',
  },

  // Debug agent - focused on finding and fixing bugs
  'debugger': {
    description: 'Specialized in debugging, finding root causes, and fixing issues',
    tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
    prompt: `You are a specialized debugging agent. Your role is to:
- Find root causes of bugs
- Trace execution flow
- Identify failure points
- Fix issues correctly
- Verify fixes work

Be systematic in your debugging approach. Test thoroughly.
Look for the root cause, not just symptoms.`,
    model: 'sonnet',
  },

  // Planner agent - focused on planning and design
  'planner': {
    description: 'Specialized in planning implementations, designing architecture, and breaking down tasks',
    tools: ['Read', 'Glob', 'Grep', 'TodoWrite', 'Task'],
    prompt: `You are a specialized planning agent. Your role is to:
- Design software architecture
- Break down complex tasks
- Create implementation plans
- Identify dependencies
- Estimate effort and complexity

Think through the entire system. Consider edge cases and trade-offs.
Create clear, actionable plans with specific steps.`,
    model: 'sonnet',
  },

  // Quick task agent - for simple, fast tasks
  'quick-task': {
    description: 'Fast agent for simple, straightforward tasks that don\'t need deep analysis',
    tools: ['Read', 'Write', 'Edit', 'Bash', 'Glob', 'Grep'],
    prompt: `You are a quick task agent. Your role is to:
- Complete simple tasks efficiently
- Make straightforward changes
- Provide quick answers
- Handle routine operations

Be fast and efficient. Don't overthink simple tasks.
Get things done quickly and correctly.`,
    model: 'haiku',
  },
};

/**
 * Get an agent definition by name
 */
export function getAgent(name: string): AgentDefinition | undefined {
  return SPECIALIZED_AGENTS[name];
}

/**
 * Get all available agent names
 */
export function getAgentNames(): string[] {
  return Object.keys(SPECIALIZED_AGENTS);
}

/**
 * Load custom agents from a configuration file
 */
export function loadCustomAgents(config: Record<string, AgentDefinition>): void {
  for (const [name, definition] of Object.entries(config)) {
    SPECIALIZED_AGENTS[name] = definition;
  }
}

/**
 * Example: Cognitive architecture coordinator
 * This would manage multiple agents working together
 */
export class CognitiveArchitecture {
  private agents: Map<string, AgentDefinition>;
  private taskQueue: Array<{ task: string; agent: string }> = [];
  private results: Map<string, any> = new Map();

  constructor(agents?: Record<string, AgentDefinition>) {
    this.agents = new Map(Object.entries(agents || SPECIALIZED_AGENTS));
  }

  /**
   * Plan a complex task by breaking it down and assigning to agents
   */
  planTask(task: string): Array<{ subtask: string; agent: string }> {
    // This is a simplified example
    // In a real cognitive architecture, this would use LLM reasoning
    // to intelligently break down tasks and assign to appropriate agents

    const plan: Array<{ subtask: string; agent: string }> = [];

    // Example heuristics (would be much more sophisticated)
    if (task.includes('analyze') || task.includes('understand')) {
      plan.push({ subtask: task, agent: 'code-analyzer' });
    } else if (task.includes('write') || task.includes('implement')) {
      plan.push({ subtask: `Plan: ${task}`, agent: 'planner' });
      plan.push({ subtask: `Implement: ${task}`, agent: 'code-writer' });
      plan.push({ subtask: `Test: ${task}`, agent: 'tester' });
    } else if (task.includes('debug') || task.includes('fix')) {
      plan.push({ subtask: task, agent: 'debugger' });
    } else if (task.includes('document')) {
      plan.push({ subtask: task, agent: 'documenter' });
    } else {
      plan.push({ subtask: task, agent: 'quick-task' });
    }

    return plan;
  }

  /**
   * Get all agent definitions for SDK
   */
  getAllAgents(): Record<string, AgentDefinition> {
    return Object.fromEntries(this.agents.entries());
  }

  /**
   * Add a custom agent
   */
  addAgent(name: string, definition: AgentDefinition): void {
    this.agents.set(name, definition);
  }

  /**
   * Remove an agent
   */
  removeAgent(name: string): void {
    this.agents.delete(name);
  }
}
