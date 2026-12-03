# CSS

This project uses custom CSS. Follow these standards:

- **Use rem units** instead of px (e.g., `.75rem` not `12px`)
- **Use CSS custom properties** (e.g., `var(--spacing-single)`) instead of hardcoded values for padding, margin, and gap
- **Never use `--spacing-*` variables for width/height** - use rem or px values instead
- **Use a leading zero** in decimal values (e.g., `0.9375rem` not `.9375rem`)
- **No fallback values** in CSS variables unless absolutely necessary
- **Use `background-color`** instead of the `background` shorthand
- **Use `border: 0`** instead of `border: none`
- **BEM naming convention** for component classes (e.g., `.sub-menu__item--current`)
- **SVG icons**: Use `currentColor` in SVGs and CSS `mask` property for colorization
- **Don't add unnecessary font declarations** if they're inherited from parent elements
- **Prefer flexbox over CSS grid** for layouts - use `display: flex` with `flex-wrap: wrap` for multi-column layouts instead of `display: grid`

**Brand colors (CSS custom properties in `src/styles/partials/variables.css`):**

- Primary: `--color-primary`, `--color-primary-dark`, `--color-primary-semidark`, `--color-primary-light`
- Secondary: `--color-secondary`, `--color-secondary-dark`, `--color-secondary-semidark`, `--color-secondary-light`
- Tertiary: `--color-tertiary`, `--color-tertiary-dark`, `--color-tertiary-light`

## Type and space

Heading size, heading line height, and section padding live on `:root` in `src/styles/partials/variables.css`. A wider screen replaces the variable there. A component reads the variable. Do not set a `rem` font size on a heading. Do not repeat that step in a component media query.

Line height is a unitless number. Do not set `font-size` on `html` or `:root`.

Type steps at 768px and 1024px. 1280px does not change type or section space. The mobile value is the base. The desktop size stays within 2.5 times the mobile size.

| Role          | Use for                        | Variables                                                                         | Mobile    | 768px     | 1024px   | Line height                                       |
| ------------- | ------------------------------ | --------------------------------------------------------------------------------- | --------- | --------- | -------- | ------------------------------------------------- |
| Display       | Hero title                     | `--heading-display-size`, `--heading-display-line-height`                         | 2.25rem   | 3.25rem   | 4rem     | 1.1, then 1.08 from 768px                         |
| Page title    | `h1`, article title            | `--heading-page-title-size`, `--heading-page-title-line-height`                   | 1.75rem   | 1.75rem   | 2.25rem  | 1.18, then 1.15 from 1024px                       |
| Large section | Block title                    | `--heading-section-title-large-size`, `--heading-section-title-large-line-height` | 1.875rem  | 2.125rem  | 2.5rem   | 1.15, then 1.14 from 768px, then 1.12 from 1024px |
| Section       | `h2`, banner title, form title | `--heading-section-title-size`, `--heading-section-title-line-height`             | 1.5rem    | 1.5rem    | 1.75rem  | 1.25 at every width                               |
| Subsection    | `h3`                           | `--heading-subsection-title-size`, `--heading-subsection-title-line-height`       | 1.1875rem | 1.1875rem | 1.375rem | 1.3, then 1.32 from 1024px                        |
| Card          | Card title                     | `--heading-card-title-size`, `--heading-card-title-line-height`                   | 1.0625rem | 1.0625rem | 1.125rem | 1.32 at every width                               |

A large size jump gets a tighter line height at the wider step. A small step keeps one line height. Body text uses `--line-height-body` and does not step.

Set both `font-size` and `line-height` from the same role. An element that is not that role sets its own size and its own line height. A hero subtitle is not a section title. Article description text is not a subsection title.

Nav, footer, button labels, and inputs are chrome. Give them one `rem` size and one line height. Do not put chrome on a heading variable. Do not add a breakpoint only to change that size.

Section block padding uses `--section-space`. Side padding stays `--spacing-double`. The first `section` in `main`, and a section with `section--lead`, uses `--section-space-lg` for the top padding. Those two variables change at 1024px only. Do not repeat that padding in a component media query.

## Cascade layer

Theme component CSS stays in the component `<style>` block, inside `@layer varangian`. Put new theme rules there. The theme does not have per-component override files. Do not add `src/styles/hero.css` to this repo.

A site that wants the theme look adds no override file. A site that wants a different look adds the override in that site. `src/styles/hero.css` in the site overrides `Hero`. One plain `.css` file per component. `src/styles/components.css` in the site imports those files. The site layout imports `src/styles/components.css`.

Keep each site override file outside `@layer varangian`. A rule outside the layer wins over a theme rule. A `*.module.css` file renames the classes, so the selector misses the theme element.

Do not put a large override in `<style is:global>` on the site layout. That block and a stylesheet are the same kind of CSS. The site stylesheet is the place for it.

A site rule with no media query applies at every width. For one width, use the same query as the theme.

Keep `@layer varangian`. A site stylesheet does not replace it. Astro scopes each theme selector with a `data-astro-cid` attribute. That selector beats a plain class in a site file. The layer is what lets the unlayered site file win.

## Media Query Organization

Screen widths live in `src/styles/partials/screens.css`.

**Structure media queries at the end of the file**, not nested inside selectors:

```scss
@layer varangian {
	// Mobile-first base styles
	.component {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-single);

		&__title {
			font-size: var(--heading-section-title-size);
			line-height: var(--heading-section-title-line-height);
		}
	}

	/* Tablet styles */
	@media (width >= 768px) {
		.component {
			flex-direction: row;
		}
	}

	/* Laptop styles */
	@media (width >= 1024px) {
		.component {
			gap: var(--spacing-double);
		}
	}
}
```

**Key principles:**

- Write mobile-first base styles at the top
- Use only these widths, in this order: xs `520px`, sm `640px`, md `768px`, lg `1024px`, xl `1280px`
- Group each width in one `@media` block at the end of the file
- Write the query as `(width >= 768px)` for tablet. Copy the px value from `screens.css`
- `var(--screen-md)` does not work inside `@media`
- Add a comment header before each block, such as `/* Tablet styles */` and `/* Laptop styles */`
- Only include properties that change at that breakpoint
