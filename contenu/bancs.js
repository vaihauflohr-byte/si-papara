/* SI Papara — les bancs d'essai de Terminale (page entrainements/banc-essai.html), pour les tableaux de bord et l'espace prof.
   Le contenu d'un banc est dans entrainements/banc/<id>.js. Ici, juste de quoi y mener :
   ds : le DS qu'il prépare (il apparaît alors sous les notions de ce DS) ; comp : les compétences du programme qu'il travaille. */
window.SIP = window.SIP || {};
SIP.BANCS_ESSAI = [
  { id: "treuil", module: "banc-treuil", titre: "Le treuil du hangar à va'a", ds: "DS 05", page: "entrainements/banc-essai.html",
    quoi: "Mesure la puissance et le rendement d'un treuil, compare à la simulation, conclus.", comp: ["A12", "A13", "A11", "E1", "E2", "E7", "E8", "C2"] }
];
