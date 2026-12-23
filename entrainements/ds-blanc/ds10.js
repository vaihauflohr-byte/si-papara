/* =====================================================================
   DS n° 10 BLANC · « Systèmes asservis » : une râpe à coco à vitesse régulée (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, performances (valeur finale, premier pic, erreur statique, dépassement, temps de réponse à 5 %, trois exigences) ;
   partie B, schéma-bloc (gains en série, boucle fermée, écart, effet d'une perturbation, gain minimal du correcteur) ;
   partie C, correcteur (programme P et I, rôle des actions, choix d'un réglage parmi trois, saturation de la commande).
   Les courbes sont calculées : réponse d'un deuxième ordre, tau5(D) donne la durée réduite du temps de réponse pour un dépassement D.
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, ground, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const UM = 24;                                              /* tension maximale du hacheur : 24 V */
  const REF = { Nc: 1500, sf: 1380, sm: 1700, t5: 1.1, emax: 5, Dmax: 20, tmax: 1.5,
    Kc: 0.002, K1: 15, K2: 4, K3: 75, dN: 400,
    Kp: 0.02, Ki: 0.08, e1: 60, S0: 230, Ui: 20, Kp4: 0.02, bon: 3, r1: [9, 8, 0.9, 19], r2: [0, 28, 1.3, 21], r3: [0, 12, 0.8, 23] };

  /* réponse d'un deuxième ordre de pulsation 1, premier dépassement D : 1 − e^(−z·t)·(cos + …) */
  const amort = (D) => { const l = Math.log(D); return -l / Math.sqrt(Math.PI * Math.PI + l * l); };
  const rep = (D, x) => { const z = amort(D), w = Math.sqrt(1 - z * z); return 1 - Math.exp(-z * x) * (Math.cos(w * x) + (z / w) * Math.sin(w * x)); };
  const memo = {};
  function tau5(D) { const k = D.toFixed(4); if (memo[k]) return memo[k]; let x = 60; while (x > 0 && Math.abs(rep(D, x) - 1) <= 0.05) x -= 0.004; return (memo[k] = x); }
  const s = (t, sf, D, t5) => (t <= 0 ? 0 : sf * rep(D, t * tau5(D) / t5));

  function calc(P) {
    const eps = (P.Nc - P.sf) / P.Nc * 100, D = P.sm / P.sf - 1, b1 = 0.95 * P.sf, b2 = 1.05 * P.sf;
    const Uc = P.Kc * P.Nc, H = P.K1 * P.K2 * P.K3, B = H * P.Kc, N = H / (1 + B) * Uc, ec = Uc / (1 + B), errB = 100 / (1 + B), dNf = P.dN / (1 + B), K1m = (100 / P.emax - 1) / (P.K2 * P.K3 * P.Kc);
    const S1 = P.S0 + P.e1 * 0.01, u1 = P.Kp * P.e1 + P.Ki * S1, Sinf = P.Ui / P.Ki, u0 = P.Kp4 * P.Nc, Kpm = UM / P.Nc;
    const R = [P.r1, P.r2, P.r3].map((r) => ({ eps: r[0], D: r[1], t: r[2], U: r[3], oe: r[0] <= P.emax, od: r[1] <= P.Dmax, ot: r[2] <= P.tmax, ou: r[3] <= UM }));
    return { eps, D, Dp: 100 * D, b1, b2, Uc, H, B, N, ec, errB, dNf, K1m, S1, u1, Sinf, u0, Kpm, R, okE: eps <= P.emax, okD: 100 * D <= P.Dmax, okT: P.t5 <= P.tmax, okB: errB <= P.emax, okU: u0 <= UM };
  }
  /* valeurs retenues : lecture nette sur la courbe (aucun pic au ras de la bande), conclusions nettes, un seul bon réglage */
  function valide(P, c) {
    const net = [1, 2, 3, 4].every((k) => Math.abs(Math.pow(c.D, k) - 0.05) >= 0.0085);
    return net && c.D >= 0.08 && c.D <= 0.33 && loin(c.eps, P.emax, 0.15) && c.eps / P.emax <= 3 && loin(c.Dp, P.Dmax, 0.1) && c.Dp / P.Dmax >= 0.45 && c.Dp / P.Dmax <= 2 && loin(P.t5, P.tmax, 0.12) && P.t5 / P.tmax >= 0.45 && P.t5 / P.tmax <= 1.8
      && c.B >= 6 && c.B <= 45 && loin(c.errB, P.emax, 0.1) && c.errB / P.emax >= 0.4 && c.errB / P.emax <= 3 && c.N / P.K3 <= UM - 1 && c.u1 <= UM - 1.5 && c.u1 >= 8 && loin(c.u0, UM, 0.08) && c.u0 / UM >= 0.4 && c.u0 / UM <= 1.9
      && c.R.filter((r) => r.oe && r.od && r.ot && r.ou).length === 1 && c.R[P.bon - 1].oe && c.R[P.bon - 1].od && c.R[P.bon - 1].ot && c.R[P.bon - 1].ou;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)], ar = (x, p) => Math.round(x / p) * p;
    for (let i = 0; i < 12000; i++) {
      const Nc = pick([1000, 1200, 1500, 1600, 2000]), sf = ar(Nc * pick([0.9, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98]), 20), sm = ar(sf * (1 + pick([0.1, 0.12, 0.15, 0.18, 0.25, 0.28, 0.3])), 20);
      const emax = pick([3, 5, 8]), Dmax = pick([10, 15, 20, 25]), tmax = pick([0.8, 1, 1.2, 1.5, 2]), bon = pick([2, 3]);
      const moins = (m, a) => Math.round(m * pick(a)), T2 = (m) => +(m * pick([0.6, 0.7, 0.8])).toFixed(2);
      const r1 = [pick([6, 7, 9, 11, 12, 14]), moins(Dmax, [0.3, 0.45, 0.6]), T2(tmax), pick([15, 17, 18, 19, 20])];
      const r2 = bon === 2 ? [0, moins(Dmax, [0.6, 0.7, 0.8]), T2(tmax), pick([18, 19, 20, 21])] : [0, Math.round(Dmax * pick([1.3, 1.45, 1.6])), T2(tmax), pick([20, 21, 22])];
      const r3 = bon === 3 ? [0, moins(Dmax, [0.4, 0.5, 0.6]), T2(tmax), pick([20, 21, 22])] : [0, moins(Dmax, [0.3, 0.4]), +(tmax * 0.5).toFixed(2), pick([27, 29, 31, 34])];
      const P = { Nc, sf, sm, t5: pick([0.5, 0.6, 0.7, 0.8, 0.9, 1.1, 1.2, 1.4, 1.6, 1.8, 2.1]), emax, Dmax, tmax,
        Kc: pick([0.002, 0.0025, 0.003, 0.004]), K1: pick([5, 8, 10, 12, 15, 20, 25, 30]), K2: pick([2.4, 3, 4, 4.8, 6]), K3: pick([60, 70, 75, 80, 90, 100]), dN: pick([200, 250, 300, 400, 500]),
        Kp: pick([0.01, 0.015, 0.02, 0.025]), Ki: pick([0.04, 0.05, 0.06, 0.08, 0.1]), e1: pick([20, 40, 50, 60, 80]), S0: pick([140, 160, 180, 200, 230, 250, 280, 320, 360]), Ui: pick([14, 15, 16, 18, 20, 21]), Kp4: pick([0.008, 0.01, 0.012, 0.015, 0.02, 0.025, 0.03]), bon, r1, r2, r3 };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF, { r1: REF.r1.slice(), r2: REF.r2.slice(), r3: REF.r3.slice() });
  }

  /* ---------- figures ---------- */
  const noix = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle r="14" style="fill:var(--warn);fill-opacity:.55;stroke:var(--ink);stroke-width:1.4"/><path d="M-12 -7Q0 -2 12 -7M-14 1Q0 6 14 1M-11 9Q0 13 11 9" class="v-hatch" style="fill:none"/><circle cx="-3" cy="-9" r="1.600" class="v-pt"/><circle cx="3" cy="-9" r="1.600" class="v-pt"/><circle cx="0" cy="-5" r="1.600" class="v-pt"/></g>`;
  /* Figure 1 : la râpe à coco */
  function site(P) {
    let s = `<path d="M8 168H392" class="v-ink" style="stroke-width:3"/><path d="M18 168V196M384 168V196" class="v-ink"/><rect x="52" y="92" width="118" height="68" rx="6" class="v-body"/><rect x="52" y="160" width="118" height="8" class="v-box"/><rect x="66" y="104" width="62" height="24" rx="2" class="v-box"/>` + T(97, 121, `${ent(P.Nc)}`, "v-smb", "middle") + `<circle cx="150" cy="116" r="9" class="v-wheel"/><path d="M150 116L156 110" class="v-ink"/>` + T(97, 143, "tr/min", "v-ster", "middle") + T(150, 143, "réglage", "v-ster", "middle");
    s += L(170, 126, 236, 126, "v-ink") + L(170, 130, 236, 130, "v-ink") + `<rect x="186" y="112" width="5" height="32" class="v-box"/><path d="M178 104h22v6h-22z" class="v-body"/>` + `<circle cx="244" cy="128" r="13" class="v-body"/>` + Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return L(244 + 13 * Math.cos(a), 128 + 13 * Math.sin(a), 244 + 18 * Math.cos(a + 0.18), 128 + 18 * Math.sin(a + 0.18), "v-ink"); }).join("");
    s += `<path d="M254 94A34 34 0 0 1 254 162L254 154A26 26 0 0 0 254 102Z" style="fill:var(--warn);fill-opacity:.6;stroke:var(--ink);stroke-width:1.5"/><path d="M254 102A26 26 0 0 1 254 154L254 147A19 19 0 0 0 254 109Z" class="v-box"/><path d="M286 118C300 112 316 108 336 106M288 128C304 126 320 124 338 124M286 138C300 140 314 140 334 142" class="v-ink"/><path d="M336 100Q352 98 372 90M334 148Q352 150 374 154" class="v-thin"/>`;
    s += [[232, 150], [238, 156], [246, 152], [252, 158], [228, 157], [241, 148]].map(([x, y]) => `<path d="M${x} ${y}l4 -2" class="v-ink" style="stroke-width:1.6"/>`).join("") + `<path d="M206 162H272Q268 184 240 184Q212 184 206 162Z" class="v-box"/><path d="M212 166Q226 156 240 163T268 165" class="v-thin"/>`;
    s += `<path d="M222 96A44 44 0 0 1 270 84" class="v-dash"/>` + noix(318, 66, 1) + noix(344, 62, 0.9) + noix(332, 44, 0.9) + `<path d="M300 80H362" class="v-ink"/>`;
    s += T(111, 84, "moteur et carte", "v-ster", "middle") + multi(196, 74, ["capteur", "de vitesse"], "v-ster", "middle", 11) + T(236, 48, "capot", "v-ster", "middle") + L(238, 52, 242, 84, "v-thin") + multi(330, 181, ["demi-noix,", "tenue à la main"], "v-ster", "middle", 11) + T(180, 192, "coco râpé", "v-ster", "middle");
    return svg("0 26 400 176", s, `La râpe à coco : un boîtier contient le moteur et la carte, avec un afficheur de vitesse et un bouton de réglage ; l'arbre porte un capteur de vitesse et une tête de râpe ; une main tient une demi-noix de coco contre la râpe, et le coco râpé tombe dans un saladier`);
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L170 4 L170 16 L162 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Râpe à coco", "v-smb");
    s += b(12, 44, "réglage", ["Bouton et", "adaptateur"]) + b(142, 44, "carte", ["Comparateur et", "correcteur"]) + b(272, 44, "hacheur", ["Hacheur", "24 V"]);
    s += b(12, 128, "râpe", ["Tête de râpe", ""]) + b(142, 128, "capteur", ["Capteur de", "vitesse"]) + b(272, 128, "moteur", ["Moteur à", "courant continu"]);
    s += L(100, 68, 140, 68, "v-thin", "k") + T(120, 62, sub("U", "c"), "v-ster", "middle") + L(230, 68, 270, 68, "v-thin", "k") + T(250, 62, "u", "v-ster", "middle") + L(316, 92, 316, 126, "v-thin", "k") + T(322, 112, "U", "v-ster") + L(186, 128, 186, 94, "v-thin", "k") + T(192, 114, "mesure", "v-ster") + L(272, 152, 232, 152, "v-thin", "k") + T(252, 146, "N", "v-ster", "middle");
    s += `<path d="M316 176V186H56V178" class="v-thin" marker-end="url(#m-k)"/>` + T(186, 190, "", "v-ster");
    return svg("0 0 372 198", s, "Diagramme de blocs internes de la râpe : le bouton de réglage donne une tension de consigne ; la carte la compare à la mesure et calcule la commande du hacheur, qui alimente le moteur ; le moteur entraîne la râpe et le capteur de vitesse, dont la mesure revient à la carte");
  }
  /* Figure 5 : la réponse à un échelon ; o.corr : les lectures du corrigé */
  function courbe(P, o) {
    o = o || {}; const c = calc(P), ym = Math.ceil(P.sm * 1.04 / 200) * 200, xm = 3;
    const a = O.axes({ x0: 50, y0: 178, w: 316, h: 140, xmax: xm, ymax: ym, pasx: 0.5, pasy: 200, petitx: 0.1, petity: 40, nomx: "t (s)", nomy: "vitesse N (tr/min)", fx: (x) => String(x).replace(".", ","), fy: (y) => ent(y) }), X = a.X, Y = a.Y; let s0 = a.s;
    if (o.bande) s0 += `<rect x="${X(0)}" y="${Y(c.b2)}" width="${X(xm) - X(0)}" height="${Y(c.b1) - Y(c.b2)}" style="fill:var(--coulomb);fill-opacity:.13"/>`;
    s0 += L(X(0), Y(P.Nc), X(xm), Y(P.Nc), "v-t") + T(X(xm) - 2, Y(P.Nc) + (P.Nc - P.sf < ym * 0.045 ? -5 : -4), "consigne", "v-smb", "end");
    const p = []; for (let i = 0; i <= 300; i++) { const t = xm * i / 300; p.push(`${X(t).toFixed(1)},${Y(s(t, P.sf, c.D, P.t5)).toFixed(1)}`); }
    s0 += `<polyline points="${p.join(" ")}" class="v-curve"/>`;
    if (o.corr) {
      const tp = (() => { let b = 0, m = 0; for (let i = 0; i <= 600; i++) { const v = s(xm * i / 600, P.sf, c.D, P.t5); if (v > m) { m = v; b = xm * i / 600; } } return b; })();
      s0 += `<circle cx="${X(tp)}" cy="${Y(P.sm)}" r="3.500" class="v-pt"/>` + T(X(tp) + 7, Y(P.sm) + 1, `pic : ${ent(P.sm)}`, "v-smb") + T(X(xm) - 2, Y(P.sf) + 15, `finale : ${ent(P.sf)}`, "v-smb", "end");
    }
    if (o.bande) s0 += L(X(P.t5), Y(0), X(P.t5), Y(c.b2), "v-dash") + T(X(P.t5) + 5, Y(0) - 6, `${val(P.t5)} s`, "v-smb") + T(X(P.t5) + 5, Y(c.b1) + 13, `bande : de ${ent(c.b1)} à ${ent(c.b2)}`, "v-ster");
    return svg("0 14 400 198", s0, `Réponse de la râpe : la vitesse part de zéro, dépasse, oscille, puis se stabilise à ${P.sf} tours par minute, pour une consigne de ${P.Nc} tours par minute. Le premier pic atteint ${P.sm} tours par minute`);
  }
  /* Figure 6 : le schéma-bloc ; o.val : les valeurs du corrigé */
  function blocs(P, o) {
    o = o || {}; const c = calc(P), y = 60;
    const b = (x, w, nom, g, yy = y) => `<rect x="${x}" y="${yy - 20}" width="${w}" height="40" class="v-body"/>` + T(x + w / 2, yy - 5, nom, "v-ster", "middle") + T(x + w / 2, yy + 11, g, "v-smb", "middle");
    let s = T(4, y + 4, sub("N", "c"), "v-lab s") + L(18, y, 30, y, "v-ink") + b(30, 58, "adaptateur", val(P.Kc * 1000) + " mV") + L(88, y, 110, y, "v-ink", "k") + `<circle cx="120" cy="${y}" r="10" class="v-box"/>` + T(120, y + 4, "Σ", "v-smb", "middle") + T(105, y - 8, "+", "v-smb", "middle") + T(110, y + 22, "−", "v-smb", "middle");
    s += L(130, y, 150, y, "v-ink", "k") + T(141, y - 7, "ε", "v-lab s", "middle") + b(150, 56, "correcteur", val(P.K1)) + L(206, y, 226, y, "v-ink", "k") + b(226, 46, "hacheur", val(P.K2)) + L(272, y, 292, y, "v-ink", "k") + b(292, 44, "moteur", val(P.K3)) + L(336, y, 392, y, "v-ink", "k") + T(382, y - 7, "N", "v-lab s", "middle");
    s += `<circle cx="358" cy="${y}" r="2.500" class="v-pt"/>` + L(358, y, 358, 128, "v-ink") + L(358, 128, 250, 128, "v-ink", "k") + b(192, 58, "capteur", val(P.Kc * 1000) + " mV", 128) + L(192, 128, 120, 128, "v-ink") + L(120, 128, 120, 72, "v-ink", "k");
    s += T(99, y - 26, o.val ? `${n(c.Uc)} V` : sub("U", "c"), "v-smb", "middle") + (o.val ? T(126, y + 36, `ε = ${n(c.ec)} V`, "v-smb") + T(374, y + 18, `${n(c.N)}`, "v-smb", "middle") + T(374, y + 30, "tr/min", "v-ster", "middle") : "") + `<path d="M314 14V38" class="v-t" marker-end="url(#m-c)"/>` + T(327, 22, "noix appuyée", "v-ster") + T(201, 164, "adaptateur et capteur : mV par tr/min ; moteur : tr/min par volt", "v-ster", "middle");
    return svg("0 6 402 166", s, `Schéma-bloc : la consigne de vitesse passe par l'adaptateur, de gain ${val(P.Kc * 1000)} millivolts par tour par minute ; le comparateur en retire la mesure du capteur, de même gain ; l'écart passe par le correcteur, de gain ${P.K1}, le hacheur, de gain ${val(P.K2)}, puis le moteur, de gain ${P.K3} tours par minute par volt. La noix appuyée sur la râpe est une perturbation`);
  }
  /* Figure 7 : le programme du correcteur */
  const programme = (P) => `<figure><pre class="code" style="margin:0 auto;max-width:118mm;font-size:9pt;line-height:1.5">Te = 0.01             # durée entre deux calculs, en s
Kp = ${String(P.Kp).padEnd(16)} # V / (tr/min)
Ki = ${String(P.Ki).padEnd(16)} # V / (tr/min × s)

def commande(consigne, mesure, S):
    e = consigne - mesure      # écart, en tr/min
    S = S + e * Te             # somme des écarts
    u = Kp * e + Ki * S        # commande, en V
    if u &gt; 24:
        u = 24
    return u, S</pre><figcaption>Figure 7 – Programme du correcteur, exécuté toutes les 0,01 s</figcaption></figure>`;
  /* Figure 8 : trois réglages simulés */
  function reglages(P) {
    const c = calc(P), noms = ["P", "PI", "PID"], xm = 2.4, w = 118, h = 78; let s0 = "";
    [P.r1, P.r2, P.r3].forEach((r, i) => {
      const x0 = 12 + i * 132, y0 = 112, X = (t) => x0 + t / xm * w, Y = (v) => y0 - v / 1.7 * h, sf = 1 - r[0] / 100, D = Math.max(0.02, r[1] / 100), p = [];
      for (let k = 0; k <= 160; k++) { const t = xm * k / 160; p.push(`${X(t).toFixed(1)},${Y(s(t, sf, D, r[2])).toFixed(1)}`); }
      s0 += L(x0, y0, x0 + w + 4, y0, "v-ink") + L(x0, y0, x0, y0 - h - 6, "v-ink") + L(x0, Y(1), x0 + w, Y(1), "v-t") + `<polyline points="${p.join(" ")}" class="v-curve"/>` + T(x0 + w / 2, 22, `réglage ${i + 1} : ${noms[i]}`, "v-smb", "middle") + (i ? "" : T(x0 + w, Y(1) + 28, "consigne en rouge", "v-ster", "end")) + T(x0 + w + 2, y0 + 13, "2,4 s", "v-sm", "end") + T(x0, y0 + 13, "0", "v-sm", "middle");
    });
    const lig = (nom, f, u) => `<tr><th scope="row" style="text-align:left">${nom}</th>${c.R.map((r) => `<td style="text-align:center">${f(r)}&nbsp;${u}</td>`).join("")}</tr>`;
    return `<figure>${svg("0 8 402 122", s0, "Les réponses simulées des trois réglages : le premier, proportionnel, reste sous la consigne ; le deuxième, proportionnel et intégral, l'atteint après un dépassement ; le troisième, avec en plus une action dérivée, l'atteint aussi").replace("<svg ", '<svg style="max-width:150mm" ')}
      <div class="table-defil"><table class="t" style="width:100%;font-size:9pt"><thead><tr><th>Performance simulée</th><th>Réglage 1 : P</th><th>Réglage 2 : PI</th><th>Réglage 3 : PID</th></tr></thead><tbody>${lig("Erreur statique", (r) => val(r.eps), "%")}${lig("Dépassement", (r) => val(r.D), "%")}${lig("Temps de réponse à 5 %", (r) => val(r.t), "s")}${lig("Tension la plus haute demandée", (r) => val(r.U), "V")}</tbody></table></div>
      <figcaption>Figure 8 – Trois réglages du correcteur, comparés en simulation</figcaption></figure>`;
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.Nc / 100 + P.K1 + P.e1 + P.S0 / 10), Q = [], ouinon = (ok, oui, non, k) => ordre([oui, non], ok ? 0 : 1, graine + k);
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "auto-performances", etape: 1, quoi: "lire une réponse indicielle : valeur finale en régime permanent, premier pic",
      q: `<p>Sur la figure 5, lire la vitesse finale N<sub>∞</sub> en régime permanent, puis la vitesse maximale N<sub>max</sub> atteinte au premier pic. Le système est-il stable ?</p>`,
      rep: `<p>La courbe se stabilise à ${F(`N<sub>∞</sub> = ${I(P.sf)} tr/min`)} : c'est moins que la consigne (${I(P.Nc)} tr/min). Au premier pic, ${F(`N<sub>max</sub> = ${I(P.sm)} tr/min`)}.</p><p>Les oscillations s'amortissent et la vitesse finit par être constante : le système est <b>stable</b>.</p>`
        + `<figure>${courbe(P, { corr: true }).replace("<svg ", '<svg style="max-width:130mm" ')}<figcaption>Les deux lectures sur la réponse</figcaption></figure>`,
      ind: [{ t: `Vitesse finale lue : ${I(P.sf)} tr/min`, p: 0.5, champs: ["sf"] }, { t: `Vitesse au premier pic : ${I(P.sm)} tr/min`, p: 0.5, champs: ["sm"] }, { t: "Système stable : les oscillations s'amortissent", p: 0.5, champs: ["st"] }],
      champs: [nb("sf", "N<sub>∞</sub>", "tr/min", P.sf, { abs: 25 }), nb("sm", "N<sub>max</sub>", "tr/min", P.sm, { abs: 25 }), ch("st", "Le système est…", ordre(["stable : les oscillations s'amortissent", "instable : la courbe oscille", "instable : la courbe dépasse la consigne"], 0, graine))],
      err: `lire la consigne (${I(P.Nc)} tr/min) au lieu de la vitesse finale ; croire qu'un système qui oscille est toujours instable.` });
    Q.push({ n: "A.2", pts: 2, notion: "auto-performances", etape: 2, quoi: "erreur statique, comparée à la consigne ; dépassement, comparé à la valeur finale",
      q: `<p>Déterminer l'erreur statique ε<sub>s</sub>, en % de la consigne, puis le dépassement D, en % de la vitesse finale.</p>`,
      rep: `<p>${F(`ε<sub>s</sub> = ${FRAC(`${I(P.Nc)} − ${I(P.sf)}`, I(P.Nc))} × 100 = ${U(c.eps, "%")}`)}.</p><p>${F(`D = ${FRAC(`${I(P.sm)} − ${I(P.sf)}`, I(P.sf))} × 100 = ${U(c.Dp, "%")}`)}.</p>`,
      ind: [{ t: `Erreur statique : ${n(c.eps)} %, comparée à la consigne`, p: 1, champs: ["eps"] }, { t: `Dépassement : ${n(c.Dp)} %, comparé à la vitesse finale`, p: 1, champs: ["D"] }],
      champs: [nb("eps", "ε<sub>s</sub>", "%", c.eps, { abs: Math.max(0.9, 0.06 * c.eps) }), nb("D", "D", "%", c.Dp, { abs: 2.2 })],
      err: `diviser l'erreur par la vitesse finale (${n(100 * (P.Nc - P.sf) / P.sf)} %) ; calculer le dépassement par rapport à la consigne (${n(100 * (P.sm - P.Nc) / P.Nc)} %).` });
    Q.push({ n: "A.3", pts: 1.5, notion: "auto-performances", etape: 2, quoi: "temps de réponse à 5 % : bande autour de la valeur finale, dernière entrée",
      q: `<p>Calculer les deux limites N<sub>1</sub> et N<sub>2</sub> de la bande à 5 % autour de la vitesse finale. En déduire, sur la figure 5, le temps de réponse à 5 %, noté t<sub>5%</sub>.</p>`,
      rep: `<p>${F(`N<sub>1</sub> = 0,95 × ${I(P.sf)} = ${I(c.b1)} tr/min`)} ; ${F(`N<sub>2</sub> = 1,05 × ${I(P.sf)} = ${I(c.b2)} tr/min`)}.</p><p>La courbe entre dans la bande, en ressort au pic, puis y reste à partir de ${F(`t<sub>5%</sub> = ${val(P.t5)} s`)} : on prend la dernière entrée.</p>`
        + `<figure>${courbe(P, { bande: true }).replace("<svg ", '<svg style="max-width:130mm" ')}<figcaption>La bande à 5 % autour de la vitesse finale</figcaption></figure>`,
      ind: [{ t: `N_1 = ${I(c.b1)} tr/min et N_2 = ${I(c.b2)} tr/min`, p: 0.75, champs: ["b1", "b2"] }, { t: `Temps de réponse à 5 % : ${val(P.t5)} s, à la dernière entrée dans la bande`, p: 0.75, champs: ["t5"] }],
      champs: [nb("b1", "N<sub>1</sub>", "tr/min", c.b1), nb("b2", "N<sub>2</sub>", "tr/min", c.b2), nb("t5", "t<sub>5%</sub>", "s", P.t5, { abs: 0.09 })],
      err: `prendre la première entrée dans la bande ; centrer la bande sur la consigne au lieu de la vitesse finale.` });
    Q.push({ n: "A.4", pts: 2, notion: "auto-performances", etape: 3, quoi: "vérifier trois exigences, une par une ; conclusion rédigée",
      q: `<p>Conclure vis-à-vis des exigences 1.1, 1.2 et 1.3. Rédiger la réponse : pour chacune, citer la valeur obtenue et la limite.</p>`,
      rep: `<p>Précision : ${U(c.eps, "%")} pour ${P.emax} % au plus, l'exigence 1.1 <b>${c.okE ? "est" : "n'est pas"} satisfaite</b>. Dépassement : ${U(c.Dp, "%")} pour ${P.Dmax} % au plus, l'exigence 1.2 <b>${c.okD ? "est" : "n'est pas"} satisfaite</b>. Rapidité : ${val(P.t5)} s pour ${val(P.tmax)} s au plus, l'exigence 1.3 <b>${c.okT ? "est" : "n'est pas"} satisfaite</b>.</p>${c.okE && c.okD && c.okT ? "" : "<p>Le réglage du correcteur est à revoir.</p>"}`,
      ind: [{ t: `Exigence 1.1 (précision) ${c.okE ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Exigence 1.2 (dépassement) ${c.okD ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Exigence 1.3 (rapidité) ${c.okT ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : ${n(c.eps)} % comparés à ${P.emax} %, ${n(c.Dp)} % comparés à ${P.Dmax} %, ${val(P.t5)} s comparées à ${val(P.tmax)} s`, p: 0.5 }],
      champs: [ch("c11", "Exigence 1.1, précision", ouinon(c.okE, "satisfaite", "non satisfaite", 1)), ch("c12", "Exigence 1.2, dépassement", ouinon(c.okD, "satisfaite", "non satisfaite", 1)), ch("c13", "Exigence 1.3, rapidité", ouinon(c.okT, "satisfaite", "non satisfaite", 1))],
      texte: "Conclusion : pour chacune des trois exigences, cite la valeur obtenue et la limite, puis compare-les.",
      err: `donner un seul verdict pour les trois exigences ; conclure sans citer de valeurs.` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "auto-schema-bloc", etape: 1, quoi: "tension de consigne ; gains en série : on multiplie ; gain de boucle",
      q: `<p>Pour une consigne N<sub>c</sub> = ${I(P.Nc)} tr/min, déterminer la tension U<sub>c</sub> à la sortie de l'adaptateur. Déterminer ensuite le gain H de la chaîne directe, du comparateur à la vitesse, puis le gain de boucle B, produit de H et du gain du capteur (figure 6).</p>`,
      rep: `<p>${F(`U<sub>c</sub> = ${val(P.Kc * 1000)}·10<sup>−3</sup> × ${I(P.Nc)} = ${U(c.Uc, "V")}`)}.</p><p>Les gains en série se multiplient : ${F(`H = ${P.K1} × ${val(P.K2)} × ${P.K3} = ${n(c.H, 4)} (tr/min)/V`)}.</p><p>${F(`B = ${n(c.H, 4)} × ${val(P.Kc * 1000)}·10<sup>−3</sup> = ${n(c.B)}`)}, sans unité.</p>`,
      ind: [{ t: `U_c = ${n(c.Uc)} V`, p: 0.5, champs: ["Uc"] }, { t: `H = ${P.K1} × ${val(P.K2)} × ${P.K3} = ${n(c.H, 4)} (tr/min)/V`, p: 0.5, champs: ["H"] }, { t: `B = ${n(c.B)}`, p: 0.5, champs: ["B"] }],
      champs: [nb("Uc", "U<sub>c</sub>", "V", c.Uc), nb("H", "H", "(tr/min)/V", c.H), nb("B", "B", "", c.B)],
      err: `additionner les gains (${n(P.K1 + P.K2 + P.K3)}) au lieu de les multiplier ; garder des millivolts.` });
    Q.push({ n: "B.2", pts: 2, notion: "auto-schema-bloc", etape: 2, quoi: "boucle fermée : N = H / (1 + B) × Uc ; écart ε = Uc / (1 + B)",
      q: `<p>Déterminer la vitesse N obtenue en boucle fermée, en régime permanent, puis l'écart ε à la sortie du comparateur.</p>`,
      rep: `<p>${F(`N = ${FRAC("H", "1 + B")}·U<sub>c</sub> = ${FRAC(n(c.H, 4), `1 + ${n(c.B)}`)} × ${n(c.Uc)} = ${I(c.N)} tr/min`)}.</p><p>${F(`ε = ${FRAC("U<sub>c</sub>", "1 + B")} = ${FRAC(n(c.Uc), n(1 + c.B))} = ${U(c.ec, "V")}`)}. On peut vérifier : ε × H redonne N.</p>`
        + `<figure>${blocs(P, { val: true }).replace("<svg ", '<svg style="max-width:140mm" ')}<figcaption>Les valeurs dans la boucle</figcaption></figure>`,
      ind: [{ t: `N = H / (1 + B) × U_c = ${I(c.N)} tr/min`, p: 1, champs: ["N"] }, { t: `Écart : U_c / (1 + B) = ${n(c.ec)} V`, p: 1, champs: ["ec"] }],
      champs: [nb("N", "N", "tr/min", c.N), nb("ec", "ε", "V", c.ec, { tol: 3 })],
      err: `écrire N = H × U<sub>c</sub> (${I(c.H * c.Uc)} tr/min) : c'est la boucle ouverte ; croire que l'écart est nul : avec un correcteur proportionnel, il faut un écart pour commander le moteur.` });
    const oB = ordre([`satisfaite : l'erreur statique ne dépasse pas ${P.emax} %`, `non satisfaite : l'erreur statique dépasse ${P.emax} %`], c.okB ? 0 : 1, graine + 2);
    Q.push({ n: "B.3", pts: 1.5, notion: "auto-schema-bloc", etape: 3, quoi: "erreur statique d'une boucle ; conclusion rédigée",
      q: `<p>Déterminer l'erreur statique ε<sub>s</sub> de cette boucle, en % de la consigne. Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`ε<sub>s</sub> = ${FRAC(`${I(P.Nc)} − ${I(c.N)}`, I(P.Nc))} × 100 = ${U(c.errB, "%")}`)}. (Autre calcul : 100 divisé par 1 + B.)</p><p>${U(c.errB, "%")}, c'est ${c.okB ? "moins" : "plus"} que les ${P.emax} % autorisés : avec ce réglage, <b>l'exigence 1.1 ${c.okB ? "est" : "n'est pas"} satisfaite</b>.</p>`,
      ind: [{ t: `Erreur statique : ${n(c.errB)} %`, p: 0.5, champs: ["errB"] }, { t: `Exigence 1.1 ${c.okB ? "satisfaite" : "non satisfaite"} avec ce réglage`, p: 0.5, champs: ["cB"] }, { t: `Conclusion rédigée : l'erreur statique (environ ${n(c.errB)} %) comparée à la limite (${P.emax} %)`, p: 0.5 }],
      champs: [nb("errB", "ε<sub>s</sub>", "%", c.errB, { tol: 4 }), ch("cB", "Avec ce réglage, l'exigence 1.1 est…", oB)],
      texte: "Conclusion sur l'exigence 1.1, avec le réglage de la figure 6 : cite l'erreur statique et la limite, puis compare-les.",
      err: `donner l'écart en volts au lieu d'un pourcentage de la consigne ; conclure sans citer la limite.` });
    Q.push({ n: "B.4", pts: 1.5, notion: "auto-schema-bloc", etape: 3, quoi: "effet d'une perturbation en boucle fermée : divisé par 1 + B ; gain minimal du correcteur",
      q: `<p>Quand on appuie la noix sur la râpe, la vitesse baisse de ${P.dN} tr/min en boucle ouverte. Déterminer la baisse ΔN en boucle fermée. Déterminer ensuite le plus petit gain K<sub>min</sub> du correcteur qui donne une erreur statique de ${P.emax} %.</p>`,
      rep: `<p>La boucle fermée divise l'effet d'une perturbation par 1 + B : ${F(`ΔN = ${FRAC(P.dN, n(1 + c.B))} = ${U(c.dNf, "tr/min")}`)}. La vitesse ne bouge presque plus : c'est tout l'intérêt de la mesurer.</p><p>Il faut ${F(`${FRAC("100", "1 + B")} = ${P.emax}`)}, donc ${F(`B = ${n(100 / P.emax - 1)}`)} et ${F(`K<sub>min</sub> = ${FRAC(n(100 / P.emax - 1), `${val(P.K2)} × ${P.K3} × ${val(P.Kc * 1000)}·10<sup>−3</sup>`)} = ${n(c.K1m)}`)}.</p>`,
      ind: [{ t: `Baisse en boucle fermée : ${P.dN} / (1 + B) = ${n(c.dNf)} tr/min`, p: 0.75, champs: ["dNf"] }, { t: `K_min = ${n(c.K1m)}`, p: 0.75, champs: ["K1m"] }],
      champs: [nb("dNf", "ΔN en boucle fermée", "tr/min", c.dNf, { tol: 3 }), nb("K1m", "K<sub>min</sub>", "", c.K1m, { tol: 3 })],
      err: `diviser par B au lieu de 1 + B (${n(P.dN / c.B)} tr/min) ; croire que la boucle fermée supprime complètement la perturbation avec un correcteur proportionnel.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "auto-correcteur", etape: 1, quoi: "suivre le programme d'un correcteur PI : somme des écarts, puis commande",
      q: `<p>À un instant, l'écart vaut e = ${P.e1} tr/min et la somme S valait ${P.S0} tr/min × s juste avant le calcul. Déterminer la nouvelle valeur de S, puis la commande u calculée par le programme (figure 7).</p>`,
      rep: `<p>${F(`S = ${P.S0} + ${P.e1} × 0,01 = ${val(c.S1)}`)}.</p><p>${F(`u = ${val(P.Kp)} × ${P.e1} + ${val(P.Ki)} × ${val(c.S1)} = ${n(P.Kp * P.e1)} + ${n(P.Ki * c.S1)} = ${U(c.u1, "V")}`)}. C'est moins que 24 V : la commande n'est pas limitée.</p>`,
      ind: [{ t: `S = ${val(c.S1)}`, p: 0.5, champs: ["S1"] }, { t: `u = Kp·e + Ki·S = ${n(c.u1)} V`, h: `u = K<sub>p</sub>·e + K<sub>i</sub>·S = ${n(c.u1)} V`, p: 1, champs: ["u1"] }],
      champs: [nb("S1", "S après le calcul", "", c.S1, { tol: 0.3 }), nb("u1", "u", "V", c.u1)],
      err: `oublier l'action intégrale (${n(P.Kp * P.e1)} V) ; ajouter e sans le multiplier par T<sub>e</sub> (S = ${P.S0 + P.e1}).` });
    Q.push({ n: "C.2", pts: 1.5, notion: "auto-correcteur", etape: 2, quoi: "rôle des actions intégrale et dérivée ; en régime permanent, seule l'intégrale commande",
      q: `<p>Dire quelle action annule l'erreur statique, puis quelle action diminue le dépassement. En régime permanent, à ${I(P.Nc)} tr/min, le moteur demande ${P.Ui} V et l'écart est nul : déterminer alors la valeur de S (figure 7).</p>`,
      rep: `<p>L'<b>action intégrale</b> annule l'erreur statique : tant qu'il reste un écart, S augmente. L'<b>action dérivée</b> freine avant la consigne : elle diminue le dépassement.</p><p>Avec e = 0, u = K<sub>i</sub>·S : ${F(`S = ${FRAC(P.Ui, val(P.Ki))} = ${n(c.Sinf)}`)} tr/min × s. L'écart est nul, mais la commande ne l'est pas.</p>`,
      ind: [{ t: "Erreur statique annulée par l'action intégrale", p: 0.5, champs: ["aI"] }, { t: "Dépassement diminué par l'action dérivée", p: 0.5, champs: ["aD"] }, { t: `S = u / Ki = ${n(c.Sinf)}`, h: `S = u / K<sub>i</sub> = ${n(c.Sinf)}`, p: 0.5, champs: ["Sinf"] }],
      champs: [ch("aI", "Annule l'erreur statique", ordre(["l'action intégrale", "l'action proportionnelle", "l'action dérivée"], 0, graine + 3)), ch("aD", "Diminue le dépassement", ordre(["l'action dérivée", "l'action intégrale", "une action proportionnelle plus forte"], 0, graine + 4)), nb("Sinf", "S en régime permanent", "", c.Sinf)],
      err: `croire que la commande est nulle quand l'écart est nul : c'est la somme S qui garde la commande ; attribuer la précision à l'action dérivée.` });
    const faux = (k) => { const r = c.R[k], m = []; if (!r.oe) m.push(`son erreur statique (${val(r.eps)} %) dépasse ${P.emax} %`); if (!r.od) m.push(`son dépassement (${val(r.D)} %) dépasse ${P.Dmax} %`); if (!r.ot) m.push(`il est trop lent (${val(r.t)} s)`); if (!r.ou) m.push(`il demande ${val(r.U)} V, plus que 24 V`); return m.join(" et "); };
    const autres = [0, 1, 2].filter((k) => k !== P.bon - 1), g = c.R[P.bon - 1];
    Q.push({ n: "C.3", pts: 2, notion: "auto-correcteur", etape: 3, quoi: "comparer trois réglages à toutes les exigences ; justifier le choix",
      q: `<p>À l'aide de la figure 8, choisir le réglage qui respecte les quatre exigences 1.1 à 1.4. Rédiger la justification : citer ses performances et les limites, puis dire pourquoi les deux autres réglages ne conviennent pas.</p>`,
      rep: `<p>On garde le <b>réglage ${P.bon}</b> : erreur statique ${val(g.eps)} % (${P.emax} % au plus), dépassement ${val(g.D)} % (${P.Dmax} % au plus), temps de réponse ${val(g.t)} s (${val(P.tmax)} s au plus), tension ${val(g.U)} V (24 V au plus).</p><p>Réglage ${autres[0] + 1} : ${faux(autres[0])}. Réglage ${autres[1] + 1} : ${faux(autres[1])}.</p>`,
      ind: [{ t: `Réglage ${P.bon} retenu`, p: 1, champs: ["reg"] }, { t: `Justification rédigée : les performances du réglage ${P.bon} comparées aux limites, et l'exigence que chacun des deux autres ne respecte pas`, p: 1 }],
      champs: [ch("reg", "Réglage retenu", { options: ["réglage 1 : P", "réglage 2 : PI", "réglage 3 : PID"], bonne: P.bon - 1 })],
      texte: "Justifie ton choix : les performances du réglage retenu et les limites, puis ce qui élimine les deux autres.",
      err: `choisir le plus rapide sans regarder les autres exigences ; oublier la tension demandée au hacheur.` });
    const oU = ordre(["satisfaite : le hacheur peut fournir cette tension", "non satisfaite : le hacheur ne peut pas fournir cette tension"], c.okU ? 0 : 1, graine + 5);
    Q.push({ n: "C.4", pts: 1.5, notion: "auto-correcteur", etape: 3, quoi: "saturation de la commande au démarrage : u(0) = Kp × consigne ; gain maximal",
      q: `<p>Un élève propose un correcteur seulement proportionnel, avec K<sub>p</sub> = ${val(P.Kp4)} V/(tr/min). Au démarrage, la râpe est arrêtée. Déterminer la commande u<sub>0</sub> calculée à cet instant et conclure vis-à-vis de l'exigence 1.4. Donner aussi le plus grand gain K<sub>p max</sub> qui ne dépasse pas 24 V.</p>`,
      rep: `<p>À l'arrêt, l'écart est égal à la consigne : ${F(`u<sub>0</sub> = K<sub>p</sub>·N<sub>c</sub> = ${val(P.Kp4)} × ${I(P.Nc)} = ${U(c.u0, "V")}`)}, ${c.okU ? "moins" : "plus"} que 24 V : <b>l'exigence 1.4 ${c.okU ? "est" : "n'est pas"} satisfaite</b>.${c.okU ? "" : " Le hacheur sature : la commande reste bloquée à 24 V."}</p><p>${F(`K<sub>p max</sub> = ${FRAC("24", I(P.Nc))} = ${n(c.Kpm)} V/(tr/min)`)}.</p>`,
      ind: [{ t: `u_0 = Kp × consigne = ${n(c.u0)} V`, h: `u<sub>0</sub> = K<sub>p</sub> × consigne = ${n(c.u0)} V`, p: 0.5, champs: ["u0"] }, { t: `Exigence 1.4 ${c.okU ? "satisfaite" : "non satisfaite"} : ${n(c.u0)} V comparés à 24 V`, p: 0.5, champs: ["cU"] }, { t: `Gain maximal : ${n(c.Kpm)} V/(tr/min)`, p: 0.5, champs: ["Kpm"] }],
      champs: [nb("u0", "u<sub>0</sub>", "V", c.u0), ch("cU", "L'exigence 1.4 est…", oU), nb("Kpm", "K<sub>p max</sub>", "V/(tr/min)", c.Kpm, { tol: 3 })],
      err: `croire que la commande est nulle au démarrage : c'est là que l'écart est le plus grand ; oublier la limite du hacheur.` });
    O.finir(Q);

    const DS = {
      n: 10, libelle: "DS 10 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 10", semaine: "Semaine 10", duree: "1 h",
      titre: "Râpe à coco à vitesse régulée", theme: "Systèmes asservis",
      notions: ["auto-performances", "auto-schema-bloc", "auto-correcteur"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(P), "Figure 1 – La râpe à coco", 142)
        + `<p>Pas de poisson cru sans lait de coco. Un atelier de Papara râpe des dizaines de noix par jour avec une machine : on appuie une demi-noix sur une tête dentée qui tourne, et le coco râpé tombe dans un saladier.</p>
<p>Avec un simple moteur, la vitesse chute dès qu'on appuie la noix : la râpe se bloque ou fait de gros morceaux. L'atelier a donc choisi un moteur à courant continu à vitesse régulée. Un capteur mesure la vitesse ; une carte la compare à la vitesse demandée et corrige la tension du moteur (figure 1). La figure 2 donne les exigences de la râpe et la figure 3 son architecture. Les vitesses sont en tours par minute (tr/min).</p>`
        + fig(O.exigences({ nom: ["Râper", "la noix de coco"], txt: "Râper régulièrement, sans bloquer, même quand on appuie fort" }, [
          ["Précision", "1.1", `Erreur statique : au plus ${P.emax}\u00a0% de la vitesse demandée`],
          ["Dépassement", "1.2", `Dépassement : au plus ${P.Dmax}\u00a0% de la vitesse finale`],
          ["Rapidité", "1.3", `Temps de réponse à 5\u00a0% : au plus ${val(P.tmax)}\u00a0s`],
          ["Commande", "1.4", "Ne pas demander plus de 24\u00a0V au hacheur"],
          ["Sécurité", "1.5", "Arrêter le moteur dès que le capot est ouvert"]], "Diagramme des exigences : l'exigence 1, râper la noix de coco, est décomposée en précision (1.1), dépassement (1.2), rapidité (1.3), commande (1.4) et sécurité (1.5)"), "Figure 2 – Diagramme des exigences de la râpe (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes de la râpe", 138)
        + O.caracteristiques([
          ["Moteur et hacheur", [["Tension la plus haute du hacheur", "24 V"], ["Vitesse demandée N<sub>c</sub>", `${I(P.Nc)} tr/min`]]],
          ["Boucle de vitesse", [["Gains des blocs", "figure 6"], ["Programme du correcteur", "figure 7"], ["Durée entre deux calculs T<sub>e</sub>", "0,01 s"]]]], "Figure 4 – Caractéristiques de la râpe"),
      parties: [
        { titre: "Partie A · Les performances du premier réglage",
          objectif: "L'objectif de cette partie est de vérifier la précision, le dépassement et la rapidité de la râpe (exigences 1.1 à 1.3).",
          intro: `<p>La figure 5 montre la vitesse mesurée quand on demande ${I(P.Nc)} tr/min à la râpe arrêtée, sans noix.</p>` + fig(courbe(P), "Figure 5 – Réponse de la râpe à un échelon de consigne", 140), questions: Q.slice(0, 4) },
        { titre: "Partie B · La boucle de vitesse",
          objectif: "L'objectif de cette partie est de prévoir la vitesse obtenue avec un correcteur proportionnel, puis de vérifier la précision (exigence 1.1).",
          intro: `<p>La figure 6 donne le schéma-bloc de la râpe en régime permanent. L'adaptateur et le capteur ont le même gain : quand la vitesse mesurée est égale à la vitesse demandée, l'écart est nul. En boucle fermée, ${F(`N = ${FRAC("H", "1 + B")}·U<sub>c</sub>`)}.</p>` + fig(blocs(P), "Figure 6 – Schéma-bloc de la râpe", 150), questions: Q.slice(4, 8) },
        { titre: "Partie C · Choisir le correcteur",
          objectif: "L'objectif de cette partie est de comprendre le programme du correcteur, puis de choisir un réglage qui respecte toutes les exigences.",
          intro: `<p>La carte calcule la commande du hacheur avec le programme de la figure 7. L'atelier a simulé trois réglages, comparés sur la figure 8.</p>` + programme(P) + reglages(P), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds10", ds: "DS 10", module: "dsb-ds10", titre: "Râpe à coco à vitesse régulée", duree_min: 60,
    notions: ["auto-performances", "auto-schema-bloc", "auto-correcteur"], REF, make, tirage, prep: "ds10",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^A/.test(q.n) ? courbe(P) : blocs(P)) });
})();
