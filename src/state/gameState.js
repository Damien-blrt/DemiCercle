// =============================================================================
// gameState.js — État global de l'application
// =============================================================================

export const state = {
    roomCode: null,
    playerRole: null,     // "playerA" ou "playerB"
    playerName: null,
    currentScreen: 'screen-home',
    mode: 'semicircle',   // "semicircle" (Demi-Cercle) ou "color" (Devine la couleur)
    selectedValue: null,  // Valeur sélectionnée sur le demi-cercle (0-100)
    selectedTheme: null,  // Thème sélectionné { left, right, category }
    selectedCategory: 'Toutes',
    // État spécifique au mode "Devine la couleur"
    cardIndices: [],      // 4 cases de la carte tirée
    selectedCell: null,   // Case sélectionnée (cible ou pion) selon la phase
    pawn1Index: null,     // Premier pion posé par le Devin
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
    state.cardIndices = [];
    state.selectedCell = null;
    state.pawn1Index = null;
}

