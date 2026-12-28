/* SI Papara — Usine 3D : l'ouverture de la page (27 décembre 2026)
     usine.html                  la dernière mission ouverte (ou la première)
     usine.html#mission=tri3     une mission
     usine.html#missions         la liste */
(function (SIP) {
"use strict";
const U = SIP.USINE; if (!U.brancher()) return;
function ouvrir() {
  U.fermer(); const h = decodeURIComponent(location.hash.slice(1)), [k, v] = h.split("=");
  if (U.ouvrirLien && U.ouvrirLien(k, v, h)) return; if (k === "mission" && U.choisirMission(v)) return;
  const d = U.memoire().derniere; U.choisirMission(d && U.mission(d) ? d : U.SCENES[0].missions[0].id); if (k === "missions") U.o_scenes();
}
window.addEventListener("hashchange", ouvrir); ouvrir(); U.envoyerReste();
window.SIP_USINE_PRET = true;
})(window.SIP);
