// The story editor. Drafts save themselves; edits to a published story wait until you press Update.
import { $, $$, debounce, esc, when } from '../lib/dom.js';
import { act, articleById, backend, categories, isDemo, isLive, state } from '../store.js';
import { dateTime, plainText, plural, readingTime, slugify } from '../lib/format.js';
import { cleanBody, parseVideo } from '../lib/sanitize.js';
import { shrink } from '../lib/images.js';
import { closeDialog, field, openDialog, options, picture, submitting, toast } from '../components/ui.js';
import { icon } from '../components/icons.js';
import { mountVideos, story } from './article.js';
import { notFound } from './misc.js';
import { raw } from './studio.js';

let a = null, range = null, busy = Promise.resolve();
const library = ['telephone', 'fog', 'map', 'sea', 'forest', 'lighthouse', 'shutters', 'moon', 'brushes', 'spacewalk', 'boat-moored', 'houses'];
const key = () => `the-archive/edit:${a.id}`;
const pending = (id) => { try { return JSON.parse(localStorage.getItem(`the-archive/edit:${id}`)); } catch { return null; } };
const forget = () => { try { localStorage.removeItem(key()); } catch { /* nothing kept */ } };
const isDraft = () => a.status === 'draft';
const say = (t) => { const s = $('#save-state'); if (s) s.textContent = t; };
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

const tool = (cmd, label, html) => `<button type="button" data-tool="${cmd}" aria-label="${label}" title="${label}">${html}</button>`;
const toolbar = () => `<div class="toolbar" role="toolbar" aria-label="Formatting">${tool('h2', 'Heading', '<b>H</b>')}${tool('h3', 'Subheading', '<b class="sm">H</b>')}<i></i>${tool('bold', 'Bold', '<b>B</b>')}${tool('italic', 'Italic', '<em>I</em>')}${tool('link', 'Link', icon.link)}<i></i>${tool('quote', 'Quote', icon.quote)}${tool('pull', 'Pull quote', icon.pull)}${tool('ul', 'Bullet list', icon.ul)}${tool('ol', 'Numbered list', icon.ol)}${tool('hr', 'Divider', '<span class="hr-ico"></span>')}<i></i>${tool('image', 'Image', icon.image)}${tool('video', 'Video', icon.video)}<i></i>${tool('undo', 'Undo', icon.undo)}${tool('redo', 'Redo', icon.redo)}</div>`;

const coverBox = () => (a.cover ? `<div class="cover-now">${picture(a.cover)}<div class="btn-row"><button type="button" class="btn small ghost" data-action="pick-cover">Change</button><button type="button" class="btn small ghost" data-action="drop-cover">Remove</button></div></div>` : '<button type="button" class="cover-empty" data-action="pick-cover">Add a cover picture</button>');
const buttons = () => { const st = isDraft() ? 'draft' : 'out'; return `<button class="btn small ghost" data-action="edit-preview" aria-pressed="false">Preview</button>${st === 'draft' ? '<button class="btn small" data-action="ask-publish">Publish</button>' : `<button class="btn small ghost" data-action="editor-unpublish">Unpublish</button><button class="btn small" data-action="update-story">Update</button>`}`; };

export default {
  title: () => 'Write', private: true,
  render({ id }) {
    if (id === 'new') a = { id: '', status: 'draft', title: '', subtitle: '', excerpt: '', body: '', category: '', cover: '', coverAlt: '', publicationId: state.publications.find((p) => p.ownerId === state.user.id)?.id || null, publishedAt: null, isSample: false };
    else {
      const found = articleById(id);
      if (!found || found.authorId !== state.user.id) return notFound('That story isn’t in your studio', 'It may have been deleted, or it belongs to another account.');
      a = raw({ ...found }); const p = pending(id); if (p) a = { ...a, ...p };
    }
    const own = state.publications.filter((p) => p.ownerId === state.user.id);
    return `<div class="editor"><div class="editor-bar"><a href="#studio-stories">Back to stories</a><span id="save-state" role="status">${isDraft() ? (a.id ? 'Draft saved' : 'New draft') : isLive(a) ? 'Published' : `Scheduled for ${dateTime(a.publishedAt)}`}</span><div class="btn-row" id="editor-buttons">${buttons()}</div></div>
      <div id="editor-preview" hidden></div>
      <div id="editor-form" class="wrap editor-grid"><div class="sheet"><textarea id="ed-title" class="ed-title" rows="1" placeholder="Title" aria-label="Title" maxlength="160">${esc(a.title)}</textarea><textarea id="ed-subtitle" class="ed-sub" rows="1" placeholder="Subtitle" aria-label="Subtitle" maxlength="260">${esc(a.subtitle)}</textarea>
        ${toolbar()}<form id="tool-form" class="tool-form" hidden></form><div id="ed-body" class="prose ed-body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Story" data-empty="Tell it from the beginning.">${cleanBody(a.body) || '<p><br></p>'}</div></div>
        <aside class="ed-side"><div class="field"><span class="label">Cover</span><div id="cover-box">${coverBox()}</div></div>${field({ id: 'ed-alt', label: 'Describe the cover for people who can’t see it', value: a.coverAlt || '' })}
          <div class="field"><label for="ed-cat">Category</label><select id="ed-cat">${options([['', 'Choose one'], ...categories.map((c) => [c.id, c.name])], a.category)}</select></div>
          <div class="field"><label for="ed-pub">Publication</label><select id="ed-pub">${options([['', 'None'], ...own.map((p) => [p.id, p.name])], a.publicationId || '')}</select></div>
          <div class="field"><label for="ed-excerpt">Excerpt</label><textarea id="ed-excerpt" rows="4" maxlength="280">${esc(a.excerpt)}</textarea><small>Shown in lists. Left empty, the first lines are used.</small></div><p class="quiet" id="ed-count"></p></aside></div></div>`;
  },
  mount(root) {
    const body = $('#ed-body', root); if (!body) return undefined;
    document.execCommand('defaultParagraphSeparator', false, 'p');
    const grow = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight}px`; };
    $$('.ed-title,.ed-sub', root).forEach((t) => { grow(t); t.addEventListener('input', () => grow(t)); t.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); (t.id === 'ed-title' ? $('#ed-subtitle') : body).focus(); } }); });
    const count = () => { const w = plainText(body.innerHTML); $('#ed-count').textContent = `${plural(w ? w.split(' ').length : 0, 'word')}, about ${readingTime(body.innerHTML)} min`; body.classList.toggle('is-empty', !w && !$('img,figure,hr,li', body)); };
    const changed = () => { say('Saving'); count(); autosave(); };
    root.addEventListener('input', onInput);
    function onInput(e) { if (!e.target.closest('#tool-form')) changed(); }
    count();

    const keep = () => { const s = getSelection(); if (s.rangeCount && body.contains(s.anchorNode)) range = s.getRangeAt(0).cloneRange(); mark(); };
    const mark = () => { const n = getSelection().anchorNode; const el = n && (n.nodeType === 1 ? n : n.parentElement); if (!el || !body.contains(el)) return; const on = { h2: el.closest('h2'), h3: el.closest('h3'), quote: el.closest('blockquote:not(.pull)'), pull: el.closest('blockquote.pull'), ul: el.closest('ul'), ol: el.closest('ol'), link: el.closest('a'), bold: el.closest('b,strong'), italic: el.closest('i,em') }; $$('[data-tool]', root).forEach((b) => { if (b.dataset.tool in on) b.setAttribute('aria-pressed', Boolean(on[b.dataset.tool])); }); };
    document.addEventListener('selectionchange', keep);
    const restore = () => { body.focus(); if (range) { const s = getSelection(); s.removeAllRanges(); s.addRange(range); } };
    // Pictures, videos and dividers go in as whole blocks, after the paragraph being written.
    const insert = (html) => {
      restore(); let at = block()?.closest('#ed-body > *') || body.lastElementChild;
      const nodes = [...Object.assign(document.createElement('template'), { innerHTML: html }).content.children];
      for (const n of nodes) { if (at) at.after(n); else body.append(n); at = n; }
      getSelection().collapse(at, 0); changed();
    };
    const block = () => { const n = getSelection().anchorNode; return (n?.nodeType === 1 ? n : n?.parentElement)?.closest('h2,h3,blockquote,p,li'); };

    const ask = (html, submit) => { const f = $('#tool-form'); f.hidden = false; f.innerHTML = `${html}<button class="btn small" type="submit">Insert</button><button class="btn small ghost" type="button" data-x>Cancel</button><p class="form-error" role="alert"></p>`; $('input', f).focus(); f.onsubmit = async (e) => { e.preventDefault(); e.stopPropagation(); try { await submit(f); f.hidden = true; } catch (err) { $('.form-error', f).textContent = err.message; } }; $('[data-x]', f).onclick = () => { f.hidden = true; restore(); }; };
    const url = (v) => { if (!/^https?:\/\/\S+\.\S+/i.test(v)) throw new Error('Paste a full address that starts with https://'); return v; };
    const tools = {
      bold: () => document.execCommand('bold'), italic: () => document.execCommand('italic'), undo: () => document.execCommand('undo'), redo: () => document.execCommand('redo'),
      ul: () => document.execCommand('insertUnorderedList'), ol: () => document.execCommand('insertOrderedList'),
      hr: () => insert('<hr><p><br></p>'),
      h2: () => fmt('h2'), h3: () => fmt('h3'), quote: () => fmt('blockquote'), pull: () => fmt('blockquote', 'pull'),
      link: () => { const inA = getSelection().anchorNode?.parentElement?.closest('a'); if (inA && body.contains(inA)) { document.execCommand('unlink'); return; } if (!range || range.collapsed) { toast('Select the words to link first.'); return; } ask('<label for="t-url">Link to</label><input id="t-url" type="url" placeholder="https://">', (f) => { const u = url($('#t-url', f).value.trim()); restore(); document.execCommand('createLink', false, u); changed(); }); },
      image: () => ask('<label for="t-file">Picture</label><input id="t-file" type="file" accept="image/*"><label for="t-alt">Description</label><input id="t-alt" type="text"><label for="t-cap">Caption</label><input id="t-cap" type="text">', async (f) => { const file = $('#t-file', f).files[0]; if (!file) throw new Error('Choose a picture.'); const src = await backend.uploadImage(await shrink(file, isDemo ? 1100 : 1800)); insert(`<figure><img src="${esc(src)}" alt="${esc($('#t-alt', f).value)}"><figcaption>${esc($('#t-cap', f).value) || '<br>'}</figcaption></figure><p><br></p>`); }),
      video: () => ask('<label for="t-vid">YouTube or Vimeo address</label><input id="t-vid" type="url" placeholder="https://"><label for="t-cap">Caption</label><input id="t-cap" type="text">', (f) => { const v = parseVideo($('#t-vid', f).value); if (!v) throw new Error('Paste the address of a YouTube or Vimeo video.'); insert(`<figure class="video" data-video="${v.key}"><a href="${v.link}">Play video (${v.name})</a><figcaption>${esc($('#t-cap', f).value) || '<br>'}</figcaption></figure><p><br></p>`); }),
    };
    function fmt(tag, cls = '') {
      const now = block(); const same = now?.closest(tag) && now.closest(tag).className === cls;
      document.execCommand('formatBlock', false, same ? 'p' : tag);
      const b = getSelection().anchorNode?.parentElement?.closest(tag); if (b && !same) { if (cls) b.className = cls; else b.removeAttribute('class'); }
    }
    const bar = $('.toolbar', root);
    bar.addEventListener('mousedown', (e) => e.preventDefault()); // keep the selection in the story
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-tool]'); if (!b) return; restore(); tools[b.dataset.tool](); keep(); if (!['link', 'image', 'video'].includes(b.dataset.tool)) changed(); });
    body.addEventListener('paste', (e) => { e.preventDefault(); const html = e.clipboardData.getData('text/html'); if (html) document.execCommand('insertHTML', false, cleanBody(html)); else document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
    // Return leaves a quote: the next paragraph is plain text again.
    body.addEventListener('keyup', (e) => { if (e.key !== 'Enter' || e.shiftKey) return; const b = block(); const q = b?.closest('blockquote'); if (q && !q.textContent.trim()) { document.execCommand('formatBlock', false, 'p'); block()?.closest('p')?.removeAttribute('class'); } });
    body.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); });
    return () => { autosave.flush(); document.removeEventListener('selectionchange', keep); root.removeEventListener('input', onInput); range = null; };
  },
};

function collect() {
  if (!$('#ed-body')) return;
  const v = (id) => $(`#${id}`).value;
  Object.assign(a, { title: v('ed-title').trim(), subtitle: v('ed-subtitle').trim(), excerpt: v('ed-excerpt').trim(), coverAlt: v('ed-alt').trim(), category: v('ed-cat'), publicationId: v('ed-pub') || null, body: cleanBody($('#ed-body').innerHTML) });
}
/** Writes happen one after another, so a slow save can never overwrite a newer one. */
const write = (fields = {}) => { busy = busy.catch(() => {}).then(async () => {
  const first = !a.id; const doc = { ...a, ...fields };
  if (!doc.slug) doc.slug = `${slugify(doc.title) || 'draft'}-${Math.random().toString(36).slice(2, 8)}`;
  const id = await act('saveArticle', doc);
  Object.assign(a, fields, { id, slug: doc.slug });
  if (first && location.hash === '#edit-new') history.replaceState(history.state, '', `#edit-${id}`);
}); return busy; };
const autosave = debounce(async () => {
  const doc = a; collect();
  if (!doc.id && !doc.title && !plainText(doc.body) && !doc.cover) { say('New draft'); return; }
  try {
    if (isDraft()) { await write(); say(`Draft saved ${clock()}`); }
    else { localStorage.setItem(key(), JSON.stringify(a)); say(`Changes kept ${clock()}. Press Update to publish them.`); }
  } catch (e) { say('Not saved'); toast(e.message, 'bad'); }
}, 800);

const ready = () => {
  collect();
  if (!a.title) throw new Error('Give the story a title first.');
  if (!plainText(a.body)) throw new Error('The story is empty.');
  if (!a.category) throw new Error('Choose a category first.');
};
const cleanSlug = () => { const base = slugify(a.title) || 'story'; let s = base; for (let n = 2; state.articles.some((x) => x.slug === s && x.id !== a.id); n += 1) s = `${base}-${n}`; return s; };
async function send(publishedAt, scheduled) {
  ready(); autosave.cancel();
  const excerpt = a.excerpt || (() => { const t = plainText(a.body); return t.length > 180 ? `${t.slice(0, 177).replace(/\s\S*$/, '')}…` : t; })();
  const f = { status: scheduled ? 'scheduled' : 'published', publishedAt, excerpt, slug: cleanSlug() };
  try { await write(f); } catch (e) { if (!/duplicate|unique/i.test(e.message)) throw e; await write({ ...f, slug: `${f.slug}-${Date.now().toString(36).slice(-4)}` }); }
  forget(); closeDialog();
}
const local = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export const actions = {
  'ask-publish': () => {
    ready();
    openDialog(`<h2>Publish “${esc(a.title)}”</h2>${when(!a.cover, '<p>It has no cover picture. It will appear as a text story.</p>')}<form class="stack" data-form="publish" novalidate><fieldset class="choices"><legend>When</legend><label><input type="radio" name="when" value="now" checked> Now</label><label><input type="radio" name="when" value="later"> At a set time</label></fieldset>
      <div class="field"><label for="pub-at">Date and time</label><input id="pub-at" name="at" type="datetime-local" value="${local(new Date(Date.now() + 864e5))}"></div><p class="form-error" role="alert"></p><button class="btn" type="submit">Publish</button></form>`, { label: 'Publish' });
  },
  'update-story': async () => { ready(); autosave.cancel(); await write({ slug: a.slug }); forget(); say('Published'); toast('Story updated.'); },
  'editor-unpublish': async () => { collect(); autosave.cancel(); await write({ status: 'draft' }); forget(); $('#editor-buttons').innerHTML = buttons(); say('Draft saved'); toast('Moved back to drafts.'); },
  'edit-preview': (el) => {
    const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on); el.textContent = on ? 'Keep writing' : 'Preview'; collect();
    const p = $('#editor-preview'); p.hidden = !on; $('#editor-form').hidden = on;
    if (on) { p.innerHTML = `<article class="story">${story({ ...a, author: state.user, publication: state.publications.find((x) => x.id === a.publicationId), categoryName: categories.find((c) => c.id === a.category)?.name, minutes: readingTime(a.body) }, { preview: true })}</article>`; mountVideos(p); scrollTo(0, 0); }
  },
  'pick-cover': () => {
    openDialog(`<h2>Choose a cover</h2><form class="stack" data-form="cover"><div class="field"><label for="cover-file">Upload a picture</label><input id="cover-file" name="file" type="file" accept="image/*"></div><p class="form-error" role="alert"></p><button class="btn small" type="submit">Use this picture</button></form><h3>Or use one from the library</h3><div class="library">${library.map((n) => `<button data-action="library-cover" data-id="assets/img/${n}.webp" aria-label="${n.replace('-', ' ')}">${picture(`assets/img/${n}.webp`)}</button>`).join('')}</div>`, { label: 'Cover', cls: 'wide' });
  },
  'library-cover': (el) => setCover(el.dataset.id), 'drop-cover': () => setCover(''),
};
function setCover(src) { collect(); a.cover = src; a.coverFit = ''; a.coverPos = ''; a.coverCaption = ''; $('#cover-box').innerHTML = coverBox(); closeDialog(); say('Saving'); autosave(); }
export const forms = {
  cover: (f) => submitting(f, async (v) => { if (!v.file?.size) throw new Error('Choose a picture first.'); setCover(await backend.uploadImage(await shrink(v.file, isDemo ? 1300 : 2000))); }),
  publish: (f) => submitting(f, async (v) => {
    if (v.when === 'later') { const d = new Date(v.at); if (!(d > new Date())) throw new Error('Choose a time in the future.'); await send(d.toISOString(), true); toast(`Scheduled for ${dateTime(d)}.`); location.hash = 'studio-stories'; return; }
    await send(new Date().toISOString(), false); toast('Published.'); location.hash = `read-${a.slug}`;
  }),
};
