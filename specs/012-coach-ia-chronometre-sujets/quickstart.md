# Quickstart — 012

## Pré-requis
- `.env` (non versionné) : `EXPO_PUBLIC_GROQ_API_KEY=<clé>` ; redémarrer Metro avec `--clear` après modification.
- Le signal est un asset JS (servi par Metro) : aucun prebuild ; `npx expo start --clear`.

## Vérifications automatiques
```sh
npx tsc --noEmit   # 0 erreur
npm test           # tout vert
```

## Scénarios sur appareil
1. **10 s** : Prise de 60 s ; à 0:50 bip + vibration + chrono magenta ; réécoute sans coupure.
2. **Pause finale** : pause à 0:55, reprise ⇒ pas de second bip.
3. **Groq** : Prise de 30 s avec « euh », « du coup » ⇒ Retour ≤ 3 s, tics marqués, bouton « Coach ».
4. **Coach** : toucher « Coach » ⇒ feuille de verre : critique, éléments de réponse, version corrigée [Point]…, suggestions.
5. **Hors-ligne** : mode avion ⇒ Retour ≤ 12 s, pas de « Coach ».
6. **Sans clé** : vider la variable ⇒ comportement 011 (délai 10 s).
7. **Sévérité** : 15 s sur un sujet de 2 min ⇒ score ≤ 35 ; hors-sujet ⇒ ≤ 45.
8. **Sujets** : Aujourd'hui ⇒ « Doit-on tout pardonner ? » ; ↻ ⇒ suivante.
