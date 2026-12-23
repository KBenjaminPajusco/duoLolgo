import { S } from './store.js';
const C = {}; const V = { click: .15, ok: .35, bad: .3, start: .3, end: .4, rank: .5 };
export function sfx(n) { if (!S.sound) return; try { const a = C[n] ??= new Audio(`sfx/${n}.ogg`); a.volume = V[n]; a.currentTime = 0; a.play().catch(() => {}); } catch {} }
