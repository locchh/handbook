# The Harness

The harness is everything around the model: the surfaces you work in, where configuration lives, which setting wins, and how you extend the agent. Learn it once and the habit pages read easily.

At a glance

- Codex is one agent behind several fronts. The CLI, IDE extension, and desktop app share one local configuration.
- User scope lives in `~/.codex/` (`CODEX_HOME`). Project scope lives in `<repo>/.codex/` and loads only for trusted projects.
- Skills live under `.agents/skills/`, not `.codex/`.
- CLI flags win over project config, then profiles, user config, system config, and built-in defaults.
- Adopt extensions in order: `AGENTS.md`, then a plugin or skill, then MCP, then subagents.

## Surfaces, One Configuration

Codex is one agent behind several fronts:

- the **CLI** (`codex` in a terminal),
- the **IDE extension**,
- **Codex in the ChatGPT desktop app**,
- **Codex cloud** (isolated containers),
- integrations: GitHub, Slack, Linear, the phone.

The CLI, IDE extension, and desktop app share the same local configuration. Configure an MCP server once and every local surface sees it.

These pages center on the CLI. They note where a feature lives elsewhere:

- Worktrees and local environments are desktop-app-only.
- Plugins don't reach the IDE extension.

## What Lives in `~/.codex/` and `.codex/`

```
~/.codex/                     # CODEX_HOME — user scope
├── config.toml               # settings: model, sandbox, approvals, MCP, features
├── AGENTS.md                 # global instructions (AGENTS.override.md wins if present)
├── rules/
│   └── default.rules         # execpolicy command rules (Starlark)
├── hooks.json                # lifecycle hooks (or inline [hooks] in config.toml)
├── agents/
│   └── reviewer.toml         # custom agent definitions
├── memories/                 # generated memory files (when enabled)
├── sessions/                 # transcripts, including auto-review sessions
├── worktrees/                # desktop-app managed worktrees
├── themes/                   # custom .tmTheme syntax themes
└── <name>.config.toml        # profiles, selected with --profile <name>

~/.agents/skills/             # user-scope skills (note: .agents, not .codex)

<repo>/.codex/                # project scope — loads only when the project is trusted
├── config.toml
├── rules/
├── hooks.json
└── agents/

<repo>/.agents/skills/        # repo skills, checked in for the team
<repo>/AGENTS.md              # project instructions, per directory
```

Point Codex at a different home

Set `CODEX_HOME` to use a different home entirely. This is useful for a project-specific automation profile:

```
CODEX_HOME=$(pwd)/.codex codex exec "..."
```

## Configuration Precedence

Codex resolves every setting in this order, highest first:

1. CLI flags and `-c`/`--config` one-off overrides (`codex -c log_dir=./.codex-log`)
1. Project `.codex/config.toml` files, root down to cwd. The closest wins. Trusted projects only.
1. Profile file selected with `--profile <name>` (`~/.codex/<name>.config.toml`)
1. User config `~/.codex/config.toml`
1. System config `/etc/codex/config.toml`
1. Built-in defaults

Things to know about the layers:

- Untrusted projects skip *all* project-scoped layers: config, hooks, and rules. User and system layers still load.
- On managed machines, admins can enforce constraints via `requirements.toml`. For example, they can disallow `approval_policy = "never"`.
- To debug a precedence question, run `/debug-config`. It prints the layer order and policy sources.

A starter `config.toml`:

```
model = "gpt-6.1-sol"             # choose a model available to your account
model_reasoning_effort = "high"
approval_policy = "on-request"
sandbox_mode = "workspace-write"
personality = "pragmatic"          # or "friendly" or "none"
web_search = "cached"              # cached | indexed | live | disabled

[features]
memories = true                    # experimental, off by default
```

Feature flags live under `[features]`: `hooks`, `goals`, `multi_agent`, `fast_mode`, `memories`, `shell_snapshot`, `unified_exec`, and more.

- Flip one for a single run with `codex --enable <feature>`.
- Persist it with `codex features enable <feature>`.

## The Extension Points

| Extension                                                                                   | What it does                                                         | Where it lives                                                 | Loads                                                 |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------- |
| **[AGENTS.md](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#agentsmd)**      | Persistent instructions, layered global → project → subdirectory     | `~/.codex/`, repo root, nested dirs                            | Every session, merged root-down, ~32 KiB cap          |
| **[Skills](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#skills)**            | Reusable workflows and expertise, open standard                      | `.agents/skills/`, `~/.agents/skills/`, `/etc/codex/skills`    | Names + descriptions up front; full `SKILL.md` on use |
| **[Plugins](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#plugins)**          | Installable bundles: skills + connectors + MCP servers + hooks       | Universal directory shared with ChatGPT; `/plugins` browser    | Bundled parts on new sessions after install           |
| **[Subagents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#subagents)** | Parallel isolated workers; custom agents with own model/sandbox      | Built-in + `~/.codex/agents/*.toml`, `.codex/agents/*.toml`    | When spawned                                          |
| **[MCP](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#mcp)**            | External tools and context                                           | `[mcp_servers]` in `config.toml`, shared across local surfaces | Session start                                         |
| **[Hooks](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#hooks)**               | Deterministic scripts on lifecycle events                            | `hooks.json` or `[hooks]` next to any config layer             | On trigger, after trust review                        |
| **[Rules](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#rules)**               | Enforced allow/prompt/forbid policy for commands outside the sandbox | `rules/*.rules` next to any config layer                       | Session start                                         |

The docs recommend an adoption order. It is worth keeping:

1. **`AGENTS.md` first.** Add linters and pre-commit hooks to enforce what it says.
1. **Then a plugin**, if one already covers the workflow. Otherwise write a skill and package it later.
1. **Then MCP**, when work needs external systems.
1. **Then subagents**, when you're ready to delegate noisy work.

______________________________________________________________________

**Same page in Claude Code:** [The Harness](https://locchh.github.io/handbook/ai/tool_tip/claude_code/harness/index.md) · **Previous:** [Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md) · **Next:** [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/codex/context/index.md)
