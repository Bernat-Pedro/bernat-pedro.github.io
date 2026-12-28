// The shelf: every story as the spine of a small book.
// Width = reading time, colour and height = the publication it belongs to.
import { esc, $, $$, when } from '../lib/dom.js';
import { byline, categoryLink } from './ui.js';

const card = (a) => `${categoryLink(a)}<h3><a href="#read-${esc(a.slug)}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p>${byline(a)}`;

export function shelf(list) {
  if (!list.length) return '';
  return `<div class="shelf"><div class="spines" role="list" aria-label="Stories, newest first">${list.map((a, i) => `
    <a role="listitem" class="spine tone-${esc(a.publication?.tone || 'plain')} format-${esc(a.publication?.format || 'pocket')}" href="#read-${esc(a.slug)}" data-spine="${esc(a.id)}" ${i ? '' : 'data-on'}
      style="--w:${38 + Math.min(a.minutes, 14) * 12}px" aria-label="${esc(a.title)}, ${esc(a.minutes)} min read"><span class="spine-title">${esc(a.title)}</span><span class="spine-year">${new Date(a.publishedAt).getFullYear()}</span></a>`).join('')}</div>
    <div class="shelf-card" aria-live="polite">${card(list[0])}</div></div>`;
}
export function mountShelf(root, find) {
  const box = $('.shelf', root); if (!box) return;
  const show = (el) => {
    $$('[data-on]', box).forEach((x) => x.removeAttribute('data-on')); el.dataset.on = '';
    $('.shelf-card', box).innerHTML = card(find(el.dataset.spine));
  };
  for (const type of ['pointerover', 'focusin']) box.addEventListener(type, (e) => { const s = e.target.closest('.spine'); if (s && !('on' in s.dataset)) show(s); });
  // On touch, the first tap pulls the spine out and the second opens it.
  let armed = null;
  box.addEventListener('click', (e) => {
    const s = e.target.closest('.spine'); if (!s || !matchMedia('(hover: none)').matches) return;
    if (armed !== s) { e.preventDefault(); armed = s; show(s); }
  });
}
export const shelfKey = (pubs) => `<p class="shelf-key">${pubs.map((p) => `<span><i class="tone-${esc(p.tone)}"></i>${esc(p.name)}</span>`).join('')}${when(pubs.length, '<span>A wider spine is a longer read.</span>')}</p>`;
