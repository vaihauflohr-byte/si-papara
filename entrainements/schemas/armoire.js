/* =====================================================================
   Schéma simu — DIMENSIONNER L'ARMOIRE selon les normes (4 décembre)
   Olivier : « Tiens compte de toutes les normes adéquates pour constituer, par exemple, une armoire électrique avec tous
   ses composants, comment dimensionner ses composants et tout ça. »
   analyser(schéma, netlist, hypothèses) lit le schéma dessiné (ce qui est relié à quoi) et, pour l'armoire qu'il décrit :
   - chaque départ (moteur, résistance chauffante) : son courant (plaque, ou tableau des catalogues), sa protection contre les
     surcharges (relais thermique ou disjoncteur-moteur : plage, réglage Ir = In), contre les courts-circuits (fusibles aM
     coordonnés au relais, ou disjoncteur-moteur et son pouvoir de coupure), son contacteur (AC-3, ou AC-1), son câble
     (EN 60204-1 tableau 6, chute de tension ≤ 5 %, PE) ; et il compare avec ce qui est dessiné (réglages, calibres) ;
   - le sectionnement de l'alimentation (EN 60204-1 §5.3 : type, courant, pouvoir de coupure, poignée, cadenas, hauteur ;
     la borne PE §5.2 ; la porte §6.2.2) ;
   - le circuit de commande (§9.1 : transformateur à enroulements séparés, 277 V au plus ; sa puissance : puissance d'appel,
     méthode Legrand, EN 61558-2-2 ; ses protections §7.2.4 ; une borne de chaque bobine sur le côté relié à la terre §9.4.3.1 ;
     l'alimentation 24 V continu) ;
   - les boutons, les voyants et l'arrêt d'urgence (§10.2, §10.3, §10.7, EN ISO 13850), les conducteurs (§13.2, tableau 5) ;
   - l'enveloppe (§11 : IP, hauteurs, porte ; une taille proposée ; l'échauffement d'après IEC TR 60890) ;
   - les vérifications avant la mise en service (§18).
   Chaque ligne cite sa règle et dit ✓ (conforme), ✗ (à corriger), ⚠ (à vérifier) ou ℹ (à savoir). Les références de
   catalogue (Schneider TeSys, Legrand) sont des exemples : la notice du matériel choisi fait foi.
   Articles : NF EN 60204-1 (2018, = IEC 60204-1:2016). Aucun accès à la page ici : marche aussi dans Node (essais).
   ===================================================================== */
(function (g) {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const M = node ? require("./modele.js") : g.SchemasModele;
  const FO = node ? (() => { try { return require("./folio.js"); } catch (e) { return null; } })() : null;
  const foJs = () => FO || g.SchemasFolio || null;
  const IMPL = node ? (() => { try { return require("./implantation.js"); } catch (e) { return null; } })() : null;
  const impJs = () => IMPL || g.SchemasImplantation || null;

  const R3 = Math.sqrt(3), U = 400, V = 230;
  const arr = (x, d) => { const k = Math.pow(10, d == null ? 2 : d); return Math.round(x * k) / k; };
  const fr = (x, d) => (Number.isFinite(x) ? String(arr(x, d == null ? 2 : d)).replace(".", ",") : "—");
  const fA = (x) => fr(x, x < 1 ? 2 : x < 100 ? 1 : 0) + " A";
  const fS = (S) => fr(S, 2) + " mm²";
  const nat = (a, b) => String(a).localeCompare(String(b), "fr", { numeric: true, sensitivity: "base" });

  /* ---------- les tableaux (normes et catalogues) ---------- */
  // courant assigné indicatif des moteurs asynchrones triphasés 4 pôles sous 400 V (IEC 60947-4-1, annexe G ; catalogues) : [kW, A]
  const IN_400 = [[0.06, 0.2], [0.09, 0.3], [0.12, 0.44], [0.18, 0.6], [0.25, 0.85], [0.37, 1.1], [0.55, 1.5], [0.75, 1.9], [1.1, 2.7], [1.5, 3.6],
    [2.2, 4.9], [3, 6.5], [4, 8.5], [5.5, 11.5], [7.5, 15.5], [11, 22], [15, 29], [18.5, 35], [22, 41], [30, 55], [37, 66], [45, 80], [55, 97], [75, 132], [90, 160]];
  // disjoncteurs-moteurs (Schneider TeSys GV2ME, GV3P) : référence, plage de réglage Ir (A), déclenchement magnétique (A), Icu sous 400 V (kA)
  const GV = [["GV2ME01", 0.1, 0.16, 1.5, 100], ["GV2ME02", 0.16, 0.25, 2.4, 100], ["GV2ME03", 0.25, 0.4, 5, 100], ["GV2ME04", 0.4, 0.63, 8, 100],
    ["GV2ME05", 0.63, 1, 13, 100], ["GV2ME06", 1, 1.6, 22.5, 100], ["GV2ME07", 1.6, 2.5, 33.5, 100], ["GV2ME08", 2.5, 4, 51, 100], ["GV2ME10", 4, 6.3, 78, 100],
    ["GV2ME14", 6, 10, 138, 100], ["GV2ME16", 9, 14, 170, 15], ["GV2ME20", 13, 18, 223, 15], ["GV2ME21", 17, 23, 327, 15], ["GV2ME22", 20, 25, 327, 15],
    ["GV2ME32", 24, 32, 416, 10], ["GV3P40", 30, 40, 560, 50], ["GV3P50", 37, 50, 700, 50], ["GV3P65", 48, 65, 910, 50], ["GV3P73", 62, 73, 1120, 50], ["GV3P80", 70, 80, 1120, 50]];
  // relais thermiques (Schneider TeSys LRD, classe 10A) : référence, plage (A), calibre aM le plus gros que le constructeur associe au relais (coordination)
  const LRD = [["LRD01", 0.1, 0.16, 0.25], ["LRD02", 0.16, 0.25, 0.5], ["LRD03", 0.25, 0.4, 1], ["LRD04", 0.4, 0.63, 1], ["LRD05", 0.63, 1, 2], ["LRD06", 1, 1.6, 2],
    ["LRD07", 1.6, 2.5, 4], ["LRD08", 2.5, 4, 6], ["LRD10", 4, 6, 8], ["LRD12", 5.5, 8, 12], ["LRD14", 7, 10, 12], ["LRD16", 9, 13, 16], ["LRD21", 12, 18, 20],
    ["LRD22", 16, 24, 25], ["LRD32", 23, 32, 40], ["LRD35", 30, 38, 40], ["LRD350", 37, 50, 63], ["LRD365", 48, 65, 80], ["LRD3363", 63, 80, 100], ["LRD3365", 80, 104, 125]];
  // contacteurs (Schneider TeSys D) : référence, Ie en AC-3 sous 400 V (A), moteur en AC-3 sous 400 V (kW), Ie en AC-1 (A), bobine,
  // résistance d'un pôle (mΩ, pour l'échauffement), largeur (mm)
  const LC1D = [["LC1D09", 9, 4, 25, "LXD1", 2.5, 45], ["LC1D12", 12, 5.5, 25, "LXD1", 2.5, 45], ["LC1D18", 18, 7.5, 32, "LXD1", 2.5, 45],
    ["LC1D25", 25, 11, 40, "LXD1", 2, 45], ["LC1D32", 32, 15, 50, "LXD1", 2, 45], ["LC1D38", 38, 18.5, 50, "LXD1", 2, 45],
    ["LC1D40A", 40, 18.5, 60, "LXD3", 1.5, 55], ["LC1D50A", 50, 22, 80, "LXD3", 1.5, 55], ["LC1D65A", 65, 30, 80, "LXD3", 1.5, 55],
    ["LC1D80", 80, 37, 125, "LX1D6", 0.8, 85], ["LC1D95", 95, 45, 125, "LX1D6", 0.8, 85]];
  // bobines en alternatif 50 Hz : puissance d'appel (VA, cos φ 0,75), de maintien (VA, cos φ 0,3), échauffement (W) ; en continu (W)
  const BOB = { LXD1: { a: 70, m: 7, w: 2.5, dc: 5.4 }, LXD3: { a: 160, m: 15, w: 4.5, dc: 22 }, LX1D6: { a: 200, m: 20, w: 8, dc: 22 } };
  const CODES = { "24~": "B7", "48~": "E7", "110~": "F7", "230~": "P7", "400~": "V7", "24=": "BD" };   // le code de la tension de la bobine (LC1D09P7 : 230 V ~)
  const AM = [0.25, 0.5, 1, 2, 4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
  const GG = [0.5, 1, 2, 4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
  const DISJ = [0.5, 1, 2, 3, 4, 6, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
  const INTER = [16, 20, 25, 32, 40, 63, 80, 100, 125, 160, 250];   // interrupteurs-sectionneurs (A)
  const tailleFus = (c) => (c <= 25 ? "10×38" : c <= 50 ? "14×51" : "22×58");
  const porteFus = (c) => (c <= 25 ? 32 : c <= 50 ? 50 : 125);
  // EN 60204-1 tableau 6 : courant admissible Iz (A) des conducteurs en cuivre isolés PVC, air ambiant à 40 °C
  const SECTIONS = [0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
  const IZ = {
    B1: [8.6, 10.3, 13.5, 18.3, 24, 31, 44, 59, 77, 96, 117, 149, 180, 208],
    B2: [8.5, 10.1, 13.1, 17.4, 23, 30, 40, 54, 70, 86, 103, 130, 156, 179],
    C: [9.8, 11.7, 15.2, 21, 28, 36, 50, 66, 84, 104, 125, 160, 194, 225],
    E: [10.4, 12.4, 16.1, 22, 30, 37, 52, 70, 88, 110, 133, 171, 207, 240] };
  const POSES = { B1: "B1 : fils isolés dans un conduit ou une goulotte", B2: "B2 : câble dans un conduit ou une goulotte", C: "C : câble fixé sur une paroi", E: "E : câble sur un chemin de câbles perforé" };
  // EN 60204-1 tableau D.1 : coefficient de température de l'air (PVC)
  const KTEMP = [[30, 1.15], [35, 1.08], [40, 1], [45, 0.91], [50, 0.82], [55, 0.71], [60, 0.58]];
  const kTemp = (t) => { for (const [tt, k] of KTEMP) if (t <= tt + 1e-9) return k; return 0.5; };   // la température du tableau juste au-dessus
  const peDe = (S) => (S <= 16 ? S : S <= 35 ? 16 : S / 2);   // EN 60204-1 tableau 1 (et IEC 60364-5-54)
  const RHO = 0.01851 * 1.2, LAM = 0.08e-3;   // cuivre PVC en service (Ω·mm²/m), réactance (Ω/m) : comme le calcul de l'installation
  // transformateurs de commande Legrand (guide 2020, EN 61558-2-2) : puissance nominale (VA), puissance instantanée admissible à cos φ 0,5 (VA)
  const PIA = [[40, 55], [63, 90], [100, 150], [160, 270], [250, 420], [400, 980], [630, 1000], [1000, 2000], [1600, 9100]];
  // enveloppes (IEC TR 60890) : k (W/m²·K) ; surface d'échange S (m²) selon la pose, H, L, P en m
  const MATIERES = { tole: { k: 5.5, nom: "tôle d'acier peinte" }, polyester: { k: 3.5, nom: "polyester" }, inox: { k: 3.7, nom: "inox" }, alu: { k: 12, nom: "aluminium" } };
  const POSES_ENV = {
    mur: { nom: "fixée contre un mur", S: (H, L, P) => 1.4 * L * (H + P) + 1.8 * P * H, f: "S = 1,4·L·(H + P) + 1,8·P·H" },
    isolee: { nom: "posée au sol, dégagée de tous côtés", S: (H, L, P) => 1.8 * H * (L + P) + 1.4 * L * P, f: "S = 1,8·H·(L + P) + 1,4·L·P" },
    rangee: { nom: "au milieu d'une rangée, contre un mur", S: (H, L, P) => 1.4 * L * (H + P) + P * H, f: "S = 1,4·L·(H + P) + P·H" } };
  const LIEUX = { atelier: { ip: "IP54", nom: "atelier : poussières, projections d'eau" }, sec: { ip: "IP32", nom: "local électrique propre et sec" },
    lavage: { ip: "IP55", nom: "lavé au jet d'eau" }, poussieres: { ip: "IP65", nom: "poussières fines" } };
  const ENVELOPPES = [[300, 250, 150], [400, 300, 200], [500, 400, 200], [600, 400, 250], [700, 500, 250], [800, 600, 300], [1000, 800, 300], [1200, 800, 300], [1800, 800, 400], [2000, 1200, 500]];
  const NORME = "EN 60204-1";

  /* ---------- les hypothèses (gardées avec le schéma : schema.armoire) ---------- */
  function valider(o) {
    o = o && typeof o === "object" ? o : {};
    const num = (v, min, max, d) => { const n = Number(v); return v !== "" && v != null && Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
    const a = { icc: num(o.icc, 0.5, 100, 10), ta: num(o.ta, 10, 60, 32), ti: num(o.ti, 25, 70, 40), L: num(o.L, 1, 500, 10),
      pose: POSES[o.pose] ? o.pose : "B2", lieu: LIEUX[o.lieu] ? o.lieu : "atelier", mat: MATIERES[o.mat] ? o.mat : "tole", penv: POSES_ENV[o.penv] ? o.penv : "mur", env: null, moteurs: {} };
    if (o.env && typeof o.env === "object") { const h = num(o.env.h, 200, 2400, 0), l = num(o.env.l, 200, 2400, 0), p = num(o.env.p, 100, 1000, 0); if (h && l && p) a.env = { h, l, p }; }
    if (o.moteurs && typeof o.moteurs === "object") for (const k of Object.keys(o.moteurs).slice(0, 80)) {
      const r = String(k).replace(/[^\w.\-]/g, "").slice(0, 12), x = o.moteurs[k] || {}; if (!r) continue;
      const q = {}, i = num(x.in, 0.05, 2000, 0), L = num(x.L, 0.5, 1000, 0);
      if (i) q.in = arr(i, 2); if (L) q.L = arr(L, 1);
      if (q.in || q.L) a.moteurs[r] = q;
    }
    a.transfos = {};
    if (o.transfos && typeof o.transfos === "object") for (const k of Object.keys(o.transfos).slice(0, 20)) {
      const r = String(k).replace(/[^\w.\-]/g, "").slice(0, 12), va = num((o.transfos[k] || {}).va, 10, 10000, 0);
      if (r && va) a.transfos[r] = { va: Math.round(va) };
    }
    // l'armoire finale (implantation.js) : le rangement fait à la main (des rangées de repères d'appareils), la hauteur du bas de l'armoire (m)
    if (Array.isArray(o.rangement)) {
      const R = o.rangement.slice(0, 20).map((r) => (Array.isArray(r) ? r.slice(0, 60).map((c) => String(c == null ? "" : c).replace(/[\u0000-\u001f<>"&]/g, "").slice(0, 40)).filter(Boolean) : [])).filter((r) => r.length);
      if (R.length) a.rangement = R;
    }
    const hb = num(o.hbas, 0, 2.5, null); if (hb != null) a.hbas = arr(hb, 2);
    return a;
  }

  /* ---------- petites fonctions de choix ---------- */
  function inTableau(P) {   // P (kW) → In sous 400 V (A) : la valeur du tableau, ou au prorata entre deux puissances
    P = Number(P); if (!(P > 0)) return null;
    const T = IN_400;
    if (P < T[0][0]) return { In: arr((T[0][1] * P) / T[0][0], 2), exact: false };
    for (let i = 0; i < T.length; i++) {
      if (Math.abs(T[i][0] - P) < 1e-9) return { In: T[i][1], exact: true };
      if (T[i][0] > P) { const [p0, i0] = T[i - 1], [p1, i1] = T[i]; return { In: arr(i0 + ((i1 - i0) * (P - p0)) / (p1 - p0), 2), exact: false }; }
    }
    const [pl, il] = T[T.length - 1]; return { In: arr((il * P) / pl, 1), exact: false };
  }
  // la plage qui contient I (relais, disjoncteur-moteur) ; s'il y en a deux, celle où I est le plus près du milieu
  function plage(L, I) {
    const ok = L.filter((x) => x[1] <= I + 1e-9 && I <= x[2] + 1e-9);
    if (!ok.length) return null;
    const ec = (x) => Math.abs(I - (x[1] + x[2]) / 2) / (x[2] - x[1]);
    return ok.reduce((b, x) => (ec(x) < ec(b) ? x : b));
  }
  const auDessus = (L, I) => L.find((c) => c >= I - 1e-9) || null;
  const auDessous = (L, I) => { let r = null; for (const c of L) if (c <= I + 1e-9) r = c; return r; };
  const contacteur = (I, ac1) => LC1D.find((c) => (ac1 ? c[3] : c[1]) >= I - 1e-9) || null;
  function section(I, pose, ta, min) {
    const k = kTemp(ta), col = IZ[pose] || IZ.B2;
    for (let i = 0; i < SECTIONS.length; i++) { if (SECTIONS[i] < (min || 0) - 1e-9) continue; const iz = col[i] * k; if (iz >= I - 1e-9) return { S: SECTIONS[i], iz: arr(iz, 1), iz0: col[i], k }; }
    return null;
  }
  const chute = (I, L, S, cos, mono) => (100 * (mono ? 2 : R3) * I * L * ((RHO * cos) / S + LAM * Math.sqrt(1 - cos * cos))) / (mono ? V : U);
  // la puissance d'un transformateur de commande (méthode Legrand) : charges = [{ m : maintien, a : appel (VA), v : voyant (VA) }]
  function puissanceTransfo(charges) {
    const Pm = charges.reduce((t, c) => t + (c.m || 0), 0), Pv = charges.reduce((t, c) => t + (c.v || 0), 0), Pa = Math.max(0, ...charges.map((c) => c.a || 0));
    const Pap = 0.8 * (Pm + Pv + Pa), Pperm = 0.8 * (Pm + Pv), mini = PIA.find((q) => q[1] >= Pap - 1e-9 && q[0] >= Pperm - 1e-9) || null;
    return { Pm, Pv, Pa, Pap, Pperm, mini, Pmin: mini ? mini[0] : 0 };
  }

  /* ---------- le graphe de puissance : ce que traversent les courants, du réseau aux récepteurs ---------- */
  function paires(pc, P) {
    const n = (k) => Array.from({ length: k }, (_, i) => [String(2 * i + 1), String(2 * i + 2)]);
    switch (pc.type) {
      case "poles": return n(+P.n === 4 ? 4 : 3);
      case "sectionneur": case "disj_moteur": case "thermique": return n(3);
      case "inter_sect": return n(+P.poles === 4 ? 4 : 3);
      case "disjoncteur": case "mesure": return n(Math.max(1, Math.min(4, P.poles | 0)));
      case "differentiel": return n(Math.max(2, Math.min(4, P.poles | 0)));
      case "fusible": return [["a", "b"]];
      case "ssr": return [["1", "2"]];
      case "variateur": case "demarreur": return [["L1", "U"], ["L2", "V"], ["L3", "W"]];
      case "self3": return [["E1", "S1"], ["E2", "S2"], ["E3", "S3"]];
      case "transfo3": return [["1U", "2U"], ["1V", "2V"], ["1W", "2W"]];
      default: return null;
    }
  }
  function graphe(s, net) {
    const N = net.borne, nd = (pc, b) => { const k = N[pc.id + ":" + b]; return k == null ? -1 : k; };
    const aretes = [], src = new Set(), pe = new Set(), neutre = new Set(), zero = new Set();
    for (const pc of s.pieces) {
      const P = M.parametres(pc);
      if (pc.type === "reseau") {
        for (const b of ["L1", "L2", "L3"]) if (nd(pc, b) >= 0) src.add(nd(pc, b));
        if (nd(pc, "PE") >= 0) pe.add(nd(pc, "PE")); if (nd(pc, "N") >= 0) neutre.add(nd(pc, "N"));
        continue;
      }
      if (pc.type === "alim") {
        const k = nd(pc, "a"); if (k < 0) continue;
        if (/^L[123]?$/.test(P.pot)) src.add(k); else if (P.pot === "PE") pe.add(k); else if (P.pot === "N") neutre.add(k); else if (P.pot === "0V") zero.add(k);
        continue;
      }
      const L = paires(pc, P); if (!L) continue;
      L.forEach(([x, y], i) => { const a = nd(pc, x), b = nd(pc, y); if (a >= 0 && b >= 0 && a !== b) aretes.push({ pc, i, a, b }); });
    }
    const parNoeud = new Map(), ajoute = (k, e) => { if (!parNoeud.has(k)) parNoeud.set(k, []); parNoeud.get(k).push(e); };
    for (const e of aretes) { ajoute(e.a, e); ajoute(e.b, e); }
    const dist = new Map(), file = [...src];
    for (const k of src) dist.set(k, 0);
    for (let i = 0; i < file.length; i++) {
      const n = file[i], d = dist.get(n);
      for (const e of parNoeud.get(n) || []) { const m = e.a === n ? e.b : e.a; if (!dist.has(m)) { dist.set(m, d + 1); file.push(m); } }
    }
    return { nd, aretes, parNoeud, dist, src, pe, neutre, zero };
  }
  // les appareils entre ces nœuds (les bornes d'un récepteur) et le réseau : ceux des plus courts chemins, avec leur distance au
  // récepteur ; les « ponts » : des pôles de contacteur posés sur ces bornes dont l'autre côté ne mène pas au réseau (étoile)
  function chaine(G, nets) {
    const app = new Map(), ponts = new Map(), dl = new Map(), file = [];
    for (const n of nets) if (n >= 0 && G.dist.has(n) && !dl.has(n)) { dl.set(n, 0); file.push(n); }
    for (let i = 0; i < file.length; i++) {
      const n = file[i], d = G.dist.get(n);
      for (const e of G.parNoeud.get(n) || []) {
        const m = e.a === n ? e.b : e.a;
        if (G.dist.get(m) !== d - 1) continue;
        if (!app.has(e.pc.id)) app.set(e.pc.id, { pc: e.pc, d: dl.get(n) });
        if (!dl.has(m)) { dl.set(m, dl.get(n) + 1); file.push(m); }
      }
    }
    for (const n of nets) if (n >= 0) for (const e of G.parNoeud.get(n) || []) {
      if (e.pc.type !== "poles" || app.has(e.pc.id)) continue;
      const m = e.a === n ? e.b : e.a;
      if (!(G.dist.get(m) < G.dist.get(n))) ponts.set(e.pc.id, e.pc);
    }
    return { app, ponts };
  }

  /* ---------- les départs : moteurs et résistances, ce qui les alimente, le courant de chaque appareil ---------- */
  const GROUPES = { moteur: [["U", "V", "W"]], moteur6: [["U1", "V1", "W1"], ["U2", "V2", "W2"]], moteur2v: [["1U", "1V", "1W"], ["2U", "2V", "2W"]], chauffage: [["a", "b"]] };
  function departs(s, G, hyp) {
    const L = [];
    for (const pc of s.pieces) {
      if (!GROUPES[pc.type]) continue;
      const P = M.parametres(pc), ref = pc.ref || "?", o = hyp.moteurs[ref] || {}, d = { pc, ref, type: pc.type, P: Number(P.puissance) || 0, L: o.L || hyp.L };
      if (pc.type === "chauffage") {
        d.U = String(P.tension) === "400~" ? 400 : String(P.tension) === "24~" ? 24 : 230;
        d.In = arr(((Number(P.puissance) || 0) * 1000) / d.U, 2); d.source = "calcul";
      } else {
        const t = inTableau(d.P || 2.2) || { In: 0, exact: false };
        d.In = o.in || t.In; d.source = o.in ? "plaque" : t.exact ? "tableau" : "prorata";
        if (pc.type === "moteur2v") { d.Pv = Number(P.pv) || 0; const tv = inTableau(d.Pv || 1) || { In: 0 }; d.Ipv = arr(o.in ? (tv.In * o.in) / (t.In || 1) : tv.In, 2); }
      }
      // les appareils de chaque groupe de bornes, et le courant que chacun voit pour ce départ
      const ch = GROUPES[pc.type].map((gr) => chaine(G, gr.map((b) => G.nd(pc, b))));
      const iG = pc.type === "moteur6" ? [d.In / R3, d.In / R3] : pc.type === "moteur2v" ? [d.Ipv, d.In] : [d.In];
      const iCommun = pc.type === "moteur2v" ? Math.max(d.Ipv, d.In) : d.In;
      const iPont = pc.type === "moteur6" ? d.In / 3 : d.In;
      d.app = new Map();   // pc.id → { pc, I, d (distance au récepteur), role }
      ch.forEach((c, k) => {
        for (const [id, x] of c.app) {
          const dans = ch.filter((c2) => c2.app.has(id)).length;
          const I = dans > 1 ? iCommun : iG[k];
          const role = ch.length < 2 ? "" : pc.type === "moteur6" ? (dans > 1 ? "ligne, In" : k ? "triangle, In/√3" : "U1 V1 W1, In/√3") : dans > 1 ? "les deux vitesses" : k ? "grande vitesse" : "petite vitesse";
          const v = d.app.get(id);
          if (!v || x.d < v.d) d.app.set(id, { pc: x.pc, I, d: Math.min(x.d, v ? v.d : Infinity), role });
        }
        for (const [id, p] of c.ponts) if (!d.app.has(id)) d.app.set(id, { pc: p, I: iPont, d: 0, role: pc.type === "moteur6" ? "étoile, In/3" : "1U 1V 1W reliées, grande vitesse" });
      });
      d.relie = GROUPES[pc.type].some((gr) => gr.some((bo) => G.dist.has(G.nd(pc, bo))));   // relié au réseau, même directement (sans appareil)
      L.push(d);
    }
    L.sort((a, z) => nat(a.ref, z.ref));
    // chaque appareil : la somme des courants des départs qu'il alimente
    const devs = new Map();
    for (const d of L) for (const [id, x] of d.app) {
      if (!devs.has(id)) devs.set(id, { pc: x.pc, I: 0, deps: [] });
      const v = devs.get(id); v.I += x.I; v.deps.push(d);
    }
    return { L, devs };
  }

  /* ---------- l'analyse ---------- */
  const SURCHARGE = /^(thermique|disj_moteur|variateur|demarreur)$/, CC = /^(sectionneur|fusible|disj_moteur|disjoncteur)$/, SECT = /^(inter_sect|sectionneur|disjoncteur|disj_moteur)$/;
  const BOBINES = /^(bobine|relais|tempo_travail|tempo_repos|telerupteur)$/;
  const ORGANES_CMD = /^(arret_urgence|selecteur|interrupteur|commutateur|fdc_no|fdc_nf|capteur|capteur3|pressostat|flotteur|thermostat)$/;
  const NOM_TYPE = { thermique: "relais thermique", disj_moteur: "disjoncteur-moteur", sectionneur: "sectionneur porte-fusibles", fusible: "fusible", disjoncteur: "disjoncteur",
    inter_sect: "interrupteur-sectionneur", variateur: "variateur", demarreur: "démarreur progressif", poles: "contacteur", differentiel: "interrupteur différentiel" };
  const tensionNom = (t) => (t === "24=" ? "24 V continu" : String(t || "").replace("~", " V ~"));

  function analyser(s, net, hyp) {
    net = net || M.netlist(s);
    hyp = valider(hyp || s.armoire);
    const G = graphe(s, net), D = departs(s, G, hyp), P = (pc) => M.parametres(pc);
    const out = { hyp, sections: [], reglages: [], refs: {}, compte: { ok: 0, ko: 0, av: 0 }, departs: [], transfos: [], lu: "" };
    const section_ = (id, titre, intro) => {
      const S = { id, titre, intro: intro || "", lignes: [] }; out.sections.push(S);
      return (rep, quoi, calc, choix, norme, etat, aide) => {
        S.lignes.push({ rep: rep || "", quoi: quoi || "", calc: calc || "", choix: choix || "", norme: norme || "", etat: etat || "info", aide: aide || "" });
        if (etat === "ok" || etat === "ko" || etat === "av") out.compte[etat]++;
      };
    };
    const parRef = new Map(); for (const pc of s.pieces) if (pc.ref) { if (!parRef.has(pc.ref)) parRef.set(pc.ref, []); parRef.get(pc.ref).push(pc); }
    const bobineDe = (ref) => (parRef.get(ref) || []).find((x) => x.type === "bobine");
    const moteurs = D.L.filter((d) => d.type !== "chauffage"), rel = D.L.filter((d) => d.relie);
    const reglage = (pc, cal, quoi) => { const avant = Number(P(pc).cal); if (!(Math.abs(avant - cal) < 1e-9)) out.reglages.push({ id: pc.id, ref: pc.ref || "", type: pc.type, avant, cal, quoi }); };
    const tailleKM = new Map();   // repère du contacteur → sa ligne du catalogue (pour sa bobine)
    const vu = new Set();         // les appareils déjà traités (communs à plusieurs départs)
    const lrdDe = new Map();      // relais thermique → sa plage (pour la coordination des fusibles)
    // pour l'implantation (implantation.js) : les appareils de chaque départ, et le relais thermique monté directement sous son
    // contacteur (ses bornes 1-3-5 sur les bornes 2-4-6 du contacteur) : les deux vont ensemble sur le rail
    out.chaines = D.L.map((d) => ({ ref: d.ref, type: d.type, P: d.P, app: [...d.app.values()].map((x) => ({ id: x.pc.id, ref: x.pc.ref || "", type: x.pc.type, I: arr(x.I, 2) })) }));
    out.sous = {};
    {
      const nb = (pc, b) => net.borne[pc.id + ":" + b], kms = s.pieces.filter((x) => x.type === "poles" && x.ref).sort((a, z) => nat(a.ref, z.ref)), pris = new Set();
      for (const f of s.pieces.filter((x) => x.type === "thermique" && x.ref).sort((a, z) => nat(a.ref, z.ref))) {
        if (pris.has(f.ref)) continue;
        const haut = ["1", "3", "5"].map((b) => nb(f, b)).filter((k) => k != null);
        const k = kms.find((km) => !out.sous[km.ref] && km.ref !== f.ref && ["2", "4", "6"].filter((b) => haut.indexOf(nb(km, b)) >= 0).length >= 2);
        if (k) { out.sous[k.ref] = f.ref; pris.add(f.ref); }
      }
    }

    /* 1. chaque départ */
    for (const d of D.L) {
      const mot = d.type !== "chauffage", In = d.In;
      const titre = mot ? `${d.ref} : moteur de ${fr(d.P)} kW${d.type === "moteur6" ? ", démarrage étoile-triangle" : d.type === "moteur2v" ? ` et ${fr(d.Pv)} kW, deux vitesses` : ""}`
        : `${d.ref} : résistance chauffante de ${fr(d.P)} kW sous ${d.U} V`;
      const ordre = [...d.app.values()].sort((a, z) => a.d - z.d || nat(a.pc.ref, z.pc.ref));
      const vus = new Set(), noms = [];
      for (const x of ordre) if (x.pc.type !== "mesure" && x.pc.type !== "self3") { const k = x.pc.ref || NOM_TYPE[x.pc.type] || x.pc.type; if (!vus.has(k)) { vus.add(k); noms.push(k); } }
      const intro = d.relie ? `Du récepteur au réseau : ${[d.ref].concat(noms).join(" ← ")} ← réseau.` : `${d.ref} n'est relié au réseau par aucun chemin : dessine sa puissance (sectionneur, contacteur, protection…) pour la dimensionner.`;
      const L = section_("d-" + d.ref, titre, intro);
      const od = { ref: d.ref, type: d.type, P: d.P, In, source: d.source, inTableau: mot ? (inTableau(d.P || 2.2) || { In: 0 }).In : In, L: d.L, relie: d.relie };
      out.departs.push(od);
      if (mot) {
        const src = d.source === "plaque" ? "la plaque du moteur (donnée)" : d.source === "tableau" ? `le tableau des catalogues (moteur 4 pôles de ${fr(d.P)} kW sous 400 V)` : `le tableau des catalogues, au prorata entre deux puissances`;
        let ch = `In = ${fA(In)}`;
        if (d.type === "moteur6") ch += ` ; dans un enroulement (triangle) : In/√3 = ${fA(In / R3)}`;
        if (d.type === "moteur2v") ch = `petite vitesse : ${fA(d.Ipv)} ; grande vitesse : ${fA(In)}`;
        L(d.ref, "Le courant du moteur (In)", `d'après ${src}${d.source === "plaque" ? "" : " ; la plaque du moteur fait foi"}`, ch, "EN 60947-4-1 (annexe G)", "info");
      } else L(d.ref, "Le courant de la résistance", `I = P / U = ${fr(d.P * 1000, 0)} W / ${d.U} V`, `I = ${fA(In)}`, "", "info");
      if (!d.relie) continue;

      // surcharges
      const surch = ordre.filter((x) => SURCHARGE.test(x.pc.type));
      if (mot && !surch.length) {
        if (d.P > 0.5) L(d.ref, "La protection contre les surcharges", "obligatoire pour un moteur de plus de 0,5 kW", "ajoute un relais thermique (ou un disjoncteur-moteur)", NORME + " §7.3.1", "ko", "Le moteur peut chauffer (trop chargé, bloqué, une phase coupée) sans que rien ne coupe.");
        else L(d.ref, "La protection contre les surcharges", "conseillée même au-dessous de 0,5 kW", "un relais thermique ou un disjoncteur-moteur", NORME + " §7.3.1", "av");
      }
      for (const x of surch) {
        const pc = x.pc, partage = (D.devs.get(pc.id) || { deps: [] }).deps.length > 1, Ir = x.I, r1 = Ir < 1 ? 2 : 1;
        if (pc.type === "thermique" || pc.type === "disj_moteur") {
          if (partage) { L(pc.ref, `La protection contre les surcharges (${NOM_TYPE[pc.type]})`, `${pc.ref} est sur le chemin de ${D.devs.get(pc.id).deps.map((q) => q.ref).join(" et ")}`, "un relais (ou un disjoncteur-moteur) par moteur", NORME + " §7.3.1", "ko"); continue; }
          const cat = plage(pc.type === "thermique" ? LRD : GV, Ir), cal = Number(P(pc).cal);
          const reg = arr(Ir, r1), tol = Math.max(0.08 * Ir, 0.05), tol2 = Math.max(0.15 * Ir, 0.1), ou = /^U1/.test(x.role) ? ", dans les enroulements : In/√3" : x.role ? `, ${x.role}` : "";
          const choix = cat ? `${cat[0]} (${fr(cat[1])} à ${fr(cat[2])} A), réglé à ${fA(reg)}` : `réglé à ${fA(reg)} (hors des plages du catalogue)`;
          if (cat) { out.refs[pc.ref] = cat[0]; if (pc.type === "thermique") lrdDe.set(pc.id, cat); }
          let etat = "ok", aide = "";
          if (!(cal > 0)) { etat = "ko"; aide = `Donne son réglage : ${fA(reg)}.`; }
          else if (cal > Ir + tol) { etat = cal > Ir + tol2 ? "ko" : "av"; aide = `Réglé à ${fA(cal)} sur le schéma : trop haut, le moteur peut chauffer sans que ${pc.ref} coupe. Règle-le à ${fA(reg)}.`; }
          else if (cal < Ir - tol) { etat = cal < Ir - tol2 ? "ko" : "av"; aide = `Réglé à ${fA(cal)} sur le schéma : trop bas, ${pc.ref} couperait en marche normale. Règle-le à ${fA(reg)}.`; }
          else aide = `Réglé à ${fA(cal)} sur le schéma.`;
          if (etat !== "ok" && mot && d.source !== "plaque") aide += " (Si la plaque du moteur donne un autre In, écris-le dans les hypothèses.)";
          if (etat !== "ok") reglage(pc, reg, "réglage Ir");
          L(pc.ref, `La protection contre les surcharges (${NOM_TYPE[pc.type]}${ou})`, `réglage Ir = le courant qui le traverse = ${fA(Ir)} ; sa plage doit contenir ce réglage`, choix, NORME + " §7.3 ; EN 60947-4-1", etat, aide);
        } else L(pc.ref, `La protection contre les surcharges (${NOM_TYPE[pc.type]})`, `sa protection thermique électronique, réglée sur In = ${fA(In)} (paramètre ItH)`, `le ${NOM_TYPE[pc.type]} protège le moteur`, NORME + " §7.3", "ok");
      }

      if (!mot) {
        const th = s.pieces.filter((x) => x.type === "thermostat"), reg = s.pieces.some((x) => x.type === "regulateur");
        L(th.map((x) => x.ref).join(", ") || d.ref, "La protection contre une température anormale", "un chauffage qui s'emballe (régulation en panne) doit être détecté et coupé : thermostat de sécurité, à réarmement manuel", th.length ? "thermostat de sécurité dessiné" : reg ? "ajoute un thermostat de sécurité (la régulation seule ne suffit pas)" : "ajoute un thermostat de sécurité",
          NORME + " §7.4", th.length ? "ok" : "av");
      }

      // courts-circuits
      const cc = ordre.filter((x) => CC.test(x.pc.type));
      if (!cc.length) L(d.ref, "La protection contre les courts-circuits", "chaque conducteur actif doit être protégé", mot ? "ajoute des fusibles aM (sectionneur porte-fusibles) ou un disjoncteur-moteur" : "ajoute des fusibles gG ou un disjoncteur", NORME + " §7.2.3", "ko");
      else {
        const x = cc[0], pc = x.pc, dev = D.devs.get(pc.id), I = dev.I, deps = dev.deps, commun = deps.length > 1;
        if (!vu.has(pc.id)) {
          vu.add(pc.id);
          const qui = commun ? ` (commun à ${deps.map((q) => q.ref).join(", ")} : ${fA(I)} en tout)` : "";
          if (pc.type === "sectionneur" || pc.type === "fusible") {
            const cal = Number(P(pc).cal), tousMot = deps.every((q) => q.type !== "chauffage");
            if (tousMot) {
              // aM : au moins le courant (il ne fond pas en marche), au plus celui que le constructeur associe au relais thermique (coordination)
              const relais = deps.map((q) => [...q.app.values()].find((y) => y.pc.type === "thermique")).filter(Boolean).map((y) => plage(LRD, y.I)).filter(Boolean);
              const max = relais.length ? Math.min(...relais.map((r) => r[3])) : null, mini = auDessus(AM, I);
              const conseil = max != null && max >= mini ? max : mini;
              const choix = conseil ? `fusibles aM ${fr(conseil)} A, taille ${tailleFus(conseil)}${pc.type === "sectionneur" ? ` (porte-fusibles ${porteFus(conseil)} A)` : ""}` : "au-delà du catalogue";
              let etat = "ok", aide = "";
              const regle = max != null ? `aM : calibre ≥ ${fA(I)} (il ne fond pas en marche) et ≤ ${fr(max)} A, le calibre que le constructeur associe au relais thermique (sinon un court-circuit peut abîmer le relais et le contacteur)` : `aM : le calibre normalisé juste au-dessus de ${fA(I)} (l'aM supporte le démarrage du moteur)`;
              if (!(cal > 0)) { etat = "ko"; aide = `Donne le calibre des fusibles : ${fr(conseil)} A.`; }
              else if (cal < I - 1e-9) { etat = "ko"; aide = `Fusibles de ${fr(cal)} A sur le schéma : plus petits que ${fA(I)}, ils fondraient en marche.`; }
              else if (max != null && cal > max + 1e-9) { etat = "av"; aide = `Fusibles de ${fr(cal)} A sur le schéma : plus gros que les ${fr(max)} A que Schneider associe à ce relais (vérifie le tableau de coordination du constructeur de ton relais).${commun ? " Avec une protection commune à plusieurs départs, c'est souvent le cas : mieux vaut des fusibles (ou un disjoncteur-moteur) par départ." : ""}`; }
              else if (max == null && cal > 2 * I && cal > auDessus(AM, 2 * I)) { etat = "av"; aide = `Fusibles de ${fr(cal)} A sur le schéma : bien plus gros que le courant (${fA(I)}) ; vérifie le tableau de coordination du constructeur.`; }
              else aide = `Fusibles de ${fr(cal)} A sur le schéma.`;
              if (conseil && etat !== "ok") reglage(pc, conseil, "calibre des fusibles");
              if (conseil) out.refs[pc.ref] = pc.type === "sectionneur" ? `porte-fusibles 3P ${tailleFus(conseil)}, aM ${fr(conseil)} A` : `aM ${fr(conseil)} A ${tailleFus(conseil)}`;
              L(pc.ref, `La protection contre les courts-circuits (${NOM_TYPE[pc.type]})${qui}`, regle, choix, NORME + " §7.2 ; EN 60269", etat, aide);
            } else {
              const conseil = auDessus(GG, I);
              let etat = "ok", aide = `Fusibles de ${fr(cal)} A sur le schéma.`;
              if (!(cal > 0) || cal < I - 1e-9) { etat = "ko"; aide = cal > 0 ? `Fusibles de ${fr(cal)} A : plus petits que ${fA(I)}.` : ""; reglage(pc, conseil, "calibre des fusibles"); }
              L(pc.ref, `La protection contre les courts-circuits (${NOM_TYPE[pc.type]})${qui}`, `gG : le calibre normalisé juste au-dessus de ${fA(I)}`, `fusibles gG ${fr(conseil)} A`, NORME + " §7.2 ; EN 60269", etat, aide);
            }
            L(pc.ref, "Le pouvoir de coupure des fusibles", `au moins le courant de court-circuit présumé (${fr(hyp.icc)} kA)`, "fusibles aM ou gG : 100 kA ou plus", NORME + " §7.2.9", hyp.icc <= 100 ? "ok" : "ko");
          } else if (pc.type === "disj_moteur") {
            const cat = plage(GV, x.I);
            if (cat) {
              const ok = cat[4] >= hyp.icc;
              L(pc.ref, `La protection contre les courts-circuits (disjoncteur-moteur)${qui}`, `son déclenchement magnétique coupe les courts-circuits ; son pouvoir de coupure Icu doit être ≥ ${fr(hyp.icc)} kA (Icc présumé)`,
                `${cat[0]} : magnétique ${fr(cat[3])} A, Icu ${cat[4] >= 100 ? "100 kA ou plus" : cat[4] + " kA"} sous 400 V`, NORME + " §7.2.9 ; EN 60947-2", ok ? "ok" : "ko",
                ok ? "" : `Icu = ${cat[4]} kA < ${fr(hyp.icc)} kA : prends un modèle à plus fort pouvoir de coupure (GV2P, GV3P), ou des fusibles en amont (association).`);
            }
          } else if (pc.type === "disjoncteur") {
            const cal = Number(P(pc).cal), conseil = auDessus(DISJ, I), ok = cal >= I - 1e-9;
            L(pc.ref, `La protection contre les courts-circuits (disjoncteur)${qui}`, `calibre ≥ ${fA(I)}${mot ? " ; courbe D (le démarrage direct appelle 6 à 8 In)" : " ; courbe C"} ; pouvoir de coupure ≥ ${fr(hyp.icc)} kA`,
              `disjoncteur ${fr(conseil)} A${mot ? " courbe D" : " courbe C"}`, NORME + " §7.2 ; EN 60947-2", ok ? "ok" : "ko", ok ? `Calibre ${fr(cal)} A sur le schéma.` : `Calibre ${fr(cal)} A : trop petit.`);
            if (!ok) reglage(pc, conseil, "calibre");
          }
        }
        if (commun && pc.type !== "disj_moteur") L(d.ref, "Les fils du départ, derrière une protection commune", `${pc.ref} protège aussi d'autres départs : les fils de ${d.ref} doivent supporter le court-circuit jusqu'à ce que ${pc.ref} coupe`, "vérifier la contrainte thermique (k²S² ≥ I²t)", NORME + " §7.2.8", "info");
      }

      // contacteurs (et variateur, démarreur)
      for (const x of ordre.filter((y) => y.pc.type === "poles")) {
        const pc = x.pc, dev = D.devs.get(pc.id), ac1 = dev.deps.every((q) => q.type === "chauffage"), I = dev.I;
        const c = contacteur(I, ac1);
        if (c) { const old = tailleKM.get(pc.ref); if (!old || c[1] > old[1]) tailleKM.set(pc.ref, c); }
        const role = x.role;
        const bob = bobineDe(pc.ref), code = bob ? CODES[String(P(bob).tension)] : "";
        if (c) out.refs[pc.ref] = c[0] + (code || "");
        L(pc.ref, `Le contacteur${role ? " (" + role + ")" : ""}`, ac1 ? `catégorie AC-1 (résistances) : Ie ≥ ${fA(I)}` : `catégorie AC-3 (moteur à cage) : Ie sous 400 V ≥ ${fA(I)}`,
          c ? `${c[0]}${code ? code : ""} : ${ac1 ? c[3] + " A en AC-1" : c[1] + " A, " + fr(c[2]) + " kW en AC-3"}${bob ? ", bobine " + tensionNom(P(bob).tension) : ""}` : "au-delà du catalogue", "EN 60947-4-1", c ? "ok" : "av");
      }
      for (const x of ordre.filter((y) => y.pc.type === "ssr")) {
        L(x.pc.ref, "Le relais statique", `courant assigné (AC-51, résistances) ≥ ${fA(x.I)}, avec une marge ; il chauffe (environ 1 W par ampère) : sur un radiateur`, `relais statique de ${fr(auDessus([10, 25, 40, 50, 75, 90], 1.5 * x.I) || 90)} A sur radiateur`, "EN 62314 ; EN 60947-4-3", "info");
      }
      for (const x of ordre.filter((y) => y.pc.type === "variateur" || y.pc.type === "demarreur")) {
        L(x.pc.ref, `Le ${NOM_TYPE[x.pc.type]}`, `sa puissance doit être au moins celle du moteur (${fr(d.P)} kW) ; sa notice donne la protection à mettre en amont`, `${x.pc.type === "variateur" ? "variateur" : "démarreur"} de ${fr(d.P)} kW ou plus, réglé sur In = ${fA(In)}`, "EN 61800-5-1", "info");
      }

      // câble
      const nbF = d.type === "moteur6" || d.type === "moteur2v" ? 6 : mot ? 3 : 2;
      const Ic = d.type === "moteur6" ? In / R3 : In, Lm = d.L;
      const sc = section(Ic, hyp.pose, hyp.ta, 1.5);
      if (sc) {
        const du = chute(Ic, Lm, sc.S, mot ? 0.8 : 1, !mot && d.U === 230);
        const cable = mot ? `câble ${nbF + 1}G${fr(sc.S)} (${nbF} conducteurs + PE vert-jaune de ${fS(peDe(sc.S))})` : `câble 3G${fr(sc.S)} (phase, neutre ou phase, PE)`;
        L(d.ref, "Le câble du récepteur (armoire → récepteur)", `pose ${hyp.pose}, air à ${fr(hyp.ta)} °C : I'z = Iz × K = ${fr(sc.iz0)} × ${fr(sc.k)} = ${fr(sc.iz)} A ≥ ${fA(Ic)}${d.type === "moteur6" ? " (In/√3 par conducteur)" : ""} ; 1,5 mm² au moins pour la puissance (usage)`,
          cable, NORME + " §12.4 (tableau 6), tableau 1", "ok");
        L(d.ref, "La chute de tension dans ce câble", `ΔU = √3·I·L·(ρ·cos φ / S + λ·sin φ) / U = ${fr(du)} % pour ${fr(Lm)} m (cos φ ${mot ? "0,8" : "1"}) ; avec celle d'avant l'armoire, 5 % au plus jusqu'au récepteur`,
          `ΔU = ${fr(du)} %`, NORME + " §12.5", du <= 5 ? (du <= 3 ? "ok" : "av") : "ko", du > 5 ? "Prends la section au-dessus, ou rapproche l'armoire." : du > 3 ? "Peu de marge pour la chute de tension d'avant l'armoire." : "");
        d.S = sc.S; d.Ic = Ic; od.S = sc.S;
      } else L(d.ref, "Le câble du récepteur", `courant ${fA(Ic)}`, "au-delà du tableau 6 : voir la norme NF C 15-100", NORME + " §12.4", "av");
    }

    /* 2. le sectionnement de l'alimentation */
    {
      const L = section_("sect", "Le sectionnement de l'alimentation, l'arrivée", "Un appareil, en tête de l'armoire, sépare toute la machine du réseau pour travailler dessus en sécurité.");
      const tetes = rel.length ? [...D.devs.values()].filter((v) => SECT.test(v.pc.type) && rel.every((q) => q.app.has(v.pc.id))) : [];
      const distTete = (v) => { const b = G.aretes.filter((e) => e.pc.id === v.pc.id); return Math.min(...b.map((e) => Math.min(G.dist.get(e.a) || 0, G.dist.get(e.b) || 0))); };
      tetes.sort((a, z) => distTete(a) - distTete(z));
      const T = tetes[0], ITot = rel.reduce((t, q) => t + (q.type === "moteur6" ? q.In : q.type === "moteur2v" ? Math.max(q.In, q.Ipv) : q.In), 0);
      if (!rel.length) L("", "Le sectionnement de l'alimentation", "aucun départ relié au réseau dans ce schéma", "", NORME + " §5.3", "info");
      else if (!T) L("", "Le dispositif de sectionnement de l'alimentation", "un seul appareil, commun à tous les départs, en tête de l'armoire", "ajoute un interrupteur-sectionneur cadenassable (ou un disjoncteur apte au sectionnement) entre le réseau et les départs", NORME + " §5.3.1", "ko");
      else {
        const pc = T.pc, t = pc.type;
        if (t === "sectionneur") {
          const pre = (parRef.get(pc.ref) || []).some((x) => x.type === "contact_no" || x.type === "contact_nf");
          L(pc.ref, "Son type", "un sectionneur seul ne doit pas couper en charge : son contact de pré-coupure ouvre la commande (les contacteurs) avant ses pôles", pre ? "sectionneur porte-fusibles avec contact de pré-coupure" : "ajoute son contact de pré-coupure en tête de la commande, ou prends un interrupteur-sectionneur AC-23B",
            NORME + " §5.3.2 ; EN 60947-3", pre ? "ok" : "ko");
        } else if (t === "inter_sect") L(pc.ref, "Son type", "il coupe en charge (catégorie AC-23B : moteurs)", "interrupteur-sectionneur AC-23B", NORME + " §5.3.2 ; EN 60947-3", "ok");
        else L(pc.ref, "Son type", "un disjoncteur peut servir s'il est apte au sectionnement (marqué sur l'appareil)", NOM_TYPE[t] + " apte au sectionnement", NORME + " §5.3.2 ; EN 60947-2", "ok");
        // le courant à couper : le plus gros moteur calé, plus les autres en marche
        const mots = rel.filter((q) => q.type !== "chauffage"), gros = mots.reduce((b, q) => (!b || q.In > b.In ? q : b), null);
        const Id = gros ? 6 * gros.In : 0, autres = ITot - (gros ? gros.In : 0), Ic = Id + autres;
        const Ie = Math.max(ITot, Ic / 8), choix = auDessus(INTER, Ie);
        L(pc.ref, "Le courant qu'il fait passer", rel.length > 1 ? `la somme des courants des départs : ${rel.map((q) => fA(q.In)).join(" + ")} = ${fA(ITot)}` : `le courant du départ : ${fA(ITot)}`, `au moins ${fA(ITot)}`, NORME + " §5.3.3", "info");
        if (gros) L(pc.ref, "Le courant qu'il doit pouvoir couper", `le plus gros moteur calé (${gros.ref} : Id ≈ 6 In = ${fA(Id)}) plus les autres en marche (${fA(autres)}) = ${fA(Ic)}`,
          t === "inter_sect" ? `interrupteur-sectionneur d'au moins ${choix ? choix + " A" : fA(Ie)} (en AC-23, il coupe 8 fois son courant)` : t === "sectionneur" ? "c'est la commande (pré-coupure) qui coupe ce courant, par les contacteurs" : "un disjoncteur coupe ce courant",
          NORME + " §5.3.3", "info");
        L(pc.ref, "Sa poignée", "à l'extérieur, positions O et I ; NOIRE ou GRISE (rouge sur fond jaune seulement s'il sert aussi d'arrêt d'urgence) ; cadenassable en position O", "poignée extérieure, cadenassable", NORME + " §5.3.3", "info");
        L(pc.ref, "La hauteur de sa poignée", "entre 0,6 m et 1,9 m au-dessus du sol (1,7 m au plus conseillé)", "vers 1,2 à 1,6 m", NORME + " §5.3.4", "info");
        out.tete = pc.ref; out.teteId = pc.id;
      }
      if (rel.length) {
        const sa = section(ITot, hyp.pose, hyp.ta, 1.5);
        out.arrivee = { I: arr(ITot, 2), S: sa ? sa.S : 0 };
        if (sa) L("", "Le câble d'arrivée et la borne PE", `Ib = ${fA(ITot)} (sans foisonnement) ; pose ${hyp.pose}, ${fr(hyp.ta)} °C`, `au moins ${fS(sa.S)} ; borne PE pour ${fS(peDe(sa.S))} au moins (marquée PE)`, NORME + " §5.1, §5.2 (tableau 1)", "info");
        L("", "Le courant de court-circuit à l'arrivée", `hypothèse : Icc présumé = ${fr(hyp.icc)} kA (donné par la note de calcul ou par le distributeur)`, "tout appareil qui coupe un court-circuit doit avoir un pouvoir de coupure au moins égal", NORME + " §7.2.9", "info");
        L("", "La porte et les parties sous tension", "porte verrouillée avec le sectionnement (ou ouverte seulement avec une clé ou un outil) ; ce qui reste sous tension porte ouverte (en amont du sectionneur) est couvert, IPXXB au moins", "écran sur les bornes d'arrivée", NORME + " §6.2.2", "info");
      }
    }

    /* 3. le circuit de commande */
    const transfos = s.pieces.filter((x) => x.type === "transfo"), alims24 = s.pieces.filter((x) => x.type === "alim24");
    const machine = moteurs.length > 0 || s.pieces.some((x) => /^(bobine|relais|tempo_travail|tempo_repos|automate|variateur|demarreur|module)$/.test(x.type));
    const charges = [];   // { pc, ref, nom, t (tension), m (maintien VA), a (appel VA), v (voyant VA), w (W dans l'armoire), dc (W en continu) }
    {
      for (const pc of s.pieces) {
        const p = P(pc), t = String(p.tension || "");
        if (pc.type === "bobine") {
          const c = tailleKM.get(pc.ref) || LC1D[0], b = BOB[c[4]];
          charges.push({ pc, ref: pc.ref, nom: `bobine de ${pc.ref} (${c[0]})`, t, m: b.m, a: b.a, w: b.w, dc: b.dc, km: true });
        } else if (BOBINES.test(pc.type)) charges.push({ pc, ref: pc.ref, nom: pc.type === "telerupteur" ? "télérupteur" : `relais ${pc.ref}`, t, m: pc.type === "telerupteur" ? 5 : 7, a: pc.type === "telerupteur" ? 20 : 70, w: 2.5, dc: 5.4 });
        else if (pc.type === "voyant") charges.push({ pc, ref: pc.ref, nom: `voyant ${pc.ref}`, t, v: 1, w: 1, dc: 1 });
        else if (pc.type === "electrovanne") charges.push({ pc, ref: pc.ref, nom: `électrovanne ${pc.ref}`, t, m: 5, a: 10, w: 0, dc: 5 });
        else if (pc.type === "frein") charges.push({ pc, ref: pc.ref, nom: `frein ${pc.ref}`, t, m: 40, a: 40, w: 0, dc: 40 });
        else if (pc.type === "mn") charges.push({ pc, ref: pc.ref, nom: `bobine MN de ${pc.ref}`, t, m: 8, a: 8, w: 1, dc: 5 });
        else if (pc.type === "avertisseur") charges.push({ pc, ref: pc.ref, nom: `avertisseur ${pc.ref}`, t, m: 15, a: 15, w: 0, dc: 10 });
        else if (pc.type === "automate") charges.push({ pc, ref: pc.ref, nom: `automate ${pc.ref}`, t: p.alim === "230" ? "230~" : "24=", m: 30, a: 30, w: 8, dc: 10 });
        else if (pc.type === "alim24") charges.push({ pc, ref: pc.ref, nom: `alimentation ${pc.ref || "24 V"}`, t: "230~", m: 35, a: 35, w: 6 });
        else if (pc.type === "capteur3") charges.push({ pc, ref: pc.ref, nom: `capteur ${pc.ref}`, t: "24=", dc: 0.4 });
        else if (pc.type === "module") charges.push({ pc, ref: pc.ref, nom: `module de sécurité ${pc.ref}`, t: String(p.tension || "24="), m: 3, a: 3, w: 2, dc: 2 });
      }
      const L = section_("cmd", "Le circuit de commande", "Les bobines, les voyants, l'automate : leur alimentation, sa puissance, ses protections.");
      if (!machine) L("", "Ce schéma", "pas de moteur ni de contacteur : l'EN 60204-1 vise l'équipement électrique des machines", "pour un tableau d'habitation ou de bâtiment : NF C 15-100 (Fichier → Calcul de l'installation)", "NF C 15-100", "info");
      // le côté relié à la terre : neutre, 0 V, PE, la borne 0 des secondaires, le − des alimentations 24 V ; et ce qu'on atteint par une protection
      const Z = new Set([...G.neutre, ...G.zero, ...G.pe]);
      for (const T of transfos) { const s1 = G.nd(T, "s1"), s2 = G.nd(T, "s2"); if (G.pe.has(s2) && !G.pe.has(s1)) Z.add(s2); else if (s1 >= 0) Z.add(s1); }
      for (const A of alims24) { const k = G.nd(A, "M"); if (k >= 0) Z.add(k); }
      for (let encore = true; encore;) { encore = false; for (const e of G.aretes) if (/^(fusible|disjoncteur|differentiel|mesure|inter_sect|sectionneur)$/.test(e.pc.type) && Z.has(e.a) !== Z.has(e.b)) { Z.add(e.a); Z.add(e.b); encore = true; } }
      const prot = (n) => (n < 0 ? [] : s.pieces.filter((x) => /^(fusible|disjoncteur|sectionneur)$/.test(x.type) && M.bornesAbs(x).some((b) => G.nd(x, b.id) === n)));
      const calDe = (x) => Number(P(x).cal) || 0, nomsProt = (L2) => L2.map((f) => `${f.ref} ${fr(calDe(f))} A`).join(", ");
      const ac = charges.filter((c) => /~$/.test(c.t)), dcs = charges.filter((c) => c.t === "24=");
      const demarreurs = moteurs.filter((q) => [...q.app.values()].some((x) => /^(poles|variateur|demarreur)$/.test(x.pc.type))).length;
      const appCmd = s.pieces.filter((x) => ORGANES_CMD.test(x.type)).length + (s.pieces.some((x) => x.type === "bp_no" || x.type === "bp_nf") ? 1 : 0);
      if (machine && !transfos.length && ac.some((c) => c.m || c.v)) {
        const n1 = demarreurs <= 1, n2 = appCmd <= 2, etat = n1 && n2 ? "ok" : n1 || n2 ? "av" : "ko";
        L("", "Le transformateur de commande", `exigé, sauf pour une machine à « un seul démarreur et/ou deux appareils de commande au plus » (un poste marche-arrêt compte pour un) ; ici : ${demarreurs} démarreur${demarreurs > 1 ? "s" : ""}, ${appCmd} appareil${appCmd > 1 ? "s" : ""} de commande`,
          etat === "ok" ? "permis sans transformateur ici (commande en 230 V entre phase et neutre)" : "un transformateur de commande à enroulements séparés (par exemple 400 V / 24 V)", NORME + " §9.1.1", etat,
          etat === "ok" ? "" : (etat === "av" ? "Cas limite : la dispense est discutable ici. " : "") + "Il isole la commande du réseau : un défaut à la terre ne peut ni mettre la machine en marche, ni empêcher son arrêt.");
        const pr = s.pieces.filter((x) => (x.type === "fusible" || x.type === "disjoncteur") && !D.devs.has(x.id));
        L(pr.map((x) => x.ref).join(", "), "La protection du circuit de commande", "un fusible (ou un disjoncteur) dans la phase, au départ de la commande ; il protège les fils de commande (1 mm² : I'z ≈ 10 A)", pr.length ? nomsProt(pr) : "ajoute un fusible de 2 à 6 A dans la phase",
          NORME + " §7.2.4", pr.length ? (pr.every((f) => calDe(f) <= 10) ? "ok" : "av") : "ko", pr.length && !pr.every((f) => calDe(f) <= 10) ? "Plus de 10 A : prends des fils de commande plus gros, ou un calibre plus petit." : "");
      }
      for (const T of transfos) {
        const p = P(T), U2 = Number(p.sec) || 24, U1 = Number(p.prim) || 400, tt = U2 + "~";
        const sur = ac.filter((c) => c.t === tt);
        L(T.ref, "Le transformateur de commande", "à enroulements séparés (le secondaire n'est pas relié au primaire)", `transformateur ${U1} V / ${U2} V, EN 61558-2-${U2 <= 50 ? "6 (sécurité)" : "2"}`, NORME + " §9.1.1", "ok");
        L(T.ref, "La tension de commande", "277 V au plus quand elle vient d'un transformateur", `${U2} V ~`, NORME + " §9.1.2", U2 <= 277 ? "ok" : "ko");
        const { Pm, Pv, Pa, Pap, Pperm, mini, Pmin } = puissanceTransfo(sur);
        const imp = hyp.transfos[T.ref], Pn = imp ? imp.va : Pmin;
        const grp = new Map(); for (const c of sur) { const k = c.km ? "bobine de contacteur " + c.nom.replace(/^.*\((.*)\)$/, "$1") : c.nom.replace(/ [A-Z]+\d*.*$/, "").replace(/ de .*$/, ""); grp.set(k, (grp.get(k) || 0) + 1); }
        const detail = sur.length ? `Sur ce secondaire : ${[...grp].map(([k, n]) => (n > 1 ? n + " × " : "") + k).join(", ")}.` : `Aucun appareil en ${U2} V ~ n'est dessiné.`;
        L(T.ref, "Sa puissance (méthode de la puissance d'appel)", `ΣPm (maintien) = ${fr(Pm, 1)} VA, ΣPv (voyants) = ${fr(Pv, 1)} VA, Pa (appel du plus gros) = ${fr(Pa, 1)} VA ; P appel = 0,8 × (ΣPm + ΣPv + Pa) = ${fr(Pap, 1)} VA à cos φ 0,5 ; en permanence 0,8 × (ΣPm + ΣPv) = ${fr(Pperm, 1)} VA`,
          mini ? `${Pmin} VA au moins (sa puissance instantanée admissible à cos φ 0,5 : ${mini[1]} VA ≥ ${fr(Pap, 0)} VA)${imp ? ` ; choisi : ${imp.va} VA` : ""}` : "au-delà du tableau : voir le constructeur", "EN 61558-2-2 ; guide Legrand",
          !mini ? "av" : imp && imp.va < Pmin ? "ko" : "ok", (imp && imp.va < Pmin ? `${imp.va} VA : trop petit. ` : "") + detail);
        if (Pn) out.refs[T.ref] = `${Pn} VA ${U1}/${U2} V`;
        out.transfo = { ref: T.ref, Pn, Pmin, U1, U2, Pap }; out.transfos.push(out.transfo);
        // le côté relié à la terre, la protection du secondaire et celle du primaire
        const s1 = G.nd(T, "s1"), s2 = G.nd(T, "s2"), p1 = G.nd(T, "p1"), p2 = G.nd(T, "p2");
        const terre = G.pe.has(s1) ? s1 : G.pe.has(s2) ? s2 : -1;
        L(T.ref, "Un côté du secondaire relié au circuit de protection (PE)", "un défaut à la masse fait alors couper la protection au lieu de commander une bobine ; sinon : un contrôleur permanent d'isolement", terre >= 0 ? "relié au PE" : "relie la borne 0 du secondaire au PE (barrette fournie avec le transformateur)",
          NORME + " §9.4.3.1", terre >= 0 ? "ok" : "av");
        if (Pn) {
          const I2 = Pn / U2, I1 = Pn / U1, calMax = auDessous(GG, I2);
          const ps = terre === s1 ? prot(s2) : terre === s2 ? prot(s1) : [...new Set(prot(s1).concat(prot(s2)))];
          const cmax = ps.length ? Math.max(...ps.map(calDe)) : 0;
          let etat = "ok", aide = "";
          if (!ps.length) { etat = "ko"; aide = "Aucun fusible (ni disjoncteur) dessiné juste après le secondaire."; }
          else if (cmax > I2 + 1e-9) {
            if (imp) { etat = "ko"; aide = `${fr(cmax)} A : trop gros pour un transformateur de ${Pn} VA, il ne le protège plus.`; }
            else { const besoin = cmax * U2, pn2 = (PIA.find((q) => q[0] >= besoin - 1e-9) || [0])[0]; etat = "av"; aide = `Avec ${fr(cmax)} A au secondaire, il faut un transformateur d'au moins ${fr(besoin, 0)} VA${pn2 ? ` (${pn2} VA)` : ""} ; avec ${Pn} VA, prends ${fr(calMax)} A.`; }
          }
          L(T.ref, "La protection du secondaire", `dans le conducteur qui n'est pas relié à la terre ; calibre ≤ le courant du secondaire I2 = ${Pn} VA / ${U2} V = ${fA(I2)}`,
            `fusible gG (ou disjoncteur) de ${fr(calMax)} A au plus${ps.length ? " ; dessiné : " + nomsProt(ps) : ""}`, NORME + " §7.2.4 ; EN 61558-1", etat, aide);
          const pp = [...new Set(prot(p1).concat(prot(p2)))];
          L(T.ref, "La protection du primaire", `à l'enclenchement, le courant d'appel atteint 25 fois I1 pendant 10 ms : fusibles aM ou disjoncteur courbe D, calibre ≥ I1 = ${Pn} VA / ${U1} V = ${fA(I1)}`,
            `aM ${fr(auDessus(AM, I1))} A (ou disjoncteur courbe D)${pp.length ? " ; dessiné : " + nomsProt(pp) : ""}`, NORME + " §7.2.7", pp.length ? (pp.every((f) => calDe(f) >= I1 - 1e-9) ? "ok" : "ko") : "info",
            pp.length ? "" : "Le primaire est protégé par la protection en amont (vérifie son calibre).");
        }
      }
      // l'alimentation 24 V continu
      if (dcs.length) {
        const W = dcs.reduce((t, c) => t + (c.dc || 0), 0), I = W / 24, conseil = auDessus([1, 2.5, 5, 10, 20], 1.25 * I) || 20;
        const marques = s.pieces.some((x) => x.type === "alim" && /^(\+24|0V)$/.test(String(P(x).pot)));
        const regle = `la somme des appareils en 24 V continu (bobines, automate, capteurs…) : ${fr(W, 1)} W, soit ${fA(I)} ; 25 % de marge`;
        if (alims24.length) L(alims24.map((x) => x.ref).join(", "), "L'alimentation 24 V continu", regle, `24 V continu, ${fr(conseil)} A`, "EN 61558-2-16 ; EN 61204", "ok");
        else if (marques) L("", "L'alimentation 24 V continu", regle, `non dessinée (repères +24 V et 0 V) : 24 V continu, ${fr(conseil)} A`, "EN 61558-2-16 ; EN 61204", "info");
        else L("", "L'alimentation 24 V continu", regle, "aucune source 24 V continu n'est dessinée", "EN 61558-2-16", "av");
      }
      // une borne de chaque bobine reliée directement au côté relié à la terre (0, N, 0 V)
      if (machine) {
        const viaTh = (n) => s.pieces.some((x) => /^contact_th_n[fo]$/.test(x.type) && [["a", "b"], ["b", "a"]].some(([u, v]) => G.nd(x, u) === n && Z.has(G.nd(x, v))));
        const bons = [], mauvais = [];
        for (const c of charges) {
          if (!/^(bobine|relais|tempo_travail|tempo_repos|telerupteur|voyant|electrovanne|mn|avertisseur)$/.test(c.pc.type)) continue;
          const a = G.nd(c.pc, "a"), b = G.nd(c.pc, "b"); if (a < 0 || b < 0) continue;
          if (Z.has(a) || Z.has(b) || viaTh(a) || viaTh(b)) bons.push(c.ref || c.nom); else mauvais.push(c);
        }
        if (bons.length) L([...new Set(bons)].sort(nat).join(", "), "Une borne de chaque bobine (et de chaque voyant) sur le côté relié à la terre", "les contacts entre l'autre borne et la phase ; seul un contact de relais de protection (95-96) peut être du côté terre", "câblé ainsi", NORME + " §9.4.3.1", "ok");
        for (const c of mauvais) L(c.ref, "Une borne sur le côté relié à la terre", "aucune de ses deux bornes n'est reliée directement au 0 (ou au neutre)", "mets ses contacts du côté de la phase, et relie son autre borne au 0", NORME + " §9.4.3.1", "ko", "Sinon, un défaut à la masse entre le contact et la bobine pourrait la commander.");
      }
      // la tension des bobines et des voyants
      const secs = new Set(transfos.map((T) => (Number(P(T).sec) || 24) + "~")), COIL = /^(bobine|relais|tempo_travail|tempo_repos|telerupteur|mn)$/, SIG = /^(voyant|electrovanne|avertisseur)$/;
      const kos = [], avs = [];
      for (const c of charges) {
        if (!c.t || c.t === "24=" || !(COIL.test(c.pc.type) || SIG.test(c.pc.type))) continue;
        if (transfos.length) { if (secs.has(c.t)) continue; if (c.t === "230~" || c.t === "400~") (COIL.test(c.pc.type) ? kos : avs).push(c); else kos.push(c); }
        else if (c.t !== "230~" && c.t !== "400~") kos.push(c);
      }
      const liste = (L2) => L2.map((c) => `${c.ref} : ${tensionNom(c.t)}`).join(" ; ");
      if (kos.length) L(kos.map((c) => c.ref).join(", "), "La tension des bobines (et des voyants)", transfos.length ? `la commande est en ${[...secs].map(tensionNom).join(" ou ")} (le secondaire du transformateur)` : "sans transformateur, la commande est en 230 V ~ (phase-neutre) ou en 400 V ~",
        liste(kos), NORME + " §9.1.1, §9.1.2", "ko", transfos.length ? "Une bobine doit être alimentée par le transformateur de commande : change sa tension." : "Il n'y a pas de transformateur pour cette tension : ajoute-le, ou change la tension de la bobine.");
      if (avs.length) L(avs.map((c) => c.ref).join(", "), "Des voyants (ou des actionneurs) pris sur le réseau", "ils ne passent pas par le transformateur de commande", liste(avs), NORME + " §9.1.1", "av", "Permis pour un voyant de présence tension ; sinon, mets-le sur le transformateur de commande.");
    }

    /* 4. boutons, voyants, arrêt d'urgence */
    {
      const L = section_("ihm", "Les boutons, les voyants, l'arrêt d'urgence", "Les couleurs ont un sens : tout le monde doit comprendre l'armoire au premier coup d'œil.");
      const aus = s.pieces.filter((x) => x.type === "arret_urgence");
      if (moteurs.length && !aus.length) L("", "L'arrêt d'urgence", "exigé par la directive Machines dès qu'il réduit le risque (presque toujours sur une machine qui a des moteurs)", "ajoute un arrêt d'urgence près de chaque poste de commande", NORME + " §10.7 ; EN ISO 13850", "av");
      for (const a of aus) L(a.ref, "L'arrêt d'urgence", "coup de poing ROUGE sur fond JAUNE, à accrochage (il reste enfoncé), contact à ouverture à manœuvre positive ; son réarmement ne remet pas la machine en marche", "coup de poing Ø 40 mm, rouge sur fond jaune", NORME + " §10.7 ; EN ISO 13850", "ok");
      const fct = (x) => { const n = String(P(x).nom || "").toLowerCase(); if (/r[ée]arm|acquit|reset/.test(n)) return "rearm"; if (/arr[eê]t|stop|extinct/.test(n)) return "arret"; if (/marche|d[ée]part|dcy|start/.test(n)) return "marche"; return x.type === "bp_nf" ? "arret" : "marche"; };
      const COUL = { marche: "vert", arret: "rouge", rearm: "bleu" };
      const grp = new Map();
      for (const b of s.pieces.filter((x) => x.type === "bp_no" || x.type === "bp_nf")) { const f = fct(b); if (!grp.has(f)) grp.set(f, []); grp.get(f).push(b.ref); }
      for (const [f, refs] of grp) {
        const reps = [...new Set(refs)].sort(nat).join(", ");
        if (f === "marche") L(reps, "Les boutons de marche", "BLANC conseillé ; GRIS, NOIR ou VERT permis ; jamais ROUGE", "vert sur l'armoire de l'atelier : permis", NORME + " §10.2.1", "ok");
        else if (f === "arret") L(reps, "Les boutons d'arrêt", "NOIR conseillé ; GRIS ou BLANC permis ; ROUGE permis, mais pas près d'un arrêt d'urgence ; jamais VERT", aus.length ? "rouge sur l'armoire : prends du noir, il y a un arrêt d'urgence" : "rouge sur l'armoire : permis",
          NORME + " §10.2.1", aus.length ? "av" : "ok", aus.length ? "Deux boutons rouges côte à côte : on peut les confondre en cas de danger." : "");
        else L(reps, "Les boutons de réarmement", "BLEU, BLANC, GRIS ou NOIR", "bleu", NORME + " §10.2.1", "ok");
      }
      // le sens d'un voyant, d'après son nom ; les couleurs du tableau 4 (le blanc : en cas de doute)
      const sens = (n) => (/urgence|danger/.test(n) ? "urgence" : /d[ée]faut|alarme|panne|anomal|d[ée]clench|surcharge|thermique|s[ée]curit[ée]|trop (haut|bas|plein)/.test(n) ? "defaut"
        : /sous tension|tension|[ée]nergie|pr[ée]sence|aliment/.test(n) ? "neutre" : /\baction\b|obligatoire|r[ée]arm|intervention/.test(n) ? "obligatoire"
        : /marche|service|fonctionn|tourne|en route|ouvert|autoris|pr[eê]t|normal|cycle/.test(n) ? "normal" : "");
      const ATTENDU = { urgence: ["rouge"], defaut: ["jaune", "orange", "rouge"], normal: ["vert"], obligatoire: ["bleu"], neutre: ["blanc", "vert"] };
      const DIT = { urgence: "ROUGE : urgence, état dangereux", defaut: "JAUNE (ou orange, ambre) : état anormal, une protection a déclenché ; ROUGE : panne, état dangereux", normal: "VERT : état normal (en marche, prêt)",
        obligatoire: "BLEU : une action de l'opérateur est obligatoire", neutre: "BLANC : information générale (sous tension) ; vert permis" };
      for (const v of s.pieces.filter((x) => x.type === "voyant").sort((a, z) => nat(a.ref, z.ref))) {
        const n = String(P(v).nom || "").toLowerCase(), c = String(P(v).couleur || "vert"), sn = sens(n);
        if (!sn) { L(v.ref, "La couleur du voyant", `${P(v).nom ? `« ${P(v).nom} » : sens non reconnu` : "il n'a pas de nom"} ; donne-lui le nom de ce qu'il signale (en marche, défaut, sous tension…)`, `${c}`, NORME + " §10.3.2", "info"); continue; }
        const bon = ATTENDU[sn].indexOf(c) >= 0, blanc = c === "blanc" && sn !== "urgence";
        L(v.ref, `La couleur du voyant « ${P(v).nom} »`, DIT[sn], bon ? c : `${c} → ${ATTENDU[sn][0]}`, NORME + " §10.3.2 (tableau 4)", bon ? "ok" : "av",
          bon ? "" : blanc ? "Le blanc est permis en cas de doute, mais la couleur du tableau est plus claire." : `D'après son nom, la couleur du tableau est ${ATTENDU[sn].slice(0, 2).join(" ou ")}.`);
      }
    }

    /* 5. les conducteurs */
    {
      const L = section_("fils", "Les conducteurs", "Leur couleur dit à quel circuit ils appartiennent ; chacun porte son repère à ses deux bouts.");
      L("", "Les couleurs", "puissance : NOIR ; commande en alternatif : ROUGE ; commande en continu : BLEU ; circuits laissés sous tension quand on coupe le sectionneur : ORANGE ; protection (PE) : VERT-JAUNE, rien d'autre ; neutre : BLEU CLAIR", "fils souples H07V-K de ces couleurs", NORME + " §13.2.2 à §13.2.4", "info");
      L("", "Le repérage", "chaque conducteur repéré à ses deux bouts, comme sur le schéma (bouton « Repérage » de la barre d'outils : les numéros de fils)", "manchons repères", NORME + " §13.2.1", "info");
      for (const d of D.L.filter((q) => q.relie && q.Ic)) {
        const si = section(d.Ic, "B1", Math.max(hyp.ti, 40), 1.5);
        if (si) L(d.ref, "Les fils de puissance dans l'armoire", `goulotte (pose B1), air de l'armoire à ${fr(Math.max(hyp.ti, 40))} °C : I'z = ${fr(si.iz)} A ≥ ${fA(d.Ic)} ; 0,75 mm² au moins (tableau 5), 1,5 mm² d'usage`, `${fS(si.S)} noir`, NORME + " §12.4, tableau 5", "info");
      }
      if (charges.some((c) => c.m || c.v)) L("", "Les fils de commande dans l'armoire", "0,2 mm² au moins dans une enveloppe (tableau 5) ; d'usage 0,75 ou 1 mm², protégés par le fusible de commande", "0,75 mm² (ou 1 mm²) rouge en alternatif, bleu en continu", NORME + " tableau 5", "info");
    }

    /* 6. l'enveloppe : l'implantation (implantation.js : rangement sur les rails, enveloppe, porte, profondeur), puis l'échauffement */
    {
      const L = section_("env", "L'enveloppe (l'armoire elle-même)", "Sa protection contre la poussière et l'eau, sa taille, ce qu'il y a sur sa porte, sa température, les hauteurs.");
      const lieu = LIEUX[hyp.lieu];
      L("", "Le degré de protection (IP)", `au moins IP22 ; ${lieu.nom} : ${lieu.ip}`, `enveloppe ${lieu.ip}, presse-étoupes du même IP`, NORME + " §11.3 ; EN 60529", "info");
      // les pertes de chaque appareil (W) : des ordres de grandeur d'après les catalogues
      const kmI = new Map(); for (const v of D.devs.values()) if (v.pc.type === "poles") kmI.set(v.pc.ref, Math.max(kmI.get(v.pc.ref) || 0, v.I));
      const vusKM = new Set();
      const pertesDe = (pc) => {
        const p = P(pc), dev = D.devs.get(pc.id), I = dev ? dev.I : 0;
        switch (pc.type) {
          case "poles": { if (vusKM.has(pc.ref)) return 0; vusKM.add(pc.ref); const c = tailleKM.get(pc.ref) || LC1D[0], Ik = kmI.get(pc.ref) || 0; return 3 * (c[5] / 1000) * Ik * Ik + BOB[c[4]].w; }
          case "thermique": { const r = plage(LRD, I) || LRD[8]; return I ? 3 * 1.5 * Math.pow(I / r[2], 2) : 1; }
          case "disj_moteur": { const r = plage(GV, I) || GV[8], gv3 = /^GV3/.test(r[0]); return I ? 3 * (gv3 ? 5 : 2.5) * Math.pow(I / r[2], 2) : 1.5; }
          case "sectionneur": { const c = Number(p.cal) || 10; return I ? (3 * 0.06 * I * I) / c : 0.5; }
          case "fusible": return I ? (0.06 * I * I) / (Number(p.cal) || 2) : 0.3;
          case "inter_sect": return 1;
          case "disjoncteur": { const n = Math.max(1, Math.min(4, p.poles | 0)), c = Number(p.cal) || 10; return n * 2 * Math.pow(Math.min(1, I / c), 2); }
          case "differentiel": return 1;
          case "transfo": { const tr = out.transfos.find((x) => x.ref === pc.ref); return 0.1 * ((tr && tr.Pn) || 100); }
          case "alim24": return 6;
          case "relais": case "telerupteur": case "tempo_travail": case "tempo_repos": return 2.5;
          case "module": case "rm4": case "cpi": return 3;
          case "ssr": return I ? 1.2 * I : 2;
          case "automate": return 8;
          case "variateur": case "demarreur": { const d = D.L.find((q) => q.app.has(pc.id)), kw = d ? d.P : 2.2; return pc.type === "variateur" ? 0.03 * kw * 1000 : 5; }
          case "voyant": return 1;
          case "regulateur": case "afficheur": return 3;
          default: return 0;
        }
      };
      out.pertes = {}; for (const pc of s.pieces) { const w = pertesDe(pc); if (w) out.pertes[pc.id] = arr(w, 2); }
      const IMP = impJs();
      const lay = IMP ? IMP.implanter(s, out, hyp, { net }) : null;
      if (lay) {
        out.implantation = lay;
        const E = lay.env, nR = lay.rangees.length, res20 = 1 - lay.taux;
        const plein = lay.rangees.map((r, i) => (r.plein ? i + 1 : 0)).filter(Boolean);
        L("", "La place sur les rails", `${nR} rangée${nR > 1 ? "s" : ""} d'appareils (${fr(lay.U, 0)} mm utiles par rail, goulottes de 40 mm entre elles) et ${lay.bornier.length} rail${lay.bornier.length > 1 ? "s" : ""} de bornes ; occupé à ${fr(100 * lay.taux, 0)} % (réserve ${fr(100 * res20, 0)} %, 20 % d'usage)${lay.manuel ? " ; rangement fait à la main" : ""}`,
          `${lay.genre} ${E.h} × ${E.l} × ${E.p} mm (H × L × P)${lay.propose ? ", le plus petit qui convient" : ", choisi"}`, "usage ; EN 61439-1", !lay.okRangs || !lay.okH ? "ko" : res20 < 0.2 - 1e-9 ? "av" : "ok",
          !lay.okRangs ? `Rangée${plein.length > 1 ? "s" : ""} ${plein.join(", ")} trop pleine${plein.length > 1 ? "s" : ""} : élargis l'armoire, ou passe un appareil sur une autre rangée.` : !lay.okH ? `Il manque ${fr(lay.hBesoin - lay.plaque.h, 0)} mm en hauteur : prends une armoire plus haute.` : res20 < 0.2 ? "Peu de place pour les modifications : une armoire au-dessus garde 20 % de réserve." : "Onglet « L'armoire finale » : la porte, l'intérieur, le relief.");
        const plusProfond = lay.rangees.flatMap((r) => r.items).reduce((b, it) => (!b || it.d > b.d ? it : b), null);
        L("", "La profondeur", `l'appareil le plus profond${plusProfond ? ` (${plusProfond.refs[0]}, ${fr(plusProfond.d, 0)} mm)` : ""} + 25 mm (plaque) + ${lay.porte.items.length ? "45 mm (appareils de la porte) + " : ""}10 mm de jeu = ${fr(lay.besoinP, 0)} mm`, `${E.p} mm`, "usage", lay.okP ? "ok" : "ko", lay.okP ? "" : `Prends une enveloppe d'au moins ${fr(lay.besoinP, 0)} mm de profondeur.`);
        if (lay.porte.items.length || lay.porte.poignee) L("", "Les appareils de la porte", `${lay.porte.items.length} appareil${lay.porte.items.length > 1 ? "s" : ""} de commande et de signalisation (Ø 22 au pas de 50 mm, l'arrêt d'urgence en haut à droite)${lay.porte.poignee ? ", la poignée du sectionneur" : ""}, le triangle « danger électrique », la plaque signalétique`,
          lay.porte.ok ? "ils tiennent sur la porte" : "la porte est trop petite", NORME + " §10, §16.2, §16.4", lay.porte.ok ? "ok" : "ko", lay.porte.ok ? "" : "Prends une armoire plus grande, ou mets les boutons dans une boîte à boutons à part (un pupitre).");
        if (lay.dehors.length) L(lay.dehors.map((x) => x.ref).join(", "), "Hors de l'armoire", "les récepteurs, les capteurs et les appareils du terrain se raccordent au bornier X1", lay.dehors.slice(0, 6).map((x) => `${x.ref} : ${x.nom}`).join(" ; ") + (lay.dehors.length > 6 ? "…" : ""), "", "info");
      }
      // l'échauffement (IEC TR 60890) : ΔT = P / (k · S)
      const env = lay ? [lay.env.h, lay.env.l, lay.env.p] : hyp.env ? [hyp.env.h, hyp.env.l, hyp.env.p] : [400, 300, 200];
      const Pdis = lay ? lay.P : 0, mat = MATIERES[hyp.mat], pe = POSES_ENV[hyp.penv];
      const S = pe.S(env[0] / 1000, env[1] / 1000, env[2] / 1000), dT = Pdis / (mat.k * S), Ti = hyp.ta + dT;
      const gros = lay ? lay.rangees.flatMap((r) => r.items).filter((x) => x.pertes >= 1).sort((a, z) => z.pertes - a.pertes).slice(0, 4).map((x) => `${x.refs[0]} ${fr(x.pertes, 1)} W`).join(", ") : "";
      L("", "La chaleur dégagée dans l'armoire", `somme des pertes des appareils, plus 10 % pour les fils : P ≈ ${fr(Pdis, 0)} W${gros ? " (" + gros + "…)" : ""}`, `P ≈ ${fr(Pdis, 0)} W`, "IEC TR 60890 ; EN 61439-1 §10.10", "info", "Ordres de grandeur : la notice de chaque appareil donne ses vraies pertes.");
      let etat = "ok", aide = "", choix = `Ti ≈ ${fr(Ti, 0)} °C ≤ ${fr(hyp.ti, 0)} °C`;
      out.thermique = { P: Pdis, S, k: mat.k, dT, Ti, Q: 0, Qk: 0 };
      if (Ti > hyp.ti + 0.5) {
        etat = "av";
        if (hyp.ta < hyp.ti) { const dTm = hyp.ti - hyp.ta, Q = (3.1 * (Pdis - mat.k * S * dTm)) / dTm; out.thermique.Q = Q; choix = `Ti ≈ ${fr(Ti, 0)} °C > ${fr(hyp.ti, 0)} °C : ventilateur à filtre d'au moins ${fr(Math.max(5, Math.ceil(Q / 5) * 5), 0)} m³/h`; aide = `Débit = 3,1 × (P − k·S·ΔT) / ΔT avec ΔT = ${fr(dTm, 0)} K (au niveau de la mer). Les filtres gardent l'IP54 ; le ventilateur en bas d'un côté, la grille de sortie en haut.`; }
        else { const Qk = Pdis + mat.k * S * (hyp.ta - hyp.ti); out.thermique.Qk = Qk; choix = `l'air de l'atelier (${fr(hyp.ta, 0)} °C) est déjà trop chaud : climatiseur d'armoire d'au moins ${fr(Qk, 0)} W`; aide = "Puissance froid = P + k·S·(Te − Ti)."; }
      }
      if (lay) lay.ventil = out.thermique.Q > 0;
      L("", "La température dans l'armoire", `${pe.nom} : ${pe.f} = ${fr(S, 2)} m² ; ${mat.nom} : k = ${fr(mat.k)} W/m²·K ; ΔT = P / (k·S) = ${fr(Pdis, 0)} / (${fr(mat.k)} × ${fr(S, 2)}) = ${fr(dT, 1)} K ; Ti = ${fr(hyp.ta, 0)} + ${fr(dT, 1)} °C`, choix, "IEC TR 60890", etat, aide);
      if (lay) {
        const h = lay.hauteurs, m = (x) => (x == null ? "—" : fr(x, 2) + " m"), ok = h.okApp && h.okBornes && h.okCmd && h.okPoignee;
        L("", "Les hauteurs au-dessus du sol", `bas de l'enveloppe à ${m(h.bas)}${hyp.hbas == null ? " (proposé)" : ""} : appareils de ${m(h.appBas)} à ${m(h.appHaut)} (entre 0,4 et 2 m) ; bornes à ${m(h.bornesBas)} (0,2 m au moins)${h.cmdBas != null ? ` ; organes de commande à ${m(h.cmdBas)} au plus bas (0,6 m au moins)` : ""}${h.poignee != null ? ` ; poignée du sectionneur à ${m(h.poignee)} (entre 0,6 et 1,9 m)` : ""}`,
          ok ? "les hauteurs conviennent" : "à corriger : change la hauteur de l'armoire", NORME + " §5.3.4, §10.1, §11.2.1", ok ? "ok" : "ko",
          ok ? "" : [!h.okApp ? "appareils hors de 0,4 à 2 m" : "", !h.okBornes ? "bornes sous 0,2 m" : "", !h.okCmd ? "commandes sous 0,6 m" : "", !h.okPoignee ? "poignée hors de 0,6 à 1,9 m" : ""].filter(Boolean).join(", ") + ".");
      }
      L("", "La porte", "sur la porte : seulement des appareils de commande, de signalisation, de mesure ou de refroidissement ; porte de 0,9 m de large au plus, charnières verticales, ouverture de 95° au moins ; le triangle « danger électrique » et la plaque signalétique (tension, courant de pleine charge, court-circuit, n° de schéma)", "boutons, voyants, poignée du sectionneur, plaques", NORME + " §11.2.1, §11.4, §16.2, §16.4", "info");
      out.enveloppe = { h: env[0], l: env[1], p: env[2], larg: lay ? lay.larg : 0, propose: lay ? lay.propose : false };
    }

    /* 7. les vérifications avant la mise en service */
    {
      const L = section_("verif", "Les vérifications avant la mise en service", "À faire et à noter (procès-verbal) avant de mettre la machine en service, et après chaque modification.");
      L("", "1. Continuité du circuit de protection", "entre la borne PE et chaque masse (moteurs, portes, rails) ; et l'impédance de boucle de défaut en schéma TN", "ohmmètre (courant d'essai de 0,2 à 10 A)", NORME + " §18.2", "info");
      L("", "2. Résistance d'isolement", "500 V continu entre les conducteurs de puissance (reliés entre eux) et le PE", "1 MΩ au moins", NORME + " §18.3", "info");
      L("", "3. Essai de tension", "tension d'essai entre les conducteurs et le PE (fait chez le constructeur)", "hors lycée", NORME + " §18.4", "info");
      L("", "4. Tensions résiduelles", "après coupure, les parties accessibles retombent sous 60 V", "en 5 s au plus (1 s pour les broches d'une fiche)", NORME + " §18.5, §6.2.4", "info");
      L("", "5. Essais de fonctionnement", "arrêt d'urgence, verrouillages, protections (relais thermique : bouton test), sens de rotation des moteurs", "chaque fonction, comme dans la simulation", NORME + " §18.6", "info");
    }
    out.lu = `${D.L.length ? D.L.map((d) => d.ref).join(", ") : "aucun départ"} ; ${transfos.length ? transfos.map((t) => t.ref).join(", ") + " (commande)" : "pas de transformateur de commande"}`;
    return out;
  }

  /* ---------- appliquer les réglages proposés au schéma (relais, disjoncteurs-moteurs, fusibles) ---------- */
  function appliquer(s, res) {
    let n = 0;
    for (const r of (res && res.reglages) || []) { const pc = s.pieces.find((x) => x.id === r.id); if (!pc) continue; pc.p = Object.assign({}, pc.p || {}, { cal: r.cal }); n++; }
    return n;
  }

  /* ---------- l'affichage ---------- */
  const SIGNE = { ok: "✓", ko: "✗", av: "⚠", info: "ℹ" }, TITRE_ETAT = { ok: "conforme", ko: "à corriger", av: "à vérifier", info: "à savoir" };
  function html(res, esc) {
    esc = esc || ((x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
    return res.sections.map((S) => `<section class="arm-sec" data-sec="${esc(S.id)}"><h3>${esc(S.titre)}</h3>${S.intro ? `<p class="discret">${esc(S.intro)}</p>` : ""}`
      + (S.lignes.length ? `<div class="nomen-defil"><table class="nomen arm-t"><colgroup><col class="c-e"><col class="c-r"><col class="c-q"><col class="c-c"><col class="c-x"><col class="c-n"></colgroup><thead><tr><th></th><th>Repère</th><th>Ce qu'on vérifie</th><th>Comment on choisit</th><th>Choix</th><th>Norme</th></tr></thead><tbody>${S.lignes.map((l) =>
        `<tr class="arm-${l.etat}"><td class="arm-e" title="${TITRE_ETAT[l.etat]}">${SIGNE[l.etat]}</td><td>${esc(l.rep)}</td><td>${esc(l.quoi)}</td><td>${esc(l.calc)}${l.aide ? `<br><small>${esc(l.aide)}</small>` : ""}</td><td><b>${esc(l.choix)}</b></td><td class="arm-n">${esc(l.norme)}</td></tr>`).join("")}</tbody></table></div>` : "")
      + "</section>").join("");
  }
  // une ligne par vérification, pour le dossier et le presse-papiers : [repère, ce qu'on vérifie, comment, choix, norme, état]
  function lignes(res) {
    const L = [];
    for (const S of res.sections) { L.push({ titre: S.titre }); for (const l of S.lignes) L.push([l.rep, l.quoi, l.calc + (l.aide ? " · " + l.aide : ""), l.choix, l.norme, SIGNE[l.etat]]); }
    return L;
  }
  function texte(res, sep) {
    sep = sep || "\t";
    const q = (x) => { const t = String(x == null ? "" : x); return sep === ";" && /[;"\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t.replace(/[\t\n]/g, " "); };
    const L = [["", "Repère", "Ce qu'on vérifie", "Comment on choisit", "Choix", "Norme"].map(q).join(sep)];
    for (const S of res.sections) { L.push(q(S.titre)); for (const l of S.lignes) L.push([SIGNE[l.etat], l.rep, l.quoi, l.calc + (l.aide ? " · " + l.aide : ""), l.choix, l.norme].map(q).join(sep)); }
    return L.join("\n");
  }
  const bilan = (res) => `${res.compte.ok} ✓ · ${res.compte.ko} ✗ · ${res.compte.av} ⚠`;

  const API = { IN_400, GV, LRD, LC1D, BOB, CODES, AM, GG, SECTIONS, IZ, KTEMP, POSES, PIA, MATIERES, POSES_ENV, LIEUX, ENVELOPPES,
    valider, inTableau, plage, contacteur, section, chute, kTemp, peDe, puissanceTransfo, graphe, chaine, departs, analyser, appliquer, html, lignes, texte, bilan, fr };
  if (node) module.exports = API; else g.SchemasArmoire = API;
})(typeof window !== "undefined" ? window : globalThis);
