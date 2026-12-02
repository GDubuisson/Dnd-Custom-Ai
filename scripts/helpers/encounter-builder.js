import { DND_CUSTOM } from "./config.js";

const SYSTEM_ID = "dnd-custom-ai";
const DIFFICULTIES = Object.keys(DND_CUSTOM.encounterDifficulties);
// Plafond d'une rencontre mortelle (pas de cran au-dessus dans le DMG) : seuil mortel × 1,5.
const DEADLY_CEILING_FACTOR = 1.5;
const ATTEMPTS = 300;

/** Phase du retour la plus haute permise par le nombre de pierres brisées. */
export function maxPhaseForBrokenStones(count) {
  const table = DND_CUSTOM.maxPhaseByBrokenStones;
  return table[Math.min(Math.max(count, 0), table.length - 1)];
}

/**
 * Phase du retour effective : celle choisie par le MJ, bornée par les pierres brisées
 * (sans borne quand le plafond est désactivé, hors campagne).
 */
export function effectiveReturnPhase(chosenPhase, brokenStones, uncapped = false) {
  return uncapped ? chosenPhase : Math.min(chosenPhase, maxPhaseForBrokenStones(brokenStones));
}

/**
 * Créatures où piocher : milieux du lieu, phase inférieure ou égale à la phase du retour, hors fiches
 * exclues des rencontres (`randomEncounter: false` : créatures uniques, peuples non hostiles, bêtes
 * inoffensives). La bande d'Ulrich s'ajoute dans son pays si `ulrichBand`.
 * Les créatures de la phase en cours pèsent double, pour que la montée du retour se sente.
 * @param {object[]} entries - entrées du compendium (index) : `name`, `uuid`, `flags`, `system.challengeRating`
 * @returns {{uuid: string, name: string, cr: string, xp: number, weight: number}[]}
 */
export function encounterPool(entries, { place, phase, ulrichBand = false }) {
  const habitats = [...(DND_CUSTOM.encounterPlaces[place]?.habitats ?? [])];
  if (ulrichBand && place === DND_CUSTOM.ulrichBandTerritory.place) habitats.push("ulrichBand");
  const pool = [];
  for (const entry of entries) {
    const flags = entry.flags?.[SYSTEM_ID] ?? {};
    const cr = entry.system?.challengeRating;
    const xp = DND_CUSTOM.challengeRatingXp[cr];
    if (!habitats.includes(flags.habitat) || !(flags.phase <= phase) || flags.randomEncounter === false || !xp) continue;
    pool.push({ uuid: entry.uuid, name: entry.name, cr, xp, weight: flags.phase === phase ? 2 : 1 });
  }
  return pool;
}

/** Seuil d'XP du groupe pour une difficulté (somme des seuils de chaque personnage). */
export function partyXpThreshold(levels, difficulty) {
  const column = DIFFICULTIES.indexOf(difficulty);
  const table = DND_CUSTOM.encounterXpThresholds;
  return levels.reduce((sum, level) => sum + table[Math.min(Math.max(level, 1), 20) - 1][column], 0);
}

/** Multiplicateur d'XP selon le nombre de créatures, décalé d'un cran pour moins de 3 ou au moins 6 PJ. */
export function encounterMultiplier(creatureCount, partySize) {
  let base = 1;
  for (const [from, multiplier] of DND_CUSTOM.encounterMultipliers) if (creatureCount >= from) base = multiplier;
  const steps = DND_CUSTOM.encounterMultiplierSteps;
  let index = steps.indexOf(base);
  if (partySize < 3) index += 1;
  else if (partySize >= 6) index -= 1;
  return steps[Math.min(Math.max(index, 0), steps.length - 1)];
}

/** XP brut et ajusté d'une rencontre (`groups` : `{creature, count}`). */
export function encounterXp(groups, partySize) {
  const count = groups.reduce((sum, group) => sum + group.count, 0);
  const xp = groups.reduce((sum, group) => sum + group.creature.xp * group.count, 0);
  return { xp, adjusted: Math.round(xp * encounterMultiplier(count, partySize)) };
}

/** Fourchette d'XP ajusté visée : du seuil de la difficulté au seuil suivant (exclu). */
export function encounterXpRange(levels, difficulty) {
  const min = partyXpThreshold(levels, difficulty);
  const next = DIFFICULTIES[DIFFICULTIES.indexOf(difficulty) + 1];
  const max = next ? partyXpThreshold(levels, next) : Math.round(min * DEADLY_CEILING_FACTOR);
  return { min, max };
}

function pickWeighted(creatures, random) {
  const total = creatures.reduce((sum, creature) => sum + creature.weight, 0);
  let roll = random() * total;
  for (const creature of creatures) {
    roll -= creature.weight;
    if (roll < 0) return creature;
  }
  return creatures.at(-1);
}

/** Compositions candidates d'un tirage : une espèce en nombre, ou un meneur et son escorte plus faible. */
function drawCompositions(pool, random) {
  const first = pickWeighted(pool, random);
  const weaker = pool.filter((creature) => creature.xp < first.xp);
  const max = DND_CUSTOM.encounterMaxCreatures;
  if (!weaker.length || random() < 0.5) {
    return Array.from({ length: max }, (_, index) => [{ creature: first, count: index + 1 }]);
  }
  const escort = pickWeighted(weaker, random);
  return Array.from({ length: max - 1 }, (_, index) => [
    { creature: first, count: 1 },
    { creature: escort, count: index + 1 }
  ]);
}

/**
 * Compose une rencontre dans la fourchette d'XP ajusté de la difficulté demandée.
 * Faute de composition dans la fourchette (pioche trop maigre à cette phase), renvoie la plus proche,
 * marquée `exact: false`.
 * @param {object[]} pool - résultat de `encounterPool`
 * @param {{levels: number[], difficulty: string, random?: () => number}} options
 * @returns {{groups: {creature: object, count: number}[], xp: number, adjusted: number, min: number, max: number, exact: boolean} | null}
 */
export function buildEncounter(pool, { levels, difficulty, random = Math.random }) {
  if (!pool.length || !levels.length) return null;
  const { min, max } = encounterXpRange(levels, difficulty);
  let best = null;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const valid = [];
    for (const groups of drawCompositions(pool, random)) {
      const { xp, adjusted } = encounterXp(groups, levels.length);
      if (adjusted >= min && adjusted < max) valid.push({ groups, xp, adjusted });
      const distance = adjusted < min ? min - adjusted : adjusted - max + 1;
      if (!best || distance < best.distance) best = { groups, xp, adjusted, distance };
    }
    if (valid.length) return { ...valid[Math.floor(random() * valid.length)], min, max, exact: true };
  }
  return { groups: best.groups, xp: best.xp, adjusted: best.adjusted, min, max, exact: false };
}
