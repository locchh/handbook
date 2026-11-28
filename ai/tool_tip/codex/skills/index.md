# 4. Work With a Spec: Skills and Plugins

Turn what you repeat into durable artifacts the agent can reuse. In Codex, you write workflows as skills and share them as plugins.

Codex's ladder of durable artifacts:

| You have…                      | Make it a…                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| A workflow you repeat          | [Skill](#skills)                                                                                                |
| A workflow you distribute      | [Plugin](#plugins)                                                                                              |
| Standards to enforce in review | `AGENTS.md` [review rules](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#code-review-rules) |

The skill format is an open standard. So the specs and Ralph-style loops from the [Claude Code pages](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#spec-driven-development) port over nearly verbatim.

At a glance

- A skill is a folder with a `SKILL.md`. Only its name, description, and path load up front.
- The initial skills list is capped at 2% of the context window. Front-load trigger words in descriptions.
- Invoke a skill with `$skill-name` or `/skills`, or let Codex pick it from the description.
- Skills load from repo, user, admin, and system scopes.
- Plugins bundle skills, connectors, MCP servers, and hooks. One directory serves both ChatGPT and Codex.
- Start with a skill. Make it a plugin when you want to share, bundle, or attach connectors.

## Skills

A skill is a directory with a `SKILL.md`. The file needs `name` and `description` frontmatter. The folder can also hold optional `scripts/`, `references/`, `assets/`, and an `agents/openai.yaml`.

```
---
name: commit
description: Stage and commit changes in semantic groups. Use when the user wants to commit, organize commits, or clean up a branch before pushing.
---

1. Do not run `git add .`. Stage files in logical groups by purpose.
2. Group into separate commits: feat → test → docs → refactor → chore.
3. Write concise commit messages that match the change scope.
4. Keep each commit focused and reviewable.
```

Claude Code: [Skills](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#skills)

### Progressive Disclosure, With a Hard Budget

Codex loads skills in stages:

1. At start, it sees each skill's name, description, and path.
1. The full `SKILL.md` loads only when a skill is chosen.
1. References and scripts load only when needed.

The initial list is capped at **2% of the context window** (8,000 characters if unknown). When the list is too big, descriptions get shortened first. Then skills drop from the list with a warning.

Front-load trigger words

Put trigger words early in descriptions, so a shortened description still matches.

### Invocation

- **Explicit:** use `/skills`, or type `$` to mention one (`$skill-name`).
- **Implicit:** Codex picks a skill when your task matches its description.

To make a skill explicit-only, set `allow_implicit_invocation: false` in `openai.yaml`.

### Where They Load From

| Scope    | Location                                                | Use                                                                           |
| -------- | ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `REPO`   | `.agents/skills` in cwd, parent dirs, and the repo root | Team skills checked in. Root skills apply everywhere, nested ones to a module |
| `USER`   | `~/.agents/skills`                                      | Your skills, all repositories                                                 |
| `ADMIN`  | `/etc/codex/skills`                                     | Machine-wide defaults, SDK scripts                                            |
| `SYSTEM` | Bundled with Codex                                      | `$skill-creator`, plan skills, etc.                                           |

- Symlinked skill folders work.
- Same-name skills aren't merged. Both appear in selectors.
- Codex detects skill changes automatically.

Disable a skill without deleting it:

```
[[skills.config]]
path = "/path/to/skill/SKILL.md"
enabled = false
```

### Authoring

There are three ways to author a skill:

| Way                         | How it works                                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `$skill-creator`            | Interviews you: what it does, when it triggers, instruction-only or scripted                                                  |
| **Record & Replay** (macOS) | Watches you demonstrate the workflow once and drafts the skill from the recording. Best for stable, show-don't-tell processes |
| By hand                     | Write the folder yourself                                                                                                     |

`$skill-installer linear` pulls curated skills from [openai/skills](https://github.com/openai/skills).

### Optional Metadata

`agents/openai.yaml` adds a display name, icons, and **tool dependencies**. Tool dependencies are the interesting part. Declare the MCP server a skill needs, and Codex can install and wire it automatically:

```
policy:
  allow_implicit_invocation: false

dependencies:
  tools:
    - type: "mcp"
      value: "openaiDeveloperDocs"
      transport: "streamable_http"
      url: "https://developers.openai.com/mcp"
```

### Best Practices

Per the docs:

- One job per skill.
- Instructions over scripts, unless you need determinism or external tooling.
- Imperative steps with explicit inputs and outputs.
- Test prompts against the description to confirm triggering.

Custom prompts are deprecated

Custom prompts, the older mechanism, are deprecated in favor of skills.

## Plugins

Plugins are the distribution unit. Skills remain the authoring format. Plugins are what you install.

- One **universal plugin directory** is shared between ChatGPT and Codex. Publish once and it's discoverable in both.
- A plugin can bundle skills, connectors, MCP servers, browser extensions, hooks, and scheduled-task templates.

Claude Code: [Plugins](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#plugins)

### Use

- `/plugins` opens the CLI browser. It is grouped by marketplace. `Space` toggles an installed plugin.
- Plugins work in the desktop app and CLI, not the IDE extension.
- Bundled skills appear in new sessions after install.
- Plugin capabilities run under your sandbox and approval policy.

### Build

`$plugin-creator` scaffolds the manifest and folder. It can also add a local marketplace entry for testing.

A minimal plugin by hand

```
meeting-follow-up/
├── .codex-plugin/
│   └── plugin.json
└── skills/
    └── meeting-follow-up/
        └── SKILL.md
```

```
{
  "name": "meeting-follow-up",
  "version": "1.0.0",
  "description": "Turn meeting notes into decisions and next steps",
  "skills": "./skills/"
}
```

### Distribute

- `codex plugin marketplace add owner/repo` registers a marketplace source. It also takes `owner/repo@ref`, git URLs, or local directories.
- `codex plugin add/list/remove` manage installs.
- All of these take `--json` for automation.

Start with a skill while iterating. Make it a plugin when you want to share, bundle, or attach connectors. [Builder docs](https://developers.openai.com/plugins)

A notable first-party plugin is **[Codex Security](https://locchh.github.io/handbook/ai/tool_tip/codex/integrations/#codex-security)**. It adds repository scans, evidence-backed findings, and fix verification. Its standalone CLI and SDK support repeatable scans outside a chat.

______________________________________________________________________

**Same habit in Claude Code:** [4. Work With a Spec: Skills and Plugins](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/index.md) · **Previous:** [3. Close the Loop: Hooks and Verification](https://locchh.github.io/handbook/ai/tool_tip/codex/loops/index.md) · **Next:** [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/index.md)
