// الأذكار والمسبحة — النصوص من حصن المسلم كما هي (hisnmuslim.com)، من غير تعديل.
import * as S from './store.js';
import { icon } from './icons.js';
import { esc, toast } from './ui.js';

const AK = 'ramadanak.adhkar.v1';
const TK = 'ramadanak.tasbih.v1';
const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

function ensureCSS() {
  if (document.getElementById('adhkarCSS')) return;
  const l = document.createElement('link');
  l.id = 'adhkarCSS';
  l.rel = 'stylesheet';
  l.href = 'assets/css/adhkar.css';
  document.head.appendChild(l);
}

let DATA = null;
async function loadAdhkar() {
  if (DATA) return DATA;
  const r = await fetch('assets/data/adhkar.json');
  if (!r.ok) throw new Error('adhkar.json ' + r.status);
  DATA = await r.json();
  return DATA;
}

function readStore(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key) || 'null'); return v || fallback; } catch { return fallback; }
}
function writeStore(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* التخزين ممكن يكون مقفول */ }
}

/* ---------------- الأذكار ---------------- */

export async function renderAdhkar(root, repaint) {
  ensureCSS();
  root.innerHTML = '<div class="wrap" style="padding-top:20px;max-width:760px"><div class="card pad"><p class="sub" style="margin:0">بنحمّل الأذكار…</p></div></div>';
  let d;
  try { d = await loadAdhkar(); } catch (e) {
    root.innerHTML = `<div class="wrap" style="padding-top:20px;max-width:760px">
      <a class="btn ghost sm" href="#worship">${icon('chev', 16)} رجوع</a>
      <div class="card pad" style="margin-top:12px"><p style="margin:0 0 6px;font-weight:600">الأذكار مش متاحة دلوقتي</p>
      <p class="sub" style="margin:0;font-size:.9em">الملف محتاج تحميل أول مرة وانت متصل. جرّب تاني بعد ما تتأكد من الاتصال.</p></div></div>`;
    return;
  }

  const today = S.dateKey();
  let st = readStore(AK, { date: today, counts: {} });
  if (st.date !== today) st = { date: today, counts: {} }; // كل يوم بيبدأ من الأول
  const save = () => writeStore(AK, st);

  const total = d.categories.reduce((a, c) => a + c.items.length, 0);
  const doneCount = () => Object.values(st.counts).filter((x) => x && x.done).length;

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:760px">
    <div style="display:flex;align-items:center;gap:8px">
      <a class="btn icon" href="#worship" aria-label="رجوع">${icon('chev', 18)}</a>
      <div style="flex:1">
        <h1 style="font-size:1.35rem;margin:0">الأذكار</h1>
        <p class="sub" style="margin:2px 0 0;font-size:.82em">من حصن المسلم — النص كما هو، من غير تعديل</p>
      </div>
    </div>

    <div class="card pad" style="margin-top:14px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <b style="font-size:.95rem">تقدّم النهارده</b>
        <span class="sub" style="font-size:.85em" id="adhCount">${ar(doneCount())} من ${ar(total)}</span>
      </div>
      <div class="adhbar" style="margin-top:8px"><span id="adhFill" style="width:${Math.round((doneCount() / total) * 100)}%"></span></div>
      <button class="btn ghost sm" id="adhReset" style="margin-top:10px">ابدأ من الأول</button>
    </div>

    ${d.categories.map((c) => `
      <section class="adhsec">
        <h2 style="font-size:1.05rem;margin:22px 0 4px">${esc(c.title)}</h2>
        <p class="sub" style="margin:0 0 10px;font-size:.82em">${esc(c.sub)}</p>
        ${c.items.map((it, i) => `
          <article class="card pad adhitem ${st.counts[it.id]?.done ? 'is-done' : ''}" data-id="${it.id}" data-rep="${it.repeat}">
            <p class="adhx">${esc(it.text)}</p>
            ${it.ref ? `<p class="adhref">المصدر: ${esc(it.ref)}</p>` : ''}
            <div class="adhfoot">
              <span class="adhrep">${it.repeat > 1 ? `× ${ar(it.repeat)}` : 'مرة واحدة'}</span>
              <button class="btn sm adhbtn" data-act="tap">${st.counts[it.id]?.done ? 'خلصت ✓' : `عدّ (${ar(st.counts[it.id]?.n || 0)}/${ar(it.repeat)})`}</button>
            </div>
          </article>`).join('')}
      </section>`).join('')}

    <p class="sub" style="margin:18px 0 0;font-size:.8em">${icon('lock', 14)} النصوص منقولة كما هي من واجهة <a href="https://www.hisnmuslim.com" target="_blank" rel="noopener">حصن المسلم</a>. المرجع الحديثي لكل ذكر موجود في الكتاب نفسه — شوف <a href="#sources">المصادر والتحقق</a>.</p>
  </div>`;

  const refreshProgress = () => {
    const dn = doneCount();
    const c = root.querySelector('#adhCount'); if (c) c.textContent = `${ar(dn)} من ${ar(total)}`;
    const f = root.querySelector('#adhFill'); if (f) f.style.width = Math.round((dn / total) * 100) + '%';
  };

  root.querySelectorAll('.adhitem').forEach((card) => {
    const id = card.dataset.id; const rep = Number(card.dataset.rep) || 1;
    const btn = card.querySelector('.adhbtn');
    btn.onclick = () => {
      const cur = st.counts[id] || { n: 0, done: false };
      if (cur.done) { st.counts[id] = { n: 0, done: false }; }
      else {
        cur.n = (cur.n || 0) + 1;
        if (cur.n >= rep) { cur.done = true; cur.n = rep; }
        st.counts[id] = cur;
      }
      save();
      const c2 = st.counts[id];
      card.classList.toggle('is-done', !!c2.done);
      btn.textContent = c2.done ? 'خلصت ✓' : `عدّ (${ar(c2.n)}/${ar(rep)})`;
      refreshProgress();
      if (c2.done) toast('تم. تقبّل الله 🤍');
    };
  });

  root.querySelector('#adhReset').onclick = () => {
    st = { date: today, counts: {} }; save(); repaint();
    toast('بدأت من الأول');
  };
}

/* ---------------- المسبحة ---------------- */

const ZIKR = [
  { t: 'سُبْحَانَ اللَّهِ', g: 33 },
  { t: 'الْحَمْدُ لِلَّهِ', g: 33 },
  { t: 'اللَّهُ أَكْبَرُ', g: 34 },
  { t: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', g: 1 },
];

export function renderTasbih(root, repaint) {
  ensureCSS();
  const today = S.dateKey();
  let st = readStore(TK, { date: today, z: 0, n: 0, rounds: 0, total: 0 });
  if (st.date !== today) st = { ...st, date: today, n: 0, rounds: 0 };
  const save = () => writeStore(TK, st);

  const draw = () => {
    const z = ZIKR[st.z % ZIKR.length];
    root.innerHTML = `
    <div class="wrap" style="padding-top:20px;max-width:620px">
      <div style="display:flex;align-items:center;gap:8px">
        <a class="btn icon" href="#worship" aria-label="رجوع">${icon('chev', 18)}</a>
        <div style="flex:1">
          <h1 style="font-size:1.35rem;margin:0">المسبحة</h1>
          <p class="sub" style="margin:2px 0 0;font-size:.82em">العدّاد بيتحفظ لوحده، حتى لو قفلت التطبيق</p>
        </div>
      </div>

      <div class="card pad tascard" style="margin-top:16px;text-align:center">
        <p class="taszk" id="tasZikr">${esc(z.t)}</p>
        <button class="tasbtn" id="tasTap" aria-label="عدّ">${ar(st.n)}</button>
        <p class="sub" style="margin:2px 0 0;font-size:.86em">من ${ar(z.g)} · خلّصت <b id="tasRounds">${ar(st.rounds)}</b> دورة النهارده</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">
          <button class="btn ghost sm" id="tasPrev">الذكر اللي قبله</button>
          <button class="btn ghost sm" id="tasReset">صفّر</button>
        </div>
      </div>

      <div class="card pad" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;font-size:.86em" class="sub">
          <span>إجمالي النهارده</span><span><b>${ar(st.total)}</b> تسبيحة</span>
        </div>
        <p class="sub" style="margin:8px 0 0;font-size:.78em">مفيش أرقام على إيمانك — ده عدّاد بيريح بالك وانت بتذكر، مش نتيجة تتقيّم بيها.</p>
      </div>
    </div>`;

    root.querySelector('#tasTap').onclick = () => {
      st.n += 1; st.total += 1;
      const zz = ZIKR[st.z % ZIKR.length];
      if (st.n >= zz.g) { st.n = 0; st.rounds += 1; st.z = (st.z + 1) % ZIKR.length; toast('دورة كاملة. تقبّل الله 🤍'); save(); draw(); return; }
      save();
      root.querySelector('#tasTap').textContent = ar(st.n);
      const t = root.querySelector('#tasRounds'); if (t) t.textContent = ar(st.rounds);
      const tot = root.querySelector('.card.pad:last-child b'); if (tot) tot.textContent = ar(st.total);
    };
    root.querySelector('#tasPrev').onclick = () => { st.z = (st.z - 1 + ZIKR.length) % ZIKR.length; st.n = 0; save(); draw(); };
    root.querySelector('#tasReset').onclick = () => { st.n = 0; st.total = 0; st.rounds = 0; save(); draw(); toast('اتصفّر'); };
  };
  draw();
}
