# 7. Avoid the Sharp Edges

These are the failure modes worth designing against, in rough order of how expensive they are. Most of them come down to one point: make the bad outcome cheap to undo.

!!! abstract "At a glance"
    - Git is the safety net. Commit often, and before big or risky changes.
    - Use `--dangerously-skip-permissions` only where you can destroy everything and start over.
    - Skipping prompts doesn't have to mean skipping rules. Allowlists still apply.
    - Enforce limits with deny rules and hooks. CLAUDE.md alone is guidance, not enforcement.
    - MCP servers, agent teams, and workflows are wasteful by default. Scope them tight.

| Sharp edge | Defence |
|---|---|
| Losing work you can't get back | [Git is the safety net](#git-is-the-safety-net) |
| An unattended agent in an environment you can't rebuild | [Skip permissions only in throwaway environments](#skip-permissions-only-in-throwaway-environments) |
| Skipping prompts also skips your rules | [Combine skip with allowlists](#combine-skip-with-allowlists) |
| An agent reaching a production database | [Keep production out of reach](#keep-production-out-of-reach) |
| Edits to `.env`, lockfiles, or `.git/` | [Protect the files that shouldn't move](#protect-the-files-that-shouldnt-move) |
| A runaway token bill | [Watch the token bill](#watch-the-token-bill) |
| A bloated CLAUDE.md | [Don't over-instruct](#dont-over-instruct) |

## Git Is the Safety Net

- Commit often.
- Think about commits before coding. Make them atomic and narrative.
- Commit before big changes and before risky ones.
- Revert when needed. `/rewind` restores code, conversation, or both (see [Session Hygiene](context.md#session-hygiene)).

!!! tip "The one point"
    Everything else on this page is a smaller version of this one: make the bad outcome cheap to undo.

**In this handbook:** [Git](../../../software/process/git.md).

## Skip Permissions Only in Throwaway Environments

!!! danger "`--dangerously-skip-permissions`"
    This flag is for throwaway environments: a Docker container, an unpushed branch, anywhere you can blow the whole thing away.

The rule of thumb is simple. If you can't destroy it and start over, don't let the agent run unattended in it.

## Combine Skip With Allowlists

Even under `--dangerously-skip-permissions`, `/permissions` still defines what's allowed. Bypassing prompts doesn't have to mean bypassing rules.

See [Permission Rules](permissions.md#permission-rules).

## Keep Production Out of Reach

The canonical sharp edge is an agent reaching a production database.

The enforcement is deny rules and `PreToolUse` hooks (a hook that runs before each tool call). CLAUDE.md alone is not enforcement, because guidance can be forgotten under context pressure.

See [Permission Rules](permissions.md#permission-rules) and [Hooks](loops.md#hooks).

## Protect the Files That Shouldn't Move

Protect `.env`, lockfiles, and `.git/`. A `PreToolUse` hook that exits 2 on a protected path takes a few lines. It stops a whole class of accident.

See the [worked example](loops.md#worked-examples).

## Watch the Token Bill

Three features cost a lot:

| Feature | Cost |
|---|---|
| [MCP servers](integrations.md#mcp) | Context on every request |
| [Agent teams](multi_agent.md#agent-teams) | A full Claude instance per teammate |
| [Workflows](multi_agent.md#dynamic-workflows-and-ultracode) | Up to a thousand agents in one run |

All three are worth it sometimes and wasteful by default. Scope them tight, and check `/context` and `/usage`.

## Don't Over-Instruct

Instruction overload is a real failure mode. A bloated CLAUDE.md degrades adherence to its own contents. Quality over quantity.

See [Keeping It Small](context.md#keeping-it-small).

---

**Same habit in Codex:** [7. Avoid the Sharp Edges](../codex/sharp_edges.md) · **Previous:** [6. Reach Outside the Repo](integrations.md) · **Next:** [Keeping Up](ecosystem.md)
