// Empreinte du contenu de référence (`world-items/*.json`) : l'import automatique du chargement ne
// refait la resynchronisation complète, coûteuse, que si elle a changé. Fonctions pures, sans Foundry.

/**
 * Hachage non cryptographique sur 53 bits (cyrb53), assez fiable pour détecter un changement.
 * `crypto.subtle` n'est pas utilisable : il n'existe pas quand Foundry est servi en HTTP sur une
 * adresse de réseau local (contexte non sécurisé).
 */
function hash53(text, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 2654435761);
    h2 = Math.imul(h2 ^ code, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/**
 * Empreinte du contenu tel que le monde le recevrait : version du système (le code d'import peut
 * changer), langue (les dossiers portent des noms localisés) et texte de chaque fichier, avec son nom.
 * @param {{version: string, lang: string, files: Map<string, string>}} source - fichiers : chemin → texte
 * @returns {string}
 */
export function contentFingerprint({ version, lang, files }) {
  const parts = [`version:${version}`, `lang:${lang}`];
  for (const [path, text] of files) parts.push(`${path}:${text.length}:${hash53(text)}`);
  return hash53(parts.join("\n"));
}
