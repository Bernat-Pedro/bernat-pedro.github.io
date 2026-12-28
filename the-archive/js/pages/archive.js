import { $, debounce, esc, when } from '../lib/dom.js';
import { categories, published, state } from '../store.js';
import { fold, monthName, plural } from '../lib/format.js';
import { empty, options } from '../components/ui.js';
import { mountShelf, shelf, shelfKey } from '../components/shelf.js';

const s = { q: '', pub: '', cat: '', year: '', month: '' };
const when_ = (a) => { const d = new Date(a.publishedAt); return [d.getFullYear(), d.getMonth()]; };
const find = () => published().filter((a) => (!s.pub || a.publicationId === s.pub) && (!s.cat || a.category === s.cat) && fold(a.title).includes(fold(s.q.trim()))
  && (!s.year || when_(a)[0] === +s.year) && (s.month === '' || when_(a)[1] === +s.month));

function results() {
  const list = find();
  if (!list.length) return empty('Nothing on this shelf', 'No published story matches these filters.', '<button class="btn ghost" data-action="archive-clear">Clear filters</button>');
  const years = Map.groupBy ? Map.groupBy(list, (a) => when_(a)[0]) : list.reduce((m, a) => m.set(when_(a)[0], [...(m.get(when_(a)[0]) || []), a]), new Map());
  return `${shelf(list)}${shelfKey(state.publications)}
    <p class="quiet count" role="status">${plural(list.length, 'story', 'stories')}, newest first</p>
    ${[...years].map(([y, items]) => { let last = -1; return `<section class="year"><h2>${y}</h2><ol>${items.map((a) => { const m = when_(a)[1]; const head = m !== last ? monthName(m) : ''; last = m; return `<li><span class="month">${head}</span><time datetime="${esc(a.publishedAt)}">${new Date(a.publishedAt).getDate()}</time><a href="#read-${esc(a.slug)}">${esc(a.title)}</a><span class="where">${esc(a.publication?.name || a.author?.name)}</span><span class="cat">${esc(a.categoryName)}</span></li>`; }).join('')}</ol></section>`; }).join('')}`;
}
const draw = () => { $('#stacks').innerHTML = results(); mountShelf($('#stacks'), (id) => state.articles.find((a) => a.id === id)); };

export default {
  title: () => 'Archive',
  render() {
    const years = [...new Set(published().map((a) => when_(a)[0]))];
    const pick = (id, label, first, list, v) => `<div class="field"><label for="ar-${id}">${label}</label><select id="ar-${id}" data-k="${id}">${options([['', first], ...list], v)}</select></div>`;
    return `<div class="wrap page"><header class="page-head"><h1>Archive</h1><p class="page-lede">Every story we have published, in the order it arrived.</p></header>
      <form class="filters" data-form="noop"><div class="field"><label for="ar-q">Title</label><input id="ar-q" data-k="q" type="search" value="${esc(s.q)}" placeholder="Search by title"></div>
      ${pick('pub', 'Publication', 'All publications', state.publications.map((p) => [p.id, p.name]), s.pub)}${pick('cat', 'Category', 'All categories', categories.map((c) => [c.id, c.name]), s.cat)}
      ${pick('year', 'Year', 'Any year', years.map((y) => [String(y), String(y)]), s.year)}${pick('month', 'Month', 'Any month', Array.from({ length: 12 }, (_, m) => [String(m), monthName(m)]), s.month)}</form>
      <div id="stacks">${results()}</div></div>`;
  },
  mount(root) {
    mountShelf(root, (id) => state.articles.find((a) => a.id === id));
    const go = debounce(draw, 120);
    $('.filters', root).addEventListener('input', (e) => { s[e.target.dataset.k] = e.target.value; go(); });
  },
};
export const actions = {
  'archive-clear': () => { Object.assign(s, { q: '', pub: '', cat: '', year: '', month: '' }); $('.filters').reset(); document.querySelectorAll('.filters [data-k]').forEach((e) => { e.value = ''; }); draw(); },
};
export { when };
