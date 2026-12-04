// =============================================================================
// room.js — Gestion des salles, écoute Firebase temps réel et routage d'état
// =============================================================================

import { state } from '../state/gameState.js';
import {
    generateRoomCode,
    getPlayerRef,
    getRoomRef,
    getServerTimestamp,
    setupPresence
} from '../services/firebase.js';
import { clearSession, saveSession } from '../services/session.js';
import { showToast } from '../ui/feedback.js';
import { showScreen, updateAllScoreHeaders, updateThemePoles } from '../ui/screens.js';
import {
    resetMarker,
    setupSemicircleInteraction,
    updateMarker,
    updateValueDisplay
} from '../ui/semicircle.js';
import { renderThemeList } from './themeSelector.js';
import { showFinalScores, showRevealScreen } from './results.js';
import { handleColorRoomUpdate } from './colorGame.js';
import { drawCard } from '../data/colors.js';

/**
 * Crée une nouvelle salle Firebase et bascule sur la salle d'attente.
 */
export async function createRoom() {
    const name = document.getElementById('create-name').value.trim();
    if (!name) {
        showToast('Entre ton pseudo !', 'warning');
        return;
    }

    const btn = document.getElementById('btn-create-room');
    btn.disabled = true;
    btn.textContent = 'Création...';

    try {
        let roomCode;
        let exists = true;
        while (exists) {
            roomCode = generateRoomCode();
            const snap = await getRoomRef(roomCode).once('value');
            exists = snap.exists();
        }

        const isColorMode = state.mode === 'color';
        const roomData = {
            status: 'waiting',
            mode: isColorMode ? 'color' : 'semicircle',
            players: {
                playerA: {
                    name,
                    score: 0,
                    connected: true,
                    lastSeen: getServerTimestamp()
                }
            },
            currentRound: 1,
            totalRounds: 10,
            respondent: 'playerA',
            guesser: 'playerB',
            leader: 'playerA',
            theme: null,
            targetValue: null,
            hintWord: null,
            guessValue: null,
            cardIndices: null,
            targetIndex: null,
            clue1: null,
            clue2: null,
            pawn1Index: null,
            pawn2Index: null,
            history: [],
            createdAt: getServerTimestamp()
        };

        await getRoomRef(roomCode).set(roomData);

        state.roomCode = roomCode;
        state.playerRole = 'playerA';
        state.playerName = name;
        saveSession();

        state.presenceCleanup = setupPresence(roomCode, 'playerA');

        document.getElementById('waiting-room-code').textContent = roomCode;
        document.getElementById('waiting-player-a').textContent = name;
        showScreen('screen-waiting');

        listenToRoom(roomCode);
        showToast('Salle créée !', 'success');
    } catch (error) {
        console.error('Erreur création salle:', error);
        showToast('Erreur de connexion à Firebase. Vérifiez votre configuration.', 'error');
    }

    btn.disabled = false;
    btn.textContent = 'Créer la salle';
}

/**
 * Rejoint une salle existante à l'aide de son code à 6 caractères.
 */
export async function joinRoom() {
    const name = document.getElementById('join-name').value.trim();
    const code = document.getElementById('join-code').value.trim().toUpperCase();

    if (!name) {
        showToast('Entre ton pseudo !', 'warning');
        return;
    }
    if (code.length !== 6) {
        showToast('Le code doit faire 6 caractères', 'warning');
        return;
    }

    const btn = document.getElementById('btn-join-room');
    btn.disabled = true;
    btn.textContent = 'Connexion...';

    try {
        const snap = await getRoomRef(code).once('value');
        if (!snap.exists()) {
            showToast('Salle introuvable !', 'error');
            btn.disabled = false;
            btn.textContent = 'Rejoindre';
            return;
        }

        const room = snap.val();
        if (room.players?.playerB) {
            showToast('La salle est déjà pleine !', 'error');
            btn.disabled = false;
            btn.textContent = 'Rejoindre';
            return;
        }

        await getPlayerRef(code, 'playerB').set({
            name,
            score: 0,
            connected: true,
            lastSeen: getServerTimestamp()
        });

        state.roomCode = code;
        state.playerRole = 'playerB';
        state.playerName = name;
        state.mode = room.mode === 'color' ? 'color' : 'semicircle';
        saveSession();

        state.presenceCleanup = setupPresence(code, 'playerB');

        document.getElementById('waiting-room-code').textContent = code;
        document.getElementById('waiting-player-a').textContent = room.players.playerA.name;
        document.getElementById('waiting-player-b').textContent = name;
        document.getElementById('waiting-player-b-status').innerHTML = '<span class="dot online"></span>Connecté';
        showScreen('screen-waiting');

        listenToRoom(code);
        showToast(`Tu as rejoint la salle de ${room.players.playerA.name} !`, 'success');
    } catch (error) {
        console.error('Erreur rejoindre salle:', error);
        showToast('Erreur de connexion', 'error');
    }

    btn.disabled = false;
    btn.textContent = 'Rejoindre';
}

/**
 * Quitte la salle courante et nettoie les listeners et la session.
 */
export async function leaveRoom() {
    if (!state.roomCode) return;
    try {
        if (state.playerRole === 'playerA') {
            await getRoomRef(state.roomCode).remove();
        } else {
            await getPlayerRef(state.roomCode, 'playerB').remove();
            await getRoomRef(state.roomCode).update({ status: 'waiting' });
        }
    } catch (e) {
        console.error('Erreur quitter salle:', e);
    }
    cleanupListeners();
    clearSession();
    showScreen('screen-home');
    showToast('Vous avez quitté la salle', 'info');
}

/**
 * Demande confirmation avant de quitter une partie en cours.
 */
export function confirmLeaveRoom() {
    if (confirm('Voulez-vous vraiment quitter la partie en cours ?')) {
        leaveRoom();
    }
}

/**
 * Lance la partie depuis la salle d'attente.
 */
export async function startGame() {
    try {
        if (state.mode === 'color') {
            await getRoomRef(state.roomCode).update({
                status: 'color_draw',
                currentRound: 1,
                leader: 'playerA',
                guesser: 'playerB',
                cardIndices: drawCard(),
                targetIndex: null,
                clue1: null,
                clue2: null,
                pawn1Index: null,
                pawn2Index: null
            });
        } else {
            await getRoomRef(state.roomCode).update({
                status: 'choosing_theme',
                currentRound: 1,
                respondent: 'playerA',
                guesser: 'playerB'
            });
        }
        showToast('La partie commence !', 'success');
    } catch (error) {
        console.error('Erreur lancement:', error);
        showToast('Erreur de synchronisation', 'error');
    }
}

/**
 * Réinitialise la salle pour rejouer une nouvelle partie.
 */
export async function playAgain() {
    try {
        if (state.mode === 'color') {
            await getRoomRef(state.roomCode).update({
                status: 'color_draw',
                currentRound: 1,
                leader: 'playerA',
                guesser: 'playerB',
                cardIndices: drawCard(),
                targetIndex: null,
                clue1: null,
                clue2: null,
                pawn1Index: null,
                pawn2Index: null,
                history: [],
                'players/playerA/score': 0,
                'players/playerB/score': 0
            });
        } else {
            await getRoomRef(state.roomCode).update({
                status: 'choosing_theme',
                currentRound: 1,
                respondent: 'playerA',
                guesser: 'playerB',
                theme: null,
                targetValue: null,
                hintWord: null,
                guessValue: null,
                history: [],
                'players/playerA/score': 0,
                'players/playerB/score': 0
            });
        }
        showToast('Nouvelle partie !', 'success');
    } catch (error) {
        console.error('Erreur rejouer:', error);
        showToast('Erreur de synchronisation', 'error');
    }
}

/**
 * Retourne à l'écran d'accueil en nettoyant la session locale.
 */
export function backToHome() {
    cleanupListeners();
    clearSession();
    showScreen('screen-home');
}

/**
 * Détache tous les listeners Firebase actifs.
 */
export function cleanupListeners() {
    state.listeners.forEach(({ ref, event, callback }) => {
        ref.off(event, callback);
    });
    state.listeners = [];
}

/**
 * Écoute les mises à jour temps réel d'une salle Firebase.
 * @param {string} roomCode
 */
export function listenToRoom(roomCode) {
    cleanupListeners();
    const roomRef = getRoomRef(roomCode);
    const mainListener = roomRef.on('value', (snap) => {
        if (!snap.exists()) {
            showToast('La salle a été fermée', 'warning');
            cleanupListeners();
            clearSession();
            showScreen('screen-home');
            return;
        }
        handleRoomUpdate(snap.val());
    });
    state.listeners.push({ ref: roomRef, event: 'value', callback: mainListener });
}

function handleRoomUpdate(room) {
    const isPlayerA = state.playerRole === 'playerA';
    const isRespondent = room.respondent === state.playerRole;

    // Garde le mode local synchronisé avec la salle (utile après restauration de session).
    state.mode = room.mode === 'color' ? 'color' : 'semicircle';

    updateWaitingPlayers(room, isPlayerA);
    updateAllScoreHeaders(room);

    if (room.mode === 'color') {
        handleColorRoomUpdate(room);
        return;
    }

    switch (room.status) {
        case 'waiting':
            if (!['screen-waiting', 'screen-home', 'screen-create', 'screen-join'].includes(state.currentScreen)) {
                showScreen('screen-waiting');
            }
            break;

        case 'choosing_theme':
            if (isRespondent) {
                if (state.currentScreen !== 'screen-theme') {
                    state.selectedTheme = null;
                    renderThemeList();
                    showScreen('screen-theme');
                }
            } else if (state.currentScreen !== 'screen-theme-wait') {
                showScreen('screen-theme-wait');
            }
            break;

        case 'placing':
            if (isRespondent) {
                if (state.currentScreen !== 'screen-place') {
                    updateThemePoles('place', room.theme);
                    document.getElementById('place-hint-input').value = '';
                    document.getElementById('btn-confirm-place').disabled = true;
                    updateMarker('place', room.targetValue);
                    updateValueDisplay('place', room.targetValue);
                    showScreen('screen-place');
                }
            } else if (state.currentScreen !== 'screen-wait-other') {
                updateThemePoles('wo', room.theme);
                document.getElementById('wo-waiting-text').textContent = 'Le Répondant réfléchit...';
                document.getElementById('wo-waiting-subtext').textContent =
                    'Il doit trouver un indice pour te faire deviner la cible secrète.';
                showScreen('screen-wait-other');
            }
            break;

        case 'guessing':
            if (!isRespondent) {
                if (state.currentScreen !== 'screen-guess') {
                    updateThemePoles('guess', room.theme);
                    document.getElementById('guess-hint-word').textContent = room.hintWord;
                    state.selectedValue = null;
                    resetMarker('guess');
                    showScreen('screen-guess');
                    setupSemicircleInteraction('guess');
                }
            } else if (state.currentScreen !== 'screen-wait-other') {
                updateThemePoles('wo', room.theme);
                document.getElementById('wo-waiting-text').textContent = 'Le Devin réfléchit...';
                document.getElementById('wo-waiting-subtext').textContent =
                    'Il essaie de placer son curseur grâce à ton indice !';
                showScreen('screen-wait-other');
            }
            break;

        case 'reveal':
            showRevealScreen(room);
            break;

        case 'finished':
            showFinalScores(room);
            break;
    }
}

function updateWaitingPlayers(room, isPlayerA) {
    if (room.players?.playerA) {
        document.getElementById('waiting-player-a').textContent = room.players.playerA.name;
    }

    if (room.players?.playerB) {
        document.getElementById('waiting-player-b').textContent = room.players.playerB.name;
        document.getElementById('waiting-player-b-status').innerHTML = room.players.playerB.connected
            ? '<span class="dot online"></span>Connecté'
            : '<span class="dot offline"></span>Déconnecté';

        if (isPlayerA && room.status === 'waiting') {
            document.getElementById('waiting-anim').classList.add('hidden');
            document.getElementById('btn-start-game').classList.remove('hidden');
        }
    }
}

/**
 * Attache les listeners de saisie pour la création/connexion à une salle.
 */
export function setupRoomInputListeners() {
    document.getElementById('join-code')?.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    });

    document.getElementById('create-name')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') createRoom();
    });

    document.getElementById('join-code')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') joinRoom();
    });
}

