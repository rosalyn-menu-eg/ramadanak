// شاشات: القرآن، العادات، بنك الخير، التأمل، رسالة لنفسك، رحلتي.
import * as S from './store.js';
import { icon, treeSVG, crescentOrb } from './icons.js';
import { HABITS_DEFAULT, KINDNESS, KINDNESS_CATS, JOURNAL_Q, MOODS } from './data.js';
import { esc, toast, openSheet, closeSheet } from './ui.js';
import { mountReader } from './quran-reader.js';

function ensureCardCSS() {
  if (document.getElementById('cardsCSS')) return;
  const l = document.createElement('link');
  l.id = 'cardsCSS';
  l.rel = 'stylesheet';
  l.href = 'assets/css/cards.css';
  document.head.appendChild(l);
}

function ensureReaderCSS() {
  if (document.getElementById('readerCSS')) return;
  const l = document.createElement('link');
  l.id = 'readerCSS';
  l.rel = 'stylesheet';
  l.href = 'assets/css/reader.css';
  document.head.appendChild(l);
}

const dayBtn = (k, label, on, has) => `<button data-day="${k}" aria-current="${on}" class="${has ? 'has' : ''}">${label}</button>`;

/* ---------------- القرآن ---------------- */

export function renderQuran(root, repaint) {
  ensureReaderCSS();
  ensureCardCSS();
  const k = S.dateKey();
  const s = S.get();
  const mode = s.flags.mushafMode || 'plan';
  if (mode === 'read') {
    root.innerHTML = `<div class="wrap" style="padding-top:20px">
      <div class="seg" style="margin-bottom:14px">
        <button data-mode="plan" aria-pressed="false">خطتي</button>
        <button data-mode="read" aria-pressed="true">المصحف</button>
      </div>
      <div id="readerHost"></div></div>`;
    root.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { s.flags.mushafMode = b.dataset.mode; S.save(); repaint(); }));
    mountReader(root.querySelector('#readerHost'), repaint);
    return;
  }
  const q = S.quranTodayRange(k);
  const read = s.quran.read[k] || 0;
  const total = S.quranTotalRead();
  const pct = Math.min(100, Math.round((total / q.target) * 100));

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px">
    <h1 style="font-size:1.5rem;margin-bottom:10px">المصحف</h1>
    <div class="seg" style="margin-bottom:14px">
      <button data-mode="plan" aria-pressed="true">خطتي</button>
      <button data-mode="read" aria-pressed="false">المصحف</button>
    </div>
    <div class="card quran-hero">
      <div class="txt">
        <p class="eyebrow">ورد النهارده</p>
        <h2 style="font-size:1.5rem;margin:2px 0 6px">صفحة ${q.from} إلى ${q.to}</h2>
        <p class="sub" style="margin:0">الجزء ${q.juz} · ${q.daily} صفحة في اليوم · ${S.daysToRamadan(k) > 0 ? `فاضل ${S.daysToRamadan(k)} يوم على رمضان` : `فاضل ${S.daysLeft(k)} يوم في رمضان`}</p>
        <div class="pagerow">
          <div class="stepper">
            <button id="qMinus" aria-label="قلل">−</button>
            <span class="n" id="qRead">${read}</span>
            <button id="qPlus" aria-label="زيد">+</button>
          </div>
          <button class="btn sm" id="qDone">${icon('check', 16)} خلصت وردي</button>
        </div>
      </div>
    </div>

    <a class="qpp" href="#pages" aria-label="افتح المصحف">
      <img src="assets/img/mushaf-closed.webp" alt="مصحف مقفول على حامل خشبي" width="820" height="820" loading="lazy">
      <span class="qppfade"></span>
      <span class="qppcta">افتح المصحف</span>
    </a>

    <div class="card pad" style="margin-top:16px">
      <p class="eyebrow">تقدّمك</p>
      <div class="bar" style="margin:10px 0 6px" aria-hidden="true"><i style="width:${pct}%"></i></div>
      <p class="sub" style="margin:0"><span dir="ltr">${pct}%</span> · ${total} من ${q.target} صفحة</p>
      <p class="sub" style="margin:8px 0 0;font-size:.84em">${icon('book', 15)} الورد بيدلك على الصفحات والأجزاء، وانت بتقرا من مصحفك. التطبيق مش بيعرض نص قرآني.</p>
    </div>

    <a class="card pad" href="#pages" style="display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit;margin-top:16px">
      <span style="width:44px;height:44px;border-radius:12px;background:rgba(16,60,48,.08);display:grid;place-items:center;flex:0 0 auto">${icon('quran', 22)}</span>
      <span style="flex:1"><b style="display:block;font-size:1.02rem">صفحات المصحف</b><small class="sub" style="font-size:.84em">٦٠٤ صفحة من مصحف المدينة زي المطبوع</small></span>
      ${icon('chevL', 18)}
    </a>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin:4px 0 6px">المصحف الكامل جوه التطبيق</h2>
      <p class="sub" style="margin:0 0 10px;font-size:.9em">النص العثماني كامل من Tanzil (CC BY 3.0)، ١١٤ سورة، مع حفظ آخر موضع وتكبير الخط.</p>
      <button class="btn sm" id="goRead">${icon('book', 16)} افتح المصحف</button>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:10px">هدفك</h2>
      <div class="pick" id="qGoal">
        ${[['khatma', 'ختمة واحدة في رمضان'], ['khatma2', 'ختمتين'], ['custom', 'عدد صفحات ثابت'], ['routine', 'روتين هادي من غير هدف ختم']]
          .map(([v, t]) => `<button type="button" data-g="${v}" aria-pressed="${s.quran.goal === v}">${t}</button>`).join('')}
      </div>
      <div class="field" id="qCustomWrap" style="margin-top:12px" ${s.quran.goal === 'custom' ? '' : 'hidden'}>
        <label for="qCustom">صفحات في اليوم</label>
        <input id="qCustom" type="number" min="1" max="60" value="${s.quran.custom}">
      </div>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:10px">أيام رمضان</h2>
      <div class="days">${Array.from({ length: 30 }, (_, i) => {
        const dk = S.addDays(s.ramadan.start, i);
        const isToday = dk === k;
        return dayBtn(dk, String(i + 1), isToday, (s.quran.read[dk] || 0) > 0);
      }).join('')}</div>
      <p class="sub" style="margin:10px 0 0;font-size:.84em">لو فاتك يوم، مش مشكلة — اضغط على اليوم وزوّد اللي قدرت عليه. مفيش عقاب على التأخير.</p>
    </div>

    <div class="card pad" style="margin-top:16px">
      <p class="eyebrow">التلاوة والتفسير</p>
      <h2 style="font-size:1.05rem;margin:4px 0 6px">التلاوة جوه التطبيق</h2>
      <p class="sub" style="margin:0 0 10px;font-size:.9em">أربع تلاوات كاملة في وضع القراءة: مشاري العفاسي، عبد الباسط عبد الصمد، محمود الحصري، أبو بكر الشاطري. أما التفسير فمش مضمّن — محتاج مصدر متحقق ومراجعة، ومش بنكتبه من عندنا.</p>
      <button class="btn sm" id="goAudio">${icon('quran', 16)} افتح التلاوة</button>
    </div>
  </div>`;

  root.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { S.get().flags.mushafMode = b.dataset.mode; S.save(); repaint(); }));
  root.querySelector('#qPlus').onclick = () => { S.setQuranRead(k, (S.get().quran.read[k] || 0) + 1); repaint(); };
  root.querySelector('#qMinus').onclick = () => { S.setQuranRead(k, Math.max(0, (S.get().quran.read[k] || 0) - 1)); repaint(); };
  root.querySelector('#qDone').onclick = () => { S.setQuranRead(k, q.daily); toast('تسجّل الورد. جزاك الله خير 🌿'); repaint(); };
  root.querySelectorAll('#qGoal button').forEach((b) => (b.onclick = () => {
    S.get().quran.goal = b.dataset.g; S.save();
    root.querySelectorAll('#qGoal button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    root.querySelector('#qCustomWrap').hidden = b.dataset.g !== 'custom';
    repaint();
  }));
  const cu = root.querySelector('#qCustom');
  if (cu) cu.onchange = () => { S.get().quran.custom = Math.max(1, Number(cu.value) || 4); S.save(); repaint(); };
  const gr = root.querySelector('#goRead');
  if (gr) gr.onclick = () => { S.get().flags.mushafMode = 'read'; S.save(); repaint(); };
  const ga = root.querySelector('#goAudio');
  if (ga) ga.onclick = () => { S.get().flags.mushafMode = 'read'; S.save(); repaint(); };
  root.querySelectorAll('[data-day]').forEach((b) => (b.onclick = () => {
    const dk = b.dataset.day;
    openSheet(`<h2>${S.gregorianLabel(dk)}</h2><p class="sub">${S.hijriLabel(dk)}</p>
      <div class="field"><label for="dayPages">صفحات قرأتها</label><input id="dayPages" type="number" min="0" max="60" value="${S.get().quran.read[dk] || 0}"></div>
      <button class="btn" id="daySave" style="width:100%">حفظ</button>`);
    const pnl = document.querySelector('.sheet .pnl');
    pnl.querySelector('#daySave').onclick = () => {
      S.setQuranRead(dk, pnl.querySelector('#dayPages').value);
      closeSheet(); repaint();
    };
  }));
}

/* ---------------- العادات ---------------- */

export function renderHabits(root, repaint) {
  const k = S.dateKey();
  const s = S.get();
  const done = s.habitLogs[k] || [];
  const week = S.habitWeek(k);
  const habits = (s.habits || []).filter((h) => h.on !== false);

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px">
    <h1 style="font-size:1.5rem">عاداتك</h1>
    <p class="sub">علامة على اللي عملته النهارده. مفيش سلاسل بتتكسر ومفيش رسائل لوم.</p>

    <div class="habits" style="margin-top:16px" id="habList">
      ${habits.map((h) => `<button class="habit" data-h="${h.id}" aria-pressed="${done.includes(h.id)}">
        <span class="box">${icon('check', 15)}</span><span>${esc(h.t)}</span></button>`).join('')}
    </div>

    <div class="card pad" style="margin-top:18px">
      <h2 style="font-size:1.05rem;margin-bottom:6px">آخر ٧ أيام</h2>
      <div class="week">
        ${week.map((dk) => {
          const c = (s.habitLogs[dk] || []).length;
          const h = Math.min(1, c / Math.max(3, habits.length));
          return `<div>${['حد', 'اتن', 'تلا', 'ارب', 'خمي', 'جم', 'سب'][new Date(dk).getDay()]}<i class="${c ? 'on' : ''}" style="opacity:${c ? 0.35 + h * 0.65 : 1}"></i></div>`;
        }).join('')}
      </div>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:8px">عاداتك</h2>
      <div class="optgrid" id="habPick" style="grid-template-columns:1fr 1fr">
        ${HABITS_DEFAULT.map((h) => {
          const has = (s.habits || []).find((x) => x.id === h.id);
          return `<button type="button" class="opt" data-t="${h.id}" aria-pressed="${!!has && has.on !== false}"><span class="ic">${icon(h.icon, 18)}</span><span>${h.t}</span></button>`;
        }).join('')}
      </div>
      <button class="btn ghost sm" id="addHabit" style="margin-top:10px">${icon('plus', 16)} عادة من عندك</button>
    </div>
  </div>`;

  root.querySelectorAll('[data-h]').forEach((b) => (b.onclick = () => { S.toggleHabit(k, b.dataset.h); repaint(); }));
  root.querySelectorAll('#habPick [data-t]').forEach((b) => (b.onclick = () => {
    const st = S.get();
    const id = b.dataset.t;
    let h = st.habits.find((x) => x.id === id);
    if (!h) { const d = HABITS_DEFAULT.find((x) => x.id === id); h = { ...d, on: true }; st.habits.push(h); }
    else h.on = h.on === false;
    S.save(); repaint();
  }));
  root.querySelector('#addHabit').onclick = () => {
    openSheet(`<h2>عادة جديدة</h2>
      <div class="field"><label for="nhName">اسمها</label><input id="nhName" type="text" maxlength="40" placeholder="مثلاً: قريت ١٠ صفحات"></div>
      <button class="btn" id="nhSave" style="width:100%">ضيفها</button>`);
    const pnl = document.querySelector('.sheet .pnl');
    pnl.querySelector('#nhSave').onclick = () => {
      const n = pnl.querySelector('#nhName').value.trim();
      if (!n) return;
      const st = S.get();
      st.habits.push({ id: 'c' + Date.now().toString(36), t: n, icon: 'star', on: true });
      S.save(); closeSheet(); repaint();
    };
  };
}

/* ---------------- بنك الخير ---------------- */

export function renderKindness(root, repaint) {
  const k = S.dateKey();
  const s = S.get();
  const today = S.kindnessOfDay(k);
  const rec = s.kindness[k] || {};
  const log = Object.entries(s.kindness || {}).filter(([, v]) => v.done).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 8);

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px">
    <h1 style="font-size:1.5rem">بنك الخير</h1>
    <p class="sub">حاجة واحدة كل يوم. بسيطة، وحقيقية، ومش محتاجة فلوس.</p>

    <div class="card kindcard" style="margin-top:16px">
      <img class="ph" src="assets/img/kindness.webp" alt="متطوع يقدم صندوق طعام" width="800" height="600" loading="lazy">
      <div class="body">
        <p class="eyebrow">عمل النهارده · ${esc(KINDNESS_CATS[today.cat])}</p>
        <h2 style="font-size:1.15rem;margin:6px 0 12px">${esc(today.t)}</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn ${rec.done ? 'ghost' : ''}" id="kDone">${icon('check', 18)} ${rec.done ? 'اتعمل ✔' : 'عملته'}</button>
          <button class="btn ghost" id="kOther">اقتراح تاني</button>
        </div>
        <div class="field" style="margin-top:14px">
          <label for="kNote">ملاحظة خاصة (اختياري)</label>
          <input id="kNote" type="text" maxlength="120" value="${esc(rec.note || '')}" placeholder="حاجة تحب تفتكرها">
        </div>
      </div>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:10px">أفكار تانية</h2>
      <div class="pick" id="kCats">${Object.entries(KINDNESS_CATS).map(([v, t], i) => `<button type="button" data-c="${v}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
      <div id="kList" style="margin-top:12px"></div>
    </div>

    ${log.length ? `<div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:8px">اللي عملته</h2>
      ${log.map(([dk, v]) => `<p class="sub" style="margin:0 0 6px;font-size:.9em">${icon('check', 14)} ${esc(S.gregorianLabel(dk))} — ${esc((KINDNESS.find((x) => x.id === v.id) || {}).t || '')}</p>`).join('')}
    </div>` : ''}
    <p class="sub" style="margin-top:14px;font-size:.83em">${icon('lock', 14)} سجل الخير والتأملات بتاعتك خاصة على جهازك، ومش بتظهر لحد.</p>
  </div>`;

  const paintList = (cat) => {
    const list = KINDNESS.filter((x) => x.cat === cat);
    root.querySelector('#kList').innerHTML = list.map((x) => `<p class="sub" style="margin:0 0 8px;font-size:.92em;color:var(--ink)">${icon('heart', 14)} ${esc(x.t)}</p>`).join('');
  };
  paintList('free');
  root.querySelectorAll('#kCats button').forEach((b) => (b.onclick = () => {
    root.querySelectorAll('#kCats button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    paintList(b.dataset.c);
  }));
  root.querySelector('#kDone').onclick = () => {
    S.setKindness(k, today.id, !rec.done, root.querySelector('#kNote').value);
    toast(rec.done ? 'شيلنا العلامة' : 'ربنا يقبل منك 🤍');
    repaint();
  };
  root.querySelector('#kNote').onchange = () => S.setKindness(k, today.id, !!S.get().kindness[k]?.done, root.querySelector('#kNote').value);
  root.querySelector('#kOther').onclick = () => {
    const pool = KINDNESS.filter((x) => x.id !== today.id);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openSheet(`<h2>اقتراح تاني</h2><p style="font-size:1.05em">${esc(pick.t)}</p>
      <button class="btn" id="kPick" style="width:100%;margin-top:10px">خلاص، دي بتاعت النهارده</button>`);
    document.querySelector('.sheet .pnl #kPick').onclick = () => {
      S.get().kindness[k] = { id: pick.id, done: false, note: '' };
      S.save(); closeSheet(); repaint();
    };
  };
}

/* ---------------- التأمل ---------------- */

export function renderJournal(root, repaint) {
  const k = S.dateKey();
  const s = S.get();
  const e = s.journal[k] || {};
  const past = Object.entries(s.journal || {}).filter(([dk]) => dk !== k).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, 5);

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:760px">
    <h1 style="font-size:1.5rem">تأمل النهارده</h1>
    <p class="sub">بينك وبين نفسك. مفيش حد بيقراه غيرك.</p>

    <div class="card pad" style="margin-top:16px">
      <p class="eyebrow">مزاجك دلوقتي</p>
      <div class="moods" id="moods">${MOODS.map((m) => `<button type="button" data-m="${m.id}" aria-pressed="${e.mood === m.id}">${icon(m.icon, 18)} ${m.t}</button>`).join('')}</div>
      ${JOURNAL_Q.map((q) => `<div class="field"><label for="j_${q.id}">${q.q}</label>
        <textarea id="j_${q.id}" rows="2" maxlength="600">${esc(e[q.id] || '')}</textarea></div>`).join('')}
      <button class="btn" id="jSave">${icon('check', 18)} احفظ تأمل النهارده</button>
      <p class="sub" style="margin:10px 0 0;font-size:.83em">${icon('lock', 14)} التأمل بيتخزن على جهازك بس، ومش بيتبعت لأي مكان.</p>
    </div>

    ${past.length ? `<div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:10px">تأملات فاتت</h2>
      ${past.map(([dk, v]) => `<details style="margin-bottom:8px"><summary class="sub" style="cursor:pointer">${esc(S.gregorianLabel(dk))}</summary>
        <p style="font-size:.92em">${esc(v.day || v.best || '—')}</p></details>`).join('')}
    </div>` : ''}
  </div>`;

  root.querySelectorAll('#moods button').forEach((b) => (b.onclick = () => {
    root.querySelectorAll('#moods button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  }));
  root.querySelector('#jSave').onclick = () => {
    const st = S.get();
    const mood = root.querySelector('#moods button[aria-pressed="true"]')?.dataset.m || '';
    st.journal[k] = { mood, ...Object.fromEntries(JOURNAL_Q.map((q) => [q.id, root.querySelector('#j_' + q.id).value.trim()])) };
    S.save(); toast('اتحفظ. تصبح على خير 🌙');
  };
}

/* ---------------- رسالة لنفسك ---------------- */

export function renderLetter(root, repaint) {
  const s = S.get();
  const L = s.letter || {};
  const k = S.dateKey();
  const isOpen = L.openAt && k >= L.openAt;

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:700px">
    <h1 style="font-size:1.5rem">رسالة لنفسك</h1>
    <p class="sub">اكتب رسالة النهارده، وتتفتح في الوقت اللي تختاره انت.</p>

    ${!L.text ? `
    <div class="card pad" style="margin-top:16px">
      <div class="field"><label for="lText">اكتب اللي نفسك تقوله لنفسك بعد رمضان</label>
        <textarea id="lText" rows="7" maxlength="2000" placeholder="نفسك تكون عامل إزاي بعد رمضان؟ إيه العادة اللي نفسك تكمل عليها؟"></textarea>
        <span class="hint">أمثلة: نفسك تكون عامل إزاي بعد رمضان؟ · إيه الحاجة اللي نفسك تغيرها؟ · إيه أهم حاجة نفسك تتعلمها؟</span></div>
      <div class="field"><label for="lWhen">تتفتح إمتى؟</label>
        <select id="lWhen">
          <option value="last">آخر يوم في رمضان</option>
          <option value="eid">يوم العيد</option>
          <option value="after30">٣٠ يوم بعد رمضان</option>
        </select></div>
      <button class="btn" id="lSeal">${icon('lock', 18)} اختم الرسالة</button>
    </div>` : `
    <div class="letter" style="margin-top:16px">
      <div class="seal">${icon('lock', 22)}</div>
      <p class="eyebrow" style="margin-top:10px">اتختمت في ${esc(S.gregorianLabel((L.sealedAt || k).slice(0, 10)))}</p>
      <p class="sub">تتفتح: ${esc(S.gregorianLabel(L.openAt))}</p>
      ${isOpen ? `<blockquote>${esc(L.text)}</blockquote>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
          <button class="btn ghost sm" id="lExport">${icon('down', 16)} نزّلها</button>
          <button class="btn ghost sm" id="lDel">${icon('trash', 16)} امسحها</button>
        </div>`
      : `<p style="margin-top:14px;font-size:1.05em">${icon('lock', 18)} الرسالة مقفولة لحد ${esc(S.gregorianLabel(L.openAt))}. استنى شوية. 🤍</p>
        <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
          <button class="btn ghost sm" id="lUnseal">افتحها بدري (لو مصمم)</button>
          <button class="btn ghost sm" id="lDel">${icon('trash', 16)} امسحها</button>
        </div>`}
    </div>`}

    <div class="card pad" style="margin-top:16px;display:flex;gap:12px;align-items:center">
      ${crescentOrb(48)}
      <p class="sub" style="margin:0;font-size:.9em">الرسالة دي بتتخزن على جهازك بس. لو مسحت بيانات التطبيق، الرسالة بتتمسح معاها — انزّلها لو عايز تحتفظ بيها.</p>
    </div>
  </div>`;

  const seal = root.querySelector('#lSeal');
  if (seal) seal.onclick = () => {
    const txt = root.querySelector('#lText').value.trim();
    if (txt.length < 10) { root.querySelector('#lText').focus(); toast('اكتب شوية كلام الأول'); return; }
    const when = root.querySelector('#lWhen').value;
    const st = S.get();
    const start = st.ramadan.start;
    const openAt = when === 'last' ? S.addDays(start, 29) : when === 'eid' ? S.addDays(start, 30) : S.addDays(start, 60);
    st.letter = { text: txt, sealedAt: new Date().toISOString(), openAt, opened: false };
    S.save(); toast('اتختمت. هتفتح في وقتها 🤍'); repaint();
  };
  const un = root.querySelector('#lUnseal');
  if (un) un.onclick = () => { const st = S.get(); st.letter.openAt = k; S.save(); repaint(); };
  const del = root.querySelector('#lDel');
  if (del) del.onclick = () => { if (confirm('هتمسح الرسالة نهائي؟')) { const st = S.get(); st.letter = { text: '', sealedAt: null, openAt: null, opened: false }; S.save(); repaint(); } };
  const ex = root.querySelector('#lExport');
  if (ex) ex.onclick = () => {
    const blob = new Blob([S.get().letter.text], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'رسالتي-لنفسي.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
}

/* ---------------- رحلتي ---------------- */

export function renderJourney(root, repaint) {
  const k = S.dateKey();
  const st = S.treeStage();
  const ov = S.overallStats();
  const stageNames = ['لسه فاضي', 'بذرة', 'برعم', 'نبتة صغيرة', 'شجرة بتكبر', 'شجرة وارفة', 'شجرة مزهرة'];

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:760px">
    <h1 style="font-size:1.5rem">رحلتي</h1>
    <p class="sub">شجرتك بتكبر مع الأيام اللي بتعمل فيها حاجة — مش بتذبل لو غبت.</p>

    <div class="card treecard" style="margin-top:16px">
      <img src="assets/img/tree-${st}.webp" alt="شجرة الزيتون في مرحلتها الحالية" width="510" height="510" loading="lazy" style="width:min(260px,70vw);height:auto;margin-inline:auto">
      <h2 style="font-size:1.2rem;margin-top:8px">${stageNames[st]}</h2>
      <p class="sub">${ov.active} يوم اشتغلت فيهم على نفسك</p>
      <div class="stages">${stageNames.slice(1).map((n, i) => `<span class="${st === i + 1 ? 'on' : ''}">${n}</span>`).join('')}</div>
    </div>

    <div class="stats" style="margin-top:16px">
      <div class="stat"><b>${ov.done}</b><span>مهمة خلصتها</span></div>
      <div class="stat"><b>${ov.quran}</b><span>صفحة قرآن</span></div>
      <div class="stat"><b>${Object.values(S.get().kindness || {}).filter((x) => x.done).length}</b><span>عمل خير</span></div>
      <div class="stat"><b>${Object.keys(S.get().journal || {}).length}</b><span>تأمل مكتوب</span></div>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:8px">ملخص الشهر</h2>
      <p class="sub" style="margin:0">${S.isRamadan(k) ? `انت في يوم ${S.ramadanDay(k)} من ٣٠. فاضل ${S.daysLeft(k)} يوم.` : 'لسه رمضان ما بدأش — أو خلص. تقدر تغيّر التاريخ من الإعدادات.'}</p>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:8px">اللي جاي في المراحل الجاية</h2>
      <p class="sub" style="margin:0 0 6px;font-size:.9em">· رفيق رمضان بالذكاء الاصطناعي (المرحلة ٢)</p>
      <p class="sub" style="margin:0 0 6px;font-size:.9em">· وضع العيلة والمساحة المشتركة (المرحلة ٣)</p>
      <p class="sub" style="margin:0;font-size:.9em">· مكتبة معرفة موثقة والعشر الأواخر والعيد (المرحلة ٢ و٣)</p>
    </div>
  </div>`;
}
