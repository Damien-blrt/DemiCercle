// =============================================================================
// colors.js — Nuancier ordonné de 480 teintes, plateau et tirage de cartes
//
// Le plateau est une grille 24×20 (480 cases) parfaitement ordonnée :
//   • colonnes = teinte (hue) de 0° à 345° par pas de 15°
//   • lignes   = luminosité/saturation (du plus vif au plus doux)
// =============================================================================

export const BOARD_COLS = 24;
export const BOARD_ROWS = 20;
export const BOARD_SIZE = BOARD_COLS * BOARD_ROWS; // 480

/**
 * Convertit une couleur HSL en hexadécimal.
 * @param {number} h - Teinte 0-360
 * @param {number} s - Saturation 0-100
 * @param {number} l - Luminosité 0-100
 * @returns {string}
 */
function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, '0');
    return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

/**
 * Génère le nuancier ordonné de 480 teintes distinctes.
 * @returns {string[]}
 */
function buildPalette() {
    const palette = [];
    const seen = new Set();
    const HUE_STEPS = BOARD_COLS; // 24 colonnes
    for (let row = 0; row < BOARD_ROWS; row++) {
        const t = row / (BOARD_ROWS - 1); // 0..1
        const lightness = 10 + t * 52;     // 10% (très sombre) → 62% (moyen)
        const saturation = 82 - t * 28;    // 82% → 54%
        for (let col = 0; col < HUE_STEPS; col++) {
            const hue = col * (360 / HUE_STEPS);
            let hex = hslToHex(hue, saturation, lightness);
            // Garantit l'unicité par un très léger ajustement de luminosité.
            let attempt = 0;
            while (seen.has(hex) && attempt < 80) {
                attempt++;
                const dir = attempt % 2 === 0 ? 1 : -1;
                const delta = dir * Math.ceil(attempt / 2) * 0.4;
                const L = Math.max(0, Math.min(100, lightness + delta));
                hex = hslToHex(hue, saturation, L);
            }
            seen.add(hex);
            palette.push(hex);
        }
    }
    return palette;
}

// 480 teintes ordonnées (teinte en colonnes, luminosité en lignes).
export const PALETTE = buildPalette();

/**
 * Convertit une couleur hex en triplet RGB.
 * @param {string} hex
 * @returns {{r:number,g:number,b:number}}
 */
export function hexToRgb(hex) {
    const h = hex.replace('#', '');
    return {
        r: parseInt(h.substring(0, 2), 16),
        g: parseInt(h.substring(2, 4), 16),
        b: parseInt(h.substring(4, 6), 16)
    };
}

/**
 * Distance euclidienne entre deux couleurs de la palette.
 * @param {number} a - Index couleur A
 * @param {number} b - Index couleur B
 * @returns {number}
 */
function colorDistance(a, b) {
    const ca = hexToRgb(PALETTE[a]);
    const cb = hexToRgb(PALETTE[b]);
    return Math.sqrt(
        (ca.r - cb.r) ** 2 + (ca.g - cb.g) ** 2 + (ca.b - cb.b) ** 2
    );
}

/**
 * Convertit un index de case en coordonnées { row, col }.
 * @param {number} index
 * @returns {{row:number, col:number}}
 */
export function indexToCoord(index) {
    return {
        row: Math.floor(index / BOARD_COLS),
        col: index % BOARD_COLS
    };
}

/**
 * Convertit des coordonnées en index de case.
 * @param {number} row
 * @param {number} col
 * @returns {number}
 */
export function coordToIndex(row, col) {
    return row * BOARD_COLS + col;
}

/**
 * Tire une carte de 4 teintes proches (comme Hues and Cues) pour corser le défi.
 * On choisit une teinte d'ancrage au hasard, puis 3 voisines proches mais
 * suffisamment distinctes pour rester identifiables.
 * @returns {number[]} 4 index de cases distincts
 */
export function drawCard() {
    const anchor = Math.floor(Math.random() * PALETTE.length);
    const chosen = [anchor];
    let sep = 30; // écart RGB minimal entre deux teintes de la carte
    while (chosen.length < 4 && sep >= 0) {
        const candidates = PALETTE
            .map((_, i) => i)
            .filter((i) => !chosen.includes(i))
            .filter((i) => chosen.every((c) => colorDistance(i, c) >= sep))
            .sort((a, b) => colorDistance(anchor, a) - colorDistance(anchor, b));
        if (candidates.length) {
            chosen.push(candidates[0]);
        } else {
            sep -= 6; // on relâche l'écart si pas assez de teintes
        }
    }
    while (chosen.length < 4) {
        const rest = PALETTE
            .map((_, i) => i)
            .filter((i) => !chosen.includes(i))
            .sort((a, b) => colorDistance(anchor, a) - colorDistance(anchor, b));
        chosen.push(rest[0]);
    }
    return chosen;
}

/**
 * Retourne la couleur hexadécimale d'une case du plateau.
 * @param {number} index
 * @returns {string}
 */
export function getColorHex(index) {
    return PALETTE[index] || '#000000';
}