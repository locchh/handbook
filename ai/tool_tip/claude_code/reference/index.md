# Reference

Small habits that compound over a working day, then the full lists of CLI commands, flags, slash commands, and keyboard shortcuts. Start with [Most Used](#most-used) and look up the rest when you need it.

At a glance

- Paste screenshots with `Ctrl+V`, and always say what's wrong in words.
- Run several instances in different terminals. Git worktrees keep their files apart.
- `/btw` asks a side question without derailing the main thread.
- A status line script can show context use, cost, branch, folder, and model under the prompt.
- The tables below are grouped by purpose. Use the page's table of contents to jump to a group.

## Most Used

A short list pulled from the full tables below.

| Command or key            | What it does                                                   |
| ------------------------- | -------------------------------------------------------------- |
| `claude -c`               | Continue the most recent conversation in this directory        |
| `claude -r [value]`       | Resume by session ID, or open an interactive picker            |
| `claude -p "query"`       | Print the response and exit — useful for pipes                 |
| `/clear`                  | Clear conversation history and free context                    |
| `/compact [instructions]` | Clear history but keep a summary; optional focus instructions  |
| `/context`                | Visualise context usage as a coloured grid                     |
| `/rewind`                 | Restore code and/or conversation to a previous point           |
| `/permissions`            | Manage allow and deny tool permission rules                    |
| `/btw`                    | Ask a quick side question without interrupting the main thread |
| `Shift+Tab` / `Alt+M`     | Cycle permission modes; double-tap for auto-accept edits       |
| `Esc`                     | Interrupt Claude mid-action                                    |
| `Ctrl+B`                  | Background a running task                                      |

## Everyday Ergonomics

Small things that compound over a working day.

### Screenshots

- On macOS, `Cmd+Shift+4` captures a region. Then drag and drop the image into Claude. It sees images.
- `Ctrl+V` pastes an image from the clipboard.

Always add context

*"This button is broken on Safari"* beats dropping an image on its own. The picture tells Claude what it looks like. You have to tell it what's wrong.

### Notifications

A `Notification` hook with a custom sound or desktop alert lets you context-switch while Claude works. You don't have to watch the terminal. See the [worked example](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/#worked-examples).

### Multiple Instances

Use different terminals for different tasks. No shared context is a feature, not a bug. It's the cheapest form of parallelism, with git worktrees keeping the files apart (see [Worktrees](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#worktrees)).

| Action   | iTerm2            |
| -------- | ----------------- |
| Split    | `Cmd+D`           |
| Navigate | `Cmd+[` / `Cmd+]` |
| Jump     | `Cmd+1-9`         |

tmux does the same on Linux. See [tmux](https://locchh.github.io/handbook/software/tool_tip/tmux/index.md).

### `/btw`

`/btw` asks a quick side question without derailing the main conversation. [Docs](https://code.claude.com/docs/en/interactive-mode#side-questions-with-/btw)

### Editing

| Key or command    | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `Ctrl+G`          | Opens the current input in `$EDITOR`            |
| `/vim`            | Toggles Vim keybindings for prompt editing      |
| `/terminal-setup` | Installs the `Shift+Enter` binding for newlines |

### Status Line

The status line is a script that renders whatever you want under the prompt.

Prerequisite

The script below needs `jq`.

1. Point `~/.claude/settings.json` at a script:

   ```
   {
     "statusLine": {
       "type": "command",
       "command": "bash ~/.claude/statusline-command.sh"
     }
   }
   ```

1. Write `~/.claude/statusline-command.sh`. The example below shows context usage, session cost, git branch, folder, and model.

1. Make it executable: `chmod +x ~/.claude/statusline-command.sh`.

[Docs](https://code.claude.com/docs/en/statusline)

`~/.claude/statusline-command.sh`

```
#!/usr/bin/env bash
input=$(cat)

# Context window usage
ctx_used=$(echo "$input" | jq -r '.context_window.current_usage.input_tokens // 0')
ctx_total=$(echo "$input" | jq -r '.context_window.context_window_size // 0')
ctx_pct=$(echo "$input" | jq -r '.context_window.used_percentage // empty' 2>/dev/null)

if [ -n "$ctx_pct" ] && [ "$ctx_pct" != "null" ]; then
  ctx_pct_fmt=$(printf "%.0f" "$ctx_pct" 2>/dev/null || echo "$ctx_pct")
  ctx_str="${ctx_used}/${ctx_total} (${ctx_pct_fmt}%)"
else
  ctx_str="${ctx_used}/${ctx_total}"
fi

# Session cost
cost=$(echo "$input" | jq -r '.cost.total_cost_usd // 0' | awk '{printf "%.4f", $1}')

# Git branch
cwd=$(echo "$input" | jq -r '.workspace.current_dir // .cwd // ""')
if [ -n "$cwd" ] && [ "$cwd" != "null" ]; then
  git_branch=$(GIT_OPTIONAL_LOCKS=0 git -C "$cwd" rev-parse --abbrev-ref HEAD 2>/dev/null)
fi
[ -z "$git_branch" ] && git_branch="no-git"

# Current folder basename
if [ -n "$cwd" ] && [ "$cwd" != "null" ]; then
  folder=$(basename "$cwd")
else
  folder=$(basename "$PWD")
fi

# Model name
model=$(echo "$input" | jq -r '.model.display_name // .model.id // "unknown"')

printf "\033[0;36mctx:\033[0m %s  \033[0;33mcost:\033[0m \$%s  \033[0;35mbranch:\033[0m %s  \033[0;34mdir:\033[0m %s  \033[0;32mmodel:\033[0m %s" \
  "$ctx_str" "$cost" "$git_branch" "$folder" "$model"
```

## CLI Commands

| Command                            | Description                                                     |
| ---------------------------------- | --------------------------------------------------------------- |
| `claude`                           | Start the interactive REPL                                      |
| `claude "query"`                   | Start the REPL with an initial prompt                           |
| `claude -p "query"`                | Print the response and exit — useful for pipes                  |
| `cat file \| claude -p "query"`    | Process piped content                                           |
| `claude -c`                        | Continue the most recent conversation in this directory         |
| `claude -c -p "query"`             | Continue in print mode                                          |
| `claude -r [value]`                | Resume by session ID, or open an interactive picker             |
| `claude auth`                      | Manage authentication                                           |
| `claude doctor`                    | Check the health of the auto-updater                            |
| `claude install [target]`          | Install the native build (`stable`, `latest`, or a version)     |
| `claude mcp`                       | Configure and manage MCP servers                                |
| `claude plugin`                    | Manage plugins                                                  |
| `claude setup-token`               | Set up a long-lived auth token (requires a Claude subscription) |
| `claude update` / `claude upgrade` | Check for updates and install                                   |

## CLI Flags

Flags are grouped by purpose. Many output and budget flags work only with `--print` (`-p`).

### Core Execution

| Flag                     | Description                                                                      |
| ------------------------ | -------------------------------------------------------------------------------- |
| `-p`, `--print`          | Print the response and exit. Skips the workspace trust dialog                    |
| `-c`, `--continue`       | Continue the most recent conversation in the current directory                   |
| `-r`, `--resume [value]` | Resume by session ID, or open an interactive picker with an optional search term |
| `--session-id <uuid>`    | Use a specific session ID (must be a valid UUID)                                 |
| `--fork-session`         | When resuming, create a new session ID instead of reusing the original           |

### Model and Tools

| Flag                           | Description                                                                                            |
| ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `--model <model>`              | Model for this session — an alias (`sonnet`, `opus`) or a full name                                    |
| `--effort <level>`             | Effort level for this session (`low`, `medium`, `high`)                                                |
| `--fallback-model <model>`     | Fall back automatically when the default is overloaded (`--print` only)                                |
| `--tools <tools...>`           | Available built-in tools. `""` disables all, `"default"` enables all, or name them: `"Bash,Edit,Read"` |
| `--allowedTools <tools...>`    | Tool names to allow, comma- or space-separated — `"Bash(git:*) Edit"`                                  |
| `--disallowedTools <tools...>` | Tool names to deny                                                                                     |
| `--disable-slash-commands`     | Disable all skills                                                                                     |

### System Prompt

| Flag                              | Description                         |
| --------------------------------- | ----------------------------------- |
| `--system-prompt <prompt>`        | System prompt for the session       |
| `--append-system-prompt <prompt>` | Append to the default system prompt |

### Permissions and Security

| Flag                                   | Description                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| `--permission-mode <mode>`             | `acceptEdits`, `bypassPermissions`, `default`, `delegate`, `dontAsk`, `plan`         |
| `--enable-auto-mode`                   | Enable `auto` mode and add it to the `Shift+Tab` cycle                               |
| `--dangerously-skip-permissions`       | Bypass all permission checks. Recommended only for sandboxes with no internet access |
| `--allow-dangerously-skip-permissions` | Make bypassing available as an option without enabling it by default                 |

`bypassPermissions` and `--dangerously-skip-permissions`

Both skip permission checks. Use them only in sandboxes you can throw away. See [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/claude_code/sharp_edges/#skip-permissions-only-in-throwaway-environments) and [Permission Modes](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#permission-modes).

### Configuration and Context

| Flag                          | Description                                                                |
| ----------------------------- | -------------------------------------------------------------------------- |
| `--settings <file-or-json>`   | Path to a settings JSON file, or a JSON string                             |
| `--setting-sources <sources>` | Comma-separated sources to load: `user`, `project`, `local`                |
| `--add-dir <directories...>`  | Additional directories to allow tool access to                             |
| `--mcp-config <configs...>`   | Load MCP servers from JSON files or strings, space-separated               |
| `--strict-mcp-config`         | Use only servers from `--mcp-config`, ignoring all other MCP configuration |
| `--file <specs...>`           | File resources to download at startup, as `file_id:relative_path`          |

### Agents and Worktrees

| Flag                | Description                                                                             |
| ------------------- | --------------------------------------------------------------------------------------- |
| `--agent <agent>`   | Agent for this session; overrides the `agent` setting                                   |
| `--agents <json>`   | JSON defining custom agents — `'{"reviewer": {"description": "...", "prompt": "..."}}'` |
| `--worktree [name]` | Run in an isolated git worktree; omit the name for a generated one                      |
| `--from-pr [value]` | Resume a session linked to a PR by number or URL, or open a picker                      |

### Output and Format

| Flag                         | Description                                                                |
| ---------------------------- | -------------------------------------------------------------------------- |
| `--output-format <format>`   | `--print` only: `text` (default), `json`, `stream-json`                    |
| `--input-format <format>`    | `--print` only: `text` (default), `stream-json`                            |
| `--include-partial-messages` | Include partial message chunks (`--print` + `--output-format=stream-json`) |
| `--replay-user-messages`     | Re-emit stdin user messages on stdout (stream-json in and out)             |
| `--json-schema <schema>`     | JSON Schema for structured output validation (`--print` only)              |
| `--verbose`                  | Override the verbose-mode setting from config                              |

### Budget and Limits

| Flag                        | Description                                                          |
| --------------------------- | -------------------------------------------------------------------- |
| `--max-budget-usd <amount>` | Maximum dollars to spend on API calls (`--print` only)               |
| `--no-session-persistence`  | Don't save the session to disk; it can't be resumed (`--print` only) |

### Plugins and Integrations

| Flag                       | Description                                                         |
| -------------------------- | ------------------------------------------------------------------- |
| `--plugin-dir <paths...>`  | Load plugins from directories for this session only; repeatable     |
| `--ide`                    | Connect to the IDE on startup if exactly one valid IDE is available |
| `--chrome` / `--no-chrome` | Enable or disable the Claude in Chrome integration                  |

### Debugging and Info

| Flag                     | Description                                                                  |
| ------------------------ | ---------------------------------------------------------------------------- |
| `-d`, `--debug [filter]` | Debug mode with optional category filtering — `"api,hooks"` or `"!1p,!file"` |
| `--debug-file <path>`    | Write debug logs to a path; implicitly enables debug mode                    |
| `--betas <betas...>`     | Beta headers to include in API requests (API-key users only)                 |
| `-h`, `--help`           | Display help                                                                 |
| `-v`, `--version`        | Output the version number                                                    |

## Slash Commands

Type `/` in a session to open the command menu. Your own skills appear there too (see [Custom Slash Commands](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#custom-slash-commands)).

### Session Management

| Command             | Description                                          |
| ------------------- | ---------------------------------------------------- |
| `/clear`            | Clear conversation history and free context          |
| `/exit`             | Exit the REPL                                        |
| `/fork`             | Fork the current conversation at this point          |
| `/rename <name>`    | Rename the current conversation                      |
| `/resume [session]` | Resume a previous conversation                       |
| `/rewind`           | Restore code and/or conversation to a previous point |

### Settings and Config

| Command             | Description                                               |
| ------------------- | --------------------------------------------------------- |
| `/config`           | Open the config panel                                     |
| `/extra-usage`      | Configure extra usage to keep working when limits are hit |
| `/fast`             | Toggle fast mode                                          |
| `/hooks`            | Manage hook configurations for tool events                |
| `/model`            | Set the model                                             |
| `/output-style`     | Set the output style directly or from a menu              |
| `/permissions`      | Manage allow and deny tool permission rules               |
| `/privacy-settings` | View and update privacy settings                          |
| `/sandbox`          | Configure sandbox settings                                |
| `/status`           | Version, model, account, API connectivity, tool statuses  |
| `/statusline`       | Set up the status line UI                                 |
| `/terminal-setup`   | Install the `Shift+Enter` binding for newlines            |
| `/theme`            | Change the theme                                          |
| `/vim`              | Toggle between Vim and normal editing modes               |
| `/keybindings`      | Customise keybindings                                     |

### Context and Memory

| Command                   | Description                                                   |
| ------------------------- | ------------------------------------------------------------- |
| `/compact [instructions]` | Clear history but keep a summary; optional focus instructions |
| `/context`                | Visualise context usage as a coloured grid                    |
| `/init`                   | Initialise a `CLAUDE.md` from the codebase                    |
| `/memory`                 | View and edit memory files, toggle auto memory                |
| `/dream`                  | Run auto dream consolidation                                  |

### Analysis and Debugging

| Command                | Description                                                |
| ---------------------- | ---------------------------------------------------------- |
| `/debug [description]` | Debug the current session by reading the session debug log |
| `/doctor`              | Diagnose and verify the installation and settings          |
| `/insights`            | Generate a report analysing your sessions                  |
| `/stats`               | Usage statistics and activity                              |
| `/usage`               | Plan usage limits                                          |

### Tools and Integration

| Command                   | Description                                                    |
| ------------------------- | -------------------------------------------------------------- |
| `/add-dir`                | Add a working directory                                        |
| `/agents`                 | Manage agent configurations                                    |
| `/btw`                    | Ask a quick side question without interrupting the main thread |
| `/chrome`                 | Claude in Chrome (beta) settings                               |
| `/copy`                   | Copy the last response to the clipboard as markdown            |
| `/desktop`                | Continue the session in Claude Desktop                         |
| `/export [filename]`      | Export the conversation to a file or clipboard                 |
| `/goal`                   | Set a session completion condition                             |
| `/help`                   | Show help and available commands                               |
| `/ide`                    | Manage IDE integrations and show status                        |
| `/loop`                   | Run a prompt or command on a recurring interval                |
| `/mcp`                    | Manage MCP servers                                             |
| `/mobile`                 | QR code to download the Claude mobile app                      |
| `/plan`                   | Enable plan mode or view the current session plan              |
| `/plugin`                 | Manage plugins                                                 |
| `/remote-control` (`/rc`) | Drive this session from the mobile app or claude.ai/code       |
| `/remote-env`             | Configure the default remote environment for teleport sessions |
| `/skills`                 | List available skills                                          |
| `/tasks`                  | List and manage background tasks                               |
| `/todos`                  | List current todo items                                        |
| `/workflows`              | Monitor running dynamic workflows                              |

### GitHub and Code Review

| Command               | Description                                              |
| --------------------- | -------------------------------------------------------- |
| `/install-github-app` | Set up Claude GitHub Actions for a repository            |
| `/install-slack-app`  | Install the Claude Slack app                             |
| `/pr-comments`        | Get comments from a GitHub pull request                  |
| `/review`             | Review a pull request                                    |
| `/security-review`    | Security review of pending changes on the current branch |

### Account

| Command              | Description                                         |
| -------------------- | --------------------------------------------------- |
| `/feedback`          | Submit feedback about Claude Code                   |
| `/login` / `/logout` | Sign in or out of your Anthropic account            |
| `/release-notes`     | View release notes                                  |
| `/stickers`          | Order Claude Code stickers                          |
| `/upgrade`           | Upgrade to Max for higher rate limits and more Opus |

### Special Prefixes

| Prefix                     | Description                                               |
| -------------------------- | --------------------------------------------------------- |
| `!command`                 | Run a bash command directly and add the output to context |
| `@path`                    | File path autocomplete and mention                        |
| `#text`                    | Quick-add a memory inline                                 |
| `/mcp__<server>__<prompt>` | Use an MCP server prompt                                  |

## Keyboard Shortcuts

### Input Modes

| Key | Action          |
| --- | --------------- |
| `!` | Bash mode       |
| `/` | Commands mode   |
| `@` | File paths mode |
| `&` | Background mode |

### Navigation and Control

| Key                             | Action                                                   |
| ------------------------------- | -------------------------------------------------------- |
| `Shift+Tab` / `Alt+M`           | Cycle permission modes; double-tap for auto-accept edits |
| `Ctrl+C`                        | Cancel current input or generation                       |
| `Ctrl+D`                        | Exit the session                                         |
| `Ctrl+L`                        | Clear the terminal screen                                |
| `Ctrl+R`                        | Reverse-search history                                   |
| `Ctrl+O`                        | Toggle verbose output                                    |
| `Ctrl+T`                        | Toggle the tasks view                                    |
| `Ctrl+B`                        | Background a running task                                |
| `Ctrl+G`                        | Edit in `$EDITOR`                                        |
| `Ctrl+V`                        | Paste an image from the clipboard                        |
| `Ctrl+Z`                        | Suspend                                                  |
| `Ctrl+S`                        | Stash the prompt                                         |
| `Ctrl+Shift+-`                  | Undo                                                     |
| `Shift+Enter` / `\` + `Enter`   | Insert a newline                                         |
| `Esc`                           | Interrupt Claude mid-action                              |
| `Esc Esc`                       | Clear input; on empty input, rewind or summarise         |
| `Option+P` / `Alt+P` / `Meta+P` | Switch model                                             |
| `Option+T` / `Alt+T`            | Toggle extended thinking                                 |

______________________________________________________________________

**Same section in Codex:** [Reference](https://locchh.github.io/handbook/ai/tool_tip/codex/reference/index.md) · **Previous:** [Keeping Up](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ecosystem/index.md) · **Back to:** [Overview](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md)
