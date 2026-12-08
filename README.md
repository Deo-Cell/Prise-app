# Prise — atelier d'éloquence

**Prise** est une application mobile (iOS d'abord, Android compatible) pour s'entraîner à parler en public, une minute par jour.

Le parcours :

1. **Seuil** : on dit son prénom à voix haute, puis on se connecte par e-mail avec un code à 6 chiffres.
2. **Aujourd'hui** : un sujet du jour, une durée (1, 2 ou 3 min) et un niveau, réglés avec des molettes haptiques.
3. **Prise** : on parle. Une onde Skia réagit à la voix, un chrono signale les 10 dernières secondes.
4. **Retour** : un score, une « Partition » qui repère les tics de langage (« euh », « du coup »…), la transcription et un coach IA (structure PREP, critique, version corrigée).
5. **Atelier** : des stations de progression et la mémoire des prises passées.

Deux règles de design gouvernent l'interface :

- au plus **12 mots visibles par écran** ;
- un design system unique : [DESIGN.md](DESIGN.md) et le prototype [design-reference/prise-prototype.html](design-reference/prise-prototype.html), avec le verre Liquid Glass d'iOS 26 et la police Outfit.

---

## Prérequis

| Outil | Version |
|---|---|
| Node.js | 20 LTS ou plus |
| npm | 10 ou plus |
| Xcode (build iOS local) | 26 ou plus, avec un simulateur iOS 26 |
| Android Studio (optionnel) | Version récente, avec un émulateur |
| Compte Expo + EAS CLI (builds cloud) | `npm i -g eas-cli` ou `npx eas-cli@latest` |
| Supabase CLI (optionnel, backend) | 2.x |
| Maestro (optionnel, E2E sur appareil) | Dernière version |

L'app utilise des modules natifs (Skia, reconnaissance vocale, Face ID, Liquid Glass). Elle ne tourne donc **pas dans Expo Go** : il faut un build de développement.

## Installation pas à pas

```sh
# 1. Cloner et installer
git clone git@github.com:Deo-Cell/Prise-app.git
cd Prise-app
npm install

# 2. Variables d'environnement (voir ci-dessous)
cp .env.example .env

# 3. Vérifier la configuration Expo
npx expo-doctor

# 4. Générer le projet natif iOS puis lancer sur simulateur
npx expo prebuild --platform ios --clean
npx expo run:ios            # ou : npx expo start --ios, une fois le build installé
```

Sans fichier `.env` rempli, l'app démarre en **mode démonstration** : authentification simulée (code `482916`), données de pratique locales et analyse locale.

## Compte de démonstration

Pour tester l'app sans recevoir d'e-mail :

| Champ | Valeur |
|---|---|
| E-mail | `oliver@exemple.com` |
| Code à 6 chiffres | `156850` |

1. Au Seuil, dire son prénom (ou « Réessayer »), puis « Utiliser un e-mail ».
2. Saisir l'adresse ci-dessus, « Recevoir le code », puis taper le code.
3. La session est une vraie session Supabase : les prises sont enregistrées en ligne, isolées par la RLS.

Le compte est vide au départ : faire quelques prises pour remplir Aujourd'hui, le Retour et l'Atelier.

- Le code est public par conception (compte de démonstration, données fictives).
- La suppression de ce compte est refusée par le serveur. Pour tester « Supprimer le compte », se connecter avec sa propre adresse e-mail (un vrai code est alors envoyé).
- Mise en place côté Supabase : *Authentication → Users → Add user*, e-mail ci-dessus, mot de passe = le code, « Auto Confirm User » coché ; puis appliquer `supabase/migrations/20261208020000_protect_demo_account.sql`.

## Variables d'environnement

Le modèle est [.env.example](.env.example). Le fichier `.env` n'est **jamais** versionné.

| Variable | Rôle | Obligatoire |
|---|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | URL du projet Supabase | non (sinon mode démo) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Clé publique « anon », protégée par les politiques RLS | non (sinon mode démo) |
| `EXPO_PUBLIC_GROQ_BASE_URL` | Adresse du proxy `…/functions/v1/groq-coach` (production) | non |
| `EXPO_PUBLIC_GROQ_API_KEY` | Clé Groq directe, **recette personnelle uniquement** (extractible du binaire) | non |

Côté serveur, la vraie clé Groq est un secret de la fonction Supabase :

```sh
supabase secrets set GROQ_API_KEY=<clé>
supabase functions deploy groq-coach
```

Pour les builds EAS dans le cloud, `.env` n'est pas envoyé : on déclare les variables dans l'environnement EAS correspondant au profil.

```sh
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value <url> --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value <clé-anon> --visibility plaintext
npx eas-cli@latest env:create --environment preview --name EXPO_PUBLIC_GROQ_BASE_URL --value <url-proxy> --visibility plaintext
```

---

## Architecture

```
src/
├── app/                 Routes Expo Router (un fichier = un écran)
│   ├── _layout.tsx      Polices, splash natif, gestes, safe areas, thème, services, pile racine
│   ├── splash.tsx       Animation d'ouverture
│   ├── gate.tsx         Verrou Face ID
│   ├── seuil/           Accueil : prénom à la voix, puis feuille e-mail / code
│   ├── (tabs)/          Barre d'onglets native Liquid Glass (ou Dock dessiné avant iOS 26)
│   │   ├── index.tsx    Aujourd'hui
│   │   └── atelier.tsx  Atelier
│   ├── prise.tsx        Enregistrement (plein écran)
│   ├── prise-error.tsx  Échec d'analyse : réessayer ou fermer
│   ├── retour.tsx       Score, Partition (plein écran)
│   └── prep.tsx · transcript.tsx · coach.tsx · profile.tsx   Feuilles système (formSheet)
├── navigation/          Pile racine et gardes de session, état racine, passage des paramètres entre routes
├── screens/             Écrans d'interface, indépendants du routeur
├── features/            Logique métier pure et testée : seuil, today, prise (tics, score, coach), atelier, dock, states
├── services/            Accès externes derrière des interfaces : auth, pratique, Groq, micro, reconnaissance vocale, stockage
├── theme/               Jetons du design system (couleurs, rayons, typo, ombres) : seule source de valeurs littérales
└── ui/                  Composants partagés (verre, molettes, boutons, états)

supabase/
├── migrations/          Tables user_stats, user_settings, atelier_progress, prises + RLS ; RPC delete_own_account
└── functions/groq-coach Edge Function : proxy authentifié vers Groq (Whisper + LLM)
```

### Navigation

- Une pile racine (`src/navigation/RootStack.tsx`) expose des groupes de routes selon l'état de session, avec `Stack.Protected` : splash → verrou Face ID → Seuil, ou bien onglets et routes de pratique.
- Prise et Retour s'ouvrent en `fullScreenModal`, Profil, PREP, Transcription et Coach en `formSheet`. Ce sont des feuilles système, avec leurs crans et leur geste de fermeture.
- Une URL ne transporte que des chaînes. Les objets (résultat d'analyse, transcription) passent donc par un petit registre en mémoire (`src/navigation/handoff.ts`), et la route ne reçoit qu'une clé `?k=`. Une clé inconnue, par exemple après un lien profond, renvoie à l'accueil.

### Données

- **Offline-first** : `SupabasePracticeRepository` (`src/services/syncedPractice.ts`) lit et écrit sur une copie chiffrée de l'appareil (`expo-secure-store`).
  - Les écritures partent sans attendre le réseau. Les domaines en attente sont persistés puis renvoyés à la synchronisation suivante.
  - Une modification locale en attente n'est jamais écrasée par l'état distant.
  - Une pastille « Hors ligne » apparaît quand une synchronisation échoue.
- `createSessionPractice` bascule de façon transparente entre stockage de l'appareil (non connecté) et dépôt du compte (connecté).

## Choix techniques justifiés

| Choix | Pourquoi |
|---|---|
| **Expo SDK 58 + Expo Router** | Routage par fichiers, liens profonds (`prise://`) gratuits, navigateurs natifs (`react-native-screens`), builds et signatures via EAS sans gérer Xcode à la main. Le code d'écran reste dans `src/screens/` : les routes ne font que câbler. |
| **Liquid Glass natif + Skia** | La barre d'onglets et les feuilles sont celles d'iOS 26 (`NativeTabs`, `formSheet`) : réfraction, détentes et accessibilité système. Skia dessine l'Onde de la Prise sur le thread UI à 60/120 fps, avec des animations Reanimated 4. Avant iOS 26, un Dock dessiné prend le relais. |
| **Whisper + LLM via un proxy Supabase** | Whisper (`whisper-large-v3-turbo`, horodatage par mot) garde les hésitations nécessaires au repérage des tics. Le LLM (`openai/gpt-oss-120b`, JSON strict) produit le coaching. La clé Groq reste côté serveur : l'Edge Function vérifie le jeton de session, filtre les modèles, borne les tailles. En cas d'échec, l'analyse locale prend le relais. |
| **Supabase (Auth OTP + Postgres + RLS)** | Connexion par code e-mail sans mot de passe. Chaque table est isolée par `auth.uid() = user_id`, et la suppression du compte se fait en cascade par une RPC `security definer`. |
| **Offline-first `SupabasePracticeRepository`** | S'entraîner dans le métro sans réseau. La lecture est instantanée sur la copie locale, et la synchronisation est différée et idempotente. |
| **`expo-secure-store`** | La session, le profil et les données de pratique sont dans le Keychain / Keystore, jamais en clair dans AsyncStorage. |

---

## Tests

```sh
npx tsc --noEmit          # typage strict : 0 erreur exigée
npm test                  # Jest (jest-expo + React Native Testing Library)
npx jest __tests__/scoring.test.ts      # un fichier
```

| Niveau | Exemples |
|---|---|
| Unitaires (logique pure) | `scoring`, `tics`, `coach`, `transcript`, `syncedPractice`, `groqProxy`, `deleteMigration` |
| Composants | `priseScreen`, `retourScreen`, `atelierScreen`, `floatingDock`, `codeBoxes`, `appTabs` |
| Navigation | `rootRouter` : routes Expo Router montées en mémoire (`expo-router/testing-library`) |
| Garde-fous | `noSecrets` (aucune clé versionnée), `wordBudget` (≤ 12 mots, textes du Seuil), `styleLiterals` (aucune couleur hors `src/theme`) |
| E2E Jest | `e2e.test.tsx` : Seuil → Aujourd'hui → Prise → Retour → Atelier → Profil → suppression du compte |
| E2E sur appareil | Maestro : [.maestro/parcours-principal.yaml](.maestro/parcours-principal.yaml), mode d'emploi dans [.maestro/README.md](.maestro/README.md) |

```sh
# E2E Maestro sur simulateur (build de développement installé, mode démo)
maestro test .maestro/parcours-principal.yaml
```

## Builds EAS (installables)

Les profils sont définis dans [eas.json](eas.json).

| Profil | Usage | Commande |
|---|---|---|
| `development` | Client de développement pour simulateur iOS | `npx eas-cli@latest build --profile development --platform ios` |
| `development-device` | Client de développement sur iPhone (appareil enregistré) | `npx eas-cli@latest build --profile development-device --platform ios` |
| `preview` | Build interne installable : iOS Ad Hoc, Android APK | `npx eas-cli@latest build --profile preview --platform all` |
| `production` | Build store, numéro de build auto-incrémenté | `npx eas-cli@latest build --profile production --platform all` |

Première fois :

```sh
npx eas-cli@latest login
npx eas-cli@latest init                    # lie le projet à un projectId EAS
npx eas-cli@latest device:create           # iOS Ad Hoc : enregistrer chaque iPhone de test (lien ou QR)
npx eas-cli@latest build --profile preview --platform ios
```

À la fin du build, EAS affiche un lien et un QR code. On l'ouvre sur le téléphone enregistré pour installer l'app (iOS), ou on télécharge l'APK (Android).

## Procédure RLS à deux comptes

Elle prouve qu'un utilisateur B ne voit ni ne modifie aucune donnée d'un utilisateur A.

1. Appliquer les migrations : `supabase db push`.
2. Lancer le script de vérification, avec la clé `service_role` en variable locale uniquement, jamais dans l'app :
   ```sh
   SUPABASE_URL=<url> SUPABASE_ANON_KEY=<clé-anon> SUPABASE_SERVICE_ROLE_KEY=<clé-service> node scripts/verify-rls.mjs
   ```
3. Avec la clé `service_role`, le script crée deux comptes jetables A et B. Sans elle, on fournit deux comptes de test : `RLS_A_EMAIL`, `RLS_A_PASSWORD`, `RLS_B_EMAIL`, `RLS_B_PASSWORD`. A écrit dans les 4 tables. B tente lecture, mise à jour, suppression et insertion usurpée : **16 vérifications**, toutes attendues à « refusé / vide ». Code de sortie 0 si tout passe, 1 au moindre échec. Les comptes jetables sont supprimés à la fin.

Vérification manuelle possible : se connecter avec deux adresses sur deux appareils et constater que l'historique de l'un n'apparaît jamais chez l'autre.

Le détail est dans [SECURITY.md](SECURITY.md).

## Documentation associée

- [DESIGN.md](DESIGN.md) : design system.
- [SECURITY.md](SECURITY.md) : checklist sécurité.
- [DOC_IA.md](DOC_IA.md) : comment l'app a été construite avec des agents IA.
- [specs/](specs/) : spécifications Spec Kit par fonctionnalité (001 à 014).
