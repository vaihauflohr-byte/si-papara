/* =====================================================================
   SI Papara — pas de « : », de « ? » ou de « » » seul au début d'une ligne (22 décembre 2026)
   Les textes du site sont écrits avec des espaces ordinaires. À l'affichage, ce fichier met une espace insécable avant : ; ! ? » %,
   après «, entre un nombre et son unité (2 h, 35 mm², 230 V), entre les milliers (1 023) et dans « DS 05 », « niveau 2 », « n° 7 ».
   Il ne touche qu'aux textes affichés : jamais aux champs, aux boutons, aux programmes (code, pre), aux dessins (svg) ni aux
   animations des fiches (.anim : leurs missions retrouvent les boutons par leur texte). Les données et les notes ne changent pas.
   ===================================================================== */
(function () {
  "use strict";
  var NB = "\u00a0", SAUF = "svg,script,style,textarea,select,button,code,pre,kbd,samp,canvas,.anim,[contenteditable]";
  var UNITES = "h|min|s|ms|mm²|mm³|mm|cm²|cm³|cm|m²|m³|m\\/s|km\\/h|km|m|mg|kg|g|t|kWh|kW|kVA|kV|kHz|kJ|MJ|kN|kΩ|Wh|W|VA|V|mAh|mA|Ah|A|K\\/W|K|L|Hz|N·m|N|J|Pa|bars?|Ω|rad\\/s|tr\\/min|°C|°|€|F|pts?|q\\.";
  var REGLES = [
    [/« /g, "«" + NB],
    [/[ \n]+(?=[»:;!?%](?![\w/]))/g, NB],
    [new RegExp("(\\d) (?=(?:" + UNITES + ")(?![\\wÀ-ÿ]))", "g"), "$1" + NB],
    [/(\d) (?=\d{3}(?!\d))/g, "$1" + NB],
    [/(^|[\s(«\u00a0])(DS|n°|N°|niveau|Niveau|étape|Étape|partie|Partie|semaine|BTS) (?=\d)/g, "$1$2" + NB]
  ];
  function texte(n) {
    var t = n.nodeValue; if (!t || t.length < 2) return;
    var r = t; for (var i = 0; i < REGLES.length; i++) r = r.replace(REGLES[i][0], REGLES[i][1]);
    if (r !== t) n.nodeValue = r;
  }
  function passer(x) {
    if (x.nodeType === 3) { if (x.parentElement && !x.parentElement.closest(SAUF)) texte(x); return; }
    if (x.nodeType !== 1 || x.closest(SAUF)) return;
    var w = document.createTreeWalker(x, 5, { acceptNode: function (n) { return n.nodeType === 3 ? 1 : n.matches(SAUF) ? 2 : 3; } }), n;          // 1 : à voir, 2 : ni lui ni son contenu, 3 : son contenu
    while ((n = w.nextNode())) texte(n);
  }
  function demarrer() {
    passer(document.body);
    // changer un texte n'ajoute pas de nœud : l'observateur ne se relance pas lui-même
    new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) for (var A = L[i].addedNodes, j = 0; j < A.length; j++) passer(A[j]); }).observe(document.body, { childList: true, subtree: true });
  }
  if (!window.MutationObserver || !document.createTreeWalker || !Element.prototype.closest) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
