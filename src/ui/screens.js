// =============================================================================
// screens.js — Navigation entre écrans et mise à jour des en-têtes
// =============================================================================

import { state } from '../state/gameState.js';

const SCORE_HEADER_PREFIXES = [
    'theme', 'tw', 'place', 'guess', 'wo', 'reveal',
    'cd', 'cw', 'cg1', 'cc2', 'cg2', 'cr'
];

/**
 * Affiche un écran par son ID et masque les autres.
 * @param {string} screenId - ID de la section écran
 */
export function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const screen = document.getElementById(screenId);
    if (screen) {
        screen.classList.add('active');
        screen.style.animation = 'none';
        void screen.offsetHeight;
        screen.style.animation = '';
        state.currentScreen = screenId;
    }
}

/**
 * Met à jour tous les bandeaux de scores et le numéro de manche.
 * @param {object} room - Données de la salle Firebase
 */
export function updateAllScoreHeaders(room) {
    const nameA = room.players?.playerA?.name || 'Joueur A';
    const nameB = room.players?.playerB?.name || 'Joueur B';
    const scoreA = room.players?.playerA?.score || 0;
    const scoreB = room.players?.playerB?.score || 0;
    const roundText = `${room.currentRound || 1}/${room.totalRounds || 10}`;

    SCORE_HEADER_PREFIXES.forEach((prefix) => {
        const nameAEl = document.getElementById(`${prefix}-name-a`);
        const nameBEl = document.getElementById(`${prefix}-name-b`);
        const scoreAEl = document.getElementById(`${prefix}-score-a`);
        const scoreBEl = document.getElementById(`${prefix}-score-b`);
        const roundEl = document.getElementById(`${prefix}-round`);

        if (nameAEl) nameAEl.textContent = nameA;
        if (nameBEl) nameBEl.textContent = nameB;
        if (scoreAEl) scoreAEl.textContent = scoreA;
        if (scoreBEl) scoreBEl.textContent = scoreB;
        if (roundEl) roundEl.textContent = roundText;
    });
}

/**
 * Met à jour l'affichage des pôles et de la catégorie du thème sur un écran donné.
 * @param {string} prefix - Préfixe des éléments DOM ('place', 'guess', 'wo', 'reveal')
 * @param {{left: string, right: string, category: string}|null} theme
 */
export function updateThemePoles(prefix, theme) {
    if (!theme) return;
    const leftEl = document.getElementById(`${prefix}-theme-left`);
    const rightEl = document.getElementById(`${prefix}-theme-right`);
    const catEl = document.getElementById(`${prefix}-theme-cat`);

    if (leftEl) leftEl.textContent = theme.left;
    if (rightEl) rightEl.textContent = theme.right;
    if (catEl) catEl.textContent = theme.category;
}

