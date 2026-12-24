/* ============================================================================
   VAYRO — app
   A tiny client-side router + renderer. No dependencies, no trackers.
   Catalogue data: data.js   ·   Interface text: i18n.js
   ========================================================================== */
(function () {
  'use strict';

  var D = window.VAYRO_DATA;
  var I18N = window.VAYRO_I18N;

  /* ---- Supabase (live catalogue). Empty url = static data.js only. ---- */
  var SUPA = {
    url: 'https://jzguzcjprkpnhydefcvz.supabase.co',
    anonKey: 'sb_publishable_7-6SftXipXDwlrQQa5b59Q_heuctIXy'
  };
  /* Pieces in data.js are sample pieces: every one of them is an enquiry. */
  (D.products || []).forEach(function (p) { if (p.demo === undefined) p.demo = true; });
  var SUPA_TIMEOUT = 3000;
  var LIVE_TIMEOUT = 6000;
  var app = document.getElementById('app');
  var header = document.getElementById('header');
  var menu = document.getElementById('menu');
  var burger = document.getElementById('burger');
  var scrim = document.getElementById('scrim');
  var drawer = document.getElementById('drawer');
  var drawerBody = document.getElementById('drawerBody');
  var drawerFoot = document.getElementById('drawerFoot');
  var toast = document.getElementById('toast');
  var cartCountEl = document.getElementById('cartCount');
  var menuCountEl = document.getElementById('menuCount');

  var BAG_KEY = 'vayro.bag.v1';
  var LANG_KEY = 'vayro.lang.v1';

  var lang = (function () {
    try { return localStorage.getItem(LANG_KEY) || 'en'; } catch (e) { return 'en'; }
  })();

  function loadBag() {
    try {
      var raw = JSON.parse(localStorage.getItem(BAG_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(function (l) {
        return l && bySlug(l.slug) && typeof l.qty === 'number' && l.qty > 0;
      }) : [];
    } catch (e) { return []; }
  }
  var bag = loadBag();

  /* ---------------- helpers ---------------- */

  function t(key, vars) {
    var val = lookup(I18N[lang], key);
    if (val === undefined) val = lookup(I18N.en, key);
    if (val === undefined) return key;
    if (typeof val === 'string' && vars) {
      Object.keys(vars).forEach(function (k) { val = val.split('{' + k + '}').join(vars[k]); });
    }
    return val;
  }
  function lookup(obj, key) {
    return key.split('.').reduce(function (o, k) {
      return (o && o[k] !== undefined) ? o[k] : undefined;
    }, obj);
  }
  function L(obj, field) {
    return obj[field + '_' + lang] || obj[field + '_en'] || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function money(n) {
    var num = Number(n || 0).toLocaleString('en-US');
    return lang === 'ar' ? num + ' ' + D.currency.suffix_ar : num + ' ' + D.currency.suffix_en;
  }
  function bySlug(slug) {
    for (var i = 0; i < D.products.length; i++) if (D.products[i].slug === slug) return D.products[i];
    return null;
  }
  function catName(id) {
    for (var i = 0; i < D.categories.length; i++) {
      if (D.categories[i].id === id) return lang === 'ar' ? D.categories[i].name_ar : D.categories[i].name_en;
    }
    return id;
  }
  function saveBag() {
    try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (e) {}
  }
  function bagCount() {
    return bag.reduce(function (n, l) { return n + l.qty; }, 0);
  }
  function bagSubtotal() {
    return bag.reduce(function (n, l) {
      var p = bySlug(l.slug);
      return n + (p ? p.price * l.qty : 0);
    }, 0);
  }
  function deliveryFor(sub) {
    if (sub <= 0) return 0;
    return sub >= D.freeShippingOver ? 0 : D.shippingFlat;
  }
  function waLink(text) {
    var num = (D.brand.whatsappNumber || '201019331476').replace(/[^0-9]/g, '');
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
  }

  /* ---------------- toast ---------------- */
  var toastTimer;
  function showToast(msg, actionLabel, actionHref) {
    toast.innerHTML = '<span>' + esc(msg) + '</span>' +
      (actionLabel ? '<a href="' + (actionHref || '#') + '">' + esc(actionLabel) + '</a>' : '');
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-on'); }, 4200);
  }

  /* ---------------- bag ---------------- */
  function addToBag(slug, size) {
    var found = null;
    for (var i = 0; i < bag.length; i++) {
      if (bag[i].slug === slug && bag[i].size === size) { found = bag[i]; break; }
    }
    if (found) found.qty += 1;
    else bag.push({ slug: slug, size: size, qty: 1 });
    saveBag();
    syncBagUI();
    renderDrawer();
    openDrawer();
  }
  function setQty(slug, size, qty) {
    for (var i = 0; i < bag.length; i++) {
      if (bag[i].slug === slug && bag[i].size === size) {
        bag[i].qty = Math.max(0, Math.min(20, qty));
        if (bag[i].qty === 0) bag.splice(i, 1);
        break;
      }
    }
    saveBag();
    syncBagUI();
    renderDrawer();
    if (route().path === '/cart' || route().path === '/order') render();
  }
  function removeLine(slug, size) {
    bag = bag.filter(function (l) { return !(l.slug === slug && l.size === size); });
    saveBag();
    syncBagUI();
    renderDrawer();
    if (route().path === '/cart' || route().path === '/order') render();
  }
  function syncBagUI() {
    var n = bagCount();
    if (cartCountEl) { cartCountEl.textContent = n; cartCountEl.setAttribute('data-empty', n === 0 ? 'true' : 'false'); }
    if (menuCountEl) menuCountEl.textContent = n;
  }

  /* ---------------- drawer ---------------- */
  var lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    renderDrawer();
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    scrim.classList.add('is-on');
    document.body.classList.add('is-locked');
    var btn = drawer.querySelector('button, a');
    if (btn) btn.focus();
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    scrim.classList.remove('is-on');
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function renderDrawer() {
    if (!bag.length) {
      drawerBody.innerHTML = '<p style="color:var(--muted);font-size:13px;padding-block:20px">' + esc(t('cart.empty')) + '</p>';
      drawerFoot.innerHTML = '<a class="btn btn--block" href="collection.html" data-link>' + esc(t('cart.emptyCta')) + '</a>';
      return;
    }
    var sub = bagSubtotal();
    var del = deliveryFor(sub);
    drawerBody.innerHTML = bag.map(lineHTML).join('');
    drawerFoot.innerHTML =
      '<div class="totals">' +
        '<div><span>' + esc(t('cart.subtotal')) + '</span><span>' + money(sub) + '</span></div>' +
        '<div><span>' + esc(t('cart.shipping')) + '</span><span>' + (del === 0 ? esc(t('cart.shippingFree')) : money(del)) + '</span></div>' +
        '<div class="totals__grand"><span>' + esc(t('cart.total')) + '</span><span>' + money(sub + del) + '</span></div>' +
      '</div>' +
      '<a class="btn btn--block" href="order.html" data-link>' + esc(t('cart.checkout')) + '</a>' +
      '<p class="drawer__note">' + esc(t('cart.note')) + '</p>';
  }
  function lineHTML(l) {
    var p = bySlug(l.slug);
    if (!p) return '';
    return '<div class="line">' +
      '<img class="line__img" src="' + p.image + '" alt="' + esc(L(p, 'imageAlt')) + '" loading="lazy">' +
      '<div>' +
        '<div class="line__name">' + esc(L(p, 'name')) + '</div>' +
        '<div class="line__meta">' + esc(t('product.size')) + ' · ' + esc(l.size) + '</div>' +
        '<div class="qty">' +
          '<button type="button" data-qty="-1" data-slug="' + p.slug + '" data-size="' + esc(l.size) + '" aria-label="-">−</button>' +
          '<span>' + l.qty + '</span>' +
          '<button type="button" data-qty="1" data-slug="' + p.slug + '" data-size="' + esc(l.size) + '" aria-label="+">+</button>' +
        '</div>' +
      '</div>' +
      '<div class="line__right">' +
        '<div class="line__price">' + money(p.price * l.qty) + '</div>' +
        '<button class="line__remove" type="button" data-remove data-slug="' + p.slug + '" data-size="' + esc(l.size) + '">' + esc(t('cart.remove')) + '</button>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- router ---------------- */
  function route() {
    var path = location.pathname;
    if (path.indexOf('/vayro') === 0) path = path.slice(6);
    path = path.replace(/\/+$/, '') || '/';
    if (path === '/index.html') path = '/';
    else if (path.endsWith('.html')) {
      var file = path.slice(1, -5);
      if (file === 'product') path = '/product';
      else if (bySlug(file)) path = '/product/' + file;
      else path = '/' + file;
    }
    else if (path.length > 1 && bySlug(path.slice(1))) path = '/product/' + path.slice(1);
    return { path: path, params: new URLSearchParams(location.search) };
  }
  function navigate(url, replace) {
    if (replace) history.replaceState({}, '', url);
    else history.pushState({}, '', url);
    render();
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var qtyBtn = e.target.closest('[data-qty]');
    if (qtyBtn) {
      var l = bag.filter(function (x) {
        return x.slug === qtyBtn.dataset.slug && x.size === qtyBtn.dataset.size;
      })[0];
      if (l) setQty(l.slug, l.size, l.qty + Number(qtyBtn.dataset.qty));
      return;
    }
    var rm = e.target.closest('[data-remove]');
    if (rm) { removeLine(rm.dataset.slug, rm.dataset.size); return; }

    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(https?:|mailto:|tel:)/.test(href)) return;
    var target = new URL(href, location.href);
    var base = location.pathname.indexOf('/vayro/') === 0 ? '/vayro/' : '/';
    if (target.origin !== location.origin || target.pathname.indexOf(base) !== 0) return;
    e.preventDefault();
    closeDrawer();
    closeMenu();
    var next = target.pathname + target.search;
    if (next === location.pathname + location.search) render();
    else navigate(next);
  });

  window.addEventListener('popstate', function () { render(); });

  /* ---------------- header / menu ---------------- */
  function onScroll() {
    var scrolled = window.scrollY > 40;
    header.classList.toggle('is-solid', scrolled || route().path !== '/');
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  function openMenu() {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    header.classList.add('is-solid');
    document.body.classList.add('is-locked');
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('is-locked');
    onScroll();
  }
  burger.addEventListener('click', function () {
    if (menu.classList.contains('is-open')) closeMenu(); else openMenu();
  });
  document.getElementById('drawerClose').addEventListener('click', closeDrawer);
  scrim.addEventListener('click', closeDrawer);
  document.getElementById('bagBtn').addEventListener('click', openDrawer);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeDrawer(); closeMenu(); }
  });

  /* ---------------- language ---------------- */
  function applyLang() {
    var dict = I18N[lang] || I18N.en;
    document.documentElement.lang = lang;
    document.documentElement.dir = dict.dir;
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (typeof v === 'string') el.textContent = v;
    });
    var lbl = t('nav.language');
    ['langBtn', 'langBtn2'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) { b.textContent = lbl; b.setAttribute('aria-label', lbl); }
    });
    document.getElementById('footRights').textContent = t('footer.rights', { year: new Date().getFullYear() });
    var mcc = document.getElementById('menuCatCount');
    if (mcc) mcc.textContent = D.products.length;
    var wa = document.getElementById('footWa');
    if (wa) wa.href = waLink(t('footer.tagline'));
    var mail = document.getElementById('footMail');
    if (mail) { mail.href = 'mailto:' + D.brand.email; mail.textContent = D.brand.email; }
    var ig = document.getElementById('footIg');
    if (ig) ig.href = D.brand.instagram;
  }
  function setLang(next) {
    lang = next;
    try { localStorage.setItem(LANG_KEY, next); } catch (e) {}
    applyLang();
    render();
  }
  ['langBtn', 'langBtn2'].forEach(function (id) {
    document.getElementById(id).addEventListener('click', function () {
      setLang(lang === 'en' ? 'ar' : 'en');
    });
  });

  /* ---------------- shared blocks ---------------- */
  function card(p, extra) {
    var priceHTML = p.compareAt
      ? '<s>' + money(p.compareAt) + '</s>' + money(p.price)
      : money(p.price);
    var tag = p.compareAt
      ? '<span class="card__tag card__tag--sale">' + esc(t('product.sale')) + '</span>'
      : (p.isNew ? '<span class="card__tag">' + esc(t('product.new')) + '</span>' : '');
    return '<a class="card" href="product.html?slug=' + encodeURIComponent(p.slug) + '" data-link' + (extra || '') + '>' +
      '<div class="card__media">' + tag +
        '<img src="' + p.image + '" alt="' + esc(L(p, 'imageAlt')) + '" loading="lazy" decoding="async">' +
      '</div>' +
      '<div class="card__body">' +
        '<div>' +
          '<div class="card__cat">' + esc(catName(p.category)) + (p.demo ? '<span style="display:inline-block;margin-inline-start:6px;padding:0 6px;border:1px solid rgba(20,17,15,.32);border-radius:999px;font-size:9.5px;letter-spacing:.06em;line-height:15px;vertical-align:1px">' + (lang === 'ar' ? 'عيّنة' : 'Sample') + '</span>' : '') + '</div>' +
          '<div class="card__name">' + esc(L(p, 'name')) + '</div>' +
        '</div>' +
        '<div class="card__price">' + priceHTML + '</div>' +
      '</div>' +
    '</a>';
  }

  function marquee() {
    var items = I18N[lang].announce || I18N.en.announce;
    var run = items.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    return '<div class="announce"><div class="marquee">' + run + run + '</div></div>';
  }

  function footerNote() { return ''; }

  /* ---------------- pages ---------------- */

  function pageHome() {
    var featured = D.products.filter(function (p) { return p.featured; });
    var fresh = D.products.filter(function (p) { return p.isNew; }).slice(0, 4);
    var cats = D.categories.map(function (c, i) {
      var img = ['tee-black.webp', 'hoodie-stone.webp', 'trench-camel.webp'][i % 3];
      var count = D.products.filter(function (p) { return p.category === c.id; }).length;
      return '<a class="cat" href="collection.html?category=' + c.id + '" data-link data-reveal>' +
        '<img src="' + img + '" alt="" loading="lazy">' +
        '<span class="cat__label"><strong>' + esc(lang === 'ar' ? c.name_ar : c.name_en) + '</strong><span>' + count + '</span></span>' +
      '</a>';
    }).join('');

    return '' +
      '<section class="hero">' +
        '<div class="hero__media"><img src="hero.webp" alt="VAYRO wool coat, photographed in a bare plaster corridor" fetchpriority="high" decoding="async"></div>' +
        '<div class="hero__inner">' +
          '<p class="eyebrow">' + esc(t('home.eyebrow')) + '</p>' +
          '<h1>' + t('home.heroTitle') + '</h1>' +
          '<p>' + esc(t('home.heroSub')) + '</p>' +
          '<div class="hero__cta">' +
            '<a class="btn btn--light" href="collection.html" data-link>' + esc(t('home.heroCta')) + '</a>' +
            '<a class="btn btn--ghost" style="color:var(--paper);border-color:rgba(246,242,235,.35)" href="about.html" data-link>' + esc(t('home.heroCta2')) + '</a>' +
          '</div>' +
        '</div>' +
        '<span class="hero__scroll">' + esc(t('home.scroll')) + '</span>' +
      '</section>' +

      marquee() +

      '<section class="section wrap">' +
        '<div class="section-head" data-reveal>' +
          '<p class="eyebrow">' + esc(t('home.editEyebrow')) + '</p>' +
          '<h2>' + esc(t('home.editTitle')) + '</h2>' +
          '<p class="lede" style="margin-top:14px">' + esc(t('home.editSub')) + '</p>' +
        '</div>' +
        '<div class="edit-grid">' + featured.map(function (p) { return card(p, ' data-reveal'); }).join('') + '</div>' +
        '<div style="margin-top:40px" data-reveal><a class="btn btn--ghost" href="collection.html" data-link>' + esc(t('home.viewAll')) + '</a></div>' +
      '</section>' +

      '<section class="section wrap">' +
        '<div class="section-head" data-reveal>' +
          '<p class="eyebrow">' + esc(t('home.catEyebrow')) + '</p>' +
          '<h2>' + esc(t('home.catTitle')) + '</h2>' +
        '</div>' +
        '<div class="cats">' + cats + '</div>' +
      '</section>' +

      '<section class="section materials">' +
        '<div class="wrap materials__grid">' +
          '<div data-reveal><img src="fabric.webp" alt="Close-up of bone coloured cotton twill with a single stitch line" loading="lazy"></div>' +
          '<div data-reveal>' +
            '<p class="eyebrow">' + esc(t('home.matEyebrow')) + '</p>' +
            '<h2>' + t('home.matTitle') + '</h2>' +
            '<p style="margin-top:16px;color:var(--ink-soft);max-width:44ch">' + esc(t('home.matBody')) + '</p>' +
            '<div class="materials__stats">' +
              '<div><strong>240</strong><span>' + esc(t('home.matStat1')) + '</span></div>' +
              '<div><strong>02</strong><span>' + esc(t('home.matStat2')) + '</span></div>' +
              '<div><strong>100%</strong><span>' + esc(t('home.matStat3')) + '</span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>' +

      (fresh.length ? '<section class="section wrap">' +
        '<div class="section-head" data-reveal>' +
          '<p class="eyebrow">' + esc(t('home.newEyebrow')) + '</p>' +
          '<h2>' + esc(t('home.newTitle')) + '</h2>' +
        '</div>' +
        '<div class="grid">' + fresh.map(function (p) { return card(p, ' data-reveal'); }).join('') + '</div>' +
      '</section>' : '') +

      '<section class="quote">' +
        '<div class="wrap">' +
          '<blockquote data-reveal>' + esc(t('home.quote')) + '</blockquote>' +
          '<cite>' + esc(t('home.quoteBy')) + '</cite>' +
        '</div>' +
      '</section>' + footerNote();
  }

  var coll = { cat: 'all', size: 'all', sort: 'featured' };

  function pageCollection(params) {
    coll.cat = params.get('category') || 'all';
    coll.size = params.get('size') || 'all';
    coll.sort = params.get('sort') || 'featured';
    var sizes = [];
    D.products.forEach(function (p) { p.sizes.forEach(function (s) { if (sizes.indexOf(s) < 0) sizes.push(s); }); });
    var order = { S: 0, M: 1, L: 2, XL: 3 };
    sizes.sort(function (a, b) {
      var oa = order[a] === undefined ? 9 : order[a];
      var ob = order[b] === undefined ? 9 : order[b];
      return oa - ob;
    });

    var chips = '<button class="chip" data-cat="all" aria-pressed="' + (coll.cat === 'all') + '">' + esc(t('collection.all')) + '</button>' +
      D.categories.map(function (c) {
        return '<button class="chip" data-cat="' + c.id + '" aria-pressed="' + (coll.cat === c.id) + '">' + esc(lang === 'ar' ? c.name_ar : c.name_en) + '</button>';
      }).join('');

    var sizeChips = '<span class="filters__label">' + esc(t('collection.sizeLabel')) + '</span>' +
      '<button class="chip chip--size" data-size="all" aria-pressed="' + (coll.size === 'all') + '">' + esc(t('collection.all')) + '</button>' +
      sizes.map(function (s) {
        return '<button class="chip chip--size" data-size="' + s + '" aria-pressed="' + (coll.size === s) + '">' + s + '</button>';
      }).join('');

    return '' +
      '<div class="page-head wrap">' +
        '<p class="eyebrow">' + esc(t('home.eyebrow')) + '</p>' +
        '<h1>' + esc(t('collection.title')) + '</h1>' +
        '<p>' + esc(t('collection.intro')) + '</p>' +
      '</div>' +
      '<div class="filters">' +
        '<div class="wrap">' +
          '<div class="filters__row">' + chips + '</div>' +
          '<div class="filters__row filters__row--sub">' + sizeChips + '</div>' +
          '<div class="filters__row filters__row--sub">' +
            '<select class="select" id="sortSel" aria-label="' + esc(t('collection.sortLabel')) + '">' +
              '<option value="featured"' + (coll.sort === 'featured' ? ' selected' : '') + '>' + esc(t('collection.sortFeatured')) + '</option>' +
              '<option value="newest"' + (coll.sort === 'newest' ? ' selected' : '') + '>' + esc(t('collection.sortNewest')) + '</option>' +
              '<option value="price-asc"' + (coll.sort === 'price-asc' ? ' selected' : '') + '>' + esc(t('collection.sortPriceAsc')) + '</option>' +
              '<option value="price-desc"' + (coll.sort === 'price-desc' ? ' selected' : '') + '>' + esc(t('collection.sortPriceDesc')) + '</option>' +
            '</select>' +
            '<span class="filters__spacer"></span>' +
            '<span class="result-count" id="collCount"></span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="wrap" style="padding-bottom:70px">' +
        '<div class="grid" id="collGrid"></div>' +
        '<div class="empty-state" id="collEmpty" hidden><p>' + esc(t('collection.empty')) + '</p><button class="btn btn--ghost" id="clearFilters">' + esc(t('collection.clear')) + '</button></div>' +
      '</div>';
  }

  function filteredProducts() {
    var list = D.products.filter(function (p) {
      if (coll.cat !== 'all' && p.category !== coll.cat) return false;
      if (coll.size !== 'all' && (p.sizes.indexOf(coll.size) < 0 || p.soldOut.indexOf(coll.size) >= 0)) return false;
      return true;
    });
    if (coll.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (coll.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (coll.sort === 'newest') list.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); });
    else list.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    return list;
  }

  function fillCollection() {
    var grid = document.getElementById('collGrid');
    if (!grid) return;
    var list = filteredProducts();
    grid.innerHTML = list.map(function (p) { return card(p, ' data-reveal'); }).join('');
    var countEl = document.getElementById('collCount');
    if (countEl) countEl.textContent = list.length === 1 ? t('collection.countOne') : t('collection.count', { n: list.length });
    var empty = document.getElementById('collEmpty');
    if (empty) empty.hidden = list.length > 0;
    document.querySelectorAll('[data-cat]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.cat === coll.cat));
    });
    document.querySelectorAll('[data-size]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.size === coll.size));
    });
    var sortSel = document.getElementById('sortSel');
    if (sortSel) sortSel.value = coll.sort;
    observeReveals();
  }

  function pageProduct(slug) {
    var p = bySlug(slug);
    if (!p) return pageNotFound();
    var demo = !!p.demo;
    var idx = D.products.indexOf(p);
    var related = D.products.filter(function (x) {
      return x.slug !== p.slug && (x.category === p.category || x.featured);
    }).slice(0, 4);

    var sizesHTML = p.sizes.map(function (s) {
      var out = p.soldOut.indexOf(s) >= 0;
      return '<button class="size" data-size-pick="' + s + '" aria-pressed="false"' + (out ? ' disabled aria-label="' + esc(s + ' — ' + t('product.soldOut')) + '"' : '') + '>' + s + '</button>';
    }).join('');

    var priceHTML = p.compareAt
      ? '<s>' + money(p.compareAt) + '</s>' + money(p.price)
      : money(p.price);

    return '' +
      '<div class="pdp" data-slug="' + p.slug + '">' +
        '<div class="pdp__gallery">' +
          '<div class="pdp__slides" id="pdpSlides">' +
            '<div class="pdp__slide"><img src="' + p.image + '" alt="' + esc(L(p, 'imageAlt')) + '" fetchpriority="high" decoding="async"></div>' +
            '<div class="pdp__slide pdp__slide--detail"><img src="' + p.image + '" alt="" aria-hidden="true" loading="lazy"></div>' +
          '</div>' +
          '<div class="pdp__dots" id="pdpDots"><i class="is-on"></i><i></i></div>' +
        '</div>' +
        '<div class="pdp__info">' +
          '<a href="collection.html" data-link class="micro" style="display:inline-block;margin-bottom:18px"><span class="arrow">←</span> ' + esc(t('product.back')) + '</a>' +
          '<div class="pdp__cat">' + esc(catName(p.category)) + '</div>' +
          '<h1 class="pdp__title">' + esc(L(p, 'name')) + '</h1>' +
          '<div class="pdp__price price">' + priceHTML + '</div>' +
          '<p class="pdp__short">' + esc(L(p, 'short')) + '</p>' +
          (demo ? '<p class="micro" style="margin-top:12px;color:var(--ink-soft);text-transform:none;letter-spacing:0">' + esc(lang === 'ar' ? 'قطعة عيّنة — الطلب عليها بالاستفسار على واتساب.' : 'Sample piece — enquire on WhatsApp.') + '</p>' : '') +
          '<div class="size-label"><span class="micro">' + esc(t('product.size')) + '</span><span class="micro" style="text-transform:none;letter-spacing:.02em">' + esc(t('product.fit')) + ': ' + esc(L(p, 'fit')) + '</span></div>' +
          '<div class="sizes" id="sizePick">' + sizesHTML + '</div>' +
          '<div class="size-hint" id="sizeHint"></div>' +
          '<div class="pdp__buy">' +
            '<button class="btn btn--block" id="addBtn">' + esc(demo ? (lang === 'ar' ? 'اسأل عنه على واتساب' : 'Ask about it on WhatsApp') : t('product.addToBag')) + '</button>' +
          '</div>' +
          '<div class="pdp__assure">' +
            '<span>' + esc(t('product.freeShipping')) + '</span>' +
            '<span>' + esc(t('product.cod')) + '</span>' +
          '</div>' +
          '<div class="acc">' +
            accordion(t('product.details'), '<ul>' + (lang === 'ar' ? p.details_ar : p.details_en).map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>', true) +
            accordion(t('product.fabric'), '<p>' + esc(L(p, 'fabric')) + '</p>', false) +
            accordion(t('product.delivery'), '<p>' + esc(t('product.deliveryBody')) + '</p>', false) +
            accordion(t('product.fit'), '<p>' + esc(L(p, 'fit')) + '</p>', false) +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sticky-buy" id="stickyBuy">' +
        '<div class="sticky-buy__price">' + money(p.price) + '<small>' + esc(t('product.size')) + ': <span id="stickySize">—</span></small></div>' +
        '<button class="btn" id="addBtnSticky">' + esc(demo ? (lang === 'ar' ? 'اسأل عنه' : 'Ask') : t('product.addToBag')) + '</button>' +
      '</div>' +
      '<section class="related wrap">' +
        '<h2>' + esc(t('product.related')) + '</h2>' +
        '<div class="grid">' + related.map(function (x) { return card(x, ' data-reveal'); }).join('') + '</div>' +
      '</section>';
  }

  function accordion(title, body, open) {
    return '<div class="acc__item' + (open ? ' is-open' : '') + '">' +
      '<button class="acc__btn" aria-expanded="' + (open ? 'true' : 'false') + '"><span>' + esc(title) + '</span><i></i></button>' +
      '<div class="acc__panel"><div><div class="acc__body">' + body + '</div></div></div>' +
    '</div>';
  }

  function pageCart() {
    if (!bag.length) {
      return '<div class="cart-page wrap"><h1>' + esc(t('cart.title')) + '</h1>' +
        '<div class="cart-empty"><p>' + esc(t('cart.empty')) + '</p>' +
        '<a class="btn" href="collection.html" data-link>' + esc(t('cart.emptyCta')) + '</a></div></div>';
    }
    var sub = bagSubtotal();
    var del = deliveryFor(sub);
    return '<div class="cart-page wrap">' +
      '<h1>' + esc(t('cart.title')) + '</h1>' +
      '<div class="cart-layout">' +
        '<div>' + bag.map(lineHTML).join('') + '</div>' +
        '<aside class="cart-summary">' +
          '<h2>' + esc(t('order.summary')) + '</h2>' +
          '<div class="totals">' +
            '<div><span>' + esc(t('cart.subtotal')) + '</span><span>' + money(sub) + '</span></div>' +
            '<div><span>' + esc(t('cart.shipping')) + '</span><span>' + (del === 0 ? esc(t('cart.shippingFree')) : money(del)) + '</span></div>' +
            '<div class="totals__grand"><span>' + esc(t('cart.total')) + '</span><span>' + money(sub + del) + '</span></div>' +
          '</div>' +
          '<a class="btn btn--block" href="order.html" data-link>' + esc(t('cart.checkout')) + '</a>' +
          '<p class="drawer__note">' + esc(t('cart.note')) + '</p>' +
        '</aside>' +
      '</div>' +
    '</div>';
  }

  function pageOrder() {
    if (!bag.length) {
      return '<div class="order-page wrap"><h1>' + esc(t('order.title')) + '</h1>' +
        '<p class="lede">' + esc(t('order.emptyCart')) + '</p>' +
        '<div style="margin-top:24px"><a class="btn" href="collection.html" data-link>' + esc(t('order.emptyCta')) + '</a></div></div>';
    }
    var sub = bagSubtotal();
    var del = deliveryFor(sub);
    return '<div class="order-page wrap">' +
      '<h1>' + esc(t('order.title')) + '</h1>' +
      '<p class="lede" style="max-width:52ch">' + esc(t('order.intro')) + '</p>' +
      '<div class="order-layout">' +
        '<div>' +
          '<h2 class="micro" style="margin-bottom:16px">' + esc(t('order.details')) + '</h2>' +
          '<form id="orderForm" novalidate>' +
            '<div class="field"><label for="f-name">' + esc(t('order.name')) + '</label><input id="f-name" name="name" autocomplete="name" required></div>' +
            '<div class="field"><label for="f-phone">' + esc(t('order.phone')) + '</label><input id="f-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required></div>' +
            '<div class="field"><label for="f-city">' + esc(t('order.city')) + '</label><input id="f-city" name="city" autocomplete="address-level2" required></div>' +
            '<div class="field"><label for="f-address">' + esc(t('order.address')) + '</label><textarea id="f-address" name="address" autocomplete="street-address" required></textarea></div>' +
            '<div class="field"><label for="f-notes">' + esc(t('order.notes')) + '</label><textarea id="f-notes" name="notes"></textarea></div>' +
            '<div class="form-error" id="orderError"></div>' +
            '<button class="btn btn--block wa-btn" type="submit">' + esc(t('order.send')) + '</button>' +
            '<p class="order-note">' + esc(t('order.waNote')) + '</p>' +
            '<button class="btn btn--ghost btn--block" type="button" id="copyBtn" style="margin-top:10px">' + esc(t('order.copy')) + '</button>' +
          '</form>' +
          '<div id="orderConfirm"></div>' +
          '<div class="how">' +
            '<h2>' + esc(t('order.howTitle')) + '</h2>' +
            '<ol>' +
              '<li>' + esc(t('order.how1')) + '</li>' +
              '<li>' + esc(t('order.how2')) + '</li>' +
              '<li>' + esc(t('order.how3')) + '</li>' +
            '</ol>' +
          '</div>' +
        '</div>' +
        '<aside class="order-summary">' +
          '<h2>' + esc(t('order.summary')) + '</h2>' +
          bag.map(lineHTML).join('') +
          '<div class="totals">' +
            '<div><span>' + esc(t('cart.subtotal')) + '</span><span>' + money(sub) + '</span></div>' +
            '<div><span>' + esc(t('cart.shipping')) + '</span><span>' + (del === 0 ? esc(t('cart.shippingFree')) : money(del)) + '</span></div>' +
            '<div class="totals__grand"><span>' + esc(t('cart.total')) + '</span><span>' + money(sub + del) + '</span></div>' +
          '</div>' +
        '</aside>' +
      '</div>' +
    '</div>';
  }

  function orderText(form) {
    var sub = bagSubtotal();
    var del = deliveryFor(sub);
    var lines = bag.map(function (l) {
      var p = bySlug(l.slug);
      return '• ' + L(p, 'name') + ' — ' + l.size + ' × ' + l.qty + ' — ' + money(p.price * l.qty);
    }).join('\n');
    var head = lang === 'ar' ? 'طلب جديد من VAYRO' : 'New VAYRO order';
    var body = [
      head,
      '———————————',
      lines,
      '———————————',
      t('cart.subtotal') + ': ' + money(sub),
      t('cart.shipping') + ': ' + (del === 0 ? t('cart.shippingFree') : money(del)),
      t('cart.total') + ': ' + money(sub + del),
      '———————————',
      t('order.name') + ': ' + form.name,
      t('order.phone') + ': ' + form.phone,
      t('order.city') + ': ' + form.city,
      t('order.address') + ': ' + form.address
    ];
    if (form.notes) body.push(t('order.notes') + ': ' + form.notes);
    return body.join('\n');
  }

  function pageAbout() {
    return '<div class="static wrap">' +
      '<h1>' + esc(t('about.title')) + '</h1>' +
      '<p class="lead">' + esc(t('about.lead')) + '</p>' +
      '<img src="atelier.webp" alt="VAYRO studio table with folded garments and fabric swatches" loading="lazy">' +
      '<div class="static__body">' +
        '<p>' + esc(t('about.p1')) + '</p>' +
        '<p>' + esc(t('about.p2')) + '</p>' +
        '<p>' + esc(t('about.p3')) + '</p>' +
      '</div>' +
      '<div class="stat-row">' +
        '<div><strong>' + D.products.length + '</strong><span>' + esc(t('about.stat1')) + '</span></div>' +
        '<div><strong>04</strong><span>' + esc(t('about.stat2')) + '</span></div>' +
        '<div><strong>02</strong><span>' + esc(t('about.stat3')) + '</span></div>' +
        '<div><strong>02</strong><span>' + esc(t('about.stat4')) + '</span></div>' +
      '</div>' +
      '<div style="margin-top:36px"><a class="btn" href="collection.html" data-link>' + esc(t('home.heroCta')) + '</a></div>' +
    '</div>';
  }

  function pageShipping() {
    return '<div class="static wrap">' +
      '<h1>' + esc(t('shipping.title')) + '</h1>' +
      '<p class="lead">' + esc(t('shipping.lead')) + '</p>' +
      '<div class="static__body"><p>' + esc(t('shipping.p1')) + '</p><p>' + esc(t('shipping.p2')) + '</p><p>' + esc(t('shipping.p3')) + '</p></div>' +
      '<table class="spec-table"><tbody>' +
        '<tr><th>' + esc(t('shipping.row1')) + '</th><td>' + esc(t('shipping.row1v')) + '</td></tr>' +
        '<tr><th>' + esc(t('shipping.row2')) + '</th><td>' + esc(t('shipping.row2v')) + '</td></tr>' +
        '<tr><th>' + esc(t('shipping.row3')) + '</th><td>' + esc(t('shipping.row3v')) + '</td></tr>' +
        '<tr><th>' + esc(t('shipping.row4')) + '</th><td>' + esc(t('shipping.row4v')) + '</td></tr>' +
        '<tr><th>' + esc(t('shipping.row5')) + '</th><td>' + esc(t('shipping.row5v')) + '</td></tr>' +
      '</tbody></table>' +
    '</div>';
  }

  function pageReturns() {
    return '<div class="static wrap">' +
      '<h1>' + esc(t('returns.title')) + '</h1>' +
      '<p class="lead">' + esc(t('returns.lead')) + '</p>' +
      '<div class="static__body"><p>' + esc(t('returns.p1')) + '</p><p>' + esc(t('returns.p2')) + '</p><p>' + esc(t('returns.p3')) + '</p></div>' +
      '<div class="how" style="max-width:56ch">' +
        '<h2>' + esc(t('returns.contactTitle')) + '</h2>' +
        '<p style="font-size:13.5px;color:var(--ink-soft);margin-bottom:16px">' + esc(t('returns.contactBody')) + '</p>' +
        '<a class="btn wa-btn" href="' + waLink(lang === 'ar' ? 'مرحبًا VAYRO، عايز أبدأ استرجاع.' : 'Hello VAYRO, I would like to start a return.') + '" target="_blank" rel="noopener">WhatsApp</a>' +
      '</div>' +
    '</div>';
  }

  function pageNotFound() {
    return '<div class="static wrap" style="min-height:60vh">' +
      '<p class="eyebrow">404</p>' +
      '<h1>' + esc(t('common.notFound')) + '</h1>' +
      '<div style="margin-top:20px"><a class="btn" href="collection.html" data-link>' + esc(t('common.notFoundCta')) + '</a></div>' +
    '</div>';
  }

  /* ---------------- render ---------------- */
  function render() {
    var r = route();
    var path = r.path;
    var html;
    var title = 'VAYRO — ' + (lang === 'ar' ? 'هدوم هادية، مصنوعة في مصر' : 'Quiet clothes, made in Egypt');

    if (path === '/') { html = pageHome(); }
    else if (path === '/collection') { html = pageCollection(r.params); title = t('collection.title') + ' — VAYRO'; }
    else if (path.indexOf('/product/') === 0 || path === '/product') {
      var slug = path === '/product' ? (r.params.get('slug') || '') : path.replace('/product/', '');
      var p = bySlug(slug);
      html = pageProduct(slug);
      if (p) title = L(p, 'name') + ' — VAYRO';
    }
    else if (path === '/cart') { html = pageCart(); title = t('cart.title') + ' — VAYRO'; }
    else if (path === '/order') { html = pageOrder(); title = t('order.title') + ' — VAYRO'; }
    else if (path === '/about') { html = pageAbout(); title = t('about.title') + ' — VAYRO'; }
    else if (path === '/shipping') { html = pageShipping(); title = t('shipping.title') + ' — VAYRO'; }
    else if (path === '/returns') { html = pageReturns(); title = t('returns.title') + ' — VAYRO'; }
    else { html = pageNotFound(); }

    app.innerHTML = html;
    document.title = title;
    onScroll();
    syncBagUI();
    observeReveals();
    wirePage(path);
  }

  /* ---------------- per-page wiring ---------------- */
  function wirePage(path) {
    if (path === '/collection') {
      fillCollection();
      document.querySelectorAll('[data-cat]').forEach(function (b) {
        b.addEventListener('click', function () {
          coll.cat = b.dataset.cat;
          history.replaceState({}, '', collURL());
          fillCollection();
        });
      });
      document.querySelectorAll('[data-size]').forEach(function (b) {
        b.addEventListener('click', function () {
          coll.size = b.dataset.size;
          history.replaceState({}, '', collURL());
          fillCollection();
        });
      });
      var sortSel = document.getElementById('sortSel');
      if (sortSel) sortSel.addEventListener('change', function () {
        coll.sort = sortSel.value;
        history.replaceState({}, '', collURL());
        fillCollection();
      });
      var clear = document.getElementById('clearFilters');
      if (clear) clear.addEventListener('click', function () {
        coll = { cat: 'all', size: 'all', sort: 'featured' };
        history.replaceState({}, '', 'collection.html');
        fillCollection();
      });
    }

    if (path.indexOf('/product/') === 0 || path === '/product') wireProduct();

    if (path === '/order') wireOrder();

    // accordions
    document.querySelectorAll('.acc__btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.acc__item');
        var open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
  }

  function collURL() {
    var q = [];
    if (coll.cat !== 'all') q.push('category=' + coll.cat);
    if (coll.size !== 'all') q.push('size=' + coll.size);
    if (coll.sort !== 'featured') q.push('sort=' + coll.sort);
    return 'collection.html' + (q.length ? '?' + q.join('&') : '');
  }

  function wireProduct() {
    var wrap = document.querySelector('.pdp');
    if (!wrap) return;
    var slug = wrap.dataset.slug;
    var chosen = null;

    var slides = document.getElementById('pdpSlides');
    var dots = document.querySelectorAll('#pdpDots i');
    if (slides && dots.length) {
      slides.addEventListener('scroll', function () {
        var i = Math.round(slides.scrollLeft / slides.clientWidth);
        dots.forEach(function (d, n) { d.classList.toggle('is-on', n === i); });
      }, { passive: true });
    }

    function pick(size) {
      chosen = size;
      document.querySelectorAll('[data-size-pick]').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.dataset.sizePick === size));
      });
      var hint = document.getElementById('sizeHint');
      if (hint) hint.textContent = '';
      var st = document.getElementById('stickySize');
      if (st) st.textContent = size;
    }

    document.querySelectorAll('[data-size-pick]').forEach(function (b) {
      b.addEventListener('click', function () { pick(b.dataset.sizePick); });
    });

    function add() {
      if (!chosen) {
        var hint = document.getElementById('sizeHint');
        if (hint) hint.textContent = t('product.selectSize');
        var picker = document.getElementById('sizePick');
        if (picker) picker.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      addToBag(slug, chosen);
    }
    var product = bySlug(slug);
    function ask() {
      var nm = product ? L(product, 'name') : slug;
      var text = lang === 'ar'
        ? 'مرحبًا VAYRO، عايز أستفسر عن «' + nm + '»' + (chosen ? ' — مقاس ' + chosen : '')
        : 'Hi VAYRO, I would like to ask about "' + nm + '"' + (chosen ? ' - size ' + chosen : '');
      window.open(waLink(text), '_blank', 'noopener');
    }
    var isDemo = !!(product && product.demo);
    var a1 = document.getElementById('addBtn');
    var a2 = document.getElementById('addBtnSticky');
    if (a1) a1.addEventListener('click', isDemo ? ask : add);
    if (a2) a2.addEventListener('click', isDemo ? ask : add);

    var sticky = document.getElementById('stickyBuy');
    if (sticky) {
      if (window.__vayroStickyScroll) window.removeEventListener('scroll', window.__vayroStickyScroll);
      window.__vayroStickyScroll = function () {
        sticky.classList.toggle('is-on', window.scrollY > 360);
      };
      window.addEventListener('scroll', window.__vayroStickyScroll, { passive: true });
      window.__vayroStickyScroll();
    }
  }

  function wireOrder() {
    var form = document.getElementById('orderForm');
    if (!form) return;
    var errEl = document.getElementById('orderError');
    var confirmEl = document.getElementById('orderConfirm');

    function readForm() {
      var f = form.elements;
      return {
        name: f.name.value.trim(),
        phone: f.phone.value.trim(),
        city: f.city.value.trim(),
        address: f.address.value.trim(),
        notes: f.notes.value.trim()
      };
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = readForm();
      if (!v.name || !v.phone || !v.city || !v.address) {
        errEl.textContent = t('order.required');
        return;
      }
      errEl.textContent = '';
      var text = orderText(v);
      var href = waLink(text);
      window.open(href, '_blank', 'noopener');
      confirmEl.innerHTML = '<div class="order-confirm"><strong>' + esc(t('order.sent')) + '</strong>' +
        '<textarea readonly>' + esc(text) + '</textarea></div>';
    });

    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var v = readForm();
      var text = orderText(v);
      var done = function () { copyBtn.textContent = t('order.copied'); setTimeout(function () { copyBtn.textContent = t('order.copy'); }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------------- reveal ---------------- */
  var io = null;
  function observeReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    document.querySelectorAll('[data-reveal]:not(.is-in)').forEach(function (el) { io.observe(el); });
  }

  /* ---------------- live catalogue (Supabase) ---------------- */
  function mapRow(r) {
    if (!r || !r.slug) return null;
    var sizes = Array.isArray(r.sizes) ? r.sizes : [];
    var avail = [], out = [];
    sizes.forEach(function (s) {
      var name = typeof s === 'string' ? s : (s && s.size);
      if (!name) return;
      avail.push(name);
      if (s && s.sold_out) out.push(name);
    });
    return {
      slug: r.slug,
      category: r.category || 'tees',
      name_en: r.name_en || r.slug,
      name_ar: r.name_ar || r.name_en || r.slug,
      price: Number(r.price) || 0,
      compareAt: (r.compare_at === null || r.compare_at === undefined || r.compare_at === '') ? null : Number(r.compare_at),
      image: r.image_url || '',
      imageAlt_en: r.image_alt_en || r.name_en || '',
      imageAlt_ar: r.image_alt_ar || r.name_ar || '',
      short_en: r.short_en || '',
      short_ar: r.short_ar || '',
      desc_en: r.desc_en || '',
      desc_ar: r.desc_ar || '',
      fit_en: r.fit_en || '',
      fit_ar: r.fit_ar || '',
      details_en: Array.isArray(r.details_en) ? r.details_en : [],
      details_ar: Array.isArray(r.details_ar) ? r.details_ar : [],
      fabric_en: r.fabric_en || '',
      fabric_ar: r.fabric_ar || '',
      sizes: avail,
      soldOut: out,
      featured: !!r.featured,
      demo: !!r.demo,
      isNew: r.badge === 'new'
    };
  }

  function loadCatalogue() {
    if (!SUPA.url || SUPA.url.indexOf('http') !== 0 || typeof fetch !== 'function') {
      return Promise.resolve(null);
    }
    var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { try { ctrl.abort(); } catch (e) {} } }, SUPA_TIMEOUT);
    return fetch(SUPA.url + '/rest/v1/products?select=*&published=eq.true&order=sort_order.asc,created_at.asc', {
      headers: { apikey: SUPA.anonKey, Authorization: 'Bearer ' + SUPA.anonKey },
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      if (!r.ok) return null;
      return r.json();
    }).then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) return null;
      var list = rows.map(mapRow).filter(function (x) { return x && x.image; });
      return list.length ? list : null;
    }).catch(function () { clearTimeout(timer); return null; });
  }

  /* ---------------- boot ---------------- */
  applyLang();
  syncBagUI();
  render();

  /* Paint from data.js first so the shop is never blank, then swap in the
     live catalogue if Supabase answers. Any failure keeps the static data. */
  try {
    var liveTimer = setTimeout(function () { /* keep static */ }, LIVE_TIMEOUT);
    loadCatalogue().then(function (list) {
      clearTimeout(liveTimer);
      if (!list || !list.length) return;
      D.products = list;
      bag = loadBag();
      applyLang();
      render();
    });
  } catch (e) {}
})();
