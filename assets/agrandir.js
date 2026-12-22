/* =====================================================================
   SI Papara — agrandir un dessin (22 décembre 2026)
   On touche un dessin de cours, de fiche, de série ou de DS blanc : il prend tout l'écran. Sur un téléphone tenu droit, un dessin large
   se met dans l'autre sens, comme une vidéo en plein écran. On ferme avec le bouton, en touchant l'écran, avec Échap ou avec le retour
   du téléphone. En projection, un clic sur le dessin suffit ; les flèches le ferment et passent à l'écran suivant.
   Ce qui s'affiche est une copie : l'original ne bouge pas. Jamais les animations (.anim) ni un dessin placé dans un lien ou un bouton.
   L'icône et le fond sont dans assets/theme.css (.agr).
   ===================================================================== */
(function () {
  "use strict";
  var ZONES = ".cours-corps figure, .cours-q figure, .fig-fiche, .vq-fig, .q-enonce, figure.doc, .feuille figure",
    SAUF = "a, button, label, .anim, .agr, [contenteditable], .agr-non",
    NEUTRE = /^(details|summary|dialog|button|a|label|form|table|tbody|tr|td|th|li)$/;       // ces balises gardent leur comportement : un div à la place
  var ouvert = null;                                                                         // { boite, svg, L, H, avant }

  function dessin(t) {                                                                       // le dessin touché, ou rien
    var s = t && t.closest ? t.closest("svg") : null;
    while (s && s.ownerSVGElement) s = s.ownerSVGElement;
    if (!s || !s.closest(ZONES) || s.closest(SAUF) || s.querySelector("a, [tabindex], [role=button]")) return null;
    var v = s.viewBox && s.viewBox.baseVal;
    return v && v.width > 0 && v.height > 0 && s.getBoundingClientRect().width >= 110 ? s : null;
  }
  // la copie garde ses couleurs et ses polices : elle est rangée dans une suite de boîtes invisibles qui portent les mêmes classes
  function copier(s) {
    var c = s.cloneNode(true), dedans = c, e, d;
    for (e = s.parentElement; e && e !== document.body; e = e.parentElement) {
      if (!e.className || typeof e.className !== "string") continue;
      d = document.createElement(NEUTRE.test(e.localName) ? "div" : e.localName);
      d.className = e.className; d.style.setProperty("display", "contents", "important"); d.appendChild(dedans); dedans = d;
    }
    return { svg: c, racine: dedans };
  }
  function regler() {                                                                        // la plus grande taille possible, droit ou tourné
    if (!ouvert) return;
    var W = window.innerWidth, H = window.innerHeight, bar = 56, m = 12, o = ouvert,
      droit = Math.min((W - 2 * m) / o.L, (H - bar - m) / o.H), tourne = Math.min((H - bar - m) / o.L, (W - 2 * m) / o.H),
      t = tourne > droit * 1.25, k = Math.min(t ? tourne : droit, 5), S = o.svg.style;
    [["width", (o.L * k).toFixed(1) + "px"], ["height", (o.H * k).toFixed(1) + "px"], ["max-width", "none"], ["max-height", "none"], ["margin", "0"], ["display", "block"], ["position", "absolute"], ["left", W / 2 + "px"],
      ["top", (bar + (H - bar - m) / 2) + "px"], ["transform", "translate(-50%, -50%)" + (t ? " rotate(90deg)" : "")]].forEach(function (x) { S.setProperty(x[0], x[1], "important"); });
  }
  function ouvrir(s) {
    fermer(true);
    var v = s.viewBox.baseVal, c = copier(s), b = document.createElement("div");
    b.className = "agr"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-label", "Dessin agrandi");
    b.innerHTML = '<button type="button" class="btn sec agr-x">Fermer ✕</button>'; b.appendChild(c.racine);
    ouvert = { boite: b, svg: c.svg, L: v.width, H: v.height, avant: document.activeElement };
    document.body.appendChild(b); document.documentElement.style.overflow = "hidden"; regler();
    b.firstChild.focus({ preventScroll: true });
    try { history.pushState({ agr: 1 }, ""); } catch (e) { /* le retour du téléphone quittera la page, comme avant */ }
  }
  function fermer(sansRetour) {
    if (!ouvert) return;
    var o = ouvert; ouvert = null; o.boite.remove(); document.documentElement.style.overflow = "";
    if (o.avant && o.avant.focus && o.avant !== document.body) o.avant.focus({ preventScroll: true });
    if (!sansRetour && history.state && history.state.agr) history.back();                   // on retire l'étape ajoutée à l'ouverture
  }
  document.addEventListener("click", function (ev) {
    if (ouvert) { if (ouvert.boite.contains(ev.target)) { ev.preventDefault(); fermer(); } return; }
    if (ev.defaultPrevented || ev.button || (window.getSelection && String(window.getSelection()).length > 1)) return;
    var s = dessin(ev.target); if (s) ouvrir(s);
  });
  document.addEventListener("keydown", function (ev) {
    if (!ouvert || ev.key === "Tab" || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key === "Shift") { if (ouvert && ev.key === "Tab") ev.preventDefault(); return; }
    var fleche = /^(Arrow|Page)/.test(ev.key); if (!fleche) { ev.preventDefault(); ev.stopPropagation(); }
    fermer();
  }, true);
  window.addEventListener("popstate", function () { fermer(true); });
  window.addEventListener("hashchange", function () { fermer(true); });
  window.addEventListener("resize", regler);
})();
