// التخزين والحالة والمنطق: كل حاجة على الجهاز (localStorage). مفيش سيرفر ولا حسابات.
import { prayerTimes, PRAYER_LABELS, METHODS, CITIES, offsetFor } from './prayer.js';
import { TASK_CATALOG, SLOTS, INTENSITY, HABITS_DEFAULT, KINDNESS, GOALS } from './data.js';

const KEY = 'ramadanak.v1';
const DAY = 86400000;

export const DEFAULT_RAMADAN_START = '2027-02-08'; // تقدير فلكي (معهد البحوث الفلكية) — بيتأكد برؤية دار الإفتاء

export function dateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseKey(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function addDays(k, n) {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function diffDays(a, b) {
  return Math.round((parseKey(b) - parseKey(a)) / DAY);
}

export function defaultState() {
  return {
    v: 1,
    onboarded: false,
    profile: { name: '', ageRange: '', country: 'مصر', city: 'cairo', lang: 'ar', job: '', tz: 'auto' },
    lifestyle: { wake: '06:30', sleep: '01:00', workStart: '09:00', workEnd: '17:00', commute: 45, family: 'medium', free: 2, best: 'morning' },
    goals: ['quran', 'prayer', 'family', 'kind'],
    prefs: { intensity: 'balanced', notify: 'daily', tasks: 5, plan: 'flexible', fasting: 'fasting' },
    ramadan: { start: DEFAULT_RAMADAN_START, method: 'egsa', adj: 0, per: {} },
    planner: {},
    quran: { goal: 'khatma', custom: 4, read: {}, bookmark: 1, started: false },
    habits: HABITS_DEFAULT.slice(0, 6).map((h) => ({ ...h, on: true })),
    habitLogs: {},
    kindness: {},
    journal: {},
    letter: { text: '', sealedAt: null, openAt: null, opened: false },
    flags: { theme: 'auto', fontScale: 1, seenIntro: false },
  };
}

let state = null;

export function get() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? merge(defaultState(), JSON.parse(raw)) : defaultState();
  } catch {
    state = defaultState();
  }
  return state;
}

function merge(base, patch) {
  if (!patch || typeof patch !== 'object') return base;
  const out = Array.isArray(base) ? base.slice() : { ...base };
  for (const k of Object.keys(patch)) {
    const v = patch[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base && typeof base[k] === 'object' && !Array.isArray(base[k])) {
      out[k] = merge(base[k], v);
    } else out[k] = v;
  }
  return out;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(get()));
    document.dispatchEvent(new CustomEvent('state:saved'));
    return true;
  } catch (e) {
    return false;
  }
}

export function reset() {
  localStorage.removeItem(KEY);
  state = null;
  return get();
}

export function exportJSON() {
  return JSON.stringify(get(), null, 2);
}

/* ---------- المدينة والمواقيت ---------- */

export function city() {
  const s = get();
  return CITIES.find((c) => c.id === s.profile.city) || CITIES[0];
}

export function timesFor(dateKeyStr = dateKey()) {
  const s = get();
  const c = city();
  const d = parseKey(dateKeyStr);
  const adj = { cc: c.cc, per: s.ramadan.per || {} };
  const t = prayerTimes(d, c.lat, c.lng, s.ramadan.method, adj);
  const add = (s.ramadan.adj || 0);
  const out = {};
  for (const k of Object.keys(t)) {
    if (typeof t[k] === 'number') out[k] = ((t[k] + add) % 1440 + 1440) % 1440;
  }
  out.offset = t.offset;
  return out;
}

/* ---------- رمضان ---------- */

export function ramadanDay(k = dateKey()) {
  const s = get();
  const n = diffDays(s.ramadan.start, k) + 1;
  return n >= 1 && n <= 30 ? n : n < 1 ? 0 : 31;
}

export function isRamadan(k = dateKey()) {
  const d = ramadanDay(k);
  return d >= 1 && d <= 30;
}

export function daysLeft(k = dateKey()) {
  const s = get();
  const end = addDays(s.ramadan.start, 29);
  return Math.max(0, diffDays(k, end) + 1);
}

let hijriFmt = null;
try {
  hijriFmt = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
} catch { hijriFmt = null; }

/** التاريخ الهجري: جوّه رمضان بنحسبه من تاريخ البداية اللي المستخدم ظبطه، برّه بنستخدم تقويم أم القرى. */
export function hijriLabel(k = dateKey()) {
  const d = ramadanDay(k);
  if (d >= 1 && d <= 30) return `${d} رمضان ١٤٤٨`;
  if (hijriFmt) {
    try {
      return hijriFmt.format(parseKey(k)).replace('هـ', '').trim();
    } catch { /* fallthrough */ }
  }
  return d < 1 ? 'شعبان ١٤٤٨' : 'شوال ١٤٤٨';
}

/** أيام رمضان اللي بنحسب عليها الورد: ٣٠ يوم لو لسه رمضان ما جاش. */
export function ramadanWindowDays(k = dateKey()) {
  const d = ramadanDay(k);
  if (d >= 1 && d <= 30) return daysLeft(k);
  return 30;
}

export function daysToRamadan(k = dateKey()) {
  return Math.max(0, diffDays(k, get().ramadan.start));
}

export function gregorianLabel(k = dateKey()) {
  const d = parseKey(k);
  const days = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${days[d.getDay()]} ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/* ---------- فترات اليوم ---------- */

export function slotWindows(k = dateKey()) {
  const t = timesFor(k);
  const w = {};
  w.night = [Math.max(0, t.fajr - 150), t.fajr];
  w.fajr = [t.fajr, t.sunrise];
  w.morning = [t.sunrise, t.dhuhr];
  w.afternoon = [t.dhuhr, t.asr];
  w.asr = [t.asr, t.maghrib];
  w.maghrib = [t.maghrib, t.isha];
  w.isha = [t.isha, 22 * 60 + 30];
  w.preNight = [22 * 60 + 30, 24 * 60];
  return w;
}

export function slotOfNow(min, k = dateKey()) {
  const w = slotWindows(k);
  for (const s of SLOTS) {
    const [a, b] = w[s.id] || [0, 0];
    if (min >= a && min < b) return s.id;
  }
  return min < w.night[0] ? 'preNight' : 'night';
}

/* ---------- البلانر ---------- */

let uid = () => Math.random().toString(36).slice(2, 9);

function pickForDay(k, seedStr) {
  const s = get();
  const inten = INTENSITY[s.prefs.intensity] || INTENSITY.balanced;
  const goals = new Set(s.goals);
  const pool = TASK_CATALOG.filter((t) => !t.goal || goals.has(t.goal));
  // اختيار حتمي بحسب اليوم — نفس اليوم بيرجع نفس الخطة لو اتمسحت
  const order = pool
    .map((t, i) => ({ t, r: ((seedStr.length * 31 + i * 17 + k.charCodeAt(9)) % 100) / 100 }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.t);

  const max = Math.min(inten.max, s.prefs.tasks || inten.max);
  const chosen = [];
  const perSlot = {};
  for (const t of order) {
    if (chosen.length >= max) break;
    const slot = t.slots[0];
    perSlot[slot] = perSlot[slot] || 0;
    if (perSlot[slot] >= 2) continue;
    if (chosen.some((c) => c.id === t.id)) continue;
    chosen.push(t);
    perSlot[slot]++;
  }
  // لو محتاجين تكملة، نوزع على فترات مختلفة
  for (const t of order) {
    if (chosen.length >= max) break;
    if (chosen.some((c) => c.id === t.id)) continue;
    const slot = t.slots[Math.min(t.slots.length - 1, chosen.length % t.slots.length)];
    perSlot[slot] = (perSlot[slot] || 0) + 1;
    if (perSlot[slot] > 2) continue;
    chosen.push(t);
  }

  return chosen.map((t, i) => ({
    id: `${t.id}-${i}`,
    cid: t.id,
    t: t.t,
    min: t.min,
    cat: t.cat,
    slot: t.slots[i % t.slots.length],
    done: false,
    fixed: false,
    custom: false,
    moved: false,
  }));
}

export function dayPlan(k = dateKey()) {
  const s = get();
  if (!s.planner[k]) {
    s.planner[k] = { tasks: pickForDay(k, k), crashed: null, builtAt: Date.now() };
    save();
  }
  return s.planner[k];
}

export function setPlan(k, plan) {
  const s = get();
  s.planner[k] = plan;
  save();
}

export function toggleTask(k, id) {
  const p = dayPlan(k);
  const t = p.tasks.find((x) => x.id === id);
  if (t) { t.done = !t.done; save(); }
  return t;
}

export function addTask(k, { t, cat = 'mind', min = 20, slot = 'afternoon' }) {
  const p = dayPlan(k);
  p.tasks.push({ id: `c${uid()}`, cid: 'custom', t, min, cat, slot, done: false, fixed: false, custom: true, moved: false });
  save();
}

export function removeTask(k, id) {
  const p = dayPlan(k);
  p.tasks = p.tasks.filter((x) => x.id !== id);
  save();
}

export function moveTask(k, id, slot) {
  const p = dayPlan(k);
  const t = p.tasks.find((x) => x.id === id);
  if (t) { t.slot = slot; t.moved = true; save(); }
}

export function postponeTask(k, id) {
  const p = dayPlan(k);
  const t = p.tasks.find((x) => x.id === id);
  if (!t) return;
  const next = addDays(k, 1);
  const np = dayPlan(next);
  np.tasks.push({ ...t, id: `m${uid()}`, slot: np.tasks.length % 2 ? 'afternoon' : 'isha', moved: true });
  p.tasks = p.tasks.filter((x) => x.id !== id);
  save();
}

/** «يومي اتلخبط»: إعادة بناء باقي اليوم حسب الوقت الحالي والسبب */
export function crashDay(k, reason, nowMin) {
  const p = dayPlan(k);
  const s = get();
  const kept = p.tasks.filter((t) => t.done || t.fixed || t.custom);
  const rest = p.tasks.filter((t) => !t.done && !t.fixed && !t.custom);
  const essential = ['quran', 'kind', 'journal', 'family'];
  const dropByReason = {
    tired: ['focus', 'focus2', 'study', 'walk', 'detox', 'read'],
    work: ['walk', 'detox', 'read', 'family', 'call'],
    late: ['duha', 'dhikr', 'plan', 'stretch'],
    errand: ['focus2', 'read', 'detox'],
    family: ['focus2', 'study', 'read'],
    limited: ['focus2', 'study', 'read', 'detox', 'walk', 'stretch'],
  };
  const drop = new Set(dropByReason[reason] || []);
  let candidates = rest.filter((t) => !drop.has(t.cid));
  if (reason === 'limited' || reason === 'tired') {
    candidates = candidates.filter((t) => essential.includes(t.cid) || t.cat === 'rest');
  }
  if (reason === 'family') {
    candidates = candidates.filter((t) => t.cat === 'family' || essential.includes(t.cid));
  }

  const w = slotWindows(k);
  const futureSlots = SLOTS.filter((sl) => (w[sl.id]?.[1] ?? 0) > nowMin).map((sl) => sl.id);
  const usable = futureSlots.length ? futureSlots : ['isha', 'preNight'];

  // مدة أقل لو الوقت ضيق
  const tight = usable.length <= 2 || reason === 'limited';
  candidates.forEach((t, i) => {
    t.slot = usable[i % usable.length];
    if (tight && t.min > 25) t.min = Math.max(10, Math.round(t.min / 2 / 5) * 5);
  });
  if (reason === 'tired') candidates = candidates.slice(0, 2);

  p.tasks = [...kept, ...candidates];
  p.crashed = { reason, at: nowMin, dropped: rest.length - candidates.length };
  save();
  return p;
}

/* ---------- القرآن ---------- */

export const QURAN_PAGES = 604;

export function quranDaily(k = dateKey()) {
  const s = get();
  const left = Math.max(1, ramadanWindowDays(k));
  if (s.quran.goal === 'khatma') return Math.ceil(QURAN_PAGES / left);
  if (s.quran.goal === 'khatma2') return Math.ceil((QURAN_PAGES * 2) / left);
  if (s.quran.goal === 'custom') return Math.max(1, s.quran.custom || 4);
  return 4; // روتين هادي من غير هدف ختم
}

export function quranTotalRead() {
  const s = get();
  return Object.values(s.quran.read || {}).reduce((a, b) => a + (Number(b) || 0), 0);
}

export function quranTodayRange(k = dateKey()) {
  const s = get();
  const before = Object.entries(s.quran.read || {})
    .filter(([dk]) => dk < k)
    .reduce((a, [, v]) => a + (Number(v) || 0), 0);
  const daily = quranDaily(k);
  const target = s.quran.goal === 'khatma2' ? QURAN_PAGES * 2 : QURAN_PAGES;
  const from = Math.min(target, before + 1);
  const to = Math.min(target, before + daily);
  return { from, to, daily, target, page: ((from - 1) % QURAN_PAGES) + 1, endPage: ((to - 1) % QURAN_PAGES) + 1, juz: Math.floor(((from - 1) % QURAN_PAGES) / 20) + 1 };
}

export function setQuranRead(k, pages) {
  const s = get();
  s.quran.read[k] = Math.max(0, Number(pages) || 0);
  save();
}

/* ---------- العادات ---------- */

export function habitList() {
  return get().habits || [];
}

export function toggleHabit(k, id) {
  const s = get();
  const arr = s.habitLogs[k] || [];
  const i = arr.indexOf(id);
  if (i >= 0) arr.splice(i, 1); else arr.push(id);
  s.habitLogs[k] = arr;
  save();
}

export function habitDone(k, id) {
  return (get().habitLogs[k] || []).includes(id);
}

export function habitWeek(k) {
  const out = [];
  for (let i = 6; i >= 0; i--) out.push(addDays(k, -i));
  return out;
}

/* ---------- الخير ---------- */

export function kindnessOfDay(k = dateKey()) {
  const n = diffDays('2027-01-01', k);
  return KINDNESS[((n % KINDNESS.length) + KINDNESS.length) % KINDNESS.length];
}

export function setKindness(k, id, done, note) {
  const s = get();
  s.kindness[k] = { id, done, note: note || '' };
  save();
}

/* ---------- الشجرة ---------- */

export function activeDays() {
  const s = get();
  const set = new Set();
  for (const [k, p] of Object.entries(s.planner || {})) {
    if ((p.tasks || []).some((t) => t.done)) set.add(k);
  }
  for (const [k, arr] of Object.entries(s.habitLogs || {})) if (arr.length) set.add(k);
  return set.size;
}

export function treeStage() {
  const n = activeDays();
  if (n <= 0) return 0;
  if (n < 3) return 1;
  if (n < 6) return 2;
  if (n < 10) return 3;
  if (n < 15) return 4;
  if (n < 20) return 5;
  return 6;
}

/* ---------- إحصاءات ---------- */

export function dayStats(k = dateKey()) {
  const p = get().planner[k];
  const tasks = p?.tasks || [];
  const done = tasks.filter((t) => t.done).length;
  return { done, total: tasks.length, pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
}

export function overallStats() {
  const s = get();
  let done = 0, total = 0, days = 0;
  for (const p of Object.values(s.planner || {})) {
    const t = p.tasks || [];
    const d = t.filter((x) => x.done).length;
    if (d) days++;
    done += d; total += t.length;
  }
  return { done, total, days, active: activeDays(), quran: quranTotalRead() };
}
