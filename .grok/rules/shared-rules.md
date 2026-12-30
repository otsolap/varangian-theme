# Varangian theme — shared rules

These rules apply when a site installs varangian-theme.

## General

- When you work in a site, do not edit files in `node_modules/varangian-theme`. Change the site, or change the theme repo and release it.
- Use the theme blocks and layouts. Do not copy them into the site.
- Use Node 26 LTS. The theme package sets `engines.node` to `^26.15.1`.

## Git

- NEVER commit directly. Instead, suggest an appropriate commit message to the developer.

## Planning

- Create multi-phase plans when the work spans multiple distinct topics. Each phase must be independently committable. Phase 1 must not depend on phase 2 changes.
- After completing each phase, stop and wait for the user to review, adjust, and commit before proceeding to the next phase.

## Lint

Use the published ESLint and Prettier configs. Do not copy the rule list into the site.

`eslint.config.js`:

```js
import { eslintConfig } from 'varangian-theme/tools/eslint-config';

export default [...eslintConfig];
```

`prettier.config.mjs`:

```js
import { prettierConfig } from 'varangian-theme/tools/prettier-config';

export default {
	...prettierConfig,
};
```

`npm update varangian-theme` updates these tools.
