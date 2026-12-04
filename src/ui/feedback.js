// =============================================================================
// feedback.js — Notifications toast, copie du code salle et confettis
// =============================================================================

import { state } from '../state/gameState.js';

const CONFETTI_COLORS = [
    '#7c3aed', '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#ec4899'
];

/**
 * Affiche une notification toast temporaire.
 * @param {string} message - Message à afficher
 * @param {'info'|'success'|'warning'|'error'} [type='info'] - Type de toast
 */
export function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

/**
 * Affiche le toast "Code copié !" pendant 2 secondes.
 */
function showCopiedToast() {
    const toast = document.getElementById('copied-toast');
    if (!toast) return;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

/**
 * Copie le code de la salle courante dans le presse-papiers.
 */
export function copyRoomCode() {
    const code = state.roomCode;
    if (!code) return;

    if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(code)
            .then(showCopiedToast)
            .catch(() => fallbackCopy(code));
    } else {
        fallbackCopy(code);
    }
}

function fallbackCopy(text) {
    const input = document.createElement('input');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    document.execCommand('copy');
    document.body.removeChild(input);
    showCopiedToast();
}

/**
 * Lance une pluie de confettis animés.
 */
export function launchConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;

    for (let i = 0; i < 60; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.backgroundColor = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
        confetti.style.width = `${6 + Math.random() * 8}px`;
        confetti.style.height = `${6 + Math.random() * 8}px`;
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        confetti.style.animationDuration = `${2 + Math.random() * 2}s`;
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;
        container.appendChild(confetti);
    }

    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

