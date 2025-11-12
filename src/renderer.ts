/**
 * Message rendering for the CLI
 */

import chalk from 'chalk';
import type { SDKMessage } from '@anthropic-ai/claude-agent-sdk';
import { formatTimestamp, formatNumber, formatCost, formatDuration, truncate } from './utils.js';
import type { TodoItem, CLIConfig } from './types.js';

export class MessageRenderer {
  private config: CLIConfig;
  private currentToolUses: Map<string, { name: string; input: any; startTime: number }> = new Map();
  private todos: TodoItem[] = [];

  constructor(config: CLIConfig) {
    this.config = config;
  }

  /**
   * Render a message to the console
   */
  render(message: SDKMessage): void {
    switch (message.type) {
      case 'system':
        this.renderSystemMessage(message);
        break;
      case 'assistant':
        this.renderAssistantMessage(message);
        break;
      case 'user':
        this.renderUserMessage(message);
        break;
      case 'result':
        this.renderResultMessage(message);
        break;
      case 'stream_event':
        if (this.config.includePartialMessages) {
          this.renderStreamEvent(message);
        }
        break;
    }
  }

  /**
   * Render system initialization message
   */
  private renderSystemMessage(message: any): void {
    if (message.subtype === 'init') {
      console.log(chalk.cyan.bold('\n┌─ Claude SDK CLI ─────────────────────────────────────┐\n'));
      console.log(chalk.cyan(`│ Session ID: ${message.session_id}`));
      console.log(chalk.cyan(`│ Model: ${message.model}`));
      console.log(chalk.cyan(`│ Permission Mode: ${message.permissionMode}`));
      console.log(chalk.cyan(`│ Working Directory: ${message.cwd}`));
      console.log(chalk.cyan(`│ Available Tools: ${message.tools.length} tools`));

      if (message.mcp_servers && message.mcp_servers.length > 0) {
        console.log(chalk.cyan(`│ MCP Servers: ${message.mcp_servers.length} servers`));
        message.mcp_servers.forEach((server: any) => {
          console.log(chalk.cyan(`│   - ${server.name} (${server.status})`));
        });
      }

      console.log(chalk.cyan.bold('\n└──────────────────────────────────────────────────────┘\n'));
    } else if (message.subtype === 'compact_boundary') {
      console.log(chalk.yellow(`\n[Compaction: ${message.compact_metadata.trigger}, pre-tokens: ${formatNumber(message.compact_metadata.pre_tokens)}]\n`));
    }
  }

  /**
   * Render assistant message with tool uses
   */
  private renderAssistantMessage(message: any): void {
    const content = message.message.content;

    for (const block of content) {
      if (block.type === 'text') {
        if (block.text.trim()) {
          console.log(chalk.white(block.text));
        }
      } else if (block.type === 'thinking') {
        if (this.config.verbose) {
          console.log(chalk.gray.italic(`[Thinking: ${truncate(block.thinking, 100)}]`));
        }
      } else if (block.type === 'tool_use') {
        this.renderToolUse(block);
      }
    }
  }

  /**
   * Render a tool use
   */
  private renderToolUse(toolUse: any): void {
    const { id, name, input } = toolUse;

    // Store the tool use for tracking
    this.currentToolUses.set(id, { name, input, startTime: Date.now() });

    // Handle special case for TodoWrite
    if (name === 'TodoWrite' && input.todos) {
      this.todos = input.todos;
      this.renderTodoList();
      return;
    }

    // Format the input nicely
    const inputStr = this.formatToolInput(name, input);
    console.log(chalk.blue(`\n→ ${name}`));

    if (inputStr && this.config.verbose) {
      console.log(chalk.gray(`  ${inputStr}`));
    }
  }

  /**
   * Format tool input for display
   */
  private formatToolInput(toolName: string, input: any): string {
    switch (toolName) {
      case 'Bash':
        return input.command || '';
      case 'Read':
        return input.file_path || '';
      case 'Write':
      case 'Edit':
        return input.file_path || '';
      case 'Grep':
        return `"${input.pattern}" ${input.path || ''}`;
      case 'Glob':
        return input.pattern || '';
      case 'Task':
        return `[${input.subagent_type}] ${input.description}`;
      case 'WebSearch':
        return input.query || '';
      case 'WebFetch':
        return input.url || '';
      default:
        return '';
    }
  }

  /**
   * Render user message
   */
  private renderUserMessage(message: any): void {
    const content = message.message.content;

    if (typeof content === 'string') {
      console.log(chalk.green(`\nYou: ${content}`));
    } else if (Array.isArray(content)) {
      for (const block of content) {
        if (block.type === 'text') {
          console.log(chalk.green(`\nYou: ${block.text}`));
        } else if (block.type === 'tool_result') {
          this.renderToolResult(block);
        }
      }
    }
  }

  /**
   * Render tool result
   */
  private renderToolResult(toolResult: any): void {
    const { tool_use_id, content, is_error } = toolResult;

    // Get the tool info if we tracked it
    const toolInfo = this.currentToolUses.get(tool_use_id);
    if (toolInfo) {
      const duration = Date.now() - toolInfo.startTime;

      if (is_error) {
        console.log(chalk.red(`✗ ${toolInfo.name} (${formatDuration(duration)})`));
        if (this.config.verbose && content) {
          const errorText = typeof content === 'string' ? content : JSON.stringify(content);
          console.log(chalk.red(`  Error: ${truncate(errorText, 200)}`));
        }
      } else {
        console.log(chalk.green(`✓ ${toolInfo.name} (${formatDuration(duration)})`));

        if (this.config.verbose && content) {
          this.renderToolResultContent(toolInfo.name, content);
        }
      }

      // Clean up
      this.currentToolUses.delete(tool_use_id);
    }
  }

  /**
   * Render tool result content
   */
  private renderToolResultContent(toolName: string, content: any): void {
    if (Array.isArray(content)) {
      for (const item of content) {
        if (item.type === 'text' && item.text) {
          const preview = truncate(item.text.trim(), 150);
          if (preview) {
            console.log(chalk.gray(`  ${preview}`));
          }
        }
      }
    } else if (typeof content === 'string') {
      const preview = truncate(content.trim(), 150);
      if (preview) {
        console.log(chalk.gray(`  ${preview}`));
      }
    }
  }

  /**
   * Render stream event (for partial messages)
   */
  private renderStreamEvent(message: any): void {
    const event = message.event;

    if (event.type === 'content_block_delta') {
      if (event.delta.type === 'text_delta') {
        process.stdout.write(event.delta.text);
      }
    }
  }

  /**
   * Render final result message
   */
  private renderResultMessage(message: any): void {
    console.log(chalk.cyan.bold('\n┌─ Session Complete ────────────────────────────────────┐\n'));

    if (message.subtype === 'success') {
      console.log(chalk.green('│ Status: Success'));
    } else if (message.subtype === 'error_max_turns') {
      console.log(chalk.yellow('│ Status: Max turns reached'));
    } else if (message.subtype === 'error_during_execution') {
      console.log(chalk.red('│ Status: Error during execution'));
    }

    console.log(chalk.cyan(`│ Duration: ${formatDuration(message.duration_ms)}`));
    console.log(chalk.cyan(`│ API Time: ${formatDuration(message.duration_api_ms)}`));
    console.log(chalk.cyan(`│ Turns: ${message.num_turns}`));
    console.log(chalk.cyan(`│ Cost: ${formatCost(message.total_cost_usd)}`));
    console.log(chalk.cyan(`│ Tokens: ${formatNumber(message.usage.input_tokens)} in, ${formatNumber(message.usage.output_tokens)} out`));

    if (message.usage.cache_read_input_tokens) {
      console.log(chalk.cyan(`│ Cache: ${formatNumber(message.usage.cache_read_input_tokens)} tokens read`));
    }

    if (message.permission_denials && message.permission_denials.length > 0) {
      console.log(chalk.yellow(`│ Permissions Denied: ${message.permission_denials.length}`));
    }

    console.log(chalk.cyan.bold('\n└──────────────────────────────────────────────────────┘\n'));
  }

  /**
   * Render the todo list
   */
  private renderTodoList(): void {
    if (this.todos.length === 0) return;

    console.log(chalk.magenta.bold('\n📋 Tasks:'));

    for (let i = 0; i < this.todos.length; i++) {
      const todo = this.todos[i];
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
   * Get current todos
   */
  getTodos(): TodoItem[] {
    return this.todos;
  }
}
