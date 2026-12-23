/* SI Papara — modèle multiphysique : l'ouverture de la page (22 décembre 2026)
     multiphysique.html                    la feuille en cours
     multiphysique.html#modele=robot       un modèle tout prêt, déjà simulé
     multiphysique.html#mission=robot      une mission
     multiphysique.html#missions           la liste des missions */
(function (SIP) {
"use strict";
const MP = SIP.MP, E = MP.E, $ = (q) => document.querySelector(q);
E.M = MP.vide(); MP.brancherFeuille(); MP.brancherPanneau(); MP.brancherCourbes(); MP.onglet("pal");
const s = SIP.session && SIP.session.get ? SIP.session.get() : null; if (s) $("#mp-qui").textContent = s.nom;
function ouvrir() {
  const f = $("#mp-fen"); if (f && f.open) f.close();
  const h = decodeURIComponent(location.hash.slice(1)), [k, v] = h.split("="), m = k === "modele" && MP.MODELES.find((x) => x.id === v);
  if (m) { if (MP.quitterMission) MP.quitterMission(1); MP.poserModele(Object.assign({ titre: m.titre }, m.M), { traces: (m.traces || []).map((q) => ({ k: q })) }); MP.lancer(); if (E.garde) MP.dire("Ton modèle d'avant est dans « Fichier », « Mes modèles ».", ""); return; }
  if (k === "mission" && MP.ouvrirMission && MP.ouvrirMission(v)) return;
  const d = MP.memoire(); MP.poserModele(d.cours && d.cours.M ? d.cours.M : {}, { traces: d.cours && d.cours.traces }); if (k === "missions" && MP.fenMissions) MP.fenMissions();
}
window.addEventListener("hashchange", ouvrir); ouvrir();
})(window.SIP);
