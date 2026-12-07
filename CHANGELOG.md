# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
