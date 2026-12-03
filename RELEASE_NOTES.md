# RedCode CLI 2.4.11 — linux-arm64

Autonomous AI coding agent & Web UI for **Linux ARM64** (`glibc` & `musl`), built on GitHub Actions from upstream `anomalyco/opencode` (`v2.4.3`) with full RedCode branding, vertical chat-inspired UI/UX, and multi-batch agent intelligence patches.

## Assets

- `redcode-linux-arm64.tar.gz` — glibc build (Debian, Ubuntu, Android PRoot, most ARM64 Linux)
- `redcode-linux-arm64-musl.tar.gz` — musl build (Alpine; run `apk add libstdc++` first)
- `SHA256SUMS` — checksums for both tarballs
- `BUILD-INFO.txt` — source tag/commit, runner, and build timestamp

Each tarball contains one self-contained executable: `redcode` (`v2.4.11`, ARM64).

## Install

### Via npm (Recommended)
```bash
npm i -g redcode-cli --foreground-scripts
redcode --version
```

### Direct Release Download
```bash
curl -fLO https://github.com/redcodecli/redcodecli/releases/latest/download/redcode-linux-arm64.tar.gz
curl -fLO https://github.com/redcodecli/redcodecli/releases/latest/download/SHA256SUMS
sha256sum -c SHA256SUMS --ignore-missing
tar -xzf redcode-linux-arm64.tar.gz -C "$HOME/.local/bin"
chmod +x "$HOME/.local/bin/redcode"
redcode --version
```

## Verified at build time

- ELF architecture check: `AArch64` only (`readelf -h`)
- QEMU `arm64` smoke tests: `--version`, `--help`, `debug paths`
- QEMU `arm64` server check: `redcode serve` responds over HTTP (`default-port: 4444`)
- musl build verified on `alpine:3.20`

## Source

- Repository: https://github.com/redcodecli/redcodecli
- Upstream: https://github.com/anomalyco/opencode (MIT)
- Build workflow: `.github/workflows/build-linux-arm64.yml`
