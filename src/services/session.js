// =============================================================================
// session.js — Persistance de session dans localStorage
// =============================================================================

import { state, resetSessionState } from '../state/gameState.js';
import { getDatabase, getRoomRef, getPlayerRef, setupPresence } from './firebase.js';
import { showToast } from '../ui/feedback.js';

const SESSION_KEY = 'demiCercle_session';

/**
 * Sauvegarde la session courante dans localStorage.
 */
export function saveSession() {
    try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            roomCode: state.roomCode,
            playerRole: state.playerRole,
            playerName: state.playerName
        }));
    } catch (e) {
        console.warn('Impossible de sauvegarder la session:', e);
    }
}

/**
 * Efface la session courante de l'état global et du localStorage.
 */
export function clearSession() {
    if (state.presenceCleanup) {
        state.presenceCleanup();
        state.presenceCleanup = null;
    }
    resetSessionState();
    try {
        localStorage.removeItem(SESSION_KEY);
    } catch (e) {
        // Ignorer si localStorage est indisponible
    }
}

/**
 * Tente de restaurer une session précédente depuis localStorage.
 * @param {(roomCode: string) => void} onRestored - Callback appelé avec le code de salle restauré
 */
export async function tryRestoreSession(onRestored) {
    try {
        const saved = localStorage.getItem(SESSION_KEY);
        if (!saved) return;

        const session = JSON.parse(saved);
        if (!session.roomCode || !session.playerRole) return;
        if (!getDatabase()) return;

        const snap = await getRoomRef(session.roomCode).once('value');
        if (!snap.exists()) {
            clearSession();
            return;
        }

        const room = snap.val();
        if (!room.players?.[session.playerRole]) {
            clearSession();
            return;
        }

        state.roomCode = session.roomCode;
        state.playerRole = session.playerRole;
        state.playerName = session.playerName;

        state.presenceCleanup = setupPresence(state.roomCode, state.playerRole);
        await getPlayerRef(state.roomCode, state.playerRole).update({ connected: true });

        onRestored(state.roomCode);
        showToast('Session restaurée !', 'success');
    } catch (e) {
        console.warn('Impossible de restaurer la session:', e);
        clearSession();
    }
}

