// Lecture d'une partie : du JSON du client LoL vers « où j'en suis, ce que mon adversaire achète, que faire ».
// Fonctions pures, sans page ni réseau. Règle de la maison : uniquement ce que le jeu montre déjà au joueur
// (tableau des scores), jamais les délais des sorts ennemis, et toujours plusieurs options, pas un ordre.
import { G, META, VSRAW, de, spellOf, slot } from './data.js';
import { classOf, NOMS } from './cls.js';
import { readTeam, adviseItems, adviseBoots, RULES } from './gen.js';
import { ITEMFX } from './content.js';
const EMPTY = { c: {}, names: {} }; export const VS = { get c() { return (VSRAW || EMPTY).c; }, get names() { return (VSRAW || EMPTY).names; } };
const RL = ['top', 'jungle', 'mid', 'adc', 'support'], POS = { TOP: 'top', JUNGLE: 'jungle', MIDDLE: 'mid', BOTTOM: 'adc', UTILITY: 'support' };
export const roleOfPos = p => POS[(p || '').toUpperCase()] || null;
const low = s => (s || '').toLowerCase().replace(/[^a-z]/g, ''), n0 = x => Math.round(x).toLocaleString('fr-FR'), lc = s => s[0].toLowerCase() + s.slice(1);
let IDX = null; const idx = () => IDX || (IDX = Object.fromEntries(Object.entries(G.champs).flatMap(([id, c]) => [[low(id), id], [c.k, id], [low(c.n), id]])));
export const champId = x => idx()[x] || idx()[low(String(x).split(' &')[0])] || idx()[low(String(x).split('_').pop())] || null;

/* ---------- postes ---------- */
const PERM = (() => { const r = [], f = (a, l) => l.length ? l.forEach((x, i) => f([...a, x], l.filter((_, j) => j !== i))) : r.push(a); f([], [0, 1, 2, 3, 4]); return r; })();
const rate = (id, r) => META.c[id]?.[r]?.rr || (META.c[id] ? .004 : .05);
// Répartit une équipe (1 à 5 champions) sur les postes les plus plausibles. known : postes déjà sûrs { id: rôle }
export function guessRoles(ids, known = {}, smite = []) {
  let best = -1e9, out = {};
  for (const p of PERM) { let s = 0; const m = {}; ids.forEach((id, i) => { const r = RL[p[i]]; m[id] = r; s += known[id] ? (known[id] === r ? 0 : -50) : Math.log(rate(id, r)); if (smite.length) s += smite.includes(id) === (r === 'jungle') ? 0 : -9; }); if (s > best) { best = s; out = m; } }
  return out;
}

/* ---------- objets ---------- */
const ST = [['armor', /\+(\d+) armure/], ['mr', /\+(\d+) résistance magique/], ['hp', /\+(\d+) PV/], ['ap', /\+(\d+) puissance/], ['ad', /\+(\d+) dégâts d'attaque/], ['as', /\+(\d+) ?% de vitesse d'attaque/], ['crit', /\+(\d+) ?% de chances de coup critique/], ['leth', /(\d+) létalité/], ['apen', /\+(\d+) ?% de pénétration d'armure/], ['mpen', /\+(\d+) ?%? ?(?:de )?pénétration magique/], ['vamp', /\+([\d.]+) ?% (?:de vol de vie|d'omnivampirisme)/]];
const VAL = { armor: 20, mr: 20, hp: 2.67, ap: 21, ad: 35, as: 25, crit: 40, leth: 30, apen: 35, mpen: 40, vamp: 40 }, TR = {};
export function traits(id) {
  if (TR[id]) return TR[id]; const g = G.items[id], t = {}; if (!g) return t; const head = g.d.split(/·\s*·/)[0];
  for (const [k, re] of ST) { const m = re.exec(head); if (m) t[k] = +m[1]; } if (/% d'Hémorragie/.test(g.d)) t.cut = 1; return TR[id] = t;
}
const SKIP = i => !G.items[i] || /Consommation|Balise|Potion|Élixir/.test(G.items[i].d.slice(0, 60) + G.items[i].n) || [3340, 3363, 3364, 2055, 2003, 2031, 2010].includes(+i);
export const BOOTS = [1001, 3006, 3009, 3020, 3047, 3111, 3117, 3158];
const INTO = () => INTO.c || (INTO.c = Object.values(G.items).flatMap(i => i.f.map(Number)).reduce((s, x) => s.add(x), new Set()));
export const done = i => !!G.items[i] && !SKIP(i) && !BOOTS.includes(+i) && G.items[i].g >= 2000;             // objet terminé
const cost = (id, have) => { const pool = [...have]; const f = i => { const k = pool.indexOf(+i); if (k >= 0) { pool.splice(k, 1); return 0; } const it = G.items[i]; if (!it) return 0; const sub = it.f.reduce((s, x) => s + (G.items[x]?.g || 0), 0); return it.g - sub + it.f.reduce((s, x) => s + f(x), 0); }; const it = G.items[id], sub = it.f.reduce((s, x) => s + (G.items[x]?.g || 0), 0); return it.g - sub + it.f.reduce((s, x) => s + f(x), 0); };
export const missing = (id, have) => G.items[id] && !have.includes(+id) ? cost(id, have) : 0;
const PET = [1101, 1102, 1103, 1105, 1106, 1107];   // familiers de jungle : offerts au départ, ils ne disent rien de l'avance
export const worth = items => items.reduce((s, i) => s + (SKIP(i.id) || PET.includes(+i.id) ? 0 : G.items[i.id].g * (i.count || 1)), 0);
// La « voie » d'un joueur : ce que ses objets racontent
export function way(items) {
  const v = { ap: 0, ad: 0, as: 0, crit: 0, leth: 0, def: 0, armor: 0, mr: 0, tot: 0 }; let n = 0;
  for (const i of items) { if (SKIP(i.id)) continue; const t = traits(i.id); n += (i.count || 1); for (const k in t) { if (!VAL[k]) continue; const g = t[k] * VAL[k] * (i.count || 1); v.tot += g; if (k === 'ap' || k === 'mpen') v.ap += g; else if (k === 'armor' || k === 'mr' || k === 'hp') { v.def += g; if (k !== 'hp') v[k] += t[k] * (i.count || 1); } else if (k === 'as') v.as += g; else if (k === 'crit') v.crit += g; else if (k === 'leth') { v.leth += g; } else if (k !== 'vamp') v.ad += g; } }
  if (v.tot < 700) return { k: 'debut', n: 'Rien de marqué pour l’instant', d: 'Trop tôt pour lire son build.' };
  const p = k => v[k] / v.tot;
  if (p('def') >= .55) return v.armor > v.mr * 1.6 ? { k: 'tank', n: 'Il encaisse, surtout le physique', d: 'De l’armure et des PV.' } : v.mr > v.armor * 1.6 ? { k: 'tank', n: 'Il encaisse, surtout la magie', d: 'De la résistance magique et des PV.' } : { k: 'tank', n: 'Il part sur du tank', d: 'Il veut durer, pas tuer vite.' };
  if (p('ap') >= .4) return p('def') >= .3 ? { k: 'ap', n: 'Mage solide', d: 'De la puissance avec des PV : il fait mal et survit.' } : { k: 'ap', n: 'Pleine puissance magique', d: 'Tout dans les dégâts : il fait mal et reste fragile.' };
  if (p('leth') >= .15) return { k: 'leth', n: 'Létalité', d: 'Il veut tuer une cible fragile en un enchaînement.' };
  if (p('crit') >= .2) return { k: 'crit', n: 'Coups critiques', d: 'Il devient dangereux au deuxième ou troisième objet.' };
  if (p('as') >= .28) return { k: 'as', n: 'Vitesse d’attaque', d: 'Il fait mal s’il peut taper longtemps.' };
  if (p('def') >= .25) return { k: 'bruiser', n: 'Combattant', d: 'Dégâts et PV : il gagne les combats longs.' };
  return { k: 'ad', n: 'Dégâts physiques', d: 'Il mise sur ses attaques et ses sorts physiques.' };
}
// Ce qu'un objet adverse change pour moi
const SPEC = {
  3157: 'Il peut devenir intouchable 2,5 s. Garde un sort pour sa sortie.', 2420: 'Une seule stase de poche. Fais-la partir avant le vrai combat.', 3026: 'Il revient à la vie. Ne dépense pas tout au premier passage.',
  3102: 'Son bouclier bloque ta prochaine compétence. Casse-le avec un petit sort.', 3814: 'Son bouclier bloque ta prochaine compétence. Casse-le avec un petit sort.', 3139: 'Il peut effacer un contrôle. Attends qu’il l’utilise pour lancer le plus important.',
  3047: 'Tes attaques de base lui font moins mal. Tes sorts, non.', 3111: 'Tes contrôles durent moins longtemps sur lui.', 3143: 'Les coups critiques lui font moins mal, et il ralentit autour de lui.', 3110: 'Tu attaques moins vite près de lui.',
  3065: 'Ses soins et ses boucliers sont plus forts : évite les combats longs.', 3083: 'Il récupère tout hors combat. L’user à distance ne sert à rien.', 2504: 'Il a un bouclier contre la magie : le premier sort sera absorbé.',
  6676: 'Il achève les cibles très basses. Recule plus tôt que d’habitude.', 3109: 'Il protège un allié. Change de cible, ou tue-le en premier.', 3190: 'Un bouclier pour toute l’équipe : attends qu’il parte.', 3222: 'Il peut retirer un contrôle à un allié.',
  6333: 'Il étale les dégâts reçus. Il paraît bas, mais il ne meurt pas tout de suite.', 3156: 'Un bouclier contre la magie l’attend quand il est bas.', 3053: 'Un bouclier apparaît quand il est bas : garde des dégâts pour la fin.', 6673: 'Un bouclier l’attend quand il est bas : garde des dégâts pour la fin.',
  3116: 'Chacun de ses sorts te ralentit. Difficile de fuir une fois touché.', 3142: 'Il se déplace plus vite pour venir te chercher. Reste près d’un allié.', 3153: 'Plus tu as de PV, plus il te fait mal au début du combat.', 6653: 'Ses sorts brûlent selon tes PV max : empiler les PV ne suffit pas.',
  3071: 'Ton armure fond quand il tape. Évite les combats longs contre lui.', 3036: 'Il est équipé pour percer les gros PV.', 3135: 'Ta résistance magique vaut presque moitié moins contre lui.', 6694: 'Il perce l’armure et te ralentit quand tu es bas.', 3742: 'Il arrive plus vite que prévu : surveille ses déplacements.',
  4645: 'Sous 40 % de tes PV, sa magie fait encore plus mal. Recule plus tôt.', 3089: 'Sa puissance vient de faire un bond. Un sort touché peut suffire.', 3031: 'Ses coups critiques font un bond. Ne reste plus à sa portée sans raison.', 3078: 'Il frappe fort juste après un sort. Échange quand ses sorts sont partis.',
  3041: 'Il gagne de la puissance à chaque élimination, et la perd s’il meurt. Il vaut cher.', 1082: 'Il grandit à chaque élimination. Ne lui donne rien.', 3075: 'Il renvoie des dégâts et coupe tes soins si tu l’attaques.', 3076: 'Il renvoie des dégâts et coupe tes soins si tu l’attaques.',
};
export function effect(id, me) {
  const t = traits(id), mine = G.champs[me.id].dmg, heal = G.champs[me.id].fl.includes('h'), pen = RULES[me.cls]?.[1];
  if (SPEC[id]) return SPEC[id];
  if (t.cut) return heal ? 'Tes soins sont réduits de 40 % quand il te touche. Ne compte plus dessus pour gagner.' : 'Il réduit les soins de 40 %. C’est surtout mauvais pour tes alliés qui soignent.';
  if (t.apen) return me.cls === 'tank' || me.cls === 'combattant' ? 'Il perce l’armure : la tienne protège moins. Les PV gardent leur valeur.' : 'Il s’équipe contre les gros. Vos tanks tiendront moins longtemps.';
  if (t.mpen) return 'Il perce la résistance magique : la tienne protège moins.';
  if ((t.armor || 0) >= 15 && (t.armor || 0) >= (t.mr || 0)) return mine === 'M' ? 'De l’armure : tes dégâts magiques passent quand même.' : `Tes dégâts physiques passent moins bien.${pen && me.cls !== 'tank' && me.cls !== 'soutien' ? ` ${G.items[pen.id].n} répond à ça.` : ' Vise quelqu’un de plus fragile.'}`;
  if ((t.mr || 0) >= 15) return mine === 'P' ? 'De la résistance magique : tes dégâts physiques passent quand même.' : `Tes dégâts magiques passent moins bien.${me.cls === 'mage' ? ` ${G.items[3135].n} répond à ça.` : ' Vise quelqu’un de plus fragile.'}`;
  if (t.leth) return 'Il te tue plus vite si tu es fragile. Un peu d’armure change tout.';
  if (t.crit) return 'Ses attaques font plus mal d’un coup. Évite les échanges longs.';
  if (t.ap) return 'Ses sorts font plus mal. Esquiver compte plus qu’avant.';
  if (t.vamp) return 'Il se soigne en frappant : les combats longs l’arrangent.';
  if (t.as) return 'Il tape plus vite. Les combats longs l’arrangent.';
  if (t.ad) return 'Ses coups font plus mal. Refais tes calculs avant d’échanger.';
  if (t.hp) return 'Il encaisse un peu plus.';
  if (BOOTS.includes(+id)) return 'Il se déplace plus vite.';
  return ITEMFX[id] || 'Un petit bonus, rien qui change ton plan.';
}
const picks = (id, role) => { const v = VS.c[id]?.[role] || Object.values(VS.c[id] || {})[0], m = META.c[id]?.[role] || Object.values(META.c[id] || {})[0], w = {}; v?.it.forEach((d, n) => d.forEach(([i, p]) => { w[i] = Math.max(w[i] || 0, p * (1 - n * .08)); })); m?.core?.[0].forEach(i => { w[i] = Math.max(w[i] || 0, .3); }); m?.late?.forEach(l => { w[l[0][0]] = Math.max(w[l[0][0]] || 0, .12); }); return Object.entries(w).map(([i, p]) => [+i, p]).filter(([i]) => done(i)); };
// Prochain objet probable : ce qu'il a déjà en pièces, croisé avec ce que son champion achète d'habitude
export function guessNext(p) {
  const have = p.items.flatMap(i => Array(i.count || 1).fill(+i.id)), own = have.filter(done), parts = have.filter(i => !done(i) && !SKIP(i) && !BOOTS.includes(i) && INTO().has(i));
  const L = picks(p.id, p.role).filter(([i]) => !own.includes(i)).map(([i, f]) => { const c = 1 - missing(i, parts) / G.items[i].g; return { id: i, f, c, s: f * .6 + c * 1.6 }; }).sort((a, b) => b.s - a.s); if (!L.length || own.length >= 6) return null;
  return { id: L[0].id, pct: Math.round(L[0].c * 100), sure: L[0].c >= .3, alt: L[1] && L[1].s > L[0].s * .75 ? L[1].id : null };
}

/* ---------- partie en cours ---------- */
const sum = a => a.reduce((x, y) => x + y, 0);
export function readGame(d) {
  if (!d?.allPlayers?.length || !d.gameData) return null; const ap = d.activePlayer || {}, keys = [ap.riotId, ap.riotIdGameName, ap.summonerName].filter(Boolean), nm = p => [p.riotId, p.riotIdGameName, p.summonerName].filter(Boolean);
  const P = d.allPlayers.map(p => ({ id: champId(p.rawChampionName) || champId(p.championName), team: p.team, lvl: p.level || 1, pos: roleOfPos(p.position), items: (p.items || []).map(i => ({ id: +i.itemID, count: i.count || 1 })), k: p.scores?.kills || 0, d: p.scores?.deaths || 0, a: p.scores?.assists || 0, cs: p.scores?.creepScore || 0, dead: !!p.isDead, back: p.respawnTimer || 0, smite: /smite/i.test(JSON.stringify(p.summonerSpells || {})), names: nm(p) })).filter(p => p.id);
  const me = P.find(p => p.names.some(n => keys.includes(n))); if (!me) return null; const allies = P.filter(p => p.team === me.team), foes = P.filter(p => p.team !== me.team);
  for (const T of [allies, foes]) { const ids = T.map(p => p.id); if (T.length > 5 || new Set(ids).size !== ids.length) { T.forEach(p => { p.role = p.pos || Object.keys(META.c[p.id] || {})[0] || 'mid'; }); continue; }
    const known = Object.fromEntries(T.filter(p => p.pos).map(p => [p.id, p.pos])), sure = new Set(Object.values(known)).size === Object.keys(known).length, r = guessRoles(ids, sure ? known : {}, sure && Object.keys(known).length === T.length ? [] : T.filter(p => p.smite).map(p => p.id)); T.forEach(p => { p.role = r[p.id]; }); }
  P.forEach(p => { p.gold = worth(p.items); p.cls = META.c[p.id] ? classOf(META.c[p.id][p.role] || Object.values(META.c[p.id])[0]) : 'combattant'; });
  const t = d.gameData.gameTime || 0, ev = d.events?.Events || [], teamOf = n => P.find(p => p.names.includes(n))?.team, drk = { a: [], e: [] }, tow = { a: 0, e: 0 }, bar = { a: 0, e: 0 }; let lastD = 0, lastB = 0, elder = 0, herald = false;
  for (const e of ev) { const s = teamOf(e.KillerName) === me.team ? 'a' : 'e';
    if (e.EventName === 'DragonKill') { if (/elder/i.test(e.DragonType)) elder = e.EventTime; else drk[teamOf(e.KillerName) ? s : 'e'].push(e.DragonType); lastD = e.EventTime; } if (e.EventName === 'BaronKill') { lastB = e.EventTime; bar[s]++; } if (e.EventName === 'HeraldKill') herald = true;
    if (e.EventName === 'TurretKilled') { const blue = /_T1_|TOrder|Order_/i.test(e.TurretKilled || ''); tow[blue === (me.team === 'ORDER') ? 'e' : 'a']++; } }
  const soul = Math.max(drk.a.length, drk.e.length) >= 4, obj = [];
  if (d.gameData.gameMode === 'CLASSIC' || d.gameData.mapNumber === 11) {
    const nd = lastD ? lastD + (soul ? 360 : 300) : 300; obj.push({ k: soul ? 'elder' : 'drake', n: soul ? 'Dragon ancestral' : drk.a.length === 3 ? 'Drake (ton Âme)' : drk.e.length === 3 ? 'Drake (leur Âme)' : 'Drake', in: nd - t, icon: soul ? '@mob/drake_elder' : '@mob/drake_water', big: soul || drk.a.length === 3 || drk.e.length === 3 });
    if (t < 885) obj.push({ k: 'grub', n: 'Larves', in: 480 - t, icon: '@mob/grub', done: ev.filter(e => e.EventName === 'HordeKill').length >= 3 }); else if (t < 1185) obj.push({ k: 'herald', n: 'Héraut', in: 900 - t, icon: '@mob/herald', done: herald }); else obj.push({ k: 'baron', n: 'Baron', in: (lastB ? lastB + 360 : 1200) - t, icon: '@mob/baron', big: true });
  }
  const side = T => ({ k: sum(T.map(p => p.k)), gold: sum(T.map(p => p.gold)), dead: T.filter(p => p.dead).length });
  return { t, mode: d.gameData.gameMode, rift: (d.gameData.mapNumber || 11) === 11, me: { ...me, gold: me.gold, purse: Math.floor(ap.currentGold || 0), lvl: ap.level || me.lvl }, allies, foes, foe: foes.find(p => p.role === me.role) || null, duo: ['adc', 'support'].includes(me.role) ? foes.find(p => p.role === (me.role === 'adc' ? 'support' : 'adc')) || null : null, A: side(allies), E: side(foes), drk, tow, bar, soul, elder, obj: obj.map(o => ({ ...o, up: Math.max(0, -o.in), in: Math.max(0, o.in) })).filter(o => !o.done).sort((a, b) => a.in - b.in) };
}
// Poids d'un ennemi dans la lecture de son équipe : celui qui a l'or compte plus
export const weights = foes => { const m = sum(foes.map(p => p.gold)) / (foes.length || 1) || 1; return Object.fromEntries(foes.map(p => [p.id, m < 600 ? 1 : Math.min(2, Math.max(.5, p.gold / m))])); };
export function threat(g) { const L = g.foes.filter(p => p.role !== 'support' || p.k > 3).map(p => ({ p, s: p.gold / 1000 + p.k * .55 + p.a * .12 - p.d * .35 })).sort((a, b) => b.s - a.s); return g.t < 240 && !L.some(x => x.p.k) ? null : L[0]?.p || null; }
export function softest(g) { const L = g.foes.filter(p => ['mage', 'tir', 'assassin', 'soutien'].includes(p.cls)).map(p => ({ p, s: (p.cls === 'soutien' ? 1 : 2) + p.gold / 4000 - (G.champs[p.id].fl.includes('d') ? 1 : 0) - way(p.items).k.startsWith('tank') * 2 })).sort((a, b) => b.s - a.s); return L[0]?.p || null; }

export function duel(g) {
  const { me, foe } = g; if (!foe) return null; const dg = me.gold - foe.gold, dl = me.lvl - foe.lvl, dc = me.cs - foe.cs, s = dg + dl * 300, early = g.t < 210 && me.k + foe.k + me.d + foe.d === 0, st = early ? 0 : s > 700 ? 1 : s < -700 ? -1 : 0, n = G.champs[foe.id].n;
  const ult = foe.lvl >= 6 && me.lvl < 6 ? `${n} a son ultime, pas toi : pas de duel avant ton niveau 6.` : me.lvl >= 6 && foe.lvl < 6 ? `Tu as ton ultime, pas ${n} : c’est ta fenêtre.` : '';
  return { dg, dl, dc, st, ult, t: st > 0 ? `Tu es devant ${n}` : st < 0 ? `${n} est devant toi` : `Duel équilibré avec ${n}`, d: st > 0 ? 'Tu peux chercher le combat, tant que les autres ennemis sont visibles.' : st < 0 ? 'Évite le un contre un. Prends ce qui est gratuit et combats à plusieurs.' : 'Celui qui touche son sort important en premier gagne l’échange.' };
}

/* ---------- mes achats ---------- */
export function nextBuys(g) {
  const { me } = g, have = me.items.flatMap(i => Array(i.count || 1).fill(i.id)), m = META.c[me.id]?.[me.role] || Object.values(META.c[me.id])[0], own = have.filter(done), out = [], ids = g.foes.map(p => p.id), w = weights(g.foes);
  const cutter = own.concat(have).some(i => traits(i).cut), pen = own.some(i => traits(i).apen || (traits(i).mpen || 0) >= 30);
  const put = (id, why, tag) => { id = +id; if (!G.items[id] || own.includes(id) || have.includes(id) || out.some(o => o.id === id)) return; if (traits(id).cut && cutter && !have.some(i => traits(i).cut && !done(i))) return; if ((traits(id).apen || (traits(id).mpen || 0) >= 30) && pen) return;
    const left = missing(id, have), miss = Math.max(0, left - me.purse), parts = []; const walk = i => { for (const c of G.items[i].f) { if (have.includes(+c) || !G.items[c]) continue; const k = missing(c, have); if (k <= me.purse) parts.push([k, +c]); else walk(c); } }; if (miss) walk(id); parts.sort((a, b) => b[0] - a[0]);
    out.push({ id, why, tag, left, miss, part: parts[0]?.[1] || null, near: left < G.items[id].g * .55 }); };
  const plan = own.length < 6, core = m.core[0].filter(i => done(i)), adv = plan && ids.length ? adviseItems(ids, w).slice(0, 2) : [], nextCore = core.find(i => !own.includes(i)), boots = have.find(i => BOOTS.includes(i) && i !== 1001) || have.find(i => G.items[i]?.f.map(Number).some(x => BOOTS.includes(x)) && x2(i));
  if (!boots && (own.length || me.purse >= 700 || have.includes(1001))) { const b = ids.length ? adviseBoots(ids, w) : null, d = m.boots[0][0], tough = me.cls === 'tank' || me.cls === 'combattant'; const id = b && (tough || b.gap > 2.2 && b.hard >= 4) ? b.best : d; put(id, id === d && !(b && id === b.best) ? 'La paire la plus jouée sur ton champion.' : b.best === 3047 ? 'Leurs dégâts viennent surtout d’attaques physiques.' : 'Beaucoup de contrôles et de magie en face.', 'Bottes'); }
  const urgent = adv[0] && own.length >= 1 && adv[0].p >= 6 ? adv[0] : null; if (urgent) put(urgent.id, urgent.w || urgent.why, 'Contre eux');
  if (nextCore) put(nextCore, own.length ? 'La suite de ton build habituel.' : 'Ton premier gros objet : c’est lui qui te rend utile.', 'Ton build');
  adv.forEach(a => put(a.id, a.w || a.why, 'Contre eux')); if (out.length < 3) m.late.forEach(l => put(l[0][0], 'Souvent pris à ce stade.', 'Au choix'));
  return out.slice(0, 4).sort((a, b) => b.near - a.near).slice(0, 3);   // ce qui est déjà à moitié payé passe devant
}
const x2 = i => /vitesse de déplacement/.test(G.items[i].d.split(/·\s*·/)[0]) && G.items[i].g < 2000;

/* ---------- la direction ---------- */
const PLAN = {
  jungle: { early: { 1: ['Appuie là où ça marche', 'Tu as pris de l’avance sur l’autre jungler.', ['Retourner sur la voie qui gagne déjà', 'Entrer dans sa jungle avec un allié proche']], 0: ['Ta jungle d’abord, une action ensuite', 'Rien n’est joué. Le tempo décidera.', ['Finir tes camps, puis aider la voie la plus avancée', 'Poser une balise vers le prochain objectif']], '-1': ['Farm et contre-gank', 'L’autre jungler est devant toi. Le forcer en duel te coûterait plus.', ['Nettoyer le côté opposé au sien', 'Attendre près de la voie qu’il va aider']] } },
  lane: { early: { 1: ['Étends ton avance', 'Tu gagnes ta voie.', ['Pousser la vague puis entamer la tour', 'Garder la vague près de chez toi et l’empêcher de farmer']], 0: ['Des sbires, pas de risque', 'Le duel est serré : dix sbires valent presque une élimination.', ['Échanger quand son sort important vient de partir', 'Pousser, puis rentrer acheter proprement']], '-1': ['Tiens la voie', 'Ton adversaire est devant. Ton but : ne pas creuser l’écart.', ['Laisser venir la vague vers ta tour', 'Demander de l’aide à ton jungler']] } },
  support: { early: { 1: ['Garde la pression', 'Votre voie va bien.', ['Avancer dans les buissons pour gêner leur farm', 'Aller poser de la vision en rivière']], 0: ['Protège, puis vision', 'La voie est équilibrée.', ['Rester entre leur menace et ton tireur', 'Changer tes balises dès que la vague est poussée']], '-1': ['Limite la casse', 'La voie est difficile.', ['Garder tes sorts pour protéger ton tireur', 'Surveiller la rivière contre un gank']] } },
  mid: { 1: ['Transforme l’avance en carte', 'Ton équipe est devant. Un combat gagné sans tour ni drake ne vaut pas grand-chose.', ['Prendre une tour à plusieurs', 'Poser la vision autour du prochain objectif, avant eux']], 0: ['Le prochain objectif décide', 'Les équipes sont proches.', ['Pousser une vague avant de te regrouper', 'Arriver le premier sur l’objectif avec une balise']], '-1': ['Rends la partie lente', 'Ils sont devant. Un combat à cinq de face les arrange.', ['Farmer les vagues qui viennent vers vous', 'Attraper une cible seule, à plusieurs']] },
  late: { 1: ['Ferme la partie', 'Tu es devant, mais une seule erreur peut tout retourner.', ['Baron ou Ancestral, avec la vision d’abord', 'Attendre une cible seule, puis avancer ensemble']], 0: ['Un combat peut finir la partie', 'Les temps de mort sont longs. Rester groupé compte plus que farmer.', ['Rester avec ton équipe près du prochain objectif', 'Tenir les vagues des côtés sans dépasser la rivière']], '-1': ['Cherche UNE bonne occasion', 'Ils sont devant. Défendre sous les tours vous avantage.', ['Nettoyer les vagues sans sortir seul', 'Punir une cible mal placée, tous ensemble']] },
};
export function lead(g) { const dk = g.drk.a.length - g.drk.e.length, dt = g.tow.a - g.tow.e, v = g.A.gold - g.E.gold + dt * 350 + dk * 250, th = 1200 + g.t * .9; return { v, st: v > th ? 1 : v < -th ? -1 : 0 }; }
export function direction(g) {
  const { me } = g, L = lead(g), D = duel(g), jg = me.role === 'jungle', next = g.obj[0], phase = g.t < 840 ? 'early' : g.t < 1560 ? 'mid' : 'late', f = (t, why, o, tone = L.st) => ({ t, why, o, tone, phase }), aliveA = g.allies.length - g.A.dead, aliveE = g.foes.length - g.E.dead, up = o => o && o.in <= 0;
  if (!g.rift) return f('Reste avec ton équipe', 'Cette carte n’a ni voies ni drakes : seuls les combats comptent.', ['Viser la cible la plus fragile à portée', 'Garder ton contrôle pour leur plus grosse menace'], 0);
  if (g.t < 40) return f('Avant les sbires', 'Regarde ton duel et décide de ton premier retour.', jg ? ['Choisir ton côté de départ selon la voie à aider', 'Demander de l’aide sur ton premier camp'] : ['Couvrir l’entrée de ta jungle', 'Garder ta première balise pour le moment où tu avances'], 0);
  if (me.dead && me.back > 4) return f(`De retour dans ${Math.ceil(me.back)} s`, 'Profites-en pour regarder la carte et choisir ton achat.', next && next.in < me.back + 40 ? [`Te diriger vers : ${lc(next.n)}`, 'Récupérer la vague la plus proche'] : ['Récupérer la vague la plus proche', 'Rejoindre un allié plutôt que marcher seul'], -1);
  const backE = Math.min(...g.foes.filter(p => p.dead).map(p => p.back), 99), diff = aliveE - aliveA, bo = g.obj.find(o => up(o));
  if (diff <= -2 && g.E.dead && g.t > 240) return f(`Ils sont ${g.E.dead} au sol`, `Premier retour dans ${Math.ceil(backE)} s. C’est le moment de prendre quelque chose de concret.`, [bo ? `Prendre : ${lc(bo.n)}` : 'La tour la plus proche', aliveE === 0 ? 'Avancer ensemble vers leur base' : bo ? 'La tour la plus proche' : 'Des camps chez eux, puis repartir'], 1);
  if (diff >= 2 && g.A.dead && g.t > 240) return f('Vous êtes en sous-nombre', `${g.A.dead} alliés au sol. Un combat maintenant est presque perdu d’avance.`, ['Reculer sous une tour et nettoyer la vague', 'Échanger de l’autre côté de la carte'], -1);
  const soon = g.obj.find(o => o.in <= 75 && o.up < 45); if (soon && g.t > 240) { const next = soon, now = up(next), w = now ? ': c’est maintenant' : `dans ${Math.ceil(next.in)} s`, big = next.big;
    const two = g.obj.find(o => o !== next && o.in <= 45), LE = { drake: 'le drake', elder: 'le Dragon ancestral', baron: 'le Baron', herald: 'le Héraut', grub: 'les larves' };
    if (two && (two.big || big || g.t > 840)) { const [x, y] = next.big ? [next, two] : [two, next]; return f(`${LE[x.k][0].toUpperCase() + LE[x.k].slice(1)} ou ${LE[y.k]}`, 'Les deux sont là, ou presque. Vous ne pourrez pas tout prendre.', [`${LE[y.k][0].toUpperCase() + LE[y.k].slice(1)} si vous êtes à égalité`, `${LE[x.k][0].toUpperCase() + LE[x.k].slice(1)} si plusieurs d’entre eux sont au sol`]); }
    return f(`${next.n} ${w}`, L.st < 0 ? big ? 'Ils sont devant, mais celui-là compte vraiment.' : 'Ils sont devant : le contester sans vision est un piège.' : big ? 'C’est l’objectif qui peut décider de la partie.' : 'Celui qui arrive en premier choisit le combat.', L.st < 0 && !big ? ['Prendre une tour ou des camps de l’autre côté', 'Contester seulement si quelqu’un manque chez eux'] : jg ? [now ? 'Regarder qui est visible avant d’y aller' : 'Y être 30 s avant, balise posée', 'Garder ton Châtiment pour la fin'] : ['Pousser ta vague, puis y aller', me.role === 'support' ? 'Poser la vision avec ton jungler' : now ? 'Prendre une tour pendant qu’ils y sont' : 'Rentrer acheter maintenant si tu as l’or']); }
  if (phase === 'early') { const s = D ? D.st : 0, P = PLAN[jg ? 'jungle' : me.role === 'support' ? 'support' : 'lane'].early[s]; return f(...P, s); }
  return f(...PLAN[phase][L.st]);
}

/* ---------- avant la partie ---------- */
const curve = (id, role) => { const l = (VS.c[id]?.[role] || Object.values(VS.c[id] || {})[0])?.len; if (!l?.length) return 0; const at = n => l.find(x => x[0] === n)?.[1]; const a = at(0), b = at(35) ?? at(30); return a && b ? b - a : 0; };
export function tempo(allies, foes) { // allies/foes : [{ id, role }]
  if (allies.length < 4 || foes.length < 4) return null; const a = sum(allies.map(p => curve(p.id, p.role))), e = sum(foes.map(p => curve(p.id, p.role))), d = a - e;
  return d > 4 ? { st: 1, t: 'Le temps joue pour vous', d: 'Votre équipe gagne plus souvent les parties longues. Pas besoin de forcer au début.' } : d < -4 ? { st: -1, t: 'Le temps joue pour eux', d: 'Leur équipe est meilleure en fin de partie. Cherchez vos avantages tôt.' } : { st: 0, t: 'Pas d’équipe favorisée par la durée', d: 'Les objectifs et les erreurs décideront.' };
}
export const versus = (id, role, foe) => VS.c[id]?.[role]?.vs?.[foe] || [...(META.c[id]?.[role]?.good || []), ...(META.c[id]?.[role]?.bad || [])].filter(x => x[0] === foe).map(x => [x[1], x[2]])[0] || null;
export function readSelect(s) {
  if (!s?.myTeam) return null; const mine = s.myTeam.find(p => p.cellId === s.localPlayerCellId); if (!mine) return null;
  const c = p => champId(p.championId || p.championPickIntent || 0), T = L => (L || []).map(p => ({ id: c(p), pos: roleOfPos(p.assignedPosition), smite: p.spell1Id === 11 || p.spell2Id === 11, lock: !!p.championId, me: p === mine })).filter(p => p.id);
  const fix = L => { const u = L.filter((p, i) => L.findIndex(q => q.id === p.id) === i), k = Object.fromEntries(u.filter(p => p.pos).map(p => [p.id, p.pos])), r = guessRoles(u.map(p => p.id), new Set(Object.values(k)).size === Object.keys(k).length ? k : {}); return u.map(p => ({ ...p, role: p.pos || r[p.id] })); };
  const allies = fix(T(s.myTeam)), foes = fix(T(s.theirTeam)), id = c(mine), role = roleOfPos(mine.assignedPosition) || allies.find(p => p.me)?.role || null;
  return { id, role, locked: !!mine.championId, allies, foes, foe: foes.find(p => p.role === role) || null, duo: ['adc', 'support'].includes(role) ? foes.find(p => p.role === (role === 'adc' ? 'support' : 'adc')) || null : null, phase: s.timer?.phase || '' };
}
// Le sort à surveiller chez un adversaire : son contrôle le plus gênant, sinon son ultime
export const danger = id => { const k = G.champs[id].cc.filter(x => x !== 'P')[0] || 'R', s = spellOf(id, k); return { k, key: slot(k), n: s.n, d: s.d, i: `@spell/${s.i.replace('.png', '')}` }; };
export { n0, NOMS, readTeam, de };
