# Contribuer à Trame

## Vérifier un changement

```sh
node --check app.js
node --check server.js
npm run serve
```

Il n’y a pas encore de suite de tests automatisée. Pour un changement touchant les blocs, l’enregistrement ou le rendu :

1. Dans un profil de navigateur de test, importer `examples/trame-exemple.json`. Vérifier que les blocs apparaissent et que les réglages sont modifiables.
2. Modifier et déplacer un bloc, tester l’annulation, recharger l’éditeur, puis exporter et réimporter le JSON. Vérifier le contenu, les positions et les notes.
3. Vérifier le mode Présentation et la fenêtre des notes. Si le changement touche les médias, essayer un média fictif placé dans un dossier de test.
4. Exporter pour le web, décompresser le ZIP et ouvrir l’export via HTTP. Vérifier les médias et les polices. La note de test ne doit apparaître ni dans le `course.json` public ni dans les données intégrées à `index.html`.

## Sur GitHub

Une fois le dépôt relié : partir de `main`, créer une branche pour le changement, puis faire un commit et pousser la branche. Dans la pull request, décrire le changement visible, les vérifications faites et les limites éventuelles. Mettre à jour la documentation dans la même pull request lorsque le comportement change.

Les ZIP d’installation sont des livrables à attacher à une version, pas à committer. Avant distribution : vérifier la liste du ZIP, l’intégrité de l’archive, l’exécution du lanceur Mac, la présence du lanceur Windows, le fichier `LICENSE` du code et les notices des polices incluses.
