# Keeping Up

Agentic coding moves fast, so today's practice has a shelf life. The meta-skill is a routine for trying new tools and revising your workflow. That mostly means knowing where new things show up.

At a glance

- Skills, hooks, commands, and plugins show up first in community collections and marketplaces.
- [Claude Code Templates](#claude-code-templates) ships pre-built agents, commands, MCPs, settings, hooks, and skills that install with one `npx` command.
- Understand-Anything and Graphify both turn a codebase into a knowledge graph, using tree-sitter plus an LLM.
- Understand-Anything is the more polished **visual onboarding tool**. Graphify is the broader **graph-extraction engine**.

## Marketplaces and Collections

| Name                                                                       | What it is                                                                                         |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| [Superpowers](https://github.com/obra/superpowers)                         | A collection of skills for Claude Code                                                             |
| [Awesome Claude Skills](https://github.com/BehiSecc/awesome-claude-skills) | A curated list of Claude skills                                                                    |
| [awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | Curated skills, hooks, slash commands, agent orchestrators, applications, and plugins              |
| [SkillsMP](https://skillsmp.com/)                                          | A skills marketplace                                                                               |
| [Claude Marketplaces](https://claudemarketplaces.com/)                     | Browse and share Claude plugins                                                                    |
| [Clean Coder](https://blog.cleancoder.com/)                                | Not Claude-specific, but the source of a lot of the thinking about what "done" and "reviewed" mean |

To install from a marketplace inside Claude Code, run `/plugin`. See [Plugins](https://locchh.github.io/handbook/ai/tool_tip/claude_code/skills/#plugins).

## Claude Code Templates

[Claude Code Templates](https://www.aitmpl.com/) ships pre-built components that install and run immediately. [Docs](https://docs.aitmpl.com/introduction)

```
npx claude-code-templates@latest     # run once
npm install -g claude-code-templates # or install globally
```

It offers six component types:

| Type         | Count | Examples                                                                                                                                                                                                                  |
| ------------ | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agents**   | 400+  | Frontend/backend/fullstack developers, security auditors and penetration testers, infrastructure architects and deployment specialists, ML engineers and data scientists, technical writers and API documentation experts |
| **Commands** | 225+  | `/generate-tests`, `/optimize-bundle`, `/check-security`, `/setup-ci`                                                                                                                                                     |
| **MCPs**     | 65+   | GitHub, GitLab, Bitbucket; PostgreSQL, MySQL, MongoDB; Stripe, AWS, OpenAI; Docker, Kubernetes, Terraform                                                                                                                 |
| **Settings** | 60+   | Performance optimisation, memory management, timeout configuration, output formatting                                                                                                                                     |
| **Hooks**    | 45+   | Pre-commit validation, post-completion actions, error handling, custom notifications                                                                                                                                      |
| **Skills**   | 2700+ | PDF processing and generation, Excel automation, scientific computing, custom workflow templates                                                                                                                          |

**In this handbook:** [AI Tools](https://locchh.github.io/handbook/ai/tool_tip/tools/index.md) and [The LLM Landscape](https://locchh.github.io/handbook/ai/basics/landscape/index.md).

## Codebase Exploration: Understand-Anything vs. Graphify

[Understand-Anything](https://github.com/Lum1104/Understand-Anything) and [Graphify](https://github.com/safishamsi/graphify/tree/v8) both turn a codebase or corpus into an interactive **knowledge graph**. People and agents can then understand a large project without reading every file.

What they share:

- Both ship as plugins/skills for AI coding assistants.
- Both combine **tree-sitter static analysis with LLM semantic enrichment**. (Tree-sitter is a parser that builds a syntax tree of the code.)

They differ in stack and focus.

In short

Understand-Anything is the more polished **visual onboarding tool**. Graphify is the broader **graph-extraction engine**.

Understand-Anything

TypeScript monorepo, plugin-first, polished React dashboard.

- **Purpose:** a visual knowledge graph focused on onboarding and persona-adaptive exploration (Junior / PM / Expert views).
- **Stack:** TypeScript, pnpm monorepo, React 19 + React Flow + Zustand + TailwindCSS, Vite, `web-tree-sitter` (WASM), Zod, Fuse.js.
- **Structure:**
  - `packages/core`: analysis engine
  - `packages/dashboard`: React UI
  - `skills/`: `/understand*` commands
  - `agents/`: markdown agent prompts
- **How it runs:** `/understand` orchestrates a seven-phase multi-agent pipeline: scan → batch → analyse (up to 5 parallel agents) → assemble → architecture/layers → guided tour → review → save `knowledge-graph.json`. Then it launches the dashboard.
- **Distinctive:** guided learning tours, architectural layer detection, persona-adaptive UI, fingerprint-based incremental updates, multi-language localisation.

Graphify

Python, CLI-first, breadth of formats and integrations.

- **Purpose:** convert any folder (code, docs, papers, images, video/audio) into a queryable NetworkX graph. It adds community detection and a confidence-audit trail, where every edge is tagged EXTRACTED / INFERRED / AMBIGUOUS.
- **Stack:** Python 3.10+, NetworkX (Louvain/Leiden clustering), tree-sitter (30+ languages), datasketch + rapidfuzz for dedup, optional faster-whisper for video, MCP, Neo4j, and multi-backend LLM support (Claude, Gemini, OpenAI, Kimi, DeepSeek, Bedrock, Ollama).
- **Structure:** a flat module set in `/graphify`: `detect → extract → build → cluster → analyze → report → export`. Plus:
  - `serve.py`: MCP server
  - `prs.py`: GitHub PR dashboard
  - `watch.py`
  - `hooks.py`: git auto-rebuild
  - `llm.py`
  - `cache.py`
- **How it runs:** `graphify .` (or the `/graphify` skill) runs a three-pass pipeline: code AST → video/audio → docs/images via LLM subagents. Then it clusters, analyses god nodes and surprises, and exports `graph.json`, `graph.html`, `GRAPH_REPORT.md`, plus GraphML / Cypher / Obsidian vault / wiki.
- **Distinctive:** community detection, confidence scoring, multimodal ingest (PDF/image/video/URL), many LLM backends, an MCP query server, Neo4j/Obsidian/Gephi exports, GitHub PR-impact analysis.

|                       | Understand-Anything                 | Graphify                                   |
| --------------------- | ----------------------------------- | ------------------------------------------ |
| **Language**          | TypeScript (pnpm monorepo)          | Python                                     |
| **Primary interface** | Plugin + React dashboard            | CLI + skill + MCP server                   |
| **Input types**       | Code + docs/wikis                   | Code + docs + papers + images + video      |
| **Graph engine**      | Custom (Graphology / React Flow)    | NetworkX                                   |
| **Clustering**        | Layer detection                     | Louvain/Leiden communities                 |
| **LLM backends**      | Claude (agent-based)                | 7+ pluggable backends                      |
| **Standout feature**  | Guided tours, persona UI, dashboard | Confidence audit, multimodal, exports, MCP |
| **Incremental**       | Fingerprint diff                    | SHA256 cache + git hooks                   |

### How They Use Tree-sitter

Both use tree-sitter for the deterministic, structural parse: functions, classes, imports, call relationships. An LLM adds the semantic layer. They bind to tree-sitter differently:

|                        | Understand-Anything                                                          | Graphify                                                               |
| ---------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Binding**            | `web-tree-sitter` (WASM, runs in Node/browser)                               | Native Python tree-sitter bindings                                     |
| **Why**                | WASM avoids native-compilation pain on arm64/Node 24                         | Native parsers, standard CPython                                       |
| **Coverage**           | ~12+ languages plus custom parsers for config/infra (YAML, Dockerfile, SQL…) | 30+ language grammars                                                  |
| **Per-language logic** | AST "extractors" → GraphNode/GraphEdge                                       | Language extractors in `extract.py`                                    |
| **Role**               | Structure, import resolution, fingerprinting for incremental diffs           | Structure and the initial call graph (EXTRACTED edges, confidence 1.0) |

The shared design idea:

- **Tree-sitter** handles what must be exact and reproducible.
- **The LLM** handles interpretation: summaries, layers, domains, semantic relationships.

Graphify makes the split explicit. It tags tree-sitter edges `EXTRACTED` (confidence 1.0, free and local). It tags LLM-derived edges `INFERRED` or `AMBIGUOUS`, with a confidence score.

### Installation

Understand-Anything

Understand-Anything is plugin-first.

| Platform                  | How to install                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------- |
| Claude Code               | `/plugin marketplace add Lum1104/Understand-Anything`, then `/plugin install understand-anything` |
| Other agents              | The one-line installer below, with a platform name appended (`codex`, `gemini`, `opencode`)       |
| Windows                   | `install.ps1` via `iwr ... \| iex`                                                                |
| Cursor, VS Code + Copilot | Auto-discover by cloning the repo                                                                 |
| Copilot CLI               | `copilot plugin install Lum1104/Understand-Anything:understand-anything-plugin`                   |

The one-line installer:

```
curl -fsSL https://raw.githubusercontent.com/Lum1104/Understand-Anything/main/install.sh | bash
```

The installer clones to `~/.understand-anything/repo` and symlinks for the platform. Update with `./install.sh --update`.

Graphify

Graphify is a Python package.

1. Install the CLI with `uv tool install graphifyy` (recommended) or `pipx install graphifyy`.
1. Run `graphify install`. It drops the `/graphify` skill into your assistant.
   - Add `--platform codex|gemini|opencode|copilot|…` to pick the assistant.
   - Or add `--project` to scope it to the current repo.

Two names

The PyPI package is `graphifyy`, with a double y. The command stays `graphify`.

- On PowerShell, use `graphify .` rather than `/graphify .`.
- Avoid plain `pip install` on macOS and Windows. It can cause PATH and environment mismatches.

### Commands

| Understand-Anything                                   | Graphify                                           |
| ----------------------------------------------------- | -------------------------------------------------- |
| `/understand` — build graph + launch dashboard        | `/graphify .` — build a graph for a folder         |
| `/understand --language zh` — localised output        | `graphify query "..."` — query the graph           |
| `/understand --auto-update` — post-commit incremental | `graphify . --update` — incremental rebuild        |
| `/understand src/frontend` — scope to a path          | `graphify . --cluster-only` — re-cluster only      |
| `/understand-dashboard` — open the dashboard          | `graphify <github-url>` — clone and build          |
| `/understand-chat <question>` — ask about the code    | `graphify export callflow-html` — export views     |
| `/understand-diff` — impact of current changes        | `graphify install` — install the skill             |
| `/understand-explain <path>` — deep dive              | `python -m graphify.serve graph.json` — MCP server |
| `/understand-onboard` — onboarding guide              | `--watch` — auto-rebuild on file changes           |
| `/understand-domain` — business domains and flows     | `--wiki` — emit a crawlable wiki                   |
| `/understand-knowledge <wiki>` — analyse a wiki       |                                                    |

### Usage Cycles

**Understand-Anything:**

```
flowchart TD
    A[Install plugin] --> B["/understand"]
    B --> C[Multi-agent pipeline:<br/>scan → batch → analyze →<br/>architecture → tour → review]
    C --> D[knowledge-graph.json]
    D --> E["/understand-dashboard<br/>(auto-launches)"]
    E --> F{Explore}
    F --> G["/understand-chat — ask"]
    F --> H["/understand-explain — deep dive"]
    F --> I["/understand-domain — business view"]
    G & H & I --> J[Code changes / commit]
    J --> K{"--auto-update<br/>enabled?"}
    K -- yes --> L[Post-commit hook<br/>patches graph incrementally]
    K -- no --> B
    L --> E
    M[Branch change] --> N["/understand-diff<br/>impact analysis"]
    N --> F
```

**Graphify:**

```
flowchart TD
    A["uv tool install graphifyy"] --> B["graphify install (skill)"]
    B --> C["/graphify ."]
    C --> D[Pass 1: tree-sitter AST<br/>code structure, free/local]
    C --> E[Pass 2: video/audio<br/>whisper transcribe]
    C --> F[Pass 3: docs/PDFs/images<br/>LLM subagents]
    D & E & F --> G[build → cluster →<br/>analyze → report → export]
    G --> H[graph.json · graph.html ·<br/>GRAPH_REPORT.md]
    H --> I{Use the graph}
    I --> J["graphify query '...'"]
    I --> K[MCP server: agents query it]
    I --> L[Export: Obsidian/Neo4j/GraphML]
    M[Code changes] --> N{Mode}
    N -- "--update" --> O[Incremental re-extract<br/>changed files only]
    N -- "git hook / --watch" --> P[Auto-rebuild<br/>AST only, no API cost]
    N -- "--cluster-only" --> Q[Re-cluster, no re-extract]
    O & P & Q --> G
```

______________________________________________________________________

**Codex:** [Keeping Up](https://locchh.github.io/handbook/ai/tool_tip/codex/reference/#keeping-up) · **Previous:** [7. Avoid the Sharp Edges](https://locchh.github.io/handbook/ai/tool_tip/claude_code/sharp_edges/index.md) · **Next:** [Reference](https://locchh.github.io/handbook/ai/tool_tip/claude_code/reference/index.md)
