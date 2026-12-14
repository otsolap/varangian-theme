# Commands

These commands are for this repo. A site keeps its own package manager.

- `pnpm test` runs Vitest on `tests/**/*.test.ts`.
- One file: `pnpm exec vitest run tests/path.test.ts`.
- `pnpm run format` writes formatting. `pnpm run lint` runs ESLint.
- There is no build script and no typecheck script.

# Code style

Prettier and ESLint own formatting. Do not restate their rules. CSS rules are in `css.md`.

- The package is ESM (`"type": "module"`).
- Source imports omit the file extension. Test imports do the same. Vitest resolves them.
- Tests live in `tests/`. They do not live in `src/`.

# Workflow

- When a change touches a tested module, run that test file before you finish.
- The tested modules are `src/lib/path.ts`, `src/lib/astro-image.ts`, `src/lib/labels.ts`, `src/lib/images.ts`, `src/scripts/cookie-consent.ts`, and `integration.mjs`.
- Run `pnpm test` with format and lint before a commit message. The order is in `maintainer.md`.
- Do not add a browser or a DOM library. Do not render components in tests.
- Do not move code only so a test can import it.
