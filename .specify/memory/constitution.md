# Constitution — Éloquence Atelier

## Core Principles

### I. Règle d'Or : Zero Text Overload (≤ 12 mots par écran)
- L'application doit impérativement respecter la règle : **au maximum 12 mots visibles simultanément par écran** (hors citation du sujet).
- Tout texte d'instruction, de consigne ou d'explication théorique est formellement interdit sur les écrans principaux.
- Le texte n'apparaît qu'à la demande et de manière éphémère : micro-bulles au toucher (2 secondes max), feuilles de verre coulissantes (Glass Sheet).

### II. Respect Absolu du Design System (DESIGN.md)
- Toutes les interfaces doivent correspondre STRICTEMENT à `design-reference/prise-prototype.html` et aux tokens de `DESIGN.md`.
- Interdiction totale d'inventer des couleurs hexadécimales ad-hoc ou d'utiliser des styles inline arbitraires.
- Seules les couleurs des thèmes Dark (*Obsidian Studio*) et Light (*Pure Atelier*) sont autorisées.
- Typographie : famille Outfit exclusive, chiffres à chasse fixe pour le chronomètre.
- Matérialité Liquid Glass : respect des 3 couches superposées (`BlurView`, `LinearGradient`, bordure spéculaire).

### III. Quality Gates & Tests Obligatoires (Non Négociable)
- AUCUNE tâche ne peut être marquée "Done" sans validation préalable :
  1. `npx tsc --noEmit` exécuté avec Exit Code 0 (zéro erreur de typage).
  2. Tests unitaires des algorithmes oratoires (détection des tics, chronomètre, parsing de la méthode PREP).
- L'agent a l'interdiction de prétendre avoir terminé sans avoir affiché la commande de vérification et son résultat vert au terminal.

### IV. Ergonomie Tactile & Zone du Pouce
- L'action principale de chaque écran est obligatoirement située dans les 40% inférieurs de l'écran.
- Navigation par capsule de verre flottante (Floating Glass Dock) à 2 onglets (*Aujourd'hui* et *Atelier*), s'escamotant en fondu lors de la prise de parole.
- Profil accessible via le Sceau vocal miniature dans l'en-tête ouvrant une feuille de verre modale.

### V. Performance & Animations Natives (60/120 fps)
- Toutes les animations (l'Onde sonore, l'Orbe de résonance, l'expansion des capsules PREP) doivent tourner sur le thread UI avec React Native Reanimated.
- Utilisation systématique des retours haptiques (`expo-haptics`) sur les points de contact clés.

## Governance
Cette constitution prévaut sur toute autre consigne de développement.
Aucun code ne peut être livré s'il viole l'un des principes ci-dessus.

**Version**: 1.0.0 | **Ratified**: 2026-10-27
