# 6. Reach Outside the Repo

Connect Codex to the tools and places where work happens: MCP servers, code review, GitHub, Slack, Linear, your phone, and security scanning. This page also covers model choice and speed tiers.

At a glance

- MCP config is shared across CLI, IDE extension, and desktop app. Codex adds per-server tool allowlists and approval modes.
- `/review` and `codex review` review a diff without changing your working tree.
- `@codex review` on a GitHub PR flags only P0/P1 issues. Tune it with a `## Code Review Rules` section in `AGENTS.md`.
- `openai/codex-action@v1` runs `codex exec` in GitHub Actions without exposing your API key to the job.
- Codex Security scans repositories via plugins, a CLI, an SDK, or a CI Action.
- Fast and Ultrafast tiers trade credits for speed.

## MCP

Local Codex clients connect to MCP servers directly. The configuration is shared across CLI, IDE extension, and desktop app.

```
codex mcp add context7 -- npx -y @upstash/context7-mcp
codex mcp add my-server --env API_KEY=xxx -- npx my-mcp-server
codex mcp list
codex mcp login <server-name>     # OAuth, streamable HTTP servers only
```

Claude Code: [MCP](https://locchh.github.io/handbook/ai/tool_tip/claude_code/integrations/#mcp)

### Server Config

In `config.toml`, each server is a `[mcp_servers.<name>]` table.

| Server type     | Keys                                                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| STDIO           | `command`, `args`, `env`, `env_vars`, `cwd`                                                                                                                                                      |
| Streamable HTTP | `url` plus auth options: `bearer_token_env_var`, `http_headers`, `env_http_headers`, OAuth by default, or `auth = "chatgpt"` to ride the current ChatGPT session for trusted first-party servers |

### Per-Server Policy

Claude Code doesn't have per-server *policy* controls. Codex does:

```
[mcp_servers.chrome_devtools]
url = "http://localhost:3000/mcp"
enabled_tools = ["open", "screenshot"]      # tool allowlist
disabled_tools = ["screenshot"]             # deny, applied after allow
default_tools_approval_mode = "prompt"      # auto | prompt | writes | approve
startup_timeout_sec = 20
tool_timeout_sec = 45
required = true                             # fail startup if it can't initialize

[mcp_servers.chrome_devtools.tools.open]
approval_mode = "approve"                   # per-tool override
```

- `writes` prompts only for tools not marked read-only.
- Codex reads a server's MCP `instructions` field as server-wide guidance. If you build servers, keep the first 512 characters self-contained.
- Plugin-bundled servers are configured under `plugins.<plugin>.mcp_servers.<server>`.
- In a session, `/mcp` lists what's connected (`/mcp verbose` for diagnostics).
- `/apps` browses connector-backed apps and inserts them as `$app-slug`.

Useful servers named in the docs:

- [OpenAI Docs MCP](https://developers.openai.com/learn/docs-mcp)
- [Context7](https://github.com/upstash/context7)
- Figma
- [Playwright](https://www.npmjs.com/package/@playwright/mcp)
- [Chrome DevTools](https://github.com/ChromeDevTools/chrome-devtools-mcp/)
- Sentry
- [GitHub](https://github.com/github/github-mcp-server)

## Code Review, Local

`/review` starts a dedicated reviewer. It reads a diff and reports prioritized findings **without changing your working tree**.

| Scope                                               | Interactive (`/review`) | Non-interactive               |
| --------------------------------------------------- | ----------------------- | ----------------------------- |
| Against a base branch (merge-base diff)             | ✓                       | `codex review --base main`    |
| Uncommitted changes (staged + unstaged + untracked) | ✓                       | `codex review --uncommitted`  |
| A specific commit                                   | ✓                       | `codex review --commit <sha>` |
| Custom instructions                                 | ✓                       | —                             |

- The non-interactive command takes one target only.
- Set `review_model` in `config.toml` to review with a different model than the session.
- If you then ask Codex to apply the fixes, normal sandbox and approval rules apply.

## GitHub: `@codex review`

First, set up [Codex cloud](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#codex-cloud) and enable **Code review** for the repository in [Codex settings](https://chatgpt.com/codex/settings/code-review). Then:

- **`@codex review`** as a PR comment: Codex reacts 👀 and posts a standard GitHub review. It deliberately flags **only P0/P1 issues**, so comments stay high-signal. For a one-off focus: `@codex review for issues in the database migration`.
- **Automatic reviews** on every new PR: a settings toggle.
- **`@codex fix the P1 issue`**: starts a cloud chat with the PR as context. It can push a fix to the branch. Any other `@codex <task>` comment does the same for arbitrary work.
- **`@codex security review`** (research preview): runs the deeper security pass. Findings post to the PR, with a full report in the task's Security Report tab.

Claude Code: [GitHub](https://locchh.github.io/handbook/ai/tool_tip/claude_code/integrations/#github)

### Code Review Rules

Customize reviews with a `## Code Review Rules` section in the `AGENTS.md` nearest the governed code.

- Put repository-wide checks at the root.
- Nest service-specific checks next to the service.

Rule-writing guidance from the docs:

- Focus on consequential, repo-specific behavior.
- State the safe path or exception, so Codex can tell a real issue from expected behavior.
- Prefer outcomes over function names.
- Leave formatting and lint to CI.

Start with two or three rules. Run a review on a representative PR, and prune what produces noise.

```
## Code Review Rules

### Experiment cohorts

- Do not filter treatment comparisons on post-exposure behavior, including
  conversion or retention.
  Safe path: build cohorts from assignment or exposure; report conversion as
  an outcome.
```

## Codex GitHub Action

[`openai/codex-action@v1`](https://github.com/openai/codex-action) runs `codex exec` inside GitHub Actions. It:

1. installs the CLI,
1. starts a Responses API proxy, so your `OPENAI_API_KEY` never sits in the job environment,
1. executes your `prompt` or `prompt-file`.

Inputs map to exec options: `model`, `effort`, `sandbox`, `codex-args`, `output-file`, `codex-version`, `codex-home`. The final message surfaces as the `final-message` output.

### Privilege Management

Privilege management is the point of the action:

| Setting                                    | Effect                                        |
| ------------------------------------------ | --------------------------------------------- |
| `safety-strategy: drop-sudo` (the default) | Irreversibly removes `sudo` before Codex runs |
| `unprivileged-user`                        | Runs Codex as a dedicated account             |
| `allow-users` / `allow-bots`               | Restrict who can trigger the workflow         |

The documented CI-autofix pattern splits the work into two jobs:

1. The Codex job gets `contents: read` only. It serializes its diff as a patch artifact.
1. A separate job with write permissions, but no API key, applies the patch and opens the PR.

Sanitize PR-sourced prompts

Sanitize PR-sourced prompt inputs, hidden HTML comments included, before feeding them to the agent.

## Slack, Linear, and Your Phone

Slack

1. Install the app from [connector settings](https://chatgpt.com/codex/settings/connectors).
1. Mention `@Codex` in a channel or thread with a prompt.

Codex reads thread history for context. It picks the best-matching cloud environment, falling back to your most recent. It replies with a chat link and results. Pin a repo inline: `@Codex fix the above in openai/codex`.

Linear

- Assign an issue to Codex like a teammate, or mention `@Codex` in a comment.
- Progress lands in the issue's Activity feed.
- Triage rules can auto-delegate new issues to Codex.

Codex Remote (phone)

Drive tasks on your own connected computer from the ChatGPT mobile app: start tasks, follow progress, approve commands, review diffs.

1. Pair via **Settings > Connections > Control this Mac or PC**.
1. Scan the QR code.

`codex remote-control start`/`stop`/`pair` manage the local daemon.

## Codex Security

[Codex Security](https://learn.chatgpt.com/docs/security) investigates vulnerabilities, records evidence and coverage, and supports remediation. Choose the entry point that fits your workflow:

| Entry point                                                                    | Use                                                                                       |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Local **Codex Security** plugin                                                | Scan and investigate interactively in CLI or the desktop Security workbench               |
| **Codex Security Cloud** plugin                                                | Scan connected GitHub repositories and monitor commits; separate plugin, research preview |
| **CLI** from [openai/codex-security](https://github.com/openai/codex-security) | Repeatable repository, path, and diff scans from a terminal or CI                         |
| **TypeScript SDK**                                                             | Integrate structured scans and findings into an application                               |

### Interactive Scan

1. Open `/plugins` and install **Codex Security**.
1. Start `/new`.
1. Ask for a scan:

```
Run a Codex Security scan on this repository, focusing on authentication and
authorization. Return the saved report, source evidence, and coverage limits.
```

The initial scan keeps source unchanged. Review a finding before requesting a patch and fix verification. [Plugin quickstart](https://learn.chatgpt.com/docs/security/plugin)

### Standalone CLI

Prerequisites:

- Node.js 24 or 26, or 22.13.0+ within 22.x.
- Python 3.10+. `tomli` is also needed on Python 3.10.
- Scans using OpenAI inference require Codex Security access. Some work also requires Trusted Access for Cyber.

No interactive approvals

The CLI uses your OS permissions without interactive approvals. [CLI prerequisites](https://learn.chatgpt.com/docs/security/cli)

```
npx @openai/codex-security --version
npx @openai/codex-security login

# Save the report outside the repository. Dry-run checks local inputs only.
npx @openai/codex-security scan . --auth chatgpt \
  --output-dir ../codex-security-results --dry-run
npx @openai/codex-security scan . --auth chatgpt \
  --output-dir ../codex-security-results

# Alternatives: selected paths, committed changes, or a deeper investigation.
npx @openai/codex-security scan . --path src/auth --path src/api
npx @openai/codex-security scan . --diff origin/main
npx @openai/codex-security scan . --mode deep
```

Global installation (`npm install --global @openai/codex-security`) provides both `codex-security` and `cs`. Use the full name if `cs` conflicts with another tool. The repository also documents policy drafts, validation, patching, SARIF export, and SDK examples. [Project README](https://github.com/openai/codex-security#quick-start)

### Reading Results

1. Read `report.md`.
1. Confirm completion in `scan-manifest.json`.
1. Inspect `coverage.json` alongside `findings.json`.

Exit 0 is not a clean bill of health

Exit `0` doesn't imply complete coverage or no vulnerabilities. Findings fail a scan only when they meet a configured severity threshold. Input and execution failures use a separate exit code. [Results and exit codes](https://learn.chatgpt.com/docs/security/cli#review-the-results)

### In CI

The dedicated **Codex Security Action** in `openai/codex-security` supports repository and pull-request scans, reports, and SARIF.

1. Begin with advisory findings.
1. Set `fail-on-severity` after assessing quality and coverage.
1. Pin the Action release and follow its runner and authentication setup.

This is a separate integration from the general-purpose `openai/codex-action`. [GitHub Actions guide](https://learn.chatgpt.com/docs/security/cli/ci/github), [CI/CD overview](https://learn.chatgpt.com/docs/security/cli/ci)

## Models, Fast Mode, and Ultrafast

### Models

Switch models with `/model`, `--model`/`-m`, or `codex exec -m gpt-6.1-sol "..."`.

Current guidance:

- GPT-6.1 Sol for complex coding, when available,
- Luna for focused work,
- Astra for demanding tasks.

Model access and reasoning levels vary by plan, client, and workspace settings. [Selection guide](https://learn.chatgpt.com/docs/model-selection)

### Speed Tiers

| Tier          | How to get it                                                                                                                  | Included subscription usage | Purchased credits and Enterprise pay-as-you-go |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------- | ---------------------------------------------- |
| **Fast**      | `/fast` changes the service tier for a supported model. Persist with `service_tier = "fast"` and `[features] fast_mode = true` | 2.5× Standard               | 2×                                             |
| **Ultrafast** | GPT-6 Astra and GPT-6.1 Sol on Pro $500 and eligible Enterprise/Edu plans                                                      | 8× Standard                 | 6×                                             |

- Ultrafast availability and residency rules differ by model.
- With an API key, API token pricing applies instead of ChatGPT credit multipliers.

[Speed and billing](https://learn.chatgpt.com/docs/agent-configuration/speed)

______________________________________________________________________

**Same habit in Claude Code:** [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/claude_code/integrations/index.md) · **Previous:** [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/index.md) · **Next:** [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/codex/sharp_edges/index.md)
