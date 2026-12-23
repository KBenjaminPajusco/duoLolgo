// Contenu écrit à la main. Chiffres : patch 26.x (wiki officiel, notes Riot 26.1, op.gg Emerald+ 16.24).
// Icône devant un texte : "@item/6653 Texte", "@champ/Vi", "@spell/NunuQ", "@mob/gromp", "@ui/dragon".
export const q = (id, sk, t, opts, why, x = {}) => ({ type: 'mcq', id, sk, t, opts, why, ...x });          // 1re option = bonne
export const multi = (id, sk, t, good, bad, why, x = {}) => ({ type: 'multi', id, sk, t, good, bad, why, ...x });
export const order = (id, sk, t, seq, why) => ({ type: 'order', id, sk, t, seq, why });
export const pairs = (id, sk, t, list) => ({ type: 'pairs', id, sk, t, list });
export const place = (id, sk, t, targets, why, x = {}) => ({ type: 'place', id, sk, t, targets, why, ...x }); // targets: noms de POI ou [x,y]
export const scene = (id, sk, t, hud, tokens, opts, x = {}) => ({ type: 'scene', id, sk, t, hud, tokens, opts, ...x }); // opts: [label, 2|1|0, retour]
export const gen = (g, a = {}) => ({ type: 'gen', g, a });

// Libellés du profil, adaptés au champion et au rôle par units() (roles.js).
export const SKILLS = {
  nunu: 'Maîtrise de Nunu', clear: 'Clear et tempo', gank: 'Ganks', obj: 'Objectifs',
  items: 'Objets', contres: 'Contres', vision: 'Vision et tracking', macro: 'Macro et décisions',
};

export const UNITS = [
{ id: 'kit', t: 'Willump, mode d’emploi', sub: 'Tes cinq outils, et ce qu’ils font vraiment', icon: '@spell/NunuQ', lessons: [
  { t: 'Voracité', theory: [
    { h: 'Voracité (A) est ton deuxième Châtiment', b: 'Sur un monstre, elle inflige des <b>dégâts bruts</b> : 400 au rang 1, puis 600, 800, 1000 et 1200 au rang 5. Ni armure, ni résistance : le chiffre annoncé est le chiffre retiré.', i: '@spell/NunuQ' },
    { h: 'Elle te soigne aussi', b: 'Le soin sur monstre est complet, et il monte de <b>50 % quand tu es sous la moitié de tes PV</b>. Sur un champion il est réduit. C’est pour ça que Nunu sort de sa jungle en bonne santé.', i: '@mob/gromp' },
    { h: 'Donc on la monte en premier', b: 'Ordre de max : <b>A, puis E, puis Z</b>. L’ultime dès que possible (6, 11, 16).' }],
    ex: [
    q('k1', 'nunu', 'Quel type de dégâts Voracité inflige-t-elle aux monstres ?', ['Dégâts bruts', 'Dégâts magiques', 'Dégâts physiques'], 'Des dégâts bruts : rien ne les réduit. Tu peux donc calculer ton vol d’objectif au PV près.'),
    q('k2', 'nunu', 'Dans quel ordre maximises-tu tes compétences ?', ['A, puis E, puis Z', 'Z, puis A, puis E', 'E, puis Z, puis A', 'A, puis Z, puis E'], 'A pour le clear et les objectifs, E pour les dégâts et la durée d’immobilisation. La boule de neige est déjà utile au rang 1.'),
    q('k3', 'nunu', 'Tu es à 35 % de PV dans ta jungle. Voracité sur un camp :', ['Te soigne 50 % de plus que d’habitude', 'Te soigne moins, tu es trop bas', 'Ne change rien'], 'Sous 50 % de PV, le soin est augmenté de moitié. À 35 %, un camp vaut parfois mieux qu’un retour à la base.'),
    q('k4', 'nunu', 'Voracité rang 3 (800) + Châtiment de base (600) : combien retires-tu d’un coup au drake ?', ['1400', '1200', '800', '2000'], '800 + 600 = 1400. Le jungler d’en face, lui, n’a que ses 600. Retiens cet écart, il gagne des parties.'),
    gen('smitemath')] },
  { t: 'La boule de neige', theory: [
    { h: 'Plus elle roule, plus elle fait mal', b: 'Boule de neige géante (Z) se charge jusqu’à <b>10 secondes</b>. Une boule courte projette à peine ; une boule pleine projette puis étourdit plus longtemps.', i: '@spell/NunuW' },
    { h: 'Elle explose sur trois choses', b: 'Un champion, un grand monstre ou un <b>mur</b>. Les sbires, elle leur roule dessus. Un virage raté dans la jungle, et ton gank s’arrête là.' },
    { h: 'Prends ton élan loin', b: 'Tu tournes lentement, mais tourner dans le même sens accélère ton virage. Pars de ta jungle, pas de la rivière : l’élan se prend hors de vue.' }],
    ex: [
    multi('k5', 'nunu', 'Sur quoi ta boule de neige explose-t-elle ?', ['Un champion ennemi', 'Un mur', 'Un grand monstre'], ['Un sbire'], 'Elle roule sur les sbires et continue. En revanche un mur ou un camp sur ta route te coûte le gank.'),
    q('k6', 'nunu', 'Tu veux ganker le mid. D’où lances-tu la boule ?', ['Depuis ta jungle, hors de vue, pour arriver chargé', 'Au bord de la rivière, pour être sûr de viser', 'Juste derrière ta tour mid'], 'Il te faut plusieurs secondes de roulade. Une boule lancée au bord de la lane arrive petite et lente.'),
    q('k7', 'nunu', 'En combat rapproché, sans élan, à quoi sert ton Z ?', ['À projeter brièvement quelqu’un, par exemple pour couper une canalisation', 'À rien', 'À te soigner'], 'Même minuscule, elle projette. Ça suffit pour arrêter un ult de Katarina ou de Miss Fortune.'),
    q('k8', 'nunu', 'L’ennemi te voit arriver en boule de neige. Que va faire un bon joueur ?', ['Changer brusquement de direction', 'Courir tout droit vers sa tour', 'S’arrêter sur place'], 'La boule va vite mais tourne mal. Garde donc un peu d’angle, et vise l’endroit où il veut aller, pas celui où il est.')] },
  { t: 'Rafale et Zéro absolu', theory: [
    { h: 'Rafale (E) : trois salves, puis il ne bouge plus', b: 'Lance tes trois salves sur la même cible. Les ennemis ralentis encore proches de toi à la fin sont <b>immobilisés</b>. Reste collé, sinon l’immobilisation n’a pas lieu.', i: '@spell/NunuE' },
    { h: 'Zéro absolu (R) : une canalisation de 3 secondes', b: 'Tu gagnes un bouclier et la zone ralentit de plus en plus. Les dégâts dépendent du <b>temps canalisé</b> et tu peux relancer pour exploser plus tôt.', i: '@spell/NunuR' },
    { h: 'Son point faible', b: 'Un étourdissement, une projection, un silence, un charme : ton ult s’arrête. Une <b>immobilisation ou un ralentissement ne l’arrêtent pas</b>. Attends que les gros contrôles soient partis.' }],
    ex: [
    order('k9', 'nunu', 'Remets ton combo de gank dans l’ordre.', ['@spell/NunuW Boule de neige : projection', '@spell/NunuE Rafale : trois salves', '@spell/NunuE Immobilisation en fin de Rafale', '@spell/NunuQ Voracité pour finir'], 'La boule ouvre, la Rafale enchaîne pendant la projection, l’immobilisation prolonge, puis tu croques. Contrôle après contrôle, jamais deux en même temps.'),
    q('k10', 'nunu', 'Quel contrôle n’arrête PAS ton Zéro absolu ?', ['Une immobilisation (le A de Lux)', 'Un étourdissement (le A d’Anivia)', 'Un silence (le A de Garen)', 'Une projection (le R de Malphite)'], 'Immobilisé, tu continues à canaliser. Étourdi, réduit au silence ou projeté, non.'),
    q('k11', 'nunu', 'Ta cible va sortir de la zone alors que tu canalises depuis 2 secondes. Que fais-tu ?', ['Je relance R pour exploser maintenant', 'J’attends les 3 secondes', 'J’annule en me déplaçant'], 'Deux tiers des dégâts valent mieux que zéro. Relancer fait exploser tout de suite.'),
    q('k12', 'nunu', 'Quand lancer Zéro absolu dans un combat d’équipe ?', ['Après leurs gros contrôles', 'En premier, pour faire peur', 'Seulement pour finir une cible seule'], 'Laisse partir les étourdissements, puis canalise. Même incomplet, l’ult force cinq joueurs à reculer.'),
    gen('ultcut')] },
  { t: 'Runes et sorts', theory: [
    { h: 'La page la plus solide du moment', b: 'Sorcellerie avec <b>Assaut du maraudeur</b>, Manteau nuageux, Célérité, Marche sur l’eau, et Précision en secondaire. 51,7 % de victoires sur 8 530 parties (op.gg, Émeraude+).', i: '@rune/PhaseRush' },
    { h: 'Pourquoi tant de vitesse ?', b: 'Nunu gagne en <b>arrivant</b> : avant l’autre jungler, avant que la cible ne recule. Vitesse, rivière, Saute-nuages : tout va dans le même sens.', i: '@item/1102' },
    { h: 'Le piège des dégâts', b: 'La page Moisson noire tourne à 47 % sur 6 755 parties. L’ult énorme fait de belles vidéos ; il gagne moins souvent.', i: '@rune/DarkHarvest' }],
    ex: [
    q('k13', 'nunu', 'Quelle rune clé gagne le plus souvent sur Nunu jungle en ce moment ?', ['@rune/PhaseRush Assaut du maraudeur', '@rune/DarkHarvest Moisson noire'], '51,7 % contre 47 %, sur des milliers de parties chacune.'),
    q('k14', 'nunu', 'Quel compagnon de jungle va avec l’idée « j’arrive avant tout le monde » ?', ['@item/1102 Bébé Saute-nuages', '@item/1101 Bébé Chardent', '@item/1103 Bébé Ixamandre'], 'Le Saute-nuages donne de la vitesse. C’est aussi le départ le plus joué sur Nunu.'),
    pairs('k15', 'nunu', 'Relie chaque compétence à son rôle.', [['@spell/NunuQ Voracité', 'Voler un objectif'], ['@spell/NunuW Boule de neige', 'Ouvrir un gank'], ['@spell/NunuE Rafale', 'Immobiliser au contact'], ['@spell/NunuR Zéro absolu', 'Occuper une zone']]),
    q('k16', 'nunu', 'Ta passive accélère Willump et…', ['un allié proche', 'toute l’équipe', 'ton compagnon de jungle'], '+20 % de vitesse d’attaque et +10 % de déplacement pendant 4 s. Joue-la avec ton tireur : c’est lui qui en profite le plus.')] },
]},

{ id: 'clear', t: 'Le premier clear', sub: 'Six camps, un seul trajet, zéro détour', icon: '@mob/blue', lessons: [
  { t: 'Les camps', theory: [
    { h: 'La saison 2026 démarre plus tôt', b: 'Bleu, Rouge, Loups et Corbins apparaissent à <b>0:55</b>. Gromp et Krugs à <b>1:07</b>. Le Carapateur à <b>2:55</b>. Oublie les vieux guides qui parlent de 1:30.', i: '@mob/blue' },
    { h: 'Deux rythmes de réapparition', b: 'Les petits camps reviennent en <b>2:15</b>, les buffs en <b>5:00</b>, le Carapateur en 2:30. Le chrono démarre quand <b>tout</b> le camp est mort.', i: '@mob/raptors' }],
    ex: [
    pairs('c1', 'clear', 'Associe chaque camp à sa première apparition.', [['@mob/red Rouge', '0:55'], ['@mob/gromp Gromp', '1:07'], ['@mob/crab Carapateur', '2:55'], ['@ui/dragon Premier drake', '5:00']]),
    gen('camp'), gen('camp'),
    q('c2', 'clear', 'Tu tues le grand loup et tu pars en laissant un petit. Conséquence ?', ['La réapparition du camp est retardée', 'Aucune, seul le grand compte', 'Le camp revient plus vite'], 'Le chrono attend la mort de tout le camp (ou la disparition des restes, une dizaine de secondes plus tard).'),
    gen('respawn')] },
  { t: 'La route', theory: [
    { h: 'Un côté, puis l’autre', b: 'Un clear complet : trois camps d’un côté, on traverse, trois camps de l’autre, et on finit sur le Carapateur. Chaque aller-retour inutile coûte 5 à 10 secondes.' },
    { h: 'Choisis ta FIN, pas ton début', b: 'Demande-toi où tu veux être à la fin : côté lane facile à ganker, ou côté bas pour le drake de 5:00. Puis démarre à l’opposé.' }],
    ex: [gen('route'), gen('route'),
    q('c3', 'clear', 'Ton bot est très facile à ganker. Tu commences ton clear…', ['côté haut, pour finir en bas', 'côté bas, pour y être vite', 'peu importe'], 'On finit là où on veut agir : 6 camps, niveau 4, et tu sors juste à côté de la lane.'),
    gen('route')] },
  { t: 'Nettoyer vite', theory: [
    { h: 'Ne reste jamais immobile entre deux camps', b: 'Lance ta boule de neige <b>vers le camp suivant</b> : elle te déplace et l’ouvre avec des dégâts.', i: '@spell/NunuW' },
    { h: 'Recule en tapant', b: 'Attire le camp vers le suivant pendant que tu l’attaques. Les dernières attaques se font déjà sur le chemin.' },
    { h: 'Le repère', b: 'Six camps finis vers l’arrivée du Carapateur (<b>2:55</b>), c’est très propre. Vers 3:10, c’est correct. Après 3:30, il y a des détours à enlever. <i>(Repère d’entraînement, pas une stat officielle.)</i>' }],
    ex: [
    q('c4', 'clear', 'Tu finis les Loups. Comment rejoins-tu le Bleu ?', ['En boule de neige, qui explose sur le camp', 'À pied, pour garder Z', 'En Saut éclair'], 'Ton Z sert de moyen de transport et de dégâts. Dans ta jungle, il doit partir dès qu’il est prêt.'),
    q('c5', 'clear', 'Tu as un seul Châtiment au début. Sur quel camp le mets-tu ?', ['Sur un gros camp tôt, pour qu’il se recharge vite', 'Je le garde pour le drake', 'Sur les petits corbins'], 'Il se recharge en 90 secondes. Un Châtiment gardé « au cas où » pendant le premier clear est un Châtiment perdu.'),
    multi('c6', 'clear', 'Qu’est-ce qui ralentit un clear ?', ['Finir un camp sans bouger', 'Garder Z « pour un gank »', 'Traverser la map deux fois'], ['Reculer vers le camp suivant en tapant'], 'Entraîne-toi 5 minutes en outil d’entraînement avant ta première partie : c’est le meilleur rapport temps / LP de ton rôle.'),
    gen('camp')] },
  { t: 'Clear chronométré', ex: [gen('route'), gen('respawn'), gen('camp'), gen('route'), gen('respawn'), gen('smitemath')] },
]},

{ id: 'tempo', t: 'Le tempo', sub: 'Toujours savoir quoi faire dans les 30 prochaines secondes', icon: '@mob/raptors', lessons: [
  { t: 'C’est quoi, le tempo ?', theory: [
    { h: 'Le tempo, c’est avoir fini avant l’autre', b: 'Si tu termines ta jungle 15 secondes plus tôt, tu as 15 secondes où lui est occupé et toi non. Un gank, une balise, un camp volé : le tempo se dépense.' },
    { h: 'La boucle', b: '<b>Clear → action → retour → clear.</b> Les petits camps reviennent en 2:15 : ta boucle doit durer à peu près ça. Pas d’action évidente ? Tu nettoies.' },
    { h: 'La règle d’or en argent', b: 'Un camp vivant dans ta jungle, c’est de l’or qui dort. Avant de traîner près d’une lane, regarde ta propre jungle.' }],
    ex: [
    order('t1', 'clear', 'Remets la boucle du jungler dans l’ordre.', ['Nettoyer mes camps', 'Regarder les lanes et choisir une action', 'Gank, objectif ou vision', 'Retour à la base et achats', 'Revenir pile quand les camps réapparaissent'], 'La boucle recommence avec les camps. C’est elle qui te donne les niveaux, pas les kills.'),
    q('t2', 'clear', 'Tes six camps sont pris, aucune lane n’est gankable, tu as 1 100 PO. Tu…', ['rentres à la base maintenant', 'attends dans un buisson bot', 'tournes en rivière en cherchant une cible'], 'Rentrer quand rien n’est vivant ne coûte rien. Attendre dans un buisson coûte un clear entier.'),
    q('t3', 'clear', 'Tu attends 40 s dans un buisson et le gank rate. Qu’as-tu vraiment perdu ?', ['Deux camps, donc or, expérience et priorité', 'Rien, il fallait tenter', 'Juste un peu de mana'], 'Quarante secondes, c’est environ deux camps. Un buisson se mérite : 5 à 10 secondes, pas plus.'),
    gen('respawn'),
    scene('t4', 'clear', 'Il est 6:20. Tu viens de finir ton côté bas.', ['6:20', 'PV 85 %', '900 PO', 'Haut de ta jungle : 3 camps vivants'], [['Nunu', 'a', 8000, 4600], ['Ashe', 'a', 11900, 1700], ['Caitlyn', 'e', 12700, 2600]], [
      ['Je traverse et je nettoie le haut', 2, 'Trois camps t’attendent. Ta boucle continue et tu verras le top en chemin.'],
      ['Je campe bot, on ne sait jamais', 0, 'Le bot ennemi est sous sa tour : rien à prendre. Tes camps, eux, dorment.'],
      ['Je rentre à la base', 1, 'Possible, mais tu es en bonne santé et trois camps sont vivants. Nettoie d’abord, rentre après.']])] },
  { t: 'Rentrer au bon moment', theory: [
    { h: 'Un bon retour est invisible', b: 'Tu rentres juste après un clear ou une action réussie, et tu ressors quand les camps réapparaissent. Personne n’a eu le temps d’en profiter.' },
    { h: 'Avant un objectif', b: 'Rentre environ <b>une minute avant</b> l’apparition. Tu arrives avec tes objets, tes PV, tes balises et ton Châtiment.' }],
    ex: [
    q('t5', 'clear', 'Drake dans 65 secondes. Tu as 40 % de PV et 1 400 PO.', ['Je rentre tout de suite', 'Je vais attendre au drake', 'Je tente un gank top'], 'Une minute suffit pour rentrer, acheter et arriver le premier. À 40 % de PV, tu ne contestes rien.'),
    q('t6', 'clear', 'Tu viens de réussir un gank bot, la vague ennemie est écrasée. Le meilleur ordre ?', ['Drake s’il est là, puis retour', 'Retour immédiat', 'Clear, puis drake'], 'Un gank réussi n’est qu’un moyen. Convertis-le : drake, plaques, puis retour.'),
    gen('scenario'), gen('respawn'), gen('scenario')] },
  { t: 'Échanger la map', theory: [
    { h: 'Tu ne peux pas être partout', b: 'Quand l’adversaire prend le bas, prends le haut. Un drake contre trois larves du Néant et une plaque : tu n’as pas perdu, tu as échangé.' },
    { h: 'Arriver en retard est pire que ne pas venir', b: 'Tu perds le drake, puis ta vie, puis tes camps. Si tu n’y es pas à temps, fais autre chose tout de suite.' }],
    ex: [
    scene('t7', 'macro', 'Tu es en haut. L’ennemi commence le drake à trois.', ['8:30', 'PV 70 %', 'Châtiment prêt', 'Larves vivantes'], [['Nunu', 'a', 4200, 9000], ['Vi', 'e', 9900, 4500], ['Jinx', 'e', 10400, 4900], ['Thresh', 'e', 10300, 4100]], [
      ['Je prends les larves', 2, 'Ils ne peuvent pas te contester. Trois larves, c’est de la pression sur toutes les tours pour le reste de la partie.'],
      ['Je cours au drake', 0, 'La map entière à traverser : tu arrives après le drake, seul contre trois.'],
      ['Je continue mes camps', 1, 'Tu ne perds rien, mais tu laisses un objectif gratuit.']]),
    q('t8', 'macro', 'Qu’est-ce qu’un bon échange contre un drake ?', ['Les larves, une tour ou les camps d’en face', 'Un kill risqué au mid', 'Trois minutes à défendre'], 'Un échange se prend tout de suite et sans combat.'),
    gen('scenario'), gen('scenario')] },
  { t: 'Épreuve du tempo', ex: [gen('scenario'), gen('respawn'), gen('scenario'), gen('route'), gen('respawn'), gen('scenario')] },
]},

{ id: 'gank', t: 'Les ganks', sub: 'Choisir la bonne lane compte plus que bien jouer la mauvaise', icon: '@spell/NunuW', lessons: [
  { t: 'Quelle lane ?', theory: [
    { h: 'Trois questions avant de rouler', b: '<b>Où est la vague ?</b> L’ennemi doit être loin de sa tour. <b>Mon allié peut-il suivre ?</b> Il lui faut des PV et un contrôle. <b>L’ennemi peut-il fuir ?</b> Regarde son Saut éclair et ses ruées.' },
    { h: 'Un gank sans kill peut être gagné', b: 'Un Saut éclair forcé, c’est une cible facile pendant 5 minutes. Note-le et <b>reviens</b>.' }],
    ex: [
    scene('g1', 'gank', 'Quelle lane choisis-tu ?', ['4:10', 'Niveau 4', 'Z prêt'], [['Nunu', 'a', 6800, 7000], ['Garen', 'a', 1200, 9900], ['Darius', 'e', 1500, 8600], ['Ahri', 'a', 5900, 6300], ['Zed', 'e', 9000, 8900], ['Ashe', 'a', 10700, 1200], ['Jinx', 'e', 13300, 3500]], [
      ['Top : Darius est très avancé', 2, 'Il est presque sous TA tour, sans ruée. C’est la cible idéale d’une boule de neige.'],
      ['Mid : Zed est sous sa tour', 0, 'Sous sa tour et avec de la mobilité : tu perds ton temps, et peut-être ta vie.'],
      ['Bot : Jinx est près de sa tour', 0, 'Trop loin, et trop facile de reculer. Attends que la vague revienne vers toi.']]),
    q('g2', 'gank', 'La vague est collée à la tour ennemie. Le gank est…', ['mauvais : l’ennemi est à deux pas de sa tour', 'bon : il est coincé', 'bon : ta vague te protège'], 'Tu veux la vague de TON côté : l’ennemi a une longue route à faire pour se sauver.'),
    q('g3', 'gank', 'Tu forces le Saut éclair de la mid ennemie, sans kill. Et maintenant ?', ['Je note l’heure et je reviens avant 5 minutes', 'C’est raté, j’oublie le mid', 'Je reste mid jusqu’au kill'], 'Le Saut éclair met 5 minutes à revenir. Le deuxième gank est celui qui tue.'),
    multi('g4', 'gank', 'Qu’est-ce qui rend une lane bonne à ganker ?', ['L’ennemi est avancé', 'Ton allié a un contrôle', 'L’ennemi n’a plus de Saut éclair'], ['Ton allié est à 15 % de PV'], 'Un allié mourant transforme ton gank en double kill… pour eux.')] },
  { t: 'Trouver l’angle', theory: [
    { h: 'Arrive par derrière', b: 'Le but n’est pas de toucher l’ennemi, c’est de lui <b>couper la route de sa tour</b>. Entre par la rivière ou par son côté de la jungle, pas face à lui.' },
    { h: 'Évite la balise évidente', b: 'Le buisson de rivière est souvent éclairé. Passe par le triangle, ou roule depuis derrière ta tour : on te voit moins venir.' }],
    ex: [
    place('g5', 'gank', 'Darius (rouge) pousse au top. Où dois-tu ARRIVER pour lui couper la retraite ?', [[1500, 11600]], 'Entre lui et sa tour. S’il doit te traverser pour rentrer, même une petite boule suffit.', { r: 1700, tokens: [['Garen', 'a', 1150, 9000], ['Darius', 'e', 1250, 10000]] }),
    place('g6', 'gank', 'Au bot, Jinx est avancée. Place ton point d’arrivée.', [[13300, 2700]], 'Derrière elle, côté tour ennemie. Elle devra passer sur toi pour rentrer.', { r: 1700, tokens: [['Ashe', 'a', 10300, 1100], ['Jinx', 'e', 11700, 1450]] }),
    q('g7', 'gank', 'Ta cible a encore une ruée. Tu lances quoi en premier ?', ['Rafale pour ralentir, et je garde la boule pour après sa ruée', 'Tout d’un coup', 'Zéro absolu'], 'Force d’abord la ruée. Un contrôle dans le vide est un gank terminé.'),
    q('g8', 'gank', 'Ton allié n’a pas vu que tu arrives. Que fais-tu AVANT de rouler ?', ['Un signal « En chemin »', 'J’écris dans le tchat', 'Rien, il verra bien'], 'Un seul signal, 3 secondes avant. C’est gratuit, et ça change la moitié de tes ganks.')] },
  { t: 'Savoir dire non', theory: [
    { h: 'La plupart des morts de jungler sont des ganks forcés', b: 'Vague sous la tour ennemie, allié bas en PV, jungler adverse introuvable : deux voyants rouges sur trois, et tu continues ton clear.' },
    { h: 'Le contre-gank', b: 'Si tu sais où va l’autre jungler, attends-le. Nunu adore ça : ils ont déjà dépensé leurs contrôles et ton ult couvre les deux.' }],
    ex: [
    scene('g9', 'gank', 'Ton top te signale « à l’aide » dix fois.', ['7:15', 'PV 60 %', 'Top allié : 20 % PV', 'Fiora : 90 % PV'], [['Nunu', 'a', 3800, 6500], ['Garen', 'a', 1100, 10200], ['Fiora', 'e', 1500, 11800]], [
      ['Je continue mes camps, il doit rentrer', 2, 'Il ne peut pas suivre, et elle est en pleine forme. Y aller, c’est offrir un double kill.'],
      ['J’y vais, il a besoin de moi', 0, 'Un allié à 20 % de PV n’est plus un allié, c’est une cible.'],
      ['Je vais tenir la vague après son retour', 1, 'Bonne idée si la vague arrive sous ta tour. Mais pas de combat, et ne lui vole pas toute son expérience.']]),
    q('g10', 'gank', 'Tu vois Lee Sin entrer dans la rivière vers ton bot. Tu es tout près, il ne t’a pas vu.', ['J’attends qu’il engage, puis je roule sur eux', 'J’y vais avant lui pour lui faire peur', 'Je prends ses camps en haut'], 'Le contre-gank est le meilleur gank de Nunu : trois cibles groupées, contrôles déjà utilisés.'),
    gen('ultcut'), gen('threat')] },
  { t: 'Épreuve du gank', ex: [gen('ultcut'), gen('threat'), gen('spellname'), gen('scenario'), gen('ultcut'), gen('threat')] },
]},

{ id: 'obj', t: 'Drakes, larves et Baron', sub: 'Ce que chaque objectif te donne vraiment', icon: '@mob/drake_fire', lessons: [
  { t: 'Le calendrier', theory: [
    { h: 'La partie en quatre dates', b: '<b>5:00</b> premier drake, puis 5 minutes après chaque mort. <b>8:00</b> trois larves du Néant, une seule fois. <b>15:00</b> le Héraut, une seule fois. <b>20:00</b> le Baron, puis toutes les 6 minutes.', i: '@mob/baron' },
    { h: 'Ce qui n’existe plus', b: 'Atakhan, les roses de sang et les Exploits de force ont été retirés début 2026. Si un guide en parle, il est périmé.' },
    { h: 'Au quatrième drake', b: 'La première équipe à 4 drakes obtient <b>l’Âme</b>, définitive. Ensuite c’est le Dragon ancestral, 6 minutes plus tard.', i: '@mob/drake_elder' }],
    ex: [
    pairs('o1', 'obj', 'Relie l’objectif à sa première apparition.', [['@mob/drake_fire Drake', '5:00'], ['@mob/grub Larves du Néant', '8:00'], ['@mob/herald Héraut', '15:00'], ['@mob/baron Baron', '20:00']]),
    place('o2', 'obj', 'Touche la fosse du dragon.', ['dragon'], 'En bas, côté rivière. Le premier y apparaît à 5:00.'),
    place('o3', 'obj', 'Touche l’endroit où apparaissent les larves, le Héraut et le Baron.', ['baron'], 'La même fosse, en haut : larves à 8:00, Héraut à 15:00, Baron à 20:00.'),
    q('o4', 'obj', 'Les larves sont à 14:45 et personne ne les a prises.', ['Elles disparaissent', 'Elles deviennent plus fortes', 'Elles restent jusqu’au Baron'], 'Elles laissent la place au Héraut, à 15:00.'),
    gen('objtime')] },
  { t: 'Les six drakes', theory: [
    { h: 'Ce que donne UN drake', b: '<b>Infernal</b> 3 % de dégâts d’attaque et de puissance. <b>Montagne</b> 5 % d’armure et de résistance magique. <b>Océan</b> 2 % des PV manquants toutes les 5 s.', i: '@mob/drake_fire' },
    { h: 'Les trois autres', b: '<b>Nuages</b> 5 % de vitesse hors combat et de résistance aux ralentissements. <b>Hextech</b> 5 d’accélération et 5 % de vitesse d’attaque. <b>Chimique</b> 6 % de ténacité, de soins et de boucliers.', i: '@mob/drake_hextech' },
    { h: 'Un drake seul, c’est petit', b: 'Trois pour cent, ça ne gagne pas un combat. C’est la <b>série</b> qui compte, parce qu’elle mène à l’Âme. Ne meurs jamais à trois pour un premier drake.' }],
    ex: [
    pairs('o5', 'obj', 'Relie chaque drake à son bonus.', [['@mob/drake_fire Infernal', 'Dégâts d’attaque et puissance'], ['@mob/drake_earth Montagne', 'Armure et résistance magique'], ['@mob/drake_water Océan', 'Régénération de PV'], ['@mob/drake_hextech Hextech', 'Accélération et vitesse d’attaque']]),
    pairs('o6', 'obj', 'Et leurs Âmes ?', [['@mob/drake_air Nuages', '+15 % de vitesse de déplacement'], ['@mob/drake_earth Montagne', 'Un bouclier après 5 s sans dégâts'], ['@mob/drake_chemtech Chimique', 'Plus fort et plus résistant sous 50 % de PV'], ['@mob/drake_fire Infernal', 'Des explosions sur tes coups']]),
    q('o7', 'obj', 'Ton équipe a une compo de tanks qui se bat longtemps. Quelle Âme est la plus gênante si l’ENNEMI l’obtient ?', ['Infernal ou Hextech, si leurs carries frappent en continu', 'Nuages', 'Aucune ne compte'], 'Les Âmes de dégâts se déclenchent encore et encore dans un combat long. Conteste ces drakes plus tôt.'),
    q('o8', 'obj', 'L’ennemi a 3 drakes, le quatrième arrive. Tu dois :', ['Tout préparer pour ce drake, une minute avant', 'Le laisser et pousser top', 'Attendre le Dragon ancestral'], 'L’Âme est définitive. C’est le seul drake pour lequel on accepte un vrai combat à tout prix.'),
    gen('objtime')] },
  { t: 'Larves, Héraut, Baron', theory: [
    { h: 'Les larves servent à casser des tours', b: 'Chaque larve donne à toute l’équipe des dégâts bruts sur les bâtiments. À trois, tes attaques invoquent des Néantins sur les tours.', i: '@mob/grub' },
    { h: 'Le Héraut ouvre une lane', b: 'Ramasse l’Œil dans les 20 secondes, puis lâche-le sur une lane où la vague avance et où la tour est déjà entamée.', i: '@mob/herald' },
    { h: 'Le Baron se rentabilise', b: 'Le buff dure <b>3 minutes</b> : sbires renforcés, retour deux fois plus rapide. On rentre, on achète, puis on pousse des tours. Pas de promenade.', i: '@mob/baron' }],
    ex: [
    q('o9', 'obj', 'Vous prenez le Baron à 24:00. Le bon plan ?', ['Rentrer, acheter, puis pousser ensemble avec les sbires', 'Chercher un combat dans leur jungle', 'Nettoyer ta jungle tranquillement'], 'Trois minutes, donc de l’ordre de deux tours et un inhibiteur. Le Baron se compte en bâtiments.'),
    q('o10', 'obj', 'Où lâches-tu le Héraut ?', ['Sur une tour déjà entamée, avec ta vague qui avance', 'Sur une tour pleine, sans sbires', 'Dans la jungle ennemie'], 'Il charge la tour : plus elle est basse, plus la charge ouvre la map.'),
    q('o11', 'obj', 'À quoi servent surtout les larves ?', ['À détruire les tours plus vite', 'À gagner les combats', 'À voir la map'], 'Intéressant si ton équipe a des pousseurs. Si elle veut se battre en bas, le drake passe d’abord.'),
    gen('scenario'), gen('objtime')] },
  { t: 'Prendre ou laisser ?', theory: [
    { h: 'La liste avant de commencer', b: '<b>1.</b> Où est leur jungler ? <b>2.</b> Mes lanes voisines peuvent-elles bouger en premier ? <b>3.</b> Mon Châtiment est-il prêt ? <b>4.</b> Ai-je les PV ? Trois oui sur quatre : on y va.' },
    { h: 'La priorité', b: 'Une lane a la priorité quand sa vague avance vers l’ennemi : ton allié peut partir sans rien perdre. Pour le drake, regarde <b>mid et bot</b>.' }],
    ex: [gen('scenario'), gen('scenario'), gen('scenario'), gen('scenario'), gen('scenario')] },
]},

{ id: 'smite', t: 'Le Châtiment', sub: 'Le duel que Nunu ne devrait jamais perdre', icon: '@summ/SummonerSmite', lessons: [
  { t: 'Les paliers', theory: [
    { h: '600, 1000, 1400', b: 'Ton Châtiment fait 600, puis <b>1000</b> après 15 friandises et <b>1400</b> après 35. Manger des camps rend littéralement ton Châtiment plus fort.', i: '@summ/SummonerSmite' },
    { h: 'Ajoute Voracité', b: 'Niveau 9 : A rang 5 (1200) + Châtiment (1000) = <b>2200</b>. Aucun autre jungler ne fait ça aussi simplement.', i: '@spell/NunuQ' },
    { h: 'La quête de jungle', b: 'Une fois ton compagnon adulte : vitesse bonus dans la jungle et la rivière, +10 PO et +10 XP par grand monstre.' }],
    ex: [gen('smitemath'), gen('smitemath'),
    q('s1', 'obj', 'Ton Châtiment est à 1000, Voracité à 1000. À combien de PV peux-tu finir le drake ?', ['2000', '1000', '1400', '2400'], 'Voracité d’abord (0,3 s d’incantation), Châtiment dans la foulée. L’autre doit attendre 1000.'),
    q('s2', 'obj', 'Le jungler ennemi a 1000 de Châtiment. Le drake est à 1900 PV, toi 1000 + 1000.', ['J’enchaîne A puis Châtiment maintenant', 'J’attends 1000 comme lui', 'Je garde Voracité pour me soigner'], 'Tu as une fenêtre de 1000 PV où toi seul peux finir. Attendre, c’est la lui rendre.'),
    gen('smitemath')] },
  { t: 'Le duel', theory: [
    { h: 'À toi de jouer', b: 'Le drake perd ses PV, le jungler d’en face guette. Déclenche <b>Voracité puis Châtiment</b> dès que la somme suffit. Ne le regarde pas lui : regarde la barre.' }],
    ex: [{ type: 'smite', id: 'sm1', sk: 'obj', lvl: 1 }, { type: 'smite', id: 'sm2', sk: 'obj', lvl: 2 }, { type: 'smite', id: 'sm3', sk: 'obj', lvl: 3 }] },
  { t: 'Sous pression', ex: [gen('smitemath'), { type: 'smite', id: 'sm4', sk: 'obj', lvl: 4 }, gen('scenario'), { type: 'smite', id: 'sm5', sk: 'obj', lvl: 5 }, { type: 'smite', id: 'sm6', sk: 'obj', lvl: 6 }] },
]},

{ id: 'items', t: 'Les objets', sub: 'Quoi acheter, et surtout pourquoi', icon: '@item/6653', lessons: [
  { t: 'Le socle', theory: [
    { h: 'Liandry, puis on devient gros', b: 'Le trio qui revient le plus : <b>Tourment de Liandry → Plaque du mort → Visage spirituel</b>, 54 % de victoires. Des brûlures, de la vitesse, puis de la résistance.', i: '@item/6653' },
    { h: 'Pourquoi Liandry ?', b: 'Il brûle 2 % des PV max par seconde. Rafale touche beaucoup, souvent, longtemps : elle rallume la brûlure sans arrêt, même sur les tanks.', i: '@spell/NunuE' },
    { h: 'Attention aux winrates trop beaux', b: 'Mejai affiche plus de 75 % de victoires. Il ne fait pas gagner : on l’achète quand on gagne <b>déjà</b>. Un Sceau noir à 350 PO, d’accord ; Mejai, seulement si tu ne meurs pas.', i: '@item/3041' }],
    ex: [
    order('i1', 'items', 'Remets le socle le plus joué dans l’ordre d’achat.', ['@item/6653 Tourment de Liandry', '@item/3742 Plaque du mort', '@item/3065 Visage spirituel'], 'C’est un point de départ. Le deuxième et le troisième objet changent selon l’équipe d’en face.'),
    q('i2', 'items', 'Mejai a 78 % de victoires dans un build. Qu’est-ce que ça veut dire ?', ['Qu’on l’achète surtout quand on gagne déjà', 'Qu’il faut l’acheter à chaque partie', 'Que c’est le meilleur objet du jeu'], 'C’est un biais : l’objet suit la victoire, il ne la crée pas. Méfie-toi des winrates d’objets chers ou situationnels.'),
    q('i3', 'items', 'Pourquoi Liandry marche-t-il si bien avec Rafale ?', ['Rafale touche souvent, donc la brûlure ne s’arrête pas', 'Parce qu’il soigne', 'Parce qu’il donne de la vitesse'], '2 % des PV max par seconde, pendant 3 secondes, relancés à chaque salve.'),
    gen('itemfx'), gen('itemfx')] },
  { t: 'Les bottes', theory: [
    { h: 'Une question : qui va me faire mal ?', b: '<b>Coques en acier</b> si ce sont des attaques de base (tireur, Yasuo, Tryndamere). <b>Sandales de Mercure</b> si ce sont des contrôles et de la magie.', i: '@item/3047' },
    { h: 'Et les Chaussures de sorcier ?', b: 'Elles sont très jouées, mais à 47,7 % de victoires, contre 52,8 % pour les Coques en acier. Survivre une seconde de plus vaut mieux que 12 de pénétration.', i: '@item/3020' }],
    ex: [gen('boots'), gen('boots'),
    q('i4', 'items', 'Que réduisent les Coques en acier, en plus de donner de l’armure ?', ['Les dégâts des attaques de base', 'La durée des contrôles', 'Les ralentissements'], '10 % de moins sur chaque attaque. Contre un Vayne ou un Yone, ça se sent tout de suite.'),
    q('i5', 'items', 'Et les Sandales de Mercure ?', ['30 % de ténacité : les contrôles durent moins longtemps', '30 % de vitesse', 'Un bouclier antisorts'], 'Attention : la ténacité ne raccourcit pas les projections dans les airs.'),
    gen('boots')] },
  { t: 'S’adapter', theory: [
    { h: 'Trop de soins en face', b: 'L’Hémorragie réduit les soins de <b>40 %</b>. <b>Cotte épineuse</b> si le soigneur te tape ; <b>Morellonomicon</b> si tu dois l’appliquer avec tes sorts.', i: '@item/3075' },
    { h: 'Beaucoup de magie', b: '<b>Visage spirituel</b> d’abord : +25 % à tes soins et à tes boucliers, donc à Voracité et à ton ult. <b>Rookern kaénique</b> contre un mage qui te tue d’un coup.', i: '@item/3065' },
    { h: 'Beaucoup de physique', b: '<b>Présage de Randuin</b> contre les critiques, <b>Cœur gelé</b> contre la vitesse d’attaque, <b>Plaque du mort</b> quand tu veux surtout arriver vite.', i: '@item/3143' }],
    ex: [
    pairs('i6', 'items', 'Relie le problème à la solution.', [['Tireur critique', '@item/3143 Présage de Randuin'], ['Vitesse d’attaque', '@item/3110 Cœur gelé'], ['Mage qui te tue d’un coup', '@item/2504 Rookern kaénique'], ['Bruiser qui se soigne en te tapant', '@item/3075 Cotte épineuse']]),
    q('i7', 'items', 'Pourquoi Visage spirituel est-il spécial sur Nunu ?', ['Il renforce Voracité et le bouclier de Zéro absolu', 'Il réduit le délai de ton ult', 'Il double ta passive'], '+25 % aux soins et boucliers reçus. Ton A et ton R comptent tous les deux.'),
    gen('build'), gen('build'), gen('build')] },
  { t: 'Le marché ouvert', ex: [gen('build'), gen('itemfx'), gen('boots'), gen('build'), gen('itemfx'), gen('build')] },
]},

{ id: 'contres', t: 'Lire l’équipe d’en face', sub: 'Trente secondes d’écran de chargement bien utilisées', icon: '@champ/Vi', lessons: [
  { t: 'L’écran de chargement', theory: [
    { h: 'Quatre questions, toujours les mêmes', b: '<b>Qui coupe mon ult ?</b> <b>Qui se soigne ?</b> <b>Physique ou magique ?</b> <b>Qui ne peut pas fuir ?</b> Les réponses te donnent tes cibles, tes bottes et ton troisième objet.' },
    { h: 'L’onglet Briefing fait ça avec toi', b: 'Entre les cinq champions d’en face pendant le chargement : tu auras les dangers et les achats conseillés. Essaie de deviner d’abord.' }],
    ex: [gen('ultcut'), gen('dmgtype'), gen('heal'), gen('ultcut'), gen('threat')] },
  { t: 'Contre Nunu', theory: [
    { h: 'Les duels à éviter', b: 'Nunu ne gagne que <b>45 %</b> contre Sion, 45,7 % contre Vi, 46,5 % contre Talon (op.gg, 500 parties et plus chacun). Contre eux : prends les objectifs, évite le un contre un.', i: '@champ/Vi' },
    { h: 'Les bons', b: 'Shyvana (56,4 %), Jayce (56,1 %), Ekko (55,8 %), Elise (55,2 %). Contre Shyvana, sois présent à chaque drake.', i: '@champ/Shyvana' }],
    ex: [
    multi('x1', 'contres', 'Contre qui Nunu part-il plutôt favori en jungle ?', ['@champ/Shyvana Shyvana', '@champ/Ekko Ekko', '@champ/Elise Elise'], ['@champ/Vi Vi'], 'Vi te tient à 45,7 %. Son ult ne se rate pas et elle coupe ta canalisation.'),
    q('x2', 'contres', 'Vi est en face. Comment joues-tu ton ult ?', ['Après son R, jamais avant', 'Dès le début du combat', 'Je ne le lance plus de la partie'], 'Assaut et batterie te projette à coup sûr. Une fois parti, il ne lui reste que son A pour t’arrêter : surveille-le.'),
    q('x3', 'contres', 'Poppy est en face. À quoi fais-tu attention ?', ['Son E et son R interrompent mes canalisations', 'Elle soigne son équipe', 'Elle est invisible'], 'Les deux te poussent, donc les deux arrêtent ta canalisation. Près d’un mur, son E t’étourdit en plus.'),
    q('x4', 'contres', 'Yasuo pose son mur de vent. Lequel de tes sorts est bloqué ?', ['@spell/NunuE Rafale', '@spell/NunuR Zéro absolu', '@spell/NunuQ Voracité'], 'Le mur arrête les projectiles : tes boules de neige du E. L’ult est une zone, elle passe.'),
    gen('ultcut'), gen('spellname')] },
  { t: 'Connaître les sorts', theory: [
    { h: 'Un champion à la fois', b: 'Personne n’apprend 173 champions d’un coup. Retiens <b>un sort par champion</b> : celui qui te tue ou qui t’arrête. Le reste viendra en jouant.' }],
    ex: [gen('spellowner'), gen('spellname'), gen('threat'), gen('spellowner'), gen('spellname'), gen('threat')] },
  { t: 'Compo complète', ex: [gen('dmgtype'), gen('build'), gen('ultcut'), gen('heal'), gen('boots'), gen('threat'), gen('build')] },
]},

{ id: 'vision', t: 'Vision et tracking', sub: 'Savoir où est l’autre jungler sans le voir', icon: '@item/2055', lessons: [
  { t: 'Suivre le jungler', theory: [
    { h: 'Il laisse des traces', b: 'Regarde qui arrive en retard sur sa lane au début : il a aidé son jungler. S’il a commencé en haut, il finira en bas, et inversement.' },
    { h: 'Compte ses sbires', b: 'Un camp vaut <b>4 CS</b>. À 24 CS, il a fait ses six camps. À 12 CS et déjà visible en lane, il a laissé la moitié de sa jungle.', i: '@ui/ping_enemychampsighted' }],
    ex: [gen('cs'), gen('cs'),
    q('v1', 'vision', 'Le top ennemi arrive en lane en retard. Où le jungler a-t-il commencé ?', ['En haut, donc il finira probablement en bas', 'En bas', 'Impossible à deviner'], 'Il a aidé au premier camp. Préviens ton bot : il sera visité vers 3:00.'),
    scene('v2', 'vision', 'Vi vient d’apparaître top. Tu es en bas de ta jungle.', ['5:40', 'PV 80 %', 'Drake vivant', 'Bot : vague qui avance'], [['Nunu', 'a', 8300, 3500], ['Vi', 'e', 2000, 11500], ['Ashe', 'a', 12000, 1900], ['Jinx', 'e', 13500, 3900]], [
      ['Drake tout de suite', 2, 'Elle est à l’opposé de la map et ton bot peut bouger. C’est exactement le moment.'],
      ['Je vais aider le top', 0, 'Tu arrives après le combat, et tu donnes le drake.'],
      ['Je vole ses camps du bas', 1, 'Bien aussi, mais le drake vaut plus et il est libre maintenant.']])] },
  { t: 'Où poser ses balises', theory: [
    { h: 'Une balise répond à une question', b: '« Est-ce que Vi vient en bas ? » → rivière du bas. Avant de poser, dis-toi la question. Si tu n’en as pas, garde la balise.', i: '@item/3340' },
    { h: 'La rose à 75 PO', b: 'Achète une <b>balise de contrôle</b> à presque chaque retour. Dans la fosse ou à son entrée, 45 à 60 secondes avant l’objectif.', i: '@item/2055' }],
    ex: [
    place('v3', 'vision', 'Drake dans 50 s. Pose ta balise de contrôle pour préparer la fosse.', ['dragon', [10500, 5200], [9300, 5600]], 'Dans la fosse ou juste devant, côté rivière. Tu enlèves leur vision et tu vois qui approche.', { r: 1300, ward: 'pink' }),
    place('v4', 'vision', 'Ton top pousse sa vague. Où une balise le protège-t-elle du jungler ?', [[3000, 11300], [4400, 9600], [2500, 10400]], 'Dans la rivière du haut : c’est le passage obligé pour venir dans son dos.', { r: 1500, ward: 'green', tokens: [['Garen', 'a', 2200, 12600], ['Darius', 'e', 3500, 13500]] }),
    q('v5', 'vision', 'Ton équipe est en retard et se fait envahir. Où mets-tu tes balises ?', ['Aux entrées de ta propre jungle', 'Au fond de la jungle ennemie', 'Dans la fosse du Baron à 12 minutes'], 'Quand tu perds, tu éclaires ce que tu dois défendre. Quand tu gagnes, tu éclaires chez eux.'),
    q('v6', 'vision', 'Quand passes-tu au Brouilleur oraculaire ?', ['Après les premiers ganks, avant de préparer les objectifs', 'Jamais sur Nunu', 'À 25 minutes'], 'Il révèle les balises sur ta route. Un Nunu qu’on ne voit pas arriver est un autre champion.')] },
  { t: 'Épreuve du pisteur', ex: [gen('cs'), gen('scenario'), gen('camp'), gen('cs'), gen('respawn'), gen('scenario')] },
]},

{ id: 'macro', t: 'Gagner la partie', sub: 'Des combats, oui, mais pour quelque chose', icon: '@ui/icon_ui_nexus_minimap_v2', lessons: [
  { t: 'Le combat d’équipe', theory: [
    { h: 'Choisis ton rôle avant', b: 'Ton équipe a un engageur ? Garde ta boule pour <b>protéger ton carry</b>. Elle n’en a pas ? C’est toi qui ouvres, avec une boule pleine, de côté.' },
    { h: 'Zéro absolu n’a pas besoin de tuer', b: 'Lancé dans la fosse du drake ou dans un couloir, il interdit la zone pendant 3 secondes. Souvent, ça suffit pour l’objectif.', i: '@spell/NunuR' }],
    ex: [
    q('m1', 'macro', 'Où ton ult est-il le plus fort ?', ['Dans un couloir ou dans une fosse', 'Au milieu d’une lane ouverte', 'Dans ta fontaine'], 'Moins il y a de sorties, plus il y a de monde dedans à la fin.'),
    q('m2', 'macro', 'Ton équipe a Malphite et Leona. Ton rôle ?', ['Suivre leur engagement et canaliser sur les cibles déjà contrôlées', 'Engager avant eux', 'Rester derrière et ne rien faire'], 'Leurs contrôles gardent les cibles dans ta zone. L’ordre idéal : eux, puis toi.'),
    q('m3', 'macro', 'Zed saute sur ton tireur. Ta boule est prête.', ['Je la lance sur Zed, au contact du tireur', 'Je vais chercher leur mage au fond', 'Je continue le tank'], 'Protéger celui qui fait les dégâts gagne plus de combats qu’un bel engagement au mauvais moment.'),
    gen('ultcut'), gen('threat')] },
  { t: 'Convertir', theory: [
    { h: 'Après un combat gagné : le plus gros truc gratuit', b: 'Dans l’ordre : <b>Nexus ou inhibiteur</b> si c’est ouvert, <b>Baron</b>, <b>tour</b>, <b>drake</b>. Et seulement ensuite, les camps.' },
    { h: 'Regarde les temps de mort', b: 'Trois ennemis morts pendant 35 secondes : un Baron à quatre, c’est jouable. 12 secondes : une tour, puis on repart.' }],
    ex: [
    scene('m4', 'macro', 'Combat gagné au mid : 4 morts en face pour 35 s.', ['23:10', 'PV 55 %', 'Baron vivant', 'Châtiment prêt'], [['Nunu', 'a', 8200, 8000], ['Ahri', 'a', 7900, 7600], ['Ashe', 'a', 7600, 7900], ['Leona', 'a', 8400, 7600]], [
      ['Baron', 2, 'Un seul ennemi debout et ton Châtiment prêt. Le Baron ouvrira ensuite toute la map.'],
      ['Chacun rentre à la base', 0, 'Vous avez gagné le combat pour rien.'],
      ['Une tour mid', 1, 'Correct, mais avec 35 secondes vous pouvez viser plus gros.']]),
    scene('m5', 'macro', '21:00. Deux ennemis visibles bot, le jungler ennemi est mort.', ['21:00', 'PV 75 %', 'Baron vivant', 'Mid et top poussés'], [['Nunu', 'a', 5600, 9400], ['Garen', 'a', 4800, 9900], ['Ahri', 'a', 6300, 8600], ['Ashe', 'a', 6000, 9000], ['Jinx', 'e', 12800, 2600], ['Thresh', 'e', 12600, 2200]], [
      ['Baron, sans attendre', 2, 'Pas de Châtiment en face, deux joueurs à l’autre bout. C’est la définition d’un Baron gratuit.'],
      ['Je vais défendre bot', 0, 'Une tour contre un Baron : laisse-la.'],
      ['On cherche un combat mid', 1, 'Vous êtes en supériorité, mais le Baron ne se défend pas, lui.']]),
    q('m6', 'macro', 'Tu es en avance de 3 kills à 12:00. Quel est le meilleur usage ?', ['Drakes, tours et camps ennemis', 'Encore plus de kills', 'Attendre la fin de partie'], 'Une avance en kills fond. Une avance en tours reste.')] },
  { t: 'Partie perdue ?', theory: [
    { h: 'En argent, les parties se rendent', b: 'Les équipes en avance se dispersent et forcent. Ton travail : <b>rester en vie, nettoyer les vagues, attendre leur erreur</b> et avoir ton ult à ce moment-là.' },
    { h: 'Une partie = une leçon', b: 'À la fin, une seule question : « Quelle mort était évitable ? » Pas dix. Une.' }],
    ex: [
    multi('m7', 'macro', 'Tu es derrière. Que fais-tu ?', ['Je défends sous la tour avec mon ult', 'Je prends les camps sûrs', 'J’achète une balise de contrôle'], ['Je tente un vol de Baron seul contre cinq à chaque fois'], 'Voler avec Voracité et Châtiment est ta force, mais avec une boule pour entrer et une vraie chance, pas par désespoir.'),
    q('m8', 'macro', 'Ton équipe se dispute dans le tchat.', ['Je coupe le tchat et je joue avec les signaux', 'Je donne mon avis', 'Je quitte le groupe'], 'Le tchat n’a jamais nettoyé un camp. Les signaux suffisent.'),
    q('m9', 'macro', 'Tu perds deux parties de suite. La meilleure décision pour ton classement ?', ['M’arrêter là ou faire une pause', 'Relancer tout de suite', 'Changer de champion'], 'La troisième partie jouée énervé est la plus chère. Une leçon ici, puis on verra.'),
    gen('scenario'), gen('scenario')] },
  { t: 'Examen du yéti', ex: [gen('build'), gen('scenario'), gen('ultcut'), { type: 'smite', id: 'sm7', sk: 'obj', lvl: 5 }, gen('route'), gen('threat'), gen('objtime'), gen('scenario'), gen('boots'), { type: 'smite', id: 'sm8', sk: 'obj', lvl: 7 }] },
]},
];

// Effets d'objets rédigés d'après les descriptions officielles du patch.
export const ITEMFX = {
  6653: 'Tes sorts brûlent 2 % des PV max par seconde', 3742: 'Te déplacer charge ta prochaine attaque', 3065: 'Soins et boucliers reçus : +25 %',
  3075: 'Qui t’attaque subit des dégâts et 40 % d’Hémorragie', 3143: 'Critiques subis −30 %, ralentit autour de toi', 3110: 'Vitesse d’attaque des ennemis proches −20 %',
  2504: 'Un bouclier contre la magie après 15 s sans dégâts magiques', 3165: 'Tes dégâts magiques appliquent 40 % d’Hémorragie', 3157: 'Te rend intouchable (et immobile) 2,5 s',
  4401: 'Jusqu’à +70 de résistance magique en subissant de la magie', 3116: 'Tes sorts ralentissent de 30 %', 8020: 'Les ennemis proches subissent 12 % de magie en plus',
  3135: '40 % de pénétration magique', 6665: '+30 % de tes résistances bonus après 5 s de combat', 3089: 'Puissance totale +30 %', 3102: 'Bloque la prochaine compétence ennemie',
  3047: 'Attaques de base subies : −10 % de dégâts', 3111: '30 % de ténacité', 3026: 'Te fait revenir à la vie', 3153: 'Tape selon les PV actuels de la cible',
  3036: 'Jusqu’à +15 % de dégâts contre les gros PV', 6676: 'Exécute sous 5 % de PV', 3033: 'Les dégâts physiques appliquent 40 % d’Hémorragie', 6695: 'Réduit les boucliers de sa cible',
  3190: 'Donne un bouclier à toute l’équipe proche', 3222: 'Retire les contrôles d’un allié', 3109: 'Prend une partie des dégâts d’un allié', 3083: 'Régénère énormément hors combat',
  3139: 'S’active pour retirer les contrôles sur soi', 3814: 'Un bouclier antisorts pour assassins',
};

export const CODEX = [
  { t: 'Chronos', rows: [['@mob/blue Bleu, Rouge', '0:55, puis 5:00'], ['@mob/raptors Loups, Corbins', '0:55, puis 2:15'], ['@mob/gromp Gromp, Krugs', '1:07, puis 2:15'], ['@mob/crab Carapateur', '2:55, puis 2:30'], ['@mob/drake_fire Drake', '5:00, puis 5:00'], ['@mob/grub Larves (×3)', '8:00, parties à 14:45'], ['@mob/herald Héraut', '15:00, parti à 19:45'], ['@mob/baron Baron', '20:00, puis 6:00'], ['@mob/drake_elder Ancestral', '6:00 après l’Âme']] },
  { t: 'Drakes', head: ['Drake', 'Par drake', 'Âme'], rows: [['@mob/drake_fire Infernal', '+3 % AD et AP', 'Explosions sur tes coups'], ['@mob/drake_earth Montagne', '+5 % armure et RM', 'Bouclier après 5 s sans dégâts'], ['@mob/drake_water Océan', '2 % PV manquants / 5 s', 'Tes dégâts te soignent'], ['@mob/drake_air Nuages', '+5 % vitesse hors combat', '+15 % vitesse, 60 % après l’ult'], ['@mob/drake_hextech Hextech', '+5 accélération, +5 % VA', 'Éclairs qui ralentissent'], ['@mob/drake_chemtech Chimique', '+6 % ténacité et soins', '+13 % dégâts et résistance sous 50 % PV']] },
  { t: 'Voler un objectif', head: ['Rang de A', '+ 600', '+ 1000', '+ 1400'], rows: [['Rang 1 : 400', '1000', '1400', '1800'], ['Rang 2 : 600', '1200', '1600', '2000'], ['Rang 3 : 800', '1400', '1800', '2200'], ['Rang 4 : 1000', '1600', '2000', '2400'], ['Rang 5 : 1200', '1800', '2200', '2600']] },
  { t: 'Buffs', rows: [['@mob/baron Baron', '3 min, sbires renforcés, retour rapide'], ['@mob/drake_elder Ancestral', '2:30, exécute sous 20 % de PV'], ['@mob/grub Larve', 'Dégâts bruts sur les tours'], ['@mob/crab Carapateur', 'Vision et vitesse en rivière, 90 s']] },
];
