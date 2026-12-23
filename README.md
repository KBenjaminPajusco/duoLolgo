# duoLOLGo

Apprendre la jungle de League of Legends avec Nunu, dix minutes par jour. PWA en français, sans build.

En ligne : https://benjamin.pajusco.fr/duoLolgo/

- `app/` : le site publié (parcours, exercices générés, briefing, codex, profil). Progression dans le navigateur.
- `app/js/content.js` : leçons et questions écrites à la main. `app/js/gen.js` : générateurs d'exercices et règles de conseil.
- `tools/build_data.js` : régénère `app/data/game.json` au patch courant. Un nouveau champion est à classer dans `tools/champs.txt`.
- `server.js` : version locale facultative (`npm i && npm start`, http://localhost:8845). Elle lit l'historique dans le client LoL ouvert sur le PC et envoie des rappels push.
- Tests : `node tests/gen.test.mjs` et `node tests/server.test.js`.

duoLOLGo n'est pas approuvé par Riot Games et ne reflète pas les opinions de Riot Games ni de quiconque participant officiellement à la production ou à la gestion de League of Legends. League of Legends et Riot Games sont des marques de Riot Games, Inc. Sans lien avec Duolingo.
