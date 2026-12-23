// Parcours par rôle. Nunu jungle garde son parcours écrit à la main ; les autres junglers en reçoivent une version sans yéti ;
// les lanes ont leurs propres cours. Chiffres : notes de patch 26.1 et wiki officiel.
import { G, ME, de } from './data.js';
import { q, multi, order, pairs, place, scene, gen, UNITS, SKILLS } from './content.js';
import { kitUnit, itemsUnit, contresUnit } from './kit.js';
const mini = (lvl, id) => ({ type: 'lasthit', id, sk: 'clear', lvl });
const U = id => UNITS.find(u => u.id === id), fromEx = id => UNITS.flatMap(u => u.lessons).flatMap(l => l.ex).find(e => e.id === id);

// Un exercice écrit pour Nunu, rejoué avec un autre champion : son pion change, et personne n'apparaît en double.
const ALT = { Vi: 'Sejuani', LeeSin: 'XinZhao', Darius: 'Sett', Garen: 'Ornn', Zed: 'Talon', Ahri: 'Syndra', Ashe: 'Sivir', Jinx: 'Tristana', Caitlyn: 'MissFortune', Fiora: 'Camille', Leona: 'Rell', Thresh: 'Nautilus', Malphite: 'Amumu', Elise: 'Nidalee', Shyvana: 'Diana', Yasuo: 'Yone', Ezreal: 'Jhin', Nami: 'Sona', Kaisa: 'Xayah', Rakan: 'Alistar', Shen: 'Urgot', Renekton: 'Aatrox', Orianna: 'Viktor', Syndra: 'Lissandra', Ornn: 'Sion', Lux: 'Xerath' };
function recast(x) {
  const id = ME.id, alt = ALT[id], name = G.champs[id].n;
  const w = v => { if (typeof v === 'string') { if (v === 'Nunu') return id; if (!alt || v.startsWith('@')) return v; return v === id ? alt : v.replace(new RegExp(`(^|[^A-Za-zÀ-ÿ])${name}(?![A-Za-zÀ-ÿ])`, 'g'), `$1${G.champs[alt].n}`); } if (Array.isArray(v)) return v.map(w); if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, y]) => [k, w(y)])); return v; };
  return w(x);
}

// Seules les situations avec des pions sont à rejouer : le reste du texte ne dépend pas du champion.
const play = u => ({ ...u, lessons: u.lessons.map(l => ({ ...l, ex: l.ex.map(e => e.type === 'scene' || e.type === 'place' ? recast(e) : e) })) });

/* ---------- jungle, version pour tous ---------- */
const JG = {
  'clear.2': { t: 'Nettoyer vite', theory: [
    { h: 'Ne reste jamais immobile entre deux camps', b: 'Garde ton sort de déplacement ou de zone pour <b>ouvrir le camp suivant</b>. Chaque seconde à marcher sans rien en récupération est une seconde perdue.', i: '@mob/wolves' }, ...U('clear').lessons[2].theory.slice(1)],
    ex: [q('c4g', 'clear', 'Il reste un petit loup à 10 % de PV. Où es-tu ?', ['Déjà en train de reculer vers le camp suivant en le frappant', 'Immobile, je finis proprement', 'Je le laisse, il ne compte pas'], 'Le camp te suit. Les dernières attaques se font sur le chemin, et tout le camp doit mourir pour lancer le chrono.'), fromEx('c5'),
      multi('c6g', 'clear', 'Qu’est-ce qui ralentit un clear ?', ['Finir un camp sans bouger', 'Garder tous ses sorts « pour un gank »', 'Traverser la map deux fois'], ['Reculer vers le camp suivant en tapant'], 'Fais ton premier clear cinq fois en outil d’entraînement avant de jouer : c’est le meilleur rapport temps / LP de ton rôle.'), gen('camp')] },
  'gank.1': { t: 'Trouver l’angle', theory: [U('gank').lessons[1].theory[0], { h: 'Évite la balise évidente', b: 'Le buisson de rivière est souvent éclairé. Passe par le triangle, ou arrive par derrière ta propre tour : on te voit moins venir.' }],
    ex: [{ ...fromEx('g5'), id: 'g5g', why: 'Entre lui et sa tour. S’il doit te traverser pour rentrer, n’importe quel ralentissement suffit.' }, fromEx('g6'),
      q('g7g', 'gank', 'Ta cible a encore une ruée. Tu fais quoi de ton meilleur contrôle ?', ['Je le garde jusqu’à ce qu’elle ait utilisé sa ruée', 'Je le lance tout de suite', 'Je ne m’en sers pas'], 'Marche vers elle, laisse ton allié commencer. Un contrôle dans le vide est un gank terminé.'),
      q('g8g', 'gank', 'Ton allié n’a pas vu que tu arrives. Que fais-tu d’abord ?', ['Un signal « En chemin »', 'J’écris dans le tchat', 'Rien, il verra bien'], 'Un seul signal, 3 secondes avant. C’est gratuit, et ça change la moitié de tes ganks.')] },
  'gank.2': { t: 'Savoir dire non', theory: [U('gank').lessons[2].theory[0], { h: 'Le contre-gank', b: 'Si tu sais où va l’autre jungler, attends-le. Ils ont déjà dépensé leurs contrôles et ton allié est déjà en combat : tu arrives au meilleur moment.' }],
    ex: [fromEx('g9'), q('g10g', 'gank', 'Tu vois leur jungler entrer dans la rivière vers ton bot. Tu es tout près, il ne t’a pas vu.', ['J’attends qu’il engage, puis j’arrive', 'J’y vais avant lui pour lui faire peur', 'Je prends ses camps en haut'], 'Le contre-gank transforme leur action en la tienne : trois cibles groupées, contrôles déjà utilisés.'), gen('ultback'), gen('threat')] },
  'smite.0': { t: 'Les paliers', theory: [U('smite').lessons[0].theory[0], { h: 'Compte ce que tu peux ajouter', b: 'Un sort instantané lancé avec ton Châtiment élargit ta fenêtre. Apprends <b>un seul chiffre</b> : les dégâts de ton meilleur sort sur un drake.' }, U('smite').lessons[0].theory[2]],
    ex: [gen('smitemath'), gen('smitemath'), q('s1g', 'obj', 'Les deux Châtiments font 1000. Le drake est à 1050 PV. Tu…', ['attends encore un instant', 'châties tout de suite', 'recules'], 'À 1050, ton Châtiment laisse 50 PV, et l’autre n’a plus qu’à finir. Sous 1000, le premier gagne.'),
      q('s2g', 'obj', 'Leur jungler est mort. Comment uses-tu ton Châtiment sur le drake ?', ['Tôt, pour le finir plus vite', 'Je le garde pour les derniers PV', 'Je ne l’utilise pas'], 'Personne ne peut te le voler. Plus vite c’est fini, moins tu risques d’être surpris.'), gen('smitemath')] },
  'smite.1': { t: 'Le duel', theory: [{ h: 'À toi de jouer', b: 'Le drake perd ses PV, le jungler d’en face guette. Châtie <b>dès que la barre passe sous ton chiffre</b>, pas avant. Ne le regarde pas lui : regarde la barre.' }], ex: U('smite').lessons[1].ex },
};
function jungle() {
  const V = Object.fromEntries(UNITS.map(u => [u.id, { ...u, lessons: u.lessons.map((l, i) => JG[`${u.id}.${i}`] || l) }]));
  V.gank = { ...V.gank, icon: '@mob/raptors', icons: ['@champ/Darius', '@item/3340', '@champ/LeeSin', '@champ/Jinx'], lessons: V.gank.lessons.map((l, i) => i ? l : { ...l, theory: [{ ...l.theory[0], h: 'Trois questions avant d’y aller' }, l.theory[1]], ex: l.ex.map(e => e.id === 'g1' ? { ...e, id: 'g1g', hud: ['4:10', 'Niveau 4', 'Sorts prêts'], opts: e.opts.map((o, k) => k ? o : [o[0], 2, 'Il est presque sous TA tour, sans ruée. C’est la cible idéale.']) } : e) }) };
  V.smite = { ...V.smite, sub: 'Le duel qui décide des objectifs' };
  const vis = { ...V.vision, lessons: V.vision.lessons.map((l, i) => i !== 1 ? l : { ...l, ex: l.ex.map(e => e.id === 'v6' ? q('v6g', 'vision', 'Quand passes-tu au Brouilleur oraculaire ?', ['Après les premiers ganks, avant de préparer les objectifs', 'Jamais', 'À 25 minutes'], 'Il révèle les balises sur ta route. Un jungler qu’on ne voit pas arriver est un autre champion.') : e) }) };
  return [kitUnit(), V.clear, V.tempo, V.gank, V.obj, V.smite, itemsUnit(), contresUnit(), vis, macro()].map(play);
}

/* ---------- lanes ---------- */
const VAGUE = { id: 'lane', t: 'La vague', sub: 'De l’or toutes les trente secondes', icon: '@item/1083', icons: ['@item/1083', '@item/3070', '@item/2003', '@item/1055'], lessons: [
  { t: 'Le dernier coup', theory: [
    { h: 'L’or va à celui qui achève', b: 'Frapper un sbire ne rapporte rien. <b>Donner le dernier coup</b> rapporte tout. Une quinzaine de sbires, c’est à peu près l’or d’un kill, sans prendre de risque.', i: '@item/1083' },
    { h: 'La première vague part à 0:30', b: 'Puis une toutes les <b>30 secondes</b>, 25 après 14:00. Un canon arrive à la 3e vague (1:30), puis une vague sur trois. Celui-là, ne le rate jamais.' },
    { h: 'Sous ta tour', b: 'Sbire de mêlée : <b>deux tirs de tour, puis toi</b>. Sbire mage : <b>toi, la tour, puis toi</b>. Au début, tes attaques sont trop faibles pour improviser.' }],
    ex: [q('w1', 'clear', 'Sous ta tour, un sbire de mêlée a tous ses PV. Tu frappes…', ['après deux tirs de la tour', 'avant la tour', 'après un seul tir'], 'Deux tirs de tour le laissent juste à portée d’une attaque.'),
      q('w2', 'clear', 'Et un sbire mage ?', ['Une fois, puis la tour, puis encore une fois', 'Après deux tirs de la tour', 'Jamais, il est perdu'], 'Le deuxième tir de tour le tuerait. Il faut l’affaiblir avant.'), mini(1, 'lh1'), gen('csmin'), mini(2, 'lh2')] },
  { t: 'Pousser, retenir, geler', theory: [
    { h: 'Pousser vite', b: 'Tu tues tout, aussi vite que possible. À faire quand tu veux <b>partir</b> : rentrer, bouger, prendre une plaque. L’ennemi reste coincé sous sa tour.' },
    { h: 'Pousser lentement', b: 'Tu ne prends que les derniers coups, avec un ou deux sbires de plus que lui. Ta vague grossit toute seule et finit par s’écraser en face. Parfait <b>avant un objectif</b>.' },
    { h: 'Geler', b: 'Tu gardes la vague juste devant ta tour, hors de sa portée, avec trois ou quatre sbires ennemis de plus. L’adversaire doit s’avancer loin de chez lui pour chaque pièce.' }],
    ex: [pairs('w3', 'clear', 'Relie ton intention à la bonne vague.', [['Je veux rentrer à la base', 'Pousser vite'], ['Objectif dans 90 secondes', 'Pousser lentement'], ['Je domine et j’ai peur du jungler', 'Geler']]),
      q('w4', 'clear', 'Comment casse-t-on un gel ennemi ?', ['En poussant toute la vague sous sa tour, avec de l’aide si besoin', 'En attendant', 'En changeant de lane pour de bon'], 'Une vague qui touche la tour repart dans l’autre sens. Seul et derrière, demande ton jungler.'),
      gen('lane'), q('w5', 'clear', 'Ta vague vient de s’écraser sur sa tour. Que va faire la prochaine ?', ['Revenir vers toi', 'Continuer à pousser', 'S’arrêter au milieu'], 'Ses sbires s’accumulent pendant que la tour mange les tiens. Tu peux donc rentrer sans perdre grand-chose.'), gen('lane')] },
  { t: 'Rentrer au bon moment', theory: [
    { h: 'La vague décide, pas tes PV', b: 'Le bon retour : vague <b>écrasée sous sa tour</b>, et assez d’or pour un vrai objet. Le mauvais : vague au milieu, 300 PO, parce que tu as eu peur.' },
    { h: 'Une plaque vaut 120 PO', b: 'Chaque tour en a cinq, et elles ne disparaissent plus à 14:00. Si l’ennemi meurt ou rentre et que ta vague est là, frappe la tour avant de partir.' }],
    ex: [gen('lane'), q('w6', 'clear', 'Tu as 40 % de PV, la vague est au milieu et tu as 350 PO.', ['Je reste prudent, je pousse la vague puis je rentre', 'Je rentre tout de suite', 'Je me bats'], 'Trente secondes de patience, et tu rentres sans perdre une vague.'),
      order('w7', 'clear', 'Remets un retour parfait dans l’ordre.', ['Pousser la vague sous sa tour', 'Reculer hors de vue', 'Rentrer et acheter', 'Revenir quand la vague arrive vers moi'], 'Le retour commence avant d’appuyer sur la touche : c’est la vague qui te l’offre.'), gen('csmin'), gen('lane')] },
  { t: 'Épreuve de la vague', ex: [mini(3, 'lh3'), gen('lane'), gen('csmin'), gen('lane'), mini(4, 'lh4'), gen('lane')] }] };

const TRADE = { id: 'trade', t: 'Les échanges', sub: 'Frapper quand il ne peut pas répondre', icon: '@item/3123', icons: ['@item/3123', '@summ/SummonerDot', '@item/3340', '@summ/SummonerFlash'], lessons: [
  { t: 'Le bon moment', theory: [
    { h: 'Attends son sort', b: 'Chaque champion a <b>un</b> sort qui fait peur. Quand il vient de le lancer, tu as plusieurs secondes où il ne peut pas répondre. C’est là que tu avances.' },
    { h: 'Frappe quand il vise un sbire', b: 'Pour prendre son dernier coup, il s’arrête et joue son attaque sur le sbire. Pendant ce temps, il ne te frappe pas.' },
    { h: 'Les sbires se battent aussi', b: 'Si tu attaques un champion, ses sbires te visent. Dans une grosse vague ennemie, un échange « gagné » se perd tout seul.' }],
    ex: [q('e1', 'gank', 'Quel est le meilleur moment pour frapper ton adversaire ?', ['Quand il s’avance pour un dernier coup', 'Quand il recule', 'Au milieu de sa grosse vague'], 'Il doit choisir : son or, ou te répondre.'),
      q('e2', 'gank', 'Sa vague a sept sbires, la tienne deux. Il est à 60 % de PV.', ['Je n’échange pas maintenant', 'J’y vais, il est bas', 'Je le poursuis'], 'Sept sbires au niveau 3 font plus mal que lui.'), gen('threat'), gen('ultback'),
      multi('e3', 'gank', 'Avant d’échanger, tu regardes…', ['si son sort important est disponible', 'la taille des deux vagues', 'où est leur jungler'], ['son score de la partie précédente'], 'Trois coups d’œil, une seconde.')] },
  { t: 'Niveaux 2, 3 et 6', theory: [
    { h: 'Le premier niveau 2 attaque', b: 'Il arrive au début de la <b>deuxième vague</b>. Un sort de plus que l’autre pendant quelques secondes : c’est souvent le premier vrai échange. Si c’est lui qui l’a, recule.' },
    { h: 'Le niveau 6', b: 'Un ultime contre rien, c’est la plus grosse différence de la lane. Compte : si tu y es avant, joue-le tout de suite. S’il y est avant toi, reste près de ta tour.' }],
    ex: [q('e4', 'gank', 'Il passe niveau 2 juste avant toi. Tu…', ['recules quelques secondes', 'avances pour l’impressionner', 'ne changes rien'], 'Il a deux sorts, tu en as un. Dans cinq secondes, vous serez à égalité.'),
      q('e5', 'gank', 'Tu passes niveau 6, lui est 5. Il a 65 % de PV.', ['Je cherche le combat maintenant', 'J’attends d’être sûr', 'Je rentre acheter'], 'Cet avantage dure une ou deux vagues. Après, il aura le sien.'), gen('ultback'), gen('own'), gen('ultback')] },
  { t: 'Ne pas mourir au gank', theory: [
    { h: 'Pas de vision, pas de poussée', b: 'La plupart des morts en lane arrivent quand on est <b>avancé, sans balise et sans info</b>. Change une seule des trois choses et le gank échoue.' },
    { h: 'Regarde la mini-carte à chaque dernier coup', b: 'Un regard par sbire. Si leur jungler n’est nulle part, imagine-le de ton côté.' }],
    ex: [gen('ward'), gen('lane'), q('e6', 'gank', 'Le jungler ennemi débarque et tu ne peux pas fuir. Tu vises…', ['celui qui a le moins de PV, pour échanger une vie', 'le jungler, quoi qu’il arrive', 'personne'], 'Une mort contre une mort, ce n’est pas une défaite. Mais appelle ton jungler à l’opposé.'), gen('cs'), gen('lane')] },
  { t: 'Épreuve des échanges', ex: [gen('lane'), gen('threat'), gen('ultback'), gen('lane'), gen('matchup'), gen('ultback')] }] };

const DUO = { id: 'duo', t: 'Le deux contre deux', sub: 'Une lane qui se gagne à deux', icon: '@champ/Thresh', icons: ['@champ/Leona', '@champ/Lulu', '@item/2055', '@champ/Caitlyn'], lessons: [
  { t: 'Le premier niveau 2', theory: [
    { h: 'La course', b: 'Vous partagez l’expérience : le niveau 2 vient au début de la <b>deuxième vague</b>, pour les deux en même temps. Le duo qui pousse la première vague y arrive en premier, et c’est lui qui attaque.' },
    { h: 'Si vous êtes en retard', b: 'Reculez <b>avant</b> qu’ils y soient. Cinq secondes de recul évitent la moitié des morts de début de lane.' }],
    ex: [q('d1', 'gank', 'Les deux camps ont poussé pareil, mais il leur manque un sbire pour le niveau 2, à vous trois.', ['On recule tout de suite', 'On avance pour les en empêcher', 'On ne change rien'], 'Ils auront deux sorts chacun contre un pour vous.'),
      gen('threat'), q('d2', 'gank', 'Ton équipier engage alors que tu es loin derrière à prendre un sbire.', ['J’avance avec lui, ou je lui signale de reculer', 'Je finis tranquillement ma vague', 'Je l’insulte dans le tchat'], 'Un combat à un contre deux est perdu. Vous y allez ensemble ou pas du tout.'), gen('ultback'), gen('lane')] },
  { t: 'Trois types de lane', theory: [
    { h: 'Engager', b: 'Leona, Nautilus, Rell : ils veulent <b>un seul long combat</b>. Reste derrière tes sbires face aux crochets, et punis-les quand ils ratent.', i: '@champ/Leona' },
    { h: 'Harceler', b: 'Zyra, Xerath, Brand : ils frappent de loin et sont fragiles. Il faut <b>leur sauter dessus</b> ou esquiver et tenir.', i: '@champ/Zyra' },
    { h: 'Protéger', b: 'Lulu, Milio, Soraka : ils gagnent les combats longs. Il faut <b>tuer vite</b> ou faire partir leurs boucliers d’abord.', i: '@champ/Lulu' }],
    ex: [pairs('d3', 'gank', 'Relie chaque support à son style.', [['@champ/Nautilus Nautilus', 'Engager'], ['@champ/Xerath Xerath', 'Harceler'], ['@champ/Milio Milio', 'Protéger']]),
      q('d4', 'gank', 'Blitzcrank est en face. Où te places-tu ?', ['Derrière mes sbires, jamais dans un couloir libre', 'Devant, pour lui faire peur', 'Dans le buisson, seul'], 'Son crochet s’arrête sur la première cible. Un sbire entre vous deux suffit.'),
      q('d5', 'gank', 'Leur crochet vient de rater. Tu as…', ['plusieurs secondes pour avancer et frapper', 'intérêt à reculer', 'rien à faire de particulier'], 'C’était leur seule façon de t’attraper. Jusqu’à son retour, la lane est à vous.'), gen('threat'), gen('heal')] },
  { t: 'Ne pas mourir au gank', theory: TRADE.lessons[2].theory, ex: [gen('ward'), gen('lane'), q('d6', 'gank', 'Vous poussez fort et leur jungler a disparu depuis 30 secondes.', ['Une balise en rivière, ou on arrête de pousser', 'On continue, tant pis', 'On se sépare'], 'Avancé, sans balise, sans info : enlève au moins un des trois.'), gen('cs'), gen('lane')] },
  { t: 'Épreuve du duo', ex: [gen('lane'), gen('threat'), gen('ultback'), gen('lane'), gen('matchup'), gen('lane')] }] };

const SOLOQ = {
  top: { id: 'top', t: 'L’île du haut', sub: 'Seul au monde, sauf au bon moment', icon: '@champ/Fiora', icons: ['@item/3181', '@summ/SummonerTeleport', '@mob/grub', '@champ/Camille'], lessons: [
    { t: 'Ta quête', theory: [
      { h: 'Niveau maximum 20', b: 'La quête du top se remplit surtout en restant sur ta lane : sbires, plaques, tours. Elle débloque le <b>niveau 20</b> et plus d’expérience. Quitter ta lane pour rien la ralentit.' },
      { h: 'Et la Téléportation', b: 'Quête finie : tu reçois une Téléportation si tu n’en avais pas ; sinon la tienne te donne un bouclier à l’arrivée. Tout top peut donc rejoindre un combat.', i: '@summ/SummonerTeleport' }],
      ex: [q('p1', 'macro', 'Que débloque la quête du top ?', ['Le niveau 20 et plus d’expérience', 'Des bottes de rang 3', 'Des balises moins chères'], 'Les bottes de rang 3, c’est le mid. Les balises, c’est le support.'),
        q('p2', 'macro', 'Qu’est-ce qui fait avancer ta quête le plus sûrement ?', ['Prendre mes sbires et taper la tour, sur ma lane', 'Rôder au mid sans arrêt', 'Attendre dans ma jungle'], 'Les sbires et les bâtiments comptent double au top.'), gen('lane'), gen('matchup')] },
    { t: 'Se téléporter', theory: [
      { h: 'Un billet pour un combat', b: 'La Téléportation prend <b>3 secondes</b> et revient en 5 minutes. Utilisée pour ne pas perdre deux sbires, elle manquera au drake.', i: '@summ/SummonerTeleport' },
      { h: 'Avant de partir', b: 'Trois conditions : ta vague est poussée, tu arrives <b>derrière eux ou sur le côté</b>, et ton équipe est encore vivante.' }],
      ex: [gen('objlane'), q('p3', 'macro', 'Drake dans 40 secondes, ta Téléportation est prête. Où dois-tu être ?', ['Sur ma lane, vague poussée', 'Déjà dans la fosse', 'À la base'], 'Leur top doit répondre à ta vague. Toi, tu arrives quand même.'),
        q('p4', 'macro', 'Ton bot perd un combat à deux contre quatre. Tu te téléportes ?', ['Non, ils seront morts avant que j’arrive', 'Oui, toujours', 'Oui, pour récupérer les sbires'], 'Trois secondes de canalisation plus le trajet : si le combat est perdu, prends une tour en haut.'), gen('objlane')] },
    { t: 'Pousser seul', theory: [
      { h: 'Le but n’est pas la tour', b: 'Le but est d’obliger <b>deux joueurs</b> à venir te chercher. Pendant ce temps, ton équipe joue à quatre contre trois ailleurs.', i: '@item/3181' },
      { h: 'La règle des disparus', b: 'Compte les ennemis visibles. Si <b>trois ou plus</b> ont disparu, tu recules, même si la tour est presque tombée.' }],
      ex: [scene('p5', 'macro', 'Tu pousses en bas. Trois ennemis viennent de disparaître de la mini-carte.', ['24:30', 'PV 80 %', 'Tour ennemie : 25 %', 'Téléportation prête'], [['Nunu', 'a', 13000, 5200], ['Orianna', 'a', 6800, 7000], ['Ezreal', 'a', 6300, 6600], ['Kaisa', 'e', 8300, 8200]], [['Je recule, puis je rejoins ou je pousse ailleurs', 2, 'Trois absents, c’est trois qui viennent sur toi. Et ton équipe a le champ libre : signale-le.'], ['Je finis la tour', 0, 'Une tour contre ta mort et un Baron : très mauvais échange.'], ['Je me téléporte au mid', 1, 'Possible si le combat commence. Sinon, tu as dépensé ta Téléportation pour rien.']]),
        q('p6', 'macro', 'Deux ennemis viennent défendre contre toi seul. Pour ton équipe, c’est…', ['une bonne nouvelle : elle doit agir tout de suite', 'une mauvaise nouvelle', 'sans importance'], 'Cinq moins deux, il en reste trois. Baron, tour ou drake, maintenant.'), gen('objlane'), gen('ward')] },
    { t: 'Épreuve du top', ex: [gen('lane'), gen('objlane'), mini(5, 'lh5t'), gen('ultback'), gen('objlane'), gen('matchup')] }] },
  mid: { id: 'mid', t: 'Le centre de la map', sub: 'Tu touches à tout, à condition de pousser d’abord', icon: '@champ/TwistedFate', icons: ['@champ/Ahri', '@item/3158', '@champ/TwistedFate', '@champ/Syndra'], lessons: [
    { t: 'La priorité', theory: [
      { h: 'Celui qui pousse bouge en premier', b: 'Vague poussée : tu as une vingtaine de secondes libres, lui est sous sa tour. C’est ça, <b>avoir la priorité</b>. Ton jungler en a besoin pour chaque Carapateur et chaque drake.' },
      { h: 'Sans priorité', b: 'Ne pars pas quand même. Signale à ton jungler que tu ne peux pas suivre : c’est aussi une information.' }],
      ex: [q('z1', 'gank', 'Ton jungler se bat pour le Carapateur. Ta vague est sous TA tour.', ['Je lui signale que je ne peux pas venir', 'J’y vais en laissant trois vagues', 'Je ne dis rien'], 'Celui d’en face arrivera avant toi. Un signal évite deux morts.'),
        q('z2', 'gank', 'Tu viens d’écraser ta vague sous sa tour. Tu as…', ['du temps libre : balise, plaque ou visite sur une autre lane', 'intérêt à rester planté là', 'le devoir de rentrer'], 'La vague est la clé de tes déplacements.'), gen('lane'), gen('lane')] },
    { t: 'Ta quête', theory: [
      { h: 'Des bottes de rang 3', b: 'La quête du mid avance avec tes sbires, tes dégâts aux champions et les objectifs. Elle améliore tes bottes au <b>rang 3</b>.', i: '@item/3158' },
      { h: 'Un retour en 4 secondes', b: 'Toutes les 5 minutes, ton rappel prend moitié moins de temps, et chaque élimination le recharge plus vite. Rentre plus souvent, sois partout.' }],
      ex: [q('z3', 'macro', 'Que donne la quête du mid ?', ['Des bottes de rang 3 et un rappel rapide', 'Le niveau 20', 'Un septième objet'], 'Le niveau 20, c’est le top. Le septième emplacement, c’est le bot.'), gen('csmin'), gen('objlane'), gen('ultback')] },
    { t: 'Aider les autres lanes', theory: [
      { h: 'Quand partir', b: 'Vague poussée, cible <b>avancée</b>, allié capable de suivre. Les trois mêmes questions qu’un jungler, plus une : combien de sbires je perds ?' },
      { h: 'Un déplacement raté coûte une vague', b: 'Si rien ne se passe en arrivant, repars aussitôt. Attendre dans un buisson coûte la vague suivante.' }],
      ex: [scene('z4', 'gank', 'Ta vague est écrasée sous sa tour. Où vas-tu ?', ['8:20', 'PV 85 %', 'Niveau 7', 'Ultime prêt'], [['Nunu', 'a', 8200, 7700], ['Ezreal', 'a', 10900, 1500], ['Nami', 'a', 10500, 1900], ['Kaisa', 'e', 12000, 1900], ['Rakan', 'e', 11800, 2500], ['Shen', 'a', 1300, 9600], ['Renekton', 'e', 3700, 13600]], [['En bas : ils sont avancés loin de leur tour', 2, 'Deux cibles à longue distance de chez elles, et deux alliés pour suivre.'], ['En haut : Renekton est près de sa tour', 0, 'Deux pas et il est à l’abri. Tu perds une vague pour rien.'], ['Je reste et je frappe la tour', 1, 'Une plaque est un gain sûr. Mais là, le bot est une occasion en or.']]),
        q('z5', 'gank', 'Tu arrives en bas, ils ont déjà reculé.', ['Je pose une balise et je rentre au mid', 'J’attends 30 secondes dans le buisson', 'Je prends la vague de mon tireur'], 'La balise rentabilise le trajet. Attendre double la perte.'), gen('ward'), gen('ultback')] },
    { t: 'Épreuve du mid', ex: [gen('lane'), gen('objlane'), mini(5, 'lh5m'), gen('ultback'), gen('ward'), gen('lane')] }] },
  adc: { id: 'adc', t: 'Rester en vie', sub: 'Un tireur mort fait zéro dégât', icon: '@champ/Jinx', icons: ['@champ/Jinx', '@item/3006', '@item/3031', '@champ/Zed'], lessons: [
    { t: 'Attaquer et bouger', theory: [
      { h: 'Un pas entre deux attaques', b: 'Entre deux tirs, ton champion ne fait rien : utilise ce temps pour <b>marcher</b>. Clic d’attaque, clic de déplacement, clic d’attaque. En avant pour poursuivre, en arrière pour fuir.' },
      { h: 'Ta portée est ta vie', b: 'Reste à ta distance maximale. Si tu peux toucher leur mage, lui aussi peut te toucher : demande-toi si ça vaut le coup.' }],
      ex: [q('a1', 'nunu', 'Pourquoi bouger entre deux attaques ?', ['Le temps mort entre deux tirs ne coûte rien à utiliser', 'Pour attaquer plus vite', 'Pour gagner de l’or'], 'Bien fait, tu ne perds aucune attaque et tu esquives des sorts.'),
        q('a2', 'nunu', 'Un combattant te court dessus. Tu…', ['tires en reculant', 'cours sans tirer', 'restes sur place pour tirer plus'], 'Chaque attaque en reculant est gratuite tant qu’il ne t’a pas rejoint.'), mini(4, 'lha1'), gen('own')] },
    { t: 'Ta quête', theory: [
      { h: 'Un septième objet', b: 'La quête du bot avance vite avec tes sbires. À la fin : de l’or tout de suite, plus d’or sur <b>chaque sbire et chaque élimination</b>, et tes bottes passent dans un emplacement à part.', i: '@item/3006' },
      { h: 'Donc, farme', b: 'Personne ne profite plus que toi d’une partie longue. Huit sbires par minute valent mieux qu’un combat au hasard.' }],
      ex: [q('a3', 'macro', 'Que change la quête du bot pour ton inventaire ?', ['Les bottes ont leur propre emplacement : un objet de plus', 'Les balises sont gratuites', 'Rien'], 'Six vrais objets, plus les bottes.'), gen('csmin'), gen('csmin'), gen('objlane')] },
    { t: 'Le combat d’équipe', theory: [
      { h: 'Tape le plus proche sans danger', b: 'Oublie « il faut tuer leur tireur ». Ta cible est <b>celle que tu peux toucher sans mourir</b>, même si c’est le tank.' },
      { h: 'Arrive en dernier', b: 'Attends que leurs assassins et leurs gros contrôles soient partis sur quelqu’un d’autre. Trois secondes de patience, puis dix secondes de tir.', i: '@champ/Zed' }],
      ex: [scene('a4', 'macro', 'Combat au mid. Qui frappes-tu ?', ['26:00', 'PV 90 %', 'Zed : introuvable'], [['Nunu', 'a', 6500, 6300], ['Leona', 'a', 7400, 7400], ['Ornn', 'e', 7600, 7100], ['Caitlyn', 'e', 9600, 9200], ['Lux', 'e', 9200, 9500]], [['Ornn, juste devant moi', 2, 'Il est à portée et tu restes derrière Leona. Quand il tombe, la suite s’ouvre.'], ['Je contourne pour tuer Caitlyn', 0, 'Zed n’attend que ça.'], ['Je recule et j’attends', 1, 'Prudent avec un Zed invisible, mais ton équipe se bat sans tes dégâts.']]),
        q('a5', 'macro', 'Leur assassin a déjà utilisé son ult sur ton mid. Tu…', ['avances et tires à fond', 'restes caché', 'fuis'], 'La plus grosse menace est partie : c’est ta fenêtre.'), gen('threat'), gen('ultback')] },
    { t: 'Épreuve du tireur', ex: [mini(6, 'lha2'), gen('lane'), gen('threat'), gen('objlane'), gen('csmin'), gen('lane')] }] },
  support: { id: 'sup', t: 'Faire gagner les autres', sub: 'Le rôle qui voit tout', icon: '@champ/Thresh', icons: ['@item/3865', '@item/2055', '@champ/Bard', '@champ/Rell'], lessons: [
    { t: 'Ton travail en lane', theory: [
      { h: 'Les sbires sont à lui', b: 'Ton or vient de ton objet de support et du temps qui passe. Aide à pousser si vous voulez pousser, mais laisse <b>le dernier coup</b> à ton tireur.' },
      { h: 'Ta place change tout', b: 'À côté de tes sbires et un peu en avant : tu menaces. Derrière ton tireur : tu ne sers à rien. Le buisson est à celui qui y entre en premier.' }],
      ex: [q('u1', 'clear', 'Où te places-tu pendant que ton tireur prend ses sbires ?', ['Légèrement devant lui, sur le côté', 'Derrière lui', 'À l’autre bout de la lane'], 'Leur duo doit passer par toi pour l’atteindre. Ta position lui donne de la place.'),
        q('u2', 'clear', 'Un canon va mourir, ton tireur est rentré à la base.', ['Je le prends, sinon il est perdu pour tout le monde', 'Je le laisse mourir', 'Je le protège'], 'Quand ton tireur n’est pas là, l’or perdu n’aide personne.'), gen('lane'), gen('threat'), gen('lane')] },
    { t: 'La vision', theory: [
      { h: 'Ta quête : des balises à 40 PO', b: 'Une fois ton objet de support complet, les balises de contrôle coûtent <b>40 PO au lieu de 75</b> et se rangent dans un emplacement à part. Aie-en toujours une sur toi.', i: '@item/2055' },
      { h: 'Une minute avant', b: 'Éclaire la fosse <b>60 secondes avant</b> l’objectif, avec quelqu’un. Seul et en retard, tu n’es plus un support, tu es une cible.' },
      { h: 'Les cercles lumineux', b: 'Une balise posée sur un cercle de champignons lumineux voit <b>plus loin</b> pendant 45 secondes. Repère-les sur ton chemin.' }],
      ex: [gen('ward'), gen('ward'), q('u3', 'vision', 'Combien coûte une balise de contrôle quand ta quête est finie ?', ['40 PO', '75 PO', 'Elle est gratuite'], '40 au lieu de 75, et deux tiennent dans l’emplacement de quête.'), gen('ward'), gen('objlane')] },
    { t: 'Bouger, engager, protéger', theory: [
      { h: 'Quand quitter la lane', b: 'Quand la vague revient <b>vers votre tour</b> et que ton tireur est en sécurité, ou quand il rentre à la base. Jamais quand il est seul au milieu.' },
      { h: 'Engager ou protéger ?', b: 'Pose-toi la question avant le combat : <b>qui gagne si personne ne bouge ?</b> Si c’est vous, protège. Si c’est eux, engage.' }],
      ex: [scene('u4', 'gank', 'Ton tireur est rentré à la base, la vague est sous leur tour.', ['7:40', 'PV 85 %', 'Drake dans 50 s'], [['Nunu', 'a', 11600, 2400], ['Orianna', 'a', 6600, 6700], ['Syndra', 'e', 7700, 7900]], [['Je pose des balises en rivière, puis j’aide le mid', 2, 'Tu profites du trou : vision pour le drake et une visite au mid pendant que ton tireur achète.'], ['Je rentre avec lui, quoi qu’il arrive', 1, 'Bien si tu as besoin de PV ou d’or. Là, tu es en forme.'], ['Je reste seul contre eux deux', 0, 'Rien à protéger, tout à perdre.']]),
        q('u5', 'macro', 'Ton équipe est meilleure en fin de partie. Au combat, tu…', ['protèges et tu attends leur erreur', 'engages dès que possible', 'pars seul en face'], 'Le temps joue pour vous : c’est à eux de forcer.'), gen('lane'), gen('lane'), gen('threat')] },
    { t: 'Épreuve du support', ex: [gen('ward'), gen('lane'), gen('threat'), gen('objlane'), gen('ward'), gen('lane')] }] },
};
const bouger = { t: 'Bouger à temps', theory: [
  { h: 'Une vague, puis l’objectif', b: 'Une minute avant : pousse ta vague. Trente secondes avant : marche. L’ennemi doit alors choisir entre <b>ses sbires et le combat</b>.' },
  { h: 'Arriver en retard est pire que ne pas venir', b: 'S’ils sont déjà quatre dans la fosse et vous deux, prends autre chose tout de suite : une tour, une vague, des camps.' }], ex: [gen('objlane'), gen('objlane'), gen('objtime'), gen('objlane'), gen('objlane')] };
const FIGHT = {
  mage: ['Un sort par danger', 'Reste derrière ta ligne de front et lance ton gros sort quand ils sont <b>déjà bloqués</b> par un allié. Garde ton meilleur contrôle pour celui qui te saute dessus.', 'Un assassin rôde. Ton sort de contrôle est prêt.', ['Je le garde pour lui', 'Je le lance sur le tank', 'Je le lance pour voir'], 'Sans lui, il ne peut pas t’approcher. Une fois lancé ailleurs, tu es seul.'],
  tir: ['Frappe ce que tu peux toucher', 'Ta cible est la plus proche <b>sans danger</b>. Tu avances seulement quand leurs menaces sont mortes ou utilisées.', 'Leur tank est sur toi, leur carry est loin derrière.', ['Je tire sur le tank en reculant', 'Je traverse le combat vers le carry', 'J’arrête de tirer'], 'Dix secondes de tir sur un tank valent mieux que deux sur un carry avant de mourir.'],
  assassin: ['N’entre pas en premier', 'Attends que leurs contrôles soient partis, passe par le <b>côté</b>, tue une cible fragile et ressors.', 'Le combat commence. Leurs contrôles sont prêts.', ['J’attends trois secondes sur le côté', 'Je plonge tout de suite', 'Je tape leur tank'], 'Un assassin bloqué une seconde est un assassin mort.'],
  combattant: ['Par le côté, pas par devant', 'Laisse ton tank ouvrir, puis arrive sur le <b>flanc</b>. Si quelqu’un saute sur ton tireur, c’est peut-être toi son meilleur garde du corps.', 'Ton tank vient d’engager.', ['J’arrive par le côté sur leurs carries', 'Je reste derrière mon tireur sans rien faire', 'J’engage tout seul ailleurs'], 'Ils regardent ton tank. C’est le moment où personne ne te bloque.'],
  tank: ['Décide pour les autres', 'Si tu avances, ton équipe avance. Engage quand <b>elle est derrière toi</b> et que leurs carries sont mal placés. Sinon, tiens la place devant les tiens.', 'Belle occasion d’engager, mais tes carries sont encore à la base.', ['J’attends', 'J’y vais, l’occasion est trop belle', 'Je pars farmer'], 'Un engagement réussi sans dégâts derrière est un suicide bien exécuté.'],
  soutien: ['Un allié à garder en vie', 'Choisis <b>avant</b> le combat qui tu protèges : en général, celui qui fait le plus de dégâts. Tes sorts sont pour lui jusqu’à la fin.', 'Deux alliés sont en danger : ton tireur en avance et ton tank.', ['Je protège le tireur', 'Je protège le tank', 'Je me protège moi'], 'Le tank est fait pour encaisser. Le tireur est fait pour gagner le combat.'],
};
function macro() {
  const [h, b, qt, qo, qw] = FIGHT[ME.cls], M = U('macro'), [, conv, lost] = M.lessons, fix = s => s.replace(/Châtiment prêt/g, 'Châtiment allié prêt').replace('ton Châtiment allié prêt', 'votre Châtiment prêt'), jg = ME.role === 'jungle', dec = jg ? 'scenario' : 'objlane';
  const ex2 = jg ? conv.ex : conv.ex.map(e => e.type === 'scene' ? { ...e, hud: e.hud.map(fix), opts: e.opts.map(o => [o[0], o[1], o[2].replace('ton Châtiment prêt', 'votre Châtiment prêt')]) } : e);
  return { id: `mac-${ME.role}-${ME.cls}`, t: M.t, sub: M.sub, icon: M.icon, icons: [`@champ/${ME.id}`, '@mob/baron', '@item/3026', '@mob/drake_elder'], lessons: [
    { t: 'Le combat d’équipe', theory: [{ h, b, i: `@champ/${ME.id}` }, { h: 'Un combat sans objectif ne sert à rien', b: 'Avant de te battre, demande-toi ce que tu prendras <b>si tu gagnes</b>. Rien ? Alors farme et attends le prochain drake ou le Baron.' }],
      ex: [q('mc-' + ME.cls, 'macro', qt, qo, qw), q('mc-obj', 'macro', 'Il est 18:30, rien n’est vivant sur la map. Ils cherchent le combat.', ['On farme et on se place pour le prochain objectif', 'On se bat, pour l’honneur', 'On se sépare tous les cinq dans leur jungle'], 'Un combat gagné sans rien à prendre rapporte peu. Perdu, il coûte une tour.'), gen('threat'), gen('ultcut'), gen(dec)] },
    { ...conv, ex: ex2 },
    { ...lost, ex: [multi('m7g', 'macro', 'Tu es derrière. Que fais-tu ?', ['Je défends sous la tour', 'Je prends les ressources sûres', 'J’achète une balise de contrôle'], ['Je cherche un duel pour me refaire'], 'Derrière, un duel est presque toujours perdu. Le temps et leurs erreurs te ramènent dans la partie.'), ...lost.ex.slice(1, 3), gen(dec), gen(dec)] },
    { t: 'Examen final', ex: [gen('build'), gen(dec), gen('ultcut'), ME.role === 'jungle' ? { type: 'smite', id: 'sm7', sk: 'obj', lvl: 5 } : ME.role === 'support' ? gen('ward') : mini(6, 'lh7'), gen('own'), gen('threat'), gen('objtime'), gen(dec), gen('boots'), ME.role === 'jungle' ? { type: 'smite', id: 'sm8', sk: 'obj', lvl: 7 } : ME.role === 'support' ? gen('ward') : mini(8, 'lh8')] }] };
}
function lane() {
  const r = ME.role, bot = r === 'adc' || r === 'support', O = U('obj'), V = U('vision'), [v1, v2] = V.lessons, swap = l => ({ ...l, ex: l.ex.map(e => e.type === 'gen' && e.g === 'scenario' ? gen('objlane') : e) });
  const obj = { ...O, id: 'objl', icons: ['@mob/drake_water', '@mob/drake_fire', '@mob/herald', '@mob/baron'], lessons: [...O.lessons.slice(0, 3).map(swap), bouger] };
  const vis = { id: 'visl', t: 'Vision et danger', sub: 'Savoir où est leur jungler sans le voir', icon: V.icon, icons: ['@champ/Elise', '@item/2055', '@item/3364'], lessons: [
    { ...v1, ex: v1.ex.map(e => e.type === 'scene' ? gen('lane') : e.id === 'v1' ? { ...e, id: 'v1l', why: r === 'top' ? 'Il a aidé au premier camp. Le jungler finira de l’autre côté : tu es tranquille jusqu’à 3:00 environ.' : 'Il a aidé au premier camp. Vers 3:00, leur jungler sera probablement en bas.' } : e) },
    { ...v2, ex: v2.ex.filter(e => e.id !== 'v6').concat(gen('ward')) }, { t: 'Épreuve de la vision', ex: [gen('ward'), gen('cs'), gen('ward'), gen('lane'), gen('cs'), gen('ward')] }] };
  return [kitUnit(), ...(r === 'support' ? [] : [VAGUE]), bot ? DUO : TRADE, itemsUnit(), SOLOQ[r], obj, contresUnit(), vis, macro()].map(play);
}
// Le parcours du champion choisi, et les libellés du profil qui vont avec.
export function units() {
  const jg = ME.role === 'jungle';
  Object.assign(SKILLS, { nunu: `Maîtrise ${de(G.champs[ME.id].n)}`, clear: jg ? 'Clear et tempo' : ME.role === 'support' ? 'Présence en lane' : 'Vagues et derniers coups', gank: jg ? 'Ganks' : 'Échanges et danger' });
  return ME.yeti ? UNITS : jg ? jungle() : lane();
}
