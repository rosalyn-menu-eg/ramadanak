// التطبيق: الراوتر، الداشبورد، البلانر، «يومي اتلخبط»، الإعدادات.
import * as S from './store.js';
import { icon, logoMark, crescentOrb } from './icons.js';
import { BANNERS, bannerKey, SLOTS, CATS, INTENSITY, CRASH_REASONS, TASK_CATALOG } from './data.js';
import { fmt, fmt24, nextPrayer, minutesNow, humanLeft, PRAYER_LABELS } from './prayer.js';
import { renderOnboarding } from './onboard.js';
import { esc, toast, openSheet, closeSheet, ring } from './ui.js';
import * as V from './views2.js';
import { renderAdhkar, renderTasbih } from './adhkar.js';
import { renderPages } from './mushaf-pages.js';
import { renderQibla, renderImsakiya } from './qibla-imsakiya.js';
import { mountPrepHome, renderPrepPage } from './prep.js';
import { renderLastNights, renderEid, renderKnowledge } from './season.js';
import { renderGoals, renderDuas, renderReminders, checkReminders } from './personal.js';

const NAV = [
  { id: 'home', t: 'الرئيسية', i: 'home' },
  { id: 'mushaf', t: 'المصحف', i: 'quran' },
  { id: 'day', t: 'يومي', i: 'list' },
  { id: 'worship', t: 'العبادات', i: 'pray' },
  { id: 'more', t: 'المزيد', i: 'menu' },
];
const ALL = [
  { id: 'home', t: 'الرئيسية', i: 'sun', tab: 'home' },
  { id: 'mushaf', t: 'المصحف والقرآن', i: 'quran', tab: 'mushaf' },
  { id: 'pages', t: 'صفحات المصحف', i: 'quran', tab: 'mushaf' },
  { id: 'day', t: 'يومي', i: 'list', tab: 'day' },
  { id: 'worship', t: 'العبادات', i: 'pray', tab: 'worship' },
  { id: 'habits', t: 'العادات', i: 'check', tab: 'worship' },
  { id: 'kind', t: 'بنك الخير', i: 'heart', tab: 'worship' },
  { id: 'journal', t: 'التأمل اليومي', i: 'pen', tab: 'worship' },
  { id: 'letter', t: 'رسالة لنفسك', i: 'lock', tab: 'worship' },
  { id: 'adhkar', t: 'الأذكار', i: 'pray', tab: 'worship' },
  { id: 'tasbih', t: 'المسبحة', i: 'heart', tab: 'worship' },
  { id: 'prep', t: 'الاستعداد لرمضان', i: 'moon', tab: 'home' },
  { id: 'lastnights', t: 'العشر الأواخر', i: 'moon', tab: 'home' },
  { id: 'eid', t: 'العيد', i: 'sun', tab: 'home' },
  { id: 'knowledge', t: 'مكتبة المعرفة', i: 'bulb', tab: 'more' },
  { id: 'goals', t: 'أهدافي في رمضان', i: 'star', tab: 'home' },
  { id: 'duas', t: 'دعواتي', i: 'heart', tab: 'home' },
  { id: 'reminders', t: 'التنبيهات', i: 'clock', tab: 'more' },
  { id: 'qibla', t: 'القبلة', i: 'pray', tab: 'worship' },
  { id: 'imsakiya', t: 'الإمساكية', i: 'list', tab: 'worship' },
  { id: 'journey', t: 'رحلتي', i: 'tree', tab: 'more' },
  { id: 'more', t: 'المزيد', i: 'menu', tab: 'more' },
  { id: 'sources', t: 'المصادر والتحقق', i: 'eye', tab: 'more' },
  { id: 'settings', t: 'الإعدادات', i: 'gear', tab: 'more' },
];

const APP_VERSION = 'v15';

let view = 'home';
let dayOffset = 0;

export function boot() {
  applyTheme();
  if (!S.get().onboarded) {
    document.body.innerHTML = '<main id="obRoot" class="wrap" style="max-width:680px"></main>';
    renderOnboarding(document.getElementById('obRoot'), () => {
      location.hash = '#home';
      location.reload();
    });
    return;
  }
  document.body.innerHTML = shell();
  bindShell();
  route();
  setInterval(tick, 30000);
  window.addEventListener('hashchange', route);
  registerSW();
}

function shell() {
  return `
  <a class="skip" href="#main">روح للمحتوى</a>
  <div class="app">
    <aside class="sidenav">
      <a class="logo" href="#home">${logoMark(34)} رمضانك</a>
      <nav aria-label="الأقسام">${ALL.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${icon(n.i, 20)} ${n.t}</a>`).join('')}</nav>
      <div class="tools">
        <button class="btn ghost sm" id="themeBtn" aria-label="غيّر الوضع">${icon('moon', 18)} الوضع</button>
        <button class="btn ghost sm" id="fontBtn" aria-label="كبّر الخط">${icon('plus', 18)} الخط</button>
      </div>
    </aside>
    <main id="main" class="view-wrap">
      <div id="views"></div>
    </main>
  </div>
  <nav class="bottomnav" aria-label="التنقل السريع">
    ${NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${icon(n.i, 22)}<span>${n.t}</span></a>`).join('')}
  </nav>`;
}

function bindShell() {
  document.getElementById('themeBtn').onclick = () => {
    const s = S.get();
    const order = ['auto', 'light', 'dark'];
    s.flags.theme = order[(order.indexOf(s.flags.theme) + 1) % 3];
    S.save(); applyTheme();
    toast(s.flags.theme === 'auto' ? 'الوضع على إعداد الجهاز' : s.flags.theme === 'light' ? 'وضع فاتح' : 'وضع غامق');
  };
  document.getElementById('fontBtn').onclick = () => {
    const s = S.get();
    s.flags.fontScale = s.flags.fontScale >= 1.3 ? 1 : Math.round((s.flags.fontScale + 0.1) * 10) / 10;
    S.save(); applyTheme();
    toast(`حجم الخط: ${Math.round(s.flags.fontScale * 100)}%`);
  };
}

export function applyTheme() {
  const s = S.get();
  const t = s.flags.theme || 'auto';
  if (t === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', t);
  document.documentElement.style.setProperty('--fs', String(s.flags.fontScale || 1));
}

function route() {
  const h = (location.hash || '#home').slice(1);
  const found = ALL.find((n) => n.id === h);
  view = found ? h : 'home';
  const tab = found ? found.tab : 'home';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const on = a.dataset.nav === tab;
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  const root = document.getElementById('views');
  if (view === 'home') renderToday(root);
  else if (view === 'day') renderPlanner(root);
  else if (view === 'mushaf') V.renderQuran(root, repaint);
  else if (view === 'pages') renderPages(root, repaint);
  else if (view === 'worship') renderWorship(root);
  else if (view === 'habits') V.renderHabits(root, repaint);
  else if (view === 'kind') V.renderKindness(root, repaint);
  else if (view === 'journal') V.renderJournal(root, repaint);
  else if (view === 'letter') V.renderLetter(root, repaint);
  else if (view === 'adhkar') renderAdhkar(root, repaint);
  else if (view === 'tasbih') renderTasbih(root, repaint);
  else if (view === 'prep') renderPrepPage(root, repaint);
  else if (view === 'qibla') renderQibla(root, repaint);
  else if (view === 'imsakiya') renderImsakiya(root, repaint);
  else if (view === 'journey') V.renderJourney(root, repaint);
  else if (view === 'more') renderMore(root);
  else if (view === 'lastnights') renderLastNights(root);
  else if (view === 'eid') renderEid(root);
  else if (view === 'knowledge') renderKnowledge(root);
  else if (view === 'goals') renderGoals(root);
  else if (view === 'duas') renderDuas(root);
  else if (view === 'reminders') renderReminders(root);
  else if (view === 'sources') renderSources(root);
  else if (view === 'settings') renderSettings(root);
  window.scrollTo({ top: 0 });
}

function repaint() { route(); }

function openMore() {
  openSheet(`<h2>المزيد</h2><p class="sub">كل حاجة في رمضانك</p>
    <div class="optgrid" style="grid-template-columns:1fr 1fr">
      ${['kind', 'journal', 'letter', 'journey', 'settings', 'habits'].map((id) => {
        const n = ALL.find((x) => x.id === id);
        return `<a class="opt" href="#${id}" style="text-decoration:none;color:inherit" onclick="document.querySelector('.sheet').hidden=true;document.body.style.overflow=''"><span class="ic">${icon(n.i, 20)}</span><span>${n.t}</span></a>`;
      }).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button class="btn ghost sm" id="mTheme">${icon('moon', 18)} غيّر الوضع</button>
      <button class="btn ghost sm" id="mFont">${icon('plus', 18)} كبّر الخط</button>
    </div>`);
  const sh = document.querySelector('.sheet');
  sh.querySelector('#mTheme').onclick = () => { document.getElementById('themeBtn').click(); };
  sh.querySelector('#mFont').onclick = () => { document.getElementById('fontBtn').click(); };
}

/* ---------------- العبادات ---------------- */

function renderWorship(root) {
  const s = S.get();
  const k = S.dateKey();
  const doneHabits = (s.habitLogs[k] || []).length;
  const cards = [
    { id: 'habits', t: 'عاداتك', d: `${doneHabits} عادة اتسجلت النهارده`, img: 'banner-morning' },
    { id: 'kind', t: 'بنك الخير', d: 'عمل واحد كل يوم، مش محتاج فلوس', img: 'kindness' },
    { id: 'journal', t: 'التأمل اليومي', d: 'اكتب إيه اللي حصل في يومك', img: 'journal' },
    { id: 'letter', t: 'رسالة لنفسك', d: 'تتفتح آخر الشهر أو العيد', img: 'letter' },
    { id: 'adhkar', t: 'الأذكار', d: 'الصباح والمساء والنوم — من حصن المسلم', img: 'banner-maghrib' },
    { id: 'tasbih', t: 'المسبحة', d: 'عدّاد تسبيح بيحفظ لوحده', img: 'banner-isha' },
    { id: 'qibla', t: 'القبلة', d: 'اتجاه الكعبة من مدينتك', img: 'banner-fajr' },
    { id: 'imsakiya', t: 'الإمساكية', d: 'جدول الشهر كامل — واطبعه', img: 'imsakia' },
  ];
  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:820px">
    <h1 style="font-size:1.5rem">العبادات</h1>
    <p class="sub">حاجات صغيرة كل يوم. من غير لوم، ومن غير أرقام على إيمانك.</p>
    <div class="feats" style="margin-top:16px">
      ${cards.map((c) => `<a class="card feat" href="#${c.id}" style="text-decoration:none;color:inherit">
        <img class="ph" src="assets/img/${c.img}.webp" alt="" width="800" height="600" loading="lazy">
        <div class="body"><h3>${c.t}</h3><p>${c.d}</p></div></a>`).join('')}
    </div>
    <p class="sub" style="margin-top:16px;font-size:.86em">${icon('lock', 15)} مفيش أي نص ديني مكتوب من عندنا. أي محتوى ديني بيحتاج مصدر ومرجع ومراجعة قبل ما يظهر — شوف <a href="#sources">المصادر والتحقق</a>.</p>
  </div>`;
}

/* ---------------- المزيد ---------------- */

function renderMore(root) {
  const items = [
    { id: 'lastnights', t: 'العشر الأواخر', d: 'خطة الليالي الوترية', i: 'moon' },
    { id: 'eid', t: 'العيد', d: 'قايمة العيد وملخص رحلتك', i: 'sun' },
    { id: 'knowledge', t: 'مكتبة المعرفة', d: 'نصائح عملية وعادات', i: 'bulb' },
    { id: 'goals', t: 'أهدافي في رمضان', d: 'اكتب أهدافك وارجع علّم عليها', i: 'star' },
    { id: 'duas', t: 'دعواتي', d: 'قايمة دعواتك الخاصة', i: 'heart' },
    { id: 'reminders', t: 'التنبيهات', d: 'مواعيد التذكير', i: 'clock' },
    { id: 'journey', t: 'رحلتي', d: 'شجرتك وإحصاءاتك', i: 'tree' },
    { id: 'sources', t: 'المصادر والتحقق', d: 'كل محتوى ديني ومصدره', i: 'eye' },
    { id: 'settings', t: 'الإعدادات', d: 'المدينة، المواقيت، البيانات', i: 'gear' },
  ];
  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:720px">
    <h1 style="font-size:1.5rem">المزيد</h1>
    <div class="optgrid" style="grid-template-columns:1fr;margin-top:16px">
      ${items.map((x) => `<a class="opt" href="#${x.id}" style="text-decoration:none;color:inherit;padding:16px"><span class="ic">${icon(x.i, 22)}</span><span style="flex:1"><b>${x.t}</b><br><small class="sub">${x.d}</small></span>${icon('chevL', 18)}</a>`).join('')}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
      <button class="btn ghost sm" id="mTheme">${icon('moon', 18)} غيّر الوضع</button>
      <button class="btn ghost sm" id="mFont">${icon('plus', 18)} كبّر الخط</button>
    </div>
    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.02rem;margin-bottom:6px">عن رمضانك</h2>
      <p class="sub" style="margin:0 0 8px;font-size:.88em">مفيش ذكاء اصطناعي شغّال، ولا حسابات، ولا سيرفر. بياناتك على جهازك.</p>
      <p class="sub" style="margin:0;font-size:.84em">الإصدار: <b dir="ltr">${APP_VERSION}</b></p>
      <button class="btn ghost sm" id="mUpd" style="margin-top:10px">${icon('down', 16)} تحقق من تحديث</button>
    </div>
  </div>`;
  root.querySelector('#mTheme').onclick = () => document.getElementById('themeBtn').click();
  root.querySelector('#mFont').onclick = () => document.getElementById('fontBtn').click();
  const upd = root.querySelector('#mUpd');
  if (upd) upd.onclick = async () => {
    const r = await checkUpdate();
    toast(r === 'updating' ? 'فيه تحديث — بنحدّث دلوقتي' : r === 'current' ? 'انت على أحدث نسخة ✓' : 'معرفناش نتحقق، جرّب تاني');
  };
}

function renderSources(root) {
  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:760px">
    <h1 style="font-size:1.5rem">المصادر والتحقق</h1>
    <p class="sub">أي محتوى ديني في رمضانك لازم يكون معاه مصدر ومرجع وحالة تحقق وتاريخ مراجعة. القاعدة: مفيش نص مولّد.</p>
    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:10px">إيه اللي جوه التطبيق دلوقتي</h2>
      <p class="sub" style="margin:0 0 8px;font-size:.92em">· <b style="color:var(--ink)">المواقيت</b>: محسوبة بمعادلات فلكية على جهازك، بطرق حساب معروفة (الهيئة المصرية العامة للمساحة افتراضيًا). مفيش API.</p>
      <p class="sub" style="margin:0 0 8px;font-size:.92em">· <b style="color:var(--ink)">القرآن</b>: نص عثماني كامل من <a href="https://tanzil.net" target="_blank" rel="noopener">Tanzil.net</a> (رخصة CC BY 3.0) من غير تعديل، + ٦٠٤ صفحة مصحف من صور مصحف المدينة، + تلاوات من mp3quran.net.</p>
      <p class="sub" style="margin:0 0 8px;font-size:.92em">· <b style="color:var(--ink)">الأذكار</b>: ٣٧ ذكر منقولة حرفيًا من واجهة <a href="https://www.hisnmuslim.com" target="_blank" rel="noopener">حصن المسلم</a>، والمرجع الحديثي مذكور للذكر اللي اتأكد مرجعه من sunnah.com. التفسير والأحاديث مش مضمّنة في النسخة دي، لأنها محتاجة مصدر متحقق ومراجعة قبل النشر.</p>
      <p class="sub" style="margin:0;font-size:.92em">· <b style="color:var(--ink)">بداية رمضان</b>: تقدير فلكي (معهد البحوث الفلكية) — التأكيد برؤية الهلال وإعلان دار الإفتاء، وتقدر تغيّر التاريخ بنفسك من الإعدادات.</p>
    </div>
    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.05rem;margin-bottom:8px">شكل العنصر الديني</h2>
      <p class="sub" style="margin:0;font-size:.9em">كل عنصر لازم يوصف بـ: النص، المصدر، المرجع، حالة التحقق، تاريخ المراجعة، ومين راجعه. العنصر ما يظهرش غير لو حالته «موثّق».</p>
      <pre dir="ltr" style="background:var(--soft);padding:12px;border-radius:12px;overflow:auto;font-size:.8em;margin-top:10px">{
  "type": "hadith",
  "text": "…",
  "source": "…",
  "reference": "…",
  "status": "verified",
  "reviewedAt": "2027-01-15",
  "license": "…"
}</pre>
    </div>
    <div class="card pad" style="margin-top:16px" id="creditsCard">
      <h2 style="font-size:1.05rem;margin-bottom:8px">الصور ومصادرها</h2>
      <p class="sub" style="margin:0;font-size:.9em">بنحمّل قائمة الصور…</p>
    </div>
  </div>`;
  loadCredits(root);
}

async function loadCredits(root) {
  const box = root.querySelector('#creditsCard');
  if (!box) return;
  try {
    const r = await fetch('assets/data/credits.json');
    if (!r.ok) throw new Error('credits ' + r.status);
    const d = await r.json();
    box.innerHTML = `
      <h2 style="font-size:1.05rem;margin-bottom:8px">الصور ومصادرها</h2>
      ${(d.images || []).map((x) => `<div style="padding:8px 0;border-bottom:1px solid rgba(16,60,48,.08)">
        <p style="margin:0;font-size:.9em"><b>${esc(x.title)}</b> — ${esc(x.usage)}</p>
        <p class="sub" style="margin:2px 0 0;font-size:.8em">تصوير/مصدر: ${esc(x.author)} · ${x.license_url ? `<a href="${esc(x.license_url)}" target="_blank" rel="noopener">${esc(x.license)}</a>` : esc(x.license)}${x.source ? ` · <a href="${esc(x.source)}" target="_blank" rel="noopener">الصفحة الأصلية</a>` : ''}${x.changes ? ' · ' + esc(x.changes) : ''}</p>
      </div>`).join('')}
      <p class="sub" style="margin:10px 0 0;font-size:.78em">${esc(d.note || '')}</p>`;
  } catch (e) {
    box.innerHTML = `<h2 style="font-size:1.05rem;margin-bottom:8px">الصور ومصادرها</h2><p class="sub" style="margin:0;font-size:.9em">قائمة الصور محتاجة اتصال بالإنترنت أول مرة.</p>`;
  }
}

/* ---------------- الداشبورد ---------------- */

function todayKey() { return S.addDays(S.dateKey(), dayOffset); }

function renderToday(root) {
  const s = S.get();
  const k = S.dateKey();
  const t = S.timesFor(k);
  const now = minutesNow();
  const np = nextPrayer(t, now);
  const rday = S.ramadanDay(k);
  const plan = S.dayPlan(k);
  const st = S.dayStats(k);
  const bk = bannerKey(now);
  const b = BANNERS[bk];
  const name = s.profile.name ? ` يا ${esc(s.profile.name)}` : '';
  const greet = now < 720 ? 'صباح الخير' : 'مساء الخير';

  // الإفطار أو السحور
  let iftarLine = '';
  if (rday >= 1 && rday <= 30) {
    if (now < t.maghrib) iftarLine = `فاضل ${humanLeft(t.maghrib - now)} على المغرب`;
    else if (now > t.maghrib) iftarLine = `فاضل ${humanLeft(t.fajr + 1440 - now)} على السحور`;
  }

  const next = plan.tasks.find((x) => !x.done);

  root.innerHTML = `
  <div class="daybanner">
    <img src="assets/img/${b.f}.webp" alt="" width="1200" height="675" fetchpriority="high">
    <div class="over">
      <h1 tabindex="-1">${greet}${name} 🌙</h1>
      <div class="meta">
        <span>${S.gregorianLabel(k)}</span><span>${S.hijriLabel(k)}</span>
        ${rday >= 1 && rday <= 30 ? `<span>يوم ${rday} من رمضان</span>` : ''}
        <span>${fmt(now)}</span>
      </div>
      <p class="line">${b.line}</p>
    </div>
  </div>

  <div class="wrap" style="margin-top:16px">
    <div id="prepHost"></div>
    <div class="card countcard">
      <div>
        <p class="eyebrow">الصلاة الجاية</p>
        <div class="big">${PRAYER_LABELS[np.key]} · ${fmt(np.at % 1440)}</div>
        <p class="sub" style="margin:4px 0 0">فاضل ${humanLeft(np.at - now)}${iftarLine ? ` · ${iftarLine}` : ''}</p>
      </div>
      ${ring(st.pct)}
    </div>

    <div class="prayerbar" role="list" aria-label="مواقيت الصلاة النهارده">
      ${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map((p) => `<div role="listitem" class="${p === np.key ? 'now' : ''}"><b>${fmt(t[p])}</b><span>${PRAYER_LABELS[p]}</span></div>`).join('')}
    </div>
    <p class="sub" style="margin-top:8px;font-size:.82em">مواقيت محسوبة على جهازك (${esc(S.city().name)}) — تقديرية، الأذان الرسمي في مسجدك هو المرجع.</p>

    <div class="cols" style="margin-top:20px">
      <div>
        <div class="card pad">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px">
            <h2 style="font-size:1.25rem">النهارده</h2>
            <a class="btn ghost sm" href="#day">افتح البلانر ${icon('chev', 16)}</a>
          </div>
          ${next ? `
          <p class="sub" style="margin:0 0 10px">الجاي: <b style="color:var(--ink)">${esc(next.t)}</b> · ${next.min ? next.min + ' دقيقة' : ''}</p>
          <button class="btn" id="doneNext" style="width:100%">${icon('check', 18)} خلصتها</button>`
          : st.total ? '<p class="sub">خلصت كل مهام النهارده. برافو عليك 👏</p>' : '<p class="sub">مفيش مهام لسه.</p>'}
          <div class="bar" style="margin-top:16px" aria-hidden="true"><i style="width:${st.pct}%"></i></div>
          <p class="sub" style="margin:8px 0 0;font-size:.85em">${st.done} من ${st.total} مهمة</p>
        </div>

        <div class="crash" style="margin-top:14px">
          <div style="flex:1;min-width:190px">
            <h3>يومك اتلخبط؟</h3>
            <p>مفيش مشكلة. قول لنا إيه اللي حصل ونرتّب باقي اليوم على الوضع الحالي.</p>
          </div>
          <button class="btn" id="crashBtn">رتّب باقي اليوم</button>
        </div>
      </div>

      <div>
        <div class="card pad">
          <p class="eyebrow">ورد القرآن</p>
          <h2 style="font-size:1.15rem;margin:2px 0 8px">${(() => { const q = S.quranTodayRange(k); return `صفحة ${q.from} → ${q.to}`; })()}</h2>
          <p class="sub" style="font-size:.88em">الجزء ${S.quranTodayRange(k).juz} · ${S.quranDaily(k)} صفحة في اليوم</p>
          <a class="btn ghost sm" href="#mushaf" style="margin-top:10px;width:100%">افتح خطة القرآن</a>
        </div>
        <div class="card pad" style="margin-top:14px">
          <p class="eyebrow">عمل خير النهارده</p>
          <p style="margin:6px 0 0;font-size:.95em">${esc(S.kindnessOfDay(k).t)}</p>
          <a class="btn ghost sm" href="#kind" style="margin-top:10px;width:100%">افتح بنك الخير</a>
        </div>
        <div class="card pad" style="margin-top:14px;display:flex;gap:10px;align-items:center">
          ${crescentOrb(46)}
          <div><p style="margin:0;font-weight:600;font-size:.95em">رفيق رمضان</p><p class="sub" style="margin:0;font-size:.83em">هييجي في المرحلة ٢ — مش شغال في النسخة دي.</p></div>
        </div>
      </div>
    </div>
  </div>`;

  const ph = root.querySelector('#prepHost');
  if (ph) mountPrepHome(ph, repaint);

  const dn = root.querySelector('#doneNext');
  if (dn) dn.onclick = () => { S.toggleTask(k, next.id); toast('تسجّل. كمل كده 🌿'); route(); };
  root.querySelector('#crashBtn').onclick = () => crashFlow(k);
}

function tick() {
  checkReminders();
  if (view === 'today') renderToday(document.getElementById('views'));
}

/* ---------------- البلانر ---------------- */

function renderPlanner(root) {
  const k = todayKey();
  const t = S.timesFor(k);
  const now = minutesNow();
  const isToday = k === S.dateKey();
  const plan = S.dayPlan(k);
  const w = S.slotWindows(k);
  const st = S.dayStats(k);

  root.innerHTML = `
  <div class="wrap" style="padding-top:20px">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">
      <h1 style="font-size:1.5rem;flex:1">بلانر ${S.gregorianLabel(k)}</h1>
      <button class="btn icon" id="prevDay" aria-label="اليوم اللي قبله">${icon('chev', 18)}</button>
      <button class="btn ghost sm" id="todayDay">النهارده</button>
      <button class="btn icon" id="nextDay" aria-label="اليوم اللي بعده">${icon('chevL', 18)}</button>
    </div>
    <p class="sub" style="margin-top:-6px">${S.hijriLabel(k)} · ${st.done}/${st.total} خلصت</p>

    <div class="crash" style="margin:14px 0 18px">
      <div style="flex:1;min-width:180px"><h3>يومك اتلخبط؟</h3><p>نرتّب باقي اليوم حسب الوقت الحالي والطاقة.</p></div>
      <button class="btn" id="crashBtn2">رتّب</button>
    </div>

    <div id="slots">
      ${SLOTS.map((sl) => {
        const [a, b] = w[sl.id] || [0, 0];
        const tasks = plan.tasks.filter((x) => x.slot === sl.id);
        const cur = isToday && now >= a && now < b;
        const past = isToday && now >= b;
        return `<section class="slot ${cur ? 'cur' : ''} ${past ? 'past' : ''}">
          <div class="slot-head">
            <h3>${sl.t}</h3>
            <span class="time" dir="ltr">${fmt24(a % 1440)} – ${fmt24(b % 1440)}</span>
            ${cur ? '<span class="chip" style="background:var(--gold);color:#12251D;font-size:.72em;padding:2px 8px;border-radius:99px">دلوقتي</span>' : ''}
            <span style="flex:1"></span>
            <button class="btn icon addbtn" data-add="${sl.id}" aria-label="ضيف مهمة في ${sl.t}">${icon('plus', 16)}</button>
          </div>
          ${tasks.length ? tasks.map(taskHTML).join('') : `<p class="empty">مفيش حاجة هنا</p>`}
        </section>`;
      }).join('')}
    </div>
    <p class="sub" style="font-size:.82em;margin-top:10px">${icon('move', 14)} تقدر تأجّل أي مهمة لبكرة أو تنقلها لفترة تانية من زرار ⋯.</p>
  </div>`;

  root.querySelector('#prevDay').onclick = () => { dayOffset -= 1; route(); };
  root.querySelector('#nextDay').onclick = () => { dayOffset += 1; route(); };
  root.querySelector('#todayDay').onclick = () => { dayOffset = 0; route(); };
  root.querySelector('#crashBtn2').onclick = () => crashFlow(k);

  root.querySelectorAll('[data-add]').forEach((b) => (b.onclick = () => addTaskFlow(k, b.dataset.add)));
  root.querySelectorAll('[data-tick]').forEach((b) => (b.onclick = () => { S.toggleTask(k, b.dataset.tick); route(); }));
  root.querySelectorAll('[data-menu]').forEach((b) => (b.onclick = () => taskMenu(k, b.dataset.menu)));
}

function taskHTML(x) {
  const c = (CATS[x.cat] || CATS.mind).c;
  return `<div class="task ${x.done ? 'done' : ''}" style="--c:${c}">
    <button class="tick" data-tick="${x.id}" aria-label="${x.done ? 'شيل علامة' : 'خلصت'} ${esc(x.t)}" aria-pressed="${x.done}">${icon('check', 16)}</button>
    <div>
      <div class="tt">${esc(x.t)}</div>
      <div class="tm"><span class="cat">${(CATS[x.cat] || CATS.mind).t}</span>${x.min ? `<span>${x.min} دقيقة</span>` : ''}${x.moved ? '<span>· متأجّلة</span>' : ''}</div>
    </div>
    <div class="acts"><button data-menu="${x.id}" aria-label="خيارات ${esc(x.t)}">${icon('menu', 18)}</button></div>
  </div>`;
}

function taskMenu(k, id) {
  const p = S.dayPlan(k);
  const task = p.tasks.find((x) => x.id === id);
  if (!task) return;
  openSheet(`<h2>${esc(task.t)}</h2><p class="sub">${task.min ? task.min + ' دقيقة · ' : ''}${(CATS[task.cat] || CATS.mind).t}</p>
    <div class="optgrid" style="grid-template-columns:1fr">
      <button class="opt" id="mPost">${icon('cal', 20)} <span>أجّلها لبكرة</span></button>
      <button class="opt" id="mDel">${icon('trash', 20)} <span>امسحها من النهارده</span></button>
    </div>
    <p class="eyebrow" style="margin:14px 0 8px">انقلها لفترة</p>
    <div class="pick">${SLOTS.map((sl) => `<button type="button" data-move="${sl.id}" aria-pressed="${sl.id === task.slot}">${sl.t}</button>`).join('')}</div>`);
  const pnl = document.querySelector('.sheet .pnl');
  pnl.querySelector('#mPost').onclick = () => { S.postponeTask(k, id); closeSheet(); toast('اتأجلت لبكرة'); route(); };
  pnl.querySelector('#mDel').onclick = () => { S.removeTask(k, id); closeSheet(); route(); };
  pnl.querySelectorAll('[data-move]').forEach((b) => (b.onclick = () => { S.moveTask(k, id, b.dataset.move); closeSheet(); toast('اتنقلت'); route(); }));
}

function addTaskFlow(k, slot) {
  openSheet(`<h2>ضيف مهمة</h2><p class="sub">اكتبها بنفسك أو اختار من المقترحات.</p>
    <div class="field"><label for="ntName">اسم المهمة</label><input id="ntName" type="text" maxlength="60" placeholder="مثلاً: كلمت خالتي"></div>
    <div class="field"><label for="ntCat">نوعها</label><select id="ntCat">${Object.entries(CATS).map(([v, o]) => `<option value="${v}">${o.t}</option>`).join('')}</select></div>
    <div class="field"><label for="ntMin">مدتها (دقايق)</label><input id="ntMin" type="number" min="5" max="180" step="5" value="20"></div>
    <button class="btn" id="ntSave" style="width:100%">ضيفها</button>
    <p class="eyebrow" style="margin:18px 0 8px">مقترحات سريعة</p>
    <div class="pick" id="ntQuick">${TASK_CATALOG.slice(0, 12).map((t) => `<button type="button" data-q="${t.id}">${t.t}</button>`).join('')}</div>`);
  const pnl = document.querySelector('.sheet .pnl');
  const save = () => {
    const name = pnl.querySelector('#ntName').value.trim();
    if (!name) { pnl.querySelector('#ntName').focus(); return; }
    S.addTask(k, { t: name, cat: pnl.querySelector('#ntCat').value, min: Number(pnl.querySelector('#ntMin').value) || 20, slot });
    closeSheet(); toast('اتضافت'); route();
  };
  pnl.querySelector('#ntSave').onclick = save;
  pnl.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => {
    const t = TASK_CATALOG.find((x) => x.id === b.dataset.q);
    pnl.querySelector('#ntName').value = t.t;
    pnl.querySelector('#ntCat').value = t.cat;
    pnl.querySelector('#ntMin').value = t.min || 20;
  }));
}

function crashFlow(k) {
  openSheet(`<h2>إيه اللي حصل؟</h2><p class="sub">مش هنحاسبك على حاجة. بس هنرتّب باقي اليوم صح.</p>
    <div class="optgrid" style="grid-template-columns:1fr 1fr">
      ${CRASH_REASONS.map((r) => `<button type="button" class="opt" data-reason="${r.id}"><span class="ic">${icon(r.icon, 20)}</span><span>${r.t}</span></button>`).join('')}
    </div>`);
  const pnl = document.querySelector('.sheet .pnl');
  pnl.querySelectorAll('[data-reason]').forEach((b) => (b.onclick = () => {
    const p = S.crashDay(k, b.dataset.reason, minutesNow());
    closeSheet();
    const kept = p.tasks.filter((x) => !x.done).length;
    toast(`ولا يهمك، لسه في وقت. رتّبنا ${kept} حاجة على باقي اليوم.`);
    route();
  }));
}

/* ---------------- الإعدادات ---------------- */

function renderSettings(root) {
  const s = S.get();
  root.innerHTML = `
  <div class="wrap" style="padding-top:20px;max-width:720px">
    <h1 style="font-size:1.5rem">الإعدادات</h1>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.1rem">المواقيت</h2>
      <div class="field"><label for="sCity">المدينة</label>
        <select id="sCity">${['cairo','giza','alexandria','mansoura','tanta','zagazig','fayoum','benisuef','minya','asyut','sohag','qena','luxor','aswan','hurghada','sharm','portsaid','ismailia','suez','damietta','kafrelsheikh','damanhour','banha','matrouh','arish','riyadh','jeddah','makkah','dubai','doha','kuwait','amman','london','berlin'].map((id) => `<option value="${id}" ${id === s.profile.city ? 'selected' : ''}>${esc((S.timesFor && (window.__CITIES || []).find?.(c => c.id === id)?.name) || id)}</option>`).join('')}</select></div>
      <div class="field"><label for="sAdj">تعديل يدوي (دقايق)</label><input id="sAdj" type="number" min="-30" max="30" value="${s.ramadan.adj}"></div>
      <div class="field"><label for="sStart">أول يوم رمضان</label><input id="sStart" type="date" value="${s.ramadan.start}"></div>
      <button class="btn" id="sSave">حفظ</button>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.1rem">العرض</h2>
      <div class="pick" style="margin-top:10px">
        <button type="button" id="pTheme">${icon('moon', 18)} الوضع: ${s.flags.theme === 'auto' ? 'حسب الجهاز' : s.flags.theme === 'light' ? 'فاتح' : 'غامق'}</button>
        <button type="button" id="pFont">${icon('plus', 18)} حجم الخط: ${Math.round((s.flags.fontScale || 1) * 100)}%</button>
      </div>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.1rem">بياناتك</h2>
      <p class="sub" style="font-size:.9em">كل حاجة بتتخزن على الجهاز ده بس. تقدر تنزّل نسخة منها أو تمسحها خالص.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
        <button class="btn ghost sm" id="sExport">${icon('down', 18)} نزّل نسخة</button>
        <button class="btn ghost sm" id="sWipe">${icon('trash', 18)} امسح كل حاجة</button>
      </div>
    </div>

    <div class="card pad" style="margin-top:16px">
      <h2 style="font-size:1.1rem">عن رمضانك</h2>
      <p class="sub" style="font-size:.9em">نسخة MVP — المرحلة ١. مفيش ذكاء اصطناعي شغال في النسخة دي، ومفيش حسابات ولا سيرفر. المواقيت محسوبة بمعادلات فلكية على جهازك. مفيش أي نص قرآني أو حديث مكتوب جوه التطبيق — الورد بيدلك على الصفحات والأجزاء وتقراها من مصحفك.</p>
    </div>
  </div>`;

  const citySel = root.querySelector('#sCity');
  import('./prayer.js').then(({ CITIES }) => {
    citySel.innerHTML = CITIES.map((c) => `<option value="${c.id}" ${c.id === s.profile.city ? 'selected' : ''}>${c.name}</option>`).join('');
  });
  root.querySelector('#sSave').onclick = () => {
    s.profile.city = citySel.value;
    s.ramadan.adj = Number(root.querySelector('#sAdj').value) || 0;
    s.ramadan.start = root.querySelector('#sStart').value || s.ramadan.start;
    S.save(); toast('اتحفظ'); route();
  };
  root.querySelector('#pTheme').onclick = () => document.getElementById('themeBtn').click();
  root.querySelector('#pFont').onclick = () => document.getElementById('fontBtn').click();
  root.querySelector('#sExport').onclick = () => {
    const blob = new Blob([S.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ramadanak-${S.dateKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  };
  root.querySelector('#sWipe').onclick = () => {
    if (confirm('هتمسح كل بياناتك من الجهاز (الخطة، التأملات، الرسالة). متأكد؟')) {
      S.reset(); location.reload();
    }
  };
}

/* ---------------- PWA ---------------- */

let deferred = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e;
  const b = document.getElementById('installBtn');
  if (b) b.hidden = false;
});

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    location.reload();
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update().catch(() => {});
    });
    window.__rkReg = reg;
  }).catch(() => {});
}

export async function checkUpdate() {
  try {
    const reg = window.__rkReg || (navigator.serviceWorker && await navigator.serviceWorker.getRegistration());
    if (!reg) return 'none';
    await reg.update();
    if (reg.waiting || reg.installing) { setTimeout(() => location.reload(), 600); return 'updating'; }
    return 'current';
  } catch { return 'error'; }
}

export { deferred };
