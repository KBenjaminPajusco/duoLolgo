// Débrief d'une partie finie : ce qui l'a fait basculer, tes morts, ton duel, une chose à travailler.
// Source : l'historique du client LoL (partie + chronologie minute par minute). Analyse pure et testable, puis la page.
import { G, ROLES, iconUrl, mmss, de } from './data.js';
import { invoke, DESKTOP } from './env.js';
import { L as LIVE, replay } from './live.js';
import { S } from './store.js';
const RL = ['top', 'jungle', 'mid', 'adc', 'support'], nf = x => Math.round(Math.abs(x)).toLocaleString('fr-FR'), sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + nf(x), pl = (n, s, p = s + 's') => `${n} ${n > 1 ? p : s}`, f1 = x => x.toFixed(1).replace('.', ',');
const byK = () => byK.c || (byK.c = Object.fromEntries(Object.entries(G.champs).map(([i, c]) => [c.k, i]))), nm = id => G.champs[id].n;

/* ---------- lecture ---------- */
// full : /lol-match-history/v1/games/<id> ; tl : /game-timelines/<id> ; puuid : le joueur
export function normalise(full, tl, puuid) {
  const me = full.participantIdentities.find(x => x.player.puuid === puuid)?.participantId, P = full.participants; if (!me || P.length !== 10 || !tl?.frames?.length || P.some(p => !byK()[p.championId])) return null;
  const T = [100, 200].map(t => { const l = P.filter(p => p.teamId === t), j = l.filter(p => p.spell1Id === 11 || p.spell2Id === 11); if (j.length === 1 && l.indexOf(j[0]) !== 1) { const i = l.indexOf(j[0]); [l[1], l[i]] = [l[i], l[1]]; } return l; }); if (T.some(l => l.length !== 5)) return null;
  const p = T.flatMap(l => l.map((x, n) => { const s = x.stats; return { i: x.participantId, t: x.teamId, c: x.championId, id: byK()[x.championId], role: RL[n], win: !!s.win, end: [0, 1, 2, 3, 4, 5, 6].map(k => s['item' + k]).filter(Boolean), k: s.kills, d: s.deaths, a: s.assists, cs: (s.totalMinionsKilled || 0) + (s.neutralMinionsKilled || 0), vis: s.visionScore || 0, gold: s.goldEarned || 0, dmg: s.totalDamageDealtToChampions || 0 }; }));
  return { gid: full.gameId, at: full.gameCreation, me, dur: full.gameDuration, ff: !!P[0].stats.gameEndedInSurrender, p, fr: tl.frames };
}

/* ---------- analyse ---------- */
const FROM = [[2500, 2500, 'chez toi, à la base'], [12300, 12300, 'dans leur base']];
export function place(x, y, team) { // carte 0 à 15 000 ; vue depuis l'équipe du bas à gauche
  if (team === 200) { x = 14850 - x; y = 14850 - y; } const [tx, ty] = team === 200 ? [14850 - x, 14850 - y] : [x, y]; for (const [a, b, n] of FROM) if (Math.hypot(x - a, y - b) < 3400) return { n, far: a > 9000 };
  const far = x + y > 16300; if (Math.abs(x - y) < 1100) return { n: 'au milieu', far }; if (Math.abs(x + y - 14850) < 1450 && Math.min(tx, ty) > 2900) return { n: tx > ty ? 'dans la rivière, côté drake' : 'dans la rivière, côté Baron', far: false };
  if (tx < 2600 || ty > 12500) return { n: 'en haut', far }; if (ty < 2600 || tx > 12500) return { n: 'en bas', far };
  return { n: far ? 'dans leur jungle' : 'dans ta jungle', far };
}
const OBJ = { DRAGON: ['drake', 'mob/drake_water'], HORDE: ['larve', 'mob/grub'], RIFTHERALD: ['Héraut', 'mob/herald'], BARON_NASHOR: ['Baron', 'mob/baron'] };
export function analyse(g) {
  const me = g.p.find(p => p.i === g.me), mine = i => g.p.find(p => p.i === i)?.t === me.t, foe = g.p.find(p => p.t !== me.t && p.role === me.role), min = g.dur / 60, F = g.fr, at = (m, i, k) => F[Math.min(m, F.length - 1)].participantFrames[i]?.[k] || 0;
  const lead = F.map((_, m) => g.p.reduce((s, p) => s + (p.t === me.t ? 1 : -1) * at(m, p.i, 'totalGold'), 0)), ev = F.flatMap(f => f.events).sort((a, b) => a.timestamp - b.timestamp), sec = e => Math.floor(e.timestamp / 1000);
  const kills = ev.filter(e => e.type === 'CHAMPION_KILL' && e.victimId).map(e => ({ s: sec(e), us: !mine(e.victimId), v: e.victimId, k: e.killerId, as: e.assistingParticipantIds || [], pos: e.position }));
  const obj = ev.flatMap(e => { if (e.type === 'ELITE_MONSTER_KILL' && OBJ[e.monsterType] && e.killerId) { const el = /ELDER/.test(e.monsterSubType || ''); return [{ s: sec(e), us: mine(e.killerId), n: el ? 'Ancestral' : OBJ[e.monsterType][0], icon: el ? 'mob/drake_elder' : OBJ[e.monsterType][1], big: el || e.monsterType === 'BARON_NASHOR', elite: true, k: e.killerId, as: e.assistingParticipantIds || [] }]; }
    if (e.type === 'BUILDING_KILL' && e.teamId) return [{ s: sec(e), us: e.teamId !== me.t, n: /INHIB/.test(e.buildingType) ? 'inhibiteur' : 'tour', tower: true }]; return []; });
  const list = l => { const c = {}; for (const o of l) c[o.n] = (c[o.n] || 0) + 1; return Object.entries(c).map(([n, k]) => k > 1 ? `${k} ${/s$/.test(n) ? n : n + 's'}` : { tour: 'une tour', larve: 'une larve', drake: 'un drake', inhibiteur: 'un inhibiteur', Baron: 'le Baron', Héraut: 'le Héraut', Ancestral: 'le Dragon ancestral' }[n]); }, et = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0] || '';
  // moments : les plus gros écarts d'or sur trois minutes, sans chevauchement
  const W = []; for (let m = 1; m + 3 < lead.length; m++) W.push({ m, d: lead[m + 3] - lead[m] }); const mom = []; for (const w of W.sort((a, b) => Math.abs(b.d) - Math.abs(a.d))) if (mom.length < 3 && Math.abs(w.d) >= 1200 && mom.every(x => Math.abs(x.m - w.m) >= 3)) mom.push(w);
  const moments = mom.sort((a, b) => a.m - b.m).map(w => { const inn = e => e.s >= w.m * 60 && e.s < (w.m + 3) * 60, ku = kills.filter(e => inn(e) && e.us).length, ke = kills.filter(e => inn(e) && !e.us).length, us = w.d > 0, got = list(obj.filter(o => inn(o) && o.us === us)), md = kills.filter(e => inn(e) && e.v === g.me).length;
    return { s: w.m * 60, d: w.d, us, t: `${ku + ke ? `${ku} à ${ke} en éliminations` : 'Peu de combats'}${got.length ? `, ${us ? 'vous prenez' : 'ils prennent'} ${et(got)}` : ''}.`, md }; });
  const deaths = kills.filter(e => e.v === g.me).map(e => { const n = new Set([e.k, ...e.as].filter(i => i && !mine(i))).size, near = kills.filter(x => x !== e && Math.abs(x.s - e.s) <= 12), lost = near.filter(x => !x.us).length, trade = near.filter(x => x.us).length, aft = obj.filter(o => !o.us && o.s > e.s && o.s <= e.s + 75), pl0 = place(e.pos?.x ?? 7000, e.pos?.y ?? 7000, me.t);
    return { s: e.s, n, where: pl0.n, far: pl0.far, lost, trade, aft: et(list(aft)), cost: aft.length, solo: !lost && !trade, by: g.p.find(p => p.i === e.k)?.id || null }; });
  const duel = [5, 10, 15, 20, 30].filter(m => m < F.length - 1).concat(F.length - 1).map(m => ({ m, end: m === F.length - 1, g: [at(m, me.i, 'totalGold'), foe ? at(m, foe.i, 'totalGold') : 0], l: [at(m, me.i, 'level'), foe ? at(m, foe.i, 'level') : 0], cs: [0, 1].map(k => { const p = [me, foe][k]; return p ? at(m, p.i, 'minionsKilled') + at(m, p.i, 'jungleMinionsKilled') : 0; }) }));
  const hi = Math.max(...lead), lo = Math.min(...lead), T = hi - lo < 1 ? 0 : 1, story = !T ? '' : me.win ? lo < -3000 ? `Vous avez eu jusqu’à ${nf(lo)} PO de retard, puis tout renversé.` : lo > -1200 ? 'Vous avez tenu la partie du début à la fin.' : 'Partie disputée, puis vous avez pris l’avance pour de bon.' : hi > 3000 ? `Vous aviez jusqu’à ${nf(hi)} PO d’avance avant que ça bascule.` : hi < 1200 ? 'Vous avez couru derrière toute la partie.' : 'Partie disputée, puis ils ont pris l’avance pour de bon.';
  const tk = g.p.filter(p => p.t === me.t).reduce((s, p) => s + p.k, 0), eu = obj.filter(o => o.elite && o.us).length, ee = obj.filter(o => o.elite && !o.us).length, mineO = obj.filter(o => o.elite && o.us && (o.k === g.me || o.as.includes(g.me))).length, cost = deaths.filter(d => d.cost).length, far = deaths.filter(d => d.far).length, solo = deaths.filter(d => d.solo).length, jg = me.role === 'jungle';
  // repères d'entraînement, les mêmes que dans le profil ; r > 1 : atteint
  const M = [
    { k: 'morts', r: (min / 6 + .5) / (me.d + .5), good: `${me.d ? `Seulement ${pl(me.d, 'mort')}` : 'Aucune mort'} en ${Math.round(min)} minutes.`, bad: `${pl(me.d, 'mort')} en ${Math.round(min)} minutes${cost >= 2 ? `, dont ${cost} suivies d’un objectif ou d’une tour pour eux` : solo >= 3 ? `, dont ${solo} loin de tout échange` : ''}.`, t: 'Mourir moins', fix: cost >= 2 ? 'Avant un drake, un Baron ou quand une tour est menacée, reste en vie d’abord : arriver en retard vaut mieux que mourir avant.' : far * 2 > me.d ? 'Tu meurs surtout de leur côté de la carte. N’avance que si tu sais où sont au moins trois d’entre eux.' : 'Avant d’y aller, compte : combien d’ennemis visibles, combien d’alliés à deux secondes de toi ?', unit: 'gank' },
    me.role !== 'support' && { k: 'cs', r: Math.max(.5, me.cs / min / (jg ? 6 : 7)), good: `${f1(me.cs / min)} sbires par minute : ton or est régulier.`, bad: `${f1(me.cs / min)} sbires par minute, pour un repère à ${jg ? 6 : 7}.`, t: jg ? 'Garder ta jungle propre' : 'Prendre plus de sbires', fix: jg ? 'Entre deux actions, demande-toi quels camps sont debout. Un gank raté coûte deux camps.' : 'Après chaque combat, va chercher la vague la plus proche avant de bouger.', unit: 'tempo' },
    { k: 'vision', r: Math.max(.5, me.vis / min / (me.role === 'support' ? 1.5 : jg ? .8 : .6)), good: `Bonne vision : ${f1(me.vis / min)} par minute.`, bad: `${f1(me.vis / min)} de vision par minute, pour un repère à ${me.role === 'support' ? '1,5' : jg ? '0,8' : '0,6'}.`, t: 'Voir venir', fix: 'Une balise de contrôle à presque chaque retour, posée vers le prochain objectif.', unit: 'vision' },
    tk >= 5 && { k: 'kp', r: 100 * (me.k + me.a) / tk / 50, good: `Tu étais dans ${Math.round(100 * (me.k + me.a) / tk)} % des éliminations de ton équipe.`, bad: `Tu étais dans ${Math.round(100 * (me.k + me.a) / tk)} % des éliminations de ton équipe, pour un repère à 50 %.`, t: 'Être là où ça se passe', fix: 'Regarde la carte toutes les cinq secondes, et bouge dès qu’un allié a son sort de contrôle prêt.', unit: 'gank' },
    jg && eu + ee >= 4 && { k: 'obj', r: Math.max(.5, (eu + 1) / (ee + 1)), good: `${pl(eu, 'objectif')} pour vous, ${ee} pour eux, et tu étais sur ${mineO}.`, bad: `${pl(ee, 'objectif')} pour eux, ${eu} pour vous.`, t: 'Arriver avant sur les objectifs', fix: 'Trente secondes avant l’apparition : camps finis, balise posée, et tu préviens ton équipe.', drill: 'time' },
  ].filter(Boolean), bad = M.filter(x => x.r < .95).sort((a, b) => a.r - b.r)[0] || null, good = M.filter(x => x.r >= 1 && x !== bad).sort((a, b) => b.r - a.r)[0] || null;
  return { me, foe, min, lead, obj, kills, moments, deaths, duel, story, good, bad, tk, score: [kills.filter(e => e.us).length, kills.filter(e => !e.us).length] };
}

/* ---------- la courbe ---------- */
const US = '#08a99d', EN = '#e2713a';
function chart(a, dur) {
  const w = 1000, x0 = 62, x1 = 985, y0 = 46, y1 = 236, n = a.lead.length - 1, tm = dur / 60, X = s => x0 + (x1 - x0) * Math.min(1, s / dur), top = Math.max(1500, ...a.lead.map(Math.abs)), st = top > 12000 ? 5000 : top > 5000 ? 2500 : 1000, mx = Math.ceil(top / st) * st, Y = v => (y0 + y1) / 2 - v / mx * (y1 - y0) / 2, z = Y(0), pts = a.lead.map((v, m) => [X(Math.min(m * 60, dur)), Y(v)]), d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''), area = `${d}L${pts.at(-1)[0].toFixed(1)} ${z}L${x0} ${z}Z`;
  const lane = (l, y) => { const xs = []; l.forEach((o, i) => { xs[i] = Math.max(X(o.s), (xs[i - 1] ?? -99) + 13); }); for (let i = l.length - 1, lim = x1; i >= 0; i--, lim -= 13) xs[i] = Math.min(xs[i], lim); return l.map((o, i) => { const x = xs[i]; return o.tower ? `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" transform="rotate(45 ${x} ${y})" fill="${o.us ? US : EN}"/>` : `<image href="${iconUrl(o.icon)}" x="${x - 11}" y="${y - 11}" width="22" height="22"/>`; }).join(''); }, tick = tm > 32 ? 10 : 5;
  return `<div class="tw"><div class="gc"><svg viewBox="0 0 ${w} 300" role="img" aria-label="Écart d’or entre les deux équipes, minute par minute" tabindex="0"><defs><clipPath id="gu"><rect x="0" y="0" width="${w}" height="${z}"/></clipPath><clipPath id="gd"><rect x="0" y="${z}" width="${w}" height="200"/></clipPath></defs>
  ${[mx, 0, -mx].map(v => `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? '#2c3a66' : '#a7b2d0'}"/><text x="${x0 - 8}" y="${Y(v) + 5}" text-anchor="end">${v ? sg(v) : '0'}</text>`).join('')}
  ${[[US, 'gu'], [EN, 'gd']].map(([c, k]) => `<g clip-path="url(#${k})"><path d="${area}" fill="${c}" opacity=".22"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/></g>`).join('')}
  ${lane(a.obj.filter(o => o.us), 24)}${lane(a.obj.filter(o => !o.us), 258)}${a.deaths.map(o => `<path d="M${X(o.s) - 5} ${z - 5}l10 10m0-10l-10 10" stroke="#0b1228" stroke-width="6"/><path d="M${X(o.s) - 5} ${z - 5}l10 10m0-10l-10 10" stroke="#f0e6d2" stroke-width="2.5"/>`).join('')}
  ${Array.from({ length: Math.floor(tm / tick) + 1 }, (_, i) => `<text x="${X(i * tick * 60)}" y="292" text-anchor="middle">${i * tick} min</text>`).join('')}<line class="cur" y1="${y0 - 8}" y2="${y1 + 8}" stroke="#f0e6d2" hidden/></svg><div class="tip" hidden></div></div></div>
  <div class="leg"><span><i style="background:${US}"></i>Au-dessus : vous avez plus d’or</span><span><i style="background:${EN}"></i>En dessous : eux</span><span><svg viewBox="0 0 12 12"><path d="M2 2l8 8m0-8l-8 8" stroke="#f0e6d2" stroke-width="2"/></svg>tes morts</span><span><svg viewBox="0 0 12 12"><path d="M6 1l5 5-5 5-5-5z" fill="#a7b2d0"/></svg>tours, les vôtres en haut, les leurs en bas</span></div>
  <details><summary>Voir les chiffres</summary><table><tr><th>Minute</th><th>Écart d’or</th></tr>${a.lead.map((v, m) => m % 2 && m !== n ? '' : `<tr><td>${m === n ? mmss(dur) : m + ':00'}</td><td>${sg(v)}</td></tr>`).join('')}</table></details>`;
}
function hover(el, a, dur, jump) {
  const svg = el.querySelector('.gc svg'), tip = el.querySelector('.tip'), cur = el.querySelector('.cur'), n = a.lead.length - 1; let m = 0;
  const show = k => { m = Math.max(0, Math.min(n, k)); const s = Math.min(m * 60, dur), x = 62 + 923 * s / dur; cur.removeAttribute('hidden'); cur.setAttribute('x1', x); cur.setAttribute('x2', x); const e = a.obj.filter(o => Math.abs(o.s - s) <= 30).map(o => `${o.us ? 'Vous' : 'Eux'} : ${o.n}`), d = a.deaths.filter(o => Math.abs(o.s - s) <= 30).length; tip.hidden = false; tip.innerHTML = `<b>${sg(a.lead[m])} PO</b><span>${mmss(s)}</span>${[...e, ...(d ? ['Tu meurs'] : [])].map(t => `<span>${t}</span>`).join('')}`; tip.style.left = `${Math.min(84, Math.max(8, x / 10))}%`; };
  svg.onpointermove = e => { const r = svg.getBoundingClientRect(); show(Math.round(((e.clientX - r.left) / r.width * 1000 - 62) / 923 * dur / 60)); }; svg.onpointerleave = svg.onblur = () => { tip.hidden = true; cur.setAttribute('hidden', ''); }; svg.onfocus = () => show(m); svg.onkeydown = e => { if (e.key === 'ArrowRight') show(m + 1); else if (e.key === 'ArrowLeft') show(m - 1); else if (e.key === 'Enter') jump(m * 60); else return; e.preventDefault(); }; svg.onclick = () => jump(Math.min(m * 60, dur));
}

/* ---------- la page ---------- */
const row = (n, x, u) => `<td>${n(x[0])}</td><td class="${x[0] > x[1] ? 'up' : x[0] < x[1] ? 'dn' : ''}">${sg(x[0] - x[1])}</td>`;
export function html(g, a) {
  const { me, foe } = a, face = id => `<img class="fc" src="${iconUrl('champ/' + id)}" alt="${nm(id)}" title="${nm(id)}">`;
  return `<section class="card wide bandeau"><div class="face2">${face(me.id)}<div><p class="over">${new Date(g.at).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })} · ${mmss(g.dur)}${g.ff ? ' · abandon' : ''}</p><h2>${me.win ? 'Victoire' : 'Défaite'} avec ${nm(me.id)}, ${me.k}/${me.d}/${me.a}</h2><p>${a.story} Score final : ${a.score[0]} à ${a.score[1]}.</p></div></div><div class="teams"><span>${g.p.filter(p => p.t === me.t).map(p => face(p.id)).join('')}</span><small>contre</small><span>${g.p.filter(p => p.t !== me.t).map(p => face(p.id)).join('')}</span></div></section>
  <section class="card">${a.good ? `<h3>Ce qui a marché</h3><p>${a.good.good}</p>` : '<h3>Pas de repère atteint</h3><p>Ça arrive. Garde une seule chose pour la prochaine.</p>'}</section>
  <section class="card trav">${a.bad ? `<h3>La chose à travailler : ${a.bad.t.toLowerCase()}</h3><p>${a.bad.bad}</p><p><b>${a.bad.fix}</b></p><div class="row"><button class="btn" id="wk">M’entraîner là-dessus</button></div>` : '<h3>Rien d’urgent à travailler</h3><p>Tous tes repères sont atteints sur cette partie.</p>'}</section>
  <section class="card wide"><h3>L’écart d’or</h3>${chart(a, g.dur)}<div class="row"><button class="cta" id="rv">Revoir la partie</button></div></section>
  <section class="card"><h3>Les moments qui ont compté</h3>${a.moments.map(m => `<button class="mo" data-s="${m.s + 90}"><b class="${m.us ? 'up' : 'dn'}">${sg(m.d)} PO</b><span><b>De ${mmss(m.s)} à ${mmss(m.s + 180)}</b><br>${m.t}${m.md ? ` Tu meurs ${m.md > 1 ? m.md + ' fois' : 'une fois'} pendant ce temps.` : ''}</span></button>`).join('') || '<p>Aucun gros basculement : l’écart s’est fait petit à petit.</p>'}</section>
  <section class="card"><h3>${foe ? `Ton duel contre ${nm(foe.id)}` : 'Ton rythme'}</h3><div class="tw"><table class="du"><tr><th></th><th colspan="2">Or</th><th colspan="2">Niveau</th><th colspan="2">Sbires</th></tr>${a.duel.map(d => `<tr><th>${d.end ? 'Fin' : d.m + ' min'}</th>${row(nf, d.g)}${row(String, d.l)}${row(String, d.cs)}</tr>`).join('')}</table></div><p class="mut">À côté de chaque chiffre : l’écart avec ton adversaire.</p></section>
  <section class="card wide"><h3>${a.deaths.length ? `Tes ${a.deaths.length > 1 ? a.deaths.length + ' morts' : 'mort'}`.replace('Tes mort', 'Ta seule mort') : 'Aucune mort'}</h3><div class="mts">${a.deaths.map(d => `<button class="mo ${d.cost ? 'ch' : ''}" data-s="${Math.max(60, Math.floor(d.s) - 5)}">${d.by ? face(d.by) : ''}<span><b>${mmss(d.s)}, ${d.where}</b><br>${d.n > 1 ? `${d.n} ennemis dessus` : 'Un seul ennemi'}${d.trade ? `, ${pl(d.trade, 'ennemi tombé', 'ennemis tombés')} aussi` : ''}${d.lost ? `, ${pl(d.lost, 'allié perdu', 'alliés perdus')} avec toi` : ''}.${d.aft ? ` <b class="dn">Juste après, ils prennent ${d.aft}.</b>` : ''}</span></button>`).join('') || '<p>Tu as tenu toute la partie. Bravo.</p>'}</div></section>`;
}
const get = p => invoke('lcu', { path: p }), LIST = '/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=19', HM = '/lol-match-history/v1/';
export const history = async () => ((await get(LIST)).games?.games || []).filter(g => g.mapId === 11 && g.gameDuration > 300 && byK()[g.participants[0].championId]).sort((a, b) => b.gameCreation - a.gameCreation);
const cache = {};
export async function debriefView(app, id, act) {
  if (!DESKTOP) { app.innerHTML = '<h1>Débrief</h1><p class="lead">Le débrief lit l’historique du client LoL. Il faut donc l’appli Windows.</p><a class="cta" href="telecharger/">Télécharger l’appli</a>'; return; }
  app.innerHTML = '<h1>Débrief</h1><p class="lead">Lecture de ton historique…</p><div class="games db"></div><div class="rep live deb"></div>'; const lead = app.querySelector('.lead'), box = app.querySelector('.deb'), list = app.querySelector('.db'); let L;
  try { L = await history(); } catch { if (box.isConnected) lead.textContent = 'Ouvre le client League of Legends et connecte-toi : tes parties sont lues directement dessus.'; return; } if (!box.isConnected) return;
  if (!L.length) { lead.textContent = 'Aucune partie de plus de cinq minutes sur la Faille dans ton historique.'; return; }
  const cur = L.find(g => String(g.gameId) === id) || L.find(g => g.gameType !== 'CUSTOM_GAME') || L[0]; lead.textContent = 'Choisis une partie. La plus récente est à gauche.';
  list.innerHTML = L.map(g => { const p = g.participants[0], s = p.stats, c = byK()[p.championId]; return `<a href="#/debrief/${g.gameId}" class="${s.win ? 'w' : 'l'}" ${g === cur ? 'aria-current="true"' : ''} title="${new Date(g.gameCreation).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}"><img src="${iconUrl('champ/' + c)}" alt="${nm(c)}"><span>${s.kills}/${s.deaths}/${s.assists}</span><small>${s.win ? 'Victoire' : 'Défaite'}</small></a>`; }).join('');
  box.innerHTML = '<p class="lead">Analyse de la partie…</p>'; let g;
  try { g = cache[cur.gameId] ||= normalise(...await Promise.all([get(HM + 'games/' + cur.gameId), get(HM + 'game-timelines/' + cur.gameId)]), cur.participantIdentities[0].player.puuid); } catch { g = undefined; } if (!box.isConnected) return;
  if (!g) { box.innerHTML = `<p class="lead">${g === null ? 'Cette partie ne peut pas être analysée : il faut dix joueurs, cinq contre cinq.' : 'LoL ne donne pas le détail de cette partie pour l’instant. Réessaie dans une minute.'}</p>`; return; }
  const a = analyse(g), jump = s => { const bag = logOf(g); replay({ ...g, p: g.p.map(p => ({ ...p, log: bag?.[p.id] })) }, Math.max(60, Math.min(Math.floor(g.dur) - 1, s)), { back: '#/debrief/' + cur.gameId, real: !!bag }); location.hash = '#/live'; };
  box.innerHTML = html(g, a); hover(box, a, g.dur, jump); box.querySelector('#rv').onclick = () => jump(300); box.querySelectorAll('.mo').forEach(b => b.onclick = () => jump(+b.dataset.s));
  const wk = box.querySelector('#wk'); if (wk) wk.onclick = () => a.bad.drill ? act.drill(a.bad.drill) : act.unit(a.bad.unit);
}

/* ---------- achats notés pendant la partie ---------- */
// LoL n'archive que les objets finaux : si l'appli était ouverte dès le début, elle a noté les vrais achats.
const KEY = 'duololgo-achats', read = () => { try { return JSON.parse(localStorage[KEY] || '{}'); } catch { return {}; } }, sign = ids => [...ids].sort().join();
let buf = null;
export function note(g) {
  const P = [...g.allies, ...g.foes]; if (P.length !== 10) return; const k = sign(P.map(p => p.id)); if (!buf || buf.k !== k || g.t < buf.t - 30) buf = { k, t: g.t, t0: g.t, at: Date.now() - g.t * 1000, b: {} }; buf.t = g.t; let ch = false;
  for (const p of P) { const l = buf.b[p.id] ||= [], s = p.items.flatMap(i => Array(i.count || 1).fill(i.id)); if (JSON.stringify(l.at(-1)?.[1]) !== JSON.stringify(s)) { l.push([Math.round(g.t), s]); ch = true; } }
  if (ch) try { const a = read(); a[Math.round(buf.at / 6e4)] = buf; const ks = Object.keys(a).sort((x, y) => y - x); for (const x of ks) if (x !== ks[0] && Math.abs(x - ks[0]) < 3 && a[x].k === k) delete a[x]; for (const x of ks.slice(12)) delete a[x]; localStorage[KEY] = JSON.stringify(a); } catch {}
}
export const logOf = g => Object.values(read()).find(x => x.k === sign(g.p.map(p => p.id)) && x.t0 < 180 && Math.abs(x.at - g.at) < 9e5)?.b || null;
// Après une partie : attend que LoL l'ait archivée, puis rend son numéro
export async function waitEnd(t, tries = 30, pause = 10000) { const from = Date.now() - (t + 1200) * 1000; for (let i = 0; i < tries; i++) { await new Promise(r => setTimeout(r, pause)); if (LIVE.mode !== 'idle') return null; try { const g = (await history())[0]; if (g && g.gameCreation > from) return g.gameId; } catch {} } return null; }
