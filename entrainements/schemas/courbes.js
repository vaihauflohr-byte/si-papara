/* =====================================================================
   Schéma simu — LES COURBES DE DÉCLENCHEMENT DES DISJONCTEURS, SELON LA MARQUE (4 décembre)
   Olivier : « Et aussi des courbes pour les disjoncteurs en fonction des marques… »
   Comme les catalogues (et Caneco, qui a les courbes des constructeurs) : pour chaque gamme, les seuils que le constructeur
   donne sur ses fiches techniques (vérifiés le 4 décembre 2026) :
   - disjoncteurs modulaires : la norme EN 60898-1 (B 3 à 5 In, C 5 à 10 In, D 10 à 20 In ; 1,13 In sans déclencher en 1 h,
     1,45 In déclenche en moins de 1 h ; à 2,55 In, entre 1 s et 60 s, 120 s au-dessus de 32 A ; à 30 °C) ;
     Schneider Acti9 iC60N (magnétique 4, 8 ou 12 In ± 20 % : B 3,2 à 4,8, C 6,4 à 9,6, D 9,6 à 14,4 In ; 1,13 / 1,45 In) ;
     Legrand DX³ (B 3 à 5, C 5 à 10, D 10 à 14, Z 2,4 à 3,6, MA 12 à 14 In, magnétique seul ; 1,05 / 1,3 In) ;
     Hager NBN, NCN, NDN (3 à 5, 5 à 10, 10 à 20 In ; 1,13 / 1,45 In) ; ABB S200 (B, C, D comme la norme ; Z 2 à 3 In, 1,05 / 1,2 In) ;
   - disjoncteurs-moteurs (1,05 Ir sans déclencher, 1,2 Ir déclenche, en 2 h ; à 7,2 Ir entre 2 et 10 s en classe 10A, entre 4
     et 10 s en classe 10) : Schneider TeSys GV2ME et GV3P (le seuil magnétique du catalogue, ± 20 %), Legrand MPX³ 32S
     (13 × Ie, le haut de la plage), ABB MS132 (Ii de la fiche) ;
   - disjoncteurs en boîtier moulé : Schneider Compact NSX100-160 TM-D (Ir de 0,7 à 1 In ; à 1,5 In entre 120 et 400 s ; 15 s à
     6 Ir ; magnétique fixe de 190 A à 1 250 A selon le calibre, ± 20 %) ; Legrand DPX³ 160 magnétothermique (Ir de 0,8 à 1 In ;
     magnétique fixe 400 A jusqu'à 40 A, 10 In au-dessus).
   La bande entre les deux bords : le déclenchement le plus rapide et le plus lent (tolérances, à froid). Entre les points
   donnés par le constructeur, la courbe est tracée en ligne droite sur les échelles logarithmiques, puis à I²t constant :
   c'est l'allure ; la notice du constructeur donne la courbe exacte. Aucun accès à la page : marche dans Node (essais).
   ===================================================================== */
(function (g) {
  "use strict";
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fr = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }).replace(/ /g, " ");
  const n2 = (x) => Math.round(x * 100) / 100;

  /* ---------- le thermique : les points des bords, en multiples de In (ou de Ir) ; tc, le temps conventionnel ---------- */
  const TH = {
    // EN 60898-1 : 1,13 In ne déclenche pas en 1 h, 1,45 In déclenche en moins de 1 h ; 2,55 In : 1 s à 60 s (120 s au-dessus de 32 A)
    "60898": (In) => ({ inf: 1.13, it: 1.45, tc: 3600, rapide: [[1.13, 3600], [2.55, 1]], lent: [[1.45, 3600], [2.55, In > 32 ? 120 : 60]] }),
    // IEC 60947-2 (les disjoncteurs modulaires qui la suivent) : 1,05 In / 1,3 In ; mêmes temps à 2,55 In
    "60947": (In) => ({ inf: 1.05, it: 1.3, tc: In > 63 ? 7200 : 3600, rapide: [[1.05, In > 63 ? 7200 : 3600], [2.55, 1]], lent: [[1.3, In > 63 ? 7200 : 3600], [2.55, In > 32 ? 120 : 60]] }),
    // courbe Z (ABB) : 1,05 In / 1,2 In
    "Z": (In) => ({ inf: 1.05, it: 1.2, tc: 3600, rapide: [[1.05, 3600], [2.55, 1]], lent: [[1.2, 3600], [2.55, In > 32 ? 120 : 60]] }),
    // disjoncteurs-moteurs : 1,05 Ir ne déclenche pas en 2 h, 1,2 Ir déclenche ; 7,2 Ir : 2 à 10 s (classe 10A), 4 à 10 s (classe 10)
    "10A": () => ({ inf: 1.05, it: 1.2, tc: 7200, rapide: [[1.05, 7200], [7.2, 2]], lent: [[1.2, 7200], [7.2, 10]] }),
    "10": () => ({ inf: 1.05, it: 1.2, tc: 7200, rapide: [[1.05, 7200], [7.2, 4]], lent: [[1.2, 7200], [7.2, 10]] }),
    // boîtiers moulés (IEC 60947-2) : 1,05 / 1,3 Ir ; Compact NSX TM-D : à 1,5 In entre 120 et 400 s, 15 s à 6 Ir
    "BM": (In) => ({ inf: 1.05, it: 1.3, tc: In > 63 ? 7200 : 3600, rapide: [[1.05, In > 63 ? 7200 : 3600], [1.5, 120], [6, 4.5]], lent: [[1.3, In > 63 ? 7200 : 3600], [1.5, 400], [6, 15]] })
  };
  const MCB = [0.5, 1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63];
  // les disjoncteurs-moteurs : nom de la plage, mini, maxi (A), seuil magnétique (A)
  const GV = [["GV2ME01", 0.1, 0.16, 1.5], ["GV2ME02", 0.16, 0.25, 2.4], ["GV2ME03", 0.25, 0.4, 5], ["GV2ME04", 0.4, 0.63, 8], ["GV2ME05", 0.63, 1, 13], ["GV2ME06", 1, 1.6, 22.5],
    ["GV2ME07", 1.6, 2.5, 33.5], ["GV2ME08", 2.5, 4, 51], ["GV2ME10", 4, 6.3, 78], ["GV2ME14", 6, 10, 138], ["GV2ME16", 9, 14, 170], ["GV2ME20", 13, 18, 223], ["GV2ME21", 17, 23, 327],
    ["GV2ME22", 20, 25, 327], ["GV2ME32", 24, 32, 416], ["GV3P40", 30, 40, 560], ["GV3P50", 37, 50, 700], ["GV3P65", 48, 65, 910], ["GV3P73", 62, 73, 1120], ["GV3P80", 70, 80, 1120]];
  const MPX = [[0.1, 0.16], [0.16, 0.25], [0.25, 0.4], [0.4, 0.63], [0.63, 1], [1, 1.6], [1.6, 2.5], [2.5, 4], [4, 6.3], [5, 8], [6, 10], [9, 13], [11, 17], [14, 22], [18, 26], [22, 32]]
    .map(([a, b]) => [`${fr(a)}-${fr(b)} A`, a, b, n2(13 * b)]);
  const MS132 = [["MS132-0.16", 0.1, 0.16, 1.56], ["MS132-0.25", 0.16, 0.25, 2.44], ["MS132-0.4", 0.25, 0.4, 3.9], ["MS132-0.63", 0.4, 0.63, 6.14], ["MS132-1.0", 0.63, 1, 11.5],
    ["MS132-1.6", 1, 1.6, 18.4], ["MS132-2.5", 1.6, 2.5, 28.75], ["MS132-4.0", 2.5, 4, 50], ["MS132-6.3", 4, 6.3, 78.75], ["MS132-10", 6.3, 10, 150], ["MS132-12", 8, 12, 180],
    ["MS132-16", 10, 16, 240], ["MS132-20", 16, 20, 300], ["MS132-25", 20, 25, 375], ["MS132-32", 25, 32, 480]];

  const GAMMES = [
    { id: "norme", marque: "Norme", nom: "EN 60898-1 (sans marque)", court: "Norme", sorte: "modulaire", th: "60898",
      courbes: { B: [3, 5], C: [5, 10], D: [10, 20] }, calibres: [1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125],
      source: "EN 60898-1 : B 3 à 5 In, C 5 à 10 In, D 10 à 20 In ; 1,13 In sans déclencher en 1 h, 1,45 In en moins de 1 h ; à 2,55 In, entre 1 et 60 s (120 s au-dessus de 32 A) ; à 30 °C" },
    { id: "schneider-ic60n", marque: "Schneider Electric", nom: "Acti9 iC60N", court: "iC60N", sorte: "modulaire", th: "60898",
      courbes: { B: [3.2, 4.8], C: [6.4, 9.6], D: [9.6, 14.4] }, calibres: MCB,
      source: "fiches produit Acti9 iC60N : déclenchement magnétique 4 × In ± 20 % (B), 8 × In ± 20 % (C), 12 × In ± 20 % (D) selon IEC 60947-2 ; 1,13 / 1,45 In selon IEC 60898-1, à 30 °C" },
    { id: "legrand-dx3", marque: "Legrand", nom: "DX³", court: "DX³", sorte: "modulaire", th: "60947",
      courbes: { B: [3, 5], C: [5, 10], D: [10, 14], Z: [2.4, 3.6], MA: [12, 14] },
      calibres: { B: [2, 6, 10, 16, 20, 25, 32, 40, 50, 63], C: [0.5, 1, 2, 3, 4, 6, 8, 10, 16, 20, 25, 32, 40, 50, 63], D: [0.5, 1, 2, 3, 4, 6, 8, 10, 16, 20, 25, 32, 40, 50, 63], Z: [1, 2, 3, 6, 10, 16, 20, 25], MA: [1.6, 2.5, 4, 6.3, 10, 12.5, 16, 25] },
      magSeul: ["MA"],
      source: "fiches techniques Legrand DX³ (F01298, F01303) : B 3 à 5 In, C 5 à 10 In, D 10 à 14 In, Z 2,4 à 3,6 In, MA 12 à 14 In (magnétique seul) ; 1,05 In sans déclencher, 1,3 In déclenche ; Z et MA : DX³ 25 kA" },
    { id: "hager", marque: "Hager", nom: "NBN / NCN / NDN 10 kA", court: "Hager", sorte: "modulaire", th: "60898",
      courbes: { B: [3, 5], C: [5, 10], D: [10, 20] }, calibres: [1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63],
      source: "fiches produit Hager (NBN, NCN, NDN) : seuil magnétique 3/5, 5/10, 10/20 In ; thermique 1,13 / 1,45 In ; calibrés à 30 °C" },
    { id: "abb-s200", marque: "ABB", nom: "S200", court: "S200", sorte: "modulaire", th: "60898",
      courbes: { B: [3, 5], C: [5, 10], D: [10, 20], Z: [2, 3] }, calibres: [0.5, 1, 2, 3, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63], thCourbe: { Z: "Z" },
      source: "catalogue ABB System pro M compact S200 : B 3 à 5 In, C 5 à 10 In, D 10 à 20 In, Z 2 à 3 In ; 1,13 / 1,45 In (Z : 1,05 / 1,2 In)" },
    { id: "schneider-gv2", marque: "Schneider Electric", nom: "TeSys GV2ME / GV3P", court: "GV2", sorte: "moteur", th: "10A", plages: GV,
      source: "catalogue TeSys : disjoncteurs-moteurs GV2ME et GV3P, classe 10A, seuil magnétique Id du catalogue ± 20 %" },
    { id: "legrand-mpx3", marque: "Legrand", nom: "MPX³ 32S", court: "MPX³", sorte: "moteur", th: "10A", plages: MPX,
      source: "fiches Legrand MPX³ 32S : seuil de déclenchement magnétique 13 × Ie (Ie, le haut de la plage), classe 10A" },
    { id: "abb-ms132", marque: "ABB", nom: "MS132", court: "MS132", sorte: "moteur", th: "10", plages: MS132,
      source: "fiche ABB MS132 (2CDC131021D0201) : classe 10 ; 1,05 × I sans déclencher, 1,2 × I déclenche ; Ii de 1,56 à 480 A selon la plage ; à 40 °C" },
    { id: "schneider-nsx", marque: "Schneider Electric", nom: "Compact NSX100-160 TM-D", court: "NSX TM-D", sorte: "boitier", th: "BM",
      calibres: [16, 25, 32, 40, 50, 63, 80, 100, 125, 160], k: [0.7, 0.8, 0.9, 1],
      im: { 16: 190, 25: 300, 32: 400, 40: 500, 50: 500, 63: 500, 80: 640, 100: 800, 125: 1250, 160: 1250 },
      source: "fiches Compact NSX TM-D : Ir réglable 0,7 à 1 × In ; à 1,5 In entre 120 et 400 s ; 15 s à 6 Ir ; magnétique fixe (TM16D 190 A, TM25D 300 A, TM32D 400 A, TM40D à TM63D 500 A, TM80D 640 A, TM100D 800 A, TM125D et TM160D 1 250 A) ± 20 %" },
    { id: "legrand-dpx3", marque: "Legrand", nom: "DPX³ 160 magnétothermique", court: "DPX³ 160", sorte: "boitier", th: "BM",
      calibres: [16, 25, 40, 63, 80, 100, 125, 160], k: [0.8, 0.9, 1], im: (In) => (In <= 40 ? 400 : 10 * In),
      source: "fiches Legrand DPX³ 160 : thermique réglable de 0,8 In à 1 In ; magnétique fixe 400 A de 16 à 40 A, 10 In de 63 à 160 A (± 20 %) ; allure du thermique de l'IEC 60947-2" }
  ];
  const SORTES = { modulaire: "Disjoncteurs modulaires", moteur: "Disjoncteurs-moteurs", boitier: "Disjoncteurs en boîtier moulé" };
  const gamme = (id) => GAMMES.find((x) => x.id === id) || null;
  const calibresDe = (G, courbe) => (Array.isArray(G.calibres) ? G.calibres : (G.calibres || {})[courbe] || []);
  const proche = (L, v) => { if (!L.length) return v; const n = Number(v); if (!Number.isFinite(n)) return L[0]; return L.find((x) => x >= n - 1e-9) || L[L.length - 1]; };

  /* ---------- un appareil : la gamme, la courbe, le calibre ou la plage, le réglage ---------- */
  function valider(o) {
    o = o && typeof o === "object" ? o : {};
    const G = gamme(o.g) || gamme("norme"), d = { g: G.id };
    if (G.sorte === "modulaire") {
      const C = Object.keys(G.courbes); d.courbe = C.indexOf(o.courbe) >= 0 ? o.courbe : C.indexOf("C") >= 0 ? "C" : C[0];
      d.In = proche(calibresDe(G, d.courbe), o.In == null ? 16 : o.In);
    } else if (G.sorte === "moteur") {
      const P = G.plages, ir = Number(o.ir);
      let p = P.find((x) => x[0] === o.p) || (Number.isFinite(ir) && ir > 0 ? P.find((x) => ir >= x[1] - 1e-9 && ir <= x[2] + 1e-9) : null) || P[Math.floor(P.length / 2)];
      d.p = p[0]; d.ir = n2(Math.max(p[1], Math.min(p[2], Number.isFinite(ir) && ir > 0 ? ir : p[2])));
    } else {
      d.In = proche(G.calibres, o.In == null ? 100 : o.In);
      const k = Number(o.k); d.k = G.k.indexOf(k) >= 0 ? k : 1;
    }
    return d;
  }
  // ce que l'appareil fait : son nom, son réglage, ses bords (en ampères), son seuil magnétique (A)
  function caracteristiques(d0) {
    const d = valider(d0), G = gamme(d.g), car = { d, G, sorte: G.sorte, ti: [0.01, 0.02] };
    const parA = (P, r) => (P ? P.map(([x, t]) => [x * r, t]) : null);
    if (G.sorte === "modulaire") {
      const [a, b] = G.courbes[d.courbe], seul = (G.magSeul || []).indexOf(d.courbe) >= 0, T = TH[(G.thCourbe || {})[d.courbe] || G.th](d.In);
      Object.assign(car, { In: d.In, Ir: d.In, mag: [a * d.In, b * d.In], magX: [a, b], seul, nom: `${G.marque === "Norme" ? "Norme" : G.court} ${d.courbe}${fr(d.In)}`, long: `${G.marque === "Norme" ? "Norme EN 60898-1" : G.marque + " " + G.nom} courbe ${d.courbe}, ${fr(d.In)} A` });
      car.th = seul ? null : { inf: T.inf * d.In, it: T.it * d.In, tc: T.tc, infX: T.inf, itX: T.it, rapide: parA(T.rapide, d.In), lent: parA(T.lent, d.In) };
    } else if (G.sorte === "moteur") {
      const p = G.plages.find((x) => x[0] === d.p), Id = p[3], T = TH[G.th]();
      Object.assign(car, { In: p[2], Ir: d.ir, plage: [p[1], p[2]], Id, mag: [0.8 * Id, 1.2 * Id], nom: `${G.id === "legrand-mpx3" ? "MPX³ " + p[0] : p[0]} à ${fr(d.ir)} A`, long: `${G.marque} ${G.nom} ${p[0]}${G.id === "legrand-mpx3" ? "" : ` (${fr(p[1])} à ${fr(p[2])} A)`}, réglé à Ir = ${fr(d.ir)} A`, classe: G.th });
      car.th = { inf: T.inf * d.ir, it: T.it * d.ir, tc: T.tc, infX: T.inf, itX: T.it, rapide: parA(T.rapide, d.ir), lent: parA(T.lent, d.ir) };
    } else {
      const Im = typeof G.im === "function" ? G.im(d.In) : G.im[d.In], Ir = n2(d.k * d.In), T = TH[G.th](d.In);
      const pr = (P) => parA(P, Ir);   // le thermique suit le réglage Ir
      Object.assign(car, { In: d.In, Ir, Im, mag: [0.8 * Im, 1.2 * Im], nom: `${G.court} ${fr(d.In)} A${d.k < 1 ? ` (Ir ${fr(d.k)} In)` : ""}`, long: `${G.marque} ${G.nom} ${fr(d.In)} A, Ir = ${fr(d.k)} × In = ${fr(Ir)} A` });
      car.th = { inf: T.inf * Ir, it: T.it * Ir, tc: T.tc, infX: T.inf, itX: T.it, rapide: pr(T.rapide), lent: pr(T.lent) };
    }
    if (d0 && d0.tempo) { car.ti = [0.1, 0.16]; car.tempo = true; }
    return car;
  }
  const carDe = (x) => (x && x.G && x.d ? x : caracteristiques(x));

  /* ---------- le temps de déclenchement à un courant : le plus court et le plus long (s) ; Infinity : ne déclenche pas ---------- */
  // entre deux points donnés, la forme d'un bilame : t = A / (I² − a), qui passe par les deux points, part presque à la
  // verticale près du seuil et finit à I²t constant ; au-delà du dernier point, la même forme continue
  function segment(p, q) { const [x1, t1] = p, [x2, t2] = q, a = (t1 * x1 * x1 - t2 * x2 * x2) / (t1 - t2); return { a, A: t2 * (x2 * x2 - a) }; }
  function bord(P, I) {
    if (!P || !(I >= P[0][0] - 1e-12)) return Infinity;
    if (P.length < 2) return P[0][1];
    let k = 1; while (k < P.length - 1 && I > P[k][0]) k++;
    const S = segment(P[k - 1], P[k]), t = S.A / (I * I - S.a);
    return t > 0 ? t : Infinity;
  }
  function temps(x, I) {
    const c = carDe(x);
    const a = I >= c.mag[0] - 1e-9 ? c.ti[0] : c.th ? bord(c.th.rapide, I) : Infinity;
    const b = I >= c.mag[1] - 1e-9 ? c.ti[1] : c.th ? bord(c.th.lent, I) : Infinity;
    return { min: Math.min(a, b), max: Math.max(a, b) };
  }
  const duree = (t) => (t === Infinity ? "jamais" : t < 1 ? `${fr(t * 1000, t < 0.1 ? 0 : 0)} ms` : t < 60 ? `${fr(t, t < 10 ? 1 : 0)} s` : t < 3600 ? `${fr(t / 60, t < 600 ? 1 : 0)} min` : `${fr(t / 3600, 1)} h`);
  // ce que fait chaque appareil à ce courant, en mots
  function lecture(L, I) {
    return L.map((x) => {
      const c = carDe(x), t = temps(c, I);
      let texte;
      if (t.min === Infinity) texte = "ne déclenche pas";
      else if (t.max === Infinity) texte = `peut déclencher au bout de ${duree(t.min)}, ou ne pas déclencher (entre le courant de non-déclenchement et celui de déclenchement)`;
      else if (t.max <= c.ti[1] + 1e-9) texte = c.tempo ? `déclenche sur court-circuit, temporisé (${duree(t.min)} à ${duree(t.max)})` : `instantané : moins de ${duree(t.max)} (magnétique)`;
      else if (t.min <= c.ti[0] + 1e-9) texte = `entre ${duree(t.min)} (magnétique) et ${duree(t.max)} (thermique) : I est dans la plage du magnétique`;
      else texte = `entre ${duree(t.min)} et ${duree(t.max)} (thermique)`;
      return { c, min: t.min, max: t.max, texte };
    });
  }
  // le démarrage d'un moteur (In, Id = k × In pendant td secondes) : l'appareil le laisse-t-il passer ?
  function demarrage(x, dem) {
    const c = carDe(x), In = Number(dem.In), Id = In * (Number(dem.k) || 6), td = Number(dem.td) || 2, R = [];
    if (!(In > 0)) return { ok: true, raisons: [] };
    const tId = temps(c, Id), tIn = temps(c, In);
    if (Id >= c.mag[0] - 1e-9) R.push(`le courant de démarrage (${fr(Id, 1)} A) atteint le seuil magnétique (à partir de ${fr(c.mag[0], 1)} A) : il peut déclencher tout de suite`);
    else if (tId.min < td) R.push(`à ${fr(Id, 1)} A, le thermique peut déclencher au bout de ${duree(tId.min)}, avant la fin du démarrage (${fr(td, 1)} s)`);
    if (tIn.min !== Infinity) R.push(`le courant du moteur (${fr(In, 2)} A) est au-dessus du seuil de non-déclenchement (${fr(c.th ? c.th.inf : c.mag[0], 2)} A) : il finirait par déclencher en marche normale`);
    return { ok: !R.length, raisons: R, Id, td, tId };
  }
  // les caractéristiques, en mots (le tableau sous les courbes)
  function texte(x) {
    const c = carDe(x), G = c.G, A = (v) => fr(v, v < 10 ? 2 : v < 100 ? 1 : 0) + " A";
    const th = c.th ? `thermique : ne déclenche pas à ${fr(c.th.infX)} × ${c.sorte === "modulaire" ? "In" : "Ir"} (${A(c.th.inf)}) en ${duree(c.th.tc)} ; déclenche à ${fr(c.th.itX)} × ${c.sorte === "modulaire" ? "In" : "Ir"} (${A(c.th.it)}) en moins de ${duree(c.th.tc)}` : "pas de thermique (magnétique seul : la surcharge est protégée par un relais thermique)";
    let mag;
    if (c.sorte === "modulaire") mag = `magnétique : entre ${fr(c.magX[0])} et ${fr(c.magX[1])} In (${A(c.mag[0])} à ${A(c.mag[1])})`;
    else if (c.sorte === "moteur") mag = `magnétique fixe : ${A(c.Id)} ± 20 % (${A(c.mag[0])} à ${A(c.mag[1])}), soit ${fr(c.Id / c.Ir, 1)} Ir ; classe ${c.classe}`;
    else mag = `magnétique fixe : ${A(c.Im)} ± 20 % (${A(c.mag[0])} à ${A(c.mag[1])}), soit ${fr(c.Im / c.Ir, 1)} Ir`;
    return { nom: c.long, th, mag, source: G.source };
  }

  /* ---------- le dessin : temps (s) en fonction du courant, échelles logarithmiques, comme les catalogues ----------
     o : { axe: "A" (ampères) ou "x" (multiples du réglage du premier appareil), reperes: [{ I, nom, sorte: "icc"|"ib"|"lu" }],
           dem: { In, k, td } (le démarrage d'un moteur), titre } */
  const COUL = ["#1971c2", "#e8590c", "#2f9e44", "#9c36b5"];
  const T0 = 0.005, T1 = 10000;
  function svg(L, o) {
    o = o || {};
    const C = L.map(carDe), W = 680, H = 450, x0 = 62, y0 = 24, w = W - x0 - 16, h = H - y0 - 50;
    const ref = o.axe === "x" && C[0] ? C[0].Ir : 1;
    let lo = Infinity, hi = 0;
    for (const c of C) { lo = Math.min(lo, 0.75 * (c.th ? c.th.inf : c.mag[0])); hi = Math.max(hi, 3 * c.mag[1]); }
    for (const m of o.reperes || []) if (m.I > 0) { lo = Math.min(lo, 0.75 * m.I); hi = Math.max(hi, 1.4 * m.I); }
    if (o.dem && o.dem.In > 0) { lo = Math.min(lo, 0.75 * o.dem.In); hi = Math.max(hi, 1.4 * o.dem.In * (o.dem.k || 6)); }
    if (!Number.isFinite(lo)) { lo = 1; hi = 1000; }
    const pas = (v, haut) => { const k = Math.floor(Math.log10(v) + 1e-9), m = v / Math.pow(10, k), M = haut ? [1, 2, 5, 10].find((q) => q >= m - 1e-9) : [5, 2, 1].find((q) => q <= m + 1e-9); return M * Math.pow(10, k); };
    let d0 = Math.log10(pas(lo / ref, false)), d1 = Math.log10(pas(hi / ref, true));
    if (d1 - d0 < 1.5) d1 = d0 + 1.5;
    if (d1 - d0 > 6) d0 = d1 - 6;
    const lx = (I) => x0 + (w * (Math.log10(I / ref) - d0)) / (d1 - d0);
    const ly = (t) => y0 + h - (h * (Math.log10(Math.min(T1, Math.max(T0, t))) - Math.log10(T0))) / (Math.log10(T1) - Math.log10(T0));
    const Imin = ref * Math.pow(10, d0), Imax = ref * Math.pow(10, d1);
    const s = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" class="cb-svg" role="img" aria-label="${esc(o.titre || "Courbes de déclenchement")}">`,
      `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff" stroke="#868e96" stroke-width="1"/>`];
    // la grille : les décades, et 2, 3, 5 ; les temps : décades, 1 min, 1 h, 2 h
    for (let d = Math.floor(d0 + 1e-9); d <= Math.ceil(d1 - 1e-9); d++) for (const m of [1, 2, 3, 5]) {
      const v = Math.pow(10, d) * m, lv = Math.log10(v); if (lv < d0 - 1e-9 || lv > d1 + 1e-9) continue;
      const x = n2(lx(v * ref)), fort = m === 1;
      s.push(`<path d="M${x} ${y0}V${y0 + h}" stroke="${fort ? "#ced4da" : "#eef0f2"}" stroke-width="${fort ? 1 : 0.8}"/>`);
      if (fort || m === 2 || m === 5) {
        const lab = o.axe === "x" ? fr(v) : v >= 1000 ? `${fr(v / 1000)} kA` : `${fr(v)} A`;
        s.push(`<text x="${x}" y="${y0 + h + 14}" font-size="${fort ? 10.5 : 9}" text-anchor="middle" fill="${fort ? "#343a40" : "#868e96"}" font-family="system-ui,Arial,sans-serif">${esc(lab)}</text>`);
      }
    }
    for (const [t, lab, fort] of [[0.01, "10 ms", 1], [0.1, "0,1 s", 1], [1, "1 s", 1], [10, "10 s", 1], [60, "1 min", 0], [100, "100 s", 1], [1000, "1000 s", 1], [3600, "1 h", 0], [7200, "2 h", 0]]) {
      const y = n2(ly(t));
      s.push(`<path d="M${x0} ${y}H${x0 + w}" stroke="${fort ? "#ced4da" : "#dee2e6"}" stroke-width="1"${fort ? "" : ' stroke-dasharray="4 3"'}/>`);
      s.push(`<text x="${x0 - 6}" y="${n2(y + 3.5)}" font-size="10" text-anchor="end" fill="#343a40" font-family="system-ui,Arial,sans-serif">${lab}</text>`);
    }
    s.push(`<text x="${x0 + w}" y="${H - 8}" font-size="10.5" text-anchor="end" fill="#495057" font-family="system-ui,Arial,sans-serif">${o.axe === "x" ? `courant en multiples de ${C[0] && C[0].sorte === "modulaire" ? "In" : "Ir"} (${esc(C[0] ? C[0].nom : "")})` : "courant (échelle logarithmique)"}</text>`,
      `<text x="${x0}" y="${y0 - 8}" font-size="10.5" fill="#495057" font-family="system-ui,Arial,sans-serif">temps de déclenchement</text>`);
    // les bandes
    C.forEach((c, i) => {
      const col = COUL[i % COUL.length], N = 160;
      const ech = (a, b) => { const P = []; if (!(b > a)) return P; for (let k = 0; k <= N; k++) P.push(a * Math.pow(b / a, k / N)); return P; };
      // un bord : la partie thermique (jusqu'au seuil magnétique), la chute au seuil, puis l'instantané jusqu'au bout
      const chemin = (P, seuil, tInst, depart) => {
        const pts = [];
        if (P) { for (const I of ech(Math.max(depart, Imin), Math.min(seuil, Imax))) pts.push([I, bord(P, I)]); }
        if (!P || !pts.length) pts.push([Math.max(Math.min(seuil, Imax), Imin), T1 * 2]);
        if (seuil <= Imax) { pts.push([seuil, pts.length ? Math.min(pts[pts.length - 1][1], bord(P, seuil)) : T1]); pts.push([seuil, tInst]); pts.push([Imax, tInst]); }
        return pts.filter((p) => Number.isFinite(p[1]) || p[1] === Infinity).map(([I, t]) => [n2(lx(I)), n2(ly(t === Infinity ? T1 * 2 : t))]);
      };
      const r = chemin(c.th ? c.th.rapide : null, c.mag[0], c.ti[0], c.th ? c.th.inf : c.mag[0]);
      const l = chemin(c.th ? c.th.lent : null, c.mag[1], c.ti[1], c.th ? c.th.it : c.mag[1]);
      if (!r.length || !l.length) return;
      const haut = n2(ly(T1));
      const poly = [[r[0][0], haut]].concat(r).concat(l.slice().reverse()).concat([[l[0][0], haut]]);
      s.push(`<path class="cb-bande" d="M${poly.map((p) => p.join(" ")).join("L")}Z" fill="${col}" fill-opacity=".1" stroke="none"/>`,
        `<path d="M${r[0][0]} ${haut}L${r.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${col}" stroke-width="1.8"/>`,
        `<path d="M${l[0][0]} ${haut}L${l.map((p) => p.join(" ")).join("L")}" fill="none" stroke="${col}" stroke-width="1.8" stroke-dasharray="${c.th ? "0" : "5 3"}"/>`);
    });
    // le démarrage d'un moteur : Id pendant td, puis In
    if (o.dem && o.dem.In > 0) {
      const In = o.dem.In, Id = In * (o.dem.k || 6), td = o.dem.td || 2;
      const p = [[lx(In), ly(T1)], [lx(In), ly(td)], [lx(Id), ly(td)], [lx(Id), ly(T0)]].map((q) => q.map(n2));
      s.push(`<path d="M${p.map((q) => q.join(" ")).join("L")}" fill="none" stroke="#212529" stroke-width="2.2" stroke-linejoin="round"/>`,
        `<text x="${n2(p[2][0] + 4)}" y="${n2(p[2][1] - 5)}" font-size="10" fill="#212529" font-weight="700" font-family="system-ui,Arial,sans-serif">démarrage : ${fr(Id, 1)} A pendant ${fr(td, 1)} s</text>`);
    }
    // les repères : Ib, Icc, le courant lu
    for (const m of o.reperes || []) {
      if (!(m.I > 0) || m.I < Imin || m.I > Imax) continue;
      const x = n2(lx(m.I)), col = m.sorte === "icc" ? "#c92a2a" : m.sorte === "lu" ? "#1864ab" : "#495057";
      s.push(`<path d="M${x} ${y0}V${y0 + h}" stroke="${col}" stroke-width="${m.sorte === "lu" ? 2 : 1.6}"${m.sorte === "ib" ? ' stroke-dasharray="5 4"' : ""}/>`,
        `<text x="${x}" y="${y0 + h - 6}" font-size="10" fill="${col}" font-weight="700" font-family="system-ui,Arial,sans-serif" transform="rotate(-90 ${x} ${y0 + h - 6}) translate(0 -4)">${esc(m.nom || "")} ${esc(m.I >= 1000 ? fr(m.I / 1000, 2) + " kA" : fr(m.I, m.I < 10 ? 2 : 1) + " A")}</text>`);
    }
    // la légende, en haut à droite (aux forts courants, tout déclenche vite : la place est libre)
    if (C.length) {
      const lw = Math.min(w - 20, 26 + 6.1 * Math.max(...C.map((c) => c.long.length))), lx0 = x0 + w - lw - 6;
      s.push(`<rect x="${n2(lx0)}" y="${y0 + 6}" width="${n2(lw)}" height="${C.length * 15 + 8}" rx="4" fill="#fff" fill-opacity=".92" stroke="#dee2e6"/>`);
      C.forEach((c, i) => {
        const y = y0 + 20 + i * 15, col = COUL[i % COUL.length];
        s.push(`<rect x="${n2(lx0 + 7)}" y="${y - 8}" width="14" height="9" fill="${col}" fill-opacity=".3" stroke="${col}" stroke-width="1.5"/>`,
          `<text x="${n2(lx0 + 26)}" y="${y}" font-size="10.5" fill="#212529" font-weight="700" font-family="system-ui,Arial,sans-serif">${esc(c.long)}</text>`);
      });
    }
    return s.join("") + "</svg>";
  }

  const API = { GAMMES, SORTES, TH, GV, MPX, MS132, gamme, calibresDe, valider, caracteristiques, bord, temps, duree, lecture, demarrage, texte, svg, COUL };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasCourbes = API;
})(typeof window !== "undefined" ? window : globalThis);
