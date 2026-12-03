const SYSTEM_ID = "dnd-custom-ai";

/**
 * Charge un fichier JSON livré avec le système.
 * @param {string} relativePath - chemin relatif à la racine du système
 */
export async function loadSystemJson(relativePath) {
  const response = await fetch(`systems/${SYSTEM_ID}/${relativePath}`);
  return response.json();
}

/**
 * Charge le texte brut d'un fichier livré avec le système (ex. pour en calculer l'empreinte).
 * @param {string} relativePath - chemin relatif à la racine du système
 */
export async function loadSystemText(relativePath) {
  const response = await fetch(`systems/${SYSTEM_ID}/${relativePath}`);
  return response.text();
}
