// Brisk theme behaviour. A module runs once per full load; handlers are delegated on document so Turbo
// visits never bind twice. Per-page work runs on turbo:load (and DOMContentLoaded without Turbo).
const root = document.documentElement;
// Preview frames have an opaque origin: Turbo fetches fail there, so everything loads as plain pages.
const OPAQUE = self.origin === 'null';
const COUNT_COOKIE = /(?:^|;\s*)rp_rp-shop__count=(\d{1,5})(?:;|$)/; // RP Shop's menu-badge cookie (item count only)

/* ---------- Menu ---------- */
function setMenu(open) {
  const nav = document.getElementById('brisk-nav');
  const btn = document.querySelector('[data-brisk-menu]');
  if (!nav || !btn) return;
  nav.classList.toggle('is-open', open);
  btn.setAttribute('aria-expanded', String(open));
  btn.querySelector('.brisk-icon-open')?.toggleAttribute('hidden', open);
  btn.querySelector('.brisk-icon-close')?.toggleAttribute('hidden', !open);
}

/* ---------- Dialogs (search, cart drawer) ---------- */
let lastTrigger = null;
function openDialog(dlg, trigger) {
  if (!dlg || dlg.open || typeof dlg.showModal !== 'function') return false;
  setMenu(false); // a dialog over an open menu would leave two layers fighting for Escape and focus
  lastTrigger = trigger || document.activeElement;
  dlg.showModal();
  return true;
}
function closeDialog(dlg) {
  if (!dlg || !dlg.open) return;
  dlg.close();
}
document.addEventListener('close', (e) => {
  if (!(e.target instanceof HTMLDialogElement)) return;
  if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  lastTrigger = null;
}, true);

/* ---------- Cart count badge ---------- */
function readCount() {
  try { const m = document.cookie.match(COUNT_COOKIE); return m ? parseInt(m[1], 10) : 0; } catch (err) { return 0; }
}
function showCount(n, bump) {
  document.querySelectorAll('[data-brisk-count]').forEach((el) => {
    el.textContent = n > 99 ? '99+' : String(n);
    el.hidden = !(n > 0);
    if (bump && n > 0) { el.classList.remove('is-bumped'); void el.offsetWidth; el.classList.add('is-bumped'); }
  });
  document.querySelectorAll('[data-brisk-count-label]').forEach((el) => {
    const base = el.dataset.base || el.textContent;
    el.dataset.base = base;
    el.textContent = n > 0 ? base + ' (' + n + ')' : base;
  });
}

/* ---------- Cart drawer ---------- */
// Looked up by position, not id alone: content can't impersonate them.
function drawer() { return document.querySelector('body > dialog#brisk-cart-drawer'); }
function cartFrame() { return drawer()?.querySelector('turbo-frame#brisk-cart') || null; }
function loadCart(reload) {
  const f = cartFrame();
  if (!f) return;
  const src = f.getAttribute('data-src');
  if (!src || !sameOrigin(src)) return;
  if (!f.getAttribute('src')) { delete f.dataset.stale; f.setAttribute('src', src); }
  else if ((reload || f.dataset.stale) && typeof f.reload === 'function') { delete f.dataset.stale; f.reload(); }
}
// Fly mode: no fetch per add while the drawer stays shut; openCart reloads a stale frame.
function markCartStale() { const f = cartFrame(); if (f && f.getAttribute('src')) f.dataset.stale = '1'; }
function openCart(trigger) {
  const d = drawer();
  if (!d || !window.Turbo || OPAQUE) return false;
  loadCart(false);
  return openDialog(d, trigger);
}
// The region inside the drawer is unheard while the dialog is shut; the page one is inert while it is open.
function announce(text) {
  const s = drawer()?.open ? drawer().querySelector(':scope > .brisk-drawer-body > [data-brisk-cart-status]') : document.querySelector('body > [data-brisk-page-status]');
  if (s) { s.textContent = ''; setTimeout(() => { s.textContent = text; }, 50); }
}

// Added without opening the drawer: the product picture flies to the cart icon, then the count bumps.
// Returns false when the cart icon is out of view (header not sticky, page scrolled): the caller opens the drawer.
function flyToCart(form) {
  const done = () => showCount(readCount(), true);
  const icon = [...document.querySelectorAll('body > #brisk-header [data-brisk-cart-open].brisk-cart-btn')].find((b) => b.getClientRects().length);
  if (!icon) { done(); return true; }
  const t = icon.getBoundingClientRect();
  if (t.bottom <= 0 || t.top >= innerHeight) return false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || typeof Element.prototype.animate !== 'function') { done(); return true; }
  const card = form.closest('.brisk-card');
  const img = card ? card.querySelector('img.rps-card-img')
    : (form.closest('#brisk-buy, .brisk-sticky-buy') ? document.querySelector('main img[data-rps-main-image]') : null);
  const src = img || card?.querySelector('.brisk-card-media') || null;
  const s = src && src.getClientRects().length ? src.getBoundingClientRect() : null;
  const box = s && s.width > 0 && s.bottom > 0 && s.top < innerHeight ? s : null;
  const size = 56;
  const from = box || { left: innerWidth / 2 - size / 2, top: innerHeight / 2 - size / 2, width: size, height: size };
  const useImg = !!(box && img);
  const ghost = document.createElement(useImg ? 'img' : 'span');
  if (useImg) { ghost.src = img.currentSrc || img.src; ghost.alt = ''; }
  ghost.className = 'brisk-fly';
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  document.body.appendChild(ghost);
  const end = 22 / Math.max(from.width, from.height, 22);
  const dx = t.left + t.width / 2 - (from.left + from.width / 2);
  const dy = t.top + t.height / 2 - (from.top + from.height / 2);
  const a = ghost.animate([
    { transform: 'translate(0, 0) scale(1)', opacity: 1 },
    { transform: 'translate(' + dx * 0.3 + 'px, ' + (dy * 0.3 - 32) + 'px) scale(' + Math.max(end, 0.45) + ')', opacity: 1, offset: 0.35 },
    { transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + end + ')', opacity: 0.4 }
  ], { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' });
  let ended = false;
  const finish = () => {
    if (ended) return;
    ended = true;
    ghost.remove();
    done();
    icon.classList.remove('is-caught'); void icon.offsetWidth; icon.classList.add('is-caught');
  };
  a.onfinish = finish;
  a.oncancel = finish;
  return true;
}

function sameOrigin(u) {
  try { return new URL(u, location.href).origin === location.origin; } catch (err) { return false; }
}

// Add to cart without leaving the page: post the RP Shop form, then open the drawer with the fresh cart.
// RP Shop answers with a 303 back to the page: ?rps_added=<id> on success, ?rps_cart=<reason> otherwise.
// Add-to-cart buttons carry no name/value (rps_action is a hidden field), so a plain form.submit() loses nothing.
async function addToCart(form, submitter) {
  const btns = [...form.querySelectorAll('button[type="submit"], button:not([type])'),
    ...(form.id ? document.querySelectorAll('button[form="' + CSS.escape(form.id) + '"]') : [])];
  const busy = (on) => btns.forEach((b) => { b.disabled = on; if (on) b.setAttribute('aria-busy', 'true'); else b.removeAttribute('aria-busy'); });
  // Disabling the focused button drops focus to <body>: put it back when nothing else takes it.
  const refocus = btns.includes(document.activeElement) ? document.activeElement : null;
  busy(true);
  let res;
  try {
    res = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), credentials: 'same-origin', headers: { Accept: 'text/html' } });
  } catch (err) {
    // Never reached the server (offline, blocked): post the normal way. Buttons stay off while the page leaves.
    form.setAttribute('data-brisk-plain', '1');
    form.submit();
    return;
  }
  // From here the server has answered: never post again (that would add the item twice).
  let url = null;
  try { url = new URL(res.url, location.href); } catch (err) { url = null; }
  if (!url || url.origin !== location.origin || !res.redirected) {
    busy(false);
    const cart = cartFrame()?.getAttribute('data-src');
    location.href = cart && sameOrigin(cart) ? cart : location.href;
    return;
  }
  busy(false);
  if (res.ok && url.searchParams.has('rps_added')) {
    try {
      resetQuantity(form); // first: nothing after it can skip the reset
      const trigger = submitter || btns[0];
      let opened = false;
      if (drawer()?.hasAttribute('data-open-on-add') || !flyToCart(form)) {
        loadCart(true);
        showCount(readCount(), true);
        opened = openCart(trigger);
      } else markCartStale();
      if (!opened && refocus && refocus.isConnected) refocus.focus({ preventScroll: true });
      announce(drawer()?.dataset.addedText || '');
    } catch (err) { /* added already; the badge or drawer just didn't update */ }
    return;
  }
  // Not added (choose an option, out of stock, limit): show RP Shop's message on its page.
  window.Turbo ? window.Turbo.visit(url.href, { action: 'replace' }) : (location.href = url.href);
}

function isAddForm(f) {
  return f instanceof HTMLFormElement && f.method.toLowerCase() === 'post' && sameOrigin(f.action) && !!f.querySelector('input[name="rps_action"][value="add"]');
}

// Capture phase: runs before Turbo decides. Forms Brisk didn't write post the normal way (plugin checkouts,
// contact forms); Brisk's own forms opt in with data-turbo="true".
document.addEventListener('submit', (e) => {
  const f = e.target;
  if (!(f instanceof HTMLFormElement) || f.hasAttribute('data-brisk-plain')) return;
  if (!OPAQUE && isAddForm(f) && drawer() && window.Turbo && !f.closest('turbo-frame')) {
    if (typeof f.reportValidity === 'function' && !f.reportValidity()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    addToCart(f, e.submitter);
    return;
  }
  // Author content can't opt a form into Turbo; Brisk's own cart template (inside the brisk-cart frame) can.
  const fr = f.closest('turbo-frame#brisk-cart');
  const ownCart = f.matches('form.rps-cart-form') && !!f.closest('.rps-wrap.rps-cart') && !!fr && (fr === cartFrame() || isPageCartFrame(fr));
  if (OPAQUE || f.getAttribute('data-turbo') !== 'true' || (f.closest('.entry-content, #comments, .rps-product-short, body > dialog#brisk-cart-drawer') && !ownCart)) f.setAttribute('data-turbo', 'false');
}, true);

// Back/forward cache restores a page whose add-to-cart fell back to a plain post: turn its buttons on again.
addEventListener('pageshow', (e) => {
  if (e.persisted) document.querySelectorAll('button[aria-busy="true"]').forEach((b) => { b.disabled = false; b.removeAttribute('aria-busy'); });
});

/* ---------- Clicks ---------- */
document.addEventListener('click', (e) => {
  const t = e.target;
  if (!(t instanceof Element)) return;
  const menu = t.closest('[data-brisk-menu]');
  if (menu) { setMenu(menu.getAttribute('aria-expanded') !== 'true'); return; }

  const modified = e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

  // Card photo or title tapped: name the card's photo box like the product page's main photo, so Turbo's view
  // transition morphs one into the other. The box, not the img: it captures what is on screen (the hover photo, the
  // placeholder). One name at a time (names must be unique); none for the product already open. No preventDefault.
  const morph = t.closest('a[data-brisk-morph]');
  const pid = morph ? morph.dataset.briskMorph || '' : '';
  if (morph && !modified && /^\d{1,10}$/.test(pid)) {
    document.querySelectorAll('a.brisk-card-img[data-brisk-morph]').forEach((a) => { a.style.viewTransitionName = ''; });
    const box = morph.closest('.brisk-card')?.querySelector('a.brisk-card-img[data-brisk-morph]');
    const open = document.querySelector('main [data-rps-main-image]');
    if (box && !(open && open.style.viewTransitionName === 'brisk-p-' + pid)) {
      box.style.viewTransitionName = 'brisk-p-' + pid;
      box.style.viewTransitionClass = 'brisk-morph';
    }
  }
  const cartLink = t.closest('[data-brisk-cart-open]');
  if (cartLink && !modified && openCart(cartLink)) { e.preventDefault(); return; }

  const searchLink = t.closest('[data-brisk-search-open]');
  if (searchLink && !modified) {
    const dlg = document.getElementById('brisk-search');
    if (openDialog(dlg, searchLink)) { e.preventDefault(); dlg.querySelector('input')?.focus(); return; }
  }

  const closer = t.closest('[data-brisk-close]');
  if (closer) { closeDialog(closer.closest('dialog')); return; }

  // A click on a dialog's backdrop (the dialog element itself, outside its content) closes it.
  if (t instanceof HTMLDialogElement && t.open) {
    const r = t.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDialog(t);
    return;
  }

  const nav = document.getElementById('brisk-nav');
  if (nav && nav.classList.contains('is-open') && !t.closest('#brisk-nav')) setMenu(false);

  // Product gallery: a thumbnail shows its image in the main slot (without JS it opens the full image).
  // Quantity stepper: one less / one more, within the input's min and max (the input still works on its own).
  const step = t.closest('#brisk-buy [data-brisk-step]');
  if (step) {
    const box = step.closest('[data-brisk-stepper]');
    const input = box?.querySelector('input[type="number"]');
    if (input) {
      const min = Number(input.min || 1); const max = Number(input.max || 99);
      const next = Math.min(max, Math.max(min, (parseInt(input.value, 10) || min) + Number(step.getAttribute('data-brisk-step'))));
      input.value = String(next);
      syncStepper(box);
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return;
  }

  // Sticky "Choose options": scroll to the options and put focus on the first choice.
  const chooser = t.closest('[data-brisk-sticky-buy] a[href="#brisk-buy"]');
  if (chooser && !modified) {
    const sel = document.querySelector('#brisk-buy select');
    if (sel) { e.preventDefault(); sel.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); sel.focus({ preventScroll: true }); return; }
  }

  const thumb = t.closest('[data-brisk-gallery] a[data-brisk-src]');
  if (thumb && !modified) {
    e.preventDefault();
    const box = thumb.closest('[data-brisk-gallery]');
    const main = box.querySelector('[data-brisk-main]');
    if (!main) return;
    const srcset = thumb.getAttribute('data-brisk-srcset') || '';
    if (srcset) main.setAttribute('srcset', srcset); else main.removeAttribute('srcset');
    main.setAttribute('src', thumb.getAttribute('data-brisk-src') || '');
    main.setAttribute('alt', thumb.getAttribute('data-brisk-alt') || '');
    const w = thumb.getAttribute('data-brisk-w'); const h = thumb.getAttribute('data-brisk-h');
    if (w && h) { main.setAttribute('width', w); main.setAttribute('height', h); }
    box.querySelectorAll('a[data-brisk-src]').forEach((a) => a.removeAttribute('aria-current'));
    thumb.setAttribute('aria-current', 'true');
  }
});

// Tabbing out of the open phone menu closes it, so focus never lands on content hidden under the panel.
document.addEventListener('focusin', (e) => {
  const n = document.getElementById('brisk-nav');
  if (!n || !n.classList.contains('is-open') || !(e.target instanceof Element) || e.target.closest('#brisk-nav, [data-brisk-menu]')) return;
  // Only focus moving past the menu closes it; Shift+Tab back to the button or an earlier logo keeps it open.
  if (n.compareDocumentPosition(e.target) & Node.DOCUMENT_POSITION_FOLLOWING) setMenu(false);
});

// Sort menus apply as soon as a choice is made (a Sort button stays for no-JS).
// Keyboard: arrow keys on a closed select fire change on some systems, so while the visitor is stepping with the
// keyboard the form waits and submits on Enter or when focus leaves with a new value.
let sortKeys = false;
const SORT_FORM = '.brisk-catalog form[data-brisk-autosubmit]';
function submitSort(sel) {
  const f = sel.closest(SORT_FORM);
  if (!f || sel.value === sel.dataset.briskSent || typeof f.requestSubmit !== 'function') return;
  sel.dataset.briskSent = sel.value;
  f.requestSubmit();
}
document.addEventListener('keydown', (e) => {
  const sel = e.target;
  if (!(sel instanceof HTMLSelectElement) || !sel.closest(SORT_FORM)) return;
  if (e.key === 'Enter') { e.preventDefault(); sortKeys = false; submitSort(sel); return; }
  if (e.altKey) { sortKeys = false; return; } // Alt+Arrow opens the list: a choice made there submits as usual.
  if (['ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) sortKeys = true;
});
document.addEventListener('pointerdown', () => { sortKeys = false; });
document.addEventListener('change', (e) => {
  const sel = e.target;
  if (!(sel instanceof HTMLSelectElement) || !sel.closest(SORT_FORM) || sortKeys) return;
  submitSort(sel);
});
document.addEventListener('focusout', (e) => {
  const sel = e.target;
  if (!(sel instanceof HTMLSelectElement) || !sel.closest(SORT_FORM) || !sortKeys) return;
  sortKeys = false;
  submitSort(sel);
});

// Stepper buttons are off at the limits.
function syncStepper(box) {
  const input = box?.querySelector('input[type="number"]');
  if (!input) return;
  const v = parseInt(input.value, 10) || 1;
  const less = box.querySelector('[data-brisk-step="-1"]'); const more = box.querySelector('[data-brisk-step="1"]');
  if (less) less.disabled = v <= Number(input.min || 1);
  if (more) more.disabled = v >= Number(input.max || 99);
}
document.addEventListener('input', (e) => {
  const box = e.target instanceof Element ? e.target.closest('#brisk-buy [data-brisk-stepper]') : null;
  if (box) syncStepper(box);
  if (e.target instanceof Element && e.target.matches('#brisk-buy [name="quantity"]')) updateBuyTotal(e.target.form);
});
document.addEventListener('change', (e) => {
  if (e.target instanceof Element && e.target.matches('#brisk-buy [name="quantity"]')) updateBuyTotal(e.target.form);
});

// Add to cart button total: price x quantity, from the price in minor units (exact) and written like the store's
// own price text. Only products whose page carries data-brisk-unit (RP Shop 0.24.8+); others keep the unit price.
function updateBuyTotal(form) {
  if (!form) return;
  const q = form.querySelector('[name="quantity"]');
  const hi = Math.min(99, Number(q && q.max) || 99);
  const n = Math.min(hi, Math.max(1, parseInt(q ? q.value : '1', 10) || 1));
  // The button's price and the phone sticky bar's price (outside the form; it submits the same form).
  [form.querySelector('.brisk-buy-price[data-brisk-unit]'), document.querySelector('[data-brisk-sticky-buy] .brisk-sticky-price[data-brisk-unit]')].forEach((el) => {
    if (!el) return;
    const unit = parseInt(el.dataset.briskUnit, 10);
    const dec = Math.min(4, Math.max(0, parseInt(el.dataset.briskDecimals, 10) || 0));
    if (!(unit > 0)) return;
    el.textContent = formatLike(el.dataset.briskUnitText, (unit * n) / Math.pow(10, dec), dec, el.dataset.briskThousand);
  });
}
// After a successful add the quantity goes back to one (the stepper limits and the total follow).
function resetQuantity(form) {
  const q = form && form.querySelector('[name="quantity"]:not([type="hidden"])');
  if (!q) return;
  const first = q instanceof HTMLSelectElement ? (q.options[0] ? q.options[0].value : '1') : (q.min || '1');
  if (q.value === first) return;
  q.value = first;
  q.dispatchEvent(new Event('input', { bubbles: true }));
  q.dispatchEvent(new Event('change', { bubbles: true }));
}

// Crossing the 64rem breakpoint swaps the phone panel for the inline menu (or back): start closed. Bound once per load.
matchMedia('(min-width: 64rem)').addEventListener?.('change', () => setMenu(false));

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || document.querySelector('dialog[open]')) return; // an open dialog handles its own Escape
  const nav = document.getElementById('brisk-nav');
  if (nav && nav.classList.contains('is-open')) { setMenu(false); document.querySelector('[data-brisk-menu]')?.focus(); }
});

/* ---------- Free-shipping progress (cart page and drawer) ---------- */
// Reuse the store's own price text ("Rs 1,250.00", "12,50 €"): swap its number for the new amount, written
// with the same decimal and thousands separators the store uses.
function formatLike(sample, amount, decimals, thousands) {
  const text = String(sample || '');
  const m = text.match(/\d(?:[\d.,'   ]*\d)?/);
  const run = m ? m[0] : '';
  const dec = decimals > 0 && run.length > decimals ? run.charAt(run.length - decimals - 1) : '.';
  // No separator in a short sample ("12,50"): use the usual partner of the decimal mark.
  // The store's own separator when known (RP Shop price_thousand_sep, may be empty); else guess from the sample.
  const thou = typeof thousands === 'string' ? thousands : (run.slice(0, decimals > 0 ? run.length - decimals - 1 : run.length).match(/[^\d]/) || [dec === ',' ? '.' : ','])[0];
  const fixed = amount.toFixed(decimals).split('.');
  // Replacer functions, not strings: a separator such as "$&" must stay literal text.
  const whole = fixed[0].replace(/\B(?=(\d{3})+(?!\d))/g, () => thou);
  const num = decimals > 0 ? whole + (/\d/.test(dec) ? '.' : dec) + fixed[1] : whole;
  return run ? text.replace(run, () => num) : num;
}
function updateFreeShipping(scope) {
  const target = Number(document.body.dataset.briskFree || 0);
  (scope || document).querySelectorAll('[data-brisk-freeship]').forEach((box) => {
    const cart = box.closest('[data-brisk-subtotal]');
    if (!(target > 0) || !cart) { box.hidden = true; return; }
    const sub = Number(cart.dataset.briskSubtotal || 0);
    const dec = Math.min(4, Math.max(0, parseInt(cart.dataset.briskDecimals || '2', 10) || 0));
    const left = Math.max(0, target - sub);
    const p = box.querySelector('p');
    const bar = box.querySelector('.brisk-meter > span');
    const away = document.body.dataset.briskFreeAway || '%s';
    if (p) p.textContent = left > 0 ? away.replace('%s', () => formatLike(cart.dataset.briskSubtotalText, left, dec)) : (document.body.dataset.briskFreeDone || '');
    if (bar) bar.parentElement.style.setProperty('--brisk-progress', Math.min(100, (sub / target) * 100).toFixed(1) + '%');
    box.hidden = false;
  });
}

/* ---------- Sticky buy bar ---------- */
let stickyObserver = null;
// Height covered at the top: the sticky header (only when the option is on).
function stickyTop() {
  if (!root.classList.contains('brisk-sticky')) return 0;
  return document.getElementById('brisk-header')?.getBoundingClientRect().height || 0;
}
let resizeTimer = 0;
let lastWidth = innerWidth;
// Phones fire resize when the address bar slides; only a width change can move the header height.
addEventListener('resize', () => {
  if (innerWidth === lastWidth) return;
  lastWidth = innerWidth;
  clearTimeout(resizeTimer); resizeTimer = setTimeout(watchStickyBuy, 200);
});
function watchStickyBuy() {
  if (stickyObserver) { stickyObserver.disconnect(); stickyObserver = null; }
  const bar = document.querySelector('[data-brisk-sticky-buy]');
  const main = document.querySelector('[data-brisk-buy-main]');
  if (!bar || !main || !('IntersectionObserver' in window)) return;
  stickyObserver = new IntersectionObserver((entries) => {
    const en = entries[entries.length - 1];
    bar.classList.toggle('is-hidden', en.isIntersecting || en.boundingClientRect.top > window.innerHeight);
    bar.classList.add('is-ready');
  }, { rootMargin: '-' + Math.ceil(stickyTop() + 8) + 'px 0px 0px 0px' });
  stickyObserver.observe(main);
}

/* ---------- Page lifecycle ---------- */
// Links and elements in author content and comments never drive Turbo (no POST links, no streams, no frame jumps).
// where: the content containers to tame inside scope; [''] = everything inside scope (the drawer's loaded frame).
// The cart page's own frame (singular.html: main > .brisk-page-cart > .brisk-shop-content > frame). A look-alike
// typed into page content sits inside another .entry-content, or inside the drawer's frame once loaded there, so it
// never qualifies.
function isPageCartFrame(fr) {
  const box = fr.parentElement;
  return fr.id === 'brisk-cart' && fr.hasAttribute('data-brisk-own') && !!box && box.matches('.brisk-page-cart > .brisk-shop-content')
    && !box.closest('turbo-frame') && !box.parentElement.parentElement?.closest('.entry-content');
}
function tameContent(scope, where = ['.entry-content', '#comments', '.rps-product-short']) {
  scope.querySelectorAll(where.map((w) => w + ' turbo-stream').join(',')).forEach((s) => s.remove());
  scope.querySelectorAll(where.map((w) => w + ' [data-turbo-permanent]').join(',')).forEach((el) => el.removeAttribute('data-turbo-permanent'));
  // Frames in content never load anything (Brisk's own cart frame on the cart page excepted).
  scope.querySelectorAll(where.map((w) => w + ' turbo-frame').join(',')).forEach((fr) => {
    if (isPageCartFrame(fr) && !fr.hasAttribute('src')) return;
    fr.removeAttribute('src'); fr.removeAttribute('target'); fr.setAttribute('disabled', '');
  });
  scope.querySelectorAll(where.map((w) => w + ' a').join(',')).forEach((a) => {
    ['data-turbo-method', 'data-turbo-stream', 'data-turbo-action'].forEach((n) => a.removeAttribute(n));
    // Only Brisk's cart links may leave the cart frame (data-turbo-frame="_top").
    const fr = a.getAttribute('data-turbo-frame');
    if (fr !== null && !(fr === '_top' && a.closest('turbo-frame#brisk-cart'))) a.removeAttribute('data-turbo-frame');
  });
}

function onPage() {
  document.querySelectorAll('#brisk-buy [data-brisk-stepper]').forEach(syncStepper);
  updateBuyTotal(document.getElementById('brisk-buy')); // a restored page (Back) can keep an earlier quantity
  document.querySelectorAll(SORT_FORM + ' select').forEach((s) => { s.dataset.briskSent = s.value; });
  showCount(readCount(), false);
  updateFreeShipping(document);
  watchStickyBuy();
}
// The drawer loads the whole Cart page content: tame it the same way before it is shown.
document.addEventListener('turbo:before-frame-render', (e) => {
  if (e.target === cartFrame() && e.detail && e.detail.newFrame) tameContent(e.detail.newFrame, ['']);
});
// Content is tamed before anything can use it: now (the module runs after parsing) and before each Turbo render.
tameContent(document);
document.addEventListener('turbo:before-render', (e) => { if (e.detail && e.detail.newBody) tameContent(e.detail.newBody); });
if (OPAQUE && window.Turbo) window.Turbo.session.drive = false;
document.addEventListener('turbo:load', onPage);
if (!window.Turbo) document.addEventListener('DOMContentLoaded', onPage);

document.addEventListener('turbo:frame-load', (e) => {
  if (e.target.id !== 'brisk-cart') return;
  const cart = e.target.querySelector('[data-brisk-items]');
  showCount(cart ? Number(cart.dataset.briskItems || 0) : readCount(), false);
  updateFreeShipping(e.target);
});

document.addEventListener('turbo:before-cache', () => {
  setMenu(false);
  document.querySelectorAll('dialog[open]').forEach((d) => { if (!d.hasAttribute('data-turbo-permanent')) d.close(); });
  if (stickyObserver) { stickyObserver.disconnect(); stickyObserver = null; }
  document.querySelectorAll('.brisk-fly').forEach((g) => g.remove());
  // A swiped phone gallery goes back to its first (named) photo, so Back morphs from a photo that is in view.
  document.querySelectorAll('.brisk-gallery-list').forEach((l) => { l.scrollLeft = 0; });
});
// Leaving the page from inside the drawer (product link, checkout) closes it.
document.addEventListener('turbo:visit', () => { closeDialog(drawer()); setMenu(false); });

// A frame answer without the matching frame (an error page, a plugin page): show that page in full.
document.addEventListener('turbo:frame-missing', (e) => {
  e.preventDefault();
  if (!(e.target instanceof Element) || e.target.id !== 'brisk-cart') return;
  const r = e.detail && e.detail.response;
  if (r && sameOrigin(r.url)) location.href = r.url;
});

// A Turbo fetch that fails (network, blocked) would leave the visitor on the old page: load it normally.
document.addEventListener('turbo:fetch-request-error', (e) => {
  const req = e.detail && e.detail.request;
  if (!req || String(req.method).toLowerCase() !== 'get') return;
  const h = req.headers || (req.fetchOptions && req.fetchOptions.headers) || {};
  if (h['X-Sec-Purpose'] === 'prefetch') return;
  let u;
  try { u = new URL(String(req.url), location.href); } catch (err) { return; }
  if (u.origin === location.origin) location.href = u.href;
});

// Admin, sign-in, sign-out, checkout and account load in full and are never prefetched on hover.
// Not anchored at the start: the site may live in a subfolder.
const FULL_LOAD = /\/(rp-admin|wp-admin|rp-login|wp-login|rp-shop)(\/|$|\?)|[?&](action=logout|add-to-cart=)/i;
function needsFullLoad(href) {
  try { const u = new URL(href, location.href); return FULL_LOAD.test(u.pathname + u.search); } catch (err) { return false; }
}
document.addEventListener('turbo:click', (e) => {
  if (!needsFullLoad(e.detail.url)) return;
  e.preventDefault();
  location.href = new URL(e.detail.url, location.href).href;
});
// No hover prefetch for sign-out-like links (signed, one-click) or for links inside RP Shop's own pages and parts
// (account, checkout, cart): those pages are per visitor and refuse or drop prefetches. (Checkout and account
// still load in full via their turbo-visit-control meta; only the prefetch is skipped here.)
const NO_PREFETCH = /log-?out|sign-?out/i;
document.addEventListener('turbo:before-prefetch', (e) => {
  const a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  if (needsFullLoad(a.href) || NO_PREFETCH.test(a.href) || a.closest('.rps-wrap')) e.preventDefault();
});
