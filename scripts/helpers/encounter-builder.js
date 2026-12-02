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
 * Créatures retenues par `accept(flags)` jusqu'à la phase donnée, au format du générateur. Les
 * créatures de la phase en cours pèsent double, pour que la montée du retour se sente.
 * @param {object[]} entries - entrées du compendium (index) : `name`, `uuid`, `flags`, `system.challengeRating`
 * @returns {{uuid: string, name: string, cr: string, xp: number, weight: number}[]}
 */
function poolOf(entries, phase, accept) {
  const pool = [];
  for (const entry of entries) {
    const flags = entry.flags?.[SYSTEM_ID] ?? {};
    const cr = entry.system?.challengeRating;
    const xp = DND_CUSTOM.challengeRatingXp[cr];
    if (!(flags.phase <= phase) || !xp || !accept(flags)) continue;
    pool.push({ uuid: entry.uuid, name: entry.name, cr, xp, phase: flags.phase, weight: flags.phase === phase ? 2 : 1 });
  }
  return pool;
}

/** Vrai si la fiche peut sortir d'un tirage (ni exclue, ni réservée à une rencontre particulière). */
const drawable = (flags) => flags.randomEncounter !== false && !flags.specialEncounter;

/**
 * Pioche du tirage général : milieux du lieu, phase inférieure ou égale à la phase du retour, hors fiches
 * exclues (`randomEncounter: false` : créatures uniques, peuples non hostiles, bêtes inoffensives) et
 * fiches des rencontres particulières (`specialEncounter`). La bande d'Ulrich s'ajoute dans son pays
 * si `ulrichBand`.
 */
export function encounterPool(entries, { place, phase, ulrichBand = false }) {
  const habitats = [...(DND_CUSTOM.encounterPlaces[place]?.habitats ?? [])];
  if (ulrichBand && place === DND_CUSTOM.ulrichBandTerritory.place) habitats.push("ulrichBand");
  return poolOf(entries, phase, (flags) => habitats.includes(flags.habitat) && drawable(flags));
}

/** Fiches d'une rencontre particulière (ex. `kobolds`, `ulrichLieutenants`) présentes à cette phase. */
export function specialEncounterPool(entries, group, phase) {
  return poolOf(entries, phase, (flags) => flags.specialEncounter === group);
}

/** Escorte d'un lieutenant d'Ulrich : la bande à cette phase, sans Ulrich ni les autres lieutenants. */
export function lieutenantEscortPool(entries, phase) {
  const { escortHabitat } = DND_CUSTOM.specialEncounters.ulrichLieutenants;
  return poolOf(entries, phase, (flags) => flags.habitat === escortHabitat && drawable(flags));
}

/** Présence des kobolds dans une mine ou une grotte : chance en % selon la nation, réussie si d100 ≤ chance. */
export function koboldPresence(place, d100) {
  const { presenceChance } = DND_CUSTOM.specialEncounters.kobolds;
  const chance = presenceChance[place] ?? presenceChance.default;
  return { chance, roll: d100, present: d100 <= chance };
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

const range = (from, to) => Array.from({ length: Math.max(to - from + 1, 0) }, (_, index) => from + index);

/** Un meneur seul, ou suivi d'une escorte plus faible tirée dans la pioche (au plus `max` créatures en tout). */
function leaderCompositions(leader, pool, random, max) {
  const solo = [{ creature: leader, count: 1 }];
  const weaker = pool.filter((creature) => creature.xp < leader.xp);
  if (!weaker.length) return [solo];
  const escort = pickWeighted(weaker, random);
  return [solo, ...range(1, max - 1).map((count) => [...solo, { creature: escort, count }])];
}

/**
 * Compositions candidates d'un tirage : meneur imposé (et son escorte), sinon une espèce en nombre
 * (de `min` à `max`), ou un meneur tiré et son escorte plus faible.
 */
function drawCompositions(pool, random, { leader, min, max }) {
  if (leader) return leaderCompositions(leader, pool, random, max);
  const first = pickWeighted(pool, random);
  const hasWeaker = pool.some((creature) => creature.xp < first.xp);
  if (!hasWeaker || random() < 0.5) return range(min, max).map((count) => [{ creature: first, count }]);
  return leaderCompositions(first, pool, random, max).slice(1);
}

/**
 * Compose une rencontre dans la fourchette d'XP ajusté de la difficulté demandée.
 * Faute de composition dans la fourchette (pioche trop maigre à cette phase), renvoie la plus proche,
 * marquée `exact: false`.
 * @param {object[]} pool - créatures où piocher (l'escorte quand `leader` est donné)
 * @param {object} options
 * @param {number[]} options.levels - niveau de chaque PJ
 * @param {string} options.difficulty - clé de difficulté (easy, medium, hard, deadly)
 * @param {object} [options.leader] - meneur imposé (boss), toujours présent, seul de son espèce
 * @param {number} [options.minCreatures] - effectif minimal d'une espèce tirée en nombre
 * @param {number} [options.maxCreatures] - effectif maximal de la rencontre
 * @param {() => number} [options.random]
 * @returns {{groups: {creature: object, count: number}[], xp: number, adjusted: number, min: number, max: number, exact: boolean} | null}
 */
export function buildEncounter(pool, options) {
  const { levels, difficulty, leader = null, random = Math.random } = options;
  const { minCreatures = 1, maxCreatures = DND_CUSTOM.encounterMaxCreatures } = options;
  if ((!pool.length && !leader) || !levels.length) return null;
  const { min, max } = encounterXpRange(levels, difficulty);
  const limits = { leader, min: minCreatures, max: maxCreatures };
  let best = null;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    const valid = [];
    for (const groups of drawCompositions(pool, random, limits)) {
      const { xp, adjusted } = encounterXp(groups, levels.length);
      if (adjusted >= min && adjusted < max) valid.push({ groups, xp, adjusted });
      const distance = adjusted < min ? min - adjusted : adjusted - max + 1;
      if (!best || distance < best.distance) best = { groups, xp, adjusted, distance };
    }
    if (valid.length) return { ...valid[Math.floor(random() * valid.length)], min, max, exact: true };
  }
  return { groups: best.groups, xp: best.xp, adjusted: best.adjusted, min, max, exact: false };
}
