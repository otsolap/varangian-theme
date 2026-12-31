# Design

This note states what a site may override, and what should stay as the theme ships it.

`README.md` is the usage guide.

## What a site may override

A site may replace the `head`, `head-extra`, `header`, `footer`, and `mobile-footer` slots on `Layout`. An empty header, footer, or mobile footer slot keeps the theme component. A passed slot is the site's component for that region. The site layout is the place that passes the slots.

A site may pass `labels` on `Layout` and on blocks that accept them. It may set `--font-heading` and `--font-body` and import its own font files. The favicon uses the `favicon` prop. The default path is `/favicon.png`.

Theme CSS is in `@layer varangian`. A site rule outside that layer overrides the matching theme rule. An `is:global` style reaches elements inside a theme component. A scoped style stays on the site component that owns it.

A site rule with no media query applies at every width. It also covers the theme's tablet and desktop values for that property. A rule inside one media query applies only at that width. The theme widths are `520px`, `640px`, `768px`, `1024px`, and `1280px`.

`ContactForm` and `SubscribeForm` accept an `action` prop. The default paths are `/api/contact` and `/api/subscribe`.

Pictorial images belong to the site, in `src/assets/images/`. Nav SVG icons belong in `src/assets/images/icons/`. JSON may point at `/images/...`. The theme resolves those paths to the site files.

A site block can wrap its own content with `varangian-theme/components/CookieGate.astro`. Set `group` to `statistics` or `marketing`.

A site uses the published ESLint and Prettier configs. It does not copy the rule list.

## What should stay as the theme ships it

Charset, viewport, the generator tag, the favicon link, and the cookie bar stay in `Layout`. `Layout` draws the cookie bar and the cookie dialog after the footer slot. A site that replaces the footer still gets that UI.

`navigation` stays a required prop. The theme components read it when their slot is empty.

A replaced footer still needs a link to the cookies page and a Cookie settings button with `data-consent-open`. A replaced mobile bar that stays fixed below `768px` needs `data-mobile-footer`.

A site uses the theme blocks and layouts. It does not copy them into the site.

Pass `analytics` to `Seo` for one measurement tag. Use GA4, GTM, or Matomo. Replace `analyticsId` on `Layout` with `analytics` on `Seo`.
