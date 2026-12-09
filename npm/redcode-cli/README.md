# redcode-cli

Official npm installer & launcher for **RedCode CLI `v2.4.18`** (`redcode-cli@2.4.18`, Linux ARM64 — `glibc` & `musl`).

## Install Globally

```bash
npm i -g redcode-cli --foreground-scripts
```

Or run anytime without global flags:

```bash
npm i -g redcode-cli
redcode
```

## Quick Start

```bash
redcode              # Launch interactive RedCode TUI
redcode serve        # Launch RedCode Web UI on http://127.0.0.1:4444
redcode run "hello"  # One-shot autonomous run
redcode --version    # Verify version
```

## What's New in `v2.4.18`
- **Upgraded System, Agent & Tool Prompt Suite**: Enhanced engineering discipline, 5-phase planning, 36 tool safety/verification rules, MCP trust guardrails, and Hindi/Hinglish support.
- **Primary `Chat` Mode (`websearch`-only)**: Conversational mode restricts tools exclusively to `websearch` (for tool-capable models; omits `tools` otherwise) while preserving the exact model chosen by the user.
- **16 Built-in Claude Code Skills**: `batch`, `code-review`, `consolidate-memory`, `dataviz`, `debug`, `deep-research`, `file-reading`, `frontend-design`, `init`, `pdf-reading`, `run`, `security-review`, `ship`, `simplify`, `skill-creator`, `verify`.
- **Prompt Protection & Focused `/` Menu**: Redacts internal prompts from agent inspection APIs and keeps `/` focused on coding workflows.

## Built-in Frontier Capabilities
- **Intelligence Tools (25)**: `repo_map`, `lsp`, `ast_search`, `codebase_search`, `dep_graph`, `refactor`, `repo_pack`, `git_intel`, `secret_scan`, `db_intel`, `test_mutate`, `perf_bench`, `taint_trace`, `fuzz_probe`, `blackboard`, `causal_trace`, `semantic_diff`, `verify_claims`, `workflow_graph`, `handoff`, `agent_eval`, `context_guard`, `structured_contract`, `sdk_bridge`, persistent `memory`
- **Specialist Subagents (10)**: `explore`, `architect`, `strategist`, `coordinator`, `reviewer`, `debugger`, `tester`, `critic`, `swarm`, `tournament`
- **Slash Commands (19)**: `/graph`, `/eval`, `/condense`, `/handoff`, `/compete`, `/tot`, `/pentest`, `/fuzz`, `/trace`, `/swarm`, `/issue`, `/critic`, `/perf`, `/architect`, `/debug`, `/test`, `/security`, `/review`, `/init`

Downloads are fetched directly from [redcodecli/redcodecli](https://github.com/redcodecli/redcodecli/releases) and verified against `SHA256SUMS`.
