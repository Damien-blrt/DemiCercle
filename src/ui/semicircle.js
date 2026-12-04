// =============================================================================
// semicircle.js — Géométrie, rendu et interaction du demi-cercle SVG
// =============================================================================

import { state } from '../state/gameState.js';

export const ARC = {
    centerX: 200,
    centerY: 200,
    radius: 160,
    svgWidth: 400,
    svgHeight: 230
};

/**
 * Calcule les coordonnées (x, y) sur l'arc pour une valeur entre 0 et 100.
 * @param {number} value - Valeur entre 0 et 100
 * @returns {{ x: number, y: number }}
 */
export function getPositionOnArc(value) {
    const angleRad = Math.PI - (value / 100) * Math.PI;
    return {
        x: ARC.centerX + ARC.radius * Math.cos(angleRad),
        y: ARC.centerY - ARC.radius * Math.sin(angleRad)
    };
}

/**
 * Convertit un événement souris/tactile sur le SVG en valeur 0-100.
 * @param {SVGElement} svg
 * @param {MouseEvent|TouchEvent} event
 * @returns {number|null}
 */
export function getValueFromEvent(svg, event) {
    const rect = svg.getBoundingClientRect();
    let clientX, clientY;

    if (event.touches?.length) {
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
    } else {
        clientX = event.clientX;
        clientY = event.clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * ARC.svgWidth;
    const y = ((clientY - rect.top) / rect.height) * ARC.svgHeight;

    const dx = x - ARC.centerX;
    const dy = ARC.centerY - y;
    let angle = Math.atan2(dy, dx);

    if (angle < 0) return null;
    if (angle > Math.PI) angle = Math.PI;

    const value = Math.round(((Math.PI - angle) / Math.PI) * 100);
    return Math.max(0, Math.min(100, value));
}

/**
 * Positionne un marqueur SVG (point + ligne + label) sur le demi-cercle.
 * @param {SVGGElement} markerEl - Groupe <g> du marqueur
 * @param {number} value - Valeur (0-100)
 * @param {SVGTextElement} [labelEl] - Élément texte optionnel
 */
export function positionMarkerGroup(markerEl, value, labelEl = null) {
    if (!markerEl) return;

    const pos = getPositionOnArc(value);
    markerEl.style.display = 'block';

    const dot = markerEl.querySelector('.marker-dot');
    dot.setAttribute('cx', pos.x);
    dot.setAttribute('cy', pos.y);

    const line = markerEl.querySelector('.marker-line');
    line.setAttribute('x1', ARC.centerX);
    line.setAttribute('y1', ARC.centerY);
    line.setAttribute('x2', pos.x);
    line.setAttribute('y2', pos.y);

    const text = labelEl || markerEl.querySelector('text');
    if (text) {
        text.setAttribute('x', pos.x);
        text.setAttribute('y', pos.y);
        text.textContent = value;
    }
}

/**
 * Met à jour le marqueur pour un écran ('place' ou 'guess').
 * @param {'place'|'guess'} mode
 * @param {number} value
 */
export function updateMarker(mode, value) {
    const marker = document.getElementById(`${mode}-marker`);
    positionMarkerGroup(marker, value);
}

/**
 * Réinitialise le marqueur et l'affichage numérique pour un écran.
 * @param {'place'|'guess'} mode
 */
export function resetMarker(mode) {
    const marker = document.getElementById(`${mode}-marker`);
    if (marker) marker.style.display = 'none';
    const valueEl = document.getElementById(`${mode}-value`);
    if (valueEl) valueEl.textContent = '—';
}

/**
 * Met à jour la valeur numérique affichée sous le demi-cercle.
 * @param {'place'|'guess'} mode
 * @param {number} value
 */
export function updateValueDisplay(mode, value) {
    const el = document.getElementById(`${mode}-value`);
    if (el) el.textContent = value;
}

/**
 * Active l'interaction clic/glisser/tactile sur le demi-cercle SVG.
 * @param {'place'|'guess'} mode
 */
export function setupSemicircleInteraction(mode) {
    const svg = document.getElementById(`${mode}-svg`);
    if (!svg) return;

    svg.classList.add('interactive');

    const newSvg = svg.cloneNode(true);
    svg.parentNode.replaceChild(newSvg, svg);

    const handleInteraction = (event) => {
        event.preventDefault();
        const value = getValueFromEvent(newSvg, event);
        if (value !== null) {
            state.selectedValue = value;
            updateMarker(mode, value);
            updateValueDisplay(mode, value);

            const btnId = mode === 'place' ? 'btn-confirm-place' : 'btn-confirm-guess';
            const btn = document.getElementById(btnId);
            if (btn) btn.disabled = false;
        }
    };

    newSvg.addEventListener('click', handleInteraction);
    newSvg.addEventListener('mousemove', (e) => {
        if (e.buttons === 1) handleInteraction(e);
    });
    newSvg.addEventListener('touchstart', handleInteraction, { passive: false });
    newSvg.addEventListener('touchmove', handleInteraction, { passive: false });
}

/**
 * Anime l'apparition des deux marqueurs et de la ligne de connexion sur l'écran révélation.
 * @param {number} targetPos - Valeur cible du Répondant
 * @param {number} guessPos - Estimation du Devin
 */
export function animateRevealMarkers(targetPos, guessPos) {
    const markerTarget = document.getElementById('reveal-marker-resp');
    const markerGuess = document.getElementById('reveal-marker-guess');
    const connectLine = document.getElementById('reveal-connect-line');

    markerTarget.style.display = 'none';
    markerGuess.style.display = 'none';
    connectLine.style.display = 'none';

    setTimeout(() => {
        positionMarkerGroup(markerTarget, targetPos, document.getElementById('reveal-resp-label'));
        markerTarget.classList.remove('marker-reveal');
        void markerTarget.offsetHeight;
        markerTarget.classList.add('marker-reveal');
    }, 300);

    setTimeout(() => {
        positionMarkerGroup(markerGuess, guessPos, document.getElementById('reveal-guess-label'));
        markerGuess.classList.remove('marker-reveal', 'delay');
        void markerGuess.offsetHeight;
        markerGuess.classList.add('marker-reveal', 'delay');
    }, 800);

    setTimeout(() => {
        const posResp = getPositionOnArc(targetPos);
        const posGuess = getPositionOnArc(guessPos);
        connectLine.setAttribute('x1', posResp.x);
        connectLine.setAttribute('y1', posResp.y);
        connectLine.setAttribute('x2', posGuess.x);
        connectLine.setAttribute('y2', posGuess.y);
        connectLine.style.display = 'block';

        connectLine.classList.remove('connecting-line');
        void connectLine.offsetHeight;
        connectLine.classList.add('connecting-line');
    }, 1200);
}

