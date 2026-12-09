#!/usr/bin/env node
"use strict"

const fs = require("node:fs")
const path = require("node:path")
const https = require("node:https")
const crypto = require("node:crypto")
const { spawnSync } = require("node:child_process")

const PKG = require("../package.json")
const VERSION = PKG.redcodeRelease || PKG.version
const REPO = "redcodecli/redcodecli"
const BASE = `https://github.com/${REPO}/releases/download/v${VERSION}`
const root = path.join(__dirname, "..")
const vendor = path.join(root, "vendor")
const bin = path.join(vendor, "redcode")
const FORCE = process.argv.includes("--force")

function createDisplay() {
  let ttyFd = null
  let interactive = Boolean(process.stdout.isTTY)
  if (!process.env.CI) {
    try {
      ttyFd = fs.openSync("/dev/tty", "w")
      interactive = true
    } catch {
      ttyFd = null
    }
  }
  let cols = process.stdout.columns || process.stderr.columns || 0
  if (!cols && ttyFd !== null) {
    try {
      const ttyIn = fs.openSync("/dev/tty", "r")
      const out = spawnSync("stty", ["size"], { stdio: [ttyIn, "pipe", "ignore"], encoding: "utf8" })
      fs.closeSync(ttyIn)
      const parsedCols = Number.parseInt((out.stdout || "").trim().split(/\s+/)[1] || "0", 10)
      if (parsedCols > 0) cols = parsedCols
    } catch {}
  }
  if (!cols) cols = 44

  const write = (str) => {
    if (ttyFd !== null) {
      try {
        fs.writeSync(ttyFd, str)
        return
      } catch {}
    }
    process.stdout.write(str)
  }
  const close = () => {
    if (ttyFd !== null) {
      try {
        fs.closeSync(ttyFd)
      } catch {}
      ttyFd = null
    }
  }
  return { write, close, interactive, cols }
}

const ui = createDisplay()
const C = ui.interactive
  ? {
      reset: "\x1b[0m",
      bold: "\x1b[1m",
      red1: "\x1b[38;5;196m",
      red2: "\x1b[38;5;203m",
      red3: "\x1b[38;5;160m",
      slate: "\x1b[38;5;246m",
      white: "\x1b[97m",
      green: "\x1b[38;5;46m",
      amber: "\x1b[38;5;214m",
      hideCursor: "\x1b[?25l",
      showCursor: "\x1b[?25h",
      clearLine: "\r\x1b[2K",
    }
  : {
      reset: "",
      bold: "",
      red1: "",
      red2: "",
      red3: "",
      slate: "",
      white: "",
      green: "",
      amber: "",
      hideCursor: "",
      showCursor: "",
      clearLine: "",
    }

const SPINNER = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"]
const LOGO = [
  " ____          _  ____          _      ",
  "|  _ \\ ___  __| |/ ___|___   __| | ___ ",
  "| |_) / _ \\/ _` | |   / _ \\ / _` |/ _ \\",
  "|  _ <  __/ (_| | |__| (_) | (_| |  __/",
  "|_| \\_\\___|\\__,_|\\____\\___/ \\__,_|\\___|",
]
const GRADIENT = [C.red1, C.red1, C.red2, C.red2, C.red3]

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function renderBannerOnce() {
  ui.write("\n")
  if (ui.interactive) ui.write(C.hideCursor)
  for (let i = 0; i < LOGO.length; i++) {
    ui.write(`  ${C.bold}${GRADIENT[i]}${LOGO[i]}${C.reset}\n`)
    if (ui.interactive) await sleep(20)
  }
  const ruleLen = Math.min(39, Math.max(20, ui.cols - 4))
  ui.write(`  ${C.slate}RedCode CLI v${VERSION} • linux-arm64${C.reset}\n`)
  ui.write(`  ${C.red3}${"━".repeat(ruleLen)}${C.reset}\n`)
}

// Single-line in-place status controller: everything animates on ONE line (no terminal scroll).
function createSingleLineStatus() {
  let spinIdx = 0
  let timer = null
  let currentLabel = ""
  const maxVisible = Math.max(28, ui.cols - 2)

  const clipPlain = (text, limit) => (text.length > limit ? `${text.slice(0, limit - 1)}…` : text)

  const startSpinner = (label) => {
    stopSpinner()
    currentLabel = clipPlain(label, maxVisible - 4)
    if (!ui.interactive) {
      ui.write(`  * ${label}\n`)
      return
    }
    const draw = () => {
      const frame = SPINNER[spinIdx++ % SPINNER.length]
      ui.write(`${C.clearLine}  ${C.red1}${frame}${C.reset} ${C.white}${currentLabel}${C.reset}`)
    }
    draw()
    timer = setInterval(draw, 90)
  }

  const stopSpinner = () => {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  const drawProgress = (pct, loadedMB, totalMB, mbPerSec) => {
    stopSpinner()
    if (!ui.interactive) return
    const frame = SPINNER[spinIdx++ % SPINNER.length]
    const compact = ui.cols < 44
    const barWidth = compact ? 10 : 14
    const filled = Math.round((pct / 100) * barWidth)
    const bar = `${C.red1}${"█".repeat(filled)}${C.slate}${"░".repeat(barWidth - filled)}${C.reset}`
    const stats = totalMB ? `${loadedMB}/${totalMB}M` : `${loadedMB}M`
    const speed = compact ? "" : ` ${mbPerSec}M/s`
    ui.write(
      `${C.clearLine}  ${C.red1}${frame}${C.reset} [${bar}] ${C.bold}${C.white}${pct}%${C.reset} ${C.slate}${stats}${speed}${C.reset}`,
    )
  }

  const finish = (ok, msg) => {
    stopSpinner()
    const clean = clipPlain(msg, maxVisible - 4)
    if (ui.interactive) {
      const icon = ok ? `${C.green}✓${C.reset}` : `${C.amber}!${C.reset}`
      ui.write(`${C.clearLine}  ${icon} ${C.white}${clean}${C.reset}\n\n`)
    } else {
      ui.write(`  ${ok ? "[ok]" : "[warn]"} ${msg}\n`)
    }
  }

  return { startSpinner, stopSpinner, drawProgress, finish }
}

function detectLibc() {
  try {
    if (fs.existsSync("/lib/ld-musl-aarch64.so.1")) return "musl"
    const probe = spawnSync("ldd", ["--version"], { encoding: "utf8" })
    const out = `${probe.stdout || ""}${probe.stderr || ""}`.toLowerCase()
    if (out.includes("musl")) return "musl"
  } catch {}
  return "glibc"
}

function httpGet(url, redirects = 8) {
  return new Promise((resolve, reject) => {
    const req = https.get(
      url,
      { headers: { "user-agent": `redcode-cli/${PKG.version}` }, timeout: 30_000 },
      (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects > 0) {
          res.resume()
          const nextUrl = new URL(res.headers.location, url).toString()
          return resolve(httpGet(nextUrl, redirects - 1))
        }
        if (res.statusCode !== 200) {
          res.resume()
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`))
        }
        resolve(res)
      },
    )
    req.on("timeout", () => req.destroy(new Error(`Request timeout for ${url}`)))
    req.on("error", reject)
  })
}

async function fetchText(url) {
  const res = await httpGet(url)
  return await new Promise((resolve, reject) => {
    const chunks = []
    res.on("data", (d) => chunks.push(d))
    res.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
    res.on("error", reject)
  })
}

function formatMB(bytes) {
  return (bytes / (1024 * 1024)).toFixed(0)
}

async function downloadWithProgress(url, dest, status) {
  const res = await httpGet(url)
  const total = Number.parseInt(res.headers["content-length"] || "0", 10)
  const totalMB = total > 0 ? formatMB(total) : ""
  const out = fs.createWriteStream(dest)
  let loaded = 0
  let lastDraw = 0
  const startedAt = Date.now()

  return await new Promise((resolve, reject) => {
    res.on("data", (chunk) => {
      loaded += chunk.length
      if (!ui.interactive) return
      const now = Date.now()
      if (now - lastDraw < 110) return
      lastDraw = now
      const elapsedSec = Math.max((now - startedAt) / 1000, 0.1)
      const mbPerSec = (loaded / (1024 * 1024) / elapsedSec).toFixed(1)
      const pct = total > 0 ? Math.min(100, Math.round((loaded / total) * 100)) : 0
      status.drawProgress(pct, formatMB(loaded), totalMB, mbPerSec)
    })
    res.pipe(out)
    out.on("finish", () => {
      if (ui.interactive) {
        const elapsedSec = Math.max((Date.now() - startedAt) / 1000, 0.1)
        const mbPerSec = (loaded / (1024 * 1024) / elapsedSec).toFixed(1)
        status.drawProgress(100, formatMB(loaded), totalMB || formatMB(loaded), mbPerSec)
      }
      resolve()
    })
    out.on("error", reject)
    res.on("error", reject)
  })
}

async function main() {
  if (process.platform !== "linux" || process.arch !== "arm64") {
    ui.write(`\n  ${C.amber}! redcode-cli ships Linux ARM64 binaries (${process.platform}/${process.arch}).${C.reset}\n\n`)
    ui.close()
    return
  }

  if (!FORCE && fs.existsSync(bin)) {
    const probe = spawnSync(bin, ["--version"], { encoding: "utf8" })
    if ((probe.stdout || "").includes(VERSION)) {
      ui.write(`\n  ${C.green}✓${C.reset} ${C.bold}${C.white}RedCode v${VERSION}${C.reset} ${C.slate}ready (${bin})${C.reset}\n\n`)
      ui.close()
      return
    }
  }

  fs.mkdirSync(vendor, { recursive: true })
  await renderBannerOnce()
  const status = createSingleLineStatus()

  const libc = detectLibc()
  const asset = libc === "musl" ? "redcode-linux-arm64-musl.tar.gz" : "redcode-linux-arm64.tar.gz"
  const archive = path.join(vendor, `${asset}.tmp`)
  const cleanup = () => {
    status.stopSpinner()
    if (fs.existsSync(archive)) {
      try {
        fs.unlinkSync(archive)
      } catch {}
    }
    if (ui.interactive) ui.write(C.showCursor)
    ui.close()
  }

  process.on("SIGINT", () => {
    cleanup()
    process.exit(130)
  })

  try {
    status.startSpinner(`Checking v${VERSION} (${libc})...`)
    const sums = await fetchText(`${BASE}/SHA256SUMS`)
    const sumLine = sums.split(/\r?\n/).find((l) => l.trim().endsWith(asset))
    if (!sumLine) throw new Error(`SHA256SUMS missing entry for ${asset}`)
    const expectedSha = sumLine.trim().split(/\s+/)[0]

    if (!ui.interactive) ui.write(`  * Downloading ${asset}...\n`)
    await downloadWithProgress(`${BASE}/${asset}`, archive, status)

    status.startSpinner("Verifying SHA-256...")
    const actualSha = await new Promise((resolve, reject) => {
      const hash = crypto.createHash("sha256")
      const stream = fs.createReadStream(archive)
      stream.on("data", (d) => hash.update(d))
      stream.on("end", () => resolve(hash.digest("hex")))
      stream.on("error", reject)
    })
    if (actualSha !== expectedSha) {
      throw new Error("SHA-256 checksum mismatch")
    }

    status.startSpinner("Extracting redcode...")
    const untar = spawnSync("tar", ["-xzf", archive, "-C", vendor, "redcode"], { encoding: "utf8" })
    if (untar.status !== 0) {
      throw new Error(`tar failed: ${untar.stderr || "unknown error"}`)
    }
    fs.chmodSync(bin, 0o755)
    try {
      fs.unlinkSync(archive)
    } catch {}

    status.finish(true, `RedCode v${VERSION} ready! Run: redcode`)
  } finally {
    cleanup()
  }
}

main().catch((err) => {
  if (ui.interactive) ui.write(C.showCursor)
  ui.write(`${C.clearLine}  ${C.amber}! Install deferred. Run 'redcode' to retry.${C.reset}\n\n`)
  ui.close()
  process.exit(0)
})
