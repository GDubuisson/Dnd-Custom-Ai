import { DND_CUSTOM } from "./config.js";
import { brokenStoneCount, isLevelCapDisabled, isStoneBroken } from "./level-cap.js";
import {
  buildEncounter,
  effectiveReturnPhase,
  encounterPool,
  koboldPresence,
  lieutenantEscortPool,
  specialEncounterPool
} from "./encounter-builder.js";

const SYSTEM_ID = "dnd-custom-ai";
const PHASE_SETTING = "returnPhase";
const BESTIARY_PACK = `${SYSTEM_ID}.adversaires`;
const DEFAULT_PARTY = { level: 1, size: 4 };

/** Macros MJ du générateur : clé de libellé, icône, commande. */
const MACROS = [
  { nameKey: "DND_CUSTOM.Macros.RandomEncounter", img: "icons/svg/d20-grey.svg", command: "openRandomEncounterDialog" },
  { nameKey: "DND_CUSTOM.Macros.UlrichLieutenant", img: "icons/svg/skull.svg", command: "openUlrichLieutenantDialog" },
  { nameKey: "DND_CUSTOM.Macros.Kobolds", img: "icons/svg/cave.svg", command: "openKoboldDialog" }
];

/** Enregistre le réglage de monde « Phase du retour », que le MJ avance au fil du temps. */
export function registerReturnPhaseSetting() {
  game.settings.register(SYSTEM_ID, PHASE_SETTING, {
    name: "DND_CUSTOM.Settings.ReturnPhase.Name",
    hint: "DND_CUSTOM.Settings.ReturnPhase.Hint",
    scope: "world",
    config: true,
    type: Number,
    choices: { ...DND_CUSTOM.bestiaryPhases },
    default: 0
  });
}

/** Phase la plus haute permise aujourd'hui par les pierres brisées (5 si le plafond est désactivé). */
function maxAllowedPhase() {
  return effectiveReturnPhase(5, brokenStoneCount(), isLevelCapDisabled());
}

/** Phase du retour en cours : celle du réglage, bornée par les pierres brisées. */
export function currentReturnPhase() {
  return effectiveReturnPhase(game.settings.get(SYSTEM_ID, PHASE_SETTING), brokenStoneCount(), isLevelCapDisabled());
}

/** Crée les macros MJ du générateur de rencontres (tirage général, lieutenant d'Ulrich, kobolds). */
export async function ensureRandomEncounterMacros() {
  if (!game.user.isGM) return;
  for (const { nameKey, img, command } of MACROS) {
    const name = game.i18n.localize(nameKey);
    if (game.macros.getName(name)) continue;
    await Macro.create({ name, type: "script", scope: "global", img, command: `await game.dndCustomAi.${command}();` }); // NOSONAR : séquentiel voulu
  }
}

/** Index du bestiaire avec les champs dont le générateur a besoin. */
function bestiaryIndex() {
  return game.packs.get(BESTIARY_PACK).getIndex({ fields: [`flags.${SYSTEM_ID}`, "system.challengeRating"] });
}

/** Niveau moyen (arrondi) et nombre des personnages des joueurs, pour préremplir les dialogues. */
function partyDefaults() {
  const characters = game.actors.filter((actor) => actor.type === "character" && actor.hasPlayerOwner);
  if (!characters.length) return DEFAULT_PARTY;
  const total = characters.reduce((sum, actor) => sum + (actor.system.attributes?.level ?? 1), 0);
  return { level: Math.round(total / characters.length), size: characters.length };
}

const localize = (key) => game.i18n.localize(key);
const number = (value) => value.toLocaleString("fr-FR");
const option = (value, label, selected) => `<option value="${value}"${selected ? " selected" : ""}>${label}</option>`;
const field = (labelKey, control) =>
  `<label style="display:flex;flex-direction:column;gap:0.2rem;">${localize(labelKey)}${control}</label>`;

/** Chuchote un message aux seuls MJ. */
function whisperToGm(content) {
  return ChatMessage.create({ content, whisper: game.users.filter((user) => user.isGM).map((user) => user.id) });
}

/** Ligne « 4 PJ de niveau 3, rencontre difficile. » */
function partyLine({ size, level, difficulty }) {
  const label = localize(DND_CUSTOM.encounterDifficulties[difficulty]).toLowerCase();
  return game.i18n.format("DND_CUSTOM.Encounter.Party", { size, level, difficulty: label });
}

/** Corps du message d'une rencontre : lignes d'en-tête, groupe, créatures (liens), XP, notes éventuelles. */
function encounterHtml(heading, request, encounter, { intro = [], notes = [] } = {}) {
  const creatures = encounter.groups
    .map(({ creature, count }) => {
      const cr = game.i18n.format("DND_CUSTOM.Encounter.Cr", { cr: creature.cr });
      return `<li>${count} × @UUID[${creature.uuid}]{${creature.name}} (${cr})</li>`;
    })
    .join("");
  const xp = game.i18n.format("DND_CUSTOM.Encounter.Xp", {
    xp: number(encounter.xp),
    adjusted: number(encounter.adjusted),
    min: number(encounter.min),
    max: number(encounter.max)
  });
  const allNotes = encounter.exact ? notes : [...notes, localize("DND_CUSTOM.Encounter.Approximate")];
  const introHtml = intro.map((line) => `<p>${line}</p>`).join("");
  const noteHtml = allNotes.map((note) => `<p><em>${note}</em></p>`).join("");
  return `<h3>${heading}</h3>${introHtml}<p>${partyLine(request)}</p><ul>${creatures}</ul><p>${xp}</p>${noteHtml}`;
}

const levelsOf = ({ level, size }) => Array.from({ length: size }, () => level);

/**
 * Tire une rencontre du tirage général et la chuchote au MJ.
 * @returns {Promise<object|null>} la rencontre tirée (cf. `buildEncounter`), `null` si la pioche est vide
 */
export async function rollRandomEncounter(request) {
  const { place, phase, difficulty } = request;
  const pool = encounterPool(await bestiaryIndex(), {
    place,
    phase,
    ulrichBand: isStoneBroken(DND_CUSTOM.ulrichBandTerritory.site)
  });
  const encounter = buildEncounter(pool, { levels: levelsOf(request), difficulty });
  if (!encounter) {
    ui.notifications.warn(localize("DND_CUSTOM.Encounter.Empty"));
    return null;
  }
  const heading = game.i18n.format("DND_CUSTOM.Encounter.Heading", {
    place: localize(DND_CUSTOM.encounterPlaces[place].label),
    phase: localize(DND_CUSTOM.bestiaryPhases[phase])
  });
  await whisperToGm(encounterHtml(heading, request, encounter));
  return encounter;
}

/**
 * Compose la rencontre d'un lieutenant d'Ulrich (boss) et de son escorte tirée dans la bande, et la
 * chuchote au MJ.
 * @param {{lieutenant: string, phase: number, level: number, size: number, difficulty: string}} request -
 *   `lieutenant` : nom de la fiche
 * @returns {Promise<object|null>} `null` si ce lieutenant n'existe pas encore à cette phase
 */
export async function rollUlrichLieutenantEncounter(request) {
  const { lieutenant, phase, difficulty } = request;
  const index = await bestiaryIndex();
  const leader = specialEncounterPool(index, "ulrichLieutenants", phase).find((creature) => creature.name === lieutenant);
  if (!leader) {
    ui.notifications.warn(game.i18n.format("DND_CUSTOM.Encounter.LieutenantTooEarly", { name: lieutenant }));
    return null;
  }
  const encounter = buildEncounter(lieutenantEscortPool(index, phase), { levels: levelsOf(request), difficulty, leader });
  const heading = game.i18n.format("DND_CUSTOM.Encounter.LieutenantHeading", {
    name: leader.name,
    phase: localize(DND_CUSTOM.bestiaryPhases[phase])
  });
  await whisperToGm(encounterHtml(heading, request, encounter));
  return encounter;
}

/**
 * Kobolds d'une mine ou d'une grotte : jet de présence au d100 (sauf `certain`), puis groupe en nombre
 * dans le budget d'XP, chuchoté au MJ avec le rappel de leur comportement.
 * @param {{place: string, phase: number, level: number, size: number, difficulty: string, certain?: boolean}} request
 * @returns {Promise<{present: boolean, presence: object|null, encounter: object|null}|null>}
 *   `null` si aucun kobold n'est encore remonté à cette phase
 */
export async function rollKoboldEncounter(request) {
  const { place, phase, difficulty, certain = false } = request;
  const pool = specialEncounterPool(await bestiaryIndex(), "kobolds", phase);
  if (!pool.length) {
    ui.notifications.warn(localize("DND_CUSTOM.Encounter.KoboldsTooEarly"));
    return null;
  }

  const placeLabel = localize(DND_CUSTOM.regions[place]);
  const heading = game.i18n.format("DND_CUSTOM.Encounter.KoboldsHeading", {
    place: placeLabel,
    phase: localize(DND_CUSTOM.bestiaryPhases[phase])
  });
  let presence = null;
  const intro = [];
  if (!certain) {
    const roll = await new Roll("1d100").evaluate();
    presence = koboldPresence(place, roll.total);
    const presenceKey = presence.present ? "DND_CUSTOM.Encounter.KoboldsPresent" : "DND_CUSTOM.Encounter.KoboldsAbsent";
    intro.push(game.i18n.format(presenceKey, { roll: presence.roll, chance: presence.chance }));
    if (!presence.present) {
      await whisperToGm(`<h3>${heading}</h3><p>${intro[0]}</p>`);
      return { present: false, presence, encounter: null };
    }
  }

  const { minCreatures, maxCreatures } = DND_CUSTOM.specialEncounters.kobolds;
  const encounter = buildEncounter(pool, { levels: levelsOf(request), difficulty, minCreatures, maxCreatures });
  const notes = [localize("DND_CUSTOM.Encounter.KoboldsBehavior")];
  await whisperToGm(encounterHtml(heading, request, encounter, { intro, notes }));
  return { present: true, presence, encounter };
}

/** Champs communs des dialogues : phase (bornée par les pierres), niveau et nombre de PJ, difficulté. */
function commonFields() {
  const maxPhase = maxAllowedPhase();
  const phase = currentReturnPhase();
  const party = partyDefaults();
  const phases = Object.entries(DND_CUSTOM.bestiaryPhases)
    .filter(([key]) => Number(key) <= maxPhase)
    .map(([key, label]) => option(key, localize(label), Number(key) === phase))
    .join("");
  const difficulties = Object.entries(DND_CUSTOM.encounterDifficulties)
    .map(([key, label]) => option(key, localize(label), key === "medium"))
    .join("");
  return `
    ${field("DND_CUSTOM.Encounter.Phase", `<select name="phase">${phases}</select>`)}
    <p style="margin:0;font-size:0.85em;">${game.i18n.format("DND_CUSTOM.Encounter.PhaseHint", { stones: brokenStoneCount() })}</p>
    ${field("DND_CUSTOM.Encounter.PartyLevel", `<input type="number" name="level" value="${party.level}" min="1" max="20">`)}
    ${field("DND_CUSTOM.Encounter.PartySize", `<input type="number" name="size" value="${party.size}" min="1" max="10">`)}
    ${field("DND_CUSTOM.Encounter.Difficulty", `<select name="difficulty">${difficulties}</select>`)}
  `;
}

/** Valeurs des champs communs. */
function readCommonFields(form) {
  const clamp = (value, min, max) => Math.min(Math.max(Number(value) || min, min), max);
  return {
    phase: Number(form.phase.value),
    level: clamp(form.level.value, 1, 20),
    size: clamp(form.size.value, 1, 10),
    difficulty: form.difficulty.value
  };
}

/** Ouvre un dialogue MJ du générateur (champs propres + champs communs) et lance `roll` à la validation. */
async function openEncounterDialog(titleKey, ownFields, roll) {
  if (!game.user.isGM) {
    ui.notifications.warn(localize("DND_CUSTOM.Encounter.GmOnly"));
    return;
  }
  // Styles inline : le dialogue est hors du conteneur .dnd-custom-ai.
  const content = `<div style="display:flex;flex-direction:column;gap:0.6rem;">${ownFields}${commonFields()}</div>`;
  await foundry.applications.api.DialogV2.prompt({
    window: { title: localize(titleKey) },
    content,
    ok: {
      label: localize("DND_CUSTOM.Encounter.Roll"),
      callback: (event, button) => roll(button.form.elements)
    }
  });
}

/** Dialogue du tirage général : lieu, puis champs communs. */
export function openRandomEncounterDialog() {
  const places = Object.entries(DND_CUSTOM.encounterPlaces)
    .map(([key, { label }], position) => option(key, localize(label), position === 0))
    .join("");
  return openEncounterDialog(
    "DND_CUSTOM.Macros.RandomEncounter",
    field("DND_CUSTOM.Encounter.Place", `<select name="place">${places}</select>`),
    (form) => rollRandomEncounter({ place: form.place.value, ...readCommonFields(form) })
  );
}

/** Dialogue du lieutenant d'Ulrich : lieutenants déjà présents à la phase permise, puis champs communs. */
export async function openUlrichLieutenantDialog() {
  const lieutenants = specialEncounterPool(await bestiaryIndex(), "ulrichLieutenants", maxAllowedPhase())
    .sort((a, b) => a.phase - b.phase || a.name.localeCompare(b.name))
    .map((creature, position) => option(foundry.utils.escapeHTML(creature.name), foundry.utils.escapeHTML(creature.name), position === 0))
    .join("");
  return openEncounterDialog(
    "DND_CUSTOM.Macros.UlrichLieutenant",
    field("DND_CUSTOM.Encounter.Lieutenant", `<select name="lieutenant">${lieutenants}</select>`),
    (form) => rollUlrichLieutenantEncounter({ lieutenant: form.lieutenant.value, ...readCommonFields(form) })
  );
}

/** Dialogue des kobolds : nation (Altenmark présélectionnée), présence assurée, puis champs communs. */
export function openKoboldDialog() {
  const places = DND_CUSTOM.specialEncounters.kobolds.places
    .map((key) => option(key, localize(DND_CUSTOM.regions[key]), key === "altenmark"))
    .join("");
  const certain = `<label style="display:flex;align-items:center;gap:0.4rem;">
      <input type="checkbox" name="certain"> ${localize("DND_CUSTOM.Encounter.KoboldsCertain")}
    </label>`;
  return openEncounterDialog(
    "DND_CUSTOM.Macros.Kobolds",
    `${field("DND_CUSTOM.Encounter.Place", `<select name="place">${places}</select>`)}${certain}`,
    (form) => rollKoboldEncounter({ place: form.place.value, certain: form.certain.checked, ...readCommonFields(form) })
  );
}
