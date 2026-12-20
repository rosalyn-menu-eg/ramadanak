// صفحات المصحف — صور مصحف المدينة (KFGQPC V4) ٦٠٤ صفحة، تحميل عند الطلب.
import * as S from './store.js';
import { icon } from './icons.js';
import { esc, toast } from './ui.js';

const PK = 'ramadanak.pages.v1';
const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

function ensureCSS() {
  if (document.getElementById('pagesCSS')) return;
  const l = document.createElement('link');
  l.id = 'pagesCSS';
  l.rel = 'stylesheet';
  l.href = 'assets/css/pages.css';
  document.head.appendChild(l);
}

let META = null;
let current = 0;
const loaded = new Set(); // الصفحات اللي اتحمّلت في الجلسة دي

async function loadMeta() {
  if (META) return META;
  const r = await fetch('assets/data/pages.json');
  if (!r.ok) throw new Error('pages.json ' + r.status);
  META = await r.json();
  return META;
}

function savedPage() {
  try { const v = JSON.parse(localStorage.getItem(PK) || 'null'); return v && v.p ? v.p : 1; } catch { return 1; }
}
function savePage(p) { try { localStorage.setItem(PK, JSON.stringify({ p })); } catch { /* ignore */ } }

function urlFor(p, fb) {
  const t = fb ? META.fallback : META.cdn;
  return t.replace('{p}', String(p));
}

export async function renderPages(root, repaint) {
  ensureCSS();
  let meta;
  try { meta = await loadMeta(); } catch (e) {
    root.innerHTML = `<div class="wrap" style="padding-top:20px;max-width:760px">
      <div class="card pad"><p style="margin:0 0 6px;font-weight:600">صفحات المصحف مش متاحة دلوقتي</p>
      <p class="sub" style="margin:0">محتاجة اتصال بالإنترنت أول مرة. النص الكامل موجود في <a href="#mushaf">المصحف</a> وشغال أوفلاين.</p></div></div>`;
    return;
  }
  if (!current || current < 1) current = savedPage();

  const total = meta.total;
  const clamp = (n) => Math.max(1, Math.min(total, n));

  const draw = () => {
    const p = current;
    const surah = meta.surahs.filter((s) => s.from <= p && p <= s.to);
    root.innerHTML = `
    <div class="wrap pagewrap">
      <div class="pagehead">
        <button class="btn icon" id="pgPrev" aria-label="الصفحة السابقة" ${p === 1 ? 'disabled' : ''}>${icon('chev', 18)}</button>
        <div style="flex:1;text-align:center">
          <b style="font-size:1rem">صفحة ${ar(p)} من ${ar(total)}</b>
          <p class="sub" style="margin:2px 0 0;font-size:.78em">${surah.length ? esc(surah.map((s) => s.name).join(' · ')) : '&nbsp;'}</p>
        </div>
        <button class="btn icon" id="pgNext" aria-label="الصفحة اللي بعدها" ${p === total ? 'disabled' : ''}>${icon('chevL', 18)}</button>
      </div>

      <div class="pageimg" id="pageBox">
        <img id="pgImg" src="${urlFor(p)}" alt="صفحة ${p} من مصحف المدينة" width="1080" height="2160" decoding="async" fetchpriority="high">
      </div>

      <div class="pagebar">
        <div class="pagejump">
          <label class="sr-only" for="pgNum">انتقل لصفحة</label>
          <input id="pgNum" type="number" min="1" max="${total}" inputmode="numeric" placeholder="صفحة">
          <button class="btn sm" id="pgGo">انتقل</button>
        </div>
        <div class="pagejump">
          <label class="sr-only" for="pgSura">انتقل لسورة</label>
          <select id="pgSura">
            <option value="">اختار سورة…</option>
            ${meta.surahs.map((s) => `<option value="${s.from}" ${s.from <= p && p <= s.to ? 'selected' : ''}>${ar(s.n)} · ${esc(s.name)}</option>`).join('')}
          </select>
        </div>
        <a class="btn ghost sm" href="#mushaf">${icon('book', 16)} الوضع النصي والبحث</a>
      </div>

      <p class="sub" style="margin:14px 0 0;font-size:.76em">صور مصحف المدينة (KFGQPC V4، ١٥ سطر) من <a href="${esc(meta.source_url)}" target="_blank" rel="noopener">مصدر الصفحات</a>. التحميل عند الطلب — مفيش ٦٠٤ صورة بتتحمّل مرة واحدة.</p>
    </div>`;

    const img = root.querySelector('#pgImg');
    img.onerror = () => {
      if (img.dataset.fb) { img.alt = 'الصفحة مش متاحة'; return; }
      img.dataset.fb = '1';
      img.src = urlFor(p, true);
    };
    img.onload = () => { loaded.add(p); };

    // تحميل مسبق للصفحة اللي بعدها (كاش المتصفح)
    if (p < total) { const pre = new Image(); pre.src = urlFor(p + 1); }

    root.querySelector('#pgPrev').onclick = () => { current = clamp(p - 1); savePage(current); draw(); };
    root.querySelector('#pgNext').onclick = () => { current = clamp(p + 1); savePage(current); draw(); };
    root.querySelector('#pgGo').onclick = () => {
      const v = Number(root.querySelector('#pgNum').value);
      if (!v || v < 1 || v > total) { toast('رقم صفحة من ١ لـ ' + ar(total)); return; }
      current = clamp(v); savePage(current); draw();
    };
    root.querySelector('#pgNum').onkeydown = (e) => { if (e.key === 'Enter') root.querySelector('#pgGo').click(); };
    root.querySelector('#pgSura').onchange = (e) => {
      const v = Number(e.target.value);
      if (!v) return;
      current = clamp(v); savePage(current); draw();
    };
    window.scrollTo({ top: 0 });
  };

  draw();
}
