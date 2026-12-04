// =============================================================================
// gameState.js — État global de l'application
// =============================================================================

export const state = {
    roomCode: null,
    playerRole: null,     // "playerA" ou "playerB"
    playerName: null,
    currentScreen: 'screen-home',
    selectedValue: null,  // Valeur sélectionnée sur le demi-cercle (0-100)
    selectedTheme: null,  // Thème sélectionné { left, right, category }
    selectedCategory: 'Toutes',
    listeners: [],        // Listeners Firebase actifs à nettoyer
    presenceCleanup: null // Fonction de nettoyage de la présence Firebase
};

/**
 * Réinitialise les données de session et de partie dans l'état global.
 */
export function resetSessionState() {
    state.roomCode = null;
    state.playerRole = null;
    state.playerName = null;
    state.selectedValue = null;
    state.selectedTheme = null;
}

