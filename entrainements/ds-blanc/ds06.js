/* =====================================================================
   DS n° 6 BLANC · « Batterie, moteur, énergie mécanique » : quad électrique d'une plantation d'ananas de Moorea (22 décembre 2026)
   Même format que les DS 02 à 05 blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, stockage (cellules en série et en parallèle, E = U·Q, part utilisable, charge débitée lue sur I(t), nombre de trajets) ;
   partie B, moteur à courant continu (vitesse et couple ramenés au moteur, I = C/k, E = k·Ω, U = E + R·I, bilan de puissance, conclusion) ;
   partie C, énergie mécanique (Ec, variation d'énergie potentielle, théorème de l'énergie cinétique, énergie récupérée, distance d'arrêt).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, ground, cote, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const G = 9.81, UC = 3.2;                                   /* cellule lithium-fer-phosphate : 3,2 V */
  const REF = { ns: 15, np: 2, qc: 50, dod: 80, i1: 45, t1: 9, t2: 14, i3: 20, t3: 6, nt: 8,
    Vk: 12, D: 500, kr: 12, er: 0.9, Fm: 640, km: 0.26, Rm: 0.08, Imax: 60,
    mq: 330, mc: 150, h: 60, Lp: 900, f: 120, Vd: 18, eg: 0.6, Ff: 2200, dmax: 3.5 };

  function calc(P) {
    const Ub = P.ns * UC, Q = P.np * P.qc, E = Ub * Q, Eu = E * P.dod / 100;
    const Q1 = P.i1 * P.t1 / 60, Q3 = P.i3 * P.t3 / 60, Qt = Q1 + Q3, Et = Ub * Qt, N = Eu / Et;
    const v = P.Vk / 3.6, R = P.D / 2000, wr = v / R, wm = P.kr * wr, Nm = wm * 60 / (2 * Math.PI), Cr = P.Fm * R, Cm = Cr / (P.kr * P.er);
    const I = Cm / P.km, Em = P.km * wm, Um = Em + P.Rm * I, Pa = Um * I, PJ = P.Rm * I * I, Pu = Cm * wm, eta = Pu / Pa;
    const m = P.mq + P.mc, vd = P.Vd / 3.6, Ec = 0.5 * m * vd * vd, dEp = m * G * P.h, Wf = -P.f * P.Lp, Wm = -(dEp + Wf), Er = P.eg * -Wm, ErWh = Er / 3600, d = Ec / P.Ff;
    return { Ub, Q, E, Eu, Q1, Q3, Qt, Et, N, v, R, wr, wm, Nm, Cr, Cm, I, Em, Um, Pa, PJ, Pu, eta, m, vd, Ec, dEp, Wf, Wm, Er, ErWh, d,
      ok12: N >= P.nt, ok13: I <= P.Imax, ok14: d <= P.dmax };
  }
  /* valeurs retenues : conclusions nettes, tension du moteur possible avec la batterie, pente et freinage vraisemblables */
  function valide(P, c) {
    return c.E >= 1800 && c.E <= 8000 && c.N >= 4.2 && c.N <= 15 && Math.abs(c.N - Math.round(c.N)) > 0.08 && loin(c.N, P.nt, 0.08) && c.N / P.nt >= 0.65 && c.N / P.nt <= 1.6
      && c.Um <= c.Ub - 0.8 && c.Em / c.Um >= 0.8 && c.Em / c.Um <= 0.95 && c.Um >= 0.72 * c.Ub && loin(c.I, P.Imax, 0.06) && c.I / P.Imax >= 0.65 && c.I / P.Imax <= 1.3 && c.Pu <= 3600 && c.Pu >= 900
      && P.h / P.Lp >= 0.05 && P.h / P.Lp <= 0.1 && -c.Wf <= 0.55 * c.dEp && -c.Wf >= 0.2 * c.dEp && P.Ff <= 0.55 * c.m * G && c.d >= 1.6 && c.d <= 7.5 && loin(c.d, P.dmax, 0.09) && c.d / P.dmax >= 0.6 && c.d / P.dmax <= 1.4;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 12000; i++) {
      const P = { ns: pick([15, 16]), np: pick([2, 3]), qc: pick([20, 25, 30, 40, 50]), dod: pick([70, 80, 80, 90]), i1: pick([35, 38, 40, 42, 45, 48, 52, 55]), t1: pick([6, 8, 9, 10, 12]), t2: pick([10, 12, 14, 15]), i3: pick([12, 15, 18, 20, 22, 25]), t3: pick([4, 5, 6, 8]), nt: pick([5, 6, 7, 8, 9, 10, 12]),
        Vk: pick([9, 10, 12, 14, 15]), D: pick([440, 480, 500, 520, 560]), kr: pick([10, 11, 12, 14, 15]), er: pick([0.86, 0.88, 0.9, 0.92]), Fm: pick([480, 520, 560, 600, 640, 680, 720]), km: pick([0.2, 0.22, 0.24, 0.26, 0.28]), Rm: pick([0.05, 0.06, 0.07, 0.08]), Imax: pick([50, 60, 70, 80]),
        mq: pick([300, 320, 330, 350]), mc: pick([100, 120, 150, 180, 200]), h: pick([30, 40, 45, 50, 60]), Lp: pick([500, 600, 700, 750, 800, 900]), f: pick([90, 100, 120, 140]), Vd: pick([14.4, 15, 18, 20, 21.6]), eg: pick([0.5, 0.55, 0.6, 0.65]), Ff: pick([1600, 1800, 2000, 2200, 2400]), dmax: pick([2.5, 3, 3.5, 4, 5]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const ananas = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -13C-3 -20 -9 -21 -11 -26C-6 -25 -3 -23 -1 -20C-2 -26 -4 -29 -3 -34C1 -30 2 -26 2 -20C4 -23 7 -25 12 -26C10 -21 4 -20 1 -13Z" class="v-body" style="stroke-width:1"/><ellipse cx="0" cy="-5" rx="6.500" ry="8.500" style="fill:var(--warn);fill-opacity:.55;stroke:var(--ink);stroke-width:1"/><path d="M-5 -9L4 1M-6 -4L1 3M0 -13L6 -5M5 -9L-4 1M6 -4L-1 3M0 -13L-6 -5" class="v-hatch" style="stroke-width:.7"/></g>`;
  const plant = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-3 -7 -8 -9 -13 -9M0 0C-2 -9 -6 -13 -9 -16M0 0C0 -9 0 -14 0 -19M0 0C2 -9 6 -13 9 -16M0 0C3 -7 8 -9 13 -9" class="v-thin"/></g>`;
  /* Figure 1 : la piste, le quad et sa caisse d'ananas, le hangar */
  function site() {
    let s = `<path d="M0 96L38 60L64 78L104 30L122 52L138 26L158 60L196 44L236 84L290 66L340 92L400 74V178H0Z" style="fill:var(--ink-3);fill-opacity:.09"/><path d="M0 96L38 60L64 78L104 30L122 52L138 26L158 60L196 44L236 84L290 66L340 92L400 74" class="v-thin" style="stroke:var(--ink-3)"/>`;
    s += `<path d="M0 118L150 150L270 178H400V200H0Z" style="fill:var(--paper-2)"/><path d="M0 118L150 150L270 178H400V200H0Z" style="fill:var(--ink-3);fill-opacity:.14"/>` + L(0, 118, 150, 150, "v-ink") + L(150, 150, 270, 178, "v-ink") + L(270, 178, 400, 178, "v-ink");
    [[14, 118], [40, 124], [66, 129], [92, 135]].forEach(([x, y]) => { s += plant(x, y + 3, 1.05); }); s += ananas(27, 121, 0.8) + ananas(79, 132, 0.8);
    /* quad vu de profil, sur la pente */
    s += `<g transform="translate(196 161) rotate(13)">`
      + `<path d="M-34 -22H30L38 -32H46L40 -14H34" class="v-body"/><path d="M38 -32L31 -46M27 -47L37 -45" class="v-ink"/><rect x="-22" y="-26" width="34" height="6" rx="3" class="v-box"/><rect x="-20" y="-16" width="30" height="9" rx="1.500" class="v-box"/><circle cx="-26" cy="-8" r="12" class="v-wheel"/><circle cx="-26" cy="-8" r="3" class="v-pt"/><circle cx="34" cy="-8" r="12" class="v-wheel"/><circle cx="34" cy="-8" r="3" class="v-pt"/>`
      + `<path d="M-60 -48H-24V-24H-60Z" class="v-box"/><path d="M-60 -40H-24M-60 -32H-24M-48 -48V-24M-36 -48V-24" class="v-hatch"/></g>`;
    s += `<g transform="rotate(13 196 161)">${ananas(143, 118, 0.62)}${ananas(154, 118, 0.62)}${ananas(165, 118, 0.62)}</g>`;
    /* conducteur */
    s += `<g transform="translate(196 161) rotate(13)"><circle cx="0" cy="-66" r="7" class="v-box"/><path d="M-9 -72Q0 -80 10 -71" class="v-ink"/><path d="M0 -59L-6 -30M-2 -50L24 -44M-6 -30L12 -26L14 -12" class="v-ink"/></g>`;
    /* hangar */
    s += `<path d="M318 178V126H388V178" class="v-box"/><path d="M308 130L353 98L398 130Z" class="v-box"/><rect x="338" y="142" width="30" height="36" class="v-body"/>` + ground(300, 398, 178);
    s += T(26, 92, "champ d'ananas", "v-ster") + T(353, 118, "hangar", "v-ster", "middle") + T(236, 104, "quad électrique", "v-ster") + T(110, 175, "piste en terre", "v-ster", "middle");
    return svg("0 14 400 186", s, "Une plantation d'ananas sur une pente de Moorea : un quad électrique chargé d'une caisse d'ananas descend une piste en terre, du champ vers le hangar, avec des montagnes au fond");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="362" height="190" class="v-thin"/>` + `<path d="M4 4 L196 4 L196 16 L188 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Quad électrique", "v-smb");
    s += b(12, 50, "commande", ["Accélérateur et", "calculateur"]) + b(139, 50, "variateur", ["Variateur", "réversible"]) + b(266, 50, "moteur", ["Moteur à", "courant continu"]);
    s += b(12, 130, "bms", ["Surveillance", "des cellules"]) + b(139, 130, "batterie", ["Pack de cellules", "lithium"]) + b(266, 130, "transmission", ["Réducteur et", "roues arrière"]);
    s += L(100, 74, 137, 74, "v-thin", "k") + T(119, 68, "MLI", "v-ster", "middle") + L(227, 74, 264, 74, "v-thin", "k") + T(246, 68, "U, I", "v-ster", "middle");
    s += L(183, 130, 183, 100, "v-thin", "k") + T(189, 118, "U, I", "v-ster") + L(310, 98, 310, 128, "v-thin", "k") + T(316, 116, "C, Ω", "v-ster");
    s += L(139, 154, 102, 154, "v-thin", "k") + T(120, 148, "U, I, θ", "v-ster", "middle") + L(56, 130, 56, 100, "v-thin", "k") + T(62, 118, "alerte", "v-ster");
    s += L(354, 154, 361, 154, "v-thin") + `<rect x="361" y="148" width="10" height="12" class="v-box"/>` + L(371, 154, 377, 154, "v-inf", "d") + `<rect x="378" y="134" width="20" height="40" class="v-box" style="stroke-dasharray:4 3"/><text transform="translate(391 154) rotate(-90)" class="v-ster" text-anchor="middle">piste</text>`;
    return svg("0 0 402 198", s, "Diagramme de blocs internes du quad : le calculateur pilote un variateur réversible, alimenté par le pack de cellules ; le variateur alimente le moteur à courant continu, qui entraîne le réducteur et les roues arrière, en contact avec la piste ; un circuit de surveillance mesure les cellules et alerte le calculateur");
  }
  /* Figure 5 : le pack de cellules */
  function pack(P) {
    const cell = (x, y, lab) => `<rect x="${x}" y="${y}" width="42" height="26" rx="3" class="v-body"/><rect x="${x + 42}" y="${y + 8}" width="4" height="10" class="v-box"/>` + T(x + 21, y + 17, lab, "v-smb", "middle");
    let s = ""; const pas = 50, y0 = 26, xg = 34, xd = 346, bas = y0 + (P.np - 1) * pas + 13;
    for (let k = 0; k < P.np; k++) {
      const y = y0 + k * pas; s += L(xg, y + 13, 56, y + 13, "v-ink") + cell(56, y, "3,2 V") + L(102, y + 13, 116, y + 13, "v-ink") + cell(116, y, "3,2 V") + L(162, y + 13, 184, y + 13, "v-ink") + T(200, y + 17, "…", "v-lab", "middle") + L(216, y + 13, 238, y + 13, "v-ink") + cell(238, y, "3,2 V") + L(284, y + 13, xd, y + 13, "v-ink");
      s += T(316, y + 8, `branche ${k + 1}`, "v-ster", "middle");
    }
    s += L(xg, y0 + 13, xg, bas, "v-ink") + L(xd, y0 + 13, xd, bas, "v-ink");
    const ym = (y0 + 13 + bas) / 2; s += L(xg, ym, 12, ym, "v-ink") + L(xd, ym, 366, ym, "v-ink") + T(8, ym - 6, "−", "v-lab", "middle") + T(370, ym - 6, "+", "v-lab", "middle");
    s += cote(56, 284, bas + 34, "") + T(170, bas + 50, `${P.ns} cellules en série par branche`, "v-smb", "middle") + T(170, 14, `cellule : 3,2 V – ${ent(P.qc)} Ah`, "v-smb", "middle");
    return svg(`0 0 384 ${bas + 58}`, s, `Pack de la batterie : ${P.np} branches en parallèle, chacune de ${P.ns} cellules de 3,2 volts et ${P.qc} ampères-heures en série`);
  }
  /* Figure 6 : courant pendant un trajet ; o.aires : charges du corrigé */
  function it(P, o) {
    o = o || {}; const c = calc(P), T1 = P.t1, T2 = P.t1 + P.t2, T3 = T2 + P.t3, tm = Math.ceil((T3 + 2) / 5) * 5, im = Math.ceil((P.i1 + 15) / 10) * 10;   /* 15 A de marge : les deux lignes « montée à vide » tiennent au-dessus de la courbe */
    const a = O.axes({ x0: 46, y0: 168, w: 318, h: 118, xmax: tm, ymax: im, pasx: 5, pasy: 10, petitx: tm > 40 ? 5 : 1, nomx: "durée (min)", nomy: "courant de la batterie (A)", fx: (x) => ([T1, T2, T3].some((t) => Math.abs(t - x) < 2.2) ? "" : String(x)) }), X = a.X, Y = a.Y; let s = a.s;
    if (o.aires) s += `<rect x="${X(0)}" y="${Y(P.i1)}" width="${X(T1) - X(0)}" height="${Y(0) - Y(P.i1)}" style="fill:var(--coulomb);fill-opacity:.16"/><rect x="${X(T2)}" y="${Y(P.i3)}" width="${X(T3) - X(T2)}" height="${Y(0) - Y(P.i3)}" style="fill:var(--accent);fill-opacity:.16"/>`
      + T((X(0) + X(T1)) / 2, Y(P.i1 / 2) + 4, sub("Q", "1"), "v-smb", "middle") + T((X(T2) + X(T3)) / 2, Y(P.i3 / 2) + 4, sub("Q", "3"), "v-smb", "middle");
    s += `<polyline points="${X(0)},${Y(P.i1)} ${X(T1)},${Y(P.i1)} ${X(T1)},${Y(0)} ${X(T2)},${Y(0)} ${X(T2)},${Y(P.i3)} ${X(T3)},${Y(P.i3)} ${X(T3)},${Y(0)}" class="v-curve"/>`;
    s += T(X(T1) + 6, Y(P.i1) + 4, `${P.i1} A`, "v-smb") + T((X(T2) + X(T3)) / 2, Y(P.i3) - 6, `${P.i3} A`, "v-smb", "middle");
    [T1, T2, T3].forEach((t) => { s += L(X(t), Y(0), X(t), Y(im), "v-dash"); });
    s += multi((X(0) + X(T1)) / 2, Y(im) + 9.5, ["montée", "à vide"], "v-ster", "middle", 11) + multi((X(T1) + X(T2)) / 2, Y(im) + 11, ["chargement,", "puis descente"], "v-ster", "middle", 11) + multi((X(T2) + X(T3)) / 2, Y(im) + 11, ["plat"], "v-ster", "middle", 11);
    s += [T1, T2, T3].map((t) => L(X(t), Y(0), X(t), Y(0) + 5, "v-ink") + T(X(t), Y(0) + 15, String(t), "v-smb", "middle")).join("");
    return svg("0 20 400 190", s, `Courant fourni par la batterie pendant un trajet : ${P.i1} ampères pendant ${P.t1} minutes, zéro pendant ${P.t2} minutes, puis ${P.i3} ampères pendant ${P.t3} minutes`);
  }
  /* Figure 7 : le modèle du moteur et la transmission ; o.val : valeurs du corrigé */
  function moteur(P, o) {
    o = o || {}; const c = calc(P); let s = "";
    s += L(20, 34, 20, 126, "v-ink") + L(20, 34, 62, 34, "v-ink") + `<rect x="62" y="26" width="46" height="16" class="v-box"/>` + T(85, 38, "R", "v-smb", "middle") + L(108, 34, 150, 34, "v-ink") + L(150, 34, 150, 62, "v-ink") + `<circle cx="150" cy="80" r="18" class="v-body"/>` + T(150, 85, "M", "v-lab", "middle") + L(150, 98, 150, 126, "v-ink") + L(20, 126, 150, 126, "v-ink");
    s += L(38, 118, 38, 44, "v-el", "a") + T(44, 86, o.val ? `U = ${n(c.Um)} V` : "U", "v-smb") + L(122, 106, 122, 54, "v-me", "c") + T(116, o.val ? 122 : 86, o.val ? `E = ${n(c.Em)} V` : "E", "v-smb", "end") + L(112, 34, 132, 34, "v-el", "a") + T(126, 24, o.val ? `I = ${n(c.I)} A` : "I", "v-smb", "middle");
    s += L(168, 80, 214, 80, "v-ink") + L(168, 80, 168, 80, "v-ink") + `<path d="M184 66a16 16 0 0 1 10 26" class="v-thin" marker-end="url(#m-k)"/>` + T(191, 58, o.val ? `${n(c.Cm)} N·m` : "C, Ω", "v-smb", "middle");
    s += `<rect x="214" y="58" width="62" height="44" rx="4" class="v-body"/>` + T(245, 76, "réducteur", "v-smb", "middle") + T(245, 92, `1 / ${P.kr}`, "v-smb", "middle") + L(276, 80, 330, 80, "v-ink") + `<circle cx="346" cy="80" r="34" class="v-wheel"/><circle cx="346" cy="80" r="5" class="v-piv"/>` + T(299, 54, o.val ? `${n(c.Cr)} N·m` : "", "v-smb", "middle");
    s += ground(306, 392, 114) + L(346, 114, 386, 114, "v-me", "c") + T(372, 134, `F = ${ent(P.Fm)} N`, "v-smb", "middle") + T(346, 40, `Ø ${ent(P.D)} mm`, "v-smb", "middle") + T(85, 144, "modèle du moteur", "v-ster", "middle") + T(245, 118, `η = ${dec(P.er, 2)}`, "v-smb", "middle");
    return svg("0 12 400 136", s, `À gauche, le modèle électrique du moteur : la tension U alimente la résistance R en série avec la force électromotrice E. À droite, l'arbre du moteur entraîne un réducteur de rapport 1 sur ${P.kr}, puis une roue de ${P.D} millimètres de diamètre qui pousse le quad avec une force de ${P.Fm} newtons`);
  }
  /* Figure 8 : profil de la descente ; o.forces : forces du corrigé */
  function pente(P, o) {
    o = o || {}; const xa = 36, ya = 42, xb = 300, yb = 126; let s = `<path d="M${xa} ${ya}L${xb} ${yb}H390V140H${xa}Z" style="fill:var(--ink-3);fill-opacity:.10"/>` + L(12, ya, xa, ya, "v-ink") + L(xa, ya, xb, yb, "v-ink") + L(xb, yb, 392, yb, "v-ink");
    const al = Math.atan2(yb - ya, xb - xa) * 180 / Math.PI, mx = (xa + xb) / 2, my = (ya + yb) / 2;
    s += `<g transform="translate(${mx} ${my}) rotate(${al.toFixed(1)})"><rect x="-26" y="-26" width="52" height="16" rx="3" class="v-body"/><rect x="-38" y="-38" width="22" height="16" class="v-box"/><circle cx="-18" cy="-8" r="8" class="v-wheel"/><circle cx="18" cy="-8" r="8" class="v-wheel"/>${o.forces ? "" : `<line x1="32" y1="-20" x2="66" y2="-20" class="v-el" marker-end="url(#m-a)"/>`}</g>`;
    if (!o.forces) s += T(mx + 74, my + 2, "v", "v-lab a");
    s += T(xa - 2, ya - 10, "A (champ)", "v-smb", "middle") + T(xb + 34, yb - 10, "B (hangar)", "v-smb", "middle") + `<circle cx="${xa}" cy="${ya}" r="3" class="v-pt"/><circle cx="${xb}" cy="${yb}" r="3" class="v-pt"/>`;
    s += L(24, ya, 24, yb, "v-cote") + L(16, ya, 32, ya, "v-cote") + L(16, yb, 32, yb, "v-cote") + `<path d="M24 ${ya + 8}V${ya + 1}M24 ${yb - 8}V${yb - 1}" class="v-cote" marker-end="url(#m-d)"/>` + T(30, (ya + yb) / 2 + 14, `h = ${ent(P.h)} m`, "v-smb") + (o.forces ? "" : T(mx - 8, my + 40, `piste : AB = ${ent(P.Lp)} m`, "v-smb", "middle"));
    if (o.forces) { const gx = mx + 6, gy = my - 22; s += L(gx, gy, gx, gy + 48, "v-vec", "k") + T(gx + 6, gy + 46, "P", "v-lab s") + L(gx, gy, gx + 14, gy - 44, "v-n", "a") + T(gx + 19, gy - 34, "R", "v-lab a s") + L(mx - 44, my - 28, mx - 84, my - 41, "v-t", "c") + T(mx - 92, my - 50, "freinage du moteur", "v-smb") + L(mx - 24, my - 2, mx - 50, my - 10, "v-me", "c") + T(mx - 56, my + 2, "f", "v-lab c s", "end"); }
    return svg("0 8 400 136", s, `Profil de la piste : du champ, au point A, au hangar, au point B, la piste mesure ${P.Lp} mètres et descend de ${P.h} mètres`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.i1 + P.Fm / 40 + P.mc + P.h), Q = [];
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "ener-stockage", etape: 1, quoi: "pack de cellules : les tensions s'ajoutent en série, les capacités en parallèle",
      q: `<p>Déterminer la tension U<sub>b</sub> et la capacité Q<sub>b</sub> du pack de la batterie (figure 5).</p>`,
      rep: `<p>Dans une branche, les ${P.ns} cellules sont en série : les tensions s'ajoutent. ${F(`U<sub>b</sub> = ${P.ns} × 3,2 = ${U(c.Ub, "V")}`)}.</p><p>Les ${P.np} branches sont en parallèle : les capacités s'ajoutent. ${F(`Q<sub>b</sub> = ${P.np} × ${I(P.qc)} = ${U(c.Q, "Ah")}`)}.</p>`,
      ind: [{ t: `U_b = ${P.ns} × 3,2 = ${n(c.Ub)} V (cellules en série)`, p: 0.75, champs: ["Ub"] }, { t: `Q_b = ${P.np} × ${I(P.qc)} = ${n(c.Q)} Ah (branches en parallèle)`, p: 0.75, champs: ["Qb"] }],
      champs: [nb("Ub", "U<sub>b</sub>", "V", c.Ub), nb("Qb", "Q<sub>b</sub>", "Ah", c.Q)],
      err: `additionner aussi les tensions des branches en parallèle (${n(P.np * c.Ub)} V) ; additionner les capacités des cellules en série (${n(P.ns * P.qc)} Ah).` });
    Q.push({ n: "A.2", pts: 1.5, notion: "ener-stockage", etape: 2, quoi: "énergie d'une batterie : E = U·Q ; part utilisable",
      q: `<p>Déterminer l'énergie E<sub>b</sub> stockée dans la batterie chargée, puis l'énergie utilisable E<sub>u</sub> (figure 4), en Wh.</p>`,
      rep: `<p>${F(`E<sub>b</sub> = U<sub>b</sub>·Q<sub>b</sub> = ${n(c.Ub)} × ${n(c.Q)} = ${U(c.E, "Wh")}`)} : des volts multipliés par des ampères-heures donnent des wattheures.</p><p>On ne vide que ${P.dod} % de la batterie : ${F(`E<sub>u</sub> = ${d(P.dod / 100, 2)} × ${n(c.E, 4)} = ${U(c.Eu, "Wh")}`)}.</p>`,
      ind: [{ t: `E_b = U_b·Q_b = ${n(c.E)} Wh`, p: 0.75, champs: ["Eb"] }, { t: `E_u = ${d(P.dod / 100, 2)} × E_b = ${n(c.Eu)} Wh`, p: 0.75, champs: ["Eu"] }],
      champs: [nb("Eb", "E<sub>b</sub>", "Wh", c.E), nb("Eu", "E<sub>u</sub>", "Wh", c.Eu)],
      err: `diviser par ${d(P.dod / 100, 2)} au lieu de multiplier (${n(c.E / (P.dod / 100))} Wh : plus que l'énergie stockée !) ; oublier la décharge maximale ; confondre Ah et Wh.` });
    Q.push({ n: "A.3", pts: 2, notion: "ener-stockage", etape: 2, quoi: "charge débitée : aire sous la courbe I(t) ; minutes en heures ; énergie d'un trajet",
      q: `<p>À l'aide de la figure 6, déterminer la charge Q<sub>1</sub> débitée pendant la montée, puis la charge Q<sub>3</sub> débitée sur le plat, en Ah. En déduire l'énergie E<sub>t</sub> prise à la batterie pendant un trajet complet.</p>`,
      rep: `<p>La charge est l'aire sous la courbe I(t). Pour des ampères-heures, les durées sont en heures.</p><p>${F(`Q<sub>1</sub> = ${P.i1} × ${FRAC(P.t1, "60")} = ${U(c.Q1, "Ah")}`)} ; ${F(`Q<sub>3</sub> = ${P.i3} × ${FRAC(P.t3, "60")} = ${U(c.Q3, "Ah")}`)}. Moteur coupé, la batterie ne débite rien.</p><p>${F(`E<sub>t</sub> = U<sub>b</sub>·(Q<sub>1</sub> + Q<sub>3</sub>) = ${n(c.Ub)} × ${n(c.Qt)} = ${U(c.Et, "Wh")}`)}.</p>`
        + `<figure>${it(P, { aires: true }).replace("<svg ", '<svg style="max-width:120mm" ')}<figcaption>Les deux aires : les charges débitées par la batterie</figcaption></figure>`,
      ind: [{ t: `Q_1 = I × durée en heures = ${n(c.Q1)} Ah`, p: 0.75, champs: ["Q1"] }, { t: `Q_3 = ${n(c.Q3)} Ah`, p: 0.5, champs: ["Q3"] }, { t: `E_t = U_b·(Q_1 + Q_3) = ${n(c.Et)} Wh`, p: 0.75, champs: ["Et"] }],
      champs: [nb("Q1", "Q<sub>1</sub>", "Ah", c.Q1), nb("Q3", "Q<sub>3</sub>", "Ah", c.Q3), nb("Et", "E<sub>t</sub>", "Wh", c.Et)],
      err: `laisser les durées en minutes (${n(P.i1 * P.t1)}, qui n'est pas en Ah) ; prendre l'instant de fin au lieu de la durée du plat (${P.t1 + P.t2 + P.t3} min au lieu de ${P.t3} min) ; oublier de multiplier par la tension.` });
    const o12 = ordre([`satisfaite : la batterie permet au moins ${P.nt} trajets`, `non satisfaite : la batterie ne permet pas ${P.nt} trajets`, "satisfaite : la batterie permet au moins un trajet"], c.ok12 ? 0 : 1, graine);
    Q.push({ n: "A.4", pts: 1.5, notion: "ener-stockage", etape: 3, quoi: "nombre de trajets possibles avec une charge ; conclure sur une exigence",
      q: `<p>Déterminer le nombre N de trajets complets possibles avec une charge de batterie. Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`N = ${FRAC("E<sub>u</sub>", "E<sub>t</sub>")} = ${FRAC(n(c.Eu, 4), n(c.Et, 4))} = ${n(c.N)}`)} : le quad fait <b>${Math.floor(c.N)} trajets complets</b> (on arrondit à l'entier inférieur, le dernier trajet doit être terminé).</p><p>L'exigence 1.2 demande au moins ${P.nt} trajets : ${Math.floor(c.N)} ${c.ok12 ? "≥" : "&lt;"} ${P.nt}, <b>elle ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.${c.ok12 ? "" : " Il faudrait une branche de cellules de plus en parallèle : même tension, plus de capacité."}</p>`,
      ind: [{ t: `N = E_u / E_t = ${n(c.N)}, soit ${Math.floor(c.N)} trajets complets`, p: 0.5, champs: ["N"] }, { t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : le nombre de trajets possibles (${Math.floor(c.N)}) comparé au nombre exigé (${P.nt})`, p: 0.5 }],
      champs: [nb("N", "Nombre de trajets complets", "", Math.floor(c.N), { tol: 0 }), ch("c12", "L'exigence 1.2 est…", o12)],
      texte: "Conclusion sur l'exigence 1.2 : cite le nombre de trajets possibles et le nombre exigé, puis compare-les.",
      err: `arrondir à l'entier supérieur (${Math.floor(c.N) + 1} : le dernier trajet ne serait pas terminé) ; diviser l'énergie stockée au lieu de l'énergie utilisable (${n(c.E / c.Et)}) ; conclure sans citer de valeurs.` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "ener-moteur", etape: 1, quoi: "vitesse d'une roue : Ω = v / R ; vitesse du moteur à travers le réducteur",
      q: `<p>Dans la montée, le quad roule à ${val(P.Vk)} km/h. Déterminer la vitesse angulaire Ω<sub>r</sub> des roues, puis celle du moteur, Ω<sub>m</sub>, en rad/s (figures 4 et 7).</p>`,
      rep: `<p>${F(`v = ${FRAC(val(P.Vk), "3,6")} = ${U(c.v, "m/s")}`)} et le rayon des roues vaut ${n(c.R)} m : ${F(`Ω<sub>r</sub> = ${FRAC("v", "R")} = ${FRAC(n(c.v), n(c.R))} = ${U(c.wr, "rad/s")}`)}.</p><p>Le réducteur divise la vitesse par ${P.kr} : le moteur tourne ${P.kr} fois plus vite que les roues. ${F(`Ω<sub>m</sub> = ${P.kr} × ${n(c.wr)} = ${U(c.wm, "rad/s")}`)}, soit environ ${n(c.Nm)} tr/min.</p>`,
      ind: [{ t: `Ω_r = v / R = ${n(c.wr)} rad/s (v en m/s, R en m)`, p: 0.75, champs: ["wr"] }, { t: `Ω_m = ${P.kr} × Ω_r = ${n(c.wm)} rad/s`, p: 0.75, champs: ["wm"] }],
      champs: [nb("wr", "Ω<sub>r</sub>", "rad/s", c.wr), nb("wm", "Ω<sub>m</sub>", "rad/s", c.wm)],
      err: `prendre le diamètre au lieu du rayon (${n(c.wr / 2)} rad/s) ; garder des km/h (${n(P.Vk / c.R)}) ; diviser par ${P.kr} au lieu de multiplier : le moteur tourne plus vite que les roues.` });
    Q.push({ n: "B.2", pts: 1.5, notion: "ener-moteur", etape: 2, quoi: "couple sur les roues : C = F·R ; couple du moteur à travers un réducteur de rendement η",
      q: `<p>Dans cette montée, les roues doivent pousser le quad avec une force F = ${I(P.Fm)} N. Déterminer le couple C<sub>r</sub> à fournir aux roues, puis le couple C<sub>m</sub> que le moteur doit fournir.</p>`,
      rep: `<p>${F(`C<sub>r</sub> = F·R = ${I(P.Fm)} × ${n(c.R)} = ${U(c.Cr, "N·m")}`)}.</p><p>Le réducteur multiplie le couple par ${P.kr}, mais il en perd un peu (rendement ${d(P.er, 2)}) : ${F(`C<sub>m</sub> = ${FRAC("C<sub>r</sub>", `${P.kr} × ${d(P.er, 2)}`)} = ${FRAC(n(c.Cr), n(P.kr * P.er))} = ${U(c.Cm, "N·m")}`)}.</p>`,
      ind: [{ t: `C_r = F·R = ${n(c.Cr)} N·m`, p: 0.5, champs: ["Cr"] }, { t: `C_m = C_r / (${P.kr} × ${d(P.er, 2)}) = ${n(c.Cm)} N·m`, p: 1, champs: ["Cm"] }],
      champs: [nb("Cr", "C<sub>r</sub>", "N·m", c.Cr), nb("Cm", "C<sub>m</sub>", "N·m", c.Cm)],
      err: `oublier le rendement (${n(c.Cr / P.kr)} N·m) ; multiplier par le rendement (${n(c.Cr / P.kr * P.er)} N·m) : le moteur doit fournir plus, pas moins ; multiplier par ${P.kr} au lieu de diviser.` });
    Q.push({ n: "B.3", pts: 2, notion: "ener-moteur", etape: 2, quoi: "modèle du moteur à courant continu : I = C / k, E = k·Ω, U = E + R·I",
      q: `<p>À l'aide du modèle du moteur (figure 7) et de ses caractéristiques (figure 4), déterminer l'intensité I du courant, la force électromotrice E, puis la tension U aux bornes du moteur.</p>`,
      rep: `<p>Le couple fixe le courant : ${F(`I = ${FRAC("C<sub>m</sub>", "k")} = ${FRAC(n(c.Cm), d(P.km, 2))} = ${U(c.I, "A")}`)}.</p><p>La vitesse fixe la force électromotrice : ${F(`E = k·Ω<sub>m</sub> = ${d(P.km, 2)} × ${n(c.wm)} = ${U(c.Em, "V")}`)}.</p><p>${F(`U = E + R·I = ${n(c.Em)} + ${d(P.Rm, 2)} × ${n(c.I)} = ${U(c.Um, "V")}`)}. C'est moins que les ${n(c.Ub)} V de la batterie : le variateur peut fournir cette tension.</p>`
        + `<figure>${moteur(P, { val: true }).replace("<svg ", '<svg style="max-width:130mm" ')}<figcaption>Le moteur dans la montée : tension, courant et couples</figcaption></figure>`,
      ind: [{ t: `I = C_m / k = ${n(c.I)} A`, p: 0.75, champs: ["I"] }, { t: `E = k·Ω_m = ${n(c.Em)} V`, p: 0.5, champs: ["E"] }, { t: `U = E + R·I = ${n(c.Um)} V`, p: 0.75, champs: ["U"] }],
      champs: [nb("I", "I", "A", c.I), nb("E", "E", "V", c.Em), nb("U", "U", "V", c.Um)],
      err: `calculer E avec des tr/min (${n(P.km * c.Nm)} V) ; oublier la chute de tension R·I ; soustraire R·I au lieu de l'ajouter (${n(c.Em - P.Rm * c.I)} V) : quand le moteur entraîne, U est plus grande que E.` });
    const o13 = ordre([`satisfaite : le courant reste sous la limite du variateur`, `non satisfaite : le courant dépasse la limite du variateur`, "satisfaite : la tension du moteur est plus petite que celle de la batterie"], c.ok13 ? 0 : 1, graine + 1);
    Q.push({ n: "B.4", pts: 2, notion: "ener-moteur", etape: 3, quoi: "bilan de puissance d'un moteur, rendement ; conclure sur le courant maximal",
      q: `<p>Déterminer la puissance électrique P<sub>a</sub> absorbée par le moteur, la puissance P<sub>J</sub> perdue par effet Joule, puis le rendement η<sub>m</sub> du moteur (les autres pertes sont négligées). Conclure enfin vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`P<sub>a</sub> = U·I = ${n(c.Um)} × ${n(c.I)} = ${U(c.Pa, "W")}`)} ; ${F(`P<sub>J</sub> = R·I² = ${d(P.Rm, 2)} × ${n(c.I)}² = ${U(c.PJ, "W")}`)}.</p><p>${F(`η<sub>m</sub> = ${FRAC("P<sub>a</sub> − P<sub>J</sub>", "P<sub>a</sub>")} = ${n(c.eta)}`)}, soit ${n(100 * c.eta)} %. (Autre calcul : la puissance utile vaut C<sub>m</sub>·Ω<sub>m</sub> = ${n(c.Pu)} W.)</p><p>Le moteur demande ${U(c.I, "A")}, ${c.ok13 ? "moins" : "plus"} que les ${P.Imax} A que le variateur peut fournir : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.${c.ok13 ? "" : " Il faudrait monter moins chargé, ou un réducteur qui divise davantage la vitesse : le couple du moteur, donc le courant, diminuerait."}</p>`,
      ind: [{ t: `P_a = U·I = ${n(c.Pa)} W`, p: 0.5, champs: ["Pa"] }, { t: `P_J = R·I² = ${n(c.PJ)} W`, p: 0.25, champs: ["PJ"] }, { t: `η_m = ${n(c.eta)} (${n(100 * c.eta)} %)`, p: 0.25, champs: ["eta"] }, { t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : le courant du moteur (environ ${n(c.I)} A) comparé au courant maximal (${P.Imax} A)`, p: 0.5 }],
      champs: [nb("Pa", "P<sub>a</sub>", "W", c.Pa), nb("PJ", "P<sub>J</sub>", "W", c.PJ, { tol: 4 }), nb("eta", "η<sub>m</sub> (nombre décimal)", "", c.eta), ch("c13", "L'exigence 1.3 est…", o13)],
      texte: "Conclusion sur l'exigence 1.3 : cite le courant demandé par le moteur et le courant maximal du variateur, puis compare-les.",
      err: `oublier le carré dans R·I² (${n(P.Rm * c.I)} W) ; calculer P<sub>a</sub> avec E au lieu de U ; comparer une puissance à un courant ; conclure sans citer les deux courants.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "phy-energie-meca", etape: 1, quoi: "énergie cinétique ½·m·v² ; variation d'énergie potentielle m·g·h",
      q: `<p>Le quad chargé descend à la vitesse constante de ${val(P.Vd)} km/h. Déterminer son énergie cinétique E<sub>c</sub>, en joules, puis l'énergie potentielle ΔE<sub>p</sub> qu'il perd entre A et B, en kilojoules (figures 4 et 8, g = 9,81 N/kg).</p>`,
      rep: `<p>Masse totale : ${I(P.mq)} + ${I(P.mc)} = ${I(c.m)} kg. Vitesse : ${F(`v = ${FRAC(val(P.Vd), "3,6")} = ${U(c.vd, "m/s")}`)}.</p><p>${F(`E<sub>c</sub> = ½·m·v² = ½ × ${I(c.m)} × ${n(c.vd)}² = ${U(c.Ec, "J")}`)}.</p><p>${F(`ΔE<sub>p</sub> = m·g·h = ${I(c.m)} × 9,81 × ${I(P.h)} = ${n(c.dEp / 1000)}·10<sup>3</sup> J = ${U(c.dEp / 1000, "kJ")}`)} : bien plus que l'énergie cinétique.</p>`,
      ind: [{ t: `E_c = ½·m·v² = ${n(c.Ec)} J (v en m/s, masse totale)`, p: 0.75, champs: ["Ec"] }, { t: `ΔE_p = m·g·h = ${n(c.dEp / 1000)} kJ`, p: 0.75, champs: ["Ep"] }],
      champs: [nb("Ec", "E<sub>c</sub>", "J", c.Ec), nb("Ep", "ΔE<sub>p</sub>", "kJ", c.dEp / 1000)],
      err: `garder des km/h (${n(0.5 * c.m * P.Vd * P.Vd)} J) ; oublier le ½ ou le carré ; oublier la masse des ananas ; prendre la longueur de la piste au lieu de la hauteur h (${n(c.m * G * P.Lp / 1000)} kJ).` });
    Q.push({ n: "C.2", pts: 2, notion: "phy-energie-meca", etape: 2, quoi: "théorème de l'énergie cinétique à vitesse constante : la somme des travaux est nulle",
      q: `<p>Pendant la descente, l'air et la terre freinent le quad avec une force f = ${I(P.f)} N, constante et opposée au mouvement. Le moteur le retient aussi. Donner la variation ΔE<sub>c</sub> de l'énergie cinétique entre A et B, le travail W<sub>f</sub> de la force f, puis appliquer le théorème de l'énergie cinétique pour déterminer le travail W<sub>m</sub> de freinage du moteur. Donner les travaux <b>avec leur signe</b>, en kilojoules.</p>`,
      rep: `<p>La vitesse est constante : <b>ΔE<sub>c</sub> = 0</b>.</p><p>f est opposée au mouvement, son travail est négatif : ${F(`W<sub>f</sub> = −f·AB = −${I(P.f)} × ${I(P.Lp)} = ${n(c.Wf / 1000)}·10<sup>3</sup> J = ${U(c.Wf / 1000, "kJ")}`)}.</p><p>Le poids est moteur dans la descente : W<sub>P</sub> = +m·g·h = ${n(c.dEp / 1000)} kJ. L'action du sol, perpendiculaire au mouvement, ne travaille pas.</p><p>${F(`ΔE<sub>c</sub> = W<sub>P</sub> + W<sub>f</sub> + W<sub>m</sub> = 0`)}, donc ${F(`W<sub>m</sub> = −W<sub>P</sub> − W<sub>f</sub> = −${n(c.dEp / 1000)} + ${n(-c.Wf / 1000)} = ${U(c.Wm / 1000, "kJ")}`)}. Il est négatif : le moteur retient le quad.</p>`
        + `<figure>${pente(P, { forces: true }).replace("<svg ", '<svg style="max-width:125mm" ')}<figcaption>Les actions sur le quad pendant la descente</figcaption></figure>`,
      ind: [{ t: "ΔE_c = 0, puisque la vitesse est constante", p: 0.5, champs: ["dEc"] }, { t: `W_f = −f·AB = ${n(c.Wf / 1000)} kJ, avec son signe`, p: 0.5, champs: ["Wf"] }, { t: `Théorème de l'énergie cinétique : W_m = ${n(c.Wm / 1000)} kJ`, p: 1, champs: ["Wm"] }],
      champs: [nb("dEc", "ΔE<sub>c</sub>", "kJ", 0, { abs: 0.001 }), nb("Wf", "W<sub>f</sub>", "kJ", c.Wf / 1000), nb("Wm", "W<sub>m</sub>", "kJ", c.Wm / 1000)],
      err: `oublier le signe moins du travail d'une force qui freine ; prendre ΔE<sub>c</sub> = E<sub>c</sub>, alors que la vitesse ne change pas ; oublier le travail de f (${n(-c.dEp / 1000)} kJ) ; multiplier f par la hauteur h au lieu de la longueur AB.` });
    Q.push({ n: "C.3", pts: 1, notion: "phy-energie-meca", etape: 2, quoi: "énergie récupérée au freinage ; joules en wattheures",
      q: `<p>Pendant ce freinage, le moteur fonctionne en génératrice et recharge la batterie. ${n(100 * P.eg, 2)} % de l'énergie de freinage y retourne. Déterminer l'énergie récupérée E<sub>r</sub>, en kilojoules, puis en Wh.</p>`,
      rep: `<p>${F(`E<sub>r</sub> = ${d(P.eg, 2)} × ${n(-c.Wm / 1000)} = ${U(c.Er / 1000, "kJ")}`)}.</p><p>1 Wh = 3 600 J : ${F(`E<sub>r</sub> = ${FRAC(`${n(c.Er / 1000)}·10<sup>3</sup>`, "3 600")} = ${U(c.ErWh, "Wh")}`)}. C'est ${n(100 * c.ErWh / c.Et, 2)} % de l'énergie d'un trajet : un petit gain, mais les freins s'usent moins.</p>`,
      ind: [{ t: `E_r = ${d(P.eg, 2)} × ${n(-c.Wm / 1000)} = ${n(c.Er / 1000)} kJ`, p: 0.5, champs: ["Er"] }, { t: `E_r = ${n(c.ErWh)} Wh (on divise les joules par 3 600)`, p: 0.5, champs: ["ErWh"] }],
      champs: [nb("Er", "E<sub>r</sub>", "kJ", c.Er / 1000), nb("ErWh", "E<sub>r</sub>", "Wh", c.ErWh)],
      err: `multiplier par 3 600 au lieu de diviser ; oublier que l'énergie est en kilojoules (${n(c.ErWh / 1000)} Wh) ; diviser par ${d(P.eg, 2)} : on récupère moins que l'énergie de freinage, jamais plus.` });
    const o14 = ordre(["satisfaite : le quad s'arrête avant la distance maximale", "non satisfaite : le quad dépasse la distance maximale"], c.ok14 ? 0 : 1, graine + 2);
    Q.push({ n: "C.4", pts: 2, notion: "phy-energie-meca", etape: 3, quoi: "distance d'arrêt par le théorème de l'énergie cinétique ; conclusion rédigée",
      q: `<p>Arrivé sur le plat devant le hangar, à ${val(P.Vd)} km/h, le conducteur freine d'urgence. Les freins et le sol exercent une force constante de ${I(P.Ff)} N, opposée au mouvement ; les autres forces sont négligées. Déterminer la distance d'arrêt d, puis conclure vis-à-vis de l'exigence 1.4 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>Sur le plat, seule la force de freinage travaille : ${F(`0 − E<sub>c</sub> = −F<sub>f</sub>·d`)}, donc ${F(`d = ${FRAC("E<sub>c</sub>", "F<sub>f</sub>")} = ${FRAC(n(c.Ec, 4), I(P.Ff))} = ${U(c.d, "m")}`)}.</p><p>Le quad s'arrête en ${U(c.d, "m")}, ${c.ok14 ? "moins" : "plus"} que les ${val(P.dmax)} m exigés : <b>l'exigence 1.4 ${c.ok14 ? "est" : "n'est pas"} satisfaite</b>.${c.ok14 ? " Attention : à vitesse double, la distance serait quatre fois plus grande." : ` Il faudrait rouler moins vite : la distance dépend du carré de la vitesse.`}</p>`,
      ind: [{ t: `Théorème de l'énergie cinétique : −E_c = −F·d`, p: 0.5, champs: ["d"] }, { t: `d = E_c / F = ${n(c.d)} m`, p: 0.5, champs: ["d"] }, { t: `Exigence 1.4 ${c.ok14 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c14"] }, { t: `Conclusion rédigée : la distance d'arrêt (environ ${n(c.d)} m) comparée à la distance exigée (${val(P.dmax)} m)`, p: 0.5 }],
      champs: [nb("d", "d", "m", c.d), ch("c14", "L'exigence 1.4 est…", o14)],
      texte: "Conclusion sur l'exigence 1.4 : cite la distance d'arrêt et la distance exigée, puis compare-les.",
      err: `garder des km/h dans l'énergie cinétique (${n(0.5 * c.m * P.Vd * P.Vd / P.Ff)} m) ; oublier le carré de la vitesse ; conclure sans citer les deux distances.` });
    O.finir(Q);

    const DS = {
      n: 6, libelle: "DS 06 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 06", semaine: "Semaine 7", duree: "1 h",
      titre: "Quad électrique d'une plantation d'ananas", theme: "Batterie, moteur et énergie mécanique",
      notions: ["ener-stockage", "ener-moteur", "phy-energie-meca"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – Le quad électrique, entre le champ d'ananas et le hangar", 145)
        + `<p>Sur les pentes de Moorea, une exploitation cultive l'ananas. La récolte descend au hangar par une piste en terre. L'agriculteur a remplacé son quad à essence par un quad électrique : moins de bruit, et plus de carburant à faire venir de Papeete.</p>
<p>Le quad monte à vide jusqu'au champ, on y charge les ananas dans une caisse, puis il redescend au hangar (figure 1). Il sert aussi à monter les sacs d'engrais. Une batterie au lithium alimente un moteur à courant continu à travers un variateur. Pendant les descentes, ce moteur retient le quad et recharge un peu la batterie. La figure 2 donne les exigences du quad, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Transporter", "la récolte"], txt: "Descendre les ananas du champ au hangar, sans essence" }, [
          ["Charge utile", "1.1", `Transporter ${P.mc}\u00a0kg d'ananas dans la caisse arrière`],
          ["Autonomie", "1.2", `Faire au moins ${P.nt} trajets complets avec une charge de batterie`],
          ["Montée chargée", "1.3", `Monter la piste à ${val(P.Vk)}\u00a0km/h avec l'engrais, sans dépasser ${P.Imax}\u00a0A dans le moteur (limite du variateur)`],
          ["Arrêt d'urgence", "1.4", `Chargé, s'arrêter en moins de ${val(P.dmax)}\u00a0m sur le plat, à ${val(P.Vd)}\u00a0km/h, sur terre humide`],
          ["Bruit", "1.5", "Ne pas dépasser 60\u00a0dB à 5\u00a0m, pour ne pas gêner les voisins"]], "Diagramme des exigences : l'exigence 1, transporter la récolte, est décomposée en charge utile (1.1), autonomie (1.2), montée chargée (1.3), arrêt d'urgence (1.4) et bruit (1.5)"), "Figure 2 – Diagramme des exigences du quad (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes du quad", 140)
        + O.caracteristiques([
          ["Batterie", [["Cellule lithium-fer-phosphate", `3,2 V – ${I(P.qc)} Ah`], ["Assemblage des cellules", "figure 5"], ["Énergie utilisable (décharge maximale)", `${P.dod} % de l'énergie stockée`]]],
          ["Moteur à courant continu", [["Constante k (couple et force électromotrice)", `${d(P.km, 2)} V·s/rad`], ["Résistance R", `${d(P.Rm, 2)} Ω`]]],
          ["Réducteur", [["Rapport de réduction", `1/${P.kr}`], ["Rendement", d(P.er, 2)]]],
          ["Roues arrière", [["Diamètre", `${I(P.D)} mm`]]],
          ["Masses", [["Quad et conducteur", `${I(P.mq)} kg`], ["Ananas (caisse pleine)", `${I(P.mc)} kg`]]]], "Figure 4 – Caractéristiques du quad"),
      parties: [
        { titre: "Partie A · Une journée de récolte sur une charge",
          objectif: "L'objectif de cette partie est de vérifier que la batterie permet assez de trajets dans la journée (exigence 1.2).",
          intro: `<p>La figure 5 montre l'assemblage des cellules de la batterie. La figure 6 donne le courant fourni par la batterie pendant un trajet complet : montée à vide, chargement et descente, puis retour sur le plat jusqu'au hangar. L'énergie récupérée dans la descente n'est pas comptée ici.</p>`
            + fig(pack(P), "Figure 5 – Assemblage des cellules de la batterie", 125) + fig(it(P), "Figure 6 – Courant fourni par la batterie pendant un trajet", 130), questions: Q.slice(0, 4) },
        { titre: "Partie B · Le moteur dans la montée chargée",
          objectif: "L'objectif de cette partie est de vérifier que le moteur et son variateur peuvent monter les sacs d'engrais (exigence 1.3).",
          intro: `<p>La figure 7 donne le modèle du moteur et la transmission jusqu'aux roues. Le moteur est décrit par U = E + R·I, E = k·Ω<sub>m</sub> et C<sub>m</sub> = k·I ; k a la même valeur en V·s/rad et en N·m/A.</p>` + fig(moteur(P), "Figure 7 – Modèle du moteur et transmission dans la montée", 140), questions: Q.slice(4, 8) },
        { titre: "Partie C · La descente et l'arrêt",
          objectif: "L'objectif de cette partie est d'étudier l'énergie en jeu dans la descente, puis de vérifier la distance d'arrêt (exigence 1.4).",
          intro: `<p>Le quad, chargé d'ananas, descend du point A (champ) au point B (hangar) à vitesse constante (figure 8).</p>` + fig(pente(P), "Figure 8 – Profil de la piste (sans échelle)", 130), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds06", ds: "DS 06", module: "dsb-ds06", titre: "Quad électrique d'une plantation d'ananas", duree_min: 60,
    notions: ["ener-stockage", "ener-moteur", "phy-energie-meca"], REF, make, tirage, prep: "ds06",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^A.[12]/.test(q.n) ? pack(P) : /^A/.test(q.n) ? it(P) : /^B/.test(q.n) ? moteur(P) : pente(P)) });
})();
