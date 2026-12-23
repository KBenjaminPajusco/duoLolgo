// Page « Topo » : tout un champion en une minute.
import { G, META, ME, RUNE, ROLES, rolesOf, iconUrl, slot, spellOf } from './data.js';
import { classOf, NOMS } from './cls.js';
import { combosOf, maxOf, SUM } from './kit.js';
// Topo écrit à la main pour chaque champion : Id | l'idée en une phrase | forces | faiblesses (séparées par « ; »).
// Pas de chiffres ici : ils changent à chaque patch. Un nouveau champion est à ajouter (le test le réclame).
const T = `
Aatrox|Tu touches avec le bord de tes trois A et tu te soignes de tout ce que tu infliges.|Énorme soin en combat groupé;Fort dès le début de partie|Tout repose sur trois A lents et esquivables;Les effets anti-soin te coupent les jambes
Ahri|Un charme touché, et la cible prend tout. Ton ultime te laisse entrer et ressortir.|Très mobile avec l’ultime;Punit une cible isolée en un seul charme|Sans ultime, presque aucune fuite;Le charme est bloqué par les sbires
Akali|Tu entres, tu disparais dans ta fumée, et tu achèves la cible avec la deuxième partie de l’ultime.|Difficile à cibler dans la fumée;Excellente pour finir les cibles fragiles|Tes premiers niveaux sont pénibles;À court d’énergie, tu ne fais plus rien
Akshan|Tu harcèles à distance, tu te balances au grappin et tu ranimes tes alliés en tuant leur assassin.|Se déplace vite sur la carte, camouflé;Une vengeance peut retourner un combat|Fragile dès qu’on l’attrape;Le grappin s’arrête sur le premier champion touché
Alistar|Tu projettes toute l’équipe d’en face, puis tu encaisses à la place des autres.|Combo de contrôle quasi garanti une fois au contact;Ultime qui le rend très dur à tuer|Presque pas de dégâts;Doit aller au contact, donc craint le harcèlement
Ambessa|Chaque sort te donne une petite ruée : tu tournes autour de la cible sans jamais t’arrêter.|Très mobile au contact;Ultime qui attrape une cible au loin|Demande un bon rythme entre sorts et attaques;Souffre si on la contrôle au milieu de ses ruées
Amumu|Une bandelette, un ultime, et cinq ennemis ne bougent plus.|Un des meilleurs ultimes de combat groupé;Simple à prendre en main|Faible seul contre un duelliste;Ses bandelettes sont bloquées par les sbires
Anivia|Tu contrôles le terrain avec ton mur et ta tempête, et ton œuf te donne une seconde chance.|Coupe un passage avec son mur;Très forte pour défendre et nettoyer les vagues|Lente, sans ruée;A vite soif de mana au début
Annie|Tu comptes quatre sorts, le cinquième étourdit : Tibbers tombe, et c’est fini.|Dégâts instantanés très élevés;Étourdissement sans avoir besoin de viser|Portée courte pour une mage;Aucune mobilité
Aphelios|Cinq armes, deux à la fois : tes dégâts dépendent de la paire que tu as en main.|Dégâts énormes en combat groupé;S’adapte selon ses armes|Aucune ruée;Difficile : il faut prévoir l’ordre des armes
Ashe|Chaque attaque ralentit, et ta flèche étourdit à l’autre bout de la carte.|Lance un combat de très loin;Donne de la vision avec son faucon|Aucune ruée;Très vulnérable si un assassin l’atteint
AurelionSol|Tu ramasses de la poussière d’étoiles toute la partie, et tes zones finissent par couvrir l’écran.|Devient monstrueux en fin de partie;Souffle de feu continu, fort contre les gros PV|Faible au début;Un contrôle interrompt son souffle et son vol
Aurora|Tu maudis, tu rappelles les maléfices, et tu sautilles hors de portée.|Mobile et insaisissable;Ultime qui enferme le combat dans une zone|Ses sorts se jouent à moyenne portée;Le bond d’évasion a un long délai
Azir|Tes soldats de sable attaquent à ta place : tu frappes de loin sans t’exposer.|Dégâts continus à grande portée;Ultime qui repousse toute une équipe|Un des champions les plus difficiles;Fragile et faible en début de partie
Bard|Tu voyages, tu ramasses des carillons, et tu crées des occasions partout.|Se déplace partout grâce à ses tunnels;Ultime qui fige tout, alliés et ennemis|Laisse son tireur seul quand il voyage;Un mauvais ultime peut sauver l’ennemi
Belveth|Tu frappes très vite, tu gagnes des charges en tuant, et le Baron te transforme.|Dégâts continus sans limite;Excellente sur les objectifs|A besoin de temps pour monter en puissance;Craint les contrôles en chaîne
Blitzcrank|Un grappin réussi, un ennemi en moins.|Menace permanente avec son grappin;Son ultime réduit au silence et retire les boucliers|Grappin raté, longue attente;Bloqué par les sbires
Brand|Tu mets tout le monde en feu, et les flammes font le travail.|Dégâts de zone énormes en combat groupé;Brûle même les tanks|Aucune mobilité;Meurt en premier s’il est mal placé
Braum|Tu bloques les projectiles avec ton bouclier et tu protèges ton tireur.|Arrête les ultimes à projectile;Protège très bien au contact|Peu utile contre les champions sans projectile;Peu de dégâts
Briar|Tu te jettes dans la mêlée, incontrôlable, et tu te soignes en mordant.|Soin énorme en duel;Ultime qui la lance de très loin|En frénésie, tu ne la diriges plus;Un combat mal choisi, et pas de retour
Caitlyn|La plus longue portée des tireurs : tu poses des pièges et tu prends la tour.|Domine la voie dès le début;Très forte pour assiéger une tour|Creux en milieu de partie;Fragile si on passe sa portée
Camille|Tu te projettes depuis un mur sur une cible isolée, et ton ultime l’enferme avec toi.|Attrape une cible presque à coup sûr;Très forte seule sur un côté|Début de partie délicat;Moins à l’aise en combat groupé serré
Cassiopeia|Tu empoisonnes, puis tu enchaînes les crocs sans t’arrêter.|Dégâts continus parmi les plus élevés;Empêche les ruées dans son nuage|Portée courte;Aucune ruée
Chogath|Tu manges pour grandir : silence, projection, puis une bouchée qui exécute.|PV sans limite grâce à l’ultime;Contrôle de zone gênant|Lent et facile à esquiver;Se fait tourner autour par les champions mobiles
Corki|Tu arroses de près et tu harcèles de loin avec tes missiles.|Harcèle à distance sans arrêt;Ruée pour se replacer|Dépend beaucoup de ses premiers objets;La ruée sert à fuir ou à attaquer, pas les deux
Darius|Tu fais saigner cinq fois, puis ta guillotine tombe.|Domine presque tous les duels tôt;Son ultime peut se relancer à chaque élimination|Facile à garder à distance;Aucune ruée
Diana|Tu marques avec ta lune, tu te rues, et ton ultime ramène tout le monde à toi.|Combo de zone dévastateur;Nettoie très vite sa jungle|Doit entrer dans la mêlée pour exister;La ruée sans marque la laisse coincée
Draven|Rattrape tes haches : personne ne tape aussi fort au début.|Dégâts énormes dès le niveau 1;Transforme une avance en or|Les haches trahissent où il va;Très dur à jouer quand il est en retard
DrMundo|Tu avances, tu encaisses, et tu refuses de mourir.|Ignore le premier contrôle qui le touche;Régénère énormément avec l’ultime|L’anti-soin lui fait très mal;Peu de contrôle à offrir à l’équipe
Ekko|Tu entres, tu étourdis, et ton ultime te ramène en arrière si ça tourne mal.|Peut annuler une erreur;Combo explosif sur cible fragile|Zone étourdissante lente à se déclencher;Moins utile quand l’ultime manque
Elise|Humaine pour enfermer dans le cocon, araignée pour achever.|Parmi les meilleurs ganks tôt;Peut attaquer sous une tour en montant à son fil|Perd de sa force si la partie dure;Tout dépend du cocon, bloqué par les sbires
Evelynn|Invisible dès le niveau 6, tu charmes, tu exécutes, tu disparais.|Oblige l’ennemi à jouer dans la peur;Dégâts explosifs|Très faible avant le niveau 6;Les balises de contrôle gâchent son approche
Ezreal|Tu tires de loin, tu te téléportes, et tu ne te fais jamais attraper.|Un des tireurs les plus sûrs;Harcèle à grande portée|Si tu rates tes A, tu ne sers à rien;Lent à prendre les tours et les vagues
Fiddlesticks|Tu surgis de l’ombre avec ton ultime au milieu de cinq ennemis.|Ultime surprise qui gagne les combats;Nettoie plusieurs camps à la fois|Son ultime se canalise : une balise le révèle;Presque inutile sans lui
Fiora|Tu frappes les points faibles, tu pares le sort important, et personne ne te bat en duel.|Une des meilleures duellistes;Fait fondre les tanks|Peu à l’aise en combat groupé;Une parade ratée coûte cher
Fizz|Intouchable sur ton trident, tu lâches ton requin et tu sautes sur la cible.|Esquive un ultime entier avec son E;Tue une cible fragile en un combo|Début de voie difficile au contact;E utilisé, il est vulnérable
Galio|Tu provoques un groupe entier, et tu tombes du ciel pour sauver un allié.|Très solide contre les mages;Ultime utile à l’autre bout de la carte|Moins fort contre les dégâts physiques;Ses sorts se voient venir
Gangplank|Tes barils font exploser tout ce qui approche.|Dégâts de zone immenses en fin de partie;Ultime utilisable partout sur la carte|Difficile : il faut chronométrer les barils;Très faible au corps à corps au début
Garen|Tu cours, tu fais taire, tu tournes, et ton épée achève.|Simple et très fiable;Récupère ses PV hors combat|Facile à garder à distance;Prévisible : il doit te courir dessus
Gnar|Petit et agile à distance, puis énorme et brutal quand ta rage déborde.|Harcèle bien les corps à corps;Étourdit un groupe contre un mur|Dépend du moment où il se transforme;Fragile sous sa petite forme
Gragas|Tu bouscules, tu ralentis, et ton tonneau disperse l’équipe d’en face.|Très bon pour interrompre et séparer;Solide malgré ses dégâts|Un ultime mal placé sauve la cible;Sa charge s’arrête sur le premier ennemi
Graves|Un fusil à pompe : plus tu es près, plus ça fait mal.|Très solide pour un tireur;Nettoie vite sa jungle et vole celle d’en face|Peu de contrôle pour ganker;Portée courte
Gwen|Tes ciseaux coupent les gros PV, et ta brume te protège de tout ce qui est dehors.|Excellente contre les tanks;Intouchable de l’extérieur dans sa brume|Faible au début;Vulnérable si on entre dans sa brume
Hecarim|Tu prends ton élan et tu traverses l’équipe d’en face en l’effrayant.|Très rapide, ganks sur toute la carte;Nettoie très vite|Se fait arrêter net par un contrôle;Moins fort s’il ne prend pas d’avance
Heimerdinger|Tu installes tes tourelles et tu transformes la zone en forteresse.|Garde une voie mieux que personne;Punit ceux qui entrent dans sa zone|Aucune mobilité;Ses tourelles se détruisent facilement à distance
Hwei|Dix sorts, trois palettes : dégâts, utilité ou contrôle selon le besoin.|Grande portée et réponse à tout;Très fort en combat groupé|Difficile : beaucoup de combinaisons;Aucune ruée
Illaoi|Tes tentacules sortent des murs : l’ennemi qui reste sur place perd.|Gagne souvent à un contre deux;Très forte avec son ultime sur plusieurs cibles|Il suffit de sortir de sa zone;Tout dépend de l’âme attrapée avec E
Irelia|Tu sautes de sbire en sbire jusqu’à ta cible.|Très mobile quand il y a des sbires;Duel redoutable avec son passif au maximum|Demande de la précision;Sans charges ni sbires, elle perd
Ivern|Tu ne tapes pas tes camps, tu les libères, et tu protèges tes alliés.|Boucliers et buissons pour l’équipe;Aide à ganker avec sa racine|Seul, il ne tue personne;Dépend de ses alliés
Janna|Tu repousses tout ce qui approche de ton tireur.|Excellente pour couper une ruée;Rapide sur la carte|Très fragile;Peu de menace si son équipe est en retard
JarvanIV|Drapeau, ruée, projection, puis ton arène enferme la cible.|Ganks très forts dès le début;Isole une cible avec son ultime|Son arène peut aussi piéger ses alliés;S’essouffle en fin de partie
Jax|Tu sautes, tu esquives toutes les attaques, et tu deviens inarrêtable avec le temps.|Bat les champions à attaques de base;Très fort en fin de partie|Début de partie faible;Sensible aux mages et au harcèlement
Jayce|Canon à distance, marteau au contact : tu écrases la voie tôt.|Très fort en début de partie;Harcèle de loin avec son tir accéléré|Perd en puissance s’il ne prend pas d’avance;Fragile et exigeant
Jhin|Quatre balles, la quatrième fait très mal : tu joues au rythme de ton chargeur.|Très longue portée avec W et l’ultime;Dégâts élevés par balle|Doit recharger au mauvais moment;Aucune ruée
Jinx|Tu alternes minigun et lance-roquettes, et une élimination te rend intenable.|Une des meilleures en fin de partie;Un combat bien commencé s’enchaîne tout seul|Aucune ruée;Début de partie fragile
Kaisa|Tes attaques et tes alliés posent du plasma, puis ton ultime t’amène à la cible.|Bonne au contact comme à distance;Ses sorts évoluent avec ses objets|Portée d’attaque courte;Ultime risqué : il t’envoie dans le combat
Kalista|Tu sautes à chaque attaque et tu arraches toutes tes lances d’un coup.|Presque impossible à toucher;Très forte sur les objectifs|Dépend de son support lié;Beaucoup moins bonne quand on la ralentit
Karma|Bouclier, vitesse, orbe renforcé : tu domines la voie dès le niveau 1.|Harcèlement très fort au début;Accélère toute son équipe|Moins d’impact en fin de partie;Pas de vrai ultime décisif
Karthus|Tu infliges des dégâts même mort, et ton ultime touche tout le monde.|Ultime sur toute la carte;Dégâts continus énormes|Aucune mobilité;Ses A demandent de bien anticiper
Kassadin|Au niveau 6, tu commences à te téléporter, et plus personne ne te rattrape.|Une des meilleures mobilités du jeu;Très fort contre les mages|Avant le niveau 6, il souffre;Difficile contre les dégâts physiques
Katarina|Tu ramasses tes dagues, et chaque élimination te rend tes sorts.|Peut nettoyer un combat entier;Se déplace d’une cible à l’autre|Le moindre contrôle coupe son ultime;Peu utile quand l’équipe est en retard
Kayle|Tu survis au début, puis tu deviens la plus forte du jeu.|Fin de partie exceptionnelle;Rend un allié invulnérable avec l’ultime|Début de partie très faible;Fragile tant qu’elle n’a pas ses niveaux
Kayn|Tu passes à travers les murs, et tu choisis ta forme : Rhaast ou l’Assassin de l’ombre.|Ganks par des angles impossibles;S’adapte à l’équipe d’en face|Faible avant sa transformation;Mauvais choix de forme, partie difficile
Kennen|Tu entres dans la mêlée avec ton ultime et tu étourdis toute l’équipe.|Très bon ultime de combat groupé;Harcèle les corps à corps|Doit entrer dans la mêlée, donc fragile;Sans ultime, peu d’impact
Khazix|Tu chasses les cibles isolées et tu fais évoluer tes griffes.|Tue très vite une cible seule;Fuit et saute grâce à ses réinitialisations|Beaucoup moins fort contre un groupe serré;Peu utile quand il est en retard
Kindred|Tu marques tes proies, et ton ultime empêche tout le monde de mourir.|Monte en puissance à chaque marque;Ultime qui sauve toute une équipe|Doit voler des camps marqués, donc prendre des risques;Fragile
Kled|Sur ta monture tu charges, à pied tu te bats pour la récupérer.|Duels sauvages au début;Ultime qui amène toute l’équipe au combat|Très fragile à pied;Moins fort en fin de partie
KogMaw|Un canon immobile : protégé, tu fais fondre n’importe qui.|Détruit les tanks;Portée d’attaque augmentée par son W|Aucune ruée;A besoin d’une équipe qui le protège
KSante|Tank le jour, assassin avec l’ultime : tu arraches une cible à son équipe.|Très difficile à tuer;Isole un ennemi en le poussant dans un mur|Difficile à bien jouer;Perd ses résistances pendant l’ultime
Leblanc|Tu te rues, tu exploses la cible, et tu reviens à ta place.|Très mobile, échanges presque gratuits;Tue une cible fragile en une seconde|Nettoie mal les vagues au début;Faible contre les tanks
LeeSin|Tu touches ton A, tu suis, et tu expulses la bonne cible vers ton équipe.|Un des plus forts en début de partie;Très mobile avec des alliés ou des balises|Perd en puissance avec le temps;Difficile à maîtriser
Leona|Tu fonces, tu bloques une cible, et ton équipe la tue.|Énormément de contrôle;Très solide quand elle entre|Une fois partie, pas de retour;Peu utile si personne ne suit
Lillia|Tu cours de plus en plus vite en tapant, puis tu endors tout le monde.|Très rapide, difficile à attraper;Endort plusieurs ennemis avec l’ultime|Fragile si on la bloque;Dépend beaucoup de ses charges de vitesse
Lissandra|Tu gèles une cible sur place, ou toi-même si tout va mal.|Contrôle très fiable;Peut se rendre intouchable avec l’ultime|Portée plutôt courte;Moins de dégâts en fin de partie
Locke|Tu poses tes clous, tu te téléportes sur la cible, et ton artefact l’exécute.|Exécute les ennemis bas en PV;Mobile et rapide une fois lancé|Son W lui coûte des PV;Pas de vrai contrôle dans son kit
Lucian|Un sort, deux balles : tu te rues, tu tires, tu recommences.|Très fort en début de partie;Dégâts rapides et mobiles|Portée courte pour un tireur;S’essouffle en fin de partie
Lulu|Tu grandis ton allié et tu transformes l’assassin en petite bête.|Une des meilleures pour protéger un tireur;Annule une ruée avec W ou l’ultime|Dépend de la qualité de ses alliés;Fragile
Lux|Tu immobilises de très loin, puis ton rayon finit.|Très grande portée;Combo mortel sur une cible fragile|Aucune ruée;Si le A rate, elle est exposée
Malphite|Un ultime, cinq ennemis en l’air.|Ultime presque impossible à éviter;Très solide contre les dégâts physiques|Faible contre les mages;Entre deux ultimes, peu d’impact
Malzahar|Tu poses ta peste sur la vague, et ton ultime bloque une cible à coup sûr.|Contrôle garanti sur une cible;Nettoie les vagues sans effort|Immobile pendant son ultime;Fragile et sans ruée
Maokai|Tu enracines, tu occupes les buissons avec tes pousses, et ta vague d’arbres avance.|Beaucoup de contrôle;Donne de la vision et protège les buissons|Peu de menace seul;Son ultime est lent à arriver
MasterYi|Tu attends que les contrôles partent, puis tu découpes tout le monde.|Nettoie un combat avec ses réinitialisations;Disparaît pendant son A|Un contrôle bien placé et il meurt;Début de partie moyen
Mel|Tu accumules des marques à distance, et ton W renvoie les projectiles.|Renvoie des sorts décisifs;Longue portée et exécution|Fragile, presque aucune mobilité;Son W a un long délai de récupération
Milio|Tu soignes, tu protèges, et tu allonges la portée de ton tireur.|Ultime qui retire les contrôles à toute l’équipe;Très bon avec un tireur à attaques rapides|Très peu de menace seul;Fragile
MissFortune|Un ricochet, une zone, puis une pluie de balles.|Dégâts énormes en combat groupé;Simple et forte en voie|Un contrôle coupe son ultime;Aucune ruée
MonkeyKing|Un clone, une ruée, et ton bâton projette tout le monde.|Projette un groupe deux fois avec l’ultime;Trompe l’ennemi avec son clone|Faible si on l’esquive au départ;Peu à l’aise de loin
Mordekaiser|Tu emmènes une cible dans ton royaume, et vous réglez ça à deux.|Retire le meilleur ennemi du combat;Très fort sur la durée|Lent et facile à garder à distance;Son E, qui attire les ennemis, se voit venir
Morgana|Tu immobilises longtemps, et ton bouclier noir bloque les contrôles.|Bouclier qui annule un contrôle ennemi;Racine très longue|Racine lente, bloquée par les sbires;Peu mobile
Naafiri|Ta meute chasse avec toi : tu fonces sur une cible et vous la dévorez.|Simple et très efficace contre les cibles fragiles;Peut éviter un sort avec son W|Sa meute meurt vite face aux dégâts de zone;Peu de contrôle
Nami|Tu soignes, tu renforces, et ta bulle étourdit.|Très bonne en voie avec un tireur;Vague qui lance ou arrête un combat|Bulle lente et esquivable;Fragile
Nasus|Tu achèves des sbires avec ton A, et un jour un seul coup suffit.|Puissance sans limite dans le temps;Ralentit énormément une cible|Début de partie très passif;Facile à tenir à distance
Nautilus|Une ancre, une immobilisation à chaque première attaque : la cible ne bouge plus.|Un des meilleurs pour lancer un combat;Ultime qui suit sa cible|Une ancre ratée l’expose;Peu de dégâts en fin de partie
Neeko|Tu te déguises, tu enracines, et ton ultime surgit de nulle part.|Surprend avec ses déguisements;Très bon ultime de zone|Aucune vraie ruée;Le déguisement ne trompe pas les joueurs attentifs
Nidalee|Une lance touchée de loin, puis tu bondis en couguar.|Très rapide et agressive au début;Lance qui fait très mal de loin|Peu utile en fin de partie;Pas de vrai contrôle
Nilah|Une tireuse au fouet : tu entres dans la mêlée et tu esquives les attaques.|Esquive toutes les attaques de base avec son W;Très forte au milieu d’un groupe|Portée très courte;Début de voie difficile contre les longues portées
Nocturne|Tu éteins la lumière et tu fonces sur une cible.|Ultime qui rapproche de très loin;Bloque un sort avec son bouclier|Avant le niveau 6, ganks moyens;Seul au milieu de l’équipe ennemie après l’ultime
Nunu|Ta boule de neige ouvre les ganks et ta Voracité sécurise les objectifs.|Excellent pour voler un drake ou un Baron;Rapide sur toute la carte|Un contrôle dur coupe son ultime;Boule de neige facile à esquiver si on la voit venir
Olaf|Avec ton ultime, plus rien ne peut t’arrêter.|Insensible aux contrôles pendant l’ultime;Plus il est bas, plus il frappe vite|Se fait garder à distance;Perd en force si la partie dure
Orianna|Ta boule fait tout : tu la places, et ton ultime attire tout le monde.|Un des meilleurs ultimes de combat groupé;Dégâts de zone à distance|Aucune ruée;Sa valeur dépend du placement de la boule
Ornn|Tu forges pour ton équipe et ton bélier ouvre les combats.|Améliore les objets de ses alliés;Très gros contrôle de zone|Peu de dégâts seul en fin de partie;Ses sorts se voient venir
Pantheon|Tu bondis avec un étourdissement garanti, et tu tombes du ciel sur une autre voie.|Très fort en début de partie;Bloque les dégâts de face avec son bouclier|S’essouffle en fin de partie;Ultime lent à atterrir
Poppy|Tu empêches les ruées et tu écrases les gens contre les murs.|Très forte contre les champions à ruée;Écarte un ennemi d’un coup de marteau|Moins utile contre une équipe sans ruée;Son étourdissement a besoin d’un mur
Pyke|Tu accroches, tu disparais, et ton ultime exécute en partageant l’or.|Exécute en chaîne;Régénère à l’abri des regards|Très fragile, ne gagne pas de PV avec ses objets;Peu utile quand l’équipe est en retard
Qiyana|Tu prends l’élément autour de toi, et ton ultime étourdit le long des murs.|Combo explosif;Ultime dévastateur près d’un mur ou de la rivière|Moins forte en terrain ouvert;Difficile à maîtriser
Quinn|Tu harcèles, tu recules d’un bond, et tu survoles la carte.|Très rapide entre les voies;Pénible pour les corps à corps|Fragile;Peu d’impact en combat groupé
Rakan|Tu entres, tu charmes, tu projettes, et tu reviens près d’un allié.|Entrée très rapide sur plusieurs ennemis;Mobile, surtout avec Xayah|Fragile une fois ses ruées utilisées;Peu de dégâts
Rammus|Tu roules, tu provoques, et le tireur se tue sur ton armure.|Arrive très vite pour ganker;Terrible contre les dégâts physiques|Faible contre les mages;Peu de dégâts sur la durée
RekSai|Sous terre tu sens les pas, en surface tu projettes.|Ganks très forts tôt;Se déplace par ses tunnels|Perd en puissance avec le temps;Peu d’aide en combat groupé
Rell|Tu sautes de ton cheval sur un groupe et ton ultime les colle ensemble.|Énorme contrôle de zone;Brise les boucliers|À pied, elle est lente;Une fois entrée, pas de retour
Renata|Tu ranimes un allié mourant, et ton ultime fait s’attaquer les ennemis entre eux.|Ultime redoutable contre les tireurs;Peut sauver un allié qui allait mourir|Peu mobile;Ses sorts sont lents
Renekton|Tu gères ta rage et tu écrases la voie avant que les autres ne soient prêts.|Très fort en début de partie;Étourdissement qui ne se rate presque pas|S’essouffle avec le temps;Dépend de sa rage pour bien jouer
Rengar|Caché dans un buisson, tu bondis sur le tireur.|Tue une cible fragile presque d’un coup;Ultime qui traque|Très dépendant des buissons;Peu utile quand il est en retard
Riven|Trois A, des ruées, des attaques entre chaque : tout est dans le rythme.|Très mobile, dégâts élevés;Aucun coût en mana|Difficile à maîtriser;Souffre des contrôles et des longues portées
Rumble|Tu chauffes juste assez, et ton tapis de missiles coupe le combat en deux.|Ultime de zone énorme;Dégâts continus très forts tôt|En surchauffe, il ne peut plus lancer de sorts;Aucune ruée
Ryze|Tu enchaînes tes sorts très vite, et ton portail déplace toute l’équipe.|Dégâts continus élevés;Déplace son équipe avec l’ultime|Portée courte pour un mage;Aucune ruée
Samira|Tu varies tes coups jusqu’à la note S, puis tu tournes au milieu de tout le monde.|Peut gagner un combat seule;Bloque les projectiles avec son W|Un contrôle dur coupe son ultime;Doit aller au contact
Sejuani|Tu charges sur ton sanglier et ton ultime gèle une cible de loin.|Très bon contrôle;Solide, très utile avec des alliés au corps à corps|Peu de dégâts seule;Lente à nettoyer au début
Senna|Tu ramasses des âmes : ta portée grandit toute la partie.|Portée immense en fin de partie;Soigne et protège à distance|Fragile et lente;Aucune ruée
Seraphine|Tes sorts sonnent double, et ton ultime traverse toute l’équipe.|Ultime qui s’allonge sur chaque champion touché;Soigne et protège un groupe|Aucune ruée;Peu forte seule
Sett|Tu encaisses, puis tu rends tout d’un coup de poing.|Dégâts bruts énormes avec son W;Retourne un combat en écrasant leur tank|Aucune ruée;Son W se voit venir et s’esquive
Shaco|Tu surgis dans le dos, tu poses des boîtes, et ton clone brouille tout.|Très bon pour surprendre tôt;Rend l’ennemi paranoïaque|Peu utile en combat groupé;Fragile
Shen|Tu gagnes ta voie calmement, et tu te téléportes pour sauver un allié.|Présent partout avec son ultime;Bloque les attaques de base dans sa zone|Nettoie lentement les vagues;Peu de dégâts
Shyvana|Tu amasses des écailles, tu deviens dragon, et tu plonges dans le tas.|Combat très bien sur les objectifs;Transformation puissante en combat groupé|Sans sa forme de dragon, elle atteint mal ses cibles;Peu de ganks avant l’ultime
Singed|Ne le poursuis pas : ton poison fait le travail pendant que tu cours.|Punit ceux qui le poursuivent;Désorganise une équipe entière|Peu de portée;Il suffit de ne pas le suivre
Sion|Tu charges une hache énorme, tu fonces à travers la carte, et tu te bats même mort.|PV sans limite;Excellent pour détruire des tours|Coup chargé facile à esquiver;Lent et prévisible
Sivir|Ton boomerang nettoie tout et ton ultime accélère l’équipe.|Nettoie les vagues très vite;Bloque un sort avec son bouclier|Portée courte pour une tireuse;Aucune ruée
Skarner|Tu écrases un ennemi contre un mur et tu en emportes jusqu’à trois.|Ultime qui traîne plusieurs ennemis;Traverse les murs pour ganker|Son E se voit venir;Dépend beaucoup de son ultime
Smolder|Tu accumules des charges, et ton A finit par exécuter tout le monde.|Fin de partie très forte;Passe au-dessus des murs en volant|Faible au début;Fragile tant qu’il n’a pas ses charges
Sona|Tu joues tes auras sans t’arrêter, et ton ultime fige un groupe.|Soigne, protège et accélère tout le groupe;Forte quand la partie dure|Très fragile;Aucune ruée
Soraka|Tu soignes les autres en donnant tes propres PV.|Meilleur soin direct du jeu;Son silence coupe les lanceurs de sorts|L’anti-soin réduit tout son travail;Meurt en premier si on l’atteint
Swain|Tu attires une cible, tu lances ton ultime, et tu vides tout le monde autour.|Très résistant pendant l’ultime;Puissant en combat groupé serré|Aucune ruée;Facile à fuir, et sensible à l’anti-soin
Sylas|Tu voles l’ultime d’en face et tu l’utilises mieux qu’eux.|Fort contre les équipes à gros ultimes;Soin élevé quand il est bas|Dépend des ultimes adverses;Doit rester au contact
Syndra|Tu entasses tes sphères, tu étourdis, et ton ultime les envoie toutes sur une cible.|Très gros dégâts sur une cible;Monte en puissance en ramassant des éclats|Aucune ruée;Vulnérable quand l’étourdissement est parti
TahmKench|Tu avales un allié pour le sauver, ou un ennemi pour l’isoler.|Énorme quantité de PV;Sauve un allié en l’avalant|Lent, facile à garder à distance;Sa langue rate souvent contre les champions mobiles
Taliyah|Tu bouscules la cible sur tes rochers, et ton mur coupe la carte.|Se déplace vite vers les autres voies;Punit les ruées avec son E|Fragile;Sans son W, facile à attraper
Talon|Tu sautes par-dessus les murs et tu fais saigner.|Arrive vite sur les autres voies;Tue une cible fragile avant qu’elle ne réagisse|Difficile contre les champions solides;Peu utile en combat groupé frontal
Taric|Tu étourdis en ligne avec ton allié, et ton ultime rend l’équipe invulnérable.|Ultime qui gagne un combat entier;Très fort avec un allié au corps à corps|Très courte portée;Ultime à lancer en avance
Teemo|Tu aveugles, tu empoisonnes, et tes champignons occupent toute la carte.|Terrible contre les champions à attaques de base;Contrôle les objectifs avec ses pièges|Très fragile;Peu d’aide en combat groupé direct
Thresh|Tu accroches, tu ramènes, et ta lanterne sauve un allié.|Répond à toutes les situations;Sa lanterne sort un allié du danger|Crochet difficile à toucher;Moins solide que les autres tanks
Tristana|Tu sautes dessus, tu poses ta bombe, et une élimination te rend ton saut.|Détruit les tours très vite;Portée qui grandit avec ses niveaux|Sauter dedans, c’est s’exposer;Peu de choses à offrir quand elle est en retard
Trundle|Tu voles les résistances du tank et tu lui bloques la route avec ta colonne.|Très fort contre les tanks;Solide en duel|Facile à garder à distance;Peu de contrôle
Tryndamere|Tu refuses de mourir pendant l’ultime, et tu détruis le côté de la carte.|Redoutable seul sur un côté;Survit plusieurs secondes quoi qu’il arrive|Un contrôle pendant l’ultime le gâche;Peu utile en combat groupé
TwistedFate|Une carte dorée étourdit, et ton ultime t’amène derrière la cible.|Arrive presque partout avec l’ultime;Étourdissement qui ne se rate pas|Aucune ruée hors de l’ultime;Fragile
Twitch|Tu arrives invisible et tu tires à travers toute l’équipe.|Surprend avec son camouflage;Dégâts énormes en ligne avec l’ultime|Très fragile;Aucune ruée
Udyr|Quatre postures, pas d’ultime classique : tu cours, tu étourdis, tu frappes.|Rapide et solide;Nettoie très bien sa jungle|Doit tout faire au contact;Facile à garder à distance
Urgot|Tu tires en marchant, et ton ultime achève la cible en effrayant les autres.|Très fort sur la durée au contact;Exécution qui fait fuir un groupe|Lent;Ses jambes ont chacune un délai avant de retirer
Varus|Tu tires de très loin ou tu t’arrêtes pour enchaîner les attaques, selon ton build.|Longue portée avec son A;Ultime qui enchaîne plusieurs ennemis|Aucune ruée;Fragile
Vayne|Trois attaques, un gros coup : aucun tank ne te résiste.|Fait fondre les tanks;Excellente en fin de partie|Portée courte;Début de voie difficile
Veigar|Tu amasses de la puissance sans fin, et ta cage retient tout le monde.|Puissance sans limite;Cage redoutable dans un couloir|Lent, aucune ruée;Début de partie fragile
Velkoz|Tu tires des rayons de très loin, et tes dégâts deviennent bruts.|Très grande portée;Fait mal même aux tanks|Aucune ruée;Un contrôle coupe son ultime
Vex|Tu punis ceux qui sautent : ils ont peur, et tu les achèves.|Très forte contre les champions à ruée;Effraie un groupe entier|Moins utile contre une équipe sans ruée;Fragile une fois l’ultime relancé
Vi|Tu charges ton poing, et ton ultime attrape une cible sans qu’elle puisse fuir.|Attrape une cible à coup sûr;Simple et efficace en gank|Une fois partie, elle est au milieu d’eux;Moins forte en retard
Viego|Tu prends possession des ennemis morts et tu enchaînes les éliminations.|Peut nettoyer un combat;S’approche camouflé dans la brume|Dépend de la première élimination;Plutôt fragile
Viktor|Ton rayon balaie la voie, et chaque amélioration te rend plus fort.|Très bon en combat groupé;Nettoie vite les vagues|Aucune ruée;Début de partie modeste
Vladimir|Tu te soignes avec leur sang, tu te caches dans ta flaque, et tu exploses en fin de partie.|Très fort en fin de partie;Intouchable dans sa flaque|Début de partie faible;Sensible à l’anti-soin
Volibear|Tu cours, tu étourdis, tu mords deux fois, et ton ultime éteint une tour.|Peut attaquer sous une tour;Très solide en duel|Facile à garder à distance;Peu de portée
Warwick|Tu sens le sang, tu accélères, et tu te soignes en mordant.|Très bon en duel, surtout quand il est bas;Rapide vers les ennemis blessés|L’anti-soin lui fait mal;Ultime raté, gank raté
Xayah|Tu sèmes des plumes, puis tu les rappelles pour enraciner.|Se rend intouchable avec l’ultime;Très forte quand on lui saute dessus|Portée moyenne;Son contrôle demande de bien placer ses plumes
Xerath|Tu tires de plus loin que tout le monde.|La plus grande portée des mages;Harcèle sans se mettre en danger|Aucune ruée;Meurt si on l’atteint
XinZhao|Tu charges, tu projettes à la troisième attaque, et ton ultime écarte les autres.|Très fort en début de partie;Bloque les attaques lointaines avec l’ultime|S’essouffle avec le temps;Peut se retrouver seul après sa charge
Yasuo|Tu glisses entre les sbires, tu prépares ta tornade, et ton mur bloque les projectiles.|Très mobile dans une vague;Mur de vent qui annule des ultimes|Fragile au début;Son ultime a besoin d’une projection
Yone|Tu sors de ton corps, tu frappes, puis tu reviens.|Entre et ressort sans risque avec son E;Ultime de zone puissant|Début de partie délicat;Vulnérable quand le retour est prévisible
Yorick|Tes goules et ta Vierge de la Brume poussent la voie sans toi.|Un des meilleurs pour détruire des tours;Emprisonne avec son mur|Faible si on tue ses goules;Peu à l’aise en combat groupé
Yunara|Tu frappes tout un groupe à la fois, et ta transe améliore tous tes sorts.|Ses attaques rebondissent en combat groupé;Gagne une ruée pendant l’ultime|Hors transe, pas de ruée;Aucun contrôle dur
Yuumi|Accrochée à un allié, tu le soignes et tu le rends meilleur.|Presque intouchable une fois accrochée;Très forte avec un allié solide|Dépend entièrement de cet allié;Voie faible
Zaahen|Tu accumules de la détermination en frappant, et tu peux revenir à la vie au maximum.|Se soigne et tient très longtemps;Résurrection en plein combat|Doit frapper longtemps pour être fort;Facile à garder à distance au début
Zac|Tu te catapultes depuis l’autre bout de la jungle.|Ganks de très loin par-dessus les murs;Se soigne en ramassant ses morceaux|Un contrôle arrête sa charge;Ses morceaux peuvent être écrasés
Zed|Deux ombres, trois shurikens, et la marque explose.|Tue une cible fragile très vite;Entre et ressort grâce aux ombres|Un Sablier de Zhonya annule son plan;Faible contre les tanks
Zeri|Ton tir est un sort : tu cours, tu glisses, tu tires sans t’arrêter.|Très rapide en combat groupé;Passe les murs avec son E|Portée courte;Début de partie faible
Ziggs|Des bombes partout, et les tours tombent.|Détruit les tours comme personne;Harcèle de loin|Fragile;Ses bombes s’esquivent
Zilean|Deux bombes étourdissent, et ton ultime ramène un allié à la vie.|Sauve le meilleur joueur de l’équipe;Accélère ou ralentit énormément|Peu de menace seul;Fragile
Zoe|Une bulle endort, et ton étoile frappe d’autant plus qu’elle vient de loin.|Dégâts énormes de très loin;Vole des sorts d’invocateur|Bulle et étoile bloquées par les sbires;Fragile, et l’ultime la ramène au même endroit
Zyra|Tes plantes attaquent, tes racines retiennent, et ton ultime projette.|Très bons dégâts de zone;Contrôle fort autour d’un objectif|Aucune mobilité;Ses plantes sont faciles à détruire`;
export const TOPO = Object.fromEntries(T.trim().split('\n').map(l => { const [id, s, f, w] = l.split('|'); return [id, { s, f: f.split(';'), w: w.split(';') }]; }));

const GENRE = { mage: 'Puissance : des objets de mage pour des sorts qui font mal.', tir: 'Dégâts à l’attaque : tes objets renforcent tes tirs, combat après combat.', assassin: 'Létalité : tuer une cible fragile avant qu’elle ne réponde.', combattant: 'Combattant : des dégâts et des PV, pour tenir le duel.', tank: 'Tank : des PV et des résistances, pour encaisser à la place des autres.', soutien: 'Soutien : des objets peu chers qui aident surtout tes alliés.' };
const DMG = { P: 'Dégâts physiques', M: 'Dégâts magiques', X: 'Dégâts mixtes' }, n1 = x => String(x).replace('.', ',');
// Première phrase d'une description, coupée proprement
export const court = d => { d = d.replace(/%i:\w+%\s*/g, ''); let s = ''; for (const p of d.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/)) { if (s && (s.length >= 90 || s.length + p.length > 188)) break; s += (s ? ' ' : '') + p; } return s.length > 190 ? s.slice(0, 180).replace(/[\s,;:]+\S*$/, '') + '…' : s; };
export function topoHtml(id, role) {
  const c = G.champs[id], m = META.c[id][role], t = TOPO[id], cls = classOf(m), max = maxOf(id, m), cb = combosOf(id, m, role), I = i => G.items[i], key = RUNE[m.runes[1][0]];
  const ref = k => (k === 'P' ? 'passive/' : 'spell/') + spellOf(id, k).i.replace('.png', ''), its = l => `<div class="its5">${l.map(i => `<figure><img src="${iconUrl('item/' + i)}" alt=""><figcaption>${I(i).n}</figcaption></figure>`).join('<i>›</i>')}</div>`;
  const cd = k => { const v = spellOf(id, k).cd; if (k === 'P' || !/^[\d./]+$/.test(v) || v === '0') return ''; const a = v.split('/'); return a.length > 1 && a[0] !== a.at(-1) ? `${n1(a[0])} à ${n1(a.at(-1))} s` : +a[0] < 1 ? '' : n1(a[0]) + ' s'; };
  const li = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`, duel = l => `<div class="duels">${l.map(x => `<a href="#/topo/${x[0]}" title="${G.champs[x[0]].n}"><img src="${iconUrl('champ/' + x[0])}" alt=""><span>${G.champs[x[0]].n}<small>${x[1]} %</small></span></a>`).join('')}</div>`;
  const start = [...new Set(m.start[0])].filter(I), late = m.late.map(x => x[0][0]).filter((i, n, a) => I(i) && !m.core[0].slice(0, 3).includes(i) && a.indexOf(i) === n).slice(0, 3), sums = m.spells[0].map(x => SUM[x]).filter(Boolean);
  return `<section class="card wide tete"><img src="${iconUrl('champ/' + id)}" alt=""><div><h1>${c.n}</h1><p class="lead">${t.s}</p><div class="hud"><span>${ROLES[role]}</span>${NOMS[cls] === ROLES[role].toLowerCase() ? '' : `<span>${NOMS[cls][0].toUpperCase() + NOMS[cls].slice(1)}</span>`}<span>${DMG[c.dmg]}</span><span>${c.r < 300 ? 'Corps à corps' : 'À distance'}</span></div></div></section>
  <section class="card"><h3>Points forts</h3>${li(t.f)}${m.good.length ? `<h4>Ses meilleurs duels</h4>${duel(m.good)}` : ''}</section>
  <section class="card faible"><h3>Faiblesses</h3>${li(t.w)}${m.bad.length ? `<h4>Ses pires duels</h4>${duel(m.bad)}` : ''}</section>
  <section class="card"><h3>Les sorts</h3>${['P', 'Q', 'W', 'E', 'R'].map(k => `<div class="line"><span class="tk"><img src="${iconUrl(ref(k))}" alt=""><kbd>${k === 'P' ? 'P' : slot(k)}</kbd></span><div><b>${spellOf(id, k).n}</b> <small>${k === 'P' ? 'passif' : cd(k)}</small><p>${court(spellOf(id, k).d)}</p></div></div>`).join('')}</section>
  <section class="card"><h3>Ordre et combos</h3>${max ? `<p>À monter : <b>${max.map(slot).join(', puis ')}</b>${max.includes('R') ? '' : ', et l’ultime dès qu’il est disponible'}.</p>` : id === 'Aphelios' ? '<p>Aphelios n’a pas de sorts à monter : il améliore ses statistiques.</p>' : ''}${cb.length ? cb.map(o => `<div class="cbo">${o.map(k => k === 'A' ? '<span class="aa">Attaque</span>' : `<span class="tk"><img src="${iconUrl(ref(k))}" alt="${spellOf(id, k).n}"><kbd>${slot(k)}</kbd></span>`).join('<i>›</i>')}</div>`).join('') : '<p>Pas d’enchaînement type relevé : commence par les sorts un par un.</p>'}
  <h3>Runes et sorts</h3><div class="line"><img src="${iconUrl('rune/' + key)}" alt=""><div><b>${G.runes[key].n}</b><p>${m.runes[1].slice(1).map(x => G.runes[RUNE[x]].n).join(', ')}. En secondaire : ${m.runes[3].map(x => G.runes[RUNE[x]].n).join(', ')}.</p></div></div><div class="row">${sums.map(x => `<span class="cell"><img class="ti" src="${iconUrl('summ/' + x[0])}" alt="">${x[1]}</span>`).join('')}</div></section>
  <section class="card wide"><h3>Le build conseillé</h3><p>${GENRE[cls]}</p><div class="blds"><div><h4>Au départ</h4>${its(start)}</div><div><h4>Les bottes</h4>${its([m.boots[0][0]])}</div><div><h4>Les trois premiers objets</h4>${its(m.core[0].slice(0, 3))}</div>${late.length ? `<div><h4>Ensuite, au choix</h4>${its(late).replaceAll('<i>›</i>', '')}</div>` : ''}</div>${m.core[1] < 300 ? '<p><small>Build relevé sur peu de parties : prends-le comme une piste.</small></p>' : ''}</section>`;
}
export const topoRole = (id, r) => META.c[id][r] ? r : id === ME.id ? ME.role : rolesOf(id)[0];
