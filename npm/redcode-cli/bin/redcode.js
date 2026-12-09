#!/usr/bin/env node
"use strict"

const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const { spawnSync } = require("node:child_process")

const root = path.join(__dirname, "..")
const vendorBin = path.join(root, "vendor", "redcode")
const installScript = path.join(root, "scripts", "install.js")

function run(binary, args) {
  const result = spawnSync(binary, args, { stdio: "inherit" })
  if (result.error) {
    if (result.error.code === "EACCES") {
      // Fallback for noexec mounts (e.g., certain Android / shared filesystems)
      const fallbackDir = path.join(os.homedir(), ".redcode-run")
      const fallbackBin = path.join(fallbackDir, "redcode")
      fs.mkdirSync(fallbackDir, { recursive: true })
      fs.copyFileSync(binary, fallbackBin)
      fs.chmodSync(fallbackBin, 0o755)
      const retry = spawnSync(fallbackBin, args, { stdio: "inherit" })
      if (retry.error) {
        console.error(retry.error.message)
        process.exit(1)
      }
      process.exit(retry.status ?? 1)
    }
    console.error(result.error.message)
    process.exit(1)
  }
  process.exit(result.status ?? 1)
}

const args = process.argv.slice(2)
if (args[0] === "--reinstall-binary") {
  const res = spawnSync(process.execPath, [installScript, "--force"], { stdio: "inherit" })
  process.exit(res.status ?? 1)
}

let binary = process.env.REDCODE_BIN
if (!binary) {
  if (!fs.existsSync(vendorBin)) {
    spawnSync(process.execPath, [installScript], { stdio: "inherit" })
  }
  binary = vendorBin
}

if (!fs.existsSync(binary)) {
  console.error("\x1b[38;5;196mRedCode CLI binary is not installed.\x1b[0m")
  console.error("Run: \x1b[1mredcode --reinstall-binary\x1b[0m  or  \x1b[1mnpm rebuild redcode-cli --foreground-scripts\x1b[0m")
  process.exit(1)
}

run(binary, args)
