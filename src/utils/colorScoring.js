// =============================================================================
// colorScoring.js — Calcul des points "Devine la couleur" (cadres de proximité)
// =============================================================================

import { BOARD_COLS, BOARD_ROWS, indexToCoord } from '../data/colors.js';

// Cadres évalués du plus petit au plus grand : { radius, points, label }
// radius = distance de Chebyshev (cases) autour de la cible.
export const FRAMES = [
    { radius: 1, points: 3, label: '3×3' },
    { radius: 2, points: 2, label: '5×5' },
    { radius: 3, points: 1, label: '7×7' }
];

/**
 * Distance de Chebyshev (roi) entre deux cases du plateau.
 * @param {number} targetIndex
 * @param {number} pawnIndex
 * @returns {number}
 */
export function chebyshevDistance(targetIndex, pawnIndex) {
    const t = indexToCoord(targetIndex);
    const p = indexToCoord(pawnIndex);
    return Math.max(Math.abs(t.row - p.row), Math.abs(t.col - p.col));
}

/**
 * Points gagnés par un pion selon sa proximité avec la cible.
 * 3×3 → 3 pts, 5×5 → 2 pts, 7×7 → 1 pt, sinon 0.
 * @param {number} distance - Distance de Chebyshev
 * @returns {number}
 */
export function pawnPoints(distance) {
    if (distance <= 1) return 3;
    if (distance === 2) return 2;
    if (distance === 3) return 1;
    return 0;
}

/**
 * Calcule les scores d'une manche pour le Devin et le Meneur.
 * - Devin  : somme des points de ses deux pions.
 * - Meneur : points du meilleur pion (récompense un bon indice).
 * @param {number} targetIndex
 * @param {number} pawn1Index
 * @param {number} pawn2Index
 * @returns {{devin:number, meneur:number, pawn1:number, pawn2:number, d1:number, d2:number}}
 */
export function scoreColorRound(targetIndex, pawn1Index, pawn2Index) {
    const d1 = chebyshevDistance(targetIndex, pawn1Index);
    const d2 = chebyshevDistance(targetIndex, pawn2Index);
    const pawn1 = pawnPoints(d1);
    const pawn2 = pawnPoints(d2);
    return {
        devin: pawn1 + pawn2,
        meneur: Math.max(pawn1, pawn2),
        pawn1,
        pawn2,
        d1,
        d2
    };
}

/**
 * Calcule la boîte englobante (bornes de lignes/colonnes) d'un cadre donné,
 * clippée aux limites du plateau.
 * @param {number} targetIndex
 * @param {number} radius
 * @returns {{minRow:number,maxRow:number,minCol:number,maxCol:number}}
 */
export function getFrameBounds(targetIndex, radius) {
    const t = indexToCoord(targetIndex);
    return {
        minRow: Math.max(0, t.row - radius),
        maxRow: Math.min(BOARD_ROWS - 1, t.row + radius),
        minCol: Math.max(0, t.col - radius),
        maxCol: Math.min(BOARD_COLS - 1, t.col + radius)
    };
}