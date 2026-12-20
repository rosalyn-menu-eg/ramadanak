// المحتوى الثابت: الأهداف، العادات، بنك الخير، كتالوج المهام، المزاج، أسئلة التأمل.
// كل النصوص مكتوبة بالعامية المصرية. مفيش أي نص قرآني أو حديث هنا عن قصد.

export const GOALS = [
  { id: 'quran',    t: 'أقرا قرآن بانتظام',            icon: 'book',   cat: 'spirit' },
  { id: 'khatma',   t: 'أخلص ختمة في رمضان',            icon: 'quran',  cat: 'spirit' },
  { id: 'prayer',   t: 'حافظ على الصلوات في وقتها',     icon: 'pray',   cat: 'spirit' },
  { id: 'time',     t: 'أنظّم وقتي وأقلل التسويف',      icon: 'clock',  cat: 'mind' },
  { id: 'social',   t: 'أقلل السوشيال ميديا',           icon: 'phone',  cat: 'mind' },
  { id: 'sleep',    t: 'أنظّم نومي',                    icon: 'moon',   cat: 'body' },
  { id: 'sport',    t: 'أتحرك رياضة خفيفة',             icon: 'walk',   cat: 'body' },
  { id: 'family',   t: 'أقعد وقت أطول مع العيلة',       icon: 'home',   cat: 'family' },
  { id: 'kind',     t: 'أعمل حاجة خير كل يوم',          icon: 'heart',  cat: 'kind' },
  { id: 'habit',    t: 'أكوّن عادة جديدة',              icon: 'star',   cat: 'mind' },
  { id: 'work',     t: 'أخلص شغلي من غير تأجيل',        icon: 'work',   cat: 'mind' },
  { id: 'reflect',  t: 'أكتب تأمل قصير كل يوم',         icon: 'pen',    cat: 'mind' },
];

export const HABITS_DEFAULT = [
  { id: 'quran',    t: 'ورد القرآن',           icon: 'book' },
  { id: 'walk',     t: 'مشي أو حركة خفيفة',     icon: 'walk' },
  { id: 'water',    t: 'شرب مياه كفاية بعد الفطار', icon: 'drop' },
  { id: 'sleep',    t: 'نوم منظم',              icon: 'moon' },
  { id: 'screen',   t: 'قللت الموبايل',          icon: 'phone' },
  { id: 'family',   t: 'كلمت حد من العيلة',      icon: 'home' },
  { id: 'learn',    t: 'اتعلمت حاجة جديدة',      icon: 'bulb' },
  { id: 'journal',  t: 'كتبت تأملي',             icon: 'pen' },
  { id: 'organize', t: 'رتّبت يومي',             icon: 'clock' },
  { id: 'kind',     t: 'عملت حاجة طيبة',         icon: 'heart' },
];

export const KINDNESS = [
  { id: 'k01', t: 'اسأل حد كبير في العيلة: عامل إيه؟ واسمع له من غير ما تقاطع', cat: 'family' },
  { id: 'k02', t: 'ابعت رسالة شكر لحد ساعدك السنة اللي فاتت', cat: 'free' },
  { id: 'k03', t: 'ساعد حد في الشغل من غير ما تطلب منه حاجة', cat: 'work' },
  { id: 'k04', t: 'اشترى كيس طبي على الصيدلية وحطه في صندوق المسجد', cat: 'give' },
  { id: 'k05', t: 'شيل زبالة من الشارع قدام بيتك وانت نازل', cat: 'community' },
  { id: 'k06', t: 'سامح حد زعّلك وابعت له رسالة بسيطة', cat: 'free' },
  { id: 'k07', t: 'ساعد حد في حمل شنط أو يعدّي الشارع', cat: 'free' },
  { id: 'k08', t: 'اتصل بخالتك أو عمتك اللي بتنساها', cat: 'family' },
  { id: 'k09', t: 'حط جزء من فطارك لجارك', cat: 'give' },
  { id: 'k10', t: 'قول كلمة حلوة لبابا وماما النهارده', cat: 'family' },
  { id: 'k11', t: 'ساعد أمك في المطبخ من غير ما تطلب', cat: 'family' },
  { id: 'k12', t: 'علم حد حاجة بتعرفها مجانًا (مهارة، مذاكرة، شغل)', cat: 'free' },
  { id: 'k13', t: 'تبرع بحاجة مش محتاجها لحد محتاجها فعلاً', cat: 'give' },
  { id: 'k14', t: 'شجّع حد يذاكر أو يكمل شغله', cat: 'community' },
  { id: 'k15', t: 'اطبخ أكلة زيادة ووزعها على حد لوحده', cat: 'give' },
  { id: 'k16', t: 'اسأل زميل جديد في الشغل أو الكلية لو محتاج حاجة', cat: 'work' },
  { id: 'k17', t: 'صلّح حاجة صغيرة في البيت من غير ما حد يطلب', cat: 'family' },
  { id: 'k18', t: 'ادعي لحد في سرك بالحاجة اللي هو محتاجها', cat: 'free' },
  { id: 'k19', t: 'ابعت لصاحبك القديم اللي بقالك زمان ما كلمتوش', cat: 'free' },
  { id: 'k20', t: 'حافظ على صلة الرحم بمكالمة واحدة بس', cat: 'family' },
  { id: 'k21', t: 'شارك معلومة مفيدة في جروب ناس محتاجينها', cat: 'community' },
  { id: 'k22', t: 'سيب مكانك في المواصلات لحد كبير أو تعبان', cat: 'community' },
  { id: 'k23', t: 'اطعم عصفور أو قطة ميه وأكل', cat: 'free' },
  { id: 'k24', t: 'اشكر عامل النظافة أو سواق الميكروباص بكلمة حقيقية', cat: 'community' },
  { id: 'k25', t: 'جهّز فطار صغير لجارك اللي لوحده', cat: 'give' },
  { id: 'k26', t: 'ساعد ابن أو بنت أخوك في واجب أو مشروع', cat: 'family' },
  { id: 'k27', t: 'ادعو حد يتفطر معاك بدل ما ياكل لوحده', cat: 'give' },
  { id: 'k28', t: 'خليك ساكت بدل ما ترد بكلمة تجرح حد', cat: 'free' },
  { id: 'k29', t: 'وزّع مياه أو تمر على الناس في الشارع قبل المغرب', cat: 'give' },
  { id: 'k30', t: 'شارك في تنظيم إفطار في المسجد أو الجمعية', cat: 'community' },
];

export const KINDNESS_CATS = {
  free: 'بدون فلوس', family: 'العيلة', community: 'الناس والشارع', work: 'الشغل', give: 'عطاء ومشاركة',
};

export const MOODS = [
  { id: 'happy',   t: 'سعيد',        icon: 'smile' },
  { id: 'calm',    t: 'هادي',        icon: 'leaf' },
  { id: 'excited', t: 'متحمس',       icon: 'spark' },
  { id: 'tired',   t: 'مرهق',        icon: 'battery' },
  { id: 'stressed',t: 'مضغوط',       icon: 'cloud' },
  { id: 'rest',    t: 'محتاج راحة',  icon: 'bed' },
];

export const JOURNAL_Q = [
  { id: 'day',   q: 'كان يومك عامل إزاي؟' },
  { id: 'best',  q: 'إيه أحسن حاجة حصلت النهارده؟' },
  { id: 'better',q: 'إيه الحاجة اللي نفسك تحسنها بكرة؟' },
  { id: 'thank', q: 'إيه الحاجة اللي ممتن ليها؟' },
];

export const CRASH_REASONS = [
  { id: 'late',    t: 'صحيت متأخر',                icon: 'clock' },
  { id: 'work',    t: 'عندي شغل زيادة',            icon: 'work' },
  { id: 'tired',   t: 'مرهق ومحتاج أرتاح',         icon: 'battery' },
  { id: 'errand',  t: 'عندي مشوار مفاجئ',          icon: 'pin' },
  { id: 'family',  t: 'مسؤوليات عائلية',           icon: 'home' },
  { id: 'limited', t: 'وقتي النهارده محدود',        icon: 'hourglass' },
];

export const CATS = {
  spirit: { t: 'روحاني',     c: 'var(--c-spirit)' },
  body:   { t: 'جسم',        c: 'var(--c-body)' },
  mind:   { t: 'نفسي',       c: 'var(--c-mind)' },
  work:   { t: 'شغل ودراسة', c: 'var(--c-work)' },
  family: { t: 'عيلة',       c: 'var(--c-family)' },
  kind:   { t: 'خير',        c: 'var(--c-kind)' },
  rest:   { t: 'راحة',       c: 'var(--c-rest)' },
};

// كتالوج المهام: كل مهمة ليها مدة، فئة، ووقت مناسب (فترات)
export const TASK_CATALOG = [
  { id: 'quran',     t: 'ورد القرآن',              min: 20, cat: 'spirit', slots: ['fajr','morning','night'], goal: 'quran' },
  { id: 'quran2',    t: 'ورد القرآن (تكملة)',      min: 15, cat: 'spirit', slots: ['night','afternoon'],  goal: 'khatma' },
  { id: 'duha',      t: 'صلاة الضحى',              min: 10, cat: 'spirit', slots: ['morning'],           goal: 'prayer' },
  { id: 'dhikr',     t: 'أذكار الصباح',            min: 5,  cat: 'spirit', slots: ['fajr','morning'],    goal: 'prayer' },
  { id: 'dhikr2',    t: 'أذكار المساء',            min: 5,  cat: 'spirit', slots: ['asr','maghrib'],     goal: 'prayer' },
  { id: 'taraweeh',  t: 'التراويح',                min: 45, cat: 'spirit', slots: ['isha'],              goal: 'prayer' },
  { id: 'tahajjud',  t: 'قيام آخر الليل',          min: 20, cat: 'spirit', slots: ['night'],             goal: 'prayer' },
  { id: 'walk',      t: 'مشي نص ساعة',             min: 30, cat: 'body',   slots: ['afternoon','isha'],  goal: 'sport' },
  { id: 'stretch',   t: 'تمدد وحركة خفيفة',        min: 10, cat: 'body',   slots: ['morning','afternoon'], goal: 'sport' },
  { id: 'water',     t: 'مياه كفاية بين الفطار والسحور', min: 5, cat: 'body', slots: ['maghrib','isha'], goal: 'sport' },
  { id: 'sleep',     t: 'نوم بدري',                min: 0,  cat: 'rest',   slots: ['night'],             goal: 'sleep' },
  { id: 'nap',       t: 'قيلولة قصيرة',            min: 20, cat: 'rest',   slots: ['afternoon'],         goal: 'sleep' },
  { id: 'focus',     t: 'جلسة شغل مركّز',          min: 50, cat: 'work',   slots: ['morning','afternoon'], goal: 'work' },
  { id: 'focus2',    t: 'جلسة شغل تانية',          min: 50, cat: 'work',   slots: ['morning','afternoon'], goal: 'time' },
  { id: 'review',    t: 'راجع خطة بكرة',           min: 10, cat: 'work',   slots: ['isha','night'],      goal: 'time' },
  { id: 'study',     t: 'مذاكرة',                  min: 45, cat: 'work',   slots: ['morning','afternoon'], goal: 'work' },
  { id: 'family',    t: 'قعدة مع العيلة',          min: 30, cat: 'family', slots: ['maghrib','isha'],    goal: 'family' },
  { id: 'call',      t: 'كلمة مع حد من العيلة',    min: 10, cat: 'family', slots: ['afternoon','isha'],  goal: 'family' },
  { id: 'kind',      t: 'عمل خير اليوم',           min: 10, cat: 'kind',   slots: ['afternoon','maghrib','isha'], goal: 'kind' },
  { id: 'journal',   t: 'تأمل مكتوب',              min: 10, cat: 'mind',   slots: ['isha','night'],      goal: 'reflect' },
  { id: 'detox',     t: 'ساعة من غير موبايل',      min: 60, cat: 'mind',   slots: ['afternoon','isha'],  goal: 'social' },
  { id: 'read',      t: 'قراية كتاب',              min: 25, cat: 'mind',   slots: ['afternoon','night'], goal: 'habit' },
  { id: 'plan',      t: 'رتّب يومك',               min: 10, cat: 'mind',   slots: ['fajr','night'],      goal: 'time' },
];

export const SLOTS = [
  { id: 'night',     t: 'آخر الليل',      hint: 'قبل الفجر' },
  { id: 'fajr',      t: 'بعد الفجر',      hint: 'لحد الشروق' },
  { id: 'morning',   t: 'الصبح',          hint: 'من الشروق للظهر' },
  { id: 'afternoon', t: 'بعد الضهر',      hint: 'من الظهر للعصر' },
  { id: 'asr',       t: 'العصر',          hint: 'من العصر للمغرب' },
  { id: 'maghrib',   t: 'الفطار',         hint: 'من المغرب للعشاء' },
  { id: 'isha',      t: 'بعد العشاء',     hint: 'لحد نص الليل' },
  { id: 'preNight',  t: 'قبل النوم',      hint: 'آخر اليوم' },
];

export const INTENSITY = {
  light:     { t: 'خفيف',   max: 3, minPer: 20 },
  balanced:  { t: 'متوازن', max: 5, minPer: 35 },
  intensive: { t: 'مركّز',  max: 7, minPer: 50 },
};

export const BANNERS = {
  fajr:      { f: 'banner-fajr',      t: 'الفجر',      line: 'قبل الفجر.. الدنيا هادية والوقت ليك لوحدك.' },
  morning:   { f: 'banner-morning',   t: 'الصبح',      line: 'صباح الخير. ابدأ بحاجة صغيرة وخلّيها تكبر.' },
  afternoon: { f: 'banner-afternoon', t: 'بعد الضهر',  line: 'نص اليوم. خد نفس وكمّل من غير ما تحرق نفسك.' },
  maghrib:   { f: 'banner-maghrib',   t: 'قبل المغرب', line: 'فاضل شوية على الفطار. اهدى واشكر.' },
  isha:      { f: 'banner-isha',      t: 'بعد العشا',  line: 'اليوم قرب يخلص. اقفل حاجة واحدة تحبها.' },
};

export function bannerKey(min) {
  if (min < 5 * 60) return 'fajr';
  if (min < 12 * 60) return 'morning';
  if (min < 16 * 60 + 30) return 'afternoon';
  if (min < 19 * 60) return 'maghrib';
  return 'isha';
}
