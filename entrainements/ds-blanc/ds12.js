/* =====================================================================
   DS n° 12 BLANC · « Circuits » : l'éclairage d'un ponton de bungalows (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, une lanterne à LED (loi des mailles, résistance normalisée, loi des nœuds, puissance, panne d'une branche) ;
   partie B, le capteur de lumière (pont diviseur, photorésistance lue sur une courbe, seuil d'allumage) ;
   partie C, le câble du ponton (résistance, chute de tension, pertes, choix d'une section).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, Th, multi, svg, fig, n, ent, dec, val, ordre, sub, nb, ch, unite: U, loin } = O;
  const E0 = 12, EC = 5, GA = 0.7, E12 = [68, 82, 100, 120, 150, 180, 220, 270], SEC = [[1.5, 12.1], [2.5, 7.41], [4, 4.61], [6, 3.08]];          /* E12 en Ω ; section en mm² et Ω/km par conducteur */
  const REF = { ul: 3.1, im: 20, nb: 4, Pmax: 1, R1: 10, Rj: 1.2, Ra: 24, e1: 20, us: 3.2, emin: 10, Ub: 12.4, Lg: 60, sec: 0, nl: 12, il: 75, Umin: 11.5 };

  const photo = (P, e) => P.Ra * Math.pow(e / 10, -GA), eclair = (P, r) => 10 * Math.pow(r / P.Ra, -1 / GA);
  function calc(P) {
    const UR = E0 - 3 * P.ul, R = UR / P.im * 1000, iR = E12.findIndex((x) => x >= R), Rn = E12[iR], I = UR / Rn * 1000, PR = UR * I, It = P.nb * I, Pl = E0 * It / 1000, It2 = (P.nb - 1) * I;
    const Ij = EC / (P.R1 + P.Rj), Uj = EC * P.Rj / (P.R1 + P.Rj), Rs = photo(P, P.e1), Rl = Math.round(Rs), Us1 = EC * Rl / (P.R1 + Rl), Rth = P.R1 * P.us / (EC - P.us), eth = eclair(P, Rth);
    const Rc = 2 * P.Lg / 1000 * SEC[P.sec][1], Ic = P.nl * P.il / 1000, dU = Rc * Ic, Uf = P.Ub - dU, PJ = Rc * Ic * Ic, pc = 100 * dU / P.Ub, Rmax = (P.Ub - P.Umin) / Ic, is = SEC.findIndex((x) => 2 * P.Lg / 1000 * x[1] <= Rmax);
    return { UR, R, iR, Rn, I, PR, It, Pl, It2, Ij, Uj, Rs, Rl, Us1, Rth, eth, Rc, Ic, dU, Uf, PJ, pc, Rmax, is, ok11: Pl <= P.Pmax, ok12: eth >= P.emin, ok13: Uf >= P.Umin };
  }
  function valide(P, c) {
    return c.iR >= 1 && loin(c.Rn, c.R, 0.03) && loin(E12[c.iR - 1], c.R, 0.03) && loin(c.Pl, P.Pmax, 0.1) && c.Pl / P.Pmax >= 0.5 && c.Pl / P.Pmax <= 1.7
      && c.Rs <= 42 && c.Rs >= 8 && c.Rth <= 45 && c.Rth >= 6 && c.eth >= 4.6 && c.eth <= 45 && loin(c.eth, P.emin, 0.16) && c.eth / P.emin >= 0.45 && c.eth / P.emin <= 2.6 && Math.abs(c.Us1 - P.us) > 0.25
      && Math.abs(c.Uf - P.Umin) >= 0.12 && c.dU >= 0.25 && c.dU <= 2.6 && c.is >= 0 && c.is <= 3 && loin(2 * P.Lg / 1000 * SEC[c.is][1], c.Rmax, 0.05) && (c.is === 0 || loin(2 * P.Lg / 1000 * SEC[c.is - 1][1], c.Rmax, 0.05)) && c.Ic <= 3;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)];
    for (let i = 0; i < 12000; i++) {
      const P = { ul: pick([2.9, 3, 3.1, 3.2, 3.3]), im: pick([15, 18, 20, 25, 30]), nb: pick([3, 4, 5, 6]), Pmax: pick([0.5, 0.6, 0.8, 1, 1.2, 1.5]),
        R1: pick([10, 12, 15, 18, 22]), Rj: pick([0.4, 0.6, 0.8, 1, 1.2, 1.5]), Ra: pick([15, 18, 20, 24, 30]), e1: pick([10, 15, 20, 25, 30]), us: pick([2.5, 2.8, 3, 3.2, 3.5]), emin: pick([5, 8, 10, 12, 15]),
        Ub: pick([12.2, 12.4, 12.6, 12.8]), Lg: pick([40, 50, 60, 70, 80, 90]), sec: pick([0, 0, 1]), nl: pick([8, 10, 12, 14, 16, 18]), il: pick([60, 70, 75, 80, 90]), Umin: pick([11, 11.5, 12]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const lanterne = (x, y) => `<circle cx="${x}" cy="${y - 27}" r="13" style="fill:var(--warn);fill-opacity:.22"/><path d="M${x} ${y}V${y - 21}" class="v-ink" style="stroke-width:1.6"/><path d="M${x - 5} ${y - 21}H${x + 5}L${x + 4} ${y - 32}H${x - 4}Z" style="fill:var(--warn);fill-opacity:.75;stroke:var(--ink);stroke-width:1.1"/><path d="M${x - 7} ${y - 32}H${x + 7}L${x} ${y - 38}Z" class="v-body"/>`;
  const bungalow = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 0V26M-9 0V26M9 0V26M26 0V26" class="v-ink" style="stroke-width:1.8"/><rect x="-24" y="-24" width="48" height="24" class="v-box"/><rect x="-6" y="-17" width="12" height="17" style="fill:var(--warn);fill-opacity:.45;stroke:var(--ink);stroke-width:1"/><rect x="-20" y="-17" width="9" height="9" style="fill:var(--warn);fill-opacity:.45;stroke:var(--ink);stroke-width:1"/><rect x="11" y="-17" width="9" height="9" style="fill:var(--warn);fill-opacity:.45;stroke:var(--ink);stroke-width:1"/><path d="M-36 -22L-14 -50H14L36 -22Z" class="v-body"/><path d="M-28 -32H28M-21 -41H21" class="v-hatch"/><path d="M-32 0H32" class="v-ink" style="stroke-width:3"/></g>`;
  /* Figure 1 : le ponton et ses lanternes, à la nuit tombée */
  function site() {
    let s = `<path d="M0 124H400V200H0Z" style="fill:var(--accent);fill-opacity:.10"/><path d="M0 104L40 74L66 90L108 44L128 66L146 50L172 84L206 70L240 124H0Z" style="fill:var(--ink-3);fill-opacity:.14"/><path d="M0 104L40 74L66 90L108 44L128 66L146 50L172 84L206 70L240 124" class="v-thin" style="stroke:var(--ink-3)"/><path d="M344 26a14 14 0 1 0 12 22a11 11 0 0 1 -12 -22Z" class="v-box"/>` + [[24, 34], [70, 24], [180, 30], [226, 44], [262, 26], [304, 40], [388, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.500" class="v-pt"/>`).join("");
    s += `<path d="M8 150H392" class="v-ink" style="stroke-width:4"/>` + Array.from({ length: 13 }, (_, i) => L(20 + i * 30, 152, 20 + i * 30, 176, "v-ink")).join("") + `<path d="M0 172q12 -5 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" class="v-thin"/>`;
    s += bungalow(150, 128, 1) + bungalow(256, 128, 1) + bungalow(352, 128, 0.9) + [42, 100, 204, 304].map((x) => lanterne(x, 148)).join("");
    s += `<g transform="translate(24 104) rotate(-24)"><rect x="-14" y="-4" width="28" height="7" class="v-body"/></g>` + L(24, 106, 24, 148, "v-ink") + Th(24, 88, "panneau", "v-ster", "middle") + T(66, 114, "lanterne", "v-ster", "middle") + T(256, 68, "bungalows sur pilotis", "v-ster", "middle") + T(196, 192, "ponton", "v-ster", "middle");
    return svg("0 14 400 184", s, "La nuit tombe sur un lagon : un ponton en bois relie des bungalows sur pilotis ; des lanternes à LED l'éclairent ; à l'entrée, un panneau solaire charge la batterie");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L196 4 L196 16 L188 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Éclairage du ponton", "v-smb");
    s += b(12, 44, "lumière", ["Photorésistance", "et résistance"], 92) + b(142, 44, "carte", ["Microcontrôleur", ""]) + b(272, 44, "interrupteur", ["Transistor de", "puissance"]);
    s += b(12, 128, "panneau", ["Panneau solaire", ""], 92) + b(142, 128, "batterie", ["Régulateur et", "batterie 12 V"]) + b(272, 128, "lanternes", ["Câble et", "lanternes à LED"]);
    s += L(104, 68, 140, 68, "v-thin", "k") + T(122, 62, sub("U", "S"), "v-ster", "middle") + L(230, 68, 270, 68, "v-thin", "k") + T(250, 62, "ordre", "v-ster", "middle") + L(316, 92, 316, 126, "v-thin", "k") + T(322, 112, "12 V", "v-ster") + L(104, 152, 140, 152, "v-thin", "k") + T(122, 146, "U, I", "v-ster", "middle") + L(186, 128, 186, 94, "v-thin", "k") + T(192, 114, "5 V", "v-ster") + `<path d="M230 152H251V82H270" class="v-thin" marker-end="url(#m-k)"/>` + T(246, 122, "12 V", "v-ster", "end");
    return svg("0 0 372 198", s, "Diagramme de blocs internes de l'éclairage : le capteur de lumière donne une tension à la carte ; la carte commande un transistor, qui relie la batterie aux lanternes ; un panneau solaire charge la batterie à travers un régulateur");
  }
  const res = (x, y, lab, v) => `<rect x="${x - 7}" y="${y}" width="14" height="30" class="v-box"/>` + (lab ? T(x + 12, y + 19, lab, v || "v-smb") : "");
  const led = (x, y) => `<path d="M${x - 8} ${y}H${x + 8}L${x} ${y + 13}Z" class="v-body"/><path d="M${x - 8} ${y + 13}H${x + 8}" class="v-ink"/><path d="M${x + 10} ${y + 3}l8 -5M${x + 10} ${y + 9}l8 -5" class="v-thin" marker-end="url(#m-d)"/>`;
  /* Figure 5 : une lanterne ; o.val : tensions et courants du corrigé */
  function lampe(P, o) {
    o = o || {}; const c = calc(P), y0 = 26, y1 = 176, X = Array.from({ length: P.nb }, (_, i) => 128 + i * (P.nb > 5 ? 46 : P.nb > 4 ? 54 : P.nb > 3 ? 66 : 84)); let s = "";
    s += L(40, y0, X[P.nb - 1], y0, "v-ink") + L(40, y1, X[P.nb - 1], y1, "v-ink") + L(40, y0, 40, 92, "v-ink") + L(40, 104, 40, y1, "v-ink") + L(28, 92, 52, 92, "v-ink") + `<path d="M33 104H47" class="v-ink" style="stroke-width:4"/>` + T(20, 90, "+", "v-lab", "middle") + L(66, 122, 66, 74, "v-el", "a") + T(72, 102, "12 V", "v-smb") + L(54, y0, 78, y0, "v-el", "a") + T(62, 13, sub("I", "t"), "v-lab a s", "middle");
    X.forEach((x, i) => { s += L(x, y0, x, 44, "v-ink") + res(x, 44, i ? "" : "R") + L(x, 74, x, 88, "v-ink") + led(x, 88) + L(x, 101, x, 114, "v-ink") + led(x, 114) + L(x, 127, x, 140, "v-ink") + led(x, 140) + L(x, 153, x, y1, "v-ink") + (i < P.nb - 1 ? `<circle cx="${x}" cy="${y0}" r="2.500" class="v-pt"/><circle cx="${x}" cy="${y1}" r="2.500" class="v-pt"/>` : ""); });
    s += L(X[0], 30, X[0], 41, "v-el", "a") + T(X[0] - 9, 41, o.val ? `${n(c.I)} mA` : "I", "v-lab a s", "end");
    if (o.val) s += T(X[0] - 12, 64, `${n(c.UR)} V`, "v-smb", "end") + T(X[0] - 12, 124, `3 × ${val(P.ul)} V`, "v-smb", "end"); if (o.It) s += T(74, 13, `= ${n(c.It)} mA`, "v-smb");
    return svg("0 0 400 184", s, `Schéma d'une lanterne : une source de 12 volts alimente ${P.nb} branches en parallèle ; chaque branche contient une résistance R et trois LED en série`);
  }
  /* Figure 6 : le capteur de lumière */
  function pont(P, o) {
    o = o || {}; let s = L(120, 22, 120, 34, "v-ink") + T(120, 16, "+ 5 V", "v-smb", "middle") + res(120, 34, `${sub("R", "1")} = ${P.R1} kΩ`) + L(120, 64, 120, 96, "v-ink") + res(120, 96, sub("R", "L")) + `<path d="M92 92l18 12M92 104l18 12" class="v-t" marker-end="url(#m-c)" style="stroke-width:1.6"/>` + L(120, 126, 120, 146, "v-ink") + L(106, 146, 134, 146, "v-ink") + L(111, 150, 129, 150, "v-ink") + L(116, 154, 124, 154, "v-ink");
    s += `<circle cx="120" cy="80" r="2.800" class="v-pt"/>` + L(120, 80, 232, 80, "v-ink") + `<rect x="232" y="50" width="104" height="60" rx="4" class="v-body"/>` + multi(284, 76, ["entrée de la carte", "(courant négligeable)"], "v-sm", "middle", 13) + L(204, 142, 204, 88, "v-el", "a") + T(210, 128, sub("U", "S"), "v-lab a s") + L(134, 146, 220, 146, "v-ink") + L(120, 65, 120, 78, "v-el", "a") + T(110, 74, sub("I", "p"), "v-lab a s", "end") + T(62, 94, "lumière", "v-ster", "middle") + T(56, 126, "photorésistance", "v-ster", "middle");
    return svg("0 4 400 154", s, `Pont diviseur : la résistance R1 de ${P.R1} kiloohms et la photorésistance RL sont en série sous 5 volts ; la carte lit la tension US aux bornes de la photorésistance`);
  }
  /* Figure 7 : la photorésistance ; o.corr : les deux lectures */
  function courbeL(P, o) {
    o = o || {}; const c = calc(P), a = O.axes({ x0: 46, y0: 158, w: 320, h: 124, xmax: 50, ymax: 50, pasx: 5, pasy: 10, petitx: 1, petity: 2, nomx: "éclairement (lux)", nomy: sub("résistance R", "L", " (kΩ)") }), X = a.X, Y = a.Y; let s = a.s;
    const p = []; const e0 = eclair(P, 50); for (let i = 0; i <= 120; i++) { const e = e0 + (50 - e0) * i / 120; p.push(`${X(e).toFixed(1)},${Y(photo(P, e)).toFixed(1)}`); } s += `<polyline points="${p.join(" ")}" class="v-curve"/>`;
    if (o.corr) [[P.e1, c.Rs, "v-t"], [c.eth, c.Rth, "v-el"]].forEach(([e, r, k], i) => { s += L(X(e), Y(0), X(e), Y(r), k) + L(X(0), Y(r), X(e), Y(r), k) + `<circle cx="${X(e)}" cy="${Y(r)}" r="3.500" class="v-pt"/>` + T(X(e) + 7, (e === Math.min(P.e1, c.eth) ? Math.min(Y(r), Y(Math.min(c.Rs, c.Rth)) - 13) : Y(r)) - 7, i ? `seuil : ${n(r, 2)} kΩ, ${n(e, 2)} lux` : `${P.e1} lux : ${n(r, 2)} kΩ`, "v-smb"); });
    return svg("0 4 400 188", s, `Résistance de la photorésistance en fonction de l'éclairement : elle baisse quand la lumière augmente ; elle vaut ${n(c.Rs, 2)} kiloohms à ${P.e1} lux`);
  }
  /* Figure 8 : le câble du ponton ; o.val : tensions du corrigé */
  function cable(P, o) {
    o = o || {}; const c = calc(P); let s = L(48, 40, 48, 72, "v-ink") + L(48, 84, 48, 116, "v-ink") + L(36, 72, 60, 72, "v-ink") + `<path d="M41 84H55" class="v-ink" style="stroke-width:4"/>` + T(28, 72, "+", "v-lab", "middle") + L(48, 40, 128, 40, "v-ink") + L(48, 116, 128, 116, "v-ink") + `<rect x="128" y="33" width="96" height="14" class="v-box"/><rect x="128" y="109" width="96" height="14" class="v-box"/>` + L(224, 40, 330, 40, "v-ink") + L(224, 116, 330, 116, "v-ink");
    s += T(176, 26, "conducteur aller", "v-ster", "middle") + T(176, 138, "conducteur retour", "v-ster", "middle") + `<line x1="128" y1="78" x2="224" y2="78" class="v-cote" marker-start="url(#m-d)" marker-end="url(#m-d)"/>` + T(176, 72, `${P.Lg} m`, "v-smb", "middle") + L(80, 40, 104, 40, "v-el", "a") + T(94, 32, "I", "v-lab a s", "middle") + L(72, 108, 72, 50, "v-el", "a") + T(78, 84, sub("U", "b"), "v-lab a s");
    [280, 330].forEach((x, i) => { s += L(x, 40, x, 66, "v-ink") + `<circle cx="${x}" cy="78" r="12" class="v-body"/><path d="M${x - 8.500} 69.500L${x + 8.500} 86.500M${x + 8.500} 69.500L${x - 8.500} 86.500" class="v-thin"/>` + L(x, 90, x, 116, "v-ink") + (i ? "" : `<circle cx="${x}" cy="40" r="2.500" class="v-pt"/><circle cx="${x}" cy="116" r="2.500" class="v-pt"/>`); });
    s += T(305, 82, "…", "v-lab", "middle") + T(305, 138, `${P.nl} lanternes`, "v-smb", "middle") + L(252, 108, 252, 50, "v-el", "a") + T(246, 104, sub("U", "f"), "v-lab a s", "end");
    if (o.val) s += T(28, 134, `${val(P.Ub)} V`, "v-smb") + T(372, 82, `${n(c.Uf)} V`, "v-smb", "middle") + T(176, 92, `perte : ${n(c.dU)} V`, "v-smb", "middle");
    return svg("0 12 400 134", s, `La batterie alimente ${P.nl} lanternes, au bout du ponton, par un câble de ${P.Lg} mètres à deux conducteurs, un aller et un retour`);
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, d = dec, graine = Math.round(P.im + P.R1 + P.Lg / 10 + P.nl), Q = [], s0 = SEC[P.sec];
    /* Partie A */
    Q.push({ n: "A.1", pts: 1.5, notion: "ener-circuits", etape: 1, quoi: "loi des mailles dans une branche ; résistance de protection d'une LED",
      q: `<p>Dans une branche de la lanterne (figure 5), trois LED sont en série avec une résistance R. Chaque LED allumée a une tension de ${val(P.ul)} V. Appliquer la loi des mailles pour déterminer la tension U<sub>R</sub> aux bornes de R, puis la valeur de R qui donne un courant de ${P.im} mA.</p>`,
      rep: `<p>${F(`12 = U<sub>R</sub> + 3 × ${val(P.ul)}`)}, donc ${F(`U<sub>R</sub> = 12 − ${val(3 * P.ul)} = ${U(c.UR, "V")}`)}.</p><p>${F(`R = ${FRAC("U<sub>R</sub>", "I")} = ${FRAC(n(c.UR), `${P.im}·10<sup>−3</sup>`)} = ${U(c.R, "Ω")}`)}.</p>`,
      ind: [{ t: `Loi des mailles : U_R = 12 − 3 × ${val(P.ul)} = ${n(c.UR)} V`, p: 0.75, champs: ["UR"] }, { t: `R = U_R / I = ${n(c.R)} Ω`, p: 0.75, champs: ["R"] }],
      champs: [nb("UR", "U<sub>R</sub>", "V", c.UR), nb("R", "R", "Ω", c.R)],
      err: `ne retirer qu'une seule LED (${n(12 - P.ul)} V) ; prendre 12 V aux bornes de la résistance (${n(12000 / P.im)} Ω) ; laisser des milliampères.` });
    Q.push({ n: "A.2", pts: 2, notion: "ener-circuits", etape: 2, quoi: "choisir une résistance normalisée ; courant réel ; puissance dissipée",
      q: `<p>Le courant ne doit pas dépasser ${P.im} mA. Choisir la résistance dans la série E12 : 68 – 82 – 100 – 120 – 150 – 180 – 220 – 270 Ω. Déterminer alors le courant I dans la branche, puis la puissance P<sub>R</sub> dissipée par la résistance.</p>`,
      rep: `<p>Il faut une valeur <b>au-dessus</b> de ${n(c.R)} Ω, pour que le courant reste sous la limite : <b>${c.Rn} Ω</b>.</p><p>${F(`I = ${FRAC("U<sub>R</sub>", "R")} = ${FRAC(n(c.UR), c.Rn)} = ${n(c.I)}·10<sup>−3</sup> A = ${U(c.I, "mA")}`)}.</p><p>${F(`P<sub>R</sub> = U<sub>R</sub>·I = ${n(c.UR)} × ${n(c.I)}·10<sup>−3</sup> = ${n(c.PR)}·10<sup>−3</sup> W`)}, soit ${U(c.PR, "mW")} : une petite résistance d'un quart de watt suffit.</p>`
        + `<figure>${lampe(P, { val: true }).replace("<svg ", '<svg style="max-width:118mm" ')}<figcaption>Tensions et courant dans une branche</figcaption></figure>`,
      ind: [{ t: `Résistance choisie : ${c.Rn} Ω, juste au-dessus de la valeur calculée`, p: 0.5, champs: ["Rn"] }, { t: `I = ${n(c.I)} mA`, p: 0.75, champs: ["I"] }, { t: `P_R = U_R·I = ${n(c.PR)} mW`, p: 0.75, champs: ["PR"] }],
      champs: [ch("Rn", "Résistance choisie", { options: E12.map((x) => `${x} Ω`), bonne: c.iR }), nb("I", "I", "mA", c.I), nb("PR", "P<sub>R</sub>", "mW", c.PR, { tol: 3 })],
      err: `choisir la valeur la plus proche sans regarder le sens (${E12[c.iR - 1]} Ω donnerait ${n(c.UR / E12[c.iR - 1] * 1000)} mA : trop) ; garder ${P.im} mA pour la suite.` });
    Q.push({ n: "A.3", pts: 1.5, notion: "ener-circuits", etape: 2, quoi: "loi des nœuds : les courants des branches s'ajoutent ; puissance d'un appareil",
      q: `<p>La lanterne compte ${P.nb} branches identiques. Appliquer la loi des nœuds pour déterminer le courant total I<sub>t</sub>, puis la puissance P<sub>l</sub> absorbée par la lanterne.</p>`,
      rep: `<p>Les branches sont en parallèle : ${F(`I<sub>t</sub> = ${P.nb} × ${n(c.I)} = ${U(c.It, "mA")}`)}.</p><p>${F(`P<sub>l</sub> = U·I<sub>t</sub> = 12 × ${n(c.It / 1000)} = ${U(c.Pl, "W")}`)}.</p>`
        + `<figure>${lampe(P, { val: true, It: true }).replace("<svg ", '<svg style="max-width:118mm" ')}<figcaption>Le courant total de la lanterne</figcaption></figure>`,
      ind: [{ t: `Loi des nœuds : I_t = ${P.nb} × I = ${n(c.It)} mA`, p: 0.75, champs: ["It"] }, { t: `P_l = 12 × I_t = ${n(c.Pl)} W`, p: 0.75, champs: ["Pl"] }],
      champs: [nb("It", "I<sub>t</sub>", "mA", c.It, { tol: 3 }), nb("Pl", "P<sub>l</sub>", "W", c.Pl, { tol: 3 })],
      err: `additionner les tensions des branches : en parallèle, elles ont toutes 12 V ; multiplier par le nombre de LED (${3 * P.nb}) : trois LED en série partagent le même courant.` });
    const o11 = ordre(["satisfaite : la lanterne consomme assez peu", "non satisfaite : la lanterne consomme trop"], c.ok11 ? 0 : 1, graine);
    Q.push({ n: "A.4", pts: 2, notion: "ener-circuits", etape: 3, quoi: "conclure sur une puissance ; effet d'une panne dans une branche",
      q: `<p>Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées. Une LED grille et coupe sa branche : dire ce que l'on voit, puis déterminer le nouveau courant total I'<sub>t</sub>.</p>`,
      rep: `<p>La lanterne absorbe ${U(c.Pl, "W")}, ${c.ok11 ? "moins" : "plus"} que ${val(P.Pmax)} W : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.</p><p>La branche coupée s'éteint en entier (ses trois LED), les ${P.nb - 1} autres <b>restent allumées</b> : elles ont toujours 12 V. ${F(`I'<sub>t</sub> = ${P.nb - 1} × ${n(c.I)} = ${U(c.It2, "mA")}`)}.</p>`,
      ind: [{ t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Conclusion rédigée : la puissance de la lanterne (environ ${n(c.Pl)} W) comparée à la limite (${val(P.Pmax)} W)`, p: 0.5 }, { t: "Trois LED s'éteignent, les autres branches restent allumées", p: 0.5, champs: ["panne"] }, { t: `Nouveau courant total : ${n(c.It2)} mA`, p: 0.5, champs: ["It2"] }],
      champs: [ch("c11", "L'exigence 1.1 est…", o11), ch("panne", "Quand une LED coupe sa branche…", ordre(["trois LED s'éteignent, les autres restent allumées", "une seule LED s'éteint", "toute la lanterne s'éteint"], 0, graine + 1)), nb("It2", "I'<sub>t</sub>", "mA", c.It2, { tol: 3 })],
      texte: "Conclusion sur l'exigence 1.1 : cite la puissance de la lanterne et la limite, puis compare-les.",
      err: `croire que toute la lanterne s'éteint : ce serait vrai si tout était en série ; oublier que les trois LED d'une branche partagent le même courant.` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "ener-circuits", etape: 1, quoi: "pont diviseur : courant commun, puis tension aux bornes d'une résistance",
      q: `<p>En plein jour, la photorésistance vaut R<sub>L</sub> = ${val(P.Rj)} kΩ (figure 6). La carte ne prend presque pas de courant. Déterminer le courant I<sub>p</sub> dans le pont, puis la tension U<sub>S</sub>.</p>`,
      rep: `<p>R<sub>1</sub> et R<sub>L</sub> sont en série : ${F(`I<sub>p</sub> = ${FRAC("5", `${P.R1} + ${val(P.Rj)}`)} = ${U(c.Ij, "mA")}`)} (des volts divisés par des kΩ donnent des mA).</p><p>${F(`U<sub>S</sub> = R<sub>L</sub>·I<sub>p</sub> = 5 × ${FRAC("R<sub>L</sub>", "R<sub>1</sub> + R<sub>L</sub>")} = ${U(c.Uj, "V")}`)}.</p>`,
      ind: [{ t: `I_p = 5 / (R_1 + R_L) = ${n(c.Ij)} mA`, p: 0.75, champs: ["Ij"] }, { t: `U_S = R_L·I_p = ${n(c.Uj)} V`, p: 0.75, champs: ["Uj"] }],
      champs: [nb("Ij", "I<sub>p</sub>", "mA", c.Ij), nb("Uj", "U<sub>S</sub>", "V", c.Uj, { tol: 3 })],
      err: `prendre la tension de R<sub>1</sub> au lieu de celle de R<sub>L</sub> (${n(5 - c.Uj)} V) ; oublier R<sub>L</sub> au dénominateur (${n(5 * P.Rj / P.R1)} V).` });
    Q.push({ n: "B.2", pts: 1.5, notion: "ener-circuits", etape: 2, quoi: "lire une résistance sur une courbe ; tension du pont",
      q: `<p>Le soir, l'éclairement tombe à ${P.e1} lux. Lire la résistance R<sub>L</sub> sur la figure 7, puis déterminer la nouvelle tension U<sub>S</sub>. Comment évolue U<sub>S</sub> quand la nuit tombe ?</p>`,
      rep: `<p>On lit environ ${F(`R<sub>L</sub> = ${c.Rl} kΩ`)}. ${F(`U<sub>S</sub> = 5 × ${FRAC(c.Rl, `${P.R1} + ${c.Rl}`)} = ${U(c.Us1, "V")}`)}.</p><p>Moins il y a de lumière, plus R<sub>L</sub> est grande, donc plus <b>U<sub>S</sub> augmente</b>.</p>`,
      ind: [{ t: `R_L lue : ${n(c.Rs, 2)} kΩ environ`, p: 0.5, champs: ["Rs"] }, { t: `U_S = ${n(c.Us1)} V`, p: 0.5, champs: ["Us1"] }, { t: "U_S augmente quand la nuit tombe", p: 0.5, champs: ["sens"] }],
      champs: [nb("Rs", "R<sub>L</sub>", "kΩ", c.Rs, { abs: Math.max(1.6, 0.06 * c.Rs) }), nb("Us1", "U<sub>S</sub>", "V", c.Us1, { tol: 5 }), ch("sens", "Quand la nuit tombe, U_S…", ordre(["augmente", "diminue", "ne change pas"], 0, graine + 2))],
      err: `lire la courbe à l'envers : l'éclairement est en bas ; croire que U<sub>S</sub> baisse avec la lumière.` });
    Q.push({ n: "B.3", pts: 2, notion: "ener-circuits", etape: 3, quoi: "retrouver une résistance à partir de la tension du pont ; lire la grandeur mesurée",
      q: `<p>La carte allume les lanternes dès que U<sub>S</sub> dépasse ${val(P.us)} V. Déterminer la résistance R<sub>L</sub> à ce seuil, puis lire sur la figure 7 l'éclairement E<sub>s</sub> qui déclenche l'allumage.</p>`,
      rep: `<p>Au seuil, R<sub>1</sub> a la tension 5 − ${val(P.us)} = ${val(EC - P.us)} V : ${F(`I<sub>p</sub> = ${FRAC(val(EC - P.us), P.R1)} = ${U((EC - P.us) / P.R1, "mA")}`)}, donc ${F(`R<sub>L</sub> = ${FRAC(val(P.us), n((EC - P.us) / P.R1))} = ${U(c.Rth, "kΩ")}`)}.</p><p>Sur la courbe, ${n(c.Rth)} kΩ correspondent à ${F(`E<sub>s</sub> ≈ ${n(c.eth, 2)} lux`)}.</p>`
        + `<figure>${courbeL(P, { corr: true }).replace("<svg ", '<svg style="max-width:126mm" ')}<figcaption>Les deux lectures sur la courbe</figcaption></figure>`,
      ind: [{ t: `Au seuil, R_L = ${n(c.Rth)} kΩ`, p: 1.25, champs: ["Rth"] }, { t: `Éclairement lu : ${n(c.eth, 2)} lux environ`, p: 0.75, champs: ["eth"] }],
      champs: [nb("Rth", "R<sub>L</sub> au seuil", "kΩ", c.Rth, { tol: 3 }), nb("eth", "E<sub>s</sub>", "lux", c.eth, { abs: Math.max(1.3, 0.09 * c.eth) })],
      err: `inverser les deux résistances (${n(P.R1 * (EC - P.us) / P.us)} kΩ) ; prendre 5 V aux bornes de la photorésistance.` });
    const o12 = ordre(["satisfaite : les lanternes s'allument assez tôt", "non satisfaite : les lanternes s'allument trop tard"], c.ok12 ? 0 : 1, graine + 3);
    Q.push({ n: "B.4", pts: 1.5, notion: "ener-circuits", etape: 3, quoi: "conclure sur un seuil d'allumage ; agir sur le seuil",
      q: `<p>Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées. Pour allumer les lanternes plus tôt, avec le même seuil de tension, faut-il une résistance R<sub>1</sub> plus grande ou plus petite ?</p>`,
      rep: `<p>Les lanternes s'allument à ${n(c.eth, 2)} lux, ${c.ok12 ? "avant" : "après"} que l'éclairement tombe à ${P.emin} lux : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.</p><p>Plus tôt, il y a encore de la lumière : R<sub>L</sub> est plus petite. Pour garder le même partage de la tension, il faut une <b>R<sub>1</sub> plus petite</b>.</p>`,
      ind: [{ t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : l'éclairement d'allumage (environ ${n(c.eth, 2)} lux) comparé à la limite (${P.emin} lux)`, p: 0.5 }, { t: "Allumage plus tôt : R_1 plus petite", p: 0.5, champs: ["r1"] }],
      champs: [ch("c12", "L'exigence 1.2 est…", o12), ch("r1", "Pour allumer plus tôt, R₁ doit être…", ordre(["plus petite", "plus grande", "inchangée"], 0, graine + 4))],
      texte: "Conclusion sur l'exigence 1.2 : cite l'éclairement d'allumage et la limite, puis compare-les.",
      err: `conclure à l'envers : allumer à ${n(c.eth, 2)} lux, c'est allumer plus ${c.ok12 ? "tôt" : "tard"} qu'à ${P.emin} lux.` });

    /* Partie C */
    Q.push({ n: "C.1", pts: 1.5, notion: "ener-circuits", etape: 1, quoi: "résistance d'un câble : aller et retour ; courant total",
      q: `<p>Le câble mesure ${P.Lg} m et sa section est de ${val(s0[0])} mm² (figures 4 et 8). Déterminer la résistance R<sub>c</sub> des deux conducteurs, aller et retour, puis le courant I dans le câble quand les ${P.nl} lanternes sont allumées.</p>`,
      rep: `<p>Le courant parcourt l'aller et le retour : 2 × ${P.Lg} = ${2 * P.Lg} m. ${F(`R<sub>c</sub> = ${n(2 * P.Lg / 1000)} × ${val(s0[1])} = ${U(c.Rc, "Ω")}`)}.</p><p>Les lanternes sont en parallèle : ${F(`I = ${P.nl} × ${P.il}·10<sup>−3</sup> = ${U(c.Ic, "A")}`)}.</p>`,
      ind: [{ t: `R_c = ${n(c.Rc)} Ω, aller et retour`, p: 0.75, champs: ["Rc"] }, { t: `I = ${n(c.Ic)} A`, p: 0.75, champs: ["Ic"] }],
      champs: [nb("Rc", "R<sub>c</sub>", "Ω", c.Rc), nb("Ic", "I", "A", c.Ic)],
      err: `oublier le conducteur retour (${n(c.Rc / 2)} Ω) ; oublier de convertir les mètres en kilomètres.` });
    Q.push({ n: "C.2", pts: 1.5, notion: "ener-circuits", etape: 2, quoi: "chute de tension dans un câble : loi d'Ohm, puis loi des mailles",
      q: `<p>Déterminer la chute de tension ΔU dans le câble, puis la tension U<sub>f</sub> au bout du ponton (figure 8). On suppose que toutes les lanternes sont au bout.</p>`,
      rep: `<p>${F(`ΔU = R<sub>c</sub>·I = ${n(c.Rc)} × ${n(c.Ic)} = ${U(c.dU, "V")}`)}.</p><p>Loi des mailles : ${F(`U<sub>f</sub> = U<sub>b</sub> − ΔU = ${val(P.Ub)} − ${n(c.dU)} = ${U(c.Uf, "V")}`)}.</p>`
        + `<figure>${cable(P, { val: true }).replace("<svg ", '<svg style="max-width:122mm" ')}<figcaption>La tension perdue en route</figcaption></figure>`,
      ind: [{ t: `Chute de tension : R_c·I = ${n(c.dU)} V`, p: 0.75, champs: ["dU"] }, { t: `U_f = ${val(P.Ub)} − ${n(c.dU)} = ${n(c.Uf)} V`, p: 0.75, champs: ["Uf"] }],
      champs: [nb("dU", "ΔU", "V", c.dU, { tol: 3 }), nb("Uf", "U<sub>f</sub>", "V", c.Uf, { tol: 1 })],
      err: `ajouter la chute de tension au lieu de la retirer ; diviser la résistance par le courant.` });
    Q.push({ n: "C.3", pts: 2, notion: "ener-circuits", etape: 2, quoi: "puissance perdue par effet Joule ; part de la puissance perdue",
      q: `<p>Déterminer la puissance P<sub>J</sub> perdue dans le câble par effet Joule, puis la part r<sub>c</sub> de la puissance de la batterie que cela représente, en %.</p>`,
      rep: `<p>${F(`P<sub>J</sub> = R<sub>c</sub>·I² = ${n(c.Rc)} × ${n(c.Ic)}² = ${U(c.PJ, "W")}`)}.</p><p>La batterie fournit ${F(`U<sub>b</sub>·I = ${val(P.Ub)} × ${n(c.Ic)} = ${U(P.Ub * c.Ic, "W")}`)} : ${F(`r<sub>c</sub> = ${FRAC(n(c.PJ), n(P.Ub * c.Ic))} × 100 = ${U(c.pc, "%")}`)}.</p>`,
      ind: [{ t: `P_J = R_c·I² = ${n(c.PJ)} W`, p: 1, champs: ["PJ"] }, { t: `Part perdue : ${n(c.pc)} %`, p: 1, champs: ["pc"] }],
      champs: [nb("PJ", "P<sub>J</sub>", "W", c.PJ, { tol: 4 }), nb("pc", "r<sub>c</sub>", "%", c.pc, { tol: 4 })],
      err: `oublier le carré du courant (${n(c.Rc * c.Ic)}) ; comparer à la puissance reçue par les lanternes au lieu de celle de la batterie.` });
    const o13 = ordre(["satisfaite : la tension reste suffisante au bout du ponton", "non satisfaite : la tension est trop basse au bout du ponton"], c.ok13 ? 0 : 1, graine + 5);
    Q.push({ n: "C.4", pts: 1.5, notion: "ener-circuits", etape: 3, quoi: "conclure sur une chute de tension ; choisir la section d'un câble",
      q: `<p>Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées. Donner la plus petite section du tableau (figure 4) qui respecte cette exigence.</p>`,
      rep: `<p>Au bout du ponton, il reste ${U(c.Uf, "V")}, ${c.ok13 ? "plus" : "moins"} que les ${val(P.Umin)} V exigés : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.</p><p>On peut perdre au plus ${val(P.Ub)} − ${val(P.Umin)} = ${val(P.Ub - P.Umin)} V : ${F(`R<sub>c</sub> ≤ ${FRAC(val(P.Ub - P.Umin), n(c.Ic))} = ${U(c.Rmax, "Ω")}`)}. Avec <b>${val(SEC[c.is][0])} mm²</b>, R<sub>c</sub> = ${n(2 * P.Lg / 1000)} × ${val(SEC[c.is][1])} = ${n(2 * P.Lg / 1000 * SEC[c.is][1])} Ω : c'est la plus petite section qui convient.</p>`,
      ind: [{ t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la tension au bout du ponton (environ ${n(c.Uf)} V) comparée à la tension exigée (${val(P.Umin)} V)`, p: 0.5 }, { t: `Section minimale : ${val(SEC[c.is][0])} mm²`, p: 0.5, champs: ["sm"] }],
      champs: [ch("c13", "L'exigence 1.3 est…", o13), ch("sm", "Plus petite section qui convient", { options: SEC.map((x) => `${val(x[0])} mm²`), bonne: c.is })],
      texte: "Conclusion sur l'exigence 1.3 : cite la tension au bout du ponton et la tension exigée, puis compare-les.",
      err: `croire qu'un câble plus fin perd moins : plus la section est grande, plus la résistance est petite.` });
    O.finir(Q);

    const DS = {
      n: 12, libelle: "DS 12 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 12", semaine: "Semaine 12", duree: "1 h",
      titre: "Éclairage d'un ponton de bungalows", theme: "Circuits électriques",
      notions: ["ener-circuits"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point), à 3 chiffres significatifs. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – Le ponton et ses lanternes, à la nuit tombée", 145)
        + `<p>Dans une pension de Huahine, un long ponton en bois mène aux bungalows sur pilotis. La nuit, les clients y marchent au-dessus de l'eau : il faut l'éclairer. Le propriétaire a choisi des lanternes à LED, alimentées en 12 V par une batterie et un panneau solaire.</p>
<p>Un capteur de lumière allume les lanternes quand la nuit tombe et les éteint au lever du jour. Un câble, fixé sous le ponton, les relie à la batterie (figure 1). La figure 2 donne les exigences de l'installation, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Éclairer", "le ponton"], txt: "Éclairer le ponton toute la nuit, sans réseau électrique" }, [
          ["Consommation", "1.1", `Une lanterne absorbe au plus ${val(P.Pmax)}\u00a0W sous 12\u00a0V`],
          ["Allumage", "1.2", `Allumer les lanternes avant que l'éclairement tombe à ${P.emin}\u00a0lux`],
          ["Tension", "1.3", `Garder au moins ${val(P.Umin)}\u00a0V au bout du ponton, toutes les lanternes allumées`],
          ["Autonomie", "1.4", "Fonctionner deux nuits sans soleil"],
          ["Milieu", "1.5", "Résister aux embruns et à l'eau salée"]], "Diagramme des exigences : l'exigence 1, éclairer le ponton, est décomposée en consommation (1.1), allumage (1.2), tension (1.3), autonomie (1.4) et milieu (1.5)"), "Figure 2 – Diagramme des exigences de l'éclairage (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes de l'éclairage", 138)
        + O.caracteristiques([
          ["Lanterne", [["Tension d'une LED allumée", `${val(P.ul)} V`], ["Courant maximal d'une LED", `${P.im} mA`], ["Nombre de branches", `${P.nb}`]]],
          ["Capteur de lumière", [["Alimentation du pont", "5 V"], ["Résistance R<sub>1</sub>", `${P.R1} kΩ`], ["Photorésistance R<sub>L</sub>", "figure 7"]]],
          ["Batterie", [["Tension U<sub>b</sub> pendant la nuit", `${val(P.Ub)} V`]]],
          ["Câble (cuivre) : résistance d'un conducteur, selon la section", SEC.map((x) => [`${val(x[0])} mm²`, `${val(x[1])} Ω/km`])],
          ["Installation", [["Longueur du câble", `${P.Lg} m`], ["Section posée", `${val(s0[0])} mm²`], ["Nombre de lanternes", `${P.nl}`], ["Courant d'une lanterne (partie C)", `${P.il} mA`]]]], "Figure 4 – Caractéristiques de l'installation"),
      parties: [
        { titre: "Partie A · Une lanterne à LED",
          objectif: "L'objectif de cette partie est de choisir la résistance des LED, puis de vérifier la puissance d'une lanterne (exigence 1.1).",
          intro: `<p>La figure 5 donne le schéma d'une lanterne : des branches identiques, en parallèle sous 12 V.</p>` + fig(lampe(P), "Figure 5 – Schéma d'une lanterne", 132), questions: Q.slice(0, 4) },
        { titre: "Partie B · Le capteur de lumière",
          objectif: "L'objectif de cette partie est de déterminer à quel moment les lanternes s'allument (exigence 1.2).",
          intro: `<p>Le capteur est un pont diviseur (figure 6). La résistance de la photorésistance dépend de l'éclairement, en lux (figure 7).</p>` + fig(pont(P), "Figure 6 – Le capteur de lumière", 122) + fig(courbeL(P), "Figure 7 – Résistance de la photorésistance selon l'éclairement", 132), questions: Q.slice(4, 8) },
        { titre: "Partie C · Le câble du ponton",
          objectif: "L'objectif de cette partie est de vérifier la tension au bout du ponton (exigence 1.3).",
          intro: `<p>Le câble a deux conducteurs, un aller et un retour (figure 8). Leur résistance fait perdre un peu de tension en route.</p>` + fig(cable(P), "Figure 8 – De la batterie aux lanternes", 130), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds12", ds: "DS 12", module: "dsb-ds12", titre: "Éclairage d'un ponton de bungalows", duree_min: 60,
    notions: ["ener-circuits"], REF, make, tirage, prep: "ds12",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^A/.test(q.n) ? lampe(P) : q.n === "B.1" ? pont(P) : /^B/.test(q.n) ? courbeL(P) : cable(P)) });
})();
