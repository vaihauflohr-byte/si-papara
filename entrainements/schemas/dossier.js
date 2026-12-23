/* =====================================================================
   Schéma simu — le DOSSIER, comme un dossier électrique de professionnel (3 décembre)
   « que l'on puisse faire des schémas comme des professionnels : lorsqu'on imprime, il y a toutes les infos, comme un
   schéma pro, folio et tout le truc nomenclature » (le professeur).
   composer(schéma, netlist, analyse du folio, ctx) → une page HTML autonome, à imprimer ou à enregistrer en PDF :
   - folio 1 : la page de garde (le projet, l'installation, la classe, dessiné / vérifié, le tableau des indices) ;
   - folio 2 : le sommaire ;
   - les folios du schéma : la feuille coupée en folios de 10 colonnes au plus, entre deux appareils, jamais au milieu
     d'un appareil (et en bandes, si elle est haute), chacun dans son cadre, avec la bande de ses colonnes 1 à 10, son
     cartouche (folio n/N, indice…) ; les renvois sous les bobines
     et près des contacts au format folio.colonne (« 3.4 ») ; une flèche et son folio.colonne là où un fil passe
     sur un autre folio ;
   - la nomenclature (repère, désignation, caractéristiques, référence fabricant, folios), le bornier X1, et
     l'affectation des entrées et sorties de chaque automate ;
   - si le calcul de l'installation est fait (Fichier → Calcul de l'installation, schéma.dim ; une étape possible, pas
     obligatoire) : le schéma unifilaire juste après le sommaire (coupé en pages de 8 départs au plus, entre deux départs,
     avec un renvoi « → folio n » au bout du jeu de barres) et la note de calcul à la fin (dimensionnement.js) ;
   - si l'armoire est dimensionnée (Fichier → Dimensionner l'armoire, schéma.armoire, 4 décembre) : à la toute fin, « Choix des
     appareils (normes) » (armoire.js : chaque appareil, sa règle, son choix, l'article de la norme, ✓ ✗ ⚠ ℹ) ; et la colonne
     « Référence fabricant » de la nomenclature reprend ses références de catalogue là où l'élève n'en a pas écrit (« proposé ») ;
   chaque page A4 paysage, avec le cadre et le cartouche. Aucun accès à la page ici : marche aussi dans Node (essais).
   ===================================================================== */
(function (g) {
  "use strict";
  const node = typeof module === "object" && module.exports;
  const M = node ? require("./modele.js") : g.SchemasModele;
  const FO = node ? require("./folio.js") : g.SchemasFolio;
  const DIM = node ? (() => { try { return require("./dimensionnement.js"); } catch (e) { return null; } })() : null;
  const dimJs = () => DIM || g.SchemasDim || null;   // dans la page, dimensionnement.js est chargé après ce fichier
  const ARM = node ? (() => { try { return require("./armoire.js"); } catch (e) { return null; } })() : null;
  const armJs = () => ARM || g.SchemasArmoire || null;
  const IMPL = node ? (() => { try { return require("./implantation.js"); } catch (e) { return null; } })() : null;
  const impJs = () => IMPL || g.SchemasImplantation || null;   // l'armoire finale (4 décembre)

  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const naturel = (a, b) => String(a).localeCompare(String(b), "fr", { numeric: true, sensitivity: "base" });
  const r2 = (x) => Math.round(x * 100) / 100;

  // la page, en millimètres : A4 paysage, cadre à 10 mm du bord ; en haut du cadre la bande des colonnes, en bas le cartouche
  const PW = 297, PH = 210, MG = 10, BD = 6, CA = 24;
  const ZX = MG, ZY = MG + BD, ZW = PW - 2 * MG, ZH = PH - 2 * MG - BD - CA;   // la zone du dessin : 277 × 160 mm
  const ZD = ZH - 2;          // la hauteur du dessin : 1 mm de marge sous la bande des colonnes et au-dessus du cartouche
  const NB = 10;              // colonnes par folio, au plus
  const NBMIN = 5;            // un folio plus étroit que 5 colonnes est évité (sauf s'il le faut pour ne pas couper un appareil)
  const HMAX = 64, HLIM = 72;   // en pas : au-delà de HMAX la feuille est aussi coupée en hauteur ; un folio va jusqu'à HLIM (dessin un peu réduit) s'il le faut
  const CAR = 0.54;           // largeur moyenne d'un caractère, en fraction de la taille du texte (Arial)

  /* ---------- le texte coupé en lignes (au plus max caractères) ---------- */
  function couper(t, max) {
    const mots = String(t == null ? "" : t).split(/\s+/).filter(Boolean), L = [];
    let cur = "";
    for (let m of mots) {
      while (m.length > max) { if (cur) { L.push(cur); cur = ""; } L.push(m.slice(0, max)); m = m.slice(max); }
      if (!cur) cur = m; else if ((cur + " " + m).length <= max) cur += " " + m; else { L.push(cur); cur = m; }
    }
    if (cur) L.push(cur);
    return L.length ? L : [""];
  }
  const maxCar = (larg, fs) => Math.max(3, Math.floor((larg - 2.4) / (fs * CAR)));
  const deux = (t, larg, fs) => { const L = couper(t, maxCar(larg, fs)); return L.length > 2 ? [L[0], L[1].slice(0, Math.max(1, maxCar(larg, fs) - 1)) + "…"] : L; };
  const txt = (x, y, t, fs, o) => { o = o || {};
    return `<text class="do-t${o.b ? " do-b" : ""}${o.p ? " do-p" : ""}" x="${r2(x)}" y="${r2(y)}" font-size="${fs}"${o.a ? ` text-anchor="${o.a}"` : ""}${o.ls ? ` letter-spacing="${o.ls}"` : ""}>${esc(t)}</text>`; };
  const trait = (x1, y1, x2, y2, cls) => `<line class="${cls || "do-l"}" x1="${r2(x1)}" y1="${r2(y1)}" x2="${r2(x2)}" y2="${r2(y2)}"/>`;
  const rect = (x, y, w, h, cls) => `<rect class="${cls}" x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}"/>`;

  /* ---------- ce que le dossier garde dans le fichier (schéma.dossier) ---------- */
  const texte = (x, n) => String(x == null ? "" : x).replace(/<[^>]*>/g, "").replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
  function valider(o) {
    if (!o || typeof o !== "object") return null;
    const d = { projet: texte(o.projet, 80), client: texte(o.client, 80), classe: texte(o.classe, 40), dessine: texte(o.dessine, 40), verifie: texte(o.verifie, 40), indices: [], folios: {}, refs: {} };
    if (Array.isArray(o.indices)) for (const q of o.indices.slice(0, 12)) if (q && typeof q === "object") {
      const i = texte(q.i, 3).toUpperCase(); if (i) d.indices.push({ i, date: texte(q.date, 20), modif: texte(q.modif, 80), par: texte(q.par, 40) });
    }
    if (o.folios && typeof o.folios === "object") for (const k of Object.keys(o.folios).slice(0, 60)) if (/^\d{1,2}-\d{1,2}$/.test(k)) { const t = texte(o.folios[k], 40); if (t) d.folios[k] = t; }
    if (o.refs && typeof o.refs === "object") for (const k of Object.keys(o.refs).slice(0, 400)) { const r = texte(k, 12), t = texte(o.refs[k], 80); if (r && t) d.refs[r] = t; }
    if (o.sansCalcul === true) d.sansCalcul = true;   // le calcul de l'installation laissé hors du dossier
    if (o.sansArmoire === true) d.sansArmoire = true; // le choix des appareils (normes) laissé hors du dossier
    return d;
  }
  // le dossier d'un schéma, complété : le projet = le titre du schéma, l'indice A « Création » s'il n'y en a pas
  function completer(s, ctx) {
    ctx = ctx || {};
    const d = valider(s.dossier) || valider({});
    if (!d.projet) d.projet = texte(s.titre || "Schéma", 80);
    if (!d.dessine && ctx.qui) d.dessine = texte(ctx.qui, 40);
    if (!d.indices.length) d.indices.push({ i: "A", date: ctx.date || "", modif: "Création", par: d.dessine });
    for (const q of d.indices) if (!q.par) q.par = d.dessine;   // l'indice écrit avant le nom : celui qui dessine
    return d;
  }
  const indiceDe = (d) => d.indices[d.indices.length - 1] || { i: "A", date: "" };

  /* ---------- la feuille, coupée en folios ---------- */
  // le titre d'un folio, d'après ce qu'il contient (l'élève peut le changer)
  const PUISSANCE = new Set(["moteur", "moteur6", "moteur2v", "poles", "sectionneur", "inter_sect", "disj_moteur", "thermique", "variateur", "demarreur", "chauffage",
    "condensateurs", "condensateur", "self", "self3", "transfo3", "ventilateur", "pompedos", "ssr"]);
  const DISTRIB = new Set(["reseau", "disjoncteur", "differentiel", "prise", "luminaire", "baes", "cpi", "mn", "mesure"]);
  const catDe = (t) => (M.TYPES[t] && M.TYPES[t].cat) || "";
  function titreAuto(pieces) {
    const t = new Set(pieces.map((pc) => pc.type)), T = [...t], L = [];
    if (T.some((x) => PUISSANCE.has(x) || catDe(x) === "sol")) L.push("puissance");
    if (T.some((x) => (catDe(x) === "cmd" || catDe(x) === "rel" || /^(voyant|avertisseur|electrovanne|frein|module|rm4|regulateur|afficheur)$/.test(x)) && !PUISSANCE.has(x))) L.push("commande");
    if (t.has("automate")) L.push("automate");
    if (T.some((x) => catDe(x) === "po")) L.push("partie opérative");
    if (!L.length) return T.some((x) => DISTRIB.has(x)) ? "Distribution" : T.length ? "Schéma" : "Liaisons";
    const s = L.length === 1 ? L[0] : L.slice(0, -1).join(", ") + " et " + L[L.length - 1];
    return s[0].toUpperCase() + s.slice(1);
  }
  function decouper(s, A, net) {
    const W = A.W || 10, vide = { blocs: [], k: ZW / (NB * W), coupes: [], bandes: [], bords: [0], nbc: 0, W };
    if (!A.n) return vide;
    const b = M.bornesDe(s), boites = s.pieces.map((pc) => M.boiteAbs(pc));
    const haut = Math.floor(b[1]) - 2, bas = Math.ceil(b[3]) + 5, H = bas - haut;
    // en folios de 10 colonnes au plus : chaque bord là où aucun appareil n'est coupé (ni son repère, écrit à sa gauche) et où le moins
    // de fils passent, entre deux lignes de la grille (à 0,5 : jamais sur un fil vertical) ; le moins de folios possible, pas trop étroits
    // (le meilleur découpage de toute la feuille, pas folio après folio)
    const segs = [], hz = [];
    for (const f of s.fils) for (let q = 1; q < f.pts.length; q++) {
      const a = f.pts[q - 1], c = f.pts[q];
      segs.push([Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])]);
      if (a[1] === c[1] && a[0] !== c[0]) hz.push([Math.min(a[0], c[0]), Math.max(a[0], c[0])]);
    }
    // les étiquettes (repères, valeurs, numéros, renvois), en pas : mieux vaut ne pas les couper non plus
    const SY = node ? require("./symboles.js") : g.SchemasSymboles, G0 = M.G;
    const mots = SY && SY.ranger && net ? SY.ranger(s, net).boites().concat(FO.etiquettes(s, A, net, G0)).map((x) => x.map((v) => v / G0)) : [];
    const X0 = Math.floor(Math.min(A.x0, ...mots.map((x) => x[0] - 0.4))), X1 = Math.ceil(Math.max(A.x0 + A.n * W, ...mots.map((x) => x[2] + 0.4)));
    const LT = X1 - X0, LF = NB * W, LMIN = NBMIN * W;   // en pas : la feuille (avec ses étiquettes), un folio plein, un folio étroit
    const cout = (xb) => boites.filter((x) => x[0] < xb && xb < x[2]).length * 1000 + mots.filter((x) => x[0] < xb && xb < x[2]).length * 40 + boites.filter((x) => x[0] - 3 < xb && xb <= x[0]).length * 20 + hz.filter((h) => h[0] < xb && xb < h[1]).length * 3;
    const meil = [0], prec = [0], enX = (c) => (c === 0 || c === LT ? X0 + c : X0 + c + 0.5);
    for (let c = 1; c <= LT; c++) {
      const bord = c < LT ? cout(enX(c)) : 0; meil[c] = Infinity;
      for (let p = Math.max(0, c - LF + (c < LT ? 1 : 0)); p < c; p++) { const v = meil[p] + bord + 50 + Math.max(0, LMIN - (c - p)) * 3; if (v < meil[c]) { meil[c] = v; prec[c] = p; } }
    }
    const parts = [LT]; while (parts[0] > 0) parts.unshift(prec[parts[0]]);
    const bords = parts.map(enX);   // les bords des folios, en pas
    const nbc = bords.length - 1, blocs = [];
    // une feuille plus haute que HMAX est aussi coupée en hauteur : chaque tranche de colonnes pour elle seule (à une même hauteur, il y a
    // presque toujours un appareil quelque part sur la feuille), là où aucun appareil n'est coupé et où le moins de fils passent
    const bandes = [];
    for (let i = 0; i < nbc; i++) {
      const x0 = bords[i], x1 = bords[i + 1], B = boites.filter((x) => x[2] >= x0 && x[0] < x1), S = segs.filter((x) => x[2] >= x0 && x[0] < x1);
      if (H <= HLIM || !(B.length + S.length)) { bandes.push([haut, bas]); continue; }
      const h0 = Math.max(haut, Math.floor(Math.min(...B.map((x) => x[1]), ...S.map((x) => x[1]))) - 2), n = Math.min(bas, Math.ceil(Math.max(...B.map((x) => x[3]), ...S.map((x) => x[3]))) + 5) - h0;
      if (n <= HLIM) { bandes.push([h0, h0 + n]); continue; }
      const E = mots.filter((x) => x[2] >= x0 && x[0] < x1), prix = (yy) => B.filter((x) => x[1] - 0.5 < yy && yy < x[3] + 0.5).length * 1000 + E.filter((x) => x[1] < yy && yy < x[3]).length * 40 + S.filter((x) => x[0] === x[2] && x[1] < yy && yy < x[3]).length * 4;
      const me = [0], pr = [0];   // les coupes sont entre deux lignes de la grille (à 0,5) : jamais sur un fil horizontal
      for (let c = 1; c <= n; c++) {
        const bord = c < n ? prix(h0 + c + 0.5) : 0; me[c] = Infinity;
        for (let q = Math.max(0, c - HLIM + 1); q < c; q++) { const v = me[q] + bord + 60 + Math.max(0, 24 - (c - q)) * 4 + Math.max(0, c - q - HMAX) * 20; if (v < me[c]) { me[c] = v; pr[c] = q; } }
      }
      const L = [n]; while (L[0] > 0) L.unshift(pr[L[0]]);
      bandes.push(L.map((c) => (c === 0 || c === n ? h0 + c : h0 + c + 0.5)));
    }
    for (let j = 0; j < Math.max(...bandes.map((L) => L.length)) - 1; j++) for (let i = 0; i < nbc; i++) {
      if (j >= bandes[i].length - 1) continue;
      const x0 = bords[i], x1 = bords[i + 1], y0 = bandes[i][j], y1 = bandes[i][j + 1];
      const touche = (x) => x[2] >= x0 && x[0] < x1 && x[3] >= y0 && x[1] < y1;
      const pieces = s.pieces.filter((pc, q) => touche(boites[q]));
      if (!pieces.length && !segs.some(touche)) continue;
      blocs.push({ i, j, x0, x1, c0: Math.max(0, Math.floor((x0 - A.x0) / W)), c1: Math.min(A.n, Math.ceil((x1 - A.x0) / W)), y0, y1, cle: j + "-" + i, pieces, titreAuto: titreAuto(pieces) });
    }
    const hmax = Math.max(1, ...blocs.map((x) => x.y1 - x.y0));
    const k = Math.min(ZW / (NB * W), ZD / hmax);   // millimètres par pas, le même sur tous les folios
    // les appareils encore coupés par le bord de deux folios (rare : à déplacer de quelques pas)
    const coupes = [];
    s.pieces.forEach((pc, q) => { const x = boites[q]; for (let i = 1; i < nbc; i++) { const xb = bords[i]; if (x[0] < xb && xb < x[2]) coupes.push({ ref: pc.ref || (M.TYPES[pc.type] ? M.TYPES[pc.type].court : pc.type), colonne: Math.floor((bords[i] - A.x0) / W) }); }
      for (let i = 0; i < nbc; i++) { if (x[2] < bords[i] || x[0] >= bords[i + 1]) continue; for (const yb of bandes[i].slice(1, -1)) if (x[1] < yb && yb < x[3]) coupes.push({ ref: pc.ref || (M.TYPES[pc.type] ? M.TYPES[pc.type].court : pc.type), colonne: Math.floor((bords[i] - A.x0) / W) }); } });
    return { blocs, k, coupes, bandes, bords, nbc, W };
  }

  /* ---------- le cartouche, en bas de chaque page ---------- */
  function cartouche(n, N, titre, D, ctx) {
    const y = PH - MG - CA, X = [MG, 34, 96, 174, 230, 266, PW - MG], ind = indiceDe(D), h = [];
    h.push(trait(MG, y, PW - MG, y, "do-cadre"));
    for (let i = 1; i < X.length - 1; i++) h.push(trait(X[i], y, X[i], PH - MG));
    h.push(ctx.logo ? `<image href="${ctx.logo}" x="${MG + 2}" y="${y + 2.5}" width="20" height="19" preserveAspectRatio="xMidYMid meet"/>` : txt(22, y + 13.5, "LPO", 4, { a: "middle", b: 1 }));
    h.push(txt(X[1] + 2, y + 6, ctx.etab || "Lycée Tuianu Le Gayic", 3.1, { b: 1 }), txt(X[1] + 2, y + 10.8, ctx.lieu || "Papara · Tahiti", 2.6),
      txt(X[1] + 2, y + 15.4, D.classe || "", 2.6), txt(X[1] + 2, y + 21.2, "Dessiné avec Schéma simu", 2.1, { p: 1 }));
    const P = deux(D.projet, X[3] - X[2], 3.2);
    h.push(txt(X[2] + 2, y + 3.6, "PROJET", 1.9, { p: 1 }), ...P.map((l, i) => txt(X[2] + 2, y + 8.2 + i * 4, l, 3.2, { b: 1 })),
      txt(X[2] + 2, y + 16.4, "INSTALLATION", 1.9, { p: 1 }), txt(X[2] + 2, y + 21, deux(D.client, X[3] - X[2], 2.6)[0], 2.6));
    const T = deux(titre, X[4] - X[3], 3.6);
    h.push(txt(X[3] + 2, y + 3.6, "FOLIO", 1.9, { p: 1 }), ...T.map((l, i) => txt((X[3] + X[4]) / 2, y + (T.length > 1 ? 11 : 14) + i * 4.6, l, 3.6, { a: "middle", b: 1 })));
    [["DESSINÉ", D.dessine], ["VÉRIFIÉ", D.verifie], ["DATE", ind.date]].forEach(([l, v], i) => {
      const yy = y + i * 8; if (i) h.push(trait(X[4], yy, X[5], yy));
      h.push(txt(X[4] + 1.6, yy + 2.9, l, 1.8, { p: 1 }), txt(X[4] + 1.6, yy + 6.6, deux(v, X[5] - X[4], 2.5)[0], 2.5));
    });
    h.push(trait(X[5], y + 11, PW - MG, y + 11), txt(X[5] + 1.6, y + 3.4, "IND.", 1.8, { p: 1 }), txt((X[5] + X[6]) / 2 + 1.5, y + 9.6, ind.i, 5, { a: "middle", b: 1 }),
      txt(X[5] + 1.6, y + 14.4, "FOLIO", 1.8, { p: 1 }), txt((X[5] + X[6]) / 2, y + 20.6, `${n}/${N}`, 3.6, { a: "middle", b: 1 }));
    return h.join("");
  }
  const page = (n, N, titre, contenu, D, ctx, sorte) => `<section class="do-page" data-folio="${n}" data-sorte="${sorte}"><svg class="do-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PW} ${PH}" width="${PW}mm" height="${PH}mm">`
    + rect(MG, MG, ZW, PH - 2 * MG, "do-cadre") + contenu + cartouche(n, N, titre, D, ctx) + `</svg></section>`;

  /* ---------- les tableaux (sommaire, nomenclature, bornier, entrées et sorties) : coupés en pages ---------- */
  const FS = 2.7, LH = 3.5, PAD = 1.1;
  function lignesTableau(cols, rows) {
    return rows.map((r) => {
      if (!Array.isArray(r)) { const L = couper(r.titre, maxCar(ZW, FS)); return { titre: true, L: [L], h: L.length * LH + 2 * PAD }; }   // une rangée de titre, sur toute la largeur
      const L = cols.map((c, i) => couper(r[i], maxCar(c.w, FS))); return { L, h: Math.max(...L.map((x) => x.length)) * LH + 2 * PAD };
    });
  }
  function paginer(cols, rows) {
    const R = lignesTableau(cols, rows), dispo = PH - MG - CA - (MG + 16) - 2, P = [];
    let cur = [], h = 0;
    for (const r of R) { if (cur.length && h + r.h > dispo) { P.push(cur); cur = []; h = 0; } cur.push(r); h += r.h; }
    if (cur.length || !P.length) P.push(cur);
    return P;
  }
  function svgTableau(titre, cols, lignes, suite) {
    const h = [], y0 = MG + 9, X = [MG];
    for (const c of cols) X.push(X[X.length - 1] + c.w);
    h.push(rect(MG, MG, ZW, 9, "do-fond"), txt(MG + 3, MG + 6.3, titre.toUpperCase() + (suite ? " (suite)" : ""), 4, { b: 1, ls: 0.4 }), trait(MG, y0, PW - MG, y0));
    h.push(rect(MG, y0, ZW, 6.4, "do-entete"));
    cols.forEach((c, i) => h.push(txt(X[i] + 1.4, y0 + 4.3, c.t, 2.5, { b: 1 })));
    // les fonds d'abord (une ligne sur deux), puis les textes, puis les traits : tous les traits pareils
    const Y = [y0 + 6.4];
    lignes.forEach((r, q) => { if (r.titre) h.push(rect(MG, Y[q], ZW, r.h, "do-entete")); else if (q % 2) h.push(rect(MG, Y[q], ZW, r.h, "do-alt")); Y.push(Y[q] + r.h); });
    lignes.forEach((r, q) => r.L.forEach((L, i) => L.forEach((l, k) => h.push(txt(X[i] + 1.4, Y[q] + PAD + (k + 0.78) * LH, l, FS, r.titre || cols[i].b ? { b: 1 } : {})))));
    const y = Y[Y.length - 1];
    for (const yy of Y) h.push(trait(MG, yy, PW - MG, yy));
    if (lignes.some((r) => r.titre)) {   // les traits verticaux s'arrêtent aux rangées de titre
      for (let i = 1; i < X.length - 1; i++) { h.push(trait(X[i], y0, X[i], y0 + 6.4)); lignes.forEach((r, q) => { if (!r.titre) h.push(trait(X[i], Y[q], X[i], Y[q + 1])); }); }
    } else for (let i = 1; i < X.length - 1; i++) h.push(trait(X[i], y0, X[i], y));
    return h.join("");
  }

  /* ---------- le dossier ---------- */
  function composer(s, net, A, ctx) {
    ctx = ctx || {};
    net = net || M.netlist(s); A = A || FO.analyser(s, net);
    const G = ctx.G || M.G, D = completer(s, ctx), C = decouper(s, A, net), W = C.W;
    const parId = new Map(s.pieces.map((pc) => [pc.id, pc])), parCle = new Map();
    // les numéros : 1 la page de garde, 2 le sommaire (une page, ou deux s'il y a beaucoup de folios), puis les folios du schéma
    const ind = indiceDe(D);
    const nomCols = [{ t: "Repère", w: 20, b: 1 }, { t: "Désignation", w: 58 }, { t: "Caractéristiques", w: 104 }, { t: "Référence fabricant", w: 70 }, { t: "Folio", w: 25 }];
    const borCols = [{ t: "Borne", w: 22, b: 1 }, { t: "Fil", w: 20 }, { t: "Côté armoire", w: 86 }, { t: "Côté terrain", w: 86 }, { t: "Folio", w: 63 }];
    const esCols = [{ t: "Adresse", w: 26, b: 1 }, { t: "Borne", w: 22 }, { t: "Mnémonique", w: 40 }, { t: "Raccordé à", w: 146 }, { t: "Folio", w: 43 }];
    const somCols = [{ t: "Folio", w: 22, b: 1 }, { t: "Titre", w: 175 }, { t: "Indice", w: 30 }, { t: "Date", w: 50 }];
    // le calcul de l'installation, s'il est fait : le schéma unifilaire (après le sommaire) et la note de calcul (à la fin)
    const DI = dimJs(), dimV = DI && s.dim && !D.sansCalcul ? DI.valider(s.dim) : null;
    const calc = dimV && dimV.departs.length ? { dim: dimV, res: DI.calculer(dimV) } : null;
    const pUni = calc ? DI.pagesUnifilaire(calc.dim, calc.res, 8) : [], nbU = pUni.length;
    const noteCols = [{ t: "Circuit", w: 42, b: 1 }, { t: "Ib", w: 13 }, { t: "Protection", w: 34 }, { t: "K", w: 10 }, { t: "Câble (cuivre)", w: 32 }, { t: "Iz", w: 13 },
      { t: "ΔU cumulée", w: 17 }, { t: "Ik3 max", w: 14 }, { t: "Ik min au bout", w: 20 }, { t: "PdC", w: 15 }, { t: "Personnes", w: 33 }, { t: "Sélectivité", w: 34 }];
    const note = calc ? DI.noteCalcul(calc.dim, calc.res) : [];
    const noteRows = note.map((x) => (x.erreur ? [(x.sous ? "› " : "") + x.nom, "", x.erreur, "", "", "", "", "", "", "", "", ""]
      : [(x.sous ? "› " : "") + x.nom, x.ib + " A", x.prot, x.k, x.cable, x.iz + " A", x.du + " %", x.icc ? x.icc + " kA" : "", x.ikmin ? x.ikmin.replace(/ (✓|✗)$/, " kA $1") : "", x.pdc, x.pers, x.selec]));
    const pNote = calc ? paginer(noteCols, noteRows) : [];
    // le choix des appareils selon les normes (armoire.js), s'il est fait
    const AR = armJs(), arm = AR && s.armoire && !D.sansArmoire ? (() => { try { return AR.analyser(s, net, s.armoire); } catch (e) { return null; } })() : null;
    const armCols = [{ t: "", w: 8 }, { t: "Repère", w: 22, b: 1 }, { t: "Ce qu'on vérifie", w: 58 }, { t: "Comment on choisit", w: 104 }, { t: "Choix", w: 60, b: 1 }, { t: "Norme", w: 25 }];
    const armRows = arm ? AR.lignes(arm).map((r) => (Array.isArray(r) ? [r[5], r[0], r[1], r[2], r[3], r[4]] : r)) : [];
    const pArm = arm ? paginer(armCols, armRows) : [];
    // l'armoire finale (implantation.js) : l'implantation (la porte et l'intérieur, cotés), le relief, la liste du matériel
    const IM = impJs(), lay = arm && IM && arm.implantation ? arm.implantation : null;
    const matCols = [{ t: "Qté", w: 14, b: 1 }, { t: "Désignation", w: 150 }, { t: "Référence", w: 56 }, { t: "Repères", w: 57 }];
    const matRows = lay ? IM.materiel(lay, arm).map((x) => [String(x.qte), x.designation, x.ref, x.reps]) : [];
    const pMat = lay ? paginer(matCols, matRows) : [];
    const nbImp = lay ? 2 : 0;
    // le folio et la colonne d'un point de la feuille (en pas)
    const bande = (i, y) => { const L = C.bandes[i] || [0, 0]; for (let j = 0; j < L.length - 1; j++) if (y < L[j + 1]) return j; return Math.max(0, L.length - 2); };
    const ou = (x, y) => {
      if (!C.blocs.length) return "";
      let i = 0; while (i < C.nbc - 1 && x >= C.bords[i + 1]) i++;
      const bl = parCle.get(bande(i, y) + "-" + i);
      if (!bl) return "";
      return bl.n + "." + Math.max(1, Math.min(NB, Math.floor((x - C.bords[i]) / W) + 1));
    };
    const ouPiece = (id) => { const pc = parId.get(id); return pc ? ou(pc.x, pc.y) : ""; };
    const listeOu = (L) => [...new Set(L.map((pc) => ou(pc.x, pc.y)).filter(Boolean))].sort(naturel).join(" · ");

    // les tableaux d'abord (pour savoir combien de pages ils prennent)
    const parRef = new Map();
    for (const pc of s.pieces) if (pc.ref) (parRef.get(pc.ref) || parRef.set(pc.ref, []).get(pc.ref)).push(pc);
    const nomRows = () => A.nomenclature.map((r) => [r.ref, r.designation, r.caracteristiques, D.refs[r.ref] || (arm && arm.refs[r.ref] ? arm.refs[r.ref] + " (proposé)" : ""), listeOu(parRef.get(r.ref) || [])]);
    const borRows = () => A.bornier.map((r) => [`X1:${r.borne}`, r.fil, r.armoire, r.terrain, ouPiece(r.pid)]);
    const automates = s.pieces.filter((pc) => pc.type === "automate").sort((a, z) => naturel(a.ref, z.ref));
    const esRows = (api) => {
      const noms = (api.prog && api.prog.noms) || {}, R = [];
      for (const bo of M.bornesAbs(api)) {
        const m = /^([IQ])(\d+)$/.exec(bo.id); if (!m) continue;
        const adr = `%${m[1]}0.${m[2]}`, kn = net.borne[api.id + ":" + bo.id];
        const autres = [];
        if (kn != null) for (const q of s.pieces) if (q !== api && q.type !== "alim" && q.type !== "reseau" && q.type !== "automate")
          for (const b2 of M.bornesAbs(q)) if (net.borne[q.id + ":" + b2.id] === kn) { autres.push(q); break; }
        if (!autres.length && !noms[adr]) continue;
        const qui = autres.map((q) => `${q.ref || ""} ${M.TYPES[q.type] ? "(" + (M.TYPES[q.type].nom || q.type).toLowerCase().replace(/ \(.*\)$/, "") + ")" : ""}`.trim());
        R.push([adr, bo.n || bo.id, noms[adr] || "", qui.join(", ") || "rien de raccordé", listeOu(autres)]);
      }
      return R;
    };
    // les folios du schéma sont numérotés avant les tableaux (leur colonne « Folio » s'en sert) ; le sommaire prend une page,
    // ou plus s'il y a beaucoup de folios : on recommence alors avec la bonne numérotation
    const nbF = C.blocs.length;
    let nbS = 1, pNom = [], pBor = [], pES = [], nbT = 0;
    for (let essai = 0; essai < 4; essai++) {
      let k0 = 2 + nbS + nbU; for (const bl of C.blocs) { bl.n = k0++; parCle.set(bl.cle, bl); }
      pNom = A.nomenclature.length ? paginer(nomCols, nomRows()) : [];
      pBor = A.bornier.length ? paginer(borCols, borRows()) : [];
      pES = automates.map((api) => ({ api, P: paginer(esCols, esRows(api)) })).filter((x) => x.P[0].length);
      nbT = pNom.length + pBor.length + pES.reduce((t, x) => t + x.P.length, 0) + pNote.length + pArm.length + nbImp + pMat.length;
      const P = paginer(somCols, Array.from({ length: 1 + nbS + nbU + nbF + nbT }, () => ["", "", "", ""]));
      if (P.length === nbS) break; nbS = P.length;
    }
    let n = 2 + nbS + nbU + nbF;
    const N = 1 + nbS + nbU + nbF + nbT;
    // les titres et les pages, dans l'ordre
    const titres = [[1, "Page de garde"], ...Array.from({ length: nbS }, (_, i) => [2 + i, "Sommaire"])];
    pUni.forEach((u, i) => titres.push([2 + nbS + i, "Schéma unifilaire" + (i ? " (suite)" : "")]));
    for (const bl of C.blocs) titres.push([bl.n, D.folios[bl.cle] || bl.titreAuto]);
    const tableaux = [];
    pNom.forEach((L, i) => tableaux.push({ titre: "Nomenclature", L, cols: nomCols, suite: i > 0, sorte: "nomenclature" }));
    pBor.forEach((L, i) => tableaux.push({ titre: "Bornier X1", L, cols: borCols, suite: i > 0, sorte: "bornier" }));
    for (const x of pES) x.P.forEach((L, i) => tableaux.push({ titre: `Entrées et sorties de ${x.api.ref || "l'automate"}`, L, cols: esCols, suite: i > 0, sorte: "es" }));
    pNote.forEach((L, i) => tableaux.push({ titre: "Note de calcul", L, cols: noteCols, suite: i > 0, sorte: "note" }));
    pArm.forEach((L, i) => tableaux.push({ titre: "Choix des appareils (normes)", L, cols: armCols, suite: i > 0, sorte: "armoire" }));
    if (lay) {
      const E = lay.env, th = arm.thermique || {}, plaque = { titre: D.projet, schema: `${D.projet} ind. ${ind.i}` };
      // un dessin d'implantation.js, posé dans un cadre de la page (à l'échelle, sans le déformer) ; l'échelle, d'après son viewBox
      const poser = (svg, x, y, w, h) => svg.replace(/^<svg /, `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" preserveAspectRatio="xMidYMid meet" `);
      const echelle = (svg, w, h) => { const v = (/viewBox="([^"]+)"/.exec(svg) || [, "0 0 1 1"])[1].split(/\s+/).map(Number); const k = Math.min(w / v[2], h / v[3]); return k > 0 ? Math.round(1 / k) : 0; };
      const tete = (titre, info) => { const h = [rect(MG, MG, ZW, 9, "do-fond"), txt(MG + 3, MG + 6.3, titre, 4, { b: 1, ls: 0.4 }), trait(MG, MG + 9, PW - MG, MG + 9)]; couper(info, maxCar(ZW - 6, 2.6)).slice(0, 2).forEach((l, i) => h.push(txt(MG + 3, MG + 13.6 + i * 3.6, l, 2.6))); return h.join(""); };
      const info = `${lay.genre} ${E.h} × ${E.l} × ${E.p} mm (H × L × P) · ${lay.rangees.length} rangée${lay.rangees.length > 1 ? "s" : ""} d'appareils et ${lay.bornier.length} de bornes, occupées à ${Math.round(100 * lay.taux)} % · pertes ≈ ${Math.round(th.P || lay.P)} W, Ti ≈ ${Math.round(th.Ti || 0)} °C${th.Q > 0 ? " : ventilateur à filtre" : th.Qk > 0 ? " : climatiseur" : ""} · bas de l'armoire à ${String(lay.hauteurs.bas).replace(".", ",")} m du sol`;
      const y0 = MG + 9 + 9, hZ = PH - MG - CA - 3 - y0;
      tableaux.push({ titre: "Implantation de l'armoire", sorte: "implantation", rendu: () => {
        const svg = IM.svgPlan(lay, arm, plaque), k = echelle(svg, ZW - 6, hZ);
        return tete("IMPLANTATION DE L'ARMOIRE", info + (k ? ` · échelle 1:${k}` : "")) + poser(svg, MG + 3, y0, ZW - 6, hZ);
      } });
      tableaux.push({ titre: "L'armoire en relief", sorte: "relief", rendu: () => {
        const w = (ZW - 12) / 2, h = hZ - 6, f = IM.svgRelief(lay, arm, Object.assign({ ouverte: false }, plaque)), o = IM.svgRelief(lay, arm, Object.assign({ ouverte: true }, plaque));
        return tete("L'ARMOIRE EN RELIEF", `${info}. Vue de trois quarts, en projection orthogonale.`) + poser(f, MG + 3, y0, w, h) + poser(o, MG + 9 + w, y0, w, h)
          + txt(MG + 3 + w / 2, y0 + h + 3.4, "Porte fermée", 2.8, { a: "middle", b: 1 }) + txt(MG + 9 + 1.5 * w, y0 + h + 3.4, "Porte ouverte", 2.8, { a: "middle", b: 1 });
      } });
      pMat.forEach((L, i) => tableaux.push({ titre: "Liste du matériel", L, cols: matCols, suite: i > 0, sorte: "materiel" }));
    }
    tableaux.forEach((t) => { t.n = n++; titres.push([t.n, t.titre + (t.suite ? " (suite)" : "")]); });

    const pages = [];
    // 1. la page de garde
    {
      const h = [];
      h.push(ctx.logo ? `<image href="${ctx.logo}" x="22" y="20" width="38" height="34" preserveAspectRatio="xMidYMid meet"/>` : "");
      h.push(txt(68, 32, ctx.etab || "Lycée Tuianu Le Gayic", 5.2, { b: 1 }), txt(68, 39.5, ctx.lieu || "Papara · Tahiti", 4), txt(68, 47, D.classe || "", 4));
      h.push(txt(PW / 2, 76, "DOSSIER ÉLECTRIQUE", 5.4, { a: "middle", b: 1, ls: 1.6 }), trait(PW / 2 - 40, 80, PW / 2 + 40, 80, "do-cadre"));
      const P = couper(D.projet, maxCar(240, 10)).slice(0, 2);
      P.forEach((l, i) => h.push(txt(PW / 2, 95 + i * 12, l, 10, { a: "middle", b: 1 })));
      const yc = 95 + P.length * 12 + 2;
      if (D.client) h.push(txt(PW / 2, yc, couper(D.client, maxCar(240, 5))[0], 5, { a: "middle" }));
      h.push(txt(PW / 2, yc + 10, `Indice ${ind.i}${ind.date ? " du " + ind.date : ""} · ${N} folios`, 3.6, { a: "middle", p: 1 }));
      // le tableau des indices (les derniers)
      const icols = [{ t: "Ind.", w: 12, b: 1 }, { t: "Date", w: 24 }, { t: "Modification", w: 82 }, { t: "Dessiné", w: 34 }, { t: "Vérifié", w: 34 }];
      const I = D.indices.slice(-4), y0 = PH - MG - CA - 6 - (I.length + 1) * 6, X = [MG + 6];
      for (const c of icols) X.push(X[X.length - 1] + c.w);
      h.push(txt(MG + 6, y0 - 2, "INDICES DE RÉVISION", 2.4, { b: 1, p: 1 }), rect(X[0], y0, X[X.length - 1] - X[0], 6, "do-entete"));
      icols.forEach((c, i) => h.push(txt(X[i] + 1.4, y0 + 4.1, c.t, 2.5, { b: 1 })));
      I.forEach((q, r) => { const yy = y0 + 6 * (r + 1); [q.i, q.date, q.modif, q.par, r === I.length - 1 ? D.verifie : ""].forEach((v, i) => h.push(txt(X[i] + 1.4, yy + 4.1, couper(v, maxCar(icols[i].w, 2.6))[0], 2.6, i ? {} : { b: 1 }))); });
      const yf = y0 + 6 * (I.length + 1);
      h.push(rect(X[0], y0, X[X.length - 1] - X[0], yf - y0, "do-l"));
      for (let r = 1; r <= I.length; r++) h.push(trait(X[0], y0 + 6 * r, X[X.length - 1], y0 + 6 * r));
      for (let i = 1; i < X.length - 1; i++) h.push(trait(X[i], y0, X[i], yf));
      // ce que contient le dossier
      const res = [`${nbF} folio${nbF > 1 ? "s" : ""} de schéma`, pNom.length ? `nomenclature : ${A.nomenclature.length} repères` : "", pBor.length ? `bornier X1 : ${A.bornier.length} bornes` : "", pES.length ? `entrées et sorties : ${pES.map((x) => x.api.ref).join(", ")}` : "",
        calc ? `schéma unifilaire et note de calcul : ${note.length} circuit${note.length > 1 ? "s" : ""}` : "",
        arm ? `choix des appareils (normes) : ${AR.bilan(arm)}` : "",
        lay ? `armoire finale ${lay.env.h} × ${lay.env.l} × ${lay.env.p} mm, matériel` : ""].filter(Boolean);
      const yl = Math.min(y0, PH - MG - CA - 3 - res.length * 4.6);   // la liste finit au-dessus du cartouche
      h.push(txt(208, yl - 2, "LE DOSSIER", 2.4, { b: 1, p: 1 }));
      res.forEach((l, i) => h.push(txt(208, yl + 4.2 + i * 4.6, "· " + couper(l, maxCar(PW - MG - 210, 2.8))[0], 2.8)));
      pages.push(page(1, N, "Page de garde", h.join(""), D, ctx, "garde"));
    }
    // 2. le sommaire
    paginer(somCols, titres.map(([k, t]) => [String(k), t, ind.i, ind.date])).forEach((L, i) => pages.push(page(2 + i, N, "Sommaire", svgTableau("Sommaire", somCols, L, i > 0), D, ctx, "sommaire")));
    // 3. le schéma unifilaire : l'alimentation, les courts-circuits, puis le dessin (à 0,25 mm le px au plus) ; « → folio n » au bout du jeu de barres
    if (calc) {
      const corps = DI.unifilaire(calc.dim, calc.res, null, { interieur: true });
      const L1 = couper(DI.texteInstallation(calc.dim), maxCar(ZW - 6, 2.6)).slice(0, 2), L2 = couper(DI.resumeInstallation(calc.dim, calc.res), maxCar(ZW - 6, 2.6)).slice(0, 2);
      pUni.forEach((u, i) => {
        const h = [], nU = 2 + nbS + i;
        h.push(rect(MG, MG, ZW, 9, "do-fond"), txt(MG + 3, MG + 6.3, "SCHÉMA UNIFILAIRE" + (i ? " (suite)" : ""), 4, { b: 1, ls: 0.4 }), trait(MG, MG + 9, PW - MG, MG + 9));
        let y = MG + 9 + 4.4;
        for (const l of L1) { h.push(txt(MG + 3, y, l, 2.6)); y += 3.6; }
        for (const l of L2) { h.push(txt(MG + 3, y, l, 2.6, { b: 1 })); y += 3.6; }
        y += 1;
        const lw = u.x1 - u.x0, ech = Math.min(0.25, (ZW - 6) / lw, (PH - MG - CA - 2 - y) / u.H), fl = [];
        if (i < nbU - 1) fl.push(`<text x="${u.x1 - 6}" y="${u.yb - 9}" text-anchor="end" font-weight="bold" fill="#5f3dc4">→ folio ${nU + 1}</text>`);
        if (i > 0) fl.push(`<text x="${u.x0 + 6}" y="${u.yb - 9}" font-weight="bold" fill="#5f3dc4">folio ${nU - 1} ←</text>`);
        h.push(`<svg x="${r2(MG + 3)}" y="${r2(y)}" width="${r2(lw * ech)}" height="${r2(u.H * ech)}" viewBox="${u.x0} 0 ${lw} ${u.H}" overflow="hidden" ${DI.UNI_ATTR}>${corps}${fl.join("")}</svg>`);
        pages.push(page(nU, N, "Schéma unifilaire", h.join(""), D, ctx, "unifilaire"));
      });
    }
    // 4. les folios du schéma
    const fo = FO.svg(s, A, G, { bande: false, net, renvoi: (c, id) => ouPiece(id) || "/" + c });
    for (const bl of C.blocs) {
      const h = [], k = C.k, wc = NB * W * k, wd = (bl.x1 - bl.x0) * k, hd = (bl.y1 - bl.y0) * k;
      // la bande des colonnes 1 à 10 (le folio en montre parfois moins : la feuille est coupée entre deux appareils)
      h.push(rect(MG, MG, ZW, BD, "do-fond"));
      for (let c = 0; c < NB; c++) { const x = MG + c * W * k; h.push(trait(x, MG, x, MG + BD), txt(x + (W * k) / 2, MG + 4.3, String(c + 1), 3, { a: "middle", b: 1 })); }
      h.push(trait(MG + wc, MG, MG + wc, MG + BD), trait(MG, MG + BD, PW - MG, MG + BD));
      // le dessin : la feuille entière, vue par la fenêtre du folio ; les flèches là où un fil passe sur un autre folio
      const f = [], vus = new Set();
      for (const fil of s.fils) {
        const kn = net.fil[fil.id], nm = kn != null && A.nom.get(kn) ? A.nom.get(kn) : "";
        for (let q = 1; q < fil.pts.length; q++) {
          const a = fil.pts[q - 1], c = fil.pts[q], push = (cote, x, y, vers) => { const cl = cote + x + ":" + y; if (vers && !vus.has(cl)) { vus.add(cl); f.push({ cote, x, y, vers, nm }); } };
          if (a[1] === c[1] && a[1] >= bl.y0 && a[1] < bl.y1) {
            const lo = Math.min(a[0], c[0]), hi = Math.max(a[0], c[0]);
            if (lo < bl.x1 && hi > bl.x1) push("d", bl.x1, a[1], ou(bl.x1 + 0.5, a[1]));
            if (lo < bl.x0 && hi > bl.x0) push("g", bl.x0, a[1], ou(bl.x0 - 0.5, a[1]));
          } else if (a[0] === c[0] && a[0] >= bl.x0 && a[0] < bl.x1) {
            const lo = Math.min(a[1], c[1]), hi = Math.max(a[1], c[1]);
            if (lo < bl.y1 && hi > bl.y1) push("b", a[0], bl.y1, ou(a[0], bl.y1 + 0.5));
            if (lo < bl.y0 && hi > bl.y0) push("h", a[0], bl.y0, ou(a[0], bl.y0 - 0.5));
          }
        }
      }
      // à gauche et à droite : sous le fil (son numéro est au-dessus) ; en haut et en bas : le long du fil, à sa droite
      // (son numéro est à sa gauche), écrit de bas en haut, la flèche du côté du bord (« ← » tourné pointe vers le bas)
      const fl = f.map((q) => {
        const X = q.x * G, Y = q.y * G;
        if (q.cote === "d") return `<text class="do-rv" x="${r2(X - 2)}" y="${r2(Y + 8.5)}" text-anchor="end">${esc(`${q.nm ? q.nm + " " : ""}→ ${q.vers}`)}</text>`;
        if (q.cote === "g") return `<text class="do-rv" x="${r2(X + 2)}" y="${r2(Y + 8.5)}">${esc(`${q.vers} ←${q.nm ? " " + q.nm : ""}`)}</text>`;
        const x = r2(X + 7.2), y = r2(q.cote === "b" ? Y - 2 : Y + 2);
        return `<text class="do-rv" x="${x}" y="${y}" transform="rotate(-90 ${x} ${y})"${q.cote === "h" ? ' text-anchor="end"' : ""}>${esc(q.cote === "b" ? `← ${q.vers}` : `${q.vers} →`)}</text>`;
      }).join("");
      h.push(`<svg x="${ZX}" y="${ZY + 1}" width="${r2(wd)}" height="${r2(hd)}" viewBox="${bl.x0 * G} ${bl.y0 * G} ${(bl.x1 - bl.x0) * G} ${(bl.y1 - bl.y0) * G}" overflow="hidden">`
        + (ctx.dessinZone ? ctx.dessinZone([bl.x0 - 1, bl.y0 - 1, bl.x1 + 1, bl.y1 + 1]) : "") + fo + fl + `</svg>`);
      pages.push(page(bl.n, N, D.folios[bl.cle] || bl.titreAuto, h.join(""), D, ctx, "schema"));
    }
    // 5. les tableaux
    for (const t of tableaux) pages.push(page(t.n, N, t.titre, t.rendu ? t.rendu() : svgTableau(t.titre, t.cols, t.L, t.suite), D, ctx, t.sorte));

    const html = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(D.projet)} · dossier électrique</title>`
      + `<style>${CSS}${ctx.css || ""}</style></head><body><div class="do-barre"><b>${esc(D.projet)}</b><span>Dossier électrique · ${N} folios · A4 paysage</span>`
      + `<button type="button" onclick="print()">Imprimer ou enregistrer en PDF</button><button type="button" class="sec" onclick="close()">Fermer</button></div>`
      + `<main>${pages.join("")}</main></body></html>`;
    return { html, N, titres, folios: C.blocs.map((bl) => ({ n: bl.n, cle: bl.cle, titre: D.folios[bl.cle] || bl.titreAuto, titreAuto: bl.titreAuto, colonnes: [bl.c0 + 1, bl.c1], bande: bl.j })),
      coupes: C.coupes, k: C.k, dossier: D, ou, calcul: calc ? { pages: nbU, note: pNote.length, circuits: note.length } : null };
  }

  // la page : à l'écran, les pages l'une sous l'autre (à la largeur de l'écran) ; à l'impression, une page A4 paysage par folio
  const CSS = `@page{size:A4 landscape;margin:0}
html,body{margin:0;padding:0;background:#dee2e6;font-family:Arial,Helvetica,sans-serif;color:#000}
.do-barre{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px;background:#1f2a36;color:#fff;font-size:15px}
.do-barre span{opacity:.8;font-size:13px}
.do-barre button{margin-left:auto;font:inherit;font-weight:700;padding:10px 14px;border:0;border-radius:8px;background:#ffd43b;color:#1f2a36;cursor:pointer;min-height:44px}
.do-barre button.sec{margin-left:0;background:transparent;color:#fff;border:1px solid #ffffff99}
main{padding:14px 10px 30px}
.do-page{width:min(297mm,calc(100vw - 20px));margin:0 auto 14px;background:#fff;box-shadow:0 2px 10px #0003}
.do-svg{display:block;width:100%;height:auto}
.do-cadre{fill:none;stroke:#000;stroke-width:.5}
.do-l{fill:none;stroke:#000;stroke-width:.25;shape-rendering:crispEdges}
.do-fond{fill:#eef0f2;stroke:none}
.do-entete{fill:#dfe3e7;stroke:none}
.do-alt{fill:#f6f7f8;stroke:none}
.do-t{font-family:Arial,Helvetica,sans-serif;fill:#000}
.do-b{font-weight:700}
.do-p{fill:#5c636a}
.do-rv{font:600 7.5px Arial,Helvetica,sans-serif;fill:#5f3dc4;stroke:#fff;stroke-width:2.6px;paint-order:stroke;stroke-linejoin:round}
@media print{html,body{background:#fff}.do-barre{display:none}main{padding:0}
.do-page{width:297mm;height:210mm;margin:0;box-shadow:none;break-after:page;page-break-after:always;overflow:hidden}
.do-page:last-child{break-after:auto;page-break-after:auto}.do-svg{width:297mm;height:210mm}}
`;

  const API = { composer, decouper, valider, completer, titreAuto, couper, NB, CSS };
  if (node) module.exports = API; else g.SchemasDossier = API;
})(typeof window !== "undefined" ? window : globalThis);
