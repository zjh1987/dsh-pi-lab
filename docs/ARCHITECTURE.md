# Architecture

Pi Lab is a DeepSeek Harness bundle with a Host half and a Client half. The
browser never talks to the Raspberry Pi directly: it calls one same-origin JSON
route, and the Host owns every SSH process and every file.

```text
┌──────────────────────────── Browser ────────────────────────────┐
│ client.js                                                       │
│  sidebar.footer.action  →  Pi Lab launcher                      │
│  shell.overlay          →  full-screen workbench (seven tabs)   │
└───────────────────────────────┬─────────────────────────────────┘
                                │ fetch /dsh-pi-lab/api
                                │ x-dsh-pi-lab: 1, same-origin
┌───────────────────────────────▼─────────────────────────────────┐
│ Host process (index.js)                                         │
│  profiles · projects · experiments   ~/.dsh/pi-lab              │
│  webServer route · pi_lab tool · system-prompt section          │
└───────────────────────────────┬─────────────────────────────────┘
                                │ child_process: ssh / plink
┌───────────────────────────────▼─────────────────────────────────┐
│ Raspberry Pi 5                                                  │
│  pinctrl · i2cdetect · rpicam-hello · systemctl · project files │
└─────────────────────────────────────────────────────────────────┘
```

## Host half

`index.js` is a dependency-free ES module mounted by the bundle patch
(`cordis.patch.yml`). It registers three things:

- `ctx.tools.register` — the `pi_lab` tool.
- `ctx.webServer.register` — the exact route `/dsh-pi-lab/api`.
- `ctx.systemPrompt.section` — a short usage contract for the agent.

Internally it is organised as:

| Area | What it does |
| --- | --- |
| Profiles | `profiles.json`, `parseTarget()` for `user@host`, validation, active profile |
| Transport | builds `ssh`/`plink`/`sshpass` argv, captures bounded output, marks connection state |
| Reachability | `probePort()` gives the cheap TCP answer the panel shows before any login |
| Status | one Python script over SSH returns JSON; the Host parses it and derives checks |
| Pins and buses | `pinctrl`/`raspi-gpio`, `i2cdetect`, with a one-shot passwordless-sudo retry |
| Packs | ordered `apt`/`pip` steps, sudo probe, per-step results |
| Projects | local files, templated recipes, per-file upload over SSH stdin, `run.sh`, pid/log/stop |
| Review | calls `reviewDesign()` from `knowledge.js` |
| Experiments | append-only local JSON array, capped |

`knowledge.js` is pure data and pure functions: the pinout, packs, module
guides, recipes, and `reviewDesign()`. It is safe to import without a Host.

## HTTP API

`GET /dsh-pi-lab/api` returns the bootstrap payload: profiles (passwords
removed), connection marks, pinout, packs, modules, recipes with rendered
defaults, recent experiments, state directory, and runtime facts.

`POST /dsh-pi-lab/api` takes `{ op, ... }`:

| Operation | Purpose |
| --- | --- |
| `profile.save` / `profile.delete` / `profile.activate` | profile lifecycle |
| `connection.probe` | parse `user@host`, probe TCP 22, then attempt a real SSH login without saving |
| `connection.quickAdd` | probe, and on success save the target as the active profile |
| `connection.suggest` | `~/.ssh/config` aliases plus `known_hosts` hosts reachable on port 22 |
| `connection.test` | run a banner check over SSH for a saved profile |
| `status` | light or deep board snapshot plus diagnosis |
| `exec` | one shell command; dangerous patterns need `confirm: true` |
| `gpio.get` / `gpio.set` / `i2c.scan` | pin and bus operations |
| `packs.install` | install one or more toolchain packs |
| `project.list/create/read/save/delete` | local project files and metadata |
| `project.deploy/run/log/stop` | upload, start with `setsid`, read the tail, stop the group |
| `review` | circuit rules |
| `experiments.list` | recent mutations |
| `chat.state` | live Session id, workspace, model, busy state, last messages |
| `chat.models` | provider/model catalog from `ctx.llm` plus the current selection |
| `chat.send` | `agent.followup()` with one user message |
| `chat.cancel` | `agent.cancel()` for the active turn |
| `chat.model` | validate with `llm.resolveModelInfo()` then `agent.model.select()` |
| `keygen` | create or reuse a local ed25519 key |

## Client half

`client.js` is a plain script registered through `window.__ModuleLoader__.load`.
It declares no build step and imports only `react` from the browser module table.

- `sidebar.footer.action` — `pi-lab-launcher`, an icon-only button that becomes
  an icon plus label when the sidebar is wide.
- `conversation.composer.dock` — `pi-lab-dock`, a small chip under the main
  composer that opens the lab on the chat tab.
- `shell.overlay` — `pi-lab-workbench`, registered with a negative order so host
  toasts still paint above it. It renders nothing while closed.

The overlay keeps all eight tabs mounted and hides the inactive ones, so an
install, a project draft, a log, or a review result survives tab switches. The
chat tab reads and writes the live Session through the Host; it never keeps a
second copy of the conversation.

## Safety layers

1. The route requires a plugin header plus Host, Origin, and `Sec-Fetch-Site`
   checks; the body is capped at 2 MB.
2. Profiles are stored under the DSH home directory; the API never returns a
   stored password.
3. `exec` matches a dangerous-pattern list and returns `CONFIRM_REQUIRED` with
   the exact command and reason. A confirmation is bound to the reviewed text.
4. The UI stops a project's remote process before deleting the local project.
5. The plugin opens no port on the Pi and starts no listener of its own.

## Data layout

```text
~/.dsh/pi-lab/
  profiles.json      connection profiles (mode 0600 on POSIX)
  experiments.json   recent mutations, newest last, capped
  projects/<name>/   local project files + meta.json
  keys/id_ed25519    generated key pair
```

Remote files live under `~/pilab` by default (configurable per profile), in
`projects/<name>/`, with `run.sh`, `run.log`, and `run.pid`.

## Testing

`npm test` runs three dependency-free checks:

- `tests/host-smoke.mjs` mounts the Host with a fake Cordis context and asserts
  the tool, route, and prompt registrations.
- `tests/client-check.mjs` parses the locale dictionaries, compares them with
  every `tr(...)` key, then loads the client bundle with stubbed `window`,
  `document`, and `react` and asserts both slot registrations.
- `tests/manifest-check.mjs` validates the manifest, exports, icon, detail
  documents, and the no-JSX / no-Client-package constraints.

There is no DOM renderer and no hardware in CI; those remain manual checks.

## Extension points

| Want to add | Edit |
| --- | --- |
| A toolchain pack | `PACKS` in `knowledge.js` |
| A project recipe | `RECIPES` in `knowledge.js` |
| A wiring guide | `MODULES` in `knowledge.js` |
| A circuit rule | `reviewDesign()` in `knowledge.js` |
| An API operation | `runOperation()` in `index.js` + a client caller |
| A tab | `client.js` panels + `TabPanels` + one nav entry |
| A chat capability | `runOperation()` `chat.*` cases + `ChatTab` in `client.js` |
