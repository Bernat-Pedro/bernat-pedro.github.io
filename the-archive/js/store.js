// The one place pages read data from. Pages never talk to a backend directly.
import { config } from './config.js';
import { categories } from './data/categories.js';
import { sampleStats, sampleSubscribers, sampleFollowers } from './data/engagement.js';
import { readingTime } from './lib/format.js';
import { demo } from './backend/demo.js';
import { live } from './backend/supabase.js';

export const backend = config.supabase.url && config.supabase.anonKey ? live : demo;
export const isDemo = backend.mode === 'demo';
export const state = { user: null, profiles: [], publications: [], articles: [], comments: [] };
export { categories };

const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);

/** Join authors, publications and categories onto articles once per load, so pages stay simple. */
async function reload() {
  const s = await backend.load();
  const people = new Map(s.profiles.map((p) => [p.id, p]));
  const pubs = new Map(s.publications.map((p) => [p.id, { ...p, owner: people.get(p.ownerId) }]));
  s.publications = [...pubs.values()];
  s.articles = s.articles.map((a) => ({
    ...a, author: people.get(a.authorId), publication: pubs.get(a.publicationId) || null,
    categoryName: categories.find((c) => c.id === a.category)?.name || '', minutes: readingTime(a.body),
  })).sort((a, b) => new Date(b.publishedAt || b.updatedAt || 0) - new Date(a.publishedAt || a.updatedAt || 0));
  s.comments = s.comments.map((c) => ({ ...c, author: people.get(c.authorId) }));
  Object.assign(state, s);
}
export async function start() { if (backend.init) await backend.init(); await reload(); }

/** Run a change, then refresh. `await act('mark', 'like', id, true)` */
export async function act(method, ...args) {
  const out = await backend[method](...args);
  await reload();
  for (const fn of listeners) fn();
  return out;
}

// ---- Reading the data -------------------------------------------------------

export const isLive = (a) => (a.status === 'published' || a.status === 'scheduled') && new Date(a.publishedAt) <= new Date();
export const published = () => state.articles.filter(isLive);
export const articleBySlug = (slug) => state.articles.find((a) => a.slug === slug);
export const articleById = (id) => state.articles.find((a) => a.id === id);
export const writer = (username) => state.profiles.find((p) => p.username === username);
export const publication = (slug) => state.publications.find((p) => p.slug === slug);
export const byWriter = (id) => published().filter((a) => a.authorId === id);
export const inPublication = (id) => published().filter((a) => a.publicationId === id);
export const writers = () => state.profiles.filter((p) => byWriter(p.id).length);
export const commentsFor = (id) => state.comments.filter((c) => c.articleId === id);
export const subFor = (publicationId = null) => state.subs.find((s) => (s.publicationId || null) === publicationId);

// Public counts add the invented sample figures to whatever has really been collected.
const collectedReads = (id) => state.views.filter((v) => v.articleId === id).reduce((n, v) => n + v.n, 0);
export const likeCount = (a) => (sampleStats[a.id]?.likes || 0) + (state.counts.like[a.id] || 0);
export const weekReads = (a) => (sampleStats[a.id]?.week || 0) + collectedReads(a.id);
export const subscriberCount = (p) => (sampleSubscribers[p.id] || 0) + (state.counts.subscribers[p.id] || 0);
export const followerCount = (w) => (sampleFollowers[w.id] || 0) + (state.counts.follow[w.id] || 0);

export const popular = () => [...published()].sort((a, b) => weekReads(b) - weekReads(a));
export const discussed = () => [...published()].sort((a, b) => commentsFor(b.id).length - commentsFor(a.id).length);
export const featured = () => published().find((a) => a.featured) || published()[0];
export const picks = () => published().filter((a) => a.editorsPick);

export function related(a, n = 3) {
  const s = (b) => (b.category === a.category ? 3 : 0) + (b.publicationId && b.publicationId === a.publicationId ? 2 : 0) + (b.authorId === a.authorId ? 1 : 0);
  return published().filter((b) => b.id !== a.id).map((b) => [s(b), b]).sort((x, y) => y[0] - x[0]).slice(0, n).map(([, b]) => b);
}
/** Ranked by what the reader has liked, saved and followed. Null when there is nothing to go on yet. */
export function recommended() {
  const seen = new Set([...state.mine.like, ...state.mine.bookmark]);
  const taste = published().filter((a) => seen.has(a.id));
  if (!taste.length && !state.mine.follow.size) return null;
  const s = (a) => taste.reduce((n, t) => n + (t.category === a.category ? 3 : 0) + (t.publicationId === a.publicationId ? 1 : 0) + (t.authorId === a.authorId ? 1 : 0), 0) + (state.mine.follow.has(a.authorId) ? 4 : 0);
  return published().filter((a) => !seen.has(a.id)).map((a) => [s(a), a]).sort((x, y) => y[0] - x[0]).map(([, a]) => a);
}
