// =============================================================================
// gameplay.js — Actions de manche : envoi d'indice, devinette, manche suivante
// =============================================================================

import { state } from '../state/gameState.js';
import { getRoomRef } from '../services/firebase.js';
import { calculatePoints, MAX_HINT_WORDS, validateHint } from '../utils/scoring.js';
import { showToast } from '../ui/feedback.js';

/**
 * Envoie l'indice saisi par le Répondant et passe à la phase de devinette.
 */
export async function confirmPlacement() {
    const rawHint = document.getElementById('place-hint-input').value;
    const validation = validateHint(rawHint);

    if (!validation.valid) {
        showToast(validation.error, rawHint.trim() ? 'error' : 'warning');
        return;
    }

    const btn = document.getElementById('btn-confirm-place');
    btn.disabled = true;
    btn.textContent = '✅ Indice envoyé !';

    try {
        await getRoomRef(state.roomCode).update({
            hintWord: validation.hint,
            status: 'guessing'
        });
    } catch (error) {
        console.error('Erreur indice:', error);
        showToast('Erreur de synchronisation', 'error');
        btn.disabled = false;
        btn.textContent = "✅ Envoyer l'indice";
    }
}

/**
 * Envoie l'estimation du Devin, calcule le score et passe à la révélation.
 */
export async function confirmGuess() {
    if (state.selectedValue === null) return;

    const btn = document.getElementById('btn-confirm-guess');
    btn.disabled = true;
    btn.textContent = '🎯 Devinette envoyée !';

    try {
        const snap = await getRoomRef(state.roomCode).once('value');
        const room = snap.val();

        const targetPos = room.targetValue;
        const guesserPos = state.selectedValue;
        const distance = Math.abs(targetPos - guesserPos);
        const points = calculatePoints(distance);

        const guesserRole = room.guesser;
        const currentScore = room.players[guesserRole]?.score || 0;
        const newScore = currentScore + points;

        const historyEntry = {
            round: room.currentRound,
            theme: room.theme ? `${room.theme.left} ↔ ${room.theme.right}` : 'Thème inconnu',
            hint: room.hintWord,
            respondent: room.respondent,
            targetPos,
            guesserPos,
            distance,
            points
        };

        const history = room.history || [];
        history.push(historyEntry);

        const updates = {
            guessValue: guesserPos,
            status: 'reveal',
            history
        };
        updates[`players/${guesserRole}/score`] = newScore;

        await getRoomRef(state.roomCode).update(updates);
    } catch (error) {
        console.error('Erreur devinette:', error);
        showToast('Erreur de synchronisation', 'error');
        btn.disabled = false;
        btn.textContent = '🎯 Valider ma devinette';
    }
}

/**
 * Passe à la manche suivante en inversant les rôles.
 */
export async function nextRound() {
    try {
        const snap = await getRoomRef(state.roomCode).once('value');
        const room = snap.val();

        const newRound = (room.currentRound || 1) + 1;
        const newRespondent = room.respondent === 'playerA' ? 'playerB' : 'playerA';
        const newGuesser = room.guesser === 'playerA' ? 'playerB' : 'playerA';

        await getRoomRef(state.roomCode).update({
            currentRound: newRound,
            respondent: newRespondent,
            guesser: newGuesser,
            theme: null,
            targetValue: null,
            hintWord: null,
            guessValue: null,
            status: 'choosing_theme'
        });
    } catch (error) {
        console.error('Erreur manche suivante:', error);
        showToast('Erreur de synchronisation', 'error');
    }
}

/**
 * Termine la partie et affiche l'écran des scores finaux.
 */
export async function endGame() {
    try {
        await getRoomRef(state.roomCode).update({ status: 'finished' });
    } catch (error) {
        console.error('Erreur fin de partie:', error);
    }
}

/**
 * Attache la validation temps réel sur le champ d'indice (4 mots max).
 */
export function setupGameplayInputListeners() {
    document.getElementById('place-hint-input')?.addEventListener('input', (e) => {
        const val = e.target.value;
        const words = val.trim().split(/\s+/);
        if (words.length > MAX_HINT_WORDS && val.trim().length > 0) {
            e.target.value = `${words.slice(0, MAX_HINT_WORDS).join(' ')} `;
            showToast(`Maximum ${MAX_HINT_WORDS} mots !`, 'warning');
        }
        const confirmBtn = document.getElementById('btn-confirm-place');
        if (confirmBtn) {
            confirmBtn.disabled = e.target.value.trim().length === 0;
        }
    });
}

