# Implementation Plan: Persistance de la pratique dans le compte (Supabase)

**Branch**: `010-supabase-practice-persistence` | **Date**: 2026-10-30 | **Spec**: [spec.md](./spec.md)

## Summary
Dépôt de pratique « local d'abord » par compte : copie SecureStore lue instantanément, écritures envoyées à Supabase en arrière-plan avec domaines en attente persistés, tirage au démarrage (attente ≤ 5 s sur appareil vierge). Un dépôt de session choisit à chaque appel le compte connecté ou le stockage démo. Série et minutes mises à jour à la fin de prise (research R1–R9).

## Technical Context
**Language/Version**: TypeScript ~6.0, RN 0.88, Expo SDK 58 · **Primary Dependencies**: `@supabase/supabase-js` 2.x (déjà installé), `expo-secure-store` · **Storage**: Supabase Postgres (RLS) + SecureStore · **Testing**: Jest (faux distant en mémoire, faux client PostgREST) · **Target Platform**: iOS / Android · **Project Type**: mobile-app · **Constraints**: aucun écran n'attend le réseau ; aucune clé versionnée ; aucun texte ajouté · **Scale/Scope**: 4 tables, 5 modules services, 0 écran modifié visuellement

## Constitution Check
| Principe | Statut |
|---|---|
| I. ≤ 12 mots — aucun texte ajouté (FR-017) | ✅ |
| II. Design system — aucun style touché | ✅ |
| III. Quality gates — tests purs (statistiques, lignes), dépôt synchronisé, sélection de session, client distant ; tsc 0 | ✅ |
| IV / V — inchangés ; aucune attente réseau sur le thread JS des écrans | ✅ |

Re-check post-design : ✅ (aucune violation).

## Project Structure
```text
supabase/migrations/20261030000000_practice.sql  # tables + RLS
src/services/id.ts                 # newId (UUID v4)
src/services/practice.ts           # createLocalPractice, DEMO_SEED/FRESH_SEED, recordDay, addSpoken
src/services/practiceRows.ts       # domaine ⇄ lignes, validation
src/services/practiceRemote.ts     # PracticeRemote + supabaseRemote
src/services/syncedPractice.ts     # SupabasePracticeRepository
src/services/sessionPractice.ts    # createSessionPractice, supabaseUserId
src/services/ServicesProvider.tsx  # injection
src/features/atelier/memory.ts     # PastPrise + id, durationSec, tics
src/features/atelier/stations.ts   # FRESH_PROGRESS
src/features/today/profileStats.ts # formatAnalysed (minutes fractionnaires)
src/navigation/RootRouter.tsx      # payload de fin de prise
__tests__/ practice, practiceRows, syncedPractice, sessionPractice, supabaseRemote, profileStats
```

## Complexity Tracking
| Choix | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| File série + domaines en attente | Hors-ligne sans perte ni écrasement (FR-009/FR-010) | Écriture distante attendue : Retour bloqué hors ligne |
| Dépôt de session résolu à chaque appel | Bascule connexion/déconnexion sans recréer le contexte | Recréer le provider : re-montage de toute l'app |
