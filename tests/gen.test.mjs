// Générateurs, contenu et série. node tests/gen.test.mjs
import fs from 'fs'; import { pathToFileURL, fileURLToPath } from 'url'; import path from 'path'; import assert from 'assert';
const A = path.join(path.dirname(fileURLToPath(import.meta.url)), '../app'), imp = f => import(pathToFileURL(path.join(A, 'js', f)));
globalThis.fetch = async u => u.startsWith('data/') ? { ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(A, u))) } : { ok: false };
const LS = {}; globalThis.localStorage = { getItem: k => LS[k] ?? null, setItem: (k, v) => { LS[k] = v; } };
const D = await imp('data.js'), C = await imp('content.js'), g = await imp('gen.js'), st = await imp('store.js'); await D.loadGame();
const need = new Set(); const refs = s => { const m = /^@([\w/]+)/.exec(s); if (m) { const u = D.iconUrl(m[1]); need.add(u); assert(!/undefined/.test(u), s); if (!u.startsWith('http')) assert(fs.existsSync(path.join(A, u)), u); } };
const check = e => { assert(e.t || e.type === 'smite', JSON.stringify(e)); assert(C.SKILLS[e.sk], 'sk ' + e.id); if (e.big) refs(e.big);
  if (e.type === 'mcq') { assert(e.opts.length >= 2, e.id); assert.equal(new Set(e.opts).size, e.opts.length, 'doublon ' + e.id + e.opts); e.opts.forEach(refs); assert(e.why, e.id); assert(!/undefined|NaN/.test(JSON.stringify(e)), JSON.stringify(e)); }
  if (e.type === 'scene') { assert.equal(e.opts.filter(o => o[1] === 2).length, 1, e.id); e.tokens.forEach(t => assert(D.G.champs[t[0]], t[0])); assert.equal(new Set(e.tokens.map(t => t[0])).size, e.tokens.length, 'champion en double ' + e.id); for (const o of e.opts) assert(o[2], 'retour vide'); }
  if (e.type === 'place') for (const t of e.targets) assert(typeof t !== 'string' || D.POI[t], t);
  if (e.type === 'pairs') e.list.flat().forEach(refs); if (e.type === 'order') e.seq.forEach(refs); };
const ids = new Set(); let n = 0; for (const u of C.UNITS) { refs(u.icon); for (const l of u.lessons) { l.theory?.forEach(t => t.i && refs(t.i)); for (const e of l.ex) { if (e.type === 'gen') { assert(g.GENS[e.g], e.g); continue; } assert(!ids.has(e.id), 'id double ' + e.id); ids.add(e.id); check(e); n++; } } }
C.CODEX.forEach(c => c.rows.flat().forEach(refs));
const bad = {}; for (const k in g.GENS) for (let i = 0; i < 1500; i++) try { check(g.make(k)); } catch (e) { bad[k + ': ' + e.message.slice(0, 140)] = (bad[k + ': ' + e.message.slice(0, 140)] || 0) + 1; }
// série
const S = st.S, T = st.day(), ago = n => { const d = new Date(); d.setDate(d.getDate() - n); return st.day(d); };
Object.assign(S, { streak: 5, last: ago(1), freeze: 1 }); st.rollover(); assert.equal(S.streak, 5);
Object.assign(S, { streak: 5, last: ago(2), freeze: 1 }); st.rollover(); assert.equal(S.streak, 5); assert.equal(S.freeze, 0); assert.deepEqual(S.frozen, [ago(1)]);
st.finish({ xp: 50 }); assert.equal(S.streak, 6); assert.equal(S.last, T); st.finish({ xp: 50 }); assert.equal(S.streak, 6);
Object.assign(S, { streak: 5, last: ago(3), freeze: 1 }); st.rollover(); assert.equal(S.streak, 0);
for (let x = 0, p = -1; x < 2e4; x += 50) { const r = st.rank(x); assert(r.i >= p); p = r.i; }
const https = (await import('https')).default, agent = new https.Agent({ keepAlive: true, maxSockets: 24 }), ice = [...need].filter(u => u.startsWith('http'));
const head = u => new Promise(r => https.get(u, { method: 'HEAD', agent }, x => { x.resume(); x.on('end', () => r(x.statusCode)); }).on('error', () => r(0)));
const res = await Promise.all(ice.map(async u => [u, await head(u)]));
console.log(n, 'exercices écrits ·', Object.keys(g.GENS).length, 'générateurs · icônes', ice.length, 'KO', res.filter(r => r[1] !== 200)); console.log('anomalies', bad); process.exit(Object.keys(bad).length ? 1 : 0);
