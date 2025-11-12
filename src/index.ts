#!/usr/bin/env node

/**
 * Claude SDK CLI - Main entry point
 * A Claude Code-like CLI built on the Agent SDK
 */

import { Command } from 'commander';
import chalk from 'chalk';
import { ChatSession } from './chat.js';
import type { CLIConfig } from './types.js';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

const program = new Command();

// Load package.json for version info
const packageJsonPath = join(new URL('.', import.meta.url).pathname, '../../package.json');
let version = '0.1.0';
try {
  if (existsSync(packageJsonPath)) {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));
    version = packageJson.version;
  }
} catch {
  // Use default version
}

program
  .name('claude-sdk')
  .description('A Claude Code-like CLI built on the Agent SDK')
  .version(version);

// Main command
program
  .argument('[prompt]', 'Initial prompt (optional, starts interactive mode if omitted)')
  .option('-m, --model <model>', 'Claude model to use (e.g., claude-sonnet-4-5-20250929)')
  .option('-d, --cwd <directory>', 'Working directory', process.cwd())
  .option('-c, --continue', 'Continue the most recent conversation')
  .option('-r, --resume <session-id>', 'Resume a specific session')
  .option('--fork', 'Fork the session when resuming')
  .option('-p, --permission-mode <mode>', 'Permission mode (default, acceptEdits, bypassPermissions, plan)', 'default')
  .option('--allow-tools <tools...>', 'List of allowed tool names')
  .option('--disallow-tools <tools...>', 'List of disallowed tool names')
  .option('--additional-dirs <dirs...>', 'Additional directories Claude can access')
  .option('--max-turns <number>', 'Maximum conversation turns', parseInt)
  .option('--max-thinking-tokens <number>', 'Maximum tokens for thinking', parseInt)
  .option('--mcp-config <path>', 'Path to MCP servers configuration JSON file')
  .option('--system-prompt <prompt>', 'Custom system prompt')
  .option('--use-claude-code-prompt', 'Use Claude Code\'s system prompt')
  .option('--append-system-prompt <text>', 'Append text to system prompt (requires --use-claude-code-prompt)')
  .option('-v, --verbose', 'Show detailed output including tool inputs/outputs')
  .option('--stream', 'Show streaming partial messages')
  .option('--no-color', 'Disable colored output')
  .option('--no-hooks', 'Disable hooks system')
  .option('--no-agents', 'Disable specialized agents')
  .action(async (initialPrompt, options) => {
    try {
      // Build config from options
      const config: CLIConfig = {
        model: options.model,
        cwd: options.cwd,
        continue: options.continue,
        resume: options.resume,
        forkSession: options.fork,
        permissionMode: options.permissionMode,
        allowedTools: options.allowTools,
        disallowedTools: options.disallowTools,
        additionalDirectories: options.additionalDirs,
        maxTurns: options.maxTurns,
        maxThinkingTokens: options.maxThinkingTokens,
        verbose: options.verbose,
        includePartialMessages: options.stream,
        noColor: !options.color,
        systemPrompt: options.systemPrompt,
        useClaudeCodePrompt: options.useClaudeCodePrompt,
        appendToSystemPrompt: options.appendSystemPrompt,
        enableHooks: options.hooks,
        enableAgents: options.agents,
      };

      // Load MCP config if provided
      if (options.mcpConfig) {
        try {
          const mcpConfigPath = join(process.cwd(), options.mcpConfig);
          const mcpConfigData = readFileSync(mcpConfigPath, 'utf-8');
          config.mcpServers = JSON.parse(mcpConfigData);
        } catch (error) {
          console.error(chalk.red(`Failed to load MCP config from ${options.mcpConfig}:`), error);
          process.exit(1);
        }
      }

      // Disable colors if requested
      if (config.noColor) {
        chalk.level = 0;
      }

      // Create chat session
      const session = new ChatSession(config);

      // If initial prompt provided, run it first
      if (initialPrompt) {
        console.log(chalk.bold.cyan('\n🤖 Claude SDK CLI\n'));
        await session.processQuery(initialPrompt);

        // If not in continue mode, exit after single query
        if (!config.continue && !config.resume) {
          process.exit(0);
        }
      }

      // Start interactive mode
      await session.start();
    } catch (error) {
      console.error(chalk.red('\n❌ Fatal error:'), error);
      process.exit(1);
    }
  });

// Config command
program
  .command('config')
  .description('Show current configuration')
  .action(() => {
    console.log(chalk.bold('\n⚙️  Configuration:\n'));
    console.log(chalk.cyan('Working Directory:'), process.cwd());
    console.log(chalk.cyan('Node Version:'), process.version);
    console.log();
  });

// Examples command
program
  .command('examples')
  .description('Show usage examples')
  .action(() => {
    console.log(chalk.bold('\n📚 Usage Examples:\n'));

    console.log(chalk.yellow('Interactive mode:'));
    console.log(chalk.gray('  $ claude-sdk'));
    console.log();

    console.log(chalk.yellow('Single query:'));
    console.log(chalk.gray('  $ claude-sdk "Analyze the code in src/"'));
    console.log();

    console.log(chalk.yellow('With specific model:'));
    console.log(chalk.gray('  $ claude-sdk -m claude-opus-4-20250514 "Write tests"'));
    console.log();

    console.log(chalk.yellow('Continue conversation:'));
    console.log(chalk.gray('  $ claude-sdk --continue "What about error handling?"'));
    console.log();

    console.log(chalk.yellow('Bypass permissions (dangerous!):'));
    console.log(chalk.gray('  $ claude-sdk -p bypassPermissions "Fix all linting errors"'));
    console.log();

    console.log(chalk.yellow('With custom tools:'));
    console.log(chalk.gray('  $ claude-sdk --allow-tools Read Grep Glob "Find all TODO comments"'));
    console.log();

    console.log(chalk.yellow('Verbose mode:'));
    console.log(chalk.gray('  $ claude-sdk -v "Explain the architecture"'));
    console.log();

    console.log(chalk.yellow('Using Claude Code system prompt:'));
    console.log(chalk.gray('  $ claude-sdk --use-claude-code-prompt "Build a new feature"'));
    console.log();
  });

// Parse command line arguments
program.parse();
