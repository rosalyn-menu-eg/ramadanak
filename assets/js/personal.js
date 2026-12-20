// أهدافي + دعواتي + التنبيهات — كله محفوظ على الجهاز. مفيش نص ديني مولّد ومفيش سيرفر.
import { esc, toast } from './ui.js';
import { icon } from './icons.js';

const PK = 'ramadanak.personal.v1';

function readState() {
  try {
    const d = JSON.parse(localStorage.getItem(PK) || 'null') || {};
    return { goals: d.goals || [], duas: d.duas || [], rem: d.rem || { on: {}, at: {}, shown: {} } };
  } catch { return { goals: [], duas: [], rem: { on: {}, at: {}, shown: {} } }; }
}
function saveState(st) { try { localStorage.setItem(PK, JSON.stringify(st)); } catch { /* ignore */ } }

const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

function ensureCSS() {
  if (document.getElementById('goalsCSS')) return;
  const l = document.createElement('link');
  l.id = 'goalsCSS'; l.rel = 'stylesheet'; l.href = 'assets/css/goals.css';
  document.head.appendChild(l);
}

function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

/* ---------- أهدافي في رمضان ---------- */

const GOAL_HINTS = ['أقرأ جزئين في الأسبوع', 'أصلي الفجر في وقتها', 'أقلل السوشيال ساعة كل يوم', 'أزور أهلي مرة كل أسبوع'];

export function renderGoals(root) {
  ensureCSS();

  function paint() {
    const st = readState();
    const done = st.goals.filter((g) => g.done).length;
    root.innerHTML = `
    <div class="wrap personal">
      <h1 class="ptitle">أهدافي في رمضان</h1>
      <p class="sub psub">اكتب اللي نفسك تحققه، وارجع علّم عليه. أهدافك محفوظة على جهازك بس.</p>
      <div class="card pad">
        <form id="goalForm" class="pform">
          <label for="goalInput" class="plabel">هدف جديد</label>
          <div class="prow">
            <input id="goalInput" type="text" maxlength="120" placeholder="مثال: ${esc(GOAL_HINTS[0])}" autocomplete="off">
            <button class="btn sm" type="submit">${icon('plus', 15)} ضيف</button>
          </div>
        </form>
        <div class="phints">${GOAL_HINTS.map((h) => `<button type="button" class="phint" data-hint="${esc(h)}">${esc(h)}</button>`).join('')}</div>
      </div>
      <div class="card pad" style="margin-top:14px">
        <div class="phead"><h2>أهدافك</h2><span class="sub">${ar(done)} من ${ar(st.goals.length)} خلصوا</span></div>
        ${st.goals.length ? `<div class="plist">${st.goals.map((g) => `<div class="pitem ${g.done ? 'on' : ''}">
            <button class="pcheck" data-toggle="${g.id}" aria-pressed="${g.done}" aria-label="علّم على الهدف">${g.done ? '✓' : ''}</button>
            <span class="ptext">${esc(g.text)}</span>
            <button class="pdel" data-del="${g.id}" aria-label="امسح الهدف">✕</button>
          </div>`).join('')}</div>`
        : `<div class="pempty"><p>لسه مفيش أهداف. ابدأ بهدف واحد صغير تقدر تكمله.</p></div>`}
        <p class="pnote">${icon('lock', 14)} الأرقام دي عن الأهداف اللي انت كتبتها — مش تقييم لعبادتك.</p>
      </div>
    </div>`;

    const form = root.querySelector('#goalForm');
    form.onsubmit = (e) => {
      e.preventDefault();
      const inp = root.querySelector('#goalInput');
      const v = inp.value.trim();
      if (!v) return;
      const s2 = readState(); s2.goals.unshift({ id: uid(), text: v, done: false }); saveState(s2);
      toast('اتضاف ✓'); paint();
    };
    root.querySelectorAll('[data-hint]').forEach((b) => { b.onclick = () => { root.querySelector('#goalInput').value = b.dataset.hint; root.querySelector('#goalInput').focus(); }; });
    root.querySelectorAll('[data-toggle]').forEach((b) => {
      b.onclick = () => { const s2 = readState(); const g = s2.goals.find((x) => x.id === b.dataset.toggle); if (g) g.done = !g.done; saveState(s2); paint(); };
    });
    root.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = () => { const s2 = readState(); s2.goals = s2.goals.filter((x) => x.id !== b.dataset.del); saveState(s2); paint(); };
    });
  }
  paint();
}

/* ---------- دعواتي ---------- */

const DUA_HINTS = ['لنفسي بالثبات', 'لأهلي بالصحة', 'للمتوفين بالرحمة', 'إن ربنا يبلغني رمضان'];

export function renderDuas(root) {
  ensureCSS();

  function paint() {
    const st = readState();
    root.innerHTML = `
    <div class="wrap personal">
      <h1 class="ptitle">دعواتي</h1>
      <p class="sub psub">قايمة خاصة بيك تكتب فيها دعواتك بكلماتك، وترجع تدعي بها في أي وقت. محفوظة على جهازك ومحدش بيشوفها.</p>
      <div class="card pad">
        <form id="duaForm" class="pform">
          <label for="duaInput" class="plabel">دعوة جديدة</label>
          <div class="prow">
            <input id="duaInput" type="text" maxlength="200" placeholder="مثال: ${esc(DUA_HINTS[0])}" autocomplete="off">
            <button class="btn sm" type="submit">${icon('plus', 15)} ضيف</button>
          </div>
        </form>
        <div class="phints">${DUA_HINTS.map((h) => `<button type="button" class="phint" data-hint="${esc(h)}">${esc(h)}</button>`).join('')}</div>
      </div>
      <div class="card pad" style="margin-top:14px">
        <div class="phead"><h2>دعواتك</h2><span class="sub">${ar(st.duas.length)} دعوة</span></div>
        ${st.duas.length ? `<div class="plist">${st.duas.map((g) => `<div class="pitem ${g.done ? 'on' : ''}">
            <button class="pcheck" data-toggle="${g.id}" aria-pressed="${g.done}" aria-label="اتفرجت عليها">${g.done ? '✓' : ''}</button>
            <span class="ptext">${esc(g.text)}</span>
            <button class="pdel" data-del="${g.id}" aria-label="امسح الدعوة">✕</button>
          </div>`).join('')}</div>`
        : `<div class="pempty"><p>لسه مفيش دعوات. اكتب أول دعوة لنفسك أو لأهلك.</p></div>`}
        <p class="pnote">${icon('lock', 14)} دي كلماتك انت — مش أدعية مأثورة. الأدعية الموثقة موجودة في <a href="#adhkar">الأذكار</a>.</p>
      </div>
    </div>`;

    root.querySelector('#duaForm').onsubmit = (e) => {
      e.preventDefault();
      const inp = root.querySelector('#duaInput');
      const v = inp.value.trim();
      if (!v) return;
      const s2 = readState(); s2.duas.unshift({ id: uid(), text: v, done: false }); saveState(s2);
      toast('اتحفظت 🤍'); paint();
    };
    root.querySelectorAll('[data-hint]').forEach((b) => { b.onclick = () => { root.querySelector('#duaInput').value = b.dataset.hint; root.querySelector('#duaInput').focus(); }; });
    root.querySelectorAll('[data-toggle]').forEach((b) => {
      b.onclick = () => { const s2 = readState(); const g = s2.duas.find((x) => x.id === b.dataset.toggle); if (g) g.done = !g.done; saveState(s2); paint(); };
    });
    root.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = () => { const s2 = readState(); s2.duas = s2.duas.filter((x) => x.id !== b.dataset.del); saveState(s2); paint(); };
    });
  }
  paint();
}

/* ---------- التنبيهات ---------- */

const REMS = [
  { id: 'quran', t: 'ورد القرآن', d: 'افتكر وردك', at: '20:00' },
  { id: 'morning', t: 'أذكار الصباح', d: 'بعد الفجر أو أول النهار', at: '07:00' },
  { id: 'evening', t: 'أذكار المساء', d: 'بعد العصر', at: '17:30' },
  { id: 'suhoor', t: 'السحور', d: 'قبل الفجر بساعة', at: '03:00' },
];

export function renderReminders(root) {
  ensureCSS();

  function paint() {
    const st = readState();
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    root.innerHTML = `
    <div class="wrap personal">
      <h1 class="ptitle">التنبيهات</h1>
      <p class="sub psub">اختار المواعيد اللي تحب نفتكرك فيها، وهنفتكرك وانت فاتح التطبيق.</p>

      <div class="card pad pnote-card">
        <p style="margin:0 0 6px;font-weight:600">${icon('bulb', 16)} الحقيقة بصراحة</p>
        <p class="sub" style="margin:0;font-size:.88em">التنبيهات دي <b>جوه التطبيق</b>، وبالnotification المحلية لو سمحت للمتصفح. يعني بتشتغل وانت فاتح التطبيق أو في تاب مفتوح. مفيش إشعار بيوصلك والتطبيق مقفول — ده محتاج سيرفر push، وإحنا مفيش عندنا سيرفر ولا حسابات، ومش هنوعدك بحاجة مش شغالة.</p>
      </div>

      <div class="card pad" style="margin-top:14px">
        ${REMS.map((r) => `<div class="premitem">
          <div class="premtext"><b>${esc(r.t)}</b><small class="sub">${esc(r.d)}</small></div>
          <input type="time" class="premtime" data-time="${r.id}" value="${esc((st.rem.at && st.rem.at[r.id]) || r.at)}" aria-label="وقت تنبيه ${esc(r.t)}">
          <button class="pswitch ${st.rem.on && st.rem.on[r.id] ? 'on' : ''}" data-on="${r.id}" role="switch" aria-checked="${!!(st.rem.on && st.rem.on[r.id])}" aria-label="تشغيل تنبيه ${esc(r.t)}"><span></span></button>
        </div>`).join('')}
        <div class="prow" style="margin-top:14px;gap:8px;flex-wrap:wrap">
          <button class="btn ghost sm" id="remTest">${icon('clock', 15)} جرّب تنبيه دلوقتي</button>
          ${perm === 'default' ? '<button class="btn ghost sm" id="remPerm">اسمح بالإشعارات</button>' : ''}
        </div>
        <p class="pnote">${perm === 'granted' ? 'الإشعارات مسموحة ✓' : perm === 'denied' ? 'الإشعارات مرفوضة من إعدادات المتصفح — التنبيه هيظهر جوه التطبيق بس.' : 'لسه مسمحتش بالإشعارات — التنبيه هيظهر جوه التطبيق.'}</p>
      </div>
    </div>`;

    root.querySelectorAll('[data-time]').forEach((inp) => {
      inp.onchange = () => {
        const s2 = readState(); s2.rem.at = s2.rem.at || {};
        s2.rem.at[inp.dataset.time] = inp.value; saveState(s2); toast('اتحفظ الوقت');
      };
    });
    root.querySelectorAll('[data-on]').forEach((b) => {
      b.onclick = () => {
        const s2 = readState(); s2.rem.on = s2.rem.on || {};
        const id = b.dataset.on;
        s2.rem.on[id] = !s2.rem.on[id];
        saveState(s2);
        b.classList.toggle('on', !!s2.rem.on[id]);
        b.setAttribute('aria-checked', String(!!s2.rem.on[id]));
        toast(s2.rem.on[id] ? 'التنبيه اتفعّل' : 'التنبيه اتقفل');
      };
    });
    const t = root.querySelector('#remTest');
    if (t) t.onclick = () => { fire('جرّب: ده شكل التنبيه', 'ده تنبيه تجريبي من رمضانك.'); };
    const pr = root.querySelector('#remPerm');
    if (pr) pr.onclick = async () => {
      try { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'تم السماح ✓' : 'ما سمحتش'); paint(); }
      catch { toast('المتصفح مش بيدعم الطلب ده'); }
    };
  }
  paint();
}

function fire(title, body) {
  toast(title);
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      // eslint-disable-next-line no-new
      new Notification(title, { body, icon: 'assets/icons/icon-192.png', tag: 'ramadanak' });
    }
  } catch { /* ignore */ }
}

// بينده من التطبيق كل دقيقة: لو الوقت جيه والتنبيه مفعّل ولسه مظهرش النهارده
export function checkReminders() {
  const st = readState();
  const on = st.rem.on || {};
  const at = st.rem.at || {};
  const shown = st.rem.shown || {};
  const now = new Date();
  const key = now.toISOString().slice(0, 10);
  const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  let changed = false;
  REMS.forEach((r) => {
    if (!on[r.id]) return;
    const want = at[r.id] || r.at;
    if (hhmm !== want) return;
    if (shown[r.id] === key) return;
    fire('رمضانك — ' + r.t, r.d);
    shown[r.id] = key; changed = true;
  });
  if (changed) { st.rem.shown = shown; saveState(st); }
}
