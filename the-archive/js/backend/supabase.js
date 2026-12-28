// Live backend. Uses only the public anon key: what each person may read or change is decided
// by the Row Level Security policies in supabase/schema.sql, never by this file.
import { config } from '../config.js';
import { slugify } from '../lib/format.js';

const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm';
const GUEST = 'the-archive/guest-subs';
const uuid = () => crypto.randomUUID();
const readGuest = () => { try { return JSON.parse(localStorage.getItem(GUEST) || '[]'); } catch { return []; } };
const writeGuest = (v) => { try { localStorage.setItem(GUEST, JSON.stringify(v)); } catch { /* not remembered on this device */ } };

const ARTICLE = { id: 'id', slug: 'slug', author_id: 'authorId', publication_id: 'publicationId', category: 'category', title: 'title', subtitle: 'subtitle', excerpt: 'excerpt', cover: 'cover', cover_alt: 'coverAlt', cover_caption: 'coverCaption', cover_pos: 'coverPos', cover_fit: 'coverFit', body: 'body', status: 'status', published_at: 'publishedAt', editors_pick: 'editorsPick', pick_note: 'pickNote', featured: 'featured', is_sample: 'isSample', created_at: 'createdAt', updated_at: 'updatedAt' };
const PUB = { id: 'id', slug: 'slug', name: 'name', owner_id: 'ownerId', tagline: 'tagline', description: 'description', category: 'category', cover: 'cover', tone: 'tone', format: 'format', is_sample: 'isSample' };
const PROFILE = { id: 'id', username: 'username', name: 'name', bio: 'bio', location: 'location', links: 'links', avatar: 'avatar', is_sample: 'isSample', created_at: 'createdAt' };
const COMMENT = { id: 'id', article_id: 'articleId', author_id: 'authorId', author_name: 'authorName', body: 'body', parent_id: 'parentId', likes: 'likes', is_sample: 'isSample', created_at: 'createdAt' };
const SUB = { id: 'id', email: 'email', publication_id: 'publicationId', created_at: 'createdAt' };
const to = (m) => (row) => Object.fromEntries(Object.entries(m).filter(([k]) => k in row).map(([k, v]) => [v, row[k]]));
// Columns a writer may set. The database refuses the others (editors_pick, featured, is_sample).
const WRITABLE = ['slug', 'publication_id', 'category', 'title', 'subtitle', 'excerpt', 'cover', 'cover_alt', 'cover_caption', 'cover_pos', 'cover_fit', 'body', 'status', 'published_at'];
const MARKS = { like: ['likes', 'article_id'], bookmark: ['bookmarks', 'article_id'], follow: ['follows', 'writer_id'], commentLike: ['comment_likes', 'comment_id'] };

let sb, user = null, recovering = false;
const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const need = () => { if (!user) throw new Error('Sign in first.'); return user.id; };
const home = () => config.siteUrl || location.origin + location.pathname;

export const live = {
  mode: 'live',

  async init() {
    const { createClient } = await import(LIB);
    // PKCE keeps sign-in codes out of the #fragment, which this site uses for its pages.
    sb = createClient(config.supabase.url, config.supabase.anonKey, { db: { schema: 'archive' }, auth: { flowType: 'pkce' } });
    sb.auth.onAuthStateChange((event, session) => {
      user = session?.user || null;
      if (event === 'PASSWORD_RECOVERY') { recovering = true; setTimeout(() => { location.hash = 'new-password'; }); }
    });
    user = (await sb.auth.getSession()).data.session?.user || null;
  },

  async load() {
    const own = (kind) => { const [t, c] = MARKS[kind]; return user ? sb.from(t).select(c).then((r) => new Set(ok(r).map((x) => x[c]))) : new Set(); };
    const [profiles, publications, articles, comments, counts, like, bookmark, follow, commentLike, myR, mySubs] = await Promise.all([
      sb.from('profiles').select('*').then(ok), sb.from('publications').select('*').then(ok),
      sb.from('articles').select('*').then(ok), sb.from('comments').select('*').order('created_at').then(ok),
      sb.rpc('public_counts').then(ok),
      own('like'), own('bookmark'), own('follow'), own('commentLike'),
      user ? sb.from('reactions').select('article_id,kind').then(ok) : [],
      user ? sb.from('subscriptions').select('id,email,publication_id,created_at').then(ok) : [],
    ]);
    const people = profiles.map(to(PROFILE));
    let p = user && people.find((x) => x.id === user.id);
    if (user && !p) { // an account made in another app that shares this Supabase project
      ok(await sb.rpc('ensure_profile'));
      p = to(PROFILE)(ok(await sb.from('profiles').select('*').eq('id', user.id).single())); people.push(p);
    }
    return {
      user: p ? { ...p, email: user.email } : null,
      profiles: people, publications: publications.map(to(PUB)), articles: articles.map(to(ARTICLE)), comments: comments.map(to(COMMENT)),
      mine: { like, bookmark, follow, commentLike },
      counts: { like: counts.likes, follow: counts.follows, commentLike: counts.comment_likes, subscribers: counts.subscribers },
      reactions: counts.reactions,
      myReactions: Object.fromEntries(myR.map((r) => [r.article_id, r.kind])),
      subs: user ? mySubs.map(to(SUB)) : readGuest(),
      views: Object.entries(counts.week_views).map(([articleId, n]) => ({ articleId, n, week: true })),
    };
  },

  async signUp({ name, email, password }) {
    const d = ok(await sb.auth.signUp({ email: email.trim(), password, options: { data: { name: name.trim(), username: slugify(name) }, emailRedirectTo: home() } }));
    user = d.session?.user || null;
    return { signedIn: Boolean(d.session) };
  },
  async signIn({ email, password }) { user = ok(await sb.auth.signInWithPassword({ email: email.trim(), password })).user; },
  async signOut() { ok(await sb.auth.signOut()); user = null; },
  async requestReset(email) { ok(await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: home() })); return { immediate: false }; },
  canSetPassword() { return recovering || Boolean(user); },
  async setPassword(password) { ok(await sb.auth.updateUser({ password })); recovering = false; },
  async updateProfile({ username, name, bio, location: place, links, avatar }) {
    const { error } = await sb.from('profiles').update({ username, name, bio, location: place, links, avatar }).eq('id', need());
    if (error) throw new Error(error.code === '23505' ? 'That username is taken.' : error.message);
  },

  async mark(kind, ref, on) {
    const [t, c] = MARKS[kind]; const user_id = need();
    if (on) { const { error } = await sb.from(t).insert({ [c]: ref, user_id }); if (error && error.code !== '23505') throw new Error(error.message); }
    else ok(await sb.from(t).delete().eq(c, ref).eq('user_id', user_id));
  },
  async react(articleId, kind) {
    const user_id = need();
    ok(await sb.from('reactions').delete().eq('article_id', articleId).eq('user_id', user_id));
    if (kind) ok(await sb.from('reactions').insert({ article_id: articleId, user_id, kind }));
  },
  async addComment({ articleId, body, parentId }) { ok(await sb.from('comments').insert({ article_id: articleId, author_id: need(), body, parent_id: parentId || null })); },
  async deleteComment(id) { ok(await sb.from('comments').delete().eq('id', id)); },

  async subscribe(email, publicationId = null) {
    const id = ok(await sb.rpc('subscribe', { p_email: email.trim(), p_publication: publicationId }));
    if (!id) return { already: true };
    if (!user) writeGuest([...readGuest(), { id, email: email.trim().toLowerCase(), publicationId, createdAt: new Date().toISOString() }]);
    return { already: false };
  },
  async unsubscribe(id) { ok(await sb.rpc('unsubscribe', { p_id: id })); writeGuest(readGuest().filter((s) => s.id !== id)); },

  async saveArticle(a) {
    const author_id = need();
    const row = Object.fromEntries(WRITABLE.map((k) => [k, a[ARTICLE[k]] ?? null]));
    if (a.id) { ok(await sb.from('articles').update(row).eq('id', a.id)); return a.id; }
    const id = uuid();
    ok(await sb.from('articles').insert({ ...row, id, author_id }));
    return id;
  },
  async deleteArticle(id) { ok(await sb.from('articles').delete().eq('id', id)); },
  async savePublication(p) {
    const { slug, name, tagline, description, category, cover, tone, format } = p;
    const row = { slug, name, tagline, description, category, cover, tone, format };
    if (p.id) { ok(await sb.from('publications').update(row).eq('id', p.id)); return p.id; }
    const id = uuid();
    ok(await sb.from('publications').insert({ ...row, id, owner_id: need() }));
    return id;
  },
  async uploadImage(blob) {
    const path = `${need()}/${uuid()}.webp`;
    ok(await sb.storage.from('archive-images').upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000' }));
    return sb.storage.from('archive-images').getPublicUrl(path).data.publicUrl;
  },

  async recordView(articleId) { await sb.rpc('record_view', { p_article: articleId }); },
  async writerStats() {
    const d = ok(await sb.rpc('writer_stats'));
    return { views: d.views.map((v) => ({ articleId: v.article_id, day: v.day, n: v.n })), subscribers: d.subscribers };
  },
  async sendMessage({ name, email, body }) { ok(await sb.from('contact_messages').insert({ name, email, body })); return { delivered: true }; },
};
