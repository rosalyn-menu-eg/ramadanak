// نظام المحتوى الديني — الشكل اللي بيحدده البرومبت (القسم ٣٠):
// كل عنصر لازم يكون معاه: النص، المصدر، المرجع، حالة التحقق، وتاريخ المراجعة.
// القاعدة: مفيش أي نص قرآني أو حديث أو تفسير أو فتوى مولّد. العنصر ما بيتنشرش غير لما يكون موثّق.
//
// السجل ده فاضي عن قصد في نسخة الـMVP: لسه مفيش محتوى ديني متحقق مضمّن.
// لما يتحط محتوى (من مصدر مرخّص زي Tanzil للمصحف أو حصن المسلم بتحقيقه)، بيتضاف هنا بالشكل ده:

export const CONTENT_TYPES = {
  quran: 'نص قرآني',
  hadith: 'حديث',
  dua: 'دعاء',
  tafsir: 'تفسير',
  fatwa: 'فتوى',
  article: 'مقال معرفي',
};

export const STATUS = {
  draft: { t: 'مسودة — مش منشورة', c: 'warn' },
  reviewed: { t: 'اتراجع — مستني موافقة', c: 'warn' },
  verified: { t: 'موثّق ومنشور', c: 'ok' },
  rejected: { t: 'مرفوض', c: 'bad' },
};

/**
 * شكل العنصر:
 * {
 *   id: 'unique',
 *   type: 'hadith' | 'dua' | ...,
 *   text: 'النص زي ما هو في المصدر، من غير أي تعديل',
 *   source: 'اسم الكتاب أو الموقع',
 *   reference: 'رقم الصفحة/الحديث/الآية',
 *   status: 'draft' | 'reviewed' | 'verified' | 'rejected',
 *   reviewedAt: 'YYYY-MM-DD',
 *   reviewer: 'مين راجعه',
 *   license: 'رخصة النص',
 *   url: 'لينك المصدر',
 * }
 */
export const REGISTRY = [];

export function byType(type, onlyVerified = true) {
  return REGISTRY.filter((x) => x.type === type && (!onlyVerified || x.status === 'verified'));
}

export function isPublishable(item) {
  return item && item.status === 'verified' && !!item.source && !!item.reference && !!item.reviewedAt;
}

export function card(item) {
  const st = STATUS[item.status] || STATUS.draft;
  return `<article class="card pad" style="margin-bottom:12px">
    <p class="eyebrow">${CONTENT_TYPES[item.type] || ''}</p>
    <p style="margin:8px 0;font-size:1.02em;line-height:1.9">${item.text}</p>
    <p class="sub" style="margin:0;font-size:.84em">المصدر: ${item.source} · المرجع: ${item.reference}</p>
    <p class="sub" style="margin:4px 0 0;font-size:.84em">حالة التحقق: <b>${st.t}</b>${item.reviewedAt ? ` · اتراجع في ${item.reviewedAt}` : ''}</p>
  </article>`;
}

export function emptyState(type) {
  return `<div class="card pad" style="text-align:center">
    <p style="margin:0 0 6px;font-weight:600">${CONTENT_TYPES[type] || 'المحتوى'} — قيد التطوير</p>
    <p class="sub" style="margin:0;font-size:.9em">لسه مفيش ${CONTENT_TYPES[type] || 'محتوى'} متحقق ومصدره موثّق مضمّن في النسخة دي. مش بنكتب أي نص ديني من عندنا، وبنستنى مصدر مرخّص ومراجعة قبل النشر.</p>
  </div>`;
}
