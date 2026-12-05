/* =====================================================================
   Schéma simu — L'ARMOIRE FINALE : implantation, vues et liste du matériel (4 décembre)
   Olivier : « Inspire-toi de comment fonctionnent Caneco et elec calc ; si tu peux, du logiciel de Legrand, où il y a
   carrément le visu de l'armoire finale avec tous les éléments du schéma et plus. »
   Comme XLPro4 Tableaux (Legrand), après la note de calcul (Caneco, elec calc) : la nomenclature (les appareils du schéma,
   choisis par armoire.js), le RANGEMENT (sur les rails, par fonction : arrivée et protections, départs et relais, automate
   et variateurs, bornier en bas ; l'élève peut déplacer un appareil d'une rangée à l'autre), l'ENVELOPPE (la plus petite
   qui contient tout avec 20 % de réserve, les appareils de la porte et la profondeur), la VISUALISATION (la porte, l'intérieur
   à l'échelle, le relief qu'on fait tourner, porte ouverte ou fermée) et la LISTE DU MATÉRIEL (appareils, enveloppe, rails,
   goulottes, bornes, presse-étoupes, ventilation, repérage) ; le tout entre dans le dossier.
   implanter(schéma, résultat d'armoire.js, hypothèses, ctx) → l'implantation, en mm ; svgPorte, svgInterieur, svgRelief,
   svgPlan, materiel. Les dimensions viennent des catalogues, arrondies : une implantation d'étude, pas un plan de fabrication.
   Aucun accès à la page : marche dans Node (essais).
   ===================================================================== */
(function (g) {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const M = node ? require("./modele.js") : g.SchemasModele;
  const FO = node ? (() => { try { return require("./folio.js"); } catch (e) { return null; } })() : null;
  const foJs = () => FO || g.SchemasFolio || null;
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const n2 = (x) => Math.round(x * 100) / 100;
  const fr = (x, d) => String(Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).replace(".", ",");
  const nat = (a, b) => String(a).localeCompare(String(b), "fr", { numeric: true, sensitivity: "base" });

  /* ---------- les dimensions (mm : largeur, hauteur, profondeur), d'après les catalogues, arrondies ---------- */
  const KMD = { LXD1: [45, 77, 86], LXD3: [55, 85, 98], LX1D6: [85, 127, 130] };    // contacteurs TeSys D, selon la taille
  const LRDD = { LXD1: [45, 66, 70], LXD3: [55, 70, 95], LX1D6: [85, 95, 110] };   // relais thermiques montés dessous
  const FUSD = { "10×38": [17.5, 81, 58], "14×51": [27, 106, 70], "22×58": [36, 126, 85] };   // porte-fusibles, par pôle
  const TRD = [[40, 78, 85, 95], [63, 95, 101, 113], [100, 94, 94, 113], [160, 100, 110, 120], [250, 106, 123, 115], [400, 125, 140, 125], [630, 150, 160, 130], [1000, 180, 180, 150], [1600, 200, 200, 170]];
  // enveloppes métalliques courantes (H × L × P, mm) : coffrets muraux, puis armoires au sol
  const ENVELOPPES = [[300, 250, 150], [300, 300, 150], [400, 300, 200], [400, 400, 200], [500, 400, 200], [500, 500, 200], [600, 400, 200], [600, 600, 250], [700, 500, 250],
    [800, 600, 250], [800, 600, 300], [1000, 800, 300], [1200, 800, 300], [1800, 600, 400], [1800, 800, 400], [2000, 800, 500], [2000, 1200, 500]];
  const G_LARG = 40, G_PROF = 60, MARGE = 20, JEU = 15, ECART = 4, PAS_BORNE = 70;   // goulottes 40 × 60, marge de la plaque, jeu au-dessus et au-dessous des appareils
  const COUL = { vert: "#2fb344", rouge: "#e03131", orange: "#fd7e14", jaune: "#fcc419", blanc: "#f1f3f5", bleu: "#228be6", noir: "#212529", gris: "#868e96" };

  /* ---------- les éléments : ce qui va sur la plaque, sur la porte, et dehors ---------- */
  const famKM = (ref) => { const m = /^LC1D(\d+)/.exec(ref || ""); const n = m ? +m[1] : 9; return n <= 38 ? "LXD1" : n <= 65 ? "LXD3" : "LX1D6"; };
  const tailleDe = (txt, cal) => { const m = /(10×38|14×51|22×58)/.exec(txt || ""); return m ? m[1] : cal <= 25 ? "10×38" : cal <= 50 ? "14×51" : "22×58"; };
  const TERRAIN = /^(moteur|moteur6|moteur2v|chauffage|electrovanne|frein|capteur|capteur3|fdc_no|fdc_nf|pressostat|flotteur|thermostat|sonde|transmetteur|compteur|luminaire|prise|baes|irve|panneaux|batterie|onduleur|ventilateur|pompedos|bruleur|avertisseur|self)$/;
  const PORTE = /^(bp_no|bp_nf|arret_urgence|selecteur|interrupteur|commutateur|voyant|potentiometre|afficheur|regulateur|gradateur)$/;
  function elements(s, res) {
    const P = (pc) => M.parametres(pc), refs = res.refs || {}, pertes = res.pertes || {}, sous = res.sous || {};
    const parRef = new Map(); for (const pc of s.pieces) if (pc.ref) { if (!parRef.has(pc.ref)) parRef.set(pc.ref, []); parRef.get(pc.ref).push(pc); }
    const W = (L) => n2(L.reduce((t, pc) => t + (pertes[pc.id] || 0), 0));
    const dedans = [], porte = [], dehors = [], vus = new Set(), sousF = new Set(Object.values(sous));
    // un tableau d'installation (éclairage, prises, sans machine) : les boutons et les interrupteurs sont dans les pièces, le voyant est modulaire
    const domestique = s.pieces.some((x) => /^(luminaire|prise|baes|irve|telecommande)$/.test(x.type)) && !s.pieces.some((x) => /^(bobine|relais|tempo_travail|tempo_repos|automate|variateur|demarreur|moteur|moteur6|moteur2v)$/.test(x.type));
    const item = (o) => dedans.push(Object.assign({ fam: 2, lignes: [] }, o));
    for (const pc of s.pieces) {
      const p = P(pc), T = pc.type, ref = pc.ref || "", cle = ref || T + ":" + pc.id;
      if (vus.has(cle)) continue;
      if (T === "poles" || T === "bobine") {
        vus.add(cle);
        const L = parRef.get(ref) || [pc], km = refs[ref] || "LC1D09", f = famKM(km), d = KMD[f];
        const fRef = sous[ref], fPc = fRef ? (parRef.get(fRef) || []).find((x) => x.type === "thermique") : null;
        const bob = L.find((x) => x.type === "bobine");
        if (fPc) { vus.add(fRef); const l = LRDD[f]; item({ cle, type: "km", refs: [ref, fRef], ids: L.concat([fPc]).map((x) => x.id), w: d[0], h: d[1] + l[1], d: Math.max(d[2], l[2]), hKM: d[1], nom: "contacteur et relais thermique", modele: km, lrd: refs[fRef] || "LRD", reglage: P(fPc).cal, tension: bob ? P(bob).tension : "", pertes: W(L.concat([fPc])) }); }
        else item({ cle, type: "km", refs: [ref], ids: L.map((x) => x.id), w: d[0], h: d[1], d: d[2], hKM: d[1], nom: "contacteur", modele: km, tension: bob ? P(bob).tension : "", pertes: W(L) });
        continue;
      }
      if (T === "thermique") { if (sousF.has(ref)) continue; vus.add(cle); item({ cle, type: "lrd", refs: [ref], ids: [pc.id], w: 45, h: 66 + 20, d: 75, nom: "relais thermique (sur socle)", modele: refs[ref] || "LRD", reglage: p.cal, pertes: W([pc]) }); continue; }
      if (/^(relais|tempo_travail|tempo_repos)$/.test(T)) {
        vus.add(cle); const L = (parRef.get(ref) || [pc]).filter((x) => /^(relais|tempo_travail|tempo_repos)$/.test(x.type));
        const tempo = L.some((x) => x.type !== "relais");
        item(tempo ? { cle, type: "tempo", refs: [ref], ids: L.map((x) => x.id), w: 22.5, h: 90, d: 64, nom: "relais temporisé", tension: p.tension, pertes: W(L) }
          : { cle, type: "rel", refs: [ref], ids: L.map((x) => x.id), w: 45, h: 77, d: 86, nom: "relais auxiliaire", modele: "CAD", tension: p.tension, pertes: W(L) });
        continue;
      }
      if (T === "telerupteur") { vus.add(cle); item({ cle, type: "tele", refs: [ref], ids: [pc.id], w: 18, h: 85, d: 70, nom: "télérupteur", pertes: W([pc]) }); continue; }
      if (T === "disj_moteur") { vus.add(cle); const gv3 = /^GV3/.test(refs[ref] || ""); item({ cle, type: "gv", fam: 1, refs: [ref], ids: [pc.id], w: gv3 ? 55 : 45, h: gv3 ? 120 : 89, d: gv3 ? 100 : 78, nom: "disjoncteur-moteur", modele: refs[ref] || "GV2ME", reglage: p.cal, pertes: W([pc]) }); continue; }
      if (T === "sectionneur") {
        vus.add(cle); const t = tailleDe(refs[ref], Number(p.cal) || 10), dd = FUSD[t];
        item({ cle, type: "fus", fam: 1, refs: [ref], ids: [pc.id], poles: 3, w: 3 * dd[0], h: dd[1], d: dd[2], nom: "sectionneur porte-fusibles", taille: t, cal: p.cal, pertes: W([pc]) }); continue;
      }
      if (T === "fusible") { vus.add(cle); const t = tailleDe("", Number(p.cal) || 2), dd = FUSD[t]; item({ cle, type: "fus", fam: 1, refs: [ref], ids: [pc.id], poles: 1, w: dd[0], h: dd[1], d: dd[2], nom: "porte-fusible", taille: t, cal: p.cal, pertes: W([pc]) }); continue; }
      if (T === "disjoncteur" || T === "differentiel") {
        vus.add(cle); const n = Math.max(T === "differentiel" ? 2 : 1, Math.min(4, p.poles | 0) || 2), L = parRef.get(ref) || [pc];
        item({ cle, type: T === "differentiel" ? "ddr" : "disj", fam: 1, refs: [ref], ids: L.map((x) => x.id), poles: n, w: 18 * n, h: 85, d: 70, nom: T === "differentiel" ? "interrupteur différentiel" : "disjoncteur", cal: p.cal, idn: p.idn, mn: L.some((x) => x.type === "mn"), pertes: W(L) }); continue;
      }
      if (T === "inter_sect") {
        vus.add(cle);
        if (res.teteId === pc.id || res.tete === ref) item({ cle, type: "inter", fam: 1, refs: [ref], ids: [pc.id], w: 90, h: 85, d: 80, nom: "interrupteur-sectionneur (poignée sur la porte)", poles: +p.poles === 4 ? 4 : 3, pertes: W([pc]) });
        else dehors.push({ ref, nom: "interrupteur-sectionneur de proximité (près du moteur)" });
        continue;
      }
      if (T === "transfo") { vus.add(cle); const tr = (res.transfos || []).find((x) => x.ref === ref), Pn = (tr && tr.Pn) || 100, dd = TRD.find((q) => q[0] >= Pn) || TRD[TRD.length - 1]; item({ cle, type: "transfo", fam: 1, refs: [ref], ids: [pc.id], w: dd[1], h: dd[2], d: dd[3], nom: "transformateur de commande", Pn, prim: p.prim, sec: p.sec, pertes: W([pc]) }); continue; }
      if (T === "transfo3") { vus.add(cle); const kva = Number(p.kva) || 3; item({ cle, type: "tr3", fam: 3, refs: [ref], ids: [pc.id], w: kva <= 4 ? 180 : 260, h: kva <= 4 ? 200 : 280, d: kva <= 4 ? 160 : 220, nom: "transformateur triphasé", kva, pertes: W([pc]) }); continue; }
      if (T === "alim24") { vus.add(cle); item({ cle, type: "alim", fam: 1, refs: [ref], ids: [pc.id], w: 54, h: 90, d: 58, nom: "alimentation 24 V continu", pertes: W([pc]) }); continue; }
      if (T === "automate") {
        vus.add(cle); const m = p.modele, z = m === "zelio", t = m === "tsx", tw = m === "twido";
        item({ cle, type: "api", fam: 3, refs: [ref], ids: [pc.id], w: z ? 125 : t ? 150 : tw ? 80 : 110, h: t ? 125 : 90, d: z ? 60 : 70, nom: z ? "module logique" : "automate programmable", modele: z ? "Zelio" : tw ? "Twido" : t ? "TSX" : "M221", pertes: W([pc]) }); continue;
      }
      if (T === "variateur" || T === "demarreur") {
        vus.add(cle); const kw = (res.chaines || []).filter((c) => c.app.some((a) => a.id === pc.id)).reduce((m, c) => Math.max(m, c.P || 0), 0) || 2.2, va = T === "variateur";
        const dd = va ? (kw <= 4 ? [90, 185, 160] : kw <= 15 ? [130, 230, 190] : [180, 330, 220]) : (kw <= 15 ? [45, 125, 130] : [130, 265, 200]);
        item({ cle, type: va ? "var" : "ats", fam: 3, refs: [ref], ids: [pc.id], w: dd[0], h: dd[1], d: dd[2], nom: va ? "variateur de vitesse" : "démarreur progressif", kw, pertes: W([pc]) }); continue;
      }
      if (T === "module") { vus.add(cle); item({ cle, type: "module", refs: [ref], ids: [pc.id], w: 22.5, h: 99, d: 114, nom: "module de sécurité", pertes: W([pc]) }); continue; }
      if (T === "rm4") { vus.add(cle); item({ cle, type: "gen", couleur: "#495057", etiquette: "NIVEAU", refs: [ref], ids: [pc.id], w: 22.5, h: 78, d: 100, nom: "relais de contrôle de niveau", pertes: W([pc]) }); continue; }
      if (T === "cpi") { vus.add(cle); item({ cle, type: "gen", fam: 1, couleur: "#495057", etiquette: "CPI", refs: [ref], ids: [pc.id], w: 45, h: 90, d: 70, nom: "contrôleur permanent d'isolement", pertes: W([pc]) }); continue; }
      if (T === "ssr") { vus.add(cle); item({ cle, type: "ssr", refs: [ref], ids: [pc.id], w: 45, h: 90, d: 100, nom: "relais statique sur radiateur", pertes: W([pc]) }); continue; }
      if (T === "teletrans") { vus.add(cle); item({ cle, type: "gen", fam: 3, couleur: "#343a40", etiquette: "GSM", refs: [ref], ids: [pc.id], w: 72, h: 90, d: 60, nom: "télétransmetteur d'alarmes", pertes: W([pc]) }); continue; }
      if (T === "self3") { vus.add(cle); item({ cle, type: "gen", fam: 3, couleur: "#5c3d2e", etiquette: "SELF", refs: [ref], ids: [pc.id], w: 120, h: 110, d: 100, nom: "inductance de ligne", pertes: W([pc]) }); continue; }
      if (T === "condensateurs") { vus.add(cle); item({ cle, type: "gen", fam: 3, couleur: "#1c7ed6", etiquette: "kvar", refs: [ref], ids: [pc.id], w: 120, h: 180, d: 120, nom: "batterie de condensateurs", pertes: W([pc]) }); continue; }
      if (T === "mesure") { vus.add(cle); item({ cle, type: "gen", fam: 1, couleur: "#adb5bd", etiquette: "MES.", refs: [ref], ids: [pc.id], w: 8 * Math.max(1, Math.min(4, p.poles | 0)), h: 60, d: 50, nom: "bornes de mesure", pertes: 0 }); continue; }
      if (T === "mn") continue;   // la bobine à manque de tension va dans son disjoncteur
      if (PORTE.test(T)) {
        if (T === "commutateur" && vus.has(cle)) continue;
        vus.add(cle);
        if (domestique && T === "voyant") { item({ cle, type: "voymod", refs: [ref], ids: [pc.id], w: 18, h: 85, d: 70, nom: "voyant modulaire", lentille: p.couleur || "vert", pertes: W([pc]) }); continue; }
        if (domestique) { if (ref) dehors.push({ ref, nom: (M.TYPES[T] && M.TYPES[T].court) || T }); continue; }
        porte.push({ cle, type: T, ref, ids: (T === "commutateur" ? parRef.get(ref) || [pc] : [pc]).map((x) => x.id), nom: String(p.nom || "").trim(), couleur: p.couleur || "", positions: T === "commutateur" ? M.positions(pc) : null, pertes: W([pc]) });
        continue;
      }
      if (TERRAIN.test(T) && ref) { vus.add(cle); dehors.push({ ref, nom: (M.TYPES[T] && M.TYPES[T].court) || T }); }
    }
    // le rang par défaut : 1 arrivée et protections, 2 départs et relais, 3 automate et gros appareils ; l'arrivée d'abord
    for (const it of dedans) if (it.refs.indexOf(res.tete) >= 0) { it.fam = 1; it.tete = true; }
    const rangFam = (it) => (it.tete ? 0 : { fus: 2, gv: 3, disj: 1, ddr: 1, inter: 0, gen: 5, transfo: 6, alim: 7 }[it.type] || 4);
    dedans.sort((a, z) => a.fam - z.fam || rangFam(a) - rangFam(z) || nat(a.cle, z.cle));
    return { dedans, porte, dehors };
  }

  /* ---------- le bornier : les bornes du bornier X1 de folio.js, à la taille de leurs conducteurs ---------- */
  const largeurBorne = (S) => (S <= 2.5 ? 5.2 : S <= 4 ? 6.2 : S <= 6 ? 8.2 : S <= 10 ? 10.2 : S <= 16 ? 12.2 : 16);
  function bornes(s, res, net) {
    const fo = foJs(); let L = [];
    try { if (fo) L = fo.analyser(s, net || M.netlist(s)).bornier; } catch (e) { L = []; }
    const S = new Map((res.departs || []).map((d) => [d.ref, d.S || 1.5]));
    return L.map((b) => {
      const m = /^([^:]+):(.*)$/.exec(b.terrain || ""), app = m ? m[1] : "", bo = m ? m[2] : "", puis = S.has(app);
      const sec = puis ? S.get(app) : 2.5, pe = b.fil === "PE" || bo === "PE", n = /^(N|0V|0)$/.test(String(b.fil)) || bo === "N";
      return { n: b.borne, fil: b.fil, terrain: b.terrain, armoire: b.armoire, S: puis || pe ? sec : 2.5, w: largeurBorne(puis || pe ? sec : 2.5), couleur: pe ? "pe" : n ? "n" : "gris", puissance: puis };
    });
  }

  /* ---------- la porte : afficheurs, voyants, boutons, sélecteurs ; l'arrêt d'urgence en haut à droite ; la poignée ---------- */
  const PASP = 50;
  const libelleDe = (it) => {
    if (it.nom) return it.nom;
    if (it.type === "arret_urgence") return "ARRÊT D'URGENCE";
    if (it.type === "bp_nf") return "ARRÊT";
    if (it.type === "bp_no") return "MARCHE";
    if (it.type === "voyant") return it.couleur ? it.couleur.toUpperCase() : "";
    if (it.type === "commutateur" && it.positions) return it.positions.join(" / ");
    return "";
  };
  // poignee : { ref, cx, cy } la poignée du sectionneur de tête, juste devant lui (son axe traverse la porte)
  function porteDe(E, items, poignee) {
    const H = E[0], L = E[1], b = 25, xL = b + 5, xR = L - 30, haut = b + 55, bas = H - b - 5, place = [], occ = [];
    const libre = (r) => r.x >= xL - 1e-9 && r.x + r.w <= xR + 1e-9 && r.y >= haut - 1e-9 && r.y + r.h <= bas + 1e-9 && occ.every((o) => r.x + r.w <= o.x + 1e-9 || o.x + o.w <= r.x + 1e-9 || r.y + r.h <= o.y + 1e-9 || o.y + o.h <= r.y + 1e-9);
    const out = { items: place, ok: true, plaque: { x: b + 5, y: H - b - 48, w: Math.min(110, L - 2 * b - 10), h: 44 } };
    occ.push({ x: out.plaque.x - 5, y: out.plaque.y - 6, w: out.plaque.w + 10, h: out.plaque.h + 11 });
    if (poignee) {
      const x = Math.max(12, Math.min(L - 12 - 70, poignee.cx - 35)), y = Math.max(12, Math.min(H - 12 - 84, poignee.cy - 35));
      out.poignee = { x: n2(x), y: n2(y), w: 70, h: 70, ref: poignee.ref, au: !!poignee.au };
      occ.push({ x: x - 8, y: y - 8, w: 86, h: 96 });
    }
    // le triangle « danger électrique » en haut au milieu (à gauche de la poignée si elle est là) ; la serrure à droite, au milieu
    let dx = L / 2 - 20; const P0 = out.poignee;
    if (P0 && dx + 40 > P0.x - 8 && dx < P0.x + 78 && P0.y < b + 60) dx = Math.max(b + 5, P0.x - 60);
    out.danger = { x: n2(dx), y: b + 8, c: 40 };
    let yl = H / 2; if (P0 && yl > P0.y - 15 && yl < P0.y + 100) yl = P0.y + 110 <= H - b - 20 ? P0.y + 110 : Math.max(b + 20, P0.y - 25);
    out.serrure = { x: L - 18, y: n2(yl) };
    occ.push({ x: L - 32, y: yl - 14, w: 30, h: 28 });
    const poser = (it, w, h, x0, y0) => { const r = { x: n2(x0), y: n2(y0), w, h }; if (!libre(r)) return false; occ.push(r); place.push(Object.assign({}, it, r, { lib: libelleDe(it) })); return true; };
    // l'arrêt d'urgence : en haut à droite si possible (visible, à portée de main)
    const au = items.filter((x) => x.type === "arret_urgence"), reste = items.filter((x) => x.type !== "arret_urgence");
    const flux = { x: xL, y: haut, h: 0 };
    const suivant = (it, w, h) => {
      for (let k = 0; k < 2000; k++) {
        if (flux.x + w > xR + 1e-9) { flux.x = xL; flux.y += flux.h || 10; flux.h = 0; }
        if (flux.y + h > bas + 1e-9) return false;
        if (poser(it, w, h, flux.x, flux.y)) { flux.x += w; flux.h = Math.max(flux.h, h); return true; }
        flux.x += 10;
      }
      return false;
    };
    for (const it of au) {
      let fait = false;
      for (let y = haut; !fait && y + 105 <= bas; y += 15) fait = poser(it, 80, 105, xR - 80, y);
      if (!fait && !suivant(it, 80, 105)) out.ok = false;
    }
    const cat = (t) => (t === "afficheur" || t === "regulateur" ? 0 : t === "voyant" ? 1 : /^bp_/.test(t) ? 2 : 3);
    for (const c of [0, 1, 2, 3]) {
      const gr = reste.filter((x) => cat(x.type) === c).sort((a, z) => nat(a.ref, z.ref));
      if (!gr.length) continue;
      if (flux.x > xL) { flux.x = xL; flux.y += flux.h + 5; flux.h = 0; }   // chaque famille sur une nouvelle ligne
      for (const it of gr) {
        const w = it.type === "afficheur" ? 106 : it.type === "regulateur" ? 58 : it.type === "commutateur" ? 60 : PASP, h = it.type === "afficheur" || it.type === "regulateur" ? 80 : 75;
        if (!suivant(it, w, h)) out.ok = false;
      }
    }
    return out;
  }

  /* ---------- l'implantation : l'enveloppe la plus petite qui contient tout ---------- */
  // mode « fam » : une rangée (ou plus) par fonction ; « flux » : les appareils à la suite, dans le même ordre, pour les petites armoires
  function essayer(E, el, rangement, B, porteIt, poignee, mode) {
    const [H, L, Pf] = E, gv = L >= 500 ? G_LARG : 0;
    const plaque = { x: MARGE, y: MARGE, w: L - 2 * MARGE, h: H - 2 * MARGE };
    const x0 = plaque.x + gv + 10, U = plaque.w - 2 * gv - 20, lw = (it) => it.w + ECART;
    let rows;
    if (rangement) rows = rangement.map((r) => r.slice());
    else {
      rows = [];
      for (const fam of mode === "flux" ? [0] : [1, 2, 3]) {
        let cur = [], w = 0;
        for (const it of el.filter((i) => !fam || i.fam === fam)) { if (cur.length && w + lw(it) > 0.8 * U) { rows.push(cur); cur = []; w = 0; } cur.push(it); w += lw(it); }
        if (cur.length) rows.push(cur);
      }
    }
    const R = [], goulottes = [];
    let y = plaque.y;
    goulottes.push({ x: plaque.x + gv, y, w: plaque.w - 2 * gv, h: G_LARG }); y += G_LARG;
    for (const r of rows) {
      const hm = Math.max(30, ...r.map((i) => i.h)), h = hm + 2 * JEU;
      let x = x0;
      const its = r.map((it) => { const o = Object.assign({}, it, { x: n2(x), y: n2(y + JEU + (hm - it.h) / 2) }); x += lw(it); return o; });
      // l'appareil de tête (sa poignée traverse la porte) : au bout de sa rangée, à droite, du côté de la serrure (sauf rangement à la main)
      const kt = its.findIndex((o) => o.tete);
      if (kt >= 0 && !rangement && kt === 0 && its.length > 1) {
        const t = its.splice(kt, 1)[0]; let xx = x0; for (const o of its) { o.x = n2(xx); xx += lw(o); } t.x = n2(Math.max(xx, x0 + U - t.w - 10)); its.push(t);
      }
      const larg = r.reduce((t, i) => t + lw(i), 0);
      R.push({ y: n2(y), h, axe: n2(y + h / 2), items: its, larg: n2(larg), plein: larg > U + 1e-9, taux: larg / U });
      y += h;
      goulottes.push({ x: plaque.x + gv, y, w: plaque.w - 2 * gv, h: G_LARG }); y += G_LARG;
    }
    // le bornier : sur un ou plusieurs rails, au-dessus de la goulotte du bas
    const larB = B.reduce((t, b) => t + b.w, 0) + (B.length ? 2 * 9 + 4 : 0), nB = B.length ? Math.max(1, Math.ceil(larB / U)) : 0, RB = [];
    let k = 0;
    for (let j = 0; j < nB; j++) {
      const ligne = []; let x = x0 + 9, lim = x0 + U - 9;
      while (k < B.length && x + B[k].w <= lim + 1e-9) { ligne.push(Object.assign({}, B[k], { x: n2(x) })); x += B[k].w; k++; }
      if (!ligne.length && k < B.length) { ligne.push(Object.assign({}, B[k], { x: n2(x) })); k++; }
      RB.push({ y: n2(y), h: PAS_BORNE, axe: n2(y + PAS_BORNE / 2), bornes: ligne });
      y += PAS_BORNE;
    }
    if (nB) { goulottes.push({ x: plaque.x + gv, y, w: plaque.w - 2 * gv, h: G_LARG }); y += G_LARG; }
    if (gv) { goulottes.push({ x: plaque.x, y: plaque.y, w: gv, h: plaque.h, v: true }); goulottes.push({ x: plaque.x + plaque.w - gv, y: plaque.y, w: gv, h: plaque.h, v: true }); }
    const hBesoin = y - plaque.y, pe = { x: n2(plaque.x + gv + 10), y: n2(Math.min(plaque.y + plaque.h - 26, y + 6)), w: 110, h: 18 };
    const dmax = Math.max(0, ...el.map((i) => i.d)), besoinP = 25 + dmax + (porteIt.length ? 45 : 0) + 10;
    const tete = poignee ? R.flatMap((r) => r.items).find((o) => o.tete) : null;
    const porte = porteDe(E, porteIt, tete ? { ref: poignee.ref, au: poignee.au, cx: tete.x + tete.w / 2, cy: tete.y + tete.h / 2 } : poignee ? { ref: poignee.ref, cx: L - 70, cy: H / 2 } : null);
    const larg = R.reduce((t, r) => t + r.larg, 0), dispo = R.length * U;
    const okRangs = R.every((r) => !r.plein), okH = hBesoin <= plaque.h + 1e-9, okP = Pf >= besoinP - 1e-9;
    return { env: { h: H, l: L, p: Pf }, plaque, x0, U, rangees: R, bornier: RB, goulottes, pe, porte, hBesoin, besoinP, dmax, larg, taux: dispo ? larg / dispo : 0,
      okRangs, okH, okP, ok: okRangs && okH && okP && porte.ok };
  }

  function implanter(s, res, hyp, ctx) {
    ctx = ctx || {}; hyp = hyp || {};
    const el = elements(s, res), B = bornes(s, res, ctx.net);
    // le rangement de l'élève (des rangées de clés) : les appareils nouveaux vont sur une rangée de plus
    let rangement = null;
    if (Array.isArray(hyp.rangement) && hyp.rangement.length) {
      const parCle = new Map(el.dedans.map((it) => [it.cle, it])), vus = new Set();
      rangement = hyp.rangement.map((r) => (Array.isArray(r) ? r : []).map((c) => parCle.get(c)).filter((it) => it && !vus.has(it.cle) && vus.add(it.cle)));
      const neufs = el.dedans.filter((it) => !vus.has(it.cle)); if (neufs.length) rangement.push(neufs);
      rangement = rangement.filter((r) => r.length);
      if (!rangement.length) rangement = null;
    }
    const tete = el.dedans.find((it) => it.tete), poignee = tete && /^(inter|fus)$/.test(tete.type) ? { ref: tete.refs[0], au: false } : null;
    let lay;
    if (hyp.env) lay = essayer([hyp.env.h, hyp.env.l, hyp.env.p], el.dedans, rangement, B, el.porte, poignee);
    else {
      const cand = ENVELOPPES.slice().sort((a, z) => a[0] * a[1] - z[0] * z[1] || a[2] - z[2]);
      for (const E of cand) {
        let t = essayer(E, el.dedans, rangement, B, el.porte, poignee, "fam");
        if (!t.ok && !rangement) { const t2 = essayer(E, el.dedans, null, B, el.porte, poignee, "flux"); if (t2.ok) t = t2; }
        if (t.ok) { lay = t; break; }
      }
      if (!lay) lay = essayer(ENVELOPPES[ENVELOPPES.length - 1], el.dedans, rangement, B, el.porte, poignee);
      lay.propose = true;
    }
    lay.manuel = !!rangement;
    lay.dehors = el.dehors;
    lay.sol = lay.env.h >= 1600;
    lay.genre = lay.sol ? "armoire au sol" : "coffret mural";
    lay.P = n2(1.1 * (el.dedans.reduce((t, i) => t + (i.pertes || 0), 0) + el.porte.reduce((t, i) => t + (i.pertes || 0), 0)));
    // les hauteurs au-dessus du sol (m)
    const bas = Number.isFinite(hyp.hbas) ? hyp.hbas : lay.sol ? 0.1 : Math.max(0.3, Math.round((1.3 - lay.env.h / 2000) * 10) / 10);
    const Hm = lay.env.h / 1000, z = (ymm) => n2(bas + (lay.env.h - ymm) / 1000);   // une hauteur prise depuis le haut de l'enveloppe
    const rs = lay.rangees, rb = lay.bornier;
    const appHaut = rs.length ? z(Math.min(...rs.map((r) => r.y))) : null, appBas = rs.length ? z(Math.max(...rs.map((r) => r.y + r.h))) : null;
    const bornesBas = rb.length ? z(rb[rb.length - 1].y + rb[rb.length - 1].h) : null;
    const cmd = lay.porte.items.filter((i) => /^(bp_|arret|selecteur|interrupteur|commutateur|potentiometre)/.test(i.type));
    const cmdBas = cmd.length ? z(Math.max(...cmd.map((i) => i.y + i.h))) : null, cmdHaut = cmd.length ? z(Math.min(...cmd.map((i) => i.y))) : null;
    const po = lay.porte.poignee, poH = po ? z(po.y + po.h / 2) : null;
    lay.hauteurs = { bas, haut: n2(bas + Hm), appHaut, appBas, bornesBas, cmdBas, cmdHaut, poignee: poH,
      okApp: !rs.length || (appBas >= 0.4 - 1e-9 && appHaut <= 2 + 1e-9), okBornes: bornesBas == null || bornesBas >= 0.2 - 1e-9, okCmd: cmdBas == null || cmdBas >= 0.6 - 1e-9, okPoignee: poH == null || (poH >= 0.6 - 1e-9 && poH <= 1.9 + 1e-9) };
    return lay;
  }

  /* ---------- les dessins : chaque appareil vu de face, dans son repère (0, 0 en haut à gauche, en mm) ---------- */
  const txt = (x, y, t, fs, o) => { o = o || {}; return `<text x="${n2(x)}" y="${n2(y)}" font-size="${fs}" text-anchor="${o.a || "middle"}"${o.b ? ' font-weight="700"' : ""} fill="${o.c || "#212529"}" font-family="Arial,Helvetica,sans-serif">${esc(t)}</text>`; };
  const rect = (x, y, w, h, f, o) => { o = o || {}; return `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${f}"${o.r ? ` rx="${o.r}"` : ""}${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 0.6}"` : ""}/>`; };
  const cercle = (x, y, r, f, o) => { o = o || {}; return `<circle cx="${n2(x)}" cy="${n2(y)}" r="${n2(r)}" fill="${f}"${o.s ? ` stroke="${o.s}" stroke-width="${o.sw || 0.6}"` : ""}/>`; };
  const vis = (x, y) => cercle(x, y, 2.6, "#ced4da", { s: "#1f2328", sw: 0.5 }) + `<path d="M${n2(x - 1.6)} ${n2(y)}h3.2" stroke="#1f2328" stroke-width=".6"/>`;
  const vis3 = (w, y, n) => { let h = ""; for (let k = 0; k < n; k++) h += vis(((k + 0.5) * w) / n, y); return h; };
  function dessinAppareil(it) {
    const w = it.w, h = it.h, r = it.refs ? it.refs[0] : it.ref, h0 = [];
    const corps = (c) => h0.push(rect(0, 0, w, h, c, { r: 2.5, s: "#141619", sw: 0.7 }));
    switch (it.type) {
      case "km": case "rel": {
        const hk = it.hKM || 77; corps("#3b4046");
        if (it.type === "km") { h0.push(vis3(w, 6, 3), vis3(w, hk - 6, 3)); h0.push(txt(w * 0.17, 14, "1", 3.4, { c: "#dee2e6" }), txt(w / 2, 14, "3", 3.4, { c: "#dee2e6" }), txt(w * 0.83, 14, "5", 3.4, { c: "#dee2e6" })); }
        else h0.push(vis3(w, 6, 4), vis3(w, hk - 6, 4));
        h0.push(rect(5, 18, w - 10, 25, "#f1f3f5", { r: 1 }), txt(w / 2, 31, r, 7.5, { b: 1 }), txt(w / 2, 39, it.type === "km" ? it.modele : "CAD", 3.6));
        h0.push(rect(w / 2 - 6, hk - 22, 12, 5, "#212529", { r: 1 }), txt(w * 0.25, hk - 13, "A1", 3, { c: "#dee2e6" }), txt(w * 0.75, hk - 13, "A2", 3, { c: "#dee2e6" }));
        if (it.refs && it.refs[1]) {   // le relais thermique, sous le contacteur
          const y0 = hk;
          h0.push(`<path d="M0 ${y0}h${w}" stroke="#141619" stroke-width="1"/>`, cercle(w / 2, y0 + 22, 8, "#f1f3f5", { s: "#141619" }), `<path d="M${n2(w / 2)} ${n2(y0 + 22)}l5 -4" stroke="#e03131" stroke-width="1.2"/>`);
          h0.push(cercle(w * 0.26, y0 + 44, 4, "#228be6", { s: "#141619" }), cercle(w * 0.74, y0 + 44, 4, "#e03131", { s: "#141619" }));
          h0.push(txt(w / 2, y0 + 53, it.refs[1] + (it.reglage ? " " + fr(Number(it.reglage), 2) + " A" : ""), 4.4, { b: 1, c: "#f8f9fa" }), vis3(w, h - 6, 3));
        }
        break;
      }
      case "lrd": corps("#3b4046"); h0.push(vis3(w, 6, 3), cercle(w / 2, 30, 8, "#f1f3f5", { s: "#141619" }), cercle(w * 0.26, 52, 4, "#228be6"), cercle(w * 0.74, 52, 4, "#e03131"), txt(w / 2, 66, r, 5, { b: 1, c: "#f8f9fa" }), vis3(w, h - 6, 3)); break;
      case "tempo": corps("#495057"); h0.push(vis3(w, 6, 2), cercle(w / 2, 32, 7, "#f1f3f5", { s: "#141619" }), `<path d="M${n2(w / 2)} 32l3 -5" stroke="#212529" stroke-width="1"/>`, rect(3, 46, w - 6, 16, "#f1f3f5", { r: 1 }), txt(w / 2, 57, r, 5, { b: 1 }), cercle(w / 2, 70, 2, "#40c057"), vis3(w, h - 6, 2)); break;
      case "voymod": corps("#f8f9fa"); h0.push(vis3(w, 6, 1), cercle(w / 2, 34, 6.5, COUL[it.lentille] || COUL.vert, { s: "#495057" }), cercle(w / 2 - 2, 32, 2, "rgba(255,255,255,.6)"), txt(w / 2, 66, r, 4.6, { b: 1 }), vis3(w, h - 6, 1)); break;
      case "tele": corps("#f8f9fa"); h0.push(rect(w / 2 - 4, 30, 8, 18, "#212529", { r: 1.5 }), txt(w / 2, 66, r, 4.6, { b: 1 })); break;
      case "gv": {
        corps("#3b4046"); h0.push(vis3(w, 6, 3), vis3(w, h - 6, 3));
        h0.push(cercle(w / 2, 22, 6.5, "#f1f3f5", { s: "#141619" }), `<path d="M${n2(w / 2)} 22l4 -4" stroke="#212529" stroke-width="1"/>`);
        h0.push(rect(w / 2 - 8, 33, 16, 11, "#141619", { r: 1.5 }), txt(w / 2, 41, "I", 6, { b: 1, c: "#f8f9fa" }), rect(w / 2 - 8, 47, 16, 11, "#e03131", { r: 1.5 }), txt(w / 2, 55.5, "O", 6, { b: 1, c: "#f8f9fa" }));
        h0.push(txt(w / 2, h - 18, r, 6, { b: 1, c: "#f8f9fa" }), txt(w / 2, h - 12, (it.modele || "GV2") + (it.reglage ? " · " + fr(Number(it.reglage), 2) + " A" : ""), 3.2, { c: "#dee2e6" }));
        break;
      }
      case "fus": {
        const p = it.poles || 3, lp = w / p;
        for (let k = 0; k < p; k++) {
          const x = k * lp;
          h0.push(rect(x + 0.4, 0, lp - 0.8, h, "#6c757d", { r: 1.5, s: "#141619", sw: 0.6 }), rect(x + 2, 8, lp - 4, h * 0.45, "#343a40", { r: 1.5 }), rect(x + lp / 2 - 2.2, 12, 4.4, h * 0.3, "#e9c46a", { r: 1 }), vis(x + lp / 2, h - 7));
        }
        h0.push(rect(2, h * 0.6, w - 4, 11, "#f1f3f5", { r: 1 }), txt(w / 2, h * 0.6 + 8, r + (it.cal ? " " + fr(Number(it.cal), 2) + " A" : ""), Math.min(5, 1.4 + w / 12), { b: 1 }));
        break;
      }
      case "disj": case "ddr": {
        const p = it.poles || 2;
        corps("#f8f9fa");
        for (let k = 1; k < p; k++) h0.push(`<path d="M${n2(k * 18)} 0v${h}" stroke="#ced4da" stroke-width=".6"/>`);
        h0.push(vis3(w, 6, p), vis3(w, h - 6, p), rect(w / 2 - Math.min(w, 36) / 2 + 3, 26, Math.min(w, 36) - 6, 16, "#212529", { r: 2 }), rect(3, 52, w - 6, 12, "#e9ecef", { r: 1 }));
        h0.push(txt(w / 2, 61, r, 5.2, { b: 1 }), txt(w / 2, 73, it.type === "ddr" ? `${it.idn || 30} mA` : it.cal ? `C${it.cal}` : "", 4));
        if (it.type === "ddr") h0.push(rect(w - 11, 46, 7, 5, "#fab005", { r: 1 }));
        break;
      }
      case "inter": corps("#495057"); h0.push(vis3(w, 6, it.poles || 3), vis3(w, h - 6, it.poles || 3), cercle(w / 2, h / 2 - 4, 11, "#343a40", { s: "#141619" }), rect(w / 2 - 3, h / 2 - 15, 6, 22, "#212529", { r: 1 }), txt(w / 2, h - 13, r, 6, { b: 1, c: "#f8f9fa" })); break;
      case "transfo": {
        corps("#2b2f33"); h0.push(rect(4, 3, w - 8, 12, "#adb5bd", { r: 1 }), rect(4, h - 15, w - 8, 12, "#adb5bd", { r: 1 }), vis3(w, 9, 4), vis3(w, h - 9, 4));
        h0.push(rect(8, 24, w - 16, h - 48, "#f8f9fa", { r: 1 }), txt(w / 2, 36, r, 7, { b: 1 }), txt(w / 2, 45, `${it.Pn} VA`, 4.6), txt(w / 2, 52, `${it.prim}/${it.sec} V`, 4.2));
        break;
      }
      case "tr3": corps("#2b2f33"); h0.push(rect(10, 10, w - 20, 26, "#adb5bd", { r: 1 }), rect(18, 50, w - 36, h - 90, "#495057", { r: 3 }), rect(20, h - 34, w - 40, 22, "#f8f9fa", { r: 1 }), txt(w / 2, h - 19, `${r} ${fr(it.kva, 2)} kVA`, 7, { b: 1 })); break;
      case "alim": corps("#495057"); h0.push(vis3(w, 6, 3), cercle(w - 9, 20, 2.2, "#40c057"), txt(w - 9, 27, "DC OK", 2.4, { c: "#dee2e6" }), rect(5, 34, w - 10, 20, "#f1f3f5", { r: 1 }), txt(w / 2, 46, r || "24 V", 5.2, { b: 1 }), txt(w / 2, 52, "24 V =", 3.4), vis3(w, h - 6, 4)); break;
      case "api": {
        corps("#e9ecef"); h0.push(rect(3, 3, w - 6, 13, "#343a40", { r: 1 }), rect(3, h - 16, w - 6, 13, "#343a40", { r: 1 }));
        const n = Math.floor((w - 10) / 7.5); for (let k = 0; k < n; k++) { h0.push(cercle(8 + k * 7.5, 9.5, 1.8, "#adb5bd"), cercle(8 + k * 7.5, h - 9.5, 1.8, "#adb5bd")); }
        for (let k = 0; k < Math.min(12, n); k++) h0.push(rect(8 + k * 7.5 - 1.6, 22, 3.2, 3.2, k % 3 ? "#2f9e44" : "#adb5bd"));
        h0.push(rect(8, 32, w - 16, 26, "#f8f9fa", { r: 1, s: "#adb5bd" }), txt(w / 2, 45, r, 7, { b: 1 }), txt(w / 2, 53, it.modele || "API", 4.2));
        break;
      }
      case "var": {
        corps("#343a40"); h0.push(rect(w * 0.15, 18, w * 0.7, 22, "#1b4332", { r: 2 }), txt(w / 2, 33, "50.0", 9, { c: "#69db7c", b: 1 }));
        h0.push(cercle(w / 2, 56, 7, "#495057", { s: "#141619" }), cercle(w * 0.25, 56, 3.5, "#adb5bd"), cercle(w * 0.75, 56, 3.5, "#adb5bd"), rect(w * 0.12, 74, w * 0.76, 22, "#f8f9fa", { r: 1 }), txt(w / 2, 88, r, 7, { b: 1 }));
        h0.push(txt(w / 2, 104, `${fr(it.kw, 2)} kW`, 4.6, { c: "#dee2e6" }), rect(6, h - 22, w - 12, 16, "#212529", { r: 1 }), vis3(w, h - 14, 6));
        break;
      }
      case "ats": corps("#495057"); h0.push(vis3(w, 6, 3), cercle(w * 0.3, 32, 4.5, "#f1f3f5"), cercle(w * 0.7, 32, 4.5, "#f1f3f5"), cercle(w / 2, 46, 4.5, "#f1f3f5"), rect(4, 58, w - 8, 18, "#f1f3f5", { r: 1 }), txt(w / 2, 70, r, 6, { b: 1 }), txt(w / 2, 86, "démarreur", 3.4, { c: "#dee2e6" }), vis3(w, h - 6, 3)); break;
      case "module": corps("#fab005"); h0.push(vis3(w, 6, 2), cercle(w / 2, 22, 2, "#2f9e44"), cercle(w / 2, 29, 2, "#2f9e44"), cercle(w / 2, 36, 2, "#868e96"), rect(2, 48, w - 4, 16, "#f8f9fa", { r: 1 }), txt(w / 2, 59, r, 4.6, { b: 1 }), vis3(w, h - 6, 2)); break;
      case "ssr": corps("#868e96"); for (let k = 0; k < 7; k++) h0.push(rect(3 + k * ((w - 6) / 7), 4, (w - 6) / 7 - 1.5, h - 8, "#adb5bd", { r: 0.8 })); h0.push(rect(8, 30, w - 16, 30, "#343a40", { r: 2 }), txt(w / 2, 44, r, 5.6, { b: 1, c: "#f8f9fa" }), txt(w / 2, 53, "SSR", 3.6, { c: "#dee2e6" })); break;
      default: corps(it.couleur || "#495057"); h0.push(rect(4, h / 2 - 12, w - 8, 24, "#f1f3f5", { r: 1 }), txt(w / 2, h / 2 - 1, r, Math.min(7, 2 + w / 8), { b: 1 }), txt(w / 2, h / 2 + 7, it.etiquette || "", 3.4));
    }
    return h0.join("");
  }
  // un appareil de la porte, centré dans sa case (w × h)
  function dessinPorte(it) {
    const w = it.w, h = it.h, cx = w / 2, h0 = [], plaque = (y) => { h0.push(rect(cx - 21, y, 42, 13, "#f8f9fa", { r: 1, s: "#adb5bd", sw: 0.4 }), txt(cx, y + 5.6, String(it.lib || "").slice(0, 16).toUpperCase(), 3.3, { b: 1 }), txt(cx, y + 10.8, it.ref, 3)); };
    const lunette = (cy) => h0.push(cercle(cx, cy, 15, "#ced4da", { s: "#868e96", sw: 0.8 }));
    switch (it.type) {
      case "arret_urgence": h0.push(cercle(cx, 40, 30, "#fcc419", { s: "#e67700", sw: 1 }), cercle(cx, 40, 21, "#c92a2a", { s: "#7d1a1a", sw: 1 }), cercle(cx - 6, 33, 6, "rgba(255,255,255,.35)")); h0.push(rect(cx - 30, 78, 60, 15, "#fcc419", { r: 1, s: "#e67700", sw: 0.5 }), txt(cx, 84.5, "ARRÊT D'URGENCE", 3.6, { b: 1 }), txt(cx, 90, it.ref, 3)); break;
      case "voyant": { lunette(24); const c = COUL[it.couleur] || COUL.vert; h0.push(cercle(cx, 24, 11, c, { s: "#495057" }), cercle(cx - 3.5, 20, 3.5, "rgba(255,255,255,.55)")); plaque(46); break; }
      case "bp_no": case "bp_nf": { lunette(24); const f = /r[ée]arm|acquit|reset/i.test(it.nom) ? "bleu" : /arr[eê]t|stop/i.test(it.nom) || (it.type === "bp_nf" && !/marche|d[ée]part|start/i.test(it.nom)) ? "rouge" : "vert"; h0.push(cercle(cx, 24, 11, COUL[f], { s: "#343a40" }), txt(cx, 27.5, f === "vert" ? "I" : f === "rouge" ? "O" : "R", 9, { b: 1, c: "#f8f9fa" })); plaque(46); break; }
      case "selecteur": case "interrupteur": lunette(24); h0.push(cercle(cx, 24, 11, "#212529"), `<path d="M${n2(cx - 7)} ${n2(31)}L${n2(cx + 7)} ${n2(17)}" stroke="#f8f9fa" stroke-width="3" stroke-linecap="round"/>`, txt(cx - 15, 8, "0", 4), txt(cx + 15, 8, "I", 4)); plaque(46); break;
      case "commutateur": lunette(24); h0.push(cercle(cx, 24, 11, "#212529"), `<path d="M${n2(cx)} ${n2(34)}V14" stroke="#f8f9fa" stroke-width="3" stroke-linecap="round"/>`); (it.positions || []).slice(0, 4).forEach((p, k, L) => h0.push(txt(cx - 20 + (40 * k) / Math.max(1, L.length - 1), 6, p, 3))); plaque(46); break;
      case "potentiometre": lunette(24); h0.push(cercle(cx, 24, 11, "#343a40"), `<path d="M${n2(cx)} 24l6 -7" stroke="#f8f9fa" stroke-width="2"/>`); plaque(46); break;
      case "gradateur": lunette(24); h0.push(cercle(cx, 24, 11, "#f1f3f5", { s: "#343a40" })); plaque(46); break;
      case "afficheur": case "regulateur": {
        const lw = it.type === "afficheur" ? 96 : 48, x = cx - lw / 2;
        h0.push(rect(x, 4, lw, 48, "#212529", { r: 2 }), rect(x + 5, 9, lw - 10, it.type === "afficheur" ? 22 : 18, "#1b4332", { r: 1 }), txt(cx, it.type === "afficheur" ? 25 : 22, it.type === "afficheur" ? "8.88" : "150", it.type === "afficheur" ? 13 : 9, { c: "#ff8787", b: 1 }));
        for (let k = 0; k < 3; k++) h0.push(rect(x + 8 + k * ((lw - 16) / 3), 40, (lw - 16) / 3 - 3, 7, "#495057", { r: 1 }));
        plaque(58); break;
      }
      default: lunette(24); plaque(46);
    }
    return h0.join("");
  }

  /* ---------- la porte, vue de face ---------- */
  function svgPorteCorps(lay, res, o) {
    o = o || {};
    const { h: H, l: L } = lay.env, P = lay.porte, h = [];
    h.push(rect(0, 0, L, H, "#dfe3e8", { r: 6, s: "#5c636a", sw: 1.6 }), rect(8, 8, L - 16, H - 16, "none", { r: 4, s: "#b8bfc7", sw: 0.8 }));
    h.push(rect(-4, H * 0.16, 7, 34, "#868e96", { r: 2 }), rect(-4, H * 0.84 - 34, 7, 34, "#868e96", { r: 2 }));   // les charnières, à gauche
    h.push(cercle(P.serrure.x, P.serrure.y, 6.5, "#495057", { s: "#212529" }), `<path d="M${n2(P.serrure.x)} ${n2(P.serrure.y - 4)}v8" stroke="#ced4da" stroke-width="1.6"/>`);   // la serrure
    const d = P.danger;   // le triangle « danger électrique »
    h.push(`<g transform="translate(${n2(d.x)} ${n2(d.y)})"><path d="M20 1L39 35H1Z" fill="#fcc419" stroke="#212529" stroke-width="1.6" stroke-linejoin="round"/><path d="M22 9l-8 13h6l-4 10 10-14h-6l4-9z" fill="#212529"/></g>`);
    for (const it of P.items) h.push(`<g transform="translate(${n2(it.x)} ${n2(it.y)})" data-porte="${esc(it.cle)}">${dessinPorte(it)}</g>`);
    if (P.poignee) {
      const p = P.poignee, au = p.au;
      h.push(`<g transform="translate(${n2(p.x)} ${n2(p.y)})"><rect x="0" y="0" width="70" height="70" rx="4" fill="${au ? "#fcc419" : "#adb5bd"}" stroke="#495057"/><circle cx="35" cy="35" r="20" fill="#495057"/><rect x="29" y="5" width="12" height="60" rx="5" fill="${au ? "#c92a2a" : "#212529"}" transform="rotate(-90 35 35)"/>`
        + `${txt(8, 12, "O", 7, { b: 1 })}${txt(62, 12, "I", 7, { b: 1 })}${txt(35, 78, p.ref + " · cadenassable", 3.6, { b: 1 })}</g>`);
    }
    const pl = P.plaque, ins = res && res.arrivee ? res.arrivee : null, tr = (res && res.hyp) || {};
    h.push(rect(pl.x, pl.y, pl.w, pl.h, "#f8f9fa", { r: 1.5, s: "#495057", sw: 0.6 }));
    const lignes = [o.titre || "Équipement électrique", `400 V 3~ ${tr.freq === 60 ? 60 : 50} Hz`, `Pleine charge : ${ins ? fr(ins.I, 1) : "…"} A`, `Court-circuit : ${fr(tr.icc || 10, 1)} kA`, `Schéma n° ${o.schema || "…"}`];
    const coupe = (t, fs, gras) => { const n = Math.max(8, Math.floor((pl.w - 8) / (fs * (gras ? 0.6 : 0.55)))); t = String(t); return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t; };
    lignes.forEach((t, k) => h.push(txt(pl.x + 4, pl.y + 7 + k * 8, coupe(t, k ? 3.6 : 4, !k), k ? 3.6 : 4, { a: "start", b: !k })));
    return h.join("");
  }

  /* ---------- l'intérieur (porte ouverte), à l'échelle ---------- */
  function goulotteSvg(gt) {
    const h = [rect(gt.x, gt.y, gt.w, gt.h, "#c3c9cf", { s: "#8d959d", sw: 0.6 })];
    if (gt.v) { for (let y = gt.y + 8; y < gt.y + gt.h - 4; y += 9) h.push(`<path d="M${n2(gt.x + 2)} ${n2(y)}h7M${n2(gt.x + gt.w - 9)} ${n2(y)}h7" stroke="#8d959d" stroke-width=".8"/>`); h.push(`<path d="M${n2(gt.x + gt.w / 2)} ${n2(gt.y + 2)}V${n2(gt.y + gt.h - 2)}" stroke="#a7aeb5" stroke-width="1"/>`); }
    else { for (let x = gt.x + 8; x < gt.x + gt.w - 4; x += 9) h.push(`<path d="M${n2(x)} ${n2(gt.y + 2)}v7M${n2(x)} ${n2(gt.y + gt.h - 9)}v7" stroke="#8d959d" stroke-width=".8"/>`); h.push(`<path d="M${n2(gt.x + 2)} ${n2(gt.y + gt.h / 2)}H${n2(gt.x + gt.w - 2)}" stroke="#a7aeb5" stroke-width="1"/>`); }
    return h.join("");
  }
  function railSvg(x, y, w) {
    const h = [rect(x, y - 17.5, w, 35, "#b9c0c7", { s: "#868e96", sw: 0.5 }), rect(x, y - 12.5, w, 25, "#cfd5db")];
    for (let xx = x + 6; xx < x + w - 10; xx += 25) h.push(rect(xx, y - 3, 15, 6, "#9aa2aa", { r: 3 }));
    return h.join("");
  }
  function borneSvg(b, y) {
    const c = b.couleur === "pe" ? "#2f9e44" : b.couleur === "n" ? "#74c0fc" : "#adb5bd", h = [rect(b.x, y - 25, b.w - 0.4, 50, c, { s: "#495057", sw: 0.35 })];
    if (b.couleur === "pe") for (let k = 0; k < 5; k++) h.push(rect(b.x, y - 25 + k * 10 + 5, b.w - 0.4, 5, "#fcc419"));
    h.push(cercle(b.x + b.w / 2, y - 18, Math.min(2, b.w / 3), "#495057"), cercle(b.x + b.w / 2, y + 18, Math.min(2, b.w / 3), "#495057"));
    h.push(`<text x="${n2(b.x + b.w / 2)}" y="${n2(y + 2)}" font-size="${b.w < 6 ? 2.6 : 3.2}" text-anchor="middle" fill="#212529" font-family="Arial,Helvetica,sans-serif" transform="rotate(-90 ${n2(b.x + b.w / 2)} ${n2(y + 1)})">${esc(b.n)}</text>`);
    return h.join("");
  }
  function svgInterieurCorps(lay, o) {
    o = o || {};
    const { h: H, l: L } = lay.env, pl = lay.plaque, h = [];
    h.push(rect(0, 0, L, H, "#5c636a", { r: 6 }), rect(6, 6, L - 12, H - 12, "#868e96", { r: 3 }));   // l'enveloppe ouverte
    h.push(rect(pl.x, pl.y, pl.w, pl.h, "#eef1f4", { s: "#adb5bd", sw: 0.8 }));
    for (const [x, y] of [[pl.x + 7, pl.y + 7], [pl.x + pl.w - 7, pl.y + 7], [pl.x + 7, pl.y + pl.h - 7], [pl.x + pl.w - 7, pl.y + pl.h - 7]]) h.push(cercle(x, y, 3, "#ced4da", { s: "#868e96" }));
    for (const gt of lay.goulottes) h.push(goulotteSvg(gt));
    for (const r of lay.rangees) h.push(railSvg(lay.x0 - 5, r.axe, lay.U + 10));
    for (const b of lay.bornier) h.push(railSvg(lay.x0 - 5, b.axe, lay.U + 10));
    lay.rangees.forEach((r, i) => {
      if (r.plein) h.push(rect(lay.x0 - 6, r.y + 2, lay.U + 12, r.h - 4, "none", { s: "#e03131", sw: 1.6 }));
      for (const it of r.items) h.push(`<g class="arm-app" data-cle="${esc(it.cle)}" data-rang="${i}" transform="translate(${n2(it.x)} ${n2(it.y)})"><title>${esc(it.refs.join(" + "))} : ${esc(it.nom)}</title>${dessinAppareil(it)}</g>`);
    });
    for (const b of lay.bornier) {
      const B = b.bornes; if (!B.length) continue;
      const xa = B[0].x - 9, xb = B[B.length - 1].x + B[B.length - 1].w;
      h.push(rect(xa, b.axe - 21, 8, 42, "#495057", { r: 1 }), rect(xb + 1, b.axe - 21, 8, 42, "#495057", { r: 1 }));   // les butées
      for (const x of B) h.push(borneSvg(x, b.axe));
      h.push(txt(xa - 3, b.axe + 2, "X1", 5, { a: "end", b: 1 }));
    }
    const pe = lay.pe;   // la barrette de terre
    h.push(rect(pe.x, pe.y, pe.w, pe.h, "#c87533", { r: 2, s: "#8a4b1c", sw: 0.6 }));
    for (let k = 0; k < 8; k++) h.push(cercle(pe.x + 9 + k * 13, pe.y + pe.h / 2, 2.6, "#e8b07f", { s: "#8a4b1c", sw: 0.5 }));
    h.push(`<g transform="translate(${n2(pe.x + pe.w + 6)} ${n2(pe.y + 2)})"><path d="M0 0h14M2 4h10M4 8h6" stroke="#2f9e44" stroke-width="1.6"/></g>`, txt(pe.x + pe.w + 24, pe.y + 11, "PE", 5, { a: "start", b: 1, c: "#2b8a3e" }));
    return h.join("");
  }

  /* ---------- les cotes ---------- */
  function cote(x1, y1, x2, y2, t, dec, vert) {
    const h = [`<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" stroke="#495057" stroke-width=".6"/>`];
    const fl = (x, y, a) => `<path d="M${n2(x)} ${n2(y)}l${n2(5 * Math.cos(a + 0.35))} ${n2(5 * Math.sin(a + 0.35))}M${n2(x)} ${n2(y)}l${n2(5 * Math.cos(a - 0.35))} ${n2(5 * Math.sin(a - 0.35))}" stroke="#495057" stroke-width=".6"/>`;
    const a = Math.atan2(y2 - y1, x2 - x1);
    h.push(fl(x1, y1, a), fl(x2, y2, a + Math.PI));
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    h.push(vert ? `<text x="${n2(mx - 3)}" y="${n2(my)}" font-size="${dec}" text-anchor="middle" fill="#212529" font-family="Arial,Helvetica,sans-serif" transform="rotate(-90 ${n2(mx - 3)} ${n2(my)})">${esc(t)}</text>` : txt(mx, my - 3, t, dec));
    return h.join("");
  }

  function svgPorte(lay, res, o) {
    o = o || {}; const { h: H, l: L } = lay.env, m = 30;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${L + 2 * m} ${H + 2 * m}" class="arm-svg">${svgPorteCorps(lay, res, o)}${cote(0, H + 18, L, H + 18, `${L} mm`, 8)}${cote(-18, 0, -18, H, `${H} mm`, 8, true)}</svg>`;
  }
  function svgInterieur(lay, o) {
    o = o || {}; const { h: H, l: L } = lay.env, m = 30;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${L + 2 * m} ${H + 2 * m}" class="arm-svg arm-int">${svgInterieurCorps(lay, o)}${cote(0, H + 18, L, H + 18, `${L} mm`, 8)}${cote(-18, 0, -18, H, `${H} mm`, 8, true)}</svg>`;
  }
  // les deux vues côte à côte, pour le dossier et l'impression
  function svgPlan(lay, res, o) {
    o = o || {}; const { h: H, l: L } = lay.env, ecart = 70, m = 34;
    const W = 2 * L + ecart;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m - 14} ${W + 2 * m} ${H + 2 * m + 14}" class="arm-svg">`
      + txt(L / 2, -m + 2, "LA PORTE (FACE AVANT)", 9, { b: 1 }) + txt(L + ecart + L / 2, -m + 2, "L'INTÉRIEUR (PORTE OUVERTE)", 9, { b: 1 })
      + `<g>${svgPorteCorps(lay, res, o)}</g><g transform="translate(${L + ecart} 0)">${svgInterieurCorps(lay, o)}</g>`
      + cote(0, H + 18, L, H + 18, `${L} mm`, 8) + cote(-18, 0, -18, H, `${H} mm`, 8, true) + cote(L + ecart, H + 18, 2 * L + ecart, H + 18, `${L} mm`, 8) + `</svg>`;
  }

  /* ---------- le relief : l'armoire en 3D (projection orthogonale), qu'on fait tourner ----------
     x vers la droite, y vers le haut, z vers celui qui regarde ; l'ouverture de l'enveloppe en z = 0, le fond en z = −P.
     Chaque face plane est dessinée par une transformation affine de son dessin de face (la projection orthogonale d'un plan
     est affine) : la porte et le devant des appareils gardent tous leurs détails ; les côtés sont des aplats ombrés. */
  function svgRelief(lay, res, o) {
    o = o || {};
    const { h: H, l: L, p: Pf } = lay.env, phi = ((o.angle == null ? 28 : o.angle) * Math.PI) / 180, psi = ((o.hauteur == null ? 16 : o.hauteur) * Math.PI) / 180, ouverte = o.ouverte !== false;
    const cf = Math.cos(phi), sf = Math.sin(phi), cp = Math.cos(psi), sp = Math.sin(psi);
    const pr = (x, y, z) => { const x1 = x * cf - z * sf, z1 = x * sf + z * cf; return [x1, -(y * cp - z1 * sp), y * sp + z1 * cp]; };   // écran x, écran y (vers le bas), profondeur
    const nv = (n) => pr(n[0], n[1], n[2])[2];   // la face est vue si sa normale pointe vers l'œil
    const bb = [Infinity, Infinity, -Infinity, -Infinity], borne = (q) => { bb[0] = Math.min(bb[0], q[0]); bb[1] = Math.min(bb[1], q[1]); bb[2] = Math.max(bb[2], q[0]); bb[3] = Math.max(bb[3], q[1]); };
    const poly = (pts, f, o2) => { const Q = pts.map((p) => pr(p[0], p[1], p[2])); Q.forEach(borne); return `<path d="M${Q.map((q) => n2(q[0]) + " " + n2(q[1])).join("L")}Z" fill="${f}"${o2 && o2.s ? ` stroke="${o2.s}" stroke-width="${o2.sw || 0.6}"` : ""} stroke-linejoin="round"/>`; };
    // une face plane : son coin (dessin 0,0) en A, ses axes u (vers la droite du dessin) et v (vers le bas du dessin)
    const plan = (A, u, v, svg) => { const a = pr(A[0], A[1], A[2]), pu = pr(A[0] + u[0], A[1] + u[1], A[2] + u[2]), pv = pr(A[0] + v[0], A[1] + v[1], A[2] + v[2]);
      return `<g transform="matrix(${n2(pu[0] - a[0])} ${n2(pu[1] - a[1])} ${n2(pv[0] - a[0])} ${n2(pv[1] - a[1])} ${n2(a[0])} ${n2(a[1])})">${svg}</g>`; };
    const teinte = (c, k) => { const m = /^#([0-9a-f]{6})$/i.exec(c); if (!m) return c; const v = parseInt(m[1], 16), f = (x) => Math.max(0, Math.min(255, Math.round(x * k))); return `rgb(${f(v >> 16)},${f((v >> 8) & 255)},${f(v & 255)})`; };
    // une boîte posée sur la plaque : (x, y) son coin haut-gauche sur la plaque (en mm, depuis le haut), w × h, profondeur d, z0 le fond
    const boite = (x, yHaut, w, h, d, z0, coul, devant) => {
      const yb = H - yHaut - h, yt = H - yHaut, z1 = z0 + d, L2 = [];
      if (nv([0, 1, 0]) > 0) L2.push(poly([[x, yt, z0], [x + w, yt, z0], [x + w, yt, z1], [x, yt, z1]], teinte(coul, 1.07)));
      if (nv([0, -1, 0]) > 0) L2.push(poly([[x, yb, z0], [x + w, yb, z0], [x + w, yb, z1], [x, yb, z1]], teinte(coul, 0.7)));
      if (nv([1, 0, 0]) > 0) L2.push(poly([[x + w, yb, z0], [x + w, yt, z0], [x + w, yt, z1], [x + w, yb, z1]], teinte(coul, 0.82)));
      if (nv([-1, 0, 0]) > 0) L2.push(poly([[x, yb, z0], [x, yt, z0], [x, yt, z1], [x, yb, z1]], teinte(coul, 0.82)));
      L2.push(poly([[x, yb, z1], [x + w, yb, z1], [x + w, yt, z1], [x, yt, z1]], coul));
      if (devant) L2.push(plan([x, yt, z1], [1, 0, 0], [0, -1, 0], devant));
      return L2.join("");
    };
    const out = [];
    const zP = -Pf + 22;   // le devant de la plaque de montage
    // sur le côté droit : le ventilateur à filtre en bas et la grille de sortie en haut, ou le climatiseur (si le calcul en demande)
    const cote = () => {
      if (!(lay.ventil || lay.clim) || !(nv([1, 0, 0]) > 0)) return "";
      const g = [];
      if (lay.clim) {
        const w = Math.min(0.8 * Pf, 280), hc = Math.min(0.5 * H, 700), x = (Pf - w) / 2, y = 0.18 * H;
        g.push(rect(x, y, w, hc, "#e9ecef", { r: 5, s: "#495057", sw: 1.2 }));
        for (let j = 1; j < 10; j++) g.push(`<path d="M${n2(x + 10)} ${n2(y + 30 + (j * (hc - 40)) / 10)}h${n2(w - 20)}" stroke="#868e96" stroke-width="2"/>`);
        g.push(txt(x + w / 2, y + 20, "CLIMATISEUR", Math.min(14, w / 9), { b: 1 }));
      } else {
        const c = Math.min(0.62 * Pf, 160), x = (Pf - c) / 2;
        for (const [y, lib] of [[60, "SORTIE D'AIR"], [H - 80 - c, "VENTILATEUR"]]) {
          g.push(rect(x, y, c, c, "#ced4da", { r: 3, s: "#495057", sw: 1.2 }));
          for (let j = 1; j < 9; j++) g.push(`<path d="M${n2(x + 8)} ${n2(y + (j * c) / 9)}h${n2(c - 16)}" stroke="#868e96" stroke-width="2"/>`);
          g.push(txt(x + c / 2, y + c + 13, lib, Math.min(11, c / 9), { b: 1 }));
        }
      }
      return plan([L, H, 0], [0, 0, -1], [0, -1, 0], g.join(""));
    };
    if (!ouverte) {
      // porte fermée : la boîte, la porte dessinée sur sa face avant
      out.push(boite(0, 0, L, H, Pf, -Pf, "#c5ccd3", null), cote());
      out.push(plan([0, H, 0.5], [1, 0, 0], [0, -1, 0], svgPorteCorps(lay, res, o)));
    } else {
      // l'intérieur : le fond, les parois vues de l'intérieur, la plaque, les rails, les goulottes, les appareils, puis les parois vues de l'extérieur
      out.push(poly([[0, 0, -Pf], [L, 0, -Pf], [L, H, -Pf], [0, H, -Pf]], "#7b838b"));
      if (nv([1, 0, 0]) > 0) out.push(poly([[0, 0, -Pf], [0, H, -Pf], [0, H, 0], [0, 0, 0]], "#9aa2aa"));
      if (nv([-1, 0, 0]) > 0) out.push(poly([[L, 0, -Pf], [L, H, -Pf], [L, H, 0], [L, 0, 0]], "#9aa2aa"));
      if (nv([0, 1, 0]) > 0) out.push(poly([[0, 0, -Pf], [L, 0, -Pf], [L, 0, 0], [0, 0, 0]], "#a9b0b7"));
      if (nv([0, -1, 0]) > 0) out.push(poly([[0, H, -Pf], [L, H, -Pf], [L, H, 0], [0, H, 0]], "#8d959d"));
      const pl = lay.plaque;
      out.push(boite(pl.x, pl.y, pl.w, pl.h, 2, zP - 2, "#eef1f4", null));
      const objets = [];
      for (const r of lay.rangees.concat(lay.bornier)) objets.push({ x: lay.x0 - 5, y: r.axe - 17.5, w: lay.U + 10, h: 35, d: 7.5, c: "#b9c0c7", rail: true });
      for (const gt of lay.goulottes) objets.push({ x: gt.x, y: gt.y, w: gt.w, h: gt.h, d: G_PROF, c: "#c3c9cf" });
      for (const r of lay.rangees) for (const it of r.items) objets.push({ x: it.x, y: it.y, w: it.w, h: it.h, d: it.d, c: it.type === "disj" || it.type === "ddr" || it.type === "tele" ? "#e9ecef" : it.type === "api" ? "#dee2e6" : it.type === "module" ? "#f59f00" : "#3b4046", devant: dessinAppareil(it), z: 7.5 });
      for (const b of lay.bornier) for (const x of b.bornes) objets.push({ x: x.x, y: b.axe - 25, w: x.w - 0.4, h: 50, d: 42, c: x.couleur === "pe" ? "#2f9e44" : x.couleur === "n" ? "#74c0fc" : "#adb5bd", z: 7.5 });
      objets.push({ x: lay.pe.x, y: lay.pe.y, w: lay.pe.w, h: lay.pe.h, d: 12, c: "#c87533" });
      const centre = (b) => pr(b.x + b.w / 2, H - b.y - b.h / 2, zP + (b.z || 0) + b.d / 2)[2];
      objets.sort((a, z) => (a.rail ? -1 : 0) - (z.rail ? -1 : 0) || centre(a) - centre(z));
      for (const b of objets) out.push(boite(b.x, b.y, b.w, b.h, b.d, zP + (b.z || 0), b.c, b.devant || null));
      // les parois vues de l'extérieur (elles cachent ce qui est derrière elles), et le bord de l'ouverture
      if (nv([1, 0, 0]) > 0) out.push(poly([[L, 0, -Pf], [L, H, -Pf], [L, H, 0], [L, 0, 0]], "#aab2ba", { s: "#5c636a" }), cote());
      if (nv([-1, 0, 0]) > 0) out.push(poly([[0, 0, -Pf], [0, H, -Pf], [0, H, 0], [0, 0, 0]], "#aab2ba", { s: "#5c636a" }));
      if (nv([0, 1, 0]) > 0) out.push(poly([[0, H, -Pf], [L, H, -Pf], [L, H, 0], [0, H, 0]], "#c5ccd3", { s: "#5c636a" }));
      if (nv([0, -1, 0]) > 0) out.push(poly([[0, 0, -Pf], [L, 0, -Pf], [L, 0, 0], [0, 0, 0]], "#9aa2aa", { s: "#5c636a" }));
      const e = 10;   // le cadre de l'ouverture
      out.push(poly([[0, 0, 0], [L, 0, 0], [L, e, 0], [0, e, 0]], "#b8c0c8"), poly([[0, H - e, 0], [L, H - e, 0], [L, H, 0], [0, H, 0]], "#b8c0c8"),
        poly([[0, 0, 0], [e, 0, 0], [e, H, 0], [0, H, 0]], "#b8c0c8"), poly([[L - e, 0, 0], [L, 0, 0], [L, H, 0], [L - e, H, 0]], "#b8c0c8"));
      // la porte, ouverte à 110° autour de ses charnières (à gauche) : on voit son intérieur
      const th = (110 * Math.PI) / 180, ct = Math.cos(th), st = Math.sin(th), D = (x, y, z) => [x * ct - z * st, y, x * st + z * ct];
      const P4 = (x, y, z) => D(x, y, z);
      const dos = nv([st, 0, -ct]) > 0;   // la face intérieure de la porte (sa normale −z, tournée)
      const ep = 20;
      const coin = (x, y, z) => P4(x, y, z);
      if (dos) {
        out.push(poly([coin(0, 0, ep), coin(L, 0, ep), coin(L, H, ep), coin(0, H, ep)], "#c5ccd3", { s: "#5c636a" }));
        const inv = lay.porte.items.map((it) => `<rect x="${n2(L - it.x - it.w / 2 - 12)}" y="${n2(it.y + 12)}" width="24" height="${it.type === "arret_urgence" ? 50 : 34}" rx="2" fill="#495057"/>`).join("");
        const A = coin(L, H, ep), u = coin(L - 1, H, ep), v = coin(L, H - 1, ep);
        out.push(plan(A, [u[0] - A[0], u[1] - A[1], u[2] - A[2]], [v[0] - A[0], v[1] - A[1], v[2] - A[2]], `<rect x="10" y="10" width="${L - 20}" height="${H - 20}" rx="4" fill="none" stroke="#9aa2aa"/>${inv}`));
      } else {
        out.push(poly([coin(0, 0, 0), coin(L, 0, 0), coin(L, H, 0), coin(0, H, 0)], "#dfe3e8", { s: "#5c636a" }));
        const A = coin(0, H, 0), u = coin(1, H, 0), v = coin(0, H - 1, 0);
        out.push(plan(A, [u[0] - A[0], u[1] - A[1], u[2] - A[2]], [v[0] - A[0], v[1] - A[1], v[2] - A[2]], svgPorteCorps(lay, res, o)));
      }
      // l'épaisseur de la porte (son bord libre)
      out.push(poly([coin(L, 0, 0), coin(L, H, 0), coin(L, H, ep), coin(L, 0, ep)], "#9aa2aa"));
    }
    const m = 20;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n2(bb[0] - m)} ${n2(bb[1] - m)} ${n2(bb[2] - bb[0] + 2 * m)} ${n2(bb[3] - bb[1] + 2 * m)}" class="arm-svg arm-3d">${out.join("")}</svg>`;
  }

  /* ---------- la liste du matériel ---------- */
  const presse = (S) => (S <= 2.5 ? "M20" : S <= 6 ? "M25" : S <= 16 ? "M32" : S <= 35 ? "M40" : "M50");
  function materiel(lay, res) {
    const L = [], ajoute = (qte, designation, ref, reps) => L.push({ qte, designation, ref: ref || "", reps: reps || "" });
    const env = lay.env, hyp = (res && res.hyp) || {}, lieu = { atelier: "IP54", sec: "IP32", lavage: "IP55", poussieres: "IP65" }[hyp.lieu] || "IP54";
    ajoute(1, `${lay.sol ? "Armoire au sol" : "Coffret mural"} métallique ${lieu}, porte pleine avec serrure, plaque de montage`, `${env.h} × ${env.l} × ${env.p} mm`, "");
    // les appareils du schéma, regroupés par désignation et référence
    const grp = new Map(), ajG = (designation, ref, rep, n) => { const k = designation + "|" + ref; if (!grp.has(k)) grp.set(k, { designation, ref, reps: [], qte: 0 }); const x = grp.get(k); x.reps.push(rep); x.qte += n || 1; };
    for (const r of lay.rangees) for (const it of r.items) {
      const R = res.refs || {};
      if (it.type === "km") { ajG("Contacteur", R[it.refs[0]] || it.modele, it.refs[0]); if (it.refs[1]) ajG("Relais thermique (sous le contacteur)", R[it.refs[1]] || it.lrd, it.refs[1]); }
      else if (it.type === "rel") ajG("Relais auxiliaire", "CAD", it.refs[0]);
      else if (it.type === "fus") {
        // le calibre : celui du choix (normes) s'il y en a un, sinon celui du schéma
        const prop = /(aM|gG)\s*(\d+(?:[.,]\d+)?)\s*A/.exec(R[it.refs[0]] || ""), typ = prop ? prop[1] : it.poles === 3 ? "aM" : "gG", cal = prop ? Number(prop[2].replace(",", ".")) : Number(it.cal);
        ajG(it.poles === 3 ? "Sectionneur porte-fusibles tripolaire " + it.taille : "Porte-fusible unipolaire " + it.taille, "", it.refs[0]);
        ajG(`Cartouche fusible ${typ} ${it.taille}`, cal ? fr(cal, 2) + " A" + (prop && Math.abs(cal - Number(it.cal)) > 1e-9 ? " (proposé)" : "") : "", it.refs[0], it.poles);
      }
      else ajG(it.nom.charAt(0).toUpperCase() + it.nom.slice(1), R[it.refs[0]] || (it.type === "transfo" ? `${it.Pn} VA ${it.prim}/${it.sec} V` : it.modele || ""), it.refs[0]);
    }
    for (const it of lay.porte.items) {
      const nom = it.type === "arret_urgence" ? "Arrêt d'urgence coup de poing Ø 40 sur fond jaune, à accrochage" : it.type === "voyant" ? `Voyant Ø 22 à DEL ${it.couleur || "vert"}` : /^bp_/.test(it.type) ? `Bouton-poussoir Ø 22 ${it.type === "bp_nf" ? "à ouverture (NF)" : "à fermeture (NO)"}`
        : it.type === "afficheur" ? "Afficheur de tableau 96 × 48" : it.type === "regulateur" ? "Régulateur 48 × 48" : it.type === "potentiometre" ? "Potentiomètre de consigne Ø 22" : it.type === "commutateur" ? "Commutateur à positions Ø 22" : "Sélecteur Ø 22";
      ajG(nom, "", it.ref);
    }
    for (const x of [...grp.values()].sort((a, z) => nat(a.reps[0], z.reps[0]))) ajoute(x.qte, x.designation, x.ref, x.reps.join(", "));
    // l'implantation
    const railM = Math.ceil(((lay.rangees.length + lay.bornier.length) * (lay.U + 10)) / 100) / 10;
    ajoute(Math.ceil(railM / 2), `Rail DIN symétrique 35 × 7,5 (barres de 2 m) : ${fr(railM, 1)} m`, "", "");
    const gM = Math.ceil(lay.goulottes.reduce((t, gt) => t + (gt.v ? gt.h : gt.w), 0) / 100) / 10;
    ajoute(Math.ceil(gM / 2), `Goulotte à peigne 40 × 60 avec couvercle (longueurs de 2 m) : ${fr(gM, 1)} m`, "", "");
    const bornesTout = lay.bornier.flatMap((b) => b.bornes), parSorte = new Map();
    for (const b of bornesTout) { const k = `${b.couleur}|${b.S}`; parSorte.set(k, (parSorte.get(k) || 0) + 1); }
    for (const [k, n] of [...parSorte].sort()) { const [c, S] = k.split("|"); ajoute(n, `Borne à vis ${fr(Number(S), 1)} mm² ${c === "pe" ? "de terre, vert-jaune" : c === "n" ? "bleue (neutre)" : "grise"}`, "", "X1"); }
    if (bornesTout.length) { ajoute(2 * lay.bornier.length, "Butée d'arrêt", "", "X1"); ajoute(lay.bornier.length, "Flasque d'extrémité", "", "X1"); ajoute(1, "Repères de bornes (bande imprimée)", "", "X1"); }
    ajoute(1, "Barrette de terre (PE), cuivre, 8 bornes", "", "PE");
    // les presse-étoupes : un par câble qui sort
    const pe = new Map(), ajP = (t) => pe.set(t, (pe.get(t) || 0) + 1);
    if (res.arrivee && res.arrivee.S) ajP(presse(res.arrivee.S));
    for (const d of res.departs || []) if (d.relie) ajP(presse(d.S || 1.5));
    const terrain = new Set(bornesTout.filter((b) => !b.puissance && b.couleur !== "pe").map((b) => String(b.terrain).split(":")[0]));
    for (let k = 0; k < terrain.size; k++) ajP("M16");
    for (const [t, n] of [...pe].sort()) ajoute(n, `Presse-étoupe ${t} (${lieu})`, "", "");
    const th = res.thermique || {};
    if (th.Q > 0) { ajoute(1, `Ventilateur à filtre ${lieu}, au moins ${Math.max(5, Math.ceil(th.Q / 5) * 5)} m³/h`, "", ""); ajoute(1, "Grille de sortie à filtre", "", ""); }
    if (th.Qk > 0) ajoute(1, `Climatiseur d'armoire, au moins ${Math.ceil(th.Qk)} W de froid`, "", "");
    ajoute(1, "Étiquette « danger électrique » (porte)", "ISO 7010 W012", "");
    ajoute(1, "Plaque signalétique de l'équipement (tension, courant de pleine charge, court-circuit, n° de schéma)", "EN 60204-1 §16.4", "");
    const n = lay.rangees.reduce((t, r) => t + r.items.length, 0);
    ajoute(n, "Étiquettes de repère des appareils (plaque et porte)", "", "");
    if (lay.porte.items.length) ajoute(lay.porte.items.length, "Plaques gravées des appareils de la porte", "", "");
    ajoute(1, "Manchons de repérage des fils (lot)", "", "");
    ajoute(1, "Fil souple H07V-K : noir (puissance), rouge (commande ~), bleu (commande =), bleu clair (N), vert-jaune (PE)", "", "");
    return L;
  }

  // les étiquettes à imprimer : le repère de chaque appareil de la plaque, les plaques gravées de la porte, les repères des bornes
  function etiquettes(lay) {
    const L = [];
    for (const r of lay.rangees) for (const it of r.items) L.push({ sorte: "plaque", rep: it.refs.join(" + "), txt: it.nom });
    if (lay.porte.poignee) L.push({ sorte: "porte", rep: lay.porte.poignee.ref, txt: "COUPURE GÉNÉRALE" });
    for (const it of lay.porte.items) L.push({ sorte: "porte", rep: it.ref, txt: String(it.lib || "").toUpperCase() });
    for (const b of lay.bornier.flatMap((x) => x.bornes)) L.push({ sorte: "borne", rep: `X1:${b.n}`, txt: b.terrain || "" });
    return L;
  }

  const API = { ENVELOPPES, etiquettes, KMD, LRDD, FUSD, TRD, elements, bornes, porteDe, essayer, implanter, dessinAppareil, dessinPorte, svgPorte, svgInterieur, svgPlan, svgRelief, materiel, largeurBorne, presse };
  if (node) module.exports = API; else g.SchemasImplantation = API;
})(typeof window !== "undefined" ? window : globalThis);
