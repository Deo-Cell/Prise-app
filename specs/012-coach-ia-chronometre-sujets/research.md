# Research — 012

## R1 — Signal des 10 dernières secondes
- **Decision**: WAV mono 16 bits 44,1 kHz, ~150 ms (sinus 1 046 Hz, attaque 5 ms, décroissance exponentielle), généré par `scripts/make-final-cue.js` et joué par `useAudioPlayer(require(...))` ; déclenché quand le restant franchit 10 s (`crossesFinal(prev, next, duration)`), une seule fois (ref) ; `haptic.impact()` ; chrono `t.magenta` tant que `inFinal`.
- **Rationale**: expo-audio est déjà la pile audio ; un fichier embarqué évite toute synthèse ; avec `allowsRecording: true` (catégorie iOS *PlayAndRecord*), un lecteur supplémentaire ne coupe pas l'enregistreur.
- **Alternatives**: `expo-av` (déprécié) ; synthèse Web Audio (`../app/src/services/sounds.ts`) — indisponible en RN ; bip chaque seconde — trop intrusif.
- **À vérifier sur appareil**: niveau de sortie (le mode enregistrement peut router vers l'écouteur).

## R2 — Transcription Groq Whisper
- **Decision**: `POST {base}/audio/transcriptions` multipart : `file` = `{ uri, name: 'prise.m4a', type: 'audio/m4a' }`, `model=whisper-large-v3-turbo`, `language=fr`, `response_format=verbose_json`, `timestamp_granularities[]=word`, `temperature=0`, prompt : « Euh, heu, alors… en fait, du coup, genre, voilà. Transcription exacte avec toutes les hésitations. ». Délai 8 s (`AbortController`).
- **Rationale**: un prompt *rédigé comme le texte attendu* (tics inclus) incite Whisper à les garder ; horodatage par mot ⇒ Partition exacte.
- **Hallucinations sur silence**: « Sous-titres réalisés par la communauté d'Amara.org », « Merci d'avoir regardé » ⇒ transcription vide.

## R3 — Repli
- **Decision**: chaîne `Groq → transcription système (10 s) → démonstration`. Sans clé : système puis démo (011). Toute erreur Groq (réseau, 4xx/5xx, délai, JSON) ⇒ repli silencieux.

## R4 — Coach LLM
- **Decision**: `POST {base}/chat/completions`, `model=openai/gpt-oss-120b`, `reasoning_effort=low`, `temperature=0.3`, `response_format={type:'json_object'}`, délai 10 s. Message système : rôle de coach exigeant, échelle de niveau, schéma JSON strict, règles (pertinence, profondeur, déclic ≤ 7 mots, version corrigée balisée). Message utilisateur : sujet, durées, niveau, mots numérotés `0:Le 1:jour …`.
- **Rationale**: `llama-3.3-70b-versatile` a été retiré par Groq (404 `model_not_found`, déc. 2026) ; `gpt-oss-120b` avec raisonnement bref répond en ~1,7 s (mesuré) ; constante modifiable.
- **Validation**: `parseCoach` borne/convertit tout (nombres 0–1, chaînes rognées, listes tronquées) ; 4 piliers obligatoires, sinon `null`.

## R5 — Placement des piliers
- **Decision**: `partsFromCoach(words, pillars)` : indice de mot parlé ⇒ indice dans `words` (silences inclus) ; débuts rendus croissants ; premier pilier présent étendu au mot 0 ; chaque présent va jusqu'au début du présent suivant − 1 ; absent ⇒ part vide `last = first − 1`.

## R6 — Barème strict
- **Decision**: contenu 40 + structure 25 + fluidité 20 + complétude 15, puis plafonds (data-model). Sans coach, contenu estimé par la diversité lexicale et plafonné à 20, note ≤ 84.
- **Rationale**: une somme seule laisse une prise courte et fluide autour de 60–70 ; les plafonds expriment les règles du produit.

## R7 — Indication d'analyse
- **Decision**: Onde `mode='busy'` : cible = `pulse(t)` (0,12–0,30, sinus 2,2 rad/s) dans le worklet existant ; « Réduire les animations » ⇒ 0.

## R8 — Clé et Edge Function
- **Decision**: `EXPO_PUBLIC_GROQ_API_KEY` (et `EXPO_PUBLIC_GROQ_BASE_URL` facultative pour un proxy) lues littéralement pour l'inlining Expo ; placeholders ignorés ; test `noSecrets` étendu au motif `gsk_…`.
- **Risque**: une variable `EXPO_PUBLIC_` est lisible dans le bundle ⇒ recette / usage personnel ; production : proxy (Edge Function Supabase) via `EXPO_PUBLIC_GROQ_BASE_URL`, hors périmètre.
