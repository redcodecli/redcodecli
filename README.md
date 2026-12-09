# RedCode CLI

Autonomous AI Coding Agent & Web UI for **Linux ARM64** (`glibc` & `musl`), built from upstream [OpenCode](https://github.com/anomalyco/opencode) (`v2.4.3`) with full **RedCode** branding, vertical chat-inspired Web UI, **Chat** & coding primary modes, **16 built-in Claude Code skills**, **25 built-in agent intelligence tools**, **10 specialist subagents**, and **19 slash workflows**.

> Upstream credit: Core foundation by [anomalyco/opencode](https://github.com/anomalyco/opencode) (MIT). RedCode CLI (`REDCODE_VERSION`: **`2.4.18`**) adds isolated config/data paths (`.redcode`), default Web UI port `4444`, UI/UX enhancements, Chat mode (`websearch`-only + user-chosen model), upgraded prompt suite, built-in skills, and multi-patch frontier + cross-framework agent SDK intelligence.

---

## Quick Install

### Option 1: npm (Recommended)
Includes a single-line animated RedCode installer, automatic `glibc`/`musl` detection, and `SHA256SUMS` verification:

```bash
npm i -g redcode-cli --foreground-scripts
redcode --version
```

### Option 2: Direct Release Tarball (Linux ARM64)
Download from [GitHub Releases](https://github.com/redcodecli/redcodecli/releases/latest):

```bash
curl -fLO https://github.com/redcodecli/redcodecli/releases/latest/download/redcode-linux-arm64.tar.gz
curl -fLO https://github.com/redcodecli/redcodecli/releases/latest/download/SHA256SUMS
sha256sum -c SHA256SUMS --ignore-missing
tar -xzf redcode-linux-arm64.tar.gz -C "$HOME/.local/bin"
chmod +x "$HOME/.local/bin/redcode"
redcode --version
```

**Alpine / musl:**
```bash
apk add --no-cache libstdc++
curl -fLO https://github.com/redcodecli/redcodecli/releases/latest/download/redcode-linux-arm64-musl.tar.gz
tar -xzf redcode-linux-arm64-musl.tar.gz -C "$HOME/.local/bin"
chmod +x "$HOME/.local/bin/redcode"
```

---

## Usage

```bash
redcode              # Launch interactive RedCode TUI
redcode serve        # Launch RedCode Web UI on http://127.0.0.1:4444
redcode run "task"   # Non-interactive autonomous prompt
redcode debug paths  # Inspect ~/.config/redcode & ~/.local/share/redcode paths
```

---

## What's Built In (`v2.4.18`)

### 0. Upgraded Prompt Suite, Chat Mode, Prompt Protection & Built-in Skills (`v2.4.12`–`v2.4.18`)
- **Upgraded System, Agent, Tool & Goal Prompts (`v2.4.18`)**: Updated core system prompts (`system.txt`, `gpt.txt`, `gpt-6.2.txt`, `gpt-astra.txt`, `trinity.txt`, `anthropic.txt`, `meta.txt`), 5-phase `Plan` workflow, all 14 agent definitions, 36 tool descriptions (`when-to-use`, safety, verification), MCP trust boundaries, compaction rules, voice spec, and `Hindi`/`Hinglish` support without altering runtime code paths.
- **Primary Modes (`build`, `plan`, `chat`)**:
  - `chat` *(Default conversational mode)*: Restricted exclusively to `websearch` (for tool-capable models; `tools` omitted when capability is off), preserves the user's selected model with zero forced overrides, and hides interactive workspace/coding tools so pure Q&A and web research stay fast and clean.
  - `build` & `plan`: Full workspace engineering tools (`shell`, `read`, `write`, `edit`, `lsp`, etc.) and architectural planning.
- **Built-in Skills (16)**: `batch`, `code-review`, `consolidate-memory`, `dataviz`, `debug`, `deep-research`, `file-reading`, `frontend-design`, `init`, `pdf-reading`, `run`, `security-review`, `ship`, `simplify`, `skill-creator`, `verify` — seamlessly discoverable alongside custom skills in `~/.config/redcode/skills/` and `.redcode/skills/`.
- **Focused Slash Menu & Prompt Protection**: Keeps `/` commands focused on coding & workflow shortcuts while redacting protected internal system prompts from public agent inspection APIs.

### 1. Autonomous Intelligence Tools
- **`repo_map`**: PageRank (`d = 0.85`) cross-file import & symbol dependency ranking with token-budgeted skeletal code map.
- **`lsp`**: Pure JSON-RPC 2.0 stdio client (`diagnostics`, `definition`, `references`, `hover`, `symbols`) with auto-detected TS/JS, Python, Rust, Go, C/C++, and Bash servers (+ `tsc --noEmit` fallback).
- **`ast_search`**: Structural `$VAR` / `$$$ARGS` pattern search (comment/string-aware) and fast symbol `outline`.
- **`codebase_search`**: BM25 + camelCase/snake_case identifier-aware ranked search.
- **`dep_graph`**: Static `blast_radius`, `cycles`, and `hubs` dependency analyzer.
- **`refactor`**: Comment/string-safe multi-file identifier rename (`dryRun: true` default).
- **`repo_pack`**: Token-budgeted, secret-redacted codebase context digest.
- **`git_intel`**: Co-change `hotspots`, file `churn`, `diff_audit`, and automated `bisect_run`.
- **`secret_scan`**: Redacted secret detection (`secrets`) + live OSV vulnerability check (`audit`).
- **`db_intel`**: SQL / Drizzle / Prisma / SQLite schema discovery (`schema`) & strict read-only `SELECT`/`PRAGMA`/`EXPLAIN` queries (`query`).
- **`test_mutate`**: Temporary single-line mutation verifier (`try/finally` guaranteed restore) to measure test assertion strength.
- **`perf_bench`**: Warmup + N-run latency profiler (`min`/`median`/`mean`/`p95`/`max` ms) with A/B `baselineCommand` comparison.
- **`taint_trace`**: Multi-hop Source-to-Sink taint dataflow analyzer across untrusted request/CLI inputs and dangerous execution/SQL/FS/XSS/SSRF sinks.
- **`fuzz_probe`**: Property-based adversarial fuzzer probing exported JS/TS functions against edge inputs (`NaN`, `-0`, `__proto__`, traversal strings, RTL Unicode).
- **`blackboard`**: Shared Swarm Blackboard & TTL file-lease engine (`.redcode/blackboard/`) preventing worker collisions and duplicate hypotheses.
- **`causal_trace`**: Causal Bug Time-Machine linking cross-file caller call-sites with line-level git evolution (`git log -L`/`-S`).
- **`semantic_diff`**: Behavioral control-flow & export signature diff comparing branch/return/throw/await deltas against git refs.
- **`verify_claims`**: Zero-Hallucination Grounding Gate verifying file paths, line numbers, and symbols against disk before reporting.
- **`workflow_graph`** *(LangGraph + MAF)*: Stateful multi-step agent graph with conditional routing, human gates, superstep checkpoints, and time-travel `rewind`.
- **`handoff`** *(OpenAI Agents SDK)*: Structured agent-to-agent handoff envelopes with secret-leak & path-containment Tripwire guardrails.
- **`agent_eval`** *(Google ADK)*: Scoped `app:`/`user:`/`session:` state namespaces and golden tool-trajectory regression suite scorer.
- **`context_guard`** *(OpenHands SDK)*: Structural context condenser preserving errors/paths/decisions + pre-flight `LOW`/`MEDIUM`/`HIGH`/`CRITICAL` risk analyzer.
- **`structured_contract`** *(Claude Agent SDK)*: Strict JSON output schema validator with auto-repair hints + turn/duration budget guard.
- **`sdk_bridge`**: Polyglot discovery & local runner for workspace LangGraph, Google ADK, Claude Agent SDK, OpenAI Agents SDK, OpenHands, and Microsoft Agent Framework scripts.
- **`memory`**: Persistent project/global JSON knowledge memory (`~/.config/redcode`, `.redcode/MEMORY.md`).

### 2. Specialist Subagents & Slash Commands
- **Subagents**: `explore`, `architect`, `strategist` (Tree-of-Thought planner), `coordinator` (cross-framework SDK orchestrator), `reviewer`, `debugger`, `tester`, `critic` (adversarial Judge), `swarm` (parallel worktree orchestrator), and `tournament` (Best-of-N solver coordinator).
- **Commands**: `/graph`, `/eval`, `/condense`, `/handoff`, `/compete`, `/tot`, `/pentest`, `/fuzz`, `/trace`, `/swarm`, `/issue`, `/critic`, `/perf`, `/architect`, `/debug`, `/test`, `/security`, `/review`, `/init`.

### 3. Ready-to-Enable MCP Presets (`disabled: true` by default)
Pre-configured in internal MCP config with zero startup overhead until enabled:
`context7`, `sequential-thinking`, `memory-graph`, `playwright`, `repomix`, `dbhub`.

### 4. Web UI/UX (`redcode serve`)
- Vertical project-grouped sidebar (`Projects`, `Search`, `Terminal`, `Automations`, docked `Settings`) with mobile drawer support.
- `chat-demo` inspired neutral-bluish light & dark themes, rounded prompt composer, welcome hero, and isolated default port **`4444`**.

---

## Reproducible CI Build

`.github/workflows/build-linux-arm64.yml` fetches upstream source at `VERSION` (`2.4.3`), applies all RedCode patches in strict order, runs `scripts/rebrand_redcode.py` (preserving `@opencode/client` and OAuth client metadata), compiles `linux-arm64` (`glibc` + `musl`) with `bun --frozen-lockfile`, verifies ELF `AArch64` headers via `readelf`, smoke-tests `--version`, `--help`, `debug paths`, and `serve` under **QEMU ARM64**, and publishes assets to GitHub Releases.

---

## License

MIT — based on upstream [OpenCode](https://github.com/anomalyco/opencode). See [LICENSE](LICENSE).
