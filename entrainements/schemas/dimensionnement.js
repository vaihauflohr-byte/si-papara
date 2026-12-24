/* =====================================================================
   Atelier schémas — le CALCUL DE L'INSTALLATION (comme Caneco BT ; aucun accès à la page : marche aussi dans Node)
   Pour chaque départ d'un tableau : courant d'emploi Ib, calibre In de la protection, coefficient K = K1 × K2 × K3,
   courant I'z, section (tableau des courants admissibles, cuivre), chute de tension ΔU ; le câble d'arrivée (bilan
   de puissance, Boucherot) ; un étage de tableaux divisionnaires (leurs départs, leur bilan) ; les courants de
   court-circuit maximaux (pouvoir de coupure) et minimaux (le disjoncteur coupe-t-il au bout du câble ?) ; la
   protection des personnes : TT (différentiel, IΔn ≤ 50 V / RA), TN et IT (courant de défaut If, longueur maximale
   protégée) ; la sélectivité ampèremétrique ; la charge du transformateur ; le schéma unifilaire (SVG) et la note de
   calcul.
   Les règles de calcul sont celles de Caneco BT (NF C 15-100, guide FD C 15-500 de 2020, d'après le rapport CENELEC
   TR 50480) : retrouvées et vérifiées sur de vraies notes de calcul Caneco (outils/caneco : 52 valeurs sur 53 identiques
   au chiffre affiché, la dernière à 0,01 % près).
     Ib ≤ In ≤ Iz ; I'z = In / K (disjoncteur) ou k3 × In / K (fusible gG : k3 = 1,31 si In < 16 A, 1,10 sinon) ;
     ΔU = b (ρ1 L cos φ / S + λ L sin φ) Ib, b = 1 en triphasé, 2 en monophasé ; ρ1 = 1,28 ρ0 (PR, 90 °C) ou
     1,20 ρ0 (PVC, 70 °C), ρ0 = 0,01851 Ω·mm²/m (cuivre à 20 °C) ; λ = 0,08 mΩ/m (× 1,2 en 60 Hz) ;
     ΔU % = 100 ΔU / U0, U0 = 400 / √3 ; au plus 3 % pour l'éclairage, 5 % pour le reste (réseau public), 6 % et 8 %
     derrière un poste de transformation privé (de l'origine de l'installation au récepteur).
     Courts-circuits, méthode des impédances (mΩ) : réseau HTA ZQ = c × UrT² / S"kQ (c = 1,1 pour les Ik max, 1 pour les
     Ik min ; XQ = 0,995 ZQ, RQ = 0,1 XQ) ; transformateur (couplage Dyn) ZT = ucc × UrT² / Sn, RT = Pcu × UrT² / Sn²,
     XT = √(ZT² − RT²), UrT = 1,05 × 400 = 420 V ; câble R = ρ L / S, X = λ L. Ik max (résistances à 20 °C, ρ0) :
     Ik3 = 1,1 × U / (√3 Z), Ik2 = 1,1 × U / (2 Z), Ik1 = 1,1 × U0 / Z(phase + neutre). Ik min (résistances chaudes, ρ1) :
     Ik2min = 0,9 × U / (2 Z), Ik1min = 0,9 × U0 / Z(phase + neutre), If = α × 0,9 × U0 / Z(phase + PE) (TN : α = 1 ;
     IT, second défaut : α = 0,86 sans neutre, 0,5 avec). Pouvoir de coupure ≥ Ik3 max là où est la protection.
     Protection contre les courts-circuits : Ik min au bout du câble (Ik1min si le neutre est distribué, Ik2min sinon)
     ≥ seuil magnétique haut Im (5, 10, 20 In pour les courbes B, C, D). Personnes en TN et IT : If ≥ Im. La longueur
     maximale protégée est celle où Ik min (ou If) vaut Im. TT : IΔn ≤ 50 V / RA.
     Réseau en 220/380 V (Polynésie) : dim.u = 380, les mêmes formules avec U = 380 V et U0 = 219,4 V. Câbles enterrés (lettre D) :
     leur tableau de courants admissibles, K1 = 0,8 dans un fourreau, K2 des câbles enterrés, K3 selon la température du sol.
   ===================================================================== */
(function (g) {
  "use strict";
  const RHO = 0.0225, LAMBDA = 0.00008, R3 = Math.sqrt(3);   // RHO : la valeur des sujets de BTS (guide Schneider)
  // la tension du réseau (dim.u) : 230/400 V, ou 220/380 V (la tension du cahier des charges d'EDT, en Polynésie). U entre phases,
  // V et U0 phase-neutre (valeurs rondes), U0N = U / √3, URT la tension à vide du transformateur (1,05 U, comme Caneco).
  // Chaque fonction exportée qui reçoit une installation (ou un circuit calculé) règle la sienne le temps du calcul (enU, à la fin).
  const TENSIONS = { 400: "230/400 V (métropole, normes)", 380: "220/380 V (réseau d'EDT, Polynésie)" };
  let U, V, U0N, URT, U0;
  function regler(u) { U = Number(u) === 380 ? 380 : 400; V = U0 = U === 380 ? 220 : 230; U0N = U / R3; URT = 1.05 * U; }
  regler(400);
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
  // les câbles enterrés (lettre D, tableau 52J de la NF C 15-100) : colonnes 10 à 13 : PVC3, PVC2, PR3, PR2 ; sol à 20 °C, 1 K·m/W
  const IZ_D = [[26, 32, 31, 37], [34, 42, 41, 48], [44, 54, 53, 63], [56, 67, 66, 80], [74, 90, 87, 104], [96, 116, 113, 136], [123, 148, 144, 173], [147, 178, 174, 208],
    [174, 211, 206, 247], [216, 261, 254, 304], [256, 308, 301, 360], [290, 351, 343, 410], [328, 397, 387, 463], [367, 445, 434, 518], [424, 514, 501, 598], [480, 581, 565, 677]];
  IZ.forEach((L, i) => L.push.apply(L, IZ_D[i]));
  // la colonne (1 à 9) selon la lettre de la pose, l'isolant et le nombre de conducteurs chargés (3 en triphasé, 2 en monophasé)
  const COL = { B: { PVC3: 1, PVC2: 2, PR3: 4, PR2: 6 }, C: { PVC3: 2, PVC2: 4, PR3: 5, PR2: 7 }, E: { PVC3: 3, PVC2: 5, PR3: 6, PR2: 8 }, F: { PVC3: 4, PVC2: 6, PR3: 7, PR2: 9 }, D: { PVC3: 10, PVC2: 11, PR3: 12, PR2: 13 } };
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
    { id: "fourreau", lettre: "D", k1: 0.8, k2: "fourreaux", texte: "Câble enterré dans un fourreau" },
    { id: "enterre", lettre: "D", k1: 1, k2: "sol", texte: "Câble enterré directement dans le sol" },
  ];
  const POSE = {}; for (const p of POSES) POSE[p.id] = p;
  // K2 : circuits (ou câbles) posés côte à côte ; au-delà de 9, pas de réduction de plus (sauf encastrés ou dans des conduits)
  const VOISINS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 16, 20];
  const K2 = {
    groupe: { texte: "encastrés, noyés ou dans des conduits", v: [1, 0.8, 0.7, 0.65, 0.6, 0.57, 0.54, 0.52, 0.5, 0.45, 0.41, 0.38] },
    mur: { texte: "une seule couche, au mur ou sur une tablette pleine", v: [1, 0.85, 0.79, 0.75, 0.73, 0.72, 0.72, 0.71, 0.7] },
    perfore: { texte: "une seule couche, sur un chemin de câbles perforé", v: [1, 0.88, 0.82, 0.77, 0.75, 0.73, 0.73, 0.72, 0.72] },
    echelle: { texte: "une seule couche, sur une échelle à câbles ou des corbeaux", v: [1, 0.87, 0.82, 0.8, 0.8, 0.79, 0.79, 0.78, 0.78] },
    // enterrés : jusqu'à 6 circuits, les valeurs de la NF C 15-100 ; au-delà, celles de la CEI 60364-5-52 (plus prudentes)
    fourreaux: { texte: "enterrés, un câble par fourreau, fourreaux côte à côte", v: [1, 0.87, 0.77, 0.72, 0.68, 0.65, 0.57, 0.54, 0.52, 0.45, 0.39, 0.35] },
    sol: { texte: "enterrés directement, câbles jointifs", v: [1, 0.76, 0.64, 0.57, 0.52, 0.49, 0.45, 0.43, 0.41, 0.36, 0.32, 0.29] },
  };
  // K3 : température de l'air autour du câble (30 °C : 1)
  const TEMPS = [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];
  const K3 = { PVC: [1.22, 1.17, 1.12, 1.06, 1, 0.94, 0.87, 0.79, 0.71, 0.61, 0.5], PR: [1.15, 1.12, 1.08, 1.04, 1, 0.96, 0.91, 0.87, 0.82, 0.76, 0.71] };
  // K3 des câbles enterrés : température du sol (20 °C : 1)
  const K3_SOL = { PVC: [1.1, 1.05, 1, 0.95, 0.89, 0.84, 0.77, 0.71, 0.63, 0.55, 0.45], PR: [1.07, 1.04, 1, 0.96, 0.93, 0.89, 0.85, 0.8, 0.76, 0.71, 0.65] };
  const ISOLANTS = { PR: "PR (polyéthylène réticulé, câble U1000 R2V…)", PVC: "PVC (fils H07V-U…)" };
  // calibres normalisés
  const CAL = { disj: [1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 320, 400, 500, 630],
    fus: [2, 4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630] };
  const PROTS = { disj: "Disjoncteur", fus: "Fusibles gG" };
  const RECEPTEURS = { moteur: "Moteur", chauffage: "Chauffage (résistances)", eclairage: "Éclairage", autre: "Autre (prises, appareils…)", td: "Tableau divisionnaire" };
  const ORIGINES = { public: "Réseau public basse tension (3 % éclairage, 5 % le reste)", prive: "Poste de transformation privé (6 % éclairage, 8 % le reste)" };
  // les courts-circuits et les personnes (comme Caneco, guide FD C 15-500) : facteurs de tension c ; tension à vide du
  // transformateur UrT (1,05 × 400 V) ; ρ0 (cuivre à 20 °C : Ik max) ; ρ1 = KRHO1 × ρ0 (conducteurs chauds : Ik min, If, ΔU) ;
  // réactance des câbles XL (mΩ/m, 50 Hz ; × 1,2 en 60 Hz) ; U0 = 230 V et RHO : la méthode conventionnelle du BTS, pour comparer
  const CMAX = 1.1, CMIN = 0.9, RHO0 = 0.01851, KRHO1 = { PR: 1.28, PVC: 1.2 }, XL = 0.08, UL = 50;
  const RHO0_AME = { Cu: RHO0, Al: 0.02941 };   // ρ0 du cuivre et de l'aluminium (le banc de comparaison avec Caneco s'en sert)
  const ALPHA_IT = { sansN: 0.86, avecN: 0.5 };   // IT, second défaut (TR 50480)
  const MULTI = { "conduit-cable": 1, vide: 1, mur: 1, perfore: 1, echelle: 1, fourreau: 1, enterre: 1 };   // poses en câble multiconducteur (le PE est dans le câble)
  const PDC = [3, 4.5, 6, 10, 15, 20, 25, 36, 50, 70, 100, 150], PDC_FUS = 100;   // pouvoirs de coupure (kA) des disjoncteurs ; des fusibles gG
  const COURBES = { B: { min: 3, max: 5, texte: "B : 3 à 5 In" }, C: { min: 5, max: 10, texte: "C : 5 à 10 In" }, D: { min: 10, max: 20, texte: "D : 10 à 20 In" } };
  // transformateurs HTA / BT (huile, 20 kV / 400 V) : tension de court-circuit ucc (%), pertes dans le cuivre Pcu (W) ; le calcul les
  // prend à UrT = 420 V (la tension à vide, 1,05 × 400 V, comme Caneco)
  const TRANSFOS = [[100, 4, 1750], [160, 4, 2350], [250, 4, 3250], [315, 4, 3900], [400, 4, 4600], [500, 4, 5500], [630, 4, 6500],
    [800, 6, 10700], [1000, 6, 13000], [1250, 6, 16000], [1600, 6, 20000]].map(([sn, ucc, pcu]) => ({ sn, ucc, pcu }));
  const NEUTRES = { TT: "TT : le neutre à la terre, les masses à une prise de terre (différentiels)", TN: "TN : les masses reliées au neutre (un défaut est un court-circuit)", IT: "IT : le neutre isolé (contrôleur d'isolement ; le second défaut coupe)" };
  const DDRS = [0, 30, 100, 300, 500, 1000];   // mA (0 : pas de différentiel)

  // un nombre lu dans un fichier ou une case : vide ou pas un nombre → la valeur par défaut ; sinon, borné
  const num = (v, d, min, max) => { const t = String(v == null ? "" : v).trim().replace(",", "."); const n = t === "" ? NaN : Number(t); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  const parmi = (v, L, d) => (L.indexOf(v) >= 0 ? v : d);
  const texte = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").slice(0, max);
  const k2De = (ligne, n) => { const L = K2[ligne].v, i = VOISINS.indexOf(n); return L[Math.min(i < 0 ? 0 : i, L.length - 1)]; };
  const k3De = (iso, t, lettre) => (lettre === "D" ? K3_SOL : K3)[iso][Math.max(0, TEMPS.indexOf(t))];
  // le conducteur de protection (cuivre) : un câble multiconducteur (5G25…) a son PE de la même section que les phases ;
  // sinon (fils, câbles à un conducteur) la section minimale de la NF C 15-100 : S jusqu'à 16 mm², 16 mm² jusqu'à 35, S / 2 au-delà
  const peDe = (S, pose) => (S <= 16 || (MULTI[pose] && S <= 50) ? S : S <= 35 ? 16 : SECTIONS.find((x) => x >= S / 2));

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
    existant(d, o);
    if (rec === "td") { d.ks = num(o.ks, 0.8, 0.1, 1); d.sous = (Array.isArray(o.sous) ? o.sous.slice(0, 12) : []).map((x) => depart(x, true)); }
    return d;
  }
  // un câble existant (S, sa section) ou un calibre déjà choisi (In) : l'outil ne choisit plus, il vérifie ; absents sinon
  function existant(d, o) {
    const S = parmi(Number(o.S), SECTIONS, 0), In = parmi(Number(o.In), CAL[d.prot], 0);
    if (S) d.S = S;
    if (In) d.In = In;
    return d;
  }
  function arrivee(o) {
    if (!o || typeof o !== "object") return null;
    const d = depart(Object.assign({}, o, { recepteur: "autre", phases: 3 }));
    return existant({ L: d.L, prot: d.prot, courbe: d.courbe, pose: d.pose, isolant: d.isolant, voisins: d.voisins, temp: d.temp, ks: num(o.ks, 1, 0.1, 1) }, o);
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
      freq: Number(o.freq) === 60 ? 60 : 50, u: Number(o.u) === 380 ? 380 : 400, arrivee: arrivee(o.arrivee), departs: deps };
  }
  const nouveau = () => valider({ departs: [] });

  /* ---------- le calcul d'un circuit ---------- */
  function cosDe(d) { return d.recepteur === "chauffage" ? 1 : d.cos; }
  function etaDe(d) { return d.recepteur === "moteur" ? d.eta : 1; }
  function courant(d) { const P = d.P * 1000, c = cosDe(d), e = etaDe(d); return d.phases === 3 ? P / (R3 * U * e * c) : P / (V * e * c); }
  // c : circuit (un départ, ou l'arrivée avec Ib et cos φ du bilan) ; ctx : { origine, amont (ΔU % de l'arrivée) }
  function circuit(c, ctx) {
    ctx = ctx || {};
    const r = { erreurs: [], eclairage: c.recepteur === "eclairage", phases: c.phases, b: c.phases === 3 ? 1 : 2, L: c.L, prot: c.prot, u: U };
    r.cos = c.Ib != null ? c.cos : cosDe(c); r.eta = c.Ib != null ? 1 : etaDe(c); r.sin = Math.sqrt(Math.max(0, 1 - r.cos * r.cos));
    r.Ib = c.Ib != null ? c.Ib : courant(c);
    r.In = c.In || CAL[c.prot].find((x) => x >= r.Ib - 1e-9);
    if (c.In) { r.InDonne = true; r.okIn = c.In >= r.Ib - 1e-9; }
    if (!r.In) { r.erreurs.push(`Ib = ${Math.round(r.Ib)} A : plus que le plus gros calibre (630 A). Il faut plusieurs câbles par phase : pas dans cet outil.`); return r; }
    const p = POSE[c.pose];
    r.pose = p; r.lettre = p.lettre; r.K1 = p.k1; r.K2 = k2De(p.k2, c.voisins); r.K3 = k3De(c.isolant, c.temp, p.lettre); r.K = r.K1 * r.K2 * r.K3;
    r.voisins = c.voisins; r.temp = c.temp; r.isolant = c.isolant; r.ligneK2 = p.k2;
    r.k3f = c.prot === "fus" ? (r.In < 16 ? 1.31 : 1.1) : 1;
    r.Izp = (r.k3f * r.In) / r.K;
    r.colNom = c.isolant + (c.phases === 3 ? "3" : "2"); r.col = COL[r.lettre][r.colNom];
    const j = r.col - 1, i0 = IZ.findIndex((L) => L[j] != null && L[j] >= r.Izp - 1e-9);
    if (i0 < 0 && !c.S) { r.erreurs.push(`I'z = ${Math.round(r.Izp)} A : plus que la plus grosse section du tableau pour cette pose. Il faut plusieurs câbles par phase, ou une autre pose.`); return r; }
    if (i0 >= 0) { r.i0 = i0; r.S0 = SECTIONS[i0]; r.Iz0 = IZ[i0][j]; }
    r.lim = ctx.origine === "prive" ? (r.eclairage ? 6 : 8) : (r.eclairage ? 3 : 5);
    r.amont = ctx.amont || 0;
    // ρ1 : le cuivre chaud (PR 90 °C : 1,28 ρ0 ; PVC 70 °C : 1,20 ρ0) ; λ (Ω/m) : × 1,2 en 60 Hz ; ΔU % rapportée à U0 = 400 / √3
    r.rho1 = KRHO1[c.isolant] * RHO0; r.lam = LAMBDA * (ctx.freq === 60 ? 1.2 : 1);
    r.essais = [];
    if (c.S) {   // câble existant : tient-il l'échauffement (Iz ≥ In) et la chute de tension ?
      const i = SECTIONS.indexOf(c.S), dU = chuteDe(c.L, c.S, r), pc = (100 * dU) / U0N;
      if (IZ[i][j] == null) { r.erreurs.push(`Pas de valeur dans le tableau pour ${fr(c.S)} mm² avec cette pose.`); return r; }
      r.SDonne = true; r.okIz = IZ[i][j] >= r.Izp - 1e-9; r.okU = pc + r.amont <= r.lim + 1e-9;
      r.essais.push({ S: c.S, dU, p: pc, okU: r.okU });
      return finCircuit(c, r, i, j, dU, pc);
    }
    let repli = null;   // la première section qui tient la chute de tension (si aucune ne fait couper le magnétique au bout)
    for (let i = i0; i < SECTIONS.length; i++) {
      if (IZ[i][j] == null) break;
      const S = SECTIONS[i], dU = chuteDe(c.L, S, r), pc = (100 * dU) / U0N;
      const e = { S, dU, p: pc, okU: pc + r.amont <= r.lim + 1e-9 };
      r.essais.push(e);
      if (!e.okU) continue;
      if (!repli) repli = { i, e };
      // comme Caneco, la section doit aussi faire couper le magnétique au bout du câble : courts-circuits (Ik min ≥ Im),
      // et en TN ou en IT, défaut d'isolement (If ≥ Im) quand le départ n'a pas de différentiel
      if (ctx.noeud && ctx.dim && In0(r)) {
        e.cc = courtsCircuits(c, r, S, ctx); e.pers = personnes(c, r, S, ctx);
        if (e.cc.ok === false || (e.pers.ok === false && e.pers.Lmax != null)) continue;
      }
      r.i = i; r.S = S; r.dU = dU; r.dUp = pc; break;
    }
    if (r.S == null && repli) { r.i = repli.i; r.S = repli.e.S; r.dU = repli.e.dU; r.dUp = repli.e.p; r.coupeMal = true; }
    if (r.S == null) {
      const e = r.essais[r.essais.length - 1];
      r.erreurs.push(r.amont >= r.lim ? `Le câble d'arrivée fait déjà perdre ${fr(r.amont, 2)} % : il faut l'agrandir.` : `Même avec ${fr(e.S)} mm², la chute de tension reste trop grande (${fr(e.p + r.amont, 2)} %) : rapproche le tableau ou agrandis le câble d'arrivée.`);
      return r;
    }
    return finCircuit(c, r, r.i, j, r.dU, r.dUp);
  }
  // la section est connue (choisie ou existante) : ce que le câble supporte, la chute totale, le PE
  function finCircuit(c, r, i, j, dU, pc) {
    r.i = i; r.S = SECTIONS[i]; r.dU = dU; r.dUp = pc;
    r.Iz = r.K * IZ[r.i][j]; r.Izt = IZ[r.i][j]; r.total = r.dUp + r.amont; r.PE = peDe(r.S, c.pose);
    // la même chute avec la formule des sujets de BTS (ρ = 0,0225 Ω·mm²/m, 230 V) : l'élève qui la prend a juste aussi
    r.dUpBts = (100 * r.b * ((RHO * c.L * r.cos) / r.S + LAMBDA * c.L * r.sin) * r.Ib) / V;
    return r;
  }
  // la chute de tension (V, une phase) d'un câble : o = { b, cos, sin, Ib, rho1 (Ω·mm²/m), lam (Ω/m), n (conducteurs en parallèle) }
  function chuteDe(L, S, o) { const n = o.n || 1; return o.b * ((o.rho1 * L * o.cos) / (n * S) + (o.lam * L * o.sin) / n) * o.Ib; }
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

  /* ---------- les courts-circuits (méthode des impédances, en mΩ ; comme Caneco) ----------
     Un « nœud » : les impédances de tout ce qui est en amont d'un point, pour chaque boucle de court-circuit :
       p  une phase, pour les Ik max (câbles à 20 °C : ρ0 ; réseau HTA avec c = 1,1) ;   n  phase + neutre, Ik max ;
       pm une phase, pour les Ik min (câbles chauds : ρ1 ; réseau HTA avec c = 1) ;       nm phase + neutre, Ik min ;
       em phase + PE, Ik min (le courant de défaut If) */
  const Z = (R, X) => ({ R, X });
  const plus = (a, b) => Z(a.R + b.R, a.X + b.X);
  const fois = (a, k) => Z(a.R * k, a.X * k);
  const zDe = (z) => Math.sqrt(z.R * z.R + z.X * z.X);
  const zCable = (L, S, fk) => Z((1000 * RHO0 * L) / S, XL * (fk || 1) * L);   // un conducteur, à 20 °C
  function zSource(dim) {
    const s = dim.source || source({});
    if (dim.origine === "prive") {
      // réseau HTA ramené en basse tension : ZQ = c × UrT² / S"kQ (c = 1,1 pour les Ik max, 1 pour les Ik min)
      const zq = (c) => { const Zq = ((c * URT * URT) / (s.scc * 1e6)) * 1000, Xq = 0.995 * Zq; return Z(0.1 * Xq, Xq); };
      const Qx = zq(CMAX), Qn = zq(1);
      const Zt = (s.ucc / 100) * ((URT * URT) / (s.sn * 1000)) * 1000, Rt = ((s.pcu * URT * URT) / Math.pow(s.sn * 1000, 2)) * 1000, Xt = Math.sqrt(Math.max(0, Zt * Zt - Rt * Rt)), T = Z(Rt, Xt);
      // couplage Dyn (triangle-étoile) : la boucle phase-neutre voit le transformateur et les 2/3 du réseau HTA
      return { p: plus(Qx, T), n: plus(T, fois(Qx, 2 / 3)), pm: plus(Qn, T), nm: plus(T, fois(Qn, 2 / 3)), em: plus(T, fois(Qn, 2 / 3)),
        R: Qx.R + Rt, X: Qx.X + Xt, Za: zDe(Qx), Ra: Qx.R, Xa: Qx.X, Zamin: zDe(Qn), Zt, Rt, Xt };
    }
    // réseau public : son Ik3 max au point de livraison donne son impédance (X = 0,995 Z, R = 0,1 X), la même pour les Ik min
    const Za = (CMAX * U) / (R3 * s.icc), Xa = 0.995 * Za, Ra = 0.1 * Xa, Q = Z(Ra, Xa);
    return { p: Q, n: Q, pm: Q, nm: Q, em: Q, R: Ra, X: Xa, Za, Ra, Xa };
  }
  // le nœud au bout d'un câble ; k = { L (m), S, SN (neutre), SPE (mm²), iso (PR ou PVC : son ρ1), fk (60 Hz : 1,2) } ; pour le
  // banc de comparaison avec Caneco, aussi : ame (Cu, Al), n (conducteurs en parallèle par phase et pour le neutre), amePE, nPE
  function ajouterCable(nd, k) {
    const n = k.n || 1, nPE = k.nPE || 1, rho = RHO0_AME[k.ame] || RHO0, rhoPE = RHO0_AME[k.amePE || k.ame] || RHO0, k1 = KRHO1[k.iso] || KRHO1.PR;
    const x = (XL * (k.fk || 1) * k.L) / n, xPE = (XL * (k.fk || 1) * k.L) / nPE;
    const r0 = (1000 * rho * k.L) / (n * k.S), rN = (1000 * rho * k.L) / (n * (k.SN || k.S)), rPE = (1000 * rhoPE * k.L) / (nPE * (k.SPE || k.S));
    return { p: plus(nd.p, Z(r0, x)), n: plus(nd.n, Z(r0 + rN, 2 * x)), pm: plus(nd.pm, Z(k1 * r0, x)), nm: plus(nd.nm, Z(k1 * (r0 + rN), 2 * x)), em: plus(nd.em, Z(k1 * (r0 + rPE), x + xPE)) };
  }
  // la longueur maximale d'un câble k (sans L) partant du nœud nd pour que le courant de la boucle reste ≥ Im (A) :
  // boucle « nm » (Ik1 min, phase + neutre), « pm » (Ik2 min, deux phases), « em » (If, phase + PE ; alpha en IT)
  const ZERO = { p: Z(0, 0), n: Z(0, 0), pm: Z(0, 0), nm: Z(0, 0), em: Z(0, 0) };
  function lmaxBoucle(nd, k, Im, boucle, alpha) {
    const d = ajouterCable(ZERO, Object.assign({}, k, { L: 1 }))[boucle];   // l'impédance d'un mètre de cette boucle
    const zt = boucle === "pm" ? (1000 * CMIN * U) / (2 * Im) : (1000 * (alpha || 1) * CMIN * U0N) / Im;
    return longueurPour(nd[boucle], d.R, d.X, zt);
  }
  // les courants de court-circuit d'un nœud, en kA (V / mΩ) ; regime IT : If est le courant du second défaut (α)
  function iksDe(nd, regime, avecN) {
    const a = regime === "IT" ? (avecN ? ALPHA_IT.avecN : ALPHA_IT.sansN) : 1;
    return { ik3: (CMAX * U) / (R3 * zDe(nd.p)), ik2: (CMAX * U) / (2 * zDe(nd.p)), ik1: (CMAX * U0N) / zDe(nd.n),
      ik2min: (CMIN * U) / (2 * zDe(nd.pm)), ik1min: (CMIN * U0N) / zDe(nd.nm), if: (a * CMIN * U0N) / zDe(nd.em), alpha: a };
  }
  const iccDe = (nd) => (CMAX * U) / (R3 * zDe(nd.p || nd));   // Ik3 max (kA) d'un nœud (ou d'une impédance de phase)
  // la longueur L (m) pour laquelle la boucle z0 + (a, b) × L (mΩ) atteint l'impédance zt ; 0 si z0 l'atteint déjà
  function longueurPour(z0, a, b, zt) {
    const A = a * a + b * b, B = 2 * (z0.R * a + z0.X * b), C = z0.R * z0.R + z0.X * z0.X - zt * zt;
    return C >= 0 ? 0 : (-B + Math.sqrt(B * B - 4 * A * C)) / (2 * A);
  }
  const fkDe = (dim) => (dim && dim.freq === 60 ? 1.2 : 1);
  const In0 = (r) => r.In > 0;
  const neutreDistribue = (c) => !(c.phases === 3 && (c.recepteur === "moteur" || c.recepteur === "chauffage"));
  const finDe = (nd, c, S, dim) => ajouterCable(nd, { L: c.L, S, SN: S, SPE: peDe(S, c.pose), iso: c.isolant, fk: fkDe(dim) });
  // la protection contre les courts-circuits : le plus petit court-circuit au bout du câble (Ik1 min si le neutre est
  // distribué, Ik2 min sinon) doit dépasser le seuil magnétique haut Im du disjoncteur, pour qu'il coupe tout de suite
  function courtsCircuits(c, r, S, ctx) {
    const dim = ctx.dim, fk = fkDe(dim), nd = ctx.noeud, fin = finDe(nd, c, S, dim);
    const C = { neutre: neutreDistribue(c) };
    C.ikMin = C.neutre ? (CMIN * U0N) / zDe(fin.nm) : (CMIN * U) / (2 * zDe(fin.pm));   // kA
    if (c.prot !== "disj") { C.fusible = true; C.ok = null; return C; }
    C.k = COURBES[c.courbe].max; C.Im = C.k * r.In;
    C.Lmax = lmaxBoucle(nd, { S, SN: S, SPE: peDe(S, c.pose), iso: c.isolant, fk }, C.Im, C.neutre ? "nm" : "pm");
    C.ok = c.L <= C.Lmax + 1e-6;
    return C;
  }
  // la protection des personnes contre les contacts indirects
  function personnes(c, r, S, ctx) {
    const dim = ctx.dim, P = { regime: dim.neutre };
    if (dim.neutre === "TT") {
      P.idn = c.ddr || dim.ddr; P.parDepart = !!c.ddr; P.ra = dim.ra; P.limite = UL / dim.ra; P.ok = P.idn > 0 && P.idn / 1000 <= P.limite + 1e-9;
      return P;
    }
    if (c.prot !== "disj") { P.fusible = true; P.ok = c.ddr ? true : null; P.parDdr = !!c.ddr; return P; }
    const PE = peDe(S, c.pose), fk = fkDe(dim), nd = ctx.noeud;
    const k = COURBES[c.courbe].max, Im = k * r.In, m = S / PE;
    P.k = k; P.Im = Im; P.m = m; P.PE = PE; P.distribue = neutreDistribue(c);
    // le courant de défaut au bout du câble (boucle phase-PE, conducteurs chauds), et la longueur où il vaut Im
    P.alpha = dim.neutre === "IT" ? (P.distribue ? ALPHA_IT.avecN : ALPHA_IT.sansN) : 1;
    P.If = (1000 * P.alpha * CMIN * U0N) / zDe(finDe(nd, c, S, dim).em);   // A
    P.Lmax = lmaxBoucle(nd, { S, SN: S, SPE: PE, iso: c.isolant, fk }, Im, "em", P.alpha);
    // la méthode conventionnelle des sujets de BTS (0,8 U0, ρ = 0,0225, sans l'amont), pour comparer
    P.facteur = dim.neutre === "IT" ? (P.distribue ? 0.5 : R3 / 2) : 1;
    P.LmaxConv = (P.facteur * 0.8 * U0 * S) / (RHO * (1 + m) * Im);
    P.ok = c.L <= P.Lmax + 1e-6;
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
  // ce qui s'ajoute au calcul d'un circuit : Ik là où est la protection et au bout du câble, pouvoir de coupure, protection
  // contre les courts-circuits, personnes, sélectivité ; ctx.noeud : le jeu de barres d'où part le câble
  function protections(c, r, ctx) {
    if (!r || r.S == null || !r.In) return r;
    const nd = ctx.noeud, dim = ctx.dim;
    r.noeudDebut = nd; r.ikDebut = iksDe(nd, dim.neutre, true); r.icc = r.ikDebut.ik3;
    r.noeudFin = finDe(nd, c, r.S, dim); r.ik = iksDe(r.noeudFin, dim.neutre, neutreDistribue(c)); r.iccBout = r.ik.ik3;
    r.zDebut = nd.p; r.zFin = r.noeudFin.p;
    if (c.prot === "fus") { r.pdc = PDC_FUS; r.pdcOk = r.icc <= PDC_FUS + 1e-9; } else { r.pdc = PDC.find((x) => x >= r.icc - 1e-9) || null; r.pdcOk = r.pdc != null; }
    r.courbe = c.courbe; r.ddr = c.ddr || 0;
    r.cc = courtsCircuits(c, r, r.S, ctx); r.ikMin = r.cc.ikMin;
    r.pers = personnes(c, r, r.S, ctx);
    if (ctx.amont) { r.amontProt = ctx.amont; r.selec = selectivite(ctx.amont, { In: r.In, prot: c.prot, courbe: c.courbe }, r.icc); }
    return r;
  }
  function calculer(dim) {
    dim = dim || nouveau();
    if (!dim.source || !dim.neutre) dim = Object.assign({}, valider(dim), { departs: dim.departs || [], arrivee: dim.arrivee || null });
    const res = { origine: dim.origine, neutre: dim.neutre, freq: dim.freq === 60 ? 60 : 50, u: U, arrivee: null, bilan: null, departs: [] };
    const zs = (res.zs = zSource(dim));
    res.ik0 = iksDe(zs, dim.neutre, true); res.icc0 = res.ik0.ik3;
    const ctxC = (amont, noeud) => ({ origine: dim.origine, amont, freq: dim.freq, noeud, dim });
    let amont = 0, nTab = zs, protTab = null;
    if (dim.arrivee && dim.departs.length) {
      const B = (res.bilan = bilan(dim.departs, dim.arrivee.ks));
      const c = Object.assign({}, dim.arrivee, { recepteur: "autre", phases: 3, Ib: B.Ib, cos: B.cos, ddr: 0 });
      res.arrivee = circuit(c, ctxC(0, zs));
      if (res.arrivee.S != null) {
        amont = res.arrivee.dUp; protections(c, res.arrivee, { dim, noeud: zs });
        nTab = res.arrivee.noeudFin; protTab = { In: res.arrivee.In, prot: c.prot, courbe: c.courbe, nom: "Q0" };
      }
    }
    res.noeudTab = nTab; res.zTab = nTab.p; res.ikTab = iksDe(nTab, dim.neutre, true); res.iccTab = res.ikTab.ik3;
    res.departs = dim.departs.map((d, i) => {
      const nom = (d.prot === "fus" ? "F" : "Q") + (i + 1);
      if (d.recepteur !== "td") return protections(d, circuit(d, ctxC(amont, nTab)), { dim, noeud: nTab, amont: protTab });
      if (!d.sous.length) return { erreurs: ["Ajoute les départs de ce tableau divisionnaire : son câble se calcule avec le bilan de leurs puissances."], td: true, sous: [] };
      const Bt = bilan(d.sous, d.ks), c = Object.assign({}, d, { recepteur: "autre", phases: 3, Ib: Bt.Ib, cos: Bt.cos });
      const r = protections(c, circuit(c, ctxC(amont, nTab)), { dim, noeud: nTab, amont: protTab });
      r.td = true; r.bilan = Bt;
      if (r.S == null) { r.sous = d.sous.map(() => ({ erreurs: ["Le câble du tableau divisionnaire n'est pas calculé."] })); return r; }
      r.noeudTD = r.noeudFin; r.zTD = r.noeudTD.p; r.ikTD = iksDe(r.noeudTD, dim.neutre, true); r.iccTD = r.ikTD.ik3;
      const pT = { In: r.In, prot: d.prot, courbe: d.courbe, nom };
      r.sous = d.sous.map((x) => protections(x, circuit(x, ctxC(amont + r.dUp, r.noeudTD)), { dim, noeud: r.noeudTD, amont: pT }));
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
    // la chute de tension faite avec la formule des sujets de BTS (ρ = 0,0225, 230 V) est juste aussi
    if (k === "dUp" && r.dUpBts != null && Math.abs(v - r.dUpBts) <= C.tol(r.dUpBts)) return { ok: true, aide: "" };
    return { ok: false, aide: aideChamp(r, k, v, estArrivee) };
  }
  function aideChamp(r, k, v, estArrivee) {
    if (k === "Ib") return estArrivee ? "Bilan de puissance (Boucherot) : P = Σ P absorbées, Q = Σ P × tan φ, S = ks × √(P² + Q²), puis Ib = S / (√3 × U)."
      : r.phases === 3 ? `Ib = P / (√3 × U${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""}), avec P en watts et U = ${U} V.` : `Ib = P / (V${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""}), avec P en watts et V = ${V} V.`;
    if (k === "In" && r.InDonne) return "le calibre est dans les données de ce circuit.";
    if (k === "S" && r.SDonne) return "le câble existe déjà : sa section est dans les données.";
    if (k === "In") return `le calibre normalisé juste au-dessus de Ib (${r.prot === "fus" ? "fusibles gG : 2, 4, 6, 8, 10, 12, 16, 20, 25, 32, 40, 50, 63…" : "disjoncteur : 1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63…"}).`;
    if (k === "K") return "K = K1 × K2 × K3 : K1 pour la façon de poser, K2 pour les circuits côte à côte, K3 pour la température.";
    if (k === "Izp") return r.prot === "fus" ? "Fusibles gG : I'z = k3 × In / K, avec k3 = 1,31 si In < 16 A, sinon 1,10." : "Disjoncteur : I'z = In / K.";
    if (k === "S") {
      const e = (r.essais || []).find((x) => Math.abs(x.S - v) < 0.001);
      if (e && e.okU && e.cc && e.cc.ok === false) return `Avec ${fr(v)} mm², la chute de tension va, mais le court-circuit au bout du câble serait trop faible pour faire couper le disjoncteur tout de suite : prends une section au-dessus.`;
      if (e && e.okU && e.pers && e.pers.ok === false) return `Avec ${fr(v)} mm², la chute de tension va, mais un défaut d'isolement au bout du câble ne ferait pas couper le disjoncteur assez vite : prends une section au-dessus.`;
      if (Math.abs(v - r.S0) < 0.001 && r.S0 !== r.S) return `${fr(r.S0)} mm² suffit pour l'échauffement, mais la chute de tension est trop grande : prends une section au-dessus, et vérifie encore.`;
      return `Dans le tableau, lettre ${r.lettre}, colonne ${r.colNom} : la première valeur au moins égale à I'z ; puis vérifie que la chute de tension reste sous ${fr(r.lim)} %${r.amont ? " (avec celle de l'arrivée)" : ""}.`;
    }
    if (k === "dUp") {
      const e0 = r.essais && r.essais[0];
      if (e0 && r.S0 !== r.S && Math.abs(v - e0.p) <= Math.max(0.05, 0.05 * e0.p)) return `C'est la chute avec ${fr(r.S0)} mm² : refais-la avec la section que tu as gardée.`;
      return `ΔU = b × (ρ1 × L × cos φ / S + λ × L × sin φ) × Ib, b = ${r.b} ${r.b === 1 ? "en triphasé" : "en monophasé"}, ρ1 = ${fr(r.rho1, 4)} Ω·mm²/m (cuivre ${r.isolant === "PVC" ? "PVC à 70 °C" : "PR à 90 °C"}), λ = ${fr(r.lam, 6)} Ω/m ; puis ΔU % = 100 × ΔU / U0, avec U0 = ${U} / √3 = ${fr(U0N, 1)} V (avec 0,0225 et ${V} V, comme dans les sujets de BTS, c'est accepté aussi).`;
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
      L.push({ t: "Courant d'emploi", f: `Ib = ks × S / (√3 × U) = ${fr(B.ks)} × ${fr(B.S, 0)} / (1,732 × ${U}) = ${fr(r.Ib, 1)} A ; cos φ = P / S = ${fr(B.cos, 3)}` });
    } else {
      const P = c.P * 1000;
      const div = c.phases === 3 ? `1,732 × ${U}${r.eta !== 1 ? " × " + fr(r.eta) : ""}${r.cos !== 1 ? " × " + fr(r.cos) : ""}` : `${V}${r.eta !== 1 ? " × " + fr(r.eta) : ""}${r.cos !== 1 ? " × " + fr(r.cos) : ""}`;
      const form = c.phases === 3 ? `P / (√3 × U${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""})` : `P / (V${r.eta !== 1 ? " × η" : ""}${r.cos !== 1 ? " × cos φ" : ""})`;
      L.push({ t: "Courant d'emploi", f: `Ib = ${form} = ${fr(P, 0)} / (${div}) = ${fr(r.Ib, 1)} A` });
    }
    if (!r.In) return L;
    L.push(r.InDonne ? { t: "Protection", ok: r.okIn, f: `Calibre donné : ${r.prot === "fus" ? "fusibles gG" : "disjoncteur"} de ${fr(r.In)} A ${r.okIn ? "≥" : "<"} Ib = ${fr(r.Ib, 1)} A ${r.okIn ? "✓" : "✗ : il couperait en service normal"}` }
      : { t: "Protection", f: `In ≥ Ib : ${r.prot === "fus" ? "fusibles gG" : "disjoncteur"} de ${fr(r.In)} A (le calibre normalisé juste au-dessus de ${fr(r.Ib, 1)} A)` });
    L.push({ t: "Coefficient K", f: `K1 = ${fr(r.K1)} (lettre ${r.lettre} : ${r.pose.texte.toLowerCase()}) ; K2 = ${fr(r.K2)} (${r.voisins} circuit${r.voisins > 1 ? "s" : ""} côte à côte, ${K2[r.ligneK2].texte}) ; K3 = ${fr(r.K3)} (${r.temp} °C, isolant ${r.isolant}) ; K = K1 × K2 × K3 = ${fr(r.K, 3)}` });
    L.push({ t: "Courant I'z", f: r.prot === "fus" ? `I'z = k3 × In / K = ${fr(r.k3f)} × ${fr(r.In)} / ${fr(r.K, 3)} = ${fr(r.Izp, 1)} A (fusibles gG : k3 = ${fr(r.k3f)} car In ${r.In < 16 ? "< 16 A" : "≥ 16 A"})` : `I'z = In / K = ${fr(r.In)} / ${fr(r.K, 3)} = ${fr(r.Izp, 1)} A` });
    if (r.SDonne) L.push({ t: "Câble existant (échauffement)", ok: r.okIz, f: `Tableau, lettre ${r.lettre}, colonne ${r.colNom} : ${fr(r.S)} mm² → ${fr(r.Izt)} A, donc Iz = K × ${fr(r.Izt)} = ${fr(r.Iz, 1)} A ${r.okIz ? "≥" : "<"} ${r.k3f > 1 ? `k3 × In = ${fr(r.k3f * r.In, 1)}` : `In = ${fr(r.In)}`} A ${r.okIz ? "✓" : `✗ : le câble chaufferait trop avant que la protection coupe (baisser le calibre${r.S0 ? `, ou un câble de ${fr(r.S0)} mm²` : ""})`}` });
    else if (r.S0 == null) return L;
    else L.push({ t: "Section (échauffement)", f: `Tableau, lettre ${r.lettre}, colonne ${r.colNom} (isolant ${r.isolant}, ${r.phases === 3 ? "3" : "2"} conducteurs chargés) : première valeur ≥ ${fr(r.Izp, 1)} A → ${fr(r.Iz0)} A, soit ${fr(r.S0)} mm²` });
    for (const e of r.essais) {
      const ok = e.okU, dernier = r.S != null && e.S === r.S;
      L.push({ t: `Chute de tension avec ${fr(e.S)} mm²`, f: `ΔU = ${r.b} × (${fr(r.rho1, 4)} × ${fr(c.L)} × ${fr(r.cos, 3)} / ${fr(e.S)} + ${fr(r.lam, 6)} × ${fr(c.L)} × ${fr(r.sin, 3)}) × ${fr(r.Ib, 1)} = ${fr(e.dU, 2)} V, soit 100 × ${fr(e.dU, 2)} / ${fr(U0N, 1)} = ${fr(e.p, 2)} %${r.amont ? ` ; avec l'arrivée : ${fr(r.amont, 2)} + ${fr(e.p, 2)} = ${fr(e.p + r.amont, 2)} %` : ""} ${ok ? "≤" : ">"} ${fr(r.lim)} % ${ok ? "✓" : "✗ : section au-dessus"}`, ok });
      // la section tient la chute de tension, mais le magnétique ne couperait pas au bout du câble : celle au-dessus
      if (ok && !dernier && e.cc && e.cc.ok === false) L.push({ t: `Court-circuit au bout avec ${fr(e.S)} mm²`, ok: false, f: `Ik min = ${fr(1000 * e.cc.ikMin, 0)} A < Im = ${e.cc.k} × ${fr(r.In)} = ${fr(e.cc.Im)} A : le disjoncteur ne couperait pas tout de suite ✗ : section au-dessus` });
      else if (ok && !dernier && e.pers && e.pers.ok === false) L.push({ t: `Défaut d'isolement au bout avec ${fr(e.S)} mm²`, ok: false, f: `If = ${fr(e.pers.If, 0)} A < Im = ${fr(e.pers.Im)} A : le disjoncteur ne couperait pas assez vite ✗ : section au-dessus` });
    }
    if (r.S != null && !r.SDonne) L.push({ t: "Résultat", f: `${fr(r.S)} mm² (Iz = K × ${fr(r.Izt)} = ${fr(r.Iz, 1)} A ≥ In = ${fr(r.In)} A) ; conducteur de protection PE : ${fr(r.PE)} mm²${r.PE === r.S && r.S > 16 ? " (dans le câble multiconducteur)" : ""}`, ok: true });
    return L.concat(etapesProtections(c, r));
  }
  // courts-circuits, pouvoir de coupure, protection contre les courts-circuits et des personnes, sélectivité (après la section)
  function etapesProtections(c, r) {
    const L = [];
    if (r.icc == null) return L;
    const z = r.zDebut, Z = zDe(z), A = 1000;
    L.push({ t: "Court-circuit maximal là où est la protection", f: `Tout ce qui est en amont (conducteurs à 20 °C) : Z = √(R² + X²) = √(${fr(z.R, 2)}² + ${fr(z.X, 2)}²) = ${fr(Z, 2)} mΩ ; Ik3 max = c max × U / (√3 × Z) = 1,1 × ${U} / (1,732 × ${fr(Z, 2)}) = ${fr(r.icc, 2)} kA` });
    L.push(c.prot === "fus" ? { t: "Pouvoir de coupure", f: `Fusibles gG : ${PDC_FUS} kA ${r.pdcOk ? "≥" : "<"} Ik3 max = ${fr(r.icc, 2)} kA ${r.pdcOk ? "✓" : "✗"}`, ok: r.pdcOk }
      : { t: "Pouvoir de coupure", f: r.pdc ? `PdC ≥ Ik3 max = ${fr(r.icc, 2)} kA : un disjoncteur de ${fr(r.pdc)} kA (pouvoirs de coupure courants : ${PDC.map((x) => fr(x)).join(", ")} kA)` : `Ik3 max = ${fr(r.icc, 2)} kA : plus que ${PDC[PDC.length - 1]} kA`, ok: r.pdcOk });
    const C = r.cc, fin = r.noeudFin;
    if (C && fin) {
      const zm = C.neutre ? fin.nm : fin.pm;
      L.push({ t: "Court-circuit minimal au bout du câble", f: C.neutre
        ? `Boucle phase + neutre, conducteurs chauds (ρ1 = ${fr(r.rho1, 4)}) : Z = √(${fr(zm.R, 2)}² + ${fr(zm.X, 2)}²) = ${fr(zDe(zm), 2)} mΩ ; Ik1 min = c min × U0 / Z = 0,9 × ${fr(U0N, 1)} / ${fr(zDe(zm), 2)} = ${fr(A * C.ikMin, 0)} A`
        : `Deux phases (pas de neutre), conducteurs chauds (ρ1 = ${fr(r.rho1, 4)}) : Z = √(${fr(zm.R, 2)}² + ${fr(zm.X, 2)}²) = ${fr(zDe(zm), 2)} mΩ ; Ik2 min = c min × U / (2 × Z) = 0,9 × ${U} / (2 × ${fr(zDe(zm), 2)}) = ${fr(A * C.ikMin, 0)} A` });
      L.push(C.fusible ? { t: "Protection contre les courts-circuits", f: `Fusibles gG : vérifier sur la courbe du fusible que ${fr(A * C.ikMin, 0)} A le fait fondre en moins de 5 s.` }
        : { t: "Protection contre les courts-circuits", ok: C.ok, f: `Seuil magnétique haut Im = ${C.k} × In = ${C.k} × ${fr(r.In)} = ${fr(C.Im)} A (courbe ${c.courbe}) ; Ik min = ${fr(A * C.ikMin, 0)} A ${C.ok ? "≥" : "<"} Im ${C.ok ? "✓ : le disjoncteur coupe tout de suite, même au bout du câble" : "✗ : il ne couperait pas tout de suite : courbe B, section plus grande ou câble plus court"} ; longueur maximale protégée : ${fr(C.Lmax, 0)} m` });
    }
    const P = r.pers;
    if (P && P.regime === "TT") L.push({ t: "Protection des personnes (TT)", ok: P.ok, f: P.idn ? `Le différentiel de ${P.idn} mA (${P.parDepart ? "sur ce départ" : "général"}) doit couper avant 50 V : IΔn ≤ UL / RA = 50 / ${fr(P.ra)} = ${fr(P.limite, 2)} A ${P.ok ? "✓" : "✗ : prise de terre trop résistante, ou différentiel plus sensible"}` : "En TT, il faut un différentiel (sur le départ, ou général à l'origine) ✗" });
    else if (P && P.fusible) L.push({ t: `Protection des personnes (${P.regime})`, ok: P.ok, f: P.parDdr ? "Un différentiel sur ce départ protège les personnes ✓" : "Fusibles gG : la longueur maximale protégée se lit sur la courbe du fusible (le courant qui le fait fondre en 0,4 s ou 5 s)." });
    else if (P && fin) {
      const ze = fin.em, it = P.regime === "IT";
      L.push({ t: `Protection des personnes (${it ? "IT, second défaut" : "TN"})`, ok: P.ok,
        f: `Défaut franc au bout, boucle phase + PE (${fr(r.S)} + ${fr(P.PE)} mm², chauds) : Z = √(${fr(ze.R, 2)}² + ${fr(ze.X, 2)}²) = ${fr(zDe(ze), 2)} mΩ ; If = ${it ? fr(P.alpha) + " × " : ""}0,9 × ${fr(U0N, 1)} / ${fr(zDe(ze), 2)} = ${fr(P.If, 0)} A${it ? (P.distribue ? " (neutre distribué : α = 0,5)" : " (neutre non distribué : α = 0,86)") : ""} ; Im = ${fr(P.Im)} A : ${P.If >= P.Im - 1e-6 ? "If ≥ Im ✓" : P.parDdr ? "If < Im, mais le différentiel du départ protège ✓" : "If < Im ✗ : courbe B, section plus grande, câble plus court ou différentiel"} ; longueur maximale protégée : ${fr(P.Lmax, 0)} m (la méthode conventionnelle des sujets de BTS, 0,8 × ${U0} × S / (0,0225 × (1 + m) × Im), donne ${fr(P.LmaxConv, 0)} m : elle ne voit pas l'amont)` });
    }
    if (r.selec) {
      const a = r.amontProt, S = r.selec, nomA = `${a.nom} (${fr(a.In)} A${a.prot === "fus" ? " gG" : " " + a.courbe})`;
      L.push({ t: `Sélectivité avec ${a.nom}`, ok: S.type === "totale" ? true : S.type === "non" ? false : undefined,
        f: S.fusibles ? `Fusibles gG : ${fr(a.In)} A ${S.type === "totale" ? "≥" : "<"} 1,6 × ${fr(r.In)} A : ${S.type === "totale" ? "sélectivité totale ✓" : "pas sélectifs ✗"}`
          : S.type === "?" ? `${nomA} en amont : fusibles et disjoncteur ensemble, comparer leurs courbes.`
          : S.type === "non" ? `${nomA} en amont : In amont < 1,6 × In (${fr(a.In)} < ${fr(1.6 * r.In, 1)} A) : pas de sélectivité ✗`
          : `${nomA} en amont : In amont ≥ 1,6 × In, et Ik3 max = ${fr(r.icc, 2)} kA ${S.type === "totale" ? "<" : "≥"} Im amont = ${COURBES[a.courbe].min} × ${fr(a.In)} A = ${fr(S.ImA / 1000, 2)} kA : ${S.type === "totale" ? "sélectivité totale ✓" : `sélectivité partielle, jusqu'à ${fr(S.ImA / 1000, 2)} kA`}` });
    }
    return L;
  }
  // l'origine de l'installation : la source, le câble d'arrivée, la charge du transformateur
  function etapesInstallation(dim, res) {
    const L = [], z = res.zs, s = dim.source, k = res.ik0, mz = (q) => fr(zDe(q), 2);
    if (dim.origine === "prive") {
      L.push({ t: "Réseau HTA en amont", f: `Ramené en basse tension : ZQ = c × UrT² / S"kQ = 1,1 × ${fr(URT)}² / ${fr(s.scc)} MVA = ${fr(z.Za, 3)} mΩ pour les Ik max (c = 1 pour les Ik min : ${fr(z.Zamin, 3)} mΩ) ; XQ = 0,995 × ZQ ; RQ = 0,1 × XQ` });
      L.push({ t: `Transformateur ${s.sn} kVA`, f: `UrT = 1,05 × ${U} = ${fr(URT)} V (tension à vide) ; ZT = ucc × UrT² / Sn = ${fr(s.ucc / 100)} × ${fr(URT)}² / ${fr(s.sn * 1000, 0)} = ${fr(z.Zt, 2)} mΩ ; RT = Pcu × UrT² / Sn² = ${fr(s.pcu, 0)} × ${fr(URT)}² / ${fr(s.sn * 1000, 0)}² = ${fr(z.Rt, 2)} mΩ ; XT = √(ZT² − RT²) = ${fr(z.Xt, 2)} mΩ` });
      L.push({ t: "Courts-circuits aux bornes du transformateur", f: `Z = √((RQ + RT)² + (XQ + XT)²) = ${mz(z.p)} mΩ ; Ik3 max = 1,1 × ${U} / (√3 × Z) = ${fr(k.ik3, 2)} kA ; Ik1 max = 1,1 × ${fr(U0N, 1)} / Z(phase + neutre) = ${fr(k.ik1, 2)} kA ; Ik2 min = 0,9 × ${U} / (2 × ${mz(z.pm)}) = ${fr(k.ik2min, 2)} kA ; Ik1 min = 0,9 × ${fr(U0N, 1)} / ${mz(z.nm)} = ${fr(k.ik1min, 2)} kA` });
    } else L.push({ t: "Réseau public", f: `Ik3 max au point de livraison : ${fr(s.icc)} kA (donné par le distributeur) ; Z = 1,1 × ${U} / (√3 × Ik3) = ${fr(z.Za, 2)} mΩ (X = 0,995 × Z, R = 0,1 × X), la même pour les Ik min : Ik2 min = 0,9 × ${U} / (2 Z) = ${fr(k.ik2min, 2)} kA, Ik1 min = ${fr(k.ik1min, 2)} kA` });
    if (dim.freq === 60) L.push({ t: "Réseau à 60 Hz", f: "Les réactances des câbles sont 1,2 fois plus grandes qu'en 50 Hz : λ = 0,096 mΩ/m (comme Caneco)." });
    const A = res.arrivee;
    if (A && A.S != null) {
      const zc = zCable(dim.arrivee.L, A.S, fkDe(dim)), kt = res.ikTab;
      L.push({ t: "Câble d'arrivée", f: `R = ρ0 × L / S = 0,01851 × ${fr(dim.arrivee.L)} / ${fr(A.S)} = ${fr(zc.R, 2)} mΩ à 20 °C (× ${fr(KRHO1[dim.arrivee.isolant] || 1.28)} quand il est chaud) ; X = ${fr(XL * fkDe(dim), 3)} × ${fr(dim.arrivee.L)} = ${fr(zc.X, 2)} mΩ ; au tableau principal : Ik3 max = 1,1 × ${U} / (√3 × ${mz(res.zTab)}) = ${fr(kt.ik3, 2)} kA ; Ik1 min = ${fr(kt.ik1min, 2)} kA` });
    }
    if (res.charge != null) L.push({ t: "Charge du transformateur", ok: res.charge <= 1, f: `S appelée = ${res.bilan ? "ks × " : ""}√(P² + Q²) = ${fr(res.Sappelee / 1000, 1)} kVA, soit ${fr(100 * res.charge, 0)} % de ${s.sn} kVA ${res.charge <= 1 ? "✓" : "✗ : prendre le transformateur au-dessus"}` });
    L.push({ t: "La méthode", f: "Celle de Caneco BT (NF C 15-100, guide FD C 15-500) : c = 1,1 pour les courants de court-circuit maximaux (pouvoir de coupure), c = 0,9 pour les minimaux (le disjoncteur doit couper au bout des câbles) ; conducteurs à 20 °C (ρ0 = 0,01851) pour les maximaux, chauds pour les minimaux et la chute de tension (ρ1 = 1,28 ρ0 en PR, 1,20 ρ0 en PVC)." });
    return L;
  }
  // la note de calcul : une ligne par circuit (l'arrivée, les départs, ceux des tableaux divisionnaires)
  function noteCalcul(dim, res) {
    const L = [], ligne = (nom, c, r, sous) => {
      if (!r || r.S == null) return L.push({ nom, sous: !!sous, erreur: (r && r.erreurs && r.erreurs[0]) || "pas calculé" });
      const P = r.pers || {}, S = r.selec, C = r.cc || {};
      L.push({ nom, sous: !!sous, k: fr(r.K, 2), ib: fr(r.Ib, 1), prot: (c.prot === "fus" ? `gG ${fr(r.In)} A` : `Disj. ${fr(r.In)} A ${c.courbe}`) + (r.okIn === false ? " ✗" : "") + (c.ddr ? ` · DDR ${c.ddr} mA` : ""),
        cable: `${conducteurs(c, r)} mm² · ${fr(c.L)} m`, iz: fr(r.Iz, 1) + (r.okIz === false ? " ✗" : ""), du: fr(r.total, 2) + (r.okU === false ? " ✗" : ""), icc: r.icc != null ? fr(r.icc, 2) : "",
        // Ik min au bout du câble : le disjoncteur coupe-t-il tout de suite ?
        ikmin: r.ikMin != null ? fr(r.ikMin, 2) + (C.ok === true ? " ✓" : C.ok === false ? " ✗" : "") : "",
        pdc: r.icc == null ? "" : (r.pdc ? fr(r.pdc) : "> 150") + " kA" + (r.pdcOk ? "" : " ✗"),
        pers: P.regime === "TT" ? (P.idn ? `DDR ${P.idn} mA ${P.ok ? "✓" : "✗"}` : "pas de DDR ✗") : P.fusible ? (P.parDdr ? "DDR du départ ✓" : "voir le fabricant") : P.Lmax != null ? `Lmax ${fr(P.Lmax, 0)} m ${P.ok ? "✓" : "✗"}${P.parDdr ? " (DDR)" : ""}` : "",
        selec: !S ? "—" : S.type === "totale" ? "totale" : S.type === "partielle" ? `partielle (≤ ${fr(S.ImA / 1000, 1)} kA)` : S.type === "non" ? "non" : "à vérifier",
        ok: r.pdcOk !== false && P.ok !== false && C.ok !== false && r.okIz !== false && r.okU !== false && r.okIn !== false });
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
      return h + T(x, yr + 80, `${fr(d.P)} kW · ${d.phases === 3 ? U : V} V`, 'text-anchor="middle"');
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
    s += T(xs0 + 26, 56, `${U} V / ${V} V · ${dim.freq === 60 ? 60 : 50} Hz · 3 phases + neutre · schéma ${dim.neutre || "TT"}${res.icc0 != null ? ` · Ik3 max ${kA(res.icc0)}` : ""}`);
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
    s += `<line x1="${xs0 - 20}" y1="${yb}" x2="${xb2}" y2="${yb}" stroke="#1b1b1b" stroke-width="5"/>` + T(xb2 - 4, yb - 10, `Tableau principal${res.iccTab != null ? " · Ik3 max " + kA(res.iccTab) : ""}`, 'text-anchor="end" font-weight="bold"');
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
      s += T(xa, ytd - 6, `${d.nom.length > 22 ? d.nom.slice(0, 21) + "…" : d.nom}${r.iccTD != null ? " · Ik3 max " + kA(r.iccTD) : ""}`, 'font-weight="bold" font-size="11"');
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
      : `Réseau public basse tension, Ik3 max ${fr(s.icc)} kA au point de livraison`) + ` ; ${U} V entre phases, ${V} V entre phase et neutre, ${dim.freq === 60 ? 60 : 50} Hz ; régime de neutre ${dim.neutre || "TT"}`
      + ((dim.neutre || "TT") === "TT" ? ` (prise de terre RA = ${fr(dim.ra)} Ω, ${dim.ddr ? "différentiel général " + dim.ddr + " mA" : "pas de différentiel général"})` : "") + ".";
  }
  function resumeInstallation(dim, res) {
    const L = [`Ik3 max ${dim.origine === "prive" ? "aux bornes du transformateur" : "au point de livraison"} ${fr(res.icc0, 2)} kA`];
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
    const sol = `<path d="M2 11h60"/><path d="M6 11l-4 5M16 11l-4 5M26 11l-4 5M36 11l-4 5M46 11l-4 5M56 11l-4 5" stroke-width=".8"/><path d="M8 24h1M13 35h1M51 25h1M55 36h1M18 21h1M47 38h1" stroke-width="2"/>`;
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
      fourreau: sol + c(32, 29, 10) + c(32, 30, 6) + fils(32, 30, 2.6),
      enterre: sol + c(32, 28, 7) + fils(32, 28, 3),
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
      <p class="discret">Au-delà de 9 circuits en une seule couche : pas de réduction de plus (sauf enterrés).</p>`;
    const t3 = `<table class="dim-tab dim-t3"><thead><tr><th>Température de l'air (°C)</th>${TEMPS.map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody>${["PVC", "PR"].map((i) =>
      `<tr><td>Isolant ${i}</td>${K3[i].map((v) => `<td>${fr(v)}</td>`).join("")}</tr>`).join("")}<tr><th>Température du sol (câbles enterrés, °C)</th>${TEMPS.map((t) => `<th>${t}</th>`).join("")}</tr>${["PVC", "PR"].map((i) =>
      `<tr><td>Isolant ${i}</td>${K3_SOL[i].map((v) => `<td>${fr(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const pos = (L) => { const r = new Array(9).fill(""); for (const k of Object.keys(COL[L])) r[COL[L][k] - 1] = k; return r; };
    const t4 = `<table class="dim-tab dim-t4"><thead><tr><th>Lettre</th><th colspan="9">Isolant et nombre de conducteurs chargés (3 en triphasé, 2 en monophasé)</th></tr>${Object.keys(COL).filter((L) => L !== "D").map((L) =>
      `<tr><th>${L}</th>${pos(L).map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}<tr><th>S (mm²)</th><th colspan="9">Courant admissible (A), conducteurs en cuivre</th></tr></thead><tbody>${SECTIONS.map((S, i) =>
      `<tr><th>${fr(S)}</th>${IZ[i].slice(0, 9).map((v) => `<td>${v == null ? "" : fr(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    const t5 = `<table class="dim-tab dim-t4"><thead><tr><th>Lettre D (enterrés)</th>${Object.keys(COL.D).map((k) => `<td>${k}</td>`).join("")}</tr><tr><th>S (mm²)</th><th colspan="4">Courant admissible (A), cuivre, sol à 20 °C</th></tr></thead><tbody>${SECTIONS.map((S, i) =>
      `<tr><th>${fr(S)}</th>${IZ[i].slice(9).map((v) => `<td>${fr(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return `<h4>1. La lettre et K1 (façon de poser)</h4><div class="nomen-defil">${t1}</div>
      <h4>2. K2 (circuits côte à côte)</h4><div class="nomen-defil">${t2}</div>
      <h4>3. K3 (température)</h4><div class="nomen-defil">${t3}</div>
      <h4>4. La section : courants admissibles</h4><p class="discret">Dans la ligne de ta lettre, trouve ta colonne (isolant et nombre de conducteurs chargés), puis descends jusqu'à la première valeur au moins égale à I'z.</p><div class="nomen-defil">${t4}</div>
      <p class="discret">Câbles enterrés : ce tableau-ci, avec la température du sol (souvent 25 °C ici).</p><div class="nomen-defil">${t5}</div>
      <h4>5. Calibres, fusibles, chute de tension</h4>
      <ul class="dim-memo"><li>Disjoncteurs : ${CAL.disj.join(", ")} A.</li><li>Fusibles gG : ${CAL.fus.join(", ")} A ; avec des fusibles gG, I'z = k3 × In / K : k3 = 1,31 si In &lt; 16 A, 1,10 sinon.</li>
      <li>ΔU = b × (ρ1 × L × cos φ / S + λ × L × sin φ) × Ib, en volts : b = 1 en triphasé, 2 en monophasé ; ρ1 = 0,0237 Ω·mm²/m (cuivre, isolant PR à 90 °C : 1,28 × ρ0) ou 0,0222 (PVC à 70 °C : 1,20 × ρ0) ; λ = 0,08 mΩ/m = 0,00008 Ω/m (0,096 mΩ/m en 60 Hz) ; L en mètres, S en mm². Puis ΔU % = 100 × ΔU / U0, U0 = U / √3 (230,9 V en 400 V, 219,4 V en 380 V). Ce sont les valeurs de Caneco ; les sujets de BTS donnent souvent ρ1 = 0,0225 et 230 V : à peine 5 % d'écart.</li>
      <li>Chute de tension la plus grande permise, de l'origine de l'installation au récepteur : éclairage 3 %, autres usages 5 % (réseau public basse tension) ; 6 % et 8 % derrière un poste de transformation privé.</li>
      <li>Conducteur de protection PE (cuivre) : dans un câble multiconducteur (5G25…), la même section que les phases ; sinon (fils, câbles à un conducteur), au moins la section des phases jusqu'à 16 mm², 16 mm² de 16 à 35 mm², la moitié au-delà.</li></ul>
      <h4>6. Courts-circuits et protection des personnes (comme Caneco)</h4>
      <ul class="dim-memo"><li>Méthode des impédances : Z = √(R² + X²) de tout ce qui est en amont (mΩ). Réseau HTA ramené en basse tension : ZQ = c × UrT² / S"kQ (c = 1,1 pour les Ik max, 1 pour les Ik min), XQ = 0,995 ZQ, RQ = 0,1 XQ. Transformateur : ZT = ucc × UrT² / Sn, RT = Pcu × UrT² / Sn², XT = √(ZT² − RT²), avec UrT = 1,05 × U (la tension à vide : 420 V en 400 V). Câble : R = ρ × L / S, X = λ × L (λ = 0,08 mΩ/m).</li>
      <li>Courants maximaux (conducteurs à 20 °C, ρ0 = 0,01851 Ω·mm²/m) : Ik3 max = 1,1 × U / (√3 × Z) ; Ik1 max = 1,1 × U0 / Z(phase + neutre). Le pouvoir de coupure doit dépasser Ik3 max là où est la protection : ${PDC.map((x) => fr(x)).join(", ")} kA ; fusibles gG : ${PDC_FUS} kA.</li>
      <li>Courants minimaux (conducteurs chauds, ρ1) au bout du câble : Ik2 min = 0,9 × U / (2 × Z) ; Ik1 min = 0,9 × U0 / Z(phase + neutre). Le plus petit (Ik1 min s'il y a le neutre, Ik2 min sinon) doit dépasser le seuil magnétique haut Im du disjoncteur, sinon il ne coupe pas tout de suite : courbe B, section plus grande ou câble plus court.</li>
      <li>Transformateurs (huile, 20 kV / 400 V ; Caneco, sans les pertes du constructeur, prend Pcu = 0,31 × ucc × Sn) : ${TRANSFOS.map((t) => `${t.sn} kVA (ucc ${t.ucc} %, Pcu ${fr(t.pcu, 0)} W)`).join(" ; ")}.</li>
      <li>Seuil magnétique des disjoncteurs : courbe ${Object.keys(COURBES).map((k) => COURBES[k].texte).join(" ; courbe ")}.</li>
      <li>TN : un défaut d'isolement est un court-circuit phase-PE : If = 0,9 × U0 / Z(phase + PE), conducteurs chauds ; il faut If ≥ Im. IT, second défaut : If × 0,86 sans neutre, × 0,5 avec le neutre. La longueur maximale protégée est celle où If vaut Im. Les sujets de BTS donnent souvent la méthode conventionnelle, plus simple : Lmax = 0,8 × U0 × S / (ρ × (1 + m) × Im), ρ = 0,0225, m = S / SPE ; elle oublie l'amont, et trouve donc un peu plus long.</li>
      <li>TT : le différentiel doit couper avant 50 V : IΔn ≤ UL / RA, UL = 50 V, RA la résistance de la prise de terre des masses.</li>
      <li>Sélectivité ampèremétrique (disjoncteurs) : In amont ≥ 1,6 × In aval ; totale si l'Ik3 max en aval reste sous le seuil magnétique bas de l'amont, partielle sinon. Fusibles gG : In amont ≥ 1,6 × In aval.</li></ul>`;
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
        { id: "d3", nom: "Éclairage", recepteur: "eclairage", phases: 1, P: 2.4, cos: 0.95, prot: "disj", L: 60, pose: "conduit", isolant: "PR", voisins: 1, temp: 35 }] } },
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

  // f, avec la tension du réseau que donne qui(arguments) ; celle d'avant est remise ensuite
  const enU = (f, qui) => function () { const a = U; regler((qui.apply(null, arguments) || {}).u || a); try { return f.apply(null, arguments); } finally { regler(a); } };
  const duDim = (d) => d, duCircuit = (r) => r, duSecond = (c, r) => r;
  const API = { TENSIONS, tensions: (u) => (Number(u) === 380 ? [380, 220] : [400, 230]), U, V, RHO, LAMBDA, SECTIONS, IZ, COL, POSES, POSE, VOISINS, K2, TEMPS, K3, ISOLANTS, CAL, PROTS, RECEPTEURS, ORIGINES, CHAMPS, EXERCICES, EXEMPLE,
    CMAX, CMIN, URT, U0N, U0, RHO0, KRHO1, XL, UL, ALPHA_IT, PDC, PDC_FUS, COURBES, TRANSFOS, NEUTRES, DDRS,
    depart, arrivee, source, valider, nouveau, courant, circuit, bilan, calculer: enU(calculer, duDim), verifierChamp: enU(verifierChamp, duCircuit), lireNombre,
    etapes: enU(etapes, duSecond), etapesInstallation: enU(etapesInstallation, duDim), noteCalcul: enU(noteCalcul, duDim),
    zSource, zCable, ajouterCable, iksDe, longueurPour, lmaxBoucle, chuteDe, peDe, iccDe, conducteurs, RHO0_AME, unifilaire: enU(unifilaire, duDim), geoUnifilaire, pagesUnifilaire, UNI_ATTR,
    texteInstallation: enU(texteInstallation, duDim), resumeInstallation: enU(resumeInstallation, duDim), departsDuSchema, iconePose, tableaux, fr };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasDim = API;
})(typeof window !== "undefined" ? window : globalThis);
