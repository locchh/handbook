# 6. Reach Outside the Repo

Claude Code can reach systems beyond your files: MCP servers, GitHub, your IDE, and your browser. This page also covers session toggles that change how a session runs, and a proxy for routing across accounts.

At a glance

- MCP servers are structured documentation for databases, browsers, and systems, not only API connections.
- Every MCP server loads all its tool definitions into context on every request. Be selective, and prefer project scope.
- `/install-github-app` sets up Claude GitHub Actions for a repository.
- `/ide` connects an external terminal to your IDE. `/chrome` connects Claude to your browser.
- `/advisor`, `/background`, `/fast`, and `/remote-control` change *how* a session runs, not what it does.

## MCP

MCP (Model Context Protocol) servers connect Claude to external systems.

The useful reframe: they aren't only API connections. They're **structured documentation for databases, browsers, and systems**. They give a machine-readable description of what's out there and how to touch it.

### Adding a Server

```
claude mcp add [options] <name> <commandOrUrl> [args...]
```

HTTP server

```
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp
```

HTTP server with headers

```
claude mcp add --transport http corridor https://app.corridor.dev/api/mcp \
    --header "Authorization: Bearer ..."
```

stdio server with environment variables

```
claude mcp add -e API_KEY=xxx my-server -- npx my-mcp-server
```

You don't have to configure servers by hand. Asking Claude to install an MCP server works fine.

### Other Subcommands

| Command                             | Description                                                      |
| ----------------------------------- | ---------------------------------------------------------------- |
| `add-from-claude-desktop [options]` | Import servers from Claude Desktop (macOS and WSL only)          |
| `add-json [options] <name> <json>`  | Add a server (stdio or SSE) from a JSON string                   |
| `get <name>`                        | Details about a server                                           |
| `list`                              | List configured servers                                          |
| `remove [options] <name>`           | Remove a server                                                  |
| `reset-project-choices`             | Reset approved and rejected project-scoped (`.mcp.json`) servers |
| `serve [options]`                   | Start the Claude Code MCP server                                 |
| `help [command]`                    | Display help                                                     |

Use `add-json` when you have a full config to paste in one shot, rather than building it from flags:

```
# stdio server (e.g. filesystem MCP)
claude mcp add-json filesystem '{"type":"stdio","command":"npx","args":["-y","@modelcontextprotocol/server-filesystem","/tmp"]}'

# SSE server
claude mcp add-json my-sse-server '{"type":"sse","url":"https://example.com/sse"}'

# With scope (user = all projects)
claude mcp add-json -s user my-server '{"type":"stdio","command":"npx","args":["-y","my-mcp-server"],"env":{"API_KEY":"xxx"}}'
```

The JSON schema:

```
{
  "type": "stdio",           // or "sse"
  "command": "npx",          // stdio only: executable
  "args": ["-y", "pkg"],     // stdio only: arguments
  "env": { "KEY": "val" },   // optional env vars
  "url": "https://..."       // sse only: endpoint URL
}
```

### Three Scopes

| Scope           | Flag         | Location                           |
| --------------- | ------------ | ---------------------------------- |
| local (default) | (none)       | `~/.claude.json`, per-project      |
| user            | `-s user`    | `~/.claude.json`, global           |
| project         | `-s project` | `.mcp.json`, committed to the repo |

`local` and `user` both live in `~/.claude.json`, but they differ:

|              | local (default)                                   | user                                     |
| ------------ | ------------------------------------------------- | ---------------------------------------- |
| Availability | Current project only                              | All projects globally                    |
| Tied to      | The current working directory                     | Your user account                        |
| File entry   | `~/.claude.json` with a project path key          | `~/.claude.json` global entry            |
| Read it as   | "Only when I'm working in this project directory" | "Available everywhere, in every project" |

```
# Available in every project
claude mcp add --transport http -s user context7 https://mcp.context7.com/mcp \
    --header "CONTEXT7_API_KEY: ctx7sk-..."

# A local stdio server
claude mcp add -s user search-papers -- uv --directory /path/to/mcp-server-papers run mcp_server_papers
```

After adding:

- `claude mcp serve` starts the server.
- `claude mcp list` shows what's configured.
- In interactive mode, use `/mcp`.

Be selective

Every MCP server loads all its tool definitions and schemas into context on every request. They're one of the largest recurring context costs you control.

- Prefer project scope over global.
- Check `/mcp` and `/context` when the window feels tight.

More on context cost: [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/index.md). Codex: [MCP](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#mcp).

## GitHub

These commands work with GitHub:

| Command               | What it does                                  |
| --------------------- | --------------------------------------------- |
| `/install-github-app` | Set up Claude GitHub Actions for a repository |
| `/fix-issue`          | Fix a GitHub issue (project-scoped)           |
| `/pr-comments`        | Pull comments from a GitHub pull request      |
| `/review`             | Review a pull request                         |
| `/security-review`    | Review pending changes on the current branch  |

`/install-github-app` requires the `gh` CLI with `workflow` scope. Claude creates a workflow file for each option you select:

- ***@Claude Code***: tag `@claude` in issues and PR comments.
- ***Claude Code Review***: automated review on new PRs.

[Marketplace action](https://github.com/marketplace/actions/claude-code-action-official)

For the surrounding GitHub Actions workflow, runner, secrets, and deployment model, see [CI/CD Platforms](https://locchh.github.io/handbook/software/tool_tip/cicd/index.md).

## IDE and Browser

### IDE

1. Install the Claude Code extension in your IDE.
1. Run `/ide` from an external terminal to connect.

The plugin shares:

- the currently open file path
- selected text
- cursor position
- IDE diagnostics (lint errors, type errors)

Once connected, Claude queries the IDE through MCP tools like `getDiagnostics`.

When you need `/ide`

`/ide` is only needed when running Claude Code in an **external** terminal. In the IDE's built-in terminal, context is shared automatically.

### Browser

`/chrome` connects Claude to your browser. It sees and interacts with web pages using your authenticated session, with no API keys.

It's especially good for debugging. In one flow it can navigate, click, fill forms, read the console, and fix what's there. *"Fix the error in the console"* becomes a single instruction instead of a copy-paste loop.

## Session Power-Ups

These are toggles that change *how* a session runs: its quality, speed, reach, and what happens in the background. They don't change what task it does.

| Command                                         | What it changes                                     | Use it when                                                 |
| ----------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- |
| [`/advisor`](#advisor)                          | Quality: a stronger reviewer model checks your work | Before committing to an approach, and before declaring done |
| [`/background`](#background)                    | Background: long commands run off the main thread   | `npm install`, `pytest`, `docker build`                     |
| [`/fast`](#fast)                                | Speed: up to ~2.5× faster output, at higher cost    | Rapid iteration and live debugging                          |
| [`/remote-control`](#mobile-and-remote-control) | Reach: steer a local session from your phone        | You leave your desk mid-task                                |

### `/advisor`

`/advisor` consults a stronger reviewer model. That model automatically sees your full transcript: the task, every tool call, every result.

Use it for a second opinion at two moments:

- *before* committing to an approach
- *before* declaring something done

It guards against confidently-wrong work. For example, after drafting a migration plan, `/advisor` pressure-tests it before you edit any files. [Docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/advisor-tool)

### `/background`

`/background` moves a long-running command off the main thread, so the agent keeps working while it runs. Examples: `npm install`, `pytest`, `docker build`.

- Output is captured to a file.
- Completion is injected back into the conversation.
- Press `Ctrl+B` to background a running Bash command (twice under tmux).
- `Ctrl+T` toggles the task list.
- Disable it with `CLAUDE_CODE_DISABLE_BACKGROUND_TASKS=1`.

[Docs](https://code.claude.com/docs/en/interactive-mode)

### `/fast`

`/fast` is fast mode: the same Opus model and quality, with up to ~2.5× faster output at a higher cost per token.

Opus-class models only

Fast mode works on Opus 4.6 and later. It does not work on Sonnet or Haiku.

It's worth it for interactive work like rapid iteration and live debugging. Turn it off when cost matters more than latency. A **↯** icon shows by the prompt when it's active. [Docs](https://code.claude.com/docs/en/fast-mode)

### `/mobile` and `/remote-control`

`/mobile` shows a QR code to download the Claude mobile app. That only installs the app.

The feature that lets you drive a session from your phone is **`/remote-control`** (alias `/rc`). It keeps the session running locally while you steer it from the app or claude.ai/code.

Example: start a task at your desk, run `/remote-control`, and finish it from the couch. [Docs](https://code.claude.com/docs/en/remote-control)

## Routing Across Accounts

[ccflare](https://ccflare.com/) (or the [better-ccflare](https://github.com/tombii/better-ccflare/) fork) is a local proxy that rotates requests across multiple Claude accounts.

1. **Install.**

   ```
   git clone https://github.com/snipeship/ccflare
   cd ccflare
   bun install
   # or: bunx ccflare
   # or: bun install -g ccflare
   ```

1. **Start the server.** This runs the server on port 8080 plus a TUI dashboard.

   ```
   bun run ccflare
   ```

1. **Add accounts** in a new terminal. Or add accounts in the UI. Repeat for as many as you want.

   ```
   bun run apps/tui/src/main.ts --add-account account1 --mode max --tier 5    # Pro
   bun run apps/tui/src/main.ts --add-account account2 --mode max --tier 20   # Max/Team
   ```

1. **Point Claude Code at ccflare.**

   ```
   export ANTHROPIC_BASE_URL=http://localhost:8080
   # Permanently: echo 'export ANTHROPIC_BASE_URL=http://localhost:8080' >> ~/.zshrc
   ```

1. **Run Claude Code normally.** Requests now rotate across accounts.

   ```
   claude
   ```

1. **Monitor** at `http://localhost:8080/dashboard`, or in the TUI from step 2.

   ```
   bun run apps/tui/src/main.ts --list
   bun run apps/tui/src/main.ts --pause account1
   bun run apps/tui/src/main.ts --remove account1
   bun run apps/tui/src/main.ts --stats
   ```

1. **Stop.**

   ```
   ps aux | grep ccflare    # or: lsof -i :8080
   kill <PID>
   ```

______________________________________________________________________

**Same habit in Codex:** [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/index.md) · **Previous:** [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/index.md) · **Next:** [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/claude_code/sharp_edges/index.md)
