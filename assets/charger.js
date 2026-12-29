/* =====================================================================
   SI Papara — le chargement par classe (22 décembre 2026)
   Avant, chaque élève téléchargeait le contenu de toutes les classes (3,8 Mo de scripts) ; maintenant, seulement celui de la
   sienne. index.html charge le socle ; SIP.charger(niveau) charge le paquet d'une classe, une seule fois, dans l'ordre.
     SIP.charger("TSI")          → promesse, tenue quand tout le paquet est là
     SIP.charger("fiche")        → les fiches de Terminale, leurs animations, missions et questions (chargées derrière le tableau de bord)
     SIP.charger("cours")        → les cours de Terminale, écran par écran (chargés après les fiches)
     SIP.charger("cours BTS")    → les cours de BTS, écran par écran (à l'ouverture d'un cours) ; de même "cours 2SI" pour la Seconde
     SIP.charger.serie("TSI")    → le nom du paquet à charger avant une série de questions : la classe, plus les dessins de ses questions
     SIP.charger("flash")        → les flashs (le professeur en a besoin sur l'accueil, sans classe)
     SIP.charger.pret(niveau)    → vrai si le paquet est déjà là
   Un nouveau fichier de contenu s'ajoute ICI, dans la liste de sa classe (et dans prof.html), plus dans index.html.
   Une nouvelle fiche ou un nouveau cours (Terminale, BTS ou Seconde) : relancer aussi « node outils/index-bac.js » (le sommaire du tableau de bord).
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const RACINE = new URL("../", (document.currentScript && document.currentScript.src) || location.href).href;
  const BTS = ["assets/vignettes.js", "assets/dessins.js", "assets/dessins-bts.js", "contenu/bts1.js", "contenu/bts1-cours.js", "contenu/bts2.js", "contenu/bts2-cours.js", "contenu/bts-sti.js", "contenu/bts-adm.js", "contenu/index-bts.js"];
  const PAQUETS = {
    "2SI": ["assets/vignettes.js", "assets/dessins.js", "contenu/seconde-si.js", "assets/dessins-2si.js", "contenu/seconde-si-champs.js", "contenu/index-2si.js", "@flash"],
    "1SI": ["assets/vignettes.js", "assets/dessins.js", "contenu/1si-s1a.js", "contenu/1si-s1b.js", "contenu/1si-s2-s6.js", "contenu/1si-s3.js", "contenu/1si-s4-s5.js", "assets/dessins-2si.js", "contenu/1si-demarche.js"],
    TSI: ["assets/vignettes.js", "assets/dessins.js", "contenu/bac-si.js", "contenu/ds-blancs.js", "assets/decor-ds.js", "contenu/bancs.js", "contenu/prep-ds.js", "contenu/calendrier.js", "assets/calendrier.js", "contenu/methode-bac.js",
      "contenu/index-bac.js",          // les titres des fiches et des cours (outils/index-bac.js) ; les textes entiers arrivent avec « fiche » et « cours »
      "contenu/tsi-s7-s11.js", "contenu/tsi-s8.js", "contenu/tsi-s9-s10.js", "contenu/tsi-s12-s13.js", "contenu/tsi-robot.js", "@flash"],
    BTS1: BTS, BTS2: BTS,
    "serie 1SI": ["@1SI", "contenu/illus-1si.js", "contenu/illus-1si-meca.js", "contenu/illus-1si-cours.js"], "serie TSI": ["@TSI", "contenu/illus-tsi.js", "contenu/illus-tsi-cours.js"],          // les dessins ajoutés aux questions des séries
    cours: ["@TSI", "assets/cours-outils.js", "contenu/cours-bac.js", "contenu/cours-ds02.js", "contenu/cours-ds01.js", "contenu/cours-ds04.js", "contenu/cours-ds05.js", "contenu/cours-ds06.js", "contenu/cours-ds07.js", "contenu/cours-ds08.js", "contenu/cours-ds09.js", "contenu/cours-ds10.js", "contenu/cours-ds11.js", "contenu/cours-ds12.js", "contenu/cours-ds13.js", "contenu/cours-ds14.js", "contenu/cours-s16a.js", "contenu/cours-s16b.js"],
    "cours BTS": ["assets/vignettes.js", "assets/dessins.js", "assets/dessins-bts.js", "contenu/index-bts.js", "assets/cours-outils.js", "contenu/cours-bts1.js", "contenu/cours-bts2.js"],          // les deux années : on révise la première en deuxième
    "cours 2SI": ["assets/vignettes.js", "assets/dessins.js", "assets/dessins-2si.js", "contenu/index-2si.js", "assets/cours-outils.js", "contenu/cours-2si-planeur.js", "contenu/cours-2si.js", "contenu/cours-2si-champs.js"],
    fiche: ["@TSI", "contenu/fiches-bac.js", "contenu/anim-bac.js", "contenu/anim-bac2.js", "assets/missions.js", "contenu/missions-bac.js", "contenu/missions-bac2.js", "assets/verif.js", "contenu/verif-bac.js", "contenu/verif-bac2.js", "assets/observe.js", "contenu/observe-bac.js"],
    flash: ["assets/dessins-2si.js", "contenu/flashs.js", "contenu/flashs-banque.js", "assets/flash.js"]          // dessins-2si.js : les figures des flashs de Seconde « hors planeur » (le professeur projette depuis le paquet TSI)
  };
  const nom = (n) => (/^BTS1/.test(n || "") ? "BTS1" : /^BTS2/.test(n || "") ? "BTS2" : n);
  const liste = (p) => (PAQUETS[nom(p)] || []).flatMap((f) => (f[0] === "@" ? liste(f.slice(1)) : [f]));
  const FAITS = new Set(), COURS = {};          // fichiers exécutés ; fichiers en route
  /* Tous les fichiers se téléchargent en même temps (preload), mais s'exécutent un par un, dans l'ordre de la liste. Un fichier raté
     (réseau qui saute) est redemandé trois fois, et les suivants l'attendent : avant, un seul raté faisait tomber tout le tableau de bord. */
  const ENCORE = [400, 1200, 3000];          // l'attente avant chaque nouvel essai, en millisecondes
  let file = Promise.resolve();
  const poser = (f, essai) => new Promise((ok, ko) => {
    const s = document.createElement("script"); s.src = RACINE + f; s.async = false;
    s.onload = () => ok();
    s.onerror = () => {
      s.remove();
      if (essai < ENCORE.length && navigator.onLine !== false) return setTimeout(() => poser(f, essai + 1).then(ok, ko), ENCORE[essai]);
      const e = new Error("le contenu de ta classe n'a pas pu être chargé"); e.reseau = true; ko(e);          // e.reseau : app.js affiche « le réseau ne répond pas » et réessaie tout seul
    };
    document.head.appendChild(s);
  });
  function fichier(f) {
    if (FAITS.has(f)) return Promise.resolve();
    if (COURS[f]) return COURS[f];
    const l = document.createElement("link"); l.rel = "preload"; l.as = "script"; l.href = RACINE + f; document.head.appendChild(l);
    const fini = () => { delete COURS[f]; l.remove(); };
    const p = file.then(() => poser(f, 0)).then(() => { FAITS.add(f); fini(); }, (e) => { fini(); throw e; });
    file = p.catch(() => {});          // un échec ne bloque pas les fichiers d'une autre demande
    return (COURS[f] = p);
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
  charger.serie = (n) => (PAQUETS["serie " + nom(n)] ? "serie " + nom(n) : n);
  // derrière : sans gêner l'affichage, et pas du tout si l'élève économise ses données
  charger.derriere = (...paquets) => {          // l'un après l'autre : charger.derriere("fiche", "cours")
    const c = navigator.connection; if (c && c.saveData) return;
    const suite = () => { const p = paquets.shift(); if (p) (window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => charger(p).then(suite, () => {}), { timeout: 6000 }); };
    suite();
  };
  SIP.charger = charger;
  const s = SIP.session && SIP.session.get(); if (s) charger(s.niveau).catch(() => {});          // l'élève connecté : on n'attend pas app.js
})(window.SIP);
