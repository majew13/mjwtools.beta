/* MJW Konta – rdzeń prototypu (wersja demonstracyjna, etap 1)
   Jedno miejsce na: cennik, stan, zegar demo, logikę dostępu, uprawnienia i historię operacji.
   UWAGA: to tylko demonstracja w przeglądarce (localStorage). Nie jest to bezpieczny system produkcyjny:
   w wersji docelowej wszystkie te sprawdzenia muszą działać po stronie serwera. */
(function (global) {
  'use strict';

  var KEY = 'mjw-konto-demo-v3', FAV = 'mjwtools-ulubione', SESSION = 'mjw-konto-sesja', PENDING = 'mjw-konto-oczekujacy', OPEN = 'mjw-konto-otworz';
  var DAY = 864e5;

  /* ---------- CENNIK I PARAMETRY (jedyne miejsce z cenami) ---------- */
  var DEFAULT_CONFIG = {
    BASIC_PRICE: 0,
    PLUS_TOOL_MONTHLY_PRICE: 5,
    PLUS_TOOL_YEARLY_PRICE: 60,
    PRO_MONTHLY_PRICE: 15,
    PRO_YEARLY_PRICE: 180,
    BUSINESS_BASE_MONTHLY_PRICE: 0,
    BUSINESS_ADMIN_MONTHLY_PRICE: 15,        /* decyzja właściciela 9.12.2026: administrator BUSINESS płaci jak PRO */
    BUSINESS_MEMBER_MONTHLY_PRICE: 0,
    BUSINESS_TOOL_LICENSE_MONTHLY_PRICE: 2,
    ANNUAL_DISCOUNT_PERCENT: 10,          /* decyzja właściciela 9.12.2026: 10% rabatu przy rozliczeniu rocznym */
    TRIAL_PRICE: 0,
    TRIAL_DURATION_DAYS: 7,
    TRIAL_AVAILABILITY_DAYS: 30,
    NEW_BADGE_DAYS: 30,
    ADMIN_GRANT_PRICE: 0,
    SESSION_IDLE_MINUTES: 30              /* bez „Nie wylogowuj mnie”: wylogowanie po 30 min bezczynności */
  };

  /* ---------- SŁOWNIKI ---------- */
  var PLAN = { BASIC: 'BASIC', PLUS: 'PLUS', PRO: 'PRO', BUSINESS: 'BUSINESS' };
  var ROLE = { USER: 'USER', ADMIN: 'ADMIN', OWNER: 'OWNER' };
  var ORG_ROLE = { NONE: 'NONE', BUSINESS_ADMIN: 'BUSINESS_ADMIN', BUSINESS_MEMBER: 'BUSINESS_MEMBER' };
  var SRC = { FREE: 'FREE', SUBSCRIPTION: 'SUBSCRIPTION', INDIVIDUAL_LICENSE: 'INDIVIDUAL_LICENSE', BUSINESS_LICENSE: 'BUSINESS_LICENSE', TRIAL: 'TRIAL', ADMIN_GRANT: 'ADMIN_GRANT' };
  var SRC_LABEL = { FREE: 'Bezpłatna wersja BASIC', SUBSCRIPTION: 'Abonament', INDIVIDUAL_LICENSE: 'Licencja PLUS', BUSINESS_LICENSE: 'Licencja BUSINESS', TRIAL: 'Okres testowy', ADMIN_GRANT: 'Licencja administracyjna' };

  /* Daty demonstracyjne katalogu. stage: PUBLISHED albo stan zapowiedzi */
  function seedTools() {
    return [
      { id: 'qr', name: 'Generator QR', cat: 'Generatory', desc: 'Kod QR do linku lub wizytówki.', stage: 'PUBLISHED', release: d('2026-10-01'), url: '../qr/' },
      { id: 'ean', name: 'Generator EAN-13', cat: 'Generatory', desc: 'Kod kreskowy EAN-13 do druku.', stage: 'PUBLISHED', release: d('2026-10-01'), url: '../ean/' },
      { id: 'marza', name: 'Kalkulator marży', cat: 'Kalkulatory', desc: 'Marża, narzut i cena.', stage: 'PUBLISHED', release: d('2026-10-01'), url: '../marza/' },
      { id: 'waluty', name: 'Przelicznik walut', cat: 'Kalkulatory', desc: 'Przeliczenie po kursie NBP.', stage: 'PUBLISHED', release: d('2026-10-01'), url: '../waluty/' },
      { id: 'wiz_basic', name: 'Wizualizacje BASIC', cat: 'Grafika', desc: 'Kolory na opakowaniu 3D.', stage: 'PUBLISHED', release: d('2026-11-01'), url: '../wiz_basic/' },
      { id: 'paleta', name: 'Paletowanie', cat: 'Logistyka', desc: 'Ile kartonów zmieści się na palecie.', stage: 'PUBLISHED', release: d('2026-11-25'), url: '../paleta/' },
      { id: 'wiz_pro', name: 'Wizualizacje PRO', cat: 'Grafika', desc: 'Mockup 3D z własnej grafiki.', stage: 'PUBLISHED', release: d('2026-12-05'), url: '../wiz_pro/' },
      { id: 'wysylka', name: 'Kalkulator wysyłki', cat: 'Logistyka', desc: 'Porównanie kosztów wysyłki paczek (narzędzie przykładowe).', stage: 'COMING_SOON', release: d('2026-12-20'), url: null, demo: true },
      { id: 'etykiety', name: 'Kreator etykiet', cat: 'Kreatory', desc: 'Prosta etykieta gotowa do wydruku (JPG w CMYK, SVG, PNG).', stage: 'PUBLISHED', release: d('2026-12-12'), url: '../etykiety/' },
      { id: 'tablica', name: 'Tablica zespołowa', cat: 'Współpraca', desc: 'Wspólna tablica fiszek dla zespołu.', stage: 'PUBLISHED', release: d('2026-12-17'), url: '../tablica/' },
      { id: 'faktury', name: 'Generator proform', cat: 'Generatory', desc: 'Proforma i oferta w PDF (narzędzie przykładowe).', stage: 'PLANNED', release: null, url: null, demo: true }
    ];
  }
  function d(s) { return new Date(s + 'T09:00:00').getTime(); }

  /* ---------- STAN ---------- */
  var S = null;

  function blank() {
    return { v: 3, usage: {}, config: clone(DEFAULT_CONFIG), clockOffset: 0, seq: {}, users: [], orgs: [], memberships: [], subscriptions: [], licenses: [], trials: [],
      results: [], requests: [], notifications: [], transactions: [], audit: [], activity: [], tools: seedTools(), favTools: {}, follows: {}, updates: [] };
  }
  function newPublicId() {
    /* stały, losowy, 6-cyfrowy numer konta; nie zmienia się nigdy */
    for (var i = 0; i < 200; i++) {
      var n;
      try { var a = new Uint32Array(1); crypto.getRandomValues(a); n = a[0]; } catch (e) { n = Math.floor(Math.random() * 4294967295); }
      var id = String(100000 + (n % 900000));
      if (!S.users.some(function (u) { return u.publicId === id; })) return id;
    }
    fail('Nie udało się nadać numeru konta.');
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function nextId(prefix, pad) { S.seq[prefix] = (S.seq[prefix] || 0) + 1; return prefix + '-' + String(S.seq[prefix]).padStart(pad || 4, '0'); }

  var DEMO_PID = ['520731', '184602', '739215', '406388', '961047', '275819', '843160', '317492', '658024', '129573', '594836'];
  function seed() {
    S = blank();
    var t0 = d('2026-12-01');
    function user(id, name, email, plan, role, extra) {
      var u = Object.assign({ id: id, publicId: DEMO_PID[S.users.length], name: name, email: email, plan: plan, platformRole: role || ROLE.USER, status: 'ACTIVE', createdAt: t0, orgId: null, orgRole: ORG_ROLE.NONE, demo: true, profile: { firstName: '', lastName: '', company: '', phone: '', phoneType: 'private' }, avatar: null }, extra || {});
      S.users.push(u); return u;
    }
    user('OWNER-0001', 'Właściciel platformy', 'owner@example.com', PLAN.BASIC, ROLE.OWNER, { protected: true });
    user('USR-0001', 'Jan Kowalski', 'jan@example.com', PLAN.BASIC);
    user('USR-0002', 'Anna Nowak', 'anna@example.com', PLAN.PLUS);
    user('USR-0003', 'Piotr Wiśniewski', 'piotr@example.com', PLAN.PRO);
    user('USR-0004', 'Katarzyna Zielińska', 'kasia@example.com', PLAN.BUSINESS, ROLE.USER, { orgId: 'ORG-0001', orgRole: ORG_ROLE.BUSINESS_ADMIN });
    user('USR-0005', 'Tomasz Kamiński', 'tomasz@example.com', PLAN.BASIC, ROLE.USER, { orgId: 'ORG-0001', orgRole: ORG_ROLE.BUSINESS_MEMBER });
    user('USR-0006', 'Administrator', 'admin@example.com', PLAN.BASIC, ROLE.ADMIN);
    user('USR-0007', 'Ewa Lewandowska', 'ewa@example.com', PLAN.BASIC, ROLE.USER, { orgId: 'ORG-0001', orgRole: ORG_ROLE.BUSINESS_MEMBER });
    user('USR-0008', 'Michał Dąbrowski', 'michal@example.com', PLAN.BASIC, ROLE.USER, { orgId: 'ORG-0001', orgRole: ORG_ROLE.BUSINESS_MEMBER });
    user('USR-0009', 'Magdalena Wójcik', 'magda@example.com', PLAN.BASIC, ROLE.USER, { orgId: 'ORG-0001', orgRole: ORG_ROLE.BUSINESS_MEMBER });
    user('USR-0010', 'Paweł Kaczmarek', 'pawel@example.com', PLAN.BASIC, ROLE.USER, { orgId: 'ORG-0001', orgRole: ORG_ROLE.BUSINESS_MEMBER, status: 'INACTIVE' });
    S.seq['USR'] = 10; S.seq['OWNER'] = 1;

    S.orgs.push({ id: 'ORG-0001', name: 'Przykładowa Firma sp. z o.o.', adminId: 'USR-0004', status: 'ACTIVE', createdAt: t0 });
    S.seq['ORG'] = 1;
    ['USR-0004', 'USR-0005', 'USR-0007', 'USR-0008', 'USR-0009', 'USR-0010'].forEach(function (id) {
      var u = findUser(id); S.memberships.push({ id: nextId('MEM'), orgId: 'ORG-0001', userId: id, role: u.orgRole, status: u.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE', since: t0 });
    });

    var now = nowMs();
    /* abonamenty z historią: rozliczenia co 30 dni (rok = 365 dni) od daty zakupu */
    function sub(userId, plan, cycle, daysAgo, orgId) {
      var s = { id: nextId('SUB'), userId: userId, plan: plan, cycle: cycle, status: 'ACTIVE', start: now - daysAgo * DAY, cancelAtEnd: false, nextCycle: null, orgId: orgId || null };
      var step = (cycle === 'YEARLY' ? 365 : 30) * DAY, t = s.start;
      while (t <= now) { S.transactions.push({ id: nextId('TRX'), userId: userId, orgId: s.orgId, at: t, kind: t === s.start ? 'ZAKUP' : 'ROZLICZENIE', desc: (t === s.start ? 'Zakup ' : 'Odnowienie ') + plan + ' (' + (cycle === 'YEARLY' ? 'rok' : 'miesiąc') + ')', amount: 0, plan: plan, cycle: cycle, status: 'COMPLETED', demo: true, pending: true }); t += step; }
      s.nextBill = t; S.subscriptions.push(s); return s;
    }
    sub('USR-0002', PLAN.PLUS, 'MONTHLY', 178);
    sub('USR-0003', PLAN.PRO, 'YEARLY', 142);
    sub('USR-0004', PLAN.BUSINESS, 'MONTHLY', 157, 'ORG-0001');

    function lic(userId, toolId, source, extra) {
      var p = S.config;
      var price = source === SRC.INDIVIDUAL_LICENSE ? p.PLUS_TOOL_MONTHLY_PRICE : source === SRC.BUSINESS_LICENSE ? p.BUSINESS_TOOL_LICENSE_MONTHLY_PRICE : 0;
      S.licenses.push(Object.assign({ id: nextId('LIC'), userId: userId, toolId: toolId, source: source, payerId: source === SRC.BUSINESS_LICENSE ? 'ORG-0001' : source === SRC.INDIVIDUAL_LICENSE ? userId : null,
        orgId: source === SRC.BUSINESS_LICENSE ? 'ORG-0001' : null, price: price, status: 'ACTIVE', start: t0, end: null, grantedBy: null, reason: '' }, extra || {}));
    }
    lic('USR-0002', 'marza', SRC.INDIVIDUAL_LICENSE);
    lic('USR-0002', 'wiz_basic', SRC.INDIVIDUAL_LICENSE);
    lic('USR-0005', 'qr', SRC.BUSINESS_LICENSE); lic('USR-0005', 'marza', SRC.BUSINESS_LICENSE);
    lic('USR-0007', 'wiz_pro', SRC.BUSINESS_LICENSE); lic('USR-0007', 'wiz_basic', SRC.BUSINESS_LICENSE); lic('USR-0007', 'ean', SRC.BUSINESS_LICENSE);
    lic('USR-0009', 'paleta', SRC.BUSINESS_LICENSE);
    lic('OWNER-0001', '*', SRC.ADMIN_GRANT, { grantedBy: 'SYSTEM', reason: 'Uprawnienie demonstracyjne konta właściciela (pełny dostęp PRO do testów)' });

    S.transactions.forEach(function (t) { if (t.pending) { var s = S.subscriptions.find(function (x) { return x.userId === t.userId; }); t.amount = subscriptionCost(s); delete t.pending; } });
    S.transactions.forEach(function (t) { t.invoiceNo = invoiceNo(t); });

    /* przykładowe wyniki: każdy użytkownik ma własne, niewidoczne dla innych */
    function res(owner, tool, name, input, text, days) {
      S.results.push({ id: nextId('RES'), ownerId: owner, toolId: tool, name: name, input: input, output: { text: text }, settings: {}, toolVersion: '2026.12', tier: 'BASIC', fav: false, createdAt: now - days * DAY, modifiedAt: now - days * DAY });
    }
    res('USR-0001', 'marza', 'Kubek ceramiczny – cena półkowa', { 'mjw-kalkulator-marzy': { mode: 'cena', typ: 'netto', wal: 'PLN', kt: 'nbp', kw: '', koszt: '12,50', dod: '1,20', cena: '24,99', proc: '', vat: '23', ilosc: '100' } }, 'Marża 45,2% · zysk 11,29 zł/szt.', 3);
    res('USR-0001', 'marza', 'Świeca sojowa', { 'mjw-kalkulator-marzy': { mode: 'marza', typ: 'netto', wal: 'PLN', kt: 'nbp', kw: '', koszt: '18', dod: '2', cena: '', proc: '40', vat: '23', ilosc: '50' } }, 'Cena netto 33,33 zł przy marży 40%', 1);
    res('USR-0001', 'qr', 'Strona sklepu – naklejka na kartony', { qrgen2: { type: 'url', vals: { url: { url: 'https://example.com/sklep' } }, fg: '#000000', bg: '#FFFFFF', size: 1000 } }, 'Kod QR: link do strony sklepu', 5);
    res('USR-0001', 'qr', 'Wizytówka – Jan Kowalski', { qrgen2: { type: 'vcard', vals: { vcard: { fn: 'Jan', ln: 'Kowalski', org: 'Przykładowy Sklep', title: 'Właściciel', tel: '+48 600 000 000', email: 'jan@example.com', web: 'https://example.com' } }, fg: '#1A1A1A', bg: '#FFFFFF', size: 1000 } }, 'Kod QR: wizytówka', 2);
    res('USR-0001', 'ean', 'Kubek ceramiczny – EAN', { 'mjw-ean': { code: '590123412345' } }, 'EAN-13: 5901234123457', 6);
    S.usage['USR-0001'] = { marza: now - DAY, qr: now - 2 * DAY, ean: now - 6 * DAY, waluty: now - 3 * DAY };
    S.usage['USR-0002'] = { qr: now - 2 * DAY, marza: now - 5 * DAY };
    S.usage['USR-0005'] = { marza: now - 4 * DAY };
    res('USR-0002', 'qr', 'QR na ulotkę sklepu', { qrgen2: { type: 'url', vals: { url: { url: 'https://example.com/sklep' } }, fg: '#000000', bg: '#FFFFFF', size: 1000 } }, 'Kod QR: link', 2);
    res('USR-0005', 'marza', 'Oferta dla hurtowni', { 'mjw-kalkulator-marzy': { mode: 'narzut', typ: 'netto', wal: 'PLN', kt: 'nbp', kw: '', koszt: '100', dod: '', cena: '', proc: '30', vat: '23', ilosc: '20' } }, 'Cena netto 130,00 zł przy narzucie 30%', 4);

    S.updates = [
      { id: 'UPD-0001', at: d('2026-12-05'), title: 'Premiera: Wizualizacje PRO', body: 'Mockup opakowania 3D z własnej grafiki: butelki, słoik, kartonik i rollup.', toolId: 'wiz_pro', kind: 'PREMIERA' },
      { id: 'UPD-0002', at: d('2026-11-25'), title: 'Nowe narzędzie: Paletowanie', body: 'Policz, ile kartonów zmieści się na europalecie, z wagą i ręcznym ułożeniem warstw.', toolId: 'paleta', kind: 'PREMIERA' },
      { id: 'UPD-0003', at: d('2026-12-08'), title: 'Kalkulator marży: waluta zakupu', body: 'Koszt zakupu można podać w walucie obcej, po kursie NBP albo własnym.', toolId: 'marza', kind: 'AKTUALIZACJA' }
    ];
    S.results.forEach(function (r) { if (r.toolId === 'qr') r.shortCode = newShortCode(); });
    S.users.forEach(function (u) { S.notifications.push({ id: nextId('NOT'), userId: u.id, at: u.createdAt, kind: 'MSG', title: 'Witaj w MJW Tools', body: 'Cieszymy się, że jesteś z nami. Zapisuj efekty pracy w narzędziach, wracaj do nich i edytuj je w dowolnym momencie. O nowych narzędziach dowiesz się tutaj jako pierwszy.', read: u.id !== 'USR-0005' }); });
    S.notifications.push({ id: nextId('NOT'), userId: 'USR-0005', at: now - DAY, title: 'Przydzielono licencję', body: 'Administrator organizacji przydzielił Ci PRO w narzędziu Kalkulator marży.', read: false });
    S.audit = [];
    persist();
  }

  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || S.v !== 3) seed();
    if (!S.users.some(function (u) { return u.platformRole === ROLE.OWNER && u.status !== 'DELETED'; })) seed(); /* zawsze musi istnieć OWNER */
    /* katalog: narzędzia opublikowane w kodzie (seed) aktualizują zapisany stan demo */
    seedTools().forEach(function (t) { if (t.stage !== 'PUBLISHED') return; var o = S.tools.find(function (x) { return x.id === t.id; }); if (!o) S.tools.push(t); else if (o.stage !== 'PUBLISHED' || !o.url) { o.stage = t.stage; o.url = t.url; o.release = t.release; o.desc = t.desc; } });
    tick();
    return S;
  }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} emit(); }
  var listeners = [];
  function onChange(fn) { listeners.push(fn); }
  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }
  if (global.addEventListener) global.addEventListener('storage', function (e) { if (e.key === FAV) { emit(); return; } if (e.key === KEY || e.key === SESSION) { try { S = JSON.parse(localStorage.getItem(KEY)) || S; } catch (x) {} emit(); } });

  /* ---------- ZEGAR DEMONSTRACYJNY ---------- */
  function nowMs() { return Date.now() + ((S && S.clockOffset) || 0); }
  function addDays(n) { S.clockOffset += n * DAY; tick(); persist(); }
  function setDemoDate(ms) { S.clockOffset = ms - Date.now(); tick(); persist(); }
  function resetClock() { S.clockOffset = 0; tick(); persist(); }

  /* ---------- POMOCNICZE ---------- */
  function findUser(id) { return S.users.find(function (u) { return u.id === id; }) || null; }
  function findTool(id) { return S.tools.find(function (t) { return t.id === id; }) || null; }
  function findOrg(id) { return S.orgs.find(function (o) { return o.id === id; }) || null; }
  function fail(msg) { var e = new Error(msg); e.mjw = true; throw e; }
  function isPublished(t) { return t && t.stage === 'PUBLISHED' && t.release != null && t.release <= nowMs(); }
  function toolStatus(t) {
    if (!t) return 'PLANNED';
    if (!isPublished(t)) return t.stage === 'PUBLISHED' ? 'COMING_SOON' : t.stage;
    return nowMs() - t.release < S.config.NEW_BADGE_DAYS * DAY ? 'NEW' : 'AVAILABLE';
  }
  function publishedTools() { return S.tools.filter(isPublished); }
  function activeUser(u) { return u && u.status === 'ACTIVE'; }
  function money(n) { return (Math.round(n * 100) / 100).toLocaleString('pl-PL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + ' zł'; }

  /* ---------- PROCESY CZASOWE ---------- */
  function tick() {
    if (!S) return;
    var now = nowMs(), changed = false;
    S.tools.forEach(function (t) {
      if (t.stage === 'COMING_SOON' && t.release != null && t.release <= now) { t.stage = 'PUBLISHED'; changed = true; announceRelease(t); }
    });
    S.licenses.forEach(function (l) {
      if (l.status === 'ACTIVE' && l.end != null && l.end <= now) { l.status = 'EXPIRED'; changed = true; notify(l.userId, 'Licencja wygasła', 'Skończyła się licencja „' + SRC_LABEL[l.source] + '” w narzędziu ' + toolName(l.toolId) + '. Twoje zapisane wyniki zostają.'); }
    });
    S.trials.forEach(function (tr) {
      if (tr.status === 'ACTIVE' && tr.end <= now) { tr.status = 'EXPIRED'; changed = true; notify(tr.userId, 'Koniec okresu testowego', 'Skończył się bezpłatny test PRO w narzędziu ' + toolName(tr.toolId) + '. Nie naliczono żadnej opłaty, a zapisane wyniki zostają.'); }
    });
    S.subscriptions.forEach(function (s) {
      var guard = 0;
      while (s.status === 'ACTIVE' && s.nextBill <= now && guard++ < 60) {
        changed = true;
        if (s.cancelAtEnd) { endSubscription(s, 'Abonament wygasł'); break; }
        if (s.nextCycle) { s.cycle = s.nextCycle; s.nextCycle = null; }
        var amount = subscriptionCost(s);
        addTrx(s.userId, s.orgId || null, 'ROZLICZENIE', 'Odnowienie ' + s.plan + ' (' + (s.cycle === 'YEARLY' ? 'rok' : 'miesiąc') + ')', amount, s.plan, s.cycle, s.nextBill);
        s.nextBill += (s.cycle === 'YEARLY' ? 365 : 30) * DAY;
      }
    });
    if (changed) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  }
  function endSubscription(s, why) {
    s.status = 'EXPIRED'; s.end = nowMs();
    var u = findUser(s.userId);
    if (s.plan === PLAN.PLUS) S.licenses.forEach(function (l) { if (l.userId === s.userId && l.source === SRC.INDIVIDUAL_LICENSE && l.status === 'ACTIVE') { l.status = 'EXPIRED'; l.end = nowMs(); } });
    if (u && u.plan === s.plan) u.plan = PLAN.BASIC;
    notify(s.userId, why, 'Wracasz do konta BASIC. Zapisane wyniki i licencje z innych źródeł zostają.');
  }
  function announceRelease(t) {
    S.updates.unshift({ id: nextId('UPD'), at: nowMs(), title: 'Premiera: ' + t.name, body: t.desc + ' Wersja BASIC jest dostępna dla wszystkich, a przez ' + S.config.TRIAL_AVAILABILITY_DAYS + ' dni możesz bezpłatnie przetestować PRO.', toolId: t.id, kind: 'PREMIERA' });
    S.users.forEach(function (u) {
      if (!activeUser(u)) return;
      notify(u.id, 'Premiera: ' + t.name, 'Nowe narzędzie jest już dostępne. Możesz je przetestować w wersji PRO przez ' + S.config.TRIAL_DURATION_DAYS + ' dni bez opłat.');
      var f = S.follows[u.id] || [];
      if (f.indexOf(t.id) >= 0) notify(u.id, 'E-mail: ' + t.name + ' jest już dostępne', (u.profile && u.profile.marketingEmail) ? 'Wysłaliśmy wiadomość na ' + u.email + ' (w prototypie wysyłka jest symulowana).' : 'Prosiłeś o informację o premierze, ale nie masz zgody na komunikację marketingową e-mailem, więc wiadomość nie została wysłana. Możesz to zmienić w ustawieniach konta.', 'MSG');
    });
  }
  function toolName(id) { if (id === '*') return 'wszystkie narzędzia'; var t = findTool(id); return t ? t.name : id; }
  function notify(userId, title, body, kind) { S.notifications.push({ id: nextId('NOT'), userId: userId, at: nowMs(), kind: kind || 'INFO', title: title, body: body, read: false }); }
  function invoiceNo(t) { var dt = new Date(t.at); return 'FV/DEMO/' + dt.getFullYear() + '/' + String(dt.getMonth() + 1).padStart(2, '0') + '/' + t.id.replace('TRX-', ''); }
  function addTrx(userId, orgId, kind, desc, amount, plan, cycle, at) {
    var t = { id: nextId('TRX'), userId: userId, orgId: orgId || null, at: at || nowMs(), kind: kind, desc: desc, amount: Math.round(amount * 100) / 100, plan: plan || null, cycle: cycle || null, status: 'COMPLETED', demo: true };
    t.invoiceNo = invoiceNo(t); S.transactions.push(t); return t;
  }

  /* ---------- SESJA (demo: bez haseł) ---------- */
  /* Sesja demo: { id, persist, last }. persist = „Nie wylogowuj mnie”. Bez tego: wylogowanie po SESSION_IDLE_MINUTES bezczynności.
     W produkcji: bezpieczne ciasteczka sesyjne / tokeny odświeżania po stronie serwera. */
  var REMEMBER = 'mjw-konto-login', EXPIRED = 'mjw-konto-wygaslo';
  function readSession() {
    try { var raw = localStorage.getItem(SESSION); if (!raw) return null; if (raw.charAt(0) !== '{') return { id: raw, persist: true, last: Date.now() }; return JSON.parse(raw); } catch (e) { return null; }
  }
  function writeSession(s) { try { if (s) localStorage.setItem(SESSION, JSON.stringify(s)); else localStorage.removeItem(SESSION); } catch (e) {} }
  function sessionId() { var s = readSession(); return s ? s.id : null; }
  function currentUser() {
    var s = readSession(); if (!s) return null;
    var idle = ((S && S.config.SESSION_IDLE_MINUTES) || 30) * 60e3, now = Date.now();
    if (!s.persist && now - (s.last || 0) > idle) { writeSession(null); try { localStorage.setItem(EXPIRED, '1'); } catch (e) {} return null; }
    var u = findUser(s.id);
    if (!activeUser(u)) { writeSession(null); return null; }
    if (now - (s.last || 0) > 30e3) { s.last = now; writeSession(s); }
    return u;
  }
  function touch() { var s = readSession(); if (s && !s.persist && Date.now() - (s.last || 0) > 30e3 && currentUser()) { /* currentUser odświeżył czas */ } }
  if (global.addEventListener) ['pointerdown', 'keydown'].forEach(function (ev) { global.addEventListener(ev, touch, { passive: true, capture: true }); });
  function setSession(id, persist) { writeSession(id ? { id: id, persist: !!persist, last: Date.now() } : null); if (id) try { localStorage.removeItem(EXPIRED); } catch (e) {} emit(); }
  function sessionInfo() { var s = readSession(); return s ? { persist: !!s.persist, idleMinutes: (S.config.SESSION_IDLE_MINUTES || 30), last: s.last } : null; }
  function wasExpired() { try { var v = localStorage.getItem(EXPIRED) === '1'; localStorage.removeItem(EXPIRED); return v; } catch (e) { return false; } }
  function rememberedLogin() { try { return localStorage.getItem(REMEMBER) || ''; } catch (e) { return ''; } }
  function findByLogin(ident) {
    ident = String(ident || '').trim().toLowerCase(); if (!ident) return null;
    if (ident.indexOf('@') > 0) return S.users.find(function (x) { return x.email.toLowerCase() === ident; }) || null;
    return S.users.find(function (x) { return x.name.trim().toLowerCase() === ident; }) || null;
  }
  function login(ident, opts) {
    opts = opts || {};
    if (!String(ident || '').trim()) fail('Podaj login albo adres e-mail.');
    var u = findByLogin(ident);
    if (!u) fail('Nie ma konta z takim loginem ani adresem e-mail.');
    if (u.status === 'DELETED') fail('To konto zostało usunięte. Nie można się na nie zalogować.');
    if (u.status !== 'ACTIVE') fail('To konto jest nieaktywne. Skontaktuj się z administratorem.');
    try { if (opts.remember) localStorage.setItem(REMEMBER, String(ident).trim()); else if (opts.remember === false) localStorage.removeItem(REMEMBER); } catch (e) {}
    setSession(u.id, opts.persist); return u;
  }
  function logout() { setSession(null); }
  function nameTaken(name, except) { var n = String(name).trim().toLowerCase(); return S.users.some(function (x) { return x !== except && x.status !== 'DELETED' && x.name.trim().toLowerCase() === n; }); }
  function validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
  function register(data) {
    var name = String(data.name || '').trim(), email = String(data.email || '').trim().toLowerCase();
    if (name.length < 2) fail('Podaj nazwę użytkownika (min. 2 znaki).');
    if (!validEmail(email)) fail('Podaj poprawny adres e-mail.');
    if (String(data.password || '').length < 8) fail('Hasło musi mieć co najmniej 8 znaków.');
    if (!data.terms) fail('Zaakceptuj regulamin, aby założyć konto.');
    if (S.users.some(function (u) { return u.email.toLowerCase() === email; })) fail('Konto z tym adresem e-mail już istnieje. Zaloguj się.');
    if (name.indexOf('@') >= 0) fail('Nazwa użytkownika nie może zawierać znaku @.');
    if (nameTaken(name)) fail('Ta nazwa użytkownika jest już zajęta. Wybierz inną.');
    /* hasło NIE jest zapisywane – to wersja demonstracyjna */
    var biz = data.kind === 'business', company = String(data.company || '').trim();
    if (biz && company.length < 2) fail('Podaj nazwę firmy (min. 2 znaki).');
    var u = { id: nextId('USR'), publicId: newPublicId(), name: name, email: email, plan: PLAN.BASIC, platformRole: ROLE.USER, status: 'ACTIVE', createdAt: nowMs(), orgId: null, orgRole: ORG_ROLE.NONE, profile: { firstName: '', lastName: '', company: biz ? company.slice(0, 120) : '', phone: '', phoneType: biz ? 'business' : 'private' }, avatar: null };
    S.users.push(u);
    if (biz) {
      /* konto firmowe: organizacja + rola BUSINESS ADMIN + abonament BUSINESS (płatność symulowana) */
      var org = { id: nextId('ORG'), name: company.slice(0, 120), adminId: u.id, status: 'ACTIVE', createdAt: nowMs() };
      S.orgs.push(org);
      u.orgId = org.id; u.orgRole = ORG_ROLE.BUSINESS_ADMIN;   /* konto firmowe jest bezpłatne: BASIC, PRO po ulepszeniu planu */
      S.memberships.push({ id: nextId('MEM'), orgId: org.id, userId: u.id, role: ORG_ROLE.BUSINESS_ADMIN, status: 'ACTIVE', since: nowMs() });
      notify(u.id, 'Konto firmowe gotowe', 'Firma „' + org.name + '” została utworzona. Konto jest bezpłatne i daje dostęp do narzędzi BASIC. Aby korzystać z narzędzi PRO i przydzielać licencje pracownikom, ulepsz plan do BUSINESS w „Mój abonament”.');
      logActivity(u.id, 'Utworzono konto firmowe', org.name);
    } else notify(u.id, 'Twoje konto BASIC jest gotowe', 'Konto jest bezpłatne. Możesz od razu zapisywać efekty pracy w narzędziach.');
    S.notifications.push({ id: nextId('NOT'), userId: u.id, at: nowMs(), kind: 'MSG', title: 'Witaj w MJW Tools', body: 'Cieszymy się, że jesteś z nami. Zapisuj efekty pracy w narzędziach, wracaj do nich i edytuj je w dowolnym momencie. O nowych narzędziach dowiesz się tutaj jako pierwszy.', read: false });
    persist(); setSession(u.id, !!data.stay);
    var saved = consumePending();
    return { user: u, savedResult: saved };
  }

  /* ---------- LOGIKA DOSTĘPU (jedno centralne miejsce) ---------- */
  function membershipActive(u) {
    if (!u || !u.orgId) return false;
    var o = findOrg(u.orgId), m = S.memberships.find(function (x) { return x.userId === u.id && x.orgId === u.orgId; });
    return !!(o && o.status === 'ACTIVE' && m && m.status === 'ACTIVE');
  }
  function activeSub(userId) { return S.subscriptions.find(function (s) { return s.userId === userId && s.status === 'ACTIVE'; }) || null; }
  function licenseActive(l) { var n = nowMs(); return l.status === 'ACTIVE' && l.start <= n && (l.end == null || l.end > n); }
  function access(userOrId, toolId) {
    var u = typeof userOrId === 'string' ? findUser(userOrId) : userOrId, t = findTool(toolId);
    if (!isPublished(t)) return { level: 'NONE', sources: [] };                       /* 1 */
    var out = { level: 'BASIC', sources: [{ type: SRC.FREE, label: SRC_LABEL.FREE }] };   /* 2 */
    if (!activeUser(u)) return out;
    var sub = activeSub(u.id);
    if (sub && sub.plan === PLAN.PRO) out.sources.push({ type: SRC.SUBSCRIPTION, label: 'Abonament PRO', until: sub.cancelAtEnd ? sub.nextBill : null });   /* 3 */
    if (u.orgRole === ORG_ROLE.BUSINESS_ADMIN && membershipActive(u) && sub && sub.plan === PLAN.BUSINESS)
      out.sources.push({ type: SRC.SUBSCRIPTION, label: 'Konto BUSINESS ADMIN', until: sub.cancelAtEnd ? sub.nextBill : null });   /* 4 */
    S.licenses.forEach(function (l) {
      if (l.userId !== u.id || !licenseActive(l) || (l.toolId !== toolId && l.toolId !== '*')) return;
      if (l.source === SRC.INDIVIDUAL_LICENSE && !(sub && sub.plan === PLAN.PLUS)) return;   /* 5 */
      if (l.source === SRC.BUSINESS_LICENSE && !membershipActive(u)) return;               /* 6 */
      out.sources.push({ type: l.source, label: SRC_LABEL[l.source], until: l.end, licenseId: l.id });   /* 8 */
    });
    S.trials.forEach(function (tr) { if (tr.userId === u.id && tr.toolId === toolId && tr.status === 'ACTIVE' && tr.end > nowMs()) out.sources.push({ type: SRC.TRIAL, label: SRC_LABEL.TRIAL, until: tr.end }); });   /* 7 */
    if (out.sources.length > 1) out.level = 'PRO';   /* najwyższy poziom z dowolnego źródła */
    return out;
  }
  function hasFullPro(u) {
    var s = u && activeSub(u.id);
    if (s && s.plan === PLAN.PRO) return true;
    if (u && u.orgRole === ORG_ROLE.BUSINESS_ADMIN && s && s.plan === PLAN.BUSINESS && membershipActive(u)) return true;
    return false;
  }
  function trialState(u, toolId) {
    var t = findTool(toolId);
    if (!u || !activeUser(u) || !isPublished(t)) return 'UNAVAILABLE';
    var tr = S.trials.find(function (x) { return x.userId === u.id && x.toolId === toolId; });
    if (tr) return tr.status === 'ACTIVE' && tr.end > nowMs() ? 'ACTIVE' : 'EXPIRED';
    if (hasFullPro(u)) return 'UNAVAILABLE';
    if (u.plan === PLAN.PRO) return 'UNAVAILABLE';
    if (nowMs() - t.release > S.config.TRIAL_AVAILABILITY_DAYS * DAY) return 'UNAVAILABLE';
    return 'AVAILABLE';
  }
  function startTrial(toolId) {
    var u = currentUser(); if (!u) fail('Zaloguj się, aby rozpocząć bezpłatny test.');
    var st = trialState(u, toolId);
    if (st === 'ACTIVE') fail('Test tego narzędzia już trwa.');
    if (st === 'EXPIRED') fail('Ten test został już wykorzystany. Każde narzędzie można przetestować raz.');
    if (st !== 'AVAILABLE') fail('Bezpłatny test tego narzędzia nie jest teraz dostępny.');
    var tr = { id: nextId('TRI'), userId: u.id, toolId: toolId, start: nowMs(), end: nowMs() + S.config.TRIAL_DURATION_DAYS * DAY, status: 'ACTIVE', price: S.config.TRIAL_PRICE };
    S.trials.push(tr);
    notify(u.id, 'Rozpoczęto test PRO', 'Przez ' + S.config.TRIAL_DURATION_DAYS + ' dni masz pełny dostęp PRO do narzędzia ' + toolName(toolId) + '. Po teście nic nie zostanie naliczone.');
    persist(); return tr;
  }

  /* ---------- KOSZTY ---------- */
  function subscriptionCost(s) {
    if (s.plan === PLAN.PRO) return planPrice(PLAN.PRO, s.cycle);
    if (s.plan === PLAN.PLUS) {
      var n = S.licenses.filter(function (l) { return l.userId === s.userId && l.source === SRC.INDIVIDUAL_LICENSE && licenseActive(l); }).length;
      return planPrice(PLAN.PLUS, s.cycle, n);
    }
    if (s.plan === PLAN.BUSINESS) return orgCost(s.orgId).total;
    return 0;
  }
  function userMonthlyCost(u) {
    var s = u && activeSub(u.id); if (!s) return 0;
    if (s.plan === PLAN.BUSINESS) return orgCost(s.orgId).total;
    var c = subscriptionCost(s); return s.cycle === 'YEARLY' ? c / 12 : c;
  }
  function orgCost(orgId) {
    var c = S.config, o = findOrg(orgId);
    var paid = S.licenses.filter(function (l) {
      if (l.orgId !== orgId || l.source !== SRC.BUSINESS_LICENSE || !licenseActive(l)) return false;
      var u = findUser(l.userId); return activeUser(u) && membershipActive(u);
    });
    var paidOrg = o && o.status === 'ACTIVE' && S.subscriptions.some(function (s) { return s.orgId === orgId && s.plan === PLAN.BUSINESS && s.status === 'ACTIVE'; });
    if (!paidOrg) paid = [];   /* bez opłaconego BUSINESS licencje firmowe nie działają i nic nie kosztują */
    var adminFee = paidOrg ? c.BUSINESS_ADMIN_MONTHLY_PRICE + c.BUSINESS_BASE_MONTHLY_PRICE : 0;
    return { licenses: paid.length, licenseCost: paid.length * c.BUSINESS_TOOL_LICENSE_MONTHLY_PRICE, adminFee: adminFee, total: adminFee + paid.length * c.BUSINESS_TOOL_LICENSE_MONTHLY_PRICE };
  }

  /* ---------- WYNIKI (wyłącznie własne) ---------- */
  function requireUser() { var u = currentUser(); if (!u) fail('Zaloguj się, aby zapisywać wyniki.'); return u; }
  function myResults() { var u = currentUser(); if (!u) return []; return S.results.filter(function (r) { return r.ownerId === u.id; }); }
  function myResult(id) { var u = currentUser(); var r = S.results.find(function (x) { return x.id === id; }); if (!u || !r || r.ownerId !== u.id) fail('Nie masz dostępu do tego wyniku.'); return r; }
  function saveResult(data) {
    var u = requireUser(), t = findTool(data.toolId);
    if (!isPublished(t)) fail('Tego narzędzia nie można jeszcze używać.');
    var name = String(data.name || '').trim() || (t.name + ' – ' + new Date(nowMs()).toLocaleDateString('pl-PL'));
    var r = { id: nextId('RES'), ownerId: u.id, toolId: t.id, name: name.slice(0, 120), input: data.input || {}, output: data.output || {}, settings: data.settings || {}, toolVersion: '2026.12',
      tier: access(u, t.id).level, fav: false, createdAt: nowMs(), modifiedAt: nowMs() };
    if (t.id === 'qr') r.shortCode = newShortCode();
    S.results.push(r); logActivity(u.id, 'Zapisano wynik', r.name); persist(); return r;
  }
  /* Kody dynamiczne: kod QR zapisany na koncie wskazuje stały adres /q/?k=KOD, a ten prowadzi do aktualnej treści.
     Dzięki temu zmiana linku lub wizytówki nie zmienia wydrukowanego kodu. */
  function newShortCode() {
    var A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s;
    do { s = ''; for (var i = 0; i < 7; i++) { var n; try { var a = new Uint32Array(1); crypto.getRandomValues(a); n = a[0]; } catch (e) { n = Math.floor(Math.random() * 1e9); } s += A[n % A.length]; } }
    while (S.results.some(function (r) { return r.shortCode === s; }));
    return s;
  }
  function resolveShortCode(code) {   /* publiczne: zwraca tylko to, co i tak jest zakodowane w kodzie QR */
    code = String(code || '').trim().toUpperCase();
    var r = S.results.find(function (x) { return x.toolId === 'qr' && x.shortCode === code; });
    if (!r) return null;
    var st = (r.input && r.input.qrgen2) || {}, owner = findUser(r.ownerId);
    if (!activeUser(owner)) return { disabled: true };
    r.scans = (r.scans || 0) + 1; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    return { type: st.type, vals: (st.vals || {})[st.type] || {} };
  }
  function updateResult(id, patch) {
    var r = myResult(id), u = currentUser();
    if (patch.input && r.tier === 'PRO' && access(u, r.toolId).level !== 'PRO') fail('Ten wynik powstał w wersji PRO. Bez dostępu PRO zapisz zmiany jako nowy wynik, a oryginał zostanie bez zmian.');
    ['name', 'input', 'output', 'settings', 'fav', 'folder'].forEach(function (k) { if (k in patch) r[k] = k === 'name' ? String(patch.name).trim().slice(0, 120) || r.name : patch[k]; });
    if (patch.input) r.tier = access(u, r.toolId).level;
    r.modifiedAt = nowMs(); persist(); return r;
  }
  function duplicateResult(id) { var r = myResult(id); var c = clone(r); c.id = nextId('RES'); if (c.shortCode) { c.shortCode = newShortCode(); c.scans = 0; } c.name = (r.name + ' (kopia)').slice(0, 120); c.fav = false; c.createdAt = c.modifiedAt = nowMs(); S.results.push(c); persist(); return c; }
  function deleteResult(id) { var r = myResult(id); S.results = S.results.filter(function (x) { return x !== r; }); persist(); }

  /* oczekujący wynik gościa: zapisany po rejestracji */
  function setPending(data) { try { localStorage.setItem(PENDING, JSON.stringify(Object.assign({ at: Date.now() }, data))); } catch (e) {} }
  function getPending() { try { var p = JSON.parse(localStorage.getItem(PENDING)); return p && Date.now() - p.at < 864e5 ? p : null; } catch (e) { return null; } }
  function consumePending() { var p = getPending(); try { localStorage.removeItem(PENDING); } catch (e) {} if (!p || !currentUser()) return null; try { return saveResult(p); } catch (e) { return null; } }
  function requestOpen(resultId, mode) { var r = myResult(resultId); try { localStorage.setItem(OPEN, JSON.stringify({ id: r.id, toolId: r.toolId, mode: mode || 'edit', at: Date.now() })); } catch (e) {} return findTool(r.toolId).url; }

  /* ---------- ULUBIONE, OBSERWOWANIE, POWIADOMIENIA ---------- */
  function toggleFollow(toolId) { var u = requireUser(); var a = S.follows[u.id] = S.follows[u.id] || []; var i = a.indexOf(toolId); if (i < 0) a.push(toolId); else a.splice(i, 1); persist(); }
  function myNotifications() { var u = currentUser(); return u ? S.notifications.filter(function (n) { return n.userId === u.id; }).sort(function (a, b) { return b.at - a.at; }) : []; }
  function markRead(id) { var u = requireUser(); S.notifications.forEach(function (n) { if (n.userId === u.id && (id == null || n.id === id)) n.read = true; }); persist(); }
  function logActivity(userId, what, detail) { S.activity.push({ id: nextId('ACT'), userId: userId, at: nowMs(), what: what, detail: detail || '' }); if (S.activity.length > 400) S.activity.splice(0, S.activity.length - 400); }
  function updateProfile(patch) {
    var u = requireUser();
    if ('name' in patch) { var n = String(patch.name).trim(); if (n.length < 2) fail('Nazwa użytkownika musi mieć min. 2 znaki.'); u.name = n.slice(0, 80); }
    if ('email' in patch) { var e = String(patch.email).trim().toLowerCase(); if (!validEmail(e)) fail('Podaj poprawny adres e-mail.'); if (S.users.some(function (x) { return x !== u && x.email.toLowerCase() === e; })) fail('Ten adres e-mail jest już zajęty.'); u.email = e; }
    persist(); return u;
  }

  /* ---------- RODZAJ KONTA DO WYŚWIETLANIA ----------
     Opłacony plan ma pierwszeństwo. Bez niego licencje administracyjne (ADMIN_GRANT) zmieniają oznaczenie:
     wszystkie narzędzia -> PRO, wybrane -> PLUS (decyzja właściciela 9.12.2026). Kwota 0 zł, cykl bezpłatny. */
  function effectivePlan(u) {
    if (!u) return { label: 'GUEST', plan: 'GUEST', source: 'FREE' };
    var sub = activeSub(u.id);
    if (sub) return { label: sub.plan === PLAN.BUSINESS ? 'BUSINESS ADMIN' : sub.plan, plan: sub.plan, source: 'PAID', sub: sub };
    if (u.orgRole === ORG_ROLE.BUSINESS_MEMBER) return { label: 'BUSINESS MEMBER', plan: 'BUSINESS MEMBER', source: 'ORG' };
    var grants = S.licenses.filter(function (l) { return l.userId === u.id && l.source === SRC.ADMIN_GRANT && licenseActive(l); });
    var all = grants.filter(function (l) { return l.toolId === '*'; });
    var until = function (ls) { return ls.some(function (l) { return l.end == null; }) ? null : Math.max.apply(null, ls.map(function (l) { return l.end; })); };
    if (all.length) return { label: 'PRO', plan: PLAN.PRO, source: 'GRANT', until: until(all), tools: ['*'], grants: all };
    if (grants.length) return { label: 'PLUS', plan: PLAN.PLUS, source: 'GRANT', until: until(grants), tools: grants.map(function (l) { return l.toolId; }), grants: grants };
    return { label: 'BASIC', plan: PLAN.BASIC, source: 'FREE', firm: u.orgRole === ORG_ROLE.BUSINESS_ADMIN };
  }

  /* ---------- CENY PLANÓW ---------- */
  function planPrice(plan, cycle, nTools) {
    var c = S.config, disc = 1 - (c.ANNUAL_DISCOUNT_PERCENT || 0) / 100, n = nTools || 0;
    if (plan === PLAN.PRO) return cycle === 'YEARLY' ? Math.round(c.PRO_YEARLY_PRICE * disc * 100) / 100 : c.PRO_MONTHLY_PRICE;
    if (plan === PLAN.PLUS) return cycle === 'YEARLY' ? Math.round(n * c.PLUS_TOOL_YEARLY_PRICE * disc * 100) / 100 : n * c.PLUS_TOOL_MONTHLY_PRICE;
    if (plan === PLAN.BUSINESS) return c.BUSINESS_ADMIN_MONTHLY_PRICE + c.BUSINESS_BASE_MONTHLY_PRICE;
    return 0;
  }

  /* ---------- ZAKUP, ZMIANA CYKLU, WYPOWIEDZENIE (płatności symulowane) ---------- */
  var busy = false;
  function purchase(o) {
    if (busy) fail('Trwa poprzednia operacja.');   /* ochrona przed podwójnym wykonaniem */
    busy = true;
    try {
      var u = requireUser(), plan = o.plan, cycle = o.cycle === 'YEARLY' && plan !== PLAN.BUSINESS ? 'YEARLY' : 'MONTHLY', cur = activeSub(u.id);
      if ([PLAN.PLUS, PLAN.PRO, PLAN.BUSINESS].indexOf(plan) < 0) fail('Nieznany plan.');
      if (u.orgRole === ORG_ROLE.BUSINESS_MEMBER) fail('Twoje konto należy do firmy. O dostęp PRO poproś administratora firmy.');
      if (cur && cur.plan === plan && plan !== PLAN.PLUS) fail('Masz już plan ' + plan + '.');
      if (plan === PLAN.PRO && u.orgRole === ORG_ROLE.BUSINESS_ADMIN && cur && cur.plan === PLAN.BUSINESS) fail('Jako administrator firmy masz już pełny dostęp PRO.');
      var tools = [];
      if (plan === PLAN.PLUS) {
        tools = (o.tools || []).filter(function (id, i, a) { return a.indexOf(id) === i && isPublished(findTool(id)); });
        var owned = S.licenses.filter(function (l) { return l.userId === u.id && l.source === SRC.INDIVIDUAL_LICENSE && licenseActive(l); }).map(function (l) { return l.toolId; });
        if (cur && cur.plan === PLAN.PLUS) tools = tools.filter(function (t) { return owned.indexOf(t) < 0; });
        if (!tools.length) fail(cur && cur.plan === PLAN.PLUS ? 'Wybierz narzędzie, którego jeszcze nie masz w planie PLUS.' : 'Wybierz co najmniej jedno narzędzie PRO.');
      }
      var company = String(o.company || '').trim();
      if (plan === PLAN.BUSINESS && !u.orgId && company.length < 2) fail('Podaj nazwę firmy (min. 2 znaki).');
      /* dodanie narzędzi do istniejącego PLUS */
      if (plan === PLAN.PLUS && cur && cur.plan === PLAN.PLUS) {
        tools.forEach(function (t) { addPlusLicense(u.id, t); });
        var add = cur.cycle === 'YEARLY' ? planPrice(PLAN.PLUS, 'YEARLY', tools.length) : planPrice(PLAN.PLUS, 'MONTHLY', tools.length);
        var tx = addTrx(u.id, null, 'ZAKUP', 'Dodanie do PLUS: ' + tools.map(toolName).join(', '), add, PLAN.PLUS, cur.cycle);
        notify(u.id, 'Dodano narzędzia do PLUS', 'Masz teraz PRO w: ' + tools.map(toolName).join(', ') + '. Płatność zasymulowana.');
        persist(); return { sub: cur, transaction: tx };
      }
      /* zmiana planu: stary kończy się od razu, bez podwójnej opłaty */
      if (cur) { cur.status = 'REPLACED'; cur.end = nowMs(); if (cur.plan === PLAN.PLUS) S.licenses.forEach(function (l) { if (l.userId === u.id && l.source === SRC.INDIVIDUAL_LICENSE && l.status === 'ACTIVE') { l.status = 'INACTIVE'; l.end = nowMs(); } }); }
      var orgId = u.orgId;
      if (plan === PLAN.BUSINESS && !orgId) {
        var org = { id: nextId('ORG'), name: company.slice(0, 120), adminId: u.id, status: 'ACTIVE', createdAt: nowMs() };
        S.orgs.push(org); orgId = org.id; u.orgId = org.id; u.orgRole = ORG_ROLE.BUSINESS_ADMIN;
        S.memberships.push({ id: nextId('MEM'), orgId: org.id, userId: u.id, role: ORG_ROLE.BUSINESS_ADMIN, status: 'ACTIVE', since: nowMs() });
        if (!u.profile.company) u.profile.company = org.name;
      }
      var s = { id: nextId('SUB'), userId: u.id, plan: plan, cycle: cycle, status: 'ACTIVE', start: nowMs(), nextBill: nowMs() + (cycle === 'YEARLY' ? 365 : 30) * DAY, cancelAtEnd: false, nextCycle: null, orgId: plan === PLAN.BUSINESS ? orgId : null };
      S.subscriptions.push(s);
      u.plan = plan;
      if (plan === PLAN.PLUS) tools.forEach(function (t) { addPlusLicense(u.id, t); });
      var amount = plan === PLAN.BUSINESS ? orgCost(orgId).total : planPrice(plan, cycle, tools.length);
      var tx2 = addTrx(u.id, s.orgId, 'ZAKUP', 'Zakup ' + plan + ' (' + (cycle === 'YEARLY' ? 'rok' : 'miesiąc') + ')' + (tools.length ? ': ' + tools.map(toolName).join(', ') : ''), amount, plan, cycle);
      notify(u.id, 'Plan ' + plan + ' aktywny', 'Płatność zasymulowana, nic nie zostało pobrane. Plan odnowi się automatycznie ' + new Date(s.nextBill).toLocaleDateString('pl-PL') + '.');
      logActivity(u.id, 'Zakup planu', plan);
      persist(); return { sub: s, transaction: tx2 };
    } finally { busy = false; }
  }
  function addPlusLicense(userId, toolId) {
    var dup = S.licenses.find(function (l) { return l.userId === userId && l.toolId === toolId && l.source === SRC.INDIVIDUAL_LICENSE && licenseActive(l); });
    if (dup) return dup;
    var l = { id: nextId('LIC'), userId: userId, toolId: toolId, source: SRC.INDIVIDUAL_LICENSE, payerId: userId, orgId: null, price: S.config.PLUS_TOOL_MONTHLY_PRICE, status: 'ACTIVE', start: nowMs(), end: null, grantedBy: null, reason: '' };
    S.licenses.push(l); return l;
  }
  function setNextCycle(cycle) {
    var u = requireUser(), s = activeSub(u.id);
    if (!s || (s.plan !== PLAN.PLUS && s.plan !== PLAN.PRO)) fail('Rozliczenie roczne jest dostępne dla planów PLUS i PRO.');
    if (cycle !== 'YEARLY' && cycle !== 'MONTHLY') fail('Nieznany cykl.');
    s.nextCycle = cycle === s.cycle ? null : cycle;
    notify(u.id, 'Zmiana rozliczenia', s.nextCycle ? 'Od ' + new Date(s.nextBill).toLocaleDateString('pl-PL') + ' plan będzie rozliczany ' + (cycle === 'YEARLY' ? 'rocznie (z rabatem ' + S.config.ANNUAL_DISCOUNT_PERCENT + '%)' : 'miesięcznie') + '.' : 'Rozliczenie zostaje bez zmian.');
    persist(); return s;
  }
  function cancelPlan() {
    var u = requireUser(), s = activeSub(u.id);
    if (!s) fail('Nie masz płatnego planu.');
    if (s.cancelAtEnd) fail('Plan jest już wypowiedziany.');
    s.cancelAtEnd = true;
    notify(u.id, 'Plan wypowiedziany', 'Plan ' + s.plan + ' działa do ' + new Date(s.nextBill).toLocaleDateString('pl-PL') + '. Potem wrócisz do BASIC. Zapisane efekty zostają.');
    persist(); return s;
  }
  function undoCancel() { var u = requireUser(), s = activeSub(u.id); if (!s || !s.cancelAtEnd) fail('Plan nie jest wypowiedziany.'); s.cancelAtEnd = false; persist(); return s; }
  function myInvoices() {
    var u = currentUser(); if (!u) return [];
    var from = nowMs() - 183 * DAY;
    return S.transactions.filter(function (t) { return (t.userId === u.id || (u.orgRole === ORG_ROLE.BUSINESS_ADMIN && t.orgId && t.orgId === u.orgId)) && t.amount > 0 && t.at >= from && t.at <= nowMs(); }).sort(function (a, b) { return b.at - a.at; });
  }
  function myTransactions() { var u = currentUser(); if (!u) return []; return S.transactions.filter(function (t) { return t.userId === u.id || (u.orgRole === ORG_ROLE.BUSINESS_ADMIN && t.orgId && t.orgId === u.orgId); }).sort(function (a, b) { return b.at - a.at; }); }
  function invoiceHtml(txId) {
    var u = requireUser(), t = myInvoices().find(function (x) { return x.id === txId; });
    if (!t) fail('Nie masz dostępu do tej faktury.');
    var p = u.profile || {}, org = u.orgId ? findOrg(u.orgId) : null, net = t.amount / 1.23, vat = t.amount - net;
    function e(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
    function m(n) { return n.toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł'; }
    var buyer = [org ? org.name : (p.company || ''), [p.firstName, p.lastName].filter(Boolean).join(' ') || u.name, u.email, p.phone ? p.phone + ' (' + (p.phoneType === 'business' ? 'służbowy' : 'prywatny') + ')' : ''].filter(Boolean);
    return '<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>' + e(t.invoiceNo) + '</title><style>body{font:15px/1.5 "Century Gothic","Avenir Next",system-ui,sans-serif;color:#111;max-width:760px;margin:40px auto;padding:0 24px}h1{font:400 34px/1.1 Impact,"Arial Black",sans-serif;letter-spacing:.02em;margin:0 0 4px}.demo{border:2px solid #FCBA63;background:#FFF4E6;border-radius:10px;padding:10px 14px;margin:18px 0;font-weight:700}table{width:100%;border-collapse:collapse;margin:18px 0}th,td{padding:10px 8px;border-bottom:1px solid #DCDDD8;text-align:left}td.n,th.n{text-align:right;white-space:nowrap}.g{display:grid;grid-template-columns:1fr 1fr;gap:24px}.s{color:#5D635F;font-size:13px}</style></head><body>' +
      '<h1>FAKTURA ' + e(t.invoiceNo) + '</h1><div class="s">Data wystawienia: ' + new Date(t.at).toLocaleDateString('pl-PL') + ' · Numer konta klienta: ' + e(u.publicId) + '</div>' +
      '<div class="demo">DOKUMENT DEMONSTRACYJNY – prototyp MJW Tools. To nie jest faktura VAT i nie dokumentuje żadnej płatności.</div>' +
      '<div class="g"><div><b>Sprzedawca</b><br>MJW Tools (dane przykładowe)<br>mjwtools.pl</div><div><b>Nabywca</b><br>' + buyer.map(e).join('<br>') + '</div></div>' +
      '<table><thead><tr><th>Usługa</th><th class="n">Netto</th><th class="n">VAT 23%</th><th class="n">Brutto</th></tr></thead><tbody><tr><td>' + e(t.desc) + '</td><td class="n">' + m(net) + '</td><td class="n">' + m(vat) + '</td><td class="n">' + m(t.amount) + '</td></tr></tbody></table>' +
      '<p><b>Do zapłaty: ' + m(t.amount) + '</b> · Status: opłacono (symulacja)</p><p class="s">Ceny w prototypie są przykładowe. Sposób prezentacji cen netto i brutto zostanie ustalony w wersji produkcyjnej.</p></body></html>';
  }

  /* ---------- PROFIL ---------- */
  function updateProfileFull(o) {
    var u = requireUser(), p = u.profile = u.profile || {};
    if ('name' in o) { var n = String(o.name).trim(); if (n.length < 2) fail('Nazwa użytkownika musi mieć min. 2 znaki.'); if (n.indexOf('@') >= 0) fail('Nazwa użytkownika nie może zawierać znaku @.'); if (nameTaken(n, u)) fail('Ta nazwa użytkownika jest już zajęta.'); u.name = n.slice(0, 80); }
    ['firstName', 'lastName', 'company'].forEach(function (k) { if (k in o) p[k] = String(o[k] || '').trim().slice(0, 120); });
    if ('phone' in o) { var ph = String(o.phone || '').trim(); if (ph && !/^[+0-9 ()-]{6,20}$/.test(ph)) fail('Numer telefonu może zawierać cyfry, spacje, „+”, „-” i nawiasy (6–20 znaków).'); p.phone = ph; }
    if ('phoneType' in o) p.phoneType = o.phoneType === 'business' ? 'business' : 'private';
    if ('marketingEmail' in o) { var was = !!p.marketingEmail; p.marketingEmail = !!o.marketingEmail; if (was !== p.marketingEmail) p.marketingEmailAt = nowMs(); }
    persist(); return u;
  }
  function changeEmail(email) {
    var u = requireUser(), e = String(email || '').trim().toLowerCase();
    if (!validEmail(e)) fail('Podaj poprawny adres e-mail.');
    if (S.users.some(function (x) { return x !== u && x.email.toLowerCase() === e; })) fail('Ten adres e-mail jest już zajęty.');
    if (e === u.email) fail('To jest Twój obecny adres.');
    u.email = e; notify(u.id, 'Zmieniono adres e-mail', 'Nowy adres: ' + e + '. W wersji produkcyjnej wyślemy link potwierdzający.'); persist(); return u;
  }
  function changePassword(oldP, newP, rep) {
    var u = requireUser();
    if (!String(oldP || '').length) fail('Podaj obecne hasło.');
    if (String(newP || '').length < 8) fail('Nowe hasło musi mieć co najmniej 8 znaków.');
    if (newP !== rep) fail('Nowe hasła nie są takie same.');
    if (newP === oldP) fail('Nowe hasło musi być inne niż obecne.');
    u.passwordChangedAt = nowMs();   /* demo: hasło nie jest zapisywane */
    notify(u.id, 'Zmieniono hasło', 'Hasło do konta zostało zmienione.'); persist(); return true;
  }
  function setAvatar(dataUrl) {
    var u = requireUser();
    if (dataUrl != null && !/^data:image\/(png|jpeg|webp);base64,/.test(dataUrl)) fail('Nieobsługiwany format obrazka.');
    if (dataUrl && dataUrl.length > 120000) fail('Obrazek jest za duży.');
    u.avatar = dataUrl || null; persist(); return u;
  }
  function trackUse(toolId) { var u = currentUser(); if (!u || !findTool(toolId)) return; var m = S.usage[u.id] = S.usage[u.id] || {}; var first = !m[toolId]; m[toolId] = nowMs(); if (first) persist(); else try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function myUsedTools() { var u = currentUser(); if (!u) return []; var m = S.usage[u.id] || {}, ids = Object.keys(m); myResults().forEach(function (r) { if (ids.indexOf(r.toolId) < 0) ids.push(r.toolId); }); return ids.filter(findTool).sort(function (a, b) { return (m[b] || 0) - (m[a] || 0); }); }

  /* ---------- ULUBIONE (wspólne z paskiem na stronie głównej) ---------- */
  function favGet() { try { var v = JSON.parse(localStorage.getItem(FAV)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function favSet(ids) { var clean = []; (ids || []).forEach(function (x) { if (typeof x === 'string' && clean.indexOf(x) < 0) clean.push(x); }); try { localStorage.setItem(FAV, JSON.stringify(clean)); } catch (e) {} emit(); return clean; }
  function favToggle(id) { var a = favGet(), i = a.indexOf(id); if (i < 0) a.push(id); else a.splice(i, 1); try { localStorage.setItem(FAV, JSON.stringify(a)); } catch (e) {} emit(); }

  /* ---------- ADMINISTRACJA PLATFORMĄ ---------- */
  function isPlatformAdmin(u) { return activeUser(u) && (u.platformRole === ROLE.ADMIN || u.platformRole === ROLE.OWNER); }
  function isOwner(u) { return activeUser(u) && u.platformRole === ROLE.OWNER; }
  function requireAdmin() { var a = currentUser(); if (!isPlatformAdmin(a)) fail('Brak uprawnień: ta operacja wymaga roli ADMIN lub OWNER.'); return a; }
  function requireOwner() { var a = currentUser(); if (!isOwner(a)) fail('Brak uprawnień: tę operację może wykonać tylko OWNER.'); return a; }
  /* Czego administrator może dotknąć: zwraca listę dozwolonych operacji wobec konta */
  function allowedOps(actor, target) {
    var ops = [];
    if (!isPlatformAdmin(actor) || !target) return ops;
    var owner = isOwner(actor), tOwner = target.platformRole === ROLE.OWNER, tAdmin = target.platformRole === ROLE.ADMIN;
    if (target.status === 'DELETED') { if (owner && !tOwner) ops.push('RESTORE'); return ops; }
    if (tOwner) return ops;                                       /* OWNER jest chroniony */
    ops.push('GRANT_LICENSE', 'REVOKE_LICENSE');
    if (!tAdmin && target.status === 'ACTIVE') ops.push('GRANT_ADMIN');
    if (tAdmin && owner) ops.push('REVOKE_ADMIN');
    if (!tAdmin || owner) {
      if (target.status === 'ACTIVE') ops.push('DEACTIVATE'); else ops.push('ACTIVATE');
      if (target.id !== actor.id) ops.push('DELETE');
    }
    return ops;
  }
  function requireOp(op, targetId) {
    var a = requireAdmin(), t = findUser(targetId);
    if (!t) fail('Nie znaleziono konta ' + targetId + '.');
    if (t.platformRole === ROLE.OWNER && op !== 'GRANT_LICENSE') fail('Konto OWNER jest chronione. Tej operacji nie można wykonać.');
    if (allowedOps(a, t).indexOf(op) < 0) fail('Brak uprawnień do tej operacji na koncie ' + t.id + '.');
    return { actor: a, target: t };
  }
  function audit(actor, target, type, before, after, reason) {
    S.audit.unshift({ id: nextId('OP'), adminId: actor.id, adminName: actor.name, targetId: target ? target.id : '—', type: type, at: nowMs(), before: before, after: after, reason: reason || '' });
  }
  function publicUser(u) {   /* tylko dane potrzebne do zarządzania kontem – bez wyników, haseł i danych z narzędzi */
    var org = u.orgId ? findOrg(u.orgId) : null;
    return { id: u.id, publicId: u.publicId, name: u.name, email: u.email, plan: u.plan, accountLabel: (function (e) { return e.label === 'BUSINESS ADMIN' ? 'BUSINESS' : e.label; })(effectivePlan(u)), accountSource: effectivePlan(u).source,
      platformRole: u.platformRole, orgRole: u.orgRole, orgId: u.orgId, orgName: org ? org.name : '', status: u.status, protected: u.platformRole === ROLE.OWNER,
      roleLabel: u.platformRole !== ROLE.USER ? u.platformRole : u.orgRole === ORG_ROLE.BUSINESS_ADMIN ? 'BUSINESS ADMIN' : u.orgRole === ORG_ROLE.BUSINESS_MEMBER ? 'BUSINESS MEMBER' : 'USER' };
  }
  function adminUsers() { requireAdmin(); return S.users.map(publicUser); }
  function adminLicenses(userId) { requireAdmin(); return S.licenses.filter(function (l) { return l.userId === userId; }).map(clone); }
  function adminTrials(userId) { requireAdmin(); return S.trials.filter(function (t) { return t.userId === userId; }).map(clone); }
  function adminStats() {
    requireAdmin();
    var live = S.users.filter(function (u) { return u.status !== 'DELETED'; });
    function cnt(f) { return live.filter(f).length; }
    return {
      total: live.length, basic: cnt(function (u) { return u.plan === PLAN.BASIC && u.orgRole === ORG_ROLE.NONE; }), plus: cnt(function (u) { return u.plan === PLAN.PLUS; }), pro: cnt(function (u) { return u.plan === PLAN.PRO; }),
      orgs: S.orgs.filter(function (o) { return o.status === 'ACTIVE'; }).length, members: cnt(function (u) { return u.orgRole === ORG_ROLE.BUSINESS_MEMBER; }),
      admins: cnt(function (u) { return u.platformRole !== ROLE.USER; }), active: cnt(function (u) { return u.status === 'ACTIVE'; }), inactive: cnt(function (u) { return u.status !== 'ACTIVE'; }),
      deleted: S.users.length - live.length,
      paid: S.licenses.filter(function (l) { return licenseActive(l) && (l.source === SRC.INDIVIDUAL_LICENSE || l.source === SRC.BUSINESS_LICENSE); }).length,
      grants: S.licenses.filter(function (l) { return licenseActive(l) && l.source === SRC.ADMIN_GRANT; }).length,
      trials: S.trials.filter(function (t) { return t.status === 'ACTIVE' && t.end > nowMs(); }).length
    };
  }
  function grantLicense(targetId, opts) {
    var x = requireOp('GRANT_LICENSE', targetId), tools = opts.all ? ['*'] : (opts.tools || []);
    if (!tools.length) fail('Wybierz co najmniej jedno narzędzie albo „wszystkie narzędzia”.');
    tools.forEach(function (id) { if (id !== '*' && !findTool(id)) fail('Nieznane narzędzie: ' + id); });
    var start = opts.start || nowMs(), end = opts.indefinite ? null : opts.end;
    if (!opts.indefinite && !(end > start)) fail('Data zakończenia musi być późniejsza niż data rozpoczęcia.');
    var made = [];
    tools.forEach(function (toolId) {
      var dup = S.licenses.find(function (l) { return l.userId === targetId && l.toolId === toolId && l.source === SRC.ADMIN_GRANT && l.status === 'ACTIVE'; });
      if (dup) { dup.end = end; dup.start = Math.min(dup.start, start); dup.reason = opts.reason || dup.reason; made.push(dup); return; }   /* bez duplikatów */
      var l = { id: nextId('LIC'), userId: targetId, toolId: toolId, source: SRC.ADMIN_GRANT, payerId: null, orgId: null, price: S.config.ADMIN_GRANT_PRICE, status: 'ACTIVE', start: start, end: end, grantedBy: x.actor.id, reason: String(opts.reason || '').slice(0, 200) };
      S.licenses.push(l); made.push(l);
    });
    audit(x.actor, x.target, 'Przydzielenie licencji ADMIN_GRANT', 'brak', made.map(function (l) { return toolName(l.toolId); }).join(', ') + (end ? ' do ' + new Date(end).toLocaleDateString('pl-PL') : ' bezterminowo'), opts.reason);
    notify(targetId, 'Otrzymujesz dostęp PRO', 'Administrator platformy przydzielił Ci bezpłatną licencję PRO: ' + made.map(function (l) { return toolName(l.toolId); }).join(', ') + '. Twój rodzaj konta się nie zmienia, nic nie płacisz.');
    persist(); return made;
  }
  function revokeLicense(licenseId, reason) {
    var l = S.licenses.find(function (x) { return x.id === licenseId; }); if (!l) fail('Nie znaleziono licencji.');
    var x = requireOp('REVOKE_LICENSE', l.userId);
    if (l.status !== 'ACTIVE') fail('Ta licencja nie jest aktywna.');
    var before = SRC_LABEL[l.source] + ' · ' + toolName(l.toolId) + ' · ACTIVE';
    l.status = 'REVOKED'; l.end = nowMs(); l.revokedBy = x.actor.id;
    audit(x.actor, x.target, 'Odebranie licencji', before, 'REVOKED', reason);
    notify(l.userId, 'Odebrano licencję', 'Licencja „' + SRC_LABEL[l.source] + '” w narzędziu ' + toolName(l.toolId) + ' została odebrana. Zapisane wyniki zostają.');
    if (l.orgId) { var o = findOrg(l.orgId); if (o) notify(o.adminId, 'Zmiana licencji w organizacji', 'Administrator platformy odebrał licencję ' + toolName(l.toolId) + ' użytkownikowi ' + x.target.name + '. Prognozowany koszt zmalał o ' + money(l.price) + ' miesięcznie.'); }
    persist(); return l;
  }
  function grantAdminRole(targetId, reason) {
    var x = requireOp('GRANT_ADMIN', targetId);
    x.target.platformRole = ROLE.ADMIN;
    audit(x.actor, x.target, 'Nadanie roli ADMIN', 'USER', 'ADMIN', reason);
    notify(targetId, 'Masz rolę ADMIN', 'Otrzymujesz dostęp do panelu „Administracja platformą”. Twój abonament się nie zmienia.');
    persist();
  }
  function revokeAdminRole(targetId, reason) {
    var x = requireOp('REVOKE_ADMIN', targetId);
    x.target.platformRole = ROLE.USER;
    audit(x.actor, x.target, 'Odebranie roli ADMIN', 'ADMIN', 'USER', reason);
    notify(targetId, 'Odebrano rolę ADMIN', 'Nie masz już dostępu do panelu administracji. Abonament, wyniki i licencje zostają bez zmian.');
    persist();
  }
  function setActive(targetId, active, reason) {
    var x = requireOp(active ? 'ACTIVATE' : 'DEACTIVATE', targetId), before = x.target.status;
    x.target.status = active ? 'ACTIVE' : 'INACTIVE';
    S.memberships.forEach(function (m) { if (m.userId === targetId) m.status = active ? 'ACTIVE' : 'INACTIVE'; });
    audit(x.actor, x.target, active ? 'Aktywowanie konta' : 'Dezaktywowanie konta', before, x.target.status, reason);
    persist();
  }
  function softDelete(targetId, confirmWord, reason) {
    var x = requireOp('DELETE', targetId);
    if (String(confirmWord || '').trim().toUpperCase() !== 'USUŃ') fail('Aby potwierdzić, wpisz słowo USUŃ.');
    var before = x.target.status;
    x.target.status = 'DELETED'; x.target.deletedAt = nowMs(); x.target.deletedBy = x.actor.id;
    S.memberships.forEach(function (m) { if (m.userId === targetId) m.status = 'INACTIVE'; });   /* organizacja i inne konta zostają */
    var sub = activeSub(targetId); if (sub) { sub.status = 'SUSPENDED'; sub.suspendedAt = nowMs(); }  /* przestaje generować prognozowane koszty */
    if (sessionId() === targetId) setSession(null);
    audit(x.actor, x.target, 'Usunięcie konta (SOFT DELETE)', before, 'DELETED', reason);
    persist();
  }
  function restoreAccount(targetId, reason) {
    var a = requireOwner(), t = findUser(targetId);
    if (!t || t.status !== 'DELETED') fail('To konto nie jest usunięte.');
    t.status = 'ACTIVE'; delete t.deletedAt;
    S.memberships.forEach(function (m) { if (m.userId === targetId) m.status = 'ACTIVE'; });
    /* przywrócenie NIE reaktywuje płatnych zobowiązań */
    S.subscriptions.forEach(function (s) { if (s.userId === targetId && s.status === 'SUSPENDED') { s.status = 'CANCELLED'; } });
    if (t.plan !== PLAN.BASIC && !activeSub(targetId)) t.plan = PLAN.BASIC;
    S.licenses.forEach(function (l) { if (l.userId === targetId && l.status === 'ACTIVE' && (l.source === SRC.INDIVIDUAL_LICENSE)) { l.status = 'INACTIVE'; } });
    audit(a, t, 'Przywrócenie konta', 'DELETED', 'ACTIVE', reason);
    notify(targetId, 'Konto przywrócone', 'Twoje konto zostało przywrócone. Płatne abonamenty nie zostały wznowione automatycznie.');
    persist();
  }
  function adminAudit() { var a = requireAdmin(); return isOwner(a) ? S.audit.slice() : S.audit.filter(function (e) { return e.adminId === a.id; }); }
  function updatePricing(patch, reason) {
    var a = requireOwner(), before = {}, after = {};
    Object.keys(patch).forEach(function (k) {
      if (!(k in DEFAULT_CONFIG)) fail('Nieznany parametr: ' + k);
      var v = Number(patch[k]); if (!isFinite(v) || v < 0) fail('Wartość ' + k + ' musi być liczbą ≥ 0.');
      if (S.config[k] !== v) { before[k] = S.config[k]; after[k] = v; S.config[k] = v; }
    });
    if (Object.keys(after).length) audit(a, null, 'Zmiana konfiguracji cenowej', JSON.stringify(before), JSON.stringify(after), reason);
    persist();
  }

  /* ---------- CENTRUM TESTOWANIA (tylko dane demonstracyjne, poza uprawnieniami ADMIN) ---------- */
  var demo = {
    switchTo: function (id) { var u = findUser(id); if (!u) fail('Brak konta.'); if (u.status === 'DELETED') fail('Konto usunięte – nie można się zalogować.'); if (u.status !== 'ACTIVE') fail('Konto nieaktywne – nie można się zalogować.'); setSession(id, true); },
    guest: function () { setSession(null); },
    users: function () { return S.users.map(publicUser); },
    reset: function () { var sid = sessionId(); seed(); if (sid && !findUser(sid)) setSession(null); emit(); },
    wipe: function () { try { localStorage.removeItem(KEY); localStorage.removeItem(SESSION); localStorage.removeItem(PENDING); } catch (e) {} seed(); setSession(null); },
    setConfig: function (patch) { Object.keys(patch).forEach(function (k) { if (k in DEFAULT_CONFIG) { var v = Number(patch[k]); if (isFinite(v) && v >= 0) S.config[k] = v; } }); persist(); },
    releaseTool: function (toolId) { var t = findTool(toolId); if (!t || isPublished(t)) fail('To narzędzie jest już opublikowane.'); t.stage = 'PUBLISHED'; t.release = nowMs(); announceRelease(t); persist(); },
    expireSubscription: function (userId) { var s = activeSub(userId); if (!s) fail('Ten użytkownik nie ma aktywnego abonamentu.'); s.cancelAtEnd = true; s.nextBill = nowMs(); tick(); persist(); },
    endBillingPeriod: function () { var n = nowMs(); S.subscriptions.forEach(function (s) { if (s.status === 'ACTIVE' && s.nextBill > n) s.nextBill = n; }); tick(); persist(); },
    snapshot: function (userId) { var u = findUser(userId); if (!u) return null; var tools = publishedTools().map(function (t) { var a = access(u, t.id); return { tool: t.name, level: a.level, sources: a.sources.map(function (s) { return s.label; }).join(' + ') }; }); return { user: publicUser(u), monthly: userMonthlyCost(u), access: tools, licenses: S.licenses.filter(function (l) { return l.userId === userId; }).map(clone), trials: S.trials.filter(function (t) { return t.userId === userId; }).map(clone) }; },
    transactions: function () { return S.transactions.slice().reverse(); }
  };

  /* osoby do zespołów (Tablica zespołowa): tylko podstawowe dane – bez e-maila, planu i danych z narzędzi */
  function personOf(u) { return u ? { id: u.id, name: u.name, publicId: u.publicId, avatar: u.avatar || null } : null; }
  function person(id) { var u = findUser(id); return u && u.status !== 'DELETED' ? personOf(u) : null; }
  function findPerson(q) {
    q = String(q || '').trim().toLowerCase(); if (!q) return null;
    var u = S.users.find(function (x) { return x.status === 'ACTIVE' && (String(x.name).toLowerCase() === q || String(x.email).toLowerCase() === q || String(x.publicId) === q); });
    return personOf(u);
  }
  global.MJWK = {
    DAY: DAY, PLAN: PLAN, ROLE: ROLE, ORG_ROLE: ORG_ROLE, SRC: SRC, SRC_LABEL: SRC_LABEL, DEFAULT_CONFIG: DEFAULT_CONFIG,
    load: load, onChange: onChange, state: function () { return S; }, config: function () { return S.config; },
    now: nowMs, addDays: addDays, setDemoDate: setDemoDate, resetClock: resetClock, tick: tick,
    currentUser: currentUser, login: login, sessionInfo: sessionInfo, wasExpired: wasExpired, rememberedLogin: rememberedLogin, logout: logout, register: register, updateProfile: updateProfile,
    tools: function () { return S.tools.slice(); }, tool: findTool, toolStatus: toolStatus, isPublished: isPublished, publishedTools: publishedTools,
    access: access, trialState: trialState, startTrial: startTrial, hasFullPro: hasFullPro, activeSub: activeSub,
    userMonthlyCost: userMonthlyCost, orgCost: orgCost, subscriptionCost: subscriptionCost, org: findOrg,
    myResults: myResults, myResult: myResult, saveResult: saveResult, updateResult: updateResult, duplicateResult: duplicateResult, deleteResult: deleteResult,
    setPending: setPending, getPending: getPending, consumePending: consumePending, requestOpen: requestOpen, OPEN_KEY: OPEN,
    toggleFavTool: favToggle, setFavTools: favSet, FAV_KEY: FAV, toggleFollow: toggleFollow, favTools: favGet, follows: function () { var u = currentUser(); return u ? (S.follows[u.id] || []) : []; },
    myNotifications: myNotifications, effectivePlan: effectivePlan, resolveShortCode: resolveShortCode, purchase: purchase, planPrice: planPrice, setNextCycle: setNextCycle, cancelPlan: cancelPlan, undoCancel: undoCancel, myInvoices: myInvoices, myTransactions: myTransactions, invoiceHtml: invoiceHtml, updateProfileFull: updateProfileFull, changeEmail: changeEmail, changePassword: changePassword, setAvatar: setAvatar, trackUse: trackUse, myUsedTools: myUsedTools, markRead: markRead, updates: function () { return S.updates.slice().sort(function (a, b) { return b.at - a.at; }); },
    myLicenses: function () { var u = currentUser(); return u ? S.licenses.filter(function (l) { return l.userId === u.id; }).map(clone) : []; },
    myTrials: function () { var u = currentUser(); return u ? S.trials.filter(function (t) { return t.userId === u.id; }).map(clone) : []; },
    myActivity: function () { var u = currentUser(); return u ? S.activity.filter(function (a) { return a.userId === u.id; }).slice(-20).reverse() : []; },
    isPlatformAdmin: isPlatformAdmin, isOwner: isOwner, allowedOps: allowedOps,
    adminUsers: adminUsers, adminLicenses: adminLicenses, adminTrials: adminTrials, adminStats: adminStats, adminAudit: adminAudit,
    grantLicense: grantLicense, revokeLicense: revokeLicense, grantAdminRole: grantAdminRole, revokeAdminRole: revokeAdminRole,
    setActive: setActive, softDelete: softDelete, restoreAccount: restoreAccount, updatePricing: updatePricing,
    toolName: toolName, money: money, demo: demo, person: person, findPerson: findPerson
  };
})(window);
