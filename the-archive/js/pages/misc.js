import { esc, when, $ , safeUrl } from '../lib/dom.js';
import { config } from '../config.js';
import { backend, isDemo, state } from '../store.js';
import { definePart, part } from '../lib/parts.js';
import { isEmail, longDate } from '../lib/format.js';
import { empty, field, picture, submitting, toast } from '../components/ui.js';
import { subscribeBox } from '../components/subscribe.js';

export const notFound = (title, text) => `<div class="wrap page">${empty(title, text, '<p class="btn-row"><a class="btn" href="#home">Go to the front page</a><button class="btn ghost" data-action="open-search">Search</button></p>')}</div>`;
export const missing = { title: () => 'Not found', render: () => notFound('This page isn’t in the archive', 'The link may be old or mistyped.') };

export const about = {
  title: () => 'About',
  render() {
    const social = config.social.filter((s) => safeUrl(s.url));
    return `<div class="about"><header class="wrap page-head about-head"><h1>Some things deserve to be remembered.</h1></header>
    <figure class="about-pic">${picture('assets/img/sea.webp', 'A calm grey sea meeting a pale sky', { eager: true })}</figure>
    <div class="wrap about-grid"><div class="about-lead"><p>THE ARCHIVE is an independent publishing space built around curiosity, creativity and the exchange of ideas.</p><p>A place to explore perspectives, discover interesting things and preserve stories that deserve to be read.</p></div>
      <section><h2>Our mission</h2><p>Most of what is published online is built to be replaced by whatever comes next. We would like to publish things you might look for again in five years, and make sure they are still where you left them.</p></section>
      <section><h2>How we edit</h2><ul class="plain-list"><li><strong>One good idea is enough.</strong> A story ends when it has said its piece.</li><li><strong>Specific beats sweeping.</strong> We would rather read about one door than about architecture.</li><li><strong>Facts are checked and doubts are printed.</strong> If the evidence is mixed, the story says so.</li><li><strong>Nothing interrupts you.</strong> No pop-ups, no autoplay, no counting how far you scrolled to sell it to someone.</li></ul></section>
      <section><h2>Write for us</h2><p>Anyone with an account can write. Drafts are private until you publish them, and you can start a publication of your own.</p><p><a class="btn ghost" href="#studio">Open the writer studio</a></p></section>
      <section><h2>Write to us</h2>${when(config.contactEmail, `<p>${esc(config.contactEmail)}</p>`)}
        <form data-form="contact" class="stack" novalidate>${field({ id: 'ct-name', label: 'Your name', auto: 'name', required: true })}${field({ id: 'ct-email', label: 'Email', type: 'email', auto: 'email', required: true })}<div class="field"><label for="ct-body">Message</label><textarea id="ct-body" name="ct-body" rows="4" required></textarea></div><p class="form-error" role="alert"></p><button class="btn" type="submit">Send message</button><p class="quiet">${isDemo ? 'Demo: your message is kept in this browser and reaches nobody.' : 'Your message goes to the editors.'}</p></form>
        ${social.length ? `<p class="btn-row">${social.map((s) => `<a class="btn ghost" href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('')}</p>` : '<p class="quiet">The Archive has no social accounts yet. When it opens some, they will be linked here.</p>'}</section></div></div>`;
  },
};

definePart('sub-list', () => {
  const name = (s) => (s.publicationId ? state.publications.find((p) => p.id === s.publicationId)?.name || 'A publication' : 'The Archive, everything');
  return state.subs.length ? `<ul class="sub-list">${state.subs.map((s) => `<li><div><strong>${esc(name(s))}</strong><span>${esc(s.email)}, since ${longDate(s.createdAt)}</span></div><span class="tag good">Subscribed</span><button class="btn small ghost" data-action="unsubscribe" data-id="${esc(s.id)}">Unsubscribe</button></li>`).join('')}</ul>`
    : '<p>You have no subscriptions here yet.</p>';
});
export const subscriptionsBody = () => `${part('sub-list')}<h2 class="gap-top">Add another</h2><div class="sub-add"><div><h3>The Archive</h3><p>The latest stories from every publication.</p>${subscribeBox('all')}</div>${state.publications.map((p) => `<div><h3><a href="#pub-${esc(p.slug)}">${esc(p.name)}</a></h3><p>${esc(p.tagline)}.</p>${subscribeBox(`m-${p.slug}`, p.id)}</div>`).join('')}</div>`;
export const subscriptions = {
  title: () => 'Your subscriptions',
  render: () => `<div class="wrap page"><header class="page-head"><h1>Your subscriptions</h1><p class="page-lede">${isDemo ? 'Subscriptions made in this browser.' : state.user ? 'Newsletters linked to your account.' : 'Newsletters you subscribed to on this device. Sign in to see the ones linked to your account.'}</p></header>${subscriptionsBody()}</div>`,
};

export const forms = {
  noop() {},
  contact: (f) => submitting(f, async (v) => {
    if (!v['ct-name'].trim() || !v['ct-body'].trim()) throw new Error('Add your name and a message.');
    if (!isEmail(v['ct-email'])) throw new Error('Enter a full email address so that we can reply.');
    const { delivered } = await backend.sendMessage({ name: v['ct-name'], email: v['ct-email'], body: v['ct-body'] });
    f.reset(); toast(delivered ? 'Message sent.' : 'Message kept in this browser. Nothing was sent.');
  }),
};
export { $ };
