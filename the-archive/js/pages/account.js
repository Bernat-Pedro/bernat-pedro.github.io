import { $, esc, when } from '../lib/dom.js';
import { act, articleById, backend, isDemo, state } from '../store.js';
import { isEmail, slugify } from '../lib/format.js';
import { shrink } from '../lib/images.js';
import { avatar, empty, field, submitting, toast } from '../components/ui.js';
import { card, writerCard } from '../components/cards.js';
import { takeReturn } from '../components/interactions.js';
import { subscriptionsBody } from './misc.js';

const demoNote = when(isDemo, '<p class="demo-note"><strong>This site is in demo mode.</strong> Accounts exist only in this browser and are not secure. Don’t use a password you use anywhere else.</p>');
const sheet = (title, body, foot = '') => `<div class="wrap page auth"><div class="auth-box"><h1>${title}</h1>${body}${when(foot, `<p class="auth-foot">${foot}</p>`)}</div></div>`;
const pass = (id, label, auto) => field({ id, label, type: 'password', auto, required: true, hint: auto === 'new-password' ? 'At least 8 characters.' : '', attrs: 'minlength="8"' });

export const signIn = {
  title: () => 'Sign in',
  render: () => sheet('Sign in', `${demoNote}<form class="stack" data-form="sign-in" novalidate>${field({ id: 'email', label: 'Email', type: 'email', auto: 'email', required: true })}${pass('password', 'Password', 'current-password')}<p class="form-error" role="alert"></p><button class="btn" type="submit">Sign in</button></form><p><a href="#reset">Forgotten password</a></p>
    ${when(isDemo, () => `<section class="try-sample"><h2>Or look around as a sample writer</h2><p>See the studio with stories already in it.</p><div class="sample-writers">${state.profiles.filter((p) => p.isSample).map((p) => `<button data-action="sample-login" data-id="${esc(p.id)}">${avatar(p, 'small')}<span>${esc(p.name)}</span></button>`).join('')}</div></section>`)}`, 'New here? <a href="#join">Create an account</a>'),
};
export const join = {
  title: () => 'Create an account',
  render: () => sheet('Create an account', `${demoNote}<form class="stack" data-form="join" novalidate>${field({ id: 'name', label: 'Name', auto: 'name', required: true, hint: 'Shown on your comments and stories.' })}${field({ id: 'email', label: 'Email', type: 'email', auto: 'email', required: true })}${pass('password', 'Password', 'new-password')}<p class="form-error" role="alert"></p><button class="btn" type="submit">Create account</button></form>`, 'Already have one? <a href="#sign-in">Sign in</a>'),
};
export const reset = {
  title: () => 'Reset your password',
  render: () => sheet('Reset your password', `<p>${isDemo ? 'A live site would email you a link. This demo can’t send email, so you will choose a new password on the next page.' : 'We will email you a link to choose a new one.'}</p><form class="stack" data-form="reset" novalidate>${field({ id: 'email', label: 'Email', type: 'email', auto: 'email', required: true })}<p class="form-error" role="alert"></p><button class="btn" type="submit">${isDemo ? 'Continue' : 'Email me a link'}</button></form>`, '<a href="#sign-in">Back to sign in</a>'),
};
export const newPassword = {
  title: () => 'Choose a new password',
  render: () => (backend.canSetPassword() ? sheet('Choose a new password', `<form class="stack" data-form="new-password" novalidate>${pass('password', 'New password', 'new-password')}<p class="form-error" role="alert"></p><button class="btn" type="submit">Save password</button></form>`)
    : sheet('This link has expired', '<p>Password links work once and only for a short time.</p><p><a class="btn" href="#reset">Start again</a></p>')),
};

const tabs = [['account', 'Profile'], ['account-saved', 'Saved stories'], ['account-following', 'Following'], ['account-subscriptions', 'Subscriptions']];
const linkFields = [['website', 'Website'], ['mastodon', 'Mastodon'], ['instagram', 'Instagram'], ['bluesky', 'Bluesky']];
let newAvatar = null;
const panes = {
  profile: (u) => `<form class="stack wide" data-form="profile" novalidate><div class="avatar-edit"><span id="avatar-now">${avatar(u, 'large')}</span><label class="btn small ghost">Choose a picture<input id="avatar-file" type="file" accept="image/*" class="sr"></label></div>
    ${field({ id: 'name', label: 'Display name', value: u.name, required: true })}${field({ id: 'username', label: 'Username', value: u.username, required: true, hint: 'Used in the address of your profile. Letters, numbers and hyphens.' })}
    <div class="field"><label for="bio">Biography</label><textarea id="bio" name="bio" rows="3" maxlength="280">${esc(u.bio)}</textarea></div>${field({ id: 'location', label: 'Place', value: u.location || '' })}
    <fieldset><legend>Links</legend>${linkFields.map(([k, t]) => field({ id: `link-${k}`, label: t, type: 'url', value: u.links?.[k] || '', attrs: 'placeholder="https://"' })).join('')}</fieldset>
    <p class="form-error" role="alert"></p><button class="btn" type="submit">Save profile</button></form>
    ${when(isDemo, '<section class="danger"><h2>Demo data</h2><p>Delete every account, draft, comment and subscription kept in this browser.</p><button class="btn small ghost" data-action="demo-reset">Clear demo data</button></section>')}`,
  saved: () => { const list = [...state.mine.bookmark].map(articleById).filter(Boolean); return list.length ? `<div class="trio">${list.map((a) => card(a, { size: 'm' })).join('')}</div>` : empty('Nothing saved yet', 'Press Save on any story and it will wait for you here.', '<a class="btn" href="#discover">Find something to read</a>'); },
  following: () => { const list = state.profiles.filter((p) => state.mine.follow.has(p.id)); return list.length ? `<div class="writer-grid">${list.map(writerCard).join('')}</div>` : empty('You aren’t following anyone', 'Follow a writer and their stories will count towards your recommendations.', '<a class="btn" href="#publications">Meet the writers</a>'); },
  subscriptions: subscriptionsBody,
};
export const account = {
  title: () => 'Account',
  private: true,
  render({ tab = 'profile' }) {
    newAvatar = null;
    return `<div class="wrap page"><header class="page-head"><h1>Account</h1></header><nav class="tabs" aria-label="Account">${tabs.map(([h, t]) => `<a href="#${h}" ${h === (tab === 'profile' ? 'account' : `account-${tab}`) ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${(panes[tab] || panes.profile)(state.user)}</div>`;
  },
  mount(root) {
    $('#avatar-file', root)?.addEventListener('change', async (e) => {
      try { newAvatar = await shrink(e.target.files[0], 320); $('#avatar-now').innerHTML = avatar({ avatar: URL.createObjectURL(newAvatar) }, 'large'); toast('Picture ready. Save your profile to keep it.'); } catch (err) { toast(err.message, 'bad'); }
    });
  },
};

const enter = (fallback = 'account') => { const to = takeReturn() || fallback; if (location.hash.slice(1) === to) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = to; };
const check = ({ email, password }) => { if (!isEmail(email)) throw new Error('Enter a full email address, like you@example.com.'); if (password !== undefined && password.length < 8) throw new Error('Use a password of at least 8 characters.'); };
export const forms = {
  'sign-in': (f) => submitting(f, async (v) => { check(v); await act('signIn', v); toast(`Welcome back, ${state.user?.name.split(' ')[0] || ''}.`); enter('home'); }),
  join: (f) => submitting(f, async (v) => {
    if (!v.name.trim()) throw new Error('Add your name.'); check(v);
    const { signedIn } = await act('signUp', v);
    if (signedIn) { toast('Account created.'); enter(); } else f.replaceWith(Object.assign(document.createElement('p'), { textContent: `Check ${v.email} for a link to confirm your account.` }));
  }),
  reset: (f) => submitting(f, async (v) => { check(v); const { immediate } = await backend.requestReset(v.email); if (immediate) location.hash = 'new-password'; else f.replaceWith(Object.assign(document.createElement('p'), { textContent: 'If that address has an account, a link is on its way.' })); }),
  'new-password': (f) => submitting(f, async (v) => { check({ email: 'a@bc.de', ...v }); await act('setPassword', v.password); toast('Password saved.'); location.hash = 'account'; }),
  profile: (f) => submitting(f, async (v) => {
    const username = slugify(v.username);
    if (!v.name.trim() || !username) throw new Error('Name and username can’t be empty.');
    const links = {};
    for (const [k, t] of linkFields) { const u = v[`link-${k}`].trim(); if (u && !/^https?:\/\/\S+\.\S+/i.test(u)) throw new Error(`${t}: start the address with https://`); if (u) links[k] = u; }
    const pic = newAvatar ? await backend.uploadImage(newAvatar) : state.user.avatar || '';
    await act('updateProfile', { name: v.name.trim(), username, bio: v.bio.trim(), location: v.location.trim(), links, avatar: pic });
    newAvatar = null; $('#username').value = username; toast('Profile saved.');
  }),
};
export const actions = {
  'sample-login': async (el) => { await act('signInAsSample', el.dataset.id); toast(`You are looking around as ${state.user.name}.`); enter('studio'); },
  'sign-out': async () => { await act('signOut'); toast('Signed out.'); if (/^(account|studio|edit)/.test(location.hash.slice(1))) location.hash = 'home'; else dispatchEvent(new HashChangeEvent('hashchange')); },
  'demo-reset': async (el) => {
    if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Press again to delete it all'; return; }
    backend.reset(); await act('signOut'); toast('Demo data cleared.'); location.hash = 'home';
  },
};
