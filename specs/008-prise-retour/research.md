# Research — 008 Prise et Retour

## R1 — Enregistrement et niveau
- **Decision** : étendre le port `MicLevel` (src/services/mic.ts) : `pause()`, `resume()`, `stop(): Promise<string | null>` (URI du fichier). Préréglage `HIGH_QUALITY` + metering (le fichier est désormais réécouté). Le Seuil ignore l'URI.
- **Rationale** : un seul enregistreur partagé (expo-audio `useAudioRecorder`), déjà mocké en test.

## R2 — Analyse (port + démo)
- **Decision** : port `SpeechAnalyzer.analyze({ elapsedSec, durationSec }) → PriseResult`. Implémentation `demoAnalyzer` = prototype : `tokens` (62), `fillerIdx` [10, 27, 42], `segs` (a/b/need/str) ; mots retenus `cut = max(8, round(frac × 62))`, `frac = min(1, elapsed / durée)` ; horodatage linéaire sur la durée parlée ; énergie `8 + round(|sin(1,7 i) × sin(0,53 i + 1)| × 34)`, silence « · » = 2 ; tics = fillers dans `cut`. `scoreOf`, `declicOf` = `makeRes`.
- **Alternatives** : `expo-speech-recognition` + appel LLM (DESIGN.md) — non installés, hors périmètre ; consigné en hypothèse.

## R3 — Navigation
- Routes racine : `Prise` (`fullScreenModal`, sans geste), `Retour` (`fullScreenModal`, params `{ prise, result, uri }`), `Prep` et `Transcript` (`formSheet`). Prise → `replace('Retour')` ; « Reprendre » → `replace('Prise', même params)` ; « → » → `goBack()` (retour à l'onglet d'origine) + sujet suivant si la prise venait du sujet du jour. « Essayer · 60 s » → `navigate('Prise', défi structure #1)`.
- Aujourd'hui relit le sujet au focus (`useFocusEffect`) pour refléter le sujet suivant.

## R4 — Réécoute
- `usePlayback(uri, totalSec)` : expo-audio `useAudioPlayer` + `useAudioPlayerStatus` ; position = `currentTime / duration` ; lecture d'un intervalle `[from, to]` (seek puis arrêt à `to`). Sans URI : indisponible.

## R5 — Fin de prise (bookkeeping)
- `PracticeRepository` += `addHistory(p)`, `markDone(date)`, `getPrepSeen()/setPrepSeen()`. À la fin : Mémoire (date du jour, sujet, score, graine = score + secondes), jour fait (Sceau 100 %), défi coché (déplacé depuis le « Terminer » 007).

## R6 — Rendu
- Prise : sujet 17 `ink2` centré (max 300), Onde 200 `live`, chrono `displayTimer`, sous-titre 15 `ink2`, points 8 + lettre 11 (allumé = magenta + halo), Pause rond 60 verre (2 barres 4 × 18 / triangle), « Terminer » pilule.
- Retour : sujet 15 1 ligne, score `displayScore` + « /100 » 20 `ink2`, déclic 23/500, capsules 56 rayon 28 (présent : dégradé violet→magenta à `force × 0,55` sombre / `× 0,35` clair ; absent : bordure 1,5 magenta + pulsation 1,8 s), « ? » 56 + anneau pulsant, bulle verre épais rayon 18 2,2 s ; Partition carte verre rayon 32 padding 18 ; actions « Reprendre » pilule + « → » rond 60.
- Couleurs de répartition PREP : oklch(0.64 0.22 300/316/332/348) → `#A361FB`, `#BE55E4`, `#D34AC6`, `#E440A3`, alpha .55/.67/.79/.91.
