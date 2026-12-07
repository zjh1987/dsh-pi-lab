# Pi Lab · Raspberry Pi 5 AI lab

**English** | [简体中文](README.zh.md)

[![CI](https://github.com/zjh1987/dsh-pi-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/zjh1987/dsh-pi-lab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Pi Lab overview](docs/preview.svg)

A [DeepSeek Harness](https://github.com/deepseek-ai) plugin that turns a
Raspberry Pi 5 into a conversational workbench. Open the full-screen lab from
the sidebar, connect over SSH, inspect the board, install toolchains, drive the
40-pin header, scaffold and run projects, review a wiring plan, and hand a
natural-language goal to the agent.

## Why

Working on a Pi is a loop of shell commands, pin lookups, dependency installs,
file uploads, and "did it actually run?". Pi Lab keeps that loop in one place
and gives the agent a typed surface for it instead of ad-hoc shell calls:

- the Host owns SSH, files, and every mutation;
- the model gets a `pi_lab` tool with the same operations as the UI;
- wiring and power problems are checked by rules before code is written;
- every run leaves a log and an experiment record.

## Features

- **Connection** — IP or `~/.ssh/config` alias, key auth, optional password auth
  through `plink`/`sshpass`, connection test, local ed25519 key generation.
- **Board diagnostics** — model, OS, kernel, uptime, load, memory, disk, thermal
  zone, throttling and undervoltage flags, network, I2C/SPI/UART, camera,
  running services, Python packages, venv, and tool versions. Each item is
  graded OK / warning / failure with a concrete fix.
- **Hardware** — clickable 40-pin header for the Pi 5, GPIO read/write/input,
  I2C scan, peripheral detection, and a remote shell with a second-confirmation
  gate for dangerous commands.
- **Toolchain** — eleven installable packs: base, GPIO, I2C, SPI, serial,
  camera, vision, Node.js, Docker, MQTT, and Adafruit Blinka.
- **Projects** — nine runnable recipes (blink, button, I2C scan, BME280, camera,
  Flask dashboard, systemd service, hardware self-test, thermal stress) plus a
  file editor, per-file deploy, background run, live log, and stop.
- **Circuit review** — checks for 5V signals into 3.3V pins, power budgets, I2C
  address conflicts, PWM needs, motor loads, missing ADCs, UART console
  conflicts, reserved HAT pins, cooling, and decoupling, with alternative-part
  suggestions.
- **AI copilot** — builds a task brief from the goal, the latest board state,
  and the latest review, ready to paste into the chat.

## Requirements

- DeepSeek Harness with plugin support. Verified against `0.2.2-rc.5`.
- An OpenSSH client on the machine running DSH (Windows 10/11 ships one).
- A Raspberry Pi 5 with SSH enabled, on the same network.
- Key authentication is recommended. Password login needs `plink` (PuTTY) or
  `sshpass` locally, because OpenSSH cannot take a password non-interactively.
- Installing packs needs passwordless `sudo` on the Pi. Without it the platform
  lists the exact commands to run by hand.

## Install

1. Clone this repository somewhere permanent.
2. In DSH open **Settings → Plugins → Add plugin** and select the cloned
   directory.
3. If DSH asks for a restart, restart it. Then refresh the Web page.
4. Click **Pi Lab** at the sidebar foot (beside Settings).

There is no build step, no `npm install`, and no runtime dependency.

## Quick start

1. **Connection** — enter the Pi address, user, and private key path; or click
   **Generate key** and append the printed public key to the Pi's
   `~/.ssh/authorized_keys`. Save, then run **Test connection**.
2. **Overview** — run a check. Fix anything marked as a failure before wiring.
3. **Toolchain** — install `base` and `gpio`.
4. **Projects** — create `my-blink` from the `blink` recipe, then **Deploy and
   run**, and read the log.
5. **Circuit review** — add the modules and pins you plan to use and run the
   review before powering anything.

## Tabs

| Tab | What it does |
| --- | --- |
| Overview | Live metrics, graded checks, quick actions, recent activity |
| Connection | Profiles, key generation, connection test, troubleshooting |
| Hardware | 40-pin map, GPIO control, I2C scan, peripherals, shell |
| Toolchain | Packs, versions, Python libraries, venv, install results |
| Projects | Recipes, editor, deploy, run, log, stop, delete |
| Circuit review | Goal, modules, pins, power source, findings, better options |
| AI copilot | Task brief, one-line prompt, agent flow, experiment log |

## Agent tool

The plugin registers `pi_lab` and a short system-prompt contract, so a request
such as "blink an LED on GPIO17 and show me the log" can be executed directly.
Actions:

`status`, `diagnose`, `exec`, `gpio`, `i2c`, `packs`, `install`, `profiles`,
`projects`, `create`, `deploy`, `run`, `log`, `stop`, `recipe`, `review`,
`knowledge`, `setup`.

The agent is instructed to call `status` first, review wiring before coding, and
never set `confirm: true` without the user's explicit approval of that exact
command.

## Safety model

- The plugin opens **no port on the Pi** and starts no listener; every operation
  goes through the local `ssh` process.
- The HTTP route `/dsh-pi-lab/api` requires a plugin header plus Host, Origin,
  and `Sec-Fetch-Site` checks, and caps the body at 2 MB.
- Saved passwords are never returned to the browser; the API exposes only
  `hasPassword`.
- Dangerous commands (recursive root deletion, `mkfs`, block-device writes,
  poweroff/reboot, boot-config overwrite, `curl | sh`) return
  `CONFIRM_REQUIRED` with a reason. A confirmation is bound to the exact command
  that was reviewed.
- Deleting a project stops its remote process first.

See [SECURITY.md](SECURITY.md) for the full threat model. Pi Lab is a developer
tool, not a sandbox: a profile is effectively a shell account.

## Data

```text
~/.dsh/pi-lab/
  profiles.json      connection profiles (0600 on POSIX)
  experiments.json   recent mutations
  projects/<name>/   local project files and meta.json
  keys/id_ed25519    generated key pair
```

Remote files live under `~/pilab` by default, configurable per profile. Nothing
is written into this repository.

## Status and limitations

- Verified against DSH `0.2.2-rc.5`: tool registration, both Client slots, the
  HTTP API, project create/read/save/delete, the dangerous-command gate, and the
  SSH failure path.
- **Hardware verification is manual.** The project has no Pi in CI; please open
  an issue with your board and OS if something behaves differently.
- Targets the Raspberry Pi 5 pinout. Other boards need a pin check.
- No flashing flow: a Pi 5 runs Linux, so the platform deploys and runs. Pico or
  ESP32 flashing would be a separate pack.
- Board photos and schematics are interpreted by the chat model; the plugin
  supplies pin, module, and rule data for cross-checking.
- Host-side error strings are currently Chinese while the UI is bilingual. A
  translation pass is a good first contribution.

## Development

```bash
npm test
node --check index.js && node --check knowledge.js && node --check client.js
```

The checks cover Host registration, Client bundle loading, slot registration,
locale completeness, and the manifest/icon/detail metadata. There is no DOM
renderer and no hardware in CI.

See [CONTRIBUTING.md](CONTRIBUTING.md) and
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE) © 2026 zjh1987
