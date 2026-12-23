// Données Riot + géographie de la Faille (coordonnées du jeu, 0..14870, Y vers le haut).
export const M = 14870;
export let G = null;
export async function loadGame() { G = await (await fetch('data/game.json')).json(); return G; }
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
export const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
