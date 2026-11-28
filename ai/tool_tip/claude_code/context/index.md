# 1. Manage Context

What the agent can see determines what it can do. This page is about deciding what goes into the context window (the text the model reads on each request) and what stays out.

At a glance

- Context is best served fresh and condensed. Quality beats quantity.
- `CLAUDE.md` is the highest-leverage file. Keep it under 200 lines.
- Rules split instructions into topic files. A rule with `paths:` loads only when a matching file is read.
- Auto memory lets Claude take its own notes. Auto Dream cleans them up in the background.
- `CLAUDE.md`, rules, and memory are guidance, not enforcement. Use hooks to enforce.
- Use `/clear`, `/context`, `/rewind`, and `/resume` to keep each session clean.

The two failure modes mirror each other:

| Failure            | What happens                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Too little context | The agent invents conventions you don't use.                                                                        |
| Too much context   | The agent drowns. A bloated instruction file eats the window and weakens adherence to the instructions it contains. |

**Context is best served fresh and condensed.** Quality over quantity.

## CLAUDE.md

`CLAUDE.md` is the single highest-leverage file. Write it as an onboarding guide for an agent, not a person. Don't describe what the code *is*; the agent can read that. Describe what it couldn't infer.

To get started:

1. Run `/init` in your project root the first time. It generates a starter file from the codebase.
1. Treat that file as a starting point, not a finished artifact. Review it, refine it, and make it yours.
1. Generally run Claude from the project root, so it can see the whole structure.

Codex: [AGENTS.md](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#agentsmd).

### Where the Files Live and How They Load

Claude walks **up** the directory tree from the working directory. It concatenates every `CLAUDE.md` and `CLAUDE.local.md` it finds. The order runs from root to cwd, so nearer files are read last and the most specific one wins.

| Scope          | Location                                                                                                                                                                                     | Shared with                                |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Managed policy | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md` Linux/WSL `/etc/claude-code/CLAUDE.md` Windows `C:\Program Files\ClaudeCode\CLAUDE.md` (or the `claudeMd` key in managed settings) | The whole organisation — can't be excluded |
| User           | `~/.claude/CLAUDE.md`                                                                                                                                                                        | Just you, all projects                     |
| Project        | `./CLAUDE.md` or `./.claude/CLAUDE.md`                                                                                                                                                       | Your team, via git                         |
| Local          | `./CLAUDE.local.md` — gitignore it                                                                                                                                                           | Just you, this project                     |

- **Monorepos:** parent directories load automatically. So `root/CLAUDE.md` and `root/foo/CLAUDE.md` both apply. Use `claudeMdExcludes` to skip irrelevant ancestors.
- **Subdirectories:** child `CLAUDE.md` files load *on demand*, when Claude reads files in that directory.
- **Imports:** `@path/to/file` pulls another file in at launch. The path is relative to the importing file, up to four hops deep. `@AGENTS.md` lets one repo serve multiple agent tools.
- **Commit it.** The team gets instant access and contributes back. Shared knowledge compounds. A personal file doesn't.

### What Goes In It

A useful file covers three things: what the project is, what each part does, and how work is validated. Ten sections cover almost everything worth saying.

| #   | Section                        | What it prevents                                                                                                                                              |
| --- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01  | **Project overview**           | The agent optimising for the wrong thing. Plain language: what the product is, who it's for, what it optimises for, the important business or UX constraints. |
| 02  | **Tech stack**                 | Bad assumptions. Without it, Claude introduces libraries that are technically valid but wrong here. State the actual frameworks, language, styling system.    |
| 03  | **Architecture**               | Code landing in the wrong place. Major directories, responsibilities of each area, data flow, separation of concerns, where new code goes.                    |
| 04  | **Coding conventions**         | Unreadable output. With the overview, this has the most direct impact on code quality — anything that affects day-to-day generation belongs here.             |
| 05  | **UI and design system rules** | Visual drift on front-end work. Visual style, spacing philosophy, typography, interaction patterns, responsiveness, accessibility, component usage.           |
| 06  | **Content and copy guidance**  | Off-brand copy. Concise or detailed, technical or plain, aspirational or practical, sentence length, headline style, forbidden patterns.                      |
| 07  | **Testing and quality bar**    | "Done" meaning different things. What tests to add, when they're required, lint and typecheck expectations.                                                   |
| 08  | **File placement rules**       | Repo drift and duplicate components. Where to create new files, when to edit existing ones, when to abstract, naming patterns.                                |
| 09  | **Safe-change rules**          | Technically smart but operationally risky edits. Say what shouldn't be changed casually.                                                                      |
| 10  | **Specific commands**          | Guesswork. The actual install, dev, build, lint, test, format commands — only ones that are real and current.                                                 |

A minimal CLAUDE.md

```
## Project Overview

Short explanation of what the project is.

## Tech Stack

- TypeScript
- Next.js
- Tailwind
- ShadCN

## Architecture

Explain folders and patterns.
```

Two additions pay for themselves:

- **A Critical Rules section.** List "never do X" and "always do Y". Document mistakes here as they happen. Whenever Claude does something you don't want repeated, add it.
- **Workflow triggers.** For example: "when the user says deploy, run the deploy script". This turns the file into a small workflow engine.

You don't have to edit the file by hand. Say *"add this to my rules"* and Claude updates it. Over time it stops being documentation. It becomes a description of how you actually work.

### Keeping It Small

The file is prepended to every prompt, so its cost is permanent.

Size limits

Target **under 200 lines** per file. Treat ~500 lines as a hard ceiling.

When the file grows, move reference content into [skills](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#skills) or [rules](#rules). Keep the index at the root. **Lazy loading beats preloading.** An index at the root that points to subdirectory docs lets Claude pull detail only when it needs it.

## Rules

Rules split project instructions into topic files that can load conditionally.

| Rule type                      | When it loads                          |
| ------------------------------ | -------------------------------------- |
| *Without* `paths:` frontmatter | At session start, like `CLAUDE.md`     |
| *With* `paths:` frontmatter    | Only when Claude reads a matching file |

Guidance, not enforcement

Like `CLAUDE.md`, rules are guidance Claude reads. They are not configuration Claude Code enforces. For hard enforcement you need a `PreToolUse` [hook](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/#hooks).

```
---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Testing Rules

- Use descriptive test names: "should [expected] when [condition]"
- Mock external dependencies, not internal modules
- Clean up side effects in afterEach
```

- Use glob `paths:` to scope rules to directories or file types.
- Subdirectories work. `.claude/rules/frontend/react.md` is discovered automatically.
- `~/.claude/rules/` holds personal rules that apply to every project.
- When `CLAUDE.md` approaches 200 lines, start splitting it into rules.

## Auto Memory

Each session starts with a fresh context window. Auto memory carries knowledge across that boundary without you writing it down.

Claude takes its own notes as it works. It doesn't do this every session. It keeps only what it judges useful in a *future* conversation, for example:

- a missed build flag
- a debugging insight
- the fact that you prefer pnpm

Version

Requires v2.1.59 or later. On by default.

**Where it lives.** `~/.claude/projects/<project>/memory/`.

- `<project>` derives from the git repo. So **all worktrees and subdirectories of one repo share a memory directory**.
- Outside git, the project root is used.
- It's machine-local and never synced.
- Relocate it with `autoMemoryDirectory` (absolute path or `~/…`). This is honoured only after workspace trust.

**Structure.** A `MEMORY.md` index plus optional topic files. Claude creates the topic files and cross-references them from the index.

```
~/.claude/projects/<project>/memory/
├── MEMORY.md          # concise index — loaded every session
├── debugging.md       # topic file — read on demand
└── api-conventions.md
```

**What loads when.**

- Only the first **200 lines or 25 KB of `MEMORY.md`** is injected at session start, whichever comes first.
- Topic files are *not* preloaded. Claude opens them with normal file tools when relevant.
- This just-in-time retrieval keeps the context lean. Claude prunes `MEMORY.md` by moving detail into topic files.

**Watch the UI.** "Writing memory" means Claude is saving. "Recalled memory" means it's reading.

**Toggle it** in any of three ways:

- the `/memory` panel
- `"autoMemoryEnabled": false` in settings
- `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1`

The files are plain markdown. Edit or delete them freely.

Codex: [Memories](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#memories).

## Auto Dream

Auto Dream is the cleanup half of auto memory. Auto memory *writes*. Auto Dream *consolidates*, like sleep for the memory directory.

It runs in the background and reviews what accumulated. Then it merges and prunes, so `MEMORY.md` stays sharp instead of bloating by session 20. The status line shows **"dreaming"** while it runs.

What it touches:

- It works on the same `~/.claude/projects/<project>/memory/` tree.
- It **only writes memory `.md` files**. It never touches code, config, tests, or scripts.
- A `.consolidate-lock` blocks concurrent runs.

**Four phases:**

1. **Orient.** Read the directory, open `MEMORY.md`, scan topic files.
1. **Gather signal.** Run targeted grep-style searches over recent transcripts for corrections, explicit saves, recurring themes, and decisions. These are not exhaustive reads, even across hundreds of sessions.
1. **Consolidate.** Convert relative dates to absolute. Delete contradicted or stale facts. Merge overlaps into existing topic files.
1. **Prune and index.** Keep `MEMORY.md` under 200 lines, drop dead pointers, link new topic files, and reorder by relevance.

**Triggers (both required):**

- at least 24 hours since the last consolidation, **and**
- more than 5 sessions since the last one.

The dual gate stops light projects from churning and keeps active ones clean.

**Check or run it.** `/memory` shows `Auto-dream: on/off` and the last-run time. Trigger it manually with `/dream`. Plain language works too: "dream", "run your auto dream", "consolidate my memory files".

Memory expands during work and contracts during sleep, so each new session starts lean:

```
flowchart TD
    A[Session activity] --> B["Auto memory writes notes<br/>to memory/ during work"]
    B --> C{"Both triggers met?<br/>≥24h since last dream<br/>AND >5 sessions"}
    C -- no --> B
    C -- yes --> D[["Status: dreaming<br/>(background subagent)"]]
    D --> E["Phase 1 · Orient<br/>read dir, open MEMORY.md,<br/>scan topic files"]
    E --> F["Phase 2 · Gather signal<br/>grep transcripts for corrections,<br/>saves, themes, decisions"]
    F --> G["Phase 3 · Consolidate<br/>absolute dates · drop stale ·<br/>merge into topic files"]
    G --> H["Phase 4 · Prune & index<br/>MEMORY.md under 200 lines ·<br/>fix links · reorder"]
    H --> I[("Updated memory/ tree<br/>code untouched")]
    I --> J["Next session starts<br/>leaner, sharper context"]
    J --> B
```

There are three layers. Each feeds the one below:

```
Surface layer: Normal sessions
            | captures
            v
Middle layer: Auto memory (records, decisions, patterns)
            | organizes
            v
Background layer: Auto dream (cleans & indexes memory)
```

## Subagent Memory

A [subagent](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#subagents) can keep its *own* persistent memory through a `memory:` frontmatter field. For example, a `code-reviewer` subagent can build up patterns across reviews. The scope picks the path:

| `memory:` | Directory                            | Use when                            |
| --------- | ------------------------------------ | ----------------------------------- |
| `user`    | `~/.claude/agent-memory/<name>/`     | Learnings apply across all projects |
| `project` | `.claude/agent-memory/<name>/`       | Project-specific, shareable via git |
| `local`   | `.claude/agent-memory-local/<name>/` | Project-specific, not committed     |

When memory is enabled:

- The subagent's system prompt gets memory-curation instructions.
- It also gets the first 200 lines / 25 KB of its own `MEMORY.md`.
- Read, Write, and Edit are auto-enabled so it can manage its files.

Subagents also load the full `CLAUDE.md` hierarchy through the normal message flow. [Docs](https://code.claude.com/docs/en/sub-agents#enable-persistent-memory)

## The `/memory` Command

`/memory` does four things:

- lists every `CLAUDE.md`, `CLAUDE.local.md`, and rules file loaded this session
- shows auto-memory entries
- toggles auto memory
- links the auto-memory folder

Select any file to open it in your editor.

Where your intent goes:

| You say or do                                    | It goes to                                     |
| ------------------------------------------------ | ---------------------------------------------- |
| *"Remember that API tests need a local Redis"*   | **Auto memory**                                |
| *"Add this to CLAUDE.md"*, or edit via `/memory` | **CLAUDE.md**                                  |
| Start a prompt line with **`#`**                 | Quick-add shortcut for jotting a memory inline |

All three stores load as *context*. None is enforced config.

|                     | Who writes it | What it holds                                                                 | Where it lives                          |
| ------------------- | ------------- | ----------------------------------------------------------------------------- | --------------------------------------- |
| **CLAUDE.md**       | You           | Instructions, standards, project layout, "always do X"                        | Committed or user files                 |
| **Auto memory**     | Claude        | Learnings it discovers — build commands, debugging insights, your preferences | `~/.claude/projects/<project>/memory/`  |
| **Subagent memory** | The subagent  | That agent's own accumulated patterns                                         | `agent-memory/<name>/`, scope-dependent |

## Session Hygiene

Keep each session focused. Fresh context beats bloated context. Codex: [Session Hygiene](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#session-hygiene).

### Reset, Inspect, Compact

- **`/clear`** resets context. Use it when you've switched direction and the old context would confuse the new work. When a session is full of dead ends, start a new one.
- **`/context`** shows current usage as a coloured grid. It breaks usage down by system prompt, memory files, skills, MCP tools, and messages. Audit it: is the context clean and relevant, or full of dead-end exploration?
- **Let auto-compaction work.** Claude Code compacts automatically as you approach the limit. It keeps important code and decisions. Running `/compact` by hand is usually the wrong instinct. Instead, create context documents Claude can reference on demand.
- **When you want control,** `/compact <instructions>` focuses the summary. Example: `/compact Focus on the API changes`.

### Stop and Rewind

- **`Esc`** stops Claude mid-action. If the thinking block is going off the rails, stop it early. Don't wait for the mistake to finish.
- **`Esc Esc`** on a non-empty input clears it.
- **`Esc Esc`** on an empty input opens the rewind menu, same as `/rewind`. Every action creates a checkpoint. You can restore the conversation, the code, or both to any earlier point. You can also summarise from a selected message. *"Undo that"* also works.

### Resume and Name Sessions

- **`/resume`** recovers sessions. Work is saved for 30 days.
- **`claude --continue`** picks up the most recent conversation in the directory. This is your escape hatch for unrecoverable errors and accidental quits.
- **`/rename`** gives sessions descriptive names, such as "oauth-migration" or "debugging-memory-leak". Treat sessions like branches: different workstreams get separate, persistent contexts.

### Keep Work Durable

- **Persist before ending.** Sessions are temporary. Files are not. `CLAUDE.md`, a `TODO.md`, and commits all last. Decide what should survive before you close the terminal.
- **Delegate research.** Say *"Use subagents to investigate X"*. Exploration then happens in a separate context, and your main conversation stays clean for implementation.

### Models and References

- **`/usage`** shows plan limits. **`/model`** switches models.
- If cost matters, drop to a cheaper model for mechanical work.
- If cost doesn't matter, use the best model for everything. Opus needs less steering and is better at tool use. It is usually faster end-to-end on multi-step tasks, even when it's slower per token.
- **`@file#line-range`** references specific lines. You can combine several: `@src/auth.js#10-20 and @src/models/User.ts#5-15`.

______________________________________________________________________

**Same habit in Codex:** [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/codex/context/index.md) · **Previous:** [The Harness](https://locchh.github.io/handbook/ai/tool_tip/claude_code/harness/index.md) · **Next:** [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/index.md)
