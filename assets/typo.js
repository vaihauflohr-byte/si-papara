/* =====================================================================
   SI Papara — pas de « : », de « ? » ou de « » » seul au début d'une ligne (22 décembre 2026)
   Les textes du site sont écrits avec des espaces ordinaires. À l'affichage, ce fichier met une espace insécable avant : ; ! ? » %,
   après «, entre un nombre et son unité (2 h, 35 mm², 230 V), entre les milliers (1 023), autour de la barre de « 20 / 20 » et dans « DS 05 », « niveau 2 », « n° 7 ».
   Il ne touche qu'aux textes affichés : jamais aux champs, aux programmes (code, pre), aux dessins (svg) ni aux
   animations des fiches (.anim : leurs missions retrouvent les boutons par leur texte), ni à l'atelier 3D du planeur (.cao). Les données et les notes ne changent pas.
   Les égalités aussi restent lisibles sur un écran étroit : « I = fraction » va à la ligne d'un bloc, et « = 20,8 A » ne se coupe pas
   après son signe (souder : un span qui ne se coupe pas, sans rien changer au texte).
   ===================================================================== */
(function () {
  "use strict";
  var NB = "\u00a0", SAUF = "svg,script,style,textarea,select,code,pre,kbd,samp,canvas,.anim,.cao,[contenteditable]";
  var UNITES = "h|min|s|ms|mN·m|mH|mΩ|µF|mm²|mm³|mm|cm²|cm³|cm|m²|m³|m\\/s|km\\/h|km|m|mg|kg|g|t|kWh|kW|kVA|kV|kHz|kJ|MJ|kN|kΩ|Wh|W|VA|V|mAh|mA|Ah|A|K\\/W|K|L|Hz|N·m|N|J|Pa|bars?|Ω|rad\\/s|tr\\/min|°C|°|€|F|pts?|q\\.";
  var REGLES = [
    [/« /g, "«" + NB],
    [/[ \n]+(?=[»:;!?%](?![\w/]))/g, NB],
    [new RegExp("(\\d) (?=(?:" + UNITES + ")(?![\\wÀ-ÿ]))", "g"), "$1" + NB],
    [/(\d) (?=\d{3}(?!\d))/g, "$1" + NB],
    [/(\d) \/ (?=\d)/g, "$1" + NB + "/" + NB],          // « 20 / 20 », « 7 / 2 »
    [/(^|[\s(«\u00a0])(DS|n°|N°|niveau|Niveau|étape|Étape|partie|Partie|semaine|BTS) (?=\d)/g, "$1$2" + NB],
    [/(^|[\s(«\u00a0])([A-Za-zΑ-Ωα-ωΔ]{1,3}) = (?=\S|$)/g, "$1$2" + NB + "=" + NB],          // « R = 1 500 Ω » d'un bloc
    [/ = (?=\S|$)/g, " =" + NB]          // un long calcul passe à la ligne avant le signe égal, jamais après
  ];
  function texte(n) {
    var t = n.nodeValue; if (!t || t.length < 2) return;
    var r = t; for (var i = 0; i < REGLES.length; i++) r = r.replace(REGLES[i][0], REGLES[i][1]);
    if (/^ =/.test(r) && n.previousSibling && /^SU[BP]$/.test(n.previousSibling.nodeName)) r = NB + r.slice(1);          // « I<sub>b</sub> = 16 A »
    if (r !== t) n.nodeValue = r;
  }
  // « S = fraction = résultat » : jamais un signe égal seul au bout d'une ligne
  var SP = "[ \u00a0]", AVANT = new RegExp("[^\\s\u00a0]*" + SP + "[=×]" + SP + "$"), APRES = new RegExp("^" + SP + "=" + SP + "[^\\s\u00a0]*");
  function bloc() { var s = document.createElement("span"); s.className = "soude"; s.style.whiteSpace = "nowrap"; return s; }
  function souder(x) {
    var L = x.querySelectorAll(".frac"), i, f, p, m, s, t, q;
    for (i = 0; i < L.length; i++) {
      f = L[i]; if (f.closest(".soude,.formule," + SAUF) || f.parentElement.closest(".frac")) continue;
      p = f.previousSibling; t = f.nextSibling;
      if (t && t.nodeType === 3 && (m = APRES.exec(t.nodeValue))) {          // ce qui suit : « = 20,8 », « = <b>20,8 A</b> »
        s = bloc(); q = t.splitText(1); if (q.nodeValue.length > m[0].length - 1) q.splitText(m[0].length - 1);
        q.parentNode.insertBefore(s, q); s.appendChild(q); if (/[ \u00a0]$/.test(m[0]) && s.nextSibling && s.nextSibling.nodeName === "B" && s.nextSibling.textContent.length < 22) s.appendChild(s.nextSibling);
      }
      if (!p || p.nodeType !== 3 || !(m = AVANT.exec(p.nodeValue))) continue;          // ce qui précède : « S = », « I<sub>b</sub> = »
      s = bloc(); q = m.index ? p.splitText(m.index) : p; q.parentNode.insertBefore(s, q); s.appendChild(q); f.style.whiteSpace = "normal"; s.appendChild(f);
      if (!/^[ \u00a0]/.test(m[0]) || m.index) continue;
      p = s.previousSibling; if (!p || !/^(SUB|SUP|I|EM)$/.test(p.nodeName)) continue;          // le nom de la grandeur, avec son indice
      s.insertBefore(p, s.firstChild); p = s.previousSibling;
      if (p && p.nodeType === 3 && (m = /[^\s\u00a0(]+$/.exec(p.nodeValue))) s.insertBefore(m.index ? p.splitText(m.index) : p, s.firstChild);
    }
  }
  function passer(x) {
    if (x.nodeType === 3) { if (x.parentElement && !x.parentElement.closest(SAUF)) texte(x); return; }
    if (x.nodeType !== 1 || x.closest(SAUF)) return;
    var w = document.createTreeWalker(x, 5, { acceptNode: function (n) { return n.nodeType === 3 ? 1 : n.matches(SAUF) ? 2 : 3; } }), n;          // 1 : à voir, 2 : ni lui ni son contenu, 3 : son contenu
    while ((n = w.nextNode())) texte(n);
    souder(x);
  }
  function demarrer() {
    passer(document.body);
    // changer un texte n'ajoute pas de nœud : l'observateur ne se relance pas lui-même
    new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) for (var A = L[i].addedNodes, j = 0; j < A.length; j++) passer(A[j]); }).observe(document.body, { childList: true, subtree: true });
  }
  if (!window.MutationObserver || !document.createTreeWalker || !Element.prototype.closest) return;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
