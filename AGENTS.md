# Brisk: multi-purpose shop theme for RP Shop (reusable, GPL-2.0-or-later, Witsberry)

## Tokens (tailwind.css) and why
- Colour roles canvas, surface, sunken, ink, muted, line, field, accent, accent-hover, accent-ink, focus, success, warning, danger → `--b-*` raw values, light (`-l`) and dark (`-d`) sets. `html[data-scheme]` = option color_scheme (light | dark | auto = prefers-color-scheme). No light-dark() (the compiler rewrites it).
- 2.0 direction (owner, 2026-12-19): editorial boutique. Warm paper bg #f5f1ea, ink #1e1c19, muted #5f594f, hairlines #dcd4c6, one deep olive accent (#3f4a2b, option `accent`; dark `accent_dark` #b8c596). Hairlines instead of boxes, small-caps labels (`.brisk-eyebrow`, 0.12em tracking), large images on soft tints. Contrast: text 15:1, muted 6.3:1, accent 8.7:1 on bg; white on accent 9.4:1; field borders 3.5:1.
- Type: Fraunces 500 headings + Figtree body by default (`font_pair` fraunces; figtree | bricolage | system → html class `brisk-font-*`; default head font is set in :root). Scale 1.25, display fluid 38-64px. Fonts OFL, self-hosted; Figtree and (when used) Fraunces preloaded.
- One radius (`--b-radius` 3px; `brisk-radius-sharp|round` 0/10px), one shadow `--shadow-pop`, motion 150-250ms `--ease-out-brisk`, image hover zoom 700ms; 4/8 spacing.

## Files
- `parts/base.html`: html classes from options, head (brisk-early.js sets `.js`, font preload, CSS, Turbo, brisk.js), per-page flags on body (`data-brisk-free*`), `turbo-visit-control reload` on checkout/account (`shop_page`) and variable products (RP Shop scripts expect a full load). Includes announcement, header, footer, cart drawer.
- Checkout focus mode: `shop_page == "checkout"` (incl. order-pay/received) → body `.brisk-focus`, `parts/checkout-header.html` (back to cart via `shop_cart_url` or cart_page, logo, lock + checkout_label) and `parts/checkout-footer.html` (copyright, checkout_links, payment labels) instead of announcement/header/footer; no drawer.
- `parts/header.html`: 3-column grid (nav left, logo centred, tools right); menu button (phone) + `nav` (one sub level; no-JS: links shown inline), logo (Settings › General logo; logo_dark option), search link (opens `#brisk-search` dialog; no-JS goes to the Shop page or home), account link, cart link (`data-brisk-cart-open` opens the drawer; no-JS goes to the cart page), header_cta.
- `parts/cart-drawer.html`: `<dialog id="brisk-cart-drawer" data-turbo-permanent>` + `<turbo-frame id="brisk-cart" data-src=cart page>` (src set by JS on first open).
- `parts/footer.html` (3 link columns, social, payment labels), `parts/announcement.html`, `parts/icons.html` (Lucide ISC, stroke 2), `parts/links.html` (macro `a()`: prints link options only for http(s), mailto or same-site paths, never broken), `parts/card.html`, `parts/post-list.html`, `parts/pagination.html`, `parts/comments.html`.
- `templates/`: index (blog, archives), search, singular (front page = landing: blocks only, sr-only h1 when content has none; RP Shop pages via `shop_page` get a wide column and body-level `brisk-page-<kind>`; pages; posts), 404, `single-product.html` (replaces RP Shop's: same fields/hooks, `#brisk-buy` form, Brisk gallery `data-brisk-gallery`, trust badges, sticky buy bar, related).
- `templates/plugins/rp-shop/cart/cart.html`: RP Shop cart markup (no frame: shortcode output goes through content filters, which split custom elements; `templates/singular.html` wraps the Cart page's content in `<turbo-frame id="brisk-cart" data-brisk-own>` when `shop_page == "cart"`); forms `data-turbo="true"`; links `data-turbo-frame="_top"`; checkout `data-turbo="false"`; `data-brisk-subtotal|items|decimals` from RP Shop >= 0.23.7 (`subtotal_amount`, `item_count`, `currency_decimals`; absent → no progress bar).
- `templates/plugins/rp-shop/parts/product-options.html`: RP Shop's options form + `id="brisk-buy"`, `.brisk-qty`.
- `templates/plugins/rp-shop/archive-product.html`, `templates/taxonomy-product_cat.html`, `templates/taxonomy-product_tag.html`, `templates/plugins/rp-shop/parts/catalog.html` (chips, count + auto-submitting sort `data-brisk-autosubmit`, no search box: header search covers it), `templates/plugins/rp-shop/parts/product-card.html` (4:5 media, `p.image2` hover image when RP Shop provides it, quick add form on the image = RP Shop add form, Sold out / Sale badges).
- `templates/single-product.html`: stacked gallery (`.brisk-gallery-list`, swipe row on phones), sticky buy column, quantity stepper (`data-brisk-stepper`, `data-brisk-step`), Details / Shipping / Returns `<details>` panels (post.content, options shipping_info / returns_info).
- Home page is content, not template: page "Home" built from the pattern sections (`.brisk-landing` on the front page).
- `assets/css/components.css` (layout, buttons, fields, header, nav, dialogs, drawer, footer, cards, comments, view transitions), `blocks.css` (every core block; `.brisk-content` named-grid widths content 45rem / wide 80rem / full; palette classes), `patterns.css` (section classes below + icon masks), `shop.css` (RP Shop restyle; `--rps-*` mapped to tokens; RP Shop's shop.css isn't loaded on Shop/category pages, so catalog, cards, product, cart, reviews are styled in full here).
- `assets/js/brisk.js`: delegated handlers (once per full load): menu, dialogs, add-to-cart (fetch POST to RP Shop, ?rps_added → reload frame + open drawer; other answers → visit that page; network error → plain submit), count badge (RP Shop cookie `rp_rp-shop__count`, count only), gallery, free-shipping text, sticky bar observer, Turbo fallbacks. Forms are Turbo opt-in (`data-turbo="true"`); others post normally.
- `patterns/*.html` = editor Sections (header Title/Keywords/Category/Description): hero, category-tiles, featured-products, benefits, faq, newsletter, image-text. Section classNames `brisk-hero|tiles|featured|benefits|faq|newsletter|split` (+ `is-icon-truck|return|shield|chat` on benefit columns). Placeholder images `{{ theme_url }}assets/img/*.svg` (theme drawings, GPL with the theme); links `{{ site.home }}`. No other template code.
- `assets/img/*.svg`: drawings for section placeholders (still-life, desk-scene, mug, lamp, tote, candle, notebooks, bottle, speaker). Same art as the demo's media items.
- `demos/boutique/` (save_demo): Home, Shop/Cart/Checkout/My account, About, Hello world post, 8 products (save_demo skips product_variation: the Wool Beanie imports without options; core issue reported), media drawings, Main navigation menu, theme option values. Requires rp-shop. Content links are site-relative so they work after import.
- `theme.json`: content 720px / wide 1280px, palette slugs accent, ink, muted, canvas, surface, sunken.

## Options (theme-options.json → used in)
- accent, accent_dark → `--opt-*` in tailwind.css. color_scheme, font_pair, radius, turbo → base.html. logo_dark → header.html.
- announce_show/text/link → announcement.html. sticky_header → base.html class. header_search, header_account, header_cta → header.html.
- shop_page (search target, breadcrumbs, 404), cart_page (cart link, drawer), account_page (header) → header.html, cart-drawer.html, single-product.html, 404.html, search.html. grid_columns → base.html class `brisk-cols-*` (shop.css). cart_drawer → base.html. sticky_buy, trust_badges, related_products → single-product.html. free_shipping_bar, free_shipping_amount → base.html body data + brisk.js.
- footer_text, footer_col{1,2,3}_title/_links, social_links, payment_methods, footer_copyright → footer.html. newsletter_title/text/link → sign-up band in footer.html.
- shipping_info, returns_info → single-product.html panels. checkout_label, checkout_links (+ payment_methods, footer_copyright) → checkout-header.html / checkout-footer.html.

## Security notes
- `|safe` only on core-cleaned values (post title/content/excerpt, comments content/avatar/form_extra, hook output). Archive descriptions print `|striptags`.
- Link options through `links.a` (scheme allow-list). JS writes textContent only; navigates and fetches only same-origin URLs; add-to-cart intercept only for same-origin RP Shop forms.
- Admin, sign-in, `/rp-shop/` and `add-to-cart=` links skip Turbo clicks and hover prefetch.

## Decisions
- Reusable; no site copy, IDs or addresses. RP Shop optional (templates check `shop`, `shop_page`, options). Tailwind v4 compiled ahead of time.
- Preview frame runs at origin null: Turbo fetches fail there with CORS and fall back to full loads (expected in preview only).

## Changelog
- 2.1.0: editor Sections (patterns/ with headers + assets/img placeholders), demos/boutique, --b-frame 96rem (wrap, catalog, alignwide, theme.json wideSize 1536), hero text aligned to the frame, section headings h2.
- 2.0.0: editorial redesign (tokens, header, catalog, cards, product page, panels, stepper, checkout focus mode, footer sign-up band, patterns); catalog templates overridden.
- 1.0.4: cart drawer one column; totals + checkout pinned at the drawer bottom (overrides RP Shop's 960px cart grid and sticky-top totals inside `.brisk-drawer`).
- 1.0.3: RP Shop pages full content width (shop.css lifts RP Shop caps under .brisk-page-*; lone sign-in 28rem, lone notice 40rem); no hover prefetch for log-out/sign-out links or links inside .rps-wrap.
- 1.0.2: cart frame moved from the shortcode template into singular.html (drawer was blank); the cart link holds an empty hidden `span.rps-cart-count` marker so RP Shop's cart-badge.js skips it (its inline `.rps-cart-count` style would restyle Brisk's badge, so the marker is separate); drawer frame content tamed on turbo:before-frame-render. The header cart icon, badge and drawer need option `cart_page` on non-shop pages.
- 1.0.0: first release. Owner-facing history in CHANGELOG.md.
