import { esc, when } from '../lib/dom.js';
import { categories, inPublication, publication, state, subscriberCount, writers, byWriter, writer } from '../store.js';
import { num, plural } from '../lib/format.js';
import { part } from '../lib/parts.js';
import { safeUrl } from '../lib/dom.js';
import { card, publicationCard, writerCard } from '../components/cards.js';
import { avatar, empty, picture } from '../components/ui.js';
import { subscribeBox } from '../components/subscribe.js';
import { notFound } from './misc.js';

export const index = {
  title: () => 'Publications',
  render: () => `<div class="wrap page"><header class="page-head"><h1>Publications</h1><p class="page-lede">Each one is a small magazine with its own editor and its own habits of attention. Subscribe to one, or to all of them.</p></header>
    <div class="pub-grid">${state.publications.map(publicationCard).join('')}</div>
    <section class="block"><div class="block-head"><h2>Writers</h2></div><div class="writer-grid">${writers().map(writerCard).join('')}</div></section></div>`,
};

export const single = {
  title: ({ slug }) => publication(slug)?.name || 'Not found',
  render({ slug }) {
    const p = publication(slug);
    if (!p) return notFound('No publication lives here', 'The link may be mistyped.');
    const list = inPublication(p.id); const [first, ...rest] = list;
    return `<header class="pub-head tone-${esc(p.tone)}">${when(p.cover, () => `<div class="pub-head-pic">${picture(p.cover, '', { eager: true })}</div>`)}
      <div class="wrap"><p class="pub-kind">${esc(categories.find((c) => c.id === p.category)?.name)}</p><h1>${esc(p.name)}</h1><p class="pub-line">${esc(p.tagline)}</p></div></header>
    <div class="wrap pub-body"><aside class="pub-about"><p>${esc(p.description)}</p>
        ${when(p.owner, () => `<p class="pub-editor">${avatar(p.owner, 'small')}<span>Edited by <a href="#writer-${esc(p.owner.username)}">${esc(p.owner.name)}</a></span></p>`)}
        <p class="byline"><span>${num(subscriberCount(p))} subscribers</span><span>${plural(list.length, 'story', 'stories')}</span></p>${subscribeBox('pub', p.id)}</aside>
      <div class="pub-feed">${first ? card(first, { size: 'xl', ratio: '3/2' }) + rest.map((a) => card(a, { layout: 'side', size: 'm', ratio: '4/3' })).join('') : empty('No stories yet', 'The first issue is still being written.')}</div></div>`;
  },
};

export const person = {
  title: ({ username }) => writer(username)?.name || 'Not found',
  render({ username }) {
    const w = writer(username);
    if (!w) return notFound('No writer by that name', 'The link may be mistyped.');
    const list = byWriter(w.id), pubs = state.publications.filter((p) => p.ownerId === w.id);
    const subs = pubs.reduce((n, p) => n + subscriberCount(p), 0);
    const links = Object.entries(w.links || {}).filter(([, u]) => safeUrl(u));
    const [first, ...rest] = list;
    return `<div class="wrap page"><header class="writer-head">${avatar(w, 'huge')}<div><h1>${esc(w.name)}</h1><p class="handle">@${esc(w.username)}${when(w.location, `, ${esc(w.location)}`)}${when(w.isSample, ' <span class="tag">Sample writer</span>')}</p>
      <p class="writer-bio">${esc(w.bio || 'This writer hasn’t added a biography yet.')}</p>
      <p class="byline"><span>${plural(list.length, 'story', 'stories')}</span>${part('follower-count', w.id, 'span')}${when(pubs.length, `<span>${num(subs)} subscribers</span>`)}</p>
      <div class="btn-row">${part('follow', w.id)}${links.map(([k, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(k[0].toUpperCase() + k.slice(1))}</a>`).join('')}</div>
      ${when(pubs.length, () => `<p class="edits">Edits ${pubs.map((p) => `<a href="#pub-${esc(p.slug)}">${esc(p.name)}</a>`).join(', ')}</p>`)}</div></header>
      ${first ? `<div class="feed">${card(first, { layout: 'side', size: 'xl', author: false })}${rest.map((a) => card(a, { size: 'm', author: false })).join('')}</div>` : empty('Nothing published yet', 'Stories will appear here once they are published.')}</div>`;
  },
};
