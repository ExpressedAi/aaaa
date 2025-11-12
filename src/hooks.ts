/**
 * Hooks system for cognitive architecture
 */

import type {
  HookEvent,
  HookCallback,
  HookInput,
  HookJSONOutput,
  BaseHookInput,
} from '@anthropic-ai/claude-agent-sdk';
import chalk from 'chalk';
import type { CLIConfig } from './types.js';

export class HooksManager {
  private config: CLIConfig;
  private hooks: Map<HookEvent, HookCallback[]> = new Map();

  constructor(config: CLIConfig) {
    this.config = config;
    this.setupDefaultHooks();
  }

  /**
   * Register a hook callback
   */
  registerHook(event: HookEvent, callback: HookCallback): void {
    const callbacks = this.hooks.get(event) || [];
    callbacks.push(callback);
    this.hooks.set(event, callbacks);
  }

  /**
   * Get all hooks for an event
   */
  getHooks(event: HookEvent): HookCallback[] {
    return this.hooks.get(event) || [];
  }

  /**
   * Setup default hooks for the CLI
   */
  private setupDefaultHooks(): void {
    // Session start hook - log session initialization
    this.registerHook('SessionStart', async (input, toolUseID, options) => {
      const hookInput = input as BaseHookInput & { hook_event_name: 'SessionStart'; source: string };

      if (this.config.verbose) {
        console.log(chalk.gray(`[Hook] Session started: ${hookInput.source}`));
        console.log(chalk.gray(`[Hook] Session ID: ${hookInput.session_id}`));
        console.log(chalk.gray(`[Hook] Working directory: ${hookInput.cwd}`));
      }

      return { continue: true };
    });

    // Session end hook - log session completion
    this.registerHook('SessionEnd', async (input, toolUseID, options) => {
      const hookInput = input as BaseHookInput & { hook_event_name: 'SessionEnd'; reason: string };

      if (this.config.verbose) {
        console.log(chalk.gray(`[Hook] Session ended: ${hookInput.reason}`));
      }

      return { continue: true };
    });

    // Pre-tool use hook - log tool usage if verbose
    this.registerHook('PreToolUse', async (input, toolUseID, options) => {
      const hookInput = input as BaseHookInput & {
        hook_event_name: 'PreToolUse';
        tool_name: string;
        tool_input: any;
      };

      if (this.config.verbose) {
        console.log(chalk.gray(`[Hook] Pre-tool: ${hookInput.tool_name}`));
      }

      // Could add custom permission logic here for cognitive architecture
      return { continue: true };
    });

    // Post-tool use hook - could track tool execution metrics
    this.registerHook('PostToolUse', async (input, toolUseID, options) => {
      const hookInput = input as BaseHookInput & {
        hook_event_name: 'PostToolUse';
        tool_name: string;
        tool_input: any;
        tool_response: any;
      };

      if (this.config.verbose) {
        console.log(chalk.gray(`[Hook] Post-tool: ${hookInput.tool_name}`));
      }

      // Could collect metrics, update cognitive state, etc.
      return { continue: true };
    });

    // Notification hook - display notifications
    this.registerHook('Notification', async (input, toolUseID, options) => {
      const hookInput = input as BaseHookInput & {
        hook_event_name: 'Notification';
        message: string;
        title?: string;
      };

      const title = hookInput.title ? `${hookInput.title}: ` : '';
      console.log(chalk.yellow(`[Notification] ${title}${hookInput.message}`));

      return { continue: true };
    });

    // Pre-compact hook - log compaction events
    this.registerHook('PreCompact', async (input, toolUseID, options) => {
      const hookInput = input as BaseHookInput & {
        hook_event_name: 'PreCompact';
        trigger: 'manual' | 'auto';
        custom_instructions: string | null;
      };

      if (this.config.verbose) {
        console.log(chalk.gray(`[Hook] Pre-compact: ${hookInput.trigger}`));
        if (hookInput.custom_instructions) {
          console.log(chalk.gray(`[Hook] Instructions: ${hookInput.custom_instructions}`));
        }
      }

      return { continue: true };
    });
  }

  /**
   * Convert hooks to SDK format
   */
  toSDKFormat(): Record<HookEvent, { matcher?: string; hooks: HookCallback[] }[]> {
    const result: any = {};

    for (const [event, callbacks] of this.hooks.entries()) {
      result[event] = [{ hooks: callbacks }];
    }

    return result;
  }
}

/**
 * Example custom hook: Tool usage statistics collector
 * This could be part of the cognitive architecture
 */
export class ToolStatisticsHook {
  private statistics: Map<string, { count: number; totalTime: number; errors: number }> = new Map();
  private startTimes: Map<string, number> = new Map();

  getPreToolUseHook(): HookCallback {
    return async (input, toolUseID, options) => {
      const hookInput = input as any;

      if (toolUseID) {
        this.startTimes.set(toolUseID, Date.now());
      }

      const stats = this.statistics.get(hookInput.tool_name) || {
        count: 0,
        totalTime: 0,
        errors: 0,
      };
      stats.count++;
      this.statistics.set(hookInput.tool_name, stats);

      return { continue: true };
    };
  }

  getPostToolUseHook(): HookCallback {
    return async (input, toolUseID, options) => {
      const hookInput = input as any;

      if (toolUseID) {
        const startTime = this.startTimes.get(toolUseID);
        if (startTime) {
          const duration = Date.now() - startTime;
          const stats = this.statistics.get(hookInput.tool_name);
          if (stats) {
            stats.totalTime += duration;
          }
          this.startTimes.delete(toolUseID);
        }
      }

      // Track errors
      if (hookInput.tool_response?.is_error) {
        const stats = this.statistics.get(hookInput.tool_name);
        if (stats) {
          stats.errors++;
        }
      }

      return { continue: true };
    };
  }

  getStatistics(): Map<string, { count: number; totalTime: number; errors: number; avgTime: number }> {
    const result = new Map();

    for (const [tool, stats] of this.statistics.entries()) {
      result.set(tool, {
        ...stats,
        avgTime: stats.count > 0 ? stats.totalTime / stats.count : 0,
      });
    }

    return result;
  }

  printStatistics(): void {
    console.log(chalk.bold('\n📊 Tool Usage Statistics:\n'));

    for (const [tool, stats] of this.getStatistics().entries()) {
      console.log(chalk.cyan(`${tool}:`));
      console.log(chalk.gray(`  Count: ${stats.count}`));
      console.log(chalk.gray(`  Avg Time: ${stats.avgTime.toFixed(0)}ms`));
      console.log(chalk.gray(`  Errors: ${stats.errors}`));
    }
    console.log();
  }
}
