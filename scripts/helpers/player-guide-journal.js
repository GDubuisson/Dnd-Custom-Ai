import { DND_CUSTOM } from "./config.js";
import { loadSystemJson } from "./system-json.js";
import { syncGmAuthoredJournal } from "./journal.js";

/**
 * Guide du Joueur : lu par tous, modifiable par personne d'autre que le MJ. Il n'explique que ce qu'un
 * joueur peut faire lui-même ; tout ce qui relève du MJ (réglages, macros, bestiaire, campagne) va dans
 * le Guide du MJ.
 */

/** Anciens titres de page (fr, en), remplacés : supprimés des mondes existants à la resynchronisation. */
const RETIRED_PAGE_NAMES = ["Sorts (système simplifié)", "Spells (simplified system)"];

/** Entoure `text` d'un `<abbr>` portant la définition de `term` du glossaire, si elle existe. */
function glossaryAbbr(glossary, term, text = term) {
  const entry = glossary.find((candidate) => candidate.term === term);
  if (!entry) return text;
  const title = entry.definition.replaceAll('"', "&quot;");
  return `<abbr title="${title}">${text}</abbr>`;
}

function buildStartPage() {
  return `
    <p>Ce guide explique comment utiliser votre fiche et les outils de Foundry pendant la partie. Il
    reste toujours à jour : rouvrez-le quand vous voulez depuis le bouton <strong>« Guide du
    Joueur »</strong> (point d'interrogation) en haut de votre fiche.</p>
    <h2>Votre fiche de personnage</h2>
    <p>Votre MJ vous attribue un personnage : il apparaît dans l'onglet <em>Acteurs</em> de la barre
    latérale, et un double-clic ouvre sa fiche. Vous ne pouvez modifier que votre propre fiche.</p>
    <h2>Créer son personnage</h2>
    <p>Tant que l'Origine et la Classe ne sont pas choisies, la fiche affiche le bouton
    <strong>« Créer un personnage »</strong>. L'assistant vous fait choisir, dans l'ordre :</p>
    <ul>
      <li>votre <strong>Origine</strong> (bonus de caractéristiques, avantages de compétence, trait
      spécial et langue) ;</li>
      <li>votre <strong>Classe</strong> ;</li>
      <li>la répartition du tableau standard (15, 14, 13, 12, 10, 8) sur vos six caractéristiques,
      chaque valeur une seule fois ;</li>
      <li>vos maîtrises de compétences, parmi celles que propose votre classe.</li>
    </ul>
    <p>À la validation, la fiche reçoit automatiquement les Capacités et les Sorts de niveau 1 de
    votre classe, vos langues, vos jets de sauvegarde maîtrisés et votre équipement de départ. Les
    pages <em>Classes</em> et <em>Origines</em> de ce guide (et le Journal « Comparatif des
    Origines ») vous aident à choisir.</p>
    <h2>Les infobulles</h2>
    <p>Presque tout sur la fiche porte une infobulle : laissez la souris sur un libellé pour lire
    sa définition. Les mêmes définitions sont regroupées dans la page <em>Glossaire</em>.</p>
  `;
}

function buildSheetPage(glossary) {
  const abbr = (term, text) => glossaryAbbr(glossary, term, text);
  return `
    <h2>L'en-tête</h2>
    <ul>
      <li><strong>Classe, sous-classe, Origine</strong> : un clic ouvre leur description. La
      sous-classe se choisit au niveau prévu par votre classe ; une fois choisie, elle est
      définitive.</li>
      <li><strong>Niveau et barre d'expérience</strong> : la barre montre votre progression vers le
      niveau suivant, sans chiffres. Quand elle est pleine, une flèche apparaît à côté du niveau :
      cliquez-la pour monter de niveau. Un cadenas à sa place signifie que vous ne pouvez pas aller
      plus loin pour l'instant.</li>
      <li><strong>Choix dû</strong> : quand un niveau offre une Amélioration de caractéristiques ou
      un Don, ce badge reste affiché tant que le choix n'est pas fait ; cliquez « Résoudre ».</li>
      <li><strong>Constantes</strong> : ${abbr("Points de Vie (PV)", "PV")}, ${abbr("Classe d'Armure (CA)", "CA")},
      vitesse, initiative, perception passive et ${abbr("Points d'inspiration", "points d'inspiration")}.
      Ces valeurs se calculent seules ; vos PV changent par les boutons du chat, les repos et les
      soins, jamais à la main.</li>
      <li><strong>Action, Action bonus, Réaction</strong> : trois indicateurs qui suivent votre tour
      pendant un combat (voir la page <em>Règles de base</em>). Un clic les rétablit en cas
      d'erreur.</li>
      <li><strong>Repos court, Repos long</strong> : les deux boutons en haut à droite.</li>
      <li><strong>Jets de sauvegarde contre la mort</strong> : à 0 PV, un bandeau apparaît sous
      l'en-tête avec le bouton du jet et le compte des réussites et des échecs.</li>
    </ul>
    <h2>Onglet Statistiques</h2>
    <ul>
      <li><strong>États</strong> : cochez ou décochez les états qui vous touchent (Empoisonné, À
      terre…). Ils modifient vos jets tant qu'ils restent actifs. L'${abbr("Épuisement", "Épuisement")}
      est affiché ici, mais seul le MJ l'ajuste.</li>
      <li><strong>Caractéristiques</strong> : un clic sur le modificateur lance un test, un clic sur
      « Sauv. » un jet de sauvegarde.</li>
      <li><strong>Compétences</strong> : un clic sur le bonus lance le test. Les étiquettes signalent
      un avantage d'Origine ou un désavantage dû à l'armure.</li>
      <li><strong>Monture</strong> et <strong>Forme sauvage</strong> : la monture que vous montez
      (bouton « Descendre ») ou la forme que vous avez prise (bouton pour redevenir vous-même).</li>
      <li><strong>Résistances</strong> : un résumé de vos résistances, immunités et vulnérabilités aux
      dégâts.</li>
    </ul>
    <h2>Onglet Équipement</h2>
    <p>Ce que vous avez en main et sur vous : Main principale, Main secondaire, Armure portée et
    Accessoires. Chaque arme équipée a ses boutons <strong>Attaque</strong> et
    <strong>Dégâts</strong>. Une étiquette signale une arme que vous ne maîtrisez pas.</p>
    <h2>Onglet Inventaire</h2>
    <ul>
      <li><strong>Monnaie</strong> : vos pièces, et leur total en pièces de cuivre.</li>
      <li><strong>Armes et armures</strong>, puis <strong>objets et outils</strong> : la case
      « Équipé » met un objet en main ou sur vous (une fenêtre demande quelle main pour une arme). Le
      nom ouvre sa description.</li>
      <li><strong>Utiliser</strong> : allume une torche ou une lanterne (la lumière de votre token
      suit), boit une potion de soins, ou lance le test d'un outil (une unité est consommée).</li>
      <li><strong>Charge</strong> : la barre de poids porté passe au rouge en cas de surcharge.</li>
      <li>Pour ranger un objet sur votre monture, glissez-le de votre fiche vers la sienne (les deux
      fiches ouvertes). Pour le donner à un autre personnage, demandez au MJ.</li>
    </ul>
    <h2>Onglet Capacités</h2>
    <ul>
      <li>En haut, pour un lanceur de sorts : votre ${abbr("DD de sauvegarde des sorts", "DD de sauvegarde")}
      et votre ${abbr("Bonus d'attaque des sorts", "bonus d'attaque")} de sort, puis vos
      ${abbr("Langue", "langues")}.</li>
      <li><strong>Capacités</strong> : chacune a son bouton (jet, utilisation, choix d'option…) et
      ses charges restantes. Un badge « Réaction » rappelle son déclencheur au survol.</li>
      <li><strong>Sorts</strong> : vos ${abbr("Emplacement de sort", "emplacements de sorts")} par
      niveau, puis la liste de vos sorts avec leurs boutons <strong>Lancer</strong> et
      <strong>Dégâts</strong>. Pendant un sort de ${abbr("Concentration", "concentration")}, un
      bandeau le rappelle, avec un bouton pour la rompre.</li>
      <li>Vous pouvez ajouter un sort, une capacité ou une langue en la glissant depuis un compendium
      sur cet onglet, si votre MJ vous le permet.</li>
    </ul>
    <h2>Onglet Journal</h2>
    <p>Votre biographie et vos notes, en texte libre. Enregistrez avec le bouton de sauvegarde de
    l'éditeur.</p>
  `;
}

function buildPlayingPage() {
  return `
    <h2>Cibler</h2>
    <p>Beaucoup d'actions visent une créature : attaque, sort, test opposé, application de dégâts,
    monter en selle. Survolez son token et appuyez sur <strong>T</strong> (ou ouvrez son menu d'un
    clic droit et cliquez sur le viseur) ; recommencez pour annuler. <strong>Maj+T</strong> ajoute
    une cible sans retirer les autres, par exemple pour un sort de zone.</p>
    <h2>Lancer les dés</h2>
    <p>Tout se lance depuis la fiche : un clic sur une valeur ou un bouton lance le jet, et le
    résultat s'affiche dans le chat. <strong>Maj-clic</strong> : avec avantage.
    <strong>Ctrl-clic</strong> : avec désavantage. Avec une cible, l'attaque indique directement si
    elle touche, et un sort à sauvegarde fait lancer leur jet aux créatures ciblées.</p>
    <h2>Les boutons du chat</h2>
    <ul>
      <li><strong>Appliquer les dégâts</strong> ou <strong>les soins</strong> : sous un jet de dégâts
      ou de soins, ce bouton les applique aux créatures ciblées, résistances comprises. Seul l'auteur
      du jet (ou le MJ) peut cliquer.</li>
      <li><strong>Utiliser un point d'inspiration</strong> : sous un test de caractéristique ou de
      compétence, relance le test (le nouveau résultat est conservé).</li>
      <li><strong>Dépenser un point de Chance</strong> : pour un personnage qui a le don Chanceux.</li>
    </ul>
    <p>Certaines actions sur une créature qui n'est pas à vous passent par le MJ : elles
    n'aboutissent que si un MJ est connecté.</p>
    <h2>Le combat</h2>
    <p>Le MJ lance le combat ; lancez votre initiative depuis l'onglet <em>Combat</em> de la barre
    latérale (icône de d20 à côté de votre nom). Pendant le combat, votre fiche suit votre Action,
    votre Action bonus et votre Réaction, et les coups et échecs critiques s'appliquent.</p>
    <h2>Monter en selle</h2>
    <p>Ciblez le token de votre monture, puis cliquez <strong>Monter</strong> dans l'onglet
    Statistiques. Si la monture vous appartient, sa fiche a son propre inventaire, avec sa jauge de
    charge.</p>
    <h2>Compendiums et journaux</h2>
    <p>L'onglet <em>Compendiums</em> de la barre latérale vous laisse consulter les Classes,
    Sous-classes, Origines, Sorts, Capacités, Dons, Langues, Montures et véhicules. L'onglet
    <em>Journaux</em> contient ce guide et le « Comparatif des Origines ».</p>
    <h2>Le calendrier</h2>
    <p>Si votre MJ l'a installé, le calendrier de Foundry montre la date du jour, les mois du comput
    et les fêtes de l'année.</p>
  `;
}

function buildRulesPage(glossary) {
  const abbr = (term, text) => glossaryAbbr(glossary, term, text);
  return `
    <h2>Résoudre un test</h2>
    <p>La très grande majorité des actions incertaines se résolvent de la même façon : lancer un
    d20, ajouter un modificateur, comparer le total à un objectif fixé par le Maître du Jeu (un
    Degré de Difficulté) ou à la valeur d'un adversaire (sa ${abbr("Classe d'Armure (CA)", "Classe d'Armure")}).</p>
    <ul>
      <li><strong>${abbr("Test de caractéristique")}</strong> : 1d20 + modificateur de la
      caractéristique concernée.</li>
      <li><strong>${abbr("Test de compétence")}</strong> : le même test, avec en plus le
      ${abbr("Bonus de maîtrise")} si la compétence est maîtrisée.</li>
      <li><strong>${abbr("Jet de sauvegarde")}</strong> : pour résister à un effet (piège, sort,
      poison...), même formule, avec le bonus de maîtrise si la sauvegarde est maîtrisée.</li>
      <li><strong>Jet d'attaque</strong> : 1d20 + modificateur de caractéristique (+ bonus de
      maîtrise si l'arme est maîtrisée). Touche si le résultat égale ou dépasse la CA de la
      cible.</li>
    </ul>
    <p>${abbr("Avantage / Désavantage", "Avantage")} : Maj-clic sur le jet.
    ${abbr("Avantage / Désavantage", "Désavantage")} : Ctrl-clic.</p>
    <p><strong>Coups et échecs critiques</strong> : uniquement pendant un combat, un 20 naturel sur
    un jet d'attaque ou de sauvegarde est toujours une réussite critique et un 1 naturel toujours un
    échec critique, quels que soient les bonus. Sur une attaque avec cible, le coup critique touche
    automatiquement (dégâts doublés) et l'échec critique rate automatiquement.</p>

    <h2>Agripper / Bousculer</h2>
    <p>Au lieu d'une attaque, vous pouvez tenter d'agripper ou de bousculer une seule créature
    ciblée à votre portée (boutons de l'onglet Capacités) : votre Athlétisme est comparé au meilleur
    des jets d'Athlétisme ou d'Acrobaties de la cible, les deux camps lancent un d20. Agripper
    réussi pose l'état « Agrippé » sur la cible. Bousculer réussi vous laisse choisir entre « À
    terre » (état posé automatiquement) et « Repoussé de 1,50 m » (le MJ déplace la cible).</p>

    <h2>Points d'inspiration</h2>
    <p>Une ressource que votre Maître du Jeu vous accorde en jeu, distincte de l'Inspiration
    bardique (compteur dans les constantes de l'en-tête). Dépensez-en un avec le bouton qui apparaît
    sous un test de caractéristique ou de compétence dans le chat : le jet d'origine disparaît,
    remplacé par un nouveau jet dont le résultat est toujours conservé, même s'il est pire. Jamais
    sur une sauvegarde ni sur un jet d'attaque.</p>

    <h2>Points de Vie et mort</h2>
    <p>Quand les ${abbr("Points de Vie (PV)", "PV")} tombent à 0, le personnage devient
    inconscient et fait des ${abbr("Jet de sauvegarde de la mort", "jets de sauvegarde contre la mort")}
    (1d20 sans modificateur, 10 ou plus = réussite) jusqu'à 3 réussites (stabilisé) ou 3 échecs
    (mort). Un 20 naturel rend immédiatement 1 PV ; un 1 naturel compte comme deux échecs. Les
    ${abbr("Points de vie temporaires", "PV temporaires")} sont toujours absorbés en premier.</p>

    <h2>Réaction</h2>
    <p>Une Capacité ou un Sort marqué « Réaction » affiche un badge dans l'onglet Capacités (son
    déclencheur, par exemple « quand une créature quitte votre portée », apparaît au survol). Une
    seule réaction par round : à vous de juger quand la situation se produit, la fiche ne la détecte
    pas. L'indicateur « Réaction » de l'en-tête montre si elle est disponible (doré) ou utilisée
    (grisé) ; elle revient au début de votre tour pendant un combat.</p>

    <h2>Action et Action bonus</h2>
    <p>Deux indicateurs semblables suivent votre tour pendant un combat. Ils n'empêchent jamais un
    jet : un simple rappel apparaît dans le chat si vous utilisez deux fois la même ressource dans le
    même tour, à vous de voir si c'est permis (par exemple avec une Attaque supplémentaire).</p>

    <h2>${abbr("Résistance / Immunité / Vulnérabilité (dégâts)", "Résistances aux dégâts")}</h2>
    <p>Certaines créatures résistent, sont immunisées ou sont vulnérables à un type de dégâts (feu,
    tranchant…) : c'est appliqué automatiquement par le bouton « Appliquer les dégâts » et indiqué
    dans le chat. Une arme magique passe outre une résistance ou une immunité aux dégâts
    contondants, perforants et tranchants des attaques non magiques.</p>

    <h2>États</h2>
    <p>Certains ${abbr("État", "états")} modifient vos jets tant qu'ils restent actifs (avantage,
    désavantage ou résistance), sans rien à recocher à chaque jet. Certains sorts et capacités les
    posent eux-mêmes sur leur cible.</p>

    <h2>Repos</h2>
    <p>${abbr("Repos court")} : vous récupérez la moitié de vos PV maximum et les charges des
    capacités qui se rechargent au repos court. ${abbr("Repos long")} : tous vos PV, tous vos
    emplacements de sorts et toutes vos charges, et un niveau d'Épuisement en moins.</p>

    <h2>Épuisement</h2>
    <p>L'${abbr("Épuisement")} va de 0 à 6, chaque niveau ajoutant son malus aux précédents (détail
    dans le Glossaire). Au-delà de trois repos courts sans repos long, chaque nouveau repos court en
    ajoute un niveau ; un repos long en retire un. Le reste est entre les mains du MJ.</p>
  `;
}

function buildSpellsPage(glossary) {
  const abbr = (term, text) => glossaryAbbr(glossary, term, text);
  return `
    <p>Sorts et emplacements se trouvent dans l'onglet <strong>Capacités</strong>. Un lanceur de
    sorts a accès à toute la liste de sorts de sa classe jusqu'au niveau qu'il peut lancer.</p>
    <h2>${abbr("Emplacement de sort", "Emplacements de sorts")}</h2>
    <p>Un jeton par niveau accessible (Niv. 1, Niv. 2…), avec ses charges restantes. Lancer un sort
    de niveau 1 ou plus dépense un emplacement de son niveau. Tous les emplacements reviennent au
    repos long. Les ${abbr("Tour de magie", "tours de magie")} (niveau 0) se lancent librement, sans
    emplacement.</p>
    <h2>${abbr("Surclassement")}</h2>
    <p>Si les emplacements du niveau du sort sont épuisés mais qu'un niveau supérieur en a encore,
    une fenêtre propose de le dépenser à la place : rien n'est décompté sans votre accord. Le bouton
    « Lancer » est grisé s'il ne reste vraiment aucun emplacement utilisable.</p>
    <h2>${abbr("Magie de Pacte")} (Occultiste)</h2>
    <p>L'Occultiste n'a qu'un seul niveau d'emplacements à la fois, qui monte avec le sien (badge
    « Magie de Pacte »), et ses emplacements reviennent aussi au repos court.</p>
    <h2>DD de sauvegarde et bonus d'attaque des sorts</h2>
    <p>Affichés en haut de l'onglet Capacités : DD = 8 + bonus de maîtrise + modificateur de la
    caractéristique d'incantation ; bonus d'attaque = bonus de maîtrise + ce même modificateur.</p>
    <h2>Lancer un sort</h2>
    <p>Ciblez d'abord la ou les créatures visées. Un sort d'attaque lance son jet contre la CA de la
    cible ; un sort à sauvegarde fait lancer leur jet aux cibles, et le bouton « Appliquer les
    dégâts » tient compte de chaque résultat (la moitié ou rien en cas de réussite, selon le
    sort).</p>
    <h2>${abbr("Concentration")}</h2>
    <p>Les sorts marqués « C » demandent de rester concentré : lancer un autre sort à concentration
    remplace le précédent, et subir des dégâts impose un jet de sauvegarde de Constitution pour ne
    pas le perdre.</p>
    <h2>${abbr("Rituel", "Sorts rituels")}</h2>
    <p>Un Clerc ou un Druide qui a la capacité « Incantation rituelle » lance ses sorts marqués
    Rituel sans dépenser d'emplacement, automatiquement.</p>
    <h2>Nouveaux sorts</h2>
    <p>Les sorts de votre classe arrivent tout seuls à la création et à chaque montée de niveau.
    D'autres peuvent être ajoutés en les glissant depuis le compendium Sorts, si votre MJ le
    permet.</p>
  `;
}

async function buildClassesPage() {
  const classes = await loadSystemJson("world-items/classes.json");
  const sections = classes
    .map((entry) => {
      const system = entry.system;
      const saves = (system.savingThrows ?? [])
        .map((key) => game.i18n.localize(DND_CUSTOM.abilities[key]))
        .join(", ");
      const weapons = (system.weaponProficiencies ?? [])
        .map((key) => game.i18n.localize(DND_CUSTOM.weaponTypes[key]))
        .join(", ");
      return `<h3>${entry.name}</h3>
        ${system.description}
        <p><strong>Jets de sauvegarde maîtrisés :</strong> ${saves} · <strong>Compétences à
        choisir à la création :</strong> ${system.skillChoiceCount} · <strong>Armes
        maîtrisées :</strong> ${weapons}</p>`;
    })
    .join("");
  return `<p>Les ${classes.length} classes du jeu. Les points de vie maximum se calculent à chaque
    niveau ; sauvegardes, compétences et maîtrises d'armes ci-dessous sont appliquées par l'assistant
    de création. Les sous-classes se consultent dans le compendium « Sous-classes ».</p>${sections}`;
}

async function buildOriginsPage(glossary) {
  const origins = await loadSystemJson("world-items/origins.json");
  const abbr = (term, text) => glossaryAbbr(glossary, term, text);
  const sections = origins
    .map((entry) => {
      const system = entry.system;
      const bonuses = Object.entries(system.abilityBonuses)
        .filter(([, value]) => value)
        .map(([key, value]) => `${game.i18n.localize(DND_CUSTOM.abilities[key])} +${value}`)
        .join(", ");
      const skills = system.skillAdvantages.map((key) => game.i18n.localize(DND_CUSTOM.skills[key])).join(", ");
      return `<h3>${entry.name}</h3>
        ${system.description}
        <p><strong>Bonus de caractéristiques :</strong> ${bonuses} · <strong>Compétences
        avantagées :</strong> ${skills}</p>
        <p><strong>${system.specialTrait.name}</strong> — ${system.specialTrait.description}</p>`;
    })
    .join("");
  return `<p>Les personnages sont humains : à la place des races, ${origins.length}
    ${abbr("Origine", "Origines")} culturelles, choisies à la création. Un tableau comparatif existe
    aussi dans le Journal « Comparatif des Origines ».</p>${sections}`;
}

async function buildLanguagesPage(glossary) {
  const languages = await loadSystemJson("world-items/languages.json");
  const abbr = (term, text) => glossaryAbbr(glossary, term, text);
  const byCategory = (category) => languages.filter((entry) => entry.system.category === category);
  const section = (titleKey, entries) => {
    if (!entries.length) return "";
    const terms = entries.map((entry) => `<dt><strong>${entry.name}</strong></dt><dd>${entry.system.description}</dd>`);
    return `<h3>${game.i18n.localize(titleKey)}</h3><dl>${terms.join("")}</dl>`;
  };

  return `
    <p>Chaque personnage connaît le ${abbr("Langue", "Commun")} et la langue de son Origine, reçus à
    la création. Les langues spéciales s'apprennent en jeu : elles s'ajoutent en les glissant depuis
    le compendium Langues sur l'onglet Capacités, où elles s'affichent en haut.</p>
    ${section("DND_CUSTOM.Item.LanguageCategories.common", byCategory("common"))}
    ${section("DND_CUSTOM.Item.LanguageCategories.origin", byCategory("origin"))}
    ${section("DND_CUSTOM.Item.LanguageCategories.special", byCategory("special"))}
  `;
}

function buildEquipmentPage(glossary) {
  const abbr = (term, text) => glossaryAbbr(glossary, term, text);
  const currencyRows = Object.entries(DND_CUSTOM.currencyToCopper)
    .map(([key, copperValue]) => {
      const label = game.i18n.localize(`DND_CUSTOM.Currency.${key}`);
      return `<tr><td>${label}</td><td>${copperValue} PC</td></tr>`;
    })
    .join("");
  return `
    <h2>${abbr("Monnaie")}</h2>
    <p>Quatre pièces, toutes converties en pièces de cuivre (PC) pour le total de la fiche :</p>
    <table><thead><tr><th>Pièce</th><th>Équivalent</th></tr></thead>
    <tbody>${currencyRows}</tbody></table>

    <h2>${abbr("Poids porté / Capacité de charge", "Poids porté et capacité de charge")}</h2>
    <p>Le poids porté (poids de chaque objet multiplié par sa quantité) est comparé à votre capacité
    de charge : Force × 7,5 kg, plus le bonus des contenants équipés. La barre de l'onglet
    Inventaire passe au rouge en cas de surcharge, et un objet qui vous ferait dépasser la limite
    est refusé.</p>

    <h2>${abbr("Emplacement d'équipement", "Emplacements d'équipement")}</h2>
    <p>Une arme ou une armure ne compte (CA, attaques) qu'une fois cochée « Équipé » dans l'onglet
    Inventaire ; elle apparaît alors dans l'onglet Équipement. Une arme à deux mains occupe la Main
    principale et la Main secondaire ; seule une arme légère va en Main secondaire (combat à deux
    armes).</p>

    <h2>Objets à utiliser</h2>
    <p>Le bouton « Utiliser » de l'inventaire allume une source de lumière (torche, lanterne : la
    lumière de votre token suit), applique une potion de soins ou lance le test d'un outil, qui
    consomme une unité.</p>

    <h2>Montures et véhicules</h2>
    <p>Une monture ou un véhicule a sa propre fiche, avec son inventaire et sa jauge de charge. Pour
    monter en selle, ciblez son token et cliquez « Monter » dans l'onglet Statistiques. Les prix et
    les caractéristiques se consultent dans le compendium « Montures et véhicules ».</p>
  `;
}

function buildGlossaryPage(glossary) {
  const entries = glossary
    .map((entry) => `<dt><strong>${entry.term}</strong></dt><dd>${entry.definition}</dd>`)
    .join("");
  return `<p>Les termes de jeu, des bases vers les notions plus précises. Ce sont aussi les
    infobulles de la fiche de personnage.</p><dl>${entries}</dl>`;
}

/** Pages du Guide du Joueur, dans l'ordre de lecture. */
async function buildPages() {
  const glossary = await loadSystemJson("scripts/data/glossary.json");
  // Clés i18n écrites en littéral pour rester détectables par le test de couverture i18n.
  const pages = [
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageStart", content: buildStartPage() },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageSheet", content: buildSheetPage(glossary) },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePagePlaying", content: buildPlayingPage() },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageRules", content: buildRulesPage(glossary) },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageSpells", content: buildSpellsPage(glossary) },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageClasses", content: await buildClassesPage() },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageOrigins", content: await buildOriginsPage(glossary) },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageLanguages", content: await buildLanguagesPage(glossary) },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageEquipment", content: buildEquipmentPage(glossary) },
    { titleKey: "DND_CUSTOM.Journal.PlayerGuidePageGlossary", content: buildGlossaryPage(glossary) }
  ];
  return pages.map(({ titleKey, content }) => ({ name: game.i18n.localize(titleKey), content }));
}

/**
 * Crée ou resynchronise le Journal « Guide du Joueur », lisible par tous (Observateur) : ses mises à
 * jour atteignent aussi les mondes existants ; les pages ajoutées par le MJ restent intactes.
 */
export function syncPlayerGuideJournal() {
  return syncGmAuthoredJournal(game.i18n.localize("DND_CUSTOM.Journal.PlayerGuideTitle"), buildPages, {
    ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER },
    adoptUnflagged: true,
    retiredPageNames: RETIRED_PAGE_NAMES
  });
}
