// Rendu des exercices. Chaque renderer reçoit (ex, hôte, done) et appelle done(ok, {why, partial}).
import { rich, plain, POI, CAMPS, iconUrl, G, ME } from './data.js';
import { riftMap } from './map.js';
import { R } from './gen.js';
import { sfx } from './sound.js';
export const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const hud = l => l?.length ? `<div class="hud">${l.map(x => `<span>${x}</span>`).join('')}</div>` : '';
const teamRow = t => `<div class="team">${t.map(c => `<figure><img src="${iconUrl('champ/' + c)}" alt=""><figcaption>${G.champs[c].n}</figcaption></figure>`).join('')}</div>`;
const pt = t => typeof t === 'string' ? POI[t] : t;
const head = ex => `${ex.big ? `<div class="big">${rich(ex.big, 'bigic')}</div>` : ''}<h2>${ex.t}</h2>${ex.quote ? `<blockquote>${ex.quote}</blockquote>` : ''}${ex.team ? teamRow(ex.team) : ''}${hud(ex.hud)}`;
const checkBtn = (host, label, fn) => { const b = h(`<button class="cta check" disabled>${label}</button>`); b.onclick = fn; host.append(b); return b; };

const RENDER = {
  mcq(ex, host, done) {
    host.innerHTML = head(ex) + `<div class="opts ${ex.cols === 2 ? 'two' : ''}"></div>`;
    const good = ex.opts[0], box = host.querySelector('.opts');
    R.shuffle(ex.opts).forEach((o, i) => { const b = h(`<button class="opt"><kbd>${i + 1}</kbd>${rich(o)}</button>`); box.append(b);
      b.onclick = () => { if (box.dataset.x) return; box.dataset.x = 1; const ok = o === good; b.classList.add(ok ? 'ok' : 'ko'); for (const x of box.children) { x.disabled = true; if (x._o === good) x.classList.add('ok'); } done(ok); }; b._o = o; });
  },
  multi(ex, host, done) {
    host.innerHTML = head(ex) + `<p class="hint">Plusieurs réponses possibles</p><div class="opts"></div>`; const box = host.querySelector('.opts'), sel = new Set();
    R.shuffle([...ex.good, ...ex.bad]).forEach((o, i) => { const b = h(`<button class="opt" aria-pressed="false"><kbd>${i + 1}</kbd>${rich(o)}</button>`); b._o = o; box.append(b); b.onclick = () => { sel.has(o) ? sel.delete(o) : sel.add(o); b.classList.toggle('sel', sel.has(o)); b.setAttribute('aria-pressed', sel.has(o)); c.disabled = !sel.size; sfx('click'); }; });
    const c = checkBtn(host, 'Valider', () => { const ok = sel.size === ex.good.length && ex.good.every(g => sel.has(g)); for (const b of box.children) { b.disabled = true; const g = ex.good.includes(b._o); b.classList.remove('sel'); if (g) b.classList.add('ok'); else if (sel.has(b._o)) b.classList.add('ko'); } c.remove(); done(ok); });
  },
  order(ex, host, done) {
    host.innerHTML = head(ex) + `<p class="hint">Touche dans l’ordre</p><ol class="slots"></ol><div class="opts"></div>`; const sl = host.querySelector('.slots'), box = host.querySelector('.opts'), seq = [];
    const draw = () => { sl.innerHTML = ''; ex.seq.forEach((_, i) => { const li = h(`<li>${seq[i] ? rich(seq[i]) : ''}</li>`); if (seq[i]) li.onclick = () => { if (host.dataset.x) return; seq.splice(i, 1); draw(); }; sl.append(li); }); for (const b of box.children) b.hidden = seq.includes(b._o); c.disabled = seq.length < ex.seq.length; };
    R.shuffle(ex.seq).forEach((o, i) => { const b = h(`<button class="opt"><kbd>${i + 1}</kbd>${rich(o)}</button>`); b._o = o; b.onclick = () => { seq.push(o); sfx('click'); draw(); }; box.append(b); });
    const c = checkBtn(host, 'Valider', () => { host.dataset.x = 1; const ok = seq.every((x, i) => x === ex.seq[i]); [...sl.children].forEach((li, i) => li.classList.add(seq[i] === ex.seq[i] ? 'ok' : 'ko')); c.remove(); done(ok, ok ? {} : { extra: 'Le bon ordre : ' + ex.seq.map(plain).join(' → ') + '.' }); });
    draw();
  },
  pairs(ex, host, done) {
    host.innerHTML = head(ex) + `<div class="pairs"><div></div><div></div></div>`; const [A, B] = host.querySelectorAll('.pairs>div'); let a, b, left = ex.list.length, miss = 0;
    const mk = (box, side) => R.shuffle(ex.list).forEach(p => { const e = h(`<button class="opt">${rich(p[side])}</button>`); e._p = p; box.append(e); e.onclick = () => { (side ? b : a)?.classList.remove('sel'); if (side) b = e; else a = e; e.classList.add('sel'); sfx('click'); if (a && b) { const ok = a._p === b._p; const x = a, y = b; a = b = null; x.classList.remove('sel'); y.classList.remove('sel'); if (ok) { x.disabled = y.disabled = true; x.classList.add('ok'); y.classList.add('ok'); if (!--left) done(miss === 0, { why: miss ? `${miss} erreur${miss > 1 ? 's' : ''} en route. À retenir : ${ex.list.map(p => `${plain(p[0])} = ${plain(p[1])}`).join(' ; ')}.` : 'Toutes les paires du premier coup.' }); } else { miss++; for (const z of [x, y]) { z.classList.add('ko'); setTimeout(() => z.classList.remove('ko'), 450); } } } }; });
    mk(A, 0); mk(B, 1);
  },
  place(ex, host, done) {
    host.innerHTML = head(ex); const r = ex.r || 1000; let pos, mark, off;
    const m = riftMap({ tokens: ex.tokens, tap: (x, y) => { if (off) return; pos = [x, y]; mark?.remove(); mark = ex.ward ? m.icon(iconUrl(ex.ward === 'pink' ? 'item/2055' : 'item/3340'), x, y, 380, 'pin') : m.circle(x, y, 260, 'pin'); c.disabled = false; sfx('click'); } });
    host.append(m.svg);
    const c = checkBtn(host, 'Valider', () => { off = 1; const T = ex.targets.map(pt), ok = T.some(([x, y]) => Math.hypot(x - pos[0], y - pos[1]) <= r); for (const [x, y] of T) m.circle(x, y, r, 'zone'); if (ex.mark) m.icon(iconUrl(ex.mark), ...T[0], 460, 'mob'); m.svg.append(mark); mark.classList.add(ok ? 'good' : 'bad'); c.remove(); done(ok); });
  },
  scene(ex, host, done) {
    host.innerHTML = head(ex); host.append(riftMap({ tokens: ex.tokens, mobs: /larves/i.test(ex.hud.join()) ? [['mob/grub', 'baron']] : [] }).svg);
    if (/drake/i.test(ex.t + ex.hud.join())) { const s = host.querySelector('svg'), i = riftMap({ mobs: [['mob/drake_fire', 'dragon']], towers: false }); s.insertBefore(i.svg.querySelector('.tok'), s.querySelector('.tok')); }
    const box = h('<div class="opts"></div>'); host.append(box);
    R.shuffle(ex.opts).forEach((o, i) => { const b = h(`<button class="opt"><kbd>${i + 1}</kbd><span>${o[0]}</span></button>`); b._o = o; box.append(b);
      b.onclick = () => { for (const x of box.children) { x.disabled = true; x.classList.add(x._o[1] === 2 ? 'ok' : x === b ? (o[1] ? 'mid' : 'ko') : 'no'); } const best = ex.opts.find(x => x[1] === 2); done(o[1] === 2, { partial: o[1] === 1, why: o[2] + (o[1] === 2 ? '' : ` <b>Mieux :</b> ${best[0].toLowerCase()}. ${best[2]}`) }); }; });
  },
  route(ex, host, done) {
    const K = Object.keys(CAMPS), P = k => POI[k + ex.side], redHalf = ['raptors', 'red', 'krugs'], half = k => (redHalf.includes(k) === (ex.side === 'B')) ? 'bot' : 'top', crab = ex.end === 'bot' ? POI.crabB : POI.crabT;
    const D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), len = s => s.reduce((t, k, i) => t + (i ? D(P(s[i - 1]), P(k)) : 0), 0) + D(P(s.at(-1)), crab);
    const cross = s => s.filter((k, i) => i && half(k) !== half(s[i - 1])).length, early = s => ['gromp', 'krugs'].includes(s[0]);
    let best, bl = 1e9; (function rec(s) { if (s.length === 6) { if (cross(s) === 1 && !early(s) && half(s[5]) === ex.end && len(s) < bl) { bl = len(s); best = s; } return; } for (const k of K) if (!s.includes(k)) rec([...s, k]); })([]);
    host.innerHTML = head(ex) + '<p class="hint">Touche les six camps dans l’ordre. Touche le dernier pour l’annuler.</p>'; const seq = []; let off, extra = [];
    const m = riftMap({ mobs: K.map(k => ['mob/' + k, k + ex.side]), tap: (x, y) => { if (off) return; const k = K.map(k => [D(P(k), [x, y]), k]).sort((a, b) => a[0] - b[0])[0]; if (k[0] > 1100) return; if (seq.at(-1) === k[1]) seq.pop(); else if (!seq.includes(k[1])) seq.push(k[1]); sfx('click'); draw(); } });
    const draw = () => { extra.forEach(e => e.remove()); extra = [m.line(seq.map(P), 'trail')]; const first = m.svg.querySelector('.tok'); m.svg.insertBefore(extra[0], first); seq.forEach((k, i) => extra.push(m.circle(P(k)[0] + 420, P(k)[1] + 420, 300, 'numbg'), m.text(P(k)[0] + 420, P(k)[1] + 285, i + 1, 'num'))); c.disabled = seq.length < 6; };
    const cb = m.icon(iconUrl('mob/crab'), ...crab, 380, 'mob goal'); cb.style.pointerEvents = 'none';
    host.append(m.svg);
    const c = checkBtn(host, 'Lancer le clear', () => { off = 1; c.remove(); const L = len(seq), pb = [];
      if (early(seq)) pb.push('Ce camp n’apparaît qu’à 1:07 : commence par un camp de 0:55.'); if (half(seq[5]) !== ex.end) pb.push('Tu finis du mauvais côté de la map.'); if (cross(seq) > 1) pb.push(`Tu traverses la map ${cross(seq)} fois au lieu d’une.`); if (!pb.length && L > bl * 1.2) pb.push(`Le bon principe, mais ${Math.round((L / bl - 1) * 100)} % de marche en trop.`);
      const ok = !pb.length, ball = m.circle(...P(seq[0]), 330, 'ball'), pts = [...seq.map(P), crab]; if (!ok) m.svg.insertBefore(m.line([...best.map(P), crab], 'trail best'), m.svg.querySelector('.tok'));
      const T = 1500, t0 = performance.now(), tot = L; (function f(t) { let d = Math.min(1, (t - t0) / T) * tot, i = 0; while (i < pts.length - 2 && d > D(pts[i], pts[i + 1])) d -= D(pts[i], pts[i++ + 1]); const u = Math.min(1, d / D(pts[i], pts[i + 1])), x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u; ball.setAttribute('cx', x); ball.setAttribute('cy', 14870 - y); ball.setAttribute('r', 260 + 260 * Math.min(1, (t - t0) / T)); if (t - t0 < T && ball.isConnected) requestAnimationFrame(f); })(t0);
      done(ok, { why: ok ? `Une seule traversée, et tu arrives au Carapateur du bon côté. ${Math.max(0, Math.round((L / bl - 1) * 100))} % de marche de plus que l’optimum.` : `${pb.join(' ')} En pointillés : ${best.map(k => CAMPS[k]).join(' → ')}.` }); });
    draw();
  },
  // Dernier coup : achever chaque sbire quand ses PV passent sous tes dégâts.
  lasthit(ex, host, done) {
    const l = ex.lvl, AD = 60 + l * 3, N = 8, need = Math.min(7, 4 + Math.floor(l / 3)), kinds = [...Array(N)].map((_, i) => i === 5 ? ['canon', 380] : i % 2 ? ['mage', 230] : ['mêlée', 300]);
    host.innerHTML = `<h2>Prends ${need} derniers coups sur ${N}</h2>${hud([`Ton attaque : ${AD}`, 'Frappe quand la barre passe dans le doré'])}<div class="wave">${kinds.map(([k, m], i) => `<button class="mn ${k === 'canon' ? 'big' : k === 'mage' ? 'cast2' : ''}" data-i="${i}" aria-label="Sbire ${k}" disabled><svg viewBox="0 0 40 40"><path d="M20 3c8 0 13 6 13 14l-2 6 4 13H5l4-13-2-6C7 9 12 3 20 3z"/><path class="ey" d="M13 17l5 2-5 2zm14 0-5 2 5 2z"/></svg><i class="hb"><i></i><u style="width:${AD / m * 100}%"></u></i></button>`).join('')}</div><p class="count" aria-live="polite">Prêt ?</p><button class="cta check">Commencer</button>`;
    const go = host.querySelector('.check'), msg = host.querySelector('.count'), B = [...host.querySelectorAll('.mn')], gap = Math.max(.75, 1.7 - l * .11);
    const M = kinds.map(([k, m], i) => ({ m, hp: m, t: .3 + i * gap, dps: (55 + l * 9) * (k === 'canon' ? 1.15 : 1) * (.85 + R.f() * .3), nx: 0, dead: 0 })); let got = 0, lost = 0, run = false, ready = 0, last, tm = 0;
    const draw = i => { B[i].querySelector('.hb i').style.width = Math.max(0, M[i].hp / M[i].m * 100) + '%'; B[i].classList.toggle('ready', !M[i].dead && M[i].hp <= AD); };
    const fin = () => { if (!run || got + lost < N) return; run = false; setTimeout(() => { const ok = got >= need; done(ok, { partial: !ok && got >= need - 1, why: `${got} sur ${N}. ${ok ? 'Chaque dernier coup est de l’or que l’ennemi ne peut plus te refuser.' : 'Ne frappe pas en continu : attends que la barre entre dans la zone dorée, puis un seul coup.'}` }); }, 350); };
    const die = (i, me) => { M[i].dead = 1; B[i].disabled = true; B[i].classList.add(me ? 'mine' : 'gone'); me ? got++ : lost++; msg.textContent = `${got} pris${lost ? `, ${lost} perdu${lost > 1 ? 's' : ''}` : ''}`; fin(); };
    B.forEach((b, i) => { const f = e => { e.preventDefault(); const t = performance.now(); if (!run || M[i].dead || t < ready) return; ready = t + 450; M[i].hp -= AD; sfx('click'); draw(i); if (M[i].hp <= 0) die(i, true); }; b.onpointerdown = f; b.onclick = f; });
    go.onclick = () => { go.remove(); run = true; msg.textContent = ''; B.forEach(b => b.disabled = false); last = performance.now(); (function f(t) { if (!run || !host.isConnected) { run = false; return; } const dt = Math.min(.05, (t - last) / 1000); last = t; tm += dt;
      M.forEach((x, i) => { if (x.dead || tm < x.t) return; x.nx -= dt; if (x.nx <= 0) { x.nx = .22 + R.f() * .25; x.hp -= x.dps * x.nx * (.7 + R.f() * .6); if (x.hp <= 0) return draw(i), die(i, false); draw(i); } }); requestAnimationFrame(f); })(last); };
  },
  smite(ex, host, done) {
    const l = ex.lvl, Y = ME.yeti, rk = Math.min(5, 1 + Math.ceil(l / 2)), Q = Y ? 200 + 200 * rk : 0, S = l < 3 ? 600 : l < 7 ? 1000 : 1400, max = 3200 + l * 450, el = R.pick(['fire', 'earth', 'water', 'air', 'hextech', 'chemtech']), foe = R.pick(G.roles.jungle.filter(c => c !== ME.id));
    host.innerHTML = `<h2>Vole ce drake à ${G.champs[foe].n}</h2>${hud([...(Y ? [`Voracité rang ${rk} : ${Q}`] : []), `Châtiment : ${S}`, `Châtiment adverse : ${S}`])}
    <div class="arena"><img class="beast" src="img/mob/drake_${el}.png" alt="Drake"><div class="foe"><img src="${iconUrl('champ/' + foe)}" alt=""></div><div class="hpbar"><i></i><b></b></div>
    <p class="count" aria-live="polite">Prêt ?</p></div><div class="casts"><button class="cast" data-k="q" ${Y ? '' : 'hidden'}><img src="${iconUrl('spell/NunuQ')}" alt=""><span>A · Voracité</span></button><button class="cast" data-k="s"><img src="${iconUrl('summ/SummonerSmite')}" alt=""><span>F · Châtiment</span></button></div><button class="cta check">Commencer</button>`;
    const bar = host.querySelector('.hpbar i'), num = host.querySelector('.hpbar b'), msg = host.querySelector('.count'), arena = host.querySelector('.arena'), go = host.querySelector('.check'), [bq, bs] = host.querySelectorAll('.cast');
    let hp = max, run = false, over = false, uq = !Y, us = false, landed = false, foeAt = 0, hits = [], last; const show = () => { bar.style.width = Math.max(0, hp / max * 100) + '%'; num.textContent = Math.max(0, Math.ceil(hp)); }; show(); bq.disabled = bs.disabled = true;
    const react = Math.max(200, 460 - l * 32) + (Y ? 0 : 170);   // sans Voracité la fenêtre est plus courte : on laisse un peu d'air
    const end = (ok, why) => { if (over) return; over = true; run = false; show(); bq.disabled = bs.disabled = true; removeEventListener('keydown', key); arena.classList.add(ok ? 'won' : 'lost'); msg.textContent = ok ? 'Volé !' : 'Perdu'; done(ok, { why }); };
    const by = (d, who) => { hp -= d; const f = h(`<em class="${who}">${d}</em>`); arena.append(f); setTimeout(() => f.remove(), 700); if (hp <= 0) end(who === 'me', who === 'me' ? (Y ? `A + Châtiment = ${Q + S}. Tu pouvais finir ${Q} PV avant lui, et tu l’as fait.` : `Sous ${S} PV, au bon moment. À Châtiment égal, c’est le plus calme qui gagne.`) : !Y ? (us ? `Trop tôt : ton Châtiment fait ${S}, il restait des PV et il n’a eu qu’à finir.` : `Il a été plus rapide. Fixe la barre et prépare ton doigt dès ${S + 400} PV : tu châties à ${S}, pas après.`) : us && uq && !landed ? 'Ton Châtiment est parti avant que Voracité ne touche, et il a eu le temps de répondre. A d’abord, puis Châtiment 0,3 s après.' : `Il a châtié sous ${S} PV. Ta fenêtre s’ouvrait à ${Q + S} : lance A dès que tu passes dessous.`); };
    const cq = () => { if (!run || uq) return; uq = true; bq.disabled = true; bq.classList.add('used'); setTimeout(() => { if (run) { landed = true; by(Q, 'me'); } }, 300); sfx('click'); };
    const cs = () => { if (!run || us) return; us = true; bs.disabled = true; bs.classList.add('used'); by(S, 'me'); sfx('click'); };
    const key = e => { if (e.key.toLowerCase() === 'a' || e.key.toLowerCase() === 'q') cq(); if (e.key.toLowerCase() === 'f' || e.key.toLowerCase() === 'd') cs(); };
    bq.onpointerdown = cq; bs.onpointerdown = cs;
    bq.onclick = cq; bs.onclick = cs;
    go.onclick = () => { go.remove(); run = true; bq.disabled = bs.disabled = false; msg.textContent = ''; addEventListener('keydown', key); last = performance.now(); let dps = 520 + l * 70, nx = 0;
      (function f(t) { if (!run) return; if (!host.isConnected) { run = false; removeEventListener('keydown', key); return; } const dt = Math.min(.05, (t - last) / 1000); last = t; nx -= dt; if (nx <= 0) { nx = .12 + R.f() * .3; hp -= dps * nx * (.5 + R.f()); if (hp <= 0) return end(false, 'Leur équipe l’a fini aux dégâts. Tu as attendu trop longtemps.'); }
        if (hp <= S && !foeAt) foeAt = t + react * (.7 + R.f() * .6); if (foeAt && t >= foeAt) return by(S, 'foe'); if (us && uq && hp > 0 && !host._w) { host._w = 1; setTimeout(() => msg.textContent = 'Trop tôt…', 320); } show(); requestAnimationFrame(f); })(last); };
  },
};
export function renderEx(ex, host, done) { host._ex = ex; host.innerHTML = ''; delete host.dataset.x; host._w = 0; host.className = 'ex ex-' + ex.type; let once; RENDER[ex.type](ex, host, (ok, o = {}) => { if (once) return; once = 1; done(ok, o); }); }
