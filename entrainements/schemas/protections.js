/* =====================================================================
   Atelier schémas — COURTS-CIRCUITS ET SÉLECTIVITÉ (aucun accès à la page : marche aussi dans Node)
   BTS Électrotechnique, épreuve E4 (C8 dimensionner, C9 choisir les constituants). Une installation en deux étages :
     transformateur HTA/BT → câble C1 → TGBT (disjoncteur Q1) → câble C2 → tableau divisionnaire (disjoncteur Q2).
   - Courant de court-circuit triphasé maximal par la méthode des impédances, comme Caneco BT (guide FD C 15-500) et le
     « Calcul de l'installation » :
       Icc = 1,1 × 400 / (√3 · Z) ; réseau amont 500 MVA (ZQ = 1,1 × UrT² / Pcc, XQ = 0,995 ZQ, RQ = 0,1 XQ), UrT = 420 V ;
       transformateur : Z = Ucc · UrT² / Sn (Ucc = 4 % jusqu'à 630 kVA, 6 % au-delà), R = 0,31 Z, X = 0,95 Z (les valeurs
       que prend Caneco sans données du constructeur) ; câble en cuivre à 20 °C : R = ρ0 L / S, ρ0 = 0,01851 Ω·mm²/m,
       X = 0,08 mΩ/m. La méthode des sujets de BTS (guide Schneider : U20 = 410 V, R = 0,29 Z, ρ = 0,0225) donne environ
       5 % de moins : les réponses faites avec elle sont acceptées aussi.
   - Pouvoir de coupure : PdC ≥ Icc à l'endroit où le disjoncteur est posé (Q1 au TGBT, Q2 au tableau divisionnaire).
   - Sélectivité entre Q1 (amont) et Q2 (aval), jusqu'à l'Icc du tableau divisionnaire :
       surcharge : In amont ≥ 1,6 × In aval ;
       court-circuit : limite Is = seuil magnétique bas de l'amont (courbe B : 3 à 5 In, C : 5 à 10 In, D : 10 à 20 In) ;
       Icc ≤ Is : totale ; sinon partielle jusqu'à Is ; amont temporisé (court retard) : totale ;
       seuil bas de l'amont sous le seuil haut de l'aval : nulle en court-circuit.
   - Les dessins : le schéma unifilaire avec l'Icc écrit à chaque étage ; les courbes de déclenchement des deux
     disjoncteurs sur un même graphique (temps et courant en échelles logarithmiques).
   ===================================================================== */
(function (g) {
  "use strict";
  const U = 400, URT = 420, CMAX = 1.1, R3 = Math.sqrt(3), RHO0 = 0.01851, LAMBDA = 0.00008, PCC = 500e6;
  const U20 = 410, RHO_BTS = 0.0225;   // la méthode des sujets de BTS (guide Schneider), pour accepter aussi ses résultats
  const TRANSFOS = [100, 160, 250, 400, 630, 800, 1000, 1250];
  const SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];
  const CALIBRES = [10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 400, 630, 800, 1000, 1250, 1600];
  const PDC = [4.5, 6, 10, 15, 25, 36, 50, 70, 100];
  const COURBES = { B: [3, 5], C: [5, 10], D: [10, 20] };
  const ucc = (Sn) => (Sn <= 630 ? 4 : 6);
  const fr = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 });
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (v, d, min, max) => { if (v == null || String(v).trim() === "") return d; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  const parmi = (v, L, d) => (L.indexOf(v) >= 0 ? v : d);
  // les courbes des constructeurs (courbes.js, 4 décembre) : Q1 et Q2 peuvent être d'une gamme d'une marque
  const CO_ = typeof module === "object" && module.exports ? (() => { try { return require("./courbes.js"); } catch (e) { return null; } })() : null;
  const coJs = () => CO_ || g.SchemasCourbes || null;
  const marque = (q) => !!(q && q.gamme && q.gamme !== "norme" && coJs() && coJs().gamme(q.gamme));
  const carQ = (q) => coJs().caracteristiques({ g: q.gamme, courbe: q.courbe, In: q.In, k: q.k, tempo: q.tempo });
  // les gammes possibles pour Q1 et Q2 : la norme, puis les disjoncteurs modulaires et en boîtier moulé des marques
  const gammes = () => [{ id: "norme", nom: "Norme (courbes B, C, D)", sorte: "norme" }].concat(coJs() ? coJs().GAMMES.filter((x) => x.id !== "norme" && x.sorte !== "moteur").map((x) => ({ id: x.id, nom: `${x.marque} ${x.nom}`, sorte: x.sorte })) : []);
  // le nom court d'un disjoncteur : « C 160 A », « iC60N C32 », « NSX TM-D 160 A (Ir 0,8 In) »
  const nomQ = (q) => (marque(q) ? carQ(q).nom : `${fr(q.In, 0)} A · courbe ${q.courbe}`) + (q.tempo ? " · temporisé" : "");
  const IrQ = (q) => (marque(q) ? carQ(q).Ir : q.In);

  /* ---------- les données ---------- */
  function disj(o, d) {
    o = o || {};
    const q = { In: parmi(Number(o.In), CALIBRES, d.In), courbe: COURBES[o.courbe] ? o.courbe : d.courbe, pdc: parmi(Number(o.pdc), PDC, d.pdc), tempo: !!o.tempo };
    // une gamme d'une marque : son calibre, sa courbe (modulaire) ou son réglage Ir (boîtier moulé), d'après courbes.js
    const CO = coJs(), G = CO && o.gamme && o.gamme !== "norme" ? CO.gamme(o.gamme) : null;
    if (G && G.sorte !== "moteur") {
      const v = CO.valider({ g: G.id, courbe: o.courbe || q.courbe, In: o.In == null ? q.In : Number(o.In), k: o.k });
      q.gamme = G.id; q.In = v.In;
      if (G.sorte === "modulaire") q.courbe = v.courbe; else { q.k = v.k; q.courbe = "C"; }
    }
    return q;
  }
  function valider(o) {
    o = o || {};
    return { Sn: parmi(Number(o.Sn), TRANSFOS, 400), L1: num(o.L1, 10, 0, 500), S1: parmi(Number(o.S1), SECTIONS, 240), L2: num(o.L2, 40, 0, 1000), S2: parmi(Number(o.S2), SECTIONS, 35),
      q1: disj(o.q1, { In: 160, courbe: "C", pdc: 25 }), q2: disj(o.q2, { In: 32, courbe: "C", pdc: 10 }) };
  }

  /* ---------- le calcul ---------- */
  function calculer(inst) {
    const i = valider(inst), Za = (CMAX * URT * URT) / PCC, Xa = 0.995 * Za, Ra = 0.1 * Xa;
    const ZT = ((ucc(i.Sn) / 100) * URT * URT) / (i.Sn * 1000), RT = 0.31 * ZT, XT = 0.95 * ZT;
    const R1 = (RHO0 * i.L1) / i.S1, X1 = LAMBDA * i.L1, R2 = (RHO0 * i.L2) / i.S2, X2 = LAMBDA * i.L2;
    const pt = (R, X) => { const Z = Math.hypot(R, X); return { R, X, Z, Icc: (CMAX * U) / (R3 * Z) }; };
    const T = pt(Ra + RT, Xa + XT), A = pt(Ra + RT + R1, Xa + XT + X1), B = pt(Ra + RT + R1 + R2, Xa + XT + X1 + X2);
    // les mêmes courants avec la méthode des sujets de BTS (U20 = 410 V, R = 0,29 Z, X = 0,957 Z, ρ = 0,0225)
    const bts = (() => {
      const xa = (U20 * U20) / PCC, zt = ((ucc(i.Sn) / 100) * U20 * U20) / (i.Sn * 1000), rt = 0.29 * zt, xt = 0.957 * zt, r1 = (RHO_BTS * i.L1) / i.S1, r2 = (RHO_BTS * i.L2) / i.S2;
      const icc = (R, X) => U20 / (R3 * Math.hypot(R, X));
      return { A: icc(rt + r1, xa + xt + X1), B: icc(rt + r1 + r2, xa + xt + X1 + X2) };
    })();
    const seuils = (q) => { if (marque(q)) { const m = carQ(q).mag; return { bas: m[0], haut: m[1] }; } return { bas: COURBES[q.courbe][0] * q.In, haut: COURBES[q.courbe][1] * q.In }; };
    const m1 = seuils(i.q1), m2 = seuils(i.q2);
    const pdcMin = (Icc) => PDC.find((p) => p * 1000 >= Icc) || null;
    const I1 = IrQ(i.q1), I2 = IrQ(i.q2);   // en surcharge : les réglages thermiques (Ir d'un boîtier moulé, sinon In)
    const sel = { surcharge: I1 >= 1.6 * I2 - 1e-9, rapport: I1 / I2, Is: m1.bas };
    const typeSel = (Icc) => { const t = i.q1.tempo ? "totale" : m1.bas <= m2.haut ? "nulle" : Icc <= m1.bas ? "totale" : "partielle"; return t === "totale" && !sel.surcharge ? "partielle" : t; };   // en surcharge, les deux déclenchent
    sel.type = typeSel(B.Icc); bts.sel = typeSel(bts.B); bts.pdc1 = pdcMin(bts.A); bts.pdc2 = pdcMin(bts.B);
    sel.pourquoi = i.q1.tempo ? "Q1 est temporisé (court retard) : il laisse à Q2 le temps de couper, quel que soit le courant."
      : m1.bas <= m2.haut ? `Le seuil magnétique de Q1 (à partir de ${fr(m1.bas, 0)} A) est sous celui de Q2 (jusqu'à ${fr(m2.haut, 0)} A) : sur un court-circuit, les deux peuvent déclencher.`
      : !sel.surcharge ? `En surcharge, les réglages sont trop proches (${fr(I1, 0)} A pour ${fr(I2, 0)} A : il faut au moins 1,6 fois) : les deux peuvent déclencher.`
      : B.Icc <= m1.bas ? `Le plus fort court-circuit derrière Q2 (${fr(B.Icc / 1000, 1)} kA) reste sous le seuil magnétique de Q1 (${fr(m1.bas, 0)} A) : seul Q2 coupe.`
      : `Jusqu'à ${fr(m1.bas, 0)} A, seul Q2 coupe. Au-delà (jusqu'à ${fr(B.Icc / 1000, 1)} kA), Q1 déclenche aussi : tout ce qu'il alimente est coupé.`;
    return { inst: i, ucc: ucc(i.Sn), Za, Xa, Ra, ZT, RT, XT, R1, X1, R2, X2, T, A, B, m1, m2, pdc1: pdcMin(A.Icc), pdc2: pdcMin(B.Icc), ok1: i.q1.pdc * 1000 >= A.Icc, ok2: i.q2.pdc * 1000 >= B.Icc, sel, bts };
  }

  /* ---------- courbes de déclenchement : temps (s) en fonction du courant (A), bord rapide et bord lent ---------- */
  function temps(q, I, lent) {
    if (marque(q)) { const t = coJs().temps(carQ(q), I); return lent ? t.max : t.min; }   // la courbe du constructeur
    const x = I / q.In, [a, b] = COURBES[q.courbe], seuil = (lent ? b : a) * q.In, inst = q.tempo ? (lent ? 0.16 : 0.1) : lent ? 0.02 : 0.01;
    if (I >= seuil) return inst;
    if (x <= (lent ? 1.45 : 1.13)) return Infinity;
    return Math.max(inst, lent ? 300 / (x * x - 1.2) : 14 / (x * x - 1));
  }
  function courbesSvg(r) {
    const W = 560, H = 330, x0 = 54, y0 = 16, w = W - x0 - 14, h = H - y0 - 38, i = r.inst;
    const IM = [10, 100000], TM = [0.005, 10000], lx = (I) => x0 + (w * (Math.log10(I) - 1)) / 4, ly = (t) => y0 + h - (h * (Math.log10(t) - Math.log10(TM[0]))) / (Math.log10(TM[1]) - Math.log10(TM[0]));
    let s = `<svg viewBox="0 0 ${W} ${H}" class="pr-courbes" role="img" aria-label="Courbes de déclenchement de Q1 et de Q2">`;
    for (let d = 1; d <= 5; d++) { const I = Math.pow(10, d), x = lx(I).toFixed(1); s += `<path d="M${x} ${y0}V${y0 + h}" class="pr-gr"/><text x="${x}" y="${y0 + h + 14}" class="pr-ax" text-anchor="middle">${I >= 1000 ? I / 1000 + " kA" : I + " A"}</text>`; }
    for (const [t, n] of [[0.01, "10 ms"], [0.1, "0,1 s"], [1, "1 s"], [10, "10 s"], [100, "100 s"], [1000, "1000 s"]]) { const y = ly(t).toFixed(1); s += `<path d="M${x0} ${y}H${x0 + w}" class="pr-gr"/><text x="${x0 - 5}" y="${(+y + 3.5).toFixed(1)}" class="pr-ax" text-anchor="end">${n}</text>`; }
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="pr-cadre"/><text x="${x0 + w}" y="${H - 6}" class="pr-ax" text-anchor="end">courant (échelle logarithmique)</text>`;
    const bande = (q, cls, nom) => {
      const P = [], Qp = [];
      for (let k = 0; k <= 400; k++) { const I = Math.pow(10, 1 + (4 * k) / 400), t1 = temps(q, I, false), t2 = temps(q, I, true); if (t1 !== Infinity) P.push([lx(I), ly(Math.min(TM[1], Math.max(TM[0], t1)))]); if (t2 !== Infinity) Qp.push([lx(I), ly(Math.min(TM[1], Math.max(TM[0], t2)))]); }
      const a = P[0] || [x0, y0];
      return `<path d="M${a[0].toFixed(1)} ${y0}` + P.map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + Qp.reverse().map((p) => `L${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("") + `L${(Qp.length ? Qp[Qp.length - 1][0] : a[0]).toFixed(1)} ${y0}Z" class="pr-b ${cls}"/>`
        + `<text x="${(lx(q.In * 1.6) + 4).toFixed(1)}" y="${y0 + 14 + (cls === "q1" ? 0 : 14)}" class="pr-n ${cls}">${nom} · ${esc(marque(q) ? nomQ(q) : `${fr(q.In, 0)} A · ${q.courbe}${q.tempo ? " · temporisé" : ""}`)}</text>`;
    };
    s += bande(i.q2, "q2", "Q2") + bande(i.q1, "q1", "Q1");
    const xi = lx(Math.min(IM[1], Math.max(IM[0], r.B.Icc))).toFixed(1);
    s += `<path d="M${xi} ${y0}V${y0 + h}" class="pr-icc"/><text x="${xi}" y="${y0 + h - 46}" class="pr-ti" transform="rotate(-90 ${xi} ${y0 + h - 46}) translate(0 -4)">Icc derrière Q2 : ${fr(r.B.Icc / 1000, 1)} kA</text>`;
    if (r.sel.type === "partielle" && !i.q1.tempo && r.sel.surcharge) { const xs = lx(r.sel.Is).toFixed(1); s += `<path d="M${xs} ${y0}V${y0 + h}" class="pr-is"/><text x="${xs}" y="${y0 + h - 46}" class="pr-ts" transform="rotate(-90 ${xs} ${y0 + h - 46}) translate(0 -4)">limite de sélectivité : ${fr(r.sel.Is, 0)} A</text>`; }
    return s + "</svg>";
  }

  /* ---------- le schéma unifilaire, avec l'Icc écrit à chaque étage ---------- */
  function unifilaire(r, cache) {
    const i = r.inst, c = cache || {}, x = 90, T = (xx, y, t, cls, a) => `<text x="${xx}" y="${y}" class="${cls || "pr-t"}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
    const dj = (y, nom, q, ok, k) => `<path d="M${x} ${y - 16}V${y - 7}M${x} ${y + 9}V${y + 18}M${x - 8} ${y - 6}L${x} ${y + 9}" class="pr-f"/><path d="M${x - 3.5} ${y - 10.5}l7 7M${x + 3.5} ${y - 10.5}l-7 7" class="pr-f"/>`
      + T(x - 16, y + 4, nom, "pr-ref", "end") + T(x + 16, y - 2, esc(nomQ(q))) + T(x + 16, y + 12, c[k] ? "PdC : ?" : `PdC ${fr(q.pdc, 1)} kA ${ok ? "✓" : "✗ trop faible"}`, c[k] ? "pr-q" : ok ? "pr-ok" : "pr-ko");
    const barre = (y, nom, pt, k) => `<path d="M${x - 46} ${y}H${x + 46}" class="pr-barre"/>` + T(x - 52, y + 4, nom, "pr-t", "end") + `<g class="pr-icc-e"><rect x="${x + 54}" y="${y - 11}" width="118" height="21" rx="5"/>${T(x + 113, y + 4, c[k] ? "Icc = ? kA" : `Icc = ${fr(pt.Icc / 1000, 1)} kA`, c[k] ? "pr-q" : "pr-tk", "middle")}</g>`;
    return `<svg viewBox="0 0 300 372" class="pr-uni" role="img" aria-label="Schéma unifilaire de l'installation">
      <path d="M${x} 6V20" class="pr-f"/><circle cx="${x}" cy="31" r="11" class="pr-f"/><circle cx="${x}" cy="45" r="11" class="pr-f"/><path d="M${x} 56V96" class="pr-f"/>
      ${T(x + 18, 34, `${fr(i.Sn, 0)} kVA · 20 kV / 400 V`)}${T(x + 18, 48, `Ucc ${r.ucc} % · Icc ${fr(r.T.Icc / 1000, 1)} kA à ses bornes`, "pr-d")}${T(x + 8, 80, `C1 : ${fr(i.L1, 0)} m · ${fr(i.S1, 1)} mm² cuivre`, "pr-d")}
      ${barre(96, "TGBT", r.A, "A")}<path d="M${x} 96V110" class="pr-f"/>${dj(126, "Q1", i.q1, r.ok1, "p1")}<path d="M${x} 144V206" class="pr-f"/>${T(x + 8, 180, `C2 : ${fr(i.L2, 0)} m · ${fr(i.S2, 1)} mm² cuivre`, "pr-d")}
      ${barre(206, "Tableau", r.B, "B")}<path d="M${x} 206V220" class="pr-f"/>${dj(236, "Q2", i.q2, r.ok2, "p2")}<path d="M${x} 254V300" class="pr-f"/>
      <rect x="${x - 16}" y="300" width="32" height="26" rx="3" class="pr-f"/>${T(x, 317, "M", "pr-ref", "middle")}${T(x + 24, 317, "récepteur", "pr-d")}
      <path d="M${x - 9} 262l18 14M${x - 9} 276l18 -14" class="pr-cc"/>${T(x + 16, 274, "court-circuit le plus fort derrière Q2", "pr-d")}
      ${T(8, 362, "Réseau amont : 500 MVA. Icc = 1,1 × 400 / (√3 Z).", "pr-d")}
    </svg>`;
  }

  /* ---------- la méthode, pas à pas (le corrigé) ---------- */
  function etapes(r) {
    const i = r.inst, m = (v) => fr(v * 1000, 2) + " mΩ";
    return [
      `Réseau amont : Z = 1,1 × UrT² / Pcc = 1,1 × 420² / 500 000 000 = ${m(r.Za)} ; X = 0,995 Z = ${m(r.Xa)} ; R = 0,1 X = ${m(r.Ra)}.`,
      `Transformateur : Z = Ucc × UrT² / Sn = ${r.ucc} % × 420² / ${fr(i.Sn * 1000, 0)} = ${m(r.ZT)} ; R = 0,31 Z = ${m(r.RT)} ; X = 0,95 Z = ${m(r.XT)} (UrT = 420 V, la tension à vide).`,
      `Câble C1 (cuivre à 20 °C) : R = ρ0 L / S = 0,01851 × ${fr(i.L1, 0)} / ${fr(i.S1, 1)} = ${m(r.R1)} ; X = 0,08 mΩ/m × ${fr(i.L1, 0)} = ${m(r.X1)}.`,
      `Au TGBT : R = ${m(r.A.R)}, X = ${m(r.A.X)}, Z = √(R² + X²) = ${m(r.A.Z)} ; <b>Icc = 1,1 × 400 / (√3 × Z) = ${fr(r.A.Icc / 1000, 1)} kA</b>.`,
      `Câble C2 : R = 0,01851 × ${fr(i.L2, 0)} / ${fr(i.S2, 1)} = ${m(r.R2)} ; X = ${m(r.X2)}.`,
      `Au tableau : R = ${m(r.B.R)}, X = ${m(r.B.X)}, Z = ${m(r.B.Z)} ; <b>Icc = ${fr(r.B.Icc / 1000, 1)} kA</b>.`,
      `Pouvoirs de coupure : Q1 au moins ${fr(r.A.Icc / 1000, 1)} kA, donc <b>${r.pdc1 ? fr(r.pdc1, 1) + " kA" : "plus de 100 kA"}</b> ; Q2 au moins ${fr(r.B.Icc / 1000, 1)} kA, donc <b>${r.pdc2 ? fr(r.pdc2, 1) + " kA" : "plus de 100 kA"}</b>.`,
      `Sélectivité : seuil magnétique de Q1 = ${marque(i.q1) ? `${fr(r.m1.bas, 0)} A au plus bas (${esc(coJs().texte(carQ(i.q1)).mag)} ; ${esc(nomQ(i.q1))})` : `${COURBES[i.q1.courbe][0]} × ${fr(i.q1.In, 0)} = ${fr(r.m1.bas, 0)} A (courbe ${i.q1.courbe})`}. <b>${r.sel.type === "totale" ? "Totale" : r.sel.type === "partielle" ? "Partielle" : "Nulle"}</b>. ${r.sel.pourquoi}`
    ];
  }

  /* ---------- l'élève calcule : ses réponses, vérifiées une par une ---------- */
  const CHAMPS = [
    { k: "IccA", nom: "Icc au TGBT", unite: "kA", sorte: "nombre" }, { k: "IccB", nom: "Icc au tableau", unite: "kA", sorte: "nombre" },
    { k: "pdc1", nom: "Pouvoir de coupure de Q1", unite: "kA", sorte: "pdc" }, { k: "pdc2", nom: "Pouvoir de coupure de Q2", unite: "kA", sorte: "pdc" },
    { k: "sel", nom: "Sélectivité entre Q1 et Q2", unite: "", sorte: "sel" }
  ];
  const attendu = (r, k) => (k === "IccA" ? r.A.Icc / 1000 : k === "IccB" ? r.B.Icc / 1000 : k === "pdc1" ? r.pdc1 : k === "pdc2" ? r.pdc2 : r.sel.type);
  function verifier(r, k, saisie) {
    // juste avec la méthode de Caneco, ou avec celle des sujets de BTS (U20 = 410 V)
    const a = attendu(r, k), b = r.bts ? (k === "IccA" ? r.bts.A / 1000 : k === "IccB" ? r.bts.B / 1000 : r.bts[k]) : a;
    if (k === "sel") return String(saisie) === a || String(saisie) === b;
    const v = Number(String(saisie == null ? "" : saisie).replace(",", ".").replace(/[^0-9.\-]/g, "")); if (!Number.isFinite(v)) return false;
    return k === "IccA" || k === "IccB" ? Math.abs(v - a) <= Math.max(0.1, 0.04 * a) || Math.abs(v - b) <= Math.max(0.1, 0.04 * b) : v === a || v === b;
  }
  function aide(r, k, essais) {
    const E = etapes(r);
    if (k === "IccA") return essais < 2 ? "Ajoute les résistances d'un côté, les réactances de l'autre (réseau, transformateur, câble C1), puis Z = √(R² + X²) et Icc = 1,1 × 400 / (√3 × Z)." : E.slice(0, 4).join(" ");
    if (k === "IccB") return essais < 2 ? "Repars des R et X du TGBT, ajoute ceux du câble C2. Plus on s'éloigne du transformateur, plus l'Icc baisse." : E.slice(4, 6).join(" ");
    if (k === "pdc1" || k === "pdc2") return essais < 2 ? "Le pouvoir de coupure doit être au moins égal à l'Icc à l'endroit où le disjoncteur est posé : prends la valeur du catalogue juste au-dessus." : E[6];
    return essais < 2 ? "Compare le seuil magnétique de Q1 (courbe B : 3 In, C : 5 In, D : 10 In) à l'Icc du tableau, et regarde les deux courbes." : E[7];
  }
  function note(etat) { const L = CHAMPS.map((c) => (etat.pts || {})[c.k] || 0); return Math.round((L.reduce((a, b) => a + b, 0) / (2 * CHAMPS.length)) * 20 * 4) / 4; }

  const EXERCICES = [
    { id: "atelier", niveau: 1, titre: "L'atelier de menuiserie", resume: "Un transformateur de 400 kVA, un TGBT, un tableau d'atelier au bout de 80 m de câble : Icc, pouvoirs de coupure, sélectivité.",
      inst: { Sn: 400, L1: 12, S1: 240, L2: 80, S2: 10, q1: { In: 250, courbe: "D", pdc: 25 }, q2: { In: 32, courbe: "C", pdc: 6 } } },
    { id: "pompage", niveau: 2, titre: "La station de pompage", resume: "Un câble court et gros : l'Icc reste fort au tableau, bien au-dessus du seuil magnétique de Q1.",
      inst: { Sn: 250, L1: 8, S1: 150, L2: 12, S2: 50, q1: { In: 100, courbe: "C", pdc: 15 }, q2: { In: 32, courbe: "C", pdc: 10 } } },
    { id: "batiment", niveau: 3, titre: "Le bâtiment et son poste de 1000 kVA", resume: "Un gros transformateur : des Icc de plus de 20 kA, et un disjoncteur de tête temporisé.",
      inst: { Sn: 1000, L1: 10, S1: 300, L2: 30, S2: 95, q1: { In: 400, courbe: "C", pdc: 36, tempo: true }, q2: { In: 160, courbe: "C", pdc: 25 } } }
  ];

  const API = { gammes, nomQ, U, URT, CMAX, U20, TRANSFOS, SECTIONS, CALIBRES, PDC, COURBES, valider, calculer, temps, courbesSvg, unifilaire, etapes, CHAMPS, attendu, verifier, aide, note, EXERCICES, fr };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasProtections = API;
})(typeof window !== "undefined" ? window : globalThis);
