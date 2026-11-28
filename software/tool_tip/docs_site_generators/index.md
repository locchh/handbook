# Documentation Site Generators

Tools that turn a folder of Markdown into a documentation website. This handbook runs on MkDocs Material.

At a glance

- **Best overall self-hosted:** MkDocs Material. Fastest build and the most complete automatic indexing.
- **Best if you need MDX:** Astro Starlight. A close second, with a good plugin ecosystem.
- **Best if you have a budget:** Mintlify. Zero config and everything built in, but no self-hosting.

## Comparison

| Tool                                                            | Auto nav from folder | llms.txt auto | Heading anchors | MDX        | Mermaid    | PlantUML | Self-host     | Search built-in | Build ~100 files | Build ~5000 files | Price |
| --------------------------------------------------------------- | -------------------- | ------------- | --------------- | ---------- | ---------- | -------- | ------------- | --------------- | ---------------- | ----------------- | ----- |
| [MkDocs Material](https://squidfunk.github.io/mkdocs-material/) | ✓ plugin             | ✓ plugin      | ✓               | ✗ (macros) | ✓ built-in | ✓ plugin | ✓             | ✓ built-in      | ~2s              | ~60–120s          | free  |
| [Astro Starlight](https://starlight.astro.build/)               | ✓ built-in           | ✓ plugin      | ✓               | ✓          | ~ plugin   | ~ plugin | ✓             | ✓ Pagefind      | ~10s             | ~8–15min          | free  |
| [Docusaurus](https://docusaurus.io/)                            | ~ plugin             | ✗ manual      | ✓               | ✓          | ~ plugin   | ~ plugin | ✓             | ~ Algolia/local | ~15s             | ~10–20min         | free  |
| [VitePress](https://vitepress.dev/)                             | ✗ manual             | ✗ manual      | ✓               | ✗ (Vue)    | ~ plugin   | ~ plugin | ✓             | ✓ built-in      | ~5s              | ~3–6min           | free  |
| [Nextra](https://nextra.site/)                                  | ✓ file-based         | ✗ manual      | ✓               | ✓          | ~ plugin   | ~ plugin | ✓             | ✓ Flexsearch    | ~10s             | ~8–15min          | free  |
| [Mintlify](https://mintlify.com/)                               | ✓ built-in           | ✓ built-in    | ✓               | ✓          | ✓ built-in | ✗        | ✗ hosted only | ✓ built-in      | instant          | instant           | paid  |
| [GitBook](https://www.gitbook.com/)                             | ✓ built-in           | ✗             | ✓               | ✗          | ✓ built-in | ✗        | ✗ hosted only | ✓ built-in      | instant          | instant           | paid  |

**Legend:** ✓ native support · ✗ not supported · ~ needs a plugin or extra config
