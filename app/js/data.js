// Données Riot + géographie de la Faille (coordonnées du jeu, 0..14870, Y vers le haut).
import { classOf } from './cls.js';
import { DESKTOP, SITE } from './env.js';
export const M = 14870;
export let G = null, META = null, VSRAW = null;
export let RUNE = {};                       // id de rune -> clé
export async function loadGame() { const j = async u => (await fetch(u)).json(); 
  // Appli Windows : données fraîches du site si possible, sinon celles livrées avec l'appli
  const L = ['game', 'meta', 'vs'], ok = a => a[0]?.champs && a[0].items && a[1]?.c && a[2]?.c; let D = null;
  if (DESKTOP) try { const a = await Promise.all(L.map(async n => (await fetch(`${SITE}data/${n}.json`, { signal: AbortSignal.timeout(5000), cache: 'no-cache' })).json())); if (ok(a)) D = a; } catch {}
  D ||= await Promise.all([j('data/game.json'), j('data/meta.json'), j('data/vs.json').catch(() => null)]); [G, META, VSRAW] = D;
  RUNE = Object.fromEntries(Object.entries(G.runes).map(([k, r]) => [r.id, k])); setMe('Nunu', 'jungle'); return G; }
// Le champion et le rôle appris en ce moment. Tout le reste de l'appli lit ME.
export const ROLES = { top: 'Top', jungle: 'Jungle', mid: 'Mid', adc: 'Tireur', support: 'Support' };
export const ME = { id: 'Nunu', role: 'jungle', cls: 'tank', m: null, yeti: true };
export const rolesOf = id => Object.keys(META.c[id] || {}).sort((a, b) => META.c[id][b].rr - META.c[id][a].rr);
export function setMe(id, role) { if (!META.c[id]) id = 'Nunu'; if (!META.c[id][role]) role = rolesOf(id)[0]; const m = META.c[id][role]; Object.assign(ME, { id, role, m, cls: classOf(m), yeti: id === 'Nunu' && role === 'jungle' }); return ME; }
export const POI = {
  blueB: [3821, 7901], grompB: [2110, 8450], wolvesB: [3780, 6443], raptorsB: [7000, 5400], redB: [7765, 4020], krugsB: [8482, 2705],
  blueR: [11031, 6990], grompR: [12703, 6443], wolvesR: [11008, 8386], raptorsR: [7852, 9562], redR: [7101, 10900], krugsR: [6317, 12146],
  dragon: [9866, 4414], baron: [5007, 10471], crabB: [10500, 5170], crabT: [4400, 9600],
};
export const TOWERS = { a: [[981, 10441], [1512, 6699], [1169, 4287], [5846, 6396], [5048, 4812], [3651, 3696], [10504, 1029], [6919, 1483], [4281, 1253]],
  e: [[4318, 13875], [7943, 13411], [10481, 13650], [8955, 8510], [9767, 10113], [11134, 11207], [13866, 4505], [13327, 8226], [13624, 10572]] };
export const CAMPS = { blue: 'Bleu', gromp: 'Gromp', wolves: 'Loups', raptors: 'Corbins', red: 'Rouge', krugs: 'Krugs' };
const cd = () => `https://ddragon.leagueoflegends.com/cdn/${G.v}/img/`;
export function iconUrl(ref) {
  const [k, id] = ref.split('/');
  if (k === 'item') return cd() + `item/${id}.png`;
  if (k === 'champ') return cd() + `champion/${id}.png`;
  if (k === 'spell') return cd() + `spell/${id}.png`;
  if (k === 'summ') return cd() + `spell/${id}.png`;
  if (k === 'passive') return cd() + `passive/${id}.png`;
  if (k === 'rune') return `https://ddragon.leagueoflegends.com/cdn/img/${G.runes[id].i}`;
  if (k === 'mob') return `img/mob/${id}.png`;
  return `img/ui/${id}.png`;
}
// "@item/6653 Texte" -> icône + texte
export function rich(s, cls = 'ic') {
  const m = /^@([\w/]+)(?:\s+([\s\S]*))?$/.exec(s);
  if (!m) return `<span>${s}</span>`;
  return `<img class="${cls} ${m[1].split('/')[0]}" src="${iconUrl(m[1])}" alt="" draggable="false">${m[2] ? `<span>${m[2]}</span>` : ''}`;
}
export const plain = s => s.replace(/^@[\w/]+\s*/, '');
export const KEYS = ['A', 'Z', 'E', 'R'];
export const slot = c => ({ Q: 'A', W: 'Z', E: 'E', R: 'R', P: 'passif' }[c]);
export const spellOf = (id, c) => c === 'P' ? G.champs[id].p : G.champs[id].s['QWER'.indexOf(c)];
export const champ = id => `@champ/${id} ${G.champs[id].n}`;
export const item = id => `@item/${id} ${G.items[id].n}`;
export const de = n => (/^[AEIOUÉ]/i.test(n) ? 'd’' : 'de ') + n;
// Description d'objet lisible : stats, puis premier effet. Data Dragon laisse parfois des valeurs à zéro : on les écarte.
export function itemText(i) {
  const g = G.items[i].d.split(/·\s*·/).map(x => x.split('·').map(y => y.trim()).filter(Boolean)).filter(x => x.length), ok = s => !/(^|[ +(])0 ?(pts|sec|PV|%|d'|puissance|vitesse)/.test(s);
  const st = g.filter(x => x.every(y => /^[+\d]/.test(y))).flat().filter(ok).join(', '), ef = g.map(x => /^[+\d]/.test(x[0]) ? null : x).find(x => x && x.length > 1 && ok(x.slice(1).join(' ')));
  let e = ef ? `<b>${ef[0]}</b> : ${ef.slice(1).join(' ')}` : ''; if (e.length > 260) e = e.slice(0, 250).replace(/\s\S*$/, '') + '…'; return [st, e].filter(Boolean).map(s => s.replace(/\.+$/, '') + (s.endsWith('…') ? '' : '.')).join('<br>');
}
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
