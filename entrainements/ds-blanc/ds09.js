/* =====================================================================
   DS n° 9 BLANC · « Dynamique et gravitation » : l'antenne qui suit un petit satellite, sur le toit d'un lycée (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, gravitation (force et champ en altitude, vitesse sur l'orbite, période, nombre de tours par jour) ;
   partie B, dynamique en rotation (accélération angulaire, ΣM = J·α, couple du moteur à travers un réducteur, puissance) ;
   partie C, dynamique en translation sur une rampe (projection du poids, ΣF = m·a, couple du tambour, tension du câble).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, ground, cote, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const G = 6.67e-11, MT = 5.97e24, RT = 6370, g0 = 9.81;
  const REF = { h: 550, ms: 4, Nmin: 14,
    wd: 20, ta: 1, J: 12, Cr: 8, k: 60, er: 0.75, Cmax: 0.25,
    m: 160, be: 60, v: 0.4, td: 0.4, f: 60, R: 60, Tmax: 1800 };

  function calc(P) {
    const r = (RT + P.h) * 1000, gh = G * MT / (r * r), Fg = P.ms * gh, v = Math.sqrt(G * MT / r), Ts = 2 * Math.PI * r / v, Tm = Ts / 60, N = 86400 / Ts;
    const w = P.wd * Math.PI / 180, al = w / P.ta, Ja = P.J * al, C = P.Cr + Ja, Cm = C / (P.k * P.er), wm = P.k * w, Nm = wm * 60 / (2 * Math.PI), Pm = Cm * wm, amax = (P.Cmax * P.k * P.er - P.Cr) / P.J, tmin = w / amax;
    const a = P.v / P.td, Po = P.m * g0, sb = Math.sin(P.be * Math.PI / 180), Px = Po * sb, Ta = P.m * a + Px + P.f, T0 = Px + P.f, Ct = Ta * P.R / 1000, Pt = Ta * P.v, T2 = Ta + P.m * a;
    return { r, gh, Fg, v, Ts, Tm, N, w, al, Ja, C, Cm, wm, Nm, Pm, amax, tmin, a, Po, sb, Px, Ta, T0, Ct, Pt, T2, ok11: N >= P.Nmin, ok12: Cm <= P.Cmax, ok13: Ta <= P.Tmax };
  }
  /* valeurs retenues : conclusions nettes, efforts vraisemblables */
  function valide(P, c) {
    return Math.abs(c.N - P.Nmin) >= 0.25 && Math.abs(c.N - P.Nmin) <= 2.2 && loin(c.Cm, P.Cmax, 0.08) && c.Cm / P.Cmax >= 0.55 && c.Cm / P.Cmax <= 1.6 && c.amax * P.J >= 0.25 * P.Cr && c.tmin <= 6 && c.tmin >= 0.08 && loin(c.tmin, P.ta, 0.12)
      && c.Ja >= 0.2 * P.Cr && c.Ja <= 2.5 * P.Cr && c.a >= 0.6 && c.a <= 2.5 && loin(c.Ta, P.Tmax, 0.05) && c.Ta / P.Tmax >= 0.7 && c.Ta / P.Tmax <= 1.35 && P.m * c.a >= 0.06 * c.Ta;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 12000; i++) {
      const P = { h: pick([400, 450, 500, 550, 600, 650, 700, 800, 900, 1000, 1200]), ms: pick([1.3, 2, 3, 4, 6, 8, 12]), Nmin: pick([13, 14, 15]),
        wd: pick([10, 12, 15, 18, 20, 24, 25, 30]), ta: pick([0.5, 0.6, 0.8, 1, 1.2, 1.5, 2]), J: pick([8, 10, 12, 15, 18, 20]), Cr: pick([5, 6, 8, 10, 12, 15]), k: pick([40, 50, 60, 80, 100]), er: pick([0.7, 0.75, 0.8, 0.85]), Cmax: pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5]),
        m: pick([120, 140, 150, 160, 180, 200]), be: pick([50, 55, 60, 65, 70]), v: pick([0.25, 0.3, 0.4, 0.5, 0.6]), td: pick([0.2, 0.25, 0.3, 0.4, 0.5]), f: pick([40, 50, 60, 80, 100]), R: pick([40, 50, 60, 70, 80]), Tmax: pick([1200, 1400, 1600, 1800, 2000, 2200]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const parabole = (x, y, k = 1, a = -38) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-4 0L-7 22H7L4 0Z" class="v-box"/><g transform="rotate(${a})"><path d="M-26 -6A28 28 0 0 0 26 -6Q0 -14 -26 -6Z" class="v-body"/><path d="M-26 -6Q0 -14 26 -6" class="v-thin"/><path d="M0 -10V-32M-18 -8L0 -32L18 -8" class="v-thin"/><circle cx="0" cy="-33" r="3" class="v-pt"/></g><circle cx="0" cy="0" r="4" class="v-piv"/></g>`;
  const satellite = (x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><rect x="-8" y="-14" width="16" height="28" class="v-box"/><path d="M-8 -5H8M-8 5H8" class="v-thin"/><rect x="-40" y="-9" width="28" height="18" class="v-body"/><rect x="12" y="-9" width="28" height="18" class="v-body"/><path d="M-12 0H-8M8 0H12M-31 -9V9M-21 -9V9M21 -9V9M31 -9V9M-40 0H-12M12 0H40" class="v-thin"/><path d="M0 14V22" class="v-ink"/></g>`;
  /* Figure 1 : le lycée, l'antenne sur le toit, la rampe, le satellite */
  function site() {
    let s = `<path d="M0 118L30 84L52 100L92 52L112 78L132 56L160 92L198 74L240 110L400 96V178H0Z" style="fill:var(--ink-3);fill-opacity:.10"/><path d="M0 118L30 84L52 100L92 52L112 78L132 56L160 92L198 74L240 110" class="v-thin" style="stroke:var(--ink-3)"/><path d="M0 76Q150 6 400 40" class="v-dash"/>`;
    s += satellite(88, 44, 0.86, -14) + `<path d="M116 62a30 30 0 0 1 -8 14M126 66a42 42 0 0 1 -12 20M136 70a54 54 0 0 1 -15 26" class="v-el" style="stroke-width:1.6"/>`;
    s += `<rect x="236" y="92" width="150" height="86" class="v-box"/><path d="M230 92H392" class="v-ink" style="stroke-width:3"/>` + [252, 288, 324, 354].map((x) => `<rect x="${x}" y="104" width="22" height="20" class="v-body"/>`).join("") + [252, 324, 354].map((x) => `<rect x="${x}" y="140" width="22" height="20" class="v-body"/>`).join("") + `<rect x="288" y="140" width="24" height="38" class="v-body"/>` + parabole(338, 68, 1.05, -46);
    s += `<path d="M168 178L234 78M176 180L241 82" class="v-ink"/>` + [0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((t) => L(168 + 66 * t, 178 - 100 * t, 175 + 66 * t, 181 - 100 * t, "v-thin")).join("") + `<g transform="translate(197 134) rotate(-56.6)"><rect x="-17" y="-30" width="34" height="24" class="v-body"/><path d="M-17 -30L17 -6M17 -30L-17 -6" class="v-hatch"/><circle cx="-11" cy="-3" r="4" class="v-wheel"/><circle cx="11" cy="-3" r="4" class="v-wheel"/></g>` + L(206, 116, 236, 72, "v-ink") + `<circle cx="244" cy="70" r="9" class="v-wheel"/><circle cx="244" cy="70" r="2.500" class="v-pt"/><path d="M244 79V92" class="v-ink"/>`;
    s += ground(4, 396, 178) + T(36, 28, "nanosatellite", "v-ster") + T(397, 56, "antenne", "v-ster", "end") + T(262, 62, "treuil", "v-ster") + multi(120, 132, ["rampe et", "chariot"], "v-ster", "middle", 11) + T(311, 134, "lycée", "v-ster", "middle");
    return svg("0 14 400 176", s, "Un nanosatellite passe dans le ciel. Sur le toit d'un lycée, une antenne parabolique tournée vers lui. Le long de la façade, une rampe inclinée : un treuil, sur le toit, tire un chariot chargé d'une caisse");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L190 4 L190 16 L182 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Station de suivi", "v-smb");
    s += b(12, 44, "calculateur", ["Prévoit le", "passage"]) + b(142, 44, "variateur", ["Commande du", "moteur"]) + b(272, 44, "moteur", ["Moteur", "d'azimut"]);
    s += b(12, 128, "récepteur", ["Récepteur radio", ""]) + b(142, 128, "antenne", ["Parabole et", "axe vertical"]) + b(272, 128, "réducteur", ["Réducteur", "à engrenages"]);
    s += L(100, 68, 140, 68, "v-thin", "k") + T(120, 62, "ordre", "v-ster", "middle") + L(230, 68, 270, 68, "v-thin", "k") + T(250, 62, "U, I", "v-ster", "middle") + L(316, 92, 316, 126, "v-thin", "k") + T(322, 112, "C, ω", "v-ster") + L(272, 152, 232, 152, "v-thin", "k") + T(252, 146, "C, ω", "v-ster", "middle") + L(142, 152, 102, 152, "v-thin", "k") + T(121, 146, "signal", "v-ster", "middle") + L(56, 128, 56, 94, "v-thin", "k") + T(62, 114, "photos", "v-ster");
    s += L(186, 176, 186, 188, "v-thin") + `<rect x="180" y="188" width="12" height="10" class="v-box"/>` + T(198, 187, "ondes radio du satellite", "v-ster");
    return svg("0 0 402 202", s, "Diagramme de blocs internes de la station : le calculateur prévoit le passage du satellite et commande le variateur, qui alimente le moteur d'azimut ; le moteur entraîne l'antenne à travers un réducteur ; l'antenne reçoit les ondes du satellite et envoie le signal au récepteur, qui rend les photos au calculateur");
  }
  /* Figure 5 : l'orbite ; o.corr : la force et la base de Frenet */
  function orbite(P, o) {
    o = o || {}; const ox = 130, oy = 206, R = 88, r = 146, a = 58 * Math.PI / 180, sx = ox + r * Math.cos(a), sy = oy - r * Math.sin(a), tx = -Math.sin(a), ty = -Math.cos(a); let s = "";
    s += `<circle cx="${ox}" cy="${oy}" r="${R}" class="v-body"/><path d="M96 158q16 -8 26 4t24 2q14 -10 26 0M112 190q18 6 30 -4t34 6" class="v-hatch" style="fill:none"/><circle cx="${ox}" cy="${oy}" r="${r}" style="fill:none" class="v-dash"/>`;
    s += L(ox, oy, ox + R * Math.cos(a), oy - R * Math.sin(a), "v-thin") + L(ox + R * Math.cos(a), oy - R * Math.sin(a), sx, sy, "v-t") + T(ox + 34, oy - 30, "R", "v-lab") + (o.corr ? "" : T(ox + 74, oy - 98, "h", "v-lab c"));
    s += satellite(sx, sy, 0.62, 32);
    s += L(sx + 10 * tx, sy + 10 * ty, sx + 62 * tx, sy + 62 * ty, "v-el", "a") + T(sx + 66 * tx - 4, sy + 66 * ty + 2, "v", "v-lab a", "end") + T(sx + 24, sy + 4, "satellite", "v-ster") + T(36, 62, "orbite circulaire", "v-ster", "middle") + T(ox - 52, oy - 22, "Terre", "v-ster", "middle");
    if (o.corr) s += L(sx - 14 * Math.cos(a), sy + 14 * Math.sin(a), sx - 50 * Math.cos(a), sy + 50 * Math.sin(a), "v-t", "c") + T(sx - 50 * Math.cos(a) - 8, sy + 50 * Math.sin(a) - 2, "F", "v-lab c", "end");
    s += multi(290, 112, ["Terre : R = 6 370 km", `altitude : h = ${ent(P.h)} km`, "orbite : r = R + h"], "v-sm", "start", 16);
    return svg("0 34 400 166", s, `Le satellite sur son orbite circulaire, à l'altitude de ${P.h} kilomètres au-dessus de la Terre, de rayon 6 370 kilomètres. Sa vitesse est tangente à l'orbite`);
  }
  /* Figure 6 : la vitesse de rotation de l'antenne */
  function profil(P, o) {
    o = o || {}; const xm = 5, tf = 4.2, ym = P.wd > 20 ? 35 : 25, a = O.axes({ x0: 46, y0: 148, w: 318, h: 104, xmax: xm, ymax: ym, pasx: 0.5, pasy: 5, petitx: 0.1, petity: 1, nomx: "t (s)", nomy: "vitesse de rotation (°/s)", fx: (x) => String(x).replace(".", ",") }), X = a.X, Y = a.Y; let s = a.s;
    s += `<polyline points="${X(0)},${Y(0)} ${X(P.ta)},${Y(P.wd)} ${X(tf - P.ta * 0.6)},${Y(P.wd)} ${X(tf)},${Y(0)} ${X(xm)},${Y(0)}" class="v-curve"/>`;
    if (o.corr) s += L(X(P.ta), Y(0), X(P.ta), Y(P.wd), "v-t") + L(X(0), Y(P.wd), X(P.ta), Y(P.wd), "v-t") + T(X(P.ta) + 6, Y(0) - 8, `Δt = ${val(P.ta)} s`, "v-smb") + T(X(P.ta) + 8, Y(P.wd) - 7, `${P.wd} °/s`, "v-smb");
    return svg("0 18 400 164", s, `Vitesse de rotation de l'antenne : elle passe de zéro à ${P.wd} degrés par seconde en ${val(P.ta)} seconde, reste constante, puis revient à zéro`);
  }
  /* Figure 7 : du moteur à l'antenne ; o.val : valeurs du corrigé */
  function chaine(P, o) {
    o = o || {}; const c = calc(P); let s = "";
    s += `<circle cx="50" cy="104" r="24" class="v-body"/>` + T(50, 109, "M", "v-lab", "middle") + T(50, 146, "moteur", "v-ster", "middle") + L(74, 104, 128, 104, "v-ink") + `<path d="M94 90a16 16 0 0 1 8 28" class="v-thin" marker-end="url(#m-k)"/>` + multi(99, 62, o.val ? [`${n(c.Cm)} N·m`, `${n(c.wm)} rad/s`] : [""], "v-smb", "middle", 12) + (o.val ? "" : T(101, 82, sub("C", "m", ", ") + sub("ω", "m"), "v-smb", "middle"));
    s += `<rect x="128" y="78" width="76" height="52" rx="4" class="v-body"/>` + multi(166, 100, ["réducteur", `1 / ${P.k}`], "v-smb", "middle", 14) + T(166, 146, `η = ${dec(P.er, 2)}`, "v-smb", "middle") + L(204, 104, 262, 104, "v-ink") + `<circle cx="268" cy="104" r="6" class="v-piv"/>` + L(268, 98, 268, 78, "v-ink") + parabole(268, 66, 0.98, -40);
    s += `<path d="M300 84a34 12 0 0 1 -58 6" class="v-el" marker-end="url(#m-a)"/>` + T(o.val ? 306 : 312, 88, o.val ? `C = ${n(c.C)} N·m` : "C, ω", "v-lab a s") + `<path d="M242 118a34 12 0 0 0 58 -4" class="v-t" marker-end="url(#m-c)"/>` + T(312, 122, sub("C", "r", ` = ${P.Cr} N·m`), "v-lab c s") + multi(330, 34, ["antenne :", `J = ${P.J} kg·m²`], "v-smb", "middle", 13) + T(268, 146, "axe vertical", "v-ster", "middle");
    return svg(o.val ? "16 14 400 140" : "0 14 400 140", s, `Le moteur entraîne l'axe vertical de l'antenne à travers un réducteur de rapport 1 sur ${P.k} et de rendement ${dec(P.er, 2)}. L'antenne a un moment d'inertie de ${P.J} kilogrammes mètres carrés ; le vent et les frottements exercent un couple résistant de ${P.Cr} newtons mètres`);
  }
  /* Figure 8 : la rampe ; o.forces : les actions sur le chariot */
  function rampe(P, o) {
    o = o || {}; const be = P.be * Math.PI / 180, x0 = 92, y0 = 186, Lr = 172, ux = Math.cos(be), uy = -Math.sin(be), px = (d, h = 0) => [x0 + d * ux + h * uy, y0 + d * uy - h * ux], m = px(80, 0), t = px(Lr, 0), A = px(80, 20), B = px(Lr + 6, 20); let s = "";
    s += ground(20, 300, y0) + L(x0, y0, t[0], t[1], "v-ink") + `<path d="M${t[0].toFixed(1)} ${t[1].toFixed(1)}H300V${y0}" class="v-box" style="fill-opacity:.4"/>`;
    s += `<g transform="translate(${m[0].toFixed(1)} ${m[1].toFixed(1)}) rotate(${-P.be})"><rect x="-26" y="-34" width="52" height="26" class="v-body"/><circle cx="-16" cy="-5" r="5" class="v-wheel"/><circle cx="16" cy="-5" r="5" class="v-wheel"/></g>`;
    const D = [B[0] + 12 * ux * 0 + 8, B[1] - 2]; s += L(A[0] + 26 * ux, A[1] + 26 * uy, B[0], B[1], "v-ink") + `<circle cx="${(B[0] + 9 * -uy).toFixed(1)}" cy="${(B[1] + 9 * ux).toFixed(1)}" r="9" class="v-wheel"/><circle cx="${(B[0] + 9 * -uy).toFixed(1)}" cy="${(B[1] + 9 * ux).toFixed(1)}" r="2.500" class="v-pt"/>`;
    s += T(B[0] + 24, B[1] + 6, `tambour, rayon ${P.R} mm`, "v-smb") + `<path d="M${x0 + 42} ${y0}A42 42 0 0 0 ${(x0 + 42 * ux).toFixed(1)} ${(y0 + 42 * uy).toFixed(1)}" class="v-cote"/>` + T(x0 + 48, y0 - 10, `β = ${P.be}°`, "v-lab s");
    if (!o.forces) { const q = px(40, 44), w = px(92, 44); s += L(q[0], q[1], w[0], w[1], "v-el", "a") + T(w[0] - 8, w[1] - 4, "v", "v-lab a", "end") + multi(m[0] + 36, m[1] - 2, ["chariot et", "antenne :", `${P.m} kg`], "v-smb", "start", 13); }
    else { const c0 = [m[0] + 21 * uy, m[1] - 21 * ux]; s += L(c0[0], c0[1], c0[0], c0[1] + 56, "v-vec", "k") + T(c0[0] - 6, c0[1] + 56, "P", "v-lab s", "end") + L(c0[0], c0[1], c0[0] + 66 * ux, c0[1] + 66 * uy, "v-el", "a") + T(c0[0] + 60 * ux + 8, c0[1] + 60 * uy + 12, "T", "v-lab a s") + L(c0[0], c0[1], c0[0] + 34 * uy, c0[1] - 34 * ux, "v-n", "a") + T(c0[0] + 40 * uy, c0[1] - 40 * ux + 4, "N", "v-lab a s", "end") + L(c0[0], c0[1], c0[0] - 34 * ux, c0[1] - 34 * uy, "v-t", "c") + T(c0[0] - 38 * ux - 6, c0[1] - 38 * uy + 2, "f", "v-lab c s", "end"); }
    return svg("0 0 400 200", s, `Une rampe inclinée de ${P.be} degrés sur l'horizontale. Un treuil, en haut, tire par un câble un chariot de ${P.m} kilogrammes ; le rayon de son tambour est de ${P.R} millimètres`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.h / 10 + P.J + P.m + P.k), Q = [], e6 = (x) => n(x / 1e6);
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "phy-gravitation", etape: 1, quoi: "force de gravitation : F = G·m·M / r², avec r = R + h en mètres ; champ de gravitation",
      q: `<p>Déterminer le rayon r de l'orbite, en mètres (figure 5), puis le champ de gravitation g<sub>h</sub> à cette altitude. En déduire la force de gravitation F que la Terre exerce sur le satellite (données : figure 4).</p>`,
      rep: `<p>${F(`r = R + h = 6 370 + ${I(P.h)} = ${I(RT + P.h)} km = ${e6(c.r)}·10<sup>6</sup> m`)}.</p><p>${F(`g<sub>h</sub> = ${FRAC("G·M", "r²")} = ${FRAC("6,67·10<sup>−11</sup> × 5,97·10<sup>24</sup>", `(${e6(c.r)}·10<sup>6</sup>)²`)} = ${U(c.gh, "N/kg")}`)}.</p><p>${F(`F = m·g<sub>h</sub> = ${val(P.ms)} × ${n(c.gh)} = ${U(c.Fg, "N")}`)}, vers le centre de la Terre. À cette altitude, la gravitation reste forte : ${n(100 * c.gh / g0, 2)} % de celle du sol.</p>`,
      ind: [{ t: `r = R + h = ${e6(c.r)}·10⁶ m`, h: `r = R + h = ${e6(c.r)}·10<sup>6</sup> m`, p: 0.5, champs: ["r"] }, { t: `g_h = G·M / r² = ${n(c.gh)} N/kg`, p: 0.5, champs: ["gh"] }, { t: `F = m·g_h = ${n(c.Fg)} N`, p: 0.5, champs: ["Fg"] }],
      champs: [nb("r", "r", "×10⁶ m", c.r / 1e6), nb("gh", "g<sub>h</sub>", "N/kg", c.gh), nb("Fg", "F", "N", c.Fg)],
      err: `prendre l'altitude h au lieu de r (${n(G * MT / (P.h * P.h * 1e6))} N/kg) ; garder des kilomètres ; oublier le carré.` });
    const oV = ordre(["v = √( G·M / r )", "v = √( G·M / h )", "v = G·M / r²", "v = √( G·M·r )"], 0, graine);
    Q.push({ n: "A.2", pts: 2, notion: "phy-gravitation", etape: 2, quoi: "2e loi de Newton sur une orbite circulaire : v²/r = G·M/r², donc v = √(G·M/r)",
      q: `<p>Appliquer la 2<sup>e</sup> loi de Newton au satellite, en mouvement circulaire uniforme, pour exprimer sa vitesse v sur l'orbite. Calculer v, en km/s.</p>`,
      rep: `<p>Référentiel géocentrique, une seule force : la gravitation, dirigée vers le centre. Pour un mouvement circulaire uniforme, l'accélération vaut v² sur r, vers le centre aussi :</p><p>${F(`m·${FRAC("v²", "r")} = ${FRAC("G·m·M", "r²")}`)}, donc ${F(`v = √<span style="display:inline-block;border-top:1.4px solid currentColor;padding:0 2px">${FRAC("G·M", "r")}</span>`)}. La masse du satellite se simplifie.</p><p>${F(`v = ${I(c.v)} m/s = ${U(c.v / 1000, "km/s")}`)}, soit la largeur de Tahiti (45 km) en ${n(45 / (c.v / 1000), 2)} secondes.</p>`
        + `<figure>${orbite(P, { corr: true }).replace("<svg ", '<svg style="max-width:120mm" ')}<figcaption>La force est vers le centre, la vitesse est tangente</figcaption></figure>`,
      ind: [{ t: "2e loi de Newton : v² / r = G·M / r², donc v = √(G·M / r)", h: "2<sup>e</sup> loi de Newton : v² / r = G·M / r², donc v = √(G·M / r)", p: 1, champs: ["expr"] }, { t: `v = ${n(c.v / 1000)} km/s`, p: 1, champs: ["v"] }],
      champs: [ch("expr", "Expression de la vitesse", oV), nb("v", "v", "km/s", c.v / 1000)],
      err: `oublier la racine ; garder r en kilomètres (${n(Math.sqrt(G * MT / (c.r / 1000)) / 1000)} km/s) ; dessiner une force dans le sens du mouvement : la vitesse est tangente, la force non.` });
    Q.push({ n: "A.3", pts: 1.5, notion: "phy-gravitation", etape: 2, quoi: "période : T = 2π·r / v ; nombre de tours par jour",
      q: `<p>Déterminer la période T<sub>s</sub> du satellite, en minutes, puis le nombre N<sub>j</sub> de tours de la Terre qu'il fait en 24 heures.</p>`,
      rep: `<p>${F(`T<sub>s</sub> = ${FRAC("2π·r", "v")} = ${FRAC(`2π × ${e6(c.r)}·10<sup>6</sup>`, I(c.v))} = ${I(c.Ts)} s = ${U(c.Tm, "min")}`)}.</p><p>${F(`N<sub>j</sub> = ${FRAC("24 × 60", n(c.Tm))} = ${n(c.N)} tours`)} par jour.</p>`,
      ind: [{ t: `T_s = 2π·r / v = ${n(c.Tm)} min`, p: 0.75, champs: ["Tm"] }, { t: `N_j = 1 440 / T_s = ${n(c.N)} tours`, p: 0.75, champs: ["Nj"] }],
      champs: [nb("Tm", "T<sub>s</sub>", "min", c.Tm), nb("Nj", "N<sub>j</sub>", "tours", c.N)],
      err: `diviser la circonférence de la Terre au lieu de celle de l'orbite (${n(2 * Math.PI * RT * 1000 / c.v / 60)} min) ; mélanger des kilomètres et des m/s ; oublier 2π.` });
    const o11 = ordre([`satisfaite : le satellite fait au moins ${P.Nmin} tours par jour`, `non satisfaite : le satellite fait moins de ${P.Nmin} tours par jour`, "satisfaite : la période dépasse une heure"], c.ok11 ? 0 : 1, graine + 1);
    Q.push({ n: "A.4", pts: 1.5, notion: "phy-gravitation", etape: 3, quoi: "effet de l'altitude sur la période ; conclusion rédigée",
      q: `<p>Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées. Dire ensuite comment change le nombre de tours par jour quand l'altitude augmente.</p>`,
      rep: `<p>Le satellite fait ${n(c.N)} tours par jour, ${c.ok11 ? "plus" : "moins"} que les ${P.Nmin} demandés : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.${c.ok11 ? "" : " Il faudrait une orbite plus basse."}</p><p>Plus haut, l'orbite est plus longue et le satellite est plus lent : la période augmente, le <b>nombre de tours diminue</b>.</p>`,
      ind: [{ t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Conclusion rédigée : le nombre de tours par jour (environ ${n(c.N)}) comparé au nombre exigé (${P.Nmin})`, p: 0.5 }, { t: "Plus haut : moins de tours par jour", p: 0.5, champs: ["sens"] }],
      champs: [ch("c11", "L'exigence 1.1 est…", o11), ch("sens", "Si l'altitude augmente, le nombre de tours par jour…", ordre(["diminue", "augmente", "ne change pas"], 0, graine + 2))],
      texte: "Conclusion sur l'exigence 1.1 : cite le nombre de tours par jour calculé et le nombre exigé, puis compare-les.",
      err: `croire qu'un satellite plus haut va plus vite ; conclure avec la période au lieu du nombre de tours.` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "meca-dynamique", etape: 1, quoi: "lire une vitesse de rotation ; degrés en radians ; accélération angulaire α = Δω / Δt",
      q: `<p>La figure 6 donne la vitesse de l'antenne quand elle se lance à la poursuite du satellite. Déterminer la vitesse maximale ω, en rad/s, puis l'accélération angulaire α pendant le démarrage.</p>`,
      rep: `<p>On lit ${P.wd} °/s, atteints en ${val(P.ta)} s. ${F(`ω = ${FRAC(`π × ${P.wd}`, "180")} = ${U(c.w, "rad/s")}`)}.</p><p>${F(`α = ${FRAC("Δω", "Δt")} = ${FRAC(n(c.w), val(P.ta))} = ${U(c.al, "rad/s²")}`)}.</p>`
        + `<figure>${profil(P, { corr: true }).replace("<svg ", '<svg style="max-width:122mm" ')}<figcaption>Les deux valeurs à lire</figcaption></figure>`,
      ind: [{ t: `ω = π × ${P.wd} / 180 = ${n(c.w)} rad/s`, p: 0.75, champs: ["w"] }, { t: `α = Δω / Δt = ${n(c.al)} rad/s²`, p: 0.75, champs: ["al"] }],
      champs: [nb("w", "ω", "rad/s", c.w), nb("al", "α", "rad/s²", c.al, { tol: 3 })],
      err: `garder des degrés par seconde (${n(P.wd / P.ta)}) ; prendre la durée totale du mouvement au lieu de celle du démarrage.` });
    Q.push({ n: "B.2", pts: 2, notion: "meca-dynamique", etape: 2, quoi: "PFD en rotation : C − Cr = J·α ; couple du moteur à travers un réducteur de rendement η",
      q: `<p>Le vent et les frottements exercent sur l'antenne un couple résistant C<sub>r</sub> (figure 7). Appliquer le principe fondamental de la dynamique à l'antenne en rotation pour déterminer le couple C à fournir sur son axe pendant le démarrage, puis le couple C<sub>m</sub> du moteur.</p>`,
      rep: `<p>${F(`C − C<sub>r</sub> = J·α`)}, donc ${F(`C = C<sub>r</sub> + J·α = ${P.Cr} + ${P.J} × ${n(c.al)} = ${U(c.C, "N·m")}`)}.</p><p>Le réducteur multiplie le couple par ${P.k}, avec des pertes : ${F(`C<sub>m</sub> = ${FRAC("C", `${P.k} × ${d(P.er, 2)}`)} = ${FRAC(n(c.C), n(P.k * P.er))} = ${U(c.Cm, "N·m")}`)}.</p>`,
      ind: [{ t: `C = C_r + J·α = ${n(c.C)} N·m`, p: 1, champs: ["C"] }, { t: `C_m = C / (${P.k} × ${d(P.er, 2)}) = ${n(c.Cm)} N·m`, p: 1, champs: ["Cm"] }],
      champs: [nb("C", "C", "N·m", c.C), nb("Cm", "C<sub>m</sub>", "N·m", c.Cm, { tol: 3 })],
      err: `oublier le couple résistant (${n(c.Ja)} N·m) ou l'inertie (${P.Cr} N·m) ; multiplier par le rendement au lieu de diviser (${n(c.C / P.k * P.er)} N·m).` });
    Q.push({ n: "B.3", pts: 1.5, notion: "meca-dynamique", etape: 2, quoi: "vitesse du moteur à travers le réducteur ; puissance P = C·ω",
      q: `<p>Déterminer la vitesse ω<sub>m</sub> du moteur quand l'antenne tourne à sa vitesse maximale, puis la puissance mécanique P<sub>m</sub> qu'il fournit à la fin du démarrage.</p>`,
      rep: `<p>Le moteur tourne ${P.k} fois plus vite que l'antenne : ${F(`ω<sub>m</sub> = ${P.k} × ${n(c.w)} = ${U(c.wm, "rad/s")}`)}, soit ${n(c.Nm)} tr/min.</p><p>${F(`P<sub>m</sub> = C<sub>m</sub>·ω<sub>m</sub> = ${n(c.Cm)} × ${n(c.wm)} = ${U(c.Pm, "W")}`)}. C'est la fin du démarrage qui demande le plus : le couple est encore fort et la vitesse est déjà maximale.</p>`
        + `<figure>${chaine(P, { val: true }).replace("<svg ", '<svg style="max-width:128mm" ')}<figcaption>Du moteur à l'antenne, pendant le démarrage</figcaption></figure>`,
      ind: [{ t: `ω_m = ${P.k} × ω = ${n(c.wm)} rad/s`, p: 0.75, champs: ["wm"] }, { t: `P_m = C_m·ω_m = ${n(c.Pm)} W`, p: 0.75, champs: ["Pm"] }],
      champs: [nb("wm", "ω<sub>m</sub>", "rad/s", c.wm), nb("Pm", "P<sub>m</sub>", "W", c.Pm, { tol: 3 })],
      err: `diviser par ${P.k} au lieu de multiplier ; multiplier un couple par des tr/min (${n(c.Cm * c.Nm)} W).` });
    const o12 = ordre(["satisfaite : le moteur peut fournir le couple demandé", "non satisfaite : le couple demandé dépasse celui du moteur", "satisfaite : le réducteur multiplie la vitesse"], c.ok12 ? 0 : 1, graine + 3);
    Q.push({ n: "B.4", pts: 2, notion: "meca-dynamique", etape: 3, quoi: "valider un moteur ; durée de démarrage la plus courte possible",
      q: `<p>Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées. Déterminer ensuite la plus courte durée de démarrage t<sub>min</sub> possible avec ce moteur, pour la même vitesse maximale.</p>`,
      rep: `<p>Le démarrage demande ${U(c.Cm, "N·m")} au moteur, ${c.ok12 ? "moins" : "plus"} que les ${d(P.Cmax, 2)} N·m autorisés : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.</p><p>Avec le couple maximal du moteur, l'axe reçoit ${F(`C = ${d(P.Cmax, 2)} × ${P.k} × ${d(P.er, 2)} = ${U(P.Cmax * P.k * P.er, "N·m")}`)}.</p><p>${F(`α<sub>max</sub> = ${FRAC(`${n(P.Cmax * P.k * P.er)} − ${P.Cr}`, P.J)} = ${U(c.amax, "rad/s²")}`)} ; ${F(`t<sub>min</sub> = ${FRAC(n(c.w), n(c.amax))} = ${U(c.tmin, "s")}`)}.${c.ok12 ? "" : " L'antenne démarrerait donc un peu trop lentement."}</p>`,
      ind: [{ t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : le couple demandé au moteur (environ ${n(c.Cm)} N·m) comparé au couple maximal (${d(P.Cmax, 2)} N·m)`, p: 0.5 }, { t: `t_min = ω / α_max = ${n(c.tmin)} s`, p: 1, champs: ["tmin"] }],
      champs: [ch("c12", "L'exigence 1.2 est…", o12), nb("tmin", "t<sub>min</sub>", "s", c.tmin, { tol: 5 })],
      texte: "Conclusion sur l'exigence 1.2 : cite le couple demandé au moteur et son couple maximal, puis compare-les.",
      err: `oublier le couple résistant dans α<sub>max</sub> (${n(c.w / (P.Cmax * P.k * P.er / P.J))} s) ; comparer le couple sur l'axe de l'antenne au couple du moteur.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "meca-dynamique", etape: 1, quoi: "accélération a = Δv / Δt ; composante du poids le long d'une pente : m·g·sin β",
      q: `<p>Le treuil fait passer le chariot de l'arrêt à ${val(P.v)} m/s en ${val(P.td)} s, puis le tire à vitesse constante. Déterminer l'accélération a du démarrage, puis la composante P<sub>x</sub> du poids le long de la rampe (figure 8, g = 9,81 N/kg).</p>`,
      rep: `<p>${F(`a = ${FRAC("Δv", "Δt")} = ${FRAC(val(P.v), val(P.td))} = ${U(c.a, "m/s²")}`)}.</p><p>${F(`P<sub>x</sub> = m·g·sin β = ${P.m} × 9,81 × sin ${P.be}° = ${U(c.Px, "N")}`)}.</p>`,
      ind: [{ t: `a = Δv / Δt = ${n(c.a)} m/s²`, p: 0.75, champs: ["a"] }, { t: `P_x = m·g·sin β = ${n(c.Px)} N`, p: 0.75, champs: ["Px"] }],
      champs: [nb("a", "a", "m/s²", c.a), nb("Px", "P<sub>x</sub>", "N", c.Px)],
      err: `prendre le cosinus (${n(c.Po * Math.cos(P.be * Math.PI / 180))} N) ; calculatrice en radians ; oublier g.` });
    Q.push({ n: "C.2", pts: 2, notion: "meca-dynamique", etape: 2, quoi: "PFD en translation sur une pente : T − m·g·sin β − f = m·a ; à vitesse constante, a = 0",
      q: `<p>Les frottements exercent sur le chariot une force f = ${P.f} N, opposée au mouvement. Appliquer le principe fondamental de la dynamique, en projection le long de la rampe, pour déterminer la tension T du câble pendant le démarrage, puis la tension T<sub>0</sub> à vitesse constante.</p>`,
      rep: `<p>Le long de la rampe : ${F(`T − P<sub>x</sub> − f = m·a`)}.</p><p>Au démarrage : ${F(`T = m·a + P<sub>x</sub> + f = ${P.m} × ${n(c.a)} + ${n(c.Px, 4)} + ${P.f} = ${U(c.Ta, "N")}`)}.</p><p>À vitesse constante, a = 0 : ${F(`T<sub>0</sub> = P<sub>x</sub> + f = ${U(c.T0, "N")}`)}. Le démarrage demande ${n(100 * (c.Ta / c.T0 - 1), 2)} % de plus.</p>`
        + `<figure>${rampe(P, { forces: true }).replace("<svg ", '<svg style="max-width:120mm" ')}<figcaption>Les actions sur le chariot</figcaption></figure>`,
      ind: [{ t: `Au démarrage : T = m·a + P_x + f = ${n(c.Ta)} N`, p: 1.25, champs: ["Ta"] }, { t: `À vitesse constante : T_0 = P_x + f = ${n(c.T0)} N`, p: 0.75, champs: ["T0"] }],
      champs: [nb("Ta", "T au démarrage", "N", c.Ta), nb("T0", "T<sub>0</sub> à vitesse constante", "N", c.T0)],
      err: `prendre le poids entier (${n(c.Po + P.f + P.m * c.a)} N) ; compter la réaction de la rampe : elle est perpendiculaire au mouvement ; se tromper de signe pour les frottements.` });
    Q.push({ n: "C.3", pts: 1.5, notion: "meca-dynamique", etape: 2, quoi: "couple d'un tambour C = T·R ; puissance P = T·v",
      q: `<p>Déterminer le couple C<sub>t</sub> à fournir au tambour du treuil pendant le démarrage, puis la puissance mécanique P<sub>t</sub> à la fin du démarrage.</p>`,
      rep: `<p>${F(`C<sub>t</sub> = T·R = ${n(c.Ta, 4)} × ${val(P.R / 1000)} = ${U(c.Ct, "N·m")}`)}.</p><p>${F(`P<sub>t</sub> = T·v = ${n(c.Ta, 4)} × ${val(P.v)} = ${U(c.Pt, "W")}`)}.</p>`,
      ind: [{ t: `C_t = T·R = ${n(c.Ct)} N·m (R en mètres)`, p: 0.75, champs: ["Ct"] }, { t: `P_t = T·v = ${n(c.Pt)} W`, p: 0.75, champs: ["Pt"] }],
      champs: [nb("Ct", "C<sub>t</sub>", "N·m", c.Ct), nb("Pt", "P<sub>t</sub>", "W", c.Pt)],
      err: `garder le rayon en millimètres ; prendre T<sub>0</sub> au lieu de la tension du démarrage (${n(c.T0 * P.R / 1000)} N·m).` });
    const o13 = ordre(["satisfaite : la tension reste sous la limite du câble", "non satisfaite : la tension dépasse la limite du câble"], c.ok13 ? 0 : 1, graine + 4);
    Q.push({ n: "C.4", pts: 1.5, notion: "meca-dynamique", etape: 3, quoi: "vérifier un câble ; effet d'un démarrage plus rapide",
      q: `<p>Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées. Déterminer aussi la tension T' du câble si le démarrage dure deux fois moins longtemps.</p>`,
      rep: `<p>Au démarrage, le câble tire ${U(c.Ta, "N")}, ${c.ok13 ? "moins" : "plus"} que les ${I(P.Tmax)} N autorisés : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.${c.ok13 ? "" : " Il faut démarrer plus doucement, ou monter l'antenne en deux fois."}</p><p>Deux fois plus vite, l'accélération double, mais le poids et les frottements ne changent pas.</p><p>${F(`T' = ${P.m} × ${n(2 * c.a)} + ${n(c.T0, 4)} = ${U(c.T2, "N")}`)}.${c.ok13 && c.T2 > P.Tmax ? " Là, la limite serait dépassée." : ""}</p>`,
      ind: [{ t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la tension du câble au démarrage (environ ${n(c.Ta)} N) comparée à la tension autorisée (${I(P.Tmax)} N)`, p: 0.5 }, { t: `T' = ${n(c.T2)} N`, p: 0.5, champs: ["T2"] }],
      champs: [ch("c13", "L'exigence 1.3 est…", o13), nb("T2", "T' avec un démarrage deux fois plus court", "N", c.T2)],
      texte: "Conclusion sur l'exigence 1.3 : cite la tension du câble au démarrage et la tension autorisée, puis compare-les.",
      err: `doubler toute la tension (${n(2 * c.Ta)} N) : seul le terme m·a double ; conclure avec la tension à vitesse constante, plus faible.` });
    O.finir(Q);

    const DS = {
      n: 9, libelle: "DS 09 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 09", semaine: "Semaine 9", duree: "1 h",
      titre: "Antenne qui suit un nanosatellite", theme: "Dynamique et gravitation",
      notions: ["phy-gravitation", "meca-dynamique"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – L'antenne sur le toit du lycée, la rampe et le satellite", 145)
        + `<p>Le club espace d'un lycée de Tahiti a construit un nanosatellite, de la taille d'une brique de lait. Il photographie les atolls. À chaque passage au-dessus de l'île, il envoie ses photos au lycée : une antenne parabolique, sur le toit, doit le suivre pendant quelques minutes.</p>
<p>Un calculateur prévoit l'heure du passage. Un moteur fait tourner l'antenne autour d'un axe vertical, à travers un réducteur, pour qu'elle reste pointée vers le satellite. L'antenne a été hissée sur le toit par un chariot, le long d'une rampe (figure 1). La figure 2 donne les exigences, la figure 3 l'architecture de la station et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Recevoir", "les photos"], txt: "Suivre le satellite à chaque passage et recevoir ses photos" }, [
          ["Passages", "1.1", `Le satellite doit faire au moins ${P.Nmin} tours de la Terre par jour`],
          ["Poursuite", "1.2", `Lancer l'antenne comme sur la figure 6, sans dépasser ${d(P.Cmax, 2)}\u00a0N·m au moteur`],
          ["Pose sur le toit", "1.3", `Hisser l'antenne sans dépasser ${I(P.Tmax)}\u00a0N dans le câble du treuil`],
          ["Vent", "1.4", "Rester en service avec un vent de 60\u00a0km/h"],
          ["Sécurité", "1.5", "Arrêter le moteur si une personne monte sur le toit"]], "Diagramme des exigences : l'exigence 1, recevoir les photos, est décomposée en passages (1.1), poursuite (1.2), pose sur le toit (1.3), vent (1.4) et sécurité (1.5)"), "Figure 2 – Diagramme des exigences de la station (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes de la station", 140)
        + O.caracteristiques([
          ["Terre", [["Masse M", "5,97·10<sup>24</sup> kg"], ["Rayon R", "6 370 km"], ["Constante de gravitation G", "6,67·10<sup>−11</sup> N·m²/kg²"]]],
          ["Nanosatellite", [["Masse", `${val(P.ms)} kg`], ["Altitude h de l'orbite", `${I(P.h)} km`]]],
          ["Antenne", [["Moment d'inertie J autour de l'axe", `${P.J} kg·m²`], ["Couple résistant C<sub>r</sub> (vent, frottements)", `${P.Cr} N·m`]]],
          ["Réducteur", [["Rapport de réduction", `1/${P.k}`], ["Rendement", d(P.er, 2)]]],
          ["Rampe et treuil", [["Masse du chariot chargé", `${P.m} kg`], ["Inclinaison β de la rampe", `${P.be}°`], ["Rayon du tambour", `${P.R} mm`]]]], "Figure 4 – Caractéristiques"),
      parties: [
        { titre: "Partie A · Le satellite sur son orbite",
          objectif: "L'objectif de cette partie est de vérifier que le satellite passe assez souvent (exigence 1.1).",
          intro: `<p>L'orbite du satellite est circulaire (figure 5). On l'étudie dans le référentiel géocentrique, supposé galiléen.</p>` + fig(orbite(P), "Figure 5 – Le satellite sur son orbite (sans échelle)", 128), questions: Q.slice(0, 4) },
        { titre: "Partie B · Lancer l'antenne à la poursuite",
          objectif: "L'objectif de cette partie est de vérifier que le moteur peut lancer l'antenne assez vite (exigence 1.2).",
          intro: `<p>Quand le satellite passe presque au-dessus du lycée, l'antenne doit tourner vite. La figure 6 donne sa vitesse de rotation, la figure 7 la transmission entre le moteur et l'antenne.</p>` + fig(profil(P), "Figure 6 – Vitesse de rotation de l'antenne", 132) + fig(chaine(P), "Figure 7 – Du moteur à l'antenne", 135), questions: Q.slice(4, 8) },
        { titre: "Partie C · Hisser l'antenne sur le toit",
          objectif: "L'objectif de cette partie est de vérifier la tension du câble pendant le démarrage du treuil (exigence 1.3).",
          intro: `<p>Un treuil, posé sur le toit, tire le chariot et l'antenne le long de la rampe (figure 8). Le câble est parallèle à la rampe.</p>` + fig(rampe(P), "Figure 8 – Le chariot sur la rampe", 128), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds09", ds: "DS 09", module: "dsb-ds09", titre: "Antenne qui suit un nanosatellite", duree_min: 60,
    notions: ["phy-gravitation", "meca-dynamique"], REF, make, tirage, prep: "ds09",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^A/.test(q.n) ? orbite(P) : q.n === "B.1" ? profil(P) : /^B/.test(q.n) ? chaine(P) : rampe(P)) });
})();
