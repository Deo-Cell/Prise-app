# Quickstart — 010

## Pré-requis
- `.env` (non versionné) avec `EXPO_PUBLIC_SUPABASE_URL` et `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
- Migration appliquée : SQL Editor du projet Supabase → coller `supabase/migrations/20261030000000_practice.sql` → Run (ou `supabase db push`).

## Vérifications automatiques
```sh
npx tsc --noEmit   # 0 erreur
npm test           # tout vert
```

## Scénarios sur appareil
1. **Compte neuf** : se connecter avec un nouvel e-mail → Profil « 0 j », « 0 h 00 », « — » ; Atelier : Souffle seule, pas de Mémoire.
2. **Fin de prise** : terminer une prise de ~12 s → Retour immédiat ; Aujourd'hui : Sceau plein ; Atelier : carte « Aujourd’hui » ; Profil : 1 j. Table `prises` : 1 ligne ; `user_stats.done_dates` contient la date.
3. **Réglages** : passer à 3:00 niveau 4, couper le coach → lignes `user_settings` à jour.
4. **Hors ligne** : mode avion, terminer une prise → Retour immédiat ; réseau rétabli, relancer l'app → nouvelle ligne `prises`, sans doublon.
5. **Second appareil** (ou suppression/réinstallation) : se connecter au même compte → mêmes données (attente ≤ 5 s).
6. **Démo** : sans `.env`, comportement 002–009 (valeurs du prototype).
