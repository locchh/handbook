# 3. Close the Loop: Hooks and Verification

Let the agent check its own work and keep going until the job is done. Codex has four loop-closing mechanisms, from deterministic to judgmental, plus `codex exec` to run loops in CI.

| Mechanism                   | What it is                                 | Kind          |
| --------------------------- | ------------------------------------------ | ------------- |
| [Hooks](#hooks)             | Your scripts, run on lifecycle events      | Deterministic |
| [Rules](#rules)             | Enforced policy for which commands may run | Deterministic |
| [Auto-review](#auto-review) | An agent reviewing the agent's escalations | Judgmental    |
| [Goal mode](#goal-mode)     | A persistent completion target             | Judgmental    |

At a glance

- Hooks run only after you review and trust their exact definition in `/hooks`.
- A `Stop` hook that returns `decision: "block"` *continues* the turn. That is the Ralph loop as a documented contract.
- Rules are Starlark files that allow, prompt, or forbid commands outside the sandbox. The most restrictive match wins.
- Auto-review swaps *you* for a reviewer agent at the approval prompt. It does not grant more permissions.
- `/goal` keeps Codex working toward a verifiable outcome, under the same sandbox.
- `codex exec` runs Codex non-interactively, read-only by default, for scripts and CI.

## Hooks

[Hooks](https://learn.chatgpt.com/docs/hooks) inject your scripts into the agentic loop. Typical uses:

- logging chats to analytics,
- blocking prompts that contain pasted API keys,
- auto-generating memories,
- validating standards when a turn stops,
- customizing prompts per directory.

Claude Code: [Hooks](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/#hooks)

### Where They Live, and Trust

Codex discovers hooks next to every active config layer. A hook is defined in `hooks.json` or in inline `[hooks]` tables in `config.toml`. In practice, that means:

- `~/.codex/hooks.json`
- `~/.codex/config.toml`
- `<repo>/.codex/hooks.json`
- `<repo>/.codex/config.toml`
- plugin bundles

All matching hooks from all layers run. Higher-precedence layers don't replace lower ones. Project hooks load only in trusted projects.

The trust model is stricter than Claude Code's:

- **A non-managed command hook won't run until you review and trust its exact definition** in the `/hooks` browser.
- Trust is recorded against the hook's hash. Any change re-flags it for review.
- Plugin hooks go through the same flow. Installing a plugin doesn't trust its hooks.
- Managed hooks (from `requirements.toml`, MDM) are trusted by policy. They can't be disabled from the user browser.
- For pre-vetted automation, `--dangerously-bypass-hook-trust` skips persisted trust for one invocation.

Turn hooks off entirely with `[features] hooks = false`.

### Events

| When                    | Events                                                                                                                    |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| During a turn           | `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PreCompact`, `PostCompact`, `UserPromptSubmit`, `SubagentStop`, `Stop` |
| Session/subagent start  | `SessionStart`, `SubagentStart`                                                                                           |
| Main thread interrupted | `Interrupt`, never for subagents                                                                                          |
| Main thread ends        | `SessionEnd`, never for subagents                                                                                         |

Handlers support two types: **`type: "command"`** and **`type: "mcp_tool"`**. The `prompt` and `agent` types are still parsed but skipped.

An MCP hook calls a named tool on an already-connected server with structured arguments.

- It runs synchronously.
- It uses the same trust and output contract as a command hook.
- `SessionEnd` doesn't support MCP hooks.

[MCP hook configuration](https://learn.chatgpt.com/docs/hooks#mcp-tool-hooks)

MCP hook failures don't block

Missing servers or tool errors don't block the action. For a gate, use explicit blocking decisions.

### Config Shape

The same hook, in either format:

hooks.json

```
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "/usr/bin/python3 \"$(git rev-parse --show-toplevel)/.codex/hooks/pre_tool_use_policy.py\"",
            "statusMessage": "Checking Bash command",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

config.toml (inline)

```
[[hooks.PreToolUse]]
matcher = "^Bash$"

[[hooks.PreToolUse.hooks]]
type = "command"
command = '/usr/bin/python3 "$(git rev-parse --show-toplevel)/.codex/hooks/pre_tool_use_policy.py"'
timeout = 30
```

| Setting                              | Meaning                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `timeout`                            | In seconds. Default 600. `SessionEnd` and `Interrupt`: 1 second default, 3 max                   |
| `command_windows` / `commandWindows` | Overrides the command on Windows                                                                 |
| `async: true`                        | Runs the hook in the background (up to 8 concurrent). Output is delivered at the next safe point |
| `additionalContextLimit`             | Caps model-visible hook output (default ~2,500 tokens)                                           |

Things to know:

- Commands run with the session `cwd`. Resolve repo-local scripts from the git root, since Codex may be started from a subdirectory.
- **Background (`async`) hooks can't block or rewrite anything.** Use synchronous hooks for policy.
- Output bigger than `additionalContextLimit` is **spilled** to disk with a head-and-tail preview. Keep hook context lean. Several chatty hooks add up and degrade the model.

### Matchers

`matcher` is a regex. It is matched against a value that depends on the event:

| Event                                              | `matcher` matches                                                                                                                                                                           |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PreToolUse` / `PostToolUse` / `PermissionRequest` | The tool name: `Bash`, `apply_patch` (aliases `Edit` and `Write`), MCP names like `mcp__filesystem__read_file`, other function tools like `update_plan` (and `spawn_agent` matches `Agent`) |
| `SessionStart`                                     | `startup\|resume\|clear\|compact`                                                                                                                                                           |
| `PreCompact` / `PostCompact`                       | `manual\|auto`                                                                                                                                                                              |
| `SubagentStart` / `SubagentStop`                   | The agent type                                                                                                                                                                              |
| `UserPromptSubmit`, `Stop`                         | Ignore matchers                                                                                                                                                                             |

Tool hooks are a guardrail, not a complete boundary

Hosted tools like `WebSearch` don't pass through the hook path. Treat tool hooks as a guardrail, not a complete enforcement boundary.

### The Wire Contract

Every command hook gets one JSON object on stdin. It contains:

- `session_id`, `transcript_path`, `cwd`, `hook_event_name`, `model`,
- plus event-specific fields like `tool_name`, `tool_input`, `tool_response`, `prompt`, or `last_assistant_message`.

Exit 0 with no output means proceed. The interesting powers, per event:

| Event                        | What a hook can do                                           |
| ---------------------------- | ------------------------------------------------------------ |
| `PreToolUse`                 | Deny, annotate, or *rewrite* a call                          |
| `PermissionRequest`          | Decide an approval before the prompt reaches a human         |
| `PostToolUse`                | Replace the tool result with feedback; add developer context |
| `UserPromptSubmit`           | Add developer context, or reject the prompt                  |
| `SessionStart`               | Seed context, including after compaction                     |
| `Stop`, `SubagentStop`       | Continue the turn with a new prompt (the loop-closers)       |
| `PreCompact` / `PostCompact` | Halt around compaction                                       |

**`PreToolUse`** can deny, annotate, or *rewrite* a call:

```
{ "hookSpecificOutput": { "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Destructive command blocked by hook." } }
```

- To rewrite a Bash command or MCP arguments before they run, return `permissionDecision: "allow"` with `updatedInput`.
- Exit code 2 with a reason on stderr also blocks.

**`PermissionRequest`** decides an approval before the prompt reaches a human.

- Return `decision: {"behavior": "allow"}` or `{"behavior": "deny", "message": "..."}`.
- Across multiple hooks, any deny wins.
- No decision falls through to the normal flow.

**`PostToolUse`** can't undo a side effect.

- `decision: "block"` replaces the tool result with your feedback. The model continues from it.
- `additionalContext` adds developer context.

**`UserPromptSubmit`**: plain stdout becomes developer context. `decision: "block"` rejects the prompt. This is where a secrets-scanner hook lives.

**`SessionStart`**: stdout or `additionalContext` seeds context. With `matcher: "compact"`, it runs *after compaction, before the next model request*. That is the trick for re-injecting standing orders.

**`Stop` and `SubagentStop`** are the loop-closers. They expect JSON:

```
{ "decision": "block", "reason": "Run one more pass over the failing tests." }
```

This doesn't reject the turn. It **continues** it, and `reason` becomes a new continuation prompt.

- `stop_hook_active` in the input tells you whether the turn was already continued. Use it to avoid infinite loops.
- This is exactly the mechanism behind Claude Code's Ralph-loop plugin, shipped as a documented contract.
- A Stop hook that checks completion criteria and blocks until they hold is the [Ralph loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ralph_loop/index.md), portably.

**`PreCompact` / `PostCompact`** can return `continue: false` to halt around compaction.

Schemas are generated in the [Codex repo](https://github.com/openai/codex/tree/main/codex-rs/hooks/schema/generated).

## Rules

[Rules](https://learn.chatgpt.com/docs/agent-configuration/rules) control which commands run **outside the sandbox**. They are enforcement, not guidance. Rules are Starlark files (Python-like, side-effect-free) under `rules/`, next to any config layer.

Experimental

Rules are experimental.

```
# ~/.codex/rules/default.rules
prefix_rule(
    pattern = ["gh", "pr", "view"],
    decision = "prompt",                      # allow | prompt | forbidden
    justification = "Viewing PRs is allowed with approval",
    match = [
        "gh pr view 7888",
        "gh pr view --repo openai/codex",
    ],
    not_match = [
        "gh pr --repo openai/codex view 7888",   # pattern must be an exact prefix
    ],
)
```

How rules work:

- `pattern` matches a command's argument-list prefix. A list element can be a union (`["view", "list"]`).
- When several rules match, the most restrictive decision wins: `forbidden > prompt > allow`.
- `match` / `not_match` are **inline unit tests**. They are validated at load time, so a typo'd rule fails fast instead of silently not matching.
- When you allow-list a command in the TUI, Codex writes the rule to `~/.codex/rules/default.rules` for you.
- With Smart approvals on (the default), Codex may *propose* a `prefix_rule` during an escalation. Review the prefix before accepting.

### Compound Commands

The clever part is how rules handle compound commands. Take `bash -lc "git add . && rm -rf /"`:

1. Codex parses the script with tree-sitter.
1. If it's a linear chain of plain words joined by `&&`, `||`, `;`, or `|`, Codex splits it.
1. It evaluates each command separately. The most restrictive result wins.

So allowing `["git", "add"]` never smuggles in the `rm`.

Some scripts aren't split: those using redirection, substitution, variables, wildcards, or control flow. Codex evaluates the whole invocation as one unit, conservatively.

Test rules without a live session:

```
codex execpolicy check --pretty \
  --rules ~/.codex/rules/default.rules \
  -- gh pr view 7888 --json title,body,comments
```

## Auto-Review

[Auto-review](https://learn.chatgpt.com/docs/sandboxing/auto-review) replaces *you* at the approval prompt with a separate reviewer agent. It is a reviewer swap, not a permission grant. The main agent keeps the same sandbox, policy, and limits. Only the reviewer of eligible escalations changes.

```
approval_policy = "on-request"
approvals_reviewer = "auto_review"    # default: "user"
```

Claude Code's closest equivalent is [Auto Mode](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#auto-mode), which uses a classifier model instead.

### What It Reviews

- It evaluates only actions that already need approval: sandbox escalations, blocked network requests, out-of-root edits, side-effecting MCP/app tool calls.
- Actions that are fine inside the sandbox never see the reviewer.
- The reviewer sees a compact transcript plus the exact request. It never sees hidden chain-of-thought.
- Its policy targets data exfiltration, credential probing, persistent security weakening, and destructive actions.
- Failures fail closed.

### When It Says No

Denials carry teeth. The main agent is told to do one of these:

- not pursue the same outcome by workaround,
- continue only with a materially safer alternative,
- or stop and ask.

A **circuit breaker** interrupts the turn after 3 consecutive denials, or 10 within the last 50 reviews.

Your override is **`/approve`**. Pick one recent denied action for a single retry. The retry still passes through the reviewer.

### Tuning It

The [default policy](https://github.com/openai/codex/blob/main/codex-rs/core/src/guardian/policy.md) is open source. Customize it via a local `[auto_review].policy` (enterprises: `guardian_policy_config`).

Fix the boundary, don't teach the reviewer to say yes

If too much mundane traffic hits the reviewer, fix the boundary instead:

- Add narrow `writable_roots`.
- Add precise prefix rules like `["pnpm", "run", "lint"]`.

Broad rules like `["curl"]` erase the very boundary auto-review guards.

Reviewer transcripts land in `~/.codex/sessions`. Before loosening anything, ask Codex to analyze past escalation traffic.

## Goal Mode

**`/goal <objective>`** attaches a persistent target to the chat. Codex keeps working toward it and tracks progress.

| Command                        | Effect          |
| ------------------------------ | --------------- |
| `/goal <objective>`            | Set the goal    |
| `/goal`                        | View it         |
| `/goal pause` / `/goal resume` | Pause or resume |
| `/goal edit`                   | Edit it         |
| `/goal clear`                  | Clear it        |

Objectives cap at 4,000 characters. For longer specs, point the goal at a file.

Claude Code: [`/goal`](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/#goal)

Write goals the agent can verify itself:

| Element          | What to include                                                |
| ---------------- | -------------------------------------------------------------- |
| **Outcome**      | The result, not just the activity                              |
| **Constraints**  | Required tools, boundaries, compatibility, approaches to avoid |
| **Verification** | Tests, measurements, or review criteria that prove completion  |

```
/goal Migrate this codebase from JavaScript to TypeScript. Preserve existing
behavior, compile in strict mode without explicit `any` types, and make the
full test suite pass.
```

A goal doesn't widen access. The same sandbox and approval policy hold. Auto-review can absorb the escalation prompts a long run generates.

Parallel goals need separate checkouts

You can run goals in parallel across chats. Never let two chats write the same files. Use [worktrees](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#worktrees) for separate checkouts.

## `codex exec` — Loops in CI

Use non-interactive mode to run Codex from scripts and pipelines. Permissions are set up front and output is machine-readable. It is how you deliver backpressure (automated checks the agent must pass) in CI.

For the surrounding workflow syntax, runner model, secrets, and deployment mechanics, see [CI/CD Platforms](https://locchh.github.io/handbook/software/tool_tip/cicd/index.md).

```
codex exec "summarize the repository structure and list the top 5 risky areas"
```

Progress streams to stderr. Only the final message hits stdout, so piping works naturally:

```
npm test 2>&1 \
  | codex exec "summarize the failing tests and propose the smallest likely fix" \
  | tee test-summary.md
```

### Permissions

`codex exec` defaults to a **read-only** sandbox. Grant the least you need:

- `--sandbox workspace-write`,
- or `danger-full-access`, only inside an isolated runner.
- `--approve-for-me` selects workspace-write with automatic approval review.

`--full-auto` is no longer supported

Replace it with explicit sandbox settings. [Non-interactive permissions](https://learn.chatgpt.com/docs/non-interactive-mode#permissions-and-safety)

### Input and Output

| Option                                                         | What it does                                                                                                                                                                                                               |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| prompt argument + piped stdin                                  | The prompt is the instruction; stdin is context                                                                                                                                                                            |
| `codex exec -`                                                 | Stdin is the entire prompt                                                                                                                                                                                                 |
| `--json`                                                       | Turns stdout into a JSONL event stream: `thread.started`, `turn.started`, `item.*` (agent messages, reasoning, command executions, file changes, MCP calls, web searches, plan updates), `turn.completed` with token usage |
| `--output-schema schema.json`                                  | Forces the final response to conform to a JSON Schema                                                                                                                                                                      |
| `-o file`                                                      | Writes the final message to disk                                                                                                                                                                                           |
| `codex exec resume --last "fix the race conditions you found"` | Continues a previous run, for two-stage pipelines                                                                                                                                                                          |
| `--ephemeral`                                                  | Skips persisting session files                                                                                                                                                                                             |
| `--ignore-user-config`, `--ignore-rules`                       | Isolate automation from local setup                                                                                                                                                                                        |
| `--skip-git-repo-check`                                        | Overrides the require-a-git-repo safety check                                                                                                                                                                              |

Keep the API key out of the job environment

In CI, never set the API key as a job-level env var where repository-controlled code runs. Set `CODEX_API_KEY` inline for the single invocation. Better, use the [GitHub Action](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#codex-github-action), which proxies the key.

______________________________________________________________________

**Same habit in Claude Code:** [3. Close the Loop: Hooks and Verification](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/index.md) · **Previous:** [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/index.md) · **Next:** [4. Work With a Spec: Skills and Plugins](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/index.md)
