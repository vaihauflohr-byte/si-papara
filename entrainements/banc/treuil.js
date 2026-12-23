/* =====================================================================
   SI Papara — banc d'essai n° 1 : le treuil du hangar à va'a (22 décembre 2026)
   Un treuil 12 V lève les pirogues d'un club jusqu'à leur support. Deux exigences à valider : la durée de levage et le rendement.
   Valeurs inventées, tirées à chaque essai ; les mesures sont bruitées, et l'élève déclenche lui-même le chronomètre.

   Le modèle (le même pour la mesure et pour la simulation, seuls deux paramètres diffèrent) :
     moteur à courant continu   U = R·I + k·ω   et   C = k·(I − I0)
     réducteur (rapport n, rendement η_r), tambour (rayon r), poulie de renvoi (rendement η_p)
     régime établi : I = I0 + m·g·r / (n·η_r·η_p·k)   ω = (U − R·I) / k   v = ω·r / n
   Ce que la simulation ne sait pas (tiré au sort) :
     « batterie » : la batterie ne donne pas 12 V en charge (résistance interne)  → la montée est plus longue, le rendement ne change pas
     « poulie »   : la poulie de renvoi frotte (rendement 0,84, le modèle dit 1)  → le rendement baisse, la durée ne change presque pas
   ===================================================================== */
(function (SIP) {
  "use strict";
  const BE = SIP.BE, { g, fr, f, nb, dec, moy, disp } = BE;

  /* ---------- le modèle ---------- */
  const MOTEURS = [
    { R: 0.45, k: 0.0375, I0: 0.60, n: 75, er: 0.72 }, { R: 0.38, k: 0.0400, I0: 0.70, n: 70, er: 0.70 },
    { R: 0.52, k: 0.0350, I0: 0.55, n: 80, er: 0.74 }, { R: 0.42, k: 0.0420, I0: 0.65, n: 60, er: 0.71 }
  ];
  const TAU = 0.25;                       // démarrage : la vitesse s'établit en trois quarts de seconde
  const AB = 0.80, ZA = 0.10, ZB = 0.90, HAUT = 1.00;   // repères du banc (m)
  const CHARGES = [4, 8, 12, 16, 20, 24];
  function regime(P, m, U, rb, ep) {
    const M = P.mot, I = M.I0 + (m * g * P.r) / (M.n * M.er * ep * M.k), Ub = U - rb * I, w = (Ub - M.R * I) / M.k, v = (w * P.r) / M.n;
    return { U: Ub, I, v, Pu: m * g * v, Pa: Ub * I, eta: (100 * m * g * v) / (Ub * I) };
  }
  const reel = (P, m) => regime(P, m, P.E, P.rb, P.ep);
  const simule = (P, s) => { const x = regime(P, s.m, s.U, 0, s.ep); x.T = s.H / x.v + TAU; return x; };

  function tirer(graine) {
    const R = BE.alea(graine);
    for (let i = 0; i < 400; i++) {
      const cas = R.tire(["batterie", "poulie"]), P = { mot: R.tire(MOTEURS), r: R.tire([0.026, 0.028, 0.030]), M: R.tire([16, 20]), H: R.tire([1.8, 2.0, 2.2, 2.4]), cas };
      Object.assign(P, cas === "batterie" ? { E: 12.0, rb: R.tire([0.22, 0.25, 0.28]), ep: 1 } : { E: 12.05, rb: 0.02, ep: R.tire([0.82, 0.84, 0.86]) });
      const x = reel(P, P.M), T = P.H / x.v, v = R.tire([[1, 1], [1, 0], [0, 1]]);
      P.Tmax = Math.round(T * (v[0] ? R.entre(1.08, 1.2) : R.entre(0.86, 0.94)));
      P.etaMin = Math.round(x.eta + (v[1] ? -R.entre(4, 8) : R.entre(4, 7)));
      const eT = P.Tmax / T - 1, Iprev = (P.M * g * P.H) / P.Tmax / (0.5 * 12);
      if (Math.abs(eT) < 0.055 || Math.abs(P.etaMin - x.eta) < 3.2 || Iprev < 2.25 || Iprev > 6 || (v[0] ? eT < 0 : eT > 0)) continue;
      P.graine = graine; P.Iprev = Iprev; return P;
    }
    return tirer(graine + 1);
  }

  /* ---------- ce que l'élève a mesuré ----------
     m : { M: ses essais à la charge du cahier des charges, t, U, I (moyennes), v, T, Pu, Pa, eta, dT, dE (dispersions en %), charges: [{ m, eta, v }] } */
  function mesures(c) {
    const P = c.P, L = c.E.mes || [], M = L.filter((e) => e.m === P.M), x = { tous: L, M };
    if (M.length) {
      Object.assign(x, { t: moy(M.map((e) => e.t)), U: moy(M.map((e) => e.U)), I: moy(M.map((e) => e.I)) });
      x.v = AB / x.t; x.T = P.H / x.v; x.Pu = P.M * g * x.v; x.Pa = x.U * x.I; x.eta = (100 * x.Pu) / x.Pa;
      x.dT = disp(M.map((e) => e.t)); x.dE = disp(M.map((e) => (P.M * g * AB) / e.t / (e.U * e.I)));
      x.dU = disp(M.map((e) => e.U)); x.dI = disp(M.map((e) => e.I));
    }
    x.charges = CHARGES.map((m) => { const l = L.filter((e) => e.m === m); if (!l.length) return null; const v = AB / moy(l.map((e) => e.t)); return { m, v, T: P.H / v, n: l.length, eta: (100 * m * g * v) / (moy(l.map((e) => e.U)) * moy(l.map((e) => e.I))) }; }).filter(Boolean);
    return x;
  }
  const ecart = (mes, sim) => (Math.abs(mes - sim) / mes) * 100;      // la référence est la mesure

  /* ---------- les dessins ---------- */
  const { P: Tr, g: Gr, palme, vagues } = SIP.decor.outils;
  const Re = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""} class="${c}"/>`, Ce = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
  const Tx = (x, y, t, c, a) => `<text x="${x}" y="${y}" class="${c}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
  // une pirogue à balancier : la coque, le balancier et ses deux bras
  const vaa = (x, y, e, c) => Gr(`translate(${x} ${y}) scale(${e})`, Tr("M-70 20C-40 28 40 28 70 18C48 35 -48 35 -70 20Z", "dc-bois2 dc-tr") + Tr("M-34 -2L-26 22M30 -2L34 22", "dc-gros") + Tr("M-108 -10C-84 2 74 6 112 -14C100 5 70 11 6 11C-62 11 -94 8 -108 -10Z", (c || "dc-aile") + " dc-tr") + Tr("M-60 -1.500C-30 1.500 34 2 62 -2.500", "dc-fin"));
  const treuilAuPlafond = (x, y) => Re(x - 34, y, 40, 17, "dc-lagonf dc-tr", 4) + Tr(`M${x - 28} ${y}v17M${x - 21} ${y}v17M${x - 14} ${y}v17`, "dc-fin") + Ce(x + 14, y + 9, 12, "dc-blanc dc-tr") + Ce(x + 14, y + 9, 4, "dc-encre");

  // le hangar du club : les pirogues rangées en hauteur, une autre qui monte au bout du câble
  function hangar(o) {
    o = o || {};
    return `<svg class="dc" viewBox="0 0 640 280" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Le hangar d'un club de va'a, ouvert sur le lagon : deux pirogues rangées en hauteur, une troisième que le treuil est en train de lever">` +
      Re(-60, -40, 760, 360, "dc-ciel") + Tr("M-60 150L20 96L84 122L170 58L236 108L320 74L400 122L486 80L560 124L700 92V260H-60Z", "dc-mont1") + Tr("M-60 172L70 140L190 168L330 146L470 172L700 150V260H-60Z", "dc-mont2") +
      Re(-60, 176, 760, 60, "dc-lagon") + Tr(vagues(190, -20, 660, 56, 4) + vagues(208, 10, 660, 64, 4), "dc-vague") + Tr("M-60 226C120 216 460 232 700 220V330H-60Z", "dc-plage") +
      palme(44, 236, 104, 13, 1.25) + palme(606, 232, 92, -14, 1.2) +
      // la charpente
      Tr("M112 74L320 14L528 74Z", "dc-toit dc-tr") + Re(104, 74, 432, 9, "dc-bois dc-tr") + [118, 512].map((x) => Re(x, 83, 11, 165, "dc-bois dc-tr")).join("") + Tr("M129 122L168 83M512 122L473 83", "dc-gros3") +
      // les supports et les pirogues rangées
      Tr("M129 146H232M129 200H232", "dc-gros3") + vaa(228, 126, .74, "dc-lagonf") + vaa(228, 180, .74, "dc-soleil") +
      // le treuil et la pirogue qui monte
      treuilAuPlafond(388, 84) + Tr("M414 93V130M414 130L372 156M414 130L456 156", "dc-gros") + vaa(414, 164, .8, "dc-aile") + Tr("M414 238V194M407 203l7 -9l7 9", "dc-force") +
      (o.nu ? "" : Tr("M496 164V246M490 236l6 10l6 -10M490 174l6 -10l6 10", "dc-ci") + Tx(486, 210, "H", "dc-txt dc-ti be-gros", "end")) + "</svg>";
  }

  // le banc : mesures à gauche, treuil au sol, poulie de renvoi en haut, charge et règle à droite (660 × 540, 1 m = 280 unités)
  const SOL = 486, ECH = 280;
  const yz = (z) => SOL - z * ECH;
  function scene(P) {
    let s = Re(0, 0, 660, 540, "dc-papier");
    let q = ""; for (let x = 20; x < 660; x += 20) q += `M${x} 0V494`; for (let y = 14; y < 494; y += 20) q += `M0 ${y}H660`; s += Tr(q, "dc-quadri be-quad");
    s += Re(0, 494, 660, 46, "dc-gris") + Tr("M0 494H660", "dc-gros");
    // la potence et la règle graduée
    s += Re(362, 26, 246, 16, "dc-gris dc-tr", 2) + Re(588, 26, 20, 468, "dc-blanc dc-tr", 2) + Tr("M588 92L540 42", "dc-gros3") + Tr("M468 42M448 42V66", "dc-gros3");
    let gr = ""; for (let i = 0; i <= 22; i++) { const y = yz(i / 20); gr += `M588 ${y}h${i % 2 ? 6 : i % 10 ? 10 : 15}`; } s += Tr(gr, "be-grad");
    [0, 0.2, 0.4, 0.6, 0.8, 1].forEach((z) => { s += Tx(615, yz(z) + 5, z ? dec(z, 1) + (z === 1 ? " m" : "") : "0", "be-gt"); });
    [["A", ZA], ["B", ZB]].forEach(([n, z]) => { s += Tr(`M392 ${yz(z)}H588`, "dc-traj") + Gr(`translate(618 ${yz(z) - 13})`, Re(0, 0, 28, 26, "be-rep", 5) + Tx(14, 19, n, "be-rept", "middle")); });
    // le treuil : moteur, réducteur à vis, tambour
    s += Re(100, 470, 172, 24, "dc-bois dc-tr", 2) + Tr("M122 452v18M160 452v18M214 452v18", "dc-gros3") + Re(104, 408, 78, 46, "dc-lagonf dc-tr", 9) + Tr("M116 409v44M126 408v46M136 408v46M146 408v46M156 408v46", "dc-fin") + Re(120, 395, 30, 14, "dc-lagonf dc-tr", 3);
    s += Ce(214, 430, 33, "dc-gris dc-tr") + Ce(214, 430, 26, "dc-bois dc-tr") + Ce(214, 430, 21.5, "dc-blanc dc-tr") + `<g class="be-tambour" transform="rotate(0 214 430)">` + Tr("M214 412V448M196 430H232", "dc-gros") + "</g>" + Ce(214, 430, 5, "dc-encre");
    // la poulie
    s += Ce(448, 66, 20, "dc-soleil dc-tr") + Ce(448, 66, 12.500, "dc-blanc dc-tr") + `<g class="be-poulie" transform="rotate(0 448 66)">` + Tr("M448 55V77M437 66H459", "dc-gros") + "</g>" + Ce(448, 66, 3.500, "dc-encre");
    // la batterie et les fils
    s += Tr("M38 412V372C38 344 72 352 72 316", "be-w r") + Tr("M150 316C150 352 128 352 128 396", "be-w r") + Tr("M144 396C144 374 78 372 72 412", "be-w n") + Tr("M72 168C72 178 222 172 224 214C228 300 222 372 150 398", "be-w2 r") + Tr("M150 168C150 176 236 172 238 220C242 306 232 380 150 402", "be-w2 n");
    s += Re(20, 494 - 66, 66, 66, "dc-encre dc-tr", 5) + Re(32, 420, 13, 9, "dc-force be-borne", 2) + Re(65, 420, 13, 9, "dc-gris dc-tr", 2) + Tx(53, 468, "12 V", "be-bat", "middle") + Tx(38, 446, "+", "be-bat", "middle") + Tx(71, 445, "−", "be-bat", "middle");
    // les deux appareils
    const app = (y, nom, u, cls, coul) => Re(18, y, 200, 130, coul + " dc-tr", 14) + Re(30, y + 12, 176, 66, "be-lcd", 7) + `<text x="176" y="${y + 60}" class="be-dg ${cls}" text-anchor="end">0,00</text>` + Tx(182, y + 60, u, "be-uni") + Tx(118, y + 108, nom, "be-app", "middle") + [72, 150].map((x) => Ce(x, y + 125, 6, "dc-encre")).join("") + Ce(38, y + 104, 11, "dc-encre") + Tr(`M38 ${y + 104}l6 -7`, "be-bouton");
    s += app(34, "Voltmètre", "V", "be-U", "dc-soleil") + app(186, "Ampèremètre", "A", "be-I", "dc-aile");
    // le câble et la charge
    s += `<path class="be-cable" d=""/>`;
    s += `<g class="be-charge"></g>`;
    return `<svg class="dc be-svg" viewBox="0 0 660 540" role="img" aria-label="Le banc d'essai : un voltmètre, un ampèremètre, le treuil au sol, la poulie en haut, et la charge qui monte devant une règle graduée avec les repères A et B">${s}</svg>`;
  }
  const charge = (m) => { const n = m / 4; let s = Tr(`M468 ${478 - 13 * n - 20}V478`, "dc-gros3") + Ce(468, 478 - 13 * n - 25, 6, "dc-blanc dc-tr"); for (let i = 0; i < n; i++) s += Re(418, 478 - 13 * (i + 1), 100, 12, (i % 2 ? "dc-fus" : "dc-lagonf") + " dc-tr", 4); return s + Re(410, 478, 116, 8, "dc-encre", 2) + Tr("M526 486H576M566 479l10 7l-10 7", "be-index") + Tx(404, 474, m + " kg", "be-kg", "end"); };

  /* le banc animé : la position suit l'horloge (v × temps écoulé), donc le chronomètre de l'élève mesure une vraie durée */
  function banc(zone, P, o) {
    o = o || {};
    zone.innerHTML = `<div class="be-banc"><div class="be-scene agr-non">${scene(P)}</div>
      <div class="be-cmd">
        <div class="be-l be-masse"><span>Charge accrochée</span><button class="be-pm" type="button" data-m="-4" aria-label="Enlever un disque de 4 kg">−</button><b class="be-m"></b><button class="be-pm" type="button" data-m="4" aria-label="Ajouter un disque de 4 kg">+</button></div>
        <button class="btn be-go" type="button"></button>
        <div class="be-l be-chrono"><span class="be-temps">0,00 s</span><button class="btn sec be-ch" type="button">Départ</button></div>
        <button class="btn sec be-rel" type="button">Relever U et I</button>
        <p class="be-msg" aria-live="polite"></p>
      </div></div>`;
    const $ = (s) => zone.querySelector(s), E = { etat: "pret", z: 0, m: o.m || P.M, t0: 0, c0: 0, c1: 0, rel: null, x: null, vu: 0 }, now = () => performance.now() / 1000;
    let boucle = 0, dernierLcd = 0;
    const svg = $(".be-svg"), grp = $(".be-charge"), cab = $(".be-cable"), tam = $(".be-tambour"), pou = $(".be-poulie"), nU = $(".be-U"), nI = $(".be-I");
    const msg = (t, c) => { const p = $(".be-msg"); p.innerHTML = t || ""; p.className = "be-msg" + (c ? " " + c : ""); };
    const poser = () => {
      grp.setAttribute("transform", `translate(0 ${(-E.z * ECH).toFixed(1)})`);
      cab.setAttribute("d", `M190.400 414.900L431.200 55.200A20 20 0 0 1 468 66V${(478 - 13 * (E.m / 4) - 31 - E.z * ECH).toFixed(1)}`);
      tam.setAttribute("transform", `rotate(${((-E.z / P.r) * 57.3).toFixed(1)} 214 430)`); pou.setAttribute("transform", `rotate(${((E.z / 0.045) * 57.3).toFixed(1)} 448 66)`);
    };
    const boutons = () => {
      $(".be-m").textContent = E.m + " kg"; const pret = E.etat === "pret";
      zone.querySelectorAll(".be-pm").forEach((b) => { b.disabled = !pret || (b.dataset.m < 0 ? E.m <= CHARGES[0] : E.m >= CHARGES[CHARGES.length - 1]); });
      const go = $(".be-go"); go.textContent = E.etat === "monte" ? "La charge monte…" : E.etat === "descend" ? "La charge descend…" : pret ? "Monter la charge" : "Redescendre la charge"; go.disabled = E.etat === "monte" || E.etat === "descend";
      const ch = $(".be-ch"); ch.textContent = E.c0 && !E.c1 ? "Arrêt" : "Départ"; ch.disabled = !(E.c0 && !E.c1) && (E.etat !== "monte" || !!E.c1); ch.classList.toggle("sec", !(E.c0 && !E.c1));
      $(".be-rel").disabled = E.etat !== "monte" || !!E.rel; $(".be-rel").textContent = E.rel ? "Relevé : " + dec(E.rel.U, 2) + " V, " + dec(E.rel.I, 2) + " A" : "Relever U et I";
    };
    const afficher = (U, I) => { nU.textContent = dec(U, 2); nI.textContent = dec(I, 2); };
    // courant et tension pendant la montée : une pointe au démarrage, puis une valeur stable à peine agitée
    const courant = (t) => E.x.I * (1 + 2.3 * Math.exp(-t / 0.28)), tension = (I) => P.E - P.rb * I;
    const lcd = (t) => { const b = () => 1 + (Math.random() - 0.5) * 0.008, I = courant(t) * b(); return { U: tension(I) * (1 + (Math.random() - 0.5) * 0.0016), I }; };
    function image() {
      boucle = 0; if (!zone.isConnected) return;
      const t = now() - E.t0;
      if (E.etat === "monte") {
        E.z = Math.min(HAUT, E.x.v * (t - TAU * (1 - Math.exp(-t / TAU))));
        if (now() - dernierLcd > 0.18) { dernierLcd = now(); E.lcd = lcd(t); afficher(E.lcd.U, E.lcd.I); }
        if (E.z >= HAUT) { E.etat = "haut"; afficher(0, 0); if (!E.c0) msg("La charge est arrivée en haut sans que le chronomètre parte : redescends-la et recommence.", "att"); boutons(); }
      } else if (E.etat === "descend") {
        E.z = Math.max(0, E.zh - t * 0.42);
        if (E.z <= 0) { E.etat = "pret"; E.c0 = E.c1 = 0; E.rel = null; $(".be-temps").textContent = "0,00 s"; if (!$(".be-msg").classList.contains("att")) msg(o.consigne || ""); boutons(); }
      }
      if (E.c0 && !E.c1) $(".be-temps").textContent = dec(now() - E.c0, 2) + " s";
      poser();
      if (E.etat === "monte" || E.etat === "descend" || (E.c0 && !E.c1)) lancer();
    }
    const lancer = () => { if (!boucle) boucle = requestAnimationFrame(image); };
    $(".be-go").onclick = () => {
      if (E.etat === "pret") {
        const x = reel(P, E.m), b = 1 + (Math.random() - 0.5) * 0.014;       // d'un essai à l'autre, rien n'est tout à fait pareil
        E.x = { v: x.v * b, I: x.I * (1 + (Math.random() - 0.5) * 0.012) }; E.etat = "monte"; E.t0 = now(); E.z = 0; E.c0 = E.c1 = 0; E.rel = null; E.lcd = null; $(".be-temps").textContent = "0,00 s"; msg("");
      } else { E.etat = "descend"; E.t0 = now(); E.zh = E.z; afficher(0, 0); }
      boutons(); lancer();
    };
    const chrono = () => {
      if ($(".be-ch").disabled) return;
      if (!E.c0) { E.c0 = now(); boutons(); lancer(); return; }
      E.c1 = now(); const t = Math.round((E.c1 - E.c0) * 100) / 100; $(".be-temps").textContent = dec(t, 2) + " s"; boutons();
      if (!E.rel) { msg("Il manque la tension et le courant : relève-les entre A et B. Redescends la charge et recommence.", "att"); return; }
      const e = { m: E.m, t, U: Math.round(E.rel.U * 100) / 100, I: Math.round(E.rel.I * 100) / 100, k: Math.round((t * E.x.v / AB) * 1000) / 1000, s: E.rel.s };
      if (o.surEssai) { const r = o.surEssai(e); msg(r || "", r ? "ok" : ""); }
    };
    // le chronomètre répond dès que le doigt touche le bouton (le clic, lui, attend qu'il se relève) ; au clavier, il n'y a que le clic (detail = 0)
    $(".be-ch").addEventListener("pointerdown", (ev) => { if (!ev.button) chrono(); });
    $(".be-ch").addEventListener("click", (ev) => { if (!ev.detail) chrono(); });
    $(".be-rel").onclick = () => { if (E.etat !== "monte" || E.rel) return; const t = now() - E.t0; E.rel = E.lcd || lcd(t); E.rel.s = E.rel.I < E.x.I * 1.05 ? 1 : 0; boutons(); };
    zone.querySelectorAll(".be-pm").forEach((b) => (b.onclick = () => { const i = CHARGES.indexOf(E.m) + Math.sign(b.dataset.m); if (CHARGES[i] == null || E.etat !== "pret") return; E.m = CHARGES[i]; grp.innerHTML = charge(E.m); poser(); boutons(); if (o.surCharge) o.surCharge(E.m); }));
    grp.innerHTML = charge(E.m); poser(); boutons(); if (o.consigne) msg(o.consigne);
    if (SIP.BE.essai) SIP.BE.essai.banc = { E, P, reel };                 // pour les tests automatiques
    return { etat: () => E.etat, msg };
  }

  // le montage à compléter : un trou en série, un aux bornes du treuil, un aux bornes de l'interrupteur
  const TROUS = [["s", 132, 40, "en série dans le circuit"], ["p", 424, 134, "aux bornes du treuil"], ["k", 231, 100, "aux bornes de l'interrupteur"]];
  function circuit(v, verrou) {
    const fil = (d) => Tr(d, "be-cf");
    let s = fil("M60 112V40H106M158 40H205M257 40H350V104M350 160V224H60V144") + fil("M350 62H424V108M424 160V204H350") + fil("M188 40V100H205M257 100H274V40");
    s += `<path d="M52 144H68" class="be-cf"/><path d="M44 112H76" class="be-cf gros"/>` + Tx(36, 134, "12 V", "be-ct", "end") + Tx(82, 108, "+", "be-ct");
    s += Tr("M205 40L250 22", "be-cf") + Ce(205, 40, 3, "be-cp") + Ce(257, 40, 3, "be-cp") + Tx(231, 14, "Interrupteur", "be-ct p", "middle");
    s += Ce(350, 132, 28, "be-cm") + Tx(350, 131, "M", "be-ct g", "middle") + `<path d="M339 140H361M339 145H344M348 145H352M356 145H361" class="be-cf f"/>` + Tx(314, 138, "Treuil", "be-ct p", "end");
    [[350, 62], [350, 204], [188, 40], [274, 40]].forEach((p) => { s += Ce(p[0], p[1], 3, "be-cp"); });
    TROUS.forEach(([k, x, y, nom]) => { const a = v && v[k]; s += `<g class="be-trou${a ? " plein" : ""}" data-trou="${k}" role="button" tabindex="${verrou ? -1 : 0}" aria-label="Emplacement ${nom} : ${a === "A" ? "ampèremètre" : a === "V" ? "voltmètre" : "vide"}"><circle cx="${x}" cy="${y}" r="26"/><text x="${x}" y="${y + 9}" text-anchor="middle">${a || "?"}</text></g>`; });
    return `<svg viewBox="0 0 462 240" class="be-circ" role="img" aria-label="Le schéma du montage, avec trois emplacements pour les appareils de mesure">${s}</svg>`;
  }

  /* ---------- la simulation ---------- */
  function courbeZ(P, s) {      // hauteur en fonction du temps, jusqu'à l'arrivée
    const x = simule(P, s), z = (t) => Math.min(s.H, x.v * (t - TAU * (1 - Math.exp(-t / TAU)))), tm = ((u) => (u > 40 ? 10 * Math.ceil(u / 10) : u > 16 ? 5 * Math.ceil(u / 5) : 2 * Math.ceil(u / 2)))(x.T * 1.12), L = [];
    for (let i = 0; i <= 160; i++) { const t = (tm * i) / 160; L.push([t, z(t)]); if (t < x.T && t + tm / 160 > x.T) L.push([x.T, s.H]); }
    return { x, z, tm, L };
  }
  function graphZ(P, s) {
    const c = courbeZ(P, s), hm = Math.ceil(s.H * 2 + 0.2) / 2;
    const o = { id: "be-gz", alt: "Hauteur simulée de la charge en fonction du temps", x: { min: 0, max: c.tm, pas: c.tm > 40 ? 10 : c.tm >= 20 ? 5 : c.tm > 10 ? 2 : 1, nom: "Temps (s)", grille: true }, y: { min: 0, max: hm, pas: 0.5, nom: "Hauteur (m)", d: 1 }, series: [{ nom: "Hauteur simulée", c: "sim", type: "ligne", pts: c.L }] };
    return { html: BE.graphe(o), o, lire: (t) => { const u = Math.abs(t - c.x.T) < c.tm * 0.006 ? c.x.T : t; return { x: u, y: c.z(u), html: `<b>${dec(u, 1)} s</b> · ${dec(c.z(u), 2)} m` }; } };
  }
  // les deux performances en fonction de la charge : tes mesures, le modèle de départ et le modèle recalé
  const DEPART = { U: 12, ep: 1 };
  function axeDuree(P) {      // un cadre fixe, qui contient tout ce que les réglages peuvent donner : les points ne bougent pas quand on déplace un curseur
    const T = (m, U, ep) => simule(P, { m, H: P.H, U, ep }).T, a = Math.min(T(2, 12.6, 1), P.Tmax) * 0.985, b = Math.max(T(26, 10, 0.6), P.Tmax) * 1.01, pas = [1, 2, 5, 10, 20].find((p) => (b - a) / p <= 7) || 50;
    return { min: Math.floor(a / pas) * pas, max: Math.ceil(b / pas) * pas, pas };
  }
  const PERF = {
    T: { id: "be-gt", alt: "Durée de levage en fonction de la charge levée", nom: "Durée de levage (s)", unite: "s", lire: (x) => x.T, axe: axeDuree, ref: (P, M) => ({ y: P.Tmax, t: `exigé : ${P.Tmax} s au plus`, droite: true, sous: M.T > P.Tmax }) },
    eta: { id: "be-ge", alt: "Rendement du treuil en fonction de la charge levée", nom: "Rendement (%)", unite: "%", lire: (x) => x.eta, axe: () => ({ min: 0, max: 60, pas: 10 }), ref: (P) => ({ y: P.etaMin, t: `exigé : ${P.etaMin} %` }) }
  };
  function graphPerf(q, P, c, o) {
    o = o || {}; const K = PERF[q], M = mesures(c), pts = M.charges.map((x) => [x.m, K.lire(x)]), series = [], sim = (m, s) => K.lire(simule(P, { m, H: P.H, U: s.U, ep: s.ep }));
    const L = (s) => { const a = []; for (let m = 2; m <= 26; m += 0.5) a.push([m, sim(m, s)]); return a; };
    if (o.sim0) series.push({ nom: o.sim ? "Modèle de départ" : "Simulation", c: o.sim ? "sim0" : "sim", type: "ligne", pts: L(DEPART) });
    if (o.sim) series.push({ nom: "Modèle recalé", c: "sim", type: "ligne", pts: L(o.sim) });
    series.push({ nom: "Tes mesures", c: "mes", type: "points", pts });
    const g0 = Object.assign({ id: K.id, alt: K.alt, x: { min: 0, max: 28, pas: 4, nom: "Charge levée (kg)" }, y: Object.assign({ nom: K.nom }, K.axe(P)), series, refs: [K.ref(P, M)] }, o.cadre || {});
    return { html: BE.graphe(g0), o: g0, lire: (x) => { const p = pts.slice().sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x))[0]; if (!p) return null; const ligne = (nom, s) => `<br>${nom} : ${dec(sim(p[0], s), 1)} ${K.unite}`; return { x: p[0], y: p[1], html: `<b>${p[0]} kg</b><br>mesure : ${dec(p[1], 1)} ${K.unite}${o.sim0 ? ligne(o.sim ? "modèle de départ" : "simulation", DEPART) : ""}${o.sim ? ligne("modèle recalé", o.sim) : ""}` }; } };
  }
  const graphEta = (P, c, o) => graphPerf("eta", P, c, o);
  // la durée et le rendement côte à côte (l'un sous l'autre sur un téléphone), une seule légende
  function deuxPerfs(P, c, sim) {
    const cadre = Object.assign({ legende: false }, window.innerWidth >= 900 ? { L: 480, H: 300 } : window.innerWidth >= 700 ? { L: 372, H: 262 } : {}), G = ["T", "eta"].map((q) => graphPerf(q, P, c, { sim0: true, sim, cadre }));
    return { html: `<div class="be-deux">${G.map((x) => x.html).join("")}</div>${BE.legende(G[0].o.series)}`, brancher: (z) => z.querySelectorAll(".bg").forEach((b, i) => G[i] && BE.curseur(b, G[i].o, G[i].lire)) };
  }

  /* ---------- le sujet : huit étapes ---------- */
  const lg = (t) => `<span class="be-lg">${t}</span>`;                 // la partie d'un titre de colonne que le téléphone laisse tomber
  const exig = (id, nom, texte) => `<div class="be-exig"><div class="be-exig-n"><small>«requirement»</small><b>${nom}</b></div><div class="be-exig-t">Id = "${id}"<br>Text = "${texte}"</div></div>`;
  const exigences = (P) => `<div class="be-exigs">${exig("1.1", "Durée de levage", `Lever une pirogue de ${P.M} kg de ${dec(P.H, 2)} m en ${P.Tmax} s au plus.`)}${exig("1.2", "Rendement", `Rendement du treuil en levage d'au moins ${P.etaMin} %.`)}</div>`;
  const okT = (P, M) => M.T <= P.Tmax, okE = (P, M) => M.eta >= P.etaMin;
  const nomCas = { batterie: "la batterie : elle ne donne pas 12 V pendant la montée", poulie: "la poulie : elle frotte, alors que le modèle la suppose parfaite" };
  const tableauMes = (c, suppr) => {
    const L = c.E.mes || []; if (!L.length) return `<p class="discret be-vide">Aucun essai pour l'instant.</p>`;
    return `<div class="table-defil"><table class="be-tab"><thead><tr><th>Essai</th><th class="num">Charge</th><th class="num">Durée AB</th><th class="num">U</th><th class="num">I</th>${suppr ? "<th></th>" : ""}</tr></thead><tbody>${L.map((e, i) => `<tr${e.m === c.P.M ? ' class="be-fort"' : ""}><td>${i + 1}</td><td class="num">${e.m} kg</td><td class="num">${dec(e.t, 2)} s</td><td class="num">${dec(e.U, 2)} V</td><td class="num">${dec(e.I, 2)} A</td>${suppr ? `<td><button type="button" class="btn-lien" data-suppr="${i}" aria-label="Effacer l'essai ${i + 1}">effacer</button></td>` : ""}</tr>`).join("")}</tbody></table></div>`;
  };
  const listeCtl = (c) => {
    const M = mesures(c), P = c.P, autres = M.charges.filter((x) => x.m !== P.M);
    return [
      [M.M.length >= 3, `trois essais à ${P.M} kg`, `${Math.min(M.M.length, 3)} sur 3`],
      [autres.length >= 3 && autres.some((x) => x.m === CHARGES[0]), `un essai avec trois autres charges, dont ${CHARGES[0]} kg`, `${Math.min(autres.length, 3)} sur 3${autres.length >= 3 && !autres.some((x) => x.m === CHARGES[0]) ? `, il manque ${CHARGES[0]} kg` : ""}`],
      [M.M.length >= 3 && M.dT <= 4, "des durées qui se ressemblent : dispersion de 4 % au plus", M.M.length >= 2 ? dec(M.dT, 1) + " %" : "—"],
      [M.tous.length >= 6 && M.tous.every((e) => e.s), "tension et courant relevés une fois l'affichage stable", M.tous.length ? (M.tous.every((e) => e.s) ? "oui" : `à refaire : ${M.tous.filter((e) => !e.s).length}`) : "—"]
    ];
  };
  const ctlHTML = (c) => `<ul class="be-ctl">${listeCtl(c).map((x) => `<li class="${x[0] ? "ok" : ""}"><span>${x[1]}</span><b>${x[2]}</b></li>`).join("")}</ul>`;
  const compare = (c, s, titre) => {
    const M = mesures(c), P = c.P, x = simule(P, s);
    const l = [[`${lg("Tension ")}U`, M.U, x.U, "V", M.dU, "—"], [`${lg("Courant ")}I`, M.I, x.I, "A", M.dI, "—"], [`Durée${lg(` pour ${dec(P.H, 2)} m`)}`, M.T, x.T, "s", M.dT, `≤ ${P.Tmax} s`], [`${lg("Rendement")}<span class="be-crt">η</span>`, M.eta, x.eta, "%", M.dE, `≥ ${P.etaMin} %`]];
    return `<div class="table-defil"><table class="be-tab serre"><thead><tr><th>À ${P.M} kg</th><th class="num">Attendu</th><th class="num">Mesuré</th><th class="num">${titre || "Simulé"}</th><th class="num">Écart${lg(" mesure / simulation")}</th><th class="num">Disp${lg("ersion des essais")}<span class="be-crt">.</span></th></tr></thead><tbody>${l.map((r) => `<tr><td>${r[0]}</td><td class="num">${r[5]}</td><td class="num">${nb(r[1])} ${r[3]}</td><td class="num">${nb(r[2])} ${r[3]}</td><td class="num"><b>${dec(ecart(r[1], r[2]), 1)} %</b></td><td class="num">${dec(r[4], 1)} %</td></tr>`).join("")}</tbody></table></div>`;
  };
  const simDe = (c) => Object.assign({ m: 4, H: 1, U: 12, ep: 1, lance: 0 }, c.E.sim || {}), recDe = (c) => Object.assign({ U: 12, ep: 1, touche: 0 }, c.E.rec || {});
  // la performance sur laquelle le modèle se trompe vraiment, au-delà de la dispersion : 0 la durée, 1 le rendement, 2 aucune
  const depasse = (c) => { const M = mesures(c), x = simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }), t = ecart(M.T, x.T) - M.dT, e = ecart(M.eta, x.eta) - M.dE; return t <= 0 && e <= 0 ? 2 : t > e ? 0 : 1; };
  const avis = (e, d) => (e <= d ? "en dessous de la dispersion, donc tes essais ne mettent pas le modèle en défaut" : e < 2.6 ? "à peine plus que la dispersion : trois essais ne suffisent pas pour l'affirmer" : "bien plus que la dispersion : cet écart est réel");
  const recale = (c) => { const M = mesures(c), r = recDe(c), x = simule(c.P, { m: c.P.M, H: c.P.H, U: r.U, ep: r.ep }), eT = ecart(M.T, x.T), eE = ecart(M.eta, x.eta), l = Math.max(3, M.dT), l2 = Math.max(4, M.dE); return { x, eT, eE, ok: eT <= l && eE <= l2, l, l2 }; };

  const num = BE.num, choix = BE.choix;
  const ETAPES = [
    { id: "besoin", court: "Comprendre", titre: "Comprendre ce qu'il faut valider", comp: "A12 · repérer les performances attendues",
      intro: (c) => `<div class="be-duo"><div class="be-image">${hangar()}</div><div><p>Un club de va'a de Papara range ses pirogues en hauteur. Un treuil électrique les lève jusqu'à leur support : un moteur de 12 V, un réducteur, et un tambour qui enroule le câble.</p><p>Avant de l'installer, le club veut être sûr de deux performances. C'est toi qui fais les essais.</p></div></div>${exigences(c.P)}`,
      champs: () => [
        choix("vocab", 0.5, (c) => `Les ${c.P.Tmax} s de l'exigence 1.1, c'est une performance…`, ["attendue", "mesurée", "simulée"], 0,
          { aide: "Attendue : dans le cahier des charges. Mesurée : pendant un essai. Simulée : calculée par un modèle.", sol: () => "Elle vient du cahier des charges : c'est la performance <b>attendue</b>. Valider le treuil, c'est la comparer à la performance mesurée, puis à la performance simulée." }),
        choix("releves", 1, () => "Pendant un essai, que faut-il connaître pour conclure sur les deux exigences ?", ["la masse levée, la durée de la montée, la tension et le courant", "la durée de la montée seulement", "la masse levée et la température du moteur", "la tension et le courant seulement"], 0,
          { aide: `Le rendement compare la puissance utile ${f("P<sub>u</sub> = m·g·v")} à la puissance absorbée ${f("P<sub>a</sub> = U·I")}.`, sol: () => `La durée donne la vitesse, donc l'exigence 1.1. Pour le rendement, il faut la puissance utile ${f("P<sub>u</sub> = m·g·v")} et la puissance absorbée ${f("P<sub>a</sub> = U·I")} : la masse, la durée, la tension et le courant.` })
      ] },
    { id: "prevoir", court: "Prévoir", titre: "Prévoir avant de mesurer", comp: "E1 · prévoir l'ordre de grandeur d'une mesure",
      intro: (c) => `<p>Un ordre de grandeur calculé d'avance sert à deux choses : choisir le bon calibre, et repérer tout de suite une mesure absurde.</p><p class="be-rappel">Pirogue : ${c.P.M} kg · hauteur : ${dec(c.P.H, 2)} m · durée : ${c.P.Tmax} s au plus · g = 9,81 N/kg</p>`,
      champs: () => [
        num("vmin", 0.5, (c) => `À quelle vitesse la pirogue doit-elle monter pour tenir juste les ${c.P.Tmax} s ?`, "m/s", (c) => c.P.H / c.P.Tmax,
          { aide: `Vitesse = ${fr("hauteur", "durée")}`, sol: (c) => `${f("v")} = ${fr(dec(c.P.H, 2), c.P.Tmax)} = <b>${nb(c.P.H / c.P.Tmax)} m/s</b>` }),
        num("pmin", 1, () => "Quelle puissance utile faut-il à cette vitesse ?", "W", (c) => (c.P.M * g * c.P.H) / c.P.Tmax,
          { suite: (c, r) => c.P.M * g * r("vmin"), aide: `La puissance utile lève le poids : ${f("P<sub>u</sub> = m·g·v")}`, sol: (c) => `${f("P<sub>u</sub> = m·g·v")} = ${c.P.M} × 9,81 × ${nb(c.P.H / c.P.Tmax)} = <b>${nb((c.P.M * g * c.P.H) / c.P.Tmax)} W</b>` }),
        choix("calibre", 1, () => "Le rendement d'un treuil de ce genre est voisin de 50 %. Sous 12 V, quel calibre choisis-tu pour l'ampèremètre ?", ["10 A", "2 A", "200 mA", "100 A"], 0,
          { aide: `Puissance absorbée : ${f("P<sub>a</sub>")} = ${fr("P<sub>u</sub>", "0,50")}, puis ${f("I")} = ${fr("P<sub>a</sub>", "12")}. Prends le calibre juste au-dessus.`, sol: (c) => { const pu = (c.P.M * g * c.P.H) / c.P.Tmax; return `${f("P<sub>a</sub>")} ≈ ${fr(nb(pu), "0,50")} = ${nb(pu / 0.5)} W, donc ${f("I")} ≈ ${fr(nb(pu / 0.5), "12")} = ${nb(pu / 6)} A. Le calibre juste au-dessus est <b>10 A</b>. Avec 2 A, l'appareil est dépassé et son fusible fond ; avec 100 A, il n'affiche plus assez de chiffres.`; } })
      ] },
    { id: "protocole", court: "Préparer", titre: "Préparer les essais", comp: "E2 · proposer un protocole, essayer en sécurité",
      intro: () => `<p>On veut la puissance électrique reçue par le treuil. Place les deux appareils, puis mets le protocole dans l'ordre.</p>`,
      champs: () => [
        { id: "cable", pts: 1, q: () => "Touche un emplacement pour y mettre l'ampèremètre (A) ou le voltmètre (V), ou pour le vider.",
          html: (c, v) => `<div class="be-montage agr-non">${circuit(c.rep("cable") || {}, v)}</div>`,
          brancher: (el, c, api) => { const tour = (t) => { const r = Object.assign({}, c.rep("cable") || {}), k = t.dataset.trou; r[k] = { undefined: "A", "": "A", A: "V", V: "" }[r[k]]; api.repondre(r); const foc = document.activeElement === t; el.querySelector(".be-montage").innerHTML = circuit(r, false); if (foc) { const n = el.querySelector(`[data-trou="${k}"]`); if (n) n.focus(); } }; el.addEventListener("click", (e) => { const t = e.target.closest("[data-trou]"); if (t && !api.verrou()) tour(t); }); el.addEventListener("keydown", (e) => { const t = e.target.closest("[data-trou]"); if (t && !api.verrou() && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tour(t); } }); },
          rempli: (c) => { const r = c.rep("cable") || {}; return Object.values(r).filter(Boolean).length >= 1; },
          juger: (c) => { const r = c.rep("cable") || {}; return ((r.s === "A") + (r.p === "V")) / 2 * (r.k ? 0.5 : 1); },
          remarque: (c) => { const r = c.rep("cable") || {}; return r.p === "A" ? "Un ampèremètre aux bornes du treuil fait un court-circuit : son fusible fond." : r.s === "V" ? "Un voltmètre en série laisse passer très peu de courant : le treuil ne démarre pas." : r.k ? "Aux bornes de l'interrupteur, l'appareil ne dit rien de la puissance reçue par le treuil." : "Il manque un appareil : il faut le courant et la tension."; },
          aide: "Le courant se mesure en série, la tension se mesure aux bornes.", texte: (c) => { const r = c.rep("cable") || {}; return TROUS.filter((t) => r[t[0]]).map((t) => r[t[0]] + " " + t[3]).join(", ") || "rien"; },
          sol: (c, plein) => `L'<b>ampèremètre en série</b> : le même courant traverse l'appareil et le treuil. Le <b>voltmètre aux bornes du treuil</b> : il mesure la tension que le treuil reçoit vraiment.${plein ? "" : `<div class="be-montage fige">${circuit({ s: "A", p: "V" }, true)}</div>`}` },
        BE.ordre("ordre", 1, () => "Touche les actions dans l'ordre où tu les fais.", ["Dégager la zone sous la charge et tester l'arrêt d'urgence", "Accrocher la charge et tendre le câble", "Appuyer sur « Monter »", "Déclencher le chronomètre au passage du repère A", "Relever la tension et le courant, une fois l'affichage stable", "Arrêter le chronomètre au passage du repère B", "Redescendre la charge et recommencer deux fois"],
          { aide: "La sécurité d'abord. La tension et le courant se relèvent pendant la montée, entre les deux repères." }),
        choix("repere", 0.5, () => "Pourquoi le repère A est-il 10 cm au-dessus du départ ?", ["pour que la vitesse soit stable quand le chronomètre part", "pour avoir le temps de lire la règle", "pour que le moteur chauffe un peu", "pour que la charge soit plus légère"], 0,
          { aide: "Au départ, la charge est à l'arrêt : il lui faut un instant pour prendre sa vitesse.", sol: () => "Au départ, la charge accélère et le courant fait une pointe. En partant de A, on mesure une <b>vitesse stable</b> : c'est elle qu'on veut." })
      ] },
    { id: "mesurer", court: "Mesurer", titre: "Mesurer", comp: "E2 · conduire des essais", large: true,
      intro: (c) => `<p>Fais <b>trois essais avec ${c.P.M} kg</b>, puis un essai avec <b>trois autres charges</b>, dont la plus légère. À chaque montée : <b>Départ</b> quand la flèche passe devant A, <b>Relever U et I</b> une fois l'affichage stable, <b>Arrêt</b> quand elle passe devant B.</p>`,
      champs: () => [{ id: "essais", pts: 2.5, direct: true, q: () => "",
        html: (c, v) => `<div class="be-poste">${v ? "" : `<div class="be-place"></div>`}<div class="be-cote"><div class="be-ctls">${ctlHTML(c)}</div><div class="be-releves">${tableauMes(c, !v)}</div></div></div>`,
        brancher: (el, c, api) => {
          const maj = () => { el.querySelector(".be-ctls").innerHTML = ctlHTML(c); el.querySelector(".be-releves").innerHTML = tableauMes(c, true); };
          const z = el.querySelector(".be-place"); if (!z) return;
          banc(z, c.P, { m: c.P.M, surEssai: (e) => { c.E.mes = (c.E.mes || []).concat(e); api.garder(); maj(); const loin = Math.abs(e.k - 1) > 0.07; return !e.s ? "Essai noté, mais le courant n'était pas encore stable. Efface-le et recommence." : loin ? "Essai noté. Il s'écarte beaucoup : la flèche passait-elle bien devant A, puis devant B ?" : "Essai noté. Redescends la charge pour continuer."; } });
          el.addEventListener("click", (ev) => { const b = ev.target.closest("[data-suppr]"); if (!b) return; c.E.mes.splice(+b.dataset.suppr, 1); api.garder(); maj(); });
        },
        rempli: (c) => { const l = listeCtl(c); return l[0][0] && l[1][0]; }, manque: (c) => { const l = listeCtl(c); return !l[0][0] ? `Il te faut trois essais à ${c.P.M} kg pour connaître la dispersion.` : `Il te faut aussi un essai avec trois autres charges, dont ${CHARGES[0]} kg.`; },
        juger: (c) => { const l = listeCtl(c); return ((l[0][0] ? 1 : 0) + (l[1][0] ? 0.5 : 0) + (l[2][0] ? 0.5 : 0) + (l[3][0] ? 0.5 : 0)) / 2.5; },
        texte: (c) => (c.E.mes || []).map((e) => `${e.m} kg : ${dec(e.t, 2)} s, ${dec(e.U, 2)} V, ${dec(e.I, 2)} A`).join(" ; ") || "aucun essai",
        sol: (c) => { const M = mesures(c); return M.M.length ? `À ${c.P.M} kg : ${M.M.length} essais, dispersion de la durée ${dec(M.dT, 1)} %. ${M.dT > 4 ? "Des durées trop dispersées rendent la conclusion fragile : on refait l'essai qui s'écarte." : "Les essais se ressemblent : on peut travailler avec leur moyenne."}` : "Sans essai à la charge du cahier des charges, on ne peut rien valider."; } }] },
    { id: "exploiter", mes: true, court: "Exploiter", titre: "Exploiter les mesures", comp: "A11 · analyser des résultats d'essais",
      intro: (c) => { const M = mesures(c), P = c.P; return `<p>Tes ${["", "", "deux", "trois", "quatre", "cinq", "six"][M.M.length] || M.M.length} essais à ${P.M} kg. Le tableur a déjà fait la moyenne de U et de I ; le reste est pour toi.</p><div class="table-defil"><table class="be-tab serre"><thead><tr><th>À ${P.M} kg</th>${M.M.map((_, i) => `<th class="num">${lg("Essai ")}${i + 1}</th>`).join("")}<th class="num">Moyenne</th></tr></thead><tbody><tr><td>Durée${lg(" entre A et")}${`<span class="be-crt"> A</span>`}${lg(" ")}B</td>${M.M.map((e) => `<td class="num">${dec(e.t, 2)} s</td>`).join("")}<td class="num"><b>?</b></td></tr><tr><td>${lg("Tension ")}U</td>${M.M.map((e) => `<td class="num">${dec(e.U, 2)} V</td>`).join("")}<td class="num"><b>${dec(M.U, 2)} V</b></td></tr><tr><td>${lg("Courant ")}I</td>${M.M.map((e) => `<td class="num">${dec(e.I, 2)} A</td>`).join("")}<td class="num"><b>${dec(M.I, 2)} A</b></td></tr></tbody></table></div><p class="be-rappel">AB = ${dec(AB, 2)} m · g = 9,81 N/kg</p>`; },
      champs: () => [
        num("t", 0.5, () => "Durée moyenne entre A et B", "s", (c) => mesures(c).t, { aide: "Additionne tes durées, puis divise par le nombre d'essais.", sol: (c) => { const M = mesures(c); return `${f("t")} = ${fr(M.M.map((e) => dec(e.t, 2)).join(" + "), M.M.length)} = <b>${nb(M.t)} s</b>`; } }),
        num("v", 0.5, () => "Vitesse de montée", "m/s", (c) => mesures(c).v, { suite: (c, r) => AB / r("t"), aide: `${f("v")} = ${fr("AB", "t")}`, sol: (c) => `${f("v")} = ${fr(dec(AB, 2), nb(mesures(c).t))} = <b>${nb(mesures(c).v)} m/s</b>` }),
        num("T", 0.5, (c) => `Durée pour monter la pirogue de ${dec(c.P.H, 2)} m à cette vitesse`, "s", (c) => mesures(c).T, { suite: (c, r) => c.P.H / r("v"), aide: `Le banc ne monte que de 80 cm : à la même vitesse, durée = ${fr("hauteur", "vitesse")}.`, sol: (c) => `${f("T")} = ${fr(dec(c.P.H, 2), nb(mesures(c).v))} = <b>${nb(mesures(c).T)} s</b>, à comparer aux ${c.P.Tmax} s exigées.` }),
        num("Pu", 0.5, () => "Puissance utile", "W", (c) => mesures(c).Pu, { suite: (c, r) => c.P.M * g * r("v"), aide: f("P<sub>u</sub> = m·g·v"), sol: (c) => `${f("P<sub>u</sub> = m·g·v")} = ${c.P.M} × 9,81 × ${nb(mesures(c).v)} = <b>${nb(mesures(c).Pu)} W</b>` }),
        num("Pa", 0.5, () => "Puissance absorbée", "W", (c) => mesures(c).Pa, { aide: f("P<sub>a</sub> = U·I"), sol: (c) => { const M = mesures(c); return `${f("P<sub>a</sub> = U·I")} = ${dec(M.U, 2)} × ${dec(M.I, 2)} = <b>${nb(M.Pa)} W</b>`; } }),
        num("eta", 0.5, () => "Rendement du treuil", "%", (c) => mesures(c).eta, { abs: 1, suite: (c, r) => (100 * r("Pu")) / r("Pa"), aide: `${f("η")} = ${fr("P<sub>u</sub>", "P<sub>a</sub>")}, à donner en %`, sol: (c) => { const M = mesures(c); return `${f("η")} = ${fr(nb(M.Pu), nb(M.Pa))} = ${nb(M.eta / 100)}, soit <b>${nb(M.eta)} %</b>, à comparer aux ${c.P.etaMin} % exigés.`; } }),
        { id: "g-eta", pts: 0, montre: true, q: () => "", html: (c) => `<h3 class="be-h3">Et avec les autres charges ?</h3><p>Le même calcul, fait par le tableur pour chacune de tes charges. Passe sur un point pour lire sa valeur.</p>${graphEta(c.P, c).html}`, brancher: (el, c) => { const G = graphEta(c.P, c); BE.curseur(el.querySelector(".bg"), G.o, G.lire); } },
        choix("evol", 0.5, (c) => `Quand la charge passe de ${CHARGES[0]} kg à ${c.P.M} kg, le rendement…`, ["augmente", "diminue", "ne change pas"], 0, { fixe: true, aide: "Compare le premier point et celui de la charge du cahier des charges.", sol: (c) => { const M = mesures(c), a = M.charges.find((x) => x.m === CHARGES[0]); return `Il <b>augmente</b>${a ? ` : ${nb(a.eta)} % à ${CHARGES[0]} kg, ${nb(M.eta)} % à ${c.P.M} kg` : ""}.`; } }),
        choix("vide", 0.5, () => `Pourquoi le rendement est-il si faible avec ${CHARGES[0]} kg ?`, ["le moteur consomme déjà un courant à vide, même sans charge", "la charge descend un peu pendant la montée", "la batterie se décharge plus vite", "la vitesse est trop petite"], 0, { aide: "Regarde le courant de ton essai le plus léger : que resterait-il sans aucune charge ?", sol: () => "Même sans charge, le moteur consomme un <b>courant à vide</b> pour vaincre ses frottements. Avec une petite charge, ces pertes pèsent lourd devant la puissance utile." })
      ] },
    { id: "simuler", mes: true, court: "Simuler", titre: "Simuler et comparer", comp: "E7 · mettre en œuvre une simulation · A12 · quantifier les écarts",
      intro: () => `<p>Le fabricant fournit un modèle du treuil. Règle-le comme dans le cahier des charges, lance la simulation, puis lis la durée de levage sur la courbe : la charge est arrivée quand la courbe devient plate.</p>`,
      champs: () => [
        { id: "modele", pts: 0, montre: true, q: () => "", html: (c, v) => modeleHTML(c, v), brancher: (el, c, api) => brancherModele(el, c, api) },
        num("Tsim", 1, (c) => `Durée simulée pour lever ${c.P.M} kg de ${dec(c.P.H, 2)} m`, "s", (c) => simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }).T, { tol: 0.025, aide: "Vérifie d'abord la masse et la hauteur du modèle, puis déplace-toi sur la courbe jusqu'à l'arrivée.", sol: (c) => `Avec ${c.P.M} kg et ${dec(c.P.H, 2)} m, la courbe arrive en haut à <b>${nb(simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }).T)} s</b>.` }),
        num("ec", 0.5, (c) => `Écart relatif entre cette durée et ta durée mesurée (${nb(mesures(c).T)} s), la mesure servant de référence`, "%", (c) => ecart(mesures(c).T, simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }).T), { abs: 0.3, suite: (c, r) => ecart(Number(mesures(c).T.toPrecision(3)), r("Tsim")), aide: `écart = ${fr("| mesure − simulation |", "mesure")} × 100, toujours positif`, sol: (c) => { const M = mesures(c), x = simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }); return `écart = ${fr(`| ${nb(M.T)} − ${nb(x.T)} |`, nb(M.T))} × 100 = <b>${dec(ecart(M.T, x.T), 1)} %</b>`; } })
      ] },
    { id: "expliquer", mes: true, court: "Expliquer", titre: "Expliquer l'écart", comp: "E8 · valider un modèle · A13 · chercher la cause des écarts",
      intro: (c) => `<p>Voici les trois performances côte à côte, à ${c.P.M} kg : attendue, mesurée, simulée. Un écart ne compte que s'il dépasse la dispersion de tes essais : en dessous, tes essais ne mettent pas le modèle en défaut.</p>${compare(c, { m: c.P.M, H: c.P.H, U: 12, ep: 1 })}`,
      champs: () => [
        choix("depasse", 0.5, () => "Sur quelle performance le modèle se trompe-t-il vraiment, au-delà de la dispersion de tes essais ?", ["la durée", "le rendement", "aucune des deux"], (c) => depasse(c), { fixe: true, aide: "Compare les deux dernières colonnes, ligne par ligne : où l'écart est-il bien plus grand que la dispersion ?", sol: (c) => { const M = mesures(c), x = simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }), a = ecart(M.T, x.T), b = ecart(M.eta, x.eta); return `<b>Durée</b> : ${dec(a, 1)} % d'écart pour ${dec(M.dT, 1)} % de dispersion, ${avis(a, M.dT)}.<br><b>Rendement</b> : ${dec(b, 1)} % d'écart pour ${dec(M.dE, 1)} % de dispersion, ${avis(b, M.dE)}.`; } }),
        choix("cause", 1, () => "D'où vient cet écart ? Appuie-toi sur la tension et le courant du tableau.", [nomCas.batterie, nomCas.poulie, "le chronomètre : il avance toujours", "la pesanteur : le modèle ne la connaît pas"], (c) => (c.P.cas === "batterie" ? 0 : 1),
          { aide: "Quelle grandeur mesurée n'est pas celle du modèle : la tension, ou le courant ?", sol: (c) => { const M = mesures(c), x = simule(c.P, { m: c.P.M, H: c.P.H, U: 12, ep: 1 }); return c.P.cas === "batterie" ? `Le courant est celui du modèle, mais la tension mesurée n'est que de <b>${dec(M.U, 2)} V</b> au lieu de 12 V : la batterie baisse quand elle débite. Le moteur tourne donc moins vite et la montée dure plus longtemps.` : `La tension est bien celle du modèle, mais le courant mesuré est de <b>${dec(M.I, 2)} A</b> au lieu de ${dec(x.I, 2)} A : le moteur force plus que prévu. La poulie frotte ; il faut plus de puissance électrique pour la même puissance utile, donc le rendement baisse.`; } }),
        { id: "recaler", pts: 1, q: () => "Corrige l'hypothèse fausse du modèle, jusqu'à ce que la durée et le rendement simulés rejoignent tes mesures.",
          html: (c, v) => recalerHTML(c, v), brancher: (el, c, api) => brancherRecaler(el, c, api),
          rempli: (c) => !!recDe(c).touche, manque: () => "Déplace un des deux réglages.", juger: (c) => { const r = recale(c), q = recDe(c); return r.ok ? 1 : (c.P.cas === "batterie" ? q.U < 11.95 && q.ep > 0.97 : q.ep < 0.98 && q.U > 11.8) ? 0.5 : 0; },
          remarque: (c) => { const q = recDe(c); return c.P.cas === "batterie" && q.ep < 0.98 ? "La poulie n'est pas en cause : remets son rendement à 1,00." : c.P.cas === "poulie" && q.U < 11.8 ? "La tension mesurée est proche de 12 V : ce n'est pas elle qu'il faut changer." : "Continue de déplacer le bon réglage : les deux écarts doivent devenir petits en même temps."; },
          aide: "Change une seule hypothèse, celle que tu viens de trouver. Tu peux t'aider de la tension ou du courant mesuré.", texte: (c) => { const q = recDe(c), r = recale(c); return `U = ${dec(q.U, 2)} V, rendement de la poulie ${dec(q.ep, 2)} : écarts ${dec(r.eT, 1)} % et ${dec(r.eE, 1)} %`; },
          sol: (c) => { const M = mesures(c), P = c.P, q = bonReglage(c), m0 = CHARGES[0], l = M.charges.find((x) => x.m === m0), loin = l && ecart(l.T, simule(P, { m: m0, H: P.H, U: q.U, ep: q.ep }).T) > 3;
            return P.cas === "batterie" ? `En mettant dans le modèle la tension mesurée, <b>${dec(M.U, 1)} V</b>, la durée simulée rejoint la durée mesurée et le rendement ne bouge pas : le modèle recalé est validé à ${P.M} kg.${loin ? ` Mais regarde ton point à ${m0} kg : il n'est pas sur la courbe bleue. Avec une petite charge, la batterie débite moins et sa tension baisse moins. Un modèle recalé ne vaut qu'autour de la charge essayée.` : ""}` : `Avec un rendement de poulie d'environ <b>${dec(P.ep, 2)}</b>, le courant et le rendement simulés rejoignent les mesures : le modèle recalé est validé à ${P.M} kg. Vérifie sur le graphe s'il passe aussi par tes points aux autres charges.`; } }
      ] },
    { id: "conclure", mes: true, court: "Conclure", titre: "Conclure pour le club", comp: "C2 · rendre compte de résultats",
      intro: (c) => { const M = mesures(c); return `<p>Rédige ta conclusion en cinq à huit lignes. Cite chaque exigence avec ta mesure et son unité, donne ta décision, chiffre l'écart avec la simulation et sa cause, puis propose une amélioration.</p><p class="be-rappel">Durée : ${nb(M.T)} s mesurées, ${c.P.Tmax} s exigées · Rendement : ${nb(M.eta)} % mesurés, ${c.P.etaMin} % exigés</p>`; },
      champs: () => [{ id: "concl", pts: 3, k: "texte", q: () => "", lignes: 8,
        elements: (c) => { const M = mesures(c), P = c.P, x = simule(P, { m: P.M, H: P.H, U: 12, ep: 1 }), b = P.cas === "batterie"; return [
          { p: 0.75, t: `L'exigence de durée : ${nb(M.T)} s mesurées, comparées aux ${P.Tmax} s exigées, avec la décision (${okT(P, M) ? "respectée" : "non respectée"})` },
          { p: 0.75, t: `L'exigence de rendement : ${nb(M.eta)} % mesurés, comparés aux ${P.etaMin} % exigés, avec la décision (${okE(P, M) ? "respectée" : "non respectée"})` },
          { p: 0.75, t: b ? `L'écart avec la simulation, chiffré (${dec(ecart(M.T, x.T), 1)} % sur la durée), et sa cause : la batterie ne donne que ${dec(M.U, 1)} V pendant la montée` : `L'écart avec la simulation, chiffré (${dec(ecart(M.eta, x.eta), 1)} % sur le rendement), et sa cause : la poulie frotte` },
          { p: 0.75, t: b ? "Une amélioration liée à cette cause : batterie plus grosse ou mieux chargée, câbles plus gros et plus courts" : "Une amélioration liée à cette cause : poulie sur roulement, graissage, poulie plus grande" }]; },
        modele: (c) => { const M = mesures(c), P = c.P, x = simule(P, { m: P.M, H: P.H, U: 12, ep: 1 }), b = P.cas === "batterie", a = okT(P, M), e = okE(P, M); return `<p>À ${P.M} kg, le treuil lève la pirogue de ${dec(P.H, 2)} m en ${nb(M.T)} s, pour ${P.Tmax} s exigées : l'exigence 1.1 est ${a ? "<b>respectée</b>" : "<b>non respectée</b>"}. Son rendement mesuré est de ${nb(M.eta)} %, pour au moins ${P.etaMin} % exigés : l'exigence 1.2 est ${e ? "<b>respectée</b>" : "<b>non respectée</b>"}.</p><p>${b ? `La simulation donnait ${nb(x.T)} s, soit ${dec(ecart(M.T, x.T), 1)} % d'écart, plus que la dispersion des essais. La cause : pendant la montée, la batterie ne donne que ${dec(M.U, 1)} V et non 12 V.` : `La simulation donnait un rendement de ${nb(x.eta)} %, soit ${dec(ecart(M.eta, x.eta), 1)} % d'écart, plus que la dispersion des essais. La cause : la poulie de renvoi frotte, et le modèle la supposait parfaite.`} Une fois cette hypothèse corrigée, le modèle rejoint les mesures.</p><p>${a && e ? "Le treuil peut être installé." : "En l'état, le treuil ne répond pas au besoin du club."} ${b ? "Pour gagner en vitesse, on peut choisir une batterie plus grosse et des câbles plus courts et plus gros, qui font moins baisser la tension." : "Pour gagner en rendement, on peut monter la poulie sur roulement et la graisser."}</p>`; } }] }
  ];

  /* ---------- le modèle, à l'écran ---------- */
  const bloc = (nom, l, c) => `<div class="be-bloc${c ? " " + c : ""}"><b>${nom}</b>${l.map((x) => `<span>${x}</span>`).join("")}</div>`;
  const chaine = (P, s, r) => `<div class="be-chaine">${[bloc("Batterie", [`U = ${dec(s.U, 2)} V`], r && s.U !== 12 ? "chg" : ""), bloc("Moteur", [`R = ${dec(P.mot.R, 2)} Ω`, `k = ${dec(P.mot.k, 4)} V·s/rad`]), bloc("Réducteur", [`rapport ${fr("1", P.mot.n)}`, `η = ${dec(P.mot.er, 2)}`]), bloc("Tambour", [`rayon ${Math.round(P.r * 1000)} mm`]), bloc("Poulie", [`η = ${dec(s.ep, 2)}`], r && s.ep !== 1 ? "chg" : ""), bloc("Charge", [`${s.m} kg`, `${dec(s.H, 2)} m`])].join(`<i aria-hidden="true"></i>`)}</div>`;
  function modeleHTML(c, v) {
    const s = simDe(c), P = c.P;
    if (v === 1) return `<div class="be-modele">${chaine(P, s)}<div class="be-sortie">${s.lance ? sortieZ(c, s) : ""}</div></div>`;
    if (v) { const G = graphZ(P, { m: P.M, H: P.H, U: 12, ep: 1 }); return `<div class="be-modele">${chaine(P, { m: P.M, H: P.H, U: 12, ep: 1 })}${G.html}</div>`; }
    return `<div class="be-modele"><div class="be-chaine-z">${chaine(P, s)}</div>
      <div class="be-regl"><label>Masse levée <select data-s="m">${CHARGES.map((m) => `<option value="${m}"${m === s.m ? " selected" : ""}>${m} kg</option>`).join("")}</select></label>
      <label>Hauteur <select data-s="H">${[1.0, 1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.4, 2.6].map((h) => `<option value="${h}"${Math.abs(h - s.H) < 0.001 ? " selected" : ""}>${dec(h, 2)} m</option>`).join("")}</select></label>
      <button class="btn" type="button" data-lancer>Lancer la simulation</button></div>
      <div class="be-sortie">${s.lance ? sortieZ(c, s) : `<p class="discret be-vide">La courbe s'affichera ici.</p>`}</div></div>`;
  }
  const sortieZ = (c, s) => { const x = simule(c.P, s); return graphZ(c.P, s).html + `<p class="be-sorties">Simulé pour ${s.m} kg : <b>${dec(x.U, 1)} V</b> · <b>${dec(x.I, 2)} A</b> · <b>${nb(x.v)} m/s</b> · rendement <b>${dec(x.eta, 1)} %</b></p>`; };
  function brancherModele(el, c, api) {
    const maj = (lance) => { const s = simDe(c); el.querySelectorAll("[data-s]").forEach((i) => { s[i.dataset.s] = Number(i.value); }); s.lance = lance ? 1 : 0; c.E.sim = s; api.garder(); el.querySelector(".be-chaine-z").innerHTML = chaine(c.P, s); const z = el.querySelector(".be-sortie"); if (lance) { z.innerHTML = sortieZ(c, s); poserCurseur(s); } else z.innerHTML = `<p class="discret be-vide">Réglage changé : relance la simulation.</p>`; };
    const poserCurseur = (s) => { if (api.verrou() === 1) s = simDe(c); const G = graphZ(c.P, s), b = el.querySelector(".bg"); if (b) BE.curseur(b, G.o, G.lire); };
    if (!el.querySelector("[data-lancer]")) { const s = { m: c.P.M, H: c.P.H, U: 12, ep: 1 }; poserCurseur(s); return; }
    el.querySelectorAll("[data-s]").forEach((i) => (i.onchange = () => maj(false))); el.querySelector("[data-lancer]").onclick = () => maj(true); if (simDe(c).lance) poserCurseur(simDe(c));
  }
  const etatRec = (c) => { const r = recale(c); return `<p class="be-ecarts ${r.ok ? "ok" : ""}">À ${c.P.M} kg, écart avec tes mesures : durée <b>${dec(r.eT, 1)} %</b>, rendement <b>${dec(r.eE, 1)} %</b>${r.ok ? " : le modèle rejoint tes mesures." : ""}</p>`; };
  const bonReglage = (c) => ({ U: c.P.cas === "batterie" ? Math.round(mesures(c).U * 20) / 20 : 12, ep: c.P.cas === "poulie" ? c.P.ep : 1 }), regle = (q) => (q.U !== 12 || q.ep !== 1 ? q : null);
  function recalerHTML(c, v) {
    const q = v === 2 && !recale(c).ok ? bonReglage(c) : recDe(c), P = c.P;
    return `<div class="be-modele rec"><div class="be-chaine-z">${chaine(P, { m: P.M, H: P.H, U: q.U, ep: q.ep }, 1)}</div>${v ? "" : `<div class="be-curs"><label><span>Tension de la batterie <b data-o="U">${dec(q.U, 2)} V</b></span><input type="range" data-r="U" min="10" max="12.6" step="0.05" value="${q.U}"></label><label><span>Rendement de la poulie <b data-o="ep">${dec(q.ep, 2)}</b></span><input type="range" data-r="ep" min="0.6" max="1" step="0.01" value="${q.ep}"></label></div><div class="be-ecarts-z" aria-live="polite">${etatRec(c)}</div>`}<div class="be-sortie">${deuxPerfs(P, c, regle(q)).html}</div></div>`;
  }
  function brancherRecaler(el, c, api) {
    const z = el.querySelector(".be-sortie"), courbes = (q) => { const G = deuxPerfs(c.P, c, regle(q)); z.innerHTML = G.html; G.brancher(z); };
    el.querySelectorAll("[data-r]").forEach((i) => (i.oninput = () => { const q = recDe(c); q[i.dataset.r] = Number(i.value); q.touche = 1; c.E.rec = q; api.garder(); el.querySelector(`[data-o="${i.dataset.r}"]`).textContent = i.dataset.r === "U" ? dec(q.U, 2) + " V" : dec(q.ep, 2); el.querySelector(".be-chaine-z").innerHTML = chaine(c.P, { m: c.P.M, H: c.P.H, U: q.U, ep: q.ep }, 1); el.querySelector(".be-ecarts-z").innerHTML = etatRec(c); courbes(q); }));
    courbes(el.querySelector("[data-r]") || recale(c).ok || api.verrou() === 1 ? recDe(c) : bonReglage(c));
  }

  SIP.BANCS.treuil = {
    id: "treuil", module: "banc-treuil", titre: "Le treuil du hangar à va'a", notions: "Puissance, énergie, rendement, écarts", ds: "DS 05",
    accroche: "Un treuil lève les pirogues d'un club. Monte-t-il assez vite ? Gaspille-t-il trop d'énergie ?",
    image: hangar, tirer, etapes: ETAPES, banc, tableau: tableauMes, comparer: compare, courbe: (c) => graphPerf(c.P.cas === "batterie" ? "T" : "eta", c.P, c, { sim0: true, sim: recDe(c).touche ? regle(recDe(c)) : null }).html, exigences,
    fiches: { besoin: ["ana-ecarts", "Écarts attendu / mesuré / simulé"], prevoir: ["ener-puissance", "Puissance, énergie"], protocole: ["phy-mesure", "Mesure, incertitudes"], mesurer: ["phy-mesure", "Mesure, incertitudes"], exploiter: ["ener-rendement", "Rendement, pertes"], simuler: ["simu-modele", "Modèle multiphysique"], expliquer: ["ana-ecarts", "Écarts attendu / mesuré / simulé"], conclure: ["ana-ecarts", "Écarts attendu / mesuré / simulé"] },
    // pour les tests automatiques (outils/essais/banc-essai.py)
    test: { regime, reel, simule, mesures, ecart, depasse, recale, axeDuree, CHARGES, AB, TAU }
  };
})(window.SIP);
