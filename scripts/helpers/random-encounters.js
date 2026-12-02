import { DND_CUSTOM } from "./config.js";
import { brokenStoneCount, isLevelCapDisabled, isStoneBroken } from "./level-cap.js";
import { buildEncounter, effectiveReturnPhase, encounterPool } from "./encounter-builder.js";

const SYSTEM_ID = "dnd-custom-ai";
const PHASE_SETTING = "returnPhase";
const BESTIARY_PACK = `${SYSTEM_ID}.adversaires`;
const DEFAULT_PARTY = { level: 1, size: 4 };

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

/** Crée la macro MJ « Rencontre aléatoire ». */
export async function ensureRandomEncounterMacro() {
  if (!game.user.isGM) return;

  const name = game.i18n.localize("DND_CUSTOM.Macros.RandomEncounter");
  if (game.macros.getName(name)) return;

  await Macro.create({
    name,
    type: "script",
    scope: "global",
    img: "icons/svg/d20-grey.svg",
    command: "await game.dndCustomAi.openRandomEncounterDialog();"
  });
}

/** Niveau moyen (arrondi) et nombre des personnages des joueurs, pour préremplir le dialogue. */
function partyDefaults() {
  const characters = game.actors.filter((actor) => actor.type === "character" && actor.hasPlayerOwner);
  if (!characters.length) return DEFAULT_PARTY;
  const total = characters.reduce((sum, actor) => sum + (actor.system.attributes?.level ?? 1), 0);
  return { level: Math.round(total / characters.length), size: characters.length };
}

const option = (value, label, selected) =>
  `<option value="${value}"${selected ? " selected" : ""}>${game.i18n.localize(label)}</option>`;

/**
 * Tire une rencontre et la chuchote au MJ.
 * @returns {Promise<object|null>} la rencontre tirée (cf. `buildEncounter`), `null` si la pioche est vide
 */
export async function rollRandomEncounter({ place, phase, level, size, difficulty }) {
  const pack = game.packs.get(BESTIARY_PACK);
  const index = await pack.getIndex({ fields: [`flags.${SYSTEM_ID}`, "system.challengeRating"] });
  const pool = encounterPool(index, {
    place,
    phase,
    ulrichBand: isStoneBroken(DND_CUSTOM.ulrichBandTerritory.site)
  });
  const levels = Array.from({ length: size }, () => level);
  const encounter = buildEncounter(pool, { levels, difficulty });
  if (!encounter) {
    ui.notifications.warn(game.i18n.localize("DND_CUSTOM.Encounter.Empty"));
    return null;
  }

  const number = (value) => value.toLocaleString("fr-FR");
  const creatures = encounter.groups
    .map(({ creature, count }) => {
      const cr = game.i18n.format("DND_CUSTOM.Encounter.Cr", { cr: creature.cr });
      return `<li>${count} × @UUID[${creature.uuid}]{${creature.name}} (${cr})</li>`;
    })
    .join("");
  const heading = game.i18n.format("DND_CUSTOM.Encounter.Heading", {
    place: game.i18n.localize(DND_CUSTOM.encounterPlaces[place].label),
    phase: game.i18n.localize(DND_CUSTOM.bestiaryPhases[phase])
  });
  const party = game.i18n.format("DND_CUSTOM.Encounter.Party", {
    size,
    level,
    difficulty: game.i18n.localize(DND_CUSTOM.encounterDifficulties[difficulty]).toLowerCase()
  });
  const xp = game.i18n.format("DND_CUSTOM.Encounter.Xp", {
    xp: number(encounter.xp),
    adjusted: number(encounter.adjusted),
    min: number(encounter.min),
    max: number(encounter.max)
  });
  const approximate = encounter.exact ? "" : `<p><em>${game.i18n.localize("DND_CUSTOM.Encounter.Approximate")}</em></p>`;

  await ChatMessage.create({
    content: `<h3>${heading}</h3><p>${party}</p><ul>${creatures}</ul><p>${xp}</p>${approximate}`,
    whisper: game.users.filter((user) => user.isGM).map((user) => user.id)
  });
  return encounter;
}

/** Ouvre le dialogue MJ du générateur : lieu, phase (bornée par les pierres), groupe de PJ, difficulté. */
export async function openRandomEncounterDialog() {
  if (!game.user.isGM) {
    ui.notifications.warn(game.i18n.localize("DND_CUSTOM.Encounter.GmOnly"));
    return;
  }

  const maxPhase = maxAllowedPhase();
  const phase = currentReturnPhase();
  const party = partyDefaults();
  const places = Object.entries(DND_CUSTOM.encounterPlaces)
    .map(([key, { label }], position) => option(key, label, position === 0))
    .join("");
  const phases = Object.entries(DND_CUSTOM.bestiaryPhases)
    .filter(([key]) => Number(key) <= maxPhase)
    .map(([key, label]) => option(key, label, Number(key) === phase))
    .join("");
  const difficulties = Object.entries(DND_CUSTOM.encounterDifficulties)
    .map(([key, label]) => option(key, label, key === "medium"))
    .join("");
  const field = (label, control) =>
    `<label style="display:flex;flex-direction:column;gap:0.2rem;">${game.i18n.localize(label)}${control}</label>`;

  // Styles inline : le dialogue est hors du conteneur .dnd-custom-ai.
  const content = `
    <div style="display:flex;flex-direction:column;gap:0.6rem;">
      ${field("DND_CUSTOM.Encounter.Place", `<select name="place">${places}</select>`)}
      ${field("DND_CUSTOM.Encounter.Phase", `<select name="phase">${phases}</select>`)}
      <p style="margin:0;font-size:0.85em;">${game.i18n.format("DND_CUSTOM.Encounter.PhaseHint", { stones: brokenStoneCount() })}</p>
      ${field("DND_CUSTOM.Encounter.PartyLevel", `<input type="number" name="level" value="${party.level}" min="1" max="20">`)}
      ${field("DND_CUSTOM.Encounter.PartySize", `<input type="number" name="size" value="${party.size}" min="1" max="10">`)}
      ${field("DND_CUSTOM.Encounter.Difficulty", `<select name="difficulty">${difficulties}</select>`)}
    </div>
  `;

  await foundry.applications.api.DialogV2.prompt({
    window: { title: game.i18n.localize("DND_CUSTOM.Macros.RandomEncounter") },
    content,
    ok: {
      label: game.i18n.localize("DND_CUSTOM.Encounter.Roll"),
      callback: async (event, button) => {
        const form = button.form.elements;
        const clamp = (value, min, max) => Math.min(Math.max(Number(value) || min, min), max);
        await rollRandomEncounter({
          place: form.place.value,
          phase: Number(form.phase.value),
          level: clamp(form.level.value, 1, 20),
          size: clamp(form.size.value, 1, 10),
          difficulty: form.difficulty.value
        });
      }
    }
  });
}
