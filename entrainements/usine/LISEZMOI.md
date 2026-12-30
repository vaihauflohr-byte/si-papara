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
- **Une scène** : un objet dans `U.SCENES` (`ligne(v)`, `vue` : l'angle de départ, `commande(v, i)` : la commande de l'étudiant en une phrase, `pancartes(v)`, `missions`). `pilote`, `symptomes` et `pannes` sont la logique du constructeur : une scène qui n'en a pas reste hors du mode « Pannes ». Elle apparaît toute seule dans « Missions », dans le tableau du professeur et dans les contrôles.

Après toute retouche de la machine, d'une mission ou du constructeur : `node outils/essais/usine.js --pannes` (refait la liste des pannes qui se voient vraiment), puis `node outils/essais/usine.js` (145 contrôles), puis le dossier hors ligne.

## Depuis le 28 décembre 2026

Demande d'Olivier : « Continue d'améliorer et de tester !!! ».

- **Deuxième scène, « Deux lignes, un seul tapis »** (`fus`) : la ligne A arrive tout droit, la ligne B par le côté, la jonction ne prend qu'un colis à la fois. Quatre missions : démarrage en cascade (TON, TOF, arrêt d'urgence sans reprise du délai), ressource partagée, chacun son tour (pas de famine), recette avec compteur. Changent d'un étudiant à l'autre : le délai, la taille du lot, la taille des colis de chaque ligne.
- **Le flux d'une mission** accepte en plus `seul: "arA"` (une seule arrivée donne des colis) et `espDe: { arA: [1, 1.2], arB: [2, 2.4] }` (un écart par arrivée). Sur la ligne qui arrive par le côté, garder un écart d'au moins 2 m : le tapis ne doit pas s'arrêter sous le colis qui entre.
- **Un tapis qui arrive par le côté** : le bout de la barrière du tapis qui reçoit sert de guide (`U.rives`, `g`), il ramène le colis au milieu de la bande. Rien à régler : il suffit que la fin d'un tapis touche le côté d'un autre.
- **Les colis tombés** se posent les uns sur les autres au lieu de se repousser, partent un peu de travers, et sont ramassés au bout de 15 s (`U.RAMASSE`) : une ligne sans sortie ne ralentit plus la page.
- **Le cadrage** : `Camera.voirTout` (`image3d.js`) calcule d'où voir toutes les pièces en entier, entre la barre d'état et les boutons ; la vue suit la taille de la fenêtre tant que l'étudiant ne l'a pas tournée. Les machines 3D de Schéma simu s'en servent aussi.
- **Essais** : le moteur de Safari (WebKit) aux tailles d'un iPad et d'un iPhone, des lignes construites au hasard avec des commandes au hasard, deux heures de tri sans arrêt. Les programmes justes des missions restent hors du dépôt.
- **Le programme suit le compte** (`usine.js`, `pousser`, `U.reprendreCompte`) : le programme d'une scène est gardé avec les schémas de l'étudiant (`schema_garder`), sous le nom réservé « Usine 3D · <scène> », 2,5 s après la dernière retouche. À l'ouverture d'une scène, si le compte a une version que cet appareil ne connaît pas, elle est reprise (« Annuler », dans l'éditeur, ramène celle de l'appareil). Aucune table de plus dans la base ; Schéma simu ne montre pas ces lignes (`editeur.js`). Pas encore fait : montrer ces programmes au professeur, et garder « Mes lignes » sur le compte.
- **Lisibilité** : le vert du bouton Départ et l'orange des points de niveau ont été foncés (contraste d'au moins 4,5). Au clavier seul, tout s'atteint et se voit.
- **Des fichiers d'âges différents sur un même appareil** : juste après une mise en ligne, le navigateur peut garder dix minutes un ancien fichier à côté d'un nouveau. Les appels d'un fichier vers une nouveauté d'un autre sont donc protégés (`U.reprendreCompte`, `Camera.voirTout`, `U.boitesDe` : sans eux, le comportement d'avant). À refaire pour toute nouveauté partagée entre deux fichiers.
- **Cadrage, suite** : `Camera.voirTout` reprend son calcul plusieurs fois (recentrer change un peu les tailles) et vérifie à la fin que tout est dans l'image ; marges séparées en haut (pancartes) et en bas (boutons). `outils/essais/machines3d.py` contrôle maintenant que chaque machine de Schéma simu remplit son cadre.

## Depuis le 29 décembre 2026

Demande d'Olivier : « Oui continue de travailler ».

- **Le professeur voit les programmes** : dans son espace (BTS 1 ou BTS 2, onglet « Schéma simu », tableau Usine 3D), la colonne « Programme » montre un bouton par scène où l'étudiant connecté a un programme sur son compte, même s'il n'a encore rien réussi (`assets/prof.js`, `carteUsine` ; `assets/backend.js`, `profUsineProgs` : il lit la table `schemas_eleves`, lignes « Usine 3D · <scène> », sans rien changer à la base). Un clic ouvre `usine.html#voir` dans un onglet : la scène, la commande et le tirage de CET étudiant, sur sa première mission pas encore réussie (`usine.js`, `U.voirEtudiant`). Le programme passe par le navigateur (clé `sip-usine:a-voir`, puis `sessionStorage` pour supporter un rechargement). Tant que le bandeau « Programme de … » est là, la mémoire est à part (`E.regard.mem`) : rien n'est écrit chez l'étudiant ni dans le travail du professeur, rien n'est envoyé au suivi. « Revenir à mon travail », ou ouvrir une autre scène, y met fin.
- **Troisième scène, « Remplissage de caisses »** (`rem`, `scenes.js`) : un tapis, une arrivée de caisses vides, une trémie, un départ qui n'accepte que les caisses pleines. Quatre missions : remplir (verrouillage de la vanne par B1 et B2), laisser le bec se vider (TON), compter une palette (CTU, S3), surveiller le remplissage (chien de garde, défaut mémorisé, acquittement). Changent d'un étudiant à l'autre : le temps d'égouttage, la taille de la palette, le délai du chien de garde.
- **Une pièce de plus, la trémie** (`doseur`, `monde.js` et `formes.js`) : une sortie (la vanne, `yv`) et deux entrées (une caisse est dessous, `pos` ; elle est pleine, `plein`). Réglage : le temps pour remplir une caisse (2, 3 ou 4 s). Elle se pose sur un tapis, comme une cellule. Elle dit `renverse` à la machine, avec la cause : `deborde` (plus de 110 %), `vide` (vanne ouverte sans caisse), `goutte` (la caisse est partie pendant que le bec se vidait).
- **Les caisses** (`U.COLIS.caisse`) : un colis ouvert, avec un niveau `plein` de 0 à 1,1. L'arrivée a un réglage de plus, « caisses à remplir » ; le départ et le toboggan aussi, « les caisses pleines » (à partir de 90 %).
- **Le flux d'une mission** accepte `goutte: 2.5` : le bec de la trémie met ce temps à se vider après la fermeture de la vanne.
- **Une panne posée par un essai** : `T.casser(piece, "bloque")` dans l'essai d'une mission (la mission 4 bloque la vanne) ; elle est enlevée dès que l'essai rend son verdict (`Essai.pas`), et encore par la page (`finirEssai`).
- **Construire** : la trémie est dans la palette (« Actionneurs »), la ligne de la scène dans « Mes lignes ». Deux remarques de plus : une trémie hors d'un tapis, une trémie sans arrivée de caisses.
- **Fichiers d'âges différents** : la scène ne s'inscrit que si le catalogue (`U.PIECES.doseur`) et les dessins (`U.DESSINS.doseur`) connaissent la trémie ; la palette n'affiche que les pièces connues des deux. Essayé avec onze mélanges de fichiers de la veille et du jour : aucune erreur.
- **Au téléphone** : une pancarte ou une étiquette ne se glisse plus sous l'état de l'automate, en haut à gauche, ni sous la colonne des vues, en bas à gauche : elle passe dessous pour le premier, à droite pour la seconde (`obstacles` et `placer`, dans `usine.js`). Essayé sur six missions à trois tailles d'écran : rien de caché, aucune étiquette sur une autre.
- **Essais** : `outils/essais/usine.js` contrôle la trémie et les caisses sans automate (21 contrôles de plus). Les programmes justes restent hors du dépôt.
- **Pannes à trouver sur la trémie** (`scenes.js` : `pilote`, `etapes`, `memo`, `symptomes`, `pannes` de la scène `rem` ; `pannes.js`) : 18 pannes, 12 symptômes (caisses qui passent sans s'arrêter, vanne qui ne s'ouvre pas, caisse qui déborde, produit sur le tapis…). La machine du constructeur remplit, laisse le bec se vider et surveille le remplissage ; elle ne compte pas la palette. « Missions » propose une recherche de panne par machine ; `usine.html#pannes=rem` ouvre celle de la trémie. Le professeur choisit la machine quand il cache une panne pour la classe.
- **La liste des pannes** est fabriquée et vérifiée par `node outils/essais/usine.js --pannes`, pour chaque scène qui a un `pilote` et une observation dans l'essai (`OBS`). Pour une nouvelle scène : écrire son `pilote`, ses `symptomes`, une fonction d'observation et une de classement dans l'essai, puis lancer `--pannes`.
- **La fenêtre « Les missions »** range chaque scène dans un volet (`details.fe-sc`, `U.o_scenes`) : celui de la scène en cours est ouvert, les autres montrent « 2 / 5 ». Les pannes et « Construire » restent ainsi à portée de vue.
- **Indices** des missions 3 et 4 du remplissage : une phrase de plus pour qui programme en GRAFCET (action « compter +1 à l'activation », condition `%C0.V >= n`, transition `t/X…/6s`). L'indice de la mission 1 est dit en mots, sans les équations. Les quatre missions ont été résolues en texte structuré et en GRAFCET (hors du dépôt).
- **Une panne trouvée** est envoyée avec le nom de la machine dans son titre (« Usine 3D · Remplissage · panne trouvée : … »).
- **Pannes à trouver sur la jonction** (scène `fus`) : 25 pannes, 13 symptômes (colis qui se heurtent, une ligne qui attend pour toujours, jonction bloquée après le premier colis…). La machine du constructeur démarre en cascade, ne laisse qu'un colis à la fois dans la jonction, et fait passer les lignes chacune à son tour ; elle ne suit pas de recette. Les trois scènes ont donc leurs pannes : 74 en tout, chacune essayée cinq minutes de machine sans débordement.
- **Une panne en cours par machine** (`pannes.js`, `enCours`, clé « cours:<scène> » dans la mémoire de l'étudiant) : passer du tri à la trémie ne fait oublier ni la panne commencée, ni ses réparations ratées, ni l'aide ouverte. Sans cela, changer de machine aurait effacé les pénalités. L'ancienne clé « cours » est encore lue pour sa machine.
- **Pas fait** : « Mes lignes » n'est pas gardé sur le compte.
- **Jonction : contrôles durcis (29 décembre, soir).** Trouvé en préparant le corrigé (hors dépôt) : chaque réseau et chaque transition des corrigés ont été retirés à tour de rôle pour voir ce que le contrôle laissait passer.
  - Règle de plus, « un seul colis à la fois » (`unAlaFois`, `scenes.js`, missions 2 à 4) : entre le départ d'un colis du bout de sa ligne et son arrivée devant B3, aucun autre colis ne doit avancer vers la jonction (sa cellule à 1 et son tapis en marche). Avant, seuls les colis qui se touchent étaient vus : une mémoire « A passe » jamais remise à 0 passait 6 fois sur 16. Rendre la jonction dès que B3 voit le colis (front montant) reste accepté.
  - Mission 2 : la ligne A est plus serrée que la ligne B (3,0 à 3,4 m contre 4,4 à 5,0 m). Avec le même écart sur les deux lignes, elles se calaient l'une sur l'autre : un colis de B n'arrivait jamais pendant qu'un colis de A passait, et une ligne B qui ne s'arrêtait plus après son premier colis était acceptée à tous les essais.
  - Mission 3 : « toujours la ligne B d'abord » reste accepté, et c'est voulu. La ligne qui arrive par le côté ne peut pas être serrée (2 m au moins entre deux colis) : B n'a jamais deux colis en attente, et ce programme donne exactement A, B, A, B. Le contrôle juge le comportement ; il ne peut pas l'écarter. « Toujours la ligne A d'abord » reste refusé.
- **Tri, mission 5 : le lot n'est plus compté (29 décembre, soir).** Trouvé en préparant le corrigé : un programme par scène, donc l'étudiant arrive à la mission 5 avec le compteur de la mission 4. S'il le gardait, la ligne s'arrêtait au bout du lot et le contrôle répondait seulement « Plus aucun colis n'arrive au bout », alors que l'énoncé ne disait rien du lot : refusé 12 fois sur 12, deux points perdus à chaque essai.
  - L'énoncé a une ligne de plus : « Le lot n'est plus compté : la ligne ne s'arrête plus au bout de N colis. », comme la mission 4 du remplissage pour la palette.
  - Le contrôle dit la cause : H3 allumée, « ton programme compte encore le lot de la mission 4 […] enlève le compteur » ; sinon la phrase d'avant, suivie du même conseil. `passer` accepte une fonction pour sa phrase.
  - Vérifié pour les autres passages d'une mission à la suivante, en gardant tout : tri 2 vers 3 et 3 vers 4 (lampe H2 gardée), jonction 1 à 4, remplissage 3 vers 4 (compteur de palette gardé) : acceptés.
