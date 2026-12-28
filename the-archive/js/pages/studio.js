// Writer studio: overview, stories, publications, analytics.
import { $, esc, when } from '../lib/dom.js';
import { act, articleById, backend, categories, commentsFor, inPublication, isDemo, isLive, state, subscriberCount } from '../store.js';
import { sampleGrowth, sampleReadsShape, sampleStats, sampleSubscribers } from '../data/engagement.js';
import { ago, dateTime, localDay, num, plural, shortDate, slugify } from '../lib/format.js';
import { shrink } from '../lib/images.js';
import { closeDialog, empty, field, openDialog, options, picture, submitting, toast } from '../components/ui.js';
import { barList, chart, mountCharts } from '../components/chart.js';

const mine = () => state.articles.filter((a) => a.authorId === state.user.id);
const myPubs = () => state.publications.filter((p) => p.ownerId === state.user.id);
const statusOf = (a) => (a.status === 'draft' ? 'Draft' : isLive(a) ? 'Published' : 'Scheduled');
const tabs = [['studio', 'Overview'], ['studio-stories', 'Stories'], ['studio-publications', 'Publications'], ['studio-analytics', 'Analytics']];
const frame = (tab, body) => `<div class="wrap page studio"><header class="page-head studio-head"><h1>Writer studio</h1><a class="btn" href="#edit-new">Write a story</a></header>
  <nav class="tabs" aria-label="Studio">${tabs.map(([h, t]) => `<a href="#${h}" ${h === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${body}</div>`;
const stat = (n, label) => `<div class="stat"><strong>${num(n)}</strong><span>${label}</span></div>`;

// ---- Collected figures ------------------------------------------------------
const weekStart = (back) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - back * 7); return d; };
const weekLabel = (d) => shortDate(d).replace(/ \d{4}$/, '');
const weeks = () => Array.from({ length: 12 }, (_, i) => weekStart(11 - i));
async function collected() {
  const arts = mine(), ids = arts.map((a) => a.id);
  const s = await backend.writerStats(ids, myPubs().map((p) => p.id));
  const ws = weeks(), edge = ws.map((d) => localDay(d));
  const reads = edge.map((from, i) => s.views.filter((v) => v.day >= from && (!edge[i + 1] || v.day < edge[i + 1])).reduce((n, v) => n + v.n, 0));
  const growth = edge.map((_, i) => s.subscribers.filter((d) => !edge[i + 1] || d < edge[i + 1]).length);
  const per = (id) => s.views.filter((v) => v.articleId === id).reduce((n, v) => n + v.n, 0);
  const comments = arts.flatMap((a) => commentsFor(a.id)).filter((c) => !c.isSample).length;
  const likes = arts.reduce((n, a) => n + (state.counts.like[a.id] || 0), 0);
  return { labels: ws.map(weekLabel), reads, growth, per, total: s.views.reduce((n, v) => n + v.n, 0), subs: s.subscribers.length, likes, comments };
}
function sample() {
  const arts = mine().filter((a) => sampleStats[a.id]); if (!arts.length) return null;
  const total = arts.reduce((n, a) => n + sampleStats[a.id].reads, 0), subs = myPubs().reduce((n, p) => n + (sampleSubscribers[p.id] || 0), 0);
  return { labels: weeks().map(weekLabel), reads: sampleReadsShape.map((k) => Math.round(total * k)), growth: sampleGrowth.map((k) => Math.round(subs * k)), per: (id) => sampleStats[id]?.reads || 0, total, subs, likes: arts.reduce((n, a) => n + sampleStats[a.id].likes, 0), comments: arts.flatMap((a) => commentsFor(a.id)).filter((c) => c.isSample).length };
}
const where = isDemo ? 'Collected in this browser since you first opened the site.' : 'Collected from real readers. Your own visits are not counted.';
const tiles = (d) => `<div class="stats">${stat(mine().filter(isLive).length, 'stories published')}${stat(d.total, 'reads')}${stat(d.subs, 'subscribers')}${stat(d.likes + d.comments, 'likes and comments')}</div>`;

export const overview = {
  title: () => 'Writer studio', private: true,
  render: () => frame('studio', '<div id="panel"><p class="loading">Counting</p></div>'),
  mount(root) {
    let gone = false;
    collected().then((d) => {
      if (gone) return;
      const s = sample(), arts = mine();
      const events = [
        ...arts.flatMap((a) => commentsFor(a.id).filter((c) => c.authorId !== state.user.id).map((c) => ({ at: c.createdAt, html: `${esc(c.author?.name || c.authorName)} commented on <a href="#read-${esc(a.slug)}">${esc(a.title)}</a>`, sample: c.isSample }))),
        ...arts.filter(isLive).map((a) => ({ at: a.publishedAt, html: `<a href="#read-${esc(a.slug)}">${esc(a.title)}</a> was published`, sample: a.isSample })),
      ].sort((x, y) => new Date(y.at) - new Date(x.at)).slice(0, 7);
      const drafts = arts.filter((a) => a.status === 'draft');
      $('#panel', root).innerHTML = `<section><h2>So far</h2><p class="quiet">${where}</p>${tiles(d)}</section>
        ${when(s, () => `<section class="sample-panel"><h2>Sample figures</h2><p class="quiet">Invented numbers that come with this sample writer. They are never added to the ones above.</p>${tiles(s)}</section>`)}
        <div class="two"><section><h2>Recent activity</h2>${events.length ? `<ul class="activity">${events.map((e) => `<li><span>${e.html}</span><small>${ago(e.at)}${when(e.sample, ', sample')}</small></li>`).join('')}</ul>` : '<p>Comments and publications will show up here.</p>'}</section>
        <section><h2>Drafts</h2>${drafts.length ? `<ul class="activity">${drafts.map((a) => `<li><a href="#edit-${esc(a.id)}">${esc(a.title || 'Untitled')}</a><small>Edited ${ago(a.updatedAt)}</small></li>`).join('')}</ul>` : '<p>No drafts. A new story saves itself as you type.</p><p><a class="btn small ghost" href="#edit-new">Write a story</a></p>'}</section></div>`;
    }).catch((e) => { $('#panel', root).innerHTML = empty('The figures didn’t load', e.message); });
    return () => { gone = true; };
  },
};

let filter = 'all';
const rows = () => {
  const list = mine().filter((a) => filter === 'all' || statusOf(a).toLowerCase() === filter);
  if (!list.length) return empty(filter === 'all' ? 'You haven’t written anything yet' : `No ${filter} stories`, 'Start one now. It stays private until you publish it.', '<a class="btn" href="#edit-new">Write a story</a>');
  return `<ul class="story-rows">${list.map((a) => { const st = statusOf(a); return `<li><div class="row-main"><a href="#edit-${esc(a.id)}">${esc(a.title || 'Untitled')}</a><small>${esc([a.categoryName, a.publication?.name].filter(Boolean).join(', ') || 'No category')}</small></div>
    <span class="tag ${st === 'Published' ? 'good' : ''}">${st}</span><small class="row-date">${st === 'Draft' ? `Edited ${ago(a.updatedAt || a.createdAt)}` : dateTime(a.publishedAt)}</small>
    <div class="row-acts"><a href="#edit-${esc(a.id)}">Edit</a>${when(st === 'Published', `<a href="#read-${esc(a.slug)}">View</a>`)}${when(st !== 'Draft', `<button data-action="unpublish" data-id="${esc(a.id)}">Unpublish</button>`)}<button data-action="ask-delete" data-id="${esc(a.id)}">Delete</button></div></li>`; }).join('')}</ul>`;
};
const drawRows = () => { const p = $('#rows'); if (p) p.innerHTML = rows(); };
export const stories = {
  title: () => 'Your stories', private: true,
  render: () => frame('studio-stories', `<div class="field inline"><label for="row-filter">Show</label><select id="row-filter">${options([['all', 'All stories'], ['published', 'Published'], ['draft', 'Drafts'], ['scheduled', 'Scheduled']], filter)}</select></div><div id="rows">${rows()}</div>`),
  mount(root) { $('#row-filter', root).addEventListener('change', (e) => { filter = e.target.value; drawRows(); }); },
};

let from = 'collected';
export const analytics = {
  title: () => 'Analytics', private: true,
  render: () => frame('studio-analytics', '<div id="panel"><p class="loading">Counting</p></div>'),
  mount(root) {
    let stop = () => {};
    let gone = false;
    const draw = async () => {
      const s = sample(); if (!s) from = 'collected';
      const d = from === 'sample' ? s : await collected(); if (gone) return;
      const list = mine().filter(isLive).map((a) => ({ a, value: d.per(a.id) })).sort((x, y) => y.value - x.value);
      const pts = (v) => d.labels.map((l, i) => [l, v[i]]);
      stop();
      $('#panel', root).innerHTML = `${when(s, `<div class="switch" role="group" aria-label="Figures"><button data-from="collected" aria-pressed="${from === 'collected'}">Collected figures</button><button data-from="sample" aria-pressed="${from === 'sample'}">Sample figures</button></div>`)}
        <p class="${from === 'sample' ? 'demo-note' : 'quiet'}">${from === 'sample' ? '<strong>These numbers are invented.</strong> They show what this page looks like with an audience.' : where}</p>${tiles(d)}
        ${d.total || d.subs ? `<div class="two">${chart('bar', 'Reads each week', pts(d.reads), 'reads')}${chart('line', 'Subscribers', pts(d.growth), 'subscribers')}</div>` : '<p class="nothing-yet">Charts appear after the first read or subscription. Open one of your stories while signed out to see it counted.</p>'}
        ${when(list.length, () => `<section><h2>Popular stories</h2>${barList(list.map(({ a, value }) => ({ html: `<a href="#read-${esc(a.slug)}">${esc(a.title)}</a>`, value })), 'reads')}</section>
        <section><h2>Engagement</h2><div class="scroll"><table class="data"><thead><tr><th class="name">Story</th><th>Reads</th><th>Likes</th><th>Comments</th><th>Likes per 100 reads</th></tr></thead><tbody>${list.map(({ a, value }) => { const l = from === 'sample' ? sampleStats[a.id]?.likes || 0 : state.counts.like[a.id] || 0; const c = commentsFor(a.id).filter((x) => Boolean(x.isSample) === (from === 'sample')).length; return `<tr><td class="name">${esc(a.title)}</td><td>${num(value)}</td><td>${num(l)}</td><td>${c}</td><td>${value ? ((l / value) * 100).toFixed(1) : '–'}</td></tr>`; }).join('')}</tbody></table></div></section>`)}`;
      stop = mountCharts(root);
    };
    const click = (e) => { const b = e.target.closest('[data-from]'); if (b) { from = b.dataset.from; draw(); } };
    root.addEventListener('click', click);
    draw().catch((e) => { $('#panel', root).innerHTML = empty('The figures didn’t load', e.message); });
    return () => { gone = true; stop(); root.removeEventListener('click', click); };
  },
};

const tones = [['burgundy', 'Burgundy'], ['olive', 'Olive'], ['ink', 'Black']];
const pubRows = () => { const l = myPubs(); return l.length ? `<ul class="story-rows">${l.map((p) => `<li><div class="row-main"><a href="#pub-${esc(p.slug)}">${esc(p.name)}</a><small>${esc(p.tagline)}</small></div><small>${plural(inPublication(p.id).length, 'story', 'stories')}, ${num(subscriberCount(p))} subscribers${when(sampleSubscribers[p.id], ' including sample')}</small><div class="row-acts"><a href="#pub-${esc(p.slug)}">View</a><button data-action="edit-pub" data-id="${esc(p.id)}">Edit</button></div></li>`).join('')}</ul>` : empty('No publication yet', 'A publication gives your stories a name, a cover and its own subscribers.'); };
export const pubs = {
  title: () => 'Your publications', private: true,
  render: () => frame('studio-publications', `<div id="pub-rows">${pubRows()}</div><p><button class="btn ghost" data-action="edit-pub" data-id="">Start a publication</button></p>`),
};

export const actions = {
  unpublish: async (el) => { const { id } = el.dataset; const a = articleById(id); await act('saveArticle', { ...raw(a), status: 'draft' }); toast('Moved back to drafts.'); drawRows(); },
  'ask-delete': (el) => { const a = articleById(el.dataset.id); openDialog(`<h2>Delete “${esc(a.title || 'Untitled')}”?</h2><p>The story and its comments will be gone for good. To take it down but keep it, unpublish it instead.</p><div class="btn-row"><button class="btn danger-btn" data-action="delete-story" data-id="${esc(a.id)}">Delete story</button><button class="btn ghost" data-action="close-dialog">Keep it</button></div>`, { label: 'Delete story' }); },
  'delete-story': async (el) => { await act('deleteArticle', el.dataset.id); closeDialog(); toast('Story deleted.'); if (location.hash.startsWith('#edit')) location.hash = 'studio-stories'; else drawRows(); },
  'edit-pub': (el) => {
    const p = state.publications.find((x) => x.id === el.dataset.id) || {};
    openDialog(`<h2>${p.id ? 'Edit publication' : 'Start a publication'}</h2><form class="stack" data-form="publication" data-id="${esc(p.id)}" novalidate>${field({ id: 'pub-name', label: 'Name', value: p.name, required: true })}${field({ id: 'pub-tagline', label: 'Tagline', value: p.tagline, required: true, hint: 'One line, shown under the name.' })}<div class="field"><label for="pub-desc">Description</label><textarea id="pub-desc" name="pub-desc" rows="3">${esc(p.description)}</textarea></div>
      <div class="field"><label for="pub-cat">Category</label><select id="pub-cat" name="pub-cat">${options(categories.map((c) => [c.id, c.name]), p.category)}</select></div><div class="field"><label for="pub-tone">Cover colour</label><select id="pub-tone" name="pub-tone">${options(tones, p.tone)}</select></div>
      <div class="field"><label for="pub-cover">Cover picture</label>${when(p.cover, () => picture(p.cover, '', { cls: 'thumb' }))}<input id="pub-cover" name="pub-cover" type="file" accept="image/*"></div><p class="form-error" role="alert"></p><button class="btn" type="submit">Save publication</button></form>`, { label: 'Publication' });
  },
};
export const forms = {
  publication: (f) => submitting(f, async (v) => {
    const old = state.publications.find((x) => x.id === f.dataset.id) || {};
    if (!v['pub-name'].trim() || !v['pub-tagline'].trim()) throw new Error('Add a name and a tagline.');
    const base = slugify(v['pub-name']) || 'publication'; let slug = old.slug || base;
    for (let n = 2; !old.id && state.publications.some((p) => p.slug === slug); n += 1) slug = `${base}-${n}`;
    const file = v['pub-cover']; const cover = file?.size ? await backend.uploadImage(await shrink(file, 1400)) : old.cover || '';
    const { owner, ...keep } = old;
    await act('savePublication', { ...keep, slug, name: v['pub-name'].trim(), tagline: v['pub-tagline'].trim().replace(/\.$/, ''), description: v['pub-desc'].trim(), category: v['pub-cat'], tone: v['pub-tone'], cover, format: old.format || 'pocket' });
    closeDialog(); toast('Publication saved.'); $('#pub-rows').innerHTML = pubRows();
  }),
};
/** Drop the fields the store joins on, so only stored fields are written back. */
export const raw = ({ author, publication, categoryName, minutes, ...a }) => a;
