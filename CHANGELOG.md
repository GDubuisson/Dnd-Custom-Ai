# Changelog

Toutes les modifications notables de ce projet sont documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/),
et ce projet suit le [Semantic Versioning](https://semver.org/lang/fr/).

## [1.40.0] - 2026-12-03

**Chargement du monde plus rapide côté MJ.**
- Le contenu de référence (compendiums et Items du monde importés) n'est plus entièrement
  resynchronisé à chaque chargement, mais seulement quand il a changé : au premier chargement qui
  suit une mise à jour du système, ou par la macro « Importer le contenu du système », qui fait
  toujours tout. Entre deux mises à jour, le chargement ne fait que recréer une entrée supprimée.
  Mesuré sur le monde de test : l'import du chargement passe d'environ 2,1 s à 0,12 s.
- Conséquence : entre deux mises à jour, une modification faite à la main sur un objet, un sort ou
  un adversaire de référence n'est plus écrasée à chaque chargement. Elle l'est toujours à la
  mise à jour suivante ou par la macro ; dupliquer et renommer reste le moyen de personnaliser.
- La resynchronisation complète elle-même passe d'environ 2,1 s à 0,77 s : les 271 fiches du
  bestiaire ne sont plus chargées qu'une fois au lieu de trois.
- Guide du MJ, page « Fonctionnement technique », mis à jour en conséquence.

## [1.39.4] - 2026-12-03

**Outillage : analyse statique du code avec ESLint (développement uniquement).**
- `eslint.config.js` + `npm run lint` (environ 3 s sur tout le dépôt) : signale un import oublié,
  un nom inconnu ou mal orthographié, une variable inutilisée. Lancé avant chaque commit (husky)
  et en CI, avant `npm test`.
- Les globaux Foundry admis forment une liste explicite de 18 noms (`game`, `ui`, `Actor`…) : une
  faute de frappe reste signalée. Les globaux du navigateur au nom trop courant (`name`, `event`,
  `status`…) sont exclus, pour qu'ils ne masquent pas une variable non déclarée. ESLint ne
  vérifie jamais une méthode de l'API Foundry : ce rôle reste aux tests E2E.
- Première passe : aucune remontée dans le code du système. 18 remontées dans les tests, toutes
  du code mort (variables, aides et imports inutilisés dans 15 specs Cypress, un global implicite
  dans un test visuel), retiré. Aucune fuite de nettoyage derrière ces variables : vérifié, et
  les 14 specs touchées repassent au vert (106/106).
- Dépendances de développement ajoutées : `eslint`, `@eslint/js`, `globals`. Aucun changement
  dans le système livré.

## [1.39.3] - 2026-12-03

**Outillage de test : plus aucun script npm ne détruit le conteneur Foundry.**
- `docker:down` et `test:e2e:full` supprimés : ils lançaient `docker compose down`, qui recrée le
  conteneur et invalide la signature de licence Foundry. À la place, `docker:stop` et
  `docker:start` arrêtent et relancent l'instance sans la détruire.
- Dépendance de développement `wait-on` retirée (elle ne servait qu'à `test:e2e:full`).
- README et `tests/README.md` à jour. Aucun changement dans le système livré.

## [1.39.2] - 2026-12-03

**Alignement sur le doc MJ 99 révisé : le retour touche le monde entier à la fois.**
- Journal « Les phases du retour » : le retour ne part plus des sites brisés ; chaque phase touche
  le monde entier à la fois (doc MJ §17).
- Journal des sites de pierre, Velencia : la bride d'Estevan faiblit selon le nombre de pierres qui
  ne sont plus actives (brisées ou absorbées), et non selon leur portée ; la fin « Le sceau tient »
  le dit aussi (doc MJ §16).
- « Les prières contournent Estevan » : même règle, c'est le nombre de pierres inactives qui compte
  (doc MJ §18).
- Homme-lézard : il se reforme dans tous les marais, la Sümpfenmark comme les autres, et non plus
  d'abord à la Sümpfenmark. La fiche du compendium « Adversaires » est mise à jour au chargement.

## [1.39.1] - 2026-12-03

**Alignement sur le lore fusionné (docs 00, 07, 99).**
- Journal des sites de pierre, Velencia, fin « Le sceau tient » : seules les prières qui passent
  par Estevan restent bridées ; celles qui trouvent d'autres oreilles par les pierres déjà brisées
  lui échappent (doc MJ §16).
- Vérifié sans changement : les Cycles de Qasirah calculés par le système concordent avec le doc 00
  corrigé (l'an 887 s'ouvre à la fin du Cycle 768, le Cycle 769 commence le 19 Bergerie 887, le
  Cycle 770 le 8 Bergerie 888) ; le plafond en phase 4 tant que le sceau de Velencia tient est déjà
  appliqué depuis la v1.36.0.

## [1.39.0] - 2026-12-02

**Les guides en jeu refondus, les Éclats réservés au MJ.**
- Les 9 dons d'éclat quittent le compendium « Dons », visible des joueurs : ce sont désormais des
  Items du monde réservés au MJ, dossier « Éclats (MJ) », qu'il glisse sur la fiche au moment voulu.
  Ils ne sont plus proposés au choix de don d'une montée de niveau. Dans les mondes existants, ils
  sont retirés du compendium et l'ancien dossier « Éclats » disparaît.
- Guide du Joueur réécrit et désormais resynchronisé à chaque chargement : Bien démarrer, La fiche
  onglet par onglet, Jouer dans Foundry (cibler, jets, boutons du chat, combat, monture,
  compendiums, calendrier), puis les règles, sorts, classes, origines, langues, équipement et le
  glossaire. Il ne parle que de ce que le joueur peut faire lui-même ; les pages ajoutées par le MJ
  sont conservées.
- Guide du MJ réécrit : Liens utiles (liens vers les autres Journaux, compendiums et Items du
  monde avec leur visibilité, dons d'éclat), Réglages et macros, Fonctionnement technique, Ce que le
  système automatise, puis les pages existantes corrigées (bestiaire, sous-classes, Ki, Forme
  sauvage, dés de vie).
- Corrections : l'infobulle de montée de niveau dit que le joueur monte lui-même ; glossaire à
  jour (emplacements de sorts dans l'onglet Capacités, repos long, repos court et Épuisement).

## [1.38.0] - 2026-12-02

**Les rencontres particulières : lieutenants d'Ulrich et kobolds.**
- Nouvelle macro MJ « Lieutenant d'Ulrich » : un boss que le MJ place quand il le décide, le
  Champion d'Ulrich ou, à partir de la phase 4, le Maître ritualiste. Son escorte est tirée dans la
  bande (jamais Ulrich ni l'autre lieutenant), dans le budget d'XP du DMG.
- Nouvelle macro MJ « Kobolds des mines et grottes », à partir de la phase 2 : un jet de présence
  au d100 (50 % en Altenmark, 20 % ailleurs), sauf « Présence assurée » ; toujours de 4 à 20 kobolds ;
  le message rappelle qu'ils sont craintifs et ne se battent qu'acculés.
- Le Champion, le Maître ritualiste et les kobolds ne sortent plus du tirage général.
- Le Guide MJ présente les deux macros.

## [1.37.0] - 2026-12-02

**Les rencontres aléatoires.**
- Nouveau réglage « Phase du retour » : le MJ l'avance à la main au fil du temps, borné par les
  pierres cochées (phase 1 avec une ou deux pierres, puis 2, 3, 4 et 5 à six pierres).
- Nouvelle macro MJ « Rencontre aléatoire » : lieu (une nation, les côtes ou le large), phase (la
  phase en cours présélectionnée), niveau et nombre de PJ (préremplis), difficulté. Elle pioche dans
  le bestiaire jusqu'à cette phase, les créatures de la phase en cours plus souvent, compose un
  groupe d'au plus 8 créatures dans le budget d'XP du DMG et le chuchote au MJ, avec des liens à
  glisser sur la scène.
- Hors du tirage : les sites de pierre (leurs rencontres sont dans le journal des sites), les
  créatures uniques (Kraken, Ceniza, Ulrich, Kaspar, Waldvater, esprits…), les peuples non hostiles
  (troll, xorn, homme-poisson, homme-lézard, elfes sauvages, Hausgeist) et les bêtes inoffensives. La
  bande d'Ulrich rôde en Altenmark une fois la pierre de la Sümpfenmark brisée.
- L'import du contenu resynchronise aussi les marqueurs du système (phase, milieu…) des fiches déjà
  présentes dans les compendiums.
- Le Guide MJ explique la phase du retour et la macro.

## [1.36.0] - 2026-11-24

**Le plafond des pierres brisées.**
- Le niveau des personnages dépend du nombre de pierres brisées, quel qu'en soit l'auteur : niveau 4
  jusqu'à une pierre, puis 8, 12, 16, et 20 à partir de cinq pierres.
- Le MJ coche chaque pierre brisée dans les réglages du système (« Pierre brisée : forêt de Logne »,
  etc.). Un réglage « Désactiver le plafond de niveau » sert aux parties hors campagne.
- Au plafond, l'XP s'arrête au seuil du niveau suivant, sans réserve. La fiche montre un cadenas à
  la place du bouton de montée de niveau, avec une infobulle qui ne parle pas des pierres. Le MJ
  voit le plafond à côté de l'XP, et le message d'attribution d'XP lui signale les personnages
  bloqués.
- Le Guide MJ explique le plafond dans sa page sur l'expérience.

## [1.35.0] - 2026-11-23

**Les Cycles de Qasirah, le calendrier lunaire d'Azhar.**
- La macro « Configurer le calendrier » crée aussi un second calendrier, les Cycles de Qasirah, calé
  sur le comput et synchronisé avec lui : quand le temps passe dans l'un, il passe dans l'autre.
- Douze mois lunaires de 30 et 29 jours en alternance (Hilal, Bir, Dalw, Qanat, Ayn, Nakhla, Qafila,
  Ramla, Najm, Mizan, Khatm, Qamar), Qamar à 30 jours un Cycle sur trois. Chaque mois se découpe en
  trois dizaines, de Wahid à Ashara. Le Cycle 1 s'ouvre au 1er Moisson 141 ; la campagne commence le
  13 Bir, Cycle 769.
- Les deux calendriers partagent la même lune, réglée sur le mois moyen des Cycles (29,528 jours) :
  chaque mois azhari commence à moins d'un jour de la nouvelle lune.
- Quatre fêtes azharies en notes annuelles visibles des joueurs : la Nuit du Croissant, le Jour des
  Puits, la Nuit de Zaynab et l'Ouverture des Portes. Elles changent de date au comput chaque année.

## [1.34.0] - 2026-11-23

**Le calendrier du comput.**
- Nouvelle macro MJ « Configurer le calendrier », créée quand le module Simple Calendar Reborn est
  actif. Elle donne au calendrier le comput du lore : douze mois de trente jours (Bergerie, Agnelée,
  Reverdie, Semailles, Tonte, Fenaison, Moisson, Estive, Vendange, Dévalée, Glandée, Longuenuit),
  les cinq Jours Muets hors des mois et de la semaine, la semaine de six jours de Prime à Sixte (la
  Sixte chômée), les saisons et une lune de vingt-neuf jours et demi.
- Chaque mois commence un Prime : la Sixte tombe toujours le 6, le 12, le 18, le 24 et le 30.
- La campagne commence le 1er Reverdie 887.
- Les fêtes de l'année sont ajoutées en notes annuelles visibles des joueurs : les Trois Jours de la
  Parole, la Paix de Vespera, Sainte Colombe, la foire d'Ashbourne et de Hisn al-Hajar, les fêtes
  des cinq nations, la foire de Wechselhof, la Mémoire d'Estevan et les Jours Muets.
- Relancée en cours de campagne, la macro garde la date du jour et n'ajoute que les fêtes qui
  manquent.

## [1.33.0] - 2026-11-23

**Les montures, des porteurs comme les véhicules.**
- Les montures utilisent désormais la fiche des véhicules : vitesse, PV, capacité de charge,
  description, inventaire par glisser-déposer et jauge du poids transporté. Elles gardent leur
  taille (sélecteur sur la fiche), que compare le don Combat monté. Plus de caractéristiques,
  d'attaques ni d'indice de dangerosité.
- Les 5 montures du compendium « Montures et véhicules » reprennent leur prix, leur histoire et
  leur classe d'armure dans la description ; leur capacité de charge devient un vrai champ.
- Une monture déjà présente dans un monde est convertie à l'ouverture : sa particularité devient
  la description (avec la CA), sa capacité de charge est lue dans le texte.
- Fiche Véhicule/Monture : la description occupe toute la largeur et grandit avec son contenu.

## [1.32.0] - 2026-11-23

**Des descriptions écrites pour les joueurs.**
- Environ 120 descriptions nettoyées (71 capacités de classe, 10 sorts, 10 dons, 16 armures et
  anneaux magiques, 10 armes magiques, 5 langues) : plus de sources (« SRD 5e », noms anglais),
  plus de notes d'implémentation (« non modélisé par ce système », « simplifié : normalement… »,
  « automatisé », « (appliqué automatiquement) »).
- Les consignes utiles restent, dites simplement : quel bouton utiliser, quel état poser,
  ce qui se règle avec le MJ.
- Embuscade des ténèbres : vision dans le noir à 18 m, ou portée augmentée de 9 m si le
  personnage en dispose déjà (la fiche indiquait 60 m).
- « lumière du token » devient « lumière du jeton » (torche, lanterne, bougie, lampe).
- Nouveau test de cohérence : aucune description lue par les joueurs ne contient de jargon
  technique ni de référence de source.

## [1.31.0] - 2026-11-23

**L'équipement des lanceurs, pour l'ambiance.**
- 23 objets d'ambiance, sans effet de jeu (aucun sort n'exige de focaliseur ni de composante) :
  - **symbole de l'Unique** : un anneau ouvert vers le haut, traversé de trois branches qui se
    rejoignent au centre, monté sur un court manche ; et un **symbole sacré** pour les autres cultes ;
  - **focaliseurs arcaniques** (cristal, orbe, baguette, bâton, sceptre) et **druidiques** (brin de
    gui, totem, bâton de bois, baguette d'if) ;
  - **sacoche à composantes** et **grimoire** ;
  - 10 **instruments** de musique (cornemuse, tambour, tympanon, flûte, luth, lyre, cor, flûte de
    Pan, chalemie, viole), en simples objets, sans bouton « Utiliser ».
- 7 variantes régionales, avec leur histoire dans les Chroniques des objets : sphère céleste
  d'astrologue (Azhar), charme de guilde (Lucentia), baguette de sourcier d'Eisengrund (Altenmark),
  bornes de garde de domaine (Fleuraine), recueil de rituels enregistré (Ravenmoor), livre d'heures
  annoté (Valdera), chapelet de l'Unique (Saint-siège).
- Assistant de création : les lanceurs reçoivent en plus un objet d'ambiance, rangé non équipé
  (clerc et paladin : symbole de l'Unique ; barde : luth ; druide : brin de gui ; ensorceleur :
  cristal ; occultiste : sacoche à composantes ; magicien : grimoire).

## [1.30.1] - 2026-11-23

**Tests.**
- Spec E2E du bestiaire étendue :
  - rangement de 15 fiches récentes (peuples, carrières, cultes, golems, démons, profondeurs) ;
  - nouveau test T-ADV-007, qui vérifie que les affinités de dégâts, les attaques magiques, les dégâts
    secondaires et le butin rituel survivent à l'import dans Foundry.
- Suite E2E complète passée au vert sur Foundry 14.370 : 72 specs, 409 tests, en lots courts pour
  ménager la mémoire.

## [1.30.0] - 2026-11-23

**Les êtres des profondeurs, et les pirates qui changent avec la mer.**
- Les êtres des profondeurs de la Mer intérieure, au fond depuis toujours, hors de portée des pierres :
  - phases 0 et 1 : personne ne les voit ;
  - phase 2 : un ou deux cadavres s'échouent ;
  - phase 3 et au-delà : ils remontent vers les côtes, craintifs, fuient souvent et ne sortent pas de
    l'eau (ils y respirent mal).
- 7 fiches :
  - **homme-poisson**, neutre tant qu'on ne le chasse pas, **sahuagin**, **merrow**, **guenaude
    marine**, **plésiosaure** et **crabe géant**, blocs SRD ;
  - l'**ancien des profondeurs**, une présence psychique qui ne se montre jamais, parfois bienveillante
    avec les pêcheurs, parfois cruelle (dérivé de l'Aboleth, FP 4).
- Carrière des **flottes pirates**, un rang par phase de 2 à 5 (FP 4, 6, 9, 12 recalculés) : écumeur,
  maître d'abordage, capitaine corsaire, seigneur des courants. Ils n'ont pas de pouvoir propre, mais
  le retour de la magie les change comme les autres humains, à commencer par la mer. Le Noyé garde sa
  propre fiche.
- Journal du MJ :
  - page « Les phases du retour » : une section « Les êtres des profondeurs » ;
  - page « Les humains face au retour » : les pirates entrent dans le tableau des carrières.

## [1.29.1] - 2026-11-23

- Page « Les phases du retour » : la phase 4 ne cite plus de « grands morts-vivants » (ni vampires ni
  liches dans cette campagne).

## [1.29.0] - 2026-11-23

**Morts-vivants, fées et élémentaires.**
- 26 fiches, blocs SRD, dans le dossier commun :
  - phase 1 : **squelette**, **zombi**, **goule**, cinq **méphites** (poussière, boue, vapeur, magma,
    fumée) ;
  - phase 2 : **ombre**, **spectre**, **blême**, **fantôme** ; **esprit follet**, **satyre**,
    **dryade** ;
  - phase 3 : **nécrophage**, **momie**, **âme-en-peine** ; élémentaires de l'**air**, de la
    **terre**, du **feu** et de l'**eau**, **gargouille** ;
  - phase 4 : **traqueur invisible** ;
  - phase 5 : **djinn** et **éfrit**, sans lien avec les sâkin d'Azhar.
- Ni vampires ni liches dans cette campagne.

## [1.28.0] - 2026-11-23

**Les démons.**
- 11 fiches de démons et de fiélons, blocs SRD, dans le dossier commun, car un culte peut les appeler
  n'importe où :
  - phase 3 : **dretch**, **quasit**, **succube ou incube**, **guenaude nocturne** ;
  - phase 4 : **destrier de cauchemar**, **vrock**, **hezrou**, **glabrezu** ;
  - phase 5 : **nalfeshnee**, **marilith**, et un **balor** générique (Ceniza garde sa propre fiche).
- Aucun céleste ni diable.

## [1.27.1] - 2026-11-23

**Ni célestes ni diables dans ce monde.**
- Page « Les phases du retour » : la phase 5 ne cite plus que les grands démons et les vrais dieux.
- Fiches du culte démoniaque : la marque du démon brûle en terre consacrée (et non plus en présence
  d'un céleste).

## [1.27.0] - 2026-11-23

**Ceniza, le démon du culte d'Inés.**
- Elle prend peu à peu le contrôle du culte et s'en sert de plus en plus :
  - phase 2 : des rêves de feu ;
  - phase 3 : une voix, des visions et des possessions, sans fiche propre ;
  - phase 4 : **Ceniza (incarnée)**, dérivée du Balor, FP 13 recalculé ;
  - phase 5 : **Ceniza (pleine puissance)**, bloc SRD Balor, FP 19.
- Page « Les humains face au retour » : Ceniza et le culte d'Inés, phase par phase.

## [1.26.0] - 2026-11-23

**Les filons s'éveillent : golems de fer, golems de pierre et xorn.**
- Les golems sont des agrégats nés dans les profondeurs et pris dans la pierre. Jusqu'à la phase 2, ce
  ne sont que des filons ou des rochers.
- **Eismark**, seuls filons assez grands pour le fer :
  - **filon éveillé** (phase 3, bloc Élémentaire de terre en fer, FP 5) ;
  - **Eisenmann** (phase 4, dérivé du Golem de fer, FP 10 recalculé) ;
  - **grand Eisenmann** (phase 5, bloc SRD Golem de fer, FP 16).
- **Autres montagnes**, des golems plus faibles :
  - **rocher éveillé** (phase 3, FP 3) ;
  - **homme de pierre** (phase 4, FP 7), tous deux dérivés et recalculés ;
  - **golem de pierre** (phase 5, bloc SRD, FP 10).
- **Xorn** (phase 3, bloc SRD) : il ne perçoit que les êtres magiques de métal, chasse les golems de
  fer et ignore les êtres de chair.
- Page « Les phases du retour » : la phase 3 cite les filons et les rochers qui s'éveillent.

## [1.25.0] - 2026-11-23

**Les prières trouvent d'autres oreilles : cultes et prêtres exaucés.**
- **Sectateur** (phase 1) et **fanatique de culte** (phase 2), blocs SRD exacts, valables pour
  n'importe quel culte : les cultes naissent avant que leurs dieux répondent.
- 12 fiches de carrière génériques (sans pays attitré), un rang par phase de 2 à 5 (FP 4, 6, 9 et 12),
  dérivées du Prêtre SRD et recalculées par la méthode de création de monstres :
  - **Fidèles de l'Unique exaucés** : prêtre exaucé, abbé thaumaturge, saint vivant, Voix de
    l'Unique. Ils ne savent pas qui les exauce, et c'est au MJ de le choisir.
  - **Culte d'un dieu ancien** : fidèle, prêtre, grand prêtre, élu. Le domaine est au choix du MJ
    (Lumière, Tempête, Nature, Ruse). La Fortune de Lucentia relève de la Ruse, et ses prêtres
    restent modestes.
  - **Culte démoniaque** : initié, prêtre, grand prêtre démoniaque, possédé. Les démons eux-mêmes
    viendront avec les créatures génériques.
- Page « Les humains face au retour » : tableau des cultes.

## [1.24.0] - 2026-11-23

**Les ritualistes deviennent des mages : une carrière par nation.**
- 20 fiches, un rang par phase de 2 à 5 (FP 4, 6, 9 et 12), recalculés par la méthode de création de
  monstres, avec un DD de sorts et deux cibles par sort de zone. Elles sont dérivées du Mage et de
  l'Archimage SRD, avec des sorts signatures propres à chaque nation (sorts SRD dont le type de
  dégâts change) :
  - **Azhar**, astrologues de la Maison des Cent Portes (radiants, plus forts de nuit à ciel ouvert) :
    lecteur d'étoiles, astrologue des Cent Portes, maître de l'observatoire, grand astrologue.
  - **Lucentia**, charmeurs de la guilde (feu, charmes vendus aux Compagnies) : charmeur, maître
    charmeur, doyen, grand maître de la guilde.
  - **Altenmark**, géomanciens (pierre, sens des filons) : sourcier de filons, géomancien
    d'Eisengrund, maître des filons, grand géomancien.
  - **Fleuraine**, mages de domaine (force, gardes) : ritualiste de domaine, mage de domaine,
    mage-gardien, haut mage-gardien.
  - **Ravenmoor**, illusionnistes inscrits au Grand Registre (psychiques) : ritualiste inscrit,
    illusionniste du Registre, mage assermenté, maître des voiles.
- Aucun mage valdérien : les ritualistes fuient le royaume ou se cachent derrière la Foi.
- Page « Les humains face au retour » : tableau des carrières de mages.

## [1.23.0] - 2026-11-23

**Les ordres recouvrent des pouvoirs : une carrière par phase.**
- 24 fiches de carrière, un rang par phase de 2 à 5 pour chaque ordre (environ FP 4, 6, 9 et 12, FP
  recalculés par la méthode de création de monstres et détaillés en note MJ) :
  - **Aube Blanche** (Fleuraine) : chevalier juré, juge, commandeur, héraut. Ce sont des paladins du
    serment qui sentent le parjure et citent à comparaître.
  - **Ordre de la Flamme** (Valdera) : frère ardent, chevalier de la Flamme, commandeur de Cortelba,
    Épée d'Inés.
  - **Passwachten** (Altenmark) : Passwacht éveillé, traqueur des cols, capitaine de col, gardien des
    hautes passes.
  - **Veilleurs** (Ravenmoor) : Veilleur des murmures, enquêteur du Registre, capitaine des Veilleurs,
    Haut-Veilleur.
  - **Compagnies de la Route** (Lucentia) : lance de la Compagnie, capolancia, capitaine de Compagnie,
    condottiere. Leur magie est achetée aux guildes : armes et armures rituelles, charmes.
  - **Guerriers de la Mesure** (Azhar) : soldat, maître d'armes, capitaine de garnison, Sabre du Sultan.
- Nouvelle fiche de base **Chevalier de l'Aube Blanche** (phase 0, bloc SRD Chevalier).
- Les fiches de base des ordres renvoient vers leur carrière.
- Page « Les humains face au retour » : nouvelles sections avec le tableau des carrières, les
  prières qui contournent Estevan, et les ritualistes.

## [1.22.0] - 2026-11-23

**Les peuples à l'âge des prodiges (phase 4).**
- **Hobgobelin** (FP 1/2) et **gobelours** (FP 1), blocs SRD : même peuple que les gobelins, que la
  magie a fait grandir ; le hobgobelin commande les bandes, le gobelours frappe et guette. Ils parlent
  le gobelin.
- **Chef de guerre orc** (FP 4), dérivé de l'Orc SRD et recalculé par la méthode de création de
  monstres : deux coups de grande hache, cri de guerre pour ses alliés.
- **Troll** (FP 5), bloc SRD : pétrifié au Scellement dans les Greyspine et le Graufels, il se réveille
  en phase 4 ; passif, sans langue ni vie sociale, il n'attaque que si on le provoque.
- Fiches Gobelin et Orc : renvoi vers leurs chefs de phase 4. Page « Les phases du retour » : la
  phase 4 cite les chefs des peuples et les trolls.

## [1.21.0] - 2026-11-22

**Les humains face au retour ; langues des peuples cachées aux joueurs.**
- Nouvelle page **« Les humains face au retour »** dans le journal « Sites de pierre (MJ) » :
  principes (local d'abord, chacun avec ses outils, des accroches plutôt que des catastrophes),
  rythme par phase, freins (aucune ville ne tombe avant la phase 4), réactions par nation et de
  l'Église, tensions à exploiter. Fleuraine reste paralysée tant que Bellerive n'a pas juré, et
  retrouve son unité si les PJ règlent l'affaire.
- Les 5 langues des peuples quittent le compendium « Langues », visible des joueurs : elles sont
  désormais des Items du monde, dossier « Langues des peuples (MJ) », réservé au MJ
  (`world-items/people-languages.json`), et sont retirées du compendium des mondes existants.

## [1.20.0] - 2026-11-22

**Les premiers peuples de l'ancien monde.**
- 7 fiches, blocs SRD, avec sur chacune le comportement du peuple selon la phase (sauvage, puis
  bandes qui parlent, puis peuple) : **gobelin** et **kobold** (phase 2) ; **orc**, né de la
  terre, **homme-lézard**, **gnoll** (Azhar, fait par un démon, toujours hostile) et **elfes
  sauvages**, éclaireur et druide (phase 3).
- Nouvelle catégorie de langue **« Langue d'un peuple »** et 5 langues au compendium (Gobelin,
  Kobold, Orc, Saurien, Elfique ancien) : un personnage ne peut pas les apprendre, le
  glisser-déposer est refusé avec un avertissement.
- Page « Les phases du retour » : les dragons ne figurent plus dans la phase 5 (hors campagne).

## [1.19.0] - 2026-11-22

**Le folklore des nations prend corps.**
- 10 fiches dans les dossiers des phases, par nation, pour le folklore que le MJ a choisi de rendre
  réel (le reste demeure du folklore) :
  - Altenmark : **Hausgeist** (Lutin SRD, phase 1, ne se montre presque jamais), **arbre du
    Waldvater** (Arbre éveillé SRD, phase 3), **Waldvater** (Sylvanien SRD, phase 4) ;
  - Lucentia : **esprit du Silver Lake** (Ondin SRD, phase 2), peu puissant ;
  - Ravenmoor : **feu follet des murmures** (phase 1), **guenaude des murmures** (Guenaude verte
    SRD, phase 2), **l'Écho des collines** (Banshie SRD, phase 2) ;
  - Valdera : **guenaude du mauvais œil** (Guenaude verte SRD, phase 2) ;
  - Azhar : **esprit des Sceaux** (Élémentaire de l'eau SRD, phase 2) puis **grand esprit des
    Sceaux** (dérivé, taille TG, FP 9 recalculé, phase 4), lié aux Sceaux d'Eau.

## [1.18.0] - 2026-11-22

**Six phases pour le retour de la magie.**
- Le bestiaire compte désormais six phases : monde scellé, premières fissures, l'éveil, retour de
  la magie, âge des prodiges, l'ancien monde. Les pierres brisées fixent le plafond (chaque pierre
  au-delà de la deuxième ouvre une phase), le temps fait monter jusqu'à lui avec des délais qui
  s'allongent, et le retour part des sites brisés.
- Nouvelle page **« Les phases du retour »** dans le journal « Sites de pierre (MJ) » : le principe,
  le tableau des phases (pierres, délai indicatif, ce qui revient) et leur usage à la table.
- Fiches renumérotées : Kisaeth éveillée et Varhun jeune en phase 3, Kisaeth pleine puissance et
  Varhun adulte en phase 5, le maître ritualiste d'Ulrich dès la phase 4 ; la page de Kis ne
  dépend plus de « deux pierres ou plus » (incohérent avec Logne et la Sümpfenmark brisées tôt).

## [1.17.4] - 2026-11-22

**Kisaeth se réveille avant la rupture.**
- Quand quelqu'un s'approche du site de Kis, PJ ou bande d'Ulrich, Kisaeth se réveille sous sa
  forme renaissante, mais ne peut pas quitter le périmètre du site tant que la pierre tient ; elle
  en est libérée à la rupture. La fiche « Kisaeth (renaissante) » passe dans « Avant la rupture »
  (exception au monde scellé limitée au site de Kis), et la page de Kis, l'histoire de l'œuf de
  Varhun et les autres fiches de Kisaeth sont mises à jour.

## [1.17.3] - 2026-11-22

**Deux noms fixés.**
- **Olivier de Vauclerc**, copiste du Cercle de l'Étoile Polaire, issu d'une petite famille noble
  de Fleuraine (fiche d'Ulrich, Chroniques des objets). La fiche d'Ulrich suit aussi le déroulé
  retenu à la Sümpfenmark : Olivier se sacrifie ou est capturé, puis meurt quand Ulrich aspire ses
  éclats.
- Le capitaine des pirates : **« le Noyé »** pour les gens de mer, « Capitaine » pour ses hommes ;
  son vrai nom, **Kaspar**, n'est connu que d'Ulrich et des anciens de la pègre (fiches du
  capitaine et d'Ulrich, page de l'île de Tirwen).

## [1.17.2] - 2026-11-22

**Les Chroniques des objets et le Guide du MJ se mettent à jour dans les mondes existants.**
- Ces deux Journaux réservés au MJ étaient créés une seule fois : une histoire d'objet ajoutée
  ensuite (comme la mauvaise fin de l'œuf de Varhun) ou une mise à jour du Guide du MJ n'atteignait
  jamais un monde déjà créé. Ils se resynchronisent désormais à chaque chargement, comme le journal
  « Sites de pierre » : une page du système dont la source a changé est réécrite, une page ajoutée
  par le MJ n'est jamais touchée.
- Dans un monde existant, les anciennes pages sont reprises par leur nom au premier chargement,
  sans doublon ; une annotation du MJ écrite sur ces pages-là est écrasée.

## [1.17.1] - 2026-11-22

**Documentation des sorts remise à jour.**
- `world-items/README.md`, « Note sur les sorts » : les sorts ont une liste de classes (octroi à
  la montée de niveau, Initié à la magie, refus au glisser-déposer) et des champs automatisés au
  lancer (attaque, sauvegarde, dégâts, soin, états, concentration, lumière) ; décompte corrigé
  (12 tours de magie, 45 sorts).
- `packs/sorts/README.md` (45 sorts et non 15) et tableau des types d'Item de la conception
  fonctionnelle (champs réels du sort, sans école ni composantes) alignés.

## [1.17.0] - 2026-11-22

**Le souterrain de Velencia et Estevan derrière le mur.**
- Nouveau dossier **« Site de pierre : souterrain de Velencia »** dans le compendium
  « Adversaires », 3 fiches pour la garde de l'Église : **garde d'apparat** (Garde SRD, donne
  l'alerte), **sergent** (Vétéran SRD, clé des grilles) et **chanoine veilleur** (Acolyte SRD,
  dont les prières restent bridées tant que la pierre tient). Estevan, vivant et végétatif près
  de la pierre, n'a pas de fiche : on ne le combat pas.
- **Ulrich** : la pierre de Velencia lui donne le sceau, Contresort trois fois par jour et
  Bannissement une fois par jour ; il ne devient pas le passage des prières.
- Page **« Souterrain de Velencia »** dans le journal « Sites de pierre (MJ) » : Estevan, la
  communion du Hiérarque et les prières bridées, l'accès à la crypte (garde, pièges, ouvrir le
  mur, nuit de veille), les messages et visions de dissuasion d'Estevan (calibrés sur les tables
  SRD des pièges), les scénarios, trois fins (le sceau tient, bonne, mauvaise), le rattrapage
  (impossible si Ulrich vient en personne), l'option du sacrilège, et des rencontres par palier.

## [1.16.0] - 2026-11-22

**Le désert de Zahir et le sage qui demeure.**
- Nouveau dossier **« Site de pierre : désert de Zahir »** dans le compendium « Adversaires », 7
  fiches :
  - vautour, serpent venimeux et scorpion géants, et le **guide de Bir Azraq**, allié possible ;
  - **Le sage du Zahir** : les deux sages de la pierre, fondus au Scellement en un seul
    mort-vivant fou, enfermé depuis mille ans dans un palais invisible. Statistiques exactes du
    Seigneur momie SRD (FP 15), fixes quelle que soit la phase. La pierre est son cœur ;
  - ses **invocations**, momie et squelette, qui n'existent que par lui.
- Exception voulue au monde scellé : au Zahir, le sage et ses invocations existent dès la phase 0.
- **Ulrich** : la pierre du Zahir lui donne Pas brumeux à volonté et Porte dimensionnelle une fois
  par jour ; et, après quelques échecs à atteindre le palais, il découvre qu'il peut céder un
  fragment à un sbire, qui gagne le Sens des éclats.
- Page **« Désert de Zahir »** dans le journal « Sites de pierre (MJ) » : la traversée (trois jours
  réussis, avantage avec le Sens des éclats), l'usage d'annoncer son nom, l'apaisement du sage
  (le neutraliser, puis trois réussites), une règle optionnelle où il aspire la magie, les
  scénarios, la bonne et la mauvaise fin, le rattrapage, l'option du débordement, et des rencontres
  par palier.

## [1.15.0] - 2026-11-22

**L'île de Tirwen, la base des pirates et la jeunesse du capitaine.**
- Nouveau dossier **« Site de pierre : île de Tirwen »** dans le compendium « Adversaires », 19
  fiches, toutes avant la rupture (rien n'apparaît après : l'île devient plus tranquille) :
  - 10 bêtes géantes du SRD, grandies par la fuite de la pierre : mille-pattes, lézard, serpent
    venimeux, chauve-souris, guêpe, araignée, hyène, scorpion, crocodile et singe géants ;
  - 5 plantes du SRD : champignon violet, ronce-griffe, ronce-aiguille, liane étrangleuse, tertre
    errant. Exception voulue au monde scellé : la fuite de Tirwen les fait pousser dès la phase 0 ;
  - les hommes du capitaine : sentinelle de la base, pilote du passage, traître de l'équipage,
    fidèle du capitaine.
- **Vitalité de Tirwen** (résistance au poison, avantage contre le poison, sans pouvoir conscient)
  sur l'équipage du capitaine, y compris le matelot pirate et le capitaine d'abordage.
- **Capitaine pirate** : sa base est à Tirwen ; il sait où est le site, sans savoir ce que c'est,
  et n'y entre pas. La fuite le garde jeune : il a l'âge d'Ulrich et en paraît vingt-cinq. S'il
  absorbe la pierre, sa fiche plus le gabarit de pierre, et il ne vieillit plus.
- **Ulrich** : la pierre de Tirwen porte la Vigueur de la pierre de son gabarit à +10 et le rend
  insensible au poison.
- Page **« Île de Tirwen »** dans le journal « Sites de pierre (MJ) » : l'accès par les pilotes,
  les camps (capitaine, équipage, traîtres, PJ), les scénarios dont celui où le capitaine absorbe
  la pierre, la bonne et la mauvaise fin, le rattrapage, ce que devient le capitaine quelle que
  soit l'issue, et des rencontres conseillées par palier.

## [1.14.0] - 2026-11-22

**Le Désert gelé de Kis : bonne et mauvaise fin.**
- Nouveau journal **« Sites de pierre (MJ) »**, réservé au MJ, une page par site, en commençant par
  le Désert gelé de Kis : le site, les trois scénarios selon qui arrive le premier (les PJ, la
  bande, les deux), la bonne et la mauvaise fin, comment rattraper la mauvaise, l'option du grand
  froid, et des rencontres conseillées par palier de niveau (faune figée, bande et porteur de
  pierre, créatures d'après la rupture).
- Ce journal se resynchronise à chaque chargement : les pages des prochains sites y arriveront
  d'elles-mêmes. Une page ajoutée par le MJ n'est jamais touchée ; une page du système est
  réécrite si elle a été modifiée.
- Mauvaise fin de Kis : si un porteur de pierre d'Ulrich brise la pierre, il absorbe l'essence de
  Varhun, et aucun œuf n'apparaît ; Kisaeth renaît en deuil et traque le porteur puis Ulrich. Elle
  se rattrape si les PJ raisonnent Kisaeth et arrêtent le porteur avant qu'il rejoigne Ulrich.
  Notes ajoutées sur les fiches de Kisaeth (mêmes statistiques, autre camp), de Varhun, d'Ulrich
  (pierre de Kis : dégâts de feu au lieu de force, résistance au feu) et dans l'histoire de l'œuf.

## [1.13.0] - 2026-11-22

**La bande d'Ulrich grandit avec les PJ.**
- 7 nouvelles fiches dans le dossier « Ulrich et sa bande », chacune avec son palier de niveau des
  PJ et la phase à partir de laquelle elle apparaît :
  - **Fidèle de la pierre** (FP 1/8, dès la phase 1) et **Fanatique de la pierre** (FP 2, dès la
    phase 2) : ceux qui voient en Ulrich transformé un élu ; il s'en sert sans y croire ;
  - **Exécuteur d'Ulrich** (FP 5, PJ niv. 5-8) et **Lame d'Ulrich** (FP 8, PJ niv. 9-12) ;
  - **Ritualiste d'Ulrich** (FP 6, dès la phase 2) et **Maître ritualiste d'Ulrich** (FP 12,
    phase 3) : les ritualistes de métier, dont les rituels se lancent en un souffle quand la magie
    revient ;
  - **Champion d'Ulrich** (FP 11, PJ niv. 13-16), dérivé du Gladiateur SRD, FP recalculé.
- Les 6 fiches existantes de la bande portent leur palier (PJ niv. 1-4).
- **Porteurs de pierre** : la fiche la plus forte de chaque palier, avec le gabarit de pierre
  d'Ulrich, donne l'homme qu'il envoie absorber une pierre à sa place (déserteur, exécuteur, lame,
  champion, puis champion à deux gabarits), noté sur ces fiches et dans la documentation.

## [1.12.0] - 2026-11-22

**Les éclats : récompenses de l'arc des pierres.**
- Nouveau dossier **« Éclats »** dans le compendium « Dons », 9 dons donnés par le MJ :
  - **Marque d'éclat**, pour tout porteur : +1 à une caractéristique et **Sens des éclats** (direction
    d'une pierre intacte ou d'un autre porteur), dont la portée grandit avec la **Résonance**, le
    nombre de pierres brisées dans le monde, par qui que ce soit ;
  - **Résonance (3 pierres)** et **Résonance (5 pierres)** : +1 à une caractéristique chacune ;
  - pour chaque pierre brisée par les PJ, au choix, le **don d'éclat du site** ou **Éclat absorbé
    (+2)**, seul don prenable plusieurs fois. Kis : résistance au froid, Rayon de givre. Zahir : Pas
    brumeux une fois par repos long, jamais perdu. Tirwen : +1 PV max par niveau, résistance au
    poison. Velencia : Sanctuaire une fois par repos long, avantage contre charmé et effrayé.
    Sümpfenmark : vision dans le noir, Lueurs féeriques une fois par repos long.
  - Un porteur peut dépasser 20 dans une caractéristique, jusqu'à 22.
- Un don qui accorde des sorts les ajoute à la fiche quand on le glisse dessus ; avec une utilisation
  par repos long, le sort se lance gratuitement une fois, puis avec les emplacements d'un lanceur.
- Les sorts accordés par un don à une classe sans sorts utilisent le Charisme.
- Nouveaux sorts SRD : **Rayon de givre**, **Lueurs féeriques**, **Pas brumeux** (45 sorts).

## [1.11.0] - 2026-11-22

**Un premier combat jouable au niveau 1 dans la forêt de Logne.**
- Nouvelle fiche **« Jeune arbre éveillé »** (compendium « Adversaires », forêt de Logne, après la
  rupture) : le premier combat de la campagne a lieu en sortant du temple, avec des PJ de niveau 1,
  et l'Arbre éveillé SRD (FP 2) y est mortel. Dérivé de l'arbre SRD : taille G, 26 PV, coup 1d8+3,
  FP 1/2 recalculé ; compositions conseillées pour 4 PJ niv. 1 sur la fiche (seul, facile ; avec 2 à
  4 arbustes éveillés, moyen ; avec un loup gris, difficile).
- Documentation du compendium « Adversaires » (`packs/adversaires/README.md`) : la fiche du
  capitaine pirate, oubliée en 1.10.0.

## [1.10.1] - 2026-11-20

**Alignement sur le document MJ mis à jour.**
- Kraken : les profondeurs du centre de la Mer intérieure sont hors de portée des six pierres ; la
  magie de l'ancien monde n'y fonctionne qu'au fond, et le Kraken est le plus grand des êtres
  aquatiques de l'ancien monde qui y survivent. Version affaiblie : près des côtes, il entre dans la
  portée des pierres.
- Capitaine pirate : il ne parle pas de ses associés, et ignore tout des pierres ; ses appuis sont au
  choix du MJ (des Maisons lucentiennes, certaines corrompues par lui ou par Ulrich, ou une base à
  Tirwen).
- Documentation du bestiaire (`world-items/README.md`) : la fiche du capitaine, oubliée en 1.10.0.

## [1.10.0] - 2026-11-20

**Le capitaine des pirates, ancien associé d'Ulrich.**
- Nouvelle fiche **« Capitaine pirate »** (compendium « Adversaires », côtes de la Mer intérieure,
  phase 0) : chef des flottes, ancien associé d'Ulrich dans la pègre d'Altenmark, parti fâché vers
  877 quand Ulrich en a pris la tête. Il a organisé les flottes (le redoublement de 884).
- Lien indirect avec Ulrich (note MJ) : un accord d'argent, sans qu'aucun ne commande l'autre. Ulrich
  recèle le butin par des Maisons lucentiennes, et la piraterie pousse le commerce vers la Grande
  Route du Nord, que sa pègre rançonne. Le butin du capitaine (lettre de change de Porto Vero payable
  à un négociant en tourbe d'Altenburg) mène vers Ulrich.
- Aucun pouvoir : profil de boss duelliste dérivé du Gladiateur SRD, FP 5 recalculé (112 PV, CA 16,
  parade, trois attaques, pied marin, autorité sur son équipage).
- Fiche « Ulrich (PJ niv. 3-4) » : renvoi vers le capitaine dans les pistes du recel.

## [1.9.1] - 2026-11-19

**Alignement sur le document MJ mis à jour.**
- Ulrich : à la tête de toute la pègre d'Altenmark depuis 877 environ ; les papiers d'Hartmut le Sourd,
  disparus à sa mort en 362, lui viennent du coffre scellé des Moorvogt, remis vers 878 par le Moorvogt
  actuel, endetté. Olivier, copiste du Cercle de l'Étoile Polaire, porte des éclats de la pierre de
  Logne ; le moment de sa mort est au choix du MJ.
- Kis : Varhun s'est sacrifié dans la pierre de Kis ; la faune figée est cantonnée au quart nord-est, et
  ce sont des guides, non des expéditions, qui en ont rapporté des crânes.
- Mer intérieure : la magie fonctionne encore dans ses profondeurs, où dort le Kraken, dont les courants
  rendent la traversée suicidaire ; la piste des pirates « qui lisent les courants » est abandonnée.
- Chroniques : l'accroche des carnets d'Éloi renvoie à la première session avec Olivier ; l'histoire des
  papiers d'Hartmut raconte le coffre du Moorvogt.

## [1.9.0] - 2026-11-19

**Ulrich : la mafia d'Altenmark et les fragments de pierre.**
- Ulrich dirige toute la mafia d'Altenmark ; le négoce de tourbe d'Altenburg n'est que sa couverture.
- À la Sümpfenmark, il prend le pouvoir de la pierre au moment où les PJ arrivent, puis tue Olivier,
  PNJ allié des PJ, en aspirant le fragment de la pierre de Logne qu'il portait : il découvre qu'il peut
  prendre le pouvoir de ceux qui portent des fragments, ce qui fait des PJ des cibles (note MJ).
- Nouveau **gabarit de fragment** sur ses 5 fiches, cumulable : +15 PV et +2 dégâts par coup d'arme,
  environ +1 FP par fragment (une pierre entière reste le gros saut, environ +3 FP).

## [1.8.0] - 2026-11-19

**Ulrich : le temps et les pierres.**
- Ulrich se renforce avec le temps, même sans nouvelle pierre : ses 5 fiches deviennent **5 étapes
  calées sur le niveau des PJ**, « Ulrich (PJ niv. 3-4) » à « Ulrich (PJ niv. 17-20) » (FP 5, 8, 11,
  14 et 17), chacune avec une seule pierre absorbée.
- **Chaque pierre de plus** qu'il absorbe ajoute un gabarit cumulable, décrit en fin de capacités
  spéciales : +30 PV, Vigueur de la pierre +5, +1 aux attaques et aux DD, +1d8 dégâts de force par coup,
  attaques magiques dès 3 pierres. Environ +3 FP par pierre (un peu moins au-delà du FP 20).
- Les anciennes fiches « Ulrich (N pierres) » sont supprimées automatiquement des mondes existants :
  nouvelle liste d'entrées retirées (`scripts/data/retired-content.json`), pour qu'un renommage ne
  laisse plus de doublon.

## [1.7.0] - 2026-11-19

**Bestiaire : l'ordre des ruptures n'est plus figé.**
- L'ordre et l'auteur des ruptures de pierres dépendent de la table : seul le début est prévu (la forêt
  de Logne brisée par les PJ, puis Ulrich à la Sümpfenmark). Chaque **site de pierre** forme donc son
  propre dossier dans le compendium « Adversaires », découpé en « Avant la rupture » et « Après la
  rupture », au lieu d'être rangé sous une phase globale.
- « Ulrich et sa bande » tient en un seul dossier, ses paliers se lisant dans les noms.
- Les phases de campagne ne rangent plus que ce qui dépend du monde entier (Kraken, et à venir les
  morts-vivants, démons, dragons…).
- Migration automatique au chargement : les créatures déjà importées sont déplacées dans leur nouveau
  dossier et les anciens dossiers vides du bestiaire supprimés (un dossier créé à la main sous un autre
  nom n'est jamais touché).

## [1.6.0] - 2026-11-19

**Site de pierre du désert gelé de Kis.**
- Nouveau dossier « Site de pierre : désert gelé de Kis » dans le compendium « Adversaires » (réservé au
  MJ) : **12 créatures**, soit 96 au total, toutes aux statistiques SRD 5.1 exactes.
  - Faune figée, gardée par le froid, en phase 0 : chouette des glaces, grand élan de Kis, tigre à
    dents de sabre, mammouth de Kis. Le gardien du site, fragment d'esprit de l'oiseau de glace, est
    joué en narration (note MJ, sans fiche).
  - Phase 1, après la rupture : loup arctique et méphite de glace.
  - Les deux oiseaux de l'ancien monde, en oiseaux : **Kisaeth**, l'oiseau de glace dont la dispersion a
    fait le désert, renaissante, éveillée puis en pleine puissance (dragons blancs jeune, adulte et
    ancien) ; **Varhun**, l'oiseau de feu, oisillon, jeune puis adulte (dragons rouges dragonnet,
    jeune et adulte), du FP 4 au FP 20.
- **L'œuf de Varhun**, cinquième objet des Secrets du MJ, point de départ d'une quête secondaire, avec
  son histoire dans les Chroniques. L'histoire des papiers d'Hartmut le Sourd précise désormais qu'Ulrich
  les détient.

## [1.5.0] - 2026-11-19

**Ulrich et sa bande, premier grand méchant de la campagne.**
- Nouveau dossier « Ulrich et sa bande » dans le compendium « Adversaires » (toujours réservé au MJ),
  soit 84 créatures au total.
- **La bande**, en phase 0 (humains ordinaires, statistiques SRD 5.1 exactes) : homme de main (Bandit),
  cogneur (Malfrat), guetteur (Éclaireur), bagarreur (Berserker), lieutenant (Capitaine bandit) et
  déserteur des Passwachten (Vétéran), du FP 1/8 au FP 3.
- **Ulrich**, fils non reconnu de l'Altmeister, n'a pas de fiche avant sa transformation : un profil de
  boss combattant, dérivé du Gladiateur SRD, en **un palier par pierre absorbée** (1 à 5 pierres :
  FP 5, 8, 11, 14 et 17, phases 1 à 3). Vigueur de la pierre (régénération), autorité sur sa bande,
  puis résistances et actions légendaires, cri et onde de la pierre. FP recalculés par la méthode de
  création de monstres, détail du calcul et note MJ sur chaque fiche.

## [1.4.0] - 2026-11-16

**Bestiaire par phases de campagne.**
- Le compendium « Adversaires » (toujours réservé au MJ) est rangé en dossiers : **phase de campagne**
  (0 monde scellé, 1 premières fissures, 2 retour de la magie, 3 l'ancien monde, selon le nombre de
  pierres brisées), puis **milieu** (Partout, une nation, côtes ou large de la Mer intérieure, site de
  la forêt de Logne ou de la Sümpfenmark). Les 24 créatures existantes y sont rangées automatiquement au chargement.
- **49 nouvelles créatures** aux statistiques SRD 5.1 exactes, soit 73 au total :
  - faune régionale : cerf, élan, ours noir, chouette (Fleuraine) ; ours polaire, chèvre, aigle, nuée
    d'insectes (Altenmark) ; nuée de corbeaux (Ravenmoor) ; faucon (Lucentia) ; vautour (Valdera) ;
    hyène, chacal, scorpion, serpent constricteur, lion (Azhar) ; nuée de rats et molosse (partout) ;
  - Mer intérieure : pieuvre, requin de récif, requin chasseur, orque sur les côtes ; au large, où la
    magie survit, pieuvre géante, requin géant et le **Kraken** endormi ;
  - humains : milicien, notable, guide d'Eisengrund, gros bras de guilde, champion de tournoi, spadassin ;
  - site de la forêt de Logne : gardien de Logne et faune aberrante (grand-loup, sanglier, araignée-loup)
    en phase 0 ; arbuste et arbre éveillés, lutin et loup gris de Logne en phase 1, liés (note MJ)
    à la Dame de Logne ;
  - site de la Sümpfenmark : grenouille géante de tourbière, crapaud des fondrières, grand serpent des
    marais, patrouilleur d'Ostbruchwacht et tourbier sümpfer en phase 0 ; Moorlicht, mort et goule de
    tourbière, tourbe qui marche en phase 1 ;
  - **Kraken (affaibli près des côtes)**, phase 1 : son énergie est absorbée par les pierres quand il
    approche des terres (PV divisés par deux, sans pouvoirs magiques, FP 15 recalculé).
- Test de cohérence : aucune créature surnaturelle en phase 0, sauf au large de la Mer intérieure.

## [1.3.0] - 2026-11-16

**Contenu ancré dans l'univers de jeu.**
- **Acier d'Eisengrund** : la demi-plate et le harnois en mithral deviennent « en acier d'Eisengrund »
  (mêmes statistiques).
- **Langue Sümpfer** (spéciale) : le parler des marais de la Sümpfenmark. Nouveau champ « langue
  requise » sur les langues : le Sümpfer n'est accepté sur une fiche que si le personnage parle déjà
  l'Altenmarkois (avertissement sinon).
- **28 objets régionaux** supplémentaires (4 par nation, 3 pour le Saint-siège), chacun dérivé d'un
  objet SRD aux statistiques identiques ; histoire et base SRD dans les Chroniques des objets.
- **6 pièces historiques** (Selle de Thibaud Ier, Manuscrit de la Geste des Bannières, Dénombrement
  d'Otwin, original de la Charte des Routes, Comptes de Morwen, Quatrains du chamelier) et **4 objets
  liés aux secrets du MJ**, rangés dans un dossier et une page des Chroniques « Secrets (MJ) » à part,
  pour pouvoir partager les pages des nations sans rien révéler.
- **Bestiaire** : 9 PNJ de l'univers (Matelot pirate, Capitaine d'abordage, Passwacht, Veilleur de
  Ravenmoor, Cavalier des Compagnies de la Route, Frère de l'Ordre de la Flamme, Garde de caravane
  azhari, Charbonnier de Logne, Contrebandier de Blackwych), aux statistiques d'un humanoïde SRD.
- **Compendium « Montures et véhicules »** (visible des joueurs) : 5 montures aux blocs SRD exacts,
  utilisables avec Combat monté, et 4 véhicules ; la fiche Véhicule gagne une description (prix,
  attelage).
- Mondes existants : les Chroniques des objets déjà générées ne sont pas réécrites (supprimer le
  Journal pour qu'il soit recréé au prochain chargement avec les nouvelles pages).

## [1.2.4] - 2026-11-16

**Cohérence avec l'univers de jeu** (documents de `ClaudeFiles/JEU_DE_ROLES_HISTOIRE`).
- Langues : « Commune » devient **le Commun** ; Ravenmoorien → **Ravenmoorois**, Valderan →
  **Valdérien**, Azharite → **Azhari**. Les descriptions des langues reprennent celles des chroniques
  (la Langue sacrée devient le Commun ancien du Premier Codex).
- Origines : gentilés Fleurainais, Ravenmoorois, Valdérien, Azhari ; Lucentia décrite comme une
  principauté marchande (et non des cités-États).
- Ravenmoor : le trait **Œil du Registre** remplace Stoïcisme — modificateur de Sagesse ajouté, sur
  proposition au jet, à un test d'Investigation pour déceler un mensonge ou une chose cachée.
- Valdera : le trait **Faveur de l'Unique** remplace Ferveur Incarnée (même effet, présenté comme une
  grâce divine et non comme un rituel).
- Chroniques des objets : dates du Premier Sceau d'Eau (141 et 169), de l'Astrolabe de Zaynab (vers
  480, après sa mort) et de l'Épée d'Adelheid (portée quand elle n'était encore que soldate) alignées
  sur les chroniques.
- Mondes existants : le contenu de référence se resynchronise **par nom** — les anciennes langues
  (Commune, Ravenmoorien, Valderan, Azharite) restent en orphelines dans le compendium Langues et sur
  les personnages déjà créés ; les Journaux déjà générés (Guides, Chroniques) ne sont pas réécrits.

## [1.2.3] - 2026-11-15

**Qualité de code (SonarQube, troisième lot).** Aucun changement de règle de jeu.
- 17 fonctions ramenées sous le seuil de complexité cognitive (15) par extraction de fonctions nommées :
  verrous de sécurité, attaque d'opportunité, Rage, import du contenu, résolution des dégâts, agonie,
  choix Amélioration/Don, jets de d20, dérivés du personnage, statistiques d'armes, sauvegardes de
  Capacités et de sorts, Agripper/Bousculer.
- Sentinelle, Tueur de géants et Attaque d'opportunité partagent un module `reaction-reminders.js`.
- Aperçu de description : expression régulière de retrait des balises sans retour arrière coûteux.
- Tests Cypress : assertions en forme d'appel (`.to.equal(true)`), reconnues par Sonar.
- Fiches d'Item : `parts/header.hbs` devient un partial à bloc qui referme lui-même ses `<div>`
  (les 9 fiches ne referment plus le cadre à la main) ; test DOM de la structure des 9 fiches.
- Inspections WebStorm : imports et paramètres inutilisés retirés, JSDoc complétées, `if` simplifié,
  attribut `lang` de la page de test visuel, échappements de regex superflus.

## [1.2.2] - 2026-11-14

**Qualité de code (SonarQube, second lot).** Aucun changement de règle de jeu.
- Chaînage optionnel (`item?.type`) dans les gardes des actions de fiche.
- Ternaires imbriqués aplatis ; le choix du dé d'avantage/désavantage est factorisé (`d20Die`).
- Template literals imbriqués remplacés par le helper `parenthesized` (« (type de dégâts) »).
- `includes`, `Math.max` et `.some` là où ils suffisent ; fusions inutiles retirées des fixtures de test.
- Formules de dés affichées : expression régulière sans retour arrière coûteux ; promesse d'application des
  états explicitement ignorée (`void`) dans l'écouteur de la liste déroulante.
- Faux positifs SonarQube annotés `NOSONAR` avec leur raison (boucles séquentielles voulues, surcharges
  CSS du cœur Foundry, interactions Cypress forcées, assertions via helpers) ; convention décrite dans
  la conception technique.

## [1.2.1] - 2026-11-14

**Qualité de code (SonarQube, premier lot).** Aucun changement de règle de jeu.
- Les formules de dés affichées sur la fiche sont évaluées par un petit analyseur arithmétique au lieu de
  `new Function`.
- Promesses d'affichage de fiche et de dialogue désormais attendues ; imports inutilisés retirés.
- Glisser-déposer d'inventaire : types d'objets en `Set`, branche de création en double fusionnée.
- CSS : règles en double fusionnées (onglets, puces de langue).

## [1.2.0] - 2026-11-14

**Équipement ancré dans l'univers.**
- **46 objets régionaux** propres aux six nations et au Saint-siège (armes, armures, outils de qualité,
  objets du quotidien), rangés dans le dossier « Objets régionaux » par région.
- **15 pièces historiques uniques** (Lame des Bannières, Épée d'Inés la Brûlante, Rôles de Monteluz...),
  sans pouvoir ni bonus, rangées dans « Objets historiques ».
- Journal **« Chroniques des objets »**, réservé au MJ : l'histoire de chaque objet, une page par région.
  Les descriptions visibles des joueurs restent neutres, avec un indice.

**Magie faible.** Les objets magiques sont plafonnés à +2 et présentés comme des ouvrages rituels ; les
objets +3 et la Marque du givre sont retirés. Les potions deviennent des préparations rituelles de
guérison, complétées par trois préparations d'herboriste bon marché et peu efficaces.

## [1.1.1] - 2026-11-14

**Correction de données (code livré).** Les noms « Cotte de mailles » et « Broigne » étaient inversés
par rapport au SRD 5.1 et à la traduction française officielle. La Cotte de mailles (chain mail) a
désormais CA 16, Force 13, 75 po, 24,9 kg ; la Broigne (ring mail) CA 14, 30 po, 18,1 kg. L'armure de
départ du Guerrier et du Paladin passe donc de CA 14 à CA 16. Les objets du monde sont resynchronisés au
chargement ; les armures déjà portées par des personnages existants ne changent pas.

## [1.1.0] - 2026-11-14

**Équipement enrichi (SRD 5.1).**
- **Outils** : les 24 outils sont liés à une compétence ; leur bouton « Utiliser » lance un vrai test.
- **Équipement d'aventurier** : 37 objets ajoutés (pied-de-biche, menottes, longue-vue, munitions, carquois,
  bourse, panier, lampe, vêtements...) et 4 potions de guérison (2d4+2 à 10d4+20).
- **Armures et accessoires magiques** : armures et bouclier +1/+2/+3, mithral, armures de résistance,
  Anneau et Cape de protection, Bracelets de défense, 10 Anneaux de résistance.
- **Armes magiques** : armes +1/+2/+3 (dague, rapière, épée longue, grande hache, arc long) et Marque du givre.

**Règles automatisées** : bonus magique d'arme (attaque et dégâts), bonus aux jets de sauvegarde des objets
équipés (sauvegardes contre la mort comprises), bonus de CA réservé au combat sans armure ni bouclier,
affinités aux dégâts accordées par une arme équipée, soin à dés et objets consommables.

## [1.0.4] - 2026-11-14

**Outillage de test uniquement.** `cypress/e2e/combat-tracker.cy.js` (T-COMBAT-004/005) n'ignore plus
toutes les erreurs JS : seule l'erreur intermittente du cœur Foundry « Combat id […] does not exist in
the CombatEncounters collection » (toujours présente en 14.370) est filtrée. Indentation des
commentaires réécrits en 1.0.3 rétablie dans les tests, les specs Cypress et le CSS.

## [1.0.3] - 2026-11-14

**Maintenance (aucun changement de comportement).** Commentaires de tout le projet (scripts, styles,
templates, tests unitaires et E2E, configuration) réécrits : 3 lignes maximum, centrés sur l'utilité
finale, sans historique des choix passés, en syntaxe JSDoc pour les fonctions et classes. Aucune ligne
de code modifiée.

## [1.0.2] - 2026-11-14

**Bug corrigé (code livré)** — `Document#unsetFlag()` ne persiste jamais un flag posé sur
l'acteur SYNTHÉTIQUE d'un token non lié (`actorLink: false`, cas de loin le plus fréquent pour
les PNJ) : la clé supprimée reste lue avec son ancienne valeur juste après, un comportement du
moteur Foundry vérifié indépendamment du code de ce système (`setFlag(clé, false)` fonctionne
normalement sur le même acteur ; `unsetFlag` sur un Item embarqué fonctionne aussi — seule la
suppression d'une clé de `flags` sur l'Actor racine d'un token non lié est concernée). Affectait
2 flags à usage unique :
- `pendingOpportunityDisadvantage` (Échappée de la horde, Tactiques défensives Rôdeur) : sans ce
  correctif, le désavantage posé sur un PNJ ciblé restait actif indéfiniment sur tous ses jets
  d'attaque suivants, au lieu d'un seul comme prévu (`scripts/sheets/npc-sheet.js`).
- `pendingSpellSaveOutcome` (réduction de dégâts `halfOnSave`/Tour de magie renforcé) : risquait
  d'appliquer le multiplicateur d'un jet de sauvegarde PASSÉ à un dégât ultérieur sans rapport
  contre la même cible avec un sort du même nom (`scripts/helpers/damage-resolution.js`).

Les deux sites passent désormais par `setFlag(clé, false)`, équivalent fonctionnel exact
(`Boolean(...)`/vérité logique partout où ces flags sont lus). Détecté en creusant l'échec
préexistant de `cypress/e2e/hunters-defense-automation.cy.js` > T-MOBILE-001.

**Outillage de test uniquement.** `npm audit` propre (0 vulnérabilité, contre 3 avant :
2 XSS TinyMCE + 1 ReDoS/XSS Showdown). Ces deux paquets n'étaient jamais exécutés par le projet
(aucun `tsconfig.json`, aucune étape `tsc`) — ils arrivaient uniquement comme dépendances de
`fvtt-types` (déclarations TypeScript pour l'API Quench), lui-même peer-dependency de
`@ethaks/fvtt-quench`. `package.json > overrides` force désormais la version de `tinymce` sous
cette branche à `^8.10.2` (corrigée) ; effet de bord accepté : `fvtt-types` ne s'installe plus du
tout, npm ne trouvant alors plus de résolution satisfaisant à la fois l'override et le reste de
sa propre arborescence (`showdown`, lui, n'a aucune version corrigée publiée en amont — aucun
override n'aurait pu le sauver). Sans impact fonctionnel : le vrai module Foundry Quench utilisé
par les tests vient des releases GitHub (`tests/fetch-quench-module.sh`), jamais du paquet npm.

**13 specs E2E préexistantes corrigées** (hors scope de l'upgrade Foundry/Cypress ci-dessus,
accumulées faute de run E2E complet depuis avant la 1.0.0) :
- **7 specs** (`damage-types-combined/magical/physical`, `opposed-check-grapple-shove`,
  `spell-save-damage-resistance-interaction`, `tier-c-destroy-undead`, `tier-c-half-on-save`) :
  bug du CŒUR Foundry 14.370, reproductible en jeu réel — cibler un token (`setTarget()`, API
  standard) plante l'animation de la flèche de ciblage (`TypeError` dans
  `Token#_drawTargetArrows`), faisant échouer Cypress sur le rendu avant même d'atteindre les
  assertions métier. `cypress/support/e2e.js` filtre désormais spécifiquement cette seule
  exception (message + pile d'appel) ; toute autre exception continue de faire échouer le test
  normalement. Vérifié : le modèle (cible, flags) est bien mis à jour malgré le crash de rendu.
- **4 specs** (`subclass-cleric`, `subclass-paladin` ×2, `subclass-warlock`) : sélecteur de test
  générique `useFeatureCharge` alors que l'Item testé a une vraie mécanique distincte
  (`requiresRoll`/jet, `savingThrow`, réserve `costsResource` partagée, `grantsCondition`) qui
  emprunte une autre branche du gabarit — bouton et assertions corrigés pour chacun.
- **1 spec** (`subclass-sorcerer`) : même famille que `goToSpellLevel` manquant (onglets de sort
  par palier, commit `7a1719d`) déjà connue sur d'autres specs — palier résolu dynamiquement
  (le sort octroyé peut être de niveau 1 ou 2 selon la création).
- **1 spec** (`initiate-magic-feat`) : aucun changement — confirmé contamination d'un run
  concurrent antérieur (piège déjà documenté), repasse au vert isolément sans modification.
- **1 spec** (`hunters-defense-automation`) : révélait en fait le vrai bug `unsetFlag` ci-dessus
  — assertion mise à jour (`.to.be.false`, pas `.to.be.undefined`) pour refléter la valeur
  réellement persistée par le correctif.

## [1.0.1] - 2026-11-14

**Outillage de test uniquement — aucun fichier livré du système n'est modifié** (`system.json`
ne référence ni `package.json` ni `node_modules/`, cf. `.github/workflows/release.yml`).

**Foundry VTT de test : 14.367 → 14.370** (`FOUNDRY_VERSION` dans `.env`, image
`felddy/foundryvtt` alignée en v14.370.0). Deux changements du cœur Foundry cassaient toute la
suite E2E, corrigés :
- **Nouveau middleware CSRF** (`dist/server/express.mjs`) : tout POST qui ne prouve pas son
  origine (`Sec-Fetch-Site: same-origin`, ou un `Origin` égal à `<protocole>://<Host>`) est
  rejeté en 400 `{"error":"The request could not be processed."}`. Impacte les `cy.request`
  POST, qui partent du process Node de Cypress et ne posent aucun en-tête `Sec-Fetch-*` :
  l'en-tête est désormais explicite dans `cypress/support/e2e.js` et `system-load.cy.js`.
- **Écran `/join` entièrement rendu côté client** et retour à un `select[name="userId"]`
  (14.367 l'avait remplacé par un `input[name="username"]`), dont les `<option>` portent l'id
  de l'utilisateur en valeur et son nom en libellé.

**Cypress 15 → 16** — deux ruptures traitées :
- `Cypress.env()` a été **supprimé** : les 6 valeurs de configuration du harnais passent par
  `expose` / `Cypress.expose()` (aucune n'est un secret, elles sont en clair dans
  `cypress.config.js`) ; `cy.env()` reste la voie des vraies valeurs sensibles.
- La parade historique à la protection anti-clickjacking de Foundry (`cy.intercept` qui
  supprimait l'en-tête `Sec-Fetch-Dest`) **ne fonctionne plus** : Chrome pose ces en-têtes après
  la couche d'interception. La connexion passe donc par un `POST /join` hors navigateur puis un
  `cy.visit("/game")` — nouvelle commande `cy.joinWorldAs(nom)`, dont `cy.loginAsGM()` et
  `cy.loginAsPlayer()` dérivent. Piste écartée en cours de route : le flag Chrome
  `--disable-features=FetchMetadataDestination` (sans effet, feature stabilisée et flag retiré).

**Autres dépendances de développement** : jsdom 25 → 29, Playwright 1.48 → 1.65, axe-core 4.13 →
4.14, Handlebars 4.7.8 → 4.7.10, wait-on 9.1 → 9.5. **CI** : Node 20 → 24
(`.github/workflows/test.yml`), Cypress 16 exigeant Node ≥ 22.

## [1.0.0] - 2026-09-08

**Média** — L'illustration de couverture (`type: "setup"`) passe de PNG à JPEG :
`assets/media/cover.png` (3,7 Mo) → `assets/media/cover.jpg` (~560 Ko, qualité 90),
et l'URL `media` de `system.json` est mise à jour en conséquence. La couverture n'est servie
que depuis `raw.githubusercontent.com` sur `master` : elle n'apparaît qu'après un push, avec un
délai de cache CDN GitHub (~5 min) et le cache média de Foundry (redémarrage conseillé).

**Dépréciations Foundry v13/v14** — deux accès à des API dépréciées, signalés dans la console
au chargement du monde, sont corrigés :
- `foundry.utils.objectsEqual` → `foundry.utils.equals` (renommé en v14 ; seul site de prod :
  `diffPatch()` dans la resynchronisation du contenu de référence).
- `DocumentSheetConfig` global → `foundry.applications.apps.DocumentSheetConfig` (namespacé
  depuis la v13 ; enregistrement des 13 fiches Actor/Item au `init`).

**Correction** — Onglet Équipement : les boutons Attaque/Dégâts d'une arme équipée passaient
en pleine largeur et s'empilaient (le reset `button { width: 100% }` du cœur Foundry l'emportait,
`.equipment-roll-btn` ne fixant pas sa largeur) — `width: auto` explicite, même correctif que
`.roll-btn`. Couvert par `tests/visual/layout.test.js`.

**Couche joueur** — Revue finale de la fiche, points de finition :
- **Maîtrise de compétence** : côté Joueur, simple libellé au lieu d'une case à cocher grisée
  (elle a l'air interactive sans l'être — même correctif que la maîtrise de sauvegarde).
- **Épuisement** : le pas-à-pas ± est réservé au MJ (état punitif, comme les PV et le niveau —
  valeur toujours visible du Joueur). Nouveau : un **repos long retire un niveau d'Épuisement**
  (SRD 5e). Verrou `preUpdateActor` (`dndCustomExhaustionChange`) contre toute modification
  Joueur hors repos.
- **Infobulles** : les onglets Statistiques/Capacités/Équipement/Inventaire passent de `title`
  (natif, ~1 s de délai) à `data-tooltip` (infobulle Foundry stylée, instantanée) — cohérent
  avec l'en-tête.
- **Glisser-déposer** : indication ajoutée sur l'onglet Capacités (glisser Sort/Capacité/Langue
  depuis un compendium) ; texte du Guide du Joueur corrigé (les langues s'ajoutent sur l'onglet
  Capacités, plus l'onglet Journal).
- **Indicateurs Action / Action bonus / Réaction** : l'infobulle rappelle désormais « cliquer
  pour basculer disponible / utilisé ».

**Ajout** — Bouton « Guide du Joueur » (icône ?) dans l'en-tête de la fiche de personnage : ouvre
directement le Journal éponyme, point d'entrée manquant vers la documentation en jeu à laquelle
renvoient déjà les infobulles de glossaire. Couvert par `reference-sheets.cy.js` > T-REF-005 (joué
en session Joueur — vérifie aussi l'accès de bout en bout).

**Correction** — Les Journaux « Guide du Joueur » et « Comparatif des Origines » étaient créés
visibles du MJ seul (`ownership.default = 0`, défaut Foundry) : les joueurs, à qui cette
documentation en jeu est pourtant destinée (la couche d'infobulles de la fiche y renvoie), ne
pouvaient pas les ouvrir. Ils sont désormais créés en « Observateur » ; un monde créé avant ce
correctif voit ces deux Journaux remontés automatiquement au chargement (jamais redescendus, les
droits par utilisateur ne sont pas touchés — le « Guide du MJ » reste privé). Nouveau garde-fou
E2E `journal-visibility.cy.js`.

**Refactor** — Backlog de lisibilité :
- Les blocs dupliqués des 9 fiches d'Item (`templates/item/*.hbs`) sont extraits en 4 partials
  Handlebars communs (`templates/item/parts/` : `header.hbs`, `price.hbs`, `description.hbs`,
  `reaction-trigger.hbs`), préchargés au hook `init`. −180 lignes de duplication.
- Le contenu HTML « liste de boutons radio libellé + description » des fenêtres `DialogV2` de
  choix (sous-classe, Don, forme de Forme sauvage) → `radioListDialogContent()`
  (`helpers/dialog-content.js`), styles inline mutualisés.

Zéro changement de rendu. Validé par `npm test` (900) + `item-sheets`, `reference-sheets`,
`damage-types-armor`, `tab-equipment`, `tab-inventory`, `accessibility`, `level-up`, `wild-shape`
(E2E). Au passage : `reference-sheets.cy.js` > T-REF-004 dé-flakisé (le ré-import de fond du hook
`ready` recréait l'Origine supprimée juste avant le clic — flake ~1/3 préexistant).

**Tests** — Correction des specs Cypress signalées « flaky / obsolètes » pendant la découpe
pré-1.0 (aucune régression du refactor — vérifié par `git stash`/`checkout`) :
- `spell-slot-recovery.cy.js` : le Magicien reçoit d'office « Récupération arcanique »
  (elle-même `recoversSpellSlots`), donc `#offerSpellSlotRecoveries` enchaînait deux fenêtres et
  l'assertion échouait sur la seconde — la spec retire les Capacités de récupération pré-existantes
  pour n'en tester qu'une.
- `action-economy.cy.js` (« premier jet d'attaque du tour ») : le message du jet est posté avant
  l'`update` qui décoche `actionAvailable` — assertions regroupées dans un `should()` qui retente.
- `spell-grants-condition.cy.js` : les 2 sorts de test sont « concentration » — le 2e postait un
  message « concentration rompue » en plus ; reset de `concentratingOn` entre les tests.
- `paladin-channel-divinity.cy.js`, `spell-grants-condition.cy.js` : baseline `game.messages.size`
  capturée une fois le flux de chat au repos.
- `initiate-magic-feat.cy.js`, `subclass-fighter.cy.js` : `goToSpellLevel(n)` manquant (onglets
  de sort par palier, commit `7a1719d`).

**Correction** — `chooseSpellSlotRecovery` (répartition d'une récupération d'emplacements) :
une saisie qui dépasse le total ou la capacité d'un palier est désormais **bornée** au lieu
d'être rejetée avec une erreur — le callback renvoie toujours un objet valide, ce qui évite un
`Object.entries("ok")` sous Foundry v13+ (`DialogV2.wait` retombant sur la chaîne d'action quand
le callback renvoie `null`). Clé i18n `DND_CUSTOM.Spells.RecoveryInvalid` devenue inutile, retirée.

**Refactor** — Découpe pré-1.0 (le dépôt passant en privé après le tag, le code est figé dans son
meilleur état). **Phase 1/3** : 3 helpers transverses de `actor-sheet.js` deviennent des fonctions
de module, prérequis à la découpe de la fiche en mixins (un `#`-privé ne franchit pas une frontière
de classe) :
- `#itemFromTarget` → `itemFromTarget(actor, el)` (`helpers/sheet-items.js`) — 18 sites +
  4 dans `InventoryDragDropMixin`, fin du doublon signalé au backlog.
- `#consumeActionEconomy` → `consumeActionEconomy(actor, item)` (`helpers/action-economy.js`).
- `#consumeFeatureCharge` → `consumeFeatureCharge(item)` (`helpers/feature-charges.js`).

Zéro changement de comportement. Validé par `npm test` + specs Cypress ciblées (onglets
Capacités/Sorts/Inventaire/Équipement, économie d'action, réserves de Capacité).

**Refactor** — Découpe pré-1.0, **Phase 2/3** : `scripts/sheets/actor-sheet.js` passe de ~2800 à
~1240 lignes, ses gestionnaires d'action éclatés en 4 mixins ApplicationV2 (même pattern que
`InventoryDragDropMixin`, `DEFAULT_OPTIONS.actions` fusionné sur la chaîne) :
- `WildShapeSheetMixin` — Combat monté + Forme sauvage.
- `RestAndLevelingSheetMixin` — repos court/long, montée de niveau, ASI/sous-classe.
- `FeatureActionsSheetMixin` — jet/sauvegarde/état/charges/manœuvres de Capacité, test opposé
  Agripper/Bousculer, Magie d'initié, compagnon animal, toggles d'économie d'action.
- `SpellcastingSheetMixin` — incantation (coût, concentration, lumière, délégation par type de
  sort, jet de dégâts différé). `#onSelectSpellLevel` (état d'onglet) reste dans la classe.

Helpers de module extraits au passage (partagés classe ↔ mixins) : `helpers/roll-modifiers.js`
(`attackRollOptions`, `conditionRollEffects`), `helpers/turn-undead.js` (`isUndeadDestroyed`),
`helpers/token-light.js` (`setTokensLight`), `helpers/sheet-items.js`, `helpers/feature-charges.js`,
`consumeActionEconomy` dans `helpers/action-economy.js`.

Zéro changement de comportement. Validé par `npm test` (894) + une large batterie de specs
Cypress par mixin (wild-shape, level-up, tab-stats, tab-abilities, srd-generic-subclasses,
turn-undead, tier-c-destroy-undead, metamagic, spell-saving-throws, deferred-rider-spells,
damage-types-magical, combat-criticals, sentinel-mounted-combat, tier-c-rage…).

**Refactor** — Découpe pré-1.0, **Phase 3/3** : `scripts/dnd-custom-ai.js` passe de **813 à
~300 lignes**. Ses 21 hooks de règles sont regroupés en 5 modules `helpers/*-hooks.js`, chacun
exposant un `registerXxxHooks()` appelé au chargement à la position historique du groupe (ordre
d'enregistrement préservé — même pattern que `helpers/chat-message-hooks.js`) :
`security-hooks.js` (verrous de champs non-MJ), `token-actor-hooks.js` (cycle de vie d'un Actor),
`equipment-hooks.js` (règles d'équipement), `hit-point-hooks.js` (PV / mort / agonie / XP de PNJ,
le `preUpdateActor` de snapshot des PV reste avant les `updateActor` qui le lisent),
`combat-effect-hooks.js` (économie d'action, durée de Rage, immunités de condition, fin de combat).
L'entry file ne garde plus que `init` / `ready` / les 3 loaders JSON.

Zéro changement de comportement. Validé par `npm test` (897) + specs Cypress par module
(permissions, npc-sheet, wizard, gm-token-sync, level-up, tab-equipment, tab-inventory, tab-stats,
combat-tracker, wild-shape, tier-c-rage, condition-immunity-generalized, action-economy).

**Dépôt** — `.idea/` (config IDE) et `maquettes/` (~8,6 Mo de maquettes HTML/PNG de conception)
retirés du suivi git et ajoutés au `.gitignore`. Les fichiers restent en local (des commentaires
de code y renvoient toujours comme rationale de conception) ; l'historique git n'est pas réécrit.

**Compatibilité** — `system.json` : `compatibility.minimum` passe de `"13"` à `"14"`. La v13
n'avait jamais été réellement testée (seule la v14 l'est) ; la déclarer compatible était
optimiste. Docs alignées.

**Manifeste** — `system.json` : champs `readme` (vers `README.md` sur GitHub) et `media`
(`type: "setup"` → `assets/media/cover.png`, capture de la fiche personnage) ajoutés pour la
fiche du système dans le gestionnaire de packages Foundry.

**Documentation** — Ajout d'un `README.md` à la racine (présentation, statut, index de
documentation, mode opératoire des tests — dont la couche E2E Docker/Cypress/Quench —, CI et
release, licence, route vers la 1.0.0). Il **renvoie** aux docs de conception pour la stack, les
invariants et l'arborescence plutôt que de les recopier. `ClaudeFiles/CONCEPTION_TECHNIQUE.md`,
`CONCEPTION_FONCTIONNELLE.md` et `ANOMALIES_ACTIVES.md` sortent du `.gitignore` et sont désormais
versionnés.

**Refactor** — Reprise du backlog de simplification du 2026-08-18 (items reportés faute de filet
de test E2E, désormais validables), duplications verbatim supprimées, zéro changement de
comportement :
- Formule de la barre de vie (`hpPercent`) dupliquée dans les 3 fiches d'Actor →
  `hitPointsPercent()` (`helpers/rules.js`, + 6 tests unitaires).
- `schemaFromKeys()` dupliquée dans `character-data.js` / `npc-data.js` → `data/shared-schema.js`.
- `loadJson()` / `fetch(...).json()` réécrit 6× (2 Journaux-guide, `content-import.js`,
  `dnd-custom-ai.js`) → `loadSystemJson()` (`helpers/system-json.js`).
- `_preparePartContext` (expose `context.tab` par PART) identique dans les 3 fiches d'Actor →
  `InventoryDragDropMixin`.
- Résolution `this.actor.items.get(target.closest("[data-item-id]")…)` réécrite ~18× dans
  `actor-sheet.js` → méthode privée `#itemFromTarget(target)`.
- Les 3 `ensure*Journal()` (Guide du MJ, Guide du Joueur, comparatif des Origines), quasi
  identiques (garde MJ + « ne pas écraser un Journal du même nom » + `pages.map` avec `sort`
  = (index + 1) × 100) → `ensureGmAuthoredJournal(title, buildPages, { ownership })`
  (`helpers/journal.js`), `buildPages` appelé après les gardes (pas de travail inutile hors MJ /
  Journal déjà présent). `ownership: { default: NONE }` du Guide du MJ toujours passé
  explicitement.
- `GearData` / `ToolData` (`data/item-data.js`) réinventaient `weight`/`quantity`/`equipped`
  (identiques aux armes/armures) : nouveau `equippableItemFields()` partagé par les 4 types
  physiques, dont `physicalItemSchema()` (armes/armures/objets) qui y ajoute `description`.
  `ToolData` garde son `descriptionRP` distinct — aucun champ `description` ajouté.
- Bloc `context.conditions` / `context.activeConditions` (liste des états SRD + sous-ensemble
  actif) dupliqué verbatim entre la fiche personnage et la fiche PNJ → `conditionsContext(actor)`
  (`helpers/sheet-conditions.js`).
- Bloc `damageAffinityGroups` (3 groupes de cases résistances/immunités/vulnérabilités) +
  `damageAffinitySummary`, dupliqués entre la fiche personnage et la fiche PNJ (seule la source
  des `SetField` diffère : `system.combat` vs `system`) → `damageAffinityGroups(affinities)` /
  `damageAffinitySummary(groups)` (`helpers/damage-affinity.js`).
- `InventoryDragDropMixin` : 4 résolutions `this.actor.items.get(…closest("[data-item-id]")…)`
  (glisser, éditer une ligne, supprimer, voir) unifiées via une méthode privée `#itemFromTarget`
  du mixin (pendant de celle de `DndCustomActorSheet`, un `#`-privé n'étant pas partageable
  entre classes).

Validé par des specs Cypress ciblées (`character-sheet.cy.js`, `vehicle-sheet.cy.js`,
`npc-sheet.cy.js`, `content-resync.cy.js`, `tab-journal.cy.js`, `tab-abilities.cy.js`,
`tab-equipment.cy.js`, `tab-inventory.cy.js`, `tab-stats.cy.js`, `wild-shape.cy.js`,
`item-sheets.cy.js`, `damage-types-physical.cy.js`, `damage-types-magical.cy.js`, `drag-drop.cy.js`,
+ contrôles jetables : recréation des 3 Journaux via le hook `ready`, schéma des 4 types d'Item
physique, suppression/ouverture d'une ligne d'inventaire) en plus de la suite unitaire (888 tests).

**Corrigé** — Sculpteur de sorts / sort à sauvegarde lancé par un Joueur sur un PNJ qu'il ne
possède pas : `#castSaveSpell` et `#applySpellCondition` (`actor-sheet.js`) appelaient
directement `targetActor.setFlag(...)` et `targetActor.toggleStatusEffect(...)` sur la cible,
d'où "User lacks permission to update ActorDelta..." côté Joueur (bug pré-existant, révélé par le
refactor de `#onCastSpell`). Les deux appels passent désormais par le relais vers le MJ actif :
`requestActorUpdate` pour le flag `pendingSpellSaveOutcome`, nouveau `requestToggleStatusEffect`
(+ `registerStatusEffectRelay`) dans `helpers/actor-relay.js` pour la condition — même mécanisme
que `applyDamageToTargets`. Validé par `srd-generic-subclasses.cy.js` (« Sculpteur de sorts »),
`metamagic-careful-heightened.cy.js` et `spell-grants-condition.cy.js`.

**Refactor** — Revue clean code demandée par l'utilisateur (2026-09-05), les 3 points identifiés
traités sans changement de comportement :
- Options d'avantage/désavantage/critique d'un jet d'attaque, dupliquées verbatim entre
  `#onRollWeaponAttack` et `#onCastSpell`, factorisées dans `attackRollOptions()`
  (`actor-sheet.js`).
- Libellés `attackBonusLabel`/`damageLabel` d'un profil d'attaque, dupliqués entre `actor-sheet.js`
  (Forme sauvage) et `npc-sheet.js`, factorisés dans `formatAttackLabels()` (`helpers/rules.js`).
- `#onCastSpell` (~285 lignes, une dizaine de mécaniques mélangées) scindé en 5 méthodes privées
  (`#resolveSpellSlotCost`/`#applySpellConcentration`/`#castAttackSpell`/`#castSaveSpell`/
  `#castHealSpell`/`#applySpellCondition`), l'orchestrateur ne fait plus qu'enchaîner les étapes.

Validé par des specs Cypress ciblées (onglet Capacités/Sorts, Métamagie, halfOnSave, sous-classes
SRD génériques) en plus de la suite unitaire complète — a révélé au passage 2 tests obsolètes
supplémentaires (même piège que `tab-abilities.cy.js`, cf. entrée suivante) et un bug de
permission pré-existant sur Sculpteur de sorts (cf. `ANOMALIES_ACTIVES.md`).

**Corrigé (tests)** — `cypress/e2e/metamagic-careful-heightened.cy.js`,
`cypress/e2e/srd-generic-subclasses.cy.js` et `cypress/e2e/deferred-rider-spells.cy.js` (2 tests :
« Malédiction du sorcier », « Porte dimensionnelle ») : même piège que `tab-abilities.cy.js`
ci-dessous (bouton de sort caché par son `.spell-level-group` inactif) — nouveau helper
`goToSpellLevel` ajouté dans chacun.

**Corrigé (tests)** — `cypress/e2e/tab-abilities.cy.js` : 7 tests (T-ABIL-010/011/013/014/019/
024/026) échouaient sur `cy.click()` d'un bouton de sort caché par son `.spell-level-group`
parent (`display: none`). Diagnostic : test jamais mis à jour depuis l'ajout des onglets par
palier de sort (commit `7a1719d`, 2026-08-27, un seul palier visible à la fois) — le magicien
de fixture a un tour de magie en permanence, donc le palier 0 reste toujours celui actif par
défaut, jamais mis à jour vers le palier réellement testé (≥1). Pas un bug applicatif. Fix :
nouveau helper `goToSpellLevel(level)`, appelé avant chaque interaction avec un sort de niveau
≥ 1. 25/25 désormais verts.

**Corrigé (tests)** — `cypress/e2e/tier-a-mechanics.cy.js` : T-TIERA-MOONWILD-001 (PV
temporaires de Forme sauvage de combat) attendait 0 au lieu de 2×niveau. Diagnostic : le
personnage de fixture (Druide) restait au niveau 1 par défaut alors que
`DND_CUSTOM.wildShapeForms` (config.js) exige le niveau 2 pour toute forme — `#onEnterWildShape`
s'arrêtait donc silencieusement avant même d'ouvrir le dialogue de choix de forme (aucune forme
"disponible"). Le test ciblait en plus un Actor `wildShapeForm` créé à la main au lieu du vrai
résultat du choix de forme (`system.combat.wildShapeActorId`). Pas un bug applicatif. Fix :
montée de niveau du personnage de fixture (même pattern que `wild-shape.cy.js`) + interaction
réelle avec le dialogue de choix + lecture du bon Actor. 7/7 désormais verts.

**Refactor** — Revue clean architecture demandée par l'utilisateur (2026-09-05), les 3 chantiers
identifiés traités sans changement de comportement :
- Factorisation du pattern "relais socket vers le MJ actif", jusqu'ici tripliqué
  indépendamment dans `actor-relay.js`/`companion.js`/`wild-shape-form.js`, dans un nouveau
  `scripts/helpers/gm-relay.js` (`createGmRelay`).
- Extraction de ~600 lignes de `scripts/dnd-custom-ai.js` (1431 → ~820 lignes) sans lien avec
  son rôle de point d'entrée : résolution des dégâts/soins/résistances
  (`scripts/helpers/damage-resolution.js`) et les 9 hooks `renderChatMessageHTML` du système
  (`scripts/helpers/chat-message-hooks.js`).
- `DndCustomActorSheet#_prepareContext` (`actor-sheet.js`, ~500 lignes mêlant une quinzaine de
  concerns) scindé en 9 méthodes privées `#prepareXContext`, une par domaine (identité de
  classe/Origine, économie de combat, progression, caractéristiques/compétences, items,
  langues/sorts, inventaire, états/résistances, capacité de charge) — pur déplacement de code,
  ordre d'appel préservé (plusieurs méthodes lisent un champ de contexte posé par la
  précédente).

Validés par des specs Cypress ciblées en plus de la suite unitaire complète — le dernier
chantier (le plus large en surface, chaque onglet de la fiche personnage en dépend) par 6
specs (`character-sheet`, `tab-stats`, `tab-abilities`, `tab-inventory`, `wizard`,
`permissions` : 96/103, les 7 échecs restants prouvés pré-existants par un test de contrôle
sur le code d'avant refactor).

**Documenté** — Point 3 de la revue "prêt pour la V1 ?" du 2026-09-04 : audit des licences
des icônes tierces dans `assets/icons/`. Environ 166 fichiers sur 217 (sous-classes,
capacités, dons, une partie des sorts) proviennent du wiki Baldur's Gate 3 (copyright
Larian/WotC) et de packs tiers ("Saethos Shared Icons", sprites génériques) à la licence non
confirmée — détail par dossier ajouté à `assets/icons/MISSING.md`. Décision retenue : pas de
remplacement icône par icône pour l'instant, le dépôt GitHub passera en privé à la fin du
développement (après la dernière release publique).

**Ajouté** — Fichier `LICENSE` à la racine (point 4 de la revue "prêt pour la V1 ?" du
2026-09-04) : CC BY-NC-SA 4.0 pour le code et le contenu original du système (usage
personnel/non commercial), plus une mention d'attribution CC-BY-4.0 pour le contenu adapté
du System Reference Document 5.1 (Wizards of the Coast). Fichier ajouté à l'archive de
release (`.github/workflows/release.yml`) et référencé depuis `system.json` (`license`).

**Corrigé** — Dette technique "les compendiums ne se remettent jamais à jour"
(`ClaudeFiles/ANOMALIES_ACTIVES.md`) : `importSystemContent()` (`scripts/helpers/content-import.js`)
ne se contentait jusqu'ici que d'ajouter les entrées absentes par nom — une entrée déjà présente
(Item du monde ou document de compendium) restait figée dans son état d'import initial, même après
une correction du JSON source. Ajout d'une seconde passe qui détecte et écrase (choix explicite :
le JSON reste l'unique source de vérité pour ce contenu de règles) toute entrée déjà présente dont
`img`/`system` diffère du JSON, en patch partiel (seuls les champs qui diffèrent sont réécrits, un
seul `updateDocuments()` par catégorie). 3 nouveaux tests E2E (`content-resync.cy.js`) valident
l'absence de faux positif sur tout le contenu existant, la resynchronisation d'un document de
compendium modifié à la main, et celle d'un Item du monde. Corrigé au passage, découvert pendant la
vérification en conditions réelles : `world-items/weapons.json` stockait des portées fractionnaires
(Sarbacane, Filet) que le schéma d'Item (`NumberField({integer:true})`) a toujours arrondies
silencieusement en écriture — sans correction, le nouveau mécanisme les aurait réécrites en boucle
à chaque appel ; réalignées sur leur équivalent entier (cohérent avec les 13 autres armes).

**Corrigé** — Bug "fiche visible pendant l'assistant de création" (5e signalement depuis
2026-08-19, `ClaudeFiles/ANOMALIES_ACTIVES.md`) : root cause enfin identifiée grâce à une repro
exacte fournie par l'utilisateur (bouton natif "Créer un Acteur" de la sidebar) puis confirmée
par un traçage en direct sur une instance Foundry réelle. La boîte de dialogue "Créer un Acteur"
(Foundry v13+, `DialogV2`) rend la fiche directement depuis le callback de son bouton "ok",
indépendamment de `options.renderSheet` (mécanisme sur lequel comptaient les 4 correctifs
précédents) et avant que l'assistant de création n'ait eu le temps de s'enregistrer dans le
registre des fenêtres ouvertes de Foundry. Nouveau `openWizardActorIds` (Set synchrone,
`character-creation-wizard.js`) ferme cette fenêtre de course sans dépendre d'aucune hypothèse de
timing. Deux nouveaux tests E2E (T-WIZ-022/023, `wizard.cy.js`) pilotent pour la première fois la
VRAIE boîte de dialogue native (au lieu d'une simulation via `Actor.create()`) — la seule façon
de couvrir ce chemin, et la raison pour laquelle ce bug avait échappé à l'E2E jusqu'ici.

**Corrigé** (repéré pendant l'investigation ci-dessus) : le titre de la fenêtre de la fiche
personnage affichait la clé i18n brute non résolue (`TYPES.Actor.character: <nom>`) au lieu d'un
libellé propre — `lang/en.json`/`lang/fr.json` ne déclaraient de libellé `TYPES.Actor`/`TYPES.Item`
que pour une partie des types du système. Les 5 types d'Actor et 10 types d'Item ont maintenant
tous un libellé dans les deux langues (visible aussi dans le menu déroulant "Type" de la boîte de
dialogue "Créer un Acteur"/"Créer un Item").

Enrichissement du style de jet de chat (retour d'une maquette externe fournie par l'utilisateur,
`maquettes/chat-roll-style-stitch/`) — version "sobre" : ce qui sortait du cadre réel du chat
Foundry (chrome de session, compositeur personnalisé, badge de DD affiché au joueur — contraire
à un choix de conception déjà pris) a été écarté. Repris uniquement ce qui rentre dans la vraie
structure du message :
- **Médaillon d'icône de classe** en tête de carte, résolu depuis le `speaker` du message
  (`DND_CUSTOM.classFlavorIcon`, déjà utilisé sur l'onglet Capacités) — rien pour un PNJ.
- **Accent de couleur selon le type de jet** : ambre (attaque), violet (sauvegarde — y compris
  sauvegarde de la mort et de concentration, désormais aussi marquées), rouille (dégâts), vert
  (soin) ; un coup/échec critique garde son halo existant, jamais cumulé. Nouveau flag
  `attackRoll` dans `rollCheck` (posé quand `compareToTargetAc` est vrai) ; `savingThrowRoll`
  étendu aux jets de sauvegarde imposés à une cible (Capacité/sort) et au jet de concentration,
  en plus des sauvegardes du personnage lui-même.
- **Coins ornés**, discrets (4 petits repères "cire" en CSS pur, sans nouvel élément).
- **Résultat du jet centré** (retour de test).

Style "parchemin déchiré" sur les cartes de jet de dés générées par ce système, dans le chat
(demande explicite de l'utilisateur, plusieurs itérations visuelles cf. `maquettes/chat-roll-style/`) :
bord irrégulier, vraie texture parchemin (déjà livrée), libellé en serif, résultat souligné d'un
trait de cire — distinct au premier coup d'œil d'un jet tapé à la main (`/r`, style Foundry
inchangé). Marqué à la source par un nouveau helper `sheetRollFlags()` (`helpers/rolls.js`),
posé sur la quasi-totalité des `Roll#toMessage`/`RollTable#toMessage` du système (jets de
caractéristique/sauvegarde/compétence/attaque, dégâts, soins, jets de Capacité, tests opposés,
sauvegarde de la mort, jet de concentration, relances Chanceux/Chance du Fiélon/Indomptable/
Inspiration, tirage de Magie sauvage) — jamais deviné depuis le speaker, jamais posé sur un jet
tapé à la main. Classe `.dnd-sheet-roll` posée par un hook `renderChatMessageHTML` dédié, stylée
hors du bloc `.dnd-custom-ai` (même principe que le style existant des coups/échecs critiques).
Nouveau test unitaire (`tests/unit/rolls.test.js`) pour `sheetRollFlags`. 879 tests verts.

Infobulles de glossaire sur la fiche de personnage (demande explicite de l'utilisateur) : tous
les libellés « techniques » de la fiche portent désormais un `data-tooltip` qui affiche, au
survol, une définition tirée du glossaire (`scripts/data/glossary.json` — même source que la
page « Glossaire » du Guide du Joueur, désormais indexée par un slug ASCII stable). Couverts :
PV, PV temporaires, CA, Vitesse, Initiative, Perception passive, points d'inspiration, niveau,
XP, classe, sous-classe, origine ; Action / Action bonus / Réaction, Repos court / long ;
caractéristique, modificateur, jet de sauvegarde, bonus de maîtrise, épuisement, états,
sauvegardes de la mort, compétences, avantage d'origine / désavantage d'armure / aptitudes
multiples ; DD et bonus d'attaque des sorts, emplacements de sorts, tours de magie, Magie de
Pacte, concentration, rituel ; monnaie, poids porté / capacité de charge, emplacements
d'équipement, non-maîtrise. Le glossaire passe de 25 à 43 entrées. Nouveau helper Handlebars
`glossaryTip`, glossaire chargé au `ready` sur `game.dndCustomAi.glossary`. Les infobulles
manuelles redondantes de `lang/*.json` (10 clés `*Tooltip`) sont supprimées au profit du
glossaire (source unique). Migration `title=` → `data-tooltip=` sur ces éléments (infobulle
stylée Foundry au lieu de l'infobulle navigateur) ; jamais les deux sur un même élément.
Garde-fous : `tests/dom/templates.test.js` (présence et contenu des infobulles, absence de
double `title`/`data-tooltip`).

Fiche de personnage joueur — en-tête compact tenant dans une fenêtre de 708 × 768 px (demande
explicite de l'utilisateur, maquette `maquettes/fiche-708x768/`). L'en-tête passe des 3 colonnes
de statistiques à 3 bandes fines empilées : identité (portrait réduit, classe/sous-classe/origine
sur une ligne, niveau + jauge d'XP), constantes toujours visibles quel que soit l'onglet (PV, CA,
Vitesse, Initiative, Perception passive, Inspiration) et économie d'action + repos. La fenêtre
s'ouvre désormais à 708 × 768 (au lieu de 720 × 720) et reste librement redimensionnable au-delà.
Aucun changement fonctionnel : tous les champs, jets et actions (`data-action`) sont conservés à
l'identique ; la fiche PNJ n'est pas touchée (bloc CSS `.sheet-header-compact` scopé). Nouveau
garde-fou visuel `tests/visual/layout.test.js` : l'en-tête reste sous ~300 px de haut et la bande
de constantes ne se scinde pas en 2 lignes à 708 px de large.

Onglet Statistiques resserré dans la foulée (retours utilisateur successifs) : les cases de
caractéristiques ne gonflent plus (la valeur ne s'étire plus dans `.ability-main`, bloc
MOD./SAUV. collé à droite) — la colonne se contente de ~284 px au lieu de 368 px ; et les
gouttières latérales de cet onglet passent de 1,1 rem à 0,5 rem. La liste des compétences y
gagne près de 100 px de large. La case à cocher de maîtrise de sauvegarde (session MJ) tient
toujours dans chaque case.

Refonte "Forme sauvage" (Druide, demande explicite de l'utilisateur : mécanique jugée trop
compliquée à gérer) : le ciblage manuel d'un jeton préparé à l'avance par le MJ est remplacé par
un dialogue de choix parmi les formes accessibles au niveau du personnage (`DND_CUSTOM.
wildShapeForms`, filtré par CR, `scripts/helpers/config.js`), tirées du compendium "Adversaires"
déjà existant. L'Actor de la forme est créé/réutilisé automatiquement par personnage ET par forme
(`scripts/helpers/wild-shape-form.js`), sans plus jamais nécessiter de préparation MJ en amont.
CA/Vitesse/attaques de la forme sont désormais accessibles et jouables directement depuis l'onglet
Statistiques du personnage, sans ouvrir de fiche séparée. Le mécanisme de PV séparés (2e réserve,
retour automatique à 0 PV, SRD 5e) reste inchangé.

Retour de test : la liste de Sorts de l'onglet Capacités (triée par niveau) imposait de
scroller pour atteindre les paliers hauts (ex. niveau 5+) — regroupée en onglets par niveau
("Tours"/"Niv. 1"/"Niv. 2"/...), un seul palier affiché à la fois. Bascule purement visuelle
côté client (`#onSelectSpellLevel`, `actor-sheet.js`), sans `actor.update()` ni re-render ; le
palier sélectionné est mémorisé sur l'instance de la fiche (`#activeSpellLevel`) pour survivre
à un re-render déclenché ailleurs (ex. lancer un sort met à jour les emplacements).

4 retours de test sur la fiche de personnage (`images_test/`) : le bouton "Monter" (combat
monté) débordait de son cadre rond (réutilisait `.ability-btn`, taillé pour un seul glyphe "-"/
"+" — nouvelle classe `.ability-btn-text`, largeur auto) ; le tableau complet des résistances/
immunités/vulnérabilités aux dégâts (une case par type, `tab-stats.hbs`) n'est plus affiché
qu'au MJ, un Joueur ne voit désormais qu'un résumé listant les seules entrées déjà actives
(`context.damageAffinitySummary`, `actor-sheet.js`), rien du tout si aucune n'est active, plus
un peu d'espace sous le panneau ; le badge "Monter de niveau" (pilule pleine largeur) remplacé
par un simple bouton rond rouge entre le niveau et la barre d'XP ; les libellés "Sorts de niveau
N" (`.spell-level-subtitle`) mieux démarqués (taille/poids/couleur d'accent + soulignement, au
lieu du gris passe-partout à peine visible).

Compendium "Adversaires" (bestiaire, demande explicite de l'utilisateur) : nouveau compendium
Actor `packs/adversaires` (`world-items/npcs.json`, importé automatiquement comme le reste du
contenu de référence) avec 15 PNJ prêts à l'emploi — 7 humanoïdes du FI 1/8 au FI 3 (Brigand,
Maraudeur, Garde, Espion, Chef de brigands, Mercenaire vétéran, Chevalier) et 8 bêtes sauvages
réelles du FI 0 au FI 1 (Rat, Corbeau, Loup, Sanglier, Serpent venimeux, Panthère, Crocodile, Ours
brun), volontairement aucune créature légendaire/mythique. Chaque PNJ a des attaques réellement
jouables (certains à profil multiple) et son propre butin embarqué (armes/armures/objets).
`content-import.js` généralisé pour peupler un compendium Actor en plus des compendiums Item déjà
gérés (`compendium.documentClass.createDocuments`), et corrige au passage un bug de course réel
(`compendium.index` brut non awaité pouvait renvoyer un index vide au moment du hook `ready`,
dupliquant le contenu importé à chaque rechargement du monde — remplacé par
`await compendium.getIndex()` pour tous les fichiers de référence). Remplace et retire l'ancien
embryon de bestiaire `world-actors/adversaries.json` (v0.9.0, 2026-08-09) : import manuel par
macro, jamais branché sur le pipeline d'import standard, et sans aucune attaque automatisée (texte
libre uniquement). Validé `cypress/e2e/bestiary-adversaires.cy.js` (4/4, 2 runs stables) +
régression `wizard.cy.js` (18/18) + 864/864 unitaires (nouveau bloc de cohérence dédié dans
`tests/data/consistency.test.js`).

Correction de régression : le compagnon animal (Maître des bêtes, Rôdeur) utilisait encore
l'ancien champ `system.attack` (singulier), retiré de `NpcData` lors du passage à `attacks`
(liste) plus tôt dans ce même chantier — le Loup invoqué se retrouvait sans aucune attaque,
silencieusement (Foundry ignore une clé inconnue du schéma sans erreur). Corrigé
(`scripts/helpers/companion.js`), test T-SUB-RANGER-001 renforcé pour vérifier explicitement la
présence d'une attaque sur le compagnon créé.

Points d'inspiration (PI, règle maison, demande explicite de l'utilisateur) : ressource libre
accordée manuellement par le MJ (`system.attributes.inspirationPoints`, sans maximum), distincte
de l'Inspiration bardique du SRD. Un Joueur en dépense un via un bouton apparaissant sous un jet
de caractéristique ou de compétence dans le chat (jamais une sauvegarde ni une attaque) : le jet
d'origine disparaît du chat et un nouveau jet est effectué, résultat toujours conservé (même
désavantageux) — contrairement à Chanceux/Indomptable qui gardent le jet d'origine et postent une
relance à la suite. Validé `cypress/e2e/inspiration-points.cy.js` (4/4, 2 runs stables) +
régression sur `tab-stats.cy.js`/`tier-a-mechanics.cy.js`/`i18n.cy.js` + 805/805 unitaires.

PNJ à plusieurs profils d'attaque (SRD 5e, point 4/6 de la liste "mécaniques jamais modélisées",
cadré avec l'utilisateur point par point) : `NpcData#attack` (profil UNIQUE) devient
`NpcData#attacks` (LISTE) — un vrai bloc de statistiques SRD 5e a souvent plusieurs attaques
distinctes (ex. "Morsure" + "Griffe"). Bouton "Ajouter une attaque"/"Retirer" sur la fiche PNJ,
chaque attaque garde son propre jet Attaque/Dégâts, résolue individuellement (jamais un seul jet
combiné). PNJ déjà créés automatiquement migrés au premier chargement du monde (leur ancien profil
devient le premier élément de la nouvelle liste) ; un PNJ neuf démarre sans aucune attaque
configurée. Validé `cypress/e2e/npc-multiattack.cy.js` (4/4, 2 runs stables) + régression sur 11
suites liées + 803/803 unitaires.

Agripper / Bousculer (SRD 5e, 1er des 6 points de la liste "mécaniques jamais modélisées",
cadré avec l'utilisateur point par point) : au lieu d'une attaque, un personnage peut tenter
d'agripper ou de bousculer une seule créature à sa portée — premier TEST OPPOSÉ de ce système
(les deux camps lancent un d20, comparés entre eux, plutôt qu'un jet comparé à un DD/une CA
fixe). La défense retient le meilleur des jets d'Athlétisme/Acrobaties de la cible. Agripper
réussi : état "Agrippé" posé automatiquement. Bousculer réussi : choix à l'avance entre "à
terre" (état "Prone" automatique) et "repoussé de 1,50 m" (jamais automatisé, simple mention —
ce système ne déplace jamais un token). Validé `cypress/e2e/opposed-check-grapple-shove.cy.js`
(6/6, 2 runs stables) + régression + 802/802 unitaires.

Revue de couverture de tests (2026-08-25, demande explicite) : audit ciblé montée de niveau/
résistances/charges/réactions — déjà testées en grande profondeur en E2E réel. Seule lacune
trouvée : `halfOnSave` (Évasion/Tour de magie renforcé) et résistance/immunité de type, chacune
déjà testée isolément, jamais combinées. Comblé par
`cypress/e2e/spell-save-damage-resistance-interaction.cy.js` (3/3, 2 runs stables) : vérifie que
les 2 réductions s'appliquent bien l'une après l'autre (arrondis séparés), pas qu'une écrase
l'autre. Cahier de test manuel complet (23 chapitres, ~130 scénarios, suivi de progression)
publié en artifact pour un testeur humain.

Chantier "types de dégâts" — Phase 1 (physique, cadrée avec l'utilisateur avant implémentation) :
résistance/immunité/vulnérabilité aux dégâts GÉNÉRIQUES, réglables librement par le MJ sur toute
fiche PNJ ou Personnage (3 nouveaux groupes de cases à cocher), pour les 3 types physiques
(contondant/perforant/tranchant) — jusqu'ici, seules quelques Capacités isolées (Rage, Résilience
draconique...) donnaient une résistance câblée en dur, sans réglage possible ailleurs. Nouvelle
case "Magique" sur les armes et sur le profil d'attaque des PNJ : une source magique contourne
cette résistance/immunité générique (nuance SRD "contre les attaques non magiques"), les
résistances déjà câblées en dur restant toujours actives quel que soit ce réglage (fidèle au SRD,
qui ne prévoit pas cette nuance pour Rage par exemple). Résistance et vulnérabilité sur le même
type s'annulent (dégâts normaux), conformément à la règle SRD explicite.

Chantier "types de dégâts" — Phase 2 (magique) : aucun nouveau code, le mécanisme générique de la
Phase 1 fonctionnait déjà sans condition pour les 10 types magiques (feu, nécrotique, poison,
radiant...) — la nuance "contourné par une source magique" ne concerne QUE les 3 types physiques,
fidèle au SRD (aucun monstre n'a de résistance "au feu sauf source non magique"). Cette phase
n'a donc consisté qu'à valider en E2E réel les cas magiques courants (immunité poison/psychique
morts-vivants/constructs, vulnérabilité radiant, sort à zone touchant plusieurs cibles à la fois
avec une résistance résolue indépendamment pour chacune). Les armes/armures à dégâts combinés
physique+magique restent prévues pour une phase ultérieure.

Chantier "types de dégâts" — Phase 3 (armes et attaques de PNJ à dégâts combinés) : une arme
(`WeaponData#secondaryDamage`) ou une attaque de PNJ (`NpcData#attack.secondaryDamage`) peut
désormais infliger un SECOND type de dégâts bonus, indépendant du premier (ex. épée de feu =
tranchant + feu). Un seul clic sur "Dégâts" poste 2 messages de chat distincts, chacun résolu
indépendamment contre les résistances de la cible (ex. cible résistante au tranchant : tranchant
réduit de moitié, feu intégral — la résistance physique n'est jamais annulée par la présence d'un
second type). Le coup critique double les dés des deux composants. Le composant secondaire ne
reçoit jamais de modificateur de caractéristique ni de bonus de Rage (dés fixes, SRD 5e).

Chantier "types de dégâts" — Phase 4 (armures, cadrée avec l'utilisateur avant implémentation) :
une armure porte désormais sa propre résistance/immunité/vulnérabilité aux dégâts (même
`damageAffinitySchema` que Personnage/PNJ, cf. Phase 1), indépendante des cases génériques déjà
posées sur la fiche — active UNIQUEMENT si l'armure est équipée. Contrairement au champ générique,
la résistance/immunité/vulnérabilité d'une armure n'a PAS la nuance SRD "contre les attaques non
magiques" (une armure qui protège du feu protège du feu, source magique ou non) : les résistances
déjà câblées en dur (Rage...) ont la même règle, seul le champ générique Personnage/PNJ en tient
compte. Se combine avec le champ générique existant selon la règle déjà en place (immunité
prioritaire, résistance+vulnérabilité sur le même type s'annulent). Validé
`cypress/e2e/damage-types-armor.cy.js` (7/7, 2 runs consécutifs stables) + régression 34/34 sur
les suites liées (Phases 1-3, Rage, Voile des anciens) + 798/798 unitaires. Ce chantier "types de
dégâts" est désormais terminé (4/4 phases).

Chantier "mécaniques encore en texte brut" (audit du 2026-08-24) : automatise plusieurs mécaniques
SRD 5e qui restaient du texte purement descriptif. Niveau A (6 mécaniques isolées, chacune réutilisant un mécanisme
déjà en place) : Indomptable, Critique brutal, Instinct sauvage, Affinité de la tempête, Affinité
élémentaire, Forme sauvage de combat. Niveau B (3 généralisations, chacune débloquant plusieurs
sorts/capacités d'un coup) :
- `SpellData#save.appliesCondition` : un sort à sauvegarde peut désormais poser automatiquement une
  condition sur échec (même mécanisme que les Capacités à sauvegarde). Câblé sur Immobilisation de
  personne/de monstre (paralysé), Charme-personne/Domination de personne (charmé), Enchevêtrement
  (entravé).
- `SpellData#grantsCondition` : un sort qui pose un état sans jet associé (ex. Invisibilité,
  Invisibilité suprême) bascule désormais cet état sur la cible au moment du lancer.
- Immunité à une condition généralisée au-delà de Rage sans esprit/Aura de dévotion : deux
  nouvelles conditions homebrew (états à poser manuellement sur l'onglet États, comme "Béni"/
  "Guidé") — Liberté de mouvement (immunité à Entravé) et Protection contre le mal et le bien
  (immunité à Charmé/Effrayé).

Niveau C (les 6 mécaniques restantes, intégralement terminé) :
- Rage (Barbare) : avantage aux tests/sauvegardes de Force, +2 dégâts aux attaques de corps à
  corps à la Force, résistance aux dégâts contondants/perforants/tranchants — les 3 tant que
  l'état "En Rage" (onglet États) est actif.
- Destruction des morts-vivants (Clerc 5) : "Repousser les morts-vivants" détruit désormais un
  mort-vivant (au lieu de simplement le repousser) quand son indice de dangerosité est sous le
  seuil de la table SRD pour le niveau du Clerc.
- Voile des anciens (Paladin, Serment des Anciens) : résistance aux dégâts de sorts en zone de
  3 m, tant que la nouvelle bascule "Voile des anciens" (onglet États) est active.
- Ennemi juré (Rôdeur 1) : choix ponctuel d'un type de créature favori (bouton "Choisir"),
  avantage automatique aux tests de Survie et d'Intelligence contre une cible ciblée de ce type.
- Application des dégâts d'un sort à sauvegarde : tient désormais compte du résultat du jet de
  CHAQUE cible (réussite = moitié des dégâts si le sort le prévoit sinon aucun ; échec = dégâts
  pleins), ce qui n'était jamais le cas auparavant (dégâts pleins systématiques). Débloque au
  passage Évasion (Roublard 7 : réussite = aucun dégât, échec = moitié) et Tour de magie renforcé
  (Magicien Évocation 6 : réussite à un tour de magie = moitié au lieu d'aucun).
- Traque implacable (Paladin, Serment de Vengeance 3) : nouveau bouton dédié (comme les autres
  options de Canalisation divine du Serment) qui désigne la cible actuellement ciblée comme proie
  ("Traqué", onglet États) et consomme la réserve de Canalisation divine. Toute créature autre que
  le Paladin qui l'a désignée subit désormais un désavantage automatique aux jets d'attaque contre
  cette cible (arme/sort d'un personnage, attaque d'un PNJ) tant qu'elle porte l'état — un état
  "Traqué" posé à la main depuis l'onglet États (sans passer par ce bouton) reste un simple
  marqueur visuel, sans désavantage automatique associé.

Chantier "emplacements de sorts par niveau" : remplace le pool unique "Sorts par repos" par de
vrais emplacements 1-9 (SRD 5e), avec surclassement (dépenser un palier supérieur si celui du
sort est épuisé) et cas particulier Magie de Pacte (Occultiste, un seul palier actif, rechargé
aussi au repos court) — voir le détail dans les sections Ajouté/Modifié ci-dessous. **Point
d'attention testeurs** : au premier chargement après mise à jour, les charges de sorts des
personnages existants repartent à 0 (nouveau schéma de données) — un repos long les restaure à
leur bon maximum.

CI GitHub Actions (`.github/workflows/test.yml`) simplifiée : ne fait plus tourner que la suite
rapide `npm test` (unitaire/data/dom). Le job Docker + Cypress contre un vrai client Foundry a
été retiré — `./data` repart vide à chaque run CI (pas de volume persistant), donc Foundry
devait être retéléchargé et réinstallé en entier à chaque exécution (timeout systématique), et
même en réglant ça, aucun monde/utilisateur de test n'est provisionné dans un environnement CI
éphémère. La couche E2E "au réel" reste une couche manuelle/locale uniquement (cf.
`tests/README.md`), plutôt que de maintenir un job systématiquement rouge.

Chantier "contenu de classe" complet : sorts/capacités étoffés à tous les niveaux déjà
modélisés, système de sous-classes (une par classe, SRD) et système de dons (optionnel).

Chantier "plusieurs sous-classes par classe" (inspiration Baldur's Gate 3, demandé par le
testeur) : les 12 classes passent d'une à trois sous-classes chacune (36 au total, 12 SRD 5e
d'origine + 24 nouvelles), chacune apportant une mécanique active distincte plutôt que du
flavor pur (RollTable de Surtenance sauvage, compagnon animal invocable, choix d'esprit totem,
incantation mineure toujours prête, critique automatique conditionnel, réserve de Ki
réutilisée, état à activer/poser manuellement...).

Traitement d'un nouveau lot de retours testeurs (montée de niveau, affichage) : voir les
sections Corrigé et Ajouté ci-dessous.

Traitement complet de `ClaudeFiles/FIRST_FEEDBACK.md` (première vague de retours testeurs,
~28 points) : PV/pool de sorts plafonnés au max, montée de niveau et choix de sous-classe
accessibles aux joueurs (pas seulement au MJ), token toujours lié au personnage joueur,
inventaire (surcharge bloquée, armes/armures non empilables, équipement restreint aux sacs,
outils consommés à l'usage), sorts filtrés par classe et connectés au système de lumière des
tokens, combat (dégâts à usage unique et réservés à l'auteur du jet, PvP bloqué, comparaison
auto à la CA de la cible, XP plein pour chaque participant), barre d'XP et états actifs
visibles en en-tête, descriptions HTML enfin rendues (éditeur riche `<prose-mirror>` à la
place de simples `<textarea>`), dés de vie et références D&D5e retirés du contenu joueur.

### Modifié
- Refactor de simplification (aucun changement de comportement) : suppression d'une règle CSS
  jamais utilisée, et fusion des 12 partials d'ambiance de classe de l'onglet Capacités/Sorts
  (`templates/actor/abilities/*.hbs`) en un seul, l'icône/le titre/l'accroche de chaque classe
  étant désormais résolus depuis `scripts/helpers/config.js`/`actor-sheet.js` plutôt que codés
  en dur dans 12 fichiers quasi identiques.
- En-tête d'ambiance de classe (`class-flavor.hbs`) redessiné dans l'esprit "cire à cacheter" du
  thème "Auberge et Grand Chemin" : icône dans un médaillon de cire, teinté par classe (rouille
  pour le Barbare, mousse pour le Druide, arcane pour le Magicien, etc.), sur un bandeau
  parcheminé — toujours le même partial unique, seule la couleur du sceau varie désormais par
  classe (`data-class`, cf. `context.classFlavorKey`).
- En-tête principal de la fiche personnage : réorganisé en 3 groupes de statistiques (Niveau/XP
  + Points de vie, Classe/Sous-classe + CA/Vitesse, Origine + Réaction), chacun sur 2 lignes
  empilées, qui reflouent proprement sur plusieurs lignes selon la largeur de la fenêtre plutôt
  que de se chevaucher ; XP (MJ) déplacé au-dessus de la barre de progression plutôt qu'à côté.
  Largeur minimale ajoutée à la fiche (640px de plancher, aucune largeur n'était imposée
  auparavant ; toujours aucun maximum) pour garantir que cette mise en page reste lisible en
  toute circonstance.
- Onglet Capacités/Sorts : réorganisé (DD de sauvegarde/bonus d'attaque et langues connues sur
  la même ligne, trait d'Origine puis identité de classe avant la liste elle-même, "Sorts par
  repos" en séparateur centré) ; phrase d'indication de glisser-déposer sous les langues
  retirée (redondante avec le glisser-déposer lui-même) ; langues classées par ordre d'ajout,
  Commune toujours en tête, plutôt que par ordre alphabétique.
- Onglet Statistiques : Bonus de maîtrise, Initiative et Perception passive rejoignent la ligne
  Liste d'état/Épuisement (au lieu d'être sous la liste de Compétences) ; les 6 cases de
  caractéristiques passent d'une pile verticale à une grille 2 colonnes x 3 lignes, pour tenir
  sans défiler dans une fenêtre de fiche plus basse (visées à 830px de haut).
- Onglet Capacités/Sorts : lire la description d'une Capacité ou d'un Sort ne demande plus
  d'ouvrir sa fiche complète (fenêtre séparée) — un simple survol du nom suffit désormais
  (infobulle), même convention déjà utilisée pour les langues connues.
- Journal "Guide du MJ" (page "Simplifications assumées") : l'affirmation périmée "pas de choix
  de sous-classe modélisé" remplacée par une description exacte distinguant les 12 sous-classes
  SRD d'origine (majoritairement génériques) des 24 nouvelles (mécanique active propre), plus une
  puce récapitulative dans "Ce que la fiche automatise déjà".

### Corrigé
- **Sécurité** : un Joueur pouvait contourner le blocage PvP en se ciblant lui-même avant de
  cliquer "Appliquer les dégâts" (même bouton, même bloc `applyDamageToTargets`). Seul le MJ
  peut désormais s'appliquer des dégâts à soi-même (poison, chute, piège... à sa discrétion).
- Zones "Description"/"Description du trait" des fiches d'Item : agrandies (6rem → 10rem de
  hauteur par défaut) pour lire confortablement un texte un peu long sans redimensionner
  manuellement à chaque fois.
- Dernières mentions résiduelles de l'ancienne orthographe "Ashar" (glossaire en jeu,
  documentation) corrigées en "Azhar" — les données de jeu elles-mêmes l'étaient déjà.
- Cases de caractéristiques (grille 2 colonnes) : la case à cocher de maîtrise de sauvegarde
  (session MJ) chevauchait le reste de la case, faute de place ; cases élargies et zone
  MOD./SAUV. agrandie. Effet de bord corrigé au passage : la liste de Compétences, rétrécie
  d'autant, ne laissait plus certaines lignes à badge (avantage d'Origine, désavantage
  d'armure) tenir sans déborder sur la colonne voisine — ces lignes passent désormais à la
  ligne plutôt que de recouvrir la case suivante.
- Jauge d'XP : libellé "XP" désormais visible en permanence côté Joueur (auparavant seulement
  une infobulle au survol, aucun texte affiché).
- Liste déroulante des états (onglet Statistiques) : cocher un état ne l'applique plus
  immédiatement à l'Actor (donc ne referme plus la liste à chaque clic) — la sélection n'est
  appliquée qu'à la fermeture de la liste, en un seul geste pour tous les états changés pendant
  qu'elle était ouverte, ce qui permet d'en cocher plusieurs d'affilée.
- Assistant de création de personnage : ne montre plus "Dé de vie : dX" sous le sélecteur de
  Classe — ce système n'expose jamais ce concept au joueur (PV max calculés automatiquement,
  repos/soins fixes ou via dés génériques).
- `world-items/features.json` : "Esquive totale" (Roublard, niveau 5) portait déjà exactement
  l'effet de l'Esquive instinctive SRD (réaction, réduit de moitié les dégâts d'une attaque
  touchée), sous le mauvais nom et jamais taguée `activation: "reaction"` — renommée et
  retaguée plutôt que dupliquée (une fausse "Esquive instinctive" ajoutée par erreur entre-temps
  a été supprimée : les deux auraient été octroyées simultanément à tout Roublard niveau 5).
- `world-items/spells.json` : le Rôdeur ne figure plus dans les classes de "Soin des
  blessures"/"Parler aux animaux" — il n'est pas dans `DND_CUSTOM.spellcastingClasses`
  (`config.js`) et ne les recevait donc jamais malgré sa présence dans `system.classes`.
- PV/pool de sorts par repos : ne peuvent plus dépasser leur max (création, saisie manuelle,
  variation du max lui-même).
- Montée de niveau et choix de sous-classe : accessibles à tout propriétaire de la fiche, pas
  réservés au MJ ; la montée de niveau rend aussi tous les PV.
- PNJ/monture : vitesse par défaut et données pré-remplies converties en mètres (affichait 30,
  valeur en pieds, au lieu de 9).
- Token lié à l'Actor par défaut pour un personnage joueur (`actorLink`) : désynchronisation
  PV token/fiche corrigée pour les nouveaux personnages, migration ponctuelle pour les
  existants.
- Chat "Appliquer les dégâts" : restreint à l'auteur du jet (ou au MJ), application unique.
- PvP bloqué entre personnages joueurs ; XP de combat attribué en entier à chaque participant
  (plus divisé).
- Inventaire : ajout/augmentation de quantité bloqués en cas de surcharge ; armes/armures ne
  se stackent plus (une ligne par objet) ; seuls les sacs restent équipables ; outils
  décrémentés à l'utilisation ; sorts filtrés par classe au glisser-déposer.
- Toutes les fiches d'Item + Journal/Capacités spéciales (PNJ) : descriptions HTML affichées
  en texte brut, balises comprises, remplacées par l'éditeur riche `<prose-mirror>`.
- Retire les mentions de dés de vie (système à PV calculés automatiquement) et les références
  explicites à D&D/SRD 5e du contenu visible des joueurs (Guide du Joueur, capacités de
  classe concernées).
- Deux bugs CSS : ellipsis manquant sur la colonne "Traits culturels" du Journal "Comparatif
  des Origines", police forcée sur la dernière pastille de langue de l'onglet Journal.
- Paladin : n'avait jamais sa propre Capacité "Canalisation divine" (réservée au Clerc dans
  les données), rendant "Arme sacrée" (Serment de Dévotion) inutilisable faute de réserve à
  consommer — Clerc/Paladin ont maintenant chacun la leur ("Canalisation divine (Clerc)"/
  "(Paladin)", même principe déjà en place pour "Incantation rituelle").
- Effet de bord d'un correctif de sécurité précédent (verrouillage du champ d'emplacement des
  armes/armures réservé au MJ sur la fiche d'Item) : un Joueur ne pouvait plus choisir la main
  (principale/secondaire) d'une arme à une main Légère au moment de l'équiper. Nouvelle fenêtre
  de choix proposée au moment de cocher "Équipé" (uniquement quand plusieurs emplacements sont
  possibles), sans reverrouiller le champ MJ.
- Fermer la fenêtre de choix Amélioration de caractéristiques/Don sans rien choisir perdait ce
  choix pour toujours (aucune re-proposition, aucun rattrapage possible), contrairement au choix
  de sous-classe. Le choix reste désormais dû (`system.attributes.pendingAsiChoices`), reproposé
  à chaque montée de niveau suivante, avec un badge de rattrapage manuel dans l'en-tête de la
  fiche pour le résoudre sans attendre.
- Aucun moyen de revenir en arrière dans la fenêtre de choix Amélioration de caractéristiques/
  Don une fois entré dans le formulaire Amélioration ou la liste des Dons — bouton "Retour"
  ajouté aux deux.
- Modificateur de compétence (onglet Statistiques) affiché en anglais (clé technique brute
  "str"/"dex"...) au lieu du nom localisé de la caractéristique.
- Taille de police des valeurs de monnaie (onglet Inventaire) trop petite (jamais fixée
  explicitement, retombait sur la taille par défaut du navigateur).
- Bouton de jet d'une Capacité affichant la formule Foundry brute ("1d10 + @attributes.level")
  au lieu d'un texte lisible (Second souffle, Attaque sournoise, Récupération arcanique, Corps
  parfait, Bienfait du Fiélon).
- `scripts/data/origins.json` : champ `inspiration` (pays réels : France, Germanie, Italie,
  Angleterre, Espagne, Arabie) orphelin depuis le retrait de la colonne correspondante du
  Journal "Comparatif des Origines", plus référencé nulle part — supprimé.

### Ajouté
- Vrais emplacements de sorts par niveau (1 à 9, SRD 5e) à la place du pool unique "Sorts par
  repos" (`system.spells.slots`, `scripts/data/character-data.js`) : un jeton par palier
  réellement accessible sur l'onglet Sorts, décompté au lancer selon le niveau du sort. Si
  l'emplacement du niveau exact d'un sort est épuisé mais qu'un palier supérieur a des charges,
  une fenêtre de choix (`scripts/helpers/spell-slot-choice.js`) propose de surclasser plutôt que
  de bloquer le lancer. L'Occultiste (Magie de Pacte) reste un cas particulier SRD (un seul
  palier actif, qui monte avec le niveau, rechargé au repos court ET long), signalé par un badge
  dédié sur l'onglet.
- 24 sous-classes supplémentaires (`world-items/subclasses.json`, 2 par classe, inspirées de
  Baldur's Gate 3) : Voie du Cœur sauvage/Voie de la Magie sauvage (Barbare), Collège des
  Lames/Collège de la Vaillance (Barde), Domaine de la Lumière/Domaine de la Ruse (Clerc),
  Cercle de la Lune/Cercle des Spores (Druide), Maître de guerre/Chevalier occulte (Guerrier),
  Voie de l'Ombre/Voie des Quatre Éléments (Moine), Serment des Anciens/Serment de Vengeance
  (Paladin), Maître des bêtes/Traqueur des ténèbres (Rôdeur), Bretteur/Assassin (Roublard),
  Magie sauvage/Sorcellerie des tempêtes (Ensorceleur), Le Grand Ancien/L'Archifée
  (Occultiste), École de nécromancie/École d'illusion (Magicien) — chacune avec 1 ou 2
  Capacités signature apportant un mécanisme actif propre : réserve de Ki réutilisée, état à
  activer/poser manuellement (nouveaux états homebrew "En Forme sauvage"/"Traqué"), choix
  ponctuel verrouillé (esprit totem), compagnon animal invocable, incantation mineure toujours
  prête sans emplacement dédié, critique automatique contre une cible "Surprise", table de
  surtenance sauvage (RollTable Foundry native, tirage auto posté en chat au déclenchement).
- 26 sorts SRD 5e supplémentaires (`world-items/spells.json`, niveaux 0-2 puis 4-5),
  rééquilibrant la variété entre classes (Paladin/Druide/Clerc/Barde/Occultiste étaient
  nettement moins dotés que Magicien/Ensorceleur) et prolongeant la progression au-delà du
  niveau 3 pour les 7 classes lanceuses : Moqueries cruelles, Avis divin, Thaumaturgie,
  Druidisme, Prestidigitation, Illusion mineure, Ordre, Sanctuaire, Protection contre le mal
  et le bien, Enchevêtrement, Malédiction du sorcier, Charme-personne, Restauration
  inférieure, Peau d'écorce, Arme spirituelle, Suggestion, Tempête de grêle, Mur de feu,
  Liberté de mouvement, Invisibilité suprême, Bannissement, Divination, Porte dimensionnelle,
  Soins de groupe, Immobilisation de monstre, Domination de personne.
- 21 capacités de classe de base SRD 5e supplémentaires (`world-items/features.json`),
  niveaux 3 à 9, sur 8 des 12 classes : Attaque supplémentaire, Vitesse accrue, Instinct
  sauvage, Critique brutal (Barbare) ; Chant de repos, Source d'inspiration, Contre-chant
  (Barde) ; Destruction des morts-vivants (Clerc) ; Attaque supplémentaire, Indomptable
  (Guerrier) ; Déviation de projectiles, Chute amortie, Attaque supplémentaire, Frappe
  étourdissante, Coups empreints de Ki (Moine) ; Attaque supplémentaire, Aura de protection
  (Paladin) ; Attaque supplémentaire, Déplacement facilité (Rôdeur) ; Esquive totale, Évasion
  (Roublard).
- Système de sous-classes : sélecteur sur la fiche de personnage (une fois le niveau
  d'obtention SRD atteint — 1 pour Clerc/Ensorceleur/Occultiste, 2 pour Druide/Magicien, 3
  pour les 8 autres classes), octroi automatique des Capacités liées (nouveau champ
  `system.subclass`), nouveau type d'Item `subclass` et son compendium. Une sous-classe SRD
  par classe (12 au total, 24 Capacités) : Voie du Berserker, Collège du Savoir, Domaine de
  la Vie, Cercle de la Terre, Champion, Voie de la Main Ouverte, Serment de Dévotion,
  Chasseur, Voleur, Lignage draconique, Le Fiélon, École d'évocation.
- Système de dons (10 dons du manuel officiel, règle optionnelle en alternative à une
  Amélioration de caractéristiques) : nouveau compendium "Dons", réutilisant le type d'Item
  `feature` existant (jamais auto-octroyé, `class`/`subclass` vides) — Athlète, Doué,
  Sentinelle, Alerte, Tenace, Chanceux, Magie d'initié, Résilient, Guérisseur, Combat monté.
- Barre de progression XP visible au joueur (pourcentage relatif au niveau suivant
  uniquement, jamais de chiffre — le total et les seuils exacts restent réservés au MJ) ;
  résumé des états actifs visible dans l'en-tête, partagé par tous les onglets.
- Boutons Attaque/Dégâts de l'onglet Équipement mis en évidence (vrais boutons avec icônes) ;
  icône de dé sur les autres boutons de jet de la fiche, à la place du seul soulignement en
  pointillés.
- Sorts émettant de la lumière (nouveau champ `SpellData#light`, ex. le sort Lumière) :
  allument désormais le(s) token(s) du lanceur, comme un objet `gear` "light" équivalent.
- Techniques consommant la réserve d'une autre Capacité (nouveau champ générique
  `FeatureData#costsResource`, ex. les techniques de Moine consommant du Ki) : bouton dédié
  "Réserve : Technique" sur la fiche, grisé/non cliquable dès la réserve épuisée, décompte au
  clic. Trois nouvelles Capacités de Moine niveau 2 (Rafale de coups, Défense patiente, Pas du
  vent, jusqu'ici seulement citées en texte dans la description de "Ki") plus reliage de
  Frappe étourdissante (Moine), Canalisation divine : Préserver la vie (Clerc) et Arme sacrée
  (Paladin), Affinité élémentaire (Ensorceleur, option active seulement — le bonus passif de
  dégâts reste automatique et gratuit) sur leurs réserves respectives.
- Onglet Capacités/Sorts : en-tête spécialisé par classe (titre thématique, icône, accroche —
  ex. "Rage" pour le Barbare, "Voie du Ki" pour le Moine), une partial Handlebars dédiée par
  classe (`templates/actor/abilities/*.hbs`).
- Système de réaction en combat (économie d'action SRD 5e) : nouveau champ `activation`
  (Action/Action bonus/Réaction/Libre) et `reactionTrigger` sur les Capacités/Sorts ; une seule
  réaction utilisable par round, régénérée automatiquement au début de son propre tour (hooks
  `updateCombat`/`deleteCombat`, Combat Tracker natif) ; badge "Réaction" et bouton grisé sur
  l'onglet Capacités/Sorts, indicateur cliquable (rattrapage manuel) dans l'en-tête commune.
  Retagués en conséquence : Bouclier, Contresort, Déviation de projectiles, Mots cinglants,
  déjà écrits comme des réactions en description mais restés `activation="action"` par défaut.
- Capacités universelles (nouveau champ `FeatureData#universal`, octroyées à toute classe
  indépendamment de `system.class`) : Attaque d'opportunité (règle SRD commune à tous, niveau 1)
  et Esquive instinctive (Roublard, niveau 5) — première réaction ajoutée au contenu qui ne
  soit pas propre à une seule classe.
- Le don Sentinelle modifie automatiquement le déclencheur affiché d'Attaque d'opportunité
  (fonctionne même contre le désengagement, se déclenche aussi pour une cible tierce à 1,50 m)
  dès qu'un personnage possède les deux Capacités (`opportunityAttackTrigger`, rules.js) —
  recalculé à l'affichage, jamais persisté sur l'Item, reste à jour si Sentinelle est
  ajoutée/retirée.
- Montée de niveau, aux niveaux 4/8/12/16/19 (SRD 5e) : petite fenêtre de choix Amélioration de
  caractéristiques / Don (`offerAbilityScoreOrFeatDialog`, `scripts/helpers/level-up-choice.js`)
  avant l'ouverture du dialogue correspondant — jusqu'ici le Don n'était accessible qu'en le
  glissant manuellement depuis le compendium "Dons", jamais proposé au moment de la montée de
  niveau. Le choix "Don" liste ceux du compendium non déjà possédés, description complète
  affichée pour décider.
- Montée de niveau, au niveau propre à chaque classe (SRD 5e) : petite fenêtre de choix de
  sous-classe (`offerSubclassChoiceDialog`, `scripts/helpers/subclass-choice.js`), description
  complète de chaque sous-classe affichée — jusqu'ici seul le sélecteur permanent de l'en-tête de
  la fiche permettait ce choix, jamais proposé au moment précis de la montée de niveau (même
  lacune que pour le Don). Le sélecteur d'en-tête reste disponible en secours si la fenêtre est
  fermée sans choisir.
- Compendium Classe : champs structurés (jets de sauvegarde maîtrisés, compétences à choisir à
  la création, catégories d'armes maîtrisées), sortis de la description en prose libre —
  informatif uniquement, `config.js` reste la source utilisée par les calculs de la fiche.
- Macro monde MJ "Resynchroniser un token" (`scripts/helpers/token-sync.js`) : relie à sa fiche
  un token de personnage joueur resté non lié (`actorLink: false`) — cas résiduel d'un token
  posé sur une scène avant le correctif de liaison automatique et déjà désynchronisé à ce
  moment-là, que la migration automatique laisse volontairement de côté par sécurité. Demande au
  MJ lequel des deux PV garder (token ou fiche) si les deux divergent avant de relier.

## [0.15.0] - 2026-08-10

Troisième passe de retour de test : assistant de création, fiche de personnage, équipement et
onglet Sorts/Capacités.

### Corrigé
- Onglet Équipement : les dégâts et les boutons de jet d'attaque/dégâts d'une arme équipée ne
  s'affichaient jamais (`{{#with (lookup ../weaponStats ...)}}` référençait un contexte
  Handlebars inexistant hors d'un `#each`/`#with` englobant — corrigé pour Main
  principale/secondaire et Armure portée).
- Inventaire : les 4 champs de monnaie (pc/pa/po/pp) se chevauchaient sur une fiche étroite,
  faute de `min-width: 0` sur les `<input>` (largeur minimale intrinsèque non neutralisée,
  contrairement au `<label>` parent).
- Fiche de personnage : Classe et Origine illisibles dans l'en-tête (couleur héritée du corps
  de fiche via `.roll-btn { color: inherit }`, au lieu de la couleur claire prévue pour le fond
  bois sombre de l'en-tête) — au repos et au survol.
- L'assistant de création de personnage s'affichait en même temps que la fiche en dessous
  (ouverture automatique à la création d'un Actor, et bouton "Créer un personnage") : la fiche
  se ferme désormais à l'ouverture de l'assistant, et se rouvre à la fin.

### Ajouté
- Assistant de création : listes Origines/Classes triées par ordre alphabétique ; les cases de
  compétences se désactivent automatiquement une fois le quota de la classe atteint (au lieu
  d'un simple refus à la soumission) ; les titres "Caractéristiques"/"Maîtrises de
  compétences" sont sortis du cadre du formulaire.
- Fin de l'assistant : le joueur (hors MJ) devient propriétaire de la fiche créée et son
  personnage assigné (`User#character`).
- Le bouton "Créer un personnage" disparaît définitivement une fois Classe et Origine
  renseignées (fiche déjà construite).
- Onglet Sorts/Capacités : le trait/sort d'Origine ressort maintenant au-dessus, dans son
  propre encadré ; Capacités et Sorts s'affichent dans deux colonnes côte à côte pour les
  classes lanceuses de sorts (une seule colonne Capacités sinon).

## [0.14.0] - 2026-08-10

### Ajouté
- Compendiums "Sorts" (`packs/sorts`) et "Capacités de classe" (`packs/capacites`), déclarés
  dans `system.json` au même titre que "Classes"/"Origines".

### Modifié
- Classes, Origines, Sorts et Capacités de classe sont désormais importés **automatiquement
  au chargement du monde** (hook `ready`) plutôt que par déclenchement manuel d'une Macro :
  le MJ n'a plus besoin de penser à lancer "Importer le contenu du système" pour peupler ces
  compendiums. La Macro reste créée en secours pour rejouer l'import à la demande.
- `spells.json`/`features.json` vont désormais dans leur propre compendium au lieu des Items
  du monde — glisser-déposer depuis le compendium vers la fiche de personnage, comme pour les
  autres objets de référence.

## [0.13.0] - 2026-08-10

Deuxième passe de retour de test sur la même session : le bug bloquant du wizard persistait
malgré la première correction, et plusieurs points de la passe précédente (compendiums
toujours vides, entrée "Créer un acteur") n'étaient pas encore pleinement fonctionnels.

### Corrigé
- Assistant de création : le bug "Chaque valeur du tableau standard... doit être utilisée
  exactement une fois" persistait malgré l'échange automatique de valeurs (correction
  précédente). Cause réelle : la lecture des données du formulaire via `formData.object`
  (FormDataExtended) pour des champs à points ("abilities.str") non liés à un Document. Lit
  maintenant directement les éléments du DOM (`form.elements`), comme le fait déjà
  `ability-score-improvement.js` dans ce même projet.
- Ouverture automatique de l'assistant à la création d'un Actor "Personnage" : le dialogue
  natif "Créer un acteur" ouvre aussi la fiche de personnage juste après la création, ce qui
  masquait immédiatement l'assistant en dessous. Un court délai garantit maintenant qu'il
  s'affiche après, donc au premier plan.
- Liseré gris persistant sous les icônes d'action de l'inventaire : la bordure statique avait
  été retirée à la passe précédente, mais le contour de focus par défaut du navigateur
  restait visible après un clic. Remplacé par un anneau de focus discret, clavier uniquement.

### Ajouté
- Macro monde "Importer le contenu du système" créée automatiquement (visible dans l'onglet
  Macros, MJ) : importe en un clic armes/armures/objets/outils/sorts/capacités dans les Items
  du monde, et Classes/Origines directement dans leurs compendiums (qui restaient vides faute
  d'avoir exécuté l'ancienne macro à copier-coller manuellement).
- Onglet Équipement : attaque et dégâts de l'arme équipée affichés comme deux boutons de jet
  distincts et cliquables (au lieu d'une seule ligne de texte) ; type d'armure affiché en plus
  de la CA pour l'armure du corps et le bouclier en main secondaire.
- Onglet Inventaire : colonne "Attaque" retirée (le jet d'attaque reste sur l'onglet
  Équipement) ; la colonne "Dégâts" affiche la valeur dynamique (une/deux mains selon
  l'équipement réel) en texte simple, non cliquable.
- Monnaie (onglet Inventaire) : chaque pièce est maintenant une colonne libellé-au-dessus-de-
  la-valeur centrée, sur une seule ligne, au lieu de champs bout à bout qui finissaient par
  stacker à gauche avec les noms complets.
- Lignes de l'inventaire forcées sur une seule ligne (`white-space: nowrap`).

## [0.12.0] - 2026-08-10

Traitement du retour de test en jeu (2026-08-09/10) sur la fiche personnage et l'assistant de
création : 1 bug bloquant corrigé + 15 points UX/features répartis sur les onglets
Statistiques/Équipements/Inventaire et les compendiums Classes/Origines.

### Corrigé
- Assistant de création : les 6 select de caractéristiques pouvaient afficher la même valeur
  du tableau standard sans qu'aucun indice ne le signale, déclenchant systématiquement
  l'erreur de validation même quand la répartition semblait correcte. Sélectionner une valeur
  déjà utilisée ailleurs échange désormais automatiquement les deux valeurs.
- Liseré gris disgracieux sous les icônes "Utiliser"/"Supprimer" de l'inventaire (bordure
  visible au repos, retirée sauf au survol).
- "Exhaustion" traduit en "Épuisement" (les autres états étaient déjà en français).

### Ajouté
- Ouverture automatique de l'assistant de création à la création d'un nouvel Actor
  "Personnage" vierge (ex. dialogue natif "Créer un acteur"), en plus du bouton existant sur
  la fiche.
- Nombre de compétences à choisir affiché dans l'assistant, mis à jour dès le choix de la classe.
- Boutons de jet (caractéristiques, compétences, sauvegardes, attaque/dégâts) désormais
  visuellement identifiables comme cliquables au repos (soulignement pointillé), pas
  seulement au survol.
- Classe et Origine sur la fiche personnage : champs fixes cliquables (au lieu de listes
  déroulantes) qui ouvrent la fiche de description correspondante (Item du monde ou des
  compendiums Classes/Origines) quand elle existe.
- Panneau des états déplacé en haut de l'onglet Statistiques (n'est plus tout en bas).
- Onglet Équipement : image, description courte et bouton de test d'attaque pour chaque objet
  équipé (main principale/secondaire, armure, accessoires).
- Armes Polyvalentes : les dégâts affichés/lancés par défaut suivent désormais l'équipement
  réel (deux mains si la main secondaire est libre, une main sinon) au lieu de toujours
  afficher les deux valeurs sans distinction.
- Monnaie remontée en haut de l'onglet Inventaire, avec les noms complets (Pièces de
  cuivre/argent/or/platine) au lieu des abréviations PC/PA/PO/PP.
- `world-items/classes.json` et `world-items/origins.json` : les 12 classes et 6 Origines
  prêtes à importer puis glisser dans les compendiums Classes/Origines (cf. leurs README).

## [0.11.0] - 2026-08-09

Suite de la session autonome (`ClaudeFiles/AUTONOMIE.md`) : les 4 pistes d'amélioration
proposées après la phase précédente (concentration, charges de capacités, XP automatique,
maîtrise d'outils).

### Ajouté
- Suivi de la concentration sur les sorts (SRD 5e) : lancer un sort concentration rompt
  automatiquement une concentration en cours ; subir des dégâts déclenche un jet de
  sauvegarde de Constitution automatique (DD 10 ou moitié des dégâts) qui rompt la
  concentration en cas d'échec. Bannière dédiée avec bouton pour l'interrompre volontairement.
- Utilisations limitées pour les capacités de classe (`system.uses`, 11 des 24 capacités du
  monde) : compteur affiché sur la fiche, décrémenté à l'usage, restauré au maximum lors d'un
  repos court ou long selon le type de récupération de la capacité.
- Distribution d'XP automatique à la mort d'un PNJ : la boîte de dialogue d'attribution d'XP
  (montant pré-rempli) s'ouvre directement côté MJ quand un PNJ tombe à 0 PV.
- Test de compétence automatique à l'utilisation d'un outil (`useEffect.skill`) : bouton
  "Utiliser" sur l'inventaire, bonus de maîtrise toujours appliqué (l'outil confère sa propre
  maîtrise, indépendante de celle de la compétence).

## [0.10.0] - 2026-08-09

Suite de la session autonome (`ClaudeFiles/AUTONOMIE.md`) : les 5 pistes d'amélioration
proposées après la phase précédente (mort/agonie, maîtrise d'armes, capacités de classe,
choix de montée de niveau, équipement de départ).

### Ajouté
- Mort et agonie (SRD 5e) : tomber à 0 PV rend automatiquement Inconscient et déclenche le
  suivi des jets de sauvegarde de la mort (3 réussites = stabilisé, 3 échecs = mort, statut
  "Mort" sur le token). Bouton de jet dédié, panneau "Agonie" dans la zone commune.
- Maîtrise d'armes par classe : le bonus de maîtrise ne s'applique plus au jet d'attaque que
  si la classe du personnage couvre la catégorie de l'arme équipée (avant : toujours
  appliqué). Étiquette "Non maîtrisé" sur les armes concernées.
- Bibliothèque de 24 capacités de classe SRD 5e prêtes à importer
  (`world-items/features.json`, 2 par classe) : rend l'onglet Capacités aussi peuplé que
  l'onglet Sorts. Bouton de jet relié pour les capacités à formule (ex. Second souffle).
- Amélioration de caractéristiques proposée automatiquement à la montée de niveau (niveaux
  4/8/12/16/19, SRD 5e) : +2 sur une caractéristique ou +1 sur deux, au choix.
- Équipement de départ (une arme + une armure typiques par classe) ajouté automatiquement à
  la fin de l'assistant de création de personnage.

## [0.9.0] - 2026-08-09

Suite de la session autonome (`ClaudeFiles/AUTONOMIE.md`) : compendium d'adversaires,
progression des personnages (XP, montée de niveau) et assistant de création. Univers sans
créature magique (cf. système d'Origines) : aucun monstre fantastique n'a été ajouté, que des
adversaires humains et des bêtes réelles.

### Ajouté
- 16 adversaires réalistes prêts à importer (`world-actors/adversaries.json`, nouveau dossier
  parallèle à `world-items/`) : 8 humains (Bandit, Garde, Vétéran, Noble, Malfrat, Éclaireur,
  Chef de bandits, Acolyte) et 8 bêtes (Loup, Ours brun, Sanglier, Mâtin, Cheval de selle,
  Grand serpent venimeux, Panthère, Chacal), FI 0 à 3, XP déjà rempli.
- Distribution d'XP : bouton "Attribuer de l'XP" sur la fiche PNJ (répartit son XP rapporté
  entre les personnages choisis) et macro monde auto-créée pour un montant libre. Confirmation
  toujours en chuchotement MJ, jamais de chiffre d'XP visible au joueur.
- Montée de niveau : table de seuils XP officielle SRD 5e (niveaux 1-20), badge "Niveau
  supérieur disponible" sur la fiche (sans révéler le total d'XP), bouton MJ qui incrémente le
  niveau d'un cran (PV max/emplacements de sorts/vitesse déjà recalculés automatiquement).
- Assistant de création de personnage : nouvelle Application accessible à tout propriétaire de
  la fiche (pas seulement au MJ) — Origine, Classe, répartition du tableau standard SRD 5e sur
  les 6 caractéristiques, maîtrises de compétences (nombre selon la classe), sauvegardes
  maîtrisées déduites automatiquement. Exception ciblée au verrouillage MJ des champs de
  "build" (option `dndCustomWizard` sur l'update), le formulaire normal de la fiche reste
  verrouillé pour un non-MJ.

## [0.8.0] - 2026-08-09

Première session en mode autonome (`ClaudeFiles/AUTONOMIE.md`) : le périmètre initial de
`PROJECT.md` (combat automatisé, compendiums de sorts/monstres explicitement exclus "pour
cette phase") n'est plus une limite — priorisé selon la valeur pour une table qui joue
réellement en Foundry.

### Ajouté
- Jet d'Initiative, intégré au Combat Tracker natif de Foundry : `"initiative": "1d20 +
  @attributes.initiativeMod"` dans `system.json`, bouton dans la zone commune (personnage)
  et l'en-tête (PNJ/monture). Délègue entièrement à `Actor#rollInitiative` (natif), qui crée
  le Combattant sur la scène active si besoin — aucune logique de combat maison.
- Bouton "Appliquer les dégâts" sur toute carte de chat de jet de dégâts : applique le total
  aux tokens actuellement ciblés (PV temporaires absorbés en premier, SRD 5e). Première
  brique d'automatisation de combat, sans ciblage/portée/grille tactique automatiques.
- Bibliothèque de 15 sorts SRD 5e prêts à importer (`world-items/spells.json`, 5 tours de
  magie + niveaux 1 à 3), même macro d'import que les autres `world-items/*.json` : rend le
  système de sorts (ajouté en 0.7.0) utilisable sans que le MJ crée tout à la main. Sélection
  non exhaustive, assumée comme telle.

## [0.7.0] - 2026-08-09

### Ajouté
- Système de jets de dés : les caractéristiques, sauvegardes, compétences (fiche personnage
  et PNJ/monture) et l'attaque/les dégâts d'arme sont désormais cliquables et postent un vrai
  jet Foundry dans le chat, avec avantage/désavantage (Maj-clic/Ctrl-clic). Jusqu'ici aucun
  jet n'existait dans le système — tous les bonus étaient du texte statique
  (`scripts/helpers/rolls.js`).
- États SRD 5e (14 conditions + Exhaustion à paliers 0-6) : affichés sur l'onglet
  Statistiques (personnage et PNJ/monture), bascule via `Actor#toggleStatusEffect`.
  Avantage/désavantage automatique aux jets concernés selon les états actifs (Empoisonné,
  Effrayé, Entravé, À terre, Aveuglé, Invisible, Exhaustion). Exhaustion réduit aussi la
  vitesse (niveau 2+) et les PV max (niveau 4+). Explicitement prévu dans `PROJECT.md`
  ("États et conditions"), non implémenté jusqu'ici.
- Système de sorts complet : nouveau type d'Item `spell` (niveau, école, composantes,
  portée, durée, concentration, rituel, préparé), emplacements de sorts par niveau dérivés
  automatiquement de la classe et du niveau (table complète SRD 5e — pleine pour les
  lanceurs classiques, demi-lanceur pour le Paladin, Magie de Pacte pour l'Occultiste,
  `scripts/data/spell-slots.json`), onglet Sorts avec jetons d'emplacements, liste par
  niveau et bouton "Lancer". Explicitement prévu dans `PROJECT.md`, jusqu'ici 0% implémenté.
- Table FI → XP officielle SRD 5e : pré-remplit le XP rapporté d'un PNJ quand son indice de
  dangerosité change (`DND_CUSTOM.challengeRatingXp`). Explicitement noté "prévu plus tard"
  dans `PROJECT.md`.
- Bonus de vitesse de classe : Célérité du Barbare (niveau 5+, +10 sauf armure lourde),
  Déplacement sans armure du Moine (niveau 2+, paliers progressifs, sans armure ni bouclier).

## [0.6.1] - 2026-08-09

### Ajouté
- Emplacement d'une arme à deux mains (`equipmentSlots`, `scripts/helpers/rules.js`) :
  occupe désormais automatiquement Main principale ET Main secondaire (champ Emplacement
  masqué sur sa fiche, note explicative à la place).
- Main secondaire réservée aux armes Légères (`isOffHandEligible`, SRD 5e règle du combat à
  deux armes) : une arme à une main non-Légère (Rapière, Épée longue...) ne peut plus être
  choisie ni équipée en Main secondaire.
- Hook global `preUpdateItem` (`scripts/dnd-custom-ai.js`) : équiper une arme/armure dont
  l'emplacement (main principale/secondaire/armure) est déjà occupé par un autre objet
  équipé est désormais refusé (pas de déséquipement automatique, contrairement aux sacs),
  avec un avertissement nommant l'objet en conflit.
- Bonus d'attaque et dégâts de chaque arme possédée (Force/Dextérité selon Finesse/portée,
  alternative Polyvalente à deux mains, `weaponAttackDamage`), et bonus de CA de chaque
  armure/bouclier/accessoire possédé (`armorContribution`) : affichés dans le tableau Armes
  et Armures de l'Inventaire et sous l'emplacement équipé correspondant sur l'onglet
  Équipement. Suppose la maîtrise systématique de toute arme équipée (pas de liste de
  maîtrises par classe dans ce système simplifié).

## [0.6.0] - 2026-08-09

### Corrigé
- Vraie cause du doublonnage au glisser-déposer (cf. tentative incomplète en 0.5.0) :
  `ActorSheetV2` (classe de base Foundry) lie déjà nativement son propre gestionnaire
  `dragover`/`drop` sur l'élément racine de la fiche à chaque render, en plus des listeners
  HTML5 maison ajoutés par `InventoryDragDropMixin` sur ce même élément — chaque drop créait
  donc l'objet deux fois. Remplacé par une surcharge du point d'extension officiel
  `_onDropItem(event, item)`, qui regroupe aussi en quantité si un objet de même nom/type
  existe déjà sur l'Actor au lieu de dupliquer la ligne.

### Ajouté
- Inventaire (personnage, PNJ/monture, véhicule) : quantité éditable et case "Équipé"
  directement dans le tableau (sans passer par la fiche de l'Item), nom cliquable pour
  ouvrir la fiche. `ToolData` reçoit `quantity`/`equipped`, qui lui manquaient, nécessaires
  à cette édition uniforme sur les 4 types d'Item transférables.
- Onglet Inventaire du personnage scindé en deux tableaux : Armes et Armures, puis Objets
  et Outils (`scripts/sheets/actor-sheet.js` > `weaponsAndArmor`/`gearAndTools`).

## [0.5.0] - 2026-08-09

### Corrigé
- Glisser-déposer d'objet dans l'inventaire (`InventoryDragDropMixin`,
  `scripts/sheets/inventory-drag-drop.js`) créait plusieurs exemplaires du même objet (2, puis
  6, puis 18...) : les listeners `dragover`/`drop` étaient re-liés sur l'élément racine à
  chaque re-render de la fiche (`_onRender`), sans jamais retirer les précédents — et créer un
  Item déclenche lui-même un re-render, donc les listeners s'accumulaient. Un flag posé sur
  l'élément racine limite désormais ce branchement à une seule fois.

### Ajouté
- Objets (`gear`) équipables avec bonus de capacité de charge (`system.equipped`,
  `system.capacityBonus`, `scripts/data/item-data.js`) : un sac équipé (Sac à dos, Grand sac,
  `world-items/gear.json`) augmente la capacité de charge de l'Actor
  (`carryingCapacityBonus`, `scripts/helpers/rules.js`) ; un seul contenant équipable à la
  fois (hook global `updateItem`, `scripts/dnd-custom-ai.js`).
- Objets "utilisables" génériques (`system.use.type`, `light`/`heal`, pilotés par les données
  de l'Item plutôt que par son nom) : bouton "Utiliser" dans l'onglet Inventaire
  (`templates/actor/tab-inventory.hbs`, action `useItem`, `scripts/sheets/actor-sheet.js`).
  - `light` : allume/éteint la lumière du/des token(s) de l'Actor sur la scène active, rayon
    selon l'objet (Bougie, Torche, Lanterne à capuchon, `world-items/gear.json`) ; une seule
    source active à la fois par Actor.
  - `heal` : rend `healBase + bonus de compétence` PV (ex. Trousse de soins = 1 + Bonus de
    Médecine, helper `skillModifier` dans `scripts/helpers/rules.js`).

## [0.4.0] - 2026-08-09

### Modifié
- Retiré les compendiums système "Objets", "Équipements" et "Outils" (`system.json`,
  `packs/objets`, `packs/equipements`, `packs/outils`) : ce contenu est plus à sa place dans
  l'onglet "Objets" du monde (partagé entre tables) que dans un compendium lié au système.
  Retiré au passage `seedCompendiumFromJson` (`scripts/helpers/compendium-seed.js`), le
  peuplement automatique testé la session précédente sur "Équipements", devenu inutile.
  "Origines" et "Classes" restent des compendiums système (contenu propre au système, pas au
  monde).

### Ajouté
- `world-items/` : données de référence SRD 5e à importer une fois dans les Items du monde
  (`armors.json` : 13 armures, `weapons.json` : 37 armes, `gear.json` : 15 objets
  d'aventurier, `tools.json` : 24 outils), avec une macro d'import fournie dans
  `world-items/README.md`. Remplace l'ancien contenu des 3 compendiums retirés ci-dessus.
- Nouveau type d'Actor `vehicle` (charrette, bateau...) : fiche minimale (nom, vitesse, PV,
  capacité de charge) avec un inventaire qu'on peut peupler/vider par glisser-déposer entre
  fiches ouvertes (`scripts/data/vehicle-actor-data.js`,
  `scripts/sheets/vehicle-actor-sheet.js`, `templates/actor/vehicle-sheet.hbs`).
- `InventoryDragDropMixin` (`scripts/sheets/inventory-drag-drop.js`), appliqué à la fiche de
  personnage et à la nouvelle fiche de véhicule : glisser-déposer HTML5 natif (armes,
  armures, objets, outils) entre deux fiches ouvertes — l'objet est déplacé (retiré de la
  fiche source), pas dupliqué, pour simuler "prendre un objet du véhicule et le ranger dans
  son sac". Bouton "Retirer" par ligne d'inventaire pour la suppression directe.
- Nouveau type d'Actor `mount` (montures vivantes) : réutilise entièrement la fiche PNJ
  (bloc de stats de créature, type/taille/FI, onglet "Butin") sous un type et un libellé
  dédiés ("Fiche de monture"). L'onglet "Butin" (PNJ comme monture) bénéficie désormais lui
  aussi du glisser-déposer et du bouton "Retirer", pour attacher/détacher de la sellerie ou
  de l'équipement.

### Retiré
- Type d'Item `vehicle` et compendium "Transports" (`packs/transports`) : redondants avec
  les nouveaux types d'Actor `mount` (montures vivantes) et `vehicle` (véhicules non-vivants,
  ajouté à la session précédente) qui couvrent maintenant ces deux cas avec un vrai
  inventaire manipulable, plutôt qu'un simple Item de référence.

## [0.3.1] - 2026-08-08

### Corrigé
- Peuplement de compendium (`seedCompendiumFromJson`, `scripts/helpers/compendium-seed.js`)
  bloqué par le verrouillage par défaut des compendiums système (erreur "You may not create
  documents in the locked compendium") : la fonction déverrouille désormais temporairement le
  compendium le temps de l'écriture, puis restaure son état de verrouillage initial.
  (Mécanisme retiré au profit de `world-items/` en 0.4.0, cf. plus haut.)

## [0.3.0]

### Ajouté
- Peuplement automatique de compendium depuis un JSON versionné avec le système
  (`scripts/helpers/compendium-seed.js`, `seedCompendiumFromJson`) : au démarrage du monde,
  ajoute les entrées manquantes (comparaison par nom) sans jamais écraser une entrée déjà
  présente. Testé sur le compendium "Équipements", peuplé avec les 13 armures SRD 5e
  (`scripts/data/armors.json`).

### Modifié
- Retiré la colonne "Inspiration" du Journal "Comparatif des Origines"
  (`scripts/helpers/origins-journal.js`). Le champ `inspiration` de l'Origine reste
  disponible sur sa fiche d'Item, seul l'affichage dans le tableau change ; un Journal déjà
  créé dans un monde existant n'est pas régénéré automatiquement (il faudrait le supprimer à
  la main pour qu'il soit recréé sans cette colonne).

### Corrigé
- Les 8 fiches d'Item (`templates/item/*.hbs`) ne s'ouvraient pas (erreur console
  `Template part "form" must render a single HTML element.`) : chaque template avait deux
  éléments racines (`<header>` puis `<div class="item-sheet-body">`), alors qu'ApplicationV2
  exige un unique élément racine par PART Handlebars. Les deux sont maintenant enveloppés
  dans un conteneur unique (`.item-sheet-root`, `display: contents` pour ne pas perturber la
  mise en page flex existante).

## [0.2.8]

### Ajouté
- Fiche d'édition (`ItemSheet`) dédiée pour chacun des 8 types d'Item (arme, armure, objet,
  capacité, origine, classe, outil, moyen de transport), avec un template Handlebars propre
  à chaque type (`templates/item/*.hbs`, `scripts/sheets/item-sheets.js`), remplaçant la
  fiche générique par défaut de Foundry. Structure des champs alignée sur
  `ClaudeFiles/ITEMS.md` :
  - Arme : type d'arme, prix, dégâts (dé + type), dégâts à deux mains (si Polyvalente),
    propriétés complètes (prise en main, polyvalente, finesse, légère, lancer, lourde,
    allonge, rechargement, portée, spéciale).
  - Armure : type d'armure (renommé depuis `category`), CA de base (renommée depuis `ac`),
    Force requise, désavantage aux tests de Discrétion.
  - Outil : prix, poids, effet à l'utilisation (compétence + bonus).
  - Moyen de transport : sous-type (monture/équipement/sellerie/véhicule à tractation/
    bateau), vitesse et capacité de charge affichées seulement pour les sous-types concernés.
  - Origine : gentilé, langue, description historique, en plus des champs mécaniques
    existants.
  - Capacité : référence vers une classe (liste dynamique des Items `class` du monde),
    niveau d'acquisition, jet de dé conditionnel.
- Étiquettes `TYPES.Item.*` en français/anglais pour les 8 types d'Item (affichées par
  Foundry dans la boîte de dialogue de création d'Item).
- Malus de vitesse (-10 pieds) si la Force du personnage est inférieure à la Force requise
  par l'armure équipée (SRD 5e), et étiquette "Désavantage" sur la compétence Discrétion si
  l'armure équipée l'impose — même principe visuel que l'étiquette "Avantage" d'Origine.
- Sous-schéma monnaie partagé (`scripts/data/shared-schema.js`) entre la monnaie de l'Actor
  et le prix de tout Item vendable.
- Convention de poids unique en kilogrammes dans toutes les données système, avec affichage
  automatique en grammes en dessous de 100 g (helper Handlebars `formatWeight`). La capacité
  de charge et le poids transporté de l'onglet Inventaire (qui inclut désormais aussi les
  Outils) suivent cette même convention.

### Modifié
- Renommage `armor.system.ac` → `baseAC` et `armor.system.category` → `armorType`
  (`scripts/data/item-data.js`, `scripts/helpers/rules.js`, `templates/actor/tab-equipment.hbs`)
  pour correspondre à `ClaudeFiles/ITEMS.md` ; comportement de calcul de CA inchangé.
- Simplifié : l'Item `class` reste nom + description pour cette phase (retrait des champs
  dé de vie/lanceur de sorts ajoutés puis retirés dans la même session — validé dans
  `ClaudeFiles/ITEMS.md`, la fiche de personnage continue de lire
  `CONFIG.DND_CUSTOM.classHitDice`/`.spellcastingClasses`).
- Corrigé au passage : la capacité de charge de l'onglet Inventaire utilisait la Force de
  base du personnage au lieu de la Force totale (bonus d'Origine inclus).

## [0.2.7]

### Ajouté
- Type d'Item `origin` (`scripts/data/origin-data.js`) : inspiration culturelle, traits,
  bonus de caractéristiques, avantages de compétences, trait spécial. Destiné au nouveau
  compendium "Origines" (`packs/origines`, déclaré dans `system.json`), à peupler à la main
  depuis l'interface Foundry (les 6 Origines restent pour l'instant lues depuis
  `scripts/data/origins.json` par la fiche de personnage — reliage au compendium prévu en
  suivi une fois celui-ci peuplé).
- Journal "Comparatif des Origines" auto-créé au premier chargement du monde (MJ
  uniquement) : tableau récapitulant, pour chacune des 6 Origines, l'inspiration culturelle,
  les traits, les bonus de caractéristiques, les compétences avantagées et le trait spécial.
- Types d'Item `class`, `tool` et `vehicle`, et 5 nouveaux compendiums vides déclarés dans
  `system.json` (`packs/classes`, `packs/objets`, `packs/equipements`, `packs/outils`,
  `packs/transports`) à peupler à la main depuis l'interface Foundry :
  - `class` (`scripts/data/class-data.js`) : dé de vie, lanceur de sorts ou non,
    description — pas encore relié à la fiche (système de classes non finalisé).
  - `tool` (`scripts/data/item-data.js`) : objet physique accordant un bonus à une
    compétence (ex. outils de voleur) ; bonus non encore appliqué automatiquement sur la
    fiche.
  - `vehicle` (`scripts/data/item-data.js`) : monture ou véhicule (charrette, bateau...)
    avec vitesse, capacité, CA et PV simplifiés.
  - Le compendium "Objets" est destiné aux Items `gear` existants, "Équipements" aux
    `weapon`/`armor` existants (aucun nouveau type nécessaire pour ces deux-là).

## [0.2.6]

### Ajouté
- Points de vie temporaires (`system.attributes.hp.temp`) sur la fiche de
  personnage : champ affiché entre parenthèses à côté de valeur/max
  (ex. `12 / 20 (+5)`).
- Calcul automatique de la Classe d'Armure : prise en compte des accessoires
  équipés (`slot: "accessory"`, ex. anneau/amulette de protection), en plus de
  l'armure et du bouclier déjà gérés.
- Initiative (mod. de Dextérité) et Perception passive (10 + mod. de Sagesse +
  bonus de maîtrise si la compétence est maîtrisée), affichées dans l'onglet
  "Statistiques".
- DD de sauvegarde des sorts et bonus d'attaque des sorts, affichés dans
  l'onglet "Sorts" pour les classes lanceuses.
- Application automatique des bonus de caractéristiques d'Origine (ex.
  Charisme +2/Force +1 pour Fleuraine) : nouveau champ dérivé
  `system.abilities.*.total` (base + bonus), utilisé pour tous les
  modificateurs (compétences, sauvegardes, PV, CA, Initiative, Perception
  passive, sorts). Le score de base saisi par le MJ reste inchangé et
  affiché séparément.
- Indicateur "Avantage" sur les compétences bénéficiant de l'avantage
  d'Origine (`skillAdvantages`) : purement informatif, la fiche ne gérant
  pas encore de jets de dés automatisés.
- Affichage du trait spécial de l'Origine choisie (nom + description) dans
  l'onglet "Statistiques".
- Boutons "+"/"-" (réservés au MJ) sur chaque caractéristique de la fiche de
  personnage, pour ajuster le score de base directement depuis la fiche
  (le bonus d'Origine reste appliqué séparément par-dessus).

### Modifié
- Repos court simplifié (sans réserve de dés de vie) : récupère la moitié
  des PV max (arrondi à l'inférieur), sans dépasser le max.
- Onglet "Statistiques" de la fiche de personnage : caractéristiques
  affichées en cartes verticales (valeur finale = base + bonus d'Origine,
  modificateur et bonus de sauvegarde) et compétences déplacées à droite
  sur deux colonnes triées par ordre alphabétique. Bonus de maîtrise,
  Initiative et Perception passive repositionnés sous le tableau de
  compétences.
- Trait spécial de l'Origine choisie déplacé de l'onglet "Statistiques" vers
  l'onglet "Capacités"/"Sorts", où il apparaît en tête de liste comme une
  capacité à part entière (étiquette "(Origine)").
- Légère mise en valeur graphique des fiches : survol des cartes de
  caractéristiques, emplacements d'équipement, capacités, lignes de
  compétences et lignes d'inventaire (changement de teinte de fond/bordure).
- En-tête de la fiche de personnage : les deux lignes de champs (Niveau/
  Classe/Origine puis PV/CA/Vitesse) s'étalent désormais sur toute la largeur
  de la fenêtre au lieu de rester groupées à gauche.
- Champ "Classe" de la fiche de personnage : liste déroulante fermée sur les
  12 classes officielles D&D 5e (SRD) au lieu d'un champ texte libre. Liste des
  classes lanceuses de sorts (qui bascule l'onglet en "Sorts") déplacée dans
  `CONFIG.DND_CUSTOM.spellcastingClasses`.
- Habillage visuel complet des fiches `character`/`npc` (thème "Manuscrit
  Arcanique" : parchemin, encre et or bruni), inspiré des maquettes de
  référence dans `images/feuilles-personnage/` : en-tête façon reliure de
  cuir avec barre de PV, titres d'onglet avec icônes, cartes de
  caractéristiques/équipement/capacités, tableaux d'inventaire et de butin,
  barre de capacité de charge, encart "Bourse" pour les monnaies.
- Remplacement complet du thème "Manuscrit Arcanique" (jugé pas assez
  "médiéval") par le thème "Auberge et Grand Chemin" : palette bois vieilli/
  parchemin taché/cire à cacheter, fond de fiche texturé (taches façon
  parchemin usé + vignette assombrie sur les bords), en-tête façon poutre de
  bois (grain), cartes moins arrondies avec léger relief (caractéristiques,
  équipement, capacités, tableaux), boutons d'action au tracé plus appuyé.
  Palette et polices restent pilotées par les mêmes variables CSS
  (`--dca-*`), donc structure/marquage inchangés.
- Ajout de vraies textures photo (CC0, voir `styles/textures/CREDITS.md`) pour
  casser les aplats de couleur du thème "Auberge et Grand Chemin" : fibre de
  parchemin sur le fond de fiche et les cartes (caractéristiques, équipement,
  capacités, barre d'onglets), veinage de bois sur l'en-tête et l'encart
  monnaie. Chaque usage superpose un voile de couleur semi-transparent sur la
  photo pour la raccorder à la palette du thème. Nouveaux fichiers
  `styles/textures/parchment.jpg` et `styles/textures/wood.jpg` (512×512,
  redimensionnés/recompressés depuis les sources CC0), référencés via les
  variables `--dca-texture-parchment` / `--dca-texture-wood`.

### Corrigé
- Contraste de texte insuffisant sur les fiches `character`/`npc` : plusieurs
  textes secondaires (sous-titres de section, tag de caractéristique associée,
  légende de capacité de charge, source de capacité, emplacements vides)
  utilisaient `--dca-outline`, une couleur de bordure trop claire pour du
  texte (~4.5:1). Nouvelle variable `--dca-muted-text` dédiée au texte
  discret, avec un contraste ~6:1 sur le parchemin.
- Contenu des onglets coupé lorsque la fenêtre de la fiche est plus petite que
  le contenu : en-tête et barre d'onglets restent désormais fixes, seul
  l'onglet actif défile verticalement (`overflow-y: auto`).
- Libellés et icônes de la barre d'onglets peu lisibles sur leur fond gris-
  beige plat : fond remplacé par un bandeau or/parchemin texturé et couleur
  de texte forcée en encre sombre (`!important`, pour prioriser sur les
  styles d'onglets par défaut de Foundry).

## [0.1.1]

Première ébauche du système : squelette complet, encore non testé dans un client
Foundry réel.

### Ajouté
- Manifeste `system.json` (Foundry VTT v13-14, `documentTypes`, `manifest`/`download`
  pointant vers les releases GitHub pour l'auto-update).
- Modèle de données (DataModel) de l'Actor "character" : 6 caractéristiques,
  18 compétences SRD 5e, jets de sauvegarde, PV/CA/vitesse/niveau, origine/classe,
  XP interne, monnaies, biographie/notes.
- Modèles de données des Items : `weapon`, `armor`, `gear`, `feature`.
- Données des 6 Origines (Fleuraine, Altenmark, Lucentia, Ravenmoor, Valdera, Ashar)
  externalisées en JSON : bonus de caractéristiques, avantages de compétences,
  trait spécial.
- Feuille de personnage (`ActorSheetV2` / ApplicationV2) avec un template par
  onglet : Statistiques, Équipement, Inventaire, Capacités/Sorts (selon la classe),
  Journal, plus une zone commune (nom, niveau, classe, PV, CA, vitesse, repos
  court/long).
- Règles D&D 5e sourcées : modificateur de caractéristique, bonus de maîtrise,
  capacité de charge (Force × 15 lb), conversion des monnaies en équivalent PC.
- Localisation française et anglaise.
- Feuille de style scopée au système.
- Workflow GitHub Actions (`workflow_dispatch`, sans saisie manuelle) qui lit la
  version depuis `system.json`, tague, construit le zip du système et publie une
  Release GitHub avec `system.json` en asset, pour l'installation/mise à jour de
  Foundry via le champ `manifest`.
- Type d'Actor `npc` (ennemi/PNJ) : modèle de données (`NpcData`) et fiche
  (`DndCustomNpcSheet`) distincts de `character` — type de créature et taille
  (listes SRD 5e), indice de dangerosité (FI, sourcé SRD), CA/PV/vitesse, bonus
  de caractéristiques (sauvegarde = bonus), capacités spéciales/particularité
  (texte libre), XP rapporté (saisie manuelle, table FI→XP prévue plus tard) et
  butin (réutilise les Items `weapon`/`armor`/`gear`).

### Corrigé
- Liste des compétences complétée : Perspicacité (Insight) ajoutée, absente de la
  spécification initiale (17 au lieu des 18 compétences standard du D&D 5e).
