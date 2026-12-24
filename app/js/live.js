// « En partie » : la page qui suit le client LoL (appli Windows), et ce qu'elle partage avec le panneau en jeu.
import { G, META, ME, ROLES, setMe, iconUrl, mmss, item, slot, spellOf, de } from './data.js';
import { invoke, TAURI, DESKTOP } from './env.js';
import { TOPO, court, topoHtml, topoRole } from './topo.js';
import { adviseItems, adviseBoots, readTeam, CHANNEL } from './gen.js';
import { combosOf, maxOf, SUM } from './kit.js';
import { RUNE } from './data.js';
import * as C from './coach.js';
import { sim, fake } from './sim.js';
const img = (r, c = '') => `<img class="${c}" src="${iconUrl(r)}" alt="">`, face = (id, c = 'fc') => `<img class="${c}" src="${iconUrl('champ/' + id)}" alt="${G.champs[id].n}" title="${G.champs[id].n}">`, nm = id => G.champs[id].n, nf = x => Math.round(x).toLocaleString('fr-FR'), sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + nf(Math.abs(x));
const uniq = L => { const m = new Map(); for (const i of L) if (G.items[i.id]) m.set(i.id, (m.get(i.id) || 0) + (i.count || 1)); return [...m]; };
const bag = L => `<span class="bag">${uniq(L).map(([i, n]) => `<span title="${G.items[i].n}">${img('item/' + i)}${n > 1 ? `<b>${n}</b>` : ''}</span>`).join('') || '<small>rien encore</small>'}</span>`;

/* ---------- état ---------- */
export const L = { s: null, last: null, focus: null, over: null, demo: null, seen: {}, fresh: null };
const subs = new Set(); export const onLive = f => { subs.add(f); return () => subs.delete(f); };
function track(g) { // repère l'objet que l'adversaire vient de finir
  if (!g?.foe) return; const k = g.foe.id, now = new Set(g.foe.items.filter(i => C.done(i.id)).map(i => i.id)), old = L.seen[k]; if (old && g.t >= L.t0) for (const i of now) if (!old.has(i)) L.fresh = { id: k, item: i, at: g.t }; L.seen[k] = now; L.t0 = g.t; if (L.fresh && (g.t - L.fresh.at > 60 || g.t < L.fresh.at)) L.fresh = null;
}
export function feed(s) {
  L.s = s; const live = s?.live && C.readGame(s.live), sel = !live && s?.select && C.readSelect(s.select), was = L.mode;
  if (live) { if (!L.g || live.t < L.g.t - 30) { L.seen = {}; L.fresh = null; L.focus = null; } L.g = live; track(live); if (!L.demo) { L.last = live; L.onGame?.(live); } } else L.g = null; L.sel = sel || null; L.mode = live ? 'game' : sel ? 'select' : 'idle'; if (L.mode !== was) L.topo = null; if (L.mode === 'select' && was !== 'select') { L.over = null; L.duel = null; } subs.forEach(f => f(L.mode !== was));
}
export async function startFeed() { if (!DESKTOP) return; TAURI.event.listen('maj', e => { L.maj = e.payload; const p = document.querySelector('#maj'); if (p) p.textContent = `Mise à jour ${e.payload} en cours, l’appli va redémarrer.`; }); TAURI.event.listen('lol', e => { if (!L.demo) feed(e.payload); }); try { feed(await invoke('state')); } catch {} }

/* ---------- morceaux ---------- */
const dir = d => `<div class="dir t${d.tone}"><p class="over">La direction</p><h2>${d.t}</h2><p>${d.why}</p><ul>${d.o.map(x => `<li>${x}</li>`).join('')}</ul></div>`;
const objs = g => `<div class="objs">${g.obj.map(o => `<span class="${o.in <= 0 ? 'on' : o.in < 75 ? 'soon' : ''}">${img(o.icon.slice(1))}<b>${o.n}</b>${o.in <= 0 ? 'disponible' : mmss(o.in)}</span>`).join('')}</div>`;
export function foeItems(p, me, fresh) { // lecture du sac d'un adversaire
  const own = p.items.filter(i => C.done(i.id) || C.BOOTS.includes(i.id) && i.id !== 1001 || [2420, 3041, 1082, 3076].includes(i.id)), parts = p.items.filter(i => !own.includes(i) && G.items[i.id]?.g >= 300 && !/Balise|Potion/.test(G.items[i.id].n)), nx = C.guessNext(p), w = C.way(p.items);
  return { own: uniq(own).reverse(), parts, nx, w, fresh };
}
function read(p, me, fresh) {
  const r = foeItems(p, me); return `<div class="way"><b>${r.w.n}</b><p>${r.w.d}</p></div>${r.own.map(([i]) => `<div class="line ${fresh === i ? 'fresh' : ''}">${img('item/' + i)}<div><b>${G.items[i].n}</b>${fresh === i ? ' <small class="new">vient d’être acheté</small>' : ''}<p>${C.effect(i, me)}</p></div></div>`).join('') || '<p class="mut">Aucun objet terminé pour l’instant.</p>'}
  ${r.parts.length ? `<div class="line"><div><b>En cours</b>${bag(r.parts)}</div></div>` : ''}${r.nx ? `<div class="line next">${img('item/' + r.nx.id)}<div><b>${r.nx.sure ? 'Il vise sans doute' : 'D’habitude, il achète'} : ${G.items[r.nx.id].n}</b><p>${C.effect(r.nx.id, me)}${r.nx.alt ? ` <small>Autre piste : ${G.items[r.nx.alt].n}.</small>` : ''}</p></div></div>` : ''}`;
}
// L'essentiel sur un adversaire, et la porte vers son topo complet
const tbtn = p => `<div class="row"><button class="btn" data-t="${p.id}/${p.role}">Topo ${de(nm(p.id))}</button></div>`;
const plan = p => { const d = C.danger(p.id); return `<p><b>Son plan, de son point de vue :</b> « ${TOPO[p.id].s} »</p><div class="line">${img(d.i.slice(1))}<div><b>À surveiller : ${d.key}, ${d.n}</b><p>${court(d.d)}</p></div></div><p><b>Ses points faibles :</b></p><ul class="pf">${TOPO[p.id].w.map(x => `<li>${x}</li>`).join('')}</ul>${tbtn(p)}`; };
const topoView = p => `<div class="wide retour"><button class="btn" id="rt">Revenir ${L.mode === 'game' ? 'à la partie' : 'au briefing'}</button></div>${topoHtml(p.id, topoRole(p.id, p.role))}`;
const buys = g => C.nextBuys(g).map(b => `<div class="line">${img('item/' + b.id)}<div><small class="tag">${b.tag}</small><b>${G.items[b.id].n}</b><p>${b.why}</p><p class="cost">${b.miss ? `Il te manque <b>${nf(b.miss)}</b> PO${b.part ? `. Déjà possible : ${G.items[b.part].n}` : ''}` : '<b>Tu peux l’acheter maintenant</b>'}</p></div></div>`).join('') || '<p>Ton build est complet. Pense à l’élixir.</p>';
const stat = (n, a, b, d) => `<tr><td>${a}</td><th>${n}${d ? `<small class="${d > 0 ? 'up' : 'dn'}">${sg(d)}</small>` : ''}</th><td>${b}</td></tr>`;

export function gameHtml(g) {
  const { me } = g, d = C.direction(g), u = C.duel(g), foe = g.foes.find(p => p.id === L.focus) || g.foe || g.foes[0], th = C.threat(g), so = C.softest(g), v = g.foe && C.versus(me.id, me.role, g.foe.id);
  return `<section class="card wide bandeau"><div class="row sb"><span class="over">${mmss(g.t)} · ${nm(me.id)} ${ROLES[me.role].toLowerCase()}</span><span class="score"><b class="al">${g.A.k}</b> à <b class="en">${g.E.k}</b> · tours ${g.tow.a} à ${g.tow.e} · drakes ${g.drk.a.length} à ${g.drk.e.length}</span></div>${dir(d)}${g.rift ? objs(g) : ''}</section>
  ${u ? `<section class="card"><h3>${u.t}</h3><div class="vs">${face(me.id)}<table>${stat('Niveau', me.lvl, g.foe.lvl, u.dl)}${stat('Objets', nf(me.gold), nf(g.foe.gold), u.dg)}${stat('Sbires', me.cs, g.foe.cs, u.dc)}${stat('Score', `${me.k}/${me.d}/${me.a}`, `${g.foe.k}/${g.foe.d}/${g.foe.a}`)}</table>${face(g.foe.id)}</div><p>${u.ult || u.d}</p>${v ? `<p class="mut">En général, ${nm(me.id)} gagne ${String(v[0]).replace('.', ',')} % de ces parties (${nf(v[1])}).</p>` : ''}${g.duo ? `<p class="mut">Avec lui sur la voie : ${nm(g.duo.id)}, ${g.duo.k}/${g.duo.d}/${g.duo.a}.</p>` : ''}${plan(g.foe)}</section>` : ''}
  <section class="card"><h3>Tes prochains achats</h3><p class="purse"><i class="coin"></i><b>${nf(me.purse)}</b> PO en poche</p>${buys(g)}</section>
  ${!foe ? '<section class="card"><h3>Personne en face</h3><p>Le duel et les objets adverses s’affichent dès qu’il y a des ennemis. En partie personnalisée, ajoute des bots.</p></section>' : `<section class="card"><h3>Les objets ${de(nm(foe.id))}</h3>${read(foe, me, L.fresh?.id === foe.id ? L.fresh.item : null)}${foe.id === g.foe?.id ? '' : tbtn(foe)}</section>
  <section class="card"><h3>L’équipe d’en face</h3><div class="foes">${g.foes.map(p => `<button data-f="${p.id}" class="${p.id === foe.id ? 'on' : ''} ${p.dead ? 'ko' : ''}">${face(p.id)}<span><b>${nm(p.id)}</b> <small>${ROLES[p.role]} · niv. ${p.lvl} · ${p.k}/${p.d}/${p.a}</small>${bag(p.items.filter(i => !/Balise|Potion/.test(G.items[i.id]?.n || 'Potion')))}</span></button>`).join('')}</div><p class="mut">Touche un ennemi pour lire ses objets et ouvrir son topo.</p>${th ? `<p><b>Leur plus grosse menace :</b> ${nm(th.id)}. ${th.cls === 'tank' ? 'Dure à tuer : occupe-toi des autres d’abord.' : `Garde ton contrôle pour ${th.id === so?.id ? 'ce joueur : c’est aussi la cible la plus fragile' : 'ce joueur'}.`}</p>` : ''}${so && so.id !== th?.id ? `<p><b>Cible plus fragile :</b> ${nm(so.id)}.</p>` : ''}</section>`}`;
}
function briefHtml(s) {
  const { id, role } = s, m = id && (META.c[id][role] || Object.values(META.c[id])[0]), foes = s.foes.map(p => p.id), foe = s.foes.find(p => p.id === L.over) || s.foe, duo = s.duo && s.duo.id !== foe?.id ? s.duo : null, ch = CHANNEL.includes(id);
  const cuts = foes.filter(c => G.champs[c].cc.length), T = C.tempo(s.allies, s.foes), v = foe && C.versus(id, role, foe.id), it = foes.length > 1 ? adviseItems(foes).slice(0, 3) : [], b = foes.length > 1 ? adviseBoots(foes) : null, rt = foes.length ? readTeam(foes) : null, kb = id && RUNE[m.runes[1][0]];
  const vs = v ? v[0] >= 51.5 ? 'Duel plutôt favorable' : v[0] <= 48.5 ? 'Duel plutôt difficile' : 'Duel équilibré' : 'Duel trop rare pour des chiffres sûrs';
  return `<section class="card wide bandeau"><p class="over">Sélection des champions${s.locked ? '' : ' · en attente de ton choix'}</p>${id ? `<div class="face2">${face(id, 'fc big2')}<div><h2>${nm(id)}, ${ROLES[role].toLowerCase()}</h2><p>${TOPO[id].s}</p></div></div>` : '<h2>Choisis ton champion</h2>'}<div class="line5"><span>En face</span>${s.foes.map(p => `<button data-o="${p.id}" class="${foe?.id === p.id ? 'on' : ''}" title="${nm(p.id)}">${face(p.id)}<small>${ROLES[p.role]}</small></button>`).join('') || '<p class="mut">Personne de révélé pour l’instant.</p>'}</div>${s.foes.length ? '<p class="mut">Les postes adverses sont devinés. Si ton adversaire est quelqu’un d’autre, touche son portrait.</p>' : ''}${T ? `<p><b>${T.t}.</b> ${T.d}</p>` : ''}</section>
  ${id && foe ? `<section class="card"><h3>Contre ${nm(foe.id)}</h3><div class="face2">${face(foe.id)}<div><b>${vs}</b>${v ? `<p>${String(v[0]).replace('.', ',')} % de victoires pour ${nm(id)}, sur ${nf(v[1])} parties.</p>` : ''}</div></div><p id="lane" class="mut"></p>${plan(foe)}${duo ? `<p><b>Et ${nm(duo.id)}, de son point de vue :</b> « ${TOPO[duo.id].s} »</p>` : ''}</section>` : ''}
  ${id ? `<section class="card"><h3>Avant de charger</h3><div class="line">${img('rune/' + kb)}<div><b>${G.runes[kb].n}</b><p>${m.runes[1].slice(1).map(x => G.runes[RUNE[x]].n).join(', ')}. En secondaire : ${m.runes[3].map(x => G.runes[RUNE[x]].n).join(', ')}.</p></div></div><p><b>Sorts :</b> ${m.spells[0].map(x => SUM[x]?.[1]).filter(Boolean).join(' et ')}. <b>À monter :</b> ${(maxOf(id, m) || []).map(slot).join(', puis ') || 'rien, ce champion n’a pas d’ordre'}.</p>${combosOf(id, m, role)[0] ? `<p><b>Ton enchaînement :</b> ${combosOf(id, m, role)[0].map(k => k === 'A' ? 'attaque' : slot(k)).join(' → ')}</p>` : ''}<div class="row">${[...new Set(m.start[0]), ...m.core[0].slice(0, 3)].filter(i => G.items[i]).map(i => `<span class="cell" title="${G.items[i].n}">${img('item/' + i, 'li')}</span>`).join('')}</div></section>` : ''}
  ${id && foes.length > 1 ? `<section class="card"><h3>${ch ? 'Ce qui coupe ton ult' : 'Ce qui te bloque net'}</h3>${cuts.map(c => `<div class="line">${face(c, '')}<div><b>${nm(c)}</b>${G.champs[c].cc.map(k => `<span class="sp">${img((k === 'P' ? 'passive/' : 'spell/') + spellOf(c, k).i.replace('.png', ''))}${slot(k)} · ${spellOf(c, k).n}</span>`).join('')}</div></div>`).join('') || '<p>Personne pour l’instant.</p>'}</section>
  <section class="card"><h3>Contre cette équipe</h3><div class="dmg"><i style="width:${rt.pctP}%"></i></div><p>${rt.pctP} % physique, ${100 - rt.pctP} % magique <small>(estimation)</small></p>${it.map(x => `<div class="line">${img('item/' + x.id)}<div><b>${G.items[x.id].n}</b><p>${x.w || x.p && x.why || ''}</p></div></div>`).join('')}${b ? `<p>Bottes défensives : <b>${G.items[b.best].n}</b>.</p>` : ''}</section>` : ''}`;
}
const CORNER = ['Haut gauche', 'Haut droite', 'Milieu gauche', 'Milieu droite'];
async function idleHtml(el) {
  const s = L.s || {}, on = s.client; let cfg = null, auto = false, ver = ''; if (DESKTOP) try { cfg = await invoke('cfg'); ver = await invoke('version').catch(() => ''); auto = await invoke('auto', { on: null }); } catch {}
  el.innerHTML = `<section class="card wide bandeau"><p class="over">${DESKTOP ? on ? 'Client LoL connecté' : 'Client LoL fermé' : 'Version navigateur'}</p><h2>${DESKTOP ? on ? 'Prêt pour ta prochaine partie' : 'Ouvre League of Legends' : 'Ceci fonctionne avec l’appli Windows'}</h2><p>${DESKTOP ? 'Dès la sélection des champions, cette page affiche ton duel et le briefing. Pendant la partie, elle suit les achats d’en face et la direction à prendre.' : 'Le suivi de partie lit le client LoL du PC. Ici, tu peux regarder l’exemple.'}</p><div class="row">${DESKTOP ? '' : '<a class="btn" href="telecharger/">Télécharger l’appli</a>'}<button class="cta" id="dm">Voir un exemple</button>${DESKTOP ? `<a class="btn" href="#/debrief${L.done ? '/' + L.done : ''}">${L.done ? 'Débrief de ta partie' : 'Débriefer mes parties'}</a>` : ''}</div></section>
  ${cfg ? `<section class="card"><h3>Panneau pendant la partie</h3><label class="sw"><input type="checkbox" id="ov" ${cfg.overlay ? 'checked' : ''}> Afficher par-dessus le jeu</label><p>Touche <b>F9</b> pour le montrer ou le cacher. Les clics passent au travers.</p><div class="row"><select id="cn" aria-label="Position du panneau">${CORNER.map((n, i) => `<option value="${i}" ${i === cfg.corner ? 'selected' : ''}>${n}</option>`).join('')}</select><button class="btn" id="pv">Montrer un aperçu</button></div>${s.fullscreen ? '<p class="warn">LoL est en plein écran exclusif : le panneau restera caché. Dans les réglages vidéo du jeu, choisis « Sans bordure ».</p>' : ''}</section>
  <section class="card"><h3>Démarrage</h3><label class="sw"><input type="checkbox" id="pp" ${cfg.popup ? 'checked' : ''}> M’ouvrir à la sélection des champions</label><label class="sw"><input type="checkbox" id="au" ${auto ? 'checked' : ''}> Lancer duoLOLGo avec Windows</label><p>Fermer la fenêtre la range près de l’horloge. Clic droit sur l’icône pour quitter.</p><p class="mut" id="maj">${L.maj ? `Mise à jour ${L.maj} en cours, l’appli va redémarrer.` : ver ? `Version ${ver}. Les mises à jour s’installent au lancement, jamais pendant une partie.` : ''}</p></section>` : ''}`;
  el.querySelector('#dm').onclick = demoStart; const q = x => el.querySelector(x); if (q('#lst')) q('#lst').onclick = () => { L.g = L.last; L.mode = 'game'; L.replay = true; subs.forEach(f => f(true)); };
  if (cfg) { const save = () => invoke('set_cfg', { c: { overlay: q('#ov').checked, corner: +q('#cn').value, popup: q('#pp').checked } }); for (const x of ['#ov', '#cn', '#pp']) q(x).onchange = save; q('#au').onchange = e => invoke('auto', { on: e.target.checked });
    let t; q('#pv').onclick = async () => { await save(); const d = demoGame(); await invoke('preview', { payload: { live: sim(d, 960, G) } }); clearTimeout(t); t = setTimeout(() => invoke('preview', { payload: null }), 12000); }; }
}

/* ---------- exemple jouable sans lancer de partie ---------- */
const demoGame = () => { let s = 7; return fake(G, META, () => (s = s * 16807 % 2147483647) / 2147483647, { id: ME.id, role: ME.role }); };
export function replay(g, t, o) { if (!L.demo) L.keep = L.s; L.seen = {}; L.demo = { g, t, ...o }; feed({ client: true, live: sim(g, t, G) }); }
function demoStart() { const g = demoGame(); L.keep = L.s; L.demo = { g, t: 960 }; feed({ client: true, live: sim(g, 960, G) }); }
function stop() { const back = L.demo?.back; L.demo = null; L.replay = false; L.seen = {}; feed(L.keep || L.s); if (back) location.hash = back; }

/* ---------- la page ---------- */
export function liveView(app) {
  app.innerHTML = '<div class="demo"></div><div class="rep live"></div>'; const el = app.querySelector('.live'), bar = app.querySelector('.demo'); let sig = '';
  const topos = () => el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { L.topo = b.dataset.t; draw(); });
  const draw = async change => {
    if (!el.isConnected) return off(); if (L.demo || L.replay) { if (!bar.firstChild || change) { bar.innerHTML = `<div class="card"><p><b>${L.demo ? L.demo.back ? 'Ta partie' : 'Exemple' : 'Ta dernière partie'}</b>${L.demo?.back ? L.demo.real ? ', avec les vrais achats. Fais glisser le temps.' : '. Fais glisser le temps. Les objets en cours de route sont reconstitués.' : L.demo ? ', avec une partie inventée. Fais glisser le temps.' : ', à la dernière image lue.'}</p>${L.demo ? `<input type="range" min="60" max="${Math.floor(L.demo.g.dur) - 1}" step="${L.demo.back ? 10 : 30}" value="${L.demo.t}" aria-label="Minute de la partie">` : ''}<button class="btn">Fermer</button></div>`; bar.querySelector('.btn').onclick = stop; const r = bar.querySelector('input'); if (r) r.oninput = () => { L.demo.t = +r.value; L.seen = {}; feed({ client: true, live: sim(L.demo.g, L.demo.t, G) }); }; } } else bar.innerHTML = '';
    el.classList.toggle('topo', !!L.topo); if (L.topo) { const k = 't' + L.topo; if (sig !== k) { sig = k; const [id, role] = L.topo.split('/'); el.innerHTML = topoView({ id, role }); el.querySelector('#rt').onclick = () => { L.topo = null; draw(); }; scrollTo(0, 0); } return; }
    if (L.mode === 'game') { setMe(L.g.me.id, L.g.me.role); const h = gameHtml(L.g); if (h !== sig) { sig = h; const y = scrollY; el.innerHTML = h; scrollTo(0, y); el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { L.focus = b.dataset.f; draw(); }); topos(); } }
    else if (L.mode === 'select') { const s = L.sel; if (s.id) setMe(s.id, s.role || Object.keys(META.c[s.id])[0]); const h = briefHtml({ ...s, role: s.role || ME.role }); if (h !== sig) { sig = h; el.innerHTML = h; el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { L.over = b.dataset.o; draw(); }); topos(); lane(el); } }
    else if (change !== false || !sig || sig !== 'i' + !!L.s?.client) { sig = 'i' + !!L.s?.client; await idleHtml(el); }
  };
  const off = onLive(c => draw(c)); draw(true); return off;
}
// Avantage de voie selon OP.GG, demandé une fois par duel (noms de champions uniquement)
async function lane(el) {
  const s = L.sel, foe = L.over || s?.foe?.id, k = [s?.id, s?.role, foe].join(); if (!DESKTOP || !s?.locked || !foe || !C.VS.names[s.id] || !C.VS.names[foe]) return; L.duel ??= {};
  if (!(k in L.duel)) { L.duel[k] = null; try { L.duel[k] = await invoke('duel', { my: C.VS.names[s.id], opp: C.VS.names[foe], pos: s.role }); } catch {} } const r = L.duel[k], p = el.querySelector('#lane'); if (!r || !p) return; const who = x => x ? C.champId(x) : null, a = who(r.lane), b = who(r.solo);
  p.textContent = a ? `Début de voie : avantage ${de(nm(a))}.${b ? ` En un contre un, plutôt ${nm(b)}.` : ''}` : '';
}
export const stats = async () => { // même lecture que server.js, en passant par l'appli
  const get = p => invoke('lcu', { path: p }); let h; try { h = await get('/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=19'); } catch { return { error: 'client' }; }
  const list = (h.games?.games || []).filter(g => g.mapId === 11 && g.gameDuration > 300), rk = await get('/lol-ranked/v1/current-ranked-stats').catch(() => null), q = rk?.queueMap?.RANKED_SOLO_5x5;
  const games = await Promise.all(list.map(async g => { const p = g.participants[0], s = p.stats, o = { id: g.gameId, t: g.gameCreation, min: g.gameDuration / 60, champ: p.championId, win: !!s.win, queue: g.queueId, k: s.kills, d: s.deaths, a: s.assists, cs: (s.totalMinionsKilled || 0) + (s.neutralMinionsKilled || 0), vision: s.visionScore || 0, pinks: s.visionWardsBoughtInGame || 0, kp: null }; try { const f = await get('/lol-match-history/v1/games/' + g.gameId), T = f.participants.filter(x => x.teamId === p.teamId).reduce((n, x) => n + x.stats.kills, 0); o.kp = T ? 100 * (o.k + o.a) / T : null; } catch {} return o; }));
  return { games, rank: q?.tier && q.tier !== 'NONE' ? `${q.tier[0] + q.tier.slice(1).toLowerCase()} ${q.division} · ${q.leaguePoints} LP` : '' };
};
export { img, face, nm, nf };
