/* =====================================================================
   Atelier schémas — l'ÉDITEUR (la page) : dessiner, simuler, exemples, défis
   S'appuie sur SchemasModele (catalogue, liaisons), SchemasSymboles (dessins),
   SchemasMoteur (simulation) et SchemasExemples (exemples, défis).
   Tout reste dans ce navigateur : schéma en cours, copies et réussite des défis (localStorage).
   ===================================================================== */
(function () {
  "use strict";
  const CH = window.SchemasChrono || { demarrer() {}, echantillon() {}, tic() {}, arreter() {}, basculer() {}, ouvert: () => false };
  const SV = window.SchemasService || null;   // la mise en service guidée (service.js)
  const MA = window.SchemasMachine || { demarrer: () => false, maj() {}, arreter() {}, marges: () => ({ bas: 0, droite: 0, haut: 0 }), aide: () => "" };   // la machine en grand, à côté du schéma (machine.js)
  const M = window.SchemasModele, SY = window.SchemasSymboles, MO = window.SchemasMoteur, X = window.SchemasExemples, SA = window.SchemasAutomate, PR = window.SchemasProgramme;
  const G = M.G;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const copie = (pts) => pts.map((q) => q.slice());
  const kk = (q) => q[0] + "," + q[1];
  const nf = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 1 : d });
  const session = lire("sip_session");
  const QUI = session && session.nom ? String(session.nom) : "local";
  // Usine 3D : pour les BTS (choix du professeur, 27 décembre) ; le lien reste pour un visiteur sans compte et en aperçu professeur
  const USINE = !session || session.apercu || !session.niveau || /^BTS/.test(session.niveau); if (!USINE) { const a = document.querySelector('.sc-lien[href="usine.html"]'); if (a) a.remove(); }
  const FO = window.SchemasFolio || null;   // repérage du folio et nomenclature (folio.js)
  const DO = window.SchemasDossier || null;   // le dossier, comme un pro : page de garde, folios et cartouches, nomenclature (dossier.js)
  const CLE = { sv: (id) => "schemas:service:" + QUI + ":" + id, svProgres: "schemas:services:" + QUI, folio: "schemas:folio", lec: (id) => "schemas:lecture:" + QUI + ":" + id, lecProgres: "schemas:lectures:" + QUI, libre: "schemas:libre:" + QUI, defi: (id) => "schemas:defi:" + QUI + ":" + id, progres: "schemas:progres:" + QUI, dep: (id) => "schemas:dep:" + QUI + ":" + id, depProgres: "schemas:depannage:" + QUI, prep: "schemas:prep:" + QUI, prepC: "schemas:prepc:" + QUI, cplt: "schemas:cplt:" + QUI, cpltCode: (id) => "schemas:cpltcode:" + id, defiStats: "schemas:defistats:" + QUI, envois: "schemas:envois:" + QUI, copies: "schemas:copies:" + QUI, libreEx: "schemas:libre-exemple:" + QUI, dernier: "schemas:dernier:" + QUI, aide: "schemas:aide-vue",
    dimEx: (id) => "schemas:dimex:" + QUI + ":" + id, dimProgres: "schemas:dims:" + QUI };

  // sur un ordinateur de la salle, chacun retrouve sa feuille et ses schémas. La première fois : ce qu'il a fait sans être connecté, ou ce que l'atelier
  // gardait avant le 23 décembre 2026, quand la feuille était commune à tout le navigateur (on le lit, on ne l'efface pas)
  const lireMien = (k) => { const v = lire(k); if (v != null) return v; const b = k.slice(0, k.length - QUI.length); return (QUI !== "local" && lire(b + "local")) || lire(b.slice(0, -1)); };

  const DOIGT = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);   // écran tactile sans souris
  const svg = $("sc-svg"), monde = $("sc-monde"), fond = $("sc-fond"), grilleR = $("sc-grille"), pn = $("sc-panneau"), vueEl = $("sc-vue");

  /* ---------- état ---------- */
  let schema = M.nouveau();
  let doc = { type: "libre" };
  // voltmètre (pointes rouge et noire posées sur des bornes) ; dépannage (la panne cachée, les mesures) ; marques sur le dessin
  let sondes = { a: null, b: null, prochaine: "a" }, depEtat = null, marques = [], lecEtat = null;
  // ohmmètre (ses pointes) ; consignation : le cadenas, la VAT faite, les fautes de sécurité de la simulation en cours
  let sondesO = { a: null, b: null, prochaine: "a" }, consig = { cadenas: false, vat: false, fautes: 0 };
  let svEtat = null, megohm = false, svCle = "", svSur = 0;   // la mise en service en cours ; l'ohmmètre sur son calibre MΩ (mégohmmètre)
  // dépannage préparé par le professeur : prep (pendant qu'il le prépare), depProf (chez l'élève qui l'a reçu)
  let prep = null, depProf = null;
  // schéma à compléter préparé par le professeur : prepC (pendant qu'il le prépare), cpltProf (chez l'élève qui l'a reçu)
  let prepC = null, cpltProf = null, essaiC = null;
  let compteId = null;   // le schéma ouvert vient du compte de l'élève : « Garder » le remet au même endroit
  const BAREME = { libres: 10, parMesure: 0.5, parErreur: 3, parFaute: 4 };
  let sel = new Set(), outil = "fleche", aPlacer = null;
  const vue = { x: 40, y: 40, z: 1.3 };
  let sim = null, simE = null, simSig = "", rafId = 0, tPrec = 0, angles = {}, dernierTap = {}, vueAvant = null;
  let histo = [], hpos = -1;
  let brouillon = null, curseur = null, survolBorne = null, survolPiece = null;
  let geste = null, espace = false;
  const pointeurs = new Map(), appuis = new Map();
  let netEdit = null, resultatDefi = null, indiceVu = false, premiereReussite = null;   // premiereReussite : le défi tout juste réussi pour la première fois
  const dernierRef = {};

  /* =====================================================================
     DESSIN DE LA FEUILLE
     ===================================================================== */
  function couleurPot(p) {
    if (!p) return null;
    if (p === "!") return "var(--p-court)";
    if (p === "L1" || p === "+24") return "var(--p-l1)";
    if (p === "L2") return "var(--p-l2)";
    if (p === "L3") return "var(--p-l3)";
    if (p === "N" || p === "0V") return "var(--p-n)";
    if (p === "PE") return "var(--p-pe)";
    if (/^V:/.test(p)) { const ph = simE && simE.phases ? simE.phases[p] : null; return ph == null ? null : ["var(--p-l1)", "var(--p-l2)", "var(--p-l3)"][ph] || null; }   // sortie d'un démarreur : la phase qu'il laisse passer
    if (/\+$/.test(p)) return "var(--p-plus)";
    if (/-$/.test(p)) return "var(--p-n)";
    return null;
  }
  const sorteTempo = (ref, s) => ((s || schema).pieces.some((q) => q.ref === ref && q.type === "tempo_repos") ? "repos" : "travail");
  function etatPiece(pc, net, E) {
    const e = Object.assign({}, (E.pieces || {})[pc.id] || {});
    e.c = {};
    for (const b of M.bornesLocales(pc)) { const n = net.borne[pc.id + ":" + b.id]; e.c[b.id] = n == null ? null : couleurPot(E.noeuds[n]); }
    return e;
  }
  function svgPiece(pc, net, E, s, cls, dec) {   // dec : ses étiquettes déplacées, parce que la place était prise (SY.ranger)
    const d = SY.dessiner(pc, E ? etatPiece(pc, net, E) : null, { sorteTempo: sorteTempo(pc.ref, s) });
    const r = pc.rot | 0;
    let h = `<g class="pc${cls ? " " + cls : ""}" transform="translate(${pc.x * G} ${pc.y * G})"><g class="sy" transform="rotate(${r * 90})">${d.corps}</g>`;
    if (E && pc.type.indexOf("moteur") === 0 && angles[pc.id]) h = h.replace(`data-rotor="${pc.id}"`, `data-rotor="${pc.id}" transform="rotate(${Math.round(angles[pc.id] % 360)} 0 6)"`);
    for (const t of d.textes) h += SY.texteSvg(t, r, dec);
    return h + `</g>`;
  }
  function svgFil(f, net, E, choisi) {
    const d = "M" + f.pts.map((q) => q[0] * G + " " + q[1] * G).join("L");
    let cls = "fil", st = "";
    if (E) {
      const n = net.fil[f.id], p = E.noeuds[n];
      const c = couleurPot(p);
      if (c) { cls += " vif"; st = ` style="stroke:${c}"`; }
      if (E.court && E.court.indexOf(n) >= 0) cls += " court";
    }
    if (choisi) cls += " sel";
    return `<path class="${cls}" d="${d}"${st}/>`;
  }
  /* tout le schéma (aussi pour les aperçus et l'export) */
  function svgSchema(s, net, E, o) {
    o = o || {};
    const P = [], place = SY.ranger(s, net);
    for (const f of s.fils) P.push(svgFil(f, net, E, o.sel && o.sel.has(f.id)));
    for (const pc of s.pieces) P.push(svgPiece(pc, net, E, s, null, place(pc.id)));
    for (const q of net.points) {
      const c = E ? couleurPot(E.noeuds[q[2]]) : null;
      P.push(`<circle class="jonction" cx="${q[0] * G}" cy="${q[1] * G}" r="2.8"${c ? ` style="fill:${c}"` : ""}/>`);
    }
    if (o.libres) {
      for (const l of net.libres) if (!estReseau(s, l.piece) && !libreOkL(s, l)) P.push(`<circle class="libre" cx="${l.x * G}" cy="${l.y * G}" r="2.9"/>`);
      for (const q of net.bouts) P.push(`<circle class="bout" cx="${q[0] * G}" cy="${q[1] * G}" r="2.9"/>`);
    }
    return P.join("");
  }
  const estReseau = (s, id) => { const pc = s.pieces.find((q) => q.id === id); return !!pc && pc.type === "reseau"; };
  const libreOkL = (s, l) => { const pc = s.pieces.find((q) => q.id === l.piece); return !!pc && M.libreOk(pc, l.borne); };
  let demande = false;
  function rendre() { if (!demande) { demande = true; requestAnimationFrame(() => { demande = false; dessiner(); }); } }
  /* repérage du folio : colonnes, numéros de fils, renvois (calculés une fois par netlist) */
  let folio = !!lire(CLE.folio), folioCache = null;
  const analyseFolio = (net) => { if (!folioCache || folioCache.net !== net || folioCache.s !== schema) folioCache = { net, s: schema, A: FO.analyser(schema, net) }; return folioCache.A; };
  function basculerFolio(v) {
    folio = v == null ? !folio : !!v; garder(CLE.folio, folio);
    const b = document.querySelector('#sc-barre [data-a="folio"]'); if (b) b.setAttribute("aria-pressed", String(folio));
    rendre();
  }
  function dessiner() {
    const net = sim ? sim.netlist : (netEdit || (netEdit = M.netlist(schema)));
    let h = svgSchema(schema, net, sim ? simE : null, { sel, libres: !sim });
    if (folio && FO) h += FO.svg(schema, analyseFolio(net), G, { net });
    if (!sim) {
      for (const id of sel) {
        const pc = pieceParId(id); if (!pc) continue;
        const b = M.boiteAbs(pc);
        h += `<rect class="cadre-sel" x="${b[0] * G - 4}" y="${b[1] * G - 4}" width="${(b[2] - b[0]) * G + 8}" height="${(b[3] - b[1]) * G + 8}" rx="4"/>`;
      }
      const f = filChoisiSeul();
      if (f) for (const q of [f.pts[0], f.pts[f.pts.length - 1]]) h += `<rect class="poignee" x="${q[0] * G - 4}" y="${q[1] * G - 4}" width="8" height="8" rx="1.5"/>`;
      if (brouillon) {
        const pts = brouillon.pts.concat(curseur ? routeVers(curseur, survolBorne ? survolBorne.d : null) : []);
        h += `<polyline class="brouillon" points="${pts.map((q) => q[0] * G + "," + q[1] * G).join(" ")}"/>`;
      }
      if (survolBorne && (outil === "fil" || brouillon || (geste && geste.type === "tirer"))) h += `<circle class="cible" cx="${survolBorne.x * G}" cy="${survolBorne.y * G}" r="6"/>`;
      else if (survolBorne && outil === "fleche" && !geste) h += `<circle class="cible" cx="${survolBorne.x * G}" cy="${survolBorne.y * G}" r="4.5"/>`;
      if (outil === "placer" && aPlacer && curseur) {
        const am = aimant(aPlacer, curseur), pc = Object.assign({ id: "fantome", x: am.g[0], y: am.g[1], ref: "" }, nouvellePiece(aPlacer, am.g, true));
        h += `<g class="fantome">${svgPiece(pc, { borne: {}, fil: {}, points: [] }, null, schema)}</g>` + am.liens.map((L) => `<path class="fil-auto" d="M${L[0] * G} ${L[1] * G}L${L[2] * G} ${L[3] * G}"/>`).join("")
          + (am.coupe ? M.bornesAbs(pc).map((b) => `<circle class="fil-auto" cx="${b.x * G}" cy="${b.y * G}" r="4.5"/>`).join("") : "");
      }
      if (geste && geste.type === "rect") {
        const x0 = Math.min(geste.a[0], geste.b[0]), y0 = Math.min(geste.a[1], geste.b[1]);
        h += `<rect class="rect-sel" x="${x0}" y="${y0}" width="${Math.abs(geste.b[0] - geste.a[0])}" height="${Math.abs(geste.b[1] - geste.a[1])}"/>`;
      }
    } else if (survolPiece && actionnable(survolPiece) && outil !== "designer") {
      const b = M.boiteAbs(survolPiece);
      h += `<g class="survol"><rect class="act-sim" x="${b[0] * G - 5}" y="${b[1] * G - 5}" width="${(b[2] - b[0]) * G + 10}" height="${(b[3] - b[1]) * G + 10}" rx="5"/></g>`;
    }
    if (sim) h += surcouches();
    else if (prep && prep.panne) h += marqueDe(Object.assign({}, prep.panne, { cls: "panne" }));
    monde.innerHTML = h;
    majVide();
  }
  function majRotors() {
    for (const el of monde.querySelectorAll("[data-rotor]")) { const a = angles[el.getAttribute("data-rotor")] || 0; el.setAttribute("transform", `rotate(${Math.round(a % 360)} 0 6)`); }
  }
  /* parties opératives : le chariot roule, l'eau monte ou descend (sans redessiner toute la feuille) */
  function majSystemes() { animerDans(monde); majCartesPO(); }
  function animerDans(monde) {   // monde : la feuille, ou la vue en grand de la machine (machine.js)
    if (!simE || !monde) return;
    const o = (el, k) => simE.pieces[el.getAttribute(k)];
    for (const el of monde.querySelectorAll("[data-po]")) {
      const e = o(el, "data-po"); if (!e) continue;
      const g = SY.geoChariot(e.pos);
      el.setAttribute("transform", `translate(${g.xc} 0)`);
      for (const r of el.querySelectorAll("[data-roue]")) r.setAttribute("transform", `rotate(${g.a} ${r.getAttribute("data-roue")} 19)`);
    }
    for (const el of monde.querySelectorAll("[data-eau]")) { const e = o(el, "data-eau"); if (!e) continue; const g = SY.geoCuve(e.niv); el.setAttribute("y", g.y); el.setAttribute("height", g.h); }
    for (const el of monde.querySelectorAll("[data-nivt]")) { const e = o(el, "data-nivt"); if (e) el.textContent = Math.round(e.niv * 100) + " %"; }
    for (const el of monde.querySelectorAll("[data-ballon]")) { const e = o(el, "data-ballon"); if (!e) continue; const g = SY.geoSurpresseur((e.pres || 0) / (e.pm || 6)); el.setAttribute("y", g.y); el.setAttribute("height", g.h); }
    for (const el of monde.querySelectorAll("[data-aiguille]")) { const e = o(el, "data-aiguille"); if (!e) continue; const g = SY.geoSurpresseur((e.pres || 0) / (e.pm || 6)); el.setAttribute("d", `M16 -56L${g.ax} ${g.ay}`); }
    for (const el of monde.querySelectorAll("[data-prest]")) { const e = o(el, "data-prest"); if (e) el.textContent = SY.frBar(e.pres) + " bar"; }
    for (const el of monde.querySelectorAll("[data-four]")) { const e = o(el, "data-four"); if (e) el.style.fillOpacity = SY.lueurFour(e.temp); }
    // la chaudière : l'eau dans le corps et dans le tube de niveau, l'aiguille du manomètre, les mesures ; l'écran des afficheurs
    for (const el of monde.querySelectorAll("[data-chn]")) { const e = o(el, "data-chn"); if (!e) continue; const g = SY.geoChaudiere(e.niv, e.pres); el.setAttribute("y", g.y); el.setAttribute("height", g.h); }
    for (const el of monde.querySelectorAll("[data-chv]")) { const e = o(el, "data-chv"); if (!e) continue; const g = SY.geoChaudiere(e.niv, e.pres); el.setAttribute("y", g.yv); el.setAttribute("height", g.hv); }
    for (const el of monde.querySelectorAll("[data-aigch]")) { const e = o(el, "data-aigch"); if (!e) continue; const g = SY.geoChaudiere(e.niv, e.pres); el.setAttribute("d", `M-40 -58L${g.ax} ${g.ay}`); }
    for (const el of monde.querySelectorAll("[data-pch]")) { const e = o(el, "data-pch"); if (e) el.textContent = SY.frBar(e.pres) + " bar"; }
    for (const el of monde.querySelectorAll("[data-nch]")) { const e = o(el, "data-nch"); if (e) el.textContent = Math.round((e.niv || 0) * 100) + " %"; }
    // la station SPBE-C : le puits, le bassin, le réservoir (data-cuve), entre y0 et y0 + hh
    for (const el of monde.querySelectorAll("[data-spb]")) {
      const e = o(el, "data-spb"); if (!e) continue;
      const n = Math.max(0, Math.min(1, e[el.getAttribute("data-cuve")] || 0)), y0 = Number(el.getAttribute("data-y0")), hh = Number(el.getAttribute("data-hh"));
      el.setAttribute("y", Math.round((y0 + hh - n * hh) * 10) / 10); el.setAttribute("height", Math.round(n * hh * 10) / 10);
    }
    for (const el of monde.querySelectorAll("[data-spbt]")) { const e = o(el, "data-spbt"); if (e) el.textContent = Math.round((e[el.getAttribute("data-cuve")] || 0) * 100) + " %"; }
    for (const el of monde.querySelectorAll("[data-tch]")) { const e = o(el, "data-tch"); if (e) el.textContent = Math.round(e.temp || 0) + " °C"; }
    for (const el of monde.querySelectorAll("[data-flch]")) { const e = o(el, "data-flch"); if (e && e.flamme) el.style.opacity = String(Math.round((0.35 + 0.65 * Math.min(1, e.hf || 0)) * 100) / 100); }
    // le silo : la drêche, l'hélice de la vis, la vanne, la remorque, les mesures
    for (const el of monde.querySelectorAll("[data-silon]")) { const e = o(el, "data-silon"); if (!e) continue; const g = SY.geoSilo(e.niv, e.r, e.tour, e.charge); el.setAttribute("y", g.y); el.setAttribute("height", Math.max(0, 42 - g.y)); }
    for (const el of monde.querySelectorAll("[data-silovis]")) { const e = o(el, "data-silovis"); if (e) el.setAttribute("transform", `translate(${SY.geoSilo(0, 0, e.tour, 0).dx} 0)`); }
    for (const el of monde.querySelectorAll("[data-silov]")) { const e = o(el, "data-silov"); if (e) el.setAttribute("x", SY.geoSilo(0, e.r, 0, 0).vx); }
    for (const el of monde.querySelectorAll("[data-silor]")) { const e = o(el, "data-silor"); if (!e) continue; const g = SY.geoSilo(0, 0, 0, e.charge); el.setAttribute("y", g.ry); el.setAttribute("height", g.rh); }
    for (const el of monde.querySelectorAll("[data-silot]")) { const e = o(el, "data-silot"); if (e) el.textContent = Math.round((e.niv || 0) * 100) + " %"; }
    for (const el of monde.querySelectorAll("[data-siloc]")) { const e = o(el, "data-siloc"); if (e) el.textContent = e.remorque ? "remorque " + Math.round(e.charge || 0) + " kg" : "pas de remorque"; }
    for (const el of monde.querySelectorAll("[data-silotr]")) { const e = o(el, "data-silotr"); if (e) el.textContent = (e.tours || 0) + " tours de vis"; }
    // l'injection : le produit dans le bidon, l'eau passée, le produit injecté, le dosage
    for (const el of monde.querySelectorAll("[data-injb]")) { const e = o(el, "data-injb"); if (!e) continue; const g = SY.geoInjection(e.bidon); el.setAttribute("y", g.y); el.setAttribute("height", g.h); }
    for (const el of monde.querySelectorAll("[data-injbt]")) { const e = o(el, "data-injbt"); if (e) el.textContent = "bidon " + Math.round(e.bidon || 0) + " %"; }
    for (const el of monde.querySelectorAll("[data-injv]")) { const e = o(el, "data-injv"); if (e) el.textContent = "eau " + (Number(e.vol) || 0).toFixed(3).replace(".", ",") + " m³"; }
    for (const el of monde.querySelectorAll("[data-injp]")) { const e = o(el, "data-injp"); if (e) el.textContent = "produit " + (Number(e.prod) || 0).toFixed(1).replace(".", ",") + " mL"; }
    for (const el of monde.querySelectorAll("[data-injd]")) { const e = o(el, "data-injd"); if (e) el.textContent = "dosage " + (e.dosage == null ? "—" : Number(e.dosage).toFixed(1).replace(".", ",") + " mL/m³"); }
    for (const el of monde.querySelectorAll("[data-aff]")) {
      const e = o(el, "data-aff"); if (!e || !e.alim || e.err || e.val == null) continue;
      const pc = schema.pieces.find((q) => q.id === el.getAttribute("data-aff")), dec = pc ? Math.max(0, Math.min(3, Math.round(Number(M.parametres(pc).dec) || 0))) : 1;
      el.textContent = Number(e.val).toFixed(dec).replace(".", ",");
    }
    for (const el of monde.querySelectorAll("[data-temp]")) { const e = o(el, "data-temp"); if (e) el.textContent = Math.round(e.temp || 0) + "°"; }
    // la salle de spectacle : le thermomètre, la température, ce que le pupitre affiche ; l'entrée analogique du TSX
    for (const el of monde.querySelectorAll("[data-salt]")) { const e = o(el, "data-salt"); if (e) el.textContent = SY.frT(e.temp); }
    for (const el of monde.querySelectorAll("[data-salh]")) { const e = o(el, "data-salh"); if (!e) continue; const g = SY.geoThermo(e.temp); el.setAttribute("y", g.y); el.setAttribute("height", g.h); }
    for (const el of monde.querySelectorAll("[data-salp]")) { const e = o(el, "data-salp"); if (e) el.textContent = "θ " + (e.apiActif && e.tLue != null ? SY.frT(e.tLue) : "—"); }
    for (const el of monde.querySelectorAll("[data-iw]")) { const e = o(el, "data-iw"); if (e) el.textContent = SY.ioTsx(e); }
    // le banc Harmotris : le thermomètre du coffret, l'afficheur du neutre
    for (const el of monde.querySelectorAll("[data-hat]")) { const e = o(el, "data-hat"); if (e) el.textContent = SY.frT(e.temp); }
    for (const el of monde.querySelectorAll("[data-hah]")) { const e = o(el, "data-hah"); if (!e) continue; const g = SY.geoHarmo(e.temp); el.setAttribute("y", g.y); el.setAttribute("height", g.h); }
    for (const el of monde.querySelectorAll("[data-han]")) { const e = o(el, "data-han"); if (e) el.textContent = "IN " + SY.frBar(e.iN) + " A"; }
    for (const el of monde.querySelectorAll("[data-hatn]")) { const e = o(el, "data-hatn"); if (e) el.textContent = "θN " + SY.frT(e.tN); }
    for (const el of monde.querySelectorAll("[data-tsonde]")) { const e = o(el, "data-tsonde"); if (e && e.temp != null) el.textContent = Math.round(e.temp) + " °C"; }
    for (const el of monde.querySelectorAll("[data-pvr]")) { const e = o(el, "data-pvr"); if (e && e.alim && e.sonde) el.textContent = String(Math.round(e.pv == null ? 0 : e.pv)); }
    for (const el of monde.querySelectorAll("[data-out]")) { const e = o(el, "data-out"); if (e) el.classList.toggle("on-s", !!(e.alim && e.sortie)); }
    for (const el of monde.querySelectorAll("[data-ma]")) { const e = o(el, "data-ma"); if (e && e.alim) el.textContent = SY.frBar(e.mA) + " mA"; }
    for (const el of monde.querySelectorAll("[data-tapis]")) {
      const e = o(el, "data-tapis"); if (!e) continue;
      const g = SY.geoTapis(e.pos, el.getAttribute("data-ecart"), el.getAttribute("data-nb"));
      el.querySelectorAll("[data-caisse]").forEach((r, j) => { const x = g.cx[j]; if (x == null) r.style.display = "none"; else { r.style.display = ""; r.setAttribute("x", Math.round((x - 19.2) * 10) / 10); } });
      const pc = el.closest(".pc"), b = pc && pc.querySelector("[data-bande]"), rl = pc && pc.querySelector("[data-roul]");
      if (b) b.style.strokeDashoffset = g.off;
      if (rl) rl.setAttribute("transform", `rotate(${g.a} -120 0)`);
    }
    for (const el of monde.querySelectorAll("[data-tige]")) { const e = o(el, "data-tige"); if (e) el.setAttribute("transform", SY.geoTri(e.r).tige); }
    for (const el of monde.querySelectorAll("[data-lisse]")) { const e = o(el, "data-lisse"); if (e) el.setAttribute("d", `M0 -22V${SY.geoBarriere(e.pos).y}`); }
    for (const el of monde.querySelectorAll("[data-voies]")) {
      const e = o(el, "data-voies"); if (!e) continue;
      el.querySelectorAll("[data-voiture]").forEach((g, j) => { const x = (e.voitures || [])[j]; if (x == null) g.style.display = "none"; else { g.style.display = ""; g.setAttribute("transform", SY.geoVoiture(x)); } });
    }
    for (const el of monde.querySelectorAll("[data-cabine]")) { const e = o(el, "data-cabine"); if (e) el.setAttribute("transform", SY.geoCabine(e.pos).t); }
    for (const el of monde.querySelectorAll("[data-cable]")) { const e = o(el, "data-cable"); if (e) el.setAttribute("d", SY.geoCabine(e.pos).cable); }
    for (const el of monde.querySelectorAll("[data-volet]")) { const e = o(el, "data-volet"); if (e) el.setAttribute("transform", SY.geoTri(e.r).volet); }
  }

  /* ---------- vue : zoom et déplacement ---------- */
  function appliquerVue() {
    const t = `translate(${Math.round(vue.x * 10) / 10} ${Math.round(vue.y * 10) / 10}) scale(${Math.round(vue.z * 1000) / 1000})`;
    monde.setAttribute("transform", t); fond.setAttribute("transform", t);
    const r = svg.getBoundingClientRect();
    const x0 = Math.floor(-vue.x / vue.z / G) * G - G, y0 = Math.floor(-vue.y / vue.z / G) * G - G;
    grilleR.setAttribute("x", x0); grilleR.setAttribute("y", y0);
    grilleR.setAttribute("width", Math.ceil(r.width / vue.z) + 3 * G); grilleR.setAttribute("height", Math.ceil(r.height / vue.z) + 3 * G);
    grilleR.style.display = vue.z < 0.45 ? "none" : "";
    $("sc-zoom").textContent = Math.round(vue.z * 100) + " %";
  }
  function zoomer(f, sx, sy) {
    const z2 = clamp(vue.z * f, Math.min(0.25, vue.z), 5);
    const wx = (sx - vue.x) / vue.z, wy = (sy - vue.y) / vue.z;
    vue.x = sx - wx * z2; vue.y = sy - wy * z2; vue.z = z2; appliquerVue();
  }
  function zoomCentre(f) { const r = svg.getBoundingClientRect(); zoomer(f, r.width / 2, r.height / 2); }
  function ajusterVue(s) {
    s = s || schema;
    const r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
    const vide = !s.pieces.length && !s.fils.length;
    // la machine en grand prend un côté ou le bas de la feuille : on cadre le schéma dans ce qui reste (si elle est en bas, sans le petit symbole de la machine, déjà dessinée en grand)
    const mg = MA.marges(), elec = mg.bas > 100 && !vide ? s.pieces.filter((pc) => !PO.test(pc.type)) : [];   // machine en bas : la hauteur manque
    const b = vide ? [0, 0, 40, 26] : M.bornesDe(elec.length ? Object.assign({}, s, { pieces: elec }) : s);
    const an = document.body.classList.contains("watt") ? (window.innerWidth > 980 ? [document.body.classList.contains("harmo") ? 286 : 266, 0] : [0, document.body.classList.contains("harmo") ? 460 : 372]) : [0, 0];   // la place de l'afficheur de l'analyseur de réseau
    const haut = mg.haut + (doc.type === "service" && window.innerWidth > 980 ? 64 : 0);   // mise en service : le haut du schéma (le réseau, où l'on mesure) reste sous la bulle des messages
    const bas = (window.innerWidth <= 980 ? 50 : 0) + mg.bas + an[1], W = r.width - mg.droite - an[0], H = r.height - bas - haut;   // en bas : le panneau du téléphone, la machine
    const x0 = b[0] * G - 60, y0 = b[1] * G - 40, w = (b[2] - b[0]) * G + 110, h = (b[3] - b[1]) * G + 80;
    const z = vide ? (r.width < 600 ? 1.4 : 1.5) : clamp(Math.min(W / w, H / h), 0.12, 2);   // feuille vide : des symboles assez gros pour les viser, surtout au doigt
    vue.z = z; vue.x = (vide ? Math.max(8, (W - w * z) / 2) : (W - w * z) / 2) - x0 * z; vue.y = haut + Math.max(4, (H - h * z) / 2) - y0 * z;
    appliquerVue();
  }

  /* =====================================================================
     LE SCHÉMA : pièces, fils, historique, sauvegarde
     ===================================================================== */
  const pieceParId = (id) => schema.pieces.find((p) => p.id === id) || null;
  const filParId = (id) => schema.fils.find((f) => f.id === id) || null;
  function filChoisiSeul() { if (sel.size !== 1) return null; return filParId([...sel][0]); }
  function pieceChoisieSeule() { if (sel.size !== 1) return null; return pieceParId([...sel][0]); }

  function commit() {
    netEdit = null;
    const j = JSON.stringify(schema);
    if (histo[hpos] !== j) { histo.splice(hpos + 1); histo.push(j); if (histo.length > 150) histo.shift(); hpos = histo.length - 1; }
    sauverBientot(); rendre(); majPanneau(); majBoutons();
  }
  function chargerSchema(s, garderVue) {   // rend vrai si le schéma qui était sur la feuille libre est maintenant dans « Mes schémas »
    const garde = doc.type === "libre" && proteger(s); pret = true;
    prep = null; compteId = null; if (outil === "panne") outil = "fleche";
    schema = s; sel.clear(); brouillon = null; geste = null; netEdit = null; resultatDefi = null; indiceVu = false; premiereReussite = null;
    if (doc.type !== "depannage" && doc.type !== "lecture") marques = [];
    histo = [JSON.stringify(schema)]; hpos = 0;
    if (!garderVue) ajusterVue();
    sauverBientot(); rendre(); majPanneau(); majBoutons();
    return garde;
  }
  function annuler() { if (sim || hpos <= 0) return; const dm = schema.dim, ha = schema.armoire; hpos--; schema = JSON.parse(histo[hpos]); if (dm) schema.dim = dm; else delete schema.dim; if (ha) schema.armoire = ha; else delete schema.armoire; sel.clear(); brouillon = null; netEdit = null; sauverBientot(); rendre(); majPanneau(); majBoutons(); }
  function refaire() { if (sim || hpos >= histo.length - 1) return; const dm = schema.dim, ha = schema.armoire; hpos++; schema = JSON.parse(histo[hpos]); if (dm) schema.dim = dm; else delete schema.dim; if (ha) schema.armoire = ha; else delete schema.armoire; sel.clear(); netEdit = null; sauverBientot(); rendre(); majPanneau(); majBoutons(); }
  let tSauve = 0;
  function sauverBientot() { clearTimeout(tSauve); tSauve = setTimeout(sauver, 250); }
  // pret : un schéma est arrivé sur la feuille. Avant (la page s'ouvre), elle est vide : l'enregistrer effacerait celle de l'élève.
  // ecrit : ce que cet onglet a enregistré en dernier, et où ; si la mémoire a changé depuis, un autre onglet y a travaillé
  let sansPlace = false, pret = false, ecrit = { k: "", j: "" };
  const cleDoc = () => (doc.type === "defi" ? CLE.defi(doc.defi) : doc.type === "libre" ? CLE.libre : "");
  const rienDeNeuf = () => !pret || (ecrit.k !== "" && ecrit.k === cleDoc() && ecrit.j === JSON.stringify(schema));
  function sauver() {
    clearTimeout(tSauve); if (!pret) return; let ok = true;
    const k = cleDoc();
    if (k) {
      const libre = doc.type === "libre", j = JSON.stringify(schema);
      if (libre && ecrit.k === k && localStorage.getItem(k) !== ecrit.j) proteger(schema);   // ouvert aussi dans un autre onglet : son schéma passe dans « Mes schémas »
      ok = garder(k, schema) || (allegerCopies() && garder(k, schema)); ecrit = ok ? { k, j } : { k: "", j: "" };
      if (libre) garder(CLE.libreEx, doc.exemple || "");
    }
    garder(CLE.dernier, doc); directMarquer();
    if (ok) sansPlace = false;
    else if (!sansPlace && schema.pieces.length) { sansPlace = true; bulle("Ce navigateur n'a plus de place : ton schéma n'est plus gardé tout seul. Exporte-le (<b>Fichier</b>, « Exporter le fichier »), ou supprime d'anciens schémas dans « Mes schémas ».", 12000); }
  }
  /* la feuille libre : une seule, gardée toute seule dans ce navigateur. Quand un autre schéma prend sa place (exemple, lien, fichier, feuille
     neuve), celui qui y était passe d'abord dans « Mes schémas ». Un exemple qu'on n'a pas touché n'est pas copié. */
  const enTexte = (o) => { try { return JSON.stringify(M.valider(o)); } catch (e) { return ""; } };
  const estAuto = (c) => !!c.auto || / \((copie automatique|gardé)\)$/.test(c.nom || "");
  function proteger(neuf) {
    const a = lireMien(CLE.libre), j = a && Array.isArray(a.pieces) && a.pieces.length ? enTexte(a) : "";
    if (!j || j === enTexte(neuf) || X.EXEMPLES.some((e) => enTexte(e.construire()) === j)) return false;
    return ajouterCopie(JSON.parse(j), (a.titre || "Mon schéma") + " (copie automatique)", true);
  }
  function ajouterCopie(sc, nom, auto) {
    const L = lireMien(CLE.copies) || [], j = enTexte(sc);
    if (auto && L.some((c) => enTexte(c.schema) === j)) return true;
    L.unshift(Object.assign({ id: Date.now(), nom, t: Date.now(), schema: JSON.parse(j) }, auto ? { auto: true } : null));
    // douze copies automatiques au plus, la plus vieille part ; un schéma que l'élève a enregistré lui-même n'est jamais effacé pour faire de la place
    for (const c of L.filter(estAuto).slice(12)) L.splice(L.indexOf(c), 1);
    while (!garder(CLE.copies, L)) { const i = L.map(estAuto).lastIndexOf(true); if (i < 1) return false; L.splice(i, 1); }   // plus de place : les copies automatiques partent d'abord
    return true;
  }
  function allegerCopies() { const L = lireMien(CLE.copies) || [], R = L.filter((c) => !estAuto(c)); return R.length < L.length && garder(CLE.copies, R); }
  function retourLibre() {   // en quittant un défi, un dépannage, une lecture, une mise en service : la feuille libre comme on l'avait laissée
    let l = null; const sv = lireMien(CLE.libre), ex = lireMien(CLE.libreEx); if (sv) { try { l = M.valider(sv); } catch (e) { l = null; } }
    doc = { type: "libre" }; if (l && ex) doc.exemple = String(ex);
    chargerSchema(l || M.nouveau());
  }
  function quitterDoc() {   // avant d'ouvrir un autre schéma
    if (doc.type === "defi") { sauver(); doc = { type: "libre" }; cpltProf = null; }
    else if (doc.type === "depannage") { depEtat = null; marques = []; depProf = null; doc = { type: "libre" }; }
    else if (doc.type === "lecture") { lecEtat = null; marques = []; doc = { type: "libre" }; }
    else if (doc.type === "service") { svEtat = null; marques = []; megohm = false; doc = { type: "libre" }; }
    else { sauver(); delete doc.exemple; }
  }
  // un exemple ouvert : ce qu'il fait et quoi actionner restent sous les yeux (avant, il fallait rouvrir la fenêtre des exemples)
  const exempleOuvert = () => (doc.type === "libre" && doc.exemple && schema.pieces.length ? X.EXEMPLES.find((e) => e.id === doc.exemple) || null : null);
  const carteExemple = () => { const e = exempleOuvert(); return e ? `<div class="pn-carte pn-ex"><h3>Ce que fait ce schéma</h3><p>${esc(e.resume)}</p></div>` : ""; };

  /* ---------- nouvelle pièce : repère, numéros, tension par défaut ---------- */
  function tensionParDefaut() {
    const P = schema.pieces;
    if (P.some((q) => q.type === "transfo")) return (M.parametres(P.find((q) => q.type === "transfo")).sec || 24) + "~";
    if (P.some((q) => q.type === "alim" && q.p && q.p.pot === "+24") && !P.some((q) => q.type === "alim" && q.p && /^(L|N)$/.test(q.p.pot))) return "24=";
    const c = P.find((q) => (M.BOBINES.indexOf(q.type) >= 0 || q.type === "voyant") && q.p && q.p.tension);
    return c ? c.p.tension : "230~";
  }
  function famille(type) {
    if (type === "poles") return "bobine";
    if (type === "contact_tno" || type === "contact_tnf") return "tempo";
    if (type === "contact_th_nf" || type === "contact_th_no") return "thermique";
    if (type === "contact_no" || type === "contact_nf") return "bobine";
    if (type === "mn") return "disjoncteur";   // la bobine MN prend le repère de son disjoncteur
    return null;
  }
  function familleDe(pc) {
    if (pc.type === "bobine" || pc.type === "relais") return "bobine";
    if (M.TEMPOS.indexOf(pc.type) >= 0) return "tempo";
    if (pc.type === "thermique" || pc.type === "disj_moteur") return "thermique";
    if (pc.type === "disjoncteur") return "disjoncteur";
    return null;
  }
  function retenir(pc) { const f = familleDe(pc); if (f && pc.ref) { dernierRef[f] = pc.ref; if (f === "tempo") dernierRef.bobine = pc.ref; } }
  function refPourLien(type) {
    const fam = famille(type), L0 = M.appareilsPour(schema, type);
    const bob = (r) => schema.pieces.some((q) => q.ref === r && M.BOBINES.indexOf(q.type) >= 0);
    const L = L0.filter(bob).concat(L0.filter((r) => !bob(r)));
    if (dernierRef[fam] && L.indexOf(dernierRef[fam]) >= 0) return dernierRef[fam];
    if (L.length) return L.filter(bob).length ? L.filter(bob)[L.filter(bob).length - 1] : L[0];
    return type === "contact_th_nf" || type === "contact_th_no" ? "F1" : type === "contact_tno" || type === "contact_tnf" ? "KA1" : type === "mn" ? "Q1" : "KM1";
  }
  function nouvellePiece(item, g, fantome) {
    const T = M.TYPES[item.type], p = Object.assign({}, item.p || {});
    const rot = item.rot != null ? item.rot : (T.rotDefaut ? T.rotDefaut(Object.assign({}, T.p, p)) : 0);
    const pc = { id: fantome ? "fantome" : M.nouvelId(schema, "p"), type: item.type, x: g[0], y: g[1], rot, ref: "", p };
    if (T.lien) pc.ref = refPourLien(item.type); else if (T.pref) pc.ref = fantome ? T.pref + "?" : M.prochainRef(schema, T.pref);
    if (!fantome) {
      if (M.AVEC_NUM.indexOf(item.type) >= 0) { const n = M.numeroContact(schema, pc); if (n) pc.p.num = n; }
      if (T.p.tension !== undefined && !p.tension) pc.p.tension = tensionParDefaut();
      if (item.type === "automate") pc.prog = SA.progDefaut();
      if (pc.type === "chaudiere") {   // la chaudière nomme son brûleur et le moteur de sa pompe alimentaire
        const br = schema.pieces.find((q) => q.type === "bruleur" && q.ref), mo = schema.pieces.find((q) => /^moteur/.test(q.type) && q.ref);
        if (br && !p.bruleur) pc.p.bruleur = br.ref; if (mo && !p.pompe) pc.p.pompe = mo.ref;
      } else if (T.cat === "po" && pc.type !== "station" && pc.type !== "spbe" && pc.type !== "salle" && pc.type !== "harmotris") { const mo = schema.pieces.find((q) => /^moteur/.test(q.type) && q.ref); if (mo && !p.moteur) pc.p.moteur = mo.ref; }
    }
    return pc;
  }
  /* ---------- l'aimant : le symbole qu'on pose se range et se relie tout seul ----------
     - une de ses bornes est juste en face d'une borne libre (même colonne ou même ligne, rien entre les deux, 8 carreaux
       au plus), ou à 4 carreaux au plus d'un fil : le fil se tire tout seul ;
     - à un carreau près (deux au doigt), le symbole se range dans l'alignement ;
     - face à un appareil à plusieurs pôles, c'est tous les pôles ou rien (jamais décalé d'un pôle) ;
     - posé sur un fil droit (ses deux bornes dessus), il s'insère dans le fil, qui est coupé entre ses bornes.
     Pendant qu'on vise, les fils qui seront tirés sont dessinés en pointillés verts. Annuler (Ctrl+Z) enlève le tout. */
  const FACE = { n: "s", s: "n", e: "o", o: "e" }, VERS = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
  const surSeg = (x, y, a, b) => (a[0] === b[0] ? x === a[0] && y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1]) : a[1] === b[1] && y === a[1] && x >= Math.min(a[0], b[0]) && x <= Math.max(a[0], b[0]));
  const surUnFil = (x, y) => schema.fils.some((f) => f.pts.some((q, i) => i + 1 < f.pts.length && surSeg(x, y, q, f.pts[i + 1])));
  function accroches(pc) {   // pc : la pièce (ou son fantôme), à sa place → { liens : [[x1, y1, x2, y2]], coupe : { f, i } ou null }
    const T = M.bornesAbs(pc), autres = schema.pieces.filter((q) => q.id !== pc.id), B = [], liens = [];
    let touche = 0;
    for (const q of autres) for (const b of M.bornesAbs(q)) B.push({ x: b.x, y: b.y, d: b.d, q });
    for (const t of T) {
      const v = VERS[t.d]; if (!v) continue;
      if (B.some((b) => b.x === t.x && b.y === t.y) || surUnFil(t.x, t.y)) { touche++; continue; }   // déjà reliée, rien qu'en se posant
      for (let k = 1; k <= 8; k++) {
        const x = t.x + v[0] * k, y = t.y + v[1] * k, b = B.find((o) => o.x === x && o.y === y);
        if (b) { if (b.d === FACE[t.d] && !surUnFil(x, y)) liens.push([t.x, t.y, x, y, 1, t.d, b.q]); break; }   // une borne : en face et libre, sinon on s'arrête
        if (surUnFil(x, y)) { if (k <= 4) liens.push([t.x, t.y, x, y, 0]); break; }                 // un fil tout près : on s'y relie
        if (T.some((o) => o.x === x && o.y === y) || autres.some((q) => { const c = M.boiteAbs(q); return x > c[0] && x < c[2] && y > c[1] && y < c[3]; })) break;   // un symbole en travers
      }
    }
    // alignement franc seulement : face à un symbole, toutes les bornes libres de ce côté sont prises (les siennes, ou celles de l'autre).
    // Sinon on relierait de travers, décalé d'un pôle (L1 sur le pôle 2) : dans ce cas, aucun fil.
    // « decale » : plusieurs pôles reliés, mais pas à partir de la première borne de l'autre (L2, L3, N au lieu de L1, L2, L3) : permis, mais on préfère mieux.
    const libre = (b) => !surUnFil(b.x, b.y), par = new Map();
    let decale = false;
    for (const L of liens) if (L[4]) { const k = L[5] + L[6].id; if (!par.has(k)) par.set(k, []); par.get(k).push(L); }
    for (const g of par.values()) {
      const d = g[0][5], miens = T.filter((t) => t.d === d && libre(t) && !B.some((b) => b.x === t.x && b.y === t.y)).length, S = M.bornesAbs(g[0][6]).filter((b) => b.d === FACE[d] && libre(b));
      if (g.length !== miens && g.length !== S.length) for (const L of g) liens.splice(liens.indexOf(L), 1);
      else if (g.length >= 2 && g.length < S.length && !g.some((L) => L[2] === S[0].x && L[3] === S[0].y)) decale = true;
    }
    let coupe = null;
    if (T.length === 2 && !liens.length) for (const f of schema.fils) { for (let i = 0; i + 1 < f.pts.length; i++) if (surSeg(T[0].x, T[0].y, f.pts[i], f.pts[i + 1]) && surSeg(T[1].x, T[1].y, f.pts[i], f.pts[i + 1])) { coupe = { f, i }; break; } if (coupe) break; }
    return { liens, coupe, touche, decale };
  }
  function chevauche(pc) {   // sa boîte mord sur celle d'un autre symbole
    const a = M.boiteAbs(pc);
    return schema.pieces.some((q) => { if (q.id === pc.id) return false; const c = M.boiteAbs(q); return a[0] < c[2] && a[2] > c[0] && a[1] < c[3] && a[3] > c[1]; });
  }
  const pareil = (pts) => pts.every((q, i) => i + 1 >= pts.length || schema.fils.some((f) => f.pts.some((r, j) => j + 1 < f.pts.length && surSeg(q[0], q[1], r, f.pts[j + 1]) && surSeg(pts[i + 1][0], pts[i + 1][1], r, f.pts[j + 1]))));   // ce fil existe déjà, d'un bout à l'autre
  const PRES = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], PRES_DOIGT = PRES.concat([[2, 0], [-2, 0]]);   // au doigt on vise moins juste : deux carreaux de côté
  function aimant(item, g, doigt) {   // où poser : là où on vise, ou à un carreau de là si c'est mieux aligné
    let mieux = null;
    for (const d of doigt ? PRES_DOIGT : PRES) {
      const pc = nouvellePiece(item, [g[0] + d[0], g[1] + d[1]], true), a = accroches(pc), ici = !d[0] && !d[1];
      if (!ici && chevauche(pc)) continue;   // on ne le pousse pas sur un autre symbole
      const n = (ici ? a.liens.length : a.liens.filter((L) => L[4]).length) + (a.coupe ? 2 : 0);   // on ne déplace le symbole que pour l'aligner sur des bornes ou sur un fil à couper, pas pour l'approcher d'un fil
      const note = 4 * n - (a.decale ? 2 : 0) + (ici ? 1 : 0);   // à nombre de fils égal : plutôt sans décalage de pôle, puis plutôt là où on a visé
      if (n && (!mieux || note > mieux.note)) mieux = { g: [pc.x, pc.y], n, note, liens: a.liens, coupe: a.coupe };
      if (ici && (n || a.touche) && !a.decale) break;   // déjà relié ou déjà en contact là où il est : on ne le bouge pas
    }
    return mieux || { g, n: 0, liens: [], coupe: null };
  }
  function placer(item, g, encore, doigt) {
    const pc = nouvellePiece(item, aimant(item, g, doigt).g, false);
    schema.pieces.push(pc); retenir(pc);
    const ac = accroches(pc); let relie = "";
    if (ac.coupe) {   // posé sur un fil : le fil est coupé entre ses deux bornes
      const f = ac.coupe.f, i = ac.coupe.i, q = f.pts[i], T = M.bornesAbs(pc), d = (t) => Math.abs(t.x - q[0]) + Math.abs(t.y - q[1]), un = d(T[0]) <= d(T[1]) ? T[0] : T[1], deux = un === T[0] ? T[1] : T[0];
      const w1 = M.nettoyer(f.pts.slice(0, i + 1).concat([[un.x, un.y]])), w2 = M.nettoyer([[deux.x, deux.y]].concat(f.pts.slice(i + 1)));
      schema.fils = schema.fils.filter((x) => x !== f);
      for (const w of [w1, w2]) if (w.length >= 2) schema.fils.push({ id: M.nouvelId(schema, "f"), pts: w });
      relie = " et inséré dans le fil";
    }
    for (const L of ac.liens) schema.fils.push({ id: M.nouvelId(schema, "f"), pts: [[L[0], L[1]], [L[2], L[3]]] });
    if (ac.liens.length) relie = ` et relié tout seul (${ac.liens.length} fil${ac.liens.length > 1 ? "s" : ""})`;
    sel = new Set([pc.id]);
    if (!encore) choisirOutil("fleche");
    commit();
    if (relie) { bulle(`${esc(pc.ref || M.TYPES[pc.type].court)} posé${relie}. ${ac.coupe ? "«\u00a0Annuler\u00a0» si ce n'est pas ce que tu voulais." : "Un fil en trop\u00a0? Touche-le, puis «\u00a0Supprimer\u00a0»."}`, 5000); return; }
    bulle(M.TYPES[pc.type].lien ? `${pc.ref} posé. Son repère dit à quel appareil il appartient : change-le dans le panneau si besoin.`
      : pc.type === "automate" ? `${pc.ref} posé. Câble son alimentation (${M.parametres(pc).alim === "230" ? "L, N : 230 V" : "+24V, 0V"}), ses entrées et ses sorties, puis « Programmer » dans le panneau.`
      : pc.type === "variateur" ? `${pc.ref} posé. Réseau sur L1, L2, L3, moteur sur U, V, W ; LI1 (avant) et LI2 (arrière) reçoivent son +24V.`
      : pc.type === "module" ? `${pc.ref} posé. A1-A2 : son alimentation ; S11-S12 et S21-S22 : un contact de l'arrêt d'urgence chacun ; S33-S34 : le bouton de réarmement et les contacts NF des contacteurs.`
      : pc.type === "regulateur" ? `${pc.ref} posé. L, N : 230 V ; sa sortie + et − va sur l'entrée A1+ A2− du relais statique ; T1, T2 : la sonde PT100.`
      : pc.type === "ssr" ? `${pc.ref} posé. Sa sortie (1/L1, 2/T1) est en série avec la résistance ; son entrée (A1+, A2−) reçoit la sortie du régulateur.`
      : pc.type === "sonde" ? `${pc.ref} posé. Ses deux fils vont sur T1 et T2 du régulateur ; le four la nomme dans son réglage « Sonde ».`
      : pc.type === "transmetteur" ? `${pc.ref} posé. Son + au +24V du variateur, son − sur AI3 ; la partie opérative le nomme dans son réglage « Transmetteur ».`
      : pc.type === "moteur2v" ? `${pc.ref} posé. Petite vitesse : le réseau sur 1U, 1V, 1W. Grande vitesse : le réseau sur 2U, 2V, 2W, et 1U, 1V, 1W reliées entre elles.`
      : pc.type === "frein" ? `${pc.ref} posé. Sa bobine (A1-A2) desserre le frein : alimente-la en même temps que le moteur, par un contact 43-44 de chaque contacteur du moteur. Sur le monte-charge : réglage « Frein du treuil ».`
      : pc.type === "demarreur" ? `${pc.ref} posé. Réseau sur 1/L1, 3/L2, 5/L3, moteur sur 2/T1, 4/T2, 6/T3 ; RUN reçoit son +24V (par un contact) pour démarrer.`
      : pc.type === "pressostat" || pc.type === "flotteur" || pc.type === "thermostat" ? `${pc.ref} posé. Il suit ${pc.type === "pressostat" ? "la pression" : pc.type === "flotteur" ? "le niveau d'eau" : "la température"} de la partie opérative (réglage « Monté sur ») ; règle son seuil dans le panneau. Un deuxième contact du même appareil : pose-en un autre avec le même repère.`
      : pc.type === "bruleur" ? `${pc.ref} posé. L, N : sa commande 230 V (par les sécurités) ; SERV et DEF donnent la phase quand la flamme brûle, ou quand il est en sécurité. La chaudière le nomme (« Brûleur »).`
      : pc.type === "afficheur" ? `${pc.ref} posé. L, N : 230 V ; en bas, le transmetteur 4-20 mA (son + sur +24V, son − sur mA) ou la sonde PT100 ; à droite, ses deux relais de seuil (11-14, 21-24).`
      : pc.type === "avertisseur" ? `${pc.ref} posé. Il sonne quand il reçoit sa tension (X1-X2), comme un voyant.`
      : `${pc.ref || M.TYPES[pc.type].court} posé. Pose le suivant en face d'une de ses bornes : le fil se tire tout seul. Sinon, glisse d'une borne à une autre.`, 4500);
  }

  /* ---------- fils ---------- */
  function ajusterBout(orig, end, dx, dy) {
    let P = copie(orig);
    const i = end === 0 ? 0 : P.length - 1, j = end === 0 ? 1 : P.length - 2;
    const A = P[i], B = P[j], vert = A[0] === B[0], horiz = A[1] === B[1];
    const N = [A[0] + dx, A[1] + dy];
    P[i] = N;
    if (P.length >= 3) {
      if (vert && !horiz) P[j] = [B[0] + dx, B[1]];
      else if (horiz && !vert) P[j] = [B[0], B[1] + dy];
    } else if (N[0] !== B[0] && N[1] !== B[1]) {
      let coins;
      if (vert || (!horiz && Math.abs(N[1] - B[1]) >= Math.abs(N[0] - B[0]))) { const ym = Math.round((N[1] + B[1]) / 2); coins = [[N[0], ym], [B[0], ym]]; }
      else { const xm = Math.round((N[0] + B[0]) / 2); coins = [[xm, N[1]], [xm, B[1]]]; }
      P = end === 0 ? [N].concat(coins, [B]) : [B].concat(coins.reverse(), [N]);
    }
    return P;
  }
  function routeVers(c, dArr) {
    const pts = brouillon.pts, last = pts[pts.length - 1];
    if (c[0] === last[0] && c[1] === last[1]) return [];
    if (pts.length === 1) return M.router(last, brouillon.dir, c, dArr || null, schema).slice(1);
    const prev = pts[pts.length - 2], dernierVertical = prev[0] === last[0];
    if (c[0] === last[0] || c[1] === last[1]) return [c];
    return dernierVertical ? [[c[0], last[1]], c] : [[last[0], c[1]], c];
  }
  function cibleFil(w, r, sauf) {
    const bo = borneA(w, r);
    if (bo && !(sauf && bo.b.x === sauf[0] && bo.b.y === sauf[1])) return { pt: [bo.b.x, bo.b.y], d: bo.b.d, borne: true };
    const fh = filA(w, r);
    if (fh) {
      const a = fh.f.pts[fh.i], b = fh.f.pts[fh.i + 1], g = grilleDe(w);
      const pt = a[0] === b[0] ? [a[0], clamp(g[1], Math.min(a[1], b[1]), Math.max(a[1], b[1]))] : [clamp(g[0], Math.min(a[0], b[0]), Math.max(a[0], b[0])), a[1]];
      if (!(sauf && pt[0] === sauf[0] && pt[1] === sauf[1])) return { pt, d: null, borne: false };
    }
    return null;
  }
  function finirFil(c) {
    const pts = M.nettoyer(brouillon.pts.concat(routeVers(c.pt, c.d)));
    brouillon = null; curseur = null;
    if (pts.length >= 2 && pareil(pts)) { rendre(); bulle("Ce fil est déjà tiré : ces deux points sont reliés.", 3000); }
    else if (pts.length >= 2) { schema.fils.push({ id: M.nouvelId(schema, "f"), pts }); commit(); bulle(""); }
    else rendre();
  }

  /* ---------- actions d'édition ---------- */
  function supprimer() {
    if (sim) return;
    if (brouillon) { brouillon = null; rendre(); return; }
    if (!sel.size) { bulle("Choisis d'abord ce qu'il faut supprimer (clique dessus).", 2500); return; }
    schema.pieces = schema.pieces.filter((pc) => !sel.has(pc.id)); schema.fils = schema.fils.filter((f) => !sel.has(f.id));
    sel.clear(); commit();
  }
  function tourner() {
    if (sim) return;
    const fixe = (type) => !!(M.TYPES[type] && M.TYPES[type].sansRot);   // une partie opérative se dessine toujours à l'endroit
    if (outil === "placer" && aPlacer) { if (fixe(aPlacer.type)) return; aPlacer.rot = (((aPlacer.rot != null ? aPlacer.rot : nouvellePiece(aPlacer, [0, 0], true).rot) | 0) + 1) % 4; rendre(); return; }
    const L = [...sel].map(pieceParId).filter((pc) => pc && !fixe(pc.type));
    if (!L.length) { bulle(sel.size ? "Une partie opérative ne se tourne pas." : "Choisis d'abord un symbole à tourner.", 2500); return; }
    for (const pc of L) {
      const avant = M.bornesAbs(pc); pc.rot = ((pc.rot | 0) + 1) % 4; const apres = M.bornesAbs(pc);
      const dejaBouges = new Set();
      avant.forEach((a, i) => {
        const b = apres[i], dx = b.x - a.x, dy = b.y - a.y; if (!dx && !dy) return;
        for (const f of schema.fils) {
          if (sel.has(f.id)) continue;
          const n = f.pts.length - 1;
          if (!dejaBouges.has(f.id + ":0") && f.pts[0][0] === a.x && f.pts[0][1] === a.y) { f.pts = M.nettoyer(ajusterBout(f.pts, 0, dx, dy)); dejaBouges.add(f.id + ":0"); }
          else if (!dejaBouges.has(f.id + ":1") && f.pts[n][0] === a.x && f.pts[n][1] === a.y) { f.pts = M.nettoyer(ajusterBout(f.pts, 1, dx, dy)); dejaBouges.add(f.id + ":1"); }
        }
      });
    }
    commit();
  }
  let pressePapier = null;
  function copier() {
    const pieces = schema.pieces.filter((pc) => sel.has(pc.id)); if (!pieces.length && !sel.size) return false;
    const pts = new Set(); for (const pc of pieces) for (const b of M.bornesAbs(pc)) pts.add(b.x + "," + b.y);
    const fils = schema.fils.filter((f) => sel.has(f.id) || (pts.has(kk(f.pts[0])) && pts.has(kk(f.pts[f.pts.length - 1]))));
    pressePapier = M.cloner({ pieces, fils }); return true;
  }
  function coller(dx, dy) {
    if (!pressePapier || sim) return;
    dx = dx == null ? 3 : dx; dy = dy == null ? 3 : dy;
    const nouv = new Set(), carte = {};
    const ordre = pressePapier.pieces.slice().sort((a, b) => (M.TYPES[a.type].lien ? 1 : 0) - (M.TYPES[b.type].lien ? 1 : 0));
    for (const q0 of ordre) {
      const q = M.cloner(q0), T = M.TYPES[q.type];
      q.id = M.nouvelId(schema, "p"); q.x += dx; q.y += dy;
      if (!T.lien && T.pref) { const anc = q.ref; q.ref = carte[anc] || (carte[anc] = M.prochainRef(schema, T.pref)); }
      else if (T.lien && carte[q.ref]) q.ref = carte[q.ref];
      schema.pieces.push(q);
      if (M.AVEC_NUM.indexOf(q.type) >= 0) { const n = M.numeroContact(schema, q); if (n) q.p.num = n; }
      nouv.add(q.id);
    }
    for (const f0 of pressePapier.fils) { const f = { id: M.nouvelId(schema, "f"), pts: f0.pts.map((q) => [q[0] + dx, q[1] + dy]) }; schema.fils.push(f); nouv.add(f.id); }
    sel = nouv; commit();
  }
  function dupliquer() { if (copier()) coller(3, 3); }
  function toutChoisir() { sel = new Set(schema.pieces.map((p) => p.id).concat(schema.fils.map((f) => f.id))); rendre(); majPanneau(); majBoutons(); }
  function deplacerSel(dx, dy) {
    const L = [...sel].map(pieceParId).filter(Boolean); if (!L.length) return;
    initDeplacer(null, [0, 0]);
    appliquerDeplacement(dx, dy); finirDeplacement();
  }

  /* =====================================================================
     POINTEUR : souris, doigt, stylet
     ===================================================================== */
  const tactile = (e) => e.pointerType === "touch" || e.pointerType === "pen";
  function pointMonde(e) { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left - vue.x) / vue.z, (e.clientY - r.top - vue.y) / vue.z]; }
  const grilleDe = (w) => [Math.round(w[0] / G), Math.round(w[1] / G)];
  const rayon = (px) => Math.min(px / vue.z, G * 1.45);
  function borneA(w, r) {
    let best = null, bd = r;
    for (const pc of schema.pieces) for (const b of M.bornesAbs(pc)) { const d = Math.hypot(b.x * G - w[0], b.y * G - w[1]); if (d <= bd) { bd = d; best = { pc, b }; } }
    return best;
  }
  function pieceA(w, marge) {
    for (let i = schema.pieces.length - 1; i >= 0; i--) {
      const pc = schema.pieces[i], b = M.boiteAbs(pc);
      if (w[0] >= b[0] * G - marge && w[0] <= b[2] * G + marge && w[1] >= b[1] * G - marge && w[1] <= b[3] * G + marge) return pc;
    }
    return null;
  }
  function distSeg(p, a, b) {
    const vx = b[0] - a[0], vy = b[1] - a[1], L = vx * vx + vy * vy;
    let u = L ? ((p[0] - a[0]) * vx + (p[1] - a[1]) * vy) / L : 0; u = clamp(u, 0, 1);
    return Math.hypot(p[0] - a[0] - u * vx, p[1] - a[1] - u * vy);
  }
  function filA(w, r) {
    let best = null, bd = r;
    for (let k = schema.fils.length - 1; k >= 0; k--) {
      const f = schema.fils[k];
      for (let i = 0; i + 1 < f.pts.length; i++) { const d = distSeg(w, [f.pts[i][0] * G, f.pts[i][1] * G], [f.pts[i + 1][0] * G, f.pts[i + 1][1] * G]); if (d <= bd) { bd = d; best = { f, i }; } }
    }
    return best;
  }
  const ACTIONNABLES = new Set(["irve", "differentiel", "bp_no", "bp_nf", "arret_urgence", "selecteur", "interrupteur", "fdc_no", "fdc_nf", "capteur", "thermique", "contact_th_nf", "contact_th_no", "sectionneur", "disjoncteur", "disj_moteur", "fusible", "automate", "variateur", "demarreur", "potentiometre", "capteur3", "chariot", "cuve", "tapis", "tri",
    "pressostat", "flotteur", "thermostat", "bruleur", "afficheur", "chaudiere", "telerupteur", "compteur", "injection", "silo", "commutateur", "inter_sect", "salle", "gradateur", "mesure", "harmotris", "telecommande"]);
  const ELEC = /^(automate|variateur|demarreur|potentiometre|regulateur|afficheur|bruleur)$/, PO = /^(chariot|cuve|tapis|tri|barriere|montecharge|station|surpresseur|four|chaudiere|injection|silo|spbe|salle|harmotris)$/;
  const GRANDEUR = /^(pressostat|flotteur|thermostat)$/;   // pressostat, niveau, thermostat : un contact qui suit une grandeur
  const actionnable = (pc) => !!pc && ACTIONNABLES.has(pc.type) && !!pc.ref;

  function commencerPan(e) { geste = { type: "pan", sx: e.clientX, sy: e.clientY, vx: vue.x, vy: vue.y, bouge: false, pid: e.pointerId }; svg.style.cursor = "grabbing"; }
  function commencerPinch() {
    const L = [...pointeurs.entries()].filter(([id]) => !appuis.has(id)).map(([, p]) => p);
    if (L.length < 2) return;
    if (geste && geste.type === "deplacer" && geste.bouge) annulerDeplacement();
    if (geste && geste.appuiLong) clearTimeout(geste.appuiLong);
    const [a, b] = L, r = svg.getBoundingClientRect();
    geste = { type: "pinch", d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top, vx: vue.x, vy: vue.y, z0: vue.z };
  }
  function initDeplacer(e, w) {
    const pieces = [...sel].map(pieceParId).filter(Boolean), fils = [...sel].map(filParId).filter(Boolean);
    const pts = new Set(); for (const pc of pieces) for (const b of M.bornesAbs(pc)) pts.add(b.x + "," + b.y);
    const attaches = [];
    for (const f of schema.fils) {
      if (sel.has(f.id)) continue;
      const a = pts.has(kk(f.pts[0])), b = pts.has(kk(f.pts[f.pts.length - 1]));
      if (a && b) attaches.push({ f, tout: true, orig: copie(f.pts) }); else if (a) attaches.push({ f, end: 0, orig: copie(f.pts) }); else if (b) attaches.push({ f, end: 1, orig: copie(f.pts) });
    }
    geste = { type: "deplacer", depart: grilleDe(w), origP: pieces.map((pc) => [pc, pc.x, pc.y]), origF: fils.map((f) => [f, copie(f.pts)]), attaches, sx: e ? e.clientX : 0, sy: e ? e.clientY : 0, bouge: false };
  }
  function appliquerDeplacement(dx, dy) {
    for (const [pc, x, y] of geste.origP) { pc.x = x + dx; pc.y = y + dy; }
    for (const [f, o] of geste.origF) f.pts = o.map((q) => [q[0] + dx, q[1] + dy]);
    for (const a of geste.attaches) a.f.pts = a.tout ? a.orig.map((q) => [q[0] + dx, q[1] + dy]) : ajusterBout(a.orig, a.end, dx, dy);
    geste.dx = dx; geste.dy = dy; netEdit = null;
  }
  function annulerDeplacement() { if (!geste || geste.type !== "deplacer") return; appliquerDeplacement(0, 0); geste = null; rendre(); }
  function finirDeplacement() {
    for (const a of geste.attaches) a.f.pts = M.nettoyer(a.f.pts);
    for (const [f] of geste.origF) f.pts = M.nettoyer(f.pts);
    schema.fils = schema.fils.filter((f) => f.pts.length >= 2);
    geste = null; commit();
  }

  function down(e) {
    if (e.pointerType === "mouse" && e.button > 2) return;
    svg.focus({ preventScroll: true });
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
    pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.pointerType });
    const w = pointMonde(e), gp = grilleDe(w), tac = tactile(e);
    if (!sim && e.button !== 1 && outil === "panne" && prep) {
      const c = cibleDesignation(w, tac);
      if (c) { e.preventDefault(); choisirPannePrep(c); geste = { type: "rien" }; return; }
    }
    if (sim && e.button !== 1 && doc.type === "lecture") {   // lecture de schéma : le clic sur un appareil est la réponse
      const pc = pieceA(w, tac ? 7 : 2);
      if (pc) { e.preventDefault(); repondreLecture(pc); geste = { type: "rien" }; return; }
    }
    if (sim && e.button !== 1 && outil === "watt") {
      const pc = pieceA(w, tac ? 7 : 2);
      if (pc && WATT_APP.test(pc.type)) { e.preventDefault(); watt = { piece: pc.id }; majWatt(true); dessiner(); geste = { type: "rien" }; return; }
    }
    if (sim && e.button !== 1 && outil === "pince") {
      const pc = pieceA(w, tac ? 7 : 2);
      if (pc && PINCE_APP.test(pc.type)) { e.preventDefault(); pince = { piece: pc.id }; majPince(true); svPince(true); dessiner(); geste = { type: "rien" }; return; }
      const fh = filA(w, rayon(tac ? 14 : 7));
      if (fh) {   // le point du fil le plus proche du clic, sur la grille
        e.preventDefault();
        const a = fh.f.pts[fh.i], b = fh.f.pts[fh.i + 1], gx = w[0] / G, gy = w[1] / G;
        const x = a[0] === b[0] ? a[0] : Math.round(Math.max(Math.min(a[0], b[0]), Math.min(Math.max(a[0], b[0]), gx)));
        const y = a[1] === b[1] ? a[1] : Math.round(Math.max(Math.min(a[1], b[1]), Math.min(Math.max(a[1], b[1]), gy)));
        pince = { fil: fh.f.id, x, y }; majPince(true); svPince(true); dessiner(); geste = { type: "rien" }; return;
      }
    }
    if (sim && e.button !== 1 && (outil === "volt" || outil === "ohm")) {
      const bo = borneA(w, rayon(tac ? 22 : 10));
      if (bo) { e.preventDefault(); (outil === "ohm" ? poserSondeO : poserSonde)(bo.pc, bo.b); geste = { type: "rien" }; return; }
    }
    if (sim && e.button !== 1 && outil === "designer") {
      const c = cibleDesignation(w, tac);
      if (c) { e.preventDefault(); designer(c); geste = { type: "rien" }; return; }
    }
    if (sim && e.button !== 1) {
      const pc = pieceA(w, tac ? 7 : 2);
      if (pc && actionnable(pc)) { e.preventDefault(); actionSim(pc, e); return; }
      if (pc && SOLAIRE.has(pc.type) && !solDit) { solDit = true; bulle(`${esc(pc.ref || M.TYPES[pc.type].court)} n'est pas simulé : les symboles du solaire servent à dessiner et à câbler le schéma de ton projet. Pour les chiffres : « Fichier › Solaire, batterie et borne de recharge ».`, 6000); }
    }
    if (pointeurs.size - appuis.size >= 2) { commencerPinch(); return; }
    if (pointeurs.size - appuis.size > 2) return;
    if (e.button === 1 || e.button === 2 || espace || outil === "main" || sim) { if (e.button === 2 && !sim && brouillon) { brouillon = null; rendre(); return; } commencerPan(e); return; }
    if (outil === "placer") { if (aPlacer) placer(aPlacer, gp, e.shiftKey, tac); geste = { type: "rien" }; return; }
    const r = rayon(tac ? 20 : 9);
    if (brouillon) { clicFil(w, gp, r); geste = { type: "rien" }; return; }
    if (outil === "fil") {
      const c = cibleFil(w, r);
      geste = { type: "tirer", depart: c ? { x: c.pt[0], y: c.pt[1], d: c.d } : { x: gp[0], y: gp[1], d: null }, sx: e.clientX, sy: e.clientY, bouge: false, clic: true };
      return;
    }
    // outil « Choisir »
    const fs = filChoisiSeul();
    if (fs) for (const end of [0, 1]) {
      const q = end ? fs.pts[fs.pts.length - 1] : fs.pts[0];
      if (Math.hypot(q[0] * G - w[0], q[1] * G - w[1]) <= r) { geste = { type: "bout", f: fs, end, orig: copie(fs.pts), depart: q.slice(), sx: e.clientX, sy: e.clientY, bouge: false }; return; }
    }
    const bo = borneA(w, r);
    if (bo) { geste = { type: "tirer", depart: { x: bo.b.x, y: bo.b.y, d: bo.b.d }, pc: bo.pc, w, tac, sx: e.clientX, sy: e.clientY, bouge: false, clic: false }; return; }
    const pc = pieceA(w, tac ? 4 : 1);
    const ajout = e.shiftKey || e.ctrlKey || e.metaKey;
    if (pc) {
      let basculer = false;
      if (!sel.has(pc.id)) { if (!ajout) sel.clear(); sel.add(pc.id); retenir(pc); } else basculer = true;
      initDeplacer(e, w); geste.basculer = basculer; geste.ajout = ajout; geste.pc = pc;
      rendre(); majPanneau(); majBoutons(); return;
    }
    const fh = filA(w, rayon(tac ? 14 : 6));
    if (fh) {
      if (!sel.has(fh.f.id)) { if (!ajout) sel.clear(); sel.add(fh.f.id); }
      geste = { type: "segment", f: fh.f, i: fh.i, orig: copie(fh.f.pts), depart: gp, sx: e.clientX, sy: e.clientY, bouge: false };
      rendre(); majPanneau(); majBoutons(); return;
    }
    if (!ajout && sel.size) { sel.clear(); majPanneau(); majBoutons(); }
    if (tac) {
      commencerPan(e);
      const g0 = geste;
      geste.appuiLong = setTimeout(() => { if (geste === g0 && !g0.bouge) { geste = { type: "rect", a: w, b: w }; if (navigator.vibrate) navigator.vibrate(15); rendre(); } }, 520);
    } else geste = { type: "rect", a: w, b: w };
    rendre();
  }
  function clicFil(w, gp, r) {
    const c = cibleFil(w, r, brouillon.pts[brouillon.pts.length - 1]);
    if (c) { finirFil(c); return; }
    brouillon.pts = M.nettoyer(brouillon.pts.concat(routeVers(gp, null)));
    rendre();
  }
  function move(e) {
    const p = pointeurs.get(e.pointerId); if (p) { p.x = e.clientX; p.y = e.clientY; }
    const w = pointMonde(e), gp = grilleDe(w), tac = tactile(e);
    if (appuis.has(e.pointerId)) return;
    if (geste && geste.type === "pinch") {
      const L = [...pointeurs.entries()].filter(([id]) => !appuis.has(id)).map(([, q]) => q); if (L.length < 2) return;
      const [a, b] = L, r = svg.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, cx = (a.x + b.x) / 2 - r.left, cy = (a.y + b.y) / 2 - r.top;
      const z = clamp(geste.z0 * d / geste.d0, 0.25, 5), wx = (geste.cx - geste.vx) / geste.z0, wy = (geste.cy - geste.vy) / geste.z0;
      vue.z = z; vue.x = cx - wx * z; vue.y = cy - wy * z; appliquerVue(); return;
    }
    if (!geste) {
      if (sim) {
        if (outil === "volt" || outil === "ohm") {
          const bo = borneA(w, rayon(tac ? 22 : 10)), sb = bo ? { x: bo.b.x, y: bo.b.y } : null;
          if (JSON.stringify(sb) !== JSON.stringify(survolBorne)) { survolBorne = sb; rendre(); }
          if (bo) { svg.style.cursor = "crosshair"; return; }
        } else if (survolBorne) { survolBorne = null; rendre(); }
        if (outil === "designer") { svg.style.cursor = cibleDesignation(w, tac) ? "help" : "grab"; return; }
        if (doc.type === "lecture") { svg.style.cursor = pieceA(w, tac ? 7 : 2) ? "help" : "grab"; return; }
        const pc = pieceA(w, tac ? 7 : 2), act = actionnable(pc) ? pc : null; if (act !== survolPiece) { survolPiece = act; rendre(); } svg.style.cursor = act ? "pointer" : "grab"; return;
      }
      const r = rayon(tac ? 20 : 9);
      let sb = null;
      if (outil === "fil" || brouillon || outil === "fleche") { const c = cibleFil(w, r, brouillon ? brouillon.pts[brouillon.pts.length - 1] : null); if (c && (c.borne || outil === "fil" || brouillon)) sb = { x: c.pt[0], y: c.pt[1], d: c.d }; }
      const suit = brouillon || outil === "placer" || outil === "fil";
      const avant = JSON.stringify(suit ? [survolBorne, curseur] : survolBorne);
      survolBorne = sb; curseur = sb ? [sb.x, sb.y] : gp;
      if (outil === "fleche" && !brouillon) svg.style.cursor = sb ? "crosshair" : pieceA(w, 1) ? "move" : filA(w, rayon(6)) ? "pointer" : "default";
      else svg.style.cursor = outil === "main" ? "grab" : "crosshair";
      if (JSON.stringify(suit ? [survolBorne, curseur] : survolBorne) !== avant) rendre();
      return;
    }
    const loin = Math.hypot(e.clientX - (geste.sx || 0), e.clientY - (geste.sy || 0)) >= (tac ? 8 : 4);
    switch (geste.type) {
      case "pan":
        if (!geste.bouge && !loin) return;
        if (geste.appuiLong) { clearTimeout(geste.appuiLong); geste.appuiLong = 0; }
        geste.bouge = true; vue.x = geste.vx + e.clientX - geste.sx; vue.y = geste.vy + e.clientY - geste.sy; appliquerVue(); return;
      case "rect": geste.b = w; rendre(); return;
      case "deplacer": {
        if (!geste.bouge && !loin) return;
        geste.bouge = true;
        const dx = gp[0] - geste.depart[0], dy = gp[1] - geste.depart[1];
        if (dx !== geste.dx || dy !== geste.dy) { appliquerDeplacement(dx, dy); rendre(); }
        return;
      }
      case "tirer": {
        if (!geste.bouge && !loin) return;
        if (!geste.bouge) { geste.bouge = true; brouillon = { pts: [[geste.depart.x, geste.depart.y]], dir: geste.depart.d }; }
        const c = cibleFil(w, rayon(tac ? 22 : 10), brouillon.pts[0]);
        survolBorne = c ? { x: c.pt[0], y: c.pt[1], d: c.d } : null; curseur = c ? c.pt : gp;
        rendre(); return;
      }
      case "segment": {
        if (!geste.bouge && !loin) return;
        if (!geste.bouge) {
          const P = copie(geste.orig); let i = geste.i;
          if (i === 0) { P.unshift(P[0].slice()); i++; }
          if (i + 1 === P.length - 1) P.push(P[P.length - 1].slice());
          geste.P0 = P; geste.k = i; geste.horiz = P[i][1] === P[i + 1][1]; geste.bouge = true;
        }
        const d = geste.horiz ? gp[1] - geste.depart[1] : gp[0] - geste.depart[0];
        const P = copie(geste.P0), k = geste.k;
        if (geste.horiz) { P[k][1] += d; P[k + 1][1] += d; } else { P[k][0] += d; P[k + 1][0] += d; }
        geste.f.pts = P; netEdit = null; rendre(); return;
      }
      case "bout": {
        if (!geste.bouge && !loin) return;
        geste.bouge = true;
        const c = cibleFil(w, rayon(tac ? 20 : 9)), cible = c ? c.pt : gp;
        geste.f.pts = ajusterBout(geste.orig, geste.end, cible[0] - geste.depart[0], cible[1] - geste.depart[1]);
        netEdit = null; rendre(); return;
      }
    }
  }
  function up(e) {
    pointeurs.delete(e.pointerId);
    if (appuis.has(e.pointerId)) { const ref = appuis.get(e.pointerId); appuis.delete(e.pointerId); if (sim && ![...appuis.values()].includes(ref)) { sim.relacher(ref); majSim(true); } return; }
    if (!geste) return;
    const g0 = geste, w = pointMonde(e), tac = tactile(e);
    if (g0.appuiLong) clearTimeout(g0.appuiLong);
    if (g0.type === "pinch") { if (pointeurs.size - appuis.size < 2) geste = null; return; }
    geste = null;
    svg.style.cursor = "";
    switch (g0.type) {
      case "rect": {
        const x0 = Math.min(g0.a[0], g0.b[0]) / G, x1 = Math.max(g0.a[0], g0.b[0]) / G, y0 = Math.min(g0.a[1], g0.b[1]) / G, y1 = Math.max(g0.a[1], g0.b[1]) / G;
        if (x1 - x0 > 0.3 || y1 - y0 > 0.3) {
          for (const pc of schema.pieces) { const b = M.boiteAbs(pc); if (b[0] >= x0 && b[2] <= x1 && b[1] >= y0 && b[3] <= y1) sel.add(pc.id); }
          for (const f of schema.fils) if (f.pts.every((q) => q[0] >= x0 && q[0] <= x1 && q[1] >= y0 && q[1] <= y1)) sel.add(f.id);
        }
        rendre(); majPanneau(); majBoutons(); return;
      }
      case "deplacer":
        if (g0.bouge) { geste = g0; finirDeplacement(); return; }
        if (g0.basculer) { if (g0.ajout) sel.delete(g0.pc.id); else { sel = new Set([g0.pc.id]); } }
        rendre(); majPanneau(); majBoutons(); return;
      case "tirer": {
        if (!g0.bouge) {
          if (g0.clic) { brouillon = { pts: [[g0.depart.x, g0.depart.y]], dir: g0.depart.d }; curseur = null; bulle("Clique pour faire un coin, puis sur une borne pour finir le fil. Échap pour annuler.", 4000); rendre(); }
          else if (g0.pc) {
            // un clic tout près d'une borne, mais sur un fil (fil très court entre deux bornes) : on choisit le fil
            const fh = filA(g0.w, rayon(g0.tac ? 10 : 5)), dB = Math.hypot(g0.depart.x * G - g0.w[0], g0.depart.y * G - g0.w[1]);
            if (fh && dB > rayon(g0.tac ? 7 : 3)) sel = new Set([fh.f.id]); else { sel = new Set([g0.pc.id]); retenir(g0.pc); }
            rendre(); majPanneau(); majBoutons();
          }
          return;
        }
        const c = cibleFil(w, rayon(tac ? 22 : 10), brouillon.pts[0]);
        if (c) finirFil(c);
        else { brouillon.pts = M.nettoyer(brouillon.pts.concat(routeVers(grilleDe(w), null))); curseur = null; bulle("Fil commencé : clique sur une borne pour le finir, ou ailleurs pour faire un coin. Échap pour annuler.", 4500); rendre(); }
        return;
      }
      case "segment": case "bout":
        if (g0.bouge) { g0.f.pts = M.nettoyer(g0.f.pts); if (g0.f.pts.length < 2) schema.fils = schema.fils.filter((f) => f !== g0.f); commit(); }
        return;
      case "pan": if (!g0.bouge && sim) { /* rien */ } return;
    }
  }
  function annulerPointeur(e) {
    pointeurs.delete(e.pointerId);
    if (appuis.has(e.pointerId)) { const ref = appuis.get(e.pointerId); appuis.delete(e.pointerId); if (sim) { sim.relacher(ref); majSim(true); } return; }
    if (geste && geste.type === "deplacer") annulerDeplacement();
    if (geste && geste.appuiLong) clearTimeout(geste.appuiLong);
    if (geste && geste.type === "tirer" && brouillon && brouillon.pts.length === 1) brouillon = null;
    geste = null; rendre();
  }
  function roulette(e) {
    e.preventDefault();
    const r = svg.getBoundingClientRect();
    if (e.shiftKey && !e.ctrlKey) { vue.x -= e.deltaY || e.deltaX; appliquerVue(); return; }
    const k = e.ctrlKey ? 0.012 : (e.deltaMode === 1 ? 0.05 : 0.0016);
    zoomer(Math.exp(-e.deltaY * k), e.clientX - r.left, e.clientY - r.top);
  }
  svg.addEventListener("pointerdown", down);
  svg.addEventListener("pointermove", move);
  svg.addEventListener("pointerup", up);
  svg.addEventListener("pointercancel", annulerPointeur);
  svg.addEventListener("lostpointercapture", (e) => { if (pointeurs.has(e.pointerId)) up(e); });
  svg.addEventListener("wheel", roulette, { passive: false });
  svg.addEventListener("contextmenu", (e) => e.preventDefault());
  svg.addEventListener("pointerleave", () => { if (!geste && (survolBorne || survolPiece || outil === "placer")) { survolBorne = null; survolPiece = null; if (outil === "placer") curseur = null; rendre(); } });
  // un double-clic ne compte que si ses deux clics sont sur la feuille (au doigt : choisir un symbole dans la palette
  // puis toucher la feuille au même endroit ne doit pas ouvrir les réglages)
  let clicPrec = null, clicDernier = null;
  document.addEventListener("click", (e) => { clicPrec = clicDernier; clicDernier = { f: svg.contains(e.target), t: performance.now() }; }, true);
  svg.addEventListener("dblclick", (e) => {
    if (sim || !clicPrec || !clicPrec.f || performance.now() - clicPrec.t > 900) return;
    if (brouillon && brouillon.pts.length >= 2) { const pts = M.nettoyer(brouillon.pts); brouillon = null; if (pts.length >= 2 && !pareil(pts)) { schema.fils.push({ id: M.nouvelId(schema, "f"), pts }); commit(); } else rendre(); return; }
    const pc = pieceA(pointMonde(e), 1);
    if (pc && pc.type === "automate") { ouvrirProgramme(pc); return; }   // un double-clic sur l'automate : son programme
    if (pc && window.innerWidth <= 980) ouvrirPanneau(true);
  });

  /* ---------- clavier ---------- */
  document.addEventListener("keydown", (e) => {
    const cible = e.target, champ = cible && /^(INPUT|SELECT|TEXTAREA)$/.test(cible.tagName);
    if (document.querySelector("dialog[open]")) return;
    if (champ) { if (e.key === "Escape") cible.blur(); return; }
    const k = e.key, mod = e.ctrlKey || e.metaKey;
    if (k === " ") { espace = true; if (cible === svg || cible === document.body) e.preventDefault(); return; }
    if (sim) { if (k === "Escape") { /* rien */ } return; }
    if (mod && (k === "z" || k === "Z")) { e.preventDefault(); if (e.shiftKey) refaire(); else annuler(); }
    else if (mod && (k === "y" || k === "Y")) { e.preventDefault(); refaire(); }
    else if (mod && (k === "d" || k === "D")) { e.preventDefault(); dupliquer(); }
    else if (mod && (k === "a" || k === "A")) { e.preventDefault(); toutChoisir(); }
    else if (mod && (k === "c" || k === "C")) { copier(); }
    else if (mod && (k === "v" || k === "V")) { e.preventDefault(); coller(); }
    else if (mod) return;
    else if (k === "Delete" || k === "Backspace") { e.preventDefault(); supprimer(); }
    else if (k === "r" || k === "R") tourner();
    else if (k === "Escape") annulerEnCours();
    else if (k === "f" || k === "F" || k === "w" || k === "W") choisirOutil("fil");
    else if (k === "v" || k === "V") choisirOutil("fleche");
    else if (k === "h" || k === "H") choisirOutil("main");
    else if (k === "+" || k === "=") zoomCentre(1.2);
    else if (k === "-" || k === "_") zoomCentre(1 / 1.2);
    else if (k === "0") ajusterVue();
    else if (/^Arrow/.test(k) && sel.size) { e.preventDefault(); deplacerSel(k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0, k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0); }
  });
  document.addEventListener("keyup", (e) => { if (e.key === " ") espace = false; });
  function annulerEnCours() {
    if (brouillon) { brouillon = null; bulle(""); rendre(); return; }
    if (outil !== "fleche") { choisirOutil("fleche"); return; }
    if (sel.size) { sel.clear(); rendre(); majPanneau(); majBoutons(); }
  }
  function choisirOutil(o, item) {
    if (sim && !/^(main|fleche|volt|designer|pince|ohm|watt)$/.test(o)) return;
    if (!sim && (o === "volt" || o === "designer" || o === "pince" || o === "ohm" || o === "watt")) return;
    if (o === "watt" && pince) { pince = null; majPince(); } else if (o === "pince" && watt) { watt = null; majWatt(); }   // une seule pince à la fois
    if (o === "ohm") megohm = false;   // le calibre MΩ se choisit dans la fiche de mise en service
    if (o === "ohm" && outil !== "ohm") sondes = { a: null, b: null, prochaine: "a" };   // un seul multimètre : on passe de V à Ω
    if (o === "volt" && outil !== "volt") sondesO = { a: null, b: null, prochaine: "a" };
    if (o === "panne" && (sim || !prep)) return;
    if (brouillon && !(o === "fil" && outil === "fil")) brouillon = null;
    outil = o; aPlacer = o === "placer" ? item : null;
    if (sim) { const m = /^(volt|ohm|pince|watt|designer)$/.test(o); if (m || o === "fleche") MA.pourMesurer(m); }
    document.querySelectorAll("#sc-barre [data-o]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.o === o)));
    document.querySelectorAll(".pal-i").forEach((b) => b.setAttribute("aria-pressed", String(o === "placer" && item && b.dataset.k === item.k)));
    if (o === "placer") bulle(DOIGT ? `Touche la feuille pour poser : ${esc(M.TYPES[item.type].nom.toLowerCase())}. « Choisir » pour arrêter.` : `Clique sur la feuille pour poser : ${esc(M.TYPES[item.type].nom.toLowerCase())}. <span class="kbd">R</span> pour le tourner, <span class="kbd">Maj</span> + clic pour en poser plusieurs, <span class="kbd">Échap</span> pour arrêter.`, 0);
    else if (o === "fil") bulle("Glisse d'une borne à une autre, ou clique borne par borne. Les coins se font tout seuls.", 3500);
    else if (o === "volt") bulle(`Voltmètre : ${DOIGT ? "touche" : "clique sur"} une borne pour la pointe <b style="color:var(--p-l1)">rouge</b>, puis une autre pour la pointe <b>noire</b> (COM). Les boutons du schéma marchent toujours.`, 5000);
    else if (o === "ohm") bulle(consigne() ? `Ohmmètre : ${DOIGT ? "touche" : "clique sur"} une borne pour la pointe <b style="color:var(--p-l1)">rouge</b>, puis une autre pour la pointe <b>noire</b>.`
      : `<b>Ohmmètre : seulement hors tension.</b> Consigne d'abord (carte « Consignation », à droite) : couper, cadenas, vérifier l'absence de tension.`, 6000);
    else if (o === "pince") { bulle(`Pince : ${DOIGT ? "touche" : "clique sur"} un fil pour lire son courant, ou un appareil (moteur, bobine…) pour le courant de chacune de ses bornes.`, 5500); majPince(); }
    else if (o === "watt") { majWatt(); bulle(`Analyseur : ${DOIGT ? "touche" : "clique sur"} un appareil pour lire P, Q, S et le cos φ à cet endroit.`, 4500); }
    else if (o === "designer") bulle(`${DOIGT ? "Touche" : "Clique sur"} l'élément que tu crois en panne : un fil, un contact, une bobine, un fusible…`, 6000);
    else if (o === "panne") bulle(`${DOIGT ? "Touche" : "Clique sur"} l'élément à mettre en panne : un fil, un contact, un fusible, une bobine, un voyant…`, 5000);
    else bulle("");
    svg.style.cursor = o === "main" ? "grab" : o === "fleche" ? "" : o === "designer" || o === "panne" ? "help" : "crosshair";
    const bp = $("pp-choisir"); if (bp) bp.setAttribute("aria-pressed", String(o === "panne"));
    majBoutons(); rendre(); majVoltmetre(); majOhmmetre();
    if (sim) { majPince(); majWatt(); }   // l'afficheur de la pince ou de l'analyseur, s'il n'était posé nulle part, se ferme tout de suite (la boucle ne le refait que si le schéma bouge)
    majOutilsDep();
  }
  // les trois outils du dépannage : celui qu'on tient est plein ; au départ, le voltmètre attire l'œil
  function majOutilsDep() {
    const L = { volt: $("dp-volt"), ohm: $("dp-ohm"), designer: $("dp-designer") }; if (!L.volt) return;
    for (const [k, b] of Object.entries(L)) { b.setAttribute("aria-pressed", String(k === outil)); b.classList.toggle("sec", k !== (L[outil] ? outil : "volt")); }
  }
  // téléphone : un outil de mesure sert sur la feuille, le panneau du bas se ferme
  function feuilleDAbord() { if (window.innerWidth <= 980 && pnOuvert && sim && /^(volt|ohm|pince|watt|designer)$/.test(outil)) ouvrirPanneau(false); }

  /* =====================================================================
     VOLTMÈTRE ET DÉPANNAGE
     ===================================================================== */
  function nomBorne(pc, b) {
    const P = M.parametres(pc);
    if (pc.type === "alim") return (M.POTENTIELS.find((x) => x.id === P.pot) || {}).nom || P.pot;
    if (pc.type === "reseau") return b.id;
    return `${pc.ref || M.TYPES[pc.type].court} ${b.n || b.id}`.trim();
  }
  function poserSonde(pc, b) {
    const k = sondes.prochaine, autre = k === "a" ? sondes.b : sondes.a;
    if (autre && autre.piece === pc.id && autre.borne === b.id) return;   // la même borne
    sondes[k] = { piece: pc.id, borne: b.id, x: b.x, y: b.y, nom: nomBorne(pc, b) };
    sondes.prochaine = k === "a" ? "b" : "a";
    if (sondes.a && sondes.b && sim) {
      const r = sim.mesurer(sondes.a, sondes.b);
      let vat = false;   // vérification d'absence de tension : 0 V là où, avant la coupure, il y avait une tension
      if (simE && simE.coupe && !consig.vat && r.v === 0) {
        const av = sim.mesurerAvant(sondes.a, sondes.b);
        if (av && av.v) {
          vat = consig.vat = true; majConsig(); if (doc.type === "service") setTimeout(() => majSim(true), 0);
          bulle(`<b>VAT faite</b> : 0 V ici, alors qu'il y avait ${esc(av.texte)} avant la coupure. ${consig.cadenas ? "L'installation est consignée : tu peux prendre l'ohmmètre." : "Pose aussi le cadenas."}`, 6000);
        }
      }
      const der = depEtat && depEtat.mesures[depEtat.mesures.length - 1];
      if (!vat && doc.type === "depannage" && depEtat && !(der && der.a === sondes.a.nom && der.b === sondes.b.nom && der.t === r.texte)) { depEtat.mesures.push({ a: sondes.a.nom, b: sondes.b.nom, t: r.texte }); garderDep(); majCarteDep(); }
      if (!vat && doc.type === "service" && svEtat) svRetour(SV.mesureVolt(svEtat, sondes.a, sondes.b, r, ctxSv()));
    }
    majVoltmetre(); rendre();
  }
  /* ---------- ohmmètre et consignation ----------
     L'ohmmètre se branche hors tension seulement : on consigne d'abord (séparer : couper l'alimentation générale ;
     condamner : le cadenas ; VAT : au voltmètre, 0 V là où il y avait une tension). Une mesure à l'ohmmètre sans
     consignation est une faute de sécurité (comptée, et notée dans le dépannage). */
  const consigne = () => !!(sim && simE && simE.coupe) && consig.cadenas && consig.vat;
  const ohmVide = () => ({ a: null, b: null, prochaine: "a" });
  function faute(txt) {
    consig.fautes++;
    if (doc.type === "depannage" && depEtat && !depEtat.trouve) { depEtat.fautes = (depEtat.fautes || 0) + 1; (depEtat.securite = depEtat.securite || []).push(txt); garderDep(); majCarteDep(); }
    if (doc.type === "service" && svEtat) { SV.faute(svEtat, txt); garderSv(); majCarteSv(); }
    bulle(`<b class="bulle-ko">⚠ Faute de sécurité.</b> ${esc(txt)}`, 8000); majConsig();
  }
  function poserSondeO(pc, b) {
    const k = sondesO.prochaine, autre = k === "a" ? sondesO.b : sondesO.a;
    if (autre && autre.piece === pc.id && autre.borne === b.id) return;
    sondesO[k] = { piece: pc.id, borne: b.id, x: b.x, y: b.y, nom: nomBorne(pc, b) };
    sondesO.prochaine = k === "a" ? "b" : "a";
    if (sondesO.a && sondesO.b && sim) {
      const r = sim.resistance(sondesO.a, sondesO.b), texte = r.sousTension ? "⚠ sous tension" : r.texte;
      if (r.sousTension) faute(`${r.v ? `Ohmmètre sous tension (${r.texteV} entre ses pointes)` : "Ohmmètre sur un circuit sous tension"} : on ne mesure une résistance que hors tension. Consigne d'abord : couper, cadenas, VAT.`);
      else if (!consigne()) faute(!simE.coupe ? "Mesure à l'ohmmètre sans consigner : ici il n'y a pas de tension, mais l'installation est sous tension et quelqu'un peut la remettre en marche."
        : !consig.cadenas ? "Mesure à l'ohmmètre sans cadenas : quelqu'un peut remettre le courant pendant que tu mesures."
        : "Mesure à l'ohmmètre sans avoir vérifié l'absence de tension (VAT) au voltmètre.");
      const der = depEtat && depEtat.mesures[depEtat.mesures.length - 1];
      if (doc.type === "depannage" && depEtat && !(der && der.a === sondesO.a.nom && der.b === sondesO.b.nom && der.t === texte)) { depEtat.mesures.push({ a: sondesO.a.nom, b: sondesO.b.nom, t: texte }); garderDep(); majCarteDep(); }
      if (doc.type === "service" && svEtat) svRetour(SV.mesureOhm(svEtat, sondesO.a, sondesO.b, r, megohm, ctxSv()));
    }
    majOhmmetre(); rendre();
  }
  function majOhmmetre() {
    const z = $("sc-ohm"); if (!z) return;
    const voir = !!sim && (outil === "ohm" || !!sondesO.a || !!sondesO.b);
    z.hidden = !voir; document.body.classList.toggle("ohm", voir); if (!voir) return;
    const r = sondesO.a && sondesO.b ? sim.resistance(sondesO.a, sondesO.b) : null;
    const ecran = !r ? (megohm ? "— MΩ" : "— Ω") : r.sousTension ? "⚠ DANGER" : megohm && SV ? SV.texteMeg(r) : r.texte;
    const etat = !r ? (consigne() ? "hors tension : consigné ✓" : "seulement hors tension (consigne d'abord)")
      : r.sousTension ? "circuit sous tension !" : consigne() ? "hors tension : consigné ✓" : "pas consigné !";
    const h = `<div class="sv-ecran">${esc(ecran)}</div><div class="sv-p"><i class="r"></i>${sondesO.a ? esc(sondesO.a.nom) : "pointe rouge : touche une borne"}</div><div class="sv-p"><i class="n"></i>${sondesO.b ? esc(sondesO.b.nom) : "pointe noire (COM)"}</div><div class="sv-p so-etat${!r || consigne() ? "" : " ko"}">${esc(etat)}</div>${megohm ? `<div class="sv-p so-meg">mégohmmètre · 500 V</div>` : ""}`;
    z.classList.toggle("danger", !!(r && r.sousTension));
    if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
  }
  const contacteursSim = () => (simE ? Object.entries(simE.appareils).filter(([r, a]) => (a.sorte === "contacteur" || a.sorte === "relais") && r && r[0] !== "?").map(([r]) => r).sort((a, b) => a.localeCompare(b, "fr", { numeric: true })) : []);
  function carteConsig() {
    const coupe = !!(simE && simE.coupe), cad = consig.cadenas, vat = consig.vat;
    const etape = (fait, titre, txt, bouton) => `<li class="${fait ? "cg-fait" : ""}"><span><b>${titre}</b> ${txt}</span>${fait ? `<em aria-label="fait">✓</em>` : bouton}</li>`;
    let h = !coupe ? `<p class="cg-etat on">⚡ Sous tension</p>` : cad && vat ? `<p class="cg-etat ok">🔒 Consigné : tu peux mesurer à l'ohmmètre</p>` : `<p class="cg-etat">Courant coupé${cad ? ", cadenas posé" : ""} : pas encore consigné</p>`;
    h += `<ol class="cg-etapes">${etape(coupe, "Séparer :", "couper l'alimentation générale.", `<button class="btn sec" type="button" data-k="separer">Couper</button>`)}`
      + etape(cad, "Condamner :", "le cadenas, pour que personne ne remette le courant.", `<button class="btn sec" type="button" data-k="cadenas"${coupe ? "" : " disabled"}>Cadenas</button>`)
      + etape(vat, "Vérifier l'absence de tension (VAT) :", "au voltmètre, 0 V là où il y avait une tension.", `<button class="btn sec" type="button" data-k="volt"${coupe ? "" : " disabled"}>Voltmètre</button>`) + `</ol>`;
    if (coupe) {
      const L = contacteursSim();
      if (L.length) h += `<p class="discret cg-txt">Hors tension, on peut enfoncer un contacteur à la main pour mesurer ses contacts :</p><div class="rang cg-main">${L.map((r) => `<button class="btn sec" type="button" data-k="main" data-ref="${esc(r)}" aria-pressed="${!!(simE.appareils[r] || {}).main}">✋ ${esc(r)}</button>`).join("")}</div>`;
      h += `<div class="rang"><button class="btn sec" type="button" data-k="remettre">${cad ? "Retirer le cadenas et remettre le courant" : "Remettre le courant"}</button></div>`;
    }
    if (consig.fautes) h += `<p class="cg-fautes">⚠ ${consig.fautes} faute${consig.fautes > 1 ? "s" : ""} de sécurité</p>`;
    return h;
  }
  function majConsig() {
    const z = $("sm-consig"); if (!z || !sim) return;
    const h = carteConsig(); if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
    majOhmmetre();
  }
  function actionConsig(k, ref) {
    if (!sim) return;
    if (k === "separer") { sim.couper(true); consig.vat = false; bulle("Courant coupé. Pose le <b>cadenas</b>, puis vérifie l'absence de tension au <b>voltmètre</b> (VAT).", 5500); }
    else if (k === "cadenas") { if (!simE.coupe) return; consig.cadenas = true; bulle(consig.vat ? "Cadenas posé : l'installation est consignée. Tu peux prendre l'<b>ohmmètre</b>." : "Cadenas posé. Vérifie maintenant l'absence de tension au <b>voltmètre</b> (VAT) : 0 V là où il y avait une tension.", 5500); }
    else if (k === "volt") { choisirOutil("volt"); return; }
    else if (k === "main") { if (!simE.coupe) return; sim.pousser(ref); }
    else if (k === "remettre") {
      const branche = !!(sondesO.a && sondesO.b);
      consig.cadenas = false; consig.vat = false; sim.couper(false);
      if (branche) { sondesO = ohmVide(); faute("Tu as remis le courant avec l'ohmmètre branché : retire toujours l'appareil de mesure avant."); }
      else bulle("Courant remis.", 2500);
    }
    majSim(true); majConsig(); rendre();
  }
  /* ---------- défaut d'isolement : une phase touche la carcasse d'un moteur (selon le schéma de liaison à la terre du réseau) ---------- */
  const TXT_SLT = { TT: "TT : le différentiel en amont doit couper ; sinon la carcasse reste à une tension dangereuse.", "TN-S": "TN-S : le défaut est un court-circuit phase-PE : le fusible ou le disjoncteur coupe.", IT: "IT : le premier défaut ne coupe rien (le contrôleur d'isolement le signale) ; le deuxième, sur une autre phase, est un court-circuit." };
  function carteIso() {
    const L = schema.pieces.filter((q) => /^moteur(6|2v)?$/.test(q.type) && q.ref); if (!L.length) return "";
    return `<h3>Défaut d'isolement</h3><div class="iso" id="sm-iso"></div>`;
  }
  function majIso() {
    const z = $("sm-iso"); if (!z || !sim || !simE) return;
    const L = schema.pieces.filter((q) => /^moteur(6|2v)?$/.test(q.type) && q.ref);
    const h = `<p class="discret">Une phase touche la carcasse (choisis la borne). Schéma ${esc(TXT_SLT[simE.slt] || TXT_SLT.TT)}</p>`
      + L.map((q) => { const D = ((simE.appareils[q.ref] || {}).defauts) || [], B = q.type === "moteur6" ? ["U1", "V1", "W1"] : q.type === "moteur2v" ? ["1U", "1V", "1W"] : ["U", "V", "W"];
        return `<div class="iso-l"><b>${esc(q.ref)}</b>${B.map((b) => `<button class="btn sec" type="button" data-iso="${esc(q.ref)}" data-b="${b}" aria-pressed="${D.indexOf(b) >= 0}">⚡ ${b}</button>`).join("")}</div>`; }).join("");
    if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
  }
  function cadenasSvg(x, y) { return `<g class="cadenas" transform="translate(${x} ${y})"><path d="M3.5 8V5.6a3.5 3.5 0 017 0V8"/><rect x="1" y="8" width="12" height="9" rx="2"/></g>`; }
  /* ---------- pince ampèremétrique : un fil (son courant), ou un appareil (le courant de chaque borne, et tous ensemble) ---------- */
  const PINCE_APP = /^(moteur|moteur6|moteur2v|condensateurs|irve|bobine|relais|tempo_travail|tempo_repos|voyant|electrovanne|frein|transfo|automate|variateur|demarreur|capteur3)$/;
  const KVAR = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 7.5, 10, 12.5, 15, 20, 25, 30, 40, 50];   // les batteries qu'on trouve dans un catalogue
  let pince = null, pinceC = null, pinceT = 0;   // pince : { fil, x, y } (pas de la grille) ou { piece } ; pinceC : les courants
  function courantsSim(force) {
    if (!sim) return null;
    const t = performance.now();
    if (force || !pinceC || t - pinceT > 120) { pinceC = sim.courants(); pinceT = t; }
    return pinceC;
  }
  const nfA = (I) => (I < 1e-4 ? "0 A" : I < 0.0995 ? nf(I * 1000, I < 0.00995 ? 1 : 0) + " mA" : I < 9.95 ? nf(I, 2) + " A" : nf(I, 1) + " A");
  function lirePince(force) {   // { I, texte, lignes : [[nom, I]], ensemble }
    const C = pince && courantsSim(force); if (!C) return null;
    if (pince.fil) {
      const L = C.segments.filter((g) => g.fil === pince.fil);
      const g = L.find((q) => Math.min(q.x1, q.x2) <= pince.x && pince.x <= Math.max(q.x1, q.x2) && Math.min(q.y1, q.y2) <= pince.y && pince.y <= Math.max(q.y1, q.y2)) || L[0];
      const I = g ? g.I : 0, ac = g ? g.ac : true;
      return { I, texte: nfA(I) + (I < 1e-4 ? "" : ac ? " ~" : " ="), ac };
    }
    const pc = pieceParId(pince.piece); if (!pc) return null;
    const B = C.bornes[pc.id] || {}, L = M.bornesAbs(pc).filter((b) => b.id !== "PE" && b.id !== "PE2");
    const lignes = L.filter((b) => B[b.id]).map((b) => [b.n || b.id, Math.hypot(B[b.id].re, B[b.id].im)]);
    const somme = L.reduce((a, b) => (B[b.id] ? { re: a.re + B[b.id].re, im: a.im + B[b.id].im } : a), { re: 0, im: 0 });
    const I = lignes.length ? Math.max(...lignes.map((x) => x[1])) : 0;
    return { I, texte: nfA(I), lignes, ensemble: Math.hypot(somme.re, somme.im), In: C.In[pc.id] };
  }
  /* ---------- analyseur de réseau : posé sur un appareil, il donne P, Q, S, cos φ, les courants et la tension, et dessine le triangle des puissances ---------- */
  const WATT_APP = /^(reseau|sectionneur|disjoncteur|disj_moteur|differentiel|poles|thermique|moteur|moteur6|moteur2v|condensateurs|irve|variateur|demarreur|transfo|mesure)$/;
  let watt = null, vueWatt = null, wattMemo = null;   // { piece } ; la vue d'avant l'afficheur ; une mesure gardée en mémoire, pour comparer avant et après
  const nfP = (v, u) => (Math.abs(v) < 0.5 ? "0 " + u : Math.abs(v) < 999.5 ? Math.round(v) + " " + u : (v / 1000).toFixed(2).replace(".", ",") + " k" + u);
  function lireWatt(force) { const pc = watt && pieceParId(watt.piece); if (pc && pc.type === "mesure") return lireHarmo(); const C = pc && courantsSim(force); return C ? MO.puissances(C, schema, pc) : null; }
  /* ---------- l'analyseur sur un point de mesure (comme un Qualistar) : par conducteur, V, I, THD, P, Q1, S, D, λ, cos φ1, le spectre
     (en % du fondamental) et la forme d'onde ; les cavaliers du point (on en enlève un pour brancher un ampèremètre) ---------- */
  const HA = () => window.SchemasHarmo || null;
  function lireHarmo() {
    const pc = watt && pieceParId(watt.piece); if (!pc || pc.type !== "mesure" || !sim || !sim.harmoniques) return null;
    const H = sim.harmoniques(); return H && H.points[pc.ref] ? Object.assign({ rangs: H.rangs }, H.points[pc.ref]) : null;
  }
  function ouvrirAnalyseur(pc) {
    if (!sim) return;
    if (outil !== "watt") choisirOutil("watt");
    watt = { piece: pc.id, k: null, v: false }; majWatt(true); dessiner();
  }
  const mod2 = (z) => (z ? Math.hypot(z[0], z[1]) : 0);
  function spectreSvg(S, rangs, tension) {   // les rangs impairs, en % du fondamental ; un seul jeu de barres
    const f = mod2(S[1]); if (f < (tension ? 0.5 : 1e-3)) return `<p class="sv-p wt-aide">pas de ${tension ? "tension" : "courant"} : pas de spectre</p>`;
    const W = 232, Hh = 109, x0 = 24, y0 = 82, hb = 70, n = rangs.length, pas = (W - x0 - 4) / n, bw = Math.max(5, Math.round(pas * 0.56));
    let h = "", lab = [];
    for (const g of [25, 50, 75, 100]) { const y = (y0 - (hb * g) / 100).toFixed(1); h += `<path d="M${x0} ${y}H${W - 2}" class="ha-g"/>`; if (g % 50 === 0) h += `<text x="${x0 - 3}" y="${(+y + 3).toFixed(1)}" class="ha-ty" text-anchor="end">${g}</text>`; }
    rangs.forEach((r, k) => {
      const v = Math.min(100, (100 * mod2(S[r])) / f), x = x0 + pas * k + (pas - bw) / 2, hh = Math.max(v > 0.05 ? 1 : 0, (hb * v) / 100), y = y0 - hh;
      h += `<path d="M${x.toFixed(1)} ${y0}V${(y + 2).toFixed(1)}q0 -2 2 -2h${bw - 4}q2 0 2 2V${y0}Z" class="ha-b${tension ? " v" : ""}${r === 1 ? " f" : ""}"><title>rang ${r} (${r * 50} Hz) : ${nf(v, v < 10 ? 1 : 0)} %</title></path>`;
      h += `<text x="${(x + bw / 2).toFixed(1)}" y="${y0 + 11}" class="ha-tx" text-anchor="middle">${r}</text>`;
      if (r > 1 && v >= 4) { h += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 3).toFixed(1)}" class="ha-tv" text-anchor="middle">${Math.round(v)}</text>`; lab.push(`rang ${r} : ${Math.round(v)} %`); }
    });
    h += `<path d="M${x0} ${y0}H${W - 2}" class="ha-a"/><text x="${x0 - 3}" y="${y0 + 3}" class="ha-ty" text-anchor="end">0</text><text x="${W - 2}" y="${y0 + 22}" class="ha-ty" text-anchor="end">rang (× 50 Hz) · % du fondamental</text>`;
    return `<svg viewBox="0 0 ${W} ${Hh}" class="ha-sp" role="img" aria-label="Spectre ${tension ? "de la tension" : "du courant"} en % du fondamental${lab.length ? " : " + lab.join(", ") : " : presque sinusoïdal"}">${h}</svg>`;
  }
  function formeSvg(Vs, Is) {   // une période : la tension (fine) et le courant, chacun à son échelle
    const A = HA(); if (!A) return "";
    // la période commence au passage à zéro montant de la tension de la phase (une sinusoïde, comme à l'oscilloscope)
    const n = 96, tour = (L) => L.slice((3 * n) / 4).concat(L.slice(0, (3 * n) / 4)), v = tour(A.forme(Vs, n)), i = tour(A.forme(Is, n)), W = 232, Hh = 64, my = 32;
    const ech = (L) => { const m = Math.max(1e-9, ...L.map(Math.abs)); return L.map((x) => (my - (x / m) * 27).toFixed(1)); };
    const ch = (L) => "M" + ech(L).map((y, k) => `${((k * W) / (n - 1)).toFixed(1)} ${y}`).join("L");
    const avecV = A.efficace(Vs) > 0.5, avecI = A.efficace(Is) > 1e-3;
    if (!avecV && !avecI) return "";
    return `<svg viewBox="0 0 ${W} ${Hh}" class="ha-fo" role="img" aria-label="Une période : ${avecV ? "la tension" : ""}${avecV && avecI ? " et " : ""}${avecI ? "le courant" : ""}"><path d="M0 ${my}H${W}" class="ha-g"/>${avecV ? `<path d="${ch(v)}" class="ha-v"/>` : ""}${avecI ? `<path d="${ch(i)}" class="ha-i"/>` : ""}`
      + `${avecV ? `<path d="M178 8h12" class="ha-v"/><text x="193" y="11" class="ha-ty">u</text>` : ""}${avecI ? `<path d="M204 8h12" class="ha-i"/><text x="219" y="11" class="ha-ty">i</text>` : ""}</svg>`;
  }
  function ecranHarmo(pc, r) {
    const P = M.parametres(pc), nom = P.nom || pc.ref, Lc = r.poles.filter((q) => !q.retour), cav = ((simE.pieces[pc.id] || {}).cav) || [];
    const nbC = Math.max(1, Math.min(4, P.poles | 0)), NOMS = P.neutre === "oui" ? ["N", "L1", "L2", "L3"] : nbC === 3 ? ["L1", "L2", "L3"] : nbC === 2 ? ["retour", "phase"] : ["phase"];
    const nomC = (x) => (x.neutre ? "N" : x.nom && x.nom !== "—" ? x.nom : NOMS[x.i] || "conducteur " + (x.i + 1));
    if (r.variateur) return `<div class="sv-ecran">${nf(r.variateur.f, 1)} Hz</div><div class="sv-p"><b>${esc(nom)}</b>&nbsp;· en sortie du variateur ${esc(r.variateur.ref)}</div>`
      + `<div class="wt-l"><span>U</span><b>≈ ${Math.round(r.variateur.U)} V</b><span>I</span><b>${esc(nfA(r.variateur.I))}</b></div><p class="sv-p wt-aide">Ici, la tension est une MLI à fréquence variable : l'analyseur, réglé sur le réseau (50 Hz), ne la mesure pas. Mesure en amont du variateur (U11/I11, U10, U1/I1).</p>`;
    let k = watt.k; if (k == null || !Lc[k]) { k = Math.max(0, Lc.findIndex((q) => !q.neutre)); watt.k = k; }
    const q = Lc[k], g = q.g, N = q.neutre, Vs = watt.v ? q.V : null;
    const choix = Lc.length > 1 ? `<div class="ha-ch" role="group" aria-label="Le conducteur mesuré">${Lc.map((x, j) => `<button type="button" data-wh="${j}" aria-pressed="${j === k}">${esc(nomC(x))}</button>`).join("")}</div>` : "";
    const m = wattMemo && wattMemo.piece === pc.id ? wattMemo.r : null;
    const fP = (v) => nfP(v, "W"), thd = (v) => (v == null ? "—" : nf(v, v < 10 ? 1 : 0) + " %");
    let h = `<div class="sv-ecran">${N ? "IN " + esc(nfA(g.I)) : "THD I " + thd(g.thdI)}</div><div class="sv-p"><b>${esc(nom)}</b>&nbsp;· ${esc(N ? "le neutre" : nomC(q))}${r.poles.some((x) => x.retour) ? ` · entre ${esc(nomC(r.poles.find((x) => x.retour)))} et ${esc(nomC(q))}` : ""}${q.ouvert ? " · cavalier enlevé" : ""}</div>${choix}`;
    if (N) h += `<div class="wt-l ha-l"><span>IN</span><b>${esc(nfA(g.I))}</b><span>rang 3</span><b>${esc(nfA(mod2(q.I[3])))}</b></div><p class="sv-p wt-aide">Le neutre ramène la somme des trois phases : les fondamentaux s'annulent presque, les rangs 3, 9, 15… s'ajoutent.</p>`;
    else h += `<div class="wt-l ha-l"><span>U</span><b>${Math.round(g.V)} V</b><span>I</span><b>${esc(nfA(g.I))}</b><span>THD U</span><b>${thd(g.thdV)}</b><span>THD I</span><b>${thd(g.thdI)}</b><span>P</span><b>${fP(g.P)}</b><span>Q1</span><b>${nfP(g.Q1, "var")}</b>`
      + `<span>S</span><b>${nfP(g.S, "VA")}</b><span>D</span><b>${nfP(g.D, "var")}</b><span>λ</span><b>${g.lambda == null ? "—" : nf(Math.max(-1, Math.min(1, g.lambda)), 2)}</b><span>cos φ1</span><b>${g.cos1 == null ? "—" : nf(Math.max(-1, Math.min(1, g.cos1)), 2)}</b></div>`
      + (r.iN != null ? `<div class="sv-p">Courant du neutre : <b>${esc(nfA(r.iN))}</b></div>` : "");
    h += `<div class="ha-ch" role="group" aria-label="Le spectre"><button type="button" data-wv="i" aria-pressed="${!Vs}">spectre de i</button>${N ? "" : `<button type="button" data-wv="v" aria-pressed="${!!Vs}">spectre de u</button>`}</div>${spectreSvg(Vs || q.I, r.rangs, !!Vs)}${N ? "" : formeSvg(q.V, q.I)}`;
    if (m) h += `<div class="sv-p wt-memo">En mémoire : ${m.neutre ? "IN " + esc(nfA(m.I)) : `THD I ${thd(m.thdI)} · I ${esc(nfA(m.I))}`}${m.iN != null ? " · IN " + esc(nfA(m.iN)) : ""}</div>`;
    h += `<div class="rang"><button class="btn sec" type="button" data-wt="${m ? "oublier" : "garder"}">${m ? "Effacer la mémoire" : "Garder en mémoire"}</button></div>`;
    const cavOuvert = watt.cav != null ? watt.cav : cav.some((x) => x === false);
    if (P.courant !== "non") h += `<details class="pn-plus ha-cav"${cavOuvert ? " open" : ""}><summary>Les cavaliers de ${esc(pc.ref)}</summary><div class="ha-ch">${r.poles.map((x) => (x.neutre ? "" : `<button type="button" data-wc="${x.i}" aria-pressed="${cav[x.i] === false}">${cav[x.i] === false ? "Remettre" : "Enlever"} ${esc(NOMS[x.i] || nomC(x))}</button>`)).join("")}</div><p class="sv-p wt-aide">Sans son cavalier, le conducteur est ouvert : c'est là qu'on branche un ampèremètre.</p></details>`;
    return h;
  }
  function triangleWatt(r, m) {   // P à plat, Q debout (vers le haut : inductif ; vers le bas : capacitif), S en travers ; en pointillés, la mesure en mémoire
    if (!r || r.S < 0.5) return "";
    const W = 210, H = 104, cap = r.Q < -0.5 && !(m && m.Q > 0.5), L = [r].concat(m ? [m] : []);
    const k = Math.min(...L.map((q) => Math.min(150 / Math.max(q.P, 1e-9), 58 / Math.max(Math.abs(q.Q), 1e-9), 150 / Math.max(q.S, 1e-9)))), x0 = 26, y0 = cap ? 22 : H - 22;
    const px = x0 + r.P * k, qy = Math.max(6, Math.min(H - 6, y0 - r.Q * k)), plat = Math.abs(r.Q) * k < 3;
    const memo = m && m.S > 0.5 ? `<path d="M${x0} ${y0}L${(x0 + m.P * k).toFixed(1)} ${(y0 - m.Q * k).toFixed(1)}V${y0}" class="wt-m"/>` : "";
    return `<svg viewBox="0 0 ${W} ${H}" class="wt-tri" role="img" aria-label="Triangle des puissances : P ${nfP(r.P, "W")}, Q ${nfP(r.Q, "var")}, S ${nfP(r.S, "VA")}">${memo}
      <path d="M${x0} ${y0}H${px.toFixed(1)}" class="wt-p"/>${plat ? "" : `<path d="M${px.toFixed(1)} ${y0}V${qy.toFixed(1)}" class="wt-q"/><path d="M${x0} ${y0}L${px.toFixed(1)} ${qy.toFixed(1)}" class="wt-s"/>`}
      <text x="${((x0 + px) / 2).toFixed(1)}" y="${cap ? y0 - 6 : y0 + 14}" class="wt-tp" text-anchor="middle">P = ${nfP(r.P, "W")}</text>
      ${plat ? "" : `<text x="${(px + 5).toFixed(1)}" y="${((y0 + qy) / 2 + 4).toFixed(1)}" class="wt-tq">Q</text><text x="${((x0 + px) / 2 - 6).toFixed(1)}" y="${((y0 + qy) / 2 + (cap ? 14 : -6)).toFixed(1)}" class="wt-ts" text-anchor="end">S</text><text x="${x0 + 20}" y="${cap ? y0 + 12 : y0 - 4}" class="wt-tf">φ</text>`}
    </svg>`;
  }
  function majWatt(force) {
    const z = $("sc-watt"); if (!z) return;
    const voir = !!sim && (outil === "watt" || !!watt), avant = document.body.classList.contains("watt");
    z.hidden = !voir; document.body.classList.toggle("watt", voir);
    if (voir !== avant) {   // l'afficheur est grand : le schéma se range à côté (sur PC) ou au-dessus (au téléphone), et retrouve sa vue ensuite
      if (voir) { vueWatt = { x: vue.x, y: vue.y, z: vue.z }; ajusterVue(); }
      else if (vueWatt) { if (sim) { vue.x = vueWatt.x; vue.y = vueWatt.y; vue.z = vueWatt.z; appliquerVue(); } vueWatt = null; }
    }
    if (!voir) return;
    const pc = watt ? pieceParId(watt.piece) : null, r = pc ? lireWatt(force) : null;
    let h;
    document.body.classList.toggle("harmo", !!(pc && pc.type === "mesure"));
    if (pc && pc.type === "mesure") h = r ? ecranHarmo(pc, r) : `<div class="sv-ecran">THD —</div><div class="sv-p wt-aide">L'analyseur ne trouve pas ${esc(pc.ref)} dans la simulation.</div>`;
    else if (!r) h = `<div class="sv-ecran">cos φ —</div><div class="sv-p wt-aide">${DOIGT ? "touche" : "clique sur"} un appareil : le réseau, un sectionneur, un disjoncteur, un contacteur, un moteur, une batterie${schema.pieces.some((q) => q.type === "mesure") ? " ; ou un point de mesure (U1, I1…) : les harmoniques" : ""}</div>`;
    else {
      const m = wattMemo && wattMemo.piece === pc.id ? wattMemo.r : null;
      const quoi = pc.type === "reseau" ? "ce que le réseau fournit" : (MO.PRINCIPAL[pc.type] === "moteur" || pc.type === "condensateurs" || pc.type === "variateur" || pc.type === "demarreur" || pc.type === "transfo") ? "ce qu'il absorbe" : "ce qui le traverse";
      const nature = r.S < 0.5 ? "" : r.Q < -0.5 ? (r.P < 0.5 ? "capacitif" : "en avance (capacitif)") : r.Q > 0.5 ? "en retard (inductif)" : "";
      h = `<div class="sv-ecran">${r.cos == null ? "cos φ —" : "cos φ " + Math.min(1, r.cos).toFixed(2).replace(".", ",")}</div>
        <div class="sv-p"><b>${esc(pc.type === "reseau" ? "Réseau" : pc.ref || M.TYPES[pc.type].court)}</b>&nbsp;· ${quoi}${nature ? " · " + nature : ""}</div>
        <div class="wt-l"><span>P</span><b>${nfP(r.P, "W")}</b><span>Q</span><b>${nfP(r.Q, "var")}</b><span>S</span><b>${nfP(r.S, "VA")}</b></div>
        <div class="sv-p">${r.n ? "I : " + r.I.map((x) => esc(nfA(x))).join(" · ") : "aucun courant"}${r.U > 1 ? " &nbsp; U : " + nf(Math.round(r.U / 10) * 10, 0) + " V" : ""}</div>${triangleWatt(r, m)}
        ${m ? `<div class="sv-p wt-memo">En mémoire : cos φ ${m.cos == null ? "—" : Math.min(1, m.cos).toFixed(2).replace(".", ",")} · Q ${nfP(m.Q, "var")} · I ${esc(nfA(Math.max(0, ...m.I)))}</div>` : ""}
        <div class="rang"><button class="btn sec" type="button" data-wt="${m ? "oublier" : "garder"}">${m ? "Effacer la mémoire" : "Garder en mémoire"}</button></div>`;
    }
    if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
  }
  function majPince(force) {
    const z = $("sc-pince"); if (!z) return;
    const voir = !!sim && (outil === "pince" || !!pince);
    z.hidden = !voir; document.body.classList.toggle("pince", voir); if (!voir) return;
    const r = pince ? lirePince(force) : null;
    let h;
    if (!r) h = `<div class="sv-ecran">— A</div><div class="sv-p">${DOIGT ? "touche" : "clique sur"} un fil, ou un appareil</div>`;
    else if (pince.fil) h = `<div class="sv-ecran">${esc(r.texte)}</div><div class="sv-p">${r.I < 1e-4 ? "aucun courant dans ce fil" : "courant dans le fil, sous la pince"}</div>`;
    else {
      const pc = pieceParId(pince.piece);
      h = `<div class="sv-ecran">${esc(r.texte)}</div><div class="sv-p"><b>${esc(pc.ref || "")}</b>&nbsp;${r.lignes.length ? r.lignes.map(([n, I]) => `${esc(n)} ${esc(nfA(I))}`).join(" · ") : "aucun courant"}</div>`
        + (r.lignes.length > 1 ? `<div class="sv-p">tous ses fils ensemble : ${esc(nfA(r.ensemble))}</div>` : "")
        + (r.In ? `<div class="sv-p">In ≈ ${esc(nfA(r.In))} (${esc(nf(Number(M.parametres(pc).puissance) || 2.2))} kW)</div>` : "");
    }
    if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; }
    const t = monde.querySelector("[data-pince-t]"); if (t && r && pince.fil && t.textContent !== r.texte) t.textContent = r.texte;
  }
  function majVoltmetre() {
    const z = $("sc-volt"); if (!z) return;
    const voir = !!sim && (outil === "volt" || !!sondes.a || !!sondes.b);
    z.hidden = !voir; document.body.classList.toggle("volt", voir); if (!voir) return;
    const r = sondes.a && sondes.b ? sim.mesurer(sondes.a, sondes.b) : null;
    const v = r ? r.texte : "—";
    if (z.dataset.v === v + (sondes.a ? sondes.a.nom : "") + (sondes.b ? sondes.b.nom : "") + sondes.prochaine) return;
    z.dataset.v = v + (sondes.a ? sondes.a.nom : "") + (sondes.b ? sondes.b.nom : "") + sondes.prochaine;
    z.innerHTML = `<div class="sv-ecran">${esc(v)}</div><div class="sv-p"><i class="r"></i>${sondes.a ? esc(sondes.a.nom) : "pointe rouge : touche une borne"}</div><div class="sv-p"><i class="n"></i>${sondes.b ? esc(sondes.b.nom) : "pointe noire (COM)"}</div>`;
  }
  function marqueDe(m) {
    if (m.fil) { const f = filParId(m.fil); return f ? `<path class="marque-${m.cls}" d="M${f.pts.map((q) => q[0] * G + " " + q[1] * G).join("L")}"/>` : ""; }
    const pc = pieceParId(m.piece); if (!pc) return "";
    const b = M.boiteAbs(pc);
    return `<rect class="marque-${m.cls}" x="${b[0] * G - 6}" y="${b[1] * G - 6}" width="${(b[2] - b[0]) * G + 12}" height="${(b[3] - b[1]) * G + 12}" rx="6"/>`;
  }
  function surcouches() {
    let h = "";
    for (const m of marques) h += marqueDe(m);
    if (doc.type === "service" && svEtat && sim && SV) for (const c of SV.cibles(svEtat, schema)) h += c.boite ? `<rect class="ms-vise" x="${c.boite[0] * G - 6}" y="${c.boite[1] * G - 6}" width="${(c.boite[2] - c.boite[0]) * G + 12}" height="${(c.boite[3] - c.boite[1]) * G + 12}" rx="7"/>` : `<circle class="ms-vise" cx="${c.x * G}" cy="${c.y * G}" r="9"/>`;
    if ((outil === "volt" || outil === "ohm") && survolBorne) h += `<circle class="sonde-vise" cx="${survolBorne.x * G}" cy="${survolBorne.y * G}" r="7"/>`;
    if (sim && consig.cadenas && simE && simE.coupe) for (const pc of schema.pieces) if (pc.type === "reseau" || (pc.type === "alim" && /^(L|L1|L2|L3|\+24)$/.test(M.parametres(pc).pot))) { const b = M.boiteAbs(pc); h += cadenasSvg(b[0] * G - 18, b[1] * G - 2); }
    if (pince && pince.fil) {
      const f = filParId(pince.fil), x = pince.x * G, y = pince.y * G, r = lirePince();
      if (f) h += `<g class="pince-g"><path class="pince-m" d="M${x - 7} ${y - 5}A8.6 8.6 0 1 1 ${x - 7} ${y + 5}"/><text class="pince-t" x="${x + 11}" y="${y - 10}" data-pince-t="1">${esc(r ? r.texte : "")}</text></g>`;
    } else if (watt && sim) {
      const pc = pieceParId(watt.piece);
      if (pc) { const b = M.boiteAbs(pc); h += `<rect class="pince-c watt-c" x="${b[0] * G - 8}" y="${b[1] * G - 8}" width="${(b[2] - b[0]) * G + 16}" height="${(b[3] - b[1]) * G + 16}" rx="7"/>`; }
    } else if (pince && pince.piece) {
      const pc = pieceParId(pince.piece);
      if (pc) { const b = M.boiteAbs(pc); h += `<rect class="pince-c" x="${b[0] * G - 7}" y="${b[1] * G - 7}" width="${(b[2] - b[0]) * G + 14}" height="${(b[3] - b[1]) * G + 14}" rx="6"/>`; }
    }
    for (const [P, lab] of [[sondes, "+"], [sondesO, "Ω"]]) for (const [k, c] of [["a", "r"], ["b", "n"]]) {
      const q = P[k]; if (!q) continue;
      const sx = k === "a" ? 1 : -1;   // la pointe rouge penche à droite, la noire à gauche
      h += `<g class="sonde ${c}"><line x1="${q.x * G}" y1="${q.y * G}" x2="${q.x * G + 9 * sx}" y2="${q.y * G - 16}"/><circle cx="${q.x * G}" cy="${q.y * G}" r="4.2"/><text x="${q.x * G + 11 * sx}" y="${q.y * G - 19}">${k === "a" ? lab : "COM"}</text></g>`;
    }
    return h;
  }
  const depParId = (id) => (depProf && depProf.id === id ? depProf.D : X.DEPANNAGES.find((d) => d.id === id) || null);
  function garderDep() {
    if (doc.type !== "depannage" || !depEtat) return;
    garder(CLE.dep(doc.dep), Object.assign({ p: btoa(JSON.stringify(depEtat.panne)), mesures: depEtat.mesures.slice(-40), erreurs: depEtat.erreurs, trouve: depEtat.trouve, repare: depEtat.repare,
      debut: depEtat.debut, fin: depEtat.fin, abandon: depEtat.abandon, designations: depEtat.designations, envoi: depEtat.envoi, fautes: depEtat.fautes || 0, securite: (depEtat.securite || []).slice(-20) }, depProf && depProf.id === doc.dep ? { code: depProf.code } : {}));
  }
  function nouvellePanne(D, sauf) {   // au hasard, parmi les pannes que l'essai montre
    const s = D.base(), L = D.pannes ? D.pannes(s) : MO.pannesPossibles(s);   // D.pannes : une liste choisie (la station du labo : les pannes du CCF)
    for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
    const cle = (p) => JSON.stringify(p);
    for (const p of L) if ((!sauf || cle(p) !== cle(sauf)) && MO.panneVisible(s, p, D.essai)) return p;
    return L[0] || null;
  }
  function ouvrirDepannage(id, silencieux, neuve) {
    const D = depParId(id); if (!D) return;
    if (!D.prof) depProf = null;
    if (sim) arreterSim();
    if (doc.type === "defi" || doc.type === "libre") sauver();
    doc = { type: "depannage", dep: id };
    let e = null;
    if (!neuve) { const r = lire(CLE.dep(id)) || (D.prof ? reprendreLocal(id) : null); if (r && r.p) { try { e = { panne: JSON.parse(atob(r.p)), mesures: r.mesures || [], erreurs: r.erreurs || 0, trouve: !!r.trouve, repare: !!r.repare, debut: r.debut || Date.now(), fin: r.fin || null, abandon: !!r.abandon, designations: r.designations || [], envoi: r.envoi || "", fautes: r.fautes || 0, securite: r.securite || [] }; } catch (x) { e = null; } } }
    if (e) {   // une panne qui n'existe plus : on en tire une autre (une panne de la liste choisie du dépannage compte aussi : M1 isolement sur 1U, au Ciné 3S)
      const s0 = D.base(), dans = (L) => L.some((q) => JSON.stringify(q) === JSON.stringify(e.panne));
      if (!dans(MO.pannesPossibles(s0)) && !(D.pannes && dans(D.pannes(s0)))) e = null;
    }
    if (e && D.prof && JSON.stringify(e.panne) !== JSON.stringify(D.panne)) e = null;
    depEtat = e || { panne: D.prof ? D.panne : nouvellePanne(D, neuve), mesures: [], erreurs: 0, trouve: false, repare: false, debut: Date.now(), fin: null, abandon: false, designations: [], envoi: "", fautes: 0, securite: [] };
    marques = depEtat.trouve ? [Object.assign(depEtat.panne.fil ? { fil: depEtat.panne.fil } : { piece: depEtat.panne.piece }, { cls: "panne" })] : [];
    garderDep();
    chargerSchema(D.base());
    garder(CLE.dernier, doc);
    fermerDialogues();
    if (history.replaceState) history.replaceState(null, "", D.prof ? "#panne=" + depProf.code : "#depannage=" + id);
    demarrerSim();
    if (!silencieux) ouvrirPanneau(true);
    if (D.prof && depEtat.trouve && depEtat.envoi !== "envoye" && depEtat.envoi !== "file") envoyerDep();   // pas encore parti : on réessaie
  }
  // un élève qui a commencé sans être connecté, puis s'est connecté : il reprend où il en était (une seule fois, et
  // seulement si c'est récent : sur un ordinateur partagé, on ne reprend pas le travail de quelqu'un d'autre)
  function reprendreLocal(id) {
    if (QUI === "local") return null;
    const k = "schemas:dep:local:" + id, r = lire(k);
    if (!r || !r.p || !(Date.now() - (r.debut || 0) < 4 * 3600e3)) return null;
    try { localStorage.removeItem(k); } catch (e) { /* rien */ }
    return r;
  }
  function quitterDepannage() {
    if (sim) arreterSim();
    depEtat = null; marques = []; depProf = null; retourLibre();
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    sauver();
  }
  function relancerSim() { if (sim) { cancelAnimationFrame(rafId); appuis.clear(); PR.live.fermer(); sim = null; } demarrerSim(); }
  function nomPiece(pc) {
    const r = pc.ref || M.TYPES[pc.type].court, t = pc.type, P = M.parametres(pc);
    if (t === "poles") return `les pôles de ${r}`;
    if (t === "sectionneur") return `le sectionneur ${r}`;
    if (t === "thermique") return `le relais thermique ${r}`;
    if (t === "fusible") return `le fusible ${r}`;
    if (t === "differentiel") return `le différentiel ${r}`;
    if (t === "cpi") return `le contrôleur d'isolement ${r}`;
    if (M.BOBINES.indexOf(t) >= 0) return `la bobine de ${r}`;
    if (t === "voyant") return `le voyant ${r}`;
    if (t === "electrovanne") return `la bobine de l'électrovanne ${r}`;
    if (t === "frein") return `la bobine du frein ${r}`;
    if (t === "moteur" || t === "moteur6" || t === "moteur2v") return `le moteur ${r}`;
    if (t === "alim" || t === "reseau") return "l'alimentation";
    if (t === "automate") return P.modele === "zelio" ? `le module logique ${r}` : `l'automate ${r}`;
    if (t === "rm4") return `le relais de niveau ${r}`;
    if (t === "alim24") return `l'alimentation 24 V ${r}`;
    if (t === "spbe") return `la station ${r} (son clapet C4)`;
    if (t === "salle") return `le pupitre opérateur de la salle ${r}`;
    if (t === "transfo3") return M.parametres(pc).couplage === "Dyn11" ? `le transformateur ${r}` : `le transformateur de séparation ${r}`;
    if (t === "mesure") return `le point de mesure ${P.nom || r}`;
    if (t === "self" || t === "self3") return `la self ${r}`;
    if (t === "condensateur") return `le condensateur ${r}`;
    if (t === "gradateur") return `le gradateur ${r}`;
    if (t === "telecommande") return `la télécommande ${r}`;
    if (t === "baes") return `le BAES ${r}`;
    if (t === "mn") return `la bobine à manque de tension de ${r}`;
    if (t === "ventilateur") return `le ventilateur ${r}`;
    if (t === "luminaire") return `la lampe ${r}`;
    if (t === "inter_sect") return `l'interrupteur de proximité ${r}`;
    if (t === "commutateur") return `le contact ${P.num || ""} du commutateur ${r} (fermé sur ${P.ferme})`;
    if (/^bp_|arret_urgence/.test(t)) return `le bouton ${r}${P.num ? " (" + P.num + ")" : ""}`;
    return `le contact ${r}${P.num ? " " + P.num : ""}`;
  }
  function decrirePanne(p, present) {
    if (!p) return "";
    const etait = present ? "est" : "était", cond = present ? "ne conduit plus" : "ne conduisait plus", ferm = present ? "ne se ferme plus" : "ne se fermait plus";
    if (p.fil) {
      const f = filParId(p.fil); if (!f) return `un fil ${etait} coupé`;
      const bout = (q) => { for (const pc of schema.pieces) for (const b of M.bornesAbs(pc)) if (b.x === q[0] && b.y === q[1]) return nomBorne(pc, b); return null; };
      const a = bout(f.pts[0]), b = bout(f.pts[f.pts.length - 1]);
      return a && b ? `le fil entre ${a} et ${b} ${etait} coupé` : a || b ? `le fil qui part de ${a || b} ${etait} coupé` : `un fil ${etait} coupé`;
    }
    const pc = pieceParId(p.piece); if (!pc) return "";
    const r = pc.ref || "", t = pc.type, pole = p.i != null ? `${2 * p.i + 1}-${2 * p.i + 2}` : "";
    if (p.sorte === "soude") return `${t === "poles" ? `le pôle ${pole} de ${r}` : nomPiece(pc)} ${etait} soudé (${present ? "il reste" : "il restait"} fermé)`;
    if (p.sorte === "court") return `${t === "electrovanne" ? `la bobine de l'électrovanne ${r}` : t === "frein" ? `la bobine du frein ${r}` : `la bobine de ${r}`} ${etait} en court-circuit`;
    if (p.sorte === "reglage") return `le relais thermique ${r} ${etait} réglé trop bas (il déclenche alors que le moteur tire son courant normal)`;
    if (p.sorte === "phases") return `deux phases ${present ? "sont" : "étaient"} inversées au bornier du moteur ${r}`;
    if (p.sorte === "fonction") return `le sélecteur de fonction du relais de niveau ${r} ${etait} sur la mauvaise position (${present ? "il colle" : "il collait"} quand l'eau ne touche pas l'électrode, et inversement)`;
    if (p.sorte === "sensib") return `la sensibilité du relais de niveau ${r} ${etait} réglée au maximum (100 kΩ) : ${present ? "il voit" : "il voyait"} de l'eau même quand l'électrode en est sortie (il reste à 1)`;
    if (p.sorte === "clapet") return `le clapet anti-siphonnage C4 de ${r} ${present ? "ne tient plus" : "ne tenait plus"} : à l'arrêt de P2 et P3, le réservoir se vide dans le bassin`;
    if (/^(consigne|ecart|hyst)$/.test(p.sorte)) {   // la salle : un réglage changé au pupitre opérateur
      const P = M.parametres(pc), v = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");
      if (p.sorte === "consigne") return `au pupitre opérateur de ${r}, la consigne ${etait} réglée à ${v(p.valeur)} °C au lieu de ${v(P.consigne)} °C : la salle ${present ? "chauffe" : "chauffait"} beaucoup trop`;
      if (p.sorte === "ecart") return `au pupitre opérateur de ${r}, l'écart de ventilation ${etait} réglé à ${v(p.valeur)} °C au lieu de ${v(P.ecart)} °C : l'extraction ${present ? "reste" : "restait"} en petite vitesse quand la salle chauffe`;
      return `au pupitre opérateur de ${r}, l'hystérésis du chauffage ${etait} réglée à ${v(p.valeur)} °C au lieu de ${v(P.hyst)} °C : le chauffage ${present ? "ne repart" : "ne repartait"} que quand la salle ${present ? "est" : "était"} déjà froide`;
    }
    if (p.sorte === "isolement") return `un enroulement du moteur ${r} ${present ? "touche" : "touchait"} sa carcasse (défaut d'isolement${p.borne ? " sur " + p.borne : ""})`;
    if (p.sorte === "ouvert") return `l'interrupteur de proximité ${r} ${present ? "est resté" : "était resté"} ouvert après une intervention : le moteur qu'il isole ne peut pas tourner`;
    if (t === "transfo3") return `l'enroulement de la phase ${["L1", "L2", "L3"][p.i] || "?"} du transformateur ${r} ${etait} coupé`;
    if (t === "mesure") { const P = M.parametres(pc), nb = Math.max(1, Math.min(4, P.poles | 0)), noms = P.neutre === "oui" ? ["N", "L1", "L2", "L3"] : nb === 3 ? ["L1", "L2", "L3"] : nb === 2 ? ["le retour", "la phase"] : ["la phase"];
      return `le cavalier ${nb === 2 && P.neutre !== "oui" ? "de " : "du conducteur "}${noms[p.i] || p.i + 1} du point de mesure ${P.nom || r} ${present ? "manque" : "manquait"} (oublié après une mesure) : ce conducteur ${present ? "est ouvert" : "était ouvert"}`; }
    if (t === "self" || t === "self3") return `l'enroulement ${t === "self3" ? ["E1-S1", "E2-S2", "E3-S3"][p.i] + " " : ""}de la self ${r} ${etait} coupé`;
    if (t === "condensateur") return `le condensateur ${r} ${etait} coupé (sec) : le filtre ne ${present ? "filtre" : "filtrait"} plus ce conducteur`;
    if (t === "gradateur") return `le gradateur ${r} ${etait} hors service : la lampe ne ${present ? "s'allume" : "s'allumait"} plus`;
    if (t === "telecommande") return `la télécommande ${r} ${etait} hors service : ses boutons ne ${present ? "font" : "faisaient"} plus rien`;
    if (t === "baes") return `la batterie du BAES ${r} ${etait} hors service : il ne ${present ? "s'allume" : "s'allumait"} plus quand le secteur ${present ? "disparaît" : "disparaissait"}`;
    if (t === "mn") return `la bobine à manque de tension de ${r} ${etait} coupée : ${r} ne ${present ? "tient" : "tenait"} plus fermé`;
    if (t === "ventilateur") return `le ventilateur ${r} ${etait} hors service : le coffret ${present ? "chauffe" : "chauffait"} plus`;
    if (t === "luminaire") return `la lampe ${r} ${etait} grillée`;
    if (t === "rm4") return p.i === 0 ? `le contact 15-18 du relais de niveau ${r} ${ferm}` : `le relais de niveau ${r} ${etait} hors service (il ne colle plus)`;
    if (t === "alim24") return `l'alimentation 24 V ${r} ${present ? "ne donne plus rien" : "ne donnait plus rien"}`;
    if (t === "poles" || t === "disjoncteur" || t === "disj_moteur" || t === "differentiel" || t === "inter_sect") return `le pôle ${pole} de ${r} ${cond}`;
    if (t === "sectionneur") return `le fusible ${pole} du sectionneur ${r} ${etait} fondu (sans que ça se voie)`;
    if (t === "thermique") return `l'élément ${pole} du relais thermique ${r} ${etait} coupé`;
    if (t === "fusible") return `le fusible ${r} ${etait} fondu (sans que ça se voie)`;
    if (M.BOBINES.indexOf(t) >= 0) return `la bobine de ${r} ${etait} coupée`;
    if (t === "voyant") return `le voyant ${r} ${etait} grillé`;
    if (t === "electrovanne") return `la bobine de l'électrovanne ${r} ${etait} coupée`;
    if (t === "frein") return `la bobine du frein ${r} ${etait} coupée`;
    return `${nomPiece(pc)} ${M.nature(pc) === "nf" ? cond : ferm}`;
  }
  function memePanneFil(a, b) {   // deux fils sont la même panne si les couper sépare les mêmes bornes
    if (a === b) return true;
    const part = (id) => {
      const n = M.netlist(Object.assign({}, schema, { fils: schema.fils.filter((f) => f.id !== id) })), m = new Map();
      return Object.keys(n.borne).sort().map((k) => { const v = n.borne[k]; if (!m.has(v)) m.set(v, m.size); return k + "=" + m.get(v); }).join("|");
    };
    return part(a) === part(b);
  }
  function cibleDesignation(w, tac) {
    const pc = pieceA(w, 0); if (pc) return { piece: pc };
    const fh = filA(w, rayon(tac ? 14 : 7)); if (fh) return { fil: fh.f };
    const pc2 = pieceA(w, tac ? 6 : 2); if (pc2) return { piece: pc2 };
    return null;
  }
  function designer(c) {
    if (doc.type !== "depannage" || !depEtat || depEtat.trouve || !depEtat.panne) return;
    const p = depEtat.panne;
    const ok = c.fil ? !!p.fil && memePanneFil(p.fil, c.fil.id) : !!p.piece && p.piece === c.piece.id;
    (depEtat.designations = depEtat.designations || []).push((ok ? "✓ " : "✗ ") + (c.fil ? "un fil" + (() => { const d = decrirePanne({ fil: c.fil.id }, true); const m = /entre (.*) et (.*) est/.exec(d); return m ? ` (${m[1]} – ${m[2]})` : ""; })() : nomPiece(c.piece)));
    if (ok) {
      depEtat.trouve = true; depEtat.fin = Date.now(); garderDep();
      marques = [Object.assign(p.fil ? { fil: p.fil } : { piece: p.piece }, { cls: "panne" })];
      if (!depProf) {
        const P = lire(CLE.depProgres) || {}, n = depEtat.mesures.length, av = P[doc.dep];
        P[doc.dep] = { ok: true, t: Date.now(), mesures: av && av.mesures != null ? Math.min(av.mesures, n) : n, fois: ((av && av.fois) || 0) + 1 };
        garder(CLE.depProgres, P);
      }
      choisirOutil("fleche");
      bulle(`Bravo, trouvé : ${esc(decrirePanne(p))}. Note : ${nf(noteDep())} / 20.`, 6000);
      if (depProf) envoyerDep(); else envoyerDepEntrainement();
    } else {
      depEtat.erreurs++; garderDep();
      const m = Object.assign(c.fil ? { fil: c.fil.id } : { piece: c.piece.id }, { cls: "bon" });
      marques = marques.filter((x) => x.cls !== "bon").concat([m]);
      setTimeout(() => { marques = marques.filter((x) => x !== m); rendre(); }, 2200);
      choisirOutil("volt");
      const A = c.piece && simE && simE.appareils[c.piece.ref];
      if (A && (A.fondu || (A.fondus && A.fondus.some(Boolean)))) bulle(`Non : ${esc(c.piece.ref)} a fondu, mais il n'est pas en panne : c'est une conséquence. Remplace-le, et cherche pourquoi il fond (à l'ohmmètre, hors tension).`, 7000);
      else if (A && A.declenche && c.piece.type !== "thermique") bulle(`Non : ${esc(c.piece.ref)} a déclenché, mais il n'est pas en panne. Réarme-le, et cherche ce qui le fait déclencher.`, 6500);
      else bulle(`Non : ${c.fil ? "ce fil" : esc(nomPiece(c.piece))} est en bon état. Mesure encore : au voltmètre (sous tension), ou à l'ohmmètre (hors tension).`, 5500);
    }
    majCarteDep(); rendre();
  }
  function carteDepannage() {
    const D = depParId(doc.dep); if (!D || !depEtat) return "";
    const k = X.DEPANNAGES.indexOf(D), fait = !D.prof && !!(lire(CLE.depProgres) || {})[D.id];
    return `<div class="pn-carte pn-defi pn-dep"><div class="eyebrow">${D.prof ? "Dépannage du professeur · même panne pour toute la classe" : `Dépannage ${k + 1} sur ${X.DEPANNAGES.length} · ${"●".repeat(D.niveau)}${"○".repeat(3 - D.niveau)}${fait ? " · déjà réussi ✓" : ""}`}</div>
      <h2>${esc(D.titre)}</h2>
      ${D.prof ? (session && session.nom ? `<p class="dp-qui ok">Connecté(e) : <b>${esc(session.nom)}</b>. Ta note partira au professeur dès que tu auras trouvé.</p>`
        : `<p class="dp-qui ko">Tu n'es pas connecté(e) au site : ta note ne partira pas au professeur. <a href="../index.html">Connecte-toi d'abord</a>, puis rouvre ce lien.</p>`) : ""}
      <p>Le schéma est juste, mais une <b>panne</b> y est cachée : un fil coupé, un contact qui ne conduit plus ou qui reste collé (soudé), une bobine coupée ou en court-circuit, un voyant ou un fusible, un relais thermique mal réglé, deux phases inversées…${D.pannes ? (D.id === "p8-harmotris" ? " Sur ce banc : les pannes du CCF, comme un cavalier oublié sur un point de mesure, une bobine à manque de tension coupée, un ventilateur hors service, un condensateur de filtre coupé (l'analyseur de réseau le montre : clique sur U1/I1)." : D.id === "p7-3sa" ? " Au Ciné 3S : les pannes du CCF, comme un réglage changé au pupitre opérateur (regarde la carte de la salle), une borne desserrée, un interrupteur de proximité resté ouvert, un défaut d'isolement (le CPI le signale), et dans la chaîne du désenfumage, du gradateur, du BAES ou de sa télécommande."
        : D.id === "p9-mc-labo" ? " Sur ce monte-charge : des pannes comme au CCF, comme un fusible ou une bobine dans la commande du frein (le moteur force, regarde la carte du variateur), un capteur de position, deux phases inversées au moteur, un contact de porte (regarde la carte de PO1 et ses voyants)." : " Sur cette station : les pannes du CCF, comme un relais de niveau mal réglé (regarde sa face avant), une borne desserrée, un clapet qui fuit (regarde l'eau).") : ""} Ici, les fils ne montrent pas la tension : il faut <b>mesurer</b>.</p>
      <details class="dp-ok" open><summary>Ce qui doit se passer</summary>${D.fonctionnement}</details>
      <ol class="dp-etapes"><li>Essaie le schéma : qu'est-ce qui ne marche pas ?</li><li>Sous tension, prends le <b>voltmètre</b> : pointe rouge sur une borne, pointe noire sur une autre (par exemple N ou 0 V). Cherche où la tension s'arrête.</li><li>Hors tension seulement, l'<b>ohmmètre</b> : <button class="lien" type="button" id="dp-consig">consigne</button> d'abord (couper, cadenas, VAT), puis mesure une bobine, un contact, un enroulement.</li><li>Désigne l'élément en panne.</li></ol>
      <div class="rang"><button class="btn" type="button" id="dp-volt" aria-pressed="${outil === "volt"}">Voltmètre</button><button class="btn sec" type="button" id="dp-ohm" aria-pressed="${outil === "ohm"}">Ohmmètre</button><button class="btn sec" type="button" id="dp-designer" aria-pressed="${outil === "designer"}"${depEtat.trouve || depEtat.repare ? " disabled" : ""}>Désigner la panne</button></div>
      <div id="dp-suivi">${suiviDep()}</div>
      <p class="discret dp-bareme">Note sur 20 : −${nf((D.bareme || BAREME).parMesure)} par mesure au-delà de ${(D.bareme || BAREME).libres}, −${nf((D.bareme || BAREME).parErreur)} par mauvaise désignation, −${nf(baremeDe(D).parFaute)} par faute de sécurité (ohmmètre sans consigner).</p>
      <div class="rang">${D.prof ? `<button class="btn sec" type="button" id="dp-abandon"${depEtat.trouve ? " hidden" : ""}>Abandonner (note 0)</button>` : `<button class="btn sec" type="button" id="dp-nouvelle">Nouvelle panne</button>`}<button class="btn sec" type="button" id="dp-quitter">Quitter le dépannage</button></div></div>`;
  }
  function suiviDep() {
    const n = depEtat.mesures.length, e = depEtat.erreurs;
    const f = depEtat.fautes || 0;
    let h = `<p class="dp-cpt">${n} mesure${n > 1 ? "s" : ""}${e ? ` · ${e} erreur${e > 1 ? "s" : ""}` : ""}${f ? ` · <span class="dp-faute">${f} faute${f > 1 ? "s" : ""} de sécurité</span>` : ""}</p>`;
    if (n) h += `<ul class="dp-mesures">${depEtat.mesures.slice(-6).reverse().map((m) => `<li><span><i class="r"></i>${esc(m.a)} <i class="n"></i>${esc(m.b)}</span><b>${esc(m.t)}</b></li>`).join("")}</ul>`;
    if (depEtat.trouve) {
      h += depEtat.abandon ? `<div class="bravo ko">Abandon : ${esc(decrirePanne(depEtat.panne))}. Note : 0 / 20.</div>`
        : `<div class="bravo">Trouvé : ${esc(decrirePanne(depEtat.panne))}. ${n} mesure${n > 1 ? "s" : ""}, ${e ? `${e} erreur${e > 1 ? "s" : ""}` : "aucune erreur"}${f ? `, ${f} faute${f > 1 ? "s" : ""} de sécurité` : ""}. <b>Note : ${nf(noteDep())} / 20</b>.</div>`;
      if (depProf) {
        const E = depEtat.envoi, nom = session && session.nom ? esc(session.nom) : "";
        h += E === "envoye" ? `<p class="dp-envoi ok">Résultat envoyé au professeur ✓${nom ? ` (${nom})` : ""}</p>`
          : E === "file" ? `<p class="dp-envoi ok">Résultat gardé : il partira dès que le site sera joignable ✓</p>`
          : E === "en cours" ? `<p class="dp-envoi">Envoi au professeur…</p>`
          : `<p class="dp-envoi ko">${E === "deconnecte" ? "Tu n'es pas connecté(e) au site : ton résultat n'est pas parti. Connecte-toi sur la page d'accueil, puis reviens ici." : E === "expire" ? "Ta connexion au site a expiré : reconnecte-toi sur la page d'accueil, puis reviens ici." : "Le résultat n'a pas pu partir."} Sinon, montre cet écran au professeur.</p><div class="rang"><button class="btn sec" type="button" id="dp-renvoyer">Envoyer mon résultat</button></div>`;
      } else if (/^(envoye|file)$/.test(depEtat.envoi || "")) h += `<p class="discret">Ton professeur le voit dans son suivi ✓</p>`;
      h += depEtat.repare ? `<p class="discret">Réparé : essaie le schéma, il marche de nouveau.</p>` : `<div class="rang"><button class="btn" type="button" id="dp-reparer">Réparer et essayer</button></div>`;
    }
    return h;
  }
  function majCarteDep() { const z = $("dp-suivi"); if (!z || !depEtat) return; z.innerHTML = suiviDep(); brancherSuivi(); const pg = $("pn-poignee"); if (pg) pg.querySelector("span").textContent = titrePanneau(); const bd = $("dp-designer"); if (bd) bd.disabled = depEtat.trouve || depEtat.repare; const ab = $("dp-abandon"); if (ab) ab.hidden = depEtat.trouve; }
  const baremeDe = (D) => Object.assign({}, BAREME, (D && D.bareme) || {});
  function noteDep() {
    const D = depParId(doc.dep), b = baremeDe(D);
    if (!depEtat || depEtat.abandon) return 0;
    const pen = Math.max(0, depEtat.mesures.length - b.libres) * b.parMesure + depEtat.erreurs * b.parErreur + (depEtat.fautes || 0) * b.parFaute;
    return Math.max(0, Math.round((20 - pen) * 4) / 4);
  }

  /* ---------- la mise en service guidée (service.js) : un coffret neuf, la fiche de contrôles, la note ---------- */
  const svEnvoi = () => { const E = svEtat && svEtat.envoi; return !svEtat || !svEtat.fin ? "" : E === "envoye" ? "Ta note est dans le suivi du professeur ✓" : E === "file" ? "Note gardée : elle partira dès que le site sera joignable ✓" : E === "en cours" ? "Envoi au professeur…" : session ? "" : "Tu n'es pas connecté(e) au site : la note reste dans ce navigateur."; };
  const ctxSv = () => ({ schema, consigne: consigne(), coupe: !!(simE && simE.coupe), megohm, outil: outil === "ohm" ? (megohm ? "megohm" : "ohm") : outil, sur: Date.now() - svSur < 4000, t: sim ? sim.temps() : 0, nom: session && session.nom ? session.nom : "", envoi: svEnvoi() });
  function garderSv() { if (doc.type === "service" && svEtat) garder(CLE.sv(doc.service), SV.garder(svEtat)); }
  function ouvrirService(id, silencieux, neuve) {
    if (!SV || !SV.casDe(id)) return;
    if (sim) arreterSim();
    if (doc.type === "defi" || doc.type === "libre") sauver();
    depEtat = null; depProf = null; lecEtat = null;
    doc = { type: "service", service: id };
    svEtat = (!neuve && SV.relire(lire(CLE.sv(id)))) || SV.nouveau(id);
    marques = []; megohm = false;
    garderSv();
    chargerSchema(SV.schema(svEtat));
    garder(CLE.dernier, doc);
    fermerDialogues();
    if (history.replaceState) history.replaceState(null, "", "#service=" + id);
    demarrerSim();
    if (!silencieux) ouvrirPanneau(true);
  }
  function quitterService() {
    if (sim) arreterSim();
    svEtat = null; marques = []; megohm = false; retourLibre();
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    sauver();
  }
  function relancerService() {   // après une correction : la simulation repart sans le défaut, et reste consignée
    const cons = consigne();
    relancerSim();
    if (cons && sim) { sim.couper(true); consig.cadenas = true; consig.vat = true; majSim(true); majConsig(); rendre(); }
  }
  // ce que la simulation fait voir (appelé avec l'état vrai, avant de le masquer)
  function svTic(E) {
    if (!svEtat || svEtat.fin || !sim) return;
    const r = SV.tic(svEtat, E, { schema, consigne: !!E.coupe && consig.cadenas && consig.vat, t: sim.temps() });
    for (const a of r.actions) sim.action(a[0], a[1]);
    for (const f of r.fautes) { consig.fautes++; bulle(`<b class="bulle-ko">⚠ Faute de sécurité.</b> ${esc(f)}`, 8000); }
    if (r.msgs.length && !r.fautes.length) { const der = r.msgs[r.msgs.length - 1], id = /Conforme ou non conforme/.test(der) ? ["sens", "sens2"].find((k) => svEtat.L[k] && svEtat.L[k].m && !svEtat.L[k].fait && !svEtat.L[k].nc) : null; bulle(der + (id ? boutonsVerdict(id) : ""), id ? 20000 : 7000); }
    if (r.change || r.msgs.length || r.fautes.length) garderSv();
  }
  const boutonsVerdict = (id) => (window.innerWidth > 980 ? "" : `<span class="ms-bv"><button class="btn sec" type="button" data-ms-v="c" data-ms-id="${id}">Conforme</button><button class="btn sec" type="button" data-ms-v="nc" data-ms-id="${id}">Non conforme</button></span>`);   // au téléphone, où la fiche est repliée en bas ; sur PC, les deux boutons sont dans la fiche, à droite
  function svRetour(q) { if (!q) return; garderSv(); if (q.msg) bulle(q.msg + (q.ligne ? boutonsVerdict(q.ligne) : ""), q.ligne ? 20000 : 6500); majCarteSv(); rendre(); }
  function svJuger(id, v) { const r = SV.juger(svEtat, id, v); if (r) { garderSv(); bulle(r.msg, 9000); majCarteSv(); rendre(); } }
  function svPince(clic) {   // la pince est posée (ou l'était déjà quand le moteur a fini de démarrer)
    if (doc.type !== "service" || !svEtat || svEtat.fin || !pince || !sim || svEtat.L.courant.m) return;
    const q = SV.mesurePince(svEtat, pince, lirePince(true), sim.etat(), ctxSv());
    if (q && (clic || q.ligne)) svRetour(q);
  }
  const carteService = () => (svEtat && SV ? `<div id="ms-carte">${SV.carte(svEtat, ctxSv())}</div>` : "");
  function majCarteSv() { const z = $("ms-carte"); if (!z || !svEtat) return; const h = SV.carte(svEtat, ctxSv()); if (z.dataset.h !== h) { z.dataset.h = h; z.innerHTML = h; } }
  function flashConsig() { ouvrirPanneau(true); const c = $("sm-consig"); if (c) { c.scrollIntoView({ block: "nearest", behavior: "smooth" }); c.classList.add("flash"); setTimeout(() => c.classList.remove("flash"), 900); } }
  function brancherService() {
    const z = $("ms-carte"); if (!z || z.dataset.b) return; z.dataset.b = "1"; z.dataset.h = SV.carte(svEtat, ctxSv());
    z.addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b || !svEtat || doc.type !== "service") return;
      const D = b.dataset;
      if (D.msOutil) {   // l'appareil de mesure de la ligne : ohmmètre, mégohmmètre (le même, sur son calibre MΩ), voltmètre, pince
        const o = D.msOutil === "megohm" ? "ohm" : D.msOutil, veutMeg = D.msOutil === "megohm";
        if (o === "ohm") sondesO = ohmVide(); else if (o === "volt") sondes = { a: null, b: null, prochaine: "a" };   // une mesure neuve
        choisirOutil(o); megohm = veutMeg;
        majOhmmetre(); majVoltmetre(); majCarteSv(); rendre(); feuilleDAbord(); return;
      }
      if (D.msV) { svJuger(D.msId, D.msV); return; }
      if (D.msCorr) { const r = SV.corriger(svEtat, D.msCorr, ctxSv()); if (!r) return; bulle(r.msg, 8000); if (r.ok) { garderSv(); relancerService(); } else flashConsig(); return; }
      const k = D.ms;
      if (k === "consig") flashConsig();
      else if (k === "regler") { const r = SV.validerReglage(svEtat); if (r) { garderSv(); bulle(r.msg, 9000); majCarteSv(); rendre(); } }
      else if (k === "rendre" && !(Date.now() - svSur < 4000)) { svSur = Date.now(); majCarteSv(); setTimeout(majCarteSv, 4100); }   // en deux temps
      else if (k === "conclure" || k === "rendre") {
        svSur = 0; SV.conclure(svEtat); garderSv();
        const P = lire(CLE.svProgres) || {}; if (!P[doc.service] || svEtat.note > P[doc.service].note) { P[doc.service] = { note: svEtat.note, t: Date.now() }; garder(CLE.svProgres, P); }
        choisirOutil("fleche"); construirePanneauSim(); rendre(); envoyerService(); ouvrirFiche();
      }
      else if (k === "fiche") ouvrirFiche();
      else if (k === "nouvelle") { ouvrirService(doc.service, true, true); bulle("Un autre moteur, et peut-être un autre défaut caché. À toi.", 4500); }
      else if (k === "quitter") quitterService();
    });
    z.addEventListener("input", (ev) => {   // la molette du relais thermique : l'aiguille suit le curseur
      if (ev.target.id !== "ms-ir" || !svEtat) return;
      const v = SV.regler(svEtat, ev.target.value), o = $("ms-ir-v"), f = $("ms-molette");
      if (o) o.textContent = nf(v, 1) + " A";
      if (f) f.innerHTML = SV.molette(svEtat);
      const C = SV.casDe(svEtat), pc = schema.pieces.find((q) => q.ref === C.prot && (q.type === "thermique" || q.type === "disj_moteur"));
      if (pc) { pc.p = Object.assign({}, pc.p, { cal: v }); dessiner(); }
      garderSv(); z.dataset.h = SV.carte(svEtat, ctxSv());
    });
  }
  async function envoyerService() {   // la note part dans le suivi (si l'élève est connecté), comme une lecture de schéma
    const E = svEtat, C = E && SV.casDe(E); if (!session || !E || !E.fin || E.envoi) return;
    E.envoi = "en cours"; majCarteSv();
    const r = await envoyerAuSite({ module: "schemas-service-" + C.id, titre: "Schéma simu · Mise en service : " + C.titre, type: "externe", score: E.note, score_max: 20,
      duree_s: Math.round(((E.fin || Date.now()) - (E.debut || Date.now())) / 1000), details: SV.details(E) });
    E.envoi = r; if (E === svEtat) { garderSv(); majCarteSv(); }
  }
  function ouvrirFiche() {
    if (!svEtat || !SV) return;
    $("d-fiche-c").innerHTML = SV.fiche(svEtat, ctxSv()) + `<div class="rang"><button class="btn" type="button" id="fi-imprimer">Imprimer la fiche</button></div>`;
    $("fi-imprimer").onclick = () => { $("sc-impression").innerHTML = SV.fiche(svEtat, ctxSv()); fermerDialogues(); setTimeout(() => window.print(), 80); };
    ouvrirDialogue("d-fiche");
  }

  /* =====================================================================
     COURTS-CIRCUITS ET SÉLECTIVITÉ (protections.js) : page libre (Fichier) ou exercice (Défis, #icc=<id>)
     ===================================================================== */
  const PT = window.SchemasProtections || null;
  let iccEtat = null;   // { exo, inst, rep, essais, pts, ok, debut, fin, envoi }
  const cleIcc = (id) => "schemas:icc:" + QUI + ":" + id, CLE_ICCS = "schemas:iccs:" + QUI;
  const iccFini = (E) => !!E.exo && PT.CHAMPS.every((c) => E.ok[c.k] || (E.essais[c.k] || 0) >= 3);
  function garderIcc() { const E = iccEtat; if (!E) return; if (E.exo) garder(cleIcc(E.exo.id), { rep: E.rep, essais: E.essais, pts: E.pts, ok: E.ok, debut: E.debut, fin: E.fin, envoi: E.envoi }); else garder("schemas:icc-libre", E.inst); }
  function ouvrirIcc(id, neuf) {
    if (!PT) return;
    const exo = id ? PT.EXERCICES.find((x) => x.id === id) : null;
    if (id && !exo) return;
    if (exo) { const P = (!neuf && lire(cleIcc(exo.id))) || {}; iccEtat = { exo, inst: PT.valider(exo.inst), rep: P.rep || {}, essais: P.essais || {}, pts: P.pts || {}, ok: P.ok || {}, debut: P.debut || Date.now(), fin: P.fin || 0, envoi: P.envoi || "" }; }
    else iccEtat = { exo: null, inst: PT.valider(lire("schemas:icc-libre") || {}) };
    rendreIcc(); ouvrirDialogue("d-icc");
    if (history.replaceState) history.replaceState(null, "", "#icc" + (exo ? "=" + exo.id : ""));
  }
  function rendreIcc() {
    const E = iccEtat; if (!E) return;
    brancherIcc();
    const exo = E.exo, fini = iccFini(E);
    if (exo) { const r0 = PT.calculer(E.inst); if (E.ok.pdc1 || (E.essais.pdc1 || 0) >= 3) E.inst.q1.pdc = r0.pdc1 || E.inst.q1.pdc; if (E.ok.pdc2 || (E.essais.pdc2 || 0) >= 3) E.inst.q2.pdc = r0.pdc2 || E.inst.q2.pdc; }
    const r = PT.calculer(E.inst), i = r.inst, clos = (k) => E.ok[k] || (E.essais[k] || 0) >= 3;
    $("d-icc-t").textContent = exo ? "Courts-circuits : " + exo.titre : "Courts-circuits et sélectivité";
    const opt = (L, v, f) => L.map((x) => `<option value="${x}"${x === v ? " selected" : ""}>${esc(f ? f(x) : x)}</option>`).join("");
    let h = exo ? `<p>${esc(exo.resume)} Calcule les deux courants de court-circuit, choisis les pouvoirs de coupure dans le catalogue, puis dis si la sélectivité entre Q1 et Q2 est totale, partielle ou nulle.</p>`
      : `<p class="discret">Un transformateur, un TGBT, un tableau : change les valeurs, les courants de court-circuit, les pouvoirs de coupure et les courbes suivent. Méthode des impédances, comme Caneco (Icc = 1,1 × 400 / (√3 × Z)).</p>`;
    h += `<div class="pr-cols"><div class="dim-uni">${PT.unifilaire(r, exo && !fini ? { A: !clos("IccA"), B: !clos("IccB"), p1: !clos("pdc1"), p2: !clos("pdc2") } : null)}</div><div class="pr-droite">`;
    if (!exo) {
      // la gamme (courbes.js, 4 décembre) : la norme, ou un disjoncteur d'une marque, avec ses calibres, ses courbes ou son réglage Ir
      const CB = window.SchemasCourbes, gOf = (q) => (CB && q.gamme ? CB.gamme(q.gamme) : null);
      const gamOf = (k, q) => !PT.gammes ? "" : `<label class="dim-large">Gamme<select data-ic="${k}.gamme">${PT.gammes().map((x) => `<option value="${x.id}"${x.id === (q.gamme || "norme") ? " selected" : ""}>${esc(x.nom)}</option>`).join("")}</select></label>`;
      const calOf = (q) => { const G = gOf(q); return G ? CB.calibresDe(G, q.courbe) : PT.CALIBRES; };
      const crbOf = (k, q) => { const G = gOf(q); return G && G.sorte === "boitier" ? `<label>Réglage thermique Ir<select data-ic="${k}.k">${opt(G.k, q.k || 1, (x) => `${PT.fr(x, 1)} × In = ${PT.fr(x * q.In, 0)} A`)}</select></label>`
        : G ? `<label>Courbe<select data-ic="${k}.courbe">${opt(Object.keys(G.courbes), q.courbe, (x) => `${x} (magnétique : ${PT.fr(G.courbes[x][0], 1)} à ${PT.fr(G.courbes[x][1], 1)} In)${(G.magSeul || []).indexOf(x) >= 0 ? ", magnétique seul" : ""}`)}</select></label>`
        : `<label>Courbe<select data-ic="${k}.courbe">${opt(Object.keys(PT.COURBES), q.courbe, (x) => `${x} (magnétique : ${PT.COURBES[x][0]} à ${PT.COURBES[x][1]} In)`)}</select></label>`; };
      const dj = (k, q, nom) => `<fieldset class="pr-fs"><legend>${nom}</legend><div class="dim-g">${gamOf(k, q)}<label>Calibre In<select data-ic="${k}.In">${opt(calOf(q), q.In, (x) => PT.fr(x, 1) + " A")}</select></label>${crbOf(k, q)}<label>Pouvoir de coupure<select data-ic="${k}.pdc">${opt(PT.PDC, q.pdc, (x) => PT.fr(x, 1) + " kA")}</select></label>${k === "q1" ? `<label class="pr-coche"><input type="checkbox" data-ic="q1.tempo"${q.tempo ? " checked" : ""}> temporisé (court retard)</label>` : ""}</div></fieldset>`;
      h += `<fieldset class="pr-fs"><legend>Transformateur et câble C1 (jusqu'au TGBT)</legend><div class="dim-g"><label>Puissance<select data-ic="Sn">${opt(PT.TRANSFOS, i.Sn, (x) => x + " kVA")}</select></label><label>Longueur de C1 (m)<input type="number" data-ic="L1" value="${i.L1}" min="0" max="500" step="1" inputmode="decimal"></label><label>Section de C1<select data-ic="S1">${opt(PT.SECTIONS, i.S1, (x) => PT.fr(x, 1) + " mm²")}</select></label></div></fieldset>`
        + dj("q1", i.q1, "Q1, au TGBT")
        + `<fieldset class="pr-fs"><legend>Câble C2 (du TGBT au tableau)</legend><div class="dim-g"><label>Longueur de C2 (m)<input type="number" data-ic="L2" value="${i.L2}" min="0" max="1000" step="1" inputmode="decimal"></label><label>Section de C2<select data-ic="S2">${opt(PT.SECTIONS, i.S2, (x) => PT.fr(x, 1) + " mm²")}</select></label></div></fieldset>`
        + dj("q2", i.q2, "Q2, au tableau");
    } else {
      h += `<ol class="pr-qs">`;
      for (const c of PT.CHAMPS) {
        const n = E.essais[c.k] || 0, bon = !!E.ok[c.k], ferme = clos(c.k), a = PT.attendu(r, c.k), v = E.rep[c.k] == null ? "" : E.rep[c.k];
        const champ = c.sorte === "nombre" ? `<input type="text" inputmode="decimal" data-iq="${c.k}" value="${esc(v)}" ${ferme ? "disabled" : ""} placeholder="?"> ${c.unite}`
          : c.sorte === "pdc" ? `<select data-iq="${c.k}" ${ferme ? "disabled" : ""}><option value="">?</option>${opt(PT.PDC, Number(v), (x) => PT.fr(x, 1) + " kA")}</select>`
          : `<select data-iq="${c.k}" ${ferme ? "disabled" : ""}><option value="">?</option>${opt(["totale", "partielle", "nulle"], v)}</select>`;
        h += `<li class="${bon ? "ok" : ferme ? "ko" : ""}"><label>${esc(c.nom)}<span class="pr-ch">${champ}${ferme ? "" : `<button class="btn sec" type="button" data-iv="${c.k}">Vérifier</button>`}</span></label>`
          + (bon ? `<p class="pr-r ok">✓ ${n ? "Oui, après " + n + " essai" + (n > 1 ? "s" : "") + " raté" + (n > 1 ? "s" : "") : "Oui, du premier coup"}.</p>` : ferme ? `<p class="pr-r ko">La réponse : <b>${esc(c.sorte === "sel" ? a : PT.fr(a, 1) + " " + c.unite)}</b>. ${PT.aide(r, c.k, 3)}</p>` : n ? `<p class="pr-r ko">Pas encore (${n} essai${n > 1 ? "s" : ""}). ${PT.aide(r, c.k, n)}</p>` : "") + `</li>`;
      }
      h += `</ol>`;
      if (fini) h += `<div class="bravo">Terminé. <b>Note : ${nf(PT.note(E))} / 20</b>${session ? (E.envoi === "envoye" ? " · dans le suivi du professeur ✓" : "") : " · connecte-toi au site pour que ton professeur la voie"}.</div>`;
      else h += `<p class="discret">Chaque réponse vaut 2 points du premier coup, 1 au deuxième essai. Icc : à 4 % près. Les formules sont en bas ; les courbes apparaissent quand l'Icc du tableau est trouvé.</p>`;
      h += `<div class="rang"><button class="btn sec" type="button" data-ia="raz">Recommencer</button></div>`;
    }
    h += `</div></div>`;
    if (!exo || clos("IccB")) h += `<h3 style="margin-top:12px">Les courbes de déclenchement</h3><div class="dim-uni">${PT.courbesSvg(r)}</div>`;
    if (!exo || fini) h += `<p class="pr-verdict ${r.sel.type}"><b>Sélectivité ${r.sel.type}.</b> ${esc(r.sel.pourquoi)}</p><details class="dim-prof"><summary>La méthode, pas à pas</summary><ol class="pr-met">${PT.etapes(r).map((t) => `<li>${t}</li>`).join("")}</ol></details>`;
    else if (exo) h += `<details class="dim-prof"><summary>Les formules</summary><p>Comme Caneco (guide FD C 15-500) : Icc = 1,1 × 400 / (√3 × Z), avec Z = √(R² + X²). Réseau amont : Z = 1,1 × 420² / Pcc (Pcc = 500 MVA), X = 0,995 Z, R = 0,1 X. Transformateur : Z = Ucc × 420² / Sn, R = 0,31 Z, X = 0,95 Z (420 V : la tension à vide). Câble en cuivre à 20 °C : R = 0,01851 × L / S (Ω, m, mm²), X = 0,08 mΩ par mètre. Seuil magnétique : courbe B 3 à 5 In, C 5 à 10 In, D 10 à 20 In. Les sujets de BTS donnent souvent Icc = 410 / (√3 × Z), R = 0,29 Z, X = 0,957 Z et ρ = 0,0225 : environ 5 % de moins ; tes réponses faites ainsi sont acceptées aussi.</p></details>`;
    $("d-icc-c").innerHTML = h;
  }
  function brancherIcc() {
    const z = $("d-icc-c"); if (!z || z.dataset.b) return; z.dataset.b = "1";
    z.addEventListener("change", (ev) => {
      const E = iccEtat, t = ev.target; if (!E) return;
      if (t.dataset.ic && !E.exo) { const [a, b] = t.dataset.ic.split("."), v = t.type === "checkbox" ? t.checked : t.value; const o = JSON.parse(JSON.stringify(E.inst)); if (b) o[a][b] = v; else o[a] = v; E.inst = PT.valider(o); garderIcc(); rendreIcc(); }
      else if (t.dataset.iq && E.exo) { E.rep[t.dataset.iq] = t.value; garderIcc(); }
    });
    z.addEventListener("click", (ev) => {
      const E = iccEtat, b = ev.target.closest("button"); if (!E || !b) return;
      if (b.dataset.ia === "raz" && E.exo) { ouvrirIcc(E.exo.id, true); return; }
      const k = b.dataset.iv; if (!k || !E.exo) return;
      const ch = z.querySelector(`[data-iq="${k}"]`), v = ch ? ch.value : ""; if (v === "") { toast("Écris d'abord ta réponse."); return; }
      E.rep[k] = v;
      const r = PT.calculer(PT.valider(E.exo.inst)), avant = iccFini(E);
      if (PT.verifier(r, k, v)) { E.ok[k] = true; E.pts[k] = (E.essais[k] || 0) === 0 ? 2 : (E.essais[k] || 0) === 1 ? 1 : 0; }
      else E.essais[k] = (E.essais[k] || 0) + 1;
      if (!avant && iccFini(E)) { E.fin = Date.now(); const P = lire(CLE_ICCS) || {}, n = PT.note(E); if (!P[E.exo.id] || n > P[E.exo.id].note) { P[E.exo.id] = { note: n, t: E.fin }; garder(CLE_ICCS, P); } envoyerIcc(); }
      garderIcc(); rendreIcc();
    });
  }
  async function envoyerIcc() {
    const E = iccEtat; if (!session || !E || !E.exo || !E.fin || E.envoi) return;
    E.envoi = "en cours";
    const r = PT.calculer(PT.valider(E.exo.inst));
    const res = await envoyerAuSite({ module: "schemas-icc-" + E.exo.id, titre: "Schéma simu · Courts-circuits : " + E.exo.titre, type: "externe", score: PT.note(E), score_max: 20, duree_s: Math.round((E.fin - E.debut) / 1000),
      details: PT.CHAMPS.map((c) => ({ q: c.nom, rep: String(E.rep[c.k] == null ? "—" : E.rep[c.k]), attendu: String(c.sorte === "sel" ? PT.attendu(r, c.k) : PT.fr(PT.attendu(r, c.k), 1) + " " + c.unite), pts: E.pts[c.k] || 0, bareme: 2, erreurs: E.essais[c.k] || 0, essais: (E.essais[c.k] || 0) + (E.ok[c.k] ? 1 : 0) })) });
    E.envoi = res; if (E === iccEtat) { garderIcc(); if ($("d-icc").open) rendreIcc(); }
  }

  /* =====================================================================
     SOLAIRE, BATTERIE ET BORNE DE RECHARGE (solaire.js) : page libre (Fichier) ou exercice (Défis, #solaire=<id>)
     ===================================================================== */
  const SO = window.SchemasSolaire || null;
  let solEtat = null;   // { exo, inst, echecs, verif, debut, fin, envoi }
  const cleSol = (id) => "schemas:sol:" + QUI + ":" + id, CLE_SOLS = "schemas:sols:" + QUI;
  function garderSol() { const E = solEtat; if (!E) return; if (E.exo) garder(cleSol(E.exo.id), { inst: E.inst, echecs: E.echecs, debut: E.debut, fin: E.fin, envoi: E.envoi }); else garder("schemas:solaire-libre", E.inst); }
  function ouvrirSolaire(id, neuf) {
    if (!SO) return;
    const exo = id ? SO.EXERCICES.find((x) => x.id === id) : null; if (id && !exo) return;
    if (exo) { const P = (!neuf && lire(cleSol(exo.id))) || {}; solEtat = { exo, inst: SO.valider(P.inst || exo.inst), echecs: P.echecs || 0, verif: null, debut: P.debut || Date.now(), fin: P.fin || 0, envoi: P.envoi || "" }; for (const k of exo.fixe) solEtat.inst[k] = SO.valider(exo.inst)[k]; }
    else solEtat = { exo: null, inst: SO.valider(lire("schemas:solaire-libre") || {}) };
    rendreSolaire(); ouvrirDialogue("d-solaire");
    if (history.replaceState) history.replaceState(null, "", "#solaire" + (exo ? "=" + exo.id : ""));
  }
  function rendreSolaire() {
    const E = solEtat; if (!E) return;
    brancherSolaire();
    const exo = E.exo, r = SO.simuler(E.inst), i = r.inst, fixe = (k) => (exo && (exo.fixe.indexOf(k) >= 0 || E.fin) ? " disabled" : "");
    $("d-solaire-t").textContent = exo ? "Solaire : " + exo.titre : "Solaire, batterie et borne de recharge";
    const opt = (L, v, f) => L.map((x) => `<option value="${x}"${String(x) === String(v) ? " selected" : ""}>${esc(f ? f(x) : x)}</option>`).join("");
    const ch = (nom, k, corps) => `<label>${nom}${corps}</label>`;
    let h = exo ? `<p>${exo.consigne}</p>` : `<p class="discret">Une journée à Tahiti, quart d'heure par quart d'heure : le solaire sert d'abord le bâtiment et la borne ; le surplus charge la batterie, puis part au réseau ; ce qui manque vient de la batterie, puis du réseau. Change les valeurs : tout suit.</p>`;
    h += `<div class="dim-g so-form">
      ${ch("Nombre de panneaux", "panneaux", `<input type="number" data-so="panneaux" value="${i.panneaux}" min="0" max="400" step="1" inputmode="numeric"${fixe("panneaux")}>`)}
      ${ch("Puissance d'un panneau", "wc", `<select data-so="wc"${fixe("wc")}>${opt(SO.WC, i.wc, (x) => x + " Wc")}</select>`)}
      ${ch("Onduleur", "onduleur", `<select data-so="onduleur"${fixe("onduleur")}>${opt(SO.ONDULEURS, i.onduleur, (x) => x + " kVA")}</select>`)}
      ${ch("Batterie", "batterie", `<select data-so="batterie"${fixe("batterie")}>${opt(SO.BATTERIES, i.batterie, (x) => (x ? x + " kWh" : "pas de batterie"))}</select>`)}
      ${ch("Bâtiment", "profil", `<select data-so="profil"${fixe("profil")}>${opt(Object.keys(SO.PROFILS), i.profil, (x) => SO.PROFILS[x].nom)}</select>`)}
      ${ch("Sa consommation (kWh par jour)", "conso", `<input type="number" data-so="conso" value="${i.conso}" min="1" max="2000" step="1" inputmode="decimal"${fixe("conso")}>`)}
      ${ch("Borne de recharge", "borne", `<select data-so="borne"${fixe("borne")}>${opt(SO.BORNES, i.borne, (x) => (x ? SO.fr(x) + " kW" : "pas de borne"))}</select>`)}
      ${ch("À recharger (kWh par jour)", "recharge", `<input type="number" data-so="recharge" value="${i.recharge}" min="0" max="400" step="1" inputmode="decimal"${fixe("recharge")}${i.borne ? "" : " disabled"}>`)}
      ${ch("Début de la recharge", "debut", `<select data-so="debut"${fixe("debut")}${i.borne ? "" : " disabled"}>${opt([...Array(24).keys()], i.debut, (x) => x + " h")}</select>`)}
      ${ch("Météo du jour", "meteo", `<select data-so="meteo"${fixe("meteo")}>${opt(Object.keys(SO.METEO), i.meteo, (x) => SO.METEO[x].nom)}</select>`)}
    </div>`;
    if (exo) {
      const V = E.verif;
      h += `<div class="so-obj"><h3>Les objectifs</h3><ul>${exo.objectifs.map((o, k) => `<li class="${V ? (V[k].ok ? "ok" : "ko") : ""}">${V ? (V[k].ok ? "✓" : "✗") : "•"} ${esc(o[2])}${V ? ` <b>(${esc(V[k].dit)})</b>` : ""}</li>`).join("")}</ul>
        ${E.fin ? `<div class="bravo">Objectifs tenus. <b>Note : ${nf(SO.note(E.echecs))} / 20</b>${E.echecs ? ` (${E.echecs} vérification${E.echecs > 1 ? "s" : ""} ratée${E.echecs > 1 ? "s" : ""})` : ""}${session ? (E.envoi === "envoye" ? " · dans le suivi du professeur ✓" : "") : " · connecte-toi au site pour que ton professeur la voie"}.</div>`
          : `<p class="discret">Règle l'installation, regarde les courbes, puis vérifie. Note : 20, moins 2 par vérification ratée (jamais moins de 10).</p>`}
        <div class="rang">${E.fin ? "" : `<button class="btn" type="button" data-sa="verifier">Vérifier</button>`}<button class="btn sec" type="button" data-sa="raz">Recommencer</button></div></div>`;
    }
    const E2 = r.E, tuile = (v, u, nom, cls) => `<div class="so-tu ${cls || ""}"><b>${v}</b><span>${u}</span><small>${nom}</small></div>`;
    h += `<div class="so-tuiles">${tuile(SO.fr(r.kWc), "kWc", "puissance crête")}${tuile(SO.fr(E2.prod), "kWh", "produits dans la journée")}${tuile(SO.fr(E2.conso), "kWh", "consommés" + (E2.irve > 0.05 ? ` (dont ${SO.fr(E2.irve)} pour les voitures)` : ""))}${tuile(SO.fr(100 * r.tauxAuto, 0), "%", "de la production utilisée sur place", "a")}${tuile(SO.fr(100 * r.tauxProd, 0), "%", "de la consommation couverte par le solaire", "b")}${tuile(SO.fr(E2.reseau), "kWh", "achetés au réseau")}</div>
      <h3>La journée</h3><div class="dim-uni">${SO.courbes(r)}</div>${SO.legende(r)}
      <div class="dim-uni">${SO.barres(r)}</div>
      <h3>Le schéma de l'installation</h3><div class="dim-uni so-uni-z">${SO.unifilaire(r)}</div>
      ${exo ? "" : `<p class="so-vers"><button class="btn sec" type="button" data-sa="schema">Ouvrir le schéma câblé dans l'atelier</button> <span class="discret">Les mêmes appareils, fil par fil, à adapter pour ton dossier de projet.</span></p>`}
      ${r.dim.avis.length ? `<ul class="so-avis">${r.dim.avis.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : ""}
      <p class="discret">Côté continu : interrupteur-sectionneur et parafoudre avant l'onduleur. Côté alternatif : disjoncteur (au moins 1,25 fois le courant de l'onduleur) et parafoudre. Borne de recharge : un circuit pour elle seule, avec son disjoncteur et son différentiel 30 mA (type A au moins, avec une protection contre les courants continus : type B, ou intégrée à la borne). Modèle simple : pas d'ombres, de température ni de saisons.</p>`;
    $("d-solaire-c").innerHTML = h;
  }
  function brancherSolaire() {
    const z = $("d-solaire-c"); if (!z || z.dataset.b) return; z.dataset.b = "1";
    z.addEventListener("change", (ev) => {
      const E = solEtat, t = ev.target; if (!E || !t.dataset.so || E.fin) return;
      const o = Object.assign({}, E.inst); o[t.dataset.so] = t.value; E.inst = SO.valider(o);
      if (E.exo) for (const k of E.exo.fixe) E.inst[k] = SO.valider(E.exo.inst)[k];
      E.verif = null; garderSol(); const y = $("d-solaire").querySelector(".d-corps").scrollTop; rendreSolaire(); $("d-solaire").querySelector(".d-corps").scrollTop = y;
    });
    z.addEventListener("click", (ev) => {
      const E = solEtat, b = ev.target.closest("button[data-sa]"); if (!E || !b) return;
      if (b.dataset.sa === "schema") { ouvrirExemple("solaire"); return; }
      if (!E.exo) return;
      if (b.dataset.sa === "raz") { ouvrirSolaire(E.exo.id, true); return; }
      const r = SO.simuler(E.inst); E.verif = E.exo.objectifs.map((o) => SO.objectif(r, o));
      if (SO.reussi(E.exo, r)) { E.fin = Date.now(); const P = lire(CLE_SOLS) || {}, n = SO.note(E.echecs); if (!P[E.exo.id] || n > P[E.exo.id].note) { P[E.exo.id] = { note: n, t: E.fin }; garder(CLE_SOLS, P); } envoyerSolaire(); }
      else E.echecs++;
      garderSol(); rendreSolaire();
    });
  }
  async function envoyerSolaire() {
    const E = solEtat; if (!session || !E || !E.exo || !E.fin || E.envoi) return;
    E.envoi = "en cours";
    const r = SO.simuler(E.inst);
    const res = await envoyerAuSite({ module: "schemas-solaire-" + E.exo.id, titre: "Schéma simu · Solaire : " + E.exo.titre, type: "externe", score: SO.note(E.echecs), score_max: 20, duree_s: Math.round((E.fin - E.debut) / 1000),
      details: E.exo.objectifs.map((o) => { const c = SO.objectif(r, o); return { q: o[2], rep: c.dit, attendu: "tenu", pts: c.ok ? 1 : 0, bareme: 1, erreurs: E.echecs, essais: E.echecs + 1 }; }) });
    E.envoi = res; if (E === solEtat) { garderSol(); if ($("d-solaire").open) rendreSolaire(); }
  }

  /* ---------- le dépannage préparé par le professeur ---------- */
  const b64 = (u) => { let t = ""; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const deb64 = (t) => { const x = atob(t.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((t.length + 3) % 4)), u = new Uint8Array(x.length); for (let i = 0; i < x.length; i++) u[i] = x.charCodeAt(i); return u; };
  async function encoderCode(o, compresser) {   // « z… » : compressé (le lien) ; « j… » : tel quel (le fichier, lisible partout)
    const u = new TextEncoder().encode(JSON.stringify(o));
    if (compresser && window.CompressionStream) { try { const f = new Blob([u]).stream().pipeThrough(new CompressionStream("deflate-raw")); return "z" + b64(new Uint8Array(await new Response(f).arrayBuffer())); } catch (e) { /* tel quel */ } }
    return "j" + b64(u);
  }
  async function decoderCode(code) {
    const t = String(code || "").trim(), u = deb64(t.slice(1));
    if (t[0] === "z") { const f = new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return JSON.parse(await new Response(f).text()); }
    if (t[0] === "j") return JSON.parse(new TextDecoder().decode(u));
    throw new Error("code");
  }
  const hacher = (t) => { let h = 0x811c9dc5; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
  const lireBareme = (b) => { const n = (v, d, a, z) => (v != null && v !== "" && Number.isFinite(+v) ? Math.min(z, Math.max(a, +v)) : d); b = b || {}; return { libres: Math.round(n(b.libres, BAREME.libres, 0, 99)), parMesure: n(b.parMesure, BAREME.parMesure, 0, 5), parErreur: n(b.parErreur, BAREME.parErreur, 0, 20), parFaute: n(b.parFaute, BAREME.parFaute, 0, 20) }; };
  const enHtml = (t) => String(t || "").split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  async function ouvrirCodeProf(code, silencieux) {
    let o, s;
    try { o = await decoderCode(code); s = M.valider(o.s); }
    catch (e) { toast(String(code)[0] === "z" && !window.DecompressionStream ? "Ce navigateur ne sait pas lire ce lien : demande le fichier au professeur." : "Ce dépannage n'a pas pu être lu (lien abîmé ?)."); return false; }
    if (!o.p || !MO.pannesPossibles(s).some((q) => JSON.stringify(q) === JSON.stringify(o.p))) { toast("La panne de ce dépannage n'existe pas dans son schéma."); return false; }
    const id = "prof-" + hacher(JSON.stringify(o)), titre = String(o.t || s.titre || "Dépannage").slice(0, 80), bareme = lireBareme(o.b);
    depProf = { id, code, D: { id, prof: true, titre, niveau: 0, resume: "", panne: o.p, bareme, base: () => M.cloner(s), fonctionnement: o.c ? enHtml(String(o.c).slice(0, 1500)) : "<p class=\"discret\">Le professeur n'a pas écrit de consigne : essaie le schéma pour voir ce qu'il fait.</p>" } };
    ouvrirDepannage(id, silencieux);
    return true;
  }
  let siteP = null;
  function chargerSite() {   // le site (configuration, Supabase, données de l'élève) : seulement pour envoyer un résultat
    if (window.SIP && SIP.ecrire && SIP.session) return Promise.resolve(window.SIP);
    if (siteP) return siteP;
    const script = (src) => new Promise((ok) => { const e = document.createElement("script"); e.src = src; e.onload = () => ok(true); e.onerror = () => ok(false); document.head.appendChild(e); });
    siteP = (async () => {
      await script("../config.js");
      const C = window.SIP_CONFIG || {};
      if (C.supabaseUrl && C.supabaseAnonKey && !window.supabase) await script("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2");
      await script("../assets/backend.js");
      return window.SIP && SIP.ecrire && SIP.session ? window.SIP : null;
    })();
    return siteP;
  }
  // envoyer un résultat au suivi de l'élève (le site est chargé à ce moment-là) : "envoye", "file" (hors ligne : il partira
  // plus tard), "deconnecte", "expire" ou "erreur"
  /* ---------- en direct : l'élève connecté montre son travail au professeur (supabase/direct.sql) ----------
     le schéma part quand il change (au plus toutes les 10 s), avec ce que fait l'élève (schéma libre, défi, dépannage,
     lecture, simulation) ; un signe de vie toutes les 30 s tant que la page est visible. Le professeur le voit dans la
     page « En direct » de son espace. Rien ne part sans connexion au site ; en aperçu, rien ne quitte ce navigateur. */
  const DIRECT = { dernier: "", enVol: false, encore: false, t: 0, minut: 0, arret: !(session && session.jeton) };
  function quoiDirect() {
    let q;
    if (doc.type === "defi") {
      if (cpltProf && cpltProf.id === doc.defi) q = "Schéma à compléter : " + ((cpltProf.D && cpltProf.D.titre) || "");
      else { const k = X.DEFIS.findIndex((d) => d.id === doc.defi); q = k >= 0 ? `Défi ${k + 1} : ${X.DEFIS[k].titre}` : "Défi"; }
    } else if (doc.type === "depannage") { const D = depParId(doc.dep); q = (depProf && depProf.id === doc.dep ? "Dépannage du professeur : " : "Dépannage : ") + (D ? D.titre : ""); }
    else if (doc.type === "lecture") { const L = lectureParId(doc.lecture); q = "Lecture de schéma : " + (L ? L.titre : ""); }
    else if (doc.type === "service") { const C = SV && SV.casDe(doc.service); q = "Mise en service : " + (C ? C.titre : ""); }
    else q = "Schéma libre : " + (schema.titre || "Mon schéma");
    if (dimEtat && $("d-dim") && $("d-dim").open) q += (dimEtat.exo ? " · Calcul des câbles : " + dimEtat.exo.titre : " · Calcul de l'installation");
    return q.slice(0, 160);
  }
  const infoDirect = () => ({ quoi: quoiDirect(), sim: !!sim, n: schema.pieces.length, f: schema.fils.length, doc: doc.type });
  function directMarquer() { if (!DIRECT.arret) planifierDirect(); }
  function planifierDirect(vite) { if (DIRECT.arret || DIRECT.minut) return; DIRECT.minut = setTimeout(pousserDirect, vite ? 300 : Math.max(1500, 10000 - (Date.now() - DIRECT.t))); }
  async function pousserDirect() {
    clearTimeout(DIRECT.minut); DIRECT.minut = 0;
    if (DIRECT.arret) return;
    if (DIRECT.enVol) { DIRECT.encore = true; return; }
    DIRECT.enVol = true; DIRECT.t = Date.now();
    const j = JSON.stringify(schema), avec = j !== DIRECT.dernier;
    try {
      const S = await chargerSite();
      if (!S || !S.api || !S.api.directPousser || !(S.session && S.session.get())) { DIRECT.arret = true; return; }
      await S.api.directPousser("schemas", avec ? JSON.parse(j) : null, infoDirect());
      if (avec) DIRECT.dernier = j;
    } catch (e) {   // pas connecté, ou base pas encore à jour : on s'arrête ; le réseau : on réessaie au prochain signe de vie
      if (/SESSION_EXPIREE|direct_pousser|does not exist|schema cache|DIRECT_/i.test(String((e && e.message) || e || ""))) DIRECT.arret = true;
    } finally { DIRECT.enVol = false; if (DIRECT.encore) { DIRECT.encore = false; planifierDirect(); } }
  }
  if (!DIRECT.arret) {
    setInterval(() => { if (document.visibilityState === "visible") pousserDirect(); }, 30000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") planifierDirect(true); });
  }
  async function envoyerAuSite(resultat) {
    let S = null; try { S = await chargerSite(); } catch (e) { S = null; }
    const se = S && S.session && S.session.get();
    if (!se) return "deconnecte";
    try { return (await S.ecrire("enregistrer", resultat)) ? "envoye" : "file"; }
    catch (e) { return e && e.message === "SESSION_EXPIREE" ? "expire" : "erreur"; }
  }
  function detailsDep(bareme) {
    const n = depEtat.mesures.length, note = noteDep();
    return [
      { q: "Panne cachée", rep: (depEtat.abandon ? "abandon" : `trouvée après ${n} mesure${n > 1 ? "s" : ""} et ${depEtat.erreurs} mauvaise${depEtat.erreurs > 1 ? "s" : ""} désignation${depEtat.erreurs > 1 ? "s" : ""}` + (depEtat.designations && depEtat.designations.length ? " : " + depEtat.designations.join(" ; ") : ""))
          + (depEtat.fautes ? `. Fautes de sécurité (${depEtat.fautes}) : ${(depEtat.securite || []).map((x) => x.split(" : ")[0].split(" (")[0]).join(" ; ")}` : ""),
        attendu: decrirePanne(depEtat.panne, true), bareme: 20, pts: note, erreurs: depEtat.erreurs + (depEtat.abandon ? 1 : 0),
        mesures: n, mauvaises: depEtat.erreurs, abandon: !!depEtat.abandon, designations: (depEtat.designations || []).slice(0, 30), fautes: depEtat.fautes || 0, securite: (depEtat.securite || []).slice(0, 20) },
      { q: `Mesures (${n})`, rep: depEtat.mesures.map((m) => `${m.a} → ${m.b} : ${m.t}`).join(" ; ").slice(0, 2000) || "aucune", attendu: `${bareme.libres} sans pénalité`, erreurs: 0 }];
  }
  const dureeDep = () => Math.round(((depEtat.fin || Date.now()) - (depEtat.debut || Date.now())) / 1000);
  async function envoyerDep() {
    if (!depEtat || !depProf || !depEtat.trouve || depEtat.envoi === "en cours") return;
    const D = depProf.D, E = depEtat;
    E.envoi = "en cours"; majCarteDep();
    const r = await envoyerAuSite({ module: "schemas-" + depProf.id, titre: "Dépannage · " + D.titre, type: "externe", score: noteDep(), score_max: 20, duree_s: dureeDep(), details: detailsDep(D.bareme) });
    E.envoi = r; if (E === depEtat) { garderDep(); majCarteDep(); }
  }
  // un dépannage d'entraînement trouvé (ou abandonné) part dans le suivi, s'il est connecté ; chaque panne compte une fois
  async function envoyerDepEntrainement() {
    if (!session || !depEtat || depProf || !depEtat.trouve || /^(envoye|file|en cours)$/.test(depEtat.envoi || "")) return;
    const D = depParId(doc.dep), E = depEtat; if (!D) return;
    E.envoi = "en cours";
    const r = await envoyerAuSite({ module: "schemas-dep-" + D.id, titre: "Schéma simu · Dépannage : " + D.titre, type: "externe", score: noteDep(), score_max: 20, duree_s: dureeDep(), details: detailsDep(D.bareme || BAREME) });
    E.envoi = r; if (E === depEtat) { garderDep(); majCarteDep(); }   // l'élève a pu passer à une autre panne pendant l'envoi
  }
  /* ---------- les défis réussis, dans le suivi du professeur ---------- */
  // essais ratés et indice regardé, défi par défi, jusqu'à la première réussite ; la note (sur 20) : 20, −2 par essai raté
  // (5 au plus), −3 si l'indice a été ouvert, jamais moins de 10. Elle ne compte pas dans la moyenne du suivi.
  const statsDefis = () => lire(CLE.defiStats) || {};
  function statsDefi(id) { const S = statsDefis(); return S[id] || { rates: 0, indice: false, debut: Date.now() }; }
  function garderStatsDefi(id, o) { const S = statsDefis(); S[id] = o; garder(CLE.defiStats, S); }
  const noteDefi = (st) => Math.max(10, 20 - 2 * Math.min(5, st.rates || 0) - (st.indice ? 3 : 0));
  // la note s'affiche à chaque fois (demande d'Olivier, 1er décembre) : sur la carte du défi, après chaque « Vérifier », dans la liste.
  // Défi réussi : la note de la première réussite (celle qui part au professeur) ; défi en cours : la note s'il réussit maintenant.
  const noteReussie = (id) => { const p = progres()[id]; return !p ? null : p.compte && p.note != null ? p.note : noteDefi({ rates: p.rates || 0, indice: !!p.indice }); };   // comme à l'envoi : réussi avant le suivi des essais → 20
  const pourquoiNote = (st) => { const r = st.rates || 0, L = [r ? `${r} vérification${r > 1 ? "s" : ""} ratée${r > 1 ? "s" : ""}` : "", st.indice ? "indice ouvert" : ""].filter(Boolean); return L.length ? ` (${L.join(", ")})` : " (du premier coup, sans indice)"; };
  const texteNoteDefi = (D) => { const p = progres()[D.id];
    return p ? `Défi réussi : ta note est <b>${nf(noteReussie(D.id))} / 20</b>${p.rates == null ? "" : pourquoiNote(p)}. Tu peux le refaire pour t'entraîner, elle ne change plus.`
      : `<b>Si tu réussis maintenant : ${nf(noteDefi(statsDefi(D.id)))} / 20.</b> −2 par vérification ratée, −3 si tu ouvres l'indice, jamais moins de 10.`; };
  let envoiDefis = false;
  async function envoyerDefis() {   // tous les défis réussis qui ne sont pas encore partis (réussis avant de se connecter, hors ligne…)
    if (envoiDefis || !session) return;
    const P = progres(), E = lire(CLE.envois) || {};
    const L = X.DEFIS.filter((D) => P[D.id] && P[D.id].ok && !E["defi:" + D.id]);
    if (!L.length) return;
    envoiDefis = true;
    try {
      for (const D of L) {
        const k = X.DEFIS.indexOf(D), p = P[D.id], ancien = p.rates == null, st = { rates: p.rates || 0, indice: !!p.indice }, note = noteDefi(st);   // ancien : réussi avant le suivi, essais pas comptés
        const r = await envoyerAuSite({ module: "schemas-defi-" + D.id, titre: `Schéma simu · Défi ${k + 1} : ${D.titre}`, type: "externe", score: note, score_max: 20,
          duree_s: p.debut && p.t ? Math.min(3 * 3600, Math.max(0, Math.round((p.t - p.debut) / 1000))) : 0,
          details: [{ q: `Défi ${k + 1} : ${D.titre}`, rep: ancien ? "réussi (essais pas comptés : réussi avant l'arrivée du suivi)" : `réussi ${st.rates ? `après ${st.rates} essai${st.rates > 1 ? "s" : ""} raté${st.rates > 1 ? "s" : ""}` : "du premier coup"}${st.indice ? ", avec l'indice" : ", sans indice"}`,
            attendu: "réussi du premier coup, sans indice", pts: note, bareme: 20, erreurs: st.rates, essais: st.rates + 1, indice: st.indice, ancien, niveau: D.niveau, defi: k + 1 }] });
        if (r === "envoye" || r === "file") { E["defi:" + D.id] = Date.now(); garder(CLE.envois, E); } else break;
      }
    } finally { envoiDefis = false; }
  }
  /* ---------- lecture de schéma : une question, un clic sur l'appareil ; 1 point du premier coup, ½ au deuxième ---------- */
  const lectureParId = (id) => (X.LECTURES || []).find((L) => L.id === id) || null;
  const garderLec = () => { if (lecEtat && doc.type === "lecture") garder(CLE.lec(doc.lecture), lecEtat); };
  const noteLecture = () => (lecEtat ? Math.round((200 * lecEtat.points) / lecEtat.n) / 10 : 0);
  function ouvrirLecture(id, silencieux) {
    const L = lectureParId(id); if (!L) return;
    if (sim) arreterSim();
    if (doc.type === "defi" || doc.type === "libre") sauver(); else if (doc.type === "depannage") { depEtat = null; depProf = null; }
    doc = { type: "lecture", lecture: id };
    const r = lire(CLE.lec(id));
    lecEtat = r && !r.fini && r.n === L.questions.length ? r : { n: L.questions.length, k: 0, essais: 0, points: 0, reponses: [], clics: [], attente: null, fini: false, debut: Date.now(), fin: null, envoi: "" };
    marques = [];
    chargerSchema(L.base());
    garder(CLE.dernier, doc); garderLec();
    fermerDialogues();
    if (history.replaceState) history.replaceState(null, "", "#lecture=" + id);
    demarrerSim();
    if (!silencieux) ouvrirPanneau(window.innerWidth > 980);   // petit écran : le schéma d'abord, la question est dans la bulle
  }
  function quitterLecture() {
    if (sim) arreterSim();
    lecEtat = null; marques = []; retourLibre();
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    garder(CLE.dernier, doc);
  }
  const estBon = (Q, pc) => Q.bon.some(([r, t]) => pc.ref === r && (!t || pc.type === t));
  function repondreLecture(pc) {
    const L = lectureParId(doc.lecture), E = lecEtat; if (!L || !E || E.fini || E.attente) return;
    const Q = L.questions[E.k];
    E.clics = (E.clics || []).concat(pc.ref || M.TYPES[pc.type].court);
    if (estBon(Q, pc)) {
      const pts = E.essais ? 0.5 : 1;
      E.points += pts; E.reponses.push({ ok: true, essais: E.essais + 1, pts, clics: E.clics });
      marques = [{ piece: pc.id, cls: "bon" }]; E.attente = "bon";
    } else {
      E.essais++;
      marques = [{ piece: pc.id, cls: "panne" }];
      if (E.essais >= 2) {   // deux erreurs : la bonne réponse en vert, on passe
        marques = marques.concat(schema.pieces.filter((q) => estBon(Q, q)).map((q) => ({ piece: q.id, cls: "bon" })));
        E.reponses.push({ ok: false, essais: 2, pts: 0, clics: E.clics }); E.attente = "montre";
      }
    }
    garderLec(); majCarteLecture(); dessiner();
  }
  function questionSuivante() {
    const E = lecEtat; if (!E || !E.attente) return;
    E.k++; E.essais = 0; E.clics = []; E.attente = null; marques = [];
    if (E.k >= E.n) {
      E.fini = true; E.fin = Date.now();
      const L = lectureParId(doc.lecture), P = lire(CLE.lecProgres) || {}, note = noteLecture();
      if (!P[L.id] || note > P[L.id].note) { P[L.id] = { note, t: Date.now() }; garder(CLE.lecProgres, P); }
      envoyerLecture();
    }
    garderLec(); majCarteLecture(); dessiner();
  }
  async function envoyerLecture() {   // chaque lecture terminée part dans le suivi (s'il est connecté)
    const L = lectureParId(doc.lecture), E = lecEtat; if (!session || !L || !E || !E.fini || E.envoi) return;
    E.envoi = "en cours"; majCarteLecture();
    const r = await envoyerAuSite({ module: "schemas-lecture-" + L.id, titre: "Schéma simu · Lecture : " + L.titre, type: "externe", score: noteLecture(), score_max: 20,
      duree_s: Math.round(((E.fin || Date.now()) - (E.debut || Date.now())) / 1000),
      details: L.questions.map((Q, i) => { const R = E.reponses[i] || { ok: false, essais: 0, pts: 0, clics: [] }; return { q: Q.q, rep: (R.clics || []).join(", ") || "—", attendu: [...new Set(Q.bon.map((b) => b[0]))].join(" ou "), pts: R.pts, bareme: 1, erreurs: R.ok ? R.essais - 1 : 2, essais: R.essais }; }) });
    E.envoi = r; if (E === lecEtat) { garderLec(); majCarteLecture(); }
  }
  function carteLecture() {
    const L = lectureParId(doc.lecture), E = lecEtat; if (!L || !E) return "";
    const k = X.LECTURES.indexOf(L);
    let h = `<div class="pn-carte pn-lecture"><div class="eyebrow">Lecture de schéma ${k + 1} sur ${X.LECTURES.length} · ${"●".repeat(L.niveau)}${"○".repeat(3 - L.niveau)}</div><h2>${esc(L.titre)}</h2>
      <div class="lc-points" aria-hidden="true">${L.questions.map((_, i) => { const R = E.reponses[i]; return `<i class="${R ? (R.ok ? (R.essais === 1 ? "ok" : "moyen") : "ko") : i === E.k && !E.fini ? "cur" : ""}"></i>`; }).join("")}</div>`;
    if (!E.fini) {
      const Q = L.questions[E.k];
      h += `<p class="lc-q"><b>Question ${E.k + 1} sur ${E.n}.</b> ${esc(Q.q)}</p>`;
      if (E.attente === "bon") h += `<div class="bravo">${E.essais ? "Oui, au deuxième essai." : "Oui !"} ${esc(Q.expl)}</div>`;
      else if (E.attente === "montre") h += `<div class="bravo ko">Non : c'était l'appareil entouré en vert. ${esc(Q.expl)}</div>`;
      else if (E.essais) h += `<p class="dp-envoi ko">Non, pas celui-là (en rouge). Encore un essai.</p>`;
      else h += `<p class="discret">${DOIGT ? "Touche" : "Clique sur"} l'appareil, sur le schéma.</p>`;
      if (E.attente) h += `<div class="rang"><button class="btn" type="button" id="lc-suivant">${E.k + 1 < E.n ? "Question suivante →" : "Voir ma note"}</button></div>`;
    } else {
      const net = E.reponses.filter((r) => r.ok && r.essais === 1).length;
      h += `<div class="bravo">Terminé : <b>${nf(noteLecture())} / 20</b>. ${net} sur ${E.n} du premier coup.</div>`
        + `<p class="discret">${!session ? "Connecte-toi au site (Mon espace) : ton professeur verra ta note." : E.envoi === "envoye" || E.envoi === "file" ? "Ton professeur le voit dans son suivi ✓" : E.envoi === "en cours" ? "Envoi au professeur…" : E.envoi ? "Ta note n'est pas partie : reconnecte-toi sur la page d'accueil, puis recommence." : ""}</p>`
        + `<div class="rang"><button class="btn" type="button" id="lc-encore">Recommencer</button></div>`;
    }
    return h + `<div class="rang"><button class="btn sec" type="button" id="lc-quitter">Quitter la lecture</button></div></div>`;
  }
  function brancherLecture() {
    const s = $("lc-suivant"); if (s) s.onclick = questionSuivante;
    const e = $("lc-encore"); if (e) e.onclick = () => { try { localStorage.removeItem(CLE.lec(doc.lecture)); } catch (x) { /* rien */ } ouvrirLecture(doc.lecture); };
    const q = $("lc-quitter"); if (q) q.onclick = quitterLecture;
  }
  function majCarteLecture() { const z = $("lc-carte"); if (z) { z.innerHTML = carteLecture(); brancherLecture(); } bulleLecture(); }
  // téléphone, tablette en portrait : le panneau du bas cache le schéma ; la question, la réponse et la suite restent dans la bulle, au-dessus de la feuille
  function bulleLecture() {
    const L = lectureParId(doc.lecture), E = lecEtat; if (!sim || !L || !E || window.innerWidth > 980) return;
    const pg = $("pn-poignee"); if (pg) pg.querySelector("span").textContent = titrePanneau();
    if (E.fini) { bulle(""); if (E.attente == null && !pnOuvert) ouvrirPanneau(true); return; }
    const Q = L.questions[E.k], q = Q.q;
    bulle(E.attente ? `<b class="${E.attente === "bon" ? "ok" : "ko"}">${E.attente === "montre" ? "Non : c'était l'appareil en vert." : E.essais ? "Oui, au deuxième essai." : "Oui !"}</b> ${esc(Q.expl)}<span class="ms-bv"><button class="btn" type="button" data-lc-suite>${E.k + 1 < E.n ? "Question suivante →" : "Voir ma note"}</button></span>`
      : `${E.essais ? `<b class="ko">Non, pas celui-là. Encore un essai.</b><br>` : ""}<b>${E.k + 1} / ${E.n}</b> · ${esc(q)}${DOIGT && vue.z < 0.45 && !E.k && !E.essais ? ` <span class="discret">Écarte deux doigts pour agrandir le schéma.</span>` : ""}`);
    if (!E.attente) return;   // la réponse, entourée en vert, ne reste pas cachée sous la bulle
    const B = $("sc-bulle").firstElementChild.getBoundingClientRect(), S = svg.getBoundingClientRect();
    const Y = marques.filter((m) => m.cls === "bon").map((m) => pieceParId(m.piece)).filter(Boolean).map((pc) => S.top + vue.y + pc.y * G * vue.z), y = Y.length ? Math.min(...Y) : 1e9;
    if (y < B.bottom + 40) { vue.y += B.bottom + 40 - y; appliquerVue(); }
  }
  /* ---------- préparer un schéma à compléter (professeur) ----------
     1. le corrigé (le schéma juste) : l'essai est fait dessus (MO.essaiAuto) ; 2. le départ (le corrigé, moins ce que
     l'élève doit faire) : il ne doit pas passer l'essai ; 3. titre, consigne, indice ; puis le lien ou le fichier. */
  const valideOuNul = (o) => { try { return o ? M.valider(o) : null; } catch (e) { return null; } };
  function garderPrepC() { if (prepC) garder(CLE.prepC, prepC); }
  function essaiPrepC() {
    if (!prepC || !prepC.corrige) return null;
    const k = JSON.stringify(prepC.corrige);
    if (!essaiC || essaiC.k !== k) {
      const E = MO.essaiAuto(M.cloner(prepC.corrige));
      essaiC = Object.assign({ k, okC: MO.scenario(M.cloner(prepC.corrige), E.etapes, { exige: E.exige }).ok }, E);
    }
    if (prepC.depart) { const kd = JSON.stringify(prepC.depart); if (essaiC.kd !== kd) { essaiC.kd = kd; essaiC.okD = MO.scenario(M.cloner(prepC.depart), essaiC.etapes, { exige: essaiC.exige }).ok; } }
    return essaiC;
  }
  function ouvrirPrepC() {
    if (doc.type !== "libre") { toast("Quitte d'abord le défi, la lecture ou le dépannage, puis ouvre le schéma juste."); return; }
    if (sim) arreterSim();
    prep = null;
    const sv = lire(CLE.prepC);
    prepC = sv && typeof sv === "object" ? { corrige: valideOuNul(sv.corrige), depart: valideOuNul(sv.depart), titre: String(sv.titre || ""), consigne: String(sv.consigne || ""), indice: String(sv.indice || "") }
      : { corrige: null, depart: null, titre: "", consigne: "", indice: "" };
    fermerDialogues(); sel.clear(); choisirOutil("fleche"); majPanneau(); ouvrirPanneau(true);
  }
  function cartePrepC() {
    const P = prepC, c = P.corrige, d = P.depart, E = essaiPrepC();
    const nb = (x) => `${x.pieces.length} symbole${x.pieces.length > 1 ? "s" : ""}, ${x.fils.length} fil${x.fils.length > 1 ? "s" : ""}`;
    const pret = !!(c && d && E && E.okC && !E.okD && E.commandes.length);
    return `<div class="pn-carte pn-defi pn-prep pn-prepc"><div class="eyebrow">Préparer un schéma à compléter · professeur</div><h2>Un schéma à compléter</h2>
      <p>Les élèves reçoivent un schéma incomplet. « Vérifier » rejoue un essai fait sur ton corrigé (chaque bouton appuyé puis relâché, chaque interrupteur basculé, deux fois de suite) et compare : les bobines, les moteurs, les voyants de l'élève doivent faire comme les tiens. Leur note sur 20 t'arrive dans l'espace professeur, page « Dépannages et schémas ».</p>
      <ol class="pc-etapes">
        <li><b>Le corrigé</b> : le schéma juste, ouvert sur la feuille. ${c ? `<span class="ok">✓ ${nb(c)}.</span> L'essai : ${E.etapes.length} étapes (commandes : ${esc(E.commandes.join(", ") || "aucune")}) ; on regarde ${esc(E.observes.join(", ") || "rien")}.${!E.commandes.length ? ` <span class="ko">Il n'y a rien à actionner : ajoute des boutons ou des interrupteurs.</span>` : ""}${!E.okC ? ` <span class="ko">Le corrigé ne passe pas son propre essai (un court-circuit ?) : corrige-le.</span>` : ""}` : ""}
          <div class="rang"><button class="btn${c ? " sec" : ""}" type="button" id="pc-corrige">${c ? "Remplacer par le schéma ouvert" : "Le schéma ouvert est le corrigé"}</button>${c ? `<button class="btn sec" type="button" id="pc-voir-c">Revoir le corrigé</button>` : ""}</div></li>
        <li><b>Le départ</b> : enlève ce que l'élève doit faire (des fils, des symboles…), puis : ${d ? (E && E.okD ? `<span class="ko">Le départ passe déjà l'essai : enlève davantage.</span>` : `<span class="ok">✓ ${nb(d)} (l'essai ne passe pas : il y a bien quelque chose à faire).</span>`) : ""}
          <div class="rang"><button class="btn${c && !d ? "" : " sec"}" type="button" id="pc-depart"${c ? "" : " disabled"}>${d ? "Remplacer par le schéma ouvert" : "Le schéma ouvert est le départ"}</button>${d ? `<button class="btn sec" type="button" id="pc-voir-d">Revoir le départ</button>` : ""}</div></li>
      </ol>
      <label class="ch" for="pc-titre">Titre</label><input type="text" id="pc-titre" maxlength="80" value="${esc(P.titre)}" placeholder="${esc((c && c.titre) || "Schéma à compléter")}">
      <label class="ch" for="pc-consigne">La consigne (l'élève la lit)</label><textarea id="pc-consigne" rows="4" maxlength="1500" placeholder="Par exemple : câble l'auto-maintien de KM1, puis vérifie.">${esc(P.consigne)}</textarea>
      <label class="ch" for="pc-indice">Un indice (facultatif ; −3 points s'il l'ouvre)</label><textarea id="pc-indice" rows="2" maxlength="600">${esc(P.indice)}</textarea>
      <div class="rang"><button class="btn" type="button" id="pc-lien"${pret ? "" : " disabled"}>Copier le lien</button><button class="btn sec" type="button" id="pc-fichier"${pret ? "" : " disabled"}>Fichier pour les élèves</button></div>
      <div class="rang"><button class="btn sec" type="button" id="pc-essayer"${pret ? "" : " disabled"}>Essayer comme un élève</button><button class="btn sec" type="button" id="pc-vider">Tout recommencer</button><button class="btn sec" type="button" id="pc-fermer">Fermer</button></div>
      <div id="pc-sortie"></div>
      <p class="discret">Le lien contient le départ et l'essai, pas ton corrigé. Si tu changes l'un ou l'autre, redonne un nouveau lien.</p></div>`;
  }
  const chargePrepC = () => { const E = essaiPrepC(); return { v: 1, t: (prepC.titre || (prepC.corrige && prepC.corrige.titre) || "Schéma à compléter").slice(0, 80), c: prepC.consigne, i: prepC.indice, s: M.cloner(prepC.depart), e: E.etapes, x: E.exige, k: E.commandes }; };
  async function lienPrepC() { return location.origin + location.pathname + "#complet=" + (await encoderCode(chargePrepC(), true)); }
  function brancherPrepC() {
    $("pc-corrige").onclick = () => {
      if (!schema.pieces.length) { toast("Le schéma ouvert est vide."); return; }
      prepC.corrige = M.cloner(schema); prepC.depart = null;
      if (!prepC.titre) prepC.titre = schema.titre || "";
      if (!prepC.consigne) { const ex = X.EXEMPLES.find((e) => e.titre === schema.titre || e.construire().titre === schema.titre); if (ex) prepC.consigne = ex.resume; }
      garderPrepC(); majPanneau(); bulle("Corrigé gardé. Enlève maintenant ce que l'élève doit faire, puis « Le schéma ouvert est le départ ».", 6000);
    };
    $("pc-depart").onclick = () => { prepC.depart = M.cloner(schema); garderPrepC(); majPanneau(); };
    const vc = $("pc-voir-c"); if (vc) vc.onclick = () => { chargerSchema(M.cloner(prepC.corrige)); sauver(); majPanneau(); bulle("Le corrigé est sur la feuille.", 2500); };
    const vd = $("pc-voir-d"); if (vd) vd.onclick = () => { chargerSchema(M.cloner(prepC.depart)); sauver(); majPanneau(); bulle("Le départ est sur la feuille.", 2500); };
    $("pc-titre").oninput = (e) => { prepC.titre = e.target.value.slice(0, 80); garderPrepC(); };
    $("pc-consigne").oninput = (e) => { prepC.consigne = e.target.value.slice(0, 1500); garderPrepC(); };
    $("pc-indice").oninput = (e) => { prepC.indice = e.target.value.slice(0, 600); garderPrepC(); };
    $("pc-lien").onclick = async () => {
      const l = await lienPrepC();
      let copie = false; try { await navigator.clipboard.writeText(l); copie = true; } catch (e) { copie = false; }
      $("pc-sortie").innerHTML = `<label class="ch" for="pc-l">${copie ? "Lien copié ✓ : colle-le dans Pronote, l'ENT ou un message" : "Copie ce lien"}</label><input type="text" id="pc-l" readonly value="${esc(l)}"><p class="discret">${l.length} caractères.</p>`;
      const i = $("pc-l"); i.onclick = () => i.select(); if (!copie) i.select();
      toast(copie ? "Lien copié." : "Copie le lien affiché.");
    };
    $("pc-fichier").onclick = async () => {
      const code = await encoderCode(chargePrepC(), false), t = chargePrepC().t;
      telecharger(new Blob([JSON.stringify({ type: "complet-prof", v: 1, titre: t, code })], { type: "application/json" }), "a-completer-" + t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 40) + ".json");
      toast("Fichier prêt : les élèves l'ouvrent avec Fichier → Ouvrir un fichier.");
    };
    $("pc-essayer").onclick = () => {
      const w = window.open("about:blank", "_blank");
      lienPrepC().then((l) => { if (w && !w.closed) w.location.href = l; else $("pc-sortie").innerHTML = `<p class="discret">L'onglet a été bloqué : <a href="${esc(l)}" target="_blank">ouvre-le ici</a>.</p>`; });
    };
    const vi = $("pc-vider");
    vi.onclick = () => {
      if (!vi.dataset.sur) { vi.dataset.sur = "1"; vi.textContent = "Sûr ? Tout effacer"; vi.classList.add("ko"); setTimeout(() => { if (vi.isConnected) { delete vi.dataset.sur; vi.textContent = "Tout recommencer"; vi.classList.remove("ko"); } }, 3500); return; }
      prepC = { corrige: null, depart: null, titre: "", consigne: "", indice: "" }; essaiC = null; garderPrepC(); majPanneau();
    };
    $("pc-fermer").onclick = () => { prepC = null; majPanneau(); };
  }

  /* ---------- préparer un dépannage (professeur) ---------- */
  const sansBalises = (h) => String(h || "").replace(/<br\s*\/?>/g, "\n").replace(/<\/p>\s*<p[^>]*>/g, "\n\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();
  function garderPrep() { if (prep) garder(CLE.prep, Object.assign({ h: hacher(JSON.stringify(schema.pieces) + JSON.stringify(schema.fils)), ts: schema.titre || "" }, prep)); }
  function ouvrirPreparation() {
    prepC = null;
    if (doc.type === "depannage") { toast("Quitte d'abord le dépannage, puis ouvre le schéma où cacher la panne."); return; }
    if (sim) arreterSim();
    if (!schema.pieces.length) { toast("Dessine d'abord un schéma, ou ouvre un exemple."); return; }
    const h = hacher(JSON.stringify(schema.pieces) + JSON.stringify(schema.fils)), sv = lire(CLE.prep);
    const dp = X.DEPANNAGES.find((d) => d.base().titre === schema.titre), ex = X.EXEMPLES.find((e) => e.titre === schema.titre);
    prep = sv && (sv.h === h || (sv.ts && sv.ts === schema.titre)) ? { panne: sv.panne || null, titre: sv.titre || schema.titre, consigne: sv.consigne || "", bareme: lireBareme(sv.bareme) }
      : { panne: null, titre: schema.titre || "Dépannage", consigne: dp ? sansBalises(dp.fonctionnement) : ex ? ex.resume : "", bareme: Object.assign({}, BAREME) };
    fermerDialogues(); sel.clear(); majPanneau(); ouvrirPanneau(true);
    choisirOutil(prep.panne ? "fleche" : "panne"); rendre();
  }
  function nomSorte(x, pc) {   // le nom d'une sorte de panne, pour le professeur
    const t = pc ? pc.type : "";
    if (x === "soude") return "Soudé (reste fermé)";
    if (x === "fonction") return "Fonction inversée";
    if (x === "sensib") return "Sensibilité au maximum";
    if (x === "clapet") return "Clapet C4 qui fuit";
    if (t === "rm4" && !x) return "Hors service (ou son contact 15-18)";
    if (t === "alim24") return "Ne donne plus rien";
    if (x === "court") return "En court-circuit";
    if (x === "reglage") return "Réglé trop bas";
    if (x === "phases") return "Phases inversées";
    return t === "fusible" ? "Fondu" : t === "voyant" ? "Grillé" : M.BOBINES.indexOf(t) >= 0 || t === "electrovanne" || t === "frein" ? "Coupée" : t === "thermique" ? "Élément coupé" : t === "sectionneur" ? "Fusible fondu" : "Ne conduit plus";
  }
  function choisirPannePrep(c) {
    if (c.fil) prep.panne = { fil: c.fil.id };
    else {
      const L = MO.pannesPossibles({ pieces: [c.piece], fils: [] });
      if (!L.length) { bulle(`On ne peut pas cacher de panne dans ${esc(nomPiece(c.piece))} : choisis un fil, un contact, un fusible, une bobine, un voyant, un moteur…`, 5000); return; }
      prep.panne = L[0];
    }
    garderPrep(); choisirOutil("fleche"); majPanneau(); rendre();
    bulle(`Panne choisie : ${esc(decrirePanne(prep.panne, true))}.`, 4000);
  }
  function cartePrep() {
    if (prep.panne && !MO.pannesPossibles(schema).some((q) => JSON.stringify(q) === JSON.stringify(prep.panne))) prep.panne = null;   // l'élément n'existe plus
    const p = prep.panne, V = p && p.piece ? MO.pannesPossibles({ pieces: [pieceParId(p.piece)], fils: [] }) : [], b = prep.bareme;
    const so = (q) => q.sorte || "", sortes = [...new Set(V.map(so))], poles = V.filter((q) => p && so(q) === so(p) && q.i != null);
    return `<div class="pn-carte pn-defi pn-prep"><div class="eyebrow">Préparer un dépannage · professeur</div><h2>Cache une panne</h2>
      <p>Choisis l'élément en panne, écris ce qui doit se passer, puis donne le <b>lien</b> (ou le fichier) aux élèves. Ils auront tous la même panne ; ceux qui sont connectés au site t'envoient leur note sur 20, que tu retrouves dans ton espace professeur : l'espace de la classe, puis la page « Dépannages ».</p>
      <div class="rang"><button class="btn${p ? " sec" : ""}" type="button" id="pp-choisir" aria-pressed="${outil === "panne"}">${p ? "Changer l'élément en panne" : "Choisir l'élément en panne"}</button></div>
      <p class="pp-panne">${p ? `Panne : <b>${esc(decrirePanne(p, true))}</b>` : `Pas encore de panne : ${DOIGT ? "touche" : "clique sur"} un fil, un contact, une bobine…`}</p>
      ${sortes.length > 1 ? `<div class="rang pp-sortes">${sortes.map((x) => `<button class="btn sec" type="button" data-sorte="${x}" aria-pressed="${x === so(p)}">${esc(nomSorte(x, pieceParId(p.piece)))}</button>`).join("")}</div>` : ""}
      ${poles.length > 1 ? `<div class="rang pp-poles">${poles.map((q) => `<button class="btn sec" type="button" data-pole="${q.i}" aria-pressed="${q.i === p.i}">Pôle ${2 * q.i + 1}-${2 * q.i + 2}</button>`).join("")}</div>` : ""}
      <label class="ch" for="pp-titre">Titre</label><input type="text" id="pp-titre" maxlength="80" value="${esc(prep.titre)}">
      <label class="ch" for="pp-consigne">Ce qui doit se passer (l'élève le lit)</label><textarea id="pp-consigne" rows="5" maxlength="1500" placeholder="Par exemple : S2 met le moteur en marche, S1 l'arrête…">${esc(prep.consigne)}</textarea>
      <p class="ch">Note sur 20</p>
      <div class="pp-bareme"><label>Mesures sans pénalité<input type="number" id="pp-libres" min="0" max="99" step="1" value="${b.libres}"></label><label>Points en moins par mesure de plus<input type="number" id="pp-parmesure" min="0" max="5" step="0.25" value="${b.parMesure}"></label><label>Points en moins par faute de sécurité<input type="number" id="pp-parfaute" min="0" max="20" step="0.5" value="${b.parFaute}"></label><label>Points en moins par mauvaise désignation<input type="number" id="pp-parerreur" min="0" max="20" step="0.5" value="${b.parErreur}"></label></div>
      <div class="rang"><button class="btn" type="button" id="pp-lien"${p ? "" : " disabled"}>Copier le lien</button><button class="btn sec" type="button" id="pp-fichier"${p ? "" : " disabled"}>Fichier pour les élèves</button></div>
      <div class="rang"><button class="btn sec" type="button" id="pp-essayer"${p ? "" : " disabled"}>Essayer comme un élève</button><button class="btn sec" type="button" id="pp-fermer">Fermer</button></div>
      <div id="pp-sortie"></div>
      <p class="discret">Le lien contient le schéma et la panne : si tu changes l'un ou l'autre, redonne un nouveau lien.</p></div>`;
  }
  const chargePrep = () => ({ v: 1, t: prep.titre, c: prep.consigne, s: M.cloner(schema), p: prep.panne, b: prep.bareme });
  async function lienPrep() { return location.origin + location.pathname + "#panne=" + (await encoderCode(chargePrep(), true)); }
  function brancherPrep() {
    $("pp-choisir").onclick = () => choisirOutil(outil === "panne" ? "fleche" : "panne");
    for (const x of pn.querySelectorAll("[data-pole]")) x.onclick = () => { prep.panne = Object.assign({}, prep.panne, { i: +x.dataset.pole }); garderPrep(); majPanneau(); rendre(); };
    $("pp-titre").oninput = (e) => { prep.titre = e.target.value.slice(0, 80); garderPrep(); };
    $("pp-consigne").oninput = (e) => { prep.consigne = e.target.value.slice(0, 1500); garderPrep(); };
    for (const x of pn.querySelectorAll("[data-sorte]")) x.onclick = () => {
      const V = MO.pannesPossibles({ pieces: [pieceParId(prep.panne.piece)], fils: [] }), s2 = x.dataset.sorte;
      prep.panne = V.find((q) => (q.sorte || "") === s2 && (q.i == null || q.i === prep.panne.i)) || V.find((q) => (q.sorte || "") === s2) || prep.panne;
      garderPrep(); majPanneau(); rendre();
    };
    for (const [id, k] of [["pp-libres", "libres"], ["pp-parmesure", "parMesure"], ["pp-parerreur", "parErreur"], ["pp-parfaute", "parFaute"]]) $(id).onchange = (e) => { const b = Object.assign({}, prep.bareme); b[k] = e.target.value; prep.bareme = lireBareme(b); e.target.value = prep.bareme[k]; garderPrep(); };
    $("pp-lien").onclick = async () => {
      const l = await lienPrep();
      let copie = false; try { await navigator.clipboard.writeText(l); copie = true; } catch (e) { copie = false; }
      $("pp-sortie").innerHTML = `<label class="ch" for="pp-l">${copie ? "Lien copié ✓ : colle-le dans Pronote, l'ENT ou un message" : "Copie ce lien"}</label><input type="text" id="pp-l" readonly value="${esc(l)}"><p class="discret">${l.length} caractères.</p>`;
      const i = $("pp-l"); i.onclick = () => i.select(); if (!copie) i.select();
      toast(copie ? "Lien copié." : "Copie le lien affiché.");
    };
    $("pp-fichier").onclick = async () => {
      const code = await encoderCode(chargePrep(), false);
      telecharger(new Blob([JSON.stringify({ type: "depannage-prof", v: 1, titre: prep.titre, code })], { type: "application/json" }), "depannage-" + (prep.titre || "schema").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 40) + ".json");
      toast("Fichier prêt : les élèves l'ouvrent avec Fichier → Ouvrir un fichier.");
    };
    $("pp-essayer").onclick = () => {   // l'onglet s'ouvre tout de suite (sinon Safari le bloque), le lien suit
      const w = window.open("about:blank", "_blank");
      lienPrep().then((l) => { if (w && !w.closed) w.location.href = l; else { $("pp-sortie").innerHTML = `<p class="discret">L'onglet a été bloqué : <a href="${esc(l)}" target="_blank">ouvre le dépannage ici</a>.</p>`; } });
    };
    $("pp-fermer").onclick = () => { prep = null; choisirOutil("fleche"); majPanneau(); rendre(); };
  }
  function brancherSuivi() {
    const r = $("dp-reparer"); if (r) r.onclick = () => { depEtat.repare = true; garderDep(); relancerSim(); };
    const e = $("dp-renvoyer"); if (e) e.onclick = () => envoyerDep();
  }
  function brancherDep() {
    const v = $("dp-volt"); if (!v) return;
    majOutilsDep();
    v.onclick = () => { choisirOutil(outil === "volt" ? "fleche" : "volt"); feuilleDAbord(); };
    $("dp-ohm").onclick = () => { choisirOutil(outil === "ohm" ? "fleche" : "ohm"); feuilleDAbord(); };
    $("dp-consig").onclick = () => { const c = $("sm-consig"); if (c) { c.scrollIntoView({ block: "nearest", behavior: "smooth" }); c.classList.add("flash"); setTimeout(() => c.classList.remove("flash"), 900); } };
    $("dp-designer").onclick = () => { choisirOutil(outil === "designer" ? "volt" : "designer"); feuilleDAbord(); };
    $("dp-quitter").onclick = quitterDepannage;
    const ab = $("dp-abandon");
    if (ab) ab.onclick = () => {   // en deux temps
      if (!ab.dataset.sur) { ab.dataset.sur = "1"; ab.textContent = "Sûr ? La note sera 0"; ab.classList.add("ko"); setTimeout(() => { if (ab.isConnected) { delete ab.dataset.sur; ab.textContent = "Abandonner (note 0)"; ab.classList.remove("ko"); } }, 3500); return; }
      depEtat.trouve = true; depEtat.abandon = true; depEtat.fin = Date.now(); garderDep();
      marques = [Object.assign(depEtat.panne.fil ? { fil: depEtat.panne.fil } : { piece: depEtat.panne.piece }, { cls: "panne" })];
      choisirOutil("fleche"); construirePanneauSim(); rendre(); envoyerDep();
    };
    const nv = $("dp-nouvelle");
    if (nv) nv.onclick = () => {   // en deux temps si la panne n'est pas encore trouvée
      if (!depEtat.trouve && !nv.dataset.sur) { nv.dataset.sur = "1"; nv.textContent = "Sûr ? Abandonner celle-ci"; nv.classList.add("ko"); setTimeout(() => { if (nv.isConnected) { delete nv.dataset.sur; nv.textContent = "Nouvelle panne"; nv.classList.remove("ko"); } }, 3500); return; }
      const avant = depEtat.panne;
      ouvrirDepannage(doc.dep, true, avant || true);
      bulle("Une nouvelle panne est cachée. Essaie le schéma, puis mesure.", 4000);
    };
    brancherSuivi();
  }

  /* =====================================================================
     SIMULATION
     ===================================================================== */
  function basculerSim() { if (sim) { if (doc.type === "depannage") quitterDepannage(); else if (doc.type === "lecture") quitterLecture(); else if (doc.type === "service") quitterService(); else arreterSim(); } else demarrerSim(); }
  const avecPanne = () => doc.type === "depannage" && depEtat && depEtat.panne && !depEtat.repare;
  function masquer(E) {
    if (doc.type === "depannage") { E.noeuds = E.noeuds.map(() => null); E.court = []; }
    else if (doc.type === "service" && svEtat && SV) { svTic(E); E.noeuds = E.noeuds.map(() => null); E.court = []; SV.masquer(svEtat, E); }   // comme en vrai : on mesure, et le défaut caché ne se voit pas
    return E;
  }   // en dépannage, on mesure (pas de tension ni de chemin du court-circuit sur les fils)
  function demarrerSim() {
    brouillon = null; if (outil === "placer" || outil === "fil") choisirOutil("fleche");
    sel.clear(); geste = null; survolPiece = null; solDit = false;
    const enService = doc.type === "service" && svEtat && SV;
    sim = MO.simulation(M.cloner(schema), avecPanne() ? { panne: depEtat.panne } : enService ? SV.options(svEtat, schema) : {}); if (enService) SV.apres(svEtat, sim);
    { const agir = sim.action, neuf = sim.rearmer; sim.action = (r, q, ...v) => { if (q === "rearmer") alerteVue = "-"; return agir(r, q, ...v); }; sim.rearmer = (r) => { alerteVue = "-"; return neuf(r); }; }   // fusible remplacé, relais réarmé : un message qu'on avait masqué revient si le défaut est toujours là
    simE = masquer(sim.etat()); simSig = ""; angles = {}; tPrec = 0;
    sondesO = ohmVide(); consig = { cadenas: false, vat: false, fautes: 0 };
    CH.demarrer(schema, simE);
    document.body.classList.add("simu"); document.body.classList.toggle("depannage", doc.type === "depannage" || doc.type === "service");
    const b = $("sc-simuler"); b.querySelector("span").textContent = doc.type === "depannage" || doc.type === "lecture" || doc.type === "service" ? "Quitter" : "Arrêter"; b.querySelector("svg").innerHTML = '<rect x="6" y="6" width="12" height="12" rx="1.5"/>';
    fermerPalette();
    majBoutons(); construirePanneauSim(); dessiner();
    // la machine en grand : le schéma se recadre au-dessus (on retrouve sa vue à l'arrêt)
    const machine = doc.type !== "lecture" && MA.demarrer(schema, simE, { action: (ref, quoi, v) => { if (!sim) return false; const r = sim.action(ref, quoi, v); majSim(true); return r; }, animer: animerDans, ajuster: () => ajusterVue(), nommer,
      seule: doc.type !== "service" });   // l'armoire seule (sans machine) : pas pendant la mise en service guidée, dont la fiche prend la place
    vueAvant = machine ? { x: vue.x, y: vue.y, z: vue.z } : null; if (machine) ajusterVue();
    cancelAnimationFrame(rafId); rafId = requestAnimationFrame(boucle);
    const api = schema.pieces.find((pc) => pc.type === "automate" && pc.ref);
    majVoltmetre();
    if (doc.type === "lecture") { if (window.innerWidth > 980) bulle("Lis la question à droite, puis clique sur l'appareil sur le schéma.", 4500); else bulleLecture(); }
    else if (doc.type === "service") { const ou = window.innerWidth <= 980 ? "en bas" : "à droite"; bulle(svEtat && svEtat.fin ? `Mise en service terminée : la fiche est ${ou}.` : `Mise en service : suis la <b>fiche</b>, ${ou}, ligne par ligne. On commence hors tension : consigne l'installation.`, 6500); }
    else if (doc.type === "depannage") bulle(depEtat && depEtat.repare ? "Réparé : essaie le schéma, il marche de nouveau." : "Essaie le schéma : qu'est-ce qui ne marche pas ? Puis prends le <b>Voltmètre</b> pour trouver la panne.", 5500);
    else if (!schema.pieces.some((pc) => actionnable(pc))) bulle("Rien à actionner dans ce schéma : ajoute des boutons ou des interrupteurs.", 4000);
    else if ((machine === "tableau" || machine === "armoire") && MA.aide) bulle(MA.aide(api ? api.ref : null), 5000);   // l'armoire (ou le tableau) seule : une phrase courte
    else if (machine) bulle("Clique sur les boutons de l'armoire et regarde la machine travailler.", 5000);
    else if (api) bulle(`Clique sur les boutons du schéma. Clique sur <b>${esc(api.ref)}</b> pour voir son programme en direct.`, 5000);
    else bulle("Clique sur les boutons du schéma (ou dans la liste « Commandes »). Double-clic : le bouton reste appuyé.", 4500);
    directMarquer();
  }
  function arreterSim() {
    sim = null; simE = null; cancelAnimationFrame(rafId); appuis.clear(); survolPiece = null; PR.live.fermer(); CH.arreter(); MA.arreter();
    if (vueAvant) { vue.x = vueAvant.x; vue.y = vueAvant.y; vue.z = vueAvant.z; vueAvant = null; appliquerVue(); }
    sondes = { a: null, b: null, prochaine: "a" }; sondesO = ohmVide(); consig = { cadenas: false, vat: false, fautes: 0 }; megohm = false; survolBorne = null; pince = null; watt = null; wattMemo = null; pinceC = null; majPince(); majWatt(); majOhmmetre();
    if (outil === "volt" || outil === "designer" || outil === "pince" || outil === "ohm" || outil === "watt") { outil = "fleche"; document.querySelectorAll("#sc-barre [data-o]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.o === "fleche"))); }
    document.body.classList.remove("simu", "depannage"); majVoltmetre();
    const b = $("sc-simuler"); b.querySelector("span").textContent = "Simuler"; b.querySelector("svg").innerHTML = '<path d="M7 4.5v15l12-7.5z"/>';
    majAlerte([]); bulle(""); majBoutons(); dessiner(); majPanneau(); directMarquer();
  }
  function signature(E) {
    const P = {};
    for (const [id, o] of Object.entries(E.pieces)) { const c = Object.assign({}, o); if (c.w != null) c.w = Math.round(c.w * 8) / 8; if (c.prog != null) c.prog = Math.round(c.prog * 40) / 40; if (c.chauffe != null) c.chauffe = Math.round(c.chauffe * 4) / 4; if (c.f != null) c.f = Math.round(c.f); delete c.pv; delete c.u; delete c.ai3; delete c.mA; delete c.iw; delete c.tLue; delete c.temp; delete c.tvue; delete c.val; delete c.hf; delete c.vol; delete c.prod; delete c.bidon; delete c.dosage; delete c.tour; delete c.tours; delete c.charge; if (c.pres != null) { c.coule = c.pres > 0.05; delete c.pres; } if (c.po) { c.mv = Math.abs(c.vit || 0) * 1000 > 0.02 ? Math.sign(c.vit) : 0; delete c.pos; delete c.niv; delete c.vit; delete c.r; delete c.voitures; } P[id] = c; }
    return JSON.stringify([E.noeuds, E.court, P, E.messages.map((m) => m.texte), E.journal.length, E.defaut]);
  }
  let tRevu = 0;   // quand rien ne bouge, l'état n'est relu que 4 fois par seconde : une action venue d'ailleurs (SchemasAtelier.simulation()) se voit quand même
  function boucle(ts) {
    rafId = requestAnimationFrame(boucle);
    if (!sim) return;
    const dt = tPrec ? Math.min(250, ts - tPrec) : 16; tPrec = ts;
    const bouge = sim.enMarche() || sim.prochainEvenement() < Infinity || Object.values(simE.pieces).some((o) => o.w);
    if (!bouge && simSig && ts - tRevu < 250) { $("sc-horloge").textContent = "t = " + nf(sim.temps() / 1000) + " s"; sim.avancer(dt); CH.tic(sim.temps()); return; }
    tRevu = ts;
    sim.avancer(dt);
    simE = masquer(sim.etat());
    if (pince) { const r = lirePince(); simE.pinceI = r ? r.I : null; }
    CH.echantillon(simE);
    for (const pc of schema.pieces) if (/^moteur(6|2v)?$/.test(pc.type)) { const o = simE.pieces[pc.id]; if (o) angles[pc.id] = (angles[pc.id] || 0) + (o.w || 0) * dt * 0.32; }
    majSim(false);
  }
  function majSim(force) {
    if (!sim) return;
    if (force) { simE = masquer(sim.etat()); if (pince) { const r = lirePince(true); simE.pinceI = r ? r.I : null; } CH.echantillon(simE); }
    $("sc-horloge").textContent = "t = " + nf(sim.temps() / 1000) + " s";
    majVoltmetre(); majPince(force); majWatt(force);
    const sig = signature(simE);
    if (force || sig !== simSig) majOhmmetre();
    if (sig !== simSig) { simSig = sig; dessiner(); majPanneauSim(); PR.live.maj(simE); } else { majRotors(); majSystemes(); }
    MA.maj(simE);
    if (doc.type === "service" && svEtat) {
      svPince(false); majCarteSv();
      const l = SV.courante(svEtat), k = l ? l.id + (svEtat.L[l.id].m ? "m" : "") + (svEtat.L[l.id].nc ? "n" : "") : "fin";
      if (k !== svCle) { svCle = k; dessiner(); const pg = $("pn-poignee"); if (pg) pg.querySelector("span").textContent = titrePanneau(); }   // la ligne en cours a changé : les ronds qui montrent où mesurer aussi
    }
  }
  function actionSim(pc, e) {
    const ref = pc.ref, A = simE.appareils[ref]; if (!A) return;
    const t = pc.type;
    if (t === "automate") { if (PR.live.ref() === ref) PR.live.fermer(); else PR.live.ouvrir(pc, simE); geste = { type: "rien" }; return; }
    if (GRANDEUR.test(t)) {   // pressostat, niveau, thermostat : verrouillé, on le réarme ; suivi par une partie opérative, on explique
      const g = t === "pressostat" ? "la pression" : t === "flotteur" ? "le niveau d'eau" : "la température";
      if (A.verrou) { if (!sim.rearmer(ref)) bulle(`${esc(ref)} ne se réarme pas : ${g} n'est pas encore revenu${t === "flotteur" ? "" : "e"} de l'autre côté du seuil.`, 3500); majSim(true); geste = { type: "rien" }; return; }
      if (A.piloteRef) { bulle(`${esc(ref)} suit ${g} de ${esc(A.piloteRef)} : c'est ${t === "flotteur" ? "l'eau" : "elle"} qui le fait basculer, pas toi. Pour essayer une panne : « Bloquer », dans la liste des commandes.`, 4000); geste = { type: "rien" }; return; }
    }
    if (t === "bruleur" && A.defaut) { sim.rearmer(ref); majSim(true); geste = { type: "rien" }; return; }
    if (A.piloteRef && /^(fdc_no|fdc_nf|capteur|capteur3|compteur)$/.test(t)) {
      const so = (simE.appareils[A.piloteRef] || {}).sorte;
      bulle(so === "silo" ? `${esc(ref)} est un capteur du silo ${esc(A.piloteRef)} : c'est ${(() => { const q = schema.pieces.find((x) => x.type === "silo" && x.ref === A.piloteRef), Q = q ? M.parametres(q) : {}; return Q.rotation === ref ? "la vis, en tournant," : Q.remorque === ref ? "la remorque (carte du silo)" : Q.bas === ref ? "la drêche" : "la vanne"; })()} qui l'actionne, pas toi.`
        : so === "injection" ? `${esc(ref)} compte l'eau de ${esc(A.piloteRef)} : c'est l'eau qui passe qui ferme son contact, une fois tous les ${esc(String(M.parametres(pc).litres).replace(".", ","))} litres. Change le débit sur la carte de ${esc(A.piloteRef)}.`
        : so === "cuve" ? `${esc(ref)} est un capteur de niveau de la cuve ${esc(A.piloteRef)} : c'est l'eau qui le fait basculer, pas toi.`
        : so === "tapis" ? `${esc(ref)} voit passer les caisses du tapis ${esc(A.piloteRef)} : ce sont elles qui l'actionnent, pas toi.`
        : so === "station" ? `${esc(ref)} est une électrode de niveau de la station ${esc(A.piloteRef)} : c'est l'eau qui la touche (ou non), pas toi.`
        : so === "barriere" ? (schema.pieces.some((q) => q.type === "barriere" && q.ref === A.piloteRef && (M.parametres(q).amont === ref || M.parametres(q).aval === ref))
          ? `${esc(ref)} est une boucle de détection de la barrière ${esc(A.piloteRef)} : ce sont les voitures qui l'actionnent. Envoie une voiture (carte de la barrière, à droite).`
          : `${esc(ref)} est un fin de course de la barrière ${esc(A.piloteRef)} : c'est la lisse qui l'actionne, pas toi.`)
        : so === "montecharge" ? (schema.pieces.some((q) => q.type === "montecharge" && q.ref === A.piloteRef && M.parametres(q).porte === ref)
          ? `${esc(ref)} est le contact de porte du monte-charge ${esc(A.piloteRef)} : ouvre ou ferme la porte avec la carte du monte-charge, à droite.`
          : `${esc(ref)} est un capteur du monte-charge ${esc(A.piloteRef)} : c'est la cabine qui l'actionne, pas toi.`)
        : so === "tri" ? (schema.pieces.some((q) => q.type === "tri" && q.ref === A.piloteRef && (M.parametres(q).rentre === ref || M.parametres(q).sorti === ref))
          ? `${esc(ref)} est actionné par la tige du vérin du tapis ${esc(A.piloteRef)} : c'est elle qui le pousse, pas toi.`
          : `${esc(ref)} voit tomber les caisses au bout du tapis ${esc(A.piloteRef)} : ce sont elles qui l'actionnent, pas toi.`)
        : `${esc(ref)} est actionné par le chariot ${esc(A.piloteRef)} : c'est lui qui le pousse en roulant, pas toi.`, 3500);
      geste = { type: "rien" }; return;
    }
    if (t === "mesure") { ouvrirAnalyseur(pc); geste = { type: "rien" }; return; }
    if (t === "irve") { sim.basculer(ref); const B = sim.etat().appareils[ref] || {}; bulle(B.branche ? `${esc(ref)} : voiture branchée.${B.alim ? " Elle charge." : " La borne n'est pas alimentée."}` : `${esc(ref)} : voiture débranchée, plus de courant.`, 3000); majSim(true); return; }
    if (t === "variateur" || t === "demarreur" || t === "potentiometre" || t === "afficheur" || t === "bruleur" || PO.test(t)) { ouvrirPanneau(true); const c = pn.querySelector(`#sm-elec [data-ref="${CSS.escape(ref)}"], #sm-po [data-ref="${CSS.escape(ref)}"]`); if (c) { c.scrollIntoView({ block: "nearest", behavior: "smooth" }); c.classList.add("flash"); setTimeout(() => c.classList.remove("flash"), 900); } geste = { type: "rien" }; return; }
    if (t === "bp_no" || t === "bp_nf") {
      if (e.button === 2) { sim.action(ref, "maintenir"); majSim(true); return; }
      if (A.maintenu) { sim.action(ref, "maintenir", false); majSim(true); return; }
      const now = performance.now();
      if (dernierTap.ref === ref && now - dernierTap.t < 380) { dernierTap = {}; sim.action(ref, "maintenir", true); majSim(true); return; }
      dernierTap = { ref, t: now };
      appuis.set(e.pointerId, ref); sim.appuyer(ref); majSim(true); return;
    }
    if (/^(arret_urgence|selecteur|interrupteur|fdc_no|fdc_nf|capteur|capteur3|pressostat|flotteur|thermostat|compteur|commutateur|inter_sect|gradateur)$/.test(t)) sim.basculer(ref);
    else if (t === "thermique" || t === "contact_th_nf" || t === "contact_th_no") sim.action(ref, A.declenche ? "rearmer" : "surcharge");
    else if (t === "sectionneur") sim.action(ref, A.fondus && A.fondus.some(Boolean) ? "rearmer" : "basculer");
    else if (t === "disjoncteur" || t === "disj_moteur" || t === "differentiel") sim.action(ref, A.declenche ? "rearmer" : "basculer");
    else if (t === "telerupteur") { sim.basculer(ref); const B = sim.etat().appareils[ref] || {}; bulle(`${esc(ref)} basculé à la main (sa manette) : ses contacts sont ${B.bascule ? "en position travail" : "au repos"}.`, 2500); }
    else if (t === "fusible") { if (A.fondu) sim.rearmer(ref); else bulle("Un fusible ne s'ouvre pas à la main : il fond quand il y a un court-circuit.", 3000); }
    geste = { type: "rien" };
    majSim(true);
  }

  /* ---------- panneau de simulation : les commandes ---------- */
  // un arrêt d'urgence qui est le déclencheur du désenfumage (le DM du Ciné 3S)
  const desenfDe = (pc) => !!pc && pc.type === "arret_urgence" && /d[ée]senfum|d[ée]clencheur/i.test(String(M.parametres(pc).nom || ""));
  const DESCR_CMD = { telecommande: "télécommande des BAES", gradateur: "gradateur (variateur de lumière)", commutateur: "commutateur", inter_sect: "interrupteur de proximité", compteur: "compteur d'eau (impulsions)", telerupteur: "télérupteur", pressostat: "pressostat", flotteur: "niveau (électrode)", thermostat: "thermostat", differentiel: "interrupteur différentiel", bp_no: "bouton à fermeture", bp_nf: "bouton à ouverture", arret_urgence: "arrêt d'urgence", selecteur: "sélecteur", interrupteur: "interrupteur", capteur3: "capteur 3 fils", fdc_no: "fin de course", fdc_nf: "fin de course", capteur: "capteur", thermique: "relais thermique", sectionneur: "sectionneur", disjoncteur: "disjoncteur", disj_moteur: "disjoncteur-moteur", fusible: "fusible", irve: "borne de recharge" };
  function commandesSim() {
    const L = [], vus = new Set(), avecModule = schema.pieces.some((q) => q.type === "module");
    if (avecModule) for (const pc of schema.pieces) if (pc.type === "bobine" && pc.ref && !vus.has(pc.ref) && simE.appareils[pc.ref]) { vus.add(pc.ref); L.push({ pc, ref: pc.ref, sorte: "contacteur" }); }   // pour essayer la panne « pôles soudés »
    for (const pc of schema.pieces) {
      if (!actionnable(pc) || vus.has(pc.ref) || ELEC.test(pc.type) || PO.test(pc.type) || pc.type === "mesure") continue;
      const A = simE.appareils[pc.ref]; if (!A || (A.piloteRef && !GRANDEUR.test(pc.type))) continue;
      if (/^contact_th/.test(pc.type) && schema.pieces.some((q) => q.ref === pc.ref && (q.type === "thermique" || q.type === "disj_moteur"))) continue;
      vus.add(pc.ref); L.push({ pc, ref: pc.ref, sorte: A.sorte });
    }
    return L.sort((a, b) => a.ref.localeCompare(b.ref, "fr", { numeric: true }));
  }
  function construirePanneauSim() {
    let h = poignee();
    if (doc.type === "lecture") { pn.innerHTML = h + `<div id="lc-carte">${carteLecture()}</div>`; brancherPoignee(); brancherLecture(); return; }
    if (doc.type === "defi") h += carteDefi(); else h += carteExemple();
    if (doc.type === "depannage") h += carteDepannage();
    if (doc.type === "service") h += carteService();
    h += `<h2>Simulation</h2><p class="discret">${doc.type === "depannage" || doc.type === "service" ? "Les fils ne montrent pas la tension : mesure-la avec le voltmètre. Les bobines collées sont en jaune." : "Les fils sous tension sont en couleur, les bobines alimentées en jaune."} Clique sur les organes de commande du schéma, ou ici :</p>
      <div class="rang"><button class="btn sec" type="button" id="sm-raz">Tout remettre à zéro</button><button class="btn" type="button" id="sm-courant" hidden>Remettre le courant</button></div>
      <h3>Commandes</h3><div class="cmd-l" id="sm-cmd">${commandesSim().map((c) => `<div class="cmd" data-ref="${esc(c.ref)}"><div><b>${esc(c.ref)}</b><small>${esc(desenfDe(c.pc) ? "déclencheur de désenfumage" : c.pc.type === "gradateur" && M.parametres(c.pc).commande === "0-10V" ? "gradateur (commande 0-10 V)" : DESCR_CMD[c.pc.type] || "")}</small><span class="etat"></span></div><div class="bt">${boutonsCmd(c)}</div>${c.sorte === "gradateur" && M.parametres(c.pc).commande !== "0-10V" ? `<label class="curseur">Molette <input type="range" min="0" max="100" step="1" data-c="molette" aria-label="La molette de ${esc(c.ref)}"><output></output></label>` : ""}</div>`).join("") || `<p class="discret">Aucun bouton, interrupteur ni protection à actionner.</p>`}</div>
      ${cartesSim()}
      <h3>Consignation</h3><div class="consig" id="sm-consig"></div>
      ${doc.type === "service" ? "" : carteIso()}
      <h3>Ce qui se passe</h3><ul class="msgs" id="sm-msgs"></ul>
      <h3>Journal</h3><ul class="msgs" id="sm-journal"></ul>`;
    pn.innerHTML = h;
    brancherPoignee(); brancherDefi(); brancherDep(); brancherService(); brancherCartes();
    $("sm-raz").onclick = () => { sim.reinitialiser(); angles = {}; pinceC = null; consig.cadenas = false; consig.vat = false; sondesO = ohmVide(); majSim(true); majConsig(); rendre(); };
    $("sm-consig").onclick = (e) => { const b = e.target.closest("button[data-k]"); if (b && !b.disabled) actionConsig(b.dataset.k, b.dataset.ref); };
    { const z = $("sm-iso"); if (z) z.onclick = (e) => { const b = e.target.closest("button[data-iso]"); if (!b || !sim) return; sim.action(b.dataset.iso, "isolement", b.dataset.b); majSim(true); }; }
    $("sm-courant").onclick = () => { sim.rearmerAlimentation(); majSim(true); };
    for (const b of pn.querySelectorAll("#sm-cmd button[data-c]")) {
      const ref = b.closest(".cmd").dataset.ref, c = b.dataset.c;
      if (c === "appui") {
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } const A = simE.appareils[ref]; if (A && A.maintenu) { sim.action(ref, "maintenir", false); } else { sim.appuyer(ref); b.dataset.tenu = "1"; } majSim(true); });
        const lache = () => { if (b.dataset.tenu) { delete b.dataset.tenu; if (sim) { sim.relacher(ref); majSim(true); } } };
        b.addEventListener("pointerup", lache); b.addEventListener("pointercancel", lache);
        b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); sim.appuyer(ref); majSim(true); } });
        b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { sim.relacher(ref); majSim(true); } });
      } else b.addEventListener("click", () => {
        const A = simE.appareils[ref];
        if (c === "maintenir") sim.action(ref, "maintenir");
        else if (c === "basculer") sim.basculer(ref);
        else if (c === "pos") sim.action(ref, "position", b.dataset.v);
        else if (c === "surcharge") sim.surcharge(ref);
        else if (c === "rearmer") sim.rearmer(ref);
        else if (c === "ouvrir") sim.action(ref, A && A.ferme ? "ouvrir" : "fermer");
        else if (c === "tester") sim.action(ref, "tester");
        else if (c === "souder") sim.action(ref, "souder");
        else if (c === "coincer") sim.action(ref, "coincer");
        else if (c === "allumage" || c === "extinction") sim.action(ref, c);
        majSim(true);
      });
    }
    for (const i of pn.querySelectorAll('#sm-cmd input[data-c="molette"]')) i.addEventListener("input", () => {   // la molette d'un gradateur
      if (!sim) return;
      const ref = i.closest(".cmd").dataset.ref, o = i.parentElement.querySelector("output");
      sim.regler(ref, Number(i.value) / 100); if (o) o.textContent = i.value + " %";
      majSim(true);
    });
    majPanneauSim();
  }
  function boutonsCmd(c) {
    switch (c.sorte) {
      case "bouton": return `<button type="button" data-c="appui" title="Appuie et garde le doigt dessus">Appuyer</button><button type="button" data-c="maintenir" title="Le bouton reste appuyé">📌</button>`;
      case "au": return `<button type="button" data-c="basculer" class="rouge">${desenfDe(c.pc) ? "Déclencher" : "Coup de poing"}</button>`;
      case "telecommande": return `<button type="button" data-c="allumage" title="Allumage : les BAES s'allument (secteur présent : 3 s après la fin du signal ; sans secteur, tout de suite)">Allumage</button><button type="button" data-c="extinction" title="Extinction : les BAES allumés sur leur batterie se mettent au repos">Extinction</button>`;
      case "commutateur": return M.positions(c.pc).map((v) => `<button type="button" data-c="pos" data-v="${esc(v)}" title="La manette sur ${esc(v)}">${esc(v)}</button>`).join("");
      case "selecteur": case "interrupteur": case "fdc": case "capteur": return `<button type="button" data-c="basculer">${c.sorte === "selecteur" ? "Tourner" : c.sorte === "interrupteur" ? "Basculer" : c.sorte === "capteur" ? "Détecter" : "Actionner"}</button>`;
      case "thermique": return `<button type="button" data-c="surcharge" class="rouge">Surcharge</button><button type="button" data-c="rearmer">Réarmer</button>`;
      case "disj_moteur": return `<button type="button" data-c="ouvrir">Ouvrir</button><button type="button" data-c="surcharge" class="rouge">Surcharge</button><button type="button" data-c="rearmer">Réarmer</button>`;
      case "sectionneur": return `<button type="button" data-c="ouvrir">Ouvrir</button><button type="button" data-c="rearmer" title="Remplacer les fusibles fondus">Fusibles neufs</button>`;
      case "disjoncteur": return `<button type="button" data-c="ouvrir">Ouvrir</button><button type="button" data-c="rearmer">Réarmer</button>`;
      case "irve": return `<button type="button" data-c="basculer">Débrancher la voiture</button>`;
      case "differentiel": return `<button type="button" data-c="ouvrir">Ouvrir</button><button type="button" data-c="tester" title="Le bouton test fait passer une petite fuite : sous tension, il doit déclencher">Test</button><button type="button" data-c="rearmer">Réarmer</button>`;
      case "fusible": return `<button type="button" data-c="rearmer">Remplacer</button>`;
      case "compteur": return `<button type="button" data-c="basculer" title="Ferme ou ouvre son contact, comme une impulsion du compteur">Contact</button>`;
      case "telerupteur": return `<button type="button" data-c="basculer" title="La manette du télérupteur : elle fait changer ses contacts d'état, comme une impulsion">Manette</button>`;
      case "gradateur": return M.parametres(c.pc).commande === "0-10V" ? "" : `<button type="button" data-c="basculer" title="Le bouton du gradateur : il allume ou éteint la lampe">Allumer</button>`;
      case "contacteur": return `<button type="button" data-c="souder" class="rouge" title="Une panne : les pôles se soudent et restent fermés">Souder (panne)</button>`;
      case "pressostat": case "flotteur": case "thermostat": {
        const A = simE.appareils[c.ref] || {}, P = M.parametres(c.pc);
        return (A.piloteRef ? "" : `<button type="button" data-c="basculer">Actionner</button>`) + (P.rearm === "manuel" ? `<button type="button" data-c="rearmer" title="Le bouton de réarmement du limiteur de sécurité">Réarmer</button>` : "")
          + `<button type="button" data-c="coincer" class="rouge" title="Une panne : il reste bloqué dans son état, quoi qu'il arrive">Bloquer</button>`;
      }
    }
    return "";
  }
  function majPanneauSim() {
    if (!sim || !$("sm-cmd")) return;
    for (const row of pn.querySelectorAll("#sm-cmd .cmd")) {
      const A = simE.appareils[row.dataset.ref]; if (!A) continue;
      const et = row.querySelector(".etat");
      let txt = "", ok = true;
      const on = (c, v) => { const b = row.querySelector(`[data-c="${c}"]`); if (b) b.classList.toggle("on", !!v); return b; };
      switch (A.sorte) {
        case "bouton": on("appui", A.appuye || A.maintenu); on("maintenir", A.maintenu); txt = A.maintenu ? "maintenu appuyé" : A.appuye ? "appuyé" : "relâché"; break;
        case "au": { const dm = desenfDe(schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "arret_urgence")); on("basculer", A.actionne);
          txt = A.actionne ? (dm ? "déclenché : clique pour le réarmer (sa clé)" : "enfoncé : clique pour déverrouiller") : dm ? "au repos" : "relâché"; ok = !A.actionne; break; }
        case "telecommande": txt = A.led ? (A.led === "allumage" ? "LED allumage (5 s)" : "LED extinction (5 s)") : A.alim ? "sous tension" : A.reserve ? "sur sa réserve" : "sans tension"; ok = !!(A.alim || A.reserve); break;
        case "commutateur": for (const b of row.querySelectorAll('[data-c="pos"]')) b.classList.toggle("on", b.dataset.v === A.position); txt = "sur " + (A.position || "?"); break;
        case "selecteur": case "interrupteur": case "fdc": case "capteur": on("basculer", A.actionne); txt = A.actionne ? (A.sorte === "selecteur" ? "position 1" : A.sorte === "capteur" ? "objet détecté" : A.sorte === "interrupteur" ? "fermé" : "actionné") : (A.sorte === "selecteur" ? "position 0" : A.sorte === "interrupteur" ? "ouvert" : "au repos"); break;
        case "thermique": { const r = row.querySelector('[data-c="rearmer"]'); if (r) r.disabled = !A.declenche; const s = row.querySelector('[data-c="surcharge"]'); if (s) s.disabled = !!A.declenche; txt = A.declenche ? "déclenché" : "normal"; ok = !A.declenche; break; }
        case "sectionneur": { const b = row.querySelector('[data-c="ouvrir"]'); if (b) b.textContent = A.ferme ? "Ouvrir" : "Fermer"; const r = row.querySelector('[data-c="rearmer"]'); if (r) r.disabled = !(A.fondus || []).some(Boolean); const nf2 = (A.fondus || []).filter(Boolean).length; txt = (A.ferme ? "fermé" : "ouvert") + (nf2 ? ` · ${nf2} fusible${nf2 > 1 ? "s" : ""} fondu${nf2 > 1 ? "s" : ""}` : ""); ok = A.ferme && !nf2; break; }
        case "disjoncteur": case "disj_moteur": { const b = row.querySelector('[data-c="ouvrir"]'); if (b) { b.textContent = A.ferme ? "Ouvrir" : "Fermer"; b.disabled = !!A.declenche; } const r = row.querySelector('[data-c="rearmer"]'); if (r) r.disabled = !A.declenche; const s = row.querySelector('[data-c="surcharge"]'); if (s) s.disabled = !A.ferme; txt = A.declenche ? "déclenché" : A.ferme ? "fermé" : "ouvert"; ok = A.ferme; break; }
        case "fusible": { const r = row.querySelector('[data-c="rearmer"]'); if (r) r.disabled = !A.fondu; txt = A.fondu ? "fondu" : "bon"; ok = !A.fondu; break; }
        case "contacteur": { const b = row.querySelector('[data-c="souder"]'); if (b) b.textContent = A.soude ? "Réparer" : "Souder (panne)"; txt = A.soude ? "pôles soudés (panne)" : A.alim ? "bobine alimentée, pôles fermés" : "au repos, pôles ouverts"; ok = !A.soude; break; }
        case "pressostat": case "flotteur": case "thermostat": {
          on("basculer", A.actionne); const r = row.querySelector('[data-c="rearmer"]'); if (r) r.disabled = !A.verrou;
          const b = row.querySelector('[data-c="coincer"]'); if (b) { b.textContent = A.coince ? "Débloquer" : "Bloquer"; b.classList.toggle("on", !!A.coince); }
          const u = A.grandeur === "pression" ? "bar" : A.grandeur === "niveau" ? "%" : "°C", v = A.valeur == null ? "" : ` · ${nf(Math.round(A.valeur * (u === "bar" ? 10 : 1)) / (u === "bar" ? 10 : 1))} ${u}`;
          txt = (A.verrou ? "verrouillé : à réarmer" : A.coince ? "bloqué (panne)" : A.actionne ? (A.sorte === "flotteur" ? "dans l'eau" : "actionné") : (A.sorte === "flotteur" ? "hors de l'eau" : "au repos")) + v;
          ok = !A.verrou && !A.coince; break;
        }
        case "gradateur": {
          const b = row.querySelector('[data-c="basculer"]'); if (b) { b.textContent = A.on ? "Éteindre" : "Allumer"; b.classList.toggle("on", !!A.on); }
          const i = row.querySelector('input[data-c="molette"]'), v = Math.round((A.pos || 0) * 100);
          if (i && document.activeElement !== i && Number(i.value) !== v) { i.value = v; const o = i.parentElement.querySelector("output"); if (o) o.textContent = v + " %"; }
          txt = A.cde ? `commande ${nf(Math.round((A.uc || 0) * 10) / 10)} V : ${A.on ? Math.round((A.f || 0) * 100) + " % de la puissance" : "éteint"}` : A.on ? `allumé, molette à ${v} %` : "éteint"; break;
        }
        case "irve": { const b = row.querySelector('[data-c="basculer"]'); if (b) b.textContent = A.branche ? "Débrancher la voiture" : "Brancher la voiture"; txt = A.charge ? "en charge" : !A.branche ? "voiture débranchée" : "pas alimentée"; ok = !!A.charge || !A.branche; break; }
        case "differentiel": { const b = row.querySelector('[data-c="ouvrir"]'); if (b) { b.textContent = A.ferme ? "Ouvrir" : "Fermer"; b.disabled = !!A.declenche; } const r = row.querySelector('[data-c="rearmer"]'); if (r) r.disabled = !A.declenche; const t2 = row.querySelector('[data-c="tester"]'); if (t2) t2.disabled = !A.ferme; txt = A.declenche ? "déclenché" : A.ferme ? "fermé" : "ouvert"; ok = !A.declenche; break; }
      }
      et.textContent = txt; et.className = "etat " + (ok ? "ok" : "ko");
    }
    majCartes(); majConsig(); majIso();
    const ms = simE.messages;
    $("sm-msgs").innerHTML = ms.length ? ms.map((m) => `<li class="${m.niveau}">${esc(m.texte)}</li>`).join("") : `<li class="info">Tout va bien. ${moteursTxt()}</li>`;
    const J = simE.journal.slice(-8).reverse();
    $("sm-journal").innerHTML = J.length ? J.map((j) => `<li class="${j.niveau}"><small>t = ${nf(j.t / 1000)} s</small>${esc(j.texte)}</li>`).join("") : `<li class="info">Rien pour l'instant.</li>`;
    $("sm-courant").hidden = !simE.defaut;
    majAlerte(doc.type === "depannage" || doc.type === "service" ? [] : ms);   // en dépannage et en mise en service, on cherche en mesurant
    const nb = ms.filter((m) => m.niveau !== "info").length;
    const pg = $("pn-poignee"), t = titrePanneau(); if (pg) pg.querySelector("span").textContent = nb && /^Simulation/.test(t) ? `Simulation · ${nb} message${nb > 1 ? "s" : ""}` : t;
  }
  // le message le plus grave, sur la feuille ; un message qui ne dure pas un tiers de seconde ne s'affiche pas
  let tAlerte = 0, alerteVue = "";
  function majAlerte(ms) {
    const G = ms.filter((m) => m.niveau !== "info"), m = G.find((x) => x.niveau === "erreur") || G[0], cle = m ? `${m.niveau}|${m.texte}|${G.length}` : "";
    if (cle === alerteVue) return;
    alerteVue = cle; clearTimeout(tAlerte);
    tAlerte = setTimeout(() => {
      const z = $("sc-alerte"); if (!z) return;
      z.hidden = !m; z.className = "sc-alerte" + (m && m.niveau === "erreur" ? " erreur" : ""); document.body.classList.toggle("alerte", !!m);
      z.innerHTML = m ? `<button type="button" title="Voir tous les messages"><i aria-hidden="true">!</i><span>${esc(m.texte)}${G.length > 1 ? ` <small>et ${G.length - 1} autre${G.length > 2 ? "s" : ""}</small>` : ""}</span></button><button type="button" data-a="fermer" title="Masquer ce message" aria-label="Masquer ce message">×</button>` : "";
    }, m ? 330 : 120);
  }
  $("sc-alerte").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.a === "fermer") { $("sc-alerte").hidden = true; document.body.classList.remove("alerte"); return; }   // il revient si le message change
    ouvrirPanneau(true); const z = $("sm-msgs"); if (z) z.scrollIntoView({ block: "center", behavior: "smooth" });
  });
  function moteursTxt() {
    const L = [];
    for (const [ref, A] of Object.entries(simE.appareils)) if (A.sorte === "moteur" && (A.etatM === "marche" || A.etatM === "surtension")) {
      const V = A.variateur && simE.appareils[A.variateur], pc = schema.pieces.find((q) => q.ref === ref && MO.PRINCIPAL[q.type] === "moteur");
      const iN = pc ? ((Number(M.parametres(pc).puissance) || 2.2) * 1000) / (Math.sqrt(3) * 400 * 0.8 * 0.82) : 0;
      L.push(`${ref} tourne dans le sens ${A.sens === 1 ? 1 : 2}${A.couplage ? " (" + (A.couplage === "etoile" ? "étoile" : A.couplage === "pv" ? "petite vitesse" : A.couplage === "gv" ? "grande vitesse" : "triangle") + ")" : ""}${V ? ` à ${nf(Math.abs(V.fs || 0))} Hz (variateur ${A.variateur})` : A.demarreur ? ` (démarreur ${A.demarreur})` : ""}${A.pointe ? `, pointe de courant au démarrage : ${nf(A.pointe)} In (${Math.round(A.pointe * iN)} A)` : ""}.`);
    }
    return L.join(" ");
  }

  /* ---------- panneau de simulation : automates, variateurs, potentiomètres ---------- */
  function leds(pc, k) {
    const P = SA.validerProg(pc.prog);
    let h = "";
    const z = M.parametres(pc).modele === "zelio", ts = M.parametres(pc).modele === "tsx", tw = M.parametres(pc).modele === "twido";
    for (let i = 0; i < ((z || tw) && k === "e" ? 12 : ts ? (k === "e" ? 16 : 12) : 8); i++) {
      const a = (k === "e" ? "%I0." : "%Q0.") + i, n = P.noms[a], lab = z ? (k === "e" ? M.NOMS_ZELIO[i] : "Q" + (i + 1)) : i;
      h += `<i class="ledh" data-k="${i}" title="${a}${z ? " (" + lab + ")" : ""}${n ? " · " + esc(n) : ""}">${lab}${n ? `<small>${esc(n.slice(0, 6))}</small>` : ""}</i>`;
    }
    return h;
  }
  function cartesSim() {
    const ordre = { automate: 0, variateur: 1, demarreur: 2, potentiometre: 3, regulateur: 4, bruleur: 5, afficheur: 6 };
    const L = schema.pieces.filter((pc) => ELEC.test(pc.type) && pc.ref).sort((a, b) => ordre[a.type] - ordre[b.type] || a.ref.localeCompare(b.ref, "fr", { numeric: true }));
    if (!L.length) return cartesPO();
    const genre = new Set(L.map((pc) => pc.type));
    let h = `<h3>${genre.has("afficheur") || genre.has("bruleur") ? (genre.has("automate") || genre.has("variateur") ? "Automates, variateurs, afficheurs" : genre.has("afficheur") ? "Brûleurs et afficheurs" : "Brûleurs") : genre.has("regulateur") ? "Automates, variateurs, régulateurs" : genre.has("demarreur") ? "Automates, variateurs, démarreurs" : "Automates et variateurs"}</h3><div class="cmd-l" id="sm-elec">`;
    const vus = new Set();
    for (const pc of L) {
      if (vus.has(pc.ref)) continue; vus.add(pc.ref);
      const r = esc(pc.ref);
      if (pc.type === "automate") h += `<div class="cmd crt" data-ref="${r}" data-type="automate"><div><b>${r}</b><small>automate · ${({ grafcet: "GRAFCET", fbd: "logigramme", st: "texte structuré" })[SA.validerProg(pc.prog).lang] || "Ladder"}</small><span class="etat"></span></div><div class="bt"><button type="button" data-e="run">STOP</button><button type="button" data-e="voir">Programme</button></div>${SA.validerProg(pc.prog).afficheur ? `<div class="ecran-z" title="L'afficheur du module logique">·</div>` : ""}<div class="io"><div class="io-l"><span>Entrées</span>${leds(pc, "e")}</div><div class="io-l s"><span>Sorties</span>${leds(pc, "s")}</div><p class="io-x"></p></div></div>`;
      else if (pc.type === "variateur") h += `<div class="cmd crt" data-ref="${r}" data-type="variateur"><div><b>${r}</b><small>variateur</small><span class="etat"></span></div><div class="bt"><span class="ecran-v">rdY</span></div><p class="io-x"></p>${M.parametres(pc).ref === "molette" ? `<label class="curseur">Molette du variateur <input type="range" min="0" max="100" step="1" data-e="molette"><output></output></label>` : ""}${M.parametres(pc).ref === "pid" ? carteePID(pc) : ""}</div>`;
      else if (pc.type === "demarreur") h += `<div class="cmd crt" data-ref="${r}" data-type="demarreur"><div><b>${r}</b><small>démarreur progressif</small><span class="etat"></span></div><div class="bt"><span class="ecran-v">rdY</span></div><p class="io-x"></p></div>`;
      else if (pc.type === "regulateur") h += `<div class="cmd crt" data-ref="${r}" data-type="regulateur"><div><b>${r}</b><small>régulateur PID</small><span class="etat"></span></div><div class="bt"><span class="ecran-v">·</span></div><p class="io-x"></p>${carteReg(pc)}</div>`;
      else if (pc.type === "afficheur") { const P = M.parametres(pc); h += `<div class="cmd crt" data-ref="${r}" data-type="afficheur"><div><b>${r}</b><small>afficheur · ${P.entree === "pt100" ? "PT100" : `${nf(Number(P.min) || 0)} à ${nf(Number(P.max) || 0)} ${esc(P.unite || "")}`}</small><span class="etat"></span></div><div class="bt"><span class="ecran-v">·</span></div><p class="io-x"></p></div>`; }
      else if (pc.type === "bruleur") h += `<div class="cmd crt" data-ref="${r}" data-type="bruleur"><div><b>${r}</b><small>brûleur</small><span class="etat"></span></div><div class="bt"><button type="button" data-e="panne" class="rouge" title="Une panne : la flamme s'éteint toute seule ; la boîte de contrôle met le brûleur en sécurité">Perte de flamme</button><button type="button" data-e="rearmer" title="Le bouton de réarmement du brûleur">Réarmer</button></div><p class="io-x"></p></div>`;
      else h += `<div class="cmd crt" data-ref="${r}" data-type="potentiometre"><div><b>${r}</b><small>potentiomètre</small><span class="etat"></span></div><label class="curseur">Position du curseur <input type="range" min="0" max="100" step="1" data-e="pos"><output></output></label></div>`;
    }
    return h + `</div>` + cartesPO();
  }
  // le régulateur de température : consigne et réglages, changés pendant la simulation (ils restent dans le schéma)
  function carteReg(pc) {
    const P = M.parametres(pc), ch = (k, lib, pas) => `<label>${lib}<input type="number" data-pid="${k}" value="${esc(P[k])}" min="0" max="1500" step="${pas}" inputmode="decimal"></label>`;
    return `<div class="pid-r">${modePID(P, "Sortie en manuel (%)")}<div class="pid-g">${ch("sp", "Consigne (°C)", 1)}${ch("xp", "Xp (°C)", 1)}${ch("ti", "Ti (s)", 1)}${ch("td", "Td (s)", 0.5)}</div></div>`;
  }
  // automatique ou manuel (boucle ouverte : la sortie est imposée), et la sortie en manuel
  function modePID(P, lib) {
    const manu = P.mode === "manu";
    return `<div class="pid-m"><span class="seg" role="group" aria-label="Mode de la régulation"><button type="button" data-e="auto" aria-pressed="${!manu}">Auto</button><button type="button" data-e="manu" aria-pressed="${manu}">Manuel</button></span>`
      + `<label>${lib}<input type="number" data-pid="man" value="${esc(P.man)}" min="0" max="100" step="5" inputmode="decimal"></label>`
      + `<button type="button" class="pa-lien" data-e="aidepid" title="Ce que font P, I et D, en images">Le PID en images</button></div>`;
  }
  // la régulation PID d'un variateur : consigne et gains, réglables pendant la simulation (ils restent dans le schéma)
  function carteePID(pc) {
    const P = M.parametres(pc), ch = (k, lib, pas) => `<label>${lib}<input type="number" data-pid="${k}" value="${esc(P[k])}" min="0" max="100" step="${pas}" inputmode="decimal"></label>`;
    return `<div class="pid-r"><p class="io-pid"></p>${modePID(P, "Vitesse en manuel (%)")}<div class="pid-g">${ch("rpi", "Consigne (%)", 1)}${ch("rpg", "P", 0.1)}${ch("rig", "I (1/s)", 0.1)}${ch("rdg", "D (s)", 0.05)}</div></div>`;
  }
  /* parties opératives : où est le chariot, combien d'eau dans la cuve ; la consommation d'eau se règle ici */
  function cartesPO() {
    const L = schema.pieces.filter((pc) => PO.test(pc.type) && pc.ref);
    if (!L.length) return "";
    let h = `<h3>Parties opératives</h3><div class="cmd-l" id="sm-po">`;
    const vus = new Set();
    for (const pc of L) {
      if (vus.has(pc.ref)) continue; vus.add(pc.ref);
      const r = esc(pc.ref), P = M.parametres(pc), ch = pc.type === "chariot", ta = pc.type === "tapis" || pc.type === "tri";
      const ba = pc.type === "barriere", mc = pc.type === "montecharge", st = pc.type === "station", eau = pc.type === "cuve" || st;
      const sous = st || pc.type === "spbe" ? "station · pompes " + ([P.pompe1, P.pompe2, P.pompe3].filter(Boolean).join(", ") || "?")
        : pc.type === "four" ? "four · résistance " + (P.chauffage || "?") + " · sonde " + (P.sonde || "?")
        : pc.type === "chaudiere" ? "chaudière · brûleur " + (P.bruleur || "?") + " · pompe " + (P.pompe || "?")
        : pc.type === "injection" ? "injection · compteur " + (P.compteur || "?") + " · pompe doseuse " + (P.pompe || "?")
        : pc.type === "silo" ? "silo · vis " + (P.vis || "?") + " · vanne " + (P.vanne || "?")
        : pc.type === "salle" ? "salle · extraction " + (P.extraction || "?") + " · soufflage " + (P.soufflage || "?") + " · sonde " + (P.transmetteur || "?")
        : pc.type === "harmotris" ? "banc · lampes " + (P.halogenes || "?") + " · ventilation " + (P.ventilateurs || "?") + " · neutre " + (P.neutre || "?")
        : (ch ? "chariot · moteur " : pc.type === "tri" ? "tri · moteur " : ta ? "tapis · moteur " : ba ? "barrière · moteur " : mc ? "monte-charge · moteur " : pc.type === "surpresseur" ? "surpresseur · pompe " : "cuve · pompe ") + (P.moteur || "?") + (pc.type === "tri" ? " · vérin " + (P.verin || "?") : "");
      h += `<div class="cmd crt" data-ref="${r}" data-type="${pc.type}"><div><b>${r}</b><small>${esc(sous)}</small><span class="etat"></span></div>`
        + (pc.type === "tri" ? `<div class="bt"><button type="button" data-e="coincer" title="Simuler une panne : la tige du vérin reste où elle est">Bloquer la tige</button></div>` : "")
        + (ba ? `<div class="bt"><button type="button" data-e="voiture" title="Une voiture arrive sur la voie, devant la barrière">Une voiture arrive</button></div>` : "")
        + (mc ? `<div class="bt"><button type="button" data-e="porte" title="${String(P.porte1 || P.porte2 || "").trim() ? "Ouvrir ou fermer la porte palière de l'étage où est la cabine (elle ne s'ouvre que si la cabine est en face)" : "Ouvrir ou fermer la porte de la cabine"}">Ouvrir la porte</button>${String(P.porte1 || P.porte2 || "").trim()
          ? `<button type="button" data-e="volant" data-v="1" title="À la main : frein desserré par sa manette, un cran de volant (2 % de la course) vers le haut">Volant ▲</button><button type="button" data-e="volant" data-v="-1" title="À la main : un cran de volant vers le bas">Volant ▼</button>${String(P.machinerie || "").trim() ? `<button type="button" data-e="machinerie" title="La porte battante de la machinerie : son contact coupe la ligne de sécurité">Porte machinerie</button>` : ""}` : ""}</div>` : "")
        + (pc.type === "four" ? `<div class="bt"><button type="button" data-e="porte" title="Ouvrir ou fermer la porte du four">Ouvrir la porte</button></div>` : "")
        + (pc.type === "spbe" ? `<div class="bt">${["v1", "v2", "v3"].map((v, i) => `<button type="button" data-e="vanne" data-v="${v}" title="${i < 2 ? "Une vanne de consommation sous le réservoir : l'eau des abonnés retourne au puits" : "La vanne de vidange du bassin de reprise : l'eau retourne au puits"}">Ouvrir V${i + 1}</button>`).join("")}</div>`
          + `<div class="bt"><button type="button" data-e="remplir" title="Toute l'eau retourne au puits : le bassin et le réservoir sont vides">Tout au puits</button>${doc.type === "depannage" ? "" : `<button type="button" data-e="clapet" class="rouge" title="Simuler une panne : le clapet anti-siphonnage C4 ne tient plus">Panne du clapet C4</button>`}</div>` : "")
        + (pc.type === "salle" ? `<div class="bt"><button type="button" data-e="public" data-v="200" title="Une salle pleine : 200 spectateurs (de la chaleur)">Salle pleine</button><button type="button" data-e="public" data-v="100" title="La moitié des places">À moitié</button><button type="button" data-e="public" data-v="0" title="Tout le monde sort">Salle vide</button><button type="button" data-e="mode" title="La touche du pupitre : la simulation du spectacle (%MW204 = 1), ou le retour au mode manuel">Spectacle</button></div>`
          + `<label class="curseur">Dehors (°C) <input type="range" min="-5" max="35" step="1" data-e="exterieur"><output></output></label>`
          + `<div class="pid-r"><p class="io-pid">Pupitre opérateur (Magelis) : ce qu'il écrit dans l'automate</p><div class="pid-g"><label>Consigne (°C)<input type="number" data-sal="consigne" min="5" max="40" step="1" inputmode="decimal"></label><label>Écart PV ↔ GV (°C)<input type="number" data-sal="ecart" min="0" max="20" step="0.1" inputmode="decimal"></label><label>Hystérésis (°C)<input type="number" data-sal="hyst" min="0" max="10" step="0.1" inputmode="decimal"></label></div></div>` : "")
        + (pc.type === "harmotris" ? `<div class="bt"><button type="button" data-e="porte" title="Ouvrir ou fermer la porte du coffret : son contact de sécurité ouvre la chaîne de KA0">Ouvrir la porte</button><button type="button" data-e="analyse" title="L'analyseur de réseau sur le point de mesure du neutre (U1/I1)">Analyseur à ${esc(P.neutre || "?")}</button></div>` : "")
        + (pc.type === "chaudiere" ? `<div class="bt"><button type="button" data-e="purge" title="La vanne de purge, au bas de la chaudière : le niveau d'eau baisse vite (c'est ainsi qu'on essaie les sécurités de niveau)">Ouvrir la purge</button></div>` : "")
        + (ta ? "" : `<div class="po-jauge${ch || mc ? " ch" : ""}"><i></i></div>`) + `<p class="io-x"></p>` + (pc.type === "four" || pc.type === "surpresseur" || pc.type === "cuve" ? `<p class="io-perf" aria-live="polite"></p>` : "")
        + (eau ? `<label class="curseur">Eau consommée (sortie) <input type="range" min="0" max="100" step="5" data-e="conso"><output></output></label>` : "")
        + (pc.type === "surpresseur" ? `<label class="curseur">Robinets ouverts <input type="range" min="0" max="100" step="5" data-e="conso"><output></output></label>` : "")
        + (pc.type === "chaudiere" ? `<label class="curseur">Vapeur demandée par l'usine <input type="range" min="0" max="100" step="5" data-e="conso"><output></output></label>` : "")
        + (pc.type === "silo" ? `<div class="bt"><button type="button" data-e="remorque" title="Une remorque vide arrive sous la vanne, ou repart avec sa charge">Une remorque arrive</button><button type="button" data-e="remplir" title="Le silo est rempli de drêche">Remplir le silo</button></div>` : "")
        + (pc.type === "injection" ? `<div class="bt"><button type="button" data-e="bidon" data-v="100" title="Un bidon neuf : 20 litres de produit">Bidon plein</button><button type="button" data-e="bidon" data-v="6" title="Il ne reste presque plus de produit : l'interrupteur de niveau du bidon doit le signaler">Bidon presque vide</button><button type="button" data-e="mesurer" title="Le dosage se mesure à partir de maintenant">Mesurer</button></div><label class="curseur">Débit d'eau <input type="range" min="0" max="30" step="1" data-e="debit"><output></output></label>` : "") + `</div>`;
    }
    return h + `</div>`;
  }
  // les performances de la dernière réponse d'une régulation (le moteur les calcule) : un titre, puis les mesures
  function textePerf(f) {
    if (!f) return "";
    const u = f.unite || "", val = (v, c) => (u === "bar" ? SY.frBar(v) : c ? nf(Math.round(v)) : nf(Math.round(v * 10) / 10)) + " " + u;
    const duree = (ms) => (ms < 10000 ? nf(Math.round(ms / 100) / 10) : nf(Math.round(ms / 1000))) + " s";
    if (f.sorte === "bo") {   // manuel : la réponse en boucle ouverte, et le modèle de Broïda
      const tete = `Boucle ouverte (manuel) : sortie ${nf(Math.round(f.u0))} → ${nf(Math.round(f.u1))} %`;
      if (!f.fini) return `<span class="pf-t">${esc(tete)}</span> ${esc("mesures quand la courbe sera stable…")}`;
      if (f.sans) return `<span class="pf-t">${esc(tete.replace(/ : sortie .*/, ` : sortie ${nf(Math.round(f.u1))} %`))}</span> ${esc("change la sortie en manuel pour mesurer la réponse")}`;
      const kk = Math.abs(f.K) >= 10 ? nf(Math.round(f.K)) : Math.abs(f.K) >= 1 ? nf(Math.round(f.K * 100) / 100) : nf(Math.round(f.K * 1000) / 1000);
      return `<span class="pf-t">${esc(tete)}</span> ${esc([`de ${val(f.y0)} à ${val(f.yInf)}`, `K = ${kk} ${u}/%`, f.tau != null ? `Broïda : t28 = ${duree(f.t28)}, t40 = ${duree(f.t40)}, τ = ${duree(f.tau)}, T = ${duree(f.T)}` : ""].filter(Boolean).join(" · "))}`;
    }
    const ech = f.sorte === "echelon", tete = ech ? `Échelon ${val(f.y0, true).replace(" " + u, "")} → ${val(f.c, true)}` : `Perturbation (consigne ${val(f.c, true)})`;
    let d;
    if (!f.fini) d = f.arret != null ? "régulation arrêtée avant d'être stable" : "mesures quand la courbe sera stable…";
    else if (f.sans) d = `pas de variation à mesurer · erreur statique ${val(Math.abs(f.eps))}`;
    else d = [ech ? (f.dep < 0.5 ? "pas de dépassement" : `dépassement ${nf(Math.round(f.dep * (f.dep < 10 ? 10 : 1)) / (f.dep < 10 ? 10 : 1))} %`) : `écart maximal ${val(Math.abs(f.ecart))}`,
      `${ech ? "temps de réponse à 5 %" : "temps de retour"} ${duree(f.tr)}`, `erreur statique ${val(Math.abs(f.eps))}`].join(" · ");
    return `<span class="pf-t">${esc(tete)}</span> ${esc(d)}`;
  }
  function majCartesPO() {
    const z = $("sm-po"); if (!z || !simE) return;
    for (const row of z.querySelectorAll(".cmd")) {
      const A = simE.appareils[row.dataset.ref]; if (!A) continue;
      const pf = row.querySelector(".io-perf"); if (pf) { const t = textePerf(A.perf); if (pf.innerHTML !== t) pf.innerHTML = t; }
      const et = row.querySelector(".etat"), j = row.querySelector(".po-jauge i"), x = row.querySelector(".io-x");
      const capt = (r, on, nom) => (r ? `${r} (${nom}) : ${on ? (A.sorte === "cuve" ? "dans l'eau" : "actionné") : (A.sorte === "cuve" ? "hors de l'eau" : "repos")}` : "");
      if (A.sorte === "tri") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "tri"), P = M.parametres(pc), e = simE.pieces[pc.id] || {};
        const roule = Math.abs(A.vit || 0) * 1000 > 0.02, r = A.r || 0;
        et.textContent = (roule ? "le tapis avance" : "arrêté") + (A.coince ? " · tige bloquée !" : "") + (A.cote ? ` · ${A.cote} à côté !` : ""); et.className = "etat " + (A.cote || A.coince ? "ko" : "ok");
        const bc = row.querySelector('[data-e="coincer"]'); if (bc) { bc.textContent = A.coince ? "Débloquer la tige" : "Bloquer la tige"; bc.classList.toggle("rouge", !A.coince); }
        x.textContent = [`volet ${r <= 0.02 ? "vers le bac 1" : r >= 0.98 ? "vers le bac 2" : A.coince ? "coincé entre les deux" : "en mouvement"}`, `bac 1 : ${A.bac1 || 0}`, `bac 2 : ${A.bac2 || 0}`,
          P.capteur ? `${P.capteur} : ${e.cc ? "une caisse devant" : "rien devant"}` : "", capt(P.rentre, e.cr, "vérin rentré"), capt(P.sorti, e.cs, "vérin sorti"), e.reste >= 0 ? `${e.reste} dans le magasin` : ""].filter(Boolean).join(" · ");
        continue;
      }
      if (A.sorte === "tapis") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "tapis"), P = M.parametres(pc), e = simE.pieces[pc.id] || {};
        const roule = Math.abs(A.vit || 0) * 1000 > 0.02, n = A.vues || 0;
        et.textContent = roule ? "le tapis avance" : "arrêté"; et.className = "etat ok";
        x.textContent = [P.capteur ? `${P.capteur} : ${e.cc ? "une caisse devant" : "rien devant"}` : "", `${n} caisse${n > 1 ? "s" : ""} passée${n > 1 ? "s" : ""} devant le capteur`, `${A.bac || 0} dans le bac`, e.reste >= 0 ? `${e.reste} dans le magasin` : ""].filter(Boolean).join(" · ");
        continue;
      }
      if (A.sorte === "barriere") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "barriere"), P = M.parametres(pc), e = simE.pieces[pc.id] || {}, p = A.pos || 0, n = A.passees || 0, nv = A.voitures || 0;
        et.textContent = A.surVoiture ? "la lisse touche une voiture !" : A.butee ? `en butée ${A.butee > 0 ? "en haut" : "en bas"} !` : p >= 0.95 ? "levée" : p <= 0.05 ? "baissée" : `lisse à ${Math.round(p * 100)} %`;
        et.className = "etat " + (A.surVoiture || A.butee ? "ko" : "ok");
        if (j) j.style.width = (p * 100).toFixed(1) + "%";
        const bv = row.querySelector('[data-e="voiture"]'); if (bv) bv.disabled = nv >= 5;
        x.textContent = [capt(P.haut, e.ch, "levée"), capt(P.bas, e.cb, "baissée"), P.amont ? `${P.amont} (boucle amont) : ${e.ca ? "une voiture" : "libre"}` : "", P.aval ? `${P.aval} (boucle aval) : ${e.cv ? "une voiture" : "libre"}` : "",
          `${n} voiture${n > 1 ? "s" : ""} passée${n > 1 ? "s" : ""}`, nv ? `${nv} sur la voie` : "", A.chocs ? `choc${A.chocs > 1 ? "s" : ""} : ${A.chocs}` : ""].filter(Boolean).join(" · ");
        continue;
      }
      if (A.sorte === "montecharge") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "montecharge"), P = M.parametres(pc), e = simE.pieces[pc.id] || {}, p = A.pos || 0;
        const mot = simE.appareils[P.moteur], va = mot && mot.variateur ? simE.appareils[mot.variateur] : null;
        et.textContent = A.danger ? "bouge porte ouverte !" : A.glisse ? "glisse vers le bas !" : A.contreFrein ? "le treuil force contre le frein !" : A.butee ? `en butée ${A.butee > 0 ? "en haut" : "en bas"} !` : p >= 0.95 ? "en haut (étage 2)" : p <= 0.05 ? "en bas (étage 1)" : `entre les deux (${Math.round(p * 100)} %)`;
        et.className = "etat " + (A.danger || A.butee || A.glisse || A.contreFrein ? "ko" : "ok");
        if (j) j.style.left = (p * 100).toFixed(1) + "%";
        const bp = row.querySelector('[data-e="porte"]'); if (bp) { bp.textContent = A.porte ? "Ouvrir la porte" : "Fermer la porte"; bp.classList.toggle("rouge", !A.porte); }
        if (A.labo) {   // le monte-charge du labo : en face d'un étage (à 3 % près), les deux portes, la machinerie, les surcourses
          const face = Math.abs(p) <= 0.03 ? 1 : Math.abs(p - 1) <= 0.03 ? 2 : 0, arretee = Math.abs(A.vit || 0) * 1000 < 1e-4, kk = p < 0.5 ? 1 : 2, ec = p - (kk - 1);
          const aCote = arretee && !face && (p < 0.2 || p > 0.8), ko = A.danger || A.butee || A.glisse || A.contreFrein || A.surcourse || aCote;   // arrêtée à côté d'une porte
          et.textContent = A.danger ? "bouge porte ouverte !" : A.surcourse ? `en surcourse ${A.surcourse > 0 ? "en haut" : "en bas"} !` : A.contreFrein ? "le treuil force contre le frein !" : A.butee ? `en butée ${A.butee > 0 ? "en haut" : "en bas"} !`
            : face ? `en face de l'étage ${face}` : aCote ? `${Math.round(Math.abs(ec) * 100)} % ${ec > 0 ? "au-dessus" : "au-dessous"} de l'étage ${kk} : portes verrouillées` : `à ${Math.round(p * 100)} % de la course`;
          et.className = "etat " + (ko ? "ko" : "ok");
          if (j) j.style.left = (Math.max(0, Math.min(1, p)) * 100).toFixed(1) + "%";
          if (bp) bp.textContent = A.porteOuverte ? `Fermer la porte ${A.porteOuverte}` : "Ouvrir la porte";
          const bm = row.querySelector('[data-e="machinerie"]'); if (bm) { bm.textContent = A.machOuverte ? "Fermer la machinerie" : "Porte machinerie"; bm.classList.toggle("rouge", !!A.machOuverte); }
          x.textContent = [A.porteOuverte ? `porte de l'étage ${A.porteOuverte} ouverte` : "portes fermées", capt(P.porte1, e.cp1, "porte 1 fermée"), capt(P.porte2, e.cp2, "porte 2 fermée"), capt(P.verrou1, e.cv1, "cabine en face de la porte 1"),
            capt(P.bas, e.cb, "étage 1"), capt(P.haut, e.ch, "étage 2"), capt(P.surbas, e.csb, "surcourse bas"), capt(P.surhaut, e.csh, "surcourse haut"), capt(P.machinerie, e.cm, "porte machinerie ouverte"),
            va && Math.abs(va.fs || 0) > 0.05 ? `${nf(Math.round(Math.abs(va.fs) * 10) / 10)} Hz` : "", e.frein ? `frein ${e.frein === "serre" ? "serré" : "desserré"}` : "", A.surcourses ? `surcourses : ${A.surcourses}` : ""].filter(Boolean).join(" · ");
          continue;
        }
        x.textContent = [A.porte ? "porte fermée" : "porte ouverte", capt(P.porte, e.cp, "porte fermée"), capt(P.bas, e.cb, "en bas"), capt(P.ralbas, e.crb, "ralentir en bas"), capt(P.ralhaut, e.crh, "ralentir en haut"), capt(P.haut, e.ch, "en haut"),
          va && Math.abs(va.fs || 0) > 0.05 ? `${nf(Math.round(Math.abs(va.fs) * 10) / 10)} Hz` : "", A.brusques ? `arrivées trop vite : ${A.brusques}` : "",
          e.frein ? `frein ${e.frein === "serre" ? "serré" : "desserré"}` : "", A.glissades ? `glissades : ${A.glissades}` : ""].filter(Boolean).join(" · ");
        continue;
      }
      if (A.sorte === "four") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "four"), P = M.parametres(pc), tm = Math.max(30, Number(P.tmax) || 300), tp = A.temp || 0;
        et.textContent = `${Math.round(tp)} °C` + (A.porte ? " · porte ouverte" : ""); et.className = "etat " + (A.porte ? "ko" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, (tp / tm) * 100)).toFixed(1) + "%";
        x.textContent = [A.chauffe ? `${P.chauffage} chauffe` : `${P.chauffage || "la résistance"} ne chauffe pas`, A.pic > tp + 0.5 ? `plus haut : ${Math.round(A.pic)} °C` : ""].filter(Boolean).join(" · ");
        const bp = row.querySelector('[data-e="porte"]'); if (bp) { bp.textContent = A.porte ? "Fermer la porte" : "Ouvrir la porte"; bp.classList.toggle("rouge", !!A.porte); }
        continue;
      }
      if (A.sorte === "salle") {   // la salle : sa température, ce que l'automate lit, l'extraction, le chauffage ; le pupitre opérateur
        const NV = { arret: "extraction arrêtée", pv: "extraction en petite vitesse", gv: "extraction en grande vitesse" }, fT = (v) => (v == null ? "—" : nf(Math.round(v * 10) / 10) + " °C");
        et.textContent = `${fT(A.temp)} dans la salle · ${NV[A.vitesse] || ""}` + (A.sansAir ? " · résistances sans air !" : ""); et.className = "etat " + (A.sansAir ? "ko" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, ((A.temp || 0) / 40) * 100)).toFixed(1) + "%";
        const MSG3 = ["Préparation du spectacle", "Allumage de la salle", "Bande-annonce", "Début du spectacle", "Spectacle", "Entracte", "Fin du spectacle", "Hors spectacle"];
        x.textContent = [A.mode === 1 ? `simulation du spectacle : « ${MSG3[A.message] || "…"} »` : "", `le pupitre affiche ${fT(A.tLue)}`, A.chauffe > 0 ? "le chauffage chauffe" : "chauffage coupé", A.souffle ? "le soufflage tourne" : "soufflage arrêté",
          A.lux != null ? `${Math.round(A.lux)} lux` : "", `${A.public || 0} spectateurs`, `dehors ${fT(A.ext)}`].filter(Boolean).join(" · ");
        const bm = row.querySelector('[data-e="mode"]'); if (bm) { bm.textContent = A.mode === 1 ? "Mode manuel" : "Spectacle"; bm.setAttribute("aria-pressed", A.mode === 1 ? "true" : "false"); }
        const r = row.querySelector('[data-e="exterieur"]'); if (r && document.activeElement !== r) { r.value = Math.round(A.ext || 0); const o = r.parentElement.querySelector("output"); if (o) o.textContent = Math.round(A.ext || 0) + " °C"; }
        for (const i of row.querySelectorAll("input[data-sal]")) if (document.activeElement !== i && A[i.dataset.sal] != null && Number(i.value) !== Number(A[i.dataset.sal])) i.value = String(A[i.dataset.sal]);   // un champ nombre : le point décimal (le navigateur l'affiche à sa façon)
        for (const b of row.querySelectorAll('[data-e="public"]')) b.setAttribute("aria-pressed", Number(b.dataset.v) === (A.public || 0) ? "true" : "false");
        continue;
      }
      if (A.sorte === "harmotris") {   // le banc : la température du coffret, le thermostat, la ventilation, l'afficheur du neutre, la porte
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "harmotris"), e = (pc && simE.pieces[pc.id]) || {}, th = (e.th || [])[0], fT = (v) => (v == null ? "—" : nf(Math.round(v * 10) / 10) + " °C");
        et.textContent = `${fT(A.temp)} dans le coffret` + (A.porte ? " · porte ouverte" : "") + (th && th.on ? ` · ${th.ref} a coupé` : "");
        et.className = "etat " + (A.porte || (th && th.on) || A.temp >= 55 ? "ko" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, ((A.temp || 0) / 80) * 100)).toFixed(1) + "%";
        const nv = (e.vents || []).length;
        x.textContent = [`les lampes chauffent : ${Math.round(A.chaleur || 0)} W`, `${A.ventiles || 0} ventilateur${(A.ventiles || 0) > 1 ? "s" : ""} sur ${nv} en marche`, th ? `${th.ref} coupe à ${th.seuil} °C` : "",
          `neutre ${e.mesN || ""} : ${nf(Math.round((A.iN || 0) * 100) / 100, 2)} A, ${fT(A.tN)}`].filter(Boolean).join(" · ");
        const bp = row.querySelector('[data-e="porte"]'); if (bp) { bp.textContent = A.porte ? "Fermer la porte" : "Ouvrir la porte"; bp.classList.toggle("rouge", !!A.porte); }
        continue;
      }
      if (A.sorte === "spbe") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "spbe"), e = simE.pieces[pc.id] || {}, P = A.pompes || [], sec = (A.aSec || []).some(Boolean);
        et.textContent = `bassin ${Math.round(A.bassin || 0)} % · réservoir ${Math.round(A.reservoir || 0)} % · puits ${Math.round(A.puits || 0)} %` + (A.debords ? " · le bassin a débordé !" : sec ? " · une pompe tourne à sec !" : e.envers ? " · une pompe tourne à l'envers !" : "");
        et.className = "etat " + (A.debords || sec || e.envers ? "ko" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, A.reservoir || 0)).toFixed(1) + "%";
        const elec = (e.rm4 || []).map((r) => `${r.ref} ${r.elec === "bb" ? "NBB" : r.elec === "bh" ? "NBH" : r.elec === "rb" ? "NRB" : r.elec === "ri" ? "NRI" : "NRH"} : ${r.dans ? "dans l'eau" : "à l'air"}${r.rel ? ", relais collé" : ""}`);
        x.textContent = [["P1", 0], ["P2", 1], ["P3", 2]].map(([n, k]) => `${n} ${P[k] ? "pompe" : "arrêtée"}`).concat(["v1", "v2", "v3"].map((v, i) => `V${i + 1} ${A[v] ? "ouverte" : "fermée"}`)).concat(A.fuite && doc.type !== "depannage" ? ["clapet C4 en panne"] : []).concat(elec).join(" · ");
        for (const b of row.querySelectorAll('[data-e="vanne"]')) { const o = !!A[b.dataset.v]; b.textContent = (o ? "Fermer " : "Ouvrir ") + b.dataset.v.toUpperCase(); b.setAttribute("aria-pressed", o ? "true" : "false"); }
        const bc = row.querySelector('[data-e="clapet"]'); if (bc) { bc.textContent = A.fuite ? "Réparer le clapet C4" : "Panne du clapet C4"; bc.classList.toggle("rouge", !A.fuite); }
        continue;
      }
      if (A.sorte === "silo") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "silo"), e = simE.pieces[pc.id] || {}, r = A.r || 0;
        const ko = !!A.force || (A.parTerre || 0) > 0.5;
        et.textContent = `silo ${Math.round((A.niv || 0) * 100)} % · ` + (A.remorque ? `remorque ${Math.round(A.chargeKg || 0)} kg` : "pas de remorque") + (A.force ? " · la vis force !" : (A.parTerre || 0) > 0.5 ? ` · ${Math.round(A.parTerre)} kg par terre !` : "");
        et.className = "etat " + (ko ? "ko" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, ((A.chargeKg || 0) / 2000) * 100)).toFixed(1) + "%";
        x.textContent = [`vanne ${r <= 0.04 ? "fermée" : r >= 0.96 ? "ouverte" : "en mouvement"}`, `vis : ${A.force ? "force (bourrage)" : e.tourne ? "tourne" : "arrêtée"}`, `${A.tours || 0} tours`, A.charges ? `${A.charges} remorque${A.charges > 1 ? "s" : ""} parties` : ""].filter(Boolean).join(" · ");
        const br = row.querySelector('[data-e="remorque"]'); if (br) br.textContent = A.remorque ? "La remorque repart" : "Une remorque arrive";
        continue;
      }
      if (A.sorte === "injection") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "injection"), e = simE.pieces[pc.id] || {}, cible = Number(M.parametres(pc).cible) || 0;
        const dz = A.dosage, ecart = dz != null && cible > 0 ? Math.abs(dz - cible) / cible : 0, ko = !!A.sec || A.bidon <= 0;
        const tot = dz != null && (A.mesure || 0) < 0.1;   // moins de 100 L depuis « Mesurer » : trop peu d'impulsions pour juger
        et.textContent = `dosage ${dz == null ? "—" : nf(Math.round(dz * 10) / 10) + " mL/m³"} (cible ${nf(cible)})` + (ko ? " · bidon vide !" : tot ? " · mesure en cours…" : dz != null && ecart > 0.1 ? " · hors de la cible" : "");
        et.className = "etat " + (ko || (!tot && dz != null && ecart > 0.1) ? "ko" : tot ? "" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, A.bidon || 0)).toFixed(1) + "%";
        x.textContent = [`bidon ${Math.round(A.bidon || 0)} %`, `eau ${nf(Math.round((A.vol || 0) * 1000) / 1000)} m³`, `produit ${nf(Math.round((A.prod || 0) * 10) / 10)} mL`, `${A.imp || 0} impulsion${(A.imp || 0) > 1 ? "s" : ""}`, e.pd ? `pompe ${e.pd} : ${e.coups || 0} coup${(e.coups || 0) > 1 ? "s" : ""}` : "pas de pompe doseuse"].join(" · ");
        const i = row.querySelector('input[data-e="debit"]'); if (i && document.activeElement !== i) { i.value = Math.round(A.debit || 0); i.parentElement.querySelector("output").textContent = i.value + " m³/h"; }
        continue;
      }
      if (A.sorte === "chaudiere") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "chaudiere"), P = M.parametres(pc), e = simE.pieces[pc.id] || {}, ps = Math.max(0.5, Number(P.soupape) || 10), pr = A.pres || 0;
        const ko = A.asec || A.soupape || A.noye || e.brDefaut;
        et.textContent = `${SY.frBar(pr)} bar · ${Math.round(A.temp || 0)} °C · niveau ${Math.round((A.niv || 0) * 100)} %` + (A.asec ? " · chauffe sans eau !" : A.soupape ? " · la soupape souffle !" : A.noye ? " · trop pleine !" : "");
        et.className = "etat " + (ko ? "ko" : "ok");
        if (j) j.style.width = Math.max(0, Math.min(100, (pr / ps) * 100)).toFixed(1) + "%";
        x.textContent = [P.bruleur ? `${P.bruleur} : ${e.brDefaut ? "en sécurité (défaut)" : e.flamme ? "flamme" : e.prevent ? "prébalayage" : "éteint"}` : "pas de brûleur",
          P.pompe ? `pompe ${P.pompe} : ${e.pompe ? "remplit" : "à l'arrêt"}` : "", A.purge ? "purge ouverte" : "", `soupape à ${nf(ps)} bar`, A.asecs ? `chauffée sans eau : ${A.asecs} fois` : "", A.soupapes ? `soupape ouverte : ${A.soupapes} fois` : ""].filter(Boolean).join(" · ");
        const bp = row.querySelector('[data-e="purge"]'); if (bp) { bp.textContent = A.purge ? "Fermer la purge" : "Ouvrir la purge"; bp.classList.toggle("rouge", !!A.purge); }
        const i = row.querySelector('input[data-e="conso"]'); if (i && document.activeElement !== i) { i.value = Math.round((A.conso || 0) * 100); i.parentElement.querySelector("output").textContent = i.value + " %"; }
        continue;
      }
      if (A.sorte === "surpresseur") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "surpresseur"), P = M.parametres(pc), pm = Math.max(1, Number(P.pmax) || 6), pr = A.pres || 0;
        const mot = simE.appareils[P.moteur], va = mot && mot.variateur ? simE.appareils[mot.variateur] : null, tr = simE.appareils[P.transmetteur];
        et.textContent = `${SY.frBar(pr)} bar` + (A.envers ? " · la pompe tourne à l'envers !" : ""); et.className = "etat " + (A.envers ? "ko" : "ok");
        if (j) j.style.width = ((pr / pm) * 100).toFixed(1) + "%";
        x.textContent = [(A.vitP || 0) > 0 ? `la pompe tourne${va ? ` à ${nf(Math.round(Math.abs(va.fs || 0) * 10) / 10)} Hz` : ""}` : "pompe à l'arrêt", tr ? `${P.transmetteur} : ${tr.alim ? SY.frBar(tr.mA) + " mA" : "pas de courant"}` : "",
          A.pic > 0 ? `plus haut : ${SY.frBar(A.pic)} bar` : ""].filter(Boolean).join(" · ");
        const i = row.querySelector('input[data-e="conso"]'); if (i && document.activeElement !== i) { i.value = Math.round((A.conso || 0) * 100); i.parentElement.querySelector("output").textContent = i.value + " %"; }
        continue;
      }
      if (A.sorte === "station") {
        const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "station"), P = M.parametres(pc), e = simE.pieces[pc.id] || {}, n = A.niv || 0, cn = e.cn || [];
        et.textContent = `niveau ${Math.round(n * 100)} %` + (A.deborde ? " · déborde !" : A.vide ? " · vide" : "");
        et.className = "etat " + (A.deborde || A.vide ? "ko" : "ok");
        if (j) j.style.width = (n * 100).toFixed(1) + "%";
        const en = (A.pompes || []).map((v, k) => (v ? "P" + (k + 1) : "")).filter(Boolean);
        const el = (r, k, nom) => (r ? `${r} (${nom}) : ${cn[k] ? "dans l'eau" : "hors de l'eau"}` : "");
        x.textContent = [en.length ? (en.length > 1 ? en.join(" + ") + " pompent" : en[0] + " pompe") : "aucune pompe ne pompe", el(P.tbas, 0, "très bas"), el(P.bas, 1, "bas"), el(P.haut, 2, "haut"), el(P.thaut, 3, "très haut")].filter(Boolean).join(" · ");
        const i = row.querySelector('input[data-e="conso"]'); if (i && document.activeElement !== i) { i.value = Math.round((A.conso || 0) * 100); i.parentElement.querySelector("output").textContent = i.value + " %"; }
        continue;
      }
      if (A.sorte === "chariot") {
        const p = A.pos || 0, P = M.parametres(schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "chariot") || { type: "chariot", p: {} });
        et.textContent = A.butee ? `en butée ${A.butee < 0 ? "à gauche" : "à droite"} !` : p <= 0.05 ? "à gauche" : p >= 0.95 ? "à droite" : `en route (${Math.round(p * 100)} %)`;
        et.className = "etat " + (A.butee ? "ko" : "ok");
        if (j) j.style.left = (p * 100).toFixed(1) + "%";
        const e = simE.pieces[schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "chariot").id] || {};
        x.textContent = [capt(P.gauche, e.cg, "gauche"), capt(P.droite, e.cd, "droite")].filter(Boolean).join(" · ");
      } else {
        const n = A.niv || 0, pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "cuve"), P = M.parametres(pc), e = simE.pieces[pc.id] || {};
        et.textContent = `niveau ${Math.round(n * 100)} %` + (A.deborde ? " · déborde !" : A.vide ? " · vide" : "");
        et.className = "etat " + (A.deborde || A.vide ? "ko" : "ok");
        if (j) j.style.width = (n * 100).toFixed(1) + "%";
        const trc = P.transmetteur ? simE.appareils[P.transmetteur] : null;
        x.textContent = [e.pompe ? "la pompe remplit" : "pompe à l'arrêt", capt(P.bas, e.cb, "niveau bas"), capt(P.haut, e.ch, "niveau haut"), trc ? `${P.transmetteur} : ${trc.alim ? SY.frBar(trc.mA) + " mA" : "pas de courant"}` : ""].filter(Boolean).join(" · ");
        const i = row.querySelector('input[data-e="conso"]'); if (i && document.activeElement !== i) { i.value = Math.round((A.conso || 0) * 100); i.parentElement.querySelector("output").textContent = i.value + " %"; }
      }
    }
  }
  function brancherCartes() {
    for (const z of [$("sm-elec"), $("sm-po")]) if (z) brancherZone(z);
  }
  function brancherZone(z) {
    z.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-e]"); if (!b || !sim) return;
      const ref = b.closest(".cmd").dataset.ref;
      if (b.dataset.e === "run") { sim.action(ref, "basculer"); majSim(true); }
      else if (b.dataset.e === "coincer") { const A = simE.appareils[ref]; sim.action(ref, "coincer", !(A && A.coince)); majSim(true); }
      else if (b.dataset.e === "voiture") { if (!sim.action(ref, "voiture")) bulle("Il y a déjà 5 voitures sur la voie.", 2500); majSim(true); }
      else if (b.dataset.e === "porte") { if (!sim.action(ref, "porte")) bulle("Les portes restent verrouillées : la cabine n'est en face d'aucune porte (ou elle bouge).", 3000); majSim(true); }
      else if (b.dataset.e === "volant") { const A = simE.appareils[ref] || {};
        if (!sim.action(ref, "volant", Number(b.dataset.v))) bulle(A.porteOuverte ? "Ferme d'abord la porte palière : on ne bouge jamais la cabine porte ouverte, même à la main." : "Pas pendant que le moteur tourne (ou la cabine est en butée).", 3000); majSim(true); }
      else if (b.dataset.e === "machinerie") { sim.action(ref, "machinerie"); majSim(true); }
      else if (b.dataset.e === "analyse") {   // le banc Harmotris : l'analyseur sur le point de mesure de son neutre
        const po = schema.pieces.find((q) => q.ref === ref && q.type === "harmotris"), r = po ? String(M.parametres(po).neutre || "").trim() : "", pm = r && schema.pieces.find((q) => q.ref === r && q.type === "mesure");
        if (pm) ouvrirAnalyseur(pm); else bulle(`Aucun point de mesure ${esc(r || "")} sur la feuille : clique sur un point de mesure (U1, I1…).`, 3000);
      }
      else if (b.dataset.e === "purge") { sim.action(ref, "purge"); majSim(true); }
      else if (b.dataset.e === "bidon") { sim.action(ref, "bidon", Number(b.dataset.v)); majSim(true); }
      else if (b.dataset.e === "remorque") { sim.action(ref, "remorque"); majSim(true); }
      else if (b.dataset.e === "remplir") { sim.action(ref, "remplir"); majSim(true); }
      else if (b.dataset.e === "vanne") { sim.action(ref, "vanne", b.dataset.v); majSim(true); }
      else if (b.dataset.e === "public") { sim.action(ref, "public", Number(b.dataset.v)); majSim(true); }
      else if (b.dataset.e === "mode") { if (!sim.action(ref, "mode")) bulle("Le pupitre ne répond pas : l'automate n'est pas en marche (mets l'installation en service).", 3000); majSim(true); }
      else if (b.dataset.e === "clapet") { const A = simE.appareils[ref]; sim.action(ref, "clapet", !(A && A.fuite)); majSim(true); }
      else if (b.dataset.e === "mesurer") { sim.action(ref, "mesurer"); bulle(`${esc(ref)} : le dosage se mesure à partir de maintenant.`, 2500); majSim(true); }
      else if (b.dataset.e === "panne") { if (!sim.action(ref, "panne")) bulle(`${esc(ref)} n'est pas en marche : pas de flamme à perdre.`, 2500); majSim(true); }
      else if (b.dataset.e === "rearmer") { sim.action(ref, "rearmer"); majSim(true); }
      else if (b.dataset.e === "aidepid") ouvrirAidePID();
      else if (b.dataset.e === "auto" || b.dataset.e === "manu") {   // automatique ou manuel : dans la simulation et dans le schéma
        sim.action(ref, "pid", { k: "mode", v: b.dataset.e });
        for (const q of schema.pieces) if (q.ref === ref && (q.type === "variateur" || q.type === "regulateur")) q.p = Object.assign({}, q.p, { mode: b.dataset.e });
        sauver(); majSim(true);
      }
      else if (b.dataset.e === "voir") { const pc = schema.pieces.find((q) => q.ref === ref && q.type === "automate"); if (pc) { if (PR.live.ref() === ref) PR.live.fermer(); else PR.live.ouvrir(pc, simE); } }
    });
    z.addEventListener("change", (e) => {   // la consigne ou un gain du PID, en marche : dans la simulation et dans le schéma
      const i = e.target;
      if (i.matches("input[data-sal]") && sim) {   // le pupitre de la salle : seulement dans la simulation (le schéma garde ses réglages)
        const ref = i.closest(".cmd").dataset.ref, x = Number(String(i.value).replace(",", "."));
        if (Number.isFinite(x)) sim.action(ref, i.dataset.sal, x);
        majSim(true); return;
      }
      if (!i.matches("input[data-pid]") || !sim) return;
      const ref = i.closest(".cmd").dataset.ref, k = i.dataset.pid, x = Number(String(i.value).replace(",", "."));
      if (!Number.isFinite(x)) return;
      const v = clamp(Math.round(x * 100) / 100, 0, k === "sp" ? 1500 : k === "xp" || k === "ti" || k === "td" ? 3600 : 100);
      sim.action(ref, "pid", { k, v });
      for (const q of schema.pieces) if (q.ref === ref && (q.type === "variateur" || q.type === "regulateur")) q.p = Object.assign({}, q.p, { [k]: v });
      sauver(); majSim(true);
    });
    z.addEventListener("input", (e) => {
      const i = e.target; if (!i.matches("input[type=range]") || !sim) return;
      const ref = i.closest(".cmd").dataset.ref, deb = i.dataset.e === "debit";   // l'injection : le débit en m³/h
      if (i.dataset.e === "exterieur") { sim.action(ref, "exterieur", Number(i.value)); const o = i.parentElement.querySelector("output"); if (o) o.textContent = i.value + " °C"; majSim(true); return; }
      sim.action(ref, "regler", deb ? Number(i.value) : Number(i.value) / 100);
      const o = i.parentElement.querySelector("output"); if (o) o.textContent = i.value + (deb ? " m³/h" : " %");
      majSim(true);
    });
  }
  function majCartes() {
    majCartesPO();
    const z = $("sm-elec"); if (!z) return;
    for (const row of z.querySelectorAll(".cmd")) {
      const A = simE.appareils[row.dataset.ref]; if (!A) continue;
      const et = row.querySelector(".etat"), x = row.querySelector(".io-x");
      if (row.dataset.type === "automate") {
        et.textContent = A.grille ? "détruit" : !A.alim ? "pas alimenté" : A.run ? "en marche (RUN)" : "arrêté (STOP)"; et.className = "etat " + (A.actif ? "ok" : "ko");
        const b = row.querySelector('[data-e="run"]'); b.textContent = A.run ? "STOP" : "RUN"; b.title = A.run ? "Passer l'automate en STOP" : "Passer l'automate en RUN";
        const v = row.querySelector('[data-e="voir"]'); v.classList.toggle("on", PR.live.ref() === row.dataset.ref);
        row.querySelectorAll(".io-l:not(.s) .ledh").forEach((l, k) => l.classList.toggle("on", !!(A.alim && A.entrees && A.entrees[k])));
        row.querySelectorAll(".io-l.s .ledh").forEach((l, k) => l.classList.toggle("on", !!(A.actif && A.sorties && A.sorties[k])));
        const api = A.api || {}, T = [];
        if (A.actif && api.lang === "grafcet") T.push(`Étapes actives : ${(api.X || []).map((n) => "X" + n).join(", ") || "aucune"}`);
        if (A.actif && api.TM) api.TM.forEach((tm, k) => { if (tm.p > 0 && (tm.in || tm.q)) T.push(`%TM${k} : ${nf(tm.et / 1000)} / ${nf(tm.p / 1000)} s`); });
        if (A.actif && A.aq > 0) T.push(`AQ0 = ${nf(A.aq)} V`);
        if (A.erreurs) T.push(`${A.erreurs} erreur${A.erreurs > 1 ? "s" : ""} dans le programme`);
        x.textContent = T.join(" · ");
        const ez = row.querySelector(".ecran-z");   // l'afficheur du module logique (le Zelio de la station) : le texte de l'étape active
        if (ez) { const pc = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "automate"), tz = !A.alim || A.grille ? "" : !A.actif ? "STOP" : SA.texteAfficheur(SA.validerProg(pc && pc.prog), api.X) || "·";
          if (ez.textContent !== tz) ez.textContent = tz; ez.classList.toggle("eteint", !A.alim || !!A.grille); }
      } else if (row.dataset.type === "variateur") {
        const f = A.fs || 0, af = Math.abs(f);
        const scr = A.grille ? "----" : A.defaut ? A.defaut : !A.alim ? "" : af >= 0.05 ? af.toFixed(1) : "rdY";
        row.querySelector(".ecran-v").textContent = scr || "·";
        et.textContent = A.grille ? "détruit" : A.defaut ? "défaut " + A.defaut : !A.alim ? "pas alimenté" : af >= 0.05 ? `${nf(af)} Hz ${f > 0 ? "avant" : "arrière"}` : "prêt, à l'arrêt";
        et.className = "etat " + (A.alim && !A.defaut && !A.grille ? "ok" : "ko");
        const LI = A.LI || [], ord = A.deux ? "avant et arrière ensemble" : LI[0] ? "avant (LI1)" : LI[1] ? "arrière (LI2)" : "aucun";
        const cons = A.origine === "AI1" ? `AI1 = ${nf(A.ai1 || 0)} V` : A.origine === "molette" ? "molette" : A.origine === "PID" ? "régulation PID" : `vitesse présélectionnée ${A.origine}`;
        x.textContent = A.alim ? `Ordre : ${ord} · consigne : ${cons} → ${nf(A.fRef || 0)} Hz` : "";
        const pp = row.querySelector(".io-pid");
        const pcV = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "variateur"), PV_ = pcV ? M.parametres(pcV) : {}, manV = PV_.mode === "manu";
        if (pp) pp.textContent = A.origine === "PID" ? (manV ? `PID en manuel : vitesse imposée ${nf(Math.round(A.pidU || 0))} % · mesure ${nf(Math.round((A.pv || 0) * 10) / 10)} % (AI3 = ${SY.frBar(A.ai3 || 0)} mA)` : `PID · mesure ${nf(Math.round((A.pv || 0) * 10) / 10)} % (AI3 = ${SY.frBar(A.ai3 || 0)} mA) · erreur ${nf(Math.round((A.pidE || 0) * 10) / 10)} % · sortie ${nf(Math.round(A.pidU || 0))} %`) : "";
        for (const ip of row.querySelectorAll("input[data-pid]")) if (document.activeElement !== ip) { if (pcV) ip.value = PV_[ip.dataset.pid]; }
        for (const bm of row.querySelectorAll('.pid-m [data-e]')) bm.setAttribute("aria-pressed", String((bm.dataset.e === "manu") === manV));
        const i = row.querySelector('input[data-e="molette"]'); if (i && document.activeElement !== i) { i.value = Math.round((A.molette || 0) * 100); i.parentElement.querySelector("output").textContent = i.value + " %"; }
      } else if (row.dataset.type === "regulateur") {
        const pcR = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "regulateur"), PR_ = pcR ? M.parametres(pcR) : {};
        const ecran = A.grille ? "----" : !A.alim ? "·" : A.sonde ? String(Math.round(A.pv == null ? 0 : A.pv)) : "----";
        row.querySelector(".ecran-v").textContent = ecran;
        const manR = PR_.mode === "manu";
        et.textContent = A.grille ? "détruit" : !A.alim ? "pas alimenté" : !A.sonde && !manR ? "pas de sonde !" : (manR ? "manuel : " : "") + (A.sortie ? `chauffe (sortie ${Math.round(A.u || 0)} %)` : `sortie ${Math.round(A.u || 0)} %`);
        et.className = "etat " + (A.alim && (A.sonde || manR) && !A.grille ? "ok" : "ko");
        x.textContent = A.alim && A.sonde ? `mesure ${nf(Math.round((A.pv || 0) * 10) / 10)} °C · consigne ${nf(Number(PR_.sp) || 0)} °C${manR ? " (pas suivie en manuel)" : ""} · sonde ${A.sonde}` : "";
        for (const ip of row.querySelectorAll("input[data-pid]")) if (document.activeElement !== ip && pcR) ip.value = M.parametres(pcR)[ip.dataset.pid];
        for (const bm of row.querySelectorAll('.pid-m [data-e]')) bm.setAttribute("aria-pressed", String((bm.dataset.e === "manu") === manR));
      } else if (row.dataset.type === "afficheur") {
        const pcA = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "afficheur"), PA = pcA ? M.parametres(pcA) : {}, dec = Math.max(0, Math.min(3, Math.round(Number(PA.dec) || 0)));
        row.querySelector(".ecran-v").textContent = A.grille ? "----" : !A.alim ? "·" : A.err ? "Err" : Number(A.val || 0).toFixed(dec).replace(".", ",") + " " + (PA.unite || "");
        const fct = (f, sv) => (f === "haut" ? `≥ ${nf(Number(sv) || 0)}` : f === "bas" ? `≤ ${nf(Number(sv) || 0)}` : "");
        et.textContent = A.grille ? "détruit" : !A.alim ? "pas alimenté" : [PA.f1 === "haut" || PA.f1 === "bas" ? `R1 (${fct(PA.f1, PA.s1)}) ${A.r1 ? "fermé" : "ouvert"}` : "", PA.f2 === "haut" || PA.f2 === "bas" ? `R2 (${fct(PA.f2, PA.s2)}) ${A.r2 ? "fermé" : "ouvert"}` : ""].filter(Boolean).join(" · ") || "sans relais";
        et.className = "etat " + (A.alim && !A.err && !A.grille ? "ok" : "ko");
        x.textContent = !A.alim ? "" : PA.entree === "pt100" ? (A.sonde ? `sonde ${A.sonde}` : "pas de sonde PT100 sur T1, T2") : A.tr ? `entrée : ${A.tr}, ${SY.frBar(A.mA || 0)} mA` : "rien sur l'entrée mA (moins de 3,6 mA : Err)";
      } else if (row.dataset.type === "bruleur") {
        et.textContent = A.grille ? "détruit" : A.defaut ? "en sécurité (défaut)" : A.flamme ? "flamme" : A.alim ? "prébalayage" : "éteint (pas alimenté)";
        et.className = "etat " + (A.defaut || A.grille ? "ko" : "ok");
        const bp = row.querySelector('[data-e="panne"]'); if (bp) bp.disabled = !A.flamme && !A.alim;
        const br = row.querySelector('[data-e="rearmer"]'); if (br) br.disabled = !A.defaut;
        x.textContent = A.defaut ? "La boîte de contrôle a mis le brûleur en sécurité : sa sortie DEF donne la phase. Trouve la cause, puis réarme." : A.flamme ? "Sa sortie SERV donne la phase (brûleur en service)." : A.alim ? "Il balaye le foyer avant d'allumer sa flamme." : "";
      } else if (row.dataset.type === "demarreur") {
        const pcD = schema.pieces.find((q) => q.ref === row.dataset.ref && q.type === "demarreur"), PD = pcD ? M.parametres(pcD) : {}, r = Math.round(Math.min(1, (A.fs || 0) / 50) * 100);
        row.querySelector(".ecran-v").textContent = A.grille ? "----" : A.defaut ? A.defaut : !A.alim ? "·" : A.fini ? "rUn" : (A.fs || 0) > 0.05 ? "dEM" : "rdY";
        et.textContent = A.grille ? "détruit" : A.defaut ? "défaut " + A.defaut : !A.alim ? "pas alimenté" : A.fini ? "démarrage fini" : (A.fs || 0) > 0.05 ? (A.ordre ? `démarrage : ${r} %` : `arrêt : ${r} %`) : "prêt, à l'arrêt";
        et.className = "etat " + (A.alim && !A.defaut && !A.grille ? "ok" : "ko");
        x.textContent = A.alim ? `RUN : ${A.ordre ? "marche" : "arrêt"} · rampe ACC ${nf(Number(PD.acc) || 5)} s · limite ILt ${nf(A.ilt || 3.5)} In · arrêt ${Number(PD.dec) > 0 ? "en " + nf(Number(PD.dec)) + " s" : "en roue libre"}` : "";
      } else {
        et.textContent = Math.round((A.pos || 0) * 100) + " %"; et.className = "etat ok";
        const i = row.querySelector('input[data-e="pos"]'); if (i && document.activeElement !== i) { i.value = Math.round((A.pos || 0) * 100); i.parentElement.querySelector("output").textContent = i.value + " %"; }
      }
    }
  }

  /* =====================================================================
     PANNEAU DE DROITE (dessin)
     ===================================================================== */
  // solaire et recharge : dessinés et câblés, pas simulés
  const SOL_L = SO || { WC: [375, 400, 425, 450, 500], ONDULEURS: [3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50], BATTERIES: [5, 10, 15, 20, 30, 40, 60], BORNES: [3.7, 7.4, 11, 22] };
  let solDit = false;   // en simulation, le mot « pas simulé » n'est dit qu'une fois
  const SOLAIRE = new Set(M.SOLAIRES), SOL_DIT = "En simulation, ce symbole ne fait rien : il sert à dessiner et à câbler le schéma de ton projet.";
  const DESCR = {
    reseau: "Le réseau triphasé 400 V : trois phases L1, L2, L3, le neutre N et la terre PE. Son schéma de liaison à la terre (TT, TN-S, IT) décide de ce qui se passe quand une phase touche une carcasse (défaut d'isolement).",
    differentiel: "Il compare le courant qui part par les phases et celui qui revient : s'il en manque (une fuite à la terre, un défaut d'isolement), il coupe. 30 mA : protège les personnes ; 300 mA : les installations. Il ne protège pas contre les courts-circuits. En simulation : Ouvrir, Test, Réarmer.",
    cpi: "Le contrôleur permanent d'isolement surveille un réseau en schéma IT (neutre isolé) : au premier défaut d'isolement, il le signale sans rien couper. Relie L au réseau (le neutre), PE à la terre ; son contact d'alarme est un contact lié, repère CPI1.",
    alim: "Un repère de potentiel : tous les repères qui portent le même nom sont reliés entre eux, sans fil.",
    transfo: "Abaisse la tension pour la commande (par exemple 400 V → 24 V). Son secondaire n'a de tension que si le primaire est alimenté.",
    fusible: "Il fond en cas de court-circuit et ouvre le circuit. On le remplace quand le défaut est réparé.",
    sectionneur: "Il isole l'installation du réseau. Ses fusibles protègent contre les courts-circuits. En simulation, clique dessus pour l'ouvrir ou le fermer.",
    disjoncteur: "Il protège contre les courts-circuits et les surcharges, et se réarme. De 1 à 4 pôles (4 : N, L1, L2, L3). Une bobine à manque de tension (MN) au même repère l'empêche de se fermer tant qu'elle n'est pas alimentée.",
    disj_moteur: "Il protège le moteur : contre les courts-circuits (magnétique) et les surcharges (thermique).",
    thermique: "Il surveille le courant du moteur. En surcharge, il déclenche : son contact 95-96 s'ouvre, son contact 97-98 se ferme.",
    bp_no: "Bouton « marche » : il ferme le circuit tant qu'on appuie.",
    bp_nf: "Bouton « arrêt » : il ouvre le circuit tant qu'on appuie.",
    arret_urgence: "Coup de poing : il reste enfoncé. On le déverrouille à la main (en simulation : un deuxième clic).",
    selecteur: "Il reste dans la position choisie.",
    interrupteur: "Il reste ouvert ou fermé.",
    fdc_no: "Actionné par la partie mobile de la machine. En simulation, clique pour l'actionner.",
    fdc_nf: "Actionné par la partie mobile de la machine. En simulation, clique pour l'actionner.",
    capteur: "Il détecte un objet sans le toucher. En simulation, clique pour simuler une détection.",
    capteur3: "Un détecteur de proximité à 3 fils (symbole EN 60617 : boîte, losange de détection, contact de sortie, bobine si inductif ou condensateur si capacitif). BN (marron) au +24 V, BU (bleu) au 0 V, BK (noir) : sa sortie. PNP : la sortie donne du +24 V quand il détecte (vers une entrée d'automate). NPN : elle donne du 0 V.",
    chariot: "La partie opérative : un chariot sur un rail, entraîné par le moteur choisi. En simulation, il roule et actionne tout seul ses deux fins de course. S'il dépasse un fin de course, il force contre la butée : le moteur se bloque et chauffe.",
    tapis: "La partie opérative : un tapis roulant entraîné par le moteur choisi (tambour moteur M). Des caisses arrivent du magasin à intervalles réguliers ; le capteur choisi les voit passer, au-dessus de la bande ; au bout, elles tombent dans le bac. Pour compter les caisses, il faut un compteur dans l'automate.",
    tri: "La partie opérative : un tapis roulant (moteur choisi) qui amène les caisses jusqu'à une cellule placée au bout de la bande. Quand la caisse quitte la cellule, elle tombe sur un volet : volet en bas, elle va dans le bac 1 ; volet basculé, dans le bac 2. Le volet est manœuvré par un vérin double effet piloté par un distributeur 4/2 (dessinés selon l'ISO 1219) : quand l'électrovanne choisie (YV) est alimentée, la tige sort et bascule le volet ; un ressort ramène le distributeur, et la tige rentre. Deux fins de course disent si la tige est rentrée ou sortie. Si une caisse tombe pendant que le volet bouge, elle tombe à côté.",
    electrovanne: "La bobine de l'électrovanne d'un distributeur pneumatique : quand elle est alimentée, le distributeur bascule et fait sortir la tige du vérin. Sans courant, un ressort le ramène et la tige rentre. Elle se branche comme une bobine de contacteur (repère YV), sur une sortie de l'automate.",
    cuve: "La partie opérative, dessinée comme un schéma de procédé : une cuve remplie par une pompe (entraînée par le moteur choisi, sens 1) et deux interrupteurs de niveau, LSL (niveau bas, 20 %) et LSH (niveau haut, 80 %). L'eau sort en continu par la vanne du bas ; si la pompe ne s'arrête pas, la cuve déborde.",
    bobine: "Quand elle est alimentée, tous les contacts qui portent le même repère changent d'état.",
    relais: "Comme un contacteur, mais pour les petits courants de la commande.",
    tempo_travail: "Ses contacts temporisés changent d'état après le retard, quand la bobine est alimentée. Ils reviennent tout de suite quand on la coupe.",
    tempo_repos: "Ses contacts temporisés changent d'état dès que la bobine est alimentée, et reviennent après le retard, quand on la coupe.",
    poles: "Les trois pôles de puissance d'un contacteur (ou quatre, le premier pour le neutre) : ils se ferment quand la bobine du même repère est alimentée.",
    contact_no: "Ouvert au repos, il se ferme quand son appareil (même repère) est actionné.",
    contact_nf: "Fermé au repos, il s'ouvre quand son appareil (même repère) est actionné.",
    contact_tno: "Contact temporisé d'un relais temporisé (même repère) : ouvert au repos.",
    contact_tnf: "Contact temporisé d'un relais temporisé (même repère) : fermé au repos.",
    contact_th_nf: "Il s'ouvre quand le relais thermique déclenche : on le met en série dans la commande.",
    contact_th_no: "Il se ferme quand le relais thermique déclenche : il allume un voyant de défaut.",
    voyant: "Il s'allume quand il reçoit sa tension.",
    condensateurs: "Trois condensateurs branchés sur les trois phases. Ils fournissent la puissance réactive que les moteurs demandent : le courant de ligne baisse et le cos φ remonte. On la commande par un contacteur. Mesure avant et après avec l'analyseur de réseau.",
    moteur: "Il tourne quand U, V, W reçoivent les trois phases. Croiser deux phases inverse le sens.",
    moteur6: "Six bornes. Étoile : U2, V2, W2 reliées. Triangle : U1 avec W2, V1 avec U2, W1 avec V2.",
    moteur2v: "Moteur deux vitesses à couplage Dahlander : un seul bobinage, six bornes. Petite vitesse : le réseau sur 1U, 1V, 1W, et 2U, 2V, 2W restent libres (triangle). Grande vitesse : le réseau sur 2U, 2V, 2W, et 1U, 1V, 1W reliées entre elles (double étoile). Jamais les deux à la fois. Le même ordre des phases sur 1U 1V 1W et sur 2U 2V 2W donne le même sens de rotation. La grande vitesse est le double de la petite.",
    automate: "Il lit ses entrées (%I), exécute son programme, puis commande ses sorties (%Q), des centaines de fois par seconde.",
    variateur: "Il reçoit le réseau sur L1, L2, L3 et alimente le moteur sur U, V, W, à la fréquence qu'il faut (rampes ACC, DEC). LI1 : marche avant, LI2 : marche arrière, quand elles reçoivent son +24V. La vitesse vient de AI1 (0-10 V), de sa molette, ou des vitesses présélectionnées (LI3, LI4). En régulation PID, il règle lui-même la vitesse pour que la mesure (un transmetteur 4-20 mA sur AI3) suive la consigne. Réglage « Relais R2 » en logique de frein (levage, le monte-charge du labo) : R2 colle le relais du frein pendant que le moteur tourne, et le laisse retomber à la fin de la rampe d'arrêt.",
    potentiometre: "Un diviseur de tension : le curseur (2) donne une tension entre celle de la borne 1 et celle de la borne 3. Sur un variateur : 1 au +10V, 2 à AI1, 3 au COM.",
    frein: "Le frein d'un moteur de levage (treuil, monte-charge) : un ressort le serre au repos ; quand sa bobine est alimentée, il se desserre. On l'alimente en même temps que le moteur : si le courant manque, il serre tout seul (frein à manque de courant). Sur le monte-charge, réglage « Frein du treuil » : frein serré, la cabine ne bouge pas (et le moteur force s'il tourne) ; desserré moteur arrêté, elle glisse vers le bas.",
    transmetteur: "Un capteur qui donne une mesure (une pression, un niveau) par un courant de 4 à 20 mA : 4 mA en bas de son étendue, 20 mA en haut. Deux fils : son + au +24 V, son − sur l'entrée courant AI3 du variateur (ou sur l'entrée %IW3.0 du TSX 37). Le fil coupé, il n'y a plus de courant : le variateur le voit (défaut LFF), l'automate lit 0. La partie opérative (surpresseur, cuve, salle) le nomme dans son réglage « Transmetteur ».",
    sonde: "Une sonde de température PT100 : une résistance de 100 Ω à 0 °C, qui augmente avec la température. Ses deux fils vont sur l'entrée T1, T2 du régulateur. Le four la nomme dans son réglage « Sonde ».",
    ssr: "Un relais statique : quand son entrée A1+ A2− reçoit une tension continue (3 à 32 V), sa sortie 1/L1 – 2/T1 conduit. Sans pièce mobile, il peut s'allumer et s'éteindre toutes les secondes sans s'user : c'est lui que commande un régulateur de température.",
    chauffage: "Une résistance chauffante (une phase) : elle chauffe quand elle est sous tension. Le four la nomme dans son réglage « Résistance ».",
    regulateur: "Un régulateur de température PID : alimenté en 230 V (L, N), il lit sa sonde PT100 (T1, T2) et compare la mesure à sa consigne. Sa sortie logique (+, −) commande un relais statique par impulsions : sur chaque période (cycle), elle reste allumée une part égale à la sortie du PID. Réglages : la bande proportionnelle Xp (°C), le temps d'intégrale Ti et de dérivée Td (s).",
    four: "Un four (une étuve) : sa résistance le chauffe, sa sonde mesure la température. Il monte lentement (constante de temps) et la chaleur arrive à la sonde avec un peu de retard. Pendant la simulation, on peut ouvrir sa porte : il perd sa chaleur.",
    pressostat: "Un contact actionné par la pression d'une partie opérative (la chaudière, le surpresseur : réglage « Monté sur »). Il bascule quand la pression atteint son seuil, et revient quand elle redescend de son différentiel (l'écart). Pressostat de régulation : son contact à ouverture coupe le brûleur à 8 bar, le rallume à 7 bar. Pressostat de sécurité (réarmement manuel) : il coupe à une pression plus haute, et reste coupé jusqu'à ce qu'on le réarme.",
    flotteur: "Un interrupteur de niveau (électrode ou flotteur) : actionné quand l'eau est au-dessus de son seuil (l'électrode est dans l'eau). Niveau très bas (réarmement manuel) : son contact à fermeture, en série avec le brûleur, s'ouvre quand l'eau manque, et le reste jusqu'au réarmement. Régulation de la pompe : avec un différentiel, il arrête la pompe au niveau haut et la relance plus bas.",
    thermostat: "Un contact actionné par la température d'une partie opérative (le four, la chaudière). Il bascule quand la température atteint son seuil, et revient quand elle redescend de son différentiel. Thermostat de sécurité : réarmement manuel.",
    bruleur: "Un brûleur (fioul ou gaz) et sa boîte de contrôle de flamme. Alimenté (L, N : 230 V), il balaye d'abord le foyer avec son ventilateur (prébalayage), puis allume sa flamme. Sa boîte donne la phase sur SERV tant que la flamme brûle (voyant « brûleur en service »), et sur DEF quand elle l'a mis en sécurité (flamme perdue) : on le réarme par son bouton. En simulation : « Perte de flamme » sur sa carte.",
    afficheur: "Un afficheur de tableau : alimenté en 230 V (L, N), il affiche la mesure d'un transmetteur 4-20 mA (son + sur la sortie +24V de l'afficheur, son − sur l'entrée mA) ou d'une sonde PT100 (T1, T2). On le paramètre : l'échelle (la valeur à 4 mA et à 20 mA), l'unité, les décimales, et ses deux relais de seuil (11-14, 21-24), qui se ferment quand la mesure monte au seuil (« haut ») ou descend au seuil (« bas »). Sans courant sur son entrée (fil coupé), il affiche « Err » et ferme ses relais : une alarme plutôt qu'une mesure fausse.",
    avertisseur: "Un avertisseur sonore (klaxon, sirène) : il sonne quand il reçoit sa tension, comme un voyant. Pour le faire taire sans effacer l'alarme : un bouton d'acquittement et un relais (KA2) qui se maintient tant que l'alarme dure.",
    chaudiere: "Une chaudière vapeur (schéma de procédé) : le brûleur choisi chauffe l'eau, la pompe alimentaire (moteur choisi, sens 1) la remplit, l'usine prend la vapeur. La pression suit la température de l'eau (8 bar vers 175 °C). Les pressostats, interrupteurs de niveau et thermostats montés dessus basculent avec elle ; ses transmetteurs (pression, niveau) et sa sonde PT100 la mesurent. Sous 10 % de niveau, une flamme chauffe des tubes sans eau : danger. La soupape de sécurité s'ouvre à sa pression. En simulation : la vapeur demandée, la vanne de purge (le niveau baisse vite).",
    silo: "Le silo à drêche d'une brasserie (schéma de procédé) : la vis d'extraction (son moteur, sens 1) sort la drêche par la goulotte, à travers la vanne guillotine (une électrovanne : alimentée, elle s'ouvre ; un ressort la referme), dans la remorque. Ses capteurs : vanne ouverte, vanne fermée (fins de course), rotation de la vis (une impulsion par tour, pour compter la quantité), remorque présente, drêche en bas du silo. La vis qui tourne vanne fermée force (bourrage) ; sans remorque, la drêche tombe par terre. Sur sa carte : la remorque arrive ou repart, on remplit le silo.",
    compteur: "Un compteur d'eau à émetteur d'impulsions : son contact (à fermeture, sans tension) se ferme une fois tous les « litres » litres d'eau qui passent (réglage : 1, 10, 100 ou 1 000 L par impulsion). La partie opérative « Injection de produit » le nomme (réglage « Compteur ») et fait passer l'eau ; on câble son contact sur l'entrée impulsions de la pompe doseuse, ou sur une entrée d'automate.",
    rm4: "Un relais de contrôle de niveau pour liquides conducteurs (comme les RM4-LG01 de la station de pompage) : alimenté en A1-A2 (24 V ~), il mesure la résistance entre son électrode et la masse de la cuve (B1-B2 : on choisit la station et l'électrode dans ses réglages). En fonction « vidange », son relais colle quand l'eau touche l'électrode : 15-18 se ferme, 15-16 s'ouvre. Témoins : U (sous tension), R (relais collé). Sensibilité : 10 kΩ ; au-dessus de 40 kΩ, il voit de l'eau même électrode sortie (il « reste à 1 »).",
    alim24: "Une alimentation 24 V continu (comme l'AL912E de la platine de la station) : elle reçoit le 230 V alternatif entre L et N, et donne le 24 V continu entre + et −. Sans 230 V, plus de 24 V : les entrées de l'automate tombent toutes à 0.",
    spbe: "La station de pompage du labo (SPBE-C, schéma de procédé) : P1 remonte l'eau du puits au bassin de reprise ; P2 et P3 la montent du bassin au réservoir (le château d'eau), par le clapet anti-siphonnage C4 ; V1 et V2 (la consommation des abonnés) et V3 (la vidange du bassin) la rendent au puits ; le trop-plein du réservoir déverse dans le bassin. Électrodes : NBB, NBH (bassin bas, haut), NRB, NRI, NRH (réservoir bas, intermédiaire, haut), lues par des relais de niveau. Une pompe sans eau tourne à sec ; une pompe qui tourne à l'envers débite très mal.",
    salle: "La salle de spectacle du labo (le Ciné 3S, partie opérative) : l'extraction (un moteur deux vitesses, PV et GV) et le soufflage (un moteur ; les résistances du chauffage sont dans sa gaine) renouvellent l'air ; les spectateurs (jusqu'à 200) la réchauffent, l'air du dehors la refroidit. La sonde PT100 et son transmetteur 4-20 mA (−50 à +50 °C) donnent la température à l'entrée %IW3.0 de l'automate TSX 37. Au pupitre opérateur (sa carte, pendant la simulation), on règle la consigne, l'écart de ventilation et l'hystérésis du chauffage : l'automate les lit dans %MW201 à %MW203, et le pupitre affiche %MW200 (la température calculée par l'automate). Des résistances sous tension sans soufflage surchauffent la gaine. Sa touche « Spectacle » demande la simulation du spectacle (%MW204 = 1) : l'automate enchaîne la préparation, l'allumage, la bande-annonce, le spectacle, l'entracte… et le pupitre affiche son message (%MW220). La carte montre aussi l'éclairement (lux) et le BAES de la salle.",
    self: "Une inductance (self) : elle laisse passer le courant, mais son impédance croît avec la fréquence (X = L·ω) : 3 fois plus au rang 3, 5 fois plus au rang 5. En série sur une ligne (self anti-harmonique), elle freine les courants harmoniques et les pointes de courant ; avec un condensateur, elle forme un filtre accordé.",
    self3: "Une self triphasée (inductance de ligne) : trois enroulements, E1-S1, E2-S2, E3-S3. Devant un variateur, elle élargit ses pointes de courant : moins d'harmoniques renvoyés au réseau.",
    condensateur: "Un condensateur : son impédance baisse avec la fréquence (X = 1 / (C·ω)). En série avec une self, il forme un filtre accordé sur un rang (f = 1 / (2π√(LC))) : à ce rang, le filtre est un court-circuit qui « aspire » les courants harmoniques. À 50 Hz, il fournit de la puissance réactive (comme une batterie de condensateurs).",
    gradateur: "Un gradateur (variateur de lumière à triac) : en série avec une lampe halogène. Son bouton l'allume ou l'éteint ; sa molette règle l'angle d'amorçage : la lampe ne reçoit qu'un morceau de chaque alternance. Moins de lumière, mais un courant déformé : beaucoup de rang 3, qui s'ajoute dans le neutre. Commandé en 0-10 V (réglage « Commande », le gradateur des rampes du Ciné 3S) : ni bouton ni molette, la tension entre ses bornes 6 (+) et 5 (−) règle la puissance (éteint sous 0,5 V, à fond à 10 V) : la sortie analogique d'un automate.",
    mesure: "Un point de mesure (les douilles U et les cavaliers I d'un banc) : on y branche l'analyseur de réseau, qui mesure, conducteur par conducteur, la tension, le courant, le THD, les puissances et le spectre. Le neutre passe dans une boucle (pour la pince). Sans son cavalier, un conducteur est ouvert : c'est là qu'on met un ampèremètre. En simulation, clique dessus : l'analyseur s'y pose.",
    mn: "La bobine à manque de tension (MN) d'un disjoncteur : tant qu'elle n'est pas alimentée, il ne peut pas se fermer, et il s'ouvre dès qu'elle perd sa tension. On l'alimente par la chaîne de sécurité (porte, arrêt d'urgence, thermostat) : une sécurité positive. Elle porte le repère de son disjoncteur.",
    ventilateur: "Un ventilateur (moteur monophasé, 230 V) : il refroidit le coffret du banc Harmotris (la partie opérative le nomme). Sans lui, les lampes chauffent le coffret jusqu'au seuil du thermostat de surveillance.",
    harmotris: "Le banc Harmotris du labo (partie opérative) : sous le coffret, les trois lampes halogènes (elles le chauffent), ses deux ventilateurs, sa porte (son contact de sécurité) et l'afficheur du neutre (son courant et sa température). Le thermostat de surveillance suit la température du coffret. Ses réglages : le contact de porte, les ventilateurs, les halogènes, le point de mesure du neutre.",
    transfo3: "Un transformateur triphasé de séparation (400 V / 400 V) : ce qui est branché à son secondaire forme un îlot isolé de la terre (schéma IT), même quand le réseau est en TT. Un premier défaut d'isolement dans l'îlot ne coupe rien et n'est pas dangereux : le contrôleur d'isolement branché sur l'îlot le signale. Un deuxième, sur une autre phase, fait un court-circuit par la terre : la plus petite protection en amont déclenche. Au Ciné 3S, TR2 alimente les moteurs de ventilation. Couplage Dyn11 (le T1 de l'Harmotris, 400 V / 230 V) : primaire en triangle, secondaire en étoile avec son neutre 2N relié à la terre, en avance de 30° ; le triangle piège les courants de rang 3 : ils ne remontent pas au réseau.",
    inter_sect: "Un interrupteur-sectionneur de proximité (3 pôles, cadenassable), posé près d'un moteur : on l'ouvre et on le cadenasse pour travailler sur le moteur en sécurité ; il coupe même en charge. Deux symboles au même repère : ses six pôles se manœuvrent ensemble (IP1 coupe les deux bobinages du moteur deux vitesses). Son contact auxiliaire, au même repère, allume un voyant quand il est ouvert.",
    commutateur: "Un commutateur à manette à plusieurs positions (MANU / 0 / AUTO, 0 / PV / GV / AUTO…) : un symbole par contact, tous au même repère ; chaque contact se ferme dans une position (réglage « fermé en position »). En simulation, un clic fait passer la manette à la position suivante ; la liste des commandes et l'armoire le font aussi.",
    teletrans: "Un télétransmetteur d'alarmes (télégestion, type SOFREL) : alimenté en 230 V (L, N), il surveille quatre contacts secs, entre DI1 à DI4 et COM. Quand un contact se ferme, il envoie son alarme par SMS à l'astreinte, et la fin d'alarme quand il s'ouvre ; il signale aussi la coupure de son alimentation (sur sa batterie). Ses entrées attendent des contacts secs : une tension les détruit. Les libellés des alarmes se règlent ici.",
    pompedos: "Une pompe doseuse : alimentée en 230 V (L, N), elle fait un coup à chaque impulsion sur son entrée (un contact sec entre IMP et COM : le contact du compteur d'eau) et injecte « dose » mL de produit, au plus « cadence » coups par minute. Pas de tension sur IMP et COM : l'entrée serait détruite. Le dosage, c'est la dose d'un coup divisée par l'eau d'une impulsion : 0,2 mL tous les 10 L, c'est 20 mL par m³.",
    injection: "L'injection d'un produit de traitement dans l'eau d'une tour de ruissellement (schéma de procédé) : l'eau passe par le compteur d'eau (son débit se règle sur la carte), la pompe doseuse pique le produit dans son bidon (20 L) et l'injecte dans la conduite. On lit l'eau passée, le produit injecté et le dosage (mL de produit par m³ d'eau), à comparer à la cible. Un interrupteur de niveau monté dessus suit le bidon (« Monté sur »).",
    telerupteur: "Un relais à impulsions (éclairage) : chaque impulsion sur sa bobine A1-A2 (un bouton poussoir, n'importe lequel des boutons en parallèle) fait changer ses contacts d'état, et ils y restent jusqu'à l'impulsion suivante. Ses contacts portent son repère (TL1). En simulation, sa manette le fait basculer à la main.",
    luminaire: "Un luminaire (tube LED, plafonnier) : il s'allume quand il reçoit sa tension (230 V entre L et N). Réglages : sa puissance et le nombre de luminaires qu'il représente (pour la pince et l'analyseur ; cos φ 0,95) ; sa technologie (LED, halogène, ballast électronique ou magnétique), qui donne la forme de son courant (les harmoniques, à l'analyseur sur un point de mesure) ; un gradateur, s'il en a un.",
    prise: "Une prise de courant 2P+T (16 A) : L, N et la terre PE. Elle a du courant quand L et N reçoivent 230 V ; sans PE relié au conducteur de protection, la simulation le signale (danger pour un appareil à carcasse métallique). Réglage : l'appareil branché (sa puissance), pour la pince et l'analyseur.",
    baes: "Un bloc autonome d'éclairage de sécurité : alimenté (L, N), il reste éteint et charge sa batterie (veille) ; quand le secteur disparaît (disjoncteur ouvert, coupure), il s'allume sur sa batterie pour éclairer l'évacuation. On l'alimente par le circuit d'éclairage du local, en amont de l'interrupteur : couper la lumière ne doit pas l'allumer. Avec ses bornes de télécommande (réglage « Bornes de télécommande ») : une télécommande de BAES le met au repos quand on coupe le secteur exprès (sa batterie est gardée), et le rallume.",
    telecommande: "Une télécommande de BAES : alimentée en 230 V (L, N), avant le contacteur général ; sa sortie (+, −) va aux bornes de télécommande des blocs, + sur +, − sur −. EXTINCTION met au repos les blocs allumés sur leur batterie ; ALLUMAGE les rallume (secteur présent : 3 s après la fin du signal, pour les essayer ; il dure 5 s, sa LED allumée). Sans secteur, sa réserve la fait encore marcher.",
    surpresseur: "Une pompe (sur variateur) remplit un ballon sous pression ; des robinets consomment l'eau. Le transmetteur de pression mesure la pression ; le variateur, en régulation PID, règle la vitesse de la pompe pour tenir la consigne. On ouvre plus ou moins les robinets pendant la simulation.",
    module: "Un relais de sécurité pour l'arrêt d'urgence. Il s'alimente par A1-A2. Ses deux canaux (S11-S12, S21-S22) passent chacun par un contact de l'arrêt d'urgence : un seul contact soudé ne suffit pas à empêcher l'arrêt. Il s'arme quand on appuie sur le réarmement (boucle S33-S34), si les deux canaux sont fermés ; la boucle de retour (contacts NF des contacteurs, en série avec le bouton) vérifie que les contacteurs sont retombés. Ses sorties 13-14 et 23-24 commandent les contacteurs ; 41-42 signale l'arrêt.",
    demarreur: "Il reçoit le réseau sur 1/L1, 3/L2, 5/L3 et démarre le moteur branché sur 2/T1, 4/T2, 6/T3 en faisant monter la tension peu à peu (rampe ACC) : le courant de démarrage reste à la limite réglée (ILt, en fois le courant nominal), au lieu d'environ 6 fois en démarrage direct. Commande deux fils : RUN reçoit son +24V par un contact, il démarre ; RUN ouvert, il arrête (roue libre, ou rampe DEC). R1A-R1C : prêt ; R2A-R2C : démarrage fini. La vitesse, elle, ne se règle pas : pour ça, il faut un variateur.",
    panneaux: "Une chaîne de panneaux branchés en série : leurs tensions s'ajoutent (environ 37,5 V à vide par panneau). Elle fournit du courant continu, par ses bornes + et −. " + SOL_DIT,
    sect_cc: "Il sépare les panneaux de l'onduleur, pour travailler en sécurité : il coupe le + et le − en même temps, même en charge. On le place dans le coffret continu, près de l'onduleur. " + SOL_DIT,
    parafoudre: "Il envoie à la terre la surtension d'un coup de foudre, avant qu'elle n'abîme l'onduleur. Un pôle par conducteur protégé, le pied à la terre (PE). On en met un du côté continu et un du côté alternatif. " + SOL_DIT,
    onduleur: "Il transforme le courant continu des panneaux (PV+, PV−) en courant alternatif, à la tension du réseau. Hybride : il charge et décharge aussi une batterie (BAT+, BAT−). " + SOL_DIT,
    batterie: "Elle garde l'énergie du soleil pour le soir. Le trait long est le +, le trait court et épais le −. Elle se branche sur les bornes BAT+ et BAT− d'un onduleur hybride. " + SOL_DIT,
    irve: "Une borne de recharge de voiture électrique. Jusqu'à 7,4 kW elle est monophasée (L, N, PE) ; au-delà, triphasée. Devant elle : un disjoncteur à son calibre et un différentiel 30 mA rien que pour elle. En simulation, elle charge dès qu'elle est alimentée (clique dessus pour débrancher la voiture) : la pince et l'analyseur mesurent son courant, et un disjoncteur trop petit déclenche au bout de deux secondes."
  };
  let pnOuvert = false;
  function ouvrirPanneau(v) { pnOuvert = v == null ? !pnOuvert : v; document.body.classList.toggle("pn-ouvert", pnOuvert); const pg = $("pn-poignee"); if (pg) pg.querySelector("i").textContent = pnOuvert ? "▼" : "▲"; }
  function poignee() { return `<button class="pn-poignee" type="button" id="pn-poignee"><span>${esc(titrePanneau())}</span><i>${pnOuvert ? "▼" : "▲"}</i></button>`; }
  function brancherPoignee() { const p = $("pn-poignee"); if (p) p.onclick = () => ouvrirPanneau(); }
  function titrePanneau() {
    if (sim && doc.type === "service" && svEtat) { const l = SV.courante(svEtat); return l ? "Fiche : " + l.t : "Fiche de contrôles : terminée"; }
    if (sim && doc.type === "lecture" && lecEtat) return lecEtat.fini ? "Lecture : ta note" : `Lecture : question ${lecEtat.k + 1} sur ${lecEtat.n}`;
    if (sim && doc.type === "depannage") return depEtat && depEtat.trouve ? "Dépannage : le bilan" : "Dépannage : la consigne, tes mesures";
    if (sim) return exempleOuvert() ? "Simulation : quoi actionner" : "Simulation";
    const pc = pieceChoisieSeule(); if (pc) return (pc.ref ? pc.ref + " · " : "") + M.TYPES[pc.type].nom;
    if (filChoisiSeul()) return "Un fil";
    if (sel.size > 1) return `${sel.size} éléments choisis`;
    if (doc.type === "defi") { const D = defiParId(doc.defi); return D ? `Défi · ${D.titre}` : "Défi"; }
    return "Mon schéma · réglages";
  }
  let pnVu = "";
  function majPanneau() {
    if (sim) { construirePanneauSim(); return; }
    let h = poignee();
    if (doc.type === "defi") h += carteDefi();
    if (prep) { h += cartePrep(); pn.innerHTML = h; brancherPoignee(); brancherPrep(); return; }
    if (prepC && doc.type === "libre") { h += cartePrepC(); pn.innerHTML = h; brancherPoignee(); brancherPrepC(); return; }
    const pc = pieceChoisieSeule(), f = filChoisiSeul(), haut = h.length > poignee().length;
    if (haut) h += `<div id="pn-reglages">${pc || f || sel.size > 1 ? `<button class="pn-consigne" type="button" id="pn-consigne">↑ La consigne</button>` : ""}`;
    if (pc) h += panneauPiece(pc);
    else if (f) h += `<h2>Un fil</h2><p>Glisse le fil pour le décaler. Glisse un de ses bouts (carré) pour le rebrancher ailleurs.</p><p class="discret">Deux fils qui se croisent sans point ne sont pas reliés. Un point noir = une jonction.</p><div class="rang"><button class="btn sec" type="button" data-pa="supprimer">Supprimer le fil</button></div>`;
    else if (sel.size > 1) h += `<h2>${sel.size} éléments choisis</h2><p>Glisse-les ensemble, ou :</p><div class="rang"><button class="btn sec" type="button" data-pa="tourner">Tourner</button><button class="btn sec" type="button" data-pa="dupliquer">Dupliquer</button><button class="btn sec" type="button" data-pa="supprimer">Supprimer</button></div>`;
    else h += panneauSchema();
    if (haut) h += "</div>";
    pn.innerHTML = h;
    brancherPoignee(); brancherDefi();
    const vu = pc ? pc.id : f ? "f" + f.id : sel.size > 1 ? "+" : "";
    if (vu !== pnVu) { const z = haut && vu ? $("pn-reglages") : null; pn.scrollTop = z ? pn.scrollTop + z.getBoundingClientRect().top - pn.getBoundingClientRect().top - (window.innerWidth <= 980 ? 52 : 4) : 0; }
    pnVu = vu;
    if ($("pn-consigne")) $("pn-consigne").onclick = () => { pn.scrollTop = 0; };
    for (const b of pn.querySelectorAll("[data-pa]")) b.onclick = () => ({ supprimer, tourner, dupliquer, simuler: basculerSim, exemples: ouvrirExemples, defis: ouvrirDefis, aide: ouvrirAide, programmer: () => ouvrirProgramme(pieceChoisieSeule()) })[b.dataset.pa]();
    brancherChamps();
  }
  function panneauSchema() {
    const net = netEdit || (netEdit = M.netlist(schema));
    const nL = net.libres.filter((l) => !estReseau(schema, l.piece) && !libreOkL(schema, l)).length + net.bouts.length;
    return `${carteExemple()}<h2>${doc.type === "defi" ? "Ton schéma" : "Mon schéma"}</h2>
      ${doc.type === "defi" ? "" : `<label class="ch" for="pn-titre">Titre</label><input type="text" id="pn-titre" value="${esc(schema.titre)}" maxlength="80">`}
      <p class="discret">${schema.pieces.length} symbole${schema.pieces.length > 1 ? "s" : ""} · ${schema.fils.length} fil${schema.fils.length > 1 ? "s" : ""}${nL ? ` · <b style="color:var(--sc-libre)">${nL} borne${nL > 1 ? "s" : ""} ou bout${nL > 1 ? "s" : ""} de fil libre${nL > 1 ? "s" : ""}</b> (ronds orange ou rouges)` : ""}</p>
      <h3>Pour dessiner</h3>
      <p>1 · Choisis un symbole dans la liste, puis clique sur la feuille.</p>
      <p>2 · Pose le suivant juste en dessous : il se range et <b>le fil se tire tout seul</b>.</p>
      <p>3 · Pour les autres fils, glisse d'une borne à une autre : le fil se trace à angles droits.</p>
      <p>4 · Clique sur un symbole pour régler son repère (KM1, S2…).</p>
      <p>5 · Appuie sur <b>Simuler</b> pour l'essayer.</p>
      <div class="rang"><button class="btn sec" type="button" data-pa="exemples">Exemples</button><button class="btn sec" type="button" data-pa="defis">Défis</button><button class="btn sec" type="button" data-pa="aide">Aide</button></div>`;
  }
  function ouvrirProgramme(pc) {
    if (!pc || pc.type !== "automate") return;
    if (sim) arreterSim();
    fermerDialogues();
    const debut = hpos;   // « Annuler » dans la fenêtre : seulement ce qu'on y a fait depuis son ouverture
    PR.ouvrir(pc, { commit, schema: () => schema, bulle, annuler: () => { if (hpos > debut) annuler(); }, refaire, histo: () => [hpos > debut, hpos < histo.length - 1], consigne: () => { const D = doc.type === "defi" ? defiParId(doc.defi) : null; return D && D.consigne ? { titre: D.titre, html: D.prof ? `<p>${esc(D.consigne)}</p>` : D.consigne } : null; } });
  }
  // une liste de valeurs chiffrées (la valeur du symbole y est ajoutée si elle n'en fait pas partie)
  const choix = (L, cur, unite) => L.concat(L.indexOf(Number(cur)) < 0 ? [Number(cur)] : []).sort((a, b) => a - b).map((v) => `<option value="${v}"${Number(cur) === v ? " selected" : ""}>${nf(v)}${unite}</option>`).join("");
  function option(v, lib, cur) { return `<option value="${esc(v)}"${String(v) === String(cur) ? " selected" : ""}>${esc(lib)}</option>`; }
  function carteProgramme(pc) {
    const r = PR.resume(pc.prog, pc);
    return `<div class="pn-carte"><div class="eyebrow">Programme</div><p><b>${esc(r.texte)}</b>${r.vide ? " · vide" : ""}</p>${r.erreurs ? `<p style="color:var(--bad);font-size:.85rem">${r.erreurs} erreur${r.erreurs > 1 ? "s" : ""} à corriger.</p>` : r.alertes ? `<p style="color:var(--warn);font-size:.85rem">${r.alertes} remarque${r.alertes > 1 ? "s" : ""}.</p>` : ""}<div class="rang"><button class="btn" type="button" data-pa="programmer">Programmer ${esc(pc.ref || "l'automate")}</button></div></div>`;
  }
  function panneauPiece(pc) {
    const T = M.TYPES[pc.type], P = M.parametres(pc);
    let h = `<h2>${esc(T.nom)}</h2>${pc.type === "automate" ? carteProgramme(pc) : ""}<p class="discret">${esc(DESCR[pc.type] || "")}</p>`;
    if (T.lien) {
      const L = M.appareilsPour(schema, pc.type);
      h += `<label class="ch" for="pc-ref">Appartient à (repère de l'appareil)</label><input type="text" id="pc-ref" data-ch="ref" value="${esc(pc.ref)}" list="pc-refs" autocomplete="off" maxlength="12" spellcheck="false"><datalist id="pc-refs">${L.map((r) => `<option value="${esc(r)}">`).join("")}</datalist>`;
      if (pc.ref && !schema.pieces.some((q) => q.ref === pc.ref && !M.TYPES[q.type].lien) && !/^contact_th/.test(pc.type)) h += `<p style="color:var(--warn);font-size:.85rem">Il n'y a pas encore d'appareil ${esc(pc.ref)} sur la feuille${L.length ? ` (appareils possibles : ${L.map(esc).join(", ")})` : ""}.</p>`;
    } else if (T.pref) h += `<label class="ch" for="pc-ref">Repère</label><input type="text" id="pc-ref" data-ch="ref" value="${esc(pc.ref)}" autocomplete="off" maxlength="12" spellcheck="false">`;
    if (T.p.nom !== undefined) h += `<label class="ch" for="pc-nom">${T.cat === "cmd" && !/^(bp_no|bp_nf|arret_urgence|selecteur|interrupteur)$/.test(pc.type) || pc.type === "electrovanne" ? "Nom (facultatif)" : "Nom sur l'armoire (facultatif)"}</label><input type="text" id="pc-nom" data-ch="nom" value="${esc(P.nom)}" maxlength="16" autocomplete="off" placeholder="${pc.type === "voyant" ? "Défaut, En marche…" : pc.type === "bobine" ? "Montée, Pompe 1…" : /^(automate|variateur)$/.test(pc.type) ? "Automate, Variateur…" : "Marche, Arrêt…"}">`;
    if (M.AVEC_NUM.indexOf(pc.type) >= 0 && !/^contact_th/.test(pc.type)) h += `<label class="ch" for="pc-num">Numéros des bornes</label><input type="text" id="pc-num" data-ch="num" value="${esc(P.num)}" maxlength="9" autocomplete="off" placeholder="13-14">`;
    if (pc.type === "commutateur") {   // les positions de la manette, celle où ce contact se ferme, celle du départ
      const L = M.positions(pc);
      h += `<label class="ch" for="pc-positions">Positions (séparées par /)</label><input type="text" id="pc-positions" data-ch="positions" value="${esc(P.positions)}" maxlength="40" spellcheck="false">`
        + `<label class="ch" for="pc-ferme">Ce contact est fermé en position</label><select id="pc-ferme" data-ch="ferme">${L.map((v) => option(v, v, P.ferme)).join("")}</select>`
        + `<label class="ch" for="pc-depart">Au départ, la manette est sur</label><select id="pc-depart" data-ch="depart">${L.map((v) => option(v, v, P.depart)).join("")}</select>`
        + `<p class="discret">Les positions et la position de départ valent pour tous les contacts au repère ${esc(pc.ref || "?")} : c'est la même manette.</p>`;
    }
    if (pc.type === "inter_sect") h += `<label class="ch" for="pc-etat">Au départ, il est</label><select id="pc-etat" data-ch="etat">${option("ferme", "fermé (en service)", P.etat)}${option("ouvert", "ouvert (cadenassé)", P.etat)}</select>`
      + `<p class="discret">Deux symboles au même repère : six pôles, manœuvrés ensemble (IP1 coupe les deux bobinages du moteur deux vitesses). Un contact au même repère suit la poignée.</p>`;
    if (pc.type === "transfo3") h += `<label class="ch" for="pc-coup">Couplage</label><select id="pc-coup" data-ch="couplage">${option("Yy0", "400 V / 400 V, de séparation (îlot IT)", P.couplage)}${option("Dyn11", "Dyn11 : triangle / étoile et neutre (2N)", P.couplage)}</select>`
      + (P.couplage === "Dyn11" ? `<div class="deux"><div><label class="ch" for="pc-u2">Secondaire, entre phases (V)</label><select id="pc-u2" data-ch="u2">${[230, 400].map((v) => option(v, v + " V", Number(P.u2) || 230)).join("")}</select></div><div><label class="ch" for="pc-ucc">Tension de court-circuit (%)</label><input type="number" id="pc-ucc" data-ch="ucc" value="${esc(P.ucc)}" min="1" max="20" step="0.5" inputmode="decimal"></div></div>` : "")
      + `<label class="ch" for="pc-kva">Puissance (kVA)</label><input type="number" id="pc-kva" data-ch="kva" value="${esc(P.kva)}" min="0.1" max="1000" step="0.05" inputmode="decimal">`
      + (P.couplage === "Dyn11" ? `<p class="discret">Son neutre 2N est relié à la terre : le secondaire est un réseau TN (un défaut d'isolement est un court-circuit, la protection déclenche). Le triangle du primaire garde les courants de rang 3 : ils circulent dans les enroulements et ne remontent pas au réseau.</p>`
        : `<p class="discret">Son secondaire est un îlot isolé de la terre (schéma IT) : un premier défaut d'isolement d'un récepteur de l'îlot ne coupe rien, le contrôleur d'isolement branché sur l'îlot le signale ; un deuxième, sur une autre phase, est un court-circuit.</p>`);
    if (pc.type === "selecteur") h += `<label class="ch" for="pc-contact">Contact</label><select id="pc-contact" data-ch="contact">${option("no", "à fermeture (fermé en position 1)", P.contact)}${option("nf", "à ouverture (ouvert en position 1)", P.contact)}</select>`;
    if (GRANDEUR.test(pc.type)) {   // pressostat, niveau, thermostat : contact, seuil, différentiel, réarmement, la partie opérative
      const niv = pc.type === "flotteur", u = pc.type === "pressostat" ? "bar" : niv ? "%" : "°C", g = pc.type === "pressostat" ? "la pression" : niv ? "l'eau" : "la température";
      const DONNE = pc.type === "pressostat" ? /^(chaudiere|surpresseur)$/ : niv ? /^(chaudiere|cuve|station|injection)$/ : /^(chaudiere|four)$/;
      const pos = [...new Set(schema.pieces.filter((q) => DONNE.test(q.type) && q.ref).map((q) => q.ref))];
      const nbG = (k, lib, max, pas) => `<label class="ch" for="pc-${k}">${lib}</label><input type="number" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" min="0" max="${max}" step="${pas}" inputmode="decimal">`;
      const sl = Number(P.seuil) || 0, bas = Math.max(0, sl - (Number(P.ecart) || 0));
      h += `<label class="ch" for="pc-contact">Contact</label><select id="pc-contact" data-ch="contact">${option("no", niv ? "à fermeture : fermé dans l'eau" : "à fermeture : se ferme au seuil", P.contact)}${option("nf", niv ? "à ouverture : ouvert dans l'eau" : "à ouverture : s'ouvre au seuil", P.contact)}</select>`
        + `<div class="deux"><div>${nbG("seuil", `Seuil (${u})`, niv ? 115 : 1500, niv ? 1 : pc.type === "pressostat" ? 0.1 : 1)}</div><div>${nbG("ecart", `Différentiel (${u})`, niv ? 100 : 1000, niv ? 1 : pc.type === "pressostat" ? 0.1 : 1)}</div></div>`
        + `<label class="ch" for="pc-rearm">Réarmement</label><select id="pc-rearm" data-ch="rearm">${option("auto", "automatique (régulation)", P.rearm)}${option("manuel", "manuel (sécurité)", P.rearm)}</select>`
        + `<label class="ch" for="pc-po">Monté sur</label><select id="pc-po" data-ch="po">${option("", pos.length === 1 ? `la seule partie opérative (${pos[0]})` : pos.length ? "choisis la partie opérative" : "rien : on l'actionne à la main", P.po)}${pos.map((r) => option(r, r, P.po)).join("")}${P.po && pos.indexOf(P.po) < 0 ? option(P.po, P.po + " (pas sur la feuille)", P.po) : ""}</select>`
        + `<p class="discret">${niv ? `Actionné (électrode dans l'eau) quand l'eau monte à ${nf(sl)} %, il revient au repos quand elle descend sous ${nf(bas)} %.` : `Actionné quand ${g} atteint ${nf(sl)} ${u}, il revient au repos à ${nf(bas)} ${u}.`}${P.rearm === "manuel" ? ` Sécurité (réarmement manuel) : ${niv ? "quand l'eau passe sous le seuil" : "au seuil"}, il reste en défaut jusqu'à ce qu'on le réarme.` : ""}</p>`;
    }
    if (P.tension !== undefined) h += `<label class="ch" for="pc-tension">Tension ${pc.type === "voyant" ? "du voyant" : pc.type === "avertisseur" ? "de l'avertisseur" : pc.type === "luminaire" ? "du luminaire" : pc.type === "rm4" ? "d'alimentation (A1-A2)" : "de la bobine"}</label><select id="pc-tension" data-ch="tension">${M.TENSIONS.map((t) => option(t.id, t.nom, P.tension)).join("")}</select>`;
    if (P.delai !== undefined) h += `<label class="ch" for="pc-delai">Retard (en secondes)</label><input type="number" id="pc-delai" data-ch="delai" value="${esc(P.delai)}" min="0.1" max="600" step="0.5" inputmode="decimal">`;
    if (P.couleur !== undefined) h += `<label class="ch" for="pc-couleur">Couleur</label><select id="pc-couleur" data-ch="couleur">${M.COULEURS.map((c) => option(c.id, `${c.nom} (${c.code})`, P.couleur)).join("")}</select>`;
    if (pc.type === "reseau") h += `<label class="ch" for="pc-source">Source</label><select id="pc-source" data-ch="source">${option("reseau", "le réseau de distribution", P.source)}${option("groupe", "un groupe électrogène", P.source)}</select>`
      + (P.source === "groupe" ? `<label class="ch" for="pc-kva">Puissance du groupe (kVA)</label><input type="number" id="pc-kva" data-ch="kva" value="${esc(P.kva)}" min="1" max="2000" step="1" inputmode="decimal"><p class="discret">Courant nominal : ${nf(((+P.kva || 20) * 1000) / (Math.sqrt(3) * 400), 1)} A. Il cale si les moteurs lui demandent plus de 3 fois : <b>${Math.round((3 * (+P.kva || 20) * 1000) / (Math.sqrt(3) * 400))} A</b>.</p>` : "");
    if (pc.type === "reseau") h += `<label class="ch" for="pc-slt">Schéma de liaison à la terre</label><select id="pc-slt" data-ch="slt">${option("TT", "TT : neutre à la terre, masses à leur propre terre (différentiel obligatoire)", P.slt)}${option("TN-S", "TN-S : masses reliées au neutre par le PE (un défaut = un court-circuit)", P.slt)}${option("IT", "IT : neutre isolé (premier défaut sans coupure, contrôleur d'isolement)", P.slt)}</select>`
      + (P.slt === "TT" ? `<div class="deux"><div><label class="ch" for="pc-ra">Terre des masses Ra (Ω)</label><input type="number" id="pc-ra" data-ch="ra" value="${esc(P.ra)}" min="0.1" max="1000" step="1" inputmode="decimal"></div><div><label class="ch" for="pc-rn">Terre du neutre Rn (Ω)</label><input type="number" id="pc-rn" data-ch="rn" value="${esc(P.rn)}" min="0.1" max="1000" step="1" inputmode="decimal"></div></div><p class="discret">Défaut d'isolement : Id = 230 / (Ra + Rn) = ${nf(230 / ((+P.ra || 20) + (+P.rn || 10)), 1)} A ; la carcasse monte à Ra × Id = ${nf((230 * (+P.ra || 20)) / ((+P.ra || 20) + (+P.rn || 10)), 0)} V.</p>` : "");
    if (pc.type === "differentiel") h += `<label class="ch" for="pc-poles">Nombre de pôles</label><select id="pc-poles" data-ch="poles">${option(2, "2 pôles (phase et neutre)", P.poles)}${option(3, "3 pôles (trois phases)", P.poles)}${option(4, "4 pôles (trois phases et neutre)", P.poles)}</select>
      <label class="ch" for="pc-idn">Sensibilité IΔn</label><select id="pc-idn" data-ch="idn">${[30, 100, 300, 500, 1000].map((v) => option(v, v + " mA" + (v === 30 ? " (protège les personnes)" : v === 300 ? " (protège l'installation)" : ""), P.idn)).join("")}</select>`;
    if (pc.type === "disjoncteur") h += `<label class="ch" for="pc-poles">Nombre de pôles</label><select id="pc-poles" data-ch="poles">${[1, 2, 3, 4].map((n) => option(n, n + (n > 1 ? " pôles" : " pôle") + (n === 4 ? " (N, L1, L2, L3)" : ""), P.poles)).join("")}</select>`;
    if (pc.type === "poles") h += `<label class="ch" for="pc-pn">Nombre de pôles</label><select id="pc-pn" data-ch="n">${option(3, "3 pôles", +P.n === 4 ? 4 : 3)}${option(4, "4 pôles (le premier : le neutre)", +P.n === 4 ? 4 : 3)}</select>`;
    if (pc.type === "inter_sect") h += `<label class="ch" for="pc-ipoles">Nombre de pôles</label><select id="pc-ipoles" data-ch="poles">${option(3, "3 pôles", +P.poles === 4 ? 4 : 3)}${option(4, "4 pôles (le premier : le neutre)", +P.poles === 4 ? 4 : 3)}</select>`;
    if (pc.type === "self" || pc.type === "self3") h += `<label class="ch" for="pc-mh">Inductance (mH)</label><input type="number" id="pc-mh" data-ch="mH" value="${esc(P.mH)}" min="0.01" max="5000" step="0.1" inputmode="decimal"><p class="discret">À 50 Hz : X = L·ω = ${nf((2 * Math.PI * 50 * (Number(P.mH) || 0)) / 1000, 2)} Ω ; au rang 5 (250 Hz), cinq fois plus.</p>`;
    if (pc.type === "condensateur") h += `<label class="ch" for="pc-uf">Capacité (µF)</label><input type="number" id="pc-uf" data-ch="uF" value="${esc(P.uF)}" min="0.01" max="10000" step="0.1" inputmode="decimal"><p class="discret">À 50 Hz : X = 1 / (C·ω) = ${nf(1 / (2 * Math.PI * 50 * (Number(P.uF) || 1) * 1e-6), 0)} Ω. Avec une self L, le filtre est accordé sur f = 1 / (2π√(LC)).</p>`;
    if (pc.type === "gradateur") h += `<label class="ch" for="pc-gcde">Commande</label><select id="pc-gcde" data-ch="commande">${option("", "un bouton et une molette (à la main)", P.commande || "")}${option("0-10V", "une entrée 0-10 V (bornes 6 +, 5 −)", P.commande || "")}</select>`
      + (P.commande === "0-10V" ? `<p class="discret">La tension entre ses bornes 6 (+) et 5 (−), de 0 à 10 V (la sortie analogique d'un automate : %QW0.10 du TSX 37, AQ0 des autres) règle la lampe : éteinte sous 0,5 V, à fond à 10 V. La lampe qu'il commande le nomme (réglage « Gradateur » du luminaire).</p>` : `<label class="ch" for="pc-gpos">Molette au départ (%)</label><input type="number" id="pc-gpos" data-ch="pos" value="${esc(P.pos)}" min="0" max="100" step="5" inputmode="decimal"><label class="ch" for="pc-getat">Au départ, il est</label><select id="pc-getat" data-ch="etat">${option("eteint", "éteint", P.etat)}${option("allume", "allumé", P.etat)}</select><p class="discret">La lampe qu'il commande le nomme (réglage « Gradateur » du luminaire). À 50 %, l'angle d'amorçage est de 82° : la lampe reçoit ${Math.round((1 - (82.5 / 180) + Math.sin(2 * 82.5 * Math.PI / 180) / (2 * Math.PI)) * 100)} % de sa puissance.</p>`);
    if (pc.type === "mesure") h += `<label class="ch" for="pc-mpoles">Conducteurs</label><select id="pc-mpoles" data-ch="poles">${[1, 2, 3, 4].map((n) => option(n, n + (n > 1 ? " conducteurs" : " conducteur"), P.poles)).join("")}</select>`
      + `<label class="ch" for="pc-mneutre">Le premier conducteur</label><select id="pc-mneutre" data-ch="neutre">${option("non", "une phase (un cavalier)", P.neutre)}${option("oui", "le neutre (une boucle, pas de cavalier)", P.neutre)}</select>`
      + `<label class="ch" for="pc-mcourant">Courant</label><select id="pc-mcourant" data-ch="courant">${option("oui", "douilles et cavaliers (tension et courant)", P.courant)}${option("non", "douilles seulement (la tension)", P.courant)}</select><p class="discret">Deux conducteurs sans neutre : la tension se mesure entre les deux (un circuit d'éclairage). Le nom (« U1 I1 ») s'écrit à côté.</p>`;
    if (pc.type === "ventilateur") h += `<label class="ch" for="pc-vw">Puissance (W)</label><input type="number" id="pc-vw" data-ch="watts" value="${esc(P.watts)}" min="1" max="2000" step="1" inputmode="decimal">`;
    if (pc.type === "mn") h += `<p class="discret">Elle porte le repère de son disjoncteur (Q1…). Tant qu'elle n'est pas alimentée, il ne se ferme pas ; elle perd sa tension, il s'ouvre.</p>`;
    if (P.cal !== undefined) h += `<label class="ch" for="pc-cal">${pc.type === "thermique" || pc.type === "disj_moteur" ? "Réglage du thermique Ir (A)" : "Calibre (A)"}</label><input type="number" id="pc-cal" data-ch="cal" value="${esc(P.cal)}" min="0.1" max="1000" step="0.5" inputmode="decimal">`;
    if (pc.type === "alim") h += `<label class="ch" for="pc-pot">Potentiel</label><select id="pc-pot" data-ch="pot">${M.POTENTIELS.map((p) => option(p.id, `${p.nom} · ${p.aide}`, P.pot)).join("")}</select>`;
    if (pc.type === "transfo") h += `<label class="ch" for="pc-prim">Primaire</label><select id="pc-prim" data-ch="prim">${[400, 230].map((v) => option(v, v + " V", P.prim)).join("")}</select><label class="ch" for="pc-sec">Secondaire</label><select id="pc-sec" data-ch="sec">${[24, 48, 230].map((v) => option(v, v + " V", P.sec)).join("")}</select>`;
    if (pc.type === "condensateurs") h += `<label class="ch" for="pc-q">Puissance réactive fournie (kvar)</label><select id="pc-q" data-ch="q">${KVAR.concat(KVAR.indexOf(Number(P.q)) < 0 ? [Number(P.q)] : []).sort((a, b) => a - b).map((v) => `<option value="${v}"${Number(P.q) === v ? " selected" : ""}>${nf(v, v % 1 ? 1 : 0)} kvar</option>`).join("")}</select><p class="discret">Sous 400 V, elle fait passer ${nf(((Number(P.q) || 0) * 1000) / (Math.sqrt(3) * 400), 1)} A par phase. Pour passer de tan φ à tan φ' : Q = P × (tan φ − tan φ').</p>`;
    if (pc.type === "panneaux") h += `<div class="deux"><div><label class="ch" for="pc-nb">Nombre de panneaux</label><input type="number" id="pc-nb" data-ch="nb" value="${esc(P.nb)}" min="1" max="30" step="1" inputmode="numeric"></div><div><label class="ch" for="pc-wc">Puissance d'un panneau</label><select id="pc-wc" data-ch="wc">${choix(SOL_L.WC, P.wc, " Wc")}</select></div></div>
      <p class="discret">La chaîne : <b>${nf((P.nb * P.wc) / 1000, 2)} kWc</b>, environ <b>${nf(P.nb * 37.5, 0)} V</b> à vide.${P.nb * 37.5 > 1000 ? ` <span style="color:var(--bad)">Plus que les 1000 V d'un onduleur : fais deux chaînes.</span>` : ""}</p>`;
    if (pc.type === "parafoudre") h += `<label class="ch" for="pc-poles">Conducteurs protégés</label><select id="pc-poles" data-ch="poles">${option(1, "1 pôle", P.poles)}${option(2, "2 pôles (+ et −, ou phase et neutre)", P.poles)}${option(3, "3 pôles (trois phases)", P.poles)}${option(4, "4 pôles (trois phases et neutre)", P.poles)}</select>`;
    if (pc.type === "onduleur") h += `<label class="ch" for="pc-kva">Puissance (kVA)</label><select id="pc-kva" data-ch="kva">${choix(SOL_L.ONDULEURS, P.kva, " kVA")}</select>
      <label class="ch" for="pc-phases">Côté réseau</label><select id="pc-phases" data-ch="phases">${option(3, "triphasé (L1, L2, L3, N, PE)", P.phases)}${option(1, "monophasé (L, N, PE)", P.phases)}</select>
      <label class="ch" for="pc-hybride">Batterie</label><select id="pc-hybride" data-ch="hybride">${option("oui", "hybride (bornes BAT+ et BAT−)", P.hybride)}${option("non", "sans batterie", P.hybride)}</select>`;
    if (pc.type === "batterie") h += `<div class="deux"><div><label class="ch" for="pc-kwh">Énergie stockée</label><select id="pc-kwh" data-ch="kwh">${choix(SOL_L.BATTERIES.filter((v) => v > 0), P.kwh, " kWh")}</select></div><div><label class="ch" for="pc-u">Tension</label><select id="pc-u" data-ch="u">${choix([48, 200, 400], P.u, " V")}</select></div></div>`;
    if (pc.type === "irve") { const mono = Number(P.kw) <= 7.4, amp = Math.round(mono ? (P.kw * 1000) / 230 : (P.kw * 1000) / (Math.sqrt(3) * 400));
      h += `<label class="ch" for="pc-kw">Puissance de la borne</label><select id="pc-kw" data-ch="kw">${choix(SOL_L.BORNES.filter((v) => v > 0), P.kw, " kW")}</select>
      <p class="discret">${mono ? "Monophasée" : "Triphasée"} : <b>${amp} A</b> par phase. Disjoncteur de <b>${amp <= 16 ? 20 : 40} A</b>, différentiel <b>30 mA</b>.</p>`; }
    if (pc.type === "moteur2v") { const iv = (x) => nf(((Number(x) || 2.2) * 1000) / (Math.sqrt(3) * 400 * 0.8 * 0.82), 1); h += `<label class="ch" for="pc-pv">Puissance utile en petite vitesse (kW)</label><input type="number" id="pc-pv" data-ch="pv" value="${esc(P.pv)}" min="0.06" max="400" step="0.01" inputmode="decimal"><label class="ch" for="pc-puissance">Puissance utile en grande vitesse (kW)</label><input type="number" id="pc-puissance" data-ch="puissance" value="${esc(P.puissance)}" min="0.06" max="400" step="0.01" inputmode="decimal"><p class="discret">Pour la pince ampèremétrique : In ≈ ${iv(P.pv)} A en petite vitesse, ${iv(P.puissance)} A en grande vitesse (400 V, cos φ 0,8, rendement 0,82). Un relais thermique par vitesse, réglé sur son courant.</p>`; }
    if (pc.type === "moteur" || pc.type === "moteur6") h += `<label class="ch" for="pc-puissance">Puissance utile (kW)</label><input type="number" id="pc-puissance" data-ch="puissance" value="${esc(P.puissance)}" min="0.06" max="400" step="0.01" inputmode="decimal"><p class="discret">Pour la pince ampèremétrique : In ≈ ${nf(((Number(P.puissance) || 2.2) * 1000) / (Math.sqrt(3) * 400 * 0.8 * 0.82), 2)} A sous 400 V.</p>`;
    if (pc.type === "moteur6") h += `<label class="ch" for="pc-plaque">Plaque signalétique</label><select id="pc-plaque" data-ch="plaque">${option("400/690", "400 V / 690 V (étoile-triangle sur 400 V)", P.plaque)}${option("230/400", "230 V / 400 V (étoile sur 400 V)", P.plaque)}</select>`;
    if (pc.type === "automate") {
      const a230 = P.alim === "230";
      const z = P.modele === "zelio", ts = P.modele === "tsx", tw = P.modele === "twido";
      h += `<label class="ch" for="pc-modele">Modèle</label><select id="pc-modele" data-ch="modele">${option("", "automate 8 entrées, 8 sorties (comme un M221)", P.modele)}${option("zelio", "module logique 12 entrées, 8 sorties, 24 V continu (Zelio SR1A201BD)", P.modele)}${option("tsx", "TSX 37 : 16 entrées, 12 sorties, une entrée 4-20 mA (le Ciné 3S)", P.modele)}${option("twido", "Twido TWDLMDA20DRT : 12 entrées, 8 sorties (le monte-charge)", P.modele)}</select>`;
      if (tw) h += `<p class="discret">+24V et 0V : son alimentation. Une entrée vaut 1 quand elle reçoit le +24 V (par rapport à COM, au 0 V) : %I0.0 à %I0.11. %Q0.0 et %Q0.1 sont à transistors : ils donnent le +24 V de COM+ (−V au 0 V). Les sorties à relais : %Q0.2 à %Q0.4 sur COM1, %Q0.5 et %Q0.6 sur COM2, %Q0.7 sur COM3.</p>`;
      if (ts) h += `<p class="discret">+24V et 0V : son alimentation. Une entrée vaut 1 quand elle reçoit le +24 V (par rapport à COM, au 0 V) : %I0.0 à %I0.15. Les sorties à relais %Q0.0 à %Q0.3 ont le commun C0, %Q0.4 à %Q0.7 le commun C1, %Q0.8 à %Q0.11 le commun C2. %IW3.0 lit un transmetteur 4-20 mA (son + au +24 V, son − sur la borne) : de 0 (4 mA) à 10000 (20 mA). Les mots %MW se lisent et s'écrivent en texte structuré.</p>`;
      if (!z && !ts && !tw) h += `<label class="ch" for="pc-alim">Alimentation et entrées</label><select id="pc-alim" data-ch="alim">${option("24", "24 V continu (comme un Twido, un M221)", P.alim)}${option("230", "230 V alternatif (comme un Zelio, une LOGO! 230RCE)", P.alim)}</select>`;
      h += `<p class="discret">${z ? "+ et − : alimentation en 24 V continu. Une entrée vaut 1 quand elle reçoit le +24 V (par rapport au −) : I1 à I9, IA, IB, IC sont %I0.0 à %I0.11 dans le programme. Chaque sortie Q1 à Q8 (%Q0.0 à %Q0.7) est un contact de relais à elle, entre ses bornes 1 et 2." : a230 ? "L et N : alimentation en 230 V. Une entrée vaut 1 quand elle reçoit la phase (230 V par rapport à N) : phase → bouton → %I0.x, sans COM." : "+24V et 0V : alimentation. COM : commun des entrées (au 0 V)."}${z ? "" : " C0 : commun des sorties %Q0.0 à %Q0.3 ; C1 : de %Q0.4 à %Q0.7. AQ0 : sortie 0-10 V (%QW0)."}</p>`;
    }
    if (pc.type === "demarreur") {
      const nbD = (k, lib, min, max, pas) => `<label class="ch" for="pc-${k}">${lib}</label><input type="number" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" min="${min}" max="${max}" step="${pas}" inputmode="decimal">`;
      const k = Number(P.ilt) || 3.5, duree = (Number(P.acc) || 5) * Math.max(1, (3 / k) * (3 / k));
      h += `<div class="deux"><div>${nbD("acc", "Rampe de démarrage ACC (s)", 0.5, 120, 0.5)}</div><div>${nbD("dec", "Arrêt DEC (s, 0 = roue libre)", 0, 120, 0.5)}</div></div>
        <label class="ch" for="pc-ilt">Limite de courant ILt</label><select id="pc-ilt" data-ch="ilt">${[2, 2.5, 3, 3.5, 4, 5].map((v) => option(v, `${nf(v)} In (${Math.round(v * 100)} % du courant nominal)`, P.ilt)).join("")}</select>
        <p class="discret">Au démarrage, le courant reste à <b>${nf(k)} In</b> ; le démarrage dure ${nf(duree, 1)} s${k < 3 ? " : sous 3 In, le moteur a moins de couple, il met plus longtemps" : ""}. R1A-R1C : fermé quand le démarreur est prêt ; R2A-R2C : fermé quand le démarrage est fini. Le +24V et le COM alimentent RUN.</p>`;
    }
    if (pc.type === "variateur") {
      const nb = (k, lib, min, max, pas, aide) => `<label class="ch" for="pc-${k}">${lib}</label><input type="number" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" min="${min}" max="${max}" step="${pas}" inputmode="decimal"${aide ? ` title="${esc(aide)}"` : ""}>`;
      h += `<label class="ch" for="pc-vref">Consigne de vitesse</label><select id="pc-vref" data-ch="ref">${option("AI1", "entrée AI1 (0-10 V : potentiomètre ou automate)", P.ref)}${option("molette", "molette du variateur (réglée pendant la simulation)", P.ref)}${option("pid", "régulation PID (retour : transmetteur 4-20 mA sur AI3)", P.ref)}</select>
        ${P.ref === "pid" ? (() => { const tr = schema.pieces.find((q) => q.type === "transmetteur"), PT = tr ? M.parametres(tr) : null, ech = PT ? (PT.mesure === "niveau" ? ` (${nf(Number(P.rpi) || 0)} % de niveau)` : ` (${nf(((Number(P.rpi) || 0) * (Number(PT.etendue) || 10)) / 100)} bar avec ${esc(tr.ref)}, 0-${nf(Number(PT.etendue) || 10)} bar)`) : "";
          return `<div class="deux">${nb("rpi", "Consigne rPI (% de l'étendue)", 0, 100, 1)}${nb("rpg", "Gain proportionnel P (rPG)", 0, 100, 0.1)}</div><div class="deux">${nb("rig", "Gain intégral I (rIG, en 1/s)", 0, 100, 0.1)}${nb("rdg", "Gain dérivé D (rdG, en s)", 0, 100, 0.05)}</div>
          <div class="deux"><div><label class="ch" for="pc-vmode">Mode</label><select id="pc-vmode" data-ch="mode">${option("auto", "automatique (il régule)", P.mode)}${option("manu", "manuel (vitesse imposée)", P.mode)}</select></div><div>${nb("man", "Vitesse en manuel (% de HSP)", 0, 100, 5)}</div></div>
          <p class="discret">Consigne : ${nf(Number(P.rpi) || 0)} %${ech}. La sortie du PID (en % de HSP) = P × erreur + I × l'erreur accumulée chaque seconde − D × la vitesse de la mesure. Sans I, il reste une erreur ; trop de I, la mesure dépasse ; trop de P, elle oscille. Tu peux aussi les changer pendant la simulation, sur la carte du variateur.</p>`; })() : ""}
        <div class="deux">${nb("hsp", "Grande vitesse HSP (Hz)", 1, 100, 1)}${nb("lsp", "Petite vitesse LSP (Hz)", 0, 100, 1)}</div>
        <div class="deux">${nb("acc", "Accélération ACC (s)", 0.1, 600, 0.1, "temps pour aller de 0 à 50 Hz")}${nb("dec", "Décélération DEC (s)", 0.1, 600, 0.1, "temps pour aller de 50 Hz à 0")}</div>
        <label class="ch" for="pc-r2">Relais R2</label><select id="pc-r2" data-ch="r2">${option("", "non affecté", P.r2)}${option("frein", "logique de frein (levage) : R2A-R2C fermé de l'ordre de marche à l'arrêt", P.r2)}</select>
        <details class="pn-plus"><summary>Vitesses présélectionnées</summary><div class="deux">${nb("sp2", "SP2 : LI3 (Hz)", 0, 100, 1)}${nb("sp3", "SP3 : LI4 (Hz)", 0, 100, 1)}</div>${nb("sp4", "SP4 : LI3 et LI4 (Hz)", 0, 100, 1)}<p class="discret">Une vitesse présélectionnée remplace la consigne AI1 (ou la molette).</p></details>
        <p class="discret">R1A-R1C : contact fermé quand le variateur est prêt (sous tension, sans défaut). Le +24V et le COM du variateur alimentent ses entrées LI.</p>`;
    }
    if (pc.type === "regulateur") {
      const nbR = (k, lib, min, max, pas) => `<label class="ch" for="pc-${k}">${lib}</label><input type="number" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" min="${min}" max="${max}" step="${pas}" inputmode="decimal">`;
      h += nbR("sp", "Consigne (°C)", 0, 1500, 1) + `<div class="deux"><div><label class="ch" for="pc-rmode">Mode</label><select id="pc-rmode" data-ch="mode">${option("auto", "automatique (il régule)", P.mode)}${option("manu", "manuel (sortie imposée)", P.mode)}</select></div><div>${nbR("man", "Sortie en manuel (%)", 0, 100, 5)}</div></div>`
        + `<div class="deux">${nbR("xp", "Bande proportionnelle Xp (°C)", 0.5, 1000, 0.5)}${nbR("ti", "Temps d'intégrale Ti (s, 0 : sans)", 0, 3600, 1)}</div><div class="deux">${nbR("td", "Temps de dérivée Td (s)", 0, 3600, 0.5)}${nbR("cycle", "Période de la sortie (s)", 0.2, 60, 0.1)}</div>
        <p class="discret">Sortie (%) = 100 / Xp × (erreur + l'erreur accumulée / Ti − Td × la vitesse de la mesure). Plus Xp est petite, plus la régulation est vive ; sans Ti, il reste une erreur ; Td freine avant la consigne. La sortie s'allume, sur chaque période, une part égale à la sortie du PID. En manuel, la sortie est imposée (boucle ouverte) : c'est l'essai pour identifier le four (gain, constante de temps, retard).</p>`;
    }
    if (pc.type === "compteur") h += `<label class="ch" for="pc-litres">Une impulsion tous les</label><select id="pc-litres" data-ch="litres">${[1, 10, 100, 1000].map((v) => option(String(v), v + " litre" + (v > 1 ? "s" : ""), String(Number(P.litres) || 10))).join("")}</select><p class="discret">Son contact se ferme pendant le dernier tiers de chaque tranche de ${nf(Number(P.litres) || 10)} L. À 10 m³/h (2,8 L par seconde), une impulsion toutes les ${nf(Math.round(((Number(P.litres) || 10) / (10000 / 3600)) * 10) / 10)} s.</p>`;
    if (pc.type === "rm4") {   // relais de niveau : la station, l'électrode, la fonction, la sensibilité
      const pos = [...new Set(schema.pieces.filter((q) => q.type === "spbe" && q.ref).map((q) => q.ref))], sb = Number(P.sensib) || 10;
      h += `<label class="ch" for="pc-po">Station</label><select id="pc-po" data-ch="po">${option("", pos.length === 1 ? `la seule station (${pos[0]})` : pos.length ? "choisis la station" : "aucune station sur le schéma", P.po)}${pos.map((r) => option(r, r, P.po)).join("")}</select>`
        + `<label class="ch" for="pc-electrode">Électrode (bornes B1-B2)</label><select id="pc-electrode" data-ch="electrode">${[["bb", "NBB : bassin bas (20 %)"], ["bh", "NBH : bassin haut (80 %)"], ["rb", "NRB : réservoir bas (20 %)"], ["ri", "NRI : réservoir intermédiaire (50 %)"], ["rh", "NRH : réservoir haut (80 %)"]].map(([v, l]) => option(v, l, P.electrode)).join("")}</select>`
        + `<label class="ch" for="pc-fonction">Fonction (le sélecteur de la face avant)</label><select id="pc-fonction" data-ch="fonction">${option("vidange", "▲ vidange : le relais colle quand l'eau touche l'électrode", P.fonction)}${option("remplissage", "▼ remplissage : il colle quand elle ne la touche pas", P.fonction)}</select>`
        + `<label class="ch" for="pc-sensib">Sensibilité (kΩ, de 5 à 100)</label><input type="number" id="pc-sensib" data-ch="sensib" value="${esc(P.sensib)}" min="5" max="100" step="1" inputmode="numeric">`
        + `<p class="discret">Entre l'électrode et la masse de la cuve : environ 4 kΩ dans l'eau, 40 kΩ quand elle en sort, encore mouillée. ${sb > 40 ? "<b>Réglé à " + nf(sb) + " kΩ, il voit toujours de l'eau : il reste à 1.</b> " : ""}La station se règle à 10 kΩ. 15-18 : contact à fermeture (relais collé) ; 15-16 : à ouverture.</p>`;
    }
    if (pc.type === "teletrans") h += `<div class="deux">${[1, 2, 3, 4].map((k) => `<div><label class="ch" for="pc-e${k}">Alarme DI${k}</label><input type="text" id="pc-e${k}" data-ch="e${k}" value="${esc(P["e" + k] || "")}" maxlength="24" autocomplete="off" placeholder="${["Défaut", "Position", "Intrusion", "Niveau"][k - 1]}"></div>`).join("")}</div><p class="discret">Chaque contact sec qui se ferme entre DIx et COM envoie son alarme (son libellé) ; quand il s'ouvre, la fin d'alarme.</p>`;
    if (pc.type === "pompedos") h += `<div class="deux"><div><label class="ch" for="pc-dose">Dose par coup (mL)</label><input type="number" id="pc-dose" data-ch="dose" value="${esc(P.dose)}" min="0" max="1000" step="0.01" inputmode="decimal"></div><div><label class="ch" for="pc-cadence">Cadence maxi (coups/min)</label><input type="number" id="pc-cadence" data-ch="cadence" value="${esc(P.cadence)}" min="1" max="600" step="1" inputmode="numeric"></div></div><p class="discret">Un coup à chaque impulsion : avec un compteur à 10 L par impulsion et 0,2 mL par coup, le dosage est de 0,2 mL pour 10 L, soit 20 mL par m³.</p>`;
    if (pc.type === "luminaire") h += `<label class="ch" for="pc-techno">Technologie (la forme de son courant)</label><select id="pc-techno" data-ch="techno">${option("led", "LED (driver corrigé : presque sinusoïdal)", P.techno)}${option("halogene", "halogène (résistance pure)", P.techno)}${option("electronique", "lampe à ballast électronique (pointes de courant)", P.techno)}${option("magnetique", "lampe à ballast magnétique (en retard)", P.techno)}</select>`
      + `<label class="ch" for="pc-lgrad">Gradateur (son repère, facultatif)</label><input type="text" id="pc-lgrad" data-ch="gradateur" value="${esc(P.gradateur)}" list="pc-l-grad" autocomplete="off" maxlength="12" spellcheck="false"><datalist id="pc-l-grad">${[...new Set(schema.pieces.filter((q) => q.type === "gradateur" && q.ref).map((q) => q.ref))].map((x) => `<option value="${esc(x)}">`).join("")}</datalist>`;
    if (pc.type === "luminaire") h += `<div class="deux"><div><label class="ch" for="pc-watts">Puissance (W)</label><input type="number" id="pc-watts" data-ch="watts" value="${esc(P.watts)}" min="1" max="2000" step="1" inputmode="decimal"></div><div><label class="ch" for="pc-nb">Nombre de luminaires</label><input type="number" id="pc-nb" data-ch="nb" value="${esc(P.nb)}" min="1" max="30" step="1" inputmode="numeric"></div></div><p class="discret">Un symbole peut représenter plusieurs luminaires identiques en parallèle : ${Math.max(1, Number(P.nb) || 1)} × ${Math.max(1, Number(P.watts) || 36)} W.</p>`;
    if (pc.type === "prise") h += `<label class="ch" for="pc-charge">Appareil branché</label><select id="pc-charge" data-ch="charge">${[[0, "rien"], [60, "chargeur, ordinateur (60 W)"], [500, "caisse, écran, caméras (500 W)"], [1000, "aspirateur (1 kW)"], [2000, "bouilloire, radiateur (2 kW)"], [3500, "four, machine à laver (3,5 kW)"]].map(([v, t]) => option(String(v), t, String(Number(P.charge) || 0))).join("")}</select>`;
    if (pc.type === "baes") h += `<label class="ch" for="pc-autonomie">Autonomie</label><select id="pc-autonomie" data-ch="autonomie">${option("1", "1 heure (BAES d'évacuation)", String(P.autonomie))}${option("5", "5 heures (bloc pour locaux à sommeil)", String(P.autonomie))}</select>`
      + `<label class="ch" for="pc-btc">Bornes de télécommande</label><select id="pc-btc" data-ch="tc">${option("", "non", P.tc || "")}${option("oui", "oui (+ et −, vers une télécommande de BAES)", P.tc || "")}</select><p class="discret">En simulation, il s'allume quand son alimentation disparaît, s'il a été alimenté avant (sa batterie est chargée). La télécommande le met au repos (secteur coupé exprès) ou le rallume.</p>`;
    if (pc.type === "bruleur") h += `<label class="ch" for="pc-prevent">Durée du prébalayage (s)</label><input type="number" id="pc-prevent" data-ch="prevent" value="${esc(P.prevent)}" min="0" max="60" step="1" inputmode="decimal"><p class="discret">Avant d'allumer sa flamme, le ventilateur chasse du foyer les gaz qui pourraient exploser. Vraie chaudière : 30 s environ.</p>`;
    if (pc.type === "afficheur") {
      const nbA = (k, lib, min, max, pas) => `<label class="ch" for="pc-${k}">${lib}</label><input type="number" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" min="${min}" max="${max}" step="${pas}" inputmode="decimal">`;
      const fct = (k) => `<select id="pc-${k}" data-ch="${k}">${option("non", "pas utilisé", P[k])}${option("haut", "haut : fermé au-dessus du seuil", P[k])}${option("bas", "bas : fermé au-dessous du seuil", P[k])}</select>`;
      h += `<label class="ch" for="pc-entree">Entrée</label><select id="pc-entree" data-ch="entree">${option("mA", "4-20 mA (transmetteur)", P.entree)}${option("pt100", "PT100 (sonde de température)", P.entree)}</select>`
        + (P.entree === "pt100" ? "" : `<div class="deux"><div>${nbA("min", "Valeur affichée à 4 mA", 0, 100000, 0.1)}</div><div>${nbA("max", "Valeur affichée à 20 mA", 0, 100000, 0.1)}</div></div>`)
        + `<div class="deux"><div><label class="ch" for="pc-unite">Unité</label><input type="text" id="pc-unite" data-ch="unite" value="${esc(P.unite)}" maxlength="6" autocomplete="off"></div><div>${nbA("dec", "Décimales", 0, 3, 1)}</div></div>`
        + `<label class="ch" for="pc-f1">Relais R1 (11-14)</label>${fct("f1")}${P.f1 === "haut" || P.f1 === "bas" ? nbA("s1", `Seuil de R1 (${esc(P.unite || "")})`, 0, 100000, 0.1) : ""}`
        + `<label class="ch" for="pc-f2">Relais R2 (21-24)</label>${fct("f2")}${P.f2 === "haut" || P.f2 === "bas" ? nbA("s2", `Seuil de R2 (${esc(P.unite || "")})`, 0, 100000, 0.1) : ""}`
        + nbA("hyst", "Hystérésis des relais", 0, 1000, 0.1)
        + `<p class="discret">${P.entree === "pt100" ? "Il affiche la température de la sonde." : `La mesure = ${nf(Number(P.min) || 0)} + (courant − 4 mA) × ${nf(((Number(P.max) || 0) - (Number(P.min) || 0)) / 16, 3)} par mA. L'échelle doit être celle du transmetteur : un 0-16 bar sur un afficheur « 0 à 16 » donne 8,0 bar à 12 mA.`} Un relais « haut » se rouvre quand la mesure redescend de l'hystérésis ; « bas », quand elle remonte de l'hystérésis.</p>`;
    }
    if (pc.type === "chauffage") h += `<label class="ch" for="pc-puissance">Puissance (kW)</label><input type="number" id="pc-puissance" data-ch="puissance" value="${esc(P.puissance)}" min="0.06" max="400" step="0.1" inputmode="decimal"><p class="discret">Courant : ${nf(Math.round((((Number(P.puissance) || 2) * 1000) / (parseFloat(P.tension) || 230)) * 10) / 10)} A sous sa tension.</p>`;
    if (pc.type === "transmetteur") h += `<label class="ch" for="pc-tmes">Il mesure</label><select id="pc-tmes" data-ch="mesure">${option("pression", "une pression (PT)", P.mesure)}${option("niveau", "un niveau (LT), de 0 à 100 %", P.mesure)}${option("temperature", "une température (TT), de −50 à +50 °C", P.mesure)}</select>`
      + (P.mesure === "niveau" || P.mesure === "temperature" ? "" : `<label class="ch" for="pc-etendue">Étendue : de 0 à … bar</label><input type="number" id="pc-etendue" data-ch="etendue" value="${esc(P.etendue)}" min="0.1" max="1000" step="0.1" inputmode="decimal">`)
      + `<p class="discret">4 mA au bas de l'étendue, 20 mA en haut ; entre les deux, le courant est proportionnel à la mesure.</p>`;
    if (pc.type === "capteur3") h += `<label class="ch" for="pc-ctype">Type de sortie</label><select id="pc-ctype" data-ch="type">${option("PNP", "PNP : sortie au +24 V quand il détecte", P.type)}${option("NPN", "NPN : sortie au 0 V quand il détecte", P.type)}</select>
      <label class="ch" for="pc-cdet">Principe de détection</label><select id="pc-cdet" data-ch="detection">${option("inductif", "inductif : détecte les métaux", P.detection)}${option("capacitif", "capacitif : détecte aussi l'eau, le bois, le plastique…", P.detection)}${option("optique", "optique (cellule) : détecte tout objet qui coupe ou renvoie la lumière", P.detection)}</select>
      <label class="ch" for="pc-csortie">Fonction de sortie</label><select id="pc-csortie" data-ch="sortie">${option("NO", "NO : sortie active quand il détecte", P.sortie)}${option("NC", "NC : sortie active quand il ne détecte rien", P.sortie)}</select>
      <p class="discret">PNP : relie BK à une entrée de l'automate. NPN : la charge va du +24 V à BK.</p>`;
    if (T.cat === "po") {
      const refs = (f) => [...new Set(schema.pieces.filter(f).map((q) => q.ref).filter(Boolean))];
      const champRef = (k, lib, L) => `<label class="ch" for="pc-${k}">${lib}</label><input type="text" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" list="pc-l-${k}" autocomplete="off" maxlength="12" spellcheck="false"><datalist id="pc-l-${k}">${L.map((r) => `<option value="${esc(r)}">`).join("")}</datalist>`
        + (P[k] && !schema.pieces.some((q) => q.ref === P[k]) ? `<p style="color:var(--warn);font-size:.85rem;margin:2px 0 0">Il n'y a pas encore de ${esc(P[k])} sur la feuille.</p>` : "");
      const motL = refs((q) => /^moteur/.test(q.type)), capL = refs((q) => /^(fdc_no|fdc_nf|capteur|capteur3)$/.test(q.type));
      const nb = (k, lib, min, max, pas) => `<label class="ch" for="pc-${k}">${lib}</label><input type="number" id="pc-${k}" data-ch="${k}" value="${esc(P[k])}" min="${min}" max="${max}" step="${pas}" inputmode="decimal">`;
      if (pc.type === "chariot") h += champRef("moteur", "Moteur qui l'entraîne", motL) + `<label class="ch" for="pc-sens">Quand le moteur tourne dans le sens 1, le chariot va</label><select id="pc-sens" data-ch="sens">${option("1", "à droite", P.sens)}${option("2", "à gauche", P.sens)}</select>`
        + champRef("gauche", "Fin de course de gauche", capL) + champRef("droite", "Fin de course de droite", capL)
        + nb("duree", "Durée d'une course complète (s)", 0.5, 120, 0.5) + `<label class="ch" for="pc-depart">Au départ, le chariot est</label><select id="pc-depart" data-ch="depart">${option("gauche", "à gauche", P.depart)}${option("milieu", "au milieu", P.depart)}${option("droite", "à droite", P.depart)}</select>`;
      else if (pc.type === "tapis") h += champRef("moteur", "Moteur du tapis", motL) + `<label class="ch" for="pc-sens">Quand le moteur tourne dans le sens 1, les caisses vont</label><select id="pc-sens" data-ch="sens">${option("1", "vers la droite (vers le bac)", P.sens)}${option("2", "vers la gauche", P.sens)}</select>`
        + champRef("capteur", "Capteur qui voit passer les caisses", capL) + nb("duree", "Durée pour qu'une caisse fasse tout le tapis (s)", 1, 120, 0.5)
        + nb("ecart", "Écart entre deux caisses (% de la longueur du tapis)", 12, 100, 1) + nb("caisses", "Caisses dans le magasin (0 : sans fin)", 0, 999, 1);
      else if (pc.type === "tri") h += champRef("moteur", "Moteur du tapis", motL) + `<label class="ch" for="pc-sens">Quand le moteur tourne dans le sens 1, les caisses vont</label><select id="pc-sens" data-ch="sens">${option("1", "vers la droite (vers l'aiguillage)", P.sens)}${option("2", "vers la gauche", P.sens)}</select>`
        + champRef("capteur", "Cellule au bout du tapis (voit la caisse avant qu'elle tombe)", capL) + champRef("verin", "Électrovanne qui fait sortir le vérin", refs((q) => q.type === "electrovanne"))
        + champRef("rentre", "Fin de course : tige rentrée", capL) + champRef("sorti", "Fin de course : tige sortie", capL)
        + nb("course", "Durée d'une course du vérin (s)", 0.1, 10, 0.1) + nb("duree", "Durée pour qu'une caisse fasse tout le tapis (s)", 1, 120, 0.5)
        + nb("ecart", "Écart entre deux caisses (% de la longueur du tapis)", 12, 100, 1) + nb("caisses", "Caisses dans le magasin (0 : sans fin)", 0, 999, 1);
      else if (pc.type === "barriere") h += champRef("moteur", "Moteur de la lisse", motL) + `<label class="ch" for="pc-sens">Quand le moteur tourne dans le sens 1, la lisse</label><select id="pc-sens" data-ch="sens">${option("1", "se lève", P.sens)}${option("2", "se baisse", P.sens)}</select>`
        + champRef("haut", "Fin de course : barrière levée", capL) + champRef("bas", "Fin de course : barrière baissée", capL)
        + champRef("amont", "Boucle amont (la voiture arrive devant la lisse)", capL) + champRef("aval", "Boucle aval (la voiture est passée)", capL)
        + nb("duree", "Durée pour lever la lisse (s)", 0.5, 60, 0.5)
        + `<p class="discret" style="margin-bottom:0">Facultatif, pour les voir sur la machine en grand pendant la simulation :</p>`
        + champRef("badge", "Bouton du badge", refs((q) => /^bp_n[of]$/.test(q.type))) + champRef("vert", "Voyant du feu vert", refs((q) => q.type === "voyant")) + champRef("rouge", "Voyant du feu rouge", refs((q) => q.type === "voyant"));
      else if (pc.type === "montecharge") h += champRef("moteur", "Moteur du treuil", motL) + `<label class="ch" for="pc-sens">Quand le moteur tourne dans le sens 1, la cabine</label><select id="pc-sens" data-ch="sens">${option("1", "monte", P.sens)}${option("2", "descend", P.sens)}</select>`
        + champRef("bas", "Capteur : cabine en bas (étage 1)", capL) + champRef("haut", "Capteur : cabine en haut (étage 2)", capL)
        + champRef("ralbas", "Capteur de ralentissement, en bas", capL) + champRef("ralhaut", "Capteur de ralentissement, en haut", capL) + champRef("porte", "Contact de porte (actionné porte fermée)", capL)
        + champRef("frein", "Frein du treuil (facultatif)", refs((q) => q.type === "frein"))
        + nb("duree", "Durée d'une montée à 50 Hz (s)", 1, 120, 0.5) + `<label class="ch" for="pc-depart">Au départ, la cabine est</label><select id="pc-depart" data-ch="depart">${option("bas", "en bas", P.depart)}${option("haut", "en haut", P.depart)}</select>`
        + `<details class="pn-plus"${String(P.porte1 || P.porte2 || "").trim() ? " open" : ""}><summary>Comme le monte-charge du labo (deux portes palières)</summary>`
        + `<p class="discret">Avec une porte par étage, la cabine peut dépasser l'étage (jusqu'à ses butées) : les capteurs « en bas » et « en haut » s'actionnent avant l'étage, la décélération du variateur finit le trajet. Une porte ne s'ouvre que si la cabine est en face.</p>`
        + champRef("porte1", "Contact de la porte de l'étage 1 (actionné porte fermée)", capL) + champRef("porte2", "Contact de la porte de l'étage 2 (actionné porte fermée)", capL)
        + champRef("verrou1", "Contact de la porte de l'étage 1 actionné quand la cabine est en face", capL)
        + champRef("surbas", "Surcourse en bas", capL) + champRef("surhaut", "Surcourse en haut", capL) + champRef("machinerie", "Contact de la porte de la machinerie (actionné porte ouverte)", capL)
        + nb("avance", "Les capteurs de position s'actionnent avant l'étage de (% de la course)", 0, 45, 0.5) + `</details>`;
      else if (pc.type === "salle") {
        h += champRef("extraction", "Moteur de l'extraction (deux vitesses)", refs((q) => q.type === "moteur2v")) + champRef("soufflage", "Moteur du soufflage", refs((q) => q.type === "moteur"))
          + `<label class="ch" for="pc-chauffage">Résistances du chauffage (séparées par des virgules)</label><input type="text" id="pc-chauffage" data-ch="chauffage" value="${esc(P.chauffage)}" maxlength="40" spellcheck="false">`
          + `<label class="ch" for="pc-eclairage">Luminaires (facultatif)</label><input type="text" id="pc-eclairage" data-ch="eclairage" value="${esc(P.eclairage)}" maxlength="40" spellcheck="false">`
          + champRef("baes", "BAES de la salle (facultatif)", refs((q) => q.type === "baes"))
          + champRef("transmetteur", "Transmetteur de la sonde PT100 (4-20 mA, −50 à +50 °C)", refs((q) => q.type === "transmetteur")) + champRef("automate", "Automate TSX 37 du pupitre opérateur", refs((q) => q.type === "automate"))
          + `<div class="deux"><div>${nb("depart", "Température au départ (°C)", -20, 45, 0.5)}</div><div>${nb("exterieur", "Dehors (°C)", -20, 45, 1)}</div></div>` + nb("public", "Spectateurs au départ (0 à 200)", 0, 200, 10)
          + `<div class="deux"><div>${nb("consigne", "Consigne (°C, %MW201)", 5, 40, 1)}</div><div>${nb("ecart", "Écart PV ↔ GV (°C)", 0, 20, 0.1)}</div></div>` + nb("hyst", "Hystérésis du chauffage (°C)", 0, 10, 0.1)
          + `<p class="discret">Le pupitre opérateur écrit dans l'automate la consigne (%MW201, en °C), l'écart de ventilation (%MW202) et l'hystérésis du chauffage (%MW203), en dixièmes de °C, et affiche %MW200 (la température calculée par l'automate, en dixièmes de °C). Sa touche « Spectacle » écrit 1 dans %MW204 (la simulation du spectacle ; 0 : le mode manuel) ; il affiche le message %MW220 (0 à 7, de « Préparation du spectacle » à « Hors spectacle »).</p>`;
      }
      else if (pc.type === "harmotris") {
        h += champRef("porte", "Contact de porte (fin de course, actionné porte ouverte)", capL)
          + `<label class="ch" for="pc-hvent">Ventilateurs (séparés par des virgules)</label><input type="text" id="pc-hvent" data-ch="ventilateurs" value="${esc(P.ventilateurs)}" maxlength="40" spellcheck="false">`
          + `<label class="ch" for="pc-hhal">Lampes halogènes qui chauffent le coffret</label><input type="text" id="pc-hhal" data-ch="halogenes" value="${esc(P.halogenes)}" maxlength="40" spellcheck="false">`
          + champRef("neutre", "Point de mesure du neutre (l'afficheur)", refs((q) => q.type === "mesure")) + nb("ambiante", "Température de la salle (°C)", 0, 45, 1)
          + `<p class="discret">Le thermostat de surveillance (réglage « Monté sur » : ${esc(pc.ref || "PO1")}) suit la température du coffret. Les trois halogènes à fond (1,5 kW) : environ 43 °C avec les deux ventilateurs, 58 °C avec un seul ; sans eux, le seuil de 60 °C est atteint en moins d'une minute.</p>`;
      }
      else if (pc.type === "spbe") {
        const nbV = (k) => `<label class="ch" for="pc-${k}">Vanne ${k.toUpperCase()}</label><select id="pc-${k}" data-ch="${k}">${option("fermee", "fermée", P[k])}${option("ouverte", "ouverte", P[k])}</select>`;
        h += champRef("pompe1", "Moteur de P1 (puits → bassin)", motL) + champRef("pompe2", "Moteur de P2 (bassin → réservoir)", motL) + champRef("pompe3", "Moteur de P3 (bassin → réservoir, le renfort)", motL)
          + `<div class="deux"><div>${nb("puits", "Puits au départ (%)", 0, 100, 5)}</div><div>${nb("bassin", "Bassin au départ (%)", 0, 100, 5)}</div></div>` + nb("reservoir", "Réservoir au départ (%)", 0, 100, 5)
          + `<div class="deux"><div>${nbV("v1")}</div><div>${nbV("v2")}</div></div>` + nbV("v3")
          + `<p class="discret">Puits 60 L, bassin 25 L, réservoir 25 L. P1 débite 1,25 L/s, P2 et P3 0,5 L/s chacune ; V1 et V2 (la consommation) 0,35 L/s chacune, V3 (la vidange du bassin) 0,4 L/s. Les électrodes sont lues par les relais de niveau (U2 à U6 sur la platine).</p>`;
      }
      else if (pc.type === "station") h += champRef("pompe1", "Moteur de la pompe P1 (0,75 kW, débit double)", motL) + champRef("pompe2", "Moteur de la pompe P2 (0,37 kW)", motL) + champRef("pompe3", "Moteur de la pompe P3 (0,37 kW)", motL)
        + champRef("tbas", "Électrode très bas (10 %)", capL) + champRef("bas", "Électrode bas (30 %)", capL) + champRef("haut", "Électrode haut (70 %)", capL) + champRef("thaut", "Électrode très haut (90 %)", capL)
        + nb("duree", "Durée pour remplir la bâche vide avec P2 seule (s)", 1, 600, 1) + nb("conso", "Eau consommée au départ (% du débit des trois pompes)", 0, 100, 5) + nb("niveau", "Niveau d'eau au départ (%)", 0, 100, 5);
      else if (pc.type === "four") h += champRef("chauffage", "Résistance chauffante", refs((q) => q.type === "chauffage")) + champRef("sonde", "Sonde de température", refs((q) => q.type === "sonde"))
        + nb("tmax", "Température atteinte s'il chauffe tout le temps (°C)", 40, 1500, 10) + nb("duree", "Constante de temps (s)", 5, 3600, 1) + nb("retard", "Inertie de la résistance (s)", 1, 60, 1) + nb("depart", "Température de départ et de la pièce (°C)", -20, 60, 1);
      else if (pc.type === "silo") {
        const fdcL = refs((q) => /^(fdc_no|fdc_nf|capteur|capteur3)$/.test(q.type));
        h += champRef("vis", "Moteur de la vis (sens 1)", motL) + champRef("vanne", "Électrovanne de la vanne", refs((q) => q.type === "electrovanne"))
          + champRef("ouverte", "Fin de course : vanne ouverte", fdcL) + champRef("fermee", "Fin de course : vanne fermée", fdcL) + champRef("rotation", "Capteur de rotation de la vis", fdcL)
          + champRef("remorque", "Capteur : remorque présente", fdcL) + champRef("bas", "Capteur : drêche en bas du silo", fdcL)
          + `<div class="deux"><div>${nb("stock", "Silo rempli au départ (%)", 0, 100, 5)}</div><div>${nb("kgtour", "Drêche par tour de vis (kg)", 1, 1000, 1)}</div></div>`
          + `<div class="deux"><div>${nb("tour", "Durée d'un tour de vis (s)", 0.2, 10, 0.1)}</div><div>${nb("course", "Course de la vanne (s)", 0.2, 30, 0.1)}</div></div>`;
      }
      else if (pc.type === "injection") h += champRef("compteur", "Compteur d'eau (son contact)", refs((q) => q.type === "compteur")) + champRef("pompe", "Pompe doseuse", refs((q) => q.type === "pompedos"))
        + `<div class="deux"><div>${nb("debit", "Débit d'eau (m³/h)", 0, 200, 1)}</div><div>${nb("bidon", "Bidon de produit au départ (%)", 0, 100, 5)}</div></div>` + nb("cible", "Dosage visé (mL de produit par m³ d'eau)", 0, 10000, 1);
      else if (pc.type === "chaudiere") h += champRef("bruleur", "Brûleur", refs((q) => q.type === "bruleur")) + champRef("pompe", "Moteur de la pompe alimentaire (sens 1)", motL)
        + champRef("tpression", "Transmetteur de pression 4-20 mA (facultatif)", refs((q) => q.type === "transmetteur")) + champRef("tniveau", "Transmetteur de niveau 4-20 mA (facultatif)", refs((q) => q.type === "transmetteur"))
        + champRef("sonde", "Sonde PT100 de la température (facultatif)", refs((q) => q.type === "sonde"))
        + `<div class="deux"><div>${nb("depart", "Pression au départ (bar ; 0 : froide)", 0, 20, 0.5)}</div><div>${nb("niveau", "Niveau d'eau au départ (%)", 0, 100, 5)}</div></div>`
        + `<div class="deux"><div>${nb("conso", "Vapeur demandée au départ (%)", 0, 100, 5)}</div><div>${nb("soupape", "Soupape de sécurité (bar)", 1, 30, 0.5)}</div></div>`
        + nb("duree", "Chauffe à froid jusqu'à 175 °C (s)", 10, 3600, 5);
      else if (pc.type === "surpresseur") h += champRef("moteur", "Moteur de la pompe", motL) + champRef("transmetteur", "Transmetteur de pression (4-20 mA)", refs((q) => q.type === "transmetteur"))
        + nb("pmax", "Pression de la pompe à débit nul, à 50 Hz (bar)", 1, 16, 0.5) + nb("duree", "Temps de réaction du ballon (s)", 0.2, 60, 0.1) + nb("conso", "Robinets ouverts au départ (%)", 0, 100, 5);
      else h += champRef("moteur", "Moteur de la pompe", motL) + champRef("bas", "Flotteur du niveau bas (20 %)", capL) + champRef("haut", "Flotteur du niveau haut (80 %)", capL) + champRef("transmetteur", "Transmetteur de niveau 4-20 mA (facultatif)", refs((q) => q.type === "transmetteur"))
        + nb("duree", "Durée pour remplir la cuve vide, sans sortie (s)", 1, 600, 1) + nb("conso", "Eau consommée au départ (% du débit de la pompe)", 0, 100, 5) + nb("niveau", "Niveau d'eau au départ (%)", 0, 100, 5);
      h += `<p class="discret">Les capteurs se relient par leur repère : ce sont eux que ${pc.type === "chariot" ? "le chariot actionne" : pc.type === "tapis" ? "les caisses actionnent" : pc.type === "tri" ? "les caisses et la tige du vérin actionnent" : pc.type === "barriere" ? "la lisse et les voitures actionnent" : pc.type === "montecharge" ? "la cabine et sa porte actionnent" : pc.type === "surpresseur" ? "la pression fait varier (le transmetteur)" : pc.type === "four" ? "la chaleur fait varier (la sonde)" : pc.type === "chaudiere" ? "la chaudière fait varier (transmetteurs, sonde) ; les pressostats, interrupteurs de niveau et thermostats, eux, la nomment dans leur réglage « Monté sur »" : pc.type === "injection" ? "l'eau qui passe fait basculer (le contact du compteur) ; un interrupteur de niveau monté dessus suit le bidon" : pc.type === "silo" ? "la vanne, la vis, la remorque et la drêche actionnent" : "l'eau fait basculer"} pendant la simulation.</p>`;
    }
    if (pc.type === "potentiometre") h += `<label class="ch" for="pc-pos">Position du curseur au départ (%)</label><input type="number" id="pc-pos" data-ch="pos" value="${esc(P.pos)}" min="0" max="100" step="5" inputmode="numeric">`;
    h += `<div class="rang">${T.sansRot ? "" : `<button class="btn sec" type="button" data-pa="tourner">Tourner</button>`}<button class="btn sec" type="button" data-pa="dupliquer">Dupliquer</button><button class="btn sec" type="button" data-pa="supprimer">Supprimer</button></div>`;
    return h;
  }
  function brancherChamps() {
    const t = $("pn-titre"); if (t) t.onchange = () => { schema.titre = t.value.trim().slice(0, 80) || "Mon schéma"; commit(); };
    const pc = pieceChoisieSeule(); if (!pc) return;
    for (const el of pn.querySelectorAll("[data-ch]")) el.onchange = () => changerChamp(pc, el.dataset.ch, el.value);
  }
  const nomPropre = (v) => String(v == null ? "" : v).replace(/[<>"&]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);   // le nom écrit sur l'étiquette de l'armoire
  // depuis l'armoire (machine.js) : on clique sur une étiquette pour la réécrire ; le nom est rangé dans le schéma
  function nommer(ref, v) {
    const nom = nomPropre(v); let n = 0;
    for (const pc of schema.pieces) if (pc.ref === ref && M.TYPES[pc.type].p.nom !== undefined && ((pc.p && pc.p.nom) || "") !== nom) { pc.p = pc.p || {}; pc.p.nom = nom; n++; }
    if (n) commit();
    return nom;
  }
  function changerChamp(pc, k, v) {
    const T = M.TYPES[pc.type];
    if (k === "ref") {
      const nv = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12), anc = pc.ref;
      if (!nv) { majPanneau(); return; }
      pc.ref = nv;
      if (!T.lien && anc && anc !== nv && !schema.pieces.some((q) => q !== pc && q.ref === anc && !M.TYPES[q.type].lien)) {
        let n = 0; for (const q of schema.pieces) if (q !== pc && q.ref === anc && M.TYPES[q.type].lien) { q.ref = nv; n++; }
        if (n) bulle(`Les ${n} contact${n > 1 ? "s" : ""} de ${esc(anc)} s'appellent maintenant ${esc(nv)}.`, 3500);
      }
      if (T.lien && M.AVEC_NUM.indexOf(pc.type) >= 0) { const n = M.numeroContact(schema, pc); if (n) pc.p.num = n; }
      retenir(pc);
    } else if (k === "nom") { pc.p = pc.p || {}; pc.p.nom = nomPropre(v);
    } else if (k === "num") {
      const m = /^\s*([0-9A-Za-z]{1,4})\s*-\s*([0-9A-Za-z]{1,4})\s*$/.exec(v);
      if (!m) { bulle("Écris les deux numéros séparés par un tiret, par exemple 13-14.", 3500); majPanneau(); return; }
      pc.p.num = m[1] + "-" + m[2];
    } else if (k === "delai" || k === "cal") {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; }
      pc.p[k] = k === "delai" ? clamp(Math.round(x * 10) / 10, 0.1, 600) : clamp(x, 0.1, 1000);
    } else if (k === "q") { const x = Number(v); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.q = clamp(x, 0.1, 500);
    } else if (k === "poles" || k === "prim" || k === "sec" || k === "idn") pc.p[k] = Number(v);
    else if (/^(nb|wc|kva|phases|kwh|u|kw)$/.test(k)) { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p[k] = k === "nb" ? clamp(Math.round(x), 1, 30) : x; }
    else if (k === "ra" || k === "rn") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p[k] = clamp(Math.round(x * 10) / 10, 0.1, 1000); }
    else if (k === "puissance" || k === "pv") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p[k] = clamp(Math.round(x * 100) / 100, 0.06, 400); }
    else if (pc.type === "salle" && /^(chauffage|eclairage)$/.test(k)) pc.p[k] = String(v).toUpperCase().split(/[,;\s]+/).map((r) => r.replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12)).filter(Boolean).slice(0, 6).join(",");   // une liste : avant la règle des repères (qui ôterait les virgules)
    else if (T.cat === "po" && /^(moteur|gauche|droite|bas|haut|capteur|verin|rentre|sorti|amont|aval|ralbas|ralhaut|porte|frein|pompe1|pompe2|pompe3|tbas|thaut|badge|vert|rouge|transmetteur|chauffage|sonde|bruleur|pompe|tpression|tniveau|compteur|vis|vanne|ouverte|fermee|rotation|remorque)$/.test(k)) pc.p[k] = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12);
    else if (GRANDEUR.test(pc.type) && k === "po") pc.p.po = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12);
    else if (GRANDEUR.test(pc.type) && (k === "seuil" || k === "ecart")) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; }
      pc.p[k] = clamp(Math.round(x * 100) / 100, 0, k === "seuil" ? (pc.type === "flotteur" ? 115 : 1500) : 1000);
    }
    else if (pc.type === "chaudiere" && /^(depart|niveau|conso|soupape|duree)$/.test(k)) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = { depart: [0, 20], niveau: [0, 100], conso: [0, 100], soupape: [1, 30], duree: [10, 3600] }[k];
      pc.p[k] = clamp(Math.round(x * 10) / 10, a, b);
    }
    else if (pc.type === "afficheur" && /^(min|max|dec|s1|s2|hyst)$/.test(k)) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; }
      pc.p[k] = k === "dec" ? clamp(Math.round(x), 0, 3) : clamp(Math.round(x * 1000) / 1000, 0, k === "hyst" ? 1000 : 100000);
    }
    else if (pc.type === "afficheur" && k === "unite") pc.p.unite = String(v).replace(/[<>"&]/g, "").trim().slice(0, 6);
    else if (pc.type === "silo" && /^(stock|kgtour|tour|course)$/.test(k)) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = { stock: [0, 100], kgtour: [1, 1000], tour: [0.2, 10], course: [0.2, 30] }[k];
      pc.p[k] = clamp(Math.round(x * 10) / 10, a, b);
    }
    else if (pc.type === "injection" && /^(debit|bidon|cible)$/.test(k)) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; }
      pc.p[k] = clamp(Math.round(x * 10) / 10, 0, { debit: 200, bidon: 100, cible: 10000 }[k]);
    }
    else if (pc.type === "compteur" && k === "litres") { const x = Number(v); pc.p.litres = [1, 10, 100, 1000].indexOf(x) >= 0 ? x : 10; }
    else if (pc.type === "rm4" && k === "po") pc.p.po = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12);
    else if (pc.type === "rm4" && k === "sensib") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; } pc.p.sensib = clamp(Math.round(x), 5, 100); }
    else if (pc.type === "spbe" && /^(puits|bassin|reservoir)$/.test(k)) { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; } pc.p[k] = clamp(Math.round(x), 0, 100); }
    else if (pc.type === "teletrans" && /^e[1-4]$/.test(k)) pc.p[k] = String(v == null ? "" : v).replace(/[<>"&]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
    else if (pc.type === "pompedos" && (k === "dose" || k === "cadence")) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x < 0) { majPanneau(); return; }
      pc.p[k] = k === "dose" ? clamp(Math.round(x * 1000) / 1000, 0, 1000) : clamp(Math.round(x), 1, 600);
    }
    else if ((pc.type === "self" || pc.type === "self3") && k === "mH") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.mH = clamp(Math.round(x * 100) / 100, 0.01, 5000); }
    else if (pc.type === "condensateur" && k === "uF") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.uF = clamp(Math.round(x * 100) / 100, 0.01, 10000); }
    else if (pc.type === "ventilateur" && k === "watts") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.watts = clamp(Math.round(x), 1, 2000); }
    else if (pc.type === "transfo3" && (k === "u2" || k === "ucc")) { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p[k] = k === "u2" ? clamp(Math.round(x), 24, 1000) : clamp(Math.round(x * 10) / 10, 1, 20); }
    else if (pc.type === "luminaire" && k === "gradateur") pc.p.gradateur = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12);
    else if (pc.type === "harmotris" && /^(ventilateurs|halogenes)$/.test(k)) pc.p[k] = String(v).toUpperCase().split(/[,;\s]+/).map((r) => r.replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12)).filter(Boolean).slice(0, 6).join(",");
    else if (pc.type === "harmotris" && k === "neutre") pc.p.neutre = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12);
    else if (pc.type === "harmotris" && k === "ambiante") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; } pc.p.ambiante = clamp(Math.round(x), 0, 45); }
    else if (pc.type === "luminaire" && k === "watts") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.watts = clamp(Math.round(x), 1, 2000); }
    else if (pc.type === "prise" && k === "charge") { const x = Number(v); pc.p.charge = Number.isFinite(x) ? clamp(Math.round(x), 0, 3680) : 0; }
    else if (pc.type === "baes" && k === "autonomie") pc.p.autonomie = Number(v) === 5 ? 5 : 1;
    else if (pc.type === "bruleur" && k === "prevent") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; } pc.p.prevent = clamp(Math.round(x * 10) / 10, 0, 60); }
    else if ((pc.type === "regulateur" || pc.type === "variateur") && k === "mode") pc.p.mode = v === "manu" ? "manu" : "auto";
    else if (pc.type === "regulateur" && /^(sp|xp|ti|td|cycle|man)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = { sp: [0, 1500], xp: [0.5, 1000], ti: [0, 3600], td: [0, 3600], cycle: [0.2, 60], man: [0, 100] }[k];
      pc.p[k] = clamp(Math.round(x * 10) / 10, a, b);
    }
    else if (pc.type === "four" && /^(tmax|duree|retard|depart)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = { tmax: [40, 1500], duree: [5, 3600], retard: [1, 60], depart: [-20, 60] }[k];
      pc.p[k] = clamp(Math.round(x), a, b);
    }
    else if (pc.type === "surpresseur" && /^(pmax|duree|conso)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = { pmax: [1, 16], duree: [0.2, 60], conso: [0, 100] }[k];
      pc.p[k] = clamp(Math.round(x * 10) / 10, a, b);
    }
    else if (pc.type === "variateur" && /^(rpi|rpg|rig|rdg|man)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      pc.p[k] = clamp(Math.round(x * 100) / 100, 0, 100);
    }
    else if (pc.type === "transmetteur" && k === "etendue") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.etendue = clamp(Math.round(x * 10) / 10, 0.1, 1000); }
    else if (pc.type === "salle" && /^(exterieur|depart|public|consigne|ecart|hyst)$/.test(k)) {
      const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b, d] = { exterieur: [-20, 45, 1], depart: [-20, 45, 0.5], public: [0, 200, 1], consigne: [5, 40, 1], ecart: [0, 20, 0.1], hyst: [0, 10, 0.1] }[k];
      pc.p[k] = clamp(Math.round(x / d) * d, a, b); pc.p[k] = Math.round(pc.p[k] * 10) / 10;
    }
    else if (pc.type === "salle" && /^(extraction|soufflage|automate|baes)$/.test(k)) pc.p[k] = String(v).trim().toUpperCase().replace(/[^A-Z0-9_.\-]/g, "").slice(0, 12);
    else if (pc.type === "gradateur" && k === "commande") pc.p.commande = v === "0-10V" ? "0-10V" : "";
    else if (pc.type === "baes" && k === "tc") pc.p.tc = v === "oui" ? "oui" : "";
    else if (pc.type === "commutateur" && k === "positions") {
      const L = String(v).split("/").map((x) => x.replace(/[<>"&]/g, "").trim().toUpperCase().slice(0, 8)).filter(Boolean).slice(0, 8);
      if (L.length < 2) { bulle("Écris au moins deux positions, séparées par /, par exemple MANU/0/AUTO.", 3500); majPanneau(); return; }
      const dep = L.indexOf(pc.p.depart) < 0 ? L[0] : pc.p.depart;
      for (const q of schema.pieces) if (q.type === "commutateur" && (q === pc || (pc.ref && q.ref === pc.ref))) {   // tous les contacts de la même manette
        q.p.positions = L.join("/"); q.p.depart = dep;
        if (L.indexOf(q.p.ferme) < 0) q.p.ferme = L[L.length - 1];
      }
    }
    else if (pc.type === "inter_sect" && k === "etat") { const e = v === "ouvert" ? "ouvert" : "ferme"; for (const q of schema.pieces) if (q.type === "inter_sect" && (q === pc || (pc.ref && q.ref === pc.ref))) q.p.etat = e; }   // les six pôles : la même poignée
    else if (pc.type === "commutateur" && k === "depart") { for (const q of schema.pieces) if (q.type === "commutateur" && (q === pc || (pc.ref && q.ref === pc.ref))) q.p.depart = String(v); }
    else if (T.cat === "po" && /^(duree|conso|niveau|ecart|caisses|course|avance)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = k === "duree" ? (pc.type === "cuve" || pc.type === "station" ? [1, 600] : pc.type === "tapis" || pc.type === "tri" || pc.type === "montecharge" ? [1, 120] : pc.type === "barriere" ? [0.5, 60] : [0.5, 120]) : k === "ecart" ? [12, 100] : k === "caisses" ? [0, 999] : k === "course" ? [0.1, 10] : k === "avance" ? [0, 45] : [0, 100];
      pc.p[k] = clamp(k === "caisses" ? Math.round(x) : Math.round(x * 10) / 10, a, b);
    }
    else if (pc.type === "demarreur" && /^(acc|dec|ilt)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      pc.p[k] = k === "ilt" ? clamp(x, 1.5, 6) : k === "dec" ? (x <= 0 ? 0 : clamp(Math.round(x * 10) / 10, 0.5, 120)) : clamp(Math.round(x * 10) / 10, 0.5, 120);
    }
    else if (pc.type === "reseau" && k === "kva") { const x = Number(String(v).replace(",", ".")); if (!Number.isFinite(x) || x <= 0) { majPanneau(); return; } pc.p.kva = clamp(Math.round(x), 1, 2000); }
    else if (/^(hsp|lsp|acc|dec|sp2|sp3|sp4|pos)$/.test(k)) {
      const x = Number(String(v).replace(",", "."));
      if (!Number.isFinite(x)) { majPanneau(); return; }
      const [a, b] = { hsp: [1, 100], lsp: [0, 100], acc: [0.1, 600], dec: [0.1, 600], sp2: [0, 100], sp3: [0, 100], sp4: [0, 100], pos: [0, 100] }[k];
      pc.p[k] = clamp(Math.round(x * 10) / 10, a, b);
    }
    else {
      pc.p[k] = v;
      if (k === "contact" && M.AVEC_NUM.indexOf(pc.type) >= 0) { const n = M.numeroContact(schema, pc); if (n) pc.p.num = n; }
      if (k === "pot") { const rd = T.rotDefaut ? T.rotDefaut(M.parametres(pc)) : 0; if ((pc.rot | 0) !== rd && (pc.rot | 0) % 2 === rd % 2) pc.rot = rd; }
    }
    commit();
  }

  /* =====================================================================
     DÉFIS
     ===================================================================== */
  const defiParId = (id) => (cpltProf && cpltProf.id === id ? cpltProf.D : X.DEFIS.find((d) => d.id === id) || null);
  // schéma à compléter du professeur : essais ratés, indice, réussite, envoi (à part des défis : le compteur « n / 24 » ne les compte pas)
  const cpltEtats = () => lire(CLE.cplt) || {};
  const cpltEtat = (id) => Object.assign({ rates: 0, indice: false, debut: Date.now(), ok: false, envoi: "" }, cpltEtats()[id] || {});
  function garderCplt(id, o) { const S = cpltEtats(); S[id] = o; garder(CLE.cplt, S); }
  function carteCplt(D) {
    const E = cpltEtat(D.id), r = resultatDefi, nom = session && session.nom ? esc(session.nom) : "";
    let res = "";
    if (r) res = `<ul class="res">${r.etapes.map((e) => `<li class="${e.ok ? "" : "ko"}"><span>${esc(e.texte)}</span>${e.ok ? "" : `${e.constat ? `<span class="constat">Ce que je vois : ${esc(e.constat.replace(/[.!\s]+$/, ""))}.</span>` : ""}<span class="pourquoi">${esc(e.detail)}</span>`}</li>`).join("")}</ul>`;
    if (E.ok) {
      res += `<div class="bravo">Ton schéma fait comme celui du professeur. Note : ${nf(noteDefi(E))} / 20${E.rates ? ` (${E.rates} vérification${E.rates > 1 ? "s" : ""} ratée${E.rates > 1 ? "s" : ""})` : ""}.</div>`;
      const V = E.envoi;
      res += V === "envoye" ? `<p class="dp-envoi ok">Résultat envoyé au professeur ✓${nom ? ` (${nom})` : ""}</p>` : V === "file" ? `<p class="dp-envoi ok">Résultat gardé : il partira dès que le site sera joignable ✓</p>`
        : V === "en cours" ? `<p class="dp-envoi">Envoi au professeur…</p>` : `<p class="dp-envoi ko">${V === "deconnecte" || !V ? "Tu n'es pas connecté(e) au site : ton résultat n'est pas parti. Connecte-toi sur la page d'accueil, puis reviens ici." : V === "expire" ? "Ta connexion au site a expiré : reconnecte-toi sur la page d'accueil, puis reviens ici." : "Le résultat n'a pas pu partir."}</p><div class="rang"><button class="btn" type="button" id="cp-renvoyer">Envoyer mon résultat</button></div>`;
    }
    return `<div class="pn-carte pn-defi pn-cplt"><div class="eyebrow">Schéma à compléter · du professeur${E.ok ? " · réussi ✓" : ""}</div>
      <h2>${esc(D.titre)}</h2>
      ${session && session.nom ? `<p class="dp-qui ok">Connecté(e) : <b>${esc(session.nom)}</b>. Ta note partira au professeur dès que ton schéma sera juste.</p>` : `<p class="dp-qui ko">Tu n'es pas connecté(e) au site : ta note ne partira pas au professeur. <a href="../index.html">Connecte-toi d'abord</a>, puis rouvre ce lien.</p>`}
      ${D.consigne}${boutonProgramme(D)}
      <p class="discret">« Vérifier » rejoue l'essai du professeur (${D.etapes.length} étapes${D.commandes.length ? " : " + esc(D.commandes.join(", ")) : ""}) et compare ton schéma au sien. Note sur 20 : −2 par vérification ratée${D.indice ? ", −3 si tu ouvres l'indice" : ""}, jamais moins de 10.</p>
      <div class="rang"><button class="btn" type="button" id="df-verif">Vérifier</button>${D.indice ? `<button class="btn sec" type="button" id="df-indice">Un indice</button>` : ""}</div>
      ${D.indice ? `<div id="df-indice-z"${indiceVu ? "" : " hidden"}><p>${esc(D.indice)}</p></div>` : ""}
      ${res}
      <div class="rang"><button class="btn sec" type="button" id="df-raz">Recommencer</button><button class="btn sec" type="button" id="df-quitter">Quitter</button></div></div>`;
  }
  async function envoyerCplt() {
    const D = cpltProf && cpltProf.D; if (!D) return;
    const E = cpltEtat(D.id); if (!E.ok || /^(envoye|file|en cours)$/.test(E.envoi || "")) return;
    E.envoi = "en cours"; garderCplt(D.id, E); majCarteCplt();
    const n = noteDefi(E), rates = E.rates || 0;
    const r = await envoyerAuSite({ module: "schemas-" + D.id, titre: "Schéma à compléter · " + D.titre, type: "externe", score: n, score_max: 20, duree_s: Math.max(0, Math.round(((E.t || Date.now()) - (E.debut || Date.now())) / 1000)),
      details: [{ q: "Schéma à compléter", rep: `juste après ${rates} vérification${rates > 1 ? "s" : ""} ratée${rates > 1 ? "s" : ""}${E.indice ? ", indice ouvert" : ""}`, attendu: `l'essai du professeur (${D.etapes.length} étapes)`, bareme: 20, pts: n, erreurs: rates, rates, indice: !!E.indice }] });
    const E2 = cpltEtat(D.id); E2.envoi = r; garderCplt(D.id, E2); majCarteCplt();
  }
  function majCarteCplt() { if (doc.type === "defi" && cpltProf && doc.defi === cpltProf.id) { if (sim) construirePanneauSim(); else majPanneau(); } }
  async function ouvrirCodeCplt(code, silencieux) {
    let o, s;
    try { o = await decoderCode(code); s = M.valider(o.s); }
    catch (e) { toast(String(code)[0] === "z" && !window.DecompressionStream ? "Ce navigateur ne sait pas lire ce lien : demande le fichier au professeur." : "Ce schéma à compléter n'a pas pu être lu (lien abîmé ?)."); return false; }
    const E = Array.isArray(o.e) ? o.e.slice(0, 600).filter((e) => e && typeof e === "object") : [];
    if (!E.length) { toast("Ce schéma à compléter n'a pas d'essai."); return false; }
    const id = "cplt-" + hacher(JSON.stringify(o)), titre = String(o.t || s.titre || "Schéma à compléter").slice(0, 80);
    cpltProf = { id, code, D: { id, prof: true, titre, niveau: 0, resume: "", consigne: o.c ? enHtml(String(o.c).slice(0, 1500)) : "<p class=\"discret\">Complète le schéma, puis « Vérifier ».</p>",
      indice: o.i ? String(o.i).slice(0, 600) : "", depart: () => M.cloner(s), exige: o.x && typeof o.x === "object" ? o.x : {}, etapes: E, commandes: Array.isArray(o.k) ? o.k.slice(0, 40).map(String) : [] } };
    ouvrirDefi(id, silencieux);
    return true;
  }
  const progres = () => lire(CLE.progres) || {};
  /* ---------- la progression suit l'élève d'un appareil à l'autre (22 décembre) ----------
     Les réussites n'étaient gardées que dans le navigateur : sur un autre ordinateur, tout semblait à refaire. Connecté, l'atelier
     lit maintenant les résultats du compte et complète ce navigateur. Il ajoute, il n'efface jamais ; sans réseau, rien ne change.
     Rend le nombre de réussites reprises. */
  let suiviLu = 0;
  async function reprendreSuivi() {
    if (!session || Date.now() - suiviLu < 3 * 60000) return 0;
    suiviLu = Date.now(); let H = [];
    try { const S = await chargerSite(); if (!S || !S.api || !S.api.etat || !S.session.get()) return 0; H = ((await S.api.etat()) || {}).historique || []; } catch (e) { return 0; }
    const P = { defi: CLE.progres, dep: CLE.depProgres, lecture: CLE.lecProgres, dim: CLE.dimProgres, service: CLE.svProgres, icc: CLE_ICCS, solaire: CLE_SOLS }, L = {}, partis = lire(CLE.envois) || {};
    let n = 0, ne = 0;
    for (const h of H) {
      const m = h.type === "externe" && /^schemas-(defi|dep|lecture|dim|service|icc|solaire)-(.+)$/.exec(h.module || ""); if (!m) continue;
      const k = m[1], id = m[2], note = Math.round(80 * Number(h.score) / (Number(h.score_max) || 20)) / 4, t = Date.parse(h.fait_le) || Date.now(), Q = L[k] || (L[k] = lire(P[k]) || {}), a = Q[id];
      if (k === "defi" && !partis["defi:" + id]) { partis["defi:" + id] = t; ne++; }        // déjà dans le compte : il ne repart pas
      if (k === "dep" && !note) continue;                                                     // panne abandonnée
      if (!a) { Q[id] = k === "defi" || k === "dep" ? { ok: true, t, note, compte: true } : { note, t }; n++; }
      else if (k !== "defi" && k !== "dep" && note > a.note) { a.note = note; n++; }
    }
    if (n) for (const k in L) garder(P[k], L[k]);
    if (ne) garder(CLE.envois, partis);
    return n;
  }
  // un défi d'automate s'ouvre d'ici : sans ce bouton, il fallait deviner qu'on touche l'automate sur la feuille
  function boutonProgramme(D) {
    const L = schema.pieces.filter((q) => q.type === "automate").slice(0, 3), pret = D.prof || /programme de [^.]{0,40}est prêt/i.test(D.consigne);
    return L.length ? `<div class="rang">${L.map((q) => `<button class="btn${pret ? " sec" : ""}" type="button" data-df-prog="${esc(q.id)}">${pret ? "Le programme de" : "Programmer"} ${esc(q.ref || "l'automate")}</button>`).join("")}</div>` : "";
  }
  function carteDefi() {
    const D = defiParId(doc.defi); if (!D) return "";
    if (D.prof) return carteCplt(D);
    const k = X.DEFIS.indexOf(D), fait = !!progres()[D.id];
    let res = "";
    if (resultatDefi) {
      res = `<ul class="res">${resultatDefi.etapes.map((e) => `<li class="${e.ok ? "" : "ko"}"><span>${esc(e.texte)}</span>${e.ok ? "" : `${e.constat ? `<span class="constat">Ce que je vois : ${esc(e.constat.replace(/[.!\s]+$/, ""))}.</span>` : ""}<span class="pourquoi">${esc(e.detail)}</span>`}</li>`).join("")}</ul>`;
      const pd = progres()[D.id];
      if (!resultatDefi.ok) res += `<p class="df-prochain" id="df-prochain">${pd ? `Ce défi est déjà réussi : ta note reste <b>${nf(noteReussie(D.id))} / 20</b>.` : `Pas encore. Si ton prochain essai est le bon, ta note sera <b>${nf(noteDefi(statsDefi(D.id)))} / 20</b>.`}</p>`;
      if (resultatDefi.ok) res += `<div class="bravo">Bravo, défi réussi ! Note : ${nf(noteReussie(D.id))} / 20${pd && pd.rates != null ? pourquoiNote(pd) : ""}.</div><p class="discret">${session ? "Ton professeur le voit dans son suivi." : "Connecte-toi au site (Mon espace) : ton professeur verra tes défis réussis."}</p>${premiereReussite === D.id ? finParcours(D) : ""}${k + 1 < X.DEFIS.length ? `<div class="rang"><button class="btn" type="button" id="df-suivant">Défi suivant →</button></div>` : ""}`;
    }
    const G = parcoursDe(D);
    return `<div class="pn-carte pn-defi"><div class="eyebrow">Défi ${k + 1} sur ${X.DEFIS.length}${G ? " · " + esc(G.nom) : ""} · ${"●".repeat(D.niveau)}${"○".repeat(3 - D.niveau)}${fait ? ` · réussi ✓ · ${nf(noteReussie(D.id))}/20` : ""}</div>
      <h2>${esc(D.titre)}</h2>${D.consigne}${boutonProgramme(D)}
      <p class="df-note" id="df-note">${texteNoteDefi(D)}</p>
      <div class="rang"><button class="btn" type="button" id="df-verif">Vérifier</button><button class="btn sec" type="button" id="df-indice">Un indice</button></div>
      <div id="df-indice-z"${indiceVu ? "" : " hidden"}><p>${esc(D.indice)}</p>${D.aide ? `<div style="background:var(--sc-feuille);border:1px solid var(--rule);border-radius:8px;padding:4px">${apercu(D.aide(), 150)}</div>` : ""}</div>
      ${res}
      <div class="rang"><button class="btn sec" type="button" id="df-raz">Recommencer</button><button class="btn sec" type="button" id="df-quitter">Quitter le défi</button></div></div>`;
  }
  function brancherDefi() {
    const v = $("df-verif"); if (!v) return;
    v.onclick = verifierDefi;
    for (const b of pn.querySelectorAll("[data-df-prog]")) b.onclick = () => ouvrirProgramme(schema.pieces.find((q) => q.id === b.dataset.dfProg));
    const bi = $("df-indice");
    if (bi) bi.onclick = () => {
      indiceVu = !indiceVu; $("df-indice-z").hidden = !indiceVu;
      const D = defiParId(doc.defi);
      if (indiceVu && D && D.prof) { const E = cpltEtat(D.id); if (!E.ok && !E.indice) { E.indice = true; garderCplt(D.id, E); } }
      else if (indiceVu && D && !progres()[D.id]) { const st = statsDefi(D.id); if (!st.indice) { st.indice = true; garderStatsDefi(D.id, st); }
        const z = $("df-note"); if (z) z.innerHTML = texteNoteDefi(D);
        const zp = $("df-prochain"); if (zp) zp.innerHTML = `Pas encore. Si ton prochain essai est le bon, ta note sera <b>${nf(noteDefi(st))} / 20</b>.`; }
    };
    const rv = $("cp-renvoyer"); if (rv) rv.onclick = () => { const D = defiParId(doc.defi); if (!D) return; const E = cpltEtat(D.id); E.envoi = ""; garderCplt(D.id, E); envoyerCplt(); };
    const raz = $("df-raz");
    raz.onclick = () => {   // en deux temps : un clic de travers n'efface pas le travail
      const D = defiParId(doc.defi); if (!D) return;
      if (!raz.dataset.sur) { raz.dataset.sur = "1"; raz.textContent = "Sûr ? Tout effacer"; raz.classList.add("ko"); setTimeout(() => { if (raz.isConnected) { delete raz.dataset.sur; raz.textContent = "Recommencer"; raz.classList.remove("ko"); } }, 3500); return; }
      if (sim) arreterSim(); chargerSchema(D.depart()); bulle("Le défi est revenu à son départ.", 2500);
    };
    $("df-quitter").onclick = quitterDefi;
    const s = $("df-suivant"); if (s) s.onclick = () => { const k = X.DEFIS.findIndex((d) => d.id === doc.defi); if (k >= 0 && k + 1 < X.DEFIS.length) ouvrirDefi(X.DEFIS[k + 1].id); };
  }
  function verifierDefi() {
    const D = defiParId(doc.defi); if (!D) return null;
    const r = MO.scenario(M.cloner(schema), D.etapes, { exige: D.exige });
    resultatDefi = r;
    if (D.prof) {
      const E = cpltEtat(D.id);
      if (!E.ok) { if (r.ok) { E.ok = true; E.t = Date.now(); } else E.rates = (E.rates || 0) + 1; garderCplt(D.id, E); }
      if (E.ok) envoyerCplt();
      if (sim) construirePanneauSim(); else majPanneau();
      ouvrirPanneau(true);
      const z = pn.querySelector(".res"); if (z) z.scrollIntoView({ block: "nearest" });
      return r;
    }
    const P = progres(), deja = P[D.id], st = statsDefi(D.id);
    premiereReussite = r.ok && !deja ? D.id : null;
    if (!r.ok && !deja) { st.rates = (st.rates || 0) + 1; garderStatsDefi(D.id, st); }
    if (r.ok) {
      P[D.id] = Object.assign({ rates: st.rates || 0, indice: !!st.indice, debut: st.debut || null }, deja || {}, { ok: true, t: (deja && deja.t) || Date.now() });
      garder(CLE.progres, P);
      envoyerDefis();
    }
    if (sim) construirePanneauSim(); else majPanneau();
    ouvrirPanneau(true);
    const z = pn.querySelector(".res"); if (z) z.scrollIntoView({ block: "nearest" });
    return r;
  }
  function ouvrirDefi(id, silencieux) {
    const D = defiParId(id); if (!D) return;
    if (sim) arreterSim();
    sauver();
    doc = { type: "defi", defi: id }; prepC = null;
    let s = null; const sv = lire(CLE.defi(id));
    if (sv) { try { s = M.valider(sv); } catch (e) { s = null; } }
    if (D.prof) { if (!cpltEtats()[id]) garderCplt(id, cpltEtat(id)); garder(CLE.cpltCode(id), cpltProf.code); }
    else if (!statsDefis()[id] && !progres()[id]) garderStatsDefi(id, { rates: 0, indice: false, debut: Date.now() });
    chargerSchema(s || D.depart());
    sauver(); fermerDialogues();
    if (history.replaceState) history.replaceState(null, "", D.prof ? "#complet=" + cpltProf.code : "#defi=" + id);
    if (!silencieux) ouvrirPanneau(true);
    majPanneau();
  }
  function quitterDefi() {
    if (sim) arreterSim();
    sauver(); cpltProf = null; retourLibre();
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    sauver();
  }

  /* =====================================================================
     FENÊTRES : fichier, exemples, défis, aide
     ===================================================================== */
  function ouvrirDialogue(id) { fermerDialogues(); const d = $(id); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
  function fermerDialogues() { for (const d of document.querySelectorAll("dialog[open]")) { if (d.close) d.close(); else d.removeAttribute("open"); } }
  for (const d of document.querySelectorAll("dialog.sc-d")) {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-fermer]")) fermerDialogues(); });
  }
  function apercu(s, h) {
    const net = M.netlist(s), b = M.bornesDe(s);
    const x0 = b[0] * G - 46, y0 = b[1] * G - 26, w = (b[2] - b[0]) * G + 80, hh = (b[3] - b[1]) * G + 52;
    return `<svg viewBox="${x0} ${y0} ${w} ${hh}" style="width:100%;height:${h ? h + "px" : "100%"}" aria-hidden="true">${svgSchema(s, net, null, {})}</svg>`;
  }
  function ouvrirExemple(id) {
    const E = X.EXEMPLES.find((e) => e.id === id); if (!E) return;
    if (sim) arreterSim();
    quitterDoc(); doc.exemple = id;
    chargerSchema(E.construire()); fermerDialogues();
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    bulle(E.ouvert ? esc(E.ouvert) : `Exemple « ${esc(E.titre)} » ouvert. Appuie sur <b>Simuler</b> pour l'essayer.`, E.ouvert ? 8000 : 4500);
  }
  function ouvrirExemples() {
    $("d-exemples-c").innerHTML = `<p class="discret">Des schémas justes, à simuler ou à modifier. Ton schéma actuel est gardé dans « Fichier › Mes schémas ».</p><div class="cartes">${X.EXEMPLES.map((e) => `<button class="carte-x" type="button" data-ex="${e.id}"><div class="ap">${apercu(e.construire())}</div><span class="etq">${esc(e.niveau)}</span><b>${esc(e.titre)}</b><span>${esc(e.resume)}</span></button>`).join("")}</div>`;
    for (const b of $("d-exemples-c").querySelectorAll("[data-ex]")) b.onclick = () => ouvrirExemple(b.dataset.ex);
    ouvrirDialogue("d-exemples");
  }
  // les défis rangés en parcours (exemples.js, PARCOURS), chacun du plus simple au plus dur ; le numéro reste celui de l'ordre complet
  const groupesDefis = () => (X.PARCOURS && X.PARCOURS.length ? X.PARCOURS.map((G, i) => ({ G, i, L: X.DEFIS.filter((d) => d.parcours === G.id) })).filter((g) => g.L.length) : [{ G: null, i: 0, L: X.DEFIS }]);
  const parcoursDe = (D) => (X.PARCOURS || []).find((G) => G.id === D.parcours);
  const numDefi = (id) => X.DEFIS.findIndex((d) => d.id === id) + 1;   // le numéro suit l'ordre des parcours
  // la réussite qui termine un parcours : on le dit, et on annonce le parcours suivant qui reste à faire
  const finParcours = (D) => {
    const G = parcoursDe(D), P = progres(); if (!G || !X.DEFIS.filter((d) => d.parcours === G.id).every((d) => P[d.id])) return "";
    const i = X.PARCOURS.indexOf(G), G2 = X.PARCOURS.slice(i + 1).concat(X.PARCOURS.slice(0, i)).find((x) => X.DEFIS.some((d) => d.parcours === x.id && !P[d.id]));
    return `<p class="df-fin" id="df-fin"><b>Parcours ${i + 1} terminé : ${esc(G.nom)}.</b> ${G2 ? `Le parcours ${X.PARCOURS.indexOf(G2) + 1} t'attend : ${esc(G2.nom)} (fenêtre « Défis »).` : "Tu as réussi tous les défis de l'atelier. Bravo !"}</p>`;
  };
  function ouvrirDefis() {
    reprendreSuivi().then((n) => { if (n && $("d-defis-c").offsetParent) ouvrirDefis(); });
    const P = progres(), n = X.DEFIS.filter((d) => P[d.id]).length, prochainDefi = X.DEFIS.find((d) => !P[d.id]);
    $("d-defis-c").innerHTML = `<p class="discret">Chaque défi part d'un schéma à compléter. « Vérifier » rejoue des essais sur ton schéma (appuyer sur S2, surcharge…) et te dit ce qui ne va pas. ${n ? `<b>${n} défi${n > 1 ? "s" : ""} réussi${n > 1 ? "s" : ""} sur ${X.DEFIS.length}.</b>` : ""} ${session ? "Tes réussites suivent ton compte, d'un appareil à l'autre." : "Ta progression reste dans ce navigateur : connecte-toi au site pour la retrouver partout."}</p>
      ${prochainDefi ? `<div class="rang"><button class="btn" type="button" id="df-reprendre" data-dfgo="${prochainDefi.id}">${n ? "Continuer" : "Commencer"} : défi ${X.DEFIS.indexOf(prochainDefi) + 1} · ${esc(prochainDefi.titre)} →</button></div>` : `<div class="bravo">Tous les défis sont réussis. Bravo !</div>`}
      ${groupesDefis().map(({ G, i, L }) => (G ? `<h3 class="df-parcours" data-parcours="${esc(G.id)}">${i + 1}. ${esc(G.nom)} <span>· ${L.filter((d) => P[d.id]).length} sur ${L.length} réussi${L.length > 1 ? "s" : ""}</span></h3><p class="discret df-parcours-r">${esc(G.resume)}</p>` : "") +
        `<div class="cartes">${L.map((d) => { const k = X.DEFIS.indexOf(d); return `<button class="carte-x${d === prochainDefi ? " df-ensuite" : ""}" type="button" data-df="${d.id}"><div class="ap">${apercu(d.depart())}</div><span class="etq${P[d.id] ? " fait" : ""}">Défi ${k + 1} · ${"●".repeat(d.niveau)}${"○".repeat(3 - d.niveau)}${P[d.id] ? ` · ${nf(noteReussie(d.id))}/20 ✓` : ""}</span><b>${esc(d.titre)}</b><span>${esc(d.resume)}</span></button>`; }).join("")}</div>`).join("")}`;
    const PD = lire(CLE.depProgres) || {};
    $("d-defis-c").insertAdjacentHTML("beforeend", `<h3 style="margin-top:18px" data-section="depannages">Dépannage : trouve la panne</h3><p class="discret">Un schéma juste, avec une panne cachée au hasard (fil coupé, contact, bobine, fusible…). Les fils ne montrent pas la tension : on cherche avec le <b>voltmètre</b>, comme en vrai.</p>
      <div class="cartes">${X.DEPANNAGES.map((d, k) => `<button class="carte-x" type="button" data-dp="${d.id}"><div class="ap">${apercu(d.base())}</div><span class="etq${PD[d.id] ? " fait" : ""}">${PD[d.id] ? "Trouvé ✓" : "Dépannage " + (k + 1)} · ${"●".repeat(d.niveau)}${"○".repeat(3 - d.niveau)}</span><b>${esc(d.titre)}</b><small>${esc(d.resume)}</small></button>`).join("")}</div>`);
    const PL = lire(CLE.lecProgres) || {};
    $("d-defis-c").insertAdjacentHTML("beforeend", `<h3 style="margin-top:18px">Lecture de schéma : clique pour répondre</h3><p class="discret">Des questions sur un schéma du cours (« Clique sur le contact d'auto-maintien »…) : tu réponds en cliquant sur l'appareil. Deux essais par question.</p>
      <div class="cartes">${X.LECTURES.map((L, k) => `<button class="carte-x" type="button" data-lc="${L.id}"><div class="ap">${apercu(L.base())}</div><span class="etq${PL[L.id] ? " fait" : ""}">${PL[L.id] ? `Meilleure note : ${nf(PL[L.id].note)}/20` : "Lecture " + (k + 1)} · ${"●".repeat(L.niveau)}${"○".repeat(3 - L.niveau)}</span><b>${esc(L.titre)}</b><small>${L.questions.length} questions</small></button>`).join("")}</div>`);
    if (DI) {
      const PC = lire(CLE.dimProgres) || {};
      $("d-defis-c").insertAdjacentHTML("beforeend", `<h3 style="margin-top:18px">Calcul des câbles : trouve les sections</h3><p class="discret">Un tableau électrique et ses départs : le courant d'emploi, la protection, le coefficient K, la section du câble et la chute de tension. Les tableaux de la norme sont dans l'exercice.</p>
      <div class="cartes">${DI.EXERCICES.map((x, k) => { const d = DI.valider(x.dim); return `<button class="carte-x" type="button" data-cb="${x.id}"><div class="ap">${DI.unifilaire(d, DI.calculer(d), () => false)}</div><span class="etq${PC[x.id] ? " fait" : ""}">${PC[x.id] ? `Note : ${nf(PC[x.id].note)}/20` : "Exercice " + (k + 1)} · ${"●".repeat(x.niveau)}${"○".repeat(3 - x.niveau)}</span><b>${esc(x.titre)}</b><small>${esc(x.resume)}</small></button>`; }).join("")}</div>`);
      for (const b of $("d-defis-c").querySelectorAll("[data-cb]")) b.onclick = () => ouvrirDim(exoDim(b.dataset.cb));
    }
    if (SV) {
      const PS = lire(CLE.svProgres) || {};
      $("d-defis-c").insertAdjacentHTML("beforeend", `<h3 style="margin-top:18px">Mise en service : contrôle, règle, essaie</h3><p class="discret">Un coffret neuf à rendre au client. Tu suis la <b>fiche de contrôles</b> : continuité du PE, isolement, réglage du relais thermique d'après la plaque du moteur, tensions, sens de rotation, courant. Un défaut de premier démarrage est parfois caché. BTS : compétence C16.</p>
      <div class="cartes">${SV.CAS.map((c, k) => `<button class="carte-x" type="button" data-sv="${c.id}"><div class="ap">${apercu(SV.schema(SV.nouveau(c.id, () => 0.5)))}</div><span class="etq${PS[c.id] ? " fait" : ""}">${PS[c.id] ? `Meilleure note : ${nf(PS[c.id].note)}/20` : "Mise en service " + (k + 1)} · ${"●".repeat(c.niveau)}${"○".repeat(3 - c.niveau)}</span><b>${esc(c.titre)}</b><small>${esc(c.resume)}</small></button>`).join("")}</div>`);
      for (const b of $("d-defis-c").querySelectorAll("[data-sv]")) b.onclick = () => ouvrirService(b.dataset.sv);
    }
    if (PT) {
      const PI = lire(CLE_ICCS) || {};
      $("d-defis-c").insertAdjacentHTML("beforeend", `<h3 style="margin-top:18px">Courts-circuits et sélectivité</h3><p class="discret">Un transformateur, un TGBT, un tableau : le courant de court-circuit à chaque étage, le pouvoir de coupure des disjoncteurs, et la sélectivité lue sur leurs courbes. BTS : épreuve E4.</p>
      <div class="cartes">${PT.EXERCICES.map((x, k) => `<button class="carte-x" type="button" data-ic-x="${x.id}"><div class="ap">${PT.unifilaire(PT.calculer(x.inst), { A: true, B: true, p1: true, p2: true })}</div><span class="etq${PI[x.id] ? " fait" : ""}">${PI[x.id] ? `Note : ${nf(PI[x.id].note)}/20` : "Exercice " + (k + 1)} · ${"●".repeat(x.niveau)}${"○".repeat(3 - x.niveau)}</span><b>${esc(x.titre)}</b><small>${esc(x.resume)}</small></button>`).join("")}</div>`);
      for (const b of $("d-defis-c").querySelectorAll("[data-ic-x]")) b.onclick = () => ouvrirIcc(b.dataset.icX);
    }
    if (SO) {
      const PS2 = lire(CLE_SOLS) || {};
      $("d-defis-c").insertAdjacentHTML("beforeend", `<h3 style="margin-top:18px">Solaire, batterie et borne de recharge</h3><p class="discret">Régler une installation en autoconsommation pour tenir des objectifs : combien de panneaux, quel onduleur, quelle batterie, à quelle heure recharger les voitures. On voit la journée se dérouler.</p>
      <div class="cartes">${SO.EXERCICES.map((x, k) => `<button class="carte-x" type="button" data-so-x="${x.id}"><div class="ap">${SO.courbes(SO.simuler(x.inst))}</div><span class="etq${PS2[x.id] ? " fait" : ""}">${PS2[x.id] ? `Note : ${nf(PS2[x.id].note)}/20` : "Exercice " + (k + 1)} · ${"●".repeat(x.niveau)}${"○".repeat(3 - x.niveau)}</span><b>${esc(x.titre)}</b><small>${esc(x.resume)}</small></button>`).join("")}</div>`);
      for (const b of $("d-defis-c").querySelectorAll("[data-so-x]")) b.onclick = () => ouvrirSolaire(b.dataset.soX);
    }
    for (const b of $("d-defis-c").querySelectorAll("[data-lc]")) b.onclick = () => ouvrirLecture(b.dataset.lc);
    for (const b of $("d-defis-c").querySelectorAll("[data-df], [data-dfgo]")) b.onclick = () => ouvrirDefi(b.dataset.df || b.dataset.dfgo);
    for (const b of $("d-defis-c").querySelectorAll("[data-dp]")) b.onclick = () => ouvrirDepannage(b.dataset.dp);
    ouvrirDialogue("d-defis");
  }
  function ouvrirFichier() {
    const L = lireMien(CLE.copies) || [];
    $("d-fichier-c").innerHTML = `<div class="menu-l">
        <button type="button" data-f="nouveau"><span><b>Nouveau schéma</b><small>Une feuille vide (ton schéma actuel est gardé dans « Mes schémas »)</small></span></button>
        <button type="button" data-f="json"><span><b>Exporter le fichier (.json)</b><small>Pour le garder, l'envoyer au professeur ou le rouvrir sur un autre appareil</small></span></button>
        <label class="bt" for="sc-import"><span><b>Ouvrir un fichier (.json)</b><small>Un schéma exporté depuis cet atelier</small></span></label>
        <button type="button" data-f="png"><span><b>Image PNG</b><small>Le schéma avec son cartouche, pour un compte rendu</small></span></button>
        <button type="button" data-f="svg"><span><b>Image SVG</b><small>Dessin vectoriel (net à toutes les tailles)</small></span></button>
        <button type="button" data-f="imprimer"><span><b>Imprimer</b><small>Feuille A4 paysage</small></span></button>
        ${DO && FO ? `<button type="button" data-f="dossier"><span><b>Dossier, comme un pro</b><small>Le dossier complet, à imprimer ou à enregistrer en PDF : page de garde, sommaire, folios dans leur cadre avec le cartouche, renvois, nomenclature, bornier, entrées et sorties de l'automate</small></span></button>` : ""}
        <button type="button" data-f="nomenclature"><span><b>Nomenclature et bornier</b><small>La liste des appareils (repère, désignation, caractéristiques, colonnes) et le bornier X1 des appareils du terrain</small></span></button>
        ${window.SchemasCourbes ? `<button type="button" data-f="courbes"><span><b>Courbes des disjoncteurs</b><small>Les courbes de déclenchement de chaque marque (Schneider, Legrand, Hager, ABB) : modulaires, disjoncteurs-moteurs, boîtiers moulés ; les comparer, lire un temps, vérifier un démarrage</small></span></button>` : ""}
        ${PT ? `<button type="button" data-f="icc"><span><b>Courts-circuits et sélectivité</b><small>Le courant de court-circuit au TGBT et au tableau, les pouvoirs de coupure, les courbes de déclenchement de deux disjoncteurs</small></span></button>` : ""}
        ${SO ? `<button type="button" data-f="solaire"><span><b>Solaire, batterie et borne de recharge</b><small>Une journée d'autoconsommation : production, consommation, batterie, recharge des voitures, et le schéma de l'installation</small></span></button>` : ""}
        ${AR && window.SchemasImplantation ? `<button type="button" data-f="armoire-finale"><span><b>L'armoire finale</b><small>Comme XL Pro (Legrand) : les appareils du schéma rangés sur les rails, la plus petite enveloppe qui les contient, la porte, l'intérieur, l'armoire en relief qu'on fait tourner, la liste du matériel</small></span></button>` : ""}
        ${AR ? `<button type="button" data-f="armoire"><span><b>Dimensionner l'armoire (normes)</b><small>Chaque appareil choisi et vérifié d'après le schéma : protections et réglages, contacteurs, sectionneur, transformateur de commande, câbles, couleurs, enveloppe et échauffement (NF EN 60204-1)</small></span></button>` : ""}
        <button type="button" data-f="cables"><span><b>Calcul de l'installation</b><small>Une étape possible : bilan des puissances, câbles, chute de tension, courts-circuits, protection des personnes, sélectivité, schéma unifilaire et note de calcul</small></span></button>
        <button type="button" data-f="completer"><span><b>Préparer un schéma à compléter (professeur)</b><small>Le schéma juste, puis ce que l'élève doit faire : la vérification rejoue un essai sur ton corrigé, et leur note t'arrive</small></span></button>
        <button type="button" data-f="preparer"><span><b>Préparer un dépannage (professeur)</b><small>Cache une panne dans ce schéma, puis donne le lien aux élèves : tous la même panne, et leur note t'arrive</small></span></button>
      </div>
      ${sectionCompte()}
      <h3 style="margin-top:16px">Mes schémas <span class="discret">(dans ce navigateur)</span></h3>
      <div class="rang" style="display:flex;gap:6px"><input type="text" id="f-nom" placeholder="Nom de la copie" value="${esc(schema.titre)}" maxlength="80" style="flex:1;font:inherit;padding:8px;border:1px solid var(--rule);border-radius:6px;background:var(--paper);color:var(--ink)"><button class="btn" type="button" data-f="copie">Enregistrer une copie</button></div>
      <ul class="copies">${L.map((c, i) => `<li><span><b>${esc(c.nom)}</b><small>${new Date(c.t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })} · ${c.schema.pieces.length} symboles</small></span><button class="btn sec" type="button" data-o="${i}">Ouvrir</button><button class="btn sec" type="button" data-x="${i}" aria-label="Supprimer la copie">×</button></li>`).join("") || `<li class="discret">Aucune copie pour l'instant.</li>`}</ul>`;
    const C = $("d-fichier-c");
    for (const b of C.querySelectorAll("[data-f]")) b.onclick = () => actionFichier(b.dataset.f);
    for (const b of C.querySelectorAll("[data-o]")) b.onclick = () => { const c = (lireMien(CLE.copies) || [])[+b.dataset.o]; if (!c) return; if (sim) arreterSim(); quitterDoc(); try { chargerSchema(M.valider(c.schema)); } catch (e) { toast(e.message); } fermerDialogues(); };
    for (const b of C.querySelectorAll("[data-x]")) b.onclick = () => { const L2 = lireMien(CLE.copies) || []; L2.splice(+b.dataset.x, 1); garder(CLE.copies, L2); ouvrirFichier(); };
    if (session && $("cp-garder")) {
      $("cp-garder").onclick = () => garderSurCompte(false);
      $("cp-envoi-o").onclick = () => { const z = $("cp-envoi"); z.hidden = !z.hidden; if (!z.hidden) $("cp-msg").focus(); };
      $("cp-envoyer").onclick = () => garderSurCompte(true);
      majCompte();
    }
    ouvrirDialogue("d-fichier");
  }
  /* ---------- sur le compte de l'élève connecté : ses schémas (sur tous ses appareils), et l'envoi au professeur ----------
     40 schémas au plus, 200 ko chacun (supabase/schemas.sql) ; le professeur les voit dans sa page « Atelier schémas ». */
  const ERR_COMPTE = { SCHEMA_NOMBRE: "Ton compte garde 40 schémas au plus : supprimes-en un.", SCHEMA_TROP_GROS: "Ce schéma est trop gros pour être gardé sur le compte.",
    SCHEMA_NOM: "Donne un titre au schéma.", SESSION_EXPIREE: "Ta connexion au site a expiré : reconnecte-toi sur la page d'accueil.", SCHEMA_INCONNU: "Ce schéma n'est plus sur ton compte." };
  function msgCompte(e) {
    const m = String((e && e.message) || e || "");
    for (const k of Object.keys(ERR_COMPTE)) if (m.indexOf(k) >= 0) return ERR_COMPTE[k];
    return /schema|function|does not exist|PGRST/i.test(m) ? "Pas encore possible : le professeur doit mettre à jour la base du site." : "Le site ne répond pas : réessaie plus tard.";
  }
  async function apiCompte() { const S = await chargerSite().catch(() => null); if (!S || !S.api || !S.api.schemaGarder || !S.session.get()) throw new Error("SESSION_EXPIREE"); return S.api; }
  const dateCourte = (t) => (t ? new Date(t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "");
  function sectionCompte() {
    if (!session) return `<h3 style="margin-top:16px">Sur mon compte</h3><p class="discret">Connecte-toi au site (<a href="../index.html">Mon espace</a>) pour garder tes schémas sur ton compte, sur tous tes appareils, et les envoyer au professeur.</p>`;
    return `<h3 style="margin-top:16px">Sur mon compte <span class="discret">(${esc(session.nom || "")} · tous tes appareils)</span></h3>
      <div class="rang"><button class="btn" type="button" id="cp-garder">Garder ce schéma sur mon compte</button><button class="btn sec" type="button" id="cp-envoi-o">Envoyer au professeur…</button></div>
      <div id="cp-envoi" hidden><label class="ch" for="cp-msg">Un mot pour le professeur (facultatif)</label><textarea id="cp-msg" rows="2" maxlength="500" placeholder="Par exemple : je n'arrive pas à faire marcher S3."></textarea>
        <div class="rang"><button class="btn" type="button" id="cp-envoyer">Envoyer « ${esc(schema.titre || "Mon schéma")} »</button></div></div>
      <p class="discret" id="cp-etat" aria-live="polite"></p>
      <p class="discret">Tant que tu es connecté, ton professeur voit ton schéma en direct (page « En direct » de son espace).</p>
      <ul class="copies" id="cp-liste"><li class="discret">Chargement…</li></ul>`;
  }
  async function majCompte() {
    if (!$("cp-liste")) return;
    try {
      const L = (await (await apiCompte()).schemasListe()).filter((x) => !/^Usine 3D · /.test(x.nom || "")), z = $("cp-liste"); if (!z) return;   // les programmes de l'Usine 3D sont gardés au même endroit : ce ne sont pas des schémas
      z.innerHTML = L.length ? L.map((c) => `<li><span><b>${esc(c.nom)}</b><small>${esc(dateCourte(c.maj_le))} · ${c.symboles} symbole${c.symboles > 1 ? "s" : ""}${c.envoye_le ? ` · envoyé au professeur le ${esc(dateCourte(c.envoye_le))}${c.vu_le ? " · vu ✓" : ""}` : ""}</small></span><button class="btn sec" type="button" data-co="${esc(c.id)}">Ouvrir</button><button class="btn sec" type="button" data-cx="${esc(c.id)}">Supprimer</button></li>`).join("")
        : `<li class="discret">Aucun schéma sur ton compte pour l'instant.</li>`;
      for (const b of z.querySelectorAll("[data-co]")) b.onclick = () => ouvrirDuCompte(b.dataset.co);
      for (const b of z.querySelectorAll("[data-cx]")) b.onclick = () => supprimerDuCompte(b);
    } catch (e) { const z = $("cp-liste"); if (z) z.innerHTML = `<li class="discret">${esc(msgCompte(e))}</li>`; }
  }
  async function garderSurCompte(envoyer) {
    const etat = $("cp-etat"); if (etat) etat.textContent = envoyer ? "Envoi…" : "Enregistrement…";
    try {
      const r = await (await apiCompte()).schemaGarder({ id: compteId, nom: schema.titre || "Mon schéma", schema: M.cloner(schema), envoyer, message: envoyer && $("cp-msg") ? $("cp-msg").value : "" });
      compteId = r.id;
      if ($("cp-etat")) $("cp-etat").textContent = envoyer ? `Envoyé au professeur ✓ (${dateCourte(r.envoye_le)})` : "Gardé sur ton compte ✓";
      toast(envoyer ? "Schéma envoyé au professeur." : "Schéma gardé sur ton compte.");
      if (envoyer && $("cp-envoi")) $("cp-envoi").hidden = true;
      majCompte();
    } catch (e) { if ($("cp-etat")) $("cp-etat").textContent = msgCompte(e); }
  }
  async function ouvrirDuCompte(id) {
    try {
      const r = await (await apiCompte()).schemaLire(id);
      if (sim) arreterSim();
      quitterDoc(); chargerSchema(M.valider(r.schema)); compteId = r.id; sauver(); fermerDialogues(); toast(`« ${r.nom} » ouvert.`);
    } catch (e) { toast(msgCompte(e)); }
  }
  async function supprimerDuCompte(b) {   // en deux temps
    if (!b.dataset.sur) { b.dataset.sur = "1"; b.textContent = "Sûr ?"; b.classList.add("ko"); setTimeout(() => { if (b.isConnected) { delete b.dataset.sur; b.textContent = "Supprimer"; b.classList.remove("ko"); } }, 3500); return; }
    try { await (await apiCompte()).schemaSupprimer(b.dataset.cx); if (compteId === b.dataset.cx) compteId = null; majCompte(); } catch (e) { toast(msgCompte(e)); }
  }
  // le professeur ouvre le schéma qu'un élève lui a envoyé (page « Atelier schémas » de son espace) : il arrive par le navigateur
  function ouvrirRecu() {
    const o = lire("schemas:a-ouvrir"); try { localStorage.removeItem("schemas:a-ouvrir"); } catch (e) { /* rien */ }
    if (!o || !o.schema || !(Date.now() - (o.t || 0) < 600000)) return false;
    let s = null; try { s = M.valider(o.schema); } catch (e) { s = null; }
    if (!s) return false;
    doc = { type: "libre" }; const garde = chargerSchema(s);   // le schéma en cours du professeur passe dans « Mes schémas »
    if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    setTimeout(() => bulle(`Schéma envoyé par <b>${esc(o.de || "un élève")}</b> : « ${esc(o.nom || s.titre || "")} ».${garde ? " Ton schéma d'avant est dans Fichier → Mes schémas." : ""}`, 7000), 300);
    return true;
  }
  function ouvrirNomenclature() {
    if (!FO) return;
    const A = FO.analyser(schema, M.netlist(schema));
    const tN = A.nomenclature.length ? `<div class="nomen-defil"><table class="nomen"><thead><tr><th>Repère</th><th>Désignation</th><th>Caractéristiques</th><th>Colonnes</th></tr></thead><tbody>${A.nomenclature.map((r) =>
      `<tr><td>${esc(r.ref)}</td><td>${esc(r.designation)}</td><td>${esc(r.caracteristiques)}</td><td class="n">${r.colonnes.join(", ")}</td></tr>`).join("")}</tbody></table></div>` : `<p class="discret">Aucun appareil repéré sur la feuille.</p>`;
    const tB = A.bornier.length ? `<div class="nomen-defil"><table class="nomen"><thead><tr><th>Borne</th><th>Fil</th><th>Côté armoire</th><th>Côté terrain</th></tr></thead><tbody>${A.bornier.map((r) =>
      `<tr><td>X1:${r.borne}</td><td class="n">${esc(r.fil)}</td><td class="n">${esc(r.armoire)}</td><td class="n">${esc(r.terrain)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="discret">Aucun appareil du terrain (moteur, capteur, fin de course, électrovanne) relié à l'armoire.</p>`;
    $("d-nomen-c").innerHTML = `<p class="discret">${esc(schema.titre || "Schéma")} · ${A.n} colonne${A.n > 1 ? "s" : ""} de ${A.W} pas. Les numéros de fils et les colonnes sont ceux du <b>Repérage</b> (barre d'outils).</p>
      <h3>Nomenclature</h3>${tN}<h3>Bornier X1 <span class="discret">(appareils du terrain)</span></h3>${tB}
      <div class="rang"><button class="btn" type="button" id="nm-copier">Copier</button><button class="btn sec" type="button" id="nm-csv">Télécharger (CSV)</button><button class="btn sec" type="button" id="nm-imprimer">Imprimer</button></div>
      <p class="discret">« Copier » : à coller dans un tableur ou un traitement de texte. Le CSV s'ouvre dans Excel ou LibreOffice.</p>`;
    $("nm-copier").onclick = async () => { try { await navigator.clipboard.writeText(FO.tableaux(A, "\t")); toast("Nomenclature copiée."); } catch (e) { toast("La copie n'a pas marché : télécharge le CSV."); } };
    $("nm-csv").onclick = () => telecharger(new Blob(["\ufeff" + FO.tableaux(A, ";")], { type: "text/csv;charset=utf-8" }), "nomenclature-" + nomFichier() + ".csv");
    $("nm-imprimer").onclick = () => {
      $("sc-impression").innerHTML = `<h1>${esc(schema.titre || "Schéma")} : nomenclature</h1>${$("d-nomen-c").querySelectorAll(".nomen-defil")[0] ? $("d-nomen-c").querySelectorAll(".nomen-defil")[0].innerHTML : ""}${A.bornier.length ? `<h2>Bornier X1</h2>${$("d-nomen-c").querySelectorAll(".nomen-defil")[1].innerHTML}` : ""}`;
      fermerDialogues(); setTimeout(() => window.print(), 80);
    };
    ouvrirDialogue("d-nomen");
  }
  /* ---------- dimensionner l'armoire selon les normes (armoire.js, 4 décembre) : Olivier : « tiens compte de toutes les normes
     adéquates pour constituer une armoire électrique avec tous ses composants, comment dimensionner ses composants ».
     L'outil lit le schéma (ce qui est relié à quoi) : chaque départ (protections, réglages, contacteur, câble), le sectionnement,
     le transformateur de commande, les couleurs, l'enveloppe et son échauffement, les vérifications ; ✓ ✗ ⚠ ℹ et l'article de
     la norme. Les hypothèses (Icc, températures, câbles, plaques des moteurs…) sont gardées avec le schéma (schema.armoire) ;
     « Mettre ces réglages dans le schéma » règle les relais et les fusibles (on peut l'annuler). ---------- */
  const AR = window.SchemasArmoire || null;
  /* ---------- l'armoire : le choix des appareils (armoire.js, normes), l'armoire finale (implantation.js : rangement sur les rails, enveloppe,
     porte, intérieur, relief ; comme XL Pro de Legrand après la note de calcul de Caneco ou d'elec calc) et la liste du matériel (4 décembre) ---------- */
  const armEtat = { onglet: "normes", vue: window.innerWidth < 620 ? "interieur" : "deux", angle: 28, haut: 16, ouverte: true, sel: null };   // sur un téléphone : l'intérieur seul, plus grand
  function ouvrirArmoire(onglet) { if (!AR) return; if (onglet) armEtat.onglet = onglet; armEtat.sel = null; rendreArmoire(); ouvrirDialogue("d-armoire"); $("d-armoire-c").scrollTop = 0; }
  function rendreArmoire() {
    const C = $("d-armoire-c"), H = AR.valider(schema.armoire), r = AR.analyser(schema, M.netlist(schema), H), IM = window.SchemasImplantation, lay = IM ? r.implantation : null;
    if (!lay && armEtat.onglet !== "normes") armEtat.onglet = "normes";
    $("d-armoire-t").textContent = { normes: "Dimensionner l'armoire (normes)", finale: "L'armoire finale", materiel: "Le matériel de l'armoire" }[armEtat.onglet];
    const onglets = lay ? `<div class="arm-onglets" role="tablist" aria-label="L'armoire">${[["normes", "Le choix (normes)"], ["finale", "L'armoire finale"], ["materiel", "Le matériel"]].map(([k, t]) => `<button type="button" role="tab" data-onglet="${k}" aria-selected="${armEtat.onglet === k}">${t}</button>`).join("")}</div>` : "";
    if (armEtat.onglet === "finale") rendreFinale(C, H, r, lay, IM, onglets);
    else if (armEtat.onglet === "materiel") rendreMateriel(C, H, r, lay, IM, onglets);
    else rendreNormes(C, H, r, onglets);
    for (const b of C.querySelectorAll(".arm-onglets [data-onglet]")) b.onclick = () => { armEtat.onglet = b.dataset.onglet; armEtat.sel = null; rendreArmoire(); C.scrollTop = 0; };
    if (!schema.armoire) { schema.armoire = H; sauverBientot(); }   // ouvert une fois : le choix entre dans le dossier
  }
  // garder une hypothèse changée (le reste tel quel), puis redessiner à la même place
  function armGarder(H, change) {
    const C = $("d-armoire-c"), y = C.scrollTop, o = Object.assign({}, H, change);
    for (const k of Object.keys(change)) if (change[k] == null) delete o[k];
    schema.armoire = AR.valider(o); sauverBientot(); rendreArmoire(); C.scrollTop = y;
  }
  function rendreNormes(C, H, r, onglets) {
    let iccCalc = null;
    try { if (DI && schema.dim && Array.isArray(schema.dim.departs) && schema.dim.departs.length) iccCalc = DI.calculer(DI.valider(schema.dim)).iccTab; } catch (e) { iccCalc = null; }
    const opt = (o, v, f) => Object.keys(o).map((k) => `<option value="${k}"${k === v ? " selected" : ""}>${esc(f ? f(o[k], k) : o[k])}</option>`).join("");
    const num = (id, lab, v, pas) => `<label>${lab}<input type="number" id="${id}" value="${v}" step="${pas || "any"}" min="0" inputmode="decimal"></label>`;
    const mots = r.departs.filter((d) => d.type !== "chauffage");
    const env = H.env ? `${H.env.h} × ${H.env.l} × ${H.env.p}` : "";
    const ech = { ok: "conforme", ko: "à corriger", av: "à vérifier" };
    C.innerHTML = `${onglets}<p class="discret">L'outil lit ton schéma (ce qui est relié à quoi) et choisit chaque appareil de l'armoire d'après les normes : <b>NF EN 60204-1</b> (l'équipement électrique des machines), EN 60947 (l'appareillage), EN 61558 (les transformateurs), IEC TR 60890 (l'échauffement). Chaque ligne dit comment on choisit, et ✓ conforme, ✗ à corriger, ⚠ à vérifier, ℹ à savoir. Les références de catalogue (Schneider, Legrand) sont des exemples : la notice du matériel choisi fait foi.</p>
      <h3>Les hypothèses</h3>
      <div class="dim-g arm-hyp">
        ${num("arm-icc", "Courant de court-circuit à l'arrivée (kA)", H.icc, 0.5)}
        ${num("arm-ta", "Air de l'atelier, au plus chaud (°C)", H.ta, 1)}
        ${num("arm-ti", "Température permise dans l'armoire (°C)", H.ti, 1)}
        <label class="dim-large">Pose des câbles vers les récepteurs<select id="arm-pose">${opt(AR.POSES, H.pose)}</select></label>
        ${num("arm-L", "Longueur de ces câbles (m)", H.L, 1)}
        <label class="dim-large">Lieu de l'armoire<select id="arm-lieu">${opt(AR.LIEUX, H.lieu, (x) => `${x.nom} (${x.ip})`)}</select></label>
        <label>Matière de l'enveloppe<select id="arm-mat">${opt(AR.MATIERES, H.mat, (x) => x.nom)}</select></label>
        <label class="dim-large">Pose de l'enveloppe<select id="arm-penv">${opt(AR.POSES_ENV, H.penv, (x) => x.nom)}</select></label>
        <label>Enveloppe H × L × P (mm)<input type="text" id="arm-env" value="${esc(env)}" placeholder="proposée par l'outil" autocomplete="off"></label>
      </div>
      ${iccCalc ? `<p class="discret">Le calcul de l'installation donne ${nf(iccCalc, 1)} kA au tableau. <button class="btn sec" type="button" id="arm-icc-calc">Prendre ${nf(iccCalc, 1)} kA</button></p>` : `<p class="discret">L'Icc à l'arrivée vient de la note de calcul (Fichier → Calcul de l'installation) ou du distributeur.</p>`}
      ${mots.length || r.transfos.length ? `<details class="arm-plaques"${Object.keys(H.moteurs).length || Object.keys(H.transfos).length ? " open" : ""}><summary>Les plaques des moteurs, la longueur de chaque câble, la puissance des transformateurs</summary>
        ${mots.length ? `<div class="nomen-defil"><table class="nomen"><thead><tr><th>Moteur</th><th>Puissance</th><th>In de la plaque (A)</th><th>Câble (m)</th></tr></thead><tbody>${mots.map((d) => `<tr><td>${esc(d.ref)}</td><td class="n">${nf(d.P, 2)} kW</td>
          <td><input type="number" data-in="${esc(d.ref)}" value="${H.moteurs[d.ref] && H.moteurs[d.ref].in ? H.moteurs[d.ref].in : ""}" placeholder="${nf(d.inTableau, 2)} (catalogue)" step="any" min="0" inputmode="decimal" aria-label="Courant de plaque de ${esc(d.ref)}"></td>
          <td><input type="number" data-l="${esc(d.ref)}" value="${H.moteurs[d.ref] && H.moteurs[d.ref].L ? H.moteurs[d.ref].L : ""}" placeholder="${nf(H.L, 1)}" step="any" min="0" inputmode="decimal" aria-label="Longueur du câble de ${esc(d.ref)}"></td></tr>`).join("")}</tbody></table></div>` : ""}
        ${r.transfos.length ? `<div class="nomen-defil"><table class="nomen"><thead><tr><th>Transformateur</th><th>Au moins</th><th>Puissance choisie (VA)</th></tr></thead><tbody>${r.transfos.map((t) => `<tr><td>${esc(t.ref)}</td><td class="n">${t.Pmin} VA</td>
          <td><input type="number" data-va="${esc(t.ref)}" value="${H.transfos[t.ref] ? H.transfos[t.ref].va : ""}" placeholder="${t.Pmin}" step="1" min="0" inputmode="numeric" aria-label="Puissance choisie pour ${esc(t.ref)}"></td></tr>`).join("")}</tbody></table></div>` : ""}
      </details>` : ""}
      <div class="arm-bilan">${["ok", "ko", "av"].map((k) => `<span class="arm-${k}">${{ ok: "✓", ko: "✗", av: "⚠" }[k]} ${r.compte[k]} ${k === "ok" && r.compte.ok > 1 ? "conformes" : ech[k]}</span>`).join("")}</div>
      <div class="rang">${r.reglages.length ? `<button class="btn" type="button" id="arm-appliquer">Mettre ces réglages dans le schéma (${r.reglages.length})</button>` : ""}<button class="btn sec" type="button" id="arm-copier">Copier</button><button class="btn sec" type="button" id="arm-csv">Télécharger (CSV)</button><button class="btn sec" type="button" id="arm-imprimer">Imprimer</button></div>
      ${r.reglages.length ? `<p class="discret">Les réglages proposés : ${r.reglages.map((x) => `${esc(x.ref)} ${esc(x.quoi)} ${nf(x.avant, 2)} → ${nf(x.cal, 2)} A`).join(" ; ")}. Le bouton les écrit dans le schéma (Ctrl+Z les enlève).</p>` : ""}
      ${AR.html(r, esc)}
      <p class="discret">Ce choix entre dans le dossier (Fichier → Dossier, comme un pro) : les pages « Choix des appareils (normes) » à la fin, et les références proposées dans la nomenclature.${onglets ? " L'onglet « L'armoire finale » montre l'armoire avec ces appareils rangés dedans." : ""}</p>`;
    const lire = () => {
      const o = { icc: $("arm-icc").value, ta: $("arm-ta").value, ti: $("arm-ti").value, pose: $("arm-pose").value, L: $("arm-L").value, lieu: $("arm-lieu").value, mat: $("arm-mat").value, penv: $("arm-penv").value, moteurs: {}, transfos: {}, rangement: H.rangement, hbas: H.hbas };
      const e = $("arm-env").value.match(/\d+(?:[.,]\d+)?/g); if (e && e.length >= 3) o.env = { h: e[0].replace(",", "."), l: e[1].replace(",", "."), p: e[2].replace(",", ".") };
      for (const i of C.querySelectorAll("[data-in]")) if (i.value) (o.moteurs[i.dataset.in] = o.moteurs[i.dataset.in] || {}).in = i.value;
      for (const i of C.querySelectorAll("[data-l]")) if (i.value) (o.moteurs[i.dataset.l] = o.moteurs[i.dataset.l] || {}).L = i.value;
      for (const i of C.querySelectorAll("[data-va]")) if (i.value) o.transfos[i.dataset.va] = { va: i.value };
      return AR.valider(o);
    };
    // la courbe de chaque disjoncteur-moteur, avec le démarrage de son moteur (courbes.js)
    if (CBK) for (const tr of C.querySelectorAll(".arm-t tr")) {
      const td = tr.querySelectorAll("td"); if (td.length < 5 || !/surcharges \(disjoncteur-moteur/.test(td[2].textContent)) continue;
      const ref = td[1].textContent; if (!schema.pieces.some((p) => p.type === "disj_moteur" && p.ref === ref)) continue;
      const bt = document.createElement("button"); bt.type = "button"; bt.className = "btn sec arm-cb"; bt.textContent = "Voir sa courbe"; bt.dataset.gv = ref; td[4].appendChild(bt);
    }
    for (const bt of C.querySelectorAll("[data-gv]")) bt.onclick = () => ouvrirCourbesGV(r, bt.dataset.gv);
    const garder = () => { const y = C.scrollTop; schema.armoire = lire(); sauverBientot(); rendreArmoire(); C.scrollTop = y; };
    for (const i of C.querySelectorAll(".arm-hyp input, .arm-hyp select, .arm-plaques input")) i.addEventListener("change", garder);
    if ($("arm-icc-calc")) $("arm-icc-calc").onclick = () => { $("arm-icc").value = Math.round(iccCalc * 10) / 10; garder(); };
    if ($("arm-appliquer")) $("arm-appliquer").onclick = () => {
      if (!schema.armoire) schema.armoire = H;
      const n = AR.appliquer(schema, r); commit(); const y = C.scrollTop; rendreArmoire(); C.scrollTop = y;
      toast(`${n} réglage${n > 1 ? "s" : ""} mis dans le schéma.`);
    };
    $("arm-copier").onclick = async () => { try { await navigator.clipboard.writeText(AR.texte(r, "\t")); toast("Copié : colle-le dans un tableur ou un traitement de texte."); } catch (e) { toast("La copie n'a pas marché : télécharge le CSV."); } };
    $("arm-csv").onclick = () => telecharger(new Blob(["﻿" + AR.texte(r, ";")], { type: "text/csv;charset=utf-8" }), "armoire-" + nomFichier() + ".csv");
    $("arm-imprimer").onclick = () => {
      $("sc-impression").innerHTML = `<h1>${esc(schema.titre || "Schéma")} : l'armoire selon les normes</h1><p>${["ok", "ko", "av"].map((k) => `${{ ok: "✓", ko: "✗", av: "⚠" }[k]} ${r.compte[k]} ${ech[k]}`).join(" · ")}</p>${AR.html(r, esc)}`;
      fermerDialogues(); setTimeout(() => window.print(), 80);
    };
  }
  // le cartouche de la plaque signalétique : le projet et l'indice du dossier
  function armPlaque() {
    let projet = schema.titre || "Schéma", ind = "A";
    try { if (DO) { const d = DO.completer(schema, {}); projet = d.projet; ind = d.indices[d.indices.length - 1].i; } } catch (e) { /* le titre suffit */ }
    return { titre: projet, schema: `${projet} ind. ${ind}` };
  }
  function armSvg(lay, r, IM, vue) {
    const o = Object.assign(armPlaque(), { angle: armEtat.angle, hauteur: armEtat.haut, ouverte: armEtat.ouverte });
    return vue === "porte" ? IM.svgPorte(lay, r, o) : vue === "interieur" ? IM.svgInterieur(lay, o) : vue === "relief" ? IM.svgRelief(lay, r, o) : IM.svgPlan(lay, r, o);
  }
  function rendreFinale(C, H, r, lay, IM, onglets) {
    const E = lay.env, th = r.thermique || {}, env = r.sections.find((S) => S.id === "env"), alertes = env ? env.lignes.filter((l) => l.etat === "ko" || l.etat === "av") : [];
    const nR = lay.rangees.length, haut = lay.hauteurs, sel = armEtat.sel ? lay.rangees.flatMap((x) => x.items).find((it) => it.cle === armEtat.sel) : null;
    if (!sel) armEtat.sel = null;
    const puce = (t, k) => `<span class="${k ? "arm-" + k : ""}">${t}</span>`;
    const hOk = haut.okApp && haut.okBornes && haut.okCmd && haut.okPoignee;
    const vues = [["deux", "Porte et intérieur"], ["porte", "La porte"], ["interieur", "L'intérieur"], ["relief", "En relief"]];
    const envOpts = IM.ENVELOPPES.map((e) => { const v = e.join("×"), choisi = H.env && H.env.h === e[0] && H.env.l === e[1] && H.env.p === e[2]; return `<option value="${v}"${choisi ? " selected" : ""}>${e[0]} × ${e[1]} × ${e[2]} mm${e[0] >= 1600 ? " (au sol)" : ""}</option>`; });
    const perso = H.env && !IM.ENVELOPPES.some((e) => e[0] === H.env.h && e[1] === H.env.l && e[2] === H.env.p);
    C.innerHTML = `${onglets}<p class="discret">Comme XL Pro (Legrand) après la note de calcul (Caneco, elec calc) : chaque appareil du schéma est rangé sur les rails, par fonction (en haut l'arrivée et les protections, puis les contacteurs et les relais, puis l'automate et les variateurs ; le bornier X1 en bas, la barrette de terre PE), avec des goulottes entre les rails ; l'outil prend la plus petite enveloppe qui contient tout, avec 20 % de place en réserve. Sur la porte : les boutons, les voyants, l'arrêt d'urgence, la poignée du sectionneur (juste devant lui), le triangle « danger électrique » et la plaque signalétique. <b>Pour changer le rangement</b>, fais glisser un appareil sur un autre rail (vue « L'intérieur » ou « Porte et intérieur »), ou touche-le puis utilise les flèches. Les dimensions viennent des catalogues, arrondies.</p>
      <div class="arm-bilan">${puce(`${esc(lay.genre)} ${E.h} × ${E.l} × ${E.p} mm`)}${puce(`${nR} rangée${nR > 1 ? "s" : ""} d'appareils, ${lay.bornier.length} de bornes`)}${puce(`occupé à ${nf(100 * lay.taux, 0)} %`, lay.okRangs && lay.okH ? (lay.taux > 0.8 ? "av" : "ok") : "ko")}${puce(`profondeur ${lay.okP ? "✓" : "✗"} (${nf(lay.besoinP, 0)} mm)`, lay.okP ? "ok" : "ko")}${puce(`${nf(th.P || lay.P, 0)} W · Ti ≈ ${nf(th.Ti || 0, 0)} °C${th.Q > 0 ? " · ventilateur" : th.Qk > 0 ? " · climatiseur" : ""}`, th.Q > 0 || th.Qk > 0 ? "av" : "ok")}${puce(`hauteurs ${hOk ? "✓" : "✗"}`, hOk ? "ok" : "ko")}</div>
      <div class="dim-g arm-fin">
        <label class="dim-large">Enveloppe (H × L × P)<select id="arm-envsel"><option value="">${lay.propose ? `la plus petite qui convient : ${E.h} × ${E.l} × ${E.p} mm` : "la plus petite qui convient"}</option>${perso ? `<option value="perso" selected>${H.env.h} × ${H.env.l} × ${H.env.p} mm (la tienne)</option>` : ""}${envOpts.join("")}</select></label>
        <label>Bas de l'armoire au-dessus du sol (m)<input type="number" id="arm-hbas" value="${H.hbas != null ? H.hbas : ""}" placeholder="${nf(haut.bas, 2)} (proposé)" step="0.05" min="0" max="2.5" inputmode="decimal"></label>
      </div>
      <div class="arm-barre"><div class="ma-onglets" role="tablist" aria-label="La vue">${vues.map(([k, t]) => `<button type="button" role="tab" data-vue="${k}" aria-selected="${armEtat.vue === k}">${t}</button>`).join("")}</div>
        ${armEtat.vue === "relief" ? `<label class="arm-curseur">Tourner<input type="range" id="arm-angle" min="-75" max="75" step="1" value="${armEtat.angle}"></label><label class="arm-curseur">Hauteur<input type="range" id="arm-haut" min="0" max="45" step="1" value="${armEtat.haut}"></label><label class="dim-case"><input type="checkbox" id="arm-ouverte"${armEtat.ouverte ? " checked" : ""}> porte ouverte</label>` : ""}</div>
      ${armEtat.vue !== "porte" && armEtat.vue !== "relief" ? `<div class="arm-sel" id="arm-sel">${sel ? `<b>${esc(sel.refs.join(" + "))}</b> <span>${esc(sel.nom)}</span>
        <button class="btn sec" type="button" data-bouge="g" aria-label="Vers la gauche">←</button><button class="btn sec" type="button" data-bouge="d" aria-label="Vers la droite">→</button><button class="btn sec" type="button" data-bouge="h" aria-label="Sur la rangée du dessus">↑</button><button class="btn sec" type="button" data-bouge="b" aria-label="Sur la rangée du dessous">↓</button><button class="btn sec" type="button" data-bouge="x" aria-label="Fini">✓</button>`
        : `<span class="discret">Touche un appareil pour le déplacer, ou fais-le glisser.</span>`}</div>` : armEtat.vue === "relief" ? `<p class="discret arm-aide">Fais glisser le dessin pour tourner autour de l'armoire.</p>` : ""}
      <div class="arm-dessin${armEtat.vue === "relief" ? " arm-tourne" : ""}" id="arm-dessin">${armSvg(lay, r, IM, armEtat.vue)}</div>
      ${alertes.length ? alertes.map((l) => `<p class="do-alerte"><b>${l.etat === "ko" ? "✗" : "⚠"} ${esc(l.quoi)} :</b> ${esc(l.aide || l.choix)}</p>`).join("") : ""}
      ${lay.dehors.length ? `<p class="discret">Hors de l'armoire (raccordés au bornier X1) : ${lay.dehors.map((x) => esc(x.ref)).join(", ")}.</p>` : ""}
      <div class="rang"><button class="btn sec" type="button" id="arm-auto"${H.rangement ? "" : " disabled"}>Disposition automatique</button><button class="btn sec" type="button" id="arm-svg">Télécharger le dessin (SVG)</button><button class="btn sec" type="button" id="arm-fimprimer">Imprimer</button></div>
      <p class="discret">L'armoire finale entre dans le dossier (Fichier → Dossier) : l'implantation (la porte et l'intérieur, cotés), l'armoire en relief et la liste du matériel.</p>`;
    // les choix
    $("arm-envsel").onchange = () => { const v = $("arm-envsel").value; if (v === "perso") return; const e = v ? v.split("×").map(Number) : null; armGarder(H, { env: e ? { h: e[0], l: e[1], p: e[2] } : null }); };
    $("arm-hbas").onchange = () => { const v = $("arm-hbas").value.replace(",", "."); armGarder(H, { hbas: v === "" ? null : v }); };
    for (const b of C.querySelectorAll("[data-vue]")) b.onclick = () => { armEtat.vue = b.dataset.vue; const y = C.scrollTop; rendreArmoire(); C.scrollTop = y; };
    $("arm-auto").onclick = () => { armEtat.sel = null; armGarder(H, { rangement: null }); toast("Les appareils sont rangés par fonction."); };
    $("arm-svg").onclick = () => telecharger(new Blob([armSvg(lay, r, IM, armEtat.vue)], { type: "image/svg+xml" }), `armoire-${nomFichier()}-${armEtat.vue}.svg`);
    $("arm-fimprimer").onclick = () => {
      const o = armPlaque();
      $("sc-impression").innerHTML = `<h1>${esc(schema.titre || "Schéma")} : l'armoire finale</h1><p>${esc(lay.genre)} ${E.h} × ${E.l} × ${E.p} mm · ${nR} rangée${nR > 1 ? "s" : ""} · occupé à ${nf(100 * lay.taux, 0)} %</p>${IM.svgPlan(lay, r, o)}`
        + `<h2>En relief</h2><div style="display:flex;gap:6mm">${IM.svgRelief(lay, r, Object.assign({}, o, { ouverte: false }))}${IM.svgRelief(lay, r, Object.assign({}, o, { ouverte: true }))}</div>`
        + `<h2>Liste du matériel</h2>${armMatTable(IM.materiel(lay, r))}`;
      fermerDialogues(); setTimeout(() => window.print(), 80);
    };
    // le relief : les curseurs, et tourner en faisant glisser
    const D = $("arm-dessin");
    const relief = () => { D.innerHTML = IM.svgRelief(lay, r, Object.assign(armPlaque(), { angle: armEtat.angle, hauteur: armEtat.haut, ouverte: armEtat.ouverte })); };
    if (armEtat.vue === "relief") {
      $("arm-angle").oninput = () => { armEtat.angle = +$("arm-angle").value; relief(); };
      $("arm-haut").oninput = () => { armEtat.haut = +$("arm-haut").value; relief(); };
      $("arm-ouverte").onchange = () => { armEtat.ouverte = $("arm-ouverte").checked; relief(); };
      let g = null, f = 0;
      D.onpointerdown = (e) => { g = { x: e.clientX, y: e.clientY, a: armEtat.angle, h: armEtat.haut }; D.setPointerCapture(e.pointerId); };
      D.onpointermove = (e) => {
        if (!g) return;
        armEtat.angle = Math.round(Math.max(-75, Math.min(75, g.a + (e.clientX - g.x) * 0.35)));
        armEtat.haut = Math.round(Math.max(0, Math.min(45, g.h + (e.clientY - g.y) * 0.2)));
        if (!f) f = requestAnimationFrame(() => { f = 0; relief(); $("arm-angle").value = armEtat.angle; $("arm-haut").value = armEtat.haut; });
      };
      D.onpointerup = D.onpointercancel = () => { g = null; };
      return;
    }
    // le rangement : glisser un appareil d'un rail à l'autre (ou le toucher, puis les flèches)
    const rangs = () => lay.rangees.map((x) => x.items.map((it) => it.cle));
    const ranger = (R) => armGarder(H, { rangement: R.filter((x) => x.length) });
    const bouger = (cle, sens) => {
      const R = rangs(), i = R.findIndex((x) => x.indexOf(cle) >= 0); if (i < 0) return;
      const j = R[i].indexOf(cle);
      if (sens === "g" && j > 0) [R[i][j - 1], R[i][j]] = [R[i][j], R[i][j - 1]];
      else if (sens === "d" && j < R[i].length - 1) [R[i][j + 1], R[i][j]] = [R[i][j], R[i][j + 1]];
      else if (sens === "h" && i > 0) { R[i].splice(j, 1); R[i - 1].push(cle); }
      else if (sens === "b") { R[i].splice(j, 1); if (i === R.length - 1) R.push([cle]); else R[i + 1].push(cle); }
      else return;
      ranger(R);
    };
    for (const b of C.querySelectorAll("[data-bouge]")) b.onclick = () => { if (b.dataset.bouge === "x") { armEtat.sel = null; const y = C.scrollTop; rendreArmoire(); C.scrollTop = y; } else bouger(armEtat.sel, b.dataset.bouge); };
    for (const el of D.querySelectorAll(".arm-app")) {
      const cle = el.dataset.cle, it = lay.rangees.flatMap((x) => x.items).find((q) => q.cle === cle); if (!it) continue;
      el.setAttribute("tabindex", "0"); el.setAttribute("role", "button"); el.setAttribute("aria-label", `${it.refs.join(" + ")} : ${it.nom}`);
      if (cle === armEtat.sel) el.classList.add("arm-choisi");
      const pt = (e) => { const m = el.parentNode.getScreenCTM(); return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()) : { x: 0, y: 0 }; };
      let g = null;
      el.onpointerdown = (e) => { e.preventDefault(); g = { p: pt(e), bouge: false }; el.setPointerCapture(e.pointerId); el.classList.add("arm-glisse"); };
      el.onpointermove = (e) => {
        if (!g) return; const p = pt(e), dx = p.x - g.p.x, dy = p.y - g.p.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) g.bouge = true;
        el.setAttribute("transform", `translate(${it.x + dx} ${it.y + dy})`);
      };
      el.onpointercancel = () => { g = null; el.classList.remove("arm-glisse"); el.setAttribute("transform", `translate(${it.x} ${it.y})`); };
      el.onpointerup = (e) => {
        if (!g) return; const p = pt(e), bouge = g.bouge; g = null; el.classList.remove("arm-glisse");
        if (!bouge) { armEtat.sel = armEtat.sel === cle ? null : cle; const y = C.scrollTop; rendreArmoire(); C.scrollTop = y; return; }
        // la rangée sous le point lâché (au-dessous de la dernière : une rangée de plus), et la place parmi ses appareils
        const RG = lay.rangees, yc = p.y; let k = RG.findIndex((x) => yc >= x.y - G_DEMI && yc <= x.y + x.h + G_DEMI);
        if (k < 0) k = yc < (RG[0] ? RG[0].y : 0) ? 0 : RG.length;
        const R = rangs(); for (const x of R) { const j = x.indexOf(cle); if (j >= 0) x.splice(j, 1); }
        if (k >= R.length) R.push([cle]);
        else { const autres = RG[k].items.filter((q) => q.cle !== cle); let j = autres.filter((q) => q.x + q.w / 2 < p.x).length; const pos = R[k]; const avant = autres[j] ? pos.indexOf(autres[j].cle) : pos.length; pos.splice(avant < 0 ? pos.length : avant, 0, cle); }
        armEtat.sel = cle; ranger(R);
      };
      el.onkeydown = (e) => {
        const sens = { ArrowLeft: "g", ArrowRight: "d", ArrowUp: "h", ArrowDown: "b" }[e.key];
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); armEtat.sel = cle; const y = C.scrollTop; rendreArmoire(); C.scrollTop = y; }
        else if (sens) { e.preventDefault(); armEtat.sel = cle; bouger(cle, sens); }
      };
    }
    if (armEtat.sel) { const x = D.querySelector(`.arm-app[data-cle="${CSS.escape(armEtat.sel)}"]`); if (x && document.activeElement !== x && x.focus) x.focus({ preventScroll: true }); }
  }
  const G_DEMI = 20;   // la moitié d'une goulotte : un appareil lâché sur la goulotte va sur la rangée la plus proche
  function armMatTable(L) {
    return `<div class="nomen-defil"><table class="nomen arm-mat"><thead><tr><th>Qté</th><th>Désignation</th><th>Référence</th><th>Repères</th></tr></thead><tbody>${L.map((x) => `<tr><td class="n">${x.qte}</td><td>${esc(x.designation)}</td><td>${esc(x.ref)}</td><td>${esc(x.reps)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  function rendreMateriel(C, H, r, lay, IM, onglets) {
    const L = IM.materiel(lay, r), E = lay.env;
    const texte = (sep) => [["Qté", "Désignation", "Référence", "Repères"]].concat(L.map((x) => [x.qte, x.designation, x.ref, x.reps])).map((l) => l.map((v) => { const t = String(v == null ? "" : v); return sep === ";" && /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; }).join(sep)).join("\n");
    C.innerHTML = `${onglets}<p class="discret">La liste du matériel de l'armoire (${esc(lay.genre)} ${E.h} × ${E.l} × ${E.p} mm), comme celle d'XL Pro : les appareils du schéma avec les références proposées par le choix (normes), l'enveloppe, les rails et les goulottes (en barres de 2 m), les bornes à la section de leurs fils, les presse-étoupes (un par câble qui sort), la ventilation si le calcul en demande, et le repérage. Les références sont des exemples : la notice du matériel choisi fait foi.</p>
      ${armMatTable(L)}
      <div class="rang"><button class="btn sec" type="button" id="arm-mcopier">Copier</button><button class="btn sec" type="button" id="arm-mcsv">Télécharger (CSV)</button><button class="btn sec" type="button" id="arm-mimprimer">Imprimer</button><button class="btn sec" type="button" id="arm-etiq">Imprimer les étiquettes</button></div>
      <p class="discret">Elle entre dans le dossier (Fichier → Dossier), après l'implantation de l'armoire.</p>`;
    $("arm-mcopier").onclick = async () => { try { await navigator.clipboard.writeText(texte("\t")); toast("Copié : colle-le dans un tableur."); } catch (e) { toast("La copie n'a pas marché : télécharge le CSV."); } };
    $("arm-mcsv").onclick = () => telecharger(new Blob(["﻿" + texte(";")], { type: "text/csv;charset=utf-8" }), "materiel-" + nomFichier() + ".csv");
    $("arm-etiq").onclick = () => {
      const T = IM.etiquettes(lay), bloc = (titre, L, w) => L.length ? `<h2>${titre}</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(${w}mm,1fr));gap:2mm">${L.map((e) => `<div style="border:.3mm solid #000;border-radius:1mm;padding:1.2mm 2mm;font:9pt Arial,sans-serif;break-inside:avoid"><b style="font-size:${e.sorte === "borne" ? 9 : 12}pt">${esc(e.rep)}</b>${e.txt ? `<br>${esc(e.txt)}` : ""}</div>`).join("")}</div>` : "";
      $("sc-impression").innerHTML = `<h1>${esc(schema.titre || "Schéma")} : les étiquettes de l'armoire</h1><p>À découper et coller : sur la plaque, sous chaque appareil ; sur la porte, sous chaque bouton ou voyant ; sur le bornier, les repères des bornes.</p>`
        + bloc("Les appareils de la plaque", T.filter((e) => e.sorte === "plaque"), 42) + bloc("La porte (plaques gravées)", T.filter((e) => e.sorte === "porte"), 42) + bloc("Le bornier X1", T.filter((e) => e.sorte === "borne"), 24);
      fermerDialogues(); setTimeout(() => window.print(), 80);
    };
    $("arm-mimprimer").onclick = () => { $("sc-impression").innerHTML = `<h1>${esc(schema.titre || "Schéma")} : liste du matériel de l'armoire</h1><p>${esc(lay.genre)} ${E.h} × ${E.l} × ${E.p} mm</p>${armMatTable(L)}`; fermerDialogues(); setTimeout(() => window.print(), 80); };
  }
  /* ---------- les courbes des disjoncteurs, selon la marque (courbes.js, 4 décembre) : Olivier : « et aussi des courbes pour les
     disjoncteurs en fonction des marques ». Jusqu'à quatre appareils sur le même graphique, comme les catalogues (temps en fonction
     du courant, échelles logarithmiques) ; un courant à lire ; le démarrage d'un moteur ; gardé dans le navigateur (schemas:courbes) ---------- */
  const CBK = window.SchemasCourbes || null;
  let cbEtat = null;
  const CB_DEFAUT = () => ({ L: [{ g: "schneider-ic60n", courbe: "D", In: 16 }, { g: "legrand-dx3", courbe: "D", In: 16 }, { g: "hager", courbe: "D", In: 16 }], I: 250, axe: "A", dem: null, icc: 0 });   // à 250 A : instantané chez Schneider et Legrand, pas forcément chez Hager
  function ouvrirCourbes(pre) {
    if (!CBK) return;
    const sv = lire("schemas:courbes");
    cbEtat = pre ? Object.assign(CB_DEFAUT(), pre) : sv && Array.isArray(sv.L) && sv.L.length ? Object.assign(CB_DEFAUT(), sv) : CB_DEFAUT();
    cbEtat.L = cbEtat.L.slice(0, 4).map((d) => CBK.valider(d));
    if (pre) garder("schemas:courbes", cbEtat);
    rendreCourbes(); ouvrirDialogue("d-courbes"); $("d-courbes-c").scrollTop = 0;
    if (history.replaceState && !pre) history.replaceState(null, "", "#courbes");
  }
  // le disjoncteur-moteur d'un départ (le choix des appareils) : sa plage, son réglage, le démarrage de son moteur, l'Icc
  function ouvrirCourbesGV(r, ref) {
    const pc = schema.pieces.find((p) => p.type === "disj_moteur" && p.ref === ref); if (!pc) return;
    const ch = (r.chaines || []).find((c) => c.app.some((a) => a.ref === ref && a.type === "disj_moteur")), a = ch ? ch.app.find((x) => x.ref === ref && x.type === "disj_moteur") : null;
    const cal = Number(M.parametres(pc).cal) || (a ? a.I : 1), In = a ? a.I : cal, plage = (r.refs || {})[ref];
    const d = CBK.valider({ g: "schneider-gv2", p: /^GV/.test(plage || "") ? plage : null, ir: cal });
    ouvrirCourbes({ L: [d], I: Math.round(6 * In * 10) / 10, axe: "A", dem: { In: Math.round(In * 100) / 100, k: 6, td: 2 }, icc: r.hyp && r.hyp.icc ? r.hyp.icc * 1000 : 0 });
  }
  function rendreCourbes() {
    const C = $("d-courbes-c"), E = cbEtat; if (!C || !E) return;
    brancherCourbes();
    const opt = (L, v, f) => L.map((x) => `<option value="${esc(x)}"${x === v ? " selected" : ""}>${esc(f ? f(x) : x)}</option>`).join("");
    const gam = (v) => Object.keys(CBK.SORTES).map((so) => `<optgroup label="${esc(CBK.SORTES[so])}">${CBK.GAMMES.filter((x) => x.sorte === so).map((x) => `<option value="${x.id}"${x.id === v ? " selected" : ""}>${esc(x.marque === "Norme" ? x.nom : x.marque + " " + x.nom)}</option>`).join("")}</optgroup>`).join("");
    const champs = (d, i) => {
      const G = CBK.gamme(d.g);
      if (G.sorte === "modulaire") return `<label>Courbe<select data-cb="${i}.courbe">${opt(Object.keys(G.courbes), d.courbe, (x) => `${x} : ${nf(G.courbes[x][0], 1)} à ${nf(G.courbes[x][1], 1)} In${(G.magSeul || []).indexOf(x) >= 0 ? " (magnétique seul)" : ""}`)}</select></label>`
        + `<label>Calibre In<select data-cb="${i}.In">${opt(CBK.calibresDe(G, d.courbe), d.In, (x) => nf(x, 2) + " A")}</select></label>`;
      if (G.sorte === "moteur") { const p = G.plages.find((x) => x[0] === d.p);
        return `<label>Plage<select data-cb="${i}.p">${opt(G.plages.map((x) => x[0]), d.p, (x) => { const q = G.plages.find((y) => y[0] === x); return G.id === "legrand-mpx3" ? x : `${x} (${nf(q[1], 2)} à ${nf(q[2], 2)} A)`; })}</select></label>`
          + `<label>Réglage Ir (A)<input type="number" data-cb="${i}.ir" value="${d.ir}" min="${p[1]}" max="${p[2]}" step="any" inputmode="decimal"></label>`; }
      return `<label>Calibre In<select data-cb="${i}.In">${opt(G.calibres, d.In, (x) => nf(x, 0) + " A")}</select></label><label>Réglage Ir<select data-cb="${i}.k">${opt(G.k, d.k, (x) => `${nf(x, 1)} × In = ${nf(x * d.In, 0)} A`)}</select></label>`;
    };
    const lec = E.I > 0 ? CBK.lecture(E.L, E.I) : [];
    const dems = E.dem && E.dem.In > 0 ? E.L.map((d) => CBK.demarrage(d, E.dem)) : [];
    const reperes = (E.I > 0 ? [{ I: E.I, nom: "I", sorte: "lu" }] : []).concat(E.icc > 0 ? [{ I: E.icc, nom: "Icc", sorte: "icc" }] : []);
    C.innerHTML = `<p class="discret">Les courbes de déclenchement, comme dans les catalogues : le temps en fonction du courant, sur des échelles logarithmiques. La bande colorée va du déclenchement le plus rapide au plus lent (les tolérances de fabrication, à froid). Les seuils viennent des fiches techniques de chaque marque ; entre ces points, c'est l'allure (la notice du constructeur donne la courbe exacte). Compare : la courbe D n'a pas le même seuil haut chez Schneider (14,4 In), Legrand (14 In) et Hager (20 In).</p>
      <div class="cb-liste">${E.L.map((d, i) => { const t = CBK.texte(d); return `<fieldset class="cb-app" style="--cb:${CBK.COUL[i % CBK.COUL.length]}"><legend><span class="cb-pastille"></span>Appareil ${i + 1}</legend>
        <div class="dim-g"><label class="dim-large">Marque et gamme<select data-cb="${i}.g">${gam(d.g)}</select></label>${champs(d, i)}</div>
        <p class="cb-txt">${esc(t.th)}<br>${esc(t.mag)}</p>${E.L.length > 1 ? `<button class="btn sec" type="button" data-cbx="${i}">Enlever</button>` : ""}</fieldset>`; }).join("")}</div>
      <div class="rang">${E.L.length < 4 ? `<button class="btn sec" type="button" id="cb-ajout">Ajouter un disjoncteur</button>` : ""}<button class="btn sec" type="button" id="cb-defaut">Revenir à l'exemple</button></div>
      <div class="dim-g cb-opts">
        <label>Courant à lire (A)<input type="number" id="cb-I" value="${E.I || ""}" min="0" step="any" inputmode="decimal" placeholder="ex. 250"></label>
        <label>Icc à marquer (A)<input type="number" id="cb-icc" value="${E.icc || ""}" min="0" step="any" inputmode="decimal" placeholder="facultatif"></label>
        <label>L'axe des courants<select id="cb-axe">${opt(["A", "x"], E.axe, (x) => (x === "A" ? "en ampères" : "en multiples du réglage (appareil 1)"))}</select></label>
        <label class="dim-case"><input type="checkbox" id="cb-dem"${E.dem ? " checked" : ""}> le démarrage d'un moteur</label>
        ${E.dem ? `<label>In du moteur (A)<input type="number" id="cb-dIn" value="${E.dem.In || ""}" min="0" step="any" inputmode="decimal"></label><label>Id / In<input type="number" id="cb-dk" value="${E.dem.k || 6}" min="1" max="12" step="0.5" inputmode="decimal"></label><label>Durée du démarrage (s)<input type="number" id="cb-dtd" value="${E.dem.td || 2}" min="0.1" max="60" step="0.5" inputmode="decimal"></label>` : ""}
      </div>
      <div class="arm-dessin cb-dessin" id="cb-dessin">${CBK.svg(E.L, { axe: E.axe, reperes, dem: E.dem && E.dem.In > 0 ? E.dem : null })}</div>
      ${lec.length ? `<div class="cb-lecture"><b>À ${nf(E.I, 2)} A :</b><ul>${lec.map((l, i) => `<li style="--cb:${CBK.COUL[i % CBK.COUL.length]}"><span class="cb-pastille"></span><b>${esc(l.c.nom)}</b> : ${esc(l.texte)}.</li>`).join("")}</ul></div>` : ""}
      ${dems.length ? `<div class="cb-lecture"><b>Le démarrage (${nf(E.dem.In * (E.dem.k || 6), 1)} A pendant ${nf(E.dem.td || 2, 1)} s, puis ${nf(E.dem.In, 2)} A) :</b><ul>${dems.map((v, i) => `<li class="${v.ok ? "arm-ok" : "arm-ko"}" style="--cb:${CBK.COUL[i % CBK.COUL.length]}"><span class="cb-pastille"></span><b>${esc(CBK.caracteristiques(E.L[i]).nom)}</b> : ${v.ok ? "✓ il laisse démarrer le moteur, et ne déclenche pas en marche normale" : "✗ " + esc(v.raisons.join(" ; "))}.</li>`).join("")}</ul></div>` : ""}
      <details class="dim-prof"><summary>D'où viennent ces valeurs</summary><ul>${[...new Set(E.L.map((d) => d.g))].map((g) => { const G = CBK.gamme(g); return `<li><b>${esc(G.marque === "Norme" ? G.nom : G.marque + " " + G.nom)}</b> : ${esc(G.source)}.</li>`; }).join("")}</ul></details>
      <div class="rang"><button class="btn sec" type="button" id="cb-svg">Télécharger le dessin (SVG)</button><button class="btn sec" type="button" id="cb-imp">Imprimer</button></div>`;
  }
  function brancherCourbes() {
    const z = $("d-courbes-c"); if (!z || z.dataset.b) return; z.dataset.b = "1";
    const refaire = () => { const y = z.scrollTop; garder("schemas:courbes", cbEtat); rendreCourbes(); z.scrollTop = y; };
    const nombre = (v) => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) && n > 0 ? n : 0; };
    z.addEventListener("change", (ev) => {
      const E = cbEtat, t = ev.target; if (!E) return;
      if (t.dataset.cb) {
        const [i, k] = t.dataset.cb.split("."), d = Object.assign({}, E.L[+i]);
        if (k === "g") { const G = CBK.gamme(t.value); E.L[+i] = CBK.valider(G && G.sorte === "moteur" ? { g: t.value, ir: d.ir || d.In } : { g: t.value, courbe: d.courbe, In: d.In || (d.ir ? Math.ceil(d.ir) : 16), k: d.k }); }
        else { d[k] = k === "ir" ? nombre(t.value) : t.value; if (k === "p") delete d.ir; E.L[+i] = CBK.valider(d); }
      } else if (t.id === "cb-I") E.I = nombre(t.value);
      else if (t.id === "cb-icc") E.icc = nombre(t.value);
      else if (t.id === "cb-axe") E.axe = t.value === "x" ? "x" : "A";
      else if (t.id === "cb-dem") E.dem = t.checked ? { In: E.dem && E.dem.In ? E.dem.In : Math.round((CBK.caracteristiques(E.L[0]).Ir || 10) * 100) / 100, k: 6, td: 2 } : null;
      else if (E.dem && t.id === "cb-dIn") E.dem.In = nombre(t.value);
      else if (E.dem && t.id === "cb-dk") E.dem.k = nombre(t.value) || 6;
      else if (E.dem && t.id === "cb-dtd") E.dem.td = nombre(t.value) || 2;
      else return;
      refaire();
    });
    z.addEventListener("click", (ev) => {
      const E = cbEtat, b = ev.target.closest("button"); if (!E || !b) return;
      if (b.dataset.cbx != null) { E.L.splice(+b.dataset.cbx, 1); refaire(); return; }
      if (b.id === "cb-ajout" && E.L.length < 4) {
        // un appareil de la même sorte, d'une autre marque, au même calibre ou au même réglage
        const d = E.L[E.L.length - 1], G = CBK.gamme(d.g), pris = new Set(E.L.map((x) => x.g));
        const autre = CBK.GAMMES.find((x) => x.sorte === G.sorte && !pris.has(x.id)) || G;
        E.L.push(CBK.valider(G.sorte === "moteur" ? { g: autre.id, ir: d.ir } : { g: autre.id, courbe: d.courbe, In: d.In, k: d.k }));
        refaire(); return;
      }
      if (b.id === "cb-defaut") { cbEtat = CB_DEFAUT(); cbEtat.L = cbEtat.L.map((d) => CBK.valider(d)); refaire(); return; }
      if (b.id === "cb-svg") { telecharger(new Blob([CBK.svg(E.L, { axe: E.axe, reperes: (E.I > 0 ? [{ I: E.I, nom: "I", sorte: "lu" }] : []).concat(E.icc > 0 ? [{ I: E.icc, nom: "Icc", sorte: "icc" }] : []), dem: E.dem && E.dem.In > 0 ? E.dem : null })], { type: "image/svg+xml" }), "courbes-disjoncteurs.svg"); return; }
      if (b.id === "cb-imp") {
        const lec = E.I > 0 ? CBK.lecture(E.L, E.I) : [];
        $("sc-impression").innerHTML = `<h1>Courbes de déclenchement</h1>${$("cb-dessin").innerHTML}<ul>${E.L.map((d) => { const t = CBK.texte(d); return `<li><b>${esc(t.nom)}</b> : ${esc(t.th)} ; ${esc(t.mag)}.</li>`; }).join("")}</ul>`
          + (lec.length ? `<p><b>À ${nf(E.I, 2)} A :</b> ${lec.map((l) => `${esc(l.c.nom)} : ${esc(l.texte)}`).join(" ; ")}.</p>` : "");
        fermerDialogues(); setTimeout(() => window.print(), 80);
      }
    });
  }
  /* ---------- le dossier, comme un pro (dossier.js, 3 décembre) : page de garde, sommaire, folios dans leur cadre avec le cartouche,
     renvois folio.colonne, nomenclature, bornier, entrées et sorties ; ce qu'on écrit pour le cartouche est gardé dans le fichier (schema.dossier) ---------- */
  function svgZone(s, net, z) {   // le dessin, seulement ce qui touche la fenêtre d'un folio (z : x0, y0, x1, y1, en pas)
    const dans = (b) => b[2] >= z[0] && b[0] <= z[2] && b[3] >= z[1] && b[1] <= z[3], P = [], place = SY.ranger(s, net);
    for (const f of s.fils) { let b = [Infinity, Infinity, -Infinity, -Infinity]; for (const q of f.pts) b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])]; if (dans(b)) P.push(svgFil(f, net, null, false)); }
    for (const pc of s.pieces) if (dans(M.boiteAbs(pc))) P.push(svgPiece(pc, net, null, s, null, place(pc.id)));
    for (const q of net.points) if (dans([q[0], q[1], q[0], q[1]])) P.push(`<circle class="jonction" cx="${q[0] * G}" cy="${q[1] * G}" r="2.8"/>`);
    return P.join("");
  }
  const aujourdhui = () => new Date().toLocaleDateString("fr-FR");
  function ouvrirDossier() {
    if (!DO || !FO) return;
    const net = M.netlist(schema), A = FO.analyser(schema, net), r = DO.composer(schema, net, A, { G, date: aujourdhui(), qui: QUI !== "local" ? QUI : "" }), D = r.dossier;
    const champ = (id, lab, v, ph, max) => `<label>${lab}<input type="text" id="${id}" value="${esc(v)}" placeholder="${esc(ph || "")}" maxlength="${max || 80}" autocomplete="off"></label>`;
    const I = D.indices, suivant = String.fromCharCode(Math.min(90, (I.length ? I[I.length - 1].i.charCodeAt(0) : 64) + 1)), bandes = r.folios.some((f) => f.bande);
    const coupes = [...new Set(r.coupes.map((c) => c.ref))];
    const aCalcul = !!(schema.dim && Array.isArray(schema.dim.departs) && schema.dim.departs.length), aArmoire = !!(AR && schema.armoire);
    $("d-dossier-c").innerHTML = `<p class="discret">Le dossier de ton schéma, comme celui d'un professionnel : la page de garde, le sommaire, ${r.folios.length} folio${r.folios.length > 1 ? "s" : ""} de schéma (chacun dans son cadre, avec ses colonnes et son cartouche ; les renvois au format folio.colonne), la nomenclature, le bornier${schema.pieces.some((p) => p.type === "automate") ? ", les entrées et sorties de l'automate" : ""}${r.calcul ? ", le schéma unifilaire et la note de calcul de l'installation" : ""}. En tout <b>${r.N} folios</b>, en A4 paysage.</p>
      <h3>Le cartouche</h3>
      <div class="do-form">${champ("do-projet", "Projet", D.projet, "Le titre du schéma")}${champ("do-client", "Installation, lieu", D.client, "Ex. : station de pompage du lycée")}${champ("do-classe", "Classe", D.classe, "Ex. : BTS 2", 40)}${champ("do-dessine", "Dessiné par", D.dessine, "Ton nom", 40)}${champ("do-verifie", "Vérifié par", D.verifie, "Le professeur", 40)}</div>
      <h3>Les indices <span class="discret">(une lettre à chaque modification du schéma)</span></h3>
      <div class="nomen-defil"><table class="nomen do-ind"><thead><tr><th>Ind.</th><th>Date</th><th>Modification</th><th>Dessiné</th></tr></thead><tbody>${I.map((q) => `<tr><td>${esc(q.i)}</td><td class="n">${esc(q.date)}</td><td>${esc(q.modif)}</td><td>${esc(q.par)}</td></tr>`).join("")}</tbody></table></div>
      <div class="do-ajout"><label>Indice ${esc(suivant)} : ce qui a changé<input type="text" id="do-modif" maxlength="80" placeholder="Ex. : ajout du voyant H2" autocomplete="off"></label><button class="btn sec" type="button" id="do-indice">Ajouter l'indice ${esc(suivant)}</button></div>
      <h3>Les folios du schéma</h3>
      <p class="discret">Un folio montre 10 colonnes de la feuille au plus (le <b>Repérage</b> les numérote) : le dossier coupe entre deux appareils, jamais au milieu d'un appareil${bandes ? ", et ta feuille est coupée en bandes parce qu'elle est haute" : ""}. Pour mettre la puissance, la commande et l'automate sur des folios différents, place-les dans des colonnes différentes. Le titre de chaque folio se change ici.</p>
      <ul class="do-folios">${r.folios.map((f) => `<li><b>Folio ${f.n}</b><span>colonnes ${f.colonnes[0]} à ${f.colonnes[1]}${bandes ? `, bande ${f.bande + 1}` : ""}</span><input type="text" data-folio="${esc(f.cle)}" value="${esc(D.folios[f.cle] || "")}" placeholder="${esc(f.titreAuto)}" maxlength="40" aria-label="Titre du folio ${f.n}"></li>`).join("")}</ul>
      ${coupes.length ? `<p class="do-alerte"><b>À cheval sur deux folios :</b> ${coupes.map(esc).join(", ")}. Décale-${coupes.length > 1 ? "les" : "le"} de quelques pas pour qu'${coupes.length > 1 ? "ils tiennent" : "il tienne"} sur un seul folio.</p>` : ""}
      <h3>Le calcul de l'installation</h3>
      ${aCalcul ? `<label class="dim-case"><input type="checkbox" id="do-calcul"${D.sansCalcul ? "" : " checked"}> Le mettre dans le dossier : le schéma unifilaire (après le sommaire) et la note de calcul (à la fin)</label>`
        : `<p class="discret">Une étape possible, pas obligatoire : Fichier → <b>Calcul de l'installation</b> (bilan des puissances, câbles, courts-circuits, protection des personnes, sélectivité). Une fois fait, son schéma unifilaire et sa note de calcul entrent dans le dossier.</p>`}
      <h3>Le choix des appareils (normes)</h3>
      ${aArmoire ? `<label class="dim-case"><input type="checkbox" id="do-armoire"${D.sansArmoire ? "" : " checked"}> Le mettre dans le dossier : chaque appareil, sa règle, son choix et l'article de la norme, puis l'armoire finale (l'implantation cotée, le relief, la liste du matériel), à la fin ; et les références proposées dans la nomenclature</label>`
        : `<p class="discret">Fichier → <b>Dimensionner l'armoire (normes)</b> : une fois ouvert, le choix de chaque appareil d'après les normes entre dans le dossier.</p>`}
      <details class="do-refs"><summary>Références fabricant <span class="discret">(dans la nomenclature, ${A.nomenclature.length} repère${A.nomenclature.length > 1 ? "s" : ""})</span></summary>
        <div class="nomen-defil"><table class="nomen"><thead><tr><th>Repère</th><th>Désignation</th><th>Référence fabricant</th></tr></thead><tbody>${A.nomenclature.map((n) => `<tr><td>${esc(n.ref)}</td><td>${esc(n.designation)}</td><td><input type="text" data-ref="${esc(n.ref)}" value="${esc(D.refs[n.ref] || "")}" placeholder="Ex. : LC1D09BD" maxlength="80" aria-label="Référence de ${esc(n.ref)}"></td></tr>`).join("")}</tbody></table></div></details>
      <div class="rang"><button class="btn" type="button" id="do-ouvrir">Voir le dossier, l'imprimer ou l'enregistrer en PDF</button></div>
      <p class="discret">Le dossier s'ouvre dans un nouvel onglet : « Imprimer ou enregistrer en PDF », puis l'imprimante ou « Enregistrer au format PDF ». Ce que tu écris ici est gardé avec le schéma (et dans le fichier .json).</p>`;
    const C = $("d-dossier-c");
    const formulaire = () => {
      const folios = {}, refs = {};
      for (const i of C.querySelectorAll("[data-folio]")) if (i.value.trim()) folios[i.dataset.folio] = i.value;
      for (const i of C.querySelectorAll("[data-ref]")) if (i.value.trim()) refs[i.dataset.ref] = i.value;
      return DO.valider({ projet: $("do-projet").value, client: $("do-client").value, classe: $("do-classe").value, dessine: $("do-dessine").value, verifie: $("do-verifie").value, indices: I, folios, refs,
        sansCalcul: $("do-calcul") ? !$("do-calcul").checked : D.sansCalcul === true, sansArmoire: $("do-armoire") ? !$("do-armoire").checked : D.sansArmoire === true });
    };
    const garderDossier = () => { schema.dossier = formulaire(); sauverBientot(); };
    for (const i of C.querySelectorAll("input")) if (i.id !== "do-modif") i.addEventListener("change", garderDossier);
    if ($("do-calcul")) $("do-calcul").addEventListener("change", () => { const y = C.scrollTop; ouvrirDossier(); C.scrollTop = y; });   // le nombre de folios change
    if ($("do-armoire")) $("do-armoire").addEventListener("change", () => { const y = C.scrollTop; ouvrirDossier(); C.scrollTop = y; });
    $("do-indice").onclick = () => {
      const m = $("do-modif").value.trim(); if (!m) { toast("Écris d'abord ce qui a changé."); $("do-modif").focus(); return; }
      I.push({ i: suivant, date: aujourdhui(), modif: m, par: $("do-dessine").value.trim() }); garderDossier(); ouvrirDossier(); toast(`Indice ${suivant} ajouté.`);
    };
    $("do-ouvrir").onclick = () => { garderDossier(); voirDossier(); };
    ouvrirDialogue("d-dossier");
  }
  async function voirDossier() {
    // l'onglet d'abord, tout de suite dans le clic (sinon le navigateur le bloque), le dossier ensuite
    let w = null;
    try { w = window.open("", "_blank"); if (w) w.document.write(`<!DOCTYPE html><meta charset="utf-8"><title>Dossier</title><p style="font:16px Arial,sans-serif;padding:20px">Préparation du dossier…</p>`); } catch (e) { w = null; }
    const net = M.netlist(schema), A = FO.analyser(schema, net);
    const r = DO.composer(schema, net, A, { G, date: aujourdhui(), qui: QUI !== "local" ? QUI : "", logo: await logo(), css: CSS_EXPORT + FO.CSS, dessinZone: (z) => svgZone(schema, net, z) });
    if (!w || w.closed) { telecharger(new Blob([r.html], { type: "text/html;charset=utf-8" }), "dossier-" + nomFichier() + ".html"); toast("Le dossier est téléchargé : ouvre-le, puis imprime-le."); return; }
    w.document.open(); w.document.write(r.html); w.document.close();
  }
  /* ---------- calcul des câbles (dimensionnement.js) : Ib, In, K, I'z, section, chute de tension, schéma unifilaire ----------
     page libre (Fichier → Calcul de l'installation, une étape possible) : le calcul est gardé avec le schéma (schema.dim) ; il
     ajoute la source et le régime de neutre, les courts-circuits, les personnes, la sélectivité, les tableaux divisionnaires ;
     exercice (Défis, ou lien du professeur #cables=…) : les données sont fixées, l'élève calcule et « Vérifier » ; chaque
     résultat compte à sa première réponse (« Voir le calcul » : ce qui n'est pas encore trouvé ne compte plus) ; à la fin,
     la note part dans le suivi (module schemas-dim-<id>), une fois. */
  const DI = window.SchemasDim || null;
  let dimEtat = null;
  const exoDim = (id) => { const x = DI && DI.EXERCICES.find((e) => e.id === id); return x ? { id: x.id, titre: x.titre, dim: x.dim } : null; };
  const NOMS_REC = { moteur: "Moteur", chauffage: "Chauffage", eclairage: "Éclairage", autre: "Départ", td: "Tableau divisionnaire" };
  // les circuits à calculer : l'arrivée, les départs, et ceux de chaque tableau divisionnaire (parent : l'id de leur tableau) ;
  // c : le circuit tel qu'il se calcule (un tableau divisionnaire : un départ « autre » triphasé, son Ib vient du bilan) ; d : le départ tel qu'il est réglé
  function circuitsDim(E) {
    const R = E.res, L = [];
    if (E.dim.arrivee) L.push({ cle: "a", nom: "Câble d'arrivée", c: Object.assign({ recepteur: "autre", phases: 3 }, E.dim.arrivee), r: R.arrivee, arrivee: true, bilan: R.bilan, i: -1 });
    E.dim.departs.forEach((d, i) => {
      const r = R.departs[i];
      if (d.recepteur !== "td") { L.push({ cle: d.id, nom: d.nom, c: d, r, arrivee: false, i }); return; }
      L.push({ cle: d.id, nom: d.nom, c: Object.assign({}, d, { recepteur: "autre", phases: 3 }), d, r, arrivee: false, td: true, bilan: r && r.bilan, i });
      d.sous.forEach((x, k) => L.push({ cle: x.id, nom: `${x.nom} (${d.nom})`, c: x, r: r && r.sous ? r.sous[k] : null, arrivee: false, parent: d.id, i, k }));
    });
    return L;
  }
  // tous les départs, ceux des tableaux divisionnaires compris ; un id libre
  const tousDim = () => dimEtat.dim.departs.reduce((a, d) => a.concat([d], d.sous || []), []);
  const idLibreDim = (p) => { const S = new Set(tousDim().map((d) => d.id)); let n = 1; while (S.has(p + n)) n++; return p + n; };
  const texteInstDim = (d) => DI.texteInstallation(d);   // l'alimentation, en une phrase
  const justeDim = (k) => DI.CHAMPS.every((ch) => dimEtat.verif[k] && dimEtat.verif[k][ch.k] && dimEtat.verif[k][ch.k].ok);
  const finiDim = (k) => !!dimEtat.vu[k] || justeDim(k);
  function ouvrirDim(exo) {
    if (!DI) { toast("Le calcul des câbles n'a pas pu être chargé."); return; }
    if (exo) {
      const P = lire(CLE.dimEx(exo.id)) || {};
      dimEtat = { exo, dim: DI.valider(exo.dim), rep: P.rep || {}, premier: P.premier || {}, vu: P.vu || {}, verif: {}, debut: P.debut || Date.now(), fin: P.fin || 0, envoi: P.envoi || "", note: P.note, pts: P.pts, tot: P.tot };
    } else dimEtat = { exo: null, dim: DI.valider(schema.dim) || DI.nouveau(), rep: {}, premier: {}, vu: {}, verif: {}, ouverts: {} };
    dimEtat.res = DI.calculer(dimEtat.dim);
    if (exo) verifierDim(true);
    $("d-dim-t").textContent = exo ? "Câbles : " + exo.titre : "Calcul de l'installation";
    rendreDim(); ouvrirDialogue("d-dim");
    $("d-dim-c").scrollTop = 0; directMarquer();
  }
  async function ouvrirDimLien(code) {
    if (!DI) return;
    if (!code) { ouvrirDim(); return; }
    const x = exoDim(code); if (x) { ouvrirDim(x); return; }
    try {
      const o = await decoderCode(code), d = DI.valider(o && o.d);
      if (!d || !d.departs.length) throw new Error("vide");
      const titre = String((o && o.t) || "Calcul des câbles").slice(0, 80);
      ouvrirDim({ id: "p" + hacher(JSON.stringify({ t: titre, d })), titre, dim: d, prof: true });
    } catch (e) { toast(String(code)[0] === "z" && !window.DecompressionStream ? "Ce navigateur ne sait pas lire ce lien : demande le fichier au professeur." : "Cet exercice n'a pas pu être lu (lien abîmé ?)."); }
  }
  function garderDimEx() {
    const E = dimEtat; if (!E || !E.exo) return;
    garder(CLE.dimEx(E.exo.id), { rep: E.rep, premier: E.premier, vu: E.vu, debut: E.debut, fin: E.fin, envoi: E.envoi, note: E.note, pts: E.pts, tot: E.tot });
  }
  function garderDimLibre() { if (!dimEtat || dimEtat.exo) return; if (dimEtat.dim.departs.length || dimEtat.dim.arrivee) schema.dim = M.cloner(dimEtat.dim); else delete schema.dim; sauverBientot(); }
  // l'élève : chaque champ rempli est vérifié ; la première réponse de chaque champ est gardée (elle fait la note)
  function verifierDim(silencieux) {
    const E = dimEtat; E.res = DI.calculer(E.dim);
    for (const x of circuitsDim(E)) {
      if (!x.r) continue;
      const rep = E.rep[x.cle] || {}, V = (E.verif[x.cle] = {});
      for (const ch of DI.CHAMPS) {
        const v = (V[ch.k] = DI.verifierChamp(x.r, ch.k, rep[ch.k], x.arrivee || x.td));
        if (!silencieux && v.ok !== null && !E.vu[x.cle] && !E.fin) {
          const p = (E.premier[x.cle] = E.premier[x.cle] || {});
          if (!p[ch.k]) p[ch.k] = { ok: v.ok, v: String(rep[ch.k]).slice(0, 20) };
        }
      }
    }
  }
  function finirDim() {
    const E = dimEtat; if (!E.exo || E.fin) return;
    const L = circuitsDim(E); if (!L.every((x) => finiDim(x.cle))) return;
    E.tot = L.length * DI.CHAMPS.length;
    E.pts = L.reduce((a, x) => a + DI.CHAMPS.filter((ch) => E.premier[x.cle] && E.premier[x.cle][ch.k] && E.premier[x.cle][ch.k].ok).length, 0);
    E.note = Math.round((40 * E.pts) / E.tot) / 2; E.fin = Date.now();
    const P = lire(CLE.dimProgres) || {}; if (!P[E.exo.id]) { P[E.exo.id] = { note: E.note, t: E.fin }; garder(CLE.dimProgres, P); }
    garderDimEx(); envoyerDim();
  }
  const valeursDim = (r) => (r && r.S != null ? `Ib ${nf(r.Ib, 1)} A · In ${nf(r.In)} A · K ${nf(r.K, 2)} · I'z ${nf(r.Izp, 1)} A · S ${nf(r.S)} mm² · ΔU ${nf(r.dUp, 2)} %` : "");
  function detailsDim() {
    const E = dimEtat;
    return circuitsDim(E).map((x) => {
      const p = E.premier[x.cle] || {}, n = DI.CHAMPS.filter((ch) => p[ch.k] && p[ch.k].ok).length;
      return { q: x.nom, rep: DI.CHAMPS.map((ch) => `${ch.nom} ${p[ch.k] ? p[ch.k].v + (p[ch.k].ok ? " ✓" : " ✗") : "—"}`).join(" · ") + (E.vu[x.cle] ? " (calcul vu)" : ""),
        attendu: valeursDim(x.r), bareme: DI.CHAMPS.length, pts: n, erreurs: DI.CHAMPS.length - n };
    });
  }
  async function envoyerDim() {
    const E = dimEtat; if (!E || !E.exo || !E.fin || E.envoi === "envoye" || E.envoi === "en cours") return;
    E.envoi = "en cours"; majScoreDim();
    const r = await envoyerAuSite({ module: "schemas-dim-" + E.exo.id, titre: "Schéma simu · Câbles : " + E.exo.titre, type: "externe", score: E.note, score_max: 20,
      duree_s: Math.max(0, Math.round((E.fin - (E.debut || E.fin)) / 1000)), details: detailsDim() });
    E.envoi = r; if (E === dimEtat) { garderDimEx(); majScoreDim(); }
  }
  function majScoreDim() {
    const E = dimEtat, z = $("dim-score"); if (!z || !E.exo) return;
    const L = circuitsDim(E), justes = L.reduce((a, x) => a + DI.CHAMPS.filter((ch) => E.verif[x.cle] && E.verif[x.cle][ch.k] && E.verif[x.cle][ch.k].ok).length, 0);
    if (!E.fin) { const nf2 = L.filter((x) => finiDim(x.cle)).length; z.innerHTML = `${justes} résultat${justes > 1 ? "s" : ""} juste${justes > 1 ? "s" : ""} sur ${L.length * DI.CHAMPS.length} · ${nf2} circuit${nf2 > 1 ? "s" : ""} fini${nf2 > 1 ? "s" : ""} sur ${L.length}`; return; }
    const ENV = { envoye: "Ta note est partie chez le professeur ✓", file: "Ta note partira chez le professeur dès que le site répondra.", deconnecte: `Connecte-toi au site (<a href="../index.html">Mon espace</a>) pour que ta note arrive au professeur.`,
      expire: "Ta connexion au site a expiré : reconnecte-toi pour que ta note parte.", erreur: "Le site ne répond pas : ta note n'est pas partie.", "en cours": "Envoi de ta note…" };
    z.innerHTML = `<b>Terminé : ${nf(E.note)}/20</b> (${E.pts} résultat${E.pts > 1 ? "s" : ""} juste${E.pts > 1 ? "s" : ""} du premier coup sur ${E.tot}). ${ENV[E.envoi] || ""}`;
  }
  function voirDim(i, k, id) { const E = dimEtat; if (!E.exo || E.fin) return true; const c = id || (i < 0 ? "a" : E.dim.departs[i] && E.dim.departs[i].id); return !!(E.vu[c] || (E.verif[c] && E.verif[c][k] && E.verif[c][k].ok)); }
  function recapDim() {
    const N = DI.noteCalcul(dimEtat.dim, dimEtat.res);
    if (!N.some((x) => !x.erreur)) return "";
    return `<div class="nomen-defil"><table class="nomen dim-note"><thead><tr><th>Circuit</th><th>Ib</th><th>Protection</th><th>K</th><th>Câble (cuivre)</th><th>Iz</th><th>ΔU cumulée</th><th>Ik3 max</th><th>Ik min au bout</th><th>Pouvoir de coupure</th><th>Personnes</th><th>Sélectivité</th></tr></thead><tbody>${N.map((x) => x.erreur
      ? `<tr class="ko${x.sous ? " sous" : ""}"><td>${esc(x.nom)}</td><td colspan="11">${esc(x.erreur)}</td></tr>`
      : `<tr class="${x.ok ? "" : "ko"}${x.sous ? " sous" : ""}"><td>${esc(x.nom)}</td><td class="n">${x.ib} A</td><td class="n">${esc(x.prot)}</td><td class="n">${x.k}</td><td class="n">${esc(x.cable)}</td><td class="n">${x.iz} A</td><td class="n">${x.du} %</td><td class="n">${x.icc ? x.icc + " kA" : ""}</td><td class="n">${x.ikmin ? esc(x.ikmin.replace(/ (✓|✗)$/, " kA $1")) : ""}</td><td class="n">${esc(x.pdc)}</td><td>${esc(x.pers)}</td><td>${esc(x.selec)}</td></tr>`).join("")}</tbody></table></div>`;
  }
  // l'installation : les Icc (origine, tableau principal, tableaux divisionnaires), la charge du transformateur, ce qui est à revoir, le pas à pas
  function instDimHtml() {
    const E = dimEtat, R = E.res, d = E.dim; if (!d.departs.length) return "";
    const N = DI.noteCalcul(d, R), revoir = N.filter((x) => x.erreur || !x.ok);
    const tds = d.departs.map((x, i) => (x.recepteur === "td" && R.departs[i] && R.departs[i].iccTD != null ? `${esc(x.nom)} ${nf(R.departs[i].iccTD, 2)} kA` : "")).filter(Boolean);
    const L = [`<b>Ik3 max ${d.origine === "prive" ? "aux bornes du transformateur" : "au point de livraison"}</b> ${nf(R.icc0, 2)} kA`];
    if (R.arrivee && R.arrivee.S != null) L.push(`<b>au tableau principal</b> ${nf(R.iccTab, 2)} kA`);
    if (tds.length) L.push(`<b>aux tableaux divisionnaires</b> ${tds.join(" ; ")}`);
    if (R.charge != null) L.push(`<b>Charge du transformateur</b> ${nf(R.Sappelee / 1000, 1)} kVA sur ${R.Sn} kVA (${nf(100 * R.charge, 0)} %) ${R.charge > 1 ? '<span class="ko">✗</span>' : '<span class="ok">✓</span>'}`);
    const pourquoi = (x) => (x.erreur ? "pas de solution" : [/✗/.test(x.pdc) ? "pouvoir de coupure" : "", /✗/.test(x.ikmin) ? "court-circuit trop faible au bout" : "", /✗/.test(x.pers) ? "protection des personnes" : "", /✗/.test(x.prot) ? "calibre plus petit que Ib" : "", /✗/.test(x.iz) ? "câble trop petit pour ce calibre" : "", /✗/.test(x.du) ? "chute de tension" : ""].filter(Boolean).join(", "));
    const E2 = DI.etapesInstallation(d, R);
    return `<h3>L'installation : les courts-circuits</h3><p class="dim-res">${L.join(" · ")}</p>
      <p class="discret">Mêmes règles que Caneco BT (NF C 15-100, guide FD C 15-500) : vérifiées sur de vraies notes de calcul Caneco, mêmes résultats au chiffre près.</p>
      ${revoir.length ? `<p class="dim-err">À revoir : ${revoir.map((x) => `${esc(x.nom)} (${esc(pourquoi(x))})`).join(" ; ")}</p>` : `<p class="dim-res"><span class="ok">✓</span> Rien à revoir dans ces calculs.</p>`}
      <details class="dim-pas" data-pas="inst"${E.ouverts && E.ouverts.inst ? " open" : ""}><summary>Le calcul pas à pas</summary><ol class="dim-et">${E2.map((x) => `<li${x.ok === true ? ' class="ok"' : x.ok === false ? ' class="ko"' : ""}><b>${esc(x.t)}</b>${esc(x.f)}</li>`).join("")}</ol></details>`;
  }
  function etapesDim(x, ouvert) {
    const L = x.r ? DI.etapes(x.c, x.r, x.bilan || null) : [];
    return L.length ? `<details class="dim-pas" data-pas="${esc(x.cle)}"${ouvert ? " open" : ""}><summary>Le calcul pas à pas</summary><ol class="dim-et">${L.map((s) => `<li${s.ok === true ? ' class="ok"' : s.ok === false ? ' class="ko"' : ""}><b>${esc(s.t)}</b>${esc(s.f)}</li>`).join("")}</ol></details>` : "";
  }
  function protDim(r) {
    if (!r || r.icc == null) return "";
    const P = r.pers || {}, S = r.selec, m = (ok) => (ok ? ' <span class="ok">✓</span>' : ' <span class="ko">✗</span>');
    const pers = P.regime === "TT" ? (P.idn ? `différentiel ${P.idn} mA${P.parDepart ? "" : " (général)"}${m(P.ok)}` : `pas de différentiel${m(false)}`)
      : P.fusible ? (P.parDdr ? `différentiel du départ${m(true)}` : "fusibles : longueur à lire chez le fabricant")
      : P.Lmax != null ? `Lmax ${nf(P.Lmax, 0)} m${P.parDdr && P.Lmax < r.L ? " (le différentiel protège)" : ""}${m(P.ok)}` : "";
    const sel = !S ? "" : ` · <b>Sélectivité</b> avec ${esc(r.amontProt.nom)} : ${S.type === "totale" ? "totale" + m(true) : S.type === "partielle" ? `partielle (jusqu'à ${nf(S.ImA / 1000, 2)} kA)` : S.type === "non" ? "non" + m(false) : "à vérifier (fusibles et disjoncteur)"}`;
    const C = r.cc || {}, ccTxt = r.ikMin == null ? "" : ` · <b>Ik min au bout</b> ${nf(r.ikMin, 2)} kA${C.ok != null ? ` (seuil magnétique ${nf(C.Im)} A)${m(C.ok)}` : C.fusible ? " (à comparer à la courbe du fusible)" : ""}`;
    return `<p class="dim-res dim-res2"><b>Ik3 max</b> ${nf(r.icc, 2)} kA · <b>Pouvoir de coupure</b> ${r.pdc ? nf(r.pdc) + " kA" + (r.prot === "fus" ? " (gG)" : "") : "plus de 150 kA"}${m(r.pdcOk)}${ccTxt} · <b>Personnes</b> (${esc(P.regime || "")}) ${pers}${sel}</p>`;
  }
  function resultatDim(x, ouvert) {
    const r = x.r;
    if (!r) return `<p class="discret">Ajoute des départs : ${x.arrivee ? "le câble d'arrivée" : "ce câble"} se calcule avec le bilan de leurs puissances.</p>`;
    if (r.S == null) return `<p class="dim-err">${esc(r.erreurs[0] || "Calcul impossible.")}</p>${etapesDim(x, ouvert)}`;
    return `<p class="dim-res"><b>Ib</b> ${nf(r.Ib, 1)} A · <b>In</b> ${nf(r.In)} A${r.prot === "fus" ? " gG" : ""}${r.okIn === false ? ' <span class="ko">✗ plus petit que Ib</span>' : ""} · <b>K</b> ${nf(r.K, 2)} · <b>I'z</b> ${nf(r.Izp, 1)} A · <b>S</b> ${nf(r.S)} mm² <span class="discret">(${esc(DI.conducteurs(x.c, r))}${r.SDonne ? ", existant" : ""})</span>${r.okIz === false ? ` <span class="ko">✗ Iz = ${nf(r.Iz, 1)} A &lt; In</span>` : r.SDonne ? ` <span class="ok">✓ Iz = ${nf(r.Iz, 1)} A ≥ In</span>` : ""} · <b>ΔU</b> ${nf(r.dUp, 2)} %${r.amont ? ` <span class="discret">(${nf(r.total, 2)} % avec l'arrivée)</span>` : ""} ${r.okU === false ? `<span class="ko">✗ &gt; ${nf(r.lim)} %</span>` : `<span class="ok">✓ ≤ ${nf(r.lim)} %</span>`}</p>${protDim(r)}${etapesDim(x, ouvert)}`;
  }
  function rendreDim() {
    const E = dimEtat, exo = !!E.exo, C = $("d-dim-c"); E.res = DI.calculer(E.dim);
    const opt = (o, v) => Object.keys(o).map((k) => `<option value="${esc(k)}"${String(k) === String(v) ? " selected" : ""}>${esc(o[k])}</option>`).join("");
    const optL = (L, v, f) => L.map((x) => `<option value="${x}"${String(x) === String(v) ? " selected" : ""}>${esc(f ? f(x) : x)}</option>`).join("");
    const poses = {}; for (const p of DI.POSES) poses[p.id] = p.texte;
    const UT = DI.tensions(E.dim.u);   // les deux tensions du réseau : entre phases, phase-neutre
    const recSous = {}; for (const k of Object.keys(DI.RECEPTEURS)) if (k !== "td") recSous[k] = DI.RECEPTEURS[k];   // un seul étage de tableaux
    const COURBES_T = { B: "B (3 à 5 In)", C: "C (5 à 10 In)", D: "D (10 à 20 In)" }, DDR_T = { 0: "Aucun", 30: "30 mA", 300: "300 mA" };
    const ks = (c) => `<label>Simultanéité ks<input type="number" inputmode="decimal" data-k="ks" min="0.1" max="1" step="0.05" value="${c.ks}"></label>`;
    const champs = (c, arr, sous) => `<div class="dim-g">
        ${arr ? ks(c) : `<label>Récepteur<select data-k="recepteur">${opt(sous ? recSous : DI.RECEPTEURS, c.recepteur)}</select></label>
        ${c.recepteur === "td" ? ks(c) : `<label>Alimentation<select data-k="phases">${opt({ 3: `Triphasé ${UT[0]} V`, 1: `Monophasé ${UT[1]} V` }, c.phases)}</select></label>
        <label>Puissance (kW)<input type="number" inputmode="decimal" data-k="P" min="0" step="0.1" value="${c.P}"></label>
        ${c.recepteur === "chauffage" ? "" : `<label>cos φ<input type="number" inputmode="decimal" data-k="cos" min="0.1" max="1" step="0.01" value="${c.cos}"></label>`}
        ${c.recepteur === "moteur" ? `<label>Rendement η<input type="number" inputmode="decimal" data-k="eta" min="0.1" max="1" step="0.01" value="${c.eta}"></label>` : ""}`}`}
        <label>Protection<select data-k="prot">${opt(DI.PROTS, c.prot)}</select></label>
        ${c.prot === "disj" ? `<label>Courbe<select data-k="courbe">${opt(COURBES_T, c.courbe)}</select></label>` : ""}
        ${arr ? "" : `<label>Différentiel<select data-k="ddr">${opt(DDR_T, c.ddr)}</select></label>`}
        <label>Calibre In<select data-k="In"><option value="0">Calculé</option>${optL(DI.CAL[c.prot], c.In || 0, (x) => `${nf(x)} A (donné)`)}</select></label>
        <label>Longueur du câble (m)<input type="number" inputmode="decimal" data-k="L" min="0" step="1" value="${c.L}"></label>
        <label>Section<select data-k="S"><option value="0">Calculée</option>${optL(DI.SECTIONS, c.S || 0, (x) => `${nf(x)} mm² (existant)`)}</select></label>
        <label class="dim-pose">Façon de poser<span class="dim-pose-l"><select data-k="pose">${opt(poses, c.pose)}</select><span class="dim-ico">${DI.iconePose(c.pose)}</span></span></label>
        <label>Isolant<select data-k="isolant">${opt({ PR: "PR", PVC: "PVC" }, c.isolant)}</select></label>
        <label>Câbles côte à côte<select data-k="voisins">${optL(DI.VOISINS, c.voisins)}</select></label>
        <label>Température ${DI.POSE[c.pose].lettre === "D" ? "du sol" : "de l'air"}<select data-k="temp">${optL(DI.TEMPS, c.temp, (t) => t + " °C")}</select></label></div>`;
    const donnees = (c, arr, td) => `<p class="dim-donnees"><span class="dim-ico">${DI.iconePose(c.pose)}</span>${arr ? `Tous les départs ci-dessous (bilan de Boucherot), simultanéité ks = ${nf(c.ks, 2)}`
        : td ? `Tableau divisionnaire : tous ses départs ci-dessous (bilan de Boucherot), simultanéité ks = ${nf(c.ks, 2)}`
        : `${NOMS_REC[c.recepteur]} ${c.phases === 3 ? `triphasé ${UT[0]} V` : `monophasé ${UT[1]} V`} · ${nf(c.P, 2)} kW${c.recepteur === "moteur" ? ` (puissance utile) · η = ${nf(c.eta, 2)}` : ""}${c.recepteur === "chauffage" ? "" : ` · cos φ = ${nf(c.cos, 2)}`}`}
        · ${c.prot === "fus" ? "fusibles gG" : "disjoncteur courbe " + c.courbe}${c.In ? ` de ${nf(c.In)} A` : ""}${c.ddr ? ` · différentiel ${c.ddr} mA` : ""} · câble ${c.S ? `existant de ${nf(c.S)} mm², ` : "de "}${nf(c.L, 0)} m · ${esc(DI.POSE[c.pose].texte.toLowerCase())} · isolant ${c.isolant} · ${c.voisins} câble${c.voisins > 1 ? "s" : ""} côte à côte · ${c.temp} °C</p>`;
    const reponses = (k) => {
      const rep = E.rep[k] || {}, V = E.verif[k] || {}, fige = !!(E.vu[k] || E.fin);
      return `<div class="dim-rep">${DI.CHAMPS.map((ch) => { const v = V[ch.k], ok = v && v.ok;
        return `<label>${esc(ch.nom)}${ch.unite ? ` (${ch.unite})` : ""}<input inputmode="decimal" autocomplete="off" data-r="${ch.k}" value="${esc(rep[ch.k] || "")}"${v && v.ok !== null ? ` class="${ok ? "ok" : "ko"}"` : ""}${fige || ok ? " readonly" : ""}></label>`; }).join("")}</div>
        <ul class="dim-aides">${DI.CHAMPS.filter((ch) => !fige && V[ch.k] && V[ch.k].ok === false && V[ch.k].aide).map((ch) => `<li><b>${esc(ch.nom)}</b> : ${esc(V[ch.k].aide)}</li>`).join("")}</ul>`;
    };
    const CIR = circuitsDim(E);
    const carte = (x) => {
      const k = x.cle, fait = exo && finiDim(k), cf = x.d || x.c;   // cf : le départ tel qu'il est réglé (un tableau divisionnaire reste « td »)
      const tete = exo || x.arrivee ? `<b>${esc(x.parent ? x.c.nom : x.nom)}</b>${exo ? `<span class="dim-etat">${fait ? (justeDim(k) ? "Juste ✓" : "Corrigé") : ""}</span>` : ""}`
        : `<input class="dim-nom" data-k="nom" maxlength="40" value="${esc(cf.nom)}" aria-label="${x.parent ? "Nom du départ de ce tableau" : "Nom du départ"}"><button class="btn sec dim-x" type="button" data-x="${esc(k)}" aria-label="Supprimer ce départ">×</button>`;
      const bas = !exo ? `<div class="dim-r" id="dim-r-${esc(k)}">${resultatDim(x, E.ouverts[k])}</div>`
        : reponses(k) + (E.vu[k] || E.fin || justeDim(k) ? `<div class="dim-r">${resultatDim(x, !justeDim(k))}</div>` : `<div class="dim-voir"><button class="btn-lien" type="button" data-voir="${esc(k)}">Voir le calcul</button></div>`);
      const fils = x.td ? `<div class="dim-sous">${CIR.filter((y) => y.parent === k).map(carte).join("")}${exo ? "" : `<button class="btn sec" type="button" data-ajout-td="${esc(k)}">Ajouter un départ dans ce tableau</button>`}</div>` : "";
      return `<section class="dim-c${fait ? " juste" : ""}${x.td ? " dim-td" : ""}" data-c="${esc(k)}"><div class="dim-t">${tete}</div>${exo ? donnees(x.c, x.arrivee, x.td) : champs(cf, x.arrivee, !!x.parent)}${bas}${fils}</section>`;
    };
    const S0 = E.dim.source, prive = E.dim.origine === "prive";
    const inst = exo ? `<p class="dim-donnees"><b>Alimentation</b> : ${esc(texteInstDim(E.dim))} Chute de tension permise : ${esc(DI.ORIGINES[E.dim.origine].replace(/^[^(]*\(|\)$/g, ""))}.</p>`
      : `<section class="dim-c dim-inst"><div class="dim-t"><b>L'installation</b></div><div class="dim-g">
        <label class="dim-large">Alimentation du tableau<select id="dim-origine">${opt(DI.ORIGINES, E.dim.origine)}</select></label>
        ${prive ? `<label>Transformateur<select id="dim-sn">${DI.TRANSFOS.map((t) => `<option value="${t.sn}"${t.sn === S0.sn ? " selected" : ""}>${t.sn} kVA</option>`).join("")}</select></label>
        <label>ucc (%)<input type="number" inputmode="decimal" id="dim-ucc" min="2" max="10" step="0.5" value="${S0.ucc}"></label>
        <label>Pertes cuivre Pcu (W)<input type="number" inputmode="decimal" id="dim-pcu" min="100" max="60000" step="50" value="${S0.pcu}"></label>
        <label>Réseau HTA : Scc (MVA)<input type="number" inputmode="decimal" id="dim-scc" min="20" max="2000" step="10" value="${S0.scc}"></label>`
        : `<label>Ik3 max au point de livraison (kA)<input type="number" inputmode="decimal" id="dim-icc" min="0.5" max="100" step="0.5" value="${S0.icc}"></label>`}
        <label>Fréquence du réseau<select id="dim-freq"><option value="50"${E.dim.freq === 60 ? "" : " selected"}>50 Hz (métropole)</option><option value="60"${E.dim.freq === 60 ? " selected" : ""}>60 Hz (Polynésie)</option></select></label>
        <label>Tension du réseau<select id="dim-u">${opt(DI.TENSIONS, E.dim.u || 400)}</select></label>
        <label class="dim-large">Régime de neutre (schéma de liaison à la terre)<select id="dim-neutre">${opt(DI.NEUTRES, E.dim.neutre)}</select></label>
        ${E.dim.neutre === "TT" ? `<label>Prise de terre RA (Ω)<input type="number" inputmode="decimal" id="dim-ra" min="0.1" max="2000" step="1" value="${E.dim.ra}"></label>
        <label>Différentiel général<select id="dim-ddr">${DI.DDRS.map((x) => `<option value="${x}"${x === E.dim.ddr ? " selected" : ""}>${x ? x + " mA" : "Aucun"}</option>`).join("")}</select></label>` : ""}</div>
        <label class="dim-case"><input type="checkbox" id="dim-arr"${E.dim.arrivee ? " checked" : ""}> Câble d'arrivée (du compteur ou du transformateur jusqu'au tableau)</label></section>`;
    const nbM = exo ? 0 : DI.departsDuSchema(schema).length;
    C.innerHTML = `${exo ? `<p class="discret">Les données sont fixées. Pour chaque circuit, calcule <b>Ib</b>, le calibre <b>In</b>, le coefficient <b>K</b>, le courant <b>I'z</b>, la section <b>S</b> et la chute de tension <b>ΔU</b> (en %), puis appuie sur <b>Vérifier</b>. Chaque résultat compte à ta <b>première réponse</b>. « Voir le calcul » montre la méthode, mais ce que tu n'as pas encore trouvé ne compte plus.</p>`
        : `<p class="discret">Une étape possible, pas obligatoire : ton installation calculée comme dans un bureau d'études. Pour chaque départ : le courant d'emploi, la protection, la section du câble et la chute de tension ; puis les courts-circuits (le plus fort pour le pouvoir de coupure, le plus faible pour vérifier que le disjoncteur coupe au bout du câble), la protection des personnes et la sélectivité. Mêmes règles que Caneco BT (NF C 15-100, guide FD C 15-500), câbles en cuivre. Ce calcul est gardé avec ton schéma et entre dans son dossier.</p>`}
      <div class="dim-regle"><span><b>Ib</b>le courant que demande le récepteur</span><i>≤</i><span><b>In</b>le calibre de la protection</span><i>≤</i><span><b>Iz</b>le courant que le câble supporte sans trop chauffer</span></div>
      <details class="dim-tables"><summary>Les tableaux de la norme : poses, K1, K2, K3, sections, calibres, chute de tension, courts-circuits</summary>${DI.tableaux()}</details>
      ${inst}
      ${CIR.filter((x) => !x.parent).map(carte).join("")}
      ${exo ? `<div class="dim-barre"><button class="btn" type="button" id="dim-verifier"${E.fin ? " hidden" : ""}>Vérifier</button><span id="dim-score" aria-live="polite"></span><button class="btn sec" type="button" id="dim-recommencer">Recommencer</button></div>`
        : `<div class="rang dim-actions"><button class="btn" type="button" id="dim-ajout">Ajouter un départ</button>${nbM ? `<button class="btn sec" type="button" id="dim-moteurs">Prendre les moteurs du schéma (${nbM})</button>` : ""}${E.dim.departs.length || E.dim.arrivee ? `<button class="btn sec" type="button" id="dim-vider">Tout effacer</button>` : `<button class="btn sec" type="button" id="dim-exemple">Charger un exemple</button>`}</div>`}
      <div id="dim-inst-r"></div>
      <h3>Schéma unifilaire</h3><div class="dim-uni" id="dim-uni"></div>
      <div class="rang"><button class="btn sec" type="button" id="dim-imprimer">Imprimer</button><button class="btn sec" type="button" id="dim-svg">Image SVG</button></div>
      <div id="dim-recap"></div>
      ${exo ? "" : `<details class="dim-prof"><summary>Professeur : donner ce calcul en exercice</summary>
        <p class="discret">Les élèves reçoivent les données de ces départs, pas les résultats : ils calculent, l'atelier vérifie, et leur note t'arrive dans le suivi (page « Schéma simu » de ton espace).</p>
        <label for="dim-pt">Titre de l'exercice</label><input id="dim-pt" maxlength="80" value="${esc(schema.titre && schema.titre !== "Mon schéma" ? schema.titre : "")}" placeholder="Par exemple : le tableau de l'atelier">
        <div class="rang" style="margin-top:8px"><button class="btn" type="button" id="dim-lien">Créer le lien pour les élèves</button></div>
        <div id="dim-lien-z" hidden><input id="dim-lien-v" readonly aria-label="Lien de l'exercice"><div class="rang" style="margin-top:6px"><button class="btn sec" type="button" id="dim-copier">Copier le lien</button><a class="btn sec" id="dim-essayer" target="_blank" rel="noopener">L'essayer comme un élève</a></div></div></details>`}
      <p class="discret dim-limites">Pas dans cet outil (Caneco les fait avec les catalogues des fabricants ; à vérifier à part) : la contrainte thermique des câbles (I²t), les courbes des fusibles (leur longueur protégée), la sélectivité par les tables des fabricants, l'impédance des disjoncteurs eux-mêmes (moins de 1 % sur les courants de court-circuit), l'aluminium, plusieurs câbles par phase, un neutre chargé par des harmoniques.</p>`;
    majUniDim(); majScoreDim();
    brancherDim();
  }
  function majUniDim() {
    const E = dimEtat, u = $("dim-uni"); if (!u) return;
    u.innerHTML = DI.unifilaire(E.dim, E.res, voirDim);
    const z = $("dim-recap"); if (z) { const R = !E.exo || E.fin ? recapDim() : ""; z.innerHTML = R ? `<h3>Note de calcul</h3>${R}` : ""; }
    const zi = $("dim-inst-r"); if (zi) zi.innerHTML = !E.exo || E.fin ? instDimHtml() : "";
  }
  function majDim() {   // page libre : un nombre a changé → les résultats, le schéma unifilaire
    const E = dimEtat; E.res = DI.calculer(E.dim);
    for (const x of circuitsDim(E)) { const z = $("dim-r-" + x.cle); if (z) z.innerHTML = resultatDim(x, E.ouverts[x.cle]); }
    majUniDim();
  }
  // le circuit k (« a » : l'arrivée ; un départ ; un départ d'un tableau divisionnaire), comment le refaire et le remettre à sa place
  function trouverDim(E, k) {
    if (k === "a") return E.dim.arrivee ? { c: E.dim.arrivee, faire: (o) => DI.arrivee(o), mettre: (nv) => { E.dim.arrivee = nv; } } : null;
    for (const d of E.dim.departs) {
      if (d.id === k) return { c: d, faire: (o) => DI.depart(o), mettre: (nv) => { E.dim.departs[E.dim.departs.indexOf(d)] = nv; } };
      for (const x of d.sous || []) if (x.id === k) return { c: x, faire: (o) => DI.depart(o, true), mettre: (nv) => { d.sous[d.sous.indexOf(x)] = nv; } };
    }
    return null;
  }
  function changerDim(k, t, fin) {
    const E = dimEtat; if (!E || E.exo || !t.dataset || !t.dataset.k) return;
    const f = t.dataset.k, T = trouverDim(E, k); if (!T) return;
    const cible = T.c;
    let v = t.value;
    if (t.type === "number") { const n = DI.lireNombre(v); if (n == null || Number.isNaN(n)) { if (fin) t.value = cible[f]; return; } v = n; }
    const nv = T.faire(Object.assign({}, cible, { [f]: v }));
    if (f === "recepteur") {   // un tableau divisionnaire qui change de récepteur : ses départs sont gardés de côté (le temps de la page), s'il le redevient
      E.sousGardes = E.sousGardes || {};
      if (cible.recepteur === "td" && cible.sous && cible.sous.length) E.sousGardes[k] = cible.sous;
      if (nv.recepteur === "td" && !nv.sous.length && E.sousGardes[k]) nv.sous = E.sousGardes[k];
    }
    if (fin && t.type === "number" && Number(t.value) !== nv[f]) t.value = nv[f];
    if (JSON.stringify(nv) === JSON.stringify(cible)) return;   // la fin d'une saisie déjà prise en compte : rien à refaire (un clic en cours n'est pas perdu)
    T.mettre(nv);
    garderDimLibre();
    if (f === "recepteur" || f === "phases" || f === "prot") { const y = $("d-dim-c").scrollTop; rendreDim(); $("d-dim-c").scrollTop = y; return; }
    if (f === "pose") {
      if ((DI.POSE[nv.pose].lettre === "D") !== (DI.POSE[cible.pose].lettre === "D")) { rerendreDim(); return; }   // enterré ou non : la température est celle du sol ou de l'air
      const ic = t.parentNode.querySelector(".dim-ico"); if (ic) ic.innerHTML = DI.iconePose(nv.pose);
    }
    majDim();
  }
  function instDim(id, t, fin) {
    const E = dimEtat; if (!E || E.exo) return;
    const d = E.dim, s0 = Object.assign({}, d.source);
    let v = t.value;
    if (t.type === "number") { const n = DI.lireNombre(v); if (n == null || Number.isNaN(n)) { if (fin) rerendreDim(); return; } v = n; }
    if (id === "dim-icc") s0.icc = v; else if (id === "dim-ucc") s0.ucc = v; else if (id === "dim-pcu") s0.pcu = v; else if (id === "dim-scc") s0.scc = v;
    else if (id === "dim-sn") { s0.sn = Number(v); delete s0.ucc; delete s0.pcu; }   // un autre transformateur : son ucc et ses pertes
    else if (id === "dim-ra") d.ra = v;
    else if (id === "dim-ddr") d.ddr = Number(v);
    else if (id === "dim-freq") d.freq = Number(v) === 60 ? 60 : 50;
    else if (id === "dim-u") d.u = Number(v) === 380 ? 380 : 400;
    else if (id === "dim-neutre") { d.neutre = v; if (v === "TT" && !d.ddr) d.ddr = 300; }
    else if (id === "dim-origine") {   // le régime par défaut suit l'alimentation (TT au réseau public, TN au poste privé) tant qu'il n'a pas été changé
      const avant = d.origine; d.origine = v === "prive" ? "prive" : "public";
      if (d.neutre === (avant === "prive" ? "TN" : "TT")) d.neutre = d.origine === "prive" ? "TN" : "TT";
      if (d.neutre === "TT" && !d.ddr) d.ddr = 300;
    }
    const w = DI.valider(Object.assign({}, d, { source: s0, departs: [] }));
    d.source = w.source; d.neutre = w.neutre; d.ra = w.ra; d.ddr = w.ddr; d.freq = w.freq; d.u = w.u;
    if (fin && t.type === "number") { const m = { "dim-icc": d.source.icc, "dim-ucc": d.source.ucc, "dim-pcu": d.source.pcu, "dim-scc": d.source.scc, "dim-ra": d.ra }[id]; if (m != null && Number(t.value) !== m) t.value = m; }
    garderDimLibre();
    if (id === "dim-origine" || id === "dim-sn" || id === "dim-neutre" || id === "dim-u") rerendreDim(); else majDim();
  }
  function deuxTemps(b, texte, faire) {   // un bouton qui demande « Sûr ? » avant d'agir
    if (!b.dataset.sur) { const t0 = b.textContent; b.dataset.sur = "1"; b.textContent = texte; setTimeout(() => { if (b.isConnected && b.dataset.sur) { delete b.dataset.sur; b.textContent = t0; } }, 4000); return; }
    faire();
  }
  function rerendreDim() { const C = $("d-dim-c"), y = C.scrollTop; rendreDim(); C.scrollTop = y; }
  function brancherDim() {
    const E = dimEtat, C = $("d-dim-c"), on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    if (!C.dataset.branche) {
      C.dataset.branche = "1";
      C.addEventListener("input", (ev) => { const s = ev.target.closest("[data-c]"); if (!dimEtat || !s) return;
        if (dimEtat.exo && ev.target.dataset.r) { const k = s.dataset.c; (dimEtat.rep[k] = dimEtat.rep[k] || {})[ev.target.dataset.r] = ev.target.value.slice(0, 20); garderDimEx(); return; }
        if (ev.target.type === "number" || ev.target.dataset.k === "nom") changerDim(s.dataset.c, ev.target, false); });
      C.addEventListener("change", (ev) => { const s = ev.target.closest("[data-c]"); if (dimEtat && s && !dimEtat.exo) changerDim(s.dataset.c, ev.target, true); });
      C.addEventListener("toggle", (ev) => { const d = ev.target; if (dimEtat && d.dataset && d.dataset.pas) dimEtat.ouverts[d.dataset.pas] = d.open; }, true);
      C.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.r && $("dim-verifier") && !$("dim-verifier").hidden) { ev.preventDefault(); $("dim-verifier").click(); } });
    }
    if (!E.ouverts) E.ouverts = {};
    on("dim-imprimer", () => {
      $("sc-impression").innerHTML = `<h1>${esc(E.exo ? "Calcul des câbles : " + E.exo.titre : (schema.titre || "Schéma") + " : calcul de l'installation")}</h1><p>${esc(texteInstDim(E.dim))}</p>${DI.unifilaire(E.dim, E.res, voirDim)}${!E.exo || E.fin ? `<h2>Note de calcul</h2>${recapDim()}` : ""}`;
      fermerDialogues(); setTimeout(() => { window.print(); }, 80);
    });
    on("dim-svg", () => telecharger(new Blob([DI.unifilaire(E.dim, E.res, voirDim)], { type: "image/svg+xml" }), (E.exo ? "cables-" + E.exo.id : nomFichier() + "-unifilaire") + ".svg"));
    if (E.exo) {
      on("dim-verifier", () => {
        verifierDim(false); garderDimEx(); finirDim(); rerendreDim();
        if (E.fin) toast(`Terminé : ${nf(E.note)}/20.`);
        else { const ko = C.querySelector(".dim-rep input.ko"); if (ko) ko.focus(); }
      });
      on("dim-recommencer", function () { deuxTemps(this, "Sûr ? Tout s'efface", () => {
        Object.assign(E, { rep: {}, premier: {}, vu: {}, verif: {}, fin: 0, note: undefined, pts: undefined, tot: undefined, debut: Date.now() }); garderDimEx(); rendreDim(); C.scrollTop = 0; }); });
      for (const b of C.querySelectorAll("[data-voir]")) b.onclick = () => deuxTemps(b, "Sûr ? Ce que tu n'as pas encore trouvé ne comptera plus", () => {
        E.vu[b.dataset.voir] = true; verifierDim(true); garderDimEx(); finirDim(); rerendreDim(); });
      return;
    }
    for (const id of ["dim-origine", "dim-sn", "dim-neutre", "dim-ddr", "dim-freq", "dim-u"]) { const el = $(id); if (el) el.onchange = () => instDim(id, el, true); }
    for (const id of ["dim-icc", "dim-ucc", "dim-pcu", "dim-scc", "dim-ra"]) { const el = $(id); if (el) { el.oninput = () => instDim(id, el, false); el.onchange = () => instDim(id, el, true); } }
    const ca = $("dim-arr"); if (ca) ca.onchange = () => { E.dim.arrivee = ca.checked ? DI.arrivee({ L: 30, pose: "perfore", ks: 1 }) : null; garderDimLibre(); rerendreDim(); };
    on("dim-ajout", () => {
      if (E.dim.departs.length >= 24) { toast("24 départs au plus."); return; }
      const id = idLibreDim("d"); E.dim.departs.push(DI.depart({ id, nom: "Départ " + (E.dim.departs.length + 1) })); garderDimLibre(); rerendreDim();
      const n = C.querySelector(`[data-c="${id}"] .dim-nom`); if (n) { n.focus(); n.select(); } });
    for (const b of C.querySelectorAll("[data-ajout-td]")) b.onclick = () => {
      const d = E.dim.departs.find((x) => x.id === b.dataset.ajoutTd); if (!d) return;
      if (d.sous.length >= 12) { toast("12 départs au plus dans un tableau divisionnaire."); return; }
      const id = idLibreDim("s"); d.sous.push(DI.depart({ id, nom: "Départ " + (d.sous.length + 1) }, true)); garderDimLibre(); rerendreDim();
      const n = C.querySelector(`[data-c="${id}"] .dim-nom`); if (n) { n.focus(); n.select(); } };
    on("dim-moteurs", () => {
      const L = DI.departsDuSchema(schema).filter((d) => !tousDim().some((x) => x.ref && x.ref === d.ref));
      if (!L.length) { toast("Les moteurs du schéma sont déjà dans la liste."); return; }
      for (const d of L.slice(0, 24 - E.dim.departs.length)) { d.id = idLibreDim("d"); E.dim.departs.push(d); }
      garderDimLibre(); rerendreDim(); toast(`${L.length} moteur${L.length > 1 ? "s" : ""} ajouté${L.length > 1 ? "s" : ""} : règle leur câble.`);
    });
    on("dim-exemple", () => { E.dim = DI.valider(DI.EXEMPLE); garderDimLibre(); rerendreDim(); });
    on("dim-vider", function () { deuxTemps(this, "Sûr ? Tout s'efface", () => { E.dim = DI.nouveau(); garderDimLibre(); rendreDim(); }); });
    for (const b of C.querySelectorAll("[data-x]")) b.onclick = () => deuxTemps(b, "Sûr ?", () => {
      const k = b.dataset.x; E.dim.departs = E.dim.departs.filter((d) => d.id !== k); for (const d of E.dim.departs) if (d.sous) d.sous = d.sous.filter((x) => x.id !== k);
      garderDimLibre(); rerendreDim(); });
    on("dim-lien", async () => {
      if (!E.dim.departs.length) { toast("Ajoute d'abord des départs."); return; }
      if (circuitsDim(E).some((x) => !x.r || x.r.S == null)) { toast("Un circuit n'a pas de solution : corrige-le avant de le donner."); return; }
      const titre = ($("dim-pt").value || "").trim().slice(0, 80) || "Calcul des câbles";
      const url = location.origin + location.pathname + "#cables=" + (await encoderCode({ t: titre, d: E.dim }, true));
      $("dim-lien-v").value = url; $("dim-essayer").href = url; $("dim-lien-z").hidden = false; $("dim-lien-v").select();
    });
    on("dim-copier", async () => { try { await navigator.clipboard.writeText($("dim-lien-v").value); toast("Lien copié : colle-le dans Pronote, l'ENT ou un message."); } catch (e) { $("dim-lien-v").select(); toast("Copie le lien sélectionné."); } });
  }
  function telecharger(blob, nom) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  const nomFichier = () => (schema.titre || "schema").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase().slice(0, 50) || "schema";
  async function actionFichier(f) {
    if (f === "preparer") { prepC = null; ouvrirPreparation(); return; }
    if (f === "completer") { ouvrirPrepC(); return; }
    if (f === "nomenclature") { ouvrirNomenclature(); return; }
    if (f === "dossier") { ouvrirDossier(); return; }
    if (f === "cables") { ouvrirDim(); return; }
    if (f === "armoire") { ouvrirArmoire("normes"); return; }
    if (f === "armoire-finale") { ouvrirArmoire("finale"); return; }
    if (f === "icc") { ouvrirIcc(); return; }
    if (f === "courbes") { ouvrirCourbes(); return; }
    if (f === "solaire") { ouvrirSolaire(); return; }
    if (f === "nouveau") { if (sim) arreterSim(); quitterDoc(); chargerSchema(M.nouveau()); fermerDialogues(); if (history.replaceState) history.replaceState(null, "", location.pathname); return; }
    if (f === "json") { telecharger(new Blob([JSON.stringify(schema, null, 1)], { type: "application/json" }), nomFichier() + ".json"); toast("Fichier exporté."); return; }
    if (f === "copie") { const nom = ($("f-nom").value || schema.titre || "Mon schéma").trim().slice(0, 80); toast(ajouterCopie(schema, nom) ? "Copie enregistrée." : "Plus de place dans ce navigateur : supprime d'anciens schémas, ou exporte celui-ci en fichier."); ouvrirFichier(); return; }
    if (f === "svg") { const t = await svgExport(); telecharger(new Blob([t], { type: "image/svg+xml" }), nomFichier() + ".svg"); return; }
    if (f === "png") { try { const b = await pngExport(); telecharger(b, nomFichier() + ".png"); } catch (e) { toast("L'image n'a pas pu être faite."); } return; }
    if (f === "imprimer") { $("sc-impression").innerHTML = await svgExport(); fermerDialogues(); setTimeout(() => { window.print(); }, 80); }
  }
  $("sc-import").addEventListener("change", (e) => {
    const fi = e.target.files && e.target.files[0]; if (!fi) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        const o = JSON.parse(String(r.result));
        if (o && o.type === "depannage-prof" && o.code) { fermerDialogues(); ouvrirCodeProf(String(o.code)); e.target.value = ""; return; }
        if (o && o.type === "complet-prof" && o.code) { fermerDialogues(); ouvrirCodeCplt(String(o.code)); e.target.value = ""; return; }
        const s = M.valider(o);
        if (sim) arreterSim();
        quitterDoc();
        chargerSchema(s); fermerDialogues(); toast(`« ${s.titre} » ouvert.`);
      } catch (x) { const m = String((x && x.message) || ""); toast(/^Ce fichier/.test(m) ? m : "Ce fichier n'est pas un schéma de l'atelier, ou il est abîmé."); }
      e.target.value = "";
    };
    r.readAsText(fi);
  });

  /* ---------- export : SVG autonome (couleurs claires) avec cartouche ---------- */
  const CSS_EXPORT = SY.CSS_FEUILLE;   // les styles de la feuille (symboles.js), aussi pour la page « En direct » du professeur
  let logoURI = null;
  async function logo() {
    if (logoURI !== null) return logoURI;
    if (window.SIP_LOGO_PAPARA) return (logoURI = window.SIP_LOGO_PAPARA);          // version hors ligne : le logo est fourni par assets/logo-papara.js (pas de fetch possible sur file://)
    try { const t = await (await fetch("../assets/logo-papara.svg")).text(); logoURI = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(t))); } catch (e) { logoURI = ""; }
    return logoURI;
  }
  const svgExport = async () => svgFeuille(await logo());
  function svgFeuille(L) {
    const s = schema, net = M.netlist(s), b = M.bornesDe(s);
    const fo = folio && FO ? 26 : 0;   // le repérage ajoute la bande des colonnes en haut
    const x0 = b[0] * G - 60, y0 = b[1] * G - 34 - fo, w = Math.max(560, (b[2] - b[0]) * G + 110), h = (b[3] - b[1]) * G + 70 + fo;
    const ch = 46, yc = y0 + h + 8;
    const date = new Date().toLocaleDateString("fr-FR");
    const qui = QUI !== "local" ? QUI : "";
    const cart = `<rect class="ca-l" x="${x0}" y="${yc}" width="${w}" height="${ch}"/>${L ? `<image href="${L}" x="${x0 + 6}" y="${yc + 5}" width="45" height="36"/>` : ""}
      <text class="ca" x="${x0 + 58}" y="${yc + 18}" font-size="10">Lycée Tuianu Le Gayic · Papara · Schéma simu</text>
      <text class="ca" x="${x0 + 58}" y="${yc + 35}" font-size="14" font-weight="700">${esc(s.titre || "Schéma")}</text>
      <text class="ca" x="${x0 + w - 8}" y="${yc + 18}" font-size="10" text-anchor="end">${esc(qui)}</text>
      <text class="ca" x="${x0 + w - 8}" y="${yc + 35}" font-size="10" text-anchor="end">${esc(date)}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0 - 10} ${y0 - 10} ${w + 20} ${h + ch + 28}" width="${w + 20}" height="${h + ch + 28}"><style>${CSS_EXPORT}${fo ? FO.CSS : ""}</style><rect x="${x0 - 10}" y="${y0 - 10}" width="${w + 20}" height="${h + ch + 28}" fill="#fff"/>${svgSchema(s, net, null, {})}${fo ? FO.svg(s, FO.analyser(s, net), G, { net }) : ""}${cart}</svg>`;
  }
  /* Ctrl + P, ou « Imprimer » dans le menu du navigateur : sans passer par les boutons de l'atelier, la page sortait blanche, ou avec ce qu'on avait
     imprimé avant. Maintenant, c'est la feuille ouverte. Ce qu'un bouton vient de préparer (armoire, câbles, nomenclature…) passe d'abord. */
  { const zi = $("sc-impression"); let pose = 0;
    new MutationObserver(() => { pose = Date.now(); }).observe(zi, { childList: true });
    window.addEventListener("beforeprint", () => {
      if (zi.childElementCount && !zi.querySelector(".imp-auto") && Date.now() - pose < 5000) return;
      zi.innerHTML = `<div class="imp-auto">${schema.pieces.length ? svgFeuille(logoURI || "") : "<p>La feuille est vide : dessine un schéma ou ouvre un exemple, puis imprime.</p>"}</div>`;
    });
    setTimeout(logo, 5000);   // le logo du cartouche, prêt avant une impression
  }
  async function pngExport() {
    const t = await svgExport();
    const m = /width="([\d.]+)" height="([\d.]+)"/.exec(t), W = +m[1], H = +m[2], k = 2;
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(t);
    await img.decode();
    const c = document.createElement("canvas"); c.width = Math.round(W * k); c.height = Math.round(H * k);
    const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((ok, ko) => c.toBlob((bl) => (bl ? ok(bl) : ko(new Error("png"))), "image/png"));
  }

  /* ---------- aide ---------- */
  // les symboles expliqués dans l'aide : [type, paramètres, nom, référence NF EN 60617, options de dessin]
  const SYMBOLES_AIDE = [
    ["contact_no", {}, "Contact à fermeture (NO)", "07-02-01"], ["contact_nf", {}, "Contact à ouverture (NF)", "07-02-03"],
    ["bp_no", {}, "Bouton poussoir (retour automatique)", "07-07-02"],
    ["arret_urgence", {}, "Arrêt d'urgence : coup de poing, accrochage, ouverture positive", "07-07-06"],
    ["selecteur", {}, "Sélecteur (commande rotative)", "02-13-04"], ["interrupteur", {}, "Interrupteur (commande manuelle)", "07-07-01"],
    ["fdc_no", {}, "Fin de course (interrupteur de position)", "07-08-01, 07-08-02"],
    ["capteur", {}, "Détecteur de proximité 2 fils", "07-20-02 · losange 02-13-06"],
    ["capteur3", { type: "PNP" }, "Détecteur 3 fils (inductif : bobine ; capacitif : condensateur)", "07-19-02"],
    ["contact_tno", {}, "Contact temporisé travail : retardé quand la bobine est alimentée", "07-05-01, 07-05-03", { sorteTempo: "travail" }],
    ["contact_tno", {}, "Contact temporisé repos : retardé quand on la coupe", "07-05-02, 07-05-04", { sorteTempo: "repos" }],
    ["contact_th_nf", {}, "Contact du relais thermique", "02-13-25"],
    ["bobine", {}, "Bobine de contacteur ou de relais", "07-15-01"], ["tempo_travail", {}, "Bobine de relais temporisé travail", "07-15-08"],
    ["tempo_repos", {}, "Bobine de relais temporisé repos", "07-15-07"], ["poles", {}, "Contacts principaux d'un contacteur", "07-13-02"],
    ["sectionneur", {}, "Sectionneur porte-fusibles", "07-21-08, 07-13-06"], ["disj_moteur", {}, "Disjoncteur moteur (magnétique et thermique)", "07-13-05"],
    ["thermique", {}, "Relais thermique", "07-15-21"], ["fusible", {}, "Fusible", "07-21-01"], ["voyant", {}, "Voyant", "08-10-01"], ["condensateurs", {}, "Batterie de condensateurs (trois condensateurs)", "04-02-01"],
    ["electrovanne", {}, "Bobine d'électrovanne (distributeur)", "07-15-01"], ["moteur", {}, "Moteur triphasé", "06-04-01"], ["transfo", {}, "Transformateur", "06-09-01"], ["potentiometre", {}, "Potentiomètre", "04-01-07"],
    ["chauffage", {}, "Résistance chauffante (élément chauffant)", "04-01-12"], ["sonde", {}, "Sonde PT100 (résistance qui varie avec la température)", "04-01 · variabilité 02-03, θ"],
    ["panneaux", {}, "Panneaux photovoltaïques (une chaîne)", "usage courant"], ["sect_cc", {}, "Interrupteur-sectionneur (côté continu)", "07-13-08"], ["parafoudre", { poles: 1 }, "Parafoudre", "07-22-03"],
    ["onduleur", { hybride: "non", phases: 1 }, "Onduleur (continu vers alternatif)", "06-14-05"], ["batterie", {}, "Batterie", "06-15-01"], ["irve", {}, "Borne de recharge", "pas de symbole normalisé"],
    ["pressostat", {}, "Pressostat : contact actionné par la pression", "07-02-03 · commande « p »"], ["flotteur", {}, "Interrupteur de niveau (flotteur, électrode)", "07-02-01 · 02-14-01"],
    ["thermostat", {}, "Thermostat : contact actionné par la température", "07-09-02"], ["avertisseur", {}, "Avertisseur sonore (klaxon)", "08-10-05"],
    ["afficheur", {}, "Afficheur à seuils (indicateur et ses relais)", "08-01-01"], ["bruleur", {}, "Brûleur et son coffret de sécurité", "pas de symbole normalisé"],
    ["telerupteur", {}, "Bobine de télérupteur (relais à impulsions)", "07-15-01 · bistable"], ["luminaire", {}, "Luminaire (tube, LED)", "11-15-04"],
    ["prise", {}, "Prise de courant 2P+T", "11-13 (prise avec contact de terre)"], ["baes", {}, "Bloc autonome d'éclairage de sécurité (BAES)", "usage courant"],
     ["telecommande", {}, "Télécommande de BAES (mise au repos, allumage)", "une boîte : deux boutons et leur LED"],
     ["compteur", {}, "Compteur d'eau à émetteur d'impulsions", "07-02-01, commande « m³ »"], ["pompedos", {}, "Pompe doseuse (entrée impulsions)", "06-04-01 dans une boîte"],
     ["teletrans", {}, "Télétransmetteur d'alarmes (télégestion)", "une boîte : antenne, entrées sur contacts secs"],
     ["rm4", {}, "Relais de contrôle de niveau (électrodes)", "une boîte : alimentation A1-A2, contact inverseur 15-16-18"],
     ["alim24", {}, "Alimentation 24 V continu (convertisseur)", "02-02-01 et 02-02-03 : ~ et ="]
  ];
  /* ---------- « Le PID en images » (1er décembre) : des réponses dessinées, des mots simples ---------- */
  const FRAC = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  // la réponse d'un second ordre à un échelon (gain K, amortissement z, pulsation wn), éventuellement retardée
  const rep2 = (K, z, wn, ret) => (t) => {
    const s = t - (ret || 0); if (s <= 0) return 0;
    if (z < 0.9999) { const q = Math.sqrt(1 - z * z), wd = wn * q; return K * (1 - Math.exp(-z * wn * s) * (Math.cos(wd * s) + (z / q) * Math.sin(wd * s))); }
    if (z < 1.0001) return K * (1 - Math.exp(-wn * s) * (1 + wn * s));
    const r = Math.sqrt(z * z - 1), p1 = wn * (z - r), p2 = wn * (z + r);
    return K * (1 - (p2 * Math.exp(-p1 * s) - p1 * Math.exp(-p2 * s)) / (p2 - p1));
  };
  function svgReponse(o) {   // o : { courbes: [{ f, c, lib, lt, dy }], tmax, ymax, extra(X, Y), titre, consigne }
    const W = 280, H = 140 + (o.bas || 0), x0 = 26, x1 = W - 8, yb = H - 20 - (o.bas || 0), yh = 12, tm = o.tmax || 10, ym = o.ymax || 1.45;
    const X = (t) => x0 + (t / tm) * (x1 - x0), Y = (v) => yb - (v / ym) * (yb - yh);
    let h = `<svg viewBox="0 0 ${W} ${H}" class="pa-svg" role="img" aria-label="${esc(o.titre || "")}">`
      + `<path class="pa-ax" d="M${x0} ${yh - 4}V${yb}H${x1}"/><text class="pa-t" x="${x1}" y="${yb + 13}" text-anchor="end">temps</text><text class="pa-t" x="${x0 + 3}" y="${yh - 1}">mesure</text>`;
    if (o.consigne !== false) h += `<path class="pa-cons" d="M${x0} ${Y(1).toFixed(1)}H${x1}"/><text class="pa-t" x="${x0 + 4}" y="${(Y(1) - 4).toFixed(1)}">consigne</text>`;
    if (o.avant) h += o.avant(X, Y);
    for (const c of o.courbes) {
      let d = ""; for (let k = 0; k <= 160; k++) { const t = (tm * k) / 160; d += (k ? "L" : "M") + X(t).toFixed(1) + " " + Y(Math.max(-0.05, Math.min(ym, c.f(t)))).toFixed(1); }
      h += `<path class="pa-c" d="${d}" style="stroke:${c.c}"/>`;
      if (c.lib) { const t = c.lt != null ? c.lt : tm * 0.97; h += `<text class="pa-l" x="${X(t).toFixed(1)}" y="${(Y(c.f(t)) + (c.dy || -5)).toFixed(1)}" text-anchor="${c.ta || "end"}" style="fill:${c.c}">${esc(c.lib)}</text>`; }
    }
    if (o.extra) h += o.extra(X, Y);
    return h + "</svg>";
  }
  function svgBoucle() {   // la boucle de régulation du four
    const b = (x, y, w, h, t1, t2) => `<rect class="pa-b" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text class="pa-bt" x="${x + w / 2}" y="${y + (t2 ? h / 2 - 3 : h / 2 + 4)}" text-anchor="middle">${t1}</text>` + (t2 ? `<text class="pa-t" x="${x + w / 2}" y="${y + h / 2 + 10}" text-anchor="middle">${t2}</text>` : "");
    const fl = (d) => `<path class="pa-f" d="${d}" marker-end="url(#pa-fl)"/>`;
    return `<svg viewBox="0 0 330 150" class="pa-svg" role="img" aria-label="La boucle de régulation du four"><defs><marker id="pa-fl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8Z" class="pa-fm"/></marker></defs>`
      + `<text class="pa-t" x="2" y="38">consigne</text>` + fl("M2 46H38")
      + `<circle class="pa-b" cx="48" cy="46" r="10"/><text class="pa-bt" x="48" y="50" text-anchor="middle">−</text><text class="pa-t" x="61" y="40">erreur</text>`
      + fl("M58 46H90") + b(92, 28, 62, 36, "PID", "régulateur") + fl("M154 46H186") + `<text class="pa-t" x="170" y="40" text-anchor="middle">sortie</text>`
      + b(188, 28, 98, 36, "four", "relais + résistance") + fl("M286 46H328") + `<text class="pa-t" x="328" y="40" text-anchor="end">mesure</text>`
      + `<path class="pa-f" d="M306 46V106H190"/>` + b(140, 92, 50, 28, "sonde") + fl("M140 106H48V58") + `<text class="pa-t" x="165" y="140" text-anchor="middle">la mesure revient au régulateur</text></svg>`;
  }
  function aidePID() {
    const bleu = "var(--accent)", orange = "#e8590c", vert = "#2f9e44";
    const p = svgReponse({ titre: "Action proportionnelle seule", courbes: [{ f: rep2(0.55, 1.3, 1.1), c: bleu, lib: "Xp grande : lent", dy: 12 }, { f: rep2(0.8, 0.32, 1.7), c: orange, lib: "Xp petite : vif, oscille", lt: 2.25, dy: -7, ta: "start" }],
      extra: (X, Y) => `<path class="pa-fx" d="M${X(9.4)} ${Y(0.8)}V${Y(1) + 2}"/><text class="pa-l" x="${X(9.2)}" y="${Y(0.9) + 3}" text-anchor="end" style="fill:var(--bad)">erreur statique</text>` });
    const i = svgReponse({ titre: "Action intégrale", ymax: 1.65, courbes: [{ f: rep2(0.75, 0.75, 1.2), c: bleu, lib: "sans I", dy: 12 }, { f: rep2(1, 0.7, 1.1), c: vert, lib: "avec I", lt: 9.7, dy: 13 }, { f: rep2(1, 0.22, 1.5), c: orange, lib: "trop de I", lt: 2.3, dy: -6, ta: "start" }] });
    const d = svgReponse({ titre: "Action dérivée", courbes: [{ f: rep2(1, 0.3, 1.4), c: orange, lib: "PI : dépasse", lt: 2.4, dy: -6, ta: "start" }, { f: rep2(1, 0.78, 1.4), c: vert, lib: "PID : freine avant", lt: 9.7, dy: 13 }] });
    const f2 = rep2(1, 0.45, 1.2); let tr = 0; for (let t = 12; t > 0; t -= 0.01) if (Math.abs(f2(t) - 1) > 0.05) { tr = t; break; }
    const tp = Math.PI / (1.2 * Math.sqrt(1 - 0.45 * 0.45));
    const perf = svgReponse({ titre: "Les mesures d'une réponse", tmax: 12, courbes: [{ f: f2, c: bleu }],
      avant: (X, Y) => `<rect class="pa-bande" x="${X(0)}" y="${Y(1.05)}" width="${X(12) - X(0)}" height="${Y(0.95) - Y(1.05)}"/>`,
      extra: (X, Y) => `<path class="pa-fx" d="M${X(tp)} ${Y(1)}V${Y(f2(tp))}"/><text class="pa-l" x="${X(tp) + 4}" y="${Y(f2(tp)) - 3}">D (dépassement)</text>`
        + `<path class="pa-tr" d="M${X(tr)} ${Y(1.38)}V${Y(0)}"/><text class="pa-l" x="${X(tr) + 3}" y="${Y(0.2)}">tr5%</text><text class="pa-t" x="${X(11.9)}" y="${Y(0.9)}" text-anchor="end">bande ± 5 %</text>` });
    const d0 = 0.6, fo = (t) => (t <= d0 ? 0 : 1 - (2.6 * Math.exp(-(t - d0) / 2.6) - 0.6 * Math.exp(-(t - d0) / 0.6)) / 2);   // la sortie change à t = 0,6
    const tA = (fr) => { let a = d0, b = 30; for (let k = 0; k < 50; k++) { const m = (a + b) / 2; if (fo(m) < fr) a = m; else b = m; } return a; };
    const t28 = tA(0.28), t40 = tA(0.4);
    const ident = svgReponse({ titre: "Identifier en boucle ouverte", tmax: 11, ymax: 1.3, consigne: false, bas: 10, courbes: [{ f: fo, c: bleu, lib: "mesure", lt: 6, dy: 14 }, { f: (t) => (t > d0 ? 0.22 : 0), c: "var(--ink-3)", lib: "sortie imposée", lt: 10.9, dy: -4 }],
      extra: (X, Y) => `<path class="pa-cons" d="M${X(0)} ${Y(1)}H${X(11)}"/><text class="pa-t" x="${X(11)}" y="${Y(1) - 4}" text-anchor="end">valeur finale</text>`
        + [[t28, 0.28, "28 %", "t28", 11, -5, "end"], [t40, 0.4, "40 %", "t40", 21, 5, "start"]].map(([t, fr, l, n, dy, dx, ta]) => `<path class="pa-tr" d="M${X(t)} ${Y(fr)}V${Y(0) + dy - 8}"/><circle cx="${X(t)}" cy="${Y(fr)}" r="3" class="pa-pt"/><text class="pa-l" x="${X(t) + dx}" y="${Y(fr) + (dx < 0 ? 4 : -2)}" text-anchor="${ta}" style="fill:var(--accent)">${l}</text><text class="pa-t" x="${X(t) + (dx < 0 ? -3 : 3)}" y="${Y(0) + dy}" text-anchor="${ta}">${n}</text>`).join("") });
    return `<p>Une régulation compare sans arrêt la <b>mesure</b> (la température donnée par la sonde) à la <b>consigne</b> (la température voulue). L'<b>erreur</b> est la différence : erreur = consigne − mesure. Le régulateur calcule sa <b>sortie</b> (la part de puissance envoyée à la résistance, de 0 à 100&nbsp;%) à partir de l'erreur. P, I et D sont trois façons de la calculer ; on les additionne.</p>
      <div class="aide-g pa">
        <figure>${svgBoucle()}<figcaption><b>La boucle.</b> La sonde ramène la mesure au régulateur : c'est une boucle fermée.</figcaption></figure>
        <figure>${p}<figcaption><b>P : proportionnelle.</b> La sortie est proportionnelle à l'erreur : grande erreur, beaucoup de puissance ; petite erreur, peu. Sur le régulateur du four, la bande Xp est l'erreur (en °C) qui donne 100&nbsp;% de sortie : le gain vaut Kr = ${FRAC("100", "Xp")} (en % par °C). Plus Xp est petite, plus P est fort : la mesure monte plus vite, mais elle oscille. Seule, l'action P laisse toujours une <b>erreur statique</b> : pour chauffer, il faut une erreur.</figcaption></figure>
        <figure>${i}<figcaption><b>I : intégrale.</b> Elle additionne l'erreur au fil du temps : tant qu'il reste une erreur, la sortie continue d'augmenter. C'est elle qui <b>supprime l'erreur statique</b>. Ti (le temps d'intégrale) dit à quelle vitesse : plus Ti est petit, plus I est fort. Trop fort : la mesure dépasse la consigne et oscille. Ti = 0 : pas d'intégrale.</figcaption></figure>
        <figure>${d}<figcaption><b>D : dérivée.</b> Elle regarde la <b>vitesse</b> de la mesure : quand la mesure monte vite, elle réduit la sortie avant d'arriver à la consigne, comme on freine avant un stop. Elle diminue le dépassement. Td (le temps de dérivée) règle sa force ; trop fort, la sortie s'agite.</figcaption></figure>
        <figure>${perf}<figcaption><b>Les mesures d'une réponse.</b> <b>Précision</b> : l'erreur statique ε = consigne − valeur finale. <b>Rapidité</b> : le temps de réponse à 5&nbsp;% (tr5%), à partir duquel la mesure reste dans la bande de 5&nbsp;% de la variation, autour de sa valeur finale. <b>Stabilité</b> : le dépassement D = ${FRAC("plus haut − valeur finale", "valeur finale − départ")} × 100 (en %). L'atelier les mesure pour toi : carte du four, chronogramme.</figcaption></figure>
        <figure>${ident}<figcaption><b>Identifier.</b> Passe le régulateur en <b>manuel</b> : il ne régule plus, la sortie est imposée (boucle ouverte). Change-la d'un coup (de 0 à 50&nbsp;% par exemple), puis attends que la mesure ne bouge plus. Gain statique : K = ${FRAC("variation de la mesure", "variation de la sortie")}. Lis t28 et t40, les temps où la mesure a fait 28&nbsp;% et 40&nbsp;% de sa variation.</figcaption></figure>
      </div>
      <h3>Régler à la main</h3>
      <ol class="pa-ol"><li>Mets I et D à zéro (Ti = 0, Td = 0). Règle P (Xp) : la réponse doit être assez rapide, sans trop osciller.</li><li>Ajoute l'intégrale (Ti) pour supprimer l'erreur statique, sans trop de dépassement.</li><li>Si ça dépasse encore, ajoute un peu de dérivée (Td).</li></ol>
      <p class="discret">Après chaque essai : « Garder » sur le chronogramme, change les réglages, puis « Tout remettre à zéro » : les deux réponses se comparent.</p>
      <h3>Calculer avec Broïda</h3>
      <p>Avec t28 et t40 (identifier, ci-dessus) : la constante de temps τ = 5,5 × (t40 − t28) et le retard T = 2,8 × t28 − 1,8 × t40.</p>
      <p>Le rapport ${FRAC("τ", "T")} dit quel régulateur choisir (en gros) : plus de 20, tout ou rien ; de 10 à 20, P ; de 5 à 10, PI ; de 2 à 5, PID ; moins de 2, c'est difficile.</p>
      <p>PI de Broïda : Kr = ${FRAC("0,8 × τ", "K × T")} et Ti = τ. Sur le régulateur du four : Xp = ${FRAC("100", "Kr")}.</p>
      <p class="discret">Sur le variateur (ATV), les réglages sont des gains : P (rPG), I (rIG, en 1/s) et D (rdG, en s) ; plus ils sont grands, plus l'action est forte (I = ${FRAC("P", "Ti")}). Le défi ${numDefi("d33-identifier")} fait tout le chemin : identifier, calculer, vérifier.</p>`;
  }
  function ouvrirAidePID() { $("d-pid-c").innerHTML = aidePID(); ouvrirDialogue("d-pid"); }
  function ouvrirAide() {
    const mini = (s) => apercu(s, 130);
    const b1 = X.plan("aide"); b1.p("bp_no", 2, 3, "S1"); b1.p("voyant", 10, 4, "H1"); b1.f([2, 6], [2, 8], [10, 8], [10, 7]);
    const b2 = X.plan("aide"); b2.f([0, 4], [16, 4]); b2.f([8, 0], [8, 10]); b2.f([0, 14], [16, 14]); b2.f([8, 14], [8, 20]);
    const b0 = X.plan("aide"); b0.p("bp_nf", 6, 3, "S1"); b0.p("bp_no", 6, 12, "S2");
    const aim = apercu(b0.s, 190).replace("</svg>", '<path class="fil-auto" d="M60 60V90"/><circle class="fil-auto" cx="60" cy="60" r="4"/><circle class="fil-auto" cx="60" cy="90" r="4"/></svg>');
    $("d-aide-c").innerHTML = `<div class="aide-g">
        <figure>${aim}<figcaption><b>L'aimant.</b> Pose un symbole sous un autre, à peu près en face : il se range dans la colonne et le fil (ici en vert) <b>se tire tout seul</b>. Posé sur un fil, il s'y insère.</figcaption></figure>
        <figure>${mini(b1.s)}<figcaption><b>Tirer un fil.</b> Pose le doigt (ou la souris) sur une borne et glisse jusqu'à une autre borne. Le fil se trace à angles droits. Les ronds orange sont les bornes encore libres.</figcaption></figure>
        <figure>${mini(b2.s)}<figcaption><b>Croiser ou relier ?</b> En haut, deux fils qui se croisent : <b>pas reliés</b>. En bas, un fil qui arrive sur un autre : <b>reliés</b>, avec un point.</figcaption></figure>
        <figure><div style="font-size:.9rem;line-height:1.55"><span style="color:var(--p-l1)">━━</span> L1, L ou +24 V &nbsp; <span style="color:var(--p-l2)">━━</span> L2 &nbsp; <span style="color:var(--p-l3)">━━</span> L3<br><span style="color:var(--p-n)">━━</span> neutre N ou 0 V &nbsp; <span style="color:var(--p-pe)">━━</span> terre PE<br><span>━━</span> pas de tension<br><span style="display:inline-block;width:22px;height:12px;background:var(--sc-bobine);border:1.5px solid var(--ink);vertical-align:-2px"></span> bobine alimentée</div><figcaption><b>Simuler.</b> Appuie sur <b>Simuler</b>, puis sur les boutons du schéma : un bouton poussoir reste enfoncé tant que tu appuies. Double-clic (ou 📌 dans la liste) : il reste appuyé.</figcaption></figure>
      </div>
      <h3 style="margin-top:14px">Les outils</h3>
      <table class="raccourcis">
        <tr><td><b>Choisir</b> <span class="kbd">V</span></td><td>Clique sur un symbole pour le régler ; glisse-le pour le déplacer (ses fils suivent). Glisse dans le vide pour en choisir plusieurs (au doigt : appui long, puis glisse).</td></tr>
        <tr><td><b>Fil</b> <span class="kbd">F</span></td><td>Clique ou glisse de borne en borne. Un clic dans le vide fait un coin, un double-clic finit le fil là.</td></tr>
        <tr><td><b>Aimant</b></td><td>Il marche tout seul quand tu poses un symbole : en face d'une borne libre (8 carreaux au plus), le symbole se range et se relie ; tout près d'un fil (4 carreaux), il s'y relie ; posé sur un fil, il s'y insère. Avant de cliquer, les fils qui vont se tirer sont montrés en pointillés verts. Un fil en trop ? Clique dessus, puis <b>Supprimer</b>.</td></tr>
        <tr><td><b>Feuille</b> <span class="kbd">H</span></td><td>Déplace la feuille. Aussi : bouton droit, ou <span class="kbd">Espace</span> + glisser. Au doigt : glisser dans le vide ; deux doigts pour zoomer.</td></tr>
        <tr><td><span class="kbd">R</span></td><td>Tourner d'un quart de tour (aussi avant de poser un symbole).</td></tr>
        <tr><td><span class="kbd">Maj</span> + clic</td><td>Poser plusieurs fois le même symbole ; ajouter à ce qui est déjà choisi.</td></tr>
        <tr><td><span class="kbd">Suppr</span></td><td>Supprimer ce qui est choisi.</td></tr>
        <tr><td><span class="kbd">Ctrl</span> + <span class="kbd">Z</span> / <span class="kbd">Y</span></td><td>Annuler / rétablir.</td></tr>
        <tr><td><span class="kbd">Ctrl</span> + <span class="kbd">D</span></td><td>Dupliquer (copier-coller : <span class="kbd">Ctrl</span> + <span class="kbd">C</span> / <span class="kbd">V</span>).</td></tr>
        <tr><td><span class="kbd">Flèches</span></td><td>Déplacer ce qui est choisi d'un carreau.</td></tr>
        <tr><td>Molette, <span class="kbd">+</span> <span class="kbd">−</span> <span class="kbd">0</span></td><td>Zoomer, dézoomer, tout voir.</td></tr>
        <tr><td><span class="kbd">Échap</span></td><td>Arrêter le fil en cours ou l'outil, ne plus rien choisir.</td></tr>
      </table>
      <h3 style="margin-top:14px">L'automate, le variateur et le démarreur</h3>
      <p class="discret"><b>L'automate (API)</b> s'alimente en 24 V continu. Une entrée (%I0.0…) vaut 1 quand elle reçoit le +24 V (le COM des entrées va au 0 V). Ses sorties à relais (%Q0.0…) ferment un contact entre leur commun (C0, C1) et la sortie : on y branche les bobines, les voyants, ou les entrées d'un variateur. Clique sur l'automate, puis <b>Programmer</b> : en <b>Ladder</b> (des contacts et des bobines), en <b>GRAFCET</b> (des étapes et des transitions), en <b>logigramme</b> (des blocs ET, OU, NON, tempos, compteurs, comme en FBD sur un Zelio) ou en <b>texte structuré</b> (IF … THEN …, comme en ST). En simulation, clique sur l'automate pour voir son programme en direct. Le bit système <b>%S6</b> est une horloge (1 pendant une demi-seconde, 0 pendant la suivante) : « H2 si %S6 » fait clignoter un voyant.</p>
      <p class="discret"><b>Le variateur</b> reçoit le réseau sur L1, L2, L3 et fait tourner le moteur branché sur U, V, W. LI1 (marche avant) et LI2 (marche arrière) s'activent avec son +24V ; la vitesse vient de AI1 (0-10 V : potentiomètre ou sortie AQ0 d'un automate), de sa molette, ou des vitesses présélectionnées (LI3, LI4). Il accélère et ralentit suivant ses rampes (ACC, DEC).</p>
      <p class="discret"><b>Le démarreur progressif</b> (même catégorie) reçoit le réseau sur 1/L1, 3/L2, 5/L3 et démarre le moteur branché sur 2/T1, 4/T2, 6/T3 : pendant la rampe ACC, le courant reste à la limite réglée (ILt, en fois le courant nominal). RUN reçoit son +24V par un contact : il démarre ; RUN ouvert : il arrête. Pendant la simulation, le journal donne la <b>pointe de courant</b> de chaque démarrage : compare le démarrage direct (environ 6 In), l'étoile-triangle (2 In), le démarreur et le variateur (pas de pointe).</p>
      <p class="discret"><b>Groupe électrogène</b> : un réglage du réseau (Source). Il cale si les moteurs lui demandent plus de 3 fois son courant nominal : plus aucune tension, jusqu'à « Tout remettre à zéro ».</p>
      <p class="discret"><b>Le module de sécurité</b> (catégorie « Contacteurs et relais ») : l'arrêt d'urgence ouvre ses deux canaux (S11-S12, S21-S22), ses sorties 13-14 et 23-24 s'ouvrent, les contacteurs retombent. Il ne repart qu'avec le bouton de réarmement (boucle S33-S34), si les deux canaux sont fermés et si la boucle de retour (contacts NF des contacteurs) est fermée. Si un seul canal s'est ouvert, il attend que les deux s'ouvrent. En simulation, chaque contacteur a un bouton « Souder (panne) » quand le schéma a un module : essaie.</p>
      <p class="discret"><b>Le frein du treuil</b> (catégorie « Récepteurs », « Frein (levage) ») : un frein à manque de courant, serré par un ressort, desserré quand sa bobine est alimentée. Sur le monte-charge, réglage « Frein du treuil » : frein serré, la cabine ne bouge pas, et le moteur force s'il tourne ; frein desserré moteur arrêté, la cabine glisse vers le bas. On l'alimente donc en même temps que le moteur, dans les deux sens.</p>
      <p class="discret"><b>Le moteur deux vitesses</b> (catégorie « Récepteurs », couplage Dahlander) : petite vitesse, le réseau sur 1U, 1V, 1W (2U, 2V, 2W libres) ; grande vitesse, le réseau sur 2U, 2V, 2W, et 1U, 1V, 1W reliées par un troisième contacteur. Les deux en même temps : il chauffe (verrouillage !). En simulation, le dessin et le chronogramme disent « petite vitesse » ou « grande vitesse ».</p>
      <p class="discret"><b>La régulation PID</b> (réglage « Consigne de vitesse » du variateur : « régulation PID ») : un transmetteur 4-20 mA (catégorie « Commande ») mesure la pression ou le niveau ; son + va au +24V du variateur, son − sur AI3. Le variateur compare la mesure à sa consigne et règle la vitesse de la pompe. Ses gains P, I, D se changent aussi pendant la simulation, sur sa carte ; le chronogramme montre la mesure et la consigne. Fil du transmetteur coupé : le variateur affiche LFF et s'arrête.</p>
      <p><button class="btn sec" type="button" data-aide="pid">Le PID en images</button> <span class="discret">ce que font P, I et D, les mesures d'une réponse, régler, identifier.</span></p>
      <p class="discret"><b>Le four</b> (catégorie « Partie opérative ») : sa résistance chauffante (« Récepteurs ») le chauffe, sa sonde PT100 (« Commande ») mesure la température. Le régulateur PID (« Automate, variateur… ») lit la sonde sur T1, T2 et commande la résistance par un relais statique (« Contacteurs et relais ») : sa sortie + et − va sur A1+ et A2−. Sur sa carte, pendant la simulation : la consigne, Xp, Ti, Td ; sur celle du four : ouvrir la porte.</p>
      <h3 style="margin-top:14px">La partie opérative et les capteurs 3 fils</h3>
      <p class="discret"><b>La machine et son armoire, en grand</b> : pendant la simulation, la machine du schéma est dessinée en grand et en couleur à côté de la feuille (à droite sur un ordinateur, en bas sur un téléphone). On la voit travailler : la lisse de la barrière qui se lève, le chariot qui roule, l'eau qui monte, les caisses qui avancent, la cabine qui monte ; ses capteurs s'allument en vert et une phrase dit ce qui se passe. La barrière, le monte-charge, le silo et les stations de pompage sont <b>en vraie 3D</b> : glisse pour tourner autour, + et − pour t'approcher, touche la borne du badge, les boutons d'étage ou les vannes pour t'en servir. <b>En grand</b> : la machine et son armoire prennent toute la feuille (Échap pour revenir). Dessous, <b>l'armoire</b> : sur sa porte, les voyants et les boutons du schéma (appuie dessus pour commander la machine) ; par sa vitre, l'automate avec ses entrées et ses sorties qui s'allument, le variateur et les contacteurs. <b>Clique sur une étiquette</b> pour écrire le nom de l'élément (« Marche », « Arrêt », « Feu vert »…) : il est gardé avec le schéma (on le règle aussi dans les propriétés de l'élément, « Nom sur l'armoire »). Pour la barrière : « Une voiture arrive », puis clique sur la borne du badge. « Réduire » range le tout en bas.</p>
      <p class="discret"><b>Le chariot</b>, <b>la cuve</b> et <b>le tapis</b> (catégorie « Partie opérative ») montrent la machine elle-même. On choisit le moteur qui l'entraîne et les repères de ses capteurs : en simulation, le chariot roule et actionne tout seul ses fins de course ; l'eau monte, descend et fait basculer les interrupteurs de niveau (LSL : niveau bas, LSH : niveau haut) ; les caisses du tapis passent devant la cellule, qui les voit une par une : pour les compter, il faut un compteur dans l'automate. <b>Le tapis de tri</b> a en plus un aiguillage : un volet manœuvré par un vérin (dessiné selon l'ISO 1219, avec son distributeur 4/2). Quand la bobine de l'électrovanne (YV) est alimentée, la tige sort et le volet envoie la caisse dans le bac 2 ; sinon, elle tombe dans le bac 1. Pendant la simulation, « Bloquer la tige » (carte du tapis) simule une panne du vérin. Si rien n'arrête le moteur, le chariot force contre la butée (le moteur chauffe) ou la cuve déborde.</p>
      <p class="discret"><b>Les systèmes du labo</b> (même catégorie) : <b>la barrière levante</b> (vue de dessus) a deux fins de course (levée, baissée) et deux boucles de détection : amont, devant la lisse, et aval, après elle ; « Une voiture arrive » (panneau de simulation) en envoie une, qui attend que la lisse soit levée. La lisse ne doit jamais descendre sur une voiture. <b>Le monte-charge</b> a un capteur à chaque niveau, un capteur de ralentissement avant chaque niveau et un contact de porte (actionné porte fermée) ; avec un variateur, la cabine doit arriver en petite vitesse, et jamais bouger porte ouverte. <b>La station de pompage</b> a trois pompes (P1 débite deux fois plus que P2 ou P3) et quatre électrodes de niveau (10, 30, 70 et 90 %) : l'eau qui touche le bout d'une électrode ferme son contact.</p>
      <p class="discret"><b>Le capteur 3 fils</b> se branche comme dans les machines : BN (marron) au +24 V, BU (bleu) au 0 V, et BK (noir), sa sortie, sur une entrée de l'automate. Un capteur PNP donne du +24 V sur BK quand il détecte ; un NPN donne du 0 V (la charge va alors du +24 V à BK).</p>
      <h3 style="margin-top:14px">Le voltmètre et le dépannage</h3>
      <p class="discret"><b>Chronogramme</b> (pendant la simulation) : une ligne par élément, au fil du temps — boutons et capteurs (1 = actionné), bobines (1 = alimentée), contacts temporisés (1 = fermé), voyants, vitesse et couplage des moteurs, étapes du GRAFCET, fréquence du variateur, position du chariot, niveau de la cuve. ${DOIGT ? "Touche" : "Clique sur"} le tracé pour poser un repère : l'écart de temps avec le curseur s'affiche (pratique pour une temporisation). « Lignes » choisit ce qui est tracé, « Image » l'enregistre pour un compte rendu.</p>
      <p class="discret">Pendant la simulation, le bouton <b>Voltmètre</b> remplace « Fil » dans la barre d'outils. ${DOIGT ? "Touche" : "Clique sur"} une borne pour la pointe <b style="color:#e03131">rouge</b>, puis une autre pour la pointe <b>noire</b> (COM) : l'écran donne la tension entre les deux, et la suit quand le schéma change (appuie sur S2 en gardant les pointes). En continu, le signe dit dans quel sens tu mesures (−24 V : pointes inversées). Comme un vrai voltmètre, il « voit à travers » une bobine ou un voyant : derrière un contact ouvert, on retrouve le neutre.</p>
      <p class="discret"><b>Défaut d'isolement et schémas de liaison à la terre</b> : en simulation, la carte « Défaut d'isolement » fait toucher une phase à la carcasse d'un moteur (⚡ U, V ou W). Ce qui se passe dépend du réseau (réglage « Schéma de liaison à la terre ») : en <b>TT</b>, le courant de défaut (environ 8 A) ne fait pas couper les fusibles : il faut un <b>différentiel</b> en amont, sinon la carcasse reste à 153 V ; en <b>TN-S</b>, c'est un court-circuit, la protection coupe ; en <b>IT</b>, le premier défaut ne coupe rien et n'est pas dangereux, le <b>contrôleur d'isolement</b> le signale, le deuxième (sur une autre phase) est un court-circuit. Une carcasse qui n'est pas reliée au PE est toujours dangereuse.</p>
      <p class="discret"><b>Ohmmètre et consignation</b> : l'ohmmètre mesure une résistance (une bobine : quelques centaines d'ohms ; un contact fermé : 0 Ω ; un contact ouvert ou un fil coupé : OL, l'infini), <b>seulement hors tension</b>. Avant, on consigne (carte « Consignation » du panneau) : <b>séparer</b> (couper l'alimentation), <b>condamner</b> (le cadenas), <b>vérifier l'absence de tension</b> au voltmètre (0 V là où il y avait une tension). Une mesure à l'ohmmètre sans consigner est une <b>faute de sécurité</b>. Hors tension, on peut enfoncer un contacteur à la main (✋) pour mesurer ses pôles. Mesurée en place, une bobine se lit en parallèle avec ce qui la touche.</p>
      <p class="discret"><b>Pince</b> (pendant la simulation, à côté du Voltmètre) : ${DOIGT ? "touche" : "clique sur"} un fil pour lire le courant qui le traverse, ou un appareil (moteur, bobine…) pour le courant de chacune de ses bornes. Les trois phases d'un moteur prises ensemble donnent 0 A : il faut pincer <b>un seul</b> fil. Au démarrage direct, le moteur tire près de 6 fois son courant nominal (In) ; en marche, un peu moins que In. La ligne « Pince » du chronogramme trace la mesure.</p>
      <p class="discret"><b>Analyseur de réseau</b> (pendant la simulation, à côté de la Pince) : ${DOIGT ? "touche" : "clique sur"} un appareil et lis ce qui passe à cet endroit : la puissance active <b>P</b> (kW), la puissance réactive <b>Q</b> (kvar), la puissance apparente <b>S</b> (kVA), le <b>cos φ</b>, le courant de chaque phase et la tension. Sur un sectionneur, un disjoncteur ou un contacteur : ce qui le traverse ; sur un moteur ou une batterie : ce qu'il absorbe ; sur le réseau : ce qu'il fournit. Le <b>triangle des puissances</b> est dessiné (P à plat, Q debout, S en travers). « Garder en mémoire » laisse le triangle d'avant en pointillés, pour comparer. La <b>batterie de condensateurs</b> (Récepteurs) fournit la puissance réactive que les moteurs demandent : Q et le courant de ligne baissent, le cos φ remonte ; trop grosse, le courant passe en avance. Exemple « Relever le cos φ », défi ${numDefi("d25-cos-phi")}.</p>
      <p class="discret"><b>Courts-circuits et sélectivité</b> (Fichier, et trois exercices dans la fenêtre « Défis ») : un transformateur, un TGBT, un tableau. Le <b>courant de court-circuit</b> est calculé à chaque étage (méthode des impédances) et écrit sur le schéma unifilaire ; le <b>pouvoir de coupure</b> de chaque disjoncteur doit être au moins égal à l'Icc là où il est posé ; les <b>courbes de déclenchement</b> des deux disjoncteurs sont dessinées sur le même graphique, avec la limite de sélectivité. Dans un exercice, c'est toi qui calcules, et la méthode s'affiche pas à pas à la fin.</p>
      <p class="discret"><b>Solaire, batterie et borne de recharge</b> (Fichier, et trois exercices dans la fenêtre « Défis ») : une journée d'autoconsommation à Tahiti. Tu règles les panneaux, l'onduleur, la batterie, la consommation du bâtiment et l'heure de recharge des voitures ; les <b>courbes de la journée</b>, les deux barres (où va la production, d'où vient la consommation) et le <b>schéma de l'installation</b> avec ses protections suivent. Deux chiffres à regarder : la part de la production utilisée sur place, et la part de la consommation couverte par le solaire. Pour <b>dessiner le schéma</b> de ton projet : les symboles « Solaire et recharge » sont tout en bas de la liste des symboles (panneaux, sectionneur continu, parafoudre, onduleur, batterie, borne), et l'exemple « Solaire, batterie et borne de recharge » en donne un tout câblé. Ces symboles se posent et se câblent ; ils ne sont pas simulés, sauf la borne : elle charge dès qu'elle est alimentée, la pince et l'analyseur mesurent son courant.</p>
      <p class="discret"><b>Lecture de schéma</b> (fenêtre « Défis », en bas) : une question sur le schéma (« Clique sur le contact d'auto-maintien »…), tu réponds en cliquant sur l'appareil. Deux essais par question ; après deux erreurs, la bonne réponse est entourée en vert. Ta note sur 20 part dans ton suivi si tu es connecté(e).</p>
      <p class="discret"><b>Dépannage</b> (fenêtre « Défis ») : un schéma juste, avec une panne cachée au hasard (un fil coupé, un contact qui ne conduit plus, une bobine, un voyant ou un fusible coupé). Les fils ne sont plus en couleur : on essaie, on mesure pour trouver où la tension s'arrête, puis « Désigner la panne ». La méthode : pointe noire sur le neutre (ou le 0 V), pointe rouge de borne en borne en partant de la phase ; ou bien les deux pointes aux bornes d'un même élément (un contact fermé qui conduit donne 0 V).</p>
      <p class="discret"><b>Mise en service</b> (fenêtre « Défis ») : un coffret neuf à rendre au client. Tu suis la <b>fiche de contrôles</b>, ligne par ligne. Hors tension d'abord : consigner, <b>continuité du conducteur de protection</b> à l'ohmmètre (2 Ω au plus), <b>isolement du moteur</b> au mégohmmètre (1 MΩ au moins), <b>réglage du relais thermique</b> au courant lu sur la plaque du moteur. Puis sous tension : les tensions, le <b>sens de rotation</b>, le <b>courant</b> à la pince, l'arrêt, l'essai du relais thermique. Après chaque mesure, c'est toi qui dis « conforme » ou « non conforme ». Un défaut de premier démarrage est parfois caché (pas toujours) : on le corrige hors tension, puis on recontrôle. À la fin, la fiche remplie s'imprime, avec une note sur 20.</p>
      <p class="discret"><b>Dépannage du professeur</b> : ton professeur peut te donner un lien (ou un fichier, à ouvrir avec Fichier → Ouvrir un fichier). Toute la classe a la même panne, et ta note sur 20 lui est envoyée : connecte-toi au site <b>avant</b> de commencer. Chaque mesure au-delà de celles qui sont gratuites et chaque mauvaise désignation enlèvent des points ; reposer une pointe là où elle est déjà ne compte pas.</p>
      <p class="discret"><b>Ton suivi</b> : si tu es connecté(e) au site (Mon espace), chaque défi réussi et chaque panne trouvée partent dans ton suivi : ton professeur les voit. Un défi réussi du premier coup, sans indice, vaut 20 ; chaque essai raté enlève 2 points, l'indice 3 (jamais moins de 10). Ces notes ne comptent pas dans ta moyenne.</p>
      <p class="discret"><b>Professeur</b> : Fichier → <b>Préparer un dépannage</b> sur le schéma ouvert. Tu choisis l'élément en panne, la consigne et le barème, puis tu copies le lien ; les notes arrivent dans l'espace professeur (l'espace de la classe, page « Dépannages »).</p>
      ${window.SIP_HORS_LIGNE || location.protocol === "file:" ? "" : `<p class="discret" id="sc-sansnet"><b>Sans internet</b> : sur un ordinateur qui a déjà ouvert cette page, l'atelier s'ouvre aussi sans réseau. Pour une salle sans internet, <a href="../telechargements/si-papara-ateliers-hors-ligne.zip" download>télécharge le dossier des deux ateliers</a> (schémas et 3D) : on le décompresse, puis on ouvre « OUVRIR-ICI ».</p>`}
      <h3 style="margin-top:14px">Lire les symboles</h3>
      <p class="discret">Les symboles suivent la norme <b>NF EN 60617</b> (le numéro de chaque symbole est noté dessous). Ce qui compte, c'est le petit signe à gauche du contact : il dit <b>qui l'actionne</b>.</p>
      <div class="sym-g">${SYMBOLES_AIDE.map(([t, p, nom, ref, o]) => `<figure>${SY.icone(t, p, o)}<figcaption>${esc(nom)}<small>${esc(ref)}</small></figcaption></figure>`).join("")}</div>
      <h3 style="margin-top:14px">Les repères</h3>
      <p class="discret"><b>Repérage</b> (barre d'outils) : comme sur un vrai folio, des colonnes numérotées en haut de la feuille, un numéro sur chaque fil (les fils reliés entre eux ont le même numéro ; L, N, +24, 0V, PE et L1, L2, L3 gardent leur nom) et, sous chaque bobine, ses contacts avec la colonne où ils sont (« 13-14 NO /4 » : le contact 13-14 est dans la colonne 4). Près de chaque contact, « /2 » : sa bobine est dans la colonne 2. <b>Fichier → Nomenclature et bornier</b> : la liste des appareils et le bornier X1, à copier, télécharger ou imprimer.</p>
      <p class="discret"><b>Fichier → Dossier, comme un pro</b> : le dossier électrique complet, à imprimer ou à enregistrer en PDF (A4 paysage) : la page de garde (projet, installation, classe, dessiné et vérifié par, les indices de révision), le sommaire, les folios du schéma (10 colonnes au plus par folio, coupés entre deux appareils, chacun dans son cadre avec son cartouche ; les renvois « 3.4 » = folio 3, colonne 4 ; une flèche là où un fil continue sur un autre folio), la nomenclature avec les références fabricant, le bornier X1 et les entrées et sorties de l'automate ; et, si tu as fait le calcul de l'installation, son schéma unifilaire et sa note de calcul. Ce qu'on écrit pour le cartouche est gardé avec le schéma.</p>
      <p class="discret"><b>Fichier → Calcul de l'installation</b> (une étape possible, pas obligatoire) : ton installation calculée comme dans un bureau d'études. L'alimentation (réseau public ou transformateur) et le régime de neutre ; pour chaque départ du tableau (les moteurs du schéma, du chauffage, de l'éclairage, un tableau divisionnaire et ses départs…), le courant d'emploi Ib, le calibre de la protection, le coefficient K, la section du câble et la chute de tension ; puis le courant de court-circuit et le pouvoir de coupure, la protection des personnes (TT : le différentiel ; TN et IT : la longueur maximale) et la sélectivité. Tout est pas à pas, avec les tableaux de la norme, le schéma unifilaire et la note de calcul. Trois exercices sont dans <b>Défis</b> ; le professeur peut donner son propre calcul en exercice (un lien).</p>
      <p class="discret">Une bobine et ses contacts portent le <b>même repère</b> (KM1) : c'est comme ça que la simulation sait quels contacts bougent quand KM1 est alimenté. Les numéros des bornes suivent les règles : 13-14 et 43-44 pour les contacts à fermeture, 21-22 et 31-32 pour les contacts à ouverture, 95-96 et 97-98 pour le relais thermique, 55-56 et 67-68 pour les contacts temporisés, A1-A2 pour les bobines.</p>`;
    ouvrirDialogue("d-aide");
    const bp = $("d-aide-c").querySelector('[data-aide="pid"]'); if (bp) bp.onclick = ouvrirAidePID;
    garder(CLE.aide, 1);
  }

  /* =====================================================================
     PALETTE, BARRE D'OUTILS, BULLES
     ===================================================================== */
  const PALETTE = [
    { cat: "alim", items: [{ type: "reseau", nom: "Réseau 3~" }, { type: "alim", p: { pot: "L" }, nom: "Phase L" }, { type: "alim", p: { pot: "N" }, nom: "Neutre N" }, { type: "alim", p: { pot: "+24" }, nom: "+24 V" }, { type: "alim", p: { pot: "0V" }, nom: "0 V" }, { type: "alim", p: { pot: "PE" }, nom: "Terre PE" }, { type: "transfo", nom: "Transfo" }, { type: "alim24", nom: "Alim. 24 V =" }, { type: "transfo3", nom: "Transfo de séparation" }, { type: "transfo3", p: { couplage: "Dyn11", u2: 230, kva: 2 }, nom: "Transfo Dyn11" }] },
    { cat: "prot", items: [{ type: "fusible", nom: "Fusible" }, { type: "sectionneur", nom: "Sectionneur" }, { type: "disjoncteur", p: { poles: 2 }, nom: "Disjoncteur 2P" }, { type: "disjoncteur", p: { poles: 3 }, nom: "Disjoncteur 3P" }, { type: "disj_moteur", nom: "Disj. moteur" }, { type: "thermique", nom: "Relais thermique" }, { type: "differentiel", p: { poles: 4 }, nom: "Différentiel" }, { type: "cpi", nom: "Contrôleur d'isolement" }, { type: "inter_sect", nom: "Inter. de proximité" }, { type: "disjoncteur", p: { poles: 4 }, nom: "Disjoncteur 4P" }, { type: "mn", nom: "Bobine MN" }, { type: "mesure", p: { poles: 4, neutre: "oui" }, nom: "Point de mesure" }] },
    { cat: "cmd", items: [{ type: "bp_no", nom: "BP marche" }, { type: "bp_nf", nom: "BP arrêt" }, { type: "arret_urgence", nom: "Arrêt d'urgence" }, { type: "selecteur", nom: "Sélecteur" }, { type: "commutateur", nom: "Commutateur" }, { type: "interrupteur", nom: "Interrupteur" }, { type: "fdc_no", nom: "Fin de course NO" }, { type: "fdc_nf", nom: "Fin de course NF" }, { type: "capteur", nom: "Capteur" }, { type: "capteur3", p: { type: "PNP" }, nom: "Capteur 3 fils PNP" }, { type: "capteur3", p: { type: "NPN" }, nom: "Capteur 3 fils NPN" }, { type: "transmetteur", nom: "Transmetteur 4-20 mA" }, { type: "sonde", nom: "Sonde PT100" }, { type: "pressostat", nom: "Pressostat" }, { type: "flotteur", nom: "Niveau (électrode)" }, { type: "thermostat", nom: "Thermostat" }, { type: "compteur", nom: "Compteur d'eau" }] },
    { cat: "rel", items: [{ type: "bobine", nom: "Bobine KM" }, { type: "poles", nom: "Pôles KM" }, { type: "contact_no", nom: "Contact NO" }, { type: "contact_nf", nom: "Contact NF" }, { type: "relais", nom: "Relais KA" }, { type: "tempo_travail", nom: "Tempo. travail" }, { type: "tempo_repos", nom: "Tempo. repos" }, { type: "contact_tno", nom: "Contact tempo. NO" }, { type: "contact_tnf", nom: "Contact tempo. NF" }, { type: "contact_th_nf", nom: "Thermique 95-96" }, { type: "contact_th_no", nom: "Thermique 97-98" }, { type: "module", nom: "Module de sécurité" }, { type: "ssr", nom: "Relais statique" }, { type: "telerupteur", nom: "Télérupteur" }, { type: "rm4", nom: "Relais de niveau" }] },
    { cat: "rec", items: [{ type: "voyant", p: { couleur: "vert" }, nom: "Voyant" }, { type: "electrovanne", nom: "Électrovanne" }, { type: "moteur", nom: "Moteur 3~" }, { type: "moteur6", nom: "Moteur 6 bornes" }, { type: "condensateurs", nom: "Condensateurs" }, { type: "frein", nom: "Frein (levage)" }, { type: "moteur2v", nom: "Moteur 2 vitesses" }, { type: "chauffage", nom: "Résistance chauffante" }, { type: "bruleur", nom: "Brûleur" }, { type: "avertisseur", nom: "Klaxon" }, { type: "luminaire", nom: "Luminaire" }, { type: "luminaire", p: { techno: "halogene", watts: 500 }, nom: "Lampe halogène" }, { type: "gradateur", nom: "Gradateur" }, { type: "gradateur", p: { commande: "0-10V" }, nom: "Gradateur 0-10 V" }, { type: "self", nom: "Self" }, { type: "self3", nom: "Self triphasée" }, { type: "condensateur", nom: "Condensateur" }, { type: "ventilateur", nom: "Ventilateur" }, { type: "prise", nom: "Prise 2P+T" }, { type: "baes", nom: "BAES" }, { type: "telecommande", nom: "Télécommande BAES" }, { type: "pompedos", nom: "Pompe doseuse" }] },
    { cat: "api", items: [{ type: "automate", nom: "Automate (API)" }, { type: "automate", p: { alim: "230" }, nom: "Automate 230 V" }, { type: "automate", p: { modele: "zelio" }, nom: "Module Zelio 12 E" }, { type: "automate", p: { modele: "tsx" }, nom: "TSX 37 (16 E, 12 S)" }, { type: "automate", p: { modele: "twido" }, nom: "Twido (12 E, 8 S)" }, { type: "teletrans", nom: "Télétransmetteur" }, { type: "variateur", nom: "Variateur" }, { type: "potentiometre", nom: "Potentiomètre" }, { type: "demarreur", nom: "Démarreur" }, { type: "regulateur", nom: "Régulateur PID" }, { type: "afficheur", nom: "Afficheur à seuils" }] },
    { cat: "po", items: [{ type: "chariot", nom: "Chariot sur rail" }, { type: "cuve", nom: "Cuve et pompe" }, { type: "tapis", nom: "Tapis et caisses" }, { type: "tri", nom: "Tapis de tri (vérin)" },
      { type: "barriere", nom: "Barrière levante" }, { type: "montecharge", nom: "Monte-charge" }, { type: "station", nom: "Station de pompage" }, { type: "surpresseur", nom: "Surpresseur" }, { type: "four", nom: "Four" }, { type: "chaudiere", nom: "Chaudière vapeur" }, { type: "injection", nom: "Injection de produit" }, { type: "silo", nom: "Silo à drêche" }, { type: "salle", nom: "Ciné 3S (salle de spectacle)" }, { type: "harmotris", nom: "Banc Harmotris" }, { type: "spbe", nom: "Station SPBE-C" }] },
    { cat: "sol", items: [{ type: "panneaux", nom: "Panneaux" }, { type: "sect_cc", nom: "Sectionneur continu" }, { type: "parafoudre", p: { poles: 2 }, nom: "Parafoudre" }, { type: "onduleur", nom: "Onduleur" },
      { type: "batterie", nom: "Batterie" }, { type: "irve", nom: "Borne de recharge" }] }
  ];
  const ITEMS = {};
  const couper = (t) => t.replace(/(Télé|Potentio|Conden|Transfor)(?=[a-zà-ÿ]{5})/g, "$1&shy;");   // un nom trop long pour sa case se coupe entre deux syllabes, avec un trait d'union
  function construirePalette() {
    let h = `<p class="pal-astuce">${DOIGT ? "Touche un symbole, puis touche la feuille à l'endroit où le poser." : "Choisis un symbole, puis clique sur la feuille. Tu peux aussi le glisser."}</p>`;
    PALETTE.forEach((c, ci) => {
      const cat = M.CATS.find((x) => x.id === c.cat);
      h += `<div class="pal-cat"><h3>${esc(cat.nom)}</h3><div class="pal-g">${c.items.map((it, i) => { const k = ci + "-" + i; ITEMS[k] = Object.assign({ k }, it); return `<button class="pal-i" type="button" data-k="${k}" title="${esc(M.TYPES[it.type].nom)}" aria-pressed="false">${SY.icone(it.type, it.p)}<span>${couper(esc(it.nom))}</span></button>`; }).join("")}</div></div>`;
    });
    $("sc-palette").innerHTML = h;
    for (const b of document.querySelectorAll(".pal-i")) {
      b.addEventListener("pointerdown", (e) => {
        if (sim) return;
        const it = Object.assign({}, ITEMS[b.dataset.k]); delete it.rot;
        if (e.pointerType !== "mouse") return;    // au doigt : un simple toucher choisit le symbole
        const sx = e.clientX, sy = e.clientY;
        let glisse = false;
        const bougeP = (ev) => {
          if (!glisse && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) { glisse = true; choisirOutil("placer", it); }
          if (glisse) { const r = svg.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { curseur = grilleDe(pointMonde(ev)); rendre(); } }
        };
        const fin = (ev) => {
          document.removeEventListener("pointermove", bougeP); document.removeEventListener("pointerup", fin);
          if (!glisse) return;
          const r = svg.getBoundingClientRect();
          if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) placer(it, grilleDe(pointMonde(ev)), false, ev.pointerType === "touch");
          b.dataset.glisse = "1"; setTimeout(() => delete b.dataset.glisse, 50);
        };
        document.addEventListener("pointermove", bougeP); document.addEventListener("pointerup", fin);
      });
      b.addEventListener("click", () => {
        if (sim || b.dataset.glisse) return;
        const it = Object.assign({}, ITEMS[b.dataset.k]);
        if (outil === "placer" && aPlacer && aPlacer.k === it.k) { choisirOutil("fleche"); return; }
        choisirOutil("placer", it); fermerPalette();
      });
    }
  }
  function fermerPalette() { document.body.classList.remove("pal-ouverte"); }
  $("sc-voile").addEventListener("click", fermerPalette);
  const ACTIONS = { palette: () => document.body.classList.toggle("pal-ouverte"), fichier: ouvrirFichier, exemples: ouvrirExemples, defis: ouvrirDefis, aide: ouvrirAide,
    tourner, supprimer, annuler, refaire, moins: () => zoomCentre(1 / 1.25), plus: () => zoomCentre(1.25), ajuster: () => ajusterVue(), simuler: basculerSim,
    chrono: () => { if (sim) CH.basculer(); }, folio: () => { if (FO) basculerFolio(); } };
  { const b = document.querySelector('#sc-barre [data-a="folio"]'); if (b) { b.setAttribute("aria-pressed", String(folio)); if (!FO) b.hidden = true; } }
  for (const b of document.querySelectorAll("#sc-barre [data-a]")) b.addEventListener("click", () => ACTIONS[b.dataset.a]());
  for (const b of document.querySelectorAll("#sc-barre [data-o]")) b.addEventListener("click", () => { choisirOutil(b.dataset.o); feuilleDAbord(); });
  function majBoutons() {
    const q = (a) => document.querySelector(`#sc-barre [data-a="${a}"]`);
    q("annuler").disabled = !!sim || hpos <= 0; q("refaire").disabled = !!sim || hpos >= histo.length - 1;
    q("tourner").disabled = !!sim || (!sel.size && outil !== "placer"); q("supprimer").disabled = !!sim || (!sel.size && !brouillon);
    for (const o of ["fil"]) document.querySelector(`#sc-barre [data-o="${o}"]`).disabled = !!sim;
    document.querySelector('#sc-barre [data-o="volt"]').disabled = !sim;
    { const p = document.querySelector('#sc-barre [data-o="pince"]'); if (p) p.disabled = !sim; }
    { const p = document.querySelector('#sc-barre [data-o="watt"]'); if (p) p.disabled = !sim; }
    { const p = document.querySelector('#sc-barre [data-o="ohm"]'); if (p) p.disabled = !sim; }
  }
  let tBulle = 0;
  function bulle(html, ms) {
    const z = $("sc-bulle"); clearTimeout(tBulle); document.body.classList.toggle("bulle", !!html);
    if (!html) { z.innerHTML = ""; return; }
    if (DOIGT) html = html.replace(/Clique (sur|pour)/g, (m, x) => (x === "sur" ? "Touche" : "Touche pour")).replace(/clique sur/g, "touche").replace(/ ou sur (?=ce|le|la)/g, " ou ").replace(/Double-clic :/g, "Deux touches rapides :");
    z.innerHTML = `<div class="sc-bulle">${html}</div>`; z.dataset.passe = ms ? "1" : "";
    if (ms) tBulle = setTimeout(() => bulle(""), ms);
  }
  $("sc-watt").addEventListener("toggle", (ev) => { if (watt && ev.target.matches && ev.target.matches("details.ha-cav")) watt.cav = ev.target.open; }, true);   // les cavaliers : le volet reste ouvert d'un affichage à l'autre
  $("sc-watt").addEventListener("click", (ev) => {   // garder une mesure en mémoire (le triangle en pointillés), pour comparer avant et après
    const bh = ev.target.closest("button[data-wh], button[data-wv], button[data-wc]");
    if (bh && watt && sim) {   // l'analyseur sur un point de mesure : le conducteur, le spectre de i ou de u, un cavalier
      if (bh.dataset.wh != null) watt.k = Number(bh.dataset.wh);
      else if (bh.dataset.wv) watt.v = bh.dataset.wv === "v";
      else { const pc = pieceParId(watt.piece); watt.cav = true; if (pc) { sim.action(pc.ref, "cavalier", Number(bh.dataset.wc)); majSim(true); } }
      majWatt(true); return;
    }
    const b = ev.target.closest("button[data-wt]"); if (!b || !watt) return;
    const pcW = pieceParId(watt.piece);
    if (pcW && pcW.type === "mesure") {   // on garde le conducteur choisi : THD, courant, et le courant du neutre
      const r = lireHarmo(), q = r && r.poles.filter((x) => !x.retour)[watt.k || 0];
      wattMemo = b.dataset.wt === "garder" && q ? { piece: watt.piece, r: { neutre: !!q.neutre, thdI: q.g.thdI, I: q.g.I, iN: r.iN } } : null; majWatt(true); return;
    }
    wattMemo = b.dataset.wt === "garder" ? { piece: watt.piece, r: lireWatt(true) } : null; majWatt(true);
  });
  $("sc-bulle").addEventListener("click", (ev) => { if (ev.target.closest("[data-lc-suite]")) { questionSuivante(); return; }
    const b = ev.target.closest("button[data-ms-v]"); if (b && svEtat && doc.type === "service") svJuger(b.dataset.msId, b.dataset.msV);
    else if (!ev.target.closest("button, a") && $("sc-bulle").dataset.passe) bulle("");   // un message de passage se ferme d'un clic (il ne reste pas devant le schéma)
  });
  function toast(t) { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function majVide() {
    const v = $("sc-vide"), vide = !schema.pieces.length && !schema.fils.length && !sim && outil !== "placer";
    if (vide && !v.innerHTML) {
      v.innerHTML = `<div><p><b>La feuille est vide.</b></p><p>Choisis un symbole dans la liste ${window.innerWidth <= 980 ? "(bouton <b>Symboles</b>)" : "à gauche"}, puis clique sur la feuille. Ou pars d'un schéma tout fait :</p><div class="rang" style="justify-content:center"><button class="btn" type="button" data-v="exemples">Exemples</button><button class="btn" type="button" data-v="defis">Défis</button><button class="btn sec" type="button" data-v="aide">Comment ça marche</button></div><p class="discret">${USINE ? `Pour programmer une machine en 3D, déjà câblée : <a href="usine.html">Usine 3D</a>. ` : ""}Pour une chaîne complète, du courant au mouvement : <a href="multiphysique.html">Modèle multiphysique</a>.</p></div>`;
      for (const b of v.querySelectorAll("[data-v]")) b.onclick = () => ACTIONS[b.dataset.v]();
    }
    v.hidden = !vide;
  }

  /* ---------- démarrage ---------- */
  garder("schemas:nbdefis", X.DEFIS.length);   // lu par le tableau de bord du site (assets/app.js) : « n / 15 défis réussis »
  garder("schemas:parcours", (X.PARCOURS || []).map((P) => [P.id, P.defis]));   // de même : les défis de chaque parcours (« Projets BTS » rangé sous U61 · U62)
  garder("schemas:nbdep", X.DEPANNAGES.length);
  construirePalette();
  if (session && session.nom) $("sc-qui").textContent = session.nom;
  if (session) setTimeout(() => { reprendreSuivi().then((n) => { if (n && doc.type === "defi" && !resultatDefi && !sim) majPanneau(); }); }, 1800);
  new ResizeObserver(() => appliquerVue()).observe(vueEl);
  function depart() {
    const h = location.hash.replace(/^#/, ""), m = /^(defi|exemple|depannage|lecture|service)=([\w-]+)$/.exec(h), mp = /^panne=([\w-]+)$/.exec(h), mc = /^complet=([\w-]+)$/.exec(h);
    const md = /^(defis|depannages)(?:=([\w-]+))?$/.exec(h);   // liens du tableau de bord : la liste des défis (ou un parcours), les dépannages
    if (md) { departSans(); setTimeout(() => { ouvrirDefis(); setTimeout(() => { const c = $("d-defis-c"), el = c && (md[1] === "depannages" ? c.querySelector('[data-section="depannages"]') : md[2] ? c.querySelector(`[data-parcours="${md[2]}"]`) : null); if (el) { el.style.scrollMarginTop = "78px"; el.scrollIntoView({ block: "start" }); } }, 120); }, 60); return; }   // sous l'en-tête collant de la fenêtre
    const mk = /^cables(?:=([\w-]+))?$/.exec(h);
    if (mk) { departSans(); setTimeout(() => ouvrirDimLien(mk[1]), 60); return; }
    const ms = /^solaire(?:=([\w-]+))?$/.exec(h);
    if (ms && SO) { departSans(); setTimeout(() => ouvrirSolaire(ms[1]), 60); return; }
    const mi = /^icc(?:=([\w-]+))?$/.exec(h);
    if (mi && PT) { departSans(); setTimeout(() => ouvrirIcc(mi[1]), 60); return; }
    if (h === "courbes" && CBK) { departSans(); setTimeout(() => ouvrirCourbes(), 60); return; }   // les courbes des disjoncteurs (4 décembre)
    if (mp) { ouvrirCodeProf(mp[1], true).then((ok) => { if (!ok) departSans(); }); return; }
    if (mc) { ouvrirCodeCplt(mc[1], true).then((ok) => { if (!ok) departSans(); }); return; }
    if (h === "ouvrir" && ouvrirRecu()) return;
    if (m && m[1] === "defi" && defiParId(m[2])) { ouvrirDefi(m[2]); return; }   // un lien donné en classe : au téléphone aussi, la consigne s'ouvre
    if (m && m[1] === "depannage" && depParId(m[2])) { ouvrirDepannage(m[2], true); return; }
    if (m && m[1] === "service" && SV && SV.casDe(m[2])) { ouvrirService(m[2], true); return; }
    if (m && m[1] === "lecture" && lectureParId(m[2])) { ouvrirLecture(m[2], true); return; }
    if (m && m[1] === "exemple" && X.EXEMPLES.some((e) => e.id === m[2])) { const ex = X.EXEMPLES.find((e) => e.id === m[2]); doc = { type: "libre", exemple: m[2] }; const garde = chargerSchema(ex.construire()); if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);   // le lien a servi : une page rechargée garde ce que l'élève a changé
      if (ex.ouvert || garde) setTimeout(() => bulle(`${esc(ex.ouvert || "")}${garde ? " Ton schéma d'avant est dans « Fichier », « Mes schémas »." : ""}`, 8000), 300); return; }
    const d = lireMien(CLE.dernier);
    if (d && d.type === "defi" && defiParId(d.defi)) { ouvrirDefi(d.defi, true); return; }
    if (d && d.type === "depannage" && depParId(d.dep)) { ouvrirDepannage(d.dep, true); return; }
    if (d && d.type === "service" && SV && SV.casDe(d.service)) { ouvrirService(d.service, true); return; }
    if (d && d.type === "lecture" && lectureParId(d.lecture)) { ouvrirLecture(d.lecture, true); return; }
    if (d && d.type === "defi" && /^cplt-/.test(d.defi)) { const c = lire(CLE.cpltCode(d.defi)); if (c) { ouvrirCodeCplt(c, true).then((ok) => { if (!ok) departSans(); }); return; } }
    if (d && d.type === "depannage" && /^prof-/.test(d.dep)) { const r = lire(CLE.dep(d.dep)) || lire("schemas:dep:local:" + d.dep); if (r && r.code) { ouvrirCodeProf(r.code, true).then((ok) => { if (!ok) departSans(); }); return; } }
    departSans();
  }
  function departSans() { retourLibre(); }
  window.addEventListener("hashchange", () => { if (location.hash === "#courbes" && CBK) { if (!$("d-courbes").open) ouvrirCourbes(); return; } const ms = /^#solaire(?:=([\w-]+))?$/.exec(location.hash); if (ms) { if (!$("d-solaire").open) ouvrirSolaire(ms[1]); return; } const mi = /^#icc(?:=([\w-]+))?$/.exec(location.hash); if (mi) { if (!$("d-icc").open) ouvrirIcc(mi[1]); return; } const mk = /^#cables(?:=([\w-]+))?$/.exec(location.hash); if (mk) { ouvrirDimLien(mk[1]); return; } const mp = /^#panne=([\w-]+)$/.exec(location.hash); if (mp) { if (!depProf || depProf.code !== mp[1]) ouvrirCodeProf(mp[1]); return; } const mc = /^#complet=([\w-]+)$/.exec(location.hash); if (mc) { if (!cpltProf || cpltProf.code !== mc[1]) ouvrirCodeCplt(mc[1]); return; } const m = /^#(defi|exemple|depannage|lecture|service)=([\w-]+)$/.exec(location.hash); if (m) { if (m[1] === "defi") ouvrirDefi(m[2]); else if (m[1] === "service") { if (doc.type !== "service" || doc.service !== m[2]) ouvrirService(m[2]); } else if (m[1] === "depannage") ouvrirDepannage(m[2]); else if (m[1] === "lecture") { if (doc.type !== "lecture" || doc.lecture !== m[2]) ouvrirLecture(m[2]); } else ouvrirExemple(m[2]); } });
  // la page se ferme ou se recharge en pleine saisie : la case en cours compte aussi. Rien de neuf : on n'écrit pas (un autre onglet a peut-être travaillé depuis)
  const avantDePartir = () => {
    const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) a.blur();
    if (!sim && !rienDeNeuf()) sauver();
  };
  window.addEventListener("beforeunload", avantDePartir); window.addEventListener("pagehide", avantDePartir);
  if (DOIGT) document.addEventListener("visibilitychange", () => { if (document.hidden) avantDePartir(); });   // au téléphone, une page quittée peut être fermée sans prévenir
  if (session) setTimeout(envoyerDefis, 2500);   // défis réussis avant de se connecter, ou hors ligne : ils partent maintenant
  depart();
  if (!DIRECT.arret) { setTimeout(() => planifierDirect(true), 1500); const dd = $("d-dim"); if (dd) dd.addEventListener("close", directMarquer); }
  requestAnimationFrame(() => { appliquerVue(); if (!schema.pieces.length) ajusterVue(); else ajusterVue(); });

  /* pour les essais automatiques et, plus tard, un automate branché sur la simulation */
  window.SchemasAtelier = {
    schema: () => schema, simulation: () => sim, etat: () => simE, vue: () => Object.assign({}, vue), choix: () => [...sel], outil: () => outil, doc: () => Object.assign({}, doc),
    versEcran: (gx, gy) => { const r = svg.getBoundingClientRect(); return [r.left + vue.x + gx * G * vue.z, r.top + vue.y + gy * G * vue.z]; },
    charger: (s) => chargerSchema(M.valider(s)), ouvrirExemple, ouvrirDefi, verifierDefi, simuler: basculerSim, dessiner, svgExport,
    analyseur: () => (watt ? { piece: watt.piece, lu: lireWatt(true), memoire: wattMemo ? wattMemo.r : null } : null),
    serviceForcer: (kW, defaut) => { if (doc.type !== "service" || !SV) return; svEtat = SV.nouveau(doc.service); svEtat.kW = kW; svEtat.defaut = defaut; svEtat.ir = SV.MOTEURS.find((m) => m.kW === kW).plage[0]; garderSv(); chargerSchema(SV.schema(svEtat)); relancerSim(); },
    ouvrirSolaire, solaire: () => (solEtat ? JSON.parse(JSON.stringify({ exo: solEtat.exo ? solEtat.exo.id : null, inst: solEtat.inst, echecs: solEtat.echecs || 0, fin: solEtat.fin || 0, verif: solEtat.verif || null, note: solEtat.exo && solEtat.fin ? SO.note(solEtat.echecs) : null })) : null),
    ouvrirIcc, icc: () => (iccEtat ? JSON.parse(JSON.stringify({ exo: iccEtat.exo ? iccEtat.exo.id : null, inst: iccEtat.inst, rep: iccEtat.rep || {}, essais: iccEtat.essais || {}, pts: iccEtat.pts || {}, ok: iccEtat.ok || {}, fin: iccEtat.fin || 0, note: iccEtat.exo ? PT.note(iccEtat) : null })) : null),
    ouvrirService, service: () => (svEtat ? JSON.parse(JSON.stringify(SV.garder(svEtat))) : null), megohm: () => megohm,
    ouvrirDepannage, ouvrirCodeProf, ouvrirLecture, lecture: () => (lecEtat ? JSON.parse(JSON.stringify(lecEtat)) : null), preparation: () => (prep ? JSON.parse(JSON.stringify(prep)) : null), lienPreparation: () => (prep && prep.panne ? lienPrep() : null),
    preparationC: () => (prepC ? { corrige: !!prepC.corrige, depart: !!prepC.depart, titre: prepC.titre, essai: essaiPrepC() && { etapes: essaiC.etapes.length, commandes: essaiC.commandes, observes: essaiC.observes, okC: essaiC.okC, okD: essaiC.okD } } : null),
    lienCompleter: () => (prepC && prepC.corrige && prepC.depart ? lienPrepC() : null), ouvrirCodeCplt, complet: () => (cpltProf ? cpltEtat(cpltProf.id) : null), depannage: () => (depEtat ? JSON.parse(JSON.stringify(depEtat)) : null), sondes: () => JSON.parse(JSON.stringify(sondes)), outilV: choisirOutil,
    ouvrirCables: (id) => ouvrirDim(id ? exoDim(id) : null), ouvrirCablesLien: ouvrirDimLien, ouvrirArmoire: (o) => ouvrirArmoire(o), ouvrirCourbes: (o) => ouvrirCourbes(o),
    directMaintenant: () => pousserDirect(), direct: () => ({ arret: DIRECT.arret, envoye: !!DIRECT.dernier, t: DIRECT.t, info: infoDirect() }),
    cables: () => (dimEtat ? JSON.parse(JSON.stringify({ exo: dimEtat.exo && dimEtat.exo.id, dim: dimEtat.dim, rep: dimEtat.rep, premier: dimEtat.premier, vu: dimEtat.vu, fin: dimEtat.fin, note: dimEtat.note, pts: dimEtat.pts, tot: dimEtat.tot, envoi: dimEtat.envoi })) : null),
    programmer: (ref) => ouvrirProgramme(schema.pieces.find((q) => q.type === "automate" && (!ref || q.ref === ref)))
  };
})();
