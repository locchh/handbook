# 1. Manage Context

Keep what the agent sees small, accurate, and close to the code it governs. Codex gives you three tools for this: `AGENTS.md` instruction files, optional memories, and session commands that keep the main chat clean.

At a glance

- `AGENTS.md` files merge from global → project root → current directory. Closer files win.
- The combined instructions stop at **32 KiB** by default (`project_doc_max_bytes`).
- Maintain `AGENTS.md` as a feedback loop: each repeated mistake or PR comment becomes a rule.
- Memories are **off** by default. They are a recall layer, not a rules channel.
- Keep the main thread clean with `/compact`, `/new`, `/side`, `/fork`, and subagents for noisy work.

## AGENTS.md

Codex reads `AGENTS.md` files before doing any work. The file plays the same role as `CLAUDE.md` in Claude Code: an onboarding guide for the agent. It uses an [open format](https://agents.md) that other tools also honor.

Run `/init` to generate a scaffold from the current directory.

Claude Code: [`CLAUDE.md`](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/#claudemd)

### How Discovery Works

Codex builds one instruction chain per run. In the TUI, that means one chain per launched session.

1. **Global scope:** in `CODEX_HOME`, Codex reads `AGENTS.override.md` if present, else `AGENTS.md`. It takes the first non-empty file only. The override file is for temporary global changes. Delete it to restore the base.
1. **Project scope:** Codex walks from the project root (typically the git root) *down* to the current working directory. In each directory it checks for `AGENTS.override.md`, then `AGENTS.md`, then any names in `project_doc_fallback_filenames`. It takes at most one file per directory.
1. **Merge:** the files are concatenated root-down. Files closer to your working directory appear later in the prompt and override earlier guidance.

```
flowchart LR
    G[Global<br/>CODEX_HOME] --> R[Project root]
    R --> N[Nested dirs]
    N --> W[Current dir]
    W --> M[One merged chain<br/>closest file last]
```

Empty files are skipped. Discovery stops adding files once the combined size hits `project_doc_max_bytes`, **32 KiB by default**. When you hit it, raise the limit or split guidance across nested directories.

Two knobs worth knowing:

```
# ~/.codex/config.toml
project_doc_fallback_filenames = ["TEAM_GUIDE.md", ".agents.md"]
project_doc_max_bytes = 65536
```

If your repo already has a `TEAM_GUIDE.md`, the fallback list makes Codex treat it as instructions. No rename is needed.

### What Goes In It

Keep it small, and split it by audience:

| File       | What it carries                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------- |
| **Global** | How Codex communicates with *you*: review style, verbosity, defaults                                                |
| **Repo**   | Team and codebase rules: build and test commands, review expectations, conventions, directory-specific instructions |

The docs frame maintenance as a feedback loop. It is the best single habit on this page:

| When you see…                     | Do this                                                                                                                                                |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Repeated mistakes**             | Add a rule.                                                                                                                                            |
| **Right files, too much reading** | Add routing guidance: which directories and files to prioritize.                                                                                       |
| **Recurring PR feedback**         | Codify it once instead of typing it again.                                                                                                             |
| **You correct Codex**             | Tell it to update `AGENTS.md` itself so the fix persists. In a GitHub PR comment, `@codex add this to AGENTS.md` delegates the update to a cloud chat. |

Pair the file with infrastructure that *enforces* what it says: pre-commit hooks, linters, type checkers. Then the system prevents recurring mistakes instead of only describing them.

A `## Code Review Rules` section in the `AGENTS.md` closest to the governed code customizes [GitHub PR reviews](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#github-codex-review). See [Code Review Rules](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#code-review-rules) for rule-writing guidance.

### Verify and Debug

- `codex --ask-for-approval never "Summarize the current instructions."`: Codex should quote your files in precedence order.
- `codex --cd subdir --ask-for-approval never "Show which instruction files are active."`: confirms nested overrides.
- For an audit trail, `codex -c log_dir=./.codex-log` enables a plaintext TUI log. It lists the loaded instruction files.
- There's no cache to clear. The chain is rebuilt on every run. If guidance looks wrong, hunt for an `AGENTS.override.md` higher in the tree.

## Memories

Memories are the counterpart to Claude Code's [auto memory](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/#auto-memory), with the opposite default: **off**.

Experimental

Memories are experimental and off by default.

Turn them on in either place:

Desktop app

Go to **Settings > Personalization**.

config.toml

```
[features]
memories = true
```

Once enabled, Codex turns useful context from eligible prior chats into local memory files under `~/.codex/memories/`. The files hold summaries, durable entries, recent inputs, and supporting evidence.

How memory generation behaves:

- It skips active or short-lived sessions.
- It redacts secrets from generated fields.
- It updates in the background after a chat has been idle, not immediately at chat end.
- It skips a pass when your remaining rate limit is below a threshold. Memory generation never spends quota you're about to need.

How to control it:

- **`/memories`** in a session controls the current chat. It sets whether the chat can *use* existing memories and whether it can *feed* future ones. Chat-level choices don't change global settings.
- Config keys:
  - `memories.generate_memories`
  - `memories.use_memories`
  - `memories.disable_on_external_context`: keeps chats that used MCP/web search out of memory generation
  - `memories.min_rate_limit_remaining_percent`
  - model overrides `memories.extract_model` / `memories.consolidation_model`

Memories are generated state

Inspect the files, but don't hand-edit them as your control surface. Keep required team guidance in `AGENTS.md`. Memories are a recall layer, not a rules channel.

## Session Hygiene

Codex's docs state the reason plainly. Flooding the main chat with exploration notes, test logs, and stack traces causes two problems:

- **Context pollution:** it buries the requirements and decisions that matter.
- **Context rot:** performance degrades as the window fills.

Everything in this section keeps the main thread clean.

### Check Where You Are

| Command       | What it does                                                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/status`** | Shows the active model, approval policy, writable roots, and current token usage. It is Claude Code's `/context` plus `/permissions` in one view. |
| **`/usage`**  | Shows daily/weekly/cumulative token activity.                                                                                                     |
| **`/diff`**   | Shows the git diff, including untracked files.                                                                                                    |
| **`/model`**  | Switches model and reasoning effort.                                                                                                              |

### Shrink or Restart the Chat

| Command        | What it does                                                                      |
| -------------- | --------------------------------------------------------------------------------- |
| **`/compact`** | Summarizes the visible chat to free tokens while keeping key points.              |
| **`/new`**     | Starts a fresh chat in the same CLI session.                                      |
| **`/clear`**   | Same as `/new`, *and* clears the terminal. Name it inline: `/clear release prep`. |
| `Ctrl+L`       | Only wipes the screen. The chat stays.                                            |

### Branch, Resume, and Find Sessions

| Command                        | What it does                                                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/side`** (alias `/btw`)     | Opens an ephemeral side chat for a focused question. The main transcript is not disturbed. The parent's status stays visible, so you can see if it's still running. |
| **`/fork`**                    | Clones the current chat under a fresh ID to explore an alternative.                                                                                                 |
| `codex fork`                   | Forks a saved session (with `--last` or the picker).                                                                                                                |
| **`Esc Esc`** (empty composer) | Edits your previous message and forks from that point. This is the conversation-level undo.                                                                         |
| **`/resume`**                  | Reopens a saved chat.                                                                                                                                               |
| `codex resume`                 | Scopes `--last` to the current directory unless you pass `--all`.                                                                                                   |
| `codex archive <SESSION>`      | Hides a session from the picker without deleting the transcript.                                                                                                    |
| `codex delete`                 | Removes a session permanently.                                                                                                                                      |
| **`/rename`**                  | Names sessions so you can find them.                                                                                                                                |

### Steer and Add Context

- **Steer without restarting:** press `Enter` while Codex works to inject instructions into the current turn. Press `Tab` to queue a follow-up prompt or slash command for the next turn.
- **`/mention <path>`** attaches a file. Typing `@` searches the workspace for a path.
- **`!command`** runs a shell command under the current sandbox and adds its output to context.
- **`/copy`** or `Ctrl+O` copies the latest completed response.
- **Images:** `codex --image error.png` passes a screenshot with the first prompt. You can also paste one into the composer.

Delegate the noise

Read-heavy work belongs in [subagents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#subagents): exploration, tests, triage, log analysis. Subagents return summaries instead of raw output.

______________________________________________________________________

**Same habit in Claude Code:** [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/index.md) · **Previous:** [The Harness](https://locchh.github.io/handbook/ai/tool_tip/codex/harness/index.md) · **Next:** [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/index.md)
