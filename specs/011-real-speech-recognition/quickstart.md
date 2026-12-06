# Quickstart — 011

## Pré-requis
- Module natif ajouté : régénérer le projet iOS puis relancer.
  ```sh
  npx expo prebuild --platform ios --clean
  npx expo run:ios --device
  ```
- Accepter les permissions « Micro » et « Reconnaissance vocale ».

## Vérifications automatiques
```sh
npx tsc --noEmit   # 0 erreur
npm test           # tout vert
```

## Scénarios sur appareil
1. **Prénom seul** : Seuil, toucher l'Onde, dire « Camille » → « Bonjour, Camille. ».
2. **Phrase** : « Je m'appelle Déogratias » → « Bonjour, Déogratias. » (vérifier la reconnaissance du prénom rare).
3. **Silence** : toucher l'Onde, se taire 6 s → retour à « Quel est votre prénom ? ».
4. **Permission refusée** (Réglages → Prise → Reconnaissance vocale off) → « Autoriser le micro ».
5. **Prise réelle** : 20 s, dire « Du coup, euh, je pense que la lecture rend libre. Voilà. » → Partition avec ces mots, 3 repères, transcription identique.
6. **Pause** : marquer un silence de 2 s au milieu → silence visible dans la Partition.
7. **Prise muette** : Terminer sans parler → Partition vide, score 44.
8. **Durée** : prise de 2 min → Retour en moins de 15 s ; Onde au repos pendant l'analyse.
