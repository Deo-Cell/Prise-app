# Implementation Plan: Critères obligatoires — compte, 5 états, sécurité, E2E

**Branch**: `013-obligatoires-compte-etats-securite` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

## Summary
Suppression de compte (RPC `delete_own_account` + `AuthService.deleteAccount` + `PracticeRepository.reset` + `Store.clearAccount`) orchestrée par `RootRouter` ; états Chargement / Vide / Erreur / Hors-ligne via un hook `useLoad` (`loading | error | ready`), des squelettes de verre, une carte vide, une carte d'erreur « Réessayer » et une pastille « Hors ligne » alimentée par un `SyncStatus` publié par `SupabasePracticeRepository` ; Edge Function `groq-coach` (gestionnaire pur `handler.ts` testé en Jest + point d'entrée Deno) et client Groq en mode proxy (jeton de session) ; script `verify-rls.mjs` ; `SECURITY.md` ; flux Maestro et test Jest E2E (research R1–R8).

## Technical Context
**Language/Version**: TypeScript ~6.0, RN 0.88, Expo SDK 58 ; Deno (Edge Function) · **Primary Dependencies**: `@supabase/supabase-js` (RPC, script RLS), Reanimated (pulsation des squelettes), `Alert` RN ; aucune dépendance nouvelle · **Storage**: SecureStore (purge par clés connues) ; Postgres Supabase (RPC, RLS) · **Testing**: Jest (+ environnement `node` pour le gestionnaire du proxy) ; Maestro (appareil) · **Target Platform**: iOS prioritaire, Android · **Project Type**: mobile-app + fonctions serveur · **Performance Goals**: Seuil ≤ 3 s après suppression ; pastille retirée ≤ 20 s · **Constraints**: ≤ 12 mots (Aujourd'hui 10 hors ligne) ; aucune couleur littérale ; aucun secret versionné · **Scale/Scope**: 1 migration, 1 fonction, 1 script, 4 composants UI, 6 écrans/services touchés

## Constitution Check
| Principe | Statut |
|---|---|
| I. ≤ 12 mots — Aujourd'hui : 8 + « Hors ligne » = 10 ; erreur : 8 − 4 (molettes masquées) + 3 = 7 ; Profil et Atelier sont des écrans exemptés (feuille à la demande / 007 Q1) | ✅ |
| II. Design system — `Glass`, `t.magenta`, `t.ink2`, typographie du thème ; nouveaux tokens dans `theme.ts` ; aucune couleur littérale | ✅ |
| III. Quality gates — tests : suppression (auth, purge, routeur), états (Atelier, Aujourd'hui, Profil, Prise), statut de synchro, proxy, migration, budget de mots, E2E | ✅ |
| IV. Zone du pouce — « Réessayer » et « Supprimer le compte » dans la moitié basse ; pastille dans l'en-tête (information, pas action) | ✅ |
| V. Animations UI thread — pulsation des squelettes en Reanimated (`withRepeat`), désactivée par « Réduire les animations » | ✅ |

Re-check post-design : ✅.

## Project Structure
```text
supabase/migrations/20261206000000_delete_account.sql   # RPC delete_own_account
supabase/functions/groq-coach/handler.ts                # gestionnaire pur (Request ⇒ Response), testé
supabase/functions/groq-coach/index.ts                  # Deno.serve(createGroqProxy(...)) — exclu de tsc
scripts/verify-rls.mjs                                  # preuve RLS A/B
SECURITY.md                                             # checklist sécurité
.maestro/parcours-principal.yaml                        # E2E appareil
tsconfig.json                                           # exclut supabase/functions/**/index.ts
src/services/auth.ts, supabaseAuth.ts                   # deleteAccount()
src/services/store.ts                                   # clearAccount()
src/services/practice.ts                                # reset() (local)
src/services/syncedPractice.ts                          # reset(), statut hors ligne
src/services/sessionPractice.ts                         # reset() (compte + appareil + prise.uid), sync()
src/services/syncStatus.ts                              # SyncStatus, useOffline
src/services/groq.ts, groqConfig.ts                     # en-têtes dynamiques, mode proxy
src/services/ServicesProvider.tsx                       # sync, proxy, RPC
src/navigation/session.tsx, RootRouter.tsx              # deleteAccount, PriseRoute en erreur
src/navigation/AppTabs.tsx                              # AtelierRoute : useLoad
src/features/states/copy.ts, useLoad.ts                 # textes et cycle de chargement
src/ui/Skeleton.tsx, StateCard.tsx, OfflinePill.tsx     # squelette, carte vide/erreur, pastille
src/screens/TodayScreen.tsx, AtelierScreen.tsx, ProfileSheet.tsx
__tests__/ deleteAccount, loadStates, syncStatus, groqProxy, deleteMigration, e2e (+ syncedPractice, sessionPractice, todayWords, groq, supabaseAuth, rootRouter)
```

## Complexity Tracking
| Choix | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Gestionnaire du proxy séparé de `index.ts` | testable en Jest et vérifié par tsc | tout dans `index.ts` : Deno non typé par tsc, non testable |
| Statut de synchro observable | la pastille doit disparaître sans rechargement d'écran | sondage depuis l'écran : couplage au dépôt et rendus inutiles |
