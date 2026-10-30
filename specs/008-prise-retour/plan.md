# Implementation Plan: Écran Prise en direct et écran Retour

**Branch**: `008-prise-retour` | **Date**: 2026-10-30 | **Spec**: [spec.md](./spec.md)

## Summary
Prise réelle (enregistrement expo-audio avec metering, Onde live, chrono, points PREP, pause, fin auto) puis Retour (score, déclic, capsules + bulles, feuille Méthode PREP, Partition avec réécoute réelle, repères de tics, karaoké, feuille Transcription, Reprendre / Sujet suivant). Analyse via un port `SpeechAnalyzer` à implémentation de démonstration fidèle au prototype (research R2).

## Technical Context
**Language/Version**: TypeScript ~6.0 strict, React 19.3, RN 0.88, Expo SDK 58
**Primary Dependencies**: existants — expo-audio (enregistrement, metering, lecture), Reanimated, Skia (Onde), React Navigation (modales, feuilles)
**Storage**: SecureStore (`prise.history`, `prise.stats`, `prise.prepSeen`) ; fichier audio local de l'enregistreur
**Testing**: Jest + RNTL ; logique pure ; flux via `rootRouter`
**Target Platform**: iOS (development build pour micro/lecture), Android fonctionnel
**Project Type**: mobile-app
**Performance Goals**: Onde 60/120 fps (UI thread) ; lecture < 300 ms
**Constraints**: jetons uniquement ; ≤ 12 mots (FR-019) ; aucun envoi réseau de la voix
**Scale/Scope**: 3 modules purs, 1 service, 4 écrans/feuilles, 3 composants, extensions mic/practice

## Constitution Check
| Principe | Évaluation | Statut |
|---|---|---|
| I. ≤ 12 mots | Prise ≤ 12 hors sujet ; Retour ≤ 12 hors sujet et karaoké (citation) ; feuilles volontaires. | ✅ |
| II. Design system | Tailles, couleurs (répartition PREP en jetons), verre, typo `displayTimer` / `displayScore`. | ✅ |
| III. Quality gates | Tests : score/déclic exhaustifs, horloge, points, partition, dépôt, flux Prise → Retour. | ✅ |
| IV. Pouce | Pause/Terminer et Reprendre/→ en bas. | ✅ |
| V. Natif + haptique | Onde/pulsations sur UI thread ; haptiques FR-020. | ✅ |

## Project Structure
```text
src/features/prise/{clock,analysis,partition}.ts   # NOUVEAUX (purs)
src/services/analyzer.ts                           # NOUVEAU (port + démo)
src/services/mic.ts                                # pause/resume/stop→uri
src/services/practice.ts (+ test-utils)            # addHistory, markDone, prepSeen
src/services/ServicesProvider.tsx                  # analyzer
src/screens/PriseScreen.tsx                        # NOUVEAU (remplace PrisePlaceholder)
src/screens/RetourScreen.tsx                       # NOUVEAU
src/screens/PrepSheet.tsx, TranscriptSheet.tsx     # NOUVEAUX
src/ui/PrepCapsules.tsx, Partition.tsx             # NOUVEAUX
src/ui/usePlayback.ts                              # NOUVEAU
src/navigation/{types,RootRouter}.ts(x)            # routes Retour/Prep/Transcript
src/screens/TodayScreen.tsx                        # sujet relu au focus
__tests__/ priseClock, priseAnalysis, partition, priseScreen, retourScreen (+ rootRouter, practice)
```

## Complexity Tracking
| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Analyse de démonstration | Reconnaissance vocale + LLM absents du projet | Bloquer la feature : l'utilisateur veut l'écran complet maintenant ; port remplaçable |
