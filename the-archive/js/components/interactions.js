// Like, save, follow, react, share and comment.
import { $, esc, when } from '../lib/dom.js';
import { definePart } from '../lib/parts.js';
import { ago, num, plural } from '../lib/format.js';
import { config } from '../config.js';
import { act, articleById, commentsFor, followerCount, likeCount, state } from '../store.js';
import { icon } from './icons.js';
import { avatar, openDialog, submitting, toast } from './ui.js';

export function needsAccount(why) {
  if (state.user) return false;
  sessionReturn();
  openDialog(`<h2>${esc(why)}</h2><p>You need an account for this. It takes a name, an email and a password.</p><p class="btn-row"><a class="btn" href="#join" data-action="close-dialog">Create an account</a><a class="btn ghost" href="#sign-in" data-action="close-dialog">Sign in</a></p>`, { label: why });
  return true;
}
let back = '';
const sessionReturn = () => { back = location.hash.slice(1); };
export const takeReturn = () => { const b = back; back = ''; return b; };

definePart('article-actions', (id) => {
  const a = articleById(id); if (!a) return '';
  const liked = state.mine.like.has(id), saved = state.mine.bookmark.has(id);
  return `<button class="act" data-action="like" data-id="${esc(id)}" aria-pressed="${liked}">${icon.like}<span>${num(likeCount(a))}<span class="sr"> likes</span></span></button>
    <button class="act" data-action="bookmark" data-id="${esc(id)}" aria-pressed="${saved}">${icon.save}<span>${saved ? 'Saved' : 'Save'}</span></button>
    <a class="act" href="#read-${esc(a.slug)}" data-action="to-comments">${icon.comment}<span>${commentsFor(id).length}<span class="sr"> comments</span></span></a>
    <button class="act" data-action="share" data-id="${esc(id)}">${icon.share}<span>Share</span></button>
    <button class="act" data-action="copy-link" data-id="${esc(id)}">${icon.link}<span>Copy link</span></button>`;
});

const kinds = [['thinking', 'Made me think'], ['learned', 'Learned something'], ['moved', 'Moved me'], ['disagree', 'I disagree']];
definePart('reactions', (id) => `<p class="reactions-title">What did this one do?</p><div class="reactions">${kinds.map(([k, t]) => {
  const n = state.reactions[id]?.[k] || 0;
  return `<button data-action="react" data-id="${esc(id)}:${k}" aria-pressed="${state.myReactions[id] === k}">${t}${when(n, `<span>${n}</span>`)}</button>`;
}).join('')}</div>`);

definePart('follow', (id) => {
  const w = state.profiles.find((p) => p.id === id); if (!w) return '';
  if (state.user?.id === id) return '<a class="btn ghost" href="#account">Edit profile</a>';
  const on = state.mine.follow.has(id);
  return `<button class="btn ${on ? 'ghost' : ''}" data-action="follow" data-id="${esc(id)}" aria-pressed="${on}">${on ? 'Following' : 'Follow'}</button>`;
});
definePart('follower-count', (id) => plural(followerCount({ id }), 'follower'));

// ---- Comments ---------------------------------------------------------------

function thread(list, parentId, depth = 0) {
  return list.filter((c) => (c.parentId || null) === parentId).map((c) => {
    const likes = (c.likes || 0) + (state.counts.commentLike[c.id] || 0);
    const who = c.author?.name || c.authorName || 'A reader';
    return `<li class="comment"><div class="comment-head">${avatar({ name: who, avatar: c.author?.avatar }, 'small')}<strong>${c.author ? `<a href="#writer-${esc(c.author.username)}">${esc(who)}</a>` : esc(who)}</strong><time datetime="${esc(c.createdAt)}">${ago(c.createdAt)}</time>${when(c.isSample, '<span class="tag">Sample</span>')}</div>
      <p class="comment-body">${esc(c.body)}</p>
      <div class="comment-acts"><button data-action="comment-like" data-id="${esc(c.id)}" aria-pressed="${state.mine.commentLike.has(c.id)}">Like${when(likes, ` <span>${likes}</span>`)}</button><button data-action="reply" data-id="${esc(c.id)}">Reply</button>${when(state.user && c.authorId === state.user.id, `<button data-action="delete-comment" data-id="${esc(c.id)}">Delete</button>`)}</div>
      <div data-reply-for="${esc(c.id)}"></div>
      ${(() => { const kids = thread(list, c.id, depth + 1); return when(kids, `<ol class="thread ${depth > 1 ? 'flat' : ''}">${kids}</ol>`); })()}</li>`;
  }).join('');
}
definePart('comments', (id) => {
  const all = commentsFor(id); const ids = new Set(all.map((c) => c.id));
  const list = all.map((c) => (c.parentId && !ids.has(c.parentId) ? { ...c, parentId: null } : c)); // replies to a deleted comment stay visible
  return `<h2>${list.length ? plural(list.length, 'comment') : 'Be the first to comment'}</h2>${when(list.length, `<ol class="thread root">${thread(list, null)}</ol>`)}`;
});
const form = (articleId, parentId = '') => `<form class="comment-form" data-form="comment" data-article="${esc(articleId)}" data-parent="${esc(parentId)}">
  <label for="c-${esc(parentId) || 'new'}">${parentId ? 'Your reply' : 'Add to the discussion'}</label><textarea id="c-${esc(parentId) || 'new'}" name="body" rows="3" maxlength="4000" required></textarea>
  <p class="form-error" role="alert"></p><div class="btn-row"><button class="btn small" type="submit">${parentId ? 'Post reply' : 'Post comment'}</button>${when(parentId, `<button type="button" class="btn small ghost" data-action="cancel-reply" data-id="${esc(parentId)}">Cancel</button>`)}</div></form>`;
definePart('comment-box', (id) => (state.user ? form(id) : '<p class="signin-line"><button class="btn small ghost" data-action="ask-account">Sign in to comment</button></p>'));

export const shareUrl = (hash) => `${config.siteUrl || location.href.split('#')[0]}#${hash}`;
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Link copied.'); } catch {
    openDialog(`<h2>Copy this link</h2><p>Your browser blocked automatic copying.</p><div class="field"><label for="copy-me">Link</label><input id="copy-me" readonly value="${esc(text)}"></div>`, { label: 'Copy link' }); $('#copy-me').select();
  }
}
const toggle = async (kind, el, why, yes, no) => {
  if (needsAccount(why)) return;
  const on = el.getAttribute('aria-pressed') !== 'true';
  el.setAttribute('aria-pressed', on); // answer the tap at once
  try { await act('mark', kind, el.dataset.id, on); if (yes) toast(on ? yes : no); } catch (e) { el.setAttribute('aria-pressed', !on); throw e; }
};
export const actions = {
  like: (el) => toggle('like', el, 'Sign in to like this story'),
  bookmark: (el) => toggle('bookmark', el, 'Sign in to save this story', 'Saved to your account.', 'Removed from saved stories.'),
  follow: (el) => toggle('follow', el, 'Sign in to follow this writer'),
  'comment-like': (el) => toggle('commentLike', el, 'Sign in to like this comment'),
  react: async (el) => {
    if (needsAccount('Sign in to react')) return;
    const [id, kind] = el.dataset.id.split(':');
    await act('react', id, el.getAttribute('aria-pressed') === 'true' ? null : kind);
  },
  'ask-account': () => { needsAccount('Sign in to comment'); },
  'to-comments': (el, e) => { e.preventDefault(); $('#comments')?.scrollIntoView(); },
  reply: (el) => {
    if (needsAccount('Sign in to reply')) return;
    const box = $(`[data-reply-for="${CSS.escape(el.dataset.id)}"]`);
    box.innerHTML = form(el.closest('[data-part]').dataset.ref, el.dataset.id); $('textarea', box).focus();
  },
  'cancel-reply': (el) => { $(`[data-reply-for="${CSS.escape(el.dataset.id)}"]`).innerHTML = ''; },
  'delete-comment': async (el) => { await act('deleteComment', el.dataset.id); toast('Comment deleted.'); },
  'copy-link': (el) => copy(shareUrl(`read-${articleById(el.dataset.id).slug}`)),
  share: (el) => {
    const a = articleById(el.dataset.id); const u = encodeURIComponent(shareUrl(`read-${a.slug}`)), t = encodeURIComponent(a.title);
    const link = (href, name) => `<a class="btn ghost" href="${href}" target="_blank" rel="noopener">${name}</a>`;
    openDialog(`<h2>Share this story</h2><p>${esc(a.title)}</p><div class="btn-row"><button class="btn" data-action="copy-link" data-id="${esc(a.id)}">Copy link</button>
      ${link(`https://wa.me/?text=${t}%20${u}`, 'WhatsApp')}${link(`https://bsky.app/intent/compose?text=${t}%20${u}`, 'Bluesky')}${link(`https://x.com/intent/post?text=${t}&amp;url=${u}`, 'X')}${link(`https://www.linkedin.com/sharing/share-offsite/?url=${u}`, 'LinkedIn')}</div>`, { label: 'Share' });
  },
};
export const forms = {
  comment: (f) => submitting(f, async ({ body }) => {
    if (!body.trim()) throw new Error('Write something first.');
    const box = f.closest('[data-reply-for]'); const text = body.trim();
    f.reset(); document.activeElement?.blur(); if (box) box.innerHTML = '';
    try { await act('addComment', { articleId: f.dataset.article, parentId: f.dataset.parent || null, body: text }); toast('Comment posted.'); } catch (e) { const ta = $('textarea', f); if (ta) ta.value = text; throw e; }
  }),
};
