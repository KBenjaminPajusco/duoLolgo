// duoLOLGo : fichiers statiques + progression + rappels push + lecture du client LoL local.
// PORT=8845 HOST=127.0.0.1 par défaut (la progression n'est pas protégée : ne pas exposer tel quel).
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const PORT = +process.env.PORT || 8845, HOST = process.env.HOST || '127.0.0.1', APP = path.join(__dirname, 'app'), DATA = process.env.DUO_DATA || path.join(__dirname, 'data');
const LOL = process.env.LOL_DIR || 'C:/Riot Games/League of Legends', LIVE = +process.env.LIVE_PORT || 2999;
fs.mkdirSync(DATA, { recursive: true });
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); } catch { return d; } };
const wr = (f, o) => { const p = path.join(DATA, f); fs.writeFileSync(p + '.tmp', JSON.stringify(o)); fs.renameSync(p + '.tmp', p); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ogg': 'audio/ogg' };

let push = null, pub; try { push = require('web-push'); let k = rd('vapid.json'); if (!k) { k = push.generateVAPIDKeys(); wr('vapid.json', k); } push.setVapidDetails(process.env.VAPID_SUBJECT || 'https://duololgo.invalid', k.publicKey, k.privateKey); pub = k.publicKey; } catch (e) { console.warn('push indisponible :', e.message); }
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
async function notify(sub, t, b) { try { await push.sendNotification(sub, JSON.stringify({ t, b }), { TTL: 3600 * 4 }); return true; } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) wr('subs.json', rd('subs.json', []).filter(s => s.endpoint !== sub.endpoint)); else console.warn('push', e.statusCode || e.message); return false; } }
function reminder(s, now = new Date()) { // null = rien à envoyer
  if (!s || s.last === day(now) || now.getHours() !== (s.hour ?? 19)) return null;
  return s.streak ? [`Ta série de ${s.streak} jour${s.streak > 1 ? 's' : ''} s’arrête ce soir`, 'Une séance de cinq minutes suffit.'] : ['Willump a faim', 'Une séance de cinq minutes avant ta prochaine partie ?'];
}
setInterval(async () => { const m = reminder(rd('state.json')); if (!m || !push || rd('sent.json') === day()) return; const subs = rd('subs.json', []); if (!subs.length) return; wr('sent.json', day()); for (const s of subs) await notify(s, ...m); }, 60e3).unref();

// Client LoL : API locale (certificat auto-signé de Riot, uniquement sur 127.0.0.1)
const local = (port, p, auth, proto = 'https') => new Promise((ok, no) => { const r = (proto === 'http' ? http : https).get({ host: '127.0.0.1', port, path: p, rejectUnauthorized: false, timeout: 4000, headers: auth ? { authorization: 'Basic ' + Buffer.from('riot:' + auth).toString('base64') } : {} }, x => { let b = ''; x.setEncoding('utf8'); x.on('data', d => b += d); x.on('end', () => { try { x.statusCode < 300 ? ok(JSON.parse(b)) : no(Error(x.statusCode)); } catch (e) { no(e); } }); }); r.on('error', no); r.on('timeout', () => r.destroy(Error('timeout'))); });
const lcu = () => { const [, , port, pw, proto] = fs.readFileSync(path.join(LOL, 'lockfile'), 'utf8').split(':'); return p => local(+port, p, pw, (proto || 'https').trim()); };
async function stats() {
  let get; try { get = lcu(); } catch { return { error: 'client' }; }
  const h = await get('/lol-match-history/v1/products/lol/current-summoner/matches?begIndex=0&endIndex=19'); const list = (h.games?.games || []).filter(g => g.mapId === 11 && g.gameDuration > 300);
  const rk = await get('/lol-ranked/v1/current-ranked-stats').catch(() => null), q = rk?.queueMap?.RANKED_SOLO_5x5;
  const games = await Promise.all(list.map(async g => { const p = g.participants[0], s = p.stats, o = { id: g.gameId, t: g.gameCreation, min: g.gameDuration / 60, champ: p.championId, win: !!s.win, queue: g.queueId, k: s.kills, d: s.deaths, a: s.assists, cs: (s.totalMinionsKilled || 0) + (s.neutralMinionsKilled || 0), vision: s.visionScore || 0, pinks: s.visionWardsBoughtInGame || 0, kp: null };
    try { const f = await get('/lol-match-history/v1/games/' + g.gameId); const T = f.participants.filter(x => x.teamId === p.teamId).reduce((n, x) => n + x.stats.kills, 0); o.kp = T ? 100 * (o.k + o.a) / T : null; } catch {} return o; }));
  return { games, rank: q?.tier && q.tier !== 'NONE' ? `${q.tier[0] + q.tier.slice(1).toLowerCase()} ${q.division} · ${q.leaguePoints} LP` : '' };
}
async function live() {
  try { const get = lcu(), s = await get('/lol-champ-select/v1/session'); const e = (s.theirTeam || []).map(x => x.championId || x.championPickIntent).filter(Boolean); if (e.length) return { enemies: e }; } catch {}
  try { const d = await local(LIVE, '/liveclientdata/allgamedata', null, process.env.LIVE_PROTO); const me = d.activePlayer.riotId || d.activePlayer.summonerName, mine = d.allPlayers.find(p => (p.riotId || p.summonerName) === me)?.team; return { enemies: d.allPlayers.filter(p => p.team !== mine).map(p => (p.rawChampionName || '').split('_').pop() || p.championName) }; } catch {}
  return { enemies: [] };
}
const body = q => new Promise((ok, no) => { let b = ''; q.on('data', d => { b += d; if (b.length > 2e6) q.destroy(); }); q.on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { no(e); } }); });
const send = (r, o, c = 200) => { r.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };
const SITE = 'https://benjamin.pajusco.fr'; // le site publié peut lire stats et partie en cours, rien d'autre
async function api(q, r, p) {
  if (q.headers.origin === SITE && (p === 'stats' || p === 'live')) { r.setHeader('access-control-allow-origin', SITE); r.setHeader('vary', 'origin'); if (q.method === 'OPTIONS') { r.writeHead(204, { 'access-control-allow-methods': 'GET', 'access-control-allow-private-network': 'true' }); return r.end(); } }
  if (q.method !== 'GET' && q.headers.origin && new URL(q.headers.origin).host !== q.headers.host) return send(r, { error: 'origin' }, 403);
  if (p === 'state') { if (q.method === 'PUT') { const n = await body(q); if (n.v !== 1) return send(r, { error: 'format' }, 400); const o = rd('state.json'); if (!o || n.at >= o.at) wr('state.json', n); return send(r, { ok: 1 }); } return send(r, rd('state.json', {})); }
  if (p === 'stats') return send(r, await stats().catch(e => ({ error: e.message })));
  if (p === 'live') return send(r, await live());
  if (p === 'push/key') return push ? send(r, { key: pub }) : send(r, {}, 503);
  if (p.startsWith('push/') && q.method === 'POST' && push) { const b = await body(q), L = rd('subs.json', []), o = L.filter(s => s.endpoint !== b.endpoint); if (p === 'push/sub') { wr('subs.json', [...o, b]); return send(r, { ok: 1 }); } if (p === 'push/unsub') { wr('subs.json', o); return send(r, { ok: 1 }); } if (p === 'push/test') { const s = L.find(s => s.endpoint === b.endpoint), ok = s && await notify(s, 'Willump est prêt', 'Les rappels fonctionnent.'); return send(r, { ok }, ok ? 200 : 502); } }
  send(r, { error: 'introuvable' }, 404);
}
const server = http.createServer(async (q, r) => {
  try {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.startsWith('/api/')) return await api(q, r, p.slice(5));
    const f = path.join(APP, p === '/' ? 'index.html' : p); if (!f.startsWith(APP + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(r);
  } catch (e) { if (!r.headersSent) send(r, { error: 'requête invalide' }, 400); }
});
if (require.main === module) server.listen(PORT, HOST, () => console.log(`duoLOLGo http://localhost:${PORT}`));
module.exports = { server, reminder };
