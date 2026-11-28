# 5. Orchestrate Multiple Agents

Split work across several agents so the main thread stays focused. Codex gives you subagents in the CLI, worktree chats in the desktop app, cloud tasks, and SDKs for custom orchestration.

At a glance

- Subagents are on by default. Ask for them explicitly: "spawn two agents", "one agent per point".
- Subagents inherit the parent's sandbox, approvals, model, and reasoning effort unless you configure them.
- Parallel runs multiply token spend. Parallel *writes* invite conflicts.
- Worktrees live in the ChatGPT desktop app, not the CLI.
- Codex cloud runs tasks in published environments while your computer sleeps.
- `codex mcp-server` is removed. Use the Codex SDK or `codex app-server` instead.

## Subagents

Codex spawns specialized agents in parallel and collects their results in one response. This is on by default in current releases.

The motivation is the context-rot argument from [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#session-hygiene). Keep the main thread for requirements and decisions. Push exploration, tests, and log analysis into workers that return summaries.

Claude Code: [Subagents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#subagents)

### Triggering

Triggering is explicit. Say "spawn two agents", "delegate this in parallel", or "use one agent per point". An `AGENTS.md` or skill instruction can also request delegation.

A good delegation prompt says three things:

- how to divide the work,
- whether to wait for all agents,
- what to return.

```
Review this branch with parallel subagents. Spawn one subagent for security
risks, one for test gaps, and one for maintainability. Wait for all three,
then summarize the findings by category with file references.
```

### Managing Them

- `/agent` (or `/subagents`) switches between agent threads to inspect or continue work.
- Approval requests can surface from inactive threads. The overlay names the source thread, and `o` opens it before you decide.
- Subagents inherit the parent's sandbox and approval settings. This includes live overrides like `/permissions` changes or `--yolo`.
- Start with parallel agents for read-heavy work. Be careful with parallel *writes*, which invite conflicts.

Parallel runs multiply cost

Each subagent does its own model and tool work, so parallel runs multiply token spend.

### Built-In and Custom Agents

Built-in agents:

| Agent      | Role                   |
| ---------- | ---------------------- |
| `default`  | General fallback       |
| `worker`   | Implementation         |
| `explorer` | Read-heavy exploration |

**Custom agents** are TOML files:

- `~/.codex/agents/` for personal agents,
- `.codex/agents/` for project agents.

Each one defines `name`, `description`, and `developer_instructions`. It can also set any normal config keys: `model`, `model_reasoning_effort`, `sandbox_mode`, `mcp_servers`, `skills.config`. A custom agent with a built-in's name wins.

```
# .codex/agents/reviewer.toml
name = "reviewer"
description = "PR reviewer focused on correctness, security, and missing tests."
model = "gpt-6.1-sol"
model_reasoning_effort = "high"
sandbox_mode = "read-only"
developer_instructions = """
Review code like an owner.
Prioritize correctness, security, behavior regressions, and missing test coverage.
Lead with concrete findings, include reproduction steps when possible, and avoid
style-only comments unless they hide a real bug.
"""
```

The docs' worked pattern is a review trio:

- a read-only `pr_explorer` mapping code paths,
- a `reviewer` hunting real risks,
- a `docs_researcher` wired to a docs MCP server to verify APIs.

```
Review this branch against main. Have pr_explorer map the affected code paths,
reviewer find real risks, and docs_researcher verify the framework APIs that
the patch relies on.
```

Global knobs under `[agents]`: `enabled`, `max_concurrent_threads_per_session`, `default_subagent_model`, `default_subagent_reasoning_effort`.

### Choosing Models for Workers

- Use `gpt-6.1-sol` for demanding reasoning.
- Use `gpt-6-luna` for focused scans or repeatable tasks.
- Unconfigured workers **inherit the parent's model and reasoning effort**.
- An explicit spawn request or an `[agents]` default can override them.
- Selecting a model that way without an effort uses that model's default effort.
- Supported reasoning levels depend on the model and client.

[Subagent configuration](https://learn.chatgpt.com/docs/agent-configuration/subagents#choosing-models-and-reasoning)

## Worktrees

Codex's worktree support lives in the **ChatGPT desktop app**. It is built on plain [git worktrees](https://git-scm.com/docs/git-worktree). The underlying git mechanics are identical to Claude Code's: see [Claude Code: Worktrees](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#worktrees).

What Codex adds:

- **Start a chat in a worktree.** Pick **Worktree** under the composer and choose the base branch. You can choose your current branch with uncommitted changes; they're applied to the worktree. Codex creates a checkout under `$CODEX_HOME/worktrees` in **detached HEAD** state, so parallel chats never pollute your branches.
- **Handoff** moves a chat, *and its code*, between Local and Worktree in either direction. Git only allows a branch to be checked out in one place at a time. Handoff does the safe surgery for you. Each chat keeps the same associated worktree over time.
- **Create branch here** turns a worktree's detached HEAD into a real branch to commit and push from.
- **`.worktreeinclude`** at the repo root lists gitignored files (`.env`, `config/secrets.json`) to copy into new managed worktrees. Tracked files are already there. An ignored `AGENTS.override.md` is copied automatically.
- **Cleanup:** managed worktrees are disposable. Codex keeps the most recent 15 by default. It snapshots work before deleting and offers restore if you reopen the chat. Pinned, in-progress, and *permanent* worktrees (created from a project's three-dot menu) are never auto-deleted.
- **Local environments** (`.codex` folder, shareable via git) attach setup scripts that run when a worktree is created, such as `npm install && npm run build`. They also define named **actions** (run dev server, run tests) surfaced in the app's top bar.

Scheduled tasks on git repos run on dedicated background worktrees. Recurring automation never collides with your working copy.

## Codex Cloud

Cloud tasks keep running while your computer sleeps. [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments)

To set one up on web or desktop:

1. Choose **Work in > Cloud**.
1. Create an environment and connect the repositories.
1. Ask Codex to prepare and test the dependencies and tools.
1. Review the setup.
1. **Publish** it, so new tasks can reuse the prepared filesystem.

Mobile can start tasks from a published environment.

```
flowchart TD
    A[Create environment] --> B[Prepare and test setup]
    B --> C[Review and publish filesystem]
    C --> D[New task gets an isolated workspace]
    D --> E[Edit, run checks, validate]
    E --> F[Review result and diff]
    F --> G[Continue with saved task state]
```

How environments and tasks relate:

- New tasks use the published setup. Existing tasks keep their own files and installed tools.
- Edit and **Republish** an environment to update future tasks.
- Environment variables reach programs directly.
- **Network secrets** use placeholders. A proxy replaces them for allowed HTTPS destinations, during setup and tasks.
- Review internet access and sharing before publishing.

[State and credentials](https://learn.chatgpt.com/docs/environments/cloud-environments#configure-environment-variables-and-network-secrets)

Legacy cloud environments

Legacy cloud environments still serve Code Review and the Linear/GitHub integrations. These describe that older runtime:

- setup-only secrets,
- an offline-by-default agent phase,
- the `universal` image,
- an up-to-12-hour container cache.

Check which environment experience a workflow uses before applying those assumptions. [Legacy guide](https://learn.chatgpt.com/docs/environments/cloud-environment)

From the terminal:

- `codex cloud`, `codex cloud exec`, and `codex cloud list --json` browse or submit cloud chats.
- `codex apply` applies a cloud diff locally.

[Command reference](https://learn.chatgpt.com/docs/developer-commands?surface=cli)

## Programmatic Control: SDKs and App Server

Use the Codex SDK for coding automation. Use `codex app-server` when you build a custom client.

`codex mcp-server` is removed

`codex mcp-server` and the standalone `codex-mcp-server` binary have been removed.

- Old Agents SDK examples calling the `codex`/`codex-reply` MCP tools are unsupported.
- Migrate integrations to the app-server JSON-RPC protocol. It requires client changes and isn't a drop-in MCP replacement.
- Connecting Codex to external MCP servers with `codex mcp` remains supported.

[Removal and migration notice](https://learn.chatgpt.com/docs/mcp-server)

### Codex SDK

| SDK             | Install                                   | What it offers                                                                                                                      |
| --------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript      | `npm install @openai/codex-sdk`           | `startThread()`, `thread.run()`, and `resumeThread()`                                                                               |
| Python (stable) | `pip install openai-codex` (Python 3.10+) | Controls app-server and includes a pinned Codex runtime. Supports synchronous and asynchronous clients and per-turn sandbox changes |

[SDK guide](https://learn.chatgpt.com/docs/codex-sdk)

### App Server

Use **`codex app-server`** for a custom client that handles authentication, history, approvals, and streamed events. It runs over stdio or WebSocket.

Experimental

The command is experimental. The official migration notice says it isn't supported for production workloads.

The TUI can attach with `codex --remote ws://host:port` (or a Unix socket). Apply the documented authentication settings for remote connections. [Protocol reference](https://learn.chatgpt.com/docs/app-server)

Claude Code's [Agent Teams](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/#agent-teams) have no direct Codex equivalent. Use subagents plus SDK orchestration instead.

______________________________________________________________________

**Same habit in Claude Code:** [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/claude_code/multi_agent/index.md) · **Previous:** [4. Work With a Spec: Skills and Plugins](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/index.md) · **Next:** [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/index.md)
