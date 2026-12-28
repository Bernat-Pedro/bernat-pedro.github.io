import { esc, when, $ } from '../lib/dom.js';
import { definePart, part } from '../lib/parts.js';
import { act, isDemo, state, subFor } from '../store.js';
import { isEmail } from '../lib/format.js';
import { submitting, toast, openDialog } from './ui.js';

const nameOf = (id) => (id ? state.publications.find((p) => p.id === id)?.name : 'The Archive');
export const deliveryNote = isDemo
  ? 'Demo: your address stays in this browser and no email will be sent.'
  : 'We store your address to manage your subscription. Newsletter sending is not switched on yet.';

// ref = "<place>|<publication id or empty>", so the same form can appear twice on one page.
definePart('subscribe', (ref) => {
  const [place, pub] = ref.split('|');
  const sub = subFor(pub || null);
  if (sub) {
    return `<div class="subscribed"><p><strong>You’re on the list for ${esc(nameOf(pub))}.</strong> ${esc(sub.email)}</p>
      <p class="quiet">${isDemo ? 'Saved in this browser only. No email has been sent.' : 'Your place is saved. No email has been sent yet.'}</p>
      <p><a href="#subscriptions">Manage subscriptions</a></p></div>`;
  }
  const id = `sub-${place}`;
  return `<form class="subscribe" data-form="subscribe" data-pub="${esc(pub)}" novalidate>
    <label for="${id}">Email address</label>
    <div class="subscribe-row"><input id="${id}" name="email" type="email" autocomplete="email" placeholder="you@example.com" value="${esc(state.user?.email || '')}" required><button class="btn" type="submit">Subscribe</button></div>
    <p class="form-error" role="alert"></p><p class="quiet">${deliveryNote}</p></form>`;
});
export const subscribeBox = (place, pubId = '') => part('subscribe', `${place}|${pubId}`);

export const forms = {
  subscribe: (form) => submitting(form, async ({ email }) => {
    if (!isEmail(email)) { $('input', form).focus(); throw new Error('Enter a full email address, like you@example.com.'); }
    const pub = form.dataset.pub || null;
    $('input', form).blur();
    const { already } = await act('subscribe', email, pub);
    toast(already ? `That address is already on the list for ${nameOf(pub)}.` : `Subscribed to ${nameOf(pub)}.`);
  }),
};
export const actions = {
  'open-subscribe': () => openDialog(`<h2>Good ideas shouldn’t disappear.</h2><p>Get the latest stories and discoveries delivered straight to your inbox.</p>${subscribeBox('dialog')}`, { label: 'Subscribe' }),
  unsubscribe: async (el) => { await act('unsubscribe', el.dataset.id); toast('Unsubscribed.'); },
};
export { when };
