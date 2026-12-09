# RedCode CLI — Project Rules (`AGENTS.md`)

These rules apply to **every session** working on `redcodecli/redcodecli`. Read `SESSION.md` immediately before planning or making edits.

## 1. Environment & Build Policy
- **NEVER build locally** on this machine (do not run `bun build`, `bun run build`, `bun install`, or compile binaries locally).
- All compilation, bundling, ELF/QEMU ARM64 verification, and release publishing run exclusively in GitHub Actions via `.github/workflows/build-linux-arm64.yml`.
- Push changes cleanly to `redcodecli/redcodecli` (`main`).

## 2. Session Continuity (`SESSION.md`)
- Always read `SESSION.md` at the start of every new session so existing patches, tools, commands, agents, UI changes, and user exclusions are never duplicated or broken.
- After pushing any change, always update `SESSION.md` (both in repo root `redcodecli/redcodecli` and `/sdcard/SESSION.md`) with the new `REDCODE_VERSION`, commit SHA, and summary.

## 3. Versioning & GitHub Latest Releases
- Keep `VERSION` pinned to the upstream `anomalyco/opencode` source tag (currently `2.4.3`) unless explicitly upgrading upstream.
- Keep RedCode's release version in **`REDCODE_VERSION`** (currently `2.4.18`).
- **Bump `REDCODE_VERSION`** (e.g. `2.4.18` -> `2.4.19`) on every feature/fix release pushed to `main` so `redcode --version` advances cleanly and GitHub Releases publishes a new tagged release marked **`Latest`** (`--latest`).
- Users update with `bash /sdcard/redcode.sh update` (which tracks `/releases/latest/download` and keeps `~/.config/redcode` / `~/.local/share/redcode` intact).

## 4. Protected Components (DO NOT BREAK OR MODIFY)
- **`@opencode/client`**: Strictly untouched.
- **OAuth & Client Metadata**: Keep `CLIENT_METADATA_URL` (`https://opencode.ai/oauth/opencode/client.json`), `packages/core/src/mcp/oauth.ts`, and `packages/core/src/plugin/provider/opencode.ts` (`clientID = "opencode-cli"`, `Integration.ID.make("opencode")`, `listsHeader`) intact.
- **Internal Server / Console Identifiers**: Keep `packages/core/src/console-access.ts`, `packages/core/src/app.ts` user-agent, and Web UI basic auth (`btoa(\`opencode:${input.password}\`)`) intact.
- **Dependency Lockfile (`bun.lock`)**: CI runs `bun install --frozen-lockfile`. Do not add npm dependencies to workspace `package.json` files without a valid locked `bun.lock` or explicit user instruction; prefer self-contained TypeScript / Node / Bun modules or `disabled: true` MCP presets.
- **Port & Service Isolation**: Default port stays `4444` (`service-redcode.json`, `patches/redcode-defaults.patch`).

## 5. Patching Discipline & Permanent Exclusions
- Upstream source is fetched cleanly at `VERSION` and patched in strict order:
  1. `patches/redcode-prompt.patch`
  2. `patches/build-multi-target.patch`
  3. `patches/build-retry-cache.patch`
  4. `patches/redcode-defaults.patch`
  5. `patches/redcode-webui-chat-demo.patch`
  6. `patches/redcode-agent-powerups.patch`
  7. `patches/redcode-agent-pro-suite.patch`
  8. `patches/redcode-agent-frontier-v245.patch`
  9. `patches/redcode-agent-hyper-v248.patch`
  10. `patches/redcode-background-server-fix.patch`
  11. `patches/redcode-sdk-suite-v2410.patch`
  12. `patches/redcode-shell-settle-fix-v2411.patch`
  13. `patches/redcode-branding-slash-v2412.patch`
  14. `patches/redcode-chat-and-prompt-lock-v2415.patch`
  15. `patches/redcode-claude-prompts-skills-v2416.patch`
  16. `patches/redcode-chat-fix-v2417.patch`
  17. `patches/redcode-upgraded-prompts-v2418.patch`
  18. `python3 scripts/rebrand_redcode.py src`
- Always test-apply the full patch chain (`patch -p1`) against clean upstream source and verify `rebrand_redcode.py` exact-match strings (never alter `return prompt.replace("${OPENCODE_TOOL_GUIDANCE}", instructions.join("\n"))` in `system-prompt.ts` or line 1 of `system.txt`) before pushing.
- Honor permanent user exclusions unless explicitly lifted:
  - Do NOT add `@anthropic-ai/sandbox-runtime` (`srt`) or blocking PreToolUse/PostToolUse/Stop hooks.
  - Do NOT add Web UI CodeMirror / Live Subagent Monitor / screenshot export unless the user explicitly asks later.
