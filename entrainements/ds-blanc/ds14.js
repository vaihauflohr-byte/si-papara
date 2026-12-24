/* =====================================================================
   DS n° 14 BLANC · « Sources d'énergie » : le dispensaire d'un atoll des Tuamotu (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, photovoltaïque (besoin d'une journée, puissance crête, mois le moins ensoleillé, nombre de panneaux, surface du toit) ;
   partie B, éolienne (surface balayée, puissance du vent, coefficient Cp, énergie d'une journée avec la courbe de puissance) ;
   partie C, hydrogène (rendement d'une chaîne, énergie à prélever, masse de dihydrogène, durée de recharge, comparaison à une batterie).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, ground, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const RHO = 1.2, PCI = 33.3, MOIS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"], FORME = [1.32, 1.3, 1.26, 1.17, 1.06, 1, 1.03, 1.12, 1.24, 1.32, 1.35, 1.33];          /* ensoleillement : mois sur mois de juin */
  const REF = { app: [[120, 12], [60, 6], [90, 8], [600, 5]], eta: 0.21, S1: 1.9, hm: 4.6, es: 0.8, St: 10,
    Ra: 1.5, vv: 8, Cp: 0.36, t: [6, 12, 6], v: [4, 6, 8], Emin: 12000,
    Es: 6, e1: 0.65, e2: 0.92, e3: 0.5, sur: 4.5, mmax: 0.5 };
  const NOMS = ["Réfrigérateur à vaccins", "Éclairage", "Ordinateur et radio", "Climatiseur de la salle de soins"];

  const r3 = (x) => Number(x.toPrecision(3));          /* on continue le calcul avec la valeur arrondie écrite au corrigé */
  const pv = (P, v) => 0.5 * RHO * Math.PI * P.Ra * P.Ra * P.Cp * v * v * v;
  function calc(P) {
    const Ej = P.app.reduce((a, x) => a + x[0] * x[1], 0), Pc = P.eta * P.S1 * 1000, Ep = Pc * P.hm, Epr = Ej / P.es, rap = Epr / Ep, np = Math.ceil(rap), Sp = np * P.S1;
    const Sv = Math.PI * P.Ra * P.Ra, Pv = 0.5 * RHO * r3(Sv) * Math.pow(P.vv, 3), Pe = P.Cp * Pv, Pb = 0.59 * Pv, lu = P.v.map((v) => Math.round(pv(P, v) / 10) * 10), Ee = lu.reduce((a, x, i) => a + x * P.t[i], 0);
    const ett = P.e1 * P.e2 * P.e3, Ein = P.Es / r3(ett), EH = P.Es / P.e3, m = r3(EH) / PCI, nj = r3(Ein) / P.sur, Eb = P.Es / 0.9;
    return { Ej, Pc, Ep, Epr, rap, np, Sp, Sv, Pv, Pe, Pb, lu, Ee, ett, Ein, EH, m, nj, nJ: Math.ceil(nj), Eb, ok11: Sp <= P.St, ok12: Ee >= P.Emin, ok13: m <= P.mmax };
  }
  function valide(P, c) {
    const f = c.rap - Math.floor(c.rap), g = c.nj - Math.floor(c.nj);
    return f > 0.1 && f < 0.92 && c.np >= 4 && c.np <= 14 && loin(c.Sp, P.St, 0.04) && c.Sp / P.St >= 0.5 && c.Sp / P.St <= 1.6 && loin(c.Ee, P.Emin, 0.09) && c.Ee / P.Emin >= 0.55 && c.Ee / P.Emin <= 1.8 && pv(P, P.v[2]) <= 1150
      && loin(c.m, P.mmax, 0.1) && c.m / P.mmax >= 0.5 && c.m / P.mmax <= 1.6 && g > 0.12 && g < 0.9 && c.nJ >= 2 && c.nJ <= 8;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 12000; i++) {
      const P = { app: [[pick([100, 110, 120, 140, 150]), pick([10, 12, 14])], [pick([40, 50, 60, 80]), pick([4, 5, 6])], [pick([80, 90, 100, 120]), pick([6, 8, 10])], [pick([500, 600, 700, 800]), pick([4, 5, 6])]],
        eta: pick([0.2, 0.21, 0.22]), S1: pick([1.7, 1.8, 1.9, 2]), hm: pick([4.2, 4.4, 4.6, 4.8, 5]), es: pick([0.75, 0.78, 0.8, 0.82]), St: pick([6, 7, 8, 9, 10, 12, 14]),
        Ra: pick([1, 1.2, 1.4, 1.5, 1.6, 1.8]), vv: pick([7, 8, 9, 10]), Cp: pick([0.3, 0.32, 0.35, 0.36, 0.38, 0.4]), t: pick([[6, 12, 6], [8, 10, 6], [4, 12, 8], [10, 8, 6], [5, 14, 5]]), v: pick([[4, 6, 8], [3, 6, 9], [4, 7, 9]]), Emin: pick([4000, 5000, 6000, 8000, 10000, 12000, 15000]),
        Es: pick([4, 5, 6, 7, 8]), e1: pick([0.62, 0.65, 0.68, 0.7]), e2: pick([0.9, 0.92, 0.95]), e3: pick([0.45, 0.48, 0.5, 0.52]), sur: pick([3, 3.5, 4, 4.5, 5, 6]), mmax: pick([0.25, 0.3, 0.4, 0.5, 0.6]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const coco = (x, y, h, k = 1) => `<g transform="translate(${x} ${y})"><path d="M0 0Q${4 * k} ${-h * 0.5} ${10 * k} ${-h}" class="v-ink" style="stroke-width:3.4"/>${[-160, -125, -80, -40, -10, 25].map((a) => { const r = a * Math.PI / 180, L1 = 24; return `<path d="M${10 * k} ${-h}q${(L1 * 0.5 * Math.cos(r)).toFixed(1)} ${(L1 * 0.5 * Math.sin(r) - 8).toFixed(1)} ${(L1 * Math.cos(r)).toFixed(1)} ${(L1 * Math.sin(r) + 4).toFixed(1)}" class="v-ink" style="stroke-width:2.2"/>`; }).join("")}</g>`;
  /* Figure 1 : le dispensaire, ses panneaux, l'éolienne, le lagon */
  function site() {
    let s = `<circle cx="66" cy="42" r="15" style="fill:var(--warn);fill-opacity:.5;stroke:var(--ink);stroke-width:1.2"/>` + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return L(66 + 20 * Math.cos(a), 42 + 20 * Math.sin(a), 66 + 28 * Math.cos(a), 42 + 28 * Math.sin(a), "v-thin"); }).join("");
    s += `<path d="M0 156H400V200H0Z" style="fill:var(--accent);fill-opacity:.09"/><path d="M0 172q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" class="v-thin"/><path d="M20 160Q60 148 130 150H300Q360 150 392 162L380 168H34Z" style="fill:var(--ink-3);fill-opacity:.2"/><path d="M20 160Q60 148 130 150H300Q360 150 392 162" class="v-ink"/>`;
    s += `<rect x="132" y="104" width="136" height="46" class="v-box"/><path d="M122 106L148 74H252L278 106Z" class="v-body"/>` + [150, 176, 202, 228].map((x, i) => `<path d="M${x - 2} 101L${x + 5} 79H${x + 26}L${x + 21} 101Z" style="fill:var(--accent);fill-opacity:.3;stroke:var(--ink);stroke-width:1.1"/><path d="M${x + 1.500} 90H${x + 23.500}M${x + 9.500} 101L${x + 15.500} 79" class="v-hatch"/>`).join("") + `<rect x="188" y="116" width="22" height="34" class="v-body"/><rect x="146" y="116" width="26" height="16" class="v-body"/><rect x="226" y="116" width="26" height="16" class="v-body"/><path d="M199 107v8M195 111h8" class="v-t" style="stroke-width:2.4"/>`;
    s += `<path d="M322 154V60" class="v-ink" style="stroke-width:3"/><circle cx="322" cy="58" r="4" class="v-piv"/>` + [-90, 30, 150].map((a) => { const r = a * Math.PI / 180; return `<path d="M${(322 + 5 * Math.cos(r)).toFixed(1)} ${(58 + 5 * Math.sin(r)).toFixed(1)}Q${(322 + 18 * Math.cos(r) - 5 * Math.sin(r)).toFixed(1)} ${(58 + 18 * Math.sin(r) + 5 * Math.cos(r)).toFixed(1)} ${(322 + 34 * Math.cos(r)).toFixed(1)} ${(58 + 34 * Math.sin(r)).toFixed(1)}" class="v-ink" style="stroke-width:3"/>`; }).join("");
    s += `<rect x="282" y="122" width="24" height="28" rx="2" class="v-box"/><rect x="286" y="126" width="6" height="20" rx="3" class="v-body"/><rect x="296" y="126" width="6" height="20" rx="3" class="v-body"/>` + coco(78, 156, 62, 1) + coco(104, 154, 44, -0.8) + coco(368, 158, 52, -1) + `<path d="M352 184Q372 192 392 184L388 191Q372 197 356 191Z" class="v-box"/>`;
    s += T(200, 66, "panneaux solaires", "v-ster", "middle") + T(352, 40, "éolienne", "v-ster", "middle") + T(294, 116, "H₂", "v-smb", "middle") + T(200, 164, "dispensaire", "v-ster", "middle") + T(60, 190, "lagon", "v-ster", "middle");
    return svg("0 10 400 190", s, "Un atoll des Tuamotu : un petit dispensaire porte des panneaux solaires sur son toit ; à côté, une éolienne et un local pour les bouteilles d'hydrogène ; des cocotiers, le lagon et une barque");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L202 4 L202 16 L194 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Énergie du dispensaire", "v-smb");
    s += b(12, 44, "soleil", ["Panneaux", "photovoltaïques"]) + b(142, 44, "gestion", ["Régulateur,", "batterie, onduleur"], 94) + b(280, 44, "soins", ["Appareils du", "dispensaire"], 82);
    s += b(12, 128, "vent", ["Éolienne", ""]) + b(142, 128, "électrolyseur", ["Eau vers", "dihydrogène"], 94) + b(280, 128, "pile", ["Bouteilles et", "pile à H₂"], 82);
    s += L(100, 68, 140, 68, "v-thin", "k") + T(120, 62, "U, I", "v-ster", "middle") + L(236, 68, 278, 68, "v-thin", "k") + T(257, 62, "230 V", "v-ster", "middle") + `<path d="M100 152H121V82H140" class="v-thin" marker-end="url(#m-k)"/>` + T(116, 122, "U, I", "v-ster", "end") + L(180, 92, 180, 126, "v-thin", "k") + T(174, 114, "surplus", "v-ster", "end") + L(236, 152, 278, 152, "v-thin", "k") + T(257, 146, sub("H", "2"), "v-ster", "middle") + `<path d="M300 128V110H214V94" class="v-thin" marker-end="url(#m-k)"/>` + T(260, 105, "U, I", "v-ster", "middle");
    return svg("0 0 372 198", s, "Diagramme de blocs internes : les panneaux et l'éolienne alimentent un ensemble régulateur, batterie et onduleur, qui fournit 230 volts aux appareils ; le surplus va à un électrolyseur, qui produit du dihydrogène ; une pile à hydrogène le retransforme en électricité quand il manque du soleil");
  }
  /* Figure 5 : l'ensoleillement, mois par mois */
  function soleil(P, o) {
    const x0 = 44, y0 = 142, w = 318, h = 110, ym = 7, Y = (v) => y0 - v / ym * h; let s = "";
    for (let v = 0.2; v <= ym + 1e-9; v += 0.2) s += L(x0, Y(v), x0 + w, Y(v), "v-grid"); for (let v = 0; v <= ym; v++) s += L(x0 - 4, Y(v), x0, Y(v), "v-ink") + T(x0 - 7, Y(v) + 4, String(v), "v-sm", "end");
    FORME.forEach((f, i) => { const v = Math.round(P.hm * f * 5) / 5, x = x0 + 6 + i * 26, bas = i === 5; s += `<rect x="${x}" y="${Y(bas ? P.hm : v).toFixed(1)}" width="18" height="${(y0 - Y(bas ? P.hm : v)).toFixed(1)}" style="fill:var(--warn);fill-opacity:${o && bas ? 0.95 : 0.5};stroke:var(--ink);stroke-width:1"/>` + T(x + 9, y0 + 14, MOIS[i], "v-smb", "middle"); });
    s += L(x0, y0, x0 + w + 12, y0, "v-ink", "k") + L(x0, y0, x0, y0 - h - 14, "v-ink", "k") + T(x0 + 8, y0 - h - 12, "heures de plein soleil par jour (h)", "v-cap") + (o ? T(x0 + 6 + 5 * 26 + 9, Y(P.hm) - 6, `${val(P.hm)} h`, "v-smb", "middle") : "") + T(x0 + w + 12, y0 + 28, "mois", "v-cap", "end");
    return svg("0 8 400 168", s, `Nombre d'heures de plein soleil par jour, de janvier à décembre. Le mois le moins ensoleillé est juin, avec ${val(P.hm)} heures`);
  }
  /* Figure 6 : la courbe de puissance de l'éolienne ; o : les trois lectures */
  function puissance(P, o) {
    const mx = pv(P, P.v[2]) * 1.12, ym = Math.ceil(mx / 100) * 100, c = calc(P), pas = ym > 600 ? 200 : 100, a = O.axes({ x0: 50, y0: 158, w: 314, h: 122, xmax: 10, ymax: ym, pasx: 1, pasy: pas, petitx: 0.5, petity: ym > 600 ? 40 : 20, nomx: "vitesse du vent (m/s)", nomy: "puissance électrique (W)" }), X = a.X, Y = a.Y; let s = a.s; const p = [];
    for (let i = 0; i <= 120; i++) { const v = 10 * i / 120, q = v < 2.5 ? 0 : pv(P, v); if (q > ym) break; p.push(`${X(v).toFixed(1)},${Y(q).toFixed(1)}`); }
    s += `<polyline points="${p.join(" ")}" class="v-curve"/>`;
    if (o) P.v.forEach((v, i) => { s += L(X(v), Y(0), X(v), Y(c.lu[i]), "v-t") + L(X(0), Y(c.lu[i]), X(v), Y(c.lu[i]), "v-t") + `<circle cx="${X(v)}" cy="${Y(c.lu[i])}" r="3.500" class="v-pt"/>` + T(X(v) - 6, Y(c.lu[i]) - 5, `${c.lu[i]} W`, "v-smb", "end"); });
    return svg("0 6 400 184", s, `Puissance électrique de l'éolienne selon la vitesse du vent : environ ${c.lu.map((x, i) => `${x} watts à ${P.v[i]} mètres par seconde`).join(", ")}`);
  }
  /* Figure 7 : la chaîne de l'hydrogène ; o.val : les énergies du corrigé */
  function hydrogene(P, o) {
    o = o || {}; const c = calc(P), b = (x, a, t, e) => `<rect x="${x}" y="46" width="80" height="46" rx="4" class="v-body"/>` + T(x + 40, 65, a, "v-smb", "middle") + T(x + 40, 81, t, "v-sm", "middle") + T(x + 40, 110, e, "v-smb", "middle"); let s = "";
    s += L(4, 69, 46, 69, "v-el", "a") + b(48, "électrolyseur", "eau → H₂", sub("η", "1", ` = ${dec(P.e1, 2)}`)) + L(128, 69, 160, 69, "v-t", "c") + b(162, "bouteille", "H₂ comprimé", sub("η", "2", ` = ${dec(P.e2, 2)}`)) + L(242, 69, 274, 69, "v-t", "c") + b(276, "pile", "H₂ → courant", sub("η", "3", ` = ${dec(P.e3, 2)}`)) + L(356, 69, 396, 69, "v-el", "a");
    s += T(4, 38, "jour de soleil", "v-ster") + T(396, 38, "jour gris", "v-ster", "end") + T(143, 57, "H₂", "v-smb", "middle") + T(257, 57, "H₂", "v-smb", "middle");
    s += o.val ? multi(23, 86, [n(c.Ein), "kWh"], "v-smb", "middle", 13) + multi(378, 86, [val(P.Es), "kWh"], "v-smb", "middle", 13) : T(23, 90, sub("E", "e"), "v-lab a s", "middle") + T(376, 90, sub("E", "s"), "v-lab a s", "middle");
    return svg("0 26 400 92", s, `La chaîne de l'hydrogène : le surplus d'électricité alimente un électrolyseur, de rendement ${dec(P.e1, 2)} ; le dihydrogène est comprimé en bouteille, avec un rendement de ${dec(P.e2, 2)} ; une pile, de rendement ${dec(P.e3, 2)}, rend de l'électricité les jours gris`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.Ra * 10 + P.St + P.Es + P.app[3][0] / 100), Q = [];
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "ener-sources", etape: 1, quoi: "besoin d'une journée : somme des puissances multipliées par les durées",
      q: `<p>À l'aide de la figure 4, déterminer l'énergie E<sub>b</sub> dont le dispensaire a besoin chaque jour, en Wh.</p>`,
      rep: `<p>${F(`E<sub>b</sub> = ${P.app.map((x) => `${x[0]} × ${x[1]}`).join(" + ")}`)}</p><p>${F(`E<sub>b</sub> = ${P.app.map((x) => I(x[0] * x[1])).join(" + ")} = ${I(c.Ej)} Wh`)}, soit ${n(c.Ej / 1000)} kWh. Le climatiseur en prend ${n(100 * P.app[3][0] * P.app[3][1] / c.Ej, 2)} % à lui seul.</p>`,
      ind: [{ t: "Énergie de chaque appareil : P × t", p: 0.5, champs: ["Ej"] }, { t: `E_b = ${I(c.Ej)} Wh par jour`, p: 1, champs: ["Ej"] }],
      champs: [nb("Ej", "E<sub>b</sub>", "Wh", c.Ej, { tol: 1 })],
      err: `additionner les puissances sans les durées (${I(P.app.reduce((a, x) => a + x[0], 0))} W, qui n'est pas une énergie) ; oublier un appareil.` });
    Q.push({ n: "A.2", pts: 2, notion: "ener-sources", etape: 2, quoi: "puissance crête Pc = η·S × 1 000 ; énergie d'un panneau au mois le moins ensoleillé",
      q: `<p>Déterminer la puissance crête P<sub>c</sub> d'un panneau, sous 1 000 W/m² (figure 4). Lire sur la figure 5 le nombre d'heures de plein soleil du mois le moins ensoleillé, puis en déduire l'énergie E<sub>p</sub> qu'un panneau fournit par jour ce mois-là.</p>`,
      rep: `<p>${F(`P<sub>c</sub> = η·S × 1 000 = ${d(P.eta, 2)} × ${val(P.S1)} × 1 000 = ${U(c.Pc, "Wc")}`)}.</p><p>Le mois le moins ensoleillé est juin : ${F(`h = ${val(P.hm)} h`)}. On prend ce mois-là, sinon l'électricité manquerait en hiver austral.</p><p>${F(`E<sub>p</sub> = P<sub>c</sub>·h = ${n(c.Pc)} × ${val(P.hm)} = ${I(c.Ep)} Wh`)} par jour.</p>`
        + `<figure>${soleil(P, true).replace("<svg ", '<svg style="max-width:122mm" ')}<figcaption>Le mois à retenir : juin</figcaption></figure>`,
      ind: [{ t: `P_c = η·S × 1 000 = ${n(c.Pc)} Wc`, p: 0.75, champs: ["Pc"] }, { t: `Mois le moins ensoleillé : juin, ${val(P.hm)} h`, p: 0.5, champs: ["h"] }, { t: `E_p = P_c × h = ${I(c.Ep)} Wh`, p: 0.75, champs: ["Ep"] }],
      champs: [nb("Pc", "P<sub>c</sub>", "Wc", c.Pc), nb("h", "Heures de plein soleil retenues", "h", P.hm, { abs: 0.11 }), nb("Ep", "E<sub>p</sub>", "Wh", c.Ep, { tol: 4 })],
      err: `prendre le mois le plus ensoleillé, ou une moyenne ; multiplier par 24 heures (${I(c.Pc * 24)} Wh) ; confondre une puissance en Wc et une énergie en Wh.` });
    Q.push({ n: "A.3", pts: 1.5, notion: "ener-sources", etape: 2, quoi: "remonter les rendements ; nombre de panneaux à l'entier supérieur",
      q: `<p>Le régulateur, la batterie et l'onduleur ont ensemble un rendement de ${d(P.es, 2)}. Déterminer l'énergie E<sub>pr</sub> que les panneaux doivent produire chaque jour, puis le nombre N<sub>p</sub> de panneaux à installer.</p>`,
      rep: `<p>Il faut produire plus que le besoin : ${F(`E<sub>pr</sub> = ${FRAC(I(c.Ej), d(P.es, 2))} = ${I(c.Epr)} Wh`)}.</p><p>${F(`${FRAC(I(c.Epr), I(c.Ep))} = ${n(c.rap)}`)} : on arrondit à l'entier <b>supérieur</b>, <b>${c.np} panneaux</b>.</p>`,
      ind: [{ t: `E_pr = E_b / ${d(P.es, 2)} = ${I(c.Epr)} Wh`, p: 0.75, champs: ["Epr"] }, { t: `N_p = ${c.np} panneaux, à l'entier supérieur`, p: 0.75, champs: ["np"] }],
      champs: [nb("Epr", "E<sub>pr</sub>", "Wh", c.Epr), nb("np", "N<sub>p</sub>", "panneaux", c.np, { abs: 0 })],
      err: `multiplier par le rendement (${I(c.Ej * P.es)} Wh) ; arrondir à l'entier inférieur (${c.np - 1}) : il manquerait de l'énergie en juin.` });
    const o11 = ordre(["satisfaite : les panneaux tiennent sur le toit", "non satisfaite : le toit est trop petit"], c.ok11 ? 0 : 1, graine);
    Q.push({ n: "A.4", pts: 2, notion: "ener-sources", etape: 3, quoi: "vérifier une surface ; puissance installée ; conclusion rédigée",
      q: `<p>Déterminer la surface totale S<sub>t</sub> des panneaux. Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées. Donner aussi la puissance crête P<sub>i</sub> de toute l'installation, en kWc.</p>`,
      rep: `<p>${F(`S<sub>t</sub> = ${c.np} × ${val(P.S1)} = ${U(c.Sp, "m²")}`)}, ${c.ok11 ? "moins" : "plus"} que les ${P.St} m² du toit : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.${c.ok11 ? "" : " Il faut réduire le besoin, ou poser une partie des panneaux au sol."}</p><p>${F(`P<sub>i</sub> = ${c.np} × ${n(c.Pc)} = ${I(c.np * c.Pc)} Wc = ${U(c.np * c.Pc / 1000, "kWc")}`)}.</p>`,
      ind: [{ t: `S_t = ${n(c.Sp)} m²`, p: 0.5, champs: ["Sp"] }, { t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Conclusion rédigée : la surface des panneaux (environ ${n(c.Sp)} m²) comparée à celle du toit (${P.St} m²)`, p: 0.5 }, { t: `P_i = ${n(c.np * c.Pc / 1000)} kWc`, p: 0.5, champs: ["Pi"] }],
      champs: [nb("Sp", "S<sub>t</sub>", "m²", c.Sp), ch("c11", "L'exigence 1.1 est…", o11), nb("Pi", "P<sub>i</sub>", "kWc", c.np * c.Pc / 1000)],
      texte: "Conclusion sur l'exigence 1.1 : cite la surface des panneaux et la surface du toit, puis compare-les.",
      err: `prendre le nombre de panneaux avant l'arrondi ; comparer une puissance à une surface.` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "ener-sources", etape: 1, quoi: "surface balayée S = π·R² ; puissance du vent ½·ρ·S·v³",
      q: `<p>Les pales de l'éolienne mesurent R = ${val(P.Ra)} m. Déterminer la surface S balayée, puis la puissance P<sub>v</sub> du vent qui la traverse à ${P.vv} m/s (ρ = 1,2 kg/m³).</p>`,
      rep: `<p>${F(`S = π·R² = π × ${val(P.Ra)}² = ${U(c.Sv, "m²")}`)}.</p><p>${F(`P<sub>v</sub> = ½·ρ·S·v³ = ½ × 1,2 × ${n(c.Sv)} × ${P.vv}³ = ${I(c.Pv)} W`)}.</p>`,
      ind: [{ t: `S = π·R² = ${n(c.Sv)} m²`, p: 0.5, champs: ["Sv"] }, { t: `P_v = ½·ρ·S·v³ = ${I(c.Pv)} W`, p: 1, champs: ["Pv"] }],
      champs: [nb("Sv", "S", "m²", c.Sv), nb("Pv", "P<sub>v</sub>", "W", c.Pv)],
      err: `prendre le diamètre au lieu du rayon (${n(4 * c.Sv)} m²) ; mettre la vitesse au carré au lieu du cube (${I(c.Pv / P.vv)} W).` });
    Q.push({ n: "B.2", pts: 1.5, notion: "ener-sources", etape: 2, quoi: "puissance électrique : Cp × puissance du vent ; limite de Betz",
      q: `<p>L'éolienne a un coefficient de puissance C<sub>p</sub> = ${d(P.Cp, 2)}. Déterminer la puissance électrique P<sub>e</sub> à ${P.vv} m/s. Un vendeur annonce ${I(Math.round(c.Pv * 0.7 / 10) * 10)} W dans les mêmes conditions : est-ce possible ?</p>`,
      rep: `<p>${F(`P<sub>e</sub> = C<sub>p</sub>·P<sub>v</sub> = ${d(P.Cp, 2)} × ${I(c.Pv)} = ${U(c.Pe, "W")}`)}.</p><p>Aucune éolienne ne prend plus de 59 % de la puissance du vent (limite de Betz) : ici, au plus ${F(`0,59 × ${I(c.Pv)} = ${I(c.Pb)} W`)}. L'annonce du vendeur est <b>impossible</b>.</p>`,
      ind: [{ t: `P_e = Cp × P_v = ${n(c.Pe)} W`, h: `P<sub>e</sub> = C<sub>p</sub> × P<sub>v</sub> = ${n(c.Pe)} W`, p: 1, champs: ["Pe"] }, { t: "Annonce impossible : elle dépasse la limite de Betz (59 %)", p: 0.5, champs: ["betz"] }],
      champs: [nb("Pe", "P<sub>e</sub>", "W", c.Pe), ch("betz", "L'annonce du vendeur est…", ordre(["impossible : elle dépasse la limite de Betz", "possible, avec de meilleures pales", "possible, avec un meilleur alternateur"], 0, graine + 1))],
      err: `croire qu'une éolienne peut prendre toute la puissance du vent : l'air doit garder de la vitesse pour repartir.` });
    Q.push({ n: "B.3", pts: 2, notion: "ener-sources", etape: 2, quoi: "énergie d'une journée : lire la courbe de puissance, multiplier par les durées, additionner",
      q: `<p>Un jour d'alizés, le vent souffle à ${P.v[0]} m/s pendant ${P.t[0]} h, à ${P.v[1]} m/s pendant ${P.t[1]} h et à ${P.v[2]} m/s pendant ${P.t[2]} h. À l'aide de la figure 6, donner la puissance électrique à ${P.v[2]} m/s, puis déterminer l'énergie E<sub>e</sub> produite dans la journée.</p>`,
      rep: `<p>On lit environ ${c.lu[0]} W, ${c.lu[1]} W et ${F(`${c.lu[2]} W`)}.</p><p>${F(`E<sub>e</sub> = ${c.lu.map((x, i) => `${x} × ${P.t[i]}`).join(" + ")} = ${I(c.Ee)} Wh`)}. Les ${P.t[2]} heures de vent fort donnent ${n(100 * c.lu[2] * P.t[2] / c.Ee, 2)} % du total.</p>`
        + `<figure>${puissance(P, true).replace("<svg ", '<svg style="max-width:124mm" ')}<figcaption>Les trois lectures</figcaption></figure>`,
      ind: [{ t: `À ${P.v[2]} m/s : environ ${c.lu[2]} W`, p: 0.5, champs: ["p3"] }, { t: `E_e = somme des P × t = ${I(c.Ee)} Wh environ`, p: 1.5, champs: ["Ee"] }],
      champs: [nb("p3", `Puissance à ${P.v[2]} m/s`, "W", c.lu[2], { abs: Math.max(22, 0.05 * c.lu[2]) }), nb("Ee", "E<sub>e</sub>", "Wh", c.Ee, { tol: 7 })],
      err: `calculer avec la vitesse moyenne du vent (${I(Math.round(pv(P, (P.v[0] * P.t[0] + P.v[1] * P.t[1] + P.v[2] * P.t[2]) / 24) * 24))} Wh) : la puissance suit le cube de la vitesse, la moyenne trompe ; additionner les puissances sans les durées.` });
    const o12 = ordre(["satisfaite : l'éolienne produit assez", "non satisfaite : l'éolienne ne produit pas assez"], c.ok12 ? 0 : 1, graine + 2);
    Q.push({ n: "B.4", pts: 1.5, notion: "ener-sources", etape: 3, quoi: "conclure sur une production ; effet de la vitesse du vent : le cube",
      q: `<p>Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées. Par combien est multipliée la puissance du vent quand sa vitesse double ?</p>`,
      rep: `<p>L'éolienne produit environ ${I(c.Ee)} Wh, ${c.ok12 ? "plus" : "moins"} que les ${I(P.Emin)} Wh demandés : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.${c.ok12 ? "" : " Des pales plus longues, ou un mât plus haut, aideraient."}</p><p>La puissance suit le cube de la vitesse : 2³ = <b>8</b> fois plus.</p>`,
      ind: [{ t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : l'énergie produite (environ ${I(c.Ee)} Wh) comparée à l'énergie exigée (${I(P.Emin)} Wh)`, p: 0.5 }, { t: "Vitesse doublée : puissance multipliée par 8", p: 0.5, champs: ["cube"] }],
      champs: [ch("c12", "L'exigence 1.2 est…", o12), ch("cube", "La puissance du vent est multipliée par…", { options: ["2", "4", "6", "8"], bonne: 3 })],
      texte: "Conclusion sur l'exigence 1.2 : cite l'énergie produite par l'éolienne et l'énergie exigée, puis compare-les.",
      err: `répondre 2 ou 4 : la puissance suit le cube de la vitesse.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "ener-sources", etape: 2, quoi: "rendement d'une chaîne : produit des rendements ; énergie à fournir à l'entrée",
      q: `<p>Pendant les jours gris, la pile à hydrogène doit rendre E<sub>s</sub> = ${val(P.Es)} kWh. Déterminer le rendement η de toute la chaîne (figure 7), puis l'énergie E<sub>e</sub> à fournir à l'électrolyseur les jours de soleil.</p>`,
      rep: `<p>${F(`η = η<sub>1</sub>·η<sub>2</sub>·η<sub>3</sub> = ${d(P.e1, 2)} × ${d(P.e2, 2)} × ${d(P.e3, 2)} = ${n(c.ett)}`)}.</p><p>${F(`E<sub>e</sub> = ${FRAC("E<sub>s</sub>", "η")} = ${FRAC(val(P.Es), n(c.ett))} = ${U(c.Ein, "kWh")}`)} : la chaîne perd ${n(100 * (1 - c.ett), 2)} % de l'énergie.</p>`
        + `<figure>${hydrogene(P, { val: true }).replace("<svg ", '<svg style="max-width:138mm" ')}<figcaption>L'énergie à l'entrée et à la sortie de la chaîne</figcaption></figure>`,
      ind: [{ t: `Rendement de la chaîne : ${n(c.ett)}`, p: 0.75, champs: ["ett"] }, { t: `E_e = E_s / η = ${n(c.Ein)} kWh`, p: 0.75, champs: ["Ein"] }],
      champs: [nb("ett", "η (nombre décimal)", "", c.ett), nb("Ein", "E<sub>e</sub>", "kWh", c.Ein)],
      err: `additionner les rendements (${n(P.e1 + P.e2 + P.e3)}, plus grand que 1 !) ; multiplier par le rendement (${n(P.Es * c.ett)} kWh) : il faut fournir plus que ce que l'on veut récupérer.` });
    Q.push({ n: "C.2", pts: 2, notion: "ener-sources", etape: 2, quoi: "masse de dihydrogène : énergie contenue divisée par le PCI",
      q: `<p>La pile a un rendement de ${d(P.e3, 2)}. Déterminer l'énergie E<sub>H</sub> que le dihydrogène doit contenir pour que la pile rende ${val(P.Es)} kWh, puis la masse m de dihydrogène à stocker (PCI : 33,3 kWh/kg).</p>`,
      rep: `<p>${F(`E<sub>H</sub> = ${FRAC(val(P.Es), d(P.e3, 2))} = ${U(c.EH, "kWh")}`)}.</p><p>${F(`m = ${FRAC("E<sub>H</sub>", "PCI")} = ${FRAC(n(c.EH), "33,3")} = ${U(c.m, "kg")}`)}, soit ${n(c.m * 1000)} g : très léger, mais il faut le comprimer dans une bouteille solide.</p>`,
      ind: [{ t: `E_H = E_s / ${d(P.e3, 2)} = ${n(c.EH)} kWh`, p: 1, champs: ["EH"] }, { t: `m = E_H / 33,3 = ${n(c.m)} kg`, p: 1, champs: ["m"] }],
      champs: [nb("EH", "E<sub>H</sub>", "kWh", c.EH), nb("m", "m", "kg", c.m)],
      err: `oublier le rendement de la pile (${n(P.Es / PCI)} kg) ; multiplier par le PCI au lieu de diviser.` });
    Q.push({ n: "C.3", pts: 1.5, notion: "ener-sources", etape: 3, quoi: "durée de recharge d'un stockage avec le surplus quotidien",
      q: `<p>Un jour de beau temps, les panneaux et l'éolienne laissent un surplus de ${val(P.sur)} kWh. Déterminer le nombre N<sub>j</sub> de jours de beau temps qu'il faut pour fournir à l'électrolyseur l'énergie nécessaire (rendement de la chaîne : figure 7).</p>`,
      rep: `<p>${F(`${FRAC(n(c.Ein), val(P.sur))} = ${n(c.nj)}`)} : il faut <b>${c.nJ} jours</b> de beau temps, à l'entier supérieur.</p>`,
      ind: [{ t: `Énergie à fournir divisée par le surplus : ${n(c.nj)}`, p: 0.75, champs: ["nj"] }, { t: `${c.nJ} jours, à l'entier supérieur`, p: 0.75, champs: ["nj"] }],
      champs: [nb("nj", "N<sub>j</sub>", "jours", c.nJ, { abs: 0 })],
      err: `diviser l'énergie rendue au lieu de l'énergie à fournir (${Math.ceil(P.Es / P.sur)} jours) : la chaîne perd plus de la moitié de l'énergie.` });
    const o13 = ordre(["satisfaite : la bouteille suffit", "non satisfaite : la bouteille est trop petite"], c.ok13 ? 0 : 1, graine + 3);
    Q.push({ n: "C.4", pts: 1.5, notion: "ener-sources", etape: 3, quoi: "conclure sur une masse stockée ; comparer l'hydrogène et une batterie",
      q: `<p>Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées. Une batterie au lithium a un rendement de 0,90 : quel stockage perd le moins d'énergie ?</p>`,
      rep: `<p>Il faut stocker ${U(c.m, "kg")} de dihydrogène, ${c.ok13 ? "moins" : "plus"} que les ${val(P.mmax)} kg de la bouteille : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.</p><p>La <b>batterie</b> perd le moins : pour rendre ${val(P.Es)} kWh, elle en demande ${n(c.Eb)}, contre ${n(c.Ein)} avec l'hydrogène. L'hydrogène garde pourtant un avantage : il se conserve des mois sans se décharger.</p>`,
      ind: [{ t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la masse à stocker (environ ${n(c.m)} kg) comparée à la capacité de la bouteille (${val(P.mmax)} kg)`, p: 0.5 }, { t: "La batterie perd le moins d'énergie", p: 0.5, champs: ["bat"] }],
      champs: [ch("c13", "L'exigence 1.3 est…", o13), ch("bat", "Le stockage qui perd le moins d'énergie", ordre(["la batterie", "l'hydrogène", "les deux perdent autant"], 0, graine + 4))],
      texte: "Conclusion sur l'exigence 1.3 : cite la masse de dihydrogène à stocker et la capacité de la bouteille, puis compare-les.",
      err: `croire que l'hydrogène est une source : c'est un stockage, il faut d'abord de l'électricité pour le produire.` });
    O.finir(Q);

    const DS = {
      n: 14, libelle: "DS 14 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 14", semaine: "Semaine 14", duree: "1 h",
      titre: "Dispensaire d'un atoll sans réseau", theme: "Sources d'énergie",
      notions: ["ener-sources"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – Le dispensaire de l'atoll", 145)
        + `<p>Sur un petit atoll des Tuamotu, le dispensaire soigne une centaine d'habitants. Il n'y a pas de réseau électrique, et le groupe électrogène brûle un gazole apporté par bateau. Pourtant, le réfrigérateur à vaccins ne doit jamais s'arrêter.</p>
<p>La commune veut remplacer le groupe par trois équipements : des panneaux photovoltaïques sur le toit, une petite éolienne, et de l'hydrogène fabriqué avec le surplus des beaux jours, pour les jours gris (figure 1). La figure 2 donne les exigences du projet, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Alimenter", "le dispensaire"], txt: "Fournir l'électricité du dispensaire toute l'année, sans gazole" }, [
          ["Panneaux", "1.1", `Couvrir le besoin d'un jour de juin avec des panneaux posés sur ${P.St}\u00a0m² de toit au plus`],
          ["Éolienne", "1.2", `Produire au moins ${I(P.Emin)}\u00a0Wh un jour d'alizés`],
          ["Jours gris", "1.3", `Stocker l'hydrogène nécessaire dans une bouteille de ${val(P.mmax)}\u00a0kg au plus`],
          ["Vaccins", "1.4", "Garder les vaccins entre 2 et 8\u00a0°C en permanence"],
          ["Cyclone", "1.5", "Pouvoir coucher l'éolienne avant un cyclone"]], "Diagramme des exigences : l'exigence 1, alimenter le dispensaire, est décomposée en panneaux (1.1), éolienne (1.2), jours gris (1.3), vaccins (1.4) et cyclone (1.5)"), "Figure 2 – Diagramme des exigences du projet (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes de l'installation", 138)
        + O.caracteristiques([
          ["Appareils du dispensaire : puissance et durée par jour", NOMS.map((x, i) => [x, `${P.app[i][0]} W – ${P.app[i][1]} h`])],
          ["Panneau photovoltaïque", [["Rendement η", d(P.eta, 2)], ["Surface S d'un panneau", `${val(P.S1)} m²`]]],
          ["Régulateur, batterie et onduleur", [["Rendement de l'ensemble", d(P.es, 2)]]],
          ["Éolienne", [["Longueur R d'une pale", `${val(P.Ra)} m`], ["Coefficient de puissance C<sub>p</sub>", d(P.Cp, 2)]]],
          ["Hydrogène", [["PCI du dihydrogène", "33,3 kWh/kg"], ["Rendements de la chaîne", "figure 7"]]]], "Figure 4 – Caractéristiques de l'installation"),
      parties: [
        { titre: "Partie A · Les panneaux sur le toit",
          objectif: "L'objectif de cette partie est de déterminer le nombre de panneaux, puis de vérifier qu'ils tiennent sur le toit (exigence 1.1).",
          intro: `<p>La figure 5 donne l'ensoleillement de l'atoll, mois par mois : une journée équivaut à un certain nombre d'heures de plein soleil, à 1 000 W/m².</p>` + fig(soleil(P), "Figure 5 – Heures de plein soleil par jour, mois par mois", 132), questions: Q.slice(0, 4) },
        { titre: "Partie B · L'éolienne dans les alizés",
          objectif: "L'objectif de cette partie est de prévoir la production d'une éolienne un jour d'alizés (exigence 1.2).",
          intro: `<p>La figure 6 donne la puissance électrique de l'éolienne selon la vitesse du vent.</p>` + fig(puissance(P), "Figure 6 – Courbe de puissance de l'éolienne", 134), questions: Q.slice(4, 8) },
        { titre: "Partie C · De l'hydrogène pour les jours gris",
          objectif: "L'objectif de cette partie est de déterminer la masse de dihydrogène à stocker (exigence 1.3).",
          intro: `<p>Les jours de beau temps, le surplus d'électricité sert à fabriquer du dihydrogène. Les jours gris, une pile le retransforme en électricité (figure 7).</p>` + fig(hydrogene(P), "Figure 7 – La chaîne de l'hydrogène", 146), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds14", ds: "DS 14", module: "dsb-ds14", titre: "Dispensaire d'un atoll sans réseau", duree_min: 60,
    notions: ["ener-sources"], REF, make, tirage, prep: "ds14",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^A/.test(q.n) ? soleil(P) : /^B/.test(q.n) ? puissance(P) : hydrogene(P)) });
})();
