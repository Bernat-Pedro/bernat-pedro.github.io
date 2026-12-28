// Site-wide search. Opens with the button, "/" or Ctrl/Cmd+K; arrow keys move, Enter opens, Escape closes.
import { $, $$, esc, when } from '../lib/dom.js';
import { categories, popular, published, state, writers } from '../store.js';
import { searchArticles, searchCategories, searchPeople, searchPublications } from '../lib/search.js';
import { openDialog } from './ui.js';
import { icon } from './icons.js';
import { shortDate } from '../lib/format.js';

let at = -1;
const row = (href, title, note) => `<a class="hit" role="option" id="hit-0" href="#${href}"><span>${esc(title)}</span><small>${esc(note)}</small></a>`;
const group = (name, rows) => when(rows.length, `<section role="group" aria-label="${name}"><h3>${name}</h3>${rows.join('')}</section>`);

function results(q) {
  if (!q.trim()) {
    return group('Popular this week', popular().slice(0, 4).map((a) => row(`read-${a.slug}`, a.title, a.author?.name || '')))
      + group('Categories', categories.filter((c) => published().some((a) => a.category === c.id)).slice(0, 6).map((c) => row(`discover-${c.id}`, c.name, 'Category')));
  }
  const html = group('Articles', searchArticles(published(), q, { body: true }).slice(0, 7).map((a) => row(`read-${a.slug}`, a.title, `${a.author?.name || ''}, ${shortDate(a.publishedAt)}`)))
    + group('Writers', searchPeople(writers(), q).slice(0, 3).map((w) => row(`writer-${w.username}`, w.name, 'Writer')))
    + group('Publications', searchPublications(state.publications, q).slice(0, 3).map((p) => row(`pub-${p.slug}`, p.name, 'Publication')))
    + group('Categories', searchCategories(categories, q).slice(0, 3).map((c) => row(`discover-${c.id}`, c.name, 'Category')));
  return html || `<div class="no-hits"><p>Nothing in the archive matches “${esc(q)}”.</p><p class="quiet">Try one word, a writer’s name, or a subject such as <button class="linkish" data-search="aviation">aviation</button> or <button class="linkish" data-search="maps">maps</button>.</p></div>`;
}
export function openSearch() {
  const d = openDialog(`<div class="search-field">${icon.search}<input id="q" type="text" role="combobox" aria-expanded="true" aria-controls="hits" aria-autocomplete="list" placeholder="Search stories, writers and subjects" autocomplete="off" spellcheck="false" enterkeyhint="search"><button class="linkish" data-clear hidden>Clear</button></div><div id="hits" role="listbox" aria-label="Results"></div>`, { label: 'Search', cls: 'search' });
  const q = $('#q', d), box = $('#hits', d), clear = $('[data-clear]', d);
  const draw = () => {
    box.innerHTML = results(q.value); clear.hidden = !q.value; at = -1; q.removeAttribute('aria-activedescendant');
    $$('.hit', box).forEach((h, i) => { h.id = `hit-${i}`; h.tabIndex = -1; });
  };
  const move = (n) => {
    const hits = $$('.hit', box); if (!hits.length) return;
    at = (at + n + hits.length) % hits.length;
    hits.forEach((h, i) => h.setAttribute('aria-selected', i === at));
    hits[at].scrollIntoView({ block: 'nearest' }); q.setAttribute('aria-activedescendant', `hit-${at}`);
  };
  q.addEventListener('input', draw);
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
    if (e.key === 'Enter') { e.preventDefault(); ($$('.hit', box)[Math.max(at, 0)])?.click(); }
  });
  d.onclick = (e) => {
    if (e.target.closest('.hit')) d.close();
    const s = e.target.closest('[data-search]'); if (s) { q.value = s.dataset.search; draw(); q.focus(); }
    if (e.target.closest('[data-clear]')) { q.value = ''; draw(); q.focus(); }
  };
  d.addEventListener('close', () => { d.onclick = null; }, { once: true });
  draw(); q.focus();
}
