# Fiche nutrition ZFC

Formulaire numérique pour la fiche de nutrition de la Zero Family Clinic, avec une vue pour le diététicien.
Cas d'entraînement : le patient (Hedi) et ses données sont inventés.

## Comment l'ouvrir

1. Garde les 4 fichiers dans le même dossier : `index.html`, `style.css`, `app.js`, `steps.js`.
2. Double-clique sur `index.html`. Rien à installer.
   (Internet sert seulement à charger les polices. Sans internet, la page marche avec les polices du système.)

## Ce que fait la page

- **Formulaire patient** : mêmes rubriques que la fiche papier (patient, corps, alimentation, activité et santé). Les champs obligatoires sont vérifiés avant l'enregistrement. La page s'ouvre avec Hedi déjà rempli, comme exemple. Le bouton « Nouveau patient » vide le formulaire.
- **Vue diététicien** : le patient choisi, une priorité, trois signaux avec leurs raisons chiffrées, les faits clés, le graphique des pas, et une zone de décision (retenir ou écarter chaque signal, notes, nom).
- **Mode clair / sombre** : bouton en haut à droite.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | La structure de la page |
| `style.css` | Les couleurs et la mise en page |
| `app.js` | La logique : validation, règles de signalement, graphique, décisions |
| `steps.js` | Les 90 jours de pas de Hedi (données de la semelle connectée) |

## Où les données sont enregistrées

Dans le navigateur (`localStorage`). C'est simple et ça marche sans serveur, mais :

- les données restent sur cet ordinateur et ce navigateur seulement ;
- elles ne sont pas chiffrées et il n'y a pas de connexion ;
- elles disparaissent si on vide les données du navigateur.

C'est acceptable pour un exercice avec un patient fictif, pas pour de vrais dossiers médicaux.
Pour un vrai usage il faudrait un serveur avec une base de données, une connexion pour chaque professionnel et un journal des accès.


## Ce que je n'ai pas fait / ce que je ne sais pas

- Les seuils des règles (5 %, 30 %, 7 aliments par semaine) sont des choix de départ. Un diététicien doit les valider.
- Les données de pas sont intégrées pour Hedi seulement. Pour un autre patient, la règle « mobilité » utilise la seule déclaration de chute.
- Pas de connexion, pas de chiffrement, pas de journal d'accès.
- Le rapport ADN n'est pas utilisé (voir `regles.md`).
