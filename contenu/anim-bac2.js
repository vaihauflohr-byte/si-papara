/* =====================================================================
   SI Papara — « Comprendre en manipulant », deuxième partie (22 décembre 2026) : info-logique, phy-optique, phy-fluides, ana-comportement,
   les quatre fiches qui n'avaient pas d'animation. Format et outils : en-tête de contenu/anim-bac.js. Missions : contenu/missions-bac2.js.
   Couleurs : classes an-… et variables CSS. Seule exception : la couleur d'une lumière visible (phy-optique), qui est l'information elle-même.
   ===================================================================== */
window.SIP = window.SIP || {};
SIP.ANIMS_BAC = SIP.ANIMS_BAC || {};
(function (SIP) {
  const { nf, nf3, fr } = SIP.ANIM, N = SIP.ANIMS_BAC;
  const barre = (t) => `<span style="display:inline-block;border-top:1.5px solid currentColor;line-height:1.1;padding-top:1px">${t}</span>`;
  const p10 = (x) => { const e = Math.floor(Math.log10(Math.abs(Number(x.toPrecision(3))))); return `${nf(x / 10 ** e, 2)} × 10<sup>${e < 0 ? "−" + -e : e}</sup>`; };          // 9,81 × 10¹⁵

  /* =================================================================== Logique : une porte, sa table ; la pompe de la citerne */
  const MONT = {
    ET: { nom: "ET", sy: "&", e: ["a", "b"], S: "S", eq: "S = a·b", f: (a, b) => a & b, dit: "la sortie vaut 1 seulement si a = 1 <b>et</b> b = 1" },
    OU: { nom: "OU", sy: "≥1", e: ["a", "b"], S: "S", eq: "S = a + b", f: (a, b) => a | b, dit: "la sortie vaut 1 dès qu'une entrée vaut 1, et aussi si les deux valent 1" },
    OUX: { nom: "OU exclusif", sy: "=1", e: ["a", "b"], S: "S", eq: "S = a ⊕ b", f: (a, b) => a ^ b, dit: "la sortie vaut 1 si les deux entrées sont <b>différentes</b>" },
    NET: { nom: "NON-ET", sy: "&", inv: 1, e: ["a", "b"], S: "S", eq: `S = ${barre("a·b")}`, f: (a, b) => 1 - (a & b), dit: "c'est le ET retourné : la sortie vaut 0 seulement si les deux entrées valent 1" },
    NOU: { nom: "NON-OU", sy: "≥1", inv: 1, e: ["a", "b"], S: "S", eq: `S = ${barre("a + b")}`, f: (a, b) => 1 - (a | b), dit: "c'est le OU retourné : la sortie vaut 1 seulement si les deux entrées valent 0" },
    POMPE: { nom: "la pompe de la citerne", e: ["n", "r", "a"], S: "P", eq: "P = n·(r + a)", f: (n, r, a) => n & (r | a), dit: "il faut de l'eau (n), et une demande : le robinet (r) <b>ou</b> l'arrosage (a)" },
  };
  N["info-logique"] = {
    titre: "Portes logiques : remplis la table",
    consigne: "Choisis un montage, puis bascule les entrées (dans la figure ou avec les boutons). Un fil à 1 s'allume en vert, et chaque combinaison essayée remplit une colonne de la table de vérité.",
    monter(zone, A) {
      const { fig, pan } = A.cadre(zone);
      const svg = A.svg(fig, 400, 322, "Une porte logique, ses entrées, sa sortie, et sa table de vérité qui se remplit"), g = A.groupe(svg);
      let k = "ET", v = [0, 0, 0], vus = {};
      A.predire(pan, "un OU et un OU exclusif ont presque la même table. Sur quelle ligne sont-ils différents ?",
        "Quand <b>les deux entrées valent 1</b> : le OU donne 1, le OU exclusif donne 0. Le OU, c'est « au moins un » ; le OU exclusif, « un seul ».");
      A.choix(pan, { label: "Montage", options: Object.keys(MONT).map((c) => [c, MONT[c].nom]), value: k }, (c) => { k = c; vus = {}; dessin(); });
      const E = [0, 1, 2].map((i) => A.choix(pan, { label: `Entrée ${i + 1}${i === 2 ? " (la pompe seulement)" : ""}`, options: [[0, "0"], [1, "1"]], value: 0 }, (x) => { v[i] = x; dessin(); }));
      const blocs = [...pan.querySelectorAll(".an-choix")].slice(1), bascule = (i) => { const b = blocs[i].querySelectorAll("button"); b[v[i] ? 0 : 1].click(); };
      A.bouton(pan, "Vider la table", () => { vus = {}; dessin(); });
      const etat = A.el("p", { class: "an-etat", role: "status" }, pan), mes = A.mesures(pan);
      const fil = (pts, x) => A.chemin(g, "M" + pts.map((p) => p.join(" ")).join("L"), x ? "an-v an-good an-epais" : "an-ink");
      const porte = (x, y, w, h, sy, inv) => { A.rect(g, x, y, w, h, "an-block", 4); A.texte(g, x + w / 2, y + 24, sy, "an-lab", "middle"); if (inv) A.cercle(g, x + w + 5, y + h / 2, 5, "an-piv"); };
      const entree = (i, y, nom) => { const x = v[i], c = A.groupe(g); c.setAttribute("style", "cursor:pointer"); A.cercle(c, 58, y, 17, x ? "an-fill-good" : "an-piv"); const t = A.texte(c, 58, y + 6, x, "an-lab", "middle"); if (x) t.setAttribute("style", "fill:var(--paper)"); A.texte(c, 30, y + 5, nom, "an-lab", "end"); c.addEventListener("click", () => bascule(i)); };
      function dessin() {
        A.vider(g);
        const m = MONT[k], n = m.e.length, e = v.slice(0, n), S = m.f(...e); vus[e.join("")] = S;
        blocs.forEach((b, i) => { b.hidden = i >= n; if (i < n) b.querySelector(".an-c-nom").innerHTML = `Entrée ${i + 1} : <b>${m.e[i]}</b>${n === 3 ? [", de l'eau dans la citerne", ", robinet ouvert", ", arrosage programmé"][i] : ""}`; });
        if (n === 2) {
          fil([[75, 60], [150, 60]], v[0]); fil([[75, 118], [150, 118]], v[1]); fil([[m.inv ? 230 : 220, 89], [309, 89]], S);
          porte(150, 38, 70, 102, m.sy, m.inv); entree(0, 60, "a"); entree(1, 118, "b");
        } else {
          const o = v[1] | v[2]; fil([[75, 36], [226, 36]], v[0]); fil([[75, 92], [128, 92]], v[1]); fil([[75, 144], [128, 144]], v[2]); fil([[188, 118], [206, 118], [206, 92], [226, 92]], o); fil([[286, 64], [309, 64]], S);
          porte(128, 76, 60, 84, "≥1"); porte(226, 18, 60, 92, "&"); entree(0, 36, "n"); entree(1, 92, "r"); entree(2, 144, "a"); A.texte(g, 197, 176, "r + a", "an-cap", "middle");
        }
        const ys = n === 2 ? 89 : 64; A.cercle(g, 332, ys, 23, S ? "an-fill-good" : "an-piv"); const ts = A.texte(g, 332, ys + 6, S, "an-lab", "middle"); if (S) ts.setAttribute("style", "fill:var(--paper)");
        A.texte(g, 338, ys + 52, n === 2 ? (S ? "allumée" : "éteinte") : S ? "la pompe tourne" : "à l'arrêt", "an-cap", "middle"); A.texte(g, 374, ys + 5, m.S, "an-lab");
        if (S) for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; if (n === 2) A.trait(g, 332 + 28 * Math.cos(a), ys + 28 * Math.sin(a), 332 + 35 * Math.cos(a), ys + 35 * Math.sin(a), "an-v an-good"); }
        // la table de vérité, une colonne par combinaison
        const nc = 2 ** n, x0 = 60, w = 328 / nc, y0 = 198, h = n === 2 ? 30 : 26, L = [...m.e, m.S];
        L.forEach((t, j) => A.texte(g, 40, y0 + j * h + h / 2 + 5, t, "an-lab", "middle"));
        for (let c = 0; c < nc; c++) { const b = c.toString(2).padStart(n, "0"), ici = b === e.join("");
          if (ici) A.rect(g, x0 + c * w, y0, w, L.length * h, "an-block");
          L.forEach((_, j) => { A.rect(g, x0 + c * w, y0 + j * h, w, h, "an-thin"); const val = j < n ? b[j] : vus[b] == null ? "?" : vus[b]; const tt = A.texte(g, x0 + (c + 0.5) * w, y0 + j * h + h / 2 + 5, val, j < n ? "an-cap" : vus[b] ? "an-lab g" : "an-lab", "middle"); if (j === n) tt.setAttribute("data-role", "sortie"); }); }
        const faits = Object.keys(vus).length, un = Object.values(vus).filter((x) => x).length;
        etat.className = "an-etat " + (S ? "ok" : "alerte");
        etat.innerHTML = `${m.nom[0].toUpperCase() + m.nom.slice(1)} : ${m.dit}. Ici, ${m.e.map((x, i) => `${x} = ${v[i]}`).join(", ")}, donc <b>${m.S} = ${S}</b>.`;
        mes.set("eq", "Équation", m.eq); mes.set("S", `Sortie ${m.S}`, String(S), S ? "ok" : "nul"); mes.set("vu", "Combinaisons essayées", `${faits} sur ${nc}`, faits === nc ? "ok" : "");
        mes.set("un", `Combinaisons où ${m.S} = 1`, faits === nc ? String(un) : "remplis toute la table", faits === nc ? "fort" : "nul");
      }
      dessin();
    },
  };

  /* =================================================================== Optique : un photon suffit-il ? */
  const HC = 6.63e-34 * 3e8, EV = 1.6e-19;
  const MATIERES = [[1.12, "silicium"], [1.42, "arséniure de gallium"], [2.14, "césium"], [4.3, "zinc"]], METAL = (s) => s > 2;
  const CLES = [[400, 275], [440, 250], [490, 195], [520, 140], [565, 90], [585, 52], [615, 28], [660, 4], [800, 0]];
  const teinte = (l) => { if (l < 400) return "hsl(275 45% 55%)"; if (l > 800) return "hsl(355 38% 42%)"; const i = CLES.findIndex((c, j) => j && l <= c[0]), a = CLES[i - 1], b = CLES[i]; return `hsl(${Math.round(a[1] + ((b[1] - a[1]) * (l - a[0])) / (b[0] - a[0]))} 82% 48%)`; };
  N["phy-optique"] = {
    titre: "Un photon suffit-il ?",
    consigne: "Règle la couleur (la longueur d'onde) et la puissance de la lumière, puis change de matériau. À droite, l'énergie d'un photon est comparée au seuil : en dessous, aucun électron n'est libéré.",
    monter(zone, A) {
      const { fig, pan } = A.cadre(zone);
      const svg = A.svg(fig, 400, 300, "Des photons arrivent sur un matériau ; à droite, l'énergie de chacun est comparée au seuil du matériau"), fond = A.groupe(svg), g = A.groupe(svg);
      let l = 650, P = 3, s0 = 1.12;
      A.predire(pan, "une lumière infrarouge à 1 300 nm ne donne rien sur le silicium. Si on la rend dix fois plus puissante, un courant apparaît-il ?",
        "<b>Non.</b> Il arrive dix fois plus de photons, mais chacun garde la même énergie, trop faible. C'est la <b>longueur d'onde</b> qu'il faut raccourcir.");
      A.curseur(pan, { label: "Longueur d'onde λ", min: 200, max: 1400, step: 10, value: l, fmt: (x) => nf(x, 0) + " nm" }, (x) => { l = x; maj(); });
      A.curseur(pan, { label: "Puissance de la lumière P", min: 1, max: 10, step: 1, value: P, unit: "mW" }, (x) => { P = x; maj(); });
      A.choix(pan, { label: "Matériau éclairé", options: MATIERES.map(([s, n]) => [s, `${n} ${nf(s, 2)} eV`]), value: s0 }, (x) => { s0 = x; maj(); });
      const etat = A.el("p", { class: "an-etat", role: "status" }, pan), mes = A.mesures(pan);
      A.el("p", { class: "an-note", html: "h = 6,63 × 10<sup>−34</sup> J·s ; c = 3,00 × 10<sup>8</sup> m/s ; 1 eV = 1,60 × 10<sup>−19</sup> J. Chaque point qui monte dans le matériau est un électron libéré." }, pan);
      const EJ = () => HC / (l * 1e-9), E = () => EJ() / EV, passe = () => E() >= s0 - 5e-4, Y = (e) => 262 - e * 33;
      const hasard = Array.from({ length: 16 }, (_, i) => (i * 0.618034) % 1);
      function maj() {
        A.vider(fond); const e = E(), oui = passe(), nom = MATIERES.find((m) => m[0] === s0)[1], col = teinte(l);
        // la lampe, le matériau et son ampèremètre
        A.rect(fond, 12, 118, 44, 74, "an-block", 6); A.rect(fond, 56, 126, 8, 58, "an-box", 2); A.texte(fond, 34, 212, "lampe", "an-cap", "middle");
        A.rect(fond, 236, 62, 34, 196, "an-block", 3); A.texte(fond, 253, 278, nom, "an-cap", "middle"); A.chemin(fond, "M253 62V34H186", "an-ink"); A.cercle(fond, 168, 34, 17, "an-piv");
        const an = (oui ? 40 + P * 9 : 0) - 60; A.chemin(fond, `M168 40L${(168 + 14 * Math.sin((an * Math.PI) / 180)).toFixed(1)} ${(40 - 14 * Math.cos((an * Math.PI) / 180)).toFixed(1)}`, oui ? "an-v an-good" : "an-v an-force"); A.texte(fond, 142, 39, oui ? "un courant" : "aucun courant", oui ? "an-lab g s" : "an-lab c s", "end");
        // l'échelle des énergies
        A.trait(fond, 306, Y(0), 306, 40, "an-ink"); for (let i = 0; i <= 6; i++) { A.trait(fond, 301, Y(i), 306, Y(i), "an-ink"); A.texte(fond, 297, Y(i) + 4, i, "an-cap", "end"); } A.texte(fond, 330, 30, "énergie (eV)", "an-cap", "middle");
        const b = A.rect(fond, 318, Y(e), 26, e * 33, "an-thin"); b.setAttribute("style", `fill:${col};fill-opacity:.8`); A.trait(fond, 306, Y(0), 350, Y(0), "an-ink");
        A.trait(fond, 310, Y(s0), 352, Y(s0), "an-v an-force"); A.texte(fond, 356, Y(s0) + 4, "seuil", "an-lab c s"); A.texte(fond, 334, 279, `${nf(e, 2)} eV`, "an-lab s", "middle"); A.texte(fond, 334, 294, "un photon", "an-cap", "middle");
        etat.className = "an-etat " + (oui ? "ok" : "alerte");
        etat.innerHTML = oui ? `Chaque photon porte ${nf3(e)} eV, assez pour les ${nf(s0, 2)} eV du ${nom} : il libère <b>un</b> électron, et un seul. Le surplus, ${nf3(Math.max(0, e - s0))} eV, ${METAL(s0) ? "donne de la vitesse à l'électron arraché" : "part en chaleur"}.`
          : `Chaque photon ne porte que ${nf3(e)} eV : il en faut ${nf(s0, 2)}. Aucun électron n'est libéré, <b>même avec une lumière très puissante</b>.`;
        mes.set("dom", "Domaine", l < 400 ? "ultraviolet" : l > 800 ? "infrarouge" : "visible"); mes.set("EJ", `Énergie d'un photon E = ${fr("h·c", "λ")}`, p10(EJ()) + " J"); mes.set("E", `En électronvolts : ${fr("E", "1,60 × 10<sup>−19</sup>")}`, nf3(e) + " eV", oui ? "ok" : "alerte");
        mes.set("lm", `Longueur d'onde seuil ${fr("h·c", METAL(s0) ? "W<sub>0</sub>" : "E<sub>g</sub>")}`, nf(HC / (s0 * EV) * 1e9, 0) + " nm"); mes.set("N", `Photons par seconde N = ${fr("P", "E")}`, p10((P * 1e-3) / EJ())); mes.set("el", "Électrons libérés par seconde, au mieux", oui ? p10((P * 1e-3) / EJ()) : "aucun", oui ? "fort" : "alerte");
        image(0.62);
      }
      function image(t) {
        A.vider(g); const n = Math.max(2, Math.min(16, Math.round((P * l) / 420) + 1)), oui = passe(), col = teinte(l), pas = Math.max(3, Math.min(13, l / 75));
        for (let i = 0; i < n; i++) { const c = (t * 0.42 + i / n) % 1, y = 78 + 164 * hasard[i], x = 66 + c * 1.35 * 166;
          if (c < 0.74) { let d = `M${x.toFixed(1)} ${y.toFixed(1)}`; for (let j = 0; j < 4; j++) d += `q${(pas / 2).toFixed(1)} ${j % 2 ? 6 : -6} ${pas.toFixed(1)} 0`; if (x + 4 * pas < 238) { const o = A.chemin(g, d, "an-ink"); o.setAttribute("style", `stroke:${col};stroke-width:2.6`); } }
          else { const u = (c - 0.74) / 0.26; if (oui) { const ye = y - u * (y - 66); A.cercle(g, 253, ye, 5.5, "an-fill-accent"); A.trait(g, 250, ye, 256, ye, "an-box"); } else { const o = A.cercle(g, 240, y, 3 + 9 * u, "an-thin"); o.setAttribute("style", `opacity:${(1 - u).toFixed(2)}`); } } }
      }
      maj(); let t = 0.62; const stop = A.mouvementReduit() ? () => {} : A.boucle(zone, (dt) => { t += dt; image(t); });
      return { arreter: stop };
    },
  };

  /* =================================================================== Fluides : le Venturi et ses deux tubes */
  N["phy-fluides"] = {
    titre: "La conduite qui se resserre",
    consigne: "Règle le débit et le diamètre du passage étroit. L'eau y va plus vite, et la pression baisse : regarde le niveau dans les deux tubes. Trop étroit, le tube se met à aspirer de l'air.",
    monter(zone, A) {
      const { fig, pan } = A.cadre(zone);
      const svg = A.svg(fig, 400, 300, "Une conduite horizontale se resserre ; deux tubes verticaux montrent la pression avant et dans le passage étroit"), fond = A.groupe(svg), g = A.groupe(svg);
      const D = 40, YA = 214, k = 1.7, m1 = 62; let d = 24, Q = 0.6, h1 = 1.2;          // mm ; L/s ; m d'eau dans le premier tube. k : px par mm ; m1 : px par mètre d'eau
      A.predire(pan, "dans le passage étroit, l'eau est « serrée ». La pression y est-elle plus forte ou plus faible ?",
        "<b>Plus faible.</b> Pour garder le même débit, l'eau doit accélérer : c'est la pression, plus forte en amont, qui la pousse. Là où la vitesse monte, la pression descend.");
      A.curseur(pan, { label: "Débit Q", min: 0.2, max: 1.2, step: 0.05, value: Q, fmt: (x) => nf(x, 2) + " L/s" }, (x) => { Q = x; maj(); });
      A.curseur(pan, { label: "Diamètre du passage étroit d₂ (d₁ = 40 mm)", min: 12, max: 40, step: 1, value: d, unit: "mm" }, (x) => { d = x; maj(); });
      A.curseur(pan, { label: "Pression d'entrée p₁ : hauteur d'eau dans le tube 1", min: 0.4, max: 2, step: 0.1, value: h1, fmt: (x) => nf(x, 1) + " m" }, (x) => { h1 = x; maj(); });
      const etat = A.el("p", { class: "an-etat", role: "status" }, pan), mes = A.mesures(pan);
      A.el("p", { class: "an-note", html: "Eau : ρ = 1 000 kg/m³ ; g = 9,81 m/s² ; frottements négligés. Les pressions sont comptées en plus de celle de l'air." }, pan);
      const S = (x) => (Math.PI * (x / 1000) ** 2) / 4, vit = (x) => (Q * 1e-3) / S(x);
      const diam = (x) => (x < 126 ? D : x < 168 ? D + ((d - D) * (x - 126)) / 42 : x < 246 ? d : x < 312 ? d + ((D - d) * (x - 246)) / 66 : D);          // diamètre de la conduite à l'abscisse x
      const alea = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
      const grains = Array.from({ length: 78 }, (_, i) => ({ f: (i + alea(i)) / 78, u: alea(i + 100) * 1.7 - 0.85 }));          // f : part du trajet déjà faite, en temps
      let dernier = null, route = [0], duree = 1;
      function calc() { const v1 = vit(D), v2 = vit(d), dp = 500 * (v2 * v2 - v1 * v1), p1 = 9810 * h1; return { v1, v2, dp, p1, p2: p1 - dp, dh: dp / 9810, h2: h1 - dp / 9810 }; }
      function maj() {
        A.vider(fond); const c = (dernier = calc()), asp = c.h2 < 0, e1 = (D * k) / 2, e2 = (d * k) / 2;
        const eau = A.chemin(fond, `M8 ${YA - e1}H126L168 ${YA - e2}H246L312 ${YA - e1}H392V${YA + e1}H312L246 ${YA + e2}H168L126 ${YA + e1}H8Z`, "an-thin"); eau.setAttribute("style", "fill:var(--accent);fill-opacity:.16;stroke:none");
        [-1, 1].forEach((s) => { const y1 = YA + s * e1, y2 = YA + s * e2; if (s > 0) A.chemin(fond, `M8 ${y1}H126L168 ${y2}H246L312 ${y1}H392`, "an-ink"); else A.chemin(fond, `M8 ${y1}H62M78 ${y1}H126L168 ${y2}H199M215 ${y2}H246L312 ${y1}H392`, "an-ink"); });
        // les deux tubes : le niveau monte d'autant plus haut que la pression est forte
        [[70, h1, e1, "1"], [207, c.h2, e2, "2"]].forEach(([x, h, e, n]) => { A.chemin(fond, `M${x - 8} ${YA - e}V40M${x + 8} ${YA - e}V40`, "an-ink"); const y = YA - Math.max(0, h) * m1, bas = YA - e; if (y < bas) { const r = A.rect(fond, x - 7, y, 14, bas - y, "an-thin"); r.setAttribute("style", "fill:var(--accent);fill-opacity:.55;stroke:none"); A.trait(fond, x - 7, y, x + 7, y, "an-v an-accent"); } A.texte(fond, x, 30, `tube ${n}`, "an-cap", "middle"); });
        const y1 = YA - h1 * m1, y2 = YA - Math.max(0, c.h2) * m1; A.trait(fond, 82, y1, 262, y1, "an-dash"); if (!asp) A.trait(fond, 219, y2, 262, y2, "an-dash");
        if (!asp && y2 - y1 > 9) { A.fleche(fond, 252, (y1 + y2) / 2, 252, y1, "force", 2); A.fleche(fond, 252, (y1 + y2) / 2, 252, y2, "force", 2); } A.texte(fond, 268, (y1 + (asp ? YA - e2 : y2)) / 2 + 5, asp ? "il aspire de l'air" : `Δh = ${nf3(c.dh * 100)} cm`, "an-lab c s");
        A.texte(fond, 34, YA + e1 + 36, `v₁ = ${nf3(c.v1)} m/s`, "an-lab a s"); A.texte(fond, 207, YA + e1 + 36, `v₂ = ${nf3(c.v2)} m/s`, "an-lab a s", "middle");
        A.texte(fond, 356, YA + e1 + 14, "Ø 40", "an-cap", "middle"); A.texte(fond, 207, YA + e2 + 14, `Ø ${d}`, "an-cap h", "middle");
        etat.className = "an-etat " + (asp ? "alerte" : "ok");
        etat.innerHTML = asp ? `La pression du passage étroit descend <b>sous celle de l'air</b> : le tube 2 ne contient plus d'eau, il aspire de l'air. C'est le principe d'un carburateur ou d'une trompe à eau.`
          : d === D ? "Même diamètre partout : même vitesse, même pression, même niveau dans les deux tubes." : `Diamètre divisé par ${nf(D / d, 2)}, section divisée par ${nf3((D / d) ** 2)} : l'eau va <b>${nf3((D / d) ** 2)} fois plus vite</b>, et la pression baisse de ${nf(c.dp, 0)} Pa.`;
        mes.set("v1", `Vitesse à l'entrée v<sub>1</sub> = ${fr("Q", "S<sub>1</sub>")}`, nf3(c.v1) + " m/s"); mes.set("r", `Section divisée par (${fr("d<sub>1</sub>", "d<sub>2</sub>")})²`, nf3((D / d) ** 2)); mes.set("v2", "Vitesse dans le passage étroit v<sub>2</sub>", nf3(c.v2) + " m/s", "fort");
        mes.set("dp", "Baisse de pression ½·ρ·(v<sub>2</sub>² − v<sub>1</sub>²)", nf3(c.dp) + " Pa", "fort"); mes.set("p1", "Pression p<sub>1</sub> = ρ·g·h<sub>1</sub>", nf3(c.p1) + " Pa"); mes.set("p2", "Pression p<sub>2</sub>", nf3(c.p2) + " Pa", asp ? "alerte" : ""); mes.set("dh", `Écart des niveaux Δh = ${fr("p<sub>1</sub> − p<sub>2</sub>", "ρ·g")}`, nf3(c.dh * 100) + " cm");
        route = [0]; for (let x = 12; x <= 390; x += 2) route.push(route[route.length - 1] + 2 / (vit(diam(x)) * 62)); duree = route[route.length - 1];          // temps mis pour arriver à x
        image(0);
      }
      function image(dt) {
        A.vider(g); const asp = dernier.h2 < 0;
        grains.forEach((o) => { o.f = (o.f + dt / duree) % 1; const but = o.f * duree; let a = 0, b = route.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (route[m] <= but) a = m; else b = m; } const x = 10 + 2 * (a + (but - route[a]) / (route[b] - route[a])); A.cercle(g, x, YA + (o.u * diam(x) * k) / 2, 2.4, "an-fill-accent"); });
        if (asp) for (let i = 0; i < 5; i++) { const y = 52 + ((i * 34 + t * 90) % Math.max(20, YA - 52)); A.cercle(g, 207, y, 3.4, "an-piv"); }
      }
      let t = 0; maj(); const stop = A.mouvementReduit() ? () => {} : A.boucle(zone, (dt) => { t += dt; image(dt); });
      return { arreter: stop };
    },
  };

  /* =================================================================== Diagramme d'états : fais vivre le robot sumo */
  const BOITES = { ATTENTE: [62, 34, 96], "DÉCOMPTE": [66, 112, 104], RECHERCHE: [66, 204, 112], RECUL: [322, 112, 88], ATTAQUE: [322, 204, 96] }, ORDRE = ["ATTENTE", "DÉCOMPTE", "RECHERCHE", "ATTAQUE", "RECUL"];
  const FAIT = { ATTENTE: "moteurs arrêtés", "DÉCOMPTE": "la LED clignote", RECHERCHE: "il tourne sur place", ATTAQUE: "il avance à fond", RECUL: "il recule" };
  N["ana-comportement"] = {
    titre: "Fais vivre le robot sumo",
    consigne: "Envoie des événements au robot et fais passer le temps : l'état actif s'allume, le chronogramme se trace en bas. Un événement qui ne sort pas de l'état actif est ignoré, et chaque after repart de zéro à l'entrée dans l'état.",
    monter(zone, A) {
      const { fig, pan } = A.cadre(zone);
      const svg = A.svg(fig, 400, 352, "Le diagramme d'états du robot sumo, l'état actif en couleur, et en bas le chronogramme"), g = A.groupe(svg);
      let S, t, tE, sens, inv, hist, dern, msg, alerte, bat = 80, dist = 60, joue = false;
      const zero = () => { S = "ATTENTE"; t = 0; tE = 0; sens = 1; inv = 0; hist = [[S, 0]]; dern = ""; msg = "Le robot attend. Envoie l'événement « départ »."; alerte = false; };
      const entrer = (s, tr, m) => { S = s; tE = t; hist.push([s, t]); dern = tr; msg = m; alerte = false; };
      const at = () => `t = ${nf(t, 1)} s : `;
      // les transitions qui partent toutes seules : when(…) et after(…)
      function auto() {
        if (S === "RECHERCHE" && dist < 30) return entrer("ATTAQUE", "R>A", `${at()}l'adversaire est à moins de 30 cm, <b>when(d &lt; 30 cm)</b> devient vraie : ATTAQUE.`);
        if (S === "ATTAQUE" && dist > 40) return entrer("RECHERCHE", "A>R", `${at()}l'adversaire est à plus de 40 cm : retour en RECHERCHE.`);
        const e = t - tE + 1e-9;
        if (S === "DÉCOMPTE" && e >= 5) { entrer("RECHERCHE", "D>R", `${at()}<b>after(5 s)</b> : le décompte est fini, il cherche.`); return auto(); }
        if (S === "RECUL" && e >= 1) { entrer("RECHERCHE", "C>R", `${at()}<b>after(1 s)</b> : il a assez reculé, il cherche.`); return auto(); }
        if (S === "RECHERCHE" && e >= 3) { sens = -sens; inv++; entrer("RECHERCHE", "R>R", `${at()}<b>after(3 s) / inverser sens</b> : il quitte RECHERCHE et y revient, le compte repart de zéro.`); }
      }
      const passer = (dt) => { const n = Math.round(dt / 0.05); for (let i = 0; i < n; i++) { t = +(t + 0.05).toFixed(2); auto(); } dessin(); };
      const ignore = (q) => { msg = `« ${q} » est <b>ignoré</b> : aucune transition « ${q} » ne sort de ${S}.`; alerte = true; };
      function evt(q) {
        if (q === "départ") { if (S !== "ATTENTE") ignore(q); else if (bat > 20) entrer("DÉCOMPTE", "W>D", `${at()}« départ », et la garde est vraie (${bat} % &gt; 20 %) : DÉCOMPTE.`); else { msg = `« départ » arrive, mais la garde est <b>fausse</b> (${bat} % n'est pas &gt; 20 %) : l'événement est perdu.`; alerte = true; } }
        else if (q === "ligne") { if (S === "RECHERCHE" || S === "ATTAQUE") entrer("RECUL", S === "RECHERCHE" ? "R>C" : "A>C", `${at()}« ligne » depuis ${S} : il recule pour ne pas sortir.`); else ignore(q); }
        else if (q === "arrêt") { if (S === "ATTENTE") ignore(q); else entrer("ATTENTE", "X", `${at()}« arrêt » quitte l'état composite COMBAT, quel que soit le sous-état.`); }
        dessin();
      }
      A.predire(pan, "le robot est en RECUL. Il voit une deuxième fois la ligne blanche. Que fait-il ?",
        "<b>Rien de plus.</b> Aucune transition « ligne » ne sort de RECUL : l'événement est ignoré, et il n'est pas gardé pour plus tard. Après 1 s, il repart en RECHERCHE.");
      const ligneB = () => A.el("div", { style: "display:flex;flex-wrap:wrap;gap:8px" }, pan);
      A.el("span", { class: "an-c-nom", text: "Envoyer un événement" }, pan); const b1 = ligneB(); A.bouton(b1, "départ", () => evt("départ"), "btn"); A.bouton(b1, "ligne", () => evt("ligne"), "btn"); A.bouton(b1, "arrêt", () => evt("arrêt"), "btn sec");
      A.el("span", { class: "an-c-nom", text: "Faire passer le temps" }, pan); const b2 = ligneB(); A.bouton(b2, "+ 0,5 s", () => passer(0.5)); A.bouton(b2, "+ 1 s", () => passer(1)); const bj = A.bouton(b2, "▶ Laisser filer", () => { joue = !joue; bj.textContent = joue ? "Pause" : "▶ Laisser filer"; });
      A.curseur(pan, { label: "Distance d de l'adversaire", min: 10, max: 80, step: 5, value: dist, unit: "cm" }, (x) => { dist = x; if (S === "RECHERCHE" || S === "ATTAQUE") auto(); dessin(); });
      A.curseur(pan, { label: "Charge de la batterie", min: 0, max: 100, step: 5, value: bat, fmt: (x) => x + " %" }, (x) => { bat = x; dessin(); });
      const etat = A.el("p", { class: "an-etat", role: "status" }, pan), mes = A.mesures(pan);
      A.bouton(pan, "Recommencer à zéro", () => { zero(); dessin(); });
      const tr = (id, pts, t1, tx, ty, anc) => { const on = dern === id, n = pts.length; for (let i = 0; i < n - 2; i++) A.trait(g, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], on ? "an-v an-force" : "an-ink"); A.fleche(g, pts[n - 2][0], pts[n - 2][1], pts[n - 1][0], pts[n - 1][1], on ? "force" : "ink", on ? 3 : 1.6); A.texte(g, tx, ty, t1, on ? "an-lab c s h" : "an-cap h", anc || "start"); };
      function dessin() {
        A.vider(g);
        A.rect(g, 4, 78, 392, 166, "an-thin", 12); A.texte(g, 392, 93, "COMBAT", "an-cap", "end");
        tr("W>D", [[62, 50], [62, 95]], "départ [batterie > 20 %]", 70, 68); tr("X", [[222, 78], [222, 34], [112, 34]], "arrêt", 230, 54);
        tr("D>R", [[52, 128], [52, 187]], "after(5 s)", 60, 154);
        tr("R>A", [[122, 196], [272, 196]], "when(d < 30 cm)", 197, 190, "middle"); tr("A>R", [[274, 213], [124, 213]], "when(d > 40 cm)", 197, 227, "middle");
        tr("R>C", [[112, 187], [276, 126]], "ligne", 218, 164); tr("C>R", [[278, 108], [88, 187]], "after(1 s)", 166, 134, "middle"); tr("A>C", [[334, 187], [334, 130]], "ligne", 342, 162);
        { const on = dern === "R>R"; A.chemin(g, "M34 220V236H72V228", on ? "an-v an-force" : "an-ink"); A.fleche(g, 72, 236, 72, 222, on ? "force" : "ink", on ? 3 : 1.6); A.texte(g, 82, 239, "after(3 s) / inverser sens", on ? "an-lab c s h" : "an-cap h"); }
        ORDRE.forEach((n) => { const [x, y, w] = BOITES[n], ici = n === S, r = A.rect(g, x - w / 2, y - 16, w, 32, ici ? "an-fill-accent" : "an-box", 10); if (ici) r.setAttribute("stroke", "currentColor"); const tt = A.texte(g, x, y + 5, n, "an-lab s", "middle"); if (ici) tt.setAttribute("style", "fill:var(--accent-ink, var(--paper))"); });
        A.texte(g, 392, 22, FAIT[S] + (S === "RECHERCHE" ? (sens > 0 ? " ↻" : " ↺") : ""), "an-lab a s", "end");
        // le chronogramme : les 14 dernières secondes
        const t0 = Math.max(0, t - 14), x0 = 92, k = 21, X = (u) => x0 + (Math.max(u, t0) - t0) * k, Yc = (s) => 262 + ORDRE.indexOf(s) * 15;
        ORDRE.forEach((s) => { A.texte(g, x0 - 6, Yc(s) + 4, s, s === S ? "an-lab a s" : "an-cap", "end"); A.trait(g, x0, Yc(s), 392, Yc(s), "an-hatch"); });
        hist.forEach(([s, a], i) => { const f = i + 1 < hist.length ? hist[i + 1][1] : t; if (f < t0) return; A.trait(g, X(a), Yc(s), X(f), Yc(s), "an-v an-accent an-epais"); if (i && a >= t0) A.trait(g, X(a), Yc(hist[i - 1][0]), X(a), Yc(s), "an-v an-accent"); });
        A.trait(g, X(t), 255, X(t), 328, "an-dash"); for (let u = Math.ceil(t0 / 2) * 2; u <= t0 + 14; u += 2) { A.trait(g, X(u), 328, X(u), 332, "an-ink"); A.texte(g, X(u), 345, nf(u, 0), "an-cap", "middle"); } A.texte(g, 86, 345, "t (s)", "an-cap", "end");
        etat.className = "an-etat " + (alerte ? "alerte" : "ok"); etat.innerHTML = msg;
        const suite = S === "DÉCOMPTE" ? ["after(5 s)", tE + 5] : S === "RECHERCHE" ? ["after(3 s)", tE + 3] : S === "RECUL" ? ["after(1 s)", tE + 1] : null;
        mes.set("S", "État actif", S, "fort"); mes.set("t", "Temps écoulé", nf(t, 1) + " s"); mes.set("te", "Entré dans cet état à", nf(tE, 1) + " s"); mes.set("pr", "Prochain départ automatique", suite ? `${suite[0]} à ${nf(suite[1], 1)} s` : "aucun"); mes.set("inv", "Changements de sens", String(inv));
        mes.set("rc", "En combat depuis la fin du décompte", nf(combat(), 1) + " s");
      }
      function combat() { const i = hist.map((h) => h[0]).lastIndexOf("ATTENTE"), d = hist.slice(i + 1).find((h) => h[0] === "RECHERCHE"); return d && S !== "ATTENTE" ? t - d[1] : 0; }
      zero(); dessin(); let acc = 0;
      const stop = A.boucle(zone, (dt) => { if (!joue) return; acc += dt; if (acc >= 0.1) { const n = Math.floor(acc / 0.05) * 0.05; acc -= n; passer(n); } });
      return { arreter: stop };
    },
  };
})(window.SIP);
