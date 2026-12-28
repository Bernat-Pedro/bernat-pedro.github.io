import { $, esc, reducedMotion } from './lib/dom.js';
import { refreshParts } from './lib/parts.js';
import { onChange, start, state } from './store.js';
import { match } from './router.js';
import { closeDialog, toast } from './components/ui.js';
import { footer, header, markNav, setMenu } from './components/chrome.js';
import { openSearch } from './components/search.js';
import * as subscribe from './components/subscribe.js';
import * as interactions from './components/interactions.js';
import * as article from './pages/article.js';
import * as discover from './pages/discover.js';
import * as archive from './pages/archive.js';
import * as account from './pages/account.js';
import * as studio from './pages/studio.js';
import * as editor from './pages/editor.js';
import * as misc from './pages/misc.js';
import { signIn } from './pages/account.js';

const modules = [subscribe, interactions, article, discover, archive, account, studio, editor, misc];
const actions = Object.assign({
  'open-search': openSearch, 'close-dialog': closeDialog,
  'toggle-menu': (el) => setMenu(el.getAttribute('aria-expanded') !== 'true'),
}, ...modules.map((m) => m.actions || {}));
const forms = Object.assign({}, ...modules.map((m) => m.forms || {}));

const main = $('#main');
let leave = null, current = null;
const places = new Map(); // scroll position of each visited page, for the Back button

function show() {
  let { page, nav, params, name } = match(location.hash);
  if (page.private && !state.user) { page = signIn; params = {}; } // the address stays, so signing in lands on it
  // A history entry we have already stamped means the reader came here with Back or Forward.
  const back = Boolean(history.state?.seen); try { history.replaceState({ seen: true }, ''); } catch { /* sandboxed */ }
  const paint = () => {
    if (leave) leave(); leave = null;
    main.innerHTML = page.render(params);
    main.className = `page-${nav || 'other'}`;
    document.body.classList.toggle('on-home', nav === 'home'); document.body.classList.remove('scrolled');
    document.title = page.title(params) ? `${page.title(params)} | The Archive` : 'The Archive';
    markNav(nav); setMenu(false);
    leave = page.mount?.(main, params) || null;
    scrollTo({ top: back ? places.get(name) || 0 : 0, behavior: 'instant' });
  };
  const moved = current !== null && current !== name; current = name;
  if (moved && document.startViewTransition && !reducedMotion() && !document.hidden) document.startViewTransition(paint); else paint();
  if (moved) main.focus({ preventScroll: true });
}
addEventListener('hashchange', () => { closeDialog(); show(); });
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]');
  if (link) { places.set(current, scrollY); document.querySelectorAll('details.menu[open]').forEach((d) => { d.open = false; }); setMenu(false); if (link.getAttribute('href').slice(1) === current) scrollTo({ top: 0 }); }
  document.querySelectorAll('details.menu[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  if (e.target.id === 'dialog') closeDialog();
  const el = e.target.closest('[data-action]'); const fn = el && actions[el.dataset.action];
  if (fn) Promise.resolve().then(() => fn(el, e)).catch((err) => toast(err.message, 'bad'));
  if (el?.dataset.action === 'to-comments') e.preventDefault();
});
document.addEventListener('submit', (e) => { e.preventDefault(); const f = forms[e.target.dataset.form]; if (f) f(e.target); });
addEventListener('keydown', (e) => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
  if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey) && !e.target.isContentEditable)) { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape') setMenu(false);
});
addEventListener('scroll', () => { places.set(current, scrollY); document.body.classList.toggle('scrolled', scrollY > ($('.wordmark')?.offsetHeight || 0)); }, { passive: true });
onChange(refreshParts);

start().then(() => {
  $('#site-header').innerHTML = header(); $('#site-footer').innerHTML = footer(); show();
}).catch((e) => { main.innerHTML = `<div class="wrap page"><div class="empty"><h1>The Archive didn’t open</h1><p>${esc(e.message)}</p><p>Check your connection and reload the page. If you run this site, check the address and key in js/config.js.</p></div></div>`; });
