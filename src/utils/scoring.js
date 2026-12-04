// =============================================================================
// scoring.js — Calcul des points, classes CSS de score et validation d'indice
// =============================================================================

export const MAX_HINT_WORDS = 4;

/**
 * Calcule les points gagnés en fonction de l'écart entre la cible et l'estimation.
 * @param {number} distance - Écart absolu (0-100)
 * @returns {number} Points obtenus (100, 75, 50, 25 ou 0)
 */
export function calculatePoints(distance) {
    if (distance <= 5) return 100;
    if (distance <= 10) return 75;
    if (distance <= 20) return 50;
    if (distance <= 30) return 25;
    return 0;
}

/**
 * Retourne la classe CSS associée à un palier de points.
 * @param {number} points - Points obtenus
 * @returns {string} Nom de classe CSS
 */
export function getScoreClass(points) {
    if (points === 100) return 'perfect';
    if (points === 75) return 'great';
    if (points === 50) return 'good';
    if (points === 25) return 'ok';
    return 'miss';
}

/**
 * Valide un indice saisi par le Répondant (1 à 4 mots).
 * @param {string} rawHint - Texte saisi
 * @returns {{ valid: boolean, hint: string, error?: string }}
 */
export function validateHint(rawHint) {
    const hint = (rawHint || '').trim();
    if (!hint) {
        return { valid: false, hint, error: 'Entre un indice !' };
    }
    const wordsCount = hint.split(/\s+/).length;
    if (wordsCount > MAX_HINT_WORDS) {
        return {
            valid: false,
            hint,
            error: `Ton indice doit comporter ${MAX_HINT_WORDS} mots maximum !`
        };
    }
    return { valid: true, hint };
}

