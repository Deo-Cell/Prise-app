# Parcours Maestro

Le flux [parcours-principal.yaml](parcours-principal.yaml) rejoue le parcours : Seuil, Aujourd'hui, Prise, Retour, Atelier, Profil.

## 1. Obtenir un build installable

L'app a des modules natifs : pas d'Expo Go. Au choix :

```sh
# Simulateur iOS, build local
npx expo prebuild --platform ios --clean
npx expo run:ios

# Simulateur iOS, build cloud EAS (fichier .tar.gz à glisser dans le simulateur)
npx eas-cli@latest build --profile development --platform ios

# Build interne installable sur téléphone (iOS Ad Hoc, Android APK)
npx eas-cli@latest device:create          # iOS : enregistrer l'iPhone
npx eas-cli@latest build --profile preview --platform all
```

Profils : [eas.json](../eas.json). Détail des commandes dans le [README](../README.md).

## 2. Lancer le flux

Le flux suppose le **mode démonstration** : build sans `EXPO_PUBLIC_SUPABASE_*`, donc code e-mail `482916`.

```sh
maestro test .maestro/parcours-principal.yaml
```

Le Seuil demande le prénom à la voix : dire un prénom quand l'Onde écoute (micro du Mac sur simulateur).

## Identifiant de l'app

`com.deo55.eloquence-app`, schéma de lien profond `prise://`.
