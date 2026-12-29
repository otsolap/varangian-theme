# Principles

varangian-theme is the shared Astro layout, blocks, and styles for Varangian sites. A site keeps its own pages, JSON, images, and API routes.

`README.md` is the usage guide. This note states the split of work and the consent and analytics rules the code follows.

## Purpose

The package entry is an Astro integration. A site lists `varangianTheme()` in `integrations`. Pages import `Layout` and the blocks they render.

The theme draws the page shell, navigation, and cookie UI. A page imports the blocks it renders. The site owns the content those pieces show, the cookies page, and the routes the forms post to.

A site uses the theme blocks and layouts. It does not copy them into the site. It does not edit files in `node_modules/varangian-theme`. Change the site, or change this repo and release it.

## What a site may override

A site may replace the `head`, `head-extra`, `header`, `footer`, and `mobile-footer` slots on `Layout`. An empty header, footer, or mobile footer slot keeps the theme component. Charset, viewport, the generator tag, the favicon, and the cookie bar stay in `Layout`. The site layout is the place that passes the slots.

A replaced footer still needs a link to the cookies page and a Cookie settings button with `data-consent-open`. A replaced mobile bar that stays fixed below `768px` needs `data-mobile-footer`.

A site may pass `labels` on `Layout` and on blocks that accept them. It may set `--font-heading` and `--font-body` and import its own font files.

Theme CSS is in `@layer varangian`. A site rule outside that layer overrides the matching theme rule.

`ContactForm` posts to `/api/contact`. `SubscribeForm` posts to `/api/subscribe`. Those routes belong to the site. The `action` prop is another path.

Pictorial images belong to the site, in `src/assets/images/`. JSON may point at `/images/...`. The theme resolves those paths to the site files.

A site uses the published ESLint and Prettier configs. It does not copy the rule list.

## Cookie consent and analytics

`Layout` draws the cookie bar and the cookie dialog after the footer slot. A site that replaces the footer still gets that UI. The theme ships no cookie list and no cookies route. The site owns the cookies page. That page names the cookies the site uses. The default path is `/cookies`.

The groups are necessary, statistics, and marketing. Necessary stays on. The choice is stored in the `varangian-consent` cookie for 180 days. A missing or invalid cookie is no choice. The bar stays until the visitor saves one.

`VideoEmbed` keeps the player inside `CookieGate` until the visitor allows marketing cookies. A site block can wrap its own content with `varangian-theme/components/CookieGate.astro`. Set `group` to `statistics` or `marketing`.

Pass `analytics` to `Seo` for one measurement tag: GA4, GTM, or Matomo. A GA4 tag and a Matomo tag load after the visitor allows statistics cookies. A GTM tag loads after the visitor allows statistics or marketing cookies. GA4 and GTM set consent to denied, then grant the groups the visitor allowed. Ad consent follows the marketing choice. A later refusal reloads the page. An invalid value does nothing.

A saved choice fires `varangian:consent` on `document`. The same event fires on load when a saved choice exists. A script in `head-extra` runs when the browser parses it. Run a statistics script from the `varangian:consent` event.
