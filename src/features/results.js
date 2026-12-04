// =============================================================================
// results.js — Écran de révélation de manche et tableau des scores final
// =============================================================================

import { state } from '../state/gameState.js';
import { calculatePoints, getScoreClass } from '../utils/scoring.js';
import { showScreen, updateThemePoles } from '../ui/screens.js';
import { animateRevealMarkers } from '../ui/semicircle.js';
import { launchConfetti } from '../ui/feedback.js';
import { nextRound, endGame } from './gameplay.js';

/**
 * Affiche l'écran de révélation avec animation des deux marqueurs et du score.
 * @param {object} room - Données de la salle Firebase
 */
export function showRevealScreen(room) {
    if (state.currentScreen === 'screen-reveal') return;

    showScreen('screen-reveal');

    const targetPos = room.targetValue;
    const guessPos = room.guessValue;
    const distance = Math.abs(targetPos - guessPos);
    const points = calculatePoints(distance);

    updateThemePoles('reveal', room.theme);
    document.getElementById('reveal-hint-word').textContent = room.hintWord || '---';

    animateRevealMarkers(targetPos, guessPos);

    setTimeout(() => {
        document.getElementById('reveal-resp-value').textContent = targetPos;
        document.getElementById('reveal-guess-value').textContent = guessPos;
        document.getElementById('reveal-distance').textContent = distance;

        const pointsEl = document.getElementById('reveal-points');
        pointsEl.textContent = `+${points}`;
        pointsEl.className = `points ${getScoreClass(points)}`;

        const resultEl = document.getElementById('reveal-result');
        resultEl.style.animation = 'none';
        void resultEl.offsetHeight;
        resultEl.style.animation = '';
    }, 1400);

    if (points === 100) {
        setTimeout(() => launchConfetti(), 1800);
    }

    const btnNext = document.getElementById('btn-next-round');
    if (room.currentRound >= room.totalRounds) {
        btnNext.textContent = '🏆 Voir les résultats';
        btnNext.onclick = endGame;
    } else {
        btnNext.textContent = 'Manche suivante →';
        btnNext.onclick = nextRound;
    }
    btnNext.classList.remove('hidden');
}

/**
 * Affiche le tableau des scores final et l'historique des manches.
 * @param {object} room - Données de la salle Firebase
 */
export function showFinalScores(room) {
    showScreen('screen-scores');

    const nameA = room.players?.playerA?.name || 'Joueur A';
    const nameB = room.players?.playerB?.name || 'Joueur B';
    const scoreA = room.players?.playerA?.score || 0;
    const scoreB = room.players?.playerB?.score || 0;

    const cardA = document.getElementById('final-card-a');
    const cardB = document.getElementById('final-card-b');

    let winnerText;
    if (scoreA > scoreB) {
        winnerText = `${nameA} remporte la partie ! 🎉`;
        cardA.classList.add('winner');
        cardB.classList.remove('winner');
    } else if (scoreB > scoreA) {
        winnerText = `${nameB} remporte la partie ! 🎉`;
        cardB.classList.add('winner');
        cardA.classList.remove('winner');
    } else {
        winnerText = 'Égalité parfaite ! 🤝';
        cardA.classList.remove('winner');
        cardB.classList.remove('winner');
    }

    document.getElementById('winner-name').textContent = winnerText;
    document.getElementById('final-name-a').textContent = nameA;
    document.getElementById('final-name-b').textContent = nameB;
    document.getElementById('final-total-a').textContent = scoreA;
    document.getElementById('final-total-b').textContent = scoreB;

    renderHistoryList(room.history || []);
    launchConfetti();
}

function renderHistoryList(history) {
    const historyContainer = document.getElementById('history-list');
    historyContainer.innerHTML = history.map((entry) => {
        const scoreClass = getScoreClass(entry.points);
        return `
            <div class="history-item">
                <span class="history-round">#${entry.round}</span>
                <span class="history-theme">
                    ${entry.theme}
                    <span class="history-theme-hint">${entry.hint}</span>
                </span>
                <span class="history-positions">
                    <span style="color: var(--accent-tertiary)">${entry.targetPos}</span>
                    /
                    <span style="color: var(--accent-warm)">${entry.guesserPos}</span>
                </span>
                <span class="history-score ${scoreClass}">+${entry.points}</span>
            </div>
        `;
    }).join('');
}

