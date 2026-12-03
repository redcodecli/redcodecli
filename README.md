# RedCode CLI — OpenCode v2 for Linux ARM64

Unofficial, reproducible **linux-arm64** build of [OpenCode v2](https://github.com/anomalyco/opencode) (MIT).
Built here on GitHub Actions directly from the upstream `v2.4.3` source tag, with **one patch only**: the
system prompt says `Redcode` instead of `OpenCode` (prompt text only, no code changes). No other platform is bundled.

> This repository is a build/release mirror. Upstream project: <https://github.com/anomalyco/opencode>.
> All credit for OpenCode goes to its authors. This build is not affiliated with or endorsed by them.

## Release assets

| File | Platform | Notes |
| --- | --- | --- |
| `opencode-linux-arm64.tar.gz` | Linux ARM64 (glibc) | Default build for Debian/Ubuntu/Android PRoot/Termux-Proot |
| `opencode-linux-arm64-musl.tar.gz` | Linux ARM64 (musl) | For Alpine / musl-only distros |
| `SHA256SUMS` | — | Verify downloads |
| `BUILD-INFO.txt` | — | Source tag, commit, runner, build time |

Each tarball contains a single self-contained executable: `opencode` (v2.4.3).

## Install (Linux ARM64)

```bash
V=2.4.3
curl -fLO "https://github.com/redcodecli/redcodecli/releases/download/v${V}/opencode-linux-arm64.tar.gz"
curl -fLO "https://github.com/redcodecli/redcodecli/releases/download/v${V}/SHA256SUMS"
sha256sum -c SHA256SUMS --ignore-missing
tar -xzf opencode-linux-arm64.tar.gz -C "$HOME/.local/bin"
chmod +x "$HOME/.local/bin/opencode"
opencode --version   # opencode v2.4.3
```

For Alpine / musl:

```bash
apk add --no-cache libstdc++
curl -fLO "https://github.com/redcodecli/redcodecli/releases/download/v2.4.3/opencode-linux-arm64-musl.tar.gz"
tar -xzf opencode-linux-arm64-musl.tar.gz -C "$HOME/.local/bin"
```

### Termux / Android PRoot

The glibc build is the one to use inside a PRoot/Debian or Ubuntu-on-Termux environment:

```bash
mkdir -p ~/opencode && tar -xzf opencode-linux-arm64.tar.gz -C ~/opencode
~/opencode/opencode --version
~/opencode/opencode serve --port 4096 --hostname 127.0.0.1
```

Then open `http://127.0.0.1:4096/` and connect with the pairing link (`opencode pair`) or the server password.

## What is inside

OpenCode v2 is a full coding agent, not just a CLI:

- interactive TUI (`opencode`), minimal TUI (`opencode mini`), non-interactive `opencode run`
- **v2 HTTP API + web UI** (`opencode serve`, 159 documented endpoints, OpenAPI at `/openapi.json`)
- SSE event stream, PTY/terminal backend, MCP servers, plugins, skills, agents/subagents
- ACP server (`opencode acp`), machine pairing, worktrees, sessions export/import, stats
- bundled web UI assets (no extra download needed)

## How it is built

`.github/workflows/build-linux-arm64.yml`:

1. reads `VERSION`, downloads the upstream source tarball for that exact tag
2. applies `patches/redcode-prompt.patch` (system prompt branding only) and
   `patches/build-*.patch` (build script only: multi-target build + network retries)
3. `bun install` + fetches the models.dev catalog snapshot, both retried up to 3 times
4. `packages/cli/script/build.ts` with `OPENCODE_TARGET=linux-arm64,linux-arm64-musl` (one invocation, both targets)
5. checks every embedded ELF image is AArch64 (`NativeArch.verify` inside the build + `readelf` in CI)
6. runs both binaries under **QEMU arm64** (`ubuntu:24.04` / `alpine:3.20`):
   `--version`, `--help`, and a real `opencode serve` HTTP request
7. packs tarballs, writes `SHA256SUMS` + `BUILD-INFO.txt`, publishes the GitHub Release

To rebuild: Actions → **build-linux-arm64** → *Run workflow*.

## Manual verification (Hinglish)

```bash
tar -xzf opencode-linux-arm64.tar.gz
./opencode --version                 # opencode v2.4.3
./opencode models | head             # model list
./opencode serve --port 4096 --hostname 127.0.0.1
# browser me http://127.0.0.1:4096 kholo, pairing link / password se connect karo
```

## License

OpenCode is MIT-licensed. See [LICENSE](LICENSE) (upstream license, reproduced here).
The only change from upstream is the system-prompt wording (`OpenCode` → `Redcode`), applied by
`.github/workflows/build-linux-arm64.yml` via `patches/redcode-prompt.patch`.
