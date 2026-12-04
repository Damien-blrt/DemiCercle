// =============================================================================
// colorBoard.js — Rendu du plateau de couleurs, pions et animation de révélation
// =============================================================================

import {
    BOARD_COLS,
    BOARD_ROWS,
    BOARD_SIZE,
    getColorHex
} from '../data/colors.js';
import { FRAMES, getFrameBounds, chebyshevDistance } from '../utils/colorScoring.js';

const CELL_W = 100 / BOARD_COLS;
const CELL_H = 100 / BOARD_ROWS;

/**
 * (Re)construit la grille de cases colorées dans un conteneur.
 * @param {HTMLElement} boardEl - Élément .color-board
 * @param {object} [opts]
 * @param {number[]} [opts.cardIndices] - Cases de la carte (phase tirage)
 * @param {number} [opts.selectedIndex] - Case sélectionnée
 * @param {number} [opts.targetIndex] - Case cible (révélation)
 * @param {number} [opts.secretIndex] - Case secrète du Meneur (visible par lui seul)
 * @param {Array<{index:number,type:number}>} [opts.pawns] - Pions à afficher
 */
export function renderBoard(boardEl, opts = {}) {
    if (!boardEl) return;
    const {
        cardIndices = null,
        selectedIndex = null,
        targetIndex = null,
        secretIndex = null,
        pawns = []
    } = opts;

    // La grille suit toujours les dimensions du plateau (24×20 = 480 cases).
    boardEl.style.gridTemplateColumns = `repeat(${BOARD_COLS}, 1fr)`;
    boardEl.style.gridTemplateRows = `repeat(${BOARD_ROWS}, 1fr)`;
    boardEl.style.aspectRatio = `${BOARD_COLS} / ${BOARD_ROWS}`;

    const cardSet = cardIndices ? new Set(cardIndices) : null;
    const pawnByIndex = new Map();
    pawns.forEach((p) => {
        if (!pawnByIndex.has(p.index)) pawnByIndex.set(p.index, []);
        pawnByIndex.get(p.index).push(p.type);
    });

    boardEl.innerHTML = '';
    for (let i = 0; i < BOARD_SIZE; i++) {
        const cell = document.createElement('div');
        cell.className = 'color-cell';
        cell.dataset.index = String(i);
        cell.style.backgroundColor = getColorHex(i);

        if (cardSet && cardSet.has(i)) cell.classList.add('in-card');
        if (selectedIndex === i) cell.classList.add('selected');
        if (targetIndex === i) cell.classList.add('is-target');

        const types = pawnByIndex.get(i);
        if (types) {
            types.forEach((t) => {
                const pawn = document.createElement('div');
                pawn.className = `pawn pawn-${t}`;
                cell.appendChild(pawn);
            });
        }

        if (targetIndex === i) {
            const ring = document.createElement('div');
            ring.className = 'target-ring';
            cell.appendChild(ring);
        }

        if (secretIndex === i) {
            cell.classList.add('is-secret');
            const badge = document.createElement('div');
            badge.className = 'secret-badge';
            badge.textContent = '🔒';
            cell.appendChild(badge);
        }

        boardEl.appendChild(cell);
    }
}

/**
 * Attache un écouteur de clic délégué (une seule fois) sur un plateau.
 * @param {HTMLElement} boardEl
 * @param {(index:number)=>void} onClick
 */
export function setupBoardInteraction(boardEl, onClick) {
    if (!boardEl || boardEl.dataset.bound === '1') return;
    boardEl.dataset.bound = '1';
    boardEl.addEventListener('click', (e) => {
        const cell = e.target.closest('.color-cell');
        if (!cell) return;
        onClick(Number(cell.dataset.index));
    });
}

/**
 * Anime la révélation : affiche cible + pions, puis fait tomber les cadres
 * (3×3, 5×5, 7×7) du ciel avec rebond, en mettant en avant les pions scorés.
 * @param {object} els - { boardEl, framesEl }
 * @param {object} data - { targetIndex, pawn1Index, pawn2Index }
 * @param {(scores:object)=>void} [onDone]
 */
export function revealBoard(els, data, onDone) {
    const { boardEl, framesEl } = els;
    const { targetIndex, pawn1Index, pawn2Index } = data;

    renderBoard(boardEl, {
        targetIndex,
        pawns: [
            { index: pawn1Index, type: 1 },
            { index: pawn2Index, type: 2 }
        ]
    });

    if (framesEl) framesEl.innerHTML = '';

    const pawns = [
        { index: pawn1Index, type: 1, dist: chebyshevDistance(targetIndex, pawn1Index) },
        { index: pawn2Index, type: 2, dist: chebyshevDistance(targetIndex, pawn2Index) }
    ];

    const stepDelay = 950;
    FRAMES.forEach((frame, i) => {
        const bounds = getFrameBounds(targetIndex, frame.radius);
        const frameEl = document.createElement('div');
        frameEl.className = 'color-frame';
        frameEl.style.left = `${bounds.minCol * CELL_W}%`;
        frameEl.style.top = `${bounds.minRow * CELL_H}%`;
        frameEl.style.width = `${(bounds.maxCol - bounds.minCol + 1) * CELL_W}%`;
        frameEl.style.height = `${(bounds.maxRow - bounds.minRow + 1) * CELL_H}%`;
        frameEl.style.animationDelay = `${i * stepDelay}ms`;
        if (framesEl) framesEl.appendChild(frameEl);

        // À l'atterrissage du cadre, on met en avant les pions de cet anneau.
        setTimeout(() => {
            pawns.forEach((p) => {
                const inRing = frame.radius === 1
                    ? p.dist <= 1
                    : p.dist === frame.radius;
                if (inRing) {
                    const cell = boardEl.querySelector(`.color-cell[data-index="${p.index}"]`);
                    if (cell) {
                        cell.classList.add('scored');
                        spawnPoints(cell, frame.points);
                    }
                }
            });
        }, i * stepDelay + 700);
    });

    if (onDone) {
        setTimeout(onDone, FRAMES.length * stepDelay + 300);
    }
}

/**
 * Fait apparaître un "+N" flottant au-dessus d'une case.
 * @param {HTMLElement} cell
 * @param {number} points
 */
function spawnPoints(cell, points) {
    const label = document.createElement('span');
    label.className = 'pawn-points';
    label.textContent = `+${points}`;
    cell.appendChild(label);
    setTimeout(() => label.remove(), 1100);
}

/**
 * Vide le conteneur de cadres.
 * @param {HTMLElement} framesEl
 */
export function clearFrames(framesEl) {
    if (framesEl) framesEl.innerHTML = '';
}