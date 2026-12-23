# duoLOLGo

Apprendre n'importe quel champion de League of Legends, à son poste, dix minutes par jour. 173 champions, 243 parcours. PWA en français, sans build.

En ligne : https://benjamin.pajusco.fr/duoLolgo/

- `app/` : le site publié (parcours, exercices générés, briefing, codex, profil). Progression dans le navigateur.
- `app/js/content.js` : leçons et questions écrites à la main. `app/js/gen.js` : générateurs d'exercices et règles de conseil.
- `app/js/roles.js` : cours par rôle (top, jungle, mid, tireur, support). `app/js/kit.js` : chapitres générés pour chaque champion (sorts, runes, objets, duels).
- `app/js/topo.js` : page « Topo », un champion résumé en une minute. Résumé, forces et faiblesses écrits à la main : une ligne à ajouter par nouveau champion.
- `tools/build_meta.py` : régénère `app/data/meta.json` (builds, runes, duels) via l'API MCP publique d'OP.GG. À lancer après `build_data.js`, à chaque patch.
- `tools/build_data.js` : régénère `app/data/game.json` au patch courant. Un nouveau champion est à classer dans `tools/champs.txt`.
- `server.js` : version locale facultative (`npm i && npm start`, http://localhost:8845). Elle lit l'historique dans le client LoL ouvert sur le PC et envoie des rappels push.
- Tests : `node tests/gen.test.mjs` (ou en parts : `0/4`, `1/4`…) et `node tests/server.test.js`.

duoLOLGo n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participant officiellement à la production ou à la gestion de League of Legends. League of Legends et Riot Games sont des marques de Riot Games, Inc. Sans lien avec Duolingo.
