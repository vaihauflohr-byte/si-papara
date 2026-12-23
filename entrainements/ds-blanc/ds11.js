/* =====================================================================
   DS n° 11 BLANC · « Liaisons et fluides » : un drone sous-marin qui surveille le corail (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, liaisons (nommer les liaisons d'un ballast à vis et écrou, degrés de liberté, vitesse v = p·N, volume d'eau embarqué) ;
   partie B, fluides au repos (force de pression sur un piston, poussée d'Archimède, équilibre entre deux eaux) ;
   partie C, traînée (½·ρ·S·Cx·v², puissance, distance parcourue avec une batterie).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, multi, ground, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const RHO = 1025, g = 9.81;                                 /* eau de mer : 1 025 kg/m³ */
  const REF = { p: 2, N: 300, c: 60, D: 80, tmax: 8,
    pb: 3, m: 12.4, V: 12.25, xmax: 40,
    vk: 4.3, d: 200, Cx: 0.4, eta: 0.45, Pi: 10, E: 100, dmin: 15 };

  function calc(P) {
    const v = P.p * P.N / 60, t = P.c / v, S = Math.PI * P.D * P.D / 4 * 1e-6, Vb = S * P.c / 1000 * 1000;
    const Fp = P.pb * 1e5 * S, Po = P.m * g, Pa = RHO * P.V / 1000 * g, Re = Pa - Po, dm = RHO * P.V / 1000 - P.m, Ve = dm / RHO * 1000, x = Ve / 1000 / S * 1000;
    const vm = P.vk / 3.6, Sc = Math.PI * P.d * P.d / 4 * 1e-6, Tr = 0.5 * RHO * Sc * P.Cx * vm * vm, Pu = Tr * vm, Pp = Pu / P.eta, Pt = Pp + P.Pi, h = P.E / Pt, di = vm * h * 3.6;
    return { v, t, S, Vb, Fp, Po, Pa, Re, dm, Ve, x, vm, Sc, Tr, Pu, Pp, Pt, h, di, ok11: t <= P.tmax, ok12: x <= P.xmax, ok13: di >= P.dmin };
  }
  function valide(P, c) {
    return loin(c.t, P.tmax, 0.1) && c.t / P.tmax >= 0.45 && c.t / P.tmax <= 1.8 && c.v >= 4 && c.v <= 25 && c.dm >= 0.05 && c.x >= 8 && c.x <= P.c - 3 && P.xmax <= P.c - 5 && loin(c.x, P.xmax, 0.08) && c.x / P.xmax >= 0.3 && c.x / P.xmax <= 1.6
      && loin(c.di, P.dmin, 0.08) && c.di / P.dmin >= 0.5 && c.di / P.dmin <= 2 && c.Pu >= 3 && c.Pu <= 60 && c.Re >= 0.6;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 12000; i++) {
      const V = pick([10.5, 11.2, 11.8, 12.25, 12.6, 13.4, 14.2, 15.5]);
      const P = { p: pick([1.5, 2, 2.5, 3, 4]), N: pick([180, 200, 240, 300, 360, 400]), c: pick([50, 60, 70, 80]), D: pick([60, 70, 80, 90, 100]), tmax: pick([5, 6, 8, 10, 12]),
        pb: pick([1.5, 2, 2.5, 3, 4, 5]), m: Math.round((RHO * V / 1000 - pick([0.08, 0.12, 0.15, 0.2, 0.25, 0.3])) * 100) / 100, V, xmax: pick([25, 30, 35, 40, 45, 50]),
        vk: pick([3.6, 4.3, 5, 5.4, 6.1]), d: pick([180, 200, 220, 240]), Cx: pick([0.3, 0.35, 0.4, 0.45]), eta: pick([0.4, 0.45, 0.5, 0.55]), Pi: pick([6, 8, 10, 12, 15]), E: pick([80, 100, 120, 150, 180]), dmin: pick([8, 10, 12, 15, 18, 20]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const corail = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0V-14M0 -6L-9 -18M-5 -12L-12 -13M0 -10L8 -22M4 -16L12 -18M0 -14L-2 -26M8 -22L7 -30M-9 -18L-8 -27" class="v-t" style="stroke-width:3.4;stroke-linecap:round;stroke-opacity:.6"/></g>`;
  const boule = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" class="v-body"/><path d="M${x - r * 0.7} ${y - r * 0.2}q${r * 0.35} ${-r * 0.4} ${r * 0.7} 0t${r * 0.7} 0M${x - r * 0.6} ${y + r * 0.3}q${r * 0.3} ${-r * 0.35} ${r * 0.6} 0t${r * 0.6} 0" class="v-hatch" style="fill:none"/>`;
  const poisson = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10 0Q0 -8 10 0Q0 8 -10 0ZM-9 0L-16 -5V5Z" class="v-box"/><circle cx="5" cy="-1" r="1.200" class="v-pt"/></g>`;
  const drone = (x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M-54 -16H34Q56 -16 56 0Q56 16 34 16H-54Q-62 0 -54 -16Z" class="v-body"/><path d="M-30 -16V16M12 -16V16" class="v-thin"/><path d="M-12 -16L-20 -28H-2L4 -16Z" class="v-box"/><circle cx="42" cy="0" r="7" class="v-box"/><circle cx="42" cy="0" r="3" class="v-pt"/><path d="M-60 0H-68M-68 -13Q-73 -6 -68 0Q-73 6 -68 13" class="v-ink"/><rect x="-26" y="16" width="34" height="6" class="v-box"/></g>`;
  /* Figure 1 : le récif, le drone, la pirogue */
  function site() {
    let s = `<path d="M0 46H400V200H0Z" style="fill:var(--accent);fill-opacity:.08"/><path d="M0 46q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" class="v-ink" style="stroke-width:1.6"/><path d="M290 44L306 24L318 34L336 16L352 32L366 26L390 44" class="v-thin" style="stroke:var(--ink-3)"/>`;
    s += `<path d="M46 40Q90 54 136 40L130 48Q90 58 54 48Z" class="v-box"/><path d="M62 54H120M74 47V56M108 47V56" class="v-ink" style="stroke-width:1.5"/><circle cx="92" cy="30" r="5" class="v-box"/><path d="M92 35V43M92 38L104 44" class="v-ink"/>`;
    s += `<path d="M0 182Q60 168 118 180T240 176T330 172T400 180V200H0Z" style="fill:var(--ink-3);fill-opacity:.18"/><path d="M0 182Q60 168 118 180T240 176T330 172T400 180" class="v-ink"/>`;
    s += corail(40, 176, 1.1) + corail(120, 181, 0.9) + boule(78, 168, 13) + boule(250, 168, 15) + corail(300, 176, 1.2) + corail(350, 176, 0.9) + boule(326, 168, 8) + poisson(336, 100, 1) + poisson(362, 116, 0.8) + poisson(318, 124, 0.7);
    s += drone(176, 108, 1) + `<path d="M224 104L290 142L268 168L222 114Z" style="fill:var(--warn);fill-opacity:.18"/>` + T(176, 76, "drone sous-marin", "v-ster", "middle") + T(238, 92, "éclairage et caméra", "v-ster") + T(150, 34, "pirogue", "v-ster") + T(24, 134, "corail", "v-ster");
    return svg("0 14 400 186", s, "Dans le lagon de Moorea, un drone sous-marin éclaire et filme un massif de corail ; des poissons passent ; une pirogue attend en surface");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L186 4 L186 16 L178 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Drone sous-marin", "v-smb");
    s += b(12, 44, "vision", ["Caméra et", "éclairage"]) + b(142, 44, "carte", ["Microcontrôleur", ""]) + b(272, 44, "propulsion", ["Moteur et", "hélice"]);
    s += b(12, 128, "profondeur", ["Capteur de", "pression"]) + b(142, 128, "énergie", ["Batterie", "au lithium"]) + b(272, 128, "ballast", ["Moteur, vis", "et piston"]);
    s += L(100, 68, 140, 68, "v-thin", "k") + T(120, 62, "images", "v-ster", "middle") + L(230, 68, 270, 68, "v-thin", "k") + T(250, 62, "ordre", "v-ster", "middle") + `<path d="M100 152H121V80H140" class="v-thin" marker-end="url(#m-k)"/>` + T(116, 122, "p", "v-ster", "end") + L(186, 128, 186, 94, "v-thin", "k") + T(192, 114, "U, I", "v-ster") + `<path d="M230 82H251V152H270" class="v-thin" marker-end="url(#m-k)"/>` + T(257, 122, "ordre", "v-ster");
    s += L(360, 152, 366, 152, "v-thin") + `<rect x="363" y="146" width="10" height="12" class="v-box"/>` + L(373, 152, 380, 152, "v-inf", "d") + `<rect x="381" y="126" width="19" height="52" class="v-box" style="stroke-dasharray:4 3"/><text transform="translate(394 152) rotate(-90)" class="v-ster" text-anchor="middle">eau de mer</text>`;
    return svg("0 0 402 198", s, "Diagramme de blocs internes du drone : la carte reçoit les images de la caméra et la mesure du capteur de pression ; elle commande la propulsion et le ballast, qui fait entrer ou sortir de l'eau de mer ; une batterie alimente l'ensemble");
  }
  /* Figure 5 : le ballast en coupe */
  function ballast(P) {
    const y = 78; let s = "";
    s += `<path d="M150 32H344V64H334V42H150ZM150 124H344V92H334V114H150Z" style="fill:var(--ink-3);fill-opacity:.25;stroke:var(--ink);stroke-width:1.6"/><path d="M254 42H334V64H344V92H334V114H254Z" style="fill:var(--accent);fill-opacity:.14"/>`;
    s += `<rect x="26" y="${y - 24}" width="54" height="48" rx="4" class="v-box"/>` + T(53, y + 4, "moteur", "v-smb", "middle") + `<rect x="98" y="${y - 14}" width="14" height="10" style="fill:var(--ink-3);fill-opacity:.25;stroke:var(--ink);stroke-width:1.4"/><rect x="98" y="${y + 4}" width="14" height="10" style="fill:var(--ink-3);fill-opacity:.25;stroke:var(--ink);stroke-width:1.4"/>`;
    s += ground(30, 78, y + 24 + 22) + L(53, y + 24, 53, y + 46, "v-ink") + L(105, y + 14, 105, y + 46, "v-ink") + ground(94, 118, y + 46) + L(105, y - 14, 105, y - 14, "v-ink");
    /* écrou et piston (2) */
    s += `<path d="M176 ${y - 18}H214V${y - 34}H254V${y + 34}H214V${y + 18}H176Z" class="v-body"/><rect x="180" y="${y - 7}" width="62" height="14" class="v-box"/>` + L(222, y - 36, 246, y - 36, "v-ink") + L(222, y + 36, 246, y + 36, "v-ink");
    /* vis (1) */
    s += `<rect x="80" y="${y - 3}" width="46" height="6" class="v-box"/><rect x="126" y="${y - 6}" width="100" height="12" class="v-box"/>` + Array.from({ length: 16 }, (_, i) => L(129 + i * 6, y + 6, 132 + i * 6, y - 6, "v-thin")).join("");
    /* doigt de guidage */
    s += `<rect x="190" y="42" width="7" height="${y - 18 - 42 + 6}" class="v-box"/><path d="M182 ${y - 18}h24" class="v-ink"/>` + L(196, 26, 194, 44, "v-thin") + T(246, 22, "doigt fixe, dans une rainure de 2", "v-ster", "end");
    s += L(392, y, 350, y, "v-el", "a") + T(372, y - 8, "eau de mer", "v-ster", "middle") + T(294, y + 4, "eau", "v-ster", "middle");
    [["0", 160, 138, 164, 122], ["1", 140, 54, 142, 71], ["2", 234, 140, 234, 108]].forEach(([t, a, b, c, d]) => { s += `<circle cx="${a}" cy="${b}" r="9" class="v-numc"/>` + T(a, b + 4.5, t, "v-numt", "middle") + L(a, b < d ? b + 9 : b - 9, c, d, "v-thin"); });
    s += L(262, 146, 330, 146, "v-ink", "k") + T(338, 150, "x", "v-lab s") + `<line x1="254" y1="20" x2="330" y2="20" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>` + T(292, 15, "course", "v-ster", "middle");
    return svg("0 4 400 152", s, "Le ballast en coupe : le moteur, fixé au bâti 0, fait tourner la vis 1, guidée par un palier du bâti ; l'écrou-piston 2 est vissé sur la vis ; un doigt fixe, engagé dans une rainure, l'empêche de tourner ; quand il recule, l'eau de mer entre dans le cylindre");
  }
  /* corrigé : le schéma cinématique */
  function cinema() {
    let s = L(40, 60, 214, 60, "v-ink"), y = 60;
    s += `<rect x="76" y="50" width="34" height="20" class="v-box"/>` + L(76, 60, 110, 60, "v-ink") + L(70, 52, 70, 68, "v-ink") + L(116, 52, 116, 68, "v-ink") + L(93, 70, 93, 92, "v-ink") + ground(74, 112, 92);
    s += `<rect x="168" y="48" width="36" height="24" style="fill:var(--paper);stroke:var(--accent);stroke-width:2"/><path d="M168 60q6 -14 12 0t12 0t12 0" class="v-ink" style="fill:none"/>` + L(186, 72, 186, 104, "v-el") + L(186, 104, 300, 104, "v-el") + `<rect x="246" y="94" width="36" height="20" class="v-box"/>` + L(246, 104, 282, 104, "v-el") + L(264, 114, 264, 130, "v-ink") + ground(246, 284, 130);
    s += T(93, 40, "pivot d'axe x", "v-smb", "middle") + T(186, 40, "hélicoïdale d'axe x", "v-smb", "middle") + T(264, 86, "glissière d'axe x", "v-smb", "middle") + T(46, 54, "1", "v-lab s") + T(306, 108, "2", "v-lab a s") + T(120, 104, "0", "v-lab s") + T(292, 142, "0", "v-lab s") + L(330, 60, 376, 60, "v-ink", "k") + T(382, 64, "x", "v-lab s");
    return svg("0 24 400 122", s, "Schéma cinématique du ballast : la vis 1 est en liaison pivot avec le bâti 0 ; l'écrou-piston 2 est en liaison hélicoïdale avec la vis et en liaison glissière avec le bâti");
  }
  /* Figure 6 : le drone entre deux eaux ; o.forces : poids et poussée */
  function flotte(P, o) {
    o = o || {}; const c = calc(P); let s = `<rect x="0" y="6" width="400" height="136" style="fill:var(--accent);fill-opacity:.07"/>` + drone(150, 76, 1.15);
    s += `<circle cx="146" cy="70" r="3.500" class="v-pt"/>` + T(152, 74, "C", "v-lab s") + `<circle cx="146" cy="84" r="3.500" class="v-pt"/>` + T(152, 89, "G", "v-lab s");
    if (o.forces) s += L(146, 70, 146, 20, "v-el", "a") + T(134, 28, `Π = ${n(c.Pa)} N`, "v-lab a s", "end") + L(146, 84, 146, 133, "v-vec", "k") + T(134, 132, `P = ${n(c.Po)} N`, "v-lab s", "end");
    s += multi(258, 58, [`masse : m = ${val(P.m)} kg`, `volume : V = ${val(P.V)} L`, "eau de mer : 1 025 kg/m³", "ballast vide"], "v-smb", "start", 17);
    return svg("0 6 400 136", s, `Le drone entièrement immergé, ballast vide : masse ${val(P.m)} kilogrammes, volume ${val(P.V)} litres. G est son centre de gravité, C le centre du volume immergé, au-dessus de G`);
  }
  /* Figure 7 : le drone en route ; o.T : la traînée */
  function route(P, o) {
    o = o || {}; const c = calc(P); let s = [30, 60, 104, 130].map((y, i) => `<path d="M376 ${y}C320 ${y} 300 ${y + [-6, -10, 10, 6][i]} 240 ${y + [-8, -14, 14, 8][i]}S170 ${y} 118 ${y}" class="v-inf" marker-end="url(#m-d)"/>`).join("") + drone(236, 82, 0.92);
    s += L(296, 82, 348, 82, "v-el", "a") + T(330, 74, "v", "v-lab a", "middle") + (o.T ? L(172, 82, 116, 82, "v-t", "c") + T(112, 76, `T = ${n(c.Tr)} N`, "v-lab c s", "end") : "") + T(330, 122, "l'eau, vue du drone", "v-ster", "middle");
    if (!o.T) s += `<circle cx="52" cy="72" r="30" class="v-body"/><circle cx="52" cy="72" r="9" class="v-box"/><circle cx="52" cy="72" r="3.500" class="v-pt"/><line x1="22" y1="114" x2="82" y2="114" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>` + L(22, 76, 22, 120, "v-cote") + L(82, 76, 82, 120, "v-cote") + T(52, 130, `d = ${P.d} mm`, "v-smb", "middle") + T(52, 32, "vu de face", "v-ster", "middle");
    return svg("0 18 400 124", s, `Le drone avance à la vitesse v ; vu de face, c'est un disque de ${P.d} millimètres de diamètre`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.N / 20 + P.c + P.d / 10 + P.E), Q = [];
    const LI = ["pivot d'axe x", "glissière d'axe x", "hélicoïdale d'axe x", "pivot glissant d'axe x", "encastrement"], li = (k) => ({ options: LI, bonne: k });
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "meca-liaisons", etape: 1, quoi: "nommer une liaison à partir des mouvements possibles",
      q: `<p>À l'aide de la figure 5, nommer les trois liaisons du ballast : entre la vis 1 et le bâti 0, entre l'écrou-piston 2 et la vis 1, entre l'écrou-piston 2 et le bâti 0.</p>`,
      rep: `<p>La vis tourne dans son palier sans avancer : <b>pivot d'axe x</b>.</p><p>L'écrou est vissé sur la vis, il tourne et avance en même temps par rapport à elle : <b>hélicoïdale d'axe x</b>.</p><p>Le piston coulisse dans le cylindre et le doigt l'empêche de tourner : <b>glissière d'axe x</b>.</p>`
        + `<figure>${cinema().replace("<svg ", '<svg style="max-width:124mm" ')}<figcaption>Schéma cinématique du ballast</figcaption></figure>`,
      ind: [{ t: "Vis 1 et bâti 0 : pivot d'axe x", p: 0.5, champs: ["l01"] }, { t: "Écrou-piston 2 et vis 1 : hélicoïdale d'axe x", p: 0.5, champs: ["l12"] }, { t: "Écrou-piston 2 et bâti 0 : glissière d'axe x", p: 0.5, champs: ["l02"] }],
      champs: [ch("l01", "Liaison 1 – 0", li(0)), ch("l12", "Liaison 2 – 1", li(2)), ch("l02", "Liaison 2 – 0", li(1))],
      err: `oublier le doigt : sans lui, le piston pourrait aussi tourner (pivot glissant) ; donner un nom sans l'axe.` });
    Q.push({ n: "A.2", pts: 1.5, notion: "meca-liaisons", etape: 2, quoi: "degrés de liberté ; rôle d'un arrêt en rotation",
      q: `<p>Donner le nombre de degrés de liberté de la liaison entre 2 et 0. On retire maintenant le doigt : donner le nouveau nombre de degrés de liberté, puis dire ce que fait le piston quand la vis tourne, s'il frotte plus sur la vis que dans le cylindre.</p>`,
      rep: `<p>Une glissière garde <b>1 degré de liberté</b> : la translation T<sub>x</sub>.</p><p>Sans le doigt, le piston peut aussi tourner : pivot glissant, <b>2 degrés de liberté</b> (T<sub>x</sub> et R<sub>x</sub>).</p><p>Entraîné par le frottement, il <b>tourne avec la vis et n'avance plus</b> : c'est l'arrêt en rotation qui transforme la rotation en translation.</p>`,
      ind: [{ t: "Avec le doigt : 1 degré de liberté", p: 0.5, champs: ["ddl1"] }, { t: "Sans le doigt : 2 degrés de liberté", p: 0.5, champs: ["ddl2"] }, { t: "Sans le doigt, le piston tourne avec la vis et n'avance plus", p: 0.5, champs: ["eff"] }],
      champs: [nb("ddl1", "Degrés de liberté avec le doigt", "", 1, { abs: 0 }), nb("ddl2", "Degrés de liberté sans le doigt", "", 2, { abs: 0 }), ch("eff", "Sans le doigt, le piston…", ordre(["tourne avec la vis et n'avance plus", "avance deux fois plus vite", "avance normalement"], 0, graine))],
      err: `confondre degrés de liberté et degrés de liaison (5 pour une glissière) ; croire que la vis seule suffit à faire avancer l'écrou.` });
    Q.push({ n: "A.3", pts: 2, notion: "meca-liaisons", etape: 2, quoi: "vis-écrou : v = p·N, avec N en tours par seconde ; durée d'une course",
      q: `<p>La vis a un pas p = ${val(P.p)} mm et tourne à N = ${P.N} tr/min. Déterminer la vitesse v du piston, en mm/s, puis la durée t pour parcourir toute la course, ${P.c} mm.</p>`,
      rep: `<p>${F(`N = ${FRAC(P.N, "60")} = ${n(P.N / 60)} tr/s`)}. À chaque tour, le piston avance d'un pas : ${F(`v = p·N = ${val(P.p)} × ${n(P.N / 60)} = ${U(c.v, "mm/s")}`)}.</p><p>${F(`t = ${FRAC(P.c, n(c.v))} = ${U(c.t, "s")}`)}.</p>`,
      ind: [{ t: `v = p·N = ${n(c.v)} mm/s, avec N en tr/s`, p: 1, champs: ["v"] }, { t: `t = course / v = ${n(c.t)} s`, p: 1, champs: ["t"] }],
      champs: [nb("v", "v", "mm/s", c.v), nb("t", "t", "s", c.t)],
      err: `garder des tr/min (${n(P.p * P.N)} mm/s) ; diviser le pas par la vitesse au lieu de multiplier.` });
    const o11 = ordre(["satisfaite : le ballast se remplit assez vite", "non satisfaite : le ballast se remplit trop lentement"], c.ok11 ? 0 : 1, graine + 1);
    Q.push({ n: "A.4", pts: 2, notion: "meca-liaisons", etape: 3, quoi: "volume balayé par un piston ; conclusion rédigée",
      q: `<p>Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées. Déterminer aussi la surface S du piston, de diamètre D = ${P.D} mm, puis le volume d'eau V<sub>b</sub> embarqué quand le piston parcourt toute sa course.</p>`,
      rep: `<p>Le ballast se remplit en ${U(c.t, "s")}, ${c.ok11 ? "moins" : "plus"} que les ${P.tmax} s demandées : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.${c.ok11 ? "" : " Une vis de pas plus grand irait plus vite."}</p><p>${F(`S = ${FRAC("π·D²", "4")} = ${FRAC(`π × ${val(P.D / 10)}²`, "4")} = ${U(c.S * 1e4, "cm²")}`)}.</p><p>${F(`V<sub>b</sub> = S × course = ${n(c.S * 1e4)} × ${val(P.c / 10)} = ${n(c.Vb * 1000)} cm³ = ${U(c.Vb, "L")}`)}.</p>`,
      ind: [{ t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Conclusion rédigée : la durée de remplissage (environ ${n(c.t)} s) comparée à la durée exigée (${P.tmax} s)`, p: 0.5 }, { t: `S = ${n(c.S * 1e4)} cm²`, p: 0.5, champs: ["S"] }, { t: `V_b = ${n(c.Vb)} L`, p: 0.5, champs: ["Vb"] }],
      champs: [ch("c11", "L'exigence 1.1 est…", o11), nb("S", "S", "cm²", c.S * 1e4), nb("Vb", "V<sub>b</sub>", "L", c.Vb)],
      texte: "Conclusion sur l'exigence 1.1 : cite la durée de remplissage et la durée exigée, puis compare-les.",
      err: `oublier de diviser par 4 (${n(4 * c.S * 1e4)} cm²) ; mélanger des millimètres et des centimètres ; 1 L = 1 000 cm³.` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "meca-fluides", etape: 1, quoi: "force de pression : F = p·S, en pascals et en mètres carrés",
      q: `<p>En plongée, la pression de l'eau sur le piston dépasse de ${val(P.pb)} bar celle de l'air du ballast. Convertir cet écart de pression en pascals, puis déterminer la force F<sub>p</sub> que l'eau exerce sur le piston, de diamètre D = ${P.D} mm.</p>`,
      rep: `<p>1 bar = 10<sup>5</sup> Pa : ${F(`p = ${val(P.pb)}·10<sup>5</sup> Pa`)}. ${F(`S = ${FRAC(`π × ${val(P.D / 1000)}²`, "4")} = ${n(c.S * 1e4)}·10<sup>−4</sup> m²`)}.</p><p>${F(`F<sub>p</sub> = p·S = ${val(P.pb)}·10<sup>5</sup> × ${n(c.S * 1e4)}·10<sup>−4</sup> = ${U(c.Fp, "N")}`)} : le poids d'une masse de ${n(c.Fp / g, 2)} kg. La vis doit vaincre cette force pour chasser l'eau.</p>`,
      ind: [{ t: `p = ${I(P.pb * 1e5)} Pa`, p: 0.5, champs: ["p"] }, { t: `F_p = p·S = ${n(c.Fp)} N`, p: 1, champs: ["Fp"] }],
      champs: [nb("p", "p", "Pa", P.pb * 1e5), nb("Fp", "F<sub>p</sub>", "N", c.Fp)],
      err: `garder des bars ou des cm² ; diviser la pression par la surface.` });
    Q.push({ n: "B.2", pts: 2, notion: "meca-fluides", etape: 2, quoi: "poussée d'Archimède : Π = ρ·V·g ; comparer au poids",
      q: `<p>Le ballast est vide et le drone est entièrement sous l'eau (figure 6, g = 9,81 N/kg). Déterminer son poids P, puis la poussée d'Archimède Π. Que fait le drone si on ne touche à rien ?</p>`,
      rep: `<p>${F(`P = m·g = ${val(P.m)} × 9,81 = ${U(c.Po, "N")}`)}, vers le bas.</p><p>${F(`Π = ρ·V·g = 1 025 × ${val(P.V)}·10<sup>−3</sup> × 9,81 = ${U(c.Pa, "N")}`)}, vers le haut.</p><p>Π est plus grande que P de ${n(c.Re)} N : le drone <b>remonte</b>, lentement. C'est une sécurité : en panne, il revient à la surface.</p>`
        + `<figure>${flotte(P, { forces: true }).replace("<svg ", '<svg style="max-width:122mm" ')}<figcaption>Le poids en G, la poussée d'Archimède en C</figcaption></figure>`,
      ind: [{ t: `P = m·g = ${n(c.Po)} N`, p: 0.5, champs: ["Po"] }, { t: `Poussée d'Archimède : ρ·V·g = ${n(c.Pa)} N`, p: 1, champs: ["Pa"] }, { t: "La poussée dépasse le poids : le drone remonte", p: 0.5, champs: ["sens"] }],
      champs: [nb("Po", "P", "N", c.Po, { tol: 0.6 }), nb("Pa", "Π", "N", c.Pa, { tol: 0.6 }), ch("sens", "Le drone…", ordre(["remonte", "descend", "reste où il est"], 0, graine + 2))],
      err: `laisser le volume en litres (${I(RHO * P.V * g)} N) ; prendre la masse volumique de l'eau douce (${n(1000 * P.V / 1000 * g)} N) ; arrondir trop tôt : les deux forces sont très proches.` });
    Q.push({ n: "B.3", pts: 1.5, notion: "meca-fluides", etape: 2, quoi: "équilibre entre deux eaux : la masse d'eau à embarquer ; recul du piston",
      q: `<p>Pour rester entre deux eaux, le drone doit peser autant que l'eau qu'il déplace. Déterminer la masse d'eau m<sub>e</sub> à faire entrer dans le ballast, en grammes, puis le recul x du piston, de diamètre D = ${P.D} mm.</p>`,
      rep: `<p>Le drone déplace ${F(`ρ·V = 1 025 × ${val(P.V)}·10<sup>−3</sup> = ${n(RHO * P.V / 1000, 5)} kg`)} d'eau. Il manque ${F(`m<sub>e</sub> = ${n(RHO * P.V / 1000, 5)} − ${val(P.m)} = ${n(c.dm)} kg`)}, soit ${n(c.dm * 1000)} g.</p><p>Cela fait un volume ${F(`${FRAC(n(c.dm), "1 025")} = ${n(c.Ve)}·10<sup>−3</sup> m³`)}, soit ${n(c.Ve * 1000)} cm³ : ${F(`x = ${FRAC(n(c.Ve * 1000), n(c.S * 1e4))} = ${n(c.x / 10)} cm = ${U(c.x, "mm")}`)}.</p>`,
      ind: [{ t: `Masse d'eau : ρ·V − m = ${n(c.dm * 1000)} g`, p: 0.75, champs: ["me"] }, { t: `x = volume d'eau / S = ${n(c.x)} mm`, p: 0.75, champs: ["x"] }],
      champs: [nb("me", "m<sub>e</sub>", "g", c.dm * 1000, { tol: 5 }), nb("x", "x", "mm", c.x, { tol: 6 })],
      err: `calculer avec des masses arrondies : la différence est petite, il faut garder tous les chiffres ; confondre le volume du drone et celui de l'eau embarquée.` });
    const o12 = ordre(["satisfaite : il reste assez de course", "non satisfaite : le piston doit trop reculer"], c.ok12 ? 0 : 1, graine + 3);
    Q.push({ n: "B.4", pts: 1.5, notion: "meca-fluides", etape: 3, quoi: "valider un réglage ; stabilité : le centre de gravité sous le centre de poussée",
      q: `<p>Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées. Dire enfin pourquoi le drone reste à l'horizontale (figure 6).</p>`,
      rep: `<p>Le piston doit reculer de ${U(c.x, "mm")}, ${c.ok12 ? "moins" : "plus"} que les ${P.xmax} mm autorisés : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.${c.ok12 ? "" : " On peut ajouter un petit lest dans le drone."}</p><p>Le centre de gravité G est <b>sous</b> le centre de poussée C : si le drone penche, le poids et la poussée le redressent.</p>`,
      ind: [{ t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : le recul du piston (environ ${n(c.x)} mm) comparé au recul autorisé (${P.xmax} mm)`, p: 0.5 }, { t: "Stable : G est sous C", p: 0.5, champs: ["stab"] }],
      champs: [ch("c12", "L'exigence 1.2 est…", o12), ch("stab", "Le drone reste à l'horizontale parce que…", ordre(["G est sous C", "G est au-dessus de C", "P est plus grand que Π"], 0, graine + 4))],
      texte: "Conclusion sur l'exigence 1.2 : cite le recul nécessaire du piston et le recul autorisé, puis compare-les.",
      err: `comparer le recul à la course totale (${P.c} mm) au lieu de la limite de l'exigence.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "meca-fluides", etape: 1, quoi: "traînée : T = ½·ρ·S·Cx·v², avec v en m/s et S la surface de face",
      q: `<p>Le drone avance à ${val(P.vk)} km/h. Convertir cette vitesse v en m/s. Déterminer la surface S<sub>f</sub> du drone vu de face (figure 7), puis la traînée T de l'eau (figure 4).</p>`,
      rep: `<p>${F(`v = ${FRAC(val(P.vk), "3,6")} = ${U(c.vm, "m/s")}`)}. ${F(`S<sub>f</sub> = ${FRAC(`π × ${val(P.d / 1000)}²`, "4")} = ${U(c.Sc, "m²")}`)}.</p><p>${F(`T = ½·ρ·S<sub>f</sub>·C<sub>x</sub>·v² = ½ × 1 025 × ${n(c.Sc)} × ${d(P.Cx, 2)} × ${n(c.vm)}² = ${U(c.Tr, "N")}`)}, opposée au mouvement.</p>`
        + `<figure>${route(P, { T: true }).replace("<svg ", '<svg style="max-width:118mm" ')}<figcaption>La traînée s'oppose au mouvement</figcaption></figure>`,
      ind: [{ t: `v = ${n(c.vm)} m/s`, p: 0.25, champs: ["vm"] }, { t: `S_f = π·d² / 4 = ${n(c.Sc)} m²`, p: 0.5, champs: ["Sc"] }, { t: `T = ½·ρ·S_f·Cx·v² = ${n(c.Tr)} N`, h: `T = ½·ρ·S<sub>f</sub>·C<sub>x</sub>·v² = ${n(c.Tr)} N`, p: 0.75, champs: ["Tr"] }],
      champs: [nb("vm", "v", "m/s", c.vm), nb("Sc", "S<sub>f</sub>", "m²", c.Sc), nb("Tr", "T", "N", c.Tr, { tol: 3 })],
      err: `garder des km/h (${n(c.Tr * 12.96)} N) ; oublier le ½ ou le carré ; prendre la masse volumique de l'air.` });
    Q.push({ n: "C.2", pts: 1.5, notion: "meca-fluides", etape: 2, quoi: "puissance contre la traînée : P = T·v ; rendement de la propulsion",
      q: `<p>Déterminer la puissance P<sub>u</sub> nécessaire pour vaincre la traînée. La propulsion a un rendement de ${d(P.eta, 2)} et les instruments consomment ${P.Pi} W : en déduire la puissance totale P<sub>b</sub> demandée à la batterie.</p>`,
      rep: `<p>${F(`P<sub>u</sub> = T·v = ${n(c.Tr)} × ${n(c.vm)} = ${U(c.Pu, "W")}`)}.</p><p>${F(`P<sub>b</sub> = ${FRAC("P<sub>u</sub>", "η")} + ${P.Pi} = ${FRAC(n(c.Pu), d(P.eta, 2))} + ${P.Pi} = ${U(c.Pt, "W")}`)}.</p>`,
      ind: [{ t: `P_u = T·v = ${n(c.Pu)} W`, p: 0.5, champs: ["Pu"] }, { t: `P_b = P_u / η + ${P.Pi} = ${n(c.Pt)} W`, p: 1, champs: ["Pt"] }],
      champs: [nb("Pu", "P<sub>u</sub>", "W", c.Pu, { tol: 3 }), nb("Pt", "P<sub>b</sub>", "W", c.Pt, { tol: 3 })],
      err: `multiplier par le rendement (${n(c.Pu * P.eta + P.Pi)} W) : la batterie doit fournir plus, pas moins ; oublier les instruments.` });
    Q.push({ n: "C.3", pts: 2, notion: "meca-fluides", etape: 2, quoi: "durée d'autonomie : énergie divisée par puissance ; distance parcourue",
      q: `<p>La batterie contient ${P.E} Wh. Déterminer la durée t<sub>a</sub> pendant laquelle le drone peut avancer à cette vitesse, en heures, puis la distance d<sub>a</sub> parcourue, en kilomètres.</p>`,
      rep: `<p>${F(`t<sub>a</sub> = ${FRAC("E", "P<sub>b</sub>")} = ${FRAC(P.E, n(c.Pt))} = ${U(c.h, "h")}`)}.</p><p>${F(`d<sub>a</sub> = ${val(P.vk)} × ${n(c.h)} = ${U(c.di, "km")}`)} : des km/h multipliés par des heures donnent des kilomètres.</p>`,
      ind: [{ t: `t_a = E / P_b = ${n(c.h)} h`, p: 1, champs: ["h"] }, { t: `d_a = v × t_a = ${n(c.di)} km`, p: 1, champs: ["di"] }],
      champs: [nb("h", "t<sub>a</sub>", "h", c.h, { tol: 4 }), nb("di", "d<sub>a</sub>", "km", c.di, { tol: 4 })],
      err: `multiplier des m/s par des heures (${n(c.vm * c.h)}) ; diviser la puissance par l'énergie.` });
    const o13 = ordre(["satisfaite : le drone va assez loin", "non satisfaite : la batterie s'arrête avant"], c.ok13 ? 0 : 1, graine + 5);
    Q.push({ n: "C.4", pts: 1.5, notion: "meca-fluides", etape: 3, quoi: "conclure sur une distance ; effet de la vitesse : traînée en v², puissance en v³",
      q: `<p>Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées. Dire ensuite par combien est multipliée la puissance P<sub>u</sub> si le drone va deux fois plus vite.</p>`,
      rep: `<p>Le drone peut parcourir ${U(c.di, "km")}, ${c.ok13 ? "plus" : "moins"} que les ${P.dmin} km demandés : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.${c.ok13 ? "" : " Aller moins vite suffirait peut-être : la puissance chute avec le cube de la vitesse."}</p><p>Deux fois plus vite : la traînée est multipliée par 2² = 4 et la puissance T·v par 2³ = <b>8</b>.</p>`,
      ind: [{ t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la distance possible (environ ${n(c.di)} km) comparée à la distance exigée (${P.dmin} km)`, p: 0.5 }, { t: "Vitesse doublée : puissance multipliée par 8", p: 0.5, champs: ["cube"] }],
      champs: [ch("c13", "L'exigence 1.3 est…", o13), ch("cube", "Deux fois plus vite, la puissance est multipliée par…", { options: ["2", "4", "8", "16"], bonne: 2 })],
      texte: "Conclusion sur l'exigence 1.3 : cite la distance possible et la distance exigée, puis compare-les.",
      err: `répondre 4 : c'est la traînée qui est multipliée par 4 ; conclure sans citer les deux distances.` });
    O.finir(Q);

    const DS = {
      n: 11, libelle: "DS 11 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 11", semaine: "Semaine 11", duree: "1 h",
      titre: "Drone sous-marin qui surveille le corail", theme: "Liaisons et fluides",
      notions: ["meca-liaisons", "meca-fluides"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – Le drone au-dessus d'un massif de corail, à Moorea", 145)
        + `<p>Quand l'eau du lagon devient trop chaude, le corail blanchit. Pour suivre sa santé, une équipe de Moorea fait passer chaque mois un drone sous-marin au-dessus des mêmes massifs. Il avance lentement, éclaire et filme.</p>
<p>Pour monter ou descendre, le drone n'a pas besoin d'hélice : il fait entrer ou sortir un peu d'eau de mer dans un ballast, avec un piston déplacé par une vis et un écrou. Une hélice, à l'arrière, le fait avancer (figure 1). La figure 2 donne les exigences du drone, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Filmer", "le corail"], txt: "Filmer les massifs de corail à profondeur constante, sans les toucher" }, [
          ["Ballast rapide", "1.1", `Remplir le ballast en moins de ${P.tmax}\u00a0s`],
          ["Équilibre", "1.2", `Rester entre deux eaux avec un recul du piston de ${P.xmax}\u00a0mm au plus`],
          ["Distance", "1.3", `Parcourir au moins ${P.dmin}\u00a0km à ${val(P.vk)}\u00a0km/h avec une batterie`],
          ["Profondeur", "1.4", "Descendre jusqu'à 40\u00a0m"],
          ["Sécurité", "1.5", "Remonter seul à la surface en cas de panne"]], "Diagramme des exigences : l'exigence 1, filmer le corail, est décomposée en ballast rapide (1.1), équilibre (1.2), distance (1.3), profondeur (1.4) et sécurité (1.5)"), "Figure 2 – Diagramme des exigences du drone (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes du drone", 140)
        + O.caracteristiques([
          ["Eau de mer", [["Masse volumique ρ", "1 025 kg/m³"]]],
          ["Ballast", [["Pas de la vis", `${val(P.p)} mm`], ["Course du piston", `${P.c} mm`], ["Diamètre D du piston", `${P.D} mm`]]],
          ["Drone, ballast vide", [["Masse m", `${val(P.m)} kg`], ["Volume V", `${val(P.V)} L`], ["Diamètre d, vu de face", `${P.d} mm`], ["Coefficient de traînée C<sub>x</sub>", d(P.Cx, 2)]]],
          ["Énergie", [["Batterie", `${P.E} Wh`], ["Rendement de la propulsion", d(P.eta, 2)], ["Puissance des instruments", `${P.Pi} W`]]]], "Figure 4 – Caractéristiques du drone"),
      parties: [
        { titre: "Partie A · Le ballast à vis",
          objectif: "L'objectif de cette partie est de comprendre le mécanisme du ballast et de vérifier sa rapidité (exigence 1.1).",
          intro: `<p>La figure 5 montre le ballast en coupe. Les pièces sont regroupées en trois classes : le bâti 0 (corps du drone, moteur, cylindre, doigt), la vis 1 et l'écrou-piston 2.</p>` + fig(ballast(P), "Figure 5 – Le ballast, en coupe", 142), questions: Q.slice(0, 4) },
        { titre: "Partie B · Rester entre deux eaux",
          objectif: "L'objectif de cette partie est de déterminer la quantité d'eau à embarquer, puis de vérifier le recul du piston (exigence 1.2).",
          intro: `<p>La figure 6 montre le drone entièrement immergé, à l'arrêt.</p>` + fig(flotte(P), "Figure 6 – Le drone sous l'eau, ballast vide", 130), questions: Q.slice(4, 8) },
        { titre: "Partie C · Avancer longtemps",
          objectif: "L'objectif de cette partie est de vérifier la distance que le drone peut parcourir avec une batterie (exigence 1.3).",
          intro: `<p>Le drone avance à vitesse constante au-dessus du récif (figure 7). L'eau le freine : c'est la traînée, ${F("T = ½·ρ·S<sub>f</sub>·C<sub>x</sub>·v²")}.</p>` + fig(route(P), "Figure 7 – Le drone en route", 128), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds11", ds: "DS 11", module: "dsb-ds11", titre: "Drone sous-marin qui surveille le corail", duree_min: 60,
    notions: ["meca-liaisons", "meca-fluides"], REF, make, tirage, prep: "ds11",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^A/.test(q.n) ? ballast(P) : /^B/.test(q.n) ? flotte(P) : route(P)) });
})();
