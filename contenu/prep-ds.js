/* =====================================================================
   PRÉPARATION DES DS — le parcours en étapes de chaque DS, à modifier ICI directement sur GitHub
   (contenu/prep-ds.js), sans rien regénérer. Lu par le tableau de bord (index.html) et par la page
   d'entraînement (entrainements/bac-si.html).

   Pour chaque DS (clé « ds02 », « ds03 », « ds04 »…), trois étapes, puis le DS blanc quand il existe (contenu/ds-blancs.js) :
     1. Les briques  · niveau 1 : reconnaître, lire, nommer, calculer une grandeur simple
     2. Les calculs  · niveau 2 : appliquer une formule sur un mécanisme
     3. Les chaînes  · niveau 3 : résoudre jusqu'au bout et conclure, comme au DS
   Une étape est validée à 16/20 (on part de 20, −2 par erreur) et ouvre la suivante. Essais illimités, autres
   valeurs à chaque essai, jusqu'à 6 h le jour du DS.

   Chaque étape tire ses questions dans des blocs, dans l'ordre des blocs :
     { k: "réservoir", l: niveau, g: [numéros de générateurs], n: combien en tirer }
   Les numéros sont ceux des séries (« N2 g5 » dans l'analyse des DS = l: 2, g: 5) ; la liste g ne retient que les
   générateurs proches du DS. Un générateur donne une question, parfois deux liées (même situation).
   q : nombre de questions annoncé à l'élève (≈, le nombre exact dépend des générateurs tirés).
   Un DS absent d'ici a quand même ses trois étapes : elles tirent dans tous les générateurs des notions du DS.
   ===================================================================== */
window.SIP_PREP = {
  /* DS 02 · chariot de mise à l'eau : bilan des actions, PFS sur une pente, moments, adhérence et cône */
  ds02: {
    etapes: [
      { t: "Les briques", d: "reconnaître et nommer : actions extérieures, appui sans frottement, bras de levier, pente, loi de Coulomb", q: 9, blocs: [
        { k: "meca-actions", l: 1, g: [0, 2, 3, 4, 7, 8, 9, 11, 13], n: 3 },
        { k: "meca-statique", l: 1, g: [2, 5, 8, 10, 11], n: 2 },
        { k: "meca-frottement#1", l: 1, g: [0, 2, 3, 4, 5, 8], n: 1 },
        { k: "meca-frottement#2", l: 1, g: [0, 1, 2, 3, 7], n: 1 },
        { k: "meca-frottement#3", l: 1, g: [3, 7, 8, 9], n: 1 } ] },
      { t: "Les calculs", d: "appliquer : moment avec son signe, projections sur une pente, N puis T, T/N comparé à f", q: 11, blocs: [
        { k: "meca-actions", l: 2, g: [0, 1, 4, 5, 8, 9, 10, 12], n: 2 },
        { k: "meca-statique", l: 2, g: [0, 5, 6], n: 1 },
        { k: "meca-frottement#1", l: 2, g: [0, 2, 7, 9], n: 1 },
        { k: "meca-frottement#2", l: 2, g: [0, 1, 2, 5, 8, 9], n: 2 },
        { k: "meca-frottement#3", l: 2, g: [1, 2, 7, 10], n: 1 } ] },
      { t: "Les chaînes", d: "résoudre et conclure, comme au DS : moment statique puis résultante, exigence satisfaite ou non, adhérence sur deux états de sol", q: 11, blocs: [
        { k: "meca-actions", l: 3, g: [1, 3, 4, 7, 9], n: 1 },
        { k: "meca-statique", l: 3, g: [0, 1, 2, 7, 9], n: 2 },
        { k: "meca-frottement#1", l: 3, g: [0, 1, 6, 9], n: 1 },
        { k: "meca-frottement#2", l: 3, g: [0, 1, 2, 7, 8, 9], n: 1 },
        { k: "meca-frottement#3", l: 3, g: [0, 4, 8], n: 1 } ] }
    ]
  },
  /* DS 03 · station météo : lire et compléter un programme, coder l'information, moment du vent sur un mât */
  ds03: {
    etapes: [
      { t: "Les briques", d: "lire un programme court, //, range, booléens ; binaire, hexadécimal, nombre de valeurs ; poids, bras de levier, couple", q: 8, blocs: [
        { k: "info-programmation", l: 1, g: [0, 1, 2, 3, 6, 7, 8, 9], n: 3 },
        { k: "info-codage", l: 1, g: [0, 1, 2, 3, 4, 6, 13], n: 3 },
        { k: "meca-actions", l: 1, g: [0, 7, 8, 9], n: 2 } ] },
      { t: "Les calculs", d: "faire tourner une boucle à la main, compter, chercher un maximum ; décoder une trame, dimensionner en bits et en octets ; force de pression et moment à la hauteur h", q: 9, blocs: [
        { k: "info-programmation", l: 2, g: [0, 1, 2, 3, 8, 9, 11, 12, 13], n: 3 },
        { k: "info-codage", l: 2, g: [0, 3, 4, 8, 12], n: 2 },
        { k: "meca-actions", l: 2, g: [0, 8, 12], n: 2 } ] },
      { t: "Les chaînes", d: "compléter les trous d'un programme d'après l'algorigramme, suivre un état ; trame complète et exigence ; exigence de couple ou de moment", q: 9, blocs: [
        { k: "info-programmation", l: 3, g: [0, 3, 4, 7, 10, 11], n: 3 },
        { k: "info-codage", l: 3, g: [0, 4, 9, 10, 13, 14], n: 2 },
        { k: "meca-actions", l: 3, g: [4, 9], n: 1 } ] }
    ]
  },
  /* DS 04 · mouvement et transmission : chaîne de puissance, courbe de vitesse, schéma des forces, conclusion rédigée.
     Les trois notions sont réécrites (documents à lire, comme à l'écrit) : au niveau 3, un générateur donne une étude
     de quatre questions qui finit par une conclusion à rédiger. */
  ds04: {
    etapes: [
      { t: "Les briques", d: "lire une chaîne de puissance, une courbe de vitesse, un schéma des forces ; reconnaître un mouvement ; rapport de transmission, vitesse angulaire, poids ; reconnaître une conclusion complète", q: 10, blocs: [
        { k: "meca-transmission", l: 1, g: [0, 1, 2, 3, 4, 5, 6], n: 3 },
        { k: "meca-cinematique", l: 1, g: [0, 1, 2, 3, 4, 5, 6], n: 1 },
        { k: "meca-cinematique", l: 1, g: [9, 10, 11, 12, 13, 14], n: 2 },
        { k: "phy-newton", l: 1, g: [0, 1, 3, 4], n: 1 },
        { k: "phy-newton", l: 1, g: [8, 9, 10, 11, 12], n: 2 } ] },
      { t: "Les calculs", d: "enchaîner deux calculs : vitesse d'un véhicule, couple à la roue, pente et aire d'une courbe de vitesse, somme des forces et accélération ; compléter une phrase de conclusion", q: 13, blocs: [
        { k: "meca-transmission", l: 2, g: [0, 1, 2, 3, 4, 5], n: 2 },
        { k: "meca-cinematique", l: 2, g: [0, 1, 2, 3, 4, 5], n: 2 },
        { k: "phy-newton", l: 2, g: [0, 1, 2, 3, 4, 5], n: 2 } ] },
      { t: "Les chaînes", d: "une étude complète par notion, comme au DS : relever, calculer, puis rédiger la conclusion sur l'exigence", q: 12, blocs: [
        { k: "meca-transmission", l: 3, g: [0, 1, 2, 3], n: 1 },
        { k: "meca-cinematique", l: 3, g: [0, 1, 2, 3], n: 1 },
        { k: "phy-newton", l: 3, g: [0, 1, 2, 3], n: 1 } ] }
    ]
  },
  /* DS 05 · puissance, rendement et chaleur : P = C·ω et P = U·I, énergie lue sur une courbe, batterie ; rendement global,
     puissance absorbée, pertes ; Q = m·c·ΔT, fusion, résistance thermique et flux ; conclusion sur une exigence. */
  ds05: {
    etapes: [
      { t: "Les briques", d: "une formule à la fois : puissance, énergie, rendement, pertes, chaleur, résistance d'une paroi", q: 10, blocs: [
        { k: "ener-puissance", l: 1, g: [0, 1, 2, 3, 4, 5, 8, 10], n: 3 },
        { k: "ener-rendement", l: 1, g: [0, 1, 2, 4, 5, 7, 9, 10], n: 3 },
        { k: "phy-thermo", l: 1, g: [0, 1, 2, 3, 4, 6, 7, 10, 11], n: 4 } ] },
      { t: "Les calculs", d: "deux calculs à enchaîner : puissance puis courant, batterie puis autonomie, flux et pertes, énergie puis durée de chauffe", q: 12, blocs: [
        { k: "ener-puissance", l: 2, g: [1, 2, 5, 6, 7, 11], n: 2 },
        { k: "ener-rendement", l: 2, g: [0, 1, 2, 3, 5, 11], n: 2 },
        { k: "phy-thermo", l: 2, g: [0, 3, 4, 5, 6, 8], n: 3 } ] },
      { t: "Les chaînes", d: "jusqu'à la conclusion, comme au DS : autonomie, constituant à remplacer, chauffe avec changement d'état", q: 12, blocs: [
        { k: "ener-puissance", l: 3, g: [1, 4, 5, 7], n: 1 },
        { k: "ener-rendement", l: 3, g: [0, 1, 3, 7], n: 2 },
        { k: "phy-thermo", l: 3, g: [0, 2, 4, 9, 10, 11], n: 2 } ] }
    ]
  },
  /* DS 01 et DS 06 à DS 14 : écrits pendant les vacances de décembre 2026, d'après les notions du planning. Quand le sujet d'un DS
     est prêt, garder dans g les générateurs qui lui ressemblent, comme pour les DS 02 à 05. */
  /* DS 01 · système, exigences et constituants : diagramme des exigences, chaîne de puissance et chaîne d'information, conclusion sur une exigence */
  ds01: {
    etapes: [
      { t: "Les briques", d: "lire un diagramme des exigences (identifiant, valeur, relations), dire la fonction d'un constituant, suivre la chaîne de puissance et la chaîne d'information", q: 10, blocs: [
        { k: "ana-exigences", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12], n: 5 },
        { k: "ana-structure", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], n: 5 } ] },
      { t: "Les calculs", d: "convertir puis comparer à l'exigence ; trouver le constituant manquant, la nature d'un flux, le rendement d'une chaîne", q: 10, blocs: [
        { k: "ana-exigences", l: 2, g: [1, 2, 3, 4, 5, 6, 8, 9, 11], n: 3 },
        { k: "ana-structure", l: 2, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12], n: 4 } ] },
      { t: "Les chaînes", d: "calculer une performance et conclure sur l'exigence ; corriger une chaîne, justifier le choix d'un constituant", q: 11, blocs: [
        { k: "ana-exigences", l: 3, g: [0, 1, 2, 3, 6, 7, 8, 10], n: 2 },
        { k: "ana-structure", l: 3, g: [0, 1, 2, 3, 5, 6, 8, 10, 11], n: 3 } ] }
    ]
  },
  /* DS 06 · batterie, moteur, énergie mécanique : énergie stockée et autonomie, modèle du moteur à courant continu, travail et conservation de l'énergie */
  ds06: {
    etapes: [
      { t: "Les briques", d: "une formule à la fois : énergie d'une batterie, cellules en série et en parallèle ; tension, courant et couple d'un moteur ; énergie cinétique, énergie potentielle, travail d'une force", q: 10, blocs: [
        { k: "ener-stockage", l: 1, g: [0, 1, 2, 3, 4, 5, 9, 11, 12], n: 3 },
        { k: "ener-moteur", l: 1, g: [0, 1, 2, 3, 5, 7, 8, 12, 13], n: 4 },
        { k: "phy-energie-meca", l: 1, g: [1, 3, 4, 5, 7, 8, 9, 10, 11], n: 3 } ] },
      { t: "Les calculs", d: "deux calculs à enchaîner : énergie puis durée de recharge, f.é.m. puis vitesse, courant puis tension, travail puis vitesse", q: 12, blocs: [
        { k: "ener-stockage", l: 2, g: [0, 1, 2, 3, 4, 8, 10], n: 2 },
        { k: "ener-moteur", l: 2, g: [0, 1, 2, 4, 7, 8, 10], n: 2 },
        { k: "phy-energie-meca", l: 2, g: [0, 2, 3, 4, 6, 7, 8], n: 2 } ] },
      { t: "Les chaînes", d: "jusqu'à la conclusion, comme au DS : batterie à choisir, moteur à valider, distance de freinage, exigence satisfaite ou non", q: 12, blocs: [
        { k: "ener-stockage", l: 3, g: [0, 1, 2, 7, 8, 11], n: 2 },
        { k: "ener-moteur", l: 3, g: [0, 1, 3, 4, 10], n: 1 },
        { k: "phy-energie-meca", l: 3, g: [1, 2, 3, 5, 6, 8], n: 2 } ] }
    ]
  },
  /* DS 07 · modèle, mesures, écarts : lire une simulation, traiter une série de mesures, écart relatif, valider ou recaler un modèle */
  ds07: {
    etapes: [
      { t: "Les briques", d: "lire une courbe simulée et une série de mesures, calculer un écart relatif, reconnaître une performance attendue, mesurée ou simulée", q: 10, blocs: [
        { k: "simu-modele", l: 1, g: [0, 1, 2, 3, 4, 5, 8, 9, 10], n: 3 },
        { k: "phy-mesure", l: 1, g: [0, 1, 2, 3, 5, 6, 9, 10, 11], n: 3 },
        { k: "ana-ecarts", l: 1, g: [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11], n: 4 } ] },
      { t: "Les calculs", d: "moyenne et incertitude-type, écart entre modèle et essais, paramètre à recaler, performance à comparer à l'exigence", q: 10, blocs: [
        { k: "simu-modele", l: 2, g: [0, 2, 4, 5, 8, 11], n: 2 },
        { k: "phy-mesure", l: 2, g: [0, 1, 2, 3, 4, 10], n: 2 },
        { k: "ana-ecarts", l: 2, g: [0, 1, 3, 4, 5, 7, 9, 10], n: 2 } ] },
      { t: "Les chaînes", d: "valider ou non un modèle, trouver la cause d'un écart, conclure sur l'exigence, comme au DS", q: 12, blocs: [
        { k: "simu-modele", l: 3, g: [0, 1, 3, 4, 7, 9], n: 2 },
        { k: "phy-mesure", l: 3, g: [0, 2, 4, 7, 9], n: 1 },
        { k: "ana-ecarts", l: 3, g: [0, 1, 4, 8, 10, 11], n: 2 } ] }
    ]
  },
  /* DS 08 · numérisation, ondes, réseaux : quantum et code d'un CAN, célérité et niveau sonore, trames et adresses */
  ds08: {
    etapes: [
      { t: "Les briques", d: "quantum et code N d'un CAN ; célérité, longueur d'onde, niveau sonore ; durée d'un bit, adresse d'un réseau", q: 10, blocs: [
        { k: "info-numerisation", l: 1, g: [0, 1, 2, 3, 4, 6, 7, 8, 9], n: 3 },
        { k: "phy-ondes", l: 1, g: [0, 1, 2, 3, 6, 7, 8, 9, 10, 11], n: 4 },
        { k: "info-transmission", l: 1, g: [0, 1, 2, 4, 6, 7, 8, 10], n: 3 } ] },
      { t: "Les calculs", d: "de la grandeur mesurée au code N, et retour ; retard et longueur d'onde lus sur un écran ; durée et efficacité d'une trame", q: 10, blocs: [
        { k: "info-numerisation", l: 2, g: [0, 1, 2, 3, 4, 5, 11], n: 2 },
        { k: "phy-ondes", l: 2, g: [0, 1, 2, 4, 6, 7, 9, 10], n: 2 },
        { k: "info-transmission", l: 2, g: [0, 1, 2, 5, 6, 9], n: 2 } ] },
      { t: "Les chaînes", d: "choisir un convertisseur, respecter un niveau sonore, une durée ou un débit, et conclure", q: 13, blocs: [
        { k: "info-numerisation", l: 3, g: [1, 2, 3, 6, 7, 9], n: 2 },
        { k: "phy-ondes", l: 3, g: [0, 1, 2, 3, 4, 9], n: 1 },
        { k: "info-transmission", l: 3, g: [0, 1, 2, 3, 4], n: 2 } ] }
    ]
  },
  /* DS 09 · dynamique et gravitation : effort et couple au démarrage, freinage ; champ de gravitation, vitesse et période d'un satellite */
  ds09: {
    etapes: [
      { t: "Les briques", d: "accélération, effort sur une pente, couple au démarrage d'un rotor ; force et champ de gravitation, vitesse sur une orbite", q: 10, blocs: [
        { k: "meca-dynamique", l: 1, g: [0, 2, 3, 4, 5, 6, 8, 9, 10], n: 5 },
        { k: "phy-gravitation", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 8, 10], n: 5 } ] },
      { t: "Les calculs", d: "effort puis puissance, couple puis durée de démarrage ; altitude, vitesse puis période d'un satellite", q: 11, blocs: [
        { k: "meca-dynamique", l: 2, g: [0, 1, 2, 3, 4, 5, 6, 7, 8], n: 3 },
        { k: "phy-gravitation", l: 2, g: [0, 1, 2, 3, 5, 8, 11], n: 3 } ] },
      { t: "Les chaînes", d: "valider une motorisation, une distance d'arrêt ou un temps de démarrage ; choisir une orbite et conclure", q: 12, blocs: [
        { k: "meca-dynamique", l: 3, g: [0, 1, 2, 5, 6, 7], n: 2 },
        { k: "phy-gravitation", l: 3, g: [0, 1, 2, 3, 8, 10], n: 2 } ] }
    ]
  },
  /* DS 10 · systèmes asservis : lire une réponse indicielle, schéma-bloc et gain d'une boucle, choisir un correcteur */
  ds10: {
    etapes: [
      { t: "Les briques", d: "lire une réponse indicielle (valeur finale, dépassement, temps de réponse à 5 %), nommer les blocs d'une boucle, rôle de P, I et D", q: 10, blocs: [
        { k: "auto-performances", l: 1, g: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10], n: 4 },
        { k: "auto-schema-bloc", l: 1, g: [0, 1, 2, 3, 5, 6, 7, 8, 9], n: 3 },
        { k: "auto-correcteur", l: 1, g: [0, 2, 3, 4, 5, 7, 8, 9, 10], n: 3 } ] },
      { t: "Les calculs", d: "erreur statique et dépassement en %, gain et constante de temps d'une boucle fermée, réglage d'un correcteur, programme à lire", q: 12, blocs: [
        { k: "auto-performances", l: 2, g: [0, 1, 2, 3, 4, 8], n: 2 },
        { k: "auto-schema-bloc", l: 2, g: [0, 1, 2, 3, 4, 8], n: 2 },
        { k: "auto-correcteur", l: 2, g: [0, 1, 2, 3, 4, 7], n: 2 } ] },
      { t: "Les chaînes", d: "retenir le réglage qui respecte toutes les exigences, comparer P, PI et PID, conclure sur la précision et la rapidité", q: 13, blocs: [
        { k: "auto-performances", l: 3, g: [0, 1, 2, 7], n: 1 },
        { k: "auto-schema-bloc", l: 3, g: [0, 1, 2, 4, 6, 8], n: 2 },
        { k: "auto-correcteur", l: 3, g: [0, 1, 4, 6, 7, 11], n: 2 } ] }
    ]
  },
  /* DS 11 · liaisons et fluides : schéma cinématique, vis-écrou ; vérins, traînée et portance */
  ds11: {
    etapes: [
      { t: "Les briques", d: "reconnaître une liaison et ses mobilités, lire un graphe des liaisons ; pression, effort d'un vérin, débit, traînée et portance", q: 10, blocs: [
        { k: "meca-liaisons", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 8, 9, 11], n: 5 },
        { k: "meca-fluides", l: 1, g: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10], n: 5 } ] },
      { t: "Les calculs", d: "liaisons et classes d'équivalence d'un mécanisme, vitesse d'un écrou ; vérin en poussée ou en traction, vitesse de la tige, puissance contre la traînée", q: 10, blocs: [
        { k: "meca-liaisons", l: 2, g: [0, 1, 2, 3, 4, 5, 6, 8, 10], n: 3 },
        { k: "meca-fluides", l: 2, g: [0, 1, 2, 3, 4, 6, 7, 9, 10, 12], n: 4 } ] },
      { t: "Les chaînes", d: "durée de sortie d'une tige, vérin à choisir, vitesse maximale, effort du vent et moment au pied d'un mât, conclusion", q: 11, blocs: [
        { k: "meca-liaisons", l: 3, g: [2, 3, 5, 7, 8, 9], n: 2 },
        { k: "meca-fluides", l: 3, g: [0, 1, 3, 4, 6, 8, 10], n: 3 } ] }
    ]
  },
  /* DS 12 · circuits : loi des nœuds, loi des mailles, pont diviseur, capteurs résistifs */
  ds12: {
    etapes: [
      { t: "Les briques", d: "loi d'Ohm, loi des nœuds, loi des mailles, résistances en série et en parallèle, pont diviseur", q: 10, blocs: [
        { k: "ener-circuits", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n: 10 } ] },
      { t: "Les calculs", d: "résistance équivalente puis courant, capteur dans un pont diviseur, résistance d'une LED, puissance dissipée", q: 10, blocs: [
        { k: "ener-circuits", l: 2, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n: 5 } ] },
      { t: "Les chaînes", d: "choisir une résistance normalisée, retrouver la grandeur mesurée par un capteur, chute de tension d'un câble, et conclure", q: 12, blocs: [
        { k: "ener-circuits", l: 3, g: [0, 1, 2, 3, 4, 6, 7, 9, 10, 11, 12], n: 4 } ] }
    ]
  },
  /* DS 13 · séquences et états : diagramme d'états, diagramme de séquence, programme qui les traduit */
  ds13: {
    etapes: [
      { t: "Les briques", d: "lire un diagramme d'états (événement, garde, action, temporisation) et un diagramme de séquence", q: 10, blocs: [
        { k: "ana-comportement", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n: 10 } ] },
      { t: "Les calculs", d: "suivre une suite d'événements, calculer une durée, retrouver l'état affiché par un programme", q: 7, blocs: [
        { k: "ana-comportement", l: 2, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], n: 6 } ] },
      { t: "Les chaînes", d: "durée d'un cycle, défaut à corriger dans un programme, choix de deux seuils, conclusion sur l'exigence", q: 8, blocs: [
        { k: "ana-comportement", l: 3, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], n: 5 } ] }
    ]
  },
  /* DS 14 · sources d'énergie : panneaux photovoltaïques, éoliennes, hydrogène */
  ds14: {
    etapes: [
      { t: "Les briques", d: "puissance et énergie d'un panneau, puissance d'une éolienne, énergie du dihydrogène, facteur de charge", q: 10, blocs: [
        { k: "ener-sources", l: 1, g: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n: 10 } ] },
      { t: "Les calculs", d: "énergie d'une journée, nombre de panneaux, courbe de puissance d'une éolienne, chaîne hydrogène et son rendement", q: 12, blocs: [
        { k: "ener-sources", l: 2, g: [0, 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12], n: 6 } ] },
      { t: "Les chaînes", d: "dimensionner une installation d'atoll, comparer deux sources, vérifier l'annonce d'un fabricant, et conclure", q: 12, blocs: [
        { k: "ener-sources", l: 3, g: [0, 1, 2, 3, 4, 6, 7, 9, 10], n: 4 } ] }
    ]
  }
};
