import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DND_CUSTOM } from "../../scripts/helpers/config.js";
import {
  maxPhaseForBrokenStones,
  effectiveReturnPhase,
  encounterPool,
  partyXpThreshold,
  encounterMultiplier,
  encounterXp,
  encounterXpRange,
  buildEncounter
} from "../../scripts/helpers/encounter-builder.js";

const NPCS = JSON.parse(readFileSync(new URL("../../world-items/npcs.json", import.meta.url), "utf-8")).map((npc) => ({
  ...npc,
  uuid: `Compendium.dnd-custom-ai.adversaires.Actor.${npc.name}`
}));

const entry = (name, phase, habitat, challengeRating, extra = {}) => ({
  name,
  uuid: `uuid-${name}`,
  system: { challengeRating },
  flags: { "dnd-custom-ai": { phase, habitat, ...extra } }
});

/** Générateur pseudo-aléatoire déterministe (LCG) pour des tirages reproductibles. */
function seeded(seed) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

describe("maxPhaseForBrokenStones / effectiveReturnPhase (les pierres bornent la phase)", () => {
  test("0 pierre : phase 0 ; 1 ou 2 : phase 1 ; puis 2, 3, 4 et 5 à six pierres", () => {
    assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(maxPhaseForBrokenStones), [0, 1, 1, 2, 3, 4, 5]);
    assert.equal(maxPhaseForBrokenStones(9), 5);
  });
  test("la phase choisie par le MJ est bornée par les pierres, sauf plafond désactivé", () => {
    assert.equal(effectiveReturnPhase(4, 2), 1);
    assert.equal(effectiveReturnPhase(1, 4), 1);
    assert.equal(effectiveReturnPhase(4, 2, true), 4);
  });
});

describe("encounterPool — pioche par lieu et phase", () => {
  const entries = [
    entry("Loup", 0, "common", "1/4"),
    entry("Passwacht", 0, "altenmark", "3"),
    entry("Gnoll", 3, "azhar", "1/2"),
    entry("Goule", 1, "common", "1"),
    entry("Troll", 4, "common", "5", { randomEncounter: false }),
    entry("Homme de main d'Ulrich", 0, "ulrichBand", "1/8"),
    entry("Rocher de Logne", 1, "siteLogne", "2")
  ];
  const names = (pool) => pool.map((creature) => creature.name).sort();

  test("une nation pioche son dossier et le dossier commun, jusqu'à la phase donnée", () => {
    assert.deepEqual(names(encounterPool(entries, { place: "altenmark", phase: 0 })), ["Loup", "Passwacht"]);
    assert.deepEqual(names(encounterPool(entries, { place: "altenmark", phase: 1 })), ["Goule", "Loup", "Passwacht"]);
  });
  test("jamais les sites de pierre ni les fiches exclues des rencontres", () => {
    const pool = names(encounterPool(entries, { place: "fleuraine", phase: 5 }));
    assert.deepEqual(pool, ["Goule", "Loup"]);
  });
  test("la bande d'Ulrich seulement en Altenmark, et seulement si demandé (Sümpfenmark brisée)", () => {
    assert.ok(!names(encounterPool(entries, { place: "altenmark", phase: 0 })).includes("Homme de main d'Ulrich"));
    assert.ok(names(encounterPool(entries, { place: "altenmark", phase: 0, ulrichBand: true })).includes("Homme de main d'Ulrich"));
    assert.ok(!names(encounterPool(entries, { place: "valdera", phase: 0, ulrichBand: true })).includes("Homme de main d'Ulrich"));
  });
  test("les créatures de la phase en cours pèsent double", () => {
    const pool = encounterPool(entries, { place: "azhar", phase: 3 });
    assert.equal(pool.find((creature) => creature.name === "Gnoll").weight, 2);
    assert.equal(pool.find((creature) => creature.name === "Loup").weight, 1);
  });
  test("XP tiré du FP (SRD)", () => {
    const passwacht = encounterPool(entries, { place: "altenmark", phase: 0 }).find((creature) => creature.name === "Passwacht");
    assert.equal(passwacht.xp, 700);
  });
});

describe("budget d'XP du DMG", () => {
  test("seuils du groupe : somme des seuils de chaque PJ", () => {
    assert.equal(partyXpThreshold([1, 1, 1, 1], "medium"), 200);
    assert.equal(partyXpThreshold([5, 5, 5, 5], "deadly"), 4400);
  });
  test("multiplicateur selon le nombre de créatures (4 PJ)", () => {
    assert.deepEqual([1, 2, 3, 6, 7, 10, 11, 15].map((count) => encounterMultiplier(count, 4)), [1, 1.5, 2, 2, 2.5, 2.5, 3, 4]);
  });
  test("moins de 3 PJ : un cran au-dessus ; 6 PJ ou plus : un cran au-dessous", () => {
    assert.equal(encounterMultiplier(1, 2), 1.5);
    assert.equal(encounterMultiplier(1, 6), 0.5);
    assert.equal(encounterMultiplier(15, 2), 5);
  });
  test("XP brut et ajusté", () => {
    const wolf = { xp: 50 };
    const chief = { xp: 450 };
    assert.deepEqual(encounterXp([{ creature: chief, count: 1 }, { creature: wolf, count: 4 }], 4), { xp: 650, adjusted: 1300 });
  });
  test("fourchette : du seuil demandé au suivant ; mortelle jusqu'à ×1,5", () => {
    assert.deepEqual(encounterXpRange([3, 3, 3, 3], "medium"), { min: 600, max: 900 });
    assert.deepEqual(encounterXpRange([3, 3, 3, 3], "deadly"), { min: 1600, max: 2400 });
  });
});

describe("buildEncounter — composition dans la fourchette", () => {
  const difficulties = Object.keys(DND_CUSTOM.encounterDifficulties);

  test("pioche vide : aucune rencontre", () => {
    assert.equal(buildEncounter([], { levels: [1], difficulty: "easy" }), null);
  });

  test("tout le bestiaire réel, chaque nation, phases 0 à 5, niveaux 1 à 12 : rencontre dans la fourchette quand c'est faisable", () => {
    const random = seeded(42);
    for (const place of Object.keys(DND_CUSTOM.encounterPlaces)) {
      for (let phase = 0; phase <= 5; phase++) {
        const pool = encounterPool(NPCS, { place, phase, ulrichBand: true });
        assert.ok(pool.length > 0, `${place} phase ${phase} : pioche vide`);
        for (const level of [1, 3, 5, 8, 12]) {
          for (const difficulty of difficulties) {
            const levels = [level, level, level, level];
            const encounter = buildEncounter(pool, { levels, difficulty, random });
            const count = encounter.groups.reduce((sum, group) => sum + group.count, 0);
            assert.ok(count >= 1 && count <= DND_CUSTOM.encounterMaxCreatures, `${place}/${phase}/${level}/${difficulty} : ${count} créatures`);
            if (encounter.exact) assert.ok(encounter.adjusted >= encounter.min && encounter.adjusted < encounter.max);
          }
        }
      }
    }
  });

  test("Altenmark, phase 0, 4 PJ de niveau 3, moyenne : toujours exacte", () => {
    const pool = encounterPool(NPCS, { place: "altenmark", phase: 0 });
    const random = seeded(7);
    for (let roll = 0; roll < 50; roll++) {
      const encounter = buildEncounter(pool, { levels: [3, 3, 3, 3], difficulty: "medium", random });
      assert.equal(encounter.exact, true);
    }
  });

  test("pioche trop maigre : la plus proche, marquée approximative", () => {
    const pool = encounterPool([entry("Rat", 0, "common", "0")], { place: "fleuraine", phase: 0 });
    const encounter = buildEncounter(pool, { levels: [15, 15, 15, 15], difficulty: "deadly", random: seeded(1) });
    assert.equal(encounter.exact, false);
    assert.deepEqual(encounter.groups.map((group) => group.count), [DND_CUSTOM.encounterMaxCreatures]);
  });

  test("leurres et fiches uniques n'apparaissent jamais", () => {
    const excluded = new Set(NPCS.filter((npc) => npc.flags["dnd-custom-ai"].randomEncounter === false).map((npc) => npc.name));
    for (const name of ["Kraken", "Ceniza (incarnée)", "Ulrich (PJ niv. 3-4)", "Capitaine pirate", "Ancien des profondeurs"]) {
      assert.ok(excluded.has(name), name);
    }
    for (const place of Object.keys(DND_CUSTOM.encounterPlaces)) {
      for (const creature of encounterPool(NPCS, { place, phase: 5, ulrichBand: true })) assert.ok(!excluded.has(creature.name), creature.name);
    }
  });
});
