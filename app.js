{
// ---------- helpers ----------
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const plain = s => String(s ?? '').replace(/\*\*/g, '');
const DAY = 864e5;
const pad = n => String(n).padStart(2, '0');
const dkey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const sod = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
const eod = () => sod(Date.now()) + DAY - 1;
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
const ICONS = {
  today: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M8 14l3 3 5-6"/>',
  book: '<path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z"/><path d="M4 17a3 3 0 0 1 3-3h11M8 4v10"/>',
  cards: '<rect x="6" y="3" width="14" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  gram: '<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="16" r="3"/><path d="M20 18l2 2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  speak: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
  check: '<path d="M4 12l5 5L20 6"/>',
  mark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
};
const TABS = [['today', 'Today', 'today'], ['lessons', 'Lessons', 'book'], ['cards', 'Cards', 'cards'], ['practice', 'Practice', 'pen'], ['grammar', 'Grammar', 'gram']];

// ---------- course data ----------
let D = null, U = [], UI = {}, CARDS = [], CI = {}, BYTEXT = {}, BYUNIT = {}, TIPS = [], SECS = [];
function buildCourse(d) {
  D = d; U = d.units; SECS = d.sections;
  U.forEach((u, i) => { u.i = i; UI[u.id] = u; u.label = `S${u.s} · ` + (u.a === u.b ? `Unit ${u.a}` : `Unit ${u.a}–${u.b}`); BYUNIT[u.id] = []; });
  const add = (u, pair, kind, tip) => {
    const key = plain(pair[0]).trim();
    if (!key || !pair[1]) return;
    if (BYTEXT[key]) { return; }
    const c = { id: u.s + '.' + hash(key), u: u.id, de: pair[0], en: pair[1], kind, tip, ui: u.i };
    if (CI[c.id]) return;
    CI[c.id] = c; BYTEXT[key] = c.id; CARDS.push(c); BYUNIT[u.id].push(c);
  };
  for (const u of U) {
    u.kp.forEach(p => add(u, p, 'k', ''));
    u.tips.forEach((t, ti) => {
      t.body.forEach(b => { if (b.ex) add(u, b.ex, 'e', t.title); });
      const txt = t.body.map(b => b.p ? plain(b.p) : b.ex ? plain(b.ex[0]) + ' ' + b.ex[1] : b.tb ? [...(b.tb.head || []), ...b.tb.rows.flat()].join(' ') : '').join(' ');
      TIPS.push({ u, ti, t, s: u.s, idx: (t.title + ' ' + txt).toLowerCase() });
    });
    u.idx = (u.objs.join(' ') + ' ' + u.kp.map(p => plain(p[0]) + ' ' + p[1]).join(' ') + ' ' + u.tips.map(t => t.title).join(' ')).toLowerCase();
  }
}
const cardFor = de => CI[BYTEXT[plain(de).trim()]];

// ---------- progress (local + synced) ----------
const LS = 'lernbuch2_progress', LSB = 'lernbuch2_backup', LSP = 'lernbuch2_prefs';
const blank = () => ({ v: 1, pos: null, posT: 0, npd: 10, npdT: 0, ord: 'near', ordT: 0, cards: {}, marks: {}, log: {} });
const SYNCED = ['pos', 'npd', 'ord'];
function readLS(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
let P = Object.assign(blank(), readLS(LS) || {});
let PREF = Object.assign({ rate: 0.9, dir: 'de', lastExport: 0, lastImport: 0 }, readLS(LSP) || {});
const savePref = () => writeLS(LSP, PREF);
function merge(a, b) {
  const r = blank();
  for (const k of SYNCED) { const T = k + 'T'; const w = (b[T] || 0) > (a[T] || 0) ? b : a; r[k] = w[k] ?? r[k]; r[T] = w[T] || 0; }
  r.cards = { ...(a.cards || {}) };
  for (const [id, c] of Object.entries(b.cards || {})) { const o = r.cards[id]; if (!o || c[4] > o[4]) r.cards[id] = c; }
  r.marks = { ...(a.marks || {}) };
  for (const [id, m] of Object.entries(b.marks || {})) { const o = r.marks[id]; if (!o || m[1] > o[1]) r.marks[id] = m; }
  r.log = { ...(a.log || {}) };
  for (const [d, v] of Object.entries(b.log || {})) { const o = r.log[d] || [0, 0]; r.log[d] = [Math.max(o[0], v[0] || 0), Math.max(o[1], v[1] || 0)]; }
  return r;
}
const mark = k => !!(P.marks[k] && P.marks[k][0]);
function setMark(k, on) { P.marks[k] = [on ? 1 : 0, Date.now()]; commit(); }
function setSynced(k, v) { P[k] = v; P[k + 'T'] = Date.now(); commit(); }

// db sync: one meta doc + one cards doc per section, each well under 256 KiB
let db = null, uid = null, syncMode = 'local', pushTimer = null, pushing = false, pushAgain = false, readOnly = false;
const remote = {};
const DOCS = ['meta', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
const stable = v => v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(stable).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}') : JSON.stringify(v ?? null);
function parts(p) {
  const o = { meta: { pos: p.pos, posT: p.posT, npd: p.npd, npdT: p.npdT, ord: p.ord, ordT: p.ordT, marks: p.marks, log: p.log } };
  for (let s = 1; s <= 8; s++) o['c' + s] = { cards: {} };
  for (const [id, c] of Object.entries(p.cards)) { const s = id.split('.')[0]; (o['c' + s] || o.c1).cards[id] = c; }
  return o;
}
function fromPart(name, data) {
  const p = blank(); if (!data) return p;
  if (name === 'meta') { for (const k of SYNCED) { if (data[k] !== undefined) p[k] = data[k]; p[k + 'T'] = data[k + 'T'] || 0; } p.marks = data.marks || {}; p.log = data.log || {}; }
  else p.cards = data.cards || {};
  return p;
}
function commit() {
  writeLS(LS, P);
  if (db && uid && !readOnly) { clearTimeout(pushTimer); pushTimer = setTimeout(push, 1200); setSync('busy'); }
}
async function push() {
  if (pushing) { pushAgain = true; return; }
  pushing = true;
  try {
    const ps = parts(P);
    for (const n of DOCS) {
      const s = stable(ps[n]);
      if (remote[n] === s) continue;
      await db.doc(`data/users/${uid}/${n}`).set(ps[n]);
      remote[n] = s;
    }
    setSync('on');
  } catch (e) {
    if (e && e.code === 'invalid_argument') { readOnly = true; setSync('local'); }
    else setSync('err');
  }
  pushing = false;
  if (pushAgain) { pushAgain = false; push(); }
}
async function startSync() {
  try {
    const cl = window.claude; if (!cl || !cl.use) { setSync('local'); return; }
    const [d, user] = await Promise.all([cl.use('db'), cl.use('user')]);
    uid = user ? await user.id() : null;
    if (!d || !uid) { setSync('local'); return; }
    db = d; setSync('busy');
    const confirmed = new Set();
    const timer = setTimeout(() => { if (confirmed.size < DOCS.length) setSync('slow'); }, 10000);
    for (const n of DOCS) {
      db.doc(`data/users/${uid}/${n}`).onSnapshot(snap => {
        if (snap.metadata.hasPendingWrites) return;
        const data = snap.exists ? snap.data() : null;
        if (data) remote[n] = stable(data);
        if (!snap.metadata.fromCache) confirmed.add(n);
        const before = stable(P);
        P = merge(P, fromPart(n, data));
        writeLS(LS, P);
        if (stable(P) !== before) softRefresh();
        if (confirmed.size >= DOCS.length) clearTimeout(timer);
        clearTimeout(pushTimer); pushTimer = setTimeout(push, 800);
      }, () => setSync('err'));
    }
  } catch (e) { setSync('local'); }
}
function setSync(st) {
  syncMode = st;
  const el = $('#sync'); if (!el) return;
  const txt = { on: 'Synced', busy: 'Saving…', local: 'Saved on this device', slow: 'Offline, saving on this device', err: 'Sync error, saving on this device' }[st];
  el.className = 'sync ' + (st === 'on' ? 'on' : st === 'busy' ? 'busy' : '');
  el.querySelector('span').textContent = txt;
  el.title = txt;
  if (route === 'options') { const s = $('#syncdesc'); if (s) s.textContent = syncText(); }
}
const syncText = () => syncMode === 'local' ? 'Progress is saved on this device and the app works offline. To move progress between iPhone and Mac, use Copy code here and Paste code on the other device (or a backup file).' : syncMode === 'on' ? 'Progress saves to your Claude account automatically: iPhone and Mac show the same progress. Each user has their own progress.' : 'Connecting to sync. Meanwhile, changes are saved on this device and merged once connected.';

// ---------- scheduling ----------
const posUnit = () => { const p = P.pos || { s: 1, n: 1 }; return U.find(u => u.s === p.s && p.n >= u.a && p.n <= u.b) || U[0]; };
const unlocked = u => u.i <= posUnit().i;
function nextState(c, r) {
  const now = Date.now();
  let [reps, iv, ease, due, last, lapses] = c || [0, 0, 250, 0, 0, 0];
  if (r === 1) { reps = 0; lapses++; iv = 0; ease = Math.max(130, ease - 20); due = now + 10 * 60e3; }
  else {
    if (reps === 0) iv = r === 4 ? 4 : 1;
    else if (reps === 1) iv = r === 2 ? 2 : r === 3 ? 3 : 6;
    else iv = r === 2 ? Math.max(iv + 1, Math.round(iv * 1.2)) : r === 3 ? Math.max(iv + 1, Math.round(iv * ease / 100)) : Math.max(iv + 2, Math.round(iv * ease / 100 * 1.3));
    if (r === 2) ease = Math.max(130, ease - 15);
    if (r === 4) ease += 15;
    reps++; due = sod(now) + iv * DAY;
  }
  return [reps, iv, ease, due, now, lapses];
}
const ivText = s => s[1] === 0 ? '10 min' : s[1] === 1 ? '1 day' : s[1] < 30 ? s[1] + ' days' : Math.round(s[1] / 30) + ' mo';
const dueList = () => CARDS.filter(c => P.cards[c.id] && P.cards[c.id][3] <= eod()).sort((a, b) => P.cards[a.id][3] - P.cards[b.id][3]);
const newLeft = () => Math.max(0, P.npd - ((P.log[dkey()] || [0, 0])[1]));
function newList(n = newLeft()) {
  const pu = posUnit().i;
  let pool = CARDS.filter(c => !P.cards[c.id] && c.ui <= pu);
  if (P.ord === 'near') pool.sort((a, b) => (b.ui - a.ui) || 0);
  return pool.slice(0, n);
}
function streak() { let n = 0, t = Date.now(); if (!(P.log[dkey(t)] || [0])[0]) t -= DAY; while ((P.log[dkey(t)] || [0])[0] > 0) { n++; t -= DAY; } return n; }
const unitState = u => mark('m:' + u.id) ? 'm' : u === posUnit() ? 'cur' : BYUNIT[u.id].some(c => P.cards[c.id]) ? 'st' : unlocked(u) ? 'u' : '';

// ---------- speech ----------
const TTS = { ok: 'speechSynthesis' in window, voice: null };
function pickVoice() { if (!TTS.ok) return; const vs = speechSynthesis.getVoices(); TTS.voice = vs.find(v => /^de[-_]DE/i.test(v.lang) && /Anna|Helena|Google|Petra|Markus/i.test(v.name)) || vs.find(v => /^de/i.test(v.lang)) || null; }
if (TTS.ok) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t) {
  if (!TTS.ok) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(plain(t)); u.lang = 'de-DE'; if (TTS.voice) u.voice = TTS.voice; u.rate = PREF.rate; speechSynthesis.speak(u); } catch (e) { }
}
const sayBtn = de => TTS.ok ? `<button class="icon" data-act="say" data-t="${esc(plain(de))}" aria-label="Listen">${ic('speak')}</button>` : '';
const saveBtn = c => c ? `<button class="icon ${mark('p:' + c.id) ? 'on' : ''}" data-act="save" data-id="${c.id}" aria-label="${mark('p:' + c.id) ? 'Unsave phrase' : 'Save phrase'}" aria-pressed="${mark('p:' + c.id)}">${ic('star')}</button>` : '';

// ---------- UI state ----------
let route = 'today';
const V = { lq: '', ls: 0, lf: 'all', gq: '', gs: 0, gt: '', gn: 40, hideEn: false, qs: 'learned', qm: 'mc', qn: 10, cs: 'today', cu: '', csec: 0, imp: null, confirmReset: false };
let S = null; // study session
let Q = null; // quiz session

function nav() {
  $('#tabs').innerHTML = TABS.map(([k, l, i]) => `<a href="#${k}" ${cur(k) ? 'aria-current="page"' : ''}>${ic(i)}${l}</a>`).join('');
  $('#btab').innerHTML = TABS.map(([k, l, i]) => `<a href="#${k}" ${cur(k) ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span></a>`).join('');
  const g = $('#gear'); g.innerHTML = ic('gear'); route === 'options' ? g.setAttribute('aria-current', 'page') : g.removeAttribute('aria-current');
}
const cur = k => route === k || (k === 'lessons' && UI[route]);

function render() {
  if (!D) return;
  nav();
  const m = $('#main');
  const v = UI[route] ? vUnit(UI[route]) : ({ today: vToday, lessons: vLessons, cards: vCards, practice: vPractice, grammar: vGrammar, options: vOptions }[route] || vToday)();
  m.innerHTML = v;
  if (V.hideEn) { const pk = $('.phr'); if (pk) pk.classList.add('hideen'); }
  renderOverlay();
}
function softRefresh() { if (S || Q) return; if (['today', 'lessons', 'options'].includes(route) || UI[route]) { const y = scrollY; const f = document.activeElement && document.activeElement.id; render(); scrollTo(0, y); if (f && $('#' + f)) $('#' + f).focus(); } }
function go() {
  const h = decodeURIComponent(location.hash.slice(1));
  route = h && (UI[h] || ['today', 'lessons', 'cards', 'practice', 'grammar', 'options'].includes(h)) ? h : 'today';
  render(); scrollTo(0, 0);
}

// ---------- views ----------
function picker(id) {
  const p = P.pos || { s: 1, n: 1 };
  const sec = SECS.find(s => s.s === p.s) || SECS[0];
  return `<div class="picker">
    <label class="f">Section<select id="${id}s" data-ps="1">${SECS.map(s => `<option value="${s.s}" ${s.s === p.s ? 'selected' : ''}>Section ${s.s} · ${esc(s.cefr)}</option>`).join('')}</select></label>
    <label class="f">Unit<select id="${id}n">${Array.from({ length: sec.units }, (_, i) => `<option value="${i + 1}" ${i + 1 === p.n ? 'selected' : ''}>Unit ${i + 1}</option>`).join('')}</select></label>
    <button class="btn pri" data-act="savePos" data-p="${id}">Save position</button></div>`;
}
function courseMap() {
  return SECS.map(s => {
    const us = U.filter(u => u.s === s.s);
    return `<button class="mrow" data-act="openSec" data-s="${s.s}" aria-label="Section ${s.s}, open lesson list"><b>S${s.s}<small>${esc(s.cefr)}</small></b><span class="cells">${us.map(u => `<i class="${unitState(u)}"></i>`).join('')}</span></button>`;
  }).join('');
}
function vToday() {
  const due = dueList().length, nw = newList().length, lg = P.log[dkey()] || [0, 0], pu = posUnit();
  const mastered = U.filter(u => mark('m:' + u.id)).length;
  const dt = new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  return `<section class="today">
  <div class="row2" style="justify-content:space-between"><h1>Today</h1><span class="mute">${esc(dt)}</span></div>
  ${P.pos ? '' : `<div class="box stack"><h2>Which Duolingo unit are you on?</h2><p class="mute">New cards only come from units you have reached. You can change this any time.</p>${picker('p0')}</div>`}
  <div class="hero">
    <div class="plan">
      <div class="nums"><div><span class="n">${due}</span>cards due</div><div><span class="n">${nw}</span>new phrases</div></div>
      <button class="btn wide" data-act="startToday" ${due + nw ? '' : 'disabled'}>${due + nw ? 'Start today\'s review' : 'All done for today'}</button>
      <p class="meta">Reviewed today: ${lg[0]} · Streak ${streak()} days · Mastered ${mastered}/${U.length} guidebooks</p>
      ${week()}
    </div>
    <div class="map"><div class="row2" style="justify-content:space-between"><h2>Course map</h2><span class="mute small">${U.length} guidebooks</span></div>
      ${courseMap()}
      <div class="legend"><span><i style="background:var(--blue)"></i>Mastered</span><span><i style="background:color-mix(in srgb,var(--blue) 45%,var(--blue2))"></i>In review</span><span><i style="background:var(--blue2)"></i>Reached</span><span><i style="background:var(--red)"></i>Current position</span></div>
    </div>
  </div>
  <div class="box posbox"><div><p class="mute small">Currently on</p><h2>${esc(pu.label)}: ${esc(pu.objs[0])}</h2></div>
    <div class="row2"><a class="btn pri" href="#${pu.id}">${ic('book')}Read guidebook</a><a class="btn" href="#options">Change position</a></div></div>
  </section>`;
}
function week() {
  const days = Array.from({ length: 7 }, (_, i) => { const t = Date.now() - (6 - i) * DAY; return { d: new Date(t), n: (P.log[dkey(t)] || [0])[0] }; });
  const mx = Math.max(10, ...days.map(x => x.n));
  return `<div class="week" aria-label="Reviews in the last 7 days">${days.map(x => `<div><span class="v">${x.n || ''}</span><i style="height:${Math.round(x.n / mx * 100)}%"></i><small>${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][x.d.getDay()]}</small></div>`).join('')}</div>`;
}
function vLessons() {
  const q = V.lq.trim().toLowerCase();
  let list = U.filter(u => (!V.ls || u.s === V.ls) && (!q || u.idx.includes(q) || u.label.toLowerCase().includes(q)));
  if (V.lf === 'open') list = list.filter(u => unlocked(u) && !mark('m:' + u.id));
  if (V.lf === 'mast') list = list.filter(u => mark('m:' + u.id));
  if (V.lf === 'mark') list = list.filter(u => mark('b:' + u.id));
  return `<div class="stack"><h1>Lessons</h1>
  <input type="search" id="lq" placeholder="Search units, phrases, grammar…" value="${esc(V.lq)}" autocomplete="off" aria-label="Search lessons">
  <div class="chips">${[0, ...SECS.map(s => s.s)].map(s => `<button class="chip ${V.ls === s ? 'on' : ''}" data-act="ls" data-v="${s}">${s ? 'S' + s : 'All'}</button>`).join('')}</div>
  <div class="chips">${[['all', 'All units'], ['open', 'Not mastered'], ['mast', 'Mastered'], ['mark', 'Bookmarked']].map(([k, l]) => `<button class="chip ${V.lf === k ? 'on' : ''}" data-act="lf" data-v="${k}">${l}</button>`).join('')}</div>
  <p class="mute small">${list.length} guidebook${list.length === 1 ? "" : "s"}</p>
  <div class="list">${list.map(u => `<a class="urow" href="#${u.id}"><span class="dot ${unitState(u)}"></span><span><span class="lb">${esc(u.label)}${mark('b:' + u.id) ? ' · bookmarked' : ''}</span><span class="tt">${esc(u.objs.join(' · '))}</span></span><span class="mute">›</span></a>`).join('') || '<p class="mute">No matching units.</p>'}</div></div>`;
}
function tipBody(t) {
  return t.body.map(b => {
    if (b.p) return `<p>${rich(b.p)}</p>`;
    if (b.tb) return `<div class="tw"><table>${b.tb.head ? `<thead><tr>${b.tb.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` : ''}<tbody>${b.tb.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (b.ex) { const c = cardFor(b.ex[0]); return `<div class="ex"><div class="de">${rich(b.ex[0])}</div><div class="tools">${sayBtn(b.ex[0])}${saveBtn(c)}</div><div class="en">${esc(b.ex[1])}</div></div>`; }
    return '';
  }).join('');
}
function vUnit(u) {
  const prev = U[u.i - 1], next = U[u.i + 1], sec = SECS.find(s => s.s === u.s), m = mark('m:' + u.id), bm = mark('b:' + u.id);
  return `<article class="unit">
  <div class="uhd">
    <a href="#lessons" class="small">‹ Lessons</a>
    <p class="kick">Section ${u.s} · ${esc(u.cefr)} · ${BYUNIT[u.id].length} cards</p>
    <h1>${esc(u.label)}</h1>
    ${u.objs.length > 1 ? `<ul class="objs">${u.objs.map(o => `<li>${esc(o)}</li>`).join('')}</ul>` : `<p class="mute">${esc(u.objs[0])}</p>`}
    <div class="row2">
      <button class="btn ${m ? 'on' : ''}" data-act="mast" data-id="${u.id}" aria-pressed="${m}">${ic('check')}${m ? 'Mastered' : 'Mark as mastered'}</button>
      <button class="btn ${bm ? 'on' : ''}" data-act="bm" data-id="${u.id}" aria-pressed="${bm}">${ic('mark')}${bm ? 'Bookmarked' : 'Bookmark'}</button>
      <button class="btn" data-act="studyUnit" data-id="${u.id}">${ic('cards')}Study cards</button>
      <button class="btn" data-act="quizUnit" data-id="${u.id}">${ic('pen')}Practice</button>
    </div>
  </div>
  <section class="paper"><div class="sh"><h2>Key phrases</h2><button class="btn sm ${V.hideEn ? 'on' : ''}" data-act="hideEn" aria-pressed="${V.hideEn}">${ic('eye')}${V.hideEn ? 'English hidden' : 'Hide English'}</button></div>
    <ol class="phr">${u.kp.map(p => `<li class="item" data-act="reveal"><div class="de">${rich(p[0])}</div><div class="tools">${sayBtn(p[0])}${saveBtn(cardFor(p[0]))}</div><div class="en">${esc(p[1])}</div></li>`).join('')}</ol></section>
  ${u.tips.map(t => `<section class="paper">${t.title ? `<h2>${esc(t.title)}</h2>` : ''}${tipBody(t)}</section>`).join('')}
  <nav class="pn">${prev ? `<a href="#${prev.id}"><small>‹ Previous</small>${esc(prev.label)}</a>` : '<span></span>'}${next ? `<a class="nx" href="#${next.id}"><small>Next ›</small>${esc(next.label)}</a>` : '<span></span>'}</nav>
  <p class="small mute">Source: <a href="https://www.duolingo.com/guidebook/de/${u.gb}">original Duolingo guidebook</a> · ${esc(sec.cefr)}</p>
  </article>`;
}
function vCards() {
  const due = dueList().length, nw = newList().length, saved = CARDS.filter(c => mark('p:' + c.id)).length;
  const pu = posUnit();
  return `<div class="stack" style="max-width:780px"><h1>Flashcards</h1>
  <div class="box stack">
    <h2>Choose a deck</h2>
    <div class="chips">${[['today', `Today (${due + nw})`], ['saved', `Saved (${saved})`], ['unit', 'One unit'], ['sec', 'One section']].map(([k, l]) => `<button class="chip ${V.cs === k ? 'on' : ''}" data-act="cs" data-v="${k}">${l}</button>`).join('')}</div>
    ${V.cs === 'unit' ? `<label class="f">Unit<select id="cu">${U.filter(unlocked).map(u => `<option value="${u.id}" ${(V.cu || pu.id) === u.id ? 'selected' : ''}>${esc(u.label)}: ${esc(u.objs[0])}</option>`).join('')}</select></label>` : ''}
    ${V.cs === 'sec' ? `<label class="f">Section<select id="csec">${SECS.map(s => `<option value="${s.s}" ${(V.csec || pu.s) === s.s ? 'selected' : ''}>Section ${s.s} · ${esc(s.cefr)}</option>`).join('')}</select></label>` : ''}
    <div class="row2"><span class="mute small">Direction</span>
      <button class="chip ${PREF.dir === 'de' ? 'on' : ''}" data-act="dir" data-v="de">German → English</button>
      <button class="chip ${PREF.dir === 'en' ? 'on' : ''}" data-act="dir" data-v="en">English → German</button></div>
    <button class="btn pri wide" data-act="startCards">${ic('cards')}Start</button>
    <p class="mute small">Tip: tap a card to flip it, swipe left for "Again", right for "Good". Every deck updates your review schedule.</p>
  </div>
  <div class="box"><h2>Overview</h2><p class="mute">${Object.keys(P.cards).length} / ${CARDS.length} phrases started · ${due} due today · ${P.npd} new per day (${P.ord === 'near' ? 'nearest to your position first' : 'from the start of the course'}).</p></div></div>`;
}
function vPractice() {
  const pu = posUnit();
  return `<div class="qz"><h1>Practice</h1>
  <div class="box stack">
    <h2>Scope</h2>
    <div class="chips">${[['learned', 'Everything reached'], ['unit', 'Current unit'], ['saved', 'Saved phrases'], ['weak', 'Often missed']].map(([k, l]) => `<button class="chip ${V.qs === k ? 'on' : ''}" data-act="qs" data-v="${k}">${l}</button>`).join('')}</div>
    <h2>Mode</h2>
    <div class="chips"><button class="chip ${V.qm === 'mc' ? 'on' : ''}" data-act="qm" data-v="mc">Pick the English meaning</button><button class="chip ${V.qm === 'type' ? 'on' : ''}" data-act="qm" data-v="type">Type the German</button></div>
    <div class="chips">${[10, 20].map(n => `<button class="chip ${V.qn === n ? 'on' : ''}" data-act="qn" data-v="${n}">${n} questions</button>`).join('')}</div>
    <button class="btn pri wide" data-act="startQuiz">${ic('pen')}Start practice</button>
    <p class="mute small">Current unit: ${esc(pu.label)}. Typing ignores case and punctuation; "ae/oe/ue/ss" count as "ä/ö/ü/ß". Missed phrases are added to today's review.</p>
  </div></div>`;
}
const TOPICS = [['Akkusativ', /accusative|akkusativ/], ['Dativ', /dative|dativ/], ['Genitiv', /genitive|genitiv/], ['Perfekt', /perfekt|present perfect|past participle/], ['Präteritum', /präteritum|simple past|preterite/], ['Konjunktiv', /subjunctive|konjunktiv|würde|hätte|wäre/], ['Passiv', /passive|passiv/], ['Nebensatz', /subordinat|weil|dass|obwohl/], ['Relativsatz', /relative/], ['Trennbare Verben', /separable/], ['Modalverben', /modal/], ['Wortstellung', /word order/], ['Adjektive', /adjective/], ['Präpositionen', /preposition/]];
function vGrammar() {
  const q = V.gq.trim().toLowerCase(), tp = TOPICS.find(t => t[0] === V.gt);
  const list = TIPS.filter(x => (!V.gs || x.s === V.gs) && (!q || x.idx.includes(q)) && (!tp || tp[1].test(x.idx)));
  return `<div class="stack" style="max-width:860px"><h1>Grammar</h1>
  <input type="search" id="gq" placeholder="Search: dative, weil, Perfekt…" value="${esc(V.gq)}" autocomplete="off" aria-label="Search grammar">
  <div class="chips">${TOPICS.map(t => `<button class="chip ${V.gt === t[0] ? 'on' : ''}" data-act="gt" data-v="${esc(t[0])}">${esc(t[0])}</button>`).join('')}</div>
  <div class="chips">${[0, ...SECS.map(s => s.s)].map(s => `<button class="chip ${V.gs === s ? 'on' : ''}" data-act="gs" data-v="${s}">${s ? 'S' + s : 'All sections'}</button>`).join('')}</div>
  <p class="mute small">${list.length} grammar notes</p>
  <div class="gl">${list.slice(0, V.gn).map(x => `<details class="tip"><summary><b>${esc(x.t.title || 'Note')}</b><small>${esc(x.u.label)} · ${esc(x.u.objs[0])}</small></summary><div class="in">${tipBody(x.t)}<a class="btn sm" href="#${x.u.id}">Open unit</a></div></details>`).join('') || '<p class="mute">No matching notes.</p>'}</div>
  ${list.length > V.gn ? `<button class="btn" data-act="gmore">Show more (${list.length - V.gn})</button>` : ''}</div>`;
}
function vOptions() {
  const nCards = Object.keys(P.cards).length;
  return `<div class="setg"><h1>Settings</h1>
  <div class="box stack"><h2>Your Duolingo position</h2><p class="mute">New cards and practice only use units up to this position.</p>${picker('p1')}</div>
  <div class="box stack"><h2>New cards per day</h2>
    <div class="chips">${[5, 10, 15, 20, 30].map(n => `<button class="chip ${P.npd === n ? 'on' : ''}" data-act="npd" data-v="${n}">${n} cards</button>`).join('')}</div>
    <div class="chips"><button class="chip ${P.ord === 'near' ? 'on' : ''}" data-act="ord" data-v="near">Nearest to my position first</button><button class="chip ${P.ord === 'start' ? 'on' : ''}" data-act="ord" data-v="start">From the start</button></div></div>
  <div class="box stack"><h2>German voice</h2>
    ${TTS.ok ? `<div class="chips">${[[0.7, 'Slow'], [0.9, 'Normal'], [1.05, 'Fast']].map(([r, l]) => `<button class="chip ${PREF.rate === r ? 'on' : ''}" data-act="speed" data-v="${r}">${l}</button>`).join('')}<button class="chip" data-act="say" data-t="Guten Morgen! Wie geht es dir?">Test voice</button></div>
    <p class="mute small">${TTS.voice ? 'Voice: ' + esc(TTS.voice.name) : 'No German voice found on this device. On iPhone: Settings › Accessibility › Spoken Content › Voices › German.'}</p>` : '<p class="mute">This browser cannot read text aloud.</p>'}</div>
  <div class="box stack"><h2>Sync and backup</h2>
    <p id="syncdesc">${esc(syncText())}</p>
    <p class="mute small">${nCards} phrases reviewed · Last export: ${PREF.lastExport ? new Date(PREF.lastExport).toLocaleString('en-US') : 'never'} · Last import: ${PREF.lastImport ? new Date(PREF.lastImport).toLocaleString('en-US') : 'never'}</p>
    <div class="row2"><button class="btn" data-act="expFile" id="expFile">Download backup file</button><button class="btn" data-act="expCode">Copy code</button></div>
    <div id="expOut"></div>
    <div class="row2"><label class="btn" for="impFile">Import from file</label><input id="impFile" type="file" accept=".json,application/json" class="hide"><button class="btn" data-act="impPaste">Paste code</button>${readLS(LSB) ? '<button class="btn" data-act="undoImp">Undo last import</button>' : ''}</div>
    <div id="impBox">${impView()}</div>
  </div>
  <div class="box stack"><h2>Reset progress</h2><p class="mute">Erase all review history, saved phrases and marks${db ? ' on every device' : ''}.</p>
    ${V.confirmReset ? `<div class="note">Really erase? This cannot be undone unless you have a backup.</div><div class="row2"><button class="btn" data-act="resetNo">Cancel</button><button class="btn" style="border-color:var(--bad);color:var(--bad)" data-act="resetYes">Erase all</button></div>` : '<button class="btn" data-act="reset">Reset progress…</button>'}</div>
  </div>`;
}
function impView() {
  const x = V.imp; if (!x) return '';
  if (x.paste) return `<div class="stack"><label class="f">Paste backup code<textarea id="pasteBox" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="LB1:…"></textarea></label><div class="row2"><button class="btn pri" data-act="impRead">Read code</button><button class="btn" data-act="impCancel">Cancel</button></div></div>`;
  if (x.err) return `<div class="fb bad">${esc(x.err)}</div>`;
  const p = x.data.progress, cnt = o => Object.values(o.marks || {}).filter(m => m[0]);
  return `<div class="stack note"><b>Data from ${esc(x.data.device || 'another device')}, exported ${esc(new Date(x.data.exportedAt).toLocaleString('en-US'))}</b>
    <p>In the backup: ${Object.keys(p.cards || {}).length} reviewed phrases, ${cnt(p).length} marks/saved. This device: ${Object.keys(P.cards).length} reviewed phrases, ${cnt(P).length} marks/saved.</p>
    <div class="row2"><button class="btn pri" data-act="impMerge">Merge (recommended)</button><button class="btn" data-act="impReplace">${x.sure ? 'Tap again to replace' : 'Replace this device\'s progress'}</button><button class="btn" data-act="impCancel">Cancel</button></div></div>`;
}

// ---------- study session (flashcards) ----------
function startSession(cards, title) {
  if (!cards.length) { toast('This deck has no cards yet.'); return; }
  S = { q: cards.map(c => c.id), i: 0, flip: false, title, n: 0, again: 0, total: cards.length, t0: Date.now(), done: false };
  renderOverlay();
}
function todayDeck() {
  const due = dueList(), nw = newList(), out = [];
  let di = 0, ni = 0;
  while (di < due.length || ni < nw.length) { for (let k = 0; k < 3 && di < due.length; k++) out.push(due[di++]); if (ni < nw.length) out.push(nw[ni++]); }
  return out;
}
function rateCard(r) {
  if (!S || !S.flip) return;
  const id = S.q[S.i], prev = P.cards[id], ns = nextState(prev, r), k = dkey();
  P.cards[id] = ns;
  const lg = P.log[k] || [0, 0]; lg[0]++; if (!prev) lg[1]++; P.log[k] = lg;
  S.n++; if (r === 1) { S.again++; S.q.splice(Math.min(S.q.length, S.i + 4), 0, id); }
  commit();
  S.i++; S.flip = false;
  if (S.i >= S.q.length) S.done = true;
  renderOverlay();
}
function renderOverlay() {
  const ov = $('#ov');
  if (S) ov.innerHTML = S.done ? vSummary() : vCard();
  else if (Q) ov.innerHTML = vQuiz();
  else ov.innerHTML = '';
  document.body.style.overflow = (S || Q) ? 'hidden' : '';
  const inp = $('#qin'); if (inp && !Q.answered) inp.focus({ preventScroll: true });
}
function vCard() {
  const c = CI[S.q[S.i]], st = P.cards[c.id], u = UI[c.u], de = PREF.dir === 'de';
  const front = de ? `<span class="q de">${rich(c.de)}</span>` : `<span class="q">${esc(c.en)}</span>`;
  const back = de ? `<span class="a">${esc(c.en)}</span>` : `<span class="a de">${rich(c.de)}</span>`;
  const opts = [1, 2, 3, 4].map(r => [r, ivText(nextState(st, r))]);
  return `<section class="study" role="dialog" aria-label="Flashcards">
  <div class="sbar"><button class="icon" data-act="endSession" aria-label="End">${ic('x')}</button><div class="prog"><i style="width:${Math.round(S.i / S.q.length * 100)}%"></i></div><span class="cnt">${S.i + 1}/${S.q.length}</span></div>
  <div class="stage"><div class="fcard ${st ? '' : 'new'}" id="fcard" data-act="flip" role="button" tabindex="0" aria-label="${S.flip ? 'Back side' : 'Tap to flip'}">
    <span class="tag">${esc(u.label)} · ${c.kind === 'k' ? 'Key phrase' : esc(c.tip || 'Example')}</span>
    ${front}${S.flip ? back : '<span class="hint">Tap to flip</span>'}
  </div></div>
  <div class="rate">
    <div class="srow">${(de || S.flip) ? sayBtn(c.de) : ''}${saveBtn(c)}<a class="icon" href="#${u.id}" data-act="endSession" aria-label="Open guidebook">${ic('book')}</a></div>
    ${S.flip ? `<div class="rates">${opts.map(([r, t]) => `<button class="r${r}" data-act="rate" data-v="${r}">${['', 'Again', 'Hard', 'Good', 'Easy'][r]}<small>${t}</small></button>`).join('')}</div>` : `<button class="btn pri wide" data-act="flip">Show answer</button>`}
    <p class="kbd">Keys: Space flip · 1 Again · 2 Hard · 3 Good · 4 Easy · Esc exit</p>
  </div></section>`;
}
function vSummary() {
  const min = Math.max(1, Math.round((Date.now() - S.t0) / 60000)), acc = S.n ? Math.round((S.n - S.again) / S.n * 100) : 0;
  const more = newList(5).length;
  return `<section class="study"><div class="sum"><h1>Done!</h1><div><span class="n">${S.n}</span><p class="mute">reviews in ${min} min · ${acc}% recalled</p></div>
  <p>Streak: <b>${streak()} days</b>. ${dueList().length ? `${dueList().length} cards still due.` : 'Nothing else due today.'}</p>
  <button class="btn pri wide" data-act="endSession">Back to Today</button>
  ${more ? `<button class="btn wide" data-act="moreNew">Learn 5 more new phrases</button>` : ''}</div></section>`;
}

// ---------- quiz ----------
const norm = s => plain(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
function lev(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
function startQuiz(pool, title) {
  pool = shuffle(pool.slice()).slice(0, V.qn);
  if (pool.length < 1) { toast('Nothing in this scope yet.'); return; }
  Q = { items: pool.map(c => c.id), i: 0, score: 0, wrong: [], mode: V.qm, title, answered: false, last: null };
  prepQ(); renderOverlay();
}
function prepQ() {
  const c = CI[Q.items[Q.i]];
  Q.answered = false; Q.last = null; Q.pick = null;
  if (Q.mode === 'mc') {
    const same = CARDS.filter(x => x.id !== c.id && Math.abs(x.ui - c.ui) < 40 && x.en !== c.en);
    Q.opts = shuffle([c.en, ...shuffle(same).slice(0, 3).map(x => x.en)]);
  }
}
function answer(val) {
  const c = CI[Q.items[Q.i]];
  let ok, near = false;
  if (Q.mode === 'mc') { ok = val === c.en; Q.pick = val; }
  else { const a = norm(val), b = norm(c.de); ok = a === b; if (!ok && b.length > 8 && lev(a, b) <= 1) { ok = true; near = true; } Q.typed = val; }
  Q.answered = true; Q.last = { ok, near };
  if (ok) Q.score++; else { Q.wrong.push(c.id); if (P.cards[c.id]) { P.cards[c.id] = nextState(P.cards[c.id], 1); commit(); } }
  renderOverlay();
}
function vQuiz() {
  if (Q.i >= Q.items.length) {
    return `<section class="study"><div class="sum"><h1>Results</h1><div><span class="n">${Q.score}/${Q.items.length}</span><p class="mute">${esc(Q.title)}</p></div>
    ${Q.wrong.length ? `<div class="box" style="text-align:left"><h3>To review</h3>${Q.wrong.map(id => `<p style="margin-top:8px"><span class="de">${rich(CI[id].de)}</span><br><span class="mute">${esc(CI[id].en)}</span></p>`).join('')}</div>
    <button class="btn wide" data-act="retryWrong">Retry ${Q.wrong.length} missed</button>` : '<p>No mistakes. Excellent!</p>'}
    <button class="btn pri wide" data-act="endQuiz">Xong</button></div></section>`;
  }
  const c = CI[Q.items[Q.i]], u = UI[c.u], A = Q.answered, L = Q.last;
  let body;
  if (Q.mode === 'mc') {
    body = `<p class="mute">Pick the correct English meaning</p><div class="row2" style="justify-content:space-between;flex-wrap:nowrap"><h2 class="de" style="font-size:24px">${rich(c.de)}</h2>${sayBtn(c.de)}</div>
    <div class="opts">${Q.opts.map(o => `<button class="opt ${A && o === c.en ? 'ok' : A && o === Q.pick ? 'bad' : ''}" data-act="pick" data-v="${esc(o)}" ${A ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
  } else {
    body = `<p class="mute">Type the German</p><h2 style="font-size:24px">${esc(c.en)}</h2>
    <form id="qform" class="stack"><input type="text" id="qin" lang="de" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Type the German…" value="${esc(Q.typed && A ? Q.typed : '')}" ${A ? 'disabled' : ''} aria-label="German answer">
    ${A ? '' : `<div class="uml">${['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(x => `<button type="button" data-act="uml" data-v="${x}">${x}</button>`).join('')}</div><button class="btn pri wide" type="submit">Check</button>`}</form>`;
  }
  const fb = A ? `<div class="fb ${L.ok ? 'ok' : 'bad'}">${L.ok ? (L.near ? 'Almost (one letter off)' : 'Correct') : 'Not quite'}${Q.mode === 'type' ? `<p><span class="de">${rich(c.de)}</span></p>` : ''}</div>
    <div class="row2">${Q.mode === 'type' ? sayBtn(c.de) : ''}${saveBtn(c)}<button class="btn pri" style="flex:1" data-act="nextQ" id="nextQ">${Q.i + 1 < Q.items.length ? 'Next' : 'See results'}</button></div>` : '';
  return `<section class="study" role="dialog" aria-label="Practice"><div class="sbar"><button class="icon" data-act="endQuiz" aria-label="Exit">${ic('x')}</button><div class="prog"><i style="width:${Math.round(Q.i / Q.items.length * 100)}%"></i></div><span class="cnt">${Q.i + 1}/${Q.items.length} · ${Q.score} correct</span></div>
  <div class="qz" style="width:100%;margin-top:14px;overflow:auto"><p class="small mute">${esc(u.label)} · ${esc(u.objs[0])}</p>${body}${fb}</div></section>`;
}

// ---------- export / import ----------
async function encode(obj) {
  const json = JSON.stringify(obj);
  try {
    if (window.CompressionStream) {
      const st = new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
      const buf = new Uint8Array(await new Response(st).arrayBuffer());
      let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
      return 'LB1z:' + btoa(s);
    }
  } catch (e) { }
  return 'LB1:' + btoa(unescape(encodeURIComponent(json)));
}
async function decode(code) {
  code = code.trim();
  if (code.startsWith('{')) return JSON.parse(code);
  if (code.startsWith('LB1z:')) { const bin = atob(code.slice(5)); const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0)); const st = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')); return JSON.parse(await new Response(st).text()); }
  if (code.startsWith('LB1:')) return JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));
  throw new Error('fmt');
}
const device = () => /iPhone|iPad|Android/i.test(navigator.userAgent) ? (/iPhone/.test(navigator.userAgent) ? 'iPhone' : 'phone') : /Mac/.test(navigator.userAgent) ? 'Mac' : 'computer';
const payload = () => ({ app: 'lernbuch-de', version: 1, exportedAt: Date.now(), device: device(), progress: P });
function validate(d) {
  if (!d || d.app !== 'lernbuch-de' || d.version !== 1 || !d.progress || typeof d.progress.cards !== 'object') throw new Error('bad');
  return d;
}
async function loadImport(text) {
  try { V.imp = { data: validate(await decode(text)) }; } catch (e) { V.imp = { err: 'Could not read that data. Use a backup file or code exported from LernBuch.' }; }
  $('#impBox').innerHTML = impView();
}
function applyImport(replace) {
  writeLS(LSB, P);
  const inc = Object.assign(blank(), V.imp.data.progress);
  P = replace ? inc : merge(P, inc);
  if (replace) for (const k of SYNCED) P[k + 'T'] = Date.now();
  PREF.lastImport = Date.now(); savePref();
  if (replace) for (const n of DOCS) delete remote[n];
  commit(); V.imp = null; toast(replace ? 'Progress replaced.' : 'Progress merged.'); render();
}

// ---------- toast ----------
let toastT = null;
function toast(msg) { let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); t.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(90px + env(safe-area-inset-bottom));z-index:80;background:var(--ink);color:var(--bg);padding:10px 16px;border-radius:12px;font-weight:700;max-width:90vw'; document.body.append(t); } t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); }

// ---------- events ----------
const ACT = {
  say: e => speak(e.dataset.t),
  save: e => { const k = 'p:' + e.dataset.id, on = !mark(k); setMark(k, on); e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); toast(on ? 'Saved' : 'Removed'); },
  mast: e => { setMark('m:' + e.dataset.id, !mark('m:' + e.dataset.id)); render(); },
  bm: e => { setMark('b:' + e.dataset.id, !mark('b:' + e.dataset.id)); render(); },
  hideEn: () => { V.hideEn = !V.hideEn; render(); },
  reveal: (e, ev) => { if (V.hideEn && !ev.target.closest('button')) e.classList.toggle('show'); },
  savePos: e => { const p = e.dataset.p, s = +$('#' + p + 's').value, n = +$('#' + p + 'n').value; setSynced('pos', { s, n }); toast('Position saved: S' + s + ' · Unit ' + n); render(); },
  openSec: e => { V.ls = +e.dataset.s; V.lf = 'all'; location.hash = 'lessons'; },
  ls: e => { V.ls = +e.dataset.v; render(); },
  lf: e => { V.lf = e.dataset.v; render(); },
  gs: e => { V.gs = +e.dataset.v; V.gn = 40; render(); },
  gt: e => { V.gt = V.gt === e.dataset.v ? '' : e.dataset.v; V.gn = 40; render(); },
  gmore: () => { V.gn += 40; const y = scrollY; render(); scrollTo(0, y); },
  startToday: () => startSession(todayDeck(), 'Today'),
  moreNew: () => { const nw = newList(5); S = null; startSession(nw, 'New phrases'); },
  cs: e => { V.cs = e.dataset.v; render(); },
  dir: e => { PREF.dir = e.dataset.v; savePref(); render(); },
  startCards: () => {
    if (V.cs === 'today') return startSession(todayDeck(), 'Today');
    if (V.cs === 'saved') return startSession(shuffle(CARDS.filter(c => mark('p:' + c.id))), 'Saved phrases');
    if (V.cs === 'unit') { const id = $('#cu').value; V.cu = id; return startSession(BYUNIT[id].slice(), UI[id].label); }
    if (V.cs === 'sec') { const s = +$('#csec').value; V.csec = s; return startSession(shuffle(CARDS.filter(c => c.ui <= posUnit().i && UI[c.u].s === s)).slice(0, 30), 'Section ' + s); }
  },
  studyUnit: e => startSession(BYUNIT[e.dataset.id].slice(), UI[e.dataset.id].label),
  quizUnit: e => startQuiz(BYUNIT[e.dataset.id], UI[e.dataset.id].label),
  flip: () => { if (S && !S.flip) { S.flip = true; renderOverlay(); } },
  rate: e => rateCard(+e.dataset.v),
  endSession: () => { S = null; renderOverlay(); render(); },
  qs: e => { V.qs = e.dataset.v; render(); },
  qm: e => { V.qm = e.dataset.v; render(); },
  qn: e => { V.qn = +e.dataset.v; render(); },
  startQuiz: () => {
    const pu = posUnit();
    const pool = V.qs === 'unit' ? BYUNIT[pu.id] : V.qs === 'saved' ? CARDS.filter(c => mark('p:' + c.id)) : V.qs === 'weak' ? CARDS.filter(c => P.cards[c.id] && P.cards[c.id][5] > 0) : CARDS.filter(c => c.ui <= pu.i);
    startQuiz(pool, { learned: 'Up to ' + pu.label, unit: pu.label, saved: 'Saved phrases', weak: 'Often missed' }[V.qs]);
  },
  pick: e => { if (!Q.answered) answer(e.dataset.v); },
  uml: e => { const i = $('#qin'); const a = i.selectionStart ?? i.value.length, b = i.selectionEnd ?? a; i.value = i.value.slice(0, a) + e.dataset.v + i.value.slice(b); i.focus(); i.setSelectionRange(a + 1, a + 1); },
  nextQ: () => { Q.i++; if (Q.i < Q.items.length) prepQ(); Q.typed = ''; renderOverlay(); },
  retryWrong: () => { const ids = Q.wrong.slice(); Q = null; startQuiz(ids.map(id => CI[id]), 'Retry missed'); },
  endQuiz: () => { Q = null; renderOverlay(); render(); },
  npd: e => { setSynced('npd', +e.dataset.v); render(); },
  ord: e => { setSynced('ord', e.dataset.v); render(); },
  speed: e => { PREF.rate = +e.dataset.v; savePref(); render(); },
  expFile: async () => {
    try {
      const d = new Date(), name = `lernbuch-progress-${dkey()}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
      const blob = new Blob([JSON.stringify(payload())], { type: 'application/json' });
      const file = typeof File === 'function' ? new File([blob], name, { type: 'application/json' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: name }); } catch (e) { if (e && e.name === 'AbortError') return; throw e; }
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }
      PREF.lastExport = Date.now(); savePref(); toast('Backup file created');
    } catch (e) { toast('Could not save the file, use "Copy code".'); }
  },
  expCode: async () => {
    const code = await encode(payload());
    let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { }
    PREF.lastExport = Date.now(); savePref();
    $('#expOut').innerHTML = ok ? '<div class="fb ok">Code copied to clipboard. On the other device: Settings › Paste code.</div>' : `<label class="f">Copy this code<textarea readonly id="codeOut">${esc(code)}</textarea></label>`;
    if (!ok) { const t = $('#codeOut'); t.focus(); t.select(); }
  },
  impPaste: () => { V.imp = { paste: true }; $('#impBox').innerHTML = impView(); $('#pasteBox').focus(); },
  impRead: () => loadImport($('#pasteBox').value),
  impCancel: () => { V.imp = null; $('#impBox').innerHTML = ''; },
  impMerge: () => applyImport(false),
  impReplace: () => { if (!V.imp.sure) { V.imp.sure = true; $('#impBox').innerHTML = impView(); } else applyImport(true); },
  undoImp: () => { const b = readLS(LSB); if (!b) return; P = Object.assign(blank(), b); for (const k of SYNCED) P[k + 'T'] = Date.now(); for (const n of DOCS) delete remote[n]; try { localStorage.removeItem(LSB); } catch (e) { } commit(); toast('Import undone'); render(); },
  reset: () => { V.confirmReset = true; render(); },
  resetNo: () => { V.confirmReset = false; render(); },
  resetYes: () => { writeLS(LSB, P); const keep = { pos: P.pos, posT: Date.now() }; P = Object.assign(blank(), keep); for (const n of DOCS) delete remote[n]; V.confirmReset = false; commit(); toast('Progress reset (can still be undone)'); render(); },
};
document.addEventListener('click', ev => {
  const e = ev.target.closest('[data-act]'); if (!e) return;
  const a = e.dataset.act;
  if (S && S._swiped && a === 'flip') { S._swiped = false; return; }
  if (ACT[a]) { if (e.tagName === 'A' && a === 'endSession') { S = null; renderOverlay(); return; } ev.preventDefault(); ACT[a](e, ev); }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.ps) { const p = t.id.slice(0, -1), sec = SECS.find(s => s.s === +t.value); $('#' + p + 'n').innerHTML = Array.from({ length: sec.units }, (_, i) => `<option value="${i + 1}">Unit ${i + 1}</option>`).join(''); }
  if (t.id === 'impFile' && t.files[0]) { t.files[0].text().then(loadImport); t.value = ''; }
});
let lqT = null;
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'lq' || t.id === 'gq') {
    clearTimeout(lqT);
    lqT = setTimeout(() => { if (t.id === 'lq') V.lq = t.value; else { V.gq = t.value; V.gn = 40; } const pos = t.selectionStart; render(); const n = $('#' + t.id); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 180);
  }
});
document.addEventListener('submit', ev => { if (ev.target.id === 'qform') { ev.preventDefault(); const v = $('#qin').value; if (v.trim()) answer(v); } });
document.addEventListener('keydown', ev => {
  if (S && !S.done) {
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); if (!S.flip) ACT.flip(); else rateCard(3); }
    else if (S.flip && '1234'.includes(ev.key)) rateCard(+ev.key);
    else if (ev.key === 'Escape') ACT.endSession();
  } else if (S && S.done && ev.key === 'Escape') ACT.endSession();
  else if (Q) {
    if (ev.key === 'Escape') ACT.endQuiz();
    else if (Q.answered && ev.key === 'Enter' && Q.i < Q.items.length) { ev.preventDefault(); ACT.nextQ(); }
    else if (Q.mode === 'mc' && !Q.answered && '1234'.includes(ev.key) && Q.opts) answer(Q.opts[+ev.key - 1]);
  }
});
// swipe on the flashcard: left = Again, right = Good (after the answer is shown)
let sx = null, sy = null;
document.addEventListener('pointerdown', ev => { if (ev.target.closest('#fcard')) { sx = ev.clientX; sy = ev.clientY; } });
document.addEventListener('pointerup', ev => {
  if (sx === null || !S) return;
  const dx = ev.clientX - sx, dy = ev.clientY - sy; sx = null;
  if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { S._swiped = true; if (!S.flip) { S.flip = true; renderOverlay(); } else rateCard(dx < 0 ? 1 : 3); setTimeout(() => { if (S) S._swiped = false; }, 400); }
});
window.addEventListener('hashchange', () => { if (S || Q) { S = null; Q = null; renderOverlay(); } go(); });

// ---------- boot ----------
async function boot() {
  try {
    const r = await fetch('data.json');
    let got = 0; const chunks = []; const rd = r.body && r.body.getReader ? r.body.getReader() : null;
    let text;
    if (rd) { for (; ;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; $('#ld').textContent = `Loading course data… ${Math.round(got / 1024)} KB`; } text = new TextDecoder().decode(await new Blob(chunks).arrayBuffer()); }
    else text = await r.text();
    buildCourse(JSON.parse(text));
  } catch (e) { $('#main').innerHTML = '<div class="loading"><h2>Could not load course data</h2><p>Please reload the page.</p></div>'; return; }
  go();
  setSync('local');
  startSync();
}
boot();
}
