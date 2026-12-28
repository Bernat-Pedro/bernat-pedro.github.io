// Header, mobile menu and footer.
import { $, $$, esc, when } from '../lib/dom.js';
import { definePart, part } from '../lib/parts.js';
import { config } from '../config.js';
import { isDemo, state } from '../store.js';
import { icon } from './icons.js';
import { avatar } from './ui.js';
import { safeUrl } from '../lib/dom.js';

const nav = [['home', 'Home'], ['discover', 'Discover'], ['publications', 'Publications'], ['archive', 'Archive'], ['about', 'About']];
const links = () => nav.map(([h, t]) => `<a href="#${h}" data-nav="${h}">${t}</a>`).join('');

definePart('account-menu', () => {
  const u = state.user;
  if (!u) return '<a class="nav-link" href="#sign-in">Sign in</a>';
  return `<details class="menu"><summary aria-label="Your account">${avatar(u, 'small')}</summary><div class="menu-panel">
    <p><strong>${esc(u.name)}</strong><br><span class="quiet">${esc(u.isSampleLogin ? 'Sample writer' : u.email)}</span></p>
    <a href="#studio">Writer studio</a><a href="#writer-${esc(u.username)}">Public profile</a><a href="#account-saved">Saved stories</a><a href="#account">Account</a>
    <button data-action="sign-out">Sign out</button></div></details>`;
});

export function header() {
  return `<div class="bar"><a class="brand" href="#home" aria-label="The Archive, home">THE ARCHIVE</a>
    <nav class="main-nav" aria-label="Main">${links()}</nav>
    <div class="bar-end"><button class="icon-btn" data-action="open-search" aria-label="Search">${icon.search}</button>
      ${part('account-menu', '', 'div', 'bar-account')}
      <button class="btn small bar-subscribe" data-action="open-subscribe">Subscribe</button>
      <button class="icon-btn bar-menu" data-action="toggle-menu" aria-expanded="false" aria-controls="mobile-menu" aria-label="Menu">${icon.menu}</button></div></div>
    <div id="mobile-menu" class="mobile-menu" hidden><nav aria-label="Main">${links()}</nav><div class="mobile-menu-end"><a href="#studio">Writer studio</a><a href="#account">Account</a><a href="#subscriptions">Subscriptions</a><button class="btn" data-action="open-subscribe">Subscribe</button></div></div>`;
}
export function footer() {
  const social = config.social.filter((s) => safeUrl(s.url));
  return `<div class="wrap foot"><div class="foot-lead"><p class="foot-mark">THE ARCHIVE</p><p>Some things deserve to be remembered.</p></div>
    <nav aria-label="Read"><h2>Read</h2><a href="#discover">Discover</a><a href="#publications">Publications</a><a href="#archive">Archive</a></nav>
    <nav aria-label="Write"><h2>Write</h2><a href="#studio">Writer studio</a><a href="#join">Create an account</a></nav>
    <nav aria-label="The Archive"><h2>The Archive</h2><a href="#about">About</a><a href="#subscriptions">Manage subscriptions</a>${social.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('')}</nav>
    ${when(state.articles.some((a) => a.isSample), `<p class="foot-note">This is a sample edition. Its writers, readers and figures are invented; the history in the stories is real. ${isDemo ? 'Accounts, comments and subscriptions are kept in this browser only.' : ''}</p>`)}</div>`;
}
export function markNav(page) { $$('[data-nav]').forEach((a) => (a.dataset.nav === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'))); }
export function setMenu(open) {
  const m = $('#mobile-menu'); if (!m) return;
  m.hidden = !open; const b = $('.bar-menu'); b.setAttribute('aria-expanded', open); b.innerHTML = open ? icon.close : icon.menu;
  document.body.classList.toggle('menu-open', open);
}
