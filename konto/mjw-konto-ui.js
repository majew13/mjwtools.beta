/* MJW Konta – odznaki, ikony i drobne elementy interfejsu (wspólne dla /konto/ i narzędzi) */
(function (global) {
  'use strict';
  /* Ikony liniowe w stylu piktogramów MJW: obrys 2px, zaokrąglone końce */
  var P = {
    guest: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/><path d="M3 3l18 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    plus: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/>',
    pro: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    business: '<path d="M3 21h18M5 21V5l7-3v19M12 9h7v12"/><path d="M8 8h1M8 12h1M8 16h1M15 13h1M15 17h1"/>',
    member: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.6 3.5 2.6 3.5 6"/>',
    admin: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/>',
    owner: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/><path d="M5 19h14"/>',
    trial: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    grant: '<path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    doc: '<path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 13h6M9 17h6"/>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  function icon(name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.tool) + '</svg>'; }

  /* Kolory ze specyfikacji (pkt 29). Tekst zawsze w kolorze tekstu strony, kolor niesie ramka, tło i ikona. */
  var BADGE = {
    GUEST: { c: '#9CA3AF', i: 'guest', t: 'GUEST' },
    BASIC: { c: '#808080', i: 'user', t: 'BASIC' },
    PLUS: { c: '#2563EB', i: 'plus', t: 'PLUS' },
    PRO: { c: '#9333EA', i: 'pro', t: 'PRO' },
    BUSINESS: { c: '#D97706', i: 'business', t: 'BUSINESS' },
    'BUSINESS ADMIN': { c: '#D97706', i: 'business', t: 'BUSINESS ADMIN' },
    'BUSINESS MEMBER': { c: '#D97706', i: 'member', t: 'BUSINESS MEMBER' },
    ADMIN: { c: '#DC2626', i: 'admin', t: 'ADMIN' },
    OWNER: { c: '#991B1B', i: 'owner', t: 'OWNER' },
    /* statusy narzędzi i dostępu */
    NEW: { c: '#FCBA63', i: 'spark', t: 'NEW' },
    COMING_SOON: { c: '#808080', i: 'cal', t: 'COMING SOON' },
    IN_DEVELOPMENT: { c: '#808080', i: 'tool', t: 'IN DEVELOPMENT' },
    PLANNED: { c: '#9CA3AF', i: 'doc', t: 'PLANNED' },
    AVAILABLE: { c: '#808080', i: 'check', t: 'AVAILABLE' },
    FREE_TRIAL: { c: '#9333EA', i: 'trial', t: 'FREE TRIAL' },
    TRIAL_ACTIVE: { c: '#9333EA', i: 'trial', t: 'TRIAL ACTIVE' },
    LICENSED: { c: '#2563EB', i: 'key', t: 'LICENSED' },
    INCLUDED: { c: '#9333EA', i: 'check', t: 'INCLUDED' },
    ADMIN_GRANT: { c: '#DC2626', i: 'grant', t: 'ADMIN GRANT' },
    PRO_LOCKED: { c: '#9CA3AF', i: 'lock', t: 'PRO LOCKED' },
    BETA: { c: '#FCBA63', i: 'flask', t: 'DEMO' }
  };
  function badge(key, opts) {
    var b = BADGE[key] || { c: '#808080', i: 'tool', t: key };
    opts = opts || {};
    return '<span class="mjb' + (opts.big ? ' big' : '') + '" style="--bc:' + b.c + '" title="' + (opts.title || b.t) + '">' + icon(b.i) + '<span>' + (opts.text || b.t) + '</span></span>';
  }
  /* Odznaki konta: abonament + rola (np. PRO + ADMIN) */
  function accountBadges(u, opts) {
    if (!u) return badge('GUEST', opts);
    var out = [], K = global.MJWK, e = K && K.effectivePlan ? K.effectivePlan(u) : { label: u.plan, source: 'PAID' };
    out.push(badge(e.label, Object.assign({}, opts, e.source === 'GRANT' ? { title: e.label + ' przyznany przez administratora' } : {})));
    if (u.platformRole === 'ADMIN') out.push(badge('ADMIN', opts));
    if (u.platformRole === 'OWNER') out.push(badge('OWNER', opts));
    return out.join('');
  }
  var CSS = '.mjb{display:inline-flex;align-items:center;gap:5px;min-height:24px;padding:2px 9px 2px 7px;border-radius:999px;border:1.5px solid var(--bc);background:color-mix(in srgb,var(--bc) 13%,transparent);color:var(--ink,#111);font:700 11.5px/1 var(--txt,system-ui),sans-serif;letter-spacing:.05em;white-space:nowrap;vertical-align:middle}' +
    '.mjb .ic{width:14px;height:14px;flex:none;color:var(--bc)}' +
    ':root[data-theme=dark] .mjb .ic{color:color-mix(in srgb,var(--bc) 70%,#fff)}' +
    '.mjb.big{min-height:32px;padding:4px 13px 4px 10px;font-size:13px}.mjb.big .ic{width:18px;height:18px}' +
    '.mjbs{display:inline-flex;flex-wrap:wrap;gap:5px;align-items:center}';
  function injectCSS() { if (document.getElementById('mjb-css')) return; var s = document.createElement('style'); s.id = 'mjb-css'; s.textContent = CSS; document.head.appendChild(s); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmtDate(ms, time) { if (ms == null) return 'bezterminowo'; var dt = new Date(ms); return dt.toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit', year: 'numeric' }) + (time ? ' ' + dt.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }) : ''); }

  /* ---------- awatar ---------- */
  function initials(user) { var p = user && user.profile || {}, src = [p.firstName, p.lastName].filter(Boolean).join(' ') || (user && user.name) || '?'; return src.split(/\s+/).map(function (w) { return w.charAt(0); }).join('').slice(0, 2).toUpperCase(); }
  function avatar(user, size) {
    size = size || 40;
    if (user && user.avatar) return '<img class="mjav" src="' + esc(user.avatar) + '" alt="" width="' + size + '" height="' + size + '" style="width:' + size + 'px;height:' + size + 'px">';
    return '<span class="mjav" aria-hidden="true" style="width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * .38) + 'px">' + esc(initials(user)) + '</span>';
  }
  /* ---------- pasek ulubionych (ten sam wygląd co na stronie głównej) ---------- */
  var FAVCSS = '.favbar{background:var(--card);border-bottom:1px solid var(--line);padding:10px max(4vw,16px);display:flex;align-items:center;gap:14px}.favbar[hidden]{display:none}' +
    '.favbar .lbl{flex:none;display:flex;align-items:center;gap:6px;font:700 14px var(--txt);color:var(--mute)}.favbar .lbl svg{width:16px;height:16px;fill:currentColor}' +
    '.favlist{display:flex;gap:8px;overflow-x:auto;scrollbar-width:thin;padding:2px;margin:-2px}' +
    '.favit{flex:none;width:96px;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:7px 6px;border-radius:12px;border:2px solid var(--or);background:var(--card);color:var(--ink);text-decoration:none;font:700 12px/1.2 var(--txt);text-align:center}' +
    '.favit:hover{background:var(--orTint)}.favit[aria-current=page]{background:var(--orTint)}.favit .mi{width:30px;height:30px;border-radius:8px;background:#fff;border:1px solid #DCDDD8;display:grid;place-items:center;flex:none}.favit .mi svg{width:23px;height:23px;overflow:visible}' +
    '.favit .nm{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:100%}' +
    '@media(max-width:600px){.favbar .lbl{display:none}.favit{width:76px;min-height:64px;font-size:11px}}' +
'.mjavw{position:relative;display:inline-flex;flex:none}' +
    '.mjpi{position:absolute;right:-5px;bottom:-4px;width:19px;height:19px;border-radius:50%;background:var(--card,#fff);border:1.5px solid var(--bc);display:grid;place-items:center;box-shadow:0 1px 3px rgb(0 0 0/.18)}' +
    '.mjpi svg{width:11px;height:11px;color:var(--bc)}:root[data-theme=dark] .mjpi svg{color:color-mix(in srgb,var(--bc) 70%,#fff)}' +
    '.mjav.mjav-g{background:var(--bg,#F4F4F1);color:var(--mute,#5D635F);border:1.5px solid var(--line,#DCDDD8)}.mjav.mjav-g svg{width:58%;height:58%}' +
    '.mjpc{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0 12px 0 6px;border-radius:999px;border:2px solid var(--or);background:var(--card);color:var(--ink);text-decoration:none;font:700 15px var(--txt,system-ui);white-space:nowrap;flex:none}' +
    '.mjpc:hover{background:var(--orTint)}.mjpc .mjpn{max-width:180px;overflow:hidden;text-overflow:ellipsis}' +
    '@media(max-width:700px){.mjpc .mjpn{display:none}.mjpc{padding:0 8px 0 6px;gap:0}}' +
    '.mjav{display:inline-grid;place-items:center;flex:none;border-radius:50%;background:var(--or);color:var(--orInk,#1A1206);font-family:var(--disp,Impact);letter-spacing:.02em;object-fit:cover;border:2px solid var(--card)}';
  function favBar(after, opts) {
    opts = opts || {};
    var K = global.MJWK, icons = global.MJW_TOOL_ICONS || {};
    if (!K || !after) return;
    if (!document.getElementById('mjfav-css')) { var s = document.createElement('style'); s.id = 'mjfav-css'; s.textContent = FAVCSS; document.head.appendChild(s); }
    var bar = document.getElementById('mjfavbar');
    if (!bar) { bar = document.createElement('div'); bar.id = 'mjfavbar'; bar.className = 'favbar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Ulubione narzędzia'); after.insertAdjacentElement('afterend', bar); }
    var ids = K.favTools().filter(function (id) { var t = K.tool(id); return t && t.url && K.isPublished(t); });
    bar.hidden = !ids.length;
    bar.innerHTML = '<span class="lbl"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.6-4.6-9.3-9.4C1.6 7.6 3.7 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.3 0 5.4 3.1 4.3 6.4-1.7 4.8-9.3 9.4-9.3 9.4z"/></svg><span>Ulubione</span></span><div class="favlist">' +
      ids.map(function (id) { var t = K.tool(id); return '<a class="favit" data-fid="' + id + '" href="' + (opts.prefix || '..') + '/' + id + '/"' + (opts.current === id ? ' aria-current="page"' : '') + '><span class="mi" aria-hidden="true">' + (icons[id] || '') + '</span><span class="nm">' + esc(t.name) + '</span></a>'; }).join('') + '</div>';
    favEdit(bar, { list: bar.querySelector('.favlist'), save: function (ids) { K.setFavTools(ids); } });
  }

  /* ---------- profil w headerze: awatar z przypiętą ikonką statusu konta + login ---------- */
  function statusKey(user) {
    var K = global.MJWK; if (!user) return 'GUEST';
    var e = K && K.effectivePlan ? K.effectivePlan(user) : { label: user.plan };
    return BADGE[e.label] ? e.label : 'BASIC';
  }
  function avatarWithStatus(user, size) {
    var k = statusKey(user), b = BADGE[k], role = user && user.platformRole && user.platformRole !== 'USER' ? ' + ' + user.platformRole : '';
    var av = user ? avatar(user, size) : '<span class="mjav mjav-g" aria-hidden="true" style="width:' + size + 'px;height:' + size + 'px">' + icon('user') + '</span>';
    return '<span class="mjavw" title="Konto: ' + b.t + role + '">' + av + '<span class="mjpi" style="--bc:' + b.c + '" aria-label="Konto ' + b.t + role + '" role="img">' + icon(b.i) + '</span></span>';
  }
  function profileChip(user, href, cls) {
    return '<a class="mjpc ' + (cls || '') + '" href="' + href + '" title="' + (user ? 'Przejdź do pulpitu' : 'Zaloguj się') + '">' + avatarWithStatus(user, 32) + '<span class="mjpn">' + esc(user ? user.name : 'Zaloguj się') + '</span></a>';
  }

  /* ---------- menu profilu (to samo na stronie głównej, w narzędziach i na stronie konta) ----------
     host: element, w który wstawiamy menu; base: ścieżka do strony konta ('konto/', '../konto/' albo '' na samej stronie konta) */
  var UM_CSS = '.mjw-konto-link[hidden]{display:none!important}.mjwum{position:relative;display:inline-flex}.mjwum>button{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:0 10px 0 4px;border-radius:999px;border:2px solid var(--or);background:var(--card);color:var(--ink);font:700 15px var(--txt);cursor:pointer;white-space:nowrap}' +
    '.mjwum>button:hover,.mjwum.open>button{background:var(--orTint)}.mjwum>button svg.chev{width:16px;height:16px;transition:transform .2s}.mjwum.open>button svg.chev{transform:rotate(180deg)}' +
    '.mjwum ul{position:absolute;right:0;top:calc(100% + 8px);z-index:60;min-width:220px;list-style:none;margin:0;padding:6px;border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:0 16px 40px -16px rgb(0 0 0/.35)}' +
    '.mjwum ul[hidden]{display:none}.mjwum li a{display:flex!important;align-items:center;gap:10px;min-height:42px;padding:0 12px!important;border-radius:9px!important;border:0!important;font:700 15px var(--txt);color:var(--ink);text-decoration:none;background:none!important}' +
    '.mjwum li a:hover,.mjwum li a:focus-visible{background:var(--orTint)!important}.mjwum li a svg{width:18px;height:18px}.mjwum .hd{padding:8px 12px 10px;border-bottom:1px solid var(--line);margin-bottom:4px;font-size:13px;color:var(--mute)}' +
    '.mjwum li.lo{border-top:1px solid var(--line);margin-top:4px;padding-top:4px}.mjwum li.lo button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:10px;width:100%;min-height:42px;padding:0 12px;border-radius:9px;font:700 15px var(--txt);color:#991B1B}.mjwum li.lo button svg{width:18px;height:18px}.mjwum li.lo button:hover,.mjwum li.lo button:focus-visible{background:color-mix(in srgb,#991B1B 10%,transparent)}:root[data-theme=dark] .mjwum li.lo button{color:#F27A7A}' +
    '@media(max-width:700px){.mjwum>button b{display:none}}';
  var UM_ITEMS = [['pulpit', 'Pulpit', 'user'], ['efekty', 'Efekty', 'save'], ['katalog', 'Katalog', 'tool'], ['powiadomienia', 'Powiadomienia', 'bell'], ['abonament', 'Mój abonament', 'key'], ['cennik', 'Cennik', 'doc']];
  var umDocBound = false;
  function closeAllMenus(except) { document.querySelectorAll('.mjwum.open').forEach(function (b) { if (b !== except) { b.classList.remove('open'); var l = b.querySelector('ul'); if (l) l.hidden = true; var t = b.querySelector(':scope > button'); if (t) t.setAttribute('aria-expanded', 'false'); } }); }
  function userMenu(host, base, opts) {
    var K = global.MJWK; if (!K || !host) return;
    opts = opts || {};
    if (!document.getElementById('mjum-css')) { var st = document.createElement('style'); st.id = 'mjum-css'; st.textContent = UM_CSS; document.head.appendChild(st); }
    if (!umDocBound) { umDocBound = true; document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.mjwum')) closeAllMenus(); }); }
    var u = K.currentUser();
    if (!u) { host.innerHTML = opts.guestHtml != null ? opts.guestHtml : profileChip(null, base + '#logowanie'); return; }
    var unread = K.myNotifications().filter(function (n) { return !n.read; }).length, id = 'mjwum-' + Math.random().toString(36).slice(2, 8);
    host.innerHTML = '<span class="mjwum"><button type="button" aria-haspopup="true" aria-expanded="false" aria-controls="' + id + '" title="Menu konta">' + avatarWithStatus(u, 30) + '<b>' + esc(u.name) + '</b><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<ul id="' + id + '" hidden><li class="hd">ID ' + esc(u.publicId) + ' · ' + esc(u.email) + '</li>' + UM_ITEMS.map(function (x) { return '<li><a href="' + base + '#' + x[0] + '">' + icon(x[2]) + x[1] + (x[0] === 'powiadomienia' && unread ? ' (' + unread + ')' : '') + '</a></li>'; }).join('') +
      '<li class="lo"><button type="button" data-logout>' + icon('out') + 'Wyloguj się</button></li></ul></span>';
    var box = host.querySelector('.mjwum'), btn = box.querySelector(':scope > button'), list = box.querySelector('ul');
    function set(open) { if (open) closeAllMenus(box); box.classList.toggle('open', open); list.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }
    btn.onclick = function (e) { e.stopPropagation(); set(list.hidden); if (!list.hidden) list.querySelector('a').focus(); };
    list.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a) set(false); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); btn.focus(); } });
    box.querySelector('[data-logout]').onclick = function () { set(false); K.logout(); if (opts.onLogout) opts.onLogout(); };
  }

  /* ---------- tryb edycji paska ulubionych (wspólny dla strony głównej, konta i narzędzi) ----------
     bar: element paska; opts.list: kontener z .favit; opts.save(ids): zapis nowej listy (kolejność = kolejność w pasku) */
  /* przyciski 1:1 jak „Tryb edycji” / „Przywróć układ” nad kafelkami na stronie głównej (.lnk) */
  var FE_CSS = '.fe-ctl{margin-left:auto;align-self:flex-end;display:flex;align-items:center;gap:6px;flex:none;padding-left:8px}' +
    '.fe-edit,.fe-btn{min-height:32px;padding:0 10px;border-radius:8px;border:1.5px solid transparent;background:transparent;color:var(--mute,#5D635F);font:700 13px var(--txt,system-ui);cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;line-height:1}' +
    '.fe-edit svg,.fe-btn svg{width:15px;height:15px;flex:none}' +
    '.fe-edit:hover,.fe-btn:hover{border-color:var(--or);color:var(--ink)}' +
    '.fe-edit:focus-visible,.fe-btn:focus-visible,.fe-x:focus-visible{outline:3px solid var(--or);outline-offset:2px}' +
    '.fe-btn.pri,.fe-btn.pri:hover{background:var(--or);border-color:var(--or);color:var(--orInk,#1A1206)}' +
    '.fe-btn.warn{color:#991B1B}.fe-btn.warn:hover{border-color:#991B1B;color:#991B1B}.fe-btn.warn.sure{background:#991B1B;border-color:#991B1B;color:#fff}' +
    ':root[data-theme=dark] .fe-btn.warn{color:#F27A7A}:root[data-theme=dark] .fe-btn.warn:hover{border-color:#F27A7A}:root[data-theme=dark] .fe-btn.warn.sure{background:#B42318;border-color:#B42318;color:#fff}' +
    '.fe-on .favlist{padding-top:12px !important;margin-top:-10px !important;padding-right:12px !important}' +
    '.fe-on .favit{position:relative;cursor:grab;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border-style:dashed !important}' +
    '.fe-on .favit:hover{transform:none}' +
    '.fe-on .favit.fe-ph{background:var(--orTint) !important;border-color:var(--or) !important;box-shadow:none !important}.fe-on .favit.fe-ph>*{visibility:hidden}' +
    '.fe-dragging,.fe-dragging *{cursor:grabbing !important}' +
    '.favit.fe-ghost{position:fixed !important;z-index:60;pointer-events:none;margin:0;transform:rotate(1.5deg) scale(1.03);box-shadow:0 28px 60px -20px rgb(0 0 0/.55);background:var(--card)}' +
    '.fe-x{position:absolute;top:-10px;right:-10px;width:26px;height:26px;border-radius:50%;background:var(--ink,#111);color:var(--bg,#fff);display:grid;place-items:center;font:700 20px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 6px rgb(0 0 0/.25);z-index:2}' +
    '.fe-x:hover{background:#991B1B;color:#fff}' +
    '.fe-hint{font-size:12.5px;color:var(--mute);white-space:nowrap;margin-right:4px}' +
    '@media(max-width:600px){.favbar:has(.favtog):not(.open) .fe-ctl{display:none}.fe-ctl{justify-content:flex-end;align-self:stretch;margin-left:0;padding-left:0}}' +
    '@media(max-width:700px){.fe-hint{display:none}}' +
    '@media (prefers-reduced-motion:reduce){.favit.fe-ghost{transform:none}}';
  function favEdit(bar, opts) {
    if (!bar || !opts || !opts.list) return;
    if (!document.getElementById('mjfe-css')) { var st = document.createElement('style'); st.id = 'mjfe-css'; st.textContent = FE_CSS; document.head.appendChild(st); }
    var list = opts.list;
    function idOf(a) { if (a.dataset.fid) return a.dataset.fid; var h = (a.getAttribute('href') || '').replace(/[?#].*$/, '').replace(/\/+$/, ''); return h.split('/').pop(); }
    function items() { return [].slice.call(list.querySelectorAll('.favit')); }
    function currentIds() { return items().map(idOf).filter(Boolean); }
    function nameOf(a) { var n = a.querySelector('.nm'); return n ? n.textContent : idOf(a); }
    var ctl = bar.querySelector(':scope > .fe-ctl');
    if (!ctl) { ctl = document.createElement('div'); ctl.className = 'fe-ctl'; bar.appendChild(ctl); }
    var sureTimer = null;
    function paintCtl() {
      var on = !!bar._feOn;
      bar.classList.toggle('fe-on', on);
      ctl.innerHTML = on
        ? '<span class="fe-hint">Przeciągnij, aby zmienić kolejność</span><button type="button" class="fe-btn warn" data-fe="reset"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Wyzeruj</span></button><button type="button" class="fe-btn pri" data-fe="done" aria-pressed="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span>Zakończ porządkowanie</span></button>'
        : '<button type="button" class="fe-edit" data-fe="edit" title="Porządkuj ulubione"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span>Tryb edycji</span></button>';
    }
    function decorate() {
      var on = !!bar._feOn;
      items().forEach(function (a) {
        var x = a.querySelector(':scope > .fe-x');
        if (on) {
          a.setAttribute('draggable', 'false'); a.dataset.fid = idOf(a);
          a.setAttribute('aria-roledescription', 'element do przestawienia'); a.title = 'Przeciągnij albo użyj strzałek ← →; Delete usuwa';
          if (!x) { x = document.createElement('span'); x.className = 'fe-x'; x.setAttribute('role', 'button'); x.tabIndex = 0; x.textContent = '−'; x.setAttribute('aria-label', 'Usuń ' + nameOf(a) + ' z ulubionych'); a.appendChild(x); }
        } else { if (x) x.remove(); a.removeAttribute('aria-roledescription'); a.removeAttribute('title'); }
      });
    }
    function save(ids) { opts.save(ids); if (!ids.length) { bar._feOn = false; } paintCtl(); decorate(); }
    function remove(a) { var id = idOf(a), ids = currentIds().filter(function (x) { return x !== id; }); a.remove(); save(ids); var f = list.querySelector('.favit'); if (f) f.focus(); }
    if (!ctl._feBound) {
      ctl._feBound = true;
      ctl.addEventListener('click', function (e) {
        var b = e.target.closest('[data-fe]'); if (!b) return;
        var act = b.dataset.fe;
        if (act === 'edit') { bar._feOn = true; bar.classList.add('open'); paintCtl(); decorate(); var f = list.querySelector('.favit'); if (f) f.focus(); }
        if (act === 'done') { bar._feOn = false; paintCtl(); decorate(); }
        if (act === 'reset') {
          if (!b.classList.contains('sure')) { b.classList.add('sure'); b.querySelector('span').textContent = 'Na pewno? Kliknij ponownie'; clearTimeout(sureTimer); sureTimer = setTimeout(function () { if (b.isConnected) { b.classList.remove('sure'); b.querySelector('span').textContent = 'Wyzeruj'; } }, 4000); return; }
          clearTimeout(sureTimer); bar._feOn = false; save([]);
        }
      });
    }
    if (!list._feBound) {
      list._feBound = true;
      list.addEventListener('click', function (e) {
        if (!bar._feOn) return;
        var a = e.target.closest('.favit'); if (!a) return;
        e.preventDefault(); e.stopPropagation();
        if (e.target.closest('.fe-x')) remove(a);
      }, true);
      list.addEventListener('keydown', function (e) {
        if (!bar._feOn) return;
        var x = e.target.closest('.fe-x'), a = e.target.closest('.favit'); if (!a) return;
        if (x && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); remove(a); return; }
        if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(a); return; }
        if (e.key === 'Enter') { e.preventDefault(); return; }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault(); var sib = e.key === 'ArrowLeft' ? a.previousElementSibling : a.nextElementSibling;
          if (sib && sib.classList.contains('favit')) { bar._feFlip(function () { if (e.key === 'ArrowLeft') list.insertBefore(a, sib); else list.insertBefore(sib, a); }); opts.save(currentIds()); a.focus(); }
        }
      });
      /* przeciąganie – tak samo jak kafle na stronie głównej: ikona „unosi się” pod kursorem (lekko obrócona, z cieniem),
         w pasku zostaje puste miejsce, sąsiednie ikony płynnie się przesuwają. Miejsca mierzone raz na początku.
         Dotyk: przytrzymaj chwilę (0,3 s), potem przeciągnij. */
      var dr = null;
      list.addEventListener('pointerdown', function (e) {
        if (!bar._feOn || e.button > 0 || e.target.closest('.fe-x')) return;
        var a = e.target.closest('.favit'); if (!a) return;
        var touch = e.pointerType === 'touch'; if (!touch) e.preventDefault();
        dr = { w: a, id: e.pointerId, sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, touch: touch, on: false, t: null, before: currentIds().join() };
        if (touch) dr.t = setTimeout(function () { if (dr && !dr.on) dStart(); }, 300);
      });
      function dStart() {
        var w = dr.w, r = w.getBoundingClientRect();
        dr.on = true; dr.ox = dr.sx - r.left; dr.oy = dr.sy - r.top; dr.idx = items().indexOf(w); dr.sl = list.scrollLeft; dr.st = list.scrollTop;
        dr.slots = items().map(function (x) { var b = x.getBoundingClientRect(); return { l: b.left + scrollX, t: b.top + scrollY, r: b.right + scrollX, b: b.bottom + scrollY }; });
        var g = w.cloneNode(true); g.classList.add('fe-ghost'); g.setAttribute('aria-hidden', 'true'); g.removeAttribute('href');
        var gx = g.querySelector('.fe-x'); if (gx) gx.remove();
        Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
        bar.appendChild(g); dr.g = g;
        w.classList.add('fe-ph'); document.body.classList.add('fe-dragging');
        if (dr.touch && navigator.vibrate) try { navigator.vibrate(12); } catch (x) {}
        var loop = function () {
          if (!dr || !dr.on) return;
          var m = 70, sp = dr.y < m ? -(m - dr.y) / 4 : dr.y > innerHeight - m ? (dr.y - (innerHeight - m)) / 4 : 0;
          var lr = list.getBoundingClientRect(), hs = list.scrollWidth > list.clientWidth ? (dr.x < lr.left + 40 ? -(lr.left + 40 - dr.x) / 4 : dr.x > lr.right - 40 ? (dr.x - (lr.right - 40)) / 4 : 0) : 0;
          if (sp) scrollBy(0, sp); if (hs) list.scrollLeft += hs;
          if (sp || hs) dMove();
          requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
      }
      function flip(fn) {
        var ws = items(), r = new Map(ws.map(function (w) { return [w, w.getBoundingClientRect()]; })); fn();
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        ws.forEach(function (w) {
          if (w.classList.contains('fe-ph')) return;
          var a = r.get(w), b = w.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
          if (dx || dy) { w.style.transition = 'none'; w.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; requestAnimationFrame(function () { w.style.transition = 'transform .22s ease'; w.style.transform = ''; }); }
        });
      }
      bar._feFlip = flip;
      function dMove() {
        dr.g.style.left = (dr.x - dr.ox) + 'px'; dr.g.style.top = (dr.y - dr.oy) + 'px';
        var px = dr.x + scrollX + (list.scrollLeft - dr.sl), py = dr.y + scrollY + (list.scrollTop - dr.st);
        var k = -1; dr.slots.forEach(function (s, i) { if (k < 0 && px >= s.l && px <= s.r && py >= s.t && py <= s.b) k = i; });
        if (k < 0) { var best = 1e12; dr.slots.forEach(function (s, i) { var d = Math.pow((s.l + s.r) / 2 - px, 2) + Math.pow((s.t + s.b) / 2 - py, 2); if (d < best) { best = d; k = i; } }); }
        if (k === dr.idx) return;
        var w = dr.w, others = items().filter(function (o) { return o !== w; });
        flip(function () { list.insertBefore(w, others[k] || null); });
        dr.idx = k;
      }
      window.addEventListener('pointermove', function (e) {
        if (!dr || e.pointerId !== dr.id) return; dr.x = e.clientX; dr.y = e.clientY;
        if (!dr.on) { var d = Math.hypot(dr.x - dr.sx, dr.y - dr.sy); if (dr.touch) { if (d > 10) { clearTimeout(dr.t); dr = null; } return; } if (d < 6) return; dStart(); }
        dMove();
      });
      var endDrag = function (e) {
        if (!dr || (e && e.pointerId !== dr.id)) return; clearTimeout(dr.t);
        if (dr.on) { dr.g.remove(); dr.w.classList.remove('fe-ph'); document.body.classList.remove('fe-dragging'); var now = currentIds(); if (now.join() !== dr.before) opts.save(now); }
        dr = null;
      };
      window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
      document.addEventListener('touchmove', function (e) { if (dr && dr.on) e.preventDefault(); }, { passive: false });
      list.addEventListener('contextmenu', function (e) { if (bar._feOn) e.preventDefault(); });
      list.addEventListener('dragstart', function (e) { if (bar._feOn) e.preventDefault(); });
      /* strona główna przerysowuje listę sama – po każdym przerysowaniu dekorujemy ponownie */
      new MutationObserver(function () { if (bar._feOn) decorate(); }).observe(list, { childList: true });
    }
    bar._feClose = function () { bar._feOn = false; paintCtl(); decorate(); };
    if (!bar._feEsc) {
      bar._feEsc = true;
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar._feOn) bar._feClose(); });
    }
    if (!currentIds().length) bar._feOn = false;
    paintCtl(); decorate();
  }
  function injectAll() { injectCSS(); if (!document.getElementById('mjfav-css')) { var s = document.createElement('style'); s.id = 'mjfav-css'; s.textContent = FAVCSS; document.head.appendChild(s); } }
  global.MJWUI = { icon: icon, badge: badge, accountBadges: accountBadges, BADGE: BADGE, injectCSS: injectAll, esc: esc, fmtDate: fmtDate, avatar: avatar, favBar: favBar, avatarWithStatus: avatarWithStatus, profileChip: profileChip, userMenu: userMenu, favEdit: favEdit };
})(window);
