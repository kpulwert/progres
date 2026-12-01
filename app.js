'use strict';

/* =========================================================
   Progres – plan treningowy i progresja (PWA, dane lokalne)
   ========================================================= */

const KEY = 'progres.v1';
const APP_VERSION = '1.0';
const DAYS_PL = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota'];
const DAYS_SHORT = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];
const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
const MONTHS_NOM = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
const MONTHS_SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];
const UNITS = { kg: 'kg', hantel: 'kg / hantel', noga: 'kg / nogę', bw: 'masa ciała' };
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/* ---------- Utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const clone = (o) => JSON.parse(JSON.stringify(o));
const pad = (n) => String(n).padStart(2, '0');
const sum = (a) => a.reduce((x, y) => x + y, 0);

function isoDate(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function parseISO(s) { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); }
function mondayOf(d) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return isoDate(x);
}
function num(v) {
  if (v == null || v === '') return null;
  const n = parseFloat(String(v).replace(',', '.').replace(/\s/g, ''));
  return isFinite(n) ? n : null;
}
function fmt(n, dec = 1) {
  if (n == null || !isFinite(n)) return '–';
  return Number(n).toLocaleString('pl-PL', { maximumFractionDigits: dec, minimumFractionDigits: 0 });
}
function inVal(n) { return n == null ? '' : String(n).replace('.', ','); }
function round2(n) { return Math.round(n * 100) / 100; }
function plural(n, one, few, many) {
  const a = Math.abs(n), n10 = a % 10, n100 = a % 100;
  if (a === 1) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return few;
  return many;
}
function fmtDuration(ms) {
  const m = Math.max(1, Math.round(ms / 60000));
  if (m < 60) return m + ' min';
  return Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
}
function fmtClock(sec) {
  sec = Math.max(0, Math.floor(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? h + ':' + pad(m) + ':' + pad(s) : m + ':' + pad(s);
}
function fmtDateLong(d) { return DAYS_PL[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()]; }
function fmtDate(iso) { const d = parseISO(iso); return d.getDate() + ' ' + MONTHS[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''); }
function fmtDateShort(ms, withYear) { const d = new Date(ms); return d.getDate() + ' ' + MONTHS_SHORT[d.getMonth()] + (withYear ? ' ' + String(d.getFullYear()).slice(2) : ''); }
function relDay(iso) {
  const diff = Math.round((parseISO(isoDate()) - parseISO(iso)) / 86400000);
  if (diff === 0) return 'dziś';
  if (diff === 1) return 'wczoraj';
  if (diff < 0) return fmtDate(iso);
  if (diff < 7) return diff + ' dni temu';
  return fmtDate(iso);
}
function fmtVolume(v) { return v >= 1000 ? fmt(v / 1000, 1) + ' t' : fmt(v, 0) + ' kg'; }
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function safeUrl(u) { return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : ''; }
function repText(ex) { return ex.repMin === ex.repMax ? String(ex.repMin) : ex.repMin + '–' + ex.repMax; }

/* ---------- Icons ---------- */
const sv = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
const I = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.6v12.8a1 1 0 0 0 1.53.85l10.2-6.4a1 1 0 0 0 0-1.7L9.53 4.75A1 1 0 0 0 8 5.6z"/></svg>',
  check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="2.6"'),
  chevR: sv('<path d="M9 6l6 6-6 6"/>'),
  chevL: sv('<path d="M15 5l-7 7 7 7"/>', 'stroke-width="2.2"'),
  chevUp: sv('<path d="M6 15l6-6 6 6"/>'),
  chevDown: sv('<path d="M6 9l6 6 6-6"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  minus: sv('<path d="M5 12h14"/>'),
  x: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
  up: sv('<path d="M12 19V5M6 11l6-6 6 6"/>', 'stroke-width="2.2"'),
  down: sv('<path d="M12 5v14M6 13l6 6 6-6"/>', 'stroke-width="2.2"'),
  target: sv('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8" fill="currentColor"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/>'),
  trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>'),
  video: sv('<circle cx="12" cy="12" r="9"/><path d="M10 8.7v6.6l5.5-3.3z" fill="currentColor" stroke-width="1.2"/>'),
  clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  layers: sv('<path d="M12 3.5l8.5 4.5-8.5 4.5L3.5 8 12 3.5z"/><path d="M3.5 12.5l8.5 4.5 8.5-4.5"/>'),
  list: sv('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  trophy: sv('<path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5.5a2.5 2.5 0 0 0 3 3.5M16 6h2.5a2.5 2.5 0 0 1-3 3.5M12 13v3.5M8.5 20h7M9.5 16.5h5V20h-5z"/>'),
  note: sv('<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20V3.5z"/><path d="M9 11h7M9 15h5"/>'),
  share: sv('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-8"/>'),
  moon: sv('<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/>'),
  chart: sv('<path d="M4 19h16M5 15l4-4 3 3 7-7"/>'),
  calendar: sv('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  dumbbell: sv('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  scale: sv('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M7.5 10.5a5.5 5.5 0 0 1 9 0"/><path d="M12 12.5l1.8-3"/>'),
  download: sv('<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>'),
  upload: sv('<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 20h14"/>'),
  edit: sv('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>'),
  more: sv('<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>'),
  bolt: sv('<path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z"/>'),
  reset: sv('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>')
};

/* ---------- State ---------- */
function defaultSettings() {
  return { startDate: mondayOf(new Date()), regression: false, restTimer: true, sound: true, hideInstall: false, lastBackup: null };
}
function defaultState() {
  return { v: 1, plan: clone(window.DEFAULT_PLAN), sessions: [], body: [], draft: null, settings: defaultSettings() };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.plan && Array.isArray(s.plan.days)) {
      const d = defaultState();
      return Object.assign(d, s, { settings: Object.assign(defaultSettings(), s.settings || {}) });
    }
  } catch (e) { /* uszkodzone dane – start od zera */ }
  return defaultState();
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { toast('Nie udało się zapisać danych w telefonie'); }
}

const UI = { progTab: 'charts', exId: null, metric: 'w', bodyMetric: 'weight', bodyRange: '3m' };

/* ---------- Domain ---------- */
const findDay = (id) => S.plan.days.find((d) => d.id === id);
function findEx(exId) {
  for (const d of S.plan.days) {
    const e = d.exercises.find((x) => x.id === exId);
    if (e) return { day: d, ex: e };
  }
  return null;
}
function sessionOrder(a, b) { return a.date === b.date ? (a.start || 0) - (b.start || 0) : (a.date < b.date ? -1 : 1); }
function sortedSessions() { return S.sessions.slice().sort(sessionOrder); }
function validSets(entry) { return (entry.sets || []).filter((s) => s.r != null && s.r > 0); }

/* Historia ćwiczenia (rosnąco). before = sesja, przed którą liczymy. */
function exHistory(exId, before) {
  const out = [];
  for (const s of sortedSessions()) {
    if (before && sessionOrder(s, before) >= 0) continue;
    for (const e of s.exercises) {
      if (e.exId !== exId) continue;
      const sets = validSets(e);
      if (sets.length) out.push({ session: s, entry: e, sets });
    }
  }
  return out;
}
const topWeight = (sets) => Math.max(0, ...sets.map((s) => s.w || 0));
const e1rm = (sets) => Math.max(0, ...sets.map((s) => (s.w || 0) > 0 ? s.w * (1 + s.r / 30) : 0));
const volume = (sets) => sum(sets.map((s) => (s.w || 0) * s.r));
const totalReps = (sets) => sum(sets.map((s) => s.r));
const bestReps = (sets) => Math.max(0, ...sets.map((s) => s.r));

function setsText(sets, unit) {
  if (!sets.length) return '';
  const ws = [...new Set(sets.map((s) => s.w || 0))];
  const reps = sets.map((s) => s.r).join(' · ');
  if (unit === 'bw' && ws.length === 1 && !ws[0]) return reps + ' powt.';
  if (ws.length === 1) return fmt(ws[0], 2) + ' kg × ' + reps;
  return sets.map((s) => fmt(s.w || 0, 2) + '×' + s.r).join(' · ');
}
function rirText(sets) {
  if (!sets.some((s) => s.rir != null)) return '';
  return 'RIR ' + sets.map((s) => (s.rir == null ? '–' : s.rir)).join('/');
}

/* Podpowiedź ciężaru na następny trening.
   Górny zakres powtórzeń zrobiony we wszystkich seriach → + skok (domyślnie 2,5 kg). */
function suggest(ex) {
  const h = exHistory(ex.id);
  const last = h[h.length - 1];
  const n = ex.sets;
  const bw = ex.unit === 'bw';
  const inc = num(ex.increment) || 2.5;
  if (!last) {
    const w = bw ? null : (ex.startWeight != null ? ex.startWeight : null);
    return {
      w, reps: Array(n).fill(ex.repMin), kind: 'start',
      text: bw ? 'Pierwszy trening – zrób tyle powtórzeń, ile dasz radę w zakresie' :
        w != null ? 'Ciężar startowy z planu' : 'Pierwszy trening – dobierz ciężar z zapasem 2–3 powtórzeń'
    };
  }
  const sets = last.sets;
  const w = topWeight(sets) || null;
  const top = sets.length >= n && sets.every((s) => s.r >= ex.repMax);
  const lastRep = (i) => (sets[i] || sets[sets.length - 1]).r;
  if (top) {
    if (bw && !w) return { w: null, reps: Array(n).fill(ex.repMax), kind: 'top', text: 'Górny zakres zrobiony – czas utrudnić ćwiczenie lub dodać obciążenie' };
    return { w: round2((w || 0) + inc), reps: Array(n).fill(ex.repMin), kind: 'up', prev: w, text: '+' + fmt(inc, 2) + ' kg – ostatnio górny zakres zrobiony we wszystkich seriach' };
  }
  const fail = sets.some((s) => s.r < ex.repMin);
  if (fail && S.settings.regression && w && !bw) {
    const nw = round2(Math.max(inc, Math.floor((w * 0.9) / inc + 1e-9) * inc));
    return { w: nw, reps: Array(n).fill(ex.repMin), kind: 'down', prev: w, text: 'Regresja −10% – ostatnio zabrakło powtórzeń do dolnego zakresu' };
  }
  const reps = Array.from({ length: n }, (_, i) => Math.min(ex.repMax, Math.max(ex.repMin, lastRep(i) + 1)));
  return { w, reps, kind: 'hold', prev: w, text: 'Ten sam ciężar – dobijaj do ' + ex.repMax + ' powt. w każdej serii' };
}
function sugLabel(ex, sg) {
  if (ex.unit === 'bw') return sg.w ? '+' + fmt(sg.w, 2) + ' kg' : repText(ex) + ' powt.';
  return sg.w != null ? fmt(sg.w, 2) + ' kg' : 'dobierz';
}

function weekNo() {
  const a = parseISO(mondayOf(parseISO(S.settings.startDate || isoDate())));
  const b = parseISO(mondayOf(new Date()));
  return Math.max(1, Math.floor(Math.round((b - a) / 86400000) / 7) + 1);
}
function hasWeekdays() { return S.plan.days.some((d) => d.weekday != null); }
function rotationNext() {
  const days = S.plan.days;
  if (!days.length) return null;
  const last = sortedSessions().slice(-1)[0];
  const idx = last ? days.findIndex((d) => d.id === last.dayId) : -1;
  return days[(idx + 1) % days.length];
}
function plannedFor(date) {
  if (!hasWeekdays()) return null;
  const list = S.plan.days.filter((d) => d.weekday === date.getDay());
  if (!list.length) return null;
  const iso = isoDate(date);
  return list.find((d) => !S.sessions.some((s) => s.date === iso && s.dayId === d.id)) || list[0];
}
function nextPlanned(from) {
  if (hasWeekdays()) {
    for (let i = 1; i <= 7; i++) {
      const dt = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
      const d = S.plan.days.find((x) => x.weekday === dt.getDay());
      if (d) return { day: d, date: dt };
    }
  }
  const d = rotationNext();
  return d ? { day: d, date: null } : null;
}
function weekStreak() {
  const weeks = new Set(S.sessions.map((s) => mondayOf(parseISO(s.date))));
  const d = parseISO(mondayOf(new Date()));
  if (!weeks.has(isoDate(d))) d.setDate(d.getDate() - 7);
  let n = 0;
  while (weeks.has(isoDate(d))) { n++; d.setDate(d.getDate() - 7); }
  return n;
}
function sessionStats(s) {
  const all = s.exercises.flatMap((e) => validSets(e));
  return { sets: all.length, volume: volume(all), reps: totalReps(all), dur: (s.end || s.start) - s.start };
}
function estMinutes(day) {
  const sec = sum(day.exercises.map((e) => e.sets * (45 + (num(e.rest) || 0))));
  return Math.max(10, Math.round(sec / 60 / 5) * 5);
}

/* ---------- UI helpers ---------- */
let toastTimer = null;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
let sheetResolve = null;
function openSheet(html) {
  const root = $('#sheet');
  root.innerHTML = `<div class="sheet-backdrop" data-act="closeSheet"></div><div class="sheet-panel" role="dialog" aria-modal="true"><div class="sheet-grip"></div>${html}</div>`;
  root.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('open')));
}
function closeSheet() {
  const root = $('#sheet');
  if (root.hidden) return;
  if (document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
  root.classList.remove('open');
  if (sheetResolve) { const r = sheetResolve; sheetResolve = null; r(false); }
  setTimeout(() => { if (!root.classList.contains('open')) { root.hidden = true; root.innerHTML = ''; } }, 300);
}
function confirmSheet({ title, text = '', ok = 'Potwierdź', cancel = 'Anuluj', danger = false }) {
  return new Promise((resolve) => {
    openSheet(`<h2>${esc(title)}</h2>${text ? `<p>${esc(text)}</p>` : ''}
      <div class="stack">
        <button class="btn btn-block ${danger ? 'btn-danger' : 'btn-primary'}" data-act="sheetOk">${esc(ok)}</button>
        <button class="btn btn-block btn-ghost" data-act="closeSheet">${esc(cancel)}</button>
      </div>`);
    sheetResolve = resolve;
  });
}

/* ---------- Views: Today ---------- */
function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Dobry wieczór';
  if (h < 12) return 'Dzień dobry';
  if (h < 18) return 'Cześć';
  return 'Dobry wieczór';
}
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function isStandalone() { return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; }

function viewToday() {
  if (S.draft) return viewWorkout();
  const now = new Date();
  const today = isoDate(now);
  const sessToday = sortedSessions().filter((s) => s.date === today);
  const planned = hasWeekdays() ? plannedFor(now) : rotationNext();
  const plannedDone = planned && sessToday.some((s) => s.dayId === planned.id);

  let hero;
  if (planned && !plannedDone) hero = heroStart(planned, hasWeekdays() ? 'Dzisiaj' : 'Następny w kolejce');
  else if (sessToday.length) hero = heroDone(sessToday[sessToday.length - 1]);
  else hero = heroRest();

  const install = (isIOS() && !isStandalone() && !S.settings.hideInstall) ? `
    <div class="card install-tip">
      <div class="ic">${I.share}</div>
      <div class="main"><b>Zainstaluj na iPhonie</b>W Safari stuknij Udostępnij, potem „Do ekranu początkowego”. Aplikacja będzie działać offline jak zwykła apka.</div>
      <button class="icon-btn" data-act="hideInstall" aria-label="Ukryj">${I.x}</button>
    </div>` : '';

  return `
    ${install}
    <div class="page-head">
      <div>
        <div class="eyebrow">${esc(capitalize(fmtDateLong(now)))}</div>
        <h1 class="large-title">${greeting()}</h1>
      </div>
    </div>
    ${weekStrip(now)}
    ${hero}
    ${S.plan.days.length > 1 ? `<div class="center" style="margin-top:12px"><button class="btn btn-ghost btn-sm" data-act="chooseWorkout">${I.list}Wybierz inny trening</button></div>` : ''}
    ${statsRow(now)}
    ${bodyMini()}
  `;
}

function weekStrip(now) {
  const mon = parseISO(mondayOf(now));
  const today = isoDate(now);
  let html = '<div class="week">';
  for (let i = 0; i < 7; i++) {
    const d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    const iso = isoDate(d);
    const done = S.sessions.some((s) => s.date === iso);
    const planned = S.plan.days.some((x) => x.weekday === d.getDay());
    html += `<div class="wd ${done ? 'done' : ''} ${planned ? 'planned' : ''} ${iso === today ? 'today' : ''}">
      <div class="d">${DAYS_SHORT[d.getDay()]}</div><div class="n num">${d.getDate()}</div><div class="dot"></div></div>`;
  }
  return html + '</div>';
}

function heroStart(day, label) {
  const total = sum(day.exercises.map((e) => e.sets));
  const labels = exLabels(day.exercises);
  const items = day.exercises.map((ex, i) => {
    const sg = suggest(ex);
    const up = sg.kind === 'up';
    return `<li><span class="n">${labels[i]}</span><span class="nm">${esc(ex.name)}</span>
      <span class="w num ${up ? 'up' : ''}">${up ? I.up.replace('<svg', '<svg width="14" height="14"') : ''}${esc(sugLabel(ex, sg))}</span></li>`;
  }).join('');
  return `<section class="hero">
    <div class="eyebrow">${esc(label)} · Tydzień ${weekNo()}</div>
    <h2 class="hero-title">${esc(day.name)}</h2>
    <div class="hero-meta">
      <span>${I.dumbbell}${day.exercises.length} ${plural(day.exercises.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')}</span>
      <span>${I.layers}${total} ${plural(total, 'seria', 'serie', 'serii')}</span>
      <span>${I.clock}ok. ${estMinutes(day)} min</span>
    </div>
    ${day.exercises.length ? `<ul class="hero-list">${items}</ul>` : '<p class="muted">Ten dzień nie ma jeszcze ćwiczeń. Dodaj je w zakładce Plan.</p>'}
    <button class="btn btn-primary btn-block" data-act="startWorkout" data-id="${esc(day.id)}" ${day.exercises.length ? '' : 'disabled'}>${I.play}Rozpocznij trening</button>
  </section>`;
}

function heroDone(s) {
  const st = sessionStats(s);
  const next = nextPlanned(new Date());
  return `<section class="hero">
    <div class="eyebrow">Dzisiaj · zrobione</div>
    <h2 class="hero-title">Trening zaliczony</h2>
    <div class="hero-meta">
      <span>${I.dumbbell}${esc(s.dayName)}</span>
      <span>${I.clock}${fmtDuration(st.dur)}</span>
      <span>${I.layers}${st.sets} ${plural(st.sets, 'seria', 'serie', 'serii')}</span>
      <span>${I.bolt}${fmtVolume(st.volume)}</span>
    </div>
    ${next ? `<p class="muted" style="margin:0 0 16px">Następny trening: <b style="color:var(--text)">${esc(next.day.name)}</b>${next.date ? ' · ' + DAYS_PL[next.date.getDay()] : ''}. Regeneracja to też część planu.</p>` : ''}
    <a class="btn btn-block" href="#/summary/${esc(s.id)}">Zobacz podsumowanie</a>
  </section>`;
}

function heroRest() {
  const next = nextPlanned(new Date());
  return `<section class="hero">
    <div class="eyebrow">Tydzień ${weekNo()} · dzień wolny</div>
    <h2 class="hero-title">Regeneracja</h2>
    <p class="muted" style="margin:0 0 18px">Mięśnie rosną, kiedy odpoczywasz. Zadbaj o sen i białko.${next ? ` Następny trening: <b style="color:var(--text)">${esc(next.day.name)}</b>${next.date ? ' · ' + DAYS_PL[next.date.getDay()] : ''}.` : ''}</p>
    ${next ? `<button class="btn btn-block" data-act="startWorkout" data-id="${esc(next.day.id)}">${I.play}Zrób teraz: ${esc(next.day.name)}</button>` : ''}
  </section>`;
}

function statsRow(now) {
  const mon = mondayOf(now);
  const thisWeek = S.sessions.filter((s) => mondayOf(parseISO(s.date)) === mon).length;
  const target = hasWeekdays() ? S.plan.days.filter((d) => d.weekday != null).length : S.plan.days.length;
  const streak = weekStreak();
  const pct = target ? Math.min(1, thisWeek / target) : 0;
  const C = 2 * Math.PI * 15;
  return `<div class="stats">
    <div class="stat">
      <div class="ring-stat">
        <svg class="ring" width="38" height="38" viewBox="0 0 38 38"><circle cx="19" cy="19" r="15" fill="none" stroke="var(--surface-3)" stroke-width="4"/>
        <circle cx="19" cy="19" r="15" fill="none" stroke="var(--accent)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - pct)).toFixed(1)}" transform="rotate(-90 19 19)"/></svg>
        <div class="v num">${thisWeek}<small>/${target}</small></div>
      </div>
      <div class="l">w tym tygodniu</div>
    </div>
    <div class="stat"><div class="v num">${streak}</div><div class="l">${plural(streak, 'tydzień', 'tygodnie', 'tygodni')} z rzędu</div></div>
    <div class="stat"><div class="v num">${S.sessions.length}</div><div class="l">${plural(S.sessions.length, 'trening', 'treningi', 'treningów')} łącznie</div></div>
  </div>`;
}

function bodyMini() {
  const b = S.body.slice().sort((a, c) => (a.date < c.date ? -1 : 1));
  const lastW = [...b].reverse().find((x) => x.weight != null);
  const lastT = [...b].reverse().find((x) => x.waist != null);
  const firstW = b.find((x) => x.weight != null);
  const firstT = b.find((x) => x.waist != null);
  const delta = (l, f, u, unit) => (l && f && l !== f) ? `<div class="delta num">${l[u] - f[u] > 0 ? '+' : ''}${fmt(l[u] - f[u], 1)} ${unit} od startu</div>` : `<div class="delta">${l ? esc(relDay(l.date)) : 'brak pomiarów'}</div>`;
  return `<h2 class="section-title">Pomiary ciała <a class="link" href="#/body">Wszystkie</a></h2>
    <div class="stats two">
      <div class="stat"><div class="l" style="margin:0 0 4px">Waga</div><div class="v num">${lastW ? fmt(lastW.weight, 1) : '–'}<small>kg</small></div>${delta(lastW, firstW, 'weight', 'kg')}</div>
      <div class="stat"><div class="l" style="margin:0 0 4px">Talia</div><div class="v num">${lastT ? fmt(lastT.waist, 1) : '–'}<small>cm</small></div>${delta(lastT, firstT, 'waist', 'cm')}</div>
    </div>
    <button class="btn btn-block" style="margin-top:12px" data-act="quickBody">${I.plus}Dodaj pomiar</button>`;
}

/* ---------- Views: Workout ---------- */
function exLabels(list) {
  const labels = [];
  let n = 0;
  for (let i = 0; i < list.length; i++) {
    const g = list[i].group;
    const prevSame = i > 0 && g && list[i - 1].group === g;
    const nextSame = i < list.length - 1 && g && list[i + 1].group === g;
    if (!prevSame) n++;
    if (g && (prevSame || nextSame)) {
      let k = 0;
      for (let j = i - 1; j >= 0 && list[j].group === g; j--) k++;
      labels.push(n + String.fromCharCode(65 + k));
    } else labels.push(String(n));
  }
  return labels;
}
function blocks(list) {
  const out = [];
  list.forEach((ex, i) => {
    const last = out[out.length - 1];
    if (ex.group && last && last.group === ex.group) last.items.push(i);
    else out.push({ group: ex.group || '', items: [i] });
  });
  return out;
}
function draftCounts() {
  const all = S.draft.exercises.flatMap((e) => e.sets);
  return { total: all.length, done: all.filter((s) => s.done).length };
}

function viewWorkout() {
  const d = S.draft;
  const c = draftCounts();
  const labels = exLabels(d.exercises);
  const body = blocks(d.exercises).map((b) => {
    const cards = b.items.map((i) => exCard(d.exercises[i], i, labels[i])).join('');
    return b.items.length > 1 ? `<div class="superset"><div class="superset-label">Seria łączona</div>${cards}</div>` : cards;
  }).join('');
  return `
    <div class="wk-bar">
      <div class="wk-bar-row">
        <button class="icon-btn" data-act="workoutMenu" aria-label="Opcje treningu">${I.more}</button>
        <div class="wk-title">
          <div class="t">${esc(d.dayName)}</div>
          <div class="s num"><span id="elapsed">${fmtClock((Date.now() - d.start) / 1000)}</span> · <span id="wk-count">${c.done}/${c.total}</span> serii</div>
        </div>
        <button class="btn btn-primary btn-sm" data-act="finishWorkout">Zakończ</button>
      </div>
      <div class="progress"><div id="wk-progress" style="width:${c.total ? (c.done / c.total) * 100 : 0}%"></div></div>
    </div>
    ${body}
    <div class="stack" style="margin-top:20px">
      <button class="btn btn-primary btn-block" data-act="finishWorkout">${I.check}Zakończ i zapisz trening</button>
    </div>`;
}

function exCard(e, i, label) {
  const sg = e.sug;
  const bw = e.unit === 'bw';
  const complete = e.sets.length && e.sets.every((s) => s.done);
  const video = safeUrl(e.video);
  const hintCls = sg.kind === 'up' ? 'up' : sg.kind === 'down' ? 'down' : '';
  const hintIc = sg.kind === 'up' ? I.up : sg.kind === 'down' ? I.down : sg.kind === 'start' ? I.info : I.target;
  const rows = e.sets.map((s, j) => `
    <div class="set-row ${s.done ? 'done' : ''}">
      <span class="set-no">${j + 1}</span>
      <input class="num" data-bind="set" data-e="${i}" data-j="${j}" data-f="w" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${esc(inVal(s.w))}" placeholder="${bw ? 'MC' : (sg.w != null ? esc(inVal(sg.w)) : 'kg')}" aria-label="Ciężar, seria ${j + 1}">
      <input class="num" data-bind="set" data-e="${i}" data-j="${j}" data-f="r" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" autocomplete="off" value="${esc(inVal(s.r))}" placeholder="${esc(s.t != null ? s.t : e.repMin)}" aria-label="Powtórzenia, seria ${j + 1}">
      <input class="num" data-bind="set" data-e="${i}" data-j="${j}" data-f="rir" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" value="${esc(inVal(s.rir))}" placeholder="–" aria-label="RIR, seria ${j + 1}">
      <button class="check" data-act="toggleSet" data-e="${i}" data-j="${j}" aria-label="Seria zrobiona">${I.check}</button>
    </div>`).join('');
  return `<section class="ex-card ${complete ? 'complete' : ''}" id="ex-${i}">
    <div class="ex-head">
      <div class="ex-idx">${complete ? I.check.replace('<svg', '<svg width="17" height="17"') : esc(label)}</div>
      <div style="flex:1;min-width:0">
        <h3 class="ex-name">${esc(e.name)}</h3>
        <div class="ex-meta num"><span>${e.nSets} × ${esc(repText(e))}</span>${e.tempo ? `<span>tempo ${esc(e.tempo)}</span>` : ''}<span>${e.rest ? 'przerwa ' + fmtClock(e.rest) : 'bez przerwy'}</span><span>${esc(UNITS[e.unit] || 'kg')}</span></div>
      </div>
      ${video ? `<a class="icon-btn" href="${esc(video)}" target="_blank" rel="noopener" aria-label="Film instruktażowy">${I.video}</a>` : ''}
    </div>
    <div class="ex-hint ${hintCls}">${hintIc}<div><b>${esc(sg.text)}</b>${e.lastText ? `<div>Ostatnio: ${esc(e.lastText)}</div>` : ''}</div></div>
    ${e.notes ? `<div class="ex-note">${esc(e.notes)}</div>` : ''}
    <div class="sets">
      <div class="set-head"><span>Seria</span><span>${bw ? '+kg' : 'kg'}</span><span>Powt.</span><span>RIR</span><span></span></div>
      ${rows}
    </div>
    <div class="ex-actions">
      <button class="chip-btn" data-act="addSet" data-e="${i}">${I.plus}Seria</button>
      ${e.sets.length > 1 ? `<button class="chip-btn" data-act="removeSet" data-e="${i}">${I.minus}Seria</button>` : ''}
      <button class="chip-btn push" data-act="exNote" data-e="${i}">${I.note}${e.note ? 'Notatka*' : 'Notatka'}</button>
    </div>
  </section>`;
}

function rerenderEx(i) {
  const el = document.getElementById('ex-' + i);
  if (!el || !S.draft) return render();
  const labels = exLabels(S.draft.exercises);
  el.outerHTML = exCard(S.draft.exercises[i], i, labels[i]);
  const c = draftCounts();
  const cnt = $('#wk-count'); if (cnt) cnt.textContent = c.done + '/' + c.total;
  const pr = $('#wk-progress'); if (pr) pr.style.width = (c.total ? (c.done / c.total) * 100 : 0) + '%';
}

function startWorkout(dayId) {
  const day = findDay(dayId);
  if (!day) return;
  closeSheet();
  S.draft = {
    id: uid(), dayId: day.id, dayName: day.name, start: Date.now(), restEnd: 0, restTotal: 0,
    exercises: day.exercises.map((ex) => {
      const sg = suggest(ex);
      const h = exHistory(ex.id);
      const last = h[h.length - 1];
      return {
        exId: ex.id, name: ex.name, unit: ex.unit, repMin: ex.repMin, repMax: ex.repMax, nSets: ex.sets,
        rest: num(ex.rest) || 0, tempo: ex.tempo || '', video: ex.video || '', notes: ex.notes || '', group: ex.group || '',
        sug: sg, note: '',
        lastText: last ? [setsText(last.sets, ex.unit), rirText(last.sets), relDay(last.session.date)].filter(Boolean).join(' · ') : '',
        sets: Array.from({ length: ex.sets }, (_, j) => ({ w: sg.w, r: null, rir: null, done: false, t: sg.reps[j] }))
      };
    })
  };
  save();
  keepAwake();
  if (location.hash !== '#/today') location.hash = '#/today'; else render();
  window.scrollTo(0, 0);
}

async function finishWorkout() {
  const d = S.draft;
  if (!d) return;
  if (document.activeElement) document.activeElement.blur();
  const c = draftCounts();
  if (!c.done) {
    const ok = await confirmSheet({ title: 'Brak zrobionych serii', text: 'Odhacz serie przyciskiem z prawej strony albo odrzuć ten trening.', ok: 'Odrzuć trening', cancel: 'Wróć do treningu', danger: true });
    if (ok) discardWorkout(true);
    return;
  }
  const left = c.total - c.done;
  const ok = await confirmSheet({
    title: 'Zakończyć trening?',
    text: left ? `Nieodhaczone serie (${left}) nie zostaną zapisane.` : 'Wszystkie serie zrobione. Zapisuję wyniki i liczę progresję.',
    ok: 'Zakończ i zapisz', cancel: 'Wróć do treningu'
  });
  if (!ok) return;
  const s = {
    id: d.id, dayId: d.dayId, dayName: d.dayName, date: isoDate(new Date(d.start)), start: d.start, end: Date.now(),
    exercises: d.exercises.map((e) => ({
      exId: e.exId, name: e.name, unit: e.unit, repMin: e.repMin, repMax: e.repMax, note: e.note || '',
      sets: e.sets.filter((x) => x.done && x.r > 0).map((x) => ({ w: x.w, r: x.r, rir: x.rir }))
    })).filter((e) => e.sets.length)
  };
  S.sessions.push(s);
  S.draft = null;
  save();
  stopRest();
  releaseWake();
  location.hash = '#/summary/' + s.id;
}

function discardWorkout(silent) {
  S.draft = null;
  save();
  stopRest();
  releaseWake();
  closeSheet();
  if (!silent) toast('Trening odrzucony');
  render();
}

/* ---------- Views: Summary ---------- */
function viewSummary(id) {
  const s = S.sessions.find((x) => x.id === id);
  if (!s) return notFound();
  const st = sessionStats(s);
  const prs = [];
  for (const e of s.exercises) {
    const sets = validSets(e);
    const prev = exHistory(e.exId, s);
    if (!prev.length || e.unit === 'bw' && !topWeight(sets)) {
      if (prev.length && e.unit === 'bw') {
        const pb = Math.max(...prev.map((p) => bestReps(p.sets)));
        if (bestReps(sets) > pb) prs.push({ name: e.name, text: 'Rekord powtórzeń: ' + bestReps(sets) + ' (poprzednio ' + pb + ')' });
      }
      continue;
    }
    const pw = Math.max(...prev.map((p) => topWeight(p.sets)));
    const pe = Math.max(...prev.map((p) => e1rm(p.sets)));
    if (topWeight(sets) > pw) prs.push({ name: e.name, text: 'Rekord ciężaru: ' + fmt(topWeight(sets), 2) + ' kg (poprzednio ' + fmt(pw, 2) + ' kg)' });
    else if (e1rm(sets) > pe + 0.01) prs.push({ name: e.name, text: 'Rekord szacowanego 1RM: ' + fmt(e1rm(sets), 1) + ' kg' });
  }
  const day = findDay(s.dayId);
  const nextList = day ? day.exercises.map((ex) => {
    const sg = suggest(ex);
    const up = sg.kind === 'up';
    return `<div class="list-item"><div class="main"><div class="t">${esc(ex.name)}</div><div class="s">${esc(up ? 'Górny zakres zrobiony' : sg.kind === 'down' ? 'Regresja −10%' : sg.kind === 'top' ? 'Utrudnij ćwiczenie' : 'Cel: ' + sg.reps.join(' · ') + ' powt.')}</div></div>
      <div class="end num">${up ? `<span class="badge accent">${I.up}${esc(sugLabel(ex, sg))}</span>` : esc(sugLabel(ex, sg))}</div></div>`;
  }).join('') : '';
  const headline = prs.length ? (prs.length === 1 ? 'Nowy rekord' : prs.length + ' ' + plural(prs.length, 'nowy rekord', 'nowe rekordy', 'nowych rekordów')) : 'Trening zaliczony';
  return `
    <a class="back" href="#/today">${I.chevL}Dziś</a>
    <svg class="done-mark" viewBox="0 0 100 100" fill="none"><circle cx="50" cy="50" r="44" stroke="var(--accent)" stroke-width="5" transform="rotate(-90 50 50)"/><path d="M31 51l13 13 26-27" stroke="var(--accent)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <div class="center">
      <div class="eyebrow">${esc(s.dayName)} · ${esc(fmtDate(s.date))}</div>
      <h1 class="large-title" style="margin-bottom:6px">${esc(headline)}</h1>
      <p class="muted" style="margin:0 0 20px">${prs.length ? 'Progres widać czarno na białym. Tak trzymaj.' : 'Każdy zapisany trening to krok do przodu.'}</p>
    </div>
    <div class="stats two">
      <div class="stat"><div class="v num">${fmtDuration(st.dur)}</div><div class="l">czas treningu</div></div>
      <div class="stat"><div class="v num">${st.sets}</div><div class="l">${plural(st.sets, 'seria', 'serie', 'serii')}</div></div>
      <div class="stat"><div class="v num">${fmtVolume(st.volume)}</div><div class="l">objętość (ciężar × powt.)</div></div>
      <div class="stat"><div class="v num">${st.reps}</div><div class="l">powtórzeń</div></div>
    </div>
    ${prs.length ? `<h2 class="section-title">Rekordy</h2><div class="card">${prs.map((p) => `<div class="pr"><div class="pr-ic">${I.trophy}</div><div><div style="font-weight:650">${esc(p.name)}</div><div class="muted small">${esc(p.text)}</div></div></div>`).join('')}</div>` : ''}
    ${nextList ? `<h2 class="section-title">Następnym razem</h2><div class="list">${nextList}</div>` : ''}
    <div style="margin-top:22px"><a class="btn btn-primary btn-block" href="#/today">Gotowe</a></div>
    <div class="center" style="margin-top:8px"><a class="btn btn-ghost btn-sm" href="#/session/${esc(s.id)}">${I.edit}Popraw zapis</a></div>`;
}

function notFound() {
  return `<a class="back" href="#/today">${I.chevL}Dziś</a><div class="empty"><div class="ic">${I.info}</div><b>Nie znaleziono</b>Ten wpis mógł zostać usunięty.</div>`;
}

/* ---------- Views: Progress ---------- */
function allExerciseOptions() {
  const groups = S.plan.days.map((d) => ({ label: d.name, items: d.exercises.map((e) => ({ id: e.id, name: e.name, unit: e.unit })) }));
  const inPlan = new Set(groups.flatMap((g) => g.items.map((i) => i.id)));
  const extra = new Map();
  for (const s of S.sessions) for (const e of s.exercises) if (!inPlan.has(e.exId) && !extra.has(e.exId)) extra.set(e.exId, { id: e.exId, name: e.name, unit: e.unit });
  if (extra.size) groups.push({ label: 'Spoza obecnego planu', items: [...extra.values()] });
  return groups;
}

function viewProgress() {
  const seg = `<div class="segmented" style="margin-bottom:18px">
    <button class="${UI.progTab === 'charts' ? 'on' : ''}" data-act="progTab" data-v="charts">Wykresy</button>
    <button class="${UI.progTab === 'history' ? 'on' : ''}" data-act="progTab" data-v="history">Historia</button></div>`;
  const head = `<div class="page-head"><div><div class="eyebrow">Tydzień ${weekNo()}</div><h1 class="large-title">Postępy</h1></div></div>`;
  if (UI.progTab === 'history') return head + seg + historyList();

  if (!S.sessions.length) {
    return head + seg + `<div class="card empty"><div class="ic">${I.chart}</div><b>Tu pojawią się Twoje wykresy</b>Zrób i zapisz pierwszy trening, a zobaczysz progresję każdego ćwiczenia.</div>`;
  }

  const groups = allExerciseOptions();
  const flat = groups.flatMap((g) => g.items);
  if (!UI.exId || !flat.some((x) => x.id === UI.exId)) {
    const withHist = flat.find((x) => exHistory(x.id).length);
    UI.exId = (withHist || flat[0] || {}).id;
  }
  const cur = flat.find((x) => x.id === UI.exId) || {};
  const bw = cur.unit === 'bw';
  const h = exHistory(UI.exId);

  const month = isoDate().slice(0, 7);
  const monthSess = S.sessions.filter((s) => s.date.slice(0, 7) === month);
  const monthVol = sum(monthSess.map((s) => sessionStats(s).volume));

  const metrics = bw ? [['reps', 'Powtórzenia'], ['best', 'Najlepsza seria']] : [['w', 'Ciężar'], ['e1rm', 'Szac. 1RM'], ['vol', 'Objętość']];
  if (!metrics.some((m) => m[0] === UI.metric)) UI.metric = metrics[0][0];
  const fn = { w: topWeight, e1rm, vol: volume, reps: totalReps, best: bestReps }[UI.metric];
  const unit = { w: 'kg', e1rm: 'kg', vol: 'kg', reps: 'powt.', best: 'powt.' }[UI.metric];
  const dec = UI.metric === 'vol' ? 0 : UI.metric === 'e1rm' ? 1 : 2;
  const pts = h.map((x) => ({ x: parseISO(x.session.date).getTime() + (x.session.start || 0) % 86400000, y: fn(x.sets), sub: setsText(x.sets, cur.unit) }));
  const lastV = pts.length ? pts[pts.length - 1].y : null;
  const firstV = pts.length ? pts[0].y : null;
  const dv = pts.length > 1 ? lastV - firstV : null;

  const options = groups.map((g) => `<optgroup label="${esc(g.label)}">${g.items.map((it) => `<option value="${esc(it.id)}" ${it.id === UI.exId ? 'selected' : ''}>${esc(it.name)}</option>`).join('')}</optgroup>`).join('');

  let records = '';
  if (h.length) {
    if (bw) {
      const best = Math.max(...h.map((x) => bestReps(x.sets)));
      records = `<div class="stat"><div class="v num">${best}</div><div class="l">najlepsza seria (powt.)</div></div>
        <div class="stat"><div class="v num">${h.length}</div><div class="l">${plural(h.length, 'sesja', 'sesje', 'sesji')}</div></div>`;
    } else {
      let bestSet = null;
      h.forEach((x) => x.sets.forEach((s) => { if (!bestSet || (s.w || 0) > (bestSet.w || 0) || ((s.w || 0) === (bestSet.w || 0) && s.r > bestSet.r)) bestSet = s; }));
      const bestE = Math.max(...h.map((x) => e1rm(x.sets)));
      records = `<div class="stat"><div class="v num">${fmt(bestSet.w || 0, 2)}<small>kg</small></div><div class="l">rekord ciężaru (× ${bestSet.r})</div></div>
        <div class="stat"><div class="v num">${fmt(bestE, 1)}<small>kg</small></div><div class="l">szacowany 1RM</div></div>`;
    }
  }
  const rows = h.slice(-8).reverse().map((x) => `<tr><td><div style="font-weight:600">${esc(fmtDate(x.session.date))}</div><div class="faint small">${esc(rirText(x.sets))}</div></td><td class="num">${esc(setsText(x.sets, cur.unit))}</td></tr>`).join('');

  return head + seg + `
    <div class="stats">
      <div class="stat"><div class="v num">${S.sessions.length}</div><div class="l">${plural(S.sessions.length, 'trening', 'treningi', 'treningów')}</div></div>
      <div class="stat"><div class="v num">${monthSess.length}</div><div class="l">w tym miesiącu</div></div>
      <div class="stat"><div class="v num">${fmtVolume(monthVol)}</div><div class="l">objętość w miesiącu</div></div>
    </div>
    <h2 class="section-title">Ćwiczenie</h2>
    <select class="select" data-bind="progEx" aria-label="Wybierz ćwiczenie">${options}</select>
    <div class="card" style="margin-top:12px">
      <div class="chart-head">
        <div>
          <div class="chart-big num">${lastV != null ? fmt(lastV, dec) : '–'}<small>${unit}</small></div>
          <div class="delta num ${dv > 0 ? 'up' : ''}">${dv != null ? (dv > 0 ? '+' : '') + fmt(dv, dec) + ' ' + unit + ' od pierwszego treningu' : pts.length ? 'Pierwszy zapis' : 'Brak zapisów'}</div>
        </div>
      </div>
      <div class="segmented" style="margin-bottom:14px">${metrics.map((m) => `<button class="${UI.metric === m[0] ? 'on' : ''}" data-act="metric" data-v="${m[0]}">${m[1]}</button>`).join('')}</div>
      ${chart(pts, { unit, dec, empty: 'To ćwiczenie nie ma jeszcze zapisów' })}
    </div>
    ${records ? `<div class="stats two" style="margin-top:12px">${records}</div>` : ''}
    ${rows ? `<h2 class="section-title">Ostatnie treningi</h2><div class="card"><table class="table"><thead><tr><th>Data</th><th>Serie</th></tr></thead><tbody>${rows}</tbody></table></div>` : ''}`;
}

function historyList() {
  const list = sortedSessions().reverse();
  if (!list.length) return `<div class="card empty"><div class="ic">${I.calendar}</div><b>Brak treningów</b>Zapisane treningi pojawią się tutaj.</div>`;
  let html = '', curMonth = '';
  for (const s of list) {
    const d = parseISO(s.date);
    const m = MONTHS_NOM[d.getMonth()] + ' ' + d.getFullYear();
    if (m !== curMonth) { if (curMonth) html += '</div>'; html += `<div class="month-head">${m}</div><div class="list">`; curMonth = m; }
    const st = sessionStats(s);
    html += `<a class="list-item" href="#/session/${esc(s.id)}">
      <div class="main"><div class="t">${esc(s.dayName)}</div><div class="s num">${esc(capitalize(DAYS_PL[d.getDay()]))}, ${d.getDate()} ${MONTHS[d.getMonth()]} · ${fmtDuration(st.dur)}</div></div>
      <div class="end num">${st.sets} ${plural(st.sets, 'seria', 'serie', 'serii')}<div class="faint small">${fmtVolume(st.volume)}</div></div>
      <span class="chev">${I.chevR}</span></a>`;
  }
  return html + '</div>';
}

function viewSession(id) {
  const s = S.sessions.find((x) => x.id === id);
  if (!s) return notFound();
  const st = sessionStats(s);
  const cards = s.exercises.map((e, ei) => `
    <section class="ex-card">
      <h3 class="ex-name">${esc(e.name)}</h3>
      <div class="ex-meta"><span>${esc(repText(e))} powt.</span><span>${esc(UNITS[e.unit] || 'kg')}</span></div>
      ${e.note ? `<div class="ex-note">${esc(e.note)}</div>` : ''}
      <div class="sets">
        <div class="set-head"><span>Seria</span><span>kg</span><span>Powt.</span><span>RIR</span><span></span></div>
        ${e.sets.map((x, j) => `<div class="set-row">
          <span class="set-no">${j + 1}</span>
          <input class="num" data-bind="hist" data-s="${esc(s.id)}" data-e="${ei}" data-j="${j}" data-f="w" inputmode="decimal" value="${esc(inVal(x.w))}" placeholder="${e.unit === 'bw' ? 'MC' : 'kg'}">
          <input class="num" data-bind="hist" data-s="${esc(s.id)}" data-e="${ei}" data-j="${j}" data-f="r" inputmode="numeric" pattern="[0-9]*" value="${esc(inVal(x.r))}" placeholder="0">
          <input class="num" data-bind="hist" data-s="${esc(s.id)}" data-e="${ei}" data-j="${j}" data-f="rir" inputmode="numeric" pattern="[0-9]*" value="${esc(inVal(x.rir))}" placeholder="–">
          <button class="check" data-act="histDelSet" data-s="${esc(s.id)}" data-e="${ei}" data-j="${j}" aria-label="Usuń serię">${I.x}</button>
        </div>`).join('')}
      </div>
      <div class="ex-actions"><button class="chip-btn" data-act="histAddSet" data-s="${esc(s.id)}" data-e="${ei}">${I.plus}Seria</button></div>
    </section>`).join('');
  return `
    <a class="back" href="#/progress" data-act="toHistory">${I.chevL}Historia</a>
    <div class="page-head"><div><div class="eyebrow">${esc(fmtDuration(st.dur))} · ${st.sets} ${plural(st.sets, 'seria', 'serie', 'serii')} · ${fmtVolume(st.volume)}</div><h1 class="large-title">${esc(s.dayName)}</h1></div></div>
    <label class="field"><span>Data treningu</span><input class="input" type="date" data-bind="histDate" data-s="${esc(s.id)}" value="${esc(s.date)}"></label>
    ${cards || '<div class="card empty"><b>Brak serii</b>Ten trening nie ma zapisanych serii.</div>'}
    <p class="faint small center" style="margin:16px 0">Zmiany zapisują się automatycznie.</p>
    <button class="btn btn-danger btn-block" data-act="deleteSession" data-s="${esc(s.id)}">${I.trash}Usuń trening</button>`;
}

/* ---------- Views: Body ---------- */
function bodySorted() { return S.body.slice().sort((a, b) => (a.date < b.date ? -1 : 1)); }

function viewBody() {
  const b = bodySorted();
  const today = isoDate();
  const ex = b.find((x) => x.date === today);
  const tile = (key, label, unitTxt) => {
    const arr = b.filter((x) => x[key] != null);
    const last = arr[arr.length - 1], first = arr[0];
    const monthAgo = isoDate(new Date(Date.now() - 30 * 86400000));
    const ref = [...arr].reverse().find((x) => x.date <= monthAgo);
    const d0 = last && first && arr.length > 1 ? last[key] - first[key] : null;
    const d30 = last && ref ? last[key] - ref[key] : null;
    const sign = (v) => (v > 0 ? '+' : '') + fmt(v, 1) + ' ' + unitTxt;
    return `<div class="stat"><div class="l" style="margin:0 0 4px">${label}</div>
      <div class="v num">${last ? fmt(last[key], 1) : '–'}<small>${unitTxt}</small></div>
      <div class="delta num">${d0 != null ? sign(d0) + ' od startu' : last ? relDay(last.date) : 'brak pomiarów'}</div>
      ${d30 != null ? `<div class="delta num">${sign(d30)} w 30 dni</div>` : ''}</div>`;
  };
  const key = UI.bodyMetric;
  const ranges = { '1m': 31, '3m': 92, '1y': 366, all: 100000 };
  const since = Date.now() - ranges[UI.bodyRange] * 86400000;
  const pts = b.filter((x) => x[key] != null && parseISO(x.date).getTime() >= since).map((x) => ({ x: parseISO(x.date).getTime(), y: x[key] }));
  const list = b.slice().reverse().map((x) => `<button class="list-item" data-act="editBody" data-id="${esc(x.id)}">
    <div class="main"><div class="t">${esc(capitalize(fmtDate(x.date)))}</div><div class="s">${esc(relDay(x.date) === fmtDate(x.date) ? capitalize(DAYS_PL[parseISO(x.date).getDay()]) : capitalize(relDay(x.date)))}</div></div>
    <div class="end num">${x.weight != null ? fmt(x.weight, 1) + ' kg' : '–'}<div class="faint small">${x.waist != null ? 'talia ' + fmt(x.waist, 1) + ' cm' : ''}</div></div>
    <span class="chev">${I.chevR}</span></button>`).join('');
  return `
    <div class="page-head"><div><div class="eyebrow">Waga i obwód talii</div><h1 class="large-title">Ciało</h1></div></div>
    <div class="card">
      <label class="field"><span>Data</span><input class="input" type="date" id="body-date" data-bind="bodyDate" value="${today}" max="${today}"></label>
      <div class="grid-2">
        <label class="field" style="margin:0"><span>Waga</span><div class="unit-input"><input class="input num" id="body-w" inputmode="decimal" placeholder="0,0" value="${esc(inVal(ex && ex.weight))}"><span class="u">kg</span></div></label>
        <label class="field" style="margin:0"><span>Talia</span><div class="unit-input"><input class="input num" id="body-t" inputmode="decimal" placeholder="0,0" value="${esc(inVal(ex && ex.waist))}"><span class="u">cm</span></div></label>
      </div>
      <button class="btn btn-primary btn-block" style="margin-top:14px" data-act="saveBody">${I.check}Zapisz pomiar</button>
    </div>
    <div class="stats two" style="margin-top:12px">${tile('weight', 'Waga', 'kg')}${tile('waist', 'Talia', 'cm')}</div>
    <div class="card" style="margin-top:12px">
      <div class="segmented" style="margin-bottom:10px">
        <button class="${key === 'weight' ? 'on' : ''}" data-act="bodyMetric" data-v="weight">Waga</button>
        <button class="${key === 'waist' ? 'on' : ''}" data-act="bodyMetric" data-v="waist">Talia</button>
      </div>
      <div class="chips" style="margin-bottom:14px">${[['1m', '1 mies.'], ['3m', '3 mies.'], ['1y', 'Rok'], ['all', 'Wszystko']].map((r) => `<button class="chip ${UI.bodyRange === r[0] ? 'on' : ''}" data-act="bodyRange" data-v="${r[0]}">${r[1]}</button>`).join('')}</div>
      ${chart(pts, { unit: key === 'weight' ? 'kg' : 'cm', dec: 1, empty: 'Dodaj co najmniej jeden pomiar, aby zobaczyć wykres', time: true })}
    </div>
    ${list ? `<h2 class="section-title">Historia pomiarów</h2><div class="list">${list}</div>` : ''}
    <p class="faint small" style="margin-top:16px">Najlepiej ważyć się rano, na czczo, po toalecie. Talię mierz na wysokości pępka, na wydechu.</p>`;
}

function saveBody() {
  const date = ($('#body-date') || {}).value || isoDate();
  const w = num(($('#body-w') || {}).value);
  const t = num(($('#body-t') || {}).value);
  if (w == null && t == null) return toast('Wpisz wagę lub obwód talii');
  if ((w != null && (w < 20 || w > 400)) || (t != null && (t < 30 || t > 250))) return toast('Sprawdź wpisane wartości');
  upsertBody(date, w, t);
  if (document.activeElement) document.activeElement.blur();
  toast('Zapisano pomiar');
  render();
}
function upsertBody(date, w, t) {
  const ex = S.body.find((x) => x.date === date);
  if (ex) { ex.weight = w; ex.waist = t; }
  else S.body.push({ id: uid(), date, weight: w, waist: t });
  S.body = S.body.filter((x) => x.weight != null || x.waist != null);
  save();
}
function bodySheet(entry) {
  const date = entry ? entry.date : isoDate();
  const cur = entry || S.body.find((x) => x.date === date);
  openSheet(`<h2>${entry ? 'Edytuj pomiar' : 'Nowy pomiar'}</h2>
    <p>${esc(capitalize(fmtDate(date)))}</p>
    <input type="hidden" id="sb-date" value="${esc(date)}">
    <div class="grid-2">
      <label class="field"><span>Waga</span><div class="unit-input"><input class="input num" id="sb-w" inputmode="decimal" placeholder="0,0" value="${esc(inVal(cur && cur.weight))}"><span class="u">kg</span></div></label>
      <label class="field"><span>Talia</span><div class="unit-input"><input class="input num" id="sb-t" inputmode="decimal" placeholder="0,0" value="${esc(inVal(cur && cur.waist))}"><span class="u">cm</span></div></label>
    </div>
    <div class="stack">
      <button class="btn btn-primary btn-block" data-act="saveBodySheet">Zapisz</button>
      ${entry ? `<button class="btn btn-danger btn-block" data-act="deleteBody" data-id="${esc(entry.id)}">${I.trash}Usuń pomiar</button>` : ''}
    </div>`);
}

/* ---------- Views: Plan ---------- */
function viewPlan() {
  const days = S.plan.days.map((d, i) => {
    const sets = sum(d.exercises.map((e) => e.sets));
    return `<div class="ex-row">
      <a class="main" href="#/plan/day/${esc(d.id)}">
        <div class="t">${esc(d.name)}</div>
        <div class="s">${d.weekday != null ? capitalize(DAYS_PL[d.weekday]) : 'Bez stałego dnia'} · ${d.exercises.length} ${plural(d.exercises.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')} · ${sets} ${plural(sets, 'seria', 'serie', 'serii')}</div>
      </a>
      <div class="ord">
        <button class="icon-btn" data-act="moveDay" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="W górę">${I.chevUp}</button>
        <button class="icon-btn" data-act="moveDay" data-i="${i}" data-d="1" ${i === S.plan.days.length - 1 ? 'disabled' : ''} aria-label="W dół">${I.chevDown}</button>
      </div>
      <a class="chev" href="#/plan/day/${esc(d.id)}" aria-hidden="true" style="width:20px;color:var(--text-3)">${I.chevR}</a>
    </div>`;
  }).join('');
  const sw = (k, t, s) => `<div class="setting"><div class="main"><div class="t">${t}</div>${s ? `<div class="s">${s}</div>` : ''}</div>
    <button class="switch ${S.settings[k] ? 'on' : ''}" role="switch" aria-checked="${S.settings[k] ? 'true' : 'false'}" data-act="toggleSetting" data-k="${k}" aria-label="${esc(t)}"></button></div>`;
  return `
    <div class="page-head"><div><div class="eyebrow">Tydzień ${weekNo()}</div><h1 class="large-title">Plan</h1></div></div>
    <div class="list">${days || '<div class="empty"><b>Brak dni treningowych</b>Dodaj pierwszy dzień poniżej.</div>'}</div>
    <button class="btn btn-block" style="margin-top:12px" data-act="addDay">${I.plus}Dodaj dzień treningowy</button>

    <h2 class="section-title">Zasady planu</h2>
    ${guides()}

    <h2 class="section-title">Ustawienia</h2>
    <div class="list">
      <div class="setting"><div class="main"><div class="t">Początek planu</div><div class="s">Od tej daty liczone są tygodnie (teraz: tydzień ${weekNo()}).</div></div>
        <input class="input" type="date" data-bind="startDate" value="${esc(S.settings.startDate)}"></div>
      ${sw('restTimer', 'Minutnik przerwy', 'Startuje po odhaczeniu serii, zgodnie z przerwą z planu.')}
      ${sw('sound', 'Dźwięk po przerwie', 'Krótki sygnał na koniec przerwy (wyciszony, gdy telefon ma włączony tryb cichy).')}
      ${sw('regression', 'Regresja −10%', 'Gdy w serii zabraknie powtórzeń do dolnego zakresu, podpowiedź obniży ciężar o 10%.')}
    </div>

    <h2 class="section-title">Kopia zapasowa</h2>
    <div class="list">
      <button class="list-item" data-act="exportData"><div class="main"><div class="t">Eksportuj dane</div><div class="s">${S.settings.lastBackup ? 'Ostatnia kopia: ' + esc(relDay(S.settings.lastBackup)) : 'Zapisz plik z planem, treningami i pomiarami.'}</div></div><span class="chev">${I.download}</span></button>
      <label class="list-item" style="cursor:pointer"><div class="main"><div class="t">Importuj dane</div><div class="s">Przywróć dane z pliku kopii.</div></div><span class="chev">${I.upload}</span>
        <input type="file" class="visually-hidden" accept="application/json,.json" data-bind="importFile"></label>
    </div>
    <p class="faint small" style="margin:10px 4px 0">Wszystko zapisuje się wyłącznie w tym telefonie. Rób kopię co kilka tygodni – przyda się przy zmianie telefonu.</p>

    <h2 class="section-title">Zaawansowane</h2>
    <div class="list">
      <button class="list-item" data-act="resetPlan"><div class="main"><div class="t">Przywróć oryginalny plan</div><div class="s">Plan z Excela. Historia treningów zostaje.</div></div><span class="chev">${I.reset}</span></button>
      <button class="list-item" data-act="wipeAll"><div class="main"><div class="t" style="color:var(--danger)">Usuń wszystkie dane</div><div class="s">Treningi, pomiary i zmiany w planie.</div></div><span class="chev">${I.trash}</span></button>
    </div>
    <p class="faint small center" style="margin-top:22px">Progres ${APP_VERSION} · działa offline</p>`;
}

function guides() {
  const g = (title, body) => `<details class="guide"><summary>${title}${I.chevR}</summary><div class="body">${body}</div></details>`;
  return g('Progresja ciężaru', `<p>Najpierw dochodzisz danym ciężarem do górnej granicy zakresu powtórzeń we wszystkich seriach (np. 8 przy zakresie 6–8). Wtedy dokładasz 2,5 kg i zaczynasz znów od dolnej granicy.</p><p>Aplikacja robi to automatycznie: po treningu, w którym zrobisz górny zakres w każdej serii, podpowie większy ciężar. Co tydzień staraj się dołożyć 1–2 powtórzenia.</p><p>W ćwiczeniach izolowanych (np. wznosy bokiem, wyciskanie francuskie) ciężar możesz podnosić rzadziej, np. co 3–4 tygodnie. Progresem jest też lepsza technika, zakres ruchu i tempo. Skok ciężaru zmienisz osobno dla każdego ćwiczenia.</p>`) +
    g('RIR – powtórzenia w zapasie', `<p>RIR to liczba powtórzeń, które jeszcze byś zrobił po zakończeniu serii. Wpisuj go przy każdej serii.</p><ul><li>Tygodnie 1–4: RIR 2–3.</li><li>Kolejne tygodnie: możesz schodzić do 1, a w ostatnich seriach ćwiczeń nawet do 0.</li><li>Ciężkie ćwiczenia wielostawowe: zawsze zostaw co najmniej 1 powtórzenie w zapasie.</li><li>W seriach roboczych RIR poniżej 5.</li></ul>`) +
    g('Tempo', `<p>Cztery liczby, np. 2/0/X/1:</p><ul><li>1. faza ekscentryczna (opuszczanie) – w sekundach,</li><li>2. pauza na dole,</li><li>3. faza koncentryczna (X = jak najszybciej),</li><li>4. pauza na górze.</li></ul>`) +
    g('Rozgrzewka i serie wstępne', `<p>Zacznij od 5–10 minut cardio, potem co najmniej 5 ćwiczeń mobilizujących stawy, które będziesz dziś obciążać.</p><p>Przed pierwszym ciężkim ćwiczeniem wielostawowym zrób 2–3 serie wstępne z rosnącym ciężarem i malejącą liczbą powtórzeń (np. przy 70 kg: 40 kg × 3, 50 kg × 2, 60 kg × 1). Przed ćwiczeniami izolowanymi nie są konieczne.</p>`) +
    g('Długość planu i deload', `<p>Planem warto trenować 8–12 tygodni, potem zmienić część parametrów. Gdy czujesz zmęczenie i progres staje, możesz zrobić tydzień lżejszy: połowa serii z połową ciężaru.</p>`);
}

function viewPlanDay(id) {
  const d = findDay(id);
  if (!d) return notFound();
  const labels = exLabels(d.exercises);
  const rows = d.exercises.map((e, i) => `<div class="ex-row">
    <button class="main" data-act="editEx" data-day="${esc(d.id)}" data-ex="${esc(e.id)}">
      <div class="t">${e.group ? `<span class="group-tag">${esc(labels[i])}</span>` : `<span class="faint" style="margin-right:6px">${esc(labels[i])}.</span>`}${esc(e.name)}</div>
      <div class="s num">${e.sets} × ${esc(repText(e))} · ${e.unit === 'bw' ? 'masa ciała' : (e.startWeight != null ? fmt(e.startWeight, 2) + ' ' + UNITS[e.unit] : 'ciężar do dobrania')} · ${num(e.rest) ? 'przerwa ' + fmtClock(num(e.rest)) : 'bez przerwy (seria łączona)'}</div>
    </button>
    <div class="ord">
      <button class="icon-btn" data-act="moveEx" data-day="${esc(d.id)}" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="W górę">${I.chevUp}</button>
      <button class="icon-btn" data-act="moveEx" data-day="${esc(d.id)}" data-i="${i}" data-d="1" ${i === d.exercises.length - 1 ? 'disabled' : ''} aria-label="W dół">${I.chevDown}</button>
    </div></div>`).join('');
  return `
    <a class="back" href="#/plan">${I.chevL}Plan</a>
    <label class="field"><span>Nazwa dnia</span><input class="input" style="font-size:20px;font-weight:700;height:54px" data-bind="dayName" data-day="${esc(d.id)}" value="${esc(d.name)}" maxlength="40"></label>
    <div class="field"><span>Dzień tygodnia</span>
      <div class="chips">${WEEK_ORDER.map((w) => `<button class="chip ${d.weekday === w ? 'on' : ''}" data-act="setWeekday" data-day="${esc(d.id)}" data-v="${w}">${DAYS_SHORT[w]}</button>`).join('')}
      <button class="chip ${d.weekday == null ? 'on' : ''}" data-act="setWeekday" data-day="${esc(d.id)}" data-v="">Dowolny</button></div>
    </div>
    <h2 class="section-title">Ćwiczenia</h2>
    <div class="list">${rows || '<div class="empty"><b>Brak ćwiczeń</b>Dodaj pierwsze ćwiczenie.</div>'}</div>
    <button class="btn btn-block" style="margin-top:12px" data-act="editEx" data-day="${esc(d.id)}" data-ex="">${I.plus}Dodaj ćwiczenie</button>
    <p class="faint small" style="margin:12px 4px 22px">Stuknij ćwiczenie, aby zmienić serie, zakres powtórzeń, ciężar, skok progresji, przerwę lub film. Historia ćwiczenia zostaje po zmianie nazwy.</p>
    <button class="btn btn-danger btn-block" data-act="deleteDay" data-day="${esc(d.id)}">${I.trash}Usuń ten dzień</button>`;
}

function exSheet(dayId, exId) {
  const d = findDay(dayId);
  if (!d) return;
  const e = d.exercises.find((x) => x.id === exId) || { name: '', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'kg', startWeight: null, increment: 2.5, group: '', video: '', notes: '' };
  const isNew = !exId;
  openSheet(`<h2>${isNew ? 'Nowe ćwiczenie' : 'Edytuj ćwiczenie'}</h2>
    <form id="ex-form" data-day="${esc(dayId)}" data-ex="${esc(exId || '')}" onsubmit="return false">
      <label class="field"><span>Nazwa</span><input class="input" id="f-name" value="${esc(e.name)}" placeholder="np. Wyciskanie sztangi" maxlength="90"></label>
      <div class="grid-3">
        <label class="field"><span>Serie</span><input class="input num" id="f-sets" inputmode="numeric" pattern="[0-9]*" value="${esc(e.sets)}"></label>
        <label class="field"><span>Powt. od</span><input class="input num" id="f-min" inputmode="numeric" pattern="[0-9]*" value="${esc(e.repMin)}"></label>
        <label class="field"><span>Powt. do</span><input class="input num" id="f-max" inputmode="numeric" pattern="[0-9]*" value="${esc(e.repMax)}"></label>
      </div>
      <div class="grid-2">
        <label class="field"><span>Tempo</span><input class="input" id="f-tempo" value="${esc(e.tempo)}" placeholder="2/0/X/0"></label>
        <label class="field"><span>Przerwa</span><div class="unit-input"><input class="input num" id="f-rest" inputmode="numeric" pattern="[0-9]*" value="${esc(e.rest)}"><span class="u">s</span></div></label>
      </div>
      <label class="field"><span>Obciążenie</span><select class="select" id="f-unit">${Object.keys(UNITS).map((u) => `<option value="${u}" ${e.unit === u ? 'selected' : ''}>${UNITS[u]}</option>`).join('')}</select></label>
      <div class="grid-2">
        <label class="field"><span>Ciężar startowy</span><div class="unit-input"><input class="input num" id="f-start" inputmode="decimal" value="${esc(inVal(e.startWeight))}" placeholder="–"><span class="u">kg</span></div></label>
        <label class="field"><span>Skok progresji</span><div class="unit-input"><input class="input num" id="f-inc" inputmode="decimal" value="${esc(inVal(e.increment))}"><span class="u">kg</span></div></label>
      </div>
      <div class="field"><span>Seria łączona (to samo oznaczenie w sąsiednich ćwiczeniach)</span>
        <div class="chips" id="f-group">${['', 'A', 'B', 'C', 'D'].map((g) => `<button type="button" class="chip ${(e.group || '') === g ? 'on' : ''}" data-act="pickGroup" data-g="${g}">${g || 'Brak'}</button>`).join('')}</div>
      </div>
      <label class="field"><span>Film instruktażowy (link)</span><input class="input" id="f-video" type="url" inputmode="url" value="${esc(e.video)}" placeholder="https://"></label>
      <label class="field"><span>Notatki</span><textarea class="input" id="f-notes" rows="3" placeholder="Wskazówki techniczne, ustawienia maszyny…">${esc(e.notes)}</textarea></label>
      <p class="faint small" style="margin:-4px 2px 14px">Ciężar startowy służy tylko do pierwszego treningu. Potem podpowiedź liczy się z Twoich zapisów.</p>
      <div class="stack">
        <button type="button" class="btn btn-primary btn-block" data-act="saveEx">Zapisz</button>
        ${isNew ? '' : `<button type="button" class="btn btn-danger btn-block" data-act="deleteEx">${I.trash}Usuń ćwiczenie</button>`}
      </div>
    </form>`);
}

function saveExFromSheet() {
  const f = $('#ex-form');
  if (!f) return;
  const d = findDay(f.dataset.day);
  if (!d) return;
  const name = $('#f-name').value.trim();
  if (!name) return toast('Podaj nazwę ćwiczenia');
  const sets = Math.round(num($('#f-sets').value) || 0);
  let repMin = Math.round(num($('#f-min').value) || 0);
  let repMax = Math.round(num($('#f-max').value) || 0);
  if (sets < 1 || sets > 12) return toast('Liczba serii: od 1 do 12');
  if (repMin < 1) return toast('Podaj zakres powtórzeń');
  if (!repMax || repMax < repMin) repMax = repMin;
  const grp = $('#f-group .chip.on');
  const data = {
    name, sets, repMin, repMax,
    tempo: $('#f-tempo').value.trim(),
    rest: Math.max(0, Math.round(num($('#f-rest').value) || 0)),
    unit: $('#f-unit').value,
    startWeight: num($('#f-start').value),
    increment: num($('#f-inc').value) || 2.5,
    group: grp ? grp.dataset.g : '',
    video: $('#f-video').value.trim(),
    notes: $('#f-notes').value.trim()
  };
  if (f.dataset.ex) {
    const e = d.exercises.find((x) => x.id === f.dataset.ex);
    if (e) Object.assign(e, data);
  } else {
    d.exercises.push(Object.assign({ id: uid() }, data));
  }
  save();
  closeSheet();
  toast('Zapisano ćwiczenie');
  render();
}

/* ---------- Charts (SVG, bez bibliotek – działają offline) ---------- */
let CHARTS = [];
function chart(points, opts) {
  const id = 'chart-' + CHARTS.length;
  CHARTS.push({ id, points, opts: opts || {} });
  return `<div class="chart" id="${id}"></div>`;
}
function mountCharts() {
  CHARTS.forEach((c) => { const el = document.getElementById(c.id); if (el) drawChart(el, c.points, c.opts); });
}
function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const step0 = (max - min) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const norm = step0 / mag;
  const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const t = [];
  for (let v = lo; v <= hi + step / 2; v += step) t.push(+v.toFixed(6));
  return t;
}
function drawChart(el, pts, o) {
  const H = o.height || 200;
  if (!pts.length) {
    el.innerHTML = `<div class="chart-empty">${I.chart.replace('<svg', '<svg width="26" height="26"')}<span>${esc(o.empty || 'Brak danych')}</span></div>`;
    return;
  }
  const W = Math.max(240, el.clientWidth || 320);
  const ys = pts.map((p) => p.y), xs = pts.map((p) => p.x);
  const lo = Math.min(...ys), hi = Math.max(...ys);
  const padv = (hi - lo) * 0.12 || Math.max(1, Math.abs(hi) * 0.04);
  const ticks = niceTicks(Math.max(0, lo - padv), hi + padv, 4);
  const y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const labelW = Math.max(...ticks.map((t) => fmt(t, 1).length)) * 7 + 10;
  const pl = Math.max(30, labelW), pr = 14, pt = 14, pb = 26;
  const iw = W - pl - pr, ih = H - pt - pb;
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const X = (x) => (x1 === x0 ? pl + iw / 2 : pl + ((x - x0) / (x1 - x0)) * iw);
  const Y = (y) => pt + ih - ((y - y0) / (y1 - y0 || 1)) * ih;
  const gid = el.id + '-g';
  const withYear = new Date(x0).getFullYear() !== new Date(x1).getFullYear();
  let g = '';
  ticks.forEach((t) => {
    const y = Y(t).toFixed(1);
    g += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>`;
    g += `<text x="${pl - 8}" y="${y}" dy="0.32em" text-anchor="end" fill="#6E7480" font-size="11" font-weight="500">${fmt(t, 1)}</text>`;
  });
  const line = pts.map((p, i) => (i ? 'L' : 'M') + X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1)).join('');
  const base = (pt + ih).toFixed(1);
  const area = pts.length > 1 ? `${line}L${X(pts[pts.length - 1].x).toFixed(1)},${base}L${X(pts[0].x).toFixed(1)},${base}Z` : '';
  const xl = [`<text x="${X(pts[0].x).toFixed(1)}" y="${H - 6}" text-anchor="${pts.length > 1 ? 'start' : 'middle'}" fill="#6E7480" font-size="11">${fmtDateShort(pts[0].x, withYear)}</text>`];
  if (pts.length > 1) xl.push(`<text x="${X(pts[pts.length - 1].x).toFixed(1)}" y="${H - 6}" text-anchor="end" fill="#6E7480" font-size="11">${fmtDateShort(pts[pts.length - 1].x, withYear)}</text>`);
  const dots = pts.length <= 24 ? pts.map((p, i) => i === pts.length - 1 ? '' : `<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3.5" fill="#C8F25A" stroke="#15171C" stroke-width="2"/>`).join('') : '';
  const lp = pts[pts.length - 1];
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Wykres">
    <defs><linearGradient id="${gid}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C8F25A" stop-opacity="0.22"/><stop offset="1" stop-color="#C8F25A" stop-opacity="0"/></linearGradient></defs>
    ${g}
    ${area ? `<path d="${area}" fill="url(#${gid})"/>` : ''}
    ${pts.length > 1 ? `<path d="${line}" fill="none" stroke="#C8F25A" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
    ${dots}
    <circle cx="${X(lp.x).toFixed(1)}" cy="${Y(lp.y).toFixed(1)}" r="5" fill="#C8F25A" stroke="#15171C" stroke-width="2.5"/>
    ${xl.join('')}
    <g class="hover" style="display:none">
      <line class="hx" y1="${pt}" y2="${base}" stroke="rgba(255,255,255,0.28)" stroke-width="1" stroke-dasharray="3 3"/>
      <circle class="hc" r="6" fill="#C8F25A" stroke="#15171C" stroke-width="2.5"/>
    </g>
    <rect x="${pl - 10}" y="0" width="${iw + 20}" height="${H}" fill="transparent"/>
  </svg><div class="tip"></div>`;

  const svg = el.querySelector('svg'), hov = el.querySelector('.hover'), hx = el.querySelector('.hx'), hc = el.querySelector('.hc'), tip = el.querySelector('.tip');
  let hideT = null;
  const show = (clientX) => {
    clearTimeout(hideT);
    const r = svg.getBoundingClientRect();
    const px = clientX - r.left;
    let best = 0, bd = Infinity;
    pts.forEach((p, i) => { const dd = Math.abs(X(p.x) - px); if (dd < bd) { bd = dd; best = i; } });
    const p = pts[best], cx = X(p.x), cy = Y(p.y);
    hov.style.display = '';
    hx.setAttribute('x1', cx); hx.setAttribute('x2', cx);
    hc.setAttribute('cx', cx); hc.setAttribute('cy', cy);
    tip.innerHTML = `<b>${fmt(p.y, o.dec != null ? o.dec : 1)} ${esc(o.unit || '')}</b>${fmtDateShort(p.x, true)}${p.sub ? ' · ' + esc(p.sub) : ''}`;
    tip.classList.add('show');
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    tip.style.left = Math.min(W - tw / 2, Math.max(tw / 2, cx)) + 'px';
    tip.style.top = Math.max(-th - 4, cy - th - 14) + 'px';
  };
  const hide = (delay) => { clearTimeout(hideT); hideT = setTimeout(() => { hov.style.display = 'none'; tip.classList.remove('show'); }, delay); };
  svg.addEventListener('pointerdown', (e) => show(e.clientX));
  svg.addEventListener('pointermove', (e) => show(e.clientX));
  svg.addEventListener('pointerleave', () => hide(e_isTouch ? 1800 : 0));
  svg.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') hide(1800); });
  svg.addEventListener('pointercancel', () => hide(0));
}
let e_isTouch = 'ontouchstart' in window;

/* ---------- Rest timer, sound, wake lock ---------- */
const Rest = { end: 0, total: 0, fired: false, hideAt: 0 };
function startRest(sec) {
  if (!S.settings.restTimer || !sec) return;
  Rest.total = sec; Rest.end = Date.now() + sec * 1000; Rest.fired = false;
  if (S.draft) { S.draft.restEnd = Rest.end; S.draft.restTotal = sec; save(); }
  const el = $('#rest');
  el.hidden = false; el.classList.remove('finished');
  $('#view').classList.add('with-rest');
  tick();
}
function stopRest() {
  Rest.end = 0;
  $('#rest').hidden = true;
  $('#view').classList.remove('with-rest');
  if (S.draft && S.draft.restEnd) { S.draft.restEnd = 0; save(); }
}
function restAdd(s) {
  if (!Rest.end) return;
  const now = Date.now();
  if (Rest.fired) {
    if (s <= 0) return;
    Rest.end = now + s * 1000; Rest.total = s; Rest.fired = false;
    $('#rest').classList.remove('finished');
  } else {
    Rest.end = Math.max(now + 1000, Rest.end + s * 1000);
    Rest.total = Math.max(Rest.total, Math.ceil((Rest.end - now) / 1000));
  }
  if (S.draft) { S.draft.restEnd = Rest.end; S.draft.restTotal = Rest.total; save(); }
  tick();
}
function tick() {
  const el1 = document.getElementById('elapsed');
  if (el1 && S.draft) el1.textContent = fmtClock((Date.now() - S.draft.start) / 1000);
  if (!Rest.end) return;
  const el = $('#rest');
  const rem = (Rest.end - Date.now()) / 1000;
  if (rem > 0) {
    el.querySelector('.rest-time').textContent = fmtClock(Math.ceil(rem));
    el.querySelector('.rest-label').textContent = 'Przerwa';
    el.querySelector('.rest-progress-fill').style.width = Math.min(100, (rem / Rest.total) * 100) + '%';
  } else if (!Rest.fired) {
    Rest.fired = true; Rest.hideAt = Date.now() + 8000;
    el.classList.add('finished');
    el.querySelector('.rest-time').textContent = '0:00';
    el.querySelector('.rest-label').textContent = 'Czas na serię';
    el.querySelector('.rest-progress-fill').style.width = '0%';
    if (rem > -5) beep();
  } else if (Date.now() > Rest.hideAt) stopRest();
}
setInterval(tick, 250);

let AC = null;
function ensureAudio() {
  try {
    if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); }
    if (AC && AC.state === 'suspended') AC.resume();
  } catch (e) { /* brak dźwięku */ }
}
function beep() {
  if (navigator.vibrate) { try { navigator.vibrate([180, 90, 180]); } catch (e) { /* */ } }
  if (!S.settings.sound || !AC) return;
  try {
    const t = AC.currentTime + 0.02;
    [[0, 880], [0.2, 880], [0.4, 1320]].forEach(([d, f]) => {
      const osc = AC.createOscillator(), g = AC.createGain();
      osc.type = 'sine'; osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.4, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.17);
      osc.connect(g); g.connect(AC.destination);
      osc.start(t + d); osc.stop(t + d + 0.2);
    });
  } catch (e) { /* */ }
}

let wakeLock = null;
async function keepAwake() {
  if (!S.draft || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { /* nieobsługiwane */ }
}
function releaseWake() { try { if (wakeLock) wakeLock.release(); } catch (e) { /* */ } wakeLock = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { keepAwake(); tick(); } });

/* ---------- Data import / export ---------- */
async function exportData() {
  const payload = { app: 'progres', version: 1, exportedAt: new Date().toISOString(), data: { plan: S.plan, sessions: S.sessions, body: S.body, settings: S.settings } };
  const name = 'progres-kopia-' + isoDate() + '.json';
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  let shared = false;
  try {
    const file = new File([blob], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Kopia danych Progres' });
      shared = true;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return;
  }
  if (!shared) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  S.settings.lastBackup = isoDate();
  save();
  toast('Kopia gotowa');
  render();
}
function importFile(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    input.value = '';
    let d;
    try { const p = JSON.parse(reader.result); d = p.data || p; } catch (e) { return toast('To nie jest poprawny plik kopii'); }
    if (!d || !d.plan || !Array.isArray(d.plan.days)) return toast('To nie jest poprawny plik kopii');
    const ok = await confirmSheet({ title: 'Zastąpić dane?', text: `Plik zawiera ${(d.sessions || []).length} treningów i ${(d.body || []).length} pomiarów. Obecne dane w telefonie zostaną zastąpione.`, ok: 'Importuj', danger: true });
    if (!ok) return;
    S = Object.assign(defaultState(), { plan: d.plan, sessions: d.sessions || [], body: d.body || [], settings: Object.assign(defaultSettings(), d.settings || {}), draft: null });
    save();
    toast('Dane zaimportowane');
    render();
  };
  reader.readAsText(file);
}

/* ---------- Actions ---------- */
const ACTIONS = {
  closeSheet: () => closeSheet(),
  sheetOk: () => { const r = sheetResolve; sheetResolve = null; closeSheet(); if (r) r(true); },
  hideInstall: () => { S.settings.hideInstall = true; save(); render(); },
  chooseWorkout: () => {
    openSheet(`<h2>Wybierz trening</h2><p>Możesz zrobić dowolny dzień z planu.</p>
      <div class="list">${S.plan.days.map((d) => `<button class="list-item" data-act="startWorkout" data-id="${esc(d.id)}" ${d.exercises.length ? '' : 'disabled'}>
        <div class="main"><div class="t">${esc(d.name)}</div><div class="s">${d.weekday != null ? capitalize(DAYS_PL[d.weekday]) + ' · ' : ''}${d.exercises.length} ${plural(d.exercises.length, 'ćwiczenie', 'ćwiczenia', 'ćwiczeń')} · ok. ${estMinutes(d)} min</div></div>
        <span class="chev">${I.chevR}</span></button>`).join('')}</div>`);
  },
  startWorkout: (el) => startWorkout(el.dataset.id),
  toggleSet: (el) => {
    if (!S.draft) return;
    const i = +el.dataset.e, j = +el.dataset.j;
    const e = S.draft.exercises[i], s = e.sets[j];
    if (!s) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
    ensureAudio();
    if (!s.done) {
      if (s.r == null) s.r = s.t != null ? s.t : e.repMin;
      if (s.w == null && e.unit !== 'bw' && e.sug.w != null) s.w = e.sug.w;
      s.done = true;
      const c = draftCounts();
      if (c.done < c.total) startRest(e.rest);
    } else {
      s.done = false;
    }
    save();
    rerenderEx(i);
  },
  addSet: (el) => {
    const i = +el.dataset.e, e = S.draft.exercises[i];
    const last = e.sets[e.sets.length - 1] || { w: e.sug.w, t: e.repMin };
    e.sets.push({ w: last.w, r: null, rir: null, done: false, t: last.t != null ? last.t : e.repMin });
    save(); rerenderEx(i);
  },
  removeSet: (el) => {
    const i = +el.dataset.e, e = S.draft.exercises[i];
    if (e.sets.length > 1) e.sets.pop();
    save(); rerenderEx(i);
  },
  exNote: (el) => {
    const i = +el.dataset.e, e = S.draft.exercises[i];
    openSheet(`<h2>Notatka</h2><p>${esc(e.name)}</p>
      <textarea class="input" id="note-text" rows="4" placeholder="Np. ustawienie siedziska 4, lekki ból barku…">${esc(e.note)}</textarea>
      <div class="stack" style="margin-top:14px"><button class="btn btn-primary btn-block" data-act="saveNote" data-e="${i}">Zapisz notatkę</button></div>`);
  },
  saveNote: (el) => {
    const i = +el.dataset.e;
    S.draft.exercises[i].note = $('#note-text').value.trim();
    save(); closeSheet(); rerenderEx(i);
  },
  workoutMenu: () => {
    openSheet(`<h2>${esc(S.draft.dayName)}</h2><p>Trening trwa ${fmtDuration(Date.now() - S.draft.start)}. Dane zapisują się na bieżąco, więc możesz bezpiecznie zamknąć aplikację.</p>
      <div class="stack">
        <button class="btn btn-primary btn-block" data-act="finishWorkout">${I.check}Zakończ i zapisz</button>
        <button class="btn btn-danger btn-block" data-act="discardAsk">${I.trash}Odrzuć trening</button>
        <button class="btn btn-ghost btn-block" data-act="closeSheet">Wróć</button>
      </div>`);
  },
  discardAsk: async () => {
    closeSheet();
    await new Promise((r) => setTimeout(r, 320));
    const ok = await confirmSheet({ title: 'Odrzucić trening?', text: 'Wpisane serie z tego treningu zostaną usunięte.', ok: 'Odrzuć', danger: true });
    if (ok) discardWorkout();
  },
  finishWorkout: async () => {
    if (!$('#sheet').hidden) { closeSheet(); await new Promise((r) => setTimeout(r, 320)); }
    finishWorkout();
  },
  restAdd: (el) => restAdd(+el.dataset.s),
  restStop: () => stopRest(),
  progTab: (el) => { UI.progTab = el.dataset.v; render(); },
  metric: (el) => { UI.metric = el.dataset.v; render(); },
  toHistory: () => { UI.progTab = 'history'; location.hash = '#/progress'; },
  histAddSet: (el) => {
    const s = S.sessions.find((x) => x.id === el.dataset.s); if (!s) return;
    const e = s.exercises[+el.dataset.e];
    const last = e.sets[e.sets.length - 1];
    e.sets.push({ w: last ? last.w : null, r: last ? last.r : null, rir: null });
    save(); render();
  },
  histDelSet: async (el) => {
    const s = S.sessions.find((x) => x.id === el.dataset.s); if (!s) return;
    const e = s.exercises[+el.dataset.e];
    e.sets.splice(+el.dataset.j, 1);
    if (!e.sets.length) s.exercises.splice(+el.dataset.e, 1);
    save(); render();
  },
  deleteSession: async (el) => {
    const ok = await confirmSheet({ title: 'Usunąć trening?', text: 'Tej operacji nie można cofnąć.', ok: 'Usuń', danger: true });
    if (!ok) return;
    S.sessions = S.sessions.filter((x) => x.id !== el.dataset.s);
    save(); UI.progTab = 'history'; toast('Trening usunięty'); location.hash = '#/progress';
  },
  bodyMetric: (el) => { UI.bodyMetric = el.dataset.v; render(); },
  bodyRange: (el) => { UI.bodyRange = el.dataset.v; render(); },
  saveBody: () => saveBody(),
  quickBody: () => bodySheet(null),
  editBody: (el) => { const b = S.body.find((x) => x.id === el.dataset.id); if (b) bodySheet(b); },
  saveBodySheet: () => {
    const w = num($('#sb-w').value), t = num($('#sb-t').value);
    if (w == null && t == null) return toast('Wpisz wagę lub obwód talii');
    upsertBody($('#sb-date').value, w, t);
    closeSheet(); toast('Zapisano pomiar'); render();
  },
  deleteBody: (el) => {
    S.body = S.body.filter((x) => x.id !== el.dataset.id);
    save(); closeSheet(); toast('Pomiar usunięty'); render();
  },
  toggleSetting: (el) => { const k = el.dataset.k; S.settings[k] = !S.settings[k]; save(); render(); },
  addDay: () => {
    const d = { id: uid(), name: 'Nowy dzień', weekday: null, exercises: [] };
    S.plan.days.push(d); save(); location.hash = '#/plan/day/' + d.id;
  },
  moveDay: (el) => {
    const i = +el.dataset.i, j = i + +el.dataset.d, a = S.plan.days;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; save(); render();
  },
  setWeekday: (el) => {
    const d = findDay(el.dataset.day); if (!d) return;
    d.weekday = el.dataset.v === '' ? null : +el.dataset.v; save(); render();
  },
  deleteDay: async (el) => {
    const d = findDay(el.dataset.day); if (!d) return;
    const ok = await confirmSheet({ title: `Usunąć dzień „${d.name}”?`, text: 'Historia wykonanych treningów zostanie zachowana.', ok: 'Usuń dzień', danger: true });
    if (!ok) return;
    S.plan.days = S.plan.days.filter((x) => x.id !== d.id); save(); location.hash = '#/plan';
  },
  moveEx: (el) => {
    const d = findDay(el.dataset.day); if (!d) return;
    const i = +el.dataset.i, j = i + +el.dataset.d, a = d.exercises;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; save(); render();
  },
  editEx: (el) => exSheet(el.dataset.day, el.dataset.ex),
  pickGroup: (el) => { el.parentNode.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === el)); },
  saveEx: () => saveExFromSheet(),
  deleteEx: async () => {
    const f = $('#ex-form'); const d = findDay(f.dataset.day); if (!d) return;
    const exId = f.dataset.ex;
    closeSheet(); await new Promise((r) => setTimeout(r, 320));
    const ok = await confirmSheet({ title: 'Usunąć ćwiczenie?', text: 'Historia tego ćwiczenia zostanie zachowana w zakładce Postępy.', ok: 'Usuń', danger: true });
    if (!ok) return;
    d.exercises = d.exercises.filter((x) => x.id !== exId); save(); render();
  },
  exportData: () => exportData(),
  resetPlan: async () => {
    const ok = await confirmSheet({ title: 'Przywrócić plan z Excela?', text: 'Twoje zmiany w planie zostaną nadpisane. Treningi i pomiary zostają.', ok: 'Przywróć', danger: true });
    if (!ok) return;
    S.plan = clone(window.DEFAULT_PLAN); save(); toast('Przywrócono oryginalny plan'); render();
  },
  wipeAll: async () => {
    const ok = await confirmSheet({ title: 'Usunąć wszystkie dane?', text: 'Treningi, pomiary i zmiany w planie znikną z tego telefonu. Najpierw zrób kopię, jeśli chcesz je zachować.', ok: 'Usuń wszystko', danger: true });
    if (!ok) return;
    stopRest(); S = defaultState(); save(); toast('Dane usunięte'); location.hash = '#/today'; render();
  }
};

/* ---------- Bindings (inputs) ---------- */
let focusOld = null;
const BIND = {
  set: (t, ev) => {
    if (!S.draft) return;
    const i = +t.dataset.e, j = +t.dataset.j, f = t.dataset.f;
    const e = S.draft.exercises[i]; const s = e && e.sets[j];
    if (!s) return;
    let v = num(t.value);
    if (f !== 'w' && v != null) v = Math.max(0, Math.round(v));
    s[f] = v;
    if (ev === 'change' && f === 'w') {
      // nowy ciężar przenosi się na kolejne, jeszcze niezrobione serie
      const old = num(focusOld);
      for (let k = j + 1; k < e.sets.length; k++) {
        const x = e.sets[k];
        if (x.done) continue;
        if (x.w == null || x.w === old) {
          x.w = v;
          const inp = document.querySelector(`input[data-bind="set"][data-e="${i}"][data-j="${k}"][data-f="w"]`);
          if (inp) inp.value = inVal(v);
        }
      }
      focusOld = t.value;
    }
    save();
  },
  hist: (t) => {
    const s = S.sessions.find((x) => x.id === t.dataset.s); if (!s) return;
    const x = s.exercises[+t.dataset.e].sets[+t.dataset.j];
    let v = num(t.value);
    if (t.dataset.f !== 'w' && v != null) v = Math.max(0, Math.round(v));
    x[t.dataset.f] = v; save();
  },
  histDate: (t, ev) => {
    if (ev !== 'change' || !t.value) return;
    const s = S.sessions.find((x) => x.id === t.dataset.s); if (!s) return;
    s.date = t.value; save(); toast('Zmieniono datę');
  },
  progEx: (t, ev) => { if (ev !== 'change') return; UI.exId = t.value; render(); },
  startDate: (t, ev) => { if (ev !== 'change' || !t.value) return; S.settings.startDate = t.value; save(); render(); },
  bodyDate: (t, ev) => {
    if (ev !== 'change') return;
    const ex = S.body.find((x) => x.date === t.value);
    $('#body-w').value = inVal(ex && ex.weight);
    $('#body-t').value = inVal(ex && ex.waist);
  },
  dayName: (t) => { const d = findDay(t.dataset.day); if (d) { d.name = t.value.trim() || 'Bez nazwy'; save(); } },
  importFile: (t, ev) => { if (ev === 'change') importFile(t); }
};

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-act]');
  if (!a || a.disabled) return;
  const fn = ACTIONS[a.dataset.act];
  if (!fn) return;
  if (a.tagName === 'A' && a.dataset.act !== 'toHistory') return;
  e.preventDefault();
  fn(a, e);
});
['input', 'change'].forEach((ev) => document.addEventListener(ev, (e) => {
  const t = e.target;
  if (t && t.dataset && t.dataset.bind && BIND[t.dataset.bind]) BIND[t.dataset.bind](t, ev);
}));
document.addEventListener('focusin', (e) => {
  const t = e.target;
  if (t && t.dataset && t.dataset.bind === 'set') {
    focusOld = t.value;
    if (typeof t.select === 'function') setTimeout(() => { try { t.select(); } catch (err) { /* */ } }, 0);
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
    const inputs = [...document.querySelectorAll('input[data-bind="set"]')];
    const idx = inputs.indexOf(e.target);
    if (idx >= 0) { e.preventDefault(); if (inputs[idx + 1]) inputs[idx + 1].focus(); else e.target.blur(); }
  }
  if (e.key === 'Escape') closeSheet();
});

/* ---------- Router ---------- */
let lastRoute = '';
function render() {
  const hash = location.hash.replace(/^#\/?/, '') || 'today';
  const [name, a1, a2] = hash.split('/');
  CHARTS = [];
  let html, tab = name;
  switch (name) {
    case 'today': html = viewToday(); break;
    case 'summary': html = viewSummary(a1); tab = 'today'; break;
    case 'progress': html = viewProgress(); break;
    case 'session': html = viewSession(a1); tab = 'progress'; break;
    case 'body': html = viewBody(); break;
    case 'plan': html = a1 === 'day' ? viewPlanDay(a2) : viewPlan(); break;
    default: html = viewToday(); tab = 'today';
  }
  const view = $('#view');
  view.innerHTML = html;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
  if (hash !== lastRoute) {
    window.scrollTo(0, 0);
    view.style.animation = 'none'; void view.offsetHeight; view.style.animation = '';
  }
  lastRoute = hash;
  mountCharts();
}
window.addEventListener('hashchange', () => { closeSheet(); render(); });
let resizeT = null;
window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(mountCharts, 150); });

/* ---------- Start ---------- */
(function init() {
  if (S.draft && S.draft.restEnd && S.draft.restEnd > Date.now()) {
    Rest.end = S.draft.restEnd; Rest.total = S.draft.restTotal || 120; Rest.fired = false;
    $('#rest').hidden = false;
    $('#view').classList.add('with-rest');
  }
  render();
  if (S.draft) keepAwake();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
