# Claude SDK CLI

A Claude Code-like command-line interface built on the [Anthropic Agent SDK](https://docs.claude.com/docs/agent-sdk/overview). This tool provides an interactive chat experience with Claude, featuring autonomous workflows, tool usage, and extensive configuration options.

## 🎯 Vision

This CLI is the foundation for an AI operating system - a multi-agent system that will use hooks for cognitive architecture. Currently, it implements all base functionality from the Agent SDK, providing a complete Claude Code experience in a standalone tool.

## ✨ Features

- 🗨️ **Interactive Chat Mode**: Natural conversation flow with Claude
- 🔧 **All SDK Tools**: Full access to Read, Write, Edit, Bash, Grep, Glob, Task, and more
- 📋 **Todo Tracking**: Visual task management with progress indicators
- 🎨 **Beautiful Output**: Colored, formatted messages with clear tool execution flow
- ⚡ **Streaming Support**: Real-time response streaming
- 🔐 **Permission Modes**: Control tool access and execution permissions
- 🔌 **MCP Support**: Connect to Model Context Protocol servers
- 🎯 **Session Management**: Resume and continue conversations
- 🤖 **Subagents**: Delegate complex tasks to specialized agents
- ⚙️ **Highly Configurable**: CLI flags and config files for all options

## 📦 Installation

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run directly
npm start

# Or install globally
npm link
claude-sdk
```

## 🚀 Quick Start

### Interactive Mode

Start a conversation with Claude:

```bash
claude-sdk
```

### Single Query

Run a one-off query:

```bash
claude-sdk "Analyze the code in this directory"
```

### Continue Conversation

Continue your most recent session:

```bash
claude-sdk --continue "What about error handling?"
```

### Resume Specific Session

Resume a previous session by ID:

```bash
claude-sdk --resume <session-id>
```

## 📖 Usage Examples

### Basic Usage

```bash
# Interactive mode
claude-sdk

# Single query with specific model
claude-sdk -m claude-opus-4-20250514 "Write comprehensive tests"

# Verbose mode to see all tool inputs/outputs
claude-sdk -v "Explain the architecture"

# Use Claude Code's system prompt
claude-sdk --use-claude-code-prompt "Build a new feature"
```

### Permission Modes

```bash
# Auto-accept file edits (useful for bulk changes)
claude-sdk -p acceptEdits "Refactor all components"

# Bypass all permissions (use with caution!)
claude-sdk -p bypassPermissions "Fix all linting errors"

# Planning mode (no execution, just planning)
claude-sdk -p plan "How would you implement OAuth?"
```

### Tool Control

```bash
# Allow only specific tools
claude-sdk --allow-tools Read Grep Glob "Find all TODO comments"

# Disallow specific tools
claude-sdk --disallow-tools Bash Write "Review the code"
```

### Working Directory

```bash
# Specify working directory
claude-sdk -d /path/to/project "Analyze this codebase"

# Add additional accessible directories
claude-sdk --additional-dirs /tmp /data "Process files"
```

### MCP Servers

```bash
# Load MCP server configuration
claude-sdk --mcp-config ./mcp-servers.json "Use the database tools"
```

### Session Limits

```bash
# Limit number of turns
claude-sdk --max-turns 10 "Quick analysis"

# Limit thinking tokens
claude-sdk --max-thinking-tokens 5000 "Fast response"
```

### Advanced Options

```bash
# Streaming partial messages
claude-sdk --stream "Write a long story"

# Disable colors (for piping)
claude-sdk --no-color "Generate report" > report.txt

# Custom system prompt
claude-sdk --system-prompt "You are a Python expert" "Review this code"

# Extend Claude Code system prompt
claude-sdk --use-claude-code-prompt --append-system-prompt "Always write tests" "Add feature"
```

## 🎮 Interactive Commands

When in interactive mode, you can use these commands:

- `exit`, `quit`, `q` - Exit the CLI
- `help` - Show available commands
- `status` - Show session status
- `todos` - Display current task list
- `clear` - Clear the screen

## ⚙️ Configuration

### CLI Options

| Option                        | Description                                    | Default       |
| ----------------------------- | ---------------------------------------------- | ------------- |
| `-m, --model`                 | Claude model to use                            | Default model |
| `-d, --cwd`                   | Working directory                              | `process.cwd()` |
| `-c, --continue`              | Continue most recent conversation              | `false`       |
| `-r, --resume`                | Resume specific session                        | -             |
| `--fork`                      | Fork session when resuming                     | `false`       |
| `-p, --permission-mode`       | Permission mode (default, acceptEdits, bypassPermissions, plan) | `default` |
| `--allow-tools`               | List of allowed tools                          | All tools     |
| `--disallow-tools`            | List of disallowed tools                       | None          |
| `--additional-dirs`           | Additional accessible directories              | None          |
| `--max-turns`                 | Maximum conversation turns                     | Unlimited     |
| `--max-thinking-tokens`       | Maximum thinking tokens                        | Unlimited     |
| `--mcp-config`                | Path to MCP servers config                     | -             |
| `--system-prompt`             | Custom system prompt                           | -             |
| `--use-claude-code-prompt`    | Use Claude Code's system prompt                | `false`       |
| `--append-system-prompt`      | Append to system prompt                        | -             |
| `-v, --verbose`               | Show detailed output                           | `false`       |
| `--stream`                    | Show streaming partial messages                | `false`       |
| `--no-color`                  | Disable colored output                         | `false`       |

### MCP Configuration

Create a JSON file with your MCP server configurations:

```json
{
  "filesystem": {
    "type": "stdio",
    "command": "npx",
    "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/data"]
  },
  "database": {
    "type": "stdio",
    "command": "python",
    "args": ["mcp-server-db.py"],
    "env": {
      "DB_URL": "postgresql://localhost/mydb"
    }
  },
  "web-api": {
    "type": "sse",
    "url": "https://api.example.com/mcp",
    "headers": {
      "Authorization": "Bearer YOUR_TOKEN"
    }
  }
}
```

Then use it:

```bash
claude-sdk --mcp-config mcp-servers.json
```

## 🏗️ Project Structure

```
claude-sdk-cli/
├── src/
│   ├── index.ts       # Main entry point with CLI parsing
│   ├── chat.ts        # Interactive chat loop and session management
│   ├── renderer.ts    # Message rendering and formatting
│   ├── types.ts       # TypeScript type definitions
│   └── utils.ts       # Utility functions
├── dist/              # Compiled JavaScript (generated)
├── package.json       # Project dependencies and scripts
├── tsconfig.json      # TypeScript configuration
└── README.md          # This file
```

## 🔮 Future Plans

This CLI is the foundation for building:

1. **Multi-Agent System**: Multiple specialized agents working together
2. **Cognitive Architecture**: Hooks-based system for agent coordination
3. **Custom Workflows**: Define and automate complex multi-step processes
4. **Plugin System**: Extend functionality with custom plugins
5. **AI Operating System**: A complete environment for AI-driven development

## 🛠️ Development

```bash
# Install dependencies
npm install

# Development mode (watch for changes)
npm run watch

# Build for production
npm run build

# Run after building
npm start

# Run in dev mode
npm run dev
```

## 📚 Documentation

- [Agent SDK Overview](https://docs.claude.com/docs/agent-sdk/overview)
- [TypeScript SDK Reference](https://docs.claude.com/docs/agent-sdk/typescript)
- [Claude Code Documentation](https://code.claude.com/docs)

## 🤝 Contributing

This is a foundational tool that will evolve into a full AI operating system. Contributions are welcome!

## 📄 License

MIT

## 🙏 Acknowledgments

Built with the [Anthropic Agent SDK](https://docs.claude.com/docs/agent-sdk/overview) and inspired by [Claude Code](https://code.claude.com/).
