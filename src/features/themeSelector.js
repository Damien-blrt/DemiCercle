// =============================================================================
// themeSelector.js — Sélection, filtrage et validation des thèmes
// =============================================================================

import { state } from '../state/gameState.js';
import { CATEGORIES, getThemesByCategory, getRandomTheme } from '../data/themes.js';
import { getRoomRef } from '../services/firebase.js';
import { showToast } from '../ui/feedback.js';

/**
 * Initialise les boutons de filtre par catégorie.
 */
export function initCategoryFilters() {
    const container = document.getElementById('category-filters');
    if (!container) return;

    container.innerHTML = '';
    CATEGORIES.forEach((cat) => {
        const btn = document.createElement('button');
        btn.className = `category-chip${cat === 'Toutes' ? ' active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => filterCategory(cat));
        container.appendChild(btn);
    });
}

/**
 * Filtre la liste des thèmes selon la catégorie choisie.
 * @param {string} category
 */
export function filterCategory(category) {
    state.selectedCategory = category;
    document.querySelectorAll('.category-chip').forEach((chip) => {
        chip.classList.toggle('active', chip.textContent === category);
    });
    renderThemeList();
}

/**
 * Affiche la liste des thèmes filtrés dans le DOM.
 */
export function renderThemeList() {
    const container = document.getElementById('theme-list');
    if (!container) return;

    const themes = getThemesByCategory(state.selectedCategory);
    container.innerHTML = '';

    themes.forEach((theme, index) => {
        const option = document.createElement('div');
        option.className = 'theme-option';
        option.dataset.index = String(index);

        const left = document.createElement('div');
        left.className = 'theme-option-left';
        left.textContent = theme.left;

        const sep = document.createElement('div');
        sep.className = 'theme-option-sep';
        sep.textContent = '↔';

        const right = document.createElement('div');
        right.className = 'theme-option-right';
        right.textContent = theme.right;

        option.append(left, sep, right);
        option.addEventListener('click', () => selectThemeOption(option, theme));
        container.appendChild(option);
    });
}

/**
 * Sélectionne une option de thème prédéfini.
 * @param {HTMLElement} el
 * @param {{left: string, right: string, category: string}} theme
 */
export function selectThemeOption(el, theme) {
    document.querySelectorAll('.theme-option').forEach((o) => o.classList.remove('selected'));
    el.classList.add('selected');
    state.selectedTheme = theme;
    document.getElementById('custom-theme-left').value = '';
    document.getElementById('custom-theme-right').value = '';
    document.getElementById('btn-confirm-theme').disabled = false;
}

/**
 * Tire un thème aléatoire et le met en surbrillance dans l'interface.
 */
export function selectRandomThemeUI() {
    const theme = getRandomTheme(state.selectedCategory);
    state.selectedTheme = theme;

    document.querySelectorAll('.theme-option').forEach((o) => {
        const leftEl = o.querySelector('.theme-option-left');
        o.classList.toggle('selected', leftEl && leftEl.textContent.trim() === theme.left);
    });

    document.getElementById('custom-theme-left').value = '';
    document.getElementById('custom-theme-right').value = '';
    document.getElementById('btn-confirm-theme').disabled = false;
    showToast(`Thème: ${theme.left} ↔ ${theme.right}`, 'info');
}

/**
 * Valide le thème (prédéfini ou personnalisé) et génère la valeur cible secrète.
 */
export async function confirmTheme() {
    const leftText = document.getElementById('custom-theme-left').value.trim();
    const rightText = document.getElementById('custom-theme-right').value.trim();

    if (leftText || rightText) {
        if (!leftText || !rightText) {
            showToast('Remplis les deux pôles pour un thème personnalisé !', 'warning');
            return;
        }
        state.selectedTheme = { left: leftText, right: rightText, category: 'Personnalisé' };
    }

    if (!state.selectedTheme) {
        showToast('Choisis ou écris un thème !', 'warning');
        return;
    }

    try {
        const randomTarget = Math.floor(Math.random() * 101);
        await getRoomRef(state.roomCode).update({
            theme: state.selectedTheme,
            targetValue: randomTarget,
            hintWord: null,
            guessValue: null,
            status: 'placing'
        });
    } catch (error) {
        console.error('Erreur confirmation thème:', error);
        showToast('Erreur de synchronisation', 'error');
    }
}

/**
 * Attache les listeners de saisie pour les thèmes personnalisés.
 */
export function setupThemeInputListeners() {
    const checkCustomThemeInputs = () => {
        const leftValue = document.getElementById('custom-theme-left')?.value.trim();
        const rightValue = document.getElementById('custom-theme-right')?.value.trim();
        const hasText = Boolean(leftValue || rightValue);
        const confirmBtn = document.getElementById('btn-confirm-theme');
        if (confirmBtn) {
            confirmBtn.disabled = !hasText && !state.selectedTheme;
        }
        if (hasText) {
            document.querySelectorAll('.theme-option').forEach((o) => o.classList.remove('selected'));
            state.selectedTheme = null;
        }
    };

    document.getElementById('custom-theme-left')?.addEventListener('input', checkCustomThemeInputs);
    document.getElementById('custom-theme-right')?.addEventListener('input', checkCustomThemeInputs);
}

