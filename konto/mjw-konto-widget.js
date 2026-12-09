/* MJW Konta – przycisk „Zapisz wynik” i odznaka konta w narzędziu (prototyp, beta)
   Wstawiany w <head> narzędzia PRZED jego skryptami:
   <script src="../konto/mjw-konto-widget.js" data-tool="marza" data-keys="mjw-kalkulator-marzy" data-out=".card.res"></script>
   data-keys: klucze localStorage, w których narzędzie samo trzyma swój stan (to jest „dane wejściowe” wyniku)
   data-out:  element z widocznym wynikiem (jego tekst trafia do „danych wyjściowych”) */
(function () {
  'use strict';
  var me = document.currentScript, TOOL = me.getAttribute('data-tool'), KEYS = (me.getAttribute('data-keys') || '').split(',').filter(Boolean), OUT = me.getAttribute('data-out');
  var K = window.MJWK, U = window.MJWUI;
  if (!K || !U || !TOOL) return;
  K.load();
  var EDIT = 'mjw-konto-edycja-' + TOOL, editing = null;

  /* 1. Otwieranie zapisanego wyniku: zanim narzędzie się uruchomi, podstawiamy jego zapisany stan */
  try {
    var o = JSON.parse(localStorage.getItem(K.OPEN_KEY));
    if (o && o.toolId === TOOL && Date.now() - o.at < 5 * 60e3) {
      localStorage.removeItem(K.OPEN_KEY);
      var r = K.myResult(o.id);   /* sprawdza, czy wynik należy do zalogowanego użytkownika */
      Object.keys(r.input || {}).forEach(function (k) { if (KEYS.indexOf(k) >= 0) localStorage.setItem(k, JSON.stringify(r.input[k])); });
      sessionStorage.setItem(EDIT, r.id);
    }
  } catch (e) { /* brak dostępu albo brak wyniku: narzędzie startuje normalnie */ }
  try { editing = sessionStorage.getItem(EDIT); if (editing) { var chk = K.myResult(editing); if (!chk) editing = null; } } catch (e) { editing = null; try { sessionStorage.removeItem(EDIT); } catch (x) {} }

  function snapshot() {
    var input = {};
    KEYS.forEach(function (k) { try { var v = JSON.parse(localStorage.getItem(k)); if (v != null) input[k] = v; } catch (e) {} });
    var el = OUT && document.querySelector(OUT), text = el ? (el.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 400) : '';
    return { toolId: TOOL, input: input, output: { text: text } };
  }

  var CSS = '.mjwk-chip{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 10px;border-radius:10px;text-decoration:none;color:var(--ink);font:700 14px var(--txt,system-ui);border:2px solid transparent;margin-left:auto}' +
    '.mjwk-chip:hover{border-color:var(--or)}.mjwk-chip + .mjwback{margin-left:0!important}' +
    '@media(max-width:700px){.mjwk-chip .mjwk-nm,.mjwk-chip .mjb span{display:none}.mjwk-chip .mjb{padding:2px 5px}}' +
    '.mjwk-bar{position:fixed;right:16px;bottom:16px;z-index:40;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100vw - 32px);padding:8px;border-radius:16px;background:var(--card);border:1px solid var(--line);box-shadow:0 12px 32px -12px rgb(0 0 0/.35)}' +
    '.mjwk-bar .mjwk-t{font:700 13.5px var(--txt,system-ui);padding:0 6px;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.mjwk-b{min-height:44px;padding:0 16px;border-radius:10px;border:2px solid var(--or);background:var(--card);color:var(--ink);font:700 15px var(--txt,system-ui);cursor:pointer;display:inline-flex;align-items:center;gap:7px;text-decoration:none}' +
    '.mjwk-b:hover{background:var(--orTint)}.mjwk-b.pri{background:var(--or);color:var(--orInk,#1A1206)}.mjwk-b svg{width:18px;height:18px}' +
    '.mjwk-x{all:unset;cursor:pointer;width:36px;height:36px;display:grid;place-items:center;border-radius:50%;font-size:20px}.mjwk-x:focus-visible,.mjwk-b:focus-visible{outline:3px solid var(--or)}' +
    '.mjwk-m{position:fixed;inset:0;z-index:70;background:rgb(0 0 0/.45);display:grid;place-items:center;padding:16px}' +
    '.mjwk-m .box{background:var(--card);color:var(--ink);border-radius:20px;padding:clamp(18px,3vw,28px);width:min(520px,100%);box-shadow:0 20px 60px -20px rgb(0 0 0/.5);font:16px/1.5 var(--txt,system-ui)}' +
    '.mjwk-m h2{font:400 28px/1.1 var(--disp,Impact);letter-spacing:.02em;margin:0 0 10px}.mjwk-m p{margin:0 0 12px}' +
    '.mjwk-m input{width:100%;font:16px var(--txt,system-ui);min-height:44px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:inherit;margin:4px 0 12px}' +
    '.mjwk-m .acts{display:flex;flex-wrap:wrap;gap:8px}.mjwk-m .err{color:var(--warn,#B42318);font-weight:700;font-size:14px}' +
    '.mjwk-toast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:80;background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:12px;font:700 15px var(--txt,system-ui);max-width:min(92vw,520px)}' +
    (KEYS.length ? 'body{padding-bottom:84px}' : '') + '@media print{.mjwk-bar,.mjwk-chip{display:none}body{padding-bottom:0}}';

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; }
  function toast(msg) { var t = el('<div class="mjwk-toast" role="status"></div>'); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4200); }
  function modal(html, bind) {
    var m = el('<div class="mjwk-m"><div class="box" role="dialog" aria-modal="true">' + html + '</div></div>');
    function close() { m.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) close(); });
    document.addEventListener('keydown', esc);
    document.body.appendChild(m); var f = m.querySelector('input,button'); if (f) f.focus();
    if (bind) bind(m.querySelector('.box'), close);
  }

  function chip() {
    var u = K.currentUser(), a = K.access(u, TOOL), top = document.querySelector('.mjwtop'), back = top && top.querySelector('.mjwback');
    if (!top) return;
    var old = top.querySelector('.mjwk-chip'); if (old) old.remove();
    var lvl = a.level === 'PRO' ? U.badge(a.sources.some(function (s) { return s.type === 'TRIAL'; }) ? 'TRIAL_ACTIVE' : a.sources.some(function (s) { return s.type === 'ADMIN_GRANT'; }) ? 'ADMIN_GRANT' : 'PRO') : U.badge('BASIC');
    var c = el('<a class="mjwk-chip" href="../konto/' + (u ? '#pulpit' : '#logowanie') + '" title="' + (u ? 'Przejdź do pulpitu' : 'Zaloguj się') + '">' + lvl + (u ? U.avatar(u, 30) : '') + '<span class="mjwk-nm">' + (u ? U.esc(u.name) : 'Zaloguj') + '</span>' + (u ? '' : U.icon('out')) + '</a>');
    var lastIc = c.querySelector(':scope > svg.ic'); if (lastIc) lastIc.style.cssText = 'width:20px;height:20px';
    top.insertBefore(c, back || null);
  }

  function bar() {
    var old = document.querySelector('.mjwk-bar'); if (old) old.remove();
    var b;
    if (editing) {
      var r; try { r = K.myResult(editing); } catch (e) { editing = null; sessionStorage.removeItem(EDIT); return bar(); }
      b = el('<div class="mjwk-bar" role="region" aria-label="Edycja zapisanego wyniku"><a class="mjwk-b" data-a="back" href="../konto/#efekty">← Wróć</a><span class="mjwk-t" title="' + U.esc(r.name) + '">Edytujesz: ' + U.esc(r.name) + '</span><button class="mjwk-b pri" data-a="upd">' + U.icon('save') + 'Zapisz zmiany</button><button class="mjwk-b" data-a="new">Zapisz jako nowy</button><button class="mjwk-x" data-a="stop" aria-label="Zakończ edycję">×</button></div>');
    } else {
      b = el('<div class="mjwk-bar" role="region" aria-label="Zapisywanie wyniku"><button class="mjwk-b pri" data-a="new">' + U.icon('save') + 'Zapisz wynik</button></div>');
    }
    b.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'new') save();
      if (a.dataset.a === 'upd') update();
      if (a.dataset.a === 'back') { try { localStorage.setItem('mjw-konto-efekty-tool', TOOL); } catch (x) {} sessionStorage.removeItem(EDIT); return; }
      if (a.dataset.a === 'stop') { editing = null; sessionStorage.removeItem(EDIT); bar(); }
    });
    document.body.appendChild(b);
  }

  function save() {
    var u = K.currentUser(), snap = snapshot();
    if (!u) {
      modal('<h2>Zapisz wynik na koncie</h2><p>Załóż bezpłatne konto BASIC, aby zapisywać swoje wyniki, wracać do nich i edytować je w dowolnym momencie.</p><p style="font-size:14px;opacity:.75">Twój obecny wynik zapiszemy od razu po założeniu konta.</p><div class="acts"><button class="mjwk-b pri" data-go="rejestracja">ZAŁÓŻ BEZPŁATNE KONTO</button><button class="mjwk-b" data-go="logowanie">Mam konto</button><button class="mjwk-b" data-close>Nie teraz</button></div>', function (box) {
        box.querySelectorAll('[data-go]').forEach(function (x) { x.onclick = function () { K.setPending(snap); location.href = '../konto/#' + x.dataset.go; }; });
      });
      return;
    }
    var def = K.tool(TOOL).name + ' – ' + new Date(K.now()).toLocaleDateString('pl-PL');
    modal('<h2>Zapisz wynik</h2><label for="mjwk-n" style="font-weight:700">Nazwa wyniku</label><input id="mjwk-n" maxlength="120" value="' + U.esc(def) + '"><p class="err" id="mjwk-e"></p><div class="acts"><button class="mjwk-b pri" id="mjwk-ok">' + U.icon('save') + 'Zapisz</button><button class="mjwk-b" data-close>Anuluj</button></div>', function (box, close) {
      var inp = box.querySelector('#mjwk-n'); inp.select();
      function go() {
        var btn = box.querySelector('#mjwk-ok'); if (btn.disabled) return; btn.disabled = true;
        try { snap.name = inp.value; var r = K.saveResult(snap); editing = r.id; sessionStorage.setItem(EDIT, r.id); close(); bar(); toast('Zapisano: „' + r.name + '”. Znajdziesz go w Moich wynikach.'); }
        catch (e) { box.querySelector('#mjwk-e').textContent = e.message; btn.disabled = false; }
      }
      box.querySelector('#mjwk-ok').onclick = go; inp.onkeydown = function (e) { if (e.key === 'Enter') go(); };
    });
  }
  function update() {
    var snap = snapshot();
    try { var r = K.updateResult(editing, { input: snap.input, output: snap.output }); toast('Zapisano zmiany w „' + r.name + '”.'); }
    catch (e) { modal('<h2>Nie można nadpisać</h2><p>' + U.esc(e.message) + '</p><div class="acts"><button class="mjwk-b pri" id="mjwk-new">Zapisz jako nowy</button><button class="mjwk-b" data-close>Anuluj</button></div>', function (box, close) { box.querySelector('#mjwk-new').onclick = function () { close(); save(); }; }); }
  }

  function init() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    U.injectCSS(); chip(); if (KEYS.length) bar();
    var top = document.querySelector('.mjwtop'); if (top) U.favBar(top, { prefix: '..', current: TOOL });
    function used() { K.trackUse(TOOL); document.removeEventListener('input', used, true); document.removeEventListener('change', used, true); }
    document.addEventListener('input', used, true); document.addEventListener('change', used, true);
    K.onChange(function () { chip(); if (top) U.favBar(top, { prefix: '..', current: TOOL }); if (KEYS.length && !document.querySelector('.mjwk-m')) bar(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
