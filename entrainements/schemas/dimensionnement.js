/* =====================================================================
   Atelier schémas — le CALCUL DE L'INSTALLATION (comme Caneco ou elec calc, en plus simple ; aucun accès à la page :
   marche aussi dans Node)
   Pour chaque départ d'un tableau : courant d'emploi Ib, calibre In de la protection, coefficient K = K1 × K2 × K3,
   courant I'z, section (tableau des courants admissibles, cuivre), chute de tension ΔU ; le câble d'arrivée (bilan
   de puissance, Boucherot) ; un étage de tableaux divisionnaires (leurs départs, leur bilan) ; les courants de
   court-circuit (méthode des impédances, U20 = 410 V) : Icc max à chaque jeu de barres, le pouvoir de coupure ; la
   protection des personnes : TT (différentiel, IΔn ≤ 50 V / RA), TN et IT (méthode conventionnelle, longueur maximale
   protégée) ; la sélectivité ampèremétrique ; la charge du transformateur ; le schéma unifilaire (SVG) et la note de
   calcul. La méthode de la NF C 15-100 (guide UTE C 15-105), avec les tableaux du guide Schneider, telle qu'on
   l'enseigne en BTS :
     Ib ≤ In ≤ Iz ; I'z = In / K (disjoncteur) ou k3 × In / K (fusible gG : k3 = 1,31 si In < 16 A, 1,10 sinon) ;
     ΔU = b (ρ1 L cos φ / S + λ L sin φ) Ib, b = 1 en triphasé, 2 en monophasé, ρ1 = 0,0225 Ω·mm²/m (cuivre),
     λ = 0,08 mΩ/m ; ΔU % = 100 ΔU / 230 V ; au plus 3 % pour l'éclairage, 5 % pour le reste (réseau public),
     6 % et 8 % derrière un poste de transformation privé (de l'origine de l'installation au récepteur).
     Icc = U20 / (√3 × Z), Z = √(R² + X²) en mΩ : réseau HTA Za = U20² / Scc (Xa = 0,995 Za, Ra = 0,1 Xa) ; transformateur
     Zt = ucc × U20² / Sn, Rt = Pcu × U20² / Sn², Xt = √(Zt² − Rt²) ; câble R = ρ0 × L / S (ρ0 = 0,01851 Ω·mm²/m à
     20 °C), X = 0,08 mΩ/m × L. Pouvoir de coupure ≥ Icc là où est la protection.
     Longueur maximale protégée (TN) : Lmax = 0,8 × U0 × S / (ρ × (1 + m) × Im), ρ = 0,0225, m = S / SPE, Im = 5, 10 ou
     20 In (courbes B, C, D) ; en IT (second défaut) : × √3 / 2 sans neutre, × 1 / 2 avec. TT : IΔn ≤ 50 V / RA.
   ===================================================================== */
(function (g) {
  "use strict";
  const U = 400, V = 230, RHO = 0.0225, LAMBDA = 0.00008, R3 = Math.sqrt(3);
  const SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
  // courants admissibles (A) des conducteurs en cuivre : 9 colonnes (NF C 15-100, guide Schneider) ; null : pas de valeur
  const IZ = [
    [15.5, 17.5, 18.5, 19.5, 22, 23, 24, 26, null],
    [21, 24, 25, 27, 30, 31, 33, 36, null],
    [28, 32, 34, 36, 40, 42, 45, 49, null],
    [36, 41, 43, 48, 51, 54, 58, 63, null],
    [50, 57, 60, 63, 70, 75, 80, 86, null],
    [68, 76, 80, 85, 94, 100, 107, 115, null],
    [89, 96, 101, 112, 119, 127, 138, 149, 161],
    [110, 119, 126, 138, 147, 158, 169, 185, 200],
    [134, 144, 153, 168, 179, 192, 207, 225, 242],
    [171, 184, 196, 213, 229, 246, 268, 289, 310],
    [207, 223, 238, 258, 278, 298, 328, 352, 377],
    [239, 259, 276, 299, 322, 346, 382, 410, 437],
    [null, 299, 319, 344, 371, 395, 441, 473, 504],
    [null, 341, 364, 392, 424, 450, 506, 542, 575],
    [null, 403, 430, 461, 500, 538, 599, 641, 679],
    [null, 464, 497, 530, 576, 621, 693, 741, 783],
  ];
  // la colonne (1 à 9) selon la lettre de la pose, l'isolant et le nombre de conducteurs chargés (3 en triphasé, 2 en monophasé)
  const COL = { B: { PVC3: 1, PVC2: 2, PR3: 4, PR2: 6 }, C: { PVC3: 2, PVC2: 4, PR3: 5, PR2: 7 }, E: { PVC3: 3, PVC2: 5, PR3: 6, PR2: 8 }, F: { PVC3: 4, PVC2: 6, PR3: 7, PR2: 9 } };
  // façons de poser : la lettre, le facteur K1 et la ligne du tableau K2 (circuits jointifs)
  const POSES = [
    { id: "conduit", lettre: "B", k1: 1, k2: "groupe", texte: "Fils dans un conduit ou une goulotte, au mur ou encastré" },
    { id: "conduit-cable", lettre: "B", k1: 0.9, k2: "groupe", texte: "Câble à plusieurs conducteurs dans un conduit" },
    { id: "vide", lettre: "B", k1: 0.95, k2: "groupe", texte: "Dans un faux plafond, un vide de construction ou un caniveau" },
    { id: "paroi-isolee", lettre: "B", k1: 0.77, k2: "groupe", texte: "Conduit dans une paroi isolée thermiquement" },
    { id: "mur", lettre: "C", k1: 1, k2: "mur", texte: "Câble fixé au mur ou posé sur une tablette pleine" },
    { id: "perfore", lettre: "E", k1: 1, k2: "perfore", texte: "Câble sur un chemin de câbles perforé" },
    { id: "echelle", lettre: "E", k1: 1, k2: "echelle", texte: "Câble sur une échelle à câbles ou des corbeaux" },
    { id: "mono", lettre: "F", k1: 1, k2: "perfore", texte: "Câbles à un seul conducteur sur un chemin de câbles perforé" },
  ];
  const POSE = {}; for (const p of POSES) POSE[p.id] = p;
  // K2 : circuits (ou câbles) posés côte à côte ; au-delà de 9, pas de réduction de plus (sauf encastrés ou dans des conduits)
  const VOISINS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20];
  const K2 = {
    groupe: { texte: "encastrés, noyés ou dans des conduits", v: [1, 0.8, 0.7, 0.65, 0.6, 0.57, 0.54, 0.52, 0.5, 0.45, 0.41, 0.38] },
    mur: { texte: "une seule couche, au mur ou sur une tablette pleine", v: [1, 0.85, 0.79, 0.75, 0.73, 0.72, 0.72, 0.71, 0.7] },
    perfore: { texte: "une seule couche, sur un chemin de câbles perforé", v: [1, 0.88, 0.82, 0.77, 0.75, 0.73, 0.73, 0.72, 0.72] },
    echelle: { texte: "une seule couche, sur une échelle à câbles ou des corbeaux", v: [1, 0.87, 0.82, 0.8, 0.8, 0.79, 0.79, 0.78, 0.78] },
  };
  // K3 : température de l'air autour du câble (30 °C : 1)
  const TEMPS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
  const K3 = { PVC: [1.22, 1.17, 1.12, 1.06, 1, 0.94, 0.87, 0.79, 0.71, 0.61, 0.5], PR: [1.15, 1.12, 1.08, 1.04, 1, 0.96, 0.91, 0.87, 0.82, 0.76, 0.71] };
  const ISOLANTS = { PR: "PR (polyéthylène réticulé, câble U1000 R2V…)", PVC: "PVC (fils H07V-U…)" };
  // calibres normalisés
  const CAL = { disj: [1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630],
    fus: [2, 4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630] };
  const PROTS = { disj: "Disjoncteur", fus: "Fusibles gG" };
  const RECEPTEURS = { moteur: "Moteur", chauffage: "Chauffage (résistances)", eclairage: "Éclairage", autre: "Autre (prises, appareils…)", td: "Tableau divisionnaire" };
  const ORIGINES = { public: "Réseau public basse tension (3 % éclairage, 5 % le reste)", prive: "Poste de transformation privé (6 % éclairage, 8 % le reste)" };
  // les courts-circuits et les personnes
  const U20 = 410, U0 = 230, RHO0 = 0.01851, XL = 0.08, UL = 50;   // U20 à vide (V) ; ρ0 à 20 °C (Icc max) ; réactance des câbles (mΩ/m)
  const PDC = [3, 4.5, 6, 10, 15, 20, 25, 36, 50, 70, 100, 150], PDC_FUS = 100;   // pouvoirs de coupure (kA) des disjoncteurs ; des fusibles gG
  const COURBES = { B: { min: 3, max: 5, texte: "B : 3 à 5 In" }, C: { min: 5, max: 10, texte: "C : 5 à 10 In" }, D: { min: 10, max: 20, texte: "D : 10 à 20 In" } };
  // transformateurs HTA / BT (huile, 20 kV / 410 V) : tension de court-circuit ucc (%), pertes dans le cuivre Pcu (W)
  const TRANSFOS = [[100, 4, 1750], [160, 4, 2350], [250, 4, 3250], [315, 4, 3900], [400, 4, 4600], [500, 4, 5500], [630, 4, 6500],
    [800, 6, 10700], [1000, 6, 13000], [1250, 6, 16000], [1600, 6, 20000]].map(([sn, ucc, pcu]) => ({ sn, ucc, pcu }));
  const NEUTRES = { TT: "TT : le neutre à la terre, les masses à une prise de terre (différentiels)", TN: "TN : les masses reliées au neutre (un défaut est un court-circuit)", IT: "IT : le neutre isolé (contrôleur d'isolement ; le second défaut coupe)" };
  const DDRS = [0, 30, 100, 300, 500, 1000];   // mA (0 : pas de différentiel)

  // un nombre lu dans un fichier ou une case : vide ou pas un nombre → la valeur par défaut ; sinon, borné
  const num = (v, d, min, max) => { const t = String(v == null ? "" : v).trim().replace(",", "."); const n = t === "" ? NaN : Number(t); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  const parmi = (v, L, d) => (L.indexOf(v) >= 0 ? v : d);
  const texte = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").slice(0, max);
  const k2De = (ligne, n) => { const L = K2[ligne].v, i = VOISINS.indexOf(n); return L[Math.min(i < 0 ? 0 : i, L.length - 1)]; };
  const k3De = (iso, t) => K3[iso][Math.max(0, TEMPS.indexOf(t))];
  const peDe = (S) => (S <= 16 ? S : S <= 35 ? 16 : SECTIONS.find((x) => x >= S / 2));

  /* ---------- les données : un départ, l'arrivée, l'ensemble (lecture sûre d'un fichier) ---------- */
  // sous : un départ d'un tableau divisionnaire (pas de tableau dans un tableau : un seul étage)
  function depart(o, sous) {
    o = o || {};
    let rec = parmi(o.recepteur, Object.keys(RECEPTEURS), "moteur");
    if (sous && rec === "td") rec = "autre";
    const d = { id: texte(o.id, 12) || "d" + Math.floor(Math.random() * 1e6), nom: texte(o.nom, 40) || (rec === "td" ? "Tableau divisionnaire" : "Départ"), ref: texte(o.ref, 12),
      recepteur: rec, phases: rec !== "td" && Number(o.phases) === 1 ? 1 : 3, P: num(o.P, 2.2, 0.01, 1000), cos: num(o.cos, rec === "eclairage" ? 0.9 : 0.85, 0.1, 1),
      eta: num(o.eta, 0.85, 0.1, 1), prot: parmi(o.prot, ["disj", "fus"], "disj"), courbe: parmi(o.courbe, ["B", "C", "D"], "C"), ddr: parmi(Number(o.ddr), [0, 30, 300], 0),
      L: num(o.L, 20, 0, 2000), pose: POSE[o.pose] ? o.pose : "conduit",
      isolant: parmi(o.isolant, ["PR", "PVC"], "PR"), voisins: parmi(Number(o.voisins), VOISINS, 1), temp: parmi(Number(o.temp), TEMPS, 30) };
    if (rec === "td") { d.ks = num(o.ks, 0.8, 0.1, 1); d.sous = (Array.isArray(o.sous) ? o.sous.slice(0, 12) : []).map((x) => depart(x, true)); }
    return d;
  }
  function arrivee(o) {
    if (!o || typeof o !== "object") return null;
    const d = depart(Object.assign({}, o, { recepteur: "autre", phases: 3 }));
    return { L: d.L, prot: d.prot, courbe: d.courbe, pose: d.pose, isolant: d.isolant, voisins: d.voisins, temp: d.temp, ks: num(o.ks, 1, 0.1, 1) };
  }
  // la source : réseau public (son Icc au point de livraison) ou transformateur (Sn, ucc, Pcu ; Scc du réseau HTA)
  function source(o) {
    o = o && typeof o === "object" ? o : {};
    const sn = parmi(Number(o.sn), TRANSFOS.map((t) => t.sn), 400), T = TRANSFOS.find((t) => t.sn === sn);
    return { icc: num(o.icc, 10, 0.5, 100), sn, ucc: num(o.ucc, T.ucc, 2, 10), pcu: num(o.pcu, T.pcu, 100, 60000), scc: num(o.scc, 500, 20, 2000) };
  }
  function valider(o) {
    if (!o || typeof o !== "object") return null;
    const origine = o.origine === "prive" ? "prive" : "public";
    const deps = Array.isArray(o.departs) ? o.departs.slice(0, 24).map((x) => depart(x)) : [];
    const ids = new Set(), unique = (d) => { if (ids.has(d.id)) d.id = "d" + Math.floor(Math.random() * 1e6); ids.add(d.id); };
    for (const d of deps) { unique(d); for (const x of d.sous || []) unique(x); }
    const neutre = parmi(o.neutre, ["TT", "TN", "IT"], origine === "prive" ? "TN" : "TT");
    return { origine, source: source(o.source), neutre, ra: num(o.ra, 30, 0.1, 2000), ddr: parmi(Number(o.ddr), DDRS, neutre === "TT" ? 300 : 0),
      arrivee: arrivee(o.arrivee), departs: deps };
  }
  const nouveau = () => valider({ departs: [] });

  /* ---------- le calcul d'un circuit ---------- */
  function cosDe(d) { return d.recepteur === "chauffage" ? 1 : d.cos; }
  function etaDe(d) { return d.recepteur === "moteur" ? d.eta : 1; }
  function courant(d) { const P = d.P * 1000, c = cosDe(d), e = etaDe(d); return d.phases === 3 ? P / (R3 * U * e * c) : P / (V * e * c); }
  // c : circuit (un départ, ou l'arrivée avec Ib et cos φ du bilan) ; ctx : { origine, amont (ΔU % de l'arrivée) }
  function circuit(c, ctx) {
    ctx = ctx || {};
    const r = { erreurs: [], eclairage: c.recepteur === "eclairage", phases: c.phases, b: c.phases === 3 ? 1 : 2, L: c.L, prot: c.prot };
    r.cos = c.Ib != null ? c.cos : cosDe(c); r.eta = c.Ib != null ? 1 : etaDe(c); r.sin = Math.sqrt(Math.max(0, 1 - r.cos * r.cos));
    r.Ib = c.Ib != null ? c.Ib : courant(c);
    r.In = CAL[c.prot].find((x) => x >= r.Ib - 1e-9);
    if (!r.In) { r.erreurs.push(`Ib = ${Math.round(r.Ib)} A : plus que le plus gros calibre (630 A). Il faut plusieurs câbles par phase : pas dans cet outil.`); return r; }
    const p = POSE[c.pose];
    r.pose = p; r.lettre = p.lettre; r.K1 = p.k1; r.K2 = k2De(p.k2, c.voisins); r.K3 = k3De(c.isolant, c.temp); r.K = r.K1 * r.K2 * r.K3;
    r.voisins = c.voisins; r.temp = c.temp; r.isolant = c.isolant; r.ligneK2 = p.k2;
    r.k3f = c.prot === "fus" ? (r.In < 16 ? 1.31 : 1.1) : 1;
    r.Izp = (r.k3f * r.In) / r.K;
    r.colNom = c.isolant + (c.phases === 3 ? "3" : "2"); r.col = COL[r.lettre][r.colNom];
    const j = r.col - 1, i0 = IZ.findIndex((L) => L[j] != null && L[j] >= r.Izp - 1e-9);
    if (i0 < 0) { r.erreurs.push(`I'z = ${Math.round(r.Izp)} A : plus que la plus grosse section du tableau pour cette pose. Il faut plusieurs câbles par phase, ou une autre pose.`); return r; }
    r.i0 = i0; r.S0 = SECTIONS[i0]; r.Iz0 = IZ[i0][j];
    r.lim = ctx.origine === "prive" ? (r.eclairage ? 6 : 8) : (r.eclairage ? 3 : 5);
    r.amont = ctx.amont || 0;
    r.essais = [];
    for (let i = i0; i < SECTIONS.length; i++) {
      if (IZ[i][j] == null) break;
      const S = SECTIONS[i], dU = r.b * ((RHO * c.L * r.cos) / S + LAMBDA * c.L * r.sin) * r.Ib, pc = (100 * dU) / V;
      r.essais.push({ S, dU, p: pc });
      if (pc + r.amont <= r.lim + 1e-9) { r.i = i; r.S = S; r.dU = dU; r.dUp = pc; break; }
    }
    if (r.S == null) {
      const e = r.essais[r.essais.length - 1];
      r.erreurs.push(r.amont >= r.lim ? `Le câble d'arrivée fait déjà perdre ${fr(r.amont, 2)} % : il faut l'agrandir.` : `Même avec ${fr(e.S)} mm², la chute de tension reste trop grande (${fr(e.p + r.amont, 2)} %) : rapproche le tableau ou agrandis le câble d'arrivée.`);
      return r;
    }
    r.Iz = r.K * IZ[r.i][j]; r.Izt = IZ[r.i][j]; r.total = r.dUp + r.amont; r.PE = peDe(r.S);
    return r;
  }
  // bilan des puissances (Boucherot) pour le câble d'arrivée : les récepteurs monophasés sont supposés bien répartis sur les trois phases
  function puissances(d) {   // P (W) et Q (var) absorbées par un départ ; un tableau divisionnaire : le bilan de ses départs, avec son ks
    if (d.recepteur === "td") { const B = bilan(d.sous || [], d.ks); return { P: B.P * d.ks, Q: B.Q * d.ks }; }
    const c = cosDe(d), Pa = (d.P * 1000) / etaDe(d); return { P: Pa, Q: Pa * Math.tan(Math.acos(c)) };
  }
  function bilan(deps, ks) {
    let P = 0, Q = 0;
    for (const d of deps) { const x = puissances(d); P += x.P; Q += x.Q; }
    const S = Math.sqrt(P * P + Q * Q);
    return { P, Q, S, ks, Sks: ks * S, cos: S ? P / S : 1, Ib: (ks * S) / (R3 * U) };
  }

  /* ---------- les courts-circuits (méthode des impédances, en mΩ) ---------- */
  const zCable = (L, S) => ({ R: (1000 * RHO0 * L) / S, X: XL * L });
  const plus = (a, b) => ({ R: a.R + b.R, X: a.X + b.X });
  const zDe = (z) => Math.sqrt(z.R * z.R + z.X * z.X);
  const iccDe = (z) => U20 / (R3 * zDe(z));   // kA (V / mΩ)
  function zSource(dim) {
    const s = dim.source || source({});
    if (dim.origine === "prive") {
      const Za = ((U20 * U20) / (s.scc * 1e6)) * 1000, Xa = 0.995 * Za, Ra = 0.1 * Xa;
      const Zt = (s.ucc / 100) * ((U20 * U20) / (s.sn * 1000)) * 1000, Rt = ((s.pcu * U20 * U20) / Math.pow(s.sn * 1000, 2)) * 1000, Xt = Math.sqrt(Math.max(0, Zt * Zt - Rt * Rt));
      return { R: Ra + Rt, X: Xa + Xt, Za, Ra, Xa, Zt, Rt, Xt };
    }
    const Za = U20 / (R3 * s.icc), Xa = 0.995 * Za, Ra = 0.1 * Xa;
    return { R: Ra, X: Xa, Za, Ra, Xa };
  }
  const neutreDistribue = (c) => !(c.phases === 3 && (c.recepteur === "moteur" || c.recepteur === "chauffage"));
  // la protection des personnes contre les contacts indirects
  function personnes(c, r, dim) {
    const P = { regime: dim.neutre };
    if (dim.neutre === "TT") {
      P.idn = c.ddr || dim.ddr; P.parDepart = !!c.ddr; P.ra = dim.ra; P.limite = UL / dim.ra; P.ok = P.idn > 0 && P.idn / 1000 <= P.limite + 1e-9;
      return P;
    }
    if (c.prot !== "disj") { P.fusible = true; P.ok = c.ddr ? true : null; P.parDdr = !!c.ddr; return P; }
    const k = COURBES[c.courbe].max, Im = k * r.In, m = r.S / r.PE;
    P.k = k; P.Im = Im; P.m = m; P.distribue = neutreDistribue(c);
    P.facteur = dim.neutre === "IT" ? (P.distribue ? 0.5 : R3 / 2) : 1;
    P.Lmax = (P.facteur * 0.8 * U0 * r.S) / (RHO * (1 + m) * Im);
    if (dim.neutre === "TN" && c.L > 0) P.Id = (0.8 * U0) / (RHO * c.L * (1 / r.S + 1 / r.PE));
    P.ok = c.L <= P.Lmax + 1e-9;
    if (!P.ok && c.ddr) { P.ok = true; P.parDdr = true; }   // un différentiel sur le départ protège les personnes
    return P;
  }
  // la sélectivité entre la protection en amont a et celle du départ b ; icc (kA) : là où est b
  function selectivite(a, b, icc) {
    if (a.prot === "fus" && b.prot === "fus") return { type: a.In >= 1.6 * b.In - 1e-9 ? "totale" : "non", fusibles: true };
    if (a.prot !== b.prot) return { type: "?" };
    if (a.In < 1.6 * b.In - 1e-9) return { type: "non" };
    const ImA = COURBES[a.courbe].min * a.In;   // A : le seuil magnétique le plus bas de la protection en amont
    return { type: icc * 1000 < ImA ? "totale" : "partielle", ImA };
  }
  // ce qui s'ajoute au calcul d'un circuit : Icc là où est la protection et au bout du câble, pouvoir de coupure, personnes, sélectivité
  function protections(c, r, ctx) {
    if (!r || r.S == null || !r.In) return r;
    const zd = ctx.zDebut;
    r.zDebut = zd; r.icc = iccDe(zd); r.zFin = plus(zd, zCable(c.L, r.S)); r.iccBout = iccDe(r.zFin);
    if (c.prot === "fus") { r.pdc = PDC_FUS; r.pdcOk = r.icc <= PDC_FUS + 1e-9; } else { r.pdc = PDC.find((x) => x >= r.icc - 1e-9) || null; r.pdcOk = r.pdc != null; }
    r.courbe = c.courbe; r.ddr = c.ddr || 0;
    r.pers = personnes(c, r, ctx.dim);
    if (ctx.amont) { r.amontProt = ctx.amont; r.selec = selectivite(ctx.amont, { In: r.In, prot: c.prot, courbe: c.courbe }, r.icc); }
    return r;
  }
  function calculer(dim) {
    dim = dim || nouveau();
    if (!dim.source || !dim.neutre) dim = Object.assign({}, valider(dim), { departs: dim.departs || [], arrivee: dim.arrivee || null });
    const res = { origine: dim.origine, neutre: dim.neutre, arrivee: null, bilan: null, departs: [] };
    const zs = (res.zs = zSource(dim));
    res.icc0 = iccDe(zs);
    let amont = 0, zTab = zs, protTab = null;
    if (dim.arrivee && dim.departs.length) {
      const B = (res.bilan = bilan(dim.departs, dim.arrivee.ks));
      const c = Object.assign({}, dim.arrivee, { recepteur: "autre", phases: 3, Ib: B.Ib, cos: B.cos, ddr: 0 });
      res.arrivee = circuit(c, { origine: dim.origine });
      if (res.arrivee.S != null) {
        amont = res.arrivee.dUp; protections(c, res.arrivee, { dim, zDebut: zs });
        zTab = res.arrivee.zFin; protTab = { In: res.arrivee.In, prot: c.prot, courbe: c.courbe, nom: "Q0" };
      }
    }
    res.zTab = zTab; res.iccTab = iccDe(zTab);
    res.departs = dim.departs.map((d, i) => {
      const nom = (d.prot === "fus" ? "F" : "Q") + (i + 1);
      if (d.recepteur !== "td") return protections(d, circuit(d, { origine: dim.origine, amont }), { dim, zDebut: zTab, amont: protTab });
      if (!d.sous.length) return { erreurs: ["Ajoute les départs de ce tableau divisionnaire : son câble se calcule avec le bilan de leurs puissances."], td: true, sous: [] };
      const Bt = bilan(d.sous, d.ks), c = Object.assign({}, d, { recepteur: "autre", phases: 3, Ib: Bt.Ib, cos: Bt.cos });
      const r = protections(c, circuit(c, { origine: dim.origine, amont }), { dim, zDebut: zTab, amont: protTab });
      r.td = true; r.bilan = Bt;
      if (r.S == null) { r.sous = d.sous.map(() => ({ erreurs: ["Le câble du tableau divisionnaire n'est pas calculé."] })); return r; }
      r.zTD = r.zFin; r.iccTD = r.iccBout;
      const pT = { In: r.In, prot: d.prot, courbe: d.courbe, nom };
      r.sous = d.sous.map((x) => protections(x, circuit(x, { origine: dim.origine, amont: amont + r.dUp }), { dim, zDebut: r.zTD, amont: pT }));
      return r;
    });
    if (dim.origine === "prive" && dim.departs.length) {
      const B = res.bilan || bilan(dim.departs, 1);
      res.Sn = dim.source.sn; res.Sappelee = B.Sks; res.charge = B.Sks / (dim.source.sn * 1000);
    }
    return res;
  }

  /* ---------- l'élève calcule : les six résultats d'un circuit, vérifiés un par un ---------- */
  const CHAMPS = [
    { k: "Ib", nom: "Ib", unite: "A", tol: (v) => Math.max(0.05, 0.02 * v) },
    { k: "In", nom: "In", unite: "A", tol: () => 0.001 },
    { k: "K", nom: "K", unite: "", tol: () => 0.011 },
    { k: "Izp", nom: "I'z", unite: "A", tol: (v) => Math.max(0.1, 0.03 * v) },
    { k: "S", nom: "S", unite: "mm²", tol: () => 0.001 },
    { k: "dUp", nom: "ΔU", unite: "%", tol: (v) => Math.max(0.05, 0.05 * v) },
  ];
  const lireNombre = (s) => { const t = String(s == null ? "" : s).trim().replace(/\s/g, "").replace(",", "."); if (!t) return null; const n = Number(t); return Number.isFinite(n) ? n : NaN; };
  // → { ok: bool | null (vide), aide: texte }
  function verifierChamp(r, k, saisie, estArrivee) {
    const v = lireNombre(saisie), C = CHAMPS.find((c) => c.k === k);
    if (v == null) return { ok: null, aide: "" };
    const juste = r[k];
    if (juste == null || Number.isNaN(v)) return { ok: false, aide: Number.isNaN(v) ? "Écris un nombre (avec une virgule si besoin)." : "" };
    if (Math.abs(v - juste) <= C.tol(juste)) return { ok: true, aide: "" };
    return { ok: false, aide: aideChamp(r, k, v, estArrivee) };
  }
  function aideChamp(r, k, v, estArrivee) {
    if (k === "Ib") return estArrivee ? "Bilan de puissance (Boucherot) : P = Σ P absorbées, Q = Σ P × tan φ, S = ks × √(P² + Q²), puis Ib = S / (√3 × U)."
      : r.phases === 3 ? `Ib = P / (√3 × U${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""}), avec P en watts et U = 400 V.` : `Ib = P / (V${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""}), avec P en watts et V = 230 V.`;
    if (k === "In") return `le calibre normalisé juste au-dessus de Ib (${r.prot === "fus" ? "fusibles gG : 2, 4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63…" : "disjoncteur : 1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63…"}).`;
    if (k === "K") return "K = K1 × K2 × K3 : K1 pour la façon de poser, K2 pour les circuits côte à côte, K3 pour la température.";
    if (k === "Izp") return r.prot === "fus" ? "Fusibles gG : I'z = k3 × In / K, avec k3 = 1,31 si In < 16 A, sinon 1,10." : "Disjoncteur : I'z = In / K.";
    if (k === "S") {
      if (Math.abs(v - r.S0) < 0.001 && r.S0 !== r.S) return `${fr(r.S0)} mm² suffit pour l'échauffement, mais la chute de tension est trop grande : prends une section au-dessus, et vérifie encore.`;
      return `Dans le tableau, lettre ${r.lettre}, colonne ${r.colNom} : la première valeur au moins égale à I'z ; puis vérifie que la chute de tension reste sous ${fr(r.lim)} %${r.amont ? " (avec celle de l'arrivée)" : ""}.`;
    }
    if (k === "dUp") {
      const e0 = r.essais && r.essais[0];
      if (e0 && r.S0 !== r.S && Math.abs(v - e0.p) <= Math.max(0.05, 0.05 * e0.p)) return `C'est la chute avec ${fr(r.S0)} mm² : refais-la avec la section que tu as gardée.`;
      return `ΔU = b × (ρ1 × L × cos φ / S + λ × L × sin φ) × Ib, b = ${r.b} ${r.b === 1 ? "en triphasé" : "en monophasé"}, ρ1 = 0,0225 Ω·mm²/m, λ = 0,00008 Ω/m ; puis ΔU % = 100 × ΔU / 230.`;
    }
    return "";
  }

  /* ---------- les étapes du calcul, en clair (pour « Voir le calcul ») ---------- */
  function fr(x, d) { return Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 2 : d }); }
  function etapes(c, r, B) {
    const L = [];
    if (r.Ib == null) return L;
    if (B) {
      L.push({ t: "Bilan de puissance (Boucherot)", f: `P = Σ P absorbées = ${fr(B.P / 1000, 2)} kW ; Q = Σ P × tan φ = ${fr(B.Q / 1000, 2)} kvar ; S = √(P² + Q²) = ${fr(B.S / 1000, 2)} kVA` });
      L.push({ t: "Courant d'emploi", f: `Ib = ks × S / (√3 × U) = ${fr(B.ks)} × ${fr(B.S, 0)} / (1,732 × 400) = ${fr(r.Ib, 1)} A ; cos φ = P / S = ${fr(B.cos, 3)}` });
    } else {
      const P = c.P * 1000;
      const div = c.phases === 3 ? `1,732 × 400${r.eta !== 1 ? " × " + fr(r.eta) : ""}${r.cos !== 1 ? " × " + fr(r.cos) : ""}` : `230${r.eta !== 1 ? " × " + fr(r.eta) : ""}${r.cos !== 1 ? " × " + fr(r.cos) : ""}`;
      const form = c.phases === 3 ? `P / (√3 × U${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""})` : `P / (V${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""})`;
      L.push({ t: "Courant d'emploi", f: `Ib = ${form} = ${fr(P, 0)} / (${div}) = ${fr(r.Ib, 1)} A` });
    }
    if (!r.In) return L;
    L.push({ t: "Protection", f: `In ≥ Ib : ${r.prot === "fus" ? "fusibles gG" : "disjoncteur"} de ${fr(r.In)} A (le calibre normalisé juste au-dessus de ${fr(r.Ib, 1)} A)` });
    L.push({ t: "Coefficient K", f: `K1 = ${fr(r.K1)} (lettre ${r.lettre} : ${r.pose.texte.toLowerCase()}) ; K2 = ${fr(r.K2)} (${r.voisins} circuit${r.voisins > 1 ? "s" : ""} côte à côte, ${K2[r.ligneK2].texte}) ; K3 = ${fr(r.K3)} (${r.temp} °C, isolant ${r.isolant}) ; K = K1 × K2 × K3 = ${fr(r.K, 3)}` });
    L.push({ t: "Courant I'z", f: r.prot === "fus" ? `I'z = k3 × In / K = ${fr(r.k3f)} × ${fr(r.In)} / ${fr(r.K, 3)} = ${fr(r.Izp, 1)} A (fusibles gG : k3 = ${fr(r.k3f)} car In ${r.In < 16 ? "< 16 A" : "≥ 16 A"})` : `I'z = In / K = ${fr(r.In)} / ${fr(r.K, 3)} = ${fr(r.Izp, 1)} A` });
    if (r.S0 == null) return L;
    L.push({ t: "Section (échauffement)", f: `Tableau, lettre ${r.lettre}, colonne ${r.colNom} (isolant ${r.isolant}, ${r.phases === 3 ? "3" : "2"} conducteurs chargés) : première valeur ≥ ${fr(r.Izp, 1)} A → ${fr(r.Iz0)} A, soit ${fr(r.S0)} mm²` });
    for (const e of r.essais) {
      const ok = e.p + r.amont <= r.lim + 1e-9;
      L.push({ t: `Chute de tension avec ${fr(e.S)} mm²`, f: `ΔU = ${r.b} × (0,0225 × ${fr(c.L)} × ${fr(r.cos, 3)} / ${fr(e.S)} + 0,00008 × ${fr(c.L)} × ${fr(r.sin, 3)}) × ${fr(r.Ib, 1)} = ${fr(e.dU, 2)} V, soit ${fr(e.p, 2)} %${r.amont ? ` ; avec l'arrivée : ${fr(r.amont, 2)} + ${fr(e.p, 2)} = ${fr(e.p + r.amont, 2)} %` : ""} ${ok ? "≤" : ">"} ${fr(r.lim)} % ${ok ? "✓" : "✗ : section au-dessus"}`, ok });
    }
    if (r.S != null) L.push({ t: "Résultat", f: `${fr(r.S)} mm² (Iz = K × ${fr(r.Izt)} = ${fr(r.Iz, 1)} A ≥ In = ${fr(r.In)} A) ; conducteur de protection PE : ${fr(r.PE)} mm²`, ok: true });
    return L.concat(etapesProtections(c, r));
  }
  // court-circuit, pouvoir de coupure, protection des personnes, sélectivité (après la section)
  function etapesProtections(c, r) {
    const L = [];
    if (r.icc == null) return L;
    const z = r.zDebut, Z = zDe(z);
    L.push({ t: "Court-circuit là où est la protection", f: `Z = √(R² + X²) = √(${fr(z.R, 2)}² + ${fr(z.X, 2)}²) = ${fr(Z, 2)} mΩ (tout ce qui est en amont) ; Icc = 410 / (√3 × Z) = 410 / (1,732 × ${fr(Z, 2)}) = ${fr(r.icc, 2)} kA` });
    L.push(c.prot === "fus" ? { t: "Pouvoir de coupure", f: `Fusibles gG : ${PDC_FUS} kA ${r.pdcOk ? "≥" : "<"} Icc = ${fr(r.icc, 2)} kA ${r.pdcOk ? "✓" : "✗"}`, ok: r.pdcOk }
      : { t: "Pouvoir de coupure", f: r.pdc ? `PdC ≥ Icc = ${fr(r.icc, 2)} kA : un disjoncteur de ${fr(r.pdc)} kA (pouvoirs de coupure courants : ${PDC.map((x) => fr(x)).join(", ")} kA)` : `Icc = ${fr(r.icc, 2)} kA : plus que ${PDC[PDC.length - 1]} kA`, ok: r.pdcOk });
    const P = r.pers;
    if (P && P.regime === "TT") L.push({ t: "Protection des personnes (TT)", ok: P.ok, f: P.idn ? `Le différentiel de ${P.idn} mA (${P.parDepart ? "sur ce départ" : "général"}) doit couper avant 50 V : IΔn ≤ UL / RA = 50 / ${fr(P.ra)} = ${fr(P.limite, 2)} A ${P.ok ? "✓" : "✗ : prise de terre trop résistante, ou différentiel plus sensible"}` : "En TT, il faut un différentiel (sur le départ, ou général à l'origine) ✗" });
    else if (P && P.fusible) L.push({ t: `Protection des personnes (${P.regime})`, ok: P.ok, f: P.parDdr ? "Un différentiel sur ce départ protège les personnes ✓" : "Fusibles gG : la longueur maximale protégée se lit dans le tableau du fabricant (le courant qui fait fondre le fusible en 5 s)." });
    else if (P) {
      const fac = P.facteur === 1 ? "" : P.distribue ? "½ × " : "(√3 / 2) × ";
      L.push({ t: `Protection des personnes (${P.regime === "IT" ? "IT, second défaut" : "TN"})`, ok: P.ok,
        f: `Im = ${P.k} × In = ${P.k} × ${fr(r.In)} = ${fr(P.Im)} A (courbe ${c.courbe}) ; m = S / SPE = ${fr(r.S)} / ${fr(r.PE)} = ${fr(P.m, 2)} ; Lmax = ${fac}0,8 × 230 × ${fr(r.S)} / (0,0225 × (1 + ${fr(P.m, 2)}) × ${fr(P.Im)}) = ${fr(P.Lmax, 0)} m${P.regime === "IT" ? (P.distribue ? " (neutre distribué)" : " (neutre non distribué)") : ""} ; L = ${fr(c.L)} m ${c.L <= P.Lmax + 1e-9 ? "≤ Lmax ✓" : P.parDdr ? "> Lmax, mais le différentiel du départ protège ✓" : "> Lmax ✗ : courbe B, section plus grande, câble plus court ou différentiel"}${P.Id != null ? ` (défaut franc au bout : Id = 0,8 × 230 / (0,0225 × ${fr(c.L)} × (1/${fr(r.S)} + 1/${fr(r.PE)})) = ${fr(P.Id, 0)} A)` : ""}` });
    }
    if (r.selec) {
      const a = r.amontProt, S = r.selec, nomA = `${a.nom} (${fr(a.In)} A${a.prot === "fus" ? " gG" : " " + a.courbe})`;
      L.push({ t: `Sélectivité avec ${a.nom}`, ok: S.type === "totale" ? true : S.type === "non" ? false : undefined,
        f: S.fusibles ? `Fusibles gG : ${fr(a.In)} A ${S.type === "totale" ? "≥" : "<"} 1,6 × ${fr(r.In)} A : ${S.type === "totale" ? "sélectivité totale ✓" : "pas sélectifs ✗"}`
          : S.type === "?" ? `${nomA} en amont : fusibles et disjoncteur ensemble, comparer leurs courbes.`
          : S.type === "non" ? `${nomA} en amont : In amont < 1,6 × In (${fr(a.In)} < ${fr(1.6 * r.In, 1)} A) : pas de sélectivité ✗`
          : `${nomA} en amont : In amont ≥ 1,6 × In, et Icc = ${fr(r.icc, 2)} kA ${S.type === "totale" ? "<" : "≥"} Im amont = ${COURBES[a.courbe].min} × ${fr(a.In)} A = ${fr(S.ImA / 1000, 2)} kA : ${S.type === "totale" ? "sélectivité totale ✓" : `sélectivité partielle, jusqu'à ${fr(S.ImA / 1000, 2)} kA`}` });
    }
    return L;
  }
  // l'origine de l'installation : la source, le câble d'arrivée, la charge du transformateur
  function etapesInstallation(dim, res) {
    const L = [], z = res.zs, s = dim.source;
    if (dim.origine === "prive") {
      L.push({ t: "Réseau HTA en amont", f: `Za = U20² / Scc = 410² / ${fr(s.scc)} MVA = ${fr(z.Za, 3)} mΩ ; Xa = 0,995 × Za = ${fr(z.Xa, 3)} mΩ ; Ra = 0,1 × Xa = ${fr(z.Ra, 3)} mΩ` });
      L.push({ t: `Transformateur ${s.sn} kVA`, f: `Zt = ucc × U20² / Sn = ${fr(s.ucc / 100)} × 410² / ${fr(s.sn * 1000, 0)} = ${fr(z.Zt, 2)} mΩ ; Rt = Pcu × U20² / Sn² = ${fr(s.pcu, 0)} × 410² / ${fr(s.sn * 1000, 0)}² = ${fr(z.Rt, 2)} mΩ ; Xt = √(Zt² − Rt²) = ${fr(z.Xt, 2)} mΩ` });
      L.push({ t: "Icc aux bornes du transformateur", f: `R = Ra + Rt = ${fr(z.R, 2)} mΩ ; X = Xa + Xt = ${fr(z.X, 2)} mΩ ; Icc = 410 / (√3 × √(R² + X²)) = ${fr(res.icc0, 2)} kA` });
    } else L.push({ t: "Réseau public", f: `Icc au point de livraison : ${fr(s.icc)} kA (donné par le distributeur) ; Z = 410 / (√3 × Icc) = ${fr(z.Za, 2)} mΩ (X = 0,995 × Z, R = 0,1 × X)` });
    const A = res.arrivee;
    if (A && A.S != null) {
      const zc = zCable(dim.arrivee.L, A.S);
      L.push({ t: "Câble d'arrivée", f: `R = ρ0 × L / S = 0,01851 × ${fr(dim.arrivee.L)} / ${fr(A.S)} = ${fr(zc.R, 2)} mΩ ; X = 0,08 × ${fr(dim.arrivee.L)} = ${fr(zc.X, 2)} mΩ ; au tableau : Icc = 410 / (√3 × ${fr(zDe(res.zTab), 2)}) = ${fr(res.iccTab, 2)} kA` });
    }
    if (res.charge != null) L.push({ t: "Charge du transformateur", ok: res.charge <= 1, f: `S appelée = ${res.bilan ? "ks × " : ""}√(P² + Q²) = ${fr(res.Sappelee / 1000, 1)} kVA, soit ${fr(100 * res.charge, 0)} % de ${s.sn} kVA ${res.charge <= 1 ? "✓" : "✗ : prendre le transformateur au-dessus"}` });
    return L;
  }
  // la note de calcul : une ligne par circuit (l'arrivée, les départs, ceux des tableaux divisionnaires)
  function noteCalcul(dim, res) {
    const L = [], ligne = (nom, c, r, sous) => {
      if (!r || r.S == null) return L.push({ nom, sous: !!sous, erreur: (r && r.erreurs && r.erreurs[0]) || "pas calculé" });
      const P = r.pers || {}, S = r.selec;
      L.push({ nom, sous: !!sous, k: fr(r.K, 2), ib: fr(r.Ib, 1), prot: (c.prot === "fus" ? `gG ${fr(r.In)} A` : `Disj. ${fr(r.In)} A ${c.courbe}`) + (c.ddr ? ` · DDR ${c.ddr} mA` : ""),
        cable: `${conducteurs(c, r)} mm² · ${fr(c.L)} m`, iz: fr(r.Iz, 1), du: fr(r.total, 2), icc: r.icc != null ? fr(r.icc, 1) : "",
        pdc: r.icc == null ? "" : (r.pdc ? fr(r.pdc) : "> 150") + " kA" + (r.pdcOk ? "" : " ✗"),
        pers: P.regime === "TT" ? (P.idn ? `DDR ${P.idn} mA ${P.ok ? "✓" : "✗"}` : "pas de DDR ✗") : P.fusible ? (P.parDdr ? "DDR du départ ✓" : "voir le fabricant") : P.Lmax != null ? `Lmax ${fr(P.Lmax, 0)} m ${P.ok ? "✓" : "✗"}${P.parDdr ? " (DDR)" : ""}` : "",
        selec: !S ? "—" : S.type === "totale" ? "totale" : S.type === "partielle" ? `partielle (≤ ${fr(S.ImA / 1000, 1)} kA)` : S.type === "non" ? "non" : "à vérifier",
        ok: r.pdcOk !== false && P.ok !== false });
    };
    if (dim.arrivee && res.arrivee) ligne("Arrivée (Q0)", Object.assign({ recepteur: "autre", phases: 3 }, dim.arrivee), res.arrivee);
    dim.departs.forEach((d, i) => {
      const r = res.departs[i], nom = `${d.prot === "fus" ? "F" : "Q"}${i + 1} ${d.nom}`;
      ligne(nom, d.recepteur === "td" ? Object.assign({}, d, { recepteur: "autre" }) : d, r);
      if (d.recepteur === "td") d.sous.forEach((x, k) => ligne(`${x.prot === "fus" ? "F" : "Q"}${i + 1}.${k + 1} ${x.nom}`, x, r && r.sous ? r.sous[k] : null, true));
    });
    return L;
  }
  function conducteurs(c, r) {
    if (r.S == null) return "";
    const tri = c.phases === 3, sansN = tri && (c.recepteur === "moteur" || c.recepteur === "chauffage");   // un tableau divisionnaire : avec son neutre
    const n = tri ? (sansN ? 4 : 5) : 3;
    return r.PE === r.S ? `${n}G${fr(r.S)}` : `${tri ? (sansN ? "3" : "4") : "2"} × ${fr(r.S)} + PE ${fr(r.PE)}`;
  }

  /* ---------- schéma unifilaire (SVG autonome : imprimable, téléchargeable) ----------
     voir(i, k, id) : la valeur k du circuit i (i = -1 pour l'arrivée, -2 pour un départ d'un tableau divisionnaire ; id : celui du départ)
     est-elle montrée ? (l'élève la cache tant qu'il ne l'a pas trouvée) */
  // sa géométrie (en px) : un emplacement de 150 par départ (un tableau divisionnaire : un par départ de ce tableau) ; le jeu de barres en yb
  const UNI_ATTR = `font-family="Arial, Helvetica, sans-serif" font-size="12" fill="#1b1b1b" stroke-linecap="round"`;
  function geoUnifilaire(dim, res) {
    const pas = 150, larg = dim.departs.map((d) => (d.recepteur === "td" ? Math.max(1, d.sous.length) : 1)), slots = larg.reduce((a, b) => a + b, 0);
    return { pas, larg, slots, W: Math.max(560, 70 + slots * pas), H: dim.departs.some((d) => d.recepteur === "td") ? 745 : 470, yb: res && res.arrivee ? 205 : 95, x: (j) => 70 + j * pas };
  }
  // l'unifilaire coupé en pages (le dossier) : n emplacements au plus par page, sans couper un départ ni un tableau
  // divisionnaire (sauf s'il est à lui seul plus large) ; x0, x1 : la fenêtre de la page (px)
  function pagesUnifilaire(dim, res, n) {
    const G = geoUnifilaire(dim, res);
    const couper = (m) => { const P = []; let j = 0, debut = 0; for (const w of G.larg) { if (j > debut && j + w - debut > m) { P.push([debut, j]); debut = j; } j += w; } P.push([debut, j]); return P; };
    // des pages à peu près égales (17 départs : 6, 6 et 5 plutôt que 8, 8 et 1), sans en faire plus
    const P0 = couper(n), P1 = couper(Math.ceil(G.slots / P0.length)), P = P1.length <= P0.length ? P1 : P0;
    // la coupure, 29 px avant l'emplacement : ce qu'écrit un départ va jusqu'à 31 px avant le suivant, le nom du suivant déborde de 27 px au plus
    return P.map(([a, b], q) => ({ j0: a, j1: b, x0: q ? G.x(a) - 29 : 0, x1: q === P.length - 1 ? G.W : G.x(b) - 29, W: G.W, H: G.H, yb: G.yb }));
  }
  // o.interieur : le dessin sans sa balise <svg> (le dossier le place dans sa page, avec UNI_ATTR)
  function unifilaire(dim, res, voir, o) {
    voir = voir || (() => true);
    const deps = dim.departs, n = deps.length, G = geoUnifilaire(dim, res), pas = G.pas, larg = G.larg, slots = G.slots;
    const W = G.W, H = G.H, xsl = (j) => 70 + j * pas + pas / 2 - 30;
    const e = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const T = (x, y, s, o) => `<text x="${x}" y="${y}"${o ? " " + o : ""}>${e(s)}</text>`;
    const q = (i, k, val) => (voir(i, k) ? val : "?");
    let s = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    const ligne = (x1, y1, x2, y2, l) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#1b1b1b" stroke-width="${l || 1.6}"/>`;
    const prot = (x, y, p) => (p === "fus" ? `<rect x="${x - 6}" y="${y}" width="12" height="30" fill="#fff" stroke="#1b1b1b" stroke-width="1.6"/>${ligne(x, y, x, y + 30, 1.2)}`
      : `${ligne(x, y, x, y + 6)}<line x1="${x}" y1="${y + 30}" x2="${x - 11}" y2="${y + 8}" stroke="#1b1b1b" stroke-width="1.6"/>${ligne(x - 4, y + 2, x + 4, y + 10, 1.4)}${ligne(x + 4, y + 2, x - 4, y + 10, 1.4)}`);
    const kA = (v) => fr(v, 1) + " kA";
    // les étiquettes d'une protection : son repère, In et la courbe, le pouvoir de coupure
    const etiq = (x, y, nom, c, r, cache) => T(x + 16, y + 12, nom, 'font-weight="bold"')
      + T(x + 16, y + 26, r && r.In ? (cache ? "?" : `${fr(r.In)} A ${c.prot === "fus" ? "gG" : c.courbe}`) : "—")
      + (r && r.icc != null && !cache ? T(x + 16, y + 39, `PdC ${r.pdc ? fr(r.pdc) : "> 150"} kA`, 'font-size="10"') : "")
      + (c.ddr ? T(x + 16, y + 51, `DDR ${c.ddr} mA`, 'font-size="10"') : "");
    const recepteur = (x, yr, d) => {
      let h = "";
      if (d.recepteur === "moteur") h += `<circle cx="${x}" cy="${yr + 22}" r="22" fill="#fff" stroke="#1b1b1b" stroke-width="1.6"/>` + T(x, yr + 20, "M", 'text-anchor="middle" font-weight="bold" font-size="14"') + T(x, yr + 35, d.phases === 3 ? "3~" : "1~", 'text-anchor="middle" font-size="11"');
      else if (d.recepteur === "chauffage") h += `<rect x="${x - 11}" y="${yr}" width="22" height="44" fill="#fff" stroke="#1b1b1b" stroke-width="1.6"/>${ligne(x - 11, yr + 44, x + 11, yr, 1)}${ligne(x - 11, yr + 30, x + 4, yr, 1)}${ligne(x - 4, yr + 44, x + 11, yr + 14, 1)}`;
      else if (d.recepteur === "eclairage") h += `<circle cx="${x}" cy="${yr + 18}" r="16" fill="#fff" stroke="#1b1b1b" stroke-width="1.6"/>${ligne(x - 11, yr + 7, x + 11, yr + 29, 1.4)}${ligne(x + 11, yr + 7, x - 11, yr + 29, 1.4)}`;
      else h += `<rect x="${x - 20}" y="${yr}" width="40" height="34" fill="#fff" stroke="#1b1b1b" stroke-width="1.6"/>` + T(x, yr + 22, "PC", 'text-anchor="middle" font-size="11"');
      h += T(x, yr + 64, d.nom.length > 20 ? d.nom.slice(0, 19) + "…" : d.nom, 'text-anchor="middle" font-weight="bold"');
      return h + T(x, yr + 80, `${fr(d.P)} kW · ${d.phases === 3 ? "400 V" : "230 V"}`, 'text-anchor="middle"');
    };
    // un départ : la protection, le câble, puis le récepteur (ou le tableau divisionnaire) ; vu(k) : la valeur k est-elle montrée ?
    const departSvg = (x, yb, nom, d, r, vu) => {
      const y = yb + 26;
      let h = ligne(x, yb, x, y) + prot(x, y, d.prot) + ligne(x, y + 30, x, y + 150) + etiq(x, y, nom, d, r, !vu("In"));
      const cab = r && r.S != null && vu("S") ? conducteurs(d.recepteur === "td" ? Object.assign({}, d, { recepteur: "autre" }) : d, r) : "?";
      h += `<g transform="translate(${x + 14} ${y + 56})">${T(0, 12, cab + " mm²")}${T(0, 28, fr(d.L) + " m")}${T(0, 44, "ΔU " + (r && r.S != null && vu("dUp") ? fr(r.dUp, 2) + " %" : "?"))}</g>`;
      return h;
    };
    // la source
    const xs0 = 70, yb = G.yb, so = dim.source || {};
    s += `<circle cx="${xs0}" cy="34" r="17" fill="#fff" stroke="#1b1b1b" stroke-width="1.6"/>`;
    s += dim.origine === "prive" ? `<circle cx="${xs0}" cy="56" r="17" fill="none" stroke="#1b1b1b" stroke-width="1.6"/>` + T(xs0 + 26, 40, `Poste privé HTA / BT · ${so.sn || ""} kVA`, 'font-weight="bold"')
      : T(xs0 - 6, 39, "~") + T(xs0 + 26, 40, "Réseau public BT", 'font-weight="bold"');
    s += T(xs0 + 26, 56, `400 V / 230 V, 3 phases + neutre · schéma ${dim.neutre || "TT"}${res.icc0 != null ? ` · Icc ${kA(res.icc0)}` : ""}`);
    const y0 = dim.origine === "prive" ? 73 : 51;
    if (res.arrivee) {
      const A = res.arrivee, d = dim.arrivee;
      s += ligne(xs0, y0, xs0, 92) + prot(xs0, 92, d.prot) + ligne(xs0, 122, xs0, yb);
      s += T(xs0 + 18, 106, `Q0 · ${PROTS[d.prot]} ${A.In ? q(-1, "In", fr(A.In) + " A" + (d.prot === "fus" ? "" : " " + (d.courbe || "C"))) : ""}${A.icc != null && voir(-1, "In") ? ` · PdC ${A.pdc ? fr(A.pdc) : "> 150"} kA` : ""}`, 'font-weight="bold"');
      s += T(xs0 + 18, 146, `Arrivée : ${A.S != null && voir(-1, "S") ? conducteurs({ phases: 3, recepteur: "autre" }, A) + " mm²" : "section ?"} · ${fr(d.L)} m`);
      s += T(xs0 + 18, 162, `Ib = ${q(-1, "Ib", fr(A.Ib, 1) + " A")} · ΔU = ${A.S != null ? q(-1, "dUp", fr(A.dUp, 2) + " %") : "?"}`);
    } else s += ligne(xs0, y0, xs0, yb);
    // le jeu de barres du tableau principal
    const xb2 = Math.max(xs0 + 300, slots ? xsl(slots - 1) + 40 : 0);
    s += `<line x1="${xs0 - 20}" y1="${yb}" x2="${xb2}" y2="${yb}" stroke="#1b1b1b" stroke-width="5"/>` + T(xb2 - 4, yb - 10, `Tableau principal${res.iccTab != null ? " · Icc " + kA(res.iccTab) : ""}`, 'text-anchor="end" font-weight="bold"');
    let j = 0;
    deps.forEach((d, i) => {
      const r = res.departs[i] || {}, j0 = j, w = larg[i]; j += w;
      const x = d.recepteur === "td" ? (xsl(j0) + xsl(j0 + w - 1)) / 2 : xsl(j0), nom = `${d.prot === "fus" ? "F" : "Q"}${i + 1}`;
      s += departSvg(x, yb, nom, d, r, (k) => voir(i, k, d.id));
      const yr = yb + 26 + 150;
      if (d.recepteur !== "td") { s += recepteur(x, yr, d); return; }
      // le tableau divisionnaire : son jeu de barres, ses départs
      const ytd = yr + 14, xa = xsl(j0) - 34, xz = xsl(j0 + w - 1) + 56;
      s += ligne(x, yr, x, ytd) + `<line x1="${xa}" y1="${ytd}" x2="${xz}" y2="${ytd}" stroke="#1b1b1b" stroke-width="4"/>`;
      s += T(xa, ytd - 6, `${d.nom.length > 22 ? d.nom.slice(0, 21) + "…" : d.nom}${r.iccTD != null ? " · Icc " + kA(r.iccTD) : ""}`, 'font-weight="bold" font-size="11"');
      if (!d.sous.length) { s += T(xa, ytd + 22, "Ajoute ses départs.", 'font-size="11"'); return; }
      d.sous.forEach((x2, k) => { const xk = xsl(j0 + k), rk = (r.sous && r.sous[k]) || {}; s += departSvg(xk, ytd, `${x2.prot === "fus" ? "F" : "Q"}${i + 1}.${k + 1}`, x2, rk, (c) => voir(-2, c, x2.id)) + recepteur(xk, ytd + 26 + 150, x2); });
    });
    if (!n) s += T(xs0, yb + 50, "Ajoute un départ.");
    if (o && o.interieur) return s;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" ${UNI_ATTR}>` + s + "</svg>";
  }
  // l'alimentation en une phrase ; les courts-circuits de l'installation en une ligne
  function texteInstallation(dim) {
    const s = dim.source || source({});
    return (dim.origine === "prive" ? `Poste de transformation privé : transformateur ${s.sn} kVA (ucc ${fr(s.ucc)} %, pertes cuivre ${fr(s.pcu, 0)} W), réseau HTA de ${fr(s.scc)} MVA`
      : `Réseau public basse tension, Icc ${fr(s.icc)} kA au point de livraison`) + ` ; 400 V entre phases, 230 V entre phase et neutre ; régime de neutre ${dim.neutre || "TT"}`
      + ((dim.neutre || "TT") === "TT" ? ` (prise de terre RA = ${fr(dim.ra)} Ω, ${dim.ddr ? "différentiel général " + dim.ddr + " mA" : "pas de différentiel général"})` : "") + ".";
  }
  function resumeInstallation(dim, res) {
    const L = [`Icc ${dim.origine === "prive" ? "aux bornes du transformateur" : "au point de livraison"} ${fr(res.icc0, 2)} kA`];
    if (res.arrivee && res.arrivee.S != null) L.push(`au tableau principal ${fr(res.iccTab, 2)} kA`);
    const tds = dim.departs.map((x, i) => (x.recepteur === "td" && res.departs[i] && res.departs[i].iccTD != null ? `${x.nom} ${fr(res.departs[i].iccTD, 2)} kA` : "")).filter(Boolean);
    if (tds.length) L.push(`tableaux divisionnaires : ${tds.join(", ")}`);
    if (res.bilan) L.push(`bilan : P = ${fr(res.bilan.P / 1000, 1)} kW, S = ${fr(res.bilan.Sks / 1000, 1)} kVA (ks ${fr(res.bilan.ks)})`);
    if (res.charge != null) L.push(`charge du transformateur ${fr(100 * res.charge, 0)} %`);
    return L.join(" · ");
  }

  /* ---------- petits dessins des façons de poser (64 × 44, couleur du texte) ---------- */
  function iconePose(id) {
    const c = (x, y, r, plein) => `<circle cx="${x}" cy="${y}" r="${r}"${plein ? ' fill="currentColor" stroke="none"' : ""}/>`;
    const fils = (x, y, e) => c(x - e, y + e * 0.6, 1.7, 1) + c(x + e, y + e * 0.6, 1.7, 1) + c(x, y - e * 0.7, 1.7, 1);
    const mur = `<path d="M2 2h9v40H2z"/><path d="M2 10l9-6M2 18l9-6M2 26l9-6M2 34l9-6M2 42l9-6" stroke-width=".8"/>`;
    const plateau = `<path d="M8 15v19M56 15v19"/><path d="M8 34h48" stroke-dasharray="5 4"/>`;
    const D = {
      conduit: mur + c(22, 22, 10) + fils(22, 22, 4),
      "conduit-cable": mur + c(22, 22, 10) + c(22, 22, 6) + fils(22, 22, 2.6),
      vide: `<path d="M2 7h60M2 37h60"/><path d="M6 7l-4 4M16 7l-4 4M26 7l-4 4M36 7l-4 4M46 7l-4 4M56 7l-4 4" stroke-width=".8"/>` + c(32, 26, 7) + fils(32, 26, 3),
      "paroi-isolee": `<path d="M2 2h30v40H2z"/><path d="M4 6l6 4-6 4 6 4-6 4 6 4-6 4 6 4M24 6l6 4-6 4 6 4-6 4 6 4-6 4 6 4" stroke-width=".8"/>` + c(17, 22, 7) + fils(17, 22, 3),
      mur: mur + c(19, 22, 7) + fils(19, 22, 3) + `<path d="M11 13c8-2 15 2 16 9" stroke-width="1.2"/>`,
      perfore: plateau + c(32, 27, 6) + fils(32, 27, 2.6),
      echelle: `<path d="M6 30h52M6 37h52"/><path d="M12 30v7M22 30v7M32 30v7M42 30v7M52 30v7" stroke-width="1.2"/>` + c(32, 22, 7) + fils(32, 22, 3),
      mono: plateau + c(23, 29, 4.2) + c(32, 29, 4.2) + c(41, 29, 4.2) + c(23, 29, 1.6, 1) + c(32, 29, 1.6, 1) + c(41, 29, 1.6, 1),
    };
    return `<svg viewBox="0 0 64 44" width="64" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">${D[id] || ""}</svg>`;
  }

  /* ---------- les tableaux (comme dans un dossier technique) : poses, K2, K3, courants admissibles, calibres, chute de tension ---------- */
  function tableaux() {
    const e = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const t1 = `<table class="dim-tab"><thead><tr><th>Façon de poser</th><th></th><th>Lettre</th><th>K1</th></tr></thead><tbody>${POSES.map((p) =>
      `<tr><td>${e(p.texte)}</td><td class="dim-ic">${iconePose(p.id)}</td><td><b>${p.lettre}</b></td><td>${fr(p.k1)}</td></tr>`).join("")}</tbody></table>`;
    const t2 = `<table class="dim-tab"><thead><tr><th>Câbles posés côte à côte (jointifs)</th>${VOISINS.map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody>${Object.keys(K2).map((k) =>
      `<tr><td>${e(K2[k].texte.charAt(0).toUpperCase() + K2[k].texte.slice(1))} <span class="dim-l">(${POSES.filter((p) => p.k2 === k).map((p) => p.lettre).filter((x, i, a) => a.indexOf(x) === i).join(", ")})</span></td>${VOISINS.map((n, i) => `<td>${K2[k].v[i] != null ? fr(K2[k].v[i]) : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <p class="discret">Au-delà de 9 circuits en une seule couche : pas de réduction de plus.</p>`;
    const t3 = `<table class="dim-tab dim-t3"><thead><tr><th>Température de l'air (°C)</th>${TEMPS.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${["PVC", "PR"].map((i) =>
      `<tr><td>Isolant ${i}</td>${K3[i].map((v) => `<td>${fr(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const pos = (L) => { const r = new Array(9).fill(""); for (const k of Object.keys(COL[L])) r[COL[L][k] - 1] = k; return r; };
    const t4 = `<table class="dim-tab dim-t4"><thead><tr><th>Lettre</th><th colspan="9">Isolant et nombre de conducteurs chargés (3 en triphasé, 2 en monophasé)</th></tr>${Object.keys(COL).map((L) =>
      `<tr><th>${L}</th>${pos(L).map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}<tr><th>S (mm²)</th><th colspan="9">Courant admissible (A), conducteurs en cuivre</th></tr></thead><tbody>${SECTIONS.map((S, i) =>
      `<tr><th>${fr(S)}</th>${IZ[i].map((v) => `<td>${v == null ? "" : fr(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return `<h4>1. La lettre et K1 (façon de poser)</h4><div class="nomen-defil">${t1}</div>
      <h4>2. K2 (circuits côte à côte)</h4><div class="nomen-defil">${t2}</div>
      <h4>3. K3 (température)</h4><div class="nomen-defil">${t3}</div>
      <h4>4. La section : courants admissibles</h4><p class="discret">Dans la ligne de ta lettre, trouve ta colonne (isolant et nombre de conducteurs chargés), puis descends jusqu'à la première valeur au moins égale à I'z.</p><div class="nomen-defil">${t4}</div>
      <h4>5. Calibres, fusibles, chute de tension</h4>
      <ul class="dim-memo"><li>Disjoncteurs : ${CAL.disj.join(", ")} A.</li><li>Fusibles gG : ${CAL.fus.join(", ")} A ; avec des fusibles gG, I'z = k3 × In / K : k3 = 1,31 si In &lt; 16 A, 1,10 sinon.</li>
      <li>ΔU = b × (ρ1 × L × cos φ / S + λ × L × sin φ) × Ib, en volts : b = 1 en triphasé, 2 en monophasé ; ρ1 = 0,0225 Ω·mm²/m (cuivre) ; λ = 0,08 mΩ/m = 0,00008 Ω/m ; L en mètres, S en mm². Puis ΔU % = 100 × ΔU / 230.</li>
      <li>Chute de tension la plus grande permise, de l'origine de l'installation au récepteur : éclairage 3 %, autres usages 5 % (réseau public basse tension) ; 6 % et 8 % derrière un poste de transformation privé.</li>
      <li>Conducteur de protection PE (cuivre) : même section que les phases jusqu'à 16 mm² ; 16 mm² de 16 à 35 mm² ; la moitié au-delà.</li></ul>
      <h4>6. Courts-circuits et protection des personnes</h4>
      <ul class="dim-memo"><li>Icc = U20 / (√3 × Z), U20 = 410 V ; Z = √(R² + X²) de tout ce qui est en amont (mΩ). Réseau HTA : Za = U20² / Scc, Xa = 0,995 Za, Ra = 0,1 Xa. Transformateur : Zt = ucc × U20² / Sn, Rt = Pcu × U20² / Sn², Xt = √(Zt² − Rt²). Câble : R = ρ0 × L / S (ρ0 = 0,01851 Ω·mm²/m, cuivre à 20 °C), X = 0,08 mΩ/m × L.</li>
      <li>Transformateurs (huile, 20 kV / 410 V) : ${TRANSFOS.map((t) => `${t.sn} kVA (ucc ${t.ucc} %, Pcu ${fr(t.pcu, 0)} W)`).join(" ; ")}.</li>
      <li>Pouvoir de coupure ≥ Icc là où est la protection : ${PDC.map((x) => fr(x)).join(", ")} kA ; fusibles gG : ${PDC_FUS} kA.</li>
      <li>Seuil magnétique des disjoncteurs : courbe ${Object.keys(COURBES).map((k) => COURBES[k].texte).join(" ; courbe ")}.</li>
      <li>TN : défaut franc phase-masse, méthode conventionnelle : Lmax = 0,8 × U0 × S / (ρ × (1 + m) × Im), U0 = 230 V, ρ = 0,0225 Ω·mm²/m, m = S / SPE, Im le seuil magnétique haut. IT, second défaut : × √3 / 2 sans neutre, × 1 / 2 avec le neutre. Sinon : courbe B, section plus grande, ou un différentiel.</li>
      <li>TT : le différentiel doit couper avant 50 V : IΔn ≤ UL / RA, UL = 50 V, RA la résistance de la prise de terre des masses.</li>
      <li>Sélectivité ampèremétrique (disjoncteurs) : In amont ≥ 1,6 × In aval ; totale si l'Icc en aval reste sous le seuil magnétique bas de l'amont, partielle sinon. Fusibles gG : In amont ≥ 1,6 × In aval.</li></ul>`;
  }

  /* ---------- exercices tout faits : les données sont données, l'élève calcule ---------- */
  const EXERCICES = [
    { id: "atelier", niveau: 1, titre: "L'atelier du lycée", resume: "Trois départs dans des conduits : deux moteurs et l'éclairage. Attention à la chute de tension de l'éclairage.",
      dim: { origine: "public", arrivee: null, departs: [
        { id: "d1", nom: "M1 Tour", recepteur: "moteur", phases: 3, P: 4, eta: 0.85, cos: 0.82, prot: "disj", L: 20, pose: "conduit", isolant: "PR", voisins: 1, temp: 30 },
        { id: "d2", nom: "M2 Compresseur", recepteur: "moteur", phases: 3, P: 7.5, eta: 0.88, cos: 0.85, prot: "disj", L: 35, pose: "conduit", isolant: "PR", voisins: 1, temp: 30 },
        { id: "d3", nom: "Éclairage", recepteur: "eclairage", phases: 1, P: 1.5, cos: 0.9, prot: "disj", L: 40, pose: "conduit", isolant: "PR", voisins: 1, temp: 30 }] } },
    { id: "pompage", niveau: 2, titre: "La station de pompage", resume: "Quatre câbles côte à côte sur un chemin de câbles, dans un local à 40 °C, des fusibles gG : K, k3 et une pompe très loin.",
      dim: { origine: "public", arrivee: null, departs: [
        { id: "d1", nom: "P1 Pompe 1", recepteur: "moteur", phases: 3, P: 11, eta: 0.89, cos: 0.86, prot: "disj", L: 60, pose: "perfore", isolant: "PR", voisins: 4, temp: 40 },
        { id: "d2", nom: "P2 Pompe 2", recepteur: "moteur", phases: 3, P: 11, eta: 0.89, cos: 0.86, prot: "disj", L: 130, pose: "perfore", isolant: "PR", voisins: 4, temp: 40 },
        { id: "d3", nom: "Surpresseur", recepteur: "moteur", phases: 3, P: 7.5, eta: 0.88, cos: 0.85, prot: "fus", L: 50, pose: "perfore", isolant: "PR", voisins: 4, temp: 40 },
        { id: "d4", nom: "Éclairage du local", recepteur: "eclairage", phases: 1, P: 0.6, cos: 0.9, prot: "fus", L: 30, pose: "perfore", isolant: "PR", voisins: 4, temp: 40 }] } },
    { id: "batiment", niveau: 3, titre: "Le bâtiment et son poste privé", resume: "Un câble d'arrivée (bilan de Boucherot, ks = 0,8), puis trois départs : la chute de tension se cumule.",
      dim: { origine: "prive", arrivee: { L: 60, prot: "disj", pose: "mono", isolant: "PR", voisins: 1, temp: 35, ks: 0.8 }, departs: [
        { id: "d1", nom: "Tableau atelier", recepteur: "autre", phases: 3, P: 30, cos: 0.8, prot: "disj", L: 45, pose: "perfore", isolant: "PR", voisins: 3, temp: 35 },
        { id: "d2", nom: "Groupe froid", recepteur: "moteur", phases: 3, P: 15, eta: 0.9, cos: 0.85, prot: "disj", L: 25, pose: "perfore", isolant: "PR", voisins: 3, temp: 35 },
        { id: "d3", nom: "Éclairage", recepteur: "eclairage", phases: 1, P: 2.4, cos: 0.95, prot: "disj", L: 70, pose: "conduit", isolant: "PR", voisins: 1, temp: 35 }] } },
  ];
  // un exemple pour la page libre
  // l'exemple de la page libre : un atelier et son poste privé, avec un tableau divisionnaire (tout ce que l'outil calcule)
  const EXEMPLE = { origine: "prive", source: { sn: 250 }, neutre: "TN", arrivee: { L: 20, prot: "disj", courbe: "C", pose: "mono", isolant: "PR", voisins: 1, temp: 30, ks: 0.8 },
    departs: [
      { id: "d1", nom: "Compresseur", recepteur: "moteur", phases: 3, P: 15, cos: 0.85, eta: 0.9, courbe: "C", L: 30, pose: "perfore", voisins: 3 },
      { id: "d2", nom: "Tableau atelier", recepteur: "td", ks: 0.8, courbe: "C", L: 40, pose: "perfore", voisins: 3, sous: [
        { id: "s1", nom: "Tour", recepteur: "moteur", phases: 3, P: 5.5, cos: 0.83, eta: 0.87, L: 15 },
        { id: "s2", nom: "Fraiseuse", recepteur: "moteur", phases: 3, P: 4, cos: 0.82, eta: 0.86, L: 12 },
        { id: "s3", nom: "Perceuse", recepteur: "moteur", phases: 3, P: 1.5, cos: 0.8, eta: 0.82, L: 10 },
        { id: "s4", nom: "Prises", recepteur: "autre", phases: 1, P: 2, cos: 0.9, L: 25, ddr: 30 }] },
      { id: "d3", nom: "Éclairage", recepteur: "eclairage", phases: 1, P: 2, cos: 0.95, L: 45, pose: "perfore", voisins: 3 },
      { id: "d4", nom: "Chauffage bureaux", recepteur: "chauffage", phases: 3, P: 9, L: 25, pose: "perfore", voisins: 3 }] };
  // les moteurs du schéma de l'atelier → des départs (un par repère)
  function departsDuSchema(schema) {
    const L = [];
    for (const pc of (schema && schema.pieces) || []) {
      if (!/^moteur(6|2v)?$/.test(pc.type)) continue;   // moteur deux vitesses : sa grande vitesse (la plus forte puissance)
      const ref = pc.ref || "M";
      if (L.some((d) => d.ref === ref)) continue;
      L.push(depart({ id: "m" + (L.length + 1), nom: ref + " Moteur", ref, recepteur: "moteur", phases: 3, P: (pc.p && pc.p.puissance) || 2.2 }));
    }
    return L;
  }

  const API = { U, V, RHO, LAMBDA, SECTIONS, IZ, COL, POSES, POSE, VOISINS, K2, TEMPS, K3, ISOLANTS, CAL, PROTS, RECEPTEURS, ORIGINES, CHAMPS, EXERCICES, EXEMPLE,
    U20, U0, RHO0, XL, UL, PDC, PDC_FUS, COURBES, TRANSFOS, NEUTRES, DDRS,
    depart, arrivee, source, valider, nouveau, courant, circuit, bilan, calculer, verifierChamp, lireNombre, etapes, etapesInstallation, noteCalcul,
    zSource, zCable, iccDe, conducteurs, unifilaire, geoUnifilaire, pagesUnifilaire, UNI_ATTR, texteInstallation, resumeInstallation, departsDuSchema, iconePose, tableaux, fr };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasDim = API;
})(typeof window !== "undefined" ? window : globalThis);
