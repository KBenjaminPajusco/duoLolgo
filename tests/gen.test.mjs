// Générateurs, contenu et série. node tests/gen.test.mjs [part/total] (sans argument : tout)
const [PART, OF] = (process.argv[2] || '0/1').split('/').map(Number);
import fs from 'fs'; import { pathToFileURL, fileURLToPath } from 'url'; import path from 'path'; import assert from 'assert';
const A = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app'), imp = f => import(pathToFileURL(path.join(A, 'js', f)));
globalThis.fetch = async u => u.startsWith('data/') ? { ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(A, u))) } : { ok: false };
const LS = {}; globalThis.localStorage = { getItem: k => LS[k] ?? null, setItem: (k, v) => { LS[k] = v; } };
const D = await imp('data.js'), C = await imp('content.js'), g = await imp('gen.js'), RL = await imp('roles.js'), TP = await imp('topo.js'), st = await imp('store.js'); await D.loadGame();
const need = new Set(); const refs = s => { assert(typeof s === 'string', 'réf ' + s); const m = /^@([\w/]+)/.exec(s); if (m) { const u = D.iconUrl(m[1]); need.add(u); assert(!/undefined/.test(u), s); if (!u.startsWith('http')) assert(fs.existsSync(path.join(A, u)), u); } };
const check = e => { assert(e.t || e.type === 'smite' || e.type === 'lasthit', JSON.stringify(e)); assert(C.SKILLS[e.sk], 'sk ' + e.id); if (e.big) refs(e.big);
  if (e.type === 'mcq') { assert(e.opts.length >= 2, e.id); assert.equal(new Set(e.opts).size, e.opts.length, 'doublon ' + e.id + e.opts); e.opts.forEach(refs); assert(e.why, e.id); assert(!/undefined|NaN/.test(JSON.stringify(e)), JSON.stringify(e)); }
  if (e.type === 'scene') { assert.equal(e.opts.filter(o => o[1] === 2).length, 1, e.id); e.tokens.forEach(t => assert(D.G.champs[t[0]], t[0])); assert.equal(new Set(e.tokens.map(t => t[0])).size, e.tokens.length, 'champion en double ' + e.id); for (const o of e.opts) assert(o[2], 'retour vide'); }
  if (e.type === 'place') for (const t of e.targets) assert(typeof t !== 'string' || D.POI[t], t);
  if (e.type === 'pairs') { e.list.flat().forEach(refs); for (const i of [0, 1]) assert.equal(new Set(e.list.map(x => x[i])).size, e.list.length, 'paires ambiguës ' + e.id); } if (e.type === 'order') { e.seq.forEach(refs); assert.equal(new Set(e.seq).size, e.seq.length, 'ordre ambigu ' + e.id); }
  if (e.type === 'multi') { const a = [...e.good, ...e.bad]; assert(e.good.length && e.bad.length, 'multi vide ' + e.id); assert.equal(new Set(a).size, a.length, 'multi double ' + e.id); a.forEach(refs); } assert(!/undefined|NaN|\[object/.test(JSON.stringify(e)), 'texte ' + JSON.stringify(e).slice(0, 200)); };
const ids = new Set(); let n = 0; for (const u of C.UNITS) { refs(u.icon); for (const l of u.lessons) { l.theory?.forEach(t => t.i && refs(t.i)); for (const e of l.ex) { if (e.type === 'gen') { assert(g.GENS[e.g], e.g); continue; } assert(!ids.has(e.id), 'id double ' + e.id); ids.add(e.id); check(e); n++; } } }
C.CODEX.forEach(c => c.rows.flat().forEach(refs));
const bad = {}; for (const k of Object.keys(g.GENS).filter(k => !/lane$/.test(k))) for (let i = 0; i < 1500; i++) try { check(g.make(k)); } catch (e) { bad[k + ': ' + e.message.slice(0, 140)] = (bad[k + ': ' + e.message.slice(0, 140)] || 0) + 1; }
// Tous les champions, à tous leurs postes : parcours complet, puis chaque générateur utilisé.
let combos = 0, lessons = 0; const cls = {}, miss = Object.keys(D.G.champs).filter(c => !D.META.c[c]); assert.equal(miss.length, 0, 'sans données : ' + miss);
for (const c of Object.keys(D.META.c).filter((_, i) => i % OF === PART)) for (const role in D.META.c[c]) { D.setMe(c, role); combos++; { const h = TP.topoHtml(c, role); assert(TP.TOPO[c] && TP.TOPO[c].f.length === 2 && TP.TOPO[c].w.length === 2, 'topo ' + c); assert(!/undefined|NaN|\[object|%i:/.test(h), 'topo ' + c + ' ' + /.{40}(undefined|NaN|\[object|%i:).{20}/.exec(h)?.[0]); for (const x of h.matchAll(/src="([^"]+)"/g)) need.add(x[1]); } (cls[D.ME.cls] ??= new Set()).add(c); const tag = c + ' ' + role + ' : ';
  try { const U = RL.units(), seen = new Set(), gs = new Set(); assert.equal(new Set(U.map(u => u.id)).size, U.length, 'chapitres'); assert(U.length >= 8);
    for (const u of U) { refs(u.icon); assert(u.icons || C.UNITS.some(x => x.id === u.id), 'chapitre sans icônes ' + u.id); if (u.icons) { assert(u.icons.length >= u.lessons.length, 'icônes ' + u.id); u.icons.forEach(refs); } for (const l of u.lessons) { lessons++; assert(l.t && l.ex.length >= 2, 'leçon courte ' + u.id + ' ' + l.t); l.theory?.forEach(t => { assert(t.h && t.b && !/undefined|NaN|\[object/.test(t.h + t.b), 'théorie ' + t.h + t.b); t.i && refs(t.i); });
      for (const e of l.ex) { assert(e, 'exercice vide ' + u.id); if (e.type === 'gen') { assert(g.GENS[e.g], e.g); gs.add(e.g); continue; } assert(!seen.has(e.id), 'id double ' + e.id); seen.add(e.id); check(e); } } }
    if (!D.ME.yeti) assert(!/Nunu|Willump|yéti|Voracité|Zéro absolu|[Bb]oule de neige/.test(JSON.stringify(U.filter(u => !/^contres|^kit/.test(u.id)))) || c === 'Nunu', 'texte de Nunu : ' + (/.{60}(Nunu|Willump|yéti|Voracité|Zéro absolu|[Bb]oule de neige).{30}/.exec(JSON.stringify(U))?.[0]));
    for (const k in C.SKILLS) g.bySkill(k).forEach(x => gs.add(x)); for (const d of g.drills()) { refs(d.icon); d.g?.forEach(x => gs.add(x)); }
    for (const k of gs) for (let i = 0; i < 25; i++) check(g.make(k));
  } catch (e) { bad[tag + e.message.slice(0, 220)] = 1; } }
D.setMe('Nunu', 'jungle'); RL.units(); console.log(combos, 'parcours,', lessons, 'leçons ·', Object.entries(cls).map(([k, s]) => k + ' ' + s.size).join(', '));
// changement de champion et reprise d'une ancienne sauvegarde
LS['duololgo-v1'] = JSON.stringify({ v: 1, xp: 300, done: { 'kit.0': 2 }, skin: 4, skins: [0, 4], skill: { nunu: { n: 9, m: .9 }, clear: { n: 5, m: .8 } } }); await st.load(); assert.equal(st.S.me, 'Nunu'); assert.equal(st.S.role, 'jungle');
st.choose('Jinx', 'adc'); assert.equal(st.S.skill.nunu.n, 0); assert.equal(st.S.skill.clear.n, 0); assert.equal(st.S.skin, 0); st.S.skill.clear.n = 3; st.choose('Nunu', 'jungle'); assert.equal(st.S.skill.nunu.m, .9); assert.equal(st.S.skill.clear.n, 5); assert.equal(st.S.skin, 4); assert.equal(st.S.done['kit.0'], 2); st.choose('Jinx', 'adc'); assert.equal(st.S.skill.clear.n, 3); assert.equal(st.S.xp, 300);
// série
const S = st.S; S.xp = 0; const T = st.day(), ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return st.day(d); };
Object.assign(S, { streak: 5, last: ago(1), freeze: 1 }); st.rollover(); assert.equal(S.streak, 5);
Object.assign(S, { streak: 5, last: ago(2), freeze: 1 }); st.rollover(); assert.equal(S.streak, 5); assert.equal(S.freeze, 0); assert.deepEqual(S.frozen, [ago(1)]);
st.finish({ xp: 50 }); assert.equal(S.streak, 6); assert.equal(S.last, T); st.finish({ xp: 50 }); assert.equal(S.streak, 6);
Object.assign(S, { streak: 5, last: ago(3), freeze: 1 }); st.rollover(); assert.equal(S.streak, 0);
for (let x = 0, p = -1; x < 2e4; x += 50) { const r = st.rank(x); assert(r.i >= p); p = r.i; }
const https = (await import('https')).default, agent = new https.Agent({ keepAlive: true, maxSockets: 24 }), ice = [...need].filter(u => u.startsWith('http'));
const head = u => new Promise(r => https.get(u, { method: 'HEAD', agent }, x => { x.resume(); x.on('end', () => r(x.statusCode)); }).on('error', () => r(0)));
const res = await Promise.all(ice.map(async u => [u, await head(u)]));
console.log(n, 'exercices écrits ·', Object.keys(g.GENS).length, 'générateurs · icônes', ice.length, 'KO', res.filter(r => r[1] !== 200)); console.log('anomalies', bad); process.exit(Object.keys(bad).length ? 1 : 0);
