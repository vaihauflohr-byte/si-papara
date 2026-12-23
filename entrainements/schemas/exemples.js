/* =====================================================================
   Atelier schémas — les EXEMPLES tout faits et les DÉFIS (vérifiés par le moteur)
   Chaque schéma est construit ici, sur la grille : puissance à gauche, commande à droite.
   Défi : { id, titre, niveau, resume, consigne, indice, aide (petit schéma d'aide), depart(), exige, etapes }
   Les étapes sont rejouées par SchemasMoteur.scenario() sur le schéma de l'élève.
   ===================================================================== */
(function (g) {
  "use strict";
  const M = (typeof module === "object" && module.exports) ? require("./modele.js") : g.SchemasModele;
  const SA = (typeof module === "object" && module.exports) ? require("./automate.js") : g.SchemasAutomate;

  function plan(titre) {
    const s = M.nouveau(titre);
    const o = {
      s,
      p(type, x, y, ref, p, rot) {
        const T = M.TYPES[type], P = Object.assign({}, p || {});
        const pc = { id: "p" + (s.pieces.length + 1), type, x, y, rot: rot != null ? rot : (T.rotDefaut ? T.rotDefaut(Object.assign({}, T.p, P)) : 0), ref: ref || "", p: P };
        s.pieces.push(pc); return pc;
      },
      f(...pts) { const P = M.nettoyer(pts); if (P.length >= 2) s.fils.push({ id: "f" + (s.fils.length + 1), pts: P }); return o; },
      sans(...ids) { s.pieces = s.pieces.filter((pc) => ids.indexOf(pc.ref + ":" + pc.p.num) < 0 && ids.indexOf(pc.id) < 0); return o; }
    };
    return o;
  }

  /* ---------- briques communes ---------- */
  // puissance, démarrage direct : réseau, Q1, KM1, F1, M1 (x = 2, 4, 6)
  function puissanceDirecte(b, cablee) {
    b.p("reseau", 2, 0);
    b.p("sectionneur", 4, 7, "Q1", { cal: 10 });
    b.p("poles", 4, 15, "KM1");
    b.p("thermique", 4, 23, "F1", { cal: 6 });
    b.p("moteur", 4, 32, "M1");
    if (cablee === false) return;
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 4]).f([x, 10], [x, 12]).f([x, 18], [x, 20]).f([x, 26], [x, 28]);
    b.f([10, 2], [10, 27], [8, 27], [8, 28]);
  }
  // schéma TT : Q1, l'interrupteur différentiel Q2 (300 mA), KM1, F1, M1 (x = 2, 4, 6) ; cablee === false : Q2 posé, pas câblé
  function puissanceDifferentiel(b, cablee) {
    b.p("reseau", 2, 0, "", { slt: "TT", ra: 20, rn: 10 });
    b.p("sectionneur", 4, 7, "Q1", { cal: 10 });
    b.p("differentiel", 4, 15, "Q2", { poles: 3, idn: 300 });
    b.p("poles", 4, 23, "KM1");
    b.p("thermique", 4, 31, "F1", { cal: 6 });
    b.p("moteur", 4, 40, "M1");
    for (const x of [2, 4, 6]) { b.f([x, 2], [x, 4]); if (cablee !== false) b.f([x, 10], [x, 12]).f([x, 18], [x, 20]); b.f([x, 26], [x, 28]).f([x, 34], [x, 36]); }
    b.f([10, 2], [10, 35], [8, 35], [8, 36]);
  }
  // schéma IT : la puissance du démarrage direct, le contrôleur d'isolement CPI1 entre le neutre et la terre, son contact allume H1
  function exempleIT() {
    const b = plan("Schéma IT et contrôleur d'isolement");
    puissanceDirecte(b);
    b.s.pieces.find((pc) => pc.type === "reseau").p.slt = "IT";
    b.p("cpi", 16, 8, "CPI1");
    b.f([8, 2], [8, 3], [16, 3], [16, 5]).f([16, 11], [16, 13], [10, 13]);
    commandeMA(b);
    b.p("contact_no", 34, 14, "CPI1", { num: "11-14" });
    b.p("voyant", 34, 35, "H1", { couleur: "rouge", tension: "230~" });
    b.f([22, 10], [34, 10], [34, 11]).f([34, 17], [34, 32]).f([22, 39], [34, 39], [34, 38]);
    return b.s;
  }
  // une installation solaire en autoconsommation, fil par fil (symboles « Solaire et recharge » : dessinés, pas simulés, sauf la borne) :
  // à gauche, de haut en bas, la chaîne PV1, son interrupteur-sectionneur Q1, le parafoudre PF1, l'onduleur hybride OND1
  // et sa batterie BAT1, le disjoncteur Q2 ; à droite, le réseau, le jeu de barres, et la borne IRVE1 derrière Q3 et Q4
  function installationSolaire() {
    const b = plan("Solaire, batterie et borne de recharge"), d = 4;
    const P = (type, x, y, ref, p) => b.p(type, x + d, y, ref, p), F = (...pts) => b.f(...pts.map((q) => [q[0] + d, q[1]]));
    P("panneaux", 10, 4, "PV1", { nb: 16, wc: 425 });
    P("sect_cc", 10, 12, "Q1", { cal: 25 });
    P("parafoudre", 0, 21, "PF1", { poles: 2 });
    P("onduleur", 10, 26, "OND1", { kva: 6, phases: 3, hybride: "oui" });
    P("batterie", 23, 26, "BAT1", { kwh: 10, u: 48 });
    P("disjoncteur", 8, 37, "Q2", { poles: 3, cal: 16 });
    P("reseau", 40, 0);
    P("differentiel", 52, 16, "Q3", { poles: 2, idn: 30 });
    P("disjoncteur", 52, 24, "Q4", { poles: 2, cal: 40 });
    P("irve", 52, 34, "IRVE1", { kw: 7.4 });
    // côté continu : panneaux, sectionneur, onduleur ; le parafoudre pris sur le + et sur le − ; la batterie
    F([9, 7], [9, 9]); F([11, 7], [11, 9]); F([9, 15], [9, 21]); F([11, 15], [11, 21]);
    F([9, 17], [1, 17], [1, 18]); F([11, 16], [-1, 16], [-1, 18]);
    F([16, 25], [19, 25], [19, 22], [23, 22], [23, 23]); F([16, 27], [19, 27], [19, 30], [23, 30], [23, 29]);
    // côté alternatif : onduleur, Q2, puis le jeu de barres (L1, L2, L3, N) qui remonte vers le réseau
    for (const x of [6, 8, 10]) F([x, 31], [x, 34]);
    F([6, 40], [6, 44], [32, 44], [32, 6], [51, 6], [51, 13]); F([40, 2], [40, 6]);
    F([8, 40], [8, 45], [33, 45], [33, 7], [42, 7], [42, 2]);
    F([10, 40], [10, 46], [34, 46], [34, 8], [44, 8], [44, 2]);
    F([12, 31], [12, 47], [35, 47], [35, 9], [53, 9], [53, 13]); F([46, 2], [46, 9]);
    // la terre : parafoudre, onduleur, réseau, borne
    F([0, 24], [0, 26], [-3, 26], [-3, 49], [36, 49], [36, 11], [55, 11], [55, 30]); F([14, 31], [14, 49]); F([48, 2], [48, 11]);
    // la borne : différentiel 30 mA, disjoncteur 40 A
    for (const x of [51, 53]) { F([x, 19], [x, 21]); F([x, 27], [x, 30]); }
    return b.s;
  }
  // un atelier : Q1 en tête, un jeu de barres, deux moteurs (M1 7,5 kW, M2 5,5 kW) et une batterie de condensateurs C1,
  // chacun sur son contacteur ; la commande : trois interrupteurs (S1 → KM1, S2 → KM2, S3 → KM3, la batterie)
  function atelierCompensation(titre, kvar) {
    const b = plan(titre);
    b.p("reseau", 2, 0);
    b.p("sectionneur", 4, 7, "Q1", { cal: 32 });
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 4]);
    // le jeu de barres (L1, L2, L3) et, au bout, le départ de la batterie
    b.f([2, 10], [2, 12], [42, 12], [42, 18]).f([4, 10], [4, 13], [44, 13], [44, 18]).f([6, 10], [6, 14], [46, 14], [46, 18]);
    const depart = (x, km, th, mot, kW) => {
      b.p("poles", x, 21, km); b.p("thermique", x, 29, th, { cal: Math.round(((kW * 1000) / (Math.sqrt(3) * 400 * 0.8 * 0.82)) * 10) / 10 }); b.p("moteur", x, 38, mot, { puissance: kW });
      [x - 2, x, x + 2].forEach((c, k) => b.f([c, 12 + k], [c, 18]).f([c, 24], [c, 26]).f([c, 32], [c, 34]));
    };
    depart(19, "KM1", "F1", "M1", 7.5); depart(32, "KM2", "F2", "M2", 5.5);
    b.p("poles", 44, 21, "KM3"); b.p("condensateurs", 44, 30, "C1", { q: kvar });
    for (const x of [42, 44, 46]) b.f([x, 24], [x, 26]);
    b.f([10, 2], [10, 15], [36, 15], [36, 34]).f([23, 15], [23, 34]);   // la terre des deux moteurs, à côté des phases
    // la commande
    b.p("alim", 54, 1, "", { pot: "L" }); b.p("fusible", 54, 7, "F3", { cal: 2 }); b.f([54, 3], [54, 4]).f([54, 10], [54, 12]).f([54, 12], [70, 12]);
    [[54, "S1", "KM1", "Moteur M1"], [62, "S2", "KM2", "Moteur M2"], [70, "S3", "KM3", "Batterie C1"]].forEach(([x, s2, km, nom]) => {
      b.p("interrupteur", x, 17, s2, { nom }); b.p("bobine", x, 26, km, { tension: "230~" });
      b.f([x, 12], [x, 14]).f([x, 20], [x, 23]).f([x, 29], [x, 31]);
    });
    b.f([54, 31], [70, 31]).f([54, 31], [54, 33]); b.p("alim", 54, 35, "", { pot: "N" });
    return b.s;
  }
  // commande marche-arrêt : L → F2 → F1 95-96 → S1 → S2 // KM1 13-14 → KM1 → N (x = 22)
  function commandeMA(b, o) {
    o = o || {};
    b.p("alim", 22, 1, "", { pot: "L" });
    b.p("fusible", 22, 7, "F2", { cal: 2 });
    if (!o.sansThermique) b.p("contact_th_nf", 22, 14, "F1", { num: "95-96" });
    b.p("bp_nf", 22, 21, "S1", { num: "11-12" });
    b.p("bp_no", 22, 28, "S2", { num: "13-14" });
    if (!o.sansMaintien) b.p("contact_no", 28, 28, "KM1", { num: "13-14" });
    b.p("bobine", 22, 35, "KM1", { tension: "230~" });
    b.p("alim", 22, 41, "", { pot: "N" });
    b.f([22, 3], [22, 4]);
    if (o.sansThermique) b.f([22, 10], [22, 18]); else b.f([22, 10], [22, 11]).f([22, 17], [22, 18]);
    b.f([22, 24], [22, 25]).f([22, 31], [22, 32]).f([22, 38], [22, 39]);
    if (!o.sansMaintien) b.f([22, 25], [28, 25]).f([28, 31], [22, 31]);
  }

  /* ---------- automate et variateur ---------- */
  const N = null;
  const ct = (t, v) => ({ t, v });
  const FIL = { t: "f" };   // un fil : une case vide AVANT une liaison verticale coupe la ligne (on la relie par un fil)
  // les programmes (adresses dans le programme ; l'éditeur affiche les mnémoniques)
  function progMA() {
    return { lang: "ladder", noms: { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "F1", "%Q0.0": "KM1", "%Q0.1": "H1" }, ladder: [
      { com: "Marche S2, arrêt S1, auto-maintien, thermique F1", l: [
        { c: [ct("no", "%I0.1"), ct("no", "%I0.0"), ct("no", "%I0.2"), N, N], s: { t: "bob", v: "%Q0.0" } },
        { c: [ct("no", "%Q0.0"), N, N, N, N], s: null }], v: [[1]] },
      { com: "Voyant de marche", l: [{ c: [ct("no", "%Q0.0"), N, N, N, N], s: { t: "bob", v: "%Q0.1" } }], v: [] }] };
  }
  const NOMS_CHARIOT = { "%I0.0": "dcy", "%I0.1": "a", "%I0.2": "b", "%Q0.0": "KM1", "%Q0.1": "KM2" };
  function progChariot() {
    return { lang: "grafcet", noms: Object.assign({}, NOMS_CHARIOT), grafcet: {
      etapes: [{ n: 0, init: true, com: "attente", actions: [] }, { n: 1, com: "aller à droite", actions: [{ t: "n", v: "%Q0.0" }] },
        { n: 2, com: "pause", actions: [] }, { n: 3, com: "retour à gauche", actions: [{ t: "n", v: "%Q0.1" }] }],
      transitions: [{ de: [0], vers: [1], r: "dcy" }, { de: [1], vers: [2], r: "b" }, { de: [2], vers: [3], r: "t/X2/3s" }, { de: [3], vers: [0], r: "a" }] } };
  }
  function progVariateur() {
    return { lang: "ladder", noms: { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "S3", "%I0.3": "S4", "%Q0.0": "AVANT", "%Q0.1": "ARRIERE", "%QW0": "VITESSE" }, ladder: [
      { com: "Marche avant S2, auto-maintien, arrêt S1", l: [
        { c: [ct("no", "%I0.1"), ct("no", "%I0.0"), ct("nf", "%Q0.1"), N, N], s: { t: "bob", v: "%Q0.0" } },
        { c: [ct("no", "%Q0.0"), N, N, N, N], s: null }], v: [[1]] },
      { com: "Marche arrière (S3)", l: [
        { c: [ct("no", "%I0.2"), ct("no", "%I0.0"), ct("nf", "%Q0.0"), N, N], s: { t: "bob", v: "%Q0.1" } },
        { c: [ct("no", "%Q0.1"), N, N, N, N], s: null }], v: [[1]] },
      { com: "S4 tourné : grande vitesse (10 V → 50 Hz)", l: [{ c: [ct("no", "%I0.3"), N, N, N, N], s: { t: "ana", x: 10 } }], v: [] },
      { com: "S4 au repos : petite vitesse (5 V → 25 Hz)", l: [{ c: [ct("nf", "%I0.3"), N, N, N, N], s: { t: "ana", x: 5 } }], v: [] }] };
  }
  // l'automate et son alimentation 24 V : API à (ax, 24) ; entrées en haut (y = 18), sorties en bas (y = 30)
  function automate24(b, ax, prog) {
    const pc = b.p("automate", ax, 24, "API1"); pc.prog = SA.validerProg(prog);
    b.p("alim", ax - 8, 14, "", { pot: "0V" }, 0);                       // sur le fil 0V – COM
    b.f([ax - 9, 18], [ax - 9, 16], [ax - 7, 16], [ax - 7, 18]);
    return pc;
  }
  // l'automate en 230 V (comme un Zelio SR2…FU ou une LOGO! 230RCE, 2 décembre) : L et N ; pas de COM, ses entrées en 230 V
  function automate230(b, ax, prog) {
    const pc = b.p("automate", ax, 24, "API1", { alim: "230" }); pc.prog = SA.validerProg(prog);
    b.p("alim", ax - 9, 14, "", { pot: "N" }, 0);                         // N sur la borne N
    b.f([ax - 9, 16], [ax - 9, 18]);
    return pc;
  }
  // les boutons et capteurs des entrées : le premier droit au-dessus de %I0.0, les autres en escalier (tous les 6 pas) ;
  // pot : le potentiel qui les alimente (+24 V, ou la phase L pour l'automate 230 V)
  function entrees(b, ax, L, pot) {
    const x0 = ax - 5, xs = L.map((_, k) => x0 + 6 * k);
    b.p("alim", ax - 8, 1, "", { pot: pot || "+24" }, 0);
    b.f([ax - 11, 18], [ax - 11, 4], [xs[xs.length - 1], 4], [xs[xs.length - 1], 6]).f([ax - 8, 3], [ax - 8, 4]);
    L.forEach(([type, ref, p], k) => {
      const x = xs[k]; b.p(type, x, 9, ref, p);
      if (k < L.length - 1) b.f([x, 4], [x, 6]);
      if (k === 0) b.f([x, 12], [x, 18]); else b.f([x, 12], [x, 14 + k], [x0 + 2 * k, 14 + k], [x0 + 2 * k, 18]);
    });
  }
  function exempleApiLadder(sansProg) {
    const b = plan(sansProg ? "Défi · Programme l'automate" : "Marche-arrêt par automate (Ladder)");
    puissanceDirecte(b);
    const ap = automate24(b, 36, progMA());
    if (sansProg) ap.prog = SA.validerProg({ lang: "ladder", noms: progMA().noms });
    entrees(b, 36, [["bp_nf", "S1", { num: "11-12" }], ["bp_no", "S2", { num: "13-14" }], ["contact_th_nf", "F1", { num: "95-96" }]]);
    // sorties : L → F2 → C0 ; %Q0.0 → KM1 ; %Q0.1 → H1
    b.p("alim", 19, 19, "", { pot: "L" }, 0); b.p("fusible", 19, 27, "F2", { cal: 2 });
    b.f([19, 21], [19, 24]).f([19, 30], [25, 30]);
    b.p("bobine", 33, 36, "KM1", { tension: "230~" }); b.p("voyant", 39, 36, "H1", { couleur: "vert", tension: "230~" });
    b.f([27, 30], [27, 32], [33, 32], [33, 33]).f([29, 30], [29, 31], [39, 31], [39, 33]);
    b.p("alim", 36, 45, "", { pot: "N" });
    b.f([33, 39], [33, 41], [39, 41], [39, 39]).f([36, 43], [36, 41]);
    return b.s;
  }
  // le même marche-arrêt, programmé en logigramme (blocs) ou en texte structuré : le câblage ne change pas
  function exempleApiLangage(lang) {
    const s = exempleApiLadder(), ap = s.pieces.find((p) => p.type === "automate"), noms = progMA().noms, V = (v) => ({ t: "var", v });
    ap.prog = SA.validerProg(lang === "fbd"
      ? { lang: "fbd", noms, fbd: [
        { com: "Marche S2, arrêt S1, auto-maintien, thermique F1", s: { t: "bob", v: "%Q0.0" }, e: { t: "et", a: [{ t: "ou", a: [V("%I0.1"), V("%Q0.0")] }, V("%I0.0"), V("%I0.2")] } },
        { com: "Voyant de marche", s: { t: "bob", v: "%Q0.1" }, e: V("%Q0.0") }] }
      : { lang: "st", noms, st: "(* Marche S2, arrêt S1 (à ouverture), auto-maintien, thermique F1 *)\nKM1 := (S2 OR KM1) AND S1 AND F1;\nH1 := KM1;   // voyant de marche\n" });
    s.titre = lang === "fbd" ? "Marche-arrêt par automate (logigramme)" : "Marche-arrêt par automate (texte structuré)";
    return s;
  }
  // le même marche-arrêt avec l'automate 230 V : ses entrées et son alimentation sur la phase, ses sorties à relais pareilles
  function exempleApi230() {
    const b = plan("Marche-arrêt par automate 230 V (type Zelio, LOGO!)");
    puissanceDirecte(b);
    automate230(b, 36, progMA());
    entrees(b, 36, [["bp_nf", "S1", { num: "11-12" }], ["bp_no", "S2", { num: "13-14" }], ["contact_th_nf", "F1", { num: "95-96" }]], "L");
    b.p("alim", 19, 19, "", { pot: "L" }, 0); b.p("fusible", 19, 27, "F2", { cal: 2 });
    b.f([19, 21], [19, 24]).f([19, 30], [25, 30]);
    b.p("bobine", 33, 36, "KM1", { tension: "230~" }); b.p("voyant", 39, 36, "H1", { couleur: "vert", tension: "230~" });
    b.f([27, 30], [27, 32], [33, 32], [33, 33]).f([29, 30], [29, 31], [39, 31], [39, 33]);
    b.p("alim", 36, 45, "", { pot: "N" });
    b.f([33, 39], [33, 41], [39, 41], [39, 39]).f([36, 43], [36, 41]);
    return b.s;
  }
  function puissanceInversion(b) {
    b.p("reseau", 2, 0);
    b.p("sectionneur", 4, 6, "Q1", { cal: 10 });
    b.p("poles", 4, 16, "KM1");
    b.p("poles", 14, 16, "KM2");
    b.p("thermique", 4, 26, "F1", { cal: 6 });
    b.p("moteur", 4, 36, "M1");
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 3]).f([x, 9], [x, 13]).f([x, 19], [x, 23]).f([x, 29], [x, 32]);
    b.f([2, 10], [12, 10], [12, 13]).f([4, 11], [14, 11], [14, 13]).f([6, 12], [16, 12], [16, 13]);
    b.f([12, 19], [12, 20], [6, 20]).f([14, 19], [14, 21], [4, 21]).f([16, 19], [16, 22], [2, 22]);
    b.f([10, 2], [10, 8], [19, 8], [19, 31], [8, 31], [8, 32]);
  }
  function exempleApiGrafcet(prog, titre, avecChariot) {
    const b = plan(titre || "Aller-retour d'un chariot (GRAFCET)");
    if (avecChariot) b.p("chariot", 34, 61, "PO1", { moteur: "M1", sens: "1", gauche: "S3", droite: "S4", duree: 4, depart: "gauche" });
    puissanceInversion(b);
    automate24(b, 40, prog || progChariot());
    entrees(b, 40, [["bp_no", "S2", { num: "13-14" }], ["fdc_no", "S3", { num: "13-14" }], ["fdc_no", "S4", { num: "13-14" }]]);
    // sorties : L → F2 → F1 95-96 → C0 ; verrouillage électrique câblé en plus du programme
    b.p("alim", 23, 13, "", { pot: "L" }, 0); b.p("fusible", 23, 19, "F2", { cal: 2 }); b.p("contact_th_nf", 23, 26, "F1", { num: "95-96" });
    b.f([23, 15], [23, 16]).f([23, 22], [23, 23]).f([23, 29], [23, 30], [29, 30]);
    b.p("contact_nf", 37, 36, "KM2", { num: "21-22" }); b.p("bobine", 37, 43, "KM1", { tension: "230~" });
    b.p("contact_nf", 43, 36, "KM1", { num: "21-22" }); b.p("bobine", 43, 43, "KM2", { tension: "230~" });
    b.f([31, 30], [31, 32], [37, 32], [37, 33]).f([33, 30], [33, 31], [43, 31], [43, 33]);
    b.f([37, 39], [37, 40]).f([43, 39], [43, 40]);
    b.p("alim", 40, 52, "", { pot: "N" });
    b.f([37, 46], [37, 48], [43, 48], [43, 46]).f([40, 50], [40, 48]);
    return b.s;
  }
  // puissance avec variateur : réseau, Q1, U1, M1 (bornier de commande de U1 à x = 12, y = 28 à 46)
  function puissanceVariateur(b, p) {
    b.p("reseau", 2, 14);
    b.p("disj_moteur", 4, 21, "Q1", { cal: 6 });
    b.p("variateur", 4, 31, "U1", Object.assign({ acc: 2, dec: 2 }, p || {}, { ref: (p && p.ref) || "AI1" }));   // dans l'ordre des réglages (export JSON identique)
    b.p("moteur", 4, 56, "M1");
    for (const x of [2, 4, 6]) b.f([x, 16], [x, 18]).f([x, 24], [x, 26]).f([x, 48], [x, 52]);
    b.f([10, 16], [10, 25], [8, 25], [8, 26]).f([8, 48], [8, 52]);
  }
  function exempleVariateurApi(sansFils) {
    const b = plan(sansFils ? "Défi · Relie l'automate au variateur" : "Automate et variateur : deux sens, deux vitesses");
    puissanceVariateur(b);
    automate24(b, 36, progVariateur());
    entrees(b, 36, [["bp_nf", "S1", { num: "11-12" }], ["bp_no", "S2", { num: "13-14" }], ["bp_no", "S3", { num: "13-14" }], ["selecteur", "S4", { num: "13-14", contact: "no" }]]);
    b.p("alim", 16, 48, "", { pot: "0V" });
    if (!sansFils) {
      b.f([25, 30], [25, 32], [12, 32]);     // C0 ← +24V du variateur
      b.f([27, 30], [27, 34], [12, 34]);     // %Q0.0 → LI1 (avant)
      b.f([29, 30], [29, 36], [12, 36]);     // %Q0.1 → LI2 (arrière)
      b.f([45, 30], [45, 44], [12, 44]);     // AQ0 → AI1 (consigne 0-10 V)
      b.f([12, 46], [16, 46]);               // COM du variateur au 0 V commun
    }
    return b.s;
  }
  // cuve : pompe M1 par KM1, niveaux B1 (bas) et B2 (haut) en détecteurs capacitifs 3 fils PNP, automate en Ladder (S et R)
  function progCuve() {
    return { lang: "ladder", noms: { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "B1", "%I0.3": "B2", "%Q0.0": "KM1", "%Q0.1": "H1", "%M0": "AUTO" }, ladder: [
      { com: "S2 : mise en service", l: [{ c: [ct("no", "%I0.1"), N, N, N, N], s: { t: "s", v: "%M0" } }], v: [] },
      { com: "S1 : mise hors service (bouton à ouverture)", l: [{ c: [ct("nf", "%I0.0"), N, N, N, N], s: { t: "r", v: "%M0" } }], v: [] },
      { com: "Sous le niveau bas : la pompe démarre", l: [{ c: [ct("no", "%M0"), ct("nf", "%I0.2"), N, N, N], s: { t: "s", v: "%Q0.0" } }], v: [] },
      { com: "Niveau haut, ou hors service : elle s'arrête", l: [{ c: [ct("no", "%I0.3"), N, N, N, N], s: { t: "r", v: "%Q0.0" } }, { c: [ct("nf", "%M0"), N, N, N, N], s: null }], v: [[1]] },
      { com: "Voyant : pompe en marche", l: [{ c: [ct("no", "%Q0.0"), N, N, N, N], s: { t: "bob", v: "%Q0.1" } }], v: [] }] };
  }
  function exempleCuve(sansProg) {
    const b = plan(sansProg ? "Défi · Remplis la cuve" : "Remplissage d'une cuve (automate, capteurs PNP)");
    puissanceDirecte(b);
    const ap = automate24(b, 36, progCuve());
    if (sansProg) ap.prog = SA.validerProg({ lang: "ladder", noms: progCuve().noms });
    // +24 V en haut (y = 2), 0 V des capteurs juste dessous (y = 4)
    b.p("alim", 22, -1, "", { pot: "+24" }, 0);
    b.f([22, 1], [22, 2], [50, 2]).f([25, 18], [25, 2]);
    b.p("alim", 55, 1, "", { pot: "0V" }, 0);
    b.f([55, 3], [55, 4], [45, 4]);
    b.p("bp_nf", 31, 9, "S1", { num: "11-12" }); b.p("bp_no", 37, 9, "S2", { num: "13-14" });
    b.p("capteur3", 44, 9, "B1", { type: "PNP", sortie: "NO", detection: "capacitif" }); b.p("capteur3", 51, 9, "B2", { type: "PNP", sortie: "NO", detection: "capacitif" });
    b.f([31, 6], [31, 2]).f([37, 6], [37, 2]).f([43, 6], [43, 2]).f([50, 6], [50, 2]).f([45, 6], [45, 4]).f([52, 6], [52, 4]);
    b.f([31, 12], [31, 18]).f([37, 12], [37, 15], [33, 15], [33, 18]).f([44, 12], [44, 16], [35, 16], [35, 18]).f([51, 12], [51, 17], [37, 17], [37, 18]);
    // sorties : L → F2 → F1 95-96 → C0 ; %Q0.0 → KM1 (pompe), %Q0.1 → H1
    b.p("alim", 19, 13, "", { pot: "L" }, 0); b.p("fusible", 19, 19, "F2", { cal: 2 }); b.p("contact_th_nf", 19, 26, "F1", { num: "95-96" });
    b.f([19, 15], [19, 16]).f([19, 22], [19, 23]).f([19, 29], [19, 30], [25, 30]);
    b.p("bobine", 33, 36, "KM1", { tension: "230~" }); b.p("voyant", 39, 36, "H1", { couleur: "vert", tension: "230~" });
    b.f([27, 30], [27, 32], [33, 32], [33, 33]).f([29, 30], [29, 31], [39, 31], [39, 33]);
    b.p("alim", 36, 45, "", { pot: "N" });
    b.f([33, 39], [33, 41], [39, 41], [39, 39]).f([36, 43], [36, 41]);
    b.p("cuve", 58, 34, "PO1", { moteur: "M1", bas: "B1", haut: "B2", duree: 10, conso: 40, niveau: 50 });
    return b.s;
  }
  // tapis : S1 (arrêt, à ouverture), S2 (marche), S3 (acquittement), B1 (cellule optique PNP) ; KM1 le tapis, H1 lot complet
  const NOMS_TAPIS = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "S3", "%I0.3": "B1", "%Q0.0": "KM1", "%Q0.1": "H1", "%C0": "LOT" };
  function progTapisGrafcet() {
    return { lang: "grafcet", noms: Object.assign({}, NOMS_TAPIS), grafcet: {
      etapes: [
        { n: 0, init: true, com: "attente, compteur à 0", actions: [{ t: "r", v: "%C0" }] },
        { n: 1, com: "le tapis avance", actions: [{ t: "n", v: "%Q0.0" }] },
        { n: 2, com: "une caisse de plus", actions: [{ t: "n", v: "%Q0.0" }, { t: "inc", v: "%C0" }] },
        { n: 3, com: "lot complet", actions: [{ t: "n", v: "%Q0.1" }] }],
      transitions: [{ de: [0], vers: [1], r: "S2" }, { de: [1], vers: [2], r: "↑B1" }, { de: [1], vers: [0], r: "/S1" },
        { de: [2], vers: [1], r: "C0.V < 5" }, { de: [2], vers: [3], r: "C0.V >= 5" }, { de: [3], vers: [0], r: "S3" }] } };
  }
  function progTapisLadder() {
    return { lang: "ladder", noms: Object.assign({}, NOMS_TAPIS), ladder: [
      { com: "Chaque caisse devant B1 compte 1 ; à 5, le lot est complet", l: [{ c: [ct("no", "%I0.3"), N, N, N, N], s: { t: "ctu", v: "%C0", p: 5 } }], v: [] },
      { com: "S2 : le tapis démarre, si le lot n'est pas complet", l: [{ c: [ct("no", "%I0.1"), ct("nf", "%C0"), N, N, N], s: { t: "s", v: "%Q0.0" } }], v: [] },
      { com: "S1, ou lot complet : le tapis s'arrête", l: [{ c: [ct("nf", "%I0.0"), N, N, N, N], s: { t: "r", v: "%Q0.0" } }, { c: [ct("no", "%C0"), N, N, N, N], s: null }], v: [[1]] },
      { com: "H1 : lot complet", l: [{ c: [ct("no", "%C0"), N, N, N, N], s: { t: "bob", v: "%Q0.1" } }], v: [] },
      { com: "S3 : acquittement, le compteur repart de 0", l: [{ c: [ct("no", "%I0.2"), N, N, N, N], s: { t: "r", v: "%C0" } }], v: [] }] };
  }
  function exempleTapis(defi) {
    const b = plan(defi ? "Défi · Compte les caisses" : "Tapis : un lot de 5 caisses (GRAFCET)");
    puissanceDirecte(b);
    automate24(b, 36, defi ? { lang: "ladder", noms: Object.assign({}, NOMS_TAPIS) } : progTapisGrafcet());
    // entrées : +24 V en haut (y = 2), 0 V des capteurs juste dessous (y = 4)
    b.p("alim", 22, -1, "", { pot: "+24" }, 0);
    b.f([22, 1], [22, 2], [49, 2]).f([25, 18], [25, 2]);
    b.p("alim", 55, 1, "", { pot: "0V" }, 0);
    b.f([55, 3], [55, 4], [51, 4]);
    b.p("bp_nf", 31, 9, "S1", { num: "11-12" }); b.p("bp_no", 37, 9, "S2", { num: "13-14" }); b.p("bp_no", 43, 9, "S3", { num: "13-14" });
    b.p("capteur3", 50, 9, "B1", { type: "PNP", sortie: "NO", detection: "optique" });
    b.f([31, 6], [31, 2]).f([37, 6], [37, 2]).f([43, 6], [43, 2]).f([49, 6], [49, 2]).f([51, 6], [51, 4]);
    b.f([31, 12], [31, 18]).f([37, 12], [37, 15], [33, 15], [33, 18]).f([43, 12], [43, 16], [35, 16], [35, 18]).f([50, 12], [50, 17], [37, 17], [37, 18]);
    // sorties : L → F2 → F1 95-96 → C0 ; %Q0.0 → KM1 (tapis), %Q0.1 → H1 (lot complet)
    b.p("alim", 19, 13, "", { pot: "L" }, 0); b.p("fusible", 19, 19, "F2", { cal: 2 }); b.p("contact_th_nf", 19, 26, "F1", { num: "95-96" });
    b.f([19, 15], [19, 16]).f([19, 22], [19, 23]).f([19, 29], [19, 30], [25, 30]);
    b.p("bobine", 33, 36, "KM1", { tension: "230~" }); b.p("voyant", 39, 36, "H1", { couleur: "orange", tension: "230~" });
    b.f([27, 30], [27, 32], [33, 32], [33, 33]).f([29, 30], [29, 31], [39, 31], [39, 33]);
    b.p("alim", 36, 45, "", { pot: "N" });
    b.f([33, 39], [33, 41], [39, 41], [39, 39]).f([36, 43], [36, 41]);
    b.p("tapis", 48, 57, "PO1", { moteur: "M1", sens: "1", capteur: "B1", duree: 6, ecart: 30, caisses: 0 });
    return b.s;
  }
  // tapis de tri : S2 (départ), S3 (acquittement), S4 et S5 (vérin rentré, sorti), B1 (cellule en bout de tapis) ;
  // KM1 le tapis, YV1 l'électrovanne du vérin (le volet envoie les caisses dans le bac 2), H1 lot complet
  const NOMS_TRI = { "%I0.0": "S2", "%I0.1": "S3", "%I0.2": "S4", "%I0.3": "S5", "%I0.4": "B1", "%Q0.0": "KM1", "%Q0.1": "YV1", "%Q0.2": "H1", "%C0": "LOT" };
  function progTri() {
    return { lang: "grafcet", noms: Object.assign({}, NOMS_TRI), grafcet: {
      etapes: [
        { n: 0, init: true, com: "attente, compteur à 0", actions: [{ t: "r", v: "%C0" }] },
        { n: 10, com: "le tapis avance", actions: [{ t: "n", v: "%Q0.0" }] },
        { n: 11, com: "tapis arrêté", actions: [] },
        { n: 20, com: "volet vers le bac 1", actions: [] },
        { n: 21, com: "+1, volet vers le bac 2", actions: [{ t: "inc", v: "%C0" }, { t: "n", v: "%Q0.1" }] },
        { n: 22, com: "+1, volet vers le bac 1", actions: [{ t: "inc", v: "%C0" }] },
        { n: 23, com: "lot trié", actions: [] },
        { n: 30, com: "lot complet", actions: [{ t: "n", v: "%Q0.2" }] }],
      transitions: [
        { de: [0], vers: [10, 20], r: "S2 · S4" }, { de: [10], vers: [11], r: "C0.V >= 6" },
        { de: [20], vers: [21], r: "↓B1" }, { de: [21], vers: [22], r: "↓B1" }, { de: [22], vers: [20], r: "C0.V < 6" }, { de: [22], vers: [23], r: "C0.V >= 6" },
        { de: [11, 23], vers: [30], r: "S4" }, { de: [30], vers: [0], r: "S3" }] } };
  }
  function exempleTri(defi) {
    const b = plan(defi ? "Défi · Deux choses en même temps" : "Tapis de tri : un bac sur deux (GRAFCET en ET)");
    puissanceDirecte(b);
    const pr = progTri();
    if (defi) pr.grafcet.transitions = pr.grafcet.transitions.filter((tr) => tr.de.length === 1 && tr.vers.length === 1);
    automate24(b, 36, pr);
    // entrées : +24 V en haut (y = 2), 0 V de la cellule juste dessous (y = 4)
    b.p("alim", 22, -1, "", { pot: "+24" }, 0);
    b.f([22, 1], [22, 2], [55, 2]).f([25, 18], [25, 2]);
    b.p("alim", 61, 1, "", { pot: "0V" }, 0);
    b.f([61, 3], [61, 4], [57, 4], [57, 6]);
    b.p("bp_no", 31, 9, "S2", { num: "13-14" }); b.p("bp_no", 37, 9, "S3", { num: "13-14" });
    b.p("fdc_no", 43, 9, "S4", { num: "13-14" }); b.p("fdc_no", 49, 9, "S5", { num: "13-14" });
    b.p("capteur3", 56, 9, "B1", { type: "PNP", sortie: "NO", detection: "optique" });
    b.f([31, 6], [31, 2]).f([37, 6], [37, 2]).f([43, 6], [43, 2]).f([49, 6], [49, 2]).f([55, 6], [55, 2]);
    b.f([31, 12], [31, 18]).f([37, 12], [37, 13], [33, 13], [33, 18]).f([43, 12], [43, 14], [35, 14], [35, 18]).f([49, 12], [49, 15], [37, 15], [37, 18]).f([56, 12], [56, 16], [39, 16], [39, 18]);
    // sorties : L → F2 → F1 95-96 → C0 ; %Q0.0 → KM1 (tapis), %Q0.1 → YV1 (vérin), %Q0.2 → H1 (lot complet)
    b.p("alim", 19, 13, "", { pot: "L" }, 0); b.p("fusible", 19, 19, "F2", { cal: 2 }); b.p("contact_th_nf", 19, 26, "F1", { num: "95-96" });
    b.f([19, 15], [19, 16]).f([19, 22], [19, 23]).f([19, 29], [19, 30], [25, 30]);
    b.p("bobine", 33, 36, "KM1", { tension: "230~" }); b.p("electrovanne", 39, 36, "YV1", { tension: "230~" }); b.p("voyant", 47, 36, "H1", { couleur: "orange", tension: "230~" });
    b.f([27, 30], [27, 33], [33, 33]).f([29, 30], [29, 32], [39, 32], [39, 33]).f([31, 30], [31, 31], [47, 31], [47, 33]);
    b.p("alim", 39, 45, "", { pot: "N" });
    b.f([33, 39], [33, 41], [47, 41], [47, 39]).f([39, 39], [39, 41]).f([39, 43], [39, 41]);
    b.p("tri", 46, 60, "PO1", { moteur: "M1", sens: "1", capteur: "B1", verin: "YV1", rentre: "S4", sorti: "S5", duree: 6, ecart: 30, caisses: 0, course: 0.5 });
    return b.s;
  }
  // tapis de tri surveillé : un deuxième GRAFCET (étapes 50, 51) surveille le vérin. S'il n'est pas sorti (S5) 1 s après
  // l'ordre (étape 21), ou pas rentré (S4) 1 s après (étape 20) : défaut, le tapis s'arrête (KM1 si /X51) et H2 clignote (%S6)
  function progTriSurveille() {
    const P = progTri(), G = P.grafcet;
    P.noms["%Q0.3"] = "H2";
    G.etapes.find((e) => e.n === 10).actions = [{ t: "n", v: "%Q0.0", si: "/X51" }];
    G.etapes.push({ n: 50, init: true, com: "surveillance du vérin", actions: [] }, { n: 51, com: "défaut vérin", actions: [{ t: "n", v: "%Q0.3", si: "%S6" }] });
    G.transitions.push({ de: [50], vers: [51], r: "t/X21/1s · /S5 + t/X20/1s · /S4" }, { de: [51], vers: [50], r: "↑S3" });
    return P;
  }
  function exempleTriSurveille(defi) {
    const b = plan(defi ? "Défi · Le vérin se bloque" : "Tapis de tri surveillé : défaut du vérin");
    puissanceDirecte(b);
    const pr = progTriSurveille();
    if (defi) {
      pr.grafcet.transitions = pr.grafcet.transitions.filter((tr) => tr.de[0] !== 50 && tr.de[0] !== 51);
      pr.grafcet.etapes.find((e) => e.n === 10).actions = [{ t: "n", v: "%Q0.0" }];
    }
    automate24(b, 36, pr);
    // entrées : comme le tapis de tri
    b.p("alim", 22, -1, "", { pot: "+24" }, 0);
    b.f([22, 1], [22, 2], [55, 2]).f([25, 18], [25, 2]);
    b.p("alim", 61, 1, "", { pot: "0V" }, 0);
    b.f([61, 3], [61, 4], [57, 4], [57, 6]);
    b.p("bp_no", 31, 9, "S2", { num: "13-14" }); b.p("bp_no", 37, 9, "S3", { num: "13-14" });
    b.p("fdc_no", 43, 9, "S4", { num: "13-14" }); b.p("fdc_no", 49, 9, "S5", { num: "13-14" });
    b.p("capteur3", 56, 9, "B1", { type: "PNP", sortie: "NO", detection: "optique" });
    b.f([31, 6], [31, 2]).f([37, 6], [37, 2]).f([43, 6], [43, 2]).f([49, 6], [49, 2]).f([55, 6], [55, 2]);
    b.f([31, 12], [31, 18]).f([37, 12], [37, 13], [33, 13], [33, 18]).f([43, 12], [43, 14], [35, 14], [35, 18]).f([49, 12], [49, 15], [37, 15], [37, 18]).f([56, 12], [56, 16], [39, 16], [39, 18]);
    // sorties en escalier : %Q0.0 → KM1, %Q0.1 → YV1, %Q0.2 → H1 (lot complet), %Q0.3 → H2 (défaut, rouge)
    b.p("alim", 19, 13, "", { pot: "L" }, 0); b.p("fusible", 19, 19, "F2", { cal: 2 }); b.p("contact_th_nf", 19, 26, "F1", { num: "95-96" });
    b.f([19, 15], [19, 16]).f([19, 22], [19, 23]).f([19, 29], [19, 30], [25, 30]);
    b.p("bobine", 33, 38, "KM1", { tension: "230~" }); b.p("electrovanne", 39, 38, "YV1", { tension: "230~" });
    b.p("voyant", 47, 38, "H1", { couleur: "orange", tension: "230~" }); b.p("voyant", 53, 38, "H2", { couleur: "rouge", tension: "230~" });
    b.f([27, 30], [27, 34], [33, 34], [33, 35]).f([29, 30], [29, 33], [39, 33], [39, 35]).f([31, 30], [31, 32], [47, 32], [47, 35]).f([33, 30], [33, 31], [53, 31], [53, 35]);
    b.p("alim", 39, 47, "", { pot: "N" });
    b.f([33, 41], [33, 43], [53, 43], [53, 41]).f([39, 41], [39, 43]).f([47, 41], [47, 43]).f([39, 45], [39, 43]);
    b.p("tri", 46, 62, "PO1", { moteur: "M1", sens: "1", capteur: "B1", verin: "YV1", rentre: "S4", sorti: "S5", duree: 6, ecart: 30, caisses: 0, course: 0.5 });
    return b.s;
  }
  // va-et-vient en logique câblée : S2 lance le chariot à droite, S4 le renvoie à gauche, S3 l'arrête
  function exempleVaEtVient(defi) {
    const b = plan(defi ? "Défi · Le chariot revient tout seul" : "Va-et-vient d'un chariot (logique câblée)");
    puissanceInversion(b);
    b.p("alim", 28, 1, "", { pot: "L" });
    b.p("fusible", 28, 7, "F2", { cal: 2 });
    b.p("contact_th_nf", 28, 14, "F1", { num: "95-96" });
    b.p("bp_nf", 28, 21, "S1", { num: "11-12" });
    b.p("bp_no", 28, 28, "S2", { num: "13-14" });
    b.p("contact_no", 34, 28, "KM1", { num: "13-14" });
    if (!defi) b.p("fdc_nf", 28, 35, "S4", { num: "11-12" });
    b.p("contact_nf", 28, 42, "KM2", { num: "21-22" });
    b.p("bobine", 28, 49, "KM1", { tension: "230~" });
    if (!defi) b.p("fdc_no", 42, 28, "S4", { num: "13-14" });
    b.p("contact_no", 48, 28, "KM2", { num: "13-14" });
    b.p("fdc_nf", 42, 35, "S3", { num: "11-12" });
    b.p("contact_nf", 42, 42, "KM1", { num: "21-22" });
    b.p("bobine", 42, 49, "KM2", { tension: "230~" });
    b.p("alim", 28, 55, "", { pot: "N" });
    b.f([28, 3], [28, 4]).f([28, 10], [28, 11]).f([28, 17], [28, 18]).f([28, 24], [28, 25]);
    b.f([28, 25], [34, 25]).f([34, 31], [28, 31]).f([28, 24], [42, 24], [42, 25]).f([42, 25], [48, 25]).f([48, 31], [42, 31]);
    b.f([28, 31], [28, 32]).f([28, 38], [28, 39]).f([28, 45], [28, 46]);
    b.f([42, 31], [42, 32]).f([42, 38], [42, 39]).f([42, 45], [42, 46]);
    b.f([28, 52], [28, 53]).f([42, 52], [42, 53], [28, 53]);
    b.p("chariot", 30, 63, "PO1", { moteur: "M1", sens: "1", gauche: "S3", droite: "S4", duree: 4, depart: "gauche" });
    return b.s;
  }
  function exempleVariateurPot(sansPot) {
    const b = plan(sansPot ? "Défi · Le potentiomètre de vitesse" : "Variateur : marche avant/arrière et potentiomètre");
    puissanceVariateur(b);
    b.p("interrupteur", 20, 30, "S2", { num: "13-14" });
    b.p("interrupteur", 26, 30, "S3", { num: "13-14" });
    b.f([12, 32], [16, 32], [16, 25], [26, 25], [26, 27]).f([20, 25], [20, 27]);
    b.f([20, 33], [20, 34], [12, 34]).f([26, 33], [26, 36], [12, 36]);
    b.p("potentiometre", 16, 44, "R1", { pos: 50 });
    if (!sansPot) b.f([12, 42], [14, 42]).f([12, 44], [14, 44]).f([12, 46], [14, 46]);
    return b.s;
  }

  /* ---------- démarreur progressif ---------- */
  // puissance : réseau (ou groupe électrogène de o.groupe kVA), Q1, le démarreur U1, M1 (o.kw kW) ; x = 2, 4, 6
  function puissanceDemarreur(b, o) {
    o = o || {};
    b.p("reseau", 2, 14, "", o.groupe ? { source: "groupe", kva: o.groupe } : null);
    b.p("disj_moteur", 4, 21, "Q1", { cal: o.cal || 25 });
    b.p("demarreur", 4, 31, "U1", o.ds || {});
    b.p("moteur", 4, 50, "M1", { puissance: o.kw || 11 });
    for (const x of [2, 4, 6]) b.f([x, 16], [x, 18]).f([x, 24], [x, 26]).f([x, 42], [x, 46]);
    b.f([10, 16], [10, 25], [8, 25], [8, 26]).f([8, 42], [8, 46]);
  }
  // commande deux fils : S1 (interrupteur) entre le +24V et RUN du démarreur ; H1 s'allume quand le démarrage est fini (R2A-R2C)
  function commandeDemarreur(b, o) {
    o = o || {};
    b.p("interrupteur", 20, 41, "S1", { nom: "Marche", num: "13-14" });
    b.p("alim", 22, 28, "", { pot: "L" });
    b.p("voyant", 28, 37, "H1", { nom: "Démarré", couleur: "vert" });
    b.p("alim", 28, 44, "", { pot: "N" });
    if (!o.sansS1) b.f([12, 36], [20, 36], [20, 38]).f([20, 44], [20, 46], [14, 46], [14, 38], [12, 38]);   // +24V → S1 → RUN
    b.f([22, 30], [22, 32], [12, 32]).f([12, 34], [28, 34]).f([28, 40], [28, 42]);                         // L → R2A ; R2C → H1 → N
  }
  function exempleDemarreur(o) {
    o = o || {};
    const b = plan(o.titre || "Démarreur progressif : la pointe de courant limitée");
    puissanceDemarreur(b, o);
    commandeDemarreur(b, o);
    return b.s;
  }

  /* ---------- arrêt d'urgence sur module de sécurité ---------- */
  // puissance : réseau, Q1 (disjoncteur-moteur), KM1 et KM2 en série (redondance), M1 ; commande en 24 V continu par le module
  // de sécurité KA1 : canaux S11-S12 et S21-S22 par les deux contacts de l'arrêt d'urgence S0 ; boucle S33-S34 : le bouton de
  // réarmement S3 et les contacts NF de KM1 et KM2 (boucle de retour) ; sorties 13-14 → KM1, 23-24 → KM2, 41-42 → H1
  function exempleSecurite(o) {
    o = o || {};
    const b = plan(o.titre || "Arrêt d'urgence sur module de sécurité");
    b.p("reseau", 2, 0);
    b.p("disj_moteur", 4, 7, "Q1", { cal: 6 });
    b.p("poles", 4, 15, "KM1");
    b.p("poles", 4, 23, "KM2");
    b.p("moteur", 4, 32, "M1");
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 4]).f([x, 10], [x, 12]).f([x, 18], [x, 20]).f([x, 26], [x, 28]);
    b.f([10, 2], [10, 27], [8, 27], [8, 28]);
    b.p("module", 30, 24, "KA1", { tension: "24=" });
    b.p("arret_urgence", 21, 12, "S0", { num: "11-12" });
    b.p("arret_urgence", 32, 12, "S0", { num: "21-22" });
    b.p("bp_no", 21, 32, "S3", { nom: "Réarmement", num: "13-14" });
    b.p("contact_nf", 21, 39, "KM1", { num: "21-22" });
    b.p("contact_nf", 21, 46, "KM2", { num: "21-22" });
    b.p("bobine", 30, 33, "KM1", { tension: "24=" });
    b.p("bobine", 37, 33, "KM2", { tension: "24=" });
    b.p("voyant", 44, 33, "H1", { nom: "AU", couleur: "orange", tension: "24=" });
    b.p("alim", 18, 17, "", { pot: "+24" }); b.p("alim", 37, 15, "", { pot: "+24" });
    b.p("alim", 15, 32, "", { pot: "0V" }); for (const x of [30, 37, 44]) b.p("alim", x, 39, "", { pot: "0V" });
    b.f([18, 19], [18, 20]).f([18, 28], [18, 30], [15, 30]);                                   // A1 au +24 V, A2 au 0 V
    b.f([33, 17], [41, 17]).f([33, 17], [33, 20]).f([37, 17], [37, 20]).f([41, 17], [41, 20]);  // le +24 V des sorties
    b.f([33, 28], [33, 29], [30, 29], [30, 30]).f([37, 28], [37, 30]).f([41, 28], [41, 29], [44, 29], [44, 30]);   // 14 → KM1, 24 → KM2, 42 → H1
    for (const x of [30, 37, 44]) b.f([x, 36], [x, 37]);
    if (!o.sansCanaux) b.f([21, 20], [21, 15]).f([21, 9], [21, 7], [23, 7], [23, 20]).f([27, 20], [27, 7], [32, 7], [32, 9]).f([32, 15], [32, 16], [29, 16], [29, 20]);
    if (!o.sansBoucle) b.f([21, 28], [21, 29]).f([21, 35], [21, 36]).f([21, 42], [21, 43]).f([21, 49], [21, 50], [23, 50], [23, 28]);
    return b.s;
  }

  /* ---------- les exemples ---------- */
  /* ---------- les systèmes du labo : barrière, monte-charge, station de pompage ---------- */
  // jusqu'à 8 entrées sans croisement : les appareils en ligne (tous les 6 pas), leurs fils descendent en escalier vers %I0.k
  function entreesP(b, ax, L, pot) {   // pot : le potentiel des entrées (+24 V ; la phase L pour l'automate 230 V)
    const yd = L.length > 7 ? 5 : 7, yb = yd - 5, x0 = ax - 5, xs = L.map((_, k) => x0 + 6 * k);
    b.p("alim", ax - 8, yb - 3, "", { pot: pot || "+24" }, 0);
    b.f([ax - 11, 18], [ax - 11, yb], [xs[xs.length - 1], yb]).f([ax - 8, yb - 1], [ax - 8, yb]);
    L.forEach(([type, ref, p], k) => {
      const x = xs[k]; b.p(type, x, yd, ref, p);
      b.f([x, yb], [x, yd - 3]);
      if (k === 0) b.f([x, yd + 3], [x, 18]); else b.f([x, yd + 3], [x, yd + 4 + k], [x0 + 2 * k, yd + 4 + k], [x0 + 2 * k, 18]);
    });
  }
  // les sorties %Q0.0 à %Q0.3 vers leurs charges, en escalier vers la droite (colonnes x = ax − 2 + 6i) ; C0 ← L par F (et un
  // contact 95-96 si th) ; une colonne = une charge (y = 45) ou deux en série (y = 38 et 45) ; N en bas (y = 50)
  function sortiesP(b, ax, L, o) {
    o = o || {};
    const xl = ax - 17;
    b.p("alim", xl, 13, "", { pot: "L" }, 0); b.p("fusible", xl, 19, o.fusible || "F2", { cal: 2 });
    b.f([xl, 15], [xl, 16]);
    if (o.th) { b.p("contact_th_nf", xl, 26, o.th, { num: "95-96" }); b.f([xl, 22], [xl, 23]).f([xl, 29], [xl, 30], [ax - 11, 30]); }
    else b.f([xl, 22], [xl, 30], [ax - 11, 30]);
    const n = L.length, X = L.map((_, i) => ax - 2 + (o.pas || 6) * i);   // o.pas : l'écart entre deux récepteurs (une électrovanne est plus large)
    L.forEach(([k, ch], i) => {
      const xq = ax - 9 + 2 * k + (k >= 4 ? 2 : 0), r = 31 + (n - 1 - i), x = X[i], deux = ch.length > 1;   // %Q0.4 à %Q0.7 : après C1
      b.f([xq, 30], [xq, r], [x, r], [x, deux ? 35 : 42]);
      if (deux) { b.p(ch[0][0], x, 38, ch[0][1], ch[0][2]); b.p(ch[1][0], x, 45, ch[1][1], ch[1][2]); b.f([x, 41], [x, 42]); }
      else b.p(ch[0][0], x, 45, ch[0][1], ch[0][2]);
      b.f([x, 48], [x, 50]);
    });
    if (L.some(([k]) => k >= 4)) b.f([xl, 30], [xl, 31 + n], [ax - 1, 31 + n], [ax - 1, 30]);   // C1, le commun de %Q0.4 à %Q0.7 : la même phase, par en dessous
    b.f([X[0], 50], [X[n - 1], 50]);
    b.p("alim", X[0] + 3, 52, "", { pot: "N" });
  }
  // barrière levante (comme la DECMA-PARK du labo) : B1 (boucle amont) et S2 (badge) lèvent la lisse (KM1) jusqu'à S3 ;
  // H1 (vert) : passez ; la voiture passe sur B2 (boucle aval) ; quand elle l'a quittée, la lisse se baisse (KM2) jusqu'à S4.
  // Sécurité : une voiture sur B2 pendant la descente → la lisse remonte. H2 (rouge) sinon.
  const NOMS_BARRIERE = { "%I0.0": "S2", "%I0.1": "S3", "%I0.2": "S4", "%I0.3": "B1", "%I0.4": "B2", "%Q0.0": "KM1", "%Q0.1": "KM2", "%Q0.2": "H1", "%Q0.3": "H2" };
  function progBarriere() {
    return { lang: "grafcet", noms: Object.assign({}, NOMS_BARRIERE), grafcet: {
      etapes: [{ n: 0, init: true, com: "baissée, feu rouge", actions: [{ t: "n", v: "%Q0.3" }] },
        { n: 1, com: "lever la lisse", actions: [{ t: "n", v: "%Q0.0" }, { t: "n", v: "%Q0.3" }] },
        { n: 2, com: "levée : passez (feu vert)", actions: [{ t: "n", v: "%Q0.2" }] },
        { n: 3, com: "la voiture passe", actions: [{ t: "n", v: "%Q0.3" }] },
        { n: 4, com: "baisser la lisse", actions: [{ t: "n", v: "%Q0.1" }, { t: "n", v: "%Q0.3" }] }],
      transitions: [{ de: [0], vers: [1], r: "B1 · S2" }, { de: [1], vers: [2], r: "S3" }, { de: [2], vers: [3], r: "B2" }, { de: [3], vers: [4], r: "/B2" },
        { de: [4], vers: [0], r: "S4 · /B2" }, { de: [4], vers: [1], r: "B2" }] } };
  }
  function exempleBarriere(sansProg) {
    const b = plan(sansProg ? "Défi · La barrière du parking" : "Barrière levante de parking (GRAFCET)");
    puissanceInversion(b);
    const ap = automate24(b, 40, progBarriere());
    if (sansProg) ap.prog = SA.validerProg({ lang: "grafcet", noms: progBarriere().noms });
    entreesP(b, 40, [["bp_no", "S2", { num: "13-14" }], ["fdc_no", "S3", { num: "13-14" }], ["fdc_no", "S4", { num: "13-14" }], ["capteur", "B1", { num: "13-14" }], ["capteur", "B2", { num: "13-14" }]]);
    sortiesP(b, 40, [[0, [["contact_nf", "KM2", { num: "21-22" }], ["bobine", "KM1", { tension: "230~" }]]], [1, [["contact_nf", "KM1", { num: "21-22" }], ["bobine", "KM2", { tension: "230~" }]]],
      [2, [["voyant", "H1", { couleur: "vert", tension: "230~" }]]], [3, [["voyant", "H2", { couleur: "rouge", tension: "230~" }]]]], { th: "F1" });
    b.p("barriere", 46, 64, "PO1", { moteur: "M1", sens: "1", haut: "S3", bas: "S4", amont: "B1", aval: "B2", duree: 3, badge: "S2", vert: "H1", rouge: "H2" });
    return b.s;
  }
  // monte-charge à deux vitesses (un exercice : le vrai du labo est exempleMonteChargeLabo, plus bas) : S2 monte, S3 descend, porte
  // fermée (S4) et S1 (arrêt) obligatoires ; grande vitesse (LI4 : SP3 = 40 Hz) jusqu'au capteur de ralentissement, petite vitesse
  // (LI3 : SP2 = 10 Hz) jusqu'à l'étage
  const NOMS_MC = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "S3", "%I0.3": "S4", "%I0.4": "B1", "%I0.5": "B2", "%I0.6": "B3", "%I0.7": "B4",
    "%Q0.0": "MONTEE", "%Q0.1": "DESCENTE", "%Q0.2": "PV", "%Q0.3": "GV" };
  function progMonteCharge() {
    const n = (v) => ({ t: "n", v });
    return { lang: "grafcet", noms: Object.assign({}, NOMS_MC), grafcet: {
      etapes: [{ n: 0, init: true, com: "cabine arrêtée", actions: [] },
        { n: 10, com: "monter vite", actions: [n("%Q0.0"), n("%Q0.3")] }, { n: 11, com: "monter lentement", actions: [n("%Q0.0"), n("%Q0.2")] },
        { n: 20, com: "descendre vite", actions: [n("%Q0.1"), n("%Q0.3")] }, { n: 21, com: "descendre lentement", actions: [n("%Q0.1"), n("%Q0.2")] }],
      transitions: [{ de: [0], vers: [10], r: "S2 · /S3 · S4 · S1 · /B2" }, { de: [0], vers: [20], r: "S3 · /S2 · S4 · S1 · /B1" },
        { de: [10], vers: [11], r: "B4 · S4 · S1" }, { de: [10], vers: [0], r: "/S4 + /S1" }, { de: [11], vers: [0], r: "B2 + /S4 + /S1" },
        { de: [20], vers: [21], r: "B3 · S4 · S1" }, { de: [20], vers: [0], r: "/S4 + /S1" }, { de: [21], vers: [0], r: "B1 + /S4 + /S1" }] } };
  }
  function exempleMonteCharge(sansProg) {
    const b = plan(sansProg ? "Défi · Le monte-charge ralentit" : "Monte-charge : automate et variateur (GRAFCET)");
    puissanceVariateur(b, { sp2: 10, sp3: 40 });
    const ap = automate24(b, 36, progMonteCharge());
    if (sansProg) ap.prog = SA.validerProg({ lang: "grafcet", noms: progMonteCharge().noms });
    entreesP(b, 36, [["bp_nf", "S1", { num: "11-12" }], ["bp_no", "S2", { num: "13-14" }], ["bp_no", "S3", { num: "13-14" }], ["fdc_no", "S4", { num: "13-14" }],
      ["capteur", "B1", { num: "13-14" }], ["capteur", "B2", { num: "13-14" }], ["capteur", "B3", { num: "13-14" }], ["capteur", "B4", { num: "13-14" }]]);
    b.p("alim", 16, 48, "", { pot: "0V" });
    b.f([25, 30], [25, 32], [12, 32]);     // C0 ← +24V du variateur
    b.f([27, 30], [27, 34], [12, 34]);     // %Q0.0 → LI1 (montée)
    b.f([29, 30], [29, 36], [12, 36]);     // %Q0.1 → LI2 (descente)
    b.f([31, 30], [31, 38], [12, 38]);     // %Q0.2 → LI3 (petite vitesse, SP2)
    b.f([33, 30], [33, 40], [12, 40]);     // %Q0.3 → LI4 (grande vitesse, SP3)
    b.f([12, 46], [16, 46]);               // COM du variateur au 0 V commun
    b.p("montecharge", 58, 46, "PO1", { moteur: "M1", sens: "1", bas: "B1", haut: "B2", ralbas: "B3", ralhaut: "B4", porte: "S4", duree: 8, depart: "bas" });
    return b.s;
  }

  /* ---------- le monte-charge du labo (4 décembre) : « Monte charge TWIDO », DEC Industrie, réf. 019100 (2006, modifié en 2009),
     redessiné d'après son dossier (schéma électrique, folios 02 à 05 ; documentation technique) avec ses repères, sur un folio.
     Puissance : Q1 (interrupteur-sectionneur 4 pôles), F1 (sectionneur porte-fusibles 4 A aM) ; F5 → L1, le voyant « sous tension » ;
     Q2 (disjoncteur-moteur), KA1 (le contacteur de ligne), VAR1 (ATV31, la vitesse par P1, « 0-50 Hz » sur la porte), M1 (le
     moto-réducteur à frein) ; F3 → AL2 (24 V continu, la commande) ; F2 → AL1 (48 V, le frein), F4, KA2 (le relais de pilotage du
     frein, que commande le relais R2 du variateur), FR1 (le frein). Commande (folio 03) : la ligne de sécurité S1 (arrêt d'urgence de
     l'étage 1), AU (étage 2), S2 et S3 (surcourses bas et haut), S4 (porte de la machinerie), S5 (arrêt d'urgence de l'armoire), S6
     (arrêt), S7 (marche) et KA1 qui se maintient. L'automate TWIDO (TWDLMDA20DRT) : entrées S8 (appel étage 1), S9 (renvoi étage 1),
     S10 (renvoi étage 2), S11 (appel étage 2), S12 (porte étage 1), S13 (porte étage 2), S14 et S15 (position de la cabine, le capteur
     multi-position : une boule par étage sur le câble), S16 (porte étage 1 ouverte), KA1 (mise en service) ; sorties LI1 (montée) et
     LI2 (descente) vers le variateur, L2 et L3 (rouges : indisponible), L4 et L5 (buzzers), L6 et L7 (verts : étage 1), L8 et L9
     (blancs : étage 2). Pas dessinés : les borniers X1, X2 et les connecteurs X3, X4, la passerelle Ethernet 499TWD01100.
     Notes : le folio 02 appelle AL1 « transformateur de sécurité 48 Vdc » ; la nomenclature donne un transformateur ABL6TD10B
     (2 × 24 V) et la notice parle de la « protection secondaire alimentation 48 Vac » (F4) : il est dessiné en 48 V ~. Le folio 07
     (connecteurs) inverse S15 et S16 ; on suit le folio 04 et le programme. Le contact S12 : à ouverture (folio 04) ; le voyant vert
     (« présence de la cabine à l'étage 1 », notice p. 10) s'allume quand il est ouvert : il est actionné quand la cabine est en face
     de la porte de l'étage 1 (son verrou). ---------- */
  const NOMS_MC_LABO = { "%I0.0": "S8", "%I0.1": "S9", "%I0.2": "S10", "%I0.3": "S11", "%I0.4": "S12", "%I0.5": "S13", "%I0.6": "S14", "%I0.7": "S15",
    "%I0.8": "S16", "%I0.9": "KA1", "%Q0.0": "LI1", "%Q0.1": "LI2", "%Q0.2": "L2L3", "%Q0.3": "L4", "%Q0.4": "L5", "%Q0.5": "L6L7", "%Q0.6": "L8L9" };
  // le programme du Twido (le même en 2009 et en 2016), en Ladder. Le vrai : en liste d'instructions ; ses buzzers sont des
  // temporisations TP de 2 s lancées au front montant de S14 (S15) : ici un TOF sur le front montant, la même impulsion.
  // Pas repris : le mode distant (%M10 à %M18, écrits par la supervision Ethernet, à 0 sur la maquette) et la copie des
  // entrées dans %M0 à %M9 (pour la supervision)
  function progMcLabo() {
    const L = (c, s) => ({ c: c.concat([N, N, N, N, N]).slice(0, 5), s: s || null });
    return { lang: "ladder", noms: Object.assign({}, NOMS_MC_LABO), ladder: [
      { com: "APPEL ÉTAGE 1 : S8 (appel) ou S9 (renvoi), portes fermées (S13, S16), en service (KA1), pas en montée → descente (LI2)",
        l: [L([ct("no", "%I0.0"), ct("no", "%I0.5"), ct("no", "%I0.8"), ct("no", "%I0.9"), ct("nf", "%Q0.0")], { t: "s", v: "%Q0.1" }), L([ct("no", "%I0.1")])], v: [[1]] },
      { com: "ARRÊT ÉTAGE 1 : la cabine est à l'étage 1 (S14), ou hors service, ou une porte ouverte",
        l: [L([ct("no", "%I0.6")], { t: "r", v: "%Q0.1" }), L([ct("nf", "%I0.9")]), L([ct("nf", "%I0.5")]), L([ct("nf", "%I0.8")])], v: [[1], [1], [1]] },
      { com: "APPEL ÉTAGE 2 : S11 (appel) ou S10 (renvoi), portes fermées, en service, pas en descente → montée (LI1)",
        l: [L([ct("no", "%I0.3"), ct("no", "%I0.5"), ct("no", "%I0.8"), ct("no", "%I0.9"), ct("nf", "%Q0.1")], { t: "s", v: "%Q0.0" }), L([ct("no", "%I0.2")])], v: [[1]] },
      { com: "ARRÊT ÉTAGE 2 : la cabine est à l'étage 2 (S15), ou hors service, ou une porte ouverte",
        l: [L([ct("no", "%I0.7")], { t: "r", v: "%Q0.0" }), L([ct("nf", "%I0.9")]), L([ct("nf", "%I0.5")]), L([ct("nf", "%I0.8")])], v: [[1], [1], [1]] },
      { com: "VOYANTS VERTS (L6, L7) : la cabine à l'étage 1 (S12 ouvert) ; ils clignotent pendant la descente",
        l: [L([ct("nf", "%I0.4"), FIL], { t: "bob", v: "%Q0.5" }), L([ct("no", "%Q0.1"), ct("no", "%S6")])], v: [[2]] },
      { com: "VOYANTS BLANCS (L8, L9) : la cabine à l'étage 2 (S15) ; ils clignotent pendant la montée",
        l: [L([ct("no", "%I0.7"), FIL], { t: "bob", v: "%Q0.6" }), L([ct("no", "%Q0.0"), ct("no", "%S6")])], v: [[2]] },
      { com: "VOYANTS ROUGES (L2, L3) : indisponible, une porte est ouverte", l: [L([ct("nf", "%I0.5")], { t: "bob", v: "%Q0.2" }), L([ct("nf", "%I0.8")])], v: [[1]] },
      { com: "BUZZER DE L'ÉTAGE 1 : 2 s quand la cabine arrive (front montant de S14)", l: [L([ct("p", "%I0.6")], { t: "tof", v: "%TM0", p: 2 })], v: [] },
      { com: "", l: [L([ct("no", "%TM0")], { t: "bob", v: "%Q0.3" })], v: [] },
      { com: "BUZZER DE L'ÉTAGE 2 : 2 s quand la cabine arrive (front montant de S15)", l: [L([ct("p", "%I0.7")], { t: "tof", v: "%TM1", p: 2 })], v: [] },
      { com: "", l: [L([ct("no", "%TM1")], { t: "bob", v: "%Q0.4" })], v: [] }] };
  }
  function exempleMonteChargeLabo(o) {
    o = o || {};
    const b = plan(o.titre || "Monte-charge du labo (DEC Industrie, automate Twido)");
    // --- l'arrivée : Q1 (4 pôles), F1 (3 fusibles 4 A aM, le neutre passe) ; les barres L1 (y 21), L2 (22), L3 (23), N (24) ; le PE ---
    b.p("reseau", 2, 0);
    b.p("inter_sect", 5, 7, "Q1", { poles: 4, etat: "ferme" });
    b.p("sectionneur", 4, 15, "F1", { cal: 4 });
    for (const x of [2, 4, 6, 8]) b.f([x, 2], [x, 4]);
    for (const x of [2, 4, 6]) b.f([x, 10], [x, 12]);
    b.f([2, 18], [2, 21], [54, 21]).f([4, 18], [4, 22], [56, 22]).f([6, 18], [6, 23], [58, 23]).f([8, 10], [8, 24], [32, 24]);
    b.f([10, 2], [10, 5], [62, 5], [62, 40], [60, 40], [60, 41]);                                // PE : au variateur, qui le passe au moteur
    // --- F5 → L1, le voyant blanc « sous tension » (entre L2 et N) ---
    b.p("fusible", 12, 28, "F5", { cal: 2 }); b.p("voyant", 12, 36, "L1", { couleur: "blanc", tension: "230~" });
    b.f([12, 22], [12, 25]).f([12, 31], [12, 33]).f([12, 39], [12, 41], [16, 41], [16, 24]);
    // --- F3 → AL2, le 24 V continu de la commande (fil 227 : +24 V ; fil 226 : 0 V) ---
    b.p("fusible", 22, 28, "F3", { cal: 2 }); b.p("alim24", 24, 37, "AL2");
    b.f([22, 22], [22, 25]).f([22, 31], [22, 34]).f([26, 24], [26, 34]);
    // --- F2 → AL1 (48 V) → F4 → KA2 (ses deux contacts) → FR1, le frein du moto-réducteur ---
    b.p("fusible", 34, 28, "F2", { cal: 2 }); b.p("transfo", 33, 36, "AL1", { prim: 230, sec: 48 });
    b.f([34, 21], [34, 25]).f([34, 31], [34, 32]).f([32, 24], [32, 32]);
    b.p("fusible", 34, 44, "F4", { cal: 2 }); b.f([34, 40], [34, 41]);
    b.p("contact_no", 34, 51, "KA2", { num: "1-2" }); b.p("contact_no", 30, 51, "KA2", { num: "3-4" });
    b.f([34, 47], [34, 48]).f([32, 40], [32, 43], [30, 43], [30, 48]);
    b.p("frein", 38, 59, "FR1", { tension: "48~" });
    b.f([34, 54], [34, 56], [38, 56]).f([38, 62], [38, 64], [30, 64], [30, 54]);
    // --- le départ du moteur : Q2, KA1, VAR1 (ATV31 ; R2 en logique de frein → KA2), M1 ; P1 (la vitesse, 0-50 Hz) ---
    b.p("disj_moteur", 56, 28, "Q2", { cal: 0.65 }); b.p("poles", 56, 36, "KA1");
    b.f([54, 21], [54, 25]).f([56, 22], [56, 25]).f([58, 23], [58, 25]);
    for (const x of [54, 56, 58]) b.f([x, 31], [x, 33]).f([x, 39], [x, 41]).f([x, 63], [x, 66]);
    b.p("variateur", 56, 46, "VAR1", Object.assign({ ref: "AI1", r2: "frein", hsp: 50, lsp: 0, acc: 1, dec: 1 }, o.variateur || {}));
    b.p("moteur", 56, 70, "M1", { puissance: 0.25 }); b.f([60, 63], [60, 66]);
    b.p("potentiometre", 70, 59, "P1", { pos: 100 });
    b.f([64, 57], [68, 57]).f([64, 59], [68, 59]).f([64, 61], [68, 61]);
    b.p("relais", 46, 62, "KA2", { tension: "24=" });
    b.f([51, 59], [46, 59]).f([51, 57], [49, 57], [49, 80]);                                     // R2C → KA2 ; R2A au +24 V
    // --- les rails de la commande : +24 V (227) en y = 80, 0 V (226) en y = 158 ---
    b.f([22, 40], [22, 80]).f([6, 80], [184, 80]);                                              // + de AL2 (jusqu'à KA1 53, la dernière entrée)
    b.f([26, 40], [26, 158]).f([6, 158], [168, 158]);                                           // − de AL2 (jusqu'à L9, la dernière lampe)
    b.f([46, 65], [46, 158]).f([66, 61], [66, 158]);                                             // KA2 A2 ; COM du variateur (avec P1)
    // --- folio 03 : la ligne de sécurité et KA1 ---
    const chaine = [["arret_urgence", "S1", { num: "1-2", nom: "AU étage 1" }], ["arret_urgence", "AU", { num: "1-2", nom: "AU étage 2" }],
      ["fdc_nf", "S2", { num: "11-12", nom: "surcourse bas" }], ["fdc_nf", "S3", { num: "11-12", nom: "surcourse haut" }],
      ["fdc_nf", "S4", { num: "11-12", nom: "porte machinerie" }], ["arret_urgence", "S5", { num: "1-2" }], ["bp_nf", "S6", { num: "1-2" }]];
    chaine.forEach(([t, r, p], k) => { const y = 85 + 8 * k; b.p(t, 6, y, r, p); b.f([6, y - 5], [6, y - 3]); });
    b.p("bp_no", 6, 141, "S7", { num: "3-4" }); b.p("contact_no", 12, 141, "KA1", { num: "13-14" });
    b.f([6, 136], [6, 138]).f([6, 137], [12, 137], [12, 138]).f([12, 144], [12, 145], [6, 145]);
    b.p("bobine", 6, 149, "KA1", { tension: "24=" }); b.f([6, 144], [6, 146]).f([6, 152], [6, 158]);
    // --- l'automate TWIDO (folios 04 et 05) : +24V, 0V et COM ; %Q0.0 et %Q0.1 (transistors, COM+) vers LI1 et LI2 ---
    const ax = 110, ay = 104;
    const ap = b.p("automate", ax, ay, "AUT", { modele: "twido", nom: "TWIDO" });
    ap.prog = SA.validerProg(o.sansProg ? { lang: "ladder", noms: progMcLabo().noms } : progMcLabo());
    b.f([95, 80], [95, 98]);                                                                     // +24V
    b.f([97, 98], [97, 95]).f([99, 98], [99, 95], [91, 95], [91, 158]);                          // 0V et COM (des entrées), au 0 V
    b.f([88, 80], [88, 113], [117, 113]).f([95, 113], [95, 110]).f([103, 113], [103, 110]).f([111, 113], [111, 110]).f([117, 113], [117, 110]);   // COM+, COM1, COM2, COM3
    b.f([97, 110], [97, 116], [91, 116]);                                                        // −V
    b.f([64, 49], [80, 49], [80, 118], [99, 118], [99, 110]);                                    // %Q0.0 → LI1 (montée)
    b.f([64, 51], [78, 51], [78, 120], [101, 120], [101, 110]);                                  // %Q0.1 → LI2 (descente)
    // les entrées : chaque appareil pend du +24 V, à droite de l'automate, et descend en escalier vers sa borne
    [["bp_no", "S8", { num: "13-14", nom: "appel étage 1" }], ["bp_no", "S9", { num: "13-14", nom: "renvoi étage 1" }], ["bp_no", "S10", { num: "13-14", nom: "renvoi étage 2" }],
      ["bp_no", "S11", { num: "13-14", nom: "appel étage 2" }], ["fdc_nf", "S12", { num: "11-12", nom: "porte étage 1" }], ["fdc_no", "S13", { num: "13-14", nom: "porte étage 2" }],
      ["fdc_no", "S14", { num: "13-14", nom: "position étage 1" }], ["fdc_no", "S15", { num: "13-14", nom: "position étage 2" }], ["fdc_no", "S16", { num: "13-14", nom: "porte étage 1 ouverte" }],
      ["contact_no", "KA1", { num: "53-54" }]].forEach(([t, r, p], k) => {
      const x = 130 + 6 * k, xi = ax - 9 + 2 * k, y = 88 + k;
      b.p(t, x, 84, r, p); b.f([x, 80], [x, 81]).f([x, 87], [x, y], [xi, y], [xi, 98]);
    });
    // les sorties à relais vers les voyants et les buzzers des paliers (24 V continu), au 0 V ; L2 et L3, L6 et L7, L8 et L9 : deux à deux
    const REC = [[0, [["voyant", "L2", { couleur: "rouge", tension: "24=", nom: "indisponible étage 1" }], ["voyant", "L3", { couleur: "rouge", tension: "24=", nom: "indisponible étage 2" }]]],
      [1, [["avertisseur", "L4", { tension: "24=", nom: "buzzer étage 1" }]]], [2, [["avertisseur", "L5", { tension: "24=", nom: "buzzer étage 2" }]]],
      [4, [["voyant", "L6", { couleur: "vert", tension: "24=", nom: "appel étage 1" }], ["voyant", "L7", { couleur: "vert", tension: "24=", nom: "appel étage 1" }]]],
      [5, [["voyant", "L8", { couleur: "blanc", tension: "24=", nom: "appel étage 2" }], ["voyant", "L9", { couleur: "blanc", tension: "24=", nom: "appel étage 2" }]]]];
    let xl = 126;
    REC.forEach(([j, L], k) => {
      const xq = ax - 5 + 2 * j, r = 130 - 2 * k, X = L.map((_, i) => xl + 6 * i);
      b.f([xq, 110], [xq, r], [X[X.length - 1], r]);
      L.forEach(([t, ref, p], i) => { b.p(t, X[i], 148, ref, p); b.f([X[i], r], [X[i], 145]).f([X[i], 151], [X[i], 158]); });
      xl = X[X.length - 1] + 6;
    });
    // --- la partie opérative : la cabine, les deux portes palières, les capteurs ; le frein FR1 ---
    b.p("montecharge", 206, 110, "PO1", Object.assign({ moteur: "M1", sens: "1", bas: "S14", haut: "S15", ralbas: "", ralhaut: "", porte: "", duree: 8, depart: "bas", frein: "FR1",
      porte1: "S16", porte2: "S13", verrou1: "S12", surbas: "S2", surhaut: "S3", machinerie: "S4", avance: 7 }, o.cabine || {}));
    return avecRefs(b.s, "mclabo");
  }
  // station de pompage (comme la Deltalab du labo) : trois départs moteur (KM1 et F1 pour P1, KM2-F2 pour P2, KM3-F3 pour P3) ;
  // l'automate démarre la pompe principale (P1, ou P3 si S3 est tourné) sous l'électrode bas B2, la pompe P2 en renfort sous
  // l'électrode très bas B1, et les arrête toutes deux à l'électrode haut B3. H1 : alarme (très haut B4, ou très bas en service)
  const NOMS_STATION = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "S3", "%I0.3": "B1", "%I0.4": "B2", "%I0.5": "B3", "%I0.6": "B4",
    "%Q0.0": "KM1", "%Q0.1": "KM2", "%Q0.2": "KM3", "%Q0.3": "H1", "%M0": "AUTO", "%M1": "PRINC", "%M2": "RENFORT" };
  function progStation() {
    return { lang: "ladder", noms: Object.assign({}, NOMS_STATION), ladder: [
      { com: "S2 : mise en service", l: [{ c: [ct("no", "%I0.1"), N, N, N, N], s: { t: "s", v: "%M0" } }], v: [] },
      { com: "S1 (bouton à ouverture) : mise hors service", l: [{ c: [ct("nf", "%I0.0"), N, N, N, N], s: { t: "r", v: "%M0" } }], v: [] },
      { com: "Sous l'électrode bas B2 : la pompe principale démarre", l: [{ c: [ct("no", "%M0"), ct("nf", "%I0.4"), N, N, N], s: { t: "s", v: "%M1" } }], v: [] },
      { com: "Sous l'électrode très bas B1 : la pompe P2 vient en renfort", l: [{ c: [ct("no", "%M0"), ct("nf", "%I0.3"), N, N, N], s: { t: "s", v: "%M2" } }], v: [] },
      { com: "Électrode haut B3, ou hors service : elles s'arrêtent", l: [{ c: [ct("no", "%I0.5"), N, N, N, N], s: { t: "r", v: "%M1" } }, { c: [ct("nf", "%M0"), N, N, N, N], s: null }], v: [[1]] },
      { com: "", l: [{ c: [ct("no", "%I0.5"), N, N, N, N], s: { t: "r", v: "%M2" } }, { c: [ct("nf", "%M0"), N, N, N, N], s: null }], v: [[1]] },
      { com: "KM1 : P1 est la pompe principale (S3 au repos)", l: [{ c: [ct("no", "%M1"), ct("nf", "%I0.2"), N, N, N], s: { t: "bob", v: "%Q0.0" } }], v: [] },
      { com: "KM3 : P3 la remplace (S3 tourné)", l: [{ c: [ct("no", "%M1"), ct("no", "%I0.2"), N, N, N], s: { t: "bob", v: "%Q0.2" } }], v: [] },
      { com: "KM2 : P2 en renfort", l: [{ c: [ct("no", "%M2"), N, N, N, N], s: { t: "bob", v: "%Q0.1" } }], v: [] },
      { com: "H1 : alarme (très haut, ou très bas en service)", l: [{ c: [ct("no", "%I0.6"), FIL, N, N, N], s: { t: "bob", v: "%Q0.3" } }, { c: [ct("no", "%M0"), ct("nf", "%I0.3"), N, N, N], s: null }], v: [[2]] }] };
  }
  // puissance à plusieurs moteurs : Q1, puis un départ par moteur (x = 4, 14, 24…) : pôles, relais thermique, moteur ; PE commun
  function puissanceMoteurs(b, L) {
    b.p("reseau", 2, 0); b.p("sectionneur", 4, 7, "Q1", { cal: 10 });
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 4]);
    b.f([2, 10], [2, 15]).f([4, 10], [4, 15]).f([6, 10], [6, 15]);
    const xd = 4 + 10 * (L.length - 1);
    if (L.length > 1) b.f([2, 12], [xd - 2, 12]).f([4, 13], [xd, 13]).f([6, 14], [xd + 2, 14]);
    L.forEach(([km, f, m, cal, kw], k) => {
      const x = 4 + 10 * k;
      b.p("poles", x, 18, km); b.p("thermique", x, 26, f, { cal }); b.p("moteur", x, 35, m, kw ? { puissance: kw } : {});
      if (k) b.f([x - 2, 12], [x - 2, 15]).f([x, 13], [x, 15]).f([x + 2, 14], [x + 2, 15]);
      for (const dx of [-2, 0, 2]) b.f([x + dx, 21], [x + dx, 23]).f([x + dx, 29], [x + dx, 31]);
      b.f([x + 4, 30], [x + 4, 31]);
    });
    b.f([10, 2], [10, 9], [xd + 6, 9], [xd + 6, 30], [8, 30]);   // PE des moteurs
  }
  function exempleStation(sansProg) {
    const b = plan(sansProg ? "Défi · Les pompes en renfort" : "Station de pompage : trois pompes, quatre électrodes (Ladder)");
    puissanceMoteurs(b, [["KM1", "F1", "M1", 2.2, 0.75], ["KM2", "F2", "M2", 1.2, 0.37], ["KM3", "F3", "M3", 1.2, 0.37]]);
    const ax = 52;
    const ap = automate24(b, ax, progStation());
    if (sansProg) ap.prog = SA.validerProg({ lang: "ladder", noms: progStation().noms });
    entreesP(b, ax, [["bp_nf", "S1", { num: "11-12" }], ["bp_no", "S2", { num: "13-14" }], ["selecteur", "S3", { num: "13-14", contact: "no" }],
      ["capteur", "B1", { num: "13-14" }], ["capteur", "B2", { num: "13-14" }], ["capteur", "B3", { num: "13-14" }], ["capteur", "B4", { num: "13-14" }]]);
    sortiesP(b, ax, [[0, [["contact_th_nf", "F1", { num: "95-96" }], ["bobine", "KM1", { tension: "230~" }]]], [1, [["contact_th_nf", "F2", { num: "95-96" }], ["bobine", "KM2", { tension: "230~" }]]],
      [2, [["contact_th_nf", "F3", { num: "95-96" }], ["bobine", "KM3", { tension: "230~" }]]], [3, [["voyant", "H1", { couleur: "rouge", tension: "230~" }]]]], { fusible: "F4" });
    b.p("station", 88, 41, "PO1", { pompe1: "M1", pompe2: "M2", pompe3: "M3", tbas: "B1", bas: "B2", haut: "B3", thaut: "B4", duree: 20, conso: 40, niveau: 50 });
    return b.s;
  }

  /* ---------- la station de pompage du labo (SPBE-C), platine Zelio (2 décembre ; corrigée le 3 décembre d'après le programme
     de la platine, « PLATINE ZELIO SPBE SR3 V2.1 », et le folio 04 « entrées/sorties automate ») ----------
     Redessinée et simplifiée sur un seul folio, avec les repères du dossier de la platine (03ET04E, Hydro Technic) et, pour la zone
     de sécurité, ceux du dossier du coffret (03ET01H, Deltalab) : réseau 3 × 400 V + N ; au coffret, Q11 (le disjoncteur
     différentiel 30 mA ; ici, son différentiel) et T10 (230/24 V, 100 VA, entre L3 et N derrière Q11 : le 24 V ~ de la commande
     arrive à la platine par X1 9-10) ; sur la platine, F1 (porte-fusibles 4 A aM) ; P1 : Q1 (disjoncteur-moteur 1-1,6 A), KM1, M1
     (0,63 kW) ; P2 : Q2 (0,63-1 A), KM2, M2 (0,37 kW) ; P3 : F4 (fusibles 1 A aM), KM3, F3 (relais thermique 0,63-1 A), M3
     (0,37 kW) ; F5 (2 A gG) → U1 (alimentation 24 V continu) seulement ; F2 (0,5 A gG) sur le 24 V ~. Pas dessinés : au coffret,
     l'interrupteur principal Q10, les fusibles de T10, le bloc logique de sécurité et ses deux contacteurs (ils coupent le 400 V et
     le 24 V ~ de la platine), le pont 7-8 de X1 (la chaîne de sécurité du coffret passe par la platine). Commande 24 V ~ : la chaîne
     de sécurité (F3, Q2, Q1), S2 (mise hors énergie), S1 (mise en énergie) et KA1 13-14 qui le maintient ; derrière, KA1 et le
     commun des cinq sorties du module logique U7 (Zelio) : Q1 → voyant défaut (H3, celui de S3), Q2 → voyant départ cycle (H11,
     celui de S11), Q3 → KM1 et H5 (celui de S5), Q4 → KM2 et H7, Q5 → KM3 et H9 ; tous ces boutons lumineux sont verts
     (nomenclature : ZB4BW33 ; photo du banc). Entrées 24 V continu : I1 à I5, les relais de niveau U2 (réservoir bas, NRB), U3
     (intermédiaire, NRI), U4 (haut, NRH), U5 (bassin bas, NBB), U6 (bassin haut, NBH), leur contact 18 au +24 V, 15 vers
     l'entrée (folio 03) ; I6 KA1 43-44 (en énergie), I7 S4 (fermé en AUTO), I8 S11 (DCY), I9 S12 (ACY, à ouverture), IA S5, IB S7,
     IC S9 (marche P1, P2, P3). Le bouton POMPE 3 MARCHE : S9 au folio 04 (et sa lampe au folio 05), S8 pour son contact au
     folio 05 et au folio 06 ; on suit le folio 04, comme l'indice C du même dossier (03ET04C, 2004 : S5, S7, S9 les marches,
     S6, S8, S10 les arrêts ; l'indice E a réuni les arrêts de P2 et P3 et mélangé S8 et S9). Module : la nomenclature donne un SR1A201BD (12 entrées, 8 sorties) ; le
     programme 2.1 est écrit pour un SR3B261BD. */
  const NOMS_SPBE = { "%I0.0": "NRB", "%I0.1": "NRI", "%I0.2": "NRH", "%I0.3": "NBB", "%I0.4": "NBH", "%I0.5": "KA1", "%I0.6": "AUTO",
    "%I0.7": "DCY", "%I0.8": "ACY", "%I0.9": "P1", "%I0.10": "P2", "%I0.11": "P3",
    "%Q0.0": "DEFAUT", "%Q0.1": "CYCLE", "%Q0.2": "KM1", "%Q0.3": "KM2", "%Q0.4": "KM3" };
  /* le programme du Zelio de la platine (version 2.1, en blocs avec un GRAFCET), redit en GRAFCET, avec la marche manuelle de la
     version de 2013 (que la 2.1 n'a plus ; demandée le 3 décembre) :
     - marche : DCY (I8), si ACY (I9, à ouverture), KA1 (I6) et S4 sur AUTO (I7) ; ACY, la mise hors énergie ou S4 sur MANU
       remettent le GRAFCET à l'étape 0 (dans le Zelio : l'étape initiale « RESET-INIT », remise à zéro par la fin de la marche).
       Ici, chaque séquence revient à son début par /ACY + /KA1 + /AUTO, puis les trois reviennent ensemble à l'étape 0 ;
     - trois séquences en même temps, depuis l'étape 0 : le remplissage du bassin par P1 (1, 2, 3 ; D : MANQUE D'EAU si l'eau
       n'a pas atteint NBB au bout de 5 s, la temporisation TT3), puis, une fois le bassin rempli (X3), l'appoint du bassin par
       P1 quand l'eau quitte NBH (8, 9 ; A : BASSIN A SEC si l'eau quitte NBB pendant l'appoint) et le remplissage du réservoir
       quand l'eau quitte NRI, par P2 puis P2 et P3 (4, 5, 6 ; 7 : RESERVOIR SEC si l'eau quitte NRB alors que P2 et P3
       tournent, depuis l'étape 6 seulement) ; P2 et P3 ne tournent que si l'eau touche NBB ;
     - les étapes A et D du Zelio sont ici 10 et 13 ; une étape de défaut le reste jusqu'à ACY ;
     - Q2 (le voyant départ cycle) : dans le Zelio, la mémoire de marche elle-même (KA1 · ACY · AUTO · (DCY + elle-même)) ;
       ici, les étapes de la séquence du bassin (1, 2, 3, 13), actives tant que la marche dure : le même voyant ;
     - l'appoint (8 → 9) : dans le Zelio, X3 · /TT1, TT1 = NBH depuis 0,5 s. Écrit tel quel, il fait battre P1 pendant 0,5 s à la
       fin de chaque appoint (8 et 9 s'échangent à chaque cycle du Zelio) ; ici, X3 · /NBH · t/X8/0,5s : le même demi-seconde,
       sans le battement ;
     - l'afficheur du Zelio : MANQUE D'EAU, BASSIN A SEC, RESERVOIR SEC, sinon HYDRO TECHNIC. Quand plusieurs blocs TEXT sont
       actifs, le Zelio montre celui de plus grand numéro (B17 RESERVOIR SEC, B16 BASSIN A SEC, B15 MANQUE D'EAU ; B18 HYDRO
       TECHNIC seulement sans défaut) : la liste `afficheur` est dans cet ordre (BASSIN A SEC et RESERVOIR SEC peuvent venir
       ensemble ; MANQUE D'EAU, jamais avec un autre) ;
     - la marche manuelle (version de 2013) : S4 sur MANU, à l'étape 0, S5, S7, S9 (IA, IB, IC) font tourner P1, P2, P3 tant
       qu'on appuie ; P2 et P3 seulement si l'eau touche NBB (la version de 2013 laissait tourner P3 sans eau ; protégée comme P2
       à la demande d'Olivier, 3 décembre). */
  function progSpbe() {
    const RAZ = "/ACY + /KA1 + /AUTO", n = (v, si) => (si ? { t: "n", v, si } : { t: "n", v });
    return { lang: "grafcet", noms: Object.assign({}, NOMS_SPBE),
      afficheur: [{ X: [7], t: "RESERVOIR SEC" }, { X: [10], t: "BASSIN A SEC" }, { X: [13], t: "MANQUE D'EAU" }, { t: "HYDRO TECHNIC" }],
      grafcet: {
        etapes: [{ n: 0, init: true, com: "arrêt ; en MANU : S5, S7, S9", actions: [n("%Q0.2", "/AUTO · P1"), n("%Q0.3", "/AUTO · P2 · NBB"), n("%Q0.4", "/AUTO · P3 · NBB")] },
          { n: 1, com: "bassin : départ du cycle", actions: [n("%Q0.1")] },
          { n: 2, com: "P1 remplit le bassin", actions: [n("%Q0.2"), n("%Q0.1")] },
          { n: 3, com: "bassin rempli", actions: [n("%Q0.1")] },
          { n: 13, com: "étape D : défaut MANQUE D'EAU", actions: [n("%Q0.0"), n("%Q0.1")] },
          { n: 4, com: "réservoir : attente", actions: [] },
          { n: 5, com: "P2 remplit le réservoir", actions: [n("%Q0.3", "NBB")] },
          { n: 6, com: "P2 et P3 remplissent le réservoir", actions: [n("%Q0.3", "NBB"), n("%Q0.4", "NBB")] },
          { n: 7, com: "défaut RESERVOIR SEC", actions: [n("%Q0.0")] },
          { n: 8, com: "appoint du bassin : attente", actions: [] },
          { n: 9, com: "P1 fait l'appoint du bassin", actions: [n("%Q0.2")] },
          { n: 10, com: "étape A : défaut BASSIN A SEC", actions: [n("%Q0.0")] }],
        transitions: [{ de: [0], vers: [1, 4, 8], r: "DCY · ACY · KA1 · AUTO" },
          { de: [1], vers: [2], r: "ACY · KA1 · AUTO" }, { de: [2], vers: [3], r: "NBH" }, { de: [2], vers: [13], r: "/NBB · t/X2/5s" },
          { de: [2], vers: [1], r: RAZ }, { de: [3], vers: [1], r: RAZ }, { de: [13], vers: [1], r: RAZ },
          { de: [8], vers: [9], r: "X3 · /NBH · t/X8/0,5s" }, { de: [9], vers: [8], r: "NBH + " + RAZ }, { de: [9], vers: [10], r: "/NBB" }, { de: [10], vers: [8], r: RAZ },
          { de: [4], vers: [5], r: "X3 · /NRI" }, { de: [5], vers: [6], r: "t/X5/15s · /NRH" }, { de: [5], vers: [4], r: "NRH + " + RAZ },
          { de: [6], vers: [7], r: "/NRB" }, { de: [6], vers: [4], r: "NRH + " + RAZ }, { de: [7], vers: [4], r: RAZ },
          { de: [1, 4, 8], vers: [0], r: RAZ }] } };
  }
  // o.sansProg : le programme vide (défi) ; o.station : les réglages de la partie opérative
  /* ---------- les références fabricant des systèmes du labo, pour la nomenclature du dossier (Fichier → Dossier) ----------
     Recopiées de leurs dossiers techniques, repère par repère, seulement là où l'appareil de l'exemple est bien celui du
     dossier ; les autres restent vides (l'élève les complète dans la fenêtre du dossier).
     - station SPBE-C : nomenclature de la platine Zelio, dossier 03ET04E « Papara » (Hydro Technic, folios 07 et 08) ; T10, le
       transformateur du coffret : nomenclature du coffret de confinement (03ET01H, Deltalab, folio 08) ; Q11 (un disjoncteur
       S 254 C 16 au coffret, un interrupteur différentiel ici) reste vide ; H1 et H3 sont les lampes de S1 et S3 (S3 ne sert
       que de voyant, folio 06) ; les pompes (Ebara) : notice de la station 2005DC02 (Deltalab) ; U7 : le programme de la
       platine de 2013 (« SR3 V2.1 ») est pour un SR3B261BD (le SR1A201BD de la nomenclature de 2004 a donc été remplacé) ;
       pas de référence pour H5 à H11 et S5 à S11 (absents de la nomenclature) ;
     - salle 3SA : nomenclature du dossier technique SPECTA-SIMUL 3SA v 2000 (Ateliers de Villetaneuse) ; elle est d'avant
       l'automate TSX 37 : pas de référence pour l'automate, ni pour les relais thermiques F1 à F3, le transmetteur B1 et
       FU6 qui n'y sont pas ; les boutons d'arrêt S6, S9, S12, S14 y ont un corps à ouverture, mais le schéma de 2004
       (raccordement de l'automate) les dessine à fermeture, comme ici : leur tête ZA2BA4 avec le corps à fermeture ZA2BZ101
       (celui des boutons de marche) ;
       H16 et H17 (voyants rouges) : la nomenclature donne la tête ZA2BV03, recopiée telle quelle ;
     - banc Harmotris : nomenclature du dossier électrique de sa notice MDG9AD191 (Institut Schneider Formation, folios 010
       à 019) ; les ventilateurs M2 et M3 y sont V1 et V2 ; le voyant d'un bouton lumineux (HS14, HSA1, HSM1) est dans le
       corps de son bouton ; pas de référence pour M1 (le moteur est en option) ni les points de mesure. */
  const TE = " (Telemecanique)";
  const REFS_LABO = {
    spbe: {
      F1: "423664 (ABB) ; cartouches 013004, aM 4 A (Legrand)", F2: "423661 (ABB) ; cartouche 013394, gG 0,5 A (Legrand)",
      F3: "LRD05, 0,63-1 A" + TE, F4: "420696 (ABB) ; cartouches 013001, aM 1 A (Legrand)", F5: "423661 (ABB) ; cartouche 013302, gG 2 A (Legrand)",
      KA1: "CA2DN22B7" + TE, KM1: "LC1D09B7" + TE, KM2: "LC1D09B7" + TE, KM3: "LC1D09B7" + TE,
      Q1: "GV2ME06, 1-1,6 A + contact GVAE11" + TE, Q2: "GV2ME05, 0,63-1 A + contact GVAE11" + TE,
      S1: "ZB4BW33 + ZB4BW061 + lampe DL1CE024" + TE, S2: "ZB4BL2 + ZB4BZ102" + TE, S12: "ZB4BL2 + ZB4BZ102" + TE, S4: "XB4BD21" + TE,
      U1: "AL912E (ELC)", U2: "RM4LG01" + TE, U3: "RM4LG01" + TE, U4: "RM4LG01" + TE, U5: "RM4LG01" + TE, U6: "RM4LG01" + TE,
      U7: "SR3B261BD (Schneider Electric) depuis 2013 ; SR1A201BD en 2004", T10: "1M101TNG518, 230-400/24 V 100 VA (AEM)",
      H1: "lampe DL1CE024, dans S1" + TE, H3: "lampe DL1CE024, dans S3" + TE, M1: "moto-pompe Ebara", M2: "moto-pompe Ebara", M3: "moto-pompe Ebara" },
    "3sa": (() => {
      const vert = "ZA2BV03 + ZA2BV6 + lampe DL1CE024" + TE, jaune = "ZA2BV05 + ZA2BV6 + lampe DL1CE024" + TE, bp = "ZA2BA3 + ZA2BZ101" + TE;
      const fu = (r, c) => r + " (Merlin Gerin) ; " + c + " (Legrand)", ls = "LS1D2531A65 + LA8D25915" + TE + " ; ";
      return {
        AU: "ZA2BS14 + ZA2BZ101 + 2 × ZB2BE102" + TE, CPI: "50559 (Merlin Gerin)", E3: "60825 (Legrand)",
        FU0: fu("15624", "cartouche 13301, 1 A"), FU2: fu("15624", "cartouche 13301, 1 A"), FU3: fu("15624", "cartouche 13002, 2 A"),
        FU4: fu("15624", "cartouche 13304, 4 A"), FU5: fu("15651", "2 cartouches 13301, 1 A"),
        H1: "ZA2BV01 + ZA2BV7" + TE, H5: jaune, H15: jaune, H13: "ZA2BV04 + ZA2BV6 + lampe DL1CE024" + TE, H16: vert, H17: vert,
        H6: vert, H8: vert, H9: vert, H10: vert, H11: vert, H12: vert, H19: vert, H20: vert,
        IP1: "V02 + 3 × VZ02 + VZ7 + KCF1PZ" + TE, IP2: "V02 + VZ7 + KCF1PZ" + TE,
        KA1: "CA2DN31B7 + LA1DN31" + TE, KA2: "CA2DN31B7 + LA1DN11" + TE, KA4: "CA2DN22B7" + TE,
        KM1: "LC1D25004B7 + LA1DN22" + TE, KM2: "LC1D12004B7 + LA1DN31" + TE, KM3: "LC1D12004B7" + TE, KM5: "LC1D12004B7" + TE,
        KM4: "LC2D1201B7 (KM4 + KM51) + LA1DN31 + LA1DN22" + TE, KM51: "LC2D1201B7 (KM4 + KM51) + LA1DN31 + LA1DN22" + TE,
        KM6: "LC1D12004B7 + LA1DN22" + TE, M1: "AEP (moteur VEM)", M2: "AEP (moteur Electrim)",
        Q0: "24229 + différentiel 30 mA 26531 (Merlin Gerin)", Q1: "GK1FM + DK1AP07" + TE + " ; cartouches 15020, 20 A (Legrand)",
        Q2: ls + "cartouches 13302, 2 A gG (Legrand)", Q4: ls + "cartouche 13301, 1 A gG (Legrand)",
        Q5: ls + "cartouches 13004, 4 A aM (Legrand)", Q6: ls + "cartouches 13304, 4 A gG (Legrand)",
        Q7: "GV2M05 + GV2AN11" + TE, Q8: "GV2M04 + GV2AN11" + TE, Q9: "GV2M05 + GV2AN11" + TE,
        R1: "RW 20×117 N, 680 Ω (Langlade)", R2: "RW 20×117 N, 680 Ω (Langlade)", R3: "RW 20×117 N, 680 Ω (Langlade)",
        S3: "ZA2BL4 + ZA2BZ102" + TE, S4: bp, S5: bp, S8: bp, S11: bp, S13: bp, S7: "ZA2BD3 + ZA2BZ101 + ZB2BE101" + TE,
        S6: "ZA2BA4 + ZA2BZ101" + TE, S9: "ZA2BA4 + ZA2BZ101" + TE, S12: "ZA2BA4 + ZA2BZ101" + TE, S14: "ZA2BA4 + ZA2BZ101" + TE,
        S10: "XBCD 19154 M12" + TE, TR1: "230/24 V, 250 VA (Trabo)", TR2: "400/400 V, 3,15 kVA (Trabo)", U1: "ALR 2402 (Diffuselec)" };
    })(),
    // le monte-charge : la nomenclature de l'armoire (DEC Industrie, 019100) ; rien pour la partie opérative
    mclabo: {
      Q1: "ABB910164 + poignée ABB910226 + 4e pôle ABB910250 (ABB)", F1: "DF103N" + TE + " ; cartouches 13004, 4 A aM 10 × 38",
      Q2: "GV2ME06, 1-1,6 A" + TE, KA1: "LP1K0610BD + LA1KN22" + TE, VAR1: "ATV31H037N4, 0,37 kW" + TE, KA2: "RXM4AB1B7 + embase RXZE2M114M" + TE,
      P1: "potentiomètre 10 kΩ 229491 (Moeller)", F2: "DF101N" + TE + " ; cartouche 13302, 2 A gG", F3: "DF101N" + TE + " ; cartouche 13302, 2 A gG",
      F4: "DF101N" + TE + " ; cartouche 13302, 2 A gG", F5: "DF101N" + TE + " ; cartouche 13302, 2 A gG",
      AL2: "ABL1REM24025, 24 V 60 W" + TE, AL1: "ABL6TD10B, 230-400 V / 2 × 24 V, 100 VA" + TE,
      S5: "ZB5AS944 + ZB5AZ102" + TE, S6: "ZB5AA4 + ZB5AZ102" + TE, S7: "ZB5AA3 + ZB5AZ101" + TE,
      AUT: "TWDLMDA20DRT + passerelle Ethernet 499TWD01100" + TE, L1: "ZB5AV01 + ZB5AV6 + lampe B3035" + TE },
    harmotris: (() => {
      const r = {}, mettre = (reps, t) => { for (const k of reps.split(" ")) r[k] = t; }, MG = " (Merlin Gerin)";
      mettre("A1", "ATV31HU15N4" + TE); mettre("BL1", "ballast PTL10L31V (Philips)"); mettre("C6 S0", "ZB4BD3 + ZB4BZ103" + TE);
      mettre("C21 C22 C23 C31 C32 C33 C41 C42", "D12A, 24,8 µF 600 V (Rectiphase)");
      mettre("H0", "XB4BVM1" + TE); mettre("H1", "balise XVBL0B7" + TE); mettre("H3", "XALD01 + ZB5AV053 + ZALVB5" + TE); mettre("H4 H5 H6 H7", "XVLA233" + TE);
      mettre("HAL1 HAL2 HAL3", "spot 984811 + lampe 090185 (Mazda)"); mettre("HL1", "lampe 751447 (Philips) ; douille 91134 (Legrand)");
      mettre("HL2", "lampe 511300 (Philips) ; douille 91134 (Legrand)"); mettre("HL3", "lampe PH.E260796 + douille 0890656 (Philips)");
      mettre("HS5 HS6 HS8 HS9 HS10", "ZB4BW0B61" + TE); mettre("HS7", "ZB4BW0B31" + TE); mettre("HS14", "dans le corps ZB4BW0B61 de S14" + TE);
      mettre("HSA1", "dans le corps ZB4BW0B42 de SA1" + TE); mettre("HSM1", "dans le corps ZB4BW0B31 de SM1" + TE);
      mettre("KA0", "ABR1E418B" + TE); mettre("KM1 KM3 KM15", "LC1DT20B7 + LAD4RCE" + TE); mettre("KM2 KM8 KM9 KM14 KM16", "LC1D09B7 + LAD4RCE" + TE);
      mettre("KM4 KM5 KM6 KM7", "LC1D098B7 + LAD4RCE" + TE); mettre("KM10", "LC1D09B7 + LAD4RCE + LADN11" + TE); mettre("L10", "VW3A66501" + TE);
      mettre("L11 L12 L13", "20332, 15 mH 10 A (Agecelec)"); mettre("L21 L22 L23", "20333, 46 mH 4 A (Agecelec)");
      mettre("L31 L32 L33", "20334, 16,5 mH 5 A (Agecelec)"); mettre("L41", "20335, 122 mH 4 A (Agecelec)");
      mettre("M2 M3", "AEC-VM250 (Telemecanique), V1 et V2 dans la nomenclature"); mettre("P1", "SZ1RV1202" + TE);
      mettre("PC1 PC3", "90335 + boîtier 90349 (Legrand)"); mettre("PO1", "banc MDG99190 (Schneider Electric)");
      mettre("Q0", "VN20 + KAF1PZ + VZN05 + VZN11 + VZN08" + TE); mettre("Q1", "C60N 24616 + Vigi 26737 + MNS 26960" + MG);
      mettre("Q2P", "C60N 24597" + MG); mettre("Q2S", "C60N 24212 + Vigi 26518" + MG); mettre("Q4 Q5 Q6", "C60N 24198" + MG);
      mettre("Q8", "GB2CD06" + TE); mettre("Q9", "DT40 21019" + MG); mettre("Q10", "GV2L10 + GVAN11" + TE); mettre("Q11", "GB2CD12" + TE);
      mettre("S1 S2 S3", "ZB4BD2 + ZB4BZ103" + TE); mettre("S4", "ZB4BD2 + ZB4BZ102" + TE); mettre("S5 S6 S8 S9 S10", "ZB4BK1263" + TE); mettre("S7", "ZB4BK1233" + TE);
      mettre("S11", "ZB4BS94412 + ZB4BZ102" + TE); mettre("S12", "XCSPA592 + clé XCSZ12" + TE); mettre("S14", "ZB4BK1263 + ZB4BW0B61" + TE);
      mettre("SA0", "ZB4BG210 + ZB4BZ103" + TE); mettre("SA1", "ZB4BA48 + ZB4BW0B42" + TE); mettre("SM1", "ZB4BA38 + ZB4BW0B31" + TE);
      mettre("T1", "20330, 2 kVA 400/230 V (Agecelec)"); mettre("T2", "ABL6TS16B" + TE); mettre("TH1", "AEC-MT1" + TE);
      mettre("VAR1 VAR2 VAR3", "605-82 + plaque 608-05 (Arnoult)");
      return r;
    })() };
  const avecRefs = (s, id) => { s.dossier = { refs: Object.assign({}, REFS_LABO[id]) }; return s; };
  function exempleSpbe(o) {
    o = o || {};
    const b = plan(o.titre || "Station de pompage du labo (SPBE-C, platine Zelio)");
    // --- puissance : réseau, Q11 et T10 (au coffret), F1, les trois départs ; F5 → U1 ; F2 ---
    b.p("reseau", 2, 0);
    b.p("differentiel", 5, 7, "Q11", { poles: 4, idn: 30 });
    b.p("sectionneur", 4, 15, "F1", { cal: 4 });
    for (const x of [2, 4, 6, 8]) b.f([x, 2], [x, 4]);
    for (const x of [2, 4, 6]) b.f([x, 10], [x, 12]);
    b.f([2, 18], [2, 21], [46, 21]).f([4, 18], [4, 22], [38, 22]).f([6, 18], [6, 23], [40, 23]).f([8, 10], [8, 24], [59, 24]);   // L1, L2, L3, N
    const dep = (x, haut) => { b.f([x - 2, 21], [x - 2, haut]).f([x, 22], [x, haut]).f([x + 2, 23], [x + 2, haut]); };
    // (les trois départs sont assez écartés pour que le repère et le réglage de chacun s'écrivent entre deux fils)
    b.p("disj_moteur", 11, 28, "Q1", { cal: 1.3 }); b.p("poles", 11, 36, "KM1"); b.p("moteur", 11, 46, "M1", { puissance: 0.63 });
    b.p("disj_moteur", 26, 28, "Q2", { cal: 0.85 }); b.p("poles", 26, 36, "KM2"); b.p("moteur", 26, 46, "M2", { puissance: 0.37 });
    b.p("sectionneur", 38, 28, "F4", { cal: 1 }); b.p("poles", 38, 36, "KM3"); b.p("thermique", 38, 44, "F3", { cal: 0.85 }); b.p("moteur", 38, 53, "M3", { puissance: 0.37 });
    for (const x of [11, 26, 38]) dep(x, 25);
    for (const x of [9, 11, 13, 24, 26, 28, 36, 38, 40]) b.f([x, 31], [x, 33]);
    for (const x of [9, 11, 13, 24, 26, 28]) b.f([x, 39], [x, 42]);
    for (const x of [36, 38, 40]) b.f([x, 39], [x, 41]).f([x, 47], [x, 49]);
    b.f([10, 2], [10, 5], [42, 5], [42, 49]).f([15, 5], [15, 42]).f([30, 5], [30, 42]);   // PE des trois moteurs
    b.p("fusible", 46, 28, "F5", { cal: 2 });
    b.p("alim24", 50, 38, "U1");
    b.p("transfo", 60, 38, "T10", { prim: 230, sec: 24 });
    b.f([46, 21], [46, 25]).f([46, 31], [46, 32], [48, 32], [48, 35]);                         // L après F5 : U1
    b.f([6, 11], [61, 11], [61, 34]);                                                          // T10, au coffret : L3 derrière Q11 (pas F1 ni F5)
    b.f([52, 24], [52, 35]).f([59, 24], [59, 34]);                                             // N : U1, T10
    b.p("fusible", 62, 47, "F2", { cal: 0.5 });
    b.f([61, 42], [61, 43], [62, 43], [62, 44]);
    // --- les rails : 24 V ~ (après F2), 0 V ~ (T10), +24 V et 0 V (U1) ---
    b.f([62, 50], [66, 50]).f([66, 31], [66, 59], [6, 59]).f([66, 31], [153, 31]);            // 24 V ~ : vers les relais de niveau (y = 31) et la commande (y = 59)
    b.f([59, 42], [59, 54], [153, 54]).f([59, 54], [59, 112], [6, 112]);                       // 0 V ~ : sous les relais de niveau (y = 54), en bas de la commande (y = 112)
    b.f([48, 41], [48, 56], [68, 56], [68, 33], [162, 33], [162, 62], [104, 62]);              // +24 V : relais de niveau (18), puis les boutons (y = 62)
    b.f([68, 56], [68, 80], [87, 80], [87, 82]);                                               // +24 V : le + du module, par la gauche
    b.f([52, 41], [52, 81], [89, 81], [89, 82]);                                               // 0 V : le − du module
    // --- KA1 (folio 04) : la chaîne de sécurité (F3, Q2, Q1), S2, S1 et KA1 13-14 qui le maintient ; derrière (le fil 22 du
    //     folio), la bobine de KA1, H1 (le voyant de S1) et le commun des cinq sorties du module ---
    b.p("contact_th_nf", 6, 63, "F3", { num: "95-96" }); b.p("contact_no", 6, 71, "Q2", { num: "13-14" }); b.p("contact_no", 6, 79, "Q1", { num: "13-14" });
    b.p("bp_nf", 6, 87, "S2", { num: "11-12", nom: "mise hors énergie" }); b.p("bp_no", 6, 95, "S1", { num: "13-14", nom: "mise en énergie" });
    b.p("contact_no", 12, 95, "KA1", { num: "13-14" });
    b.p("relais", 6, 103, "KA1", { tension: "24~" }); b.p("voyant", 14, 103, "H1", { couleur: "vert", tension: "24~", nom: "S1 : en énergie" });
    b.f([6, 59], [6, 60]).f([6, 66], [6, 68]).f([6, 74], [6, 76]).f([6, 82], [6, 84]).f([6, 90], [6, 92]).f([6, 91], [12, 91], [12, 92]);
    b.f([6, 98], [6, 100]).f([12, 98], [12, 99], [6, 99]).f([12, 99], [14, 99], [14, 100]).f([6, 106], [6, 112]).f([14, 106], [14, 112]);
    // --- les sorties du module : leurs communs (bornes 1) au fil 22 ; Q1 → H3, Q2 → H11, Q3 → KM1 et H5, Q4 → KM2 et H7, Q5 → KM3 et H9 ---
    const zx = 102, zy = 88;
    const ap = b.p("automate", zx, zy, "U7", { modele: "zelio", nom: "Zelio" });
    ap.prog = SA.validerProg(o.sansProg ? { lang: "grafcet", noms: progSpbe().noms } : progSpbe());
    b.f([14, 99], [20, 99], [20, 97], [103, 97]);
    for (let k = 0; k < 5; k++) b.f([87 + 4 * k, 94], [87 + 4 * k, 97]);
    // chaque sortie descend de sa borne 2, puis va à droite (la première le plus bas), vers son récepteur ; le voyant d'une pompe
    // est à côté de sa bobine, en parallèle
    // (les récepteurs : jamais sous une borne du module, pour qu'aucun fil n'en prolonge un autre)
    const REC = [[98, "voyant", "H3", { couleur: "vert", tension: "24~", nom: "S3 : défaut" }], [106, "voyant", "H11", { couleur: "vert", tension: "24~", nom: "S11 : départ cycle" }],
      [114, "bobine", "KM1", { tension: "24~" }, "H5", "S5 : pompe 1"], [127, "bobine", "KM2", { tension: "24~" }, "H7", "S7 : pompe 2"], [140, "bobine", "KM3", { tension: "24~" }, "H9", "S9 : pompe 3"]];
    REC.forEach(([x, t, r, p, h, nh], k) => {
      const xq = 89 + 4 * k, y = 102 - k;
      b.p(t, x, 106, r, p); b.f([xq, 94], [xq, y], [x, y], [x, 103]).f([x, 109], [x, 112]);
      if (h) { b.p("voyant", x + 5, 106, h, { couleur: "vert", tension: "24~", nom: nh }); b.f([x, 101], [x + 5, 101], [x + 5, 103]).f([x + 5, 109], [x + 5, 112]); }
    });
    b.f([59, 112], [145, 112]);
    // --- les entrées 24 V continu (folio 04) : I1 à I5, les relais de niveau ; I6 KA1 43-44 ; I7 à IC, S4, S11, S12, S5, S7, S9.
    //     Les relais de niveau U2 à U6 : A1-A2 en 24 V ~, 18 au +24 V, 15 vers I1 à I5 (folio 03 ; en escalier, sous le 0 V ~) ---
    [["U2", "rb"], ["U3", "ri"], ["U4", "rh"], ["U5", "bb"], ["U6", "bh"]].forEach(([r, el], j) => {
      const rx = 108 + 12 * j, ti = zx - 11 + 2 * j, y = 56 + j;
      b.p("rm4", rx, 40, r, { tension: "24~", electrode: el, fonction: "vidange", sensib: 10 });
      b.f([rx - 3, 31], [rx - 3, 37]).f([rx + 2, 33], [rx + 2, 37]).f([rx - 3, 43], [rx - 3, 54]);
      b.f([rx + 3, 43], [rx + 3, y], [ti, y], [ti, 82]);
    });
    // KA1 43-44 et les boutons, au +24 V (y = 62), à droite du module : chacun descend vers sa borne (I6 à IC), en escalier
    [["contact_no", "KA1", { num: "43-44" }], ["selecteur", "S4", { num: "13-14", contact: "no", nom: "MANU / AUTO" }], ["bp_no", "S11", { num: "13-14", nom: "DCY" }],
      ["bp_nf", "S12", { num: "11-12", nom: "ACY" }], ["bp_no", "S5", { num: "13-14", nom: "marche P1" }], ["bp_no", "S7", { num: "13-14", nom: "marche P2" }], ["bp_no", "S9", { num: "13-14", nom: "marche P3" }]].forEach(([t, r, p], k) => {
      const x = 104 + 6 * k, ti = zx - 1 + 2 * k, y = 70 + k;
      b.p(t, x, 66, r, p); b.f([x, 62], [x, 63]);
      b.f([x, 69], [x, y], [ti, y], [ti, 82]);
    });
    // --- la partie opérative ---
    b.p("spbe", 166, 92, "PO1", Object.assign({ pompe1: "M1", pompe2: "M2", pompe3: "M3", puits: 80, bassin: 0, reservoir: 0, v1: "fermee", v2: "fermee", v3: "fermee" }, o.station || {}));
    return avecRefs(b.s, "spbe");
  }

  /* ---------- le Ciné 3S du labo : la salle de spectacle « Specta-Simul 3SA » (Ateliers de Villetaneuse, 2 décembre ; complétée le
     4 décembre), redessinée d'après son dossier technique (folios 1 à 7, le raccordement de l'automate TSX 37, l'automatisme).
     Réseau TT (Q0, différentiel 30 mA) ; KM1, le contacteur général ; le chauffage (Q2, KM2, R1 à R3) et l'éclairage fixe (Q4, KM3,
     E1, E2 : l'éclairage 2) en TT ; Q3 (folio 2) : le BAES E3 et, par FU7, le gradateur GR1 des rampes latérales E4, E5 (l'éclairage
     1), commandé en 0-10 V par la sortie %QW0.10 de l'automate (les fils 220, 221). Q5, le transformateur de séparation TR2
     (400/400 V) et Q6 font l'îlot IT de la ventilation, surveillé par le contrôleur d'isolement CPI : l'extraction M1 (deux
     vitesses : PV par Q8, F2, KM4 ; GV par Q7, F1, KM5 et KM51, qui fait le point étoile) et le soufflage M2 (Q9, F3, KM6), derrière
     les interrupteurs de proximité IP1 et IP2. Le désenfumage (folios 1 et 4) : le déclencheur DM ouvre la chaîne de KM1 et colle
     KA3 (la commande incendie, %I0.13) et, KM1 retombé, KMDEF : par Q11 (magnétique seul : on ne coupe pas le désenfumage pour une
     surcharge) et KMDEF, le réseau TT alimente la grande vitesse de l'extraction (le « câble CRI », jusqu'à IP1) ; KMDEF colle aussi
     KM51 (le fil 147), allume H3 et le diffuseur sonore H4. Avant KM1 : FU2 et la télécommande U2 des BAES (mise au repos, allumage).
     La commande en 24 V ~ (TR1) : KM1 et sa chaîne de sécurité, les sorties de l'automate (q1, q2, q4… : %Q0.1, %Q0.2, %Q0.4…), les
     voyants du pupitre. L'automate TSX 37 en 24 V continu (U1) : les boutons et les commutateurs du pupitre, la sonde PT100 par son
     transmetteur B1 (4-20 mA sur %IW3.0). Le programme : le mode manuel et la simulation du spectacle (le grafcet de conduite du
     dossier : le pupitre la demande, %MW204). Pas dessinés : la porte de l'armoire et sa clé, le test des lampes, le luxmètre
     (l'éclairement se lit sur la salle), la boîte de défauts. ---------- */
  const NOMS_3SA = { "%I0.0": "S14", "%I0.1": "S5", "%I0.2": "S6", "%I0.3": "S7_MANU", "%I0.4": "S7_AUTO", "%I0.5": "S8", "%I0.6": "S9",
    "%I0.7": "S10_PV", "%I0.8": "S10_GV", "%I0.9": "S10_AUTO", "%I0.10": "S11", "%I0.11": "S12", "%I0.12": "S13", "%I0.13": "INCENDIE", "%I0.14": "AU",
    "%Q0.1": "PV", "%Q0.2": "GV", "%Q0.4": "KA1", "%Q0.5": "KA2", "%Q0.6": "KM3", "%Q0.7": "KM6", "%Q0.9": "KA4", "%Q0.10": "KM2",
    "%QW0": "GRADATEUR", "%IW3.0": "MESURE", "%MW200": "TEMP", "%MW201": "CONSIGNE", "%MW202": "ECART", "%MW203": "HYST", "%MW204": "MODE", "%MW205": "CONS10",
    "%MW206": "SEUIL_CH", "%MW207": "SEUIL_SIM", "%MW208": "GRAD", "%MW210": "SEUIL_GV", "%MW211": "SEUIL_PV",
    "%MW220": "MESSAGE", "%MW221": "PHASE", "%MW222": "TPS", "%MW223": "TSPEC",
    "%M0": "DEFAUT", "%M1": "MARCHE_PV", "%M2": "MARCHE_GV", "%M3": "BESOIN_GV", "%M4": "CHAUFFE", "%M5": "ECLAIRE", "%M6": "SIMU", "%M7": "HAUT", "%M8": "FIXE",
    "%M9": "SIM_PV", "%M10": "SIM_GV", "%TM0": "POST_VENTIL", "%TM1": "PAS", "%TM2": "SECONDE" };
  // les messages du pupitre pendant le spectacle (%MW220), comme ceux du dossier
  const MESSAGES_3S = ["Préparation du spectacle", "Allumage de la salle", "Bande-annonce", "Début du spectacle", "Spectacle", "Entracte", "Fin du spectacle", "Hors spectacle"];
  // o.sansEclairage : la partie 6 (l'éclairage) effacée, pour le défi « Programme l'éclairage du Ciné 3S »
  function prog3sa(o) {
    const P = { lang: "st", noms: Object.assign({}, NOMS_3SA), st: [
      "(* Ciné 3S, automate TSX 37 : le mode manuel du pupitre et la simulation du spectacle *)",
      "(* 1. La mesure : la sonde PT100 et son transmetteur, de -50 à +50 °C en 4-20 mA ;",
      "   %IW3.0 va de 0 (4 mA) à 10000 (20 mA). TEMP : la température en dixièmes de °C *)",
      "TEMP := MESURE / 10 - 500;",
      "(* 2. Les seuils, d'après les réglages du pupitre opérateur : CONSIGNE en °C,",
      "   ECART et HYST en dixièmes de °C *)",
      "CONS10 := CONSIGNE * 10;",
      "SEUIL_CH := CONS10 - HYST;   (* le chauffage repart sous ce seuil *)",
      "SEUIL_GV := CONS10 + ECART;  (* l'extraction passe en GV au-dessus *)",
      "SEUIL_PV := CONS10 - ECART;  (* et revient en PV en dessous *)",
      "(* 3. Sécurité : l'arrêt d'urgence ou la commande incendie (KA3 : le désenfumage)",
      "   arrêtent tout ; l'automate repasse en mode manuel *)",
      "DEFAUT := AU OR INCENDIE;",
      "IF DEFAUT THEN MODE := 0; END_IF;",
      "(* 4. Le mode, choisi au pupitre : MODE = 1, la simulation du spectacle ; 0, le mode manuel *)",
      "SIMU := MODE = 1;",
      "(* 5. La simulation du spectacle : PHASE passe de l'une à l'autre ; TPS compte les secondes",
      "   de la phase, TSPEC celles du spectacle (SECONDE : une impulsion par seconde) *)",
      "TON(SECONDE, SIMU AND NOT SECONDE, T#1S);",
      "IF NOT SIMU THEN PHASE := 0; TPS := 0; TSPEC := 0;",
      "ELSE",
      "  IF SECONDE THEN TPS := TPS + 1; TSPEC := TSPEC + 1; END_IF;",
      "  IF PHASE = 0 THEN PHASE := 1; TPS := 0;                  (* préparation : 15 s *)",
      "  ELSIF PHASE = 1 AND TPS >= 15 THEN PHASE := 2;           (* la salle s'allume *)",
      "  ELSIF PHASE = 2 AND GRAD >= 10000 THEN PHASE := 3; TPS := 0;   (* salle allumée, 18 s *)",
      "  ELSIF PHASE = 3 AND TPS >= 18 THEN PHASE := 4; TPS := 0;  (* bande-annonce, 10 s *)",
      "  ELSIF PHASE = 4 AND TPS >= 10 THEN PHASE := 5;           (* la salle s'éteint *)",
      "  ELSIF PHASE = 5 AND GRAD <= 0 THEN PHASE := 6; TPS := 0;  (* spectacle, 30 s *)",
      "  ELSIF PHASE = 6 AND TPS >= 30 THEN PHASE := 7;           (* entracte : la salle s'allume *)",
      "  ELSIF PHASE = 7 AND GRAD >= 10000 THEN PHASE := 8; TPS := 0;   (* entracte, 4 s *)",
      "  ELSIF PHASE = 8 AND TPS >= 4 THEN PHASE := 9;            (* reprise : la salle s'éteint *)",
      "  ELSIF PHASE = 9 AND GRAD <= 0 THEN PHASE := 10; TPS := 0; (* spectacle, 30 s *)",
      "  ELSIF PHASE = 10 AND TPS >= 30 THEN PHASE := 11;         (* fin : la salle s'allume *)",
      "  ELSIF PHASE = 11 AND GRAD >= 10000 THEN PHASE := 12; TPS := 0;  (* fin, 8 s *)",
      "  ELSIF PHASE = 12 AND TPS >= 8 THEN PHASE := 13;          (* hors spectacle : elle s'éteint *)",
      "  ELSIF PHASE = 13 AND GRAD <= 0 THEN PHASE := 14; TPS := 0;  (* encore 20 s *)",
      "  ELSIF PHASE = 14 AND TPS >= 20 THEN PHASE := 15;         (* fini, jusqu'au mode manuel *)",
      "  END_IF;",
      "END_IF;",
      "(* le message du pupitre *)",
      "IF NOT SIMU THEN MESSAGE := -1;",
      "ELSIF PHASE <= 1 THEN MESSAGE := 0;                         (* Préparation du spectacle *)",
      "ELSIF PHASE <= 3 THEN MESSAGE := 1;                         (* Allumage de la salle *)",
      "ELSIF PHASE = 4 THEN MESSAGE := 2;                          (* Bande-annonce *)",
      "ELSIF PHASE = 5 OR PHASE = 9 THEN MESSAGE := 3;             (* Début du spectacle *)",
      "ELSIF PHASE = 6 OR PHASE = 10 THEN MESSAGE := 4;            (* Spectacle *)",
      "ELSIF PHASE = 7 OR PHASE = 8 THEN MESSAGE := 5;             (* Entracte *)",
      "ELSIF PHASE = 11 OR PHASE = 12 THEN MESSAGE := 6;           (* Fin du spectacle *)",
      "ELSE MESSAGE := 7;                                          (* Hors spectacle *)",
      "END_IF;",
      "(* 6. L'éclairage de la salle : les rampes latérales (E4, E5) par le gradateur, commandé en",
      "   0-10 V par %QW0.10 ; GRAD va de 0 à 10000 par pas de 100 tous les dixièmes de seconde",
      "   (10 s d'un bout à l'autre) ; l'éclairage fixe (KM3 : E1, E2) quand les rampes sont à fond.",
      "   En manuel, S5 allume et S6 éteint ; en simulation, la phase décide *)",
      "IF DEFAUT OR SIMU OR S6 THEN ECLAIRE := FALSE; ELSIF S5 THEN ECLAIRE := TRUE; END_IF;",
      "HAUT := (NOT SIMU AND ECLAIRE) OR (SIMU AND (PHASE = 2 OR PHASE = 3 OR PHASE = 4 OR PHASE = 7",
      "        OR PHASE = 8 OR PHASE = 11 OR PHASE = 12));",
      "TON(PAS, ((HAUT AND GRAD < 10000) OR (NOT HAUT AND GRAD > 0)) AND NOT PAS, T#100MS);",
      "IF PAS THEN",
      "  IF HAUT THEN GRAD := GRAD + 100; ELSE GRAD := GRAD - 100; END_IF;",
      "END_IF;",
      "IF DEFAUT THEN GRAD := 0; END_IF;          (* tout s'éteint *)",
      "GRADATEUR := GRAD / 1000;                  (* %QW0.10, en volts *)",
      "FIXE := (NOT SIMU AND ECLAIRE AND GRAD >= 10000) OR (SIMU AND (PHASE = 3 OR PHASE = 12));",
      "KM3 := FIXE AND NOT DEFAUT;",
      "KA4 := (GRAD > 0 OR FIXE) AND NOT DEFAUT;  (* H8 : l'éclairage *)",
      "(* 7. Chauffage : en manuel, S7 sur AUTO, il régule autour de la consigne ; sur MANU, S8 le met",
      "   en marche et S9 l'arrête. En simulation : 16 °C pendant la préparation (15 s), 19 °C",
      "   pendant le spectacle (162 s), puis le hors-gel (6 °C, 32 s) *)",
      "IF TSPEC < 15 THEN SEUIL_SIM := 160; ELSIF TSPEC < 177 THEN SEUIL_SIM := 190; ELSE SEUIL_SIM := 60; END_IF;",
      "IF DEFAUT THEN CHAUFFE := FALSE;",
      "ELSIF SIMU THEN",
      "  IF TSPEC >= 209 OR TEMP >= SEUIL_SIM THEN CHAUFFE := FALSE; ELSIF TEMP < SEUIL_SIM - HYST THEN CHAUFFE := TRUE; END_IF;",
      "ELSIF S7_AUTO THEN",
      "  IF TEMP < SEUIL_CH THEN CHAUFFE := TRUE; ELSIF TEMP >= CONS10 THEN CHAUFFE := FALSE; END_IF;",
      "ELSIF S7_MANU THEN",
      "  IF S9 THEN CHAUFFE := FALSE; ELSIF S8 THEN CHAUFFE := TRUE; END_IF;",
      "ELSE CHAUFFE := FALSE;",
      "END_IF;",
      "(* le soufflage tourne avec le chauffage, et encore 5 s après : il refroidit les résistances *)",
      "TOF(POST_VENTIL, CHAUFFE, T#5S);",
      "KM2 := CHAUFFE;",
      "KM6 := POST_VENTIL AND NOT DEFAUT;",
      "(* 8. Extraction : en manuel, S10 sur PV ou sur GV, S11 et S13 la mettent en marche, S12 et",
      "   S14 l'arrêtent ; sur AUTO, la régulation choisit : la GV au-dessus de SEUIL_GV, la PV de",
      "   nouveau sous SEUIL_PV. En simulation : PV, et GV de 90 à 106 s et de 149 à 169 s *)",
      "IF DEFAUT OR SIMU OR NOT S10_PV OR S12 THEN MARCHE_PV := FALSE; ELSIF S11 THEN MARCHE_PV := TRUE; END_IF;",
      "IF DEFAUT OR SIMU OR NOT S10_GV OR S14 THEN MARCHE_GV := FALSE; ELSIF S13 THEN MARCHE_GV := TRUE; END_IF;",
      "IF TEMP > SEUIL_GV THEN BESOIN_GV := TRUE; ELSIF TEMP < SEUIL_PV THEN BESOIN_GV := FALSE; END_IF;",
      "SIM_GV := SIMU AND ((TSPEC >= 90 AND TSPEC < 106) OR (TSPEC >= 149 AND TSPEC < 169));",
      "SIM_PV := SIMU AND TSPEC < 201 AND NOT SIM_GV;",
      "PV := NOT DEFAUT AND (MARCHE_PV OR (NOT SIMU AND S10_AUTO AND NOT BESOIN_GV) OR SIM_PV);",
      "GV := NOT DEFAUT AND (MARCHE_GV OR (NOT SIMU AND S10_AUTO AND BESOIN_GV) OR SIM_GV);",
      "(* 9. Les voyants du mode : H19 (KA1) la simulation, H20 (KA2) le mode manuel *)",
      "KA1 := SIMU AND NOT DEFAUT;",
      "KA2 := NOT SIMU AND NOT DEFAUT;"] };
    if (o && o.sansEclairage) {
      const a = P.st.findIndex((l) => l.startsWith("(* 6.")), z = P.st.findIndex((l) => l.startsWith("(* 7."));
      P.st.splice(a, z - a,
        "(* 6. L'éclairage de la salle : À TOI. S5 allume, S6 éteint ; les rampes latérales (E4, E5) par",
        "   le gradateur GR1, en 0-10 V : GRADATEUR (%QW0.10), en volts ; l'éclairage fixe : KM3 ; H8 : KA4.",
        "   La simulation (partie 5) lit GRAD (%MW208) : fais-le aller de 0 à 10000 *)",
        "");
    }
    P.st = P.st.join("\n");
    return P;
  }
  function exemple3sa(o) {
    o = o || {};
    const b = plan(o.titre || "Ciné 3S du labo (salle de spectacle, automate TSX 37)");
    // --- l'arrivée (TT) : Q0, Q1 ; le jeu de barres avant KM1 : L1 (y 21), L2 (22), L3 (23), N (24) ---
    b.p("reseau", 2, 0);
    b.p("differentiel", 5, 7, "Q0", { poles: 4, idn: 30 });
    b.p("sectionneur", 4, 15, "Q1", { cal: 20 });
    for (const x of [2, 4, 6, 8]) b.f([x, 2], [x, 4]);
    for (const x of [2, 4, 6]) b.f([x, 10], [x, 12]);
    b.f([2, 18], [2, 21], [162, 21]).f([4, 18], [4, 22], [156, 22]).f([6, 18], [6, 23], [154, 23]).f([8, 10], [8, 24], [166, 24]);
    // avant KM1 : H1 (sous tension), la télécommande U2 des BAES (par FU2), TR1 (230/24 V : la commande), U1 (24 V continu : l'automate
    // et le pupitre)
    b.p("fusible", 14, 29, "FU0", { cal: 1 }); b.p("voyant", 14, 37, "H1", { couleur: "blanc", tension: "230~", nom: "sous tension" });
    b.p("fusible", 22, 29, "FU2", { cal: 1 }); b.p("telecommande", 24, 37, "U2", { nom: "télécommande BAES" });
    b.f([14, 21], [14, 26]).f([14, 32], [14, 34]).f([22, 22], [22, 26]).f([22, 32], [22, 34]).f([26, 24], [26, 34]);
    b.f([18, 24], [18, 43]).f([14, 40], [14, 43], [18, 43]);
    b.p("fusible", 43, 29, "FU3", { cal: 2 }); b.p("transfo", 42, 37, "TR1", { prim: 230, sec: 24 }); b.p("fusible", 43, 46, "FU4", { cal: 4 });
    b.f([43, 23], [43, 26]).f([43, 32], [43, 33]).f([41, 24], [41, 33]).f([43, 41], [43, 43]);
    b.p("fusible", 162, 29, "FU6", { cal: 4 }); b.p("alim24", 164, 37, "U1");
    b.f([162, 21], [162, 26]).f([162, 32], [162, 34]).f([166, 24], [166, 34]);
    // --- KM1, le contacteur général ; après lui : L1 (y 36), L2 (37), L3 (38), N (39) ---
    b.p("poles", 52, 30, "KM1");
    b.f([50, 21], [50, 27]).f([52, 22], [52, 27]).f([54, 23], [54, 27]);
    b.f([50, 33], [50, 36], [98, 36]).f([52, 33], [52, 37], [100, 37]).f([54, 33], [54, 38], [102, 38]).f([58, 24], [58, 39], [86, 39]);
    // le chauffage : Q2, KM2, R1 à R3 (680 Ω, 78 W chacune, entre une phase et le neutre)
    b.p("sectionneur", 64, 45, "Q2", { cal: 2 }); b.p("poles", 64, 53, "KM2");
    b.f([62, 36], [62, 42]).f([64, 37], [64, 42]).f([66, 38], [66, 42]);
    for (const x of [62, 64, 66]) b.f([x, 48], [x, 50]);
    b.p("chauffage", 57, 63, "R1", { puissance: 0.078 }); b.p("chauffage", 64, 63, "R2", { puissance: 0.078 }); b.p("chauffage", 71, 63, "R3", { puissance: 0.078 });
    b.f([62, 56], [62, 58], [57, 58], [57, 60]).f([64, 56], [64, 60]).f([66, 56], [66, 58], [71, 58], [71, 60]);
    b.f([76, 39], [76, 68], [57, 68], [57, 66]).f([64, 66], [64, 68]).f([71, 66], [71, 68]);
    // l'éclairage fixe (l'éclairage 2, les rampes du plafond) : Q4, KM3 (la phase et le neutre), E1, E2
    b.p("fusible", 80, 45, "Q4", { cal: 1 });
    b.p("contact_no", 80, 53, "KM3", { num: "1-2" }); b.p("contact_no", 86, 53, "KM3", { num: "3-4" });
    b.p("luminaire", 80, 63, "E1", { watts: 40 }); b.p("luminaire", 92, 63, "E2", { watts: 40 });
    b.f([80, 37], [80, 42]).f([80, 48], [80, 50]).f([86, 39], [86, 50]);
    b.f([80, 56], [80, 60]).f([80, 58], [92, 58], [92, 60]).f([86, 56], [86, 68]).f([80, 66], [80, 68], [92, 68], [92, 66]);
    // le circuit du BAES et de l'éclairage 1 (folio 2) : Q3, après KM1 ; le BAES E3 (ses bornes de télécommande vers U2) ; FU7, le
    // gradateur GR1 (commandé en 0-10 V par l'automate : %QW0.10 sur sa borne 6, le 0 V sur la 5) et les rampes latérales E4, E5
    // (halogènes) ; leur neutre, celui du chauffage
    b.f([50, 36], [50, 74]); b.p("fusible", 50, 77, "Q3", { cal: 1 }); b.f([50, 80], [50, 83], [66, 83]);
    b.p("baes", 58, 89, "E3", { nom: "BAES", tc: "oui" }); b.f([58, 83], [58, 86]);
    b.f([26, 40], [26, 88], [54, 88]).f([22, 40], [22, 90], [54, 90]);   // la télécommande : − (31) et + (30)
    b.p("fusible", 66, 86, "FU7", { cal: 0.5 }); b.p("gradateur", 66, 95, "GR1", { commande: "0-10V", nom: "gradateur" }); b.f([66, 89], [66, 92]);
    b.p("luminaire", 66, 104, "E4", { watts: 60, nb: 2, techno: "halogene", gradateur: "GR1", nom: "rampe gauche" });
    b.p("luminaire", 76, 104, "E5", { watts: 60, nb: 2, techno: "halogene", gradateur: "GR1", nom: "rampe droite" });
    b.f([66, 98], [66, 101]).f([66, 99], [76, 99], [76, 101]);
    b.f([76, 68], [76, 70], [88, 70], [88, 110], [58, 110]).f([58, 92], [58, 110]).f([66, 107], [66, 110]).f([76, 107], [76, 110]);
    b.f([70, 94], [92, 94], [92, 128], [168, 128], [168, 112], [186, 112]);   // 221 : %QW0.10 → borne 6 du gradateur
    b.f([70, 96], [90, 96], [90, 130], [170, 130], [170, 114], [186, 114]);   // 220 : le 0 V → borne 5
    // --- l'îlot IT de la ventilation : Q5, TR2 (400/400 V, 3150 VA), Q6 ; son jeu de barres : 63 (y 71), 64 (72), 65 (73) ---
    b.p("sectionneur", 100, 45, "Q5", { cal: 4 }); b.p("transfo3", 100, 55, "TR2", { kva: 3.15 }); b.p("sectionneur", 100, 65, "Q6", { cal: 4 });
    b.f([98, 36], [98, 42]).f([100, 37], [100, 42]).f([102, 38], [102, 42]);
    for (const x of [98, 100, 102]) b.f([x, 48], [x, 50]).f([x, 60], [x, 62]);
    b.f([98, 68], [98, 71], [146, 71]).f([100, 68], [100, 72], [148, 72]).f([102, 68], [102, 73], [150, 73]);
    // le contrôleur permanent d'isolement de l'îlot (par FU5) et sa terre
    b.p("fusible", 94, 77, "FU5", { cal: 1 }); b.p("cpi", 94, 86, "CPI"); b.p("alim", 94, 91, "", { pot: "PE" });
    b.f([98, 70], [94, 70], [94, 74]).f([94, 80], [94, 83]);
    // l'extraction M1 en petite vitesse : Q8, F2 (0,55 A), KM4, IP1 ; KM51 relie 1U 1V 1W (le point étoile de la grande vitesse)
    b.p("disj_moteur", 112, 78, "Q8", { cal: 0.63 }); b.p("thermique", 112, 85, "F2", { cal: 0.55 }); b.p("poles", 112, 93, "KM4");
    b.p("inter_sect", 112, 103, "IP1"); b.p("moteur2v", 112, 114, "M1", { puissance: 0.23, pv: 0.17 });
    b.f([110, 71], [110, 75]).f([112, 72], [112, 75]).f([114, 73], [114, 75]);
    for (const x of [110, 112, 114]) b.f([x, 81], [x, 82]).f([x, 88], [x, 90]).f([x, 96], [x, 100]).f([x, 106], [x, 110]);
    b.p("poles", 124, 104, "KM51");
    b.f([110, 97], [126, 97], [126, 101]).f([112, 98], [124, 98], [124, 101]).f([114, 99], [122, 99], [122, 101]).f([122, 107], [126, 107]);
    b.f([116, 110], [118, 110], [118, 112]); b.p("alim", 118, 114, "", { pot: "PE" });
    // le soufflage M2 : Q9, F3 (0,85 A), KM6, IP2
    b.p("disj_moteur", 136, 78, "Q9", { cal: 1 }); b.p("thermique", 136, 85, "F3", { cal: 0.85 }); b.p("poles", 136, 93, "KM6");
    b.p("inter_sect", 136, 103, "IP2"); b.p("moteur", 136, 114, "M2", { puissance: 0.25 });
    b.f([134, 71], [134, 75]).f([136, 72], [136, 75]).f([138, 73], [138, 75]);
    for (const x of [134, 136, 138]) b.f([x, 81], [x, 82]).f([x, 88], [x, 90]).f([x, 96], [x, 100]).f([x, 106], [x, 110]);
    b.f([140, 110], [142, 110], [142, 112]); b.p("alim", 142, 114, "", { pot: "PE" });
    // l'extraction M1 en grande vitesse : Q7, F1 (0,62 A), KM5, IP1 (ses trois autres pôles), vers 2U 2V 2W
    b.p("disj_moteur", 148, 78, "Q7", { cal: 1 }); b.p("thermique", 148, 85, "F1", { cal: 0.62 }); b.p("poles", 148, 93, "KM5"); b.p("inter_sect", 148, 103, "IP1");
    b.f([146, 71], [146, 75]).f([148, 72], [148, 75]).f([150, 73], [150, 75]);
    for (const x of [146, 148, 150]) b.f([x, 81], [x, 82]).f([x, 88], [x, 90]).f([x, 96], [x, 100]);
    b.f([146, 106], [146, 122], [110, 122], [110, 119]).f([148, 106], [148, 123], [112, 123], [112, 119]).f([150, 106], [150, 124], [114, 124], [114, 119]);
    // le désenfumage (folio 1) : Q11 (C60 1,6 A, magnétique seul) sur le réseau TT, avant KM1 ; KMDEF ; vers la grande vitesse de
    // l'extraction, entre KM5 et IP1 (le câble CRI) : L1 sur 2U, L2 sur 2V, L3 sur 2W, comme par TR2
    b.p("disjoncteur", 156, 33, "Q11", { poles: 3, cal: 1.6 }); b.p("poles", 156, 45, "KMDEF");
    b.f([154, 23], [154, 30]).f([156, 22], [156, 30]).f([158, 21], [158, 30]);
    for (const x of [154, 156, 158]) b.f([x, 36], [x, 42]);
    b.f([154, 48], [154, 97], [150, 97]).f([156, 48], [156, 98], [148, 98]).f([158, 48], [158, 99], [146, 99]);
    // --- la commande en 24 V ~ : le rail 27 (après FU4), le 0 V ~ (26) en bas ; KM1 et sa chaîne : le déclencheur DM, l'arrêt d'urgence,
    //     S3, S4 et le maintien, KMDEF 21-22 (le désenfumage fait retomber KM1), Q1 ; le rail 106 (après KM1) ---
    b.f([43, 49], [43, 126], [-1, 126], [-1, 188], [10, 188], [10, 190]).f([41, 41], [41, 182]).f([6, 182], [224, 182]);
    b.p("arret_urgence", 6, 131, "DM", { num: "11-12", nom: "déclencheur désenfumage" });
    b.p("arret_urgence", 6, 139, "AU", { num: "11-12" }); b.p("bp_nf", 6, 147, "S3", { num: "11-12", nom: "arrêt" });
    b.p("bp_no", 6, 155, "S4", { num: "13-14", nom: "marche" }); b.p("contact_no", 12, 155, "KM1", { num: "13-14" });
    b.p("contact_nf", 6, 163, "KMDEF", { num: "21-22" }); b.p("contact_no", 6, 171, "Q1", { num: "13-14" }); b.p("bobine", 6, 179, "KM1", { tension: "24~" });
    b.f([6, 126], [6, 128]).f([6, 134], [6, 136]).f([6, 142], [6, 144]).f([6, 150], [6, 152]).f([6, 151], [12, 151], [12, 152]).f([6, 158], [6, 160]).f([12, 158], [12, 159], [6, 159]);
    b.f([6, 166], [6, 168]).f([6, 174], [6, 176]);
    b.p("bp_no", 18, 139, "AU", { num: "13-14" }); b.p("voyant", 18, 149, "H5", { couleur: "jaune", tension: "24~", nom: "AU verrouillé" });
    b.f([18, 126], [18, 136]).f([18, 142], [18, 146]).f([18, 152], [18, 182]);
    b.p("contact_no", 26, 139, "KM1", { num: "23-24" });
    b.f([26, 126], [26, 136]).f([26, 142], [26, 144], [180, 144], [180, 118], [191, 118], [191, 116]).f([191, 117], [193, 117], [193, 116]);   // 106 : vers C1, C2
    b.p("voyant", 32, 151, "H6", { couleur: "vert", tension: "24~", nom: "en service" });
    b.f([32, 144], [32, 148]).f([32, 154], [32, 182]);
    // les voyants du pupitre, sur le rail 106
    const voy = (x, t, r, num, h, couleur, nom) => {
      b.p(t, x, 149, r, { num }); b.p("voyant", x, 159, h, { couleur, tension: "24~", nom });
      b.f([x, 144], [x, 146]).f([x, 152], [x, 156]).f([x, 162], [x, 182]);
    };
    voy(58, "contact_no", "KM4", "13-14", "H11", "vert", "extraction PV");
    voy(66, "contact_no", "KM51", "23-24", "H12", "vert", "extraction GV");
    voy(74, "contact_no", "KM6", "13-14", "H9", "vert", "soufflage");
    voy(82, "contact_no", "KM2", "13-14", "H10", "vert", "chauffage");
    voy(90, "contact_no", "CPI", "11-14", "H13", "rouge", "défaut d'isolement");
    const deuxVoy = (x, t, r1, r2, num, h, couleur, nom) => {   // deux contacts en parallèle, un voyant
      b.p(t, x, 149, r1, { num }); b.p(t, x + 6, 149, r2, { num }); b.p("voyant", x, 159, h, { couleur, tension: "24~", nom });
      b.f([x, 144], [x, 146]).f([x, 145], [x + 6, 145], [x + 6, 146]).f([x, 152], [x, 156]).f([x + 6, 152], [x + 6, 154], [x, 154]).f([x, 162], [x, 182]);
    };
    deuxVoy(98, "contact_nf", "IP1", "IP2", "21-22", "H15", "jaune", "interrupteurs de proximité");
    deuxVoy(112, "contact_th_no", "F1", "F2", "97-98", "H16", "rouge", "défaut extraction");
    voy(126, "contact_th_no", "F3", "97-98", "H17", "rouge", "défaut soufflage");
    voy(134, "contact_no", "KA1", "13-14", "H19", "vert", "simulation");
    voy(142, "contact_no", "KA2", "13-14", "H20", "vert", "manuel");
    voy(150, "contact_no", "KA4", "13-14", "H8", "vert", "éclairage");
    // la sécurité de la ventilation : Q5, Q6, F1, F2 en série donnent le rail 128 (C0 de l'automate : q1, q2)
    b.p("contact_no", 176, 149, "Q5", { num: "13-14" }); b.p("contact_no", 176, 157, "Q6", { num: "13-14" });
    b.p("contact_th_nf", 176, 165, "F1", { num: "95-96" }); b.p("contact_th_nf", 176, 173, "F2", { num: "95-96" });
    b.f([176, 144], [176, 146]).f([176, 152], [176, 154]).f([176, 160], [176, 162]).f([176, 168], [176, 170]).f([176, 176], [176, 178], [186, 178], [186, 116], [189, 116]);
    // --- le désenfumage (folio 4), sous le rail 0 V ~ : le rail 27 descendu à gauche ; le déclencheur DM (13-14) colle KA3 (la commande
    //     incendie de l'automate) et, KM1 retombé (KM1 21-22), KMDEF ; KMDEF (13-14) : le fil 147, H3, le diffuseur sonore H4, KM51 ---
    b.p("bp_no", 10, 193, "DM", { num: "13-14" });
    b.f([10, 196], [10, 199], [30, 199]);   // 98
    b.p("relais", 10, 219, "KA3", { tension: "24~" }); b.f([10, 199], [10, 216]);
    b.p("contact_nf", 20, 203, "KM1", { num: "21-22" }); b.p("bobine", 20, 219, "KMDEF", { tension: "24~" });
    b.f([20, 199], [20, 200]).f([20, 206], [20, 216]);
    b.p("contact_no", 30, 203, "KMDEF", { num: "13-14" }); b.f([30, 199], [30, 200]).f([30, 206], [30, 209], [233, 209]);   // 147
    b.p("voyant", 30, 219, "H3", { couleur: "rouge", tension: "24~", nom: "désenfumage en service" }); b.f([30, 209], [30, 216]);
    b.p("avertisseur", 38, 219, "H4", { tension: "24~", nom: "diffuseur sonore" }); b.f([38, 209], [38, 216]);
    for (const x of [10, 20, 30, 38]) b.f([x, 222], [x, 226]);
    // --- l'automate TSX 37 et le 24 V continu (U1) : le +24 V (y 84), les boutons et commutateurs du pupitre, KA3, la sonde ---
    const ap = b.p("automate", 210, 110, "API1", { modele: "tsx", nom: "TSX 37" });
    ap.prog = SA.validerProg(o.sansProg ? { lang: "st", noms: prog3sa().noms } : prog3sa({ sansEclairage: o.sansEclairage }));
    b.f([162, 40], [162, 84], [262, 84]).f([166, 40], [166, 102], [193, 102], [193, 104]).f([191, 102], [191, 104]).f([164, 84], [164, 103], [189, 103], [189, 104]);
    const S7 = { positions: "MANU/0/AUTO", depart: "0" }, S10 = { positions: "0/PV/GV/AUTO", depart: "0" };
    [["bp_no", "S14", { num: "13-14", nom: "arrêt GV" }], ["bp_no", "S5", { num: "13-14", nom: "allumage" }], ["bp_no", "S6", { num: "13-14", nom: "extinction" }],
      ["commutateur", "S7", Object.assign({ num: "13-14", ferme: "MANU", nom: "chauffage" }, S7)], ["commutateur", "S7", Object.assign({ num: "23-24", ferme: "AUTO" }, S7)],
      ["bp_no", "S8", { num: "13-14", nom: "marche chauffage" }], ["bp_no", "S9", { num: "13-14", nom: "arrêt chauffage" }],
      ["commutateur", "S10", Object.assign({ num: "13-14", ferme: "PV", nom: "extraction" }, S10)], ["commutateur", "S10", Object.assign({ num: "23-24", ferme: "GV" }, S10)],
      ["commutateur", "S10", Object.assign({ num: "33-34", ferme: "AUTO" }, S10)],
      ["bp_no", "S11", { num: "13-14", nom: "marche PV" }], ["bp_no", "S12", { num: "13-14", nom: "arrêt PV" }], ["bp_no", "S13", { num: "13-14", nom: "marche GV" }],
      ["contact_no", "KA3", { num: "13-14" }], ["bp_no", "AU", { num: "33-34" }]].forEach(([t, r, p], j) => {
      // les contacts tous les 6 pas, les entrées tous les 2 : en escalier, sans croisement (le plus loin de son entrée le plus bas)
      const x = 172 + 6 * j, xi = 195 + 2 * j, y = x < xi ? 101 - j : 101 - (13 - j);
      b.p(t, x, 90, r, p); b.f([x, 84], [x, 87]).f([x, 93], [x, y], [xi, y], [xi, 104]);
    });
    b.p("transmetteur", 262, 90, "B1", { mesure: "temperature" });
    b.f([262, 84], [262, 87]).f([262, 93], [262, 103], [228, 103], [228, 104]);
    // --- les sorties (q1, q2, q4, q5, q6, q7, q9, q10) vers les bobines, en escalier ; le 0 V ~ des bobines (y 160) ---
    const sortie = (q, x, y, L) => {   // L : les contacts au-dessus de la bobine ; la bobine en y 151
      b.f([195 + 2 * q, 116], [195 + 2 * q, y], [x, y], [x, L.length ? 128 : 148]);
      if (L.length) { const [t, r, num] = L[0]; b.p(t, x, 131, r, { num }); b.f([x, 134], [x, 148]); }
    };
    sortie(1, 224, 125, [["contact_nf", "KM51", "21-22"]]); b.p("bobine", 224, 151, "KM4", { tension: "24~" });
    // q2 : KM4 21-22, KMDEF 21-22 (le désenfumage prend la main), la bobine de KM51 ; KM51 13-14 → KM5 ; le fil 147 par KMDEF 33-34
    b.f([199, 116], [199, 124], [230, 124], [230, 128]); b.p("contact_nf", 230, 131, "KM4", { num: "21-22" });
    b.f([230, 134], [230, 138]); b.p("contact_nf", 230, 141, "KMDEF", { num: "21-22" }); b.f([230, 144], [230, 148]);
    b.p("bobine", 230, 151, "KM51", { tension: "24~" });
    b.f([230, 136], [236, 136], [236, 141]); b.p("contact_no", 236, 144, "KM51", { num: "13-14" }); b.p("bobine", 236, 151, "KM5", { tension: "24~" }); b.f([236, 147], [236, 148]);
    b.f([233, 209], [233, 198]); b.p("contact_no", 233, 195, "KMDEF", { num: "33-34" }); b.f([233, 192], [233, 146], [230, 146]);
    sortie(4, 242, 123, []); b.p("relais", 242, 151, "KA1", { tension: "24~" });
    sortie(5, 248, 122, []); b.p("relais", 248, 151, "KA2", { tension: "24~" });
    sortie(6, 254, 121, []); b.p("bobine", 254, 151, "KM3", { tension: "24~" });
    sortie(7, 260, 120, [["contact_th_nf", "F3", "95-96"]]); b.p("bobine", 260, 151, "KM6", { tension: "24~" });
    sortie(9, 266, 119, []); b.p("relais", 266, 151, "KA4", { tension: "24~" });
    sortie(10, 272, 118, [["contact_no", "Q2", "13-14"]]); b.p("bobine", 272, 151, "KM2", { tension: "24~" });
    for (const x of [224, 230, 236, 242, 248, 254, 260, 266, 272]) b.f([x, 154], [x, 160]);
    b.f([224, 160], [272, 160]).f([224, 160], [224, 182]).f([272, 160], [280, 160], [280, 226], [10, 226]);   // et le 0 V ~ du désenfumage
    // --- la partie opérative : la salle, son pupitre opérateur ---
    b.p("salle", 215, 50, "PO1", Object.assign({ extraction: "M1", soufflage: "M2", chauffage: "R1,R2,R3", eclairage: "E1,E2,E4,E5", baes: "E3", transmetteur: "B1", automate: "API1",
      exterieur: 15, depart: 19, public: 0, consigne: 21, ecart: 1, hyst: 0.5 }, o.salle || {}));
    return avecRefs(b.s, "3sa");
  }

  /* ---------- le banc Harmotris du labo (2 décembre ; redessiné d'après son dossier électrique, folios 003 à 009) ----------
     L'arrivée (TT) : Q0 (4 pôles), Q1 (4 pôles, bobine à manque de tension MN : la chaîne de sécurité TH1, S12 ou la clé SA0, S11
     alimente KA0, et KA0 13-14 la bobine MN), U1/I1. Avant KM1 : la source séparée (KM2, T1 Dyn11 400/230 V, U2/I2) ; après KM1 : la
     self anti-harmonique L11-L13 (KM14 la court-circuite), U10 et le jeu de barres B : le filtre de rang 3 (KM15, I12, L21-L23,
     C21-C23, en étoile sur le neutre), celui de rang 5 (KM16, I13, L31-L33, C31-C33, étoile isolée), le variateur (I11, L10, Q10,
     KM10, A1, UM/IM, M1) et le réseau direct (KM3, U3/I3). Les trois circuits d'éclairage (KM4, KM5, KM6) : en séparé entre deux
     phases du secondaire de T1, en direct entre une phase et le neutre. Les valeurs des selfs et des condensateurs sont choisies
     pour l'atelier (le dossier ne les donne pas). */
  function exempleHarmotris(o) {
    o = o || {};
    const b = plan(o.titre || "Banc Harmotris du labo (harmoniques, filtres)");
    const PE = (x, y, haut) => b.p("alim", x, y, "", { pot: "PE" }, haut ? 0 : undefined);   // une prise de terre (haut : sa borne en dessous)
    // --- l'arrivée (TT) : Q0 (interrupteur général, 4 pôles : N, L1, L2, L3), Q1 (4 pôles, bobine MN), H0, U1/I1 ---
    b.p("reseau", 2, 0);
    b.p("inter_sect", 13, 10, "Q0", { poles: 4, etat: "ferme" });
    b.f([2, 2], [2, 5], [12, 5], [12, 7]).f([4, 2], [4, 4], [14, 4], [14, 7]).f([6, 2], [6, 3], [16, 3], [16, 7]).f([8, 2], [8, 6], [10, 6], [10, 7]);
    b.p("disjoncteur", 13, 24, "Q1", { poles: 4, cal: 10 });
    for (const x of [10, 12, 14, 16]) b.f([x, 13], [x, 21]).f([x, 27], [x, 30]);
    b.p("voyant", 5, 33, "H0", { couleur: "blanc", tension: "230~", nom: "sous tension" });
    b.p("mesure", 13, 33, "I1", { poles: 4, neutre: "oui", nom: "U1 I1" });
    b.f([12, 28], [5, 28], [5, 30]).f([5, 36], [5, 38], [10, 38]);
    // le jeu de barres après I1 : N (y 47), L1 (48), L2 (49), L3 (50), jusqu'à KM1 ; KM2 s'y prend (avant KM1)
    b.f([10, 36], [10, 47], [71, 47], [71, 53]).f([12, 36], [12, 48], [73, 48], [73, 53]).f([14, 36], [14, 49], [75, 49], [75, 53]).f([16, 36], [16, 50], [77, 50], [77, 53]);
    // --- les auxiliaires, entre Q0 et Q1 : L1 (y 15), N (y 17) ---
    b.f([12, 15], [59, 15]).f([10, 17], [57, 17]);
    // Q9 (1P+N, 1 A), U9/I9, les ventilateurs M2 et M3 (toujours alimentés) ; KA0 13-14 et la bobine MN de Q1
    b.p("disjoncteur", 26, 22, "Q9", { poles: 2, cal: 1 });
    b.f([25, 17], [25, 19]).f([27, 15], [27, 19]);
    b.p("mesure", 26, 30, "I9", { poles: 2, neutre: "oui", nom: "U9 I9" });
    b.f([25, 25], [25, 27]).f([27, 25], [27, 27]);
    b.p("ventilateur", 31, 39, "M2", { nom: "ventilateur", watts: 40 }); b.p("ventilateur", 38, 39, "M3", { nom: "ventilateur", watts: 40 });
    b.f([27, 33], [27, 35], [38, 35], [38, 36]).f([31, 35], [31, 36]);
    b.f([25, 33], [25, 44], [48, 44], [48, 40]).f([31, 42], [31, 44]).f([38, 42], [38, 44]);
    b.p("contact_no", 48, 30, "KA0", { num: "13-14" }); b.p("mn", 48, 37, "Q1", { tension: "230~" });
    b.f([27, 26], [48, 26], [48, 27]).f([48, 33], [48, 34]);
    // Q8, T2 (230 / 24 V, son 0 V à la terre), Q11 : la commande en 24 V ~
    b.p("disjoncteur", 58, 22, "Q8", { poles: 2, cal: 1 });
    b.f([57, 17], [57, 19]).f([59, 15], [59, 19]);
    b.p("transfo", 58, 31, "T2", { prim: 230, sec: 24 });
    b.f([57, 25], [57, 27]).f([59, 25], [59, 27]);
    b.p("disjoncteur", 58, 41, "Q11", { poles: 2, cal: 6 });
    b.f([57, 35], [57, 38]).f([59, 35], [59, 38]).f([57, 36], [54, 36]); PE(54, 38);
    b.f([59, 44], [59, 45], [3, 45], [3, 206]).f([57, 44], [57, 46], [2, 46], [2, 264]);   // le 24 V (x 3) et le 0 V (x 2) descendent à gauche
    // --- la source séparée : KM2, Q2P, T1 (Dyn11 400 V / 230 V, 2 kVA, son neutre à la terre), Q2S, U2/I2 ---
    b.p("poles", 25, 56, "KM2");
    b.f([23, 48], [23, 53]).f([25, 49], [25, 53]).f([27, 50], [27, 53]);
    b.p("disjoncteur", 25, 64, "Q2P", { poles: 3, cal: 3 });
    for (const x of [23, 25, 27]) b.f([x, 59], [x, 61]).f([x, 67], [x, 70]).f([x, 80], [x, 83]).f([x, 89], [x, 92]);
    b.p("transfo3", 25, 75, "T1", { couplage: "Dyn11", u2: 230, kva: 2, ucc: 5 });
    b.p("disjoncteur", 25, 86, "Q2S", { poles: 3, cal: 4 });
    b.p("mesure", 24, 95, "I2", { poles: 4, neutre: "oui", nom: "U2 I2" });
    b.f([29, 80], [29, 81], [17, 81], [17, 90], [21, 90], [21, 92]).f([17, 85], [15, 85]); PE(15, 87);
    // le secondaire vers les éclairages : a (y 100), b (101), c (102)
    b.f([23, 98], [23, 100], [82, 100]).f([25, 98], [25, 101], [108, 101]).f([27, 98], [27, 102], [120, 102]);
    // --- le réseau direct : KM1 (4 pôles), la self anti-harmonique L11, L12, L13 (KM14 la court-circuite), U10 ---
    b.p("poles", 74, 56, "KM1", { n: 4 });
    b.p("poles", 75, 70, "KM14");
    b.p("self", 80, 70, "L11", { mH: 10 }); b.p("self", 85, 70, "L12", { mH: 10 }); b.p("self", 90, 70, "L13", { mH: 10 });
    b.f([73, 59], [73, 67]).f([75, 59], [75, 67]).f([77, 59], [77, 67]);
    b.f([73, 61], [80, 61], [80, 67]).f([75, 63], [85, 63], [85, 67]).f([77, 65], [90, 65], [90, 67]);
    b.f([73, 73], [73, 84]).f([75, 73], [75, 84]).f([77, 73], [77, 84]);
    b.f([80, 73], [80, 79], [73, 79]).f([85, 73], [85, 77], [75, 77]).f([90, 73], [90, 75], [77, 75]);
    b.f([71, 59], [71, 60], [66, 60], [66, 82], [71, 82], [71, 84]);
    b.p("mesure", 74, 87, "U10", { poles: 4, neutre: "oui", courant: "non", nom: "U10" });
    // le jeu de barres B : N (y 94), L1 (95), L2 (96), L3 (97) ; il finit en KM15 (N) et au variateur (les phases)
    b.f([71, 90], [71, 94], [187, 94], [187, 101]).f([73, 90], [73, 95], [246, 95], [246, 110]).f([75, 90], [75, 96], [248, 96], [248, 110]).f([77, 90], [77, 97], [250, 97], [250, 100]);
    // --- le réseau direct vers les éclairages : KM3 (4 pôles), U3/I3 ; N (y 123), L1 (124), L2 (125), L3 (126), vers la gauche ---
    b.p("poles", 175, 108, "KM3", { n: 4 });
    b.f([172, 94], [172, 105]).f([174, 95], [174, 105]).f([176, 96], [176, 105]).f([178, 97], [178, 105]);
    b.p("mesure", 175, 116, "I3", { poles: 4, neutre: "oui", nom: "U3 I3" });
    for (const x of [172, 174, 176, 178]) b.f([x, 111], [x, 113]);
    b.f([172, 119], [172, 123], [38, 123], [38, 129]).f([174, 119], [174, 124], [50, 124], [50, 129]).f([176, 119], [176, 125], [88, 125], [88, 129]).f([178, 119], [178, 126], [126, 126], [126, 129]);
    b.f([76, 123], [76, 129]).f([114, 123], [114, 129]);
    // --- le filtre passif de rang 3 (150 Hz) : KM15, I12 (sur le neutre), L21 à L23 et C21 à C23, en étoile sur le neutre ---
    b.p("poles", 190, 104, "KM15", { n: 4 });
    b.f([189, 95], [189, 101]).f([191, 96], [191, 101]).f([193, 97], [193, 101]);
    b.f([189, 107], [189, 109], [197, 109], [197, 112]).f([191, 107], [191, 110], [202, 110], [202, 112]).f([193, 107], [193, 111], [207, 111], [207, 112]);
    b.p("self", 197, 115, "L21", { mH: 56 }); b.p("self", 202, 115, "L22", { mH: 56 }); b.p("self", 207, 115, "L23", { mH: 56 });
    b.p("condensateur", 197, 123, "C21", { uF: 20 }); b.p("condensateur", 202, 123, "C22", { uF: 20 }); b.p("condensateur", 207, 123, "C23", { uF: 20 });
    for (const x of [197, 202, 207]) b.f([x, 118], [x, 120]);
    b.f([197, 126], [197, 128], [207, 128], [207, 126]).f([202, 126], [202, 128]);
    b.p("mesure", 187, 120, "I12", { poles: 1, neutre: "oui", nom: "I12" });
    b.f([187, 107], [187, 117]).f([187, 123], [187, 128], [197, 128]);
    // --- le filtre passif de rang 5 (250 Hz) : KM16, I13, L31 à L33 et C31 à C33, en étoile isolée ---
    b.p("poles", 219, 104, "KM16");
    b.f([217, 95], [217, 101]).f([219, 96], [219, 101]).f([221, 97], [221, 101]);
    b.p("mesure", 219, 112, "I13", { poles: 3, nom: "I13" });
    for (const x of [217, 219, 221]) b.f([x, 107], [x, 109]);
    b.f([217, 115], [217, 117], [224, 117], [224, 120]).f([219, 115], [219, 118], [229, 118], [229, 120]).f([221, 115], [221, 119], [234, 119], [234, 120]);
    b.p("self", 224, 123, "L31", { mH: 20 }); b.p("self", 229, 123, "L32", { mH: 20 }); b.p("self", 234, 123, "L33", { mH: 20 });
    b.p("condensateur", 224, 131, "C31", { uF: 20 }); b.p("condensateur", 229, 131, "C32", { uF: 20 }); b.p("condensateur", 234, 131, "C33", { uF: 20 });
    for (const x of [224, 229, 234]) b.f([x, 126], [x, 128]);
    b.f([224, 134], [224, 136], [234, 136], [234, 134]).f([229, 134], [229, 136]);
    // --- le variateur : U11/I11 (sur L3), la self de ligne L10, Q10, KM10, A1 (ATV31), UM/IM, M1 (1,5 kW, étoile) ---
    b.p("mesure", 250, 103, "I11", { poles: 1, nom: "U11 I11" });
    b.p("self3", 248, 113, "L10", { mH: 6 });
    b.f([250, 106], [250, 110]);
    b.p("disj_moteur", 248, 122, "Q10", { cal: 6.3 });
    b.p("poles", 248, 130, "KM10");
    b.p("variateur", 248, 142, "A1", { nom: "ATV31", acc: 3, dec: 3, hsp: 50 });
    for (const x of [246, 248, 250]) b.f([x, 116], [x, 119]).f([x, 125], [x, 127]).f([x, 133], [x, 137]).f([x, 159], [x, 163]).f([x, 169], [x, 172]);
    b.f([252, 135], [252, 137]); PE(252, 133, true);
    b.p("mesure", 248, 166, "IM", { poles: 3, nom: "UM IM" });
    b.p("moteur", 248, 176, "M1", { puissance: 1.5 });
    b.f([252, 172], [256, 172]); PE(256, 174);
    // C6 (AV / 0 / AR) : le +24V vers LI1 ou LI2 ; P1, la consigne de vitesse (+10V, AI1, COM)
    const C6 = { positions: "AV/0/AR", depart: "0" };
    b.p("commutateur", 265, 141, "C6", Object.assign({ num: "13-14", ferme: "AV", nom: "AV 0 AR" }, C6)); b.p("commutateur", 272, 141, "C6", Object.assign({ num: "23-24", ferme: "AR" }, C6));
    b.f([256, 143], [260, 143], [260, 136], [272, 136], [272, 138]).f([265, 136], [265, 138]);
    b.f([265, 144], [265, 145], [256, 145]).f([272, 144], [272, 147], [256, 147]);
    b.p("potentiometre", 260, 155, "P1", { pos: 50 });
    b.f([256, 153], [258, 153]).f([256, 155], [258, 155]).f([256, 157], [258, 157]);
    // --- les trois circuits d'éclairage : en séparé, entre deux phases du secondaire de T1 (les contacts à fermeture de KM4, KM5,
    // KM6) ; en direct, entre une phase et le neutre (leurs contacts à ouverture). Côté retour (x0 + 8), côté phase (x0 + 10) ---
    const circuit = (x0, km, q, mes) => {   // les quatre contacts, leurs jonctions, le disjoncteur, le point de mesure
      b.p("contact_no", x0, 132, km, { num: "1-2" }); b.p("contact_nf", x0 + 6, 132, km, { num: "R1-R2" });
      b.p("contact_no", x0 + 12, 132, km, { num: "3-4" }); b.p("contact_nf", x0 + 18, 132, km, { num: "R3-R4" });
      b.f([x0, 135], [x0, 137], [x0 + 6, 137]).f([x0 + 12, 135], [x0 + 12, 138], [x0 + 18, 138]);
      b.f([x0 + 6, 135], [x0 + 6, 140], [x0 + 8, 140], [x0 + 8, 142]).f([x0 + 18, 135], [x0 + 18, 141], [x0 + 10, 141], [x0 + 10, 142]);
      b.p("disjoncteur", x0 + 9, 145, q, { poles: 2, cal: 3 });
      b.p("mesure", x0 + 9, 153, mes, { poles: 2, nom: "U" + mes.slice(1) + " " + mes });
      b.f([x0 + 8, 148], [x0 + 8, 150]).f([x0 + 10, 148], [x0 + 10, 150]);
    };
    // le circuit 1 : KM4 (a et c ; N et L1), PC1, Q4, U4/I4, VAR1 et HAL1 (halogène 500 W), S1 et HL1 (ballast électronique 23 W)
    circuit(32, "KM4", "Q4", "I4");
    b.f([32, 100], [32, 129]).f([44, 102], [44, 129]);
    b.p("prise", 26, 147, "PC1", { nom: "PC1", charge: 0 });
    b.f([50, 136], [24, 136], [24, 144]).f([38, 138], [26, 138], [26, 144]).f([28, 143], [28, 144]); PE(28, 141, true);
    b.f([42, 156], [42, 158], [58, 158], [58, 159]).f([40, 156], [40, 183], [58, 183]);
    b.p("gradateur", 48, 162, "VAR1", { pos: 50, etat: "eteint" }); b.p("luminaire", 48, 170, "HAL1", { watts: 500, techno: "halogene", gradateur: "VAR1" });
    b.f([48, 158], [48, 159]).f([48, 165], [48, 167]).f([48, 173], [48, 183]);
    b.p("interrupteur", 58, 162, "S1", { num: "13-14" }); b.p("luminaire", 58, 170, "HL1", { watts: 23, techno: "electronique" }); b.p("interrupteur", 58, 178, "S1", { num: "23-24" });
    b.f([58, 165], [58, 167]).f([58, 173], [58, 175]).f([58, 181], [58, 183]);
    // le circuit 2 : KM5 (b et a ; N et L2), Q5, U5/I5, VAR2 et HAL2 (500 W), S2 et HL2 (halogène 100 W)
    circuit(70, "KM5", "Q5", "I5");
    b.f([70, 101], [70, 129]).f([82, 100], [82, 129]);
    b.f([80, 156], [80, 158], [96, 158], [96, 159]).f([78, 156], [78, 183], [96, 183]);
    b.p("gradateur", 86, 162, "VAR2", { pos: 50, etat: "eteint" }); b.p("luminaire", 86, 170, "HAL2", { watts: 500, techno: "halogene", gradateur: "VAR2" });
    b.f([86, 158], [86, 159]).f([86, 165], [86, 167]).f([86, 173], [86, 183]);
    b.p("interrupteur", 96, 162, "S2", { num: "13-14" }); b.p("luminaire", 96, 170, "HL2", { watts: 100, techno: "halogene" });
    b.f([96, 165], [96, 167]).f([96, 173], [96, 183]);
    // le circuit 3 : KM6 (b et c ; N et L3), Q6, U6/I6 ; KM7 : la charge externe (PC3) ou VAR3 et HAL3 ; S3, BL1 et HL3 (ballast
    // magnétique) ; KM8, I8 : le condensateur de compensation C41-C42, derrière la self L41 (KM9 la court-circuite)
    circuit(108, "KM6", "Q6", "I6");
    b.f([108, 101], [108, 129]).f([120, 102], [120, 129]);
    b.f([118, 156], [118, 158], [154, 158], [154, 159]).f([116, 156], [116, 199], [154, 199], [154, 197]);
    b.p("contact_no", 124, 162, "KM7", { num: "1-2" }); b.p("prise", 126, 171, "PC3", { nom: "charge externe", charge: 0 });
    b.f([124, 158], [124, 159]).f([124, 165], [124, 168]).f([116, 166], [126, 166], [126, 168]).f([128, 166], [128, 168]); PE(128, 164, true);
    b.p("contact_nf", 134, 162, "KM7", { num: "R1-R2" }); b.p("gradateur", 134, 170, "VAR3", { pos: 50, etat: "eteint" });
    b.p("luminaire", 134, 178, "HAL3", { watts: 500, techno: "halogene", gradateur: "VAR3" });
    b.f([134, 158], [134, 159]).f([134, 165], [134, 167]).f([134, 173], [134, 175]).f([134, 181], [134, 199]);
    b.p("interrupteur", 144, 162, "S3", { num: "13-14" }); b.p("self", 144, 170, "BL1", { mH: 900, nom: "ballast" });
    b.p("luminaire", 144, 178, "HL3", { watts: 9, techno: "magnetique" });
    b.f([144, 158], [144, 159]).f([144, 165], [144, 167]).f([144, 173], [144, 175]).f([144, 181], [144, 199]);
    b.p("contact_no", 154, 162, "KM8", { num: "1-2" }); b.p("mesure", 154, 170, "I8", { poles: 1, nom: "I8" });
    b.p("self", 154, 178, "L41", { mH: 700 }); b.p("contact_no", 163, 178, "KM9", { num: "1-2" });
    b.p("condensateur", 154, 186, "C41", { uF: 2 }); b.p("condensateur", 154, 194, "C42", { uF: 2 });
    b.f([154, 165], [154, 167]).f([154, 173], [154, 175]).f([154, 174], [163, 174], [163, 175]).f([163, 181], [163, 182], [154, 182]).f([154, 181], [154, 183]).f([154, 189], [154, 191]);
    // --- la commande en 24 V ~ (T2, Q11) : le rail 24 V (y 206), le 0 V (y 264) ---
    b.f([3, 206], [32, 206]).f([2, 264], [222, 264]);
    // Q0 13-14 : la balise H1 (sous tension)
    b.p("contact_no", 8, 211, "Q0", { num: "13-14" }); b.p("voyant", 8, 221, "H1", { couleur: "orange", tension: "24~", nom: "balise" });
    b.f([8, 206], [8, 208]).f([8, 214], [8, 218]).f([8, 224], [8, 264]);
    // la chaîne de sécurité : TH1 (thermostat, 60 °C), S12 (porte) ou SA0 (clé « HS »), S11 (arrêt d'urgence) : KA0
    b.p("thermostat", 14, 211, "TH1", { contact: "nf", num: "11-12", seuil: 60, ecart: 5, po: "PO1" });
    b.p("fdc_nf", 14, 219, "S12", { num: "21-22", nom: "porte" }); b.p("selecteur", 20, 219, "SA0", { num: "3-4", nom: "clé ES / HS" });
    b.p("arret_urgence", 14, 229, "S11", { num: "11-12" }); b.p("relais", 14, 240, "KA0", { tension: "24~" });
    b.f([14, 206], [14, 208]).f([14, 214], [14, 216]).f([14, 215], [20, 215], [20, 216]).f([20, 222], [20, 223], [14, 223]).f([14, 222], [14, 226]).f([14, 232], [14, 237]).f([14, 243], [14, 264]);
    b.p("selecteur", 26, 211, "SA0", { num: "13-14" }); b.p("voyant", 26, 221, "H3", { couleur: "orange", tension: "24~", nom: "sécurité porte HS" });
    b.f([26, 206], [26, 208]).f([26, 214], [26, 218]).f([26, 224], [26, 264]);
    // KA0 23-24 : le rail de commande (y 218)
    b.p("contact_no", 32, 211, "KA0", { num: "23-24" });
    b.f([32, 206], [32, 208]).f([32, 214], [32, 218], [222, 218]);
    // les branches de commande : un, deux ou trois éléments (y 223, 231, 239), puis la bobine (y 255) ; un voyant (y 233)
    const branche = (x, L, bob) => {
      let y = 218;
      L.forEach(([t, r, p], k) => { const yc = 223 + 8 * k; b.p(t, x, yc, r, p); b.f([x, y], [x, yc - 3]); y = yc + 3; });
      b.p("bobine", x, 255, bob, { tension: "24~" }); b.f([x, y], [x, 252]).f([x, 258], [x, 264]);
    };
    const voyant = (x, t, r, num, h, couleur, nom, pp) => {
      b.p(t, x, 223, r, Object.assign({ num }, pp || {})); b.p("voyant", x, 233, h, { couleur, tension: "24~", nom });
      b.f([x, 218], [x, 220]).f([x, 226], [x, 230]).f([x, 236], [x, 264]);
    };
    // KM10 (le variateur) : Q10 43-44, SA1 (arrêt), SM1 (marche) ; l'auto-maintien KM10 13-14 et le relais R1 du variateur (prêt)
    branche(40, [["contact_no", "Q10", { num: "43-44" }], ["bp_nf", "SA1", { num: "11-12", nom: "arrêt variateur" }], ["bp_no", "SM1", { num: "13-14", nom: "marche variateur" }]], "KM10");
    b.p("contact_no", 46, 239, "KM10", { num: "13-14" }); b.p("contact_no", 46, 247, "A1", { num: "R1A-R1C" });
    b.f([40, 235], [46, 235], [46, 236]).f([46, 242], [46, 244]).f([46, 250], [46, 251], [40, 251]);
    voyant(54, "contact_nf", "KM10", "61-62", "HSA1", "rouge", "arrêt variateur");
    voyant(61, "contact_no", "KM10", "53-54", "HSM1", "vert", "marche variateur");
    // S7 : KM1 (le réseau direct) ; S8 : KM14 (la self anti-harmonique est en service quand KM14 est retombé)
    branche(68, [["selecteur", "S7", { num: "13-14", nom: "réseau direct" }]], "KM1");
    voyant(75, "contact_no", "KM1", "13-14", "HS7", "vert", "réseau direct");
    branche(82, [["selecteur", "S8", { num: "13-14", nom: "self anti-harmonique" }]], "KM14");
    voyant(89, "contact_nf", "KM14", "21-22", "HS8", "bleu", "self en service");
    // S9, S10 : les filtres de rang 3 (KM15) et de rang 5 (KM16), verrouillés l'un par l'autre
    branche(96, [["selecteur", "S9", { num: "13-14", nom: "filtre rang 3" }], ["contact_nf", "KM16", { num: "21-22" }]], "KM15");
    voyant(103, "contact_no", "KM15", "13-14", "HS9", "bleu", "filtre rang 3");
    branche(110, [["selecteur", "S10", { num: "13-14", nom: "filtre rang 5" }], ["contact_nf", "KM15", { num: "21-22" }]], "KM16");
    voyant(117, "contact_no", "KM16", "13-14", "HS10", "bleu", "filtre rang 5");
    // S5 : KM8 (la compensation du circuit 3) ; S6 : KM9 (court-circuite L41 : la self en série est en service quand KM9 est retombé)
    branche(124, [["selecteur", "S5", { num: "13-14", nom: "compensation" }]], "KM8");
    voyant(131, "contact_no", "KM8", "13-14", "HS5", "bleu", "compensation");
    branche(138, [["selecteur", "S6", { num: "13-14", nom: "self L41" }]], "KM9");
    voyant(145, "contact_nf", "KM9", "21-22", "HS6", "bleu", "self L41 en service");
    // S0 (SÉPARÉ / 0 / DIRECT) : séparé, KM2 (T1) et KM4, KM5, KM6 ; direct, KM3
    const S0 = { positions: "SÉPARÉ/0/DIRECT", depart: "0" };
    branche(152, [["commutateur", "S0", Object.assign({ num: "13-14", ferme: "SÉPARÉ", nom: "source" }, S0)]], "KM2");
    for (const [x, r] of [[159, "KM4"], [166, "KM5"], [173, "KM6"]]) { b.p("bobine", x, 255, r, { tension: "24~" }); b.f([x, 245], [x, 252]).f([x, 258], [x, 264]); }
    b.f([152, 245], [173, 245]);
    voyant(180, "contact_no", "KM2", "13-14", "H4", "vert", "source séparée");
    branche(187, [["commutateur", "S0", Object.assign({ num: "23-24", ferme: "DIRECT" }, S0)]], "KM3");
    voyant(194, "contact_no", "KM3", "13-14", "H5", "vert", "réseau direct");
    // S4 : KM7 (la charge externe, PC3, à la place de VAR3 et HAL3). Son contact est à ouverture, 1-2 (folio 009 et
    // nomenclature : ZB4BD2 + ZB4BZ102) : sur EXTERNE (à gauche, au repos), KM7 est alimenté ; tourné sur INTERNE, il retombe
    branche(201, [["selecteur", "S4", { num: "1-2", contact: "nf", nom: "EXTERNE / INTERNE" }]], "KM7");
    voyant(208, "contact_no", "KM7", "13-14", "H6", "vert", "charge externe");
    voyant(215, "contact_nf", "KM7", "21-22", "H7", "vert", "charge interne");
    // S14 : le filtre CEM du variateur relié à la terre (son voyant)
    voyant(222, "selecteur", "S14", "13-14", "HS14", "bleu", "filtre CEM", { nom: "filtre CEM" });   // bleu, comme les cinq autres commutateurs des filtres (notice, page 43)
    // --- la partie opérative : le banc (ses lampes, sa ventilation, sa porte) et l'afficheur du neutre ---
    b.p("harmotris", 100, 22, "PO1", Object.assign({ porte: "S12", ventilateurs: "M2,M3", halogenes: "HAL1,HAL2,HAL3", neutre: "I1", ambiante: 25 }, o.po || {}));
    return avecRefs(b.s, "harmotris");
  }

  /* ---------- départs des défis 16 à 20 ---------- */
  function departDeuxPostes() {
    const b = plan("Défi · Deux postes de commande"); MA(b); commandeMA(b);
    b.p("bp_nf", 36, 21, "S3", { num: "11-12" }); b.p("bp_no", 42, 28, "S4", { num: "13-14" });
    return b.s;
  }
  function departACoups() {
    const b = plan("Défi · Marche continue et marche par à-coups"); MA(b); commandeMA(b);
    b.p("bp_no", 36, 28, "S3", { num: "13-14" }); b.p("bp_nf", 42, 21, "S3", { num: "21-22" });
    return b.s;
  }
  function departEtoileTriangle() {
    const s = EXEMPLES.find((e) => e.id === "etoile-triangle").construire();
    s.titre = "Défi · Le passage en triangle";
    s.pieces = s.pieces.filter((pc) => !(pc.ref === "KA1" && /^contact_t/.test(pc.type)));
    return s;
  }
  // deux moteurs : M1 (KM1, F1) et M2 (KM2, F3) ; commande de M1 (S1, S2) et de M2 (S3, S4), indépendantes au départ
  function departCascade() {
    const b = plan("Défi · Deux tapis en cascade");
    puissanceMoteurs(b, [["KM1", "F1", "M1", 6], ["KM2", "F3", "M2", 6]]);
    b.p("alim", 40, 1, "", { pot: "L" }); b.p("fusible", 40, 7, "F2", { cal: 2 });
    b.p("contact_th_nf", 40, 14, "F1", { num: "95-96" }); b.p("bp_nf", 40, 21, "S1", { num: "11-12" }); b.p("bp_no", 40, 28, "S2", { num: "13-14" });
    b.p("contact_no", 46, 28, "KM1", { num: "13-14" }); b.p("bobine", 40, 42, "KM1", { tension: "230~" });
    b.p("contact_th_nf", 52, 14, "F3", { num: "95-96" }); b.p("bp_nf", 52, 21, "S3", { num: "11-12" }); b.p("bp_no", 52, 28, "S4", { num: "13-14" });
    b.p("contact_no", 58, 28, "KM2", { num: "13-14" }); b.p("bobine", 52, 42, "KM2", { tension: "230~" });
    b.p("alim", 46, 49, "", { pot: "N" });
    b.f([40, 3], [40, 4]).f([40, 10], [40, 11]).f([40, 17], [40, 18]).f([40, 24], [40, 25]).f([40, 25], [46, 25]).f([46, 31], [40, 31]).f([40, 31], [40, 39]);
    b.f([40, 10], [52, 10], [52, 11]).f([52, 17], [52, 18]).f([52, 24], [52, 25]).f([52, 25], [58, 25]).f([58, 31], [52, 31]).f([52, 31], [52, 39]);
    b.f([40, 45], [40, 47], [52, 47], [52, 45]);
    return b.s;
  }
  // feux de carrefour : API1, S1 (arrêt) et S2 (marche) ; voie 1 : H1 vert, H2 orange, H3 rouge ; voie 2 : H4 vert, H5 orange, H6 rouge
  const NOMS_FEUX = { "%I0.0": "S1", "%I0.1": "S2", "%Q0.0": "H1", "%Q0.1": "H2", "%Q0.2": "H3", "%Q0.3": "H4", "%Q0.4": "H5", "%Q0.5": "H6" };
  function progFeux() {
    const n = (v) => ({ t: "n", v });
    return { lang: "grafcet", noms: Object.assign({}, NOMS_FEUX), grafcet: {
      etapes: [{ n: 0, init: true, com: "feux éteints", actions: [] },
        { n: 1, com: "vert voie 1, rouge voie 2", actions: [n("%Q0.0"), n("%Q0.5")] }, { n: 2, com: "orange voie 1", actions: [n("%Q0.1"), n("%Q0.5")] },
        { n: 3, com: "rouge voie 1, vert voie 2", actions: [n("%Q0.2"), n("%Q0.3")] }, { n: 4, com: "orange voie 2", actions: [n("%Q0.2"), n("%Q0.4")] }],
      transitions: [{ de: [0], vers: [1], r: "S2 · S1" },
        { de: [1], vers: [2], r: "t/X1/5s · S1" }, { de: [2], vers: [3], r: "t/X2/2s · S1" }, { de: [3], vers: [4], r: "t/X3/5s · S1" }, { de: [4], vers: [1], r: "t/X4/2s · S1" },
        { de: [1], vers: [0], r: "/S1" }, { de: [2], vers: [0], r: "/S1" }, { de: [3], vers: [0], r: "/S1" }, { de: [4], vers: [0], r: "/S1" }] } };
  }
  function exempleFeux(sansProg) {
    const b = plan(sansProg ? "Défi · Les feux du carrefour" : "Feux de carrefour (GRAFCET)"), ax = 46;
    const ap = automate24(b, ax, progFeux());
    if (sansProg) ap.prog = SA.validerProg({ lang: "grafcet", noms: progFeux().noms });
    entrees(b, ax, [["bp_nf", "S1", { num: "11-12" }], ["bp_no", "S2", { num: "13-14" }]]);
    // C0 ← L par F2 ; %Q0.0 à %Q0.3 vers les feux de gauche (escalier sans croisement) ; C1 ← L par F3 ; %Q0.4 et %Q0.5 à droite
    b.p("alim", ax - 17, 13, "", { pot: "L" }, 0); b.p("fusible", ax - 17, 19, "F2", { cal: 2 });
    b.f([ax - 17, 15], [ax - 17, 16]).f([ax - 17, 22], [ax - 17, 30], [ax - 11, 30]);
    const feu = (x, ref, couleur) => { b.p("voyant", x, 45, ref, { couleur, tension: "230~" }); b.f([x, 48], [x, 50]); };
    [["H1", "vert"], ["H2", "orange"], ["H3", "rouge"], ["H4", "vert"]].forEach(([ref, c], k) => {
      const xq = ax - 9 + 2 * k, x = ax - 30 + 6 * k, r = 31 + k;
      b.f([xq, 30], [xq, r], [x, r], [x, 42]); feu(x, ref, c);
    });
    b.f([ax - 1, 30], [ax - 1, 32]); b.p("fusible", ax - 1, 35, "F3", { cal: 2 }); b.p("alim", ax - 1, 40, "", { pot: "L" }, 2);
    [["H5", "orange"], ["H6", "rouge"]].forEach(([ref, c], k) => {
      const xq = ax + 1 + 2 * k, x = ax + 6 + 6 * k, r = 32 - k;
      b.f([xq, 30], [xq, r], [x, r], [x, 42]); feu(x, ref, c);
    });
    b.f([ax - 30, 50], [ax + 12, 50]); b.p("alim", ax - 27, 52, "", { pot: "N" });
    return b.s;
  }

  const EXEMPLES = [
    { id: "lampe", titre: "Une lampe et un bouton poussoir", niveau: "Pour commencer",
      resume: "H1 s'allume tant qu'on appuie sur S1. H2 reste allumé : S2 est un interrupteur.",
      construire() {
        const b = plan("Lampe et bouton poussoir");
        b.p("alim", 4, 1, "", { pot: "L" });
        b.p("fusible", 4, 7, "F1", { cal: 2 });
        b.p("bp_no", 4, 15, "S1", { num: "13-14" });
        b.p("interrupteur", 14, 15, "S2", { num: "13-14" });
        b.p("voyant", 4, 22, "H1", { couleur: "vert", tension: "230~" });
        b.p("voyant", 14, 22, "H2", { couleur: "orange", tension: "230~" });
        b.p("alim", 4, 29, "", { pot: "N" });
        b.f([4, 3], [4, 4]).f([4, 10], [4, 12]).f([4, 11], [14, 11], [14, 12]).f([4, 18], [4, 19]).f([14, 18], [14, 19]).f([4, 25], [4, 27]).f([14, 25], [14, 26], [4, 26]);
        return b.s;
      } },
    { id: "marche-arret", titre: "Marche-arrêt avec auto-maintien", niveau: "Démarrage direct",
      resume: "Puissance : Q1, KM1, F1, M1. Commande : S1 arrête, S2 met en marche, KM1 13-14 garde le contacteur collé.",
      construire() { const b = plan("Marche-arrêt, démarrage direct"); puissanceDirecte(b); commandeMA(b); return b.s; } },
    { id: "signalisation", titre: "Signalisation : marche et défaut thermique", niveau: "Démarrage direct",
      resume: "H1 (vert) s'allume quand le moteur tourne, H2 (orange) quand le relais thermique F1 a déclenché.",
      construire() {
        const b = plan("Signalisation marche et défaut");
        puissanceDirecte(b); commandeMA(b);
        b.p("contact_th_no", 34, 14, "F1", { num: "97-98" });
        b.p("contact_no", 40, 14, "KM1", { num: "43-44" });
        b.p("voyant", 34, 35, "H2", { couleur: "orange", tension: "230~" });
        b.p("voyant", 40, 35, "H1", { couleur: "vert", tension: "230~" });
        b.f([22, 10], [40, 10], [40, 11]).f([34, 10], [34, 11]).f([34, 17], [34, 32]).f([40, 17], [40, 32])
          .f([22, 39], [40, 39], [40, 38]).f([34, 38], [34, 39]);
        return b.s;
      } },
    { id: "inversion", titre: "Inversion du sens de marche", niveau: "Deux sens de rotation",
      resume: "KM1 : sens 1, KM2 : sens 2 (deux phases croisées). Le verrouillage électrique empêche KM1 et KM2 d'être fermés ensemble.",
      construire() { return inversion(true); } },
    { id: "frein", titre: "Treuil de levage : le frein à manque de courant", niveau: "Deux sens de rotation",
      resume: "Un monte-charge : S2 fait monter (KM1), S3 descendre (KM2), S1 arrête ; B2 et B1 arrêtent la cabine en haut et en bas, S4 (la porte) empêche de partir porte ouverte. Le frein YB1 est serré par un ressort : il ne se desserre que quand sa bobine est alimentée, par KM1 43-44 ou KM2 43-44, donc seulement quand le moteur tourne. S'il manque le courant, il serre tout seul : la cabine ne tombe pas. Essaie de l'alimenter tout le temps (la cabine glisse à l'arrêt), ou de ne pas l'alimenter (le moteur force contre le frein).",
      construire() { return exempleFrein(); } },
    { id: "dahlander", titre: "Moteur deux vitesses (Dahlander)", niveau: "Deux vitesses",
      resume: "S2 : petite vitesse, KM1 met le réseau sur 1U, 1V, 1W (triangle). S3 : grande vitesse, KM2 met le réseau sur 2U, 2V, 2W, et KM3 relie 1U, 1V, 1W (double étoile) : le moteur tourne deux fois plus vite, dans le même sens. S1 arrête : on passe d'une vitesse à l'autre par l'arrêt, le verrouillage (KM1 21-22, KM2 21-22) empêche les deux à la fois. Un relais thermique par vitesse (F1 : 3,5 A, F2 : 5 A).",
      construire() { return exempleDahlander(); } },
    { id: "etoile-triangle", titre: "Démarrage étoile-triangle", niveau: "Démarrage à courant réduit",
      resume: "S2 : KM1 et KM2 (étoile). Après 3 s, KA1 fait passer en triangle (KM3). Commande en 24 V par le transformateur T1.",
      construire() {
        const b = plan("Démarrage étoile-triangle");
        b.p("reseau", 2, 0);
        b.p("sectionneur", 4, 6, "Q1", { cal: 16 });
        b.p("poles", 4, 14, "KM1");
        b.p("thermique", 4, 25, "F1", { cal: 6 });
        b.p("moteur6", 4, 35, "M1", { plaque: "400/690" });
        b.p("poles", 22, 25, "KM3");
        b.p("poles", 32, 35, "KM2");
        for (const x of [2, 4, 6]) b.f([x, 2], [x, 3]).f([x, 9], [x, 11]).f([x, 17], [x, 22]).f([x, 28], [x, 31]);
        b.f([2, 18], [20, 18], [20, 22]).f([4, 19], [22, 19], [22, 22]).f([6, 20], [24, 20], [24, 22]);
        b.f([20, 28], [20, 42], [6, 42], [6, 40]).f([22, 28], [22, 43], [2, 43], [2, 40]).f([24, 28], [24, 44], [4, 44], [4, 40]);
        b.f([20, 29], [30, 29], [30, 32]).f([22, 30], [32, 30], [32, 32]).f([24, 31], [34, 31], [34, 32]);
        b.f([30, 38], [30, 39], [34, 39], [34, 38]).f([32, 38], [32, 39]);
        b.f([10, 2], [10, 30], [8, 30], [8, 31]);
        // commande en 24 V
        b.p("alim", 44, 0, "", { pot: "L1" }, 0);
        b.p("alim", 52, 0, "", { pot: "L2" }, 0);
        b.p("transfo", 48, 8, "T1", { prim: 400, sec: 24 });
        b.p("fusible", 49, 16, "F2", { cal: 2 });
        b.p("contact_th_nf", 49, 23, "F1", { num: "95-96" });
        b.p("bp_nf", 49, 30, "S1", { num: "11-12" });
        b.p("bp_no", 49, 37, "S2", { num: "13-14" });
        b.p("contact_no", 55, 37, "KM1", { num: "13-14" });
        b.p("bobine", 49, 59, "KM1", { tension: "24~" });
        b.p("tempo_travail", 57, 59, "KA1", { tension: "24~", delai: 3 });
        b.p("contact_tnf", 65, 45, "KA1", { num: "55-56" });
        b.p("contact_nf", 65, 52, "KM3", { num: "21-22" });
        b.p("bobine", 65, 59, "KM2", { tension: "24~" });
        b.p("contact_tno", 73, 45, "KA1", { num: "67-68" });
        b.p("contact_nf", 73, 52, "KM2", { num: "21-22" });
        b.p("bobine", 73, 59, "KM3", { tension: "24~" });
        b.f([44, 2], [44, 3], [47, 3], [47, 4]).f([52, 2], [52, 3], [49, 3], [49, 4]);
        b.f([49, 12], [49, 13]).f([49, 19], [49, 20]).f([49, 26], [49, 27]).f([49, 33], [49, 34]);
        b.f([49, 34], [55, 34]).f([55, 40], [49, 40]);
        b.f([49, 40], [49, 56]).f([49, 41], [73, 41], [73, 42]).f([57, 41], [57, 56]).f([65, 41], [65, 42]);
        b.f([65, 48], [65, 49]).f([65, 55], [65, 56]).f([73, 48], [73, 49]).f([73, 55], [73, 56]);
        b.f([47, 12], [47, 13], [41, 13], [41, 63], [73, 63], [73, 62]).f([49, 62], [49, 63]).f([57, 62], [57, 63]).f([65, 62], [65, 63]);
        return b.s;
      } },
    { id: "api-ladder", titre: "Marche-arrêt par automate (Ladder)", niveau: "Automate",
      resume: "S1, S2 et F1 sur les entrées de API1, KM1 et H1 sur ses sorties. Le programme en Ladder fait l'auto-maintien.",
      construire() { return exempleApiLadder(); } },
    { id: "api-fbd", titre: "Marche-arrêt par automate (logigramme)", niveau: "Automate",
      resume: "Le même marche-arrêt, programmé avec des blocs : KM1 = (S2 OU KM1) ET S1 ET F1, comme sur un Zelio ou un M221 en FBD.",
      construire() { return exempleApiLangage("fbd"); } },
    { id: "api-st", titre: "Marche-arrêt par automate (texte structuré)", niveau: "Automate",
      resume: "Le même marche-arrêt, écrit en texte structuré (ST) : KM1 := (S2 OR KM1) AND S1 AND F1;",
      construire() { return exempleApiLangage("st"); } },
    { id: "api-230", titre: "Marche-arrêt par automate 230 V (type Zelio, LOGO!)", niveau: "Automate",
      resume: "Le même marche-arrêt, avec un automate alimenté en 230 V : ses bornes L et N, ses entrées câblées depuis la phase (pas de COM). Ses sorties à relais ne changent pas.",
      construire() { return exempleApi230(); } },
    { id: "api-grafcet", titre: "Aller-retour d'un chariot (GRAFCET)", niveau: "Automate",
      resume: "dcy (S2) : le chariot va à droite (KM1) jusqu'à b (S4), attend 3 s, revient (KM2) jusqu'à a (S3). Il actionne lui-même ses fins de course.",
      construire() { return exempleApiGrafcet(null, null, true); } },
    { id: "va-et-vient", titre: "Va-et-vient d'un chariot (logique câblée)", niveau: "Partie opérative",
      resume: "S2 : le chariot part à droite (KM1). Arrivé sur S4, KM1 retombe et KM2 le ramène ; il s'arrête sur S3. Les fins de course sont actionnés par le chariot.",
      construire() { return exempleVaEtVient(); } },
    { id: "cuve", titre: "Remplissage d'une cuve (automate, capteurs PNP)", niveau: "Partie opérative",
      resume: "S2 met en service : la pompe M1 démarre sous le niveau bas (B1) et s'arrête au niveau haut (B2). Programme en Ladder avec S et R ; niveaux détectés par des capteurs capacitifs 3 fils PNP.",
      construire() { return exempleCuve(); } },
    { id: "tapis", titre: "Tapis : un lot de 5 caisses (GRAFCET)", niveau: "Partie opérative",
      resume: "S2 lance le tapis ; à chaque caisse vue par la cellule B1, l'étape 2 ajoute 1 au compteur %C0. À 5 caisses, le tapis s'arrête et H1 s'allume ; S3 acquitte, S1 arrête. Un GRAFCET avec un compteur et un choix (divergence en OU).",
      construire() { return exempleTapis(); } },
    { id: "tri", titre: "Tapis de tri : un bac sur deux (GRAFCET en ET)", niveau: "Partie opérative",
      resume: "S2 (vérin rentré) : deux branches en même temps. Le tapis avance (étape 10) pendant que l'aiguillage envoie une caisse sur deux dans le bac 2 (étapes 20 à 22 : YV1 sort le vérin, qui bascule le volet). Après 6 caisses, les deux branches se rejoignent : H1, lot complet ; S3 acquitte.",
      construire() { return exempleTri(); } },
    { id: "tri-surveille", titre: "Tapis de tri surveillé : défaut du vérin", niveau: "Partie opérative",
      resume: "Le même tri, avec un deuxième GRAFCET qui surveille le vérin (étapes 50 et 51) : s'il n'est pas sorti 1 s après l'ordre, le tapis s'arrête et H2 clignote (horloge %S6). Pour l'essayer : « Bloquer la tige » dans le panneau de simulation, puis « Débloquer » et S3 pour acquitter.",
      construire() { return exempleTriSurveille(); } },
    { id: "barriere", titre: "Barrière levante de parking (GRAFCET)", niveau: "Systèmes du labo",
      resume: "Une voiture arrive sur la boucle B1 ; S2 (le badge) lève la lisse (KM1) jusqu'à S3, H1 vert : passez. Quand la voiture a quitté la boucle aval B2, la lisse se baisse (KM2) jusqu'à S4. Une voiture sur B2 pendant la descente : la lisse remonte. Bouton « Une voiture arrive » dans le panneau de simulation.",
      construire() { return exempleBarriere(); } },
    { id: "monte-charge", titre: "Monte-charge à deux vitesses : automate et variateur (GRAFCET)", niveau: "Variateur",
      resume: "Un exercice (le vrai monte-charge du labo n'a qu'une vitesse : voir « Monte-charge du labo »). S2 monte, S3 descend, seulement porte fermée (S4). Grande vitesse (LI4 : 40 Hz) jusqu'au capteur de ralentissement B4 (ou B3), puis petite vitesse (LI3 : 10 Hz) jusqu'à l'étage B2 (ou B1). Porte ouverte ou S1 : la cabine s'arrête. Porte : bouton dans le panneau de simulation.",
      construire() { return exempleMonteCharge(); } },
    { id: "mc-labo", titre: "Monte-charge du labo (DEC Industrie, automate Twido)", niveau: "Systèmes du labo",
      resume: "Le vrai monte-charge du labo, sur un folio : Q1, F1, KA1 (le contacteur de ligne) et sa ligne de sécurité (arrêts d'urgence, surcourses, porte de la machinerie), l'ATV31 (une vitesse, réglée par P1) et le frein (R2 → KA2 → FR1), l'automate Twido et son programme (2009). S7 met en service ; aux paliers, S8 ou S9 envoient la cabine à l'étage 1, S11 ou S10 à l'étage 2, portes fermées. Les voyants vert et blanc clignotent pendant le trajet, le buzzer sonne à l'arrivée ; une porte ouverte : voyants rouges. Change la vitesse (P1) ou la rampe DEC : la cabine ne s'arrête plus en face de la porte.",
      construire() { return exempleMonteChargeLabo(); } },
    { id: "station", titre: "Station de pompage : trois pompes, quatre électrodes (Ladder)", niveau: "Systèmes du labo",
      resume: "S2 met en service. Sous l'électrode bas B2, la pompe principale démarre (P1, ou P3 si S3 est tourné) ; sous l'électrode très bas B1, P2 vient en renfort ; à l'électrode haut B3, elles s'arrêtent. H1 : alarme. Règle l'eau consommée dans le panneau de simulation.",
      construire() { return exempleStation(); } },
    { id: "spbe", titre: "Station de pompage du labo (SPBE-C, platine Zelio)", niveau: "Systèmes du labo",
      resume: "La vraie station du labo, sur un folio : puits, bassin de reprise, château d'eau ; P1, P2, P3 ; les relais de niveau U2 à U6 ; le module logique U7 et le programme de la platine (version 2.1, un GRAFCET, avec la marche manuelle de 2013). S1 met en énergie, S4 sur AUTO, S11 (DCY) lance le cycle : P1 remplit le bassin, puis P2 le réservoir (P3 l'aide après 15 s). Ouvre V1 et V2 (la consommation) dans le panneau de simulation, et regarde P2 repartir quand l'eau quitte NRI.",
      construire() { return exempleSpbe(); } },
    { id: "3sa", titre: "Ciné 3S du labo (salle de spectacle, automate TSX 37)", niveau: "Systèmes du labo",
      resume: "La vraie salle du labo, sur un folio : l'extraction deux vitesses derrière le transformateur de séparation TR2 (un îlot IT, surveillé par le CPI), le soufflage et ses trois résistances, l'éclairage par gradateur 0-10 V, le désenfumage, le BAES et sa télécommande, l'automate TSX 37 et son pupitre opérateur. S4 met en service, S5 allume la salle peu à peu ; S7 et S10 sur AUTO : l'automate tient la température. Remplis la salle (carte PO1), déclenche le désenfumage (DM) ou lance la simulation du spectacle (touche Spectacle du pupitre).",
      construire() { return exemple3sa(); } },
    { id: "harmotris", titre: "Banc Harmotris du labo (harmoniques, filtres)", niveau: "Systèmes du labo",
      resume: "Le vrai banc du labo, sur un folio : la source séparée (T1, Dyn11) ou le réseau direct, la self anti-harmonique, les filtres de rang 3 et de rang 5, la compensation, le variateur ATV31, les trois circuits d'éclairage (halogènes à gradateur, lampes à ballast). Allume les halogènes à 50 % et mesure à U1/I1 avec l'analyseur (carte PO1, ou clic sur un point de mesure) : le rang 3 dans le neutre, puis S9.",
      construire() { return exempleHarmotris(); } },
    { id: "feux", titre: "Feux de carrefour (GRAFCET)", niveau: "Automate",
      resume: "S2 lance le cycle : voie 1 au vert 5 s, à l'orange 2 s, puis voie 2 au vert 5 s, à l'orange 2 s ; le rouge de l'une pendant que l'autre roule. S1 éteint tout. Un GRAFCET avec des temporisations.",
      construire() { return exempleFeux(); } },
    { id: "api-variateur", titre: "Automate et variateur : deux sens, deux vitesses", niveau: "Variateur",
      resume: "API1 commande U1 : %Q0.0 → LI1 (avant), %Q0.1 → LI2 (arrière), AQ0 → AI1 (5 V : 25 Hz, 10 V : 50 Hz avec S4). Rampes de 2 s.",
      construire() { return exempleVariateurApi(); } },
    { id: "variateur-pot", titre: "Variateur, inverseur et potentiomètre", niveau: "Variateur",
      resume: "S2 : marche avant (LI1), S3 : marche arrière (LI2), alimentés par le +24V du variateur. Le potentiomètre R1 règle la vitesse sur AI1.",
      construire() { return exempleVariateurPot(); } },
    { id: "surpresseur", titre: "Surpresseur : régulation PID de la pression", niveau: "Régulation PID",
      resume: "S1 sur marche : le variateur U1 règle la vitesse de la pompe pour tenir 3 bar (consigne 30 % du transmetteur B1, 0-10 bar, 4-20 mA sur AI3). Ouvre plus ou moins les robinets (carte du surpresseur) : la pompe accélère ou ralentit. Change les gains P, I, D pendant la simulation (carte de U1) et regarde la pression dans le chronogramme : sans I, elle reste loin de 3 bar ; trop de I, elle dépasse ; trop de P, elle oscille.",
      construire() { return exempleSurpresseur(); } },
    { id: "niveau", titre: "Cuve : régulation PID du niveau", niveau: "Régulation PID",
      resume: "S1 sur marche : le variateur U1 règle la vitesse de la pompe pour tenir le niveau de la cuve à 50 % (transmetteur de niveau B1, 4-20 mA sur AI3), pendant que la sortie consomme. Change la consommation (carte de la cuve) : la pompe suit. Sans I, le niveau reste sous la consigne (d'autant plus que la sortie consomme) ; avec trop de I, il dépasse et oscille.",
      construire() { return exempleNiveau(); } },
    { id: "four", titre: "Four : régulation PID de la température", niveau: "Régulation PID",
      resume: "Le régulateur REG1 lit la température du four par sa sonde PT100 B1 et commande la résistance E1 par le relais statique KS1 : sa sortie s'allume par impulsions, plus ou moins longues (période de 2 s). Consigne 150 °C, bande proportionnelle Xp 10 °C, Ti 40 s, Td 5 s. Ouvre la porte du four (carte du four) : il perd sa chaleur, le régulateur chauffe plus. Change les réglages en marche (carte de REG1) et regarde la température dans le chronogramme : sans Ti, elle reste sous la consigne ; une bande trop étroite la fait osciller.",
      construire() { return exempleFour(); } },
    { id: "telegestion", titre: "Coffret de télégestion : télétransmetteur d'alarmes", niveau: "Projet barrière (lot 2)",
      resume: "Trois contacts secs sur les entrées du télétransmetteur : chacun qui se ferme part en SMS d'astreinte (et sa fin). Q1 ouvert : il signale la coupure secteur.",
      construire() { return exempleTeletrans(); } },
    { id: "arrosage", titre: "Arrosage autonome : automate 230 V (type Zelio), pompe et trois secteurs (GRAFCET)", niveau: "Projet arrosage",
      resume: "S1 : la pompe et le secteur 1, puis 2, puis 3, 20 s chacun. Manque d'eau (B1), pluie (B2), S2 ou F1 : tout s'arrête ; H1 signale le manque d'eau.",
      construire() { return exempleArrosage(); } },
    { id: "silo", titre: "Silo à drêche : automate 230 V (type LOGO!), vis et vanne (GRAFCET)", niveau: "Projet silo",
      resume: "S1 : la vanne s'ouvre, puis la vis tourne ; l'automate compte ses tours (B3) et arrête à 50 tours (1 000 kg dans la remorque). Sans remorque, vanne fermée ou silo vide, rien ne part ; S2 arrête tout.",
      construire() { return exempleSilo(); } },
    { id: "injection", titre: "Injection automatique du produit de traitement (tour de ruissellement)", niveau: "Projet injection",
      resume: "Le compteur d'eau B1 (10 L par impulsion) commande la pompe doseuse M1 (0,2 mL par coup) : 20 mL de produit par m³ d'eau. L'interrupteur de niveau B2 du bidon arrête la pompe et allume H2 quand il est presque vide.",
      construire() { return exempleInjection(); } },
    { id: "eclairage", titre: "Éclairage d'un magasin : télérupteur, BAES et prises", niveau: "Bâtiment",
      resume: "Un différentiel 30 mA en tête. Éclairage : S1 et S2 (en parallèle) font basculer le télérupteur TL1, qui allume les luminaires E1 et E2 ; le BAES E3, sur le même départ, s'allume quand Q2 s'ouvre. Prises : XD1 et XD2 2P+T, avec la terre.",
      construire() { return exempleEclairage(); } },
    { id: "chaudiere", titre: "Chaudière vapeur : commande, sécurités et coffret de surveillance", niveau: "Projet chaudière",
      resume: "S1 : le brûleur E1 prébalaye puis s'allume ; le pressostat B1 le coupe à 8 bar et le rallume à 7 bar. La pompe M1 tient le niveau entre 55 et 70 % (B5). Sécurités en série : B2 (9 bar), B3 et B4 (niveau très bas, 25 et 18 %), à réarmer à la main. Le coffret : voyants (sous tension, brûleur en service, très bas n° 1 et n° 2, préalarme, alarme générale), afficheurs de pression P1, de niveau P2 et de température P3, klaxon HA1 que S2 fait taire. Essaie : ouvre la purge (carte de la chaudière), bloque B1 (panne), coupe la flamme du brûleur.",
      construire() { return exempleChaudiere(); } },
    { id: "demarreur", titre: "Démarreur progressif : la pointe de courant limitée", niveau: "Démarrage des moteurs",
      resume: "S1 sur marche : le démarreur U1 démarre M1 (11 kW) en 5 s, le courant limité à 3,5 fois le courant nominal. H1 s'allume quand le démarrage est fini (R2A-R2C). Compare la pointe de courant (journal, chronogramme avec la pince) avec un démarrage direct (environ 6 In), étoile-triangle (2 In) ou par variateur (pas de pointe).",
      construire() { return exempleDemarreur(); } },
    { id: "securite", titre: "Arrêt d'urgence sur module de sécurité", niveau: "Sécurité des machines",
      resume: "S3 (réarmement) : le module KA1 ferme ses sorties 13-14 et 23-24, KM1 et KM2 collent, M1 tourne. S0, l'arrêt d'urgence, ouvre ses deux canaux : les sorties s'ouvrent, KM1 et KM2 retombent. Pour repartir : déverrouiller S0, puis S3. La boucle de retour (les contacts NF de KM1 et KM2, avec S3) vérifie que les deux contacteurs sont bien retombés. En simulation, « Souder » KM1 (une panne : ses pôles restent fermés) : à l'arrêt d'urgence, KM2 coupe quand même le moteur, et KA1 refuse de se réarmer.",
      construire() { return exempleSecurite(); } },
    { id: "defaut-tt", titre: "Défaut d'isolement en TT : le différentiel", niveau: "Sécurité électrique",
      resume: "Schéma TT. Un défaut d'isolement sur M1 (carte « Défaut d'isolement », en simulation) fait passer environ 8 A par la terre : trop peu pour les fusibles de Q1, mais le différentiel Q2 (300 mA) coupe. Essaie sans Q2, ou en TN-S (réglage du réseau).",
      construire() { const b = plan("Défaut d'isolement en TT"); puissanceDifferentiel(b); commandeMA(b); return b.s; } },
    { id: "regime-it", titre: "Schéma IT : le contrôleur d'isolement", niveau: "Sécurité électrique",
      resume: "Neutre isolé. Au premier défaut d'isolement, rien ne coupe et pas de danger : le contrôleur CPI1 allume H1. Un deuxième défaut, sur une autre phase : court-circuit par la terre, Q1 coupe.",
      construire() { return exempleIT(); } },
    { id: "compensation", titre: "Relever le cos φ : la batterie de condensateurs", niveau: "Diagnostic énergétique",
      resume: "Un atelier : deux moteurs (S1, S2) et une batterie de condensateurs (S3). En simulation, pose l'« Analyseur » sur Q1 : P, Q, S, le cos φ et le courant de ligne, avec le triangle des puissances. Mets la batterie en service et regarde Q et le courant baisser. Essaie une batterie trop grosse (réglage de C1).",
      construire() { return atelierCompensation("Relever le cos φ", 5); } },
    { id: "solaire", titre: "Solaire, batterie et borne de recharge", niveau: "Projet solaire",
      resume: "Une installation en autoconsommation, fil par fil : la chaîne de panneaux PV1, son interrupteur-sectionneur Q1 et son parafoudre PF1, l'onduleur hybride OND1 et sa batterie BAT1, le disjoncteur Q2, puis la borne IRVE1 derrière son différentiel 30 mA (Q3) et son disjoncteur (Q4). Une base à adapter pour ton dossier de projet : les symboles sont dans la palette, « Solaire et recharge ». Ils se dessinent et se câblent ; le côté continu n'est pas simulé. La borne, elle, charge en simulation : 32 A à la pince.",
      ouvert: "Exemple ouvert : une base pour ton dossier. Ces symboles se dessinent et se câblent ; seule la borne est simulée (elle charge). Ils sont dans la liste des symboles, tout en bas : « Solaire et recharge ».",
      construire() { return installationSolaire(); } }
  ];
  function inversion(verrou) {
    const b = plan(verrou ? "Inversion du sens de marche" : "Inversion du sens de marche (sans verrouillage)");
    b.p("reseau", 2, 0);
    b.p("sectionneur", 4, 6, "Q1", { cal: 10 });
    b.p("poles", 4, 16, "KM1");
    b.p("poles", 14, 16, "KM2");
    b.p("thermique", 4, 26, "F1", { cal: 6 });
    b.p("moteur", 4, 36, "M1");
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 3]).f([x, 9], [x, 13]).f([x, 19], [x, 23]).f([x, 29], [x, 32]);
    b.f([2, 10], [12, 10], [12, 13]).f([4, 11], [14, 11], [14, 13]).f([6, 12], [16, 12], [16, 13]);
    b.f([12, 19], [12, 20], [6, 20]).f([14, 19], [14, 21], [4, 21]).f([16, 19], [16, 22], [2, 22]);
    b.f([10, 2], [10, 8], [19, 8], [19, 31], [8, 31], [8, 32]);
    // commande
    b.p("alim", 28, 1, "", { pot: "L" });
    b.p("fusible", 28, 7, "F2", { cal: 2 });
    b.p("contact_th_nf", 28, 14, "F1", { num: "95-96" });
    b.p("bp_nf", 28, 21, "S1", { num: "11-12" });
    b.p("bp_no", 28, 28, "S2", { num: "13-14" });
    b.p("contact_no", 34, 28, "KM1", { num: "13-14" });
    b.p("bp_no", 42, 28, "S3", { num: "13-14" });
    b.p("contact_no", 48, 28, "KM2", { num: "13-14" });
    if (verrou) { b.p("contact_nf", 28, 35, "KM2", { num: "21-22" }); b.p("contact_nf", 42, 35, "KM1", { num: "21-22" }); }
    b.p("bobine", 28, 42, "KM1", { tension: "230~" });
    b.p("bobine", 42, 42, "KM2", { tension: "230~" });
    b.p("alim", 28, 48, "", { pot: "N" });
    b.f([28, 3], [28, 4]).f([28, 10], [28, 11]).f([28, 17], [28, 18]).f([28, 24], [28, 25]);
    b.f([28, 25], [34, 25]).f([34, 31], [28, 31]).f([28, 24], [42, 24], [42, 25]).f([42, 25], [48, 25]).f([48, 31], [42, 31]);
    if (verrou) b.f([28, 31], [28, 32]).f([28, 38], [28, 39]).f([42, 31], [42, 32]).f([42, 38], [42, 39]);
    else b.f([28, 31], [28, 39]).f([42, 31], [42, 39]);
    b.f([28, 45], [28, 46]).f([42, 45], [42, 46], [28, 46]);
    return b.s;
  }

  // treuil de levage (monte-charge) : inversion KM1 (monter) / KM2 (descendre), fins de course B2 (en haut) et B1 (en bas),
  // contact de porte S4 ; le frein à manque de courant YB1, alimenté par KM1 43-44 ou KM2 43-44 : desserré seulement quand le moteur tourne
  function exempleFrein(o) {
    o = o || {};
    const b = plan(o.titre || "Treuil de levage : le frein à manque de courant");
    puissanceInversion(b);
    b.p("alim", 28, 1, "", { pot: "L" });
    b.p("fusible", 28, 7, "F2", { cal: 2 });
    b.p("contact_th_nf", 28, 14, "F1", { num: "95-96" });
    b.p("bp_nf", 28, 21, "S1", { num: "11-12" });
    b.p("fdc_no", 28, 28, "S4", { num: "13-14" });
    b.p("bp_no", 28, 35, "S2", { num: "13-14" }); b.p("contact_no", 34, 35, "KM1", { num: "13-14" });
    b.p("bp_no", 42, 35, "S3", { num: "13-14" }); b.p("contact_no", 48, 35, "KM2", { num: "13-14" });
    b.p("fdc_nf", 28, 42, "B2", { num: "11-12" }); b.p("fdc_nf", 42, 42, "B1", { num: "11-12" });
    b.p("contact_nf", 28, 49, "KM2", { num: "21-22" }); b.p("contact_nf", 42, 49, "KM1", { num: "21-22" });
    b.p("bobine", 28, 56, "KM1", { tension: "230~" }); b.p("bobine", 42, 56, "KM2", { tension: "230~" });
    b.p("alim", 28, 62, "", { pot: "N" });
    b.f([28, 3], [28, 4]).f([28, 10], [28, 11]).f([28, 17], [28, 18]).f([28, 24], [28, 25]).f([28, 31], [28, 32]);
    b.f([28, 32], [34, 32]).f([34, 38], [28, 38]).f([34, 32], [42, 32]).f([42, 32], [48, 32]).f([48, 38], [42, 38]);
    for (const x of [28, 42]) b.f([x, 38], [x, 39]).f([x, 45], [x, 46]).f([x, 52], [x, 53]);
    b.f([28, 59], [28, 60]).f([42, 59], [42, 60], [28, 60]);
    // le frein : KM1 43-44 // KM2 43-44, puis YB1
    b.p("contact_no", 56, 35, "KM1", { num: "43-44" }); b.p("contact_no", 62, 35, "KM2", { num: "43-44" });
    b.p("frein", 56, 49, "YB1", { tension: "230~" });
    if (!o.sansFrein) b.f([28, 17], [56, 17], [56, 32]).f([56, 32], [62, 32]).f([62, 38], [56, 38]).f([56, 38], [56, 46]).f([56, 52], [56, 60], [42, 60]);
    b.p("montecharge", 84, 44, "PO1", { moteur: "M1", sens: "1", bas: "B1", haut: "B2", ralbas: "", ralhaut: "", porte: "S4", duree: 8, depart: "bas", frein: "YB1" });
    return b.s;
  }

  // moteur deux vitesses (Dahlander) : KM1 petite vitesse (réseau sur 1U 1V 1W), KM2 grande vitesse (réseau sur 2U 2V 2W, même
  // ordre des phases) et KM3 qui relie 1U 1V 1W ; un relais thermique par vitesse (F1, F2) ; commande « passage par l'arrêt » :
  // S2 petite vitesse, S3 grande vitesse (KM2 et KM3 ensemble), S1 arrêt ; verrouillage KM2 21-22 / KM1 21-22
  function exempleDahlander(o) {
    o = o || {};
    const b = plan(o.titre || "Moteur deux vitesses (Dahlander)");
    b.p("reseau", 2, 0);
    b.p("sectionneur", 4, 6, "Q1", { cal: 10 });
    b.p("poles", 4, 16, "KM1");
    b.p("thermique", 4, 26, "F1", { cal: 3.5 });
    b.p("moteur2v", 4, 40, "M1", { puissance: 2.2, pv: 1.5 });
    b.p("poles", 17, 36, "KM3");
    b.p("poles", 28, 18, "KM2");
    b.p("thermique", 28, 26, "F2", { cal: 5 });
    for (const x of [2, 4, 6]) b.f([x, 2], [x, 3]).f([x, 9], [x, 13]).f([x, 19], [x, 23]).f([x, 29], [x, 36]);
    b.f([2, 10], [26, 10], [26, 15]).f([4, 11], [28, 11], [28, 15]).f([6, 12], [30, 12], [30, 15]);   // grande vitesse : entre Q1 et KM1
    for (const x of [26, 28, 30]) b.f([x, 21], [x, 23]);
    b.f([26, 29], [26, 47], [2, 47], [2, 45]).f([28, 29], [28, 48], [4, 48], [4, 45]).f([30, 29], [30, 49], [6, 49], [6, 45]);   // vers 2U 2V 2W
    if (!o.sansPont) b.f([2, 30], [15, 30], [15, 33]).f([4, 31], [17, 31], [17, 33]).f([6, 32], [19, 32], [19, 33]).f([15, 39], [15, 40], [19, 40], [19, 39]).f([17, 39], [17, 40]);   // KM3 relie 1U 1V 1W
    b.f([10, 2], [10, 34], [8, 34], [8, 36]);
    // commande en 230 V
    b.p("alim", 40, 1, "", { pot: "L" });
    b.p("fusible", 40, 7, "F3", { cal: 2 });
    b.p("contact_th_nf", 40, 14, "F1", { num: "95-96" });
    b.p("contact_th_nf", 40, 21, "F2", { num: "95-96" });
    b.p("bp_nf", 40, 28, "S1", { num: "11-12" });
    b.p("bp_no", 40, 35, "S2", { nom: "Petite vitesse", num: "13-14" }); b.p("contact_no", 46, 35, "KM1", { num: "13-14" });
    b.p("bp_no", 54, 35, "S3", { nom: "Grande vitesse", num: "13-14" }); b.p("contact_no", 60, 35, "KM2", { num: "13-14" });
    b.p("contact_nf", 40, 42, "KM2", { num: "21-22" }); b.p("contact_nf", 54, 42, "KM1", { num: "21-22" });
    b.p("bobine", 40, 49, "KM1", { tension: "230~" }); b.p("bobine", 54, 49, "KM2", { tension: "230~" }); b.p("bobine", 60, 49, "KM3", { tension: "230~" });
    b.p("alim", 40, 56, "", { pot: "N" });
    b.f([40, 3], [40, 4]).f([40, 10], [40, 11]).f([40, 17], [40, 18]).f([40, 24], [40, 25]).f([40, 31], [40, 32]);
    b.f([40, 32], [46, 32]).f([46, 32], [54, 32]).f([54, 32], [60, 32]).f([46, 38], [40, 38]).f([60, 38], [54, 38]);
    b.f([40, 38], [40, 39]).f([54, 38], [54, 39]).f([40, 45], [40, 46]).f([54, 45], [54, 46]).f([54, 46], [60, 46]);
    b.f([40, 52], [40, 54]).f([54, 52], [54, 54], [40, 54]).f([60, 52], [60, 54], [54, 54]);
    return b.s;
  }

  // surpresseur : la pompe M1 sur le variateur U1, en régulation PID (retour : le transmetteur de pression B1, 4-20 mA, 0-10 bar, sur
  // AI3, alimenté par le +24V du variateur ; consigne 30 % = 3 bar) ; S1 (interrupteur, +24V → LI1) : marche
  function exempleSurpresseur(o) {
    o = o || {};
    const b = plan(o.titre || "Surpresseur : régulation PID de la pression");
    puissanceVariateur(b, Object.assign({ ref: "pid", rpi: 30, rpg: 1, rig: 0.7, rdg: 0 }, o.reglages || {}));
    b.p("interrupteur", 20, 30, "S1", { nom: "Marche", num: "13-14" });
    b.f([12, 32], [16, 32], [16, 25], [20, 25], [20, 27]).f([20, 33], [20, 34], [12, 34]);
    b.p("transmetteur", 26, 41, "B1", { mesure: "pression", etendue: 10 });
    if (!o.sansTransmetteur) b.f([20, 25], [26, 25], [26, 38]).f([26, 44], [26, 48], [12, 48]);
    b.p("surpresseur", 44, 36, "PO1", { moteur: "M1", transmetteur: "B1", pmax: 6, duree: 2, conso: 30 });
    return b.s;
  }

  // régulation de niveau : la pompe M1 sur le variateur U1 en PID (retour : le transmetteur de niveau B1, 4-20 mA, sur AI3 ;
  // consigne 50 %) remplit la cuve ; la sortie consomme (40 %) ; S1 : marche
  function exempleNiveau(o) {
    o = o || {};
    const b = plan(o.titre || "Cuve : régulation PID du niveau");
    puissanceVariateur(b, Object.assign({ ref: "pid", rpi: 50, rpg: 4, rig: 0.5, rdg: 0 }, o.reglages || {}));
    b.p("interrupteur", 20, 30, "S1", { nom: "Marche", num: "13-14" });
    b.f([12, 32], [16, 32], [16, 25], [20, 25], [20, 27]).f([20, 33], [20, 34], [12, 34]);
    b.p("transmetteur", 26, 41, "B1", { mesure: "niveau" });
    b.f([20, 25], [26, 25], [26, 38]).f([26, 44], [26, 48], [12, 48]);
    b.p("cuve", 44, 36, "PO1", { moteur: "M1", bas: "", haut: "", duree: 10, conso: 40, niveau: 20, transmetteur: "B1" });
    return b.s;
  }

  // four à résistance : Q1 (disjoncteur 2 pôles, N à gauche), le relais statique KS1 et la résistance E1 (2 kW, 230 V) ; le
  // régulateur REG1 (230 V par Q1) lit la sonde PT100 B1 (T1, T2) et commande KS1 par sa sortie logique (+ sur A1, − sur A2)
  // une fraction écrite en entier (numérateur au-dessus du trait), pour les consignes des défis
  const FR = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  function exempleFour(o) {
    o = o || {};
    const b = plan(o.titre || "Four : régulation PID de la température");
    b.p("alim", 6, 1, "", { pot: "N" }, 0); b.p("alim", 8, 1, "", { pot: "L" }, 0);
    b.p("disjoncteur", 7, 7, "Q1", { poles: 2, cal: 16 });
    b.p("ssr", 10, 17, "KS1", {});
    b.p("chauffage", 8, 26, "E1", { puissance: 2, tension: "230~" });
    b.f([6, 3], [6, 4]).f([8, 3], [8, 4]).f([8, 10], [8, 14]).f([8, 20], [8, 23]).f([8, 29], [8, 32], [1, 32], [1, 11], [6, 11], [6, 10]);   // le neutre descend à gauche des repères
    b.p("regulateur", 26, 16, "REG1", Object.assign({ sp: 150, xp: 10, ti: 40, td: 5, cycle: 2 }, o.reglages || {}));
    b.f([8, 12], [26, 12]).f([6, 11], [28, 11], [28, 12]);   // le régulateur : L et N après Q1
    if (!o.sansCommande) b.f([22, 14], [12, 14]).f([22, 20], [12, 20]);   // sa sortie : + → A1+, − → A2−
    b.p("sonde", 44, 21, "B1", {});
    b.f([32, 18], [44, 18]).f([32, 20], [40, 20], [40, 24], [44, 24]);   // la sonde sur T1, T2
    b.p("four", 62, 20, "PO1", { chauffage: "E1", sonde: "B1", tmax: 300, duree: 60, retard: 8, depart: 20 });
    return b.s;
  }

  /* ---------- la chaudière vapeur et son coffret de surveillance (2 décembre, projet Morinda) ----------
     Puissance : la pompe alimentaire M1 (Q1, KM1, F1). Commande 230 V (L, F2) :
     - S1 (marche chaudière) → chaîne du brûleur E1 : B1 pressostat de régulation (s'ouvre à 8 bar, se referme à 7), B2 pressostat de
       sécurité (9 bar, réarmement manuel), B3 et B4 niveau très bas n° 1 et n° 2 (électrodes, 25 % et 18 %, réarmement manuel) ;
     - S1 → pompe alimentaire : F1 95-96, B5 niveau (s'ouvre à 70 %, se referme à 55 %), KM1 ;
     - coffret de surveillance, sous tension dès F2 : H1 sous tension, H2 brûleur en service (sortie SERV de E1), H4 et H5 niveau très
       bas n° 1 et n° 2 (B3, B4 à ouverture), KA1 alarme générale (B2 trop haute, B3, B4, défaut du brûleur DEF) : H6 et le klaxon HA1,
       que S2 fait taire (KA2, maintenu tant que l'alarme dure) ; afficheurs P1 pression (B7, 0-16 bar) et P2 niveau (B8), dont les
       relais R1 allument H3 préalarme (pression ≥ 8,7 bar, niveau ≤ 35 %) ; P3 température (sonde PT100 B9).
     o.sans : les parties à ne pas poser (« securites », « pompe », « voyants », « afficheurs », « alarme », « temperature ») ;
     o.nonCable : les parties posées mais pas câblées ; o.chaudiere, o.capteurs : des réglages à changer */
  function exempleChaudiere(o) {
    o = o || {};
    const sans = new Set(o.sans || []), nc = new Set(o.nonCable || []), b = plan(o.titre || "Chaudière vapeur : commande, sécurités et coffret de surveillance");
    const C = Object.assign({ B1: { seuil: 8, ecart: 1 }, B2: { seuil: 9, ecart: 0.5 }, B3: { seuil: 25 }, B4: { seuil: 18 }, B5: { seuil: 70, ecart: 15 } }, o.capteurs || {});
    const pr = (ref, x, y, contact, num, P) => b.p("pressostat", x, y, ref, Object.assign({ contact, num, rearm: ref === "B2" ? "manuel" : "auto", ecart: 1 }, P));
    const nv = (ref, x, y, contact, num, P) => b.p("flotteur", x, y, ref, Object.assign({ contact, num, rearm: ref === "B5" ? "auto" : "manuel", ecart: 0 }, P));
    const N = (x, y) => b.p("alim", x, y, "", { pot: "N" });   // un repère N, sa borne 2 pas au-dessus
    // la pompe alimentaire : Q1, KM1, F1, M1 (0,75 kW)
    if (!sans.has("pompe")) {
      b.p("reseau", 2, 0); b.p("sectionneur", 4, 7, "Q1", { cal: 10 }); b.p("poles", 4, 15, "KM1"); b.p("thermique", 4, 23, "F1", { cal: 1.8 }); b.p("moteur", 4, 32, "M1", { puissance: 0.75 });
      for (const x of [2, 4, 6]) b.f([x, 2], [x, 4]).f([x, 10], [x, 12]).f([x, 18], [x, 20]).f([x, 26], [x, 28]);
      b.f([10, 2], [10, 27], [8, 27], [8, 28]);
    }
    // la commande : L, F2, le rail des circuits toujours sous tension (y = 12), S1, le rail de la chaudière en marche (y = 21)
    b.p("alim", 22, 1, "", { pot: "L" }); b.p("fusible", 22, 7, "F2", { cal: 2 }); b.p("interrupteur", 22, 16, "S1", { nom: "Marche", num: "13-14" });
    const xmax = Math.max(22, sans.has("voyants") ? 0 : 60, sans.has("alarme") ? 0 : 116, sans.has("afficheurs") ? 0 : 167 - (sans.has("alarme") ? 66 : 0), sans.has("temperature") ? 0 : 183 - (sans.has("alarme") ? 66 : 0));
    b.f([22, 3], [22, 4]).f([22, 10], [22, 13]).f([22, 19], [22, 22]);
    if (xmax > 22) b.f([22, 12], [xmax, 12]);
    // la chaîne du brûleur : B1, B2, B3, B4, E1 (sans les sécurités, E1 remonte sous B1)
    const yE = sans.has("securites") ? 34 : 55;
    pr("B1", 22, 25, "nf", "11-12", C.B1);
    if (!sans.has("securites")) { pr("B2", 22, 32, "nf", "11-12", C.B2); nv("B3", 22, 39, "no", "13-14", C.B3); nv("B4", 22, 46, "no", "13-14", C.B4); }
    b.p("bruleur", 22, yE, "E1", { nom: "Brûleur" }); N(22, yE + 8);
    if (!nc.has("bruleur")) {
      b.f([22, yE + 4], [22, yE + 6]);
      if (sans.has("securites")) b.f([22, 28], [22, yE - 4]);
      else if (!nc.has("securites")) b.f([22, 28], [22, 29]).f([22, 35], [22, 36]).f([22, 42], [22, 43]).f([22, 49], [22, 51]);
    }
    // la pompe alimentaire : F1 95-96, B5, KM1 (sur le rail de la chaudière en marche)
    if (!sans.has("pompe")) {
      b.p("contact_th_nf", 32, 25, "F1", { num: "95-96" }); nv("B5", 32, 32, "nf", "11-12", C.B5); b.p("bobine", 32, 39, "KM1", { nom: "Pompe", tension: "230~" }); N(32, 46);
      if (!nc.has("pompe")) b.f([22, 21], [32, 21], [32, 22]).f([32, 28], [32, 29]).f([32, 35], [32, 36]).f([32, 42], [32, 44]);
    }
    // les voyants : H1 sous tension, H2 brûleur en service, H4 et H5 niveau très bas n° 1 et n° 2
    if (!sans.has("voyants")) {
      b.p("voyant", 40, 16, "H1", { nom: "Sous tension", couleur: "blanc" }); N(40, 22);
      b.p("voyant", 34, yE + 3, "H2", { nom: "Brûleur", couleur: "vert" }); N(34, yE + 10);
      nv("B3", 50, 16, "nf", "21-22", C.B3); b.p("voyant", 50, 23, "H4", { nom: "Très bas 1", couleur: "rouge" }); N(50, 30);
      nv("B4", 60, 16, "nf", "21-22", C.B4); b.p("voyant", 60, 23, "H5", { nom: "Très bas 2", couleur: "rouge" }); N(60, 30);
      if (!nc.has("voyants")) b.f([40, 12], [40, 13]).f([40, 19], [40, 20]).f([27, yE - 1], [34, yE - 1], [34, yE]).f([34, yE + 6], [34, yE + 8])
        .f([50, 12], [50, 13]).f([50, 19], [50, 20]).f([50, 26], [50, 28]).f([60, 12], [60, 13]).f([60, 19], [60, 20]).f([60, 26], [60, 28]);
    }
    // l'alarme générale : B2 (trop haute), B3, B4 (très bas), DEF de E1 → KA1 ; H6 ; HA1 par KA1 23-24 et KA2 21-22 ; S2 acquitte (KA2)
    if (!sans.has("alarme")) {
      pr("B2", 70, 16, "no", "13-14", C.B2); nv("B3", 80, 16, "nf", "31-32", C.B3); nv("B4", 90, 16, "nf", "31-32", C.B4);
      b.p("relais", 80, 25, "KA1", { tension: "230~" }); N(80, 32);
      b.p("contact_no", 100, 16, "KA1", { num: "13-14" }); b.p("voyant", 100, 23, "H6", { nom: "Alarme", couleur: "rouge" }); N(100, 30);
      b.p("contact_no", 108, 16, "KA1", { num: "23-24" }); b.p("contact_nf", 108, 23, "KA2", { num: "21-22" }); b.p("avertisseur", 108, 30, "HA1", { nom: "Klaxon" }); N(108, 37);
      b.p("contact_no", 116, 16, "KA1", { num: "33-34" }); b.p("bp_no", 116, 23, "S2", { nom: "Acquitter", num: "13-14" }); b.p("contact_no", 122, 23, "KA2", { num: "13-14" }); b.p("relais", 116, 30, "KA2", { tension: "230~" }); N(116, 37);
      if (!nc.has("alarme")) {
        for (const x of [70, 80, 90, 100, 108, 116]) b.f([x, 12], [x, 13]);
        b.f([70, 19], [70, 21], [90, 21], [90, 19]).f([80, 19], [80, 21]).f([80, 21], [80, 22]).f([80, 28], [80, 30]).f([27, yE + 1], [27, yE + 13], [68, yE + 13], [68, 21], [70, 21]);
        b.f([100, 19], [100, 20]).f([100, 26], [100, 28]).f([108, 19], [108, 20]).f([108, 26], [108, 27]).f([108, 33], [108, 35]);
        b.f([116, 19], [116, 20]).f([116, 19], [122, 19], [122, 20]).f([116, 26], [116, 27]).f([122, 26], [122, 27], [116, 27]).f([116, 33], [116, 35]);
      }
    }
    const dx = sans.has("alarme") ? -66 : 0, X = (x) => x + dx;   // sans l'alarme, les afficheurs se rapprochent
    // les afficheurs : P1 pression (B7, 0-16 bar, R1 ≥ 8,7 bar), P2 niveau (B8, R1 ≤ 35 %), H3 préalarme ; P3 température (B9, PT100)
    if (!sans.has("afficheurs")) {
      b.p("afficheur", X(138), 22, "P1", Object.assign({ nom: "Pression", entree: "mA", min: 0, max: 16, unite: "bar", dec: 1, f1: "haut", s1: 8.7, f2: "non", s2: 0, hyst: 0.3 }, o.P1 || {})); b.p("alim", X(139), 16, "", { pot: "N" }, 0);
      b.p("transmetteur", X(135), 31, "B7", { mesure: "pression", etendue: 16 });
      b.p("afficheur", X(160), 22, "P2", Object.assign({ nom: "Niveau", entree: "mA", min: 0, max: 100, unite: "%", dec: 0, f1: "bas", s1: 35, f2: "non", s2: 0, hyst: 3 }, o.P2 || {})); b.p("alim", X(161), 16, "", { pot: "N" }, 0);
      b.p("transmetteur", X(157), 31, "B8", { mesure: "niveau" });
      b.p("voyant", X(170), 44, "H3", { nom: "Préalarme", couleur: "orange" }); N(X(170), 51);
      if (!nc.has("afficheurs")) {
        b.f([X(137), 12], [X(137), 18]).f([X(135), 27], [X(135), 28]).f([X(135), 34], [X(135), 36], [X(137), 36], [X(137), 27]);
        b.f([X(159), 12], [X(159), 18]).f([X(157), 27], [X(157), 28]).f([X(157), 34], [X(157), 36], [X(159), 36], [X(159), 27]);
        b.f([X(143), 20], [X(145), 20], [X(145), 12]).f([X(165), 20], [X(167), 20], [X(167), 12]).f([X(165), 22], [X(170), 22], [X(170), 41]).f([X(143), 22], [X(147), 22], [X(147), 38], [X(170), 38]).f([X(170), 47], [X(170), 49]);
      }
    }
    if (!sans.has("temperature")) {
      b.p("afficheur", X(184), 22, "P3", { nom: "Température", entree: "pt100", unite: "°C", dec: 0, f1: "non", f2: "non" }); b.p("alim", X(185), 16, "", { pot: "N" }, 0);
      b.p("sonde", X(181), 31, "B9", {});
      if (!nc.has("temperature")) b.f([X(183), 12], [X(183), 18]).f([X(181), 27], [X(181), 28]).f([X(181), 34], [X(181), 36], [X(183), 36], [X(183), 27]);
    }
    const po = o.po || [140, 80];   // la partie opérative : en bas à droite, ou plus près dans les petits défis
    b.p("chaudiere", po[0], po[1], "PO1", Object.assign({ bruleur: "E1", pompe: sans.has("pompe") ? "" : "M1", tpression: sans.has("afficheurs") ? "" : "B7", tniveau: sans.has("afficheurs") ? "" : "B8",
      sonde: sans.has("temperature") ? "" : "B9", conso: 40, niveau: 60, depart: 6, soupape: 10, duree: 60 }, o.chaudiere || {}));
    return b.s;
  }

  /* ---------- l'éclairage d'un magasin (2 décembre, projet « Coffret et éclairage du magasin ») : un différentiel 30 mA en tête,
     le départ éclairage (Q2 : les poussoirs S1 et S2 en parallèle sur la bobine du télérupteur TL1 ; son contact allume les
     luminaires E1 et E2 ; le BAES E3 est pris en amont du contact, sur le même départ), le départ prises (Q3 : XD1, XD2 2P+T,
     et la terre PE) ---------- */
  function exempleEclairage(o) {
    o = o || {};
    const b = plan(o.titre || "Éclairage d'un magasin : télérupteur, BAES et prises");
    b.p("alim", 3, -1, "", { pot: "L" }, 0); b.p("alim", 7, -1, "", { pot: "N" }, 0);
    b.p("differentiel", 4, 6, "Q1", { poles: 2, idn: 30 });
    b.f([3, 1], [3, 3]).f([7, 1], [7, 2], [5, 2], [5, 3]);
    b.f([5, 9], [5, 11], [57, 11]).f([3, 9], [3, 13], [55, 13]);   // le neutre (en haut) et la phase, après Q1
    // le départ éclairage
    b.p("disjoncteur", 14, 18, "Q2", { poles: 2, cal: 10 });
    b.f([13, 13], [13, 15]).f([15, 11], [15, 15]);
    b.p("bp_no", 13, 26, "S1", { nom: "Entrée", num: "13-14" }); b.p("bp_no", 7, 26, "S2", { nom: "Réserve", num: "13-14" });
    b.p("telerupteur", 13, 34, "TL1", { tension: "230~" });
    b.p("contact_no", 20, 26, "TL1", { num: "1-2" });
    b.p("luminaire", 20, 34, "E1", { nom: "Vitrine", watts: 36, nb: 4 }); b.p("luminaire", 30, 34, "E2", { nom: "Magasin", watts: 36, nb: 6 });
    b.p("baes", 40, 34, "E3", { nom: "Sortie", autonomie: 1 });
    if (!o.nonCable) {
      b.f([13, 21], [13, 23]).f([13, 22], [7, 22], [7, 23]).f([13, 29], [13, 31]).f([7, 29], [7, 30], [13, 30]);
      b.f([13, 22], [40, 22]).f([20, 22], [20, 23]).f([40, 22], [40, 31]);
      b.f([20, 29], [20, 31]).f([20, 30], [30, 30], [30, 31]);
      b.f([15, 21], [48, 21], [48, 40], [13, 40]).f([13, 37], [13, 40]).f([20, 37], [20, 40]).f([30, 37], [30, 40]).f([40, 37], [40, 40]);
    }
    // le départ prises : L, N et la terre jusqu'aux deux prises
    b.p("disjoncteur", 56, 18, "Q3", { poles: 2, cal: 16 });
    b.f([55, 13], [55, 15]).f([57, 11], [57, 15]);
    b.p("alim", 53, 28, "", { pot: "PE" });
    b.p("prise", 62, 31, "XD1", { nom: "Caisse", charge: 500 }); b.p("prise", 71, 31, "XD2", { nom: "Atelier", charge: 0 });
    b.f([55, 21], [55, 25], [69, 25]).f([57, 21], [57, 24], [71, 24]).f([53, 26], [73, 26]);
    b.f([60, 25], [60, 28]).f([62, 24], [62, 28]).f([64, 26], [64, 28]).f([69, 25], [69, 28]).f([71, 24], [71, 28]);
    if (!o.sansTerre) b.f([73, 26], [73, 28]);
    return b.s;
  }

  /* ---------- l'injection automatique du produit de traitement (2 décembre, projet « Injection automatique, tour de ruissellement ») :
     S1 met en service (H1) ; la pompe doseuse M1 est alimentée par le contact 13-14 de l'interrupteur de niveau B2 du bidon
     (fermé tant qu'il reste du produit) ; le contact du compteur d'eau B1 (10 L par impulsion) est câblé sur son entrée
     impulsions ; B2 21-22 allume H2 quand le bidon est presque vide. 0,2 mL par coup tous les 10 L : 20 mL par m³ ---------- */
  function exempleInjection(o) {
    o = o || {};
    const b = plan(o.titre || "Injection automatique du produit de traitement (tour de ruissellement)");
    b.p("alim", 4, -1, "", { pot: "L" }, 0); b.p("alim", 8, -1, "", { pot: "N" }, 0);
    b.p("disjoncteur", 5, 6, "Q1", { poles: 2, cal: 2 });
    b.f([4, 1], [4, 3]).f([8, 1], [8, 2], [6, 2], [6, 3]);
    b.f([6, 9], [6, 10], [54, 10], [54, 46], [10, 46]);   // le neutre, après Q1, jusqu'en bas
    b.p("interrupteur", 4, 16, "S1", { nom: "Marche", num: "13-14" });
    b.p("voyant", 10, 26, "H1", { nom: "En service", couleur: "blanc" });
    const B2 = { seuil: 10, ecart: 2, rearm: "auto", po: "PO1" };
    b.p("flotteur", 20, 26, "B2", Object.assign({ nom: "Bidon", contact: "nf", num: "21-22" }, B2)); b.p("voyant", 20, 36, "H2", { nom: "Bidon vide", couleur: "orange" });
    b.p("flotteur", 30, 26, "B2", Object.assign({ nom: "Bidon", contact: "no", num: "13-14" }, B2));
    b.p("pompedos", 30, 36, "M1", Object.assign({ nom: "Pompe doseuse", dose: 0.2, cadence: 120 }, o.pompe || {}));
    b.p("compteur", 42, 36, "B1", Object.assign({ nom: "Compteur d'eau", num: "13-14", litres: 10 }, o.compteur || {}), 2);
    b.f([4, 9], [4, 13]).f([4, 19], [4, 21], [30, 21]);
    b.f([10, 21], [10, 23]).f([10, 29], [10, 46]).f([20, 21], [20, 23]).f([20, 29], [20, 33]).f([20, 39], [20, 46]);
    b.f([30, 21], [30, 23]).f([30, 29], [30, 33]).f([30, 39], [30, 46]);
    if (!o.nonCable) b.f([34, 35], [37, 35], [37, 33], [42, 33]).f([34, 37], [39, 37], [39, 39], [42, 39]);
    b.p("injection", 76, 30, "PO1", Object.assign({ compteur: "B1", pompe: "M1", debit: 10, bidon: 60, cible: 20 }, o.injection || {}));
    return b.s;
  }

  /* ---------- le silo à drêche (2 décembre, projet « Automatisation du silo à drêche ») : un automate 230 V (comme une LOGO!
     230RCE) remplace la logique à relais. S1 (chargement) : si la remorque est là (B4), la vanne fermée (B2), de la drêche dans le
     silo (B5) et le relais thermique F1 bon, la vanne s'ouvre (YV1) ; vanne ouverte (B1), la vis tourne (KM1) ; le compteur C0
     compte ses tours (B3) ; à 50 tours (1 000 kg), la vis s'arrête et la vanne se ferme. S2 (arrêt), la remorque qui part ou
     F1 arrêtent tout. H1 : chargement en cours ; H2 : silo vide ou relais thermique déclenché. ---------- */
  const NOMS_SILO = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "B1", "%I0.3": "B2", "%I0.4": "B3", "%I0.5": "B4", "%I0.6": "B5", "%I0.7": "F1",
    "%Q0.0": "KM1", "%Q0.1": "YV1", "%Q0.2": "H1", "%Q0.3": "H2" };
  function progSilo(tours) {
    const n = tours || 50;
    return { lang: "grafcet", noms: Object.assign({}, NOMS_SILO), grafcet: {
      etapes: [{ n: 0, init: true, com: "attente, compteur à 0", actions: [{ t: "r", v: "%C0" }, { t: "n", v: "%Q0.3", si: "/B5 + /F1" }] },
        { n: 1, com: "ouvrir la vanne", actions: [{ t: "n", v: "%Q0.1" }, { t: "n", v: "%Q0.2" }] },
        { n: 2, com: "la vis tourne", actions: [{ t: "n", v: "%Q0.1" }, { t: "n", v: "%Q0.0" }, { t: "n", v: "%Q0.2" }] },
        { n: 3, com: "un tour de plus", actions: [{ t: "n", v: "%Q0.1" }, { t: "n", v: "%Q0.0" }, { t: "n", v: "%Q0.2" }, { t: "inc", v: "%C0" }] },
        { n: 4, com: "fermer la vanne", actions: [{ t: "n", v: "%Q0.2" }] }],
      transitions: [{ de: [0], vers: [1], r: "S1 · B4 · B2 · B5 · F1" }, { de: [1], vers: [2], r: "B1" }, { de: [1], vers: [4], r: "/S2 + /B4 + /F1" },
        { de: [2], vers: [3], r: "↑B3" }, { de: [3], vers: [2], r: `C0.V < ${n}` }, { de: [3], vers: [4], r: `C0.V >= ${n}` },
        { de: [2], vers: [4], r: "/S2 + /B4 + /F1" }, { de: [4], vers: [0], r: "B2" }] } };
  }
  function exempleSilo(o) {
    o = o || {};
    const b = plan(o.titre || "Silo à drêche : automate 230 V (type LOGO!), vis et vanne (GRAFCET)");
    puissanceDirecte(b);
    const ax = 52, ap = automate230(b, ax, progSilo(o.tours));
    if (o.sansProg) ap.prog = SA.validerProg({ lang: "grafcet", noms: progSilo().noms });
    entreesP(b, ax, [["bp_no", "S1", { nom: "Chargement", num: "13-14" }], ["bp_nf", "S2", { nom: "Arrêt", num: "11-12" }], ["fdc_no", "B1", { nom: "Vanne ouverte", num: "13-14" }],
      ["fdc_no", "B2", { nom: "Vanne fermée", num: "13-14" }], ["capteur", "B3", { nom: "Rotation vis", num: "13-14" }], ["capteur", "B4", { nom: "Remorque", num: "13-14" }],
      ["capteur", "B5", { nom: "Drêche en bas", num: "13-14" }], ["contact_th_nf", "F1", { num: "95-96" }]], "L");
    sortiesP(b, ax, [[0, [["bobine", "KM1", { nom: "Vis", tension: "230~" }]]], [1, [["electrovanne", "YV1", { nom: "Vanne", tension: "230~" }]]],
      [2, [["voyant", "H1", { nom: "Chargement", couleur: "vert", tension: "230~" }]]], [3, [["voyant", "H2", { nom: "Défaut", couleur: "rouge", tension: "230~" }]]]], { fusible: "F2", pas: 8 });
    b.p("silo", 98, 41, "PO1", Object.assign({ vis: "M1", vanne: "YV1", ouverte: "B1", fermee: "B2", rotation: "B3", remorque: "B4", bas: "B5", stock: 60, course: 2, kgtour: 20, tour: 1 }, o.silo || {}));
    return b.s;
  }

  /* ---------- l'arrosage autonome (2 décembre, projet « irrigation autonome » avec un Zelio) : un automate 230 V, la pompe
     KM1-M1 et trois secteurs (électrovannes YV1 à YV3), arrosés l'un après l'autre. S1 (départ) : si l'eau ne manque pas (B1),
     s'il ne pleut pas (B2) et si F1 est bon ; 20 s par secteur (en vrai, des minutes, et l'horloge de l'automate donne le
     départ). S2 (arrêt), le manque d'eau, la pluie ou F1 arrêtent tout ; H1 : manque d'eau ou relais thermique. ---------- */
  const NOMS_ARROSAGE = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "B1", "%I0.3": "B2", "%I0.4": "F1", "%Q0.0": "KM1", "%Q0.1": "YV1", "%Q0.2": "YV2", "%Q0.3": "YV3", "%Q0.4": "H1" };
  function progArrosage(duree) {
    const d = duree || 20, stop = "/S2 + B1 + B2 + /F1";
    return { lang: "grafcet", noms: Object.assign({}, NOMS_ARROSAGE), grafcet: {
      etapes: [{ n: 0, init: true, com: "attente", actions: [{ t: "n", v: "%Q0.4", si: "B1 + /F1" }] },
        { n: 1, com: "secteur 1", actions: [{ t: "n", v: "%Q0.0" }, { t: "n", v: "%Q0.1" }] },
        { n: 2, com: "secteur 2", actions: [{ t: "n", v: "%Q0.0" }, { t: "n", v: "%Q0.2" }] },
        { n: 3, com: "secteur 3", actions: [{ t: "n", v: "%Q0.0" }, { t: "n", v: "%Q0.3" }] }],
      transitions: [{ de: [0], vers: [1], r: "S1 · /B1 · /B2 · F1" }, { de: [1], vers: [2], r: `t/X1/${d}s` }, { de: [2], vers: [3], r: `t/X2/${d}s` },
        { de: [3], vers: [0], r: `t/X3/${d}s + ${stop}` }, { de: [1], vers: [0], r: stop }, { de: [2], vers: [0], r: stop }] } };
  }
  function exempleArrosage(o) {
    o = o || {};
    const b = plan(o.titre || "Arrosage autonome : automate 230 V (type Zelio), pompe et trois secteurs (GRAFCET)");
    puissanceDirecte(b);
    const ax = 52, ap = automate230(b, ax, progArrosage(o.duree));
    if (o.sansProg) ap.prog = SA.validerProg({ lang: "grafcet", noms: progArrosage().noms });
    entreesP(b, ax, [["bp_no", "S1", { nom: "Départ", num: "13-14" }], ["bp_nf", "S2", { nom: "Arrêt", num: "11-12" }], ["capteur", "B1", { nom: "Manque d'eau", num: "13-14" }],
      ["capteur", "B2", { nom: "Pluie", num: "13-14" }], ["contact_th_nf", "F1", { num: "95-96" }]], "L");
    sortiesP(b, ax, [[0, [["bobine", "KM1", { nom: "Pompe", tension: "230~" }]]], [1, [["electrovanne", "YV1", { nom: "Secteur 1", tension: "230~" }]]],
      [2, [["electrovanne", "YV2", { nom: "Secteur 2", tension: "230~" }]]], [3, [["electrovanne", "YV3", { nom: "Secteur 3", tension: "230~" }]]],
      [4, [["voyant", "H1", { nom: "Défaut", couleur: "rouge", tension: "230~" }]]]], { fusible: "F2", pas: 8 });
    return b.s;
  }

  /* ---------- le coffret de télégestion (2 décembre, projet barrière, lot 2) : L, N, Q1 (2 pôles, 2 A), le télétransmetteur A1 ;
     trois contacts secs sur ses entrées : S1 (défaut barrière : le contact de l'automate de la barrière), S2 (barrière restée
     ouverte), S3 (porte du coffret ouverte) ; leur commun sur COM. Chaque contact qui se ferme part en SMS ; Q1 ouvert aussi. ---------- */
  function exempleTeletrans(o) {
    o = o || {};
    const b = plan(o.titre || "Coffret de télégestion : télétransmetteur d'alarmes");
    b.p("alim", 4, -1, "", { pot: "L" }, 0); b.p("alim", 8, -1, "", { pot: "N" }, 0);
    b.p("disjoncteur", 5, 6, "Q1", { poles: 2, cal: 2 });
    b.f([4, 1], [4, 3]).f([8, 1], [8, 2], [6, 2], [6, 3]);
    b.p("teletrans", 30, 16, "A1", { e1: "Défaut barrière", e2: "Barrière ouverte", e3: "Coffret ouvert", e4: "" });
    if (!o.sansAlim) b.f([4, 9], [4, 11], [26, 11], [26, 13]).f([6, 9], [6, 10], [28, 10], [28, 13]);
    b.p("interrupteur", 40, 28, "S1", { nom: "Déf. barrière", num: "13-14" }); b.p("interrupteur", 48, 28, "S2", { nom: "Ouverte", num: "13-14" });
    b.p("interrupteur", 56, 28, "S3", { nom: "Porte coffret", num: "13-14" });
    if (!o.nonCable) {
      b.f([26, 19], [26, 23], [40, 23], [40, 25]).f([28, 19], [28, 22], [48, 22], [48, 25]).f([30, 19], [30, 21], [56, 21], [56, 25]);
      b.f([34, 19], [34, 20], [62, 20], [62, 33], [40, 33], [40, 31]).f([48, 31], [48, 33]).f([56, 31], [56, 33]);
    }
    return b.s;
  }

  /* ---------- petits schémas d'aide (affichés avec l'indice) ---------- */
  function aideLampe(recepteur) {   // L → F1 → S1 → (H1 ou la bobine KM1) → N, sur un seul chemin
    const b = plan("aide");
    b.p("alim", 2, -2, "", { pot: "L" }); b.p("fusible", 2, 4, "F1", { cal: 2 }); b.p("bp_no", 2, 11, "S1", { num: "13-14" });
    if (recepteur === "bobine") b.p("bobine", 2, 18, "KM1"); else b.p("voyant", 2, 18, "H1", { couleur: "vert" });
    b.p("alim", 2, 25, "", { pot: "N" });
    b.f([2, 0], [2, 1]).f([2, 7], [2, 8]).f([2, 14], [2, 15]).f([2, 21], [2, 23]);
    return b.s;
  }
  function aideContact() {   // deux chemins côte à côte : la bobine (à gauche), le contact KM1 et H1 (à droite)
    const b = plan("aide");
    b.p("alim", 2, -2, "", { pot: "L" }); b.p("fusible", 2, 4, "F1", { cal: 2 }); b.p("bp_no", 2, 11, "S1", { num: "13-14" }); b.p("bobine", 2, 18, "KM1");
    b.p("contact_no", 9, 11, "KM1", { num: "13-14" }); b.p("voyant", 9, 18, "H1", { couleur: "vert" }); b.p("alim", 2, 25, "", { pot: "N" });
    b.f([2, 0], [2, 1]).f([2, 7], [2, 8]).f([2, 8], [9, 8]).f([2, 14], [2, 15]).f([9, 14], [9, 15]).f([2, 21], [2, 23]).f([9, 21], [9, 23]).f([9, 23], [2, 23]);
    return b.s;
  }
  function aideMaintien() {
    const b = plan("aide");
    b.p("bp_nf", 2, 4, "S1"); b.p("bp_no", 2, 11, "S2"); b.p("contact_no", 8, 11, "KM1", { num: "13-14" }); b.p("bobine", 2, 18, "KM1");
    b.f([2, 7], [2, 8]).f([2, 8], [8, 8]).f([8, 14], [2, 14]).f([2, 14], [2, 15]);
    return b.s;
  }
  function aideDeuxPostes() {
    const b = plan("aide");
    b.p("bp_nf", 2, 4, "S1"); b.p("bp_nf", 2, 11, "S3"); b.p("bp_no", 2, 18, "S2"); b.p("bp_no", 8, 18, "S4"); b.p("bobine", 2, 25, "KM1");
    b.f([2, 7], [2, 8]).f([2, 14], [2, 15]).f([2, 15], [8, 15]).f([8, 21], [2, 21]).f([2, 21], [2, 22]);
    return b.s;
  }
  function aideThermique() {
    const b = plan("aide");
    b.p("alim", 2, -2, "", { pot: "L" }); b.p("fusible", 2, 4, "F2"); b.p("contact_th_nf", 2, 11, "F1", { num: "95-96" }); b.p("bp_nf", 2, 18, "S1");
    b.f([2, 0], [2, 1]).f([2, 7], [2, 8]).f([2, 14], [2, 15]);
    return b.s;
  }
  function aideSignal() {
    const b = plan("aide");
    b.p("contact_th_no", 2, 4, "F1", { num: "97-98" }); b.p("voyant", 2, 11, "H2", { couleur: "orange" });
    b.p("contact_no", 10, 4, "KM1", { num: "43-44" }); b.p("voyant", 10, 11, "H1", { couleur: "vert" });
    b.f([2, 7], [2, 8]).f([10, 7], [10, 8]).f([2, 1], [2, 0], [10, 0], [10, 1]);
    return b.s;
  }
  function aideVerrou() {
    const b = plan("aide");
    b.p("bp_no", 2, 4, "S2"); b.p("contact_nf", 2, 11, "KM2", { num: "21-22" }); b.p("bobine", 2, 18, "KM1");
    b.p("bp_no", 12, 4, "S3"); b.p("contact_nf", 12, 11, "KM1", { num: "21-22" }); b.p("bobine", 12, 18, "KM2");
    b.f([2, 7], [2, 8]).f([2, 14], [2, 15]).f([12, 7], [12, 8]).f([12, 14], [12, 15]);
    return b.s;
  }
  function aideVaEtVient() {
    const b = plan("aide");
    b.p("fdc_nf", 2, 4, "S4", { num: "11-12" }); b.p("bobine", 2, 11, "KM1");
    b.p("fdc_no", 10, 4, "S4", { num: "13-14" }); b.p("contact_no", 16, 4, "KM2", { num: "13-14" }); b.p("bobine", 10, 11, "KM2");
    b.f([2, 7], [2, 8]).f([10, 1], [16, 1]).f([10, 7], [16, 7]).f([10, 7], [10, 8]);
    return b.s;
  }

  /* ---------- les défis ---------- */
  const MA = (b) => { puissanceDirecte(b); };
  const marche = [["appuyer", "S2"], ["relacher", "S2"]], arret = [["appuyer", "S1"], ["relacher", "S1"]];   // défis et dépannages
  const DEFIS = [
    { id: "d1-lampe", titre: "Allume la lampe", niveau: 1,
      resume: "Câbler un bouton poussoir et un voyant.",
      consigne: "<p>Relie les symboles par des fils pour que <b>H1 s'allume tant qu'on appuie sur S1</b>, et s'éteigne quand on lâche.</p><p class=\"discret\">Le courant part de <b>L</b>, passe par le fusible <b>F1</b>, le bouton <b>S1</b>, le voyant <b>H1</b>, et revient au neutre <b>N</b>. Pour tirer un fil : glisse d'une borne à une autre.</p>",
      indice: "Un seul chemin, sans raccourci : L → F1 → S1 → H1 → N. Les ronds orange montrent les bornes encore libres.",
      aide: () => aideLampe("voyant"),
      depart() {
        const b = plan("Défi 1 · Allume la lampe");
        b.p("alim", 6, 1, "", { pot: "L" }); b.p("fusible", 6, 7, "F1", { cal: 2 });
        b.p("bp_no", 16, 14, "S1", { num: "13-14" }); b.p("voyant", 16, 24, "H1", { couleur: "vert" });
        b.p("alim", 6, 31, "", { pot: "N" });
        b.f([6, 3], [6, 4]);
        return b.s;
      },
      exige: { S1: "bouton", H1: "voyant" },
      etapes: [
        { texte: "Au repos, H1 est éteint", verifier: { H1: false }, si: "H1 est allumé alors que personne n'appuie : S1 n'est pas sur le chemin du courant de H1, ou un fil le contourne." },
        { texte: "J'appuie sur S1 : H1 s'allume", faire: [["appuyer", "S1"]], verifier: { H1: true }, si: "H1 ne s'allume pas. Suis le courant : L → F1 → S1 → H1 → N. Chaque borne doit avoir son fil (plus de rond orange)." },
        { texte: "Je lâche S1 : H1 s'éteint", faire: [["relacher", "S1"]], verifier: { H1: false }, si: "H1 reste allumé quand tu lâches S1 : S1 doit être en série avec H1." }
      ] },
    { id: "d2-maintien", titre: "Câble l'auto-maintien", niveau: 2,
      resume: "Le moteur doit rester en marche quand on lâche S2.",
      consigne: "<p>Pour l'instant, KM1 ne reste collé que tant qu'on appuie sur S2. Ajoute ce qu'il faut pour que <b>le moteur reste en marche quand on lâche S2</b>, et que <b>S1 l'arrête</b>.</p><p class=\"discret\">Dans « Contacteurs et relais », prends un <b>contact à fermeture</b> et donne-lui le repère <b>KM1</b>.</p>",
      indice: "Le contact KM1 13-14 se branche en parallèle sur S2 : quand KM1 colle, il prend le relais de S2.",
      aide: aideMaintien,
      depart() { const b = plan("Défi 2 · L'auto-maintien"); MA(b); commandeMA(b, { sansMaintien: true }); return b.s; },
      exige: { S1: "bouton", S2: "bouton", KM1: "contacteur", M1: "moteur" },
      etapes: [
        { texte: "J'appuie sur S2 : KM1 colle et le moteur tourne", faire: [["appuyer", "S2"]], verifier: { KM1: true, M1: "marche" }, si: "KM1 doit coller quand on appuie sur S2. Ne coupe pas le chemin L → F2 → F1 → S1 → S2 → KM1 → N." },
        { texte: "Je lâche S2 : KM1 reste collé", faire: [["relacher", "S2"]], verifier: { KM1: true }, si: "KM1 retombe quand tu lâches S2. Ajoute un contact KM1 à fermeture (13-14) en parallèle sur S2 : c'est l'auto-maintien." },
        { texte: "J'appuie sur S1 : KM1 retombe, le moteur s'arrête", faire: [["appuyer", "S1"]], verifier: { KM1: false, M1: "arret" }, si: "S1 doit couper KM1 : le contact d'auto-maintien se branche en parallèle sur S2 seulement, sous S1." },
        { texte: "Je lâche S1 : le moteur reste arrêté", faire: [["relacher", "S1"]], verifier: { KM1: false }, si: "Le moteur repart tout seul quand tu lâches S1 : le contact d'auto-maintien ne doit pas contourner S1." }
      ] },
    { id: "d3-thermique", titre: "Le relais thermique coupe la commande", niveau: 2,
      resume: "En cas de surcharge, F1 doit arrêter le moteur.",
      consigne: "<p>Le relais thermique <b>F1</b> surveille le courant du moteur. Quand il déclenche, son contact <b>95-96</b> s'ouvre. Place ce contact pour qu'<b>une surcharge arrête le moteur</b>, et qu'après le réarmement il faille appuyer de nouveau sur S2.</p>",
      indice: "Le contact F1 95-96 (à ouverture) se met en série au début du circuit de commande, juste après le fusible F2, avant S1.",
      aide: aideThermique,
      depart() { const b = plan("Défi 3 · Le relais thermique"); MA(b); commandeMA(b, { sansThermique: true }); return b.s; },
      exige: { S1: "bouton", S2: "bouton", KM1: "contacteur", F1: "thermique" },
      etapes: [
        { texte: "S2 : le moteur se met en marche", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true, M1: "marche" }, si: "La marche ne fonctionne plus : vérifie que le chemin L → F2 → … → KM1 → N est complet." },
        { texte: "Surcharge : F1 déclenche, le moteur doit s'arrêter", faire: [["surcharge", "F1"]], verifier: { KM1: false, M1: "arret" }, si: "Le moteur continue de tourner alors que F1 a déclenché. Place le contact F1 95-96 (à ouverture) en série au début du circuit de commande, avant S1." },
        { texte: "Je réarme F1 : le moteur ne repart pas tout seul", faire: [["rearmer", "F1"]], verifier: { KM1: false }, si: "Après le réarmement, le moteur ne doit pas redémarrer tout seul : il faut appuyer sur S2." },
        { texte: "S2 : le moteur repart", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true }, si: "Après le réarmement, S2 doit pouvoir remettre en marche." }
      ] },
    { id: "d4-signal", titre: "Signalisation marche et défaut", niveau: 2,
      resume: "H1 s'allume en marche, H2 quand le relais thermique déclenche.",
      consigne: "<p>Branche les deux voyants :</p><ul><li><b>H1</b> (vert) allumé quand le moteur tourne ;</li><li><b>H2</b> (orange) allumé quand le relais thermique <b>F1</b> a déclenché.</li></ul><p class=\"discret\">Il te faut un contact KM1 à fermeture (43-44) et le contact F1 97-98.</p>",
      indice: "H2 se branche derrière F1 97-98, pris juste après le fusible F2 (avant le contact 95-96, qui s'ouvre au défaut). H1 se branche derrière un contact KM1 à fermeture.",
      aide: aideSignal,
      depart() {
        const b = plan("Défi 4 · Signalisation"); MA(b); commandeMA(b);
        b.p("voyant", 36, 35, "H1", { couleur: "vert" }); b.p("voyant", 44, 35, "H2", { couleur: "orange" });
        return b.s;
      },
      exige: { KM1: "contacteur", F1: "thermique", H1: "voyant", H2: "voyant" },
      etapes: [
        { texte: "Au repos : H1 et H2 éteints", verifier: { H1: false, H2: false }, si: "Au repos, aucun voyant ne doit être allumé : chaque voyant doit passer par un contact à fermeture." },
        { texte: "En marche : H1 allumé, H2 éteint", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true, H1: true, H2: false }, si: "Quand KM1 est collé, H1 doit s'allumer : branche H1 derrière un contact KM1 à fermeture (43-44)." },
        { texte: "Surcharge : H1 s'éteint, H2 s'allume", faire: [["surcharge", "F1"]], verifier: { KM1: false, H1: false, H2: true }, si: "Quand F1 a déclenché, H2 doit s'allumer : branche H2 derrière le contact F1 97-98 (à fermeture), alimenté avant le contact 95-96." },
        { texte: "Je réarme F1 : H2 s'éteint", faire: [["rearmer", "F1"]], verifier: { H2: false }, si: "Après le réarmement, H2 doit s'éteindre." }
      ] },
    { id: "d5-verrou", titre: "Ajoute le verrouillage électrique", niveau: 3,
      resume: "KM1 et KM2 ne doivent jamais être fermés ensemble.",
      consigne: "<p>Ce schéma d'inversion du sens de marche est <b>dangereux</b> : si on appuie sur S3 pendant que KM1 est collé, KM2 colle aussi et les phases L1 et L3 se touchent. Ajoute le <b>verrouillage électrique</b> : KM2 ne peut pas coller quand KM1 est collé, et inversement.</p><p class=\"discret\">Essaie d'abord en simulation : appuie sur S2, puis sur S3.</p>",
      indice: "Un contact KM2 à ouverture (21-22) en série avec la bobine KM1, et un contact KM1 à ouverture en série avec la bobine KM2.",
      aide: aideVerrou,
      depart() { return Object.assign(inversion(false), { titre: "Défi 5 · Le verrouillage électrique" }); },
      exige: { S1: "bouton", S2: "bouton", S3: "bouton", KM1: "contacteur", KM2: "contacteur", M1: "moteur" },
      etapes: [
        { texte: "S2 : KM1 colle, le moteur tourne dans le sens 1", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true, KM2: false, M1: "sens1" }, si: "S2 doit faire coller KM1 (et lui seul), le moteur tourne alors dans le sens 1." },
        { texte: "S3 alors que KM1 est collé : KM2 ne colle pas", faire: [["appuyer", "S3"]], verifier: { KM2: false, court: false }, si: "KM2 s'est fermé alors que KM1 était fermé : court-circuit entre phases ! Mets un contact KM1 à ouverture (21-22) en série avec la bobine KM2." },
        { texte: "S1 : tout s'arrête", faire: [["relacher", "S3"], ["appuyer", "S1"], ["relacher", "S1"]], verifier: { KM1: false, KM2: false }, si: "S1 doit tout arrêter." },
        { texte: "S3 : KM2 colle, le moteur tourne dans le sens 2", faire: [["appuyer", "S3"], ["relacher", "S3"]], verifier: { KM2: true, M1: "sens2" }, si: "S3 doit faire coller KM2 : vérifie que son contact de verrouillage est bien un contact KM1 à ouverture." },
        { texte: "S2 alors que KM2 est collé : KM1 ne colle pas", faire: [["appuyer", "S2"]], verifier: { KM1: false, court: false }, si: "KM1 s'est fermé alors que KM2 était fermé : mets un contact KM2 à ouverture (21-22) en série avec la bobine KM1." },
        { texte: "S1 : tout s'arrête", faire: [["relacher", "S2"], ["appuyer", "S1"], ["relacher", "S1"]], verifier: { KM1: false, KM2: false }, si: "S1 doit tout arrêter." }
      ] },
    { id: "d6-puissance", titre: "Câble le circuit de puissance", niveau: 3,
      resume: "Du réseau au moteur, en passant par Q1, KM1 et F1.",
      consigne: "<p>La commande est déjà câblée. Câble la <b>puissance</b> : chaque phase du réseau passe par <b>Q1</b>, puis <b>KM1</b>, puis <b>F1</b>, et arrive au moteur. Le moteur doit tourner dans le <b>sens 1</b> (L1 → U, L2 → V, L3 → W), et sa carcasse doit être reliée à la <b>terre</b>.</p>",
      indice: "Trois fils parallèles, sans croiser les phases : 1-3-5 en haut de chaque appareil, 2-4-6 en bas. La borne PE du moteur va au PE du réseau.",
      depart() { const b = plan("Défi 6 · Le circuit de puissance"); puissanceDirecte(b, false); commandeMA(b); return b.s; },
      exige: { Q1: "sectionneur", KM1: "contacteur", F1: "thermique", M1: "moteur", S1: "bouton", S2: "bouton" },
      etapes: [
        { texte: "Au repos, le moteur est arrêté", verifier: { M1: "arret" }, si: "Le moteur tourne alors que KM1 est ouvert : ses bornes ne doivent recevoir le réseau qu'à travers les pôles de KM1." },
        { texte: "S2 : le moteur tourne dans le sens 1", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { M1: "sens1" }, si: "Quand KM1 colle, le moteur doit recevoir les trois phases dans l'ordre : L1 → U, L2 → V, L3 → W, en passant par Q1, KM1 et F1." },
        { texte: "Le courant du moteur traverse Q1 et F1", protege: [["Q1", "M1"], ["F1", "M1"]], si: "Chaque phase doit traverser le sectionneur Q1 (il protège avec ses fusibles) et le relais thermique F1 (il surveille le courant)." },
        { texte: "La carcasse du moteur est à la terre", terre: ["M1"], si: "Relie la borne PE du moteur à la borne PE du réseau : c'est le fil vert et jaune qui protège les personnes." },
        { texte: "S1 : le moteur s'arrête", faire: [["appuyer", "S1"], ["relacher", "S1"]], verifier: { M1: "arret" }, si: "Quand KM1 retombe, le moteur doit s'arrêter : les trois phases doivent passer par les pôles de KM1." }
      ] },
    { id: "d7-ladder", titre: "Programme l'automate en Ladder", niveau: 2,
      resume: "Marche, arrêt et auto-maintien, mais dans le programme.",
      consigne: "<p>Le câblage est fait : <b>S1</b> (arrêt) sur %I0.0, <b>S2</b> (marche) sur %I0.1, le contact <b>F1</b> 95-96 sur %I0.2 ; <b>KM1</b> sur %Q0.0 et <b>H1</b> sur %Q0.1. Clique sur l'automate <b>API1</b>, puis sur <b>Programmer</b>, et écris le programme en Ladder :</p><ul><li>S2 met le moteur en marche, et il <b>reste en marche</b> quand on lâche S2 ;</li><li><b>S1</b> l'arrête, une <b>surcharge</b> (F1) aussi ;</li><li>H1 s'allume quand KM1 est commandé.</li></ul><p class=\"discret\">Attention : S1 est un bouton à ouverture. Au repos il est fermé, donc %I0.0 vaut 1 : dans le programme, il se met avec un contact <b>à fermeture</b>.</p>",
      indice: "Réseau 1 : S2 sur la première ligne, KM1 (contact) juste en dessous, relié par une liaison verticale (c'est l'auto-maintien), puis S1 et F1 en série, et la bobine KM1. Réseau 2 : un contact KM1 et la bobine H1.",
      depart() { return exempleApiLadder(true); },
      exige: { API1: "automate", KM1: "contacteur", H1: "voyant", S1: "bouton", S2: "bouton", F1: "thermique" },
      etapes: [
        { texte: "Au repos : KM1 n'est pas commandé", verifier: { KM1: false }, si: "KM1 colle alors que personne n'appuie : as-tu mis S2 avec un contact à ouverture ? Ou la ligne de KM1 est-elle vide ?" },
        { texte: "J'appuie sur S2 : KM1 colle, le moteur tourne", faire: [["appuyer", "S2"]], verifier: { KM1: true, M1: "marche" }, si: "KM1 doit coller quand on appuie sur S2. Vérifie le premier réseau : S2 (%I0.1), S1 (%I0.0) et F1 (%I0.2) avec des contacts à fermeture, puis la bobine KM1 (%Q0.0)." },
        { texte: "Je lâche S2 : KM1 reste collé et H1 est allumé", faire: [["relacher", "S2"]], verifier: { KM1: true, H1: true }, si: "Il faut l'auto-maintien : un contact KM1 (%Q0.0) en parallèle avec S2 (une ligne en dessous, reliée par une liaison verticale). Et un réseau KM1 → H1." },
        { texte: "J'appuie sur S1 : KM1 retombe", faire: [["appuyer", "S1"]], verifier: { KM1: false }, si: "S1 doit arrêter : il se met en série, après le OU de S2 et de KM1." },
        { texte: "Je lâche S1 : le moteur reste arrêté, H1 éteint", faire: [["relacher", "S1"]], verifier: { KM1: false, H1: false }, si: "Le moteur repart quand tu lâches S1 : l'auto-maintien ne doit pas contourner S1." },
        { texte: "S2, puis surcharge : F1 arrête le moteur", faire: [["appuyer", "S2"], ["relacher", "S2"], ["surcharge", "F1"]], verifier: { KM1: false }, si: "Quand F1 déclenche, %I0.2 passe à 0 : mets F1 (%I0.2) en série avec S1." },
        { texte: "Je réarme F1 : le moteur ne repart pas tout seul", faire: [["rearmer", "F1"]], verifier: { KM1: false }, si: "Après le réarmement, il faut appuyer de nouveau sur S2." }
      ] },
    { id: "d8-grafcet", titre: "Complète le GRAFCET du chariot", niveau: 2,
      resume: "Aller à droite, retour à gauche, et on attend.",
      consigne: "<p>Quand on appuie sur <b>dcy</b> (S2), le chariot part à droite (<b>KM1</b>) : c'est déjà programmé (étapes 0 et 1). Complète le GRAFCET de <b>API1</b> :</p><ul><li>quand le chariot arrive à droite (<b>b</b>, fin de course S4), il repart à gauche (<b>KM2</b>) ;</li><li>quand il arrive à gauche (<b>a</b>, S3), il s'arrête et attend un nouveau dcy.</li></ul><p class=\"discret\">Pendant la simulation, clique sur S3 et S4 pour dire où est le chariot.</p>",
      indice: "Ajoute l'étape 2 avec l'action KM2. Puis deux transitions : de 1 vers 2 avec la réceptivité b, et de 2 vers 0 avec la réceptivité a.",
      depart() {
        const pr = progChariot();
        pr.grafcet.etapes = pr.grafcet.etapes.slice(0, 2); pr.grafcet.transitions = pr.grafcet.transitions.slice(0, 1);
        return exempleApiGrafcet(pr, "Défi · Le GRAFCET du chariot");
      },
      exige: { API1: "automate", KM1: "contacteur", KM2: "contacteur", S2: "bouton", S3: "fdc", S4: "fdc" },
      etapes: [
        { texte: "Au repos : rien ne bouge", verifier: { KM1: false, KM2: false }, si: "Au départ, seule l'étape initiale 0 est active, et elle n'a pas d'action." },
        { texte: "dcy : le chariot part à droite", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true, KM2: false }, si: "La transition 0 → 1 (dcy) et l'action KM1 de l'étape 1 étaient déjà là : ne les efface pas." },
        { texte: "Il arrive à droite (b) : il repart à gauche", faire: [["basculer", "S4"]], verifier: { KM1: false, KM2: true }, si: "Quand b passe à 1, il faut passer de l'étape 1 à une étape qui commande KM2 : ajoute l'étape 2 (action KM2) et la transition 1 → 2 (réceptivité b)." },
        { texte: "Il arrive à gauche (a) : il s'arrête", faire: [["basculer", "S4"], ["basculer", "S3"]], verifier: { KM1: false, KM2: false }, si: "Quand a passe à 1, le GRAFCET doit revenir à l'étape 0 : ajoute la transition 2 → 0 avec la réceptivité a." },
        { texte: "Il attend un nouveau départ", faire: [["basculer", "S3"]], attendre: 600, verifier: { KM1: false, KM2: false }, si: "À l'étape 0, rien ne doit bouger tant qu'on n'appuie pas sur dcy." },
        { texte: "dcy : il repart à droite", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true, KM2: false }, si: "Après un aller-retour, dcy doit relancer un cycle : la dernière transition doit ramener à l'étape 0." }
      ] },
    { id: "d9-variateur", titre: "Relie l'automate au variateur", niveau: 3,
      resume: "Ordres de marche sur LI1 et LI2, consigne sur AI1.",
      consigne: "<p>Le programme de <b>API1</b> est prêt : <b>%Q0.0</b> = marche avant, <b>%Q0.1</b> = marche arrière, la sortie analogique <b>AQ0</b> = la consigne de vitesse (5 V ou 10 V avec S4). Câble l'automate au variateur <b>U1</b> :</p><ul><li><b>C0</b> (le commun des sorties) au <b>+24V</b> du variateur ;</li><li><b>%Q0.0</b> à <b>LI1</b>, <b>%Q0.1</b> à <b>LI2</b> ;</li><li><b>AQ0</b> à <b>AI1</b>, et le <b>COM</b> du variateur au 0 V.</li></ul>",
      indice: "Une sortie à relais est un contact entre C0 et %Q0.0 : C0 reçoit le +24V du variateur, et quand le relais se ferme, le +24 V arrive sur LI1. AI1 se mesure par rapport à COM : relie COM au repère 0 V posé à côté.",
      depart() { return exempleVariateurApi(true); },
      exige: { API1: "automate", U1: "variateur", M1: "moteur", S1: "bouton", S2: "bouton", S3: "bouton" },
      etapes: [
        { texte: "Au repos : le moteur est arrêté", verifier: { U1: "arret", M1: "arret" }, si: "Le variateur ne doit tourner que sur un ordre de l'automate." },
        { texte: "S2 : marche avant, petite vitesse (25 Hz)", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 2500, verifier: { U1: 25, M1: "sens1" }, si: "Il faut le +24V du variateur sur C0, %Q0.0 sur LI1 (marche avant), et AQ0 sur AI1 (5 V donnent 25 Hz)." },
        { texte: "S4 : grande vitesse (50 Hz)", faire: [["basculer", "S4"]], attendre: 3000, verifier: { U1: 50 }, si: "Avec S4, l'automate envoie 10 V sur AQ0 : AQ0 doit aller sur AI1, et COM au 0 V." },
        { texte: "S1 : le moteur s'arrête (rampe de décélération)", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 3000, verifier: { U1: "arret", M1: "arret" }, si: "S1 coupe %Q0.0 : LI1 ne reçoit plus le +24 V et le variateur ralentit jusqu'à l'arrêt." },
        { texte: "S3 : marche arrière", faire: [["basculer", "S4"], ["appuyer", "S3"], ["relacher", "S3"]], attendre: 2500, verifier: { U1: "arriere", M1: "sens2" }, si: "La marche arrière, c'est %Q0.1 sur LI2." }
      ] },
    { id: "d10-potentiometre", titre: "Le potentiomètre de vitesse", niveau: 2,
      resume: "Câbler la consigne 0-10 V d'un variateur.",
      consigne: "<p>Le variateur <b>U1</b> prend sa consigne de vitesse sur <b>AI1</b> : 0 V donne 0 Hz, 10 V donnent 50 Hz. Câble le potentiomètre <b>R1</b> :</p><ul><li>sa borne <b>1</b> au <b>+10V</b> du variateur ;</li><li>son curseur <b>2</b> à <b>AI1</b> ;</li><li>sa borne <b>3</b> au <b>COM</b>.</li></ul><p class=\"discret\">S2 donne l'ordre de marche avant (LI1), S3 l'ordre de marche arrière (LI2). Pendant la simulation, règle R1 dans le panneau.</p>",
      indice: "Les trois bornes de R1 sont en face de +10V, AI1 et COM : trois petits fils horizontaux.",
      depart() { return exempleVariateurPot(true); },
      exige: { U1: "variateur", R1: "potentiometre", M1: "moteur", S2: "interrupteur", S3: "interrupteur" },
      etapes: [
        { texte: "S2 : le moteur tourne en avant (R1 à 50 % : 25 Hz)", faire: [["basculer", "S2"]], attendre: 3000, verifier: { U1: 25, M1: "sens1" }, si: "À 50 %, le curseur de R1 donne 5 V à AI1, donc 25 Hz. Relie 1 au +10V, 2 à AI1, 3 au COM." },
        { texte: "R1 à fond : 50 Hz", faire: [["regler", "R1", 1]], attendre: 3000, verifier: { U1: 50 }, si: "R1 à fond : le curseur est sur la borne 1, qui doit être au +10V." },
        { texte: "R1 à 20 % : 10 Hz", faire: [["regler", "R1", 0.2]], attendre: 4000, verifier: { U1: 10 }, si: "À 20 %, le curseur donne 2 V : la borne 3 doit être au COM (0 V)." },
        { texte: "S2 coupé, S3 : marche arrière", faire: [["basculer", "S2"], ["basculer", "S3"]], attendre: 3000, verifier: { U1: "arriere", M1: "sens2" }, si: "S3 commande LI2 (marche arrière) : il est déjà câblé, ne le change pas." }
      ] },
    { id: "d11-cuve", titre: "Remplis la cuve", niveau: 3,
      resume: "Programmer un remplissage automatique avec S et R.",
      consigne: "<p>Le câblage est fait : <b>S1</b> (arrêt, à ouverture) sur %I0.0, <b>S2</b> (marche) sur %I0.1, le capteur du niveau bas <b>B1</b> sur %I0.2 et celui du niveau haut <b>B2</b> sur %I0.3 ; la pompe <b>KM1</b> sur %Q0.0 et le voyant <b>H1</b> sur %Q0.1. Programme <b>API1</b> en Ladder :</p><ul><li><b>S2</b> met l'installation en service, <b>S1</b> la met hors service ;</li><li>en service, la pompe <b>démarre</b> quand l'eau descend sous B1, et <b>s'arrête</b> quand elle atteint B2 — elle ne repart pas avant d'être redescendue sous B1 ;</li><li>H1 est allumé quand la pompe tourne.</li></ul><p class=\"discret\">B1 vaut 1 quand l'eau est au-dessus du niveau bas, B2 quand elle atteint le niveau haut. L'eau est consommée en continu.</p>",
      indice: "Un bit %M0 (AUTO) : S2 le met à 1 (bobine S), S1 le remet à 0 (bobine R, avec un contact à ouverture car S1 est à ouverture). Puis : AUTO et non B1 → S KM1 ; B2 → R KM1. Une bobine simple « KM1 = non B2 » ferait repartir la pompe dès que l'eau baisse un peu.",
      depart() { return exempleCuve(true); },
      exige: { API1: "automate", KM1: "contacteur", H1: "voyant", S1: "bouton", S2: "bouton", B1: "capteur", B2: "capteur", PO1: "cuve" },
      etapes: [
        { texte: "S2 : mise en service. La cuve est à moitié pleine : la pompe attend", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: false }, si: "Au-dessus du niveau bas, la pompe ne doit pas tourner." },
        { texte: "L'eau descend sous B1 : la pompe démarre", attendre: 8000, verifier: { KM1: true, H1: true }, si: "Quand B1 passe à 0 (l'eau sous le niveau bas), et que l'installation est en service, mets KM1 à 1 avec une bobine S. Et H1 suit KM1." },
        { texte: "L'eau atteint B2 : la pompe s'arrête, la cuve ne déborde pas", attendre: 10500, verifier: { KM1: false, PO1: "sans-debord" }, si: "Quand B2 passe à 1 (niveau haut), remets KM1 à 0 avec une bobine R." },
        { texte: "L'eau redescend un peu : la pompe ne repart pas tout de suite", attendre: 3000, verifier: { KM1: false }, si: "La pompe ne doit repartir que sous le niveau bas : utilise S et R plutôt qu'une bobine « KM1 = non B2 »." },
        { texte: "S1 : hors service. Même sous le niveau bas, la pompe ne repart pas", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 13000, verifier: { KM1: false }, si: "S1 doit mettre l'installation hors service (le bit AUTO à 0), et la pompe ne doit démarrer qu'en service." },
        { texte: "S2 : remise en service, la pompe repart", faire: [["appuyer", "S2"], ["relacher", "S2"]], verifier: { KM1: true }, si: "En service et sous le niveau bas : la pompe doit démarrer." }
      ] },
    { id: "d12-va-et-vient", titre: "Le chariot revient tout seul", niveau: 3,
      resume: "Les deux contacts du fin de course S4 en logique câblée.",
      consigne: "<p>S2 lance le chariot vers la droite (<b>KM1</b>) ; S3, le fin de course de gauche, arrête déjà le retour. Il manque le fin de course de droite <b>S4</b> : pose ses deux contacts aux places vides.</p><ul><li>un contact <b>à ouverture</b> (11-12) qui coupe KM1 quand le chariot arrive à droite ;</li><li>un contact <b>à fermeture</b> (13-14) qui lance KM2 (le retour), en parallèle avec l'auto-maintien de KM2.</li></ul><p class=\"discret\">Sans S4, le chariot va forcer contre la butée de droite : le moteur se bloque, chauffe, et le relais thermique déclenche.</p>",
      indice: "Prends « Fin de course NF » et « Fin de course NO » dans la palette, repère S4 pour les deux. Le NF va sous S2 et KM1 (branche de gauche), le NO à côté du contact 13-14 de KM2 (branche de droite).",
      aide: aideVaEtVient,
      depart() { return exempleVaEtVient(true); },
      exige: { KM1: "contacteur", KM2: "contacteur", S2: "bouton", S3: "fdc", M1: "moteur", PO1: "chariot" },
      etapes: [
        { texte: "Au repos : le chariot est à gauche, rien ne bouge", verifier: { KM1: false, KM2: false, PO1: "gauche" }, si: "Au repos, aucun contacteur ne doit coller." },
        { texte: "S2 : le chariot part à droite", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KM1: true, KM2: false, M1: "sens1" }, si: "La branche de KM1 doit conduire : pose le contact à ouverture S4 (11-12) à la place vide, sous S2 et KM1." },
        { texte: "Il arrive à droite : KM1 retombe et KM2 le ramène", attendre: 4500, verifier: { KM1: false, KM2: true, M1: "sens2" }, si: "Quand le chariot actionne S4, son contact à ouverture coupe KM1 et son contact à fermeture lance KM2." },
        { texte: "Il revient à gauche et s'arrête sur S3", attendre: 4500, verifier: { KM1: false, KM2: false, PO1: "gauche" }, si: "KM2 doit se maintenir après le départ de S4 (son contact 13-14), et S3 l'arrête à gauche." },
        { texte: "Le chariot n'a jamais forcé contre une butée, F1 n'a pas déclenché", verifier: { PO1: "sans-butee", F1: false }, si: "Le moteur doit s'arrêter sur les fins de course, avant les butées." }
      ] },
    { id: "d13-tapis", titre: "Compte les caisses", niveau: 3,
      resume: "Programmer un compteur (CTU) en Ladder : le tapis s'arrête après 5 caisses.",
      consigne: "<p>Le câblage est fait : <b>S1</b> (arrêt, à ouverture) sur %I0.0, <b>S2</b> (marche) sur %I0.1, <b>S3</b> (acquittement) sur %I0.2, et la cellule <b>B1</b>, qui voit passer les caisses, sur %I0.3 ; le moteur du tapis <b>KM1</b> sur %Q0.0 et le voyant <b>H1</b> (lot complet) sur %Q0.1. Programme <b>API1</b> en Ladder :</p><ul><li><b>S2</b> fait démarrer le tapis, <b>S1</b> l'arrête ;</li><li>chaque caisse qui passe devant B1 est comptée : à la <b>5e caisse</b>, le tapis s'arrête et <b>H1</b> s'allume ;</li><li>tant que le lot n'est pas acquitté, S2 ne relance pas le tapis ; <b>S3</b> acquitte : H1 s'éteint et le compte repart de 0.</li></ul><p class=\"discret\">Une caisse passe devant B1 toutes les 1,8 s environ.</p>",
      indice: "Un compteur CTU %C0 réglé à 5, commandé par un contact B1 : il compte chaque front montant. Le contact %C0 vaut 1 quand le compte est atteint. Puis : S2 et non %C0 → S KM1 ; S1 (contact à ouverture, car S1 est à ouverture) ou %C0 → R KM1 ; %C0 → H1 ; S3 → R %C0.",
      depart() { return exempleTapis(true); },
      exige: { API1: "automate", KM1: "contacteur", H1: "voyant", S1: "bouton", S2: "bouton", S3: "bouton", B1: "capteur", PO1: "tapis" },
      etapes: [
        { texte: "Au repos : le tapis est arrêté", verifier: { KM1: false, H1: false }, si: "Au repos, KM1 ne doit pas être alimenté." },
        { texte: "S2 : le tapis démarre et reste en marche", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KM1: true, M1: "sens1" }, si: "S2 doit mettre KM1 à 1 avec une bobine S, pour que le tapis continue quand on lâche S2." },
        { texte: "Après la 5e caisse, le tapis s'arrête et H1 s'allume", attendre: 11200, verifier: { KM1: false, H1: true, PO1: 5 }, si: "Compte les caisses avec un compteur CTU %C0 réglé à 5 et commandé par B1 ; quand %C0 est atteint, remets KM1 à 0 (bobine R) et allume H1." },
        { texte: "S2 : le tapis ne repart pas tant que le lot n'est pas acquitté", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KM1: false }, si: "Mets un contact à ouverture %C0 en série avec S2 : on ne relance pas un lot complet." },
        { texte: "S3 : acquittement, H1 s'éteint", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 200, verifier: { H1: false }, si: "S3 doit remettre le compteur à 0 (bobine R sur %C0)." },
        { texte: "S2 : un nouveau lot de 5 caisses, puis arrêt", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 9600, verifier: { KM1: false, H1: true, PO1: 10 }, si: "Après l'acquittement, le compte repart de 0 : 5 nouvelles caisses, et le tapis s'arrête." },
        { texte: "S3 puis S2 : le tapis repart", faire: [["appuyer", "S3"], ["relacher", "S3"], ["appuyer", "S2"], ["relacher", "S2"]], attendre: 600, verifier: { KM1: true, H1: false }, si: "Après S3, le compte est à 0 : S2 doit relancer le tapis." },
        { texte: "S1 : le tapis s'arrête tout de suite", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 300, verifier: { KM1: false }, si: "S1 (à ouverture) doit remettre KM1 à 0 : un contact à ouverture S1 sur la bobine R." }
      ] },
    { id: "d14-tri", titre: "Deux choses en même temps", niveau: 3,
      resume: "GRAFCET : divergence et convergence en ET (le tapis et l'aiguillage).",
      consigne: "<p>Sur ce tapis de tri, deux choses se passent <b>en même temps</b> : le tapis avance (étapes 10 et 11), et l'aiguillage envoie une caisse sur deux dans le bac 2 (étapes 20 à 23 : <b>YV1</b> fait sortir le vérin, qui bascule le volet). Les étapes sont écrites, avec les transitions de chaque branche. Il manque deux transitions dans le GRAFCET de <b>API1</b> :</p><ul><li>la <b>divergence en ET</b> : de l'étape 0 vers les étapes 10 <b>et</b> 20 à la fois, quand on appuie sur <b>S2</b> et que le vérin est rentré (<b>S4</b>) ;</li><li>la <b>convergence en ET</b> : des étapes 11 <b>et</b> 23 vers l'étape 30 (H1, lot complet), quand le vérin est rentré (<b>S4</b>).</li></ul><p class=\"discret\">Une transition peut partir de plusieurs étapes et aller vers plusieurs étapes : écris « 10, 20 » dans la case « vers ».</p>",
      indice: "Ajoute la transition de 0 vers « 10, 20 » avec la réceptivité S2 · S4 : les deux branches démarrent ensemble. Puis la transition de « 11, 23 » vers 30 avec la réceptivité S4 : on attend que les deux branches aient fini.",
      depart() { return exempleTri(true); },
      exige: { API1: "automate", KM1: "contacteur", YV1: "electrovanne", H1: "voyant", S2: "bouton", S3: "bouton", S4: "fdc", S5: "fdc", B1: "capteur", PO1: "tri" },
      etapes: [
        { texte: "Au repos : rien ne bouge", verifier: { KM1: false, YV1: false, H1: false }, si: "Au départ, seule l'étape initiale 0 est active." },
        { texte: "S2 : le tapis avance, et l'aiguillage attend la première caisse", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KM1: true, API1: "X20" }, si: "La transition qui part de l'étape 0 doit activer les étapes 10 et 20 en même temps : une seule transition, « vers » = 10, 20, réceptivité S2 · S4." },
        { texte: "Les caisses tombent une fois dans le bac 1, une fois dans le bac 2", attendre: 11000, verifier: { PO1: [2, 1], KM1: true }, si: "Les deux branches doivent tourner ensemble : pendant que le tapis avance (étape 10), l'aiguillage alterne (étapes 20, 21, 22)." },
        { texte: "Après 6 caisses : le tapis s'arrête, H1 s'allume (lot complet)", attendre: 5300, verifier: { PO1: [3, 3], KM1: false, H1: true }, si: "Ajoute la convergence en ET : une transition de « 11, 23 » vers 30, réceptivité S4. L'étape 30 ne s'active que quand les deux branches ont fini." },
        { texte: "S3 : acquittement, H1 s'éteint", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 200, verifier: { H1: false, KM1: false }, si: "La transition 30 → 0 (S3) était déjà là : ne l'efface pas." },
        { texte: "S2 : un nouveau lot, trié de la même façon", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 12000, verifier: { PO1: [6, 6], KM1: false, H1: true }, si: "Après l'acquittement, le GRAFCET revient à l'étape 0 et S2 relance les deux branches." }
      ] },
    { id: "d15-defaut", titre: "Le vérin se bloque", niveau: 3,
      resume: "GRAFCET de surveillance : temporisation, défaut, voyant clignotant, acquittement.",
      consigne: "<p>Le tapis de tri marche, mais si la tige du vérin se bloque, personne ne s'en aperçoit. Un deuxième GRAFCET doit <b>surveiller le vérin</b>. Ses étapes sont écrites : <b>50</b> (initiale : surveillance) et <b>51</b> (défaut : « H2 si %S6 », H2 clignote). À toi :</p><ul><li>la transition de <b>50 vers 51</b> : YV1 est commandée depuis 1 s (étape 21) et la tige n'est toujours pas sortie : <b>t/X21/1s · /S5</b> ;</li><li>la transition de <b>51 vers 50</b> : l'opérateur acquitte avec <b>↑S3</b> ;</li><li>dans l'étape <b>10</b>, la condition <b>/X51</b> sur l'action KM1 (« si… ») : pendant le défaut, le tapis s'arrête.</li></ul><p class=\"discret\">Pour essayer : en simulation, « Bloquer la tige » dans la carte du tapis, puis « Débloquer la tige » et S3.</p>",
      indice: "X21 vaut 1 pendant l'étape 21, et t/X21/1s devient vrai 1 s après son activation. La transition 50 → 51 : t/X21/1s · /S5. Pour KM1 : dans l'étape 10, écris /X51 dans la case « si… » de l'action.",
      depart() { return exempleTriSurveille(true); },
      exige: { API1: "automate", KM1: "contacteur", YV1: "electrovanne", H1: "voyant", H2: "voyant", S2: "bouton", S3: "bouton", S4: "fdc", S5: "fdc", B1: "capteur", PO1: "tri" },
      etapes: [
        { texte: "Au repos : rien ne bouge, H2 éteint", verifier: { KM1: false, YV1: false, H2: false } },
        { texte: "S2 : le tapis avance, la surveillance (étape 50) attend", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KM1: true, API1: "X50" }, si: "L'étape initiale 50 doit être active avec l'étape 0 : ne décoche pas « initiale »." },
        { texte: "Panne : la tige se bloque. Après la 1re caisse, YV1 commande le vérin, mais S5 ne vient pas : 1 s plus tard, défaut (étape 51)", faire: [["coincer", "PO1", true]], attendre: 7700, verifier: { YV1: true, API1: "X51" }, si: "Le défaut n'est pas vu : ajoute la transition de 50 vers 51, réceptivité t/X21/1s · /S5 (YV1 depuis 1 s, et toujours pas S5)." },
        { texte: "Pendant le défaut, le tapis s'arrête", verifier: { KM1: false }, si: "L'étape 51 est active, mais le tapis avance encore : dans l'étape 10, mets la condition /X51 sur l'action KM1 (case « si… »)." },
        { texte: "H2 clignote : allumé…", verifier: { H2: true }, si: "Dans l'étape 51, l'action doit rester « H2 si %S6 »." },
        { texte: "… puis éteint une demi-seconde", attendre: 500, verifier: { H2: false, KM1: false } },
        { texte: "La tige est débloquée : elle sort (S5), mais rien ne repart sans acquittement", faire: [["coincer", "PO1", false]], attendre: 700, verifier: { S5: true, KM1: false, API1: "X51" }, si: "Le défaut doit rester jusqu'à l'acquittement par S3 : la transition 51 → 50 se fait sur ↑S3, pas sur S5." },
        { texte: "S3 : acquittement, H2 s'éteint et le tapis repart", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 300, verifier: { API1: "X50", KM1: true, H2: false }, si: "Ajoute la transition de 51 vers 50, réceptivité ↑S3." },
        { texte: "Le lot se termine : 3 caisses dans chaque bac, H1", attendre: 9000, verifier: { PO1: [3, 3], KM1: false, H1: true, H2: false }, si: "Après l'acquittement, le tri doit reprendre normalement : la caisse suivante va dans le bac 2." }
      ] }
,
    { id: "d16-deux-postes", titre: "Deux postes de commande", niveau: 2,
      resume: "Un deuxième arrêt et une deuxième marche, plus loin.",
      consigne: "<p>Le moteur doit pouvoir être commandé de <b>deux endroits</b> : S1 (arrêt) et S2 (marche) sont câblés ; ajoute <b>S3</b> (deuxième arrêt, à ouverture) et <b>S4</b> (deuxième marche, à fermeture), déjà posés à droite.</p><p class=\"discret\">N'importe quel arrêt arrête, n'importe quelle marche démarre.</p>",
      indice: "Les arrêts se mettent en série (un seul ouvert suffit à tout couper), les marches en parallèle (une seule fermée suffit à alimenter KM1). S4 se branche donc aux mêmes bornes que S2, et S3 dans le fil, entre S1 et S2.",
      aide: aideDeuxPostes,
      depart() { return departDeuxPostes(); },
      exige: { S1: "bouton", S2: "bouton", S3: "bouton", S4: "bouton", KM1: "contacteur", M1: "moteur" },
      etapes: [
        { texte: "S2 : le moteur démarre", faire: marche, verifier: { KM1: true }, si: "S2 doit toujours démarrer le moteur." },
        { texte: "S3, le deuxième arrêt : il s'arrête", faire: [["appuyer", "S3"], ["relacher", "S3"]], verifier: { KM1: false }, si: "S3 doit couper KM1 comme S1 : mets-le en série avec S1, dans le fil qui va vers S2." },
        { texte: "S4, la deuxième marche : il redémarre", faire: [["appuyer", "S4"], ["relacher", "S4"]], verifier: { KM1: true }, si: "S4 doit démarrer le moteur comme S2 : branche-le en parallèle sur S2 (mêmes bornes)." },
        { texte: "S1 : il s'arrête", faire: arret, verifier: { KM1: false }, si: "S1 doit toujours arrêter le moteur." },
        { texte: "S3 appuyé : S2 ne peut pas démarrer le moteur", faire: [["appuyer", "S3"], ["appuyer", "S2"]], verifier: { KM1: false }, si: "Quand on tient S3, rien ne doit pouvoir démarrer : S3 doit être sur le chemin commun, avant S2 et S4." },
        { texte: "On lâche tout : le moteur reste arrêté", faire: [["relacher", "S2"], ["relacher", "S3"]], verifier: { KM1: false } },
        { texte: "S1 appuyé : S4 ne peut pas démarrer le moteur", faire: [["appuyer", "S1"], ["appuyer", "S4"]], verifier: { KM1: false }, si: "S4 ne doit pas contourner S1 : branche-le sous les arrêts, à côté de S2." }
      ] },
    { id: "d17-a-coups", titre: "Marche continue et marche par à-coups", niveau: 3,
      resume: "S2 : marche continue. S3 : le moteur ne tourne que tant qu'on appuie.",
      consigne: "<p>S2 démarre le moteur, qui reste en marche (auto-maintien), S1 l'arrête. Ajoute la <b>marche par à-coups</b> avec <b>S3</b> : tant qu'on appuie sur S3, le moteur tourne ; quand on le lâche, il s'arrête, <b>même s'il y a l'auto-maintien</b>.</p><p class=\"discret\">S3 a deux contacts, déjà posés : un à fermeture (13-14) et un à ouverture (21-22). Ils bougent ensemble.</p>",
      indice: "S3 13-14 en parallèle sur S2 fait démarrer KM1. Pour que KM1 ne reste pas collé quand on lâche S3, il faut couper l'auto-maintien pendant qu'on appuie : S3 21-22 en série avec le contact KM1 13-14, dans la branche d'auto-maintien.",
      depart() { return departACoups(); },
      exige: { S1: "bouton", S2: "bouton", S3: "bouton", KM1: "contacteur", M1: "moteur" },
      etapes: [
        { texte: "J'appuie sur S3 : le moteur tourne", faire: [["appuyer", "S3"]], verifier: { KM1: true, M1: "marche" }, si: "S3 (13-14) doit alimenter KM1 : branche-le en parallèle sur S2." },
        { texte: "Je lâche S3 : il s'arrête (à-coups)", faire: [["relacher", "S3"]], verifier: { KM1: false }, si: "KM1 reste collé par son auto-maintien. Mets S3 21-22 (à ouverture) en série avec le contact KM1 13-14 : en appuyant sur S3, on coupe l'auto-maintien." },
        { texte: "S2 : marche continue, il reste en marche", faire: marche, verifier: { KM1: true }, si: "S2 doit garder la marche continue : l'auto-maintien doit marcher quand S3 est au repos." },
        { texte: "S1 : il s'arrête", faire: arret, verifier: { KM1: false } },
        { texte: "S3 de nouveau : il tourne…", faire: [["appuyer", "S3"]], verifier: { KM1: true } },
        { texte: "… et s'arrête quand je lâche", faire: [["relacher", "S3"]], verifier: { KM1: false } }
      ] },
    { id: "d18-etoile-triangle", titre: "Le passage en triangle", niveau: 3,
      resume: "Les deux contacts temporisés du relais KA1.",
      consigne: "<p>Le démarrage étoile-triangle est câblé, sauf les <b>deux contacts temporisés de KA1</b> (relais temporisé travail, 3 s). Pose-les dans les trous : <b>KA1 55-56</b> (à ouverture, temporisé) au-dessus de KM2 (étoile) et <b>KA1 67-68</b> (à fermeture, temporisé) au-dessus de KM3 (triangle).</p><p class=\"discret\">Dans « Contacteurs et relais » : « Contact temporisé ». Donne-lui le repère KA1.</p>",
      indice: "Au démarrage, KA1 est alimenté avec KM1. Pendant 3 s, son contact 55-56 reste fermé (étoile) et 67-68 reste ouvert ; au bout de 3 s, ils basculent : KM2 retombe, KM3 colle (triangle). Les contacts 21-22 de KM2 et KM3 empêchent les deux de coller en même temps.",
      depart() { return departEtoileTriangle(); },
      exige: { S1: "bouton", S2: "bouton", KM1: "contacteur", KM2: "contacteur", KM3: "contacteur", KA1: "travail", M1: "moteur" },
      etapes: [
        { texte: "S2 : KM1 et KM2, le moteur démarre en étoile", faire: marche, attendre: 500, verifier: { KM1: true, KM2: true, KM3: false, M1: "etoile" }, si: "KM2 (étoile) doit coller tout de suite avec KM1 : le contact KA1 55-56 est fermé tant que les 3 s ne sont pas passées." },
        { texte: "3 s plus tard : KM2 retombe, KM3 colle, le moteur passe en triangle", attendre: 3000, verifier: { KM1: true, KM2: false, KM3: true, M1: "triangle" }, si: "Au bout de 3 s, KA1 55-56 doit s'ouvrir (KM2 retombe) et KA1 67-68 se fermer (KM3 colle) : contacts temporisés travail, repère KA1." },
        { texte: "S1 : tout s'arrête", faire: arret, attendre: 300, verifier: { KM1: false, KM2: false, KM3: false, M1: "arret" } },
        { texte: "S2 : le cycle recommence en étoile", faire: marche, attendre: 500, verifier: { KM2: true, KM3: false, M1: "etoile" }, si: "Après un arrêt, KA1 doit repartir de zéro : le moteur redémarre en étoile." }
      ] },
    { id: "d19-cascade", titre: "Deux tapis en cascade", niveau: 3,
      resume: "M2 ne démarre que si M1 tourne ; quand M1 s'arrête, M2 aussi.",
      consigne: "<p>Le tapis M2 déverse sur le tapis M1 : <b>M2 ne doit tourner que si M1 tourne</b>. Pour l'instant, S4 démarre M2 même quand M1 est arrêté. Modifie la commande de KM2 pour que M2 <b>ne démarre pas</b> sans M1, et <b>s'arrête</b> dès que M1 s'arrête (S1 ou surcharge de F1).</p><p class=\"discret\">Il y a de la place entre KM2 et ses boutons, sur le long fil.</p>",
      indice: "Un contact à fermeture de KM1 (43-44) en série dans la branche de KM2 : tant que KM1 n'est pas collé, KM2 ne peut pas être alimenté ; quand KM1 retombe, le contact s'ouvre et KM2 retombe aussi.",
      depart() { return departCascade(); },
      exige: { S1: "bouton", S2: "bouton", S3: "bouton", S4: "bouton", KM1: "contacteur", KM2: "contacteur", M1: "moteur", M2: "moteur" },
      etapes: [
        { texte: "S4 seul : M2 ne démarre pas, M1 est arrêté", faire: [["appuyer", "S4"], ["relacher", "S4"]], verifier: { KM2: false }, si: "M2 démarre alors que M1 est arrêté : mets un contact KM1 à fermeture en série avec KM2." },
        { texte: "S2 : M1 démarre", faire: marche, verifier: { KM1: true, KM2: false } },
        { texte: "S4 : M2 démarre", faire: [["appuyer", "S4"], ["relacher", "S4"]], verifier: { KM1: true, KM2: true }, si: "Quand M1 tourne, S4 doit démarrer M2 (et l'auto-maintien de KM2 le garder)." },
        { texte: "S3 : M2 s'arrête, M1 continue", faire: [["appuyer", "S3"], ["relacher", "S3"]], verifier: { KM1: true, KM2: false } },
        { texte: "S4 : M2 repart", faire: [["appuyer", "S4"], ["relacher", "S4"]], verifier: { KM2: true } },
        { texte: "S1 : M1 s'arrête, et M2 avec lui", faire: arret, verifier: { KM1: false, KM2: false }, si: "Quand KM1 retombe, KM2 doit retomber aussi : son contact KM1 doit être dans le chemin de KM2, y compris l'auto-maintien." },
        { texte: "Les deux en marche, puis surcharge de M1 : les deux s'arrêtent", faire: [["appuyer", "S2"], ["relacher", "S2"], ["appuyer", "S4"], ["relacher", "S4"], ["surcharge", "F1"]], verifier: { KM1: false, KM2: false, M2: "arret" } }
      ] },
    { id: "d20-feux", titre: "Les feux du carrefour", niveau: 3,
      resume: "Un GRAFCET avec des temporisations : vert 5 s, orange 2 s.",
      consigne: "<p>Le câblage est fait : <b>S1</b> (arrêt, à ouverture) sur %I0.0, <b>S2</b> (marche) sur %I0.1 ; voie 1 : <b>H1</b> vert, <b>H2</b> orange, <b>H3</b> rouge sur %Q0.0 à %Q0.2 ; voie 2 : <b>H4</b> vert, <b>H5</b> orange, <b>H6</b> rouge sur %Q0.3 à %Q0.5. Programme <b>API1</b> en GRAFCET :</p><ul><li>S2 : la voie 1 passe au <b>vert 5 s</b>, puis à l'<b>orange 2 s</b>, pendant que la voie 2 est au rouge ;</li><li>puis la voie 2 au vert 5 s, à l'orange 2 s, pendant que la voie 1 est au rouge ; et ainsi de suite ;</li><li><b>S1</b> : tout s'éteint (retour à l'étape initiale).</li></ul>",
      indice: "Quatre étapes après l'étape 0 : 1 (H1, H6), 2 (H2, H6), 3 (H3, H4), 4 (H3, H5). Les transitions : t/X1/5s, t/X2/2s, t/X3/5s, t/X4/2s (la dernière revient à l'étape 1). Pour S1 : une transition /S1 de chaque étape vers 0, et « · S1 » sur les temporisations, pour qu'une seule soit franchie à la fois.",
      depart() { return exempleFeux(true); },
      exige: { API1: "automate", S1: "bouton", S2: "bouton", H1: "voyant", H2: "voyant", H3: "voyant", H4: "voyant", H5: "voyant", H6: "voyant" },
      etapes: [
        { texte: "Au repos : tous les feux sont éteints", verifier: { H1: false, H2: false, H3: false, H4: false, H5: false, H6: false }, si: "Avant S2, aucune action : l'étape initiale (0) n'allume rien." },
        { texte: "S2 : voie 1 au vert, voie 2 au rouge", faire: marche, attendre: 1000, verifier: { H1: true, H6: true, H2: false, H3: false, H4: false, H5: false }, si: "S2 fait passer de l'étape 0 à l'étape 1, qui allume H1 et H6." },
        { texte: "Au bout de 5 s : voie 1 à l'orange", attendre: 4500, verifier: { H2: true, H6: true, H1: false }, si: "La transition 1 → 2 : t/X1/5s (5 s après l'activation de l'étape 1)." },
        { texte: "2 s d'orange, puis voie 1 au rouge, voie 2 au vert", attendre: 2000, verifier: { H3: true, H4: true, H2: false, H6: false }, si: "La transition 2 → 3 : t/X2/2s. L'étape 3 allume H3 et H4." },
        { texte: "5 s plus tard : voie 2 à l'orange", attendre: 5000, verifier: { H3: true, H5: true, H4: false }, si: "La transition 3 → 4 : t/X3/5s ; l'étape 4 allume H3 et H5." },
        { texte: "2 s plus tard : le cycle recommence", attendre: 2000, verifier: { H1: true, H6: true, H3: false, H5: false }, si: "La transition 4 → 1 : t/X4/2s (on revient à l'étape 1, pas à l'étape 0)." },
        { texte: "S1 : tout s'éteint", faire: arret, attendre: 300, verifier: { H1: false, H2: false, H3: false, H4: false, H5: false, H6: false }, si: "S1 doit ramener à l'étape 0 : une transition /S1 de chaque étape (1 à 4) vers 0." }
      ] },
    { id: "d21-barriere", titre: "La barrière du parking", niveau: 3,
      resume: "Programmer la barrière levante du labo, sans jamais toucher une voiture.",
      consigne: "<p>La barrière est câblée (comme celle du labo) : <b>S2</b> (badge) sur %I0.0, <b>S3</b> (barrière levée) et <b>S4</b> (baissée) sur %I0.1 et %I0.2, les boucles <b>B1</b> (amont) et <b>B2</b> (aval) sur %I0.3 et %I0.4 ; <b>KM1</b> lève la lisse, <b>KM2</b> la baisse, <b>H1</b> vert, <b>H2</b> rouge sur %Q0.0 à %Q0.3. Programme <b>API1</b> en GRAFCET :</p><ul><li>au repos, feu rouge ;</li><li>une voiture sur B1 <b>et</b> le badge : la lisse se lève jusqu'à S3, puis feu vert ;</li><li>la voiture passe sur B2 ; quand elle a <b>quitté B2</b>, la lisse se baisse jusqu'à S4 ;</li><li>la lisse ne doit <b>jamais toucher une voiture</b>.</li></ul><p class=\"discret\">Pour essayer : « Une voiture arrive » dans la carte de la barrière (simulation).</p>",
      indice: "Étapes : 0 (H2) → B1 · S2 → 1 (KM1, H2) → S3 → 2 (H1) → B2 → 3 (H2) → /B2 → 4 (KM2, H2) → S4 → 0. La transition /B2 (B2 redevient libre) garantit que la voiture est passée. Bonus : 4 → 1 sur B2 (une voiture arrive sous la lisse pendant la descente : on remonte).",
      depart() { return exempleBarriere(true); },
      exige: { API1: "automate", S2: "bouton", S3: "fdc", S4: "fdc", B1: "capteur", B2: "capteur", KM1: "contacteur", KM2: "contacteur", H1: "voyant", H2: "voyant", PO1: "barriere" },
      etapes: [
        { texte: "Au repos : barrière baissée, feu rouge", verifier: { S4: true, H2: true, H1: false, KM1: false }, si: "L'étape initiale doit allumer H2 (feu rouge)." },
        { texte: "Badge sans voiture : la lisse ne bouge pas", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 500, verifier: { KM1: false }, si: "La lisse ne doit se lever que si une voiture est sur la boucle B1 : B1 · S2." },
        { texte: "Une voiture arrive sur la boucle amont B1", faire: [["voiture", "PO1"]], attendre: 4200, verifier: { B1: true, KM1: false } },
        { texte: "Badge : la lisse se lève", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KM1: true }, si: "Avec une voiture sur B1 et le badge, KM1 doit lever la lisse." },
        { texte: "Levée : le moteur s'arrête sur S3", attendre: 3000, verifier: { S3: true, KM1: false, PO1: "levee" }, si: "KM1 doit s'arrêter quand S3 est actionné : sinon le moteur force contre la butée." },
        { texte: "La voiture a quitté la boucle aval : la lisse se baisse", attendre: 4500, verifier: { B2: false, KM2: true }, si: "Quand la voiture a quitté B2 (B2 repasse à 0), KM2 doit baisser la lisse." },
        { texte: "Baissée : arrêt sur S4 ; la voiture est passée sans être touchée", attendre: 3600, verifier: { S4: true, KM2: false, H2: true, PO1: 1 }, si: "KM2 doit s'arrêter sur S4, et la lisse ne doit jamais toucher la voiture : ne baisse pas avant qu'elle ait quitté B2." },
        { texte: "Deux voitures à la suite", faire: [["voiture", "PO1"], ["voiture", "PO1"]], attendre: 4500, verifier: { B1: true } },
        { texte: "Un badge : elles passent toutes les deux sans être touchées, puis la lisse se baisse", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 18000, verifier: { PO1: 3, S4: true }, si: "La lisse a touché une voiture, ou ne s'est pas rebaissée : attends que B2 soit libre (les deux voitures passées) avant de baisser." }
      ] },
    { id: "d22-monte-charge", titre: "Le monte-charge ralentit", niveau: 3,
      resume: "Programmer le monte-charge du labo : deux vitesses, et la porte.",
      consigne: "<p>Le monte-charge est câblé (automate et variateur U1, comme au labo) : S1 (arrêt, à ouverture), S2 (monter), S3 (descendre), S4 (porte fermée), B1 et B2 (cabine en bas, en haut), B3 et B4 (ralentissements en bas, en haut) sur les 8 entrées ; %Q0.0 → LI1 (montée), %Q0.1 → LI2 (descente), %Q0.2 → LI3 (petite vitesse : 10 Hz), %Q0.3 → LI4 (grande vitesse : 40 Hz). Programme <b>API1</b> en GRAFCET :</p><ul><li>S2 : la cabine monte en <b>grande vitesse</b>, passe en <b>petite vitesse</b> au ralentissement B4 et s'arrête en haut (B2) ;</li><li>S3 : pareil pour descendre (B3, puis B1) ;</li><li><b>porte ouverte</b> (S4 à 0) ou S1 : la cabine ne part pas, et s'arrête si elle roule.</li></ul>",
      indice: "Étapes : 0 → (S2 · /S3 · S4 · S1 · /B2) → 10 (MONTEE, GV) → B4 · S4 · S1 → 11 (MONTEE, PV) → B2 + /S4 + /S1 → 0 ; et 0 → (S3 · /S2 · S4 · S1 · /B1) → 20 (DESCENTE, GV) → B3 · S4 · S1 → 21 (DESCENTE, PV) → B1 + /S4 + /S1 → 0. Depuis 10 et 20 : /S4 + /S1 → 0.",
      depart() { return exempleMonteCharge(true); },
      exige: { API1: "automate", U1: "variateur", M1: "moteur", S1: "bouton", S2: "bouton", S3: "bouton", S4: "fdc", B1: "capteur", B2: "capteur", B3: "capteur", B4: "capteur", PO1: "montecharge" },
      etapes: [
        { texte: "Au repos : la cabine en bas, porte fermée, rien ne tourne", verifier: { B1: true, S4: true, U1: "arret" } },
        { texte: "S2 : la cabine monte en grande vitesse (40 Hz)", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 3000, verifier: { U1: 40, PO1: "en-route" }, si: "S2 doit donner l'ordre de montée (LI1) en grande vitesse (LI4 : 40 Hz)." },
        { texte: "Au ralentissement B4 : petite vitesse ; elle arrive en haut en douceur", attendre: 10000, verifier: { B2: true, U1: "arret", PO1: "douce" }, si: "À B4, passe en petite vitesse (LI3 au lieu de LI4) ; à B2, arrête : sinon la cabine arrive trop vite, ou force contre la butée." },
        { texte: "S3 : elle redescend et arrive en bas en douceur", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 13000, verifier: { B1: true, U1: "arret", PO1: "douce" }, si: "S3 : descente (LI2) en grande vitesse, petite vitesse à B3, arrêt à B1." },
        { texte: "Porte ouverte : S2 ne fait rien", faire: [["ouvrir", "PO1"], ["appuyer", "S2"], ["relacher", "S2"]], attendre: 1500, verifier: { PO1: "bas", U1: "arret" }, si: "La cabine ne doit jamais partir porte ouverte : S4 dans la condition de départ." },
        { texte: "Porte refermée, S2 : elle part", faire: [["fermer", "PO1"], ["appuyer", "S2"], ["relacher", "S2"]], attendre: 3000, verifier: { PO1: "en-route" } },
        { texte: "On ouvre la porte en route : elle s'arrête", faire: [["ouvrir", "PO1"]], attendre: 2500, verifier: { U1: "arret", PO1: "douce" }, si: "Porte ouverte (S4 à 0) en route : retour à l'étape 0 (une transition /S4 depuis les étapes de marche)." }
      ] },
    { id: "d23-station", titre: "Les pompes en renfort", niveau: 3,
      resume: "Programmer la station de pompage du labo en Ladder : principale, renfort, alarme.",
      consigne: "<p>La station est câblée (comme celle du labo) : S1 (arrêt, à ouverture), S2 (marche), S3 (sélecteur : P3 à la place de P1), électrodes B1 (très bas, 10 %), B2 (bas, 30 %), B3 (haut, 70 %), B4 (très haut, 90 %) sur %I0.0 à %I0.6 ; KM1 (P1), KM2 (P2), KM3 (P3), H1 (alarme) sur %Q0.0 à %Q0.3. Programme <b>API1</b> en Ladder :</p><ul><li>S2 met en service, S1 hors service ;</li><li>sous l'électrode bas (B2 hors de l'eau), la <b>pompe principale</b> démarre : P1, ou <b>P3</b> si S3 est tourné ;</li><li>sous l'électrode très bas (B1), <b>P2 vient en renfort</b> ;</li><li>à l'électrode haut (B3), elles s'arrêtent ;</li><li><b>H1</b> : alarme si l'eau atteint B4, ou passe sous B1 en service.</li></ul>",
      indice: "Bits internes : %M0 (en service : S par S2, R par /S1), %M1 (principale : S par M0 · /B2, R par B3 + /M0), %M2 (renfort : S par M0 · /B1, R par B3 + /M0). Puis KM1 = M1 · /S3, KM3 = M1 · S3, KM2 = M2, H1 = B4 + M0 · /B1.",
      depart() { return exempleStation(true); },
      exige: { API1: "automate", S1: "bouton", S2: "bouton", S3: "selecteur", B1: "capteur", B2: "capteur", B3: "capteur", B4: "capteur", KM1: "contacteur", KM2: "contacteur", KM3: "contacteur", H1: "voyant", PO1: "station" },
      etapes: [
        { texte: "S2 : en service ; à 50 %, rien ne pompe", faire: marche, verifier: { KM1: false, KM2: false, KM3: false }, si: "Au-dessus de l'électrode bas, aucune pompe ne doit tourner." },
        { texte: "Sous l'électrode bas B2 : P1 pompe", attendre: 3200, verifier: { KM1: true, PO1: [true, false, false] }, si: "Quand B2 sort de l'eau (en service), la pompe principale P1 (KM1) doit démarrer, et rester en marche (S et R)." },
        { texte: "À l'électrode haut B3, P1 s'arrête ; jamais de débordement", attendre: 22000, verifier: { KM1: false, PO1: "sans-debord" }, si: "Quand B3 est dans l'eau, la pompe doit s'arrêter (R)." },
        { texte: "S3 tourné : P3 devient la pompe principale", faire: [["basculer", "S3"]], attendre: 6000, verifier: { KM3: true, KM1: false }, si: "S3 tourné : la pompe principale est P3 (KM3) au lieu de P1." },
        { texte: "P3 seule ne suffit pas : sous l'électrode très bas B1, P2 vient en renfort", attendre: 7000, verifier: { KM3: true, KM2: true }, si: "Quand B1 sort de l'eau, P2 (KM2) doit démarrer en plus." },
        { texte: "Elles remontent jusqu'au haut et s'arrêtent", attendre: 32000, verifier: { KM2: false, KM3: false, PO1: "sans-debord" }, si: "À B3, la principale et le renfort doivent s'arrêter." },
        { texte: "Consommation à 100 % : même à deux, l'eau passe sous B1 : alarme H1", faire: [["regler", "PO1", 1]], attendre: 12000, verifier: { KM3: true, KM2: true, H1: true }, si: "H1 doit s'allumer quand l'eau est sous l'électrode très bas, en service." },
        { texte: "S1 : hors service, tout s'arrête", faire: arret, attendre: 300, verifier: { KM1: false, KM2: false, KM3: false, H1: false }, si: "S1 doit mettre hors service : plus de pompe, plus d'alarme de niveau bas." }
      ] },
    { id: "d47-mc-labo", titre: "Programme le Twido du monte-charge", niveau: 3,
      resume: "Le vrai monte-charge du labo, son programme effacé : appels, renvois, arrêts aux étages, voyants, en Ladder.",
      consigne: "<p>Le monte-charge du labo est câblé comme le vrai (DEC Industrie), mais le programme de l'automate <b>AUT</b> (Twido) est effacé. Ses entrées : <b>S8</b> (appel étage 1), <b>S9</b> (renvoi étage 1), <b>S10</b> (renvoi étage 2), <b>S11</b> (appel étage 2) sur %I0.0 à %I0.3 ; <b>S12</b> (à ouverture : ouvert quand la cabine est en face de la porte de l'étage 1) sur %I0.4 ; <b>S13</b> et <b>S16</b> (portes de l'étage 2 et de l'étage 1 fermées) sur %I0.5 et %I0.8 ; <b>S14</b> et <b>S15</b> (la cabine à l'étage 1, à l'étage 2) sur %I0.6 et %I0.7 ; <b>KA1</b> 53-54 (en service) sur %I0.9. Ses sorties : %Q0.0 → <b>LI1</b> (montée), %Q0.1 → <b>LI2</b> (descente) du variateur, %Q0.2 → voyants rouges <b>L2</b>, <b>L3</b>, %Q0.5 → verts <b>L6</b>, <b>L7</b>, %Q0.6 → blancs <b>L8</b>, <b>L9</b>. Programme-le en Ladder :</p><ul><li>S8 ou S9 : la cabine <b>descend</b> à l'étage 1 et s'arrête à S14 ; S10 ou S11 : elle <b>monte</b> à l'étage 2 et s'arrête à S15 ;</li><li>elle ne part que <b>portes fermées</b> et <b>en service</b> ; une porte ouverte ou hors service : elle s'arrête, et ne repart pas toute seule ;</li><li>voyants : verts la cabine à l'étage 1, blancs à l'étage 2, rouges une porte ouverte.</li></ul><p class=\"discret\">S7 met en service (KA1). La porte : « Ouvrir la porte » dans la carte de PO1 (simulation).</p>",
      indice: "Comme le vrai programme : (S8 + S9) · S13 · S16 · KA1 · /LI1 → S %Q0.1 ; S14 + /KA1 + /S13 + /S16 → R %Q0.1 ; (S11 + S10) · S13 · S16 · KA1 · /LI2 → S %Q0.0 ; S15 + /KA1 + /S13 + /S16 → R %Q0.0 ; %Q0.5 = /S12 ; %Q0.6 = S15 ; %Q0.2 = /S13 + /S16. Bonus du vrai : les verts clignotent pendant la descente (+ LI2 · %S6), les blancs pendant la montée (+ LI1 · %S6), et le buzzer de l'étage sonne 2 s à l'arrivée (front montant de S14 ou S15, une temporisation sur %Q0.3 ou %Q0.4).",
      depart() { return exempleMonteChargeLabo({ sansProg: true, titre: "Défi · Monte-charge du labo : programme le Twido" }); },
      exige: { AUT: "automate", VAR1: "variateur", M1: "moteur", KA1: "contacteur", S8: "bouton", S9: "bouton", S10: "bouton", S11: "bouton", S12: "fdc", S13: "fdc", S14: "fdc", S15: "fdc", S16: "fdc", L2: "voyant", L6: "voyant", L8: "voyant", PO1: "montecharge" },
      etapes: [
        { texte: "Au repos : la cabine à l'étage 1, les voyants verts", verifier: { L6: true, L7: true, L8: false, L2: false, PO1: "etage1" }, si: "Les voyants verts (%Q0.5) s'allument quand la cabine est en face de l'étage 1 : S12 (%I0.4, à ouverture) est alors ouvert. Les rouges (%Q0.2) seulement si une porte est ouverte." },
        { texte: "S7 : en service", faire: [["appuyer", "S7"], ["relacher", "S7"]], attendre: 300, verifier: { KA1: true } },
        { texte: "S11 : la cabine monte", faire: [["appuyer", "S11"], ["relacher", "S11"]], attendre: 2000, verifier: { VAR1: "avant", M1: "sens1", L6: false }, si: "S11 (%I0.3), portes fermées (S13 %I0.5, S16 %I0.8), en service (KA1 %I0.9) : %Q0.0 (LI1, montée) à 1 avec S (set), pour qu'il reste à 1 quand on lâche S11." },
        { texte: "Elle s'arrête en face de l'étage 2 ; les voyants blancs", attendre: 9000, verifier: { PO1: "etage2", VAR1: "arret", L8: true, L9: true }, si: "S15 (%I0.7, la cabine à l'étage 2) doit remettre %Q0.0 à 0 (R). Les voyants blancs (%Q0.6) : S15." },
        { texte: "Porte ouverte : voyants rouges, et S8 ne fait rien", faire: [["porte", "PO1"], ["appuyer", "S8"], ["relacher", "S8"]], attendre: 1500, verifier: { L2: true, L3: true, VAR1: "arret", PO1: "etage2" }, si: "Les voyants rouges (%Q0.2) : une porte ouverte (/S13 + /S16). Et la cabine ne part jamais porte ouverte : S13 et S16 dans les conditions de départ." },
        { texte: "Porte refermée, S9 : la cabine descend", faire: [["porte", "PO1"], ["appuyer", "S9"], ["relacher", "S9"]], attendre: 2000, verifier: { VAR1: "arriere", M1: "sens2", L2: false }, si: "S8 (appel) ou S9 (renvoi), portes fermées, en service : %Q0.1 (LI2, descente) à 1 (S)." },
        { texte: "Elle s'arrête en face de l'étage 1", attendre: 9000, verifier: { PO1: "etage1", VAR1: "arret", L6: true }, si: "S14 (%I0.6, la cabine à l'étage 1) doit remettre %Q0.1 à 0 (R)." },
        { texte: "S10 (renvoi à l'étage 2) : elle monte", faire: [["appuyer", "S10"], ["relacher", "S10"]], attendre: 11000, verifier: { PO1: "etage2" }, si: "S10 (%I0.2) fait monter la cabine, comme S11." },
        { texte: "S8 (appel de l'étage 1) : elle redescend", faire: [["appuyer", "S8"], ["relacher", "S8"]], attendre: 11000, verifier: { PO1: "etage1" }, si: "S8 (%I0.0) fait descendre la cabine, comme S9." },
        { texte: "S11, puis S6 en route : hors service, la cabine s'arrête", faire: [["appuyer", "S11"], ["relacher", "S11"]], attendre: 2500, verifier: { VAR1: "avant" } },
        { faire: [["appuyer", "S6"], ["relacher", "S6"]], attendre: 2000, verifier: { KA1: false, VAR1: "arret" } },
        { texte: "S7 : remise en service, elle ne repart pas toute seule", faire: [["appuyer", "S7"], ["relacher", "S7"]], attendre: 2000, verifier: { KA1: true, VAR1: "arret" }, si: "Hors service (KA1, %I0.9, à 0), remets les ordres à 0 (R par /KA1) : sinon la cabine repart toute seule à la remise en service." },
        { texte: "S8 : elle revient à l'étage 1 ; jamais porte ouverte, jamais en surcourse", faire: [["appuyer", "S8"], ["relacher", "S8"]], attendre: 11000, verifier: { PO1: "etage1" } },
        { verifier: { PO1: "sur" }, si: "La cabine a bougé porte ouverte, ou dépassé un étage jusqu'à la surcourse : vérifie les conditions de départ et les arrêts (S14, S15)." }
      ] },
    { id: "d48-cine3s", titre: "Programme l'éclairage du Ciné 3S", niveau: 3,
      resume: "Le Ciné 3S du labo, la partie éclairage de son programme effacée : le gradateur en 0-10 V, la montée en 10 s, le fixe à fond, l'extinction, en ST.",
      consigne: "<p>Le Ciné 3S est câblé comme le vrai, et le programme de son automate <b>API1</b> (TSX 37, en ST) est complet, sauf la partie 6 : l'éclairage de la salle. À toi de l'écrire.</p>"
        + "<p><b>S5</b> (%I0.1) allume la salle : les rampes latérales <b>E4</b>, <b>E5</b> s'allument peu à peu, par le gradateur <b>GR1</b>. L'automate le commande en 0-10 V par sa sortie analogique %QW0.10 (<b>GRADATEUR</b>, en volts : 0, éteint ; 10, pleine lumière) : de 0 à 10 V en 10 s environ. Les rampes à fond, l'éclairage fixe s'allume : <b>KM3</b> (%Q0.6 : <b>E1</b>, <b>E2</b>). <b>S6</b> (%I0.2) éteint le fixe tout de suite, puis les rampes descendent, en 10 s. <b>H8</b> (le relais <b>KA4</b>, %Q0.9) reste allumé tant qu'une lampe l'est. L'arrêt d'urgence et le désenfumage (<b>DEFAUT</b>) éteignent tout, tout de suite, et la salle ne se rallume pas toute seule après.</p>"
        + "<p class=\"discret\">La simulation du spectacle (partie 5) lit <b>GRAD</b> (%MW208) : fais-le aller de 0 à 10000, puis GRADATEUR := GRAD / 1000. Pour essayer : Simuler, S4 (la mise en service), puis S5 ; la carte de la salle (PO1) donne l'éclairement en lux. Bonus, comme le vrai : en simulation (SIMU), les phases 2, 3, 4, 7, 8, 11 et 12 allument la salle, et le fixe s'allume aux phases 3 et 12.</p>",
      indice: "Une mémoire ECLAIRE : S5 la met à 1 ; S6 ou DEFAUT la remettent à 0. Un TON qui se relance tout seul donne un pas tous les dixièmes de seconde : TON(PAS, ((ECLAIRE AND GRAD < 10000) OR (NOT ECLAIRE AND GRAD > 0)) AND NOT PAS, T#100MS) ; à chaque PAS, GRAD monte ou descend de 100. Puis IF DEFAUT THEN GRAD := 0 ; GRADATEUR := GRAD / 1000 ; KM3 := ECLAIRE AND GRAD >= 10000 ; KA4 := GRAD > 0 OR KM3.",
      depart() { return exemple3sa({ sansEclairage: true, titre: "Défi · Ciné 3S : programme l'éclairage" }); },
      exige: { API1: "automate", GR1: "gradateur", KM3: "contacteur", KA4: "relais", E1: "luminaire", E4: "luminaire", H8: "voyant", PO1: "salle", S5: "bouton", S6: "bouton", AU: "au" },
      etapes: [
        { texte: "S4 : la mise en service ; la salle reste éteinte", faire: [["appuyer", "S4"], ["relacher", "S4"]], attendre: 500, verifier: { KM1: true, GR1: { uc: [0, 0.4] }, KM3: false, H8: false }, si: "Au départ, la salle est éteinte : GRADATEUR (%QW0) à 0 V, KM3 et KA4 à 0." },
        { texte: "S5 : les rampes s'allument peu à peu", faire: [["appuyer", "S5"], ["relacher", "S5"]], attendre: 5000, verifier: { GR1: { uc: [3, 7.5] }, E4: true, KM3: false, H8: true }, si: "S5 (%I0.1) lance la montée : GRADATEUR passe de 0 à 10 V en 10 s environ (5 s après S5 : entre 3 et 7,5 V). Une mémoire, pour que la montée continue quand on lâche S5. Et H8 (KA4, %Q0.9) dès qu'une lampe s'allume." },
        { texte: "Les rampes à fond : l'éclairage fixe", attendre: 7000, verifier: { GR1: { uc: [9.9, 10] }, KM3: true, E1: true, H8: true }, si: "Les rampes à fond (10 V), KM3 (%Q0.6) colle : l'éclairage fixe E1, E2." },
        { texte: "S6 : le fixe s'éteint tout de suite", faire: [["appuyer", "S6"], ["relacher", "S6"]], attendre: 500, verifier: { KM3: false, E4: true, H8: true }, si: "S6 (%I0.2) éteint le fixe (KM3) tout de suite ; les rampes, elles, descendent peu à peu." },
        { texte: "Les rampes descendent peu à peu", attendre: 4500, verifier: { GR1: { uc: [2.5, 7.5] }, E4: true }, si: "Les rampes descendent de 10 V à 0 en 10 s environ, sans s'éteindre d'un coup." },
        { texte: "La salle éteinte, H8 aussi", attendre: 7000, verifier: { GR1: { uc: [0, 0.4] }, E4: false, KM3: false, H8: false }, si: "À 0 V tout est éteint : H8 aussi (KA4 à 0)." },
        { texte: "S5, puis l'arrêt d'urgence", faire: [["appuyer", "S5"], ["relacher", "S5"]], attendre: 3000, verifier: { E4: true } },
        { faire: [["basculer", "AU"]], attendre: 300, verifier: { KM1: false, KM3: false, H8: false, GR1: { uc: [0, 0.4] } }, si: "L'arrêt d'urgence (DEFAUT) éteint tout, tout de suite : GRAD à 0, ECLAIRE à 0." },
        { texte: "AU déverrouillé, S4 : la salle ne se rallume pas toute seule", faire: [["basculer", "AU"], ["appuyer", "S4"], ["relacher", "S4"]], attendre: 2000, verifier: { KM1: true, GR1: { uc: [0, 0.4] }, E4: false, KM3: false, H8: false }, si: "Après l'arrêt d'urgence, il faut S5 pour rallumer : DEFAUT remet ECLAIRE (et GRAD) à 0." }
      ] },
    { id: "d24-differentiel", titre: "Le différentiel protège les personnes", niveau: 1,
      resume: "En schéma TT, câbler l'interrupteur différentiel pour qu'il coupe au défaut d'isolement.",
      consigne: "<p>Le réseau est en schéma <b>TT</b>. Si une phase touche la carcasse du moteur, le courant de défaut (environ 8 A) passe par la terre : c'est trop peu pour faire fondre les fusibles de Q1, et la carcasse reste à 153 V. Câble l'interrupteur différentiel <b>Q2</b> (300 mA), déjà posé, entre Q1 et KM1, sur les trois phases.</p><p class=\"discret\">Pour essayer : Simuler, S2, puis la carte « Défaut d'isolement » : U de M1.</p>",
      indice: "Q2 se câble comme les autres appareils de la colonne : ses bornes du haut (1, 3, 5) reçoivent les fils qui sortent de Q1 (2, 4, 6) ; ses bornes du bas (2, 4, 6) vont aux pôles de KM1 (1, 3, 5).",
      depart() { const b = plan("Le différentiel"); puissanceDifferentiel(b, false); commandeMA(b); return b.s; },
      exige: { Q1: "sectionneur", Q2: "differentiel", KM1: "contacteur", M1: "moteur" },
      etapes: [
        { texte: "S2 : le moteur démarre", faire: marche, attendre: 4000, verifier: { M1: "marche", Q2: false }, terre: ["M1"], si: "Le moteur doit démarrer : Q2 doit relier Q1 à KM1 sur les trois phases (1-2, 3-4, 5-6)." },
        { texte: "Défaut d'isolement sur M1 (U touche la carcasse) : Q2 coupe", faire: [["isolement", "M1", "U"]], attendre: 300, verifier: { Q2: true, M1: "arret" }, si: "Q2 doit être en amont du moteur : le courant de défaut passe par ses pôles et revient par la terre, il voit la différence." },
        { texte: "Défaut réparé, Q2 réarmé : S2 redémarre le moteur", faire: [["isolement", "M1", ""], ["rearmer", "Q2"]].concat(marche), attendre: 4000, verifier: { M1: "marche", Q2: false } }
      ] },
    { id: "d25-cos-phi", titre: "Relève le cos φ de l'atelier", niveau: 2,
      resume: "Mesurer P, Q et le cos φ à la tête de l'atelier, puis choisir la batterie de condensateurs.",
      consigne: "<p>Le fournisseur d'énergie demande un <b>cos φ d'au moins 0,93</b> à la tête de l'atelier (tan φ' = 0,40 au plus). La batterie <b>C1</b> est câblée, mais elle est trop petite (1 kvar).</p><p>1 · Simule, mets les deux moteurs en marche (S1, S2), pose l'<b>Analyseur</b> sur Q1 : relève P et Q.<br>2 · Calcule la batterie qu'il faut : <b>Q = P × (tan φ − tan φ')</b>.<br>3 · Arrête la simulation, clique sur C1 et choisis la batterie du catalogue <b>juste au-dessus</b> de ton calcul.</p><p class=\"discret\">Trop grosse, la batterie renvoie de la puissance réactive au réseau : le cos φ redescend (courant en avance).</p>",
      indice: "Avec les deux moteurs, l'analyseur donne à peu près P = 12,6 kW et Q = 9,5 kvar : tan φ = 0,75. Il faut enlever Q = 12,6 × (0,75 − 0,40) ≈ 4,4 kvar : dans le catalogue, la batterie juste au-dessus fait 5 kvar.",
      depart() { return atelierCompensation("Relève le cos φ", 1); },
      exige: { Q1: "sectionneur", KM3: "contacteur", C1: "condensateurs", M1: "moteur", M2: "moteur" },
      etapes: [
        { texte: "S1 et S2 : les deux moteurs tournent", faire: [["basculer", "S1"], ["basculer", "S2"]], attendre: 6000, verifier: { M1: "marche", M2: "marche" } },
        { texte: "S3 : la batterie est en service, le cos φ à la tête (Q1) vaut au moins 0,93", faire: [["basculer", "S3"]], attendre: 500, verifier: { KM3: true, "cos:Q1": 0.93 }, si: "Q = P × (tan φ − tan φ') : relève P et Q sur Q1 avec l'analyseur, batterie hors service. La batterie doit fournir au moins ce Q, sans le dépasser de beaucoup." },
        { texte: "La batterie est celle du catalogue juste au-dessus du besoin, pas plus grosse", faire: [], attendre: 100, verifier: { "q:Q1": [3, 5.2] }, si: "Le besoin est d'environ 4,4 kvar : la batterie juste au-dessus fait 5 kvar. Plus grosse, elle coûte plus cher pour rien, et trop grosse elle renvoie de la puissance réactive au réseau." }
      ] },
    { id: "d26-groupe", titre: "Démarre la pompe sur le groupe électrogène", niveau: 2,
      resume: "Câbler la commande d'un démarreur progressif et régler sa limite de courant pour ne pas faire caler un groupe électrogène.",
      consigne: "<p>Le site est alimenté par un <b>groupe électrogène de 20 kVA</b> : son courant nominal est de 29 A, et il <b>cale</b> si on lui demande plus de <b>87 A</b> (3 fois). La pompe <b>M1</b> fait 15 kW : son courant nominal est de 33 A. En démarrage direct, elle demanderait environ 6 fois plus : le groupe calerait.</p><p>1 · Câble la commande du démarreur <b>U1</b> : son <b>+24V</b> → l'interrupteur <b>S1</b> → <b>RUN</b>.<br>2 · Calcule la limite de courant qu'il faut, puis règle <b>ILt</b> sur U1 (clique dessus).</p><p class=\"discret\">Plus la limite est basse, plus le démarrage est long : sous 3 In, le moteur a moins de couple.</p>",
      indice: "87 A pour 33 A : le moteur peut demander au plus 2,6 fois son courant nominal. Choisis 2,5 In (ou 2 In). RUN doit recevoir le +24V du démarreur quand S1 est sur marche.",
      depart() { return exempleDemarreur({ titre: "Défi · Le groupe électrogène", groupe: 20, kw: 15, cal: 40, sansS1: true }); },
      exige: { U1: "demarreur", M1: "moteur", S1: "interrupteur" },
      etapes: [
        { texte: "S1 sur marche : le moteur démarre, et le groupe ne cale pas", faire: [["basculer", "S1"]], attendre: 15000, verifier: { groupe: false, "pointe:M1": 2.62, M1: "marche", U1: true },
          si: "Le groupe ne fournit pas plus de 87 A : avec ses 33 A, M1 ne doit pas demander plus de 2,6 fois son courant nominal. Règle la limite ILt de U1, et vérifie que RUN reçoit le +24V par S1." },
        { texte: "S1 sur arrêt : le moteur s'arrête", faire: [["basculer", "S1"]], attendre: 3000, verifier: { M1: "arret", U1: "arret" }, si: "Quand S1 est sur arrêt, RUN ne reçoit plus rien : U1 arrête le moteur." }
      ] },
    { id: "d27-securite", titre: "L'arrêt d'urgence sur deux canaux", niveau: 3,
      resume: "Câbler les deux canaux d'un module de sécurité et sa boucle de retour.",
      consigne: "<p>Le module de sécurité <b>KA1</b> commande les deux contacteurs <b>KM1</b> et <b>KM2</b>, en série dans la puissance. Câble :</p><p>1 · les <b>deux canaux</b> : le contact 11-12 de l'arrêt d'urgence <b>S0</b> entre S11 et S12, son contact 21-22 entre S21 et S22 ;<br>2 · la <b>boucle de réarmement</b> entre S33 et S34 : le bouton <b>S3</b> en série avec les contacts NF 21-22 de <b>KM1</b> et de <b>KM2</b> (la boucle de retour).</p><p class=\"discret\">L'essai soude les pôles de KM1 (une panne) : KM2 doit encore couper le moteur, et KA1 ne doit pas se réarmer tant que KM1 est soudé.</p>",
      indice: "Un canal, c'est une boucle : S11 → contact 11-12 de S0 → S12. Pareil pour S21 → 21-22 → S22. La boucle S33-S34 : S33 → S3 (13-14) → KM1 (21-22) → KM2 (21-22) → S34.",
      depart() { return exempleSecurite({ titre: "Défi · L'arrêt d'urgence sur deux canaux", sansCanaux: true, sansBoucle: true }); },
      exige: { KA1: "module", S0: "au", S3: "bouton", KM1: "contacteur", KM2: "contacteur", M1: "moteur" },
      etapes: [
        { texte: "S3 (réarmement) : KA1 s'arme, KM1 et KM2 collent, M1 tourne", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 3000, verifier: { KA1: true, KM1: true, KM2: true, M1: "marche" },
          si: "KA1 ne s'arme que si ses deux canaux sont fermés (S11-S12 et S21-S22, chacun par un contact de S0) et si sa boucle S33-S34 se ferme quand on appuie sur S3 (S3 en série avec les contacts NF de KM1 et KM2)." },
        { texte: "S0 (arrêt d'urgence) : les sorties s'ouvrent, KM1 et KM2 retombent", faire: [["appuyer", "S0"]], attendre: 2000, verifier: { KA1: false, KM1: false, KM2: false, M1: "arret" }, si: "Chaque contact de S0 doit ouvrir un canal : 11-12 entre S11 et S12, 21-22 entre S21 et S22." },
        { texte: "S0 déverrouillé : rien ne repart tout seul", faire: [["basculer", "S0"]], attendre: 1000, verifier: { KA1: false, KM1: false, M1: "arret" } },
        { texte: "S3 : ça repart", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 3000, verifier: { KA1: true, M1: "marche" },
          si: "KA1 refuse de se réarmer quand un seul canal s'est ouvert à l'arrêt d'urgence : les deux canaux doivent passer par S0, aucun ne doit être ponté." },
        { texte: "Les pôles de KM1 se soudent (panne), puis S0 : KM2 coupe quand même le moteur", faire: [["souder", "KM1"], ["appuyer", "S0"]], attendre: 3000, verifier: { KM2: false, M1: "arret" },
          si: "KM1 et KM2 sont en série dans la puissance, chacun commandé par une sortie de KA1 : si l'un est soudé, l'autre coupe." },
        { texte: "S0 déverrouillé, S3 : KA1 refuse de se réarmer (KM1 est soudé)", faire: [["basculer", "S0"], ["appuyer", "S3"], ["relacher", "S3"]], attendre: 1000, verifier: { KA1: false, KM2: false, M1: "arret" },
          si: "La boucle de retour : les contacts NF 21-22 de KM1 et de KM2, en série avec S3 entre S33 et S34. KM1 soudé, son contact NF reste ouvert : KA1 ne doit pas pouvoir se réarmer." }
      ] },
    { id: "d28-frein", titre: "Le frein du treuil", niveau: 3,
      resume: "Alimenter le frein d'un moteur de levage seulement quand le moteur tourne.",
      consigne: "<p>Le monte-charge <b>PO1</b> est levé par le treuil <b>M1</b> : <b>S2</b> fait monter (KM1), <b>S3</b> descendre (KM2), <b>S1</b> arrête. Son frein <b>YB1</b> est un frein à manque de courant : un ressort le serre, il ne se desserre que si sa bobine est alimentée.</p><p>Câble la bobine de <b>YB1</b> pour que le frein soit desserré <b>pendant que le moteur tourne</b>, en montée comme en descente, et serré dès qu'il s'arrête. Les contacts <b>KM1 43-44</b> et <b>KM2 43-44</b> sont déjà posés.</p>",
      indice: "Pars du fil après F1 (95-96) : les deux contacts 43-44, de KM1 et de KM2, en parallèle (un pour la montée, un pour la descente), puis la bobine A1-A2 de YB1, jusqu'au N.",
      depart() { return exempleFrein({ titre: "Défi · Le frein du treuil", sansFrein: true }); },
      exige: { KM1: "contacteur", KM2: "contacteur", M1: "moteur", YB1: "frein", S1: "bouton", S2: "bouton", S3: "bouton", PO1: "montecharge" },
      etapes: [
        { texte: "Au repos : la cabine est en bas, le frein est serré", verifier: { PO1: "bas", YB1: false, M1: "arret" } },
        { texte: "S2 (monter) : KM1 colle, le frein se desserre, la cabine monte", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 2000, verifier: { KM1: true, YB1: true, PO1: "en-route" },
          si: "Pendant que le moteur tourne, la bobine de YB1 doit être alimentée : sinon le frein reste serré et le moteur force contre lui. Mets le contact 43-44 de KM1 en série avec la bobine." },
        { texte: "S1 (arrêt) en route : le frein serre, la cabine reste où elle est", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 3000, verifier: { KM1: false, YB1: false, PO1: "en-route" },
          si: "Moteur arrêté, YB1 ne doit plus être alimenté : sinon le frein reste desserré et la cabine glisse vers le bas. Passe par les contacts 43-44, pas directement par la phase." },
        { texte: "S3 (descendre) : KM2 colle, le frein se desserre", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 1000, verifier: { KM2: true, YB1: true, M1: "marche" },
          si: "En descente aussi, le moteur tourne : le contact 43-44 de KM2, en parallèle avec celui de KM1, doit alimenter YB1." },
        { texte: "La cabine arrive en bas : B1 arrête la descente, le frein serre", attendre: 3000, verifier: { PO1: "bas", KM2: false, YB1: false } },
        { texte: "Tout du long : jamais de glissade, jamais le moteur contre le frein serré", verifier: { PO1: "frein" },
          si: "Le frein doit être desserré exactement quand le moteur tourne : ni plus (la cabine glisse), ni moins (le moteur force contre le frein et chauffe)." }
      ] },
    { id: "d29-dahlander", titre: "La grande vitesse", niveau: 3,
      resume: "Câbler le contacteur qui relie 1U, 1V, 1W d'un moteur Dahlander.",
      consigne: "<p>Le moteur deux vitesses <b>M1</b> (couplage Dahlander) tourne en petite vitesse : <b>KM1</b> met le réseau sur 1U, 1V, 1W. En grande vitesse, <b>KM2</b> met le réseau sur 2U, 2V, 2W… mais il manque <b>KM3</b>, déjà posé et commandé avec KM2.</p><p>Câble les pôles de <b>KM3</b> pour qu'en grande vitesse, <b>1U, 1V et 1W soient reliées entre elles</b> (double étoile). Le moteur doit tourner dans le même sens dans les deux vitesses.</p>",
      indice: "En haut de KM3, un fil vers chacune des bornes 1U, 1V, 1W (sur les fils qui descendent de F1). En bas de KM3, ses trois bornes reliées entre elles : quand KM3 se ferme, 1U, 1V et 1W ne font plus qu'un point.",
      depart() { return exempleDahlander({ titre: "Défi · La grande vitesse", sansPont: true }); },
      exige: { KM1: "contacteur", KM2: "contacteur", KM3: "contacteur", M1: "moteur", F1: "thermique", F2: "thermique", S1: "bouton", S2: "bouton", S3: "bouton" },
      etapes: [
        { texte: "S2 : petite vitesse (KM1)", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 3000, verifier: { KM1: true, KM2: false, KM3: false, M1: "pv" } },
        { texte: "… dans le sens 1", verifier: { M1: "sens1" } },
        { texte: "S1 : arrêt", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 3000, verifier: { KM1: false, M1: "arret" } },
        { texte: "S3 : grande vitesse (KM2 et KM3)", faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 3000, verifier: { KM1: false, KM2: true, KM3: true, M1: "gv" },
          si: "En grande vitesse, le réseau arrive sur 2U, 2V, 2W, et 1U, 1V, 1W doivent être reliées entre elles par KM3 : ses trois bornes du haut sur 1U, 1V, 1W, ses trois bornes du bas reliées ensemble." },
        { texte: "… dans le même sens qu'en petite vitesse", verifier: { M1: "sens1" },
          si: "Le même ordre des phases sur 1U 1V 1W et sur 2U 2V 2W (L1, L2, L3) donne le même sens." },
        { texte: "S2 pendant la grande vitesse : rien ne change (verrouillage)", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 1000, verifier: { KM1: false, M1: "gv" } },
        { texte: "S1 : arrêt, aucun relais thermique n'a déclenché", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 3000, verifier: { KM2: false, KM3: false, M1: "arret", F1: false, F2: false },
          si: "Un moteur mal couplé chauffe : son relais thermique finit par déclencher." }
      ] },
    { id: "d30-surpresseur", titre: "Régler le PID du surpresseur", niveau: 3,
      resume: "Régler les gains P et I d'une régulation de pression sur variateur.",
      consigne: "<p>Le variateur <b>U1</b> régule la pression du surpresseur <b>PO1</b> : sa consigne est <b>3 bar</b> (30 % du transmetteur B1, 0-10 bar). Il n'a que le gain P : la pression reste loin de la consigne.</p><p>Règle les gains de U1 (P, I, D) pour que :</p><p>1 · au démarrage, la pression arrive à 3 bar en moins de 15 s, <b>sans dépasser 3,3 bar</b>, et ne bouge plus ;<br>2 · quand les robinets s'ouvrent plus (de 30 % à 60 %), elle <b>ne descende pas sous 2,5 bar</b> et revienne à 3 bar en moins de 10 s.</p><p>Essaie en simulation : la carte de U1 permet de changer les gains en marche, le chronogramme montre la pression.</p>",
      indice: "Sans I, il reste une erreur : la pompe ne tourne vite que si la pression est loin de la consigne. Mets un peu de I (0,5 par exemple). Trop de I : la pression dépasse 3,3 bar ; trop de P : elle oscille.",
      depart() { return exempleSurpresseur({ titre: "Défi · Régler le PID du surpresseur", reglages: { rig: 0 } }); },
      exige: { U1: "variateur", M1: "moteur", B1: "transmetteur", PO1: "surpresseur", S1: "interrupteur" },
      etapes: [
        { texte: "S1 sur marche : la pression arrive à 3 bar en moins de 15 s, sans dépasser 3,3 bar, et ne bouge plus", faire: [["basculer", "S1"], ["mesurer", "PO1"]], attendre: 15000, verifier: { PO1: 3, "pic:PO1": 3.3, "stable:PO1": 0.15 },
          si: "Sans gain intégral (I), la pression reste sous la consigne. Si elle dépasse 3,3 bar, baisse I (ou monte un peu P) ; si elle oscille, baisse P et I." },
        { texte: "Les robinets s'ouvrent plus (60 %) : la pression ne descend pas sous 2,5 bar et revient à 3 bar en moins de 10 s", faire: [["regler", "PO1", 0.6], ["mesurer", "PO1"]], attendre: 10000, verifier: { PO1: 3, "creux:PO1": 2.5, "stable:PO1": 0.15 },
          si: "Une régulation trop lente laisse tomber la pression : monte un peu P et I." }
      ] },
    { id: "d31-niveau", titre: "Le niveau de la cuve", niveau: 3,
      resume: "Régler une régulation PID de niveau : supprimer l'erreur qui reste avec le seul gain P.",
      consigne: "<p>Le variateur <b>U1</b> régule le niveau de la cuve <b>PO1</b> : sa consigne est <b>50 %</b> (transmetteur de niveau B1). Avec le seul gain P, le niveau s'arrête en dessous : la pompe ne tourne que s'il y a une erreur.</p><p>Règle les gains de U1 pour que :</p><p>1 · au démarrage, le niveau arrive à 50 % en moins de 30 s, <b>sans dépasser 55 %</b>, et ne bouge plus ;<br>2 · quand la sortie consomme plus (de 40 % à 70 %), il <b>ne descende pas sous 42 %</b> et revienne à 50 % en moins de 30 s.</p>",
      indice: "Le gain intégral (I) fait disparaître l'erreur qui reste : essaie I = 0,5. Trop de I sans assez de P : le niveau dépasse et oscille ; monte alors P (4 par exemple).",
      depart() { return exempleNiveau({ titre: "Défi · Le niveau de la cuve", reglages: { rpg: 2, rig: 0 } }); },
      exige: { U1: "variateur", M1: "moteur", B1: "transmetteur", PO1: "cuve", S1: "interrupteur" },
      etapes: [
        { texte: "S1 sur marche : le niveau arrive à 50 % en moins de 30 s, sans dépasser 55 %, puis ne bouge plus", faire: [["basculer", "S1"], ["mesurer", "PO1"]], attendre: 30000, verifier: { PO1: 50, "pic:PO1": 55, "stable:PO1": 2 },
          si: "Sans I, le niveau reste sous la consigne. S'il dépasse 55 %, baisse I ou monte P ; s'il oscille, monte P." },
        { texte: "La sortie consomme plus (70 %) : le niveau ne descend pas sous 42 % et revient à 50 % en moins de 30 s", faire: [["regler", "PO1", 0.7], ["mesurer", "PO1"]], attendre: 30000, verifier: { PO1: 50, "creux:PO1": 42, "stable:PO1": 2 },
          si: "Pour que le niveau ne tombe pas trop, il faut une régulation plus vive : monte P." }
      ] },
    { id: "d32-four", titre: "Régler le régulateur du four", niveau: 3,
      resume: "Régler la bande proportionnelle, le temps d'intégrale et de dérivée d'un régulateur de température.",
      consigne: "<p>Le régulateur <b>REG1</b> tient le four <b>PO1</b> à <b>150 °C</b> : il lit la sonde B1 et commande la résistance E1 par le relais statique KS1. Il n'a qu'une action proportionnelle (bande Xp de 20 °C) : la température s'arrête en dessous de la consigne.</p><p>Règle REG1 (Xp, Ti, Td) pour que :</p><p>1 · le four arrive à 150 °C (à 1 °C près) en moins de 2 minutes, <b>sans dépasser 155 °C</b>, puis ne bouge plus ;<br>2 · après une ouverture de la porte de 5 s, il revienne à 150 °C en moins d'une minute.</p>",
      indice: "Sans intégrale (Ti = 0), il reste une erreur : mets Ti à 40 s environ. Une bande Xp plus étroite (10 °C) rend la régulation plus vive ; trop étroite, la température oscille. Td (5 s) freine avant d'arriver. Le bouton « Le PID en images », sur la carte de REG1, montre ce que font P, I et D.",
      depart() { return exempleFour({ titre: "Défi · Régler le régulateur du four", reglages: { xp: 20, ti: 0, td: 0 } }); },
      exige: { REG1: "regulateur", KS1: "ssr", E1: "chauffage", B1: "sonde", PO1: "four" },
      etapes: [
        { texte: "Le four arrive à 150 °C en moins de 2 minutes, sans dépasser 155 °C, puis ne bouge plus", faire: [["mesurer", "PO1"]], attendre: 120000, verifier: { PO1: 150, "pic:PO1": 155, "stable:PO1": 2 },
          si: "Sans intégrale (Ti = 0), la température reste sous la consigne : donne un temps d'intégrale (Ti). Si elle dépasse 155 °C, allonge Ti ou ajoute un peu de Td." },
        { texte: "On ouvre la porte 5 secondes", faire: [["porte", "PO1"]], attendre: 5000 },
        { texte: "Porte fermée : le four revient à 150 °C en moins d'une minute", faire: [["porte", "PO1"]], attendre: 60000, verifier: { PO1: 150, "stable:PO1": 2 },
          si: "Pour rattraper vite la chaleur perdue, la régulation doit être assez vive : resserre un peu la bande Xp." }
      ] },
    { id: "d33-identifier", titre: "Identifier puis régler le four", niveau: 3,
      resume: "Identifier le four en boucle ouverte (méthode de Broïda), puis calculer les réglages du régulateur.",
      consigne: "<p>Le régulateur <b>REG1</b> du four est en <b>manuel</b>, sortie 0 % : il ne régule pas. Avant de le régler, on <b>identifie</b> le four : comment sa température répond quand on lui donne de la puissance.</p>"
        + "<p>1 · Lance la simulation et ouvre le chronogramme (fenêtre 5 min). Sur la carte de REG1, mets la sortie en manuel à <b>50 %</b>, puis attends que la température ne bouge plus (environ 4 minutes).</p>"
        + `<p>2 · Relève le gain statique K = ${FR("variation de la température (°C)", "variation de la sortie (%)")}, puis t28 et t40 : les temps où la température a fait 28 % et 40 % de sa variation. Broïda : τ = 5,5 × (t40 − t28) et T = 2,8 × t28 − 1,8 × t40.</p>`
        + `<p>3 · Calcule les réglages d'un PI : Kr = ${FR("0,8 × τ", "K × T")} (en % par °C), Xp = ${FR("100", "Kr")} (en °C), Ti = τ et Td = 0.</p>`
        + "<p>4 · Arrête la simulation, entre Xp, Ti et Td dans les réglages de REG1 et repasse-le en <b>automatique</b>.</p>"
        + "<p>Le four doit tenir 150 °C ; puis, quand la consigne passe à 170 °C : un dépassement de moins de 15 %, un temps de réponse à 5 % de moins d'une minute et une erreur statique de moins de 1 °C.</p>",
      indice: "En manuel à 50 %, la température monte puis se stabilise : K est la variation de la température pour 1 % de sortie (autour de 3 °C par %). Sur le chronogramme, pose un repère au début de l'échelon, puis lis t28 et t40 avec le curseur. La carte du four donne aussi K, t28, t40, τ et T, pour vérifier ta lecture. Tu dois trouver Xp autour de 50 °C et Ti autour d'une minute. La méthode est aussi dans « Le PID en images » (bouton sur la carte de REG1).",
      depart() { return exempleFour({ titre: "Défi · Identifier puis régler le four", reglages: { xp: 50, ti: 0, td: 0, mode: "manu", man: 0 } }); },
      exige: { REG1: "regulateur", KS1: "ssr", E1: "chauffage", B1: "sonde", PO1: "four" },
      etapes: [
        { texte: "REG1 en automatique : le four chauffe et tient 150 °C (5 minutes)", attendre: 300000, verifier: { PO1: 150 },
          si: "REG1 est-il repassé en automatique ? Avec une action proportionnelle seule (Ti = 0), le four reste sous la consigne : il faut le Ti trouvé (Ti = τ)." },
        { texte: "La consigne passe à 170 °C : dépassement de moins de 15 %, temps de réponse à 5 % de moins d'une minute, erreur statique de moins de 1 °C",
          faire: [["pid", "REG1", { k: "sp", v: 170 }]], attendre: 150000, verifier: { "dep:PO1": 15, "tr5:PO1": 60, "erreur:PO1": 1 },
          si: "Trop de dépassement : élargis la bande Xp (ou allonge Ti). Trop lent : resserre Xp. Reprends le calcul de Broïda avec tes relevés." }
      ] },
    /* ---------- deux défis de démarrage, entre la lampe et l'auto-maintien (1er décembre : « ce n'est pas progressif ») ---------- */
    { id: "d34-bobine", titre: "Commande la bobine du contacteur", niveau: 1,
      resume: "Un bouton fait coller le contacteur KM1.",
      consigne: "<p>Un <b>contacteur</b>, c'est un interrupteur commandé par une bobine. Relie les symboles pour que <b>la bobine KM1 soit alimentée tant qu'on appuie sur S1</b> : le contacteur colle, puis retombe quand on lâche.</p><p class=\"discret\">Même chemin que pour la lampe : <b>L</b>, le fusible <b>F1</b>, le bouton <b>S1</b>, la bobine <b>KM1</b> (de A1 à A2), puis le neutre <b>N</b>.</p>",
      indice: "Le chemin est celui de la lampe : la bobine KM1 prend la place du voyant. L → F1 → S1 → A1, la bobine, A2 → N.",
      aide: () => aideLampe("bobine"),
      depart() {
        const b = plan("Défi · La bobine du contacteur");
        b.p("alim", 6, 1, "", { pot: "L" }); b.p("fusible", 6, 7, "F1", { cal: 2 });
        b.p("bp_no", 16, 14, "S1", { num: "13-14" }); b.p("bobine", 16, 24, "KM1", { tension: "230~" });
        b.p("alim", 6, 31, "", { pot: "N" });
        b.f([6, 3], [6, 4]);
        return b.s;
      },
      exige: { S1: "bouton", KM1: "contacteur" },
      etapes: [
        { texte: "Au repos, KM1 est retombé", verifier: { KM1: false }, si: "KM1 colle alors que personne n'appuie : S1 n'est pas sur le chemin de la bobine, ou un fil le contourne." },
        { texte: "J'appuie sur S1 : KM1 colle", faire: [["appuyer", "S1"]], verifier: { KM1: true }, si: "KM1 ne colle pas. Suis le courant : L → F1 → S1 → A1, la bobine, A2 → N. Chaque borne doit avoir son fil (plus de rond orange)." },
        { texte: "Je lâche S1 : KM1 retombe", faire: [["relacher", "S1"]], verifier: { KM1: false }, si: "KM1 reste collé quand tu lâches S1 : S1 doit être en série avec la bobine." }
      ] },
    { id: "d35-contact", titre: "Le contact du contacteur allume un voyant", niveau: 1,
      resume: "Quand KM1 colle, son contact allume H1.",
      consigne: "<p>La bobine <b>KM1</b> est déjà câblée : elle colle quand on appuie sur <b>S1</b>. Câble son <b>contact KM1 13-14</b> et le voyant <b>H1</b> pour que <b>H1 s'allume quand KM1 est collé</b>.</p><p class=\"discret\">Le contact porte le même repère que la bobine : quand la bobine est alimentée, tous les contacts KM1 se ferment ou s'ouvrent ensemble. C'est un second chemin, à côté de celui de la bobine.</p>",
      indice: "Second chemin : de la sortie du fusible F1 au contact KM1 13-14, puis au voyant H1, puis au neutre N.",
      aide: aideContact,
      depart() {
        const b = plan("Défi · Le contact du contacteur");
        b.p("alim", 6, 1, "", { pot: "L" }); b.p("fusible", 6, 7, "F1", { cal: 2 });
        b.p("bp_no", 6, 14, "S1", { num: "13-14" }); b.p("bobine", 6, 24, "KM1", { tension: "230~" });
        b.p("alim", 6, 31, "", { pot: "N" });
        b.p("contact_no", 18, 14, "KM1", { num: "13-14" }); b.p("voyant", 18, 24, "H1", { couleur: "vert" });
        b.f([6, 3], [6, 4]).f([6, 10], [6, 11]).f([6, 17], [6, 21]).f([6, 27], [6, 29]);
        return b.s;
      },
      exige: { S1: "bouton", KM1: "contacteur", H1: "voyant" },
      etapes: [
        { texte: "Au repos, KM1 est retombé et H1 éteint", verifier: { KM1: false, H1: false }, si: "H1 est allumé au repos : le contact KM1 n'est pas sur son chemin, ou un fil le contourne." },
        { texte: "J'appuie sur S1 : KM1 colle et H1 s'allume", faire: [["appuyer", "S1"]], verifier: { KM1: true, H1: true }, si: "H1 reste éteint. Second chemin : F1 → contact KM1 13-14 → H1 → N. Le contact doit porter le repère KM1." },
        { texte: "Je lâche S1 : KM1 retombe et H1 s'éteint", faire: [["relacher", "S1"]], verifier: { KM1: false, H1: false }, si: "H1 reste allumé quand KM1 retombe : son courant doit passer par le contact KM1." }
      ] },
    /* ---------- la chaudière vapeur (2 décembre, projets U61-U62) : le coffret d'une chaufferie, pièce par pièce ---------- */
    { id: "d36-bruleur", titre: "Le brûleur et son pressostat", niveau: 1,
      resume: "Câbler le brûleur d'une chaudière vapeur derrière son pressostat de régulation, et régler celui-ci.",
      consigne: "<p>La chaudière <b>PO1</b> produit de la vapeur pour l'usine. Son brûleur <b>E1</b> (230 V) s'allume dès qu'il est alimenté : il prébalaye le foyer (4 s), puis allume sa flamme. Le pressostat de régulation <b>B1</b> doit le couper quand la pression atteint <b>8 bar</b>, et le rallumer à <b>7 bar</b>.</p><p>1 · Câble la chaîne : F2 → S1 → B1 (contact 11-12, à ouverture) → borne L de E1 ; borne N de E1 → N.<br>2 · Clique sur B1 et règle-le : seuil 8 bar, différentiel 1 bar.</p><p class=\"discret\">La soupape de sécurité s'ouvre à 10 bar : c'est le dernier rempart, elle ne doit jamais servir. Pendant la simulation, la carte de la chaudière montre la pression ; tu peux changer la vapeur demandée par l'usine.</p>",
      indice: "Un pressostat de régulation a un contact à ouverture : fermé tant que la pression est sous le seuil, il s'ouvre à 8 bar et se referme quand la pression est redescendue du différentiel (8 − 1 = 7 bar). Il est en série avec le brûleur, comme un bouton d'arrêt.",
      depart() { return exempleChaudiere({ titre: "Défi · Le brûleur et son pressostat", sans: ["securites", "pompe", "voyants", "alarme", "afficheurs", "temperature"], nonCable: ["bruleur"], capteurs: { B1: { seuil: 12, ecart: 1 } }, chaudiere: { conso: 25, niveau: 90 }, po: [60, 30] }); },
      exige: { S1: "interrupteur", B1: "pressostat", E1: "bruleur", PO1: "chaudiere" },
      etapes: [
        { texte: "S1 sur marche : le brûleur prébalaye, puis sa flamme s'allume", faire: [["basculer", "S1"]], attendre: 6000, verifier: { E1: true }, si: "E1 doit recevoir la phase par F2, S1 et le contact 11-12 de B1 (sa borne L), et le neutre (sa borne N). B1 est fermé tant que la pression est sous son seuil : un contact à ouverture." },
        { texte: "La pression monte : à 8 bar, B1 coupe le brûleur ; elle ne dépasse jamais 8,5 bar", faire: [["mesurer", "PO1"]], attendre: 40000, verifier: { "pic:PO1": [7.9, 8.5], PO1: "sure" }, si: "B1 doit couper le brûleur quand la pression atteint 8 bar : règle son seuil à 8 bar. À 10 bar, c'est la soupape qui s'ouvre : elle ne doit jamais servir." },
        { texte: "Le brûleur rallume vers 7 bar : la pression reste entre 6 et 8,5 bar", faire: [["mesurer", "PO1"]], attendre: 60000, verifier: { "pic:PO1": [7.9, 8.5], "creux:PO1": 6, PO1: "sure" }, si: "B1 doit rallumer le brûleur quand la pression est redescendue à 7 bar : différentiel 1 bar. Le brûleur met quelques secondes à rallumer (prébalayage) : la pression descend un peu plus bas." },
        { texte: "S1 sur arrêt : le brûleur s'éteint", faire: [["basculer", "S1"]], attendre: 500, verifier: { E1: false }, si: "S1 doit couper l'alimentation du brûleur." }
      ] },
    { id: "d37-securites-chaudiere", titre: "Les sécurités de la chaudière", niveau: 2,
      resume: "Mettre en série les sécurités d'une chaudière (pression trop haute, manque d'eau) et les régler.",
      consigne: "<p>Une chaudière ne doit jamais monter trop haut en pression, ni chauffer sans eau : à sec, son foyer serait détruit. Trois sécurités, déjà posées, doivent couper le brûleur <b>E1</b>. Câble-les <b>en série</b> entre B1 et E1, puis règle-les (clique sur chacune) :</p><ul><li><b>B2</b>, pressostat de sécurité : contact 11-12, coupe à <b>9 bar</b>, réarmement <b>manuel</b> ;</li><li><b>B3</b>, niveau très bas n° 1 : contact 13-14 (fermé quand son électrode est dans l'eau), <b>25 %</b>, réarmement <b>manuel</b> ;</li><li><b>B4</b>, niveau très bas n° 2 : contact 13-14, <b>18 %</b>, réarmement <b>manuel</b>.</li></ul><p class=\"discret\">Une sécurité à réarmement manuel reste en défaut jusqu'à ce qu'on la réarme : on cherche d'abord la cause. Deux sécurités de niveau indépendantes : si l'une tombe en panne, l'autre coupe encore. L'essai met B1 en panne, puis B4, puis B3.</p>",
      indice: "Chaque sécurité est fermée quand tout va bien : B2 (11-12) s'ouvre quand la pression atteint 9 bar ; B3 et B4 (13-14) s'ouvrent quand l'eau descend sous leur électrode. En série : B1 (12) → B2 (11-12) → B3 (13-14) → B4 (13-14) → L de E1. « Réarmement manuel » dans le réglage de chacune.",
      depart() { return exempleChaudiere({ titre: "Défi · Les sécurités de la chaudière", sans: ["voyants", "alarme", "afficheurs", "temperature"], nonCable: ["securites"], capteurs: { B2: { seuil: 8, ecart: 1, rearm: "auto" }, B3: { seuil: 30, rearm: "auto" }, B4: { seuil: 30, rearm: "auto" } }, po: [64, 40] }); },
      exige: { S1: "interrupteur", B1: "pressostat", B2: "pressostat", B3: "flotteur", B4: "flotteur", E1: "bruleur", KM1: "contacteur", PO1: "chaudiere" },
      etapes: [
        { texte: "S1 : la flamme s'allume", faire: [["basculer", "S1"]], attendre: 6000, verifier: { E1: true }, si: "E1 doit être alimenté par S1, B1, B2, B3 et B4 en série : chaque sécurité est fermée quand tout va bien." },
        { texte: "B1 tombe en panne (son contact reste fermé) : la pression monte, B2 coupe vers 9 bar ; la soupape ne s'ouvre jamais", faire: [["coincer", "B1", "repos"], ["mesurer", "PO1"]], attendre: 45000, verifier: { "pic:PO1": [8.6, 9.4], E1: false, PO1: "sure" }, si: "B2 doit couper le brûleur à 9 bar : au-dessus de B1 (8 bar), en dessous de la soupape (10 bar). Règle son seuil à 9 bar." },
        { texte: "B1 réparé : la pression redescend, mais B2 reste en sécurité", faire: [["coincer", "B1", false]], attendre: 20000, verifier: { E1: false }, si: "Une sécurité ne repart pas toute seule : règle B2 en réarmement manuel." },
        { texte: "B2 réarmé : le brûleur repart", faire: [["rearmer", "B2"]], attendre: 6000, verifier: { E1: true } },
        { texte: "B4 en panne (son électrode reste « dans l'eau »), purge ouverte : B3 coupe le brûleur avant que l'eau manque", faire: [["coincer", "B4", "actionne"], ["purge", "PO1", true]], attendre: 18000, verifier: { E1: false, B3: false, PO1: "sure" }, si: "B3 doit couper seul le brûleur quand l'eau passe sous 25 % : son contact 13-14 en série avec le brûleur." },
        { texte: "Purge fermée, B4 réparé : l'eau revient, le brûleur reste arrêté", faire: [["purge", "PO1", false], ["coincer", "B4", false]], attendre: 15000, verifier: { E1: false }, si: "B3 et B4 sont des sécurités : réarmement manuel. L'eau revenue, le brûleur ne doit pas repartir tout seul." },
        { texte: "B3 et B4 réarmés : le brûleur repart", faire: [["rearmer", "B3"], ["rearmer", "B4"]], attendre: 6000, verifier: { E1: true } },
        { texte: "B3 en panne, purge ouverte : B4 coupe le brûleur avant que l'eau manque", faire: [["coincer", "B3", "actionne"], ["purge", "PO1", true]], attendre: 18000, verifier: { E1: false, B4: false, PO1: "sure" }, si: "B4 doit couper seul le brûleur quand l'eau passe sous 18 % : son contact 13-14, lui aussi en série." }
      ] },
    { id: "d38-pompe-alimentaire", titre: "La pompe alimentaire", niveau: 2,
      resume: "Câbler la commande de la pompe alimentaire : interrupteur de niveau, relais thermique, contacteur.",
      consigne: "<p>La vapeur qui part vers l'usine vide la chaudière : la pompe alimentaire <b>M1</b> la remplit. L'interrupteur de niveau <b>B5</b> la commande : elle doit démarrer quand l'eau descend à <b>55 %</b>, et s'arrêter à <b>70 %</b>. La puissance est câblée.</p><p>1 · Câble la commande, sur le circuit de la chaudière en marche (après S1) : contact 95-96 de <b>F1</b> → <b>B5</b> → bobine de <b>KM1</b> → N.<br>2 · Clique sur B5 : choisis son contact, et règle-le (seuil 70 %, différentiel 15 %).</p><p class=\"discret\">Sans différentiel, la pompe démarrerait et s'arrêterait sans cesse autour de 70 % : le contacteur et le moteur s'useraient vite.</p>",
      indice: "La pompe tourne quand l'eau est sous 70 % : le contact de B5 doit être fermé quand l'eau est basse, donc un contact à ouverture (11-12), qui s'ouvre quand l'eau atteint 70 %. Le différentiel de 15 % le fait se refermer à 70 − 15 = 55 %.",
      depart() { return exempleChaudiere({ titre: "Défi · La pompe alimentaire", sans: ["voyants", "alarme", "afficheurs", "temperature"], nonCable: ["pompe"], capteurs: { B5: { contact: "no", num: "13-14", seuil: 70, ecart: 15 } }, chaudiere: { niveau: 40 }, po: [64, 40] }); },
      exige: { S1: "interrupteur", B5: "flotteur", KM1: "contacteur", F1: "thermique", M1: "moteur", E1: "bruleur", PO1: "chaudiere" },
      etapes: [
        { texte: "S1 : l'eau est à 40 %, la pompe démarre", faire: [["mesurer", "PO1"], ["basculer", "S1"]], attendre: 3000, verifier: { KM1: true, M1: "marche" }, si: "KM1 doit être alimenté par S1, le contact 95-96 de F1 et B5. B5 doit être fermé quand l'eau est basse : un contact à ouverture (11-12)." },
        { texte: "À 70 %, elle s'arrête", attendre: 9000, verifier: { KM1: false, "nmax:PO1": 75 }, si: "B5 doit s'ouvrir quand l'eau atteint 70 % : règle son seuil à 70 %." },
        { texte: "Elle repart vers 55 % : pendant deux minutes, l'eau reste entre 50 et 75 %", faire: [["mesurer", "PO1"]], attendre: 120000, verifier: { "nmin:PO1": [50, 60], "nmax:PO1": 75, PO1: "sure" }, si: "B5 doit laisser l'eau redescendre à 55 % avant de relancer la pompe : différentiel 15 %. Sans différentiel, la pompe démarre et s'arrête sans cesse autour de 70 %." },
        { texte: "Purge ouverte : l'eau baisse, la pompe tourne", faire: [["purge", "PO1", true]], attendre: 4000, verifier: { KM1: true } },
        { texte: "Le moteur force : F1 déclenche, la pompe s'arrête", faire: [["purge", "PO1", false], ["surcharge", "F1"]], attendre: 1000, verifier: { KM1: false, M1: "arret" }, si: "Le contact 95-96 de F1 doit être en série avec la bobine de KM1 : quand F1 déclenche, il s'ouvre." },
        { texte: "F1 réarmé : la pompe repart", faire: [["rearmer", "F1"]], attendre: 3000, verifier: { KM1: true, M1: "marche" } }
      ] },
    { id: "d39-voyants-chaudiere", titre: "Les voyants du coffret", niveau: 1,
      resume: "Câbler les voyants de la chaudière : sous tension, brûleur en service, niveau très bas.",
      consigne: "<p>Sur la porte du coffret, l'exploitant doit voir d'un coup d'œil l'état de la chaudière. Câble les voyants (230 V), déjà posés :</p><ul><li><b>H1</b> (blanc) : sous tension, dès que F2 est fermé ;</li><li><b>H2</b> (vert) : brûleur en service, par la sortie <b>SERV</b> du brûleur E1 (sous tension quand la flamme brûle) ;</li><li><b>H4</b> et <b>H5</b> (rouges) : niveau très bas n° 1 et n° 2, par les contacts 21-22 de <b>B3</b> et de <b>B4</b>.</li></ul><p class=\"discret\">Le contact 21-22 d'une sécurité de niveau est fermé quand l'eau manque. B3 et B4 restent en défaut jusqu'au réarmement : leurs voyants aussi.</p>",
      indice: "Chaque voyant a son propre chemin, entre le rail du haut (après F2) et N : rail → H1 → N ; SERV de E1 → H2 → N ; rail → B3 (21-22) → H4 → N ; rail → B4 (21-22) → H5 → N.",
      depart() { return exempleChaudiere({ titre: "Défi · Les voyants du coffret", sans: ["alarme", "afficheurs", "temperature"], nonCable: ["voyants"], po: [94, 48] }); },
      exige: { S1: "interrupteur", B3: "flotteur", B4: "flotteur", E1: "bruleur", H1: "voyant", H2: "voyant", H4: "voyant", H5: "voyant", PO1: "chaudiere" },
      etapes: [
        { texte: "Au repos : H1 (sous tension) allumé, les autres éteints", verifier: { H1: true, H2: false, H4: false, H5: false }, si: "H1 se branche entre le rail du haut (après F2) et N, sans contact. Les autres voyants passent par un contact." },
        { texte: "S1 : la flamme s'allume, H2 aussi", faire: [["basculer", "S1"]], attendre: 6000, verifier: { E1: true, H2: true, H4: false, H5: false }, si: "H2 se branche sur la sortie SERV du brûleur E1 : elle est sous tension quand la flamme brûle." },
        { texte: "Purge ouverte : l'eau manque, H4 et H5 s'allument, H2 s'éteint", faire: [["purge", "PO1", true]], attendre: 18000, verifier: { H4: true, H5: true, H2: false }, si: "H4 et H5 passent par les contacts 21-22 de B3 et de B4 : fermés quand l'eau manque." },
        { texte: "Purge fermée : l'eau revient ; H4 et H5 restent allumés tant que B3 et B4 ne sont pas réarmés", faire: [["purge", "PO1", false]], attendre: 15000, verifier: { H4: true, H5: true, H2: false } },
        { texte: "B3 et B4 réarmés : H4 et H5 s'éteignent, la flamme et H2 reviennent", faire: [["rearmer", "B3"], ["rearmer", "B4"]], attendre: 6000, verifier: { H4: false, H5: false, H2: true, H1: true } }
      ] },
    { id: "d40-afficheurs", titre: "Les afficheurs à seuils", niveau: 2,
      resume: "Câbler deux transmetteurs 4-20 mA sur leurs afficheurs, régler l'échelle et les seuils de préalarme.",
      consigne: "<p>Le coffret affiche la pression et le niveau d'eau, et allume une <b>préalarme H3</b> avant que les sécurités coupent. Deux afficheurs à seuils (230 V) lisent chacun un transmetteur deux fils : le + du transmetteur sur la borne <b>+24V</b> de l'afficheur, son − sur la borne <b>mA</b>.</p><ul><li><b>P1</b> et <b>B7</b> : la pression, 0 à 16 bar ; relais R1 « haut » à <b>8,7 bar</b> (réglé) ;</li><li><b>P2</b> et <b>B8</b> : le niveau. P2 n'est pas réglé : échelle <b>0 à 100 %</b>, relais R1 « bas » à <b>35 %</b>, hystérésis 3 %.</li></ul><p>Câble l'alimentation de P1 et de P2 (L sur le rail, N), les deux boucles 4-20 mA, et H3 par les contacts 11-14 de P1 et de P2, en parallèle.</p>",
      indice: "La boucle : +24V de P1 → + de B7 ; − de B7 → mA de P1 (pareil pour P2 et B8). Le relais R1 ferme son contact 11-14 au seuil : « haut », quand la mesure monte à 8,7 bar ; « bas », quand elle descend à 35 %. Les deux contacts 11-14 en parallèle, entre le rail et H3 : l'un ou l'autre allume la préalarme.",
      depart() { return exempleChaudiere({ titre: "Défi · Les afficheurs à seuils", sans: ["alarme", "temperature"], nonCable: ["afficheurs"], P2: { min: 0, max: 16, unite: "bar", dec: 1, f1: "non", s1: 0, hyst: 0.5 }, po: [136, 40] }); },
      exige: { S1: "interrupteur", B1: "pressostat", B7: "transmetteur", B8: "transmetteur", P1: "afficheur", P2: "afficheur", H3: "voyant", E1: "bruleur", PO1: "chaudiere" },
      etapes: [
        { texte: "Au repos : P1 affiche 6 bar, P2 affiche 60 %, pas de préalarme", verifier: { P1: 6, P2: 60, H3: false }, si: "Chaque afficheur doit être alimenté (L, N) et recevoir le courant de son transmetteur : + sur +24V, − sur mA. P2 : échelle 0 à 100 % (4 mA : 0 %, 20 mA : 100 %)." },
        { texte: "S1, purge ouverte : sous 35 %, la préalarme H3 s'allume", faire: [["basculer", "S1"], ["purge", "PO1", true]], attendre: 18000, verifier: { H3: true }, si: "Le relais R1 de P2 (« bas », 35 %) doit allumer H3 par son contact 11-14." },
        { texte: "Purge fermée : l'eau remonte au-dessus de 38 %, H3 s'éteint", faire: [["purge", "PO1", false]], attendre: 15000, verifier: { H3: false }, si: "Quand l'eau remonte au-dessus de 35 + 3 %, le relais R1 de P2 doit s'ouvrir." },
        { faire: [["rearmer", "B3"], ["rearmer", "B4"]], attendre: 30000 },
        { texte: "B1 en panne : la pression passe 8,7 bar, H3 s'allume ; à 9 bar, B2 coupe le brûleur", faire: [["coincer", "B1", "repos"]], attendre: 16000, verifier: { H3: true, E1: false }, si: "Le relais R1 de P1 (« haut », 8,7 bar) doit allumer H3, en parallèle avec celui de P2." }
      ] },
    { id: "d41-alarme-chaudiere", titre: "L'alarme générale et son acquittement", niveau: 3,
      resume: "Câbler le report des défauts de la chaudière : relais d'alarme, voyant, klaxon, acquittement avec auto-maintien.",
      consigne: "<p>Quand un défaut met la chaudière en sécurité, le coffret doit prévenir : le relais <b>KA1</b> allume le voyant <b>H6</b> et fait sonner le klaxon <b>HA1</b>. Le bouton <b>S2</b> fait taire le klaxon (acquittement) ; H6 reste allumé tant que le défaut est là. Câble :</p><ul><li>la bobine de <b>KA1</b>, alimentée par l'un des défauts, en parallèle : B2 (13-14, pression trop haute), B3 et B4 (31-32, niveau très bas), la sortie <b>DEF</b> du brûleur E1 (en sécurité) ;</li><li><b>H6</b> par KA1 13-14 ; <b>HA1</b> par KA1 23-24 et KA2 21-22 en série ;</li><li>l'acquittement : <b>KA2</b> alimenté par KA1 33-34 puis S2, avec KA2 13-14 en parallèle sur S2 (auto-maintien).</li></ul><p class=\"discret\">Le défaut disparu, KA1 retombe, et KA2 avec lui (il passait par KA1 33-34) : le défaut suivant fera sonner le klaxon de nouveau.</p>",
      indice: "Les défauts sont des contacts qui se ferment au défaut : en parallèle, entre le rail et A1 de KA1 (DEF de E1 est déjà une sortie sous tension : un fil de DEF à A1). KA2 : rail → KA1 33-34 → S2 (13-14) → A1 de KA2, et KA2 13-14 en parallèle sur S2. HA1 : rail → KA1 23-24 → KA2 21-22 → HA1 → N.",
      depart() { return exempleChaudiere({ titre: "Défi · L'alarme générale", sans: ["afficheurs", "temperature"], nonCable: ["alarme"], po: [100, 62] }); },
      exige: { S1: "interrupteur", S2: "bouton", B2: "pressostat", B3: "flotteur", B4: "flotteur", E1: "bruleur", KA1: "relais", KA2: "relais", H6: "voyant", HA1: "klaxon", PO1: "chaudiere" },
      etapes: [
        { texte: "S1 : la chaudière en marche, pas d'alarme", faire: [["basculer", "S1"]], attendre: 6000, verifier: { E1: true, KA1: false, H6: false, HA1: false }, si: "Sans défaut, KA1 ne doit pas être alimenté : les contacts de défaut sont ouverts quand tout va bien (B2 13-14 sous 9 bar, B3 et B4 31-32 quand l'eau est là)." },
        { texte: "Le brûleur perd sa flamme : E1 en sécurité, H6 s'allume, le klaxon sonne", faire: [["panne", "E1"]], attendre: 500, verifier: { E1: "defaut", KA1: true, H6: true, HA1: true }, si: "La sortie DEF du brûleur (sous tension quand il est en sécurité) doit alimenter la bobine de KA1 ; KA1 13-14 allume H6, KA1 23-24 fait sonner HA1." },
        { texte: "S2 (acquitter) : le klaxon se tait, H6 reste allumé", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 500, verifier: { HA1: false, H6: true, KA2: true }, si: "S2 doit alimenter KA2 (par KA1 33-34), et KA2 se maintenir par son contact 13-14 en parallèle sur S2. Son contact 21-22, en série avec HA1, coupe le klaxon." },
        { texte: "E1 réarmé : l'alarme s'efface, KA2 retombe", faire: [["rearmer", "E1"]], attendre: 6000, verifier: { E1: true, KA1: false, H6: false, KA2: false, HA1: false }, si: "Le défaut parti, KA1 retombe ; KA2, alimenté par KA1 33-34, doit retomber aussi : sinon le défaut suivant ne sonnerait pas." },
        { texte: "Purge ouverte : l'eau manque, l'alarme revient et le klaxon sonne de nouveau", faire: [["purge", "PO1", true]], attendre: 18000, verifier: { KA1: true, H6: true, HA1: true }, si: "Les contacts 31-32 de B3 et de B4 (fermés quand l'eau manque) doivent alimenter KA1, en parallèle avec les autres défauts." },
        { texte: "Purge fermée : l'eau revient, l'alarme reste tant que B3 et B4 ne sont pas réarmés", faire: [["purge", "PO1", false]], attendre: 15000, verifier: { KA1: true, HA1: true } },
        { texte: "S2 : le klaxon se tait", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 500, verifier: { HA1: false, H6: true } },
        { texte: "B3 et B4 réarmés : l'alarme s'efface", faire: [["rearmer", "B3"], ["rearmer", "B4"]], attendre: 6000, verifier: { KA1: false, H6: false, KA2: false, E1: true } },
        { texte: "B1 en panne : la pression monte, B2 coupe vers 9 bar et déclenche l'alarme", faire: [["coincer", "B1", "repos"]], attendre: 60000, verifier: { E1: false, KA1: true, HA1: true, PO1: "sure" }, si: "Le contact 13-14 de B2 (fermé quand la pression est trop haute) doit alimenter KA1, en parallèle avec les autres défauts." }
      ] },
    /* ---------- les projets BTS (U61-U62, 2 décembre) : l'éclairage du magasin, l'injection proportionnelle, le silo à drêche ---------- */
    { id: "d46-telegestion", titre: "Le coffret de télégestion", niveau: 1,
      resume: "Alimenter le télétransmetteur et câbler trois contacts secs sur ses entrées : chaque défaut part en SMS.",
      consigne: "<p>Le coffret de télégestion de la barrière (lot 2) : le disjoncteur <b>Q1</b> (2 A), le télétransmetteur <b>A1</b> et trois contacts. Câble :</p><ul><li>l'alimentation de <b>A1</b> (L et N) sous Q1 ;</li><li><b>S1</b> (défaut barrière : le contact sec de l'automate de la barrière) entre <b>DI1</b> et <b>COM</b> ;</li><li><b>S2</b> (barrière restée ouverte) entre <b>DI2</b> et COM ;</li><li><b>S3</b> (porte du coffret ouverte) entre <b>DI3</b> et COM.</li></ul><p class=\"discret\">Les entrées attendent des <b>contacts secs</b> : pas de phase dessus, sinon elles sont détruites. Chaque contact qui se ferme envoie son SMS (voir le journal).</p>",
      indice: "Q1 borne 2 vers L de A1, borne 4 vers N. Une borne de chaque contact va sur son entrée (S1 vers DI1, S2 vers DI2, S3 vers DI3) ; les autres bornes des trois contacts, reliées ensemble, vont sur COM. Aucun fil ne relie la phase ou le neutre aux contacts.",
      depart() { return exempleTeletrans({ titre: "Défi · Le coffret de télégestion", nonCable: true, sansAlim: true }); },
      exige: { Q1: "disjoncteur", A1: "teletrans", S1: "interrupteur", S2: "interrupteur", S3: "interrupteur" },
      etapes: [
        { texte: "Q1 fermé : le télétransmetteur est alimenté", verifier: { A1: true }, si: "L et N du télétransmetteur se câblent sous Q1 (bornes 2 et 4)." },
        { texte: "Défaut barrière (S1 fermé) : DI1 se ferme, l'alarme part", faire: [["basculer", "S1"]], attendre: 300, verifier: { A1: "DI1" }, si: "S1 se câble entre DI1 et COM : un contact sec, sans phase ni neutre dessus." },
        { texte: "S1 rouvert : fin d'alarme ; une alarme envoyée en tout", faire: [["basculer", "S1"]], attendre: 300, verifier: { A1: 1 } },
        { texte: "Barrière restée ouverte (S2) : DI2 seule", faire: [["basculer", "S2"]], attendre: 300, verifier: { A1: "DI2" }, si: "S2 se câble entre DI2 et COM." },
        { texte: "Porte du coffret ouverte (S3) : DI2 et DI3", faire: [["basculer", "S3"]], attendre: 300, verifier: { A1: "DI2 DI3" }, si: "S3 se câble entre DI3 et COM." },
        { texte: "Coupure secteur (Q1 ouvert) : il prévient sur sa batterie ; quatre alarmes en tout", faire: [["ouvrir", "Q1"]], attendre: 300, verifier: { A1: 4 } }
      ] },
    { id: "d42-eclairage", titre: "L'éclairage du magasin", niveau: 2,
      resume: "Un télérupteur commandé par deux poussoirs, deux rangées de luminaires, le BAES de la sortie.",
      consigne: "<p>Le coffret du magasin est posé : l'interrupteur différentiel <b>Q1</b> (30 mA), le disjoncteur <b>Q2</b> (10 A) du départ éclairage, le départ prises. Câble le départ éclairage :</p><ul><li>les poussoirs <b>S1</b> (entrée) et <b>S2</b> (réserve), <b>en parallèle</b>, sur la bobine A1-A2 du télérupteur <b>TL1</b> ;</li><li>le contact 1-2 de <b>TL1</b> allume les luminaires <b>E1</b> (vitrine) et <b>E2</b> (magasin), en parallèle ;</li><li>le <b>BAES E3</b> sur le même départ, mais <b>en amont</b> du contact de TL1 : il reste en veille quand on éteint, et ne s'allume que si le courant manque (Q2 ouvert).</li></ul><p class=\"discret\">Les neutres reviennent tous à la borne N de Q2.</p>",
      indice: "La phase de Q2 va à la borne 13 de S1 et de S2 ; leurs bornes 14 vont ensemble à A1 de TL1 ; A2 au neutre. La phase de Q2 va aussi à la borne 1 du contact de TL1 ; la borne 2 va à L de E1 et de E2 ; leurs N au neutre. E3 : L sur la phase de Q2 (avant TL1), N au neutre.",
      depart() { return exempleEclairage({ titre: "Défi · L'éclairage du magasin", nonCable: true }); },
      exige: { Q1: "differentiel", Q2: "disjoncteur", S1: "bouton", S2: "bouton", TL1: "telerupteur", E1: "luminaire", E2: "luminaire", E3: "baes" },
      etapes: [
        { texte: "Au repos : tout est éteint", verifier: { E1: false, E2: false, E3: false } },
        { texte: "Une impulsion sur S1 : la vitrine et le magasin s'allument", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 300, verifier: { TL1: true, E1: true, E2: true, E3: false }, si: "S1 doit alimenter la bobine A1-A2 de TL1 ; son contact 1-2 alimente E1 et E2, en parallèle." },
        { texte: "Une impulsion sur S2 : tout s'éteint, le BAES reste en veille", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { TL1: false, E1: false, E2: false, E3: false }, si: "S2 se câble en parallèle avec S1 : chaque impulsion fait changer TL1 d'état. Le BAES ne doit pas s'allumer quand on éteint : branche-le en amont du contact de TL1." },
        { texte: "Q2 s'ouvre (le courant manque) : le BAES s'allume", faire: [["ouvrir", "Q2"]], attendre: 300, verifier: { E3: true, E1: false }, si: "Le BAES se prend sur le départ éclairage, après Q2 : quand Q2 s'ouvre, il passe en secours." },
        { texte: "Q2 refermé : le BAES repasse en veille ; S2 rallume", faire: [["fermer", "Q2"], ["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { E3: false, E1: true, E2: true } }
      ] },
    { id: "d43-injection", titre: "L'injection proportionnelle", niveau: 2,
      resume: "La pompe doseuse suit le compteur d'eau : 20 mL de produit par m³, quel que soit le débit.",
      consigne: "<p>Dans la tour de ruissellement, il faut <b>20 mL</b> de produit de traitement par <b>m³</b> d'eau, quel que soit le débit. Le compteur d'eau <b>B1</b> donne une impulsion tous les <b>10 L</b> (contact sec 13-14) ; la pompe doseuse <b>M1</b> donne un coup à chaque impulsion sur son entrée IMP-COM.</p><ul><li>câble le contact du compteur sur l'entrée IMP-COM de M1 ;</li><li>règle la dose par coup de M1 (son réglage « dose ») pour obtenir 20 mL par m³.</li></ul><p class=\"discret\">Pour essayer : S1, puis « Mesurer » dans la carte de l'injection ; le débit d'eau se règle au curseur.</p>",
      indice: "10 L, c'est 0,01 m³ : 20 mL par m³ × 0,01 m³ = 0,2 mL par impulsion. Le contact 13-14 du compteur va directement de IMP à COM : c'est un contact sec, sans phase dessus (une tension sur IMP détruit l'entrée).",
      depart() { return exempleInjection({ titre: "Défi · L'injection proportionnelle", nonCable: true, pompe: { dose: 1 } }); },
      exige: { Q1: "disjoncteur", S1: "interrupteur", B1: "compteur", B2: "flotteur", M1: "pompedos", PO1: "injection" },
      etapes: [
        { texte: "S1 : la pompe doseuse est alimentée", faire: [["basculer", "S1"], ["mesurer", "PO1"]], attendre: 1000, verifier: { M1: true, H1: true } },
        { texte: "Deux minutes à 10 m³/h : 20 mL de produit par m³ d'eau (à 1 près)", attendre: 120000, verifier: { "dose:PO1": [19, 21] }, si: "Dosage à 0 : le contact du compteur doit fermer l'entrée IMP-COM de la pompe. Dosage trop fort : règle la dose par coup (une impulsion tous les 10 L)." },
        { texte: "Débit doublé (20 m³/h) : le dosage reste à 20 mL par m³", faire: [["regler", "PO1", 20], ["mesurer", "PO1"]], attendre: 60000, verifier: { "dose:PO1": [19, 21] }, si: "La pompe suit le compteur : à débit double, deux fois plus d'impulsions, deux fois plus de coups." },
        { texte: "Bidon presque vide : la pompe s'arrête, H2 s'allume", faire: [["bidon", "PO1", 6]], attendre: 1000, verifier: { M1: false, H2: true } }
      ] },
    { id: "d45-arrosage", titre: "Programme l'arrosage autonome", niveau: 2,
      resume: "GRAFCET avec temporisations : trois secteurs l'un après l'autre, arrêt sur manque d'eau, pluie ou arrêt.",
      consigne: "<p>L'arrosage est câblé sur un automate 230 V (comme le Zelio du projet) : <b>S1</b> (départ) sur %I0.0, <b>S2</b> (arrêt, à ouverture) sur %I0.1, <b>B1</b> (manque d'eau dans la cuve) sur %I0.2, <b>B2</b> (pluie) sur %I0.3, <b>F1</b> (relais thermique de la pompe, 95-96) sur %I0.4 ; <b>KM1</b> (la pompe), <b>YV1</b>, <b>YV2</b>, <b>YV3</b> (les trois secteurs) et <b>H1</b> (défaut) sur %Q0.0 à %Q0.4. Programme <b>API1</b> en GRAFCET :</p><ul><li>S1, s'il ne manque pas d'eau, s'il ne pleut pas et si F1 est bon : la pompe arrose le secteur 1 pendant 20 s, puis le secteur 2 pendant 20 s, puis le secteur 3 pendant 20 s, et s'arrête ;</li><li>un seul secteur à la fois, et la pompe tourne avec ;</li><li>S2, le manque d'eau, la pluie ou F1 : tout s'arrête ;</li><li>H1 : manque d'eau ou F1 déclenché.</li></ul><p class=\"discret\">En vrai, des minutes par secteur, et l'horloge de l'automate donne le départ. Pour essayer : clique sur B1 ou sur B2 pendant la simulation.</p>",
      indice: "Étapes : 0 (H1 si B1 + /F1) → S1 · /B1 · /B2 · F1 → 1 (KM1, YV1) → t/X1/20s → 2 (KM1, YV2) → t/X2/20s → 3 (KM1, YV3) → t/X3/20s → 0. Et de 1, de 2 ou de 3 vers 0 : /S2 + B1 + B2 + /F1.",
      depart() { return exempleArrosage({ titre: "Défi · L'arrosage autonome", sansProg: true }); },
      exige: { API1: "automate", S1: "bouton", S2: "bouton", B1: "capteur", B2: "capteur", KM1: "contacteur", YV1: "electrovanne", YV2: "electrovanne", YV3: "electrovanne", H1: "voyant" },
      etapes: [
        { texte: "Au repos : la pompe et les secteurs à l'arrêt", verifier: { KM1: false, YV1: false, YV2: false, YV3: false, H1: false } },
        { texte: "S1 : la pompe arrose le secteur 1", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 1000, verifier: { KM1: true, YV1: true, YV2: false, YV3: false }, si: "S1 · /B1 · /B2 · F1 : la pompe (KM1) et le secteur 1 (YV1)." },
        { texte: "20 s plus tard : le secteur 2, seul", attendre: 20000, verifier: { KM1: true, YV1: false, YV2: true, YV3: false }, si: "Une temporisation de 20 s sur l'étape du secteur 1 (t/X1/20s) passe au secteur 2." },
        { texte: "20 s plus tard : le secteur 3, seul", attendre: 20000, verifier: { KM1: true, YV2: false, YV3: true } },
        { texte: "20 s plus tard : fin de l'arrosage", attendre: 20000, verifier: { KM1: false, YV1: false, YV2: false, YV3: false }, si: "Après le secteur 3, retour à l'étape initiale : tout s'arrête." },
        { texte: "Il pleut (B2) ; S1 : rien ne part", faire: [["appuyer", "B2"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 2000, verifier: { KM1: false, YV1: false }, si: "Pas d'arrosage quand il pleut : /B2 dans la condition de départ." },
        { texte: "La pluie cesse ; S1 : l'arrosage part", faire: [["relacher", "B2"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 5000, verifier: { KM1: true, YV1: true } },
        { texte: "L'eau manque (B1) : tout s'arrête, H1 s'allume", faire: [["appuyer", "B1"]], attendre: 500, verifier: { KM1: false, YV1: false, H1: true }, si: "Le manque d'eau (B1) doit tout arrêter (la pompe ne doit pas tourner à sec) et allumer H1." },
        { texte: "L'eau revient ; S1, puis S2 au secteur 2 : tout s'arrête", faire: [["relacher", "B1"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 25000, verifier: { KM1: true, YV2: true, H1: false } },
        { texte: "S2 (arrêt)", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 500, verifier: { KM1: false, YV2: false }, si: "S2 est à ouverture : /S2 doit tout arrêter, à chaque étape." }
      ] },
    { id: "d44-silo", titre: "Programme la LOGO! du silo à drêche", niveau: 3,
      resume: "GRAFCET : la vanne d'abord, la vis ensuite, 50 tours pour 1 000 kg, jamais de drêche par terre.",
      consigne: "<p>Le silo est câblé sur un automate 230 V (comme la LOGO! 230RCE du projet) : <b>S1</b> (chargement) sur %I0.0, <b>S2</b> (arrêt, à ouverture) sur %I0.1, <b>B1</b> (vanne ouverte) et <b>B2</b> (vanne fermée) sur %I0.2 et %I0.3, <b>B3</b> (un tour de vis) sur %I0.4, <b>B4</b> (remorque présente) sur %I0.5, <b>B5</b> (drêche en bas du silo) sur %I0.6, <b>F1</b> (relais thermique, 95-96) sur %I0.7 ; <b>KM1</b> (la vis), <b>YV1</b> (la vanne), <b>H1</b> (chargement) et <b>H2</b> (défaut) sur %Q0.0 à %Q0.3. Programme <b>API1</b> en GRAFCET :</p><ul><li>S1, avec une remorque, la vanne fermée, de la drêche et F1 bon : la vanne s'ouvre (YV1) ; H1 tout le long du chargement ;</li><li>la vis (KM1) ne tourne que <b>vanne ouverte</b> (B1) : sinon elle force contre la vanne (bourrage) ;</li><li>la vis sort 20 kg par tour : compte ses tours (B3) et arrête à <b>1 000 kg</b> ; la vanne se referme ;</li><li>S2, la remorque qui part ou F1 : la vis s'arrête et la vanne se ferme ; jamais de drêche par terre ;</li><li>H2 : silo vide (B5 à 0) ou F1 déclenché.</li></ul><p class=\"discret\">Pour essayer : « Une remorque arrive » dans la carte du silo (simulation).</p>",
      indice: "1 000 kg à 20 kg par tour : 50 tours. Étapes : 0 (R %C0 ; H2 si /B5 + /F1) → S1 · B4 · B2 · B5 · F1 → 1 (YV1, H1) → B1 → 2 (YV1, KM1, H1) → ↑B3 → 3 (YV1, KM1, H1, +1 sur %C0) → C0.V < 50 : retour à 2 ; C0.V >= 50 : 4 (H1 ; la vanne se ferme) → B2 → 0. Et de 1 ou de 2 vers 4 : /S2 + /B4 + /F1.",
      depart() { return exempleSilo({ titre: "Défi · Le silo à drêche", sansProg: true }); },
      exige: { API1: "automate", S1: "bouton", S2: "bouton", B1: "fdc", B2: "fdc", B3: "capteur", B4: "capteur", B5: "capteur", KM1: "contacteur", YV1: "electrovanne", H1: "voyant", H2: "voyant", PO1: "silo" },
      etapes: [
        { texte: "Au repos : vanne fermée, vis arrêtée", verifier: { B2: true, KM1: false, YV1: false } },
        { texte: "S1 sans remorque : rien ne bouge", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 2500, verifier: { YV1: false, KM1: false }, si: "La vanne ne doit s'ouvrir que si une remorque est là (B4) : sinon la drêche tombe par terre." },
        { texte: "Une remorque arrive ; S1 : la vanne s'ouvre, H1 s'allume, la vis attend", faire: [["remorque", "PO1"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 500, verifier: { YV1: true, H1: true, KM1: false }, si: "S1 · B4 · B2 · B5 · F1 ouvre la vanne (YV1) ; la vis attend que la vanne soit ouverte (B1), sinon elle force contre la vanne." },
        { texte: "Vanne ouverte (B1) : la vis tourne", attendre: 2500, verifier: { B1: true, KM1: true, YV1: true } },
        { texte: "50 tours : 1 000 kg dans la remorque ; la vis s'arrête, la vanne se referme", attendre: 60000, verifier: { "remorque:PO1": [950, 1050], KM1: false, YV1: false, B2: true, H1: false, PO1: "propre" }, si: "Compte les tours de la vis (front montant de B3 sur un compteur %C0) et arrête à 50 tours (1 000 kg à 20 kg par tour), puis ferme la vanne." },
        { texte: "La remorque pleine repart, une vide arrive ; S1 : le chargement reprend", faire: [["remorque", "PO1"], ["remorque", "PO1"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 8000, verifier: { KM1: true }, si: "Le compteur doit repartir de 0 à chaque chargement (R %C0 à l'étape initiale)." },
        { texte: "S2 (arrêt) : la vis s'arrête, la vanne se ferme", faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 3000, verifier: { KM1: false, YV1: false, B2: true, PO1: "propre" }, si: "S2 est à ouverture : /S2 doit arrêter la vis et fermer la vanne." },
        { texte: "S1 : le chargement reprend", faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 6000, verifier: { KM1: true } },
        { texte: "La remorque part en route : la vis s'arrête aussitôt, rien par terre", faire: [["remorque", "PO1"]], attendre: 3000, verifier: { KM1: false, YV1: false, PO1: "propre" }, si: "Sans remorque (B4 à 0), la vis doit s'arrêter tout de suite : sinon la drêche tombe par terre." },
        { texte: "Le silo est vide : H2 s'allume, S1 ne lance rien", faire: [["remplir", "PO1", 0], ["remorque", "PO1"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 2500, verifier: { H2: true, YV1: false, KM1: false }, si: "B5 (drêche en bas) à 0 : le silo est vide. H2 doit s'allumer, et S1 ne doit rien lancer (la vis tournerait à vide)." }
      ] }
  ];
  /* ---------- l'ordre des défis : quatre parcours, chacun du plus simple au plus dur (1er décembre, demande d'Olivier :
     « c'est un peu brouillon quand on commence les défis, ce n'est pas progressif »). Les identifiants ne changent pas
     (progression des élèves, suivi du professeur) ; les numéros suivent cet ordre. Un défi oublié ici passe à la fin. ---------- */
  const PARCOURS = [
    { id: "commande", nom: "Commander un moteur", court: "Moteur", resume: "Boutons, contacteurs, protections : du voyant au démarrage étoile-triangle.",
      defis: ["d1-lampe", "d34-bobine", "d35-contact", "d2-maintien", "d3-thermique", "d4-signal", "d16-deux-postes", "d6-puissance", "d5-verrou", "d17-a-coups",
        "d12-va-et-vient", "d28-frein", "d29-dahlander", "d18-etoile-triangle", "d19-cascade", "d27-securite"] },
    { id: "protection", nom: "Protéger et alimenter", court: "Protection", resume: "Le différentiel, le cos φ, le groupe électrogène.", defis: ["d24-differentiel", "d25-cos-phi", "d26-groupe"] },
    { id: "automate", nom: "Automate et variateur", court: "Automate", resume: "Variateur de vitesse, Ladder, GRAFCET, capteurs, systèmes automatisés.",
      defis: ["d10-potentiometre", "d7-ladder", "d8-grafcet", "d9-variateur", "d11-cuve", "d13-tapis", "d14-tri", "d15-defaut", "d20-feux", "d21-barriere", "d22-monte-charge", "d23-station"] },
    { id: "regulation", nom: "Réguler", court: "Régulation", resume: "La boucle fermée : régler un PID, identifier un système.", defis: ["d30-surpresseur", "d31-niveau", "d32-four", "d33-identifier"] },
    { id: "chaudiere", nom: "Chaudière vapeur", court: "Chaudière", resume: "Brûleur, pressostats, sécurités de manque d'eau, pompe alimentaire, voyants, afficheurs à seuils, alarme : le coffret d'une chaufferie.",
      defis: ["d36-bruleur", "d37-securites-chaudiere", "d38-pompe-alimentaire", "d39-voyants-chaudiere", "d40-afficheurs", "d41-alarme-chaudiere"] },
    { id: "projets", nom: "Projets BTS", court: "Projets", resume: "Les systèmes des projets U61-U62 : la télégestion, l'éclairage du magasin, l'injection proportionnelle, l'arrosage autonome, le silo à drêche (automates 230 V).",
      defis: ["d46-telegestion", "d42-eclairage", "d43-injection", "d45-arrosage", "d44-silo"] },
    // en dernier, pour ne pas changer le numéro des autres défis (il est dans les résultats envoyés au professeur)
    { id: "labo", nom: "Systèmes du labo", court: "Labo", resume: "Les vrais systèmes du labo, comme au CCF : le programme du Twido du monte-charge, l'éclairage du Ciné 3S.", defis: ["d47-mc-labo", "d48-cine3s"] }
  ];
  {
    const parId = {}; DEFIS.forEach((d) => { parId[d.id] = d; });
    const ordre = []; PARCOURS.forEach((P) => P.defis.forEach((id) => { if (parId[id]) { parId[id].parcours = P.id; ordre.push(parId[id]); delete parId[id]; } }));
    Object.values(parId).forEach((d) => { d.parcours = d.parcours || PARCOURS[PARCOURS.length - 1].id; ordre.push(d); });
    DEFIS.length = 0; ordre.forEach((d, k) => {   // le titre du schéma de départ porte le numéro du défi dans cet ordre
      const dep = d.depart; d.depart = function () { const s = dep.apply(this, arguments); if (s && typeof s.titre === "string") s.titre = s.titre.replace(/^Défi( \d+)? · /, `Défi ${k + 1} · `); return s; };
      DEFIS.push(d); });
  }

  /* ---------- dépannage : un schéma juste, une panne cachée (tirée au hasard parmi celles que l'essai montre) ---------- */
  const ex = (id) => () => EXEMPLES.find((e) => e.id === id).construire();
  /* les pannes de la station du labo, comme au CCF (2 décembre ; 3 décembre : le câblage du folio 04) : relais de niveau (fonction
     inversée, sensibilité, hors service), borne desserrée sur P2, fusible de F4, bobine de KM3, contact de Q2 dans la chaîne de
     sécurité, KA1 13-14 (le maintien, et le commun des sorties du module), S12, F2, fil de U6 (vers I5), phases de M1, clapet C4.
     Les fils sont repérés par un de leurs points (exempleSpbe). */
  function pannesSpbe(s) {
    const pc = (ref, type) => s.pieces.find((q) => q.ref === ref && (!type || q.type === type)), L = [];
    const fil = (x, y) => s.fils.find((f) => f.pts.some((q) => q[0] === x && q[1] === y));
    const ajoute = (o) => { if (o && (o.fil || o.piece)) L.push(o); };
    const id = (q) => (q ? q.id : null);
    ajoute({ piece: id(pc("U4", "rm4")), sorte: "fonction" }); ajoute({ piece: id(pc("U6", "rm4")), sorte: "fonction" });
    ajoute({ piece: id(pc("U5", "rm4")), sorte: "sensib" }); ajoute({ piece: id(pc("U2", "rm4")), sorte: "sensib" });
    ajoute({ piece: id(pc("U3", "rm4")) });
    const f2 = s.fils.find((f) => f.pts.length === 2 && f.pts[0][0] === 26 && f.pts[0][1] === 39);   // KM2 4 → M2 V : la borne desserrée
    if (f2) ajoute({ fil: f2.id });
    ajoute({ piece: id(pc("F4", "sectionneur")), i: 1 });
    ajoute({ piece: id(pc("KM3", "bobine")) });
    ajoute({ piece: id(s.pieces.find((q) => q.ref === "Q2" && q.type === "contact_no")) });
    ajoute({ piece: id(s.pieces.find((q) => q.ref === "KA1" && q.type === "contact_no" && q.p.num === "13-14")) });
    ajoute({ piece: id(pc("S12", "bp_nf")) });
    ajoute({ piece: id(pc("F2", "fusible")) });
    const fu6 = fil(159, 43); if (fu6) ajoute({ fil: fu6.id });   // U6 15 → I5 (NBH)
    ajoute({ piece: id(pc("M1", "moteur")), sorte: "phases" });
    ajoute({ piece: id(pc("PO1", "spbe")), sorte: "clapet" });
    return L;
  }
  /* les pannes du Ciné 3S, comme au CCF (2 décembre ; 4 décembre : le désenfumage, le BAES et sa télécommande, le gradateur) : un réglage
     du pupitre (l'écart, la consigne), la borne de KM5 vers IP1, IP1 laissé ouvert, un défaut d'isolement de M1, F1 réglé trop bas, un
     fusible de Q2, le fil du transmetteur B1, les bobines de KM2, de KA2, de KMDEF et de KA3, le verrouillage KM51 21-22, Q5 13-14, une
     phase de TR2, le contact GV de S10 ; le déclencheur DM (11-12), KM1 21-22 et KMDEF 33-34, un pôle de Q11 ; le gradateur GR1, le fil
     221 (%QW0.10), FU7, la lampe E4 ; la batterie du BAES E3, la télécommande U2 et son fil +. Les fils sont repérés par leurs deux
     bouts (exemple3sa). */
  function pannes3sa(s) {
    const pc = (ref, type, num) => s.pieces.find((q) => q.ref === ref && (!type || q.type === type) && (!num || (q.p || {}).num === num)), L = [];
    const bout = (q, x) => q[0] === x[0] && q[1] === x[1];
    const fil = (a, b) => s.fils.find((f) => f.pts.length >= 2 && bout(f.pts[0], a) && bout(f.pts[f.pts.length - 1], b));
    const ajoute = (o) => { if (o && (o.fil || o.piece)) L.push(o); };
    const id = (q) => (q ? q.id : null);
    const po = pc("PO1", "salle");
    ajoute({ piece: id(po), sorte: "ecart", valeur: 8 }); ajoute({ piece: id(po), sorte: "consigne", valeur: 30 });
    ajoute({ fil: id(fil([148, 96], [148, 100])) });   // KM5 → IP1 : la borne desserrée
    ajoute({ piece: id(pc("IP1", "inter_sect")), sorte: "ouvert" });
    ajoute({ piece: id(pc("M1", "moteur2v")), sorte: "isolement", borne: "1U" });
    ajoute({ piece: id(pc("F1", "thermique")), sorte: "reglage" });
    ajoute({ piece: id(pc("Q2", "sectionneur")), i: 1 });
    ajoute({ fil: id(fil([262, 93], [228, 104])) });   // le − du transmetteur B1 → %IW3.0
    ajoute({ piece: id(pc("KM2", "bobine")) }); ajoute({ piece: id(pc("KA2", "relais")) });
    ajoute({ piece: id(pc("KM51", "contact_nf")) }); ajoute({ piece: id(pc("Q5", "contact_no")) });
    ajoute({ piece: id(pc("TR2", "transfo3")), i: 2 });
    ajoute({ piece: id(pc("S10", "commutateur", "23-24")) });
    // le désenfumage
    ajoute({ piece: id(pc("DM", "arret_urgence")) });                 // le contact 11-12 du déclencheur ne conduit plus : KM1 ne colle pas
    ajoute({ piece: id(pc("KMDEF", "bobine")) }); ajoute({ piece: id(pc("KA3", "relais")) });
    ajoute({ piece: id(pc("KM1", "contact_nf", "21-22")) });         // KMDEF ne colle plus
    ajoute({ piece: id(pc("KMDEF", "contact_no", "33-34")) });       // KM51 ne colle plus en désenfumage : pas de point étoile
    ajoute({ piece: id(pc("Q11", "disjoncteur")), i: 0 });
    // l'éclairage de la salle, le BAES et sa télécommande
    ajoute({ piece: id(pc("GR1", "gradateur")) });
    ajoute({ fil: id(fil([70, 94], [186, 112])) });   // 221 : %QW0.10 → la borne 6 du gradateur
    ajoute({ piece: id(pc("FU7", "fusible")) }); ajoute({ piece: id(pc("E4", "luminaire")) });
    ajoute({ piece: id(pc("E3", "baes")) }); ajoute({ piece: id(pc("U2", "telecommande")) });
    ajoute({ fil: id(fil([22, 40], [54, 90])) });   // le + de la télécommande (30) → le BAES
    return L;
  }
  function pannesHarmotris(s) {
    const pc = (ref, type, num) => s.pieces.find((q) => q.ref === ref && (!type || q.type === type) && (!num || (q.p || {}).num === num)), L = [];
    const bout = (q, x) => q[0] === x[0] && q[1] === x[1];
    const fil = (a, b) => s.fils.find((f) => f.pts.length >= 2 && bout(f.pts[0], a) && bout(f.pts[f.pts.length - 1], b));
    const ajoute = (o) => { if (o && (o.fil || o.piece)) L.push(o); };
    const id = (q) => (q ? q.id : null);
    ajoute({ piece: id(pc("KA0", "relais")) });                       // la bobine de KA0 coupée : Q1 ne tient pas
    ajoute({ piece: id(pc("S12", "fdc_nf")) });                        // le contact de porte ne conduit plus
    ajoute({ piece: id(pc("Q1", "mn")) });                             // la bobine MN de Q1 coupée
    ajoute({ piece: id(pc("M3", "ventilateur")) });                    // un ventilateur hors service
    ajoute({ piece: id(pc("I4", "mesure")), i: 1 });                   // un cavalier de I4 oublié (côté phase)
    ajoute({ piece: id(pc("VAR1", "gradateur")) });                    // le gradateur VAR1 hors service
    ajoute({ piece: id(pc("KM16", "contact_nf", "21-22")) });          // le verrouillage KM16 21-22 (branche de KM15) ne conduit plus
    ajoute({ piece: id(pc("C21", "condensateur")) });                  // un condensateur du filtre de rang 3 coupé
    ajoute({ piece: id(pc("KM3", "contact_no", "13-14")) });           // le contact du voyant H5
    ajoute({ piece: id(pc("Q2P", "disjoncteur")), i: 0 });             // un pôle de Q2P : T1 sans une phase
    ajoute({ piece: id(pc("KM10", "contact_no", "13-14")) });          // l'auto-maintien du variateur
    ajoute({ piece: id(pc("Q10", "contact_no", "43-44")) });           // le contact de Q10 dans la commande de KM10
    ajoute({ fil: id(fil([176, 119], [88, 129])) });                   // L2 du réseau direct vers KM5 (R3-R4) : la borne desserrée
    ajoute({ piece: id(pc("SA0", "selecteur", "3-4")) });              // la clé SA0 ne shunte plus la porte
    return L;
  }
  /* les pannes du monte-charge du labo (4 décembre), comme on en cache au CCF : la chaîne du frein (F4, la bobine de KA2, celle de FR1 :
     le frein reste serré, le moteur force et le variateur se met en défaut), un capteur de position (le fil de S14 : la cabine
     descend jusqu'à la surcourse), un contact de porte (S16), les contacts de KA1 (53-54 vers l'automate, 13-14 l'auto-maintien),
     la porte de la machinerie (S4), l'ordre de montée (le fil de %Q0.0 vers LI1), un pôle de Q2 (le variateur sans une phase), la
     consigne de vitesse (le fil de P1 vers AI1 : 0 Hz), deux phases inversées au moteur (la cabine part à l'envers), une lampe
     (L9), le fil de S12 (les voyants verts restent allumés). Les fils sont repérés par leur premier point (exempleMonteChargeLabo). */
  function pannesMcLabo(s) {
    const pc = (ref, type, num) => s.pieces.find((q) => q.ref === ref && (!type || q.type === type) && (!num || (q.p || {}).num === num)), L = [];
    const fil = (x, y) => s.fils.find((f) => f.pts.length >= 2 && f.pts[0][0] === x && f.pts[0][1] === y);
    const ajoute = (o) => { if (o && (o.fil || o.piece)) L.push(o); };
    const id = (q) => (q ? q.id : null);
    ajoute({ piece: id(pc("F4", "fusible")) });                        // le fusible du secondaire 48 V : le frein reste serré
    ajoute({ piece: id(pc("KA2", "relais")) });                        // la bobine de KA2 coupée
    ajoute({ piece: id(pc("FR1", "frein")) });                         // la bobine du frein coupée
    ajoute({ fil: id(fil(166, 87)) });                                 // S14 → %I0.6 : l'automate ne voit pas l'étage 1
    ajoute({ piece: id(pc("S16", "fdc_no")) });                        // le contact de la porte de l'étage 1 ne conduit plus
    ajoute({ piece: id(pc("KA1", "contact_no", "53-54")) });           // KA1 53-54 : l'automate croit l'installation hors service
    ajoute({ piece: id(pc("KA1", "contact_no", "13-14")) });           // l'auto-maintien de KA1
    ajoute({ piece: id(pc("S4", "fdc_nf")) });                         // le contact de la porte de la machinerie ne conduit plus
    ajoute({ fil: id(fil(64, 49)) });                                  // %Q0.0 → LI1 : la cabine ne monte plus
    ajoute({ piece: id(pc("Q2", "disj_moteur")), i: 1 });              // un pôle de Q2 : le variateur sans une phase
    ajoute({ fil: id(fil(64, 59)) });                                  // P1 → AI1 : la consigne à 0 Hz
    ajoute({ piece: id(pc("M1", "moteur")), sorte: "phases" });        // deux phases inversées au bornier de M1
    ajoute({ piece: id(pc("L9", "voyant")) });                         // la lampe blanche de l'étage 2
    ajoute({ fil: id(fil(154, 87)) });                                 // S12 → %I0.4 : les voyants verts restent allumés
    return L;
  }
  const DEPANNAGES = [
    { id: "p1-marche-arret", titre: "Démarrage direct", niveau: 1, base: ex("marche-arret"),
      resume: "Marche-arrêt d'un moteur : S2, S1, auto-maintien, relais thermique.",
      fonctionnement: "<p>On appuie sur <b>S2</b> (marche) : le contacteur <b>KM1</b> colle et le moteur <b>M1</b> démarre. Quand on lâche S2, KM1 reste collé : son contact 13-14 le maintient. <b>S1</b> (arrêt) arrête tout. Si le moteur force, le relais thermique <b>F1</b> déclenche et arrête le moteur.</p>",
      essai: [
        { faire: [["appuyer", "S2"]], verifier: { KM1: true, M1: "marche" } },
        { faire: [["relacher", "S2"]], verifier: { KM1: true, M1: "marche" } },
        { faire: arret, verifier: { KM1: false, M1: "arret" } },
        { faire: marche, attendre: 1500, verifier: { KM1: true, M1: "marche" } },
        { faire: [["surcharge", "F1"]], verifier: { KM1: false, M1: "arret" } },
        { faire: [["rearmer", "F1"]], verifier: { KM1: false } }] },
    { id: "p2-signalisation", titre: "Marche-arrêt avec voyants", niveau: 1, base: ex("signalisation"),
      resume: "Le même, avec H1 (en marche) et H2 (défaut thermique).",
      fonctionnement: "<p>Comme le démarrage direct : <b>S2</b> met en marche, <b>S1</b> arrête, <b>KM1</b> se maintient tout seul. En plus, le voyant <b>H1</b> (vert) s'allume quand le moteur tourne, et le voyant <b>H2</b> (orange) quand le relais thermique <b>F1</b> a déclenché.</p>",
      essai: [
        { verifier: { H1: false, H2: false } },
        { faire: marche, verifier: { KM1: true, M1: "marche", H1: true, H2: false } },
        { faire: arret, verifier: { KM1: false, M1: "arret", H1: false } },
        { faire: marche, attendre: 1500, verifier: { KM1: true, M1: "marche" } },
        { faire: [["surcharge", "F1"]], verifier: { KM1: false, H1: false, H2: true } },
        { faire: [["rearmer", "F1"]], verifier: { KM1: false, H2: false } }] },
    { id: "p3-inversion", titre: "Inversion du sens de marche", niveau: 2, base: ex("inversion"),
      resume: "Deux contacteurs, deux sens, un verrouillage électrique.",
      fonctionnement: "<p><b>S2</b> : <b>KM1</b> colle, le moteur tourne dans le sens 1. <b>S3</b> : <b>KM2</b> colle, il tourne dans le sens 2. <b>S1</b> arrête. Chaque contacteur se maintient tout seul (13-14), et ils ne peuvent pas coller ensemble : le verrouillage passe par KM1 21-22 et KM2 21-22.</p>",
      essai: [
        { faire: marche, verifier: { KM1: true, KM2: false, M1: "sens1" } },
        { faire: arret, verifier: { KM1: false, M1: "arret" } },
        { faire: [["appuyer", "S3"], ["relacher", "S3"]], attendre: 1500, verifier: { KM2: true, KM1: false, M1: "sens2" } },
        { faire: arret, verifier: { KM2: false, M1: "arret" } },
        { faire: marche, attendre: 1500, verifier: { KM1: true, M1: "sens1" } },
        { faire: [["surcharge", "F1"]], verifier: { KM1: false, KM2: false } }] },
    { id: "p4-automate", titre: "Marche-arrêt par automate", niveau: 2, base: ex("api-ladder"),
      resume: "Les boutons sur les entrées, KM1 et H1 sur les sorties.",
      fonctionnement: "<p>Les boutons <b>S1</b>, <b>S2</b> et le contact <b>F1</b> 95-96 arrivent sur les entrées de l'automate <b>API1</b> ; <b>KM1</b> et <b>H1</b> sont sur ses sorties. <b>S2</b> : KM1 colle, le moteur démarre, H1 s'allume, et ça reste en marche quand on lâche S2. <b>S1</b> arrête ; une surcharge de <b>F1</b> aussi. Les voyants de l'automate montrent ses entrées et ses sorties : c'est la première chose à regarder.</p>",
      essai: [
        { verifier: { KM1: false, H1: false } },
        { faire: [["appuyer", "S2"]], verifier: { KM1: true, M1: "marche" } },
        { faire: [["relacher", "S2"]], verifier: { KM1: true, H1: true } },
        { faire: arret, verifier: { KM1: false, H1: false, M1: "arret" } },
        { faire: marche, attendre: 1500, verifier: { KM1: true, M1: "marche" } },
        { faire: [["surcharge", "F1"]], verifier: { KM1: false } },
        { faire: [["rearmer", "F1"]], verifier: { KM1: false } }] },
    { id: "p5-etoile-triangle", titre: "Démarrage étoile-triangle", niveau: 3, base: ex("etoile-triangle"),
      resume: "Trois contacteurs, un relais temporisé, une commande en 24 V.",
      fonctionnement: "<p><b>S2</b> : <b>KM1</b> et <b>KM2</b> collent, le moteur démarre en <b>étoile</b>. 3 s plus tard, le relais temporisé <b>KA1</b> fait retomber KM2 et coller <b>KM3</b> : le moteur passe en <b>triangle</b>. <b>S1</b> arrête tout. La commande est en 24 V, par le transformateur <b>T1</b>.</p>",
      essai: [
        { faire: marche, verifier: { KM1: true, KM2: true, KM3: false, M1: "etoile" } },
        { attendre: 3300, verifier: { KM1: true, KM2: false, KM3: true, M1: "triangle" } },
        { faire: arret, verifier: { KM1: false, KM2: false, KM3: false, M1: "arret" } },
        { faire: marche, attendre: 3300, verifier: { M1: "triangle" } },
        { faire: [["surcharge", "F1"]], verifier: { KM1: false, KM3: false } }] },
    { id: "p6-spbe", titre: "Station de pompage du labo (SPBE-C)", niveau: 3, base: ex("spbe"), pannes: pannesSpbe,
      resume: "La platine Zelio de la station : mise en énergie, relais de niveau, trois pompes, le programme de la platine (version 2.1, avec la marche manuelle de 2013). Les pannes du CCF.",
      fonctionnement: "<p><b>S1</b> met la platine en énergie : <b>KA1</b> colle et se maintient par KA1 13-14, si la chaîne de sécurité est fermée (contacts de <b>F3</b>, <b>Q2</b> et <b>Q1</b>) ; <b>H1</b> s'allume. <b>S2</b> la met hors énergie. KA1 13-14 alimente aussi le commun des sorties du module logique <b>U7</b>.</p>"
        + "<p><b>S4</b> sur AUTO, <b>S11</b> (DCY) lance le cycle (<b>H11</b> allumé) ; <b>S12</b> (ACY) ou S4 sur MANU l'arrête et remet le programme au départ. Le programme du Zelio (version 2.1, un GRAFCET) mène trois séquences en même temps. <b>P1</b> remplit le bassin jusqu'à l'électrode <b>NBH</b> ; si l'eau n'a pas atteint <b>NBB</b> au bout de 5 s : défaut MANQUE D'EAU. Une fois le bassin rempli, P1 y refait l'appoint chaque fois que l'eau quitte NBH (défaut BASSIN A SEC si elle quitte NBB pendant l'appoint) ; et quand l'eau quitte <b>NRI</b>, <b>P2</b> remplit le réservoir ; s'il n'est pas à <b>NRH</b> 15 s plus tard, <b>P3</b> l'aide ; elles s'arrêtent à NRH (défaut RESERVOIR SEC si l'eau quitte quand même <b>NRB</b> alors que P2 et P3 tournent). P2 et P3 ne tournent que si l'eau touche NBB. Un défaut allume <b>H3</b>, s'écrit sur l'afficheur du Zelio (s'il y en a deux, RESERVOIR SEC passe avant BASSIN A SEC) et reste jusqu'à ACY.</p>"
        + "<p>S4 sur MANU (la marche manuelle de la version de 2013) : <b>S5</b>, <b>S7</b>, <b>S9</b> font tourner P1, P2, P3 tant qu'on appuie ; P2 et P3 seulement si l'eau touche NBB. Les électrodes sont lues par les relais de niveau <b>U2</b> à <b>U6</b> (fonction vidange, 10 kΩ), sur les entrées I1 à I5.</p>",
      essai: [
        { verifier: { KA1: false, H1: false, KM1: false, KM2: false, KM3: false, H11: false, H3: false, U2: false, U3: false, U4: false, U5: false, U6: false } },
        { faire: [["appuyer", "S1"], ["relacher", "S1"]], attendre: 300, verifier: { KA1: true, H1: true, KM1: false, H11: false } },
        { faire: [["appuyer", "S11"], ["relacher", "S11"]], attendre: 500, verifier: { H11: false, KM1: false } },
        { faire: [["basculer", "S4"], ["appuyer", "S11"], ["relacher", "S11"]], attendre: 2000, verifier: { H11: true, KM1: true, M1: "marche", KM2: false, KM3: false, H3: false } },
        { attendre: 18000, verifier: { KM2: true, M2: "marche", KM3: false, H3: false } },
        { attendre: 14000, verifier: { KM2: true, KM3: true, M3: "marche", H3: false } },
        { attendre: 16000, verifier: { KM1: false, KM2: false, KM3: false, H3: false, PO1: { bassin: [70, 90], reservoir: [70, 90] } } },
        { faire: [["appuyer", "S12"], ["relacher", "S12"]], attendre: 500, verifier: { KM1: false, KM2: false, KM3: false, H11: false } },
        { faire: [["ouvrir", "PO1", "v3"]], attendre: 10000, verifier: { KM1: false, KM2: false, PO1: { bassin: [55, 72], reservoir: [75, 90] } } },
        { faire: [["fermer", "PO1", "v3"], ["appuyer", "S11"], ["relacher", "S11"]], attendre: 6000, verifier: { H11: true, KM1: false, KM2: false, KM3: false, H3: false, PO1: { bassin: [75, 90] } } },
        { faire: [["ouvrir", "PO1", "v1"], ["ouvrir", "PO1", "v2"]], attendre: 8000, verifier: { KM2: false, KM3: false } },
        { attendre: 6000, verifier: { KM2: true, KM3: false, H3: false } },
        { faire: [["fermer", "PO1", "v1"], ["fermer", "PO1", "v2"], ["basculer", "S4"]], attendre: 500, verifier: { KM1: false, KM2: false, KM3: false, H11: false } },
        { faire: [["appuyer", "S7"]], attendre: 1000, verifier: { KM2: true, M2: "marche", KM1: false } },
        { faire: [["relacher", "S7"], ["appuyer", "S9"]], attendre: 1000, verifier: { KM2: false, KM3: true, M3: "marche" } },
        { faire: [["relacher", "S9"], ["appuyer", "S5"]], attendre: 1000, verifier: { KM3: false, KM1: true, M1: "marche" } },
        { faire: [["relacher", "S5"], ["surcharge", "F3"]], attendre: 300, verifier: { KM1: false, KA1: false, H1: false } },
        { faire: [["rearmer", "F3"], ["appuyer", "S1"], ["relacher", "S1"]], attendre: 300, verifier: { KA1: true, H1: true } },
        { faire: [["appuyer", "S2"], ["relacher", "S2"]], attendre: 300, verifier: { KA1: false, H1: false } }] },
    { id: "p7-3sa", titre: "Ciné 3S du labo (salle de spectacle)", niveau: 3, base: ex("3sa"), pannes: pannes3sa,
      resume: "La platine TSX 37 du Ciné 3S : mise en service, éclairage par gradateur, extraction PV et GV dans un îlot IT, soufflage et chauffage, désenfumage, BAES et télécommande, simulation du spectacle. Les pannes du CCF.",
      fonctionnement: "<p><b>S4</b> met l'installation en service : <b>KM1</b> colle et se maintient, si le déclencheur de désenfumage <b>DM</b> et l'arrêt d'urgence <b>AU</b> sont au repos ; <b>H6</b> s'allume. <b>S3</b> arrête tout ; l'arrêt d'urgence aussi (<b>H5</b> : AU verrouillé). <b>H1</b> : sous tension.</p>"
        + "<p><b>Éclairage</b> : <b>S5</b> allume les rampes latérales <b>E4</b>, <b>E5</b> peu à peu (le gradateur <b>GR1</b>, commandé en 0-10 V par la sortie %QW0.10 de l'automate : 10 s pour monter), puis l'éclairage fixe (<b>KM3</b>, <b>E1</b>, <b>E2</b>) ; <b>H8</b> ; <b>S6</b> éteint le fixe, puis les rampes descendent.</p>"
        + "<p><b>Extraction</b> <b>M1</b> (deux vitesses, derrière le transformateur de séparation <b>TR2</b> : un îlot IT, surveillé par le contrôleur d'isolement <b>CPI</b>) : <b>S10</b> sur PV, <b>S11</b> la lance en petite vitesse (<b>KM4</b>, <b>H11</b>), <b>S12</b> l'arrête ; sur GV, <b>S13</b> la lance en grande vitesse (<b>KM51</b> et <b>KM5</b>, <b>H12</b>), <b>S14</b> l'arrête. Sur AUTO, l'automate choisit : PV, et GV quand la salle dépasse la consigne + l'écart (retour en PV sous la consigne − l'écart).</p>"
        + "<p><b>Chauffage</b> (<b>R1</b> à <b>R3</b>, dans la gaine du soufflage <b>M2</b>) : <b>S7</b> sur MANU, <b>S8</b> chauffe (<b>KM2</b>, <b>H10</b>) avec le soufflage (<b>KM6</b>, <b>H9</b>), <b>S9</b> arrête ; le soufflage tourne encore 5 s pour refroidir les résistances. Sur AUTO, l'automate chauffe sous la consigne − l'hystérésis et s'arrête à la consigne. Le pupitre opérateur (la carte de <b>PO1</b>) règle la consigne, l'écart et l'hystérésis.</p>"
        + "<p><b>Désenfumage</b> : le déclencheur <b>DM</b> fait retomber <b>KM1</b> ; <b>KA3</b> le dit à l'automate (%I0.13) ; <b>KM1</b> retombé, <b>KMDEF</b> colle : par <b>Q11</b> (magnétique seul), le réseau TT alimente la grande vitesse de l'extraction, <b>KM51</b> fait le point étoile ; <b>H3</b> et le diffuseur sonore <b>H4</b>. Le BAES <b>E3</b> (sur <b>Q3</b>, après <b>KM1</b>) s'allume sur sa batterie ; la télécommande <b>U2</b> (avant <b>KM1</b>) le met au repos (EXTINCTION) ou le rallume (ALLUMAGE).</p>"
        + "<p><b>Simulation du spectacle</b> : la touche Spectacle du pupitre (<b>H19</b>) : préparation, allumage de la salle, bande-annonce, spectacle, entracte… l'éclairage, l'extraction et le chauffage suivent le spectacle ; le pupitre affiche son message.</p>"
        + "<p><b>Défauts</b> : <b>H16</b> (relais thermique <b>F1</b> ou <b>F2</b> de l'extraction), <b>H17</b> (<b>F3</b>, le soufflage), <b>H15</b> (un interrupteur de proximité, <b>IP1</b> ou <b>IP2</b>, ouvert), <b>H13</b> (le CPI voit un défaut d'isolement dans l'îlot).</p>",
      essai: [
        { texte: "Au repos : H1, rien ne tourne, le BAES n'est pas encore chargé", verifier: { H1: true, E3: false, KM1: false, H6: false, M1: "arret", M2: "arret" } },
        { texte: "S4 : KM1, H6, H20", faire: [["appuyer", "S4"]], attendre: 300, verifier: { KM1: true, H6: true, H20: true, H13: false, H15: false, H16: false, H17: false, H5: false, H3: false } },
        { faire: [["relacher", "S4"]], attendre: 300, verifier: { KM1: true } },
        { texte: "S5 : les rampes s'allument peu à peu", faire: [["appuyer", "S5"]], attendre: 300, verifier: { H8: true, KM3: false } },
        { faire: [["relacher", "S5"]], attendre: 5000, verifier: { GR1: { uc: [4, 6.5] }, E4: true, E5: true, KM3: false } },
        { texte: "à fond : l'éclairage fixe", attendre: 6000, verifier: { GR1: { uc: [9.9, 10] }, KM3: true, E1: true, E2: true, PO1: { lux: [3000, 3500] } } },
        { texte: "S6 : le fixe s'éteint, les rampes descendent", faire: [["appuyer", "S6"]], attendre: 300, verifier: { KM3: false, E1: false, E4: true, H8: true } },
        { faire: [["relacher", "S6"]], attendre: 11000, verifier: { E4: false, H8: false, GR1: false, PO1: { lux: [0, 100] } } },
        { texte: "S10 sur PV, S11", faire: [["position", "S10", "PV"], ["appuyer", "S11"]], attendre: 2000, verifier: { KM4: true, KM51: false, M1: "pv", H11: true, CPI: false, H13: false } },
        { texte: "IP1 ouvert : M1 s'arrête, H15", faire: [["relacher", "S11"], ["ouvrir", "IP1"]], attendre: 300, verifier: { KM4: true, M1: "arret", H15: true } },
        { texte: "IP1 refermé", faire: [["fermer", "IP1"]], attendre: 2000, verifier: { M1: "pv", H15: false } },
        { texte: "S12", faire: [["appuyer", "S12"]], attendre: 300, verifier: { KM4: false, M1: "arret", H11: false } },
        { texte: "S10 sur GV, S13", faire: [["relacher", "S12"], ["position", "S10", "GV"], ["appuyer", "S13"]], attendre: 2000, verifier: { KM51: true, KM5: true, KM4: false, M1: "gv", H12: true, H16: false, CPI: false } },
        { texte: "F1 en surcharge : tout s'arrête, H16", faire: [["surcharge", "F1"]], attendre: 300, verifier: { KM5: false, KM51: false, M1: "arret", H16: true } },
        { texte: "F1 réarmé, S14", faire: [["rearmer", "F1"], ["relacher", "S13"], ["appuyer", "S14"]], attendre: 300, verifier: { KM5: false, KM51: false, M1: "arret", H16: false } },
        { texte: "S7 sur MANU, S8 : chauffage", faire: [["relacher", "S14"], ["position", "S10", "0"], ["position", "S7", "MANU"], ["appuyer", "S8"]], attendre: 1500, verifier: { KM2: true, KM6: true, H10: true, H9: true, M2: "marche" } },
        { texte: "un défaut d'isolement sur M2 : le CPI le voit, rien ne coupe", faire: [["relacher", "S8"], ["isolement", "M2", "U"]], attendre: 300, verifier: { CPI: true, H13: true, KM6: true, Q0: false } },
        { texte: "défaut réparé", faire: [["isolement", "M2", "U"]], attendre: 300, verifier: { CPI: false, H13: false } },
        { texte: "IP2 ouvert : M2 s'arrête, H15", faire: [["ouvrir", "IP2"]], attendre: 300, verifier: { KM6: true, M2: "arret", H15: true } },
        { texte: "IP2 refermé", faire: [["fermer", "IP2"]], attendre: 1500, verifier: { M2: "marche", H15: false } },
        { texte: "F3 en surcharge : le soufflage s'arrête, H17", faire: [["surcharge", "F3"]], attendre: 300, verifier: { KM6: false, H17: true, M2: "arret", KM2: true } },
        { texte: "F3 réarmé, S9", faire: [["rearmer", "F3"], ["appuyer", "S9"]], attendre: 300, verifier: { KM2: false, KM6: true, H17: false } },
        { texte: "le soufflage s'arrête 5 s après", faire: [["relacher", "S9"], ["position", "S7", "0"]], attendre: 6000, verifier: { KM6: false, M2: "arret" } },
        { texte: "S7 sur AUTO : la salle chauffe", faire: [["position", "S7", "AUTO"]], attendre: 1500, verifier: { KM2: true, KM6: true, PO1: { chauffe: true, souffle: true } } },
        { texte: "consigne atteinte", attendre: 12000, verifier: { KM2: false, PO1: { temp: [20.8, 22], lue: [20.6, 22] } } },
        { texte: "S10 sur AUTO : PV", faire: [["position", "S10", "AUTO"]], attendre: 2000, verifier: { KM4: true, M1: "pv" } },
        { texte: "la salle pleine : GV", faire: [["public", "PO1", 200]], attendre: 30000, verifier: { M1: "gv", KM51: true, KM5: true, H12: true, H16: false, PO1: { lue: [19.5, 23] } } },
        { texte: "le déclencheur de désenfumage : KM1 retombe, KMDEF, KA3, la GV sur le réseau TT, H3, H4, le BAES", faire: [["public", "PO1", 0], ["position", "S7", "0"], ["basculer", "DM"]], attendre: 3000,
          verifier: { KM1: false, H6: false, KA3: true, KMDEF: true, KM51: true, KM5: false, M1: "gv", H3: true, H4: true, E3: true } },
        { texte: "la télécommande met le BAES au repos", faire: [["extinction", "U2"]], attendre: 500, verifier: { E3: "repos" } },
        { texte: "et le rallume", faire: [["allumage", "U2"]], attendre: 500, verifier: { E3: true } },
        { texte: "DM réarmé : KMDEF retombe", faire: [["basculer", "DM"]], attendre: 500, verifier: { KMDEF: false, KA3: false, KM51: false, KM1: false, H3: false, H4: false } },
        { texte: "S4 : remise en service, le BAES en veille", faire: [["appuyer", "S4"], ["relacher", "S4"]], attendre: 2000, verifier: { KM1: true, E3: false, H20: true } },
        { texte: "la touche Spectacle : la simulation commence", faire: [["position", "S10", "0"], ["mode", "PO1", 1]], attendre: 3000, verifier: { H19: true, H20: false, M1: "pv", PO1: { mode: 1, message: 0 } } },
        { texte: "la salle s'allume", attendre: 20000, verifier: { E4: true, PO1: { message: 1 } } },
        { texte: "AU : tout s'arrête, le mode manuel revient", faire: [["basculer", "AU"]], attendre: 500, verifier: { KM1: false, M1: "arret", H6: false, H5: true, H19: false } },
        { texte: "AU déverrouillé", faire: [["basculer", "AU"]], attendre: 300, verifier: { KM1: false, H5: false } },
        { texte: "S4 puis S3", faire: [["appuyer", "S4"], ["relacher", "S4"]], attendre: 2000, verifier: { KM1: true, H20: true, H19: false, PO1: { mode: 0 } } },
        { faire: [["appuyer", "S3"]], attendre: 300, verifier: { KM1: false, M1: "arret" } },
        { faire: [["relacher", "S3"]], attendre: 300, verifier: { KM1: false } }] },
    { id: "p8-harmotris", titre: "Banc Harmotris du labo (harmoniques)", niveau: 3, base: ex("harmotris"), pannes: pannesHarmotris,
      resume: "Le banc Harmotris : la chaîne de sécurité et la bobine MN de Q1, la source séparée ou le réseau direct, la self anti-harmonique, les filtres, la compensation, le variateur. Les pannes du CCF, à trouver aussi avec l'analyseur de réseau.",
      fonctionnement: "<p><b>Mise sous tension</b> : <b>Q0</b> fermé (la balise <b>H1</b>), la chaîne de sécurité — le thermostat <b>TH1</b> (60 °C), le contact de porte <b>S12</b> (ou la clé <b>SA0</b> sur HS : <b>H3</b>), l'arrêt d'urgence <b>S11</b> — alimente <b>KA0</b> ; son contact 13-14 alimente la bobine à manque de tension (MN) de <b>Q1</b> : sans elle, <b>Q1</b> déclenche et ne se referme pas. <b>H0</b> : sous tension. Les ventilateurs <b>M2</b>, <b>M3</b> tournent dès <b>Q9</b>.</p>"
        + "<p><b>Source</b> : <b>S7</b> ferme le réseau direct (<b>KM1</b>, <b>HS7</b>). <b>S0</b> sur DIRECT : <b>KM3</b> (<b>H5</b>) : chaque circuit d'éclairage est entre une phase et le neutre. Sur SÉPARÉ : <b>KM2</b> alimente le transformateur <b>T1</b> (Dyn11, 400 / 230 V) et <b>KM4</b>, <b>KM5</b>, <b>KM6</b> basculent les circuits entre deux phases de son secondaire (<b>H4</b>) : le rang 3 ne remonte plus dans le neutre.</p>"
        + "<p><b>Éclairages</b> : les halogènes <b>HAL1</b> à <b>HAL3</b> derrière leur gradateur <b>VAR1</b> à <b>VAR3</b> (clic : allumer, molette sur la carte) ; <b>S1</b>, <b>S2</b>, <b>S3</b> : <b>HL1</b> (ballast électronique), <b>HL2</b> (halogène), <b>HL3</b> (ballast magnétique <b>BL1</b>). <b>S4</b> (contact à ouverture) : sur EXTERNE, la charge externe <b>PC3</b> (<b>KM7</b>, <b>H6</b>) à la place de <b>HAL3</b> ; sur INTERNE, <b>HAL3</b> (<b>H7</b>).</p>"
        + "<p><b>Filtrage</b> : <b>S8</b> court-circuite la self anti-harmonique <b>L11</b>-<b>L13</b> (<b>KM14</b> ; <b>HS8</b> : la self en service). <b>S9</b> : le filtre de rang 3 (<b>KM15</b>, <b>HS9</b>) ; <b>S10</b> : celui de rang 5 (<b>KM16</b>, <b>HS10</b>) ; l'un verrouille l'autre. <b>S5</b> : la compensation du circuit 3 (<b>KM8</b>, <b>HS5</b>), derrière la self <b>L41</b> que <b>S6</b> court-circuite (<b>KM9</b> ; <b>HS6</b> : la self en service).</p>"
        + "<p><b>Variateur</b> : <b>SM1</b> lance <b>KM10</b> (<b>HSM1</b>), qui se maintient par son 13-14 et le relais R1 du variateur <b>A1</b> (prêt) ; <b>SA1</b> l'arrête (<b>HSA1</b>). <b>C6</b> : avant ou arrière, <b>P1</b> la vitesse. <b>S14</b> : le filtre CEM du variateur à la terre (<b>HS14</b>).</p>"
        + "<p><b>Mesures</b> : l'analyseur de réseau (la carte <b>PO1</b>, ou un clic sur un point de mesure, <b>U1</b>/<b>I1</b> à <b>I13</b>) : tensions, courants, THD, P, Q, S, D, λ, cos φ1, le spectre. L'afficheur du neutre : son courant et sa température.</p>",
      essai: [
        { texte: "Au repos : Q1 fermé (sa bobine MN alimentée par KA0), H0, la balise H1, les ventilateurs", verifier: { Q1: true, KA0: true, H0: true, H1: true, M2: true, M3: true, KM1: false, H3: false,
          HSA1: true, HSM1: false, HS7: false, HS8: true, HS9: false, HS10: false, HS5: false, HS6: true, H4: false, H5: false, KM7: true, H6: true, H7: false, HS14: false } },
        { texte: "S4 sur INTERNE : KM7 retombe (son contact à ouverture s'ouvre), H7", faire: [["basculer", "S4"]], attendre: 300, verifier: { KM7: false, H6: false, H7: true } },
        { texte: "S7 : le réseau direct (KM1) ; la self anti-harmonique en service (HS8)", faire: [["basculer", "S7"]], attendre: 300, verifier: { KM1: true, HS7: true, KM14: false, HS8: true } },
        { texte: "S0 sur DIRECT : KM3, H5", faire: [["position", "S0", "DIRECT"]], attendre: 300, verifier: { KM3: true, H5: true, KM2: false, H4: false } },
        { texte: "VAR1, VAR2, VAR3 à 50 % : les halogènes ; le rang 3 s'ajoute dans le neutre", faire: [["basculer", "VAR1"], ["basculer", "VAR2"], ["basculer", "VAR3"]], attendre: 300,
          verifier: { HAL1: true, HAL2: true, HAL3: true, "in:I1": [1.5, 2.7], "thdi:I1": [40, 75] } },
        { texte: "S1, S2, S3 : HL1, HL2, HL3", faire: [["basculer", "S1"], ["basculer", "S2"], ["basculer", "S3"]], attendre: 300, verifier: { HL1: true, HL2: true, HL3: true } },
        { texte: "S8 : KM14 court-circuite la self anti-harmonique (HS8 s'éteint) : la tension redevient presque sinusoïdale", faire: [["basculer", "S8"]], attendre: 300, verifier: { KM14: true, HS8: false, "thdu:I3": [0, 2] } },
        { texte: "S8 ouvert : la self en service ; S9 : le filtre de rang 3 (KM15, HS9) : le courant du neutre baisse", faire: [["basculer", "S8"]], attendre: 300, verifier: { KM14: false, HS8: true, "thdu:I3": [4, 12] } },
        { texte: "S9 : le filtre de rang 3 (KM15, HS9) : le courant du neutre baisse", faire: [["basculer", "S9"]], attendre: 300, verifier: { KM15: true, HS9: true, "in:I1": [0, 0.9] } },
        { texte: "S10 (S9 ouvert) : le filtre de rang 5 (KM16, HS10)", faire: [["basculer", "S9"], ["basculer", "S10"]], attendre: 300, verifier: { KM15: false, KM16: true, HS10: true, HS9: false, "ieff:I13:1": [1.4, 1.7], "ieff:I13:2": [1.4, 1.7], "ieff:I13:3": [1.4, 1.7] } },
        { texte: "S5 (S10 ouvert) : la compensation (KM8, HS5), derrière la self L41 (HS6)", faire: [["basculer", "S10"], ["basculer", "S5"]], attendre: 300, verifier: { KM16: false, KM8: true, HS5: true, HS6: true, "ieff:I8": [0.04, 0.3] } },
        { texte: "S6 : KM9 court-circuite L41 (HS6 s'éteint)", faire: [["basculer", "S6"]], attendre: 300, verifier: { KM9: true, HS6: false } },
        { texte: "S4 sur EXTERNE : la charge externe (KM7, H6) à la place de HAL3", faire: [["basculer", "S6"], ["basculer", "S5"], ["basculer", "S4"]], attendre: 300, verifier: { KM7: true, H6: true, H7: false, HAL3: false } },
        { texte: "S0 sur SÉPARÉ : KM2 (T1), KM4, KM5, KM6, H4 ; plus de rang 3 dans le neutre", faire: [["basculer", "S4"], ["position", "S0", "SÉPARÉ"]], attendre: 300,
          verifier: { KM2: true, KM4: true, KM5: true, KM6: true, KM3: false, H4: true, H7: true, HAL1: true, HAL2: true, HAL3: true, HL1: true, "in:I1": [0, 0.1] } },
        { texte: "S0 sur 0, SM1 : le variateur (KM10, HSM1)", faire: [["position", "S0", "0"], ["appuyer", "SM1"]], attendre: 300, verifier: { KM10: true, HSM1: true, HSA1: false } },
        { texte: "C6 sur AV : M1 tourne (P1 à 50 % : 25 Hz)", faire: [["relacher", "SM1"], ["position", "C6", "AV"]], attendre: 4000, verifier: { KM10: true, M1: "sens1", A1: 25 } },
        { texte: "C6 sur AR : M1 repart dans l'autre sens", faire: [["position", "C6", "AR"]], attendre: 8000, verifier: { KM10: true, M1: "sens2", A1: 25 } },
        { texte: "SA1 : le variateur s'arrête", faire: [["appuyer", "SA1"]], attendre: 300, verifier: { KM10: false, HSA1: true, HSM1: false } },
        { texte: "S14 : le filtre CEM du variateur (HS14)", faire: [["relacher", "SA1"], ["basculer", "S14"]], attendre: 300, verifier: { HS14: true } },
        { texte: "Les halogènes à fond une minute : la ventilation tient le coffret", faire: [["basculer", "S14"], ["position", "C6", "0"], ["position", "S0", "DIRECT"], ["regler", "VAR1", 1], ["regler", "VAR2", 1], ["regler", "VAR3", 1]], attendre: 60000,
          verifier: { KA0: true, Q1: true, PO1: { temp: [30, 50] } } },
        { texte: "La porte ouverte : KA0 retombe, Q1 déclenche (sa bobine MN)", faire: [["porte", "PO1"]], attendre: 300, verifier: { KA0: false, Q1: false, H0: false } },
        { texte: "La clé SA0 sur HS : KA0, H3 ; Q1 se referme", faire: [["basculer", "SA0"]], attendre: 300, verifier: { KA0: true, H3: true } },
        { faire: [["basculer", "Q1"]], attendre: 300, verifier: { Q1: true, H0: true } },
        { texte: "La porte refermée, SA0 sur ES", faire: [["porte", "PO1"], ["basculer", "SA0"]], attendre: 300, verifier: { KA0: true, H3: false, Q1: true } },
        { texte: "L'arrêt d'urgence S11 : KA0 retombe, Q1 déclenche", faire: [["appuyer", "S11"]], attendre: 300, verifier: { KA0: false, Q1: false } },
        { texte: "S11 déverrouillé, Q1 refermé", faire: [["basculer", "S11"]], attendre: 300, verifier: { KA0: true } },
        { faire: [["basculer", "Q1"]], attendre: 300, verifier: { Q1: true, H0: true } }
      ] },
    { id: "p9-mc-labo", titre: "Monte-charge du labo (automate Twido)", niveau: 3, base: ex("mc-labo"), pannes: pannesMcLabo,
      resume: "Le monte-charge DEC Industrie du labo : la ligne de sécurité et KA1, l'automate Twido, le variateur ATV31 et son relais de frein, les deux portes palières. Des pannes comme au CCF.",
      fonctionnement: "<p><b>L1</b> : sous tension. <b>S7</b> met en service : <b>KA1</b> colle et se maintient par KA1 13-14, si toute la ligne de sécurité est fermée : les arrêts d'urgence des deux étages (<b>S1</b>, <b>AU</b>) et de l'armoire (<b>S5</b>), les surcourses <b>S2</b> (en bas) et <b>S3</b> (en haut), la porte de la machinerie <b>S4</b>, l'arrêt <b>S6</b>. KA1 alimente le variateur <b>VAR1</b> et dit à l'automate (KA1 53-54) que l'installation est en service.</p>"
        + "<p>À chaque étage, la boîte d'étage : le bouton blanc envoie la cabine à l'étage 2 (<b>S11</b> en haut, <b>S10</b> en bas), le vert à l'étage 1 (<b>S9</b> en haut, <b>S8</b> en bas). L'automate (Twido) donne l'ordre de montée (<b>LI1</b>) ou de descente (<b>LI2</b>) au variateur, si les deux portes sont fermées (<b>S13</b>, <b>S16</b>) ; il l'enlève quand le capteur de position de l'étage voulu (<b>S14</b> ou <b>S15</b>) voit la cabine. La vitesse : <b>P1</b> sur la porte de l'armoire (0 à 50 Hz) ; le variateur ralentit avec sa rampe <b>DEC</b> et la cabine s'arrête en face de l'étage.</p>"
        + "<p>Le frein <b>FR1</b> (48 V, par <b>AL1</b>, <b>F4</b> et les deux contacts de <b>KA2</b>) est serré sans courant : le relais <b>R2</b> du variateur colle <b>KA2</b> et desserre le frein pendant que le moteur tourne.</p>"
        + "<p>Les voyants : verts (<b>L6</b>, <b>L7</b>) la cabine à l'étage 1 (<b>S12</b>), ils clignotent pendant la descente ; blancs (<b>L8</b>, <b>L9</b>) la cabine à l'étage 2, ils clignotent pendant la montée ; rouges (<b>L2</b>, <b>L3</b>) une porte ouverte ; les buzzers <b>L4</b>, <b>L5</b> sonnent 2 s quand la cabine arrive. Une porte ne s'ouvre que si la cabine est arrêtée en face (la carte de <b>PO1</b>).</p>",
      essai: [
        { texte: "Au repos : L1, la cabine à l'étage 1 (voyants verts), portes fermées", verifier: { L1: true, KA1: false, L6: true, L7: true, L8: false, L9: false, L2: false, L3: false, M1: "arret", PO1: "etage1" } },
        { texte: "S7 : KA1 colle et se maintient", faire: [["appuyer", "S7"], ["relacher", "S7"]], attendre: 300, verifier: { KA1: true, KA2: false, FR1: false, M1: "arret" } },
        { texte: "S11 (appel de l'étage 2) : la cabine monte, frein desserré", faire: [["appuyer", "S11"], ["relacher", "S11"]], attendre: 2000, verifier: { VAR1: "avant", KA2: true, FR1: true, M1: "sens1", L6: false, L7: false, L2: false } },
        { texte: "la cabine s'arrête en face de l'étage 2, frein serré, voyants blancs", attendre: 9000, verifier: { PO1: "etage2", M1: "arret", KA2: false, FR1: false, L8: true, L9: true, L6: false, L7: false } },
        { texte: "la porte de l'étage 2 ouverte : voyants rouges ; S8 ne fait rien", faire: [["porte", "PO1"], ["appuyer", "S8"], ["relacher", "S8"]], attendre: 1500, verifier: { L2: true, L3: true, M1: "arret", PO1: "etage2" } },
        { texte: "la porte refermée, S9 (renvoi à l'étage 1) : la cabine descend", faire: [["porte", "PO1"], ["appuyer", "S9"], ["relacher", "S9"]], attendre: 2000, verifier: { L2: false, L3: false, VAR1: "arriere", KA2: true, FR1: true, M1: "sens2", L8: false, L9: false } },
        { texte: "la cabine s'arrête en face de l'étage 1", attendre: 9000, verifier: { PO1: "etage1", M1: "arret", FR1: false, L6: true, L7: true } },
        { texte: "S5 (arrêt d'urgence de l'armoire) : KA1 retombe", faire: [["basculer", "S5"]], attendre: 300, verifier: { KA1: false } },
        { texte: "S5 déverrouillé, S7", faire: [["basculer", "S5"], ["appuyer", "S7"], ["relacher", "S7"]], attendre: 300, verifier: { KA1: true } },
        { texte: "l'arrêt d'urgence de l'étage 2 (AU)", faire: [["basculer", "AU"]], attendre: 300, verifier: { KA1: false } },
        { texte: "AU déverrouillé, S7", faire: [["basculer", "AU"], ["appuyer", "S7"], ["relacher", "S7"]], attendre: 300, verifier: { KA1: true } },
        { texte: "l'arrêt d'urgence de l'étage 1 (S1)", faire: [["basculer", "S1"]], attendre: 300, verifier: { KA1: false } },
        { texte: "S1 déverrouillé, S7", faire: [["basculer", "S1"], ["appuyer", "S7"], ["relacher", "S7"]], attendre: 300, verifier: { KA1: true } },
        { texte: "la porte de la machinerie ouverte : KA1 retombe", faire: [["machinerie", "PO1"]], attendre: 300, verifier: { KA1: false } },
        { texte: "la porte de la machinerie refermée, S7", faire: [["machinerie", "PO1"], ["appuyer", "S7"], ["relacher", "S7"]], attendre: 300, verifier: { KA1: true } },
        { texte: "S6 (arrêt) : KA1 retombe ; la cabine n'a jamais bougé porte ouverte ni dépassé un étage", faire: [["appuyer", "S6"], ["relacher", "S6"]], attendre: 300, verifier: { KA1: false, PO1: "sur" } }] }
  ];

  /* ---------- lecture de schéma : on répond en cliquant sur l'appareil ---------- */
  // bon : les réponses acceptées, [repère] ou [repère, type] (un appareil dessiné en plusieurs morceaux : n'importe lequel)
  const KM = (r) => [[r, "poles"], [r, "bobine"], [r, "contact_no"], [r, "contact_nf"]];
  const LECTURES = [
    { id: "l1-marche-arret", titre: "Lire un démarrage direct", niveau: 1, base: ex("marche-arret"), questions: [
      { q: "Clique sur l'appareil qui isole l'installation du réseau (c'est lui qu'on cadenasse pour consigner).", bon: [["Q1"]], expl: "Q1, le sectionneur porte-fusibles : ouvert, il isole tout ce qui est en aval, et on peut le cadenasser." },
      { q: "Clique sur l'appareil qui protège le moteur contre les surcharges.", bon: [["F1"]], expl: "F1, le relais thermique : il chauffe avec le courant du moteur et ouvre son contact 95-96 si le moteur force trop longtemps." },
      { q: "Clique sur le fusible qui protège le circuit de commande.", bon: [["F2"]], expl: "F2 protège le circuit de commande (boutons, bobine) contre les courts-circuits." },
      { q: "Clique sur le bouton d'arrêt.", bon: [["S1"]], expl: "S1, bouton poussoir à ouverture (11-12) : il coupe le circuit quand on appuie." },
      { q: "Clique sur le contact d'auto-maintien.", bon: [["KM1", "contact_no"]], expl: "KM1 13-14, en parallèle sur S2 : quand KM1 colle, il prend le relais de S2." },
      { q: "Clique sur la bobine du contacteur.", bon: [["KM1", "bobine"]], expl: "La bobine KM1 (A1-A2) : alimentée, elle fait basculer tous les contacts de KM1." }] },
    { id: "l2-inversion", titre: "Lire une inversion du sens de marche", niveau: 2, base: ex("inversion"), questions: [
      { q: "Clique sur le contacteur qui fait tourner le moteur dans le sens 2.", bon: KM("KM2"), expl: "KM2 : ses pôles croisent deux phases (L1 et L3), le champ tourne dans l'autre sens." },
      { q: "Clique sur un contact de verrouillage électrique.", bon: [["KM1", "contact_nf"], ["KM2", "contact_nf"]], expl: "KM2 21-22 dans la branche de KM1, KM1 21-22 dans celle de KM2 : les deux contacteurs ne peuvent pas coller ensemble (sinon : court-circuit entre phases)." },
      { q: "Clique sur le bouton qui lance le sens 1.", bon: [["S2"]], expl: "S2 alimente KM1, qui fait tourner le moteur dans le sens 1." },
      { q: "Clique sur le contact qui garde KM2 collé quand on lâche S3.", bon: [["KM2", "contact_no"]], expl: "KM2 13-14, en parallèle sur S3 : l'auto-maintien du sens 2." },
      { q: "Clique sur l'appareil qui protège le moteur dans les deux sens.", bon: [["F1"]], expl: "F1 est après KM1 et KM2 : il voit le courant du moteur, quel que soit le sens." }] },
    { id: "l3-etoile-triangle", titre: "Lire un démarrage étoile-triangle", niveau: 3, base: ex("etoile-triangle"), questions: [
      { q: "Clique sur le contacteur de ligne (il reste collé pendant tout le démarrage).", bon: KM("KM1"), expl: "KM1 amène le réseau au moteur, en étoile puis en triangle." },
      { q: "Clique sur le contacteur qui fait le couplage étoile.", bon: KM("KM2"), expl: "KM2 relie entre elles les bornes U2, V2, W2 : c'est le point étoile." },
      { q: "Clique sur le contacteur qui fait le couplage triangle.", bon: KM("KM3"), expl: "KM3 relie U1-W2, V1-U2, W1-V2 : le triangle, à pleine tension." },
      { q: "Clique sur l'appareil qui règle la durée du démarrage en étoile.", bon: [["KA1"]], expl: "KA1, le relais temporisé travail : 3 s après sa mise sous tension, ses contacts basculent (étoile → triangle)." },
      { q: "Clique sur l'appareil qui abaisse la tension de commande à 24 V.", bon: [["T1"]], expl: "T1, le transformateur de commande 400 V / 24 V." },
      { q: "Dans la branche de KM3, clique sur le contact qui empêche KM2 et KM3 de coller ensemble.", bon: [["KM2", "contact_nf"]], expl: "KM2 21-22 au-dessus de KM3 : tant que l'étoile est collée, le triangle ne peut pas coller." }] },
    { id: "l4-station", titre: "Lire la station de pompage", niveau: 2, base: ex("station"), questions: [
      { q: "Clique sur l'électrode du niveau très haut.", bon: [["B4"]], expl: "B4, l'électrode la plus courte (90 %) : quand l'eau la touche, c'est l'alarme de trop-plein." },
      { q: "Clique sur le contacteur de la pompe P2.", bon: KM("KM2"), expl: "KM2 alimente M2, le moteur de la pompe P2 (la pompe de renfort)." },
      { q: "Clique sur le relais thermique de la pompe P3.", bon: [["F3"]], expl: "F3 protège M3 ; son contact 95-96 est en série avec la bobine KM3." },
      { q: "Clique sur le sélecteur qui choisit la pompe principale.", bon: [["S3"]], expl: "S3 : au repos, P1 est la pompe principale ; tourné, c'est P3." },
      { q: "Clique sur l'appareil qui exécute le programme.", bon: [["API1"]], expl: "API1, l'automate : il lit les électrodes et les boutons, et commande les contacteurs." },
      { q: "Clique sur le voyant d'alarme.", bon: [["H1"]], expl: "H1 (rouge) : trop-plein, ou manque d'eau en service." }] },
    { id: "l5-barriere", titre: "Lire la barrière levante", niveau: 2, base: ex("barriere"), questions: [
      { q: "Clique sur le capteur qui voit une voiture arriver devant la lisse.", bon: [["B1"]], expl: "B1, la boucle de détection amont : une masse métallique au-dessus de la boucle la fait réagir." },
      { q: "Clique sur le fin de course qui dit que la barrière est levée.", bon: [["S3"]], expl: "S3 : la lisse levée l'actionne, et le moteur doit s'arrêter." },
      { q: "Clique sur le contacteur qui baisse la lisse.", bon: KM("KM2"), expl: "KM2 inverse deux phases : le moteur tourne dans l'autre sens et baisse la lisse." },
      { q: "Clique sur le feu vert.", bon: [["H1"]], expl: "H1, vert : la voiture peut passer." },
      { q: "Clique sur le bouton du lecteur de badge.", bon: [["S2"]], expl: "S2 représente le badge : avec une voiture sur B1, il fait lever la lisse." },
      { q: "Dans la branche de KM1, clique sur le contact qui empêche KM1 et KM2 de coller ensemble.", bon: [["KM2", "contact_nf"]], expl: "KM2 21-22 au-dessus de la bobine KM1 : le verrouillage électrique, câblé en plus du programme." }] },
    { id: "l6-mc-labo", titre: "Lire le monte-charge du labo", niveau: 3, base: ex("mc-labo"), questions: [
      { q: "Tu es à l'étage 1 et tu viens de charger la cabine : clique sur le bouton qui l'envoie à l'étage 2.", bon: [["S10"]], expl: "S10, « renvoi étage 2 » : le bouton blanc de la boîte de l'étage 1. S11, le blanc de l'étage 2, appelle la cabine là-haut." },
      { q: "Clique sur le capteur qui dit à l'automate que la cabine est arrivée à l'étage 2.", bon: [["S15"]], expl: "S15, le capteur de position de l'étage 2 (sur %I0.7) : l'automate enlève alors l'ordre de montée LI1." },
      { q: "Clique sur le contact qui coupe tout si la cabine dépasse l'étage 2.", bon: [["S3"]], expl: "S3, la surcourse haute, dans la ligne de sécurité : il fait retomber KA1, qui coupe le variateur ; le frein se serre." },
      { q: "Clique sur l'appareil qui règle la vitesse de la cabine.", bon: [["P1"]], expl: "P1, sur la porte de l'armoire : sa tension (0 à 10 V) arrive sur AI1 du variateur, qui en fait 0 à 50 Hz." },
      { q: "Clique sur le relais qui desserre le frein.", bon: [["KA2"]], expl: "KA2 : le relais R2 du variateur le colle pendant que le moteur tourne ; ses deux contacts (1-2 et 3-4) alimentent le frein FR1." },
      { q: "Clique sur l'appareil qui donne le 48 V du frein.", bon: [["AL1"]], expl: "AL1, le transformateur 230 V / 48 V, derrière F2 ; F4 protège son secondaire." }] },
    { id: "l7-cine3s", titre: "Lire le Ciné 3S", niveau: 3, base: ex("3sa"), questions: [
      { q: "La ventilation (extraction et soufflage) est en schéma IT. Clique sur l'appareil qui fait de son alimentation un îlot isolé de la terre.", bon: [["TR2"]], expl: "TR2, le transformateur de séparation 400 V / 400 V : aucun point de son secondaire n'est relié à la terre. Au premier défaut d'isolement, rien ne coupe : la ventilation continue." },
      { q: "Clique sur l'appareil qui signale ce premier défaut d'isolement.", bon: [["CPI"]], expl: "CPI, le contrôleur permanent d'isolement : il injecte une tension entre l'îlot et la terre et mesure la résistance d'isolement ; son contact allume H13. On cherche alors le défaut avant qu'un deuxième, sur une autre phase, ne fasse un court-circuit." },
      { q: "Clique sur l'appareil qui fait varier la lumière des rampes latérales.", bon: [["GR1"]], expl: "GR1, le gradateur : l'automate lui envoie 0 à 10 V par sa sortie analogique %QW0.10 (les fils 220 et 221) ; il ne laisse passer qu'une partie de chaque alternance : 10 V, pleine lumière." },
      { q: "Au désenfumage, KM1 est retombé : clique sur le contacteur qui alimente quand même l'extraction en grande vitesse.", bon: KM("KMDEF"), expl: "KMDEF : il colle quand KM1 est retombé (KM1 21-22 dans sa chaîne) ; le réseau TT alimente alors la grande vitesse de M1 par Q11, et KM51 fait le point étoile." },
      { q: "Clique sur l'appareil qui protège l'extraction au désenfumage. Pourquoi n'a-t-il pas de protection thermique ?", bon: [["Q11"]], expl: "Q11, un disjoncteur magnétique seul : au désenfumage, l'extraction doit tourner jusqu'au bout, même en surcharge ; seule la protection contre les courts-circuits reste." },
      { q: "Clique sur l'appareil qui dit à l'automate que le désenfumage est déclenché.", bon: [["KA3"]], expl: "KA3, la commande incendie : son contact arrive sur %I0.13 ; le programme arrête tout (DEFAUT) et repasse en mode manuel." },
      { q: "Tu dois changer le BAES E3. Clique sur l'appareil qu'on ouvre et qu'on condamne pour le consigner (puis on identifie, et on vérifie l'absence de tension).", bon: [["Q3"]], expl: "Q3 alimente le BAES (et, par FU7, le gradateur) : on l'ouvre (séparer), on le cadenasse (condamner), on repère le circuit (identifier), puis on vérifie l'absence de tension (VAT) aux bornes du BAES." },
      { q: "Clique sur l'appareil qui met les BAES au repos quand la salle est fermée (sinon, à la coupure, ils videraient leur batterie).", bon: [["U2"]], expl: "U2, la télécommande : alimentée avant KM1, elle reste sous tension quand la salle est hors service ; EXTINCTION met les BAES au repos (leurs lampes s'éteignent), ALLUMAGE les rallume." }] }
  ];

  const API = { DEPANNAGES, EXEMPLES, DEFIS, PARCOURS, LECTURES, inversion, plan, progMA, progChariot, progVariateur, progCuve, progTapisGrafcet, progTapisLadder, progTri, progTriSurveille, exempleApiLadder, exempleApi230, exempleEclairage, exempleInjection, exempleSilo, progSilo, exempleArrosage, progArrosage, exempleTeletrans, exempleSpbe, progSpbe, exemple3sa, prog3sa, pannes3sa, exempleHarmotris, pannesHarmotris, pannesMcLabo, exempleApiGrafcet, exempleVariateurApi, exempleVariateurPot, exempleCuve, exempleVaEtVient, exempleTapis, exempleTri, exempleTriSurveille,
    progBarriere, progMonteCharge, progStation, exempleBarriere, exempleMonteCharge, exempleStation, exempleChaudiere, progMcLabo, exempleMonteChargeLabo,
    puissanceMoteurs, progFeux, exempleFeux, departDeuxPostes, departACoups, departEtoileTriangle, departCascade };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasExemples = API;
})(typeof window !== "undefined" ? window : globalThis);
