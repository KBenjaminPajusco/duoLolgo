// Progression : localStorage, recopiée sur le serveur local quand il est là (rappels + sauvegarde).
import { SKILLS } from './content.js';
import { LOCAL } from './env.js';
const K = 'duololgo-v1';
export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return day(d); };
const gap = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const fresh = () => ({ v: 1, xp: 0, gold: 100, streak: 0, best: 0, last: null, freeze: 1, frozen: [], days: {}, done: {}, items: {}, skill: Object.fromEntries(Object.keys(SKILLS).map(k => [k, { n: 0, m: .35 }])), rift: 1, smiteBest: 0, skin: 0, skins: [0], me: null, role: null, skillBy: {}, skinBy: {}, recent: [], sound: true, hour: 19, q: null, at: 0 });
export let S = fresh();
export let saver = false;       // cassure de série rattrapée par un Sablier au lancement
export async function load() {
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(K) || '{}')); } catch {}
  if (LOCAL) try { const r = await fetch('api/state', { signal: AbortSignal.timeout(1500) }); if (r.ok) { const o = await r.json(); if (o && o.v && o.at > S.at) S = Object.assign(fresh(), o); } } catch {}
  for (const k in SKILLS) S.skill[k] ??= { n: 0, m: .35 };
  if (!S.me && (S.xp > 0 || Object.keys(S.done).length)) { S.me = 'Nunu'; S.role = 'jungle'; S.recent = [['Nunu', 'jungle']]; }   // progression d'avant les 173 champions
  rollover();
}
let tm;
export function save() {
  S.at = Date.now(); try { localStorage.setItem(K, JSON.stringify(S)); } catch {}
  if (!LOCAL) return; clearTimeout(tm); tm = setTimeout(() => fetch('api/state', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(S) }).catch(() => {}), 400);
}
export function rollover() {
  const t = day(); if (!S.last) return;
  let miss = gap(S.last, t) - 1;
  if (miss > 0 && S.streak > 0) {
    if (miss <= S.freeze) { for (let i = 1; i <= miss; i++) S.frozen.push(addDays(S.last, i)); S.freeze -= miss; S.last = addDays(t, -1); saver = miss; }
    else { S.streak = 0; }
    save();
  }
}
export function quests() {
  const t = day(); if (S.q?.d !== t) S.q = { d: t, l: 0, ok: 0, best: 0, paid: [] };
  return [{ k: 'l', t: 'Finir 2 séances', n: 2, g: 30 }, { k: 'ok', t: '20 bonnes réponses', n: 20, g: 40 }, { k: 'best', t: '8 réponses justes d’affilée', n: 8, g: 40 }].map(q => ({ ...q, v: Math.min(q.n, S.q[q.k]) }));
}
export function answer(ex, ok, combo) {
  const s = S.skill[ex.sk]; if (s) { s.n++; s.m += ((ok ? 1 : 0) - s.m) * .12; }
  if (!ex.g && ex.id) { const i = S.items[ex.id] ??= { b: 0, due: '' }; i.b = ok ? Math.min(6, i.b + 1) : 0; i.due = addDays(day(), [0, 1, 3, 7, 16, 35, 70][i.b]); }
  quests(); if (ok) { S.q.ok++; S.q.best = Math.max(S.q.best, combo); }
  save();
}
export const due = () => Object.keys(S.items).filter(i => S.items[i].due <= day());
export function finish({ xp, node }) {
  const t = day(), first = S.last !== t; let up = false; const r0 = rank().i;
  S.xp += xp; S.days[t] = (S.days[t] || 0) + xp; let gold = 10 + Math.round(xp / 4);
  if (first) { S.streak++; S.last = t; S.best = Math.max(S.best, S.streak); up = true; if (S.streak % 7 === 0) S.freeze = Math.min(2, S.freeze + 1); }
  if (node) { S.done[node] = (S.done[node] || 0) + 1; }
  quests(); S.q.l++;
  const paid = []; for (const q of quests()) if (q.v >= q.n && !S.q.paid.includes(q.k)) { S.q.paid.push(q.k); gold += q.g; paid.push(q); }
  S.gold += gold; save();
  return { gold, streakUp: up, paid, rankUp: rank().i > r0 };
}
export const RANKS = [['iron', 'Fer'], ['bronze', 'Bronze'], ['silver', 'Argent'], ['gold', 'Or'], ['platinum', 'Platine'], ['emerald', 'Émeraude'], ['diamond', 'Diamant'], ['master', 'Maître'], ['grandmaster', 'Grand maître'], ['challenger', 'Challenger']];
const need = i => 60 * i + 9 * i * i;
export function rank(xp = S.xp) {
  let i = 0; while (i < 30 && xp >= need(i + 1)) i++;
  const r = i < 28 ? Math.floor(i / 4) : 7 + (i - 28), [k, n] = RANKS[r];
  return { i, k, n: i < 28 ? `${n} ${['IV', 'III', 'II', 'I'][i % 4]}` : n, a: need(i), b: need(i + 1), p: i >= 30 ? 1 : (xp - need(i)) / (need(i + 1) - need(i)) };
}
// Changer de champion : la maîtrise des sorts suit le champion, le reste suit le rôle. Série, XP et or sont communs.
export function choose(id, role) {
  const blank = () => Object.fromEntries(Object.keys(SKILLS).map(k => [k, { n: 0, m: .35 }]));
  if (S.me) { S.skillBy[S.role] = { ...S.skill }; S.skillBy['@' + S.me] = S.skill.nunu; S.skinBy[S.me] = S.skin; }
  S.skill = { ...blank(), ...S.skillBy[role], nunu: S.skillBy['@' + id] || { n: 0, m: .35 } }; S.skin = S.skinBy[id] || 0; S.me = id; S.role = role;
  S.recent = [[id, role], ...S.recent.filter(x => x[0] !== id || x[1] !== role)].slice(0, 6); save();
}
export const weakest = () => Object.keys(SKILLS).sort((a, b) => S.skill[a].m - S.skill[b].m);
