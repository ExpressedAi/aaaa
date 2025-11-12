/**
 * Utility functions for the CLI
 */

import { createInterface } from 'readline';
import { stdin, stdout } from 'process';

/**
 * Read a line of input from the user
 */
export async function readLine(prompt: string = ''): Promise<string> {
  const rl = createInterface({
    input: stdin,
    output: stdout,
  });

  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

/**
 * Format a timestamp for display
 */
export function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

/**
 * Format token counts with commas
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}

/**
 * Format USD cost
 */
export function formatCost(usd: number): string {
  return `$${usd.toFixed(4)}`;
}

/**
 * Format duration in milliseconds to human readable
 */
export function formatDuration(ms: number): string {
  if (ms < 1000) {
    return `${ms}ms`;
  }

  const seconds = ms / 1000;
  if (seconds < 60) {
    return `${seconds.toFixed(1)}s`;
  }

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}m ${remainingSeconds}s`;
}

/**
 * Truncate text to a maximum length
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Clean ANSI codes from text if needed
 */
export function cleanAnsi(text: string, noColor: boolean): string {
  if (noColor) {
    // Simple regex to remove ANSI codes
    return text.replace(/\x1b\[[0-9;]*m/g, '');
  }
  return text;
}

/**
 * Parse JSON safely
 */
export function safeJsonParse(text: string): any {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/**
 * Create an async generator from stdin for streaming input mode
 */
export async function* stdinGenerator(): AsyncGenerator<string> {
  const rl = createInterface({
    input: stdin,
    output: stdout,
    prompt: '',
  });

  for await (const line of rl) {
    yield line;
  }
}
