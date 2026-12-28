// Demo backend: the whole site works, but everything lives in this one browser.
// Nothing is sent anywhere, no email is delivered, and the accounts are not secure.
import { authors } from '../data/authors.js';
import { publications } from '../data/publications.js';
import { articles } from '../data/articles.js';
import { comments } from '../data/engagement.js';
import { localDay, slugify } from '../lib/format.js';
import { toDataUrl } from '../lib/images.js';

const KEY = 'the-archive/v1';
const empty = () => ({ accounts: [], session: null, profiles: {}, publications: {}, articles: {}, removed: [], comments: [], removedComments: [], marks: [], reactions: [], subs: [], views: [], messages: [] });
const uid = (p) => `${p}-${crypto.getRandomValues(new Uint32Array(2)).reduce((s, n) => s + n.toString(36), '')}`;

let db = empty();
try { db = { ...empty(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* storage unavailable: keep going in memory */ }

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {
    if (e?.name === 'QuotaExceededError') throw new Error('This browser’s storage is full. Remove an image or delete a draft, then try again.');
  }
}
async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100000 }, key, 256);
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
const merge = (base, over) => [...base.map((x) => ({ ...x, ...over[x.id] })), ...Object.values(over).filter((x) => !base.some((b) => b.id === x.id))];
const me = () => { if (!db.session) throw new Error('Sign in first.'); return db.session; };
const tally = (rows, key) => rows.reduce((o, r) => { o[r[key]] = (o[r[key]] || 0) + 1; return o; }, {});

export const demo = {
  mode: 'demo',

  async load() {
    const profiles = merge(authors, db.profiles);
    const acct = db.accounts.find((a) => a.id === db.session);
    const profile = profiles.find((p) => p.id === db.session);
    const mine = (kind) => new Set(db.marks.filter((m) => m.kind === kind && m.by === db.session).map((m) => m.ref));
    const count = (kind) => tally(db.marks.filter((m) => m.kind === kind), 'ref');
    const reactions = {};
    for (const r of db.reactions) { (reactions[r.articleId] ||= {})[r.kind] = (reactions[r.articleId][r.kind] || 0) + 1; }
    return {
      user: profile ? { ...profile, email: acct?.email || '', isSampleLogin: !acct } : null,
      profiles,
      publications: merge(publications, db.publications),
      articles: merge(articles.map((a) => ({ status: 'published', isSample: true, ...a })), db.articles).filter((a) => !db.removed.includes(a.id)),
      comments: [...comments, ...db.comments].filter((c) => !db.removedComments.includes(c.id)),
      mine: { like: mine('like'), bookmark: mine('bookmark'), follow: mine('follow'), commentLike: mine('commentLike') },
      counts: { like: count('like'), follow: count('follow'), commentLike: count('commentLike'), subscribers: tally(db.subs.filter((s) => s.publicationId), 'publicationId') },
      reactions,
      myReactions: Object.fromEntries(db.reactions.filter((r) => r.by === db.session).map((r) => [r.articleId, r.kind])),
      subs: db.subs,
      views: db.views,
    };
  },

  async signUp({ name, email, password }) {
    email = email.trim().toLowerCase();
    if (db.accounts.some((a) => a.email === email)) throw new Error('There is already an account with that email in this browser. Sign in instead.');
    const id = uid('u'), salt = uid('s');
    const base = slugify(name) || 'reader';
    const taken = new Set([...authors.map((a) => a.username), ...Object.values(db.profiles).map((p) => p.username)]);
    let username = base; for (let n = 2; taken.has(username); n += 1) username = `${base}-${n}`;
    db.accounts.push({ id, email, salt, hash: await hash(password, salt) });
    db.profiles[id] = { id, username, name: name.trim(), bio: '', location: '', links: {}, avatar: '', createdAt: new Date().toISOString() };
    db.session = id; save();
    return { signedIn: true };
  },
  async signIn({ email, password }) {
    const a = db.accounts.find((x) => x.email === email.trim().toLowerCase());
    if (!a || a.hash !== await hash(password, a.salt)) throw new Error('That email and password don’t match an account in this browser.');
    db.session = a.id; save();
  },
  /** Demo only: walk into the studio as one of the invented writers. */
  async signInAsSample(id) { if (authors.some((a) => a.id === id)) { db.session = id; save(); } },
  async signOut() { db.session = null; save(); },
  async requestReset(email) {
    // There is no way to send mail from a page, so the demo goes straight to the next step.
    const a = db.accounts.find((x) => x.email === email.trim().toLowerCase());
    if (!a) throw new Error('No account with that email exists in this browser.');
    this.resetting = a.id;
    return { immediate: true };
  },
  canSetPassword() { return Boolean(this.resetting); },
  async setPassword(password) {
    const a = db.accounts.find((x) => x.id === this.resetting);
    if (!a) throw new Error('Start again from “Forgotten password”.');
    a.salt = uid('s'); a.hash = await hash(password, a.salt); db.session = a.id; this.resetting = null; save();
  },
  async updateProfile(fields) {
    const id = me();
    const all = merge(authors, db.profiles);
    if (all.some((p) => p.username === fields.username && p.id !== id)) throw new Error('That username is taken.');
    db.profiles[id] = { ...all.find((p) => p.id === id), ...fields }; save();
  },

  async mark(kind, ref, on) {
    const by = me();
    db.marks = db.marks.filter((m) => !(m.kind === kind && m.ref === ref && m.by === by));
    if (on) db.marks.push({ kind, ref, by, at: new Date().toISOString() });
    save();
  },
  async react(articleId, kind) {
    const by = me();
    db.reactions = db.reactions.filter((r) => !(r.articleId === articleId && r.by === by));
    if (kind) db.reactions.push({ articleId, kind, by, at: new Date().toISOString() });
    save();
  },
  async addComment({ articleId, body, parentId }) { db.comments.push({ id: uid('c'), articleId, authorId: me(), body, parentId: parentId || null, createdAt: new Date().toISOString(), likes: 0 }); save(); },
  async deleteComment(id) { me(); db.removedComments.push(id); save(); },

  async subscribe(email, publicationId = null) {
    email = email.trim().toLowerCase();
    if (db.subs.some((s) => s.email === email && s.publicationId === publicationId)) return { already: true };
    db.subs.push({ id: uid('n'), email, publicationId, profileId: db.session, createdAt: new Date().toISOString() }); save();
    return { already: false };
  },
  async unsubscribe(id) { db.subs = db.subs.filter((s) => s.id !== id); save(); },

  async saveArticle(a) {
    const authorId = me();
    const now = new Date().toISOString();
    const id = a.id || uid('a');
    db.articles[id] = { ...a, id, authorId, updatedAt: now, createdAt: a.createdAt || now }; save();
    return id;
  },
  async deleteArticle(id) { me(); delete db.articles[id]; if (articles.some((a) => a.id === id)) db.removed.push(id); save(); },
  async savePublication(p) { const ownerId = me(); const id = p.id || uid('p'); db.publications[id] = { ...p, id, ownerId }; save(); return id; },
  async uploadImage(blob) { return toDataUrl(blob); },

  async recordView(articleId) {
    const d = localDay();
    const row = db.views.find((v) => v.articleId === articleId && v.day === d);
    if (row) row.n += 1; else db.views.push({ articleId, day: d, n: 1 });
    save();
  },
  /** Collected numbers for the signed-in writer. */
  async writerStats(articleIds, publicationIds) {
    return {
      views: db.views.filter((v) => articleIds.includes(v.articleId)),
      subscribers: db.subs.filter((s) => publicationIds.includes(s.publicationId)).map((s) => localDay(new Date(s.createdAt))),
    };
  },
  async sendMessage(m) { db.messages.push({ ...m, at: new Date().toISOString() }); save(); return { delivered: false }; },
  reset() { db = empty(); try { localStorage.removeItem(KEY); } catch { /* nothing stored */ } },
};
