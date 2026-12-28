const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
/** Escape any value before it joins an HTML string. */
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => map[c]);
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const when = (test, html) => (test ? (typeof html === 'function' ? html() : html) : '');
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export function debounce(fn, ms) {
  let t;
  const run = (...a) => { clearTimeout(t); t = setTimeout(() => { t = null; fn(...a); }, ms); };
  run.flush = () => { if (t) { clearTimeout(t); t = null; fn(); } };
  run.cancel = () => { clearTimeout(t); t = null; };
  return run;
}
/** Only http(s) links may leave the site. */
export const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
