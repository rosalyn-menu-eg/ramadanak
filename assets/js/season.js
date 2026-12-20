// العشر الأواخر + العيد + مكتبة المعرفة — محتوى عملي، مفيش نص ديني مولّد.
import * as S from './store.js';
import { icon } from './icons.js';
import { esc, toast } from './ui.js';

const LK = 'ramadanak.season.v1';

function readState() {
  try { return JSON.parse(localStorage.getItem(LK) || 'null') || { last: {}, eid: {} }; }
  catch { return { last: {}, eid: {} }; }
}
function saveState(st) { try { localStorage.setItem(LK, JSON.stringify(st)); } catch { /* ignore */ } }

const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

function ensureCSS() {
  if (document.getElementById('seasonCSS')) return;
  const l = document.createElement('link');
  l.id = 'seasonCSS'; l.rel = 'stylesheet'; l.href = 'assets/css/season.css';
  document.head.appendChild(l);
}

function startDate() {
  const s = S.get();
  const iso = (s.ramadan && s.ramadan.start) || '2027-02-08';
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? new Date('2027-02-08T00:00:00') : d;
}
function dayDiff(a, b) {
  const A = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const B = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((B - A) / 86400000);
}

const LAST_ITEMS = [
  'قيام الليل — ولو ركعتين',
  'دعاء لنفسك ولأهلك',
  'ورد قرآن — حتى لو صفحة',
  'صدقة، ولو حاجة بسيطة',
  'صلة رحم — مكالمة أو رسالة',
  'استغفار في وقت هادي',
  'راجع أهدافك وعدّلها',
  'قلّل الموبايل بالليل',
  'اعتكاف لو تقدر — ولو ساعة',
  'سحور بسيط ونوم بدري',
];

const EID_ITEMS = [
  'زكاة الفطر قبل صلاة العيد',
  'صلاة العيد',
  'كلّم أهلك وبارك لهم',
  'صلة رحم — زيارة أو مكالمة',
  'فرّح طفل بحاجة بسيطة',
  'سامح حد وانت بتبدأ يوم جديد',
  'صوّر ذكرى مع اللي بتحبهم',
];

export function renderLastNights(root) {
  ensureCSS();
  const st = readState();
  const start = startDate();
  const today = new Date();
  const lastStart = new Date(start.getTime() + 20 * 86400000); // ليلة ٢١
  const lastEnd = new Date(start.getTime() + 29 * 86400000);
  const dStart = dayDiff(today, lastStart);
  const dEnd = dayDiff(today, lastEnd);
  const todayKey = (S.dateKey ? S.dateKey() : new Date().toISOString().slice(0, 10));
  const done = st.last[todayKey] || [];

  let status;
  if (dStart > 0) status = `العشر الأواخر تبدأ بعد ${ar(dStart)} يوم`;
  else if (dEnd >= 0) status = `احنا في العشر الأواخر — الليلة ${ar(dayDiff(lastStart, today) + 1)} من ١٠`;
  else status = 'خلصت العشر الأواخر — تقبّل الله 🤍';

  const odd = ['٢١', '٢٣', '٢٥', '٢٧', '٢٩'];

  root.innerHTML = `
  <div class="wrap season">
    <section class="seasonhero last">
      <img src="assets/img/lastnights.webp" alt="" width="1200" height="600" loading="eager">
      <div class="seasonhero-txt">
        <p class="eyebrow">العشر الأواخر</p>
        <h1>أحسن ١٠ ليالي في السنة</h1>
        <p class="sub">خطة بسيطة تقدر تعملها، من غير ضغط ومن غير أرقام على إيمانك.</p>
      </div>
    </section>

    <div class="card pad" style="margin-top:14px">
      <p class="sub" style="margin:0 0 6px;font-size:.85em">${icon('moon', 15)} ${esc(status)}</p>
      <p class="sub" style="margin:0;font-size:.8em">التواريخ مبنية على بداية رمضان المتوقعة اللي في الإعدادات — بتتأكد بإعلان الرؤية.</p>
    </div>

    <div class="card pad" style="margin-top:14px">
      <h2 style="font-size:1.05rem;margin:0 0 4px">خطة الليلة</h2>
      <p class="sub" style="margin:0 0 10px;font-size:.85em">علّم على اللي عملته. مفيش سكور — ده بس عشان تفتكر.</p>
      <div class="seasonlist">
        ${LAST_ITEMS.map((t, i) => `<button class="preprow ${done.includes('l' + i) ? 'on' : ''}" data-last="${i}">
          <span class="prepbox">${done.includes('l' + i) ? '✓' : ''}</span><span>${esc(t)}</span></button>`).join('')}
      </div>
    </div>

    <div class="card pad" style="margin-top:14px">
      <p class="eyebrow">الليالي الوترية</p>
      <h2 style="font-size:1.05rem;margin:4px 0 8px">${odd.join(' · ')}</h2>
      <p class="sub" style="margin:0;font-size:.9em">العشر الأواخر هي وقت التماس ليلة القدر، وأرجى لياليها الليالي الوترية. إحنا مش بنحدد ليلة معينة بيقين، ومش بنقول إن ليلة كذا هي بالظبط — اجتهد في الوتر منها، وخلّي دعاءك لنفسك ولأهلك.</p>
      <div class="seasonlinks">
        <a href="#adhkar">${icon('pray', 17)} الأذكار</a>
        <a href="#pages">${icon('quran', 17)} المصحف</a>
        <a href="#sources">${icon('eye', 17)} المصادر</a>
      </div>
    </div>
  </div>`;

  root.querySelectorAll('[data-last]').forEach((b) => {
    b.onclick = () => {
      const s2 = readState();
      const set = new Set(s2.last[todayKey] || []);
      const id = 'l' + b.dataset.last;
      if (set.has(id)) set.delete(id); else set.add(id);
      s2.last[todayKey] = [...set]; saveState(s2);
      const on = set.has(id);
      b.classList.toggle('on', on);
      b.querySelector('.prepbox').textContent = on ? '✓' : '';
    };
  });
}

export function renderEid(root) {
  ensureCSS();
  const st = readState();
  const todayKey = (S.dateKey ? S.dateKey() : new Date().toISOString().slice(0, 10));
  const done = st.eid[todayKey] || [];
  const s = S.get();
  const quranPages = Object.values((s.quran && s.quran.read) || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const habitsDone = Object.values((s.habits && s.habits.log) || {}).reduce((a, v) => a + (Array.isArray(v) ? v.length : 0), 0);

  root.innerHTML = `
  <div class="wrap season">
    <section class="seasonhero eid">
      <img src="assets/img/eid.webp" alt="" width="1200" height="600" loading="eager">
      <div class="seasonhero-txt">
        <p class="eyebrow">العيد</p>
        <h1>كل سنة وانت طيب</h1>
        <p class="sub">خلّي يوم العيد بسيط وحلو: فرحة، وصلة، وذكرى.</p>
      </div>
    </section>

    <div class="card pad" style="margin-top:14px">
      <h2 style="font-size:1.05rem;margin:0 0 4px">قبل صلاة العيد</h2>
      <p class="sub" style="margin:0 0 8px;font-size:.9em">زكاة الفطر بتُخرج قبل صلاة العيد، ومقدارها بيرجع لجهة الإفتاء في بلدك — إحنا مش بنفتي، وبنحيلك للمصدر الرسمي.</p>
      <a class="btn ghost sm" href="https://www.dar-alifta.org" target="_blank" rel="noopener">${icon('eye', 15)} دار الإفتاء المصرية</a>
    </div>

    <div class="card pad" style="margin-top:14px">
      <h2 style="font-size:1.05rem;margin:0 0 10px">قايمة العيد</h2>
      <div class="seasonlist">
        ${EID_ITEMS.map((t, i) => `<button class="preprow ${done.includes('e' + i) ? 'on' : ''}" data-eid="${i}">
          <span class="prepbox">${done.includes('e' + i) ? '✓' : ''}</span><span>${esc(t)}</span></button>`).join('')}
      </div>
    </div>

    <div class="card pad" style="margin-top:14px">
      <p class="eyebrow">ملخص رحلتك</p>
      <h2 style="font-size:1.05rem;margin:4px 0 10px">اللي سجلته في رمضانك</h2>
      <div class="seasonsum">
        <div><b>${ar(quranPages)}</b><small>صفحة قرآن</small></div>
        <div><b>${ar(habitsDone)}</b><small>عادة سجلتها</small></div>
        <div><b>${ar(Object.keys((st.last) || {}).length)}</b><small>ليلة من العشر</small></div>
      </div>
      <p class="sub" style="margin:10px 0 0;font-size:.8em">${icon('lock', 14)} الأرقام دي عن اللي سجلته انت على جهازك — مش تقييم لعبادتك ولا لمستوى إيمانك.</p>
      <div class="seasonlinks">
        <a href="#journey">${icon('tree', 17)} رحلتي</a>
        <a href="#letter">${icon('lock', 17)} رسالة لنفسك</a>
      </div>
    </div>
  </div>`;

  root.querySelectorAll('[data-eid]').forEach((b) => {
    b.onclick = () => {
      const s2 = readState();
      const set = new Set(s2.eid[todayKey] || []);
      const id = 'e' + b.dataset.eid;
      if (set.has(id)) set.delete(id); else set.add(id);
      s2.eid[todayKey] = [...set]; saveState(s2);
      const on = set.has(id);
      b.classList.toggle('on', on);
      b.querySelector('.prepbox').textContent = on ? '✓' : '';
    };
  });
}

const ARTICLES = [
  {
    id: 'k1', t: 'إزاي تعمل ورد قرآني يكمل معاك',
    d: 'الورد اللي بيكمل هو الصغير الثابت، مش الكبير اللي بيقف بعد أسبوع.',
    body: ['حدد وقت ثابت مربوط بحاجة بتعملها كل يوم — بعد صلاة أو قبل النوم.', 'ابدأ بأقل من طاقتك: صفحة واحدة كفاية في البداية.', 'لو فاتك يوم، كمّل من غير ما تحاول تعوّض كله في يوم واحد.', 'سجّل وردك في تاب المصحف عشان تشوف تراكمك.'],
  },
  {
    id: 'k2', t: 'إزاي تنام بدري وتصحى للفجر',
    d: 'النوم هو الأساس — من غيره مفيش قيام ولا تركيز.',
    body: ['قلّل الشاشة آخر ساعة قبل النوم، وخلّي الموبايل بعيد عن السرير.', 'حدد وقت نوم ثابت، وحتى لو نمت متأخر متغيّرش وقت الصحيان.', 'حط منبّه تاني بعيد عن السرير عشان تضطر تقوم.', 'لو نمت متأخر، خد قيلولة قصيرة بالنهار بدل ما تسهر تعويض.'],
  },
  {
    id: 'k3', t: 'إزاي تقلل الموبايل في رمضان',
    d: 'مش محتاج تمسح التطبيقات — محتاج تقلل الوقت الضايع.',
    body: ['شيل الإشعارات غير المهمة من إعدادات الموبايل.', 'حدد وقتين في اليوم تفتح فيهم السوشيال، والباقي سكّر.', 'سيب الموبايل في أوضة تانية وقت القراءة أو الصلاة.', 'استبدل ١٠ دقايق سكرول بـ١٠ دقايق مشي أو قراءة.'],
  },
  {
    id: 'k4', t: 'إيه اللي جوه رمضانك ومصادره',
    d: 'كل حاجة في التطبيق ليها مصدر مكتوب، ومفيش نص ديني مولّد.',
    body: ['القرآن من Tanzil برخصة CC BY 3.0، وصور المصحف من مصحف المدينة.', 'الأذكار من حصن المسلم، والمرجع الحديثي مذكور لما يكون متأكد.', 'المواقيت محسوبة على جهازك بمعادلات فلكية، مفيش API.', 'الصور الحقيقية مكتوب مصدرها وترخيصها في صفحة «المصادر والتحقق».'],
  },
  {
    id: 'k5', t: 'التفسير والأحاديث — ليه مش موجودين',
    d: 'مش بنكتب نص ديني من عندنا، ولو مصدره مش متحقق مش بنعرضه.',
    body: ['التفسير والأحاديث محتاجة مصدر متحقق ومراجعة قبل النشر.', 'الأذكار الموجودة كلها منقولة حرفيًا من مصدرها.', 'لو عايز ترجع لمصدر، صفحة «المصادر والتحقق» فيها اللينكات.'],
  },
];

export function renderKnowledge(root) {
  ensureCSS();
  root.innerHTML = `
  <div class="wrap season">
    <section class="seasonhero knowledge">
      <img src="assets/img/knowledge.webp" alt="" width="1200" height="600" loading="eager">
      <div class="seasonhero-txt">
        <p class="eyebrow">مكتبة المعرفة</p>
        <h1>حاجات عملية تساعدك</h1>
        <p class="sub">نصائح تنظيم وعادات — مش فتاوى. أي حكم شرعي ارجع فيه لأهل العلم.</p>
      </div>
    </section>
    <div class="seasonarts">
      ${ARTICLES.map((a) => `<details class="card pad seasonart">
        <summary><b>${esc(a.t)}</b><small class="sub">${esc(a.d)}</small></summary>
        <ul class="seasonul">${a.body.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      </details>`).join('')}
    </div>
    <div class="card pad" style="margin-top:14px">
      <p class="sub" style="margin:0;font-size:.85em">${icon('eye', 15)} المصادر الكاملة والتراخيص موجودة في <a href="#sources">المصادر والتحقق</a>.</p>
    </div>
  </div>`;
}
