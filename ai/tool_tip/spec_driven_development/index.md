# Spec-Driven Development with AI

**Spec-driven development (SDD)** means writing down what you want, in a form people can review, *before* anyone writes code. With an AI coding agent, the spec does a second job: it is context that survives across sessions and across agents.

```
Problem → Constraints → Specification → Plan → Tasks → Implementation → Verification
```

At a glance

- A spec says **what** must be true. The plan says **how** this codebase will do it.
- Size the spec to the risk. SDD does not mean "write a big document first".
- Four tools solve four different problems. Pick the one that matches yours, or use the tool-free loop below.
- Keep the spec up to date. A stale spec is worse than none, because it looks trustworthy.

For the agents these tools run on, see [The LLM Landscape → CLI Coding Agents](https://locchh.github.io/handbook/ai/basics/landscape/#cli-coding-agents). For day-to-day habits when pairing with an AI, see [Tips](https://locchh.github.io/handbook/software/tool_tip/tips/index.md). For how Claude Code and Codex use specs, see [Claude Code → Work With a Spec](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/index.md) and [Codex → Work With a Spec](https://locchh.github.io/handbook/ai/tool_tip/codex/skills/index.md).

## What the Spec Should Contain

| Part               | Question it answers                                       |
| ------------------ | --------------------------------------------------------- |
| **Outcome**        | What changes for the user or the system?                  |
| **Scope**          | What is in, and what is deliberately out?                 |
| **Constraints**    | Compatibility, security, performance, policy, deadlines?  |
| **Behavior**       | What happens in concrete examples and edge cases?         |
| **Interfaces**     | Which APIs, events, data models, and dependencies change? |
| **Verification**   | Which observable acceptance criteria prove it works?      |
| **Open questions** | Which decisions must a human make, not the agent?         |

The spec describes the problem and the contract. The implementation plan, written next, says how this codebase will meet it.

## Four Tooling Approaches

The four tools overlap, but each targets a different failure. Their features change quickly, so the table shows what each one is *designed* for, not a fixed feature list.

| Tool                            | Main focus                                                     | Process weight | Good fit                                                            |
| ------------------------------- | -------------------------------------------------------------- | -------------- | ------------------------------------------------------------------- |
| [**GSD Core**](#gsd-core)       | Fresh-context execution and saved phase state                  | Medium         | Long agent sessions; phased solo work                               |
| [**BMad Method**](#bmad-method) | A full delivery workflow with specialist roles                 | High           | Larger projects that need product, architecture, and test documents |
| [**Spec Kit**](#spec-kit)       | A clear path from principles to executable tasks               | Medium         | Teams that want explicit clarify and specify steps                  |
| [**Agent OS**](#agent-os)       | Finding the codebase's standards and feeding them to the agent | Low            | Existing repos where agent output is inconsistent                   |

## GSD Core

[GSD Core](https://github.com/open-gsd/gsd-core) runs work as a repeating loop: **discuss → plan → execute → verify → ship**. Heavy steps run in a fresh context, and state files carry decisions from one phase to the next.

- **Strength:** managing context and keeping phases connected.
- **Trade-off:** a strongly opinionated set of files and commands.

The project moved

The original `gsd-build/get-shit-done` repository was archived in June 2026. Development continues in `open-gsd/gsd-core`; follow that repository's install instructions.

## BMad Method

[BMad Method](https://github.com/bmad-code-org/BMAD-METHOD) covers a wider AI-assisted delivery lifecycle. It brings product, architecture, UX, development, and testing roles into the workflow, and scales the amount of process to the size of the work.

- **Strength:** complete planning and delivery coverage.
- **Trade-off:** more roles, documents, and decisions to manage.

Use it when coordination is worth the overhead. A small fix should not need an enterprise-style process.

## Spec Kit

[GitHub Spec Kit](https://github.com/github/spec-kit) puts the spec itself at the center. Its steps are: **project principles → specification → clarification → implementation plan → tasks → execution**.

- **Strength:** a clean split between *what is needed* and *how it will be built*.
- **Trade-off:** people still have to make the decisions. Structure alone doesn't produce a good spec.

A strong default when the main risk is **unclear requirements**, not running out of context.

## Agent OS

[Agent OS](https://github.com/buildermethods/agent-os) finds the conventions your codebase already follows and gives them to the agent while it shapes and implements a spec.

- **Strength:** light-weight; fits an established repository.
- **Trade-off:** not a full product or delivery lifecycle.

It combines well with another method. Standards answer "how do we work here?". A delivery method answers "how does this change go from idea to verified code?".

## The Tools Are Composable—but Cost Adds Up

Each tool covers one concern:

```
Standards       → Agent OS
Specification   → Spec Kit
Orchestration   → GSD Core or BMad Method
```

You can combine them, but each one adds words, files, commands, and upkeep. Start from your one clearest problem:

| If your problem is…                                           | Try         |
| ------------------------------------------------------------- | ----------- |
| The agent loses context                                       | GSD Core    |
| The project needs coordinated product and technical documents | BMad Method |
| Requirements stay unclear until someone starts coding         | Spec Kit    |
| Generated code ignores the repo's conventions                 | Agent OS    |

## A Tool-Independent SDD Loop

You get most of the benefit without installing anything:

1. Write a one-paragraph problem statement.
1. List what is in scope and what is out.
1. Add examples, failure cases, and acceptance criteria.
1. Read the repository and note the constraints that matter.
1. Settle the high-impact questions before planning.
1. Split the plan into tasks you can verify one by one.
1. Implement one task at a time.
1. Run the tests and compare the result with the acceptance criteria.
1. Update the spec if the intended behavior changed.

Don't skip step 9

A stale spec is worse than no spec, because it looks authoritative.

## Failure Modes

| Failure                             | What it looks like                                          |
| ----------------------------------- | ----------------------------------------------------------- |
| **Specification theater**           | Many documents, few real decisions                          |
| **Premature implementation detail** | The spec names files before anyone understands the codebase |
| **Unbounded scope**                 | Every nearby improvement joins the feature                  |
| **Agent-authored assumptions**      | Unanswered questions turn into confident requirements       |
| **No executable evidence**          | Acceptance criteria that can't be tested or observed        |
| **Stale artifacts**                 | The code changes, the spec stays frozen                     |

## Rule of Thumb

Write just enough spec to make the next expensive mistake visible before any code is written. People stay responsible for goals, trade-offs, and acceptance. Agents explore, draft, challenge, and execute within those decisions.
