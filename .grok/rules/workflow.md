# Commands

These commands are for this repo. A site keeps its own package manager.

- `pnpm test` runs Vitest on `tests/**/*.test.ts`.
- One file: `pnpm exec vitest run tests/path.test.ts`.
- `pnpm run format` writes formatting. `pnpm run lint` runs ESLint.

# Code style

Prettier and ESLint own formatting. Do not restate their rules.

- Astro uses ESM (`import` and `export`). A published Astro package sets `"type": "module"`. This package does that.
- TypeScript source and test imports omit the file extension, except `tests/integration.test.ts`, which imports `../integration.mjs`. Astro component imports keep `.astro`. CSS imports keep `.css`. `eslint.config.js` and `prettier.config.mjs` import local files with `.js`. Vitest resolves TypeScript imports without an extension.

# Workflow

- When a change touches a tested module, run that test file before you finish.
- Run `pnpm test` with format and lint before a commit message. The order is in `maintainer.md`.
- When a test fails, fix the code. Do not change the test so that it passes.
- Do not move code only so a test can import it.
