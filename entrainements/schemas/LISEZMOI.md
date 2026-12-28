# Atelier schémas — dessiner un schéma électrique, puis le simuler

**Nom sur le site : « Schéma simu »** (3 décembre, à la demande du professeur : « si tu peux appeler schéma simu ») :
titre et en-tête de la page, tuiles du tableau de bord, espace prof, cartouche des images, titre des résultats envoyés
au suivi (« Schéma simu · Défi 3 : … » ; l'espace prof reconnaît aussi les anciens « Atelier schémas · … »), accueil
hors ligne. Les fichiers (`schemas.html`, `entrainements/schemas/`), les clés du navigateur (`schemas:…`) et les
modules des résultats (`schemas-…`) gardent leur nom ; ce LISEZMOI dit encore « l'atelier schémas ».

**Noms des appareils** (3 décembre) : à l'import d'un fichier (et quand un schéma revient de « Mes schémas » ou du
compte), le nom d'un appareil garde jusqu'à 32 caractères (les autres réglages texte : 16). Les exemples du labo ont des
noms plus longs que 16 (« interrupteurs de proximité », « défaut extraction ») : coupés, ils ne retrouvaient plus leur
voyant dans la vraie armoire après un enregistrement. Ce qu'un élève écrit reste limité à 16 par sa case.

Page : `entrainements/schemas.html` (en ligne : https://si.ka-ilei.com/entrainements/schemas.html).
L'équivalent de Schemaplic (et en partie de CADe SIMU) dans le navigateur, sans rien installer : on dessine le
schéma de commande et le schéma de puissance avec les symboles normalisés (IEC 60617, comme en électrotechnique),
puis on appuie sur **Simuler**. On peut aussi câbler un **automate programmable** (programmé en **Ladder** ou en
**GRAFCET**, en **logigramme** (blocs, FBD) ou en **texte structuré** (ST) dans la page) et un **variateur de vitesse** (rampes, deux sens, consigne 0-10 V), et les faire travailler ensemble.

- HTML, CSS et JavaScript « à la main » : aucune bibliothèque, aucun CDN. Une fois ouverte, la page marche sans réseau
  (le service worker du site garde chaque fichier au premier passage).
- PC (souris, clavier), tablette et téléphone (toucher, glisser, pincer pour zoomer), mode clair et mode sombre.
- Tout reste dans le navigateur de l'élève (rien n'est envoyé) : schéma en cours, copies, réussite des défis.

## Où la trouver sur le site

- **BTS 1 et BTS 2** (STI et ADM) : sur le tableau de bord rangé par unité d'épreuve, tout en haut et au même niveau que les
  unités (3 décembre), la rubrique « Atelier · Schémas » et sa tuile « Atelier schémas », avec le nombre de défis réussis ; puis,
  sous U51, les systèmes du labo (station de pompage, salle de spectacle, banc Harmotris) et « Trouver la panne » (les dépannages) ;
  en BTS 2, sous U61 · U62, « Schémas des projets » (le parcours « Projets BTS »).
- **Terminale SI** : une tuile dans « Aller plus loin », avec les outils du bac.
- Liens directs, pour un exercice donné en classe :
  - un défi : `entrainements/schemas.html#defi=d2-maintien` (identifiants plus bas) ;
  - un exemple : `entrainements/schemas.html#exemple=etoile-triangle` ;
  - la liste des défis : `#defis` ; un parcours : `#defis=projets` (identifiants des parcours : `PARCOURS`) ; les dépannages :
    `#depannages` (la fenêtre s'ouvre à la bonne section).

## Comment l'élève s'en sert

1. **Poser un symbole** : le choisir dans la liste de gauche (au téléphone : bouton « Symboles »), puis cliquer
   (toucher) sur la feuille. À la souris, on peut aussi le glisser sur la feuille. `R` le tourne avant de le poser.
2. **Tirer un fil** : glisser d'une borne à une autre ; le fil se trace à angles droits et contourne les symboles.
   Outil **Fil** (`F`) : clic de borne en borne, un clic dans le vide fait un coin, un double-clic finit le fil.
   Les bornes encore libres sont entourées d'orange, les bouts de fils reliés à rien de rouge. Deux fils qui se
   croisent ne sont pas reliés ; un fil qui arrive sur un autre y est relié (point de jonction).
3. **Régler** : cliquer sur un symbole ouvre ses réglages à droite (au téléphone : la poignée en bas) : repère
   (KM1, S2…), numéros des bornes, tension de la bobine ou du voyant, retard d'une temporisation, couleur d'un
   voyant, calibre d'une protection, potentiel d'un repère (L, N, L1, +24 V…), plaque d'un moteur 6 bornes.
4. **Simuler** : les fils sous tension se colorent (L1 rouge, L2 orange, L3 violet, N et 0 V bleu, PE vert), les
   bobines alimentées deviennent jaunes, les contacts sont dessinés ouverts ou fermés comme ils le sont, les voyants
   s'allument, le rotor du moteur tourne avec une flèche et « sens 1 / sens 2 ». On clique sur les organes de commande :
   - bouton poussoir : appuyé tant qu'on garde le doigt (ou la souris) dessus ; **double-clic** (ou 📌 dans la liste
     « Commandes ») : il reste appuyé ; un clic le relâche. Deux doigts sur deux boutons, ça marche aussi ;
   - arrêt d'urgence : il reste enfoncé, un deuxième clic le déverrouille ;
   - sélecteur, interrupteur, fin de course, capteur : un clic change leur état (sauf ceux qu'une partie opérative
     actionne : une bulle dit que c'est le chariot ou l'eau qui le fait) ;
   - relais thermique (le symbole de puissance ou ses contacts 95-96 / 97-98) : un clic = **surcharge**, un autre = réarmement ;
   - sectionneur, disjoncteurs : un clic ouvre ou ferme, ou réarme après un déclenchement ; fusible fondu : un clic le remplace ;
   - contacteur, quand le schéma a un module de sécurité (sa carte dans « Commandes ») : « Souder (panne) » soude ses pôles :
     ils restent fermés, et son contact NF reste ouvert (contact miroir) ; « Réparer » les remet en état.
   Le panneau de droite donne les mêmes commandes en gros boutons, « ce qui se passe » (alertes) et un journal daté.
   **La machine en grand** (`machine.js`) : quand le schéma a une partie opérative, la simulation la redessine en grand,
   en relief, à côté de la feuille (en bas sur une tablette ou un téléphone), avec une phrase qui dit ce qui se passe.
   Toutes les parties opératives l'ont : barrière, chariot, cuve, tapis, tri, monte-charge, station de pompage et, depuis
   le 2 décembre (demande d'Olivier : « continue sur tous les systèmes »), le four, le surpresseur, la chaudière vapeur,
   l'injection de produit, le silo à drêche, la station de pompage du labo (redessinée le 2 décembre comme le vrai banc
   SPBE-C, d'après sa photo et son synoptique : le châssis jaune sur roulettes ; en haut, la cuve transparente en deux, le
   réservoir à gauche avec NRH, NRI, NRB, le bassin de reprise à droite avec NBH, NBB, et dans chacun le tuyau en U qui
   arrive par le haut ; dessous, les vannes V1, V2, V3 à poignée rouge — en travers du tuyau : fermée, le long du tuyau :
   ouverte — qui tombent dans le puits d'exhaure ; en bas, les trois pompes ; P1 remonte au bassin par C1, l'élément
   démontable et le manomètre, qui monte quand P1 refoule ; P2 et P3, par C2 et C3, puis le clapet anti-siphon C4, au
   réservoir ; V4, la vidange ; à droite, le coffret de confinement) et la salle de spectacle (3SA, en coupe : les
   gradins et le public, la scène, le thermomètre ; sur le toit, le soufflage avec ses résistances et l'extraction), et le
   banc Harmotris (le coffret coupé : les trois halogènes, leur halo qui suit le gradateur et la chaleur qui monte, les deux
   ventilateurs et l'air qui sort par le toit ; le thermomètre du coffret et le seuil du thermostat ; l'afficheur du
   neutre ; la porte vitrée, qu'on ouvre d'un clic : Q1 déclenche). Depuis le 3 décembre, la **barrière** et le
   **monte-charge** sont dessinés comme ceux du labo. La barrière : le fût est l'armoire DECMA PARK telle qu'elle est sur
   la photo du labo (`Barriere.jpg` du Drive) : haute et étroite, crème, sur roulettes ; en haut de la face avant, le
   bandeau (blanc, vert, rouge, noir, la poignée jaune et rouge de Q1, noir) ; dessous, la grande porte vitrée (le
   triangle de danger, la serrure ; derrière, la **manivelle**, qui fait un demi-tour de la lisse baissée à la lisse
   levée, le motoréducteur vert, M, et les modules sur leurs rails) ; dessus la balise orange, qui clignote si un voyant
   du schéma s'appelle « balise », « flash » ou « gyrophare », et l'arrêt d'urgence ; la lisse part de derrière le fût ;
   les boucles sont les deux **tapis** sombres bordés d'un ruban jaune et noir (verts quand ils détectent la voiture) ; la
   borne s'appelle « ticket » (le bouton TICKET du bandeau). Le monte-charge : le bâti en profilés alu fermé de panneaux
   transparents ; dessus, le treuil (le **tambour jaune** qui enroule le câble, le réducteur, le moteur et son frein) ;
   la cabine blanche et, au fond, le **contrepoids** (un cadre blanc, ses masses sombres derrière une fenêtre), qui
   descend quand elle monte ; en bas (étage 1) la **porte battante**,
   en haut (étage 2) la **porte guillotine**, transparentes : c'est la porte de l'étage où est la cabine qui s'ouvre (en
   rouge) ; à chaque étage la boîte d'appel (blanc, vert ; le rouge s'allume si un voyant s'appelle « indisponible » ou
   « porte ouverte ») et le contact de porte. Ce
   qui bouge suit la simulation (la porte et la chaleur du four, l'eau dans le ballon, la flamme et le niveau de la
   chaudière, les impulsions du compteur et les coups de la pompe doseuse, la vis et la drêche qui tombe, l'eau des trois
   réserves et les électrodes qui s'allument, l'air soufflé, chaud ou non, et l'air extrait en PV ou en GV). On clique
   sur le dessin ce qu'on manœuvre à la main : la porte du four, les trois robinets du surpresseur, la purge et la vanne
   de vapeur de la chaudière, le bidon de produit (un plein), la remorque du silo (elle arrive ou repart), les vannes V1,
   V2 et V3 du labo, le public de la salle (vide, à moitié, pleine) — aussi au clavier (Tab, puis Entrée). Le bouton du haut fait l'action principale
   (« Ouvrir la porte », « Ouvrir la purge », « Une remorque arrive », « Bidon plein » ; « Ouvrir la porte » du coffret
   Harmotris). L'armoire du banc Harmotris : sa vraie porte (voir « Les vraies armoires du labo » plus bas) ; derrière,
   ses 13 contacteurs et le transformateur Dyn11 (les limites de l'armoire générique sont passées à 20 boutons, 20
   voyants, 14 contacteurs ; un gradateur y est un bouton rond qui s'éclaire quand il est allumé).
   **L'armoire** (`machine.js`, 2 décembre, demande d'Olivier : « les boutons, l'armoire en fonction de ce que l'on met ») :
   pendant la simulation, l'armoire est dessinée en grand, remplie avec ce que le schéma contient — à droite de la feuille
   sur PC, en bas sur une tablette ou un téléphone (« Réduire » la plie). Sous une partie opérative, elle accompagne la
   machine ; sans machine, elle est seule, avec une ligne d'état (« Au repos », « Enclenché : KM1 », « Hors tension : le
   sectionneur Q1 est ouvert », « Q4 est ouvert : son départ n'est plus alimenté », « U1 à 25 Hz », en rouge « F1 a
   déclenché : trouve pourquoi, puis réarme-le » ou « U1 est en défaut ») et une bulle courte au lancement (ce qu'on peut
   toucher). Pas d'armoire seule pendant la
   mise en service guidée (sa fiche prend la place) ni en lecture de schéma. Au téléphone, les bulles se posent sur le
   haut de l'armoire (le schéma, remonté au-dessus d'elle, reste libre) et l'armoire seule s'efface pendant que
   l'analyseur de réseau est ouvert ; sur PC, la pince et l'analyseur s'affichent à gauche de l'armoire (ou de la machine).
   - **La porte** : la poignée du sectionneur (jaune et rouge, 0 / I), les afficheurs et le régulateur (leur valeur), les
     voyants dans leur couleur, l'avertisseur (il vibre), les boutons dans leur vraie couleur (NF EN 60204-1 : marche
     verte « I », arrêt rouge « O », réarmement ou acquittement bleu « R », d'après le nom écrit sur l'étiquette, sinon
     d'après le contact : NO vert, NF rouge), le coup de poing rouge sur fond jaune, les sélecteurs et interrupteurs, les
     potentiomètres (chaque clic les tourne d'un quart), les commutateurs à positions (la manette tourne, la position est
     écrite dessous ; chaque clic passe à la suivante).
   - **Par la vitre, les rails** : protections (sectionneur porte-fusibles, disjoncteurs avec leur indicateur I / O,
     disjoncteur moteur, différentiel et son bouton test, fusibles, transformateur, alimentation 24 V s'il y a un +24 V,
     CPI, l'alimentation 24 V dessinée), contacteurs et relais thermiques, relais, temporisations, télérupteurs, relais
     statiques, module de sécurité (voyant d'alimentation et voyant des sorties), relais de contrôle de niveau (voyant
     vert : alimenté ; jaune : son relais colle), puis l'automate ou le module logique Zelio (12 entrées ; ses entrées et
     ses sorties s'allument ; le TSX 37 : 16 entrées, 12 sorties), le variateur
     ou le démarreur (sa fréquence), le transmetteur d'alarmes, et le **bornier X1** (une borne par fil qui part vers le
     terrain, d'après le repérage du folio).
   - Tout se manœuvre comme sur le schéma : poignée, levier (ouvrir, fermer, réarmer), bouton test du différentiel,
     relais thermique (un clic : test, il déclenche ; un autre : réarmement), fusible fondu (un clic le remplace ; le
     sectionneur garde la position de sa poignée). Une étiquette se clique pour écrire le nom de l'élément (rangé dans le
     schéma) ; celles des appareils sans nom (protections, relais) sont fixes.
   - **Dans l'habitat** (des lampes, des prises ou une borne de recharge, sans moteur ni automate) c'est le **tableau
     électrique** : les protections et les télérupteurs sur les rails, et dessous, « Dans les pièces », les interrupteurs
     et boutons poussoirs (plaques murales), les lampes, qui s'allument, et la borne de recharge (écran vert quand elle
     charge ; un clic branche ou débranche la voiture).
   - **La station de pompage suit le vrai programme de sa platine (3 décembre)**, demande d'Olivier : « pour le fonctionnement
     automatique de la station de pompage, elle est fausse l'automatisation », puis « corrige le reste également », avec le
     programme du Zelio (« PLATINE ZELIO SPBE SR3 V2.1 », gardé hors du site). Le programme de l'exemple `spbe` est maintenant
     celui-là, redit en GRAFCET (12 étapes, trois séquences en parallèle, les temporisations TT2 15 s et TT3 5 s, les défauts
     MANQUE D'EAU, BASSIN A SEC, RESERVOIR SEC et l'afficheur du Zelio) ; le câblage suit le folio 04 : I1 à I5 les relais de
     niveau, I6 KA1, I7 S4, I8 S11, I9 S12, IA à IC S5, S7, S9 ; Q1 H3, Q2 H11, Q3 à Q5 KM1 à KM3 et les lampes des boutons
     S5, S7, S9 (H5, H7, H9) ; la chaîne de sécurité avant S2 et S1, et KA1 13-14 qui maintient KA1 et alimente le commun des
     sorties. La version 2.1 n'a plus de marche manuelle ; à la demande d'Olivier (« Marche manuelle »), celle de la version de
     2013 du programme est revenue le même jour : le cycle ne part qu'avec S4 sur AUTO ; S4 sur MANU l'arrête, et S5, S7, S9 font
     tourner P1, P2, P3 tant qu'on appuie (P2 et P3 seulement si l'eau touche NBB : la version de 2013 laissait tourner P3
     sans eau ; protégée comme P2, « Ok » d'Olivier). Sur la porte, POMPE 3 MARCHE est S9 comme au folio 04 (son contact est S8
     aux folios 05 et 06, sa lampe S9 au folio 05 ; l'indice C du même dossier, 03ET04C, donne S5, S7, S9 aux marches et S6, S8,
     S10 aux arrêts). L'essai et les pannes du dépannage `p6-spbe` suivent.
   - **La station vérifiée folio par folio (3 décembre, soir)**, demande d'Olivier : « Ok vérifie tout le reste ! ». Le dossier
     de la platine (03ET04E : puissance, détecteurs de niveaux, entrées/sorties, boutons de porte, implantation, nomenclature),
     celui du coffret de confinement (03ET01H, Deltalab, gardé hors du site lui aussi), la notice de la SPBE-C et la photo du
     banc, comparés à l'exemple `spbe`. Corrigé : (1) le 24 V ~ de la commande vient du **coffret** (son transformateur T10,
     230/24 V 100 VA, entre L3 et N derrière le disjoncteur différentiel), par X1 9-10 : il n'est plus derrière F1 et F5, qui
     n'alimentent que U1 (un fusible de F1 sur L1 ou F5 fondu : KA1 reste en énergie, le Zelio s'éteint) ; (2) les repères du
     coffret sont ceux de son dossier : **Q11** et **T10** (avant : Q0 et T1) ; (3) les relais de niveau ont, comme au folio 03,
     leur borne **18 au +24 V** et **15 vers l'entrée** du module (le symbole du relais de niveau : 18 et 16 en haut, le commun
     15 en bas) ; (4) les voyants H3 (défaut) et H11 (départ cycle) sont **verts** sur le schéma, comme sur la porte (tête
     ZB4BW33 à la nomenclature, photo du banc) ; (5) P3 protégée en manuel (plus haut). Vérifié sans écart : les calibres
     (F1 4 A aM, F2 0,5 A gG, F4 1 A aM, F5 2 A gG, Q1 1-1,6 A, Q2 0,63-1 A, F3 0,63-1 A), les moteurs (0,63 et 0,37 kW), la
     chaîne de sécurité, KA1 et ses contacts, les entrées et sorties du module, les lampes des boutons, la porte (12 postes)
     et le coffret, les volumes (puits 60 L, bassin et réservoir 25 L), les cinq électrodes, le réglage à 10 kΩ. Pas dessinés
     (au coffret) : l'interrupteur principal Q10, les fusibles de T10, le bloc logique de sécurité et ses deux contacteurs, le
     pont 7-8 de X1. Notés sans rien changer : la nomenclature donne un module SR1A201BD, le programme 2.1 est pour un
     SR3B261BD ; la notice donne 0,75 kW pour P1, le folio 02 0,63 kW (gardé).
   - **Vérifiée encore (4 décembre)**, demande d'Olivier : « Vérifie encore ». Le programme relu bloc par bloc dans les deux
     fichiers (2.1 et 2013) : les étapes, les transitions, les trois temporisations, les sorties et la marche manuelle sont
     bien ceux de l'exemple. Un écart corrigé : quand deux blocs TEXT sont actifs, le Zelio montre celui de **plus grand
     numéro** (manuel Zelio Logic) : RESERVOIR SEC (B17) passe avant BASSIN A SEC (B16), avant MANQUE D'EAU (B15) ; la liste
     `afficheur` de `progSpbe` est dans cet ordre (avant : l'inverse ; seuls BASSIN A SEC et RESERVOIR SEC peuvent venir
     ensemble). Le voyant départ cycle (Q2) est dans le Zelio la mémoire de marche ; ici les étapes de la séquence du bassin :
     le même voyant. Textes précisés (le fonctionnement de `p6-spbe`, les commentaires) : l'appoint et le remplissage du
     réservoir n'attendent que le bassin rempli (X3) ; RESERVOIR SEC ne vient que P2 et P3 en marche (étape 6). S9 pour
     POMPE 3 MARCHE confirmé par l'indice C du dossier (03ET04C). Relus sans écart : la notice 2005DC02 (2007), la photo
     (réservoir à gauche avec V1 et V2, bassin à droite avec V3, P1 à droite avec son manomètre).
   - **Les vraies armoires du labo** (2 décembre, question d'Olivier : « Est-ce que tu respectes le visuel réel des
     armoires de la station de pompage ou de l'harmotris ou du cine3S ou autre … ») : pour la station SPBE-C et la salle
     3SA (et le banc Harmotris, plus bas), l'armoire n'est plus l'armoire générique mais **la vraie**, d'après les documents du Drive (dossier technique de la
     SPBE-C pages 12 et 18, folio 06 d'implantation, photo du banc ; pour la 3SA, l'emplacement des commandes et les
     plaques de la face avant). Le **coffret de confinement** de la SPBE-C (beige) : la zone 1 en haut (arrêt d'urgence,
     plastron « Coffret de confinement » avec MARCHE PORTE OUVERTE, SOUS TENSION — il suit Q11 —, les clés n°421 et n°455,
     MISE EN ÉNERGIE ; l'interrupteur principal sur le côté), par la vitre la platine (zone de sécurité Q11, T10 ; borniers X1,
     X2, X5, X3, X4 ; les rails dans l'ordre du folio 06 : U1, F5, F2, F1 ; le Zelio U7 et les relais de niveau U2 à U6 ; KA1, Q1, Q2,
     F4 ; KM1 à KM3, F3), et la **zone 3** « Station de pompage SPBE » : ses 12 postes à leur place (POMPE 1/2/3 MARCHE,
     DÉFAUT, DCY, MISE EN ÉNERGIE ; POMPE 1 ARRÊT, un bouchon, POMPE 2 3 ARRÊT, MODE DE MARCHE MANU · AUTO, ACY, MISE HORS
     ÉNERGIE), avec leurs boutons lumineux (la lampe est le voyant du schéma qui porte ce nom : S1 · H1, S11 · H11).
     L'**armoire de gestion d'énergie** de la 3SA (vert clair) : les balises en haut (blanche, verte, orange, rouge), la
     face avant en cinq blocs à plaques noires gravées (mise en service ; désenfumage et pupitre UniOP, qui affiche la
     température lue et la consigne ; éclairage ; chauffage ; extraction), IP VERROUILLÉS sur le côté, la poignée de Q1,
     et « derrière la porte » les protections et l'automate. Un poste que le schéma n'a pas est **grisé** (« pas câblé dans
     ce schéma ») ; ce qu'un élève ajoute va dans une rangée « ajoutés au schéma ». La vraie armoire n'est prise que si le
     schéma a la partie opérative du labo et au moins la moitié de ses boutons ; sinon (un schéma d'élève), c'est
     l'armoire générique. Petite (en bas de la feuille, au téléphone), la zone 3 de la station passe devant la platine (c'est
     elle qu'on touche) et ses 6 colonnes tiennent sans défiler ; au téléphone, les blocs de la salle se suivent de côté.
     La **porte du banc Harmotris** (d'après la photo « PC, face avant » de la notice MDG9AD191, page 44) : la porte
     blanche où le schéma de puissance est imprimé (le synoptique, redessiné en simplifié : l'arrivée, le transformateur de
     séparation T1, le bus des lampes, les filtres, le variateur ATV et son moteur, le filtre actif), et chaque commande à
     sa place dessus : SOUS TENSION ; la source SÉPARÉ – 0 – DIRECT et ses deux voyants ; l'afficheur de la température du
     neutre (son aiguille suit θN) ; S7 (réseau direct, commutateur lumineux vert) ; les six commutateurs lumineux bleus
     des filtres (S8, S9, S10 à droite, S14 près du variateur, S5 et S6 en bas), dont la lampe s'allume dedans ; les trois
     variateurs de lumière (plaques blanches) et les commutateurs des lampes ; la charge EXTERNE / INTERNE ; les boutons
     lumineux I et O du variateur, AR 0 AV, CONSIGNE VITESSE ; le coup de poing. La balise sur le toit ; sous la porte, le
     flanc gauche (la clé de la sécurité porte SA0, le voyant H3) ; derrière la porte, les protections et les contacteurs.
     Les tailles suivent la largeur de la porte (au moins 26 px pour le doigt) ; aucune commande n'en chevauche une autre.
     Les voyants de la source et de la charge (H4, H5, H6, H7) sont **verts** et le commutateur du filtre CEM (S14) **bleu**,
     comme sur la notice (3 décembre).
     La **barrière du grand atelier** (DECMA PARK, 3 décembre, « n'oublie pas le monte-charge, la barrière électrique ») :
     l'armoire crème ; dessus la balise flash et l'arrêt d'urgence ; le **bandeau** de face avant dans l'ordre du vrai
     (SOUS TENSION, MARCHE, ARRÊT, POM, la poignée de Q1, TICKET = le bouton du badge, S2) ; ce que le schéma ajoute (H1,
     H2) va sous le bandeau ; derrière la vitre, la grille de commande (F2, Q1, l'alimentation 24 V, KM1, KM2, F1,
     l'automate, le bornier X1) et le clavier à code ; sur le côté, la clé PORTE EN FONCTIONNEMENT. Les plaques sont
     blanches à bord noir, et un clic y écrit un nom (`plaqueV`). Au téléphone et sous la machine (tablette), le dessus et
     le côté ne s'affichent que si le schéma y a quelque chose (un arrêt d'urgence, une balise, la clé : classe `utile`).
     Le **monte-charge du labo** (3 décembre) : la porte grise en **deux rangées de sept** (des bouchons noirs aux places
     vides, comme sur le vrai : SOUS TENSION, ARRÊT D'URGENCE, MARCHE ; VITESSE 0-50 Hz, ARRÊT = S1) ; les **deux boîtes
     d'étage** (étage 2 en haut, étage 1 en bas : ÉTAGE 2 = S2 qui monte, ÉTAGE 1 = S3 qui descend, le voyant
     INDISPONIBLE, le buzzer) ; derrière la porte, l'intérieur (le variateur U1 et sa fréquence, les protections,
     l'automate). Les boutons qui montent et descendent sont ceux que le programme de l'automate nomme en premier
     (`@monter`, `@descendre`, `@arret`, lus dans `prog.noms`). Les étages s'appellent comme sur le vrai partout pour le
     monte-charge : **étage 1** en bas, **étage 2** en haut (réglages, nomenclature, dessin de la feuille, phrases).
     Au téléphone, si la machine et son armoire sont plus hautes que l'écran (le monte-charge), le panneau reste sous la
     barre d'outils et **défile** jusqu'aux boîtes d'étage.
     Le **vrai monte-charge du labo** (exemple `mc-labo`, 4 décembre) a sa propre entrée de `VRAIES` (choisie quand la
     partie opérative a `porte1`) : les vrais repères sur la porte (L1, S5, S7 ; P1, S6) et dans les boîtes d'étage (en
     haut S11 · L9 blanc, S9 · L7 vert, L3, le buzzer L5 ; en bas S10 · L8, S8 · L6, L2, L4 ; à chaque étage son arrêt
     d'urgence, AU et S1). La porte garde sa largeur : la poignée passe dessous s'il le faut, ce que le schéma ajoute
     toujours. Sur la scène : les deux portes palières, S12 (cabine en face de la porte 1), les surcourses, et trois
     commandes à la main (« ▲ volant », « ▼ volant », « machinerie »).
   **Moteur deux vitesses** (catégorie « Récepteurs », « Moteur 2 vitesses », couplage Dahlander, 1er décembre) : un
   seul bobinage, six bornes. Petite vitesse : le réseau sur 1U, 1V, 1W, et 2U, 2V, 2W restent libres ; grande vitesse :
   le réseau sur 2U, 2V, 2W, et 1U, 1V, 1W reliées entre elles (par un troisième contacteur) : il tourne deux fois plus
   vite, dans le même sens si l'ordre des phases est le même. Les deux à la fois, ou la grande vitesse sans relier 1U
   1V 1W : il est mal couplé, ne démarre pas et chauffe (« ce qui se passe » dit pourquoi). Deux réglages : la
   puissance en petite et en grande vitesse (le courant de chacune, pour régler les deux relais thermiques).
   **Module de sécurité** (catégorie « Contacteurs et relais », `module`, repère KA, 1er décembre) : le relais de sécurité
   d'un arrêt d'urgence, alimenté en 24 V continu entre A1 et A2. **Deux canaux**, S11-S12 et S21-S22, chacun fermé par un
   contact de l'arrêt d'urgence ; une **boucle de réarmement** S33-S34 : le bouton de réarmement en série avec les contacts
   NF des contacteurs commandés (la **boucle de retour**). Sorties de sécurité 13-14 et 23-24 (fermées quand il est armé),
   sortie de signalisation 41-42 (NF : fermée quand il ne l'est pas). Il s'arme quand la boucle S33-S34 se ferme (on appuie
   sur le réarmement), les deux canaux fermés : jamais tout seul, même à la mise sous tension. Il retombe dès qu'un canal
   s'ouvre ; si **un seul canal** s'est ouvert (l'autre ponté, ou un contact soudé), il refuse de se réarmer tant que les
   deux ne se sont pas ouverts ensemble. Contacteur soudé : son contact NF reste ouvert, la boucle de retour aussi, il ne
   se réarme pas, et « ce qui se passe » le dit. Sur le dessin : deux voyants (canal 1, canal 2) et son état (« armé »,
   « pas armé », « un seul canal »).
   **Le Ciné 3S, la salle de spectacle du labo** (2 décembre, demande d'Olivier : « que le schéma sorte sous forme d'atelier
   où il peut tester le système » ; le constructeur l'appelle « Specta-Simul 3SA », le labo « Ciné 3S » : c'est le nom
   affiché depuis le 4 décembre ; les identifiants `3sa`, `p7-3sa` restent) : l'exemple `3sa` (Exemples → Systèmes du
   labo) est la platine de la salle redessinée sur un folio, avec ses repères ; le dépannage `p7-3sa` y cache une panne du
   CCF. Ses appareils, aussi dans la palette :
   - **Transformateur de séparation** (`transfo3`, « Alimentation », repère TR) : triphasé 400 V / 400 V ; ce qui est
     branché à son secondaire forme un **îlot IT**, isolé de la terre, même quand le réseau est en TT. Un premier défaut
     d'isolement d'un moteur de l'îlot ne coupe rien (le symbole dit « 1er défaut ») ; le contrôleur d'isolement branché
     sur l'îlot le signale (son contact 11-14 se ferme). Un deuxième, sur une autre phase : court-circuit par la terre, la
     plus petite protection en amont déclenche (« 2e défaut ! »).
   - **Interrupteur de proximité** (`inter_sect`, « Protection », repère IP) : un interrupteur-sectionneur 3 pôles
     cadenassable, près du moteur. Deux symboles au même repère font six pôles, manœuvrés ensemble (IP1 coupe les deux
     bobinages du moteur deux vitesses) ; un contact au même repère suit la poignée (IP1 21-22 allume H15). Réglage : fermé
     ou ouvert au départ (il vaut pour les deux symboles). En simulation : Ouvrir, Fermer.
   - **Commutateur à positions** (`commutateur`, « Commande », repère S) : une manette à plusieurs positions (MANU / 0 / AUTO,
     0 / PV / GV / AUTO…) ; un symbole par contact, tous au même repère, chacun fermé dans sa position (écrite à côté du
     contact). Les positions et celle du départ valent pour tous les contacts de la manette. En simulation : un clic sur le
     symbole (ou sur la manette dans l'armoire) passe à la position suivante ; la liste des commandes donne chaque position.
   - **Automate TSX 37** (réglage « Modèle » de l'automate) : 16 entrées %I0.0 à %I0.15, 12 sorties à relais %Q0.0 à %Q0.11
     (communs C0 pour %Q0.0 à %Q0.3, C1, C2), une entrée 4-20 mA %IW3.0 (0 à 4 mA… 10 000 à 20 mA ; le fil coupé : en
     dessous de 0) et des mots %MW0 à %MW511 (entiers de −32 768 à 32 767), lus et écrits en texte structuré ; la table
     d'animation du programme montre les mots.
   - **Salle de spectacle** (partie opérative `salle`) : l'extraction (un moteur deux vitesses), le soufflage (un moteur ; les
     résistances du chauffage sont dans sa gaine), les luminaires, le public (0 à 200), l'air du dehors. La sonde PT100 et
     son transmetteur 4-20 mA (−50 à +50 °C) donnent la température à %IW3.0. Le **pupitre opérateur** (Magelis, sur la
     carte de la salle pendant la simulation) écrit dans l'automate la consigne (%MW201, en °C), l'écart de ventilation
     (%MW202) et l'hystérésis du chauffage (%MW203), en dixièmes de °C, et affiche %MW200 (la température calculée par
     l'automate). Sur le dessin, en coupe : l'extraction sur le toit (un jet d'air en PV, deux en GV), le soufflage et ses
     résistances (rouges quand elles chauffent), le public, le thermomètre, le pupitre. Des résistances sous tension sans
     soufflage : alerte (elles risquent de griller ; pas pendant le démarrage du soufflage).
   **Complété le 4 décembre** (« c'est toujours dans le même dossier », le dossier Cine3s du Drive : folios 1 à 7, le
   raccordement du TSX 37, l'automatisme ; gardé hors du site et de GitHub) :
   - **Gradateur commandé en 0-10 V** (réglage « Commande » du gradateur : bouton et molette, ou « 0-10V ») : ni bouton
     ni molette, deux bornes de commande 5 (+) et 6 (−) ; sa puissance suit la tension (0,5 V : éteint ; 10 V : à fond ;
     loi linéaire entre les deux). Au Ciné 3S, GR1 (par FU7, sur Q3) donne les rampes latérales E4, E5 ; l'automate le
     commande par sa **sortie analogique %QW0.10** (bornes AQ0 et 0V, sur le côté du TSX ; %QW0 dans le programme, en
     volts, de 0 à 10), les fils 220 et 221.
   - **BAES et télécommande** (réglage « Télécommande » du BAES ; la **télécommande** `telecommande`, « Signalisation »,
     repère U) : la télécommande est alimentée en 230 V (L, N), avant le contacteur général ; ses bornes + et − vont à
     celles du BAES. Sans secteur, le BAES allume ses lampes de sécurité sur sa batterie ; **EXTINCTION** le met au repos
     (ses lampes s'éteignent : la batterie est gardée pour une coupure pendant l'ouverture), **ALLUMAGE** le rallume. Les
     délais du fabricant : le voyant de la télécommande reste allumé 5 s ; secteur présent, ALLUMAGE allume les lampes 3 s
     après le voyant, EXTINCTION les éteint à la fin du voyant ; sans secteur, tout de suite. Au Ciné 3S : E3 sur Q3 après
     KM1 (KM1 retombé, il s'allume), U2 par FU2 avant KM1.
   - **Désenfumage** : le déclencheur DM (un arrêt d'urgence, « déclencheur » dans ses commandes) ouvre la chaîne de KM1 et
     colle KA3 (la commande incendie, %I0.13 : le programme arrête tout et repasse en manuel) ; KM1 retombé (KM1 21-22),
     KMDEF colle : par **Q11** (disjoncteur magnétique seul : on ne coupe pas le désenfumage pour une surcharge) et KMDEF,
     le réseau TT alimente la grande vitesse de M1 (jusqu'à IP1) ; KMDEF 33-34 colle KM51 (le fil 147) ; KMDEF allume
     aussi H3 et le **diffuseur sonore** H4.
   - **La salle** donne aussi l'**éclairement** (en lux, sur sa carte) et, sur sa carte et dans l'armoire, le **pupitre** :
     la touche **Spectacle** (le mode, %MW204 : 0 manuel, 1 la simulation) et le **message** de la simulation (%MW220 :
     Préparation du spectacle, Allumage de la salle, Bande-annonce, Début du spectacle, Spectacle, Entracte, Fin du
     spectacle, Hors spectacle).
   - **Le programme** (ST, environ 6 500 caractères : la limite d'un programme ST passe de 6 000 à 12 000) suit
     l'automatisme du dossier : le mode manuel (S5 : la rampe monte en 10 s, GRAD de 0 à 10 000 par pas de 100 tous les
     0,1 s, %QW0 = GRAD / 1000, puis le fixe KM3 ; S6 : le fixe s'éteint, la rampe descend ; KA4 : H8), et la
     **simulation du spectacle** (le grafcet de conduite : préparation 15 s, la salle s'allume, 18 s, bande-annonce 10 s,
     elle s'éteint, spectacle 30 s, entracte, spectacle 30 s, fin 8 s, hors spectacle 20 s ; l'extraction en PV, en GV de
     90 à 106 s et de 149 à 169 s, arrêtée à 201 s ; le chauffage à 16 °C les 15 premières secondes, 19 °C jusqu'à
     177 s, puis 6 °C, arrêté à 209 s). L'arrêt d'urgence ou le désenfumage remettent le mode à 0 et éteignent tout.
   **Le banc Harmotris du labo** (2 décembre, la même demande) : l'exemple `harmotris` (Exemples → Systèmes du labo) est le
   banc redessiné sur un folio d'après son dossier électrique (folios 003 à 009), avec ses repères ; le dépannage
   `p8-harmotris` y cache une panne du CCF. Les valeurs des selfs et des condensateurs sont choisies pour l'atelier (le dossier
   ne les donne pas) : self anti-harmonique 10 mH ; filtre de rang 3 : 56 mH et 20 µF (150 Hz) ; de rang 5 : 20 mH et 20 µF
   (252 Hz) ; self de ligne du variateur 6 mH ; compensation : L41 700 mH, C41 et C42 2 µF. Ses appareils, aussi dans la palette :
   - **Disjoncteur 4 pôles** (réglage « Nombre de pôles » : N, L1, L2, L3) et **bobine à manque de tension** (`mn`,
     « Protection », bornes D1 D2, au repère de son disjoncteur) : tant qu'elle n'est pas alimentée, le disjoncteur ne se
     ferme pas (le clic est refusé, avec un message) ; elle perd sa tension, il déclenche. On l'alimente par la chaîne de
     sécurité (Q1 : KA0 13-14, KA0 tenu par TH1, la porte S12 ou la clé SA0, l'arrêt d'urgence S11). Les pôles d'un
     contacteur (`poles`) et l'interrupteur de proximité vont aussi à 4 (le premier : le neutre).
   - **Point de mesure** (`mesure`, « Protection », repère I) : les douilles U et les cavaliers I d'un banc, 1 à 4
     conducteurs ; le premier peut être le neutre (une boucle pour la pince, sans cavalier). Réglages : conducteurs, le
     premier conducteur, courant (douilles et cavaliers, ou douilles seulement), nom (« U1 I1 », écrit à côté). En
     simulation, un clic (ou « Analyseur à I1 » sur la carte du banc) y pose l'**analyseur de réseau** : le conducteur (N,
     L1, L2, L3), U, I, THD U, THD I, P, Q1, S, D, λ, cos φ1, le courant du neutre ; le spectre de i ou de u (rangs impairs
     1 à 25, en % du fondamental ; une infobulle par barre) ; une période de u et de i (chacun à son échelle, à partir du
     passage à zéro montant de u) ; « Garder en mémoire » (THD I, I, IN) pour comparer avant et après ; les cavaliers
     (Enlever, Remettre : sans lui, le conducteur est ouvert). À deux conducteurs sans neutre (un circuit d'éclairage), la
     tension se lit entre les deux. En sortie du variateur, l'analyseur (réglé sur 50 Hz) ne mesure pas : il le dit.
   - **Gradateur** (`gradateur`, « Commande », repère VAR) : un variateur de lumière à triac, en série avec une lampe
     halogène (la lampe le nomme : réglage « Gradateur » du luminaire). Son bouton l'allume ou l'éteint ; sa molette (0 à
     100 %, dans la liste des commandes) règle l'angle d'amorçage, α = (1 − molette) × 165° : moins de lumière, un courant
     déformé (beaucoup de rang 3). Dans l'armoire : un bouton rond ; éteint, un clic l'allume à un quart, puis un quart de plus
     à chaque clic ; à fond, le clic l'éteint.
   - **Luminaire** : réglage « Technologie » (LED, halogène, lampe à ballast électronique, à ballast magnétique) : la forme
     de son courant pour l'analyseur ; écrite à gauche de la lampe.
   - **Self** (`self`, repère L, en mH), **self triphasée** (`self3`, E1-S1, E2-S2, E3-S3), **condensateur** (`condensateur`,
     repère C, en µF) : pour la simulation ordinaire, une self conduit, un condensateur ne conduit pas ; pour l'analyseur,
     leurs impédances au rang h (jLωh, 1 / jCωh). Leur panneau donne X à 50 Hz.
   - **Ventilateur** (`ventilateur`, repère M, en W) : un moteur monophasé (L, N), M 1~ sur le dessin ; il tourne sous tension.
   - **Transformateur Dyn11** (réglage « Couplage » du transformateur triphasé, palette « Transfo Dyn11 ») : primaire en
     triangle, secondaire en étoile, en avance de 30°, son neutre 2N ; le secondaire est un réseau à lui (230 ou 400 V entre
     phases ; tension de court-circuit en %). Les potentiels de son secondaire s'appellent T1 2U, T1 2V, T1 2W, T1 2N. Le
     triangle garde les courants de rang 3 : en SÉPARÉ, plus de rang 3 dans le neutre du réseau.
   - **Banc Harmotris** (partie opérative `harmotris`) : le coffret et ce qui le chauffe. Réglages : le contact de porte
     (S12), les ventilateurs (M2, M3), les halogènes qui chauffent le coffret (HAL1 à HAL3), le point de mesure du neutre
     (I1, pour l'afficheur), la température de la salle. Le thermostat de surveillance (TH1, « Monté sur » PO1) suit la
     température du coffret. Sa carte, pendant la simulation : la température, la porte (Ouvrir, Fermer : son contact ouvre
     la chaîne de KA0, Q1 déclenche), « Analyseur à I1 », la chaleur des lampes, les ventilateurs, le courant et la
     température du neutre. Sur le dessin : les lampes et leur halo, les ventilateurs, le thermomètre (et le seuil de TH1),
     l'afficheur IN / θN, la porte.
5. **Défis** : un schéma à compléter ; « Vérifier » rejoue des essais sur le schéma de l'élève (appuyer sur S2,
   lâcher, surcharge…) et dit, étape par étape, ce qui marche et ce qui ne marche pas, avec un conseil. « Un indice »
   donne une phrase et un petit schéma d'aide. Si l'élève est connecté au site, chaque défi réussi part dans son suivi :
   le professeur le voit dans son espace, page « Atelier schémas » (voir « Les défis dans le suivi du professeur »).
6. **Automate** (catégorie « Automate et variateur ») : on le câble comme un vrai (alimentation 24 V continu,
   boutons et capteurs sur les entrées %I0.0…%I0.7 depuis le +24 V, COM au 0 V ; bobines, voyants ou entrées d'un
   variateur sur les sorties à relais %Q0.0…%Q0.7, avec leur commun C0 ou C1 ; consigne 0-10 V sur AQ0). Réglage
   « Alimentation et entrées » (2 décembre, projets U61-U62) : **230 V alternatif**, comme un Zelio SR2…FU ou une LOGO!
   230RCE : bornes L et N à la place de +24V et 0V, pas de COM, une entrée vaut 1 quand elle reçoit la phase (230 V par
   rapport à N) ; 400 V sur l'alimentation ou une entrée la détruit, 24 V continu ne l'allume pas. Un clic sur
   l'automate, puis **Programmer** ouvre l'éditeur :
   - **Ladder** : un réseau par ligne de logique, 5 cases de contacts et une case de sortie par ligne ; toucher une
     case pour y mettre un contact (à fermeture, à ouverture, front montant ou descendant), un fil, ou une sortie
     (bobine, S, R, temporisation TON ou TOF, compteur CTU, consigne en volts sur AQ0) ; les boutons **+** entre deux
     lignes posent les liaisons verticales (le OU). Les fils manquants se posent tout seuls quand c'est évident ;
   - **GRAFCET** : étapes (numéro, initiale, actions continues, conditionnelles « si… », mises à 1 ou à 0 à
     l'activation, comptage, consigne AQ0) et transitions (de, vers, réceptivité : `dcy · a`, `a + b`, `/a`, `↑dcy`,
     `t/X2/3s`, `%C0.V >= 3`, `1`) ; le GRAFCET est dessiné à côté **avec ses structures** : séquences, choix en OU
     (trait simple, avec sa convergence), divergence et convergence en ET (double trait, une branche par colonne),
     reprises de séquence (trait qui remonte à gauche, flèche vers le haut), renvois « vers X… » / « de (…) » quand un
     trait en croiserait un autre ; les morceaux pas encore reliés sont posés les uns sous les autres, et un deuxième
     GRAFCET (avec sa propre étape initiale, par exemple une surveillance) sous un trait pointillé. Une transition
     incomplète ou une forme qu'on ne sait pas ranger : dessin en colonne avec des renvois, comme avant ;
   - **%S6** (bit système, comme sur les automates Schneider) : horloge 1 s, à 1 pendant une demi-seconde puis à 0 ;
     « H2 si %S6 » (GRAFCET) ou un contact %S6 (Ladder) fait clignoter un voyant. Elle s'écrit toujours avec `%` :
     « S6 » reste un nom de bouton. **X21** (ou %X21) vaut 1 quand l'étape 21 est active : « KM1 si /X51 » ;
   - **Mnémoniques** : un nom pour chaque adresse (S1 au lieu de %I0.0), proposés d'après le câblage (« Proposer
     d'après le câblage » suit même les contacts de verrouillage jusqu'à la bobine). Renommer met à jour les réceptivités.
   Les erreurs du programme sont listées en haut (variable inconnue, étape absente, bobine écrite deux fois…).
   En simulation, un clic sur l'automate ouvre la **vue en direct** (réseaux sous tension en vert, contacts fermés,
   étapes actives avec leur jeton, transitions validées en orange) ; le panneau montre ses voyants d'entrées et de
   sorties, ses étapes actives, ses temporisations, et le bouton RUN / STOP.
7. **Variateur** : réseau sur L1, L2, L3, moteur sur U, V, W ; LI1 marche avant et LI2 marche arrière quand elles
   reçoivent le +24V du variateur ; vitesse par AI1 (0-10 V : potentiomètre sur +10V, AI1, COM, ou sortie AQ0 d'un
   automate), par sa molette, ou par les vitesses présélectionnées (LI3, LI4) ; rampes ACC et DEC. L'afficheur montre
   `rdY` ou la fréquence ; le panneau donne l'ordre reçu, la consigne et un curseur pour la molette ou le potentiomètre.
   **Démarreur progressif** (même catégorie, `demarreur`, repère U, 1er décembre) : réseau sur 1/L1, 3/L2, 5/L3, moteur sur
   2/T1, 4/T2, 6/T3 (les numéros 1 à 6 à côté des fils, L1… et T1… dans le boîtier) ; commande deux fils : RUN reçoit son
   +24V par un contact, il démarre ; RUN ouvert, il arrête (roue libre si DEC = 0, sinon une rampe). Réglages : rampe ACC
   (5 s), limite de courant ILt (2 à 5 In, 3,5 par défaut), DEC. Pendant la rampe, le courant reste à la limite ; sous
   3 In, le démarrage dure plus longtemps (ACC × (3 / ILt)², le moteur a moins de couple). R1A-R1C : prêt ; R2A-R2C :
   démarrage fini. L'afficheur montre `rdY`, `dEM` (rampe), `rUn` (fini), `PHF` ; la carte de la simulation, le
   pourcentage de la rampe et les réglages. Ses sorties portent les phases du réseau : les fils sont colorés L1, L2, L3.
   **La pointe de courant de chaque démarrage** est donnée par le journal (« M1 a démarré en 2,1 s, démarrage direct :
   pointe de courant 6 In (31 A) ») et par la ligne « Tout va bien » : on compare le démarrage direct (6 In),
   l'étoile-triangle (2 In, puis un peu plus au passage en triangle), le démarreur (la limite réglée) et le variateur
   (pas de pointe). **Groupe électrogène** : un réglage du réseau (Source : réseau ou groupe électrogène, kVA) ; le
   panneau donne son courant nominal et ce qu'il supporte (3 fois) ; si les moteurs lui demandent plus pendant 0,3 s, il
   **cale** : plus aucune tension (journal, message, « le groupe a calé » sur le dessin) jusqu'à « Tout remettre à zéro ».
8. **Partie opérative** (catégorie du même nom) : la machine elle-même, à côté du schéma. On la relie par des
   repères (panneau de droite) : le moteur qui l'entraîne et ses capteurs.
   - **Chariot sur rail** : il roule quand son moteur tourne (sens 1 : vers la droite, réglable), en `duree` secondes
     pour toute la course ; sa came soulève le levier des deux fins de course (gauche, droite), qui s'allument en vert.
     S'il dépasse un fin de course, il force contre la butée (rouge) : le moteur se bloque, chauffe, et le relais
     thermique finit par déclencher.
   - **Cuve et pompe**, dessinée comme un schéma de procédé : la pompe (cercle et triangle plein, entraînée par le
     moteur choisi, en sens 1) remplit la cuve ; l'eau sort en continu par la vanne du bas (curseur « Eau consommée »
     dans le panneau de simulation) ; deux interrupteurs de niveau en repère d'instrument, LSL (niveau bas, 20 %) et
     LSH (niveau haut, 80 %), basculent quand l'eau les atteint (le cercle passe au vert). Si la pompe ne s'arrête
     pas, la cuve déborde.
   - **Tapis et caisses** : le tapis avance quand son moteur tourne (tambour moteur M) ; une caisse sort du magasin
     chaque fois que le tapis a avancé de l'écart réglé (30 % de sa longueur : une caisse toutes les 1,8 s pour un
     tapis de 6 s), passe devant la cellule (aux 6/10 du tapis) puis tombe dans le bac. Le panneau dit combien de
     caisses sont passées devant le capteur, combien sont dans le bac, combien restent dans le magasin (0 : sans fin).
   - **Tapis de tri** : le même tapis, avec la cellule au bout de la bande et un **aiguillage**. Quand la caisse quitte
     la cellule, elle tombe : volet pendu, dans le bac 1 ; volet levé, il fait une rampe et la caisse glisse dans le
     bac 2. Le volet est manœuvré par un vérin double effet piloté par un distributeur 4/2 monostable (dessinés selon
     l'ISO 1219, dans le coin du dessin) : quand la bobine de l'**électrovanne** YV (catégorie « Récepteurs ») est
     alimentée, le distributeur bascule (case jaune) et la tige sort en `course` secondes (0,5 s) ; sans courant, le
     ressort le ramène et la tige rentre. Deux fins de course marquent la tige rentrée (S4) et sortie (S5). Une caisse
     qui tombe pendant que le volet bouge tombe **à côté** : « ce qui se passe » le dit. **Panne** : en simulation, le
     bouton « Bloquer la tige » de la carte du tapis coince la tige où elle est (vérin dessiné en rouge, « bloquée ») ;
     « Débloquer la tige » la répare.
   - **Les systèmes du labo**, comme ceux des TP et du CCF U51 :
     **barrière levante** (vue de dessus : la voie, la lisse rayée qui raccourcit en se levant, le fût et son moteur, deux
     fins de course levée / baissée, deux boucles de détection amont et aval qui passent au vert sous une voiture) ; le
     bouton « Une voiture arrive » de sa carte envoie une voiture, qui attend que la lisse soit levée. Si la lisse
     descend sur une voiture, elle reste sur son toit (voiture en rouge, « la lisse touche la voiture ! »).
     **Monte-charge** (vue de face : la gaine, les deux paliers, le treuil et son câble, la cabine et sa porte) : un
     capteur par niveau, un capteur de ralentissement avant chaque niveau, un contact de porte ; bouton « Ouvrir la
     porte » sur sa carte. Bouger porte ouverte est un danger ; avec un variateur, arriver à un niveau à plus de 15 Hz
     est « trop vite ». **Frein du treuil** (réglage facultatif « Frein du treuil », 1er décembre) : le repère d'un frein
     à manque de courant (« Frein (levage) », catégorie « Récepteurs », repère YB) : un ressort le serre, il se desserre
     quand sa bobine est alimentée. Frein serré, la cabine ne bouge pas, et si le moteur tourne il force contre le frein
     (il chauffe, le relais thermique finit par déclencher) ; frein desserré moteur arrêté, la cabine **glisse** vers le
     bas (danger) jusqu'en bas. Le dessin, la carte et la machine en grand disent « frein serré » ou « desserré ».
     **Station de pompage** (schéma de procédé, comme la cuve) : trois pompes P1 (0,75 kW, débit double), P2 et P3
     (0,37 kW) refoulent dans la bâche ; quatre électrodes de niveau (détection par résistivité, LSLL, LSL, LSH, LSHH
     à 10, 30, 70 et 90 %) ; curseur « Eau consommée ».
     **Surpresseur** (1er décembre) : une pompe (son moteur, sur variateur) remplit un ballon sous pression, trois
     robinets consomment (curseur « Robinets ouverts ») ; un manomètre et le transmetteur de pression PT sur la conduite.
     Avec le variateur en **régulation PID**, la pompe accélère quand on ouvre les robinets, pour tenir la consigne.
     La **cuve** peut aussi avoir un transmetteur de niveau 4-20 mA (réglage « Transmetteur », facultatif ; dessiné LT à
     mi-hauteur) : sa pompe sur variateur en PID tient le niveau à la consigne (exemple `niveau`).
     **Four** (1er décembre) : une étuve chauffée par sa résistance (réglage « Résistance chauffante »), mesurée par sa
     sonde (réglage « Sonde ») ; l'intérieur rougeoie avec la chaleur, l'afficheur donne la température ; bouton
     « Ouvrir la porte » sur sa carte (il perd alors sa chaleur trois fois plus vite).
     **Chaudière vapeur** (2 décembre, pour les projets U61-U62) : une chaudière à tubes de fumée, en schéma de procédé.
     Elle nomme son **brûleur**, le moteur de sa **pompe alimentaire** (sens 1) et, si on veut, ses transmetteurs de
     pression et de niveau et sa sonde PT100. L'eau chauffe quand la flamme brûle, et la pression suit la température
     (vapeur saturée : 8 bar vers 175 °C). La vapeur demandée par l'usine (curseur) vide la chaudière ; la pompe la remplit
     d'eau froide. Sa carte donne la pression, la température, le niveau, la flamme et la pompe ; le bouton « Ouvrir la
     purge » fait baisser le niveau vite. Une flamme sous 10 % de niveau chauffe des tubes à sec : c'est le danger que
     le journal et les remarques signalent. La soupape s'ouvre à son réglage (10 bar) et se referme 0,5 bar plus bas.
     Rien ne se régule tout seul : la régulation et les sécurités sont celles que l'élève câble.
   - **Régulateur PID** (catégorie « Automate, variateur, démarreur », repère REG, 1er décembre) : alimenté en 230 V
     (L, N, en haut), il lit sa sonde PT100 (T1, T2, à droite : « ---- » sans sonde) et commande, par sa sortie logique
     (+, −, à gauche ; 24 V continu), un **relais statique** (« Contacteurs et relais », KS : sortie 1/L1 – 2/T1, entrée A1+ A2− en continu)
     qui alimente la **résistance chauffante** (« Récepteurs », E). Sa sortie s'allume par impulsions : sur chaque
     période (2 s), une part égale à la sortie du PID (voyant OUT). Réglages : consigne (°C), bande proportionnelle Xp
     (°C), Ti et Td (s), la période ; sur sa carte, pendant la simulation, consigne, Xp, Ti et Td se changent en marche.
     La **sonde PT100** (« Commande », B) se branche sur T1 et T2, dans un sens ou dans l'autre.
     **Mode manuel** (régulateur, et variateur en PID ; 1er décembre) : boutons « Auto » / « Manuel » sur la carte, et la
     sortie (ou la vitesse) en manuel, en % ; aussi dans les réglages (« Mode », « Sortie en manuel »). En manuel, la
     sortie est imposée : la consigne n'est plus suivie (boucle ouverte) ; c'est l'essai pour **identifier** le procédé.
     Le dessin du régulateur affiche « MAN » et, en bas, la sortie imposée (« 50% ») ; celui du variateur « PID en
     manuel · vitesse 50 % ». Repasser en automatique se fait sans à-coup (l'intégrale a suivi).
     **Le PID en images** (bouton sur la carte du régulateur et sur celle du variateur en PID, et dans l'aide « Comment
     ça marche » ; `aidePID` de `editeur.js` ; 1er décembre) : la boucle (dessin), P, I et D (chacun avec des réponses
     dessinées : second ordre, `rep2`), les mesures d'une réponse (bande des 5 %, D, tr5%), identifier en boucle ouverte
     (points 28 % et 40 %), régler à la main, calculer avec Broïda (τ, T, rapport τ / T, PI : Kr, Ti, Xp ; les gains de
     l'ATV). Mots simples, fractions écrites en entier (`.frac`), pas de ÷.
   - **Transmetteur 4-20 mA** (catégorie « Commande », repère B, 1er décembre) : il mesure une pression (PT, de 0 à son
     étendue, en bar) ou un niveau (LT, 0-100 %) et le donne par un courant : 4 mA en bas, 20 mA en haut. Deux fils :
     + au +24V du variateur, − sur AI3. La partie opérative le nomme (réglage « Transmetteur » du surpresseur, ou de la
     cuve). En simulation, il affiche son courant ; branché à l'envers, rien ne passe.
   - **Pressostat, interrupteur de niveau, thermostat** (catégorie « Commande », repère B, 2 décembre) : un contact
     actionné par la pression, le niveau d'eau ou la température d'une partie opérative. Le réglage « Monté sur » choisit
     la partie opérative ; il se remplit tout seul quand une seule convient (chaudière ou surpresseur pour la pression ;
     chaudière, cuve ou station pour le niveau ; chaudière ou four pour la température).
     Réglages :
     - contact : à fermeture ou à ouverture, avec ses numéros ;
     - seuil et différentiel : il bascule au seuil et revient au seuil moins le différentiel ; un interrupteur de
       niveau est actionné quand l'eau est au-dessus de son seuil ;
     - réarmement : automatique (régulation) ou manuel (sécurité : au défaut, il se verrouille jusqu'au réarmement, qui
       ne prend que si la grandeur est revenue).

     Un même appareil peut avoir plusieurs contacts (même repère). Monté sur rien, on l'actionne à la main.
     En simulation, la mesure s'affiche à côté du contact, avec « verrouillé » s'il l'est. La liste des commandes donne
     trois boutons : Actionner (s'il n'est monté sur rien), Réarmer (réarmement manuel) et Bloquer (une panne : il reste
     dans son état).
   - **Brûleur** (catégorie « Récepteurs », repère E) : alimenté (L, N, 230 V), il prébalaye le foyer (4 s par défaut),
     puis allume sa flamme. Ses sorties de report : **SERV**, sous tension quand la flamme brûle, et **DEF**, sous tension
     quand il est en sécurité. Sa carte a deux boutons : « Perte de flamme » (une panne : sa boîte le met en sécurité) et
     « Réarmer ».
   - **Afficheur à seuils** (catégorie « Automate, variateur, démarreur », repère P) : alimenté en 230 V (L, N en haut),
     il lit un transmetteur 4-20 mA (son + sur +24V, son − sur mA) ou une sonde PT100 (T1, T2). On règle l'échelle
     (valeurs à 4 mA et à 20 mA), l'unité et les décimales, et ses deux relais R1 (11-14) et R2 (21-24) : « haut » ou
     « bas », seuil et hystérésis. Sans courant (fil coupé, à l'envers), il affiche « Err » et ferme ses relais en
     service : une alarme plutôt qu'une mesure fausse.
   - **Avertisseur sonore** (klaxon, catégorie « Récepteurs », repère HA) : une charge, comme un voyant ; en simulation,
     des ondes rouges montrent qu'il sonne.
   - **Éclairage du bâtiment** (2 décembre, projets « coffret et éclairage », mise en conformité de coffrets) :
     - **Télérupteur** (catégorie « Contacteurs et relais », repère TL) : chaque impulsion sur sa bobine A1-A2 fait changer
       ses contacts d'état (contacts à fermeture ou à ouverture repérés TL1), et ils y restent ; plusieurs poussoirs en
       parallèle le commandent. Sa manette (clic en simulation, ou bouton « Manette » dans la liste des commandes) le fait
       basculer à la main.
     - **Luminaire** (« Récepteurs », repère E, 11-15-04) : il s'allume sous 230 V (réglable) ; sa puissance et le nombre
       de luminaires qu'il représente (pour la pince et l'analyseur, cos φ 0,95).
     - **Prise de courant 2P+T** (« Récepteurs », repère XD) : L, N, PE en haut ; l'appareil branché (rien, 60 W à 3,5 kW)
       compte pour la pince et l'analyseur ; sans PE relié au conducteur de protection : une alerte.
     - **BAES** (« Récepteurs », repère E) : alimenté, il reste en veille et charge sa batterie ; quand son alimentation
       disparaît (disjoncteur ouvert), il s'allume (« secours », vert). On le prend sur le circuit d'éclairage du local,
       en amont de l'interrupteur ou du télérupteur.
   - **Injection automatique** (2 décembre, projet « injection automatique » d'une tour de ruissellement) :
     - **Compteur d'eau à émetteur d'impulsions** (catégorie « Commande », repère B) : son contact sec (ILS, 13-14) se
       ferme brièvement tous les 10 L (réglable : 1 à 1 000 L par impulsion). C'est l'eau de la partie opérative
       « injection » qui le fait battre (on ne le manœuvre pas).
     - **Pompe doseuse** (« Récepteurs », repère M) : L et N en haut et en bas (230 V) ; à droite, son entrée
       d'impulsions IMP et COM, à relier au contact sec du compteur. À chaque impulsion (alimentée), elle donne un coup :
       0,2 mL par coup (réglable), 120 coups par minute au plus. Une tension sur IMP détruit son entrée (elle attend un
       contact sec, pas la phase).
     - **Injection** (partie opérative, « Systèmes ») : la conduite d'eau, le compteur (FQ), le point d'injection, la
       pompe sur son bidon, la tour de ruissellement. Elle nomme son compteur et sa pompe ; on règle le débit d'eau
       (m³/h), le bidon (%) et le dosage visé (mL de produit par m³ d'eau). Un interrupteur de niveau « Monté sur »
       l'injection suit le bidon. Sur sa carte : le curseur du débit, « Bidon plein », « Bidon presque vide », « Mesurer »
       (on repart de zéro pour le dosage) ; le dosage mesuré, l'eau, le produit, les impulsions, les coups.
   - **Silo à drêche** (2 décembre, projet « automatisation du silo à drêche » d'une brasserie) : partie opérative
     (« Systèmes »), schéma de procédé : le silo et sa drêche, la vis d'extraction et son moteur (M1, sens 1), la goulotte
     et sa vanne guillotine (électrovanne YV1 : alimentée, elle s'ouvre en 2 s ; un ressort la referme), la remorque. Ses
     capteurs, nommés par leur repère : vanne ouverte, vanne fermée (fins de course), rotation de la vis (une impulsion
     par tour : on compte la quantité), remorque présente, drêche en bas du silo. 20 kg par tour (réglable) ; le silo
     tient 20 t, la remorque 2 t. La vis qui tourne vanne fermée force (bourrage) ; sans remorque, ou remorque pleine, la
     drêche tombe par terre (un tas sous la goulotte). Sur sa carte : la remorque arrive ou repart, « Remplir le silo ».
   - **Télétransmetteur d'alarmes** (2 décembre, projet barrière, lot 2 : le coffret de télégestion ; catégorie « Automate,
     variateur, démarreur », repère A) : alimenté en 230 V (L, N en haut), quatre entrées sur contacts secs (DI1 à DI4 et
     leur commun COM, en bas). Un contact qui se ferme envoie son alarme par SMS (son libellé se règle : « Défaut
     barrière »…), et la fin d'alarme quand il s'ouvre ; la coupure de son alimentation part aussi (sur sa batterie). Une
     tension sur ses entrées les détruit. En simulation : un témoin rouge par entrée fermée, le nombre d'alarmes envoyées,
     et les SMS dans le journal.
   - **Automate en 230 V** (réglage « Alimentation et entrées » de l'automate : « 230 V ~ », comme une LOGO! 230RCE ou un
     Zelio 230 V) : L et N à la place de +24V et 0V ; les entrées se câblent depuis la phase (pas de COM) ; les sorties à
     relais ne changent pas.
   - **Régulation PID du variateur** (réglage « Consigne de vitesse » : « régulation PID », 1er décembre) : la mesure
     arrive sur AI3 ; le variateur compare à sa consigne rPI (en % de l'étendue du transmetteur, les réglages disent
     aussi en bar) et règle la fréquence ; gains P (rPG), I (rIG, en 1/s), D (rdG, en s), comme sur un ATV. Pendant la
     simulation, la carte du variateur montre la mesure, l'erreur, la sortie, et les gains se changent en marche (ils
     restent dans le schéma) ; le chronogramme montre la pression avec la consigne en pointillés. Sans courant sur AI3
     (transmetteur pas branché, fil coupé, à l'envers) : défaut **LFF**, le moteur s'arrête.
   - **Capteur 3 fils** (catégorie « Commande », PNP ou NPN, sortie NO ou NC, inductif, capacitif ou optique) : BN (marron)
     au +24 V, BU (bleu) au 0 V, BK (noir) : la sortie. En simulation, le losange se colore quand il détecte et le
     contact de sortie se ferme quand la sortie est active. Branché à l'envers : il ne marche pas, et « ce qui se
     passe » le dit.
   Le panneau de simulation montre où est le chariot, le niveau de la cuve, la lisse, la cabine, l'état de leurs capteurs.
9. **Voltmètre** (pendant la simulation, à la place de « Fil » dans la barre d'outils) : un toucher sur une borne pose la
   pointe rouge, le suivant la pointe noire (COM), puis elles alternent. L'écran (en haut à gauche, en bas sur téléphone)
   donne la tension et la suit quand le schéma change : 230 V ~, 400 V ~, 24 V continu avec son signe (−24 V : pointes
   inversées). Comme un vrai voltmètre, il « voit à travers » les bobines, les voyants, les enroulements et les entrées
   d'automate : derrière un contact ouvert, on retrouve le neutre ; un point relié à deux phases par des récepteurs
   donne une tension partielle (aux bornes d'un pôle coupé : 345 V). Deux circuits séparés (24 V et réseau) : 0 V.
   **Pince ampèremétrique** (bouton « Pince », pendant la simulation) : un clic sur un **fil** donne le courant qui le
   traverse, là où on a posé la pince (mâchoires orange sur le fil, la valeur à côté, et l'afficheur en haut à droite) ;
   un clic sur un **appareil** (moteur, bobine, voyant, automate, variateur…) donne le courant de chacune de ses bornes
   et celui de « tous ses fils ensemble » : 0 A pour les trois phases d'un moteur (le courant qui part par une phase
   revient par les autres), et pour l'aller et le retour d'une bobine. La valeur suit la simulation : on voit la pointe du
   démarrage direct (près de 6 In) puis le courant de marche (0,8 In), le tiers en étoile, la pointe au passage en
   triangle, l'absence de pointe sur variateur, 6 In moteur bloqué (le relais thermique déclenche). La ligne « Pince »
   du chronogramme trace le courant mesuré. Chaque moteur a une puissance utile (réglage « Puissance utile (kW) »,
   2,2 kW par défaut : In ≈ 4,8 A) ; les pompes de la station ont 0,75 et 0,37 kW, comme au labo.
   **Ohmmètre et consignation** (bouton « Ohmmètre », pendant la simulation ; il range le voltmètre, comme le sélecteur
   d'un multimètre) : deux pointes (rouge Ω, noire COM), l'afficheur bleu donne la résistance entre les deux bornes, avec
   les contacts dans leur état du moment : 0,0 Ω pour un contact fermé, un fil, un fusible bon ; OL (l'infini) pour un
   contact ouvert, un fil coupé, un fusible fondu ; 661 Ω pour une bobine de contacteur 230 V ~, 6,0 Ω entre deux bornes
   d'un moteur de 2,2 kW. Mesurée en place, une bobine se lit en parallèle avec ce qui la touche (étoile-triangle : KM1
   « fait » 3,0 Ω avec KM2 et le relais temporisé). **Seulement hors tension** : la carte « Consignation » du panneau
   donne les trois étapes, **Séparer** (« Couper » : l'alimentation générale, réseau et repères, est coupée ; les fils
   deviennent gris), **Condamner** (« Cadenas » : dessiné sur le réseau et le repère L) et **Vérifier l'absence de
   tension** (VAT : au voltmètre, 0 V entre deux bornes où il y avait une tension avant la coupure). Une mesure à
   l'ohmmètre sur un circuit sous tension (« ⚠ DANGER »), sans consigner, sans cadenas ou sans VAT, ou le courant remis
   avec l'ohmmètre branché, est une **faute de sécurité** : message, compteur de la carte, et dans le dépannage,
   des points en moins. Hors tension, « ✋ KM1 » enfonce un contacteur (ou un relais) à la main pour mesurer ses pôles et
   ses contacts ; on les relâche en remettant le courant. « Tout remettre à zéro » remet aussi sous tension.
   **Défaut d'isolement et schémas de liaison à la terre** : le réseau a un réglage « Schéma de liaison à la terre »
   (TT par défaut, TN-S, IT ; en TT, les prises de terre Ra et Rn, avec Id et Uc calculés), écrit sur le dessin
   (« réseau 3~ 400 V 50 Hz · TT »). En simulation, la carte « Défaut d'isolement » fait toucher une phase à la
   carcasse d'un moteur (⚡ U, V, W ; le moteur montre l'éclair et « défaut U »). En **TT**, le courant de défaut,
   Id = 230 / (Ra + Rn) ≈ 7,7 A, ne fait pas couper les fusibles : l'**interrupteur différentiel** en amont déclenche
   (Id ≥ IΔn), sinon « DANGER : la carcasse est à 153 V ». En **TN-S**, c'est un court-circuit phase-PE : le fusible
   ou le disjoncteur coupe. En **IT**, le premier défaut ne coupe rien et n'est pas dangereux : le **contrôleur
   d'isolement** (CPI1, entre le neutre et la terre) le signale par son contact (un contact lié, repère CPI1) ;
   la terre est alors au potentiel de la phase en défaut (400 V entre une autre phase et la terre, au voltmètre) ;
   le deuxième défaut, sur une autre phase, est un court-circuit entre phases par la terre. Une carcasse pas reliée
   au PE : « DANGER : elle est à 230 V », rien ne coupe. Le différentiel a un bouton Test (sous tension, il
   déclenche) ; la pince voit la fuite (les trois phases d'un moteur ensemble : Id ; le fil PE : Id) ; hors tension,
   l'ohmmètre lit le défaut entre la borne et la carcasse (0,5 Ω, au lieu de OL).
10. **Lecture de schéma** (fenêtre « Défis », en bas) : des questions sur un schéma du cours (« Clique sur le contact
   d'auto-maintien », « Clique sur le contacteur qui fait le couplage étoile »…) ; on répond en cliquant sur l'appareil
   (n'importe quel morceau : pôles, bobine ou contact d'un contacteur). Juste du premier coup : 1 point, au deuxième :
   ½ ; après deux erreurs, la bonne réponse est entourée en vert. Une pastille par question (vert, orange, rouge), une
   explication après chaque réponse, la note sur 20 à la fin ; connecté, elle part dans le suivi (module
   `schemas-lecture-<id>`, hors moyenne) et le professeur la voit dans la page « Atelier schémas ». Le schéma est figé
   (comme en simulation). Lien direct : `#lecture=<id>`. Sept lectures : démarrage direct, inversion, étoile-triangle,
   station de pompage, barrière, et (4 décembre) le monte-charge du labo (`l6-mc-labo` : le bouton qui renvoie la cabine à
   l'étage 2 depuis l'étage 1, S10 ; le capteur de l'étage 2, S15 ; la surcourse haute, S3 ; la vitesse, P1 ; le relais du
   frein, KA2 ; le 48 V du frein, AL1) et le Ciné 3S (`l7-cine3s`, huit questions tirées des TP du constructeur, réécrites :
   l'îlot IT, TR2 ; le contrôleur d'isolement, CPI ; le gradateur, GR1 ; le contacteur du désenfumage, KMDEF ; sa
   protection magnétique seule, Q11 ; la commande incendie, KA3 ; la consignation du BAES, Q3 ; la télécommande, U2) (`exemples.js`, `LECTURES` : `bon` donne les réponses acceptées, `[repère]` ou
   `[repère, type]`).
11. **Dépannage** (fenêtre « Défis », en bas) : un schéma juste avec une **panne cachée**, tirée au hasard parmi celles que
   l'essai du dépannage fait voir : un fil coupé, un contact (ou un pôle) qui ne conduit plus, une bobine, un voyant ou
   un fusible coupé, et des pannes **réalistes** : un contact (ou un pôle) **soudé** qui reste fermé (S1 n'arrête plus,
   S2 démarre tout seul, le verrouillage de l'inversion ne protège plus…), une bobine **en court-circuit** (S2 fait
   fondre F2 : désigner F2, c'est « une conséquence » ; à l'ohmmètre, la bobine fait 0 Ω au lieu de 661 Ω), un relais
   thermique **réglé trop bas** (il déclenche après 4 s de marche alors que la pince lit un courant normal), deux
   **phases inversées** au bornier du moteur (il tourne à l'envers). Le dessin ne change pas (le contact bouge, le
   fusible a l'air intact), les fils ne sont plus en couleur ni le chemin d'un court-circuit, aucun message ne trahit
   la panne : l'élève essaie, mesure (voltmètre sous tension, ohmmètre après la consignation), puis « Désigner la
   panne » et touche l'élément.
   Bonne réponse : l'élément est marqué en rouge, le nombre de mesures et d'erreurs est donné, « Réparer et essayer »
   relance le schéma sans panne. Mauvaise réponse : l'élément montré en vert, « en bon état ». Un fil compte aussi
   s'il est équivalent (le couper sépare les mêmes bornes). « Nouvelle panne » en tire une autre ; la barre d'outils dit
   « Quitter ». Le schéma de l'élève n'est pas touché (le dépannage n'est pas enregistré à sa place).
   La carte donne aussi une note sur 20, pour s'entraîner (même barème que ci-dessous, par défaut) ; une mesure
   identique à la précédente (mêmes pointes, même valeur : une pointe reposée là où elle est) ne compte pas, la mesure
   de la VAT non plus (elle fait partie de la sécurité).
12. **Dépannage du professeur** (Fichier → « Préparer un dépannage (professeur) ») : sur le schéma ouvert (un
   exemple ou le sien), le professeur choisit l'élément en panne (outil « panne » : il touche un fil, un contact, un
   fusible, une bobine, un voyant, un moteur ; pour un appareil à plusieurs pôles, il choisit le pôle ; puis la sorte de
   panne quand il y en a plusieurs : coupée ou en court-circuit, ne conduit plus ou soudé, élément coupé ou réglé trop
   bas, phases inversées pour un moteur), un titre, ce qui doit se passer (prérempli quand le schéma est un exemple ou un
   dépannage connu) et le barème : mesures sans pénalité (10), points en moins par mesure de plus (0,5), par mauvaise
   désignation (3), par faute de sécurité (4). Puis « Copier le lien » (à coller dans
   Pronote ou l'ENT), « Fichier pour les élèves » (`.json`), « Essayer comme un élève ». Chez l'élève : même panne
   pour toute la classe, pas de « Nouvelle panne », « Abandonner (note 0) » en deux temps, la note quand il a
   trouvé ; s'il est connecté au site, le résultat part tout seul dans son suivi (sinon la carte le prévient dès le
   début, et le résultat part quand il revient connecté). Les notes arrivent dans l'espace professeur, page
   « Dépannages » de la classe (dans l'espace Lycée SI, BTS 1 ou BTS 2) (une ligne par élève, le premier essai compte, ceux de la classe qui n'ont pas rendu).
   **Schéma à compléter du professeur** (Fichier → « Préparer un schéma à compléter (professeur) ») : le professeur
   ouvre (ou dessine) le schéma juste et le garde comme **corrigé** ; l'atelier en tire un essai (chaque commande
   actionnée deux fois de suite : bouton appuyé puis relâché, interrupteur ou sélecteur basculé, relais thermique en
   surcharge puis réarmé ; après chaque geste, 300 ms puis, s'il y a des relais temporisés, le plus long des retards ;
   on regarde les bobines, les moteurs : arrêt, sens 1, sens 2, étoile, triangle, les voyants, les électrovannes, les
   relais thermiques, les différentiels, les contrôleurs d'isolement). Puis il enlève ce que l'élève doit faire (des
   fils, des symboles) et garde ce **départ** : l'atelier vérifie que le corrigé passe son essai et que le départ ne le
   passe pas (sinon, il le dit). Titre, consigne, indice facultatif, puis le lien (`#complet=z…`, environ 1 200
   caractères pour le démarrage direct) ou le fichier (`{ type: "complet-prof", v: 1, titre, code }`). Le lien porte le
   départ et l'essai, **pas le corrigé**. « Revoir le corrigé », « Revoir le départ » les remettent sur la feuille ;
   la préparation est gardée dans le navigateur (`schemas:prepc:<prof>`). Chez l'élève : une carte « Schéma à compléter
   · du professeur », « Vérifier » rejoue l'essai sur son schéma (mêmes repères exigés) et montre la première étape qui
   ne fait pas comme le corrigé ; note sur 20 : −2 par vérification ratée (5 au plus), −3 s'il ouvre l'indice, jamais
   moins de 10 ; connecté, elle part au professeur (module `schemas-cplt-<empreinte>`, titre « Schéma à compléter ·
   … », `details[0]` : `rates`, `indice`), à part des défis (le compteur « n / 24 » ne la compte pas :
   `schemas:cplt:<élève>`). La page « Dépannages et schémas » de l'espace professeur les montre comme les dépannages :
   note, vérifications ratées, indice, durée ; « Juste du premier coup ». L'atelier rouvre le dernier (le code est
   gardé, `schemas:cpltcode:<id>`).
12 bis. **Mise en service guidée** (fenêtre « Défis », `service.js` ; lien direct `#service=<id>`) — BTS Électrotechnique,
   compétence C16 (U62) : « appliquer un protocole pour mettre en service ». Un coffret neuf (le schéma d'un dépannage,
   juste), un moteur tiré au hasard (1,1 · 1,5 · 2,2 · 3 kW ; sa **plaque est dessinée**, avec ses deux courants Δ 230 V
   et Y 400 V) et, six fois sur sept, **un** défaut de premier démarrage caché : le conducteur de protection mal serré au
   moteur (le fil du PE ne conduit pas), un défaut d'isolement du moteur (une phase touche la carcasse), deux phases
   croisées au bornier. Rien ne le montre : pas d'éclair sur le moteur, pas de message sur la terre, les fils ne sont pas
   en couleur. L'élève suit la **fiche de contrôles** du panneau, ligne par ligne :
   - *hors tension* : consigner (carte « Consignation » : couper, cadenas, VAT) ; **continuité du PE** à l'ohmmètre
     (borne PE du réseau, borne PE du moteur ; critère 2 Ω au plus) ; **isolement** au mégohmmètre (le même appareil sur
     son calibre MΩ, 500 V : « > 999 MΩ » ou « 0,00 MΩ » ; critère 1 MΩ au moins) ; **réglage du relais thermique** : une
     molette dessinée et son curseur, à régler au courant de la plaque pour le couplage étoile (à 5 % près) ;
   - *sous tension* : tension du réseau entre deux phases (360 à 440 V), tension de commande entre L et N (207 à 253 V) ;
   - *essais* : marche et **sens de rotation** (la flèche sous le moteur), **courant** à la pince moteur lancé (au plus
     le courant de la plaque), arrêt, essai du relais thermique (clic sur F1 moteur en marche, puis réarmement) ; pour le
     portail, le deuxième sens et le verrouillage électrique.
   Après chaque mesure, **l'élève dit « conforme » ou « non conforme »** (sur PC dans la fiche, au téléphone aussi dans la
   bulle). Non conforme : « Corriger (hors tension) » demande la consignation, la simulation repart sans le défaut et
   reste consignée, et il faut **recontrôler**. Des ronds en pointillés montrent sur le schéma où poser les pointes de la
   ligne en cours. Fautes de sécurité : ohmmètre sans consigner ou laissé branché à la remise sous tension (règles déjà
   là), moteur démarré avant la fin des contrôles hors tension. Relais laissé sous le courant du moteur : il déclenche
   après 4 s de marche. Note sur 20 : 2 points par ligne (1 pour la mesure, 1 pour le bon verdict du premier coup ;
   réglage : 2, 1 ou 0 selon le nombre d'essais), −2 par faute. À la fin : la **fiche remplie** (fenêtre, bouton
   « Imprimer »), la note gardée dans le navigateur (`schemas:services:<qui>`) et envoyée au suivi si l'élève est
   connecté (module `schemas-service-<id>`, hors moyenne, comme les lectures). Le schéma de l'élève n'est jamais remplacé
   (`sauver()` ne garde pas un schéma de mise en service). Deux installations : `ms1-pompe` (démarrage direct, 10 lignes)
   et `ms2-portail` (deux sens, 12 lignes).
12 ter. **Analyseur de réseau et batterie de condensateurs** (BTS : C13 mesurer, C17 diagnostic de performance énergétique ;
   épreuve E4 : bilan de puissances, compensation). Bouton **« Analyseur »** de la barre d'outils, pendant la simulation
   (outil `watt`) : un clic sur un appareil donne ce qui passe à cet endroit : **P** (kW), **Q** (kvar), **S** (kVA),
   **cos φ** (avec « en retard (inductif) » ou « en avance (capacitif) »), le courant de chaque phase, la tension, et le
   **triangle des puissances dessiné** (P à plat, Q debout vers le haut si inductif, vers le bas si capacitif, S en
   travers). Sur un sectionneur, un disjoncteur, un différentiel, les pôles d'un contacteur, un relais thermique : ce qui
   le traverse ; sur un moteur, une batterie, un variateur, un transformateur : ce qu'il absorbe ; sur le réseau : ce
   qu'il fournit. « Garder en mémoire » garde la mesure : son triangle reste en pointillés et une ligne rappelle le cos φ,
   Q et le courant d'avant, pour comparer avant et après compensation. L'afficheur est grand : le schéma se range à
   côté (PC) ou au-dessus (téléphone) et retrouve sa vue quand on range l'analyseur ; la pince et l'analyseur ne se
   posent pas en même temps. Nouveau symbole **« Condensateurs »** (Récepteurs, type `condensateurs`, repère C,
   réglage `q` en kvar parmi les valeurs d'un catalogue : 0,5 à 50) : trois bornes L1, L2, L3 ; alimentée par les trois
   phases, elle se dessine allumée et fait passer Q / (√3 · 400) ampères par phase, en avance d'un quart de tour.
   Exemple **« Relever le cos φ »** (`#exemple=compensation`) : un atelier, Q1 en tête, un jeu de barres, deux moteurs
   (7,5 et 5,5 kW, interrupteurs S1 et S2) et la batterie C1 de 5 kvar sur KM3 (S3) : P ≈ 12,6 kW, Q ≈ 9,5 kvar,
   cos φ 0,80, 22,9 A ; batterie en service : 4,5 kvar, cos φ 0,94, 19,4 A. **Défi 18** (`d25-cos-phi`) : la batterie
   est trop petite (1 kvar) ; l'élève mesure, calcule Q = P × (tan φ − tan φ') ≈ 4,4 kvar et choisit la batterie du
   catalogue juste au-dessus : seul 5 kvar passe (4 : cos φ sous 0,93 ; 7,5 : trop grosse ; 10 et plus : courant en avance).
12 quater. **Courts-circuits et sélectivité** (`protections.js` ; Fichier, trois exercices dans « Défis », liens `#icc` et
   `#icc=<id>`) — BTS : épreuve E4, C8 dimensionner, C9 choisir les constituants. Une installation en deux étages :
   transformateur HTA/BT → câble C1 → TGBT (disjoncteur Q1) → câble C2 → tableau (disjoncteur Q2). **Icc triphasé par la
   méthode des impédances**, comme Caneco et le « Calcul de l'installation » (depuis le 4 décembre) : Icc = 1,1 × 400 /
   (√3 · Z) ; réseau amont 500 MVA (Z = 1,1 × 420² / Pcc, X = 0,995 Z, R = 0,1 X) ; transformateur Z = Ucc · 420² / Sn
   (Ucc 4 % jusqu'à 630 kVA, 6 % au-delà ; 420 V, la tension à vide), R = 0,31 Z, X = 0,95 Z (ce que prend Caneco sans les
   pertes du constructeur) ; câble cuivre à 20 °C R = 0,01851 L / S, X = 0,08 mΩ/m. Les réponses faites avec la méthode
   des sujets de BTS (guide Schneider : U20 = 410 V, R = 0,29 Z, X = 0,957 Z, ρ = 0,0225 ; environ 5 % de moins) sont
   acceptées aussi (`r.bts` : ses Icc, ses pouvoirs de coupure, sa sélectivité). **Pouvoir de coupure** : au moins l'Icc à l'endroit du disjoncteur, valeur du catalogue
   juste au-dessus (4,5 · 6 · 10 · 15 · 25 · 36 · 50 · 70 · 100 kA). **Sélectivité** jusqu'à l'Icc du tableau : en
   surcharge In amont ≥ 1,6 In aval ; en court-circuit, limite = seuil magnétique bas de l'amont (B 3 In, C 5 In,
   D 10 In ; seuils hauts 5, 10, 20 In) : totale si l'Icc reste dessous, partielle sinon, nulle si les seuils se chevauchent ; amont temporisé :
   totale. **Dessins** : le schéma unifilaire avec l'Icc écrit à chaque étage (et « ✗ trop faible » sous un disjoncteur),
   les **courbes de déclenchement** des deux disjoncteurs en échelles logarithmiques (bandes entre bord rapide et bord
   lent), la ligne de l'Icc et celle de la limite de sélectivité. Page libre : tout se règle, les résultats suivent
   (gardés dans `schemas:icc-libre`). Exercices (`EXERCICES` : atelier, station de pompage, bâtiment) : cinq réponses
   (deux Icc à 4 % près, deux pouvoirs de coupure, la sélectivité), vérifiées une par une : 2 points du premier coup,
   1 au deuxième essai, la réponse et la méthode au troisième échec ; les courbes n'apparaissent qu'une fois l'Icc du
   tableau trouvé ; note sur 20 gardée (`schemas:iccs:<qui>`) et envoyée au suivi (module `schemas-icc-<id>`).
12 quinquies. **Solaire, batterie et borne de recharge** (`solaire.js` ; Fichier, trois exercices dans « Défis », liens
   `#solaire` et `#solaire=<id>`) — pour les projets U61 / U62 (solaire avec batterie et recharge de voitures). Une
   installation en autoconsommation simulée sur **une journée, quart d'heure par quart d'heure** : production en cloche de
   6 h à 18 h (environ 5 kWh par kWc un jour de beau temps ; ciel voilé 70 %, très nuageux 35 %), écrêtée à la puissance
   de l'onduleur ; consommation = profil du bâtiment (bureaux, atelier, maison) + recharge des voitures (puissance de la
   borne, kWh par jour, heure de début, minuit passé s'il le faut). Le solaire sert d'abord la consommation, le surplus
   charge la batterie puis part au réseau ; le manque vient de la batterie (jusqu'à 10 %) puis du réseau. Batterie :
   rendement 95 % à la charge et à la décharge, puissance limitée à la moitié de sa capacité par heure, trois jours
   enchaînés pour partir d'un niveau établi. **Dessins** : les courbes de la journée (consommation empilée par origine,
   production, charge de la batterie), deux barres (« où va la production », « d'où vient la consommation »), et le
   **schéma unifilaire** : panneaux et chaînes, coffret continu (interrupteur-sectionneur, parafoudre), onduleur hybride,
   batterie, coffret alternatif (disjoncteur à 1,25 fois le courant de l'onduleur, parafoudre), tableau général, compteur
   et réseau, bâtiment, borne avec son disjoncteur et son différentiel 30 mA. Six tuiles : kWc, kWh produits, consommés,
   **taux d'autoconsommation**, **taux d'autoproduction**, kWh achetés. Avis : onduleur trop petit (écrêtage) ou trop
   gros, chaîne au-dessus de 1000 V, batterie qui ne monte pas ou ne descend pas. Exercices (`EXERCICES`) : des objectifs
   à tenir en réglant l'installation (bureaux : combien de panneaux ; deux voitures : à quelle heure recharger ; maison :
   quelle batterie), « Vérifier » dit pour chaque objectif ce qu'on obtient ; note 20, −2 par vérification ratée, jamais
   moins de 10 ; gardée (`schemas:sols:<qui>`) et envoyée au suivi (module `schemas-solaire-<id>`).
   **Les symboles dans la palette** (catégorie « Solaire et recharge », `M.SOLAIRES`) : `panneaux` (PV, bornes + et − en
   bas ; `nb`, `wc`), `sect_cc` (Q, interrupteur-sectionneur à deux pôles ; `cal`), `parafoudre` (PF ; `poles` 1 à 4, le
   pied à la terre), `onduleur` (OND ; `kva`, `phases` 1 ou 3, `hybride` oui ou non : bornes PV+ PV− en haut, BAT+ BAT−
   à droite, le réseau en bas), `batterie` (BAT, + en haut, − en bas ; `kwh`, `u`), `irve` (IRVE ; `kw` : L, N, PE
   jusqu'à 7,4 kW, cinq bornes au-delà). **Dessinés et câblés, pas simulés, sauf la borne** : les cinq premiers sont absents de
   `PRINCIPAL` (moteur.js), donc aucun appareil, aucun courant ; leurs bornes prennent quand même la couleur du fil qui y
   arrive. **La borne `irve` est un récepteur** (1er décembre) : `d.alim` (phase + neutre, ou trois phases), `d.branche`
   (voiture branchée, action « basculer »), `charge` = les deux ; courant `irveI` = P / 230 (une phase) ou P / (3 × 230),
   cos φ = 1, injecté dans `courants()` ; `puissances` la connaît. Surcharge : `protAmont(nœud)` remonte les pôles fermés
   en série jusqu'à la première protection ; si son calibre est sous 95 % du courant, `d.sur` la désigne, `d.chauffe`
   compte le temps (`integrer`, `prochain`) et `traiterChauffe` la fait déclencher après `SEUIL_IRVE` (2 s). L'éditeur le dit
   dans le panneau (`SOL_DIT`) et, une fois par simulation, quand on touche un de ces symboles (`solDit`). Les bornes
   sont placées pour s'aligner : panneaux, sectionneur et entrée PV de l'onduleur en ±1 ; sortie monophasée (onduleur,
   borne) en −1, 1, 3, sous un appareil à deux pôles ; sortie triphasée en −4 à 4, L1 à L3 sous un disjoncteur 3 pôles
   posé deux carreaux à gauche. Étiquettes à côté du symbole : fonction `cote` (l'une sous l'autre ; symbole couché :
   l'une au-delà de l'autre). Exemple câblé : `solaire` (`installationSolaire`), ouvert aussi par le bouton « Ouvrir le
   schéma câblé dans l'atelier » de l'outil (hors exercice). Folio : désignations et caractéristiques dans la
   nomenclature ; panneaux et borne comptent comme appareils du terrain (bornier X1).
13. **Fichier** : **Sur mon compte** (élève connecté au site, `chargerSite()` puis `SIP.api`) : « Garder ce schéma sur mon
   compte » (40 au plus, 200 ko chacun ; un schéma rouvert depuis le compte est remis au même endroit), la liste (date,
   symboles, « envoyé au professeur le… · vu ✓ »), Ouvrir, Supprimer (en deux temps), « Envoyer au professeur… » avec
   un mot facultatif (renvoyé : de nouveau « pas vu »). Le professeur les voit en tête de sa page « Atelier schémas »
   (`prof.js`, `carteSchemasRecus`) ; « Ouvrir » passe le schéma par le navigateur (clé `schemas:a-ouvrir`, 10 min) et
   ouvre l'atelier dans un onglet (`#ouvrir`) : son propre schéma en cours est d'abord rangé dans « Mes schémas »
   (« … (gardé) »). Base : `supabase/schemas.sql` (table `schemas_eleves`, fonctions `schemas_liste`, `schema_lire`,
   `schema_garder`, `schema_supprimer` avec le jeton de l'élève ; le professeur lit la table et note `vu_le`) ;
   mode démo : `sip_demo_db.schemas`. Pas connecté : l'atelier dit de se connecter ; base pas à jour : il le dit.
   Et aussi : nouveau schéma, copies gardées dans le navigateur (« Mes schémas »), export et import d'un
   fichier `.json` (à rendre au professeur, à rouvrir sur un autre appareil), image PNG ou SVG avec un cartouche
   (logo du lycée, titre, nom de l'élève connecté, date), impression A4 paysage.
14. **Chronogramme** (pendant la simulation, bouton de la barre d'outils, `chrono.js`) : une ligne par élément, au fil
   du temps de la simulation. Commandes (boutons, arrêt d'urgence, sélecteurs, fins de course, capteurs : 1 = actionné),
   bobines (1 = alimentée) et contact temporisé (1 = fermé), protections (la ligne apparaît quand elle change),
   voyants, électrovannes, moteurs (vitesse avec son sens, couplage étoile ou triangle), automate (entrées et sorties
   qui ont servi, étapes actives du GRAFCET), variateur (fréquence), potentiomètre, position du chariot, niveau de la
   cuve, caisses du tapis. Un clic sur le tracé pose un repère : le bandeau donne l'écart de temps avec le curseur.
   Fenêtre de 10 s à 5 min (5 min : pour les réponses lentes, le four en boucle ouverte ; les étiquettes du temps
   restent espacées, même au téléphone), « Figer », « Effacer », « Lignes » (choisir ce qui est tracé), « Image » (PNG pour un
   compte rendu). En bas de la feuille sur PC (poignée pour l'agrandir), en haut au téléphone. Rouvert tout seul à la
   simulation suivante s'il l'était.
   **Grandeur régulée** (four, surpresseur, cuve en PID, 1er décembre) : sa ligne est plus haute, à l'échelle de ce
   qu'on voit (valeurs en haut et en bas à gauche) ; la consigne y est tracée en pointillés, avec ses changements ;
   pour la dernière réponse, une fois la courbe stable : la bande des 5 % autour de la valeur finale, le trait du
   temps de réponse (« tr5% = 47 s », ou « retour = … » après une perturbation), le point du dépassement (« D = 1,4 % »,
   ou l'écart d'une perturbation), l'erreur statique à droite (« ε = 0,3 °C ») ; dessous, le résumé (sur deux lignes
   au téléphone). La carte de la partie opérative donne le même résumé (« Échelon 20 → 150 °C · pas de dépassement ·
   temps de réponse à 5 % 47 s · erreur statique 0 °C »). Le cadre du chronogramme est alors un peu plus haut
   (`ch-grand`). **Garder** (bouton du bandeau, s'il y a une grandeur régulée) garde la réponse en cours, depuis son
   début, avec les réglages de la régulation (« Xp 20 °C · Ti 0 s · Td 0 s », ou « P 1 · I 0,7 · D 0 ») et ses mesures :
   elle est redessinée en couleur (orange, violet, bleu-vert ; numéro au bout) sur la réponse suivante, calée sur son
   début, avec sa légende sous la ligne. On change les réglages, puis « Tout remettre à zéro » (ou on change la
   consigne) : les deux réponses se comparent. Trois au plus (la plus ancienne s'en va) ; **Oublier** les efface ; un
   autre schéma aussi. Quand la simulation repart de zéro, le tracé repart de 0 s (avant, l'ancien tracé restait et les
   temps se mélangeaient).
15. **Repérage du folio** (bouton « Repérage » de la barre d'outils, `folio.js`) : comme sur un vrai folio, des
   **colonnes** de 10 pas numérotées en haut de la feuille ; des **numéros de fils** (une équipotentielle reliée à un
   repère de potentiel ou au réseau garde son nom : L, N, +24, 0V, PE, L1, L2, L3 ; les autres sont numérotées 1, 2, 3…
   colonne par colonne, de haut en bas) ; sous chaque bobine, les **renvois** de ses contacts (pôles 1-2 3-4 5-6, 13-14
   NO, 21-22 NF…) avec leur colonne, à droite de chaque relais thermique ceux de ses 95-96 / 97-98, et près de chaque
   contact la colonne de sa bobine (« /4 »). Il reste affiché en simulation et dans les images, l'impression et le PDF.
16. **Nomenclature et bornier** (Fichier) : un appareil par repère (désignation, caractéristiques : calibre, tension
   de bobine, contacts utilisés, rôle dans une partie opérative ; colonnes où il apparaît) et le **bornier X1** des
   appareils du terrain (moteurs, capteurs, fins de course, électrovannes) : borne, numéro de fil, côté armoire, côté
   terrain. « Copier » (pour un tableur), « Télécharger (CSV) », « Imprimer ».
16 bis. **Dossier, comme un pro** (Fichier, `dossier.js`, 3 décembre ; demande du professeur : « que l'on puisse faire
   des schémas comme des professionnels, c'est-à-dire que lorsqu'on imprime il y a toutes les infos, comme un schéma
   pro : folio et tout le truc nomenclature ») : le **dossier électrique** complet, dans un nouvel onglet, à imprimer ou
   à enregistrer en PDF (A4 paysage, sans marges : chaque page a son cadre à 10 mm du bord) :
   - **folio 1, la page de garde** : le logo et le lycée, la classe, « DOSSIER ÉLECTRIQUE », le projet, l'installation,
     l'indice et sa date, le tableau des **indices de révision** (indice, date, modification, dessiné, vérifié) et ce que
     contient le dossier ;
   - **folio 2, le sommaire** (une page de plus s'il y a beaucoup de folios) ;
   - **les folios du schéma** : la feuille est coupée en folios de **10 colonnes au plus** (les colonnes du Repérage),
     **entre deux appareils** : chaque bord de folio est le plus loin possible (5 colonnes au moins), là où aucun
     appareil n'est coupé, ni son repère (écrit à sa gauche), et où passent le moins de fils ; un folio montre donc
     parfois 8 ou 9 colonnes et la fin de sa bande de colonnes reste vide. Si la feuille est plus haute que 64 pas, elle
     est aussi coupée en **bandes** d'environ 62 pas, de la même façon. Chaque folio a la bande de ses colonnes 1 à 10,
     son dessin (la même échelle pour tous, au plus 2,77 mm par pas, 1 mm de marge au-dessus du cartouche) et son
     **cartouche** ; ses
     **renvois** sont au format **folio.colonne** (« 13-14 NO 3.4 » : le contact est au folio 3, colonne 4 ; « 3.1 » près
     d'un contact : sa bobine est au folio 3, colonne 1) ; là où un fil continue sur un autre folio, une **flèche** et le
     folio.colonne où il reprend : à droite ou à gauche, sous le fil (« 16 → 4.1 », avec le numéro du fil) ; en haut ou
     en bas, écrit le long du fil, à sa droite, pour que deux fils voisins ne se gênent pas. Le titre d'un folio se devine d'après ce qu'il
     contient (puissance, commande, automate, partie opérative, distribution, liaisons) et se change dans la fenêtre ;
   - **la nomenclature** (repère, désignation, caractéristiques, **référence fabricant**, folios où il est), **le bornier
     X1** (avec le folio de l'appareil du terrain) et, pour chaque automate, **l'affectation de ses entrées et sorties**
     (adresse, borne, mnémonique du programme, ce qui est raccordé, folio) ; un tableau trop long continue sur une autre
     page (« (suite) »).
   - **le cartouche**, en bas de chaque page : le logo, le lycée, la classe ; le projet et l'installation ; le titre du
     folio ; dessiné, vérifié, date ; l'indice ; « folio n/N ».
   - **le calcul de l'installation**, s'il est fait (point 17, une étape possible) : le **schéma unifilaire** juste après
     le sommaire (l'alimentation et les Icc en tête ; le dessin à 0,25 mm le px au plus ; 8 départs au plus par page,
     des pages à peu près égales, coupées entre deux départs, sans couper un tableau divisionnaire ; « → folio n » au
     bout du jeu de barres, « folio n ← » au début de la suite) et la **note de calcul** à la fin (Ib, protection, K,
     câble, Iz, ΔU cumulée, Icc, PdC, personnes, sélectivité ; les départs d'un tableau divisionnaire en retrait « › ») ;
     la page de garde le dit ; la fenêtre du dossier a la case « Le mettre dans le dossier » (décochée :
     `schema.dossier.sansCalcul`), ou, sans calcul, dit où le faire.
   La fenêtre « Dossier, comme un pro » : le projet (le titre du schéma, par défaut), l'installation, la classe, dessiné
   par (le nom de l'élève connecté, par défaut), vérifié par ; les indices (« Ajouter l'indice B » avec ce qui a changé) ;
   les folios et leur titre ; une alerte si un appareil est **à cheval sur deux folios** (à décaler de quelques pas) ; les
   références fabricant (repliées). Tout est gardé avec le schéma (`schema.dossier`, relu par `valider` : textes nettoyés
   et limités, 12 indices, 60 titres de folio, 400 références de 80 caractères), donc aussi dans le `.json` et sur le
   compte. Si le navigateur bloque l'onglet, le dossier est téléchargé (une page `.html` à ouvrir puis imprimer). Marche
   hors ligne (le logo vient de `assets/logo-papara.js`).
   Les trois systèmes du labo arrivent avec les **références fabricant de leurs dossiers techniques** (`REFS_LABO` dans
   `exemples.js`, mises dans `schema.dossier.refs` par `avecRefs`) : la station SPBE-C (nomenclature de la platine Zelio,
   dossier 03ET04E « Papara » ; T10, le transformateur du coffret, d'après la nomenclature du coffret 03ET01H ; les
   pompes d'après la notice de la station 2005DC02 ; le module SR3B261BD d'après le programme de la platine de 2013), la
   salle 3SA (nomenclature SPECTA-SIMUL v 2000) et le banc Harmotris (nomenclature du dossier électrique de la notice
   MDG9AD191, folios 010 à 019). Seulement là où l'appareil de l'exemple est bien celui
   du dossier : les autres restent vides (l'élève les complète) ; le détail est en tête de `REFS_LABO`. Les contacts des
   exemples suivent les schémas du dossier de la version du labo : les boutons d'arrêt S6, S9, S12, S14 de la 3SA sont à
   fermeture (raccordement de l'automate, 2004), même si la nomenclature de 2000 leur donne un corps à ouverture : leur
   référence garde la tête de la nomenclature (ZA2BA4) avec le corps à fermeture des boutons de marche (ZA2BZ101).
17. **Calcul de l'installation** (Fichier, `dimensionnement.js` ; « Calcul des câbles » jusqu'au 3 décembre ; à la
   demande du professeur : « quelque chose comme elec calc ou Caneco », « une étape possible, pas forcément obligatoire
   dans Schéma simu ») : **l'installation** d'abord : l'alimentation (réseau public, avec son Icc au point de livraison,
   10 kA par défaut ; ou poste privé : transformateur de 100 à 1 600 kVA, son ucc et ses pertes cuivre d'après le tableau
   des transformateurs à huile, la Scc du réseau HTA, 500 MVA par défaut) et le **régime de neutre** (TT par défaut au
   réseau public, avec la prise de terre RA et le différentiel général, 300 mA par défaut ; TN par défaut au poste
   privé ; IT). Puis, pour chaque départ du tableau (récepteur, triphasé ou
   monophasé, puissance, cos φ, rendement, protection, longueur, façon de poser avec un petit dessin, isolant, câbles
   côte à côte, température de l'air) : **Ib**, le calibre **In**, **K = K1 × K2 × K3**, **I'z**, la **section** (tableau
   des courants admissibles, cuivre), la **chute de tension** (la section monte tant qu'elle dépasse la limite), le PE
   et le câble (« 4G1,5 »), avec **le calcul pas à pas** ; un **câble d'arrivée** facultatif (bilan de Boucherot, ks ;
   sa chute s'ajoute à celle des départs) ; « Prendre les moteurs du schéma » ; les **tableaux de la norme** (poses et
   lettres, K1, K2, K3, courants admissibles, calibres, k3 des fusibles gG, chute de tension) ; le **schéma unifilaire**
   (SVG : imprimer, télécharger) et un récapitulatif. Le calcul est gardé avec le schéma (`schema.dim`, relu par
   `valider`), donc aussi dans le `.json` et sur le compte. (`valider` garde un réglage numérique à 0 — Ti = 0, I = 0,
   robinets fermés — depuis le 1er décembre ; vide ou pas un nombre : la valeur par défaut.) **Exercices** (fenêtre « Défis », « Calcul des câbles ») :
   trois installations toutes faites (`EXERCICES` : l'atelier du lycée ; la station de pompage, 4 câbles à 40 °C et des
   fusibles gG ; le bâtiment et son poste privé, avec un câble d'arrivée) ; les données sont fixées, l'élève remplit Ib,
   In, K, I'z, S, ΔU pour chaque circuit et « Vérifier » (ou Entrée) : ✓ ou ✗ avec une aide (la formule ; « 1,5 mm²
   suffit pour l'échauffement, mais la chute de tension est trop grande »…) ; chaque résultat compte à sa **première
   réponse** ; « Voir le calcul » (en deux temps) montre la méthode, mais ce qui n'est pas trouvé ne compte plus ; à la
   fin : note = 20 × justes du premier coup / nombre de cases (arrondie au demi-point), envoyée une fois au suivi
   (module `schemas-dim-<id>`, colonne « Câbles » de la page « Atelier schémas » du professeur). Le professeur donne
   son propre calcul en exercice : « Professeur : donner ce calcul en exercice » (titre, puis le lien `#cables=z…` :
   les données seulement ; module `schemas-dim-p<empreinte>`). `#cables` ouvre le calcul, `#cables=pompage` un exercice.
   **Les courts-circuits et les personnes**, avec les règles de Caneco (3 décembre, refait le 4 décembre : « est-ce que
   le site calcule les mêmes choses que Caneco ? ») : chaque départ a aussi sa **courbe** (B, C, D : seuils 3-5, 5-10,
   10-20 In) et peut avoir un **différentiel** (30 ou 300 mA) ; l'installation a sa **fréquence** (50 Hz, ou 60 Hz pour la
   Polynésie : les réactances des câbles × 1,2, comme Caneco). Les règles sont celles de Caneco BT (NF C 15-100, guide
   FD C 15-500 de 2020, d'après le rapport CENELEC TR 50480), retrouvées sur deux vraies notes de calcul Caneco BT 2023
   et vérifiées par le **banc de comparaison** `outils/caneco` (53 valeurs, toutes identiques au chiffre affiché par
   Caneco). Méthode des impédances, en mΩ : réseau HTA ZQ = c × UrT² / S"kQ (c = 1,1 pour les courants maximaux, 1 pour
   les minimaux ; XQ = 0,995 ZQ, RQ = 0,1 XQ) ; transformateur ZT = ucc × UrT² / Sn, RT = Pcu × UrT² / Sn²,
   XT = √(ZT² − RT²), UrT = 420 V (1,05 × 400 V) ; couplage Dyn : la boucle phase-neutre voit le transformateur et les
   2/3 du réseau HTA ; câble R = ρ L / S, X = 0,08 mΩ/m. Un « nœud » (`zSource`, `ajouterCable`) garde les impédances de
   cinq boucles : une phase et phase + neutre à 20 °C (ρ0 = 0,01851) pour les courants maximaux, une phase, phase +
   neutre et phase + PE avec les conducteurs chauds (ρ1 = 1,28 ρ0 en PR, 1,20 ρ0 en PVC) pour les minimaux. Les courants
   (`iksDe`) : Ik3 max = 1,1 × 400 / (√3 Z), Ik2 max = 1,1 × 400 / (2 Z), Ik1 max = 1,1 × 230,9 / Z(phase + neutre) ;
   Ik2 min = 0,9 × 400 / (2 Z), Ik1 min = 0,9 × 230,9 / Z(phase + neutre), If = α × 0,9 × 230,9 / Z(phase + PE) (α = 1 en
   TN ; IT, second défaut : 0,86 sans neutre, 0,5 avec). Le **pouvoir de coupure** : au moins l'Ik3 max du jeu de barres
   (3, 4,5, 6, 10, 15… 150 kA ; fusibles gG : 100 kA). La **protection contre les courts-circuits** (nouveau) : le plus
   petit court-circuit au bout du câble (Ik1 min si le neutre est distribué, Ik2 min sinon) doit dépasser le seuil
   magnétique haut Im (5, 10, 20 In), sinon le disjoncteur ne coupe pas tout de suite ; la **protection des personnes** :
   TT, le différentiel du départ ou le général doit couper avant 50 V (IΔn ≤ 50 / RA) ; TN et IT, If au bout ≥ Im. La
   **longueur maximale protégée** est celle où Ik min (ou If) vaut Im (`lmaxBoucle`) ; la méthode conventionnelle des
   sujets de BTS (0,8 U0 S / (ρ (1 + m) Im), ρ = 0,0225, sans l'amont) est écrite à côté, pour comparer (elle trouve
   plus long). Comme Caneco (« dimensionné sur In, ΔU et CC »), **la section monte** aussi tant que le magnétique ne
   couperait pas au bout (courts-circuits ; défaut d'isolement en TN et IT quand le départ n'a pas de différentiel) ; le
   pas à pas dit pourquoi (« Court-circuit au bout avec 2,5 mm² : Ik min = 241 A < Im = 250 A ✗ : section au-dessus »),
   l'aide de l'élève aussi. La **chute de tension** prend aussi ρ1 (0,0237 en PR, 0,0222 en PVC) et U0 = 400 / √3 ;
   l'élève qui la fait avec la formule des sujets de BTS (0,0225 et 230 V) a juste aussi (`dUpBts`) ; les trois
   exercices sont réglés pour que les deux formules donnent la même section (l'éclairage du bâtiment est passé de 70 à
   60 m). Le **conducteur de protection** : dans un câble multiconducteur (poses en câble, jusqu'à 50 mm² : 5G25…), la
   même section que les phases ; en fils ou en câbles à un conducteur, la section minimale de la norme. Fusibles : Ik
   min est donné, à comparer à la courbe du fusible ; « la longueur se lit chez le fabricant ». La **sélectivité** avec
   la protection en amont (Q0, ou celle du tableau divisionnaire) : In amont ≥ 1,6 In, totale si l'Ik3 max reste sous
   le seuil magnétique bas de l'amont, partielle sinon (jusqu'à ce seuil). Le récepteur « **Tableau divisionnaire** » :
   ses départs (12 au plus, un seul étage) sont dans sa carte (« Ajouter un départ dans ce tableau ») ; son câble se
   calcule avec leur bilan (Boucherot, son ks), sa chute de tension s'ajoute à la leur, son Ik3 max est celui de ses
   départs ; il redevient un autre récepteur sans perdre ses départs (le temps de la page). Sous les départs :
   **l'installation** (Ik3 max aux bornes du transformateur ou au point de livraison, au tableau principal, aux tableaux
   divisionnaires ; « Mêmes règles que Caneco BT » ; la charge du transformateur ; « À revoir : … (pouvoir de coupure,
   court-circuit trop faible au bout, protection des personnes) » ; le pas à pas, avec la méthode) ; le **schéma
   unifilaire** montre le poste ou le réseau, la fréquence, le régime de neutre, Q0 et son PdC, l'Ik3 max des jeux de
   barres, le calibre, la courbe et le PdC de chaque protection, les tableaux divisionnaires et leurs départs (Q2.1…) ;
   la **note de calcul** (une ligne par circuit : Ib, protection, K, câble, Iz, ΔU cumulée, Ik3 max, Ik min au bout ✓ ou
   ✗, PdC, personnes, sélectivité) ; « Charger un exemple » : un atelier et son poste 250 kVA (TN), avec un tableau
   divisionnaire. Dans le **dossier** : le schéma unifilaire après le sommaire (coupé en pages de 8 départs au plus,
   entre deux départs, « → folio n » au bout du jeu de barres), la note de calcul à la fin ; la fenêtre du dossier a une
   case pour l'en retirer (`schema.dossier.sansCalcul`). Les exercices (Défis, lien du professeur) demandent toujours
   Ib, In, K, I'z, S, ΔU : les courts-circuits, la note de calcul et l'installation se montrent à la fin. Les anciens
   calculs se relisent (source, régime et fréquence par défaut).
   Pas dans l'outil (Caneco les fait avec les catalogues des fabricants) : la contrainte thermique des câbles (I²t), les
   courbes des fusibles, la sélectivité par les tables des fabricants, l'impédance des disjoncteurs eux-mêmes (Caneco
   l'ajoute quand son catalogue la donne : moins de 1 % sur les Ik min), aluminium, plusieurs
   câbles par phase, neutre chargé (Kn). Les notes de calcul de Caneco 5 (référentiel de 2003, encore utilisé par des
   bureaux d'études) donnent d'autres Ik min : ce n'est pas le même guide. L'outil « Courts-circuits et sélectivité »
   (`protections.js`) suit les mêmes règles depuis le 4 décembre.
   **380 V, câbles enterrés, câble existant (24 décembre, pour l'étape 2 des projets BTS 2)** : `dim.u` = 400 (230/400 V,
   par défaut) ou 380 (220/380 V, Polynésie) ; chaque fonction exportée du moteur règle la tension de l'installation qu'on
   lui donne, puis remet l'ancienne (`enU`). Poses `fourreau` (K1 = 0,8) et `enterre`, lettre D : courants admissibles
   (`IZ_D`), K2 des fourreaux ou des câbles voisins, K3 de la température du sol (20 °C : 1). Un circuit peut avoir une section
   existante (`S`) et un calibre donné (`In`) : l'outil ne choisit plus, il juge (`okIz`, `okIn`, `okU`, ✓ ou ✗ dans la ligne
   du résultat, la note de calcul et « À revoir »). Contrôle : à 400 V, mêmes résultats qu'avant sur 6 000 installations
   tirées au hasard ; banc Caneco inchangé (53 sur 53).
17 bis. **Dimensionner l'armoire (normes)** (Fichier, `armoire.js`, 4 décembre) : Olivier : « Tiens compte de toutes les normes
   adéquates pour constituer, par exemple, une armoire électrique avec tous ses composants, comment dimensionner ses
   composants et tout ça. » L'outil lit le schéma dessiné (la netlist : ce que traversent les courants, du réseau à chaque
   récepteur) et, pour chaque ligne, dit ce qu'on vérifie, comment on choisit, le choix, l'article de la norme et ✓ conforme,
   ✗ à corriger, ⚠ à vérifier, ℹ à savoir. Les articles sont ceux de la NF EN 60204-1:2018 (= IEC 60204-1:2016), vérifiés
   sur son texte (les extraits de 1993 du Drive d'Olivier ont changé depuis : IP22 au moins au lieu d'IP54, 277 V au lieu
   de 250 V, la dispense de transformateur sans le seuil de 3 kW).
   - **Chaque départ** (moteur, moteur 6 bornes, deux vitesses, résistance) : sa chaîne lue sur le schéma
     (« M1 ← F1 ← KM1 ← Q1 ← réseau ») ; In d'après la plaque (donnée dans les hypothèses) ou le tableau indicatif des
     catalogues (IEC 60947-4-1 annexe G, au prorata entre deux puissances) ; le relais thermique ou le disjoncteur-moteur
     (sa plage Schneider LRD ou GV2ME / GV3P, réglage Ir = le courant qui le traverse : In/√3 dans les enroulements d'un
     étoile-triangle ; ✓ à 8 % près, ⚠ jusqu'à 15 %, ✗ au-delà) ; les fusibles aM (≥ le courant, ≤ le calibre que Schneider
     associe au relais : la coordination ; au-dessus : ⚠) ou le disjoncteur-moteur (Icu ≥ Icc présumé) ; chaque contacteur
     (AC-3, ou AC-1 pour une résistance ; ligne, triangle, étoile In/3, petite ou grande vitesse, pont 1U 1V 1W ; sa
     référence avec le code de la bobine, LC1D09P7) ; le câble (EN 60204-1 tableau 6, coefficient de température du
     tableau D.1, 1,5 mm² au moins, 4G ou 7G, PE du tableau 1) et sa chute de tension (≤ 5 %, §12.5) ; une résistance :
     relais statique, thermostat de sécurité (§7.4).
   - **Le sectionnement** (§5.3) : l'appareil commun à tous les départs, le plus près du réseau ; un sectionneur
     porte-fusibles doit avoir son contact de pré-coupure (un contact au même repère), sinon ✗ ; le courant qu'il passe, celui
     qu'il coupe (le plus gros moteur calé, 6 In, plus les autres ; AC-23 : 8 fois Ie) ; la poignée, sa hauteur, la porte
     (§6.2.2), le câble d'arrivée et la borne PE (tableau 1).
   - **La commande** (§9.1) : le transformateur exigé, sauf « un seul démarreur et/ou deux appareils de commande au plus »
     (les deux : ✓, un des deux : ⚠, aucun : ✗) ; sa tension ≤ 277 V ; sa puissance par la méthode de la puissance d'appel
     du guide Legrand 2020 (0,8 × (ΣPm + ΣPv + Pa) à cos φ 0,5, lue dans le tableau des puissances instantanées admissibles ;
     l'exemple du guide redonne 418 VA → 250 VA) ; bobines TeSys D (70/7 VA, 160/15 VA, 200/20 VA) ; un côté du secondaire
     au PE (§9.4.3.1) ; la protection du secondaire (≤ I2 ; un fusible trop gros dit quel transformateur il demande) et du
     primaire (aM ou courbe D ≥ I1) ; l'alimentation 24 V continu ; une borne de chaque bobine et de chaque voyant sur le
     côté relié à la terre (le 0, le neutre, atteints aussi à travers un pôle de protection ; un contact 95-96 permis) ; la
     tension des bobines (une bobine hors du secondaire : ✗ ; un voyant pris sur le réseau : ⚠).
   - **Les boutons, voyants, arrêt d'urgence** (§10.2, §10.3, §10.7, EN ISO 13850) : les couleurs que montre l'armoire de la
     simulation (vert marche, rouge arrêt, bleu réarmement : permis ; rouge près d'un arrêt d'urgence : ⚠) ; un voyant : son
     sens lu dans son nom (défaut, en service, sous tension…), la couleur du tableau 4 (⚠ si elle diffère : le sens vient
     d'un nom) ; pas d'arrêt d'urgence sur une machine à moteurs : ⚠.
   - **Les conducteurs** (§13.2, tableau 5), **l'enveloppe** (§11.3 IP, §11.2.1 hauteurs, §11.4 porte ; une taille
     proposée par l'implantation, 17 ter : rangement sur les rails, 20 % de réserve, profondeur, porte, hauteurs ; l'échauffement IEC TR 60890 :
     S selon la pose, k = 5,5 W/m²·K pour la tôle peinte, ΔT = P / (k·S), puis ventilateur à filtre (3,1 × (P − k·S·ΔT) / ΔT
     m³/h) ou climatiseur (P + k·S·(Te − Ti) W)), **les vérifications** de la mise en service (§18).
   Hypothèses gardées avec le schéma (`schema.armoire`, relu par `modele.valider`, gardé par Annuler / Rétablir comme
   `schema.dim`) : Icc à l'arrivée (« Prendre » celui du calcul de l'installation), air de l'atelier (32 °C), température
   permise dans l'armoire (40 °C), pose et longueur des câbles, lieu (IP), matière et pose de l'enveloppe, ses dimensions ;
   par moteur : In de la plaque et longueur ; par transformateur : la puissance choisie. « Mettre ces réglages dans le
   schéma » écrit les réglages des relais, disjoncteurs-moteurs et fusibles (Ctrl+Z les enlève). Copier, CSV, Imprimer.
   Le dossier (Fichier → Dossier) met à la fin les pages « Choix des appareils (normes) » (une case pour les enlever,
   `sansArmoire`) et reprend dans la nomenclature les références proposées (« LC1D09P7 (proposé) ») là où l'élève n'en a pas
   écrit. Sur un schéma sans machine (éclairage), l'outil renvoie à la NF C 15-100. Les exemples de l'atelier ont souvent
   F1 réglé à 6 A et Q1 à 10 A pour un moteur de 2,2 kW (4,9 A) : l'outil le signale, c'est voulu (le réglage juste
   s'apprend là). Limites : les pertes des appareils et les largeurs sur les rails sont des ordres de grandeur ; la
   coordination est celle de Schneider ; le sens d'un voyant vient de son nom ; Id = 6 In (comme le simulateur).
17 ter. **L'armoire finale** (Fichier, `implantation.js`, 4 décembre) : Olivier : « Inspire-toi de comment fonctionnent
   Caneco et elec calc ; si tu peux, du logiciel de Legrand, où il y a carrément le visu de l'armoire finale avec tous les
   éléments du schéma et plus. » Comme XL Pro Tableaux (Legrand), après la note de calcul (Caneco, elec calc) : la
   nomenclature (les appareils choisis par `armoire.js`), le rangement, l'enveloppe, la visualisation, la liste du matériel.
   La fenêtre de l'armoire a trois onglets : « Le choix (normes) », « L'armoire finale », « Le matériel » (son titre suit).
   - **Les éléments** (`elements`) : sur la plaque, chaque appareil à ses dimensions de catalogue arrondies (TeSys D LXD1,
     LXD3, D6 ; LRD ; GV2, GV3 ; porte-fusibles 10×38, 14×51, 22×58 par pôle ; modulaires 18 mm par pôle ; transformateurs
     selon leur puissance ; alimentation 24 V ; automates M221, Zelio, Twido, TSX ; variateurs et démarreurs selon le moteur
     qu'ils commandent ; modules, CPI, relais statique, télétransmetteur, self, condensateurs, bornes de mesure) ; le relais
     thermique monté sous son contacteur quand ses bornes 1-3-5 sont sur les 2-4-6 (`armoire.js` → `sous`), sinon sur socle ;
     sur la porte : boutons, voyants, arrêts d'urgence, sélecteurs, commutateurs, potentiomètres, afficheurs, régulateurs ;
     dehors : les récepteurs et capteurs du terrain, et un interrupteur-sectionneur qui n'est pas en tête (de proximité).
     Un tableau sans machine (luminaires, prises, BAES) : boutons et interrupteurs dans les pièces, voyant modulaire.
   - **Le rangement** : par fonction (1 : l'appareil de tête, les protections, transformateur, alimentation ; 2 : contacteurs
     et relais ; 3 : automate, variateurs, gros appareils), une rangée coupée à 80 % de la largeur utile ; l'appareil de tête au
     bout de sa rangée, à droite (côté serrure) : sa poignée traverse la porte juste devant lui. Rails à 35 mm, 15 mm de jeu
     au-dessus et au-dessous des appareils, goulottes à peigne 40 × 60 entre les rails, goulottes verticales dès 500 mm de
     large, le bornier X1 (bornes de `folio.js`, largeur selon la section : 5,2 mm jusqu'à 2,5 mm², 6,2 / 8,2 / 10,2 / 12,2 /
     16 mm au-dessus ; PE vert-jaune, N bleu) avec butées, la barrette PE.
   - **L'enveloppe** : 17 tailles courantes ; la plus petite (en surface) où tout tient (`essayer` : par fonction, sinon à la
     suite), la hauteur, la largeur de chaque rangée, la profondeur (appareil le plus profond + 25 mm de plaque + 45 mm si des
     appareils sont sur la porte + 10 mm), la porte (`porteDe` : afficheurs, puis voyants, puis boutons, puis le reste, une
     famille par ligne ; l'arrêt d'urgence en haut à droite ; rien sur la poignée, la serrure, la plaque signalétique).
     L'élève peut imposer une enveloppe (liste ou texte des normes) et la hauteur du bas de l'armoire (proposée : 0,1 m pour
     une armoire au sol, sinon le milieu vers 1,3 m) ; les hauteurs au-dessus du sol sont vérifiées (appareils 0,4 à 2 m,
     bornes ≥ 0,2 m, commandes ≥ 0,6 m, poignée 0,6 à 1,9 m).
   - **Le rangement à la main** (`schema.armoire.rangement` : des rangées de repères, relues par `armoire.valider`, 20 × 60
     au plus) : glisser un appareil sur un autre rail (vues « Porte et intérieur », « L'intérieur »), ou le toucher puis
     ← → ↑ ↓ (↓ sur la dernière rangée : une rangée de plus), ou le clavier ; un appareil nouveau va sur une rangée de plus ;
     « Disposition automatique » revient au rangement par fonction. Une rangée trop pleine : ✗ et le conseil.
   - **Les dessins** (SVG, à l'échelle, en mm) : `svgPorte`, `svgInterieur` (chaque appareil dessiné de face, repère et
     réglage), `svgPlan` (les deux côte à côte, cotés), `svgRelief` (projection orthogonale : angle et hauteur, porte ouverte à
     110° autour de ses charnières ou fermée ; chaque face plane dessinée par une transformation affine de son dessin de face ;
     tri des boîtes par profondeur ; le ventilateur à filtre et la grille de sortie, ou le climatiseur, sur le côté droit).
     Télécharger le dessin (SVG), Imprimer (plan, relief fermé et ouvert, matériel).
   - **Le matériel** (`materiel`) : enveloppe (IP du lieu), appareils regroupés (références proposées, calibres des
     cartouches proposés par le choix, « (proposé) » s'il diffère du schéma), rails et goulottes (mètres, barres de 2 m),
     bornes par section et couleur, butées, flasques, repères, barrette PE, presse-étoupes (arrivée et départs selon la
     section, M16 par appareil du terrain), ventilateur ou climatiseur, étiquette danger (ISO 7010 W012), plaque
     signalétique (§16.4), étiquettes, manchons, fil. Copier, CSV, Imprimer ; « Imprimer les étiquettes » (`etiquettes` :
     les repères des appareils, les plaques gravées de la porte avec « COUPURE GÉNÉRALE », les repères des bornes).
   - Dans `armoire.js`, la section « L'enveloppe » vient de l'implantation : IP, place sur les rails, profondeur, appareils
     de la porte, hors de l'armoire, chaleur (les pertes de chaque appareil, `pertes`, +10 %), température (avec l'enveloppe de
     l'implantation), hauteurs, porte. Le dossier ajoute « Implantation de l'armoire » (à l'échelle, 1:n), « L'armoire en
     relief » (fermée et ouverte) et « Liste du matériel » après « Choix des appareils (normes) » (la même case les enlève).
   Limites : dimensions et pertes arrondies (une implantation d'étude, pas un plan de fabrication) ; pas de chiffrage ; le
   bornier est celui du repérage (les bornes du terrain, l'arrivée va directement sur l'appareil de tête).
17 quater. **Courbes des disjoncteurs, selon la marque** (Fichier, `#courbes`, `courbes.js`, 4 décembre) : Olivier : « Et aussi des
   courbes pour les disjoncteurs en fonction des marques… » Comme les catalogues et Caneco (qui a les courbes des
   constructeurs) : jusqu'à quatre appareils sur le même graphique (temps en fonction du courant, échelles logarithmiques ;
   la bande : du déclenchement le plus rapide au plus lent, tolérances de fabrication, à froid ; légende en haut à droite).
   - **Les gammes** (`GAMMES`, seuils relus sur les fiches le 4 décembre) : disjoncteurs modulaires : la norme EN 60898-1
     (B 3-5, C 5-10, D 10-20 In ; 1,13 In sans déclencher en 1 h, 1,45 In en moins de 1 h ; à 2,55 In entre 1 et 60 s, 120 s
     au-dessus de 32 A) ; Schneider Acti9 iC60N (4, 8, 12 In ± 20 % : B 3,2-4,8, C 6,4-9,6, D 9,6-14,4 In) ; Legrand DX³
     (B 3-5, C 5-10, D 10-14, Z 2,4-3,6, MA 12-14 In magnétique seul ; 1,05 / 1,3 In ; calibres par courbe) ; Hager NBN / NCN /
     NDN (3/5, 5/10, 10/20 In ; 1,13 / 1,45 In) ; ABB S200 (B, C, D de la norme ; Z 2-3 In, 1,05 / 1,2 In). Disjoncteurs-moteurs
     (1,05 Ir sans déclencher, 1,2 Ir déclenche en 2 h ; à 7,2 Ir entre 2 et 10 s en classe 10A, 4 et 10 s en classe 10 ;
     magnétique ± 20 %) : Schneider GV2ME / GV3P (seuil Id du catalogue, le tableau d'`armoire.js`), Legrand MPX³ 32S
     (13 × Ie), ABB MS132 (Ii de la fiche). Boîtiers moulés : Schneider Compact NSX100-160 TM-D (Ir 0,7 à 1 In ; à 1,5 In
     entre 120 et 400 s ; 15 s à 6 Ir ; magnétique fixe : 190, 300, 400, 500, 500, 500, 640, 800, 1 250, 1 250 A de 16 à
     160 A) ; Legrand DPX³ 160 magnétothermique (Ir 0,8 à 1 In ; 400 A jusqu'à 40 A, 10 In au-dessus).
   - **La forme** (`bord`) : entre deux points donnés, t = A / (I² − a), la forme d'un bilame (presque verticale près du
     seuil, à I²t constant aux forts courants), qui passe par les deux points ; au-delà du dernier, la même forme. Au-dessus du
     seuil magnétique bas, le plus rapide est l'instantané (10 ms) ; au-dessus du haut, le plus lent aussi (20 ms ; temporisé :
     0,1 et 0,16 s). C'est l'allure : la notice du constructeur donne la courbe exacte.
   - **La fenêtre** : pour chaque appareil, la marque et la gamme, la courbe et le calibre (modulaire), la plage et Ir
     (disjoncteur-moteur), le calibre et Ir (boîtier moulé), ses seuils en mots (`texte`) ; ajouter (même sorte, autre
     marque, même calibre ou réglage), enlever, revenir à l'exemple (les D16 de Schneider, Legrand et Hager : à 250 A,
     instantané chez les deux premiers, pas forcément chez Hager) ; un courant à lire (`lecture` : « entre 1,2 s et 1,1 min
     (thermique) », « instantané », « ne déclenche pas »…) ; l'Icc ; l'axe en ampères ou en multiples du réglage du premier
     appareil ; le démarrage d'un moteur (`demarrage` : In, Id / In, durée ; ✓ ou ✗ : seuil magnétique atteint, thermique
     trop rapide, réglage sous le courant du moteur) ; d'où viennent les valeurs ; SVG ; Imprimer. Gardé dans le navigateur
     (`schemas:courbes`).
   - **Courts-circuits et sélectivité** (`protections.js`) : Q1 et Q2 ont une « Gamme » (la norme, comme avant, ou une
     gamme modulaire ou en boîtier moulé d'une marque) : ses calibres, ses courbes ou son réglage Ir ; les seuils
     magnétiques, le rapport des réglages thermiques (Ir), les temps et les étiquettes viennent de `courbes.js`. Les exercices
     (sans gamme) ne changent pas.
   - **Dimensionner l'armoire** : « Voir sa courbe » sous le choix de chaque disjoncteur-moteur ouvre la fenêtre avec sa plage,
     son réglage du schéma, le démarrage de son moteur (6 In pendant 2 s) et l'Icc des hypothèses.
18. **En direct** : quand l'élève est connecté au site, l'atelier envoie son schéma quand il change (au plus toutes les
   10 s, `pousserDirect`) avec ce qu'il fait (`infoDirect` : `quoi` « Défi 3 : … », `sim`, `n`, `f`, `doc`), et un signe de
   vie toutes les 30 s tant que la page est visible (`SIP.api.directPousser`, `supabase/direct.sql`). Il s'arrête tout seul
   sans connexion, ou si la base n'a pas encore la table. Le professeur le voit dans l'onglet « En direct » de sa supervision
   (`prof.js`, `vueDirect`) : les vignettes sont dessinées par `SchemasSymboles.schemaSvg` (le schéma relu par `valider`,
   avec `CSS_FEUILLE`, les mêmes styles que les exports) et montrées comme des images.

Raccourcis : `V` choisir, `F` fil, `H` feuille, `R` tourner, `Suppr` supprimer, `Ctrl+Z` / `Ctrl+Y` annuler /
rétablir, `Ctrl+D` dupliquer, `Ctrl+C` / `Ctrl+V`, flèches pour déplacer d'un carreau, molette ou `+` `−` `0` pour
le zoom, bouton droit (ou `Espace` + glisser) pour déplacer la feuille, `Échap` pour arrêter ce qui est en cours.
Au doigt : glisser dans le vide déplace la feuille, deux doigts zooment, un appui long puis glisser choisit plusieurs éléments.

## Les exemples (`exemples.js`, `EXEMPLES`)

| Identifiant | Contenu |
|---|---|
| `lampe` | une lampe et un bouton poussoir (et un interrupteur, pour voir la différence) |
| `marche-arret` | démarrage direct : Q1, KM1, F1, M1 ; commande L → F2 → F1 95-96 → S1 → S2 // KM1 13-14 → KM1 → N |
| `signalisation` | le même, plus H1 (vert, marche) par KM1 43-44 et H2 (orange, défaut) par F1 97-98 |
| `inversion` | inversion du sens de marche, L1 et L3 croisées par KM2, verrouillage électrique KM1 21-22 / KM2 21-22 |
| `frein` | treuil de levage (monte-charge PO1) : inversion KM1 (monter) / KM2 (descendre), Q1, F1, M1 ; commande L-N : F2, F1 95-96, S1 (arrêt), S4 (porte), S2 // KM1 13-14, S3 // KM2 13-14, fins de course NF B2 (en haut) et B1 (en bas), verrouillage 21-22 ; le frein YB1 (230 V) par KM1 43-44 // KM2 43-44. La cabine ne bouge que frein desserré, moteur en marche |
| `dahlander` | moteur deux vitesses (Dahlander, 1,5 / 2,2 kW) : Q1, KM1 (petite vitesse, réseau sur 1U 1V 1W) et F1 (3,5 A) ; KM2 (grande vitesse, réseau sur 2U 2V 2W, pris entre Q1 et KM1, même ordre des phases) et F2 (5 A) ; KM3 relie 1U 1V 1W. Commande L-N : F3, F1 95-96, F2 95-96, S1, S2 // KM1 13-14 → KM2 21-22 → KM1 ; S3 // KM2 13-14 → KM1 21-22 → KM2 et KM3 (passage par l'arrêt) |
| `etoile-triangle` | démarrage étoile-triangle : KM1 ligne, KM2 étoile, KM3 triangle, KA1 temporisé travail 3 s, verrouillage KM2/KM3, commande en 24 V par le transformateur T1 400/24 V |
| `api-ladder` | marche-arrêt par automate : S1, S2, F1 95-96 sur %I0.0 à %I0.2, KM1 et H1 sur %Q0.0 et %Q0.1 ; programme en Ladder avec auto-maintien |
| `api-230` | le même marche-arrêt avec l'automate en 230 V (réglage « Alimentation et entrées ») : L et N sur ses bornes L et N, S1, S2 et F1 95-96 câblés depuis la phase (pas de COM) ; les sorties ne changent pas |
| `api-grafcet` | aller-retour d'un chariot : dcy, a, b sur les entrées, KM1 et KM2 (verrouillage câblé en plus) ; GRAFCET 0 → 1 (KM1) → 2 (pause, `t/X2/3s`) → 3 (KM2) → 0 ; le chariot PO1 (M1, course de 4 s) actionne lui-même S3 (a) et S4 (b) |
| `va-et-vient` | va-et-vient en logique câblée, sur l'inversion de sens : S2 lance KM1 (à droite), S4 (11-12) coupe KM1 et S4 (13-14) lance KM2 (retour, auto-maintien), S3 (11-12) l'arrête ; chariot PO1 |
| `cuve` | remplissage d'une cuve : pompe M1 (démarrage direct par KM1), niveaux B1 (bas) et B2 (haut) en détecteurs capacitifs 3 fils PNP sur %I0.2 et %I0.3, S1 et S2 (mise hors service, en service) ; Ladder : `S2 → S AUTO`, `/S1 → R AUTO`, `AUTO · /B1 → S KM1`, `B2 + /AUTO → R KM1`, `KM1 → H1` |
| `tapis` | un lot de 5 caisses : S1 (arrêt), S2 (marche), S3 (acquittement), cellule optique PNP B1 sur %I0.0 à %I0.3, KM1 (tapis) et H1 (lot complet, orange) ; GRAFCET : 0 (R %C0) → S2 → 1 (KM1) → ↑B1 → 2 (KM1, %C0 + 1) → `C0.V < 5` → 1, ou `C0.V >= 5` → 3 (H1) → S3 → 0 ; et 1 → /S1 → 0 |
| `tri` | tapis de tri, un bac sur deux : S2 (départ), S3 (acquittement), S4 et S5 (vérin rentré, sorti), cellule optique B1 au bout du tapis, sur %I0.0 à %I0.4 ; KM1 (tapis), YV1 (électrovanne du vérin), H1 (lot complet) ; GRAFCET en ET : 0 (R %C0) → `S2 · S4` → {10 (KM1) → `C0.V >= 6` → 11} et {20 → ↓B1 → 21 (%C0 + 1, YV1) → ↓B1 → 22 (%C0 + 1) → `C0.V < 6` → 20, ou `C0.V >= 6` → 23} → {11, 23} → S4 → 30 (H1) → S3 → 0 : 3 caisses dans chaque bac |
| `tri-surveille` | le même tri, avec H2 (défaut, rouge) sur %Q0.3 et un deuxième GRAFCET, la surveillance du vérin : 50 (initiale) → `t/X21/1s · /S5 + t/X20/1s · /S4` (tige pas sortie 1 s après l'ordre, ou pas rentrée 1 s après) → 51 (« H2 si %S6 ») → `↑S3` → 50 ; dans l'étape 10, « KM1 si /X51 » : le tapis s'arrête pendant le défaut |
| `barriere` | barrière levante de parking (comme la DECMA-PARK du labo) : inversion de sens KM1 (lever) / KM2 (baisser), automate en GRAFCET ; S2 (badge), S3 et S4 (fins de course levée / baissée), boucles B1 (amont) et B2 (aval) sur %I0.0 à %I0.4, KM1, KM2, H1 (vert) et H2 (rouge) sur %Q0.0 à %Q0.3 (verrouillage KM1 21-22 / KM2 21-22 câblé). 0 → `B1 · S2` → 1 (lever) → `S3` → 2 (vert) → `B2` → 3 → `/B2` (la voiture a quitté la boucle aval) → 4 (baisser) → `S4 · /B2` → 0 ; sécurité 4 → `B2` → 1 (une voiture pendant la descente : la lisse remonte) |
| `monte-charge` | monte-charge **à deux vitesses**, un exercice (4 décembre : le vrai du labo n'a qu'une vitesse, c'est `mc-labo` ; celui-ci garde le défi « Le monte-charge ralentit ») : automate et ATV31, variateur U1 réglé SP2 = 10 Hz, SP3 = 40 Hz ; S1 (arrêt), S2 (monter), S3 (descendre), S4 (porte fermée), B1 / B2 (niveaux 0 et 1), B3 / B4 (ralentissements) sur les 8 entrées ; %Q0.0 → LI1 (montée), %Q0.1 → LI2 (descente), %Q0.2 → LI3 (petite vitesse, SP2), %Q0.3 → LI4 (grande vitesse, SP3), C0 au +24V du variateur. GRAFCET : 0 → 10 (monter vite) → `B4` → 11 (lentement) → `B2` → 0, et 20 / 21 pour descendre ; porte ouverte ou S1 : retour à 0 de partout |
| `mc-labo` | le **vrai monte-charge du labo** (« Monte charge TWIDO », DEC Industrie réf. 019100, 4 décembre), redessiné sur un folio d'après son dossier (folios 02 à 05, repères d'origine ; le dossier et les programmes, confidentiels, ne sont pas sur le site) : réseau, Q1 (interrupteur-sectionneur 4 pôles), F1 (4 A aM) ; F5 → L1 (sous tension) ; F3 → AL2 (24 V continu, la commande) ; F2 → AL1 (48 V ~, le frein), F4, KA2 1-2 et 3-4 → FR1 (le frein du moto-réducteur) ; Q2 (disjoncteur-moteur 0,65 A), KA1 (contacteur de ligne), VAR1 (ATV31 : vitesse par P1 sur AI1, HSP 50 Hz, ACC = DEC = 1 s, **R2 en logique de frein** → KA2), M1 (0,25 kW). Commande en 24 V continu : la ligne de sécurité S1 (AU étage 1), AU (AU étage 2), S2 et S3 (surcourses bas et haut), S4 (porte de la machinerie), S5 (AU de l'armoire), S6 (arrêt), S7 (marche) // KA1 13-14 → KA1. L'automate AUT (**Twido** TWDLMDA20DRT, 12 entrées) : S8 (appel étage 1), S9 (renvoi étage 1), S10 (renvoi étage 2), S11 (appel étage 2), S12 (porte étage 1, à ouverture : actionné quand la cabine est en face de la porte 1), S13 (porte étage 2 fermée), S14 et S15 (position étage 1 et 2 : le capteur multi-position, une boule par étage sur le câble), S16 (porte étage 1 fermée), KA1 53-54 sur %I0.0 à %I0.9 ; %Q0.0 → LI1 (montée), %Q0.1 → LI2 (descente), %Q0.2 → L2 et L3 (rouges, indisponible), %Q0.3 et %Q0.4 → L4 et L5 (buzzers), %Q0.5 → L6 et L7 (verts, étage 1), %Q0.6 → L8 et L9 (blancs, étage 2). Programme (`progMcLabo`) : celui du Twido redit en Ladder : S8 ou S9, portes fermées (S13, S16), KA1, pas en montée → S LI2 ; S14, /KA1 ou une porte ouverte → R LI2 ; de même S11 ou S10 → S LI1, S15 → R LI1 ; les verts : /S12, ou clignotent (%S6) en descente ; les blancs : S15, ou clignotent en montée ; les rouges : une porte ouverte ; les buzzers : 2 s au front montant de S14 (S15) (TOF ; le vrai : TP). Pas repris : le mode distant (%M10 à %M18, par la supervision Ethernet) et la copie des entrées dans %M0 à %M9. La partie opérative PO1 a les réglages du labo (`porte1`, `porte2`, `verrou1`, `surbas`, `surhaut`, `machinerie`, `avance` 7 %) : les capteurs de position sont un peu avant l'étage, la cabine s'arrête en face si la vitesse (P1) et la rampe DEC sont bien réglées. Change P1 ou DEC : la cabine s'arrête à côté de l'étage, ses portes restent verrouillées ; trop loin, la surcourse coupe la ligne de sécurité, et on la ramène au volant. Les écarts du dossier (AL1 dessiné en 48 V ~ ; le folio 07 inverse S15 et S16 : on suit le folio 04 et le programme) sont notés dans `exemples.js` |
| `station` | station de pompage (comme la Deltalab SPBE-C du labo) : trois départs moteur (KM1-F1-M1 pour P1, KM2-F2-M2, KM3-F3-M3), les contacts 95-96 en série avec chaque bobine ; S1 (arrêt), S2 (marche), S3 (sélecteur : P3 à la place de P1), électrodes B1 (très bas) à B4 (très haut) sur %I0.0 à %I0.6 ; Ladder : S2 / S1 → %M0 (en service) ; sous B2 → S %M1 (pompe principale) ; sous B1 → S %M2 (P2 en renfort) ; B3 ou hors service → R %M1 et %M2 ; KM1 = M1 · /S3, KM3 = M1 · S3, KM2 = M2 ; H1 (alarme) = B4 + M0 · /B1 (4 décembre : un fil manquait après B4, avant la liaison verticale ; B4 seul n'allumait pas H1. `FIL`, dans `exemples.js`, relie une case vide à la liaison) |
| `spbe` | la station de pompage du labo telle qu'elle est (SPBE-C, platine Zelio, 2 décembre ; corrigée le 3 décembre d'après le programme de la platine, « PLATINE ZELIO SPBE SR3 V2.1 », et le folio 04 « entrées/sorties automate »), redessinée sur un folio d'après le dossier de la platine (repères d'origine ; le dossier et le programme, confidentiels, ne sont pas sur le site) : réseau ; au coffret (dossier 03ET01H), Q11 (son disjoncteur différentiel 30 mA, ici un différentiel) et T10 (230/24 V 100 VA, entre L3 et N derrière Q11 : le 24 V ~ arrive à la platine par X1 9-10) ; F1 (4 A aM) ; P1 : Q1 (disjoncteur-moteur 1,3 A), KM1, M1 (0,63 kW) ; P2 : Q2 (0,85 A), KM2, M2 (0,37 kW) ; P3 : F4 (1 A aM), KM3, F3 (0,85 A), M3 ; F5 (2 A gG) → U1 (alimentation 24 V continu), seul ; F2 (0,5 A gG) sur le 24 V ~. 24 V ~ : la chaîne de sécurité F3 95-96, Q2 13-14, Q1 13-14, puis S2 (hors énergie), S1 (en énergie) // KA1 13-14 ; derrière (le fil 22 du folio) : KA1, H1 et le commun des cinq sorties du module logique U7 (Zelio, 12 entrées). Sorties : Q1 → H3 (défaut, la lampe de S3), Q2 → H11 (départ cycle, celle de S11), Q3 → KM1 et H5 (la lampe de S5), Q4 → KM2 et H7, Q5 → KM3 et H9. Entrées : I1 à I5, les relais de niveau U2 (NRB), U3 (NRI), U4 (NRH), U5 (NBB), U6 (NBH), en 24 V ~, 18 au +24 V, 15 vers l'entrée (folio 03) ; I6 KA1 43-44, I7 S4 (MANU / AUTO), I8 S11 (DCY), I9 S12 (ACY, NF), IA S5, IB S7, IC S9 (marche P1, P2, P3). Programme (`progSpbe`) : celui de la platine (version 2.1, blocs et SFC dans le Zelio) redit en GRAFCET, 12 étapes : 0 → 1, 4 et 8 ensemble sur DCY · ACY · KA1 · AUTO ; bassin : 2 (P1) → 3 sur NBH, → 13 (l'étape D du Zelio, MANQUE D'EAU) sur /NBB · t/X2/5s (TT3) ; appoint : 8 → 9 (P1) sur X3 · /NBH · t/X8/0,5s (dans le Zelio : X3 · /TT1, TT1 = NBH depuis 0,5 s ; écrit tel quel, P1 battrait pendant 0,5 s à la fin de chaque appoint), 9 → 8 sur NBH, → 10 (l'étape A, BASSIN A SEC) sur /NBB ; réservoir : 4 → 5 (P2) sur X3 · /NRI, 5 → 6 (P2 et P3) sur t/X5/15s · /NRH (TT2), → 4 sur NRH ; 6 → 7 (RESERVOIR SEC) sur /NRB ; P2 et P3 seulement si NBB. /ACY + /KA1 + /AUTO ramène chaque séquence à son début puis à l'étape 0 (le RESET-INIT du Zelio) ; un défaut reste jusqu'à ACY. H3 : étapes 7, 10, 13 ; H11 : le cycle. Afficheur du Zelio (`afficheur` du programme, montré sur la carte de U7 et dans l'armoire) : MANQUE D'EAU, BASSIN A SEC, RESERVOIR SEC, sinon HYDRO TECHNIC ; à deux défauts, celui du bloc TEXT de plus grand numéro, comme le Zelio (RESERVOIR SEC avant BASSIN A SEC). Marche manuelle (reprise le 3 décembre de la version de 2013 du programme, que la 2.1 n'a plus) : le cycle ne part qu'avec S4 sur AUTO (I7 fermé) ; S4 sur MANU le remet à l'étape 0, où S5, S7, S9 font tourner P1, P2, P3 tant qu'on appuie (actions conditionnelles de l'étape 0 : P2 et P3 seulement si NBB ; la version de 2013 laissait tourner P3 sans eau). Les voyants des boutons lumineux (H1, H3, H5, H7, H9, H11) sont verts, comme au labo |
| `3sa` | le **Ciné 3S**, la salle de spectacle du labo telle qu'elle est (Specta-Simul 3SA, automate TSX 37, 2 décembre ; complétée le 4 décembre : le désenfumage DM, KA3, KMDEF, Q11, H3, H4 ; le gradateur GR1 en 0-10 V par %QW0.10, les rampes E4, E5, FU7 ; le BAES E3 sur Q3 et sa télécommande U2 par FU2 ; la simulation du spectacle), redessinée sur un folio d'après le dossier de la platine (repères d'origine ; le dossier, confidentiel, n'est pas sur le site) : réseau, Q0 (différentiel), Q1 (sectionneur 20 A), KM1 (contacteur de ligne, S4 marche, S3 arrêt, AU, DM) ; chauffage Q2, KM2, R1 à R3 ; éclairage fixe Q4 (fusibles), KM3, E1, E2 ; ventilation Q5, TR2 (transformateur de séparation : un îlot IT), Q6, le CPI (FU5) ; extraction M1 (deux vitesses) : PV Q8, F2, KM4, GV Q7, F1, KM5 et KM51, IP1 (six pôles) ; soufflage Q9, F3, KM6, IP2, M2 ; commande en 24 V ~ (TR1) et voyants H1 à H20 ; l'automate API1 (TSX 37, alimentation U1 24 V continu) : S5, S6 (éclairage), S7 (MANU / 0 / AUTO du chauffage), S8, S9, S10 (0 / PV / GV / AUTO de l'extraction), S11 à S14, l'incendie et l'AU sur %I0.0 à %I0.14 ; PV, GV, KA1, KA2, KM3, KM6, KA4, KM2 sur les sorties ; le transmetteur B1 sur %IW3.0 ; PO1, la salle. Programme en texte structuré : TEMP := MESURE / 10 − 500 ; en AUTO, chauffe sous la consigne − l'hystérésis, s'arrête à la consigne ; post-ventilation 5 s (TOF) ; extraction AUTO : GV au-dessus de la consigne + l'écart, PV sous la consigne − l'écart ; l'éclairage (S5, S6 : la rampe du gradateur, le fixe) ; la simulation du spectacle (MODE = %MW204, demandé au pupitre ; PHASE, MESSAGE = %MW220) ; l'AU ou l'incendie arrêtent tout |
| `harmotris` | le banc Harmotris du labo tel qu'il est (2 décembre), redessiné sur un folio d'après son dossier électrique (folios 003 à 009 ; repères d'origine ; le dossier, protégé, n'est pas sur le site) : Q0, Q1 4 pôles et sa bobine MN (chaîne KA0 : TH1, S12 ou SA0, S11), KM2 et T1 Dyn11 (SÉPARÉ) ou KM1 (DIRECT, S7), la self L11-L13 (KM14, S8), les filtres de rang 3 (KM15, S9) et 5 (KM16, S10), la compensation (KM8, S5 ; L41, KM9, S6), le variateur ATV31 (Q10, L10, KM10, SM1, SA1, C6, P1, M1), les éclairages (S0, KM3 à KM7, VAR1 à VAR3 et HAL1 à HAL3, HL1 à HL3, S1 à S4, la charge externe PC3 : S4 a son contact à ouverture 1-2, comme au folio 009, donc au repos KM7 est alimenté, sur EXTERNE), 13 points de mesure, 16 voyants, la partie opérative PO1 (coffret, M2, M3) ; valeurs des selfs et des condensateurs choisies pour l'atelier |
| `api-variateur` | automate et variateur : %Q0.0 → LI1 (avant), %Q0.1 → LI2 (arrière), AQ0 → AI1 (5 V : 25 Hz ; 10 V avec S4 : 50 Hz), C0 au +24V du variateur, rampes de 2 s |
| `variateur-pot` | variateur seul : interrupteurs S2 (LI1) et S3 (LI2) sur son +24V, potentiomètre R1 sur +10V, AI1, COM |
| `surpresseur` | surpresseur, régulation PID de la pression : Q1, U1 (consigne de vitesse « régulation PID », consigne 30 %, P 1, I 0,7, D 0), M1 (la pompe) ; S1 (interrupteur) entre le +24V et LI1 ; le transmetteur de pression B1 (4-20 mA, 0-10 bar), son + au +24V, son − sur AI3 ; PO1 (pmax 6 bar, ballon 2 s, robinets 30 %). S1 : 3 bar en 5 s environ, la pompe vers 37 Hz ; robinets à 60 % : 41 Hz |
| `niveau` | cuve, régulation PID du niveau : le même câblage que `surpresseur` ; B1 transmetteur de niveau (LT), U1 consigne 50 %, P 4, I 0,5 ; la cuve (remplie en 10 s à 50 Hz, sortie 40 %, départ 20 %, sans flotteurs). S1 : 50 % en 12 s environ, la pompe vers 20 Hz ; sortie à 70 % : 35 Hz |
| `four` | four, régulation PID de la température : L et N par Q1 (disjoncteur 2 pôles, N à gauche), le relais statique KS1 (sortie 1/L1 – 2/T1) et la résistance E1 (2 kW, 230 V) ; le régulateur REG1 (230 V après Q1 ; consigne 150 °C, Xp 10 °C, Ti 40 s, Td 5 s, période 2 s) : sortie + sur A1+, − sur A2−, la sonde PT100 B1 sur T1 et T2 ; le four PO1 (300 °C chauffé tout le temps, 60 s, inertie 8 s, 20 °C). 150 °C en 80 s environ, sans dépasser |
| `eclairage` | éclairage d'un magasin (projet « Coffret et éclairage du magasin ») : L, N, l'interrupteur différentiel Q1 (2 pôles, 30 mA) ; départ éclairage Q2 (10 A) : S1 et S2 en parallèle sur la bobine du télérupteur TL1, son contact 1-2 allume E1 (4 × 36 W) et E2 (6 × 36 W) ; le BAES E3 pris en amont du contact ; départ prises Q3 (16 A) : XD1 (500 W branchés) et XD2, avec la terre PE. Une impulsion sur S1 : allumé ; une autre (S1 ou S2) : éteint ; Q2 ouvert : E3 s'allume |
| `injection` | injection automatique (projet « injection automatique ») : Q1 (2 pôles, 2 A), S1 (marche), H1 (en service) ; l'interrupteur de niveau B2 « Monté sur » l'injection (bidon : 10 %, différentiel 2 %) : 21-22 vers la pompe doseuse M1, 13-14 vers H2 (orange, bidon presque vide) ; le compteur B1 (10 L par impulsion) sur IMP et COM de M1 (0,2 mL par coup) ; PO1 (10 m³/h, bidon 60 %, cible 20 mL/m³). S1 : un coup de pompe tous les 10 L, le dosage tend vers 20 mL/m³ ; « Bidon presque vide » : M1 s'arrête, H2 |
| `telegestion` | coffret de télégestion (projet barrière, lot 2) : L, N, Q1 (2 pôles, 2 A), le télétransmetteur A1 ; S1 (défaut barrière : le contact sec de l'automate de la barrière), S2 (barrière restée ouverte), S3 (porte du coffret) sur DI1 à DI3, leur commun sur COM. S1 fermé : SMS « Défaut barrière » ; ouvert : fin d'alarme ; Q1 ouvert : « coupure secteur » |
| `arrosage` | arrosage autonome (projet « irrigation autonome », automate type Zelio) : la pompe M1 en démarrage direct (Q1, KM1, F1) ; l'automate API1 en 230 V : S1 (départ), S2 (arrêt, NF), B1 (manque d'eau), B2 (pluie), F1 95-96 sur %I0.0 à %I0.4 ; KM1, YV1, YV2, YV3 (secteurs) et H1 (défaut, rouge) sur %Q0.0 à %Q0.4 (H1 après C1, câblé à la même phase que C0) ; GRAFCET : 0 (H1 si B1 + /F1) → S1 · /B1 · /B2 · F1 → 1 (KM1, YV1) → 20 s → 2 (KM1, YV2) → 20 s → 3 (KM1, YV3) → 20 s → 0 ; /S2 + B1 + B2 + /F1 : 0. S1 : les trois secteurs l'un après l'autre, 60 s en tout |
| `silo` | silo à drêche (projet « automatisation du silo à drêche ») : la vis M1 en démarrage direct (Q1, KM1, F1) ; l'automate API1 en 230 V (type LOGO!) : S1 (chargement), S2 (arrêt, NF), B1 et B2 (vanne ouverte, fermée), B3 (rotation de la vis), B4 (remorque), B5 (drêche en bas), F1 95-96 sur %I0.0 à %I0.7 ; KM1, YV1 (vanne), H1 (chargement, vert), H2 (défaut, rouge) sur %Q0.0 à %Q0.3 ; GRAFCET : 0 (C0 à 0 ; H2 si silo vide ou F1) → S1 · B4 · B2 · B5 · F1 → 1 (YV1, H1) → B1 → 2 (YV1, KM1, H1) → ↑B3 → 3 (+1 sur C0) → C0 < 50 : 2, C0 ≥ 50 : 4 (la vanne se ferme) → B2 → 0 ; /S2, /B4 ou /F1 : 4. S1 avec une remorque : 50 tours, 1 000 kg, la vanne se referme |
| `chaudiere` | chaudière vapeur (projets U61-U62) : la pompe alimentaire (Q1, KM1, F1 1,8 A, M1 0,75 kW) ; commande en 230 V par F2 et S1 (marche) ; la chaîne du brûleur E1 : B1 (pressostat de régulation, 11-12, 8 bar, différentiel 1 bar), B2 (pressostat de sécurité, 9 bar, réarmement manuel), B3 et B4 (niveau très bas, 25 % et 18 %, manuels) ; la pompe : F1 95-96, B5 (niveau, 11-12, 70 %, différentiel 15 %), KM1 ; voyants H1 (sous tension), H2 (brûleur, par SERV), H4 et H5 (niveau très bas, par B3 et B4 21-22) ; l'alarme générale KA1 (B2 13-14, B3 et B4 31-32, DEF de E1, en parallèle), H6, le klaxon HA1 par KA1 23-24 et KA2 21-22, l'acquittement S2 avec KA2 en auto-maintien (KA1 33-34) ; les afficheurs P1 (pression, B7 0-16 bar, R1 ≥ 8,7 bar) et P2 (niveau, B8, R1 ≤ 35 %), la préalarme H3 ; P3 (température, sonde PT100 B9) ; PO1 (6 bar au départ, niveau 60 %, vapeur 40 %, soupape 10 bar, chauffe 60 s). S1 : la pression oscille entre 5,7 et 8,1 bar, le niveau entre 55 et 70 % |
| `demarreur` | démarreur progressif : Q1 (25 A), U1, M1 (11 kW) ; S1 (interrupteur) entre le +24V et RUN ; H1 (vert, « Démarré ») par R2A-R2C, en 230 V (repères L et N). S1 : rampe de 5 s à 3,5 In (85 A), puis H1 |
| `securite` | arrêt d'urgence sur module de sécurité : Q1 (disjoncteur moteur), KM1 et KM2 en série, M1 ; KA1 (24 V continu, repères +24 et 0V) : S0 (11-12 sur S11-S12, 21-22 sur S21-S22), boucle S33-S34 (S3 « Réarmement », KM1 21-22, KM2 21-22), 13-14 → KM1, 23-24 → KM2, 41-42 → H1 (orange, « AU »). S3 : armé, M1 tourne ; S0 : tout retombe ; « Souder » KM1 puis S0 : KM2 coupe, KA1 refuse de se réarmer |
| `defaut-tt` | sécurité électrique, schéma TT : Q1, l'interrupteur différentiel Q2 (3 pôles, 300 mA), KM1, F1, M1 (PE relié) ; commande marche-arrêt. Défaut sur M1 : Q2 déclenche (7,7 A) |
| `regime-it` | schéma IT : le démarrage direct, le contrôleur d'isolement CPI1 (entre N et PE), son contact CPI1 11-14 allume H1 (rouge). Premier défaut : H1 ; deuxième, sur une autre phase : Q1 fond |

## Les dépannages (`exemples.js`, `DEPANNAGES`)

| Identifiant | Schéma | L'essai qui fait voir la panne |
|---|---|---|
| `p1-marche-arret` | démarrage direct | S2 (maintenu, puis lâché : KM1 reste), S1, S2 (le moteur ne doit pas être sur deux phases), surcharge F1, réarmement |
| `p2-signalisation` | le même, avec H1 et H2 | repos (voyants éteints), marche (H1), arrêt, surcharge (H2), réarmement |
| `p3-inversion` | inversion du sens de marche | S2 sens 1, S1, S3 sens 2, S1, S2, surcharge |
| `p4-automate` | marche-arrêt par automate (Ladder) | repos, S2, lâché (maintien, H1), S1, S2, surcharge, réarmement |
| `p5-etoile-triangle` | démarrage étoile-triangle (24 V) | S2 étoile, 3,3 s plus tard triangle, S1, S2, surcharge |
| `p6-spbe` | la station du labo (`spbe`) ; ses pannes sont tirées dans une liste choisie (`pannes: pannesSpbe`, celles du CCF) : U4 et U6 fonction inversée, U5 et U2 sensibilité au maximum, U3 hors service, la borne desserrée sur P2 (le fil KM2 4 → M2 V : M2 sur deux phases, Q2 déclenche, la chaîne de sécurité fait retomber KA1), un fusible de F4, la bobine de KM3, Q2 13-14, KA1 13-14, S12, F2, le fil U6 15 → I5, les phases de M1 (P1 débite mal : MANQUE D'EAU), le clapet C4 | réservoirs vides, les cinq relais de niveau au repos ; S1 (KA1, H1) ; DCY en MANU (rien) ; S4 sur AUTO et DCY : 2 s (P1, H11), 20 s (P2), 34 s (P2 et P3), 50 s (tout arrêté, bassin et réservoir vers 80 %) ; ACY (tout s'arrête) ; V3 ouverte 10 s, cycle arrêté (le bassin baisse, pas d'appoint ; le réservoir ne bouge pas : le clapet C4 tient) ; DCY (P1 refait le bassin) ; V1 et V2 : 8 s (rien), 14 s (P2) ; S4 sur MANU (tout s'arrête), S7, S9, S5 (une pompe chacun) ; surcharge F3 (KA1 retombe), réarmement, S1, S2 |
| `p7-3sa` | le Ciné 3S (`3sa`) ; ses pannes : une liste choisie (`pannes: pannes3sa`, celles du CCF ; 27 depuis le 4 décembre) : au pupitre, l'écart à 8 °C (l'extraction reste en PV quand la salle chauffe) ou la consigne à 30 °C ; la borne desserrée KM5 → IP1 (M1 sur deux phases en GV) ; IP1 resté ouvert ; un défaut d'isolement de M1 (le CPI le signale) ; F1 réglé trop bas ; un fusible de Q2 ; le fil du transmetteur B1 (l'automate lit −75 °C) ; les bobines de KM2 et de KA2 ; KM51 21-22 ; Q5 13-14 ; une phase de TR2 ; le contact GV de S10 ; et depuis le 4 décembre : le déclencheur DM (KM1 ne colle plus), les bobines de KMDEF et de KA3, KM1 21-22 et KMDEF 33-34 (pas de désenfumage, ou M1 mal couplé), un pôle de Q11 (M1 sur deux phases au désenfumage), le gradateur GR1, le fil 221 (GR1 reçoit 0 V), FU7, la rampe E4, le BAES E3, la télécommande U2 et son fil + (le BAES ne se met plus au repos) | 39 étapes : repos (H1, le BAES pas encore chargé), S4 (KM1, H6, H20), S5 (la rampe : 4 à 6,5 V au bout de 5 s, puis 10 V, KM3, E1, E2, 3 000 à 3 500 lx), S6 (le fixe s'éteint, la rampe descend), S10 PV et S11 (KM4, M1 en PV), IP1 ouvert puis fermé (H15), S12, S10 GV et S13 (KM51, KM5), surcharge F1 (H16), réarmement et S14, S7 MANU et S8 (KM2, KM6), un défaut d'isolement de M2 (CPI, H13, rien ne coupe) puis réparé, IP2 ouvert puis fermé, surcharge F3 (H17), réarmement et S9, le soufflage 5 s après, S7 AUTO (chauffe jusqu'à la consigne), S10 AUTO (PV), la salle pleine 30 s (GV), DM (KM1 retombe, KA3, KMDEF, KM51, M1 en GV, H3, H4, le BAES allumé), la télécommande (EXTINCTION : au repos ; ALLUMAGE), DM réarmé, S4 (le BAES en veille), la touche Spectacle (H19, le message « Préparation du spectacle », puis « Allumage de la salle »), AU (le mode manuel revient), S4, S3 |

| `p8-harmotris` | le banc du labo (`harmotris`) ; ses pannes : une liste choisie (`pannes: pannesHarmotris`, celles du CCF) : la bobine de KA0, le contact de porte S12, la bobine MN de Q1, le ventilateur M3, un cavalier oublié sur I4, le gradateur VAR1, le verrouillage KM16 21-22 (KM15 ne colle plus), le condensateur C21 (le filtre de rang 3 ne filtre plus : l'analyseur le montre), KM3 13-14 (H5), un pôle de Q2P (T1 sans une phase), l'auto-maintien KM10 13-14, Q10 43-44, la borne desserrée du L2 direct vers KM5, la clé SA0 (elle ne shunte plus la porte). L'essai (26 étapes) : le repos (Q1 fermé par sa MN, les ventilateurs), DIRECT et les halogènes à 50 % (`in:I1` de 1,5 à 2,7 A, `thdi:I1` de 40 à 75 %), la self (`thdu:I3`), les filtres de rang 3 (`in:I1` sous 0,9 A) et 5 (`ieff:I13:1`…), la compensation, la charge externe, SÉPARÉ (`in:I1` sous 0,1 A), le variateur (AV, AR, arrêt), le filtre CEM, une minute à fond (`PO1: { temp: [30, 50] }`), la porte, la clé SA0, l'arrêt d'urgence |
| `p9-mc-labo` | le monte-charge du labo (`mc-labo`, 4 décembre) ; ses pannes : une liste choisie (`pannes: pannesMcLabo`, comme au CCF) : la chaîne du frein (F4, la bobine de KA2, celle de FR1 : le frein reste serré, le moteur force contre lui et le variateur se met en défaut OLF), le fil de S14 vers %I0.6 (la cabine descend jusqu'à la surcourse S2), le contact de porte S16 (voyants rouges, rien ne part), KA1 53-54 (l'automate croit l'installation hors service), l'auto-maintien KA1 13-14, le contact de la porte de la machinerie S4, le fil de %Q0.0 vers LI1 (la cabine ne monte plus), un pôle de Q2 (le variateur sans une phase : PHF), le fil de P1 vers AI1 (consigne 0 Hz : le frein reste serré, rien ne bouge), deux phases inversées au bornier de M1 (la cabine part à l'envers et finit en surcourse), la lampe L9, le fil de S12 vers %I0.4 (les verts ne s'éteignent plus). L'essai (16 étapes) : le repos à l'étage 1 (verts), S7 (KA1), S11 (montée, frein desserré, `M1: "sens1"`), l'arrivée en face de l'étage 2 (`PO1: "etage2"`, blancs), la porte ouverte (rouges ; S8 ne fait rien), S9 (descente), l'arrivée en face de l'étage 1, les trois arrêts d'urgence (S5, AU, S1), la porte de la machinerie, S6, `PO1: "sur"` |

Un dépannage peut donner sa propre liste de pannes (`pannes(schema)`, la station, la salle, le banc et le monte-charge du labo) : `nouvellePanne` tire dedans
au lieu de `MO.pannesPossibles` (ces pannes en font toutes partie, sauf M1 isolement sur la borne 1U du Ciné 3S, qui
précise sa borne : depuis le 4 décembre, une panne gardée est reprise si elle est dans l'une ou l'autre liste ; avant, celle-ci
était retirée à chaque rechargement de la page). Chaque essai passe sur le schéma sans panne ; sur les cinq premiers schémas, toutes les pannes simples se voient sauf le fil PE
(35 à 71 pannes possibles par schéma) ; des pannes réalistes, seules celles que l'essai montre sont tirées (un pôle de
contacteur soudé, par exemple, ne se voit pas : le moteur s'arrête quand même, sur une seule phase). Les tirer toutes au sort et les essayer prend moins de 0,2 s. La panne en cours,
les mesures et les erreurs sont gardées (`schemas:dep:<élève>:<id>`, la panne un peu cachée en base 64), les réussites
à part (`schemas:depannage:<élève>`) : le compteur « n / 15 défis » du tableau de bord ne les compte pas.

## Le dépannage du professeur (`editeur.js`, `prof.js`)

- **Ce qui part chez l'élève** : `{ v: 1, t: titre, c: consigne, s: schéma, p: panne, b: barème }`. Dans le lien
  (`schemas.html#panne=z…`), le JSON est compressé (`CompressionStream("deflate-raw")`) puis écrit en base 64 « url » :
  environ 900 caractères pour le démarrage direct. Dans le fichier (`{ type: "depannage-prof", v: 1, titre, code }`),
  le code commence par `j` : le JSON en base 64, sans compression, lisible par tous les navigateurs. « Fichier → Ouvrir
  un fichier » reconnaît les deux sortes de fichiers.
- À l'ouverture, le schéma est validé (`M.valider`) et la panne doit faire partie de `MO.pannesPossibles` : un lien
  abîmé ou une panne qui n'existe pas donnent un message, et l'atelier s'ouvre normalement.
- L'identifiant du dépannage est `prof-<empreinte FNV-1a du contenu>`, le même pour le lien et le fichier : changer
  le schéma, la panne, la consigne ou le barème donne un nouveau lien et un nouveau dépannage. La préparation rouverte
  garde titre, consigne et barème pour le même schéma, même retouché (et la panne si l'élément existe encore). L'état de l'élève est gardé comme pour les autres
  (`schemas:dep:<élève>:prof-…`, avec le code : l'atelier rouvre le dernier dépannage même sans le lien). Commencé
  sans être connecté puis repris connecté : l'état « local » est repris une seule fois, s'il a moins de 4 h (sur un
  ordinateur partagé, on ne reprend pas le travail d'un autre). La préparation en cours est gardée
  (`schemas:prep:<prof>`, avec l'empreinte du schéma).
- **Le résultat** : `backend.js` (et `config.js`, et Supabase si configuré) n'est chargé qu'au moment d'envoyer, puis
  `SIP.ecrire("enregistrer", …)` : module `schemas-prof-<empreinte>`, titre `Dépannage · <titre>`, type `externe`,
  note sur 20, durée ; `details[0]` : la panne (`attendu`), les désignations, la note (`pts` / `bareme`), et les champs
  `mesures`, `mauvaises`, `abandon`, `designations`, `fautes`, `securite` (les fautes de sécurité) ; `details[1]` : la
  liste des mesures. Pas connecté, session
  expirée, réseau : la carte le dit, avec « Envoyer mon résultat » ; hors ligne, la file d'attente du site s'en charge.
- **Page « Dépannages » de l'espace professeur** (`assets/prof.js`, `vueDepannages`, dans chaque espace, pour la classe choisie) : un menu par dépannage rendu
  (titre, date, nombre d'élèves), la panne cachée, moyenne, médiane des mesures, trouvée du premier coup ; une ligne
  par élève (note, mesures, mauvaises désignations, fautes de sécurité, durée, date ; « +n essais » si l'élève a recommencé ailleurs : le
  premier compte) ; avec une classe choisie, ceux qui n'ont pas encore rendu. Un clic ouvre le détail de l'élève.

## Les défis (`exemples.js`, `DEFIS`)

**Rangés en parcours (six, puis sept le 4 décembre), du plus simple au plus dur (1er décembre, demande d'Olivier : « c'est un peu brouillon quand
on commence les défis, ce n'est pas progressif »).** `PARCOURS` (dans `exemples.js`, juste après `DEFIS`) donne, pour chaque
parcours, `id`, `nom`, `court` (l'en-tête du tableau du professeur), `resume` et la liste ordonnée des identifiants :
1. **Commander un moteur** (16 défis : du voyant au démarrage étoile-triangle et à l'arrêt d'urgence) ; 2. **Protéger et
alimenter** (3) ; 3. **Automate et variateur** (12) ; 4. **Réguler** (4) ; 5. **Chaudière vapeur** (6, 2 décembre) ; 6. **Projets
BTS** (5, 2 décembre : la télégestion, l'éclairage du magasin, l'injection proportionnelle, l'arrosage autonome, le silo à
drêche) ; 7. **Systèmes du labo** (2, 4 décembre : le programme du Twido du monte-charge, l'éclairage du Ciné 3S). Au chargement, `DEFIS` est remis dans cet ordre,
chaque défi reçoit `parcours`, et le titre du schéma de départ prend le nouveau numéro (« Défi 4 · L'auto-maintien »).
Les **identifiants ne changent pas** : la progression des élèves, leurs notes, les liens `#defi=…` et le suivi du
professeur restent justes ; seuls les numéros affichés suivent l'ordre (`numDefi(id)` dans `editeur.js` pour les textes
d'aide qui citent un défi). Un défi qui ne serait dans aucun parcours va à la fin du dernier. Dans chaque parcours, les
niveaux (●○○ → ●●●) ne redescendent jamais (`d12-va-et-vient`, `d28-frein` et `d29-dahlander` passés au niveau 3).

Deux **défis de démarrage** entre la lampe et l'auto-maintien, pour ceux qui n'ont jamais vu un contacteur :
`d34-bobine` (la bobine KM1 commandée par S1) et `d35-contact` (la bobine est câblée ; le contact KM1 13-14 allume H1).
Ces deux défis et la lampe ont un petit schéma dans leur indice (`aideLampe`, `aideContact`), qui réussit lui-même le défi.

Fenêtre « Défis » : un titre par parcours (« 1. Commander un moteur · 2 sur 16 réussis ») et sa phrase, puis ses cartes ;
en haut, un bouton « Commencer : défi 1 · Allume la lampe → » (puis « Continuer : … », le premier défi pas encore réussi
dans l'ordre), dont la carte est entourée (`df-ensuite`) ; quand tout est réussi : « Tous les défis sont réussis. Bravo ! ».
La carte du défi ouvert dit « Défi 2 sur 41 · Commander un moteur · ●○○ ». « Défi suivant » suit le même ordre. La
réussite qui termine un parcours l'annonce, une seule fois (`premiereReussite`, `finParcours`) : « Parcours 1 terminé :
Commander un moteur. Le parcours 2 t'attend : Protéger et alimenter (fenêtre « Défis »). »
Professeur (`prof.js`, page Atelier schémas) : une ligne d'en-tête nomme les parcours (Moteur, Protection, Automate,
Régulation, Chaudière, Projets) au-dessus des numéros, et un trait sépare les parcours. Essai : `/tmp/parcours/e2e_parcours.py` (PC et
téléphone, 26 contrôles) ; les solutions des deux nouveaux défis sont dans `t_moteur2.js` (`/tmp/verif-schemas`).

| N° | Identifiant | Défi | Ce que « Vérifier » rejoue |
|---|---|---|---|
| | **Parcours 1** | **Commander un moteur** | Boutons, contacteurs, protections : du voyant au démarrage étoile-triangle. |
| 1 | `d1-lampe` | Allume la lampe | repos : H1 éteint ; S1 appuyé : allumé ; lâché : éteint |
| 2 | `d34-bobine` | Commande la bobine du contacteur (L, F1, S1, bobine KM1, N posés ; un seul fil, de L à F1) | repos : KM1 retombé ; S1 appuyé : KM1 collé ; S1 lâché : KM1 retombe |
| 3 | `d35-contact` | Le contact du contacteur allume un voyant (la bobine est câblée ; KM1 13-14 et H1 posés, pas câblés) | repos : KM1 retombé, H1 éteint ; S1 : KM1 collé, H1 allumé ; S1 lâché : tout retombe |
| 4 | `d2-maintien` | Câble l'auto-maintien | S2 : KM1 et le moteur ; S2 lâché : KM1 reste ; S1 : arrêt ; S1 lâché : reste arrêté |
| 5 | `d3-thermique` | Le relais thermique coupe la commande | marche ; surcharge : arrêt ; réarmement : pas de redémarrage seul ; S2 : repart |
| 6 | `d4-signal` | Signalisation marche et défaut | repos : tout éteint ; marche : H1 ; surcharge : H2 et pas H1 ; réarmement : H2 éteint |
| 7 | `d16-deux-postes` | Deux postes de commande (S3 et S4 posés, pas câblés) | S2 marche ; S3 arrête ; S4 redémarre ; S1 arrête ; S3 tenu : S2 ne démarre pas ; S1 tenu : S4 ne démarre pas |
| 8 | `d6-puissance` | Câble le circuit de puissance | repos : arrêt ; S2 : sens 1 ; le courant traverse Q1 et F1 ; PE du moteur à la terre ; S1 : arrêt |
| 9 | `d5-verrou` | Ajoute le verrouillage électrique | S2 : sens 1 ; S3 pendant KM1 : KM2 ne colle pas, pas de court-circuit ; S1 ; S3 : sens 2 ; S2 pendant KM2 : KM1 ne colle pas |
| 10 | `d17-a-coups` | Marche continue et marche par à-coups (S3 13-14 et S3 21-22 posés) | S3 tenu : KM1 ; S3 lâché : arrêt (l'auto-maintien coupé par S3 21-22) ; S2 : marche continue ; S1 ; S3 : à-coups de nouveau |
| 11 | `d12-va-et-vient` | Le chariot revient tout seul (les deux contacts de S4 manquent) | repos : chariot à gauche ; S2 : KM1, sens 1 ; arrivé à droite : KM1 retombe, KM2, sens 2 ; retour : arrêt à gauche sur S3 ; jamais en butée, F1 pas déclenché |
| 12 | `d28-frein` | Le frein du treuil (l'exemple `frein`, sans les fils du frein) | au repos : en bas, frein serré ; S2 : KM1, YB1 alimenté, la cabine monte ; S1 en route : frein serré, la cabine reste où elle est ; S3 : KM2, YB1 alimenté ; arrivée en bas : frein serré ; jamais de glissade ni de moteur qui force contre le frein |
| 13 | `d29-dahlander` | La grande vitesse (l'exemple `dahlander` sans les fils de KM3) | S2 : petite vitesse, sens 1 ; S1 ; S3 : KM2 et KM3, grande vitesse, dans le même sens ; S2 pendant la grande vitesse : rien (verrouillage) ; S1 : arrêt, ni F1 ni F2 n'a déclenché |
| 14 | `d18-etoile-triangle` | Le passage en triangle (les deux contacts temporisés de KA1 manquent) | S2 : KM1, KM2, moteur en étoile ; 3 s : KM2 retombe, KM3, triangle ; S1 ; S2 : de nouveau en étoile |
| 15 | `d19-cascade` | Deux tapis en cascade (M2 ne doit tourner que si M1 tourne) | S4 seul : rien ; S2 : M1 ; S4 : M2 ; S3 : M2 s'arrête, M1 continue ; S4 ; S1 : les deux s'arrêtent ; les deux en marche, surcharge de F1 : les deux s'arrêtent |
| 16 | `d27-securite` | L'arrêt d'urgence sur deux canaux (KA1, S0, S3, KM1, KM2 posés ; les deux canaux et la boucle de retour à câbler) | S3 : KA1 armé, KM1 et KM2, M1 tourne ; S0 : tout retombe ; S0 déverrouillé : rien ne repart ; S3 : repart ; KM1 soudé puis S0 : KM2 coupe ; S0 déverrouillé, S3 : KA1 refuse de se réarmer |
| | **Parcours 2** | **Protéger et alimenter** | Le différentiel, le cos φ, le groupe électrogène. |
| 17 | `d24-differentiel` | Le différentiel protège les personnes (schéma TT, Q2 posé, pas câblé) | S2 : M1 tourne, Q2 fermé, carcasse à la terre ; défaut d'isolement sur U : Q2 déclenche, M1 s'arrête ; défaut réparé, Q2 réarmé : M1 tourne |
| 18 | `d25-cos-phi` | Relève le cos φ de l'atelier (la batterie C1 est trop petite : 1 kvar) | S1 et S2 : les deux moteurs tournent ; S3 : la batterie en service, cos φ d'au moins 0,93 à la tête (Q1) ; la réactive restante entre 3 et 5,2 kvar (batterie juste au-dessus du besoin) : seule celle de 5 kvar passe |
| 19 | `d26-groupe` | Démarre la pompe sur le groupe électrogène (20 kVA : 87 A au plus ; M1 de 15 kW, In = 33 A ; U1 posé, sa commande à câbler, ILt à régler) | S1 sur marche, 15 s : le groupe n'a pas calé, la pointe de M1 reste sous 2,62 In, M1 tourne, U1 a fini (la solution : ILt = 2,5 In, ou 2 In) ; S1 sur arrêt : M1 et U1 à l'arrêt |
| | **Parcours 3** | **Automate et variateur** | Variateur de vitesse, Ladder, GRAFCET, capteurs, systèmes automatisés. |
| 20 | `d10-potentiometre` | Le potentiomètre de vitesse | S2 : 25 Hz (R1 à 50 %) ; R1 à fond : 50 Hz ; R1 à 20 % : 10 Hz ; S3 : marche arrière |
| 21 | `d7-ladder` | Programme l'automate en Ladder (câblage fait, programme vide, mnémoniques donnés) | repos ; S2 : KM1 et le moteur ; S2 lâché : maintien et H1 ; S1 : arrêt ; S1 lâché : reste arrêté ; surcharge F1 : arrêt ; réarmement : pas de redémarrage seul |
| 22 | `d8-grafcet` | Complète le GRAFCET du chariot (étapes 0 et 1 données) | repos ; dcy : KM1 ; b : KM2 ; a : arrêt ; attente ; dcy : nouveau cycle |
| 23 | `d9-variateur` | Relie l'automate au variateur (programme fait) | repos : arrêt ; S2 : 25 Hz en avant, sens 1 ; S4 : 50 Hz ; S1 : arrêt après la rampe ; S3 : arrière, sens 2 |
| 24 | `d11-cuve` | Remplis la cuve (câblage fait, programme vide) | S2 : la pompe attend (cuve à moitié) ; sous B1 : elle démarre, H1 ; à B2 : arrêt, pas de débordement ; l'eau redescend un peu : elle ne repart pas (une bobine « KM1 = /B2 » ferait battre la pompe) ; S1 : hors service, même sous B1 ; S2 : elle repart |
| 25 | `d13-tapis` | Compte les caisses (câblage fait, programme Ladder vide) | repos ; S2 : le tapis démarre ; après la 5e caisse : arrêt, H1 ; S2 ne relance pas un lot complet ; S3 : acquittement ; S2 : 5 nouvelles caisses (10 en tout), arrêt ; S3, S2 : repart ; S1 : arrêt |
| 26 | `d14-tri` | Deux choses en même temps (GRAFCET : étapes et transitions de chaque branche données) | il manque la divergence en ET (0 → 10, 20 : `S2 · S4`) et la convergence en ET (11, 23 → 30 : `S4`) ; repos ; S2 : le tapis avance (étapes 10 et 20) ; 3 caisses : 2 dans le bac 1, 1 dans le bac 2 ; 6 caisses : 3 + 3, arrêt, H1 ; S3 ; S2 : un nouveau lot (6 + 6) |
| 27 | `d15-defaut` | Le vérin se bloque (tout est fait, sauf la surveillance) | il manque 50 → 51 (`t/X21/1s · /S5`), 51 → 50 (`↑S3`) et « si /X51 » sur KM1 ; S2 ; la tige se bloque (action `coincer`) ; après la 1re caisse : étape 51, tapis arrêté, H2 allumé puis éteint 0,5 s plus tard ; tige débloquée : S5, le défaut reste ; S3 : acquitté, le tapis repart ; fin du lot : 3 + 3, H1 |
| 28 | `d20-feux` | Les feux du carrefour (câblage fait, GRAFCET vide) | repos : tout éteint ; S2 : H1 + H6 ; 5 s : H2 + H6 ; 2 s : H3 + H4 ; 5 s : H3 + H5 ; 2 s : H1 + H6 ; S1 : tout éteint |
| 29 | `d21-barriere` | La barrière du parking (câblage du labo, GRAFCET vide) | repos : H2 ; badge sans voiture : rien ; voiture sur B1, badge : KM1 ; S3 : arrêt ; voiture partie de B2 : KM2 ; S4 : arrêt, 1 voiture passée sans choc ; deux voitures, un badge : 3 passées, jamais de choc |
| 30 | `d22-monte-charge` | Le monte-charge ralentit (câblage du labo, GRAFCET vide) | S2 : 40 Hz ; arrivée en haut « douce » (jamais trop vite, jamais en butée) ; S3 : descente douce ; porte ouverte : S2 ne fait rien ; porte ouverte en route : arrêt |
| 31 | `d23-station` | Les pompes en renfort (câblage du labo, Ladder vide) | S2 ; sous B2 : P1 ; à B3 : arrêt ; S3 : P3 principale ; sous B1 : P2 en renfort ; arrêt à B3 ; consommation 100 % : H1 ; S1 : tout s'arrête |
| | **Parcours 4** | **Réguler** | La boucle fermée : régler un PID, identifier un système. |
| 32 | `d30-surpresseur` | Régler le PID du surpresseur (l'exemple `surpresseur`, sans I) | S1 : 3 bar (à 0,15 près) en 15 s, jamais plus de 3,3 bar, stable (moins de 0,15 bar d'écart sur 3 s) ; robinets à 60 % : jamais sous 2,5 bar, 3 bar en 10 s, stable. Réussissent par exemple : P 1 et I 0,7 ; P 2 et I 1 ; échouent : sans I (0,38 bar), P 1 et I 1 (3,5 bar), P 5 et I 8 (oscille) |
| 33 | `d31-niveau` | Le niveau de la cuve (l'exemple `niveau`, P 2 sans I) | S1 : 50 % (à 4 % près) en 30 s, jamais plus de 55 %, stable (moins de 2 % sur 3 s) ; sortie à 70 % : jamais sous 42 %, 50 % en 30 s, stable. Réussissent : P 4 et I 0,5, P 4 et I 1, P 8 et I 1 ; échouent : sans I (le niveau reste à 1 − sortie / P), P 0,5 et I 0,5 (dépasse, oscille), P 2 et I 0,5 (dépasse) |
| 34 | `d32-four` | Régler le régulateur du four (l'exemple `four`, Xp 20 °C, ni Ti ni Td) | 150 °C (à 1 °C près) en 2 minutes, jamais plus de 155 °C, stable (moins de 2 °C sur 10 s) ; porte ouverte 5 s puis fermée : 150 °C en une minute, stable. Réussissent par exemple : Xp 10 Ti 40 Td 5, Xp 20 Ti 40 Td 5, Xp 5 Ti 20 ; échouent : sans Ti (141 °C ; 148 °C avec Xp 5), Xp 40 Ti 120 (trop lent) |
| 35 | `d33-identifier` | Identifier puis régler le four (l'exemple `four`, REG1 en manuel à 0 %, Xp 50 °C, ni Ti ni Td) | REG1 en automatique : 150 °C (à 1 °C près) au bout de 5 minutes ; la consigne passe à 170 °C (action `pid` du scénario) : dépassement au plus 15 %, temps de réponse à 5 % au plus 60 s, erreur statique au plus 1 °C (essais `dep`, `tr5`, `erreur`). La consigne guide l'identification en boucle ouverte (manuel à 50 %, K, t28, t40, Broïda τ = 5,5 (t40 − t28), T = 2,8 t28 − 1,8 t40) et le calcul d'un PI (Kr = 0,8 τ / (K T), Xp = 100 / Kr, Ti = τ), fractions écrites en entier. Réussissent : Xp 41 Ti 61 (Broïda avec les relevés de la carte, 14 %), Xp 48 Ti 58, Xp 44 Ti 61 Td 3, Xp 10 Ti 40 Td 5 ; échouent : le départ (manuel), sans Ti (130 °C), Xp 5 Ti 20 (17 %), resté en manuel |
| | **Parcours 5** | **Chaudière vapeur** | Brûleur, pressostats, sécurités de manque d'eau, pompe alimentaire, voyants, afficheurs à seuils, alarme : le coffret d'une chaufferie (l'exemple `chaudiere`, pièce par pièce ; `exempleChaudiere({ sans, nonCable, capteurs, P1, P2, chaudiere, po })`). |
| 36 | `d36-bruleur` | Le brûleur et son pressostat (chaîne pas câblée, B1 réglé à 12 bar ; sans sécurités ni pompe : niveau 90 %, vapeur 25 %) | S1 : flamme en 6 s ; la pression monte entre 7,9 et 8,5 bar (`pic` en intervalle), jamais la soupape (`sure`) ; une minute de plus : jamais sous 6 bar ; S1 : arrêt. Échouent : B1 à 12 bar (la soupape s'ouvre), différentiel 2 bar (5,3 bar), contact à fermeture |
| 37 | `d37-securites-chaudiere` | Les sécurités (B2, B3, B4 posés, pas câblés, réglages par défaut : 8 bar, 30 %, automatiques) | S1 ; B1 bloqué fermé (`coincer` « repos ») : B2 coupe entre 8,6 et 9,4 bar, pas de soupape ; B1 réparé : B2 reste en sécurité ; réarmé : la flamme revient ; B4 bloqué « dans l'eau », purge : B3 coupe seul, jamais à sec ; l'eau revenue, le brûleur ne repart pas seul ; B3 bloqué, purge : B4 coupe seul. Échouent : les réglages du départ, B2 automatique, B3 et B4 automatiques, B2 à 10,5 bar |
| 38 | `d38-pompe-alimentaire` | La pompe alimentaire (commande pas câblée ; B5 en contact à fermeture ; niveau 40 %) | S1 : KM1, M1 ; à 70 % : arrêt (`nmax` 75) ; deux minutes : le niveau redescend entre 50 et 60 % (`nmin` en intervalle) sans dépasser 75 % ; purge : la pompe tourne ; F1 déclenche : arrêt ; réarmé : elle repart. Échouent : contact à fermeture, sans différentiel (la pompe bat autour de 70 %), seuil 85 % |
| 39 | `d39-voyants-chaudiere` | Les voyants du coffret (posés, pas câblés) | repos : H1 seul ; S1 : flamme et H2 ; purge : H4 et H5, H2 éteint ; purge fermée : H4 et H5 restent (B3, B4 verrouillés) ; réarmés : H4 et H5 éteints, H2 |
| 40 | `d40-afficheurs` | Les afficheurs à seuils (P1, P2, B7, B8, H3 posés, pas câblés ; P2 réglé 0-16 bar, sans relais) | repos : P1 6 bar, P2 60 %, H3 éteint ; S1 et purge : H3 (R1 de P2) ; purge fermée : H3 éteint ; B1 bloqué : au-dessus de 8,7 bar, H3 (R1 de P1), puis B2 coupe. Échouent : P2 pas réglé (il affiche 9,6), relais « haut », seuil de P1 à 9,5 bar |
| 41 | `d41-alarme-chaudiere` | L'alarme générale (KA1, KA2, H6, HA1, S2 et les contacts posés, pas câblés) | S1 : pas d'alarme ; perte de flamme : KA1, H6, HA1 ; S2 : HA1 se tait, H6 reste, KA2 maintenu ; E1 réarmé : tout retombe ; purge : l'alarme revient et sonne ; S2 ; B3 et B4 réarmés : tout retombe ; B1 bloqué : B2 déclenche l'alarme |
| | **Parcours 6** | **Projets BTS** | Les systèmes des projets U61-U62 : la télégestion, l'éclairage du magasin, l'injection proportionnelle, l'arrosage autonome, le silo à drêche (automates 230 V ; les exemples `telegestion`, `eclairage`, `injection`, `arrosage`, `silo`). |
| 42 | `d46-telegestion` | Le coffret de télégestion (Q1, A1, S1, S2, S3 posés ; ni l'alimentation de A1 ni ses entrées câblées : `exempleTeletrans({ nonCable: true, sansAlim: true })`) | A1 alimenté ; S1 : DI1 seule fermée (`A1: "DI1"`) ; S1 rouvert : une alarme en tout (`A1: 1`) ; S2 : DI2 ; S3 : DI2 et DI3 ; Q1 ouvert : quatre alarmes. Échouent : les contacts pris sur la phase (entrées détruites), S1 et S2 inversés, COM pas câblé |
| 43 | `d42-eclairage` | L'éclairage du magasin (Q1, Q2, S1, S2, TL1, E1, E2, E3 posés ; le départ éclairage pas câblé : `exempleEclairage({ nonCable: true })`) | repos : tout éteint ; S1 : TL1, E1 et E2 ; S2 : tout s'éteint, le BAES en veille ; Q2 ouvert : E3 en secours ; Q2 refermé, S2 : E3 en veille, E1 et E2. Échouent : le BAES pas câblé, S2 pas câblé, le BAES après le contact de TL1 (il s'allume quand on éteint) |
| 44 | `d43-injection` | L'injection proportionnelle (le compteur pas câblé sur IMP-COM, 1 mL par coup) | S1 et « Mesurer » : M1 alimentée ; deux minutes à 10 m³/h : 19 à 21 mL/m³ (`dose:PO1`) ; 20 m³/h : de même ; bidon à 6 % : M1 s'arrête, H2. Échouent : 1 mL par coup (98 mL/m³), le compteur pas câblé, IMP sur la phase (entrée détruite) |
| 45 | `d45-arrosage` | L'arrosage autonome (tout câblé, l'automate sans programme : `exempleArrosage({ sansProg: true })`) | repos ; S1 : KM1 et YV1 ; 20 s : YV2 seul ; 20 s : YV3 seul ; 20 s : tout arrêté ; il pleut, S1 : rien ; la pluie cesse, S1 : l'arrosage part ; l'eau manque : tout s'arrête, H1 ; l'eau revient, S1, 25 s : secteur 2 ; S2 : arrêt. Échouent : deux secteurs à la fois, la pluie ne compte pas, la pompe tourne à sec, 30 s par secteur, pas de H1 |
| 46 | `d44-silo` | La LOGO! du silo à drêche (tout câblé, l'automate sans programme : `exempleSilo({ sansProg: true })`) | repos ; S1 sans remorque : rien ; remorque, S1 : YV1 et H1, pas encore KM1 ; vanne ouverte : KM1 ; 60 s : 950 à 1 050 kg (`remorque:PO1`), tout arrêté, vanne fermée, rien par terre (`propre`) ; une autre remorque, S1 : la vis repart (compteur remis à 0) ; S2 : arrêt ; S1 puis la remorque part : arrêt aussitôt, rien par terre ; silo vide : H2, S1 ne lance rien. Échouent : la vis lancée vanne fermée, 60 tours, B4 nulle part, la remorque qui part n'arrête pas, le compteur jamais remis à 0, pas de H2 |
| 47 | `d47-mc-labo` | Programme le Twido du monte-charge (le monte-charge du labo tout câblé, le programme effacé : `exempleMonteChargeLabo({ sansProg: true })` ; parcours « Systèmes du labo », mis en dernier le 4 décembre pour ne pas changer le numéro des autres défis) | repos : verts (`PO1: "etage1"`) ; S7 ; S11 : montée (`VAR1: "avant"`, `M1: "sens1"`) ; arrêt en face de l'étage 2 (`PO1: "etage2"`, blancs) ; porte ouverte : rouges, S8 ne fait rien ; S9 : descente ; arrêt en face de l'étage 1 ; S10 : monte ; S8 : redescend ; S11 puis S6 en route : arrêt ; S7 : elle ne repart pas toute seule (R par /KA1) ; S8 ; `PO1: "sur"`. Échouent : le programme vide, pas de R par /KA1 (elle repart à la remise en service) |
| 48 | `d48-cine3s` | Programme l'éclairage du Ciné 3S (le Ciné 3S tout câblé, son programme complet sauf la partie 6, l'éclairage : `exemple3sa({ sansEclairage: true })`, `prog3sa({ sansEclairage: true })` ; parcours « Systèmes du labo », 4 décembre ; tiré du TP « éclairage d'ambiance » du constructeur, réécrit) | S4 : la salle éteinte (`GR1: { uc: [0, 0.4] }`) ; S5 : 3 à 7,5 V au bout de 5 s, E4, H8, pas encore KM3 ; à fond : 9,9 à 10 V, KM3, E1 ; S6 : KM3 retombe, E4 reste ; 5 s après : 2,5 à 7,5 V ; éteinte, H8 aussi ; S5 puis AU : tout s'éteint ; AU déverrouillé et S4 : la salle reste éteinte. Échouent : la partie vide, 10 V d'un coup, le fixe tout de suite, pas de mémoire, S6 qui coupe les rampes d'un coup, DEFAUT qui ne remet pas ECLAIRE à 0, H8 oublié, la rampe en 2 s |

Le défi 22 (`d8-grafcet`, GRAFCET) garde des fins de course actionnés à la main (sans chariot) : ses essais cliquent sur S3 et S4.

Pour chaque défi, on vérifie aussi qu'il n'y a eu **aucun court-circuit** pendant l'essai, et que les appareils du
départ sont toujours là (sinon : « ne supprime pas et ne renomme pas les appareils du départ »).
La réussite est gardée par élève (nom de la session du site, sinon « local ») : clé `schemas:progres:<nom>`.

### Les défis dans le suivi du professeur

Un élève **connecté au site** envoie un résultat (`SIP.ecrire("enregistrer")`, type `externe`, site chargé à la
demande comme pour le dépannage du professeur) :
- à la **première réussite** de chaque défi : module `schemas-defi-<identifiant>` (par ex. `schemas-defi-d7-ladder`),
  titre « Atelier schémas · Défi 21 : … » (le numéro du moment ; l'identifiant, lui, ne change jamais). Note sur 20 : **20**, −2 par essai raté avant la réussite (5 au plus),
  −3 si l'indice a été ouvert, **10 au moins**. `details[0]` porte `essais`, `indice`, `defi` (numéro), `niveau`. Les
  essais ratés et l'indice sont comptés jusqu'à la première réussite (`schemas:defistats:<nom>`), recommencer un défi
  réussi ne renvoie rien ;
- à chaque **panne d'entraînement trouvée** (onglet Dépannages de la fenêtre « Défis ») : module
  `schemas-dep-<identifiant>`, même note et mêmes détails que le dépannage du professeur.

Les défis réussis qui ne sont pas encore partis (réussis hors ligne, avant d'être connecté avec le même nom, ou avant
l'arrivée de ce suivi) partent à l'ouverture suivante de l'atelier (`schemas:envois:<nom>` retient ce qui est parti) ;
ceux d'avant le suivi portent `ancien: true` (« essais pas comptés »). Un élève pas connecté est prévenu sous le
« Bravo » : « Connecte-toi au site (Mon espace) : ton professeur verra tes défis réussis. »

**La note s'affiche aussi à l'élève, à chaque fois (1er décembre, demande d'Olivier : « c'est bien si on affiche à chaque
fois les notes »).** Sous la consigne de chaque défi, une ligne dit la note en jeu : « Si tu réussis maintenant : 20 / 20 »,
avec le barème (−2 par vérification ratée, −3 si tu ouvres l'indice, jamais moins de 10). Après une vérification ratée :
« Pas encore. Si ton prochain essai est le bon, ta note sera 18 / 20. » ; ouvrir l'indice met les deux lignes à jour tout de
suite. À la réussite : « Bravo, défi réussi ! Note : 15 / 20 (1 vérification ratée, indice ouvert). » Un défi déjà réussi
garde sa note de première réussite (celle qui est partie au professeur) : en-tête « réussi ✓ · 15/20 », et « ta note reste
15 / 20 » si on le rate en le refaisant. Dans la fenêtre « Défis », chaque carte garde son numéro et ajoute la note
(« Défi 8 · ●●● · 15/20 ✓ »). Un défi réussi avant le suivi des essais compte 20, comme à l'envoi. Fonctions
`noteReussie`, `texteNoteDefi`, `pourquoiNote` (`editeur.js`). Essai : `/tmp/defis/e2e_notes.py` (12 contrôles).

Côté professeur (`assets/prof.js`, page **Atelier schémas** de chaque espace) : un tableau élèves × défis de la classe
(✓ vert : du premier coup, sans indice ; ✓ orange : après des essais ratés ou avec l'indice ; l'info-bulle donne la
date et le détail), le nombre de défis réussis, les pannes d'entraînement trouvées et leur moyenne, et une ligne
« Réussi par » (le défi qui bloque se voit). La liste des défis vient de `exemples.js`, chargé par la page à la
première ouverture (avec `modele.js` et `automate.js`) : **un nouveau défi apparaît tout seul** dans le tableau. Ces
notes **ne comptent pas dans la moyenne** du suivi (`ATELIER_LIBRE` dans `prof.js`), elles comptent dans l'activité.

## Les symboles et la norme

Les symboles suivent **NF EN 60617** (IEC 60617). Ils ont été revus le 26 novembre, élément par élément, contre la
bibliothèque EN 60617 de QElectroTech (dossier `10_electric/91_en_60617`, rangé par numéro de la norme). L'aide de
la page (« Lire les symboles ») montre chaque symbole avec son numéro.

| Symbole de l'atelier | Référence | Ce qui le caractérise |
|---|---|---|
| contact à fermeture, à ouverture | 07-02-01, 07-02-03 | lame inclinée ; à ouverture : crochet du contact fixe |
| interrupteur différentiel | (interrupteur 07-13-02, tore 07-22) | pôles d'interrupteur, tore (ellipse) autour des conducteurs relié au déclencheur « IΔ », sensibilité en mA ; en 2 et 4 pôles, le dernier est N |
| contrôleur permanent d'isolement | (appareil de mesure) | boîte « CPI · R < » entre L (le réseau) et PE ; son contact d'alarme est un contact lié repère CPI1 |
| bouton poussoir | 07-07-02 (poussoir 02-13-05) | crochet ouvert **vers** le contact (ouvert vers l'extérieur, c'est une tirette, 02-13-03) |
| arrêt d'urgence | 07-07-06 | contact à ouverture, tête « coup de poing » (02-13-08), crantage en V sur la liaison (02-12-08), manœuvre positive d'ouverture (cercle et flèche, 07-01-09) |
| sélecteur | 02-13-04 | commande rotative (trait et deux retours opposés) |
| interrupteur | 07-07-01 | commande manuelle, symbole général |
| fin de course | 07-08-01, 07-08-02 | petit triangle rectangle posé sur la lame, du côté de la came |
| détecteur 2 fils | 07-20-02 (02-13-06) | losange et deux traits parallèles au contact, liaison en pointillé |
| détecteur 3 fils | 07-19-02 | boîte : losange de détection, contact de sortie, bobine (inductif), condensateur (capacitif) ou photodiode (optique) ; BN +, BU −, BK |
| contacts temporisés | 07-05-01 à 07-05-04 | « parachute » : ouvert vers le contact pour le travail (retardé à l'action), à l'opposé pour le repos ; même sens pour un contact à fermeture ou à ouverture |
| contact du relais thermique | 02-13-25 | décrochement du dispositif thermique |
| bobines | 07-15-01, 07-15-07 (repos : case noircie), 07-15-08 (travail : case avec une croix) | |
| pôles de contacteur | 07-13-02 | demi-cercle (fonction contacteur) au bout du contact fixe, côté lame |
| sectionneur porte-fusibles | 07-21-08, 07-13-06 | fusible sur la lame, trait de sectionnement |
| disjoncteurs | 07-13-05 | croix au bout du contact fixe ; déclencheurs thermique (02-13-25) et magnétique (I>) |
| relais thermique, fusible, voyant | 07-15-21, 07-21-01, 08-10-01 | |
| frein à manque de courant | 07-15-01 et mâchoires | bobine (organe de commande) reliée par la liaison mécanique aux deux mâchoires qui serrent le tambour du moteur ; en simulation, les mâchoires s'écartent quand la bobine est alimentée (« desserré ») |
| électrovanne | 07-15-01 et vanne | bobine (organe de commande) barrée en diagonale, reliée à la vanne qu'elle manœuvre (deux triangles pointe contre pointe) |
| moteur, transformateur, potentiomètre | 06-04-01, 06-09-01 (forme 1), 04-01-07 | |
| repères de potentiel | IEC 61082 | la désignation du conducteur (L, N, +24 V, 0 V) au bout du fil, sans cadre ; PE : symbole de la terre |
| module de sécurité | boîte avec ses bornes | A1-A2 (24 V), canaux S11-S12 et S21-S22, boucle S33-S34 ; ses contacts dessinés dedans : 13-14 et 23-24 (fermeture), 41-42 (ouverture) ; en simulation, deux voyants (canal 1, canal 2) et son état |
| moteur deux vitesses (Dahlander) | 06-04-01 | le moteur 6 bornes, repères 1U 1V 1W (petite vitesse) en haut, 2U 2V 2W (grande vitesse) en bas, « 2 vitesses » ; en simulation, « petite vitesse » ou « grande vitesse » |
| automate, variateur | boîte avec ses bornes | les voyants de l'automate et l'afficheur du variateur n'apparaissent qu'en simulation ; variateur : symbole du convertisseur (06-14) |
| cuve (partie opérative) | ISO 10628, ISO 1219 | réservoir à l'air libre, pompe (cercle et triangle plein vers la sortie) et son moteur M, vanne ; interrupteurs de niveau en repère d'instrument (LSL, LSH) |
| pressostat | 07-02-01, 07-02-03 ; boîte « p » | contact à fermeture ou à ouverture, relié en pointillé à la boîte « p », la grandeur qui l'actionne (pratique QElectroTech) ; à côté, le réglage (« ≥ 8 bar », « sécu. » pour un réarmement manuel) |
| interrupteur de niveau | 07-02-01, 07-02-03 ; 02-14-01 | le flotteur (ellipse) relié au contact ; le réglage en % |
| thermostat | 07-09-01, 07-09-02 | le contact et « θ » à côté |
| avertisseur sonore (klaxon) | 08-10-05 | corps et pavillon évasé ; en simulation, les ondes |
| afficheur à seuils | 08-01-01 (appareil indicateur), dans une boîte | écran, unité, voyants des relais R1 et R2 avec leur seuil ; bornes L N, +24V mA (ou T1 T2), 11 14 21 24 |
| brûleur | pas de symbole normalisé : une boîte | ventilateur (prébalayage) et flamme ; bornes L, N, SERV, DEF |
| chaudière (partie opérative) | ISO 10628 | corps cylindrique, foyer et tube de fumée, brûleur, manomètre, soupape, verre de niveau, purge, pompe alimentaire et sa bâche ; les instruments PT, TE, LT qu'elle nomme |
| télérupteur | 07-15-01, avec une marche | la bobine, et dedans la marche d'un relais bistable (pratique QElectroTech) ; en simulation, « basculé » ou « repos » |
| luminaire | 11-15-04 | le tube et ses deux extrémités ; allumé : jaune |
| prise de courant 2P+T | 11-13 | le boîtier, ses deux alvéoles et la broche de terre ; L, N, PE en haut |
| BAES | usage courant | une boîte : la lampe (08-10-01) et la batterie (06-15-01) ; « veille », « secours » (vert) |
| compteur d'eau à émetteur d'impulsions | 07-02-01 (contact à fermeture), commande « m³ » | le contact 13-14 et, à gauche, « m³ » : il bat avec l'eau qui passe |
| pompe doseuse | 06-04-01 (moteur), dans une boîte | la pompe (cercle et triangle), L en haut, N en bas, IMP et COM à droite ; la dose par coup ; en simulation, les coups |
| injection (partie opérative) | ISO 10628 | conduite, compteur FQ, point d'injection, pompe doseuse sur son bidon, tour de ruissellement ; les mesures |
| télétransmetteur d'alarmes | pas de symbole normalisé : une boîte | l'antenne et ses ondes ; L N en haut ; DI1 à DI4 et COM en bas, un témoin par entrée (rouge : fermée) ; en simulation, le nombre d'alarmes envoyées |
| relais de contrôle de niveau (RM4) | pas de symbole normalisé : une boîte | A1, A2 à gauche ; témoins U (vert, sous tension) et R (orange, relais collé) ; la fonction (▲ vidange, ▼ remplissage) et la sensibilité (kΩ) telles qu'elles sont sur la face avant ; l'électrode lue (B1-B2 : NBB…) ; le contact inverseur 15 (commun), 16, 18, la lame dessinée selon le relais |
| alimentation 24 V continu | 02-02-01 et 02-02-03 (alternatif, continu) | un carré coupé en diagonale, ~ en haut (L, N), = en bas (+, −) ; témoin vert quand elle donne son 24 V |
| station de pompage SPBE-C (partie opérative) | ISO 10628 | puits (en bas), bassin de reprise et réservoir à la même hauteur, P1, P2 et P3 (pompe, triangle du refoulement, moteur M), clapet C4, trop-plein (pointillés), V1, V2, V3 et le retour au puits ; électrodes NBB, NBH, NRB, NRI, NRH (bleues dans l'eau) ; le pourcentage de chaque cuve (animé) |
| transformateur triphasé de séparation | 06-09-02 (deux enroulements) | deux cercles enlacés, 1U 1V 1W en haut, 2U 2V 2W en bas ; « 400/400 V », la puissance et « îlot IT » ; en simulation, « 1er défaut (phase) » ou « 2e défaut ! » |
| interrupteur-sectionneur de proximité | 07-13-08 | trois pôles : la lame, le trait du sectionneur, le rond de l'interrupteur ; la poignée à gauche et son cadenas ; « proximité » ; « ouvert » en simulation |
| commutateur à positions | 07-02-01 et la commande par manette tournante (02-13-…) | un contact par symbole, la manette, et la position où il se ferme écrite à côté |
| automate TSX 37 | une boîte comme l'automate | + et − (24 V), 16 entrées %I0.0 à %I0.15 et COM en haut ; C0, C1, C2 et 12 sorties en bas ; l'entrée %IW3.0 et ce qu'elle lit |
| automate Twido | une boîte comme l'automate | +24V, 0V, COM et 12 entrées I0 à I11 en haut ; COM+, −V, Q0 à Q7, COM1, COM2, COM3 en bas ; témoins des entrées et des sorties |
| salle de spectacle 3SA (partie opérative) | pas de symbole normalisé : la salle en coupe | l'extraction sur le toit et ses jets d'air (PV, GV), le soufflage et ses résistances dans la gaine, les luminaires, la scène et le public (une tête pour 10), le thermomètre ; le pupitre opérateur (la température lue par l'automate, les réglages) |
| bobine à manque de tension (MN) | 07-15-01 (bobine) et le déclencheur à minimum de tension (U<) | un rectangle, « U< » dedans, D1 en haut, D2 en bas, « MN » sous le repère (celui du disjoncteur) |
| point de mesure (douilles et cavaliers) | pas de symbole normalisé : les douilles d'un banc | par conducteur, une douille de tension et un cavalier (deux bornes et la barrette) ; le neutre en boucle (pour la pince) ; « cavalier enlevé » écrit quand il manque |
| gradateur (variateur de lumière) | pas de numéro retenu : une boîte et la flèche oblique du réglage | un carré et la flèche oblique du réglage, 1 en haut, 2 en bas ; la position de la molette à droite |
| self, self triphasée | 04-03-01 (inductance) | des demi-cercles sur le fil ; trois côte à côte pour la self triphasée (E1-S1…) ; la valeur en mH |
| condensateur | 04-02-01 | deux traits parallèles ; la valeur en µF |
| résistance chauffante | 04-01-12 (élément chauffant) | un rectangle coupé par trois traits en travers du courant |
| sonde PT100 | 04-01, variabilité propre à l'élément | un rectangle barré d'un trait oblique **à pied** (sans flèche : une flèche voudrait dire « réglable ») et « θ » près du pied |
| ventilateur | 06-04-01 (moteur) | un cercle, M 1~, L et N ; il tourne sous tension |
| transformateur Dyn11 | 06-09-02 (deux enroulements) et les marques du couplage | deux cercles enlacés, le triangle au primaire, l'étoile et 2N au secondaire ; « 400/230 V », « Dyn11 · 2 kVA » |
| banc Harmotris (partie opérative) | pas de symbole normalisé : le coffret | les trois lampes halogènes et leur halo, les deux ventilateurs, le thermomètre (et le seuil du thermostat), l'afficheur du neutre (IN, θN), la porte et son contact |
| module logique (Zelio, 12 entrées) | une boîte comme l'automate | + et −, I1 à IC en haut ; Q1 à Q8 en bas, deux bornes (1 et 2) par sortie ; témoins des entrées et des sorties |
| silo à drêche (partie opérative) | ISO 10628 | silo et drêche, vis d'extraction (l'hélice tourne) et moteur M, goulotte, vanne guillotine et vérin, fins de course, détecteurs, remorque |

| vérin et distributeur (tapis de tri) | ISO 1219-1 | vérin double effet (corps, piston, tige), distributeur 4/2 : deux cases, flèches de passage, pilotage par électroaimant (case barrée) et rappel par ressort, source de pression (cercle et triangle) et échappement |

Le chariot et les tapis restent des dessins de la machine (rail, butées, fins de course à levier et galet ; bande,
rouleaux, magasin, cellule, bacs, volet), pas des symboles.

## Les fichiers

| Fichier | Rôle |
|---|---|
| `../schemas.html` | la page : en-tête du site, barre d'outils, palette, feuille, panneau, fenêtres, styles (clair et sombre) |
| `automate.js` | l'**automate**, sans la page (marche dans Node) : adresses et mnémoniques, lecture sûre d'un programme (`validerProg`), analyse des réceptivités (`parser`), compilation et erreurs (`analyser`), exécution (`creerAutomate` : `demarrer`, `scan`, `prochain`, `etat`) |
| `programme.js` | l'**éditeur de programme** (fenêtre « Programmer ») : grille Ladder, formulaires et dessin du GRAFCET, table des mnémoniques et propositions d'après le câblage ; la **vue en direct** pendant la simulation |
| `solaire.js` | **solaire, batterie et borne de recharge**, sans la page (marche dans Node) : `simuler(inst)` (la journée en 96 pas, les énergies, les deux taux, le matériel), `courbes`, `barres`, `legende`, `unifilaire`, `EXERCICES`, `objectif`, `reussi`, `note` |
| `protections.js` | **courts-circuits et sélectivité**, sans la page (marche dans Node) : `calculer(inst)` (Icc aux bornes du transformateur, au TGBT, au tableau ; pouvoirs de coupure ; sélectivité), `temps(q, I, lent)` (courbe d'un disjoncteur), `courbesSvg`, `unifilaire`, `etapes` (le corrigé), `verifier`, `aide`, `note`, `EXERCICES` |
| `service.js` | la **mise en service guidée**, logique sans la page (marche dans Node) : installations (`CAS`), moteurs et plages de réglage, lignes de la fiche, tirage du défaut, `options()` et `apres()` pour la simulation, `masquer()`, les mesures (`mesureOhm`, `mesureVolt`, `mesurePince`), `juger`, `corriger`, `validerReglage`, `tic()` (ce que la simulation fait voir), note, et les rendus : `carte()`, `fiche()`, `plaque()`, `molette()`, `cibles()` |
| `modele.js` | le **modèle**, sans la page (marche dans Node) : catalogue des symboles (bornes, paramètres, préfixe du repère), rotation, liste des liaisons (`netlist`), repères et numéros automatiques, tracé automatique des fils (`router`), lecture sûre d'un `.json` (`valider`) |
| `symboles.js` | les **dessins** SVG de chaque symbole, au repos ou dans l'état de la simulation (couleur de chaque borne, contact ouvert ou fermé…) ; icônes de la palette |
| `moteur.js` | le **moteur de simulation**, séparé de l'interface (marche dans Node) ; `scenario()` rejoue les essais des défis |
| `harmo.js` | les **harmoniques** (2 décembre, le banc Harmotris ; marche dans Node, chargé avant `moteur.js`) : les complexes, les rangs impairs 1 à 25, la forme du courant de chaque récepteur (`spectreRecepteur` : résistif, gradateur, ballast électronique ou magnétique, LED, moteur monophasé, pont de diodes), l'analyse nodale d'un rang (`resoudreRang`), les grandeurs d'un conducteur (`grandeurs` : V, I, THD, P, Q1, S, D, λ, cos φ1) et une période (`forme`) ; `moteur.js` s'en sert pour `harmoniques()` |
| `exemples.js` | les exemples et les défis, construits sur la grille (puissance à gauche, commande à droite) |
| `dossier.js` | le **dossier, comme un pro** (3 décembre, sans accès à la page, testé en Node) : `composer(schéma, netlist, analyse, ctx)` → la page HTML du dossier (page de garde, sommaire, folios du schéma dans leur cadre avec le cartouche, renvois folio.colonne et flèches entre folios, nomenclature, bornier, entrées et sorties) ; `decouper` (les folios de 10 colonnes au plus, coupés entre deux appareils, et les bandes), `valider` (ce que garde `schema.dossier`), `titreAuto`. Le dessin des folios vient de l'éditeur (`svgZone`) |
| `folio.js` | le **repérage du folio** et la **nomenclature** (sans accès à la page, testé en Node) : `analyser(schéma)` (colonnes, noms des équipotentielles, étiquettes des fils, renvois, nomenclature, bornier X1), `svg(schéma, analyse)` (le dessin par-dessus la feuille), `tableaux(analyse, séparateur)` (texte pour « Copier » et le CSV), `CSS` (pour les images exportées) |
| `dimensionnement.js` | le **calcul de l'installation**, sans la page (marche dans Node) : tableaux (poses, K2, K3, courants admissibles, calibres, transformateurs, pouvoirs de coupure, courbes), `source` (réseau public ou transformateur), `calculer(dim)` (arrivée, départs et départs des tableaux divisionnaires : Ib, In, K, I'z, section, chute de tension ; `protections` : Icc, pouvoir de coupure, `personnes` TT / TN / IT, `selectivite`), `etapes` et `etapesInstallation` (le calcul pas à pas), `noteCalcul` (une ligne par circuit), `verifierChamp` (les réponses de l'élève, avec une aide), `unifilaire` (SVG ; `interieur` et `pagesUnifilaire` pour le dossier), `texteInstallation` et `resumeInstallation`, `tableaux` (HTML), `EXERCICES`, `EXEMPLE`, lecture sûre (`valider`) |
| `courbes.js` | **les courbes des disjoncteurs, selon la marque** (4 décembre, sans la page, testé en Node) : `GAMMES` (modulaires, disjoncteurs-moteurs, boîtiers moulés de Schneider, Legrand, Hager, ABB et la norme), `valider`, `caracteristiques`, `bord`, `temps`, `lecture`, `demarrage`, `texte`, `svg` |
| `implantation.js` | **l'armoire finale** (4 décembre, sans la page, testé en Node) : `elements`, `bornes`, `porteDe`, `essayer`, `implanter(schéma, résultat d'armoire.js, hyp)` → rangées, bornier, goulottes, porte, enveloppe, hauteurs ; dessins `svgPorte`, `svgInterieur`, `svgPlan`, `svgRelief` ; `materiel`, `etiquettes` |
| `armoire.js` | **dimensionner l'armoire selon les normes** (4 décembre, sans la page, testé en Node) : tableaux (In des moteurs, GV2ME/GV3P, LRD et leur aM, LC1D et leurs bobines, aM, gG, EN 60204-1 tableaux 1, 5, 6 et D.1, puissances instantanées Legrand, enveloppes IEC TR 60890), `valider(hyp)`, `graphe` et `chaine` (du réseau aux récepteurs, d'après la netlist), `departs`, `analyser(schéma, netlist, hyp)` → sections, lignes ✓ ✗ ⚠ ℹ, réglages, références, enveloppe, thermique ; `appliquer`, `html`, `lignes` (dossier), `texte` (copie, CSV) |
| `machine.js` | la **machine en grand et son armoire** pendant la simulation : la partie opérative redessinée en relief (barrière, chariot, cuve, tapis, tri, monte-charge, station ; depuis le 2 décembre four, surpresseur, chaudière, injection, silo, station du labo, salle de spectacle, banc Harmotris : `SCENES[type] = { cadre, dessin(pc), maj(g, pc, e) }`, ce qu'on clique porte `data-ma="po"`) et l'**armoire** remplie avec ce que le schéma contient (porte, poignée, rails, bornier ; le tableau électrique dans l'habitat) ; `demarrer(schema, E, api)` rend `true` (une machine), `"armoire"` ou `"tableau"` (seuls) ou `false` (rien à montrer) |
| `machine3d.js` | les machines **en vraie 3D** (barrière, monte-charge, silo, stations de pompage), à la place du dessin de `machine.js` ; chargé seulement quand on simule une de ces machines, avec `../usine/image3d.js` (voir la dernière partie) |
| `chrono.js` | le **chronogramme** : les lignes d'après le schéma (`construire`), l'enregistrement des changements (`echantillon`, 10 min gardées), le tracé SVG, l'image PNG |
| `editeur.js` | l'**éditeur** : dessin de la feuille, souris et doigt, clavier, historique, sauvegarde, panneau, simulation à l'écran, défis, fichiers, aide (dont « Le PID en images ») |

Coordonnées : en carreaux de grille (un carreau = 10 px à zoom 100 %). Un schéma est un objet
`{ format: "schemas-papara", version: 1, titre, pieces: [{ id, type, x, y, rot, ref, p }], fils: [{ id, pts: [[x, y], …] }] }`.
Un automate a en plus son programme dans `prog` :
`{ lang: "ladder" | "grafcet", noms: { "%I0.0": "S1", … }, ladder: [réseaux], grafcet: { etapes, transitions } }`.
Un réseau Ladder : `{ com, l: [{ c: [5 cases], s: sortie }], v: [[limites des liaisons verticales entre la ligne i et i + 1]] }` ;
une case : `null`, `{ t: "f" }` (fil), `{ t: "no" | "nf" | "p" | "n", v: "%I0.0" }` ; une sortie : `{ t: "bob" | "s" | "r", v }`,
`{ t: "ton" | "tof", v: "%TM0", p: secondes }`, `{ t: "ctu", v: "%C0", p: nombre }`, `{ t: "ana", x: volts }`.
Une étape : `{ n, init, com, actions: [{ t: "n" | "s" | "r" | "inc" | "ana", v, x, si }] }` ; une transition : `{ de: [1], vers: [2], r: "dcy · a" }`.

## Le moteur de simulation (`moteur.js`)

- Chaque borne est un nœud. Ce qui conduit (fils, contacts fermés, pôles fermés, fusibles intacts, éléments du
  relais thermique) réunit des nœuds (union-find). Les liaisons viennent du dessin : une borne ou un bout de fil posé
  sur un fil y est relié, deux fils qui se croisent ne le sont pas.
- Les repères de potentiel (L = L1, N, L1, L2, L3, +24 V, 0 V, PE), le réseau triphasé et le secondaire d'un
  transformateur alimenté imposent un potentiel à leur nœud. Tous les repères du même nom sont reliés entre eux.
- Un récepteur fonctionne quand ses deux bornes sont sur la bonne paire de potentiels : 230 V entre une phase et N,
  400 V entre deux phases, 24 V continu entre +24 V et 0 V, la tension du secondaire d'un transformateur.
  Trop faible : rien ne se passe (message) ; plus de 25 % de trop : la bobine ou le voyant grille ; continu sur
  alternatif, ou deux alimentations différentes : message.
- Les contacts dépendent des bobines : on recommence jusqu'à ce que plus rien ne bouge (point fixe), en appliquant
  d'abord les retombées, puis un seul enclenchement à la fois (deux boutons appuyés ensemble avec verrouillage :
  un seul contacteur colle, comme en vrai). Un état déjà vu = **oscillation** : « KM1 vibre : sa bobine se coupe elle-même ».
- Deux potentiels différents réunis sans récepteur entre eux = **court-circuit** (entre phases, phase-neutre,
  phase-terre, au secondaire d'un transformateur…). On cherche les protections sur le chemin (celles dont
  l'ouverture sépare les deux potentiels) et la plus petite (calibre) déclenche : un fusible fond (pôle par pôle dans
  un sectionneur), un disjoncteur s'ouvre ; au secondaire d'un transformateur sans protection, c'est sa protection
  au primaire. Sans aucune protection : toute l'alimentation est coupée (« Remettre le courant »). Les fils du
  court-circuit clignotent à l'écran.
- **Temporisations** : relais temporisé travail (contacts temporisés retardés à l'enclenchement, retour immédiat)
  et repos (enclenchement immédiat, retour retardé), retard réglable ; contacts temporisés 55-56 et 67-68 dessinés
  avec le demi-cercle (« parachute » : le mouvement est retardé vers le centre de l'arc). Anneau de progression à l'écran.
- **Moteurs** : M 3~ tourne quand U, V, W reçoivent trois phases différentes ; sens 1 pour L1-L2-L3 dans l'ordre
  (ou une permutation circulaire), sens 2 sinon. Deux phases seulement : « marche sur deux phases » (il ronfle ou
  peine), il chauffe ; au bout de 4 s le relais thermique (ou le disjoncteur-moteur) qui le protège déclenche ; sans
  protection, il grille au bout de 9 s. Le moteur 6 bornes reconnaît l'étoile (U2, V2, W2 réunies) et le triangle
  (U1-W2, V1-U2, W1-V2) ; en étoile sur une plaque 400/690 V il tourne à couple réduit ; une plaque 230/400 V couplée
  en triangle sur 400 V est en surtension et chauffe. Carcasse non reliée au PE : remarque.
- **Moteur deux vitesses** (`moteur2v`, couplage Dahlander, 1er décembre ; `puissance` : en grande vitesse, `pv` : en
  petite vitesse) : **petite vitesse** (`couplage: "pv"`, vitesse 0,5) quand 1U, 1V, 1W reçoivent trois phases et que
  2U, 2V, 2W n'ont aucun potentiel et ne sont pas reliées entre elles (triangle) ; **grande vitesse** (`"gv"`, vitesse 1)
  quand 2U, 2V, 2W reçoivent trois phases et que 1U, 1V, 1W sont reliées entre elles sans potentiel (double étoile). Le
  sens vient de l'ordre des phases sur 1U 1V 1W (ou 2U 2V 2W) : repères IEC 60034-8, le même ordre donne le même sens.
  Sinon « mal couplé » (`mal2v` : `deux` le réseau des deux côtés, `gv` 1U 1V 1W pas reliées, `pv` 2U 2V 2W pas libres) :
  il ne démarre pas et chauffe, avec une remarque qui dit quoi faire. Courant : In de la vitesse où il tourne
  (`In(pc, d)`) ; en grande vitesse, le courant de 2U se partage entre ses deux demi-enroulements (2U au milieu de
  1U-1V, 2V de 1V-1W, 2W de 1W-1U) et ressort par les coins reliés (par 1U : la moitié de celui de 2V). Ohmmètre et
  voltmètre : six demi-enroulements en triangle (6,6 / P / 2 chacun). Essais : `M1: "pv"` ou `"gv"`.
- Le temps est simulé : `avancer(ms)`. La page avance au rythme de l'écran ; les essais des défis utilisent une
  horloge fictive (instantanés, toujours le même résultat).

### Automate et variateur

- **Démarreur progressif** (`demarreur`, 1er décembre) : ses sorties U, V, W sont des sources `V:<clé>:U…` (comme celles
  du variateur) qui reprennent les phases de ses entrées (`majDemarreur`) ; RUN : 24 V continu par rapport à COM. Sa rampe
  `fs` (0 à 50) suit `taux()` : ACC × max(1, (3 / ILt)²), DEC = 0 : tout de suite. `finDS(d)` : démarrage fini (relais R2).
  Le courant du moteur vient de `courantMoteur(pc, d)` (une seule fonction, pour la pince, l'analyseur, la pointe et le
  groupe) : pendant la rampe, ILt × In (montée en 5 % de la rampe, descente sur les 8 derniers %), puis 0,8 In ; le
  démarreur fait entrer le même courant par 1/L1, 3/L2, 5/L3. Détruit si le réseau arrive sur 2/T1… ou du 230 V sur sa
  commande ; PHF s'il manque une phase.
- **Variateur, relais R2 en logique de frein** (`r2: "frein"`, 4 décembre, l'ATV31 du monte-charge du labo ; réglage
  « Relais R2 » du variateur) : deux bornes de plus, R2A et R2C (`BORNES_VAR_R2`) ; le contact se ferme tant que le
  variateur est alimenté, sans défaut, et fait tourner le moteur (un ordre LI1 / LI2 avec une consigne d'au moins 0,5 Hz,
  ou la rampe de décélération qui n'est pas finie : `freinVar(d)`) ; il commande le relais du frein (KA2). Une consigne à
  0 Hz (le fil de P1 vers AI1 coupé) laisse le frein serré, comme l'ATV31 qui attend sa fréquence de levée de frein : la
  cabine ne bouge pas, et ne glisse pas. Le témoin de R2 s'allume sur le symbole.
  **OLF** : un moteur bloqué derrière un variateur ne brûle plus (le variateur le protège) : le variateur se met en défaut
  OLF (surcharge du moteur, au journal) ; il en sort quand on le coupe (`d.olf`).
- **Pointe de courant** : chaque moteur garde `pointe` (fois In) depuis sa mise en marche (arrêté → en marche) jusqu'à
  l'arrêt suivant ; à la fin du démarrage, une ligne du journal (durée, façon de démarrer, pointe en In et en A). Pendant
  un démarrage, `avancer` va par pas de 0,1 s au plus (sinon une grande avance sauterait la pointe). Essai : `pointe:M1`
  (au plus tant de fois In), et `groupe` (false : il ne doit pas caler).
- **Groupe électrogène** (`reseau.p.source === "groupe"`, `kva`) : `courantGroupe()` additionne le courant de ligne des
  moteurs (un variateur ne prend que la puissance utile) ; au-delà de 3 × kva × 1000 / (√3 × 400) pendant 0,3 s, `caler()`
  coupe toutes les sources (`cale`), message et journal, jusqu'à `reinitialiser()`.
- **Module de sécurité** (`module`, 1er décembre) : `majModule(d, uf)`, dans `electronique` ; un canal (S11-S12, S21-S22)
  ou la boucle (S33-S34) est fermé quand ses deux bornes sont dans le même nœud de `uf` (comme à l'ohmmètre). Alimenté
  (24 V continu entre A1 et A2, `charges`, sorte `module`) : il s'arme sur le **front montant** de la boucle (`rPrec`), les
  deux canaux fermés et pas de `discord` ; il retombe dès qu'un canal s'ouvre ; un seul des deux : `discord`, effacé
  quand les deux sont ouverts. Contacts : 13-14 et 23-24 suivent `sorties`, 41-42 son contraire. Contacteur soudé : action
  `souder` (`d.soude`, `actionne()` reste vrai : pôles et contacts restent « collés »). Essai : `KA1: true` (armé) ou
  `false`.

- **Automate** (`automate`, repère API1) : alimenté quand il reçoit 24 V continu entre +24V et 0V, dans le bon sens
  (230 V ~ sur l'alimentation : il est détruit). Une entrée %I0.k vaut 1 quand elle reçoit 24 V continu par rapport à
  COM (dans un sens ou dans l'autre) ; une entrée qui reçoit le réseau est détruite. Une sortie à relais est un
  contact entre son commun (C0 pour %Q0.0 à %Q0.3, C1 pour %Q0.4 à %Q0.7) et %Q0.k, fermé quand l'automate est en
  RUN et que le programme met %Q0.k à 1 ; elle commute du 230 V ~ comme du 24 V. Après chaque point fixe électrique,
  l'automate lit ses entrées et fait ses cycles (`scan`) jusqu'à ce que plus rien ne change ; si une sortie a changé,
  on refait le point fixe, et ainsi de suite (un état déjà vu : « l'automate et le câblage s'entretiennent »).
  Mise sous tension ou passage en RUN : démarrage à froid (étapes initiales, bits, tempos et compteurs à 0).
- **Ladder** : chaque cycle lit les réseaux dans l'ordre ; la puissance part du rail de gauche, une case vide coupe,
  un contact passe selon sa variable, les liaisons verticales réunissent deux lignes (OU) ; une ligne qui a une
  sortie est reliée à sa sortie après son dernier élément. Bobine : la variable suit la ligne ; S et R : mise à 1, à 0
  (R remet aussi une tempo ou un compteur à zéro) ; TON, TOF : temporisations %TMk (`%TM0` dans un contact = sa
  sortie) ; CTU : compteur %Ck (`%C0` dans un contact : la valeur est atteinte) ; consigne : AQ0 prend la tension
  quand la ligne est alimentée. Fronts : un cycle seulement. Une bobine écrite dans deux réseaux : remarque.
- **GRAFCET** (IEC 60848) : toutes les transitions franchissables sont franchies ensemble, une étape activée et
  désactivée en même temps reste active, évolutions fugaces jusqu'à stabilité (un front ne franchit qu'une transition) ;
  les actions continues ne sortent que dans la situation stable ; S, R et +1 s'exécutent à l'activation ; les
  temporisations `t/X2/3s` (ou `3s/X2`) comptent depuis l'activation de l'étape.
- **Logigramme (FBD, 2 décembre, demande d'Olivier : « si je veux programmer en ladder ou grafcet ou schéma bloc »)** :
  `prog.fbd`, une liste de réseaux `{ com, s, e }`. `e` est un arbre de blocs, lu de gauche à droite : `var` (une variable,
  `n: 1` = entrée inversée, le petit rond), `et`, `ou` (2 à 4 entrées), `xor`, `non`, `fm`, `fd` (fronts), `sr` (S prioritaire),
  `rs` (R prioritaire), `ton`, `tof` (`v` : %TMk, `p` en s), `ctu` (`v` : %Ck, entrées CU et R, `p` : la valeur à atteindre),
  `cmp` (la valeur d'un compteur ou %QW0 comparée à un nombre) ; une entrée vide vaut `null` (erreur « pas branchée »,
  sauf le R d'un compteur). `s` : `bob`, `s`, `r` ou `ana` (consigne 0-10 V), comme les sorties du Ladder. Chaque cycle
  calcule toutes les entrées (les fronts et les tempos des branches gardent leur mémoire, `memB`, clé « réseau.chemin »),
  puis la sortie ; `flux` donne la valeur de chaque bloc à la vue en direct. Un réseau encore vide est ignoré ; une
  sortie écrite dans deux réseaux : alerte. Éditeur (`programme.js`, `svgFbd`, `panneauF`) : les variables à gauche,
  les blocs en colonnes, la sortie à droite ; toucher un bloc, une entrée vide (+) ou la sortie ouvre son panneau
  (variable et puces, « entrée inversée », mettre un bloc ici — la variable devient sa première entrée —, + ou − une
  entrée, retard, compteur, comparaison, « Changer en », « Enlever le bloc » qui rend la place à sa première entrée).
- **Texte structuré (ST, 2 décembre)** : `prog.st`, le texte tel qu'écrit (6 000 signes au plus), lu à la compilation
  (`lexST`, `lireST` : un analyseur à descente récursive). `x := expr;` (sortie %Q, bit %M, consigne %QW0 bornée à 0-10) ;
  `IF … THEN … ELSIF … ELSE … END_IF;` ; `TON(%TM0, condition, T#3S);`, `TOF(…)`, `CTU(%C0, comptage, remise_a_zero, 5);`
  (positionnels, ou IN :=, PT :=) ; expressions : OR < XOR < AND (&) < comparaisons < + − < * / MOD < NOT, `RE( )`, `FE( )`,
  TRUE, FALSE, `T#1S500MS` ; commentaires (* … *) et //. Les mots-clés s'écrivent en majuscules ou en minuscules.
  Erreurs en français avec la ligne : « ; » oublié, « = » au lieu de « := », IF sans END_IF, THEN oublié, nom inconnu,
  écrire dans une entrée, virgule décimale, TON dans une expression. Chaque cycle exécute les instructions dans
  l'ordre ; une variable qu'aucune ligne n'écrit garde sa valeur. `flux` : les lignes exécutées (en vert dans la vue en
  direct). Éditeur : une zone de texte avec ses numéros de ligne (une ligne en erreur : son numéro en rouge), des
  boutons qui insèrent IF … THEN, TON( ), CTU( )…, « Partir d'un exemple » quand le texte est vide.
- Exemples : `api-fbd` et `api-st`, le marche-arrêt de `api-ladder` programmé en logigramme et en texte structuré.
- Le temps : les fins de temporisation sont des événements (`prochain()`), comme les relais temporisés.
- **Variateur** (`variateur`, repère U1) : prêt quand L1, L2, L3 reçoivent trois phases (deux seulement : défaut
  `PHF`) ; le réseau sur U, V ou W, ou sur une borne de commande, le détruit. Ses bornes +24V et COM sont le +24 V et
  le 0 V de la commande (le même potentiel que les repères +24 V et 0 V : les communs sont reliés). LI1 : avant,
  LI2 : arrière (les deux : il ne démarre pas). Consigne : vitesse présélectionnée si LI3 ou LI4 (SP2, SP3, SP4), sinon
  AI1 (0 à 10 V entre LSP et HSP) ou la molette. La fréquence suit les rampes (ACC : temps de 0 à 50 Hz, DEC : de 50 Hz
  à 0) et passe par 0 pour changer de sens ; U, V, W donnent alors trois phases à cette fréquence, deux phases croisées
  en marche arrière. Le moteur branché dessus tourne à `fréquence / 50` de sa vitesse, dans le sens de l'ordre des
  phases. R1A-R1C : fermé quand le variateur est prêt.
- **Régulation PID** (`ref: "pid"`, 1er décembre) : AI3 lit le courant `mA` d'un transmetteur dont le − est dans le nœud de
  AI3 et le + au potentiel +24 (`d.tr`) ; sinon 0 mA et, en PID, défaut `LFF` (seulement si le variateur était déjà
  alimenté au passage d'avant : pas de faux LFF à la mise sous tension). `pid(d, dt)` au début de chaque pas de
  `integrer` : erreur = rPI − mesure (en %) ; sortie (% de HSP) = rPG × erreur + intégrale (rIG × erreur × dt) − rdG ×
  dérivée de la mesure (filtrée sur 0,1 s) ; l'intégrale s'arrête quand la sortie est en butée (0 ou 100 %) ; `cible`
  suit tout de suite. `continu()` : tant qu'une régulation tourne (ou qu'un surpresseur vit), `avancer` va par pas de
  50 ms. Action `pid` : { k: rpi | rpg | rig | rdg, v } change un réglage en marche.
- **Surpresseur** (`surpresseur`) : à la vitesse x de la pompe (1 à 50 Hz), pression à débit nul pmax·x², débit
  x·√(1 − p / (pmax·x²)) (clapet : rien au-dessus) ; robinets : conso·√(p / pmax) ; dp/dt = (pompe − robinets) ×
  pmax / duree (pas de 20 ms). Le transmetteur voit la pression d'il y a 0,5 s (le temps qu'elle arrive au bout de la
  conduite) : c'est ce retard qui fait osciller une régulation trop nerveuse. `pic`, `creux` (depuis l'action
  `mesurer`), `ecart` (sur les 3 dernières secondes). Essais : `PO1: 3` (à 0,15 bar près), `"pic:PO1": 3.3`,
  `"creux:PO1": 2.5`, `"stable:PO1": 0.15`. La cuve suit aussi son niveau (`suivre`, en %) : `PO1: 50`, `"pic:PO1": 55`,
  `"creux:PO1": 42`, `"stable:PO1": 2` ; son transmetteur de niveau donne 4 + 16 × niveau mA (calculé dès le départ).
- **Four et régulateur de température** (`four`, `regulateur`, `ssr`, `chauffage`, `sonde`, 1er décembre) : la chaleur
  apportée suit l'alimentation de la résistance avec la constante « retard » (l'inertie de la résistance : elle lisse
  aussi les impulsions du relais statique), puis la température tend vers depart + (tmax − depart) × chaleur en
  « duree » secondes (porte ouverte : visée et constante divisées par 3). Le régulateur (`majRegulateur`, dans
  `electronique`) trouve sa sonde (ses deux bornes sur T1 et T2) ; `regPID` (à chaque pas d'`integrer`) : sortie (%)
  = 100 / Xp × (erreur + intégrale / Ti − Td × dérivée de la mesure, filtrée sur 2 s), intégrale bloquée en butée ;
  sa sortie logique est une source +24 / 0 V allumée pendant u % de chaque période (`prochain()` donne les fronts, et
  corrige tout de suite une sortie en retard). Le relais statique est une charge (entrée en 24 V continu : en
  alternatif, il ne conduit pas, avec une remarque) et un contact 1-2 ; la résistance, une charge comme un voyant
  (courant P / U, cos φ 1, pour la pince et l'analyseur). Essais : `PO1: 150` (à 1 °C près), `"pic:PO1": 155`,
  `"stable:PO1": 2` (sur 10 s), action `porte` ; `REG1: true` (sortie allumée).
- **Chaudière vapeur** (`chaudiere`, 2 décembre) : `integrerChaudiere`, par pas de 20 ms. La flamme (`flammeDe` :
  brûleur alimenté, prébalayage fini, pas en sécurité) apporte la chaleur `hf` (retard 1,5 s). Avec B = 155 / durée,
  vap = conso × 1,2 × √(p / 8) (borné), sou = 3 soupape ouverte et q la vitesse de la pompe :
  - dT/dt = B (hf − vap − sou) − 0,002 (T − 20) + 0,005 q (80 − T) ;
  - la pression est celle de la vapeur saturée, p = (T / 100)⁴ − 1 (100 °C : 0 bar ; 175 °C : 8,4 bar) ;
  - le niveau varie de 0,05 q − 0,015 (vap + sou) − 0,08 × purge par seconde, de 0 à 115 %.

  Une flamme sous 10 % de niveau donne « asec » (erreur, comptée) ; au-dessus de 97 %, la chaudière est « noyée »
  (alerte). La soupape s'ouvre au réglage et se referme 0,5 bar plus bas. Les transmetteurs nommés donnent leur courant
  (pression : p / étendue ; niveau : le niveau) ; la sonde PT100 voit la température. `prochainSysteme` : Infinity
  (elle avance avec `continu()`).
- **Pressostats, interrupteurs de niveau, thermostats** (`pressostat`, `flotteur`, `thermostat`) : liés à leur partie
  opérative (`po`, sinon la seule qui a la grandeur : `GRANDEURS` de `modele.js`) et actionnés dans `appliquerCapteurs`
  au seuil, avec retour au seuil − différentiel. En réarmement manuel, l'état de défaut (haut ; bas pour le niveau) se
  verrouille (`verrou`, journal) ; `rearmer` ne déverrouille que si la grandeur est revenue. `coincer` (bascule,
  « repos » ou « actionne ») fige le contact : c'est la panne des essais.
- **Brûleur** (`bruleur`) : prébalayage (`prevent` s), puis flamme. L–SERV est fermé quand la flamme brûle, L–DEF quand
  il est en sécurité. L'action `panne` (s'il est alimenté) le met en sécurité ; `rearmer` relance un cycle.
- **Automate en 230 V** (`alim: "230"`, 2 décembre) : `majAutomate` lit L–N (230 V alternatif : alimenté ; 300 V ou plus :
  détruit ; continu : « nature230 ») et chaque entrée par rapport à N (alternatif, de 100 à 300 V : 1 ; 300 V ou plus : entrée
  détruite). Le programme, les sorties et la sortie analogique ne changent pas. Ses bornes : `BORNES_API_230` (sans COM).
- **Module logique 12 entrées** (`modele: "zelio"`, 2 décembre, comme le Zelio SR1A201BD de la station) : alimentation + et −
  (24 V continu) ; 12 entrées lues par rapport au − (`I0`…`I11`, écrites I1…I9, IA, IB, IC ; %I0.0…%I0.11 dans le programme :
  `automate.js` accepte jusqu'à %I0.11, `creerAutomate(prog, 12)`) ; chaque sortie est un contact à elle, entre `Qka` (borne 1)
  et `Qk` (borne 2) ; pas de sortie analogique. L'éditeur de programme montre la borne de chaque adresse.
- **TSX 37** (`modele: "tsx"`, 2 décembre, la salle 3SA) : 16 entrées (%I0.0 à %I0.15, par rapport à COM, au 0 V),
  12 sorties à relais (%Q0.0 à %Q0.3 sur C0, %Q0.4 à %Q0.7 sur C1, %Q0.8 à %Q0.11 sur C2 ; `BORNES_TSX`), une entrée
  4-20 mA (borne `IW30`, %IW3.0 : 0 à 4 mA, 10 000 à 20 mA ; moins de 4 mA donne un nombre négatif, le fil coupé
  −2 500). `automate.js` : `creerAutomate(prog, 16, 12)` ; %MW0 à %MW511 (entiers 16 bits, `entier16`), %IW0.0 à 0.7 et
  %IW3.0 à 3.3 ; `scan(entrees, t, ana)` reçoit les entrées analogiques ; `ecrireMot(n, v)`, `lireMot(n)` ; `etat()`
  donne `MW` (les mots lus par le programme) et `IW`. La table d'animation du programme montre les mots.
- **Twido** (`modele: "twido"`, 4 décembre, le monte-charge du labo : TWDLMDA20DRT) : 12 entrées %I0.0 à %I0.11 (24 V
  continu, par rapport à COM ; `BORNES_TWIDO` : +24V, 0V, COM, I0 à I11 en haut), 8 sorties : %Q0.0 et %Q0.1 sur COM+
  (transistors, avec −V), %Q0.2 à %Q0.4 sur COM1, %Q0.5 et %Q0.6 sur COM2, %Q0.7 sur COM3 (relais). Le moteur lit les 12
  entrées comme pour le Zelio (`twidoDe(d)`) ; programme, chronogramme et éditeur : 12 entrées.
- **Commutateur** (`commutateur`, dans `MULTI`) : un appareil par repère ; `pos` (indice dans `positions(pièce)`) ; chaque
  contact (`num`, `ferme`) est fermé quand la manette est sur sa position. Actions : `position` (valeur : MANU, AUTO…),
  `basculer` (la suivante). `etat().appareils.S7.position`. Essai : `S10: "GV"`.
- **Interrupteur de proximité** (`inter_sect`, sorte `interrupteur`) : ses pôles (et ceux du deuxième symbole au même
  repère) suivent `actionne` ; actions `ouvrir`, `fermer`, `basculer` ; `p.etat` (« ouvert ») au départ ; panne
  `{ piece, sorte: "ouvert" }` : resté ouvert ; pannes `{ piece, i }` : un pôle ne conduit plus.
- **Relais de niveau** (`rm4`, 2 décembre) : une charge A1-A2 (sa tension, 24 V ~ par défaut, comme une bobine) ; son relais
  colle (`actionne`) s'il est alimenté et si `eau` ≠ `inverse` ; 15-18 se ferme, 15-16 s'ouvre (symbole, depuis le
  3 décembre : A1, 18 et 16 en haut, A2 et le commun 15 en bas, pour câbler comme au folio 03 de la station : 18 au +24 V,
  15 vers l'entrée ; un schéma déjà câblé sur l'ancien 15 du haut et l'ancien 18 du bas garde le même contact). Lié à la station (`po`, ou la
  seule station) et à une électrode (`electrode` : bb, bh, rb, ri, rh). `appliquerCapteurs` : l'électrode est dans l'eau à 1 %
  au-dessus de sa hauteur (elle en sort à 1 % dessous) ; la résistance vue est 4 kΩ dans l'eau, 40 kΩ dehors (mouillée) ;
  `eau` si elle est sous la sensibilité (`sensib`, 5 à 100 kΩ). Pannes : `{ piece }` (hors service : ne colle plus),
  `{ piece, i: 0 }` (15-18 ne se ferme plus, le témoin R s'allume quand même), `{ piece, sorte: "fonction" }` (sélecteur sur
  l'autre fonction), `{ piece, sorte: "sensib" }` (100 kΩ : il reste à 1) ; ces deux-là se voient sur sa face avant.
  Essais : `U2: true` (relais collé).
- **Alimentation 24 V continu** (`alim24`) : une charge L-N (230 V ~) ; alimentée, ses bornes + et − sont des sources +24 et
  0V. Sans 230 V (sectionneur ouvert, F5 fondu), plus de 24 V : les entrées tombent. Panne `{ piece }` : elle ne donne plus rien.
- **Station SPBE-C** (`spbe`, 2 décembre) : volumes (L) : puits 60, bassin 25, réservoir 25 ; débits (L/s) : P1 1,25, P2 et P3
  0,5 (`facteurVit` ; une pompe à l'envers : 40 %), V1 et V2 0,35, V3 0,4 ; une pompe ne prend que l'eau qu'il y a (à sec :
  journal et message) ; le trop-plein du réservoir déverse dans le bassin ; le bassin qui déborde : l'eau va par terre (`sol`,
  erreur). Le clapet C4 qui fuit (`fuite`, panne `{ piece, sorte: "clapet" }`, action `clapet`) : P2 et P3 arrêtées, le
  réservoir se vide dans le bassin (0,3 L/s) jusqu'à ce que les deux niveaux soient pareils (même hauteur). Continu (pas de
  50 ms quand quelque chose coule). Actions : `vanne`, `ouvrir`, `fermer` (valeur `v1`, `v2`, `v3`), `remplir` (rien : toute
  l'eau retourne au puits ; un nombre : le puits en % ; `{ puits, bassin, reservoir }`), `clapet`. Essais : `PO1: [true, true,
  false]` (les pompes qui pompent), `PO1: { bassin: [45, 75], reservoir: [75, 90] }` (en %), `PO1: true` (jamais débordé).
- **Salle 3SA** (`salle`, 2 décembre) : la température (°C) avance par pas de 50 ms (continu) : apports (°C/s) : chauffage
  0,25 × la part des résistances sous tension (un quart seulement sans soufflage : la chaleur reste sur elles, alerte),
  public 0,15 × spectateurs / 200, 0,004 par luminaire allumé ; pertes : (0,004 + débit d'extraction) × (T − dehors),
  le débit suivant la vitesse de l'extraction (0,010 en PV, 0,030 en GV). L'extraction, le soufflage, les résistances, les
  luminaires, le transmetteur et l'automate sont nommés dans ses réglages. Le transmetteur donne
  4 + 16 × (T + 50) / 100 mA à %IW3.0 ; à chaque dixième de degré, l'automate relit la mesure. Le pupitre écrit dans
  l'automate %MW201 (consigne, °C), %MW202 (écart × 10), %MW203 (hystérésis × 10) et lit %MW200 (`tLue`). Actions :
  `public`, `exterieur`, `consigne`, `ecart`, `hyst` (valeur). Pannes `{ piece, sorte: "consigne" | "ecart" | "hyst",
  valeur }` : un réglage changé au pupitre (`pannesPossibles` : 30 °C, 8 °C, 6 °C). Essais : `PO1: { temp: [20.8, 22],
  lue: [20.6, 22], chauffe: true, souffle: true }`.
- **Télérupteur** (`telerupteur`, dans `A_BOBINE` et `M.BOBINES`) : une bobine comme celle d'un relais ; dans `pointFixe`,
  chaque fois que sa bobine passe sous tension, `bascule` s'inverse ; ses contacts suivent `bascule` (`actionne`).
  Action `basculer` : la manette. Essai : `TL1: true` (basculé).
- **Injection** (`injection`, avec `compteur` et `pompedos`) : système continu (`continu()`, `prochainSysteme` → Infinity) ;
  `vol` (m³) avance de `debit / 3600` par seconde ; le contact du compteur est fermé quand `(vol × 1000) mod L ≥ 0,7 L`
  (L litres par impulsion), et `imp` compte les impulsions. La pompe doseuse est une charge de `RECEPTEURS_SIMPLES` : son
  entrée est « fermée » quand IMP et COM sont sur le même nœud ; un front montant, alimentée, donne un coup (`coupPompe`,
  au plus `cadence` coups par minute) pris dans `bidon` (20 L) ; un potentiel sur IMP détruit l'entrée (`ko`). Dosage :
  (produit − produit₀) / (eau − eau₀), en mL/m³, depuis « Mesurer » (`mesure` : l'eau passée depuis). Actions `regler`
  (débit en m³/h), `bidon` (%), `mesurer`. Essais : `"dose:PO1": [19, 21]`, `M1: true` (la pompe a donné au moins un coup).
- **Silo** (`silo`) : système continu ; `integrerSilo` fait la course de la vanne (`r`, de 0 à 1 en `course` s), puis la
  vis : si elle tourne (sens 1) vanne à moins de 50 %, elle force (`force`, `m.bloque`, un bourrage compté et écrit) ;
  sinon elle avance de `facteurVit / tour` tours par seconde et sort `kgtour` kg par tour : dans la remorque (2 t au plus,
  le reste par terre) ou par terre. Capteurs : ouverte à r ≥ 0,96, fermée à r ≤ 0,04, rotation pendant la première moitié
  de chaque tour, remorque, drêche en bas (niveau ≥ 10 %, hystérésis 8 %). Actions `remorque` (arrive ou repart avec sa
  charge), `remplir`. Essais : `"remorque:PO1": [950, 1050]` (kg dans la remorque), `PO1: "propre"` (jamais de bourrage,
  rien par terre).
- **Télétransmetteur** (`teletrans`, dans `RECEPTEURS_SIMPLES`) : jugé après le point fixe. Une entrée est fermée quand DIx
  et COM sont sur le même nœud ; un potentiel chaud sur DI1 à DI4 ou COM la détruit (`ko`). Alimenté, chaque changement
  d'une entrée est écrit au journal (alarme, ou fin d'alarme) et `alarmes` compte les alarmes ; la perte de l'alimentation
  compte et s'écrit aussi (« coupure secteur »), son retour s'écrit. 10 VA. Essais : `A1: true` (alimenté), `A1: 2` (deux
  alarmes envoyées), `A1: "DI2 DI3"` (exactement ces entrées fermées ; `"aucune"` : aucune).
- **Capteurs des systèmes continus** : quand un capteur du silo ou le contact du compteur bascule en route (`appliquerCapteurs`
  pendant `integrer`), `avancer` réévalue aussitôt le schéma, sans attendre la fin du pas (`suitGrandeurs`) : l'automate
  voit chaque tour de la vis, même avec un seul `avancer(60000)`. Les actions `remorque`, `remplir` et `bidon` appliquent
  les capteurs tout de suite.
- **Luminaire, prise, BAES** (`RECEPTEURS_SIMPLES`) : jugés après le point fixe, comme les voyants. Le BAES garde `charge`
  (il a été alimenté) et s'allume (`secours`) quand il ne l'est plus ; la prise regarde sa borne PE (`terre`). Courants :
  luminaire puissance × nombre / 0,95 VA, cos φ 0,95 ; prise : l'appareil branché ; BAES : 2 VA. Essais : `E1: true`
  (allumé), `E3: true` (BAES en secours), `XD1: true` (la prise a du courant).
- **Afficheur** (`afficheur`, `majAfficheur` dans `electronique`, `lireAfficheur` à chaque pas). Il trouve la sonde sur
  T1-T2, ou le transmetteur dont le − est sur mA et le + au +24 de l'afficheur. Valeur = min + (max − min)(mA − 4) / 16 ;
  rien sous 3,6 mA : Err. Relais « haut » ou « bas » avec hystérésis ; en Err, les relais en service sont fermés.
- **Essais** (`constat`) :
  - la chaudière : `PO1: 8` (à 0,4 bar près), `PO1: "sure"` (jamais à sec, jamais la soupape), `"pic:PO1"`,
    `"creux:PO1"`, et le niveau `"nmax:PO1"`, `"nmin:PO1"` (en %, depuis `mesurer`). `pic`, `nmax` et `nmin` acceptent
    aussi un intervalle `[mini, maxi]` ;
  - le brûleur : `E1: true` (flamme), `E1: "defaut"` ;
  - l'afficheur : `P1: 6` (à 3 % près), `P1: "err"` ;
  - le klaxon : `HA1: true` (il sonne) ;
  - les contacts : `B1: true` (actionné).
- **Performances d'une régulation** (`suivrePerf`, appelée par `suivre` à chaque pas du four, du surpresseur et de la
  cuve ; 1er décembre) : `regulationDe` trouve la régulation qui tient la grandeur (le régulateur dont la sonde est
  dans le four ; le variateur en PID dont le transmetteur sur AI3 est celui de la partie opérative) : en marche ou non,
  et sa consigne dans l'unité de la grandeur (°C, bar, % de niveau). Un **échelon** commence quand la régulation
  démarre ou que sa consigne change ; une **perturbation** quand la porte du four change, ou les robinets (la vidange)
  — une deuxième avant la fin de la mesure continue la même (porte ouverte puis refermée). Un gain changé en marche
  ne relance pas la mesure. La réponse est gardée (un point par pas, 12 000 au plus) ; elle est **stable** quand elle
  a bougé de moins de 1 % de la variation (au moins 0,3 °C, 0,01 bar, 0,3 %) sur les derniers 40 % du temps écoulé
  (au moins 2 s pour le surpresseur, 8 s sinon). Alors (`calculerPerf`, toutes les 250 ms) : valeur finale = moyenne
  sur ces secondes ; erreur statique = consigne − valeur finale ; dépassement = (plus haut − valeur finale) /
  (valeur finale − départ), en % ; temps de réponse à 5 % = depuis le début, jusqu'à ce que la courbe reste à moins de
  5 % de la variation de sa valeur finale ; pour une perturbation : l'écart le plus grand avec la valeur d'avant, et
  le temps de retour (à 5 % de cet écart). Une fois stable, les mesures se précisent ensuite (la valeur finale suit
  les dernières secondes). Régulation arrêtée : la dernière mesure reste (`arret`). `etat().appareils.PO1.perf` :
  `{ sorte: "echelon" | "perturbation", t0, y0, c, c0, reg, n, arret, fini, sans, yInf, eps, tr, dep, ecart, yExt,
  tExt, unite }`. Essais des défis : `"dep:PO1": 5` (dépassement au plus, %), `"tr5:PO1": 60` (temps de réponse, ou
  de retour, au plus, s), `"erreur:PO1": 1` (erreur statique au plus) ; tant que ce n'est pas stable : « la mesure
  n'est pas encore stable » (dit une seule fois par étape).
- **Mode manuel** (paramètres `mode` : `"auto"` | `"manu"`, et `man` en %, à la fin de ceux du régulateur et du
  variateur ; 1er décembre) : `regPID` et `pid` donnent la sortie imposée (le régulateur, même sans sonde ; sa sortie
  par impulsions aussi) et recalculent l'intégrale pour que, repassé en automatique, la sortie continue sans à-coup
  (régulateur : I = u × Xp / 100 − erreur + Td × dérivée ; variateur : I = u − P × erreur + D × dérivée). Action
  `pid` : `{ k: "mode", v: "auto" | "manu" }` (une ligne au journal) et `{ k: "man", v }`. En manuel, `regulationDe`
  n'est plus « en marche » : pas d'échelon de régulation ; `suivrePerf` mesure à la place la **réponse en boucle
  ouverte** (`sorte: "bo"`, à chaque changement de la sortie imposée u0 → u1) : stable quand elle bouge de moins de
  1 % de sa variation sur les dernières secondes (10 % du temps écoulé, au moins 16 s pour le four : il n'y a pas de
  dépassement en boucle ouverte) ; valeur finale = moyenne de ces secondes (elle se précise) ; K = (valeur finale −
  départ) / (u1 − u0) ; t28, t40, t63 (passages à 28, 40, 63 % de la variation, interpolés) ; Broïda : τ = 5,5 (t40 −
  t28), T = 2,8 t28 − 1,8 t40. Le four (1er ordre de 60 s, résistance de 8 s) donne K ≈ 2,8 °C/%, τ ≈ 60 s, T ≈ 7 s
  (τ / T ≈ 8 : un PI d'après Broïda). La carte de la partie opérative et le chronogramme (points 28 % et 40 %,
  valeur finale, « K = … ») le montrent. Essais des défis en manuel : « REG1 est en manuel (boucle ouverte) : repasse-le
  en automatique ».
- **Tensions 0-10 V** : calculées à part, après le point fixe : la sortie AQ0 d'un automate, le +10V d'un variateur
  et le curseur d'un potentiomètre (diviseur entre ses bornes 1 et 3) sont des sources ; AI1 lit la tension de son
  nœud par rapport au 0 V (plus de 10 V : remarque).

### Partie opérative et capteurs 3 fils

- **Liens** : une partie opérative (`chariot`, `cuve`, repère PO1, ni bornes ni rotation) trouve par leur repère son
  moteur et ses capteurs (fins de course `fdc_no`/`fdc_nf`, `capteur` ou `capteur3`) ; un repère absent ou d'une autre
  sorte : remarque. Les capteurs reliés sont « pilotés » : `action(ref, "appuyer" | "relacher" | "basculer")` les refuse.
- **Chariot** : position de 0 (gauche) à 1 (droite). Vitesse visée : `±facteur / duree` (facteur 1 en direct ; avec
  un variateur, `fréquence / 50`) dans le sens du moteur (`sens` du chariot : à droite ou à gauche pour le sens 1).
  Le chariot suit cette vitesse avec une constante de temps de 0,12 s (moteur-frein), intégrée exactement.
  Fins de course : actionnés à moins de 4 % du bout, relâchés au-delà de 5 % (hystérésis) : un arrêt sur le fin de
  course ne touche pas la butée, une rampe de décélération longue peut l'atteindre (comme en vrai). En butée, le
  moteur alimenté est **bloqué** : il ne tourne plus et chauffe comme un moteur sur deux phases (le relais thermique
  déclenche après 4 s) ; journal et « ce qui se passe » l'expliquent.
- **Cuve** : niveau de 0 à 1. La pompe ne débite qu'en sens 1 (`facteur / duree`, sens 2 : « elle tourne à
  l'envers ») ; la sortie retire `conso / duree` (curseur de 0 à 100 %, action `regler`). Flotteurs : niveau bas
  relâché sous 20 % et actionné à 22 %, niveau haut actionné à 80 % et relâché sous 78 %. Pleine avec la pompe en
  marche : elle déborde (erreur au journal) ; vide : remarque.
- **Le temps** : `prochain()` donne la date où un capteur peut basculer au plus tôt (distance au seuil le plus proche
  divisée par la vitesse la plus grande possible) ; on y recalcule tout, comme pour une temporisation.
- **Capteur 3 fils** (`capteur3`, sorte `capteur`) : une charge entre BN et BU (alimenté si BN est au +24 V et BU au
  0 V ; à l'envers : non alimenté, remarque) et un contact de sortie entre BN et BK (PNP) ou BU et BK (NPN), fermé
  quand il est alimenté et que la détection (`NO`) ou son absence (`NC`) le demande. Une entrée d'automate voit
  24 V entre l'entrée et COM dans un sens ou dans l'autre : un NPN marche avec COM au +24 V.
- **Tapis** : position de la bande `pos` (en longueurs de tapis, sans limite), même vitesse et même moteur-frein que le
  chariot. La caisse k a son avant à `pos − k·écart` (sur le tapis entre 0 et 1, longueur 0,08) ; la cellule regarde le
  point 0,6 : elle est actionnée quand une caisse est dessous. Le prochain événement est le prochain bord de caisse
  devant la cellule, dans un sens ou dans l'autre : aucun front n'est manqué, même en avançant de plusieurs secondes.
- **Tapis de tri** (`tri`) : la même bande, cellule au point 1 (le bout). Le vérin a une position `r` de 0 (rentré) à 1
  (sorti), qui va vers 1 quand la bobine de l'électrovanne (`verin`, une charge comme un voyant : tension prévue,
  grille au-delà de 25 %) est alimentée, vers 0 sinon, à vitesse constante (`course` secondes pour la course).
  Fins de course : rentré sous 0,02 (relâché au-delà de 0,04), sorti au-dessus de 0,98 (relâché sous 0,96). Chaque
  caisse qui quitte la cellule tombe : `r ≤ 0,2` → bac 1, `r ≥ 0,8` → bac 2, entre les deux → à côté (alerte). Le
  prochain événement est aussi le prochain seuil du vérin. Panne : `action("PO1", "coincer", true | false)` fige `r`
  (journal, message, `coince` dans l'état).
- **Barrière** (`barriere`) : la lisse va de 0 (baissée) à 1 (levée) en `duree` secondes, comme le chariot (moteur-frein,
  butées, `sens` : le sens 1 du moteur la lève ou la baisse) ; fins de course `haut` (levée, à 96 %) et `bas` (baissée, à
  4 %). Les voitures roulent sur une voie (x de −1 à 1,66 ; la lisse en 0 ; x est l'avant de la voiture, longue de 0,4)
  à 0,25 par seconde, 0,1 au moins entre deux. `action("PO1", "voiture")` en ajoute une (5 au plus). Une voiture attend
  au pied de la lisse (avant en −0,06) tant que la lisse n'est pas levée à 90 % ; une fois engagée, elle passe. Boucle
  `amont` de −0,6 à −0,1, boucle `aval` de 0,04 à 0,54 : actionnées dès qu'un bout de voiture est au-dessus. Une
  voiture sous la lisse (de −0,02 à 0,02) l'arrête à 60 % (son toit) : **choc** (erreur au journal, `chocs`, la voiture
  en rouge) et, si le moteur pousse vers le bas, il est bloqué comme en butée. Une voiture est **passée** quand elle est
  tout entière au-delà de la lisse (`passees`). Prochains événements : les seuils de la lisse (dont 60 % et 90 %) et les
  bords de zones de chaque voiture qui roule.
- **Monte-charge** (`montecharge`) : la cabine va de 0 (niveau 0) à 1 (niveau 1), comme le chariot ; capteurs `bas` et
  `haut` à 4 % des bouts, de ralentissement `ralbas` et `ralhaut` à 15 % (relâchés à 16 %), contact de `porte` actionné
  porte fermée. `action("PO1", "ouvrir" | "fermer" | "porte")` manœuvre la porte. **Danger** (erreur) : le moteur
  reçoit l'ordre de tourner (contacteur fermé, ou ordre LI1/LI2 au variateur : la rampe de décélération après l'ordre
  d'arrêt n'en est pas un) porte ouverte. **Arrivée trop vite** (alerte, `brusques`) : avec un variateur, la cabine
  atteint le capteur d'un niveau à plus de 15 Hz. **Frein** (`frein` : le repère d'un appareil `frein`, une charge comme
  l'électrovanne) : `freinSerre(s)` tant que sa bobine n'est pas alimentée. Frein serré : vitesse visée nulle ; si le
  moteur tourne, il est bloqué (`bloque`, `parFrein` : « il force contre le frein serré », il chauffe), erreur au
  journal, `contreFrein`, `forcages`. Frein desserré moteur arrêté : la cabine descend à `1,5 / duree` (`glisse`,
  `glissades`, erreur « glisse vers le bas ») ; arrivée en bas en glissant : `chutes`, et pas de « butée » (le moteur
  ne force pas). Essai : `PO1: "frein"` (jamais de glissade, jamais de moteur contre le frein serré) ; `YB1: true`
  (alimenté, desserré) ou `false`.
  **Comme au labo** (4 décembre, réglages `porte1`, `porte2`, `verrou1`, `surbas`, `surhaut`, `machinerie`, `avance` : dès
  qu'il y a `porte1` ou `porte2`, `s.labo`) : deux portes palières (`porteOuverte` : 0, 1 ou 2 ; chacune a son contact,
  actionné porte fermée) qui ne s'ouvrent que cabine arrêtée en face de leur étage (± 3 % de la course ; sinon « Les
  portes … restent verrouillées ») ; `verrou1` est actionné quand la cabine est en face de la porte 1 ; les capteurs de
  position `bas` et `haut` sont à `avance` % avant l'étage (la cabine s'arrête en face si la vitesse et la rampe DEC du
  variateur sont bien réglées) ; les surcourses `surbas` et `surhaut` s'ouvrent à 5 % au-delà des étages (la cabine
  peut aller de −10 % à 110 %, `MC_BUTEE`) ; `machinerie`, le contact de la porte de la machinerie. Actions :
  `"porte"`, `"ouvrir"`, `"fermer"` (la porte de l'étage où est la cabine), `"machinerie"` (ouvre ou ferme sa porte),
  `"volant"` (+1 ou −1 : un cran de 2 % à la main, refusé si le moteur tourne, si le variateur a un ordre, ou si une porte palière est ouverte : on ne bouge jamais la cabine porte ouverte). Remarques :
  une porte ouverte, la machinerie ouverte, la surcourse (alerte : « Ramène-la au volant »), la cabine arrêtée à côté
  d'un étage (alerte : ses portes restent verrouillées). `verifier` : `"etage1"`, `"etage2"`, `"sur"` (jamais en
  surcourse). Carte de PO1 : « Ouvrir la porte », « Volant ▲ », « Volant ▼ », « Porte machinerie ».
- **Station de pompage** (`station`) : comme la cuve, avec trois pompes (`pompe1` débite 2, `pompe2` et `pompe3` 1 ;
  une pompe ne débite qu'en sens 1) ; `duree` : temps pour remplir la bâche vide avec une petite pompe ; `conso` en %
  du débit des trois pompes ensemble (4). Électrodes `tbas`, `bas`, `haut`, `thaut` à 10, 30, 70 et 90 % : dans l'eau
  à 1 % au-dessus, hors de l'eau à 1 % dessous. Débordement, bâche vide, pompe à l'envers : comme la cuve.
- **Coupure avant fermeture** : un bouton (ou tout organe : sélecteur, fin de course…) qu'on manœuvre ouvre d'abord
  les contacts qui doivent s'ouvrir, puis ferme ceux qui doivent se fermer (`transit` : tous ouverts, le temps d'une
  évaluation). Une bobine qui perd son alimentation retombe entre les deux : c'est ce qui fait marcher la marche par
  à-coups (S3 21-22 dans l'auto-maintien), comme en vrai.
- **Courants** (`courants()`, pour la pince) : en phaseurs. Chaque récepteur alimenté fait entrer un courant par ses
  bornes ; on le fait remonter jusqu'à sa source (repère de potentiel, réseau, secondaire d'un transformateur, sortie
  d'un variateur) par le plus court chemin de conducteurs fermés (morceaux de fils coupés à chaque raccord, contacts,
  pôles, fusibles, sorties d'automate), et on l'ajoute à chaque morceau traversé. Moteur : In = P / (√3 · 400 · 0,8 ·
  0,82) ; 0,8 In en marche, In · (0,8 + 5,2 · retard) au démarrage direct (retard : 1 à l'arrêt, 0 à sa vitesse), 6 In
  bloqué, 0,87 · 6 In sur deux phases, le tiers en étoile ; un enroulement en triangle porte In/√3 (la ligne est la
  somme des phaseurs de deux enroulements) ; sur variateur, 0,4 à 0,8 In (le réseau fournit I · vitesse · 0,9). Bobine de
  contacteur 8 VA, de relais ou de temporisation 3 VA (cos φ 0,5), voyant 1,5 W, électrovanne 5 VA, transformateur : ce
  qu'il alimente + 3 VA ; automate 0,15 A en continu, entrée d'automate ou de variateur 5 mA, capteur 3 fils 15 mA.
  `courants()` donne les morceaux de fils (`segments` : fil, extrémités, phaseur, intensité, alternatif ou continu) et le
  courant de chaque borne de chaque appareil (`bornes`).
- **Automate** : `%S6` vaut 1 quand `t mod 1000 < 500` ; si le programme l'utilise, `prochain()` donne la
  demi-seconde suivante.
- **Défis** : `verifier: { PO1: "gauche" | "droite" | "en-route" }` (chariot ; toute autre valeur : jamais en butée),
  `{ PO1: 60 }` (cuve à 60 % ± 4 ; toute autre valeur : jamais débordé), `{ PO1: 5 }` (tapis : 5 caisses passées devant
  la cellule), `{ PO1: [3, 3] }` (tapis de tri : 3 caisses dans chaque bac, aucune à côté), `{ PO1: "arret" }`.
  Barrière : `"levee"`, `"baissee"`, `{ PO1: 2 }` (2 voitures passées, sans choc), toute autre valeur : jamais de choc ni
  de butée. Monte-charge : `"haut"`, `"bas"`, `"en-route"`, `"douce"` (jamais trop vite, jamais en butée, jamais porte
  ouverte), toute autre valeur : jamais porte ouverte ni en butée. Station : `{ PO1: 70 }` (bâche à 70 % ± 4),
  `{ PO1: [true, true, false] }` (P1 et P2 pompent, pas P3), toute autre valeur : jamais débordé. Un capteur actionné
  par une partie opérative se vérifie comme un bouton : `{ B1: true }` (il détecte).

Ce que le moteur ne calcule pas : les courants et les impédances (deux bobines en série ne collent pas, mais sans
calcul de tension partagée), le verrouillage mécanique, les temps de réponse des contacteurs et le temps de cycle de
l'automate, les entrées analogiques de l'automate, la régulation du variateur (couple, glissement : le moteur suit la
fréquence), la charge mécanique (le chariot va à la même vitesse à vide ou chargé).

### Pannes et voltmètre

- `simulation(schema, { panne })` : `{ fil: id }` (la liste des liaisons est refaite sans ce fil ; celle du dessin,
  `sim.netlist`, et les remarques « borne reliée à rien » restent celles du schéma dessiné), `{ piece: id }` ou
  `{ piece: id, i }` (le contact, ou le pôle i, bouge comme d'habitude mais ne conduit plus ; une bobine, un voyant, une
  électrovanne coupés ne s'alimentent jamais, sans message). Pannes réalistes, avec `sorte` : `{ piece, i?, sorte:
  "soude" }` (le contact reste fermé ; dessiné comme d'habitude), `{ piece, sorte: "court" }` (la bobine n'attire plus
  et relie ses deux bornes : un conducteur de plus, le court-circuit fait fondre la protection), `{ piece, sorte:
  "reglage" }` (relais thermique : quand le moteur qu'il protège tourne normalement, il déclenche au bout de 4 s ; le
  journal dit seulement « F1 a déclenché »), `{ piece, sorte: "phases" }` (moteur : son sens est inversé).
  `scenario(…, { panne })` rejoue un essai avec la panne.
- `pannesPossibles(schema)` : chaque fil, chaque contact, fusible, bobine, voyant, électrovanne, chaque pôle d'un
  sectionneur, d'un contacteur, d'un relais thermique ou d'un disjoncteur ; puis les pannes réalistes : chaque contact
  et chaque pôle de contacteur soudé, chaque bobine (et électrovanne) en court-circuit, chaque relais thermique réglé
  trop bas, chaque moteur aux phases inversées ; la salle 3SA : un réglage du pupitre, un défaut d'isolement de chaque
  moteur, un interrupteur de proximité resté ouvert, une phase du transformateur de séparation. `panneVisible(schema, panne, essai)` : l'essai
  (sans ses vérifications de protection et de terre) ne passe plus.
- `sim.mesurer({ piece, borne }, { piece, borne })` → `{ v, ac, texte }`. Un point relié à une source donne son potentiel ;
  un point « en l'air » regarde à travers les récepteurs (bobines, voyants, électrovannes, primaires, capteurs 3 fils,
  enroulements des moteurs, entrées et alimentation des automates, entrées LI des variateurs) : un seul potentiel
  trouvé, c'est le sien ; plusieurs, la moyenne de leurs tensions complexes (récepteurs supposés égaux) ; aucun, 0 V.
- **Puissances** : `sim.courants()` donne aussi `poles` (pièce → le courant de chaque pôle fermé, de `b1` vers `b2`) et
  `tensions` (pièce → borne → phaseur de la tension par rapport au neutre). `SchemasMoteur.puissances(C, schema, pièce)`
  → `{ P (W), Q (var), S (VA), cos, I: [A], U (V), n }` : S = Σ V · I* ; Q > 0 : inductif ; un appareil câblé tête en bas
  est retourné (P ≥ 0) ; un appareil ouvert ou à l'arrêt : zéros ; `null` pour ce qui ne se mesure pas.
  `sim.puissances("Q1")` (par repère ; `"réseau"` pour le réseau). Batterie de condensateurs : `etat().appareils.C1.alim`.
  Dans les essais des défis : `verifier: { "cos:Q1": 0.93 }` (cos φ au moins égal, et pas de courant en avance) et
  `{ "q:Q1": [3, 5.2] }` (puissance réactive restante entre deux valeurs, en kvar).
- **Schéma de liaison à la terre** (`reseau.p.slt` : `TT` par défaut, `TN-S`, `IT` ; `ra`, `rn` en ohms) et **défauts
  d'isolement** : `sim.action("M1", "isolement", "U")` fait toucher (ou ne plus toucher) la phase de la borne U à la
  carcasse ; `""` répare tout. Un défaut « vivant » : sa borne est à une phase du réseau. TT : chaque différentiel fermé
  qui alimente la borne (l'ouvrir lui fait perdre sa phase) déclenche si Id = 230 / (Ra + Rn) ≥ IΔn ; sinon, message
  « DANGER » (Uc = Ra · Id). TN-S : un conducteur de plus entre la borne et le PE du moteur : le court-circuit fait
  couper la protection (journal : « Défaut d'isolement sur M1 (schéma TN-S) : c'est un court-circuit entre L1 et PE »).
  IT : premier défaut : rien ne coupe, `etat().itPhase` (la phase en défaut) : la tension entre une phase et le PE
  devient 0 (la même), 400 V (les autres), 230 V (N) ; un deuxième défaut vivant sur une autre phase ferme les deux
  conducteurs borne-PE : court-circuit entre phases (en IT, le PE ne compte pas dans un court-circuit). Contrôleur
  d'isolement (`cpi`) : en IT, alarme si sa borne L est sur le réseau, sa borne PE à la terre, et un défaut vivant ;
  en TT ou TN-S, alarme permanente (le neutre est à la terre), avec un message. Son contact (contact lié CPI1) suit
  l'alarme. `sim.action("Q2", "tester")` : sous tension, le différentiel déclenche. La pince voit, en TT, la fuite
  (de la phase vers le PE) ; l'ohmmètre, un défaut franc de 0,5 Ω. `etat().slt`, `etat().appareils.M1.defauts`.
  Essais : `faire: [["isolement", "M1", "U"]]`, `verifier: { Q2: true }` (différentiel déclenché), `{ CPI1: true }`.
- **Îlots IT** (`transfo3`, 2 décembre, la salle 3SA) : le transformateur de séparation laisse passer ses trois phases
  (rapport 1, `sep` : la limite de l'îlot) ; ce qui est en aval, jusqu'aux moteurs, est son îlot (on l'obtient en
  enlevant ses conducteurs de la liste des liaisons). Dans un îlot, les règles de l'IT, quel que soit le réseau : premier
  défaut, rien ne coupe (`etat().appareils.TR2.itPhase`), le différentiel du réseau ne voit rien ; deuxième défaut vivant
  sur une autre phase de l'îlot (`itDouble`) : court-circuit, la plus petite protection en amont coupe. Un CPI dont la
  borne L est dans l'îlot (`c.ilot`) ne surveille que lui (pas d'alarme permanente en TT). Un défaut hors îlot garde la
  règle du réseau (TT : le différentiel). Panne `{ piece: moteur, sorte: "isolement", borne? }` : un enroulement touche
  la carcasse dès le départ ; panne `{ piece: TR2, i }` : la phase i ne passe plus.
- **Harmoniques** (`harmo.js`, 2 décembre, le banc Harmotris) : `sim.harmoniques()` refait le réseau de puissance en
  impédances, à la demande (le résultat est gardé tant que rien ne change) : une analyse nodale (Gauss sur les complexes)
  à chaque rang impair, de 1 à 25. Les conducteurs fermés sont réunis, sauf les impédances : les selfs (jLωh, plus un peu
  de résistance), les cavaliers des points de mesure (1 mΩ : on y lit le courant), les condensateurs (1 / jCωh), les
  récepteurs résistifs. Sources : le réseau, 230 V entre phase et neutre (0°, −120°, +120° ; impédance 0,15 + j0,1·h Ω),
  le neutre, la terre du TT (30 Ω) ; le transformateur Dyn11 (les enroulements 1U-1V → 2U-2N…, rapport
  400 / (u2 / √3), impédance 0,6·ucc·Zb + j0,8·ucc·Zb·h). Les récepteurs non linéaires sont des sources de courant, d'après
  la forme de leur courant (`spectreRecepteur`) : l'halogène derrière son gradateur (l'angle d'amorçage), la lampe à ballast
  électronique (des pointes), à ballast magnétique, la LED, le ventilateur (moteur monophasé) ; le variateur (pont de
  diodes, son condensateur : sa réactance vient de celle que le réseau lui présente ; 40 W + 600 W × (f / 50)² quand le
  moteur tourne). On ne garde que ce qui est relié aux sources. Résultat : `{ points: { I1: { ref, nom, poles: [{ i,
  neutre, retour, nom, ouvert, V, I, g }], iN, total, variateur? } }, rangs, noeuds, variateurs }` (V et I : les spectres,
  `g` : V, I, THD U, THD I, P, Q1, S, D, λ, cos φ1 ; sous 0,5 V ou 1 mA, pas de THD). Essais : `verifier: { "thdi:I1":
  [40, 75], "thdu:I3": [0, 2], "in:I1": [0, 0.9], "ieff:I13:1": [1.4, 1.7], "lambda:I1": [0.9, 1] }` (un troisième
  champ : le n° du conducteur dans le point, de 1 à 4 ; sans lui, le plus fort de ses conducteurs de phase ; `lambda` : le
  facteur de puissance de l'ensemble). Action `sim.action("I4", "cavalier", 1)` : enlève ou remet le cavalier du conducteur
  d'indice 1 (le deuxième).
- **Bobine à manque de tension** (`mn`) : liée au disjoncteur de son repère (`d.mn`) ; à chaque pas, si elle n'est pas
  alimentée, le disjoncteur fermé déclenche (journal : « Q1 a déclenché : sa bobine à manque de tension (MN) n'est pas
  alimentée »), et « basculer », « fermer » ou « réarmer » sont refusés. `etat().pieces[id].mnAlim`.
- **Banc Harmotris** (`harmotris`) : la température du coffret avance par pas de 50 ms :
  dT/dt = (q − (5 + 40 × ventilateurs en marche) × (T − salle)) / 1500, q la chaleur des halogènes (W × la part de
  lumière que donne le gradateur). Les trois à fond (1,5 kW) : environ 43 °C avec les deux ventilateurs, 58 °C avec un
  seul ; sans eux, le seuil de TH1 (60 °C) est atteint en moins d'une minute. Le neutre : sa température suit
  salle + 0,8 × IN² (constante de temps 30 s), IN lu par l'analyseur au point de mesure du neutre ; alerte à 55 °C dans le
  coffret. Actions : `porte` (le contact de porte est actionné porte ouverte). Essais : `PO1: { temp: [30, 50] }`.
- **Consignation** : `sim.couper(true)` coupe les sources « réseau » et « repère » (tout ce qui en dépend s'éteint :
  transformateurs, variateurs, automates) et garde les potentiels d'avant ; `sim.mesurerAvant(a, b)` donne ce que le
  voltmètre lisait juste avant la coupure (la VAT : 0 V maintenant, une tension avant) ; `sim.couper(false)` remet le
  courant et relâche les contacteurs enfoncés. `sim.pousser("KM1", v)` : un contacteur ou un relais enfoncé à la main
  (ses contacts et ses pôles bougent, sa bobine n'est pas alimentée). `etat().coupe`, `etat().appareils.KM1.main`.
- **Ohmmètre** : `sim.resistance(a, b)` → `{ r, texte, sousTension, v, texteV }`. Les conducteurs fermés (fils, contacts,
  pôles, fusibles bons, pôles des relais thermiques) réunissent les nœuds, comme les repères de même nom (deux « N »,
  le N du réseau : le même conducteur) ; les récepteurs sont des résistances : bobine de contacteur 0,1·U²/8 VA en
  alternatif (661 Ω en 230 V, 7,2 Ω en 24 V), U²/8 en continu (72 Ω en 24 V) ; de relais ou de temporisation 3 VA ;
  voyant (filament froid) U²/1,5 W/8 (4,4 kΩ en 230 V) ; électrovanne 0,2·U²/5 VA (U²/5 en continu) ; transformateur
  0,04·U²/100 VA au primaire (64 Ω en 400 V) et au secondaire (0,2 Ω en 24 V) ; enroulement de moteur 6,6 Ω / P (kW)
  (3,0 Ω pour 2,2 kW ; entre deux bornes d'un moteur 3 bornes, l'étoile : 6,0 Ω). Capteurs 3 fils, automates,
  variateurs : rien (OL). Résistance équivalente : méthode des nœuds (1 A injecté, Gauss), OL si rien ne relie les deux
  bornes. `sousTension` : une pointe touche un point relié à une source (directement ou à travers des récepteurs).

### Piloter la simulation depuis ailleurs

Le moteur ne dépend pas de la page. Une autre partie opérative (convoyeur, ascenseur…) peut se brancher de deux
façons : comme le chariot et la cuve, dans `moteur.js` (section « parties opératives ») ; ou de l'extérieur, en :
- agir sur les appareils : `sim.action(ref, quoi)` avec `appuyer`, `relacher`, `basculer`, `maintenir`, `surcharge`,
  `rearmer`, `ouvrir`, `fermer`, `regler` (potentiomètre, molette : de 0 à 1), `run`, `stop` (automate) ;
- lire l'état : `sim.etat().appareils` (bobines alimentées, moteurs : sens, vitesse `w` de −1 à 1, couplage,
  variateur ; automate : entrées, sorties, étapes actives ; variateur : fréquence `fs`) ;
- avancer le temps : `sim.avancer(ms)`.
Dans la page, `window.SchemasAtelier` donne accès au schéma et à la simulation en cours. Quand rien ne bouge, la
page ne relit l'état de la simulation que 4 fois par seconde : une action faite de l'extérieur s'y voit en moins
d'un quart de seconde.

## Ajouter…

- **un symbole** : `def("type", { nom, court, cat, pref, p, boite, bornes })` dans `modele.js` (bornes en carreaux,
  direction de sortie `n`, `s`, `e`, `o`) ; son dessin dans `symboles.js` (`dessiner`, bornes à ±30 px pour un
  symbole vertical) ; son rôle électrique dans `moteur.js` (`PRINCIPAL` pour un appareil, `cond` s'il conduit,
  `charges` s'il consomme) ; une entrée dans `PALETTE` (`editeur.js`) et une phrase dans `DESCR`.
- **un exemple** : une entrée dans `EXEMPLES` avec `construire()` (fonctions `b.p(type, x, y, repère, paramètres)`
  et `b.f([x, y], …)` pour les fils).
- **un défi** : une entrée dans `DEFIS` : `depart()`, `exige` (appareils à garder), `aide()` (petit schéma de l'indice, facultatif), `etapes` :
  `{ texte, faire: [["appuyer", "S2"], ["regler", "R1", 0.8]], attendre: ms, verifier: { KM1: true, H1: false, M1: "sens1" | "sens2" | "arret" | "marche" | "etoile" | "triangle", U1: 25 | "arret" | "avant" | "arriere", API1: "X2", court: false }, protege: [["F1", "M1"]], terre: ["M1"], si: "conseil si l'étape échoue" }`.
  Un automate du départ reçoit son programme : `pc.prog = SA.validerProg({ … })` (voir `automate24` dans `exemples.js`).
  Vérifier que le départ échoue et que la solution réussit (voir les essais).

## Ce qui reste dans le navigateur (localStorage)

| Clé | Contenu |
|---|---|
| `schemas:libre:<nom>` | « Mon schéma », gardé à chaque modification (avant le 23 décembre 2026 : `schemas:libre`, commun à tout le navigateur ; `lireMien` le relit la première fois) |
| `schemas:libre-exemple:<nom>` | l'exemple d'où vient cette feuille, pour garder son explication sous les yeux |
| `schemas:defi:<nom>:<défi>` | le schéma de l'élève pour chaque défi |
| `schemas:progres:<nom>` | les défis réussis (lu aussi par le tableau de bord du site), avec les essais ratés et l'indice |
| `schemas:defistats:<nom>` | pour chaque défi pas encore réussi : essais ratés, indice ouvert, début |
| `schemas:envois:<nom>` | les défis réussis déjà partis dans le suivi du professeur |
| `schemas:nbdefis` | nombre de défis (pour « n / 48 » sur le tableau de bord ; avant la première ouverture de l'atelier, le tableau de bord compte 48, depuis le 4 décembre) |
| `schemas:parcours` | les parcours de défis et leurs identifiants (`[[id, [défis…]], …]`) : le tableau de bord compte les défis « Projets BTS » réussis (tuile « Schémas des projets », sous U61 · U62) |
| `schemas:nbdep` | nombre de dépannages (tuile « Trouver la panne », sous U51) |
| `schemas:copies:<nom>` | « Mes schémas » : ceux que l'élève enregistre (jamais effacés à sa place) et douze copies automatiques au plus |
| `schemas:dernier:<nom>` | ce qui était ouvert (schéma libre ou défi), pour y revenir |
| `schemas:folio` | le repérage du folio est affiché (`true`) ou non |
| `schemas:dimex:<nom>:<exercice>` | un exercice de câbles : réponses, premières réponses, calculs vus, fin, note, envoi |
| `schemas:dims:<nom>` | les exercices de câbles terminés et leur note (cartes de la fenêtre « Défis ») |

`<nom>` : le nom de la session du site (`sip_session`), sinon `local`.

## Essais

Gardés hors du dépôt (`/tmp/schemas-tests/` pendant le développement) :
- `t_normes.js` (Node, dans `/tmp/normes`, 55 contrôles, 4 décembre) : « Dimensionner l'armoire » ; les tableaux (In des
  moteurs, plages LRD et GV, contacteurs AC-3 et AC-1, sections du tableau 6 avec le coefficient de température, chute de
  tension et PE recalculées à la main, l'exemple du guide Legrand 418 VA → 250 VA) ; le marche-arrêt (chaîne, F1 ✗, Q1 ⚠,
  LC1D09P7, sectionneur sans pré-coupure ✗, commande, enveloppe 500 × 400 de l'implantation et ΔT recalculé, réglages appliqués puis
  conformes, plaque du moteur) ; étoile-triangle (In/√3, étoile In/3, 7G1,5, T1) ; deux vitesses ; le four (relais
  statique) ; la station (protection commune) ; va-et-vient (dispense « et/ou ») ; Harmotris (bobines par un pôle de Q11,
  secondaire 160 VA) ; 3SA (« extraction » n'est pas « action ») ; ventilateur et climatiseur recalculés ; enveloppe trop
  petite ; éclairage (NF C 15-100) ; les 42 exemples sans erreur ni NaN ; le dossier (pages, sommaire, références
  proposées, N, sans armoire). `e2e_normes.py` (dans `/tmp/normes`, PC et téléphone, 23 contrôles) : le menu, la fenêtre,
  les hypothèses, le bilan, F1 et Q1, une hypothèse changée et gardée, la plaque, « Mettre ces réglages » puis Ctrl+Z, l'Icc
  du calcul, Imprimer, le dossier (case, pages, références), le rechargement, le .json, la station SPBE-C, le téléphone.
- `t_courbes.js` (Node, dans `/tmp/cb`, 43 contrôles, 4 décembre) : les seuils de chaque gamme (relus sur les fiches) ; les
  points de la norme sur les bords (1 h à 1,13 et 1,45 In, 1 s et 60 / 120 s à 2,55 In ; 2 à 10 s et 4 à 10 s à 7,2 Ir ; 120 à
  400 s à 1,5 Ir) ; pour toutes les gammes, des temps qui ne remontent pas et le rapide sous le lent ; l'instantané et la
  temporisation ; `valider` ; la lecture (250 A) ; le démarrage (2 s ✓, 8 s ✗, réglage trop bas, magnétique d'un B6) ; les
  textes ; le dessin (XML, légende, repères, MA, chaque gamme) ; la sélectivité avec des marques (NSX 160 à 0,8 In et iC60N
  C32 : partielle à 1 000 A ; étiquettes ; la méthode ; calibre ramené ; les exercices inchangés). `e2e_courbes.py` (dans
  `/tmp/cb`, PC et téléphone, 28 contrôles) : le menu, l'exemple, les seuils, la lecture, changer gamme, courbe, calibre,
  boîtier moulé, la mémoire, enlever, ajouter, le démarrage (8 s ✗, 2 s ✓), l'axe, l'Icc, les sources, SVG, Imprimer,
  `#courbes` au chargement, l'exemple, la sélectivité avec des marques, « Voir sa courbe » (3SA), le téléphone.
- `t_implantation.js` (Node, dans `/tmp/impl`, 66 contrôles, 4 décembre) : « L'armoire finale » ; les éléments du
  marche-arrêt (F1 sous KM1, Q1 de tête, S1 et S2 sur la porte, M1 dehors) ; 500 × 400 × 200 (à la suite ; par fonction trop
  haut) ; Q1 au bout de sa rangée et la poignée devant lui ; largeur utile, goulottes, occupation, profondeur recalculées ;
  hauteurs (proposées, puis le bas à 1,8 m ✗) ; enveloppes imposées (trop petite, 800 × 600) ; la porte de six exemples sans
  chevauchement ; arrêts d'urgence et familles de la 3SA ; rangement à la main (inconnu, doublon, oubli) et rangée trop pleine ;
  `valider` ; le bornier ; étoile-triangle, 3SA (relais sur socle), variateur (profondeur, ventilateur), éclairage ; les
  dessins en XML bien formé, le relief qui tourne, le ventilateur sur le côté ; la liste du matériel (quantités recalculées) ;
  les étiquettes ; la section « enveloppe » d'`armoire.js` ; le dossier ; les 42 exemples ; des rangements au hasard.
  `e2e_implantation.py` (dans `/tmp/impl`, PC et téléphone, 35 contrôles) : le menu, les onglets et le titre, l'enveloppe,
  les vues, la poignée devant Q1, le relief (curseur, glisser, porte fermée), toucher puis ↓, glisser d'un rail à l'autre, le
  clavier, une hypothèse des normes qui garde le rangement, la disposition automatique, l'enveloppe et la hauteur choisies,
  le SVG, le matériel (CSV), les étiquettes, l'impression, le dossier, la 3SA, le téléphone.
- `t_langages.js` (Node, dans `/tmp/lang`, 60 contrôles) : logigramme (marche-arrêt, SR/RS, TON/TOF et leurs
  événements, compteur et comparaison, fronts, OU exclusif, erreurs et alertes, réseau vide ignoré) ; texte structuré
  (marche-arrêt, IF/ELSIF/ELSE, TON, CTU sur RE( ), %QW0, télérupteur, T#1S500MS, %S6, quinze messages d'erreur avec
  leur ligne) ; validation (bloc complété, langage inconnu, arbre trop profond coupé). `e2e_langages.py` (dans
  `/tmp/lang`, PC et téléphone, 42 contrôles) : l'exemple en logigramme, un réseau construit au doigt (ET, variable,
  puce, entrée inversée, + une entrée, TON posée puis enlevée, suppression confirmée), le texte structuré (exemple,
  erreur avec sa ligne en rouge, correction), la simulation en texte structuré et en logigramme avec la vue en direct.
- `e2e_armoire.py` (dans `/tmp/arm`, PC et téléphone, 85 contrôles) : l'armoire seule du marche-arrêt (porte, poignée,
  rails, bornier de 4 bornes, ligne d'état), S2 tenu puis S1, la poignée sur 0 puis sur I, le relais thermique (test puis
  réarmement), le nom écrit sur une étiquette, Réduire / Agrandir ; un fusible fondu par un court-circuit (marqué, puis
  remplacé d'un clic) ; le tableau de l'éclairage (poussoirs et lampes des pièces, télérupteur, bouton test et levier
  du différentiel, levier d'un disjoncteur) ; potentiomètre, variateur (« U1 à … Hz »), afficheurs, régulateur, relais statique ; module de
  sécurité (réarmement, coup de poing) ; la borne de recharge du solaire (débranchée d'un clic) et « Q4 est ouvert » ; la
  bulle posée sur l'armoire au téléphone, l'analyseur (l'armoire s'efface au téléphone, l'afficheur à sa gauche sur PC) ;
  pas d'armoire seule en mise en service ; une machine (cuve) ; un schéma vide (pas d'armoire) ; aucune erreur.
- `t_dossier.js` (Node, dans `/tmp/dossier`, 689 contrôles depuis le 3 décembre, avec le calcul de l'installation dans
  le dossier : unifilaire en folio 3, note de calcul en dernier, folios décalés, dessin dans son cadre, la page de garde,
  « sansCalcul », l'unifilaire de 17 emplacements en 3 pages de 6, 6 et 5 avec les renvois « → folio n ») et
  `e2e_dossier.py` (PC, tablette, téléphone, 52 contrôles) :
  le **dossier, comme un pro**. En Node, sur tous les exemples : autant de pages que de folios, numérotées 1 à N, chacune
  avec son cartouche « n/N » ; la page de garde et le sommaire ; chaque appareil a son folio.colonne ; tous les renvois et
  toutes les flèches au format folio.colonne (aucune flèche s'il n'y a qu'un folio) ; l'échelle lisible ; la grande
  feuille Harmotris en bandes et en folios ; la colonne « Folio » de la nomenclature et du bornier remplie ; la page de
  garde au-dessus du cartouche ; `valider` (textes nettoyés, indice en majuscule, clés de folio valides, export / import).
  Dans le navigateur : « Dossier, comme un pro » dans Fichier ; la fenêtre (le projet = le titre du schéma, le folio et son
  titre deviné, les références) tient dans l'écran, cases en 16 px ; l'indice B s'ajoute ; tout est gardé avec le schéma,
  dans le `.json` et après un rechargement ; l'onglet du dossier : 5 pages A4 paysage (rapport 1,41) à la largeur de
  l'écran, le bouton d'impression de 44 px, la page de garde complète, le titre choisi du folio, les renvois « 3.x », la
  référence fabricant et les folios dans la nomenclature ; le PDF fait 5 pages A4 paysage ; onglet bloqué : le dossier est
  téléchargé ; la station SPBE-C : 4 folios de schéma, l'alerte « U7 à cheval », 10 folios avec les entrées et sorties du
  module logique et les flèches entre folios. `e2e_hors_ligne.py` ouvre aussi le dossier depuis le disque (logo compris).
- `e2e_vraies.py` (dans `/tmp/arm`, PC, grand écran, tablette et téléphone, 228 contrôles) : les vraies armoires du labo. La
  SPBE-C : le coffret de confinement (pas l'armoire générique), les 12 postes de la zone 3 dans l'ordre et leurs repères,
  S8 et S6 grisés, la platine (Q0, T1, borniers, modules, contacteurs, Zelio), la zone 1 ; MISE EN ÉNERGIE tenu (KA1
  colle, H1 s'allume dans le bouton), le bouton tournant MANU → AUTO, DCY (KM1, H11), MISE HORS ÉNERGIE ; le levier de Q0
  et SOUS TENSION ; les boutons assez grands pour le doigt ; en petit, la zone 3 devant et ses 6 colonnes sans défiler.
  La 3SA : vert clair, balises, 5 blocs, Q1, H15 sur le côté, le Legrand, l'intérieur, le pupitre UniOP (température lue,
  consigne) ; MARCHE et ARRÊT (H6), la manette du chauffage, la poignée de Q1 (tout s'éteint, puis se rallume). Le
  banc Harmotris : sa porte et le synoptique, les 26 commandes à leur place (aucune grisée, rien en plus), les 6
  commutateurs bleus, les 3 plaques, la balise, le flanc gauche ; aucune commande n'en chevauche une autre, toutes assez
  grandes pour le doigt ; l'afficheur du neutre ; S7 et HS7, S9 et HS9, SM1 (HSM1 s'allume, HSA1 s'éteint), AR 0 AV, VAR1
  à un quart, la clé SA0 et H3, le coup de poing (SOUS TENSION s'éteint). La barrière (3 décembre) : l'armoire DECMA PARK,
  le bandeau dans l'ordre, TICKET = S2, H1 et H2 ajoutés, 6 postes grisés, le dessus et la vitre selon l'écran, les boutons
  assez grands, rien ne déborde ; la scène (le fût comme sur la photo : ses trois roulettes, les cinq boutons et Q1 du
  bandeau, la vitre, le triangle, le motoréducteur, la manivelle, la balise, l'arrêt d'urgence ; les deux tapis et leur
  ruban, la borne « ticket ») ; TICKET appuyé = S2 ; la poignée Q1 ; un arrêt d'urgence
  ajouté au schéma fait apparaître le dessus, même au téléphone. Le monte-charge : 2 rangées de 7 et 9 bouchons, S1, les
  deux boîtes d'étage (S2, S3, INDISPONIBLE, buzzer), U1 et sa fréquence, les boutons assez grands ; au téléphone, le
  panneau sous la barre d'outils et qui défile ; la scène (tambour, contrepoids, les deux portes, les deux boîtes d'appel,
  les deux contacts de porte, les panneaux transparents, « étage 2 » et « étage 1 ») ; ÉTAGE 2 tenu : la cabine monte et
  le contrepoids descend d'autant ; ARRÊT l'arrête. Le marche-arrêt et le four gardent l'armoire générique ; aucune erreur.
- `e2e_machines2.py` (dans `/tmp/arm`, PC et téléphone, 118 contrôles) : les sept machines du 2 décembre. Chacune s'ouvre en
  grand avec son armoire (pas seule), rien ne déborde, ce qu'on clique fait au moins 24 px (26 au téléphone) et se
  manœuvre au clavier ; le four (température, résistance, porte ouverte puis refermée d'un clic), le surpresseur
  (robinets, pompe en marche, pression), la chaudière (pressostats sur leur rampe et électrodes, pression et niveau,
  purge et vanne de vapeur d'un clic, flamme), l'injection (débit, compteur, coups, bidon vide puis plein d'un clic), le
  silo (remorque d'un clic, vis, tours, chute de drêche, kilos), la station du labo (niveaux, électrodes, V1 d'un clic,
  V2 au clavier), la salle de spectacle (température, public d'un clic, extraction et soufflage en automatique,
  résistances, air chaud, pupitre) ; aucune erreur.
- `e2e_aide.py` (dans `/tmp/perf`, PC et téléphone, 22 contrôles) : « Le PID en images » ouverte depuis la carte de REG1,
  celle de U1 (surpresseur) et l'aide ; six figures, au moins sept fractions, pas de ÷ ; les mots du cours et les
  étiquettes des dessins ; elle tient dans l'écran ; elle se ferme.
- `t_manu.js` (Node, dans `/tmp/perf`, 27 contrôles) : les paramètres, `valider` ; manuel à 0 % puis 50 % (impulsions
  la moitié du temps) ; boucle ouverte stable (K, t28, t40, τ, T) ; retour en automatique sans à-coup (journal,
  échelon, 150 °C) ; manuel sans sonde ; le variateur en manuel (30 Hz, boucle ouverte, retour à 3 bar) ; les essais
  des défis en manuel ; le défi `d33-identifier` (départ, fractions, six réglages). `e2e_manu.py` (dans `/tmp/perf`, PC et téléphone,
  28 contrôles) : le défi `d33-identifier` dans la page (fractions, MAN, réglages, fenêtre de 5 min, cartes, boucle ouverte, points
  28 % et 40 %, retour en Auto), le variateur du surpresseur en manuel.
- `e2e_garde.py` (dans `/tmp/perf`, PC et téléphone, 28 contrôles) : pas de « Garder » sans grandeur régulée ; un
  schéma relu garde Ti = 0 et Td = 0 ; garder (réglages, mesures, message, « Oublier ») ; « Tout remettre à zéro » :
  le tracé repart de 0 s, la courbe gardée est dessinée avec sa légende ; trois au plus ; oublier ; le surpresseur
  (P 1 · I 0,7 · D 0).
- `t_perf.js` (Node, dans `/tmp/perf`, 26 contrôles) : le four (échelon de départ, « pas encore stable », 130 s : pas
  de dépassement, temps de réponse de 40 à 55 s ; consigne 180 °C ; porte ouverte puis fermée = une perturbation ;
  proportionnel seul : erreur statique 8,7 °C, dépassement 5,5 %), le surpresseur (rien à l'arrêt, échelon, robinets,
  consigne 4 bar, gain changé, arrêt, redémarrage), la cuve (échelon, vidange), les essais `dep`, `tr5`, `erreur`, les
  défis `d30` à `d32`, `M.valider` (un réglage à 0 reste 0). `e2e_perf.py` (dans `/tmp/perf`, PC et téléphone) : la carte du four (échelon, mesures, consigne
  180 °C, perturbation), le chronogramme (résumé, consigne en marches, bande, tr5%, ε, retour, écart), le surpresseur.
- `t_pid.js` (Node, dans `/tmp/pid`, 25 contrôles) : le transmetteur (type, bornes), la borne AI3 et les réglages PID
  du variateur, l'exemple aller-retour ; au repos 4 mA, pas de LFF ; S1 : 3 bar, 37 Hz, 8,8 mA ; robinets à 60 % :
  41 Hz ; consigne changée en marche (4 bar) ; sans I (0,38 bar), trop de gain (oscille) ; transmetteur pas branché ou
  retourné : LFF, remarque, journal une seule fois ; nomenclature ; le défi `d30-surpresseur` (départ, exemple, P 1 I 1, P 2 I 1,
  P 5 I 8). `e2e_pid.py` (dans `/tmp/pid`, PC et téléphone) : palette, pose, dessin et réglages du transmetteur,
  réglages PID de U1, l'exemple en simulation (pression, cartes, dessin qui suit, consigne changée en marche et
  gardée, robinets, chronogramme avec la consigne en pointillés), le défi.
- `t_four.js` (Node, dans `/tmp/pid`, 20 contrôles) : les types, les bornes du régulateur, l'exemple aller-retour ; au départ
  20 °C et la sonde ; la sortie s'allume, KS1 conduit, E1 chauffe ; 150 °C en 100 s sans dépasser 152 °C ; impulsions
  en régime ; porte ouverte et refermée ; consigne 400 °C en marche : 8,7 A dans E1 ; sonde débranchée, sortie pas
  câblée, 230 V sur l'entrée du relais statique ; nomenclature ; le défi `d32-four` (départ, exemple, trois réglages).
  `e2e_four.py` (dans `/tmp/pid`, PC et téléphone) : palette (clés inchangées), pose, dessin et réglages du régulateur,
  l'exemple en simulation (impulsions, cartes, 150 °C, dessin qui suit, consigne changée en marche, porte,
  chronogramme), le défi.
- `t_niv.js` (Node, dans `/tmp/pid`, 12 contrôles) : la régulation de niveau (exemple aller-retour, 7,2 mA au départ,
  50 % et 20 Hz, sortie à 70 % : 35 Hz, sans I : 40 %), le défi `d31-niveau` (départ, exemple, quatre réglages qui réussissent ou
  non). `e2e_pid.py` fait aussi l'exemple `niveau` (dessin, 50 %, carte) et le défi `d31-niveau`.
- `t_2v.js` (Node, dans `/tmp/fr3`, 24 contrôles) : le moteur deux vitesses (type, bornes, exemple aller-retour ; S2 :
  petite vitesse, sens 1, mi-vitesse, journal « en petite vitesse », 0,8 In par 1U et rien par 2U ; S3 refusé
  (verrouillage) ; S1 ; S3 : grande vitesse, même sens, le courant de 1U la moitié de celui de 2U, somme nulle ;
  nomenclature ; sans KM3 : mal couplé, F2 déclenche ; les deux vitesses ensemble : court-circuit par KM3, ou mal couplé
  sans KM3 ; 2U-2W reliées en petite vitesse ; phases croisées : sens 2 ; ohmmètre 1,25 Ω et 2 Ω), le défi 29 (départ,
  solution, phases croisées). `e2e_2v.py` (dans `/tmp/fr3`, 26 contrôles, PC et téléphone) : palette (clés inchangées),
  pose, bulle, dessin, réglages des deux puissances, l'exemple en simulation (petite vitesse, verrouillage, grande
  vitesse, dessin, journal), le défi.
- `t_fr.js` (Node, dans `/tmp/fr3`, 25 contrôles) : le frein (type, bornes, réglage du monte-charge, exemple aller-retour ;
  repos : serré ; S2 : desserré, la cabine monte ; S1 : serré, elle reste ; en haut, en bas ; nomenclature et bornier ;
  frein ponté : glissade, chute, compteurs ; frein pas câblé : le moteur force, F1 déclenche « il force contre le frein
  serré »), le défi 28 (départ, solution, frein toujours alimenté, frein seulement en montée). `e2e_fr.py` (dans
  `/tmp/fr3`, 32 contrôles, PC et téléphone) : palette, pose, bulle, dessin, réglages, le réglage « Frein du treuil »,
  l'exemple en simulation (dessin, carte, machine en grand, arrêt en route, glissade et journal), le défi.
- `t_ms.js` (Node, dans `/tmp/ms2`, 25 contrôles) : le module de sécurité (type, bornes, exemple aller-retour ; au repos
  prêt mais pas armé ; S3 : armé ; S0 : tout retombe, S3 sans effet ; S0 déverrouillé : ne repart pas seul ; KM1 soudé :
  KM2 coupe, KA1 refuse de se réarmer ; réparé : repart ; un canal ponté : « un seul canal », refus ; sans boucle de
  retour : il se réarme avec KM1 soudé ; 230 V sur un module 24 V ; nomenclature), le défi 27 (départ, solution, un seul
  canal, sans boucle). `e2e_ms.py` (dans `/tmp/ms2`, 30 contrôles, PC et téléphone) : palette (clés des autres symboles
  inchangées), pose, dessin, réglages, l'exemple en simulation (« Souder (panne) », refus, réparation, journal), le défi.
- `t_ds.js` (Node, dans `/tmp/ds`, 41 contrôles) : le démarreur progressif (bornes, réglages, rampe, pointe à la limite,
  85 A sur Q1, fin de démarrage, R2 et H1, 0,8 In en marche, roue libre et rampe DEC, durée sous 3 In, PHF, réseau sur
  les sorties, 230 V sur RUN), les pointes des quatre démarrages (direct 6 In, étoile-triangle 2 In puis 2,3 In, variateur
  1 In), le groupe électrogène (tient 0,25 s, cale à 0,3 s, repart à la remise à zéro, l'étoile-triangle passe), les
  phases des sorties, le défi 26 (départ, ILt 3,5 et 3 : cale ; 2,5 et 2 : réussi). `e2e_ds.py` (dans `/tmp/ds`, 44
  contrôles, PC et téléphone) : palette, pose, réglages et durée, réseau en groupe, l'exemple en simulation (écran, carte,
  couleurs des sorties, journal, « Tout va bien »), le groupe qui cale et repart, le défi.
- `t_irve.js` (Node, dans `/tmp/sol`, 25 contrôles) : la borne en simulation (alimentée, en charge, 7 400 W et 32 A sous
  230 V, courant de retour au neutre, voiture débranchée, différentiel déclenché, disjoncteur de 16 A qui déclenche
  après 2 s puis de nouveau une fois réarmé, 32 A qui tient, borne triphasée de 22 kW, phase manquante, neutre oublié).
- `t_symb.js` (Node, dans `/tmp/sol`, 99 contrôles) : les six symboles du solaire (bornes sur la grille et au bord de
  leur boîte dans toutes leurs variantes, repères, dessins dans les quatre rotations, icônes), l'exemple câblé (aucune
  borne libre, aucun fil à travers un symbole, + avec +, − avec −, continu et alternatif séparés, cinq conducteurs
  distincts, calibres), la nomenclature et le bornier, la simulation (aucune alerte, 400 V et 230 V aux bornes de
  l'onduleur et de la borne, rien du côté continu, Q2 et Q4 coupent). `e2e_symb.py` (dans `/tmp/sol`, 80 contrôles, PC
  et téléphone) : lien `#exemple=solaire`, palette (les autres catégories ne bougent pas), réglages de chaque symbole
  (bornes qui changent, alerte au-dessus de 1000 V), simulation et message « pas simulé », pose à la palette avec
  l'aimant, image exportée, rechargement, aide, fenêtre des exemples, bouton de l'outil « Solaire ».
- `t_sol.js` (Node, dans `/tmp/sol`, 44 contrôles) : 5 kWh par kWc, les deux bilans d'énergie, météo, écrêtage, batterie
  (limites de charge, rendement, puissance), recharge à l'heure choisie et après minuit, chaînes et calibres, les
  dessins, les trois exercices (ce qui réussit, ce qui rate). `e2e_sol.py` (dans `/tmp/sol`, 38 contrôles, PC et
  téléphone) : la page libre, les réglages gardés, deux exercices entiers, les défis, le menu Fichier.
- `t_prot.js` (Node, dans `/tmp/prot`, 38 contrôles) : Icc refait à la main, pouvoirs de coupure, les cas de sélectivité,
  les courbes (pas de déclenchement à 1,1 In, entre 1 s et 60 s à 2,55 In, instantané au-dessus du seuil), le schéma,
  les réponses de l'élève. `e2e_prot.py` (dans `/tmp/prot`, 46 contrôles, PC et téléphone) : la page libre, un exercice
  entier (erreurs, indices, note), les défis, le menu Fichier.
- `t_watt.js` (Node, dans `/tmp/watt`, 36 contrôles) : P = √3 · U · I · cos φ, S² = P² + Q², la tête égale la somme des
  départs, la batterie (−5 kvar, son courant, sur deux phases seulement : rien), batterie trop grosse (courant en
  avance), l'exemple, le défi 25 pour sept batteries, la validation du symbole. `e2e_watt.py` (dans `/tmp/watt`,
  52 contrôles, PC et téléphone) : l'exemple, le réglage de C1, l'analyseur sur Q1, C1, M1 et le réseau, le triangle,
  la mémoire, aucun symbole caché sous l'afficheur, la pince sur la batterie, la palette, le défi 25 refusé puis réussi.
- `t_service.js` (Node, dans `/tmp/ms`, 162 contrôles) : la mise en service jouée avec le vrai moteur de simulation,
  pour les quatre moteurs : fiche sans défaut (20 / 20), PE mal serré, défaut d'isolement, phases croisées, verdict
  faux, correction refusée sous tension, fautes, relais laissé au minimum, fiche rendue incomplète, le portail,
  relecture d'un état gardé, tirage des défauts. `e2e_service.py` (dans `/tmp/ms`, 109 contrôles, PC et téléphone) :
  les mêmes parcours avec de vrais clics (pointes sur les bornes, molette, boutons du schéma), la fiche à imprimer,
  la page rechargée, « Quitter » qui rend son schéma à l'élève.
- `t_moteur.js`, `t_moteur2.js` (Node) : chaque exemple simulé, chaque défi (départ refusé, solution acceptée,
  erreurs typiques expliquées), courts-circuits protégés, sans protection, phase-terre, au secondaire d'un
  transformateur, verrouillage, appui simultané, oscillation, temporisations travail et repos à l'horloge fictive,
  tensions qui ne conviennent pas, moteur sur deux phases (déclenchement du thermique, moteur grillé), sens de
  rotation, étoile-triangle, surtension, liaisons (croisement / jonction), numéros automatiques, tracé des fils,
  lecture des fichiers ;
- `t_auto.js`, `t_sim.js` (Node, `/tmp/api/`) : réceptivités (toutes les écritures), Ladder (auto-maintien, branche au
  milieu, télérupteur par front, TON, TOF, compteur, consigne), GRAFCET (front, tempo, évolution fugace, divergence et
  convergence ET, S/R et comptage), erreurs ; les quatre exemples simulés (rampes, inversion à la volée, verrouillage
  par le programme) ; les défis 7 à 10 (départ refusé, solution acceptée) ;
- `e2e_api.py` (Playwright, PC et téléphone) : programmer au doigt et à la souris (cases, liaison, GRAFCET,
  mnémoniques renommés), simuler, vue en direct, variateur, curseur du potentiomètre, défi ;
- `t_po.js` (Node) : cycle GRAFCET avec le chariot, va-et-vient câblé, chariot sans fin de course (butée, moteur
  bloqué, F1 déclenche), cuve (démarrage au niveau bas, arrêt au niveau haut, sans consommation), programme naïf qui
  fait battre la pompe, capteurs PNP et NPN (NO, NC, à l'envers), deux chariots sur un moteur, tapis (GRAFCET de
  l'exemple : 5 puis 10 caisses, arrêt par S1, magasin limité), tapis de tri (divergence en ET, 3 + 3 puis 6 + 6,
  vérin trop lent : caisses à côté, électrovanne de mauvaise tension), tapis de tri surveillé (tige bloquée rentrée ou
  sortie, H2 qui clignote, acquittement), défis 11 à 15 ; `t_auto.js` : en plus, l'horloge %S6 ;
- `t_dep.js` (Node) : chaque dépannage (essai sain, pannes visibles), le voltmètre (L-N, entre phases, à travers une
  bobine, fusible coupé caché, bobine coupée, fil du neutre coupé sans remarque, 24 V continu signé, circuits séparés,
  transformateur, pôle coupé : 345 V, deux phases) ;
- `e2e_dep.py` (Playwright, PC et téléphone) : une panne connue (KM1 13-14), fils sans couleur, mesures qui suivent le
  schéma, carte des mesures, erreur de désignation, bonne désignation, réparation, nouvelle panne, quitter, fenêtre ;
- `t_physique.js` et `t_exemples.js` (Node, dans `/tmp/labo`) : la lisse, les voitures, les boucles, le choc et la lisse
  posée sur un toit ; la cabine, ses capteurs, la porte, la butée ; la station (débits, électrodes, arrêt à 71 %) ; les
  trois exemples rejoués en scénario, plus deux programmes faux (la lisse touche la voiture, la cabine arrive trop vite) ;
- `e2e_labo.py` (Playwright, PC et téléphone) : les trois exemples dessinés et animés (voiture, lisse, cabine, eau),
  « Une voiture arrive », la porte en route (arrêt sans danger), le curseur de consommation (renfort et alarme), le
  chronogramme, la palette ;
- `e2e_suivi_defis.py` (Playwright, base démo du vrai site) : élève pas connecté (rien ne part, il est prévenu) ;
  connectée : 2 essais ratés + indice → 13/20 avec ses détails, pas de renvoi ; un défi du premier coup → 20 ; une
  panne d'entraînement trouvée → envoyée ; un défi réussi avant le suivi part à l'ouverture, une seule fois ; espace
  prof BTS 1 → STI → Atelier schémas (cases vertes et orange, info-bulles, statistiques, « Réussi par »), moyenne du
  suivi intacte, détail de l'élève, téléphone ;
- `t_folio.js` (Node, dans `/tmp/folio`) : colonnes, numéros de fils (une équipotentielle = un nom), renvois de KM1 avec
  leurs colonnes, nomenclature triée (relais temporisé, transformateur), bornier de la station, CSV, feuille vide ;
- `t_ohm.js` (Node, dans `/tmp/ohm`) : sous tension vu par l'ohmmètre, consignation et VAT (`mesurerAvant`), valeurs
  (bobine 661 Ω, moteur 6,0 Ω, contacts, fusible, renvois), la commande vue de L et N, contacteur enfoncé à la main,
  étoile-triangle (3,0 Ω, transformateur, KM2 étoile 6,0 Ω, KM3 triangle 2,0 Ω, bobines en parallèle), les quatre
  pannes réalistes, pannes possibles et visibles, remise à zéro ;
- `e2e_ohm.py` (Playwright, PC et téléphone) : l'outil, DANGER et faute sous tension, Couper, Cadenas (dessiné), VAT,
  661 Ω, 6,0 Ω, OL, ✋ KM1, mesures en place (S2 court-circuité par 13-14), courant remis avec l'ohmmètre branché,
  remise à zéro, arrêt ; le professeur cache une bobine en court-circuit (choix de la sorte, barème) ; l'élève : F2
  fond, F2 désigné = « une conséquence », faute de sécurité comptée, consignation, 0,0 Ω, trouvé, note 13 / 20 et
  détails envoyés ; au téléphone, consigner au doigt et mesurer ;
- `t_schemas.sql` (PostgreSQL 16 local, dans `/tmp/compte`, base de test avec `schema.sql` et `schemas.sql`) : garder,
  lister, renvoyer (le mot), lire ; un autre élève ne lit, ne supprime ni ne remplace rien ; refus (nom vide, pas de
  pièces, trop gros, jeton inconnu, table fermée à la clé publique) ; 40 au plus, mise à jour possible à 40 ; le
  professeur voit les envoyés, note « vu » ; renvoyé : plus « vu » ; un utilisateur connecté qui n'est pas professeur
  ne lit rien ;
- `e2e_compte.py` (Playwright, PC et téléphone, mode démo) : la section, garder, garder encore (même ligne), envoyer
  (le mot), un deuxième, rouvrir, supprimer, base pas à jour, pas connecté ; le professeur : la carte « Schémas envoyés »
  (1 nouveau, le mot), Ouvrir (onglet, schéma, bulle, brouillon gardé, adresse sans `#ouvrir`), « Rouvrir » ;
- `t_dim.js` (Node, dans `/tmp/dim`) : les trois exercices calculés à la main (Ib, In, K, I'z, sections, chutes de
  tension, Boucherot, cumul arrivée + départ, poste privé), désignation des câbles et PE, cas limites (plus de 630 A,
  aucune section), lecture sûre, les moteurs du schéma, la vérification des réponses et ses aides, les étapes,
  l'unifilaire (masqué ou non), `SchemasModele.valider` qui garde le calcul ; l'installation (règles de Caneco depuis le
  4 décembre, 88 contrôles en tout) : chutes de tension refaites à la main avec ρ1 = 1,28 ρ0 et U0 = 400 / √3 (et la
  formule des sujets de BTS, acceptée aussi ; les trois exercices donnent la même section avec les deux formules) ;
  transformateur 400 kVA calculé à la main (ZQ 0,388, ZT 17,64, RT 5,07, XT 16,89 mΩ, Ik3 max 14,10 kA ; Ik2 min avec le
  réseau HTA à c = 1 ; Ik1 max en Dyn), réseau public, câble R = 0,01851 L / S, PE (25 mm² dans un câble 5G25, 16 mm² en
  fils), valeurs par défaut, TN : If et Lmax refaits à la main (10 A C en 1,5 mm² : 54 m, la méthode conventionnelle dit
  61 m), IT (If × 0,5 avec neutre, × 0,86 sans), des prises 16 A D à 40 m (2,5 mm² ne fait pas couper le magnétique →
  4 mm², même avec un différentiel), un moteur à 80 m en TN (If < Im en 1,5 mm² → 2,5 mm², sauf avec un différentiel), TT
  (300 mA avec RA 30 Ω ✓, RA 200 Ω ✗, 30 mA ✓), pouvoir de coupure (3,27 kA → 4,5 kA ; fusibles 100 kA, leur Ik min
  donné), sélectivité partielle jusqu'à 5 × 80 A, tableau divisionnaire (bilan avec ks, chute de tension cumulée, Ik3 max
  qui baisse, Ik min < Ik3 max, sélectivité avec sa protection, pas de tableau dans un tableau, sans départ : le dire),
  le calcul des départs = `ajouterCable` + `iksDe` (le cœur du banc Caneco), charge du transformateur, note de calcul
  (Ik min vérifié), étapes de l'installation (6, avec la méthode), unifilaire (50 Hz), 60 Hz, un ancien calcul relu ;
- `outils/caneco/banc.js` (Node, dans le dépôt) : le banc de comparaison avec Caneco (voir `outils/caneco/LISEZMOI.md`) ;
- `e2e_installation.py` (Playwright, PC et téléphone, mode démo, 38 contrôles) : le menu (« Calcul de l'installation »,
  « Une étape possible ») ; la section L'installation (réseau public : Icc 10 kA, TT, RA, 300 mA) ; « Charger un
  exemple » (poste 250 kVA, TN : Ik3 max 8,88 kA aux bornes, 4,67 kA au tableau, le tableau atelier, « Mêmes règles que
  Caneco », rien à revoir, le pas à pas) ; le tableau divisionnaire (ks, 4 départs dedans, Boucherot, 2,5 mm² qui ne
  fait pas couper le magnétique → 5G4, Ik3 max 4,67 kA, Ik min 0,36 kA, sélectivité « non » avec Q2 pour le tour) ;
  l'unifilaire (50 Hz, Ik3 max des tableaux) et la note de calcul (9 lignes, 4 en retrait, les colonnes Ik3 max et Ik min
  au bout) ; 400 kVA (ucc et Pcu suivent, 14,1 kA) ; courbe D à 60 m → la section monte jusqu'à 16 mm² (4 et 6 mm² ne
  font pas couper le magnétique, 10 mm² pas sur un défaut), puis 10 mm² avec un différentiel 30 mA ; TT avec RA 200 Ω, puis le général à 30 mA ; ajouter et supprimer un départ du tableau ;
  le tableau devenu moteur puis redevenu tableau ; imprimer ; gardé et relu ; le dossier (unifilaire après le sommaire,
  note de calcul à la fin, la case qui les retire : 2 folios de moins) ; l'exercice du professeur (54 cases, les
  départs du tableau cachés dans l'unifilaire, rien des courts-circuits avant la fin, puis la note et l'installation) ;
  le téléphone (rien ne déborde) ;
- `e2e_cables.py` (Playwright, PC et téléphone, mode démo) : page libre (moteurs du schéma, résultats, pas à pas resté
  ouvert, éclairage qui passe à 2,5 mm², unifilaire, récapitulatif, gardé avec le schéma, câble d'arrivée, lien du
  professeur, supprimer en deux temps, rechargé) ; exercice de Teva connectée (cases, aides, score, reprise après
  rechargement, Entrée, note 15,5/20 envoyée une fois, carte « Note », « Voir le calcul » en deux temps) ; page du
  professeur (colonne « Câbles », détail) ; le lien du professeur au téléphone (plein écran, 3 cases par ligne, 20/20) ;
- `t_cplt.js` (Node, dans `/tmp/cplt`) : l'essai du démarrage direct (commandes, observés, 13 étapes, exige), départ
  sans auto-maintien (échoue à « S2 relâché »), inversion sans verrouillage, étoile-triangle (étapes « 3 s plus
  tard » : étoile puis triangle), automate et partie opérative, repère changé ;
- `e2e_cplt.py` (Playwright, PC et téléphone) : la préparation (corrigé, contact enlevé à la main, départ, revoir,
  titre, consigne, indice, lien), l'élève connecté (carte, départ, vérification ratée, indice, réussite 15/20, la base,
  rechargé, quitter), la page « Dépannages et schémas » du professeur (colonnes, Teva, Hina, le détail) ; au
  téléphone, pas connecté ;
- `t_iso.js` (Node, dans `/tmp/iso`) : TT (Q2 déclenche, 7,7 A ; réarmé avec KM1 collé : il redéclenche ; réparé : ça
  repart), TT sans différentiel assez sensible (DANGER 153 V, la pince voit la fuite), TN-S (Q1 fond), carcasse pas
  reliée (230 V), IT premier défaut (CPI, H1, 400 V / 0 V / 230 V par rapport à la terre, à l'arrêt plus rien), IT
  deuxième défaut (Q1 fond), CPI en TT, ohmmètre (0,5 Ω), bouton test, défi 24 (départ, solution, Q2 contourné),
  remise à zéro ;
- `e2e_iso.py` (Playwright, PC et téléphone) : le dessin (« · TT », IΔ, 300 mA), la palette, ⚡ U (Q2 déclenche, « défaut
  U », journal), réparer et réarmer, Test, réglages du réseau (SLT, Ra, Rn, Id, Uc), TN-S (Q1 fond), nomenclature,
  IT (CPI1 « défaut », H1, 400 V au voltmètre, deuxième défaut), le défi 24 ; au téléphone, ⚡ U au doigt ;
- `t_pince.js` (Node, dans `/tmp/pince`) : démarrage direct (pointe puis 0,8 In, les trois phases ensemble 0, le fil
  du moteur), bobine 35 mA et tout à zéro à l'arrêt, étoile (le tiers) et triangle (√3), les pompes de la station dans
  le rapport de leurs puissances, variateur (pas de pointe, le réseau fournit moins), automate (0,15 A, 5 mA, continu) ;
- `e2e_pince.py` (Playwright, PC et téléphone) : l'outil (seulement en simulation), un fil (0 A, pointe, 3,9 A), les
  mâchoires sur la feuille, la ligne « Pince » du chronogramme, le moteur (U, V, W, ensemble 0 A, In), la bobine
  (35 mA), l'arrêt ;
- `t_defis.js` (Node, dans `/tmp/defis2`) : pour les défis 16 à 23, le départ échoue et une solution réussit (les
  solutions sont dans `solutions.js`, reprises par `t_moteur2.js`) ;
- `e2e_lecture.py` (Playwright, PC et téléphone) : la fenêtre Défis (23 défis, 5 dépannages, 5 lectures), une lecture
  entière (juste, deuxième essai, deux erreurs et réponse montrée, note 15/20 envoyée au suivi), quitter, le défi des
  feux, la page du professeur (23 colonnes, la lecture de l'élève), le lien `#lecture=` au doigt ;
- `e2e_folio.py` (Playwright, PC et téléphone) : le bouton « Repérage » (colonnes, fils, renvois, gardé au
  rechargement et en simulation), la nomenclature et le bornier (marche-arrêt, barrière), le CSV, l'image exportée ;
- `e2e_chrono.py` (Playwright) : marche-arrêt (impulsion de S2, KM1 qui reste collé, vitesse du moteur), repère et
  écart de temps, figer, fenêtre, lignes, image, effacer, rouvert après relance ; étoile-triangle (contact temporisé,
  couplage étoile puis triangle) ; automate en GRAFCET (étapes, entrées et sorties) ; téléphone ;
- `e2e_prof.py` (Playwright) : préparation (outil « panne », pôle du relais thermique, bobine, barème), lien et
  fichier ; élève connecté (mesure, erreur, note 16, résultat envoyé avec ses détails, rechargement sans renvoi),
  élève pas connecté, abandon, fichier ouvert, téléphone ;
- `e2e_chaine.py` (Playwright, le vrai site en mode démo) : élève qui commence sans être connecté (prévenu, puis repris
  connecté avec ses mesures), `backend.js` chargé à la demande, résultat dans la base, deuxième élève (14 mesures,
  une erreur : 15/20), page « Dépannages » du professeur (BTS 2 → ADM, élève qui n'a pas rendu, détail) ;
- `e2e_defaut.py` (Playwright, PC et téléphone) : bouton « Bloquer la tige », défaut (étape 51, tapis arrêté),
  H2 qui clignote, vérin rouge, déblocage, acquittement ; défi 15 refusé au départ, puis résolu dans l'éditeur ;
- `e2e_tri.py`, `e2e_defi14.py` (Playwright) : volet et tige animés, bacs, carte du tri, bulle de S4, GRAFCET en ET
  dans la vue en direct ; défi 14 résolu dans l'éditeur GRAFCET (divergence puis convergence ajoutées au clavier) ;
- `e2e_tapis.py` (Playwright, PC et téléphone) : les caisses avancent, la cellule les voit, GRAFCET en direct, arrêt
  à 5 caisses, carte du tapis, défi 13 refusé au départ ;
- `e2e_po.py` (Playwright, PC et téléphone) : le chariot avance et actionne ses fins de course, clic sur un capteur
  piloté (bulle), cartes « Parties opératives », curseur de consommation, va-et-vient au doigt, palette, panneau ;
- `e2e_bureau.py`, `e2e_telephone.py`, `e2e_liens.py` (Playwright) : PC 1280×860 à la souris et au clavier,
  téléphone 390×844 au doigt (glisser, pincer, appui long, par `Input.dispatchTouchEvent`) en mode sombre, tablette
  en portrait, liens du tableau de bord ; aucune erreur de script.

- Chaudière vapeur (2 décembre, hors du dépôt, dans le dossier de travail `chaud/`) :
  - `ab.js` : non-régression. Les 69 exemples, défis et dépannages d'avant donnent exactement la même chose qu'avec le
    moteur d'avant.
  - `t2.js` : le scénario complet de l'exemple : régulation, pompe, purge, sécurités, B1 bloqué (B2 à 9,07 bar, pas de
    soupape), perte de flamme, réarmements.
  - `t3.js` : l'acquittement pendant l'alarme.
  - `t_defis.js` : les six défis ; la solution passe, le départ échoue, et 13 variantes fautives échouent à la bonne
    étape.
  - `navig.py` (navigateur, PC et téléphone sombre) : l'exemple, la simulation (flamme, afficheurs, purge par la carte),
    les réglages, la palette, un défi ; aucune erreur dans la page.
- Éclairage et automate 230 V (2 décembre) : `t_ecl.js` (impulsions, Q2 ouvert puis refermé, manette, pince, prise sans
  terre, nomenclature), `t_api230.js` (marche-arrêt ; le même câblage sur l'automate 24 V le détruit), `nav_ecl.py`
  (navigateur, PC et téléphone sombre : S1 au doigt et à la souris, BAES, manette, réglages, palette).
- Injection et silo (2 décembre) : `t_inj.js` (le dosage tend vers 20 mL/m³ ; bidon presque vide : la pompe s'arrête, H2 ;
  2 mL par coup : 198 mL/m³, l'essai échoue ; la phase sur IMP détruit l'entrée ; nomenclature), `t_silo.js` (50 tours,
  1 000 kg, vanne refermée ; S2 au milieu ; la remorque qui part ; silo vide : H2, rien ne part ; 120 tours : 400 kg par
  terre ; la vis lancée vanne fermée : un bourrage ; l'essai `remorque:PO1` et `propre` ; nomenclature), `nav_silo.py`
  (navigateur, PC et téléphone sombre : boutons et curseur des cartes, textes animés, largeur) ; `t_arr.js` (l'arrosage : les trois
  secteurs, la pluie, le manque d'eau et H1, S2) ; `t_tt.js` (le télétransmetteur : alarme, fin, coupure et retour secteur,
  l'essai `A1: n`, une entrée sur la phase la détruit, nomenclature), `nav_tt.py` et `nav_tt2.py` (navigateur : réglages des
  libellés, palette, boutons de la liste des commandes, témoins, journal) ; `ab.js` et `ab2.js`
  (non-régression : 69 et 78 schémas identiques). Station de pompage du labo (2 décembre) : `t_spbe.js` (l'essai de
  `p6-spbe` passe sans panne ; les 15 pannes du CCF se voient, chacune à son étape ; 206 pannes possibles sur 227 se voient),
  `rendu.js` (le folio en image, en simulation), `nav.py` (navigateur, PC et téléphone sombre : cycle automatique, carte de
  la station, vannes, réglages du relais de niveau, du module et de la station, le dépannage) ; `ab3.js` (non-régression :
  87 schémas identiques à ceux d'avant). Le 3 décembre (le vrai programme) : `t_spbe.js` (le nouvel essai, 19 étapes avec la marche
  manuelle, passe sans panne ; les 15 pannes du CCF se voient ; 205 pannes possibles sur 234 se voient : les lampes des pompes
  et le voyant défaut ne changent rien à l'essai), `t_grafcet.js` (le GRAFCET entrée par entrée : les trois séquences, l'appoint et
  sa demi-seconde, les trois défauts et l'afficheur, ACY, la mise hors énergie, DCY sans effet en MANU, la marche manuelle :
  S7 et S9 rien sans eau à NBB), `t_cycle.js` (avec la
  partie opérative : le cycle, MANQUE D'EAU puits vide, RESERVOIR SEC avec KM3 en panne). Le soir (la vérification folio par
  folio) : `t_coffret.js` (le 24 V ~ du coffret : un fusible de F1 sur L1, F5 fondu ou U1 en panne laissent KA1 en énergie et
  éteignent le Zelio ; F2 fondu fait tomber KA1 ; les bornes de U6 : 18 au +24 V, 15 vers I5) ; `t_spbe.js` toujours bon
  (15 pannes du CCF, 205 sur 234) ; `nav_vues.py`, `nav_coffret.py` (le folio : la ligne de T10, les relais de niveau ; la
  zone de sécurité Q11, T10 ; les voyants verts ; aucune erreur). Salle de spectacle du labo (2 décembre) :
  `t_3sa.js` (l'essai de `p7-3sa`, 29 étapes, passe sans panne ; les 14 pannes du CCF se voient, chacune à son étape ;
  406 pannes possibles sur 462 se voient), `t_mots.js` (les mots %MW et %IW d'`automate.js`), `rendu.js` (le folio en
  image), `nav.py` et `nav2.py` (navigateur, PC et téléphone sombre : AUTO et salle pleine, l'armoire et ses commutateurs,
  la carte et son pupitre, les réglages qui changent, le repérage, le dépannage) ; `ab5.js` (non-régression : 90 schémas
  identiques ; le dépannage `p6-spbe` compte 3 pannes possibles de plus, le défaut d'isolement de chaque moteur).
  Le Ciné 3S complété (4 décembre) : `t3s.js` (le repos, S4, la rampe de S5 et le fixe, S6, l'éclairement, DM et le
  désenfumage par le réseau TT, les quatre cas de la télécommande et leurs délais, la simulation du spectacle sur 240 s
  phase par phase ; le folio sans bout de fil libre, sans message ; aucune alerte ni erreur au journal), `t_dep.js p7-3sa`
  (l'essai de 39 étapes passe sans panne ; les 27 pannes se voient, chacune à son étape), `t_d48.js` et `t_d48_ko.js` (le
  défi 48 : le départ échoue, la solution de l'indice et le programme complet passent, huit programmes faux échouent),
  `t_module.js` (la série `bts-cine3s` : chaque modèle tiré 300 fois, réponses finies, fiches connues, pas d'« undefined »),
  `rendu.js` et `rendu_sc.js` (le folio et la salle en image : la grappe du désenfumage, le TSX et sa sortie analogique).
  Banc Harmotris du labo (2 décembre) : `t_ex.js` (l'essai de `p8-harmotris`, 26 étapes, passe sans panne ; les 14 pannes
  du CCF se voient, chacune à son étape ; 537 pannes possibles sur 605 se voient ; `-n` : ce que lit l'analyseur à chaque
  point de mesure, en DIRECT, en SÉPARÉ, avec le variateur), `t_filtre.js` (les filtres et la self : IN 2,10 A en direct
  avec les halogènes à 50 %, 0,49 A avec le filtre de rang 3, 0 en séparé), `rendu.js` (le folio en image), `nav.py`
  (navigateur, PC et téléphone sombre : le gradateur par sa ligne de commande et dans l'armoire, l'analyseur sur I1, le
  neutre, le spectre de u, un cavalier, la porte, les réglages des nouveaux symboles, le dépannage), `pal.py` (chaque
  nouveau symbole de la palette se pose et se simule), `nav_machine.py` (la machine du banc, PC et téléphone sombre : les
  lampes, les ventilateurs, le seuil du thermostat, la porte d'un clic sur le dessin puis par le bouton du haut) ; `ab.js` (non-régression : 1121 comparaisons, 5 différences, toutes
  l'état « actionné » d'un variateur sous tension, pour son contact R1A-R1C ; aucun essai ne change). Défis 42 à 46 : `t_defis_projets.js` (la solution passe, le départ
  échoue, 20 variantes fautives échouent à la bonne étape), `nav_defi_proj.py` (dans le navigateur, PC et téléphone :
  départ refusé, solution acceptée, le parcours 6 dans la fenêtre « Défis »).

## Choix et limites

- `sw.js` n'est pas modifié : il est généré par `si_papara_appli.py` et ne précharge que les scripts de `index.html` ;
  comme les autres pages d'`entrainements/`, l'atelier est gardé par le service worker au premier passage (réseau
  d'abord, chaque réponse est mise en cache). La page charge `assets/appli.js` pour que le service worker soit
  enregistré même si l'élève arrive directement sur l'atelier.
- Les relais temporisés sont repérés KA (KA1 temporisé), comme les relais auxiliaires.
- Repères : on garde l'usage français des sujets de BTS (KM contacteur, KA relais, S bouton, H voyant, F protection,
  Q sectionneur ou disjoncteur, M moteur, T transformateur, B capteur, U variateur), choisi par le professeur le
  26 novembre. La NF EN IEC 81346-2 (2019) donnerait QA, KF, SF, PF…
- Les voyants : vert = marche, orange = défaut (code de couleur IEC 60757 à côté du symbole : GN, RD, OG, YE, WH, BU).
- Les sectionneurs et disjoncteurs sont dessinés ouverts (position de repos), mais la simulation démarre fermée,
  pour pouvoir essayer tout de suite.
- Quand l'élève est connecté au site, ses notes (défis, lectures, dépannages, mises en service, exercices) partent dans le suivi du professeur et son schéma dans l'onglet « En direct » (point 18). Sans connexion, tout reste dans le navigateur.

## Relecture du 23 décembre 2026 : automates et dessins

**Moteur d'automate** (`automate.js`)

- `cycleGrafcet` garde, au début de chaque cycle, l'état de toutes les variables sous un front : `↑X2` et `↓X2` (front sur une étape) marchent comme `↑dcy`.
- `jamais(C, ne, ns)`, appelée à la fin de la compilation : elle prévient quand une tempo est lue sans être lancée, quand un compteur n'est jamais compté, quand un bit ou une sortie est lu sans être écrit, quand `%C0` est écrit seul dans une réceptivité ; erreur quand l'adresse n'existe pas sur l'automate choisi (`analyser(prog, ne, ns)`, `creerAutomate(prog, ne, ns)`). En Ladder : un réseau sans sortie, une ligne reliée à rien.

**Fenêtre du programme** (`programme.js`) : « La consigne » (ouverte d'office quand le programme est vide), par où commencer quand il est vide, double-clic sur l'automate, carte « Programme » en haut des réglages.

**La place des étiquettes** (`symboles.js`, `ranger(s, net)`)

- Chaque symbole propose une place pour son repère, ses valeurs et ses numéros de bornes. `ranger` regarde si un fil, un autre symbole ou une autre étiquette y passe déjà et, si oui, cherche la place libre la plus proche ; ce que rien ne gêne ne bouge pas. Un repère et ses valeurs bougent ensemble ; une valeur ne passe jamais seule de l'autre côté du symbole.
- Calculé une fois par netlist, sur le schéma au repos : en simulation, rien ne saute. Environ 1 ms pour un schéma d'élève, 7 ms pour le Ciné 3S (135 appareils).
- `texteSvg(t, r, dec)` pose les textes, pour la feuille, le dossier, l'export et la page « En direct » du professeur. Un texte écrit dans le corps de son symbole n'a plus de liseré (il mangeait le bord).
- Repérage du folio (`folio.js`, `placer`) : même principe pour les numéros de fils (ils glissent le long du fil ; un numéro déjà écrit ailleurs sur l'équipotentielle est omis s'il ne tient pas) et pour les renvois.

**Dossier** (`dossier.js`, `decouper`) : les bords des folios tombent entre deux appareils et entre deux étiquettes, plus forcément entre deux colonnes ; une feuille haute est coupée tranche par tranche. Le Ciné 3S passe de 12 folios dont plusieurs appareils coupés à 14 folios sans aucune coupe. Nomenclature : la fonction écrite dans « Nom » (« marche », « réarmement »…), la grandeur du transmetteur (pression, niveau, température).

**Exemples redessinés, mêmes liaisons** : arrêt d'urgence sur module de sécurité, station SPBE-C, Ciné 3S (chauffage, chaîne de sécurité), compensation, four, monte-charge du labo.

**Le dessin d'un GRAFCET** (`programme.js`)

- `grafcetRange(P)` range la structure : une séquence descend, un choix (OU) ou un départ simultané (ET) ouvre des colonnes, une reprise remonte à gauche. Une transition qui couperait un trait est « coupée » : elle finit par une flèche « vers X0 », et l'étape visée porte « de (4) ». `svgGrafcet(P, api)` dessine en deux passes, jusqu'à ce que les hauteurs ne bougent plus ; `recept2` coupe une réceptivité longue entre deux termes (trois lignes au plus).
- Tout GRAFCET se dessine, même à moitié écrit : une étape inconnue est notée en rouge, une transition sans étape avant est listée en bas.
- Pendant la simulation, `liveSuivre` amène l'étape qui vient de s'activer sous les yeux, sauf si l'élève a fait défiler lui-même il y a moins de six secondes.

**Texte structuré** (`automate.js`) : `FR_ST`, `SIGNE_ST` (mots français, signes booléens), `sorteEx` et `condition` (un nombre pris pour un bit, et l'inverse), chaque faute dite une seule fois. `pourquoiPas(nom)` : la raison d'un mnémonique refusé. Un commentaire garde ses « < » et « > » : il doit toujours passer par `esc()` à l'affichage.

**Messages de câblage** (`moteur.js`, `messages`) : borne COM en l'air, commun d'une sortie en l'air alors qu'elle est à 1, entrée reliée au 0 V. Aucun exemple complet ne les déclenche.

**Le message sur la feuille** (`majAlerte` dans `editeur.js`, `#sc-alerte`) : l'erreur la plus grave de `etat().messages` (à défaut, l'alerte), affichée si elle dure plus de 330 ms. Masquée par sa croix, elle revient si le message change, ou si on remplace un fusible ou réarme un relais et que le défaut est toujours là. Toujours vide en dépannage et en mise en service : le message dirait la réponse. `carteExemple` : l'explication d'un exemple, tant que `doc.exemple` est là.

**Le schéma de l'élève ne se perd plus** (`editeur.js`). Avant, l'atelier qui s'ouvrait sur un défi ou un dépannage enregistrait d'abord sa feuille encore vide : le schéma libre de l'élève était effacé, sans copie.

- `pret` : rien n'est enregistré tant qu'aucun schéma n'est arrivé sur la feuille.
- `proteger(neuf)`, appelé par `chargerSchema` : le schéma libre qui va être remplacé (exemple, lien, fichier, feuille neuve, schéma d'un élève ouvert par le professeur) passe dans « Mes schémas ». Un exemple qu'on n'a pas touché n'est pas copié. Tout ce qui pose un schéma sur la feuille doit passer par `chargerSchema`.
- `ajouterCopie` : douze copies automatiques au plus ; un schéma enregistré par l'élève n'est jamais effacé pour faire de la place (avant, le trente et unième effaçait le premier).
- Navigateur plein : les copies automatiques partent d'abord, puis un message le dit.
- Deux onglets ouverts sur l'atelier : `ecrit` dit ce que cet onglet a enregistré en dernier ; si la mémoire a changé depuis, le schéma de l'autre onglet est gardé, et fermer un vieil onglet n'écrit rien (`rienDeNeuf`).
- Sur un ordinateur de la salle, chaque élève connecté retrouve sa feuille et ses schémas.
- `avantDePartir` : la page fermée ou rechargée en pleine saisie garde la case du programme en cours (au téléphone, aussi quand on change d'application). Un lien `#exemple=` s'efface de l'adresse une fois ouvert : une page rechargée garde ce que l'élève a changé.

L'atelier multiphysique a la même protection (`proteger` dans `multi/editeur.js`). Contrôle : `python3 outils/essais/memoire.py`.

**Petits écrans** (`editeur.js`)

- `bulleLecture` : la question, la réponse et « Question suivante » dans la bulle, au-dessus de la feuille ; le panneau du bas ne s'ouvre qu'à la fin, pour la note.
- `ajusterVue` descend jusqu'à 12 % : « Tout voir » montre tout, même le Ciné 3S sur un téléphone. Les cadres rouge et vert gardent leur épaisseur à toutes les échelles.
- `SchemasMachine.pourMesurer(oui)` réduit la machine le temps d'une mesure ; `feuilleDAbord` ferme le panneau du bas quand on prend un appareil de mesure.

**Contrôles** (dossier `outils/essais`, le site est servi par les scripts)

- `node outils/essais/automate.js [graine] [nombre]` : des programmes au hasard (Ladder, logigramme, texte structuré) joués par l'automate du site et par un second interprète, instant par instant ; puis les fautes de texte structuré et leur explication.
- `python3 outils/essais/schemas-dessins.py` : les étiquettes des 106 feuilles, 600 GRAFCET au hasard (rien ne se touche, et chaque transition relue en suivant les traits relie les bonnes étapes), 48 états forcés des machines en grand. `feuilles`, `grafcet` ou `machines` pour une seule partie.
- `python3 outils/essais/singe.py programme exemple=tri-surveille 3 900` : un « singe » qui clique et tape au hasard, dans la fenêtre du programme ou sur n'importe quelle page du site ; il donne les derniers gestes avant une erreur.
- `python3 outils/essais/barres.py` : les barres de défilement de Windows, que les navigateurs des essais cachent d'habitude (elles prennent 15 pixels) ; il dit où une barre horizontale naît pour rien.
- `python3 outils/essais/memoire.py` : un « singe » remplit les pages d'une classe, puis chaque page est rouverte sans rien toucher ; il dit quel rangement du navigateur a disparu ou s'est vidé.
- Les solutions des défis d'automate ne sont pas dans ce dossier : il est public.

## Essais du 24 décembre 2026 : liens, « Schéma à compléter », impression

- **Tout réglage d'un symbole se déclare dans `TYPES[type].p`** (`modele.js`). `valider` jette ce qu'il ne connaît pas : le réglage `baes` d'une salle marchait à l'écran et disparaissait dans un lien ou un fichier.
- `LONGS` (`modele.js`) : la longueur gardée pour chaque texte (16 caractères, sauf ceux de la liste). Les listes d'une salle ou d'une serre (« chauffage », « éclairage »…) étaient coupées. `FROID` : les réglages de température qui peuvent être négatifs.
- **« Schéma à compléter »** (`essaiAuto` dans `moteur.js`) essaie d'abord le schéma juste, pour savoir quoi vérifier. Il lit maintenant un télérupteur (sa position), un bloc de secours (allumé ou au repos), un brûleur (flamme ou défaut) comme `constat()` les dit, et regarde encore une fois quand la rampe d'un variateur est finie. Un nouvel appareil dont l'état change ce que l'élève voit s'ajoute aux deux endroits.
- **Imprimer** : Ctrl + P imprime la feuille ouverte (`beforeprint` dans `editeur.js`). `svgFeuille(L)` rend le dessin tout de suite, `svgExport` y ajoute les polices.
- Un fichier qui n'est pas un schéma, ou abîmé, reçoit une phrase claire.
- Contrôle : `node outils/essais/schemas-liens.js` (tous les réglages de tous les symboles, aller et retour par un lien ; chaque exemple donné comme schéma à compléter).

## Les machines du labo en vraie 3D (27 décembre 2026)

Demande d'Olivier, avec Usine 3D (« s'inspirer de Factory I/O ») : « Mes machines en 3D : barrière, monte-charge, silo, station de pompage, les mêmes, en vraie 3D ».

- `machine3d.js` : un modèle par machine (`MODELES` : `barriere`, `montecharge`, `silo`, `spbe`, `station`), bâti sur le moteur d'image d'Usine 3D (`../usine/image3d.js`). Les places viennent du dessin de `machine.js`, donc des vraies machines du labo.
- **Rien n'est calculé en 3D.** `maj(e, E)` lit l'état de la simulation, comme le dessin. Le dessin reste derrière, caché : il écrit la phrase d'état, il reçoit les clics (`clic(sélecteur)`), et il reprend la place si le navigateur n'a pas la 3D, si l'ordinateur ne suit pas (moins de onze images par seconde, une fois tout baissé : `tropLent`), ou d'un bouton (« Dessin » ; le choix est gardé dans `schemas:vue3d`).
- Ce qu'on touche en 3D : la borne du badge, les boutons d'étage, la porte de la machinerie et le volant, la remorque, les vannes V1 à V3.
- **En grand** (`agrandir` dans `machine.js`) : la machine et son armoire prennent toute la feuille, tout l'écran sur un téléphone. Échap pour revenir.
- Étiquettes (`etq`) : à côté de ce qu'elles nomment, reliées par un trait ; elles se poussent pour ne pas se couvrir. `n: 2` : seulement quand l'image fait 640 pixels de large.
- Une machine de plus en 3D : un modèle dans `MODELES`, son type dans `EN3D` (`machine.js`). Une étiquette à pastille (`pt: 1`) porte le repère du schéma, pour que le contrôle la compare au dessin.
- **Le conducteur** (`moteur.js`, `REAC_V`) : une voiture arrêtée au pied de la lisse démarre 0,8 s après qu'elle est levée. Avant, elle partait dès 90 %, et le feu vert ne durait que deux dixièmes de seconde.
- Contrôle : `python3 outils/essais/machines3d.py` (chaque chose à toucher, puis soixante commandes au hasard par machine : capteurs, portes, vannes, pompes et lampes comparés au dessin).
