(function () {
var WA = 'https://wa.me/256701475685?text=';
document.getElementById('yr').textContent = new Date().getFullYear();

// Phone menu
var menuBtn = document.querySelector('.menu-btn'), nav = document.getElementById('site-nav');
menuBtn.addEventListener('click', function () {
  var open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});


// Phones: slide the EL-SYS bar away while scrolling down, bring it back when scrolling up (CSS limits this to narrow screens).
var lastY = window.scrollY;
window.addEventListener('scroll', function () {
  var y = window.scrollY;
  if (Math.abs(y - lastY) < 8) return;
  document.body.classList.toggle('head-up', y > lastY && y > 120 && !document.getElementById('site-nav').classList.contains('open'));
  lastY = y;
}, { passive: true });

// Highlight the TiS tab for the section on screen
var tabs = [].slice.call(document.querySelectorAll('.subnav nav a[href^="#"]'));   // in-page tabs only; the others open TiS pages
var secs = tabs.map(function (a) { return document.querySelector(a.getAttribute('href')); });
function onScroll() {
  var y = window.scrollY + 200, cur = 0;
  secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i; });
  tabs.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
}
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Catalogue, shop and order list: see assets/js/shop.js

// ---------------- Forms → WhatsApp ----------------
var pills = document.getElementById('proc-pills');
// "Get a 3D printing quote" pre-selects 3D printing in the quote form
document.querySelectorAll('[data-proc]').forEach(function (a) {
  a.addEventListener('click', function () {
    var want = a.getAttribute('data-proc');
    [].forEach.call(pills.children, function (x) { x.setAttribute('aria-pressed', x.textContent === want); });
    document.getElementById('m-mat').value = '3D print (PLA / PETG)';
  });
});
pills.addEventListener('click', function (e) {
  var b = e.target.closest('.pill'); if (!b) return;
  [].forEach.call(pills.children, function (x) { x.setAttribute('aria-pressed', x === b); });
});
document.getElementById('make-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var f = e.target, note = document.getElementById('make-note');
  var part = f.part.value.trim(), name = f.name.value.trim();
  if (!part || !name) { note.textContent = 'Please describe the part and add your name.'; note.style.color = '#B42318'; return; }
  var proc = pills.querySelector('[aria-pressed="true"]').textContent;
  var lines = ['Hello TiS, I need a part made.', 'Part: ' + part, 'Process: ' + proc, 'Quantity: ' + f.qty.value, 'Material: ' + f.mat.value,
    f.date.value ? 'Needed by: ' + f.date.value : '', 'Files I have: ' + f.files.value, f.notes.value.trim() ? 'Notes: ' + f.notes.value.trim() : '',
    'Name: ' + name + (f.org.value.trim() ? ' (' + f.org.value.trim() + ')' : ''), '(I will attach my files in this chat.)'].filter(Boolean);
  window.open(WA + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
});
document.getElementById('design-form').addEventListener('submit', function (e) {
  e.preventDefault();
  var what = document.getElementById('d-what').value.trim(), name = document.getElementById('d-name').value.trim(), note = document.getElementById('design-note');
  if (!what || !name) { note.textContent = 'Please describe the job and add your name.'; note.style.color = '#B42318'; return; }
  var org = document.getElementById('d-org').value.trim();
  var lines = ['Hello TiS, I need a part designed.', 'Type: ' + document.getElementById('d-type').value, 'Package: ' + document.getElementById('d-plan').value,
    'Job: ' + what, 'Name: ' + name + (org ? ' (' + org + ')' : ''), '(I will send photos or sketches in this chat.)'];
  window.open(WA + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
});

})();

// Hide the floating WhatsApp button while the hero is on screen (the hero stays white and blue only, as on the homepage).
(function () {
  var fb = document.querySelector('.wa-float'), hero = document.querySelector('.hero');
  if (!fb || !hero) return;
  function upd() { fb.classList.toggle('away', hero.getBoundingClientRect().bottom > window.innerHeight * 0.35); }
  window.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', upd);
  upd();
})();

// Categories menu in the TiS bar: close it when clicking elsewhere
document.addEventListener('click', function (e) { var d = document.querySelector('.cat-menu[open]'); if (d && !d.contains(e.target)) d.open = false; });
