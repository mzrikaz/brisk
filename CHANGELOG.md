# Changelog

## 2.5.1
- Checkout reached from a "Buy now" button shows "Back to product" instead of a "Back to cart" link that opened an empty cart (with RP Shop 0.31.0).

## 2.5.0
Everything since 2.2.0 in one directory release (details in the entries below):
- Header styles (Centred, Logo left, Minimal) and footer styles (Full, Compact, Minimal).
- Three new demos with photos (Home and living, Sound studio, Paper and craft) next to Brisk boutique, each with its own look, layouts, header and footer. They use RP Shop's own shop pages, and all four have a card picture.
- Add to cart: the photo flies to the cart icon, the button shows the total for the chosen quantity, and the quantity goes back to 1. The cart drawer keeps its totals at the bottom.
- Tapping a product photo grows it into the product page.
- New theme pictures: home page, product page and a product with options.
- Needs RP Shop 0.24.9 or later for the live total and for the shop links after a demo import.

## 2.4.4
- When Theme Options › Shop page, Cart page or Account page is empty (as after importing a demo), Brisk uses RP Shop's own pages: the cart and account buttons, the cart drawer, product search, breadcrumbs and the 404 page keep working. Needs RP Shop 0.24.9 or later.

## 2.4.3
- Product page: the Add to cart button shows the total for the chosen quantity (3 x $14.00 shows $42.00), written the way your store writes prices; on phones it sits under the label, and the phone sticky bar follows it too. Needs RP Shop 0.24.8 or later; with older versions the button shows no price rather than a price for one.
- After a product is added to the cart, the quantity goes back to 1.
- Tapping a product photo on a card grows it into the product page's photo while the rest of the page fades (and back again with the Back button). The header stays in place between pages. Browsers without view transitions, and visitors who turn animations off, change pages as before.

## 2.4.2
- Cart drawer no longer gets stuck on "Loading your cart" when Theme Options › Cart page points to a page other than RP Shop's own cart (as after some demo imports): that page now shows the cart in full and feeds the drawer.
- If the drawer's cart still has not arrived after a few seconds, it offers a link to the full cart page.
- Paper and craft demo card picture added.

## 2.4.1
- Demos no longer bring their own Shop, Cart, Checkout and My account pages: they use the pages RP Shop creates, so importing a demo no longer adds empty copies (/shop-2/ and so on) and the shop keeps its products.
- Demo menus and footer links point to plain addresses (/shop/, /cart/, /my-account/, /about/), so they still work after import (page-number links were not carried over by the importer).
- Home and living demo card picture added.

## 2.4.0
- New Footer style option (Theme Options › Footer): Full (as before), Compact (one row with your name, links and social icons) or Minimal (centred logo, one line of links, copyright). Compact and Minimal reuse the links from your three footer columns.
- Each demo sets its own footer: Home and living and Brisk boutique Full, Sound studio Minimal, Paper and craft Compact.

## 2.3.0
- New Header style option (Theme Options › Header): Centred (as before), Logo left (logo first, menu beside it) or Minimal (logo left, the menu behind a labelled button at every screen size).
- Three new demos at Appearance › Demos, each a whole shop with its own products, look and layouts:
  - Brisk home and living: furniture, Natural look, Logo left header, Grid-first home, three-column shop, split product pages.
  - Brisk sound studio: headphones, Modern look, Minimal header, Minimal home, Compact shop with a category column, Gallery grid product pages.
  - Brisk paper and craft: stationery, Editorial look with an ink-blue accent, Story-led home, Editorial list shop, Stacked product pages.
- The new demos use photos from Unsplash (Unsplash License, credited in PHOTO-CREDITS.md).
- Brisk boutique demo saved again with its default look and layouts.
- A long shop name now wraps in the header and the checkout header instead of pushing the cart off a phone screen.
- Opening search or the cart closes the phone menu first; the menu also closes when the window crosses the desktop width.
- The hidden "Skip to content" link no longer casts a faint shadow in the top corner.

## 2.2.1
- Add to cart no longer opens the cart drawer each time: the product picture flies to the cart icon and the count goes up. Tap the cart icon to open the drawer. To open it on every add, turn on Theme Options > Shop > Open the drawer after adding.
- Cart drawer: the subtotal and checkout button always sit at the bottom edge, even with one item; only the item list scrolls. Each item reads name and price on top, quantity and Remove below.
- Editorial list shop layout: one hairline under the sort bar, not two, and sharper product pictures (the browser now picks a file sized for the larger list cards).
- Home: Grid-first section now includes the benefits row its description promises.

## 2.2.0
- New Look option (Theme Options › Brand): Editorial, Modern or Natural. Each sets its own colours, fonts and corners; your own accent, fonts or corners still win.
- New Shop page layout option: Grid, Editorial list (one product per row) or Compact (denser grid, categories in a side column).
- New Product page layout option: Split, Stacked (wide gallery on top) or Gallery grid (large image grid beside a narrow buy column).
- Four whole home page designs in the editor's Sections, under Home pages: Editorial, Grid-first, Story-led and Minimal.
- Accent colour now follows the Look unless you set your own.
- Updating from 2.1: if you saved Theme Options before, clear Accent colour and set Fonts and Corners to "As the look", or your earlier choices keep winning over the Look.
- Field borders are easier to see on soft panels (checkout summary).

## 2.1.0
- Seven ready-made sections in the editor's insert menu (Sections): hero, three tiles, featured products, benefits row, questions and answers, story, sign-up. Each comes with placeholder drawings.
- New demo, Brisk boutique, to import at Appearance › Demos: home page, shop, eight sample products, About page, menu and theme options.
- Roomier layout on large screens; the hero text lines up with the header.
- Section headings follow a proper order (no second main heading).

## 2.0.0
- New editorial look: warm paper and ink colours with a deep olive accent, Fraunces headings, hairlines instead of boxes, generous spacing.
- Header with the logo centred, menu on the left and search, account and cart on the right.
- Shop and category pages: category chips, product count and sort on one line, larger product images, a second image on hover (when available), quick add on each product, Sale and Sold out labels.
- Product page: large gallery (swipe on phones), buy column that stays in view, quantity buttons, Details, Shipping and Returns panels (Shipping and Returns text in Theme Options › Shop).
- Distraction-free checkout: only your logo, a secure checkout label and a link back to the cart, with a slim footer for policy links (Theme Options › Checkout).
- Optional sign-up band above the footer (Theme Options › Footer).
- Restyled home page sections (hero, tiles, featured products, story, FAQ, sign-up).

## 1.0.4
- Cart drawer: one column at every width; items scroll while the totals and checkout button stay at the bottom (on desktop they were squeezed beside and over the items).

## 1.0.3
- Cart, checkout and My account fill the theme's content width; single forms and messages stay a readable width.
- No hover prefetch for sign-out links or links inside RP Shop pages (fixes "Failed to fetch" errors on My account).

## 1.0.2
- Cart drawer shows the cart's items (it opened blank).
- The cart icon shows one item count, not two, next to RP Shop's own badge script.

## 1.0.1
- Shop styles now always win over RP Shop's own CSS (buttons, product page layout).
- Sticky buy bar: appears once the buy button scrolls under the header; "Choose options" jumps to and focuses the first choice.
- Fixes: button text colour in notices, checkout side padding, review width, star colour in dark mode, anchor jumps no longer hide under the sticky header.

## 1.0.0
- First release: shop theme for RP Shop with cart drawer, app-like page changes (Turbo), sticky buy bar on phones, free-shipping progress, trust badges, announcement bar, block patterns, light and dark schemes, four font choices.
