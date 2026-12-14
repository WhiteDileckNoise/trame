# Trame

Trame est un outil local de présentation et de documentation visuelle. Il permet de composer une page avec des textes et des médias, de la présenter avec des notes séparées, puis de la publier sous forme de site statique.

**[Lire le mode d’emploi détaillé : icône → action → résultat](docs/MODE-D-EMPLOI.md)**

## Démarrer

1. Installe [Node.js](https://nodejs.org/) dans une version compatible avec ton système.
2. À la racine du projet, lance `npm run serve`. Aucune dépendance npm n’est à installer.
3. Ouvre [l’éditeur Trame](http://127.0.0.1:4173/index.html) dans le navigateur.

Dans une archive de distribution, les lanceurs `LANCER-MAC.command` et `LANCER-WINDOWS.bat` démarrent le serveur à la même adresse. Laisse la fenêtre du terminal ouverte. Voir [le guide de démarrage](LISEZ-MOI.txt) en cas de difficulté.

## Composer et publier

1. Dans **Dossier**, indique un dossier de travail qui contient un sous-dossier `media/`, ou laisse le chemin vide pour utiliser le dossier `media/` de Trame.
2. Dans **Médias**, clique sur **Actualiser**, puis clique sur un fichier ou glisse-le sur la page. Pour ajouter un titre, une forme ou un autre bloc, utilise **Ajouter un bloc**.
3. Sauvegarde avec **Import / Export → Exporter course.json**. Le navigateur conserve un brouillon local, mais le JSON est la sauvegarde à garder. Il contient la mise en page et les références aux médias, pas les fichiers eux-mêmes.
4. Clique sur **Présentation** pour afficher la page et ses notes dans des vues séparées.
5. Pour publier, utilise **Exporter pour le web**. Décompresse le ZIP et héberge son contenu sur un serveur web statique. Les médias locaux référencés sont copiés ; les notes ne sont pas incluses. Les liens externes restent externes.

Pour essayer sans utiliser de vrai cours, importe [la présentation d’exemple](examples/trame-exemple.json). Exporte d’abord ton brouillon si tu en as un : l’import remplace le projet en cours.

## Reprendre le projet

- [Architecture et données](docs/ARCHITECTURE.md)
- [Contribuer et vérifier ses changements](CONTRIBUTING.md)
- [Consignes de travail pour les agents](AGENTS.md)
- [Crédits et licences typographiques](docs/POLICES.md)

Le code de Trame est sous [licence MIT](LICENSE). Les [polices](docs/POLICES.md) restent sous leur propre licence. Les présentations et médias que tu ajoutes ne sont pas placés sous licence MIT par l’outil.
