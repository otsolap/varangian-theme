# varangian-theme

Shared Astro layout, blocks, and styles. Each site keeps its own pages, JSON, images, and API routes.

## Package

The npm package name is `varangian-theme`. Sites depend on `latest`, which is the newest published version. `npm update varangian-theme` moves a site to that version.

Work in this repo uses Node 26.15.1, the current LTS. `.nvmrc` names that version. `package.json` sets `engines.node` to `^26.15.1`. This repo also uses pnpm. A site keeps the package manager it already has.

The package entry is an Astro integration. A site lists `varangianTheme()` in `integrations`.

## Assets

Pictorial images belong to the site, in `src/assets/images/`. Nav SVG icons belong in `src/assets/images/icons/`. JSON may point at `/images/...`. The theme resolves those paths to the site files.

A remote photo is an `http(s)` URL or a path that starts with `/_emdash/`. `Hero`, `TextAndImage`, `Image`, `ImageGallery`, `ImageCarousel`, and the article cover draw that photo with `AstroImage`. A site can also import `varangian-theme/components/AstroImage.astro`. The component asks the site image service for AVIF and WebP. It sets `srcset` and `sizes` for the slot. A JPEG XL file stays one `img`. A file the service cannot transform stays one `img`. The large view in `Image` stays one `img`. Repo files under `src/assets/images/` stay on `ContentImage`. A site allows a photo host in the Astro image config when that host is not the site itself.

## Blocks

Blocks are Astro components at `varangian-theme/components/blocks/`. A page imports the block it renders, such as `varangian-theme/components/blocks/Hero.astro`.

`ImageGallery` is a wrapping grid. `ImageCarousel` is a finite horizontal track with previous and next buttons. A narrow viewport shows 1.5 images, a tablet shows 2.5, and a laptop or wider viewport shows 3.5. On a narrow viewport the buttons sit below the optional `title` and `summary` and above the images. A wider viewport keeps the buttons beside the heading. Each image is a tab stop. The track does not loop and does not autoplay.

`ContactForm` posts to `/api/contact`. `SubscribeForm` posts to `/api/subscribe`. Those routes belong to the site. The `action` prop is another path.

## Layout

`varangian-theme/layouts/Layout.astro` is the page shell. It draws the theme header, footer, and mobile footer around the default slot. The default slot is the page content.

The layout has five named slots.

| Slot            | Theme component when the slot is empty |
| --------------- | -------------------------------------- |
| `head`          | none                                   |
| `head-extra`    | none                                   |
| `header`        | `Header`                               |
| `footer`        | `Footer`                               |
| `mobile-footer` | `MobileFooter`                         |

Charset, viewport, the generator tag, and the favicon link stay in `Layout`. The favicon uses the `favicon` prop. The default path is `/favicon.png`.

The `head` slot stays empty until the site fills it. Render `Seo` in that slot. `Seo` takes `pageTitle`, `robots`, and `siteName`. Description, canonical URL, locale, image fields, `twitterSite`, `jsonLd`, `sitemapHref`, and `analytics` stay on `Seo`.

`head-extra` prints after `head`. Use it for a verification meta tag, a font preload, or another tag. The theme prints that markup unchanged. A script in `head-extra` runs when the browser parses it. Run a statistics script from the `varangian:consent` event.

```astro
---
import Layout from 'varangian-theme/layouts/Layout.astro';
import Seo from 'varangian-theme/components/Seo.astro';
---

<Layout navigation={navigation}>
	<Seo
		slot="head"
		pageTitle="Page title"
		robots="index, follow"
		siteName="Site name"
	/>
	<meta slot="head-extra" name="google-site-verification" content="token" />
</Layout>
```

An empty header, footer, or mobile footer slot keeps the theme component. A passed slot is the site's component for that region. The site layout is the place that passes the slots. `navigation` stays a required prop. The theme components read it when their slot is empty.

## Cookies

`Layout` draws the cookie bar and the cookie dialog after the footer slot. A site that replaces the footer still gets that UI.

The site owns the cookies page. That page names the cookies the site uses. The theme ships no cookie list and no cookies route. The default path is `/cookies`.

The theme footer links to `labels.detailsHref`. When that label is absent, the link is `/cookies`. The footer also adds a Cookie settings button with `data-consent-open`. A replaced footer needs that same link and that same button.

Below `768px`, the cookie bar sits above `[data-mobile-footer]`. A replaced mobile bar that stays fixed needs that attribute.

`VideoEmbed` keeps the player inside `CookieGate` until the visitor allows marketing cookies. A site block can wrap its own content with `varangian-theme/components/CookieGate.astro`. Set `group` to `statistics` or `marketing`. Put a video gate in a frame with `position: relative` and a 16:9 box.

Pass `analytics` to `Seo` for one measurement tag. Use one of these three values.

```astro
analytics={{ vendor: 'ga4', id: 'G-XXXXXXXX' }}
analytics={{ vendor: 'gtm', id: 'GTM-XXXX' }}
analytics={{ vendor: 'matomo', url: 'https://matomo.example/', id: '1' }}
```

A GA4 tag and a Matomo tag load after the visitor allows statistics cookies. A GTM tag loads after the visitor allows statistics or marketing cookies. GA4 and GTM set consent to denied, then grant the groups the visitor allowed. Ad consent follows the marketing choice. A later refusal reloads the page. An invalid value does nothing. Replace `analyticsId` on `Layout` with `analytics` on `Seo`.

A saved choice fires `varangian:consent` on `document`. The detail is `{ necessary: true, statistics: boolean, marketing: boolean }`. The same event fires on load when a saved choice exists. `document.documentElement.dataset.consentStatistics` and `dataset.consentMarketing` are `"1"` or `"0"`.

## Offcanvas

`varangian-theme/components/Offcanvas.astro` is a modal panel. It slides in from the right.

Pass one `<button type="button">` in the `trigger` slot. Pass the panel content in the default slot. The component draws a Close button.

`label` names the dialog. `id` is optional.

The header uses this panel below `768px`. The bar shows the title and a Menu button. The links and the call to action are inside the panel. From `768px`, the Menu button is hidden. The header nav shows the same links.

## Styles

Theme CSS is in `@layer varangian`. A site rule outside that layer overrides the matching theme rule. An `is:global` style reaches elements inside a theme component. A scoped style stays on the site component that owns it.

A site rule with no media query applies at every width. It also covers the theme's tablet and desktop values for that property. A rule inside one media query applies only at that width. The theme widths are `768px`, `1024px`, and `1280px`.

## Fonts

`--font-heading` and `--font-body` use the system font. A site sets those two variables and imports its own font files.

## Lint

The package publishes the ESLint and Prettier setup. A site adds two files. It does not copy the rule list.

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

`npm install varangian-theme` installs ESLint, Prettier, and the Astro plugins. The site then runs `npx eslint .` and `npx prettier --write .`.

## Tests

The package keeps tests in `tests/`. They use Vitest in Node. `pnpm test` runs them.

The tests cover path matching, image width steps, image lookup, labels, the consent cookie, `analyticsTag` and GA4, GTM, and Matomo loading, and the integration hook. They do not render components.

## Rights

MIT © [Otso Lappalainen](https://varangianventure.com)

## Site rules

Rules for this repo live in `.grok/rules/`. Grok loads that folder. Cursor loads `AGENTS.md`, which points at the same folder.

A site's `AGENTS.md` points at the installed copy, `node_modules/varangian-theme/.grok/rules/shared-rules.md`. `npm update varangian-theme` replaces that copy.
