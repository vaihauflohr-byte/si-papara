/* =====================================================================
   SI Papara — le chargement par classe (22 décembre 2026)
   Avant, chaque élève téléchargeait le contenu de toutes les classes (3,8 Mo de scripts) ; maintenant, seulement celui de la
   sienne. index.html charge le socle ; SIP.charger(niveau) charge le paquet d'une classe, une seule fois, dans l'ordre.
     SIP.charger("TSI")          → promesse, tenue quand tout le paquet est là
     SIP.charger("fiche")        → les animations, missions et questions des fiches de Terminale (chargées derrière le tableau de bord)
     SIP.charger("flash")        → les flashs (le professeur en a besoin sur l'accueil, sans classe)
     SIP.charger.pret(niveau)    → vrai si le paquet est déjà là
   Un nouveau fichier de contenu s'ajoute ICI, dans la liste de sa classe (et dans prof.html), plus dans index.html.
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const RACINE = new URL("../", (document.currentScript && document.currentScript.src) || location.href).href;
  const BTS = ["assets/vignettes.js", "assets/dessins.js", "assets/dessins-bts.js", "contenu/bts1.js", "contenu/bts1-cours.js", "contenu/bts2.js", "contenu/bts2-cours.js", "contenu/bts-sti.js", "contenu/bts-adm.js"];
  const PAQUETS = {
    "2SI": ["assets/vignettes.js", "assets/dessins.js", "contenu/seconde-si.js", "@flash"],
    "1SI": ["assets/vignettes.js", "assets/dessins.js", "contenu/illus-1si.js", "contenu/1si-s1a.js", "contenu/1si-s1b.js", "contenu/1si-s2-s6.js", "contenu/1si-s3.js", "contenu/1si-s4-s5.js"],
    TSI: ["assets/vignettes.js", "assets/dessins.js", "contenu/illus-tsi.js", "contenu/bac-si.js", "contenu/ds-blancs.js", "contenu/bancs.js", "contenu/prep-ds.js", "contenu/calendrier.js", "assets/calendrier.js", "contenu/methode-bac.js",
      "contenu/fiches-bac.js", "contenu/cours-bac.js", "contenu/cours-ds02.js", "contenu/cours-ds01.js", "contenu/cours-ds04.js", "contenu/cours-ds05.js", "contenu/cours-ds06.js",
      "contenu/tsi-s7-s11.js", "contenu/tsi-s8.js", "contenu/tsi-s9-s10.js", "contenu/tsi-s12-s13.js", "contenu/tsi-robot.js", "@flash"],
    BTS1: BTS, BTS2: BTS,
    fiche: ["@TSI", "contenu/anim-bac.js", "assets/missions.js", "contenu/missions-bac.js", "assets/verif.js", "contenu/verif-bac.js", "assets/observe.js", "contenu/observe-bac.js"],
    flash: ["contenu/flashs.js", "contenu/flashs-banque.js", "assets/flash.js"]
  };
  const nom = (n) => (/^BTS1/.test(n || "") ? "BTS1" : /^BTS2/.test(n || "") ? "BTS2" : n);
  const liste = (p) => (PAQUETS[nom(p)] || []).flatMap((f) => (f[0] === "@" ? liste(f.slice(1)) : [f]));
  const FAITS = new Set(), COURS = {};          // fichiers exécutés ; fichiers en route
  function fichier(f) {
    if (FAITS.has(f)) return Promise.resolve();
    if (COURS[f]) return COURS[f];
    return (COURS[f] = new Promise((ok, ko) => {
      const s = document.createElement("script"); s.src = RACINE + f; s.async = false;          // async = false : exécutés dans l'ordre de la liste
      s.onload = () => { FAITS.add(f); delete COURS[f]; ok(); };
      s.onerror = () => { delete COURS[f]; s.remove(); ko(new Error("le contenu de ta classe n'a pas pu être chargé (pas de réseau ?)")); };
      document.head.appendChild(s);
    }));
  }
  let recale = false;
  function charger(p) {
    return Promise.all(liste(p).map(fichier)).then(() => {
      if (!recale && SIP.BAC && SIP.calendrier) { recale = true; SIP.calendrier.appliquerBac(SIP.BAC); }          // les dates des DS, corrigées dans contenu/calendrier.js
      return true;
    });
  }
  charger.pret = (p) => liste(p).every((f) => FAITS.has(f));
  charger.liste = liste;
  // derrière : sans gêner l'affichage, et pas du tout si l'élève économise ses données
  charger.derriere = (p) => {
    const c = navigator.connection; if (c && c.saveData) return;
    (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => charger(p).catch(() => {}), { timeout: 6000 });
  };
  SIP.charger = charger;
  const s = SIP.session && SIP.session.get(); if (s) charger(s.niveau).catch(() => {});          // l'élève connecté : on n'attend pas app.js
})(window.SIP);
