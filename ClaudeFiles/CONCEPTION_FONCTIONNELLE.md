# Conception fonctionnelle — dnd-custom-ai

Ce que fait le système, vu côté joueur/MJ. Remplace `PROJECT.md`/`ITEMS.md`/`CLASSES_CAPACITES.md`
(disparus, contenu repris et mis à jour ici) et les spécifications éparpillées dans les anciens
fichiers de retours testeurs. Voir `ClaudeFiles/CONCEPTION_TECHNIQUE.md` pour le "comment" et
`ClaudeFiles/ANOMALIES_ACTIVES.md` pour ce qui reste à corriger.

## Objectif global

Système de jeu de rôle personnalisé pour Foundry VTT, basé sur les règles de Donjons et Dragons 5e
Édition, avec une seule race jouable (Humain) dont les traits culturels et mécaniques varient
selon un système d'**Origines** géographiques inspirées de nations réelles.

## Scope

### Inclus
- Système complet compatible Foundry VTT v14.
- Feuille de personnage joueur à onglets multiples.
- Système d'Origines remplaçant les races classiques de D&D 5e.
- Statistiques, compétences, équipement, inventaire, capacités, sorts.
- Monnaies (PC/PA/PO/PP) avec conversion.
- Poids transporté et capacité de charge.
- Repos court/repos long.
- Combat : Combat Tracker natif, initiative, réactions, coups/échecs critiques, PvP bloqué,
  résistance/immunité/vulnérabilité aux dégâts (générique MJ, armes/PNJ magiques, armures).
- Fiches PNJ, Véhicule/Monture.
- Combat automatisé (positionnement, jamais d'interruption synchrone) — cadrage du 2026-08-23,
  cf. section "Combat — règles fonctionnelles" ci-dessous : Attaque d'opportunité, Sentinelle,
  Combat monté, suivi de l'Action/Action bonus du tour, Forme sauvage (Druide), Tactiques
  défensives (Rôdeur).
- 36 sous-classes (12 SRD 5e d'origine + 24 supplémentaires inspirées de Baldur's Gate 3, une de
  chaque famille par classe), chacune avec au moins une mécanique active sur la fiche.
- Français et anglais (les deux seules langues prévues).

### Exclus (scope actuel — peut évoluer sur cadrage explicite)
- Grille tactique complète avec interface de positionnement/pathfinding (le positionnement
  ci-dessus se limite à une mesure de distance ponctuelle, jamais un plateau interactif).
- Interruption synchrone du jet pour proposer une réaction (le déclenchement ci-dessus reste un
  rappel non-bloquant, jamais une pause du jet en attendant une réponse d'un autre client).
- Compendiums de sorts/monstres complets au-delà du contenu déjà fourni.
- Système de campagne ou scénarios prédéfinis.
- Historique des jets de dés dans la fiche.
- Icônes ou tokens personnalisés liés aux origines.
- Dés de vie côté joueur : ce système ne modélise **aucun** Hit Dice — PV/soins fixes ou via dés
  génériques uniquement, jamais de jet de Dé de vie visible ou jouable par le joueur.
- Aucune IA/automatisation de combat pour un compagnon animal (Maître des bêtes...).
- Sorts connus : un lanceur a accès à toute la liste de sorts de sa classe (jusqu'à son niveau
  maximum accessible), pas les tables "sorts connus" propres à chaque classe du SRD (Barde/
  Ensorceleur/Occultiste/Magicien).
- Multiclassage non géré (un seul champ Classe par personnage).
- Langues "spéciales" jamais octroyées automatiquement (ajout manuel par glisser-déposer
  uniquement) — seuls le Commun et la langue d'Origine le sont.
- Compendium "Classes" purement informatif : les champs sauvegardes/compétences/maîtrises visibles
  n'ont aucun effet sur les calculs de la fiche de personnage.
- Couvert (bonus de CA +2/+5 selon la position, SRD 5e) : aucune détection automatique fiable
  sans grille tactique/positionnement précis (déjà hors scope ci-dessus) — décision explicite de
  l'utilisateur (2026-08-25).
- Munitions (flèches, carreaux...) : décompte volontairement absent (une arme à distance/de trait
  garde uniquement son champ `reload`/rechargement) — charge de gestion jugée superflue, décision
  explicite de l'utilisateur (2026-08-25).
- Actions légendaires / actions de repaire (SRD 5e, capacités hors-tour d'un boss) : chantier
  lourd pour un cas d'usage rare, incompatible avec la fiche PNJ volontairement simplifiée de ce
  système — décision explicite de l'utilisateur (2026-08-25).
- Vision dans le noir/obscurité : sans objet, ce système n'a qu'une seule race jouable (Humain,
  cf. Système d'Origines) — aucune créature n'a de vision dans le noir à modéliser.
- Coups empreints de Ki (Moine 6), Explorateur-né (Rôdeur 1), Suggestion, Bannissement : pas de
  déclencheur fiable/automatisable sans fausser le jeu ou sur-complexifier pour la valeur.
- Bouclier/Sanctuaire/Contresort (sorts) : nécessitent une interruption synchrone d'un jet déjà
  résolu ou le choix de cible d'un tiers — même exclusion "combat automatisé avancé" que ci-dessus.
- 6 des 8 options de Métamagie (Distant, Prolongé, Rapide, Discret, Amplifié, Jumelé) : seules
  Sort Prudent/Sort Élevé sont automatisées (`helpers/metamagic.js`).
- Clauses situationnelles de Doué/Alerte (dons) : imitation de voix, ne peut être surpris — déjà
  partiellement automatisés (bonus fixes de caractéristique/Initiative), le reste resterait à
  l'arbitrage.

## Système d'Origines (remplace les races)

Tous les personnages sont des **Humains**. Leurs traits culturels et bonus mécaniques dépendent de
leur **Origine** (pays d'origine) :

| Origine | Inspiration | Traits culturels | Bonus de caractéristiques | Avantage sur compétences | Trait spécial |
|---|---|---|---|---|---|
| Fleuraine | France | Noblesse, chevalerie, droiture, honneur | Charisme +2, Force +1 | Persuasion, Intimidation | Honneur Inébranlable : 1×/combat, relance obligatoire d'une sauvegarde ratée contre peur/charme |
| Altenmark | Germanie | Force, courage, détermination, discipline | Force +2, Constitution +1 | Athlétisme, Survie | Discipline de Fer : jamais surpris par une embuscade en état d'alerte |
| Lucentia | Italie | Charme, éloquence, persuasion, commerce | Charisme +2, Dextérité +1 | Tromperie, Représentation | Art de la Parole : modificateur de Charisme ajouté à un test de Perspicacité pour sentir un mensonge (bonus proposé au jet) |
| Ravenmoor | Angleterre | Loyauté, pragmatisme, stoïcisme, devoir | Sagesse +2, Constitution +1 | Investigation, Perception | Œil du Registre : modificateur de Sagesse ajouté à un test d'Investigation pour déceler un mensonge ou une chose cachée (bonus proposé au jet) |
| Valdera | Espagne | Piété, ferveur, passion, ardeur | Sagesse +2, Charisme +1 | Religion, Athlétisme | Faveur de l'Unique : 1×/jour, une petite flamme naît sans matériel (grâce divine, pas un rituel) |
| Azhar | Arabie | Sagesse, connaissance, réflexion, patience | Intelligence +2, Sagesse +1 | Histoire, Arcanes | Sagesse Ancienne : modificateur d'Intelligence ajouté à un test de Perception pour repérer un phénomène ou un objet magique (bonus proposé au jet) |

## Feuille de personnage — spécification par zone

### Zone commune (en-tête compact, visible sur tous les onglets)
En-tête tenant dans une fenêtre plafonnée à 708 × 768 px (adoptée le 2026-09-04, maquette
`maquettes/fiche-708x768/` ; la fenêtre reste librement agrandissable au-delà). Trois bandes
fines empilées :
1. **Identité** — portrait, nom, `Classe · Sous-classe · Origine` sur une ligne (cliquables pour
   ouvrir leur description ; le sélecteur de sous-classe MJ reste ici), niveau + bouton « monter
   de niveau » + jauge de progression d'XP.
2. **Constantes** — PV actuels/max (+ PV temporaires, + jauge), CA totale, vitesse de
   déplacement, Initiative, Perception passive, points d'inspiration. Ces valeurs restent
   visibles quel que soit l'onglet ouvert.
3. **Économie d'action** — indicateurs Action / Action bonus / Réaction, boutons Repos court /
   Repos long, badge d'Amélioration de caractéristiques/Don en attente le cas échéant.

Sous ces bandes : résumé compact des états actifs (si au moins un est actif) et panneau Agonie
(si le personnage est à 0 PV).

La fiche PNJ conserve l'en-tête d'origine (disposition en lignes) — le style compact est propre à
la fiche personnage.

### Onglet "Statistiques"
- 6 caractéristiques (Force, Dextérité, Constitution, Intelligence, Sagesse, Charisme) avec
  modificateurs — cases compactes (valeur à gauche, MOD./SAUV. à droite) en grille 2 × 3.
- 18 compétences SRD (dont Perspicacité), triées alphabétiquement, sur 2 colonnes. La maîtrise
  (cochée à la création) est éditable par le MJ seul — côté Joueur, simple indicateur visuel
  (même traitement que la maîtrise de sauvegarde).
- Jets de sauvegarde.
- États/conditions actifs, via liste déroulante à cocher (`<details>`), impactant les mécaniques
  de jets (avantage/désavantage selon la condition).
- Bonus de maîtrise, Initiative, Perception passive et Épuisement résumés en tête d'onglet
  (les deux valeurs dérivées y figurent en plus de la bande de constantes de l'en-tête).
  L'Épuisement (0-6) : gagné automatiquement au 4e repos court+ sans repos long, retiré d'un
  niveau par un repos long ; le pas-à-pas ± manuel est réservé au MJ (valeur toujours visible du
  Joueur — état punitif, comme les PV et le niveau).
- Gouttières latérales réduites sur cet onglet pour tenir la double colonne à 708 px de large.

### Onglet "Équipement"
Main principale (arme/objet), main secondaire (arme/bouclier/objet), armure portée, emplacements
accessoires (anneaux, amulettes...). Boutons d'attaque/dégâts mis en évidence (icônes dé/goutte),
distincts des autres jets de la fiche.

### Onglet "Inventaire"
Liste complète des objets transportés (équipés et non équipés), armes/armures affichées une ligne
par exemplaire (jamais stackées). Monnaies PC/PA/PO/PP (1 PP = 50 PO ; 1 PO = 10 PA = 100 PC).
Poids détaillé par objet + poids total transporté (somme automatique). Capacité de charge = Force
× 7,5 kg (système de poids détaillé, pas de variant simplifié) ; ajout/augmentation de quantité
bloqués en cas de dépassement. Seuls les objets à bonus de capacité de charge (sacs) restent
équipables depuis l'inventaire — la mécanique d'utilisation (soin, lumière, outil...) reste
disponible pour tout objet utilisable. Les outils voient leur quantité décrémentée à l'utilisation
(écart assumé au SRD, sur confirmation explicite testeur).

Équipement des lanceurs (symbole de l'Unique, symbole sacré, focaliseurs arcaniques et druidiques,
sacoche à composantes, grimoire, instruments de musique, variantes régionales) : objets d'ambiance
seulement, sans bouton « Utiliser » ni effet. Aucun sort n'exige de focaliseur ni de composante.
L'assistant de création en range un dans l'inventaire des lanceurs (clerc et paladin : symbole de
l'Unique ; barde : luth ; druide : brin de gui ; ensorceleur : cristal ; occultiste : sacoche ;
magicien : grimoire), non équipé, à côté de l'arme et de l'armure.

### Onglet "Capacités" / "Sorts"
Intitulé et contenu dépendent de la classe (`templates/actor/abilities/<classe>.hbs`, un template
dédié par classe + `default.hbs`) :
- **Classe lanceuse de sorts** → onglet "Sorts" : emplacements par niveau (1-9, SRD 5e), sorts
  préparés/connus, surclassement (upcasting) proposé au lancer si l'emplacement du niveau exact
  du sort est épuisé mais qu'un palier supérieur reste disponible.
- **Classe non lanceuse** → onglet "Capacités" : aptitudes de classe, dons, actions spéciales.

Langues connues affichées en haut de cet onglet (au-dessus du panneau de capacité d'Origine),
triées alphabétiquement (Commun + langue d'Origine) — déplacées depuis l'onglet Journal.

### Onglet "Journal"
Biographie, Notes (zones de texte riche ProseMirror).

### Infobulles de glossaire
Tous les libellés « techniques » de la fiche (PV, CA, Initiative, Perception passive, points
d'inspiration, Action / Action bonus / Réaction, Repos, caractéristique, modificateur,
sauvegarde, bonus de maîtrise, épuisement, états, DD/bonus d'attaque des sorts, emplacements de
sorts, concentration, rituel, monnaie, capacité de charge, emplacements d'équipement...)
affichent au survol une courte définition, tirée du même glossaire que la page « Glossaire » du
Guide du Joueur (`scripts/data/glossary.json`). Le texte libre (descriptions d'objets,
biographie) n'est volontairement pas concerné.

### Journaux générés dans le monde
Deux Journaux visibles de tous les joueurs, en lecture seule (`ownership` par défaut =
Observateur) : le **Guide du Joueur**, resynchronisé à chaque chargement depuis la 1.39.0, et le
**Comparatif des Origines**, créé une seule fois. Le Guide du Joueur n'explique que ce qu'un joueur
peut faire lui-même : Bien démarrer (fiche attribuée, assistant de création, infobulles), La fiche
onglet par onglet, Jouer dans Foundry (cibler, Maj/Ctrl-clic, boutons du chat, combat, monture,
compendiums, calendrier), puis Règles de base, Sorts, Classes, Origines, Langues, Équipement et
Glossaire ; jamais un outil du MJ ni un secret de campagne. Deux Journaux réservés au MJ, qui en
partage ce qu'il veut, se resynchronisent aussi à chaque chargement : le **Guide du MJ** (Liens
utiles vers les autres Journaux, compendiums et Items du monde avec leur visibilité, dons d'éclat ;
Réglages et macros ; Fonctionnement technique : contenu réécrit à chaque mise à jour (v1.40.0), relais MJ,
tokens, documents créés par le système ; Ce que le système automatise ; Capacités à arbitrer ;
Simplifications assumées ; Expérience et montée de niveau) et les **Chroniques des objets** (histoire des objets régionaux et
historiques, une page par région, plus une page « Secrets (MJ) » pour les objets liés à l'histoire
cachée, à ne jamais partager). Une page du système y est réécrite si sa source a changé, une page
ajoutée par le MJ n'est jamais touchée ; les pages d'un Journal créé avant cette resynchronisation
sont reprises par leur nom (une annotation du MJ sur ces pages-là est écrasée). L'en-tête de la fiche de
personnage porte un bouton « Guide du Joueur » (icône ?) qui ouvre le premier directement.

Un cinquième Journal, **Sites de pierre (MJ)**, réservé au MJ et resynchronisé de la même façon, a une page
par site de pierre, une page « Les phases du retour » (six phases, plafond fixé par les pierres
brisées, délais indicatifs, ce qui revient à chaque phase) et une page « Les humains face au retour »
(principes, rythme par phase, freins, réactions par nation, tensions à exploiter). Chaque page de site décrit le site,
les trois scénarios selon qui arrive le premier, bonne et mauvaise fin, plus une troisième à Velencia
où la pierre peut rester intacte, rencontres conseillées par
palier de niveau.

### Calendrier du comput (module Simple Calendar Reborn)
Le système ne gère pas le temps lui-même : il s'appuie sur le module **Simple Calendar Reborn**,
facultatif. Quand le module est actif, une macro MJ « Configurer le calendrier » applique au
calendrier actif le comput du lore : 12 mois de 30 jours aux noms d'usage du Commun (Bergerie,
Agnelée, Reverdie, Semailles, Tonte, Fenaison, Moisson, Estive, Vendange, Dévalée, Glandée,
Longuenuit), 5 Jours Muets hors des mois et hors de la semaine entre Longuenuit et Bergerie, semaine de
6 jours (Prime à Sixte, la Sixte chômée), saisons (printemps en Reverdie, été en Fenaison, automne en
Vendange, hiver en Longuenuit), une lune de 29,53 jours, et une note annuelle visible de tous pour
chaque fête de l'année (Trois Jours de la Parole, Sainte Colombe, foires, fêtes des nations, Mémoire
d'Estevan, Jours Muets). Date de départ : 1er Reverdie 887. Relancée plus tard, la macro garde la date
du jour et n'ajoute que les fêtes manquantes. Les noms des mois dans les langues nationales restent
dans le lore (doc 00), pas dans le calendrier. Données : `scripts/data/calendar.json`.

La même macro crée un second calendrier, les **Cycles de Qasirah** (calendrier lunaire d'Azhar), calé
sur le comput et synchronisé avec lui (le temps qui passe dans l'un avance l'autre d'autant) : 12 mois
alternant 30 et 29 jours (Hilal, Bir, Dalw, Qanat, Ayn, Nakhla, Qafila, Ramla, Najm, Mizan, Khatm,
Qamar), Qamar à 30 jours un Cycle sur trois, chaque mois découpé en trois dizaines (Wahid à Ashara),
pas de saisons (les mois glissent à travers l'année). Cycle 1 = 1er Moisson 141 ; le 1er Reverdie 887
est le 13 Bir, Cycle 769. La lune des deux calendriers fait 29,528 jours : chaque mois azhari commence
à moins d'un jour de la nouvelle lune. Quatre fêtes azharies en notes annuelles (Nuit du Croissant,
Jour des Puits, Nuit de Zaynab, Ouverture des Portes). Données : `scripts/data/calendar-qasirah.json`.

### Progression (XP, niveau)
Progression basée sur des points d'expérience gérés en interne. **Barre de progression visible au
joueur** : uniquement la progression relative vers le niveau suivant (%), jamais le total ni les
seuils chiffrés — ces valeurs exactes restent réservées au bloc MJ (`{{#if isGM}}`). Montée de
niveau : accessible au joueur (pas seulement au MJ), un seul niveau par clic, PV entièrement
restaurés à la montée de niveau, choix de sous-classe au niveau requis (verrouillé une fois fait),
choix Amélioration de caractéristiques/Don proposé aux niveaux prévus par le SRD (4, 8, 12, 16,
19).

**Plafond des pierres brisées (2026-11-24).** Le niveau des personnages est plafonné par le nombre
de pierres brisées, quel qu'en soit l'auteur : niveau 4 jusqu'à une pierre, puis 8, 12, 16, et 20
à partir de cinq pierres (Velencia peut donc tenir). Le MJ coche chaque pierre brisée dans les
réglages du système ; un réglage « Désactiver le plafond de niveau » sert hors campagne. Plafond
strict : au plafond, l'XP reste bloqué au seuil du niveau suivant, sans réserve, et la fiche montre
un cadenas à la place du bouton, avec une infobulle qui ne parle pas des pierres. Seul le MJ voit
le plafond chiffré. Dès la pierre suivante, le personnage peut monter d'un niveau.

**Phase du retour et rencontres aléatoires (2026-12-02).** Un réglage « Phase du retour » suit le
retour de la magie : le MJ l'avance à la main au fil du temps, borné par les pierres cochées (phase 1
avec une ou deux pierres, puis 2, 3, 4 et 5 à six pierres). La macro MJ « Rencontre aléatoire » tire
un combat selon le lieu (une nation, les côtes ou le large), la phase, le niveau et le nombre de PJ
et la difficulté, dans le budget d'XP du DMG, et le chuchote au MJ. Elle ne tire ni les sites de
pierre (leurs tables sont dans le journal des sites), ni les créatures uniques, ni les peuples non
hostiles, ni les bêtes inoffensives ; la bande d'Ulrich rôde en Altenmark une fois la Sümpfenmark
brisée. Deux rencontres que le MJ décide ont leur propre macro (v1.38.0) : « Lieutenant d'Ulrich »
(un boss, le Champion ou, à partir de la phase 4, le Maître ritualiste, escorté par la bande) et
« Kobolds des mines et grottes » (à partir de la phase 2, présence au d100 plus fréquente en
Altenmark, toujours en nombre, craintifs).

### Points d'inspiration (règle maison, 2026-08-25)
Distincts de l'Inspiration bardique du SRD (Capacité de Barde). Compteur libre, sans maximum,
accordé manuellement par le MJ (champ éditable côté MJ uniquement, visible mais verrouillé côté
Joueur — même convention que le Niveau). Un Joueur en dépense un via un bouton qui apparaît
directement sous un jet de caractéristique **ou** de compétence dans le chat (jamais une
sauvegarde ni un jet d'attaque) : le jet d'origine disparaît du chat et un nouveau jet est
effectué sur la même caractéristique/compétence, résultat toujours conservé (même désavantageux).

## Fiche de PNJ (Actor type `npc`)

Fiche générique distincte de `character` pour adversaires et PNJ : pas de score de caractéristique
ni de maîtrise séparée — un **bonus direct** par caractéristique, la sauvegarde correspondante
étant toujours égale à ce bonus.

- Nom, type de créature (14 types SRD : Aberration, Bête, Céleste, Construction, Dragon,
  Élémentaire, Fée, Fiélon, Géant, Humanoïde, Monstruosité, Vase, Plante, Mort-vivant).
- Indice de dangerosité (FI) : 0, 1/8, 1/4, 1/2, puis paliers entiers 1 à 30.
- Taille : TP, P, M, G, TG, Gig.
- CA, PV actuels/max, vitesse.
- Bonus de caractéristiques (Force à Charisme).
- Onglet "Capacités spéciales" : deux blocs de texte libre (Capacités spéciales, Particularité).
- XP rapportés : pré-rempli automatiquement depuis la table FI → XP officielle SRD 5e dès que
  l'indice de dangerosité change, reste ensuite librement modifiable à la main.
- Onglet "Butin" : objets rapportés, réutilise les Items `weapon`/`armor`/`gear`.
- Un ou PLUSIEURS profils d'attaque (bouton "Ajouter une attaque"/"Retirer", ex. "Morsure" +
  "Griffe" sur un même PNJ), chacun basé sur Force ou Dextérité (au choix du MJ) et résolu par
  son propre bouton Attaque/Dégâts — jamais un seul jet combiné, fidèle au SRD. Aucune attaque
  configurée par défaut sur un PNJ neuf.

### Compendium "Adversaires" — bestiaire prêt à l'emploi
271 créatures. L'ordre et l'auteur des ruptures de pierres dépendent de la table (seul le début est
prévu : la forêt de Logne brisée par les PJ, puis Ulrich à la Sümpfenmark) ; le rangement le reflète :
- **Phases de campagne** (six phases, du monde scellé à l'ancien monde : les pierres brisées en
  fixent le plafond, le temps fait monter jusqu'à lui ; guide dans le journal « Sites de pierre (MJ) »,
  page « Les phases du retour ») puis **milieu** (Partout, une nation, côtes ou
  large de la Mer intérieure) pour ce qui dépend du monde entier. Phase 0, monde scellé : humains et
  bêtes réelles de chaque région et, seul surnaturel possible avant la première pierre, les créatures
  du large de la Mer intérieure : les profondeurs du centre sont hors de portée des six pierres, et la
  magie de l'ancien monde y fonctionne encore, mais seulement au fond (en surface et sur les côtes, la
  règle commune s'applique). Le Kraken y dort, le plus grand des êtres aquatiques de l'ancien monde
  qui y survivent ; ses courants rendent la traversée suicidaire. Phase 1 : le Kraken affaibli qui
  approche des côtes, dans la portée des pierres. Le folklore des nations
  prend corps à partir de la phase 1 : Hausgeist (phase 1), arbre du Waldvater (phase 3) et
  Waldvater (phase 4) en Altenmark ; esprit du Silver Lake (phase 2) à Lucentia ; feu follet
  (phase 1), guenaude des murmures et Écho des collines (phase 2) à Ravenmoor ; guenaude du mauvais
  œil (phase 2) à Valdera ; esprit des Sceaux (phase 2) puis grand esprit des Sceaux (phase 4,
  dérivé, FP 9) à Azhar.
  Les peuples de l'ancien monde reviennent eux aussi, progressivement : gobelin et kobold
  (phase 2), orc (né de la terre), homme-lézard, gnoll (Azhar, fait par un démon) et elfes
  sauvages, éclaireur et druide (phase 3), puis hobgobelin et gobelours (des gobelins que la magie a
  fait grandir), chef de guerre orc (dérivé, FP 4) et troll (pétrifié dans les montagnes, passif
  tant qu'on ne le provoque pas) en phase 4 ; blocs SRD avec, sur chaque fiche, leur comportement
  selon la phase (sauvages d'abord, puis bandes qui parlent, puis peuples).
  Les humains recouvrent des pouvoirs : chaque ordre d'une nation suit une **carrière**, un rang par
  phase de 2 à 5 (environ FP 4, 6, 9 puis 12, recalculés par la méthode de création de monstres) au-dessus
  de sa fiche de phase 0 : Aube Blanche (Fleuraine, paladins du serment, nouvelle fiche de base
  « Chevalier de l'Aube Blanche »), Ordre de la Flamme (Valdera, paladins du feu), Passwachten
  (Altenmark, rôdeurs des cols), Veilleurs (Ravenmoor, rôdeurs enquêteurs), Compagnies de la Route
  (Lucentia, guerriers qui achètent leur magie aux guildes) et guerriers de la Mesure (Azhar).
  Les ritualistes deviennent des mages selon la même échelle, une carrière par nation : astrologues de
  la Maison des Cent Portes (Azhar), charmeurs de la guilde (Lucentia), géomanciens (Altenmark), mages
  de domaine (Fleuraine) et illusionnistes du Registre (Ravenmoor) ; aucun à Valdera, où ils sont
  interdits.
  Les prières trouvent d'autres oreilles : sectateur (phase 1) et fanatique de culte (phase 2), blocs
  SRD valables pour tout culte, puis trois carrières génériques de prêtres, sans pays attitré :
  fidèles de l'Unique exaucés sans savoir par qui, culte d'un dieu ancien (domaine au choix du MJ)
  et culte démoniaque, jusqu'au possédé.
  Les golems naissent des filons : dans l'Eismark (dossier Altenmark), filon éveillé (phase 3, bloc
  Élémentaire de terre en fer), Eisenmann (phase 4, dérivé, FP 10) puis grand Eisenmann (phase 5, bloc
  Golem de fer) ; dans les autres montagnes, plus faibles, rocher éveillé (phase 3, FP 3), homme de
  pierre (phase 4, FP 7) puis golem de pierre (phase 5, bloc SRD). Le xorn (phase 3, Eismark) ne
  perçoit que les êtres magiques de métal et ignore les êtres de chair.
  Ceniza, le démon qui prend le contrôle du culte d'Inés (Valdera) : une voix en phase 3, incarnée et
  affaiblie en phase 4 (dérivée du Balor, FP 13), pleine puissance en phase 5 (bloc SRD Balor, FP 19).
  Les démons, blocs SRD dans le dossier commun (aucun céleste ni diable dans ce monde) : dretch, quasit,
  succube ou incube et guenaude nocturne (phase 3) ; destrier de cauchemar, vrock, hezrou, glabrezu
  (phase 4) ; nalfeshnee, marilith et un balor générique (phase 5).
  Morts-vivants, fées et élémentaires, blocs SRD dans le dossier commun : squelette, zombi, goule et
  méphites (phase 1) ; ombre, spectre, blême, fantôme, esprit follet, satyre, dryade (phase 2) ;
  nécrophage, momie, âme-en-peine, les quatre élémentaires, gargouille (phase 3) ; traqueur invisible
  (phase 4) ; djinn et éfrit (phase 5). Ni vampires ni liches dans cette campagne.
  Les êtres des profondeurs de la Mer intérieure, invisibles en phases 0 et 1, échoués morts en phase 2,
  remontent vers les côtes à partir de la phase 3, craintifs et sans sortir de l'eau : homme-poisson
  (neutre tant qu'on ne le chasse pas), sahuagin, merrow, guenaude marine, plésiosaure, crabe géant, et
  l'ancien des profondeurs, présence psychique qui ne se montre jamais (dérivé de l'Aboleth, FP 4). Les
  flottes pirates ont leur carrière (écumeur, maître d'abordage, capitaine corsaire, seigneur des
  courants) : sans pouvoir propre, elles changent avec la mer.
- **Un dossier par site de pierre**, découpé en « Avant la rupture » et « Après la rupture », quel
  que soit le moment où il tombe. Forêt de Logne : gardien et faune aberrante avant, arbres éveillés (dont un jeune
  arbre calibré pour le premier combat, PJ niv. 1), arbustes éveillés, lutin et loup gris (liés à la Dame de Logne) après. Sümpfenmark : grenouille,
  crapaud, grand serpent, patrouilleurs et tourbiers avant, Moorlicht, morts et goules de tourbière,
  tourbe qui marche après. Désert gelé de Kis : faune figée avant (chouette des glaces, grand élan,
  tigre à dents de sabre, mammouth, et Kisaeth renaissante, réveillée à l'approche et confinée au
  site), loup arctique, méphite de glace et les deux oiseaux de l'ancien monde après, Kisaeth
  (glace : éveillée, pleine puissance) et Varhun (feu : oisillon,
  jeune, adulte), aux statistiques exactes des dragons blanc et rouge SRD.
  Île de Tirwen : pas de gardien, la pierre fuit sur tout le vivant. Avant la rupture, dix bêtes
  géantes (mille-pattes, lézard, serpent venimeux, chauve-souris, guêpe, araignée, hyène, scorpion,
  crocodile, singe), cinq plantes (champignon violet, ronce-griffe, ronce-aiguille, liane
  étrangleuse, tertre errant) et les hommes du capitaine (sentinelle, pilote, traître, fidèle), avec
  la vitalité de Tirwen ; rien n'apparaît après la rupture, l'île devient plus tranquille.
  Désert de Zahir : vautour, serpent venimeux et scorpion géants, guide de Bir Azraq, et dans le
  palais invisible le sage du Zahir, deux sages fondus avec la pierre en un mort-vivant (Seigneur
  momie SRD exact, FP 15 fixe), avec ses invocations (momie, squelette) qui n'existent que par lui.
  Souterrain de Velencia : la garde de l'Église autour du tombeau d'Estevan (garde d'apparat,
  sergent, chanoine veilleur aux prières bridées) ; Estevan, vivant et végétatif près de la pierre,
  n'a pas de fiche : il ne se combat pas, ses visions sont décrites dans le journal des sites.
- **« Ulrich et sa bande »**, premier grand méchant de la campagne : sa bande, par palier de niveau
  des PJ (noté sur chaque fiche), et Ulrich, qui n'a pas de fiche avant sa transformation.
  - PJ niv. 1-4 : homme de main, cogneur, guetteur, bagarreur, lieutenant, déserteur des Passwachten
    (FP 1/8 à 3) ; fidèle de la pierre (FP 1/8) dès la phase 1.
  - PJ niv. 5-8 : exécuteur (FP 5) ; fanatique de la pierre (FP 2) et ritualiste (FP 6) dès la phase 2.
  - PJ niv. 9-12 : lame (FP 8), ritualistes.
  - PJ niv. 13-16 : champion d'Ulrich (FP 11) ; maître ritualiste (FP 12) dès la phase 4.
  - PJ niv. 17-20 : champions et maîtres ritualistes, autour d'Ulrich ou d'un porteur de pierre.
  - Un **porteur de pierre** (l'homme qu'Ulrich envoie absorber une pierre à sa place) est la fiche la
    plus forte du palier avec le gabarit de pierre d'Ulrich : déserteur, exécuteur, lame, champion,
    puis champion à deux gabarits (FP proches de ceux d'Ulrich au même palier). Il se renforce avec le temps, en cinq étapes calées
  sur le niveau des PJ (FP 5, 8, 11, 14 et 17, une pierre absorbée), et chaque pierre de plus qu'il
  absorbe ajoute un gabarit cumulable (environ +3 FP),
  chaque fragment de pierre un plus petit (environ +1 FP), tous deux décrits sur ses fiches.
- **Capitaine pirate** (côtes de la Mer intérieure, phase 0) : chef des flottes, ancien associé
  d'Ulrich parti fâché vers 877, lié à lui par un accord d'argent (Ulrich recèle le butin, la
  piraterie pousse le commerce vers la Grande Route du Nord que sa pègre rançonne). Base à Tirwen ;
  aucun pouvoir conscient, mais la fuite de la pierre le garde jeune et rend son équipage plus
  vigoureux (vitalité de Tirwen : résistance au poison) ; profil de boss duelliste dérivé du
  Gladiateur SRD (FP 5), butin qui mène vers Ulrich.

Toutes reprennent exactement un bloc SRD 5.1 (seuls le Kraken affaibli, le Jeune arbre éveillé, les paliers d'Ulrich, le
Champion d'Ulrich et le Capitaine pirate sont dérivés, FP recalculé).

Rangement voulu par le MJ (arc de campagne) : dès la première session les PJ brisent la pierre de la
forêt de Logne, puis cherchent les autres, dans un ordre et avec des auteurs qui dépendent de la table ; chaque pierre brisée ramène un peu plus de magie, de dieux
et de démons. Le surnaturel n'est donc pas absent du bestiaire, il n'est « pas encore » revenu. Contenu
de la 1.3.0, conservé en phase 0 : 16 humanoïdes du FI 1/8 au FI 3 — 7 de base (Brigand, Maraudeur, Garde, Espion, Chef de
brigands, Mercenaire vétéran, Chevalier) et 9 propres à l'univers qui en reprennent les statistiques
(Matelot pirate, Capitaine d'abordage, Passwacht, Veilleur de Ravenmoor, Cavalier des Compagnies de
la Route, Frère de l'Ordre de la Flamme, Garde de caravane azhari, Charbonnier de Logne, Contrebandier
de Blackwych) et 8 bêtes sauvages réelles du FI 0 au FI 1 (Rat, Corbeau,
Loup, Sanglier, Serpent venimeux, Panthère, Crocodile, Ours brun). Seul compendium invisible aux joueurs (visible du MJ
uniquement) — un bestiaire n'a pas vocation à être consulté à l'avance par la table.

## Fiche Véhicule/Monture (Actor types `vehicle` et `mount`)

Champs de base (vitesse, PV avec barre bornée, capacité de charge), description en texte libre (prix,
attelage, contexte, classe d'armure), inventaire alimenté par glisser-déposer et jauge du poids
transporté. Les montures utilisent la même fiche, plus leur taille (comparée par le don Combat
monté) : ce sont des porteurs, sans caractéristiques ni attaques.

### Compendium "Montures et véhicules"
Visible des joueurs (Observateur). 5 montures (Actor `mount`, fiche Véhicule, utilisables avec Combat
monté) aux PV, vitesse, taille et capacité de charge SRD : Cheval de selle, Destrier fleurainais,
Cheval de trait, Mule de l'Eismark, Chameau de piste — prix en tête de la description, CA à la fin. 4 véhicules (Actor `vehicle`) : Chariot de convoi, Traîneau des
guides d'Eisengrund, Navire de cabotage, Barque de la Passe — prix SRD, PV de la table SRD des objets
(bois résistant selon la taille), capacité = traction SRD de l'attelage (cinq fois sa charge,
véhicule compris) ou cargaison SRD des bateaux ; prix et contexte dans la description.

## Types d'Item

Convention d'unité de poids : le **kilogramme** est l'unité de référence pour tout objet ≥ 0,1 kg ;
le gramme est utilisé pour l'affichage des objets très légers (< 100 g) mais toujours **stocké en
interne en kg**.

| Type | Champs clés | Notes |
|---|---|---|
| `weapon` | type d'arme (CAC courante/de guerre, distance courante/de guerre), prix, `damage`/`damageVersatile` (dé + type), case "Magique", bonus magique +0 à +3 (`enhancement`, ajouté à l'attaque et aux dégâts), second type de dégâts bonus optionnel (`secondaryDamage`), résistance/immunité/vulnérabilité accordée tant qu'elle est équipée, poids, propriétés (une/deux mains, polyvalente, finesse, légère, lancer, portée, rechargement, lourde, allonge, spéciale) | `damageVersatile` affiché seulement si "Polyvalente" cochée ; "Magique" contourne la résistance/immunité générique aux 3 types physiques (nuance SRD) ; `secondaryDamage` = 2 messages de dégâts distincts pour 1 clic (ex. épée de feu) |
| `armor` | type (légère/intermédiaire/lourde), emplacement (armure, main secondaire, accessoire), prix, `baseAC`, Force requise, désavantage Discrétion, bonus aux jets de sauvegarde (`saveBonus`), bonus de CA seulement sans armure ni bouclier (`unarmoredOnly`), poids, résistance/immunité/vulnérabilité aux dégâts PROPRE (13 types, comme la fiche Personnage/PNJ) | CA légère = baseAC + Dex complet ; intermédiaire = baseAC + Dex plafonné à +2 ; lourde = baseAC seul (jamais de Dex) ; la résistance/immunité/vulnérabilité de l'armure n'agit QUE si elle est équipée, et n'a jamais la nuance "contourné par une source magique" (contrairement au champ générique) |
| `gear` (objet générique) | nom, quantité, poids unitaire, prix unitaire, description, bonus de capacité de charge (contenant), effet d'utilisation (lumière, soin : dés + base + compétence facultative), consommable | poids total = quantité × poids unitaire (calculé) ; un objet consommable perd une unité à chaque utilisation |
| `feature` (capacité) | nom, classe, sous-classe (si propre à une sous-classe), niveau d'acquisition, description, formule de jet optionnelle | capacités "universelles" (ex. Attaque d'opportunité) octroyées à toute classe indépendamment de `system.class` |
| `origin` | nom, gentilé, langue, description, image, bonus de caractéristiques, compétences avantagées, trait spécial | champs mécaniques indispensables — appliqués à l'Actor à l'attribution |
| `class`/`subclass` | nom, description (flavor uniquement), sauvegardes maîtrisées, quota de compétences, maîtrises d'armes | la donnée mécanique réelle (capacités par niveau) vit dans `CONFIG.DND_CUSTOM` + `world-items/features.json`, pas sur cet Item |
| `tool` (outil) | nom, prix, poids, compétence/bonus lié, description RP | bouton "Utiliser" lance le test de compétence lié (bonus de maîtrise + bonus éventuel) |
| `spell` (sort) | classes autorisées (cases à cocher), niveau, détails (temps, portée, durée), type d'action, concentration, rituel, attaque, sauvegarde (moitié, état), dégâts, soin, état posé, lumière | filtré par classe au glisser-déposer ; octroyé par classe à la montée de niveau ; bouton "Lancer" automatisé |
| `language` (langue) | nom, catégorie (commune, d'Origine, spéciale, ou d'un peuple), langue requise (`requiredLanguage`), description | Commun + langue d'Origine toujours connus ; langues "spéciales" ajoutables par glisser-déposer depuis le compendium, refusées (avertissement) si leur langue requise manque — ex. le Sümpfer exige l'Altenmarkois ; une langue d'un peuple (Gobelin, Orc…), rangée hors compendium dans les Items du monde réservés au MJ (« Langues des peuples (MJ) »), est toujours refusée sur un personnage |

## Classes, sous-classes et capacités (référence de contenu)

12 classes SRD 5e, chacune avec **3 sous-classes** (36 au total, inspiration Baldur's Gate 3,
demandé par le testeur) : la sous-classe SRD 5e d'origine + 2 sous-classes supplémentaires. Contenu
source : `world-items/classes.json`, `subclasses.json`, `features.json`, `feats.json`,
`scripts/helpers/config.js` — cette section n'est qu'un résumé de lecture, pas lue par le code.
⚡ = capacité de type Réaction. Le tableau ci-dessous liste, par classe, la sous-classe SRD
d'origine (colonne "Sous-classe (niveau)") — toutes les sous-classes ont désormais au moins une
mécanique active sur la fiche (les 24 supplémentaires via un bouton dédié : tirage automatique,
compagnon invocable, choix verrouillé, critique automatique, résistance aux dégâts, immunité de
condition...), détail complet dans `world-items/README.md` et le compendium "Sous-classes".

| Classe | Dé de vie interne | Sauvegardes | Sorts | Sous-classe (niveau) | Capacités phares |
|---|---|---|---|---|---|
| Barbare | d12 | Force, Con | Non | Voie du Berserker (3) | Rage, Défense sans armure, Attaque suppl. (5), Critique brutal (9) |
| Barde | d8 | Dex, Cha | Oui (Cha) | Collège du Savoir (3) | Inspiration bardique, Aptitudes multiples, Contre-chant |
| Clerc | d8 | Sag, Cha | Oui (Sag) | Domaine de la Vie (1) | Incantation rituelle, Canalisation divine, Disciple de la vie |
| Druide | d8 | Int, Sag | Oui (Sag) | Cercle de la Terre (2) | Incantation rituelle, Forme sauvage, Sorts de cercle |
| Guerrier | d10 | Force, Con | Non | Champion (3) | Second souffle, Sursaut d'activité, Attaque suppl. (5), Indomptable (9), Critique amélioré (19-20) |
| Moine | d8 | Force, Dex | Non | Voie de la Main Ouverte (3) | Ki, Rafale de coups, Défense patiente, Pas du vent, Déviation de projectiles ⚡ |
| Paladin | d10 | Sag, Cha | Oui (Cha) | Serment de Dévotion (3) | Sens divin, Imposition des mains, Canalisation divine, Aura de protection |
| Rôdeur | d10 | Force, Dex | Non | Chasseur (3) | Ennemi juré, Explorateur-né, Attaque suppl. (5) |
| Roublard | d8 | Dex, Int | Non | Voleur (3) | Attaque sournoise, Action rusée, Esquive instinctive ⚡, Évasion |
| Ensorceleur | d6 | Con, Cha | Oui (Cha) | Lignage draconique (1) | Sorcellerie innée, Métamagie |
| Occultiste | d8 | Sag, Cha | Oui (Cha, repos court ou long) | Le Fiélon (1) | Magie de pacte, Invocations occultes |
| Magicien | d6 | Int, Sag | Oui (Int) | École d'évocation (2) | Grimoire, Récupération arcanique |

Capacités universelles : Attaque d'opportunité ⚡ (modifiée si le don Sentinelle est possédé),
Agripper et Bousculer (test opposé, cf. "Combat — règles fonctionnelles" ci-dessous).

**Dons** (`world-items/feats.json`) : règle optionnelle SRD, alternative à une Amélioration de
caractéristiques (niveaux 4, 8, 12, 16, 19), jamais octroyés automatiquement — Athlète, Doué,
Sentinelle, Alerte, Tenace, Chanceux, Magie d'initié, Résilient, Guérisseur, Combat monté.

**Dons d'éclat** (`world-items/shards.json`, flag `shard`) : Items du monde réservés au MJ, dossier
« Éclats (MJ) », hors du compendium « Dons » visible des joueurs (depuis la 1.39.0 : leurs noms
trahissaient les sites, et la montée de niveau les proposait). Récompenses de l'arc des
pierres, données par le MJ en glissant le don sur la fiche. **Marque d'éclat** pour tout porteur (+1 à une caractéristique, Sens des
éclats dont la portée suit la Résonance), **Résonance (3 pierres)** et **(5 pierres)** (+1 chacune),
puis pour chaque pierre brisée par les PJ, au choix, le don d'éclat du site (**Kis**, **Zahir**,
**Tirwen**, **Velencia**, **Sümpfenmark**) ou **Éclat absorbé (+2)**, seul don prenable plusieurs fois.
Un porteur peut dépasser 20, jusqu'à 22.

## Combat — règles fonctionnelles

- Jet d'attaque comparé automatiquement à la CA de la cible sélectionnée (touché/raté affiché) ;
  sans cible, le jet reste manuel (au MJ de juger), jamais d'erreur remontée.
- PvP bloqué : un joueur ne peut pas infliger de dégâts à un **autre** personnage joueur via le
  bouton "Appliquer les dégâts", ni à lui-même (seul le MJ peut appliquer un auto-dégât — poison,
  chute, piège...).
- **Coups et échecs critiques** (1/20 naturel), uniquement pendant un combat actif, sur les jets
  d'attaque et de sauvegarde : 20 naturel = réussite automatique + dés de dégâts doublés (jamais le
  modificateur) ; 1 naturel = échec automatique. Le message de chat n'affiche alors que le résultat
  brut du d20, sans les modificateurs. Effet visuel dédié sur la carte de jet (bordure/halo +
  icône, pas la couleur seule).
- XP de combat : répartie en entier à chaque participant, jamais divisée entre eux.
- Agonie/mort : à la stabilisation d'un personnage inconscient, ses états liés à l'agonie sont
  retirés et 1 PV lui est rendu automatiquement.
- Réaction régénérée en avançant le tour du Combat Tracker natif ; Action/Action bonus suivis de
  la même façon, mais en rappel **non-bloquant** seulement (jamais de jet refusé) et uniquement
  tant qu'un combat suit le personnage.
- **Attaque d'opportunité** (capacité universelle) : rappel de chat automatique quand un PNJ
  hostile quitte la portée de mêlée (1,50 m) d'un Combattant joueur ayant sa réaction disponible.
  Le don **Sentinelle** modifie ce déclenchement (fonctionne aussi contre le désengagement, se
  déclenche pour une cible tierce à 1,50 m) et ajoute un rappel symétrique quand un PNJ hostile
  attaque un allié à portée plutôt que le porteur du don.
- **Agripper / Bousculer** (capacités universelles) : au lieu d'une attaque, un personnage peut
  tenter d'agripper ou de bousculer une seule créature à sa portée — premier test OPPOSÉ du
  système (les deux camps lancent un d20, comparés entre eux ; égalité = statu quo). La défense
  retient le meilleur des jets d'Athlétisme/Acrobaties de la cible. Agripper réussi : état
  "Agrippé" posé automatiquement. Bousculer réussi : l'attaquant choisit d'avance entre "à terre"
  (état "Prone" posé automatiquement) et "repoussé de 1,50 m" (jamais automatisé — ce système ne
  déplace jamais un token, simple mention dans le message).
- **Combat monté** (don) : un personnage "monté" sur un Actor de type Monture bénéficie de
  l'avantage automatique à ses jets d'attaque contre une cible strictement plus petite que sa
  monture ; un rappel textuel s'ajoute à ses jets de sauvegarde de Dextérité (résultat pour la
  monture laissé au MJ).
- **Forme sauvage** (Druide) : prendre forme cible une créature dédiée (2e réserve de PV propre,
  jamais cumulée à celle du personnage) ; retour à la forme normale volontaire à tout moment ou
  automatique à 0 PV de forme (dégâts excédentaires jamais reportés sur le personnage).
- **Tactiques défensives** (Hunter, Rôdeur) : selon l'option choisie, avantage automatique à la
  sauvegarde contre Effrayé (Volonté de fer) ou contre l'attaquant ayant déjà attaqué ce round
  (Défense contre les attaques multiples), ou désavantage sur le prochain jet d'un PNJ hostile
  dont on vient de s'éloigner (Échappée de la horde).
- **Résistance/immunité/vulnérabilité aux dégâts** : réglable librement par le MJ sur toute fiche
  Personnage/PNJ (3 groupes de cases à cocher, 13 types SRD), et propre à chaque armure équipée
  (mêmes cases, indépendantes de celles du personnage — la meilleure protection l'emporte,
  résistance + vulnérabilité sur le même type s'annulent). Nuance SRD "contourné par une source
  magique" (case "Magique" sur une arme/le profil d'attaque d'un PNJ) : ne concerne QUE les 3 types
  physiques (contondant/perforant/tranchant) ET uniquement le réglage générique du personnage/PNJ —
  jamais une résistance déjà propre à une Capacité (Rage...) ni à une armure. Une arme/attaque de
  PNJ peut infliger un second type de dégâts bonus, résolu indépendamment du premier (ex. épée de
  feu = tranchant + feu, 2 messages de chat pour 1 clic).
- **Rage** (Barbare) : tant que l'état "En Rage" est actif, avantage aux tests et sauvegardes de
  Force, +2 dégâts aux attaques de corps à corps à la Force, résistance aux dégâts contondants/
  perforants/tranchants — indépendant de la possession de la Capacité elle-même.
- **Destruction des morts-vivants** (Clerc 5) : "Repousser les morts-vivants" détruit directement
  (au lieu de simplement repousser) un mort-vivant dont l'indice de dangerosité est sous le seuil
  de la table SRD pour le niveau du Clerc.
- **Voile des anciens** (Paladin, Serment des Anciens) : résistance aux dégâts de sorts (quel que
  soit leur type) dans une zone de 3 m autour d'un Paladin ayant activé la bascule dédiée.
- **Ennemi juré** (Rôdeur 1) : choix ponctuel et définitif d'un type de créature favori — avantage
  automatique aux tests de Survie et d'Intelligence contre une cible ciblée de ce type.
- **Traque implacable** (Paladin, Serment de Vengeance 3) : bouton dédié qui désigne la cible
  actuellement ciblée comme proie ("Traqué") et consomme la réserve de Canalisation divine. Tant
  qu'elle porte cet état, toute créature AUTRE que le Paladin qui l'a désignée subit un désavantage
  automatique à ses jets d'attaque contre elle (arme/sort d'un personnage, attaque d'un PNJ) — un
  état "Traqué" posé à la main depuis l'onglet États (sans passer par ce bouton) reste un simple
  marqueur visuel, sans désavantage automatique.
- **Application des dégâts d'un sort à sauvegarde** : tient compte du résultat du jet de CHAQUE
  cible (réussite = moitié des dégâts si le sort le prévoit sinon aucun ; échec = dégâts pleins).
  Deux exceptions automatisées : **Évasion** (Roublard 7 — réussite = aucun dégât, échec = moitié)
  et **Tour de magie renforcé** (Magicien Évocation 6 — réussite à un tour de magie = moitié au
  lieu d'aucun).

## Accessibilité

Couleurs et styles retravaillés pour respecter le RGAA (référentiel français basé sur le W3C) :
contrastes texte/fond suffisants dans toute l'interface, jamais la couleur seule pour porter une
information (ex. critiques de combat : bordure/icône en plus de la couleur).

## Langue

Tout le contenu visible en jeu (labels, textes UI, noms de compétences, descriptions) est en
français, avec traduction anglaise complète (`lang/en.json`). Le code (variables, fonctions,
commentaires techniques) reste en anglais/conventions standards de développement.
