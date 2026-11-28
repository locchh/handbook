# 2. Plan vs. Execute: Permissions

Decide how much Codex may do on its own before it stops to ask. Codex splits this into two separate settings. Understanding that split is the key to the tool.

At a glance

- `sandbox_mode` sets what commands can *technically* do. The OS enforces it.
- `approval_policy` sets *when* Codex stops and asks.
- The default preset, **Auto**, reads, edits, and runs in the workspace, and asks before going further.
- Network access is off by default. Constrain it with domain rules when you turn it on.
- Permission profiles (beta) combine filesystem and network rules, but don't mix them with `sandbox_mode`.
- `/plan` makes Codex propose a plan before touching anything.

## Two Dials, Not One

Claude Code folds "what can it do" and "when does it ask" into one [permission mode](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#permission-modes). Codex separates them. The separation is the single most useful thing to understand about the tool.

- **`sandbox_mode`** sets what commands can *technically* do. It is OS-enforced:

  - Seatbelt on macOS,
  - `bwrap` + `seccomp` on Linux and WSL2,
  - a native sandbox on Windows.

  The sandbox applies to *spawned commands too*. `git`, package managers, and test runners all inherit it.

- **`approval_policy`** sets when Codex must *stop and ask* before crossing a boundary.

| `sandbox_mode`       | What commands can do                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| `read-only`          | Read files and run commands within the read-only boundary; writes require approval                     |
| `workspace-write`    | Read everywhere, write inside the workspace, run routine local commands. The default low-friction mode |
| `danger-full-access` | No filesystem or network boundary at all                                                               |

| `approval_policy` | When Codex asks                                            |
| ----------------- | ---------------------------------------------------------- |
| `on-request`      | Works inside the sandbox freely; asks only to go beyond it |
| `never`           | Never asks; makes a best effort within the sandbox you set |

The `untrusted` approval policy is retired

`approval_policy = "untrusted"` no longer works.

- For cautious interactive use, choose `read-only` with `on-request`.
- To mark a repository untrusted, use its separate `projects.<path>.trust_level` setting.
- Granular approval policies can keep selected prompt categories interactive and reject others automatically.

[Migration guide](https://learn.chatgpt.com/docs/agent-approvals-security#migrate-from-the-retired-untrusted-approval-policy)

How the two dials decide what happens to an action:

```
flowchart TD
    A[Codex wants to run an action] --> B{Inside the current<br/>sandbox boundary?}
    B -- yes --> C[Runs immediately<br/>no prompt]
    B -- no --> D{approval_policy}
    D -- never --> E[Fails inside the sandbox<br/>Codex tries another way]
    D -- "on-request" --> F{approvals_reviewer}
    F -- user --> G[You approve or deny]
    F -- auto_review --> H[Reviewer agent decides<br/>see Auto-Review]
```

The reviewer agent is covered in [Auto-Review](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#auto-review).

The common combinations:

| Intent                  | Flags / config                                                         | Effect                                                                          |
| ----------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Auto** (the preset)   | no flags, or `--sandbox workspace-write --ask-for-approval on-request` | Read, edit, and run in the workspace; ask to go outside it or touch the network |
| Safe read-only browsing | `--sandbox read-only --ask-for-approval on-request`                    | Read and run commands within the read-only boundary; ask to cross it            |
| Read-only CI            | `--sandbox read-only --ask-for-approval never`                         | Read-only, never prompts                                                        |
| Auto-review mode        | add `-c approvals_reviewer=auto_review`                                | Same boundary; a reviewer agent handles eligible prompts                        |
| Dangerous full access   | `--dangerously-bypass-approvals-and-sandbox` (alias `--yolo`)          | No sandbox, no approvals. Not recommended                                       |

`--yolo` removes both dials

`--dangerously-bypass-approvals-and-sandbox` (alias `--yolo`) means no sandbox and no approvals. It is not recommended. See [Use `--yolo` Only in Containers You Can Burn](https://locchh.github.io/handbook/ai/tool_tip/codex/sharp_edges/#use-yolo-only-in-containers-you-can-burn).

### Choosing and Changing the Posture

- On launch, Codex recommends **Auto** for version-controlled folders and `read-only` for everything else.
- It may hold `read-only` until you explicitly trust the directory.
- The workspace includes the current directory and temp directories like `/tmp`. Check with `/status`.
- Change the posture mid-session with **`/permissions`**.
- Need to write in one more place? Prefer `--add-dir` over escalating to full access.

Save recurring postures as profiles. This one is selected with `codex --profile full_auto`:

```
# ~/.codex/full_auto.config.toml
approval_policy = "on-request"
sandbox_mode = "workspace-write"
```

Protected paths

Within writable roots, **`.git`, `.codex`, `.agents`, and `.aws` stay read-only** when present. This protects Git metadata, agent configuration, skills, and local AWS settings. It doesn't protect every instruction file elsewhere in the repository.

Test what the sandbox would do to any command, without involving the agent:

```
codex sandbox linux -- npm run build      # also: codex sandbox macos / windows
```

## Network Access

The default sandbox keeps command network access **off**. Turn it on in config:

```
[sandbox_workspace_write]
network_access = true
```

When it's on, constrain it with the network proxy feature. Its domain rules work like this:

- Rules are allowlist-first.
- `deny` always beats `allow`.
- `*.example.com` matches subdomains.
- `**.example.com` matches the apex plus subdomains.
- Local/private destinations are blocked by default, as a DNS-rebinding defense.

```
[features.network_proxy]
enabled = true
domains = { "api.openai.com" = "allow", "example.com" = "deny" }
```

Web search is a separate, safer channel. Set it with `web_search`:

| Value                    | Behavior                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| `"cached"` (the default) | Serves results from an OpenAI-maintained index rather than live pages. This reduces prompt-injection exposure |
| `"live"` (or `--search`) | Fetches fresh pages                                                                                           |
| `"indexed"`              | Gates external access through the index                                                                       |
| `"disabled"`             | Turns the tool off                                                                                            |

Under `--yolo`, web search defaults to live.

## Permission Profiles (Beta)

Permission profiles are the newer, unified alternative to `sandbox_mode` + `sandbox_workspace_write`. A profile is a named least-privilege policy that combines filesystem rules and network rules.

Beta

Permission profiles are in beta.

- Built-ins: `:read-only`, `:workspace`, and `:danger-full-access`.
- Custom profiles live under `[permissions.<name>]`.
- Select one with `default_permissions`.

The two systems don't compose

If `sandbox_mode` appears anywhere, Codex uses the older settings.

```
default_permissions = "project-edit"

[permissions.project-edit]
extends = ":workspace"            # inherit baseline protections

[permissions.project-edit.filesystem.":workspace_roots"]
"**/*.env" = "deny"               # workspace stays writable, env files unreadable

[permissions.project-edit.network]
enabled = true

[permissions.project-edit.network.domains]
"api.openai.com" = "allow"
```

How filesystem entries resolve:

- Each entry takes `read`, `write`, or `deny`.
- More specific paths override broader ones.
- At equal specificity, `deny > write > read`.

So a profile can grant a writable workspace and still carve out `.env` files. It can also deny `~/Documents` while reopening `~/Documents/codex`.

Special path tokens: `:root`, `:minimal` (paths common tools need), `:workspace_roots`, `:tmpdir`, `:slash_tmp`.

Prefer `extends` over building from scratch, so baseline protections carry forward. [Docs](https://learn.chatgpt.com/docs/permissions)

## Plan Mode

**`/plan`** switches the chat to plan mode. Codex proposes an execution plan before touching anything. An inline prompt works: `/plan Propose a migration plan for this service`.

When the outcome itself is fuzzy, the docs suggest this pattern:

1. Start with `/plan`.
1. Ask Codex to interview you and turn the answers into a goal with measurable criteria.
1. Feed the result to [`/goal`](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/#goal-mode).

**`/personality`** adjusts communication style (`friendly`, `pragmatic`, `none`) without touching your instructions. Use it when you want terser plans, not different behavior.

Claude Code: [Plan Mode and Extended Thinking](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#plan-mode-and-extended-thinking)

______________________________________________________________________

**Same habit in Claude Code:** [2. Plan vs. Execute: Permissions](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/index.md) · **Previous:** [1. Manage Context](https://locchh.github.io/handbook/ai/tool_tip/codex/context/index.md) · **Next:** [3. Close the Loop: Hooks and Verification](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/index.md)
