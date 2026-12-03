import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contentFingerprint } from "../../scripts/helpers/content-fingerprint.js";

const base = () => ({
  version: "1.39.4",
  lang: "fr",
  files: new Map([
    ["world-items/weapons.json", '[{"name":"Dague"}]'],
    ["world-items/npcs.json", '[{"name":"Loup"}]']
  ])
});

describe("contentFingerprint — l'import du chargement ne resynchronise tout que si le contenu change", () => {
  test("même contenu, même empreinte", () => {
    assert.equal(contentFingerprint(base()), contentFingerprint(base()));
  });

  test("un seul caractère changé dans un fichier change l'empreinte", () => {
    const changed = base();
    changed.files.set("world-items/npcs.json", '[{"name":"Loup!"}]');
    assert.notEqual(contentFingerprint(changed), contentFingerprint(base()));
  });

  test("un texte déplacé d'un fichier à l'autre change l'empreinte", () => {
    const swapped = base();
    swapped.files.set("world-items/weapons.json", '[{"name":"Loup"}]');
    swapped.files.set("world-items/npcs.json", '[{"name":"Dague"}]');
    assert.notEqual(contentFingerprint(swapped), contentFingerprint(base()));
  });

  test("une nouvelle version du système change l'empreinte (le code d'import a pu changer)", () => {
    assert.notEqual(contentFingerprint({ ...base(), version: "1.39.5" }), contentFingerprint(base()));
  });

  test("une autre langue change l'empreinte (noms de dossiers localisés)", () => {
    assert.notEqual(contentFingerprint({ ...base(), lang: "en" }), contentFingerprint(base()));
  });

  test("un fichier ajouté change l'empreinte", () => {
    const added = base();
    added.files.set("world-items/gear.json", "[]");
    assert.notEqual(contentFingerprint(added), contentFingerprint(base()));
  });

  test("le vrai bestiaire (~1 Mo) : empreinte stable et courte", () => {
    const npcs = readFileSync(new URL("../../world-items/npcs.json", import.meta.url), "utf8");
    const source = { version: "1", lang: "fr", files: new Map([["world-items/npcs.json", npcs]]) };
    const fingerprint = contentFingerprint(source);
    assert.equal(fingerprint, contentFingerprint(source));
    assert.match(fingerprint, /^[0-9a-z]{1,12}$/);
  });
});
