# Quickstart — validation 005

```bash
npx tsc --noEmit   # exit 0
npm test           # 100 %
```

| # | Étapes | Attendu |
|---|---|---|
| 1 | Aujourd'hui, thème sombre | Molettes sans trait blanc au sommet, contour fin uniforme |
| 2 | Profil | Tuiles et rangées identiques |
| 3 | Thème clair / Réduire la transparence | Contour discret, aplat opaque |
| 4 | Dock (iOS < 26), capture agrandie | Libellés à mi-hauteur ; ajuster `size.dockLabelLift` si besoin |
| 5 | Sceau | Initiale du prénom centrée, anneau violet → magenta, fond net |
| 6 | VoiceOver sur le Sceau | « Profil, bouton » |
