# The Harness

Before the habits, the parts. Everything in Claude Code is one of three things: a file Claude reads, a process Claude spawns, or a script that fires on an event.

At a glance

- Project config lives in `.claude/`: `CLAUDE.md`, settings, rules, commands, skills, and agents.
- Seven extension points each solve a different problem and cost a different amount of context.
- Configuration has four scopes: managed, user, project, and local.
- Four feature pairs are easy to confuse. Picking wrong costs you context or money.
- Only four primitives compose: skills, slash commands, MCP servers, and subagents.

## What Lives in `.claude/`

```
.claude/
├── CLAUDE.md              # project instructions, loaded at startup
├── settings.json          # permissions, hooks, env vars, enabled plugins
├── settings.local.json    # personal, gitignored
├── rules/                 # modular instructions, optionally path-scoped
│   ├── code-style.md
│   └── security.md
├── commands/              # user-invoked slash commands (legacy of skills)
│   └── review.md
├── skills/                # model- and user-invocable capabilities
│   └── testing-patterns/
│       ├── SKILL.md
│       └── helpers.py
└── agents/                # subagent definitions
    └── reviewer.md
```

| Entry                     | What it holds                                                                                                                                                                                                                                              |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`CLAUDE.md`**           | Persistent project context: codebase, conventions, workflows. Loaded every session. See [CLAUDE.md](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/#claudemd).                                                                          |
| **`rules/`**              | `.md` files auto-loaded as project memory. Organise them by topic. Scope one to file paths with a `paths:` frontmatter field. Subdirectories are discovered too. See [Rules](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/#rules).    |
| **`settings.json`**       | Structured config: permission allow/ask/deny rules, hooks, environment variables, MCP config, enabled plugins.                                                                                                                                             |
| **`settings.local.json`** | Personal project settings, gitignored. Good for keys and experiments you don't want to commit.                                                                                                                                                             |
| **`commands/`**           | Custom slash commands, invoked with `/<name>`.                                                                                                                                                                                                             |
| **`skills/`**             | Model-invoked capabilities. Each is a folder with a `SKILL.md` plus optional scripts and resources. Unlike commands, Claude discovers and loads them from context. See [Skills](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#skills). |
| **`agents/`**             | Subagents: specialised instances with their own context window and persona. Defined in markdown with frontmatter. See [Subagents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#subagents).                                       |

## The Extension Points

Claude Code has seven extension mechanisms. Each solves a different problem. The first table shows *what each does and when to use it*. The second shows *what each costs you in context*.

| #   | Feature                                                    | What it does                                                               | When to use it                                                  | Example                                                                             |
| --- | ---------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | [CLAUDE.md](https://code.claude.com/docs/en/memory)        | Persistent context loaded every conversation                               | Project conventions, "always do X" rules                        | "Use pnpm, not npm. Run tests before committing."                                   |
| 2   | [Skills](https://code.claude.com/docs/en/skills)           | Instructions, knowledge, and workflows Claude can use                      | Reusable content, reference docs, repeatable tasks              | `/review` runs your code-review checklist; an API-docs skill with endpoint patterns |
| 3   | [Subagents](https://code.claude.com/docs/en/subagents)     | Isolated execution context that returns summarised results                 | Context isolation, parallel tasks, specialised workers          | A research task that reads many files but returns only key findings                 |
| 4   | [Agent teams](https://code.claude.com/docs/en/agent-teams) | Coordinate multiple independent Claude Code sessions                       | Parallel research, new features, competing debugging hypotheses | Spawn reviewers checking security, performance, and tests simultaneously            |
| 5   | [MCP](https://code.claude.com/docs/en/mcp)                 | Connect to external services                                               | External data or actions                                        | Query your database, post to Slack, control a browser                               |
| 6   | [Hooks](https://code.claude.com/docs/en/hooks-guide)       | Deterministic script that runs on events                                   | Predictable automation, no LLM involved                         | Run ESLint after every file edit                                                    |
| 7   | [Plugins](https://code.claude.com/docs/en/plugins)         | Bundle skills, hooks, subagents, and MCP servers into one installable unit | Reuse across repositories, or distribute via marketplace        | `/my-plugin:review` uses a namespaced skill from a plugin                           |

| #   | Feature     | Precedence                                   | When it loads                 | What loads                                 | Context cost                           |
| --- | ----------- | -------------------------------------------- | ----------------------------- | ------------------------------------------ | -------------------------------------- |
| 1   | CLAUDE.md   | Additive — all levels contribute             | Session start                 | Full content                               | Every request                          |
| 2   | Skills      | managed > user > project                     | Session start, then when used | Descriptions at start; full content on use | Low — descriptions only, every request |
| 3   | Subagents   | managed > CLI flag > project > user > plugin | When spawned                  | Fresh context with specified skills        | Isolated from the main session         |
| 4   | Agent teams | N/A                                          | When launched                 | Independent context per session            | Separate context per teammate          |
| 5   | MCP         | local > project > user                       | Session start                 | All tool definitions and schemas           | Every request                          |
| 6   | Hooks       | Merge — all hooks fire                       | On trigger                    | Nothing; runs externally                   | Zero, unless the hook returns context  |
| 7   | Plugins     | Namespaced, so no conflicts                  | Session start                 | All bundled components                     | Depends on what's bundled              |

Official page: [Features overview](https://code.claude.com/docs/en/features-overview). Codex: [The Extension Points](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/#the-extension-points).

## The Tools It Runs With

These are the built-in tools Claude calls. Tools marked "Yes" need your permission before they run. See [Permission Rules](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#permission-rules) to pre-approve or block them.

All built-in tools (18 rows)

| Tool                                         | Description                                                                                                                                                                                                                                             | Permission required |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| AskUserQuestion                              | Asks multiple-choice questions to gather requirements or clarify ambiguity                                                                                                                                                                              | No                  |
| Bash                                         | Executes shell commands in your environment                                                                                                                                                                                                             | Yes                 |
| TaskOutput                                   | Retrieves output from a background task (bash shell or subagent)                                                                                                                                                                                        | No                  |
| Edit                                         | Makes targeted edits to specific files                                                                                                                                                                                                                  | Yes                 |
| ExitPlanMode                                 | Prompts you to exit plan mode and start coding                                                                                                                                                                                                          | Yes                 |
| Glob                                         | Finds files by pattern matching                                                                                                                                                                                                                         | No                  |
| Grep                                         | Searches for patterns in file contents                                                                                                                                                                                                                  | No                  |
| KillShell                                    | Kills a running background bash shell by ID                                                                                                                                                                                                             | No                  |
| MCPSearch                                    | Searches for and loads MCP tools when tool search is enabled                                                                                                                                                                                            | No                  |
| NotebookEdit                                 | Modifies Jupyter notebook cells                                                                                                                                                                                                                         | Yes                 |
| Read                                         | Reads file contents                                                                                                                                                                                                                                     | No                  |
| Skill                                        | Executes a skill within the main conversation                                                                                                                                                                                                           | Yes                 |
| Task                                         | Runs a subagent for complex, multi-step tasks                                                                                                                                                                                                           | No                  |
| TaskCreate / TaskGet / TaskList / TaskUpdate | Create, read, list, and update items in the task list                                                                                                                                                                                                   | No                  |
| WebFetch                                     | Fetches content from a URL                                                                                                                                                                                                                              | Yes                 |
| WebSearch                                    | Performs web searches with domain filtering                                                                                                                                                                                                             | Yes                 |
| Write                                        | Creates or overwrites files                                                                                                                                                                                                                             | Yes                 |
| LSP                                          | Code intelligence via language servers — type errors and warnings after edits, plus jump-to-definition, find references, type info, symbol lists, implementations, call hierarchies. Requires a code-intelligence plugin and its language server binary | No                  |

Official page: [Tools available to Claude](https://code.claude.com/docs/en/settings#tools-available-to-claude)

## Where Configuration Lives

Claude Code uses a scope system. The scope decides where a configuration applies and who it's shared with.

| Scope   | Location                             | Who it affects                      | Shared with team?      |
| ------- | ------------------------------------ | ----------------------------------- | ---------------------- |
| Managed | System-level `managed-settings.json` | All users on the machine            | Yes — deployed by IT   |
| User    | `~/.claude/`                         | You, across all projects            | No                     |
| Project | `.claude/` in the repository         | All collaborators on the repository | Yes — committed to git |
| Local   | `.claude/*.local.*`                  | You, in this repository only        | No — gitignored        |

The same scopes apply across features:

| Feature     | User                      | Project                            | Local                          |
| ----------- | ------------------------- | ---------------------------------- | ------------------------------ |
| Settings    | `~/.claude/settings.json` | `.claude/settings.json`            | `.claude/settings.local.json`  |
| Subagents   | `~/.claude/agents/`       | `.claude/agents/`                  | —                              |
| Skills      | `~/.claude/skills/`       | `.claude/skills/`                  | —                              |
| MCP servers | `~/.claude.json`          | `.mcp.json`                        | `~/.claude.json` (per-project) |
| Plugins     | `~/.claude/settings.json` | `.claude/settings.json`            | `.claude/settings.local.json`  |
| CLAUDE.md   | `~/.claude/CLAUDE.md`     | `CLAUDE.md` or `.claude/CLAUDE.md` | `CLAUDE.local.md`              |

## Telling Similar Features Apart

Four pairs are easy to confuse. The difference matters, because picking wrong costs you context or money.

### Skill vs. Subagent

A skill is reusable *content* you can load into any context. A subagent is an isolated *worker* that runs apart from the main conversation.

| Aspect      | Skill                                          | Subagent                                                            |
| ----------- | ---------------------------------------------- | ------------------------------------------------------------------- |
| What it is  | Reusable instructions, knowledge, or workflows | Isolated worker with its own context                                |
| Key benefit | Share content across contexts                  | Context isolation — work happens separately, only a summary returns |
| Best for    | Reference material, invocable workflows        | Tasks that read many files, parallel work, specialised workers      |

Skills come in two flavours:

- **Reference skills** give Claude knowledge it uses throughout the session. Example: your API style guide.
- **Action skills** tell Claude to do something specific. Example: `/deploy` runs your deployment workflow.

Reach for a subagent when you need context isolation, or when the context window is filling up. The subagent may read dozens of files, but your main conversation only receives the summary.

The two combine:

- A subagent can preload specific skills via its `skills:` field.
- A skill can run in an isolated context with `context: fork`.

### CLAUDE.md vs. Skill

Both store instructions. They load differently.

| Aspect                | CLAUDE.md                    | Skill                                   |
| --------------------- | ---------------------------- | --------------------------------------- |
| Loads                 | Every session, automatically | On demand                               |
| Can include files     | Yes, with `@path` imports    | Yes, with `@path` imports               |
| Can trigger workflows | No                           | Yes, with `/<name>`                     |
| Best for              | "Always do X" rules          | Reference material, invocable workflows |

- **Put it in CLAUDE.md** if Claude should *always* know it: coding conventions, build commands, project structure, "never do X".
- **Put it in a skill** if it's reference material needed sometimes (API docs, style guides). Also use a skill for a workflow you trigger by name (deploy, review, release).

### Subagent vs. Agent Team

Both run work in parallel, but their architecture differs. Subagents run inside your session and report back. Teams are independent sessions that talk to each other.

| Aspect        | Subagent                                            | Agent team                                           |
| ------------- | --------------------------------------------------- | ---------------------------------------------------- |
| Context       | Own context window; results return to the caller    | Own context window; fully independent                |
| Communication | Reports back to the main agent only                 | Teammates message each other directly                |
| Coordination  | Main agent manages all work                         | Shared task list with self-coordination              |
| Best for      | Focused tasks where only the result matters         | Complex work requiring discussion and collaboration  |
| Token cost    | Lower — results summarised back to the main context | Higher — each teammate is a separate Claude instance |

- **Use a subagent** for a quick, focused worker: research a question, verify a claim, review a file.
- **Use a team** when teammates need to share findings, challenge each other, and coordinate on their own.

The switch point is concrete. Move to teams when you run parallel subagents and hit context limits, or when your subagents need to talk to each other. See [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/index.md).

### MCP vs. Skill

MCP connects Claude to external services. Skills extend what Claude *knows*, including how to use those services well.

| Aspect     | MCP                                                  | Skill                                                   |
| ---------- | ---------------------------------------------------- | ------------------------------------------------------- |
| What it is | Protocol for connecting to external services         | Knowledge, workflows, and reference material            |
| Provides   | Tools and data access                                | Knowledge, workflows, reference material                |
| Examples   | Slack integration, database queries, browser control | Code-review checklist, deploy workflow, API style guide |

Without MCP, Claude can't query your database or post to Slack. Without the skill, it can, but badly. An MCP server connects Claude to your database. A skill teaches it your data model, common query patterns, and which tables to use for what. See [MCP](https://locchh.github.io/handbook/ai/tool_tip/claude_code/integrations/#mcp).

### Combining Them

Each extension solves a different problem, so real setups mix them.

| Pattern            | How it works                                                            | Example                                                                             |
| ------------------ | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Skill + MCP        | MCP provides the connection; the skill teaches Claude to use it well    | MCP connects to your database; a skill documents schema and query patterns          |
| Skill + subagent   | A skill spawns subagents for parallel work                              | `/review` kicks off security, performance, and style subagents in isolated contexts |
| CLAUDE.md + skills | CLAUDE.md holds always-on rules; skills hold reference loaded on demand | CLAUDE.md says "follow our API conventions"; a skill holds the full style guide     |
| Hook + MCP         | A hook triggers external actions through MCP                            | A post-edit hook posts to Slack when Claude modifies critical files                 |

Four primitives

There are really only four composability primitives: skills, slash commands, MCP servers, and subagents. Knowing how they fit together is most of what separates casual use from fluent use.

______________________________________________________________________

**Same habit in Codex:** [The Harness](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/index.md) · **Previous:** [Overview](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md) · **Next:** [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/index.md)
