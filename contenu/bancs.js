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
    quoi: "Roue, engrenage, virage : trace la vitesse d'un point, le site vérifie tes flèches.", notions: ["meca-cinematique", "meca-transmission", "phy-newton"], comp: ["M7", "M13"] },
  // les missions du modèle multiphysique (entrainements/multi/missions.js) ; sans ds : elles comptent, mais ne s'ajoutent pas à la page d'un DS
  { module: "multi-robot", titre: "Modèle multiphysique : le robot du cours", bouton: "Simule le robot", ds: "DS 07", page: "entrainements/multiphysique.html#mission=robot", image: "multi",
    quoi: "Règle le modèle avec la documentation, simule, choisis le réducteur, compare aux essais.", notions: ["simu-modele"], comp: ["E7", "M3", "A12", "A13"] },
  { module: "multi-pieges", titre: "Modèle multiphysique : le modèle qui délire", bouton: "Trouve les erreurs", page: "entrainements/multiphysique.html#mission=pieges", image: "multi", quoi: "Trois valeurs dans la mauvaise unité.", notions: [], comp: ["E8", "A11"] },
  { module: "multi-treuil", titre: "Modèle multiphysique : recaler un modèle", bouton: "Recale un modèle", page: "entrainements/multiphysique.html#mission=treuil", image: "multi", quoi: "Règle le modèle du treuil sur les mesures.", notions: ["ana-ecarts"], comp: ["E8", "E6", "A12"] },
  { module: "multi-moteur", titre: "Modèle multiphysique : ton premier modèle", bouton: "Simule un moteur", page: "entrainements/multiphysique.html#mission=moteur", image: "multi", quoi: "Un moteur, son courant de démarrage, sa charge.", notions: ["ener-moteur"], comp: ["E7", "M3"] },
  { module: "multi-vaa", titre: "Modèle multiphysique : l'autonomie du va'a", bouton: "Simule l'autonomie", ds: "DS 06", page: "entrainements/multiphysique.html#mission=vaa", image: "multi",
    quoi: "Vitesse, puissance, autonomie, distance : de combien ralentir pour rentrer au motu ?", notions: ["ener-stockage"], comp: ["A2", "E7", "E6"] },
  { module: "multi-cuve", titre: "Modèle multiphysique : la cuve de monoï", bouton: "Chauffe la cuve", page: "entrainements/multiphysique.html#mission=cuve", image: "multi", quoi: "Isole la cuve, puis ajoute un thermostat.", notions: ["phy-thermo", "ener-thermique"], comp: ["E7", "E6", "A5"] },
  { module: "multi-vitesse", titre: "Modèle multiphysique : tenir une vitesse", bouton: "Règle la boucle", ds: "DS 10", page: "entrainements/multiphysique.html#mission=vitesse", image: "multi",
    quoi: "Mesure l'écart, monte le gain, ajoute l'intégrale : la boucle répond en direct.", notions: ["auto-correcteur", "auto-performances"], comp: ["A9", "M9", "E6"] },
  { module: "multi-panneau", titre: "Modèle multiphysique : le meilleur point d'un panneau", bouton: "Cherche le maximum", ds: "DS 14", page: "entrainements/multiphysique.html#mission=panneau", image: "multi",
    quoi: "Trouve la charge qui tire le plus d'un panneau, au soleil puis sous un nuage.", notions: ["ener-sources"], comp: ["A2", "E6"] }
];
