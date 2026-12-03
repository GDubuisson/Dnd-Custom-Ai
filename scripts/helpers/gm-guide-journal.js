import { DND_CUSTOM } from "./config.js";
import { loadSystemJson } from "./system-json.js";
import { syncGmAuthoredJournal } from "./journal.js";

/** Anciens titres de page (fr, en), remplacés : supprimés des mondes existants à la resynchronisation. */
const RETIRED_PAGE_NAMES = ["Vue d'ensemble", "Overview"];

/** Lien cliquable vers le Journal `titleKey`, ou son titre seul s'il n'existe pas (encore) dans le monde. */
function journalLink(titleKey) {
  const title = game.i18n.localize(titleKey);
  const journal = game.journal.getName(title);
  return journal ? `@UUID[${journal.uuid}]{${title}}` : `<em>${title}</em>`;
}

async function buildLinksPage() {
  const npcs = await loadSystemJson("world-items/npcs.json");
  return `
    <p><strong>Ce Journal n'est visible que par toi.</strong> Les joueurs ont leur propre guide, en
    lecture seule, qui n'explique que ce qu'ils peuvent faire eux-mêmes.</p>
    <h2>Journaux</h2>
    <ul>
      <li>${journalLink("DND_CUSTOM.Journal.PlayerGuideTitle")} : lu par tous les joueurs (bouton
      « Guide du Joueur » de leur fiche).</li>
      <li>${journalLink("DND_CUSTOM.Journal.OriginsComparisonTitle")} : lu par tous, pour choisir
      une Origine.</li>
      <li>${journalLink("DND_CUSTOM.Journal.StoneSitesTitle")} : réservé au MJ. Les six sites de
      pierre, leurs gardiens et leurs rencontres.</li>
      <li>${journalLink("DND_CUSTOM.Journal.ItemLoreTitle")} : réservé au MJ. L'histoire des objets
      régionaux et des pièces historiques.</li>
    </ul>
    <h2>Compendiums</h2>
    <table>
      <thead><tr><th>Compendium</th><th>Joueurs</th><th>Contenu</th></tr></thead>
      <tbody>
        <tr><td>Origines, Classes, Sous-classes</td><td>lecture</td><td>la création de personnage</td></tr>
        <tr><td>Sorts, Capacités de classe</td><td>lecture</td><td>octroyés seuls à la création et à
        chaque niveau</td></tr>
        <tr><td>Dons</td><td>lecture</td><td>les dons proposés à la place d'une Amélioration de
        caractéristiques</td></tr>
        <tr><td>Langues</td><td>lecture</td><td>Commun, langues d'Origine et langues spéciales</td></tr>
        <tr><td>Montures et véhicules</td><td>lecture</td><td>montures, véhicules et leurs prix</td></tr>
        <tr><td>Adversaires</td><td>aucun accès</td><td>${npcs.length} créatures, rangées par phase du
        retour puis par milieu</td></tr>
      </tbody>
    </table>
    <h2>Items du monde</h2>
    <p>Les Items du monde ne sont visibles que de toi : c'est toi qui distribues l'équipement en
    glissant un objet sur la fiche d'un personnage (le kit de départ, lui, arrive seul à la
    création).</p>
    <ul>
      <li><strong>Armes, Armures, Objets, Outils</strong> : l'équipement du SRD et les ouvrages
      rituels.</li>
      <li><strong>Objets régionaux</strong> et <strong>Objets historiques</strong>, rangés par
      région : leur histoire est dans les Chroniques des objets.</li>
      <li><strong>Langues des peuples (MJ)</strong> : les langues des peuples revenus avec la magie,
      jamais apprises par un personnage.</li>
      <li><strong>Éclats (MJ)</strong> : les dons d'éclat, que tu donnes toi-même (voir
      ci-dessous).</li>
    </ul>
    <h2>Les dons d'éclat</h2>
    <p>Glisse le don du dossier « Éclats (MJ) » sur la fiche du porteur, au moment voulu ; ses sorts
    arrivent avec lui. Les joueurs ne les voient nulle part ailleurs : ni dans un compendium, ni dans
    le choix de don d'une montée de niveau.</p>
    <ul>
      <li><strong>Marque d'éclat</strong> : à tout porteur d'éclats.</li>
      <li><strong>Résonance (3 pierres)</strong> et <strong>Résonance (5 pierres)</strong> : à chaque
      porteur, quand 3 puis 5 pierres ont été brisées, par qui que ce soit.</li>
      <li>Pour chaque pierre brisée par les PJ, au choix : le don d'éclat de ce site ou <strong>Éclat
      absorbé (+2)</strong>, le seul qui peut se prendre plusieurs fois.</li>
    </ul>
    <p>Le bonus de caractéristique se règle sur la fiche du don ; un porteur peut dépasser 20,
    jusqu'à 22. Résistances, avantages et vision dans le noir restent à appliquer par toi, comme
    l'indique chaque don.</p>
  `;
}

function buildSettingsPage() {
  return `
    <h2>Réglages du monde</h2>
    <p>Dans <em>Paramètres → Configurer les paramètres → Système</em> :</p>
    <ul>
      <li><strong>Pierre brisée : …</strong> (une case par site) : coche chaque pierre dès qu'elle
      est brisée, quel qu'en soit l'auteur. Les cases fixent le plafond de niveau et la phase
      maximale du retour.</li>
      <li><strong>Phase du retour</strong> : la phase de la campagne, que tu avances à la main,
      bornée par les pierres cochées. Elle sert aux rencontres aléatoires.</li>
      <li><strong>Désactiver le plafond de niveau</strong> : pour jouer hors campagne.</li>
    </ul>
    <h2>Macros</h2>
    <p>Créées au chargement du monde dans le répertoire des macros (glisse-les dans ta barre de
    macros) :</p>
    <ul>
      <li><strong>Attribuer de l'XP</strong> : répartit un montant entre les personnages cochés,
      sans rien montrer aux joueurs.</li>
      <li><strong>Rencontre aléatoire</strong>, <strong>Lieutenant d'Ulrich</strong> et
      <strong>Kobolds des mines et grottes</strong> : tirent un combat (page « Expérience et montée
      de niveau »).</li>
      <li><strong>Resynchroniser un token</strong> : relie à sa fiche le token sélectionné d'un
      personnage resté indépendant, en te demandant quels PV garder.</li>
      <li><strong>Importer le contenu du système</strong> : relance à la main l'import, qui a déjà
      lieu à chaque chargement.</li>
      <li><strong>Configurer le calendrier</strong> : seulement si le module Simple Calendar est
      actif. Installe le comput et les Cycles de Qasirah.</li>
    </ul>
    <h2>Préparer une partie</h2>
    <ol>
      <li>Crée un Acteur de type Personnage par joueur et donne au joueur la permission
      « Propriétaire » (clic droit sur l'Acteur → Configurer les permissions).</li>
      <li>Le joueur ouvre sa fiche et lance l'assistant « Créer un personnage ».</li>
      <li>Place les tokens sur la scène : ceux des personnages sont reliés à leur fiche.</li>
    </ol>
  `;
}

function buildTechnicalPage() {
  return `
    <h2>Le contenu de référence est réécrit à chaque mise à jour</h2>
    <p>Les compendiums du système et les Items du monde qu'il importe sont resynchronisés depuis
    les fichiers du système au premier chargement qui suit une mise à jour, et chaque fois que tu
    lances la macro « Importer le contenu du système » : une modification faite à la main sur l'un
    d'eux est alors écrasée, et une entrée retirée par la mise à jour disparaît. Entre deux mises à
    jour, le chargement ne fait que recréer une entrée supprimée. Pour personnaliser un objet, un
    sort ou un adversaire, duplique-le et renomme la copie : une copie n'est jamais touchée.</p>
    <h2>Les journaux du système</h2>
    <p>Ce guide, le Guide du Joueur, les Sites de pierre et les Chroniques des objets sont réécrits
    à chaque chargement : ne modifie pas leurs pages. Une page que tu ajoutes toi-même à l'un de ces
    journaux est conservée. Le Comparatif des Origines n'est créé qu'une fois.</p>
    <h2>Les actions qui passent par toi</h2>
    <p>Quand un joueur agit sur un document qui ne lui appartient pas (appliquer des dégâts ou un
    état à un PNJ, invoquer un compagnon, prendre une forme sauvage…), son client demande au MJ
    connecté de le faire. Sans MJ connecté, l'action est refusée avec un avertissement : garde ta
    session ouverte pendant la partie.</p>
    <h2>Tokens</h2>
    <p>Le token d'un personnage est relié à sa fiche : PV, états et inventaire sont partagés. Un
    token resté indépendant avec des PV différents de la fiche n'est pas relié d'office : utilise la
    macro « Resynchroniser un token ». Les tokens de PNJ restent indépendants, chacun avec ses
    PV.</p>
    <h2>Documents créés par le système</h2>
    <ul>
      <li><strong>Compagnon animal</strong> (Maître des bêtes) : un Acteur créé à la première
      invocation, qui t'appartient. Donne au joueur la permission « Propriétaire » pour qu'il le
      contrôle.</li>
      <li><strong>Forme sauvage</strong> (Druide) : un Acteur dédié, créé puis réutilisé, avec sa
      propre réserve de PV.</li>
      <li><strong>Tables de Surtenance sauvage</strong> (Barbare, Ensorceleur) : créées au
      chargement, tirées automatiquement.</li>
    </ul>
    <h2>Ce que les joueurs ne voient pas</h2>
    <ul>
      <li>Le total d'XP (seule la barre de progression est visible) et le plafond des pierres.</li>
      <li>Ce guide, les Sites de pierre, les Chroniques des objets, le compendium Adversaires et les
      Items du monde.</li>
      <li>Les messages chuchotés au MJ : attribution d'XP, rencontres tirées.</li>
    </ul>
  `;
}

function buildAutomationPage() {
  return `
    <h2>Calculs de la fiche</h2>
    <ul>
      <li>PV max, CA, initiative, bonus de maîtrise, DD et bonus d'attaque des sorts : recalculés en
      permanence d'après les caractéristiques, la classe, le niveau et l'équipement porté.</li>
      <li>Langues, Capacités et Sorts de la classe : octroyés à la création et à chaque montée de
      niveau.</li>
      <li>Emplacements de sorts 1 à 9 par classe et niveau, décomptés au lancer, restaurés au repos
      long (et au repos court pour la Magie de Pacte) ; surclassement proposé dans une fenêtre quand
      le niveau exact est épuisé. Incantation rituelle sans emplacement pour le Clerc et le
      Druide.</li>
      <li>Réserves qui suivent le niveau (Ki, Sorcellerie innée…) et charges des Capacités,
      restaurées au bon repos.</li>
      <li>Poids porté et capacité de charge : un objet qui ferait dépasser la limite est refusé.</li>
    </ul>
    <h2>Combat</h2>
    <ul>
      <li>Seulement pendant un combat suivi (outil Combat de Foundry) : Action, Action bonus et
      Réaction de chaque personnage, rétablies au début de son tour ; coups critiques et échecs
      critiques sur les attaques et les sauvegardes. L'Action et l'Action bonus ne bloquent jamais
      un jet : un simple rappel s'affiche dans le chat.</li>
      <li>Attaque avec cible : touche ou rate d'après la CA, avantage et désavantage des états
      appliqués. Sort à sauvegarde : jet de chaque cible, puis dégâts pleins, moitié ou rien selon
      son résultat (Évasion et Tour de magie renforcé compris).</li>
      <li>Bouton « Appliquer les dégâts » : PV temporaires d'abord, résistances, immunités et
      vulnérabilités (de la fiche et de l'armure portée), arme magique contre les résistances aux
      dégâts physiques non magiques, second type de dégâts d'une arme.</li>
      <li>Rappel d'attaque d'opportunité quand un PNJ hostile quitte la portée de mêlée d'un
      personnage dont la réaction est disponible (Sentinelle prise en compte).</li>
      <li>Concentration : un seul sort à la fois, jet de Constitution à chaque blessure.</li>
      <li>Jets de sauvegarde contre la mort à 0 PV, et retour de la forme sauvage à 0 PV de forme
      (dégâts excédentaires jamais reportés).</li>
      <li>Agripper et Bousculer : test opposé contre la cible, état posé selon le résultat (le
      déplacement de 1,50 m reste à faire à la main).</li>
    </ul>
    <h2>États</h2>
    <p>Les états modifient les jets tant qu'ils sont actifs (Rage, À terre, Empoisonné…), et de
    nombreux sorts et capacités les posent eux-mêmes sur leur cible. L'Épuisement se règle par toi,
    dans l'onglet Statistiques ; un repos long en retire un niveau, et chaque repos court au-delà du
    troisième sans repos long en ajoute un.</p>
    <h2>Capacités de classe et de sous-classe</h2>
    <p>Chaque sous-classe a ses mécaniques propres, avec un bouton sur la fiche quand il y a
    quelque chose à décider (cible, option, charge à dépenser). Leur détail est écrit sur chaque
    Capacité ; la page « Capacités à arbitrer » liste celles qui te laissent la main.</p>
    <h2>Points d'inspiration</h2>
    <p>Compteur de l'en-tête de la fiche, que toi seul modifies. Le joueur en dépense un avec le
    bouton sous un test de caractéristique ou de compétence dans le chat : le test est relancé et
    le nouveau résultat conservé, même s'il est pire. Jamais sur une sauvegarde ni une
    attaque.</p>
    <h2>PNJ</h2>
    <p>Une fiche de PNJ peut avoir plusieurs attaques, chacune avec ses boutons, et un butin à
    distribuer. Son bouton « Distribuer l'XP » préremplit le montant d'après son FI.</p>
  `;
}

async function buildAdjudicationPage() {
  const features = await loadSystemJson("world-items/features.json");
  const flagged = features.filter((feature) => /\bMJ\b|Simplifié/.test(feature.system.description));
  const rows = flagged
    .map(
      (feature) =>
        `<dt><strong>${feature.name}</strong> <em>(${feature.system.class}, niveau ${feature.system.level ?? 1})</em></dt>
        <dd>${feature.system.description}</dd>`
    )
    .join("");
  return `
    <p>Ces Capacités laissent un effet à trancher avec toi, ou simplifient la règle complète. La
    liste suit le contenu du système à chaque mise à jour.</p>
    <dl>${rows}</dl>
  `;
}

function buildSimplificationsPage() {
  return `
    <p>Le système s'écarte volontairement des règles complètes de la 5e édition sur quelques points,
    pour rester simple à suivre en jeu :</p>
    <ul>
      <li><strong>Sorts connus et préparés</strong> : un lanceur a accès à toute la liste de sa
      classe jusqu'au plus haut niveau qu'il peut lancer, sans table de sorts connus ni
      préparation.</li>
      <li><strong>Multiclassage</strong> : non géré, un personnage n'a qu'une classe.</li>
      <li><strong>Dés de vie</strong> : aucun. Le repos court rend la moitié des PV maximum.</li>
      <li><strong>Réactions</strong> : la fiche suit leur disponibilité (une par round) mais ne
      détecte jamais leur déclencheur : à toi de valider que la situation s'est produite. Hors
      combat suivi, une réaction consommée ne revient que par un clic sur l'indicateur.</li>
      <li><strong>Déplacements</strong> : aucun token n'est déplacé automatiquement (Bousculer,
      effets qui repoussent).</li>
      <li><strong>Champs informatifs</strong> : les sauvegardes, compétences et maîtrises affichées
      sur un Item Classe sont descriptives ; les calculs de la fiche suivent la configuration du
      système.</li>
    </ul>
  `;
}

async function buildProgressionPage() {
  const rows = DND_CUSTOM.xpThresholds
    .map((xp, index) => `<tr><td>${index + 1}</td><td>${xp.toLocaleString("fr-FR")}</td></tr>`)
    .join("");
  const crRows = DND_CUSTOM.challengeRatings
    .map((cr) => `<tr><td>${cr}</td><td>${DND_CUSTOM.challengeRatingXp[cr].toLocaleString("fr-FR")}</td></tr>`)
    .join("");
  // « 1 pierre : niv. 4, 2 pierres : niv. 8… », généré depuis la table du plafond (sans le cas 0).
  const capRows = DND_CUSTOM.levelCapByBrokenStones
    .map((cap, stones) => `${stones} pierre${stones > 1 ? "s" : ""} : niv. ${cap}`)
    .slice(1)
    .join(", ");
  // « 1 pierre : phase 1, 3 pierres : phase 2… », un cran par phase atteinte.
  const phaseRows = DND_CUSTOM.maxPhaseByBrokenStones
    .map((phase, stones) => ({ phase, stones }))
    .filter(({ phase, stones }) => phase > 0 && DND_CUSTOM.maxPhaseByBrokenStones.indexOf(phase) === stones)
    .map(({ phase, stones }) => `${stones} pierre${stones > 1 ? "s" : ""} : phase ${phase}`)
    .join(", ");
  const kobolds = DND_CUSTOM.specialEncounters.kobolds;
  const koboldChances = `${kobolds.presenceChance.altenmark} % en Altenmark, ${kobolds.presenceChance.default} % ailleurs`;
  const koboldCounts = `${kobolds.minCreatures} à ${kobolds.maxCreatures}`;
  return `
    <h2>Distribuer de l'XP</h2>
    <p>Via la macro monde "Attribuer de l'XP", ou le bouton "Distribuer l'XP" d'une fiche PNJ
    (montant pré-rempli depuis son indice de dangerosité). Réparti également entre les personnages
    cochés, jamais révélé aux joueurs dans le chat (chuchoté MJ uniquement).</p>
    <p>Le total d'XP de chaque personnage est visible en permanence dans l'en-tête de sa fiche,
    dans le champ "XP (MJ)" — réservé à ta vue, jamais affiché aux joueurs.</p>
    <h2>Table XP par niveau (SRD 5e)</h2>
    <table><thead><tr><th>Niveau</th><th>XP requis</th></tr></thead><tbody>${rows}</tbody></table>
    <h2>Indice de dangerosité (FI) → XP (PNJ)</h2>
    <p>Pré-remplit le champ XP rapporté d'une fiche PNJ selon sa FI (table SRD 5e) :</p>
    <table><thead><tr><th>FI</th><th>XP</th></tr></thead><tbody>${crRows}</tbody></table>
    <h2>Plafond des pierres brisées</h2>
    <p>Le niveau des personnages est plafonné par le nombre de pierres brisées, quel qu'en soit
    l'auteur (PJ, Ulrich ou sa bande) : ${capRows}. Coche chaque pierre brisée dans
    <em>Paramètres → Configurer les paramètres → Système</em> (« Pierre brisée : … ») dès que
    la rupture a lieu.</p>
    <p>Au plafond, l'XP reste bloqué au seuil du niveau suivant, sans réserve au-delà ; le chuchotement
    d'attribution te signale les personnages concernés. La fiche montre alors un cadenas à la place du
    bouton de montée de niveau, avec une infobulle qui ne parle pas des pierres ; toi seul vois le
    plafond à côté de l'XP. Dès la pierre suivante, le personnage peut monter d'un niveau.
    Hors campagne, « Désactiver le plafond de niveau » lève la limite.</p>
    <h2>Phase du retour et rencontres aléatoires</h2>
    <p>Le réglage « Phase du retour » (même écran) suit le retour de la magie : tu l'avances à la main
    au fil du temps, mais il reste borné par les pierres cochées (${phaseRows}).</p>
    <p>La macro monde « Rencontre aléatoire » tire un combat : choisis le lieu (une nation, les côtes
    ou le large), la phase (la phase en cours est présélectionnée), le niveau et le nombre de PJ
    (préremplis d'après les personnages des joueurs) et la difficulté. Elle pioche dans le compendium
    « adversaires » jusqu'à cette phase (les créatures de la phase en cours plus souvent), compose un
    groupe d'au plus ${DND_CUSTOM.encounterMaxCreatures} créatures dans le budget d'XP du DMG et te le
    chuchote, avec des liens à glisser sur la scène. Restent hors du tirage : les sites de pierre (leurs
    rencontres sont dans le journal des sites), les créatures uniques, les peuples non hostiles et les
    bêtes inoffensives. La bande d'Ulrich s'ajoute en Altenmark une fois la pierre de la Sümpfenmark
    brisée.</p>
    <p>Deux autres macros servent aux rencontres que tu décides toi-même :</p>
    <ul>
      <li><strong>« Lieutenant d'Ulrich »</strong> : un boss (le Champion d'Ulrich, puis le Maître
      ritualiste à partir de la phase 4) et son escorte tirée dans la bande, dans le même budget
      d'XP. Ils ne sortent jamais du tirage général.</li>
      <li><strong>« Kobolds des mines et grottes »</strong> : quand les PJ s'enfoncent sous terre, à
      partir de la phase 2. Un jet de présence au d100 (${koboldChances}) décide s'ils sont là, sauf si
      tu coches « Présence assurée ». Ils viennent toujours en nombre (${koboldCounts}), et le message te
      rappelle qu'ils sont craintifs : ils ne se battent qu'acculés.</li>
    </ul>
    <h2>Montée de niveau</h2>
    <p>Le joueur monte de niveau lui-même : la flèche « Monter de niveau » apparaît sur sa fiche dès
    que l'XP atteint le seuil du niveau suivant. Elle octroie les nouvelles Capacités et les nouveaux
    Sorts de la classe, puis propose une ou deux fenêtres de choix selon le niveau atteint :</p>
    <ul>
      <li><strong>Sous-classe</strong> (niveau propre à chaque classe, SRD 5e — 1 pour Clerc/
      Ensorceleur/Occultiste, 2 pour Druide/Magicien, 3 pour les 7 autres) : liste les sous-classes
      de la classe du personnage, description complète affichée. Ne se propose plus une fois le
      choix fait (verrouillé) ; tant qu'il n'a pas encore été fait, la fenêtre revient à chaque
      montée de niveau suivante, et le sélecteur permanent de l'en-tête reste aussi disponible en
      secours si elle est fermée sans choisir.</li>
      <li><strong>Amélioration de caractéristiques ou Don</strong> (niveaux 4, 8, 12, 16 et 19,
      SRD 5e) : +2 sur une caractéristique/+1 sur deux, ou un Don (règle optionnelle) parmi ceux
      du compendium "Dons" que le personnage ne possède pas déjà, description complète affichée
      pour décider. Les dons d'éclat n'y figurent pas. Un choix laissé en suspens reste signalé
      par le badge « Choix dû » de la fiche.</li>
    </ul>
    <p>Le champ Niveau reste aussi éditable directement par toi (override manuel, ex. pour
    corriger une erreur) — dans ce cas, ni l'octroi automatique de contenu ni ces fenêtres de
    choix ne se déclenchent.</p>
  `;
}

/**
 * Crée ou resynchronise le Journal « Guide du MJ », réservé au MJ : ses mises à jour atteignent aussi
 * les mondes existants ; les pages ajoutées par le MJ restent intactes.
 */
export function syncGmGuideJournal() {
  return syncGmAuthoredJournal(
    game.i18n.localize("DND_CUSTOM.Journal.GmGuideTitle"),
    async () => [
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageLinks", content: await buildLinksPage() },
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageSettings", content: buildSettingsPage() },
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageTechnical", content: buildTechnicalPage() },
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageAutomation", content: buildAutomationPage() },
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageAdjudication", content: await buildAdjudicationPage() },
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageSimplifications", content: buildSimplificationsPage() },
      { titleKey: "DND_CUSTOM.Journal.GmGuidePageProgression", content: await buildProgressionPage() }
    ].map(({ titleKey, content }) => ({ name: game.i18n.localize(titleKey), content })),
    {
      ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE },
      adoptUnflagged: true,
      retiredPageNames: RETIRED_PAGE_NAMES
    }
  );
}
