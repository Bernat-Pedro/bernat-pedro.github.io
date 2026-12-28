import { fold, plainText } from './format.js';

const hit = (text, term) => {
  const i = text.indexOf(term);
  if (i < 0) return 0;
  return i === 0 || /[^a-z0-9]/.test(text[i - 1]) ? 1 : 0.4; // word starts count for more
};
/** fields: [[text, weight], …]. Every term must match somewhere. */
function score(terms, fields) {
  let total = 0;
  for (const t of terms) {
    let best = 0;
    for (const [text, w] of fields) best = Math.max(best, hit(fold(text), t) * w);
    if (!best) return 0;
    total += best;
  }
  return total;
}
const terms = (q) => fold(q).split(/\s+/).filter(Boolean);
const rank = (list, fields, q) => {
  const t = terms(q);
  if (!t.length) return [];
  return list.map((x) => [score(t, fields(x)), x]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).map(([, x]) => x);
};

export const searchArticles = (list, q, { body = false } = {}) => rank(list, (a) => [
  [a.title, 10], [a.author?.name, 6], [a.categoryName, 5], [a.publication?.name, 5], [a.subtitle, 3], [a.excerpt, 3], ...(body ? [[plainText(a.body), 1]] : []),
], q);
export const searchPeople = (list, q) => rank(list, (p) => [[p.name, 10], [p.username, 6], [p.bio, 2]], q);
export const searchPublications = (list, q) => rank(list, (p) => [[p.name, 10], [p.tagline, 4], [p.description, 2]], q);
export const searchCategories = (list, q) => rank(list, (c) => [[c.name, 10]], q);
