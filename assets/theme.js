/* SI Papara — la couleur de la classe (22 décembre 2026). Chargé en tête de page, avant l'affichage : <html data-classe="TSI">.
   Les couleurs elles-mêmes sont dans assets/theme.css ; la classe vient de la session de l'élève (ou de l'aperçu du professeur). */
(function () {
  var H = document.documentElement, BARRE = { "2SI": "#a85400", "1SI": "#256b45", TSI: "#1d3f7a", BTS1: "#0a5f6b", BTS2: "#8f3f14" };
  function classe(n) { return /^BTS1/.test(n || "") ? "BTS1" : /^BTS2/.test(n || "") ? "BTS2" : /^(2SI|1SI|TSI)$/.test(n || "") ? n : ""; }
  function poser(n) {
    var c = classe(n); if (c) H.setAttribute("data-classe", c); else H.removeAttribute("data-classe");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", BARRE[c] || "#1d3f7a");
  }
  var s = null; try { s = JSON.parse(localStorage.getItem("sip_session")); } catch (e) { s = null; }
  poser(s && s.niveau);
  window.SIP_THEME = { poser: poser, classe: classe };
})();
