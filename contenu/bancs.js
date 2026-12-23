/* SI Papara — les bancs d'essai de Terminale (page entrainements/banc-essai.html), pour les tableaux de bord et l'espace prof.
   Le contenu d'un banc est dans entrainements/banc/<id>.js. Ici, juste de quoi y mener :
   ds : le DS qu'il prépare (il apparaît alors sous les notions de ce DS) ; comp : les compétences du programme qu'il travaille. */
window.SIP = window.SIP || {};
SIP.BANCS_ESSAI = [
  { id: "treuil", module: "banc-treuil", titre: "Le treuil du hangar à va'a", ds: "DS 05", page: "entrainements/banc-essai.html",
    quoi: "Mesure la puissance et le rendement d'un treuil, compare à la simulation, conclus.", comp: ["A12", "A13", "A11", "E1", "E2", "E7", "E8", "C2"] }
];

/* Les autres activités notées de Terminale, faites sur un dessin ou sur un modèle : elles comptent dans les compétences.
   ds : le DS qu'elles préparent ; notions : les fiches d'où un bouton y mène ; image : la vignette (assets/vignettes.js). */
SIP.ACTIVITES = [
  { module: "tracer-forces", titre: "À toi de tracer : les forces", bouton: "Trace les forces", ds: "DS 02", page: "entrainements/tracer.html#forces", image: "tracer",
    quoi: "Fais le bilan, puis trace chaque force sur le dessin : le site vérifie tes flèches.", notions: ["meca-actions", "meca-statique", "meca-frottement", "meca-fluides"], comp: ["M7", "M12"] },
  { module: "tracer-vitesses", titre: "À toi de tracer : les vitesses", bouton: "Trace les vitesses", ds: "DS 04", page: "entrainements/tracer.html#vitesses", image: "tracer",
    quoi: "Roue, engrenage, virage : trace la vitesse d'un point, le site vérifie tes flèches.", notions: ["meca-cinematique", "meca-transmission", "phy-newton"], comp: ["M7", "M13"] }
];
