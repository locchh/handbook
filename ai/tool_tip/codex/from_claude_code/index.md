# Coming from Claude Code

This is the fastest way into Codex if you already know Claude Code. Most concepts are the same with different names. A few places break the mapping, and those matter most.

At a glance

- `CLAUDE.md` becomes `AGENTS.md`, `~/.claude/` becomes `~/.codex/`, JSON settings become TOML.
- Skills, plugins, MCP, hooks, and `/goal` map almost one to one.
- Rules do **not** map: Codex rules enforce which commands run.
- Permissions do **not** map: Codex has two dials instead of one.
- Codex has no code rewind. Git is the only undo for files.
- `/import` converts a Claude Code (or Cursor) setup for you.

## Concept Map

Rows marked **No** are where the mapping genuinely breaks.

| Claude Code                       | Codex                                                   | Same thing?                                                                                                                       | More                                                                                                                             |
| --------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `CLAUDE.md`                       | `AGENTS.md`                                             | Yes. Codex reads the open [AGENTS.md](https://agents.md) format natively                                                          | [AGENTS.md](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#agentsmd)                                               |
| `~/.claude/`                      | `~/.codex/` (`CODEX_HOME`)                              | Yes                                                                                                                               | [The Harness](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/#what-lives-in-codex-and-codex)                        |
| `settings.json`                   | `config.toml`                                           | Yes. JSON vs. TOML                                                                                                                | [Configuration Precedence](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/#configuration-precedence)                |
| `.claude/rules/*.md`              | `.codex/rules/*.rules`                                  | **No.** Claude Code rules are markdown *guidance*. Codex rules are Starlark *enforcement* of what commands may run                | [Rules](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#rules)                                                        |
| `.claude/skills/`                 | `.agents/skills/`                                       | Yes. Both implement the [Agent Skills](https://agentskills.io) open standard                                                      | [Skills](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#skills)                                                     |
| `/skill-name`                     | `$skill-name`                                           | Yes. Only the mention syntax differs                                                                                              | [Skills](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#skills)                                                     |
| Subagents (`.claude/agents/*.md`) | Custom agents (`.codex/agents/*.toml`)                  | Yes. Markdown-with-frontmatter vs. TOML                                                                                           | [Subagents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#subagents)                                          |
| Hooks in `settings.json`          | `hooks.json` / `[hooks]` in `config.toml`               | Yes. Near-identical event schema. Codex even sets `CLAUDE_PLUGIN_ROOT` for plugin-hook compatibility                              | [Hooks](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#hooks)                                                        |
| `.mcp.json` / `claude mcp add`    | `[mcp_servers]` / `codex mcp add`                       | Yes                                                                                                                               | [MCP](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#mcp)                                                     |
| `.claude-plugin/plugin.json`      | `.codex-plugin/plugin.json`                             | Yes                                                                                                                               | [Plugins](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#plugins)                                                   |
| Permission modes (one dial)       | `sandbox_mode` × `approval_policy` (two dials)          | **No.** Codex separates *what's technically possible* from *when to ask*                                                          | [Two Dials, Not One](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one)                         |
| Auto mode (classifier model)      | Auto-review (reviewer agent)                            | Similar idea, different placement                                                                                                 | [Auto-Review](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#auto-review)                                            |
| Auto memory (on by default)       | Memories (off by default)                               | Same idea, opposite default                                                                                                       | [Memories](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#memories)                                                |
| `/goal`                           | `/goal`                                                 | Yes                                                                                                                               | [Goal Mode](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#goal-mode)                                                |
| `claude -p`                       | `codex exec`                                            | Yes                                                                                                                               | [`codex exec`](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#codex-exec-loops-in-ci)                                |
| `--dangerously-skip-permissions`  | `--dangerously-bypass-approvals-and-sandbox` (`--yolo`) | Yes                                                                                                                               | [Sharp edges](https://locchh.github.io/handbook/ai/tool_tip/codex/sharp_edges/#use-yolo-only-in-containers-you-can-burn)         |
| `claude --worktree`               | Worktree chats (desktop app only)                       | Partially. Codex worktrees live in the ChatGPT desktop app, not the CLI                                                           | [Worktrees](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#worktrees)                                          |
| Agent teams                       | Subagents + SDK orchestration                           | Different workflow. For custom coordination, use SDKs or app-server                                                               | [SDKs and App Server](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#programmatic-control-sdks-and-app-server) |
| Checkpoints + `/rewind`           | —                                                       | **No.** Codex has no code rewind. `Esc Esc` edits a previous message and forks the *conversation*. Git is the only undo for files | [Git Is the Safety Net](https://locchh.github.io/handbook/ai/tool_tip/codex/sharp_edges/#git-is-the-safety-net)                  |

## Importing With `/import`

Codex will do the migration for you.

1. Run `/import`.
1. Choose **Claude Code** (or **Cursor**).
1. Codex converts your setup:
   - `CLAUDE.md` → `AGENTS.md`
   - `settings.json` → `config.toml`
   - slash commands → skills
   - plus MCP config, hooks, subagents, project memories, and up to 50 chats from the last 30 days.

Importing doesn't change the original setup. [Docs](https://learn.chatgpt.com/docs/import)

______________________________________________________________________

**Same page in Claude Code:** [Overview](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md) · **Previous:** [Overview](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md) · **Next:** [The Harness](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/index.md)
