# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.2.0] - 2026-12-08

### Added

- One-field connection: type `user@host` (or a `~/.ssh/config` alias) and
  **Test and connect** probes TCP 22, runs a real login through the local
  OpenSSH client, then saves the target as the active profile.
- Target parsing accepts `user@host`, bare host, `host:2222`,
  `user@host -p 2222`, and `ssh user@host` forms.
- Automatic candidates: `~/.ssh/config` aliases plus `known_hosts` hosts that
  answer on port 22, offered as one-click buttons.
- `connection.probe`, `connection.quickAdd`, and `connection.suggest` API
  operations, and a `connect` action on the `pi_lab` agent tool.
- Failure messages name the stage (network vs. login) and explain how to finish
  passwordless setup.

### Changed

- The connection tab no longer asks for name, mode, port, user, key path,
  password, and remote directory up front; only the target is required and the
  remote directory is an optional advanced field.
- SSH is invoked without an argv `--` separator on Windows, where OpenSSH keeps
  it as a literal argument.

### Fixed

- The GUI never opened the lab because the launcher read the open-state object
  as a boolean.

## [1.1.0] - 2026-12-07

### Added

- In-panel chat that drives the live Harness Session: the lab opens on a chat
  tab and writes through the Host with `chat.state`, `chat.send`,
  `chat.cancel`, and `chat.model`.
- Model picker in the composer, backed by the live `llm` provider catalog with
  validation through `llm.resolveModelInfo()` and `agent.model.select()`; the
  current session model is preselected.
- `Pi Lab` chip under the main composer that opens the lab directly on chat.

### Changed

- Obvious return path: a **Back to chat** button in the header with an `Esc`
  hint, plus a persistent exit row at the bottom of the navigation rail.
- Visual refresh: gradient brand mark, chat hero with clickable goal
  suggestions, message bubbles with code blocks, collapsible activity console,
  and a responsive chat/model layout.
- Bootstrap now tolerates recipes without wiring and a partially available model
  catalog instead of failing the whole panel.

### Fixed

- The launcher treated the new open-state value as a boolean, so it could never
  open the lab.
- Bootstrap failed with `Cannot read properties of undefined (reading 'map')`
  because four recipes have no wiring array.
- Model catalog construction no longer throws when a provider returns no model
  list.
- The chat hero referenced an out-of-scope translator and crashed on a new
  session; it now reads `pick` from the locale context.
- `chat.state` accepts an explicit session id, so the panel cannot show another
  live session's transcript when several agents are running.
- Chat keeps its draft across `Esc`, restores the text when a send fails, only
  auto-scrolls while pinned to the bottom, offers Retry when the state load
  fails, and moves focus into the dialog with a Tab trap.
- The model menu closes on outside click or `Esc`, caps its width, and returns
  focus to its trigger.
- The chat side rail collapses below 1080 px and the header keeps its return
  action on narrow screens.

## [1.0.0] - 2026-12-07

### Added

- Full-screen **Pi Lab** workbench opened from a launcher at the sidebar foot,
  with Overview, Connection, Hardware, Toolchain, Projects, Circuit review, and
  AI copilot tabs.
- SSH transport through the local OpenSSH client, with IP or `~/.ssh/config`
  alias profiles, key auth, optional password auth through `plink`/`sshpass`,
  connection testing, and local ed25519 key generation.
- Board diagnostics: model, OS, kernel, uptime, load, memory, disk, thermal
  zone, throttling/undervoltage flags, network, I2C/SPI/UART, camera, services,
  Python packages, venv, and tool versions.
- 40-pin header reference for Raspberry Pi 5 with per-pin GPIO read/write/input,
  I2C scanning, and peripheral detection.
- Eleven toolchain packs installed through `apt` and a per-user venv.
- Nine runnable recipes (blink, button, I2C scan, BME280, camera, Flask
  dashboard, systemd service, hardware self-test, thermal stress) with local
  editing, deployment, background run, log streaming, and stop.
- Circuit review with rule checks for logic levels, 3.3V/5V power budgets,
  I2C address conflicts, PWM needs, motor loads, ADC requirements, UART console
  conflicts, reserved HAT pins, cooling, and decoupling, plus alternative-part
  suggestions.
- Agent tool `pi_lab` and a system-prompt section so goals can be executed from
  chat without explaining the platform.
- AI copilot that assembles a task brief from the goal, live board state, and
  the latest circuit review.
- Experiment log under the DSH home directory recording every mutation.

### Security

- Same-origin JSON endpoint with a plugin header, Host/Origin/Sec-Fetch-Site
  checks, and a 2 MB body limit.
- Saved passwords are never returned to the browser; the API exposes only
  `hasPassword`.
- Dangerous commands (recursive root deletion, `mkfs`, block-device writes,
  poweroff/reboot, boot-config overwrite, `curl | sh`) return
  `CONFIRM_REQUIRED` until explicitly confirmed, and a confirmation is bound to
  the exact command that was reviewed.

### Known limitations

- Targets Raspberry Pi 5 pinout and interfaces; other boards need a pin check.
- No flashing flow: a Pi 5 is a Linux board, so the platform deploys and runs.
- Board photos and schematics are interpreted by the chat model; the plugin
  supplies pin, module, and rule data for cross-checking.
- Host-side error strings are currently Chinese while the UI is bilingual.
