import { loadGame, G, META, ME, ROLES, setMe, rolesOf, de, rich, iconUrl, champ, item, mmss, slot, spellOf } from './data.js';
import { UNITS as NUNU, SKILLS, CODEX, ITEMFX } from './content.js';
import { units } from './roles.js';
import { make, drills, mini, bySkill, CHANNEL, R, readTeam, adviseItems, adviseBoots, cutters } from './gen.js';
import { renderEx, h } from './ex.js';
import * as st from './store.js';
import { sfx } from './sound.js';
import { statsView } from './stats.js';
import { topoHtml, topoRole } from './topo.js';
import { LOCAL, BRIDGE, DESKTOP, installCard } from './env.js';
import { debriefView, note, waitEnd } from './debrief.js';
import { liveView, startFeed, onLive, L as LIVE } from './live.js';
const $ = s => document.querySelector(s), app = $('#app');
let UNITS = NUNU, byId = {}, NODES = [];
function build() {                       // le parcours du champion en cours
  setMe(st.S.me || 'Nunu', st.S.role || 'jungle'); UNITS = units(); byId = {}; for (const u of UNITS) for (const l of u.lessons) for (const e of l.ex) if (e.id) byId[e.id] = e;
  NODES = UNITS.flatMap(u => u.lessons.map((l, i) => ({ u, l, i, id: `${u.id}.${i}` })));
}
const next = () => NODES.find(n => !st.S.done[n.id]);

/* ---------- habillage ---------- */
function top() {
  const S = st.S, r = st.rank(), on = S.last === st.day();
  $('#top').innerHTML = `<a class="stat fire ${on ? 'on' : ''}" href="#/profil" title="Série de jours"><svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/></svg><b>${S.streak}</b></a>
  <a class="stat" href="#/profil" title="Sabliers : protègent ta série"><img src="${iconUrl('item/3157')}" alt="Sabliers"><b>${S.freeze}</b></a>
  <a class="stat gold" href="#/profil" title="Pièces d’or"><i class="coin"></i><b>${S.gold}</b></a>
  <a class="stat rk" href="#/profil" title="${r.n}"><img src="img/rank/${r.k}.png" alt=""><span><b>${r.n}</b><i class="bar"><i style="width:${r.p * 100}%"></i></i></span></a>`;
}
const TABS = [['', 'Parcours', 'M4 20 9 4l6 3 5-3-5 16-6-3z'], ['train', 'Entraînement', 'M12 3v4m0 10v4M3 12h4m10 0h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'], ['brief', 'Briefing', 'M5 4 19 18m0-14L5 18m-1-3 5 5m6 0 5-5'], ['codex', 'Codex', 'M5 4h6l1 2 1-2h6v15h-6l-1 1-1-1H5zM12 6v14'], ['profil', 'Profil', 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 4-7 8-7s7 2 8 7']];
if (DESKTOP) TABS.unshift(['debrief', 'Débrief', 'M4 19V5m0 14h16M7 15l4-5 3 3 5-7']);
if (DESKTOP) TABS.unshift(['live', 'En partie', 'M12 4v3m0 10v3M4 12h3m10 0h3M12 9l3 3-3 3-3-3z']);
function nav(cur) { $('#nav').innerHTML = TABS.map(([k, t, d]) => `<a href="#/${k}" ${k === cur ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24"><path d="${d}"/></svg><span>${t}</span></a>`).join(''); }
const toast = t => { const e = h(`<div class="toast" role="status">${t}</div>`); document.body.append(e); setTimeout(() => e.remove(), 4200); };

/* ---------- parcours ---------- */
const XS = [50, 74, 50, 26];
function home() {
  if (!st.S.me) return pickChamp();
  const n = next(), S = st.S, w = st.weakest()[0], dn = st.due().filter(i => byId[i]).length;
  app.innerHTML = `<section class="hero" style="--img:url('${skinUrl(S.skin)}')"><a class="who" href="#/champ"><img src="${iconUrl('champ/' + ME.id)}" alt=""><span><b>${G.champs[ME.id].n}</b>${ROLES[ME.role]}</span><em>Changer</em></a><div><p class="over">${n ? `Chapitre ${UNITS.indexOf(n.u) + 1} sur ${UNITS.length}` : 'Parcours terminé'}</p><h1>${n ? n.l.t : 'La Faille sans fin'}</h1><p>${n ? n.u.t : `Niveau ${S.rift}. Les séances suivent maintenant tes points faibles.`}</p><button class="cta" id="go">${n ? 'Continuer' : 'Entrer dans la Faille'}</button><a class="btn" href="#/topo">Topo ${de(G.champs[ME.id].n)}</a></div></section>
  <div id="inst"></div><div class="cols"><section class="path"></section><aside><div class="card"><h3>Séance du jour</h3><p>${dn ? `${dn} question${dn > 1 ? 's' : ''} à revoir, puis ` : 'Dix questions sur '}ton point faible : <b>${SKILLS[w][0].toLowerCase() + SKILLS[w].slice(1)}</b>.</p><button class="btn" id="daily">Lancer</button></div>
  <div class="card qs"><h3>Quêtes du jour</h3>${st.quests().map(q => `<div class="quest ${q.v >= q.n ? 'done' : ''}"><span>${q.t}</span><b>${q.v}/${q.n}</b><i class="bar"><i style="width:${q.v / q.n * 100}%"></i></i><small><i class="coin"></i>${q.g}</small></div>`).join('')}</div></aside></div>`;
  installCard($('#inst')); $('#go').onclick = () => n ? play(n) : rift(); $('#daily').onclick = daily;
  const path = $('.path');
  UNITS.forEach((u, ui) => {
    const dc = u.lessons.filter((_, i) => S.done[`${u.id}.${i}`]).length;
    const s = h(`<section class="unit" data-u="${u.id}"><header>${rich(u.icon, 'uic')}<div><p class="over">Chapitre ${ui + 1}</p><h2>${u.t}</h2><p>${u.sub}</p></div><b class="cnt">${dc}/${u.lessons.length}</b></header><div class="nodes"><svg viewBox="0 0 100 ${u.lessons.length * 40}" preserveAspectRatio="none"><path class="tr"/><path class="tr snow"/></svg></div></section>`);
    const P = u.lessons.map((_, i) => [ui % 2 ? 100 - XS[i % 4] : XS[i % 4], i * 40 + 20]);
    const curve = pts => pts.map(([x, y], i) => i ? `C${pts[i - 1][0]} ${pts[i - 1][1] + 20} ${x} ${y - 20} ${x} ${y}` : `M${x} ${y}`).join('');
    s.querySelector('.tr').setAttribute('d', curve(P)); if (dc) s.querySelector('.snow').setAttribute('d', curve(P.slice(0, Math.min(dc + 1, P.length))));
    u.lessons.forEach((l, i) => { const id = `${u.id}.${i}`, d = S.done[id], cur = n?.id === id, open = d || i === 0 || S.done[`${u.id}.${i - 1}`];
      const b = h(`<button class="node ${d ? 'done' : ''} ${cur ? 'cur' : ''} ${open ? '' : 'lock'}" style="left:${P[i][0]}%;top:${(i + .5) / u.lessons.length * 100}%" ${open ? '' : 'aria-disabled="true"'}><span class="gem">${rich(nodeIcon(u, i))}</span><em>${l.t}</em></button>`);
      b.onclick = () => open ? play({ u, l, i, id }) : toast('Termine d’abord la leçon précédente.'); s.querySelector('.nodes').append(b); });
    path.append(s);
  });
  const e = h(`<section class="unit rift"><header>${rich('@mob/baron', 'uic')}<div><p class="over">Sans fin</p><h2>La Faille, niveau ${S.rift}</h2><p>Exercices générés, de plus en plus serrés, choisis selon tes erreurs.</p></div><button class="btn">Entrer</button></header></section>`); e.querySelector('button').onclick = rift; path.append(e);
}
const ICONS = { kit: ['spell/NunuQ', 'spell/NunuW', 'spell/NunuR', 'rune/PhaseRush'], clear: ['mob/blue', 'mob/wolves', 'mob/raptors', 'mob/red'], tempo: ['mob/krugs', 'item/3158', 'mob/grub', 'mob/gromp'], gank: ['spell/NunuW', 'champ/Darius', 'champ/LeeSin', 'champ/Jinx'], obj: ['mob/drake_water', 'mob/drake_fire', 'mob/herald', 'mob/baron'], smite: ['item/1101', 'summ/SummonerSmite', 'mob/drake_elder'], items: ['item/6653', 'item/3047', 'item/3075', 'item/3065'], contres: ['champ/Vi', 'champ/Shyvana', 'champ/Yasuo', 'champ/Leona'], vision: ['champ/Elise', 'item/2055', 'item/3364'], macro: ['champ/Malphite', 'mob/baron', 'item/3026', 'champ/Nunu'] };
const nodeIcon = (u, i) => u.icons ? u.icons[i] : '@' + ICONS[u.id][i];

/* ---------- séances ---------- */
const real = l => l.map(e => e.type === 'gen' ? make(e.g) : e);
const play = n => session({ title: n.l.t, theory: n.l.theory, list: real(n.l.ex), node: n.id });
const bestKey = () => ME.role === 'jungle' ? 'smiteBest' : 'csBest', miniLvl = () => Math.min(9, 1 + (st.S[bestKey()] || 0)), isMini = e => e.type === 'smite' || e.type === 'lasthit';
function daily() {
  const w = st.weakest(), rev = R.some(st.due().filter(i => byId[i]), 4).map(i => byId[i]);
  const g = [w[0], w[0], w[1], w[0], w[2], w[1]].map(k => make(R.pick(bySkill(k)))); session({ title: 'Séance du jour', list: R.shuffle([...rev, ...g, mini(miniLvl())]) });
}
function rift() {
  const n = st.S.rift, w = st.weakest(), k = Math.min(16, 8 + Math.floor(n / 3)), list = [];
  for (let i = 0; i < k; i++) list.push(i % 5 === 4 ? mini(Math.min(9, 2 + Math.floor(n / 2))) : make(R.pick(bySkill(w[Math.min(7, Math.floor(R.f() * R.f() * 8))]))));
  session({ title: `La Faille, niveau ${n}`, list, lives: 3, onEnd: ok => { if (ok) { st.S.rift++; st.save(); } } });
}
function drill(id) { const d = drills().find(x => x.id === id); if (!d) return go('train');
  session({ title: d.t, endless: true, feed: i => id === 'mini' ? mini(Math.min(9, 1 + i)) : make(R.pick(d.g)), list: [] }); }

let leave;
function session({ title, theory = [], list, node, lives, endless, feed, onEnd }) {
  document.body.classList.add('playing'); sfx('start');
  const total = list.length, Q = [...list]; let i = 0, good = 0, good0 = 0, combo = 0, best = 0, xp = 0, seen = 0, dead = false; let hearts = lives, t = 0;
  const v = h(`<section class="play" aria-label="${title}"><header><button class="x" aria-label="Quitter">✕</button><div class="roll" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i><b></b></div><span class="combo"></span></header><main></main><footer hidden></footer></section>`);
  document.body.append(v); const main = v.querySelector('main'), foot = v.querySelector('footer'), roll = v.querySelector('.roll');
  const prog = () => { const p = endless ? (seen % 10) / 10 : Math.min(1, (good + good0) / total); roll.style.setProperty('--p', p); roll.setAttribute('aria-valuenow', Math.round(p * 100)); v.querySelector('.combo').innerHTML = (lives ? '♥'.repeat(Math.max(0, hearts)) + ' ' : '') + (combo > 1 ? `×${combo}` : ''); };
  const quit = () => { removeEventListener('keydown', key); v.remove(); document.body.classList.remove('playing'); leave = null; route(); };
  leave = quit;
  const close = () => { if (!seen || confirmed) return endless && seen ? finish() : quit(); confirmed = true; if (endless) return finish(); foot.hidden = false; foot.className = 'ko'; foot.innerHTML = `<div><b>Quitter la séance ?</b><p>Cette leçon ne sera pas comptée.</p></div><div class="row"><button class="btn" id="stay">Rester</button><button class="cta" id="out">Quitter</button></div>`; foot.querySelector('#out').onclick = quit; foot.querySelector('#stay').onclick = () => { confirmed = false; back(); }; };
  let confirmed = false, back = () => {}; v.querySelector('.x').onclick = close;
  const key = e => { if (e.key === 'Escape') return close(); if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') { v.querySelector('footer:not([hidden]) .cta, main .cta:not([disabled])')?.click(); } if (/^[1-6]$/.test(e.key)) main.querySelectorAll('.opts .opt:not([hidden])')[e.key - 1]?.click(); };
  addEventListener('keydown', key);
  const step = () => {
    prog(); foot.hidden = true; main.scrollTop = 0;
    if (t < theory.length) { const c = theory[t++]; main.className = 'lesson'; main.innerHTML = `<article class="theo">${c.i ? rich(c.i, 'thic') : ''}<p class="over">${title} · ${t}/${theory.length}</p><h2>${c.h}</h2><p>${c.b}</p></article><button class="cta check">${t < theory.length ? 'Suivant' : 'Aux exercices'}</button>`; main.querySelector('.cta').onclick = step; return; }
    if (dead) return finish(); let ex = endless ? feed(i) : Q[i]; if (!ex) return finish(); i++;
    renderEx(ex, main, (ok, o) => {
      seen++; combo = ok ? combo + 1 : 0; best = Math.max(best, combo); if (ok) { good++; xp += 10 + Math.min(5, combo - 1); } else { if (o.partial) xp += 3; if (lives && --hearts <= 0) dead = true; }
      if (isMini(ex) && ok && ex.lvl > (st.S[bestKey()] || 0)) st.S[bestKey()] = ex.lvl;
      if (endless && isMini(ex) && !ok) i = Math.max(0, i - 2);
      st.answer(ex, ok, combo); sfx(ok ? 'ok' : 'bad'); prog();
      if (!ok && !endless && !lives) { const n = (ex.tries || 0) + 1; if (n < 3) Q.push({ ...(isMini(ex) ? { ...ex, lvl: Math.max(1, ex.lvl - 1) } : ex.g ? make(ex.g) : ex), tries: n }); else good0++; }
      const show = back = () => { foot.hidden = false; foot.className = ok ? 'ok' : o.partial ? 'mid' : 'ko'; foot.innerHTML = `<div><b>${ok ? R.pick(['Bien joué', 'Exact', 'C’est ça', 'Propre']) : o.partial ? 'Pas mal, mais il y a mieux' : 'Pas cette fois'}</b><p>${o.why || ex.why || ''} ${o.extra || ''}</p></div><button class="cta">${dead ? 'Voir le résultat' : 'Continuer'}</button>`; const c = foot.querySelector('.cta'); c.onclick = step; if (matchMedia('(hover:hover)').matches) c.focus({ preventScroll: true }); };
      show();
    });
  };
  const finish = () => {
    foot.hidden = true; if (!seen) return quit(); const fail = dead; if (!fail && node) xp += 20; const r = st.finish({ xp, node: fail ? null : node }); onEnd?.(!fail); seen = seen || 1; roll.style.setProperty('--p', 1); sfx(r.rankUp ? 'rank' : 'end'); const k = st.rank(), S = st.S;
    main.className = 'end'; main.innerHTML = `${r.rankUp ? `<img class="emb" src="img/rank/${k.k}.png" alt=""><h1>${k.n}</h1><p>Nouvelle division.</p>` : `<div class="snowball"></div><h1>${fail ? 'La Faille gagne cette manche' : 'Séance terminée'}</h1>`}
      <div class="tri"><div><b>+${xp}</b>XP</div><div><b>${Math.round(good / seen * 100)} %</b>réussite</div><div><b>×${best}</b>meilleure série</div></div>
      <p class="gain"><i class="coin"></i> +${r.gold} or${r.paid.length ? ` · quête${r.paid.length > 1 ? 's' : ''} : ${r.paid.map(q => q.t.toLowerCase()).join(', ')}` : ''}</p>${r.streakUp ? `<p class="sk">Série : <b>${S.streak} jour${S.streak > 1 ? 's' : ''}</b></p>` : ''}<button class="cta check">Continuer</button>`;
    main.querySelector('.cta').onclick = quit; v.querySelector('.x').onclick = quit; removeEventListener('keydown', key); addEventListener('keydown', function f(e) { if (e.key === 'Enter' || e.key === 'Escape') { removeEventListener('keydown', f); if (v.isConnected) quit(); } });
  };
  step();
}

/* ---------- entraînement ---------- */
function train() {
  app.innerHTML = `<h1>Entraînement</h1><p class="lead">Sans fin. Tu arrêtes quand tu veux, tout compte.</p><div class="grid">${drills().map(d => `<a class="drill" href="#/drill/${d.id}">${rich(d.icon, 'dic')}<div><h3>${d.t}</h3><p>${d.d}</p>${meter(d.sk)}</div></a>`).join('')}</div>`;
}
const meter = k => `<i class="bar" title="${SKILLS[k]}"><i style="width:${st.S.skill[k].n ? st.S.skill[k].m * 100 : 0}%"></i></i>`;

/* ---------- briefing ---------- */
let foes = [], auto = '';   // auto : dernière équipe lue dans le client LoL
async function brief() {
  app.innerHTML = `<h1>Briefing</h1><p class="lead" id="src">${DESKTOP ? 'L’équipe d’en face se remplit toute seule dès qu’elle est connue. Tu peux aussi l’entrer à la main.' : 'Entre l’équipe d’en face pendant le chargement.'}</p><div class="pick"><div class="slots5"></div><div class="row"><input id="cs" type="search" placeholder="Cherche un champion" autocomplete="off" aria-label="Cherche un champion"><button class="btn" id="live">Lire ma partie</button><button class="btn" id="clr">Vider</button></div><div class="sug"></div></div><div id="rep"></div>`;
  const inp = $('#cs'), sug = $('.sug'), nrm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  const draw = () => {
    $('.slots5').innerHTML = [0, 1, 2, 3, 4].map(i => foes[i] ? `<button data-i="${i}" title="Retirer"><img src="${iconUrl('champ/' + foes[i])}" alt="${G.champs[foes[i]].n}"></button>` : '<span></span>').join('');
    document.querySelectorAll('.slots5 button').forEach(b => b.onclick = () => { foes.splice(b.dataset.i, 1); draw(); }); report();
  };
  const find = () => { const s = nrm(inp.value); sug.innerHTML = s ? Object.keys(G.champs).filter(c => c !== ME.id && !foes.includes(c) && (nrm(G.champs[c].n).includes(s) || nrm(c).includes(s))).sort((a, b) => nrm(G.champs[a].n).indexOf(s) - nrm(G.champs[b].n).indexOf(s)).slice(0, 8).map(c => `<button data-c="${c}"><img src="${iconUrl('champ/' + c)}" alt="">${G.champs[c].n}</button>`).join('') : ''; sug.querySelectorAll('button').forEach(b => b.onclick = () => add(b.dataset.c)); };
  const add = c => { if (foes.length < 5) foes.push(c); inp.value = ''; find(); draw(); inp.focus(); };
  inp.oninput = find; inp.onkeydown = e => { if (e.key === 'Enter') sug.querySelector('button')?.click(); };
  if (!LOCAL && matchMedia('(pointer:coarse)').matches) $('#live').remove(); else $('#live').onclick = DESKTOP ? () => { auto = ''; sync() || toast('Aucun ennemi connu pour l’instant. Ils apparaissent à la sélection s’ils sont révélés, sinon au début de la partie.'); } : live;
  $('#clr').onclick = () => { foes = []; draw(); };
  async function live() { try { const r = await (await fetch(BRIDGE + 'api/live')).json(); if (!r.enemies?.length) throw 0; foes = r.enemies.map(x => Object.keys(G.champs).find(c => G.champs[c].k === x || c === x || G.champs[c].n === x)).filter(Boolean).slice(0, 5); draw(); } catch { toast('Aucune partie trouvée. Il faut LoL et la version locale de duoLOLGo ouverts sur ce PC, avec les champions d’en face révélés.'); } }
  const report = () => {
    const el = $('#rep'); if (!foes.length) { el.innerHTML = ''; return; } const s = readTeam(foes), it = adviseItems(foes), b = adviseBoots(foes), cut = s.cut.filter(c => c !== ME.id), ch = CHANNEL.includes(ME.id), dft = ME.m.boots[0][0], own = ME.cls === 'tank' || ME.cls === 'combattant', foe1 = foes.map(f => [...ME.m.good, ...ME.m.bad].find(x => x[0] === f)).filter(Boolean);
    el.innerHTML = `<div class="rep"><section class="card"><h3>${ch ? 'Ce qui coupe ton ult' : 'Ce qui te bloque net'}</h3>${cut.length ? cut.map(c => `<div class="line"><img src="${iconUrl('champ/' + c)}" alt=""><div><b>${G.champs[c].n}</b>${G.champs[c].cc.map(k => `<span class="sp"><img src="${iconUrl((k === 'P' ? 'passive/' : 'spell/') + spellOf(c, k).i.replace('.png', ''))}" alt="">${slot(k)} · ${spellOf(c, k).n}</span>`).join('')}</div></div>`).join('') : `<p>Personne. ${ch ? 'Canalise en paix.' : 'Joue libéré.'}</p>`}</section>
    <section class="card"><h3>Dégâts</h3><div class="dmg"><i style="width:${s.pctP}%"></i></div><p>${s.pctP} % physique, ${100 - s.pctP} % magique <small>(estimation)</small></p><h3>Bottes</h3><div class="line">${rich(item(own || b.gap > 2.2 && s.cut.length >= 4 ? b.best : dft), 'li')}</div>${own ? '' : `<p>${G.items[b.best].n} si tu meurs trop vite.</p>`}<h3>Objets situationnels</h3>${it.length ? it.map(x => `<div class="line"><img src="${iconUrl('item/' + x.id)}" alt=""><div><b>${G.items[x.id].n}</b><p>${x.w}</p></div></div>`).join('') : `<p>Rien de spécial : ${ME.m.core[0].slice(0, 3).map(i => G.items[i].n).join(', ')}.</p>`}</section>
    <section class="card"><h3>À savoir</h3><p>${s.heal.length ? `<b>Se soignent :</b> ${s.heal.map(c => G.champs[c].n).join(', ')}.` : 'Peu de soins : pas besoin d’Hémorragie.'}</p>${foe1.map(x => `<p><b>Contre ${G.champs[x[0]].n} :</b> ${x[1]} % de victoires pour ${G.champs[ME.id].n} (${x[2].toLocaleString('fr-FR')} parties).</p>`).join('')}<p>${s.mobile.length ? `<b>${ME.yeti ? 'Difficiles à toucher en boule' : 'Très mobiles'} :</b> ${s.mobile.map(c => G.champs[c].n).join(', ')}. Attends leur ruée.` : ''}</p><p>${foes.filter(c => !s.mobile.includes(c)).length ? `<b>Bonnes cibles :</b> ${foes.filter(c => !s.mobile.includes(c)).map(c => G.champs[c].n).join(', ')}, sans vraie ruée.` : ''}</p><h3>Leurs topos</h3><div class="sug">${foes.map(f => `<a href="#/topo/${f}"><img src="${iconUrl('champ/' + f)}" alt="">${G.champs[f].n}</a>`).join('')}</div><button class="btn" id="quiz">M’interroger sur cette équipe</button></section></div>`;
    $('#quiz').onclick = () => quizTeam([...foes]);
  };
  // Appli Windows : suit la sélection puis la partie. Une correction à la main tient jusqu'au prochain changement en face.
  const sync = () => {
    const s = LIVE.demo || LIVE.replay ? null : LIVE.g ? { id: LIVE.g.me.id, role: LIVE.g.me.role, foes: LIVE.g.foes } : LIVE.sel; if (!s) return false;
    const l = s.foes.map(p => p.id).filter((c, i, a) => a.indexOf(c) === i).slice(0, 5), k = [s.id, s.role, ...l].join(), same = k === auto, mine = s.id && META.c[s.id] && (ME.id !== s.id || s.role && ME.role !== s.role);
    if (mine) setMe(s.id, META.c[s.id][s.role] ? s.role : rolesOf(s.id)[0]); if (!same) { auto = k; foes = l; } if (!same || mine) draw();
    const t = `${s.id ? `${G.champs[ME.id].n}, ${ROLES[ME.role].toLowerCase()}. ` : ''}${l.length ? `${l.length === 5 ? 'Équipe d’en face lue' : `${l.length} sur 5 en face`} dans ${LIVE.g ? 'ta partie' : 'la sélection'}.` : 'En attente des champions d’en face.'}`; if ($('#src').textContent !== t) $('#src').textContent = t; return l.length > 0;
  };
  draw(); if (DESKTOP) { const here = $('.slots5'), off = onLive(() => here.isConnected ? sync() : off()); sync(); }
}
function quizTeam(t) {
  const L = [], names = 'AZER';
  for (const id of t) { const c = G.champs[id]; const i = R.n(0, 3); L.push({ type: 'mcq', g: 'spellname', id: 'team', sk: 'contres', big: `@champ/${id}`, t: `${c.n} : quel sort fait ça ?`, quote: c.s[i].d.split(c.s[i].n).join('Ce sort'), opts: [i, ...[0, 1, 2, 3].filter(x => x !== i)].map(x => `@spell/${c.s[x].i.replace('.png', '')} ${names[x]} : ${c.s[x].n}`), why: `${c.s[i].n}, ${c.s[i].cd} s de récupération.` }); }
  const yes = cutters(t), no = t.filter(c => !G.champs[c].cc.length && !G.champs[c].fl.includes('?')); if (yes.length && no.length) L.push({ type: 'multi', g: 'ultcut', id: 'team', sk: 'contres', t: `Qui peut ${CHANNEL.includes(ME.id) ? 'couper ton ' + spellOf(ME.id, 'R').n : 'te bloquer net'} dans cette équipe ?`, good: yes.map(champ), bad: no.map(champ), why: yes.map(x => `${G.champs[x].n} : ${G.champs[x].cc.map(slot).join(', ')}`).join('. ') + '.' });
  session({ title: 'Équipe d’en face', list: R.shuffle(L) });
}

/* ---------- topo ---------- */
function topo(id, r) {
  if (!META.c[id]) id = ME.id; const role = topoRole(id, r), rs = rolesOf(id), mine = id === ME.id && role === ME.role, nrm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
  app.innerHTML = `<div class="pick"><div class="row"><input id="tq" type="search" placeholder="Voir un autre champion" autocomplete="off" aria-label="Voir un autre champion">${mine ? '' : `<a class="btn" href="#/topo">Revenir à ${G.champs[ME.id].n}</a>`}</div><div class="sug" id="ts"></div>${rs.length > 1 ? `<div class="tabs" role="group" aria-label="Poste">${rs.map(x => `<button data-r="${x}" aria-pressed="${x === role}">${ROLES[x]}</button>`).join('')}</div>` : ''}</div>
  <div class="rep topo">${topoHtml(id, role)}</div><div class="row fin"><button class="cta" id="tl">${mine ? 'Au parcours' : `Apprendre ${G.champs[id].n}`}</button></div><p class="src">Points forts, faiblesses et résumé : écrits pour cette appli. Sorts : Riot ${G.v}. Builds, runes, combos et duels : OP.GG, relevé du ${META.date.split('-').reverse().join('/')}. Les pourcentages sont des taux de victoire.</p>`;
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => go(`topo/${id}/${b.dataset.r}`));
  $('#tl').onclick = () => { if (!mine) { st.choose(id, role); build(); } go(''); };
  const q = $('#tq'); q.oninput = () => { const s = nrm(q.value); $('#ts').innerHTML = s ? Object.keys(G.champs).filter(c => META.c[c] && (nrm(G.champs[c].n).includes(s) || nrm(c).includes(s))).sort((a, b) => nrm(G.champs[a].n).indexOf(s) - nrm(G.champs[b].n).indexOf(s)).slice(0, 6).map(c => `<a href="#/topo/${c}"><img src="${iconUrl('champ/' + c)}" alt="">${G.champs[c].n}</a>`).join('') : ''; };
  q.onkeydown = e => { if (e.key === 'Enter') { const a = document.querySelector('#ts a'); if (a) location.hash = a.hash; } };
}

/* ---------- codex ---------- */
function codex() {
  app.innerHTML = `<h1>Codex</h1><div class="codex">${CODEX.filter((c, i) => i !== 2 || ME.yeti).map(c => `<section class="card"><h3>${c.t}</h3><table>${c.head ? `<tr>${c.head.map(x => `<th>${x}</th>`).join('')}</tr>` : ''}${c.rows.map(r => `<tr>${r.map(x => `<td><div class="cell">${rich(x, 'ti')}</div></td>`).join('')}</tr>`).join('')}</table></section>`).join('')}
  <section class="card wide"><h3>Objets utiles</h3><div class="its">${Object.keys(ITEMFX).filter(i => G.items[i]).map(i => `<div class="line"><img src="${iconUrl('item/' + i)}" alt=""><div><b>${G.items[i].n}</b> <small>${G.items[i].g} PO</small><p>${ITEMFX[i]}</p></div></div>`).join('')}</div></section>
  <section class="card wide"><h3>Relire une leçon</h3><div class="its">${NODES.filter(n => n.l.theory).map(n => `<details><summary>${n.u.t} · ${n.l.t}</summary>${n.l.theory.map(t => `<h4>${t.h}</h4><p>${t.b}</p>`).join('')}</details>`).join('')}</div></section></div>
  <p class="src">Données Riot ${G.v}. Chronos et effets : wiki officiel LoL et notes de patch 26.1. Builds, runes et duels : <a href="https://op.gg" rel="noopener">OP.GG</a>, parties classées, relevé du ${META.date.split('-').reverse().join('/')}. Les repères de clear, la part physique/magique et les conseils d’objets sont des règles simples écrites pour cette appli.</p><p class="src">duoLOLGo n’est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participant officiellement à la production ou à la gestion de League of Legends. League of Legends et Riot Games sont des marques de Riot Games, Inc.</p>`;
}

/* ---------- profil ---------- */
const skinUrl = (n, id = ME.id) => n || id !== 'Nunu' ? `https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${id}_${n}.jpg` : 'img/nunu.jpg';
const skinKey = n => ME.id === 'Nunu' || !n ? n : `${ME.id}_${n}`;   // les décors de Nunu gardent leur ancien numéro

/* ---------- choix du champion ---------- */
let pickRole = '', pickId = '';
function pickChamp() {
  const S = st.S, nrm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), ids = Object.keys(G.champs).filter(c => META.c[c]).sort((a, b) => G.champs[a].n.localeCompare(G.champs[b].n, 'fr'));
  app.innerHTML = `<h1>${S.me ? 'Changer de champion' : 'Quel champion veux-tu apprendre ?'}</h1><p class="lead">${S.me ? 'Ta progression reste enregistrée pour chacun. Série, XP et or sont communs.' : 'Tu pourras en changer quand tu veux, sans rien perdre.'}</p>
  ${S.recent.length > 1 ? `<div class="recent">${S.recent.map(([c, r]) => `<button data-c="${c}" data-r="${r}"><img src="${iconUrl('champ/' + c)}" alt=""><span><b>${G.champs[c].n}</b>${ROLES[r]}</span></button>`).join('')}</div>` : ''}
  <div class="pick"><input id="pq" type="search" placeholder="Cherche un champion" autocomplete="off" aria-label="Cherche un champion"><div class="tabs" role="group" aria-label="Rôle">${[['', 'Tous'], ...Object.entries(ROLES)].map(([k, n]) => `<button data-r="${k}" aria-pressed="${k === pickRole}">${n}</button>`).join('')}</div></div><div class="champs"></div><div class="sheet" hidden></div>`;
  const go2 = (c, r) => { st.choose(c, r); build(); pickId = ''; if (location.hash === '#/' || !location.hash) route(); else go(''); };
  const sheet = $('.sheet'), draw = () => { const s = nrm($('#pq').value), L = ids.filter(c => (!pickRole || META.c[c][pickRole]) && (!s || nrm(G.champs[c].n).includes(s) || nrm(c).includes(s)));
    $('.champs').innerHTML = L.map(c => `<button data-c="${c}" class="${c === ME.id && S.me ? 'on' : ''}"><img loading="lazy" src="${iconUrl('champ/' + c)}" alt=""><span>${G.champs[c].n}</span></button>`).join('') || '<p>Aucun champion ne correspond.</p>'; document.querySelectorAll('.champs button').forEach(b => b.onclick = () => ask(b.dataset.c)); };
  const ask = c => { const rs = rolesOf(c); if (pickRole && META.c[c][pickRole]) return go2(c, pickRole); if (rs.length === 1) return go2(c, rs[0]);
    sheet.hidden = false; sheet.innerHTML = `<div><h3>${G.champs[c].n}, à quel poste ?</h3><div class="row">${rs.map(r => `<button class="btn" data-r="${r}">${ROLES[r]} <small>${Math.round(META.c[c][r].rr * 100)} %</small></button>`).join('')}</div><button class="x" aria-label="Fermer">✕</button></div>`;
    sheet.querySelectorAll('.btn').forEach(b => b.onclick = () => go2(c, b.dataset.r)); sheet.querySelector('.x').onclick = () => { sheet.hidden = true; }; sheet.querySelector('.btn').focus(); };
  $('#pq').oninput = draw; $('#pq').onkeydown = e => { if (e.key === 'Enter') document.querySelector('.champs button')?.click(); };
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { pickRole = b.dataset.r; document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === b)); sheet.hidden = true; draw(); });
  document.querySelectorAll('.recent button').forEach(b => b.onclick = () => go2(b.dataset.c, b.dataset.r)); draw();
}
function profil() {
  const SK = ME.id === 'Nunu' ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 16, 26, 35, 44] : G.champs[ME.id].skins.slice(0, 13), has = n => !n || S.skins.includes(skinKey(n));
  const S = st.S, r = st.rank(), today = new Date(), cal = [];
  for (let i = 34; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); const k = st.day(d); cal.push(`<i class="${S.days[k] ? 'on' : S.frozen.includes(k) ? 'fz' : ''} ${i ? '' : 'now'}" title="${k}${S.days[k] ? ` : ${S.days[k]} XP` : ''}"></i>`); }
  app.innerHTML = `<section class="prof"><img class="emb" src="img/rank/${r.k}.png" alt=""><div><h1>${r.n}</h1><p>${S.xp} XP · encore ${Math.max(0, r.b - S.xp)} pour la division suivante</p><i class="bar big"><i style="width:${r.p * 100}%"></i></i></div></section>
  <div id="stats"></div>
  <div class="rep"><section class="card"><h3>Série : ${S.streak} jour${S.streak > 1 ? 's' : ''} <small>record ${S.best}</small></h3><div class="cal">${cal.join('')}</div><div class="line"><img src="${iconUrl('item/3157')}" alt=""><div><b>Sablier : ${S.freeze}/2</b><p>Gèle ta série si tu rates un jour. Un offert tous les 7 jours.</p></div><button class="btn" id="fz" ${S.freeze >= 2 || S.gold < 200 ? 'disabled' : ''}><i class="coin"></i>200</button></div></section>
  <section class="card"><h3>Tes compétences</h3>${Object.entries(SKILLS).map(([k, n]) => `<div class="skl"><span>${n}</span>${meter(k)}<b>${S.skill[k].n ? Math.round(S.skill[k].m * 100) : '–'}</b></div>`).join('')}</section>
  <section class="card"><h3>Rappel quotidien</h3><p id="nst">Une notification si ta série est en danger.</p><div class="row"><select id="hr" aria-label="Heure du rappel">${[...Array(16)].map((_, i) => `<option value="${i + 8}" ${i + 8 === S.hour ? 'selected' : ''}>${i + 8} h</option>`).join('')}</select><button class="btn" id="nt">Activer</button><button class="btn" id="tst" hidden>Tester</button></div><label class="sw"><input type="checkbox" id="snd" ${S.sound ? 'checked' : ''}> Sons</label></section>
  <section class="card"><h3>Sauvegarde</h3><p>Pour passer ta progression d’un appareil à l’autre.</p><div class="row"><button class="btn" id="exp">Exporter</button><button class="btn" id="imp">Importer</button><input type="file" id="fi" accept=".json" hidden></div></section>
  <section class="card wide"><h3>Décors ${de(G.champs[ME.id].n)}</h3><div class="skins">${SK.map(n => `<button data-n="${n}" class="${S.skin === n ? 'sel' : ''} ${has(n) ? '' : 'no'}" aria-label="Décor ${n}"><img loading="lazy" src="${skinUrl(n)}" alt=""><span>${has(n) ? (S.skin === n ? 'Équipé' : 'Équiper') : '<i class="coin"></i>300'}</span></button>`).join('')}</div></section></div>`;
  $('#fz').onclick = () => { S.gold -= 200; S.freeze++; st.save(); top(); profil(); };
  $('#snd').onchange = e => { S.sound = e.target.checked; st.save(); }; $('#hr').onchange = e => { S.hour = +e.target.value; st.save(); };
  document.querySelectorAll('.skins button').forEach(b => b.onclick = () => { const n = +b.dataset.n; if (!has(n)) { if (S.gold < 300) return toast('Il te faut 300 pièces d’or.'); S.gold -= 300; S.skins.push(skinKey(n)); } S.skin = n; st.save(); top(); profil(); });
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `duololgo-${st.day()}.json`; a.click(); };
  $('#imp').onclick = () => $('#fi').click(); $('#fi').onchange = async e => { try { const o = JSON.parse(await e.target.files[0].text()); if (o.v !== 1) throw 0; Object.assign(S, o); if (!o.me) Object.assign(S, { me: 'Nunu', role: 'jungle' }); st.save(); build(); top(); profil(); toast('Progression importée.'); } catch { toast('Ce fichier n’est pas une sauvegarde de l’appli.'); } };
  push(); statsView($('#stats'), act);
}
const act = { drill: id => go('drill/' + id), unit: id => { const c = { tempo: ['tempo', 'lane', 'sup'], gank: ['gank', 'trade', 'duo'], vision: ['vision', 'visl'] }[id], L = NODES.filter(n => c.includes(n.u.id)); play(L.find(n => !st.S.done[n.id]) || L[0]); } };
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function push() {
  if (!LOCAL) return calendar();
  const b = $('#nt'), m = $('#nst'), t = $('#tst'); const no = x => { m.textContent = x; b.disabled = true; };
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return no(isSecureContext ? 'Sur iPhone, ajoute d’abord l’appli à l’écran d’accueil.' : 'Les notifications demandent une adresse en https (ou localhost).');
  let k; try { k = await (await fetch('api/push/key')).json(); } catch { return no('Serveur de rappels introuvable.'); }
  const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription(); const ui = () => { b.textContent = sub ? 'Désactiver' : 'Activer'; t.hidden = !sub; }; ui();
  const send = (u, x) => fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x) });
  b.onclick = async () => { try { if (sub) { await send('api/push/unsub', { endpoint: sub.endpoint }); await sub.unsubscribe(); sub = null; } else { if (await Notification.requestPermission() !== 'granted') return toast('Notifications refusées. Tu peux les autoriser dans les réglages du navigateur.'); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(k.key) }); await send('api/push/sub', sub); st.save(); } ui(); } catch (e) { toast('Activation impossible : ' + e.message); } };
  t.onclick = async () => { const r = await send('api/push/test', { endpoint: sub.endpoint }); toast(r.ok ? 'Envoyée.' : 'Échec de l’envoi.'); };
}

// Site statique : pas de serveur pour pousser une notification, donc rappel quotidien dans le calendrier du téléphone.
function calendar() {
  $('#nst').textContent = `Ajoute un rappel quotidien dans ${DESKTOP ? 'ton calendrier' : 'le calendrier de ton téléphone'}, à l’heure choisie.`; const b = $('#nt'); b.textContent = 'Ajouter';
  b.onclick = () => { const h = String(st.S.hour).padStart(2, '0'), d = st.day().replace(/-/g, ''), u = location.origin + location.pathname;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//duoLOLGo//FR', 'BEGIN:VEVENT', 'UID:rappel-quotidien@duololgo', `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${h}0000`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:duoLOLGo : ta séance du jour', `DESCRIPTION:Cinq minutes pour garder ta série. ${u}`, `URL:${u}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:duoLOLGo', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'rappel-duololgo.ics'; a.click(); };
}

/* ---------- navigation ---------- */
const go = p => { location.hash = '#/' + p; };
function route() {
  if (leave) return leave(); const [a, b, c] = location.hash.slice(2).split('/'); top(); nav(a === 'drill' ? 'train' : a === 'champ' || a === 'topo' ? '' : a || '');
  if (a !== 'live' && st.S.me && (ME.id !== st.S.me || ME.role !== st.S.role)) setMe(st.S.me, st.S.role);   // la page « En partie » change de champion le temps d'une partie
  if (!st.S.me && a && a !== 'live') { history.replaceState(null, '', '#/'); nav(''); return pickChamp(); } scrollTo(0, 0);
  if (a === 'drill') { history.replaceState(null, '', '#/train'); train(); return drill(b); }
  ({ live: () => liveView(app), debrief: () => debriefView(app, b, act), train, brief, codex, profil, topo: () => topo(b, c), champ: pickChamp }[a] || home)();
}
(async () => {
  try { await Promise.all([loadGame(), st.load()]); } catch { app.innerHTML = '<p class="lead">Les données n’ont pas pu être chargées. Recharge la page.</p>'; return; }
  build(); addEventListener('hashchange', route); route(); document.addEventListener('visibilitychange', () => { if (!document.hidden && !document.body.classList.contains('playing')) { st.rollover(); top(); } });
  if (st.saver) toast(`Sablier utilisé : ta série de ${st.S.streak} jour${st.S.streak > 1 ? 's' : ''} est sauvée.`);
  if (DESKTOP) document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="https://"]'); if (a) { e.preventDefault(); location.href = a.href; } });   // l'appli Windows renvoie le lien au navigateur
  if (DESKTOP) { let busy = false; onLive(c => { const on = LIVE.mode !== 'idle' && !LIVE.demo && !LIVE.replay; if (on && !busy && !leave && !/^#\/(live|brief)/.test(location.hash)) go('live'); if (on) LIVE.done = null; if (busy && !on && inGame) { const t = inGame; inGame = 0; waitEnd(t).then(id => { if (!id) return; LIVE.done = id; if (!leave && !LIVE.demo && /^#\/(live|brief)/.test(location.hash)) go('debrief/' + id); else toast('Le débrief de ta partie est prêt.'); }); } busy = on; }); let inGame = 0; LIVE.onGame = g => { inGame = g.t; note(g); }; startFeed(); }
  if (!DESKTOP && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js');
})();
