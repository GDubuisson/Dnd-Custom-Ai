const SYSTEM_ID = "dnd-custom-ai";

/** Remonte un `ownership.default` resté à « Aucun » vers le niveau demandé (Journal destiné aux joueurs). */
async function raiseDefaultOwnership(journal, ownership) {
  const wantedDefault = ownership?.default;
  const none = CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE;
  if (wantedDefault !== undefined && wantedDefault > none && journal.ownership.default === none) {
    await journal.update({ "ownership.default": wantedDefault });
  }
}

/**
 * Crée une seule fois un JournalEntry `title` (MJ seulement), une page texte par entrée de `buildPages`.
 * Remonte au besoin un `ownership.default` resté à « Aucun » vers le niveau demandé.
 */
export async function ensureGmAuthoredJournal(title, buildPages, { ownership } = {}) {
  if (!game.user.isGM) return;

  const existing = game.journal.getName(title);
  if (existing) {
    await raiseDefaultOwnership(existing, ownership);
    return;
  }

  const pages = await buildPages();
  if (!pages?.length) return;

  await JournalEntry.create({
    name: title,
    ...(ownership ? { ownership } : {}),
    pages: pages.map(({ name, content }, index) => ({
      name,
      type: "text",
      sort: (index + 1) * 100,
      text: { format: 1, content }
    }))
  });
}

/**
 * Comme `ensureGmAuthoredJournal`, mais resynchronise un Journal existant à chaque appel : les pages
 * du système (flag `systemPage`) absentes sont ajoutées, celles dont la source a changé sont réécrites.
 * Les pages créées par le MJ ne sont jamais touchées. La source est comparée via le flag `source`,
 * car Foundry peut normaliser le HTML enregistré.
 * `adoptUnflagged` : pour un Journal autrefois créé une seule fois (`ensureGmAuthoredJournal`, pages
 * sans flag), une page sans flag qui porte le nom d'une page du système est reprise et réécrite.
 * `retiredPageNames` : anciens titres de pages du système, supprimés (page renommée ou retirée).
 * Les pages du système suivent l'ordre de `buildPages` ; celles du MJ gardent leur place.
 */
export async function syncGmAuthoredJournal(
  title,
  buildPages,
  { ownership, adoptUnflagged = false, retiredPageNames = [] } = {}
) {
  if (!game.user.isGM) return;
  const pages = await buildPages();
  if (!pages?.length) return;

  const pageData = ({ name, content }, index) => ({
    name,
    type: "text",
    sort: (index + 1) * 100,
    text: { format: 1, content },
    flags: { [SYSTEM_ID]: { systemPage: true, source: content } }
  });

  const existing = game.journal.getName(title);
  if (!existing) {
    await JournalEntry.create({ name: title, ...(ownership ? { ownership } : {}), pages: pages.map(pageData) });
    return;
  }

  await raiseDefaultOwnership(existing, ownership);
  const retired = new Set(retiredPageNames);
  const retiredIds = existing.pages.filter((entry) => retired.has(entry.name)).map((entry) => entry.id);
  if (retiredIds.length) await existing.deleteEmbeddedDocuments("JournalEntryPage", retiredIds);

  const creates = [];
  const updates = [];
  pages.forEach((page, index) => {
    const sort = (index + 1) * 100;
    const current = existing.pages.find((entry) => entry.name === page.name && entry.flags?.[SYSTEM_ID]?.systemPage);
    const legacy =
      !current && adoptUnflagged
        ? existing.pages.find((entry) => entry.name === page.name && !entry.flags?.[SYSTEM_ID]?.systemPage)
        : null;
    if (legacy) {
      updates.push({
        _id: legacy.id,
        sort,
        "text.content": page.content,
        [`flags.${SYSTEM_ID}.systemPage`]: true,
        [`flags.${SYSTEM_ID}.source`]: page.content
      });
    } else if (!current) creates.push(pageData(page, index));
    else if (current.flags[SYSTEM_ID].source !== page.content || current.sort !== sort) {
      updates.push({ _id: current.id, sort, "text.content": page.content, [`flags.${SYSTEM_ID}.source`]: page.content });
    }
  });
  if (creates.length) await existing.createEmbeddedDocuments("JournalEntryPage", creates);
  if (updates.length) await existing.updateEmbeddedDocuments("JournalEntryPage", updates);
}
