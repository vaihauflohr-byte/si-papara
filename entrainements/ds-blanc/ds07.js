/* =====================================================================
   DS n° 7 BLANC · « Modèle, mesures et écarts » : trieuse de perles d'une ferme de Manihi (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, mesure (moyenne, écart-type, incertitude-type, écriture du résultat, compatibilité avec une référence, nombre de mesures) ;
   partie B, modèle multiphysique (grandeurs d'un lien, vitesse à vide, lecture d'une courbe simulée, t5 %, écart calcul-simulation) ;
   partie C, écarts (moyenne et dispersion des essais, écart modèle-essais, modèle recalé, performance mesurée et exigence).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, ground, svg, fig, n, ent, dec, val, ordre, nb, ch, unite: U, loin } = O, dB = O.moy("d"), vB = O.moy("v");
  const UA = 12;
  const REF = { dref: 10, ma: [4, -2, 6, 2, 9, 5], umax: 0.02, uc: 0.008, al: 0.6, k: 0.02, kr: 50, D: 20, vs: 65, t5: 0.3, tx: 0.4,
    es: [57.8, 59.6, 58.4, 60.1, 59.1], vs2: 59.8, e: 55, nx: 60 };
  const r1 = (x) => Math.round(x * 10) / 10, somme = (l) => l.reduce((a, b) => a + b, 0);

  function calc(P) {
    const d = P.ma.map((x) => Math.round((P.dref + x / 100) * 100) / 100), N = d.length, dm = somme(d) / N, s = Math.sqrt(somme(d.map((x) => (x - dm) ** 2)) / (N - 1)), u = s / Math.sqrt(N), q = Math.abs(dm - P.dref) / u;
    const nmX = (s / P.uc) ** 2, nm = Math.ceil(nmX - 1e-6);
    const Um = P.al * UA, w = Um / P.k, wr = w / P.kr, R = P.D / 2, v0 = wr * R, v95 = 0.95 * P.vs, ec0 = Math.abs(v0 - P.vs) / P.vs * 100;
    const vm = somme(P.es) / P.es.length, vmax = Math.max(...P.es), vmin = Math.min(...P.es), disp = (vmax - vmin) / vmin * 100, ec1 = Math.abs(P.vs - vm) / vm * 100, ec2 = Math.abs(P.vs2 - vm) / vm * 100;
    const cad = vm / P.e * 60, ecx = Math.abs(cad - P.nx) / P.nx * 100;
    return { d, N, dm, s, u, q, nmX, nm, Um, w, wr, R, v0, v95, ec0, vm, vmax, vmin, disp, ec1, ec2, cad, ecx,
      ok12: u <= P.umax, compat: q < 2, ok13: P.t5 <= P.tx, okm: ec2 < disp, ok11: cad >= P.nx };
  }
  /* résultat écrit : u à 2 chiffres significatifs, moyenne à la même décimale */
  function ecrit(c) { const dc = 1 - Math.floor(Math.log10(c.u)); return { dc, d: dec(c.dm, dc), u: dec(c.u, dc) }; }
  function valide(P, c) {
    const f = c.nmX - Math.floor(c.nmX);
    return Math.abs(c.dm - P.dref) >= 0.004 && (c.q < 1.75 || c.q > 2.3) && c.q > 0.25 && c.q < 6 && loin(c.u, P.umax, 0.12) && c.u / P.umax < 1.8 && c.u / P.umax > 0.4 && f > 0.12 && f < 0.9 && c.nm >= 10 && c.nm <= 60 && P.uc < 0.85 * c.u
      && c.v0 >= 45 && c.v0 <= 112 && P.vs / c.v0 >= 0.84 && P.vs / c.v0 <= 0.95 && loin(P.t5, P.tx, 0.15) && P.t5 / P.tx >= 0.5 && P.t5 / P.tx <= 1.6
      && c.disp >= 2.5 && c.disp <= 7 && c.ec1 >= 1.5 * c.disp && (c.ec2 <= 0.6 * c.disp || c.ec2 >= 1.35 * c.disp) && c.ec2 >= 0.3 && c.ec2 < 0.8 * c.ec1 && c.ecx >= 4 && c.ecx <= 25;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 20000; i++) {
      const mo = pick([[0, -6, 2, -2, 5, 1], [-3, 2, 5, -4, 1, -1], [4, -5, 0, 3, -4, 2], [-2, -1, 6, -5, 3, -1], [1, 4, -3, -6, 2, 2], [-4, 3, -1, 5, -2, 0], [-2, 1, 0, 3, -1, -1], [2, -3, 1, 0, -1, 1], [7, -6, 3, -5, 4, -3], [-7, 5, 6, -4, 1, -1], [5, -5, 2, 6, -7, -1]]), de = pick([-5, -4, -3, -1, 1, 2, 3, 4, 5]);
      const al = pick([0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8]), k = pick([0.016, 0.018, 0.02, 0.024, 0.025]), kr = pick([30, 40, 50, 60, 75]), D = pick([16, 20, 24, 25]), v0 = al * UA / k / kr * D / 2, vs = 5 * Math.round(v0 * pick([0.86, 0.88, 0.9, 0.92]) / 5);
      const m0 = vs * pick([0.86, 0.88, 0.9, 0.92]), es = pick([[-1.2, 0.6, -0.6, 1.1, 0.1], [0.9, -1.3, 0.2, 1.2, -1], [-0.4, 1.4, -1.1, 0.3, -0.2], [1.3, 0.1, -0.9, -1.2, 0.7]]).map((x) => r1(m0 + x)), vm = somme(es) / 5;
      const P = { dref: pick([9, 10, 11, 12]), ma: mo.map((x) => x + de), umax: pick([0.01, 0.015, 0.02, 0.025, 0.03]), uc: pick([0.005, 0.006, 0.008, 0.01]), al, k, kr, D, vs, t5: pick([0.2, 0.24, 0.3, 0.36, 0.4]), tx: pick([0.25, 0.3, 0.4, 0.5]),
        es, vs2: r1(vm * (1 + pick([0.008, -0.01, 0.014, 0.018, 0.06, -0.065, 0.07]))), e: pick([45, 50, 55, 60]), nx: pick([50, 55, 60, 65, 70, 75, 80, 90]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const perle = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" style="fill:var(--ink-2);fill-opacity:.55;stroke:var(--ink);stroke-width:1"/><path d="M${x - r * 0.5} ${y - r * 0.15}A${r * 0.6} ${r * 0.6} 0 0 1 ${x + r * 0.05} ${y - r * 0.6}" style="fill:none;stroke:var(--paper);stroke-width:1.4;stroke-linecap:round"/>`;
  function site() {
    let s = ground(6, 396, 188);
    s += `<path d="M22 34H84L64 72V84H42V72Z" class="v-body"/>`; [[34, 42], [46, 41], [58, 42], [70, 41], [42, 52], [54, 52], [64, 51], [50, 62], [58, 62], [53, 73]].forEach(([x, y]) => { s += perle(x, y, 5); });
    /* tapis, rouleaux, bâti */
    s += `<path d="M52 104H252M52 124H252" class="v-ink" style="stroke-width:2.4"/><path d="M52 104A10 10 0 0 0 52 124M252 104A10 10 0 0 1 252 124" class="v-ink" style="stroke-width:2.4"/><circle cx="52" cy="114" r="7.500" class="v-box"/><circle cx="252" cy="114" r="7.500" class="v-box"/><circle cx="52" cy="114" r="2" class="v-pt"/><circle cx="252" cy="114" r="2" class="v-pt"/>` + L(76, 126, 76, 188, "v-ink") + L(228, 126, 228, 188, "v-ink");
    [54, 96, 138, 180, 222].forEach((x) => { s += perle(x, 97.5, 5.5); });
    /* caméra et éclairage */
    s += `<rect x="124" y="22" width="30" height="20" rx="3" class="v-body"/><rect x="133" y="42" width="12" height="7" class="v-box"/><path d="M134 49L120 92M144 49L158 92" class="v-dash"/>` + T(162, 36, "caméra", "v-ster");
    /* motoréducteur */
    s += `<rect x="238" y="140" width="46" height="22" rx="3" class="v-body"/>` + T(261, 155, "M", "v-smb", "middle") + `<path d="M252 122V140" class="v-ink"/>` + T(290, 155, "motoréducteur", "v-ster");
    /* volet et boîtes */
    s += `<path d="M262 104L300 118" class="v-ink" style="stroke-width:2.4"/><path d="M302 112l26 -22" class="v-t" style="stroke-width:3"/><circle cx="302" cy="112" r="4" class="v-piv"/>` + T(330, 84, "volet", "v-ster") + perle(282, 105, 5.5);
    [[308, "petites"], [338, "moyennes"], [368, "grosses"]].forEach(([x, t], i) => { s += `<path d="M${x - 2} 166V188H${x + 22}V166" class="v-box"/>` + perle(x + 6, 182, 3.6 + i * 0.7) + perle(x + 14, 182, 3.6 + i * 0.7); });
    s += T(312, 211, "trois boîtes, selon le diamètre", "v-ster", "middle") + T(14, 26, "trémie de perles", "v-ster") + T(150, 146, "tapis roulant", "v-ster", "middle") + L(170, 84, 206, 84, "v-el", "a") + T(212, 88, "v", "v-lab a s");
    return svg("0 10 400 206", s, "Trieuse de perles : une trémie dépose les perles une par une sur un tapis roulant ; une caméra mesure leur diamètre ; un volet les dirige vers trois boîtes selon leur taille ; un motoréducteur entraîne le tapis");
  }
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="362" height="190" class="v-thin"/>` + `<path d="M4 4 L204 4 L204 16 L196 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Trieuse de perles", "v-smb");
    s += b(12, 50, "caméra", ["Caméra et", "éclairage"]) + b(139, 50, "commande", ["Carte de", "commande"]) + b(266, 50, "volet", ["Servomoteur", "et volet"]);
    s += b(12, 130, "source", ["Alimentation", "12 V"]) + b(139, 130, "hacheur", ["Hacheur", ""]) + b(266, 130, "tapis", ["Motoréducteur,", "rouleau, tapis"]);
    s += L(100, 74, 137, 74, "v-thin", "k") + T(119, 68, "photo", "v-ster", "middle") + L(227, 74, 264, 74, "v-thin", "k") + T(246, 68, "angle", "v-ster", "middle") + L(183, 98, 183, 128, "v-thin", "k") + T(189, 116, "MLI", "v-ster");
    s += L(100, 154, 137, 154, "v-thin", "k") + T(119, 148, "U, I", "v-ster", "middle") + L(227, 154, 264, 154, "v-thin", "k") + T(246, 148, "U, I", "v-ster", "middle") + L(56, 130, 56, 100, "v-thin", "k") + T(62, 118, "U, I", "v-ster");
    s += L(354, 154, 361, 154, "v-thin") + `<rect x="361" y="148" width="10" height="12" class="v-box"/>` + L(371, 154, 377, 154, "v-inf", "d") + `<rect x="378" y="134" width="20" height="40" class="v-box" style="stroke-dasharray:4 3"/><text transform="translate(391 154) rotate(-90)" class="v-ster" text-anchor="middle">perles</text>`;
    return svg("0 0 402 198", s, "Diagramme de blocs internes de la trieuse : la caméra envoie une photo à la carte de commande, qui donne un angle au servomoteur du volet et un signal MLI au hacheur ; l'alimentation de 12 volts alimente la caméra et le hacheur, qui alimente le motoréducteur du tapis");
  }
  /* Figure 5 : les mesures de la bille étalon, en tableau et sur un axe ; o.res : moyenne et ± u */
  function mesures(P) {
    const c = calc(P);
    return `<figure><div class="table-defil"><table class="t" style="width:100%;font-size:9.5pt;text-align:center"><thead><tr><th>Mesure</th>${c.d.map((x, i) => `<th>${i + 1}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">d (mm)</th>${c.d.map((x) => `<td>${dec(x, 2)}</td>`).join("")}</tr></tbody></table></div><figcaption>Figure 5 – Six mesures de la même bille étalon par la caméra</figcaption></figure>`;
  }
  function axe(P, o) {
    o = o || {}; const c = calc(P), a = Math.min(...c.d, P.dref) - 0.025, b = Math.max(...c.d, P.dref) + 0.025, X = (x) => 30 + (x - a) / (b - a) * 340; let s = L(24, 84, 384, 84, "v-ink", "k");
    for (let x = Math.ceil(a * 50) / 50; x <= b + 1e-9; x += 0.02) s += L(X(x), 80, X(x), 88, "v-ink") + T(X(x), 101, dec(x, 2), "v-sm", "middle");
    if (o.res) s += `<rect x="${X(c.dm - 2 * c.u)}" y="58" width="${X(c.dm + 2 * c.u) - X(c.dm - 2 * c.u)}" height="26" style="fill:var(--accent);fill-opacity:.14"/>` + L(X(c.dm), 46, X(c.dm), 84, "v-el") + T(X(c.dm), 38, "moyenne", "v-smb", "middle") + L(X(P.dref), 54, X(P.dref), 84, "v-t") + T(X(P.dref), Math.abs(X(P.dref) - X(c.dm)) < 58 ? 24 : 48, "bille étalon", "v-smb", "middle");
    const vus = {}; c.d.forEach((x) => { const k = x.toFixed(2); vus[k] = (vus[k] || 0) + 1; s += `<circle cx="${X(x).toFixed(1)}" cy="${84 - 7 * vus[k] + 1}" r="3.600" class="v-pt"/>`; });
    s += T(384, 118, "diamètre (mm)", "v-cap", "end");
    return svg(`0 ${o.res ? 12 : 50} 400 ${o.res ? 110 : 72}`, s, `Les six mesures sur un axe gradué en millimètres${o.res ? ", avec leur moyenne, l'intervalle de plus ou moins deux incertitudes-types et le diamètre de la bille étalon" : ""}`);
  }
  /* Figure 6 : le modèle multiphysique ; o.liens : grandeurs du corrigé */
  function modele(P, o) {
    o = o || {}; const B = [["Source", `${UA} V`], ["Hacheur", `α = ${dec(P.al, 2)}`], ["Moteur", `k = ${dec(P.k, 3)}`], ["Réducteur", `1/${P.kr}`], ["Rouleau", `Ø ${P.D} mm`], ["Tapis", "et perles"]], w = 55, e = 13; let s = "", x = 2;
    const lien = { 1: ["1", "U, I"], 3: ["2", "C, ω"], 4: ["3", "F, v"] };
    B.forEach((t, i) => {
      s += `<rect x="${x}" y="52" width="${w}" height="38" rx="4" class="${i > 1 && i < 5 ? "v-body" : "v-box"}"/>` + multi(x + w / 2, 68, t, "v-sm", "middle", 13);
      if (i < 5) { s += L(x + w, 71, x + w + e, 71, "v-el", "a"); if (lien[i]) s += `<circle cx="${x + w + e / 2}" cy="${o.liens ? 34 : 36}" r="9" class="v-numc"/>` + T(x + w + e / 2, (o.liens ? 34 : 36) + 4, lien[i][0], "v-numt", "middle") + L(x + w + e / 2, 46, x + w + e / 2, 66, "v-hatch") + (o.liens ? T(x + w + e / 2, 108, lien[i][1], "v-smb", "middle") : ""); }
      x += w + e;
    });
    s += `<path d="M98 26V49" class="v-inf" marker-end="url(#m-d)"/>` + T(98, 20, "consigne", "v-ster", "middle");
    return svg(`0 8 400 ${o.liens ? 108 : 88}`, s, `Modèle multiphysique du tapis : source de ${UA} volts, hacheur, moteur à courant continu, réducteur, rouleau, tapis et perles ; trois liens sont numérotés, 1 entre le hacheur et le moteur, 2 entre le réducteur et le rouleau, 3 entre le rouleau et le tapis`);
  }
  /* Figure 7 : vitesse simulée ; o.t5 : construction du corrigé */
  function courbe(P, o) {
    o = o || {}; const c = calc(P), ym = Math.ceil(P.vs * 1.12 / 10) * 10, a = O.axes({ x0: 46, y0: 176, w: 318, h: 128, xmax: 0.8, ymax: ym, pasx: 0.1, pasy: 10, petitx: 0.02, petity: 5, nomx: "temps (s)", nomy: "vitesse simulée du tapis (mm/s)", fx: (x) => val(x) }), X = a.X, Y = a.Y; let s = a.s;
    if (o.t5) s += `<rect x="${X(0)}" y="${Y(1.05 * P.vs)}" width="${X(0.8) - X(0)}" height="${Y(0.95 * P.vs) - Y(1.05 * P.vs)}" style="fill:var(--accent);fill-opacity:.13"/>`;
    let d = ""; for (let t = 0; t <= 0.8001; t += 0.01) d += `${t ? "L" : "M"}${X(t).toFixed(1)} ${Y(P.vs * (1 - Math.exp(-3 * t / P.t5))).toFixed(1)}`;
    s += `<path d="${d}" class="v-curve"/>`;
    if (o.t5) s += L(X(0), Y(P.vs), X(0.8), Y(P.vs), "v-dash") + L(X(P.t5), Y(c.v95), X(P.t5), Y(0), "v-t") + L(X(0), Y(c.v95), X(P.t5), Y(c.v95), "v-dash") + `<circle cx="${X(P.t5)}" cy="${Y(c.v95)}" r="4" class="v-dot"/>` + T(X(P.t5) + 6, Y(ym * 0.12), `t5% = ${val(P.t5)} s`, "v-smb") + T(X(0.8) - 4, Y(P.vs) - 7, `valeur finale : ${P.vs} mm/s`, "v-smb", "end") + T(X(P.t5) + 8, Y(c.v95) + 14, `95 % : ${n(c.v95)} mm/s`, "v-smb");
    return svg("0 14 400 196", s, `Vitesse simulée du tapis : elle monte rapidement puis se stabilise à ${P.vs} millimètres par seconde`);
  }
  function essais(P) {
    return `<figure><div class="table-defil"><table class="t" style="width:100%;font-size:9.5pt;text-align:center"><thead><tr><th>Essai</th>${P.es.map((x, i) => `<th>${i + 1}</th>`).join("")}</tr></thead><tbody><tr><th scope="row">v (mm/s)</th>${P.es.map((x) => `<td>${dec(x, 1)}</td>`).join("")}</tr></tbody></table></div><figcaption>Figure 8 – Vitesse du tapis mesurée au cours de cinq essais</figcaption></figure>`;
  }
  /* corrigé de la partie C : essais, modèle, modèle recalé sur une même échelle */
  function comparer(P) {
    const c = calc(P), a = Math.floor(Math.min(c.vmin, P.vs2) / 2) * 2 - 1, b = Math.ceil(Math.max(P.vs, P.vs2, c.vmax) / 2) * 2 + 1, X = (x) => 96 + (x - a) / (b - a) * 284; let s = "";
    s += `<rect x="${X(c.vmin)}" y="26" width="${X(c.vmax) - X(c.vmin)}" height="104" style="fill:var(--accent);fill-opacity:.13"/>` + T((X(c.vmin) + X(c.vmax)) / 2, 20, "dispersion des essais", "v-ster", "middle");
    [["essais", null], ["1er modèle", P.vs], ["modèle recalé", P.vs2]].forEach(([t, v], i) => { const y = 48 + i * 30; s += T(90, y + 4, t, "v-smb", "end") + L(96, y, 380, y, "v-hatch"); if (v == null) P.es.forEach((x) => { s += `<circle cx="${X(x)}" cy="${y}" r="3.600" class="v-pt"/>`; }); else s += `<circle cx="${X(v)}" cy="${y}" r="5" class="v-dot"/>` + T(X(v), y - 9, `${dec(v, v === P.vs ? 0 : 1)}`, "v-smb", "middle"); });
    s += L(X(c.vm), 30, X(c.vm), 130, "v-dash") + L(96, 130, 386, 130, "v-ink", "k"); for (let x = Math.ceil(a / 2) * 2; x <= b; x += 2) s += L(X(x), 130, X(x), 134, "v-ink") + T(X(x), 146, String(x), "v-sm", "middle");
    s += T(386, 160, "vitesse (mm/s)", "v-cap", "end");
    return svg("0 8 400 156", s, "Les cinq essais, la vitesse du premier modèle et celle du modèle recalé sur une même échelle");
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), d = dec, w = ecrit(c), graine = Math.round(P.dref + P.vs + P.e + P.nx), Q = [], mm = (x) => `${n(x)}&nbsp;mm`;
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "phy-mesure", etape: 1, quoi: "moyenne et écart-type d'une série de mesures, à la calculatrice (s, avec n − 1)",
      q: `<p>À la calculatrice, déterminer la moyenne ${dB} des six mesures de la figure 5, puis leur écart-type s (touche σ<sub>n−1</sub> ou s<sub>x</sub>). Donner les deux résultats en mm, <b>avec trois décimales</b>.</p>`,
      rep: `<p>${F(`${dB} = ${FRAC(c.d.map((x) => d(x, 2)).join(" + "), "6")} = ${d(c.dm, 3)}&nbsp;mm`)}.</p><p>${F(`s = √(${FRAC(`Σ (d<sub>i</sub> − ${dB})²`, "n − 1")}) = ${U(c.s, "mm")}`)} : c'est la dispersion d'une mesure.</p>`,
      ind: [{ t: `Moyenne : ${d(c.dm, 3)} mm`, p: 0.75, champs: ["dm"] }, { t: `Écart-type : s = ${n(c.s)} mm`, p: 0.75, champs: ["s"] }],
      champs: [nb("dm", "Moyenne " + dB + " (3 décimales)", "mm", c.dm, { abs: 0.0051 }), nb("s", "s", "mm", c.s, { tol: 4 })],
      err: `prendre la touche σ<sub>n</sub> au lieu de σ<sub>n−1</sub> (${n(c.s * Math.sqrt(5 / 6))} mm) ; donner l'écart entre la plus grande et la plus petite mesure (${n(Math.max(...c.d) - Math.min(...c.d))} mm) au lieu de l'écart-type.` });
    const oW = ordre([`d = (${w.d} ± ${w.u}) mm`, `d = (${w.d} ± ${d(c.s, w.dc)}) mm`, `d = (${d(c.dm, 1)} ± ${w.u}) mm`, `d = (${d(c.dm, 5)} ± ${d(c.u, 5)}) mm`], 0, graine);
    Q.push({ n: "A.2", pts: 1.5, notion: "phy-mesure", etape: 2, quoi: "incertitude-type sur la moyenne : u = s / √n ; écriture d'un résultat",
      q: `<p>Déterminer l'incertitude-type u sur la moyenne, puis choisir la bonne écriture du résultat.</p>`,
      rep: `<p>${F(`u = ${FRAC("s", "√n")} = ${FRAC(n(c.s), "√6")} = ${U(c.u, "mm")}`)}.</p><p>On garde deux chiffres significatifs à u, et on arrondit la moyenne à la même décimale : <b>${F(`d = (${w.d} ± ${w.u}) mm`)}</b>.</p>`,
      ind: [{ t: `u = s / √6 = ${n(c.u)} mm`, p: 0.75, champs: ["u"] }, { t: `Résultat écrit avec u à deux chiffres significatifs et la moyenne à la même décimale : (${w.d} ± ${w.u}) mm`, p: 0.75, champs: ["W"] }],
      champs: [nb("u", "u", "mm", c.u, { tol: 4 }), ch("W", "Le résultat s'écrit…", oW)],
      err: `diviser par 6 au lieu de √6 (${n(c.s / 6)} mm) ; écrire s à la place de u ; garder tous les chiffres de la calculatrice.` });
    const oC = ordre([`compatible avec le diamètre de la bille : l'écart est inférieur à 2·u`, `incompatible avec le diamètre de la bille : l'écart dépasse 2·u`, "incompatible : une moyenne doit être exactement égale à la référence"], c.compat ? 0 : 1, graine + 1);
    const o12 = ordre(["satisfaite : u ne dépasse pas la valeur maximale", "non satisfaite : u dépasse la valeur maximale"], c.ok12 ? 0 : 1, graine + 2);
    Q.push({ n: "A.3", pts: 2, notion: "phy-mesure", etape: 3, quoi: "compatibilité avec une référence ; conclure sur une exigence de précision",
      q: `<p>La bille étalon mesure exactement ${d(P.dref, 2)} mm. Déterminer le quotient ${F(FRAC(`|${dB} − d<sub>réf</sub>|`, "u"))}, puis dire si la mesure est compatible avec cette valeur. Conclure enfin vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`${FRAC(`|${d(c.dm, 3)} − ${d(P.dref, 2)}|`, n(c.u))} = ${n(c.q)}`)}, ${c.compat ? "plus petit" : "plus grand"} que 2 : la mesure ${c.compat ? "est compatible" : "n'est pas compatible"} avec le diamètre de la bille.${c.compat ? "" : ` La caméra ${c.dm > P.dref ? "voit les perles un peu trop grosses" : "voit les perles un peu trop petites"} : il faut la régler sur la bille étalon.`}</p><p>L'incertitude-type vaut ${U(c.u, "mm")}, ${c.ok12 ? "moins" : "plus"} que les ${d(P.umax, 3)} mm autorisés : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.${c.ok12 && !c.compat ? " Une mesure peut donc être peu dispersée, et pourtant décalée." : ""}</p>`,
      ind: [{ t: `Quotient : ${n(c.q)}`, p: 0.5, champs: ["q"] }, { t: `${c.compat ? "Compatible" : "Incompatible"} (${n(c.q)} ${c.compat ? "<" : ">"} 2)`, p: 0.5, champs: ["comp"] }, { t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : u (environ ${n(c.u)} mm) comparée à la valeur maximale (${d(P.umax, 3)} mm)`, p: 0.5 }],
      champs: [nb("q", "Quotient", "", c.q, { tol: 6 }), ch("comp", "La mesure est…", oC), ch("c12", "L'exigence 1.2 est…", o12)],
      texte: "Conclusion sur l'exigence 1.2 : cite l'incertitude-type obtenue et l'incertitude-type maximale, puis compare-les.",
      err: `utiliser s au lieu de u dans le quotient (${n(Math.abs(c.dm - P.dref) / c.s)}) ; confondre « peu dispersé » et « juste » ; conclure sans citer les deux incertitudes.` });
    Q.push({ n: "A.4", pts: 1, notion: "phy-mesure", etape: 2, quoi: "l'incertitude sur la moyenne diminue quand on répète les mesures",
      q: `<p>On veut descendre à une incertitude-type de ${d(P.uc, 3)} mm, avec la même caméra : l'écart-type s ne change pas. Combien de mesures faut-il faire <b>au moins</b> ?</p>`,
      rep: `<p>Il faut ${F(`${FRAC("s", "√n")} ≤ ${d(P.uc, 3)}`)}, donc ${F(`n ≥ (${FRAC("s", d(P.uc, 3))})² = (${FRAC(n(c.s), d(P.uc, 3))})² = ${n(c.nmX)}`)} : au moins <b>${c.nm} mesures</b>.</p><p>Pour diviser l'incertitude par 2, il faut 4 fois plus de mesures.</p>`,
      ind: [{ t: `n ≥ (s / ${d(P.uc, 3)})² = ${n(c.nmX)}, soit ${c.nm} mesures`, p: 1, champs: ["nm"] }],
      champs: [nb("nm", "Nombre de mesures", "", c.nm, { abs: 1 })],
      err: `oublier le carré (${n(c.s / P.uc)}) ; arrondir à l'entier inférieur : l'incertitude resterait trop grande ; croire que l'écart-type diminue quand on répète.` });

    /* Partie B */
    const GR = ["une tension U et une intensité I", "un couple C et une vitesse angulaire ω", "une force F et une vitesse v", "une information, sans puissance"];
    Q.push({ n: "B.1", pts: 1.5, notion: "simu-modele", etape: 1, quoi: "les deux grandeurs portées par un lien de puissance : effort et flux",
      q: `<p>Donner les deux grandeurs portées par chacun des liens 1, 2 et 3 du modèle (figure 6).</p>`,
      rep: `<p>Lien 1, avant le moteur : l'énergie est électrique, <b>U et I</b>. Lien 2, après le réducteur : elle est mécanique, en rotation, <b>C et ω</b>. Lien 3, après le rouleau : elle est mécanique, en translation, <b>F et v</b>. Le produit des deux grandeurs donne toujours la puissance.</p>`
        + `<figure>${modele(P, { liens: true }).replace("<svg ", '<svg style="max-width:135mm" ')}<figcaption>Les grandeurs des trois liens</figcaption></figure>`,
      ind: [{ t: "Lien 1 : U et I", p: 0.5, champs: ["l1"] }, { t: "Lien 2 : C et ω", p: 0.5, champs: ["l2"] }, { t: "Lien 3 : F et v", p: 0.5, champs: ["l3"] }],
      champs: [ch("l1", "Le lien 1 porte…", ordre(GR, 0, graine)), ch("l2", "Le lien 2 porte…", ordre(GR, 1, graine + 1)), ch("l3", "Le lien 3 porte…", ordre(GR, 2, graine + 2))],
      err: "choisir U et I après le moteur ; confondre rotation et translation ; prendre un lien de puissance pour un lien d'information : seul le trait en pointillés (la consigne) porte une information." });
    Q.push({ n: "B.2", pts: 2, notion: "simu-modele", etape: 2, quoi: "vitesse à vide : tension moyenne du hacheur, ω = U / k, réducteur, v = R·ω",
      q: `<p>Pour vérifier l'ordre de grandeur de la simulation, on calcule la vitesse du tapis sans aucun frottement : le moteur tourne alors à ω = U/k. Déterminer la tension moyenne U aux bornes du moteur, sa vitesse angulaire ω, la vitesse angulaire ω<sub>r</sub> du rouleau, puis la vitesse v<sub>0</sub> du tapis, en mm/s.</p>`.replace("U/k", FRAC("U", "k")),
      rep: `<p>${F(`U = α × ${UA} = ${d(P.al, 2)} × ${UA} = ${U(c.Um, "V")}`)} ; ${F(`ω = ${FRAC("U", "k")} = ${FRAC(n(c.Um), d(P.k, 3))} = ${U(c.w, "rad/s")}`)}.</p><p>Le réducteur divise la vitesse par ${P.kr} : ${F(`ω<sub>r</sub> = ${FRAC(n(c.w), P.kr)} = ${U(c.wr, "rad/s")}`)}.</p><p>Rayon du rouleau : ${val(c.R)} mm. ${F(`v<sub>0</sub> = R·ω<sub>r</sub> = ${val(c.R)} × ${n(c.wr)} = ${U(c.v0, "mm/s")}`)}.</p>`,
      ind: [{ t: `U = α × ${UA} = ${n(c.Um)} V`, p: 0.5, champs: ["Um"] }, { t: `ω = U / k = ${n(c.w)} rad/s`, p: 0.5, champs: ["w"] }, { t: `ω_r = ω / ${P.kr} = ${n(c.wr)} rad/s`, p: 0.5, champs: ["wr"] }, { t: `v_0 = R·ω_r = ${n(c.v0)} mm/s`, p: 0.5, champs: ["v0"] }],
      champs: [nb("Um", "U", "V", c.Um), nb("w", "ω", "rad/s", c.w), nb("wr", "ω<sub>r</sub>", "rad/s", c.wr), nb("v0", "v<sub>0</sub>", "mm/s", c.v0)],
      err: `prendre ${UA} V au lieu de la tension moyenne (${n(UA / P.k)} rad/s) ; prendre le diamètre du rouleau au lieu de son rayon (${n(2 * c.v0)} mm/s) ; multiplier par ${P.kr} au lieu de diviser.` });
    const o13 = ordre(["satisfaite : la vitesse est stable avant la durée maximale", "non satisfaite : la vitesse est stable après la durée maximale"], c.ok13 ? 0 : 1, graine + 3);
    Q.push({ n: "B.3", pts: 2, notion: "simu-modele", etape: 2, quoi: "lire une courbe simulée : valeur finale, temps de réponse à 5 %",
      q: `<p>Sur la courbe simulée (figure 7), relever la valeur finale v<sub>s</sub> de la vitesse. Calculer 95 % de cette valeur, puis en déduire le temps de réponse à 5 %, t<sub>5%</sub>. L'exigence 1.3 est-elle satisfaite par le modèle ?</p>`,
      rep: `<p>La courbe se stabilise à ${F(`v<sub>s</sub> = ${P.vs}&nbsp;mm/s`)}. ${F(`0,95 × ${P.vs} = ${U(c.v95, "mm/s")}`)}, valeur atteinte à ${F(`t<sub>5%</sub> = ${val(P.t5)}&nbsp;s`)} ; ensuite la courbe reste dans la bande des 5 %.</p><p>${val(P.t5)} s ${c.ok13 ? "≤" : "&gt;"} ${val(P.tx)} s : d'après le modèle, <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.</p>`
        + `<figure>${courbe(P, { t5: true }).replace("<svg ", '<svg style="max-width:120mm" ')}<figcaption>Le temps de réponse à 5 % sur la courbe</figcaption></figure>`,
      ind: [{ t: `Valeur finale : ${P.vs} mm/s`, p: 0.5, champs: ["vs"] }, { t: `95 % de la valeur finale : ${n(c.v95)} mm/s`, p: 0.5, champs: ["v95"] }, { t: `t_5% = ${val(P.t5)} s`, h: `t<sub>5%</sub> = ${val(P.t5)} s`, p: 0.5, champs: ["t5"] }, { t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }],
      champs: [nb("vs", "v<sub>s</sub>", "mm/s", P.vs), nb("v95", "95 % de v<sub>s</sub>", "mm/s", c.v95), nb("t5", "t<sub>5%</sub>", "s", P.t5, { tol: 9 }), ch("c13", "D'après le modèle, l'exigence 1.3 est…", o13)],
      err: `lire l'instant où la courbe atteint 5 % de la valeur finale, au tout début ; attendre que la courbe soit parfaitement plate (environ ${n(1.7 * P.t5, 2)} s) ; relever la vitesse maximale du graphe au lieu de la valeur finale.` });
    Q.push({ n: "B.4", pts: 1, notion: "simu-modele", etape: 2, quoi: "écart relatif entre un calcul simple et la simulation ; hypothèse en cause",
      q: `<p>Déterminer l'écart relatif entre la vitesse calculée v<sub>0</sub> et la vitesse simulée v<sub>s</sub>, en prenant la simulation comme référence. Quelle hypothèse du calcul explique cet écart ?</p>`,
      rep: `<p>${F(`écart = ${FRAC("|v<sub>0</sub> − v<sub>s</sub>|", "v<sub>s</sub>")} × 100 = ${FRAC(`|${n(c.v0)} − ${P.vs}|`, P.vs)} × 100 = ${U(c.ec0, "%")}`)} (référence : la simulation).</p><p>Le calcul supposait <b>un tapis sans frottement</b>. Avec les frottements, le moteur doit fournir un couple, donc un courant ; la tension R·I prise par le moteur fait baisser sa vitesse.</p>`,
      ind: [{ t: `Écart relatif : ${n(c.ec0)} % (référence : la simulation)`, p: 0.5, champs: ["ec0"] }, { t: "Hypothèse en cause : les frottements sont négligés dans le calcul", p: 0.5, champs: ["hyp"] }],
      champs: [nb("ec0", "Écart relatif", "%", c.ec0, { tol: 3 }), ch("hyp", "Cet écart vient surtout…", ordre(["des frottements, que le calcul néglige", "de la masse du moteur, que la simulation oublie", "de l'alimentation, qui donne plus de 12 V", "du réducteur, qui augmente la vitesse"], 0, graine))],
      err: `diviser par v<sub>0</sub> au lieu de la référence imposée (${n(Math.abs(c.v0 - P.vs) / c.v0 * 100)} %) ; donner un écart négatif ; répondre « une erreur de calcul » : c'est une hypothèse qui explique l'écart.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "ana-ecarts", etape: 1, quoi: "moyenne et dispersion relative d'une série d'essais",
      q: `<p>Déterminer la vitesse moyenne ${vB} des cinq essais (figure 8), puis leur dispersion ${F(FRAC("v<sub>max</sub> − v<sub>min</sub>", "v<sub>min</sub>"))} × 100, en %.</p>`,
      rep: `<p>${F(`${vB} = ${FRAC(P.es.map((x) => d(x, 1)).join(" + "), "5")} = ${U(c.vm, "mm/s")}`)}.</p><p>${F(`dispersion = ${FRAC(`${d(c.vmax, 1)} − ${d(c.vmin, 1)}`, d(c.vmin, 1))} × 100 = ${U(c.disp, "%")}`)}.</p>`,
      ind: [{ t: `Moyenne : ${n(c.vm)} mm/s`, p: 0.75, champs: ["vm"] }, { t: `Dispersion : ${n(c.disp)} %`, p: 0.75, champs: ["disp"] }],
      champs: [nb("vm", vB, "mm/s", c.vm, { tol: 0.5 }), nb("disp", "Dispersion", "%", c.disp, { tol: 4 })],
      err: `donner l'écart en mm/s (${n(c.vmax - c.vmin)}) sans le diviser ; ne prendre que le premier et le dernier essai.` });
    Q.push({ n: "C.2", pts: 1.5, notion: "ana-ecarts", etape: 2, quoi: "écart entre un modèle et des essais, comparé à la dispersion",
      q: `<p>Déterminer l'écart relatif entre la vitesse simulée v<sub>s</sub> = ${P.vs} mm/s et la vitesse moyenne mesurée, en prenant la mesure comme référence. Les essais mettent-ils le modèle en défaut ?</p>`,
      rep: `<p>${F(`écart = ${FRAC(`|${P.vs} − ${n(c.vm)}|`, n(c.vm))} × 100 = ${U(c.ec1, "%")}`)} (référence : la mesure).</p><p>${n(c.ec1)} % &gt; ${n(c.disp)} % : l'écart dépasse la dispersion des essais. Elle ne suffit pas à l'expliquer : <b>les essais mettent le modèle en défaut</b>.</p>`,
      ind: [{ t: `Écart relatif : ${n(c.ec1)} % (référence : la mesure)`, p: 0.75, champs: ["ec1"] }, { t: `Modèle mis en défaut : ${n(c.ec1)} % > ${n(c.disp)} %`, p: 0.75, champs: ["def"] }],
      champs: [nb("ec1", "Écart relatif", "%", c.ec1, { tol: 3 }), ch("def", "Les essais…", ordre(["mettent le modèle en défaut : l'écart dépasse leur dispersion", "ne mettent pas le modèle en défaut : l'écart est inférieur à leur dispersion", "prouvent que le modèle est exact"], 0, graine + 1))],
      err: `diviser par la valeur simulée au lieu de la mesure (${n(Math.abs(P.vs - c.vm) / P.vs * 100)} %) ; comparer à un seul essai ; écrire « le modèle est exact » : on dit seulement que les essais ne le mettent pas en défaut.` });
    const oM = ordre(["les essais ne mettent plus le modèle en défaut", "les essais mettent encore le modèle en défaut"], c.okm ? 0 : 1, graine + 2);
    Q.push({ n: "C.3", pts: 2, notion: "ana-ecarts", etape: 3, quoi: "modèle recalé : nouvel écart, comparé à la dispersion ; conclusion rédigée",
      q: `<p>Le premier modèle supposait le tapis vide. On y ajoute le frottement du tapis chargé de perles : la vitesse simulée devient ${d(P.vs2, 1)} mm/s. Déterminer le nouvel écart relatif avec les essais, puis conclure sur ce modèle recalé : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`écart = ${FRAC(`|${d(P.vs2, 1)} − ${n(c.vm)}|`, n(c.vm))} × 100 = ${U(c.ec2, "%")}`)} (référence : la mesure).</p><p>L'écart du modèle recalé (${n(c.ec2)} %) est ${c.okm ? "plus petit" : "encore plus grand"} que la dispersion des essais (${n(c.disp)} %) : <b>les essais ${c.okm ? "ne mettent plus" : "mettent encore"} le modèle en défaut</b>. ${c.okm ? "On peut s'en servir pour prévoir la vitesse avec un autre réglage du hacheur." : "Le frottement ajouté ne suffit pas : il faut chercher une autre hypothèse à corriger, par exemple un rouleau qui glisse sous le tapis."}</p>`
        + `<figure>${comparer(P).replace("<svg ", '<svg style="max-width:125mm" ')}<figcaption>Les essais, le premier modèle et le modèle recalé</figcaption></figure>`,
      ind: [{ t: `Nouvel écart relatif : ${n(c.ec2)} %`, p: 0.75, champs: ["ec2"] }, { t: c.okm ? "Les essais ne mettent plus le modèle en défaut" : "Les essais mettent encore le modèle en défaut", p: 0.5, champs: ["rec"] }, { t: `Conclusion rédigée : le nouvel écart (environ ${n(c.ec2)} %) comparé à la dispersion des essais (environ ${n(c.disp)} %)`, p: 0.75 }],
      champs: [nb("ec2", "Nouvel écart relatif", "%", c.ec2, { tol: 5 }), ch("rec", "Avec le modèle recalé…", oM)],
      texte: "Conclusion sur le modèle recalé : cite le nouvel écart et la dispersion des essais, puis compare-les.",
      err: `comparer le nouvel écart à l'ancien : il faut le comparer à la dispersion des essais ; écrire que le modèle est exact ; donner un écart négatif quand la simulation est plus basse que la mesure.` });
    const o11 = ordre(["satisfaite : la cadence mesurée atteint la cadence exigée", "non satisfaite : la cadence mesurée est inférieure à la cadence exigée"], c.ok11 ? 0 : 1, graine + 3);
    Q.push({ n: "C.4", pts: 2.5, notion: "ana-ecarts", etape: 3, quoi: "performance mesurée, écart à l'exigence et sens de l'exigence ; conclusion rédigée",
      q: `<p>Sur le tapis, deux perles qui se suivent sont espacées de ${P.e} mm. À partir de la vitesse <b>mesurée</b>, déterminer la cadence de la trieuse, en perles par minute, puis son écart relatif avec la cadence exigée (référence : l'exigence). Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>En une seconde, le tapis avance de ${n(c.vm)} mm : il passe ${F(`${FRAC(n(c.vm), P.e)} = ${n(c.vm / P.e)}`)} perle. En une minute : ${F(`${n(c.vm / P.e)} × 60 = ${n(c.cad)}`)} perles.</p><p>${F(`écart = ${FRAC(`|${n(c.cad)} − ${P.nx}|`, P.nx)} × 100 = ${U(c.ecx, "%")}`)} (référence : l'exigence).</p><p>La trieuse traite ${n(c.cad)} perles par minute, ${c.ok11 ? "plus" : "moins"} que les ${P.nx} exigées : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.${c.ok11 ? "" : " On peut augmenter le rapport cyclique du hacheur, ou rapprocher les perles."}</p>`,
      ind: [{ t: `Cadence : ${n(c.cad)} perles par minute`, p: 1, champs: ["cad"] }, { t: `Écart relatif : ${n(c.ecx)} % (référence : l'exigence)`, p: 0.5, champs: ["ecx"] }, { t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Conclusion rédigée : la cadence mesurée (environ ${n(c.cad)} perles par minute) comparée à la cadence exigée (${P.nx})`, p: 0.5 }],
      champs: [nb("cad", "Cadence", "perles/min", c.cad), nb("ecx", "Écart relatif", "%", c.ecx, { tol: 6 }), ch("c11", "L'exigence 1.1 est…", o11)],
      texte: "Conclusion sur l'exigence 1.1 : cite la cadence mesurée et la cadence exigée, puis compare-les.",
      err: `utiliser la vitesse simulée au lieu de la vitesse mesurée (${n(P.vs / P.e * 60)} perles par minute) ; oublier de passer des secondes aux minutes ; conclure avec l'écart seul, sans dire si la cadence est au-dessus ou au-dessous du minimum.` });
    O.finir(Q);

    const DS = {
      n: 7, libelle: "DS 07 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 07", semaine: "Semaine 8", duree: "1 h",
      titre: "Trieuse de perles d'une ferme de Manihi", theme: "Mesure, modèle et écarts", notions: ["phy-mesure", "simu-modele", "ana-ecarts"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – La trieuse : trémie, tapis roulant, caméra, volet et boîtes", 145)
        + `<p>Sur l'atoll de Manihi, une ferme récolte des perles de Tahiti. Avant la vente, il faut les trier par taille, ce qui prend des heures à la main. La ferme met au point une petite trieuse automatique.</p>
<p>Une trémie dépose les perles une par une sur un tapis roulant (figure 1). Une caméra photographie chaque perle et calcule son diamètre ; un volet la dirige alors vers la bonne boîte. Avant de fabriquer la machine, l'équipe a simulé le tapis avec un modèle multiphysique, puis elle a fait des essais sur un prototype. La figure 2 donne les exigences de la trieuse, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Trier", "les perles"], txt: "Ranger les perles par taille sans les abîmer" }, [
          ["Cadence", "1.1", `Trier au moins ${P.nx} perles par minute`],
          ["Mesure du diamètre", "1.2", `Mesurer le diamètre avec une incertitude-type d'au plus ${d(P.umax, 3)}\u00a0mm`],
          ["Démarrage du tapis", "1.3", `Atteindre une vitesse stable en moins de ${val(P.tx)}\u00a0s (temps de réponse à 5\u00a0%)`],
          ["Douceur", "1.4", "Ne jamais laisser tomber une perle de plus de 2\u00a0cm"]], "Diagramme des exigences : l'exigence 1, trier les perles, est décomposée en cadence (1.1), mesure du diamètre (1.2), démarrage du tapis (1.3) et douceur (1.4)"), "Figure 2 – Diagramme des exigences de la trieuse (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes de la trieuse", 140)
        + O.caracteristiques([
          ["Alimentation", [["Tension", `${UA} V`]]], ["Hacheur", [["Rapport cyclique α", d(P.al, 2)]]], ["Moteur à courant continu", [["Constante k", `${d(P.k, 3)} V·s/rad`]]],
          ["Réducteur", [["Rapport de réduction", `1/${P.kr}`]]], ["Rouleau du tapis", [["Diamètre", `${P.D} mm`]]], ["Tapis", [["Espacement entre deux perles", `${P.e} mm`]]]], "Figure 4 – Caractéristiques de la trieuse"),
      parties: [
        { titre: "Partie A · Mesurer le diamètre d'une perle", objectif: "L'objectif de cette partie est de vérifier que la caméra mesure les diamètres avec assez de précision (exigence 1.2).",
          intro: `<p>Pour contrôler la caméra, on lui fait mesurer six fois la même bille étalon en acier, dont le diamètre est connu : ${d(P.dref, 2)} mm. La bille est remise sur le tapis avant chaque mesure.</p>` + mesures(P) + `<figure>${axe(P).replace("<svg ", '<svg style="max-width:120mm" ')}<figcaption>Les six mesures sur un axe</figcaption></figure>`, questions: Q.slice(0, 4) },
        { titre: "Partie B · Le modèle du tapis", objectif: "L'objectif de cette partie est de lire le modèle multiphysique du tapis, de contrôler son résultat et de vérifier la durée du démarrage (exigence 1.3).",
          intro: `<p>La figure 6 représente le modèle multiphysique du tapis. La figure 7 donne la vitesse du tapis simulée avec ce modèle, à partir de la mise en marche.</p>` + fig(modele(P), "Figure 6 – Modèle multiphysique du tapis", 145) + fig(courbe(P), "Figure 7 – Vitesse du tapis simulée", 130), questions: Q.slice(4, 8) },
        { titre: "Partie C · Le modèle face aux essais", objectif: "L'objectif de cette partie est de comparer le modèle aux essais, de le recaler, puis de vérifier la cadence de la trieuse (exigence 1.1).",
          intro: `<p>Sur le prototype, on mesure cinq fois la vitesse du tapis chargé de perles, dans les mêmes conditions (figure 8). La simulation de la partie B donnait ${P.vs} mm/s.</p>` + essais(P), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds07", ds: "DS 07", module: "dsb-ds07", titre: "Trieuse de perles d'une ferme de Manihi", duree_min: 60,
    notions: ["phy-mesure", "simu-modele", "ana-ecarts"], REF, make, tirage, prep: "ds07",
    figure: (P, c, q) => (/^A/.test(q.n) ? axe(P) : /^B.[12]/.test(q.n) ? modele(P) : /^B/.test(q.n) ? courbe(P) : comparer(P)) });
})();
