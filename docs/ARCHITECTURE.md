# Architecture de Trame

## Points d’entrée

| Fichier | Rôle |
| --- | --- |
| `index.html` | Éditeur : bibliothèque, sélection, scène et navigation. |
| `presentation.html` | Lecture de la page sans les commandes d’édition. |
| `notes.html` | Notes du présentateur et aperçu de la page. |
| `app.js` | État, rendu des blocs, interactions et exports. Le mode dépend de `body[data-mode]`. |
| `style.css` | Styles communs, polices locales et variantes par mode. |
| `server.js` | Serveur Node local, fichiers statiques et bibliothèque de médias. |

## État et rendu

Un document JSON comporte `meta` (titre, dimensions, thème, dossier…) et `elements` (blocs avec identifiant, type, position, dimensions, ordre d’empilement et propriétés spécifiques). Les coordonnées sont exprimées dans l’espace de conception de la page. L’échelle de l’interface n’est pas une modification de la mise en page.

`normalizeState` et `normalizeElement` complètent les documents importés. `createElement` définit les valeurs par défaut ; `renderElementNode` assemble le rendu commun ; `renderSelectionPanel` construit les réglages de l’éditeur. Le brouillon est conservé dans `localStorage` sous la clé historique `scroll-presentation-v2-state`. Les notes et la présentation échangent des informations via le stockage du navigateur sur la même origine.

## Médias et serveur

Le serveur écoute sur `127.0.0.1:4173` par défaut. La bibliothèque appelle `/api/media` et utilise les routes locales de médias et de miniatures. FFmpeg est facultatif pour la génération des miniatures vidéo. Le serveur lit les fichiers de travail sur la machine : il n’est pas destiné à être exposé publiquement.

## Export

L’export de travail JSON conserve les notes et les références de médias. `createWebExportState` prépare une copie publique sans notes et efface le chemin du dossier de travail. `bundleWebExportMedia` copie les médias locaux référencés dans `media/` et réécrit leurs sources. `buildStandalonePresentationHtml` assemble un `index.html` contenant le CSS, le JavaScript et l’état public. Le ZIP contient aussi `course.json` et `fonts/`. Seule la sortie statique est destinée à l’hébergement public.

Lors d’une modification des exports, vérifier les anciens JSON et inspecter les données publiques pour détecter les chemins privés résiduels (notamment dans les métadonnées ou les intégrations personnalisées).
