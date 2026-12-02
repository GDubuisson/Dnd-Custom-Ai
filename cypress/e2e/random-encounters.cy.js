// T-ENC-001 à 004 : phase du retour (bornée par les pierres) et macro MJ « Rencontre aléatoire ».
// La spec remet les réglages (phase, pierres, plafond) à leur valeur initiale et supprime les
// messages de chat qu'elle a fait poster.

const SYSTEM_ID = "dnd-custom-ai";
const PHASE_SETTING = "returnPhase";
const SITE_SETTINGS = [
  "brokenSiteLogne",
  "brokenSiteSumpfenmark",
  "brokenSiteKis",
  "brokenSiteTirwen",
  "brokenSiteZahir",
  "brokenSiteVelencia"
];
const DISABLED_SETTING = "levelCapDisabled";
const ALL_SETTINGS = [PHASE_SETTING, ...SITE_SETTINGS, DISABLED_SETTING];
const PACK = `${SYSTEM_ID}.adversaires`;

const initialSettings = {};
let initialMessageIds;

function setSettings(values) {
  return cy.window().then((win) =>
    Promise.all(Object.entries(values).map(([key, value]) => win.game.settings.set(SYSTEM_ID, key, value)))
  );
}

// Phase 0, aucune pierre, plafond actif.
function resetSettings() {
  return setSettings({
    [PHASE_SETTING]: 0,
    [DISABLED_SETTING]: false,
    ...Object.fromEntries(SITE_SETTINGS.map((key) => [key, false]))
  });
}

function dialog() {
  return cy.get("dialog.application.dialog").filter(":visible").last();
}

before(() => {
  cy.loginAsGM();
  cy.waitForContentImport();
  cy.window().then((win) => {
    for (const key of ALL_SETTINGS) initialSettings[key] = win.game.settings.get(SYSTEM_ID, key);
    initialMessageIds = new Set(win.game.messages.map((message) => message.id));
  });
});

after(() => {
  cy.loginAsGM();
  setSettings(initialSettings);
  cy.window().then((win) => {
    const newMessageIds = win.game.messages.filter((message) => !initialMessageIds?.has(message.id)).map((m) => m.id);
    return newMessageIds.length ? win.ChatMessage.deleteDocuments(newMessageIds) : null;
  });
});

describe("Phase du retour et rencontres aléatoires", () => {
  beforeEach(() => {
    cy.loginAsGM();
    resetSettings();
  });

  it("la phase choisie reste bornée par les pierres brisées, sauf plafond désactivé (T-ENC-001)", () => {
    setSettings({ [PHASE_SETTING]: 4 });
    cy.window().its("game.dndCustomAi").invoke("currentReturnPhase").should("equal", 0);

    setSettings({ brokenSiteLogne: true, brokenSiteSumpfenmark: true });
    cy.window().its("game.dndCustomAi").invoke("currentReturnPhase").should("equal", 1);

    setSettings({ brokenSiteKis: true, brokenSiteTirwen: true });
    cy.window().its("game.dndCustomAi").invoke("currentReturnPhase").should("equal", 3);

    setSettings({ [DISABLED_SETTING]: true });
    cy.window().its("game.dndCustomAi").invoke("currentReturnPhase").should("equal", 4);
  });

  it("les marqueurs du JSON atteignent le compendium : fiches exclues du tirage (T-ENC-002)", () => {
    cy.window().then(async (win) => {
      const index = await win.game.packs.get(PACK).getIndex({ fields: [`flags.${SYSTEM_ID}`] });
      for (const name of ["Kraken", "Ceniza (incarnée)", "Troll", "Cerf"]) {
        expect(index.getName(name)?.flags?.[SYSTEM_ID]?.randomEncounter, name).to.equal(false);
      }
      expect(index.getName("Loup")?.flags?.[SYSTEM_ID]?.randomEncounter, "Loup").to.equal(undefined);
    });
  });

  it("la macro ouvre le dialogue, phases limitées aux pierres, tirage chuchoté au MJ avec liens (T-ENC-003)", () => {
    setSettings({ brokenSiteLogne: true, [PHASE_SETTING]: 1 });
    cy.window().then((win) => {
      const macro = win.game.macros.getName(win.game.i18n.localize("DND_CUSTOM.Macros.RandomEncounter"));
      expect(macro, "macro « Rencontre aléatoire »").to.exist;
      macro.execute();
    });

    // Une pierre : phases 0 et 1 seulement, la 1 présélectionnée.
    dialog().find('select[name="phase"] option').should("have.length", 2);
    dialog().find('select[name="phase"]').should("have.value", "1");
    dialog().find('select[name="place"]').select("azhar");
    dialog().find('input[name="level"]').clear().type("3");
    dialog().find('input[name="size"]').clear().type("4");
    dialog().find('select[name="difficulty"]').select("hard");
    dialog().find('button[data-action="ok"]').click();

    cy.window().then((win) => {
      const heading = win.game.i18n.format("DND_CUSTOM.Encounter.Heading", {
        place: win.game.i18n.localize("DND_CUSTOM.Regions.azhar"),
        phase: win.game.i18n.localize("DND_CUSTOM.Bestiary.Phases.1")
      });
      cy.get("#chat .chat-message", { timeout: 10000 }).last().as("card");
      cy.get("@card").should("contain.text", heading);
      cy.get("@card").find("a.content-link").should("have.length.at.least", 1);
      cy.get("@card")
        .find("a.content-link")
        .each(($link) => expect($link.attr("data-uuid")).to.include(`Compendium.${PACK}`));
      cy.wrap(null).then(() => {
        const message = win.game.messages.contents.at(-1);
        expect(message.whisper.length, "chuchoté").to.be.greaterThan(0);
        expect(message.whisper.every((id) => win.game.users.get(id).isGM), "aux seuls MJ").to.equal(true);
      });
    });
  });

  it("chaque créature tirée vient du lieu (bande d'Ulrich admise en Altenmark) et d'une phase permise (T-ENC-004)", () => {
    setSettings({ brokenSiteLogne: true, brokenSiteSumpfenmark: true, [PHASE_SETTING]: 1 });
    cy.window().then(async (win) => {
      const habitats = new Set();
      for (let roll = 0; roll < 12; roll++) {
        // NOSONAR : tirages séquentiels voulus (un message chacun)
        const encounter = await win.game.dndCustomAi.rollRandomEncounter({
          place: "altenmark",
          phase: 1,
          level: 4,
          size: 4,
          difficulty: roll % 2 ? "hard" : "medium"
        });
        expect(encounter.exact, "rencontre dans la fourchette").to.equal(true);
        for (const { creature } of encounter.groups) {
          const actor = await win.fromUuid(creature.uuid);
          const flags = actor.flags[SYSTEM_ID];
          expect(["altenmark", "common", "ulrichBand"], creature.name).to.include(flags.habitat);
          expect(flags.phase, creature.name).to.be.at.most(1);
          expect(flags.randomEncounter, creature.name).to.not.equal(false);
          habitats.add(flags.habitat);
        }
      }
      expect(habitats.size, "milieux variés sur 12 tirages").to.be.greaterThan(1);
    });
  });
});
