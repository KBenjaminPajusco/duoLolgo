// Chapitres propres à un champion, générés depuis les données Riot (sorts) et OP.GG (builds, runes, duels).
import { G, ME, RUNE, de, itemText, slot, spellOf, champ, item, ROLES } from './data.js';
import { q, multi, order, pairs, gen, UNITS } from './content.js';
import { RULES, ANTI, CHANNEL } from './gen.js';
const L = 'QWER', n1 = x => String(x).replace('.', ','), n0 = x => x.toLocaleString('fr-FR');
const sp = (id, k) => `@${k === 'P' ? 'passive' : 'spell'}/${spellOf(id, k).i.replace('.png', '')}`;
const tag = (id, k) => `${sp(id, k)} ${slot(k)} : ${spellOf(id, k).n}`, name = (id, k) => `${sp(id, k)} ${spellOf(id, k).n}`;
const mask = (id, k) => { const s = spellOf(id, k); let d = s.d; if (d.length > 300) d = d.slice(0, 290).replace(/\s\S*$/, '') + '…'; return d.split(s.n).join('Ce sort'); };
const cds = s => /^[\d./]+$/.test(s.cd) && s.cd !== '0' ? s.cd.split('/').map(Number) : null;
const pick = id => UNITS.flatMap(u => u.lessons).flatMap(l => l.ex).find(e => e.id === id);
// « W+Q+E+A » (clavier américain, A = attaque) -> liste d'étapes ; null si la notation n'est pas claire
export function combo(c) {
  const s = c.toUpperCase().replace(/\s/g, ''); if (!/^[QWERA](\+?[QWERA])*$/.test(s)) return null;
  const o = []; for (const k of s.replace(/\+/g, '').replace(/A+/g, 'A')) o.push(k); return o.length >= 3 && o.length <= 8 && o.filter(k => k !== 'A').length >= 2 ? o : null;
}
// Enchaînements lisibles d'un champion, du plus court au plus long ; ordre des sorts à monter.
export const combosOf = (id, m, role) => id === 'Nunu' && role === 'jungle' ? [['W', 'E', 'Q']] : [...new Map(m.combos.map(combo).filter(Boolean).map(o => [o.join(), o])).values()].sort((a, b) => a.length - b.length).slice(0, 3);
export const maxOf = (id, m) => m.max?.length === 3 && id !== 'Aphelios' ? m.max : null;
export const SUM = { 1: ['SummonerBoost', 'Purge'], 3: ['SummonerExhaust', 'Fatigue'], 4: ['SummonerFlash', 'Saut éclair'], 6: ['SummonerHaste', 'Fantôme'], 7: ['SummonerHeal', 'Soin'], 11: ['SummonerSmite', 'Châtiment'], 12: ['SummonerTeleport', 'Téléportation'], 14: ['SummonerDot', 'Embrasement'], 21: ['SummonerBarrier', 'Barrière'] };
const step = (id, k) => k === 'A' ? 'Attaque de base' : tag(id, k);

export function kitUnit() {
  const { id, role, m } = ME, c = G.champs[id], P = id + role + ':', D = ['P', ...L], K = x => `${P}${x}`;
  const card = k => { const s = spellOf(id, k), cd = k !== 'P' && cds(s); return { h: `${s.n} <small>${k === 'P' ? 'ton passif' : slot(k)}</small>`, b: s.d + (cd ? `<br><b>Récupération :</b> ${cd.length > 1 && cd[0] !== cd.at(-1) ? `${n1(cd[0])} s au rang 1, ${n1(cd.at(-1))} s au dernier rang.` : n1(cd[0]) + ' s.'}` : ''), i: sp(id, k) }; };
  const what = k => q(K('what' + k), 'nunu', `Lequel de tes sorts fait ça ?`, [k, ...[...L].filter(x => x !== k)].map(x => tag(id, x)), `${slot(k)}, ${spellOf(id, k).n}.`, { quote: mask(id, k), big: `@champ/${id}` });
  const time = k => { const v = cds(spellOf(id, k)); if (!v || v[0] < 4) return null; const g = v[0], w = [...new Set([g * .5, g * 1.6, g * 2.2].map(x => g > 20 ? Math.round(x / 5) * 5 : Math.round(x)))].filter(x => x !== g && x > 0); if (w.length < 2) return null;
    return q(K('cd' + k), 'nunu', `Ton ${slot(k)} est au rang 1. Combien de temps pour le récupérer ?`, [g, ...w].map(x => n1(x) + ' s'), `${n1(g)} secondes${v.at(-1) < g ? `, puis ${n1(v.at(-1))} au dernier rang` : ''}, avant toute accélération de compétence.${k === 'R' ? ' Un ult parti dans le vide, c’est tout ce temps sans ta meilleure arme.' : ' Compte-le : c’est la fenêtre où l’ennemi peut t’attaquer.'}`, { cols: 2, big: sp(id, k) }); };
  const hard = c.cc.filter(k => k !== 'P'), soft = [...L].filter(k => !hard.includes(k)), cc = !hard.length || !soft.length || c.fl.includes('?') ? null : multi(K('cc'), 'nunu', 'Lesquels de tes sorts bloquent net un ennemi (étourdissement, projection, charme, silence…) ?', hard.map(k => tag(id, k)), soft.map(k => tag(id, k)), `${hard.map(k => `${slot(k)}, ${spellOf(id, k).n}`).join(' et ')}. Ce sont eux qui arrêtent une canalisation ou une ruée adverse.`);
  const names = new Set([...L].map(k => spellOf(id, k).n)).size === 4, link = names && pairs(K('keys'), 'nunu', 'Relie chaque sort à sa touche.', [...L].map(k => [name(id, k), slot(k)]));
  const dmg = q(K('dmg'), 'nunu', `Quels dégâts fait surtout ${c.n} ?`, c.dmg === 'P' ? ['Physiques', 'Magiques', 'Un vrai mélange des deux'] : c.dmg === 'M' ? ['Magiques', 'Physiques', 'Un vrai mélange des deux'] : ['Un vrai mélange des deux', 'Physiques', 'Magiques'], c.dmg === 'P' ? 'Physiques : l’ennemi se protège avec de l’armure. Surveille qui en achète.' : c.dmg === 'M' ? 'Magiques : l’ennemi se protège avec de la résistance magique.' : 'Les deux : une seule résistance ne suffit pas à t’arrêter.');
  // Ordre des sorts et enchaînements
  const max = maxOf(id, m), first = max && m.skills?.slice(0, 3), cb = combosOf(id, m, role), uniq = cb.find(o => new Set(o).size === o.length);
  const T3 = [], E3 = []; if (id === 'Aphelios') T3.push({ h: 'Pas de sorts à monter', b: 'À chaque niveau, Aphelios améliore ses statistiques au lieu de ses sorts : dégâts d’attaque, vitesse d’attaque ou létalité. Ton vrai apprentissage, c’est l’ordre de tes armes.', i: '@champ/Aphelios' });
  if (max) { T3.push({ h: `Monte d’abord ${spellOf(id, max[0]).n}`, b: `Ordre le plus joué : <b>${max.map(slot).join(', puis ')}</b>. ${max.includes('R') ? '' : 'L’ultime passe devant dès qu’il est disponible (6, 11, 16).'}`, i: sp(id, max[0]) });
    E3.push(order(K('max'), 'nunu', 'Quel sort montes-tu au maximum en premier, puis ensuite ?', max.map(k => tag(id, k)), `${max.map(slot).join(', puis ')}. Un point au mauvais endroit, c’est un niveau de dégâts perdu.`)); }
  if (first && new Set(first).size === 3) E3.push(order(K('first'), 'nunu', 'Tes trois premiers niveaux, dans l’ordre le plus joué ?', first.map(k => tag(id, k)), `${first.map(slot).join(', ')}. Tu peux inverser les deux derniers si la situation l’exige, un sort de fuite par exemple.`));
  if (cb.length) T3.push({ h: 'Tes enchaînements', b: cb.map(o => `<b>${o.map(k => k === 'A' ? 'attaque' : slot(k)).join(' → ')}</b>`).join('<br>') + '<br>Répète le plus court dix fois en outil d’entraînement avant d’essayer les autres.', i: `@champ/${id}` });
  if (uniq) E3.push(order(K('combo'), 'nunu', 'Remets cet enchaînement dans l’ordre.', uniq.map(k => step(id, k)), `${uniq.map(k => k === 'A' ? 'attaque' : slot(k)).join(' → ')}.`));
  if (!T3.length) T3.push({ h: 'Un sort à la fois', b: 'Choisis le sort que tu rates le plus et concentre-toi dessus pendant toute une partie.', i: `@champ/${id}` });
  // Runes et sorts d'invocateur
  const [pt, pr, st, sr, rn, rw] = m.runes, key = RUNE[pr[0]];
  const r = k => `@rune/${k} ${G.runes[k].n}`, others = ['PhaseRush', 'DarkHarvest', 'Conqueror', 'Electrocute', 'GraspOfTheUndying', 'SummonAery', 'PressTheAttack', 'FleetFootwork', 'Aftershock', 'ArcaneComet', 'LethalTempo', 'FirstStrike'].filter(k => k !== key && G.runes[k]), at = id.charCodeAt(0) + id.length;
  const sums = m.spells[0].map(x => SUM[x]).filter(Boolean), sn = x => `@summ/${x[0]} ${x[1]}`, badS = Object.values(SUM).filter(x => !sums.includes(x) && x[1] !== 'Châtiment');
  const L4 = { t: 'Runes et sorts', theory: [
    { h: `${G.runes[key].n}, la rune clé`, b: `${G.runes[key].d}<br>Page la plus jouée au poste : ${n0(rn)} parties, ${n1(rw)} % de victoires.`, i: `@rune/${key}` },
    { h: 'Le reste de la page', b: `<b>${G.runes[RUNE[pt]].n} :</b> ${pr.slice(1).map(x => G.runes[RUNE[x]].n).join(', ')}.<br><b>${G.runes[RUNE[st]].n} :</b> ${sr.map(x => G.runes[RUNE[x]].n).join(', ')}.`, i: `@rune/${RUNE[pr[1]]}` },
    { h: 'Sorts d’invocateur', b: `Le duo de référence : <b>${sums.map(x => x[1]).join(' et ')}</b>. Mets-les toujours sur les mêmes touches, d’une partie à l’autre.`, i: `@summ/${sums[0][0]}` }],
    ex: [q(K('key'), 'nunu', `Quelle rune clé est la plus jouée sur ${c.n} ?`, [key, others[at % others.length], others[(at + 4) % others.length], others[(at + 7) % others.length]].filter((x, i, a) => a.indexOf(x) === i).map(r), `${G.runes[key].n} : ${G.runes[key].d}`, { cols: 2 }),
      multi(K('sums'), 'nunu', 'Quels sorts d’invocateur prends-tu ?', sums.map(sn), [0, 1].map(i => badS[(at + i * 3) % badS.length]).filter((x, i, a) => a.indexOf(x) === i).map(sn), `${sums.map(x => x[1]).join(' et ')}, le choix le plus courant au poste de ${ROLES[role].toLowerCase()}.`),
      dmg, gen('own'), gen('own')] };
  return { id: `kit-${id}-${role}`, t: `${c.n}, mode d’emploi`, sub: 'Tes sorts, ton ordre, tes runes', icon: `@champ/${id}`, icons: [sp(id, 'Q'), sp(id, 'R'), sp(id, max?.[0] || 'E'), `@rune/${key}`], lessons: [
    { t: 'Passif, A et Z', theory: ['P', 'Q', 'W'].map(card), ex: [what('Q'), what('W'), time('Q'), time('W'), gen('own')].filter(Boolean) },
    { t: 'E et l’ultime', theory: ['E', 'R'].map(card), ex: [what('E'), what('R'), link, time('R'), cc, gen('own')].filter(Boolean) },
    { t: 'Ordre et enchaînements', theory: T3, ex: [...E3, gen('own'), gen('own'), gen('own')] }, L4] };
}

export function itemsUnit() {
  const { id, role, m, cls } = ME, c = G.champs[id], P = id + role + ':', core = m.core[0].slice(0, 3), I = i => G.items[i], fx = itemText;
  const off = Object.keys(RULES).filter(k => k !== cls && !(cls === 'tir' && k === 'assassin') && !(cls === 'assassin' && k === 'tir') && !(cls === 'combattant' && ['tank', 'assassin', 'tir'].includes(k)) && !(cls === 'tank' && k === 'combattant') && !(cls === 'soutien' && k === 'mage') && !(cls === 'mage' && k === 'soutien')), far = { mage: [3031, 3143], tir: [3143, 3089], assassin: [3089, 3110], combattant: [3089, 3504], tank: [3031, 3089], soutien: [3031, 3078] }[cls].filter(i => !core.includes(i));
  const R = RULES[cls], bt = m.boots[0][0], stI = [...new Set(m.start[0])].filter(i => i !== 2003 && I(i)), late = m.late.map(x => x[0][0]).filter(i => I(i) && !core.includes(i)).slice(0, 3), small = m.core[1] < 300;
  const startOpts = role === 'jungle' ? [1101, 1102, 1103] : [1054, 1055, 1056, 1086], so = stI[0] && startOpts.includes(stI[0]) ? [stI[0], ...startOpts.filter(i => i !== stI[0])].slice(0, 3) : null;
  const ex1 = [order(P + 'core', 'items', 'Remets ce départ dans l’ordre d’achat.', core.map(item), 'C’est un point de départ. À partir du deuxième objet, regarde l’équipe d’en face.'),
    multi(P + 'mine', 'items', `Quels objets vont dans un build ${de(c.n)} ?`, core.map(item), far.slice(0, 2).map(item), `${core.map(i => I(i).n).join(', ')}. Les autres servent une autre famille de champions.`)];
  if (so) ex1.push(q(P + 'start', 'items', 'Avec quoi pars-tu de la base ?', so.map(item), `${I(stI[0]).n} est le départ de référence sur ${c.n}.`));
  return { id: `items-${id}-${role}`, t: 'Les objets', sub: 'Quoi acheter, et surtout pourquoi', icon: `@item/${core[0]}`, icons: [`@item/${core[0]}`, `@item/${bt}`, `@item/${R[0].id}`, `@item/${core.at(-1)}`], lessons: [
    { t: 'Le socle', theory: [
      { h: 'Ton départ', b: `<b>${core.map(i => I(i).n).join(' → ')}</b>, ${n1(m.core[2])} % de victoires sur ${n0(m.core[1])} parties.${small ? ' L’échantillon est petit : prends l’ordre, pas le pourcentage.' : ''}`, i: `@item/${core[0]}` },
      ...core.slice(0, 2).map(i => ({ h: I(i).n, b: fx(i), i: `@item/${i}` })),
      ...(late.length ? [{ h: 'Et ensuite', b: `Les plus fréquents en quatrième : ${late.map(i => `<b>${I(i).n}</b>`).join(', ')}. Leurs taux de victoire sont flatteurs : on ne les finit que dans les parties qui se passent bien.`, i: `@item/${late[0]}` }] : [])], ex: [...ex1, gen('itemfx'), gen('itemfx')] },
    { t: 'Les bottes', theory: [
      { h: `Par défaut : ${I(bt).n}`, b: `${fx(bt)}<br>C’est la paire la plus achetée sur ${c.n} (${n0(m.boots[1])} parties).`, i: `@item/${bt}` },
      { h: 'Quand changer ?', b: '<b>Coques en acier</b> si ce sont des attaques de base qui te tuent. <b>Sandales de Mercure</b> si ce sont des contrôles et de la magie. Mort, tes bottes de dégâts ne servent à rien.', i: '@item/3047' }],
      ex: [q(P + 'boots', 'items', `Quelles bottes achète-t-on le plus sur ${c.n} ?`, [bt, ...[3020, 3006, 3047, 3158].filter(i => i !== bt).slice(0, 3)].map(item), `${I(bt).n}. ${fx(bt)}`, { cols: 2 }), gen('boots'), pick('i4'), pick('i5'), gen('boots')] },
    { t: 'S’adapter', theory: R.slice(0, 4).map(r => ({ h: r.h, b: `<b>${I(r.id).n}</b> : ${r.d}`, i: `@item/${r.id}` })),
      ex: [pairs(P + 'adapt', 'items', 'Relie le problème à la solution.', R.slice(0, 4).map(r => [r.h, item(r.id)])), gen('build'), gen('build'), gen('build'), gen('heal')] },
    { t: 'Le marché ouvert', ex: [gen('build'), gen('itemfx'), gen('boots'), gen('build'), gen('itemfx'), gen('build')] }] };
}

export function contresUnit() {
  const { id, role, m } = ME, c = G.champs[id], P = id + role + ':', U = UNITS.find(u => u.id === 'contres'), [a, , b2, d] = U.lessons, ch = CHANNEL.includes(id), W = x => `<b>${G.champs[x[0]].n}</b> (${x[1]} % sur ${n0(x[2])} parties)`;
  const T = [], E = [], w = m.bad[0], cc = w && G.champs[w[0]].cc.filter(k => k !== 'P');
  if (m.bad.length) T.push({ h: 'Les duels difficiles', b: `${m.bad.map(W).join(', ')}. Dans ces duels, ne cherche pas le un contre un : perds peu, et sois utile ailleurs.`, i: `@champ/${w[0]}` });
  if (m.good.length) T.push({ h: 'Les duels favorables', b: `${m.good.map(W).join(', ')}. C’est là que tu peux prendre l’initiative.`, i: `@champ/${m.good[0][0]}` });
  if (w) { const k = cc[0] || 'R', s = spellOf(w[0], k); T.push({ h: `Le sort à surveiller : ${s.n}`, b: `${slot(k)} ${de(G.champs[w[0]].n)}. ${s.d.slice(0, 280)}${s.d.length > 280 ? '…' : ''}`, i: sp(w[0], k) });
    E.push(q(P + 'watch', 'contres', `Quel est le ${slot(k)} ${de(G.champs[w[0]].n)}, ton duel le plus dur ?`, [k, ...[...L].filter(x => x !== k)].map(x => name(w[0], x)), `${s.n} : ${s.d.slice(0, 200)}${s.d.length > 200 ? '…' : ''}`, { big: `@champ/${w[0]}` })); }
  if (m.good.length && m.bad.length) E.unshift(multi(P + 'duel', 'contres', `Contre qui ${c.n} part-il plutôt en position favorable ?`, m.good.map(x => champ(x[0])), m.bad.map(x => champ(x[0])), `Chiffres : ${[...m.good, ...m.bad].map(x => `${G.champs[x[0]].n} ${x[1]} %`).join(', ')}.`));
  if (!T.length) T.push({ h: 'Pas de duel assez joué', b: `${c.n} ${ROLES[role].toLowerCase()} est trop rare pour des chiffres fiables par adversaire. Fie-toi à leurs sorts.`, i: `@champ/${id}` });
  const intro = { ...a, theory: a.theory.map((t, i) => i ? t : { ...t, b: `<b>${ch ? 'Qui coupe mon ult ?' : 'Qui peut me bloquer net ?'}</b> <b>Qui se soigne ?</b> <b>Physique ou magique ?</b> <b>Qui ne peut pas fuir ?</b> Les réponses te donnent tes cibles, tes bottes et ton prochain objet.` }) };
  return { id: `contres-${id}-${role}`, t: U.t, sub: U.sub, icon: `@champ/${w ? w[0] : 'Vi'}`, icons: ['@champ/Malphite', `@champ/${w ? w[0] : 'Vi'}`, '@champ/Yasuo', '@champ/Leona'], lessons: [intro, { t: `Les duels ${de(c.n)}`, theory: T, ex: [...E, gen('matchup'), gen('matchup'), gen('ultcut')] }, b2, d] };
}
