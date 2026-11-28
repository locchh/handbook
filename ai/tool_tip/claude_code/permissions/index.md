# 2. Plan vs. Execute: Permissions

Some tasks want a plan first. Others want you to start and correct as you go. Permission modes are how you tell Claude which kind of task this is.

At a glance

- Six permission modes trade convenience against oversight.
- `Shift+Tab` cycles modes. Memorise it.
- Start features in plan mode. It is the cheapest place to catch a wrong approach.
- Read the thinking blocks and interrupt early when Claude guesses.
- Auto mode skips prompts, with a classifier model checking each risky action.
- Allow, ask, and deny rules in `settings.json` set what needs approval.

## Permission Modes

Each mode makes a different trade between convenience and oversight.

| #   | Mode                | What Claude can do without asking          | Best for                                    |
| --- | ------------------- | ------------------------------------------ | ------------------------------------------- |
| 01  | `default`           | Read files                                 | Getting started, sensitive work             |
| 02  | `plan`              | Read files                                 | Exploring a codebase, planning a refactor   |
| 03  | `acceptEdits`       | Read and edit files                        | Iterating on code you're reviewing          |
| 04  | `dontAsk`           | Only pre-approved tools                    | Locked-down environments                    |
| 05  | `auto`              | All actions, with background safety checks | Long-running tasks, reducing prompt fatigue |
| 06  | `bypassPermissions` | All actions, no checks                     | Isolated containers and VMs only            |

Start a session in a given mode:

```
claude --permission-mode plan
```

**`Shift+Tab` cycles through the modes.** The current mode shows in the status bar. Memorise this shortcut; you'll use it constantly.

Not every mode is in the cycle:

- `dontAsk` never appears.
- `bypassPermissions` only appears if you started the session with `--permission-mode bypassPermissions`, `--dangerously-skip-permissions`, or `--allow-dangerously-skip-permissions`.
- `auto` only joins the cycle after `--enable-auto-mode`.

The `--permission-mode` flag also accepts `delegate`.

`bypassPermissions` runs everything with no checks

Use `bypassPermissions` and `--dangerously-skip-permissions` only in isolated containers and VMs. See [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/claude_code/sharp_edges/index.md).

Codex: [Two Dials, Not One](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one).

## Plan Mode and Extended Thinking

**Start features in plan mode.** Press `Shift+Tab` twice. Claude can read but not execute, so it explores the problem without side effects. This is the cheapest place to catch a wrong approach. `Ctrl+G` opens the plan in your editor so you can view and revise it.

**Extended thinking** goes deeper on a single turn.

| To                                        | Do this                     |
| ----------------------------------------- | --------------------------- |
| Force extended thinking                   | Say *"think hard"*          |
| See the reasoning (toggle verbose output) | `Ctrl+O` (`Cmd+O` on macOS) |
| Toggle extended thinking directly         | `Option+T` / `Alt+T`        |

**Read the thinking blocks.** Phrases like "I assume…" or "I'm not sure…" are your cue to course-correct. Do it *before* Claude commits to the wrong path. Interrupting at that moment costs a sentence. Interrupting after costs a rollback.

Codex: [Plan Mode](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#plan-mode).

## Auto Mode

Auto mode lets Claude execute without permission prompts. A separate classifier model, Claude Sonnet 4.6, reviews the conversation before each action. It blocks actions that:

- escalate beyond the task scope
- target infrastructure it doesn't recognise as trusted
- look driven by hostile content found in a file or web page

[Blog](https://claude.com/blog/auto-mode) · [Docs](https://code.claude.com/docs/en/permission-modes#eliminate-prompts-with-auto-mode)

```
claude --enable-auto-mode
```

Each action goes through a fixed decision order. The first match wins:

1. Actions matching your allow or deny rules resolve immediately.
1. Read-only actions and file edits in your working directory are auto-approved.
1. Everything else goes to the classifier.
1. If the classifier blocks, Claude receives the reason and tries another approach.

```
flowchart TD
    A[Action] --> B{Matches an allow<br/>or deny rule?}
    B -- yes --> R[Resolve immediately]
    B -- no --> C{Read-only, or file edit<br/>in working directory?}
    C -- yes --> OK[Auto-approved]
    C -- no --> D{Classifier}
    D -- allows --> RUN[Runs]
    D -- blocks --> E[Claude gets the reason<br/>and tries another approach]
```

## Permission Rules

`/permissions` lists every permission rule and the `settings.json` file it came from. There are three kinds:

| Kind      | Effect                                        |
| --------- | --------------------------------------------- |
| **Allow** | Claude uses the tool without manual approval. |
| **Ask**   | Claude prompts for confirmation each time.    |
| **Deny**  | Claude can't use the tool at all.             |

Example `settings.json` with allow and deny rules

```
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm run test *)",
      "Read(~/.zshrc)"
    ],
    "deny": [
      "Bash(curl *)",
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)"
    ]
  }
}
```

To see which tools need permission by default, see [The Tools It Runs With](https://locchh.github.io/handbook/ai/tool_tip/claude_code/harness/#the-tools-it-runs-with).

______________________________________________________________________

**Same habit in Codex:** [2. Plan vs. Execute](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/index.md) · **Previous:** [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/index.md) · **Next:** [3. Close the Loop: Hooks and Verification](https://locchh.github.io/handbook/ai/tool_tip/claude_code/loops/index.md)
