import { $, esc, when } from '../lib/dom.js';
import { shortDate, plural } from '../lib/format.js';
import { icon } from './icons.js';

export const byline = (a, { author = true } = {}) => `<p class="byline">${when(author && a.author, () => `<a href="#writer-${esc(a.author.username)}">${esc(a.author.name)}</a>`)}<time datetime="${esc(a.publishedAt)}">${a.publishedAt ? shortDate(a.publishedAt) : 'Not published'}</time><span>${a.minutes} min read</span></p>`;
export const categoryLink = (a) => when(a.categoryName, () => `<a class="category" href="#discover-${esc(a.category)}">${esc(a.categoryName)}</a>`);

export const picture = (src, alt = '', { pos = '', cls = '', eager = false } = {}) => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${pos ? ` style="object-position:${esc(pos)}"` : ''}>`;

/** Uploaded portrait, or the writer's initials set in the headline face. */
export function avatar(p, cls = '') {
  if (p?.avatar) return `<span class="avatar ${cls}">${picture(p.avatar)}</span>`;
  const initials = (p?.name || '?').split(/\s+/).map((w) => w[0]).slice(0, 2).join('');
  return `<span class="avatar ${cls}" aria-hidden="true">${esc(initials)}</span>`;
}

export function toast(message, kind = '') {
  const box = $('#toasts');
  const el = document.createElement('p');
  el.className = `toast ${kind}`; el.textContent = message;
  box.replaceChildren(el);
  setTimeout(() => el.classList.add('leaving'), 3800);
  setTimeout(() => el.remove(), 4200);
}

export function openDialog(html, { label = '', cls = '' } = {}) {
  const d = $('#dialog');
  if (d.open) d.close();
  d.className = `dialog ${cls}`; d.setAttribute('aria-label', label);
  d.innerHTML = `<button class="icon-btn dialog-close" data-action="close-dialog" aria-label="Close">${icon.close}</button>${html}`;
  d.showModal();
  return d;
}
export const closeDialog = () => { const d = $('#dialog'); if (d.open) d.close(); };

export const empty = (title, text, action = '') => `<div class="empty"><h2>${esc(title)}</h2><p>${esc(text)}</p>${action}</div>`;
export const field = ({ id, label, type = 'text', value = '', hint = '', required = false, auto = '', attrs = '' }) => `
  <div class="field"><label for="${id}">${esc(label)}</label>
  <input id="${id}" name="${id}" type="${type}" value="${esc(value)}" ${required ? 'required' : ''} ${auto ? `autocomplete="${auto}"` : ''} ${attrs}>${when(hint, `<small>${esc(hint)}</small>`)}</div>`;
export const options = (list, current) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === current ? 'selected' : ''}>${esc(t)}</option>`).join('');

/** Run an async form handler with a busy button and a readable error next to it. */
export async function submitting(form, work) {
  const btn = form.querySelector('[type=submit]'); const out = form.querySelector('.form-error');
  if (out) out.textContent = '';
  btn?.setAttribute('aria-busy', 'true'); if (btn) btn.disabled = true;
  try { await work(Object.fromEntries(new FormData(form))); } catch (e) { if (out) out.textContent = e.message; else toast(e.message, 'bad'); }
  finally { if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); } }
}
export { plural };
