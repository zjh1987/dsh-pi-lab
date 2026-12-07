# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |
| < 1.0 | No |

## Reporting a vulnerability

Use GitHub's private vulnerability reporting:
<https://github.com/zjh1987/dsh-pi-lab/security/advisories/new>

Please do not open a public issue for a vulnerability. Include the affected
version, the host OS and board, and the smallest reproduction you can share.
Remove credentials and personal network details.

## Threat model

Pi Lab is a local developer tool. It runs commands **on the user's own board**
through the local OpenSSH client, as the SSH user in the selected profile.

- **Not a sandbox.** The plugin is not a security boundary between the agent and
  the board. A profile is effectively a shell account. Only connect boards and
  accounts you are willing to expose to the agent you are running.
- **Confirmation is a guard rail, not a deny-list.** Commands matching the
  built-in dangerous patterns require an explicit confirmation, and a confirmed
  command is bound to exactly the text the user reviewed. Novel destructive
  commands can still pass; review before confirming.
- **Credentials.** Profiles are stored at `~/.dsh/pi-lab/profiles.json`. On
  POSIX the file is written with mode `0600`; on Windows it relies on the
  user-profile ACL. Passwords are optional and stored in plain text when used.
  Key authentication is recommended, and the HTTP API never returns a stored
  password.
- **Network surface.** The plugin opens no port on the Raspberry Pi and starts
  no listener of its own. It serves one route on the existing DSH Web host,
  guarded by a plugin header plus Host, Origin, and Sec-Fetch-Site checks.
- **Supply chain.** The plugin has no runtime npm dependencies. Toolchain packs
  run `apt` and `pip` on the board from its configured repositories; the
  packages and versions are chosen by the board's OS, not by this repository.

## Out of scope

- Physical damage from wiring decisions that contradict the circuit review.
- The security of third-party apt/pip packages.
- Multi-user or remote-network deployments of the DSH Web GUI.
- Boards other than the Raspberry Pi 5, where pin semantics may differ.
