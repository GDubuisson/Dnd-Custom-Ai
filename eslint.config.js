// Analyse statique du code (développement uniquement, jamais livrée : cf. release.yml).
// Attrape avant le commit ce que `node --check` ne voit pas : import oublié, constante restée dans
// un autre fichier, nom mal orthographié, variable inutilisée. ESLint ne connaît pas les types :
// il ne vérifie que les noms de premier niveau, jamais une méthode de l'API Foundry.
import js from "@eslint/js";
import globals from "globals";

/**
 * Globaux Foundry VTT réellement utilisés par le système. Liste explicite et courte : un nom absent
 * (faute de frappe comprise) reste signalé. Ajouter ici un nouveau global quand le code s'en sert.
 */
const FOUNDRY_GLOBALS = Object.fromEntries(
  [
    "game", "foundry", "ui", "Hooks", "CONFIG", "CONST", "canvas", "Handlebars", "fromUuid",
    "Actor", "Item", "ChatMessage", "Roll", "Macro", "Folder", "JournalEntry", "Combat", "RollTable"
  ].map((name) => [name, "readonly"])
);

/**
 * Globaux du navigateur au nom trop courant : utilisés par erreur à la place d'une variable locale
 * non déclarée, ils masqueraient l'erreur. Ils sont donc retirés de la liste des globaux admis.
 */
const CONFUSING_BROWSER_GLOBALS = [
  "blur", "close", "closed", "event", "find", "focus", "length", "name", "open", "opener",
  "origin", "parent", "print", "scroll", "self", "status", "stop", "top"
];
const browserGlobals = Object.fromEntries(
  Object.entries(globals.browser).filter(([name]) => !CONFUSING_BROWSER_GLOBALS.includes(name))
);

export default [
  {
    ignores: [
      "node_modules/", "data/", ".quench-module/", "maquettes/", "dist/",
      "cypress/videos/", "cypress/screenshots/"
    ]
  },
  js.configs.recommended,
  {
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    linterOptions: { reportUnusedDisableDirectives: "error" },
    // `const { clé: _ignorée, ...reste } = objet` : la déstructuration sert à exclure une clé.
    rules: { "no-unused-vars": ["error", { ignoreRestSiblings: true }] }
  },
  // Code du système et module Quench : chargés par Foundry dans le navigateur.
  {
    files: ["scripts/**/*.js", "tests/quench/**/*.js"],
    languageOptions: { globals: { ...browserGlobals, ...FOUNDRY_GLOBALS } }
  },
  // Specs Cypress : globaux de Cypress et de Mocha ; Foundry s'atteint par `win.game`, jamais en global.
  {
    files: ["cypress/**/*.js"],
    languageOptions: {
      globals: { ...browserGlobals, ...globals.mocha, cy: "readonly", Cypress: "readonly", expect: "readonly" }
    }
  },
  // Tests Node (unit, data, dom, visual) et fichiers de configuration.
  {
    files: ["tests/**/*.js", "*.config.js"],
    ignores: ["tests/quench/**"],
    languageOptions: { globals: { ...globals.node } }
  }
];
