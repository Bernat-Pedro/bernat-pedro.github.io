import { $$ } from './dom.js';
// A "part" is a small piece of a page that redraws itself when data changes, leaving the rest of the page alone.
const registry = {};
export const definePart = (name, render) => { registry[name] = render; };
export const part = (name, id = '', tag = 'div', cls = '') => `<${tag} class="${cls}" data-part="${name}" data-ref="${id}">${registry[name](id)}</${tag}>`;
export function refreshParts() {
  const f = document.activeElement;
  const key = f?.dataset?.action && [f.dataset.action, f.dataset.id || ''];
  for (const el of $$('[data-part]')) {
    if (el.contains(f) && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) continue; // never redraw a field in use
    if ($$('textarea', el).some((t) => t.value.trim())) continue; // or an unsent draft
    const html = registry[el.dataset.part](el.dataset.ref);
    if (el.innerHTML !== html) el.innerHTML = html;
  }
  if (key && !document.contains(f)) $$(`[data-action="${key[0]}"]`).find((b) => (b.dataset.id || '') === key[1])?.focus();
}
