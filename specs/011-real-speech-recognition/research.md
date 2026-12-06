# Research — 011 Reconnaissance vocale réelle

## R1 — Moteur
- **Decision** : `expo-speech-recognition` 58.0.1 (aligné SDK 58, installé par `npx expo install`), plugin de configuration avec textes de permission français. iOS : `SFSpeechRecognizer` (sur l'appareil si possible), Android : `SpeechRecognizer`.
- **Rationale** : seul module Expo maintenu couvrant écoute directe, transcription de fichier (`audioSource.uri`), segments horodatés et niveau (`volumechange`).
- **Alternatives** : service distant (Whisper / API) — coût, réseau, données vocales hors appareil ; rejeté pour cette étape.

## R2 — Port `SpeechEngine`
- **Decision** : `SpeechEngine = Pick<typeof ExpoSpeechRecognitionModule, 'start' | 'stop' | 'abort' | 'requestPermissionsAsync' | 'addListener' | 'supportsOnDeviceRecognition' | 'isRecognitionAvailable'>` ; `loadSpeechEngine()` charge le module paresseusement (try/catch) et renvoie `null` s'il est absent ou indisponible.
- **Rationale** : services testables avec un faux moteur émetteur d'évènements ; Jest et Expo Go sans module natif ⇒ repli.

## R3 — Prénom : écoute directe
- **Decision** : `SpeechNameRecognizer.listen` : permission (refus ⇒ `denied`), `start({ lang: 'fr-FR', interimResults: true, continuous: false, requiresOnDeviceRecognition, volumeChangeEventOptions: { enabled, intervalMillis: 50 } })`. Le dernier transcript intermédiaire est conservé ; arrêt (`stop`) 900 ms après le dernier résultat ou 5 s après le premier ; abandon (`abort`) à 6 s sans résultat. Fin (`end`) ⇒ `extractFirstName`. `volumechange` (−2…10) ⇒ niveau 0–1 de l'Onde.
- **Capture** : `capturesAudio = true` ⇒ le contrôleur du Seuil ne démarre pas l'enregistreur expo-audio (une seule capture micro).
- **Résultat** : `NameResult` gagne `{ kind: 'denied' }` ⇒ évènement `MIC_DENIED` existant.

## R4 — Prise : transcription du fichier
- **Decision** : après `mic.stop()`, `start({ lang: 'fr-FR', audioSource: { uri }, continuous: true, interimResults: false, addsPunctuation: false, contextualStrings: TIC_PHRASES, requiresOnDeviceRecognition })`. Résultats finaux collectés jusqu'à `end` ; `error` `no-speech` / `nomatch` ⇒ transcription vide ; autre erreur ⇒ échec. Délai 45 s ⇒ `abort`, mots déjà reçus ou échec.
- **Morceaux** : `mergeFinals` — un morceau dont le texte prolonge le précédent le remplace (cumulatif) ; sinon il est ajouté, décalé de la fin du précédent si ses temps repartent de zéro.
- **Repli** : échec ⇒ `demoAnalyzer` (demande explicite) ; pas d'URI ⇒ démo.

## R5 — Sur l'appareil puis standard
- **Decision** : `requiresOnDeviceRecognition = engine.supportsOnDeviceRecognition()` ; une erreur avant tout résultat (`language-not-supported`, `service-not-allowed`, `network`…) avec cette contrainte ⇒ une seconde tentative sans.

## R6 — Relevé de niveau
- **Decision** : `MicLevel.envelope()` : échantillons `{ t: durationMillis / 1000, v }` relevés par le minuteur de niveau existant tant que `getStatus().isRecording` ; le temps est celui de l'enregistrement (pauses exclues). `PriseOutcome.envelope` ⇒ `AnalysisInput.envelope`.
- **Énergie** : `8 + round(niveau moyen × 34)` (bornes des barres démo 8–42) ; sans échantillon : 20.

## R7 — Tics
- **Decision** : normalisation (minuscules, `’`→`'`, ponctuation retirée) ; correspondance la plus longue d'abord sur 3, 2, 1 mots ; « genre » exclu si suivi de « de » / « d' » ; mots d'une expression fusionnés en un mot (texte d'origine joint, début du premier, fin du dernier).

## R8 — Partition réelle
- **Decision** : `buildResult({ segments, envelope, elapsedSec, durationSec })` pur : segments → mots (un segment multi-mots est réparti), fusion des tics, silences (écart ≥ 1 s), énergie, bandes PREP par temps (18/24/38/20 % de `spokenSec`, mot rangé par son milieu), `present = frac ≥ PREP_NEED[i] && bande non vide`, `strength = clamp(couverture parlée de la bande, 0,2, 1)` ; bande vide ⇒ `first = last + 1` (part nulle, filtrée par `band`). `spokenSec = max(elapsedSec, fin du dernier mot)`. Aucun mot ⇒ score 44.
- **Segments absents** (Android) : mots du transcript répartis uniformément sur `elapsedSec`.

## R9 — Attente de l'analyse
- **Decision** : `PriseScreen` passe l'Onde en mode `idle` dès « Terminer » (état `finished`) ; pas de texte.
