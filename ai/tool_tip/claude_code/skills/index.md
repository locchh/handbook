# 4. Work With a Spec: Skills and Plugins

Repeatable work deserves a durable artifact that the agent can load again. This page covers the three grades Claude Code gives you, and when each one earns its place.

At a glance

- Not every change earns a spec. But repeatable work earns *some* durable artifact.
- A **skill** is for a workflow you repeat. A **plugin** is for one you share. A **specification** is for work whose requirements are the hard part.
- Skills are lazy-loaded. Only their descriptions cost context until they are used.
- Custom slash commands have merged into skills. Old `.claude/commands/` files keep working.
- Start standalone in `.claude/` while you iterate. Convert to a plugin when you are ready to share.

| Grade         | Use it for                                | Section                                             |
| ------------- | ----------------------------------------- | --------------------------------------------------- |
| Skill         | A workflow you repeat                     | [Skills](#skills)                                   |
| Plugin        | A workflow you share                      | [Plugins](#plugins)                                 |
| Specification | Work whose requirements are the hard part | [Spec-Driven Development](#spec-driven-development) |

## Skills

A skill is a folder with a `SKILL.md` file inside. It lives at one of two scopes:

- **Project scope:** `.claude/skills/`
- **User scope:** `~/.claude/skills/`

There are two ways to run a skill:

- Invoke it directly with `/skill-name`.
- Let Claude load it when the skill's description matches what you are doing.

Skills are lazy-loaded. Until a skill is used, only its description costs context.

Skills follow the [Agent Skills](https://agentskills.io) open standard, so they work across multiple AI tools.

How to write one

Pair with Claude on the task first. When the session ends, ask Claude to create a skill from what just happened.

Don't hand-author the file structure. Describe what you want and let Claude manage it.

The [`skill-creator`](https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md) skill now also helps you write evals, run benchmarks, and keep skills working as models change. [Blog](https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills)

Codex has the same idea: [Skills in Codex](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#skills).

### File Structure

```
my-skill/
├── SKILL.md           # Main instructions (required)
├── reference.md       # Detailed docs — loaded only when needed
├── examples/
│   └── sample.md      # Example output
└── scripts/
    └── helper.sh      # Script Claude can execute
```

Keep `SKILL.md` under 500 lines. Move detailed reference material into separate files.

### Where Skills Live

| Location   | Path                                     | Scope                            |
| ---------- | ---------------------------------------- | -------------------------------- |
| Enterprise | Managed settings                         | All users in your organisation   |
| Personal   | `~/.claude/skills/<skill-name>/SKILL.md` | All your projects                |
| Project    | `.claude/skills/<skill-name>/SKILL.md`   | This project only                |
| Plugin     | `<plugin>/skills/<skill-name>/SKILL.md`  | Wherever the plugin is installed |

Plugin skills use a `plugin-name:skill-name` namespace. So they never collide with skills at the other levels.

### Frontmatter

The frontmatter is the YAML block at the top of `SKILL.md`. It sets the skill's name, who can run it, and what it may do.

```
---
name: my-skill                    # Becomes the /slash-command
description: What this skill does # Claude uses this to decide when to load it
argument-hint: "[issue-number]"   # Shown in autocomplete
disable-model-invocation: true    # Only you can invoke it
user-invocable: false             # Only Claude can invoke it
allowed-tools: Read, Grep, Glob   # Tools allowed without per-use approval
context: fork                     # Run in an isolated subagent context
agent: Explore                    # Subagent type when context: fork
---
```

| Field                      | Default           | Description                                |
| -------------------------- | ----------------- | ------------------------------------------ |
| `name`                     | Directory name    | Lowercase, hyphens, max 64 characters      |
| `description`              | First paragraph   | Helps Claude decide when to auto-load      |
| `disable-model-invocation` | `false`           | Prevent Claude triggering it automatically |
| `user-invocable`           | `true`            | Set `false` to hide it from the `/` menu   |
| `allowed-tools`            | —                 | Comma-separated tool names                 |
| `context`                  | —                 | `fork` to run in a subagent                |
| `agent`                    | `general-purpose` | `Explore`, `Plan`, or a custom agent name  |

### Invocation Control

Two frontmatter fields decide who can start a skill. They also change how much of it sits in context.

| Frontmatter                      | You invoke | Claude invokes | Context loaded                               |
| -------------------------------- | ---------- | -------------- | -------------------------------------------- |
| (default)                        | Yes        | Yes            | Description always; full skill on invocation |
| `disable-model-invocation: true` | Yes        | No             | Not in context                               |
| `user-invocable: false`          | No         | Yes            | Description always; full skill on invocation |

### Arguments

Skills support string substitution for dynamic values.

| Variable               | Description                                                                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `$ARGUMENTS`           | All arguments passed at invocation. If it isn't present in the content, arguments are appended as `ARGUMENTS: <value>` |
| `$ARGUMENTS[N]`        | A specific argument by 0-based index — `$ARGUMENTS[0]` is the first                                                    |
| `$N`                   | Shorthand for `$ARGUMENTS[N]` — `$0`, `$1`, and so on                                                                  |
| `${CLAUDE_SESSION_ID}` | The current session ID. Useful for logging, session-specific files, or correlating output with sessions                |

All arguments

```
---
name: fix-issue
disable-model-invocation: true
---
Fix GitHub issue $ARGUMENTS following our coding standards.
```

Positional arguments

```
---
name: migrate-component
---
Migrate the $0 component from $1 to $2.
```

Session ID

```
---
name: session-logger
---

Log the following to logs/${CLAUDE_SESSION_ID}.log:
$ARGUMENTS
```

### Dynamic Context Injection

Use `` !`command` `` to run a shell command before the skill is sent to Claude. The command's output replaces the placeholder.

```
---
name: pr-summary
context: fork
agent: Explore
allowed-tools: Bash(gh *)
---

- PR diff: !`gh pr diff`
- PR comments: !`gh pr view --comments`

Summarize this pull request.
```

### Running a Skill in a Subagent

A subagent is a helper with its own fresh context window (see [Subagents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#subagents)). Skills and subagents connect in two directions:

| Approach                        | System prompt                          | Task                        | Also loads                   |
| ------------------------------- | -------------------------------------- | --------------------------- | ---------------------------- |
| Skill with `context: fork`      | From the agent type (Explore, Plan, …) | `SKILL.md` content          | CLAUDE.md                    |
| Subagent with a `skills:` field | The subagent's markdown body           | Claude's delegation message | Preloaded skills + CLAUDE.md |

Adding `context: fork` isolates a skill from your conversation history. The skill content becomes the subagent's prompt.

```
---
name: deep-research
context: fork
agent: Explore
---

Research $ARGUMENTS thoroughly:
1. Find relevant files using Glob and Grep
2. Read and analyze the code
3. Summarize findings with file references
```

### Restricting Skill Access

By default, Claude can invoke any skill that lacks `disable-model-invocation: true`. A skill that defines `allowed-tools` grants those tools without per-use approval while the skill is active.

You have three levers:

1. **Disable all skills.** Deny the `Skill` tool in `/permissions`:

   ```
   # Add to deny rules:
   Skill
   ```

1. **Allow or deny specific skills** with permission rules:

   ```
   # Allow only specific skills
   Skill(commit)
   Skill(review-pr *)

   # Deny specific skills
   Skill(deploy *)
   ```

1. **Hide individual skills.** Put `disable-model-invocation: true` in their frontmatter. This removes the skill from Claude's context entirely.

More on rules: [Permission Rules](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#permission-rules).

## Custom Slash Commands

Custom slash commands have merged into skills. These two files both create `/review` and behave the same way:

- a command at `.claude/commands/review.md`
- a skill at `.claude/skills/review/SKILL.md`

Existing `.claude/commands/` files keep working and support the same frontmatter.

Skills are the recommended form. They add three things:

- a directory for supporting files
- frontmatter to control who invokes them
- automatic loading when relevant

Your own skills show up in the `/` menu alongside the built-ins. A project skill named `generate-tests` becomes `/generate-tests`, with no registration step.

When to build one

Build a command for anything you type more than a few times a week. People who have a `/commit-push-pr` command run it dozens of times a day.

## Plugins

Plugins extend Claude Code with skills, agents, hooks, and MCP servers. They package these for sharing across projects and teams. Run `/plugin` to browse and install from marketplaces.

| Approach                                  | Skill names        | Best for                                                 |
| ----------------------------------------- | ------------------ | -------------------------------------------------------- |
| **Standalone** (`.claude/` directory)     | `/hello`           | Personal workflows, single project, quick experiments    |
| **Plugin** (`.claude-plugin/plugin.json`) | `/my-plugin:hello` | Sharing with a team, distributing, reuse across projects |

Start standalone while you iterate. Convert when you're ready to share.

Codex has plugins too: [Plugins in Codex](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#plugins).

### Plugin Structure

```
my-plugin/
├── .claude-plugin/
│   └── plugin.json       # manifest (name, description, version)
├── skills/               # agent skills (SKILL.md files)
├── agents/               # custom agent definitions
├── commands/             # slash commands (Markdown files)
├── hooks/
│   └── hooks.json        # event hooks
├── .mcp.json             # MCP server configs
├── .lsp.json             # LSP server configs
└── settings.json         # default settings when the plugin is enabled
```

The common mistake

Only `plugin.json` goes inside `.claude-plugin/`. Every other directory (`skills/`, `agents/`, `hooks/`) must sit at the plugin root.

### Creating One

1. **Create the manifest** at `my-plugin/.claude-plugin/plugin.json`:

   ```
   {
     "name": "my-plugin",
     "description": "My custom plugin",
     "version": "1.0.0",
     "author": { "name": "Your Name" }
   }
   ```

   The `name` field becomes the skill namespace. So skills appear as `/my-plugin:hello`.

1. **Add a skill** at `my-plugin/skills/hello/SKILL.md`:

   ```
   ---
   description: Greet the user with a friendly message
   ---

   Greet the user named "$ARGUMENTS" warmly and ask how you can help them today.
   ```

1. **Test locally** with `--plugin-dir`:

   ```
   claude --plugin-dir ./my-plugin
   # Then try: /my-plugin:hello Alex

   # Load several at once
   claude --plugin-dir ./plugin-one --plugin-dir ./plugin-two
   ```

### Shipping Default Settings

A `settings.json` at the plugin root applies configuration when the plugin is enabled.

Only the `agent` key is supported so far. It activates one of the plugin's agents as the main thread:

```
{ "agent": "security-reviewer" }
```

### Converting Standalone to Plugin

```
mkdir -p my-plugin/.claude-plugin
# Create the manifest at my-plugin/.claude-plugin/plugin.json
cp -r .claude/commands my-plugin/
cp -r .claude/agents my-plugin/
cp -r .claude/skills my-plugin/
# Create my-plugin/hooks/hooks.json and copy the hooks object
# out of .claude/settings.json or settings.local.json
```

Afterwards, remove the originals from `.claude/` to avoid duplicates.

| Feature             | Standalone (`.claude/`) | Plugin                     |
| ------------------- | ----------------------- | -------------------------- |
| Availability        | One project only        | Shareable via marketplaces |
| Commands location   | `.claude/commands/`     | `my-plugin/commands/`      |
| Hooks configuration | In `settings.json`      | In `hooks/hooks.json`      |
| Sharing method      | Manual copy             | `/plugin install`          |

## Spec-Driven Development

Use a specification when the hard part is *what to build*, not how. A spec covers:

- outcome
- scope
- constraints
- behaviour
- interfaces
- verification
- open questions

Make the spec proportional to the risk and uncertainty of the change. "Write a large document first" is not the point.

**In this handbook:** [Spec-Driven Development](https://locchh.github.io/handbook/ai/tool_tip/spec_driven_development/index.md) covers the four tooling approaches (GSD Core, BMad Method, Spec Kit, Agent OS), a tool-independent loop, and the failure modes.

The Ralph Loop

The Ralph Loop feeds the same prompt to the agent again and again, with specs and a plan on disk as shared state. It has its own page: [The Ralph Loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ralph_loop/index.md).

______________________________________________________________________

**Same habit in Codex:** [4. Work With a Spec](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/index.md) · **Previous:** [3. Close the Loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/index.md) · **Next:** [4.1 The Ralph Loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ralph_loop/index.md)
