import { M, POI, TOWERS, iconUrl, G, ME } from './data.js';
const NS = 'http://www.w3.org/2000/svg';
export const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p?.append(e); return e; };
const Y = y => M - y;
let uid = 0;
export function riftMap({ tokens = [], mobs = [], tap, towers = true } = {}) {
  const s = el('svg', { viewBox: `0 0 ${M} ${M}`, class: 'rift', role: 'img', 'aria-label': 'Faille de l’invocateur' });
  el('image', { href: 'img/map/rift.png', width: M, height: M, class: 'riftimg' }, s);
  if (towers) for (const t in TOWERS) for (const [x, y] of TOWERS[t]) el('rect', { x: x - 190, y: Y(y) - 190, width: 380, height: 380, transform: `rotate(45 ${x} ${Y(y)})`, class: 'tw ' + t }, s);
  const api = { svg: s,
    icon(href, x, y, r, cls = '') { const id = 'c' + ++uid, g = el('g', { class: 'tok ' + cls }, s); el('circle', { cx: x, cy: Y(y), r: r + 55, class: 'ring' }, g);
      const c = el('clipPath', { id }, g); el('circle', { cx: x, cy: Y(y), r }, c); el('image', { href, x: x - r * 1.12, y: Y(y) - r * 1.12, width: r * 2.24, height: r * 2.24, 'clip-path': `url(#${id})` }, g); return g; },
    circle: (x, y, r, cls) => el('circle', { cx: x, cy: Y(y), r, class: cls }, s),
    line: (pts, cls) => el('polyline', { points: pts.map(([x, y]) => `${x},${Y(y)}`).join(' '), class: cls }, s),
    text(x, y, t, cls) { const e = el('text', { x, y: Y(y), class: cls }, s); e.textContent = t; return e; } };
  for (const [ic, p, cls] of mobs) api.icon(iconUrl(ic), ...POI[p], 430, 'mob ' + (cls || ''));
  for (const [id, t, x, y] of tokens) { const g = api.icon(iconUrl('champ/' + id), x, y, id === ME.id && t === 'a' ? 620 : 520, t === 'a' ? (id === ME.id ? 'ally me' : 'ally') : 'enemy'); el('title', {}, g).textContent = G.champs[id].n; }
  if (tap) { s.classList.add('tap'); s.addEventListener('click', e => { const b = s.getBoundingClientRect(); tap((e.clientX - b.left) / b.width * M, (1 - (e.clientY - b.top) / b.height) * M, e); }); }
  return api;
}
