/* shared shop core: i18n, pricing, cart, checkout. Design files supply layout + CSS. */
(function () {
  'use strict';
  var API = 'https://script.google.com/macros/s/AKfycbx2QQYE4qd9_hVFtvxzXejBZ5b318M7BV2_zA78SXuxRE1647W8bznlW8Tu8u8mPf9W/exec';

  var STR = {
    ar: {
      cod: 'الدفع عند الاستلام', ship: 'توصيل لكل محافظات مصر', call: 'بنكلمك قبل الشحن',
      cart: 'السلة', add: 'أضف للسلة', addShort: 'أضف', products: 'المنتجات', all: 'الكل',
      qty: 'الكمية', total: 'الإجمالي', checkout: 'إتمام الطلب', remove: 'حذف',
      empty: 'السلة فاضية.', browse: 'اتفرج على المنتجات', details: 'تفاصيل المنتج',
      delivery: 'بيانات التوصيل', name: 'الاسم بالكامل', phone: 'رقم الموبايل',
      gov: 'المحافظة', address: 'العنوان بالتفصيل', notes: 'ملاحظات (اختياري)',
      submit: 'تأكيد الطلب', sending: 'بنبعت الطلب...', done: 'تم استلام الطلب',
      orderNo: 'رقم الطلب', payment: 'طريقة الدفع', keep: 'احتفظ برقم الطلب ده.',
      willCall: 'هنكلمك على', toConfirm: 'لتأكيد الطلب قبل الشحن.', ok: 'تمام',
      shipNote: 'مصاريف الشحن تتحسب مع المندوب حسب المحافظة.',
      noPay: 'مش هتدفع أي حاجة دلوقتي — الدفع للمندوب عند التسليم',
      badData: 'راجع البيانات اللي فوق.', failed: 'الطلب ما وصلناش. جرّب تاني.',
      loading: 'بنحمّل المنتجات...', err: 'مش قادرين نحمّل المنتجات.',
      save: 'وفّر', off: 'خصم', item: 'منتج', items: 'منتجات', heroKicker: 'متجر', lang: 'EN'
    },
    en: {
      cod: 'Cash on delivery', ship: 'Delivery across Egypt', call: 'We call before shipping',
      cart: 'Cart', add: 'Add to cart', addShort: 'Add', products: 'Products', all: 'All',
      qty: 'Qty', total: 'Total', checkout: 'Checkout', remove: 'Remove',
      empty: 'Your cart is empty.', browse: 'Browse products', details: 'Product',
      delivery: 'Delivery details', name: 'Full name', phone: 'Mobile number',
      gov: 'Governorate', address: 'Full address', notes: 'Notes (optional)',
      submit: 'Place order', sending: 'Sending...', done: 'Order received',
      orderNo: 'Order number', payment: 'Payment', keep: 'Keep this order number.',
      willCall: 'We will call you on', toConfirm: 'to confirm before shipping.', ok: 'Done',
      shipNote: 'Shipping is paid to the courier and depends on your governorate.',
      noPay: 'You pay nothing now — cash on delivery',
      badData: 'Please check the fields above.', failed: 'The order did not reach us. Try again.',
      loading: 'Loading products...', err: 'Could not load products.',
      save: 'Save', off: 'off', item: 'product', items: 'products', heroKicker: 'Store', lang: 'ع'
    }
  };

  var GOVS = {
    ar: ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','البحيرة','المنوفية','الغربية','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','بني سويف','الفيوم','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'],
    en: ['Cairo','Giza','Alexandria','Qalyubia','Sharqia','Dakahlia','Beheira','Monufia','Gharbia','Kafr El Sheikh','Damietta','Port Said','Ismailia','Suez','North Sinai','South Sinai','Beni Suef','Fayoum','Minya','Asyut','Sohag','Qena','Luxor','Aswan','Red Sea','New Valley','Matrouh']
  };

  var lang = localStorage.getItem('shop_lang') || 'ar';
  var cart = JSON.parse(localStorage.getItem('shop_cart') || '{}');
  var P = window.PRODUCTS || [];

  function t(k) { return (STR[lang] && STR[lang][k]) || STR.ar[k] || k; }
  function money(n) {
    var v = Math.round(n);
    return lang === 'ar' ? v.toLocaleString('en-US') + ' ج.م' : 'EGP ' + v.toLocaleString('en-US');
  }
  function round5(n) { return Math.round(n / 5) * 5; }
  function price(p) {
    if (p.price) return Number(p.price);
    if (p.final) return Number(p.final);
    return round5(Number(p.cost) * (1 + Number(p.margin || 0) / 100));
  }
  function name(p) { return lang === 'ar' ? p.name_ar : (p.name_en || p.name_ar); }
  function cat(p) { return lang === 'ar' ? p.cat_ar : (p.cat_en || p.cat_ar); }
  function desc(p) { return lang === 'ar' ? p.desc_ar : (p.desc_en || p.desc_ar); }

  function saveCart() { localStorage.setItem('shop_cart', JSON.stringify(cart)); paintBadge(); }
  function count() { var n = 0; for (var k in cart) n += cart[k]; return n; }
  function total() { var s = 0; P.forEach(function (p) { if (cart[p.id]) s += price(p) * cart[p.id]; }); return s; }
  function add(id, q) { cart[id] = Math.min(20, (cart[id] || 0) + (q || 1)); saveCart(); }

  function paintBadge() {
    var n = count();
    document.querySelectorAll('[data-badge]').forEach(function (b) {
      b.textContent = n; b.hidden = n === 0;
    });
    document.querySelectorAll('[data-bar-total]').forEach(function (b) { b.textContent = money(total()); });
  }

  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var scrim, cartP, coP, pdP, doneP;
  function buildShell() {
    scrim = el('div', 'shop-scrim');
    document.body.appendChild(scrim);
    scrim.onclick = closeAll;

    cartP = el('aside', 'shop-panel shop-cart');
    cartP.innerHTML = '<div class="shop-panel-head"><h2>' + t('cart') + '</h2><button class="shop-x" aria-label="close">×</button></div><div class="shop-panel-body" data-cart-body></div>';
    document.body.appendChild(cartP);

    coP = el('aside', 'shop-panel shop-co');
    coP.innerHTML =
      '<div class="shop-panel-head"><button class="shop-x shop-back" aria-label="back">›</button><h2>' + t('delivery') + '</h2><button class="shop-x" aria-label="close">×</button></div>' +
      '<div class="shop-panel-body"><form data-co novalidate>' +
      '<label>' + t('name') + '</label><input name="name" autocomplete="name"><div class="shop-err" data-e="name"></div>' +
      '<label>' + t('phone') + '</label><input name="phone" inputmode="numeric" maxlength="11" placeholder="01xxxxxxxxx"><div class="shop-err" data-e="phone"></div>' +
      '<label>' + t('gov') + '</label><select name="gov"></select><div class="shop-err" data-e="gov"></div>' +
      '<label>' + t('address') + '</label><textarea name="address" rows="3"></textarea><div class="shop-err" data-e="address"></div>' +
      '<label>' + t('notes') + '</label><textarea name="notes" rows="2"></textarea>' +
      '<div class="shop-alert" data-alert></div>' +
      '<button class="shop-cta" type="submit">' + t('submit') + '</button>' +
      '<p class="shop-note">' + t('noPay') + '</p>' +
      '</form></div>';
    document.body.appendChild(coP);

    pdP = el('aside', 'shop-panel shop-pd');
    pdP.innerHTML = '<div class="shop-panel-head"><h2>' + t('details') + '</h2><button class="shop-x" aria-label="close">×</button></div><div class="shop-panel-body" data-pd-body></div>';
    document.body.appendChild(pdP);

    doneP = el('aside', 'shop-panel shop-done');
    doneP.innerHTML = '<div class="shop-panel-body" data-done-body></div>';
    document.body.appendChild(doneP);

    document.querySelectorAll('.shop-panel').forEach(function (p) {
      p.querySelectorAll('[aria-label="close"]').forEach(function (b) { b.onclick = closeAll; });
    });
    coP.querySelector('.shop-back').onclick = openCart;

    var sel = coP.querySelector('select[name=gov]');
    function fillGovs() {
      sel.innerHTML = '<option value=""></option>' + GOVS[lang].map(function (g) { return '<option>' + esc(g) + '</option>'; }).join('');
    }
    fillGovs();
    coP.querySelector('form').addEventListener('submit', submit);
    window.__refillGovs = fillGovs;
  }

  function openPanel(p) {
    document.querySelectorAll('.shop-panel').forEach(function (x) { x.classList.remove('open'); });
    p.classList.add('open'); scrim.classList.add('open');
    document.body.classList.add('shop-lock');
  }
  function closeAll() {
    document.querySelectorAll('.shop-panel').forEach(function (p) { p.classList.remove('open'); });
    if (scrim) scrim.classList.remove('open');
    document.body.classList.remove('shop-lock');
  }

  function openCart() {
    var body = cartP.querySelector('[data-cart-body]');
    var items = P.filter(function (p) { return cart[p.id]; });
    if (!items.length) {
      body.innerHTML = '<div class="shop-empty">' + t('empty') + '</div><button class="shop-cta shop-ghost" data-browse>' + t('browse') + '</button>';
      body.querySelector('[data-browse]').onclick = closeAll;
    } else {
      body.innerHTML = items.map(function (p) {
        return '<div class="shop-line"><div class="shop-th"><img src="' + esc(p.img) + '" alt=""></div>' +
          '<div class="shop-li"><h4>' + esc(name(p)) + '</h4><div class="shop-lp">' + money(price(p)) + '</div>' +
          '<button class="shop-rm" data-rm="' + esc(p.id) + '">' + t('remove') + '</button></div>' +
          '<div class="shop-qty"><button data-dec="' + esc(p.id) + '">−</button><span>' + cart[p.id] + '</span><button data-inc="' + esc(p.id) + '">+</button></div></div>';
      }).join('') +
        '<div class="shop-tot"><span>' + t('total') + '</span><b>' + money(total()) + '</b></div>' +
        '<p class="shop-ship">' + t('shipNote') + '</p>' +
        '<button class="shop-cta" data-go>' + t('checkout') + '</button>';
      body.querySelectorAll('[data-inc]').forEach(function (b) { b.onclick = function () { add(b.dataset.inc, 1); openCart(); }; });
      body.querySelectorAll('[data-dec]').forEach(function (b) {
        b.onclick = function () { var id = b.dataset.dec; cart[id]--; if (cart[id] <= 0) delete cart[id]; saveCart(); openCart(); };
      });
      body.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { delete cart[b.dataset.rm]; saveCart(); openCart(); }; });
      body.querySelector('[data-go]').onclick = function () { openPanel(coP); };
    }
    openPanel(cartP);
  }

  function openProduct(p) {
    var body = pdP.querySelector('[data-pd-body]');
    body.innerHTML =
      '<div class="shop-pd-img"><img src="' + esc(p.img) + '" alt="' + esc(name(p)) + '"></div>' +
      '<div class="shop-pd-cat">' + esc(cat(p)) + '</div>' +
      '<h2>' + esc(name(p)) + '</h2>' +
      '<div class="shop-pd-price">' + money(price(p)) + '</div>' +
      '<p class="shop-pd-desc">' + esc(desc(p)) + '</p>' +
      '<div class="shop-pd-qty"><div class="shop-qty"><button data-minus>−</button><span data-q>1</span><button data-plus>+</button></div><span class="shop-qty-l">' + t('qty') + '</span></div>' +
      '<button class="shop-cta" data-add>' + t('add') + '</button>' +
      '<p class="shop-note">' + t('cod') + ' · ' + t('call') + '</p>';
    var q = 1;
    body.querySelector('[data-minus]').onclick = function () { q = Math.max(1, q - 1); body.querySelector('[data-q]').textContent = q; };
    body.querySelector('[data-plus]').onclick = function () { q = Math.min(20, q + 1); body.querySelector('[data-q]').textContent = q; };
    body.querySelector('[data-add]').onclick = function () { add(p.id, q); openCart(); };
    openPanel(pdP);
  }

  function submit(ev) {
    ev.preventDefault();
    var f = ev.target, btn = f.querySelector('[type=submit]');
    if (btn.disabled) return;
    var d = { name: f.name.value.trim(), phone: f.phone.value.replace(/[^0-9]/g, ''), gov: f.gov.value, address: f.address.value.trim(), notes: f.notes.value.trim() };
    var bad = false;
    function err(k, on) { var e = f.querySelector('[data-e=' + k + ']'); if (e) { e.textContent = on ? '!' : ''; e.classList.toggle('show', !!on); } }
    err('name', d.name.length < 3); bad = bad || d.name.length < 3;
    err('phone', !/^01[0-9]{9}$/.test(d.phone)); bad = bad || !/^01[0-9]{9}$/.test(d.phone);
    err('gov', !d.gov); bad = bad || !d.gov;
    err('address', d.address.length < 10); bad = bad || d.address.length < 10;
    var alertBox = f.querySelector('[data-alert]');
    if (bad) { alertBox.textContent = t('badData'); alertBox.classList.add('show'); return; }
    alertBox.classList.remove('show');

    var items = P.filter(function (p) { return cart[p.id]; }).map(function (p) { return { id: p.id, qty: cart[p.id] }; });
    btn.disabled = true; btn.textContent = t('sending');
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ name: d.name, phone: d.phone, gov: d.gov, address: d.address, notes: d.notes, items: items }) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error('bad');
        doneP.querySelector('[data-done-body]').innerHTML =
          '<div class="shop-done-in"><div class="shop-tick">✓</div><h2>' + t('done') + '</h2>' +
          '<p>' + t('willCall') + ' ' + esc(d.phone) + ' ' + t('toConfirm') + '</p>' +
          '<div class="shop-obox"><div><span>' + t('orderNo') + '</span><b>' + esc(res.orderNumber) + '</b></div>' +
          '<div><span>' + t('total') + '</span><b>' + money(res.total) + '</b></div>' +
          '<div><span>' + t('payment') + '</span><b>' + t('cod') + '</b></div></div>' +
          '<div class="shop-badge">' + t('noPay') + '</div>' +
          '<p class="shop-ship">' + t('keep') + '</p>' +
          '<button class="shop-cta" data-ok>' + t('ok') + '</button></div>';
        doneP.querySelector('[data-ok]').onclick = closeAll;
        cart = {}; saveCart();
        btn.disabled = false; btn.textContent = t('submit');
        f.reset();
        openPanel(doneP);
      })
      .catch(function () {
        alertBox.textContent = t('failed'); alertBox.classList.add('show');
        btn.disabled = false; btn.textContent = t('submit');
      });
  }

  function applyLang(next) {
    lang = next; localStorage.setItem('shop_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(function (n) { n.textContent = t(n.dataset.i18n); });
    document.querySelectorAll('[data-lang-toggle]').forEach(function (n) { n.textContent = t('lang'); });
    if (window.__refillGovs) window.__refillGovs();
    if (window.DESIGN_RENDER) window.DESIGN_RENDER();
    paintBadge();
  }

  function boot() {
    buildShell();
    document.querySelectorAll('[data-lang-toggle]').forEach(function (n) {
      n.onclick = function () { applyLang(lang === 'ar' ? 'en' : 'ar'); };
    });
    document.querySelectorAll('[data-open-cart]').forEach(function (n) { n.onclick = openCart; });
    applyLang(lang);
    if (location.hash === '#cart') setTimeout(openCart, 250);
    if (location.hash === '#product') setTimeout(function () { if (P[0]) openProduct(P[0]); }, 250);
  }

  function loadLive(done) {
    var tries = 0;
    (function go() {
      tries++;
      fetch(API + '?action=products', { cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !d.ok || !d.products || !d.products.length) throw new Error('empty');
          P = d.products;
          window.PRODUCTS = P;
          done();
        })
        .catch(function () { if (tries < 3) setTimeout(go, 1200); else done(); });
    })();
  }

  window.Shop = {
    init: function () {
      P = window.PRODUCTS || [];
      if (window.USE_API) { loadLive(boot); return; }
      buildShell();
      document.querySelectorAll('[data-lang-toggle]').forEach(function (n) {
        n.onclick = function () { applyLang(lang === 'ar' ? 'en' : 'ar'); };
      });
      document.querySelectorAll('[data-open-cart]').forEach(function (n) { n.onclick = openCart; });
      applyLang(lang);
      if (location.hash === '#cart') setTimeout(openCart, 250);
      if (location.hash === '#product') setTimeout(function () { if (P[0]) openProduct(P[0]); }, 250);
    },
    openCart: openCart, openProduct: openProduct, add: add, closeAll: closeAll,
    price: price, money: money, name: name, cat: cat, desc: desc, t: t, lang: function () { return lang; },
    count: count, total: total, products: function () { return P; }, saveCart: saveCart, paintBadge: paintBadge
  };
})();
