import { esc, when } from '../lib/dom.js';
import { byline, categoryLink, picture, avatar } from './ui.js';
import { byWriter, followerCount, inPublication, subscriberCount } from '../store.js';
import { num, plural } from '../lib/format.js';

/**
 * One story in a feed.
 * layout: 'stack' (picture above), 'side' (picture beside), 'text' (no picture)
 * size:   'xl' | 'l' | 'm' | 's' sets the headline
 */
export function card(a, { layout = 'stack', size = 'm', excerpt = true, ratio = '3/2', author = true, note = '' } = {}) {
  const pic = a.cover && layout !== 'text';
  return `<article class="card ${pic ? layout : 'text'} size-${size}">
    ${when(pic, () => `<a class="card-pic ${a.coverFit === 'object' ? 'is-object' : ''}" href="#read-${esc(a.slug)}" tabindex="-1" aria-hidden="true" style="aspect-ratio:${ratio}">${picture(a.cover, '', { pos: a.coverPos })}</a>`)}
    <div class="card-text">${categoryLink(a)}
      <h3><a href="#read-${esc(a.slug)}">${esc(a.title)}</a></h3>
      ${when(note, `<p class="note">${esc(note)}</p>`)}
      ${when(excerpt && a.excerpt, `<p class="excerpt">${esc(a.excerpt)}</p>`)}
      ${byline(a, { author })}
    </div></article>`;
}

export const publicationCard = (p) => `<a class="pub-card tone-${esc(p.tone)}" href="#pub-${esc(p.slug)}">
  <span class="pub-cover">${when(p.cover, () => picture(p.cover))}</span>
  <span class="pub-name">${esc(p.name)}</span>
  <span class="pub-tag">${esc(p.tagline)}</span>
  <span class="pub-facts"><span>${plural(inPublication(p.id).length, 'story', 'stories')}</span><span>${num(subscriberCount(p))} subscribers</span></span></a>`;

export const writerCard = (w) => `<a class="writer-card" href="#writer-${esc(w.username)}">${avatar(w)}<span><strong>${esc(w.name)}</strong><span>${esc(w.bio)}</span><small>${plural(byWriter(w.id).length, 'story', 'stories')}, ${plural(followerCount(w), 'follower')}</small></span></a>`;
