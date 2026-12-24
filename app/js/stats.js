import { G, iconUrl, mmss, ME, de } from './data.js';
import { S, save } from './store.js';
import { LOCAL, BRIDGE, DESKTOP } from './env.js';
import { stats } from './live.js';
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, f1 = x => x.toFixed(1).replace('.', ',');
// Repères d'entraînement (pas des stats officielles) -> où travailler
const GOALS = () => [
  { k: 'cs', n: 'CS par minute', v: g => g.cs / g.min, goal: ME.role === 'jungle' ? 6 : 7, skip: ME.role === 'support', fix: ME.role === 'jungle' ? 'Tes camps dorment : travaille le tempo.' : 'Trop de sbires perdus : revois la vague.', unit: 'tempo' },
  { k: 'd', n: 'Morts par partie', v: g => g.d, goal: 5, low: true, fix: 'Trop de combats forcés : revois quand dire non.', unit: 'gank' },
  { k: 'vis', n: 'Vision par minute', v: g => g.vision / g.min, goal: ME.role === 'support' ? 1.5 : ME.role === 'jungle' ? .8 : .6, fix: 'Trop peu de balises.', unit: 'vision' },
  { k: 'pk', n: 'Balises de contrôle', v: g => g.pinks, goal: 2, fix: '75 PO presque à chaque retour.', unit: 'vision' },
  { k: 'kp', n: 'Participation aux kills', v: g => g.kp, goal: 50, pct: true, fix: 'Tu es loin des actions : revois quelles lanes aider.', unit: 'gank' },
].filter(g => !g.skip);
export async function statsView(box, act, ask = LOCAL || DESKTOP) {
  box.innerHTML = '<section class="card stats"><h3>Tes parties</h3><p>Lecture en cours…</p></section>'; const c = box.firstChild; let r;
  if (!ask) r = {}; else try { r = DESKTOP ? await stats() : await (await fetch(BRIDGE + 'api/stats')).json(); } catch { r = { error: 'offline' }; } if (!box.isConnected) return;
  if (r.games?.length) { S.stats = { at: Date.now(), ...r }; save(); } else if (S.stats?.games?.length) r = { ...S.stats, old: true };
  if (!r.games?.length) { c.innerHTML = `<h3>Tes parties</h3><p>${LOCAL || DESKTOP ? 'Ouvre le client League of Legends sur ce PC et connecte-toi : l’appli lit ton historique directement dessus, sans clé ni mot de passe.' : 'Tes statistiques se lisent sur le PC où tu joues, avec le client LoL et la version locale de duoLOLGo ouverts. Pour les voir sur ton téléphone, exporte ensuite ta sauvegarde et importe-la ici.'}${ask && !LOCAL && !DESKTOP ? ' <b>Rien trouvé sur cet appareil.</b>' : ''}</p><button class="btn">Lire mes parties</button>`; c.querySelector('button').onclick = () => statsView(box, act, true); return; }
  const all = r.games.filter(g => g.min >= 10), nu = all.filter(g => g.champ === G.champs[ME.id].k), L = nu.length >= 3 ? nu : all, w = L.filter(g => g.win).length;
  const rows = GOALS().map(g => { const vs = L.map(g.v).filter(x => x != null && isFinite(x)); if (!vs.length) return null; const v = avg(vs), ok = g.low ? v <= g.goal : v >= g.goal, gap = g.low ? v / g.goal : g.goal / Math.max(v, .01); return { ...g, v, ok, gap }; }).filter(Boolean), worst = rows.filter(x => !x.ok).sort((a, b) => b.gap - a.gap)[0];
  const byK = Object.fromEntries(Object.entries(G.champs).map(([id, x]) => [x.k, id]));
  c.innerHTML = `<h3>${nu.length >= 3 ? `Tes parties ${de(G.champs[ME.id].n)}` : 'Tes dernières parties'} <small>${r.rank || ''}${r.old ? ' · dernière lecture' : ''}</small></h3><div class="sum"><b>${Math.round(100 * w / L.length)} %</b><span>${w} victoires sur ${L.length}</span></div>
  <div class="gls">${rows.map(x => `<div class="${x.ok ? 'ok' : 'ko'}"><span>${x.n}</span><b>${f1(x.v)}${x.pct ? ' %' : ''}</b><small>repère ${x.low ? '≤' : '≥'} ${String(x.goal).replace('.', ',')}${x.pct ? ' %' : ''}</small></div>`).join('')}</div>
  ${worst ? `<p class="adv"><b>À travailler : ${worst.n.toLowerCase()}.</b> ${worst.fix} <button class="btn">Réviser ça</button></p>` : '<p class="adv"><b>Tous les repères sont atteints.</b> Continue sur la Faille.</p>'}
  <div class="games">${all.slice(0, 20).map(g => `<div class="${g.win ? 'w' : 'l'}" title="${mmss(g.min * 60)}">${byK[g.champ] ? `<img src="${iconUrl('champ/' + byK[g.champ])}" alt="${G.champs[byK[g.champ]].n}">` : ''}<span>${g.k}/${g.d}/${g.a}</span></div>`).join('')}</div>`;
  if (worst) c.querySelector('.adv .btn').onclick = () => act.unit(worst.unit);
}
