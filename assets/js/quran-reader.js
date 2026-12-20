// قارئ المصحف — النص العثماني من Tanzil (CC BY 3.0)، من غير أي تعديل.
import * as S from './store.js';
import { icon } from './icons.js';
import { esc, toast } from './ui.js';

let DATA = null;
let loading = null;

async function loadQuran() {
  if (DATA) return DATA;
  if (!loading) {
    loading = fetch('assets/data/quran.json').then((r) => {
      if (!r.ok) throw new Error('quran.json ' + r.status);
      return r.json();
    }).then((d) => { DATA = d; return d; });
  }
  return loading;
}

function bySurah(n) {
  return DATA.verses.filter((v) => v[0] === n);
}

const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

function ensureCSS() {
  if (document.getElementById('readerCSS')) return;
  const l = document.createElement('link');
  l.id = 'readerCSS';
  l.rel = 'stylesheet';
  l.href = 'assets/css/reader.css';
  document.head.appendChild(l);
}

export async function mountReader(root, repaint) {
  ensureCSS();
  const s = S.get();
  if (!s.quran.marks) s.quran.marks = [];
  if (!s.quran.font) s.quran.font = 26;

  root.innerHTML = `<div class="card pad" style="text-align:center"><div class="spin"></div><p class="sub">بنحمّل المصحف…</p></div>`;
  try {
    await loadQuran();
  } catch (e) {
    root.innerHTML = `<div class="card pad"><p style="margin:0 0 8px;font-weight:600">المصحف مش متاح دلوقتي</p>
      <p class="sub" style="margin:0;font-size:.9em">الملف محتاج تحميل أول مرة وانت متصل بالإنترنت. جرّب تاني بعد ما تتأكد من الاتصال.</p></div>`;
    return;
  }
  paintIndex(root, repaint);
}

function paintIndex(root, repaint) {
  const s = S.get();
  const last = s.quran.lastPos;
  root.innerHTML = `
    <div class="card pad" style="margin-bottom:14px">
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
        <div style="flex:1;min-width:180px">
          <p class="eyebrow">المصحف الشريف</p>
          <p class="sub" style="margin:4px 0 0;font-size:.86em">النص العثماني من <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil.net</a> — رخصة CC BY 3.0، من غير تعديل.</p>
        </div>
        ${last ? `<button class="btn sm" id="qResume">${icon('book', 16)} كمّل من ${DATA.surahs[last.s - 1].name} ${ar(last.a)}</button>` : ''}
      </div>
    </div>
    <div class="field" style="margin-bottom:12px">
      <label class="sr-only" for="qSearch">دوّر على سورة</label>
      <input id="qSearch" type="text" placeholder="دوّر على سورة بالاسم…" autocomplete="off">
    </div>
    <div id="qSurahs" class="surahs">
      ${DATA.surahs.map((x) => `<button class="sura" data-s="${x.n}">
        <span class="num">${ar(x.n)}</span>
        <span class="nm">${x.name}</span>
        <span class="meta">${x.type} · ${ar(x.ayahs)} آية</span>
      </button>`).join('')}
    </div>
    <p class="sub" style="margin-top:14px;font-size:.82em">${icon('lock', 14)} النص محفوظ على جهازك بعد أول تحميل، ويشتغل من غير إنترنت.</p>`;

  if (last) root.querySelector('#qResume').onclick = () => paintSurah(root, last.s, repaint);
  const search = root.querySelector('#qSearch');
  search.oninput = () => {
    const q = search.value.trim();
    root.querySelectorAll('.sura').forEach((b) => {
      const name = b.querySelector('.nm').textContent;
      b.hidden = q && !name.includes(q) && !b.querySelector('.meta').textContent.includes(q);
    });
  };
  root.querySelectorAll('.sura').forEach((b) => (b.onclick = () => paintSurah(root, Number(b.dataset.s), repaint)));
}

function paintSurah(root, n, repaint) {
  const s = S.get();
  const surah = DATA.surahs[n - 1];
  const verses = bySurah(n);
  const marks = new Set((s.quran.marks || []).filter((m) => m.s === n).map((m) => m.a));
  const fs = s.quran.font || 26;

  root.innerHTML = `
    <div class="reader-head">
      <button class="btn icon" id="qBack" aria-label="رجوع لفهرس السور">${icon('chev', 18)}</button>
      <div style="flex:1">
        <h2 style="font-size:1.15rem;margin:0">سورة ${surah.name}</h2>
        <p class="sub" style="margin:2px 0 0;font-size:.8em">${surah.type} · ${ar(surah.ayahs)} آية</p>
      </div>
      <div class="reader-tools">
        <button class="btn icon" id="fsDown" aria-label="صغّر الخط">أ−</button>
        <button class="btn icon" id="fsUp" aria-label="كبّر الخط">أ+</button>
        <button class="btn icon" id="bkmk" aria-label="علّم آخر موضع">${icon('star', 18)}</button>
      </div>
    </div>
    ${n !== 1 && n !== 9 ? '<p class="bism">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>' : ''}
    <div class="verses" id="verses" style="font-size:${fs}px;line-height:2.15">
      ${verses.map((v) => `<p class="ayah ${marks.has(v[1]) ? 'marked' : ''}" data-a="${v[1]}">
        <span class="txt">${v[2]}</span>
        <span class="num" aria-label="آية ${v[1]}">${ar(v[1])}</span>
      </p>`).join('')}
    </div>
    <div class="reader-foot">
      <button class="btn ghost sm" id="qPrev" ${n === 1 ? 'disabled' : ''}>${icon('chev', 16)} السورة اللي قبلها</button>
      <button class="btn ghost sm" id="qNext" ${n === 114 ? 'disabled' : ''}>اللي بعدها ${icon('chevL', 16)}</button>
    </div>`;

  const st = S.get();
  st.quran.lastPos = { s: n, a: 1 };
  S.save();

  root.querySelector('#qBack').onclick = () => paintIndex(root, repaint);
  root.querySelector('#qPrev').onclick = () => paintSurah(root, n - 1, repaint);
  root.querySelector('#qNext').onclick = () => paintSurah(root, n + 1, repaint);
  root.querySelector('#fsUp').onclick = () => { st.quran.font = Math.min(42, (st.quran.font || 26) + 2); S.save(); paintSurah(root, n, repaint); };
  root.querySelector('#fsDown').onclick = () => { st.quran.font = Math.max(18, (st.quran.font || 26) - 2); S.save(); paintSurah(root, n, repaint); };
  root.querySelector('#bkmk').onclick = () => {
    const v = root.querySelector('.ayah');
    const a = Number(v?.dataset.a || 1);
    st.quran.marks = (st.quran.marks || []).filter((m) => !(m.s === n && m.a === a));
    st.quran.marks.push({ s: n, a, at: S.dateKey() });
    S.save();
    toast('اتعلّم آخر موضع');
  };
  // حفظ آخر آية اتقرت لما المستخدم يوقف
  let lastSeen = 1;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) lastSeen = Number(e.target.dataset.a); });
    st.quran.lastPos = { s: n, a: lastSeen };
    S.save();
  }, { threshold: 0.6 });
  root.querySelectorAll('.ayah').forEach((el) => io.observe(el));
  window.scrollTo({ top: 0 });
}

export function marksList() {
  const s = S.get();
  return (s.quran.marks || []).slice().reverse();
}
