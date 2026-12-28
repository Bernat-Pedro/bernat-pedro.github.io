import { $, $$, esc, when } from '../lib/dom.js';
import { config } from '../config.js';
import { articleBySlug, backend, isLive, published, related, state } from '../store.js';
import { cleanBody, videoSrc } from '../lib/sanitize.js';
import { longDate } from '../lib/format.js';
import { part } from '../lib/parts.js';
import { icon } from '../components/icons.js';
import { card } from '../components/cards.js';
import { avatar, categoryLink, picture } from '../components/ui.js';
import { subscribeBox } from '../components/subscribe.js';
import { notFound } from './misc.js';

/** The story itself. Also used by the editor's preview. */
export function story(a, { preview = false } = {}) {
  return `<header class="story-head wrap">${categoryLink(a)}<h1>${esc(a.title || 'Untitled')}</h1>${when(a.subtitle, `<p class="standfirst">${esc(a.subtitle)}</p>`)}
    <div class="story-by">${when(a.author, () => `<a class="by-name" href="#writer-${esc(a.author.username)}">${avatar(a.author)}<span>${esc(a.author.name)}</span></a>`)}
      <p class="byline"><time datetime="${esc(a.publishedAt)}">${a.publishedAt ? longDate(a.publishedAt) : 'Not published'}</time><span>${a.minutes} min read</span>${when(a.publication, () => `<a href="#pub-${esc(a.publication.slug)}">${esc(a.publication.name)}</a>`)}${when(a.isSample && !preview, '<span class="tag">Sample story</span>')}</p></div></header>
  ${when(a.cover, () => `<figure class="story-cover ${a.coverFit === 'object' ? 'is-object' : ''}">${picture(a.cover, a.coverAlt || '', { pos: a.coverPos, eager: true })}${when(a.coverCaption, `<figcaption>${esc(a.coverCaption)}</figcaption>`)}</figure>`)}
  <div class="prose" ${preview ? '' : 'id="story-body"'}>${cleanBody(a.body)}</div>`;
}
/** Videos load only when the reader asks for them. */
export function mountVideos(root) {
  if (!config.videoEmbeds) return;
  for (const f of $$('figure[data-video]', root)) {
    const a = $('a', f); if (!a) continue;
    a.addEventListener('click', (e) => {
      e.preventDefault(); const fr = document.createElement('iframe');
      Object.assign(fr, { src: videoSrc(f.dataset.video), title: 'Video', allow: 'autoplay; fullscreen; picture-in-picture', allowFullscreen: true }); a.replaceWith(fr);
    });
  }
}
let size = 1, paper = 'day';
try { const r = JSON.parse(localStorage.getItem('the-archive/reading')); size = [0, 1, 2, 3].includes(r?.size) ? r.size : 1; paper = ['day', 'sepia', 'night'].includes(r?.paper) ? r.paper : 'day'; } catch { /* defaults */ }
const readingBar = () => `<div class="reading-bar" role="toolbar" aria-label="Reading mode"><button data-action="read-size" data-id="-1" aria-label="Smaller text">A−</button><button data-action="read-size" data-id="1" aria-label="Larger text">A+</button>
  ${[['day', 'Day'], ['sepia', 'Sepia'], ['night', 'Night']].map(([k, t]) => `<button data-action="read-paper" data-id="${k}" aria-pressed="${paper === k}">${t}</button>`).join('')}<button data-action="read-mode">Exit</button></div>`;
function applyReading(on) {
  const b = document.body; b.classList.toggle('reading', on); b.dataset.size = size;
  if (on) b.dataset.paper = paper; else delete b.dataset.paper;
}
const remember = () => { try { localStorage.setItem('the-archive/reading', JSON.stringify({ size, paper })); } catch { /* not remembered */ } };

export default {
  title: ({ slug }) => articleBySlug(slug)?.title || 'Not found',
  render({ slug }) {
    const a = articleBySlug(slug);
    const mine = a && state.user?.id === a.authorId;
    if (!a || (!isLive(a) && !mine)) return notFound('That story isn’t in the archive', 'It may have been unpublished, or the link may be mistyped.');
    const list = published(); const i = list.findIndex((x) => x.id === a.id);
    const newer = list[i - 1], older = i < 0 ? null : list[i + 1];
    return `<div class="progress" aria-hidden="true"><i></i></div>
<article class="story">${when(!isLive(a), `<p class="wrap draft-note">Only you can see this. It is ${a.status === 'scheduled' ? 'scheduled' : 'a draft'}.</p>`)}${story(a)}
  <div class="story-tools"><div class="acts">${part('article-actions', a.id, 'div', 'acts-in')}<button class="act" data-action="read-mode">${icon.read}<span>Reading mode</span></button></div></div>
</article>
<div class="after-story"><div class="narrow">${part('reactions', a.id)}
  ${when(a.author, () => `<aside class="author-box">${avatar(a.author, 'large')}<div><h2><a href="#writer-${esc(a.author.username)}">${esc(a.author.name)}</a></h2><p>${esc(a.author.bio)}</p>${part('follow', a.author.id)}</div></aside>`)}
  ${when(a.publication, () => `<aside class="pub-box tone-${esc(a.publication.tone)}"><h2>More like this from ${esc(a.publication.name)}</h2><p>${esc(a.publication.tagline)}.</p>${subscribeBox('story', a.publication.id)}</aside>`)}
  <section id="comments" class="comments">${part('comments', a.id)}${part('comment-box', a.id)}</section></div>
<nav class="wrap prev-next" aria-label="More stories">${when(older, () => `<a href="#read-${esc(older.slug)}"><small>Previous story</small><span>${esc(older.title)}</span></a>`)}${when(newer, () => `<a class="next" href="#read-${esc(newer.slug)}"><small>Next story</small><span>${esc(newer.title)}</span></a>`)}</nav>
<section class="wrap block"><div class="block-head"><h2>Related stories</h2></div><div class="trio">${related(a).map((x) => card(x, { size: 'm', excerpt: false })).join('')}</div></section></div>
${readingBar()}`;
  },
  mount(root, { slug }) {
    const a = articleBySlug(slug), body = $('#story-body', root); if (!a || !body) return undefined;
    applyReading(false); mountVideos(root);
    if (isLive(a) && state.user?.id !== a.authorId) backend.recordView(a.id).catch(() => {});
    const bar = $('.progress i', root);
    const onScroll = () => { const r = body.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height))})`; };
    const onKey = (e) => { if (e.key === 'Escape' && document.body.classList.contains('reading')) applyReading(false); };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('keydown', onKey); onScroll();
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); applyReading(false); };
  },
};
export const actions = {
  'read-mode': () => { const on = !document.body.classList.contains('reading'); applyReading(on); if (on) $('.reading-bar button:last-child').focus({ preventScroll: true }); },
  'read-size': (el) => { size = Math.min(3, Math.max(0, size + Number(el.dataset.id))); applyReading(true); remember(); },
  'read-paper': (el) => { paper = el.dataset.id; $$('[data-action=read-paper]').forEach((b) => b.setAttribute('aria-pressed', b === el)); applyReading(true); remember(); },
};
