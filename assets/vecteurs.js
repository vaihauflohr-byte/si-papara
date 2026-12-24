/* =====================================================================
   SI Papara — la flèche des vecteurs (23 décembre 2026)
   Dans les textes, un vecteur s'écrit une lettre suivie du caractère U+20D7 : « F⃗ », « i⃗ ». Peu de polices ont ce caractère :
   sous Windows, l'élève lisait « F□ ». À l'affichage, ce fichier met la lettre dans un <span class="v-fl"> et trace la flèche
   en CSS (le style est ici : rien d'autre à charger). Le texte copié ou lu à voix haute reste « vecteur F ».
   Il ne touche ni aux champs, ni aux programmes, ni aux dessins : dans un SVG, la flèche se trace avec une ligne
   (vec() dans contenu/illus-1si-meca.js, contenu/fiches-bac.js).
   ===================================================================== */
(function () {
  "use strict";
  var FL = "\u20d7", SAUF = "svg,script,style,textarea,select,code,pre,canvas,[contenteditable],.v-fl", MORCEAUX = /([^\s\u20d7]\u20d7)/;
  if (!window.MutationObserver || !document.createTreeWalker || !Element.prototype.closest) return;
  function lettre(s) {
    var e = document.createElement("span"); e.className = "v-fl"; e.setAttribute("role", "img"); e.setAttribute("aria-label", "vecteur " + s); e.textContent = s; return e;
  }
  function texte(n) {
    var p = n.parentNode, f; if (!p || !n.nodeValue || n.nodeValue.indexOf(FL) < 0) return;
    f = document.createDocumentFragment();
    n.nodeValue.split(MORCEAUX).forEach(function (s) { if (s.length > 1 && s.charAt(s.length - 1) === FL) f.appendChild(lettre(s.slice(0, -1))); else if (s) f.appendChild(document.createTextNode(s)); });
    p.replaceChild(f, n);
  }
  function passer(x) {
    if (x.nodeType === 3) { if (x.nodeValue.indexOf(FL) >= 0 && x.parentElement && !x.parentElement.closest(SAUF)) texte(x); return; }
    if (x.nodeType !== 1 || x.textContent.indexOf(FL) < 0 || x.closest(SAUF)) return;
    var L = [], n, w = document.createTreeWalker(x, 5, { acceptNode: function (k) { return k.nodeType === 3 ? (k.nodeValue.indexOf(FL) < 0 ? 2 : 1) : k.matches(SAUF) ? 2 : 3; } });
    while ((n = w.nextNode())) L.push(n);
    L.forEach(texte);
  }
  function demarrer() {
    var s = document.createElement("style");
    s.textContent = ".v-fl{display:inline-block;position:relative;line-height:1;white-space:nowrap}" +
      ".v-fl::before{content:\"\";position:absolute;left:-.02em;right:.02em;top:.02em;border-top:.075em solid currentColor}" +
      ".v-fl::after{content:\"\";position:absolute;right:-.12em;top:-.085em;border:.14em solid transparent;border-left:.24em solid currentColor;border-right:0}";
    document.head.appendChild(s);
    passer(document.body);
    new MutationObserver(function (L) { for (var i = 0; i < L.length; i++) for (var A = L[i].addedNodes, j = 0; j < A.length; j++) passer(A[j]); }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
})();
