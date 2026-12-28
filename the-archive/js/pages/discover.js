import { $, $$, debounce, esc, when } from '../lib/dom.js';
import { categories, discussed, picks, popular, published, recommended } from '../store.js';
import { searchArticles } from '../lib/search.js';
import { plural } from '../lib/format.js';
import { card } from '../components/cards.js';
import { empty, options } from '../components/ui.js';

const views = [['latest', 'Latest'], ['popular', 'Popular'], ['picks', 'Editor’s picks'], ['discussed', 'Most discussed'], ['recommended', 'Recommended']];
const sorts = [['', 'Order: as listed'], ['new', 'Newest first'], ['old', 'Oldest first'], ['short', 'Shortest read'], ['long', 'Longest read'], ['az', 'Title, A to Z']];
const by = {
  new: (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt), old: (a, b) => new Date(a.publishedAt) - new Date(b.publishedAt),
  short: (a, b) => a.minutes - b.minutes, long: (a, b) => b.minutes - a.minutes, az: (a, b) => a.title.localeCompare(b.title),
};
const PAGE = 8;
const s = { view: 'latest', category: '', q: '', sort: '', shown: PAGE };

function find() {
  const lists = { latest: published, popular, picks, discussed, recommended: () => recommended() || picks() };
  let list = lists[s.view]();
  if (s.category) list = list.filter((a) => a.category === s.category);
  if (s.q.trim()) list = searchArticles(list, s.q);
  return s.sort ? [...list].sort(by[s.sort]) : list;
}
function results() {
  const list = find(); const page = list.slice(0, s.shown);
  const note = s.view === 'recommended' && !recommended() ? '<p class="lede-note">Like, save or follow something and this list will start to follow your taste. Until then, these are the editor’s picks.</p>' : '';
  if (!list.length) return note + empty('Nothing here yet', s.q ? `No story matches “${s.q}”${s.category ? ' in this category' : ''}.` : 'No story has been filed in this category.', '<button class="btn ghost" data-action="discover-clear">Clear filters</button>');
  return `${note}<p class="quiet count" role="status">${plural(list.length, 'story', 'stories')}</p>
    <div class="feed">${page.map((a, i) => { const k = i % 8; return card(a, k === 0 ? { layout: 'side', size: 'xl', ratio: '3/2' } : k === 3 ? { layout: 'text', size: 'l' } : k === 4 || k === 7 ? { layout: 'side', size: 'l', ratio: '3/2' } : { size: 'm' }); }).join('')}</div>
    ${when(list.length > page.length, `<p class="more"><button class="btn ghost" data-action="discover-more">Show ${Math.min(PAGE, list.length - page.length)} more</button></p>`)}`;
}
const chips = () => [['', 'Everything'], ...categories.map((c) => [c.id, c.name])].map(([id, name]) => `<a href="#discover${id ? `-${id}` : ''}" ${s.category === id ? 'aria-current="true"' : ''}>${esc(name)}</a>`).join('');
const tabs = () => views.map(([id, name]) => `<button data-action="discover-view" data-id="${id}" aria-pressed="${s.view === id}">${name}</button>`).join('');
const draw = () => { $('#feed').innerHTML = results(); $('.tabs').innerHTML = tabs(); };

export default {
  title: ({ category }) => categories.find((c) => c.id === category)?.name || 'Discover',
  render({ category = '' }) {
    if (s.category !== category) { s.category = category; s.shown = PAGE; }
    const name = categories.find((c) => c.id === category)?.name;
    return `<div class="wrap page"><header class="page-head"><h1>${esc(name || 'Discover')}</h1>
      <div class="finder"><div class="field"><label for="discover-q">Search these stories</label><input id="discover-q" type="search" value="${esc(s.q)}" placeholder="Title, writer or subject"></div>
      <div class="field"><label for="discover-sort">Sort</label><select id="discover-sort">${options(sorts, s.sort)}</select></div></div></header>
      <nav class="chips" aria-label="Categories">${chips()}</nav><div class="tabs" role="group" aria-label="Show">${tabs()}</div><div id="feed">${results()}</div></div>`;
  },
  mount(root) {
    const go = debounce(() => { s.shown = PAGE; draw(); }, 120);
    $('#discover-q', root).addEventListener('input', (e) => { s.q = e.target.value; go(); });
    $('#discover-sort', root).addEventListener('change', (e) => { s.sort = e.target.value; draw(); });
    const cur = $('.chips [aria-current]', root); if (cur) cur.parentElement.scrollLeft = cur.offsetLeft - 40;
  },
};
export const actions = {
  'discover-view': (el) => { s.view = el.dataset.id; s.shown = PAGE; draw(); $(`.tabs [data-id="${s.view}"]`).focus(); },
  'discover-more': () => { const n = s.shown; s.shown += PAGE; draw(); $$('.feed .card h3 a')[n]?.focus({ preventScroll: true }); },
  'discover-clear': () => { Object.assign(s, { q: '', sort: '', view: 'latest', shown: PAGE }); $('#discover-q').value = ''; $('#discover-sort').value = ''; if (s.category) location.hash = 'discover'; else draw(); },
};
