# Implementation Plan: Coach IA, compte à rebours et sujets philosophiques

**Branch**: `012-coach-ia-chronometre-sujets` | **Date**: 2026-12-06 | **Spec**: [spec.md](./spec.md)

## Summary
Compte à rebours final de la Prise (son WAV embarqué via `useAudioPlayer`, Impact, chrono magenta) ; client Groq à `fetch` injectable (Whisper horodaté par mot + complétion `json_object`) ; analyseur Groq → coach → résultat, repli natif 10 s puis démonstration ; validation pure du JSON du coach et placement des piliers PREP sur les mots ; barème strict pur sur 100 ; feuille Coach en verre épais ouverte par « Coach » ; Onde « analyse » en pulsation douce ; 28 questions philosophiques (research R1–R8).

## Technical Context
**Language/Version**: TypeScript ~6.0, RN 0.88, Expo SDK 58 · **Primary Dependencies**: expo-audio (lecteur + enregistreur), expo-haptics, `fetch`/`FormData` natifs (aucune dépendance nouvelle) · **Storage**: N/A (coach non persisté) · **Testing**: Jest — `fetch` simulé, faux client Groq, logique pure (barème, coach, sujets, compte à rebours) · **Target Platform**: iOS (prioritaire), Android · **Project Type**: mobile-app · **Performance Goals**: Retour ≤ 3 s en ligne ; ≤ 12 s hors-ligne · **Constraints**: ≤ 12 mots (déclic ≤ 7) ; aucune clé versionnée ; enregistrement non perturbé · **Scale/Scope**: 4 modules purs, 3 services, 1 feuille, 3 écrans/composants touchés

## Constitution Check
| Principe | Statut |
|---|---|
| I. ≤ 12 mots — « Coach » (1 mot) + déclic ≤ 7 ⇒ Retour = 12 ; Prise inchangée ; texte long uniquement dans une feuille de verre à la demande | ✅ |
| II. Design system — `magenta`, `Glass level="thick"` via `SheetSurface`, typographie et espacements du thème ; aucune couleur littérale | ✅ |
| III. Quality gates — tests : barème, coach (validation, placement), client Groq (requêtes), analyseur (repli), compte à rebours, sujets, budget de mots | ✅ |
| IV. Zone du pouce — bouton « Coach » dans la rangée existante sous la Partition | ✅ |
| V. Animations UI thread — pulsation de l'Onde calculée dans le worklet existant (`useFrameCallback`) | ✅ |

Re-check post-design : ✅.

## Project Structure
```text
.env.example                              # EXPO_PUBLIC_GROQ_API_KEY=
assets/sounds/final.wav                   # signal des 10 s (~150 ms)
scripts/make-final-cue.js                 # génération reproductible du WAV
src/features/prise/clock.ts               # FINAL_SEC, inFinal, crossesFinal
src/features/prise/scoring.ts             # strictScore, fluency
src/features/prise/coach.ts               # Coach, coachMessages, parseCoach, partsFromCoach, applyCoach, prepSpans, fitsDeclic
src/features/prise/analysis.ts            # scoreOf ⇒ strictScore, declicOf (trop court, ≤ 7 mots), PriseResult.coach?
src/features/prise/transcript.ts          # buildResult : barème strict, SCORE_EMPTY = 0
src/features/today/topics.ts              # 28 questions
src/services/groq.ts                      # createGroqClient, withTimeout, whisperTokens
src/services/groqConfig.ts                # groqEnv, isGroqConfigured, loadGroq
src/services/groqAnalyzer.ts              # createGroqAnalyzer
src/services/analyzer.ts                  # AnalysisInput.topic?, level?
src/services/speechAnalyzer.ts            # ANALYSIS_TIMEOUT_MS = 10 000
src/services/speechSelection.ts           # groq ⇒ analyseur Groq (repli natif / démo)
src/services/ServicesProvider.tsx         # injection de loadGroq()
src/ui/ondeMath.ts, src/ui/Onde.tsx       # mode 'busy' (pulse)
src/screens/PriseScreen.tsx               # signal, chrono magenta, Onde busy
src/screens/RetourScreen.tsx              # bouton « Coach »
src/screens/CoachSheet.tsx                # feuille Coach
src/navigation/types.ts, RootRouter.tsx   # route Coach, topic/level ⇒ analyzer
__tests__/ scoring, coach, groq, groqAnalyzer, countdown (+ topics, priseWords, noSecrets, priseAnalysis, transcript, retour, prise, router)
```

## Complexity Tracking
| Choix | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Indices de mots numérotés envoyés au coach | Placer les piliers PREP dans la Partition | Citations textuelles : correspondance fragile (tics, ponctuation) |
| Barème à plafonds | « 85+ se mérite », prise courte / hors-sujet plafonnées | Somme pondérée seule : une prise courte et fluide resterait haute |
