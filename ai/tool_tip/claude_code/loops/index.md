# 3. Close the Loop: Hooks and Verification

Give the agent verifiers (tests, linters, type checks, builds) and it checks its own work instead of coming back to you. This is the single highest-return investment of all the habits. The mechanism for it is hooks.

At a glance

- Hooks are shell commands or LLM prompts that run automatically at points in Claude Code's lifecycle.
- `CLAUDE.md` is guidance. Hooks are enforcement.
- A hook blocks an action by exiting with code 2 and writing the reason to stderr.
- Real test, lint, and typecheck commands in `CLAUDE.md` are reported to give a 2–3× quality gain.
- Static analysers and security scanners add backpressure that tests don't.
- `/goal` keeps the agent working until a completion condition holds.

## Hooks

[Hooks](https://code.claude.com/docs/en/hooks) are shell commands or LLM prompts that execute automatically at points in Claude Code's lifecycle.

- `PreToolUse` fires before an action and can block it.
- `PostToolUse` fires after.

To create one, run `/hooks` for the interactive menu. It is the fastest way. You can also edit `.claude/settings.json` directly.

Guidance vs. enforcement

**CLAUDE.md is guidance, hooks are enforcement.** Claude can forget a rule it reads when the context is under pressure. A hook cannot be forgotten.

Codex: [Hooks](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#hooks).

### Hook Events

| Event                               | When it fires                                   |
| ----------------------------------- | ----------------------------------------------- |
| `SessionStart`                      | A session begins or resumes                     |
| `UserPromptSubmit`                  | You submit a prompt, before Claude processes it |
| `PreToolUse`                        | Before a tool call executes — can block it      |
| `PermissionRequest`                 | A permission dialog appears                     |
| `PostToolUse`                       | After a tool call succeeds                      |
| `PostToolUseFailure`                | After a tool call fails                         |
| `Notification`                      | Claude Code sends a notification                |
| `SubagentStart` / `SubagentStop`    | A subagent is spawned / finishes                |
| `Stop`                              | Claude finishes responding                      |
| `TeammateIdle`                      | An agent-team teammate goes idle                |
| `TaskCompleted`                     | A task is marked completed                      |
| `ConfigChange`                      | A configuration file changes during a session   |
| `WorktreeCreate` / `WorktreeRemove` | A worktree is created / removed                 |
| `PreCompact`                        | Before context compaction                       |
| `SessionEnd`                        | A session terminates                            |

### Hook Types

| Type      | Description                                                                                                      |
| --------- | ---------------------------------------------------------------------------------------------------------------- |
| `command` | Run a shell command                                                                                              |
| `prompt`  | A single LLM call to evaluate a condition — returns `{"ok": true/false, "reason": "..."}`. Uses Haiku by default |
| `agent`   | A subagent with tool access for multi-step verification, up to 50 turns                                          |

Fields common to all three:

| Field           | Required | Description                                                                       |
| --------------- | -------- | --------------------------------------------------------------------------------- |
| `type`          | Yes      | `"command"`, `"prompt"`, or `"agent"`                                             |
| `timeout`       | No       | Seconds before cancelling. Defaults: 600 for command, 30 for prompt, 60 for agent |
| `statusMessage` | No       | Custom spinner message while the hook runs                                        |
| `once`          | No       | If true, runs once per session then is removed. Skills only, not agents           |

### How a Hook Signals

Claude Code passes event data as JSON on stdin. Your script reads it, acts, and then signals with its exit code:

| Exit code | Effect                                                                                   |
| --------- | ---------------------------------------------------------------------------------------- |
| **0**     | Proceed. For `UserPromptSubmit` and `SessionStart`, stdout is added to Claude's context. |
| **2**     | Block the action. Write a reason to stderr. Claude receives it as feedback.              |
| **Other** | Proceed. stderr is logged only.                                                          |

For structured control, exit 0 and print JSON to stdout:

```
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Use rg instead of grep"
  }
}
```

`permissionDecision` accepts `"allow"`, `"deny"`, or `"ask"`.

### Matchers

Without a matcher, a hook fires on every occurrence of its event. Matchers are regex patterns that narrow it:

| Event                                            | Matches on                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------- |
| `PreToolUse`, `PostToolUse`, `PermissionRequest` | Tool name — `Bash`, `Edit\|Write`, `mcp__.*`                     |
| `SessionStart`                                   | How the session started: `startup`, `resume`, `clear`, `compact` |
| `SessionEnd`                                     | Reason: `clear`, `logout`, `prompt_input_exit`, `other`          |
| `Notification`                                   | Type: `permission_prompt`, `idle_prompt`, `auth_success`         |
| `PreCompact`                                     | Trigger: `manual`, `auto`                                        |
| `ConfigChange`                                   | Source: `user_settings`, `project_settings`, `skills`            |

MCP tools follow the `mcp__<server>__<tool>` naming, so you can match them too:

Matching MCP tools

```
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "mcp__memory__.*",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Memory operation initiated' >> ~/mcp-operations.log"
          }
        ]
      },
      {
        "matcher": "mcp__.*__write.*",
        "hooks": [
          {
            "type": "command",
            "command": "/home/user/scripts/validate-mcp-write.py"
          }
        ]
      }
    ]
  }
}
```

### Where Hooks Live

| Location                      | Scope                         | Shareable                           |
| ----------------------------- | ----------------------------- | ----------------------------------- |
| `~/.claude/settings.json`     | All your projects             | No — local to your machine          |
| `.claude/settings.json`       | A single project              | Yes — commit it                     |
| `.claude/settings.local.json` | A single project              | No — gitignored                     |
| Managed policy settings       | Organisation-wide             | Yes — admin-controlled              |
| Plugin `hooks/hooks.json`     | When the plugin is enabled    | Yes — bundled with the plugin       |
| Skill or agent frontmatter    | While the component is active | Yes — defined in the component file |

### Worked Examples

| Example                                      | Event          | Hook type |
| -------------------------------------------- | -------------- | --------- |
| Desktop notification when Claude needs input | `Notification` | `command` |
| Auto-format after every edit                 | `PostToolUse`  | `command` |
| Log every Bash command                       | `PostToolUse`  | `command` |
| Block edits to protected files               | `PreToolUse`   | `command` |
| Re-inject context after compaction           | `SessionStart` | `command` |
| Audit configuration changes                  | `ConfigChange` | `command` |
| Judgment instead of rules                    | `Stop`         | `prompt`  |
| Verification that needs tools                | `Stop`         | `agent`   |

Open an example to see its config.

Desktop notification when Claude needs input

Get notified so you can switch to other work while Claude runs, instead of watching the terminal. Add to `~/.claude/settings.json`:

```
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "notify-send 'Claude Code' 'Claude Code needs your attention'"
          }
        ]
      }
    ]
  }
}
```

Auto-format after every edit

This catches the CI edge cases, so ugly code never gets committed. Add to `.claude/settings.json`:

```
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.file_path' | xargs npx prettier --write"
          }
        ]
      }
    ]
  }
}
```

Log every Bash command

A cheap audit trail:

```
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "type": "command",
            "command": "jq -r '.tool_input.command' >> ~/.claude/command-log.txt"
          }
        ]
      }
    ]
  }
}
```

Block edits to protected files

A `PreToolUse` guardrail for destructive operations.

1. Create `.claude/hooks/protect-files.sh`:

   ```
   #!/bin/bash
   INPUT=$(cat)
   FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

   PROTECTED_PATTERNS=(".env" "package-lock.json" ".git/")

   for pattern in "${PROTECTED_PATTERNS[@]}"; do
     if [[ "$FILE_PATH" == *"$pattern"* ]]; then
       echo "Blocked: $FILE_PATH matches protected pattern '$pattern'" >&2
       exit 2
     fi
   done

   exit 0
   ```

1. Make it executable with `chmod +x .claude/hooks/protect-files.sh`.

1. Register it:

   ```
   {
     "hooks": {
       "PreToolUse": [
         {
           "matcher": "Edit|Write",
           "hooks": [
             {
               "type": "command",
               "command": "\"$CLAUDE_PROJECT_DIR\"/.claude/hooks/protect-files.sh"
             }
           ]
         }
       ]
     }
   }
   ```

Re-inject context after compaction

This runs after `/compact`, so the rules that got summarised away come back:

```
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "compact",
        "hooks": [
          {
            "type": "command",
            "command": "echo 'Reminder: use Bun, not npm. Run bun test before committing. Current sprint: auth refactor.'"
          }
        ]
      }
    ]
  }
}
```

Audit configuration changes

```
{
  "hooks": {
    "ConfigChange": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "jq -c '{timestamp: now | todate, source: .source, file: .file_path}' >> ~/claude-config-audit.log"
          }
        ]
      }
    ]
  }
}
```

Judgment instead of rules

Some decisions are beyond a regex. For those, a `prompt` hook asks a model:

```
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "prompt",
            "prompt": "Check if all tasks are complete. If not, respond with {\"ok\": false, \"reason\": \"what remains to be done\"}."
          }
        ]
      }
    ]
  }
}
```

Verification that needs tools

An `agent` hook spawns a subagent that can read files and run commands:

```
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "agent",
            "prompt": "Verify that all unit tests pass. Run the test suite and check the results. $ARGUMENTS",
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

### Hook Tips

- Use `jq` to parse the JSON input. Install it with `brew install jq` / `apt-get install jq`.
- Make hook scripts executable: `chmod +x .claude/hooks/my-hook.sh`.
- Toggle verbose mode with `Ctrl+O` to see hook output in the transcript.
- Avoid unconditional `echo` in `~/.zshrc` or `~/.bashrc`. It contaminates hook JSON. Guard it: `if [[ $- == *i* ]]; then echo "..."; fi`.
- To prevent infinite loops in `Stop` hooks, check `stop_hook_active` in the input. Exit 0 if it's `true`.

## Verification as Backpressure

Hooks are the trigger. The checks they run are the substance.

Put the real test, lint, and typecheck commands in `CLAUDE.md`. That alone is reported to give a **2–3× improvement in output quality**. It turns "looks right" into "passes".

The framing worth keeping is *backpressure*: downstream checks reject invalid output and push back on the generator.

- Tests, linters, type checks, and builds are all backpressure.
- So are static analysers and security scanners. They catch a different class of problem than a test suite.

| Tool                                                                           | Focus                                            |
| ------------------------------------------------------------------------------ | ------------------------------------------------ |
| [Ruff](https://github.com/astral-sh/ruff)                                      | Fast Python linting and formatting               |
| [mypy](https://mypy.readthedocs.io/en/stable/)                                 | Python static type checking                      |
| [PMD](https://github.com/pmd/pmd)                                              | Multi-language static analysis for common flaws  |
| [Semgrep](https://github.com/semgrep/semgrep)                                  | Pattern-based static analysis, easy custom rules |
| [CodeQL](https://codeql.github.com/)                                           | Query-based semantic code analysis               |
| [SonarQube](https://www.sonarqube.org/)                                        | Continuous code quality and security inspection  |
| [Veracode](https://www.veracode.com/)                                          | Application security testing platform            |
| [Coverity](https://www.blackduck.com/static-analysis-tools-sast/coverity.html) | Static analysis for defects and security issues  |
| [Black Duck](https://www.blackduck.com/)                                       | Open-source composition and licence analysis     |

**In this handbook:** [Tools → Code Quality](https://locchh.github.io/handbook/software/tool_tip/tools/index.md) and [Code Review](https://locchh.github.io/handbook/software/process/code_review/index.md).

## `/goal`

`/goal` sets a **completion condition** for the session. After each turn, a small fast model checks whether the condition holds. If it doesn't, the agent takes another turn instead of returning to you. The active goal appears in the status line.

Requirements

- Requires v2.1.139 or later.
- It is built on the hooks system, so it needs workspace trust.
- It is unavailable if `disableAllHooks` or `allowManagedHooksOnly` is set.

[Docs](https://code.claude.com/docs/en/goal)

```
/goal all tests in test/auth pass and lint is clean
```

Use it for long-horizon tasks with a clear definition of done, such as "all tests green" or "the endpoint returns 200". These are tasks where you'd otherwise babysit each step.

See also [The Ralph Loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ralph_loop/index.md). Codex: [Goal Mode](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#goal-mode).

______________________________________________________________________

**Same habit in Codex:** [3. Close the Loop](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/index.md) · **Previous:** [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/index.md) · **Next:** [4. Work With a Spec: Skills and Plugins](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/index.md)
