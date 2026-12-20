// رسايل الصلح — معاينة/تعديل/نسخ/مشاركة يدوية. مفيش جهات اتصال ومفيش إرسال تلقائي.
import { esc, toast } from './ui.js';
import { icon } from './icons.js';

const RK = 'ramadanak.reconcile.v1';

function readEdits() {
  try { return JSON.parse(localStorage.getItem(RK) || '{}') || {}; }
  catch { return {}; }
}
function saveEdits(e) { try { localStorage.setItem(RK, JSON.stringify(e)); } catch { /* ignore */ } }

function legacyCopy(t) {
  return new Promise((res, rej) => {
    const ta = document.createElement('textarea');
    ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (ok) res(); else rej(new Error('copy'));
  });
}
function copyText(t) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(t).catch(() => legacyCopy(t));
  }
  return legacyCopy(t);
}

async function shareText(t) {
  if (navigator.share) {
    try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await copyText(t); toast('اتنقلت — الصقها في أي تطبيق تحبه'); }
  catch { toast('معرفتش أنقل، جرّب تحدّد النص بإيدك'); }
}

let DATA = null;
async function loadData() {
  if (DATA) return DATA;
  const r = await fetch('assets/data/reconciliation-messages.json');
  DATA = await r.json();
  return DATA;
}

export async function mountReconcile(host) {
  if (!host) return;
  let d;
  try { d = await loadData(); }
  catch { host.innerHTML = '<div class="card pad"><p class="sub" style="margin:0">رسايل الصلح محتاجة اتصال بالإنترنت أول مرة.</p></div>'; return; }

  let cat = (readEdits().__last && d.categories.some((c) => c.id === readEdits().__last)) ? readEdits().__last : d.categories[0].id;
  let editing = null;

  function paint() {
    const edits = readEdits();
    const list = d.messages.filter((m) => m.cat === cat);
    host.innerHTML = `
      <div class="card pad rec">
        <p class="eyebrow">رسايل الصلح</p>
        <h2 style="font-size:1.05rem;margin:4px 0 6px">رسالة جاهزة، تعدّلها وتبعتها بنفسك</h2>
        <p class="sub" style="margin:0 0 12px;font-size:.86em">إحنا مش بنبعت حاجة، ومش بنطلب منك جهات اتصال. تختار رسالة، تعدّلها بكلماتك، وتنسخها أو تشاركها من موبايلك بنفسك.</p>
        <div class="recchips">
          ${d.categories.map((c) => `<button type="button" class="recchip" data-cat="${c.id}" aria-pressed="${c.id === cat}">${esc(c.t)}</button>`).join('')}
        </div>
        <div class="reclist">
          ${list.map((m) => {
            const txt = (edits[m.id] && edits[m.id].text) || m.text;
            const isEdit = editing === m.id;
            return `<article class="recmsg" data-id="${m.id}">
              <p class="recname">${esc(m.t)}${edits[m.id] && edits[m.id].text ? ' · معدّلة' : ''}</p>
              ${isEdit
                ? `<textarea class="recinput" data-input="${m.id}" rows="4">${esc(txt)}</textarea>
                   <div class="recrow"><button class="btn sm" data-save="${m.id}">حفظ التعديل</button>
                   <button class="btn ghost sm" data-reset="${m.id}">إرجاع النص الأصلي</button>
                   <button class="btn ghost sm" data-cancel="${m.id}">إلغاء</button></div>`
                : `<p class="rectext">${esc(txt)}</p>
                   <div class="recrow">
                     <button class="btn sm" data-copy="${m.id}">${icon('check', 15)} نسخ</button>
                     <button class="btn ghost sm" data-edit="${m.id}">تعديل</button>
                     <button class="btn ghost sm" data-share="${m.id}">${icon('arrowR', 15)} مشاركة</button>
                   </div>`}
            </article>`;
          }).join('')}
        </div>
        <p class="sub" style="margin:12px 0 0;font-size:.76em">${icon('lock', 14)} الرسايل دي من كلماتنا — مفيش فيها آية ولا حديث. لو عايز تبعتها لحد، انت اللي تختار مين ومن أي تطبيق.</p>
      </div>`;

    host.querySelectorAll('[data-cat]').forEach((b) => {
      b.onclick = () => { cat = b.dataset.cat; editing = null; const e = readEdits(); e.__last = cat; saveEdits(e); paint(); };
    });
    const current = (id) => {
      const e = readEdits();
      return (e[id] && e[id].text) || (d.messages.find((m) => m.id === id) || {}).text || '';
    };
    host.querySelectorAll('[data-copy]').forEach((b) => {
      b.onclick = async () => { try { await copyText(current(b.dataset.copy)); toast('اتنقلت ✓'); } catch { toast('معرفتش أنقل، جرّب تحدّد النص بإيدك'); } };
    });
    host.querySelectorAll('[data-share]').forEach((b) => { b.onclick = () => shareText(current(b.dataset.share)); });
    host.querySelectorAll('[data-edit]').forEach((b) => { b.onclick = () => { editing = b.dataset.edit; paint(); const ta = host.querySelector(`[data-input="${editing}"]`); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } }; });
    host.querySelectorAll('[data-cancel]').forEach((b) => { b.onclick = () => { editing = null; paint(); }; });
    host.querySelectorAll('[data-save]').forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.save;
        const ta = host.querySelector(`[data-input="${id}"]`);
        const v = (ta ? ta.value : '').trim();
        const e = readEdits();
        if (!v) { toast('النص فاضي'); return; }
        e[id] = { text: v }; saveEdits(e); editing = null; toast('اتحفظت على جهازك'); paint();
      };
    });
    host.querySelectorAll('[data-reset]').forEach((b) => {
      b.onclick = () => { const e = readEdits(); delete e[b.dataset.reset]; saveEdits(e); editing = null; paint(); };
    });
  }

  paint();
}
