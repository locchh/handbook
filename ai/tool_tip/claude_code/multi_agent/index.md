# 5. Orchestrate Multiple Agents

Claude Code can split work across several agents. This page covers the four mechanisms and when to pick each one.

At a glance

- The four mechanisms, in ascending order of independence: **subagents** report to you, **teammates** talk to each other, **workflows** fan out and merge, **worktrees** keep files from colliding.
- Subagents exist for context isolation. Your main conversation only receives their summary.
- Agent teams are experimental. Teammates have their own context windows and message each other.
- Dynamic workflows can run up to 1,000 agents per run. Token use spikes, so scope tightly.
- Git worktrees give each parallel session its own copy of the files. `claude --worktree` sets one up for you.

| Mechanism         | How the agents relate     | Section                                                               |
| ----------------- | ------------------------- | --------------------------------------------------------------------- |
| Subagents         | Report to you             | [Subagents](#subagents)                                               |
| Agent teams       | Talk to each other        | [Agent Teams](#agent-teams)                                           |
| Dynamic workflows | Fan out and merge         | [Dynamic Workflows and `ultracode`](#dynamic-workflows-and-ultracode) |
| Worktrees         | Keep files from colliding | [Worktrees](#worktrees)                                               |

## Subagents

A subagent is a specialised assistant that Claude delegates an isolated task to. Define one at either scope:

- **Project scope:** `.claude/agents/`
- **User scope:** `~/.claude/agents/`

Use `/agents` to generate them with Claude, or write the markdown files by hand.

The point is context isolation. `Task()` spawns a clone with a fresh context window. The clone may read dozens of files and run extensive searches. Your main conversation only receives the summary.

When you create one with Claude, you only need a clean description of two things: what the subagent does, and which tools it gets. Claude generates the rest.

Tool access can be scoped to any of these:

- read-only tools
- edit tools
- execution tools
- MCP tools
- other tools
- everything

Related: [Subagent Memory](https://locchh.github.io/handbook/ai/tool_tip/claude_code/context/#subagent-memory) and [Running a Skill in a Subagent](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#running-a-skill-in-a-subagent). Codex: [Subagents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#subagents).

## Agent Teams

Agent teams coordinate multiple Claude Code instances.

- One session is the **team lead**. It coordinates work, assigns tasks, and synthesises results.
- **Teammates** work independently, each in its own context window. They communicate directly with each other.
- Unlike with subagents, you can also talk to individual teammates directly, without going through the lead.

Experimental

Agent teams are experimental and disabled by default. You turn them on with `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS` (see [Enable Teams and Split Panes](#enable-teams-and-split-panes)).

**When to use them:**

- **Research and review:** several teammates investigate different aspects simultaneously.
- **New modules or features:** each teammate owns a separate piece without conflicts.
- **Debugging with competing hypotheses:** test different theories in parallel.
- **Cross-layer coordination:** frontend, backend, and tests owned by different teammates.

**Two lighter alternatives:**

- **Subagents**, for parallel work that doesn't need inter-agent coordination.
- **Manual parallel sessions** in git worktrees, when you'd rather coordinate yourself.

A team consists of:

| Component     | Role                                                                                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Team lead** | The main session that creates the team, spawns teammates, and coordinates. Config at `~/.claude/teams/{team-name}/config.json` |
| **Teammates** | Separate Claude Code instances, each working on assigned tasks                                                                 |
| **Task list** | Shared work items teammates claim and complete, at `~/.claude/tasks/{team-name}/`                                              |
| **Mailbox**   | The messaging system between agents                                                                                            |

Display is one of two modes:

- **In-process:** all teammates in the same session.
- **Split panes:** each teammate in its own pane.

Setting up a team takes five steps:

1. [Enable teams and split panes.](#enable-teams-and-split-panes)
1. [Start a tmux session.](#start-a-tmux-session)
1. [Launch Claude Code.](#launch-claude-code)
1. [Create the team.](#create-the-team)
1. [Clean up.](#clean-up)

### Enable Teams and Split Panes

```
cat > ~/.claude/settings.json <<EOF
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  },
  "preference": {
    "tmuxSplitPanes": true
  }
}
EOF
```

Split-pane mode needs [tmux](https://github.com/tmux/tmux/wiki) (a terminal multiplexer), or iTerm2 with the [it2](https://github.com/mkusaka/it2) CLI:

```
sudo apt install -y tmux
tmux --help
# it2 is iTerm2-on-macOS only; on Linux, tmux is sufficient
```

### Start a tmux Session

```
tmux new-session -s <session_name>
```

### Launch Claude Code

Teammates start with the lead's permission settings.

Teammates inherit `--dangerously-skip-permissions`

If the lead runs with `--dangerously-skip-permissions`, so do all teammates.

You can change an individual teammate's mode after spawning. You can't set per-teammate modes at spawn time. Modes are explained in [Permission Modes](https://locchh.github.io/handbook/ai/tool_tip/claude_code/permissions/#permission-modes).

### Create the Team

Describe the task and the team structure in natural language:

```
I'm designing a CLI tool that helps developers track TODO comments across
their codebase. Create an agent team to explore this from different angles: one
teammate on UX, one on technical architecture, one playing devil's advocate.
Use model Haiku for each teammate.
```

That example works because the three roles are independent. They can explore without waiting on each other.

Claude then:

1. creates the team with a shared task list
1. spawns a teammate per perspective
1. has them explore
1. synthesises the findings
1. attempts to clean up when finished

What a teammate knows

Each teammate has its own context window. On spawn it loads the same project context as a regular session (CLAUDE.md, MCP servers, skills), plus the lead's spawn prompt.

**The lead's conversation history does not carry over.**

**Messaging** comes in two forms:

| Form          | Sends to              | Note                                      |
| ------------- | --------------------- | ----------------------------------------- |
| **message**   | One specific teammate |                                           |
| **broadcast** | All teammates at once | Use sparingly. Cost scales with team size |

**Tasks** are either assigned by the lead explicitly, or self-claimed. A teammate that finishes picks up the next unassigned, unblocked task on its own.

### Clean Up

Ask in plain language:

```
Ask the researcher teammate to shut down
Clean up the team
```

Then kill the tmux session:

```
tmux ls
tmux kill-session -t <session-name>
```

**In this handbook:** [tmux](https://locchh.github.io/handbook/software/tool_tip/tmux/index.md).

## Dynamic Workflows and `ultracode`

A **dynamic workflow** is a JavaScript orchestration script that Claude writes and a runtime executes. It fans out tens to hundreds of parallel subagents. They verify and refute each other before results reach you.

The script (its loops, fan-out, dependencies) is generated per task. Once approved, it runs deterministically.

Availability

Shipped with Opus 4.8 as a research preview. Needs Claude Code v2.1.154 or later. On by default for Max and Team plans; off for Pro and Enterprise. [Blog](https://claude.com/blog/introducing-dynamic-workflows-in-claude-code)

Where it sits among the neighbours it's easy to confuse it with:

|                | What it is                               | How many agents                   | Do they talk?                                  |
| -------------- | ---------------------------------------- | --------------------------------- | ---------------------------------------------- |
| **Skill**      | A saved recipe Claude follows            | 0 extra — the same agent reads it | —                                              |
| **Subagent**   | One helper sent off for a side task      | 1                                 | Reports back once, then done                   |
| **Agent team** | A small crew with named roles            | A few                             | Yes — they message each other                  |
| **Workflow**   | Claude writes code that runs many agents | Up to 1,000                       | No — they work alone, results merge at the end |

A skill is a recipe, so it can run inside any of the others. For more look-alike features, see [Telling Similar Features Apart](https://locchh.github.io/handbook/ai/tool_tip/claude_code/harness/#telling-similar-features-apart).

### Workflows vs. `ultracode`

**`ultracode` is not a synonym for workflows.**

- **Workflows** are the *capability*: the orchestration engine.
- **`ultracode`** is a *session setting*. It sets effort to `xhigh` and lets Claude decide on its own when to spin up a workflow.

So there are two ways to start using workflows:

- **Manual:** ask Claude to create one.
- **Automatic:** turn on `ultracode`.

You can run workflows without `ultracode`.

`ultracode` is not an effort level itself. The effort levels are `low / medium / high / xhigh / max`, with `high` the 4.8 default. It is also distinct from `ultrathink`, which deepens reasoning for one turn with no orchestration.

| Trigger                                   | Workflow?                                   | Effort           |
| ----------------------------------------- | ------------------------------------------- | ---------------- |
| `workflow` keyword / "create a workflow…" | Manual                                      | Unchanged        |
| `/effort xhigh`                           | No                                          | xhigh            |
| `/effort ultracode`                       | **Automatic, when Claude judges it useful** | xhigh            |
| `ultrathink` keyword                      | No                                          | Deeper, one turn |

### The Flow

```
flowchart LR
    A[Claude plans] --> B["Shows the script for approval<br/>view raw / once / always / deny"]
    B --> C["Fans out<br/>up to 16 concurrent,<br/>1,000 per run"]
    C --> D[Independent agents verify]
    D --> E[Validated results merge]
```

1. Claude plans.
1. It shows the script for approval: view raw / once / always / deny.
1. It fans out, up to 16 concurrent and 1,000 per run.
1. Independent agents verify.
1. Validated results merge.

**`/workflows`** is the live monitor. It shows phases, agent counts, tokens, and elapsed time.

| Key | Action                                      |
| --- | ------------------------------------------- |
| `p` | Pause / resume                              |
| `x` | Stop                                        |
| `r` | Restart an agent                            |
| `s` | Save the run's script as a reusable command |

Watch out

One run spawns many agents, so token use spikes.

- Scope tightly.
- Run on a throwaway branch.
- For risky edits, use a two-stage pattern: read-only first, then apply.

### `/deep-research`

`/deep-research` is the built-in dynamic workflow that ships with the feature. It is the ready-made example of the engine.

```
/deep-research What changed in the Node.js permission model between v20 and v22?
```

Its stages:

1. **Fan out** into parallel web searches across several angles of the question, not one query.
1. **Fetch** the sources each search surfaces.
1. **Adversarially verify.** Independent agents cross-check and try to refute each claim, so a plausible-but-wrong source doesn't survive.
1. **Synthesize** the verified findings into one cited report.

Start here

`/deep-research` is the right starting point because it's bounded and read-only: web only, no file edits. You can watch how workflows behave and gauge token burn before pointing the engine at a codebase.

It works best for questions specific enough to research directly. If the ask is vague, narrow it first.

## Worktrees

Git worktrees let you check out multiple branches of one repository at the same time, in different folders.

That's what makes parallel Claude sessions safe. Each session gets its own copy of the files, while sharing repository history and remotes.

| Topic             | `git checkout` | `git worktree`           |
| ----------------- | -------------- | ------------------------ |
| HEADs             | One            | Multiple                 |
| Parallel branches | ❌             | ✅                       |
| Stash needed      | Often          | Rare                     |
| Context switching | High           | Low                      |
| Disk usage        | Low            | Low — objects are shared |
| Mental load       | Higher         | Lower                    |

### Plain Git

```
# Existing branch: git worktree add <folder> <branch>
git worktree add ../main-fix main

# New branch: git worktree add -b <branch> <folder>
git worktree add -b feature-payment ../feature-payment

cd ../feature-payment
# edit files
git add .
git commit -m "implement feature payment"

cd ../myapp
git merge feature-payment

git worktree list
git worktree remove ../main-fix
```

### With Claude Code

Claude Code wraps this with `--worktree`:

```
# Start Claude in a worktree named "feature-auth"
claude --worktree feature-auth

# Another session in a separate worktree
claude --worktree bugfix-123

# Omit the name and Claude generates a random one
claude --worktree
```

`claude --worktree feature-auth` is equivalent to one of these:

- `git worktree add -b feature-auth ../feature-auth main`
- `git worktree add ../feature-auth feature-auth`, if the branch already exists

What Claude Code does:

- creates worktrees at `<repo>/.claude/worktrees/<name>`
- branches from the default remote branch
- names the branch `worktree-<name>`

Other tools pick other homes:

| Tool        | Where worktrees live                                                             |
| ----------- | -------------------------------------------------------------------------------- |
| Claude Code | `<repo>/.claude/worktrees/<name>`                                                |
| Windsurf    | `~/.windsurf/worktrees/<repo_name>`                                              |
| Plain git   | Bookkeeping in `.git/worktrees/<name>`; the checkout lives wherever you point it |

Subagents can use worktree isolation too, so they work in parallel without conflicts:

```
Spawn 5 agents in parallel, each in its own isolated worktree, to handle these features
```

Other version control systems

Worktree isolation works with git by default. For SVN, Perforce, or Mercurial, configure [`WorktreeCreate` and `WorktreeRemove` hooks](https://code.claude.com/docs/en/hooks#worktreecreate) with custom creation and cleanup logic. They replace the default git behaviour when you use `--worktree`.

### The Manual Equivalent

Before the built-in support, the manual equivalent was:

```
git worktree add -b feature-x ../feature-x
cd ../feature-x
claude
# implement feature x
cd ../myapp
git merge feature-x
```

Codex: [Worktrees](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/#worktrees).

**In this handbook:** [Git](https://locchh.github.io/handbook/software/process/git/index.md).

______________________________________________________________________

**Same habit in Codex:** [5. Orchestrate Multiple Agents](https://locchh.github.io/handbook/ai/tool_tip/codex/multi_agent/index.md) · **Previous:** [4.1 The Ralph Loop](https://locchh.github.io/handbook/ai/tool_tip/claude_code/ralph_loop/index.md) · **Next:** [6. Reach Outside the Repo](https://locchh.github.io/handbook/ai/tool_tip/claude_code/integrations/index.md)
