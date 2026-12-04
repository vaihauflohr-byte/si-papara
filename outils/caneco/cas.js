/* =====================================================================
   Banc de comparaison avec Caneco BT : les cas de référence.
   Chaque cas recopie une vraie note de calcul Caneco BT (les données d'entrée et les résultats imprimés, tels
   quels, en texte : « 1,52 » veut dire 1,52 au centième près). Les noms des affaires sont retirés : il ne reste
   que les chiffres.
   Une étape part d'un point (la source, ou le bout d'une étape précédente, par son nom) et ajoute un câble :
     cable : { L (m), S (mm² par conducteur), n (conducteurs en parallèle par phase, et pour le neutre), ame (Cu, Al),
               SN (neutre), SPE, amePE, nPE (conducteur de protection), iso (PR, PVC) }
     ib, cos : pour la chute de tension du câble (triphasé) ; im (A) : le seuil magnétique haut de la protection,
     pour la longueur maximale protégée ; boucle : « nm » (Ik1 min, phase + neutre), « pm » (Ik2 min), « em » (If)
     attendu : ce que Caneco imprime, au bout du câble (Ik en kA, ΔU en %, Lmax en m)
   Pour ajouter un cas : recopier une note Caneco BT récente (FD C 15-500 de 2020) de la même façon, puis lancer
   node outils/caneco/banc.js
   ===================================================================== */
"use strict";
module.exports = [
  {
    id: "pv-50kva-tn",
    titre: "Petite centrale photovoltaïque : transformateur 50 kVA, schéma TN",
    note: "Caneco BT 2023.4.1, NF C 15-100 (2020-2021), FD C 15-500 (2020)",
    source: { sn: 50, ucc: 4, pcu: 620, scc: 500 }, neutre: "TN",
    bornes: { ik3: "1,795", ik2: "1,555", ik1: "1,797" },
    etapes: [
      { nom: "TGBT", depuis: "source", cable: { L: 10, S: 25 }, ib: 28.9, cos: 1,
        attendu: { ik3: "1,755", ik2: "1,52", ik1: "1,715", ik2min: "1,238", ik1min: "1,388", du: "0,12" } },
      { nom: "Tableau 2", depuis: "TGBT", cable: { L: 2, S: 25 }, ib: 28.9, cos: 1, im: 400, boucle: "em",
        attendu: { ik3: "1,747", ik2: "1,513", ik1: "1,698", ik2min: "1,231", ik1min: "1,37", if: "1,37", du: "0,02", lmax: "225,58" } },
      { nom: "Onduleur", depuis: "Tableau 2", cable: { L: 10, S: 25 }, ib: 28.9, cos: 1, im: 400, boucle: "em",
        attendu: { ik2min: "1,193", ik1min: "1,281", if: "1,281", du: "0,12", lmax: "223,58" } },
    ],
  },
  {
    id: "pv-630kva-tt",
    titre: "Centrale photovoltaïque : transformateur 630 kVA, schéma TT, câbles en parallèle",
    note: "Caneco BT 2023.4.1, NF C 15-100 (2020-2021), FD C 15-500 (2020)",
    source: { sn: 630, ucc: 4, pcu: 7812, scc: 500 }, neutre: "TT",
    bornes: { ik3: "21,938", ik2: "18,999", ik1: "22,181" },
    etapes: [
      // 4 × (4 × (1 × 185)) aluminium + PE cuivre 185, disjoncteur Isd 10 000 A (tolérance 10 %)
      { nom: "AGBT", depuis: "source", cable: { L: 3, S: 185, n: 4, ame: "Al", SPE: 185, amePE: "Cu" }, ib: 909.3, cos: 1, im: 11000, boucle: "nm",
        attendu: { ik3: "21,762", ik2: "18,847", ik1: "21,821", ik2min: "15,452", ik1min: "17,856", du: "0,06", lmax: "86,54" } },
      // 4 × (4 × (1 × 240)) cuivre + PE 70, 80 m, Isd 1500 A (tolérance 10 %)
      { nom: "Armoire", depuis: "AGBT", cable: { L: 80, S: 240, n: 4, SPE: 70 }, ib: 577.4, cos: 1, im: 1650, boucle: "nm",
        attendu: { ik3: "18,532", ik2: "16,049", ik1: "16,102", ik2min: "12,99", ik1min: "12,847", du: "0,49", lmax: "1824,84" } },
      // 4 × (2 × (1 × 240)) cuivre + PE 120, 90 m, Isd 5040 A (tolérance 20 %)
      { nom: "TGPV", depuis: "Armoire", cable: { L: 90, S: 240, n: 2, SPE: 120 }, ib: 577.4, cos: 1, im: 6048, boucle: "nm",
        attendu: { ik3: "13,773", ik2: "11,928", ik1: "9,976", ik2min: "9,41", ik1min: "7,668", du: "1,11", lmax: "148,33" } },
      // 5G10, 10 m, disjoncteur modulaire courbe C 63 A (seuil haut 9,6 In = 604,8 A)
      { nom: "Batterie", depuis: "TGPV", cable: { L: 10, S: 10 }, ib: 46.9, cos: 0.8, im: 604.8, boucle: "nm",
        attendu: { ik3: "7,917", ik2: "6,857", ik1: "4,556", ik2min: "4,758", ik1min: "3,055", du: "0,4", lmax: "68,69" } },
    ],
  },
];
// les courants admissibles que Caneco imprime pour des câbles U1000 R2V sur chemin de câbles perforé (pose 13 :
// lettre E, PR, 3 conducteurs chargés) ; Caneco les calcule par une formule, le site les lit dans le tableau de la
// NF C 15-100 : on accepte 1 % d'écart
module.exports.IZ = [{ S: 10, iz: 74.7 }, { S: 25, iz: 127.4 }, { S: 50, iz: 191.8 }];
