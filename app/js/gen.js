// Générateurs d'exercices : c'est ce qui rend l'appli sans fin. d = difficulté 0..1
import { G, META, ME, POI, CAMPS, champ, item, slot, spellOf, mmss, de, itemText } from './data.js';
import { ITEMFX } from './content.js';
export const R = {
  n: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), f: Math.random,
  pick: a => a[Math.floor(Math.random() * a.length)],
  shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  some: (a, n) => R.shuffle(a).slice(0, n),
};
const mcq = (g, key, sk, t, opts, why, x = {}) => ({ type: 'mcq', id: `${g}:${key}`, sk, t, opts, why, ...x });
export const has = (id, f) => G.champs[id].fl.includes(f);
const all = () => Object.keys(G.champs).filter(c => c !== ME.id);
const ORDER = ['top', 'jungle', 'mid', 'adc', 'sup'];
export const randomTeam = () => ORDER.map(r => R.pick(G.roles[r]));
const list = ids => ids.map(i => G.champs[i].n).join(', ').replace(/, ([^,]*)$/, ' et $1');
export const cutters = team => team.filter(c => G.champs[c].cc.length && !has(c, '?'));

// Lecture d'une équipe : sert au Briefing ET aux exercices, donc mêmes règles partout.
export function readTeam(team, W = {}) {   // W : poids par champion pendant une partie
  const s = { P: 0, M: 0, heal: [], auto: [], crit: [], burst: [], tanks: [], cut: [], mobile: [] };
  for (const id of team) {
    const c = G.champs[id]; const w0 = G.roles.sup.includes(id) || c.fl.includes('k') ? 0.6 : 1.2, w = w0 * (W[id] ?? 1);
    if (c.dmg === 'X') { s.P += w / 2; s.M += w / 2; } else s[c.dmg] += w;
    for (const [f, k] of [['h', 'heal'], ['a', 'auto'], ['c', 'crit'], ['b', 'burst'], ['k', 'tanks'], ['d', 'mobile']]) if (c.fl.includes(f)) s[k].push(id);
    if (c.cc.length) s.cut.push(id);
  }
  s.pctP = Math.round(100 * s.P / (s.P + s.M)); return s;
}
function adviseTank(team, W) {
  const s = readTeam(team, W), o = [];
  const add = (id, p, w) => o.push({ id, p, w });
  if (s.heal.length >= 2) { const melee = s.heal.filter(h => G.champs[h].dmg !== 'M' && !G.roles.sup.includes(h));
    melee.length ? add(3075, 5 + s.heal.length, `${list(melee)} se soigne${melee.length > 1 ? 'nt' : ''} en frappant : 40 % de soins en moins, renvoyés à chaque attaque sur toi.`)
      : add(3165, 5 + s.heal.length, `${list(s.heal)} soigne${s.heal.length > 1 ? 'nt' : ''} à la magie et ne te tapera pas : applique l’Hémorragie avec tes sorts.`); }
  if (s.pctP <= 45) add(3065, 6 + (45 - s.pctP) / 10, ME.yeti ? 'Dégâts surtout magiques, et +25 % sur Voracité et ton bouclier.' : 'Dégâts surtout magiques, et +25 % sur les soins et boucliers que tu reçois.');
  if (s.pctP <= 40 && s.burst.length >= 2) add(2504, 5.5 + s.burst.length, `${list(s.burst)} : beaucoup de magie d’un coup. Le bouclier absorbe la première rotation.`);
  if (s.crit.length >= 2) add(3143, 6 + s.crit.length, `${list(s.crit)} comptent sur les critiques : 30 % de moins.`);
  if (s.auto.filter(a => G.champs[a].dmg !== 'M').length >= 2) add(3110, 5.5 + s.auto.length * .6, `${list(s.auto)} vivent de leur vitesse d’attaque : −20 % autour de toi.`);
  if (s.pctP >= 55) add(3742, 5, 'Équipe physique : armure, PV, et tu arrives plus vite.');
  return o.sort((a, b) => b.p - a.p);
}
// Règles d'achat par famille. on() : force du besoin, 0 = besoin absent (donc vraie mauvaise réponse), null = entre les deux.
const lv = (n, lo, hi, base = 5, k = .8) => n >= hi ? base + (n - hi) * k : n <= lo ? 0 : null;
const nHeal = s => lv(s.heal.length, 0, 2, 5.2), nTank = s => lv(s.tanks.length, 0, 2, 5, 1), nAD = s => lv(s.pctP, 46, 60, 5, .08), nAP = s => lv(100 - s.pctP, 46, 60, 5, .08), nCC = s => lv(s.cut.length, 2, 4, 5.4, 1), nAuto = s => lv(new Set([...s.auto, ...s.crit]).size, 0, 2, 5, 1), nBurst = s => lv(s.burst.length, 0, 2, 5, 1);
const wHeal = s => `${list(s.heal)} se soign${s.heal.length > 1 ? 'ent' : 'e'} beaucoup : 40 % de soins en moins.`, wTank = s => `${list(s.tanks)} encaisse${s.tanks.length > 1 ? 'nt' : ''} : il faut percer leurs résistances.`, wAD = s => `${s.pctP} % de dégâts physiques : l’armure te sauve.`, wAP = s => `${100 - s.pctP} % de dégâts magiques : la résistance magique te sauve.`, wCC = s => `${list(s.cut)} : trop de contrôles pour s’en sortir sans aide.`;
const R_ = (id, h, d, on, w) => ({ id, h, d, on, w });
export const RULES = {
  mage: [R_(3165, 'Des ennemis qui se soignent', 'tes dégâts magiques réduisent leurs soins de 40 %.', nHeal, wHeal), R_(3135, 'Des tanks en face', '40 % de pénétration magique, plus ils ont de résistance, plus il est rentable.', nTank, wTank), R_(3157, 'Des dégâts surtout physiques', 'de l’armure, et 2,5 secondes intouchable quand on te saute dessus.', nAD, wAD), R_(3102, 'Des dégâts surtout magiques', 'de la résistance magique et un bouclier qui bloque une compétence.', nAP, wAP)],
  tir: [R_(3033, 'Des ennemis qui se soignent', 'tes attaques réduisent leurs soins de 40 %.', nHeal, wHeal), R_(3036, 'Des tanks en face', 'pénétration d’armure et dégâts en plus contre les gros PV.', nTank, wTank), R_(3026, 'Des dégâts surtout physiques', 'de l’armure et une seconde vie.', nAD, wAD), R_(3139, 'Trop de contrôles', 's’active pour les retirer d’un coup. À garder pour le contrôle qui te tue.', nCC, wCC)],
  assassin: [R_(6609, 'Des ennemis qui se soignent', 'tes dégâts physiques réduisent leurs soins de 40 %.', nHeal, wHeal), R_(6694, 'Des tanks en face', '35 % de pénétration d’armure.', nTank, wTank), R_(3026, 'Des dégâts surtout physiques', 'de l’armure et une seconde vie après ton plongeon.', nAD, wAD), R_(3156, 'Des dégâts surtout magiques', 'de la résistance magique et un bouclier antimagie quand tu es bas.', nAP, wAP)],
  combattant: [R_(6609, 'Des ennemis qui se soignent', 'tes dégâts physiques réduisent leurs soins de 40 %.', nHeal, wHeal), R_(3071, 'Des tanks en face', 'chaque coup réduit leur armure, pour toi et pour ton équipe.', nTank, wTank), R_(6333, 'Des dégâts surtout physiques', 'de l’armure, et une partie des dégâts étalée sur 3 secondes.', nAD, wAD), R_(3156, 'Des dégâts surtout magiques', 'de la résistance magique et un bouclier antimagie quand tu es bas.', nAP, wAP)],
  soutien: [R_(3165, 'Des ennemis qui se soignent', 'tes dégâts magiques réduisent leurs soins de 40 %.', nHeal, wHeal), R_(3222, 'Trop de contrôles', 'retire les contrôles d’un allié. Regarde ton tireur, pas ta cible.', nCC, wCC), R_(3190, 'Beaucoup de dégâts d’un coup', 'un bouclier pour toute l’équipe proche, à activer quand la zone tombe.', nBurst, s => `${list(s.burst)} font mal d’un coup, souvent à plusieurs alliés : protège tout le groupe.`), R_(3109, 'Ils frappent ton tireur sans arrêt', 'tu prends une partie des dégâts à sa place.', nAuto, s => `${list([...new Set([...s.auto, ...s.crit])])} frappe${new Set([...s.auto, ...s.crit]).size > 1 ? 'nt' : ''} en continu : prends une partie des coups à la place de ton carry.`)],
  tank: [R_(3075, 'Des bruisers qui se soignent', 'ils perdent 40 % de soins en te frappant.'), R_(3065, 'Des dégâts surtout magiques', 'résistance magique, et +25 % sur les soins et boucliers reçus.'), R_(3143, 'Des critiques', '30 % de dégâts critiques en moins, et un ralentissement à activer.'), R_(3110, 'De la vitesse d’attaque', '−20 % pour les ennemis autour de toi.')],
};
export const ANTI = { mage: 3165, tir: 3033, assassin: 6609, combattant: 6609, soutien: 3165, tank: 3075 };
// Ultimes canalisés : un contrôle dur les arrête.
export const CHANNEL = ['Nunu', 'Katarina', 'MissFortune', 'Karthus', 'Malzahar', 'Fiddlesticks', 'Velkoz', 'Xerath', 'Janna', 'Shen', 'Jhin', 'Caitlyn'];
export function adviseItems(team, W) {
  if (ME.cls === 'tank') return adviseTank(team, W);
  const s = readTeam(team, W); return RULES[ME.cls].map(x => ({ id: x.id, p: x.on(s) || 0, w: x.on(s) ? x.w(s) : '' })).filter(x => x.p).sort((a, b) => b.p - a.p);
}
export function adviseBoots(team, W) {
  const s = readTeam(team, W), hard = team.filter(c => G.champs[c].cc.length).length;
  const st = s.auto.length * 1.2 + s.crit.length + (s.pctP - 50) / 12, me = hard * .8 + (50 - s.pctP) / 10;
  return { best: st > me ? 3047 : 3111, gap: Math.abs(st - me), s, hard };
}
function teamWhere(ok, n = 400) { for (let i = 0; i < n; i++) { const t = randomTeam(); if (ok(t)) return t; } return randomTeam(); }

export const GENS = {
  ultcut() {
    const ch = CHANNEL.includes(ME.id), my = spellOf(ME.id, 'R'), big = ch ? `@spell/${my.i.replace('.png', '')}` : `@champ/${ME.id}`, Y = ch ? 'couper ton ' + my.n : 'te bloquer net', inv = R.f() < .35, no = all().filter(c => !G.champs[c].cc.length && !has(c, '?')), yes = cutters(all());
    if (inv) { const a = R.pick(no), b = R.some(yes, 3);
      return mcq('ultcut', 'n' + a, 'contres', `Lequel ne peut PAS ${Y} ?`, [a, ...b].map(champ), `${G.champs[a].n} n’a ni étourdissement, ni projection, ni autre contrôle de ce type. ${b.map(x => `${G.champs[x].n} : ${G.champs[x].cc.map(slot).join(', ')}`).join('. ')}.`, { cols: 2, big }); }
    const a = R.pick(yes), b = R.some(no, 3);
    return mcq('ultcut', a, 'contres', `Lequel peut ${Y} ?`, [a, ...b].map(champ), `${G.champs[a].n}, avec ${G.champs[a].cc.map(k => `${slot(k)} (${spellOf(a, k).n})`).join(' et ')}. ${ch ? 'Attends qu’il soit utilisé avant de canaliser.' : 'Compte-le : une fois utilisé, tu as une vraie fenêtre.'}`, { cols: 2, big });
  },
  threat() {
    const id = R.pick(cutters(all()).filter(c => { const n = G.champs[c].cc.filter(k => k !== 'P').length; return n >= 1 && n <= 2 && G.champs[c].cc[0] !== 'P'; }));
    const c = G.champs[id], good = R.pick(c.cc.filter(k => k !== 'P')), bad = ['Q', 'W', 'E', 'R'].filter(k => !c.cc.includes(k));
    const f = k => `@spell/${spellOf(id, k).i.replace('.png', '')} ${slot(k)} : ${spellOf(id, k).n}`;
    return mcq('threat', id, 'contres', ME.yeti ? `Quel sort ${de(c.n)} arrête ta canalisation ?` : `Quel sort ${de(c.n)} est un contrôle dur (il coupe une ruée ou une canalisation) ?`, [good, ...bad].map(f), `${spellOf(id, good).n} : ${spellOf(id, good).d}`, { big: `@champ/${id}` });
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
    return mcq('spellowner', id + i, 'contres', 'À qui appartient ce sort ?', [id, ...o].map(champ), `${c.s[i].n} (${'AZER'[i]} ${de(c.n)}). ${c.s[i].d.slice(0, 180)}${c.s[i].d.length > 180 ? '…' : ''}`, { cols: 2, big: `@spell/${c.s[i].i.replace('.png', '')}` });
  },
  heal() {
    const a = R.pick(all().filter(c => has(c, 'h') && !has(c, '?'))), b = R.some(all().filter(c => !has(c, 'h')), 3);
    return mcq('heal', a, 'contres', 'Contre lequel l’Hémorragie est-elle la plus utile ?', [a, ...b].map(champ), `${G.champs[a].n} dépend de ses soins. ${ME.cls === 'tank' || ME.cls === 'soutien' ? 'Cotte épineuse si on t’attaque au corps à corps, Morellonomicon si tu l’appliques avec tes sorts.' : `Pour toi, c’est ${G.items[ANTI[ME.cls]].n}.`}`, { cols: 2 });
  },
  dmgtype() {
    const t = teamWhere(t => { const p = readTeam(t).pctP; return p >= 68 || p <= 35 || (p >= 46 && p <= 54); }), s = readTeam(t);
    const o = ['Surtout physique : armure', 'Surtout magique : résistance magique', 'Équilibré : je regarde qui est en avance'], g = s.pctP >= 68 ? 0 : s.pctP <= 35 ? 1 : 2;
    return mcq('dmgtype', t.join(), 'contres', 'Quel type de dégâts vas-tu subir ?', [o[g], ...o.filter((_, i) => i !== g)], `Estimation : ${s.pctP} % physique, ${100 - s.pctP} % magique, en comptant plus fort ceux qui font vraiment les dégâts.`, { team: t });
  },
  boots() {
    let t, a; do { t = randomTeam(); a = adviseBoots(t); } while (a.gap < 1.6);
    const b = a.best === 3047 ? 3111 : 3047;
    return mcq('boots', t.join(), 'items', ME.cls === 'tank' || ME.cls === 'combattant' ? 'Quelles bottes contre cette équipe ?' : 'Tu veux des bottes défensives. Lesquelles contre cette équipe ?', [item(a.best), item(b)], a.best === 3047 ? `${a.s.auto.length + a.s.crit.length ? list([...new Set([...a.s.auto, ...a.s.crit])]) + ' : beaucoup d’attaques de base. ' : ''}Environ ${a.s.pctP} % de dégâts physiques.` : `${a.hard} champions avec un vrai contrôle et ${100 - a.s.pctP} % de dégâts magiques : la ténacité et la résistance te sauvent.`, { team: t });
  },
  build() {
    if (ME.cls !== 'tank') { let t, s, on, n = 0; const ok = () => { const v = on.map(x => x.p), hi = [...v].sort((a, b) => b - a); return hi[0] > 0 && hi[0] - hi[1] >= .5 && v.filter(x => x === 0).length >= 2; };
      do { t = randomTeam(); s = readTeam(t); on = RULES[ME.cls].map(x => ({ x, p: x.on(s) })); } while (!ok() && n++ < 4000);
      if (!ok()) return GENS.itemfx(); const a = on.filter(x => x.p > 0).sort((a, b) => b.p - a.p);
      return mcq('build', t.join(), 'items', 'Ton premier objet et tes bottes sont finis. Quel achat répond à cette équipe ?', [a[0].x.id, ...on.filter(x => x.p === 0).map(x => x.x.id)].map(item), a[0].x.w(s) + (a[1] ? ` En suivant : ${G.items[a[1].x.id].n}.` : ''), { team: t }); }
    // Les mauvaises réponses sont vraiment mauvaises : l'autre type de résistance, ou un besoin absent.
    const ARM = [3143, 3110, 3742], MR = [3065, 2504, 4401, 8020];
    let t, a, s, n = 0; do { t = randomTeam(); a = adviseItems(t); s = readTeam(t); } while (n++ < 2000 && (!a.length || (a[1] && a[0].p - a[1].p < .8) || (s.pctP > 42 && s.pctP < 58)));
    const phys = s.pctP >= 50, best = a[0].id, isMR = MR.includes(best);
    if ((isMR && phys) || (ARM.includes(best) && !phys)) return GENS.build();
    const wrong = phys ? [...R.some(MR, 2), s.heal.length < 2 ? 3165 : 3135] : [...R.some(ARM, 2), s.heal.length < 2 ? 3075 : 3742].filter((x, i, l) => l.indexOf(x) === i);
    return mcq('build', t.join(), 'items', ME.yeti ? 'Liandry et bottes sont finis. Quel objet ensuite ?' : 'Ton premier objet et tes bottes sont finis. Quel objet ensuite ?', [best, ...wrong.filter(x => x !== best)].map(item), `${a[0].w} Équipe à ${s.pctP} % physique.` + (a[1] ? ` En suivant : ${G.items[a[1].id].n}.` : ''), { team: t });
  },
  itemfx() {
    const ids = Object.keys(ITEMFX).filter(i => G.items[i]), a = R.pick(ids), b = R.some(ids.filter(i => i !== a), 3);
    return R.f() < .5 ? mcq('itemfx', a, 'items', `Que fait ${G.items[a].n} ?`, [a, ...b].map(i => ITEMFX[i]), itemText(a), { big: `@item/${a}` })
      : mcq('itemfx', a, 'items', 'Quel objet a cet effet ?', [a, ...b].map(item), itemText(a), { quote: ITEMFX[a], cols: 2 });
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
    if (!ME.yeti) { const c = R.n(4, 48), S = c < 15 ? 600 : c < 35 ? 1000 : 1400, hp = S + R.pick([-1, 1]) * R.n(1, 10) * 20, ok = hp <= S;
      return R.f() < .5 ? mcq('smitemath', 'g' + S, 'obj', `Tu as mangé ${c} friandises. Combien fait ton Châtiment ?`, [S, ...[600, 1000, 1400].filter(x => x !== S)].map(String), '600 au départ, 1000 à partir de 15 friandises, 1400 à partir de 35.', { big: '@summ/SummonerSmite' })
        : mcq('smitemath', 'go' + S, 'obj', `Drake à ${hp} PV, et ton compteur affiche ${c} friandises. Tu châties ?`, ok ? ['Oui, maintenant', 'Non, j’attends'] : ['Non, j’attends', 'Oui, maintenant'], `${c} friandises : ton Châtiment fait ${S}. ${ok ? 'Ça suffit.' : `Il manque ${hp - S} PV.`}`, { big: '@summ/SummonerSmite' }); }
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
  // Mes sorts : description -> sort, ou touche
  own() {
    const id = ME.id, c = G.champs[id], i = R.n(0, 3), o = [i, ...[0, 1, 2, 3].filter(x => x !== i)], ic = x => `@spell/${c.s[x].i.replace('.png', '')} `;
    if (R.f() < .5 || new Set(c.s.map(s => s.n)).size < 4) { let d = c.s[i].d; if (d.length > 260) d = d.slice(0, 250).replace(/\s\S*$/, '') + '…'; return mcq('own', 'd' + i, 'nunu', 'Lequel de tes sorts fait ça ?', o.map(x => ic(x) + `${'AZER'[x]} : ${c.s[x].n}`), `${'AZER'[i]}, ${c.s[i].n}.`, { quote: d.split(c.s[i].n).join('Ce sort') }); }
    return mcq('own', 'k' + i, 'nunu', `Sur quelle touche est ${c.s[i].n} ?`, o.map(x => 'AZER'[x]), `${c.s[i].n} est ton ${'AZER'[i]}.`, { cols: 2, big: ic(i).trim() });
  },
  matchup() {
    const role = ME.role, P = Object.keys(META.c).filter(c => META.c[c][role] && [...META.c[c][role].good, ...META.c[c][role].bad].some(x => Math.abs(x[1] - 50) >= 3)), mine = P.includes(ME.id) && R.f() < .3, a = mine ? ME.id : R.pick(P);
    const [b, w, n] = R.pick([...META.c[a][role].good, ...META.c[a][role].bad].filter(x => Math.abs(x[1] - 50) >= 3)), win = w > 50 ? a : b, lose = w > 50 ? b : a;
    return mcq('matchup', a + b, 'contres', 'Dans ce duel, qui part favori ?', [win, lose].map(champ), `${G.champs[a].n} gagne ${w} % de ses parties contre ${G.champs[b].n} (${n.toLocaleString('fr-FR')} parties).`, { cols: 2 });
  },
  // Compter ce que l'ennemi n'a plus
  ultback() {
    const t = R.n(380, 1300); if (R.f() < .35) return mcq('ultback', 'flash', 'gank', `${G.champs[R.pick(G.roles[ME.role === 'support' ? 'sup' : ME.role])].n} utilise son Saut éclair à ${mmss(t)}. Prêt à ?`, [300, 240, 360, 180].map(x => mmss(t + x)), `Cinq minutes : ${mmss(t)} + 5:00 = ${mmss(t + 300)}. Écris-le dans le tchat, toute l’équipe en profite.`, { cols: 2, big: '@summ/SummonerFlash' });
    const cd = c => /^[\d./]+$/.test(G.champs[c].s[3].cd) ? parseFloat(G.champs[c].s[3].cd) : 0, id = R.pick(all().filter(c => cd(c) >= 60)), c = G.champs[id], d = cd(id), w = [d - 30, d + 30, d + 60, Math.round(d / 2)].filter(x => x !== d);
    return mcq('ultback', id, 'gank', `${c.n} lance son ult à ${mmss(t)}, au rang 1. Prêt à ?`, [d, ...R.some([...new Set(w)], 3)].map(x => mmss(t + x)), `${c.s[3].n} : ${String(d).replace('.', ',')} s au rang 1 (un peu moins avec de l’accélération). Jusque-là, tu peux jouer plus près.`, { cols: 2, big: `@spell/${c.s[3].i.replace('.png', '')}` });
  },
  csmin() {
    const m = R.n(6, 16), v = R.n(4, 9), g = m * v; if (R.f() < .5) return mcq('csmin', 'r' + v, 'clear', `À ${m}:00, tu as ${g} sbires. Ça fait combien par minute ?`, [v, ...R.some([3, 4, 5, 6, 7, 8, 9, 10].filter(x => x !== v), 3)].map(String), `${g} ÷ ${m} = ${v}. ${v >= 8 ? 'Excellent.' : v >= 6 ? 'Solide : vise un de plus.' : 'Il y a de l’or facile à récupérer ici.'}`, { cols: 2 });
    const t = R.n(1, 24), s = 30 + (t - 1) * 30; return mcq('csmin', 'c', 'clear', `La vague numéro ${t} apparaît à ${mmss(s)}. Contient-elle un canon ?`, t % 3 === 0 ? ['Oui', 'Non'] : ['Non', 'Oui'], `Avant 14:00, une vague sur trois : la 3e (1:30), la 6e (3:00), la 9e (4:30)… ${t} ${t % 3 ? 'n’est pas' : 'est'} un multiple de 3.`, { cols: 2 });
  },
  ward() { const [k, t, targets, why, tokens] = R.pick(WARDS.filter(w => !w[5] || w[5].includes(ME.role))); return { type: 'place', id: 'ward:' + k, sk: 'vision', t, targets, r: 1500, why, ward: /contrôle/.test(t) ? 'pink' : 'green', tokens: tokens || [] }; },
  lane() { return R.pick(ME.role === 'support' ? LANE_SUP : ME.role === 'adc' ? [...LANE, ...LANE_ADC] : [...LANE, ...LANE_SOLO])(); },
  objlane() { return R.pick(OBJL.filter(f => !f.r || f.r.includes(ME.role)))(); },
};
const WARDS = [
  ['pit', 'Drake dans une minute. Pose ta balise de contrôle pour préparer la fosse.', ['dragon', [10500, 5200], [9300, 5600]], 'Dans la fosse ou juste devant, côté rivière : tu enlèves leur vision et tu vois qui arrive.'],
  ['baron', 'Baron dans une minute. Où poses-tu ta balise de contrôle ?', ['baron', [4400, 9700], [5700, 9300]], 'Dans la fosse ou à son entrée. Une fosse éclairée par eux est un Baron qu’on se fait voler.'],
  ['bot', 'Ton bot veut pousser. Où une balise l’avertit-elle du jungler ?', [[11300, 3300], [10500, 5200], [12100, 4100]], 'Dans la rivière du bas : c’est par là qu’il arrive dans leur dos.'],
  ['top', 'Ton top veut pousser. Où une balise l’avertit-elle du jungler ?', [[3000, 11300], [4400, 9600], [2500, 10400]], 'Dans la rivière du haut, passage obligé pour lui couper la retraite.'],
  ['mid', 'Ton mid pousse. Éclaire un des deux côtés par où on peut le prendre.', [[6000, 9000], [8900, 5900], [5200, 8800], [9600, 6000]], 'La rivière, d’un côté ou de l’autre du mid. Puis reste du côté éclairé.'],
  ['def', 'Ton équipe perd et ne peut plus sortir. Éclaire une entrée de TA jungle (équipe bleue).', [[5200, 8600], [8800, 4800], [7000, 4600], [4600, 7600]], 'Quand on perd, on éclaire ce qu’on doit défendre, pas la jungle d’en face.'],
];
// Décisions de lane
const at = { top: { mine: [1250, 10000], mid: [2300, 12700], far: [3900, 13600] }, mid: { mine: [6200, 6600], mid: [7435, 7435], far: [8600, 8300] }, adc: { mine: [10300, 1200], mid: [12750, 2250], far: [13500, 3900] }, support: { mine: [10300, 1200], mid: [12750, 2250], far: [13500, 3900] } };
const sit = () => { const { a, e } = champsFor(), r = ME.role, i = ORDER.indexOf(r === 'support' ? 'sup' : r), bot = i > 2; return { a, e, i, bot, foe: e[bot ? 3 : i], P: at[r], mate: bot ? (i === 3 ? a[4] : a[3]) : null, nm: c => G.champs[c].n }; };
const near = ([x, y], dx, dy) => [x + dx, y + dy];
const sc = (key, sk, t, hud, tokens, opts) => ({ type: 'scene', id: key, sk, t, hud, tokens, opts });
const duo = (s, p) => s.mate ? [[s.mate, 'a', ...near(p, -650, -500)]] : [];
const LANE = [
  () => { const s = sit(), po = R.n(9, 15) * 100; return sc('lane:recall', 'clear', `${s.nm(s.foe)} vient de rentrer à sa base. La vague est au milieu.`, [mmss(R.n(260, 780)), `PV ${R.n(50, 80)} %`, `${po} PO`, 'Vague : au milieu'], [[ME.id, 'a', ...s.P.mid], ...duo(s, s.P.mid)], [
    ['Je pousse vite la vague sous sa tour, puis je rentre', 2, 'Sa tour mange les sbires pendant son absence, et la vague suivante revient vers toi. Tu ne perds rien.'],
    ['Je rentre tout de suite', 1, 'Tu achètes, mais tes sbires restent au milieu et l’ennemi revient avant toi : c’est lui qui pousse.'],
    ['Je vais me battre dans leur jungle', 0, 'Tu abandonnes la vague et ton or pour un combat dont personne n’a besoin.']]); },
  () => { const s = sit(), J = s.nm(s.e[1]); return sc('lane:freeze', 'clear', `Tu gagnes ta lane. La vague s’arrête juste devant ta tour, et personne ne sait où est ${J}.`, [mmss(R.n(280, 760)), 'PV 80 %', 'Avance : 600 PO', 'Vague : devant ta tour'], [[ME.id, 'a', ...s.P.mine], ...duo(s, s.P.mine), [s.foe, 'e', ...near(s.P.mid, 100, 0)]], [
    ['Je la garde là, sans la pousser', 2, 'C’est un gel : il doit s’avancer loin de sa tour pour chaque sbire, et toi tu es à l’abri du jungler.'],
    ['Je pousse à fond', 0, 'Tu t’éloignes de ta tour sans savoir où est leur jungler. C’est le gank qu’il espère.'],
    ['Je laisse mourir les sbires et je cherche le kill', 1, 'Le kill viendra tout seul quand il s’avancera pour son or. Prends le tien d’abord.']]); },
  () => { const s = sit(), pv = R.n(18, 30); return sc('lane:low', 'gank', 'L’échange s’est mal passé. Ta vague vient d’arriver sous leur tour.', [mmss(R.n(240, 700)), `PV ${pv} %`, 'Vague : sous leur tour'], [[ME.id, 'a', ...s.P.mid], ...duo(s, s.P.mid), [s.foe, 'e', ...s.P.far]], [
    ['Je rentre maintenant', 2, 'La vague est de leur côté : c’est le seul moment où rentrer ne coûte presque rien.'],
    ['Je reste pour un sbire de plus', 0, `À ${pv} % de PV, un sbire peut te coûter la vie, la vague et une plaque.`],
    ['Je recule sous ma tour et j’attends', 1, 'Tu survis, mais tu gaspilles le meilleur moment pour rentrer.']]); },
  () => { const s = sit(), J = s.nm(s.e[1]); return sc('lane:window', 'gank', `${J} vient d’apparaître à l’autre bout de la map.`, [mmss(R.n(240, 800)), 'PV 85 %', `PV de ${s.nm(s.foe)} : 55 %`, 'Vague : au milieu'], [[ME.id, 'a', ...s.P.mid], ...duo(s, s.P.mid), [s.foe, 'e', ...near(s.P.far, -300, -200)], [s.e[1], 'e', ...(s.bot ? [2600, 11600] : ME.role === 'top' ? [11600, 3300] : [12000, 2900])]], [
    ['Je joue plus agressif pendant 30 secondes', 2, 'Pas de gank possible : c’est ta fenêtre pour échanger, pousser ou prendre une plaque.'],
    ['Je recule, on ne sait jamais', 0, 'Justement, là on sait. La prudence sans raison coûte autant que le risque.'],
    ['Je continue comme avant', 1, 'Pas grave, mais une fenêtre comme celle-là arrive trois ou quatre fois par lane.']]); },
  () => { const s = sit(); return sc('lane:cannon', 'clear', 'Une grosse vague à toi, avec un canon, entre sous leur tour.', [mmss(R.n(300, 800)), 'PV 60 %', `${R.n(11, 16) * 100} PO`, 'Vague : 11 sbires'], [[ME.id, 'a', ...near(s.P.far, -700, -300)], ...duo(s, near(s.P.far, -700, -300)), [s.foe, 'e', ...near(s.P.far, 250, 500)]], [
    ['Je rentre acheter pendant qu’il la nettoie', 2, 'Il est coincé sous sa tour pendant toute cette vague. Tu reviens avec ton objet, sans rien manquer.'],
    ['Je plonge sous la tour', 0, 'Seul, à 60 % de PV, sous une tour : tu lui offres le retournement.'],
    ['Je prends la plaque puis je rentre', 1, 'Souvent bon, si leur jungler est visible. Sinon tu restes trop longtemps.']]); },
];
const LANE_SOLO = [
  () => { const s = sit(); return sc('lane:missing', 'gank', `${s.nm(s.foe)} a disparu de ta lane depuis 10 secondes.`, [mmss(R.n(380, 900)), 'PV 75 %', 'Vague : au milieu', 'Aucune balise'], [[ME.id, 'a', ...s.P.mid], [s.a[3], 'a', 11800, 1500], [s.a[4], 'a', 11300, 1900]], [
    ['Je signale sa disparition et je pousse la vague', 2, 'Le signal protège les autres. La vague poussée lui coûte cher, qu’il réussisse ou non.'],
    ['Je le suis dans la rivière sans vision', 0, 'S’il t’attend dans un buisson, tu fais le deuxième mort.'],
    ['Je farme sans rien dire', 1, 'Tu gagnes de l’or, mais un seul signal pouvait sauver une autre lane.']]); },
];
const LANE_ADC = [
  () => { const s = sit(); return sc('lane:alone', 'gank', `${s.nm(s.mate)} est parti aider le mid. Ils sont deux en face.`, [mmss(R.n(360, 800)), 'PV 80 %', 'Vague : au milieu'], [[ME.id, 'a', ...s.P.mine], [s.mate, 'a', 7600, 6600], [s.e[3], 'e', ...near(s.P.mid, 300, 100)], [s.e[4], 'e', ...near(s.P.mid, -350, 450)]], [
    ['Je recule et je prends seulement les sbires sûrs', 2, 'Quelques sbires perdus valent mieux qu’une mort. Tu reprends la lane à deux.'],
    ['Je tiens ma position au milieu', 0, 'Un contre deux au milieu de la lane : tu es la cible la plus facile de la map.'],
    ['Je rentre à la base', 1, 'Possible si tu as l’or, mais tu laisses toute une vague.']]); },
];
const LANE_SUP = [
  () => { const s = sit(); return sc('lane:sroam', 'gank', `${s.nm(s.mate)} est bien, la vague revient sous votre tour. ${s.nm(s.e[2])} pousse au mid.`, [mmss(R.n(360, 800)), 'PV 80 %', 'Vague : vers votre tour'], [[ME.id, 'a', 9800, 1700], [s.mate, 'a', ...s.P.mine], [s.a[2], 'a', 6000, 6300], [s.e[2], 'e', 7300, 7200]], [
    ['Je monte aider le mid par la rivière', 2, 'Ton tireur est en sécurité sous sa tour et la mid ennemie est avancée. C’est le moment de bouger.'],
    ['Je reste à côté de mon tireur', 1, 'Rien de mal, mais il n’a pas besoin de toi pour farmer sous sa tour.'],
    ['Je prends les sbires pour l’aider', 0, 'Ce sont SES sbires : son or et ses objets gagnent la partie.']]); },
  () => { const s = sit(); return sc('lane:sward', 'vision', 'Drake dans 60 secondes. Votre vague est poussée.', [mmss(R.n(300, 1100)), 'PV 75 %', 'Balise de contrôle en poche'], [[ME.id, 'a', 11300, 2400], [s.mate, 'a', ...s.P.mid], [s.a[1], 'a', 8300, 3200]], [
    ['Je vais éclairer la fosse maintenant', 2, 'Une minute avant, il n’y a personne : tu poses, tu nettoies leurs balises et tu ressors vivant.'],
    ['J’attends que le combat commence', 0, 'Entrer dans le noir quand ils sont déjà là, c’est la mort classique du support.'],
    ['Je harcèle leur tireur', 1, 'Utile en lane, mais l’objectif vaut plus que quelques PV.']]); },
  () => { const s = sit(); return sc('lane:speel', 'macro', `Combat d’équipe. ${s.nm(s.e[0])} fonce sur ${s.nm(s.mate)}.`, [mmss(R.n(1300, 1900)), 'PV 70 %', 'Tous tes sorts prêts'], [[ME.id, 'a', 7700, 7200], [s.mate, 'a', 7100, 6700], [s.e[0], 'e', 7500, 6300], [s.e[3], 'e', 9300, 8800]], [
    ['Je garde mes sorts pour protéger mon tireur', 2, 'Tant qu’il tire, vous gagnez. Une seule seconde de contrôle sur l’agresseur suffit souvent.'],
    ['Je fonce sur leur tireur au fond', 0, 'Tu échanges ton tireur contre un espoir.'],
    ['Je pose une balise', 1, 'Ça peut attendre dix secondes, lui non.']]); },
  () => { const s = sit(); return sc('lane:smiss', 'gank', `${s.nm(s.e[4])} vient de rater son sort le plus dangereux.`, [mmss(R.n(150, 700)), 'PV 85 %', 'Vague : au milieu'], [[ME.id, 'a', 12300, 1900], [s.mate, 'a', ...near(s.P.mid, -800, -500)], [s.e[4], 'e', 13100, 2900], [s.e[3], 'e', 13600, 3400]], [
    ['Je m’avance tout de suite pour échanger', 2, 'Son sort est parti pour plusieurs secondes : c’est la seule fenêtre où il ne peut pas répondre.'],
    ['J’attends qu’il soit de nouveau prêt', 0, 'Tu attends exactement le mauvais moment.'],
    ['Je recule un peu', 1, 'Prudent, mais il fallait reculer avant son sort, pas après.']]); },
];
const OBJL = [
  () => { const s = sit(), top = ME.role === 'top'; return sc('objlane:prep', 'obj', 'Drake dans 50 secondes.', [mmss(R.n(300, 1100)), 'PV 75 %', 'Vague : au milieu', ...(top ? ['Téléportation prête'] : [])], [[ME.id, 'a', ...s.P.mid], ...duo(s, s.P.mid), [s.a[1], 'a', 8600, 3600]], top ? [
    ['Je pousse ma vague et je garde ma Téléportation pour le combat', 2, 'Tu forces leur top à choisir : la vague ou le drake. Toi, tu peux avoir les deux.'],
    ['Je descends à pied tout de suite', 1, 'Tu y seras, mais tu perds une ou deux vagues pour ça.'],
    ['Je me téléporte maintenant pour prendre un gros sbire', 0, 'Et dans 50 secondes, ton équipe se bat à quatre.']] : [
    ['Je pousse ma vague d’abord, puis je bouge', 2, 'Celui qui pousse en premier arrive en premier, et l’autre doit choisir entre ses sbires et le drake.'],
    ['J’y vais tout de suite', 1, 'Tu seras là, mais tu laisses une vague entière mourir sur ta tour.'],
    ['Je reste farmer', 0, 'Ton jungler arrive seul contre deux ou trois.']]); },
  () => { const s = sit(), J = s.nm(s.a[1]); return sc('objlane:give', 'obj', `${J} vient de mourir. Ils commencent le drake à quatre.`, [mmss(R.n(420, 1000)), 'PV 65 %', 'Pas de Châtiment allié'], [[ME.id, 'a', ...s.P.mid], ...duo(s, s.P.mid), [s.e[1], 'e', 9900, 4500], [s.e[2], 'e', 9400, 5200], [s.e[4], 'e', 10500, 5000], [s.e[3], 'e', 10600, 4200]], [
    ['On laisse, et je prends des sbires ou une plaque', 2, 'Quatre ennemis dans une fosse, c’est de la place partout ailleurs. Prends quelque chose tout de suite.'],
    ['On y va quand même', 0, 'Sans Châtiment et en infériorité, tu ajoutes des morts à un drake déjà perdu.'],
    ['Je regarde de loin, au cas où', 1, 'Tu ne meurs pas, mais dix secondes à regarder valent zéro PO.']]); },
  () => { const s = sit(); return sc('objlane:baron', 'macro', 'Combat gagné : trois morts en face, 40 secondes au compteur.', [mmss(R.n(1260, 1700)), 'PV 60 %', 'Baron vivant', 'Châtiment allié prêt'], [[ME.id, 'a', 7000, 8600], ...[0, 1, 2, 3, 4].filter(i => s.a[i] !== ME.id).slice(0, 3).map((i, k) => [s.a[i], 'a', 6200 + k * 700, 8000 + (k % 2) * 700])], [
    ['Baron, tous ensemble', 2, 'Deux adversaires debout et le Châtiment prêt : le Baron ouvre ensuite les trois lanes.'],
    ['Je retourne farmer ma lane', 0, 'Le combat est gagné, mais il n’a rien rapporté.'],
    ['On prend une tour', 1, 'Correct. Avec 40 secondes, il y a plus gros.']]); },
  () => { const s = sit(); return sc('objlane:soul', 'obj', 'Ils ont trois drakes. Le quatrième apparaît dans une minute.', [mmss(R.n(1300, 1700)), 'PV 45 %', `${R.n(10, 18) * 100} PO`], [[ME.id, 'a', ...s.P.mid], ...duo(s, s.P.mid), [s.a[1], 'a', 7600, 4300]], [
    ['Je rentre, j’achète, et on arrive groupés', 2, 'L’Âme est définitive. Une minute suffit pour arriver plein de PV, avec un objet de plus.'],
    ['Je reste farmer, on verra', 0, 'On verra surtout l’Âme partir en face.'],
    ['Je vais directement à la fosse', 1, 'L’intention est bonne, mais à 45 % de PV tu ne tiendras pas le combat.']]); },
];

// Décisions sur le drake : situations tirées au sort, réponse déduite de l'état.
const champsFor = () => { let e, a; do { e = randomTeam(); a = randomTeam(); a[ORDER.indexOf(ME.role === 'support' ? 'sup' : ME.role)] = ME.id; } while (new Set([...a, ...e]).size < 10); return { e, a }; };
const OPT = { go: 'Drake, maintenant', trade: 'Je laisse et je prends l’autre côté de la map', reset: 'Retour à la base, puis je reviens' };
const mk = (key, t, hud, tokens, best, fb) => ({ type: 'scene', id: 'scenario:' + key, sk: key[0] === 'b' ? 'macro' : 'obj', t, hud, tokens, opts: Object.keys(OPT).map(k => [OPT[k], k === best ? 2 : fb[k][0], k === best ? fb[k] : fb[k][1]]) });
const jit = ([x, y], d = 350) => [x + R.n(-d, d), y + R.n(-d, d)];
const el = () => R.pick(['fire', 'earth', 'water', 'air', 'hextech', 'chemtech']);
const SCEN = [
  () => { const { a, e } = champsFor(), J = G.champs[e[1]].n, dead = R.f() < .4, t = R.n(330, 1150);
    const tk = [[ME.id, 'a', ...jit([9100, 3600])], [a[3], 'a', ...jit([12200, 1900], 200)], [a[4], 'a', ...jit([11700, 2200], 150)], [e[3], 'e', 13750, 5000], [e[4], 'e', 13350, 5400]];
    if (!dead) tk.push([e[1], 'e', ...jit([2400, 11700])]);
    return mk('ago', dead ? `${J} vient de mourir. Le drake est là.` : `${J} se montre en haut. Le drake est là.`, [mmss(t), `PV ${R.n(65, 100)} %`, 'Châtiment prêt', 'Bot : vague qui avance'], tk, 'go',
      { go: `${dead ? 'Pas de jungler en face, donc pas de Châtiment en face' : 'Leur Châtiment est à l’autre bout de la map'}, et ton bot peut bouger en premier. Drake gratuit.`, trade: [1, 'Tu prendrais quelque chose, mais tu laisses l’objectif le plus facile de la partie.'], reset: [0, 'Tu es en forme. Quand tu reviendras, il sera là aussi.'] }); },
  () => { const { a, e } = champsFor(), J = G.champs[e[1]].n, t = R.n(480, 860);
    return mk('atrade', `${J}, le bot et la mid d’en face sont déjà au drake.`, [mmss(t), `PV ${R.n(60, 90)} %`, 'Châtiment prêt', `Ton bot : ${R.pick(['sous sa tour', 'à la base', '30 % de PV'])}`],
      [[ME.id, 'a', ...jit([5200, 8200])], [a[0], 'a', ...jit([2200, 12700], 200)], [e[1], 'e', ...jit([9900, 4600], 120)], [e[3], 'e', 10600, 4300], [e[4], 'e', 10450, 5100], [e[2], 'e', 9300, 5400], [a[3], 'a', 10000, 1000]], 'trade',
      { go: [0, 'Un contre quatre, sans priorité. Tu perds le drake, ta vie, et tes camps ensuite.'], trade: 'Quatre joueurs en bas, donc personne en haut : larves, plaques ou leurs camps. Tout de suite.', reset: [1, 'Tu ne meurs pas, mais tu ne prends rien en échange.'] }); },
  () => { const { a, e } = champsFor(), t = R.n(530, 1100), po = R.n(12, 21) * 100;
    return mk('areset', `Le drake apparaît dans ${R.n(60, 80)} secondes.`, [mmss(t), `PV ${R.n(20, 38)} %`, `${po} PO en poche`, 'Châtiment en recharge'],
      [[ME.id, 'a', ...jit([7000, 4700])], [a[2], 'a', 6200, 6600], [e[2], 'e', 8500, 8000], [a[3], 'a', 10800, 1200], [e[3], 'e', 12200, 1700]], 'reset',
      { go: [0, 'Presque mort, sans Châtiment, avec ton or en poche. Ils n’ont qu’à te toucher.'], trade: [1, 'Pas idiot, mais tu as juste le temps de revenir en pleine forme.'], reset: `Une minute suffit : ${po} PO d’objets, tous tes PV, une balise de contrôle, et tu arrives le premier.` }); },
  () => { const { a, e } = champsFor(), J = G.champs[e[1]].n, t = R.n(620, 1150);
    return mk('ablind', `Personne n’a vu ${J} depuis 40 secondes. Mid et bot reculent.`, [mmss(t), `PV ${R.n(45, 60)} %`, 'Châtiment en recharge (25 s)', 'Aucune balise en rivière'],
      [[ME.id, 'a', ...jit([8600, 4200])], [a[2], 'a', 5500, 6000], [e[2], 'e', 6800, 6900], [a[3], 'a', 10000, 1000], [e[3], 'e', 11500, 1400], [e[4], 'e', 11200, 1800]], 'trade',
      { go: [0, 'Pas de vision, pas de priorité, pas de Châtiment. C’est le scénario type du drake offert ET de la mort offerte.'], trade: 'Tes camps du haut sont à toi, sans risque. Le drake attendra que tu aies une lane qui avance.', reset: [1, 'Raisonnable aussi, si tes camps du haut ne sont pas encore revenus.'] }); },
];
// Entraînements et points faibles, selon le rôle.
export const drills = () => { const jg = ME.role === 'jungle', me = G.champs[ME.id], sup = ME.role === 'support'; return [
  jg ? { id: 'mini', t: 'Duel de Châtiment', d: 'Vole le drake au PV près', icon: '@summ/SummonerSmite', sk: 'obj' } : sup ? { id: 'ward', t: 'Où poser ma balise ?', d: 'Vision sur la map', icon: '@item/3340', sk: 'vision', g: ['ward'] } : { id: 'mini', t: 'Le dernier coup', d: 'Achève chaque sbire au bon moment', icon: '@item/1083', sk: 'clear' },
  jg ? { id: 'scenario', t: 'Prendre ou laisser', d: 'Décisions sur le drake', icon: '@mob/drake_fire', sk: 'obj', g: ['scenario'] } : { id: 'lane', t: 'Décisions de lane', d: 'Vague, retour, danger', icon: `@champ/${ME.id}`, sk: 'gank', g: ['lane'] },
  ...(jg ? [] : [{ id: 'objl', t: 'Bouger pour l’objectif', d: 'Quand quitter ta lane', icon: '@mob/drake_fire', sk: 'obj', g: ['objlane'] }]),
  { id: 'build', t: 'Contrer une compo', d: 'Objets et bottes selon l’ennemi', icon: `@item/${RULES[ME.cls][0].id}`, sk: 'items', g: ['build', 'boots', 'dmgtype', 'heal'] },
  { id: 'ult', t: CHANNEL.includes(ME.id) ? 'Qui coupe ton ult ?' : 'Qui peut te bloquer ?', d: 'Champions et contrôles', icon: `@spell/${me.s[3].i.replace('.png', '')}`, sk: 'contres', g: ['ultcut', 'threat'] },
  { id: 'spells', t: 'Sorts des champions', d: '173 champions, 692 sorts', icon: '@champ/Vi', sk: 'contres', g: ['spellname', 'spellowner'] },
  { id: 'duels', t: 'Qui part favori ?', d: `Duels au poste de ${{ top: 'top', jungle: 'jungle', mid: 'mid', adc: 'tireur', support: 'support' }[ME.role]}`, icon: '@item/3123', sk: 'contres', g: ['matchup'] },
  { id: 'items', t: 'Effets d’objets', d: 'Reconnaître au premier regard', icon: `@item/${ME.m.core[0][0]}`, sk: 'items', g: ['itemfx'] },
  ...(jg ? [{ id: 'route', t: 'Routes et camps', d: 'Trace ton clear sur la map', icon: '@mob/blue', sk: 'clear', g: ['route', 'camp'] }] : []),
  { id: 'time', t: 'Chronos', d: jg ? 'Réapparitions et comptage' : 'Ultimes, Saut éclair, objectifs', icon: '@mob/baron', sk: 'vision', g: jg ? ['respawn', 'objtime', 'cs'] : ['ultback', 'objtime', 'csmin'] },
]; };
const con = ['ultcut', 'threat', 'heal', 'dmgtype', 'spellname', 'spellowner', 'matchup'];
export const bySkill = k => (ME.role === 'jungle' ? { nunu: ME.yeti ? ['smitemath', 'ultcut'] : ['own'], clear: ['route', 'respawn', 'camp'], gank: ['threat', 'ultcut', 'ultback'], obj: ['scenario', 'smitemath', 'objtime'], items: ['build', 'boots', 'itemfx'], contres: con, vision: ['cs', 'respawn', 'ward'], macro: ['scenario'] }
  : { nunu: ['own'], clear: ME.role === 'support' ? ['lane', 'ward'] : ['lane', 'csmin'], gank: ['ultback', 'lane', 'threat'], obj: ['objlane', 'objtime'], items: ['build', 'boots', 'itemfx'], contres: con, vision: ['ward', 'cs'], macro: ['objlane'] })[k];
// Le mini-jeu du rôle : Châtiment en jungle, dernier coup en lane, balises pour le support.
export const mini = lvl => ME.role === 'jungle' ? { type: 'smite', id: 'smite', g: 'smite', sk: 'obj', lvl } : ME.role === 'support' ? make('ward') : { type: 'lasthit', id: 'lasthit', g: 'lasthit', sk: 'clear', lvl };
export function make(g) { const e = GENS[g](); e.g = g; return e; }
export { POI };
