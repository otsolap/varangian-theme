# Product

varangian-theme is the shared Astro layout, blocks, and styles for Varangian sites. A site keeps its own pages, JSON, images, and API routes.

`README.md` is the usage guide. This note states what the theme is for, and what a site should not expect it to do.

## What the theme is for

The package entry is an Astro integration. A site lists `varangianTheme()` in `integrations`. Pages import `Layout` and the blocks they render.

The theme draws the page shell, navigation, and cookie UI. A page imports the blocks it renders. The package also ships blog archive and post layouts, shared styles, and the ESLint and Prettier setup.

The site owns the content those pieces show, the cookies page, pictorial images, nav icons, and the routes the forms post to.

A site uses the theme blocks and layouts. It does not copy them into the site. It does not edit files in `node_modules/varangian-theme`. Change the site, or change this repo and release it.

Sites depend on `latest`. `npm update varangian-theme` moves a site to the newest published version. A site keeps the package manager it already has.

## What a site should not expect

The theme does not ship site pages, JSON, images, or API routes.

`ContactForm` posts to `/api/contact`. `SubscribeForm` posts to `/api/subscribe`. Those routes belong to the site. The theme does not implement them.

The theme ships no cookie list and no cookies route. The site owns the cookies page. That page names the cookies the site uses.

`Layout` does not import `Seo`. The `head` slot stays empty until the site fills it.

The theme does not load a measurement tag unless the site passes `analytics` to `Seo`.

The package tests do not render components.

The theme does not switch a site to pnpm.
