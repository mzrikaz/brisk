# Brisk: a RustPress theme for online shops

[![Downloads](https://img.shields.io/github/downloads/mzrikaz/brisk/total)](https://github.com/mzrikaz/brisk/releases)
[![Release](https://img.shields.io/github/v/release/mzrikaz/brisk)](https://github.com/mzrikaz/brisk/releases/latest)

Brisk is an editorial, fast [RustPress](https://rustpress.witsberry.com) theme for stores that run the RP Shop plugin: large product images, refined serif headings, quiet hairlines and generous space. Shoppers move between pages without full reloads, add products to a slide-out cart without leaving the page, and pay on a distraction-free checkout. It suits independent shops of any kind: home goods, fashion, stationery, crafts, gadgets.

![Home page](screenshot.webp)

## Features

- **Editorial look**: warm paper and ink colours with one accent, Fraunces headings with Figtree text, logo centred in the header.
- **Shop pages**: category chips, product count and sort on one line, large images with a second image on hover, quick add on every product, Sale and Sold out labels.
- **Product page**: large gallery (swipe on phones), a buy column that stays in view, quantity buttons, and Details, Shipping and Returns panels.
- **Distraction-free checkout**: only your logo, a secure checkout label and a link back to the cart; a slim footer for policy links.
- **App-like browsing**: pages change without a full reload (Hotwired Turbo, bundled). Everything still works with JavaScript turned off.
- **Cart drawer**: Add to cart opens a slide-out cart; change quantities or remove items there, then go to checkout.
- **Sticky buy bar** on phones: price and Add to cart stay at the bottom of product pages.
- **Free-shipping progress**: tells shoppers how much more to spend for free shipping.
- **Trust badges** under the buy button, **announcement bar**, **related products**, **header search** that looks through your products.
- **Block editor ready**: every core block is styled, with wide and full-width alignments, plus seven ready-made sections (hero, category tiles, featured products, benefits row, FAQ, sign-up call to action, image with text).
- **Your brand**: accent colour, light, dark or automatic scheme, four font choices (all stored on your site, no outside requests), corner style.
- Phone first, keyboard and screen reader friendly (WCAG 2.2 AA), right-to-left languages supported.

![Shop page with product grid](screenshots/2.webp)

![Product page with gallery and Details, Shipping and Returns panels](screenshots/3.webp)

![Distraction-free checkout](screenshots/4.webp)

## Requirements

- RustPress 0.1.36 or later.
- [RP Shop](https://github.com/mzrikaz/rp-shop) for the store pages (0.23.7 or later for the free-shipping progress). Without it Brisk works as a blog and pages theme.

## Installation

1. In your RustPress admin, open **Appearance › Themes › Add New**.
2. Find **Brisk**, click Install, then Activate.
3. Open **Appearance › Theme Options › Shop** and choose your Shop, Cart and Account pages.
4. Optional: in **Settings › Reading**, turn off "fetch pages ahead". Brisk fetches pages ahead on hover itself.

## Theme options

All under **Appearance › Theme Options**:

- **Brand**: accent colour (light and dark), colour scheme, fonts, corners, app-like page changes on or off, a logo for dark mode. The main logo is set in Settings › General.
- **Header**: announcement bar (text and link), sticky header, search, account link, one header button.
- **Shop**: Shop, Cart and Account pages, products per row, cart drawer, sticky buy bar, free-shipping progress and its amount, trust badges, related products, Shipping and Returns text for product pages.
- **Checkout**: the label beside the lock, and policy links for the slim checkout footer.
- **Footer**: sign-up band (heading, text, button), about text, three link columns, social links, payment method labels, copyright line.

## Demo

![Brisk boutique demo: home page](demos/boutique/screenshot.webp)

Want to start from a complete shop? Open **Appearance › Demos** and import **Brisk boutique**: a home page, shop pages, eight sample products with drawings, an About page, the main menu and the theme options shown in the screenshots. You can preview it first, and your own front page, menus and options stay unless you choose to replace them. The demo needs RP Shop (you get an Install button if it is missing). One product, the Wool Beanie, has colour options that the demo cannot carry yet: after importing, add its colours in the product editor or remove it.

## Sections

Brisk's home page is an ordinary page made of blocks, so you edit every word and image in the block editor. Ready-made sections are in the editor's insert menu under **Sections**:

- **Hero with image**: label, large headline, text, two buttons and a big image.
- **Three tiles**: three tall image tiles for categories, collections or favourites.
- **Featured products**: four hand-picked products with image, name and a short line.
- **Benefits row**: four short promises (delivery, returns, payment, help) with icons.
- **Questions and answers**: questions that open to show their answer.
- **Story: image with text**: a large image beside your story.
- **Sign-up call to action**: a band with one button. Link it to your newsletter page or service; a theme cannot store email addresses.

Each section comes with placeholder drawings: replace them with your own photos from the media library.

## FAQ

**Does Brisk work without RP Shop?**
Yes, as a theme for posts and pages. The shop parts appear when RP Shop is active.

**Will checkout work with JavaScript off?**
Yes. Checkout and account pages always load in full and use RP Shop's own forms.

**Is the free-shipping amount read from my shipping settings?**
No. Type the same amount you set for your free shipping method in Shop › Settings › Shipping. The bar is a hint; checkout decides.

**Does it load anything from other sites?**
No. Fonts, icons and scripts are part of the theme.

## Licence and credits

GPL-2.0-or-later. Made by [Witsberry](https://witsberry.com). Includes Hotwired Turbo (MIT), Lucide icons (ISC) and the fonts Figtree, Fraunces and Bricolage Grotesque (SIL Open Font License). See LICENSE.
