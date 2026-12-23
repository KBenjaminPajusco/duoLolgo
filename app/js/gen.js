// Générateurs d'exercices : c'est ce qui rend l'appli sans fin. d = difficulté 0..1
import { G, POI, CAMPS, champ, item, slot, spellOf, mmss } from './data.js';
import { ITEMFX } from './content.js';
export const R = {
  n: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), f: Math.random,
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  some: (a, n) => R.shuffle(a).slice(0, n),
};
const mcq = (g, key, sk, t, opts, why, x = {}) => ({ type: 'mcq', id: `${g}:${key}`, sk, t, opts, why, ...x });
export const has = (id, f) => G.champs[id].fl.includes(f);
const all = () => Object.keys(G.champs).filter(c => c !== 'Nunu');
const ORDER = ['top', 'jungle', 'mid', 'adc', 'sup'];
export const randomTeam = () => ORDER.map(r => R.pick(G.roles[r]));
const list = ids => ids.map(i => G.champs[i].n).join(', ').replace(/, ([^,]*)$/, ' et $1');
export const cutters = team => team.filter(c => G.champs[c].cc.length && !has(c, '?'));

// Lecture d'une équipe : sert au Briefing ET aux exercices, donc mêmes règles partout.
export function readTeam(team) {
  const s = { P: 0, M: 0, heal: [], auto: [], crit: [], burst: [], tanks: [], cut: [], mobile: [] };
  for (const id of team) {
    const c = G.champs[id]; const w = G.roles.sup.includes(id) || c.fl.includes('k') ? 0.6 : 1.2;
    if (c.dmg === 'X') { s.P += w / 2; s.M += w / 2; } else s[c.dmg] += w;
    for (const [f, k] of [['h', 'heal'], ['a', 'auto'], ['c', 'crit'], ['b', 'burst'], ['k', 'tanks'], ['d', 'mobile']]) if (c.fl.includes(f)) s[k].push(id);
    if (c.cc.length) s.cut.push(id);
  }
  s.pctP = Math.round(100 * s.P / (s.P + s.M)); return s;
}
export function adviseItems(team) {
  const s = readTeam(team), o = [];
  const add = (id, p, w) => o.push({ id, p, w });
  if (s.heal.length >= 2) { const melee = s.heal.filter(h => G.champs[h].dmg !== 'M' && !G.roles.sup.includes(h));
    melee.length ? add(3075, 5 + s.heal.length, `${list(melee)} se soigne${melee.length > 1 ? 'nt' : ''} en frappant : 40 % de soins en moins, renvoyés à chaque attaque sur toi.`)
      : add(3165, 5 + s.heal.length, `${list(s.heal)} soigne${s.heal.length > 1 ? 'nt' : ''} à la magie et ne te tapera pas : applique l’Hémorragie avec tes sorts.`); }
  if (s.pctP <= 45) add(3065, 6 + (45 - s.pctP) / 10, 'Dégâts surtout magiques, et +25 % sur Voracité et ton bouclier.');
  if (s.pctP <= 40 && s.burst.length >= 2) add(2504, 5.5 + s.burst.length, `${list(s.burst)} : beaucoup de magie d’un coup. Le bouclier absorbe la première rotation.`);
  if (s.crit.length >= 2) add(3143, 6 + s.crit.length, `${list(s.crit)} comptent sur les critiques : 30 % de moins.`);
  if (s.auto.filter(a => G.champs[a].dmg !== 'M').length >= 2) add(3110, 5.5 + s.auto.length * .6, `${list(s.auto)} vivent de leur vitesse d’attaque : −20 % autour de toi.`);
  if (s.pctP >= 55) add(3742, 5, 'Équipe physique : armure, PV, et tu arrives plus vite.');
  return o.sort((a, b) => b.p - a.p);
}
export function adviseBoots(team) {
  const s = readTeam(team), hard = team.filter(c => G.champs[c].cc.length).length;
  const st = s.auto.length * 1.2 + s.crit.length + (s.pctP - 50) / 12, me = hard * .8 + (50 - s.pctP) / 10;
  return { best: st > me ? 3047 : 3111, gap: Math.abs(st - me), s, hard };
}
function teamWhere(ok, n = 400) { for (let i = 0; i < n; i++) { const t = randomTeam(); if (ok(t)) return t; } return randomTeam(); }

export const GENS = {
  ultcut() {
    const inv = R.f() < .35, no = all().filter(c => !G.champs[c].cc.length && !has(c, '?')), yes = cutters(all());
    if (inv) { const a = R.pick(no), b = R.some(yes, 3);
      return mcq('ultcut', 'n' + a, 'contres', 'Lequel ne peut PAS couper ton Zéro absolu ?', [a, ...b].map(champ), `${G.champs[a].n} n’a ni étourdissement, ni projection, ni silence. ${b.map(x => `${G.champs[x].n} : ${G.champs[x].cc.map(slot).join(', ')}`).join('. ')}.`, { cols: 2, big: '@spell/NunuR' }); }
    const a = R.pick(yes), b = R.some(no, 3);
    return mcq('ultcut', a, 'contres', 'Lequel peut couper ton Zéro absolu ?', [a, ...b].map(champ), `${G.champs[a].n}, avec ${G.champs[a].cc.map(k => `${slot(k)} (${spellOf(a, k).n})`).join(' et ')}. Attends qu’il soit utilisé avant de canaliser.`, { cols: 2, big: '@spell/NunuR' });
  },
  threat() {
    const id = R.pick(cutters(all()).filter(c => { const n = G.champs[c].cc.filter(k => k !== 'P').length; return n >= 1 && n <= 2 && G.champs[c].cc[0] !== 'P'; }));
    const c = G.champs[id], good = R.pick(c.cc.filter(k => k !== 'P')), bad = ['Q', 'W', 'E', 'R'].filter(k => !c.cc.includes(k));
    const f = k => `@spell/${spellOf(id, k).i.replace('.png', '')} ${slot(k)} : ${spellOf(id, k).n}`;
    return mcq('threat', id, 'contres', `Quel sort de ${c.n} arrête ta canalisation ?`, [good, ...bad].map(f), `${spellOf(id, good).n} : ${spellOf(id, good).d}`, { big: `@champ/${id}` });
  },
  spellname() {
    const id = R.pick(all()), c = G.champs[id], i = R.n(0, 3), names = [c.n, ...c.s.map(s => s.n)];
    let d = c.s[i].d; if (d.length > 260) d = d.slice(0, 250).replace(/\s\S*$/, '') + '…';
    d = d.split(c.s[i].n).join('Ce sort');
    return mcq('spellname', id + i, 'contres', `${c.n} : quel sort fait ça ?`, [i, ...[0, 1, 2, 3].filter(x => x !== i)].map(x => `@spell/${c.s[x].i.replace('.png', '')} ${'AZER'[x]} : ${c.s[x].n}`), `${'AZER'[i]}, ${c.s[i].n}. Délai de récupération : ${c.s[i].cd} s.`, { quote: d, big: `@champ/${id}` });
  },
  spellowner() {
    const id = R.pick(all()), i = R.n(0, 3), c = G.champs[id], tag = c.dmg;
    const o = R.some(all().filter(x => x !== id && G.champs[x].dmg === tag), 3);
    return mcq('spellowner', id + i, 'contres', 'À qui appartient ce sort ?', [id, ...o].map(champ), `${c.s[i].n} (${'AZER'[i]} de ${c.n}). ${c.s[i].d.slice(0, 180)}${c.s[i].d.length > 180 ? '…' : ''}`, { cols: 2, big: `@spell/${c.s[i].i.replace('.png', '')}` });
  },
  heal() {
    const a = R.pick(all().filter(c => has(c, 'h') && !has(c, '?'))), b = R.some(all().filter(c => !has(c, 'h')), 3);
    return mcq('heal', a, 'contres', 'Contre lequel l’Hémorragie est-elle la plus utile ?', [a, ...b].map(champ), `${G.champs[a].n} dépend de ses soins. Cotte épineuse si on t’attaque au corps à corps, Morellonomicon si tu l’appliques avec tes sorts.`, { cols: 2 });
  },
  dmgtype() {
    const t = teamWhere(t => { const p = readTeam(t).pctP; return p >= 68 || p <= 35 || (p >= 46 && p <= 54); }), s = readTeam(t);
    const o = ['Surtout physique : armure', 'Surtout magique : résistance magique', 'Équilibré : je regarde qui est en avance'], g = s.pctP >= 68 ? 0 : s.pctP <= 35 ? 1 : 2;
    return mcq('dmgtype', t.join(), 'contres', 'Quel type de dégâts vas-tu subir ?', [o[g], ...o.filter((_, i) => i !== g)], `Estimation : ${s.pctP} % physique, ${100 - s.pctP} % magique, en comptant plus fort ceux qui font vraiment les dégâts.`, { team: t });
  },
  boots() {
    let t, a; do { t = randomTeam(); a = adviseBoots(t); } while (a.gap < 1.6);
    const b = a.best === 3047 ? 3111 : 3047;
    return mcq('boots', t.join(), 'items', 'Quelles bottes contre cette équipe ?', [item(a.best), item(b)], a.best === 3047 ? `${a.s.auto.length + a.s.crit.length ? list([...new Set([...a.s.auto, ...a.s.crit])]) + ' : beaucoup d’attaques de base. ' : ''}Environ ${a.s.pctP} % de dégâts physiques.` : `${a.hard} champions avec un vrai contrôle et ${100 - a.s.pctP} % de dégâts magiques : la ténacité et la résistance te sauvent.`, { team: t });
  },
  build() {
    // Les mauvaises réponses sont vraiment mauvaises : l'autre type de résistance, ou un besoin absent.
    const ARM = [3143, 3110, 3742], MR = [3065, 2504, 4401, 8020];
    let t, a, s, n = 0; do { t = randomTeam(); a = adviseItems(t); s = readTeam(t); } while (n++ < 2000 && (!a.length || (a[1] && a[0].p - a[1].p < .8) || (s.pctP > 42 && s.pctP < 58)));
    const phys = s.pctP >= 50, best = a[0].id, isMR = MR.includes(best);
    if ((isMR && phys) || (ARM.includes(best) && !phys)) return GENS.build();
    const wrong = phys ? [...R.some(MR, 2), s.heal.length < 2 ? 3165 : 3135] : [...R.some(ARM, 2), s.heal.length < 2 ? 3075 : 3742].filter((x, i, l) => l.indexOf(x) === i);
    return mcq('build', t.join(), 'items', 'Liandry et bottes sont finis. Quel objet ensuite ?', [best, ...wrong.filter(x => x !== best)].map(item), `${a[0].w} Équipe à ${s.pctP} % physique.` + (a[1] ? ` En suivant : ${G.items[a[1].id].n}.` : ''), { team: t });
  },
  itemfx() {
    const ids = Object.keys(ITEMFX).filter(i => G.items[i]), a = R.pick(ids), b = R.some(ids.filter(i => i !== a), 3);
    return R.f() < .5 ? mcq('itemfx', a, 'items', `Que fait ${G.items[a].n} ?`, [a, ...b].map(i => ITEMFX[i]), G.items[a].d, { big: `@item/${a}` })
      : mcq('itemfx', a, 'items', 'Quel objet a cet effet ?', [a, ...b].map(item), G.items[a].d, { quote: ITEMFX[a], cols: 2 });
  },
  respawn() {
    const L = [['raptors', 'Corbins', 135, 80, 900], ['wolves', 'Loups', 135, 80, 900], ['gromp', 'Gromp', 135, 90, 900], ['krugs', 'Krugs', 135, 90, 900], ['blue', 'Bleu', 300, 70, 900], ['red', 'Rouge', 300, 70, 900], ['crab', 'Carapateur', 150, 185, 900]];
    const [k, n, d, a, b] = R.pick(L), t = R.n(a, b), g = t + d;
    const w = [...new Set([t + (d === 300 ? 135 : 300), t + d + 30, t + d - 30, t + 180])].filter(x => x !== g);
    return mcq('respawn', k, 'clear', `${n} pris à ${mmss(t)}. De retour à ?`, [g, ...R.some(w, 3)].map(mmss), `${mmss(d)} de réapparition : ${mmss(t)} + ${mmss(d)} = ${mmss(g)}.`, { cols: 2, big: `@mob/${k}` });
  },
  objtime() {
    const e = R.pick(['fire', 'earth', 'water', 'air', 'hextech', 'chemtech']);
    const L = [['drake_' + e, 'Drake', 300, 310, 1300], ['baron', 'Baron', 360, 1210, 1900], ['drake_elder', 'Dragon ancestral', 360, 1700, 2300]];
    if (R.f() < .3) { const t = R.n(480, 900), ok = t < 885; return mcq('objtime', 'grub' + ok, 'obj', `Il est ${mmss(t)}, personne n’a touché aux larves. Elles sont…`, ok ? ['encore là', 'déjà parties'] : ['déjà parties', 'encore là'], 'Présentes de 8:00 à 14:45 (sauf combat en cours).', { big: '@mob/grub' }); }
    const [k, n, d, a, b] = R.pick(L), t = R.n(a, b), g = t + d;
    return mcq('objtime', k, 'obj', `${n} tué à ${mmss(t)}. Le prochain ?`, [g, t + (d === 300 ? 420 : 300), t + d + 30, t + d - 90].map(mmss), `${mmss(d)} après la mort. Sois prêt une minute avant, à ${mmss(g - 60)}.`, { cols: 2, big: `@mob/${k}` });
  },
  smitemath() {
    const r = R.n(1, 5), Q = [400, 600, 800, 1000, 1200][r - 1], S = R.pick(r < 3 ? [600] : r < 5 ? [600, 1000] : [1000, 1400]), tot = Q + S;
    if (R.f() < .5) { const hp = tot + R.pick([-1, 1]) * R.n(2, 12) * 25, ok = hp <= tot;
      return mcq('smitemath', 'go' + r + S, 'obj', `Drake à ${hp} PV. Tu déclenches A + Châtiment ?`, ok ? ['Oui, maintenant', 'Non, j’attends'] : ['Non, j’attends', 'Oui, maintenant'], `Voracité rang ${r} (${Q}) + Châtiment (${S}) = ${tot}. ${ok ? 'Ça suffit.' : `Il manque ${hp - tot} PV.`}`, { big: '@spell/NunuQ', hud: [`Voracité rang ${r}`, `Châtiment ${S}`] }); }
    return mcq('smitemath', 'sum' + r + S, 'obj', 'Combien retires-tu avec A + Châtiment ?', [tot, ...R.some([...new Set([tot + 200, tot - 200, tot + 400, S + 200])].filter(x => x !== tot), 3)].map(String), `${Q} + ${S} = ${tot} dégâts bruts.`, { cols: 2, big: '@spell/NunuQ', hud: [`Voracité rang ${r}`, `Châtiment ${S}`] });
  },
  cs() {
    const n = R.n(2, 6);
    if (R.f() < .6) return mcq('cs', 'n' + n, 'vision', `À ${mmss(R.n(120, 200))}, leur jungler a ${n * 4} CS. Combien de camps ?`, [n, ...R.some([1, 2, 3, 4, 5, 6, 7].filter(x => x !== n), 3)].map(x => x + ' camps'), `Un camp vaut 4 CS : ${n * 4} ÷ 4 = ${n}. ${n < 4 ? 'Il a quitté sa jungle tôt : gank probable.' : 'Il a presque tout nettoyé.'}`, { cols: 2, big: '@ui/ping_enemychampsighted' });
    const top = R.f() < .5;
    return mcq('cs', 'side' + top, 'vision', `Leur jungler a commencé ${top ? 'en haut' : 'en bas'} et fait un clear complet. Vers 3:00, qui préviens-tu ?`, [top ? 'Mon bot' : 'Mon top', top ? 'Mon top' : 'Mon bot'], `Il traverse et finit ${top ? 'en bas' : 'en haut'}, juste à côté de la lane.`);
  },
  camp() {
    const k = R.pick(Object.keys(CAMPS)), red = R.f() < .5;
    return { type: 'place', id: `camp:${k}${red ? 'R' : 'B'}`, sk: 'clear', t: `Touche ${{ blue: 'le Bleu', red: 'le Rouge', gromp: 'le Gromp', wolves: 'les Loups', raptors: 'les Corbins', krugs: 'les Krugs' }[k]} ${red ? 'de l’équipe rouge (en haut à droite)' : 'de l’équipe bleue (en bas à gauche)'}.`, targets: [k + (red ? 'R' : 'B')], r: 800, why: 'Les deux jungles sont le miroir l’une de l’autre, tournées d’un demi-tour.', mark: `mob/${k}` };
  },
  route() {
    const side = R.f() < .5 ? 'B' : 'R', end = R.f() < .5 ? 'top' : 'bot';
    return { type: 'route', id: `route:${side}${end}`, sk: 'clear', side, end, t: `Équipe ${side === 'B' ? 'bleue' : 'rouge'}. Trace un clear complet qui finit ${end === 'bot' ? 'en bas, pour le drake' : 'en haut, vers ton top'}.` };
  },
  scenario() { return R.pick(SCEN)(); },
};

// Décisions sur le drake : situations tirées au sort, réponse déduite de l'état.
const champsFor = () => { const e = randomTeam(); let a; do a = randomTeam(); while (a.some(c => e.includes(c))); return { e, a: [a[0], 'Nunu', a[2], a[3], a[4]] }; };
const OPT = { go: 'Drake, maintenant', trade: 'Je laisse et je prends l’autre côté de la map', reset: 'Retour à la base, puis je reviens' };
const mk = (key, t, hud, tokens, best, fb) => ({ type: 'scene', id: 'scenario:' + key, sk: key[0] === 'b' ? 'macro' : 'obj', t, hud, tokens, opts: Object.keys(OPT).map(k => [OPT[k], k === best ? 2 : fb[k][0], k === best ? fb[k] : fb[k][1]]) });
const jit = ([x, y], d = 350) => [x + R.n(-d, d), y + R.n(-d, d)];
const el = () => R.pick(['fire', 'earth', 'water', 'air', 'hextech', 'chemtech']);
const SCEN = [
  () => { const { a, e } = champsFor(), J = G.champs[e[1]].n, dead = R.f() < .4, t = R.n(330, 1150);
    const tk = [['Nunu', 'a', ...jit([9100, 3600])], [a[3], 'a', ...jit([12200, 1900], 200)], [a[4], 'a', ...jit([11700, 2200], 150)], [e[3], 'e', 13750, 5000], [e[4], 'e', 13350, 5400]];
    if (!dead) tk.push([e[1], 'e', ...jit([2400, 11700])]);
    return mk('ago', dead ? `${J} vient de mourir. Le drake est là.` : `${J} se montre en haut. Le drake est là.`, [mmss(t), `PV ${R.n(65, 100)} %`, 'Châtiment prêt', 'Bot : vague qui avance'], tk, 'go',
      { go: `${dead ? 'Pas de jungler en face, donc pas de Châtiment en face' : 'Leur Châtiment est à l’autre bout de la map'}, et ton bot peut bouger en premier. Drake gratuit.`, trade: [1, 'Tu prendrais quelque chose, mais tu laisses l’objectif le plus facile de la partie.'], reset: [0, 'Tu es en forme. Quand tu reviendras, il sera là aussi.'] }); },
  () => { const { a, e } = champsFor(), J = G.champs[e[1]].n, t = R.n(480, 860);
    return mk('atrade', `${J}, le bot et la mid d’en face sont déjà au drake.`, [mmss(t), `PV ${R.n(60, 90)} %`, 'Châtiment prêt', `Ton bot : ${R.pick(['sous sa tour', 'à la base', '30 % de PV'])}`],
      [['Nunu', 'a', ...jit([5200, 8200])], [a[0], 'a', ...jit([2200, 12700], 200)], [e[1], 'e', ...jit([9900, 4600], 120)], [e[3], 'e', 10600, 4300], [e[4], 'e', 10450, 5100], [e[2], 'e', 9300, 5400], [a[3], 'a', 10000, 1000]], 'trade',
      { go: [0, 'Un contre quatre, sans priorité. Tu perds le drake, ta vie, et tes camps ensuite.'], trade: 'Quatre joueurs en bas, donc personne en haut : larves, plaques ou leurs camps. Tout de suite.', reset: [1, 'Tu ne meurs pas, mais tu ne prends rien en échange.'] }); },
  () => { const { a, e } = champsFor(), t = R.n(530, 1100), po = R.n(12, 21) * 100;
    return mk('areset', `Le drake apparaît dans ${R.n(60, 80)} secondes.`, [mmss(t), `PV ${R.n(20, 38)} %`, `${po} PO en poche`, 'Châtiment en recharge'],
      [['Nunu', 'a', ...jit([7000, 4700])], [a[2], 'a', 6200, 6600], [e[2], 'e', 8500, 8000], [a[3], 'a', 10800, 1200], [e[3], 'e', 12200, 1700]], 'reset',
      { go: [0, 'Presque mort, sans Châtiment, avec ton or en poche. Ils n’ont qu’à te toucher.'], trade: [1, 'Pas idiot, mais tu as juste le temps de revenir en pleine forme.'], reset: `Une minute suffit : ${po} PO d’objets, tous tes PV, une balise de contrôle, et tu arrives le premier.` }); },
  () => { const { a, e } = champsFor(), J = G.champs[e[1]].n, t = R.n(620, 1150);
    return mk('ablind', `Personne n’a vu ${J} depuis 40 secondes. Mid et bot reculent.`, [mmss(t), `PV ${R.n(45, 60)} %`, 'Châtiment en recharge (25 s)', 'Aucune balise en rivière'],
      [['Nunu', 'a', ...jit([8600, 4200])], [a[2], 'a', 5500, 6000], [e[2], 'e', 6800, 6900], [a[3], 'a', 10000, 1000], [e[3], 'e', 11500, 1400], [e[4], 'e', 11200, 1800]], 'trade',
      { go: [0, 'Pas de vision, pas de priorité, pas de Châtiment. C’est le scénario type du drake offert ET de la mort offerte.'], trade: 'Tes camps du haut sont à toi, sans risque. Le drake attendra que tu aies une lane qui avance.', reset: [1, 'Raisonnable aussi, si tes camps du haut ne sont pas encore revenus.'] }); },
];
export const DRILLS = [
  { id: 'smite', t: 'Duel de Châtiment', d: 'Vole le drake au PV près', icon: '@summ/SummonerSmite', sk: 'obj' },
  { id: 'scenario', t: 'Prendre ou laisser', d: 'Décisions sur le drake', icon: '@mob/drake_fire', sk: 'obj', g: ['scenario'] },
  { id: 'build', t: 'Contrer une compo', d: 'Objets et bottes selon l’ennemi', icon: '@item/3075', sk: 'items', g: ['build', 'boots', 'dmgtype', 'heal'] },
  { id: 'ult', t: 'Qui coupe ton ult ?', d: 'Champions et contrôles', icon: '@spell/NunuR', sk: 'contres', g: ['ultcut', 'threat'] },
  { id: 'spells', t: 'Sorts des champions', d: '173 champions, 692 sorts', icon: '@champ/Vi', sk: 'contres', g: ['spellname', 'spellowner'] },
  { id: 'items', t: 'Effets d’objets', d: 'Reconnaître au premier regard', icon: '@item/6653', sk: 'items', g: ['itemfx'] },
  { id: 'route', t: 'Routes et camps', d: 'Trace ton clear sur la map', icon: '@mob/blue', sk: 'clear', g: ['route', 'camp'] },
  { id: 'time', t: 'Chronos', d: 'Réapparitions et comptage', icon: '@mob/baron', sk: 'vision', g: ['respawn', 'objtime', 'cs'] },
];
export const bySkill = { nunu: ['smitemath', 'ultcut'], clear: ['route', 'respawn', 'camp'], gank: ['threat', 'ultcut'], obj: ['scenario', 'smitemath', 'objtime'], items: ['build', 'boots', 'itemfx'], contres: ['ultcut', 'threat', 'heal', 'dmgtype', 'spellname', 'spellowner'], vision: ['cs', 'respawn'], macro: ['scenario'] };
export function make(g) { const e = GENS[g](); e.g = g; return e; }
export { POI };
