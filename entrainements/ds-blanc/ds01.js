/* =====================================================================
   DS n° 1 BLANC · « Exigences et chaînes » : volets anticycloniques motorisés d'une école de Papara (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, diagramme des exigences (relations, conversions, comparaison à une exigence, conclusion) ;
   partie B, chaîne de puissance (fonctions des constituants, grandeurs des liens, puissance absorbée et courant, énergie d'une alerte, autonomie) ;
   partie C, chaîne d'information (acquérir, traiter, communiquer ; lire un enregistrement et une condition ; rôle du préactionneur).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigencesLiees) return;
  const { F, FRAC, L, T, multi, ground, svg, fig, n, ent, dec, val, ordre, nb, ch, unite: U, loin } = O;
  const UB = 12, G = 9.81;
  const REF = { vs: 90, ka: 2.4, H: 1.4, B: 1.2, mu: 12, mmax: 25, vv: 5, N: 8, Tm: 5, Ff: 240, e1: 0.7, e2: 0.55, e3: 0.9, Qb: 7, dod: 50, Pv: 0.35, nj: 3, na: 3,
    a: 8, b: 14, cc: 26, td: 10, ic: 20 };

  function calc(P) {
    const vms = P.vs / 3.6, f = P.vs / P.ka, S = P.H * P.B, m = S * P.mu, t = P.H * 100 / P.vv, Tt = P.N * t, Tmn = Tt / 60;
    const Pu = P.Ff * P.vv / 100, eta = P.e1 * P.e2 * P.e3, Pe = Pu / eta, I = Pe / UB, ta = 2 * Tt, Pm = Math.round(0.8 * Pe), Pst = 5 * Math.round(2 * Pe / 5), Ea = Pm * ta / 3600,          /* Pm : moyenne d'une alerte (la descente demande moins que la montée) ; Pst : au démarrage */
      Ev = P.Pv * 24 * P.nj, Et = Ev + P.na * Ea, Es = UB * P.Qb, Eu = Es * P.dod / 100;
    const to = P.cc + P.td, tf = to + Tt, Pc = 5 * P.ic / 1000;
    return { vms, f, S, m, t, Tt, Tmn, Pu, eta, Pe, I, ta, Pm, Pst, Ea, Ev, Et, Es, Eu, to, tf, Pc, ok13: Tmn <= P.Tm, ok14: m <= P.mmax, ok15: Et <= Eu };
  }
  function valide(P, c) {
    return loin(c.Tmn, P.Tm, 0.1) && c.Tmn / P.Tm >= 0.5 && c.Tmn / P.Tm <= 1.6 && loin(c.m, P.mmax, 0.08) && c.m / P.mmax >= 0.6 && c.m / P.mmax <= 1.4 && P.Ff >= 1.1 * c.m * G && P.Ff <= 1.45 * c.m * G
      && c.Pe >= 18 && c.Pe <= 95 && c.Ea >= 1.5 && c.Ea <= 14 && loin(c.Et, c.Eu, 0.08) && c.Et / c.Eu >= 0.5 && c.Et / c.Eu <= 1.6 && P.na * c.Ea >= 0.2 * c.Et && P.b - P.a < P.td - 1 && P.cc - P.b >= 8 && c.to <= 46;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 20000; i++) {
      const a = pick([6, 8, 10]), H = pick([1.2, 1.3, 1.4, 1.5, 1.6]), B = pick([0.9, 1, 1.2, 1.4]), mu = pick([10, 12, 14]), m = H * B * mu;
      const P = { vs: pick([72, 81, 90, 99, 108]), ka: pick([2.4, 2.5, 3]), H, B, mu, mmax: pick([18, 20, 22, 25, 28, 30]), vv: pick([4, 5, 6, 7, 8]), N: pick([6, 8, 9, 10, 12]), Tm: pick([3, 4, 5, 6]), Ff: 10 * Math.round(m * G * pick([1.15, 1.2, 1.3]) / 10),
        e1: pick([0.65, 0.7, 0.72, 0.75]), e2: pick([0.5, 0.55, 0.6, 0.65]), e3: pick([0.88, 0.9, 0.92]), Qb: pick([7, 7, 9, 12]), dod: pick([50, 50, 60, 80]), Pv: pick([0.3, 0.35, 0.4, 0.5, 0.6, 0.7]), nj: pick([2, 3, 4]), na: pick([3, 4, 5, 6]),
        a, b: a + pick([4, 5, 6, 7]), cc: pick([24, 26, 28, 30]), td: pick([8, 10, 12]), ic: pick([10, 20, 25]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const palmier = (x, y) => `<path d="M${x} ${y}Q${x + 2} ${y - 34} ${x + 16} ${y - 58}" class="v-ink" style="stroke-width:3"/>` + [[26, -10], [30, 0], [26, 10], [16, 16], [22, -18]].map(([dx, dy]) => `<path d="M${x + 16} ${y - 58}q${dx * 0.55} ${dy * 0.3 - 6} ${dx} ${dy}" class="v-thin" style="stroke-width:1.8"/>`).join("");
  function site() {
    let s = ground(4, 396, 184);
    s += [[14, 34, 46], [30, 58, 40], [8, 84, 34]].map(([x, y, l]) => `<path d="M${x} ${y}h${l}q8 0 8 -7t-7 -6" class="v-thin" style="stroke:var(--ink-3)"/>`).join("") + T(16, 24, "vent", "v-ster") + palmier(66, 184);
    /* école : toit, mur, trois fenêtres (volet ouvert, à moitié, fermé) */
    s += `<path d="M118 82L142 48H352L376 82Z" class="v-body"/><rect x="128" y="82" width="238" height="102" class="v-box"/>`;
    [[146, 0.12], [214, 0.55], [282, 1]].forEach(([x, k]) => {
      s += `<rect x="${x}" y="98" width="46" height="8" rx="2" class="v-body"/><rect x="${x}" y="106" width="46" height="52" class="v-box"/><path d="M${x + 23} 106V158M${x} 132H${x + 46}" class="v-hatch"/>`;
      const h = 52 * k; s += `<rect x="${x}" y="106" width="46" height="${h.toFixed(1)}" style="fill:var(--accent);fill-opacity:.28;stroke:var(--ink);stroke-width:1.2"/>`; for (let y = 106 + 6; y < 106 + h; y += 6) s += L(x, y, x + 46, y, "v-hatch");
    });
    s += L(237, 136, 237, 154, "v-t", "c");
    /* panneau solaire, mât et anémomètre, coffret */
    s += `<path d="M170 60L182 48H226L214 60Z" class="v-body" style="fill:var(--accent);fill-opacity:.35"/><path d="M184 60L196 48M199 60L211 48" class="v-hatch"/>` + L(338, 48, 338, 14, "v-ink") + L(326, 14, 350, 14, "v-ink") + `<path d="M326 10a5 5 0 0 1 0 8Z" class="v-dot"/><path d="M350 18a5 5 0 0 1 0 -8Z" class="v-dot"/>`;
    s += `<rect x="338" y="120" width="20" height="28" rx="2" class="v-body"/><circle cx="348" cy="128" r="3" class="v-dot"/><path d="M343 140h10" class="v-ink"/>`;
    s += T(320, 12, "anémomètre", "v-ster", "end") + T(198, 42, "panneau solaire", "v-ster", "middle") + T(237, 174, "volets roulants", "v-ster", "middle") + T(384, 116, "coffret", "v-ster", "middle");
    return svg("0 0 400 196", s, "Une école pendant un coup de vent : un palmier plié, trois fenêtres dont les volets roulants descendent, un panneau solaire et un anémomètre sur le toit, un coffret de commande au mur");
  }
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="362" height="262" class="v-thin"/>` + `<path d="M4 4 L212 4 L212 16 L204 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Volets de l'école", "v-smb");
    s += b(12, 50, "anémomètre", ["Capteur de", "vent"]) + b(139, 50, "commande", ["Carte de", "commande"]) + b(266, 50, "modem", ["Envoi de SMS", "au directeur"]);
    s += b(12, 130, "bouton", ["Fermer /", "ouvrir"]) + b(139, 130, "relais", ["Relais montée,", "relais descente"]) + b(266, 130, "moteur", ["Moteur à", "courant continu"]);
    s += b(12, 210, "solaire", ["Panneau et", "régulateur"]) + b(139, 210, "batterie", ["Batterie", `${UB} V`]) + b(266, 210, "enroulement", ["Réducteur, tube", "et tablier"]);
    s += L(100, 74, 137, 74, "v-thin", "k") + T(119, 68, "f", "v-ster", "middle") + L(227, 74, 264, 74, "v-thin", "k") + T(246, 68, "texte", "v-ster", "middle") + `<path d="M100 150H118V88H137" class="v-thin" marker-end="url(#m-k)"/>` + T(123, 120, "0 / 1", "v-ster") + L(183, 98, 183, 128, "v-thin", "k") + T(189, 116, "ordres", "v-ster");
    s += L(227, 154, 264, 154, "v-thin", "k") + T(246, 148, "U, I", "v-ster", "middle") + L(310, 178, 310, 208, "v-thin", "k") + T(316, 196, "C, ω", "v-ster") + L(183, 210, 183, 180, "v-thin", "k") + T(189, 198, `${UB} V`, "v-ster") + L(100, 234, 137, 234, "v-thin", "k") + T(119, 228, "U, I", "v-ster", "middle");
    s += L(354, 234, 361, 234, "v-thin") + `<rect x="361" y="228" width="10" height="12" class="v-box"/>` + L(371, 234, 377, 234, "v-inf", "d") + `<rect x="378" y="212" width="20" height="44" class="v-box" style="stroke-dasharray:4 3"/><text transform="translate(391 234) rotate(-90)" class="v-ster" text-anchor="middle">fenêtre</text>`;
    return svg("0 0 402 270", s, "Diagramme de blocs internes : l'anémomètre et le bouton informent la carte de commande, qui envoie des SMS par un modem et des ordres à deux relais ; les relais, alimentés par la batterie de 12 volts, alimentent le moteur à courant continu, qui entraîne le réducteur, le tube et le tablier devant la fenêtre ; un panneau solaire recharge la batterie");
  }
  /* Figure 5 : chaîne de puissance ; o.f : fonctions du corrigé */
  function chaine(P, o) {
    o = o || {}; const B = [["Batterie", 50, "alimenter"], ["Relais", 48, "moduler"], ["Moteur", 50, "convertir"], ["Réducteur", 58, "transmettre"], ["Tube", 44, "transmettre"], ["Tablier", 50, "agir"]], num = { 2: 1, 3: 2, 4: 3 }, eta = { 2: P.e1, 3: P.e2, 4: P.e3 }; let s = "", x = 3; const e = 18.8;
    B.forEach(([t, w, f], i) => {
      s += `<rect x="${x}" y="50" width="${w}" height="36" rx="4" class="${i > 1 && i < 5 ? "v-body" : "v-box"}"/>` + T(x + w / 2, 72, t, "v-smb", "middle");
      if (eta[i]) s += T(x + w / 2, 42, `η = ${dec(eta[i], 2)}`, "v-sm", "middle");
      if (o.f) s += T(x + w / 2, i % 2 ? 114 : 101, f, "v-ster", "middle");
      if (i < 5) { s += L(x + w, 68, x + w + e, 68, "v-el", "a"); if (num[i]) s += `<circle cx="${x + w + e / 2}" cy="22" r="8.500" class="v-numc"/>` + T(x + w + e / 2, 26, num[i], "v-numt", "middle") + L(x + w + e / 2, 31, x + w + e / 2, 62, "v-hatch"); }
      x += w + e;
    });
    return svg(`0 8 400 ${o.f ? 112 : 84}`, s, `Chaîne de puissance d'un volet : batterie, relais, moteur de rendement ${dec(P.e1, 2)}, réducteur de rendement ${dec(P.e2, 2)}, tube d'enroulement de rendement ${dec(P.e3, 2)}, tablier ; trois liens sont numérotés, 1 entre le moteur et le réducteur, 2 entre le réducteur et le tube, 3 entre le tube et le tablier`);
  }
  /* Figure 6 : vent enregistré ; o.c : construction du corrigé */
  function vent(P, o) {
    o = o || {}; const c = calc(P), ym = P.vs + 40, a = O.axes({ x0: 46, y0: 176, w: 318, h: 128, xmax: 60, ymax: ym, pasx: 10, pasy: 20, petitx: 2, petity: 10, nomx: "temps (s)", nomy: "vitesse du vent (km/h)" }), X = a.X, Y = a.Y, v = P.vs; let s = a.s;
    const pts = [[0, v - 38], [P.a - 4, v - 26], [P.a - 2, v - 10], [P.a, v], [(P.a + P.b) / 2, v + 17], [P.b, v], [P.b + 2, v - 14], [P.b + 5, v - 28], [P.cc - 3, v - 16], [P.cc, v], [P.cc + 3, v + 16], [P.cc + 8, v + 9], [P.cc + 13, v + 24], [P.cc + 18, v + 13], [P.cc + 24, v + 27], [60, v + 18]];
    if (o.c) s += `<rect x="${X(P.a)}" y="${Y(ym)}" width="${X(P.b) - X(P.a)}" height="${Y(0) - Y(ym)}" style="fill:var(--ink-3);fill-opacity:.16"/><rect x="${X(P.cc)}" y="${Y(ym)}" width="${X(c.to) - X(P.cc)}" height="${Y(0) - Y(ym)}" style="fill:var(--coulomb);fill-opacity:.14"/>`;
    s += L(X(0), Y(v), X(60), Y(v), "v-t") + T(X(60) - 2, Y(v) + 13, `seuil : ${v} km/h`, "v-smb", "end") + `<polyline points="${pts.map(([t, y]) => `${X(t).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")}" class="v-curve"/>`;
    if (o.c) s += T((X(P.a) + X(P.b)) / 2, Y(6), `${P.b - P.a} s`, "v-smb", "middle") + T((X(P.cc) + X(c.to)) / 2, Y(6), `${P.td} s`, "v-smb", "middle") + L(X(c.to), Y(ym), X(c.to), Y(0), "v-t") + T(X(c.to) + 5, Y(24), `ordre à ${c.to} s`, "v-smb");
    return svg("0 14 400 196", s, `Vitesse du vent pendant une minute : elle dépasse le seuil de ${v} kilomètres par heure de ${P.a} à ${P.b} secondes, repasse dessous, puis le dépasse de nouveau à ${P.cc} secondes et reste au-dessus`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), d = dec, graine = Math.round(P.vs + P.N + P.Ff / 10 + P.Qb), Q = [];
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "ana-exigences", etape: 1, quoi: "relations d'un diagramme des exigences : contenance, «satisfy», «verify»",
      q: `<p>À l'aide du diagramme des exigences (figure 2), donner : le constituant qui satisfait l'exigence 1.3 ; l'essai qui vérifie l'exigence 1.2 ; la signification du symbole ⊕ sous l'exigence 1.</p>`,
      rep: `<p>La flèche «satisfy» part du constituant : l'exigence 1.3 est satisfaite par <b>le motoréducteur</b>.</p><p>La flèche «verify» part d'un essai : l'exigence 1.2 est vérifiée par <b>l'essai en soufflerie</b>.</p><p>⊕ est la <b>contenance</b> : l'exigence 1 contient les exigences 1.1 à 1.5, qui la détaillent.</p>`,
      ind: [{ t: "Exigence 1.3 satisfaite par le motoréducteur", p: 0.5, champs: ["sat"] }, { t: "Exigence 1.2 vérifiée par l'essai en soufflerie", p: 0.5, champs: ["ver"] }, { t: "⊕ : l'exigence 1 contient les exigences 1.1 à 1.5", p: 0.5, champs: ["plus"] }],
      champs: [ch("sat", "L'exigence 1.3 est satisfaite par…", ordre(["le motoréducteur", "la batterie", "la pesée d'un volet", "l'essai en soufflerie"], 0, graine)), ch("ver", "L'exigence 1.2 est vérifiée par…", ordre(["l'essai en soufflerie", "la carte de commande", "la batterie", "le motoréducteur"], 0, graine + 1)),
        ch("plus", "Le symbole ⊕ signifie que l'exigence 1…", ordre(["contient les exigences 1.1 à 1.5", "est vérifiée par les exigences 1.1 à 1.5", "est plus importante que les autres", "s'ajoute aux autres exigences"], 0, graine + 2))],
      err: "confondre «satisfy», qui part d'un constituant (la solution), et «verify», qui part d'un essai ou d'une mesure ; lire la flèche à l'envers : elle va toujours vers l'exigence." });
    Q.push({ n: "A.2", pts: 1.5, notion: "ana-exigences", etape: 2, quoi: "convertir le seuil d'une exigence : km/h en m/s, vitesse en fréquence de capteur",
      q: `<p>Relever la vitesse du vent qui déclenche la fermeture (exigence 1.2) et l'exprimer en m/s. L'anémomètre donne une impulsion par seconde, soit 1 Hz, quand le vent souffle à ${val(P.ka)} km/h (figure 4) : déterminer la fréquence f des impulsions à ce seuil.</p>`,
      rep: `<p>${F(`v = ${P.vs} km/h = ${FRAC(P.vs, "3,6")} = ${U(c.vms, "m/s")}`)}.</p><p>La fréquence est proportionnelle à la vitesse du vent : ${F(`f = ${FRAC(P.vs, val(P.ka))} = ${U(c.f, "Hz")}`)}. La carte compte donc environ ${ent(c.f)} impulsions par seconde.</p>`,
      ind: [{ t: `v = ${P.vs} km/h = ${n(c.vms)} m/s`, p: 0.75, champs: ["vms"] }, { t: `f = ${P.vs} / ${val(P.ka)} = ${n(c.f)} Hz`, p: 0.75, champs: ["f"] }],
      champs: [nb("vms", "v", "m/s", c.vms), nb("f", "f", "Hz", c.f)],
      err: `multiplier par 3,6 au lieu de diviser (${n(P.vs * 3.6)} m/s) ; calculer f avec des m/s (${n(c.vms / P.ka)} Hz) alors que la caractéristique du capteur est en km/h.` });
    const o13 = ordre([`satisfaite : tous les volets sont fermés à temps`, `non satisfaite : la fermeture de tous les volets est trop longue`, "satisfaite : un volet se ferme bien plus vite que la durée exigée"], c.ok13 ? 0 : 1, graine);
    Q.push({ n: "A.3", pts: 2, notion: "ana-exigences", etape: 3, quoi: "vérifier une durée exigée : durée d'un volet, durée totale, conclusion rédigée",
      q: `<p>Le tablier d'un volet descend de ${d(P.H, 2)} m à ${P.vv} cm/s. Pour ménager la batterie, les ${P.N} volets se ferment <b>l'un après l'autre</b>. Déterminer la durée de fermeture d'un volet, en secondes, puis celle de tous les volets, en minutes. Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${d(P.H, 2)} m = ${ent(P.H * 100)} cm : ${F(`t = ${FRAC(ent(P.H * 100), P.vv)} = ${U(c.t, "s")}`)}.</p><p>${F(`T = ${P.N} × ${n(c.t)} = ${n(c.Tt)} s = ${FRAC(n(c.Tt), "60")} = ${U(c.Tmn, "min")}`)}.</p><p>La fermeture de l'école dure ${U(c.Tmn, "min")}, ${c.ok13 ? "moins" : "plus"} que les ${P.Tm} min exigées : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.${c.ok13 ? "" : " On pourrait fermer deux volets à la fois, si la batterie peut fournir le courant."}</p>`,
      ind: [{ t: `t = ${n(c.t)} s pour un volet`, p: 0.5, champs: ["t"] }, { t: `T = ${P.N} × t = ${n(c.Tmn)} min pour toute l'école`, p: 0.5, champs: ["Tt"] }, { t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la durée totale (environ ${n(c.Tmn)} min) comparée à la durée exigée (${P.Tm} min)`, p: 0.5 }],
      champs: [nb("t", "Durée pour un volet", "s", c.t), nb("Tt", "Durée pour tous les volets", "min", c.Tmn), ch("c13", "L'exigence 1.3 est…", o13)],
      texte: "Conclusion sur l'exigence 1.3 : cite la durée totale de fermeture et la durée exigée, puis compare-les.",
      err: `mélanger les mètres et les centimètres (${n(P.H / P.vv)} s) ; comparer la durée d'un seul volet à l'exigence, qui porte sur toute l'école ; comparer des secondes à des minutes.` });
    const o14 = ordre([`satisfaite : un volet ne dépasse pas la masse maximale`, `non satisfaite : un volet dépasse la masse maximale`], c.ok14 ? 0 : 1, graine + 1);
    Q.push({ n: "A.4", pts: 1, notion: "ana-exigences", etape: 2, quoi: "calculer une masse à partir d'une surface, comparer à un maximum",
      q: `<p>Déterminer la masse m du tablier d'un volet (figure 4), puis dire si l'exigence 1.4 est satisfaite.</p>`,
      rep: `<p>Surface : ${F(`S = ${d(P.H, 2)} × ${d(P.B, 2)} = ${U(c.S, "m²")}`)}. Masse : ${F(`m = ${P.mu} × ${n(c.S)} = ${U(c.m, "kg")}`)}.</p><p>${n(c.m)} kg ${c.ok14 ? "≤" : "&gt;"} ${P.mmax} kg : <b>l'exigence 1.4 ${c.ok14 ? "est" : "n'est pas"} satisfaite</b>.</p>`,
      ind: [{ t: `m = ${P.mu} × ${d(P.H, 2)} × ${d(P.B, 2)} = ${n(c.m)} kg`, p: 0.5, champs: ["m"] }, { t: `Exigence 1.4 ${c.ok14 ? "satisfaite" : "non satisfaite"} (${n(c.m)} kg ${c.ok14 ? "≤" : ">"} ${P.mmax} kg)`, p: 0.5, champs: ["c14"] }],
      champs: [nb("m", "m", "kg", c.m), ch("c14", "L'exigence 1.4 est…", o14)],
      err: `prendre la masse d'un mètre carré (${P.mu} kg) pour la masse du volet ; se tromper de sens : « au plus » veut dire que la masse doit rester en dessous du maximum.` });

    /* Partie B */
    const FO = ["alimenter", "moduler (distribuer)", "convertir", "transmettre", "agir"];
    Q.push({ n: "B.1", pts: 2, notion: "ana-structure", etape: 1, quoi: "fonctions de la chaîne de puissance : alimenter, moduler, convertir, transmettre, agir",
      q: `<p>Donner la fonction de chacun de ces constituants dans la chaîne de puissance (figure 5) : la batterie, le relais, le moteur et le réducteur.</p>`,
      rep: `<p>La batterie <b>alimente</b>. Le relais laisse passer ou coupe le courant : il <b>module</b> (on dit aussi distribuer). Le moteur change l'énergie électrique en énergie mécanique : il <b>convertit</b>. Le réducteur garde une rotation, mais adapte la vitesse et le couple : il <b>transmet</b>.</p>`
        + `<figure>${chaine(P, { f: true }).replace("<svg ", '<svg style="max-width:135mm" ')}<figcaption>La fonction de chaque constituant</figcaption></figure>`,
      ind: [{ t: "Batterie : alimenter", p: 0.5, champs: ["f1"] }, { t: "Relais : moduler (distribuer)", p: 0.5, champs: ["f2"] }, { t: "Moteur : convertir", p: 0.5, champs: ["f3"] }, { t: "Réducteur : transmettre", p: 0.5, champs: ["f4"] }],
      champs: [ch("f1", "La batterie sert à…", { options: FO, bonne: 0 }), ch("f2", "Le relais sert à…", { options: FO, bonne: 1 }), ch("f3", "Le moteur sert à…", { options: FO, bonne: 2 }), ch("f4", "Le réducteur sert à…", { options: FO, bonne: 3 })],
      err: "confondre convertir (l'énergie change de nature) et transmettre (elle reste mécanique) ; ranger le relais avec la carte de commande : l'énergie du moteur passe bien par lui." });
    const GR = ["une tension U et une intensité I", "un couple C et une vitesse angulaire ω", "une force F et une vitesse v"];
    Q.push({ n: "B.2", pts: 1.5, notion: "ana-structure", etape: 2, quoi: "nature de l'énergie et grandeurs d'un lien : effort et flux",
      q: `<p>Donner les deux grandeurs portées par chacun des liens 1, 2 et 3 (figure 5).</p>`,
      rep: `<p>Lien 1, à la sortie du moteur : énergie mécanique de rotation, <b>C et ω</b>. Lien 2, à la sortie du réducteur : encore une rotation, plus lente, avec un couple plus grand, <b>C et ω</b>. Lien 3 : le tube enroule le tablier, qui monte ou descend en ligne droite, <b>F et v</b>.</p>`,
      ind: [{ t: "Lien 1 : C et ω", p: 0.5, champs: ["l1"] }, { t: "Lien 2 : C et ω", p: 0.5, champs: ["l2"] }, { t: "Lien 3 : F et v", p: 0.5, champs: ["l3"] }],
      champs: [ch("l1", "Le lien 1 porte…", ordre(GR, 1, graine)), ch("l2", "Le lien 2 porte…", ordre(GR, 1, graine + 1)), ch("l3", "Le lien 3 porte…", ordre(GR, 2, graine + 2))],
      err: "choisir U et I à la sortie du moteur : l'énergie n'est plus électrique ; croire que le réducteur change la rotation en translation : c'est le tube qui le fait." });
    Q.push({ n: "B.3", pts: 2, notion: "ana-structure", etape: 2, quoi: "puissance utile P = F·v, rendement global, puissance absorbée, courant",
      q: `<p>À l'ouverture, le cas le plus dur, le tube tire le tablier avec une force F = ${P.Ff} N, à ${P.vv} cm/s. Déterminer la puissance utile P<sub>u</sub>, le rendement global η de la chaîne (le relais ne perd rien), la puissance P<sub>e</sub> fournie par la batterie, puis l'intensité I du courant.</p>`,
      rep: `<p>${P.vv} cm/s = ${d(P.vv / 100, 2)} m/s : ${F(`P<sub>u</sub> = F·v = ${P.Ff} × ${d(P.vv / 100, 2)} = ${U(c.Pu, "W")}`)}.</p><p>${F(`η = ${d(P.e1, 2)} × ${d(P.e2, 2)} × ${d(P.e3, 2)} = ${n(c.eta)}`)}.</p><p>${F(`P<sub>e</sub> = ${FRAC("P<sub>u</sub>", "η")} = ${FRAC(n(c.Pu), n(c.eta))} = ${U(c.Pe, "W")}`)} ; ${F(`I = ${FRAC("P<sub>e</sub>", "U")} = ${FRAC(n(c.Pe), UB)} = ${U(c.I, "A")}`)}.</p>`,
      ind: [{ t: `P_u = F·v = ${n(c.Pu)} W`, p: 0.5, champs: ["Pu"] }, { t: `η = ${n(c.eta)}`, p: 0.5, champs: ["eta"] }, { t: `P_e = P_u / η = ${n(c.Pe)} W`, p: 0.5, champs: ["Pe"] }, { t: `I = P_e / U = ${n(c.I)} A`, p: 0.5, champs: ["I"] }],
      champs: [nb("Pu", "P<sub>u</sub>", "W", c.Pu), nb("eta", "η (nombre décimal)", "", c.eta), nb("Pe", "P<sub>e</sub>", "W", c.Pe), nb("I", "I", "A", c.I)],
      err: `laisser la vitesse en cm/s (${n(P.Ff * P.vv)} W) ; additionner les rendements ; multiplier par η au lieu de diviser (${n(c.Pu * c.eta)} W) : la batterie fournit plus que la puissance utile.` });
    const o15 = ordre(["satisfaite : la batterie a assez d'énergie utilisable", "non satisfaite : la batterie n'a pas assez d'énergie utilisable"], c.ok15 ? 0 : 1, graine + 2);
    Q.push({ n: "B.4", pts: 2, notion: "ana-structure", etape: 3, quoi: "énergie d'une alerte, énergie de veille, conclusion sur l'autonomie",
      q: `<p>Pour une alerte, on ferme puis on rouvre les ${P.N} volets : la batterie fournit en moyenne ${c.Pm} W aux moteurs, pendant ${n(c.ta)} s. Le reste du temps, la carte et l'anémomètre consomment ${val(P.Pv)} W en permanence. Déterminer l'énergie E<sub>a</sub> d'une alerte, puis l'énergie totale E<sub>t</sub> pour ${P.nj} jours et ${P.na} alertes, en Wh. L'énergie utilisable de la batterie est de ${n(c.Eu)} Wh : conclure vis-à-vis de l'exigence 1.5, en citant les deux valeurs comparées.</p>`,
      rep: `<p>La durée se met en heures : ${F(`E<sub>a</sub> = P·t = ${c.Pm} × ${FRAC(n(c.ta), "3 600")} = ${U(c.Ea, "Wh")}`)}.</p><p>Veille : ${F(`${val(P.Pv)} × ${P.nj} × 24 = ${U(c.Ev, "Wh")}`)}. Total : ${F(`E<sub>t</sub> = ${n(c.Ev)} + ${P.na} × ${n(c.Ea)} = ${U(c.Et, "Wh")}`)}.</p><p>Il faut ${U(c.Et, "Wh")}, ${c.ok15 ? "moins" : "plus"} que les ${n(c.Eu)} Wh utilisables : <b>l'exigence 1.5 ${c.ok15 ? "est" : "n'est pas"} satisfaite</b>.${c.Ev > P.na * c.Ea ? " C'est la veille, pas les moteurs, qui vide le plus la batterie." : ""}</p>`,
      ind: [{ t: `E_a = P·t = ${n(c.Ea)} Wh (durée en heures)`, p: 0.5, champs: ["Ea"] }, { t: `E_t = veille + ${P.na} alertes = ${n(c.Et)} Wh`, p: 0.5, champs: ["Et"] }, { t: `Exigence 1.5 ${c.ok15 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c15"] }, { t: `Conclusion rédigée : l'énergie nécessaire (environ ${n(c.Et)} Wh) comparée à l'énergie utilisable (${n(c.Eu)} Wh)`, p: 0.5 }],
      champs: [nb("Ea", "E<sub>a</sub>", "Wh", c.Ea, { tol: 3 }), nb("Et", "E<sub>t</sub>", "Wh", c.Et, { tol: 3 }), ch("c15", "L'exigence 1.5 est…", o15)],
      texte: "Conclusion sur l'exigence 1.5 : cite l'énergie nécessaire et l'énergie utilisable de la batterie, puis compare-les.",
      err: `laisser la durée en secondes (${n(c.Pm * c.ta)}, ce sont des joules) ; oublier la consommation en veille (${n(P.na * c.Ea)} Wh) ; compter une seule alerte ; conclure sans citer de valeurs.` });

    /* Partie C */
    const FI = ["acquérir", "traiter", "communiquer", "moduler (distribuer)"];
    Q.push({ n: "C.1", pts: 1.5, notion: "ana-structure", etape: 1, quoi: "fonctions de la chaîne d'information : acquérir, traiter, communiquer",
      q: `<p>Donner la fonction de l'anémomètre, de la carte de commande et du modem dans la chaîne d'information (figure 3).</p>`,
      rep: `<p>L'anémomètre change une grandeur physique, la vitesse du vent, en information : il <b>acquiert</b>. La carte compare, compte et décide : elle <b>traite</b>. Le modem envoie un SMS au directeur : il <b>communique</b>.</p>`,
      ind: [{ t: "Anémomètre : acquérir", p: 0.5, champs: ["i1"] }, { t: "Carte de commande : traiter", p: 0.5, champs: ["i2"] }, { t: "Modem : communiquer", p: 0.5, champs: ["i3"] }],
      champs: [ch("i1", "L'anémomètre sert à…", { options: FI, bonne: 0 }), ch("i2", "La carte de commande sert à…", { options: FI, bonne: 1 }), ch("i3", "Le modem sert à…", { options: FI, bonne: 2 })],
      err: "mettre les relais dans la chaîne d'information : ils reçoivent un ordre, mais c'est l'énergie du moteur qui les traverse ; confondre acquérir (une grandeur devient une information) et communiquer (l'information sort du système)." });
    Q.push({ n: "C.2", pts: 2, notion: "ana-structure", etape: 2, quoi: "appliquer une condition à un enregistrement : seuil dépassé pendant une durée",
      q: `<p>La carte donne l'ordre de fermer quand le vent dépasse le seuil <b>pendant ${P.td} s sans interruption</b>. À l'aide de la figure 6, déterminer pendant combien de temps la première rafale dépasse le seuil, puis l'instant t<sub>o</sub> où la carte donne l'ordre de fermer.</p>`,
      rep: `<p>La première rafale dépasse ${P.vs} km/h de ${P.a} s à ${P.b} s, donc pendant ${F(`${P.b} − ${P.a} = ${P.b - P.a}&nbsp;s`)} : moins de ${P.td} s, la carte ne fait rien.</p><p>Le vent repasse au-dessus du seuil à ${P.cc} s et y reste. L'ordre part ${P.td} s plus tard : ${F(`t<sub>o</sub> = ${P.cc} + ${P.td} = ${c.to}&nbsp;s`)}.</p>`
        + `<figure>${vent(P, { c: true }).replace("<svg ", '<svg style="max-width:120mm" ')}<figcaption>Une rafale trop courte, puis un vent fort qui dure</figcaption></figure>`,
      ind: [{ t: `Première rafale : ${P.b - P.a} s au-dessus du seuil`, p: 0.75, champs: ["raf"] }, { t: `Ordre de fermeture à t_o = ${P.cc} + ${P.td} = ${c.to} s`, p: 1.25, champs: ["to"] }],
      champs: [nb("raf", "Durée de la première rafale", "s", P.b - P.a, { abs: 0.5 }), nb("to", "t<sub>o</sub>", "s", c.to, { abs: 1 })],
      err: `répondre ${P.a} s, dès que le vent touche le seuil ; répondre ${P.a + P.td} s : la première rafale s'est arrêtée avant ; additionner les durées des deux dépassements : il faut ${P.td} s sans interruption.` });
    Q.push({ n: "C.3", pts: 1, notion: "ana-structure", etape: 2, quoi: "rôle d'une temporisation dans le traitement de l'information",
      q: `<p>Que se passerait-il si la carte donnait l'ordre dès que le vent dépasse le seuil, sans attendre ${P.td} s ?</p>`,
      rep: `<p><b>Une seule rafale de quelques secondes fermerait toute l'école</b> : la classe serait dans le noir et la batterie se viderait pour rien. La temporisation évite de réagir à un événement trop court.</p>`,
      ind: [{ t: "Une rafale courte suffirait à fermer tous les volets, pour rien", p: 1, champs: ["tempo"] }],
      champs: [ch("tempo", "Sans attente…", ordre(["une seule rafale courte fermerait tous les volets pour rien", "les volets ne se fermeraient jamais", "les volets descendraient plus lentement", "l'anémomètre ne mesurerait plus le vent"], 0, graine + 1))],
      err: `croire que la durée d'attente change la vitesse des volets : elle ne change que l'instant de l'ordre.` });
    Q.push({ n: "C.4", pts: 2, notion: "ana-structure", etape: 3, quoi: "pourquoi un préactionneur : puissance d'un ordre et puissance d'un moteur",
      q: `<p>Un technicien propose de brancher le moteur directement sur une sortie de la carte, sans relais. Cette sortie fournit au plus ${P.ic} mA sous 5,0 V. Déterminer la puissance maximale P<sub>s</sub> de cette sortie. Au démarrage, le moteur demande jusqu'à ${c.Pst} W : justifier la présence des relais, en citant les deux puissances.</p>`,
      rep: `<p>${F(`P<sub>s</sub> = U·I = 5,0 × ${d(P.ic / 1000, 3)} = ${U(c.Pc, "W")}`)}.</p><p>La carte peut fournir ${n(c.Pc)} W, le moteur en demande jusqu'à ${c.Pst} : environ ${ent(Number((c.Pst / c.Pc).toPrecision(2)))} fois plus. Le moteur ne tournerait pas et la carte serait détruite.</p><p><b>Le relais est le préactionneur</b> : la carte lui envoie un ordre de très faible puissance, et il laisse passer vers le moteur l'énergie de la batterie.</p>`,
      ind: [{ t: `P_s = 5,0 × ${d(P.ic / 1000, 3)} = ${n(c.Pc)} W`, p: 0.5, champs: ["Ps"] }, { t: "Le relais est un préactionneur", p: 0.5, champs: ["pre"] }, { t: `Justification rédigée : la puissance de la sortie (${n(c.Pc)} W) comparée à celle du moteur (jusqu'à ${c.Pst} W) ; l'énergie du moteur vient de la batterie, à travers le relais`, p: 1 }],
      champs: [nb("Ps", "P<sub>s</sub>", "W", c.Pc), ch("pre", "Dans la chaîne de puissance, le relais est…", ordre(["le préactionneur : il reçoit l'ordre et laisse passer l'énergie", "l'actionneur : il convertit l'énergie électrique", "un capteur : il mesure le courant du moteur", "l'effecteur : il agit sur le volet"], 0, graine + 2))],
      texte: "Justification : cite la puissance que la carte peut fournir et celle que demande le moteur, compare-les, puis dis à quoi sert le relais.",
      err: `oublier de convertir les milliampères (${n(5 * P.ic)} W) ; écrire que la carte alimente le moteur ; comparer des tensions (5 V et ${UB} V) sans parler de la puissance.` });
    O.finir(Q);

    const DS = {
      n: 1, libelle: "DS 01 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 01", semaine: "Semaine 6", duree: "1 h",
      titre: "Volets anticycloniques d'une école de Papara", theme: "Exigences, chaîne de puissance, chaîne d'information", notions: ["ana-exigences", "ana-structure"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – L'école et ses volets roulants, au début d'un coup de vent", 145)
        + `<p>En Polynésie, la saison des cyclones va de novembre à avril. Avant un cyclone, il faut protéger les fenêtres : le vent peut projeter des branches ou des tôles. Dans une école de Papara, on posait des planches à la main, ce qui prenait toute une matinée.</p>
<p>L'école s'équipe de ${P.N} volets roulants motorisés (figure 1). Un anémomètre mesure le vent ; une carte de commande donne l'ordre de fermer et prévient le directeur par SMS. Comme le réseau électrique est souvent coupé pendant un cyclone, l'ensemble fonctionne sur une batterie rechargée par un panneau solaire. La figure 2 donne les exigences, la figure 3 l'architecture et la figure 4 les caractéristiques.</p>`
        + fig(O.exigencesLiees({ nom: "Protéger l'école", txt: "Protéger les fenêtres de l'école pendant un cyclone" }, [
          ["Commande", "1.1", "Fermer automatiquement, ou à la demande avec un bouton", "satisfy", ["Carte de", "commande"]],
          ["Détection du vent", "1.2", `Donner l'ordre de fermer quand le vent dépasse ${P.vs}\u00a0km/h pendant ${P.td}\u00a0s`, "verify", ["Essai en", "soufflerie"]],
          ["Durée de fermeture", "1.3", `Fermer les ${P.N} volets de l'école en moins de ${P.Tm}\u00a0min`, "satisfy", ["Moto-", "réducteur"]],
          ["Masse d'un volet", "1.4", `Le tablier d'un volet doit peser ${P.mmax}\u00a0kg au plus`, "verify", ["Pesée d'un", "volet"]],
          ["Autonomie", "1.5", `Tenir ${P.nj} jours sans soleil, avec ${P.na} alertes`, "satisfy", ["Batterie", `${UB} V`]]], "Diagramme des exigences : l'exigence 1, protéger l'école, contient la commande (1.1), satisfaite par la carte de commande, la détection du vent (1.2), vérifiée par un essai en soufflerie, la durée de fermeture (1.3), satisfaite par le motoréducteur, la masse d'un volet (1.4), vérifiée par une pesée, et l'autonomie (1.5), satisfaite par la batterie"), "Figure 2 – Diagramme des exigences (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes", 140)
        + O.caracteristiques([
          ["Volet roulant", [["Hauteur × largeur", `${d(P.H, 2)} m × ${d(P.B, 2)} m`], ["Masse du tablier par mètre carré", `${P.mu} kg/m²`], ["Vitesse du tablier", `${P.vv} cm/s`]]],
          ["Anémomètre", [["1 impulsion par seconde (1 Hz)", `${val(P.ka)} km/h`]]],
          ["Batterie", [["Tension et capacité", `${UB} V – ${P.Qb} Ah`], ["Énergie utilisable", `${P.dod} % de l'énergie stockée`]]],
          ["Carte de commande", [["Sortie : tension, courant maximal", `5,0 V – ${P.ic} mA`], ["Consommation en veille (carte et anémomètre)", `${val(P.Pv)} W`]]]], "Figure 4 – Caractéristiques"),
      parties: [
        { titre: "Partie A · Lire et vérifier les exigences", objectif: "L'objectif de cette partie est d'exploiter le diagramme des exigences, puis de vérifier la durée de fermeture (exigence 1.3).",
          intro: `<p>Cette partie s'appuie sur la figure 2 et sur les caractéristiques de la figure 4.</p>`, questions: Q.slice(0, 4) },
        { titre: "Partie B · La chaîne de puissance d'un volet", objectif: "L'objectif de cette partie est de décrire la chaîne de puissance, puis de vérifier l'autonomie de la batterie (exigence 1.5).",
          intro: `<p>La figure 5 représente la chaîne de puissance d'un volet. Le tube enroule le tablier, comme un store.</p>` + fig(chaine(P), "Figure 5 – Chaîne de puissance d'un volet, avec le rendement des constituants", 145), questions: Q.slice(4, 8) },
        { titre: "Partie C · La chaîne d'information", objectif: "L'objectif de cette partie est de comprendre comment la carte décide de fermer les volets, et pourquoi elle ne commande pas le moteur directement.",
          intro: `<p>La figure 6 donne la vitesse du vent enregistrée pendant une minute, au début d'un coup de vent.</p>` + fig(vent(P), "Figure 6 – Vitesse du vent enregistrée pendant une minute", 130), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds01", ds: "DS 01", module: "dsb-ds01", titre: "Volets anticycloniques d'une école de Papara", duree_min: 60,
    notions: ["ana-exigences", "ana-structure"], REF, make, tirage, prep: "ds01",
    figure: (P, c, q) => (/^A/.test(q.n) ? chaine(P) : /^B/.test(q.n) ? chaine(P) : vent(P)) });
})();
