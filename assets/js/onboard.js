// الأونبوردنغ: ٦ خطوات — بروفايل، لايف ستايل، أهداف، تفضيلات، مواقيت، توليد الرحلة.
import { get, save, city } from './store.js';
import { GOALS, INTENSITY } from './data.js';
import { CITIES, METHODS } from './prayer.js';
import { icon } from './icons.js';

const STEPS = 6;

function opts(list, sel) {
  return list.map((o) => `<option value="${o[0]}" ${o[0] === sel ? 'selected' : ''}>${o[1]}</option>`).join('');
}

export function renderOnboarding(root, onDone) {
  let step = 0;
  const s = get();

  function paint() {
    const art = [
      'assets/img/ob-welcome.webp',
      'assets/img/ob-welcome.webp',
      'assets/img/ob-lifestyle.webp',
      'assets/img/ob-goals.webp',
      'assets/img/ob-goals.webp',
      'assets/img/hero-mobile.webp',
    ][step];

    root.innerHTML = `
    <div class="ob">
      <div class="steps" aria-hidden="true">${Array.from({ length: STEPS }, (_, i) => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
      <p class="sr-only" role="status">خطوة ${step + 1} من ${STEPS}</p>
      <div class="art"><img src="${art}" alt="" width="800" height="500" fetchpriority="high"></div>
      ${body()}
      <div class="nav2">
        <button class="btn ghost" id="obBack" ${step === 0 ? 'hidden' : ''}>${icon('chev', 18)} اللي قبله</button>
        <button class="btn" id="obNext">${step === STEPS - 1 ? 'ابدأ رحلتي' : 'اللي بعده'} ${icon('chevL', 18)}</button>
      </div>
    </div>`;
    bind();
    root.querySelector('h1')?.focus?.();
  }

  function body() {
    if (step === 0) {
      return `<h1 tabindex="-1">أهلاً بيك في رمضانك 🌙</h1>
        <p class="q">٣٠ يوم.. بداية جديدة ليك. هنسألك ٦ أسئلة قصيرة، وبعدها نعملك رحلة رمضان على مقاس يومك انت، مش يوم حد تاني.</p>
        <div class="field"><label for="fName">اسمك أو اللقب اللي تحب نناديك بيه</label>
          <input id="fName" type="text" autocomplete="given-name" placeholder="مثلاً: محمد" value="${esc(s.profile.name)}" maxlength="30">
          <span class="hint">بيتخزن على جهازك بس. مفيش حسابات ولا سيرفر.</span></div>
        <div class="field"><label for="fAge">سنك (اختياري)</label>
          <select id="fAge">${opts([['', 'مش عايز أقول'], ['16-20', '١٦–٢٠'], ['21-25', '٢١–٢٥'], ['26-35', '٢٦–٣٥'], ['36-45', '٣٦–٤٥'], ['46+', '٤٦ أو أكتر']], s.profile.ageRange)}</select></div>`;
    }
    if (step === 1) {
      return `<h1 tabindex="-1">يومك بيشبه إيه؟</h1>
        <p class="q">عشان نظّبط الفترات على وقتك الحقيقي.</p>
        <div class="field"><label for="fCity">المدينة (لمواقيت الصلاة)</label>
          <select id="fCity">${CITIES.map((c) => `<option value="${c.id}" ${c.id === s.profile.city ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
        <div class="field"><label for="fJob">بتشتغل أو بتدرس إيه؟</label>
          <select id="fJob">${opts([['', 'مش مهم'], ['student', 'طالب/طالبة'], ['employee', 'موظف/موظفة'], ['freelance', 'شغل حر'], ['business', 'صاحب شغل'], ['home', 'مسؤوليات البيت'], ['shift', 'شيفتات'], ['other', 'حاجة تانية']], s.profile.job)}</select></div>
        <div class="field"><label for="fWake">بتصحى الساعة كام عادةً؟</label><input id="fWake" type="time" value="${s.lifestyle.wake}"></div>
        <div class="field"><label for="fSleep">بتنام الساعة كام؟</label><input id="fSleep" type="time" value="${s.lifestyle.sleep}"></div>`;
    }
    if (step === 2) {
      return `<h1 tabindex="-1">وقت الشغل والمشاوير</h1>
        <p class="q">على أساسها بنحط جلسات الشغل والراحة في الفترات الصح.</p>
        <div class="field"><label for="fWs">بداية الشغل أو الدراسة</label><input id="fWs" type="time" value="${s.lifestyle.workStart}"></div>
        <div class="field"><label for="fWe">نهايتها</label><input id="fWe" type="time" value="${s.lifestyle.workEnd}"></div>
        <div class="field"><label for="fCommute">المواصلات في اليوم (دقايق)</label><input id="fCommute" type="number" min="0" max="300" step="15" value="${s.lifestyle.commute}"></div>
        <div class="field"><label for="fFamily">مسؤوليات عائلية</label>
          <div class="pick" id="fFamily">${[['light', 'قليلة'], ['medium', 'متوسطة'], ['heavy', 'كتير']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${s.lifestyle.family === v}">${t}</button>`).join('')}</div></div>
        <div class="field"><label for="fFree">وقت فاضي في اليوم (ساعات)</label><input id="fFree" type="number" min="0" max="12" step="0.5" value="${s.lifestyle.free}"></div>
        <div class="field"><label for="fBest">إمتى دماغك بتبقى أحسن؟</label>
          <div class="pick" id="fBest">${[['morning', 'الصبح'], ['afternoon', 'بعد الضهر'], ['night', 'بالليل']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${s.lifestyle.best === v}">${t}</button>`).join('')}</div></div>`;
    }
    if (step === 3) {
      return `<h1 tabindex="-1">عايز رمضان ده يكون فيه إيه؟</h1>
        <p class="q">اختار اللي يهمك — تقدر تختار أكتر من حاجة، وتغيّرها في أي وقت.</p>
        <div class="optgrid" id="goals">${GOALS.map((g) => `<button type="button" class="opt" data-id="${g.id}" aria-pressed="${s.goals.includes(g.id)}"><span class="ic">${icon(g.icon, 20)}</span><span>${g.t}</span></button>`).join('')}</div>`;
    }
    if (step === 4) {
      return `<h1 tabindex="-1">تحب الرحلة تكون شكلها إيه؟</h1>
        <p class="q">مفيش صح وغلط. اختار اللي يناسب طاقتك.</p>
        <div class="field"><label>كثافة اليوم</label>
          <div class="pick" id="fInt">${Object.entries(INTENSITY).map(([v, o]) => `<button type="button" data-v="${v}" aria-pressed="${s.prefs.intensity === v}">${o.t}<br><small class="sub">${o.max} مهام في اليوم</small></button>`).join('')}</div></div>
        <div class="field"><label for="fTasks">أقصى عدد مهام في اليوم: <b id="fTasksOut">${s.prefs.tasks}</b></label>
          <input id="fTasks" type="range" min="2" max="8" step="1" value="${s.prefs.tasks}" style="width:100%;min-height:auto"></div>
        <div class="field"><label>التخطيط</label>
          <div class="pick" id="fPlan">${[['flexible', 'مرن — أغيّره زي ما أحب'], ['structured', 'منظّم — خطة ثابتة']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${s.prefs.plan === v}">${t}</button>`).join('')}</div></div>
        <div class="field"><label>الصيام</label>
          <div class="pick" id="fFast">${[['fasting', 'بصوم'], ['not', 'مش بصوم'], ['some', 'بعض الأيام']].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${s.prefs.fasting === v}">${t}</button>`).join('')}</div>
          <span class="hint">مش بنسألك عن أي سبب طبي، ومش محتاج تبرر حاجة.</span></div>`;
    }
    return `<h1 tabindex="-1">ظبط المواقيت</h1>
      <p class="q">المواقيت بتتحسب على جهازك من غير أي إنترنت. اختار الطريقة اللي متعوّد عليها.</p>
      <div class="field"><label for="fMethod">طريقة الحساب</label>
        <select id="fMethod">${Object.values(METHODS).map((m) => `<option value="${m.id}" ${m.id === s.ramadan.method ? 'selected' : ''}>${m.name} — ${m.note}</option>`).join('')}</select></div>
      <div class="field"><label for="fAdj">تعديل يدوي على كل المواقيت (دقايق)</label>
        <input id="fAdj" type="number" min="-30" max="30" step="1" value="${s.ramadan.adj}">
        <span class="hint">لو مسجد منطقتك بيأذن قبل أو بعد، ظبطها من هنا.</span></div>
      <div class="field"><label for="fStart">أول يوم رمضان</label>
        <input id="fStart" type="date" value="${s.ramadan.start}">
        <span class="hint">التقدير الفلكي لرمضان ١٤٤٨: الاثنين ٨ فبراير ٢٠٢٧. التأكيد بيبقى برؤية الهلال وإعلان دار الإفتاء — غيّر التاريخ لو اتغيّر.</span></div>
      <p class="sub" style="margin-top:14px">${icon('lock', 16)} كل بياناتك (اسمك، يومك، تأملك، رسالتك) بتتخزن على جهازك بس. مفيش حسابات ولا سيرفر ولا مشاركة.</p>`;
  }

  function bind() {
    const back = root.querySelector('#obBack');
    if (back) back.onclick = () => { step = Math.max(0, step - 1); paint(); };
    const next = root.querySelector('#obNext');
    if (next) next.onclick = () => {
      collect();
      if (step === STEPS - 1) { generate(); return; }
      step += 1;
      paint();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    root.querySelectorAll('.pick').forEach((g) => {
      g.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-v]');
        if (!b) return;
        g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      });
    });
    const goals = root.querySelector('#goals');
    if (goals) goals.addEventListener('click', (e) => {
      const b = e.target.closest('.opt');
      if (!b) return;
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
    const tr = root.querySelector('#fTasks');
    if (tr) tr.oninput = () => { root.querySelector('#fTasksOut').textContent = tr.value; };
  }

  function pickVal(id) {
    const b = root.querySelector(`#${id} button[aria-pressed="true"]`);
    return b ? b.dataset.v : null;
  }

  function collect() {
    const q = (id) => root.querySelector(`#${id}`);
    if (q('fName')) s.profile.name = q('fName').value.trim();
    if (q('fAge')) s.profile.ageRange = q('fAge').value;
    if (q('fCity')) s.profile.city = q('fCity').value;
    if (q('fJob')) s.profile.job = q('fJob').value;
    if (q('fWake')) s.lifestyle.wake = q('fWake').value;
    if (q('fSleep')) s.lifestyle.sleep = q('fSleep').value;
    if (q('fWs')) s.lifestyle.workStart = q('fWs').value;
    if (q('fWe')) s.lifestyle.workEnd = q('fWe').value;
    if (q('fCommute')) s.lifestyle.commute = Number(q('fCommute').value) || 0;
    if (q('fFree')) s.lifestyle.free = Number(q('fFree').value) || 0;
    const fam = pickVal('fFamily'); if (fam) s.lifestyle.family = fam;
    const best = pickVal('fBest'); if (best) s.lifestyle.best = best;
    const inten = pickVal('fInt'); if (inten) s.prefs.intensity = inten;
    const plan = pickVal('fPlan'); if (plan) s.prefs.plan = plan;
    const fast = pickVal('fFast'); if (fast) s.prefs.fasting = fast;
    if (q('fTasks')) s.prefs.tasks = Number(q('fTasks').value);
    if (q('fMethod')) s.ramadan.method = q('fMethod').value;
    if (q('fAdj')) s.ramadan.adj = Number(q('fAdj').value) || 0;
    if (q('fStart') && q('fStart').value) s.ramadan.start = q('fStart').value;
    const g = [...root.querySelectorAll('#goals .opt[aria-pressed="true"]')].map((b) => b.dataset.id);
    if (g.length) s.goals = g;
    save();
  }

  function generate() {
    root.innerHTML = `<div class="ob" style="text-align:center;padding-top:12vh">
      <div class="spin" aria-hidden="true"></div>
      <h1 tabindex="-1">بنجهزلك رحلة رمضان المناسبة ليك</h1>
      <p class="sub" id="genMsg">بنقرا يومك…</p>
      <div class="card pad" style="margin-top:22px;text-align:start">
        <p class="sub" style="margin:0" id="genLine">بنجهز خطة أول يوم على مواقيت ${esc(city().name)}.</p>
      </div>
    </div>`;
    const lines = ['بنحسب مواقيت الصلاة على مدينتك…', 'بنوزّع مهامك على فترات اليوم…', 'بنظبط ورد القرآن على الأيام الباقية…', 'بنختار عاداتك اللي تبدأ بيها…'];
    let i = 0;
    const msg = root.querySelector('#genMsg');
    const t = setInterval(() => {
      msg.textContent = lines[i % lines.length];
      i++;
      if (i > 3) { clearInterval(t); s.onboarded = true; save(); onDone(); }
    }, 420);
  }

  paint();
}

function esc(s) { return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
