# Data Model — 002 Aujourd'hui, Dock et Profil

Persistance locale (`expo-secure-store`) derrière le port `PracticeRepository` ([contracts/services.md](./contracts/services.md)). Entités 001 inchangées (`Session`, `LocalProfile`, `ThemeMode`), sauf `Store.clearSession()`.

## PracticeSettings — clé `prise.practice`

| Champ | Type | Règle |
|---|---|---|
| `durationSec` | `60 \| 120 \| 180` | Défaut **120** ; valeur hors liste ⇒ défaut |
| `level` | `1 \| 2 \| 3 \| 4 \| 5` | Défaut **3** ; hors bornes ⇒ défaut |

Cycle : Durée `120 → 180 → 60 → 120` ; Niveau `n % 5 + 1`.

## Preferences — clé `prise.prefs`

| Champ | Type | Règle |
|---|---|---|
| `faceIdLock` | `boolean` | Défaut `false` ; non activable si biométrie indisponible |
| `hapticCoach` | `boolean` | Défaut `true` |

## TopicState — clé `prise.topic`

| Champ | Type | Règle |
|---|---|---|
| `index` | `number` | `0 ≤ index < TOPICS.length` (5) |
| `date` | `YYYY-MM-DD` | Date locale de tirage ; jour différent ⇒ sujet suivant |

## ProfileStats — clé `prise.stats`

| Champ | Type | Règle / valeur démo initiale |
|---|---|---|
| `streakDays` | `number ≥ 0` | `14` → « 14 j » |
| `analysedMinutes` | `number ≥ 0` | `258` → « 4 h 18 » |
| `ticsChangePct` | `number \| null` | `-62` → « −62 % » ; `null` → « — » |
| `doneDates` | `YYYY-MM-DD[]` | les 6 jours précédant le premier lancement |
| `seeded` | `boolean` | `true` une fois initialisé |

Dérivés (non persistés) : `todayDone = doneDates.includes(today)` ; `sealProgress = todayDone ? 1 : 0.72` ; `week = 7 jours lun → dim de la semaine courante, done ∈ doneDates`.

## Tab — état mémoire

`'today' | 'atelier'` ; défaut `'today'` à l'entrée dans `app`.

## RootRoute — machine d'état (étend 001)

```text
boot ──▶ splash
splash ──(pas de session ou de profil)──▶ seuil
splash ──(session + profil, faceIdLock && biométrie dispo)──▶ gate
splash ──(session + profil, sinon)──▶ app
gate ──(succès)──▶ app          gate ──(échec | annulé)──▶ seuil
seuil ──(DONE)──▶ app
app ──(tap Onde)──▶ prise{topic, durationSec, level}
prise ──(retour)──▶ app         (onglet conservé)
app ──(Se déconnecter)──▶ seuil (session effacée)
```

Dock visible ⇔ route = `app`.
