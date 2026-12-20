// الاستعداد لرمضان — قسم الرئيسية + صفحة الاستعداد. بيانات ثابتة من JSON، والتقدم على الجهاز.
import * as S from './store.js';
import { icon } from './icons.js';
import { esc, toast, openSheet, closeSheet } from './ui.js';
import { mountReconcile } from './reconcile.js';

const PK = 'ramadanak.prep.v1';
const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

function ensureCSS() {
  if (document.getElementById('prepCSS')) return;
  const l = document.createElement('link');
  l.id = 'prepCSS'; l.rel = 'stylesheet'; l.href = 'assets/css/prep.css';
  document.head.appendChild(l);
}

const STEPIMG = { heart: 'step-reflect.webp', family: 'step-connect.webp', kind: 'step-give.webp', habits: 'step-read.webp', plan: 'step-reflect.webp' };

const CATS = [
  { id: 'worship', t: 'استعد بعبادتك', d: 'صلواتك ووردك وأذكارك', img: 'cat-worship.webp', to: '#adhkar',
    intro: 'قبل رمضان، جرّب تظبط الصلوات الخمس وورد صغير ثابت. الأهم إنه يكمل، مش إنه يكون كبير.',
    items: ['صلاة الفجر في وقتها', 'ورد قرآن يومي — حتى لو صفحة', 'أذكار الصباح', 'أذكار المساء', 'صلاة الوتر قبل النوم', 'دعاء قبل الفطار'] },
  { id: 'heart', t: 'قلب صافي', d: 'اعتذار وتسامح وصلح', img: 'cat-heart.webp', to: '#prep',
    intro: 'رمضان فرصة تسيب اللي في نفسك. مش لازم تواجه كل حد، بس ابدأ بحاجة واحدة صغيرة.' },
  { id: 'family', t: 'وصّل رحمك', d: 'أهلك وأقاربك وأصحابك', img: 'cat-family.webp', to: '#kind',
    intro: 'الرحم بيتوصل بمكالمة أو زيارة أو حتى رسالة. اختار حد واحد النهارده.' },
  { id: 'kind', t: 'الخير يبدأ من دلوقتي', d: 'مساعدة وإطعام وتطوّع', img: 'cat-kind.webp', to: '#kind',
    intro: 'الخير مش لازم فلوس. وقتك وأدبك ومساعدتك لحاجة بسيطة كل ده خير.' },
  { id: 'habits', t: 'بداية جديدة', d: 'نوم ووقت وغضب وعادات', img: 'cat-habits.webp', to: '#habits',
    intro: 'لو عايز تصوم براحة، ابدأ تظبط النوم والموبايل والغضب قبل رمضان بأسبوعين.' },
  { id: 'plan', t: 'خطتك لرمضان', d: 'أهدافك ووردك ومواعيدك', img: 'cat-plan.webp', to: '#day',
    intro: 'خطة بسيطة تكمل أحسن من خطة كبيرة توقف. حدد وردك وهدفك ومواعيدك.' },
];

const STAGES = [
  { n: '٠١', t: 'قلب صافي', d: 'مراجعة وتسامح وصلح', img: 'stage-1.webp' },
  { n: '٠٢', t: 'عادات أفضل', d: 'صلوات وورد وأذكار', img: 'stage-2.webp' },
  { n: '٠٣', t: 'أبواب الخير', d: 'خير وصدقة وصلة رحم', img: 'stage-3.webp' },
  { n: '٠٤', t: 'جاهز لرمضان', d: 'جداول وأهداف ودعوات', img: 'stage-4.webp' },
];

let DATA = null;
async function loadData() {
  if (DATA) return DATA;
  const [a, t] = await Promise.all([
    fetch('assets/data/daily-actions.json').then((r) => r.json()),
    fetch('assets/data/preparation-tasks.json').then((r) => r.json()),
  ]);
  DATA = { actions: a.actions || [], tasks: (t.default || []) };
  return DATA;
}

function readState() {
  try { return JSON.parse(localStorage.getItem(PK) || 'null') || { started: false, tasks: null, custom: [], done: {}, stepPick: {}, stepDone: {} }; }
  catch { return { started: false, tasks: null, custom: [], done: {}, stepPick: {}, stepDone: {} }; }
}
function saveState(st) { try { localStorage.setItem(PK, JSON.stringify(st)); } catch { /* ignore */ } }

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function prettyDate(iso) {
  const [y, m, d] = String(iso || '').split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${ar(d)} ${MONTHS[m - 1]} ${ar(y)}`;
}

function targetDate() {
  const s = S.get();
  const [y, m, d] = (s.ramadan.start || '2027-02-08').split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0);
}

export function countdown() {
  const now = new Date();
  const t = targetDate();
  let ms = t - now;
  const started = ms <= 0;
  if (started) ms = 0;
  const days = Math.floor(ms / 86400000);
  const hours = Math.floor((ms % 86400000) / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  return { days, hours, mins, started };
}

function todayTasks(d) {
  const st = readState();
  const base = st.tasks || d.tasks.map((x) => x.id);
  const all = [...d.tasks, ...(st.custom || [])];
  return base.map((id) => all.find((x) => x.id === id)).filter(Boolean);
}

function stepOfDay(d) {
  const st = readState();
  const k = S.dateKey();
  if (st.stepPick[k]) return d.actions.find((a) => a.id === st.stepPick[k]) || d.actions[0];
  const idx = Math.abs(hash(k)) % d.actions.length;
  return d.actions[idx];
}
function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

function progress(d) {
  const st = readState(); const k = S.dateKey();
  const done = (st.done[k] || []).length;
  const total = todayTasks(d).length || 1;
  return { done, total, pct: Math.round((done / total) * 100) };
}

/* ---------- قسم الرئيسية ---------- */
export async function mountPrepHome(host, repaint) {
  ensureCSS();
  let d;
  try { d = await loadData(); } catch (e) { host.innerHTML = ''; return; }
  const c = countdown();
  const p = progress(d);
  const step = stepOfDay(d);
  const st = readState();
  const k = S.dateKey();
  const doneToday = st.done[k] || [];
  const name = S.get().profile.name ? ` يا ${esc(S.get().profile.name)}` : '';

  host.innerHTML = `
  <section class="prep">
    <div class="prephero">
      <picture>
        <source media="(max-width:620px)" srcset="assets/img/prep/hero-mobile.webp">
        <img src="assets/img/prep/hero-desktop.webp" alt="" width="1672" height="941" fetchpriority="high">
      </picture>
      <div class="prepover">
        <p class="eyebrow" style="color:#D5B77C">الاستعداد لرمضان</p>
        <h2>رمضان قرب.. خلينا نستعد من دلوقتي${name}</h2>
        <p class="prepsub">رحلة بسيطة تساعدك تستقبل رمضان بقلب صافي، وعادات أفضل، وعلاقات أقوى.</p>
        <div class="prepcd" role="timer" aria-label="الوقت المتبقي لرمضان">
          <span><b>${ar(c.days)}</b><small>يوم</small></span>
          <span><b>${ar(c.hours)}</b><small>ساعة</small></span>
          <span><b>${ar(c.mins)}</b><small>دقيقة</small></span>
        </div>
        <p class="prepnote">${c.started ? 'رمضان بدأ — كل سنة وانت طيب 🌙' : `بداية متوقعة: ${esc(prettyDate(S.get().ramadan.start))} — التاريخ مبدئي لحد إعلان الرؤية الرسمي`}</p>
        <a class="btn" href="#prep" style="margin-top:10px">${icon('check', 17)} ابدأ رحلة الاستعداد</a>
      </div>
    </div>

    <div class="card pad preptoday">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
        <h3 style="font-size:1.05rem;margin:0">مهام الاستعداد النهارده</h3>
        <span class="sub" style="font-size:.85em">${ar(p.done)} من ${ar(p.total)}</span>
      </div>
      <div class="bar" style="margin:10px 0 4px"><i style="width:${p.pct}%"></i></div>
      <div class="prepchips">
        ${todayTasks(d).map((t) => `<button class="prepchip ${doneToday.includes(t.id) ? 'on' : ''}" data-task="${t.id}">${doneToday.includes(t.id) ? '✓ ' : ''}${esc(t.t)}</button>`).join('')}
      </div>
    </div>

    <div class="card pad prepstep">
      <img class="prepstepimg" src="assets/img/prep/${STEPIMG[step.cat] || 'step-reflect.webp'}" alt="" width="800" height="600" loading="lazy">
      <p class="eyebrow">خطوة النهارده</p>
      <p class="prepsteptext">${esc(step.text)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn sm" id="prepStepDone">${st.stepDone[k] ? 'تمت ✓' : 'خلصتها'}</button>
        <button class="btn ghost sm" id="prepStepOther">خطوة تانية</button>
      </div>
    </div>
  </section>`;

  host.querySelectorAll('.prepchip').forEach((b) => {
    b.onclick = () => {
      const s2 = readState();
      const list = new Set(s2.done[k] || []);
      if (list.has(b.dataset.task)) list.delete(b.dataset.task); else list.add(b.dataset.task);
      s2.done[k] = [...list]; saveState(s2); repaint();
    };
  });
  const sd = host.querySelector('#prepStepDone');
  if (sd) sd.onclick = () => { const s2 = readState(); s2.stepDone[k] = true; saveState(s2); toast('خطوة حلوة. كمل كده 🤍'); repaint(); };
  const so = host.querySelector('#prepStepOther');
  if (so) so.onclick = () => {
    const s2 = readState();
    const cur = step.id;
    const idx = d.actions.findIndex((a) => a.id === cur);
    s2.stepPick[k] = d.actions[(idx + 1 + Math.floor(Math.random() * 3)) % d.actions.length].id;
    saveState(s2); repaint();
  };
}

/* ---------- صفحة الاستعداد ---------- */
export async function renderPrepPage(root, repaint) {
  ensureCSS();
  let d;
  try { d = await loadData(); } catch (e) {
    root.innerHTML = `<div class="wrap" style="padding-top:20px"><div class="card pad"><p style="margin:0">محتاج اتصال بالإنترنت أول مرة لتحميل خطوات الاستعداد.</p></div></div>`;
    return;
  }
  const c = countdown();
  const p = progress(d);
  const st = readState();
  const k = S.dateKey();
  const doneToday = st.done[k] || [];

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:760px">
    <div style="display:flex;align-items:center;gap:8px">
      <a class="btn icon" href="#home" aria-label="رجوع">${icon('chev', 18)}</a>
      <div style="flex:1">
        <h1 style="font-size:1.35rem;margin:0">الاستعداد لرمضان</h1>
        <p class="sub" style="margin:2px 0 0;font-size:.82em">استقبل رمضان بقلب جديد</p>
      </div>
    </div>

    <div class="card pad" style="margin-top:14px;text-align:center">
      <p class="sub" style="margin:0 0 6px">فاضل لرمضان</p>
      <div class="prepcd big" role="timer"><span><b>${ar(c.days)}</b><small>يوم</small></span><span><b>${ar(c.hours)}</b><small>ساعة</small></span><span><b>${ar(c.mins)}</b><small>دقيقة</small></span></div>
      <p class="sub" style="margin:8px 0 0;font-size:.8em">التاريخ مبدئي — يتأكد بإعلان الرؤية، وتقدر تعدله من <a href="#settings">الإعدادات</a>.</p>
    </div>

    <div class="card pad" style="margin-top:14px">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <h2 style="font-size:1.05rem;margin:0">مهام النهارده</h2>
        <span class="sub" style="font-size:.85em">${ar(p.done)} من ${ar(p.total)}</span>
      </div>
      <div class="bar" style="margin:10px 0 10px"><i style="width:${p.pct}%"></i></div>
      ${todayTasks(d).map((t) => `<button class="preprow ${doneToday.includes(t.id) ? 'on' : ''}" data-task="${t.id}">
        <span class="prepbox">${doneToday.includes(t.id) ? '✓' : ''}</span><span>${esc(t.t)}</span></button>`).join('')}
      <p class="sub" style="margin:10px 0 0;font-size:.78em">مؤشر التقدم ده عن المهام اللي سجلتها انت — مش تقييم لعبادتك.</p>
    </div>

    <div class="card pad" style="margin-top:14px">
      <p class="eyebrow">خطوة النهارده</p>
      <p class="prepsteptext">${esc(stepOfDay(d).text)}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn sm" id="pStepDone">${st.stepDone[k] ? 'تمت ✓' : 'خلصتها'}</button>
        <button class="btn ghost sm" id="pStepOther">خطوة تانية</button>
      </div>
    </div>

    <h2 style="font-size:1.1rem;margin:20px 0 10px">أقسام الاستعداد</h2>
    <div class="prepcats">
      ${CATS.map((c) => `<button type="button" class="prepcat" data-sec-open="${c.id}">
        <img src="assets/img/prep/${c.img}" alt="" width="800" height="600" loading="lazy">
        <span class="prepcatbody"><b>${esc(c.t)}</b><small>${esc(c.d)}</small></span>
      </button>`).join('')}
    </div>

    <h2 style="font-size:1.1rem;margin:22px 0 10px">رحلة الاستعداد</h2>
    <div class="prepstages">
      ${STAGES.map((x, i) => `<div class="prepstage">
        <img src="assets/img/prep/${x.img}" alt="" width="800" height="600" loading="lazy">
        <div class="prepstagenum">${x.n}</div>
        <div class="prepstagetxt"><b>${esc(x.t)}</b><small>${esc(x.d)}</small></div>
      </div>`).join('')}
      <p class="sub" style="margin:6px 0 0;font-size:.76em">المراحل دي تصنيف تحفيزي للتخطيط، مش فترات محددة شرعًا — وبتتظبط على الأيام المتبقية قبل رمضان.</p>
    </div>

    <div id="prepRec" style="margin-top:16px"></div>

    <div class="card pad" style="margin-top:14px">
      <h2 style="font-size:1.05rem;margin:0 0 8px">روابط سريعة</h2>
      <div class="preplinks">
        <a href="#pages">${icon('quran', 18)} المصحف</a>
        <a href="#adhkar">${icon('pray', 18)} الأذكار</a>
        <a href="#tasbih">${icon('heart', 18)} المسبحة</a>
        <a href="#home">${icon('home', 18)} المواقيت</a>
        <a href="#kind">${icon('heart', 18)} بنك الخير</a>
        <a href="#day">${icon('list', 18)} البلانر</a>
      </div>
    </div>

    <p class="sub" style="margin:16px 0 0;font-size:.76em">${icon('lock', 14)} كل حاجة هنا محفوظة على جهازك. مفيش حسابات ولا مشاركة، ومفيش أي تقييم لمستوى إيمانك.</p>
  </div>`;

  root.querySelectorAll('[data-task]').forEach((b) => {
    b.onclick = () => {
      const s2 = readState();
      const list = new Set(s2.done[k] || []);
      if (list.has(b.dataset.task)) list.delete(b.dataset.task); else list.add(b.dataset.task);
      s2.done[k] = [...list]; saveState(s2); repaint();
    };
  });
  root.querySelector('#pStepDone').onclick = () => { const s2 = readState(); s2.stepDone[k] = true; saveState(s2); toast('خطوة حلوة 🤍'); repaint(); };
  mountReconcile(root.querySelector('#prepRec'));
  root.querySelectorAll('[data-sec-open]').forEach((b) => { b.onclick = () => openSection(b.dataset.secOpen, d, repaint); });
  root.querySelector('#pStepOther').onclick = () => {
    const s2 = readState(); const cur = stepOfDay(d).id;
    const idx = d.actions.findIndex((a) => a.id === cur);
    s2.stepPick[k] = d.actions[(idx + 1 + Math.floor(Math.random() * 3)) % d.actions.length].id;
    saveState(s2); repaint();
  };
}


// قسم كامل: يفتح شيت فيه شرح القسم + بنود قابلة للتسجيل
function openSection(catId, d, repaint) {
  const c = CATS.find((x) => x.id === catId);
  if (!c) return;
  const k = S.dateKey();
  const st = readState();
  const doneList = st.done[k] || [];
  const items = (c.items || d.actions.filter((a) => a.cat === catId).map((a) => a.text)).map((t, i) => ({ id: catId + '-sec-' + i, t }));
  const isDone = (id) => doneList.includes(id);

  openSheet(`
    <div class="sec">
      <p class="eyebrow">الاستعداد لرمضان</p>
      <h2 style="font-size:1.15rem;margin:4px 0 8px">${esc(c.t)}</h2>
      <p class="sub" style="margin:0 0 14px;font-size:.9em">${esc(c.intro || c.d)}</p>
      <div class="seclist">
        ${items.map((it) => `<button class="preprow ${isDone(it.id) ? 'on' : ''}" data-sec-item="${it.id}">
          <span class="prepbox">${isDone(it.id) ? '✓' : ''}</span><span>${esc(it.t)}</span></button>`).join('')}
      </div>
      <p class="sub" style="margin:12px 0 0;font-size:.76em">${icon('lock', 14)} اللي بتعلّمه محفوظ على جهازك بس، ومفيش أي تقييم لمستوى إيمانك.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
        ${catId === 'heart' ? '<button class="btn sm" data-go-rec>رسايل الصلح</button>' : ''}
        <a class="btn ghost sm" href="${c.to}" data-close-sec>${esc(c.to === '#prep' ? 'ارجع للاستعداد' : 'افتح القسم المرتبط')}</a>
      </div>
    </div>`, (pnl) => {
    pnl.querySelectorAll('[data-sec-item]').forEach((b) => {
      b.onclick = () => {
        const s2 = readState();
        const set = new Set(s2.done[k] || []);
        if (set.has(b.dataset.secItem)) set.delete(b.dataset.secItem); else set.add(b.dataset.secItem);
        s2.done[k] = [...set]; saveState(s2);
        const on = set.has(b.dataset.secItem);
        b.classList.toggle('on', on);
        b.querySelector('.prepbox').textContent = on ? '✓' : '';
        if (repaint) repaint();
      };
    });
    const gr = pnl.querySelector('[data-go-rec]');
    if (gr) gr.onclick = () => { closeSheet(); const el = document.getElementById('prepRec'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    pnl.querySelectorAll('[data-close-sec]').forEach((a) => { a.onclick = () => closeSheet(); });
  });
}
