# Planning

Create multi-phase plans when the work spans multiple distinct topics. Each phase must be independently committable. Phase 1 must not depend on phase 2 changes.

After completing each phase, stop and wait for the user to review, adjust, and commit before proceeding to the next phase.

# Git

Do not commit. Do not run `git commit`, `git commit --amend`, or `git push`. The developer makes every commit.

Before you suggest a commit message, run these commands in this order:

1. `pnpm run format`
2. `pnpm run lint`
3. `pnpm test`

All three commands must exit 0. If one fails, fix the cause and run all three again. Do not suggest a commit message until all three pass.

The commit message is one line of text. Show that line and the `git commit` command. The developer runs the command.

# Node

This repo uses Node 26.15.1, the current LTS. `.nvmrc` names that version. `package.json` sets `engines.node` to `^26.15.1`.

# Package manager

This repo uses pnpm 11.9.0. `package.json` sets that version in `packageManager`.

Do not switch a site to pnpm. A site keeps its own package manager. An npm site still runs `npm update varangian-theme`.

# Release Process

- The version in `package.json` is the release version. Match it with the git tag `vX.Y.Z`.
- Sites install `varangian-theme` at `latest` from the npm registry.
- `latest` is the newest published version. A site runs `npm update varangian-theme` to get it.
- Suggest the commit and the tag commands. Do not run them.
- After the tag is on the remote, run `pnpm publish`. The npm version matches the git tag.
- Keep `"private": false`.
- Keep `license` set to `MIT`. The copyright notice is `MIT © Otso Lappalainen`, and the name links to `https://varangianventure.com`. The `LICENSE` file is the MIT license.

# Package contents

- `package.json` `files` is an allowlist. A new root file stays out of the tarball until you add it.
- Keep `.grok` in `files`. Sites read `.grok/rules/shared-rules.md` from the installed package, so that folder must ship.
- When you add, move, or rename a root file, run `pnpm pack --dry-run` and read the file list.
