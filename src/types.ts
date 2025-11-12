/**
 * Type definitions for the Claude SDK CLI
 */

export interface CLIConfig {
  // Core options
  model?: string;
  cwd?: string;
  continue?: boolean;
  resume?: string;
  forkSession?: boolean;

  // Permission options
  permissionMode?: 'default' | 'acceptEdits' | 'bypassPermissions' | 'plan';
  allowedTools?: string[];
  disallowedTools?: string[];

  // Directory options
  additionalDirectories?: string[];

  // Session options
  maxTurns?: number;
  maxThinkingTokens?: number;

  // MCP options
  mcpServers?: Record<string, any>;

  // Display options
  verbose?: boolean;
  includePartialMessages?: boolean;
  noColor?: boolean;

  // System prompt options
  systemPrompt?: string;
  useClaudeCodePrompt?: boolean;
  appendToSystemPrompt?: string;

  // Advanced options
  enableHooks?: boolean;
  enableAgents?: boolean;
}

export interface ChatState {
  sessionId?: string;
  isRunning: boolean;
  currentTodos: TodoItem[];
  messageCount: number;
  conversationHistory: ConversationMessage[];
}

export interface TodoItem {
  content: string;
  status: 'pending' | 'in_progress' | 'completed';
  activeForm: string;
}

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface ToolUse {
  name: string;
  input: any;
  status: 'pending' | 'running' | 'completed' | 'error';
  output?: any;
  error?: string;
}
