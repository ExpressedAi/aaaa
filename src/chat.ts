/**
 * Interactive chat loop for the CLI
 */

import { query, type Options, type SDKMessage, type SDKUserMessage } from '@anthropic-ai/claude-agent-sdk';
import chalk from 'chalk';
import { readLine } from './utils.js';
import { MessageRenderer } from './renderer.js';
import { HooksManager, ToolStatisticsHook } from './hooks.js';
import { CognitiveArchitecture, SPECIALIZED_AGENTS } from './agents.js';
import type { CLIConfig, ChatState } from './types.js';

export class ChatSession {
  private config: CLIConfig;
  private state: ChatState;
  private renderer: MessageRenderer;
  private abortController: AbortController;
  private hooksManager: HooksManager;
  private cognitiveArchitecture: CognitiveArchitecture;
  private toolStats: ToolStatisticsHook;

  constructor(config: CLIConfig) {
    this.config = config;
    this.abortController = new AbortController();
    this.renderer = new MessageRenderer(config);
    this.hooksManager = new HooksManager(config);
    this.cognitiveArchitecture = new CognitiveArchitecture();
    this.toolStats = new ToolStatisticsHook();

    // Add tool statistics hooks if verbose
    if (config.verbose) {
      this.hooksManager.registerHook('PreToolUse', this.toolStats.getPreToolUseHook());
      this.hooksManager.registerHook('PostToolUse', this.toolStats.getPostToolUseHook());
    }

    this.state = {
      isRunning: false,
      currentTodos: [],
      messageCount: 0,
      conversationHistory: [],
    };
  }

  /**
   * Start the interactive chat loop
   */
  async start(): Promise<void> {
    console.log(chalk.bold.cyan('\n🤖 Claude SDK CLI\n'));
    console.log(chalk.gray('Type your message and press Enter. Type "exit" to quit.\n'));

    // Main chat loop
    while (true) {
      try {
        // Get user input
        const userInput = await readLine(chalk.green('You: '));

        // Handle special commands
        if (this.handleSpecialCommand(userInput)) {
          continue;
        }

        // Process the query
        await this.processQuery(userInput);

      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          console.log(chalk.yellow('\n⚠ Query interrupted\n'));
          this.abortController = new AbortController();
        } else {
          console.error(chalk.red('\n❌ Error:'), error);
        }
      }
    }
  }

  /**
   * Process a single query
   */
  async processQuery(prompt: string): Promise<void> {
    this.state.isRunning = true;

    // Build options from config
    const options = this.buildOptions();

    try {
      // Create the query
      const q = query({ prompt, options });

      // Process messages as they stream in
      for await (const message of q) {
        this.renderer.render(message);
        this.state.messageCount++;

        // Update session ID from first message
        if (!this.state.sessionId && 'session_id' in message) {
          this.state.sessionId = (message as any).session_id;
        }

        // Check for result message to end the query
        if (message.type === 'result') {
          break;
        }
      }
    } finally {
      this.state.isRunning = false;
    }
  }

  /**
   * Build SDK options from CLI config
   */
  private buildOptions(): Options {
    const options: Options = {
      abortController: this.abortController,
      cwd: this.config.cwd,
      includePartialMessages: this.config.includePartialMessages,
    };

    // Model options
    if (this.config.model) {
      options.model = this.config.model;
    }

    // Session management
    if (this.config.continue) {
      options.continue = true;
    }
    if (this.config.resume) {
      options.resume = this.config.resume;
    }
    if (this.config.forkSession) {
      options.forkSession = true;
    }

    // Permission options
    if (this.config.permissionMode) {
      options.permissionMode = this.config.permissionMode;
    }
    if (this.config.allowedTools) {
      options.allowedTools = this.config.allowedTools;
    }
    if (this.config.disallowedTools) {
      options.disallowedTools = this.config.disallowedTools;
    }

    // Directory options
    if (this.config.additionalDirectories) {
      options.additionalDirectories = this.config.additionalDirectories;
    }

    // Session limits
    if (this.config.maxTurns) {
      options.maxTurns = this.config.maxTurns;
    }
    if (this.config.maxThinkingTokens) {
      options.maxThinkingTokens = this.config.maxThinkingTokens;
    }

    // MCP servers
    if (this.config.mcpServers) {
      options.mcpServers = this.config.mcpServers;
    }

    // System prompt
    if (this.config.useClaudeCodePrompt) {
      options.systemPrompt = {
        type: 'preset',
        preset: 'claude_code',
        append: this.config.appendToSystemPrompt,
      };
    } else if (this.config.systemPrompt) {
      options.systemPrompt = this.config.systemPrompt;
    }

    // Hooks
    if (this.config.enableHooks !== false) {
      options.hooks = this.hooksManager.toSDKFormat();
    }

    // Agents
    if (this.config.enableAgents !== false) {
      options.agents = this.cognitiveArchitecture.getAllAgents();
    }

    return options;
  }

  /**
   * Handle special commands like exit, help, etc.
   * Returns true if command was handled, false otherwise
   */
  private handleSpecialCommand(input: string): boolean {
    const command = input.trim().toLowerCase();

    switch (command) {
      case 'exit':
      case 'quit':
      case 'q':
        console.log(chalk.cyan('\n👋 Goodbye!\n'));
        process.exit(0);
        return true;

      case 'help':
        this.showHelp();
        return true;

      case 'status':
        this.showStatus();
        return true;

      case 'todos':
        this.showTodos();
        return true;

      case 'stats':
        this.showStatistics();
        return true;

      case 'agents':
        this.showAgents();
        return true;

      case 'clear':
        console.clear();
        return true;

      case '':
        // Empty input, just prompt again
        return true;

      default:
        return false;
    }
  }

  /**
   * Show help information
   */
  private showHelp(): void {
    console.log(chalk.bold('\n📖 Available Commands:\n'));
    console.log(chalk.cyan('  exit, quit, q') + ' - Exit the CLI');
    console.log(chalk.cyan('  help') + '          - Show this help message');
    console.log(chalk.cyan('  status') + '        - Show session status');
    console.log(chalk.cyan('  todos') + '         - Show current todos');
    console.log(chalk.cyan('  stats') + '          - Show tool usage statistics');
    console.log(chalk.cyan('  agents') + '         - Show available agents');
    console.log(chalk.cyan('  clear') + '         - Clear the screen');
    console.log();
  }

  /**
   * Show session status
   */
  private showStatus(): void {
    console.log(chalk.bold('\n📊 Session Status:\n'));
    console.log(chalk.cyan(`Session ID: ${this.state.sessionId || 'Not started'}`));
    console.log(chalk.cyan(`Messages: ${this.state.messageCount}`));
    console.log(chalk.cyan(`Running: ${this.state.isRunning ? 'Yes' : 'No'}`));
    console.log(chalk.cyan(`Working Directory: ${this.config.cwd || process.cwd()}`));
    console.log(chalk.cyan(`Model: ${this.config.model || 'default'}`));
    console.log(chalk.cyan(`Permission Mode: ${this.config.permissionMode || 'default'}`));
    console.log();
  }

  /**
   * Show current todos
   */
  private showTodos(): void {
    const todos = this.renderer.getTodos();

    if (todos.length === 0) {
      console.log(chalk.gray('\n📋 No todos yet\n'));
      return;
    }

    console.log(chalk.bold('\n📋 Current Tasks:\n'));

    for (let i = 0; i < todos.length; i++) {
      const todo = todos[i];
      let icon = '○';
      let color = chalk.gray;

      if (todo.status === 'in_progress') {
        icon = '◐';
        color = chalk.yellow;
      } else if (todo.status === 'completed') {
        icon = '●';
        color = chalk.green;
      }

      const text = todo.status === 'in_progress' ? todo.activeForm : todo.content;
      console.log(color(`${i + 1}. ${icon} ${text}`));
    }
    console.log();
  }

  /**
   * Show tool statistics
   */
  private showStatistics(): void {
    if (!this.config.verbose) {
      console.log(chalk.yellow('\n⚠ Statistics are only available in verbose mode (-v)\n'));
      return;
    }

    this.toolStats.printStatistics();
  }

  /**
   * Show available agents
   */
  private showAgents(): void {
    console.log(chalk.bold('\n🤖 Available Specialized Agents:\n'));

    const agents = this.cognitiveArchitecture.getAllAgents();
    for (const [name, definition] of Object.entries(agents)) {
      console.log(chalk.cyan(`${name}:`));
      console.log(chalk.gray(`  ${definition.description}`));
      console.log(chalk.gray(`  Model: ${definition.model || 'inherit'}`));
      console.log(chalk.gray(`  Tools: ${definition.tools?.join(', ') || 'all'}`));
      console.log();
    }
  }

  /**
   * Get current state
   */
  getState(): ChatState {
    return this.state;
  }
}
