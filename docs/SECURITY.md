# Security

This note states how cookie consent and analytics work, and the security risks that the code and README support.

`README.md` is the usage guide.

## Cookie consent

`Layout` draws the cookie bar and the cookie dialog after the footer slot. A site that replaces the footer still gets that UI. The theme ships no cookie list and no cookies route. The site owns the cookies page. That page names the cookies the site uses. The default path is `/cookies`.

The groups are necessary, statistics, and marketing. Necessary stays on. The choice is stored in the `varangian-consent` cookie for 180 days. The cookie uses `Path=/` and `SameSite=Lax`. `Secure` is set when the page is served over HTTPS. A missing or invalid cookie is no choice. The bar stays until the visitor saves one.

The theme footer links to `labels.detailsHref`. When that label is absent, the link is `/cookies`. The footer also adds a Cookie settings button with `data-consent-open`. A replaced footer needs that same link and that same button.

`VideoEmbed` keeps the player inside `CookieGate` until the visitor allows marketing cookies. The player URL is `https://www.youtube-nocookie.com/embed/...`. A site block can wrap its own content with `varangian-theme/components/CookieGate.astro`. Set `group` to `statistics` or `marketing`.

A saved choice fires `varangian:consent` on `document`. The detail is `{ necessary: true, statistics: boolean, marketing: boolean }`. The same event fires on load when a saved choice exists. `document.documentElement.dataset.consentStatistics` and `dataset.consentMarketing` are `"1"` or `"0"`.

## Analytics

Pass `analytics` to `Seo` for one measurement tag: GA4, GTM, or Matomo. A GA4 tag and a Matomo tag load after the visitor allows statistics cookies. A GTM tag loads after the visitor allows statistics or marketing cookies. GA4 and GTM set consent to denied, then grant the groups the visitor allowed. Ad consent follows the marketing choice. A later refusal reloads the page. An invalid value does nothing.

GA4 and GTM ids must match `G-` or `GTM-` plus letters and digits. A Matomo URL must be `http` or `https`, with no username, password, query, or hash. A Matomo id must be a positive integer. Analytics scripts load with `referrerPolicy` set to `no-referrer`. The analytics payload escapes `<` so it cannot close the script tag.

`head-extra` prints after `head`. The theme prints that markup unchanged. A script in `head-extra` runs when the browser parses it. Run a statistics script from the `varangian:consent` event.

## Other risks that matter for this package

`Seo` prints `jsonLd` with `set:html`. The theme does not sanitize that string. The site owns the value it passes.

A remote photo is an `http(s)` URL or a path that starts with `/_emdash/`. A site allows a photo host in the Astro image config when that host is not the site itself.

`ContactForm` and `SubscribeForm` include a honeypot field named `company`. The site API routes still own validation, spam handling, and storage. The theme does not implement those routes.

A site does not edit files in `node_modules/varangian-theme`. Change the site, or change this repo and release it.
