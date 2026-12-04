# 🎯 Demi-Cercle — Le Jeu de Devinettes

Jeu multijoueur en temps réel pour 2 joueurs. Deux modes au choix :

- **🎯 Demi-Cercle** — Devinez la position de votre adversaire sur un demi-cercle !
- **🎨 Devine la couleur** — Faites deviner une teinte secrète avec deux indices (inspiré de *Hues and Cues*).

## 🎮 Comment jouer

### Mode Demi-Cercle

1. **Joueur A** crée une partie et partage le code de 6 caractères
2. **Joueur B** rejoint avec ce code
3. Le **Répondant** choisit un thème et place secrètement son curseur (0-100)
4. Le **Devin** essaie de deviner la position
5. **Révélation** : découvrez l'écart et gagnez des points !
6. Les rôles s'inversent à chaque manche

### Mode Devine la couleur

1. Le **Meneur** pioche une carte de 4 teintes et en choisit secrètement une (repérée par sa case sur le plateau)
2. Il donne un **indice d'un seul mot** (ex : « pomme », « lagon »)
3. Le **Devin** place un **1er pion** sur la case correspondante
4. Le Meneur donne un **second indice (2 mots max)** et le Devin pose un **2nd pion**
5. **Révélation animée** : des cadres (3×3, 5×5, 7×7) tombent du ciel en rebondissant autour de la cible
6. Chacun marque des points selon la proximité des pions (3×3 → 3 pts, 5×5 → 2 pts, 7×7 → 1 pt)
7. Les rôles s'inversent à chaque manche

### Barème des points (Demi-Cercle)

| Écart | Points |
|-------|--------|
| 0 à 5 | 🟢 100 points |
| 6 à 10 | 🔵 75 points |
| 11 à 20 | 🟡 50 points |
| 21 à 30 | 🟠 25 points |
| 31+ | 🔴 0 point |


## 📁 Structure des fichiers

```
DemiCercle/
├── index.html                  → Structure HTML (SPA avec sections)
├── style.css                   → Design dark mode, glassmorphism, animations
├── src/
│   ├── main.js                 → Point d'entrée & liaison des événements UI
│   ├── data/
│   │   ├── themes.js           → Bibliothèque de thèmes et catégories
│   │   └── colors.js           → Palette de 48 teintes, plateau et tirage de cartes
│   ├── state/
│   │   └── gameState.js        → État global de la partie (mode inclus)
│   ├── services/
│   │   ├── firebase.js         → Configuration Firebase, refs et présence
│   │   └── session.js          → Persistance et restauration de session
│   ├── ui/
│   │   ├── feedback.js         → Toasts, copie du code salle et confettis
│   │   ├── screens.js          → Navigation entre écrans et en-têtes
│   │   ├── semicircle.js       → Géométrie, rendu et interaction SVG
│   │   └── colorBoard.js       → Plateau de couleurs, pions et animation des cadres
│   ├── utils/
│   │   ├── scoring.js          → Calcul des points et validation d'indice (Demi-Cercle)
│   │   └── colorScoring.js     → Cadres de proximité et points (Devine la couleur)
│   └── features/
│       ├── room.js             → Création/connexion de salle et sync temps réel
│       ├── themeSelector.js    → Filtrage, tirage et validation des thèmes
│       ├── gameplay.js         → Envoi d'indice, devinette et manches (Demi-Cercle)
│       ├── colorGame.js        → Machine à états du mode Devine la couleur
│       └── results.js          → Écran de révélation et scores finaux
└── README.md                   → Ce fichier
```

## 🛠️ Technologies

- **HTML5 / CSS3 / JavaScript ES6+** — Aucun framework
- **Firebase Realtime Database** — Synchronisation temps réel
- **SVG** — Demi-cercle interactif
- **CSS Glassmorphism** — Design moderne
- **Google Fonts** — Outfit + Inter

## 📝 Licence

MIT — Utilisez et modifiez librement !
