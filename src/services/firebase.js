// =============================================================================
// firebase.js — Configuration Firebase Realtime Database et helpers
// =============================================================================

const firebaseConfig = {
    apiKey: "AIzaSyDQjCL6eO8tkmWRHS_UcAf9AQLh12hjm0U",
    authDomain: "demicercle-db.firebaseapp.com",
    databaseURL: "https://demicercle-db-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "demicercle-db",
    storageBucket: "demicercle-db.firebasestorage.app",
    messagingSenderId: "684352788522",
    appId: "1:684352788522:web:b5cd50113fc84931938b53",
    measurementId: "G-FL814PNBKK"
};

let database = null;

try {
    firebase.initializeApp(firebaseConfig);
    database = firebase.database();
    console.log("✅ Firebase initialisé avec succès");
} catch (error) {
    console.error("❌ Erreur d'initialisation Firebase:", error);
}

/**
 * Retourne l'instance Firebase Realtime Database.
 * @returns {firebase.database.Database|null}
 */
export function getDatabase() {
    return database;
}

/**
 * Retourne le timestamp serveur Firebase.
 * @returns {object}
 */
export function getServerTimestamp() {
    return firebase.database.ServerValue.TIMESTAMP;
}

/**
 * Référence à une salle dans la base de données.
 * @param {string} roomCode - Code de la salle
 * @returns {firebase.database.Reference}
 */
export function getRoomRef(roomCode) {
    return database.ref(`rooms/${roomCode}`);
}

/**
 * Référence à un joueur dans une salle.
 * @param {string} roomCode - Code de la salle
 * @param {string} playerRole - "playerA" ou "playerB"
 * @returns {firebase.database.Reference}
 */
export function getPlayerRef(roomCode, playerRole) {
    return database.ref(`rooms/${roomCode}/players/${playerRole}`);
}

/**
 * Configure la détection de présence pour un joueur.
 * Marque le joueur comme déconnecté quand il quitte la page.
 * @param {string} roomCode - Code de la salle
 * @param {string} playerRole - "playerA" ou "playerB"
 * @returns {Function} Fonction de nettoyage à appeler en quittant la salle
 */
export function setupPresence(roomCode, playerRole) {
    const playerRef = getPlayerRef(roomCode, playerRole);
    const connectedRef = database.ref('.info/connected');

    const onConnected = (snap) => {
        if (snap.val() === true) {
            playerRef.update({
                connected: true,
                lastSeen: getServerTimestamp()
            });

            playerRef.onDisconnect().update({
                connected: false,
                lastSeen: getServerTimestamp()
            });
        }
    };

    connectedRef.on('value', onConnected);

    const heartbeatId = setInterval(() => {
        playerRef.update({ lastSeen: getServerTimestamp() });
    }, 30000);

    return () => {
        connectedRef.off('value', onConnected);
        clearInterval(heartbeatId);
    };
}

/**
 * Génère un code de salle aléatoire de 6 caractères (sans caractères ambigus).
 * @returns {string} Code alphanumérique majuscule
 */
export function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

