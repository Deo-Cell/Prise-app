# Implementation Plan: Reconnaissance vocale réelle

**Branch**: `011-real-speech-recognition` | **Date**: 2026-10-30 | **Spec**: [spec.md](./spec.md)

## Summary
Moteur de reconnaissance du système (`expo-speech-recognition`) derrière un port `SpeechEngine` : écoute directe du prénom au Seuil (extraction pure du prénom, niveau de l'Onde fourni par le moteur), transcription du fichier de la Prise avec segments horodatés, relevé du niveau micro aligné sur l'enregistrement, tics réels fusionnés, Partition et score réels ; services de démonstration en repli (research R1–R9).

## Technical Context
**Language/Version**: TypeScript ~6.0, RN 0.88, Expo SDK 58 · **Primary Dependencies**: `expo-speech-recognition` 58.0.1 (nouveau, natif), expo-audio · **Storage**: N/A · **Testing**: Jest — faux moteur émetteur d'évènements, logique pure · **Target Platform**: iOS (prioritaire), Android (prénom ; Prise en repli) · **Project Type**: mobile-app · **Constraints**: aucun texte ajouté ; une seule capture micro à la fois ; issue ≤ 45 s · **Scale/Scope**: 3 modules purs, 4 services, 2 écrans touchés (contrôleur du Seuil, Prise)

## Constitution Check
| Principe | Statut |
|---|---|
| I. ≤ 12 mots — aucun texte ajouté ; attente signalée par l'Onde au repos | ✅ |
| II. Design system — énergie dans les bornes des barres existantes, aucun style nouveau | ✅ |
| III. Quality gates — tests des algorithmes oratoires : tics, prénom, transcription → Partition, score ; services avec faux moteur | ✅ |
| IV. Zone du pouce — inchangée | ✅ |
| V. Animations UI thread — niveau de l'Onde écrit dans la valeur partagée existante | ✅ |

Re-check post-design : ✅.

## Project Structure
```text
app.json                                  # plugin expo-speech-recognition (permissions FR)
jest.setup.ts                             # mock du module (indisponible)
src/features/seuil/firstName.ts           # extractFirstName
src/features/prise/tics.ts                # TIC_PHRASES, markTics
src/features/prise/transcript.ts          # mergeFinals, segmentsToTokens, buildResult
src/services/speechEngine.ts              # SpeechEngine, loadSpeechEngine
src/services/speechNameRecognizer.ts      # SpeechNameRecognizer
src/services/speechAnalyzer.ts            # transcribeFile, createSpeechAnalyzer
src/services/speechSelection.ts           # selectSpeechServices
src/services/nameRecognizer.ts            # NameResult 'denied', capturesAudio
src/services/analyzer.ts                  # AnalysisInput.envelope
src/services/mic.ts                       # envelope()
src/services/ServicesProvider.tsx         # injection
src/screens/seuil/useSeuilController.tsx  # capture unique, denied ⇒ MIC_DENIED
src/screens/PriseScreen.tsx               # envelope, Onde au repos pendant l'analyse
src/navigation/RootRouter.tsx             # envelope ⇒ analyzer
__tests__/ firstName, tics, transcript, speechNameRecognizer, speechAnalyzer, speechSelection (+ seuil/prise existants)
```

## Complexity Tracking
| Choix | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Port `SpeechEngine` + chargement paresseux | Tests Jest et environnements sans module natif | Import direct : plantage hors build natif |
| `mergeFinals` heuristique | Résultats finaux en morceaux selon l'OS | Garder le dernier : perte de texte sur longues prises |
