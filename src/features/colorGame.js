// =============================================================================
// colorGame.js — Mode "Devine la couleur" : machine à états, actions et rendu
// =============================================================================

import { state } from '../state/gameState.js';
import { getRoomRef } from '../services/firebase.js';
import { drawCard, getColorHex } from '../data/colors.js';
import {
    renderBoard,
    setupBoardInteraction,
    revealBoard,
    clearFrames
} from '../ui/colorBoard.js';
import { scoreColorRound } from '../utils/colorScoring.js';
import { showToast, launchConfetti } from '../ui/feedback.js';
import { showScreen } from '../ui/screens.js';

const $ = (id) => document.getElementById(id);

// ─────────────────────────────────────────────────────────────────────────
// Routage temps réel par statut (appelé depuis room.js)
// ─────────────────────────────────────────────────────────────────────────

export function handleColorRoomUpdate(room) {
    const isLeader = room.leader === state.playerRole;

    switch (room.status) {
        case 'color_draw':
            if (isLeader) {
                if (state.currentScreen !== 'screen-cd') showColorDraw(room);
            } else if (state.currentScreen !== 'screen-cw') {
                showColorWait('Le Meneur choisit une couleur et prépare son indice...');
            }
            break;

        case 'color_guess1':
            if (!isLeader) {
                if (state.currentScreen !== 'screen-cg1') showColorGuess(room, 1);
            } else if (state.currentScreen !== 'screen-cw') {
                showColorWaitLeader(room, 'Le Devin place son premier pion...');
            }
            break;

        case 'color_clue2':
            if (isLeader) {
                if (state.currentScreen !== 'screen-cc2') showColorClue2(room);
            } else if (state.currentScreen !== 'screen-cw') {
                showColorWait('Le Meneur prépare son second indice...');
            }
            break;

        case 'color_guess2':
            if (!isLeader) {
                if (state.currentScreen !== 'screen-cg2') showColorGuess(room, 2);
            } else if (state.currentScreen !== 'screen-cw') {
                showColorWaitLeader(room, 'Le Devin affine sa proposition...');
            }
            break;

        case 'color_reveal':
            if (state.currentScreen !== 'screen-cr') showColorReveal(room);
            break;

        case 'finished':
            if (state.currentScreen !== 'screen-scores') showColorFinalScores(room);
            break;
    }
}

// ─────────────────────────────────────────────────────────────────────────
// Phases
// ─────────────────────────────────────────────────────────────────────────

function showColorWait(text) {
    const t = $('cw-waiting-text');
    if (t) t.textContent = text;
    const sub = $('cw-waiting-subtext');
    if (sub) sub.textContent = 'Patiente un instant';
    const wrap = $('cw-board-wrap');
    if (wrap) wrap.classList.add('hidden');
    const cap = $('cw-secret-caption');
    if (cap) cap.classList.add('hidden');
    clearFrames($('cr-frames'));
    showScreen('screen-cw');
}

/**
 * Écran d'attente du Meneur : sa teinte secrète reste visible pendant la manche.
 * @param {object} room
 * @param {string} text
 */
function showColorWaitLeader(room, text) {
    const t = $('cw-waiting-text');
    if (t) t.textContent = text;
    const sub = $('cw-waiting-subtext');
    if (sub) sub.textContent = 'Ta teinte secrète reste visible ci-dessous.';
    const wrap = $('cw-board-wrap');
    if (wrap) wrap.classList.remove('hidden');
    const cap = $('cw-secret-caption');
    if (cap) cap.classList.remove('hidden');
    renderBoard($('cw-board'), {
        secretIndex: room.targetIndex ?? null,
        pawns: room.pawn1Index != null ? [{ index: room.pawn1Index, type: 1 }] : []
    });
    clearFrames($('cr-frames'));
    showScreen('screen-cw');
}

function showColorDraw(room) {
    state.cardIndices = room.cardIndices || [];
    state.selectedCell = null;

    renderDrawBoard();
    renderSwatches();

    const clueInput = $('cd-clue-input');
    if (clueInput) clueInput.value = '';
    const btn = $('btn-cd-confirm');
    if (btn) btn.disabled = true;

    clearFrames($('cr-frames'));
    showScreen('screen-cd');
}

function showColorGuess(room, pawnType) {
    state.selectedCell = null;
    state.pawn1Index = room.pawn1Index ?? null;

    const boardEl = pawnType === 1 ? $('cg1-board') : $('cg2-board');
    renderBoard(boardEl, {
        pawns: pawnType === 2 && room.pawn1Index != null
            ? [{ index: room.pawn1Index, type: 1 }]
            : []
    });

    if (pawnType === 1) {
        const hint = $('cg1-hint-word');
        if (hint) hint.textContent = room.clue1 || '---';
    } else {
        const hint = $('cg2-hint-word');
        if (hint) hint.textContent = room.clue2 || '---';
        const hint1 = $('cg2-hint1-word');
        if (hint1) hint1.textContent = room.clue1 || '---';
    }

    const btn = $(pawnType === 1 ? 'btn-cg1-confirm' : 'btn-cg2-confirm');
    if (btn) btn.disabled = true;

    clearFrames($('cr-frames'));
    showScreen(pawnType === 1 ? 'screen-cg1' : 'screen-cg2');
}

function showColorClue2(room) {
    state.selectedCell = null;
    state.pawn1Index = room.pawn1Index ?? null;

    const boardEl = $('cc2-board');
    renderBoard(boardEl, {
        secretIndex: room.targetIndex ?? null,
        pawns: room.pawn1Index != null ? [{ index: room.pawn1Index, type: 1 }] : []
    });

    const clue1 = $('cc2-clue1-word');
    if (clue1) clue1.textContent = room.clue1 || '---';

    const clueInput = $('cc2-clue-input');
    if (clueInput) clueInput.value = '';
    const btn = $('btn-cc2-confirm');
    if (btn) btn.disabled = true;

    clearFrames($('cr-frames'));
    showScreen('screen-cc2');
}

function showColorReveal(room) {
    showScreen('screen-cr');

    const { targetIndex, pawn1Index, pawn2Index } = room;
    const scores = scoreColorRound(targetIndex, pawn1Index, pawn2Index);

    const c1 = $('cr-clue1');
    if (c1) c1.textContent = room.clue1 || '---';
    const c2 = $('cr-clue2');
    if (c2) c2.textContent = room.clue2 || '---';

    const devinPts = $('cr-devin-points');
    const meneurPts = $('cr-meneur-points');
    const result = $('cr-result');
    if (result) result.style.visibility = 'hidden';

    revealBoard(
        { boardEl: $('cr-board'), framesEl: $('cr-frames') },
        { targetIndex, pawn1Index, pawn2Index },
        () => {
            if (result) result.style.visibility = 'visible';
            if (devinPts) devinPts.textContent = `+${scores.devin}`;
            if (meneurPts) meneurPts.textContent = `+${scores.meneur}`;
            if (scores.devin === 6) launchConfetti();
        }
    );

    const btnNext = $('btn-cr-next');
    if (btnNext) {
        if (room.currentRound >= room.totalRounds) {
            btnNext.textContent = '🏆 Voir les résultats';
            btnNext.onclick = endColorGame;
        } else {
            btnNext.textContent = 'Manche suivante →';
            btnNext.onclick = colorNextRound;
        }
        btnNext.classList.remove('hidden');
    }
}

function showColorFinalScores(room) {
    showScreen('screen-scores');

    const nameA = room.players?.playerA?.name || 'Joueur A';
    const nameB = room.players?.playerB?.name || 'Joueur B';
    const scoreA = room.players?.playerA?.score || 0;
    const scoreB = room.players?.playerB?.score || 0;

    const cardA = $('final-card-a');
    const cardB = $('final-card-b');
    cardA?.classList.remove('winner');
    cardB?.classList.remove('winner');

    let winnerText;
    if (scoreA > scoreB) {
        winnerText = `${nameA} remporte la partie ! 🎉`;
        cardA?.classList.add('winner');
    } else if (scoreB > scoreA) {
        winnerText = `${nameB} remporte la partie ! 🎉`;
        cardB?.classList.add('winner');
    } else {
        winnerText = 'Égalité parfaite ! 🤝';
    }

    const winEl = $('winner-name');
    if (winEl) winEl.textContent = winnerText;
    if ($('final-name-a')) $('final-name-a').textContent = nameA;
    if ($('final-name-b')) $('final-name-b').textContent = nameB;
    if ($('final-total-a')) $('final-total-a').textContent = scoreA;
    if ($('final-total-b')) $('final-total-b').textContent = scoreB;

    renderColorHistory(room.history || []);
    launchConfetti();
}

function renderColorHistory(history) {
    const container = $('history-list');
    if (!container) return;
    container.innerHTML = history.map((entry) => {
        const meneurClass = entry.meneurPoints >= 3 ? 'perfect' : entry.meneurPoints >= 2 ? 'great' : entry.meneurPoints >= 1 ? 'good' : 'miss';
        const devinClass = entry.devinPoints >= 6 ? 'perfect' : entry.devinPoints >= 4 ? 'great' : entry.devinPoints >= 2 ? 'good' : entry.devinPoints >= 1 ? 'ok' : 'miss';
        return `
            <div class="history-item">
                <span class="history-round">#${entry.round}</span>
                <span class="history-theme">
                    🎨 <span class="history-theme-hint">${entry.clue1}</span>
                    <span class="history-theme-hint">${entry.clue2}</span>
                </span>
                <span class="history-positions">
                    <span style="color: var(--accent-tertiary)">D +${entry.devinPoints}</span>
                    /
                    <span style="color: var(--accent-warm)">M +${entry.meneurPoints}</span>
                </span>
                <span class="history-score ${devinClass}">+${entry.devinPoints + entry.meneurPoints}</span>
            </div>
        `;
    }).join('');
}

// ─────────────────────────────────────────────────────────────────────────
// Rendus locaux
// ─────────────────────────────────────────────────────────────────────────

function renderDrawBoard() {
    renderBoard($('cd-board'), {
        cardIndices: state.cardIndices,
        selectedIndex: state.selectedCell
    });
}

function renderSwatches() {
    const container = $('cd-swatches');
    if (!container) return;
    container.innerHTML = '';
    (state.cardIndices || []).forEach((boardIndex) => {
        const sw = document.createElement('div');
        sw.className = 'color-swatch';
        sw.style.backgroundColor = getColorHex(boardIndex);
        if (state.selectedCell === boardIndex) sw.classList.add('selected');
        sw.addEventListener('click', () => selectCardColor(boardIndex));
        container.appendChild(sw);
    });
}

function selectCardColor(boardIndex) {
    if (!state.cardIndices.includes(boardIndex)) {
        showToast('Choisis l\'une des 4 teintes de la carte !', 'warning');
        return;
    }
    state.selectedCell = boardIndex;
    renderDrawBoard();
    renderSwatches();
    refreshDrawButton();
}

function refreshDrawButton() {
    const clue = ($('cd-clue-input')?.value || '').trim();
    const validClue = clue.length > 0 && clue.split(/\s+/).length === 1;
    const btn = $('btn-cd-confirm');
    if (btn) btn.disabled = !(state.selectedCell !== null && validClue);
}

function refreshClue2Button() {
    const clue = ($('cc2-clue-input')?.value || '').trim();
    const words = clue ? clue.split(/\s+/).length : 0;
    const btn = $('btn-cc2-confirm');
    if (btn) btn.disabled = !(words >= 1 && words <= 2);
}

// ─────────────────────────────────────────────────────────────────────────
// Actions (confirmations)
// ─────────────────────────────────────────────────────────────────────────

export async function confirmColorDraw() {
    const clue = ($('cd-clue-input')?.value || '').trim();
    if (state.selectedCell === null || !state.cardIndices.includes(state.selectedCell)) {
        showToast('Choisis une des 4 teintes de la carte !', 'warning');
        return;
    }
    if (!clue || clue.split(/\s+/).length !== 1) {
        showToast("L'indice doit être un seul mot !", 'warning');
        return;
    }

    const btn = $('btn-cd-confirm');
    if (btn) btn.disabled = true;

    try {
        await getRoomRef(state.roomCode).update({
            targetIndex: state.selectedCell,
            clue1: clue,
            pawn1Index: null,
            pawn2Index: null,
            clue2: null,
            status: 'color_guess1'
        });
    } catch (error) {
        console.error('Erreur tirage couleur:', error);
        showToast('Erreur de synchronisation', 'error');
        if (btn) btn.disabled = false;
    }
}

export async function confirmPawn1() {
    if (state.selectedCell === null) return;
    const btn = $('btn-cg1-confirm');
    if (btn) btn.disabled = true;
    try {
        await getRoomRef(state.roomCode).update({
            pawn1Index: state.selectedCell,
            status: 'color_clue2'
        });
    } catch (error) {
        console.error('Erreur pion 1:', error);
        showToast('Erreur de synchronisation', 'error');
        if (btn) btn.disabled = false;
    }
}

export async function confirmClue2() {
    const clue = ($('cc2-clue-input')?.value || '').trim();
    const words = clue ? clue.split(/\s+/).length : 0;
    if (words < 1 || words > 2) {
        showToast('Le second indice doit faire 2 mots maximum !', 'warning');
        return;
    }
    const btn = $('btn-cc2-confirm');
    if (btn) btn.disabled = true;
    try {
        await getRoomRef(state.roomCode).update({
            clue2: clue,
            status: 'color_guess2'
        });
    } catch (error) {
        console.error('Erreur indice 2:', error);
        showToast('Erreur de synchronisation', 'error');
        if (btn) btn.disabled = false;
    }
}

export async function confirmPawn2() {
    if (state.selectedCell === null) return;
    const btn = $('btn-cg2-confirm');
    if (btn) btn.disabled = true;
    try {
        const snap = await getRoomRef(state.roomCode).once('value');
        const room = snap.val();
        const scores = scoreColorRound(room.targetIndex, room.pawn1Index, state.selectedCell);

        const guesserRole = room.guesser;
        const leaderRole = room.leader;
        const guesserScore = (room.players[guesserRole]?.score || 0) + scores.devin;
        const leaderScore = (room.players[leaderRole]?.score || 0) + scores.meneur;

        const entry = {
            round: room.currentRound,
            mode: 'color',
            targetIndex: room.targetIndex,
            pawn1Index: room.pawn1Index,
            pawn2Index: state.selectedCell,
            clue1: room.clue1,
            clue2: room.clue2,
            devinPoints: scores.devin,
            meneurPoints: scores.meneur
        };
        const history = room.history || [];
        history.push(entry);

        await getRoomRef(state.roomCode).update({
            pawn2Index: state.selectedCell,
            status: 'color_reveal',
            history,
            [`players/${guesserRole}/score`]: guesserScore,
            [`players/${leaderRole}/score`]: leaderScore
        });
    } catch (error) {
        console.error('Erreur pion 2:', error);
        showToast('Erreur de synchronisation', 'error');
        if (btn) btn.disabled = false;
    }
}

export async function colorNextRound() {
    try {
        const snap = await getRoomRef(state.roomCode).once('value');
        const room = snap.val();
        if (room.status !== 'color_reveal') return;

        await getRoomRef(state.roomCode).update({
            currentRound: (room.currentRound || 1) + 1,
            leader: room.leader === 'playerA' ? 'playerB' : 'playerA',
            guesser: room.guesser === 'playerA' ? 'playerB' : 'playerA',
            cardIndices: drawCard(),
            targetIndex: null,
            clue1: null,
            clue2: null,
            pawn1Index: null,
            pawn2Index: null,
            status: 'color_draw'
        });
    } catch (error) {
        console.error('Erreur manche suivante:', error);
        showToast('Erreur de synchronisation', 'error');
    }
}

export async function endColorGame() {
    try {
        await getRoomRef(state.roomCode).update({ status: 'finished' });
    } catch (error) {
        console.error('Erreur fin de partie:', error);
    }
}

// ─────────────────────────────────────────────────────────────────────────
// Liaisons d'entrée (plateaux + champs de texte)
// ─────────────────────────────────────────────────────────────────────────

export function setupColorInputListeners() {
    setupBoardInteraction($('cd-board'), (index) => selectCardColor(index));

    setupBoardInteraction($('cg1-board'), (index) => {
        state.selectedCell = index;
        renderBoard($('cg1-board'), { selectedIndex: index });
        const btn = $('btn-cg1-confirm');
        if (btn) btn.disabled = false;
    });

    setupBoardInteraction($('cg2-board'), (index) => {
        state.selectedCell = index;
        renderBoard($('cg2-board'), {
            selectedIndex: index,
            pawns: state.pawn1Index != null ? [{ index: state.pawn1Index, type: 1 }] : []
        });
        const btn = $('btn-cg2-confirm');
        if (btn) btn.disabled = false;
    });

    const cdInput = $('cd-clue-input');
    if (cdInput) {
        cdInput.addEventListener('input', () => {
            const words = cdInput.value.trim().split(/\s+/).filter(Boolean);
            if (words.length > 1) {
                cdInput.value = words.slice(0, 1).join(' ');
                showToast("Un seul mot pour l'indice !", 'warning');
            }
            refreshDrawButton();
        });
        cdInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') confirmColorDraw();
        });
    }

    const cc2Input = $('cc2-clue-input');
    if (cc2Input) {
        cc2Input.addEventListener('input', () => {
            const words = cc2Input.value.trim().split(/\s+/).filter(Boolean);
            if (words.length > 2) {
                cc2Input.value = words.slice(0, 2).join(' ');
                showToast('2 mots maximum !', 'warning');
            }
            refreshClue2Button();
        });
        cc2Input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') confirmClue2();
        });
    }
}