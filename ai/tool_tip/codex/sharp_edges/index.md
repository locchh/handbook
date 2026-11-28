# 7. Avoid the Sharp Edges

Most Codex accidents come from a few predictable places: no file undo, a disabled sandbox, network access, secrets, and quiet cost growth. Each section below names one edge and the habit that avoids it.

At a glance

- Git is your only undo for files. Commit small and often.
- Use `--yolo` only inside a container you can throw away.
- Keep the protected paths (`.git`, `.codex`, `.agents`, `.aws`) read-only.
- Treat web results as untrusted. Prefer domain allowlists to blanket network access.
- Hooks and rules are guardrails. Real enforcement lives in the sandbox and managed policy.
- Subagents, auto-review, fast mode, and worktrees all multiply cost. Use them on purpose.

## Git Is the Safety Net

Git matters even more here than in Claude Code. Codex has no checkpoint/rewind for files. `Esc Esc` forks the *conversation*, not the working tree.

The docs' own guidance:

- Work on a feature branch, with `git status` clean, before delegating.
- Commit frequently, in small revertable increments.
- Treat Codex output like any other PR.
- Create checkpoints before and after a task.

`codex exec` refuses to run outside a git repository unless you explicitly pass `--skip-git-repo-check`.

## Use `--yolo` Only in Containers You Can Burn

`--dangerously-bypass-approvals-and-sandbox` (`--yolo`) removes both [dials](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one) at once.

Your host may not be able to run the Linux sandbox. Docker often blocks the needed namespaces. In that case, let the container be the boundary. The [secure devcontainer reference](https://github.com/openai/codex/tree/main/.devcontainer) ships an allowlist firewall.

A full-access container exposes your Codex credentials

Inside a full-access container, a malicious repo can exfiltrate anything present, *including your Codex credentials*.

## Protected Paths Are Load-Bearing

`.git`, `.codex`, `.agents`, and `.aws` stay read-only inside writable roots. These protections cover configuration and metadata under those paths. A root `AGENTS.md` is outside them. Keep the protections in place when changing access. See [Two Dials, Not One](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#two-dials-not-one).

## Prompt Injection Rides on Network Access

Cached web search exists to reduce exposure to live hostile pages. See [Network Access](https://locchh.github.io/handbook/ai/tool_tip/codex/permissions/#network-access).

- Treat all web results as untrusted.
- Prefer domain allowlists over blanket `network_access = true`.
- The local/private-network guard and DNS-rebinding checks are best-effort. Hostile-DNS scenarios need egress control at a lower layer.

## Secrets Discipline

- **Cloud:** in current cloud environments, a proxy substitutes network secrets for allowed HTTPS destinations. Setup-only secrets describe the legacy runtime. See [Codex Cloud](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#codex-cloud).
- **CI:** scope API keys to the invocation or Action step that needs them.
- **Auth file:** `~/.codex/auth.json` is a password.
- **Local commands:** `shell_environment_policy` filters which env vars spawned commands inherit. Automatic `KEY`/`SECRET`/`TOKEN` filtering is available but off by default. `ignore_default_excludes = false` turns it on.
- **Hooks:** don't return secrets in hook output either. Oversized output spills to disk.

## Hooks and Rules Are Guardrails, Not Guarantees

- Some tool paths bypass hooks, such as hosted tools like WebSearch.
- Untrusted projects skip project hooks/rules.
- Broad prefix rules erase the boundary auto-review guards.

Enforcement you must have belongs in the sandbox, permission profiles, and managed `requirements.toml`. See [Hooks](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#hooks) and [Rules](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#rules).

## Watch the Multipliers

| Feature                                                                                                       | What it multiplies               |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| [Subagents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#subagents)                       | Token spend, per parallel worker |
| [Auto-review](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#auto-review)                         | Model calls, per escalation      |
| [Fast mode](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#models-fast-mode-and-ultrafast) | Credit burn                      |
| [Worktrees](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#worktrees)                       | Disk use (auto-cleanup keeps 15) |

All are worth it when used deliberately. They are wasteful by default.

## Don't Over-Instruct

Three limits exist for one reason: context from many small sources adds up and degrades the model.

- The 32 KiB `AGENTS.md` cap ([How Discovery Works](https://locchh.github.io/handbook/ai/tool_tip/codex/context/#how-discovery-works)).
- The 2% skills-list budget ([Skills](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/#progressive-disclosure-with-a-hard-budget)).
- The 2,500-token hook-output limit ([Config Shape](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#config-shape)).

The docs repeat it: keep it small, and keep it close to the code it governs.

______________________________________________________________________

**Same habit in Claude Code:** [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/claude_code/sharp_edges/index.md) · **Previous:** [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/index.md) · **Next:** [Reference](https://locchh.github.io/handbook/ai/tool_tip/codex/reference/index.md)
