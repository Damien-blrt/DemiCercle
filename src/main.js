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

document.addEventListener('DOMContentLoaded', () => {
    bindUIActions();
    initCategoryFilters();
    setupRoomInputListeners();
    setupThemeInputListeners();
    setupGameplayInputListeners();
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

    document.getElementById('btn-play-again')?.addEventListener('click', playAgain);
    document.getElementById('btn-back-home')?.addEventListener('click', backToHome);

    document.querySelectorAll('[data-action="leave-confirm"]').forEach((btn) => {
        btn.addEventListener('click', confirmLeaveRoom);
    });
}

