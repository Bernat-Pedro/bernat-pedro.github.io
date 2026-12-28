// Two small charts for the studio: weekly bars and a line. One series each, one hue.
import { $, $$, esc } from '../lib/dom.js';
import { num } from '../lib/format.js';

export const chart = (kind, title, points, unit) => `<figure class="chart-box"><figcaption>${esc(title)}</figcaption><div class="chart" data-kind="${kind}" data-unit="${esc(unit)}" data-points="${esc(JSON.stringify(points))}"></div>
  <details><summary>Show as a table</summary><table><thead><tr><th>Week of</th><th>${esc(unit)}</th></tr></thead><tbody>${points.map(([l, v]) => `<tr><td>${esc(l)}</td><td>${num(v)}</td></tr>`).join('')}</tbody></table></details></figure>`;

const niceMax = (v) => { const p = 10 ** Math.floor(Math.log10(Math.max(v, 1))); return [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= v) || 1; };
function draw(el) {
  const pts = JSON.parse(el.dataset.points), W = el.clientWidth, H = 220, L = 48, B = 26, T = 10; if (!W) return;
  const line = el.dataset.kind === 'line', vals = pts.map((p) => p[1]);
  const max = Math.max(4, niceMax(Math.max(...vals, 1)));
  const step = (W - L - 6) / pts.length, x = (i) => L + step * (i + 0.5), y = (v) => T + (H - T - B) * (1 - v / max);
  const every = Math.ceil(pts.length / Math.max(2, Math.floor((W - L) / 76)));
  const bw = Math.min(26, step - 4);
  const grid = [0, 0.5, 1].map((k) => `<line x1="${L}" x2="${W}" y1="${y(max * k)}" y2="${y(max * k)}" class="grid"/><text x="${L - 8}" y="${y(max * k) + 4}" text-anchor="end">${num(Math.round(max * k))}</text>`).join('');
  const marks = line
    ? `<polyline points="${pts.map((p, i) => `${x(i)},${y(p[1])}`).join(' ')}" class="line"/><circle cx="${x(pts.length - 1)}" cy="${y(vals.at(-1))}" r="4" class="dot"/>`
    : pts.map(([, v], i) => { const h = H - B - y(v); if (h <= 0) return ''; const r = Math.min(3, h), a = x(i) - bw / 2; return `<path class="barm" data-i="${i}" d="M${a} ${H - B}v${-(h - r)}q0 ${-r} ${r} ${-r}h${bw - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/>`; }).join('');
  el.innerHTML = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(pts.map((p) => `${p[0]}: ${p[1]}`).join(', '))}">${grid}<line class="cross" y1="${T}" y2="${H - B}" x1="-9" x2="-9"/>${marks}
    ${pts.map((p, i) => (i % every === (pts.length - 1) % every ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(p[0])}</text>` : '')).join('')}</svg><div class="tip" hidden></div>`;
  const tip = $('.tip', el), cross = $('.cross', el);
  el.onpointermove = (e) => {
    const i = Math.min(pts.length - 1, Math.max(0, Math.floor((e.clientX - el.getBoundingClientRect().left - L) / step)));
    tip.hidden = false; tip.replaceChildren(Object.assign(document.createElement('strong'), { textContent: num(vals[i]) }), ` ${el.dataset.unit}, week of ${pts[i][0]}`);
    tip.style.left = `${Math.min(W - tip.offsetWidth, Math.max(0, x(i) - tip.offsetWidth / 2))}px`;
    if (line) { cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); }
    $$('.barm', el).forEach((b) => b.classList.toggle('on', +b.dataset.i === i));
  };
  el.onpointerleave = () => { tip.hidden = true; cross.setAttribute('x1', -9); cross.setAttribute('x2', -9); $$('.barm.on', el).forEach((b) => b.classList.remove('on')); };
}
export function mountCharts(root) {
  const ro = new ResizeObserver((es) => es.forEach((e) => draw(e.target)));
  $$('.chart', root).forEach((c) => ro.observe(c));
  return () => ro.disconnect();
}
export const barList = (rows, unit) => { const max = Math.max(1, ...rows.map((r) => r.value)); return `<ol class="bar-list">${rows.map((r) => `<li><span class="bar-name">${r.html}</span><span class="bar-track"><i style="width:${(r.value / max) * 100}%"></i></span><span class="bar-val">${num(r.value)}<span class="sr"> ${esc(unit)}</span></span></li>`).join('')}</ol>`; };
