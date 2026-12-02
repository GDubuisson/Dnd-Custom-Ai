// Visibilité des Journaux générés : Guide du Joueur et Comparatif des Origines en Observateur,
// Guide du MJ en Aucun. Les Journaux joueur sont repassés en « Aucun » puis rattrapés au rechargement.

const PLAYER_JOURNAL_KEYS = ["DND_CUSTOM.Journal.PlayerGuideTitle", "DND_CUSTOM.Journal.OriginsComparisonTitle"];
const GM_JOURNAL_KEY = "DND_CUSTOM.Journal.GmGuideTitle";
const NONE = 0;
const OBSERVER = 2;

function journalByKey(win, key) {
  return win.game.journal.getName(win.game.i18n.localize(key));
}

describe("Visibilité des Journaux générés par le système", () => {
  it("le rattrapage rend le Guide du Joueur et le Comparatif des Origines visibles des joueurs, jamais le Guide du MJ (T-JOURNAL-001)", () => {
    cy.loginAsGM();

    // Journaux joueur remis en « Aucun ».
    cy.window().then((win) =>
      Promise.all(
        PLAYER_JOURNAL_KEYS.map((key) => {
          const journal = journalByKey(win, key);
          expect(journal, `Journal « ${key} » présent`).to.exist;
          return journal.update(win.JSON.parse(JSON.stringify({ "ownership.default": NONE })));
        })
      )
    );
    cy.window().should((win) => {
      for (const key of PLAYER_JOURNAL_KEYS) {
        expect(journalByKey(win, key).ownership.default, `« ${key} » remis à Aucun avant rechargement`).to.equal(NONE);
      }
    });

    // Rechargement : le hook `ready` rattrape la visibilité (asynchrone, `should()` réessaie).
    cy.loginAsGM();
    cy.window({ timeout: 25000 }).should((win) => {
      const player = win.game.users.find((user) => !user.isGM);
      expect(player, "prérequis : au moins un utilisateur joueur dans le monde de test").to.exist;

      for (const key of PLAYER_JOURNAL_KEYS) {
        const journal = journalByKey(win, key);
        expect(journal.ownership.default, `« ${key} » remonté à Observateur`).to.equal(OBSERVER);
        expect(journal.testUserPermission(player, "OBSERVER"), `« ${key} » visible du joueur`).to.be.true;
      }

      const gmGuide = journalByKey(win, GM_JOURNAL_KEY);
      expect(gmGuide, "Guide du MJ présent").to.exist;
      expect(gmGuide.ownership.default, "Guide du MJ resté Aucun").to.equal(NONE);
      expect(gmGuide.testUserPermission(player, "OBSERVER"), "Guide du MJ invisible du joueur").to.be.false;
    });
  });

  // On supprime les Chroniques pour vérifier qu'elles sont recréées au rechargement, avec le
  // contenu courant (dont la page « Secrets (MJ) »).
  it("les Chroniques des objets sont réservées au MJ, une page par région, secrets à part (T-JOURNAL-003)", () => {
    cy.loginAsGM();
    cy.window().then((win) => journalByKey(win, "DND_CUSTOM.Journal.ItemLoreTitle")?.delete());
    cy.loginAsGM();

    cy.window({ timeout: 25000 }).should((win) => {
      const player = win.game.users.find((user) => !user.isGM);
      const chronicles = journalByKey(win, "DND_CUSTOM.Journal.ItemLoreTitle");
      expect(chronicles, "Chroniques des objets régénérées").to.exist;
      expect(chronicles.ownership.default, "réservées au MJ").to.equal(NONE);
      expect(chronicles.testUserPermission(player, "OBSERVER"), "invisibles du joueur").to.be.false;

      const pageName = (key) => win.game.i18n.localize(`DND_CUSTOM.Regions.${key}`);
      const regions = ["fleuraine", "altenmark", "lucentia", "ravenmoor", "valdera", "azhar", "saintSiege", "secrets"];
      expect(chronicles.pages.map((page) => page.name)).to.have.members(regions.map(pageName));

      const fleuraine = chronicles.pages.getName(pageName("fleuraine")).text.content;
      expect(fleuraine).to.include("La Lame des Bannières");
      expect(fleuraine, "objet régional ajouté le 2026-11-16").to.include("Lance de l'Aube Blanche");
      const altenmark = chronicles.pages.getName(pageName("altenmark")).text.content;
      expect(altenmark, "aucun secret sur la page d'une nation").to.not.include("Hartmut le Sourd</h3>");
      const secrets = chronicles.pages.getName(pageName("secrets")).text.content;
      for (const name of ["Les papiers d'Hartmut le Sourd", "Les carnets de relevé d'Éloi de Montclair", "Les rapports de l'expédition de Tirwen", "Le dossier de Layla bint Amir", "L'œuf de Varhun"]) {
        expect(secrets, `page Secrets : ${name}`).to.include(name);
      }
    });

    // Les 5 objets liés aux secrets : rangés dans leur dossier, invisibles du joueur.
    cy.window({ timeout: 25000 }).should((win) => {
      const player = win.game.users.find((user) => !user.isGM);
      const secretFolder = win.game.folders.find(
        (folder) => folder.type === "Item" && folder.name === win.game.i18n.localize("DND_CUSTOM.Regions.secrets")
      );
      expect(secretFolder, "dossier « Secrets (MJ) » créé").to.exist;
      const items = win.game.items.filter((item) => item.folder?.id === secretFolder.id);
      expect(items, "5 objets dans le dossier des secrets").to.have.length(5);
      for (const item of items) {
        expect(item.testUserPermission(player, "OBSERVER"), `${item.name} invisible du joueur`).to.be.false;
      }
    });
  });

  // Journal resynchronisé à chaque chargement : une page du système modifiée est restaurée,
  // une page ajoutée par le MJ n'est jamais touchée.
  it("le journal « Sites de pierre » est réservé au MJ et se resynchronise sans toucher aux pages du MJ (T-JOURNAL-004)", () => {
    const KIS = "Désert gelé de Kis";
    const NOTES = "Notes du MJ (test)";
    cy.loginAsGM();
    cy.window({ timeout: 25000 }).should((win) => {
      expect(journalByKey(win, "DND_CUSTOM.Journal.StoneSitesTitle"), "journal créé au chargement").to.exist;
    });
    cy.window().then(async (win) => {
      const journal = journalByKey(win, "DND_CUSTOM.Journal.StoneSitesTitle");
      const kis = journal.pages.getName(KIS);
      await kis.update(win.JSON.parse(JSON.stringify({ "text.content": "<p>abîmé</p>", "flags.dnd-custom-ai.source": "ancienne" })));
      await journal.createEmbeddedDocuments(
        "JournalEntryPage",
        win.JSON.parse(JSON.stringify([{ name: NOTES, type: "text", text: { format: 1, content: "<p>mes notes</p>" } }]))
      );
    });

    cy.loginAsGM();
    cy.window({ timeout: 25000 }).should((win) => {
      const player = win.game.users.find((user) => !user.isGM);
      const journal = journalByKey(win, "DND_CUSTOM.Journal.StoneSitesTitle");
      expect(journal.ownership.default, "réservé au MJ").to.equal(NONE);
      expect(journal.testUserPermission(player, "OBSERVER"), "invisible du joueur").to.be.false;
      const kis = journal.pages.getName(KIS).text.content;
      expect(kis, "page du système restaurée").to.include("Rattraper la mauvaise fin");
      expect(kis).to.not.include("abîmé");
      expect(journal.pages.getName(NOTES)?.text.content, "page du MJ conservée").to.include("mes notes");
    });

    cy.window().then((win) => journalByKey(win, "DND_CUSTOM.Journal.StoneSitesTitle").pages.getName(NOTES)?.delete());
  });

  // Monde d'avant la resynchronisation : pages créées une seule fois, sans flag, au contenu périmé.
  // Au rechargement, elles sont reprises par leur nom (sans doublon) et réécrites ; la page du MJ reste.
  it("les Chroniques des objets et le Guide du MJ reprennent les pages d'un ancien monde (T-JOURNAL-005)", () => {
    const KEYS = ["DND_CUSTOM.Journal.ItemLoreTitle", "DND_CUSTOM.Journal.GmGuideTitle"];
    const OLD = "<p>ancienne version</p>";
    const NOTES = "Notes du MJ (test)";
    const systemPageNames = {};
    cy.loginAsGM();
    // Attendre la fin du hook ready (tous les Journaux resynchronisés, puis l'import du contenu).
    cy.window({ timeout: 25000 }).should((win) => {
      expect(win.game.dndCustomAi?.contentImported, "chargement terminé").to.be.true;
      for (const key of KEYS) {
        const pages = journalByKey(win, key)?.pages.filter((page) => page.flags?.["dnd-custom-ai"]?.systemPage);
        expect(pages, `« ${key} » : pages du système marquées`).to.not.be.empty;
      }
    });
    cy.window().then(async (win) => {
      for (const key of KEYS) {
        const journal = journalByKey(win, key);
        systemPageNames[key] = journal.pages.filter((page) => page.flags?.["dnd-custom-ai"]?.systemPage).map((page) => page.name);
        expect(systemPageNames[key], `« ${key} » : pages du système`).to.not.be.empty;
        const name = journal.name;
        await journal.delete();
        const pages = [...systemPageNames[key], NOTES].map((pageName, index) => ({
          name: pageName,
          type: "text",
          sort: (index + 1) * 100,
          text: { format: 1, content: pageName === NOTES ? "<p>mes notes</p>" : OLD }
        }));
        await win.JournalEntry.create(win.JSON.parse(JSON.stringify({ name, ownership: { default: NONE }, pages })));
      }
    });

    cy.loginAsGM();
    cy.window({ timeout: 25000 }).should((win) => {
      for (const key of KEYS) {
        const journal = journalByKey(win, key);
        expect(journal.pages.map((page) => page.name), `« ${key} » : pages reprises, sans doublon`).to.have.members([
          ...systemPageNames[key],
          NOTES
        ]);
        for (const name of systemPageNames[key]) {
          const page = journal.pages.getName(name);
          expect(page.flags?.["dnd-custom-ai"]?.systemPage, `${name} reprise`).to.be.true;
          expect(page.text.content, `${name} réécrite`).to.not.include("ancienne version");
        }
        expect(journal.pages.getName(NOTES).text.content, "page du MJ conservée").to.include("mes notes");
      }
      const secrets = journalByKey(win, KEYS[0]).pages.getName(win.game.i18n.localize("DND_CUSTOM.Regions.secrets")).text.content;
      expect(secrets, "mauvaise fin de l'œuf de Varhun").to.include("Mauvaise fin");
    });

    cy.window().then(async (win) => {
      for (const key of KEYS) await journalByKey(win, key).pages.getName(NOTES)?.delete();
    });
  });

  // Guide du Joueur d'un ancien monde : créé une seule fois, pages sans flag, dont une page retirée.
  // Au rechargement : pages reprises et réordonnées, page retirée supprimée, page du MJ conservée,
  // visibilité Observateur rattrapée. Le Guide du MJ pointe vers les autres Journaux.
  it("le Guide du Joueur se resynchronise et le Guide du MJ lie les Journaux (T-JOURNAL-006)", () => {
    const KEY = "DND_CUSTOM.Journal.PlayerGuideTitle";
    const RETIRED = "Sorts (système simplifié)";
    const NOTES = "Notes du MJ (test)";
    let systemPageNames = [];
    cy.loginAsGM();
    cy.window({ timeout: 25000 }).should((win) => {
      expect(win.game.dndCustomAi?.contentImported, "chargement terminé").to.be.true;
      const pages = journalByKey(win, KEY)?.pages.filter((page) => page.flags?.["dnd-custom-ai"]?.systemPage);
      expect(pages, "pages du système marquées").to.not.be.empty;
    });
    cy.window().then(async (win) => {
      const journal = journalByKey(win, KEY);
      systemPageNames = journal.pages.contents
        .filter((page) => page.flags?.["dnd-custom-ai"]?.systemPage)
        .sort((a, b) => a.sort - b.sort)
        .map((page) => page.name);
      const name = journal.name;
      await journal.delete();
      // Ordre inversé, contenu périmé, une page retirée et une page du MJ.
      const pages = [...systemPageNames].reverse().concat(RETIRED, NOTES).map((pageName, index) => ({
        name: pageName,
        type: "text",
        sort: (index + 1) * 100,
        text: { format: 1, content: pageName === NOTES ? "<p>mes notes</p>" : "<p>ancienne version</p>" }
      }));
      await win.JournalEntry.create(win.JSON.parse(JSON.stringify({ name, ownership: { default: NONE }, pages })));
    });

    cy.loginAsGM();
    cy.window({ timeout: 25000 }).should((win) => {
      const journal = journalByKey(win, KEY);
      expect(journal.ownership.default, "remonté à Observateur").to.equal(OBSERVER);
      expect(journal.pages.getName(RETIRED), "page retirée supprimée").to.not.exist;
      const ordered = journal.pages.contents
        .filter((page) => page.flags?.["dnd-custom-ai"]?.systemPage)
        .sort((a, b) => a.sort - b.sort);
      expect(ordered.map((page) => page.name), "pages reprises dans l'ordre du système").to.deep.equal(systemPageNames);
      for (const page of ordered) expect(page.text.content, `${page.name} réécrite`).to.not.include("ancienne version");
      expect(journal.pages.getName(NOTES).text.content, "page du MJ conservée").to.include("mes notes");

      const links = journalByKey(win, GM_JOURNAL_KEY).pages.getName(win.game.i18n.localize("DND_CUSTOM.Journal.GmGuidePageLinks"));
      const source = links.flags["dnd-custom-ai"].source;
      for (const key of [KEY, "DND_CUSTOM.Journal.StoneSitesTitle", "DND_CUSTOM.Journal.ItemLoreTitle"]) {
        expect(source, `lien vers « ${key} »`).to.include(`@UUID[${journalByKey(win, key).uuid}]`);
      }
    });

    cy.window().then(async (win) => {
      await journalByKey(win, KEY).pages.getName(NOTES)?.delete();
    });
  });
});
