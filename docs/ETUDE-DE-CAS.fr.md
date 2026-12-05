# Étude de cas : Trend-Gen

## Point de départ
La v1 montrait une interface avec des données simulées : ni traitement audio, ni génération, ni le chiffrement annoncé. La v2 fait moins, mais réellement.

## Architecture
```mermaid
flowchart LR
  F[Fichier audio] --> D[Web Audio]
  D --> C[Choix des passages énergiques]
  C --> V[Canvas 720 x 1280]
  D --> S[Flux audio]
  V --> R[MediaRecorder]
  S --> R --> O[MP4 ou WebM]
```

## Décisions et compromis
| Décision | Apport | Coût |
|---|---|---|
| Rendu dans le navigateur | Aucun serveur ni envoi du morceau | Création en temps réel, onglet visible |
| MediaRecorder | Aucune dépendance d'encodage | Format variable selon le navigateur |
| Passages choisis par l'énergie | Explicable et instantané | Ne détecte pas un refrain en tant que tel |
| Un seul gabarit visuel | Lisible et soigné | Pas de personnalisation poussée |

## Vérification
Cinq tests sur le choix des passages. Dans Edge, une vidéo MP4 de 720 x 1280 et d'environ 7,5 s a été créée et relue par le navigateur à partir de l'extrait de synthèse. Non testé sur Safari, Firefox, mobile, ni avec un morceau du commerce ; le son du fichier produit n'a pas été écouté.

## Suites
Plusieurs gabarits, paroles synchronisées, rendu plus rapide que le temps réel avec WebCodecs.
