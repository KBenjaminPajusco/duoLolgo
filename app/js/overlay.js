// Le petit panneau par-dessus la partie : la direction, l'adversaire, le prochain achat. Rien d'autre.
import { loadGame, G, setMe, mmss } from './data.js';
import { TAURI, invoke } from './env.js';
import { L, feed, onLive, foeItems, img, face, nm, nf } from './live.js';
import * as C from './coach.js';
const el = document.querySelector('#ov');
function draw() {
  const g = L.g; if (!g) { el.innerHTML = ''; return; } setMe(g.me.id, g.me.role); const d = C.direction(g), u = C.duel(g), b = C.nextBuys(g).slice(0, 2), o = g.obj[0];
  let foe = ''; if (g.foe) { const r = foeItems(g.foe, g.me), i = L.fresh?.id === g.foe.id ? L.fresh.item : r.own[0]?.[0]; foe = `<section class="${L.fresh?.id === g.foe.id ? 'fresh' : ''}">${face(g.foe.id)}<div><b>${u.t}</b><p>${i ? `<span class="ii">${img('item/' + i)}</span><b>${G.items[i].n}.</b> ${C.effect(i, g.me)}` : u.ult || u.d}</p>${r.nx?.sure ? `<p class="mut">Il vise sans doute : ${G.items[r.nx.id].n}</p>` : ''}</div></section>`; }
  el.innerHTML = `<header class="t${d.tone}"><b>${d.t}</b><p>${d.o.join('<br>')}</p></header>${foe}<section class="by">${b.map(x => `<div>${img('item/' + x.id)}<span><b>${G.items[x.id].n}</b>${x.miss ? `manque ${nf(x.miss)} PO` : 'achetable'}</span></div>`).join('')}</section><footer>${g.rift && o ? `${o.n} ${o.in <= 0 ? 'disponible' : mmss(o.in)}` : ''}<span>F9 pour cacher</span></footer>`;
}
await loadGame(); onLive(draw); if (TAURI) { TAURI.event.listen('lol', e => { if (e.payload?.live || !L.demo) feed(e.payload); }); TAURI.event.listen('demo', e => { L.demo = !!e.payload; feed(e.payload || {}); }); feed(await invoke('state')); }
globalThis.__feed = feed;
