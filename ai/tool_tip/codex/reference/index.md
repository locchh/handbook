# Reference

Lookup tables for daily Codex use: where to follow the project, small conveniences, install commands, CLI commands, flags, slash commands, shortcuts, and environment variables.

At a glance

- [openai/codex](https://github.com/openai/codex) is the primary open-source home. The docs ship `llms.txt` and `.md` twins for agents.
- Install with the script, `npm`, or Homebrew, then run `codex` and sign in.
- `codex exec` flags control non-interactive runs. See [`codex exec`](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#codex-exec-loops-in-ci) for how to use them.
- Slash commands cover everything in a session. Shortcuts cover the composer.

## Keeping Up

- **Open source:** the [openai/codex](https://github.com/openai/codex) repo is the primary home. It holds the CLI, SDK sources, app-server, hook schemas, and the auto-review policy. Other repos:

  - skills: [openai/skills](https://github.com/openai/skills),
  - plugins: [openai/plugins](https://github.com/openai/plugins),
  - the security CLI: [openai/codex-security](https://github.com/openai/codex-security),
  - the cloud base image: [openai/codex-universal](https://github.com/openai/codex-universal).

  The IDE extension and Codex cloud are not open source. Issues go to `openai/codex/issues`; discussions to `openai/codex/discussions`.

- **Docs as data:** the docs are built to be read by the agent itself. They offer:

  - `llms.txt` at [learn.chatgpt.com/llms.txt](https://learn.chatgpt.com/llms.txt),
  - a `.md` twin for every page,
  - a condensed machine-oriented [codex-manual.md](https://learn.chatgpt.com/docs/codex-manual.md).

- **Release tracking:** check the official [ChatGPT & Codex changelog](https://learn.chatgpt.com/docs/changelog), [CLI releases](https://github.com/openai/codex/releases), and [Security releases](https://github.com/openai/codex-security/releases). Feature maturity and availability can differ across surfaces.

- **Migration is two-way:** `/import` pulls a Claude Code or Cursor setup in ([Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md)). Skills, `AGENTS.md`, and the hook event schema are shared or compatible standards. So most of what you build here travels back out.

**In this handbook:** [Claude Code](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md), [AI Tools](https://locchh.github.io/handbook/ai/tool_tip/tools/index.md), [The LLM Landscape](https://locchh.github.io/handbook/ai/basics/landscape/index.md).

## Everyday Ergonomics

| Area                  | What you can do                                                                                                                                                                                                                                                                                                                                 |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Composer**          | `@` for file search. `!` prefix for shell commands. `Ctrl+G` opens `$VISUAL`/`$EDITOR` for long prompts. `/vim` toggles Vim mode (`tui.vim_mode_default = true` to persist). `Ctrl+V`-style image paste. `Up`/`Down` restores draft history. `Ctrl+R` searches prompt history                                                                   |
| **While it works**    | `Enter` injects instructions into the running turn. `Tab` queues the next prompt or slash command. `/ps` shows background terminals with recent output. `/stop` halts them                                                                                                                                                                      |
| **Output**            | `Ctrl+O` / `/copy` copies the latest completed response. `/raw` (or `Alt+R`) toggles raw scrollback for cleaner terminal selection. `/theme` picks a syntax theme (drop custom `.tmTheme` files in `$CODEX_HOME/themes`)                                                                                                                        |
| **Chrome**            | `/statusline` picks and orders footer items: model, context stats, rate limits, git branch, token counters, session id, Codex version (persisted to `tui.status_line`). `/title` does the same for the terminal window title. `/keymap` remaps TUI shortcuts into `tui.keymap`. `/pets` adds an ambient terminal pet, because of course it does |
| **Shell completions** | `codex completion zsh` (bash/fish/PowerShell too). Put `eval "$(codex completion zsh)"` in your rc file                                                                                                                                                                                                                                         |
| **Health**            | `codex doctor` generates a diagnostic report. `codex update` self-updates. `/feedback` ships logs to the maintainers. `/experimental` toggles preview features like the network proxy and prevent-sleep                                                                                                                                         |
| **Desktop app hop**   | `/app` moves the current session into the ChatGPT desktop app. `codex app` launches it from the terminal                                                                                                                                                                                                                                        |

## Install

macOS / Linux

```
curl -fsSL https://chatgpt.com/codex/install.sh | sh
```

Windows

```
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

npm

```
npm install -g @openai/codex
```

Homebrew

```
brew install --cask codex
```

Then:

1. Run `codex` in a project directory.
1. Sign in with ChatGPT, or use an API key / access token via `codex login`.

`codex login status` exits 0 when credentials exist. This is handy in scripts.

## CLI Commands

| Command                                                         | Description                                                                                                                |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `codex`                                                         | Interactive TUI in the current directory                                                                                   |
| `codex exec "..."` / `codex e`                                  | Non-interactive run; see [`codex exec`](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#codex-exec-loops-in-ci) |
| `codex exec resume [--last\|<id>]`                              | Continue a non-interactive session                                                                                         |
| `codex resume [--last] [--all]`                                 | Resume an interactive session                                                                                              |
| `codex fork [--last]`                                           | Fork a saved session into a new chat                                                                                       |
| `codex archive <session>` / `codex unarchive <session>`         | Hide/restore a session without deleting the transcript                                                                     |
| `codex delete <session> [--force]`                              | Permanently delete a session                                                                                               |
| `codex apply`                                                   | Apply the latest diff from a cloud chat to the local repo                                                                  |
| `codex review [--uncommitted\|--base <branch>\|--commit <sha>]` | Non-interactive code review                                                                                                |
| `codex cloud` / `codex cloud exec` / `codex cloud list`         | Browse, submit, and list cloud chats                                                                                       |
| `codex mcp add\|list\|get\|remove\|login\|logout`               | Manage MCP servers                                                                                                         |
| `codex mcp-server`                                              | Removed; migrate integrations to app-server or an SDK                                                                      |
| `codex app-server [--listen ws://IP:PORT]`                      | Run the app-server protocol for embedding                                                                                  |
| `codex plugin add\|list\|remove`                                | Manage plugins                                                                                                             |
| `codex plugin marketplace add\|list\|upgrade\|remove`           | Manage marketplace sources                                                                                                 |
| `codex sandbox macos\|linux\|windows -- <cmd>`                  | Run a command under Codex's sandbox policies                                                                               |
| `codex execpolicy check --rules <file> -- <cmd>`                | Test rules files against a command                                                                                         |
| `codex features enable\|disable <flag>`                         | Persist feature flags                                                                                                      |
| `codex completion <shell>`                                      | Generate shell completions                                                                                                 |
| `codex doctor`                                                  | Diagnostic report                                                                                                          |
| `codex login` / `codex logout`                                  | Authentication                                                                                                             |
| `codex remote-control [start\|stop\|pair]`                      | Remote-control daemon for the mobile app                                                                                   |
| `codex app`                                                     | Open the ChatGPT desktop app                                                                                               |
| `codex update`                                                  | Self-update                                                                                                                |

## Key Flags

| Flag                                                    | Description                                                                |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| `-m`, `--model <model>`                                 | Model for this run                                                         |
| `--sandbox <mode>`                                      | `read-only`, `workspace-write`, `danger-full-access`                       |
| `-a`, `--ask-for-approval <policy>`                     | `on-request` or `never`; `untrusted` is retired                            |
| `--approve-for-me`                                      | Workspace-write sandbox with automatic approval review                     |
| `--dangerously-bypass-approvals-and-sandbox` / `--yolo` | No sandbox, no approvals                                                   |
| `-C`, `--cd <dir>`                                      | Run as if launched from `<dir>`                                            |
| `--profile <name>`                                      | Load `~/.codex/<name>.config.toml`                                         |
| `-c key=value`, `--config`                              | One-off config override                                                    |
| `--enable <feature>`                                    | Enable a feature flag for this run (repeatable)                            |
| `--add-dir <dir>`                                       | Extra writable directory; prefer over full access                          |
| `--search`                                              | Live web search instead of cached                                          |
| `--image <path>`                                        | Attach an image to the first prompt                                        |
| `--oss`                                                 | Use a local open-weight model provider                                     |
| `--remote ws://host:port`                               | Attach the TUI to a remote app-server (`--remote-auth-token-env` for auth) |
| `--dangerously-bypass-hook-trust`                       | Run enabled hooks without persisted trust (one invocation)                 |
| `codex exec --json`                                     | JSONL event stream on stdout                                               |
| `codex exec --output-schema <file>`                     | Constrain the final message to a JSON Schema                               |
| `codex exec -o <file>`, `--output-last-message`         | Write the final message to a file                                          |
| `codex exec --ephemeral`                                | Don't persist session files                                                |
| `codex exec --ignore-user-config` / `--ignore-rules`    | Isolate automation from local setup                                        |
| `codex exec --skip-git-repo-check`                      | Allow running outside a git repository                                     |
| `codex exec --full-auto`                                | Removed; use `--sandbox workspace-write` or `--approve-for-me`             |

## Slash Commands

| Command                                                   | Purpose                                                        |
| --------------------------------------------------------- | -------------------------------------------------------------- |
| `/permissions`                                            | Change the approval/sandbox preset or named profile            |
| `/model`                                                  | Switch model and reasoning effort                              |
| `/fast`                                                   | Toggle the Fast service tier                                   |
| `/personality`                                            | Communication style: `friendly`, `pragmatic`, `none`           |
| `/plan`                                                   | Switch to plan mode, optional inline prompt                    |
| `/goal`                                                   | Set / view / `edit` / `pause` / `resume` / `clear` a task goal |
| `/review`                                                 | Review the working tree, a base-branch diff, or a commit       |
| `/diff`                                                   | Git diff including untracked files                             |
| `/status`                                                 | Model, approval policy, writable roots, token usage            |
| `/usage`                                                  | Account token activity (`daily`, `weekly`, `cumulative`)       |
| `/compact`                                                | Summarize the chat to free context                             |
| `/new` / `/clear`                                         | New chat (the latter also clears the terminal)                 |
| `/rename`                                                 | Name the current chat                                          |
| `/resume` / `/fork`                                       | Reopen or branch a saved chat                                  |
| `/archive` / `/delete`                                    | Archive or permanently delete the current session              |
| `/side`, `/btw`                                           | Ephemeral side chat                                            |
| `/agent`, `/subagents`                                    | Switch between agent threads                                   |
| `/approve`                                                | Retry one auto-review denial                                   |
| `/memories`                                               | Per-chat memory use and generation                             |
| `/skills`                                                 | Browse and apply skills                                        |
| `/plugins`                                                | Plugin browser                                                 |
| `/hooks`                                                  | Inspect, trust, and disable lifecycle hooks                    |
| `/mcp`                                                    | List MCP servers and tools (`verbose` for diagnostics)         |
| `/apps`                                                   | Browse connector apps, insert as `$app-slug`                   |
| `/mention`                                                | Attach a file to the chat                                      |
| `/ide`                                                    | Pull IDE context (open files, selection) into the prompt       |
| `/init`                                                   | Generate an `AGENTS.md` scaffold                               |
| `/import`                                                 | Import Claude Code or Cursor setup, projects, chats            |
| `/ps` / `/stop`                                           | Show / stop background terminals                               |
| `/copy`                                                   | Copy the latest completed response                             |
| `/raw`                                                    | Toggle raw scrollback                                          |
| `/statusline` / `/title` / `/theme` / `/keymap` / `/pets` | TUI chrome                                                     |
| `/vim`                                                    | Toggle Vim composer mode                                       |
| `/experimental`                                           | Toggle experimental features                                   |
| `/debug-config`                                           | Config layer and policy diagnostics                            |
| `/feedback`                                               | Send logs to the maintainers                                   |
| `/app`                                                    | Continue this session in the desktop app                       |
| `/logout`                                                 | Sign out                                                       |
| `/quit`, `/exit`                                          | Exit the CLI                                                   |

Windows-only commands

- `/setup-default-sandbox`: elevated sandbox setup.
- `/sandbox-add-read-dir <path>`: grant sandbox read access to a directory.

## Interactive Shortcuts

| Key                        | Action                                                      |
| -------------------------- | ----------------------------------------------------------- |
| `@`                        | Search workspace files, insert the path                     |
| `!<cmd>`                   | Run a shell command under current sandbox/approval settings |
| `Enter` (while working)    | Inject instructions into the current turn                   |
| `Tab` (while working)      | Queue a follow-up for the next turn                         |
| `Esc Esc` (empty composer) | Edit the previous message and fork the chat                 |
| `Ctrl+O`                   | Copy the latest completed output                            |
| `Ctrl+R`                   | Search prompt history                                       |
| `Ctrl+G`                   | Open the prompt in `$VISUAL` / `$EDITOR`                    |
| `Ctrl+L`                   | Clear the terminal view (keeps the chat)                    |
| `Alt+R`                    | Toggle raw scrollback                                       |
| `Ctrl+C` / `/exit`         | Close the session                                           |

## Environment Variables

| Variable            | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `CODEX_HOME`        | Relocate the whole config/state home (default `~/.codex`) |
| `CODEX_API_KEY`     | Per-invocation API key, `codex exec` only                 |
| `VISUAL` / `EDITOR` | Editor for `Ctrl+G` prompt editing                        |

______________________________________________________________________

**Same page in Claude Code:** [Reference](https://locchh.github.io/handbook/ai/tool_tip/claude_code/reference/index.md) · **Previous:** [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/codex/sharp_edges/index.md) · **Back to:** [Overview](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md)
