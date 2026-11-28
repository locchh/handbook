# AI Tools

Pick an AI tool by the job you need done: changing code, running a model, checking its answers, or running it in production. A coding assistant and a model server solve different problems. An evaluation suite tells you whether a change to either one actually helped.

At a glance

- Start with **one** coding assistant on **one** small change, and check its work with real commands.
- Before you run a model yourself, write down the model, its license, and your hardware limits.
- Build a small test set of real tasks **before** you tune prompts.
- Version the prompt, the model settings, and the test set together, so you can explain every result.
- Add more tools only when a measured need calls for them.

For the bigger picture, see [The LLM Landscape](https://locchh.github.io/handbook/ai/basics/landscape/index.md). For general developer tooling (environments, code checks, local services), see [Software Tools](https://locchh.github.io/handbook/software/tool_tip/tools/index.md).

## Choose by task

| Task                               | Start with                                                                                                                                               | Question to answer first                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Work on a codebase                 | [Claude Code](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md), [Codex](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md) | Which tool fits your editor, repository instructions, and permission rules? |
| Understand unfamiliar code         | [DeepWiki](https://deepwiki.com/)                                                                                                                        | Can you check its explanation against the source, at the right revision?    |
| Give the assistant library docs    | [Context7](https://github.com/upstash/context7)                                                                                                          | Do the docs match the library version your project uses?                    |
| Explore models and datasets        | [Hugging Face](https://huggingface.co/docs)                                                                                                              | Do the model's license, size, and intended use fit your task?               |
| Try a model on your own machine    | [Ollama](https://docs.ollama.com/)                                                                                                                       | Does the model fit your hardware, and are its answers good enough?          |
| Serve models to many users         | [vLLM](https://docs.vllm.ai/en/latest/)                                                                                                                  | Can the server handle your concurrency, latency, and memory needs?          |
| Compare prompts and models         | [Promptfoo](https://www.promptfoo.dev/docs/intro/)                                                                                                       | Which examples and checks define success?                                   |
| Track experiments and app behavior | [MLflow](https://mlflow.org/docs/latest/)                                                                                                                | Which parameters, files, metrics, and traces explain each result?           |

## Coding assistants

Try one assistant on a small, bounded change first. Tell it four things:

1. **The goal**: what should change.
1. **The context**: which files to start from.
1. **The constraints**: what it must not change.
1. **How to verify**: the commands that prove it worked.

Then read its diff and run those commands yourself before you accept the result.

```
Goal: handle an empty result in the search page.
Context: start with the search component and its existing tests.
Constraints: keep the public API and avoid new dependencies.
Verification: add a regression case, run the relevant tests,
then run the project's lint and build commands.
Report: summarize the behavior change and anything not verified.
```

Where to go next:

- [Claude Code](https://locchh.github.io/handbook/ai/tool_tip/claude_code/index.md) and [Codex](https://locchh.github.io/handbook/ai/tool_tip/codex/index.md) explain each tool's repository instructions and safety controls. [Coming from Claude Code](https://locchh.github.io/handbook/ai/tool_tip/codex/from_claude_code/index.md) maps one tool's names onto the other's.
- [Spec-Driven Development](https://locchh.github.io/handbook/ai/tool_tip/spec_driven_development/index.md) helps when a change needs written acceptance criteria across several steps.

Read community configs before you import them

Collections such as [AITmpl](https://www.aitmpl.com/agents) and [Playbooks](https://playbooks.com/) are good starting points for settings and reusable instructions. Read their commands, hooks, and integration requirements first, and keep only the parts that match how you work.

## Local inference and serving

- **Ollama** is for trying models on your own machine.
- **vLLM** is for serving supported models to many users at once, with attention to throughput.

Check model support and hardware requirements in the official docs before you choose: [Ollama documentation](https://docs.ollama.com/) and [vLLM documentation](https://docs.vllm.ai/en/latest/).

Before you download or deploy a model, write down:

- The exact model name, revision, license, and quantization.
- Your RAM or GPU memory, the context length you need, and how many requests run at once.
- A few typical prompts and the answers you expect.
- The latency and answer quality you measured on your hardware.

Memory is more than the model file

The context window and parallel requests also use memory. Compare candidates on the same workload. A smaller model that meets your criteria is often more useful than a bigger one that breaks your budget.

Read the [Hugging Face model card](https://huggingface.co/docs/hub/model-cards) to see a model's intended uses and limits. If other people will use the service, add authentication, request limits, monitoring, and a recovery plan. [Running a Server](https://locchh.github.io/handbook/software/tool_tip/server_operations/index.md) covers the basics.

## Evaluate before expanding

Start with a small, versioned set of real tasks. Include normal inputs, empty inputs, ambiguous requests, and known failures. Write down the expected answer, or a property you can check, for each case **before** you tune prompts.

| What to check    | Example                                                  |
| ---------------- | -------------------------------------------------------- |
| Correctness      | Extracted fields match a labeled example                 |
| Format           | The output parses and matches the required schema        |
| Grounding        | Claims are backed by the reference material you supplied |
| Tool use         | The assistant picks the right tool with valid arguments  |
| Failure handling | Missing information produces a useful fallback           |
| Performance      | Latency and token use stay within budget                 |

[Promptfoo](https://www.promptfoo.dev/docs/intro/) compares prompts and models using test cases and assertions.

- Use automatic checks wherever you can, and human review for judgment calls.
- If a model grades the answers (*LLM as a judge*), first test that judge on examples you already labeled.
- Keep a baseline, and change one big thing at a time.
- Record the prompt version, model settings, dataset version, and result for every run.

One good answer is not a test suite

Run enough cases to see whether an improvement holds up across different inputs.

## Track and deploy

[MLflow](https://mlflow.org/docs/latest/) tracks experiments and can trace and evaluate AI applications. Use tracking when you need to explain which settings produced a result, or where a request failed.

Decide what traces may store

Traces can capture real user prompts and retrieved documents. Decide what you are allowed to store before you collect them.

A simple release loop:

1. Version the application, the prompt, and the evaluation dataset.
1. Run the application tests and the evaluation suite on the new configuration.
1. Compare quality, latency, and cost with the baseline.
1. Deploy a known version, with a way to roll back.
1. Look at the failures and add typical ones to the evaluation set.

[CI/CD Platforms](https://locchh.github.io/handbook/software/tool_tip/cicd/index.md) covers build and deployment automation. Keep credentials in environment variables or the platform's secret store. Document the variable names with placeholder values, and never commit keys.

## A minimal starting setup

- **For AI-assisted software development:** your normal toolchain, one coding assistant, repository instructions, and commands that check the work.
- **For an AI application:** one model interface, a small evaluation dataset, and recorded results.

Add retrieval, orchestration frameworks, self-hosting, or more agents only when a measured requirement calls for them.
