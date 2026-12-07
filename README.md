# Pi Lab · Raspberry Pi 5 AI lab

**English** | [简体中文](README.zh.md)

[![CI](https://github.com/zjh1987/dsh-pi-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/zjh1987/dsh-pi-lab/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

![Pi Lab overview](docs/preview.svg)

A [DeepSeek Harness](https://github.com/deepseek-ai) plugin that turns a
Raspberry Pi 5 into a conversational workbench. Open the full-screen lab from
the sidebar, chat with the same agent session, connect over SSH, inspect the
board, install toolchains, drive the 40-pin header, scaffold and run projects,
review a wiring plan, and switch models from the catalog you already have.

## Features

- **In-panel chat** — the lab opens on a chat box wired to the live Harness
  session. Type a goal and the agent runs `pi_lab` operations; the same history,
  tools, and model are shared with the main chat. **Back to chat** (or `Esc`)
  returns to the original interface.
- **Model picker** — the composer shows the session model and lets you switch to
  any model advertised by the installed providers, validated before selection.
- **Connection** — one `user@host` field: TCP probe first, then a real SSH login
  through the local OpenSSH client, reusing existing keys, `ssh-agent`, and
  `~/.ssh/config`; reachable hosts are suggested automatically and a successful
  test is saved as the active profile.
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
- Passwordless SSH is recommended: if `ssh user@host` already works from your
  terminal without a prompt, Pi Lab reuses exactly that (your keys, `ssh-agent`,
  and `~/.ssh/config`). Nothing else needs to be configured in the plugin.

## Install

1. Clone this repository somewhere permanent.
2. In DSH open **Settings → Plugins → Add plugin** and select the cloned
   directory.
3. If DSH asks for a restart, restart it. Then refresh the Web page.
4. Click **Pi Lab** at the sidebar foot (beside Settings).

There is no build step, no `npm install`, and no runtime dependency.

## Connect in one field

The **Connection** tab needs a single value — `user@host`, for example
`pi@192.168.1.50`. A `~/.ssh/config` alias works too, and `host:2222` or
`user@host -p 2222` are accepted.

1. Type the target and press **Test and connect**.
2. Pi Lab first probes TCP port 22, then runs a real SSH login using the local
   OpenSSH client, so existing keys, `ssh-agent`, and `~/.ssh/config` all apply.
3. On success the target is saved as the active profile. On failure the panel
   says which stage failed: network, or login (`passwordless SSH is not set up
   yet`).

Hosts from `~/.ssh/config` and `known_hosts` that answer on port 22 are offered
as one-click suggestions, so a machine you already use is usually one click
away. Ports, keys, and identity files belong in `~/.ssh/config`; only the remote
lab directory is an optional advanced setting.

If passwordless login is missing, run `ssh user@host` once in a terminal to
accept the host key and complete the login, or run `ssh-copy-id user@host`; Pi
Lab deliberately does not collect passwords through a dialog.

## Quick start

1. Click **Pi Lab** at the sidebar foot, or the **Pi Lab** chip under the main
   composer. The lab opens on the chat tab.
2. Type a goal such as "check the board and tell me what needs attention" and
   press Enter. The agent answers in the same session; **Back to chat** returns
   to the normal view.
3. **Connection** — enter the Pi address, user, and private key path; or click
   **Generate key** and append the printed public key to the Pi's
   `~/.ssh/authorized_keys`. Save, then run **Test connection**.
4. **Overview** — run a check. Fix anything marked as a failure before wiring.
5. **Toolchain** — install `base` and `gpio`.
6. **Projects** — create `my-blink` from the `blink` recipe, then **Deploy and
   run**, and read the log.
7. **Circuit review** — add the modules and pins you plan to use and run the
   review before powering anything.

## Tabs

| Tab | What it does |
| --- | --- |
| Chat | Talk to the live session, pick a model, run suggested goals |
| Overview | Live metrics, graded checks, quick actions, recent activity |
| Connection | Profiles, key generation, connection test, troubleshooting |
| Hardware | 40-pin map, GPIO control, I2C scan, peripherals, shell |
| Toolchain | Packs, versions, Python libraries, venv, install results |
| Projects | Recipes, editor, deploy, run, log, stop, delete |
| Circuit review | Goal, modules, pins, power source, findings, better options |
| AI copilot | Task brief, one-line prompt, agent flow, experiment log |

## Chat and models

The chat tab is not a separate assistant. It reads and writes the live Harness
Session through the Host:

- `chat.state` returns the session id, workspace, model, busy state, and the
  last messages.
- `chat.send` calls `agent.followup()` with a user message, so the turn appears
  in the main chat as well.
- `chat.cancel` cancels the active turn.
- `chat.model` validates `provider/model` with `llm.resolveModelInfo()` and then
  records the choice through `agent.model.select()`.

The model menu lists every provider that advertises models, with the current
session model preselected. The small **Pi Lab** chip under the main composer
opens the lab directly on this tab.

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
