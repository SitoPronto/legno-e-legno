/* Falegnameria Legno & Legno: nessun cookie, nessun tracciamento */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var fermo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- orari (scheda Google, ottobre 2026) ---------- */
  var GIORNI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
  var M = [480, 750], P = [840, 1110], ORARI = [[], [M, P], [M, P], [M, P], [M, P], [M, P], [M]];
  var FESTE = ['1-1', '1-6', '4-25', '5-1', '6-2', '8-15', '10-4', '11-1', '12-8', '12-25', '12-26'];
  function roma() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { y: p.year, m: p.month, d: p.day, t: (p.hour % 24) * 60 + p.minute, g: new Date(Date.UTC(p.year, p.month - 1, p.day)).getUTCDay() };
  }
  function pasquetta(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    var x = new Date(Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 2)); return (x.getUTCMonth() + 1) + '-' + x.getUTCDate();
  }
  function festa(y, m, d) { return FESTE.indexOf(m + '-' + d) >= 0 || pasquetta(y) === m + '-' + d; }
  function hm(t) { return Math.floor(t / 60) + ':' + ('0' + t % 60).slice(-2); }
  function stato() {
    var n = roma(), i, k, o = ORARI[n.g];
    if (festa(n.y, n.m, n.d)) return ['holiday', 'Oggi è festivo: meglio chiamare prima', n.g];
    for (i = 0; i < o.length; i++) if (n.t >= o[i][0] && n.t < o[i][1]) return ['open', 'Aperto ora · chiude alle ' + hm(o[i][1]), n.g];
    for (i = 0; i < o.length; i++) if (o[i][0] > n.t) return ['closed', 'Chiuso ora · riapre oggi alle ' + hm(o[i][0]), n.g];
    for (k = 1; k < 10; k++) {
      var x = new Date(Date.UTC(n.y, n.m - 1, n.d + k)), g = x.getUTCDay();
      if (ORARI[g].length && !festa(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()))
        return ['closed', 'Chiuso ora · riapre ' + (k === 1 ? 'domani' : GIORNI[g]) + ' alle ' + hm(ORARI[g][0][0]), n.g];
    }
    return ['closed', 'Chiuso ora', n.g];
  }
  function aggiorna() {
    var s = stato();
    $$('[data-stato]').forEach(function (el) { el.setAttribute('data-state', s[0]); $('span', el).textContent = s[1]; });
    $$('tr[data-g]').forEach(function (r) { r.classList.toggle('oggi', +r.getAttribute('data-g') === s[2]); });
  }
  try { aggiorna(); setInterval(aggiorna, 60000); $('[data-anno]').textContent = roma().y; } catch (e) { /* resta l'orario scritto */ }

  /* ---------- menu ---------- */
  var apri = $('.apri'), nav = $('#menu'), tendine = $$('.menu button');
  function menu(on) { nav.classList.toggle('aperto', on); apri.setAttribute('aria-expanded', on); apri.setAttribute('aria-label', on ? 'Chiudi il menu' : 'Apri il menu'); }
  apri.addEventListener('click', function () { menu(!nav.classList.contains('aperto')); });
  tendine.forEach(function (b) {
    b.addEventListener('click', function () { var on = b.getAttribute('aria-expanded') !== 'true'; tendine.forEach(function (x) { x.setAttribute('aria-expanded', x === b && on); }); });
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('aperto')) { menu(false); apri.focus(); }
    else if (nav.contains(document.activeElement)) { nav.classList.add('chiuso'); }
  });
  nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) nav.classList.remove('chiuso'); });
  nav.addEventListener('mouseenter', function () { nav.classList.remove('chiuso'); });

  /* ---------- giostre: apertura e nastri di foto ---------- */
  $$('.giostra').forEach(function (g) {
    var pista = $('.pista', g), n = pista.children.length, va = g.hasAttribute('data-auto') && !fermo, sopra = false, visibile = true;
    var passo = function () { return n > 1 ? pista.children[1].offsetLeft - pista.children[0].offsetLeft : pista.clientWidth; };
    var vai = function (d) {
      var p = passo(), max = pista.scrollWidth - pista.clientWidth, x = Math.round(pista.scrollLeft / p + d) * p;
      if (d > 0 && pista.scrollLeft >= max - 4) x = 0; else if (d < 0 && pista.scrollLeft <= 4) x = max;
      pista.scrollTo({ left: Math.max(0, Math.min(x, max)), behavior: fermo ? 'auto' : 'smooth' });
    };
    $$('[data-v]', g).forEach(function (b) { b.addEventListener('click', function () { va = false; vai(+b.getAttribute('data-v')); }); });
    if (!va) return;
    pista.addEventListener('touchstart', function () { va = false; }, { passive: true });
    g.addEventListener('mouseenter', function () { sopra = true; }); g.addEventListener('mouseleave', function () { sopra = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visibile = e[0].isIntersecting; }).observe(g);
    setInterval(function () { if (va && !sopra && visibile && !document.hidden && !g.contains(document.activeElement)) vai(1); }, 6000);
    window.addEventListener('resize', function () { pista.scrollTo({ left: Math.round(pista.scrollLeft / passo()) * passo(), behavior: 'auto' }); });
  });

  /* ---------- prima e dopo ---------- */
  $$('.confronto').forEach(function (c) {
    var i = $('input', c), f = function () { c.style.setProperty('--p', i.value + '%'); };
    i.addEventListener('input', f); f();
  });

  /* ---------- foto ingrandite ---------- */
  var luce = $('.luce'), foto = $$('[data-grande]'), qui = 0;
  function mostraFoto(k) {
    qui = (k + foto.length) % foto.length; var b = foto[qui], im = $('img', luce);
    im.src = b.getAttribute('data-grande'); im.width = b.getAttribute('data-w'); im.height = b.getAttribute('data-h'); im.alt = $('img', b).alt; $('figcaption', luce).textContent = $('span', b).textContent;
  }
  if (luce.showModal) {
    foto.forEach(function (b, k) { b.addEventListener('click', function () { mostraFoto(k); luce.showModal(); }); });
    $('.x', luce).addEventListener('click', function () { luce.close(); });
    $('.p', luce).addEventListener('click', function () { mostraFoto(qui - 1); });
    $('.n', luce).addEventListener('click', function () { mostraFoto(qui + 1); });
    luce.addEventListener('click', function (e) { if (e.target === luce || e.target.tagName === 'FIGURE') luce.close(); });
    luce.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') mostraFoto(qui - 1); if (e.key === 'ArrowRight') mostraFoto(qui + 1); });
  }
})();
