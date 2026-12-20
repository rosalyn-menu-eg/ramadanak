// حساب مواقيت الصلاة محليًا — معادلات فلكية قياسية، من غير أي API خارجي.
// المرجع: الخوارزمية الفلكية المعروفة (Sun position / hour angle) المستخدمة في معظم حاسبات المواقيت.
// طرق الحساب الشائعة: الهيئة المصرية العامة للمساحة (EGSA)، رابطة العالم الإسلامي (MWL)، أم القرى، كراتشي، ISNA.

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

const sin = (d) => Math.sin(d * D2R);
const cos = (d) => Math.cos(d * D2R);
const tan = (d) => Math.tan(d * D2R);
const asin = (x) => R2D * Math.asin(x);
const acos = (x) => R2D * Math.acos(x);
const atan2 = (y, x) => R2D * Math.atan2(y, x);
const fix = (a, b) => { const r = a - b * Math.floor(a / b); return r < 0 ? r + b : r; };
const fixAngle = (a) => fix(a, 360);
const fixHour = (a) => fix(a, 24);

export const METHODS = {
  egsa:      { id: 'egsa',      name: 'الهيئة المصرية العامة للمساحة', fajr: 19.5, isha: 17.5, ishaMin: 90, asr: 1, note: 'الطريقة الرسمية في مصر' },
  mwl:       { id: 'mwl',       name: 'رابطة العالم الإسلامي',          fajr: 18,   isha: 17,   ishaMin: 90, asr: 1, note: 'شائعة في أوروبا وأمريكا' },
  ummalqura: { id: 'ummalqura', name: 'أم القرى (مكة)',                 fajr: 18.5, isha: 0,    ishaMin: 90, asr: 1, note: 'السعودية — العشاء بعد المغرب ٩٠ دقيقة' },
  karachi:   { id: 'karachi',   name: 'جامعة العلوم الإسلامية — كراتشي', fajr: 18,   isha: 18,   ishaMin: 0,  asr: 1, note: 'شائعة في جنوب آسيا' },
  isna:      { id: 'isna',      name: 'الجمعية الإسلامية لأمريكا الشمالية', fajr: 15, isha: 15,  ishaMin: 0,  asr: 1, note: 'شائعة في أمريكا' },
  hanafi:    { id: 'hanafi',    name: 'الهيئة المصرية — مذهب الحنفي (عصر متأخر)', fajr: 19.5, isha: 17.5, ishaMin: 90, asr: 2, note: 'العصر بظل مضاعف' },
};

export const CITIES = [
  { id: 'cairo',      name: 'القاهرة',        ar: 'القاهرة',        lat: 30.0444, lng: 31.2357, cc: 'EG' },
  { id: 'giza',       name: 'الجيزة',         ar: 'الجيزة',         lat: 30.0131, lng: 31.2089, cc: 'EG' },
  { id: 'alexandria', name: 'الإسكندرية',     ar: 'الإسكندرية',     lat: 31.2001, lng: 29.9187, cc: 'EG' },
  { id: 'mansoura',   name: 'المنصورة',       ar: 'المنصورة',       lat: 31.0409, lng: 31.3785, cc: 'EG' },
  { id: 'tanta',      name: 'طنطا',           ar: 'طنطا',           lat: 30.7865, lng: 31.0004, cc: 'EG' },
  { id: 'zagazig',    name: 'الزقازيق',       ar: 'الزقازيق',       lat: 30.5877, lng: 31.5020, cc: 'EG' },
  { id: 'fayoum',     name: 'الفيوم',         ar: 'الفيوم',         lat: 29.3084, lng: 30.8428, cc: 'EG' },
  { id: 'benisuef',   name: 'بني سويف',       ar: 'بني سويف',       lat: 29.0661, lng: 31.0994, cc: 'EG' },
  { id: 'minya',      name: 'المنيا',         ar: 'المنيا',         lat: 28.1099, lng: 30.7503, cc: 'EG' },
  { id: 'asyut',      name: 'أسيوط',          ar: 'أسيوط',          lat: 27.1809, lng: 31.1837, cc: 'EG' },
  { id: 'sohag',      name: 'سوهاج',          ar: 'سوهاج',          lat: 26.5591, lng: 31.6957, cc: 'EG' },
  { id: 'qena',       name: 'قنا',            ar: 'قنا',            lat: 26.1551, lng: 32.7160, cc: 'EG' },
  { id: 'luxor',      name: 'الأقصر',         ar: 'الأقصر',         lat: 25.6872, lng: 32.6396, cc: 'EG' },
  { id: 'aswan',      name: 'أسوان',          ar: 'أسوان',          lat: 24.0889, lng: 32.8998, cc: 'EG' },
  { id: 'hurghada',   name: 'الغردقة',        ar: 'الغردقة',        lat: 27.2579, lng: 33.8116, cc: 'EG' },
  { id: 'sharm',      name: 'شرم الشيخ',      ar: 'شرم الشيخ',      lat: 27.9158, lng: 34.3300, cc: 'EG' },
  { id: 'portsaid',   name: 'بورسعيد',        ar: 'بورسعيد',        lat: 31.2653, lng: 32.3019, cc: 'EG' },
  { id: 'ismailia',   name: 'الإسماعيلية',    ar: 'الإسماعيلية',    lat: 30.5965, lng: 32.2715, cc: 'EG' },
  { id: 'suez',       name: 'السويس',         ar: 'السويس',         lat: 29.9668, lng: 32.5498, cc: 'EG' },
  { id: 'damietta',   name: 'دمياط',          ar: 'دمياط',          lat: 31.4165, lng: 31.8133, cc: 'EG' },
  { id: 'kafrelsheikh', name: 'كفر الشيخ',    ar: 'كفر الشيخ',      lat: 31.1107, lng: 30.9388, cc: 'EG' },
  { id: 'damanhour',  name: 'دمنهور',         ar: 'دمنهور',         lat: 31.0341, lng: 30.4682, cc: 'EG' },
  { id: 'banha',      name: 'بنها',           ar: 'بنها',           lat: 30.4660, lng: 31.1848, cc: 'EG' },
  { id: 'matrouh',    name: 'مرسى مطروح',     ar: 'مرسى مطروح',     lat: 31.3543, lng: 27.2373, cc: 'EG' },
  { id: 'arish',      name: 'العريش',         ar: 'العريش',         lat: 31.1316, lng: 33.7984, cc: 'EG' },
  { id: 'riyadh',     name: 'الرياض',         ar: 'الرياض',         lat: 24.7136, lng: 46.6753, cc: 'SA' },
  { id: 'jeddah',     name: 'جدة',            ar: 'جدة',            lat: 21.4858, lng: 39.1925, cc: 'SA' },
  { id: 'makkah',     name: 'مكة المكرمة',    ar: 'مكة المكرمة',    lat: 21.3891, lng: 39.8579, cc: 'SA' },
  { id: 'dubai',      name: 'دبي',            ar: 'دبي',            lat: 25.2048, lng: 55.2708, cc: 'AE' },
  { id: 'doha',       name: 'الدوحة',         ar: 'الدوحة',         lat: 25.2854, lng: 51.5310, cc: 'QA' },
  { id: 'kuwait',     name: 'الكويت',         ar: 'الكويت',         lat: 29.3759, lng: 47.9774, cc: 'KW' },
  { id: 'amman',      name: 'عمّان',          ar: 'عمّان',          lat: 31.9454, lng: 35.9284, cc: 'JO' },
  { id: 'london',     name: 'لندن',           ar: 'لندن',           lat: 51.5072, lng: -0.1276, cc: 'GB' },
  { id: 'berlin',     name: 'برلين',          ar: 'برلين',          lat: 52.5200, lng: 13.4050, cc: 'DE' },
];

// توقيت مصر: توقيت شتوي +2، وتوقيت صيفي من آخر جمعة في أبريل لآخر خميس في أكتوبر (قاعدة ٢٠٢٣).
function lastWeekdayOfMonth(year, month, weekday) {
  const d = new Date(Date.UTC(year, month, 0));
  const diff = (d.getUTCDay() - weekday + 7) % 7;
  return d.getUTCDate() - diff;
}

export function egyptOffset(date) {
  const y = date.getFullYear();
  const startDay = lastWeekdayOfMonth(y, 4, 5); // آخر جمعة في أبريل
  const endDay = lastWeekdayOfMonth(y, 10, 4);  // آخر خميس في أكتوبر
  const start = new Date(y, 3, startDay, 0, 0, 0);
  const end = new Date(y, 9, endDay, 24, 0, 0);
  return date >= start && date < end ? 3 : 2;
}

export function offsetFor(cc, date) {
  if (cc === 'EG') return egyptOffset(date);
  const map = { SA: 3, AE: 4, QA: 3, KW: 3, JO: 3, GB: 0, DE: 1 };
  return map[cc] ?? 2;
}

function julian(y, m, d) {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
}

function sunPosition(jd) {
  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * sin(g) + 0.020 * sin(2 * g));
  const e = 23.439 - 0.00000036 * D;
  const RA = fixHour(atan2(cos(e) * sin(L), cos(L)) / 15);
  const eqt = q / 15 - RA;
  const decl = asin(sin(e) * sin(L));
  return { decl, eqt };
}

// زاوية الساعة لارتفاع معين تحت الأفق (بالدرجات)
function hourAngle(angle, lat, decl) {
  const c = (-sin(angle) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
  if (c > 1) return NaN; // الشمس ما بتوصلش للارتفاع ده (مناطق قطبية)
  if (c < -1) return NaN;
  return acos(c) / 15;
}

function asrHourAngle(factor, lat, decl) {
  const angle = -atan2(1, factor + tan(Math.abs(lat - decl)));
  return hourAngle(angle, lat, decl);
}

function toHM(h, offsetMinutes = 0) {
  if (!isFinite(h)) return null;
  let t = Math.round(h * 60) + offsetMinutes;
  t = ((t % 1440) + 1440) % 1440;
  return t; // دقايق من منتصف الليل
}

export function fmt(min) {
  if (min == null) return '—';
  const h24 = Math.floor(min / 60) % 24;
  const m = min % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'ص' : 'م'}`;
}

export function fmt24(min) {
  if (min == null) return '—';
  return `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
}

/**
 * مواقيت يوم واحد.
 * @returns {{fajr:number,sunrise:number,dhuhr:number,asr:number,maghrib:number,isha:number,method:string,offset:number}}
 * القيم بالدقايق من منتصف الليل بالتوقيت المحلي للمدينة.
 */
export function prayerTimes(date, lat, lng, methodId = 'egsa', adj = {}) {
  const method = METHODS[methodId] || METHODS.egsa;
  const tz = offsetFor(adj.cc || 'EG', date);
  const jd = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) - lng / (15 * 24);
  const { decl, eqt } = sunPosition(jd);

  const dhuhr = 12 + tz - lng / 15 - eqt;
  const sunrise = dhuhr - hourAngle(0.833, lat, decl);
  const maghrib = dhuhr + hourAngle(0.833, lat, decl);
  const fajr = dhuhr - hourAngle(method.fajr, lat, decl);
  let isha;
  if (method.isha > 0) isha = dhuhr + hourAngle(method.isha, lat, decl);
  else isha = maghrib + (method.ishaMin || 90) / 60;
  const asr = dhuhr + asrHourAngle(method.asr, lat, decl);

  const per = adj.per || {};
  return {
    fajr: toHM(fajr, per.fajr || 0),
    sunrise: toHM(sunrise, per.sunrise || 0),
    dhuhr: toHM(dhuhr + 1 / 60, per.dhuhr || 0), // دقيقة احتياط بعد الزوال
    asr: toHM(asr, per.asr || 0),
    maghrib: toHM(maghrib, per.maghrib || 0),
    isha: toHM(isha, per.isha || 0),
    method: method.id,
    offset: tz,
  };
}

export const PRAYER_LABELS = {
  fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء',
};

/** الصلاة الجاية من وقت معين (دقايق من منتصف الليل) */
export function nextPrayer(times, nowMin) {
  const order = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  for (const k of order) {
    if (times[k] != null && times[k] > nowMin) return { key: k, at: times[k] };
  }
  return { key: 'fajr', at: times.fajr + 1440, tomorrow: true };
}

export function minutesNow(d = new Date()) {
  return d.getHours() * 60 + d.getMinutes();
}

export function humanLeft(mins) {
  if (mins < 0) mins += 1440;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h <= 0) return `${m} دقيقة`;
  if (m === 0) return `${h} ساعة`;
  return `${h} ساعة و${m} دقيقة`;
}
