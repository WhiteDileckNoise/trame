# Travailler sur Trame

- Lire `README.md`, `docs/ARCHITECTURE.md` et `CONTRIBUTING.md` avant un changement transversal.
- Application sans compilation : `app.js` est partagé par l’éditeur, la présentation, les notes et les pages exportées. N’ajouter ni dépendance ni outil de build sans besoin établi.
- Préserver l’ouverture d’anciens JSON. Pour un nouveau champ, définir un défaut dans la création et la normalisation des blocs. Utiliser le rendu commun si la fonction doit aussi apparaître en présentation.
- Le serveur Node est réservé à la machine locale. Ne pas l’exposer sur le réseau ni le confondre avec l’hébergement statique du ZIP.
- Ne pas versionner de projets personnels, médias de cours, données de navigateur, secrets, chemins privés ni ZIP générés. Les exemples versionnés doivent être fictifs.
- Les exports web ne doivent contenir ni notes de présentation ni chemin absolu local. Vérifier les références de médias, les crédits des polices et l’ouverture du ZIP après extraction.
- Tester selon `CONTRIBUTING.md` et mettre à jour la documentation qui décrit le comportement modifié. Lorsque le dépôt est relié à GitHub, pousser les changements vérifiés sur une branche dédiée ; ne pas pousser de force.
