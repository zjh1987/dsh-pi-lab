## Summary

What does this change do, and which user problem does it solve?

## Scope

- [ ] Host (`index.js`, `knowledge.js`)
- [ ] Client (`client.js`)
- [ ] Locale (`locale/*.json`)
- [ ] Docs / metadata
- [ ] Tests

## How it was verified

- [ ] `npm test` passes
- [ ] `node --check index.js && node --check knowledge.js && node --check client.js`
- [ ] Checked on a real Raspberry Pi 5 (describe the board and OS)
- [ ] Not verified on hardware (explain why)

## Safety and privacy

- [ ] No credentials, tokens, private keys, personal host names, or IP addresses are included
- [ ] Dangerous-command handling was not weakened
- [ ] New shell commands are quoted and do not interpolate untrusted text into a shell
- [ ] New UI text exists in both `locale/zh.json` and `locale/en.json` where applicable

## Notes for reviewers

Anything non-obvious: new API operations, new `pi_lab` actions, changed config, follow-up work.
