# Mode d’emploi de Trame

Trame s’ouvre dans le navigateur, mais le travail se fait sur ton ordinateur. La colonne de gauche contient les réglages ; la page à droite est ton espace de composition. La vue **Présentation** est séparée de l’éditeur.

## 1. Démarrer et ouvrir un projet

1. Installe Node.js, puis ouvre `LANCER-MAC.command` sur Mac ou `LANCER-WINDOWS.bat` sur Windows. Depuis un terminal ouvert à la racine du projet, tu peux aussi lancer `npm run serve`.
2. Ouvre l’éditeur à `http://127.0.0.1:4173/index.html` et garde le terminal ouvert. L’icône **Serveur** rappelle les deux adresses locales ; elle ne démarre pas le serveur elle-même.
3. Crée un dossier pour ton projet avec un sous-dossier `media/`. Dans **Dossier**, renseigne le nom du projet et le chemin du dossier parent. Chemin vide : Trame utilise son propre dossier `media/`.
4. Pour reprendre un document, ouvre **Import / Export → Importer JSON**. Pour un essai, utilise [le document d’exemple](../examples/trame-exemple.json). L’import remplace le brouillon ouvert : exporte-le avant si tu veux le garder.

| Commande en haut de la colonne | Action → résultat |
| --- | --- |
| **Nom** | Identifier le projet pour le rangement et l’export de versions. Le titre visible du document se règle dans **Page**. |
| **Chemin du dossier** | Pointer Trame vers les médias du projet. Ce champ ne déplace ni ne copie les fichiers. |
| **Copier le chemin** | Copier l’adresse du dossier dans le presse-papiers. |
| **Préparer la sauvegarde** | Afficher les indications de rangement de `course.json` et des versions. N’enregistre pas le document et ne crée pas de dossier. |
| **Masquer** / **Panneau** | Replier ou rouvrir la colonne de gauche. Sur un grand écran, fais glisser la séparation entre les deux colonnes pour changer sa largeur. |
| **Présentation** | Ouvrir la page à montrer et sa fenêtre de notes. Si le navigateur bloque la deuxième ouverture, autorise les fenêtres de Trame ou utilise le bouton des notes dans la vue Présentation. |

## 2. Les icônes de la colonne de gauche

Clique sur une icône pour ouvrir son panneau sous la mosaïque. Un autre menu le remplace ; un deuxième clic le referme. **Navigation** est indépendante : elle peut rester ouverte pendant l’édition.

| Icône et libellé | Action → résultat |
| --- | --- |
| ![](icones/page.svg) **Page** | Régler le format, la hauteur, le thème et les espaces du document. |
| ![](icones/ajouter.svg) **Ajouter un bloc** | Insérer du texte, un média, une forme ou un fichier. |
| ![](icones/medias.svg) **Médias** | Parcourir les fichiers de `media/` et les déposer sur la page. |
| ![](icones/selection.svg) **Sélection** | Modifier le bloc sélectionné ou organiser plusieurs blocs. |
| ![](icones/elements.svg) **Éléments** | Retrouver et sélectionner un bloc par son nom et son ordre d’empilement. |
| ![](icones/import-export.svg) **Import / Export** | Ouvrir un JSON, garder une sauvegarde ou préparer une publication web. |
| ![](icones/navigation.svg) **Navigation** | Se déplacer dans la page à partir d’une miniature et zoomer en édition. |
| ![](icones/serveur.svg) **Serveur** | Retrouver la commande de démarrage et les adresses de l’éditeur et de la présentation. |

### Page : régler le document

| Réglage | Action → résultat |
| --- | --- |
| **Titre du document / Sous-titre** | Nommer le document et les vues associées. Pour placer un titre visible à un endroit précis de la page, ajoute un bloc **Titre**. |
| **Largeur de référence** | Définir la largeur du plan de travail (640 à 1920 px). Les positions et dimensions des blocs se mesurent dans cet espace de conception. |
| **Hauteur actuelle** | Définir la longueur de la page. **Ajouter 800 px** prolonge le bas ; **Retirer 400 px** raccourcit la page sans déplacer les blocs. Si un bloc se retrouve au-delà du bas de page, rallonge-la pour le retrouver. |
| **Pleine largeur / Largeur de lecture** | Adapter l’affichage à l’écran. En mode lecture, **Largeur max lecture** limite la largeur d’affichage sur les grands écrans. |
| **Hauteur à insérer ou retirer** | Fixer la quantité d’espace à modifier au milieu de la page, sans déplacer chaque bloc à la main. |
| **Insérer ici** | Cliquer sur la page à l’endroit de la coupure : Trame ajoute une bande et descend les blocs qui commencent en dessous. |
| **Retirer ici** | Cliquer au début d’une bande vide : Trame remonte ce qui suit. Si un bloc chevauche la zone à retirer, l’action est refusée. |
| **Insérer avant la sélection** | Créer de l’espace juste au-dessus du bloc sélectionné, ou du premier bloc en hauteur d’une sélection multiple. |
| **Fond / Texte / Accent / Surface** | Changer respectivement le fond autour de la page, la couleur de texte du thème, la couleur d’accent et le fond de la page elle-même. Un bloc avec une couleur propre peut ne pas suivre la couleur du thème. |

**Exemple :** pour ajouter un projet avant un bloc déjà placé, sélectionne ce bloc, saisis `800` dans **Hauteur à insérer ou retirer**, puis clique sur **Insérer avant la sélection**. Utilise `Échap` pour quitter un outil d’insertion ou de retrait avant de l’appliquer.

### Ajouter un bloc : choisir le bon type

| Bouton | Action → résultat |
| --- | --- |
| **Titre / Paragraphe / Légende** | Créer un bloc texte, avec une typographie de départ différente. Le bouton **Éditer** sur le bloc permet d’écrire sur la page. |
| **Image** | Afficher une image. Indique sa source dans **Sélection → Informations**, ou insère-la directement depuis **Médias**. |
| **Forme** | Dessiner un rectangle, un carré, un cercle ou un triangle. La couleur, le contour, le fond et l’opacité se règlent dans **Informations**. |
| **Ligne** | Activer le tracé. Clique sur la page, maintiens et fais glisser jusqu’au point d’arrivée, puis relâche. Déplace ensuite une extrémité avec sa poignée. |
| **Galerie** | Regrouper plusieurs images. Glisse-les depuis **Médias** sur la galerie, puis règle la grille et l’ordre dans **Informations**. |
| **Vidéo / Audio** | Créer un lecteur. Indique le chemin local ou une adresse compatible. Pour sélectionner une vidéo sans la lancer, utilise sa poignée **Déplacer**. |
| **Embed** | Intégrer un contenu externe autorisé par le site source : essaie l’URL, ou colle le code iframe fourni par le site. Une adresse ordinaire ne fonctionne pas toujours comme intégration. |
| **Fichier** | Proposer un document au téléchargement, par exemple un PDF, STL, OBJ ou ZIP. On peut choisir le fichier et renommer le bouton. |

### Médias : choisir et placer un fichier

1. Place tes fichiers dans `media/` et clique sur **Actualiser**. Trier par nom ou par date d’ajout ne change que la bibliothèque, pas les blocs déjà placés.
2. Passe en **Liste** pour une présentation compacte ou en **Vignettes** pour repérer les images et vidéos.
3. Clique sur un fichier pour l’insérer dans la zone visible, ou glisse-le à l’endroit voulu. Un PDF ajouté directement crée un lecteur intégré ; pour en faire un téléchargement, crée plutôt un bloc **Fichier** et sélectionne le PDF dans sa liste.

### Sélection : modifier un bloc

Clique sur le bloc dans la page ou sur son nom dans **Éléments**, puis ouvre **Sélection**. Les icônes dépendent du type de bloc. **Supprimer** ou la petite croix retire le bloc de la page, pas son fichier du dossier `media/`.

| Icône et libellé | Action → résultat |
| --- | --- |
| ![](icones/position.svg) **Position** | Régler **X / Y** et **Largeur / Hauteur** (la hauteur des textes s’adapte à leur contenu). **Centrer H**, **Centrer V** et **Centrer page** centrent dans la zone visible. **Devant / Derrière** déplacent la sélection dans l’ordre des couches. |
| ![](icones/informations.svg) **Informations** | Renommer le bloc et modifier son contenu ou ses réglages spécifiques ; voir le détail ci-dessous. Le nom interne sert surtout à retrouver le bloc dans **Éléments**. |
| ![](icones/typographie.svg) **Typographie** | Pour les textes : choisir la **police**, la **casse**, la **taille**, l’**interlettrage** (distance entre lettres), l’**alignement** (gauche, centre, droite ou justifié), l’**interligne** et la **couleur**. |
| ![](icones/recadrage.svg) **Recadrage** | Pour une image : activer le recadrage, régler le **zoom** et les **décalages** horizontal et vertical. Sur la page, **crop** active le déplacement de l’image dans son cadre ; **ok** le termine. **Ajuster le cadre à l’image** adapte le cadre aux proportions de la source ; **Réinitialiser le crop** désactive et remet le recadrage à zéro. |
| ![](icones/transformation.svg) **Transformation** | Pour une image : régler la rotation, appliquer un miroir horizontal ou vertical, ou régler l’opacité. Utiliser **−90° / +90°** pour un quart de tour et **Réinit. rotation/miroir** pour revenir à l’orientation d’origine sans modifier l’opacité. |
| ![](icones/hyperlien.svg) **Hyperlien** | Associer une adresse au bloc et choisir si elle s’ouvre dans un nouvel onglet. Le lien est actif en présentation, pas pendant le déplacement d’un bloc dans l’éditeur. Pour un bloc **Fichier**, utilise plutôt son adresse de fichier. |
| ![](icones/notes.svg) **Notes de présentation** | Écrire un commentaire visible dans la fenêtre du présentateur, mais pas dans la page projetée ni dans les données de l’export web. |

#### Détail des réglages dans Informations

| Type de bloc | Champs et effet |
| --- | --- |
| **Texte** | **Contenu** : texte affiché sur la page. **Nom interne** : nom dans la liste des blocs. |
| **Image** | **Source image** : chemin ou URL ; **Texte alternatif** : description accessible ; **Légende** : texte affiché sous l’image. |
| **Forme / Ligne** | **Forme** change la géométrie. **Contour (px)** règle l’épaisseur, **Sans contour** le masque et **Couleur contour** le colore. Pour une forme pleine, **Sans fond** / **Couleur fond** règle l’intérieur ; **Opacité** agit sur l’ensemble. Pour une ligne, règle **Orientation**, **Style du trait**, **Début de ligne** et **Fin de ligne** pour les extrémités, par exemple une flèche. |
| **Galerie** | **Colonnes** et **Espacement** définissent la grille ; **Légende** s’applique à la galerie. Dans **Images de la galerie**, fais glisser une ligne ou utilise les boutons de déplacement pour réordonner les images ; supprime une image de la liste sans effacer le fichier source. |
| **Vidéo** | **Source vidéo ou lien** : chemin local, lien de fichier direct ou lien d’intégration compatible. **Légende** : texte sous le lecteur. **Afficher les contrôles**, **Muet** et **Boucle** configurent la lecture. **Lecture à l’apparition** démarre une vidéo intégrée directement après son entrée dans la zone visible, si le navigateur autorise la lecture automatique. Les lecteurs externes gardent leurs propres règles. |
| **Audio** | **Source audio** : chemin ou URL ; **Légende** : texte sous le lecteur. **Afficher les contrôles**, **Muet** et **Boucle** configurent la lecture. |
| **Embed** | **Mode d’intégration** : choisir **URL** ou **Code iframe**, puis remplir le champ correspondant. **Légende** : texte sous le contenu intégré. |
| **Fichier** | **Fichier dans la bibliothèque** : choisir un média local ; **Chemin ou adresse du fichier** : saisir la source à la main ; **Libellé affiché** : personnaliser le texte sur le bloc. |

#### Déplacer et organiser

- **Déplacer** : fais glisser un bloc. **Redimensionner** : tire sa poignée, en bas à droite. Avec `Maj`, le redimensionnement préserve les proportions d’un bloc non textuel.
- **Plusieurs blocs** : fais `Maj` + clic pour ajouter ou retirer un bloc de la sélection, puis déplace l’ensemble. Dans **Position**, choisis le repère (**Groupe** ou **1er bloc sélectionné**), puis aligne les bords ou les milieux avec **Haut / Bas / Gauche / Droite / Middle H / Middle V**.
- **Distribuer H / V** : répartir les blocs sur l’axe choisi. **Grouper / Dégrouper** : lier ou délier les blocs pour les manipuler ensemble.
- **Clic droit** : dupliquer ou supprimer la sélection, la mettre devant ou derrière, ou la centrer dans la zone visible.

### Navigation : parcourir la page

Ouvre **Navigation** dans la colonne de gauche. Le cadre orange de la miniature montre la zone visible. Clique dans la miniature pour te déplacer, ou fais glisser le cadre pour parcourir la page. Les flèches du clavier déplacent la vue quand la miniature est active.

**+ / −** zooment la page et la miniature ensemble. **Ajuster** remet la page à la largeur ajustée et réaffiche la vue entière dans la miniature. **Ctrl ou ⌘ + molette** zoome autour du pointeur sur la page. Ces commandes ne modifient ni les coordonnées des blocs ni l’affichage public.

## 3. Présenter et utiliser les lecteurs

- **Notes** : ouvre **Présentation** et garde la fenêtre de notes sur ton écran. L’aperçu à gauche permet de piloter le défilement. Les notes sont éditables ; **A− / A+** règle leur taille dans cette fenêtre. Pense à réexporter ton JSON de travail après modification.
- **Images et galeries** : clique sur une image pour l’agrandir ; clique en dehors pour revenir à la page. Les flèches de l’aperçu permettent de passer d’une image à l’autre dans une galerie.
- **PDF** : utilise les boutons page précédente et suivante sous le lecteur, ou saisis un numéro dans le champ **Page** et valide. Ces commandes s’appuient sur le lecteur du navigateur ; le numéro saisi n’est pas synchronisé avec le défilement interne de ce lecteur.
- **Fichiers** : clique sur un fichier local pour le télécharger. Une URL externe s’ouvre sur le site d’origine. Pour un STL, **Aperçu 3D** ouvre une visionneuse : glisse pour pivoter, utilise la molette ou **+ / −** pour zoomer. L’aperçu nécessite WebGL et un fichier accessible via le serveur ; le téléchargement reste disponible.

## 4. Importer, sauvegarder et publier

| Commande dans Import / Export | Action → résultat |
| --- | --- |
| **Nouvelle page vide** | Remplacer le projet ouvert par une page vide. Exporte d’abord ton travail si tu veux le garder. |
| **Exporter course.json** | Télécharger la sauvegarde de travail : réglages, blocs, notes et références aux médias. Le JSON ne contient pas les fichiers médias eux-mêmes. |
| **Exporter version horodatée** | Télécharger une copie de travail datée sans remplacer la sauvegarde courante. |
| **Importer JSON** | Charger une sauvegarde de travail. Vérifie le chemin de **Dossier** si les médias ont changé de place. |
| **Charger la démo** | Remplacer la composition ouverte par le document de démonstration intégré. |
| **Exporter pour le web** | Créer un ZIP avec la page, ses médias locaux référencés, les polices et leurs notices. Les notes sont retirées. Décompresse le ZIP et héberge son contenu sur un serveur statique ; les liens externes restent externes. |

**À garder pour reprendre le travail :** ton JSON **et** le dossier `media/`. Le brouillon conservé par le navigateur ne remplace pas cette sauvegarde. **À partager pour la lecture :** le ZIP web ou le lien vers la page publiée. Ouvre l’export et relis-le avant de le partager.

## 5. Raccourcis de l’éditeur

| Raccourci | Résultat |
| --- | --- |
| `⌘ + S` / `Ctrl + S` | Sauvegarder le JSON ; Trame propose le choix d’un fichier si le navigateur le permet, sinon il télécharge la sauvegarde. |
| `⌘ + Z` / `Ctrl + Z` | Annuler la dernière modification. |
| `⌘ + Maj + Z` / `Ctrl + Maj + Z` ou `Ctrl + Y` | Rétablir une modification annulée. |
| `⌘ + C / V` ou `Ctrl + C / V` | Copier ou coller les blocs sélectionnés à l’emplacement visible. |
| `Suppr` ou `Retour arrière` | Retirer les blocs sélectionnés. |
| Flèches / `Maj` + flèches | Déplacer la sélection de 1 px / 10 px de conception. |
| `Échap` | Fermer le menu contextuel ou annuler un outil en cours, par exemple le tracé d’une ligne ou l’insertion d’espace. |

Dans un champ de texte, les raccourcis d’édition du navigateur restent prioritaires pour la saisie.
