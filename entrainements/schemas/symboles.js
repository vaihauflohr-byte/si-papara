/* =====================================================================
   Atelier schémas — les DESSINS des symboles (normes IEC 60617, comme en électrotechnique)
   dessiner(pièce, état, options) → { corps, textes }
   - corps : SVG dans le repère du symbole (pixels, origine = point d'ancrage, avant rotation) ;
   - textes : repères et numéros de bornes, placés par l'éditeur pour rester à l'endroit quand on tourne.
   état (simulation, facultatif) : c (couleur de chaque borne), ferme / fermes, alim, appuye, declenche…
   Repos (dessin) : contacts au repos, organes non actionnés, sectionneurs et disjoncteurs ouverts.
   ===================================================================== */
(function (g) {
  "use strict";
  const M = (typeof module === "object" && module.exports) ? require("./modele.js") : g.SchemasModele;

  const st = (c) => (c ? ` style="stroke:${c}"` : "");
  const P = (d, c, cls) => `<path d="${d}"${cls ? ` class="${cls}"` : ""}${st(c)}/>`;
  const R = (x, y, w, h, cls, extra) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ""}${extra || ""}/>`;
  const T = (x, y, t, a, cls, col) => ({ x, y, t: String(t), a: a || "middle", cls: cls || "num", col });
  const n1 = (x) => Math.round(x * 10) / 10;
  const c01 = (x) => Math.max(0, Math.min(1, Number(x) || 0));
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const texte = (x, y, t, cls, a, extra) => `<text x="${x}" y="${y}" class="sy-t ${cls}" text-anchor="${a || "middle"}" dominant-baseline="central"${extra || ""}>${esc(t)}</text>`;

  /* parties opératives : où dessiner le chariot (et l'angle de ses roues), la hauteur de l'eau dans la cuve.
     L'éditeur s'en sert aussi pour les animer à chaque image, sans tout redessiner. */
  function geoChariot(pos) { const xc = n1(-122 + 244 * c01(pos)); return { xc, a: n1((xc * 11.459) % 360) }; }
  function geoCuve(niv) { const h = n1(113 * c01(niv)); return { y: n1(57 - h), h }; }
  // surpresseur : l'eau dans le ballon (elle monte avec la pression : fr = pression / pmax) et l'aiguille du manomètre
  function geoSurpresseur(fr) {
    fr = c01(fr);
    const h = n1(8 + 58 * fr), a = ((135 + 270 * fr) * Math.PI) / 180;
    return { y: n1(2 - h), h, ax: n1(16 + 10 * Math.cos(a)), ay: n1(-56 + 10 * Math.sin(a)) };
  }
  const frBar = (v) => String(Math.round((Number(v) || 0) * 10) / 10).replace(".", ",");
  // le TSX 37 de la salle 3SA : ce que lit son entrée analogique ; la salle : son thermomètre (0 à 40 °C sur 60 px, de y = −10 vers le haut)
  const ioTsx = (E) => "%IW3.0 = " + (E.iw == null ? "—" : E.iw) + " (" + frBar(E.mA) + " mA)";
  const frT = (v) => (v == null || !Number.isFinite(Number(v)) ? "—" : frBar(v)) + " °C";
  function geoThermo(temp) { const hh = n1(60 * c01((Number(temp) || 0) / 40)); return { y: n1(-10 - hh), h: hh }; }
  // le banc Harmotris : son thermomètre (0 à 80 °C, de y = 60 vers le haut, sur 110 px)
  function geoHarmo(temp) { const hh = n1(110 * c01((Number(temp) || 0) / 80)); return { y: n1(60 - hh), h: hh }; }
  /* chaudière : la surface de l'eau (niveau 0 % : y = 12, sous les tubes ; 100 % : y = −24, en haut du tube de niveau), l'eau du corps
     et celle du tube de niveau, l'aiguille du manomètre (0 à 16 bar) */
  function geoChaudiere(niv, pres) {
    const ys = n1(12 - 36 * Math.max(0, Math.min(1.15, Number(niv) || 0))), yv = Math.max(-29, Math.min(15, ys));
    const a = ((135 + 270 * c01((Number(pres) || 0) / 16)) * Math.PI) / 180;
    return { y: ys, h: n1(34 - ys), yv, hv: n1(15 - yv), ax: n1(-40 + 9 * Math.cos(a)), ay: n1(-58 + 9 * Math.sin(a)) };
  }
  // silo à drêche : le haut de la drêche (le silo de y = −60 à 40), la vanne (x de la lame : fermée 42, ouverte 58), l'hélice de la vis
  // (décalage, un pas de 12 par tour), la drêche dans la remorque (de y = 82 à 68)
  function geoSilo(niv, r, tour, charge) {
    const n = Math.max(0, Math.min(1, Number(niv) || 0)), hr = n1(12 * Math.max(0, Math.min(1, (Number(charge) || 0) / 2000)));
    return { y: n1(40 - 100 * n), vx: n1(42 + 16 * Math.max(0, Math.min(1, Number(r) || 0))), dx: n1(((Number(tour) || 0) % 1) * 12), ry: n1(91 - hr), rh: hr };
  }
  // injection : le produit dans le bidon (de 0 à 100 % ; le bidon de y = 19 à 59)
  function geoInjection(b) { const h = n1(40 * Math.max(0, Math.min(1, (Number(b) || 0) / 100))); return { y: n1(59 - h), h }; }
  // four : la lueur de l'intérieur (0 froid, 1 à 300 °C et plus)
  const lueurFour = (temp) => n1(Math.max(0, Math.min(1, ((Number(temp) || 20) - 40) / 260)) * 0.85);
  // barrière (vue de dessus) : la lisse part du pied (0, −22) et traverse la voie ; levée, on la voit raccourcie ;
  // une voiture (40 px de long) a son avant à 100·x px (x : sa place sur la voie, la lisse en 0)
  function geoBarriere(pos) { return { y: n1(-22 + 50 * Math.cos(c01(pos) * 85 * Math.PI / 180)) }; }
  const geoVoiture = (x) => `translate(${n1(100 * (Number(x) || 0))} 0)`;
  // monte-charge : la cabine monte de 100 px ; le câble descend du treuil (y = −92) au toit de la cabine
  // (le monte-charge du labo peut dépasser un étage, jusqu'à ses butées : 10 % de la course)
  function geoCabine(pos) { const dy = n1(-100 * Math.max(-0.1, Math.min(1.1, Number(pos) || 0))); return { t: `translate(0 ${dy})`, cable: `M0 -92V${n1(44 + dy)}` }; }
  /* tapis (mêmes réglages que le moteur de simulation : capteur à 0,6 de la longueur, caisse de 0,08) :
     l'avant de chaque caisse posée sur le tapis (en pixels), le décalage de la bande et l'angle du rouleau */
  const XS_T = 0.6, W_T = 0.08;
  // tapis de tri : la tige du vérin avance de 30 px ; le volet (pivot sous le bout de la bande) passe de vertical (bac 1) à une rampe vers le bac 2
  const geoTri = (r) => { const k = Math.min(1, Math.max(0, Number(r) || 0)); return { tige: `translate(${Math.round(300 * k) / 10} 0)`, volet: `rotate(${Math.round(-580 * k) / 10} 114 14)` }; };
  function geoTapis(pos, ecart, nb) {
    const d = Math.max(0.12, Math.min(1, (Number(ecart) || 30) / 100)), N = Math.max(0, Math.round(Number(nb) || 0)), p = Number(pos) || 0;
    const cx = [], kmax = Math.floor(p / d + 1e-9), kmin = Math.max(0, Math.ceil((p - 1 - W_T) / d - 1e-9));
    for (let k = kmax; k >= kmin; k--) { if (N && k >= N) continue; const x = p - k * d; if (x >= -1e-9 && x - W_T <= 1) cx.push(n1(-120 + 240 * x)); }
    return { cx, off: n1(-((p * 240) % 12)), a: n1(((p * 240) / 7 * 57.2958) % 360), places: Math.ceil((1 + W_T) / d) + 1 };
  }

  /* contact à deux bornes, vertical, bornes a (haut, y = -30) et b (bas, y = +30), dessiné selon EN 60617-7
     o : { nat: "no"|"nf", ferme, ca, cb, act: null|"bp"|"au"|"rot"|"man"|"fdc"|"prox"|"th"|"t+"|"t-", pousse } */
  function contact(o) {
    let h = "", tip;
    if (o.nat === "no") {   // 07-02-01 contact à fermeture
      h += P("M0 -30V-12", o.ca) + P("M0 30V12", o.cb);
      tip = o.ferme ? [-2.6, -13] : [-11, -13];
    } else {                // 07-02-03 contact à ouverture
      h += P("M0 -30V-12H8", o.ca) + P("M0 30V12", o.cb);
      tip = o.ferme ? [10, -14.6] : [-8, -12];
    }
    h += P(`M0 12L${tip[0]} ${tip[1]}`, o.cb, "lame");
    const mid = [n1(tip[0] / 2), n1((12 + tip[1]) / 2)], y = mid[1];
    const dx = o.pousse ? 3 : 0, lien = (x) => P(`M${mid[0]} ${y}L${x + dx} ${y}`, null, "lien");
    const surLame = (f) => [n1(tip[0] * f), n1(12 + (tip[1] - 12) * f)];   // un point de la lame (0 : pivot, 1 : bout)
    switch (o.act) {
      case "bp":   // 02-13-05 commande par poussoir (crochet tourné vers le contact)
        h += lien(-16) + P(`M${-11 + dx} ${y - 6}H${-16 + dx}V${y + 6}H${-11 + dx}`, null, "act"); break;
      case "au": { // 07-07-06 arrêt d'urgence : coup de poing (02-13-08), crantage (02-12-08), manœuvre positive d'ouverture (07-01-09)
        const xa = -20 + dx;
        h += P(`M${mid[0]} ${y}L${-9 + dx} ${y}M${-14 + dx} ${y}L${xa} ${y}`, null, "lien")
          + P(`M${-14 + dx} ${y}L${-11.5 + dx} ${y + 3}L${-9 + dx} ${y}`, null, "act")
          + P(`M${xa} ${y - 6}V${y + 6}M${xa} ${y - 6}A4.5 6 0 0 0 ${xa} ${y + 6}`, null, "act")
          + `<circle cx="-15.5" cy="-14.5" r="4.6" class="act fin3"/>` + P("M-18.6 -14.5H-12.6M-14.6 -16.5L-12.6 -14.5L-14.6 -12.5", null, "act fin3");
        break;
      }
      case "rot":  // 02-13-04 commande rotative
        h += lien(-16) + P(`M${-11 + dx} ${y - 6}H${-16 + dx}V${y + 6}H${-21 + dx}`, null, "act"); break;
      case "man":  // 02-13-01 commande manuelle, symbole général
        h += lien(-16) + P(`M${-16 + dx} ${y - 6}V${y + 6}`, null, "act"); break;
      case "fdc": { // 07-08-01 / 07-08-02 interrupteur de position : petit triangle rectangle posé sur la lame
        const U = surLame(0.64), L = surLame(0.3), ln = Math.hypot(tip[0], tip[1] - 12) || 1;
        let nx = (tip[1] - 12) / ln, ny = -tip[0] / ln; if (nx > 0) { nx = -nx; ny = -ny; }
        h += P(`M${U[0]} ${U[1]}L${n1(U[0] + nx * 4.6)} ${n1(U[1] + ny * 4.6)}L${L[0]} ${L[1]}`, null, "act"); break;
      }
      case "prox": // 02-13-06 commande par effet de proximité : losange, deux traits parallèles au contact
        h += lien(-16) + P(`M-28 ${y}L-22 ${y - 6}L-16 ${y}L-22 ${y + 6}Z`, null, "act") + P(`M-23.3 ${n1(y - 4.7)}V${n1(y + 4.7)}M-20.7 ${n1(y - 4.7)}V${n1(y + 4.7)}`, null, "act fin3"); break;
      case "th":   // 02-13-25 actionné par un dispositif thermique
        h += lien(-17) + P(`M-24 ${n1(y - 7)}V${n1(y - 3.5)}H-17V${n1(y + 3.5)}H-24V${n1(y + 7)}`, null, "act"); break;
      case "t+":   // 07-05-01 / 07-05-03 : retardé quand l'organe de commande est actionné (temporisé travail)
        h += P(`M${mid[0]} ${y - 2}H-19M${mid[0]} ${y + 2}H-19`, null, "act") + P(`M-13 ${y - 7}A7 7 0 0 0 -13 ${y + 7}`, null, "act"); break;
      case "t-":   // 07-05-02 / 07-05-04 : retardé quand il n'est plus actionné (temporisé repos)
        h += P(`M${mid[0]} ${y - 2}H-13M${mid[0]} ${y + 2}H-13`, null, "act") + P(`M-20 ${y - 7}A7 7 0 0 1 -20 ${y + 7}`, null, "act"); break;
      case "p":    // pressostat : la liaison mécanique vers le capteur de pression (boîte « p », la grandeur qui l'actionne)
        h += lien(-17) + R(-29, n1(y - 6), 12, 12, "act boite") + texte(-23, n1(y + 0.4), "p", "petit"); break;
      case "niv":  // 02-14-01 actionné par le niveau d'un liquide : le flotteur (ellipse) et sa tige
        h += lien(-16) + `<ellipse cx="-24" cy="${y}" rx="8" ry="4" class="act flotteur-s"/>` + P(`M-24 ${n1(y - 9)}V${n1(y - 4)}`, null, "act"); break;
      case "theta": break;   // 07-09-01 / 07-09-02 sensible à la température : le θ est écrit à côté du contact
      case "m3":   // compteur d'eau à émetteur d'impulsions : la liaison vers le compteur (boîte « m³ »), comme le pressostat
        h += lien(-17) + R(-31, n1(y - 6), 14, 12, "act boite"); break;   // « m³ » : écrit avec les étiquettes (toujours à l'endroit)
    }
    return h;
  }
  const X_REF = { "": -13, th: -27, bp: -20.5, au: -28, rot: -24, man: -19, fdc: -14, prox: -31, "t+": -24, "t-": -24, p: -33, niv: -35, theta: -13, m3: -35 };
  const ACT = { bp_no: "bp", bp_nf: "bp", arret_urgence: "au", selecteur: "rot", commutateur: "rot", interrupteur: "man", fdc_no: "fdc", fdc_nf: "fdc", capteur: "prox", contact_th_nf: "th", contact_th_no: "th",
    pressostat: "p", flotteur: "niv", thermostat: "theta", compteur: "m3" };
  const UNITE_G = { pressostat: "bar", flotteur: "%", thermostat: "°C" };
  const frN = (v, d) => { const k = Math.pow(10, d == null ? 1 : d); return String(Math.round((Number(v) || 0) * k) / k).replace(".", ","); };

  /* pôle d'un appareil de puissance, à l'abscisse x : bornes à y = ±30 */
  function lamePole(x, ferme, cb) { return P(`M${x} 12L${ferme ? x - 2.4 : x - 11} -13`, cb, "lame"); }

  const COUL_VOYANT = { vert: "#2fb344", rouge: "#e03131", orange: "#fd7e14", jaune: "#fcc419", blanc: "#f1f3f5", bleu: "#228be6" };
  const CODE_VOYANT = { vert: "GN", rouge: "RD", orange: "OG", jaune: "YE", blanc: "WH", bleu: "BU" };   // codes de couleur IEC 60757
  const COUL_POT = { L: "var(--p-l1)", L1: "var(--p-l1)", L2: "var(--p-l2)", L3: "var(--p-l3)", N: "var(--p-n)", PE: "var(--p-pe)", "+24": "var(--p-plus)", "0V": "var(--p-n)" };
  const NOM_POT = { L: "L", N: "N", L1: "L1", L2: "L2", L3: "L3", "+24": "+24 V", "0V": "0 V", PE: "PE" };

  function dessiner(pc, e, opt) {
    const p = M.parametres(pc), E = e || {}, c = E.c || {}, sim = !!e, o = opt || {};
    let h = "";
    const tx = [];
    const ref = pc.ref || "";
    const nums = (L) => { for (const b of M.bornesLocales(pc)) if (b.n && L.indexOf(b.id) >= 0) tx.push(T(b.x * 10 + 4, b.y < 0 ? b.y * 10 + 7 : b.y * 10 - 6, b.n, "start")); };
    const t = pc.type;
    // des étiquettes à côté du symbole (le repère, puis ses valeurs) : l'une sous l'autre ; symbole couché (un quart de
    // tour) : l'une au-delà de l'autre, pour qu'elles ne se recouvrent pas une fois remises à l'endroit
    const couche = (pc.rot | 0) % 2 === 1;
    const cote = (x, y, a, L) => { let k = 0; for (const [txt, cls] of L) { if (txt == null || txt === "") continue; tx.push(couche ? T(x + (a === "end" ? -1 : 1) * (k ? 3 + 10 * k : 0), y, txt, a, cls) : T(x, y + (k ? 2 + 10 * k : 0), txt, a, cls)); k++; } };

    if (M.AVEC_NUM.indexOf(t) >= 0) {
      let act = ACT[t] || "";
      if (t === "contact_tno" || t === "contact_tnf") act = o.sorteTempo === "repos" ? "t-" : "t+";   // 07-05-01 à 07-05-04
      const nat = M.nature(pc);
      const ferme = sim ? !!E.ferme : nat === "nf";
      h += contact({ nat, ferme, ca: c.a, cb: c.b, act, pousse: sim && !!E.actionne && (t === "bp_no" || t === "bp_nf" || t === "arret_urgence") });
      if (sim && E.enCours) h += anneau(-26, -16, E.prog);
      tx.push(T(X_REF[act], 1, ref, "end", "ref"));
      const [na, nb] = M.paire(p.num, "", "");
      tx.push(T(5, -23, na, "start"), T(5, 24, nb, "start"));
      if (sim && E.maintenu) tx.push(T(X_REF[act] - 1, 13, "maintenu", "end", "info"));
      if (t === "compteur") tx.push(T(-24, 0, "m³", "middle", "petit"), T(X_REF[act], 13, frN(p.litres, 1) + " L/imp.", "end", "info"));
      if (t === "commutateur") tx.push(T(X_REF[act], 13, p.ferme || "?", "end", "info"));   // la position où ce contact se ferme
      if (UNITE_G[t]) {   // pressostat, niveau, thermostat : la grandeur (« p », θ), le réglage au repos, la mesure en simulation
        const u = UNITE_G[t], man = p.rearm === "manuel";
        if (t === "thermostat") tx.push(T(12, 1, "θ", "start", "moyen"));
        const xr = t === "thermostat" ? 12 : X_REF[act], ar = t === "thermostat" ? "start" : "end", y0 = 13;
        const reg = (t === "flotteur" ? "" : "≥ ") + frN(p.seuil) + " " + u;
        tx.push(T(xr, y0, reg, ar, "info"));
        if (sim && E.verrou) tx.push(T(xr, y0 + 11, "verrouillé", ar, "alerte"));
        else if (sim && E.coince) tx.push(T(xr, y0 + 11, "bloqué (panne)", ar, "alerte"));
        else if (man) tx.push(T(xr, y0 + 10, "sécu.", ar, "info"));
      }
      return { corps: h, textes: tx };
    }

    switch (t) {
      case "bobine": case "relais": case "tempo_travail": case "tempo_repos": {
        h += P("M0 -30V-8", c.a) + P("M0 30V8", c.b);
        h += R(-12, -8, 24, 16, "corps-b" + (sim && E.alim ? " alim" : "") + (sim && E.vibre ? " vibre" : "") + (sim && E.grille ? " grille" : ""));
        if (t === "tempo_travail") h += R(-22, -8, 10, 16, "corps-b") + P("M-22 -8L-12 8M-22 8L-12 -8");
        if (t === "tempo_repos") h += R(-22, -8, 10, 16, "corps-b plein");
        if (sim && E.grille) h += P("M-9 -6L9 6M-9 6L9 -6", null, "barre");
        const tempo = t === "tempo_travail" || t === "tempo_repos";
        tx.push(T(tempo ? -26 : -16, 1, ref, "end", "ref"), T(4, -21, "A1", "start"), T(4, 25, "A2", "start"));
        if (tempo) { tx.push(T(15, 1, String(p.delai).replace(".", ",") + " s", "start", "info")); if (sim && E.prog > 0 && E.prog < 1) h += anneau(19, -14, E.prog); }
        break;
      }
      case "voyant": {
        const lit = sim && E.alim, col = COUL_VOYANT[p.couleur] || COUL_VOYANT.vert;
        if (lit) h += `<circle r="16" class="halo" style="fill:${col}"/>`;
        h += P("M0 -30V-9", c.a) + P("M0 30V9", c.b);
        h += `<circle r="9" class="corps-v"${lit ? ` style="fill:${col}"` : ""}/>` + P("M-6.4 -6.4L6.4 6.4M-6.4 6.4L6.4 -6.4");
        if (sim && E.grille) h += P("M-11 -11L11 11", null, "barre");
        tx.push(T(-14, 1, ref, "end", "ref"), T(4, -21, "X1", "start"), T(4, 25, "X2", "start"), T(13, 1, CODE_VOYANT[p.couleur] || "", "start", "info"));
        break;
      }
      case "telerupteur": {   // télérupteur : la bobine d'un relais à impulsions (la marche dedans : il garde son état)
        h += P("M0 -30V-8", c.a) + P("M0 30V8", c.b);
        h += R(-12, -8, 24, 16, "corps-b" + (sim && E.alim ? " alim" : "") + (sim && E.grille ? " grille" : ""));
        h += P("M-8 4H-1V-4H8", null, "act");
        if (sim && E.grille) h += P("M-9 -6L9 6M-9 6L9 -6", null, "barre");
        tx.push(T(-16, 1, ref, "end", "ref"), T(4, -21, "A1", "start"), T(4, 25, "A2", "start"));
        if (sim) tx.push(T(16, -12, E.bascule ? "basculé" : "repos", "start", "info"));
        break;
      }
      case "luminaire": {   // luminaire (tube, LED ; EN 60617 11-15-04) : le tube et ses deux extrémités
        const lit = sim && E.alim && (E.lum == null || E.lum > 0.02);
        if (lit) h += `<rect x="-26" y="-11" width="52" height="22" rx="11" class="halo" style="fill:#ffd43b${E.lum != null && E.lum < 0.98 ? `;opacity:${n1(0.2 + 0.8 * E.lum)}` : ""}"/>`;
        h += P("M0 -30V-4", c.a) + P("M0 30V4", c.b);
        h += R(-20, -4, 40, 8, "corps-v", ` rx="1"` + (lit ? ` style="fill:#ffe066"` : ""));
        h += P("M-20 -9V9M20 -9V9");
        if (sim && E.grille) h += P("M-14 -8L14 8", null, "barre");
        const n = Math.max(1, Math.round(Number(p.nb) || 1)), w = Math.max(1, Math.round(Number(p.watts) || 36));
        tx.push(T(-24, 1, ref, "end", "ref"), T(4, -21, "L", "start"), T(4, 25, "N", "start"), T(-24, 13, (n > 1 ? n + " × " : "") + w + " W", "end", "info"));
        if (p.techno && p.techno !== "led") tx.push(T(-24, -11, { halogene: "halogène", electronique: "ballast élec.", magnetique: "ballast magn." }[p.techno] || "", "end", "info"));   // la forme de son courant
        break;
      }
      case "self": {   // inductance (04-03-01) : quatre spires
        h += P("M0 -30V-12", c.a) + P("M0 30V12", c.b) + P("M0 -12a3 3 0 0 1 0 6a3 3 0 0 1 0 6a3 3 0 0 1 0 6a3 3 0 0 1 0 6");
        tx.push(T(8, -5, ref, "start", "ref"), T(8, 8, frN(p.mH, 0) + " mH", "start", "info"));
        if (p.nom) tx.push(T(8, 19, p.nom, "start", "info"));
        break;
      }
      case "self3": {   // self triphasée (inductance de ligne d'un variateur) : trois enroulements, un noyau
        [-20, 0, 20].forEach((x, k) => { h += P(`M${x} -30V-12`, c["E" + (k + 1)]) + P(`M${x} 30V12`, c["S" + (k + 1)]) + P(`M${x} -12a3 3 0 0 1 0 6a3 3 0 0 1 0 6a3 3 0 0 1 0 6a3 3 0 0 1 0 6`); });
        h += P("M-27 -14V14M27 -14V14", null, "fin2");
        tx.push(T(-31, -4, ref, "end", "ref"), T(-31, 8, frN(p.mH, 0) + " mH", "end", "info"));
        nums(["E1", "S1", "E2", "S2", "E3", "S3"]);
        break;
      }
      case "condensateur": {   // condensateur (04-02-01) : deux armatures
        h += P("M0 -30V-3", c.a) + P("M0 30V3", c.b) + `<path d="M-9 -3H9M-9 3H9" style="stroke-width:2.2"/>`;
        tx.push(T(12, -5, ref, "start", "ref"), T(12, 8, frN(p.uF, 1) + " µF", "start", "info"));
        break;
      }
      case "gradateur": {   // gradateur (variateur de lumière, triac) : sa boîte, la flèche de la variation, un morceau de sinusoïde coupé
        const on = sim && !!E.on, cde = p.commande === "0-10V";
        h += P("M0 -30V-12", c.a) + P("M0 30V12", c.b) + R(-11, -12, 22, 24, "corps-b" + (on ? " alim" : ""), ` rx="2"`);
        h += P("M-7 9L7 -9M7 -9l-4.6 1.2M7 -9l-1.2 4.6", null, "fin2") + P("M-8 1h3q1.6 -6 3.2 0q0 0 0 0M2 -1v4q1.6 4 3.2 0", null, "fin");
        if (cde) {   // commandé en 0-10 V : ses bornes 6 (+) et 5 (−), à droite ; la tension reçue et la part de la puissance
          h += P("M40 -10H11", c.c6) + P("M40 10H11", c.c5);
          tx.push(T(-15, 1, ref, "end", "ref"), T(30, -16, "6", "middle", "petit"), T(30, 4, "5", "middle", "petit"),
            T(-15, 13, sim ? `${String(Math.round((E.uc || 0) * 10) / 10).replace(".", ",")} V · ${on ? Math.round((E.f || 0) * 100) + " %" : "éteint"}` : "0-10 V", "end", "info"));
        } else tx.push(T(-15, 1, ref, "end", "ref"), T(15, -5, sim ? (on ? Math.round((E.pos || 0) * 100) + " %" : "éteint") : Math.round(Number(p.pos) || 0) + " %", "start", "info"));
        break;
      }
      case "mesure": {   // point de mesure : par conducteur, une douille (la tension) et un cavalier (le courant : on l'enlève pour brancher
        // un ampèremètre) ; le neutre : une boucle, pour la pince. Courant « non » : seulement les douilles.
        const n = Math.max(1, Math.min(4, p.poles | 0)), neutre = p.neutre === "oui", sans = p.courant === "non", cav = sim && E.cav ? E.cav : [true, true, true, true];
        for (let k = 0; k < n; k++) {
          const x = 20 * k - 10 * (n - 1), cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)], N = neutre && k === 0;
          h += P(`M${x} -30V-9`, cA) + P(`M${x} 30V9`, cB) + P(`M${x} -20H${x + 5}`, cA) + `<circle cx="${x + 7.4}" cy="-20" r="2.4" class="corps-v"/>`;
          if (sans) h += P(`M${x} -9V9`, cA);
          else if (N) h += P(`M${x} -9C${x + 11} -9 ${x + 11} 9 ${x} 9`, cA);
          else if (cav[k]) h += R(x - 3, -9, 6, 18, "corps-f", ` rx="2"`) + P(`M${x} -9V9`, cA);
          else h += R(x - 3, -9, 6, 18, "fin", ` rx="2" stroke-dasharray="2 2"`);
          tx.push(T(x + 4, 25, N ? "N" : "", "start"));
        }
        const xr = 10 * (n - 1) + 14;
        tx.push(T(xr, -6, p.nom || ref, "start", "ref"));
        if (sim && !sans && cav.slice(0, n).some((x, k) => !x && !(neutre && k === 0))) tx.push(T(xr, 7, "cavalier enlevé", "start", "alerte"));
        break;
      }
      case "mn": {   // bobine à manque de tension d'un disjoncteur (sa boîte, « U< ») ; la liaison vers le disjoncteur de même repère
        h += P("M0 -30V-8", c.a) + P("M0 30V8", c.b) + R(-12, -8, 24, 16, "corps-b" + (sim && E.mnAlim ? " alim" : ""));
        h += P("M12 0H22", null, "lien");
        tx.push(T(0, 1, "U<", "middle", "petit"), T(-16, 1, ref, "end", "ref"), T(-16, 13, "MN", "end", "info"), T(4, -21, "D1", "start"), T(4, 25, "D2", "start"));
        break;
      }
      case "ventilateur": {   // ventilateur : moteur monophasé (M 1~) et son hélice
        const on = sim && !!E.alim;
        h += P("M0 -30V-14", c.a) + P("M0 30V14", c.b) + `<circle r="14" class="corps-m${on ? " tourne" : ""}${sim && E.grille ? " grille" : ""}"/>`;
        h += P("M20 -6q6 -2 6 4q0 4 -6 2M20 6q6 2 6 -4", null, "fin2");
        tx.push(T(0, -3, "M", "middle", "moyen"), T(0, 8, "1~", "middle", "petit"), T(-18, 1, ref, "end", "ref"), T(-18, 13, (Number(p.watts) || 40) + " W", "end", "info"));
        break;
      }
      case "prise": {   // prise de courant 2P+T (EN 60617 11-13) : le boîtier, ses deux alvéoles et la broche de terre ; L, N, PE en haut
        const on = sim && E.alim, w = Number(p.charge) || 0;
        h += P("M-20 -30V-14", c.L) + P("M0 -30V-14", c.N) + P("M20 -30V-14", c.PE);
        h += R(-28, -14, 56, 30, "corps-v", ` rx="3"`);
        h += `<circle cx="0" cy="3" r="9" class="corps-v"${on && w > 0 ? ` style="fill:#ffe066"` : ""}/><circle cx="-4" cy="3" r="1.7" class="plein"/><circle cx="4" cy="3" r="1.7" class="plein"/>` + P("M0 -6V-2");
        if (sim && E.grille) h += P("M-9 -6L9 12", null, "barre");
        tx.push(T(-30, 1, ref, "end", "ref"), T(-18, -22, "L", "start"), T(2, -22, "N", "start"), T(22, -22, "PE", "start"),
          T(0, 27, sim && on && E.terre === false ? "sans terre !" : w > 0 ? (w >= 1000 ? String(Math.round(w / 100) / 10).replace(".", ",") + " kW" : w + " W") + " branché" : "2P+T 16 A", "middle", sim && on && E.terre === false ? "alerte" : "info"));
        break;
      }
      case "baes": {   // bloc autonome d'éclairage de sécurité : sa lampe et sa batterie ; allumé (vert) quand le secteur disparaît
        const lit = sim && E.secours;
        if (lit) h += `<rect x="-28" y="-14" width="56" height="28" rx="7" class="halo" style="fill:#40c057"/>`;
        h += P("M0 -30V-9", c.a) + P("M0 30V9", c.b);
        h += R(-22, -9, 44, 18, "corps-v", ` rx="2"` + (lit ? ` style="fill:#d3f9d8"` : ""));
        h += `<circle cx="-11" cy="0" r="5" class="corps-v"${lit ? ` style="fill:#69db7c"` : ""}/>` + P("M-14.5 -3.5L-7.5 3.5M-14.5 3.5L-7.5 -3.5");
        h += P("M7 -5V5") + R(10, -2.6, 2.4, 5.2, "plein");   // la batterie (06-15-01) : la plaque longue et la courte, épaisse
        if (sim && E.grille) h += P("M-18 -7L18 7", null, "barre");
        const tc = p.tc === "oui", etat = sim ? (E.secours ? (E.alim ? "allumé (télécommande)" : "secours") : E.repos ? "au repos" : E.alim ? "veille" : "BAES") : "BAES";
        if (tc) h += P("M-40 -10H-22", c.tm) + P("M-40 10H-22", c.tp);   // ses bornes de télécommande, à gauche
        tx.push(T(-26, tc ? -16 : 1, ref, "end", "ref"), T(4, -21, "L", "start"), T(4, 25, "N", "start"), T(26, 1, etat, "start", sim && E.secours ? "alerte" : "info"));
        if (tc) tx.push(T(-33, -4, "−", "middle", "petit"), T(-33, 16, "+", "middle", "petit"));
        break;
      }
      case "telecommande": {   // télécommande des BAES : sa boîte, ses deux boutons (ALLUMAGE, EXTINCTION) et leur LED ; L, N en haut, +, − en bas
        const on = sim && (E.alim || E.reserve), led = sim ? E.led : null;
        h += P("M-20 -30V-14", c.L) + P("M20 -30V-14", c.N) + P("M-20 30V14", c.tp) + P("M20 30V14", c.tm);
        h += R(-30, -14, 60, 28, "corps-v" + (sim && E.alim ? " alim" : ""), ` rx="3"`);
        h += `<circle cx="-10" cy="-3" r="4.6" class="fin2" style="fill:${led === "allumage" ? "#40c057" : "none"}"/><circle cx="10" cy="-3" r="4.6" class="fin2" style="fill:${led === "extinction" ? "#fd7e14" : "none"}"/>`;
        if (sim && E.grille) h += P("M-26 -10L26 10", null, "barre");
        tx.push(T(-34, 1, ref, "end", "ref"), T(-16, -22, "L", "start"), T(24, -22, "N", "start"), T(-16, 25, "+", "start"), T(24, 25, "−", "start"),
          T(-10, 8, "ALL.", "middle", "petit"), T(10, 8, "EXT.", "middle", "petit"),
          T(34, 1, sim ? (led ? (led === "allumage" ? "allumage…" : "extinction…") : on ? (E.alim ? "télécommande" : "sur sa réserve") : "sans tension") : "télécommande BAES", "start", "info"));
        break;
      }
      case "fusible": {
        h += P("M0 -30V0", c.a) + P("M0 0V30", c.b);
        h += R(-5, -13, 10, 26, "corps-f" + (sim && E.fondu ? " fondu" : ""));
        if (sim && E.fondu) h += P("M-3.5 -6L3.5 6M-3.5 6L3.5 -6", null, "barre");
        else h += P("M0 -13V13", c.a);
        tx.push(T(-9, 1, ref, "end", "ref"), T(9, 1, frN(p.cal, 2) + " A", "start", "info"));
        break;
      }
      case "sectionneur": {
        const ouvert = sim ? !!E.ouvert : true, fond = E.fondus || [];
        const a = ouvert ? -26 : 0, rad = a * Math.PI / 180;
        [-20, 0, 20].forEach((x, k) => {
          const cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)];
          h += P(`M${x} -30V-14M${x - 4} -14H${x + 4}`, cA) + P(`M${x} 30V14`, cB);
          h += `<g transform="rotate(${a} ${x} 14)">` + P(`M${x} 14V-13`, cB, "lame") + R(x - 3.5, -7, 7, 14, "corps-f" + (fond[k] ? " fondu" : "")) + (fond[k] ? P(`M${x - 2.5} -4L${x + 2.5} 4M${x - 2.5} 4L${x + 2.5} -4`, null, "barre") : "") + `</g>`;
        });
        const mx = n1(13.5 * Math.sin(rad)), my = n1(14 - 13.5 * Math.cos(rad));   // milieu des lames, après rotation autour du pivot
        h += P(`M-36 ${my}H${n1(20 + mx)}`, null, "lien") + P(`M-36 ${n1(my - 6)}V${n1(my + 6)}`, null, "act");
        tx.push(T(-40, 1, ref, "end", "ref"), T(-40, 13, frN(p.cal, 2) + " A", "end", "info"));
        nums(["1", "2", "3", "4", "5", "6"]);
        break;
      }
      case "disjoncteur": case "disj_moteur": {
        const n = t === "disjoncteur" ? Math.max(1, Math.min(4, p.poles | 0)) : 3, ouvert = sim ? !!E.ouvert : true;
        const xs = []; for (let k = 0; k < n; k++) xs.push(20 * k - 10 * (n - 1));
        xs.forEach((x, k) => {
          const cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)];
          h += P(`M${x} -30V-12`, cA) + P(`M${x - 3} -15L${x + 3} -9M${x - 3} -9L${x + 3} -15`, cA) + P(`M${x} 30V12`, cB) + lamePole(x, !ouvert, cB);
        });
        const my = -0.5, x0 = xs[0] + (ouvert ? -5.5 : -1.2), xl = xs[0] - 17;
        h += P(`M${x0} ${my}H${xs[n - 1] + (ouvert ? -5.5 : -1.2)}`, null, "lien") + P(`M${x0} ${my}H${xl}`, null, "lien");
        h += P(`M${xl - 7} ${my - 7}V${my - 3.5}H${xl}V${my + 3.5}H${xl - 7}V${my + 7}`, null, "act") + P(`M${xl - 7} ${my}H${xl - 11}`, null, "lien") + R(xl - 22, my - 6, 11, 12, "act boite");
        tx.push(T(xl - 16.5, my + 0.5, "I>", "middle", "petit"), T(xl - 26, 1, ref, "end", "ref"), T(xl - 26, 13, (t === "disj_moteur" ? "Ir " : "") + String(p.cal).replace(".", ",") + " A", "end", "info"));
        if (sim && E.mn) tx.push(T(xl - 26, 24, E.mnAlim ? "MN alimentée" : "MN sans tension", "end", E.mnAlim ? "info" : "alerte"));
        nums(["1", "2", "3", "4", "5", "6", "7", "8"].slice(0, 2 * n));
        break;
      }
      case "differentiel": {   // interrupteur différentiel : les pôles, le tore autour des conducteurs, le déclencheur IΔ
        const n = Math.max(2, Math.min(4, p.poles | 0)), ouvert = sim ? !!E.ouvert : true;
        const xs = []; for (let k = 0; k < n; k++) xs.push(20 * k - 10 * (n - 1));
        xs.forEach((x, k) => { const cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)]; h += P(`M${x} -30V-12`, cA) + P(`M${x} 30V12`, cB) + lamePole(x, !ouvert, cB); });
        const x0 = xs[0], x1 = xs[n - 1], my = -0.5, xl = x0 - 17, dx = ouvert ? -5.5 : -1.2;
        h += `<ellipse cx="${(x0 + x1) / 2}" cy="17" rx="${(x1 - x0) / 2 + 7}" ry="3.4" class="tore"/>`;
        h += P(`M${x0 + dx} ${my}H${x1 + dx}`, null, "lien") + P(`M${x0 + dx} ${my}H${xl}`, null, "lien");
        h += R(xl - 11, my - 6, 11, 12, "act boite") + P(`M${xl - 5.5} ${my + 6}V17H${x0 - 7}`, null, "fin");
        tx.push(T(xl - 5.5, my + 0.5, "IΔ", "middle", "petit"), T(xl - 15, 1, ref, "end", "ref"), T(xl - 15, 13, p.idn + " mA", "end", "info"));
        if (sim && E.declenche) tx.push(T(x1 + 9, -6, "déclenché", "start", "alerte"));
        nums(["1", "2", "3", "4", "5", "6", "7", "8"].slice(0, 2 * n));
        break;
      }
      case "cpi": {   // contrôleur permanent d'isolement : en défaut, la boîte rougit
        const al = sim && !!E.alarme;
        h += P("M0 -30V-14", c.L) + P("M0 30V14", c.PE) + R(-20, -14, 40, 28, "corps-cpi" + (al ? " alarme" : ""), ` rx="3"`);
        tx.push(T(0, -4, "CPI", "middle", "moyen"), T(0, 7, "R <", "middle", "petit"), T(-24, 1, ref, "end", "ref"), T(4, -21, "L", "start"), T(4, 25, "PE", "start"));
        if (al) tx.push(T(24, 10, "défaut", "start", "alerte"));
        break;
      }
      case "thermique": {
        h += R(-28, -12, 56, 24, "corps-t" + (sim && E.declenche ? " declenche" : ""));
        [-20, 0, 20].forEach((x, k) => { h += P(`M${x} -30V-6H${x + 5}V6H${x}V30`, c[String(2 * k + 1)]); });
        tx.push(T(-32, 1, ref, "end", "ref"), T(-32, 13, "Ir " + frN(p.cal, 2) + " A", "end", "info"));
        if (sim && E.declenche) tx.push(T(32, 1, "déclenché", "start", "alerte"));
        nums(["1", "2", "3", "4", "5", "6"]);
        break;
      }
      case "poles": {
        const F = E.fermes || [], XS = +p.n === 4 ? [-30, -10, 10, 30] : [-20, 0, 20];
        XS.forEach((x, k) => {
          const cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)];
          h += P(`M${x} -30V-12`, cA) + P(`M${x} -16.5A3 3 0 0 0 ${x} -10.5`, cA) + P(`M${x} 30V12`, cB) + lamePole(x, sim && !!F[k], cB);   // 07-13-02
        });
        const off = sim && F[0] ? -1.2 : -5.5;
        h += P(`M${XS[0] + off} -0.5H${XS[XS.length - 1] + off}`, null, "lien");
        tx.push(T(XS[0] - 14, 1, ref, "end", "ref"));
        nums(["1", "2", "3", "4", "5", "6", "7", "8"].slice(0, 2 * XS.length));
        break;
      }
      case "condensateurs": {   // batterie de condensateurs triphasée : trois condensateurs (04-02-01) et leur point commun, dans leur coffret
        h += R(-30, -22, 60, 46, "corps-b" + (sim && E.alim ? " alim" : ""));
        [-20, 0, 20].forEach((x, k) => { const cc = c["L" + (k + 1)]; h += P(`M${x} -40V-6`, cc) + P(`M${x - 7} -6H${x + 7}`, cc, "arm") + P(`M${x - 7} 0H${x + 7}`, null, "arm") + P(`M${x} 0V13`); });
        h += P("M-20 13H20");
        tx.push(T(-34, 1, ref, "end", "ref"), T(34, 1, String(p.q).replace(".", ",") + " kvar", "start", "info"));
        nums(["L1", "L2", "L3"]);
        break;
      }
      /* ----- solaire et recharge : dessinés et câblés, pas simulés (le côté alternatif prend quand même ses couleurs) ----- */
      case "panneaux": {   // une chaîne de panneaux : le rectangle du module et sa pointe, deux flèches de lumière
        h += P("M-10 30V10", c.plus) + P("M10 30V10", c.moins) + R(-22, -22, 44, 32, "corps-b") + P("M-22 -22L-11 -6L-22 10", null, "fin2");
        h += P("M-25 -36L-18 -27M-18 -27l-0.4 -4.4M-18 -27l-4.4 -1M-14 -36L-7 -27M-7 -27l-0.4 -4.4M-7 -27l-4.4 -1", null, "fin2");
        const nbp = Math.max(1, Math.round(Number(p.nb) || 1)), kwc = Math.round(nbp * (Number(p.wc) || 0)) / 1000;
        tx.push(T(-26, -6, ref, "end", "ref")); cote(26, couche ? -6 : -12, "start", [[`${nbp} × ${p.wc} Wc`, "info"], [String(kwc).replace(".", ",") + " kWc", "info"]]);
        nums(["plus", "moins"]);
        break;
      }
      case "sect_cc": {   // interrupteur-sectionneur à deux pôles (07-13-08) : le rond de l'interrupteur, la barre du sectionneur
        [-10, 10].forEach((x, k) => {
          const cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)];
          h += P(`M${x} -30V-15.6M${x - 4} -15.6H${x + 4}`, cA) + `<circle cx="${x}" cy="-13" r="2.3"${st(cA)}/>` + P(`M${x} 30V12`, cB) + lamePole(x, false, cB);
        });
        h += P("M-27 -0.5H4.5", null, "lien") + P("M-27 -6.5V5.5", null, "act");
        cote(-31, 1, "end", [[ref, "ref"], [frN(p.cal, 2) + " A", "info"]]);
        nums(["1", "2", "3", "4"]);
        break;
      }
      case "parafoudre": {   // parafoudre (07-22-03) : un rectangle et sa flèche par conducteur protégé, le pied commun à la terre
        const n = Math.max(1, Math.min(4, p.poles | 0)), xs = [];
        for (let k = 0; k < n; k++) xs.push(20 * k - 10 * (n - 1));
        xs.forEach((x, k) => { h += P(`M${x} -30V-16`, c[String(k + 1)]) + R(x - 5, -16, 10, 24, "corps-b") + P(`M${x} -12V1.5M${x - 2.6} -2.6L${x} 2L${x + 2.6} -2.6`, null, "fin2") + P(`M${x} 8V17`, c.PE); });
        h += (n > 1 ? P(`M${xs[0]} 17H${xs[n - 1]}`, c.PE) : "") + P("M0 17V30", c.PE);
        tx.push(T(xs[0] - 9, -4, ref, "end", "ref"), T(4, 26, "PE", "start"));
        break;
      }
      case "onduleur": {   // onduleur : le carré barré du convertisseur (06-14-05), continu en haut à gauche, alternatif en bas à droite
        h += R(-50, -40, 100, 80, "corps-a", ` rx="4"`);
        for (const b of M.bornesLocales(pc)) {
          const x = b.x * 10, y = b.y * 10;
          if (b.d === "n") { h += P(`M${x} ${y}V-40`, c[b.id]); tx.push(T(x, -33, b.id === "pvp" ? "+" : "−", "middle", "num")); }
          else if (b.d === "s") { h += P(`M${x} ${y}V40`, c[b.id]); tx.push(T(x, 33, b.n, "middle", "num")); }
          else { h += P(`M${x} ${y}H50`, c[b.id]); tx.push(T(44, y, b.id === "bap" ? "+" : "−", "middle", "num")); }
        }
        tx.push(T(0, -33, "PV", "middle", "num"));
        if (p.hybride !== "non") tx.push(T(38, 0, "BAT", "middle", "num"));
        h += R(-14, -14, 28, 28, "fin2") + P("M-14 14L14 -14", null, "fin2") + P("M-10 -8.5h8M-10 -5.5h1.8m1.3 0h1.8m1.3 0h1.8", null, "fin2") + P("M1.5 8.5q2.1 -4.6 4.2 0t4.2 0", null, "fin2");
        cote(-54, 1, "end", [[ref, "ref"], [String(p.kva).replace(".", ",") + " kVA", "info"], [p.hybride !== "non" ? "hybride" : "", "info"]]);
        break;
      }
      case "batterie": {   // batterie d'accumulateurs (06-15-01) : le trait long et fin est le +, le trait court et épais le −
        h += P("M0 -30V-7M-9 -7H9", c.a) + `<path d="M-5 -3H5M-5 7H5" style="stroke-width:3.2"/>` + P("M0 -3V3", null, "lien") + P("M-9 3H9") + P("M0 7V30", c.b);
        tx.push(T(-13, 1, ref, "end", "ref"), T(4, -21, "+", "start"), T(4, 25, "−", "start")); cote(13, couche ? 1 : -4, "start", [[String(p.kwh).replace(".", ",") + " kWh", "info"], [p.u + " V", "info"]]);
        break;
      }
      case "irve": {   // borne de recharge (pas de symbole normalisé) : son coffret, et le dessin d'une borne avec son câble ; en simulation elle charge
        const mono = Number(p.kw) <= 7.4, x0 = mono ? -24 : -50, cx = mono ? 10 : 0;
        h += R(x0, -30, mono ? 68 : 100, 56, "corps-b" + (sim && E.charge ? " alim" : ""), ` rx="4"`);
        for (const b of M.bornesLocales(pc)) { h += P(`M${b.x * 10} -40V-30`, c[b.id]); tx.push(T(b.x * 10, -23, b.n, "middle", "num")); }
        h += R(cx - 9, -11, 16, 30, "fin2", ` rx="2.5"`) + P(`M${cx - 5.5} -7h9v6h-9z`, null, "fin2") + P(`M${cx + 7} -3h4q4 0 4 4v8q0 4 -4 4M${cx + 11} 13v5M${cx + 9} 18h4`, null, "fin2");
        const amp = Math.round(mono ? (Number(p.kw) * 1000) / 230 : (Number(p.kw) * 1000) / (Math.sqrt(3) * 400));
        cote(x0 - 9, couche ? -2 : -8, "end", [[ref, "ref"], [String(p.kw).replace(".", ",") + " kW", "info"], [amp + " A", "info"], [sim && E.charge ? "en charge" : sim && E.branche === false ? "débranchée" : "", "info"]]);
        break;
      }
      case "moteur": case "moteur6": case "moteur2v": {
        // moteur2v (Dahlander) : dessiné comme le moteur 6 bornes, repères 1U 1V 1W en haut, 2U 2V 2W en bas
        const six = t !== "moteur", dahl = t === "moteur2v", H = dahl ? ["1U", "1V", "1W"] : six ? ["U1", "V1", "W1"] : ["U", "V", "W"], Bs = dahl ? ["2U", "2V", "2W"] : ["U2", "V2", "W2"];
        h += P("M-20 -40V-7.3", c[H[0]]) + P("M0 -40V-18", c[H[1]]) + P("M20 -40V-7.3", c[H[2]]) + P("M40 -40V6H24", c.PE);
        if (six) h += P("M-20 50V19.3", c[Bs[0]]) + P("M0 50V30", c[Bs[1]]) + P("M20 50V19.3", c[Bs[2]]);
        const marche = sim && (E.etatM === "marche" || E.etatM === "surtension");
        h += `<circle cx="0" cy="6" r="24" class="corps-m${marche ? " tourne" : ""}${sim && E.grille ? " grille" : ""}${sim && (E.etatM === "2ph" || E.etatM === "couplage" || E.etatM === "surtension") ? " peine" : ""}"/>`;
        if (sim) h += `<g class="rotor" data-rotor="${pc.id}"><circle cx="0" cy="6" r="21" class="rotor-c"/></g>`;
        if (sim && Math.abs(E.w || 0) > 0.05) {
          const s = (E.w || 0) > 0;
          if (!six) h += s ? P("M20.5 28.5A30 30 0 0 1 -20.5 28.5", null, "sens") + P("M-20.5 28.5l1 -6.5M-20.5 28.5l6.3 1.6", null, "sens")
                           : P("M-20.5 28.5A30 30 0 0 0 20.5 28.5", null, "sens") + P("M20.5 28.5l-1 -6.5M20.5 28.5l-6.3 1.6", null, "sens");
          else h += s ? P("M-25.3 22.1A30 30 0 0 1 -25.3 -10.1", null, "sens") + P("M-25.3 -10.1l-1.2 6.4M-25.3 -10.1l5.7 3.1", null, "sens")
                      : P("M-25.3 -10.1A30 30 0 0 0 -25.3 22.1", null, "sens") + P("M-25.3 22.1l-1.2 -6.4M-25.3 22.1l5.7 -3.1", null, "sens");
        }
        if (sim && E.grille) h += P("M-15 -9L15 21M-15 21L15 -9", null, "barre");
        if (sim && E.defauts && E.defauts.length) { h += P("M23 -7L31 -11L30 -5L38 -9", null, "eclair"); tx.push(T(44, -20, "défaut " + E.defauts.join(", "), "start", "alerte")); }   // défaut d'isolement
        tx.push(T(0, 7, "M", "middle", "gros"), T(0, 21, "3~", "middle", "moyen"), T(six ? -36 : -30, 6, ref, "end", "ref"));
        const sensTxt = sim && Math.abs(E.w || 0) > 0.05 ? (E.w > 0 ? "sens 1" : "sens 2") : "";
        if (six) {
          tx.push(T(-24, -33, H[0], "end"), T(4, -33, H[1], "start"), T(24, -33, H[2], "start"), T(-24, 45, Bs[0], "end"), T(4, 45, Bs[1], "start"), T(24, 45, Bs[2], "start"), T(44, -33, "PE", "start"));
          if (dahl) tx.push(T(-36, 18, "2 vitesses", "end", "info"));
          if (sim && E.couplage && marche) tx.push(T(28, 20, E.couplage === "etoile" ? "Y étoile" : E.couplage === "pv" ? "petite vitesse" : E.couplage === "gv" ? "grande vitesse" : "Δ triangle", "start", "info"));
          if (sensTxt) tx.push(T(28, 30, sensTxt, "start", "info"));
        } else {
          tx.push(T(-24, -33, "U", "end"), T(4, -33, "V", "start"), T(24, -33, "W", "start"), T(44, -33, "PE", "start"));
          if (sensTxt) tx.push(T(0, 46, sensTxt, "middle", "info"));
        }
        break;
      }
      case "transfo": {
        h += P("M-10 -40V-17.3", c.p1) + P("M10 -40V-17.3", c.p2) + P("M-10 40V17.3", c.s1) + P("M10 40V17.3", c.s2);
        h += `<circle cx="0" cy="-9" r="13" class="corps-tr${sim && E.alim ? " alim" : ""}"/><circle cx="0" cy="9" r="13" class="corps-tr${sim && E.alim ? " alim" : ""}"/>`;
        tx.push(T(-17, 1, ref, "end", "ref"), T(-17, 13, p.prim + "/" + p.sec + " V", "end", "info"),
          T(-14, -31, "0", "end"), T(14, -31, String(p.prim), "start"), T(-14, 35, "0", "end"), T(14, 35, String(p.sec), "start"));
        break;
      }
      case "transfo3": {   // transformateur triphasé de séparation : deux cercles enlacés, trois bornes en haut (1U 1V 1W), trois en bas (2U 2V 2W)
        const on = sim && ["2U", "2V", "2W"].some((b) => c[b]), dyn = p.couplage === "Dyn11";
        h += P("M-20 -50V-34L-9 -24", c["1U"]) + P("M0 -50V-25", c["1V"]) + P("M20 -50V-34L9 -24", c["1W"]);
        h += P("M-20 50V34L-9 24", c["2U"]) + P("M0 50V25", c["2V"]) + P("M20 50V34L9 24", c["2W"]);
        h += `<circle cx="0" cy="-9" r="16" class="corps-tr${on ? " alim" : ""}"/><circle cx="0" cy="9" r="16" class="corps-tr${on ? " alim" : ""}"/>`;
        if (dyn) {   // Dyn11 : le triangle du primaire, l'étoile du secondaire et son neutre sorti (2N)
          h += P("M-5 -9L0 -17L5 -9Z", null, "fin2") + P("M0 13V8M0 13L-4.5 16M0 13L4.5 16", null, "fin2") + P("M40 50V30L14 17", c["2N"]);
          tx.push(T(-26, -4, ref, "end", "ref"), T(-26, 8, "400/" + (Number(p.u2) || 230) + " V", "end", "info"), T(-26, 19, "Dyn11 · " + String(p.kva).replace(".", ",") + " kVA", "end", "info"), T(44, 45, "2N", "start"));
        } else tx.push(T(-26, -4, ref, "end", "ref"), T(-26, 8, "400/400 V", "end", "info"), T(-26, 19, String(p.kva).replace(".", ",") + " kVA", "end", "info"), T(24, 12, "îlot IT", "start", "info"));
        tx.push(T(-22, -43, "1U", "end"), T(4, -43, "1V", "start"), T(24, -43, "1W", "start"), T(-22, 47, "2U", "end"), T(4, 47, "2V", "start"), T(24, 47, "2W", "start"));
        if (sim && E.itDouble) tx.push(T(24, 24, "2e défaut !", "start", "alerte"));
        else if (sim && E.itPhase) tx.push(T(24, 24, "1er défaut (" + E.itPhase + ")", "start", "alerte"));
        break;
      }
      case "inter_sect": {   // interrupteur-sectionneur (07-13-08) : la lame, le trait du sectionneur et le rond de l'interrupteur au contact fixe ;
        // la poignée à gauche, cadenassable (on le cadenasse ouvert pour travailler sur le moteur)
        const F = E.fermes || [], ferme = sim && !!F[0], XS = +p.poles === 4 ? [-30, -10, 10, 30] : [-20, 0, 20], dx = XS[0] + 20;
        XS.forEach((x, k) => {
          const cA = c[String(2 * k + 1)], cB = c[String(2 * k + 2)];
          h += P(`M${x} -30V-14M${x - 4} -14H${x + 4}`, cA) + `<circle cx="${x}" cy="-11.5" r="2.4"/>` + P(`M${x} 30V12`, cB) + lamePole(x, ferme, cB);
        });
        const off = ferme ? -1.2 : -5.5;
        h += P(`M${XS[0] + off} -0.5H${XS[XS.length - 1] + off}`, null, "lien") + P(`M${XS[0] + off} -0.5H${-34 + dx}`, null, "lien") + P(`M${-34 + dx} -6V5`, null, "act");
        h += R(-43 + dx, -2, 7, 6, "act boite", ` rx="1"`) + P(`M${-41.5 + dx} -2V-4.5A2 2 0 0 1 ${-37.5 + dx} -4.5V-2`);   // le cadenas
        tx.push(T(-47 + dx, 1, ref, "end", "ref"), T(-47 + dx, 13, XS.length === 4 ? "4 pôles" : "proximité", "end", "info"));
        if (sim && !ferme) tx.push(T(XS[XS.length - 1] + 6, 1, "ouvert", "start", "alerte"));
        nums(["1", "2", "3", "4", "5", "6", "7", "8"].slice(0, 2 * XS.length));
        break;
      }
      case "alim": {
        const col = COUL_POT[p.pot] || "currentColor";
        if (p.pot === "PE") { h += P("M0 20V2", c.a) + `<path d="M-9 2H9M-6 -2H6M-3 -6H3" style="stroke:${col}"/>`; tx.push(T(12, -2, "PE", "start", "pot")); }
        else { h += P("M0 20V6", c.a); tx.push(T(0, -1, NOM_POT[p.pot] || p.pot, "middle", "pot", col)); }
        break;
      }
      case "reseau": {
        ["L1", "L2", "L3", "N", "PE"].forEach((id, i) => { h += P(`M${20 * i} 8V20`, c[id]); tx.push(T(20 * i, 1, id, "middle", "pot", COUL_POT[id])); });
        if (p.source === "groupe") {   // groupe électrogène : il peut caler (simulation)
          tx.push(T(40, -11, `groupe électrogène ${String(Number(p.kva) || 20).replace(".", ",")} kVA · 400 V · ${p.slt || "TT"}`, "middle", "info"));
          if (sim && E.cale) tx.push(T(40, -23, "le groupe a calé", "middle", "alerte"));
        } else tx.push(T(40, -11, "réseau 3~ 400 V 50 Hz · " + (p.slt || "TT"), "middle", "info"));
        break;
      }
      case "automate": {
        // boîtier ; en haut l'alimentation et les entrées, en bas les sorties à relais et la sortie analogique ; le module logique
        // (Zelio) : 12 entrées I1…IC, 8 sorties Q1…Q8 à contacts indépendants (bornes 1 et 2)
        const z = p.modele === "zelio", ts = p.modele === "tsx", tw = p.modele === "twido", xa = z || tw ? -164 : ts ? -224 : -120, la = z ? 328 : ts ? 418 : tw ? 308 : 220;
        h += R(xa, -50, la, 100, "corps-a" + (sim && E.grille ? " grille" : ""), ` rx="4"`);
        h += P(`M${xa} -11H${xa + la}M${xa} 11H${xa + la}`, null, "fin");
        if (z) for (let k = 0; k < 8; k++) { const xq = -140 + 40 * k; h += P(`M${xq - 10} 26V22H${xq + 10}V26`, null, "fin"); tx.push(T(xq, 32, "Q" + (k + 1), "middle", "petit")); }
        const vert = (x, y, t, a) => `<text x="${x}" y="${y}" class="sy-t num" text-anchor="${a}" dominant-baseline="central" transform="rotate(-90 ${x} ${y})">${t}</text>`;
        for (const b of M.bornesLocales(pc)) {
          const x = b.x * 10, haut = b.y < 0;
          if (b.d === "o") {   // à gauche (la sortie analogique %QW0.10 du TSX et son 0 V) : le nom au-dessus du fil qui part
            h += P(`M${x} ${b.y * 10}H${xa}`, c[b.id]); tx.push(T(x - 3, b.y * 10 - 6, b.n, "end", "petit")); continue;
          }
          h += P(haut ? `M${x} -60V-50` : `M${x} 60V50`, c[b.id]);
          h += vert(x, haut ? -46 : 46, b.n, haut ? "end" : "start");
          const k = /^I(\d+)$/.exec(b.id) || /^Q(\d+)$/.exec(b.id);
          if (k && sim) {
            const on = b.id[0] === "I" ? E.alim && E.entrees && E.entrees[+k[1]] : E.actif && E.sorties && E.sorties[+k[1]];
            h += R(x - 3, haut ? -18 : 13, 6, 5, "led" + (on ? (b.id[0] === "I" ? " on-e" : " on-s") : "") + (sim && b.id[0] === "I" && E.ko && E.ko.indexOf(+k[1]) >= 0 ? " ko" : ""), ` rx="1"`);
          }
        }
        // voyant RUN et état
        const run = sim && E.actif, stop = sim && E.alim && !E.run;
        if (sim) {
          h += `<circle cx="${xa + 16}" cy="0" r="4" class="led${run ? " on-e" : stop ? " on-s" : E.grille ? " ko" : ""}"/>`;
          tx.push(T(xa + 24, 0.5, E.grille ? "détruit" : run ? "RUN" : stop ? "STOP" : E.alim ? "" : "hors tension", "start", "petit"));
        }
        tx.push(T(z || tw ? -40 : ts ? -160 : -10, 0.5, ref, "middle", "ref"));
        const mil = [];
        if (sim && run && E.X && E.X.length) mil.push(E.X.map((n) => "X" + n).join(" "));
        if (sim && run && E.aq > 0) mil.push((ts ? "%QW0.10 " : "AQ0 ") + String(Math.round(E.aq * 10) / 10).replace(".", ",") + " V");
        if (sim && ts && E.alim) h += texte(186, 0.5, ioTsx(E), "info", "end", ` data-iw="${esc(pc.id)}"`);
        tx.push(T(z ? 70 : ts ? (sim ? -40 : 25) : tw ? 60 : 60, 0.5, sim ? mil.join(" · ") : z ? "module logique (Zelio)" : ts ? "TSX 37 · 16 E, 12 S · %IW3.0 4-20 mA · %QW0.10 0-10 V" : tw ? "automate Twido · 12 E, 8 S" : "automate", "middle", "info"));
        break;
      }
      case "variateur": {
        // un seul contour, avec le bornier AI3 (4-20 mA) en bas à droite ; il laisse passer le fil PE du moteur (x = 40)
        h += `<path class="corps-a${sim && E.grille ? " grille" : ""}" d="M-26 -40H66a4 4 0 0 1 4 4V176a3 3 0 0 1 -3 3H49a3 3 0 0 1 -3 -3V160H-26a4 4 0 0 1 -4 -4V-36a4 4 0 0 1 4 -4Z"/>`;
        if (p.ref === "pid") tx.push(T(10, 86, p.mode === "manu" ? "PID en manuel" : "régulation PID", "middle", "info"), T(10, 98, p.mode === "manu" ? `vitesse ${Math.round(Number(p.man) || 0)} %` : `consigne ${Math.round(Number(p.rpi) || 0)} %`, "middle", "info"), T(10, 110, `retour : AI3`, "middle", "info"));
        for (const b of M.bornesLocales(pc)) {
          const x = b.x * 10, y = b.y * 10;
          if (b.d === "n") { h += P(`M${x} ${y}V-40`, c[b.id]); tx.push(T(x, -33, b.n, "middle", "num")); }
          else if (b.d === "s") { h += P(`M${x} ${y}V160`, c[b.id]); tx.push(T(x, 153, b.n, "middle", "num")); }
          else if (b.d === "o") {   // R2A-R2C (logique de frein), à gauche ; le voyant : R2 fermé (frein desserré)
            h += P(`M${x} ${y}H-30`, c[b.id]); tx.push(T(-26, y, b.n, "start", "num"));
            if (b.id === "R2A" && sim && E.r2frein) h += `<circle cx="-4" cy="${y + 10}" r="2.8" class="led on-e"/>`;
          } else {
            h += P(`M80 ${y}H70`, c[b.id]); tx.push(T(66, y, b.n, "end", "num"));
            const li = /^LI(\d)$/.exec(b.id);
            if (li && sim && E.LI && E.LI[+li[1] - 1]) h += `<circle cx="44" cy="${y}" r="2.8" class="led on-e"/>`;
          }
        }
        // afficheur
        const f = sim ? (E.f || 0) : 0, af = Math.abs(f);
        if (sim) {
          const ecran = E.grille ? "----" : E.defaut ? E.defaut : !E.alim ? "" : af >= 0.05 ? (Math.round(af * 10) / 10).toFixed(1) : "rdY";
          h += R(-22, -24, 44, 20, "ecran", ` rx="2"`) + `<text x="0" y="-13.5" class="ecran-t" text-anchor="middle" dominant-baseline="central">${ecran}</text>`;
        }
        if (sim && af >= 0.05) tx.push(T(0, 6, f > 0 ? "▶ avant" : "◀ arrière", "middle", "info"));
        // symbole du convertisseur de fréquence (IEC) : carré barré, ~ fixe en haut, ~ variable en bas
        h += R(-22, 22, 40, 40, "fin2") + P("M-22 62L18 22", null, "fin2");
        h += P("M-16.2 33q2.6 -4.6 5.2 0t5.2 0M1.3 50.5q2.6 -4.6 5.2 0t5.2 0", null, "fin2") + P("M-1.5 58.5L14 43M14 43l-5.4 1.5M14 43l-1.5 5.4", null, "fin2");
        tx.push(T(-34, 6, ref, "end", "ref"), T(-34, 18, "3~ 400 V", "end", "info"));
        break;
      }
      case "module": {
        // module de sécurité : boîtier ; en haut A1, les deux canaux (S11-S12, S21-S22), les sorties 13, 23, 41 ; en bas A2, la
        // boucle de réarmement S33-S34, les sorties 14, 24, 42. Dedans : les deux canaux (fermés : vert) et les trois sorties,
        // dessinées comme des contacts (13-14 et 23-24 à fermeture, fermés quand il est armé ; 41-42 à ouverture)
        h += R(-134, -30, 258, 60, "corps-a" + (sim && E.grille ? " grille" : ""), ` rx="4"`);
        for (const b of M.bornesLocales(pc)) { const x = b.x * 10, haut = b.y < 0; h += P(haut ? `M${x} -40V-30` : `M${x} 40V30`, c[b.id]); tx.push(T(x > 100 ? x - 4 : x + 4, haut ? -23 : 22, b.n, x > 100 ? "end" : "start", "num")); }
        const arme = sim ? !!E.sorties : false;
        [[30, "13", "14", "no", arme], [70, "23", "24", "no", arme], [110, "41", "42", "nf", !arme]].forEach(([x, a, z, nat, f]) => { h += `<g transform="translate(${x} 0)">${contact({ nat, ferme: f, ca: c[a], cb: c[z] })}</g>`; });
        const canal = (x, ok, n) => { h += `<circle cx="${x}" cy="-11" r="3" class="led${sim && E.alim && ok ? " on-e" : ""}"/>`; tx.push(T(x, 1, n, "middle", "info")); };
        canal(-80, E.c1, "canal 1"); canal(-20, E.c2, "canal 2");
        tx.push(T(-120, 0, "24 V", "middle", "info"));
        if (sim && E.alim) tx.push(T(-50, 11, E.sorties ? "armé" : E.discord ? "un seul canal" : "pas armé", "middle", E.sorties ? "info" : "alerte"));
        tx.push(T(-138, 0, ref, "end", "ref"), T(-138, 12, "sécurité", "end", "info"));
        break;
      }
      case "demarreur": {
        // démarreur progressif : boîtier, puissance en haut (1/L1, 3/L2, 5/L3) et en bas (2/T1, 4/T2, 6/T3), commande à droite ;
        // dedans, un afficheur et le symbole : un carré avec une rampe (la tension monte, puis reste au maximum)
        h += R(-30, -40, 100, 140, "corps-a" + (sim && E.grille ? " grille" : ""), ` rx="4"`);
        for (const b of M.bornesLocales(pc)) {
          const x = b.x * 10, y = b.y * 10, nm = /^(\d)\/(\w+)$/.exec(b.n);
          if (b.d === "n") { h += P(`M${x} ${y}V-40`, c[b.id]); tx.push(T(x, -33, nm ? nm[2] : b.n, "middle", "num")); if (nm) tx.push(T(x + 4, -46, nm[1], "start")); }
          else if (b.d === "s") { h += P(`M${x} ${y}V100`, c[b.id]); tx.push(T(x, 93, nm ? nm[2] : b.n, "middle", "num")); if (nm) tx.push(T(x + 4, 107, nm[1], "start")); }
          else {
            h += P(`M80 ${y}H70`, c[b.id]); tx.push(T(66, y, b.n, "end", "num"));
            if (b.id === "RUN" && sim && E.LI && E.LI[0]) h += `<circle cx="44" cy="${y}" r="2.8" class="led on-e"/>`;
          }
        }
        if (sim) {
          const ecran = E.grille ? "----" : E.defaut ? E.defaut : !E.alim ? "" : E.fini ? "rUn" : (E.f || 0) > 0.05 ? "dEM" : "rdY";
          h += R(-22, -24, 44, 20, "ecran", ` rx="2"`) + `<text x="0" y="-13.5" class="ecran-t" text-anchor="middle" dominant-baseline="central">${ecran}</text>`;
        }
        h += R(-22, 6, 40, 40, "fin2") + P("M-16 40L2 16H12", null, "fin2");
        tx.push(T(-2, 56, "démarreur", "middle", "info"));
        if (sim && E.alim && !E.defaut && !E.grille) tx.push(T(-2, 68, E.fini ? "en marche" : (E.f || 0) > 0.05 ? `rampe ${Math.round((E.prog || 0) * 100)} %` : "prêt", "middle", "info"));
        tx.push(T(-34, 6, ref, "end", "ref"), T(-34, 18, "3~ 400 V", "end", "info"));
        break;
      }
      case "capteur3": {
        // EN 60617 07-19-02 (dispositif sensible à une proximité, symbole fonctionnel) : boîte avec le losange de détection
        // (02-13-06), le contact de sortie et le principe de détection (inductif : bobine ; capacitif : condensateur).
        // BN (marron) au +, BU (bleu) au −, BK (noir) : la sortie.
        const nc = p.sortie === "NC", ferme = sim ? !!E.ferme : nc;
        h += P("M-10 -30V-15", c.BN) + P("M10 -30V-15", c.BU) + P("M0 30V15", c.BK);
        h += R(-20, -15, 40, 30, "corps-b" + (sim && E.grille ? " grille" : ""));
        h += P("M-18 -2L-9 -11L0 -2L-9 7Z", null, "act" + (sim && E.actionne && !E.grille ? " detecte" : "")) + P("M-11 -9V5M-7 -9V5", null, "act fin3");
        // contact de sortie, couché ; dessiné fermé quand la sortie est active
        h += nc ? P(`M3 -7H7V-3.8M17 -7H14L${ferme ? "6 -4.6" : "6.4 -11"}`) : P(`M3 -7H7M17 -7H14L${ferme ? "6.6 -8.3" : "6.4 -11"}`);
        h += p.detection === "capacitif" ? P("M3 6H8.5M8.5 2.2V9.8M11.5 2.2V9.8M11.5 6H17")
          : p.detection === "optique" ? P("M3 6H6.5M6.5 3V9M12.5 3V9L6.5 6L12.5 3M12.5 6H17") + P("M11 1.4L8.6 -1M9.2 2.4L6.8 0", null, "fin3") + `<path d="M8 -1.6L9.6 -1.4L9.4 0.2ZM6.2 -0.6L7.8 -0.4L7.6 1.2Z" class="plein"/>`
          : P("M3 6H5A2 2 0 0 1 9 6A2 2 0 0 1 13 6A2 2 0 0 1 17 6");
        if (sim && E.grille) h += P("M-17 -12L17 12M-17 12L17 -12", null, "barre");
        tx.push(T(-4.5, -21.5, "+", "middle", "moyen"), T(4.5, -21.5, "−", "middle", "moyen"));
        tx.push(T(-14, -24, "BN", "end", "num", "#9c6b3c"), T(14, -24, "BU", "start", "num", "#1c7ed6"), T(4, 24, "BK", "start"), T(-4, 24, p.type === "NPN" ? "NPN" : "PNP", "end", "info"));
        tx.push(T(-24, 1, ref, "end", "ref"));
        if (sim && !E.alim && !E.grille) tx.push(T(0, 38, "non alimenté", "middle", "info"));
        break;
      }
      case "chariot": {
        // vue de face : rail et butées, deux fins de course à galet ; la came du chariot soulève leur levier
        const pos = sim ? E.pos : p.depart === "droite" ? 1 : p.depart === "milieu" ? 0.5 : 0;
        const g = geoChariot(pos), mv = sim && Math.abs(E.vit || 0) * 1000 > 0.02 ? Math.sign(E.vit) : 0;
        let hach = ""; for (let x = -150; x <= 156; x += 12) hach += `M${x} 24l-6 6`;
        h += P(hach, null, "fin") + P("M-156 24H156", null, "rail");
        h += R(-156, -8, 8, 32, "butee" + (sim && E.butee === -1 ? " on" : "")) + R(148, -8, 8, 32, "butee" + (sim && E.butee === 1 ? " on" : ""));
        // levé : le galet est sur la came ; on : actionné en simulation (voyant vert)
        const fdc = (sx, r, leve, on) => {
          if (!String(r || "").trim()) return "";
          const bx = sx < 0 ? -154 : 134, px = 140 * sx, rx = 133 * sx;
          tx.push(T(144 * sx, -47, r, "middle", "ref"));
          return R(bx, -41, 20, 13, "po-fdc" + (on ? " on" : ""), ` rx="2"`)
            + `<g${leve ? ` transform="rotate(${16 * sx} ${px} -28)"` : ""}>${P(`M${px} -28L${rx} -14`, null, "levier" + (on ? " on" : ""))}<circle cx="${rx}" cy="-14" r="3" class="galet${on ? " on" : ""}"/></g>`
            + `<circle cx="${px}" cy="-28" r="1.5" class="plein"/>`;
        };
        const lg = sim ? !!E.cg : pos <= 0.04, ld = sim ? !!E.cd : pos >= 0.96;
        h += fdc(-1, p.gauche, lg, sim && lg) + fdc(1, p.droite, ld, sim && ld);
        h += `<g data-po="${esc(pc.id)}" transform="translate(${g.xc} 0)">`
          + `<path d="M-22 -6L-19 -12H19L22 -6Z" class="came"/>` + R(-26, -6, 52, 20, "corps-po" + (mv ? " roule" : ""), ` rx="3"`)
          + `<circle cx="-7" cy="4" r="6.5" class="corps-m${mv ? " tourne" : ""}"/>` + texte(-7, 4.4, "M", "petit") + texte(3, 4.4, p.moteur || "?", "petit", "start")
          + [-15, 15].map((x) => `<g data-roue="${x}" transform="rotate(${g.a} ${x} 19)"><circle cx="${x}" cy="19" r="5" class="roue"/>${P(`M${x - 5} 19H${x + 5}M${x} 14V24`, null, "fin")}</g>`).join("")
          + (mv ? P(mv > 0 ? "M-11 39H11M11 39l-5 -4M11 39l-5 4" : "M11 39H-11M-11 39l5 -4M-11 39l5 4", null, "sens") : "")
          + `</g>`;
        tx.push(T(0, -40, ref, "middle", "ref"), T(0, -28, "chariot · moteur " + (p.moteur || "?"), "middle", "info"));
        if (sim && E.butee) tx.push(T(E.butee < 0 ? -112 : 112, 42, "en butée !", "middle", "alerte"));
        break;
      }
      case "tapis": case "tri": {
        // le tapis vu de face : bande sur deux rouleaux (celui de droite est un tambour moteur M), magasin de caisses à gauche,
        // capteur au-dessus de la bande, bac au bout ; en simulation, la bande et les caisses avancent.
        // Tapis de tri : la cellule est au bout de la bande ; un volet, manœuvré par un vérin, envoie la caisse dans le bac 1 ou 2
        const tri = t === "tri";
        const g = geoTapis(sim ? E.pos : 0, p.ecart, p.caisses), mv = sim && Math.abs(E.vit || 0) * 1000 > 0.02 ? Math.sign(E.vit) : 0;
        const on = sim && !!E.cc, reste = sim ? E.reste : Math.round(Number(p.caisses) || 0) || -1;
        if (!tri) {
          let hach = ""; for (let x = -144; x <= 160; x += 12) hach += `M${x} 40l-6 6`;
          h += P(hach, null, "fin") + P("M-150 40H162", null, "rail") + P("M-110 7L-102 40M110 7L102 40", null, "fin2");
        }
        // magasin (deux caisses en attente, s'il en reste)
        h += P("M-143 -70V-28M-117 -70V-31", null, "paroi");
        if (reste !== 0) h += R(-139.6, -44, 19.2, 15, "caisse", ` rx="1.5"`) + (reste < 0 || reste > 1 ? R(-139.6, -60, 19.2, 15, "caisse", ` rx="1.5"`) : "");
        // bande et rouleaux
        h += `<path d="M-120 -9H120A9 9 0 0 1 120 9H-120A9 9 0 0 1 -120 -9Z" class="bande"/>` + `<path d="M-120 -6H120" class="bande-m" data-bande="${esc(pc.id)}" style="stroke-dashoffset:${g.off}"/>`;
        h += `<g data-roul="-120" transform="rotate(${g.a} -120 0)"><circle cx="-120" cy="0" r="6.5" class="roue"/>${P("M-126.5 0H-113.5M-120 -6.5V6.5", null, "fin")}</g>`;
        h += `<circle cx="120" cy="0" r="6.5" class="corps-m${mv ? " tourne" : ""}"/>` + texte(120, 0.4, "M", "petit");
        // caisses
        h += `<g data-tapis="${esc(pc.id)}" data-ecart="${esc(p.ecart)}" data-nb="${esc(p.caisses)}">`;
        for (let j = 0; j < g.places; j++) { const x = g.cx[j]; h += `<rect data-caisse="${j}" x="${x != null ? n1(x - 19.2) : -200}" y="-25" width="19.2" height="16" rx="1.5" class="caisse"${x == null ? ' style="display:none"' : ""}/>`; }
        h += `</g>`;
        // capteur au-dessus de la bande, et son faisceau
        const xs = -120 + 240 * (tri ? 1 : XS_T);
        if (String(p.capteur || "").trim()) {
          h += P(`M${xs} -70V-48`, null, "fin2") + R(xs - 7, -48, 14, 10, "po-fdc" + (on ? " on" : ""), ` rx="2"`) + P(`M${xs} -38V-10`, null, "faisceau" + (on ? " on" : ""));
          tx.push(T(xs + 10, -43, p.capteur, "start", "ref"));
        }
        if (!tri) {   // bac au bout du tapis
          h += P("M130 14V40H160V14", null, "paroi");
          if (sim && E.bac) tx.push(T(145, 30, String(E.bac), "middle", "moyen"));
          tx.push(T(145, 51, "bac", "middle", "info"));
          if (sim) tx.push(T(-20, 33, `${E.vues || 0} caisse${(E.vues || 0) > 1 ? "s" : ""} vue${(E.vues || 0) > 1 ? "s" : ""}`, "middle", "info"));
        } else {
          const r = sim ? c01(E.r) : 0, ev = sim && !!E.ev, gt = geoTri(r);
          // volet (pivot sous le bout de la bande) et les deux bacs : volet pendu, la caisse tombe dans le bac 1 ;
          // volet levé par le vérin, il fait une rampe sous la caisse, qui glisse dans le bac 2
          h += P("M118 50V78H150V50M156 50V78H190V50", null, "paroi");
          h += `<g data-volet="${esc(pc.id)}" transform="${gt.volet}">${P("M114 14V60", null, "volet")}</g><circle cx="114" cy="14" r="2.2" class="plein"/>`;
          tx.push(T(134, 88, "bac 1", "middle", "info"), T(173, 88, "bac 2", "middle", "info"));
          if (sim) { tx.push(T(134, 66, String(E.bac1 || 0), "middle", "moyen"), T(173, 66, String(E.bac2 || 0), "middle", "moyen")); if (E.cote) tx.push(T(154, 100, `à côté : ${E.cote}`, "middle", "alerte")); }
          // vérin double effet et distributeur 4/2 monostable (ISO 1219-1) : la tige sort quand l'électrovanne est alimentée
          if (sim && E.coince) tx.push(T(-100, 36, "bloquée", "end", "alerte"));
          h += R(-96, 30, 50, 12, "verin" + (sim && E.coince ? " ko" : "")) + `<g data-tige="${esc(pc.id)}" transform="${gt.tige}">${P("M-92 31V41", null, "fin2")}${P("M-92 36H-42", null, "tige")}${P("M-42 33V39", null, "fin2")}</g>`;
          const marque = (x, rf, act) => { if (!String(rf || "").trim()) return; h += P(`M${x} 21V27`, null, "marque" + (act ? " on" : "")); tx.push(T(x, 16, rf, "middle", "num")); };
          marque(-42, p.rentre, sim && !!E.cr); marque(-12, p.sorti, sim && !!E.cs);
          h += P("M-90 42V48H-74V56M-52 42V50H-62V56", null, "fin2");
          const fl = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), k = 3.6, e = 0.45; return P(`M${x1} ${y1}L${x2} ${y2}`, null, "fin2") + `<path d="M${x2} ${y2}L${n1(x2 - k * Math.cos(a - e))} ${n1(y2 - k * Math.sin(a - e))}L${n1(x2 - k * Math.cos(a + e))} ${n1(y2 - k * Math.sin(a + e))}Z" class="plein"/>`; };
          h += `<g transform="translate(${ev ? 24 : 0} 0)">` + R(-104, 56, 24, 16, "dist") + R(-80, 56, 24, 16, "dist")
            + fl(-98, 72, -98, 56) + fl(-86, 56, -86, 72) + fl(-74, 72, -62, 56) + fl(-74, 56, -62, 72)
            + R(-112, 56, 8, 16, "dist" + (ev ? " on" : "")) + P("M-112 72L-104 56", null, "fin2") + P("M-56 64H-54L-52.5 60L-50 68L-47.5 60L-46 64H-44", null, "fin2") + `</g>`;
          h += P("M-74 72V78M-62 72V77", null, "fin2") + `<circle cx="-74" cy="82" r="4" class="dist"/>` + P("M-76.4 83.6L-74 79.4L-71.6 83.6Z", null, "fin2") + P("M-65 77H-59L-62 81Z", null, "fin2");
          tx.push(T(-114 + (ev ? 24 : 0), 64, p.verin || "?", "end", "ref"));
        }
        if (mv) h += tri ? P(mv > 0 ? "M22 24H46M46 24l-5 -4M46 24l-5 4" : "M46 24H22M22 24l5 -4M22 24l5 4", null, "sens") : P(mv > 0 ? "M-12 24H12M12 24l-5 -4M12 24l-5 4" : "M12 24H-12M-12 24l5 -4M-12 24l5 4", null, "sens");
        tx.push(T(-60, -62, ref, "middle", "ref"), T(-60, -50, (tri ? "tri" : "tapis") + " · moteur " + (p.moteur || "?"), "middle", "info"), T(97, 20, p.moteur || "?", "end", "ref"));
        break;
      }
      case "sonde": {
        // sonde PT100 : une résistance qui varie avec la température : le trait oblique à pied (variabilité propre à l'élément, sans
        // réglage ; une flèche voudrait dire « réglable ») et θ, la grandeur, près du pied
        h += P("M0 -30V-12", c.a) + P("M0 30V12", c.b) + R(-6, -12, 12, 24, "corps-b") + P("M-18 14H-12L12 -14", null, "fin2");
        tx.push(T(-14, 1, ref, "end", "ref"), T(4, -21, "1", "start"), T(4, 25, "2", "start"), T(-16, 22, "θ", "middle", "moyen"), T(12, 2, "PT100", "start", "info"));
        if (sim && E.temp != null) h += texte(12, 14, Math.round(E.temp) + " °C", "info", "start", ` data-tsonde="${esc(pc.id)}"`);
        break;
      }
      case "ssr": {
        // relais statique : à gauche sa sortie 1/L1 – 2/T1 (un triac), à droite son entrée A1+ A2− (une diode électroluminescente)
        const on = sim && E.alim && !E.grille;
        h += R(-32, -18, 64, 36, "corps-a" + (sim && E.grille ? " grille" : ""), ` rx="3"`);
        h += P("M-20 -30V-18", c["1"]) + P("M-20 18V30", c["2"]) + P("M20 -30V-18", c.A1) + P("M20 18V30", c.A2);
        h += P("M-20 -18V-9M-20 9V18") + P("M-27 -3H-13L-20 7ZM-27 7H-13L-20 -3Z", null, "fin2") + (on ? P("M-20 -9V9", null, "lien") : "");
        h += P("M20 -18V-6M20 6V18") + `<path d="M14 -6H26L20 6Z" class="${on ? "corps-b alim" : "corps-b"}"/>` + P("M14 6H26", null, "fin2") + P("M27 -4l5 -4M30 -1l5 -4", null, "fin2");
        tx.push(T(-36, 1, ref, "end", "ref"), T(0, -24, "SSR", "middle", "info"), T(-16, -24, "1", "start"), T(-16, 26, "2", "start"), T(24, -24, "A1+", "start"), T(24, 24, "A2−", "start"));
        break;
      }
      case "chauffage": {
        // résistance chauffante (élément chauffant, 04-01-12) : un rectangle coupé par des traits en travers du courant
        const on = sim && E.alim && !E.grille;
        h += P("M0 -30V-14", c.a) + P("M0 30V14", c.b) + R(-8, -14, 16, 28, "corps-b" + (on ? " alim" : "") + (sim && E.grille ? " grille" : ""));
        h += P("M-8 -7H8M-8 0H8M-8 7H8", null, "fin2");
        tx.push(T(-12, 1, ref, "end", "ref"), T(4, -21, "1", "start"), T(4, 25, "2", "start"), T(12, -3, Number(p.puissance) < 1 ? Math.round(p.puissance * 1000) + " W" : `${String(p.puissance).replace(".", ",")} kW`, "start", "info"), T(12, 9, on ? "chauffe" : (M.TENSIONS.find((x) => x.id === p.tension) || {}).nom || p.tension, "start", "info"));
        break;
      }
      case "regulateur": {
        // régulateur de température : afficheur de la mesure (rouge) et de la consigne (vert), voyant de la sortie ; L, N en haut ;
        // à gauche la sortie logique (+, −, vers le relais statique), à droite l'entrée de la sonde PT100 (T1, T2)
        const on = sim && E.alim && !E.grille;
        h += R(-30, -32, 80, 80, "corps-a" + (sim && E.grille ? " grille" : ""), ` rx="4"`);
        for (const b of M.bornesLocales(pc)) {
          const x = b.x * 10, y = b.y * 10;
          if (b.d === "n") { h += P(`M${x} ${y}V-32`, c[b.id]); tx.push(T(x, -24, b.n, "middle", "num")); }
          else if (b.d === "o") { h += P(`M${x} ${y}H-30`, c[b.id]); tx.push(T(-26, y, b.n, "start", "num")); }
          else { h += P(`M${x} ${y}H50`, c[b.id]); tx.push(T(46, y, b.n, "end", "num")); }
        }
        h += R(-14, -14, 44, 18, "ecran", ` rx="2"`) + R(-14, 8, 44, 12, "ecran", ` rx="2"`);
        const pv = !on ? "" : E.sonde ? String(Math.round(E.pv == null ? 0 : E.pv)) : "----";
        h += `<text x="8" y="-4.5" class="ecran-t" text-anchor="middle" dominant-baseline="central" style="fill:#ff6b6b" data-pvr="${esc(pc.id)}">${pv}</text>`;
        const manu = p.mode === "manu";   // en manuel : l'afficheur du bas donne la sortie imposée, et « MAN »
        h += `<text x="8" y="14.5" class="ecran-t" text-anchor="middle" dominant-baseline="central"${manu ? ' style="fill:#ffd43b"' : ""}>${on ? (manu ? Math.round(Number(p.man) || 0) + "%" : Math.round(Number(p.sp) || 0)) : ""}</text>`;
        if (manu) tx.push(T(46, -24, "MAN", "end", "num"));
        h += `<circle cx="-6" cy="33" r="3.2" class="led${on && E.sortie ? " on-s" : ""}" data-out="${esc(pc.id)}"/>`;
        tx.push(T(0, 33, "OUT", "start", "num"), T(-34, 6, ref, "end", "ref"), T(-34, 18, "régulateur PID", "end", "info"));
        if (!sim) tx.push(T(-30, 58, `consigne ${Math.round(Number(p.sp) || 0)} °C`, "start", "info"));
        break;
      }
      case "four": {
        // four (étuve) : la caisse, l'intérieur qui rougeoie avec la chaleur, la résistance en bas, la sonde en haut, la porte à gauche
        const temp = sim ? E.temp : Number(p.depart) || 20, ouvert = sim && !!E.porte, chauffe = sim && !!E.chauffe;
        h += R(-100, -70, 200, 140, "corps-a", ` rx="8"`) + R(-84, -54, 150, 108, "paroi-four", ` rx="3" style="fill:#e8590c;fill-opacity:${lueurFour(temp)}" data-four="${esc(pc.id)}"`);
        h += R(-84, -54, 150, 108, "", ` rx="3" fill="none" stroke="currentColor" stroke-width="1.6"`);
        h += P("M-74 40l8 -8l8 8l8 -8l8 8l8 -8l8 8l8 -8l8 8l8 -8l8 8l8 -8l8 8l8 -8l8 8l8 -8l8 8", null, chauffe ? "chauffe-r" : "fin2");
        h += P("M40 -54V-24", null, "fin2") + `<circle cx="40" cy="-20" r="4" class="plein"/>`;
        h += ouvert ? P("M-84 -54L-112 -70V60L-84 54", null, "fin2") : P("M-84 -54V54", null, "paroi");
        h += R(74, -44, 22, 40, "ecran", ` rx="2"`) + `<text x="85" y="-24" class="ecran-t" text-anchor="middle" dominant-baseline="central" style="fill:#ff6b6b;font-size:9px" data-temp="${esc(pc.id)}">${Math.round(temp)}°</text>`;
        if (String(p.sonde || "").trim()) tx.push(T(34, -34, p.sonde, "end", "ref"), T(34, -22, "sonde", "end", "info"));
        if (String(p.chauffage || "").trim()) tx.push(T(-60, 22, p.chauffage, "start", "ref"), T(-40, 22, chauffe ? "chauffe" : "résistance", "start", "info"));
        tx.push(T(-100, -78, ref, "start", "ref"), T(-60, -78, "four", "start", "info"));
        if (ouvert) tx.push(T(-100, 84, "porte ouverte : il perd sa chaleur", "start", "alerte"));
        break;
      }
      case "transmetteur": {
        // transmetteur 4-20 mA deux fils : repère d'instrument (cercle ; PT : pression, LT : niveau), + en haut, − en bas
        const on = sim && !!E.alim, code = p.mesure === "niveau" ? "LT" : p.mesure === "temperature" ? "TT" : "PT";
        h += P("M0 -30V-12", c.p) + P("M0 30V12", c.m);
        h += `<circle cx="0" cy="0" r="12" class="instr${on ? " on" : ""}"/>` + texte(0, 0.4, code, "petit");
        tx.push(T(-16, 1, ref, "end", "ref"), T(5, -21, "+", "start"), T(5, 25, "−", "start"), T(17, -5, "4-20 mA", "start", "info"));
        if (sim) h += texte(17, 8, on ? frBar(E.mA) + " mA" : E.envers ? "à l'envers" : "0 mA", "info" + (E.envers ? " alerte" : ""), "start", on ? ` data-ma="${esc(pc.id)}"` : "");
        else tx.push(T(17, 8, p.mesure === "niveau" ? "0-100 %" : p.mesure === "temperature" ? "−50…+50 °C" : `0-${String(p.etendue).replace(".", ",")} bar`, "start", "info"));
        break;
      }
      case "surpresseur": {
        // schéma de procédé (ISO 10628) : la pompe (cercle, triangle plein) et son moteur M, le refoulement vers le ballon (l'eau y
        // monte avec la pression), le manomètre, le transmetteur de pression PT sur la conduite, trois robinets
        const pm = Math.max(1, Number(p.pmax) || 6), pres = sim ? E.pres || 0 : 0, conso = sim ? E.conso || 0 : c01((Number(p.conso) || 0) / 100);
        const tourne = sim && (E.vit || 0) > 0, plein = pres > 0.05, coule = sim && conso > 0 && plein, g = geoSurpresseur(pres / pm);
        h += P("M-112 50H-94", null, "tuyau" + (tourne ? " on" : "")) + P("M-84 40V-24H-40", null, "tuyau" + (tourne ? " on" : ""));
        h += `<circle cx="-84" cy="50" r="10" class="corps-m${tourne ? " tourne" : ""}"/><path d="M-84 40L-89 48.7H-79Z" class="plein"/>`;
        h += P("M-74 48.6H-66M-74 51.4H-66") + `<circle cx="-58" cy="50" r="8" class="corps-m${tourne ? " tourne" : ""}"/>` + texte(-58, 50.6, "M", "moyen");
        // le ballon
        h += R(-37, g.y, 26, g.h, "eau", ` data-ballon="${esc(pc.id)}"`) + P("M-40 -56A16 16 0 0 1 -8 -56V-8A16 16 0 0 1 -40 -8Z", null, "paroi");
        // la conduite vers les robinets, le manomètre, le transmetteur
        h += P("M-8 -24H110", null, "tuyau" + (plein ? " on" : "")) + P("M16 -24V-43M50 -24V-45", null, "fin2");
        h += `<circle cx="16" cy="-56" r="13" class="instr"/>` + P("M8.9 -48.9L10.4 -50.4M23.1 -48.9L21.6 -50.4", null, "fin2")
          + `<path d="M16 -56L${g.ax} ${g.ay}" class="act" data-aiguille="${esc(pc.id)}"/><circle cx="16" cy="-56" r="1.8" class="plein"/>`;
        h += texte(16, -77, frBar(pres) + " bar", "moyen", "middle", ` data-prest="${esc(pc.id)}"`);
        h += `<circle cx="50" cy="-56" r="11" class="instr"/>` + texte(50, -55.6, "PT", "petit");
        if (String(p.transmetteur || "").trim()) tx.push(T(64, -57, p.transmetteur, "start", "ref"));
        // les robinets
        for (const x of [70, 90, 110]) {
          h += P(`M${x} -24V-2`, null, "tuyau" + (plein ? " on" : "")) + P(`M${x - 5} 0H${x + 5}L${x - 5} 10H${x + 5}Z`, null, "vanne") + P(`M${x} 10V16`, null, "tuyau" + (coule ? " on" : ""));
          if (coule) h += P(`M${x} 18V28`, null, "jet");
        }
        tx.push(T(90, 40, `robinets ${Math.round(conso * 100)} %`, "middle", "info"), T(-24, 20, "ballon", "middle", "info"));
        tx.push(T(-58, 66, p.moteur || "?", "middle", "ref"), T(-84, 66, "pompe", "middle", "info"), T(-112, -74, ref, "start", "ref"), T(-112, -62, "surpresseur", "start", "info"));
        if (sim && E.envers) tx.push(T(-112, 80, "la pompe tourne à l'envers", "start", "alerte"));
        break;
      }
      case "frein": {
        // frein à manque de courant : sa bobine (organe de commande, 07-15-01), reliée aux mâchoires qui serrent le tambour du moteur ;
        // bobine alimentée : les mâchoires s'écartent (desserré) ; sans courant, le ressort les serre
        const desserre = sim && E.alim && !E.grille;
        h += P("M0 -30V-8", c.a) + P("M0 30V8", c.b);
        h += R(-12, -8, 24, 16, "corps-b" + (sim && E.alim ? " alim" : "") + (sim && E.grille ? " grille" : ""));
        h += P("M12 0H20", null, "lien") + `<circle cx="31" cy="0" r="6" class="act"/>` + P(desserre ? "M20.5 -8V8M41.5 -8V8" : "M24 -8V8M38 -8V8", null, "act");
        if (sim && E.grille) h += P("M-9 -6L9 6M-9 6L9 -6", null, "barre");
        tx.push(T(-16, 1, ref, "end", "ref"), T(4, -21, "A1", "start"), T(4, 25, "A2", "start"), T(31, 16, sim ? (desserre ? "desserré" : "serré") : "frein", "middle", "info"));
        break;
      }
      case "electrovanne": {
        // bobine d'électrovanne : organe de commande (07-15-01) barré, relié à la vanne qu'il manœuvre
        h += P("M0 -30V-8", c.a) + P("M0 30V8", c.b);
        h += R(-12, -8, 24, 16, "corps-b" + (sim && E.alim ? " alim" : "") + (sim && E.grille ? " grille" : "")) + P("M-9 -7L9 7", null, "fin3");
        h += P("M12 0H33") + P("M28 -7H38L28 7H38Z", null, "act");
        if (sim && E.grille) h += P("M-9 -6L9 6M-9 6L9 -6", null, "barre");
        tx.push(T(-16, 1, ref, "end", "ref"), T(4, -21, "A1", "start"), T(4, 25, "A2", "start"));
        break;
      }
      case "cuve": {
        // schéma de procédé (ISO 10628, ISO 1219) : réservoir à l'air libre, pompe (cercle, triangle plein vers la sortie)
        // entraînée par son moteur M, vanne de sortie ; interrupteurs de niveau en repère d'instrument : LSL (bas, 20 %), LSH (haut, 80 %)
        const niv = sim ? E.niv : c01((Number(p.niveau) || 0) / 100), ge = geoCuve(niv);
        const pompe = sim && !!E.pompe, conso = sim ? E.conso || 0 : c01((Number(p.conso) || 0) / 100);
        h += R(-36, ge.y, 72, ge.h, "eau", ` data-eau="${esc(pc.id)}"`);
        h += P("M-38 -60V58H38V-60", null, "paroi");
        const instr = (r, y, on, code, nom) => {
          h += P(`M-36 ${y}H36`, null, "repere");
          if (!String(r || "").trim()) return;
          h += P(`M38 ${y}H45`, null, "fin") + `<circle cx="55" cy="${y}" r="10" class="instr${on ? " on" : ""}"/>` + texte(55, n1(y + 0.4), code, "petit", null, code.length > 3 ? ` style="font-size:6.3px"` : "");
          tx.push(T(68, y - 1, r, "start", "ref"), T(68, y + 10, nom, "start", "info"));
        };
        instr(p.haut, -33.4, sim && !!E.ch, "LSH", "niveau haut");
        instr(p.bas, 34.4, sim && !!E.cb, "LSL", "niveau bas");
        if (String(p.transmetteur || "").trim()) {   // transmetteur de niveau 4-20 mA (LT), à mi-hauteur
          h += P("M38 0H45", null, "fin") + `<circle cx="55" cy="0" r="10" class="instr"/>` + texte(55, 0.4, "LT", "petit");
          tx.push(T(68, -1, p.transmetteur, "start", "ref"), T(68, 10, "niveau 4-20 mA", "start", "info"));
        }
        h += P("M-100 40H-94", null, "tuyau" + (pompe ? " on" : "")) + P("M-84 30V-70H-22V-58", null, "tuyau" + (pompe ? " on" : ""));
        h += `<circle cx="-84" cy="40" r="10" class="corps-m${pompe ? " tourne" : ""}"/><path d="M-84 30L-89 38.7H-79Z" class="plein"/>`;
        h += P("M-74 38.6H-66M-74 41.4H-66") + `<circle cx="-58" cy="40" r="8" class="corps-m${pompe ? " tourne" : ""}"/>` + texte(-58, 40.6, "M", "moyen");
        if (pompe) h += P("M-22 -56V-38", null, "jet");
        const sort = sim && conso > 0 && niv > 0.001;
        h += P("M0 58V77", null, "tuyau" + (sort ? " on" : "")) + P("M-5 62H5L-5 72H5Z", null, "vanne");
        if (sort) h += P("M0 78V86", null, "jet");
        if (sim && E.deborde) h += P("M-40 -58q-7 9 -6 28M40 -58q7 9 6 28", null, "jet");
        h += texte(0, -46, Math.round(niv * 100) + " %", "moyen", "middle", ` data-nivt="${esc(pc.id)}"`);
        tx.push(T(-58, 56, p.moteur || "?", "middle", "ref"), T(-84, 56, "pompe", "middle", "info"));
        tx.push(T(9, 67, "sortie " + Math.round(conso * 100) + " %", "start", "info"), T(4, -73, ref, "start", "ref"));
        if (sim && E.deborde) tx.push(T(44, -66, "déborde !", "start", "alerte"));
        else if (sim && E.vide) tx.push(T(0, 46, "vide", "middle", "alerte"));
        break;
      }
      case "barriere": {
        // vue de dessus : la voie, les deux boucles de détection, le fût (moteur M, fins de course) et la lisse rayée qui traverse
        // la voie (levée, on la voit raccourcie) ; les voitures roulent de gauche à droite
        const pos = sim ? E.pos : 0, gb = geoBarriere(pos), mv = sim && Math.abs(E.vit || 0) * 1000 > 0.02 ? Math.sign(E.vit) : 0;
        h += R(-152, -20, 318, 46, "route") + P("M-152 -20H166M-152 26H166", null, "fin2") + P("M-6 -18V24", null, "arret");
        const boucle = (x0, x1, r, on, nom) => {
          h += R(x0, -14, x1 - x0, 34, "boucle" + (on ? " on" : ""), ` rx="4"`);
          if (String(r || "").trim()) tx.push(T((x0 + x1) / 2, 35, r, "middle", "ref"), T((x0 + x1) / 2, 46, nom, "middle", "info"));
        };
        boucle(-60, -10, p.amont, sim && !!E.ca, "amont");
        boucle(4, 54, p.aval, sim && !!E.cv, "aval");
        // voitures (5 au plus), coupées au bout de la voie
        h += `<clipPath id="voie-${esc(pc.id)}"><rect x="-152" y="-30" width="318" height="70"/></clipPath><g clip-path="url(#voie-${esc(pc.id)})" data-voies="${esc(pc.id)}">`;
        const V = sim ? E.voitures || [] : [], K = sim ? E.chocV || [] : [];
        for (let j = 0; j < 5; j++) h += `<g data-voiture="${j}" transform="${geoVoiture(V[j] != null ? V[j] : -3)}"${V[j] == null ? ' style="display:none"' : ""}>`
          + R(-40, -8, 40, 22, "voiture" + (K[j] ? " ko" : ""), ` rx="5"`) + R(-14, -5, 8, 16, "vitre", ` rx="2"`) + R(-36, -5, 5, 16, "vitre", ` rx="1.5"`) + `</g>`;
        h += `</g>`;
        // le fût, le moteur et les fins de course de la lisse
        h += R(-12, -46, 24, 24, "corps-po" + (mv ? " roule" : ""), ` rx="3"`) + `<circle cx="-26" cy="-34" r="7" class="corps-m${mv ? " tourne" : ""}"/>` + texte(-26, -33.6, "M", "petit") + P("M-19 -34H-12");
        const fdc = (y, r, on, nom) => { if (!String(r || "").trim()) return; h += R(16, y, 13, 9, "po-fdc" + (on ? " on" : ""), ` rx="2"`); tx.push(T(32, y + 4.5, r, "start", "ref"), T(48, y + 4.5, nom, "start", "info")); };
        fdc(-47, p.haut, sim && !!E.ch, "levée"); fdc(-35, p.bas, sim && !!E.cb, "baissée");
        h += `<path d="M0 -22V${gb.y}" class="lisse-f" data-lisse="${esc(pc.id)}"/><path d="M0 -22V${gb.y}" class="lisse" data-lisse="${esc(pc.id)}"/><circle cx="0" cy="-22" r="3" class="plein"/>`;
        if (mv) h += P(mv > 0 ? "M-40 -50V-62M-40 -62l-4 5M-40 -62l4 5" : "M-40 -62V-50M-40 -50l-4 -5M-40 -50l4 -5", null, "sens");
        tx.push(T(-150, -62, ref, "start", "ref"), T(-150, -50, "barrière · moteur " + (p.moteur || "?"), "start", "info"), T(-26, -48, p.moteur || "?", "middle", "ref"));
        if (sim) { const n = E.passees || 0; tx.push(T(164, 35, `${n} voiture${n > 1 ? "s" : ""} passée${n > 1 ? "s" : ""}`, "end", "info")); }
        if (sim && E.surVoiture) tx.push(T(164, 47, "la lisse touche la voiture !", "end", "alerte"));
        else if (sim && E.chocs) tx.push(T(164, 47, `choc${E.chocs > 1 ? "s" : ""} : ${E.chocs}`, "end", "alerte"));
        if (sim && E.butee) tx.push(T(-48, -14, "en butée !", "end", "alerte"));
        break;
      }
      case "montecharge": {
        // vue de face : la gaine, les deux paliers (étage 1 en bas, étage 2 en haut, comme au labo), le treuil (moteur M) et son câble, la cabine et sa porte ;
        // les capteurs sur la paroi de droite : niveau bas et haut à 4 % des bouts, ralentissements à 15 %
        const pos = sim ? E.pos : p.depart === "haut" ? 1 : 0, gc = geoCabine(pos), mv = sim && Math.abs(E.vit || 0) * 1000 > 0.02 ? Math.sign(E.vit) : 0;
        const ferme = sim ? !!E.porte : true;
        let hach = ""; for (let x = -110; x <= 36; x += 12) hach += `M${x} 88l-6 6`;
        h += P(hach, null, "fin") + P("M-112 88H36", null, "rail") + P("M-30 -92V88M30 -92V88", null, "paroi");
        h += R(-112, -12, 82, 6, "dalle") + P("M-112 -12H-30", null, "fin2");
        tx.push(T(-110, 80, "étage 1", "start", "info"), T(-110, -20, "étage 2", "start", "info"));
        // treuil
        h += P("M-18 -92H18", null, "fin2") + `<circle cx="0" cy="-100" r="8" class="corps-m${mv ? " tourne" : ""}"/>` + texte(0, -99.6, "M", "petit");
        const fr = String(p.frein || "").trim();   // le frein du treuil : deux mâchoires, serrées sur le moteur (ou écartées, desserré)
        if (fr) { const ds = sim && E.frein === "desserre"; h += P(ds ? "M-13 -107V-93M13 -107V-93" : "M-9.5 -107V-93M9.5 -107V-93", null, "act"); tx.push(T(-16, -100, fr, "end", "ref")); }
        h += `<path d="${gc.cable}" class="cable" data-cable="${esc(pc.id)}"/>`;
        // cabine (dessinée en bas, déplacée)
        h += `<g data-cabine="${esc(pc.id)}" transform="${gc.t}">` + R(-26, 44, 52, 44, "corps-po" + (mv ? " roule" : ""), ` rx="2"`) + R(-6, 66, 18, 16, "caisse", ` rx="1.5"`)
          + (ferme ? P("M-26 46V86", null, "porte") : P("M-26 46V54", null, "porte") + P("M-26 56V86", null, "porte-o")) + R(-31, 44, 6, 6, "po-fdc" + (sim && E.cp ? " on" : ""), ` rx="1"`)
          + R(26, 84, 5, 4, "came") + `</g>`;
        const capt = (y, r, on, nom, xn) => { if (!String(r || "").trim()) return; h += R(33, y - 4, 10, 8, "po-fdc" + (on ? " on" : ""), ` rx="2"`); tx.push(T(46, y, r, "start", "ref"), T(xn || 64.5, y, nom, "start", "info")); };
        const labo = !!(String(p.porte1 || "").trim() || String(p.porte2 || "").trim());
        if (labo) {   // le monte-charge du labo : les surcourses au-delà des étages, les deux portes palières, le contact S12, la machinerie
          capt(-28, p.surhaut, sim && !!E.csh, "surcourse", 70); capt(-8, p.haut, sim && !!E.ch, "étage 2", 70); capt(84, p.bas, sim && !!E.cb, "étage 1", 70); capt(96, p.surbas, sim && !!E.csb, "surcourse", 70);
          const po = sim ? E.porteOuverte || 0 : 0, dp = (k) => `porte ${k} ${po === k ? "ouverte" : "fermée"}`;
          tx.push(T(-110, 30, dp(1, p.porte1), "start", po === 1 ? "alerte" : "info"), T(-110, -30, dp(2, p.porte2), "start", po === 2 ? "alerte" : "info"));
          if (String(p.verrou1 || "").trim()) tx.push(T(-110, 42, `${p.verrou1} ${sim && E.cv1 ? "actionné" : "au repos"}`, "start", "info"));
          if (String(p.machinerie || "").trim()) tx.push(T(46, -50, `${p.machinerie} : machinerie ${sim && E.machOuverte ? "ouverte" : "fermée"}`, "start", sim && E.machOuverte ? "alerte" : "info"));
        } else { capt(-8, p.haut, sim && !!E.ch, "en haut"); capt(4, p.ralhaut, sim && !!E.crh, "ralentir"); capt(72, p.ralbas, sim && !!E.crb, "ralentir"); capt(84, p.bas, sim && !!E.cb, "en bas"); }
        if (mv) h += P(mv > 0 ? "M-40 -60V-76M-40 -76l-4 5M-40 -76l4 5" : "M-40 -76V-60M-40 -60l-4 -5M-40 -60l4 -5", null, "sens");
        tx.push(T(-110, -100, ref, "start", "ref"), T(-110, -88, "monte-charge", "start", "info"), T(String(p.frein || "").trim() ? 17 : 12, -100, p.moteur || "?", "start", "ref"));
        if (!labo) tx.push(T(-110, 36, `porte ${p.porte ? p.porte + " " : ""}${ferme ? "fermée" : "ouverte"}`, "start", ferme ? "info" : "alerte"));
        if (sim && E.danger) tx.push(T(-110, 48, "porte ouverte en marche !", "start", "alerte"));
        if (sim && E.glisse) tx.push(T(-110, 60, "la cabine glisse !", "start", "alerte"));
        else if (sim && E.contreFrein) tx.push(T(-110, 60, "le treuil force contre le frein !", "start", "alerte"));
        if (sim && E.butee) tx.push(T(40, E.butee > 0 ? -60 : 98, "en butée !", "start", "alerte"));
        break;
      }
      case "station": {
        // schéma de procédé : la bâche (comme la cuve), quatre électrodes de niveau (détection par résistivité : l'eau qui touche
        // le bout d'une électrode ferme le circuit) à 10, 30, 70 et 90 %, trois pompes P1 (0,75 kW), P2 et P3 (0,37 kW)
        const niv = sim ? E.niv : c01((Number(p.niveau) || 0) / 100), ge = geoCuve(niv);
        const PO_ = sim ? E.pompes || [] : [], conso = sim ? E.conso || 0 : c01((Number(p.conso) || 0) / 100), cn = sim ? E.cn || [] : [];
        h += R(-36, ge.y, 72, ge.h, "eau", ` data-eau="${esc(pc.id)}"`);
        h += P("M-38 -60V58H38V-60", null, "paroi") + P("M8 -60H36", null, "fin2");
        [["tbas", 0.1, "LSLL", "très bas"], ["bas", 0.3, "LSL", "bas"], ["haut", 0.7, "LSH", "haut"], ["thaut", 0.9, "LSHH", "très haut"]].forEach(([k, L, code, nom], j) => {
          const y = n1(57 - 113 * L), r = p[k], on = sim && !!cn[j], xe = 12 + 7 * j;
          h += P(`M-36 ${y}H36`, null, "repere");
          if (!String(r || "").trim()) return;
          h += P(`M${xe} -60V${y}`, null, "electrode" + (on ? " on" : "")) + `<circle cx="${xe}" cy="${y}" r="1.8" class="plein"/>`;
          h += P(`M38 ${y}H45`, null, "fin") + `<circle cx="55" cy="${y}" r="10" class="instr${on ? " on" : ""}"/>` + texte(55, n1(y + 0.4), code, "petit", null, code.length > 3 ? ` style="font-size:6.3px"` : "");
          tx.push(T(68, y - 1, r, "start", "ref"), T(68, y + 9, nom, "start", "info"));
        });
        // les trois pompes, empilées : moteur M au-dessus, aspiration à gauche, refoulement vers le collecteur (x = −60)
        const Y = [56, 14, -28], marche = PO_.some(Boolean);
        h += P("M-120 70V-28", null, "tuyau") + P("M-60 56V-72H-30V-58", null, "tuyau" + (marche ? " on" : ""));
        Y.forEach((y, k) => {
          const mr = p["pompe" + (k + 1)], on = !!PO_[k];
          if (!String(mr || "").trim()) { h += P(`M-120 ${y}H-112`, null, "fin2"); return; }
          h += P(`M-120 ${y}H-93`, null, "tuyau" + (on ? " on" : "")) + P(`M-75 ${y}H-60`, null, "tuyau" + (on ? " on" : ""));
          h += `<circle cx="-84" cy="${y}" r="9" class="corps-m${on ? " tourne" : ""}"/><path d="M-75 ${y}L-82.8 ${y - 4.5}V${y + 4.5}Z" class="plein"/>`;
          h += P(`M-84 ${y - 9}V${y - 10}`) + `<circle cx="-84" cy="${y - 17}" r="7" class="corps-m${on ? " tourne" : ""}"/>` + texte(-84, n1(y - 16.6), "M", "petit");
          tx.push(T(-93, y - 17, mr, "end", "ref"), T(-73.5, y - 8.5, "P" + (k + 1), "start", "info"));
        });
        tx.push(T(-120, 79, "aspiration", "middle", "info"));
        if (marche) h += P("M-30 -56V-38", null, "jet");
        const sort = sim && conso > 0 && niv > 0.001;
        h += P("M0 58V77", null, "tuyau" + (sort ? " on" : "")) + P("M-5 62H5L-5 72H5Z", null, "vanne");
        if (sort) h += P("M0 78V86", null, "jet");
        if (sim && E.deborde) h += P("M-40 -58q-7 9 -6 28M40 -58q7 9 6 28", null, "jet");
        h += texte(-14, -33, Math.round(niv * 100) + " %", "moyen", "middle", ` data-nivt="${esc(pc.id)}"`);   // entre deux repères de niveau
        tx.push(T(9, 67, "sortie " + Math.round(conso * 100) + " %", "start", "info"), T(-24, -82, ref, "start", "ref"), T(-24, -71, "station de pompage", "start", "info"));
        if (sim && E.deborde) tx.push(T(44, -70, "déborde !", "start", "alerte"));
        else if (sim && E.vide) tx.push(T(0, 46, "vide", "middle", "alerte"));
        break;
      }
      case "avertisseur": {
        // avertisseur sonore (08-10-05) : le corps traversé par le conducteur, le pavillon qui s'évase ; il sonne : des ondes
        const on = sim && E.alim && !E.grille;
        h += P("M0 -30V-9", c.a) + P("M0 30V9", c.b) + R(-5, -9, 10, 18, "corps-b" + (on ? " alim" : "") + (sim && E.grille ? " grille" : "")) + P("M0 -9V9");
        h += P("M5 -5L21 -13V13L5 5Z", null, "corps-b" + (on ? " alim" : ""));
        if (on) h += P("M26 -8a12 12 0 0 1 0 16M31 -12a18 18 0 0 1 0 24", null, "son");
        if (sim && E.grille) h += P("M-4 -7L4 7M-4 7L4 -7", null, "barre");
        tx.push(T(-9, 1, ref, "end", "ref"), T(4, -21, "X1", "start"), T(4, 25, "X2", "start"));
        if (sim && on) tx.push(T(-9, 13, "sonne", "end", "alerte"));
        break;
      }
      case "bruleur": {
        // brûleur (pas de symbole normalisé) : sa boîte, le ventilateur (prébalayage) et la flamme ; L, N : la commande ; SERV, DEF :
        // les sorties de sa boîte de contrôle (la phase quand la flamme brûle, ou quand il s'est mis en sécurité)
        const fl = sim && !!E.flamme, def = sim && !!E.defaut, pre = sim && E.alim && !fl && !def;
        h += P("M0 -40V-24", c.L) + P("M0 40V24", c.N) + P("M50 -10H40", c.SERV) + P("M50 10H40", c.DEF);
        h += R(-26, -24, 66, 48, "corps-a" + (def || (sim && E.grille) ? " grille" : ""), ` rx="4"`);
        h += `<circle cx="-11" cy="2" r="8" class="corps-b${pre || fl ? " alim" : ""}"/>` + P("M-11 -6V10M-19 2H-3M-16.6 -3.6L-5.4 7.6M-16.6 7.6L-5.4 -3.6", null, "fin2");
        h += `<path d="M14 13c-8-3-9-12-3-19c0 5 4 7 5 4c1-4-1-7 2-11c2 6 8 9 8 16c0 6-5 10-12 10z" class="flamme${fl ? " on" : ""}"/>`;
        if (pre && E.prog > 0) h += anneau(30, -14, E.prog);
        tx.push(T(-4, -30, "L", "end"), T(-4, 34, "N", "end"), T(43, -16, "SERV", "start"), T(43, 4, "DEF", "start"));
        cote(-30, couche ? -6 : -12, "end", [[ref, "ref"], ["brûleur", "info"], [sim ? (def ? "en sécurité" : fl ? "flamme" : pre ? "prébalayage" : "éteint") : `prébal. ${frN(p.prevent, 0)} s`, def ? "alerte" : "info"]]);
        break;
      }
      case "afficheur": {
        // afficheur de tableau : l'écran (la mesure), l'unité, les deux relais de seuil (voyants R1, R2) ; L, N en haut ; l'entrée en bas
        // (4-20 mA : +24V et mA ; PT100 : T1 et T2) ; les relais à droite (11-14, 21-24)
        const on = sim && E.alim && !E.grille, pt = p.entree === "pt100", dec = Math.max(0, Math.min(3, Math.round(Number(p.dec) || 0)));
        h += R(-42, -32, 84, 76, "corps-a" + (sim && E.grille ? " grille" : ""), ` rx="4"`);
        for (const b of M.bornesLocales(pc)) {
          const x = b.x * 10, y = b.y * 10;
          if (b.d === "n") h += P(`M${x} ${y}V-32`, c[b.id]);
          else if (b.d === "s") h += P(`M${x} ${y}V44`, c[b.id]);
          else h += P(`M${x} ${y}H42`, c[b.id]);
        }
        h += R(-34, -26, 60, 22, "ecran", ` rx="2"`);
        const v = !on ? "" : E.err ? "Err" : E.val == null ? "----" : Number(E.val).toFixed(dec).replace(".", ",");
        h += `<text x="-4" y="-14.6" class="ecran-t" text-anchor="middle" dominant-baseline="central"${on && E.err ? ' style="fill:#ff6b6b"' : ""} data-aff="${esc(pc.id)}">${esc(v)}</text>`;
        h += texte(-4, 3, p.unite || "", "moyen", "middle");
        const fct = (f, s) => (f === "haut" ? "≥ " + frN(s) : f === "bas" ? "≤ " + frN(s) : "—");
        h += `<circle cx="-30" cy="14" r="3.2" class="led${on && E.r1 ? " on-s" : ""}"/><circle cx="-30" cy="25" r="3.2" class="led${on && E.r2 ? " on-s" : ""}"/>`;
        tx.push(T(-24, 14, "R1 " + fct(p.f1, p.s1), "start", "num"), T(-24, 25, "R2 " + fct(p.f2, p.s2), "start", "num"));
        tx.push(T(-14, -36, "L", "end"), T(14, -36, "N", "start"), T(38, -20, "11", "end"), T(38, 0, "14", "end"), T(38, 20, "21", "end"), T(38, 40, "24", "end"));
        tx.push(T(-30, 38, pt ? "T1" : "+24V", "middle"), T(-10, 38, pt ? "T2" : "mA", "middle"));
        cote(-46, couche ? -2 : -8, "end", [[ref, "ref"], ["afficheur", "info"], [pt ? "PT100" : `${frN(p.min)}-${frN(p.max)} ${p.unite || ""}`, "info"]]);
        break;
      }
      case "alim24": {   // alimentation 24 V continu : un carré coupé en diagonale, ~ en haut (L, N), = en bas (+, −)
        const on = sim && E.alim && !E.grille;
        h += P("M-20 -30V-20", c.L) + P("M20 -30V-20", c.N) + P("M-20 30V20", c.P) + P("M20 30V20", c.M);
        h += R(-30, -20, 60, 40, "corps-v" + (sim && E.grille ? " grille" : ""), ` rx="2"`) + P("M-30 20L30 -20", null, "fin");
        h += P("M-24 -9q3 -4 6 0t6 0", null, "fin2") + P("M10 8H22M10 12H22", null, "fin2");
        if (on) h += `<circle cx="22" cy="-12" r="2.6" class="fin2" style="fill:#2f9e44"/>`;
        tx.push(T(-34, 1, ref, "end", "ref"), T(-16, -24, "L", "start", "petit"), T(24, -24, "N", "start", "petit"), T(-16, 25, "+", "start", "petit"), T(24, 25, "−", "start", "petit"), T(0, 30, "24 V =", "middle", "info"));
        break;
      }
      case "rm4": {   // relais de contrôle de niveau : A1-A2 (alimentation) ; témoins U (sous tension) et R (relais collé) ; le sélecteur
        // de fonction, la sensibilité, l'électrode lue ; son contact inverseur 15 (commun, en bas), 18 (travail) et 16 (repos), en haut
        const on = sim && E.alim && !E.grille, rel = sim && E.rel, inv = sim ? !!E.inverse : p.fonction === "remplissage";
        const kOhm = sim ? E.sensib : Math.max(5, Math.min(100, Number(p.sensib) || 10)), EL = { bb: "NBB", bh: "NBH", rb: "NRB", ri: "NRI", rh: "NRH" };
        h += P("M-30 -30V-20", c.A1) + P("M-30 30V20", c.A2) + P("M20 -30V-20", c["18"]) + P("M40 -30V-20", c["16"]) + P("M30 30V20", c["15"]);
        h += R(-66, -20, 112, 40, "corps-v" + (sim && E.grille ? " grille" : ""), ` rx="3"`);
        h += `<circle cx="-58" cy="-10" r="2.6" class="fin2" style="fill:${on ? "#2f9e44" : "none"}"/><circle cx="-58" cy="0" r="2.6" class="fin2" style="fill:${rel ? "#f59f00" : "none"}"/>`;
        h += P("M30 20V8", null, "fin2") + P(rel ? "M30 8L19 -7" : "M30 8L41 -7", null, "fin2") + P("M20 -9V-20M40 -9V-20", null, "fin2");
        tx.push(T(-64, -27, ref, "start", "ref"), T(-27, -25, "A1", "start", "petit"), T(-27, 25, "A2", "start", "petit"), T(17, -25, "18", "end", "petit"), T(37, -25, "16", "end", "petit"), T(33, 25, "15", "start", "petit"),
          T(-53, -10, "U", "start", "petit"), T(-53, 0, "R", "start", "petit"),
          T(-40, -10, inv ? "▼ rempl." : "▲ vidange", "start", "petit"), T(-40, 0, kOhm + " kΩ", "start", "petit"),
          T(-62, 11, "élec. " + (EL[p.electrode] || "?"), "start", "petit"));
        break;
      }
      case "spbe": {
        // la station de pompage du labo (SPBE-C), schéma de procédé : le puits en bas ; P1 remonte son eau au bassin de reprise ; P2
        // et P3 la montent au réservoir (le château d'eau) par le clapet C4 ; V1, V2 (la consommation) et V3 (la vidange du bassin) la
        // rendent au puits ; le trop-plein du réservoir déverse dans le bassin ; électrodes NBB, NBH (bassin), NRB, NRI, NRH (réservoir)
        const f = (k, d0) => c01((p[k] == null || p[k] === "" ? d0 : Number(p[k]) || 0) / 100);
        const N = { puits: sim ? c01(E.puits) : f("puits", 80), bassin: sim ? c01(E.bassin) : f("bassin", 0), res: sim ? c01(E.res) : f("reservoir", 0) };
        const PO_ = sim ? E.pompes || [] : [], V = sim ? [E.v1, E.v2, E.v3] : [p.v1 === "ouverte", p.v2 === "ouverte", p.v3 === "ouverte"];
        const G = { puits: [-166, 56, 126, 44, -100, 82], bassin: [-110, -66, 80, 92, -88, -20], res: [70, -66, 80, 92, 128, -20] };
        for (const [k, [x, y, w, hh, xt, yt]] of Object.entries(G)) {
          h += R(x + 1, n1(y + hh - N[k] * hh), w - 2, n1(N[k] * hh), "eau", ` data-spb="${esc(pc.id)}" data-cuve="${k}" data-y0="${y}" data-hh="${hh}"`);
          h += P(`M${x} ${y}V${y + hh}H${x + w}V${y}`, null, "paroi");
          h += texte(xt, yt, Math.round(N[k] * 100) + " %", "moyen", "middle", ` data-spbt="${esc(pc.id)}" data-cuve="${k}"`);
        }
        tx.push(T(-110, -74, "bassin", "start", "info"), T(70, -74, "réservoir", "start", "info"), T(-103, 106, "puits d'exhaure", "middle", "info"));
        // les électrodes, depuis le haut de la cuve ; bleues quand l'eau les touche
        [["bb", "NBB", -36, 0.2, -1], ["bh", "NBH", -43, 0.8, -1], ["rb", "NRB", 76, 0.2, 1], ["ri", "NRI", 83, 0.5, 1], ["rh", "NRH", 90, 0.8, 1]].forEach(([k, nom, x, L, sens]) => {
          const ye = n1(26 - L * 92), mouille = N[k[0] === "b" ? "bassin" : "res"] >= L;
          h += P(`M${x} -66V${ye}`, null, "electrode" + (mouille ? " on" : "")) + `<circle cx="${x}" cy="${ye}" r="1.8" class="plein"/>`;
          tx.push(T(x + 3 * sens, ye, nom, sens > 0 ? "start" : "end", "petit"));
        });
        const pompe = (x, y, k) => {   // la pompe (le triangle montre le refoulement, vers le haut), son moteur à droite
          const on = !!PO_[k];
          h += `<circle cx="${x}" cy="${y}" r="8" class="corps-m${on ? " tourne" : ""}"/><path d="M${x} ${y - 8}L${x - 6} ${y + 4}H${x + 6}Z" class="plein"/>`;
          h += P(`M${x + 8} ${y}H${x + 11}`) + `<circle cx="${x + 17}" cy="${y}" r="6" class="corps-m${on ? " tourne" : ""}"/>` + texte(x + 17, n1(y + 0.4), "M", "petit");
          tx.push(T(x + 17, y - 13, "P" + (k + 1), "middle", "info"), T(x + 17, y + 13, p["pompe" + (k + 1)] || "", "middle", "petit"));
        };
        // P1 : aspire au fond du puits, refoule dans le bassin (par le côté, en haut)
        const on1 = !!PO_[0], on23 = !!(PO_[1] || PO_[2]);
        h += P("M-150 92V38", null, "tuyau" + (on1 ? " on" : "")) + P("M-150 22V-58H-110", null, "tuyau" + (on1 ? " on" : ""));
        pompe(-150, 30, 0);
        if (on1) h += P("M-109 -58q9 2 12 14", null, "jet");
        // P2, P3 : aspirent au bas du bassin, refoulent ensemble vers le réservoir par le clapet C4 (il entre par le côté, en haut)
        h += P("M-30 22H30V12M-6 22V12", null, "tuyau" + (on23 ? " on" : ""));
        h += P("M-6 -4V-84H30V-4", null, "tuyau" + (on23 ? " on" : "")) + P("M30 -84H160V-58H150", null, "tuyau" + (on23 ? " on" : ""));
        pompe(-6, 4, 1); pompe(30, 4, 2);
        h += `<circle cx="56" cy="-84" r="5" class="corps-v"/>` + P("M53 -88L59 -80", null, "fin2");   // le clapet anti-siphonnage C4
        tx.push(T(56, -95, "C4", "middle", "petit"));   // une fuite du clapet ne se voit pas : on la devine (le réservoir baisse à l'arrêt)
        if (on23) h += P("M149 -58q-9 2 -12 14", null, "jet");
        h += P("M70 -60H-30", null, "repere");   // le trop-plein du réservoir vers le bassin
        // V3 sous le bassin, V1 et V2 sous le réservoir : retour au puits
        const vanne = (x, y, k) => { const o = !!V[k]; h += P(`M${x - 5} ${y - 5}H${x + 5}L${x - 5} ${y + 5}H${x + 5}Z`, null, "vanne" + (o ? " on" : "")); tx.push(T(x + 8, y, "V" + (k + 1), "start", "petit")); };
        const retour = V[0] || V[1] || V[2];
        h += P("M-70 26V46H125V26M95 26V46M-58 46V56", null, "tuyau" + (retour ? " on" : ""));
        vanne(95, 36, 0); vanne(125, 36, 1); vanne(-70, 36, 2);
        if (retour) h += P("M-58 57V66", null, "jet");
        tx.push(T(-168, -98, ref, "start", "ref"), T(-124, -98, "station de pompage SPBE-C", "start", "info"));
        if (sim && E.deborde) tx.push(T(-70, -86, "déborde !", "middle", "alerte"));
        if (sim && (E.aSec || []).some(Boolean)) tx.push(T(-150, 48, "à sec !", "end", "alerte"));
        if (sim && E.envers) tx.push(T(12, 34, "à l'envers", "middle", "alerte"));
        break;
      }
      case "salle": {
        // la salle de spectacle 3SA (en coupe) : l'extraction M1 sur le toit (PV : un jet d'air, GV : deux), le soufflage M2 et les
        // résistances du chauffage à gauche, les luminaires au plafond, la scène et le public, le thermomètre ; à droite, le pupitre
        // opérateur (Magelis) : ce que l'automate a calculé (%MW200) et les réglages qu'il lui écrit
        const nb = (k, d0) => (p[k] == null || p[k] === "" ? d0 : Number(p[k]) || 0);
        const temp = sim ? E.temp : nb("depart", 19), pub = sim ? E.public || 0 : nb("public", 0), vit = sim ? E.vitesse : "arret";
        const souf = sim && !!E.souffle, chauf = sim && E.chauffe > 0, lum = sim ? E.lampes || 0 : 0;
        h += P("M-150 -80V96H96V-80Z", null, "paroi") + P("M-150 -80H96", null, "paroi");
        // l'extraction : la gaine sur le toit, le ventilateur, l'air qui sort
        h += P("M-112 -80V-102M-88 -80V-102", null, "paroi") + `<circle cx="-100" cy="-91" r="8" class="corps-m${vit !== "arret" ? " tourne" : ""}"/>` + texte(-100, -90.6, "M", "petit");
        if (vit !== "arret") h += P("M-104 -104V-116", null, "jet") + (vit === "gv" ? P("M-96 -104V-120M-108 -104V-118", null, "jet") : "");
        tx.push(T(-84, -92, "extraction " + (p.extraction || "") + (vit === "gv" ? " · GV" : vit === "pv" ? " · PV" : ""), "start", "info"));
        // le soufflage : le ventilateur dehors, la gaine, les résistances dans la gaine, l'air poussé dans la salle (chaud quand elles chauffent)
        h += `<circle cx="-166" cy="-30" r="8" class="corps-m${souf ? " tourne" : ""}"/>` + texte(-166, -29.6, "M", "petit") + P("M-158 -36H-150M-158 -24H-150", null, "paroi");
        h += P("M-144 -40l4 3l-4 3l4 3l-4 3l4 3l-4 3l4 3l-4 3", null, chauf ? "chauffe-r" : "fin2");
        if (souf) h += `<path d="M-136 -30H-100" class="jet"${chauf ? ` style="stroke:#e8590c"` : ""}/>` + `<path d="M-136 -22H-112" class="jet"${chauf ? ` style="stroke:#e8590c"` : ""}/>`;
        tx.push(T(-166, -16, p.soufflage || "", "middle", "info"), T(-154, -46, "soufflage", "end", "info"), T(-140, -50, (p.chauffage || "").replace(/,/g, ", "), "start", "info"));
        if (sim && E.sansAir) tx.push(T(-140, -62, "résistances sans air !", "start", "alerte"));
        // les luminaires au plafond (leur lumière suit leur gradateur) ; l'éclairement de la salle ; le BAES au-dessus de la sortie
        const NL = Math.max(2, Math.min(4, String(p.eclairage || "").split(/[,;\s]+/).filter(Boolean).length)), lumN = sim && Array.isArray(E.lumN) ? E.lumN : [];
        for (let k = 0; k < NL; k++) {
          const x = -90 + (120 / (NL - 1)) * k, f = sim ? (lumN.length ? Number(lumN[k]) || 0 : lum > k ? 1 : 0) : 0, on = f > 0.02;
          if (on) h += `<circle cx="${n1(x)}" cy="-70" r="14" class="halo" style="fill:#ffd43b;opacity:${n1(0.25 + 0.75 * f)}"/>`;
          h += P(`M${n1(x)} -80V-74`) + `<circle cx="${n1(x)}" cy="-70" r="4.5" class="${on ? "plein" : ""}"${on ? ` style="fill:#fab005"` : ""}/>`;
        }
        if (sim && E.lux != null) tx.push(T(-140, 44, `éclairement ${Math.round(E.lux)} lx`, "start", "info"));
        if (p.baes) { const lit = sim && (E.baes || []).some((x) => x.secours); h += R(-39, -48, 18, 9, "corps-v", ` rx="1"` + (lit ? ` style="fill:#69db7c"` : "")); tx.push(T(-30, -55, p.baes, "middle", "petit")); }
        // la scène, le public (une tête pour 10 spectateurs)
        h += R(40, 70, 56, 26, "corps-po") + P("M40 -28V70M44 -28V70", null, "fin2");
        tx.push(T(68, 83, "scène", "middle", "info"));
        const tetes = Math.round(Math.max(0, Math.min(200, pub)) / 10);
        for (let k = 0; k < 20; k++) { const x = -140 + 16 * (k % 10), y = k < 10 ? 72 : 86; h += k < tetes ? `<circle cx="${x}" cy="${y}" r="4" class="plein"/>` + P(`M${x - 5} ${y + 9}A5 5 0 0 1 ${x + 5} ${y + 9}`) : P(`M${x - 5} ${y + 6}H${x + 5}`, null, "fin"); }
        tx.push(T(-140, 58, pub ? pub + " spectateurs" : "salle vide", "start", "info"));
        // le thermomètre de la salle (la vraie température)
        const g = geoThermo(temp);
        h += R(66, -70, 8, 60, "", ` rx="4" fill="none"`) + R(67, g.y, 6, g.h, "", ` style="fill:#e03131;stroke:none" data-salh="${esc(pc.id)}"`) + `<circle cx="70" cy="-4" r="6" style="fill:#e03131"/>`;
        h += texte(60, -40, frT(temp), "moyen", "end", ` data-salt="${esc(pc.id)}"`);
        tx.push(T(60, -54, "dans la salle", "end", "info"), T(92, -92, "dehors " + frT(sim ? E.ext : nb("exterieur", 15)), "end", "info"));
        // le pupitre opérateur : la température vue par l'automate, les réglages
        const cons = sim ? E.consigne : nb("consigne", 21), ec = sim ? E.ecart : nb("ecart", 1), hy = sim ? E.hyst : nb("hyst", 0.5);
        h += R(108, -100, 66, 74, "corps-a", ` rx="4"`) + R(113, -95, 56, 64, "ecran", ` rx="2"`);
        const ligne = (y, t, attr) => `<text x="117" y="${y}" class="ecran-t" text-anchor="start" dominant-baseline="central" style="fill:#69db7c;stroke:none;font-size:9px"${attr || ""}>${esc(t)}</text>`;
        const MSG = ["Préparation", "Allumage", "Bande-annonce", "Début", "Spectacle", "Entracte", "Fin", "Hors spect."], simu = sim && E.apiActif && E.mode === 1;
        h += ligne(-85, "θ " + (sim ? (E.apiActif && E.tLue != null ? frT(E.tLue) : "—") : "…"), sim ? ` data-salp="${esc(pc.id)}"` : "") + ligne(-70, "C  " + frBar(cons) + " °C")
          + (simu ? ligne(-55, "SIMULATION") + ligne(-40, MSG[E.message] || "") : ligne(-55, "PV/GV ±" + frBar(ec)) + ligne(-40, "hyst " + frBar(hy)));
        tx.push(T(141, -108, "pupitre (Magelis)", "middle", "info"));
        tx.push(T(-180, -112, ref, "start", "ref"), T(-150, -112, "Ciné 3S (salle de spectacle)", "start", "info"));
        break;
      }
      case "teletrans": {   // télétransmetteur d'alarmes : une boîte, l'antenne ; L, N en haut ; DI1 à DI4 et COM en bas, un témoin par entrée
        const on = sim && E.alim, ent = (sim && E.entrees) || [];
        h += P("M-40 -30V-22", c.L) + P("M-20 -30V-22", c.N);
        ["DI1", "DI2", "DI3", "DI4", "COM"].forEach((id, k) => { h += P(`M${-40 + 20 * k} 30V22`, c[id]); });
        h += R(-56, -22, 112, 44, "corps-v", ` rx="3"`);
        h += P("M44 -10V-19M40 -19L44 -14L48 -19", null, "fin2") + P("M49 -17Q51.5 -15 49 -13M51.5 -19Q55 -15 51.5 -11", null, "fin");
        for (let k = 0; k < 4; k++) h += `<circle cx="${-40 + 20 * k}" cy="7" r="2.6" class="fin2" style="fill:${sim && ent[k] ? "#e03131" : "none"}"/>`;
        if (sim && E.ko) h += P("M-50 18L50 2", null, "barre");
        tx.push(T(-60, 1, ref, "end", "ref"), T(-40, -15, "L", "middle", "petit"), T(-20, -15, "N", "middle", "petit"), T(0, -3, on ? (E.alarmes || 0) + " alarme" + ((E.alarmes || 0) > 1 ? "s" : "") + " par SMS" : "télétransmission", "middle", "info"));
        ["DI1", "DI2", "DI3", "DI4", "COM"].forEach((id, k) => tx.push(T(-40 + 20 * k, 17, id, "middle", "petit")));
        break;
      }
      case "pompedos": {   // pompe doseuse : le boîtier, la pompe (cercle et triangle vers le refoulement) ; L, N en haut, IMP et COM à droite
        const on = sim && E.alim;
        h += P("M0 -30V-20", c.L) + P("M0 30V20", c.N) + P("M40 -10H30", c.I1) + P("M40 10H30", c.I2);
        h += R(-24, -20, 54, 40, "corps-v", ` rx="3"`);
        h += `<circle cx="-10" cy="0" r="9" class="corps-v"/>` + `<path d="M-10 -9L-16.5 4.5H-3.5Z" class="plein"${on ? ` style="fill:#1971c2"` : ""}/>`;
        if (sim && E.ko) h += P("M24 -14L36 14", null, "barre");
        tx.push(T(-28, 1, ref, "end", "ref"), T(-10, 14, frN(p.dose, 2) + " mL", "middle", "petit"), T(4, -24, "L", "start"), T(4, 26, "N", "start"), T(28, -10, "IMP", "end", "petit"), T(28, 10, "COM", "end", "petit"));
        if (sim) tx.push(T(-28, 13, (E.coups || 0) + " coup" + ((E.coups || 0) > 1 ? "s" : ""), "end", "info"));
        break;
      }
      case "silo": {
        // le silo et sa drêche, la vis d'extraction et son moteur M, le capteur de rotation, la goulotte et sa vanne guillotine (le vérin
        // et ses fins de course), la remorque ; les capteurs, avec leur repère
        const id = esc(pc.id), g = geoSilo(sim ? E.niv : (Number(p.stock) || 0) / 100, sim ? E.r : 0, sim ? E.tour : 0, sim ? E.charge : 0);
        const tourneV = sim && E.tourne, rm = sim ? !!E.remorque : true, Rf = (sim && E.refs) || {};
        tx.push(T(-136, -80, ref, "start", "ref"), T(-136, -68, "silo à drêche", "start", "info"));
        h += `<clipPath id="si-${id}"><path d="M-120 -60V10L-92 36H-78L-50 10V-60Z"/></clipPath>`;
        h += `<g clip-path="url(#si-${id})"><rect x="-122" y="${g.y}" width="74" height="${n1(42 - g.y)}" style="fill:#a47148;opacity:.8" data-silon="${id}"/></g>`;
        h += P("M-120 -60V10L-92 36H-78L-50 10V-60Z", null, "paroi");
        if (sim) h += `<text x="-85" y="-48" class="sy-t info" text-anchor="middle" dominant-baseline="central" data-silot="${id}">${Math.round((E.niv || 0) * 100)} %</text>`;
        else tx.push(T(-85, -48, Math.round(Number(p.stock) || 0) + " %", "middle", "info"));
        // la vis d'extraction : le tube, l'hélice (elle avance quand la vis tourne), le moteur
        h += `<clipPath id="sv-${id}"><rect x="-100" y="37" width="152" height="12"/></clipPath>`;
        let hel = ""; for (let x = -108; x <= 56; x += 12) hel += `M${x} 48L${x + 6} 38`;
        h += `<g clip-path="url(#sv-${id})"><path d="${hel}" class="fin2" transform="translate(${g.dx} 0)" data-silovis="${id}"/></g>`;
        h += R(-100, 36, 154, 14, "paroi", ` rx="2" fill="none"`) + P("M-106 43H-100", null, "fin2");
        h += `<circle cx="-114" cy="43" r="8" class="corps-m${tourneV ? " roule" : ""}"/>`;
        tx.push(T(-114, 43.5, "M", "middle", "petit"), T(-125, 43.5, p.vis || "?", "end", "ref"));
        if (sim && E.force) tx.push(T(-24, 58, "la vis force !", "middle", "alerte"));
        // le capteur de rotation, sur l'arbre de la vis
        h += R(-108, 52, 8, 7, "po-fdc" + (sim && Rf.r && E.tour - Math.floor(E.tour) < 0.5 ? " on" : ""), ` rx="1"`);
        if (p.rotation) tx.push(T(-104, 66, p.rotation, "middle", "petit"));
        // la drêche en bas du silo : le capteur sur le cône
        h += R(-60, 2, 8, 7, "po-fdc" + (sim && E.niv >= 0.1 ? " on" : ""), ` rx="1"`); if (p.bas) tx.push(T(-48, 6, p.bas, "start", "petit"));
        // la goulotte, la vanne guillotine et son vérin (repère au-dessus), ses fins de course : « fermée » côté goulotte, « ouverte » au bout du vérin
        h += R(40, 50, 16, 14, "paroi", ` fill="none"`);
        h += `<rect x="${g.vx}" y="56" width="16" height="4" class="corps-po" data-silov="${id}"/>`;
        h += R(76, 53, 26, 10, "verin") + P("M58 58H76", null, "tige");
        tx.push(T(89, 46, p.vanne || "?", "middle", "ref"));
        h += R(60, 63, 7, 6, "po-fdc" + (sim && E.r <= 0.04 ? " on" : ""), ` rx="1"`) + R(104, 55, 7, 6, "po-fdc" + (sim && E.r >= 0.96 ? " on" : ""), ` rx="1"`);
        if (p.fermee) tx.push(T(70, 66.5, p.fermee, "start", "petit")); if (p.ouverte) tx.push(T(114, 58.5, p.ouverte, "start", "petit"));
        // la remorque, sous la goulotte, et son détecteur ; par terre, la drêche tombée
        if (sim && E.sol) h += `<path d="M30 102Q48 90 66 102Z" style="fill:#a47148;opacity:.85"/>`;
        if (rm) {
          h += R(10, 78, 76, 14, "corps-po", ` rx="2" fill="none"`) + `<rect x="11" y="${g.ry}" width="74" height="${g.rh}" style="fill:#a47148;opacity:.8" data-silor="${id}"/>`;
          h += `<circle cx="24" cy="95" r="4" class="roue"/><circle cx="72" cy="95" r="4" class="roue"/>`;
        } else h += R(10, 78, 76, 14, "fin", ` rx="2" fill="none" stroke-dasharray="4 3"`);
        h += R(-2, 81, 7, 6, "po-fdc" + (sim && rm ? " on" : ""), ` rx="1"`);
        if (p.remorque) tx.push(T(-5, 84.5, p.remorque, "end", "petit"));
        if (sim) h += `<text x="48" y="106" class="sy-t info" text-anchor="middle" dominant-baseline="central" data-siloc="${id}">${rm ? "remorque " + Math.round(E.charge || 0) + " kg" : "pas de remorque"}</text>`;
        else tx.push(T(48, 106, "remorque", "middle", "info"));
        if (sim) h += `<text x="-136" y="74" class="sy-t info" text-anchor="start" dominant-baseline="central" data-silotr="${id}">${E.tours || 0} tours de vis</text>`;
        break;
      }
      case "injection": {
        // schéma de procédé : l'arrivée d'eau, le compteur (FQ) sur la conduite, le point d'injection, la pompe doseuse posée sur son
        // bidon de produit, la tour de ruissellement et son bassin ; les mesures (débit, eau passée, produit, dosage)
        const id = esc(pc.id), q = sim ? E.debit || 0 : Number(p.debit) || 0, coule = sim && q > 0, b = sim ? E.bidon : Number(p.bidon) || 0, gb = geoInjection(b);
        tx.push(T(-136, -76, ref, "start", "ref"), T(-136, -64, "injection de produit", "start", "info"));
        h += P("M-136 -40H76V-66H98", null, "tuyau" + (coule ? " on" : "")) + P("M10 -6V-40", null, "tuyau fin2" + (sim && E.coups ? " on" : ""));
        tx.push(T(-134, -50, "eau", "start", "petit"));
        // le compteur d'eau sur la conduite
        h += `<circle cx="-60" cy="-40" r="10" class="instr${sim && E.cptOn ? " on" : ""}"/>`;
        tx.push(T(-60, -40, "FQ", "middle", "petit"), T(-60, -22, p.compteur || "?", "middle", "ref"));
        // la pompe doseuse sur son bidon, le produit
        h += `<circle cx="10" cy="4" r="9" class="corps-m"/><path d="M10 -5L4 8H16Z" class="plein"${sim && E.pompeOn ? ` style="fill:#1971c2"` : ""}/>`;
        h += R(-8, 18, 36, 42, "paroi", ` rx="3"`) + `<rect x="-7" y="${gb.y}" width="34" height="${gb.h}" style="fill:#fab005;opacity:.75" data-injb="${id}"/>`;
        for (const m of (sim && E.marques) || []) { const y = n1(59 - 0.4 * Math.max(0, Math.min(100, m.seuil))); h += P(`M-14 ${y}H-2`, null, "electrode"); tx.push(T(-16, y, m.ref, "end", "petit")); }
        tx.push(T(-4, 4, p.pompe || "?", "end", "ref"));
        if (sim) h += `<text x="10" y="68" class="sy-t info" text-anchor="middle" dominant-baseline="central" data-injbt="${id}">bidon ${Math.round(b)} %</text>`;
        else tx.push(T(10, 68, "bidon " + Math.round(b) + " %", "middle", "info"));
        // la tour de ruissellement et son bassin
        h += R(80, -60, 44, 100, "paroi", ` rx="2"`) + P("M98 -66V-60M92 -52V30M102 -52V30M112 -52V30", null, coule ? "jet" : "fin");
        h += R(72, 40, 60, 18, "eau", ` rx="2"`) + R(72, 40, 60, 18, "paroi", ` rx="2" fill="none"`);
        tx.push(T(102, 72, "tour de ruissellement", "middle", "petit"));
        // les mesures
        const nf3 = (x, d) => String((Math.round((Number(x) || 0) * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d)).replace(".", ",");
        tx.push(T(-136, 10, "débit " + nf3(q, 1) + " m³/h", "start", "info"));
        if (sim) {
          h += `<text x="-136" y="22" class="sy-t info" text-anchor="start" dominant-baseline="central" data-injv="${id}">eau ${nf3(E.vol, 3)} m³</text>`;
          h += `<text x="-136" y="34" class="sy-t info" text-anchor="start" dominant-baseline="central" data-injp="${id}">produit ${nf3(E.prod, 1)} mL</text>`;
          h += `<text x="-136" y="46" class="sy-t info" text-anchor="start" dominant-baseline="central" data-injd="${id}">dosage ${E.dosage == null ? "—" : nf3(E.dosage, 1) + " mL/m³"}</text>`;
        }
        tx.push(T(-136, 58, "cible " + nf3(p.cible, 1) + " mL/m³", "start", "info"));
        if (sim && E.sec) tx.push(T(10, 80, "bidon vide !", "middle", "alerte"));
        break;
      }
      case "chaudiere": {
        // schéma de procédé : le corps de la chaudière (le foyer et les tubes de fumée dans l'eau), le brûleur et sa flamme, le tube de
        // niveau, le manomètre, les mesures (PT, LT, TE), la sortie de vapeur vers l'usine, la soupape de sécurité, la pompe alimentaire
        // et son moteur M, la vanne de purge
        const pr = sim ? E.pres || 0 : Math.max(0, Number(p.depart) || 0), niv = sim ? E.niv : c01((Number(p.niveau) || 0) / 100), g = geoChaudiere(niv, pr);
        const fl = sim && !!E.flamme, pompe = sim && !!E.pompe, conso = sim ? E.conso || 0 : c01((Number(p.conso) || 0) / 100), coule = sim && conso > 0 && pr > 0.05;
        const id = esc(pc.id);
        h += `<clipPath id="ch-${id}"><rect x="-70" y="-34" width="150" height="68" rx="34"/></clipPath>`;
        h += `<rect x="-70" y="-34" width="150" height="68" rx="34" class="vapeur-f"/>`;
        h += `<g clip-path="url(#ch-${id})"><rect x="-70" y="${g.y}" width="150" height="${g.h}" class="eau" data-chn="${id}"/></g>`;
        h += `<rect x="-70" y="-34" width="150" height="68" rx="34" class="paroi" fill="none"/>`;
        h += R(-64, 10, 74, 16, "foyer", ` rx="8"`) + `<path d="M-64 18c14-12 34-10 52-1c-18 9-38 12-52 1z" class="flamme${fl ? " on" : ""}" data-flch="${id}"/>`;
        for (const x of [24, 36, 48, 60]) h += `<circle cx="${x}" cy="12" r="3" class="tube"/>`;
        // le brûleur, devant le foyer
        h += R(-108, 6, 34, 24, "corps-po" + (fl ? " roule" : ""), ` rx="3"`) + `<circle cx="-96" cy="18" r="6" class="corps-b"/>` + P("M-74 18H-64", null, "fin2");
        if (String(p.bruleur || "").trim()) tx.push(T(-108, -6, p.bruleur, "start", "ref"), T(-108, 40, fl ? "flamme" : sim && E.brDefaut ? "en sécurité !" : sim && E.prevent ? "prébalayage" : "brûleur", "start", sim && E.brDefaut ? "alerte" : "info"));
        // le tube de niveau (glace), ses repères 0 et 100 %, les électrodes des interrupteurs de niveau (en simulation)
        h += P("M70 -24H96M78 12H96", null, "tuyau") + R(96, -30, 8, 46, "glace") + `<rect x="97" y="${g.yv}" width="6" height="${g.hv}" class="eau" data-chv="${id}"/>`;
        h += P("M104 12h5M104 -24h5", null, "fin");
        tx.push(T(111, 12, "0", "start", "petit"), T(111, -24, "100 %", "start", "petit"));
        let yl = 11;   // les repères, du plus bas au plus haut : jamais l'un sur l'autre, ni sur le tuyau du bas
        for (const mq of sim ? (E.marques || []).filter((x) => x.g === "niveau").sort((a, b) => a.seuil - b.seuil) : []) {
          const y = n1(12 - 36 * c01(mq.seuil / 100)); yl = n1(Math.min(yl - 6, y));
          h += P(`M92.5 ${y}H96`, null, "electrode" + (mq.on ? " on" : ""));
          tx.push(T(91, yl, mq.ref, "end", "petit"));
        }
        if (String(p.tniveau || "").trim()) { h += P("M104 -6H115", null, "fin") + `<circle cx="124" cy="-6" r="9" class="instr"/>` + texte(124, -5.6, "LT", "petit"); tx.push(T(124, 8, p.tniveau, "middle", "ref")); }
        // le manomètre, la mesure de pression (PT) et de température (TE)
        h += P("M-40 -32V-47", null, "fin2") + `<circle cx="-40" cy="-58" r="11" class="instr"/><path d="M-40 -58L${g.ax} ${g.ay}" class="act" data-aigch="${id}"/><circle cx="-40" cy="-58" r="1.8" class="plein"/>`;
        h += texte(-40, -77, frBar(pr) + " bar", "moyen", "middle", ` data-pch="${id}"`);
        if (String(p.tpression || "").trim()) { h += P("M-6 -34V-49", null, "fin2") + `<circle cx="-6" cy="-58" r="9" class="instr"/>` + texte(-6, -57.6, "PT", "petit"); tx.push(T(-6, -73, p.tpression, "middle", "ref")); }
        if (String(p.sonde || "").trim()) { h += P("M18 -33V-49", null, "fin2") + `<circle cx="18" cy="-58" r="9" class="instr"/>` + texte(18, -57.6, "TE", "petit"); tx.push(T(18, -73, p.sonde, "middle", "ref")); }
        // la vapeur vers l'usine, la soupape de sécurité
        h += P("M44 -34V-74H138", null, "tuyau" + (coule ? " vap" : "")) + P("M84 -80V-68L96 -80V-68Z", null, "vanne") + (coule ? P("M140 -74H148", null, "jet vap") : "");
        tx.push(T(140, -64, `vapeur ${Math.round(conso * 100)} %`, "end", "info"));
        h += P("M64 -28V-44", null, "fin2") + P("M58 -44H70L64 -52Z", null, "vanne") + P("M64 -52l-4 -2l8 -3l-8 -3l8 -3l-4 -2", null, "fin2");
        if (sim && E.soupape) h += P("M64 -66V-88", null, "jet vap");
        tx.push(T(72, -52, sim && E.soupape ? "la soupape souffle !" : `soupape ${frN(p.soupape)} bar`, "start", sim && E.soupape ? "alerte" : "petit"));
        // la pompe alimentaire (eau de la bâche) et son moteur, la purge
        h += P("M140 60H120", null, "tuyau" + (pompe ? " on" : "")) + P("M110 50V44H34V34", null, "tuyau" + (pompe ? " on" : ""));
        h += `<circle cx="110" cy="60" r="10" class="corps-m${pompe ? " tourne" : ""}"/><path d="M110 50L105.3 58.6H114.7Z" class="plein"/>`;
        h += P("M110 70V74") + `<circle cx="110" cy="82" r="8" class="corps-m${pompe ? " tourne" : ""}"/>` + texte(110, 82.6, "M", "moyen");
        tx.push(T(132, 82, p.pompe || "—", "start", p.pompe ? "ref" : "info"), T(132, 70, "pompe", "start", "info"), T(140, 52, "bâche", "end", "petit"));
        h += P("M-20 34V50", null, "tuyau" + (sim && E.purge ? " on" : "")) + P("M-26 50H-14L-26 60H-14Z", null, "vanne") + (sim && E.purge ? P("M-20 62V80", null, "jet") : "");
        tx.push(T(-10, 56, sim && E.purge ? "purge ouverte" : "purge", "start", sim && E.purge ? "alerte" : "petit"));
        // les mesures, les alertes
        h += texte(100, 28, Math.round(niv * 100) + " %", "moyen", "middle", ` data-nch="${id}"`) + texte(18, -84, sim ? Math.round(E.temp || 0) + " °C" : "", "petit", "middle", ` data-tch="${id}"`);
        tx.push(T(-140, -86, ref, "start", "ref"), T(-114, -86.5, "chaudière", "start", "info"));
        if (sim && E.asec) tx.push(T(-60, 48, "elle chauffe sans eau !", "start", "alerte"));
        else if (sim && E.noye) tx.push(T(-60, 48, "trop d'eau : primage !", "start", "alerte"));
        if (sim && E.envers) tx.push(T(80, 96, "la pompe tourne à l'envers", "end", "alerte"));
        break;
      }
      case "harmotris": {
        // le banc Harmotris : sous le coffret, les trois lampes halogènes (leur lumière suit leur gradateur) ; les deux ventilateurs ;
        // le thermomètre du coffret (le thermostat de surveillance coupe à son seuil) ; l'afficheur du neutre ; la porte et son contact
        const nb = (k, d0) => (p[k] == null || p[k] === "" ? d0 : Number(p[k]) || 0), temp = sim ? E.temp : nb("ambiante", 25);
        h += R(-176, -116, 352, 232, "corps-a", ` rx="6"`) + P("M-176 -84H176", null, "fin");
        tx.push(T(-168, -100, ref, "start", "ref"), T(-140, -100, "banc Harmotris : lampes, ventilation, porte", "start", "info"));
        const halos = sim && E.halos ? E.halos : String(p.halogenes || "").split(/[,;\s]+/).filter(Boolean).map((r) => ({ ref: r, on: false, f: 0 }));
        halos.slice(0, 3).forEach((q, k) => {
          const x = -130 + 50 * k, on = sim && q.on && q.f > 0.02;
          if (on) h += `<circle cx="${x}" cy="-44" r="20" class="halo" style="fill:#ffd43b;opacity:${n1(0.25 + 0.75 * q.f)}"/>`;
          h += `<circle cx="${x}" cy="-44" r="9" class="corps-v"${on ? ` style="fill:#ffe066"` : ""}/>` + P(`M${x - 6.4} -50.4L${x + 6.4} -37.6M${x - 6.4} -37.6L${x + 6.4} -50.4`) + P(`M${x} -84V-53`);
          tx.push(T(x, -20, q.ref, "middle", "info"), T(x, -9, sim ? (on ? Math.round(q.f * 100) + " %" : "éteinte") : "500 W", "middle", "info"));
        });
        const vents = sim && E.vents ? E.vents : String(p.ventilateurs || "").split(/[,;\s]+/).filter(Boolean).map((r) => ({ ref: r, on: false }));
        vents.slice(0, 2).forEach((q, k) => {
          const x = 34 + 44 * k, on = sim && q.on;
          h += `<circle cx="${x}" cy="-46" r="14" class="corps-m${on ? " tourne" : ""}"/>` + P(`M${x - 9} -46H${x + 9}M${x} -55V-37`, null, "fin2");
          tx.push(T(x, -24, q.ref, "middle", "info"));
        });
        tx.push(T(56, -72, "ventilation" + (sim && vents.length ? (vents.every((q) => q.on) ? " en marche" : vents.some((q) => q.on) ? "" : " arrêtée") : ""), "middle", "info"), T(-105, -72, "lampes", "middle", "info"));
        // le thermomètre du coffret (0 à 80 °C) et le seuil du thermostat
        const g = geoHarmo(temp), seuil = sim && E.th && E.th[0] ? E.th[0].seuil : 60, ys = n1(60 - 110 * c01(seuil / 80));
        h += R(146, -50, 10, 110, "", ` rx="5" fill="none"`) + R(147.5, g.y, 7, g.h, "", ` style="fill:#e03131;stroke:none" data-hah="${esc(pc.id)}"`) + `<circle cx="151" cy="64" r="7" style="fill:#e03131"/>`;
        h += P(`M140 ${ys}H162`, null, "fin2");
        h += texte(136, -32, frT(temp), "moyen", "end", ` data-hat="${esc(pc.id)}"`);
        tx.push(T(136, -46, "coffret", "end", "info"), T(136, Math.max(-22, ys), (sim && E.th && E.th[0] ? E.th[0].ref + " " : "") + frN(seuil, 0) + " °C", "end", "info"));
        // l'afficheur du neutre : son courant, sa température
        h += R(-160, 4, 112, 44, "corps-a", ` rx="3"`) + R(-154, 10, 100, 32, "ecran", ` rx="2"`);
        const lig = (y, t, attr) => `<text x="-148" y="${y}" class="ecran-t" text-anchor="start" dominant-baseline="central" style="fill:#69db7c;stroke:none;font-size:9px"${attr || ""}>${esc(t)}</text>`;
        h += lig(19, "IN " + (sim ? frBar(E.iN) + " A" : "—"), sim ? ` data-han="${esc(pc.id)}"` : "") + lig(33, "θN " + (sim ? frT(E.tN) : "—"), sim ? ` data-hatn="${esc(pc.id)}"` : "");
        tx.push(T(-104, 58, "neutre (" + (p.neutre || "—") + ")", "middle", "info"));
        // la porte du coffret et son contact
        const ouv = sim && !!E.porte;
        h += P("M10 100H90", null, "paroi") + (ouv ? P("M10 100L58 70", null, "paroi") : P("M10 96H90", null, "fin2"));
        tx.push(T(50, 84, ouv ? "porte ouverte" : "porte fermée", "middle", ouv ? "alerte" : "info"), T(96, 98, p.porte || "", "start", "info"));
        if (sim && E.chaleur != null) tx.push(T(2, 100, "lampes : " + Math.round(E.chaleur) + " W de chaleur", "end", "info"));
        break;
      }
      case "potentiometre": {
        h += P("M-20 -20H12V-16", c["1"]) + P("M-20 20H12V16", c["3"]) + P("M-20 0H3", c["2"]);
        h += R(6, -16, 12, 32, "corps-b") + `<path d="M0 -4.2L6.5 0L0 4.2Z" class="act plein"/>`;
        tx.push(T(-15, -26, "1", "middle"), T(-15, -6, "2", "middle"), T(-15, 26, "3", "middle"));
        tx.push(T(22, -5, ref, "start", "ref"));
        tx.push(T(22, 9, Math.round(sim ? (E.pos || 0) * 100 : Number(p.pos) || 0) + " %", "start", "info"));
        break;
      }
      default: h += R(-8, -8, 16, 16);
    }
    return { corps: h, textes: tx };
  }
  /* anneau de progression d'une temporisation */
  function anneau(x, y, prog) {
    const r = 5.5, L = 2 * Math.PI * r, v = Math.max(0, Math.min(1, prog || 0));
    return `<circle cx="${x}" cy="${y}" r="${r}" class="anneau-f"/><circle cx="${x}" cy="${y}" r="${r}" class="anneau" style="stroke-dasharray:${n1(L * v)} ${n1(L)}" transform="rotate(-90 ${x} ${y})"/>`;
  }

  /* icônes simplifiées des parties opératives (le vrai dessin est trop large pour la palette) */
  const ICONES = {
    chariot: `<svg viewBox="-36 -22 72 44" class="sy" aria-hidden="true" focusable="false"><path d="M-33 13H33" class="rail"/><rect x="-34" y="-2" width="4" height="15" class="butee"/><rect x="30" y="-2" width="4" height="15" class="butee"/><rect x="-30" y="-18" width="9" height="6" class="po-fdc"/><rect x="21" y="-18" width="9" height="6" class="po-fdc"/><path d="M-12 -3L-10 -6H10L12 -3Z" class="came"/><rect x="-14" y="-3" width="28" height="11" rx="2" class="corps-po"/><circle cx="-7" cy="10" r="3" class="roue"/><circle cx="7" cy="10" r="3" class="roue"/><path d="M-8 -12H8M8 -12l-3 -2.5M8 -12l-3 2.5" class="sens"/></svg>`,
    tapis: `<svg viewBox="-36 -22 72 44" class="sy" aria-hidden="true" focusable="false"><path d="M-27 2H27A3 3 0 0 1 27 8H-27A3 3 0 0 1 -27 2Z" class="bande"/><rect x="-18" y="-6" width="9" height="8" rx="1" class="caisse"/><rect x="4" y="-6" width="9" height="8" rx="1" class="caisse"/><rect x="-2" y="-19" width="6" height="5" rx="1" class="po-fdc"/><path d="M1 -14V-7" class="faisceau"/><path d="M-22 16L-26 8M22 16L26 8M-32 16H32" class="fin"/></svg>`,
    tri: `<svg viewBox="-36 -22 72 44" class="sy" aria-hidden="true" focusable="false"><path d="M-30 -6H14A3 3 0 0 1 14 0H-30A3 3 0 0 1 -30 -6Z" class="bande"/><rect x="-20" y="-13" width="8" height="7" rx="1" class="caisse"/><rect x="0" y="-13" width="8" height="7" rx="1" class="caisse"/><path d="M17 1L24 9" class="volet"/><path d="M12 12V20H22V12M26 12V20H34V12" class="paroi"/><rect x="-30" y="8" width="18" height="7" class="verin"/><path d="M-28 11.5H-6" class="tige"/></svg>`,
    cuve: `<svg viewBox="-34 -24 68 48" class="sy" aria-hidden="true" focusable="false"><rect x="-13" y="-1" width="26" height="20" class="eau"/><path d="M-14 -20V20H14V-20" class="paroi"/><path d="M-13 -10H13M-13 10H13" class="repere"/><path d="M-27 9V-23H-6V-19" class="tuyau"/><circle cx="-27" cy="14" r="5" class="corps-m"/><path d="M-27 9L-29.6 13.4H-24.4Z" class="plein"/><circle cx="21" cy="-10" r="4" class="instr"/><circle cx="21" cy="10" r="4" class="instr"/></svg>`
  };
  Object.assign(ICONES, {
    barriere: `<svg viewBox="-36 -22 72 44" class="sy" aria-hidden="true" focusable="false"><rect x="-34" y="-4" width="68" height="20" class="route"/><rect x="-26" y="0" width="16" height="11" rx="3" class="voiture"/><rect x="2" y="-17" width="9" height="9" rx="2" class="corps-po"/><path d="M6.5 -8V16" class="lisse-f"/><path d="M6.5 -8V16" class="lisse"/></svg>`,
    montecharge: `<svg viewBox="-36 -22 72 44" class="sy" aria-hidden="true" focusable="false"><path d="M-12 -18V20M12 -18V20" class="paroi"/><path d="M-30 4H-12M-30 20H12" class="fin2"/><path d="M0 -18V-6" class="cable"/><rect x="-10" y="-6" width="20" height="16" rx="1.5" class="corps-po"/><circle cx="0" cy="-18" r="3.5" class="corps-m"/></svg>`,
    station: `<svg viewBox="-36 -24 72 48" class="sy" aria-hidden="true" focusable="false"><rect x="-1" y="0" width="26" height="19" class="eau"/><path d="M-2 -20V20H26V-20" class="paroi"/><path d="M14 -20V6M20 -20V-8" class="electrode"/><circle cx="-24" cy="12" r="5" class="corps-m"/><circle cx="-24" cy="-2" r="5" class="corps-m"/><circle cx="-24" cy="-16" r="5" class="corps-m"/><path d="M-19 12H-12V-23H6V-20M-19 -2H-12M-19 -16H-12" class="tuyau"/></svg>`,
    chaudiere: `<svg viewBox="-36 -24 72 48" class="sy" aria-hidden="true" focusable="false"><path d="M-26 3H20V5A11 11 0 0 1 9 16H-15A11 11 0 0 1 -26 5Z" class="eau"/><rect x="-26" y="-10" width="46" height="26" rx="11" class="paroi"/><path d="M-23 9C-19 4 -13 6 -7 9C-13 12 -19 14 -23 9Z" style="fill:#fd7e14;stroke:#e8590c;stroke-width:.8"/><rect x="-34" y="4" width="8" height="10" rx="1" class="corps-po"/><path d="M10 -10V-19H33" class="tuyau"/><path d="M-8 -10V-13" class="fin2"/><circle cx="-8" cy="-17" r="5" class="instr"/><path d="M-8 -17L-5 -20" class="fin2"/></svg>`
  });
  /* l'icône d'un symbole pour la palette (repère du symbole, sans texte) */
  function icone(type, p, opt) {
    if (ICONES[type]) return ICONES[type];
    const pc = { id: "ic", type, x: 0, y: 0, rot: 0, ref: "", p: p || {} };
    const T0 = M.TYPES[type]; if (!T0) return "";
    const b = M.boiteLocale(pc), m = 4;
    const x0 = b[0] * 10 - m, y0 = b[1] * 10 - m - (type === "reseau" ? 6 : 0), w = (b[2] - b[0]) * 10 + 2 * m, h = (b[3] - b[1]) * 10 + 2 * m + (type === "reseau" ? 6 : 0);
    const d = dessiner(pc, null, opt || {});
    const lab = type === "alim" ? `<text x="${(p || {}).pot === "PE" ? 12 : 0}" y="${(p || {}).pot === "PE" ? -2 : -1}" class="sy-t pot" text-anchor="${(p || {}).pot === "PE" ? "start" : "middle"}" dominant-baseline="central" style="fill:${COUL_POT[(p || {}).pot] || "currentColor"}">${NOM_POT[(p || {}).pot] || ""}</text>` : type === "reseau" ? ["L1", "L2", "L3", "N", "PE"].map((id, i) => `<text x="${20 * i}" y="2" class="sy-t pot" text-anchor="middle" dominant-baseline="central">${id}</text>`).join("") : (type === "moteur" || type === "moteur6") ? `<text x="0" y="8" class="sy-t gros" text-anchor="middle" dominant-baseline="central">M</text>`
      : type === "thermostat" ? `<text x="12" y="1" class="sy-t moyen" text-anchor="start" dominant-baseline="central">θ</text>` : "";
    return `<svg viewBox="${x0} ${y0} ${w} ${h}" class="sy" aria-hidden="true" focusable="false">${d.corps}${lab}</svg>`;
  }

  /* ---------- un schéma entier, au repos (sans simulation) : un SVG autonome, avec ses styles ----------
     pour les images faites hors de l'atelier (la page « En direct » de l'espace professeur, qui les montre comme des
     images) ; les exports de l'atelier utilisent les mêmes styles (CSS_FEUILLE). */
  const CSS_FEUILLE = `:root{--p-l1:#e03131;--p-l2:#e8590c;--p-l3:#9c36b5;--p-n:#1c7ed6;--p-pe:#2f9e44;--p-plus:#e03131}
.sy{stroke:#15202b;color:#15202b;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.sy .lien{stroke-dasharray:3.2 2.6;stroke-width:1.05}.sy .fin{stroke-width:.8;stroke:#77838f}
.sy .act.plein,.sy .plein{fill:#15202b}.sy .act.boite{stroke-width:1.2}
.sy .corps-b,.sy .corps-v,.sy .corps-f,.sy .corps-m,.sy .corps-tr,.sy .corps-t,.sy .pot-boite{fill:#fff}.sy .corps-b.plein{fill:#15202b}
.sy-t{font-family:Consolas,"DejaVu Sans Mono",monospace;font-size:8.5px;fill:#44525f;stroke:#fff;stroke-width:3px;paint-order:stroke;stroke-linejoin:round}
.sy-t.ref{font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:11.5px;fill:#15202b}.sy-t.info{fill:#77838f}
.sy-t.nu{stroke:none}.sy-t.pot{font-weight:700;font-size:10.5px;fill:#15202b}.sy-t.gros{font-family:Arial,sans-serif;font-weight:700;font-size:17px;fill:#15202b}
.sy-t.moyen{font-family:Arial,sans-serif;font-size:10.5px;fill:#15202b}.sy-t.petit{font-family:Arial,sans-serif;font-size:7.5px;font-weight:700;fill:#15202b;stroke:none}
.fil{stroke:#15202b;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round}.jonction{fill:#15202b}
.sy .corps-a{fill:#fff}.sy .led{fill:#fff;stroke:#77838f;stroke-width:.8}.sy .ecran{fill:#17261c}.ecran-t{fill:#69db7c;font-family:Consolas,monospace;font-size:11px;font-weight:700}.sy .fin2{stroke-width:1.1}
.sy .rail{stroke-width:2.6}.sy .butee{fill:#f1f3f5}.sy .po-fdc,.sy .galet,.sy .roue,.sy .vanne,.sy .flotteur{fill:#fff}.sy .came{fill:#77838f}.sy .corps-po{fill:#e7f0ff}
.sy .fin3{stroke-width:1.1}.sy .instr{fill:#fff}.sy .bande{fill:#f1f3f5}.sy .bande-m{stroke:#77838f;stroke-width:1.2;stroke-dasharray:3 9}.sy .caisse{fill:#e2bf86;stroke:#7a5a2a}.sy .faisceau{stroke:#77838f;stroke-width:1;stroke-dasharray:2 3}.sy .paroi{stroke-width:2.6}.sy .volet{stroke-width:3}.sy .verin,.sy .dist{fill:#fff;stroke-width:1.2}.sy .dist.on{fill:#ffd43b}.sy .tige{stroke-width:2.4}.sy .marque{stroke:#77838f;stroke-width:1.4}.sy .marque.on{stroke:#2b8a3e;stroke-width:2.4}.sy .eau{fill:#a5d8ff;stroke:none}.sy .repere{stroke:#77838f;stroke-width:.9;stroke-dasharray:4 3}.sy .tuyau{stroke:#77838f;stroke-width:3.4;stroke-linecap:butt}.sy .jet{stroke:none}
.sy .flamme{fill:none;stroke:#77838f;stroke-width:1;stroke-dasharray:2 2}.sy .foyer,.sy .tube{fill:#f1f3f5;stroke-width:1.1}.sy .glace,.sy .flotteur-s{fill:#fff;stroke-width:1.2}.sy .vapeur-f{fill:#f1f3f5;stroke:none}.sy .electrode{stroke:#77838f;stroke-width:1.6}
.ca{font-family:Arial,Helvetica,sans-serif;fill:#15202b}.ca-l{stroke:#15202b;stroke-width:1;fill:none}`;
  const echap = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // où s'écrit un texte (une fois le symbole tourné, il reste à l'endroit) ; dec : son décalage, quand il a dû céder la place (ranger)
  function poseTexte(t, r, dec) {
    const [x, y] = M.rotP(t.x, t.y, r);
    let a = t.a, base = "central", dy = 0;
    if (r % 2 === 1 && a !== "middle") { a = "middle"; base = y < 0 ? "auto" : "hanging"; dy = y < 0 ? -2 : 2; }
    else if (r === 2 && a !== "middle") a = a === "end" ? "start" : "end";
    const d = dec ? dec(t) : null;
    return { x: n1(x + (d ? d.dx : 0)), y: n1(y + dy + (d ? d.dy : 0)), a: (d && d.a) || a, base, nu: !!(d && d.nu) };
  }
  function texteSvg(t, r, dec) {
    if (t.t == null || t.t === "") return "";
    const q = poseTexte(t, r, dec);
    return `<text x="${q.x}" y="${q.y}" class="sy-t ${echap(t.cls)}${q.nu ? " nu" : ""}" text-anchor="${echap(q.a)}" dominant-baseline="${q.base}"${t.col ? ` style="fill:${echap(t.col)}"` : ""}>${echap(t.t)}</text>`;
  }

  /* ---------- la place des étiquettes (23 décembre 2026) ----------
     Chaque symbole propose une place pour son repère, ses valeurs et ses numéros de bornes. Sur une feuille serrée, un fil, un autre
     symbole ou une autre étiquette y passe parfois déjà : « KM2 » écrit sur la bobine de KM1, « 14 » posé sur le fil. ranger(s, net)
     cherche alors, pour chaque étiquette gênée, la place libre la plus proche ; celles que rien ne gêne ne bougent pas.
     Calculé une fois par netlist, sur le schéma au repos : en simulation, rien ne saute. Rend une fonction (id de la pièce) → décalages. */
  const LARG = { num: 5.1, info: 5.1, pot: 6.3, alerte: 5.6, moyen: 6, petit: 4.4, gros: 11 }, HAUT = { ref: 4.6, pot: 4, alerte: 3.8, moyen: 4, petit: 2.8, gros: 6.2 };
  const largeur = (t, cls) => { const x = String(t); if (cls !== "ref") return x.length * (LARG[cls] || 5.1); let w = 0; for (const c of x) w += /[MW]/.test(c) ? 10 : /[Iil.,:; ]/.test(c) ? 3.6 : /[A-ZÀ-Ý]/.test(c) ? 7.5 : 6.8; return w; };
  function boiteTexte(q, t) {
    const w = largeur(/^\d+ %$/.test(t.t) ? "100 %" : t.t, t.cls), h = HAUT[t.cls] || 3.3, x = q.a === "start" ? q.x : q.a === "end" ? q.x - w : q.x - w / 2;
    return q.base === "auto" ? [x, q.y - 2 * h, x + w, q.y] : q.base === "hanging" ? [x, q.y, x + w, q.y + 2 * h] : [x, q.y - h, x + w, q.y + h];
  }
  const formesDe = new Map();   // les traits d'un symbole : { seg: [[x1, y1, x2, y2]], plein: [[x1, y1, x2, y2]] }, lus dans son dessin
  function formes(corps) {
    let F = formesDe.get(corps); if (F) return F;
    F = { seg: [], plein: [] };
    const num = (b, k) => { const m = new RegExp(`[ "]${k}="(-?[\\d.]+)"`).exec(b); return m ? Number(m[1]) : 0; };
    const pile = [[0, 0]];   // les groupes déplacés (translate) ; un groupe tourné n'est pas suivi
    for (const m of corps.matchAll(/<(\/?g|path|rect|circle|ellipse)\b[^>]*>/g)) {
      const b = m[0], cls = (/class="([^"]*)"/.exec(b) || [])[1] || "";
      if (m[1] === "/g") { if (pile.length > 1) pile.pop(); continue; }
      const [ox, oy] = pile[pile.length - 1];
      if (m[1] === "g") { const t = /translate\((-?[\d.]+)[ ,]+(-?[\d.]+)\)/.exec(b); pile.push(t ? [ox + Number(t[1]), oy + Number(t[2])] : [ox, oy]); continue; }
      if (m[1] === "path") { const d = /\bd="([^"]*)"/.exec(b); if (d) for (const g of traitsDe(d[1])) F.seg.push([g[0] + ox, g[1] + oy, g[2] + ox, g[3] + oy]); continue; }
      let x1, y1, x2, y2;
      if (m[1] === "rect") { x1 = num(b, "x") + ox; y1 = num(b, "y") + oy; x2 = x1 + num(b, "width"); y2 = y1 + num(b, "height"); F.seg.push([x1, y1, x2, y1], [x2, y1, x2, y2], [x2, y2, x1, y2], [x1, y2, x1, y1]); }
      else {
        const cx = num(b, "cx") + ox, cy = num(b, "cy") + oy, rx = num(b, m[1] === "circle" ? "r" : "rx"), ry = num(b, m[1] === "circle" ? "r" : "ry");
        for (let k = 0; k < 12; k++) { const u = (k * Math.PI) / 6, v = u + Math.PI / 6; F.seg.push([cx + rx * Math.cos(u), cy + ry * Math.sin(u), cx + rx * Math.cos(v), cy + ry * Math.sin(v)]); }
        x1 = cx - rx * 0.7; x2 = cx + rx * 0.7; y1 = cy - ry * 0.7; y2 = cy + ry * 0.7;
      }
      if (/corps/.test(cls)) F.plein.push([x1, y1, x2, y2]);
    }
    if (formesDe.size > 600) formesDe.clear();
    formesDe.set(corps, F); return F;
  }
  function arcDe(x1, y1, rx, ry, phi, fa, fs, x2, y2) {   // un arc du chemin, en six cordes (formules de la norme SVG)
    if (!rx || !ry) return [[x2, y2]];
    const k = (phi * Math.PI) / 180, C = Math.cos(k), I = Math.sin(k), dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, u = C * dx + I * dy, v = -I * dx + C * dy;
    const l = (u * u) / (rx * rx) + (v * v) / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
    const q = Math.sqrt(Math.max(0, (rx * rx * ry * ry - rx * rx * v * v - ry * ry * u * u) / (rx * rx * v * v + ry * ry * u * u || 1))) * (fa === fs ? -1 : 1);
    const cu = (q * rx * v) / ry, cv = (-q * ry * u) / rx, cx = C * cu - I * cv + (x1 + x2) / 2, cy = I * cu + C * cv + (y1 + y2) / 2;
    const a1 = Math.atan2((v - cv) / ry, (u - cu) / rx); let da = Math.atan2((-v - cv) / ry, (-u - cu) / rx) - a1;
    if (fs && da < 0) da += 2 * Math.PI; if (!fs && da > 0) da -= 2 * Math.PI;
    const L = []; for (let i = 1; i <= 6; i++) { const a = a1 + (da * i) / 6, X = rx * Math.cos(a), Y = ry * Math.sin(a); L.push([C * X - I * Y + cx, I * X + C * Y + cy]); }
    return L;
  }
  function traitsDe(d) {   // les segments d'un chemin SVG (une courbe : sa corde)
    const L = d.match(/[a-zA-Z]|-?\d*\.?\d+/g) || [], S = [];
    let i = 0, c = "", x = 0, y = 0, x0 = 0, y0 = 0;
    const n = () => Number(L[i++]), va = (u, v) => { S.push([x, y, u, v]); x = u; y = v; };
    while (i < L.length) {
      if (/[a-zA-Z]/.test(L[i])) c = L[i++];
      const rel = c >= "a", ox = rel ? x : 0, oy = rel ? y : 0;
      switch (c.toUpperCase()) {
        case "M": x = n() + ox; y = n() + oy; x0 = x; y0 = y; c = rel ? "l" : "L"; break;
        case "L": case "T": { const u = n() + ox; va(u, n() + oy); break; }
        case "H": va(n() + ox, y); break;
        case "V": va(x, n() + oy); break;
        case "A": { const rx = n(), ry = n(), phi = n(), fa = n(), fs = n(), u = n() + ox, v = n() + oy; for (const q of arcDe(x, y, rx, ry, phi, fa, fs, u, v)) va(q[0], q[1]); x = u; y = v; break; }
        case "C": { i += 4; const u = n() + ox; va(u, n() + oy); break; }
        case "S": case "Q": { i += 2; const u = n() + ox; va(u, n() + oy); break; }
        case "Z": va(x0, y0); c = ""; break;
        default: i++;
      }
    }
    return S;
  }
  const croise = (a, b, m) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  function coupe(g, b, m) {   // le segment g passe-t-il dans la boîte b (élargie de m) ?
    const x1 = b[0] - m, y1 = b[1] - m, x2 = b[2] + m, y2 = b[3] + m, [u1, v1, u2, v2] = g;
    if (Math.max(u1, u2) <= x1 || Math.min(u1, u2) >= x2 || Math.max(v1, v2) <= y1 || Math.min(v1, v2) >= y2) return false;
    if (u1 === u2 || v1 === v2) return true;
    const f = (x, y) => (u2 - u1) * (y - v1) - (v2 - v1) * (x - u1), S = [f(x1, y1), f(x2, y1), f(x1, y2), f(x2, y2)];
    return !(S.every((z) => z > 0) || S.every((z) => z < 0));
  }
  // les places à essayer, de la plus proche à la plus lointaine (vers le symbole : dx > 0 pour une étiquette à sa gauche)
  const ESSAIS = (() => { const L = []; for (let dy = -26; dy <= 26; dy += 2) for (let dx = -12; dx <= 26; dx += 2) if (dx || dy) L.push([dx, dy, Math.abs(dy) + (dx < 0 ? -2.2 * dx : 0.8 * dx)]); return L.sort((a, b) => a[2] - b[2]); })();
  const ESSAIS_NUM = [[0, -2], [0, 2], [2, 0], [0, -4], [0, 4], [2, -3], [2, 3], [0, -6], [0, 6], [4, -5], [4, 5], [0, -8], [0, 8]];
  const CASE_E = 48, placesDe = new WeakMap();
  function ranger(s, net) {
    if (net && placesDe.has(net)) return placesDe.get(net);
    const G = M.G, cases = new Map(), D = new Map();
    const sorte = (ref) => (s.pieces.some((q) => q.ref === ref && q.type === "tempo_repos") ? "repos" : "travail");
    const mettre = (o) => { for (let i = Math.floor((o.b[0] - 3) / CASE_E); i <= Math.floor((o.b[2] + 3) / CASE_E); i++) for (let j = Math.floor((o.b[1] - 3) / CASE_E); j <= Math.floor((o.b[3] + 3) / CASE_E); j++) { const k = i * 4096 + j, L = cases.get(k); if (L) L.push(o); else cases.set(k, [o]); } };
    const autour = (b) => { const S = new Set(); for (let i = Math.floor((b[0] - 3) / CASE_E); i <= Math.floor((b[2] + 3) / CASE_E); i++) for (let j = Math.floor((b[1] - 3) / CASE_E); j <= Math.floor((b[3] + 3) / CASE_E); j++) for (const o of cases.get(i * 4096 + j) || []) S.add(o); return S; };
    for (const f of s.fils) for (let i = 0; i + 1 < f.pts.length; i++) {
      const g = [f.pts[i][0] * G, f.pts[i][1] * G, f.pts[i + 1][0] * G, f.pts[i + 1][1] * G];
      mettre({ k: "fil", g, b: [Math.min(g[0], g[2]), Math.min(g[1], g[3]), Math.max(g[0], g[2]), Math.max(g[1], g[3])] });
    }
    for (const q of (net && net.points) || []) mettre({ k: "plein", b: [q[0] * G - 2.8, q[1] * G - 2.8, q[0] * G + 2.8, q[1] * G + 2.8] });
    const PC = s.pieces.map((pc) => {
      const po = (M.TYPES[pc.type] || {}).cat === "po", r = pc.rot | 0, X = pc.x * G, Y = pc.y * G, ext = [1e9, 1e9, -1e9, -1e9];
      if (po) { const b = M.boiteAbs(pc); mettre({ k: "plein", id: pc.id, b: b.map((v) => v * G) }); return null; }
      const d = dessiner(pc, null, { sorteTempo: sorte(pc.ref) }), F = formes(d.corps);
      for (const g of F.seg) {
        const [a, b] = M.rotP(g[0], g[1], r), [c, e] = M.rotP(g[2], g[3], r), gg = [a + X, b + Y, c + X, e + Y], b2 = [Math.min(gg[0], gg[2]), Math.min(gg[1], gg[3]), Math.max(gg[0], gg[2]), Math.max(gg[1], gg[3])];
        mettre({ k: "sym", id: pc.id, g: gg, b: b2 }); ext[0] = Math.min(ext[0], b2[0]); ext[1] = Math.min(ext[1], b2[1]); ext[2] = Math.max(ext[2], b2[2]); ext[3] = Math.max(ext[3], b2[3]);
      }
      for (const g of F.plein) { const [a, b] = M.rotP(g[0], g[1], r), [c, e] = M.rotP(g[2], g[3], r); mettre({ k: "plein", id: pc.id, b: [Math.min(a, c) + X, Math.min(b, e) + Y, Math.max(a, c) + X, Math.max(b, e) + Y] }); }
      const E = d.textes.filter((t) => t.t !== "" && t.t != null).map((t) => {
        const q = poseTexte(t, r); q.x += X; q.y += Y;
        const o = { k: "txt", id: pc.id, t, q, b: boiteTexte(q, t) }, m = t.a === "start" ? 6 : t.a === "end" ? -6 : 0;
        o.dedans = F.plein.some((g) => t.x + m > g[0] && t.x + m < g[2] && t.y > g[1] && t.y < g[3]);   // écrit dans le corps de son symbole : il ne bouge pas
        // il n'a besoin de son liseré blanc que si un trait passe derrière lui : sinon le liseré mange le bord du symbole
        if (o.dedans && !F.seg.some((g) => { const [a, c] = M.rotP(g[0], g[1], r), [e, f] = M.rotP(g[2], g[3], r); return coupe([a + X, c + Y, e + X, f + Y], o.b, 0); })) D.set(pc.id, (D.get(pc.id) || []).concat({ x: t.x, y: t.y, a0: t.a, cls: t.cls, dx: 0, dy: 0, a: null, nu: true }));
        mettre(o); return o;
      });
      return { pc, r, E, ext, X, Y };
    }).filter(Boolean);
    const gene = (b, id, sauf, place0) => {   // ce qui passe déjà à cet endroit (place0 : la place prévue par le symbole ; son propre dessin n'y gêne pas)
      let n = 0;
      for (const o of autour(b)) {
        if (sauf.indexOf(o) >= 0) continue;
        // deux textes collés sur la même ligne se lisent comme un seul mot (« RDHSM1 »)
        if (o.k === "txt") { if (croise(o.b, b, 0.6)) n += 12; else if (o.id !== id && croise(o.b, b, 3) && Math.min(o.b[3], b[3]) - Math.max(o.b[1], b[1]) > 3) n += 3; }
        else if (o.k === "plein") { if (o.id !== id && croise(o.b, b, 0.5)) n += 10; }
        else if (o.k === "fil") { if (coupe(o.g, b, 1.3)) n += 10; }
        else if (o.id === id ? !place0 && coupe(o.g, b, 1) : coupe(o.g, b, 1.2)) n += o.id === id ? 6 : 8;
      }
      return n;
    };
    const essai = (o, dx, dy, a) => { const q = { x: o.q.x + dx, y: o.q.y + dy, a: a || o.q.a, base: o.q.base }; return boiteTexte(q, o.t); };
    const bouger = (P, L, dx, dy, a) => {
      for (const o of L) {
        const x = typeof dx === "function" ? dx(o) : dx;
        o.b = essai(o, x, dy, a); mettre(o); o.q = { x: o.q.x + x, y: o.q.y + dy, a: a || o.q.a, base: o.q.base };
        if (!D.has(P.pc.id)) D.set(P.pc.id, []);
        D.get(P.pc.id).push({ x: o.t.x, y: o.t.y, a0: o.t.a, cls: o.t.cls, dx: n1(x), dy: n1(dy), a: a || null });
      }
    };
    const total = (P, L, dx, dy, a) => { let n = 0; for (const o of L) n += gene(essai(o, typeof dx === "function" ? dx(o) : dx, dy, a), P.pc.id, L, !dx && !dy && !a); return n; };
    // 1. les repères et leurs valeurs, d'un bloc ; 2. les valeurs seules ; 3. les numéros de bornes
    for (const passe of ["ref", "pot", "info", "num"]) for (const P of PC) {
      if (passe === "pot" && P.pc.type !== "alim") continue;
      const vus = new Set();
      for (const o of P.E) {
        if (vus.has(o) || o.dedans || o.t.cls !== passe) continue;
        const L = passe === "num" ? [o] : P.E.filter((z) => !vus.has(z) && !z.dedans && (z === o || (z.t.cls === "info" && z.t.a === o.t.a && Math.abs(z.t.x - o.t.x) < 0.6 && Math.abs(z.t.y - o.t.y) < 40 && P.r % 2 === 0)));
        for (const z of L) vus.add(z);
        const n0 = total(P, L, 0, 0); if (!n0) continue;
        let mieux = null;
        const voir = (dx, dy, a, cout) => { if (mieux && (mieux.n < 1 ? cout >= mieux.c : false)) return; const n = total(P, L, dx, dy, a); if (n < n0 && (!mieux || n < mieux.n || (n === mieux.n && cout < mieux.c))) mieux = { n, dx, dy, a, c: cout }; };
        const sens = o.q.a === "start" ? -1 : 1;
        if (passe === "num") {
          for (const [dx, dy] of ESSAIS_NUM) { voir(-sens * dx, dy, null, Math.abs(dx) + Math.abs(dy)); if (mieux && !mieux.n) break; }
          // de l'autre côté de sa borne
          if (o.q.a !== "middle") { let bx = null; for (const b of M.bornesAbs(P.pc)) { const d = Math.hypot(b.x * G - o.q.x, b.y * G - o.q.y); if (d < 11 && (bx == null || d < bx.d)) bx = { d, x: b.x * G }; }
            if (bx) for (const dy of [0, -2, 2, -4, 4]) voir(2 * (bx.x - o.q.x), dy, o.q.a === "start" ? "end" : "start", 7 + Math.abs(dy)); }
        } else {
          for (const [dx, dy, c] of ESSAIS) { voir(sens * dx, dy, null, c); if (mieux && !mieux.n) break; }
          // de l'autre côté du symbole (une valeur seule reste du côté de son repère : de l'autre, on la lirait comme celle du voisin)
          if (o.q.a !== "middle" && !(passe === "info" && P.E.some((z) => z.t.cls === "ref" && z.t.a === o.t.a))) { const a = o.q.a === "end" ? "start" : "end", X = o.q.a === "end" ? P.ext[2] + 5 : P.ext[0] - 5;
            for (const dy of [0, -4, 4, -8, 8, -12, 12]) for (const e of [0, 6]) voir((z) => X + (a === "start" ? e : -e) - z.q.x, dy, a, 17 + Math.abs(dy) + e); }
        }
        if (mieux) bouger(P, L, mieux.dx, mieux.dy, mieux.a);
      }
    }
    const rendu = (id) => {
      const L = D.get(id); if (!L) return null;
      return (t) => L.find((d) => d.x === t.x && d.y === t.y && d.a0 === t.a) || (t.cls === "alerte" || t.cls === "info" ? L.find((d) => !d.nu && d.cls !== "num" && d.a0 === t.a && Math.abs(d.x - t.x) <= 2 && Math.abs(d.y - t.y) < 40) || null : null);
    };
    rendu.gene = (b) => gene(b, null, []);   // pour le repérage du folio (folio.js) : ce qui gêne une étiquette posée là
    rendu.boites = () => PC.flatMap((P) => P.E.map((o) => o.b));   // pour le dossier : la place que prennent les étiquettes
    if (net) placesDe.set(net, rendu);
    return rendu;
  }
  function schemaSvg(s) {
    const G = M.G, net = M.netlist(s), b = M.bornesDe(s), P = [], place = ranger(s, net);
    const tempo = (ref) => (s.pieces.some((q) => q.ref === ref && q.type === "tempo_repos") ? "repos" : "travail");
    for (const f of s.fils) P.push(`<path class="fil" d="M${f.pts.map((q) => q[0] * G + " " + q[1] * G).join("L")}"/>`);
    for (const pc of s.pieces) {
      const d = dessiner(pc, null, { sorteTempo: tempo(pc.ref) }), r = pc.rot | 0;
      let h = `<g transform="translate(${pc.x * G} ${pc.y * G})"><g class="sy" transform="rotate(${r * 90})">${d.corps}</g>`;
      const dec = place(pc.id);
      for (const t of d.textes) h += texteSvg(t, r, dec);
      P.push(h + "</g>");
    }
    for (const q of net.points) P.push(`<circle class="jonction" cx="${q[0] * G}" cy="${q[1] * G}" r="2.8"/>`);
    const x0 = b[0] * G - 46, y0 = b[1] * G - 26, w = (b[2] - b[0]) * G + 92, h = (b[3] - b[1]) * G + 52;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}" width="${Math.round(w)}" height="${Math.round(h)}"><style>${CSS_FEUILLE}</style><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff"/>${P.join("")}</svg>`;
  }

  const API = { geoThermo, geoHarmo, ioTsx, frT, dessiner, texteSvg, ranger, icone, geoChariot, geoCuve, geoSurpresseur, geoChaudiere, geoInjection, geoSilo, frBar, lueurFour, geoTapis, geoTri, geoBarriere, geoVoiture, geoCabine, COUL_POT, COUL_VOYANT, NOM_POT, CSS_FEUILLE, schemaSvg };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasSymboles = API;
})(typeof window !== "undefined" ? window : globalThis);
