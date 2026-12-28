# Usine 3D (`entrainements/usine.html`)

Une machine en 3D, déjà câblée à un automate : l'étudiant écrit le programme et la regarde obéir. Demande d'Olivier (27 décembre 2026) : « Est-ce que tu peux améliorer l'atelier ? t'inspirer de Factory I/O ». Ses choix : une première scène, le **tri de colis par taille** ; le **programme seul** (tout est câblé) ; pour les **BTS 1 et BTS 2** ; puis les pannes, la construction de sa propre ligne et ses machines du labo en vraie 3D.

Pas de bibliothèque : le moteur d'image, la physique et l'interface sont dans ce dossier. La page marche sur ordinateur, tablette et téléphone, et dans le dossier hors ligne.

## Ce que fait l'étudiant

- **Missions** (`missions.js`, `scenes.js`) : cinq, de la mise en marche au tri à cadence doublée. Il écrit le programme dans l'éditeur de Schéma simu (Ladder, GRAFCET, logigramme ou texte structuré), « Lancer » le charge, et il essaie lui-même au pupitre. « Vérifier » joue l'essai devant lui, six fois plus vite, et **s'arrête à l'instant de l'erreur** : la phrase dit ce qui s'est passé, « Revoir au ralenti » remontre les cinq dernières secondes.
- **Chacun sa commande** (`U.commande(qui)`) : ce qu'on pousse (les grands partent en bateau ou les petits en avion), le nombre de colis du lot (3 à 5) et la durée de la purge (2 à 5 s) changent d'un étudiant à l'autre. Le programme du voisin ne marche pas.
- **Pannes** (`pannes.js`) : la machine marchait, elle ne marche plus. Le programme est celui du constructeur, et il est juste. L'opérateur dit ce qu'il voit ; l'étudiant compare le voyant de l'étiquette (ce qui se passe sur la machine) et le tableau « Entrées, sorties » (ce que l'automate reçoit), puis répare.
- **Construire** (`construire.js`) : onze pièces à poser (tapis, arrivée, départ, toboggan, cellules basse et haute, poussoir, butée, pupitre, colonne, armoire). La pièce se pose toute seule au bon endroit, les adresses se donnent toutes seules, un tapis emmène ce qu'il porte. « Partager » donne un lien ou un fichier.

Notes (hors moyenne, comme les défis de Schéma simu) : mission 20, −2 par vérification ratée, −3 avec l'indice, 10 au moins ; panne 20, −4 par réparation inutile, −3 avec l'aide, 8 au moins.

## Ce que voit le professeur

- Espace prof, BTS 1 ou BTS 2, onglet **Schéma simu**, tableau **Usine 3D** : une ligne par étudiant, une colonne par mission, les pannes trouvées.
- **Cacher une panne pour la classe** : dans l'usine, « Missions », en bas (visible en aperçu professeur ou avec le compte du professeur). Choisir la panne et, si on veut, la phrase de l'opérateur : un lien et un code à scanner. Tous cherchent la même ; la note arrive dans le même tableau.
- **Donner une ligne à programmer** : la construire, « Partager », cocher ou non le programme, donner le lien.

Modules envoyés : `usine-tri1` à `usine-tri5`, `usine-panne-tri-<élément>-<nature>`, `usine-panne-prof-<empreinte>`.

## Liens directs

`usine.html#missions`, `#mission=tri3`, `#pannes` (une panne au hasard), `#panne=…` (la panne du professeur), `#construire`, `#ligne=…` (une ligne reçue).

## Les fichiers

| Fichier | Rôle |
|---|---|
| `image3d.js` | le moteur d'image (WebGL 1) : formes, soleil et ombres, caméra, rayon sous le doigt. Baisse la finesse tout seul sur un appareil lent. Il sert aussi aux machines en 3D de Schéma simu (`../schemas/machine3d.js`) |
| `monde.js` | la machine : catalogue des pièces (`U.PIECES`), physique des colis, entrées et sorties, pannes. Un pas = 1/60 s, toujours le même résultat pour la même graine |
| `formes.js` | l'allure des pièces en 3D |
| `scenes.js` | les scènes, leurs missions, le contrôle de chaque mission, le programme du constructeur, la liste des pannes |
| `usine.js` | la page : barre, vue, pupitre, étiquettes, panneau, liaison avec l'automate |
| `missions.js`, `pannes.js`, `construire.js` | les trois modes |
| `depart.js` | ce que l'adresse demande |
| `usine.css` | la mise en page ; `programme.css` est **fabriqué** (la fenêtre du programme, prise dans `schemas.html`) : `python3 outils/usine/css_programme.py` |

L'automate et l'éditeur viennent de `../schemas/automate.js` et `../schemas/programme.js` (modèle « usine » : 16 entrées, 12 sorties).

## Ajouter

- **Une pièce** : une entrée dans `U.PIECES` (`monde.js` : réglages, entrées et sorties, place prise, ce qu'elle porte, ce qui arrête un colis, ce qu'elle fait à chaque pas) et son dessin dans `D` (`formes.js`). Elle se pose dans « Construire » si elle est dans `PAL` (`construire.js`).
- **Une mission** : un objet dans `missions` (`scenes.js`). Son `essai` s'écrit comme une recette : `yield` laisse passer un pas de la machine. Une mission doit refuser un programme vide avec une phrase claire. **Ne jamais écrire de solution dans ce dossier : il est public.**
- **Une scène** : un objet dans `U.SCENES` ; `pilote` est la logique du constructeur, pour les pannes.

Après toute retouche de la machine, d'une mission ou du constructeur : `node outils/essais/usine.js --pannes` (refait la liste des pannes qui se voient vraiment), puis `node outils/essais/usine.js` (124 contrôles), puis le dossier hors ligne.
