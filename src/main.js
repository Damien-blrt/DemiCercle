// =============================================================================
// main.js — Point d'entrée de l'application Demi-Cercle
// =============================================================================

import { tryRestoreSession } from './services/session.js';
import { copyRoomCode } from './ui/feedback.js';
import { showScreen } from './ui/screens.js';
import {
    backToHome,
    confirmLeaveRoom,
    createRoom,
    joinRoom,
    leaveRoom,
    listenToRoom,
    playAgain,
    setupRoomInputListeners,
    startGame
} from './features/room.js';
import {
    confirmTheme,
    initCategoryFilters,
    selectRandomThemeUI,
    setupThemeInputListeners
} from './features/themeSelector.js';
import {
    confirmGuess,
    confirmPlacement,
    nextRound,
    setupGameplayInputListeners
} from './features/gameplay.js';
import {
    confirmClue2,
    confirmColorDraw,
    confirmPawn1,
    confirmPawn2,
    setupColorInputListeners
} from './features/colorGame.js';
import { state } from './state/gameState.js';

document.addEventListener('DOMContentLoaded', () => {
    bindUIActions();
    initCategoryFilters();
    setupRoomInputListeners();
    setupThemeInputListeners();
    setupGameplayInputListeners();
    setupColorInputListeners();
    tryRestoreSession(listenToRoom);
});

function bindUIActions() {
    document.getElementById('btn-create')?.addEventListener('click', () => showScreen('screen-create'));
    document.getElementById('btn-join')?.addEventListener('click', () => showScreen('screen-join'));

    document.querySelectorAll('[data-go-screen]').forEach((btn) => {
        btn.addEventListener('click', () => showScreen(btn.dataset.goScreen));
    });

    document.getElementById('btn-create-room')?.addEventListener('click', createRoom);
    document.getElementById('btn-join-room')?.addEventListener('click', joinRoom);
    document.getElementById('btn-copy-code')?.addEventListener('click', copyRoomCode);
    document.getElementById('btn-start-game')?.addEventListener('click', startGame);
    document.getElementById('btn-leave-waiting')?.addEventListener('click', leaveRoom);

    document.getElementById('btn-random-theme')?.addEventListener('click', selectRandomThemeUI);
    document.getElementById('btn-confirm-theme')?.addEventListener('click', confirmTheme);

    document.getElementById('btn-confirm-place')?.addEventListener('click', confirmPlacement);
    document.getElementById('btn-confirm-guess')?.addEventListener('click', confirmGuess);
    document.getElementById('btn-next-round')?.addEventListener('click', nextRound);

    document.getElementById('btn-cd-confirm')?.addEventListener('click', confirmColorDraw);
    document.getElementById('btn-cg1-confirm')?.addEventListener('click', confirmPawn1);
    document.getElementById('btn-cc2-confirm')?.addEventListener('click', confirmClue2);
    document.getElementById('btn-cg2-confirm')?.addEventListener('click', confirmPawn2);

    document.getElementById('btn-play-again')?.addEventListener('click', playAgain);
    document.getElementById('btn-back-home')?.addEventListener('click', backToHome);

    document.querySelectorAll('[data-action="leave-confirm"]').forEach((btn) => {
        btn.addEventListener('click', confirmLeaveRoom);
    });

    document.querySelectorAll('.mode-card').forEach((card) => {
        card.addEventListener('click', () => selectMode(card.dataset.mode));
    });
}

/**
 * Sélectionne le mode de jeu choisi sur l'écran d'accueil.
 * @param {'semicircle'|'color'} mode
 */
function selectMode(mode) {
    state.mode = mode === 'color' ? 'color' : 'semicircle';
    document.querySelectorAll('.mode-card').forEach((card) => {
        card.classList.toggle('active', card.dataset.mode === state.mode);
    });
}

