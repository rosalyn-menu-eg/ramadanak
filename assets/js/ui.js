// أدوات واجهة مشتركة
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<span role="status" aria-live="polite"></span>';
    document.body.appendChild(t);
  }
  const sp = t.querySelector('span');
  sp.textContent = msg;
  t.classList.add('on');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('on'), 2600);
}

export function openSheet(html, onMount) {
  let sh = document.querySelector('.sheet');
  if (!sh) {
    sh = document.createElement('div');
    sh.className = 'sheet';
    sh.innerHTML = '<div class="bd" data-close></div><div class="pnl" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(sh);
    sh.querySelector('[data-close]').onclick = () => closeSheet();
  }
  const pnl = sh.querySelector('.pnl');
  pnl.innerHTML = `<button class="btn icon close" data-close aria-label="إغلاق">${'✕'}</button>${html}`;
  pnl.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => closeSheet()));
  sh.hidden = false;
  document.body.style.overflow = 'hidden';
  const first = pnl.querySelector('button, input, select, textarea, a');
  if (first) setTimeout(() => first.focus(), 60);
  sh._esc = (e) => { if (e.key === 'Escape') closeSheet(); };
  document.addEventListener('keydown', sh._esc);
  if (onMount) onMount(pnl);
  return pnl;
}

export function closeSheet() {
  const sh = document.querySelector('.sheet');
  if (!sh) return;
  sh.hidden = true;
  document.body.style.overflow = '';
  if (sh._esc) document.removeEventListener('keydown', sh._esc);
}

export function ring(pct, size = 84) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" aria-hidden="true">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--line)" stroke-width="8"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--gold)" stroke-width="8"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}"/>
    </svg>
    <div class="val">${pct}%</div></div>`;
}
