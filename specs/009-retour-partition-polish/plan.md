# Implementation Plan: Finitions du Retour

**Branch**: `009-retour-partition-polish` | **Date**: 2026-10-30 | **Spec**: [spec.md](./spec.md)

## Summary
Transcription de démonstration toujours complète (onde dense, tics visibles) ; hauteur de ligne ≥ hauteur réelle d'Outfit pour les grands chiffres et les lettres PREP (research R1–R3).

## Technical Context
**Language/Version**: TypeScript ~6.0, RN 0.88, Expo SDK 58 · **Primary Dependencies**: inchangées · **Storage**: N/A · **Testing**: Jest + RNTL · **Target Platform**: iOS / Android · **Project Type**: mobile-app · **Constraints**: jetons uniquement · **Scale/Scope**: 1 module pur, 3 composants, 2 jetons

## Constitution Check
| Principe | Statut |
|---|---|
| I. ≤ 12 mots — inchangé | ✅ |
| II. Design system — écart justifié : interligne des grands chiffres 1,3 au lieu de 0,9 / 1,0 (rognage iOS) | ⚠️ justifié |
| III. Quality gates — tests densité/tics, interlignes | ✅ |
| IV / V — inchangés | ✅ |

## Project Structure
```text
src/theme/theme.ts               # fontHeight, glyphLine
src/features/prise/analysis.ts   # transcription complète
src/ui/PrepCapsules.tsx          # lettres centrées
src/screens/PrepSheet.tsx        # pastilles centrées
__tests__/ priseAnalysis, partition, theme, retourScreen (mis à jour)
```

## Complexity Tracking
| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Interligne des grands chiffres ≠ DESIGN.md | Police 1,26 em : iOS rogne en deçà | Garder 0,9 : chiffres coupés |
