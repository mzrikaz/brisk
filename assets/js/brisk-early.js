/* Brisk: runs before paint and before Turbo (tiny, blocking). Marks JS on (phone menus never flash open),
   and keeps Turbo elements in author content (posts, comments, product short text) from acting. */
(function () {
  var CONTENT = '.entry-content, #comments, .rps-product-short';
  document.documentElement.classList.add('js');
  // Brisk never uses stream sources (sockets); an inert element means content can't open one.
  if (window.customElements && !customElements.get('turbo-stream-source')) {
    customElements.define('turbo-stream-source', class extends HTMLElement {});
  }
  document.addEventListener('turbo:before-stream-render', function (e) {
    var t = e.target;
    if (t instanceof Element && t.closest(CONTENT)) e.preventDefault();
  });
  // Turbo only ever fetches this site (a prevented request is never resumed).
  document.addEventListener('turbo:before-fetch-request', function (e) {
    var u = e.detail && e.detail.url;
    try { if (u && new URL(String(u), location.href).origin !== location.origin) e.preventDefault(); } catch (err) { e.preventDefault(); }
  });
})();
