// القبلة والإمساكية — القبلة بحساب اتجاه الكعبة + بوصلة الجهاز (لو متاحة)، والإمساكية جدول الشهر.
import * as S from './store.js';
import { icon } from './icons.js';
import { esc, toast } from './ui.js';
import { prayerTimes, CITIES, fmt, PRAYER_LABELS } from './prayer.js';

const BN = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
function ar(n) { return String(n).split('').map((c) => BN[+c] || c).join(''); }

const KAABA = { lat: 21.4224779, lng: 39.8251832 };
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function ensureCSS() {
  if (document.getElementById('qiCSS')) return;
  const l = document.createElement('link');
  l.id = 'qiCSS'; l.rel = 'stylesheet'; l.href = 'assets/css/qibla-imsakiya.css';
  document.head.appendChild(l);
}

function cityOf() {
  const s = S.get();
  return CITIES.find((c) => c.id === s.profile.city) || CITIES[0];
}

// زاوية القبلة من الشمال (great-circle bearing)
export function qiblaBearing(lat, lng) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const φ1 = toRad(lat), φ2 = toRad(KAABA.lat);
  const Δλ = toRad(KAABA.lng - lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

export function renderQibla(root, repaint) {
  ensureCSS();
  const city = cityOf();
  let heading = null;      // اتجاه الجهاز من الشمال
  let listening = false;
  const bearing = qiblaBearing(city.lat, city.lng);

  const draw = () => {
    const diff = heading === null ? null : ((bearing - heading) + 360) % 360;
    root.innerHTML = `
    <div class="wrap" style="max-width:640px;padding-top:20px">
      <div style="display:flex;align-items:center;gap:8px">
        <a class="btn icon" href="#worship" aria-label="رجوع">${icon('chev', 18)}</a>
        <div style="flex:1">
          <h1 style="font-size:1.35rem;margin:0">القبلة</h1>
          <p class="sub" style="margin:2px 0 0;font-size:.82em">اتجاه الكعبة من ${esc(city.ar)}</p>
        </div>
      </div>

      <div class="card pad" style="margin-top:16px;text-align:center">
        <div class="qdial">
          <div class="qring" id="qRing" style="transform:rotate(${heading === null ? 0 : -heading}deg)">
            <span class="qn">ش</span><span class="qe">ق</span><span class="qs">ج</span><span class="qw">غ</span>
            <div class="qneedle" style="transform:rotate(${bearing}deg)"><span class="qtip"></span></div>
          </div>
        </div>
        <p style="margin:14px 0 4px;font-size:1.05rem"><b>${ar(Math.round(bearing))}°</b> من الشمال</p>
        <p class="sub" style="margin:0;font-size:.84em">${heading === null ? 'البوصلة مش شغالة دلوقتي — استخدم الرقم ده مع أي بوصلة، أو جرّب تشغيلها من الزر تحت.' : `اتجاه جهازك ${ar(Math.round(heading))}° · ${diff !== null && (diff < 10 || diff > 350) ? 'انت قريب من القبلة ✓' : 'لف الجهاز لحد ما السهم يطلع لفوق'}`}</p>
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px">
          <button class="btn sm" id="qStart">${icon('pray', 16)} شغّل البوصلة</button>
          <button class="btn ghost sm" id="qGeo">استخدم موقعي الحالي</button>
        </div>
        <p class="sub" style="margin:14px 0 0;font-size:.76em;text-align:start">${icon('lock', 14)} الرقم محسوب من إحداثيات ${esc(city.ar)} (${city.lat.toFixed(3)}, ${city.lng.toFixed(3)}) لموقع الكعبة. دقة البوصلة في الموبايل بتتأثر بالمعادن والمغناطيسية — لو الرقم مش ثابت، اعتمد على الرقم المكتوب مش على حركة السهم. ده مش بديل عن ملاحظة اتجاه المسجد.</p>
      </div>
    </div>`;

    const ring = root.querySelector('#qRing');
    if (heading !== null) ring.style.transform = `rotate(${-heading}deg)`;

    root.querySelector('#qStart').onclick = async () => {
      try {
        if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
          const res = await DeviceOrientationEvent.requestPermission();
          if (res !== 'granted') { toast('محتاج إذن البوصلة من إعدادات المتصفح'); return; }
        }
        if (!('DeviceOrientationEvent' in window)) { toast('الجهاز ده مفيهوش بوصلة'); return; }
        if (listening) { toast('البوصلة شغالة بالفعل'); return; }
        listening = true;
        window.addEventListener('deviceorientationabsolute', onOrient, true);
        window.addEventListener('deviceorientation', onOrient, true);
        toast('البوصلة شغالة — حرّك الجهاز على شكل ٨ لو الرقم مش ثابت');
      } catch (e) { toast('مش قادر أشغّل البوصلة على الجهاز ده'); }
    };

    root.querySelector('#qGeo').onclick = () => {
      if (!navigator.geolocation) { toast('الجهاز مش بيدعم تحديد الموقع'); return; }
      navigator.geolocation.getCurrentPosition((pos) => {
        const b = qiblaBearing(pos.coords.latitude, pos.coords.longitude);
        const el = root.querySelector('.card.pad p b');
        if (el) el.textContent = ar(Math.round(b)) + '°';
        const needle = root.querySelector('.qneedle');
        if (needle) needle.style.transform = `rotate(${b}deg)`;
        toast('اتحسبت من موقعك الحالي');
      }, () => toast('مش قادر أجيب موقعك — اتأكد من إذن الموقع'), { enableHighAccuracy: true, timeout: 10000 });
    };
  };

  function onOrient(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = (360 - e.alpha) % 360;
    if (h === null) return;
    heading = h;
    const ring = root.querySelector('#qRing');
    if (ring) ring.style.transform = `rotate(${-heading}deg)`;
    const lbl = root.querySelector('.card.pad p.sub');
    if (lbl) {
      const diff = ((bearing - heading) + 360) % 360;
      lbl.textContent = `اتجاه جهازك ${ar(Math.round(heading))}° · ${(diff < 10 || diff > 350) ? 'انت قريب من القبلة ✓' : 'لف الجهاز لحد ما السهم يطلع لفوق'}`;
    }
  }

  draw();
}

/* ---------------- الإمساكية ---------------- */

export function renderImsakiya(root, repaint) {
  ensureCSS();
  const s = S.get();
  const city = cityOf();
  const start = new Date(s.ramadan.start + 'T12:00:00');
  const days = 30;
  const rows = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const t = prayerTimes(d, city.lat, city.lng, s.ramadan.method, { cc: city.cc, per: s.ramadan.per || {} });
    const imsak = t.fajr - 10;
    rows.push({ i: i + 1, d, t, imsak });
  }

  root.innerHTML = `
  <div class="wrap" style="max-width:820px;padding-top:20px">
    <div style="display:flex;align-items:center;gap:8px" class="noprint">
      <a class="btn icon" href="#worship" aria-label="رجوع">${icon('chev', 18)}</a>
      <div style="flex:1">
        <h1 style="font-size:1.35rem;margin:0">الإمساكية</h1>
        <p class="sub" style="margin:2px 0 0;font-size:.82em">${esc(city.ar)} · رمضان ${ar(1448)}هـ</p>
      </div>
      <button class="btn sm" id="imsPrint">${icon('list', 16)} اطبع</button>
    </div>

    <div class="card pad" style="margin-top:14px">
      <p class="sub" style="margin:0;font-size:.84em">المواقيت محسوبة على الجهاز بطريقة الهيئة المصرية العامة للمساحة لـ ${esc(city.ar)}. <b>الإمساك = الفجر − ١٠ دقايق</b> (احتياط). الأرقام تقديرية حسابيًا، والمواقيت الرسمية بتأكدها دار الإفتاء كل يوم.</p>
    </div>

    <div class="imslist">
      ${rows.map((r) => `
        <details class="imsrow">
          <summary>
            <span class="imsday">${ar(r.i)} رمضان</span>
            <span class="imskv"><small>الإمساك</small><b>${fmt(r.imsak)}</b></span>
            <span class="imskv iftar"><small>المغرب</small><b>${fmt(r.t.maghrib)}</b></span>
          </summary>
          <div class="imsmore">
            <span><small>الفجر</small> ${fmt(r.t.fajr)}</span>
            <span><small>الشروق</small> ${fmt(r.t.sunrise)}</span>
            <span><small>الظهر</small> ${fmt(r.t.dhuhr)}</span>
            <span><small>العصر</small> ${fmt(r.t.asr)}</span>
            <span><small>العشاء</small> ${fmt(r.t.isha)}</span>
            <span><small>الميلادي</small> ${ar(r.d.getDate())} ${MONTHS[r.d.getMonth()]}</span>
          </div>
        </details>`).join('')}
    </div>

    <div class="imswrap">
      <table class="imstbl">
        <thead><tr>
          <th>رمضان</th><th>الميلادي</th><th>الإمساك</th><th>الفجر</th><th>الشروق</th><th>الظهر</th><th>العصر</th><th>المغرب</th><th>العشاء</th>
        </tr></thead>
        <tbody>
          ${rows.map((r) => `<tr>
            <td>${ar(r.i)}</td>
            <td dir="ltr">${ar(r.d.getDate())} ${MONTHS[r.d.getMonth()]}</td>
            <td>${fmt(r.imsak)}</td><td>${fmt(r.t.fajr)}</td><td>${fmt(r.t.sunrise)}</td>
            <td>${fmt(r.t.dhuhr)}</td><td>${fmt(r.t.asr)}</td>
            <td class="imsif"><b>${fmt(r.t.maghrib)}</b></td><td>${fmt(r.t.isha)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <p class="sub noprint" style="margin:14px 0 0;font-size:.78em">المغرب هو وقت الإفطار. الجدول ٣٠ يوم من ${ar(start.getDate())} ${MONTHS[start.getMonth()]} — لو الشهر ٢٩ يوم هتلاقي آخر يوم زيادة.</p>
  </div>`;

  root.querySelector('#imsPrint').onclick = () => window.print();
}
