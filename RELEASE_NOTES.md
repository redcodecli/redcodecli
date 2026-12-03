# RedCode CLI 2.4.3 — linux-arm64

Unofficial linux-arm64 build of **OpenCode v2.4.3**, compiled on GitHub Actions from the upstream
`anomalyco/opencode` `v2.4.3` source tag.

**One change only:** the system prompt says `Redcode` instead of `OpenCode`
(`patches/redcode-prompt.patch`: system prompt, `/init` command and Claude-harness note; prompt text only, no code changes).

The build itself is hardened for repeatability: network calls retry with exponential backoff (GitHub API/asset
downloads, upstream source, `bun install`, models catalog), so a transient 403/rate limit or dropped
connection no longer fails the run..

## Assets

- `opencode-linux-arm64.tar.gz` — glibc build (Debian, Ubuntu, Android PRoot, most ARM64 Linux)
- `opencode-linux-arm64-musl.tar.gz` — musl build (Alpine; run `apk add libstdc++` first)
- `SHA256SUMS` — checksums for both tarballs
- `BUILD-INFO.txt` — source tag/commit, runner and build timestamp

Each tarball contains one executable: `opencode` (v2.4.3, ARM64).

## Install

```bash
curl -fLO https://github.com/redcodecli/redcodecli/releases/download/v2.4.3/opencode-linux-arm64.tar.gz
curl -fLO https://github.com/redcodecli/redcodecli/releases/download/v2.4.3/SHA256SUMS
sha256sum -c SHA256SUMS --ignore-missing
tar -xzf opencode-linux-arm64.tar.gz
./opencode --version
```

## Verified at build time

- ELF architecture check: AArch64 only (no bundled x64 objects)
- QEMU arm64 run: `--version`, `--help`
- QEMU arm64 web server: `opencode serve` answers HTTP on `/`
- musl build runs on `alpine:3.20`

## Links

- Upstream: https://github.com/anomalyco/opencode
- Build workflow: `.github/workflows/build-linux-arm64.yml`
- License: MIT (upstream). This is an unofficial redistribution.
- Patch: `patches/redcode-prompt.patch` (system prompt branding only).
