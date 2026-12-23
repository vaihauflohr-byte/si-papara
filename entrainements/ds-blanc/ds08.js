/* =====================================================================
   DS n° 8 BLANC · « Ondes, numérisation, réseaux » : une bouée qui écoute les baleines de Rurutu (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, ondes (période et longueur d'onde lues sur un enregistrement, retard entre deux hydrophones, niveau sonore d'une sirène) ;
   partie B, numérisation (fréquence d'échantillonnage, quantum, nombre N, retour à la grandeur, résolution en °C) ;
   partie C, transmission (octet lu sur un chronogramme 8N1, durée d'un message, extrait sonore, adresse de réseau).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, cote, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const I0 = 1e-12, VE = 1500;                                /* célérité du son dans l'eau : 1 500 m/s */
  const REF = { T: 4, dt: 8, b: 20, L1: 110, D: 200, Lmin: 70,
    fmax: 4, fe: 10, nb: 12, VPE: 3.3, u: 1.86, s: 10, th: 23.6, res: 0.1,
    oct: 75, no: 24, deb: 4800, dur: 10, d4: 128, tmax: 15, base: "192.168.20", m: 26, hr: 77, hp: 130 };

  function calc(P) {
    const f = 1000 / P.T, lam = VE / f, dl = VE * P.dt / 1000, sin = dl / P.b, th = Math.asin(Math.min(1, sin)) * 180 / Math.PI;
    const I1 = I0 * Math.pow(10, P.L1 / 10), I2 = I1 / (P.D * P.D), L2 = 10 * Math.log10(I2 / I0), L3 = 10 * Math.log10(2 * I2 / I0);
    const fmin = 2 * P.fmax, Te = 1000 / P.fe, q = P.VPE / Math.pow(2, P.nb), rap = P.u / q, N = Math.floor(rap), Nmax = Math.pow(2, P.nb) - 1;
    const sv = P.s / 1000, rap2 = sv * P.th / q, N2 = Math.floor(rap2), u2 = N2 * q, th2 = u2 / sv, qth = q / sv, bes = P.VPE / (sv * P.res), nmin = Math.ceil(Math.log2(bes));
    const bits = 10 * P.no, t = bits / P.deb * 1000, taille = P.fe * 1000 * P.dur * 2, t4 = taille * 8 / (P.d4 * 1000);
    const pas = Math.pow(2, 32 - P.m), net = Math.floor(P.hr / pas) * pas, hotes = pas - 2, meme = Math.floor(P.hp / pas) * pas === net;
    const bin = P.oct.toString(2).padStart(8, "0"), inv = parseInt(bin.split("").reverse().join(""), 2);
    return { f, lam, dl, sin, th, I1, I2, L2, L3, fmin, Te, q, rap, N, Nmax, sv, rap2, N2, u2, th2, qth, bes, nmin, bits, t, taille, t4, pas, net, hotes, meme, bin, inv,
      ok11: P.fe >= fmin, ok12: L2 >= P.Lmin, ok13: qth <= P.res, ok14: t4 <= P.tmax };
  }
  /* valeurs retenues : angle lisible, conclusions nettes, arrondi de N sans ambiguïté, octet qui ne se lit pas pareil dans les deux sens */
  function valide(P, c) {
    const fr = (x) => x - Math.floor(x), un = (c.bin.match(/1/g) || []).length;
    return c.sin >= 0.17 && c.sin <= 0.88 && Math.abs(c.L2 - P.Lmin) >= 1.6 && Math.abs(c.L2 - P.Lmin) <= 11 && !(c.L2 < P.Lmin && c.L3 >= P.Lmin - 0.4 && c.L3 <= P.Lmin + 0.4)
      && loin(P.fe, c.fmin, 0.12) && P.fe / c.fmin >= 0.55 && P.fe / c.fmin <= 2.6 && P.u < 0.9 * P.VPE && fr(c.rap) > 0.15 && fr(c.rap) < 0.85 && fr(c.rap2) > 0.1
      && loin(c.qth, P.res, 0.09) && c.qth / P.res >= 0.2 && c.qth / P.res <= 4 && c.nmin <= 14 && c.nmin >= 8 && fr(Math.log2(c.bes)) > 0.04
      && un >= 3 && un <= 5 && c.inv !== P.oct && Math.abs(c.inv - P.oct) > 8 && c.t >= 8 && c.t <= 260 && loin(c.t4, P.tmax, 0.12) && c.t4 / P.tmax >= 0.4 && c.t4 / P.tmax <= 2.2
      && P.hr % c.pas > 1 && P.hr % c.pas < c.pas - 1 && P.hp % c.pas > 0 && P.hp % c.pas < c.pas - 1 && P.hr !== P.hp && P.hp < 254;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)], ent2 = (a, b) => a + Math.floor(rand() * (b - a + 1));
    for (let i = 0; i < 12000; i++) {
      const VPE = pick([3.3, 3.3, 5]);
      const P = { T: pick([2, 2.5, 4, 5]), dt: pick([4, 6, 8, 10, 12, 14]), b: pick([20, 24, 25, 30]), L1: pick([105, 108, 110, 112, 115, 118]), D: pick([100, 150, 200, 250, 300]), Lmin: pick([55, 60, 65, 70, 75]),
        fmax: pick([3, 4, 5, 6, 8]), fe: pick([8, 10, 12.5, 16, 20]), nb: pick([10, 12, 12]), VPE, u: ent2(60, VPE > 4 ? 440 : 290) / 100, s: pick([10, 20]), th: ent2(212, 278) / 10, res: pick([0.05, 0.1, 0.2, 0.25, 0.5]),
        oct: ent2(24, 190), no: pick([12, 16, 20, 24, 32]), deb: pick([1200, 2400, 4800, 9600]), dur: pick([5, 10, 15, 20]), d4: pick([64, 96, 128, 160, 200, 256]), tmax: pick([10, 15, 20, 30]),
        base: pick(["192.168.20", "192.168.1", "172.16.8", "10.0.5"]), m: pick([25, 26, 27]), hr: ent2(5, 250), hp: ent2(5, 250) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }
  const masque = (m) => "255.255.255." + (256 - Math.pow(2, 32 - m));

  /* ---------- figures ---------- */
  /* Figure 1 : la bouée, la baleine, le bateau, les falaises de Rurutu */
  function site() {
    let s = `<path d="M0 98V66L22 58L34 40L70 36L96 48L120 44L140 62L166 70L178 98Z" style="fill:var(--ink-3);fill-opacity:.16"/><path d="M0 66L22 58L34 40L70 36L96 48L120 44L140 62L166 70L178 98" class="v-thin"/><path d="M36 50v34M58 44v36M84 52v30M108 54v28M130 66v20" class="v-hatch"/>`;
    s += `<path d="M0 98H400V200H0Z" style="fill:var(--accent);fill-opacity:.08"/><path d="M0 98q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" class="v-ink" style="stroke-width:1.6"/>`;
    /* baleine à bosse */
    s += `<path d="M44 158C36 142 58 130 92 131C124 132 148 140 172 150L190 138C194 146 191 155 184 158C192 162 195 170 191 177L170 165C146 176 98 180 68 173C54 170 48 166 44 158Z" class="v-body"/><path d="M96 163C92 178 82 188 66 193C71 182 78 171 84 162Z" class="v-box"/><path d="M50 164C68 172 92 174 116 171M54 168C70 175 92 177 108 175" class="v-hatch" style="fill:none"/><path d="M136 137l8 -6l6 10" class="v-box"/><circle cx="60" cy="153" r="2.200" class="v-pt"/>`;
    s += `<path d="M38 140a26 26 0 0 0 -8 -22M30 146a40 40 0 0 0 -13 -34M198 128a22 22 0 0 1 14 14M202 116a36 36 0 0 1 24 22M206 104a50 50 0 0 1 32 30" class="v-el" style="stroke-width:1.6"/>`;
    /* bouée, câble et hydrophones */
    s += L(262, 106, 262, 150, "v-thin") + L(214, 150, 318, 150, "v-ink") + `<circle cx="222" cy="150" r="5" class="v-piv"/><circle cx="310" cy="150" r="5" class="v-piv"/>` + L(318, 150, 330, 194, "v-thin") + `<path d="M322 194h16" class="v-ink"/>`;
    s += `<path d="M242 90H282L275 108H249Z" style="fill:var(--warn);fill-opacity:.55;stroke:var(--ink);stroke-width:1.6"/>` + L(262, 90, 262, 34, "v-ink") + `<path d="M268 74L292 66L294 72L270 80Z" class="v-box"/><path d="M262 54H250L242 48V62L250 58" class="v-body"/><path d="M236 48a14 14 0 0 0 0 14M230 44a22 22 0 0 0 0 22" class="v-t" style="stroke-width:1.6"/><path d="M255 34a10 10 0 0 1 14 0M250 28a17 17 0 0 1 24 0" class="v-thin"/>`;
    /* bateau */
    s += `<path d="M334 88H394L386 102H344Z" class="v-body"/><path d="M352 88V74H372L378 88" class="v-box"/><circle cx="347" cy="80" r="4" class="v-box"/><path d="M347 84V88" class="v-ink"/>`;
    s += T(118, 118, "baleine à bosse", "v-ster", "middle") + T(300, 58, "bouée", "v-ster") + T(364, 66, "bateau", "v-ster", "middle") + T(222, 168, "H1", "v-smb", "middle") + T(310, 168, "H2", "v-smb", "middle") + T(266, 184, "deux hydrophones", "v-ster", "middle") + T(226, 38, "sirène", "v-ster", "end") + T(72, 28, "falaises de Rurutu", "v-ster", "middle");
    return svg("0 14 400 186", s, "Au large des falaises de Rurutu, une baleine à bosse chante sous l'eau ; une bouée porte une antenne, un panneau solaire et une sirène ; deux hydrophones, H1 et H2, pendent sous elle ; un bateau passe à côté");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L176 4 L176 16 L168 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Bouée d'écoute", "v-smb");
    s += b(12, 44, "écoute", ["Deux hydrophones", "et amplificateur"], 96) + b(148, 44, "carte", ["Microcontrôleur", "avec CAN"], 90) + b(276, 44, "radio", ["Émetteur radio", "et modem 4G"], 84);
    s += b(12, 128, "température", ["Capteur dans", "l'eau"], 96) + b(148, 128, "alimentation", ["Panneau solaire", "et batterie"], 90) + b(276, 128, "alerte", ["Sirène", ""], 84);
    s += L(108, 68, 146, 68, "v-thin", "k") + T(127, 62, "u", "v-ster", "middle") + L(238, 68, 274, 68, "v-thin", "k") + T(256, 62, "octets", "v-ster", "middle");
    s += `<path d="M108 152H126V80H146" class="v-thin" marker-end="url(#m-k)"/>` + T(118, 122, sub("u", "θ"), "v-ster", "end") + L(193, 128, 193, 94, "v-thin", "k") + T(199, 114, "U, I", "v-ster") + `<path d="M238 82H256V152H274" class="v-thin" marker-end="url(#m-k)"/>` + T(262, 122, "ordre", "v-ster");
    s += L(360, 68, 366, 68, "v-thin") + `<rect x="363" y="62" width="10" height="12" class="v-box"/>` + L(373, 68, 380, 68, "v-inf", "d") + `<rect x="381" y="44" width="19" height="48" class="v-box" style="stroke-dasharray:4 3"/><text transform="translate(394 68) rotate(-90)" class="v-ster" text-anchor="middle">terre</text>`;
    return svg("0 0 402 198", s, "Diagramme de blocs internes de la bouée : deux hydrophones et leur amplificateur envoient une tension u à la carte, qui la convertit en nombres ; la carte lit aussi un capteur de température ; elle envoie des octets à l'émetteur radio, vers la terre, et commande la sirène ; un panneau solaire et une batterie alimentent l'ensemble");
  }
  /* Figure 5 : les deux voies de l'enregistrement ; o.T : la période (A.1) ; o.dt : le retard (A.2) */
  function voies(P, o) {
    o = o || {}; const X = (t) => 40 + t * 8.5, t1 = 6, t2 = t1 + P.dt, A = 24, y1 = 52, y2 = 118; let s = "";
    for (let t = 0; t <= 40; t++) s += L(X(t), 20, X(t), 150, "v-grid");
    for (let t = 0; t <= 40; t += 4) s += L(X(t), 150, X(t), 154, "v-ink") + T(X(t), 165, String(t), "v-sm", "middle");
    s += L(X(0), 150, X(40) + 12, 150, "v-ink", "k") + T(X(40) + 12, 178, "t (ms)", "v-cap", "end");
    [[y1, t1, 1, "H1"], [y2, t2, 0.84, "H2"]].forEach(([y, t0, k, nom]) => {
      const p = [`${X(0).toFixed(1)},${y}`, `${X(t0).toFixed(1)},${y}`];
      for (let i = 1; i <= (40 - t0) * 6; i++) { const t = t0 + i / 6; p.push(`${X(t).toFixed(1)},${(y - A * k * Math.sin(2 * Math.PI * (t - t0) / P.T)).toFixed(1)}`); }
      s += L(X(0), y, X(40), y, "v-dash") + `<polyline points="${p.join(" ")}" class="v-curve"/>` + T(8, y + 4, nom, "v-lab");
    });
    if (o.T) {
      const k = P.T > 4 ? 3 : 5; s += L(X(t1), 14, X(t1), y1, "v-t") + L(X(t1 + k * P.T), 14, X(t1 + k * P.T), y1, "v-t") + `<line x1="${X(t1)}" y1="18" x2="${X(t1 + k * P.T)}" y2="18" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>` + T(X(t1 + k * P.T) + 5, 22, `${k} T = ${val(k * P.T)} ms`, "v-smb");
    }
    if (o.dt) {
      s += L(X(t1), y1, X(t1), 86, "v-t") + L(X(t2), 80, X(t2), y2, "v-t") + `<line x1="${X(t1)}" y1="84" x2="${X(t2)}" y2="84" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>` + T(X(t2) + 5, 88, `Δt = ${val(P.dt)} ms`, "v-smb");
    }
    return svg("0 8 400 176", s, `Tension de l'hydrophone H1, puis de l'hydrophone H2, au début d'un chant. Le signal de H1 commence à 6 millisecondes, celui de H2 à ${t2} millisecondes. La même oscillation se répète toutes les ${val(P.T)} millisecondes`);
  }
  /* Figure 6 : les fronts d'onde arrivent sur les deux hydrophones (vue de dessus, sans échelle) */
  function angle(P, o) {
    o = o || {}; const c = calc(P), a = 35 * Math.PI / 180, dx = Math.sin(a), dy = Math.cos(a), H1 = [104, 128], H2 = [304, 128], k = 200 * dx, K = [H2[0] - k * dx, H2[1] - k * dy]; let s = "";
    [-34, -68].forEach((d) => { const q = [H1[0] + d * dx, H1[1] + d * dy]; s += L(q[0] - 8 * dy, q[1] + 8 * dx, Math.min(q[0] + 118 * dy, 330), q[1] - 118 * dx, "v-dash"); });
    s += L(H1[0] - 96 * dx, H1[1] - 96 * dy, H1[0] - 9 * dx, H1[1] - 9 * dy, "v-el", "a") + L(H2[0] - 152 * dx, H2[1] - 152 * dy, H2[0] - 9 * dx, H2[1] - 9 * dy, "v-el", "a");
    s += L(H1[0], H1[1], K[0] + 16 * dy, K[1] - 16 * dx, "v-ink") + L(H1[0], H1[1], H2[0], H2[1], "v-ink") + `<path d="M${(K[0] - 9 * dy).toFixed(1)} ${(K[1] + 9 * dx).toFixed(1)}l${(9 * dx).toFixed(1)} ${(9 * dy).toFixed(1)}l${(9 * dy).toFixed(1)} ${(-9 * dx).toFixed(1)}" class="v-thin"/>`;
    s += `<line x1="${K[0].toFixed(1)}" y1="${K[1].toFixed(1)}" x2="${H2[0]}" y2="${H2[1]}" style="stroke:var(--coulomb);stroke-width:4;stroke-opacity:.55"/>` + T((K[0] + H2[0]) / 2 + 12, (K[1] + H2[1]) / 2, o.val ? `δ = ${n(c.dl)} m` : "δ", "v-lab c");
    s += `<path d="M${H1[0] + 46} ${H1[1]}A46 46 0 0 0 ${(H1[0] + 46 * dy).toFixed(1)} ${(H1[1] - 46 * dx).toFixed(1)}" class="v-cote"/>` + T(H1[0] + 52, H1[1] - 12, o.val ? `θ = ${n(c.th)}°` : "θ", "v-lab");
    s += `<circle cx="${H1[0]}" cy="${H1[1]}" r="6" class="v-piv"/><circle cx="${H2[0]}" cy="${H2[1]}" r="6" class="v-piv"/>` + T(H1[0] - 12, H1[1] + 5, "H1", "v-lab", "end") + T(H2[0] + 12, H2[1] + 5, "H2", "v-lab") + `<line x1="${H1[0]}" y1="156" x2="${H2[0]}" y2="156" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>` + L(H1[0], 138, H1[0], 162, "v-cote") + L(H2[0], 138, H2[0], 162, "v-cote") + T(204, 151, `b = ${ent(P.b)} m`, "v-smb", "middle");
    s += multi(6, 26, ["le son arrive", "de la baleine"], "v-ster", "start", 11) + T(K[0] + 26 * dy, K[1] - 26 * dx + 2, "front d'onde", "v-ster");
    return svg("0 0 400 168", s, `Vue de dessus : les fronts d'onde arrivent en biais sur les deux hydrophones, distants de ${P.b} mètres. Le front passe d'abord par H1 ; pour atteindre H2, le son parcourt encore la distance delta. Le front fait un angle thêta avec la droite H1 H2 ; il est perpendiculaire à la direction du son`);
  }
  /* Figure 7 : de la tension au nombre */
  function can(P) {
    let s = multi(48, 34, ["hydrophone", "et amplificateur"], "v-smb", "middle", 12) + multi(48, 98, ["capteur de", "température"], "v-smb", "middle", 12) + `<rect x="4" y="18" width="88" height="40" class="v-thin"/><rect x="4" y="82" width="88" height="40" class="v-thin"/>`;
    s += L(92, 38, 128, 38, "v-el", "a") + T(110, 31, "u", "v-lab a s", "middle") + L(92, 102, 128, 102, "v-el", "a") + T(110, 95, sub("u", "θ"), "v-lab a s", "middle");
    s += `<rect x="130" y="18" width="84" height="104" rx="4" class="v-body"/>` + multi(172, 52, ["CAN", `${P.nb} bits`, "pleine échelle", `${dec(P.VPE, 1)} V`], "v-smb", "middle", 14) + L(214, 70, 240, 70, "v-t", "c") + T(228, 62, "N", "v-lab c s", "middle");
    const x0 = 266, y0 = 122, w = 27, h = 21;
    s += L(x0, y0, 392, y0, "v-ink", "k") + L(x0, y0, x0, 14, "v-ink", "k") + T(392, y0 + 15, "tension", "v-cap", "end") + T(x0 + 6, 18, "N", "v-cap");
    let d = `M${x0} ${y0}`; for (let i = 1; i <= 4; i++) d += `H${x0 + i * w}V${y0 - i * h}`; s += `<path d="${d}H${x0 + 4.4 * w}" class="v-curve"/>`;
    for (let i = 1; i <= 4; i++) s += T(x0 - 5, y0 - i * h + 4, String(i), "v-sm", "end"); s += T(x0 - 5, y0 + 4, "0", "v-sm", "end");
    s += L(x0 + w, y0, x0 + w, y0 + 5, "v-ink") + T(x0 + w, y0 + 15, "q", "v-smb", "middle") + L(x0 + 2 * w, y0, x0 + 2 * w, y0 + 5, "v-ink") + T(x0 + 2 * w, y0 + 15, "2q", "v-smb", "middle");
    return svg("0 6 400 136", s, `Le convertisseur analogique numérique de la carte, ${P.nb} bits, pleine échelle ${dec(P.VPE, 1)} volts, reçoit la tension de l'hydrophone et celle du capteur de température. À droite, le début de sa caractéristique : le nombre N monte d'une unité chaque fois que la tension augmente d'un quantum q`);
  }
  /* Figure 8 : l'octet sur la ligne ; o.corr : les bits lus */
  function trame(P, o) {
    o = o || {}; const c = calc(P), b = c.bin.split("").reverse(), S = ["1", "0"].concat(b, ["1", "1"]), noms = ["repos", "start"].concat(b.map((_, i) => "D" + i), ["stop", "repos"]), w = 30, x0 = 22, H = 40, B = 84; let s = "", d = "";
    S.forEach((v, i) => { const y = v === "1" ? H : B; d += (i ? `L${x0 + i * w} ${y}` : `M${x0} ${y}`) + `H${x0 + (i + 1) * w}`; s += L(x0 + i * w, 24, x0 + i * w, 100, "v-dash") + T(x0 + (i + 0.5) * w, 113, noms[i], /^D/.test(noms[i]) ? "v-smb" : "v-ster", "middle"); if (o.corr && i > 1 && i < 10) s += T(x0 + (i + 0.5) * w, v === "1" ? 34 : 78, v, "v-lab c s", "middle"); });
    s += L(x0 + S.length * w, 24, x0 + S.length * w, 100, "v-dash") + `<path d="${d}" class="v-curve" style="stroke-linejoin:miter"/>` + T(16, H + 4, "1", "v-smb", "end") + T(16, B + 4, "0", "v-smb", "end") + L(300, 128, 386, 128, "v-thin", "k") + T(296, 132, "temps", "v-ster", "end");
    if (o.corr) s += T(22, 132, `D7 … D0 : ${c.bin.slice(0, 4)} ${c.bin.slice(4)}`, "v-smb");
    return svg("0 16 400 124", s, `Un octet sur la ligne : repos à 1, bit de start à 0, puis les huit bits de données dans l'ordre D0 à D7 : ${b.join(", ")}, et le bit de stop à 1`);
  }
  /* Figure 9 : le réseau du local */
  function reseau(P) {
    const pc = (x, nom, ip) => `<rect x="${x - 34}" y="86" width="68" height="34" rx="3" class="v-box"/><path d="M${x - 14} 128h28M${x} 120v8" class="v-ink"/>` + T(x, 107, nom, "v-smb", "middle") + T(x, 143, ip, "v-smb", "middle");
    let s = `<rect x="118" y="24" width="96" height="26" rx="3" class="v-body"/>` + T(166, 41, "commutateur", "v-smb", "middle") + `<rect x="282" y="20" width="76" height="34" rx="3" class="v-body"/>` + T(320, 41, "routeur", "v-smb", "middle") + L(214, 37, 282, 37, "v-ink") + L(358, 37, 384, 37, "v-inf", "d") + T(371, 28, "4G", "v-ster", "middle");
    s += L(140, 50, 76, 86, "v-ink") + L(192, 50, 256, 86, "v-ink") + pc(76, "récepteur", `${P.base}.${P.hr}`) + pc(256, "ordinateur", `${P.base}.${P.hp}`) + T(166, 143, "masque", "v-ster", "middle") + T(166, 156, masque(P.m), "v-smb", "middle");
    return svg("0 12 400 150", s, `Le réseau du local de l'association : le récepteur radio, d'adresse ${P.base}.${P.hr}, et l'ordinateur, d'adresse ${P.base}.${P.hp}, sont branchés sur un commutateur relié à un routeur ; le masque est ${masque(P.m)}`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.dt + P.L1 + P.oct + P.no + P.hr), Q = [], mV = (x) => n(x * 1000), kT = P.T > 4 ? 3 : 5;
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "phy-ondes", etape: 1, quoi: "période lue sur un enregistrement ; f = 1 / T ; longueur d'onde λ = v / f",
      q: `<p>Sur la voie H1 de la figure 5, mesurer la durée de plusieurs périodes, puis en déduire la période T du chant. Déterminer sa fréquence f, puis sa longueur d'onde λ dans l'eau (figure 4).</p>`,
      rep: `<p>${kT} périodes durent ${val(kT * P.T)} ms : ${F(`T = ${FRAC(val(kT * P.T), kT)} = ${val(P.T)} ms`)}. En mesurer plusieurs donne une valeur plus précise.</p><p>${F(`f = ${FRAC("1", "T")} = ${FRAC("1", `${val(P.T)}·10<sup>−3</sup>`)} = ${U(c.f, "Hz")}`)}.</p><p>${F(`λ = ${FRAC("v", "f")} = ${FRAC("1 500", n(c.f))} = ${U(c.lam, "m")}`)}.</p>`
        + `<figure>${voies(P, { T: true }).replace("<svg ", '<svg style="max-width:128mm" ')}<figcaption>Plusieurs périodes, mesurées sur la voie H1</figcaption></figure>`,
      ind: [{ t: `T = ${val(P.T)} ms, lue sur plusieurs périodes`, p: 0.5, champs: ["T"] }, { t: `f = 1 / T = ${n(c.f)} Hz (T en secondes)`, p: 0.5, champs: ["f"] }, { t: `λ = v / f = ${n(c.lam)} m`, p: 0.5, champs: ["lam"] }],
      champs: [nb("T", "T", "ms", P.T, { tol: 4 }), nb("f", "f", "Hz", c.f, { tol: 4 }), nb("lam", "λ", "m", c.lam, { tol: 4 })],
      err: `laisser T en millisecondes (${n(1 / P.T)} Hz) ; prendre la célérité du son dans l'air (${n(340 / c.f)} m) ; mesurer une demi-période.` });
    Q.push({ n: "A.2", pts: 1.5, notion: "phy-ondes", etape: 2, quoi: "retard entre deux capteurs : δ = v·Δt ; angle dans un triangle rectangle",
      q: `<p>Le son atteint H1, puis H2 avec un retard Δt. Lire Δt sur la figure 5. En déduire la distance δ que le son parcourt encore pour atteindre H2, puis l'angle θ de la figure 6. La carte sait ainsi de quel côté chante la baleine.</p>`,
      rep: `<p>Le signal commence à 6 ms sur H1 et à ${6 + P.dt} ms sur H2 : ${F(`Δt = ${val(P.dt)} ms`)}.</p><figure>${voies(P, { dt: true }).replace("<svg ", '<svg style="max-width:128mm" ')}<figcaption>Le retard entre les deux voies</figcaption></figure><p>${F(`δ = v·Δt = 1 500 × ${val(P.dt)}·10<sup>−3</sup> = ${U(c.dl, "m")}`)}.</p><p>Dans le triangle rectangle de la figure 6, b est l'hypoténuse : ${F(`sin θ = ${FRAC("δ", "b")} = ${FRAC(n(c.dl), I(P.b))} = ${n(c.sin)}`)}, donc ${F(`θ = ${n(c.th)}°`)}.</p>`
        + `<figure>${angle(P, { val: true }).replace("<svg ", '<svg style="max-width:122mm" ')}<figcaption>Le chemin en plus et l'angle</figcaption></figure>`,
      ind: [{ t: `Δt = ${val(P.dt)} ms, entre les deux débuts du signal`, p: 0.5, champs: ["dt"] }, { t: `δ = v·Δt = ${n(c.dl)} m`, p: 0.5, champs: ["dl"] }, { t: `sin θ = δ / b, θ = ${n(c.th)}°`, p: 0.5, champs: ["th"] }],
      champs: [nb("dt", "Δt", "ms", P.dt, { tol: 5 }), nb("dl", "δ", "m", c.dl, { tol: 5 }), nb("th", "θ", "°", c.th, { tol: 5 })],
      err: `diviser δ par 2, comme pour un écho : ici, le son ne fait pas d'aller-retour ; utiliser la tangente ou le cosinus (${n(Math.acos(c.sin) * 180 / Math.PI)}°) ; lire l'instant d'arrivée sur H2 (${6 + P.dt} ms) au lieu du retard.` });
    Q.push({ n: "A.3", pts: 2, notion: "phy-ondes", etape: 2, quoi: "niveau et intensité sonores : I = I₀·10^(L/10) ; source ponctuelle, I divisée par le carré de la distance",
      q: `<p>La sirène de la bouée produit un niveau sonore L<sub>1</sub> = ${I(P.L1)} dB à 1 m. Elle est assimilée à une source ponctuelle, et I<sub>0</sub> = 1,0·10<sup>−12</sup> W/m². Déterminer l'intensité sonore I<sub>1</sub> à 1 m, puis l'intensité I<sub>2</sub> à ${I(P.D)} m et le niveau sonore L<sub>2</sub> à cette distance.</p>`,
      rep: `<p>${F(`I<sub>1</sub> = I<sub>0</sub>·10<sup>L<sub>1</sub>/10</sup> = 1,0·10<sup>−12</sup> × 10<sup>${val(P.L1 / 10)}</sup> = ${U(c.I1, "W/m²")}`)}.</p><p>À ${I(P.D)} m, l'énergie se répartit sur une sphère de rayon ${I(P.D)} fois plus grand : l'intensité est divisée par ${I(P.D)}². ${F(`I<sub>2</sub> = ${FRAC(n(c.I1), `${I(P.D)}²`)} = ${n(c.I2 * 1e6)}·10<sup>−6</sup> W/m²`)}, soit ${U(c.I2 * 1e6, "µW/m²")}.</p><p>${F(`L<sub>2</sub> = 10·log${FRAC("I<sub>2</sub>", "I<sub>0</sub>")} = 10·log${FRAC(`${n(c.I2 * 1e6)}·10<sup>−6</sup>`, "1,0·10<sup>−12</sup>")} = ${U(c.L2, "dB")}`)}.</p>`,
      ind: [{ t: `I_1 = I_0·10^(L_1/10) = ${n(c.I1)} W/m²`, h: `I<sub>1</sub> = I<sub>0</sub>·10<sup>L<sub>1</sub>/10</sup> = ${n(c.I1)} W/m²`, p: 0.5, champs: ["I1"] }, { t: `I_2 = I_1 divisée par ${I(P.D)}² = ${n(c.I2 * 1e6)} µW/m²`, p: 0.75, champs: ["I2"] }, { t: `L_2 = 10·log(I_2 / I_0) = ${n(c.L2)} dB`, p: 0.75, champs: ["L2"] }],
      champs: [nb("I1", "I<sub>1</sub>", "W/m²", c.I1), nb("I2", "I<sub>2</sub>", "µW/m²", c.I2 * 1e6, { tol: 3 }), nb("L2", "L<sub>2</sub>", "dB", c.L2, { tol: 1 })],
      err: `diviser par la distance au lieu de son carré (${n(10 * Math.log10(c.I1 / P.D / I0))} dB) ; diviser les décibels par ${I(P.D)} ; oublier de repasser en décibels avec le logarithme.` });
    const o12 = ordre(["satisfaite : le niveau sonore dépasse le niveau exigé", "non satisfaite : le niveau sonore est trop faible à cette distance", "non satisfaite : la sirène est trop bruyante pour les baleines"], c.ok12 ? 0 : 1, graine);
    Q.push({ n: "A.4", pts: 1.5, notion: "phy-ondes", etape: 3, quoi: "deux sources identiques : + 3 dB ; conclure sur une exigence",
      q: `<p>Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées. L'association pense ajouter une deuxième sirène identique, à côté de la première : déterminer le niveau sonore L<sub>3</sub> obtenu à ${I(P.D)} m avec les deux.</p>`,
      rep: `<p>À ${I(P.D)} m, la sirène donne ${U(c.L2, "dB")}, ${c.ok12 ? "plus" : "moins"} que les ${I(P.Lmin)} dB demandés : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.</p><p>Avec deux sirènes, les intensités s'ajoutent : ${F(`L<sub>3</sub> = 10·log${FRAC(`2 × ${n(c.I2 * 1e6)}·10<sup>−6</sup>`, "1,0·10<sup>−12</sup>")} = ${U(c.L3, "dB")}`)}. C'est 3 dB de plus seulement, pas le double.${c.ok12 ? "" : c.L3 >= P.Lmin ? " Cela suffit, de justesse, pour respecter l'exigence." : " Cela ne suffit pas : il faut une sirène plus puissante."}</p>`,
      ind: [{ t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : le niveau sonore à ${I(P.D)} m (environ ${n(c.L2)} dB) comparé au niveau exigé (${I(P.Lmin)} dB)`, p: 0.5 }, { t: `L_3 = L_2 + 3 dB = ${n(c.L3)} dB : les intensités s'ajoutent`, p: 0.5, champs: ["L3"] }],
      champs: [ch("c12", "L'exigence 1.2 est…", o12), nb("L3", "L<sub>3</sub> avec deux sirènes", "dB", c.L3, { tol: 1 })],
      texte: "Conclusion sur l'exigence 1.2 : cite le niveau sonore calculé et le niveau exigé, puis compare-les.",
      err: `additionner les décibels (${n(2 * c.L2)} dB : le bruit d'un avion au décollage !) ; conclure sans citer les deux niveaux.` });

    /* Partie B */
    const o11 = ordre(["satisfaite : la carte lit au moins deux fois par période", "non satisfaite : la carte lit moins de deux fois par période", "satisfaite : la carte lit plus vite que 1 kHz"], c.ok11 ? 0 : 1, graine + 1);
    Q.push({ n: "B.1", pts: 1.5, notion: "info-numerisation", etape: 1, quoi: "fréquence d'échantillonnage : au moins deux lectures par période ; Te = 1 / fe",
      q: `<p>Les chants les plus aigus montent à ${val(P.fmax)} kHz. La carte lit la tension à la fréquence f<sub>e</sub> = ${val(P.fe)} kHz. Déterminer la durée T<sub>e</sub> entre deux lectures, puis la plus petite fréquence d'échantillonnage f<sub>min</sub> qui convient. Conclure vis-à-vis de l'exigence 1.1.</p>`,
      rep: `<p>${F(`T<sub>e</sub> = ${FRAC("1", "f<sub>e</sub>")} = ${FRAC("1", `${val(P.fe)}·10<sup>3</sup>`)} = ${U(c.Te, "µs")}`)}.</p><p>Il faut au moins deux lectures par période du son le plus aigu : ${F(`f<sub>min</sub> = 2 × ${val(P.fmax)} = ${val(c.fmin)} kHz`)}.</p><p>La carte lit à ${val(P.fe)} kHz, ${c.ok11 ? "plus" : "moins"} que ${val(c.fmin)} kHz : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.${c.ok11 ? "" : " Les sons les plus aigus seraient déformés."}</p>`,
      ind: [{ t: `T_e = 1 / f_e = ${n(c.Te)} µs`, p: 0.5, champs: ["Te"] }, { t: `f_min = 2 × ${val(P.fmax)} = ${val(c.fmin)} kHz`, p: 0.5, champs: ["fmin"] }, { t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"} : ${val(P.fe)} kHz comparés à ${val(c.fmin)} kHz`, p: 0.5, champs: ["c11"] }],
      champs: [nb("Te", "T<sub>e</sub>", "µs", c.Te), nb("fmin", "f<sub>min</sub>", "kHz", c.fmin), ch("c11", "L'exigence 1.1 est…", o11)],
      err: `comparer f<sub>e</sub> à ${val(P.fmax)} kHz, sans le facteur 2 ; se tromper d'unité pour T<sub>e</sub> (1 µs = 10<sup>−6</sup> s).` });
    Q.push({ n: "B.2", pts: 2, notion: "info-numerisation", etape: 2, quoi: "quantum q = V_PE / 2^n ; nombre N : partie entière de u / q ; N maximal",
      q: `<p>Déterminer le quantum q du convertisseur (figure 7), en millivolts. À un instant, la tension de l'hydrophone amplifiée vaut u = ${d(P.u, 2)} V : déterminer le nombre N lu par la carte. Donner aussi le plus grand nombre N<sub>max</sub> qu'elle peut lire.</p>`,
      rep: `<p>${F(`q = ${FRAC("V<sub>PE</sub>", `2<sup>${P.nb}</sup>`)} = ${FRAC(d(P.VPE, 1), I(c.Nmax + 1))} = ${n(c.q * 1000)}·10<sup>−3</sup> V`)}, soit ${mV(c.q)} mV.</p><p>${F(`${FRAC("u", "q")} = ${FRAC(d(P.u, 2), `${n(c.q * 1000, 5)}·10<sup>−3</sup>`)} = ${val(Math.floor(c.rap * 10) / 10)}`)} : on garde la partie entière, <b>N = ${I(c.N)}</b>.</p><p>Sur ${P.nb} bits, on compte de 0 à ${F(`N<sub>max</sub> = 2<sup>${P.nb}</sup> − 1 = ${I(c.Nmax)}`)}.</p>`,
      ind: [{ t: `q = V_PE / 2^${P.nb} = ${mV(c.q)} mV`, h: `q = V<sub>PE</sub> divisée par 2<sup>${P.nb}</sup> = ${mV(c.q)} mV`, p: 0.75, champs: ["q"] }, { t: `N = partie entière de u / q = ${I(c.N)}`, p: 0.75, champs: ["N"] }, { t: `N_max = ${I(c.Nmax)}`, p: 0.5, champs: ["Nmax"] }],
      champs: [nb("q", "q", "mV", c.q * 1000), nb("N", "N", "", c.N, { abs: 1 }), nb("Nmax", "N<sub>max</sub>", "", c.Nmax, { abs: 0 })],
      err: `confondre le nombre de valeurs (${I(c.Nmax + 1)}) et la plus grande (${I(c.Nmax)}) ; calculer N avec un quantum trop arrondi : garder la valeur exacte dans la calculatrice ; arrondir au lieu de couper la partie décimale.` });
    Q.push({ n: "B.3", pts: 1.5, notion: "info-numerisation", etape: 2, quoi: "du nombre N à la grandeur : u = N·q, puis la sensibilité du capteur",
      q: `<p>Le même convertisseur lit aussi le capteur de température de l'eau (figure 4). La carte lit N<sub>θ</sub> = ${I(c.N2)}. Déterminer la tension u<sub>θ</sub> du capteur, puis la température θ de l'eau.</p>`,
      rep: `<p>${F(`u<sub>θ</sub> = N<sub>θ</sub>·q = ${I(c.N2)} × ${n(c.q * 1000, 5)}·10<sup>−3</sup> = ${U(c.u2, "V")}`)}.</p><p>Le capteur donne ${I(P.s)} mV par degré : ${F(`θ = ${FRAC(mV(c.u2), I(P.s))} = ${U(c.th2, "°C")}`)}.</p>`,
      ind: [{ t: `u_θ = N·q = ${n(c.u2)} V`, p: 0.75, champs: ["u2"] }, { t: `θ = u_θ / sensibilité = ${n(c.th2)} °C`, p: 0.75, champs: ["th2"] }],
      champs: [nb("u2", "u<sub>θ</sub>", "V", c.u2), nb("th2", "θ", "°C", c.th2)],
      err: `diviser N par q ; laisser des volts devant une sensibilité en mV/°C (${n(c.u2 / P.s)} °C) ; prendre N pour la température.` });
    const o13 = ordre(["satisfaite : la carte voit des variations plus petites que celle exigée", "non satisfaite : la carte ne voit pas une variation aussi petite", "satisfaite : le quantum en volts est plus petit que la valeur exigée"], c.ok13 ? 0 : 1, graine + 2);
    Q.push({ n: "B.4", pts: 2, notion: "info-numerisation", etape: 3, quoi: "résolution en grandeur physique ; nombre de bits minimal ; conclusion rédigée",
      q: `<p>Déterminer la plus petite variation de température Δθ que la carte peut voir. Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées. Donner enfin le plus petit nombre de bits n<sub>min</sub> qui permet de respecter cette exigence, avec la même pleine échelle.</p>`,
      rep: `<p>Une marche du convertisseur vaut q = ${mV(c.q)} mV : ${F(`Δθ = ${FRAC(mV(c.q), I(P.s))} = ${U(c.qth, "°C")}`)}.</p><p>${U(c.qth, "°C")}, c'est ${c.ok13 ? "plus petit" : "plus grand"} que les ${val(P.res)} °C exigés : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.</p><p>Il faut ${F(`2<sup>n</sup> ≥ ${FRAC(d(P.VPE, 1), `${n(c.sv)} × ${val(P.res)}`)} = ${n(c.bes, 4)}`)} : 2<sup>${c.nmin - 1}</sup> = ${I(Math.pow(2, c.nmin - 1))} ne suffit pas, 2<sup>${c.nmin}</sup> = ${I(Math.pow(2, c.nmin))} convient. <b>n<sub>min</sub> = ${c.nmin} bits</b>.</p>`,
      ind: [{ t: `Δθ = q / sensibilité = ${n(c.qth)} °C`, p: 0.5, champs: ["qth"] }, { t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la plus petite variation vue (environ ${n(c.qth)} °C) comparée à la variation exigée (${val(P.res)} °C)`, p: 0.5 }, { t: `n_min = ${c.nmin} bits`, p: 0.5, champs: ["nmin"] }],
      champs: [nb("qth", "Δθ", "°C", c.qth, { tol: 3 }), ch("c13", "L'exigence 1.3 est…", o13), nb("nmin", "n<sub>min</sub>", "bits", c.nmin, { abs: 0 })],
      texte: "Conclusion sur l'exigence 1.3 : cite la plus petite variation de température visible et celle qui est exigée, puis compare-les.",
      err: `multiplier q par la sensibilité au lieu de diviser ; comparer des volts à des degrés ; conclure à l'envers : une résolution est meilleure quand elle est plus petite.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "info-transmission", etape: 1, quoi: "lire une trame 8N1 : D0 en premier ; binaire, puis décimal",
      q: `<p>La figure 8 montre un octet du message : le nombre de chants entendus pendant la dernière heure. Écrire cet octet en binaire, poids fort à gauche, puis en décimal.</p>`,
      rep: `<p>Après le bit de start, la ligne donne ${c.bin.split("").reverse().join(" ")} : D0 passe en premier. On réécrit de D7 à D0 : <b>${c.bin.slice(0, 4)} ${c.bin.slice(4)}</b>.</p><p>${F(`${c.bin.split("").map((b, i) => (b === "1" ? Math.pow(2, 7 - i) : 0)).filter(Boolean).join(" + ")} = ${I(P.oct)}`)} : ${I(P.oct)} chants dans l'heure.</p>`
        + `<figure>${trame(P, { corr: true }).replace("<svg ", '<svg style="max-width:126mm" ')}<figcaption>Les bits lus sur la ligne</figcaption></figure>`,
      ind: [{ t: `Octet : ${c.bin.slice(0, 4)} ${c.bin.slice(4)}, de D7 à D0`, p: 0.75, champs: ["bin"] }, { t: `Valeur décimale : ${I(P.oct)}`, p: 0.75, champs: ["dec"] }],
      champs: [{ id: "bin", type: "code", lab: "Octet en binaire (D7 à D0)", pre: "", post: "", acc: [c.bin], compact: true, binaire: true }, nb("dec", "Valeur en décimal", "", P.oct, { abs: 0 })],
      err: `lire l'octet dans l'ordre du chronogramme (${c.bin.split("").reverse().join("")}, soit ${I(c.inv)}) : le premier bit après le start est D0, le poids faible ; compter le bit de start parmi les données.` });
    Q.push({ n: "C.2", pts: 1.5, notion: "info-transmission", etape: 2, quoi: "durée d'un message 8N1 : dix bits par octet",
      q: `<p>Le message complet de la bouée compte ${P.no} octets, envoyés par radio au débit de ${I(P.deb)} bit/s, au format 8N1. Déterminer le nombre N<sub>b</sub> de bits envoyés, puis la durée t<sub>m</sub> du message.</p>`,
      rep: `<p>En 8N1, chaque octet occupe 10 bits : 1 start, 8 données, 1 stop. ${F(`N<sub>b</sub> = ${P.no} × 10 = ${I(c.bits)} bits`)}.</p><p>${F(`t<sub>m</sub> = ${FRAC("N<sub>b</sub>", "D")} = ${FRAC(I(c.bits), I(P.deb))} = ${n(c.t / 1000)} s`)}, soit ${U(c.t, "ms")}.</p>`,
      ind: [{ t: `N_b = ${P.no} × 10 = ${I(c.bits)} bits`, p: 0.75, champs: ["Nb"] }, { t: `t_m = N_b / D = ${n(c.t)} ms`, p: 0.75, champs: ["tm"] }],
      champs: [nb("Nb", "N<sub>b</sub>", "bits", c.bits, { abs: 0 }), nb("tm", "t<sub>m</sub>", "ms", c.t)],
      err: `compter 8 bits par octet (${n(8 * P.no / P.deb * 1000)} ms) : le start et le stop voyagent aussi ; multiplier par le débit.` });
    const o14 = ordre(["satisfaite : l'extrait arrive assez vite", "non satisfaite : l'extrait met trop de temps"], c.ok14 ? 0 : 1, graine + 3);
    Q.push({ n: "C.3", pts: 2, notion: "info-transmission", etape: 3, quoi: "taille d'un fichier en octets, durée d'envoi : 8 bits par octet ; conclusion rédigée",
      q: `<p>Toutes les heures, la bouée envoie aussi un extrait sonore de ${P.dur} s par le réseau 4G, au débit de ${I(P.d4)} kbit/s. Le son est lu ${I(P.fe * 1000)} fois par seconde, et chaque nombre est rangé sur 2 octets. Déterminer la taille M de l'extrait, en kilooctets, puis la durée t<sub>x</sub> de l'envoi. Conclure vis-à-vis de l'exigence 1.4 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`M = ${I(P.fe * 1000)} × ${P.dur} × 2 = ${I(c.taille)} octets = ${n(c.taille / 1000)} ko`)}.</p><p>Un octet compte 8 bits : ${F(`t<sub>x</sub> = ${FRAC(`8 × ${I(c.taille)}`, `${I(P.d4)}·10<sup>3</sup>`)} = ${U(c.t4, "s")}`)}.</p><p>${U(c.t4, "s")}, c'est ${c.ok14 ? "moins" : "plus"} que les ${I(P.tmax)} s exigées : <b>l'exigence 1.4 ${c.ok14 ? "est" : "n'est pas"} satisfaite</b>.${c.ok14 ? "" : " On peut raccourcir l'extrait ou compresser le son."}</p>`,
      ind: [{ t: `M = ${n(c.taille / 1000)} ko`, p: 0.5, champs: ["M"] }, { t: `t_x = 8 × M / D = ${n(c.t4)} s`, p: 0.5, champs: ["tx"] }, { t: `Exigence 1.4 ${c.ok14 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c14"] }, { t: `Conclusion rédigée : la durée d'envoi (environ ${n(c.t4)} s) comparée à la durée exigée (${I(P.tmax)} s)`, p: 0.5 }],
      champs: [nb("M", "M", "ko", c.taille / 1000), nb("tx", "t<sub>x</sub>", "s", c.t4), ch("c14", "L'exigence 1.4 est…", o14)],
      texte: "Conclusion sur l'exigence 1.4 : cite la durée d'envoi calculée et la durée exigée, puis compare-les.",
      err: `oublier que le débit est en bits (${n(c.t4 / 8)} s) ; oublier les 2 octets par lecture ; lire « kbit/s » comme des bits par seconde.` });
    const oR = ordre(["directement, par le commutateur : ils sont dans le même réseau", "seulement par le routeur : ils ne sont pas dans le même réseau"], c.meme ? 0 : 1, graine + 4);
    Q.push({ n: "C.4", pts: 1.5, notion: "info-transmission", etape: 3, quoi: "adresse du réseau avec un masque qui coupe un octet ; nombre d'appareils ; commutateur ou routeur",
      q: `<p>Au local de l'association, le récepteur radio et l'ordinateur ont les adresses de la figure 9. Déterminer l'adresse du réseau du récepteur, puis le nombre d'appareils que ce réseau peut accueillir. Dire enfin si l'ordinateur peut joindre directement le récepteur.</p>`,
      rep: `<p>Le masque ${masque(P.m)} laisse ${32 - P.m} bits à 0 : les réseaux vont de ${c.pas} en ${c.pas} (0, ${c.pas}${c.pas < 128 ? `, ${2 * c.pas}…` : ""}). ${P.hr} est entre ${c.net} et ${c.net + c.pas - 1} : le réseau est <b>${P.base}.${c.net}</b>.</p><p>${F(`2<sup>${32 - P.m}</sup> − 2 = ${c.hotes} appareils`)} : on retire l'adresse du réseau et celle de diffusion.</p><p>L'ordinateur (${P.hp}) est ${c.meme ? `aussi entre ${c.net} et ${c.net + c.pas - 1} : il est dans le même réseau, le commutateur suffit` : `dans un autre réseau (${P.base}.${Math.floor(P.hp / c.pas) * c.pas}) : il doit passer par le routeur`}.</p>`,
      ind: [{ t: `Adresse du réseau : ${P.base}.${c.net}`, p: 0.5, champs: ["net"] }, { t: `2^${32 - P.m} − 2 = ${c.hotes} appareils`, h: `2<sup>${32 - P.m}</sup> − 2 = ${c.hotes} appareils`, p: 0.5, champs: ["hot"] }, { t: c.meme ? "Même réseau : le commutateur suffit" : "Réseaux différents : il faut le routeur", p: 0.5, champs: ["rou"] }],
      champs: [{ id: "net", type: "code", lab: "Adresse du réseau", pre: "", post: "", acc: [`${P.base}.${c.net}`, `${P.base}.${c.net}/${P.m}`], compact: true }, nb("hot", "Nombre d'appareils possibles", "", c.hotes, { abs: 0 }), ch("rou", "L'ordinateur joint le récepteur…", oR)],
      err: `répondre ${P.base}.0 sans regarder le masque ; oublier de retirer les deux adresses réservées (${c.pas}) ; croire que deux appareils branchés sur le même commutateur sont forcément dans le même réseau.` });
    O.finir(Q);

    const DS = {
      n: 8, libelle: "DS 08 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 08", semaine: "Semaine 8", duree: "1 h",
      titre: "Bouée d'écoute des baleines de Rurutu", theme: "Ondes, numérisation et réseaux",
      notions: ["phy-ondes", "info-numerisation", "info-transmission"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – La bouée d'écoute au large de Rurutu", 145)
        + `<p>De juillet à octobre, des baleines à bosse viennent près des côtes de Rurutu, aux Australes, pour mettre bas. Les mâles chantent sous l'eau. Une association veut les compter et prévenir les bateaux qui s'approchent trop, sans déranger les animaux.</p>
<p>Elle a mis à l'eau une bouée (figure 1). Deux hydrophones, des micros étanches, captent les chants. Une carte les transforme en nombres, compte les chants et cherche de quel côté se trouve la baleine. Elle envoie ses résultats à terre par radio et déclenche une sirène quand une baleine est toute proche. La figure 2 donne les exigences de la bouée, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Écouter", "les baleines"], txt: "Compter les chants et prévenir les bateaux, sans émettre de son dans l'eau" }, [
          ["Enregistrement", "1.1", `Lire la tension au moins deux fois par période, pour les sons jusqu'à ${val(P.fmax)}\u00a0kHz`],
          ["Alerte des bateaux", "1.2", `Produire au moins ${I(P.Lmin)}\u00a0dB à ${I(P.D)}\u00a0m, pour couvrir le bruit d'un moteur`],
          ["Température", "1.3", `Voir une variation de ${val(P.res)}\u00a0°C de la température de l'eau`],
          ["Extrait sonore", "1.4", `Envoyer à terre un extrait de ${P.dur}\u00a0s en moins de ${I(P.tmax)}\u00a0s`],
          ["Autonomie", "1.5", "Fonctionner cinq jours sans soleil"]], "Diagramme des exigences : l'exigence 1, écouter les baleines, est décomposée en enregistrement (1.1), alerte des bateaux (1.2), température (1.3), extrait sonore (1.4) et autonomie (1.5)"), "Figure 2 – Diagramme des exigences de la bouée (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes de la bouée", 140)
        + O.caracteristiques([
          ["Milieu", [["Célérité du son dans l'eau de mer", "1 500 m/s"]]],
          ["Hydrophones", [["Distance b entre H1 et H2", `${I(P.b)} m`]]],
          ["Sirène", [["Niveau sonore à 1 m", `${I(P.L1)} dB`]]],
          ["Convertisseur (CAN) de la carte", [["Nombre de bits", `${P.nb} bits`], [`Pleine échelle V<sub>PE</sub>`, `${d(P.VPE, 1)} V`], ["Fréquence d'échantillonnage", `${val(P.fe)} kHz`]]],
          ["Capteur de température", [["Sensibilité", `${I(P.s)} mV/°C`]]],
          ["Liaison radio", [["Format des octets", "8N1"], ["Débit", `${I(P.deb)} bit/s`]]]], "Figure 4 – Caractéristiques de la bouée"),
      parties: [
        { titre: "Partie A · Écouter, puis prévenir",
          objectif: "L'objectif de cette partie est d'étudier le chant reçu par les deux hydrophones, puis de vérifier que la sirène s'entend assez loin (exigence 1.2).",
          intro: `<p>La figure 5 montre les tensions des deux hydrophones au début d'un chant. La baleine est loin : les ondes qui arrivent sur la bouée sont presque planes. La figure 6 montre cette arrivée, vue de dessus.</p>`
            + fig(voies(P), "Figure 5 – Tensions des deux hydrophones au début d'un chant", 135) + fig(angle(P), "Figure 6 – Arrivée des ondes sur les hydrophones, vue de dessus (sans échelle)", 128), questions: Q.slice(0, 4) },
        { titre: "Partie B · Du signal aux nombres",
          objectif: "L'objectif de cette partie est de vérifier que la carte lit assez souvent (exigence 1.1) et assez finement (exigence 1.3).",
          intro: `<p>La carte convertit en nombres la tension des hydrophones et celle du capteur de température (figure 7).</p>` + fig(can(P), "Figure 7 – Le convertisseur analogique numérique de la carte", 138), questions: Q.slice(4, 8) },
        { titre: "Partie C · Du large jusqu'au local",
          objectif: "L'objectif de cette partie est de lire un message de la bouée, puis de vérifier la durée d'envoi d'un extrait sonore (exigence 1.4).",
          intro: `<p>Les résultats partent par radio, octet par octet (figure 8). Au local de l'association, le récepteur est relié à un ordinateur par un petit réseau (figure 9).</p>` + fig(trame(P), "Figure 8 – Un octet du message, sur la ligne", 130) + fig(reseau(P), "Figure 9 – Le réseau du local", 128), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds08", ds: "DS 08", module: "dsb-ds08", titre: "Bouée d'écoute des baleines de Rurutu", duree_min: 60,
    notions: ["phy-ondes", "info-numerisation", "info-transmission"], REF, make, tirage, prep: "ds08",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (q.n === "A.2" ? angle(P) : /^A/.test(q.n) ? voies(P) : /^B/.test(q.n) ? can(P) : q.n === "C.4" ? reseau(P) : trame(P)) });
})();
