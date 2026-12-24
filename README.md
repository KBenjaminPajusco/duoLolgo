# duoLOLGo

Apprendre n'importe quel champion de League of Legends, à son poste, dix minutes par jour. 173 champions, 243 parcours. PWA en français, sans build.

En ligne : https://benjamin.pajusco.fr/duoLolgo/

- `app/` : le site publié (parcours, exercices générés, briefing, codex, profil). Progression dans le navigateur.
- `app/js/content.js` : leçons et questions écrites à la main. `app/js/gen.js` : générateurs d'exercices et règles de conseil.
- `app/js/roles.js` : cours par rôle (top, jungle, mid, tireur, support). `app/js/kit.js` : chapitres générés pour chaque champion (sorts, runes, objets, duels).
- `app/js/topo.js` : page « Topo », un champion résumé en une minute. Résumé, forces et faiblesses écrits à la main : une ligne à ajouter par nouveau champion.
- `desktop/` : l'appli Windows (Tauri). Elle embarque `app/`, lit le client LoL en lecture seule et ajoute la page « En partie » et un panneau par-dessus le jeu (F9). `app/js/coach.js` : lecture de la partie et conseils, fonctions pures. `app/js/live.js` et `overlay.js` : l'affichage. `app/js/sim.js` : parties inventées pour l'exemple et les tests.
- `app/js/debrief.js` : débrief d'une partie finie, lu dans l'historique du client LoL (écart d'or, moments, morts, duel, une chose à travailler). L'appli note aussi les vrais achats pendant la partie, car LoL ne les archive pas. Test : `node tests/debrief.test.mjs`.
- Publier une version : monter le numéro dans `desktop/tauri.conf.json` et `desktop/Cargo.toml`, commiter, pousser, puis `bash tools/release.sh "Ce qui change"`. L'appli vérifie la dernière release au lancement et n'installe que ce qui est signé avec `~/.tauri/duololgo.key` (clé privée, à sauvegarder, jamais dans le dépôt). Page de téléchargement : `app/telecharger/`.
- Construire l'installeur : `cd desktop && npx @tauri-apps/cli@2 build` (Rust MSVC requis), puis `desktop/target/release/bundle/nsis/`. Avant de distribuer l'appli à d'autres : l'enregistrer sur le portail développeur de Riot. Choix de conception : aucun délai de sort ennemi, aucune information absente du jeu, toujours plusieurs options.
- Essayer sans lancer de partie : `node tests/fake_lol.mjs <dossier> 8941`, puis l'exe avec `LOL_DIR=<dossier> LIVE_PORT=8941 LIVE_PROTO=http`.
- `tools/build_vs.py` : régénère `app/data/vs.json` (duels, objets par étape, force selon la durée). À lancer après `build_meta.py`.
- `tools/build_meta.py` : régénère `app/data/meta.json` (builds, runes, duels) via l'API MCP publique d'OP.GG. À lancer après `build_data.js`, à chaque patch.
- `tools/build_data.js` : régénère `app/data/game.json` au patch courant. Un nouveau champion est à classer dans `tools/champs.txt`.
- `server.js` : version locale facultative (`npm i && npm start`, http://localhost:8845). Elle lit l'historique dans le client LoL ouvert sur le PC et envoie des rappels push.
- Tests : `node tests/coach.test.mjs`, `node tests/gen.test.mjs` (ou en parts : `0/4`, `1/4`…) et `node tests/server.test.js`.

duoLOLGo n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participant officiellement à la production ou à la gestion de League of Legends. League of Legends et Riot Games sont des marques de Riot Games, Inc. Sans lien avec Duolingo.
