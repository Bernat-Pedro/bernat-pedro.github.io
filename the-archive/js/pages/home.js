import { esc, when } from '../lib/dom.js';
import { featured, picks, popular, published, state, weekReads } from '../store.js';
import { card } from '../components/cards.js';
import { byline, categoryLink, picture } from '../components/ui.js';
import { subscribeBox } from '../components/subscribe.js';
import { mountShelf, shelf, shelfKey } from '../components/shelf.js';
import { num } from '../lib/format.js';

export default {
  title: () => '',
  render() {
    const top = featured();
    if (!top) return '<div class="wrap page"><h1>The Archive</h1><p>No stories have been published yet.</p><p><a class="btn" href="#studio">Open the writer studio</a></p></div>';
    const used = new Set([top.id]);
    const take = (list, n) => { const out = list.filter((a) => !used.has(a.id)).slice(0, n); out.forEach((a) => used.add(a.id)); return out; };
    const essay = take(published().filter((a) => a.cover && a.slug === 'the-valley-was-not-there'), 1)[0];
    const latest = take(published(), 6);
    const chosen = take(picks(), 4);
    const read = popular().slice(0, 5);
    return `
<section class="hero">
  <h1 class="wordmark" aria-label="The Archive"><span aria-hidden="true">THE ARCHIVE</span></h1>
  <div class="hero-grid wrap">
    <div class="hero-intro"><p class="hero-line">An independent space for ideas, stories and discoveries.</p>
      <p class="hero-sub">Thoughts worth sharing. Stories worth reading. Ideas worth keeping.</p>
      ${subscribeBox('hero')}</div>
    <a class="hero-pic ${top.coverFit === 'object' ? 'is-object' : ''}" href="#read-${esc(top.slug)}" aria-label="Read ${esc(top.title)}">${when(top.cover, () => picture(top.cover, top.coverAlt, { eager: true }))}</a>
    <article class="hero-story">${categoryLink(top)}<h2><a href="#read-${esc(top.slug)}">${esc(top.title)}</a></h2>
      <div><p class="excerpt">${esc(top.excerpt)}</p>${byline(top)}</div></article>
  </div>
</section>

${when(latest.length, () => `<section class="wrap block"><div class="block-head"><h2>Latest publications</h2><a href="#discover">See everything new</a></div>
  <div class="latest">
    <div class="latest-lead">${card(latest[0], { size: 'xl', ratio: '3/2' })}</div>
    <div class="latest-side">${latest.slice(1, 3).map((a, i) => card(a, { layout: i ? 'text' : 'stack', size: 'm', ratio: '16/9' })).join('')}</div>
    <div class="latest-rows">${latest.slice(3).map((a) => card(a, { layout: 'side', size: 's', ratio: '1/1' })).join('')}</div>
  </div></section>`)}

${when(essay, () => `<section class="plate"><a class="plate-pic" href="#read-${esc(essay.slug)}" tabindex="-1" aria-hidden="true">${picture(essay.cover)}</a>
  <div class="wrap plate-text">${categoryLink(essay)}<h2><a href="#read-${esc(essay.slug)}">${esc(essay.title)}</a></h2><p>${esc(essay.excerpt)}</p>${byline(essay)}</div></section>`)}

<div class="wrap block picks-popular">
  ${when(chosen.length, () => `<section><div class="block-head"><h2>Editor’s picks</h2></div><div class="picks">${chosen.map((a, i) => card(a, { layout: i ? 'side' : 'stack', size: i ? 'm' : 'l', excerpt: false, note: a.pickNote, ratio: i ? '4/5' : '3/2' })).join('')}</div></section>`)}
  <section class="popular"><div class="block-head"><h2>Popular this week</h2></div>
    <ol>${read.map((a) => `<li><div><h3><a href="#read-${esc(a.slug)}">${esc(a.title)}</a></h3><p class="byline"><span>${esc(a.author?.name)}</span><span>${num(weekReads(a))} reads</span></p></div></li>`).join('')}</ol>
    ${when(read.some((a) => a.isSample), '<p class="quiet">Reads on sample stories are sample figures.</p>')}</section>
</div>

<section class="letter tone-burgundy"><div class="wrap"><h2>Good ideas shouldn’t disappear.</h2><div><p>Get the latest stories and discoveries delivered straight to your inbox.</p>${subscribeBox('letter')}</div></div></section>

<section class="wrap block"><div class="block-head"><h2>On the shelf</h2><a href="#archive">Browse the archive</a></div>${shelf(published().slice(0, 18))}${shelfKey(state.publications)}</section>`;
  },
  mount(root) { mountShelf(root, (id) => state.articles.find((a) => a.id === id)); },
};
