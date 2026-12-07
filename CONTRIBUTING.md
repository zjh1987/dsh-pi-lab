# Contributing

Thanks for taking the time to improve Pi Lab. This project is a local DeepSeek
Harness (DSH) bundle with **no build step and no runtime npm dependencies**, so a
change is usually one file edit plus `npm test`.

## Development setup

1. Clone the repository.
2. Install the checkout as a local bundle in DSH: **Settings → Plugins → Add
   plugin**, then pick the cloned directory, or ask the agent to install that
   local directory.
3. Open **Pi Lab** at the sidebar foot.

Reload rules while developing:

- **Client (`client.js`)** — refresh the Web GUI page to load the new bundle.
- **Host (`index.js`, `knowledge.js`)** — restart DSH so the Host module is
  imported again.
- Locale, icon, and `docs/` metadata are read at install/activation time.

## Checks

```bash
npm test
node --check index.js && node --check knowledge.js && node --check client.js
```

`npm test` covers:

- Host registration shape (tool, API route, prompt section).
- Client bundle load, slot registration, style injection, and JSX-free parsing.
- Locale dictionary completeness, balance, and duplicate keys.
- Manifest, exports, icon, and detail-document metadata.

## Project layout

| Path | Responsibility |
| --- | --- |
| `index.js` | Host half: profiles, SSH transport, status collection, GPIO/I2C, packs, projects, HTTP API, `pi_lab` tool, prompt section |
| `knowledge.js` | 40-pin header, toolchain packs, module guides, circuit-review rules, project recipes |
| `client.js` | Client half: launcher, full-screen overlay, seven tabs, dictionaries, CSS |
| `locale/*.json` | Plugin title/description and detail-document path |
| `docs/DETAIL*.md` | Single-image detail documents (do not add prose here; put functionality in `locale/*.json` → `meta.description`) |
| `tests/` | Dependency-free checks run by `npm test` |
| `.github/` | CI, issue forms, PR template |

## Adding a toolchain pack

Edit `PACKS` in `knowledge.js`. Each step must be idempotent and safe to re-run;
`apt` steps set `sudo: true`, everything else runs as the SSH user. Keep the
commands limited to the board's configured repositories. Add a `verify` command
that the status collector can run.

## Adding a project recipe

Edit `RECIPES` in `knowledge.js`:

- `params` provides defaults; placeholders use `{{NAME}}` and are substituted by
  the Host (only `A-Z`, `0-9`, `_` are substituted).
- `files` are written locally, then deployed file by file.
- `run` is written into a generated `run.sh`; it runs with
  `~/pilab/venv/bin` first on `PATH`.
- `wiring` and `expect` are shown in the UI and to the agent, so write them for
  a person holding a jumper wire.

## Adding a wiring guide or a review rule

- Module guides live in `MODULES`; include bus, logic level, rough current,
  wiring rows, safety, a better alternative, and a short runnable snippet.
- Review rules live in `reviewDesign()` in `knowledge.js`. Give each rule a
  unique `code`, a severity (`error`, `warn`, `info`), and bilingual
  `title`/`detail`/`fix`. Avoid false positives: state the condition you can
  actually prove from the inputs, and prefer a warning with a required check
  over an error when the design may already handle it.

## UI rules

- No JSX and no build tooling: use `React.createElement` through the `h` helper.
- Do not import `@deepseek-ai/dsh-client-*` packages. Write small controls.
- Colours come from `--dsw-alias-*` tokens; the 40-pin palette is the documented
  exception. Keep the layout readable in light and dark themes.
- Every visible string goes through the `tr(...)` helper and exists in both
  `zh` and `en` dictionaries. `npm test` fails on a missing key.
- Do not write to `document.body` outside the plugin's own style effect.

## Host rules

- Quote every path or user value with `shellQuote`; validate numbers before
  interpolation.
- Keep the same-origin checks on `/dsh-pi-lab/api`.
- Do not weaken `CONFIRM_REQUIRED` handling or auto-confirm a command.
- Never return a saved password; expose `hasPassword` instead.
- Add an experiment-log entry for every mutation that runs on the board.

## Pull requests

- One focused change per pull request.
- Update `CHANGELOG.md` under `[Unreleased]`.
- Fill in the PR template, including what was and was not tested on hardware.
- Be civil and assume good faith. Report security problems privately, per
  [SECURITY.md](SECURITY.md).

## License

By contributing you agree that your contribution is licensed under the MIT
License in [LICENSE](LICENSE).
