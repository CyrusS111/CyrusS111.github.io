// TiS Shop Parts: catalogue, filters and the order list (kept on this device only).
// Used on industrial-parts-kampala.html (full shop) and tis.html (order list drawer only).
(function () {
var WA = 'https://wa.me/256701475685?text=';

// Indicative Kampala retail incl. VAT. img: file in assets/products/shop.
var S = { k: 'In stock · Kampala', l: 'Local supplier · 2–5 days', i: 'Import order · 2–4 weeks' };
var SF = { k: 'In stock · Kampala', l: 'Local supplier (2–5 days)', i: 'Import order (2–4 weeks)' };
var CATS = ['Fasteners & fixings', 'Mechanical & power transmission', 'Electrical & panel', 'Control & automation', 'Pneumatics', 'Electronics & prototyping', 'Tools & consumables'];
var BRANDS = ['Festo', 'Schneider', 'SKF', 'SMC', 'Omron', 'Mean Well', 'Gates', 'Lovejoy', 'Fischer', 'Bosch', 'Arduino', 'Espressif'];
var P = [
  ['Fasteners & fixings', 'FX-HB-M10x50', 'Hex bolt M10 × 50, grade 8.8', 'ISO 4017, zinc plated, full thread', 'k', 'piece', 1000, 'Box of 100: UGX 85,000', 'fx-hb-m10x50-88'],
  ['Fasteners & fixings', 'FX-NUT-M10-A2', 'Hex nut M10, stainless A2-70', 'ISO 4032', 'k', 'piece', 700, 'Bag of 50: UGX 30,000', 'fx-nut-m10-a2'],
  ['Fasteners & fixings', 'FX-FAZ-M12', 'Fischer FAZ II 12/10 bolt anchor', 'M12 × 100, approved for concrete', 'l', 'piece', 12000, 'Box of 20: UGX 220,000', 'fx-faz-m12'],
  ['Mechanical & power transmission', 'MP-SKF-6204', 'SKF 6204-2RSH ball bearing', '20 × 47 × 14 mm, sealed both sides', 'k', 'piece', 28000, '10+: UGX 25,000 each', 'mp-brg-6204-2rs'],
  ['Mechanical & power transmission', 'MP-A42', 'Gates A42 classical V-belt', 'Section A, 1067 mm inside length', 'l', 'piece', 30000, '', 'mp-vb-a42'],
  ['Mechanical & power transmission', 'MP-L075', 'Lovejoy L075 jaw coupling set', '2 hubs + spider, bores to 22 mm', 'i', 'set', 150000, '', 'mp-cpl-l075'],
  ['Mechanical & power transmission', 'MP-TSLOT-4040', 'Aluminium T-slot profile 40 × 40', 'Cut to length, slot 8', 'l', 'metre', 85000, 'T-nuts and brackets available', 'mp-tslot-4040'],
  ['Electrical & panel', 'EL-A9F44116', 'Schneider Acti9 iC60N MCB, 1P C16', '16 A, C curve, 6 kA', 'k', 'piece', 38000, '12+: UGX 34,000 each', 'el-mcb-c16-1p'],
  ['Electrical & panel', 'EL-LC1D18P7', 'Schneider TeSys D contactor LC1D18P7', '18 A AC-3, 230 V AC coil, 1NO+1NC', 'k', 'piece', 180000, '', 'el-ct-18a-230'],
  ['Electrical & panel', 'EL-LC1D115P7', 'Schneider TeSys D contactor LC1D115P7', '115 A AC-3, 230 V AC coil', 'i', 'piece', 1650000, '', 'el-ct-100a'],
  ['Electrical & panel', 'EL-NSYS3D4320P', 'Schneider Spacial S3D enclosure', '400 × 300 × 200 mm, IP66, with plate', 'l', 'piece', 620000, '', 'el-enc-400x300'],
  ['Control & automation', 'CA-ATV12HU22M2', 'Schneider Altivar 12 drive, 2.2 kW', '1-phase 230 V in, 3-phase out', 'l', 'piece', 1600000, '', 'ca-vfd-2-2-1p'],
  ['Control & automation', 'CA-E2E-M18', 'Omron E2E inductive sensor M18', 'PNP NO, 8 mm, 10–30 V DC', 'l', 'piece', 260000, '', 'ca-e2e-m18'],
  ['Control & automation', 'CA-NDR-120-24', 'Mean Well NDR-120-24 power supply', '24 V DC, 5 A, DIN rail', 'k', 'piece', 140000, '', 'ca-ndr-120-24'],
  ['Pneumatics', 'PN-DSBC-32x100', 'Festo DSBC ISO cylinder 32 × 100', 'ISO 15552, double acting, cushioned', 'l', 'piece', 650000, '', 'pn-dsbc-32x100'],
  ['Pneumatics', 'PN-ADN-25x25', 'Festo ADN compact cylinder 25 × 25', 'Double acting, magnetic piston', 'l', 'piece', 320000, '', 'pn-adn-25x25'],
  ['Pneumatics', 'PN-ROT-DA', 'Pneumatic rotary actuator, double acting', 'Quarter-turn, ISO 5211, for valves', 'i', 'piece', 600000, '', 'pn-rot-da'],
  ['Pneumatics', 'PN-SY5120', 'SMC 5/2 solenoid valve SY5120', '1/4", 24 V DC coil', 'k', 'piece', 350000, '', 'pn-sy5120'],
  ['Pneumatics', 'PN-AC20', 'SMC AC20 filter-regulator-lubricator', '1/4", with gauge', 'l', 'piece', 450000, '', 'pn-ac20'],
  ['Pneumatics', 'PN-PUN-8', 'Festo PUN-8 polyurethane tubing', '8 mm OD, blue', 'k', 'metre', 6000, 'Roll of 50 m: UGX 250,000', 'pn-pun-8'],
  ['Pneumatics', 'PN-QS-1/4-8', 'Festo QS-1/4-8 push-in fitting', 'Straight, 1/4" × 8 mm tube', 'k', 'piece', 25000, 'Pack of 10: UGX 220,000', 'pn-qs-1-4-8'],
  ['Pneumatics', 'PN-GRLA', 'Festo GRLA flow control valve', '1/4" × 8 mm', 'l', 'piece', 45000, '', 'pn-grla'],
  ['Electronics & prototyping', 'EC-RLY-5V', 'Relay module 5 V, 1 channel', 'Opto-isolated, 10 A contact', 'k', 'piece', 8000, '10+: UGX 6,500 each', 'ec-rly-5v-1ch'],
  ['Electronics & prototyping', 'EC-RES-600', 'Resistor kit, 600 pcs', '30 values, 1/4 W, 1 % metal film', 'k', 'kit', 35000, '', 'ec-res-kit'],
  ['Electronics & prototyping', 'PR-ESP32', 'Espressif ESP32-DevKitC', 'Wi-Fi + Bluetooth', 'k', 'piece', 55000, '5+: UGX 50,000 each', 'pr-esp32-dev'],
  ['Electronics & prototyping', 'PR-A000066', 'Arduino Uno Rev3 (genuine)', 'A000066 · ATmega328P', 'k', 'piece', 150000, '', 'pr-ard-uno'],
  ['Tools & consumables', 'TC-BOSCH-115', 'Bosch PRO cutting disc 115 mm', '115 × 1 × 22.23 mm, stainless and metal', 'k', 'piece', 7500, 'Box of 25: UGX 170,000', 'tc-ctd-115']
].map(function (r) {
  var brand = BRANDS.filter(function (b) { return r[2].indexOf(b) === 0; })[0] || '';
  return { cat: r[0], sku: r[1], name: r[2], spec: r[3], s: r[4], unit: r[5], price: r[6], bulk: r[7], img: r[8], brand: brand };
});

var fmt = function (n) { return 'UGX ' + Math.round(n).toLocaleString('en-US'); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var $ = function (id) { return document.getElementById(id); };
var CART = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17.5" cy="20" r="1.3"/></svg>';
var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

// ---------------- Order list ----------------
var order = {};
try { order = JSON.parse(localStorage.getItem('tis-order') || '{}'); } catch (e) { order = {}; }
// Keep only real part numbers with whole-number quantities (1 to 9999), whatever was saved on the device
(function () { var c = {}; if (order && typeof order === 'object') Object.keys(order).forEach(function (k) { var n = parseInt(order[k], 10); if (P.some(function (p) { return p.sku === k; }) && n > 0) c[k] = Math.min(n, 9999); }); order = c; })();
var save = function () { try { localStorage.setItem('tis-order', JSON.stringify(order)); } catch (e) {} };
var bySku = function (s) { return P.filter(function (p) { return p.sku === s; })[0]; };
function renderOrder() {
  var skus = Object.keys(order).filter(bySku), total = 0, count = 0;
  skus.forEach(function (s) { total += bySku(s).price * order[s]; count += order[s]; });
  if ($('order-count')) $('order-count').textContent = count;
  if (!$('order-lines')) return;
  $('order-lines').innerHTML = skus.length ? skus.map(function (s) {
    var p = bySku(s);
    return '<div class="line"><div><b>' + esc(p.name) + '</b><div class="note">' + fmt(p.price) + ' / ' + esc(p.unit) + '</div></div>' +
      '<input type="number" min="1" value="' + order[s] + '" data-qty="' + esc(s) + '" aria-label="Quantity of ' + esc(p.name) + '">' +
      '<button class="x" type="button" data-del="' + esc(s) + '" aria-label="Remove ' + esc(p.name) + '">✕</button></div>';
  }).join('') : '<p class="empty">Your list is empty. Add parts from the shop.</p>';
  $('order-total').textContent = fmt(total);
}
var drawer = $('drawer');
if (drawer && $('open-order')) {
  $('open-order').addEventListener('click', function () { renderOrder(); drawer.classList.add('open'); drawer.querySelector('.x').focus(); });
  drawer.addEventListener('click', function (e) {
    if (e.target.hasAttribute('data-close')) drawer.classList.remove('open');
    var d = e.target.closest('[data-del]'); if (d) { delete order[d.getAttribute('data-del')]; save(); renderOrder(); }
  });
  drawer.addEventListener('change', function (e) {
    var q = e.target.getAttribute('data-qty'); if (q) { order[q] = Math.min(9999, Math.max(1, parseInt(e.target.value, 10) || 1)); save(); renderOrder(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer.classList.remove('open'); });
  $('send-order').addEventListener('click', function () {
    var skus = Object.keys(order).filter(bySku); if (!skus.length) return;
    var lines = ['Hello TiS, please quote these parts:'].concat(skus.map(function (s) { var p = bySku(s); return '- ' + order[s] + ' × ' + p.name + ' (' + p.sku + ')'; }));
    var nm = $('o-name').value.trim(); if (nm) lines.push('Name: ' + nm);
    window.open(WA + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
}
renderOrder();

// ---------------- Shop (only on the Shop Parts page) ----------------
var prodEl = $('products');
if (!prodEl) return;
var state = { cat: '', stock: [], brands: [], q: '' };
var qEl = $('q');

function count(fn) { return P.filter(fn).length; }
function renderFilters() {
  $('f-cats').innerHTML = ['All parts'].concat(CATS).map(function (c) {
    var v = c === 'All parts' ? '' : c, n = v ? count(function (p) { return p.cat === v; }) : P.length;
    return '<li><button type="button" data-cat="' + esc(v) + '" aria-pressed="' + (state.cat === v) + '"><span>' + esc(c) + '</span><small>(' + n + ')</small></button></li>';
  }).join('');
  $('f-stock').innerHTML = ['k', 'l', 'i'].map(function (s) {
    return '<label><input type="checkbox" data-stock="' + s + '"' + (state.stock.indexOf(s) >= 0 ? ' checked' : '') + '> ' + SF[s] + ' <small>(' + count(function (p) { return p.s === s; }) + ')</small></label>';
  }).join('');
  $('f-brands').innerHTML = BRANDS.map(function (b) {
    return '<label><input type="checkbox" data-brand="' + esc(b) + '"' + (state.brands.indexOf(b) >= 0 ? ' checked' : '') + '> ' + esc(b) + '</label>';
  }).join('');
  [].forEach.call(document.querySelectorAll('[data-pick-cat]'), function (a) { a.setAttribute('aria-current', a.getAttribute('data-pick-cat') === state.cat ? 'true' : 'false'); });
}
function renderProducts() {
  var q = state.q.toLowerCase();
  var list = P.filter(function (p) {
    return (!state.cat || p.cat === state.cat) &&
      (!state.stock.length || state.stock.indexOf(p.s) >= 0) &&
      (!state.brands.length || state.brands.indexOf(p.brand) >= 0) &&
      (!q || (p.name + ' ' + p.spec + ' ' + p.sku + ' ' + p.cat + ' ' + p.brand).toLowerCase().indexOf(q) >= 0);
  });
  var so = $('sort') ? $('sort').value : 'rel', rank = { k: 0, l: 1, i: 2 };
  if (so === 'pa') list.sort(function (a, b) { return a.price - b.price; });
  if (so === 'pd') list.sort(function (a, b) { return b.price - a.price; });
  if (so === 'az') list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  if (so === 'stock') list.sort(function (a, b) { return rank[a.s] - rank[b.s]; });
  $('result-count').textContent = list.length ? 'Showing 1–' + list.length + ' of ' + list.length + (list.length === 1 ? ' part' : ' parts') + (state.cat ? ' in ' + state.cat : '') : 'No parts found';
  [].forEach.call(document.querySelectorAll('[data-q]'), function (b) { b.setAttribute('aria-pressed', state.q && b.getAttribute('data-q').toLowerCase() === state.q.toLowerCase() ? 'true' : 'false'); });
  prodEl.innerHTML = list.length ? list.map(function (p) {
    return '<article class="prod"><div class="ph"><img src="assets/products/shop/' + esc(p.img) + '.jpg" alt="' + esc(p.name) + '" width="800" height="800" loading="lazy"></div><div class="body">' +
      '<span class="brand">' + esc(p.brand ? (p.brand === 'Schneider' ? 'Schneider Electric' : p.brand) : 'Standard part') + '</span>' +
      '<h3 title="' + esc(p.spec) + '">' + esc(p.name) + '</h3>' +
      '<span class="stock ' + esc(p.s) + '">' + (p.s === 'k' ? CHECK : '') + S[p.s] + '</span>' +
      '<div class="price">' + fmt(p.price) + (p.unit !== 'piece' ? ' <small>/ ' + esc(p.unit) + '</small>' : '') + '</div>' +
      '<div class="add"><button type="button" class="btn-cart" data-add="' + esc(p.sku) + '">' + CART + '<span>Add to Cart</span></button>' +
      '<label class="qty"><span>Qty</span><input id="qty-' + esc(p.sku) + '" type="number" min="1" value="1" aria-label="Quantity of ' + esc(p.name) + '"></label></div></div></article>';
  }).join('') : '<div class="empty">No parts match. Try another word, or <a href="' + WA + encodeURIComponent('Hello TiS, I am looking for this part: ') + '" target="_blank" rel="noopener">request the part on WhatsApp</a>.</div>';
}
function render() { renderFilters(); renderProducts(); }
function toShop() { var s = $('shop'); if (s && s.getBoundingClientRect().top > 200) s.scrollIntoView({ behavior: 'smooth' }); }

document.addEventListener('click', function (e) {
  var c = e.target.closest('[data-cat]');
  if (c) { state.cat = c.getAttribute('data-cat'); state.q = ''; if (qEl) qEl.value = ''; render(); return; }
  var pc = e.target.closest('[data-pick-cat]');
  if (pc) { e.preventDefault(); state.cat = pc.getAttribute('data-pick-cat'); state.q = ''; if (qEl) qEl.value = ''; render(); var d = pc.closest('details'); if (d) d.open = false; toShop(); return; }
  var pq = e.target.closest('[data-q]');
  if (pq && qEl) { qEl.value = pq.getAttribute('data-q'); state.q = qEl.value; state.cat = ''; renderFilters(); renderProducts(); return; }
  var b = e.target.closest('[data-add]');
  if (b) {
    var s = b.getAttribute('data-add'), qty = Math.max(1, parseInt($('qty-' + s).value, 10) || 1);
    order[s] = Math.min(9999, (order[s] || 0) + qty); save(); renderOrder();
    var lbl = b.querySelector('span'); lbl.textContent = 'Added ✓'; setTimeout(function () { lbl.textContent = 'Add to Cart'; }, 1200);
  }
});
document.addEventListener('change', function (e) {
  var t = e.target, s = t.getAttribute('data-stock'), br = t.getAttribute('data-brand');
  if (s) { state.stock = t.checked ? state.stock.concat(s) : state.stock.filter(function (x) { return x !== s; }); renderProducts(); }
  if (t.id === 'sort') renderProducts();
  if (br) { state.brands = t.checked ? state.brands.concat(br) : state.brands.filter(function (x) { return x !== br; }); renderProducts(); }
});
if (qEl) {
  qEl.addEventListener('input', function () { state.q = qEl.value.trim(); if (state.q && state.cat) { state.cat = ''; renderFilters(); } renderProducts(); });
  qEl.form.addEventListener('submit', function (e) { e.preventDefault(); state.q = qEl.value.trim(); renderProducts(); toShop(); });
}
$('f-clear').addEventListener('click', function () { state = { cat: '', stock: [], brands: [], q: '' }; if (qEl) qEl.value = ''; render(); });
// Close the Categories menu when clicking elsewhere
document.addEventListener('click', function (e) { var d = document.querySelector('.cat-menu[open]'); if (d && !d.contains(e.target)) d.open = false; });
// Links from the other TiS pages: industrial-parts-kampala.html#cat=Pneumatics
var hm = /^#cat=(.+)$/.exec(location.hash);
if (hm) { var hc = decodeURIComponent(hm[1]); if (CATS.indexOf(hc) >= 0) { state.cat = hc; setTimeout(function () { $('shop').scrollIntoView(); }, 0); } }
// Phones: start with the filter panel folded
if (window.innerWidth < 980 && $('filters')) $('filters').open = false;
render();
})();
