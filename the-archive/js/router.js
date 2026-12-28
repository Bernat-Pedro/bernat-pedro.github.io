// Every page is a plain #name, so links work on any static host with no server rules.
import home from './pages/home.js';
import discover from './pages/discover.js';
import article from './pages/article.js';
import archive from './pages/archive.js';
import editor from './pages/editor.js';
import * as pubs from './pages/publications.js';
import * as acct from './pages/account.js';
import * as studio from './pages/studio.js';
import * as misc from './pages/misc.js';

const exact = {
  '': [home, 'home'], home: [home, 'home'], discover: [discover, 'discover'], publications: [pubs.index, 'publications'], archive: [archive, 'archive'], about: [misc.about, 'about'],
  subscriptions: [misc.subscriptions], 'sign-in': [acct.signIn], join: [acct.join], reset: [acct.reset], 'new-password': [acct.newPassword],
  account: [acct.account], studio: [studio.overview], 'studio-stories': [studio.stories], 'studio-publications': [studio.pubs], 'studio-analytics': [studio.analytics],
};
const prefixed = [
  ['read-', (slug) => [article, 'discover', { slug }]], ['writer-', (username) => [pubs.person, 'publications', { username }]], ['pub-', (slug) => [pubs.single, 'publications', { slug }]],
  ['discover-', (category) => [discover, 'discover', { category }]], ['account-', (tab) => [acct.account, '', { tab }]], ['edit-', (id) => [editor, '', { id }]],
];
export function match(hash) {
  const name = decodeURIComponent(hash.replace(/^#/, ''));
  if (exact[name]) return { page: exact[name][0], nav: exact[name][1] || '', params: {}, name };
  for (const [p, f] of prefixed) if (name.startsWith(p)) { const [page, nav, params] = f(name.slice(p.length)); return { page, nav, params, name }; }
  return { page: misc.missing, nav: '', params: {}, name };
}
