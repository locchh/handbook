# Codex

These pages show how to use OpenAI's Codex, a CLI coding agent, through the same six habits as the [Claude Code](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md) pages. [The AI Engineering Skills Map](https://locchh.github.io/handbook/ai/basics/skills_map/index.md) lists *using coding agents* as one of the four skills worth growing. Claude Code shows what its six habits look like in one tool. This section does the same for the other major CLI agent.

At a glance

- Read the Codex and Claude Code pages side by side. That is the point.
- The six habits transfer completely. Only the vocabulary and the mechanisms change.
- Codex has two permission dials (sandbox and approvals) where Claude Code has one.
- Codex rules *enforce* which commands run. Claude Code rules are guidance.
- Coming from Claude Code? Start with [Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md).

## Same Habits, Different Mechanisms

The habits are the same in both tools:

- manage context,
- trade planning against execution,
- close loops,
- work with a spec,
- orchestrate agents,
- avoid the sharp edges.

What changes is the vocabulary and the mechanism:

| Topic       | Claude Code              | Codex                                                                                                                                         |
| ----------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Permissions | One permission mode dial | Two dials: sandbox × approvals ([details](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one))                |
| Rules       | Guidance                 | Enforcement ([details](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#rules))                                                     |
| Loops       | Loops with a stop hook   | Ships the same trick as a first-class hook contract ([details](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#the-wire-contract)) |

```
flowchart TB
    CX([Codex])
    CX --> A[Manage<br/>context]
    CX --> B[Plan vs.<br/>execute]
    CX --> C[Close its<br/>own loops]
    CX --> D[Work with<br/>a spec]
    CX --> E[Orchestrate<br/>agents]
    CX --> F[Avoid the<br/>sharp edges]
```

Checked on 22 October 2026

Specific flags, paths, and defaults were checked against official documentation on **22 October 2026**.

- Availability depends on your client, sign-in method, plan, and workspace policy.
- Several pieces remain experimental (rules, memories) or beta (permission profiles).

## Official Docs

Read them in this order:

1. [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)
1. [Commands reference](https://learn.chatgpt.com/docs/developer-commands?surface=cli)
1. [Configuration](https://learn.chatgpt.com/docs/config-file/config-basic)
1. [Customization](https://learn.chatgpt.com/docs/customization/overview)

The docs are built for agents too

The docs serve an `llms.txt` index at [learn.chatgpt.com/llms.txt](https://learn.chatgpt.com/llms.txt). Every page has a Markdown twin: append `.md` to the URL.

## Pages

| Page                                                                                                            | What it covers                                                                        |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [Overview](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md)                                        | This page: the habits, what changed, the rule of thumb, sources                       |
| [Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md)        | Claude Code concepts mapped to Codex names, and `/import`                             |
| [The Harness](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/index.md)                             | Surfaces, config files, precedence, and extension points                              |
| [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/codex/context/index.md)                       | `AGENTS.md`, memories, and session hygiene                                            |
| [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/index.md)    | Sandbox and approval dials, network access, permission profiles, plan mode            |
| [3. Close the Loop: Hooks and Verification](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/index.md) | Hooks, rules, auto-review, goal mode, and `codex exec` in CI                          |
| [4. Work With a Spec: Skills and Plugins](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/index.md)  | Writing, loading, and sharing skills and plugins                                      |
| [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/index.md)      | Subagents, worktrees, Codex cloud, SDKs and app-server                                |
| [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/index.md)          | MCP, code review, GitHub Action, Slack/Linear/phone, Codex Security, models and speed |
| [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/codex/sharp_edges/index.md)            | Safety habits: git, `--yolo`, protected paths, secrets, cost                          |
| [Reference](https://locchh.github.io/handbook/ai/tool_tip/codex/reference/index.md)                             | Keeping up, everyday ergonomics, install, commands, flags, shortcuts                  |

## Changes Since the August Edition

- **Models:** current guidance recommends `gpt-6.1-sol` for complex coding when available. Use `gpt-6-luna` for focused tasks and Astra for the most demanding work. GPT-5.5 retired from Codex with ChatGPT sign-in on 14 October. API-key sessions are unaffected. [Models](https://learn.chatgpt.com/docs/models)
- **Removed interfaces:** migrate `codex mcp-server` integrations to the app-server protocol or an SDK. Replace `--full-auto` with explicit sandbox settings. `approval_policy = "untrusted"` is also retired. See [programmatic control](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#programmatic-control-sdks-and-app-server) and [permissions](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one).
- **Hooks:** `mcp_tool` handlers and the `Interrupt` event extend the existing command-hook framework. [Hooks](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#hooks)
- **Cloud:** publish reusable environments with prepared dependencies and per-task isolation. The older setup-script/container-cache experience is now documented as legacy. [Codex Cloud](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#codex-cloud)
- **Security:** the public [openai/codex-security](https://github.com/openai/codex-security) project provides a dedicated CLI, TypeScript SDK, and CI integration. These sit alongside the local and cloud plugins. [Setup and scan workflow](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#codex-security)
- **Speed:** Ultrafast now supports GPT-6 Astra and GPT-6.1 Sol on eligible plans. [Models and speed](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#models-fast-mode-and-ultrafast)

## Rule of Thumb

Two questions govern this section, as they govern the Claude Code pages:

1. *What can the agent see?*
1. *What happens when it's wrong?*

Codex has its own answers:

- For the first: an `AGENTS.md` chain with a hard byte budget ([1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#agentsmd)).
- For the second: an OS-enforced sandbox with a separate ask-first dial ([2. Plan vs. Execute](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one)).

So spend your setup effort the same way: a short, accurate `AGENTS.md` plus real verification commands. Then add the one Codex-specific habit.

Tune the boundary, not the exceptions

When prompts get noisy, don't broaden the sandbox. Fix it with a narrower writable root, a precise prefix rule, or auto-review.

Across the two sets of pages, every mechanism slotted into the same six habits. That is the evidence for the claim in [The AI Engineering Skills Map](https://locchh.github.io/handbook/ai/basics/skills_map/index.md): the skill is the habits, not the tool.

## Sources

- Official documentation, discovered through three indexes:
  - [OpenAI developer index](https://developers.openai.com/llms.txt)
  - [Codex index](https://developers.openai.com/codex/llms.txt)
  - [ChatGPT Learn index](https://learn.chatgpt.com/llms.txt)
- The [openai/codex-security](https://github.com/openai/codex-security) project.

Commands, migrations, models, hooks, cloud environments, and Security workflows were checked on **22 October 2026**. Section links on each page point to the supporting references. The habits in [The AI Engineering Skills Map](https://locchh.github.io/handbook/ai/basics/skills_map/index.md) are what stay put.

______________________________________________________________________

**Same page in Claude Code:** [Overview](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md) · **Next:** [Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md)
