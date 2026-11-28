# Claude Code

This section shows how to use Claude Code well. Each page maps one part of the tool onto a habit worth building.

At a glance

- Using coding agents is a skill built from six habits that work in any tool.
- Each Claude Code feature is worth learning because it serves one of those habits.
- Every feature answers one of two questions: *what can the agent see?* or *what happens when it's wrong?*
- Invest first in a short, accurate `CLAUDE.md` and real verification commands.
- Flags, paths, and defaults here are accurate **as of 30 May 2026**. They will drift.

## The Six Habits

[The AI Engineering Skills Map](https://locchh.github.io/handbook/ai/basics/skills_map/#3-using-coding-agents) lists *using coding agents* as one of the four skills worth growing. It breaks that skill into six habits:

1. Manage context.
1. Trade planning against execution.
1. Let the agent close its own loops.
1. Work with a spec.
1. Orchestrate multiple agents.
1. Avoid the sharp edges.

These habits don't depend on the tool. This section shows what they look like in one tool.

Claude Code is a CLI agent with an unusually large surface:

- memory files
- rules
- skills
- subagents
- teams
- hooks
- plugins
- MCP servers
- worktrees
- workflows

That surface is only worth learning because each piece maps onto one of the habits.

```
flowchart TB
    CC([Claude Code])
    CC --> A[Manage<br/>context]
    CC --> B[Plan vs.<br/>execute]
    CC --> C[Close its<br/>own loops]
    CC --> D[Work with<br/>a spec]
    CC --> E[Orchestrate<br/>agents]
    CC --> F[Avoid the<br/>sharp edges]
```

A companion section, [Codex](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md), maps the same six habits onto OpenAI's agent. Read the two side by side. It is the fastest way to see which knowledge transfers and which is tool-shaped.

As of 30 May 2026

The tool moves fast. Treat the specific flags, paths, and defaults here as accurate **as of 30 May 2026**, not as permanent. The habits outlive the release notes.

**Official docs:** [Quick Start](https://code.claude.com/docs/en/quickstart) → [Common Workflows](https://code.claude.com/docs/en/common-workflows) → [Best Practices](https://code.claude.com/docs/en/best-practices) → [Reference](https://code.claude.com/docs/en/cli-reference)

## Pages

Read them in order, or jump to the habit you need.

| Page                                                                                                                  | What it covers                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [The Harness](https://locchh.github.io/handbook/ai/tool_tip/claude_code/harness/index.md)                             | The parts: the `.claude/` folder, the seven extension points, built-in tools, config scopes, and how similar features differ. |
| [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/index.md)                       | `CLAUDE.md`, rules, auto memory, Auto Dream, subagent memory, and session hygiene.                                            |
| [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/index.md)    | Permission modes, plan mode, extended thinking, auto mode, and allow/ask/deny rules.                                          |
| [3. Close the Loop: Hooks and Verification](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/index.md) | Hooks, verification as backpressure, and `/goal`.                                                                             |
| [4. Work With a Spec: Skills and Plugins](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/index.md)  | Skills, custom slash commands, plugins, and spec-driven development.                                                          |
| [4.1 The Ralph Loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ralph_loop/index.md)                   | Running the agent in a loop against a spec, and four ways to keep it going.                                                   |
| [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/index.md)      | Subagents, agent teams, dynamic workflows, and worktrees.                                                                     |
| [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/claude_code/integrations/index.md)          | MCP, GitHub, IDE and browser, session power-ups, and routing across accounts.                                                 |
| [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/claude_code/sharp_edges/index.md)            | The expensive failure modes and how to make them cheap to undo.                                                               |
| [Keeping Up](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ecosystem/index.md)                            | Marketplaces, Claude Code Templates, and codebase exploration tools.                                                          |
| [Reference](https://locchh.github.io/handbook/ai/tool_tip/claude_code/reference/index.md)                             | Everyday ergonomics, the status line, CLI commands and flags, slash commands, and keyboard shortcuts.                         |

Switching tools?

The [Codex overview](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md) covers the same habits in OpenAI's agent. If you already know Claude Code, start with [Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md).

## Rule of Thumb

Every mechanism in this section answers one of two questions:

- *What can the agent see?*
- *What happens when it's wrong?*

Spend your setup effort to match. The highest-return investments are two:

1. A short, accurate `CLAUDE.md`. This is context in.
1. A working set of verification commands. This is backpressure out.

Everything else is amplification: teams, workflows, loops, marketplaces. Amplification is only worth having once those two are right.

______________________________________________________________________

**Sources:** the [official Claude Code documentation](https://code.claude.com/docs/en/overview), Geoffrey Huntley's [Ralph technique](https://ghuntley.com/ralph/), and the linked projects. Specific flags, paths, and defaults reflect the tool as of **30 May 2026** and will drift. The habits in [The AI Engineering Skills Map](https://locchh.github.io/handbook/ai/basics/skills_map/index.md) are what stay put.

______________________________________________________________________

**Same habit in Codex:** [Codex overview](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md) · **Next:** [The Harness](https://locchh.github.io/handbook/ai/tool_tip/claude_code/harness/index.md)
