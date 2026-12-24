// Où tourne l'appli : en local (avec server.js) ou en site statique (GitHub Pages) ; et installation sur téléphone.
const L = globalThis.location; export const LOCAL = !L || ['localhost', '127.0.0.1'].includes(L.hostname);
// Appli Windows : fenêtre Tauri, qui parle au client LoL à notre place
export const TAURI = globalThis.__TAURI__ || null, DESKTOP = !!TAURI, SITE = 'https://benjamin.pajusco.fr/duoLolgo/';
export const invoke = (c, a) => TAURI.core.invoke(c, a);
export const BRIDGE = LOCAL ? '' : 'http://localhost:8845/';
let ev = null, host = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (globalThis.window) { addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; if (host?.isConnected) installCard(host); }); addEventListener('appinstalled', () => { ev = null; if (host) host.innerHTML = ''; }); }
export function installCard(el) {
  host = el; el.innerHTML = ''; if (DESKTOP || standalone()) return;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), phone = matchMedia('(pointer:coarse)').matches;
  if (!phone && /Windows/.test(navigator.userAgent)) { el.innerHTML = '<div class="card inst"><img src="img/icon-192.png" alt=""><div><h3>duoLOLGo pour Windows</h3><p>Ton duel, le briefing et les achats d’en face, en direct pendant tes parties.</p></div><a class="cta" href="telecharger/">Voir l’appli</a></div>'; return; }
  if (!ev && !phone) return;
  el.innerHTML = `<div class="card inst"><img src="img/icon-192.png" alt=""><div><h3>Installer duoLOLGo</h3><p>${ev ? 'Sur ton écran d’accueil, en plein écran, même sans réseau.' : ios ? 'Dans Safari : bouton Partager, puis « Sur l’écran d’accueil ».' : 'Dans Chrome : menu ⋮, puis « Ajouter à l’écran d’accueil ».'}</p></div>${ev ? '<button class="cta">Installer</button>' : ''}</div>`;
  const b = el.querySelector('.cta'); if (b) b.onclick = async () => { const e = ev; ev = null; await e.prompt(); installCard(el); };
}
