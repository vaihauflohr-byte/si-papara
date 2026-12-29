/* =====================================================================
   SI Papara — les dessins des questions (SVG), partagés par les fichiers de contenu.
   Chaque fonction de SIP.dessin rend une chaîne « <svg>…</svg> » à placer au début d'un énoncé.
   Règles (voir LISEZMOI, « Les trois séries Planeur relues ») :
     - tout nombre donné dans l'énoncé se lit aussi sur le dessin ;
     - ce qu'il faut trouver s'écrit « ? » : un texte qui contient « ? » passe en rouge tout seul ;
     - deux valeurs ne se superposent jamais ; aucun texte ne sort du cadre (essai /tmp/serie/e2e_clarte_site.py).
   Dans un fichier de contenu, on appelle un dessin par SIP.des("nom", …) : si ce fichier-ci n'est pas chargé
   (vieille page gardée en mémoire), la question s'affiche sans dessin au lieu de planter.
   ===================================================================== */
(function () {
  // les couleurs des dessins : des variables de assets/style.css (--d-b…), plus claires en mode nuit ; à défaut, la couleur du jour
  const B = "var(--d-b, #1d3f7a)", R = "var(--d-r, #b42318)", V = "var(--d-v, #146c43)", O = "var(--d-o, #f08c00)", GRIS = "var(--d-g, #c9d6e8)", AM = "var(--d-a, #8a5a00)";
  const svg = (w, h, alt, max) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${max || Math.round(w * 1.2)}px;width:100%;display:block;margin:6px 0" role="img" aria-label="${String(alt).replace(/<[^>]+>/g, "").replace(/_/g, "").replace(/"/g, "&quot;")}">`;
  // texte ; un « ? » le met en rouge et en gras (c'est ce qu'on cherche)
  const ind = (s) => String(s).replace(/_([A-Za-z0-9Δéè]+[+−]?(?:\/[A-Za-z0-9]+)?)/g, '<tspan dy="3" font-size="75%">$1</tspan><tspan dy="-3">\u200b</tspan>');   // « R_A » : le A en indice ; « A_2/1 » : le 2/1 en indice ; « V_e+ » : le e+ en indice ; « J_éq »
  const t = (x, y, s, o = {}) => { const q = /\?/.test(String(s)) && !o.c; return `<text x="${x}" y="${y}" font-size="${o.t || 11}" fill="${q ? R : o.c || "currentColor"}" text-anchor="${o.a || "start"}"${o.g || q ? ' font-weight="700"' : ""}>${ind(s)}</text>`; };
  const l = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || "currentColor"}" stroke-width="${o.w || 1.5}"${o.d ? ` stroke-dasharray="${o.d}"` : ""}${o.o ? ` stroke-opacity="${o.o}"` : ""}/>`;
  const bo = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r === undefined ? 4 : o.r}" fill="${o.f || "none"}"${o.fo ? ` fill-opacity="${o.fo}"` : ""} stroke="${o.c || "currentColor"}" stroke-width="${o.w || 1.5}"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
  const rond = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || "none"}"${o.fo ? ` fill-opacity="${o.fo}"` : ""} stroke="${o.c || "currentColor"}" stroke-width="${o.w || 1.5}"/>`;
  const che = (d, o = {}) => `<path d="${d}" fill="${o.f || "none"}"${o.fo ? ` fill-opacity="${o.fo}"` : ""} stroke="${o.c || "currentColor"}" stroke-width="${o.w || 1.5}" stroke-linejoin="round"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
  // flèche de (x1, y1) vers (x2, y2)
  const fl = (x1, y1, x2, y2, o = {}) => { const a = Math.atan2(y2 - y1, x2 - x1), k = o.k || 8, p = (da) => `${(x2 - k * Math.cos(a + da)).toFixed(1)},${(y2 - k * Math.sin(a + da)).toFixed(1)}`; return l(x1, y1, +(x2 - k * 0.7 * Math.cos(a)).toFixed(1), +(y2 - k * 0.7 * Math.sin(a)).toFixed(1), o) + `<polygon points="${x2},${y2} ${p(0.42)} ${p(-0.42)}" fill="${o.c || "currentColor"}"/>`; };
  // cote : un trait fin entre deux butées
  const cote = (x1, y1, x2, y2, o = {}) => { const c = { c: o.c, w: 1 }; return l(x1, y1, x2, y2, c) + (Math.abs(x2 - x1) < 0.5 ? l(x1 - 4, y1, x1 + 4, y1, c) + l(x2 - 4, y2, x2 + 4, y2, c) : l(x1, y1 - 4, x1, y1 + 4, c) + l(x2, y2 - 4, x2, y2 + 4, c)); };
  // appareil de mesure : un rond, sa lettre, et ce qu'il affiche à côté
  const app = (x, y, lettre, o = {}) => rond(x, y, 11, { f: "var(--d-w, #fff)", w: 1.5 }) + `<text x="${x}" y="${y + 4}" font-size="11" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">${lettre}</text>`;
  const terre = (x, y) => l(x - 10, y, x + 10, y, { w: 2 }) + l(x - 6, y + 4, x + 6, y + 4, { w: 1.5 }) + l(x - 2.5, y + 8, x + 2.5, y + 8, { w: 1.5 });
  const horloge = (x, y, r) => rond(x, y, r, { f: "var(--d-w, #fff)", w: 1.8 }) + `<path d="M${x} ${y - r * 0.62} V${y} l${r * 0.42} ${r * 0.28}" fill="none" stroke="var(--d-i, #15202b)" stroke-width="1.8" stroke-linecap="round"/>`;
  const D = {};

  /* ---------- Seconde SI : le robot et ses composants ----------
     ici = le composant mis en couleur ; ordres = la flèche des ordres est nommée. Les noms des fonctions ne sont pas écrits : c'est la question. */
  D.robot = (o = {}) => { const C = { capteur: [14, 30, 92, ["capteur", "à ultrasons"]], carte: [150, 30, 92, ["carte", "micro:bit"]], ecran: [286, 30, 92, ["écran LCD"]], batterie: [14, 104, 74, ["batterie"]], pont: [116, 104, 74, ["pont en H"]], moteur: [218, 104, 74, ["moteur"]], reducteur: [320, 104, 74, ["réducteur"]] };
    const boite = (k) => { const [x, y, w, L] = C[k], ici = o.ici === k; return bo(x, y, w, 38, { f: ici ? O : GRIS, fo: ici ? 0.75 : 0.4, w: ici ? 2.6 : 1.5, c: ici ? "var(--d-i, #15202b)" : undefined }) + L.map((s, i) => `<text x="${x + w / 2}" y="${y + (L.length === 1 ? 24 : 16 + i * 14)}" font-size="12" font-weight="${ici ? 700 : 400}" fill="${ici ? "#15202b" : "currentColor"}" text-anchor="middle">${s}</text>`).join(""); };
    const roue = o.ici === "roue";
    return svg(470, 176, "Un robot roulant et ses composants : capteur à ultrasons, carte micro:bit et écran LCD reliés par des traits fins ; batterie, pont en H, moteur, réducteur et roue reliés par des traits épais." + (o.ici ? " Le composant de la question est en orange." : ""), 520) +
      fl(106, 49, 148, 49, { c: B, w: 1.3 }) + fl(242, 49, 284, 49, { c: B, w: 1.3 }) + fl(170, 68, 158, 102, { c: B, w: 1.3 }) + (o.ordres ? t(174, 90, "les ordres", { t: 11.5, c: B, g: 1 }) : "") +
      fl(88, 123, 114, 123, { c: O, w: 4, k: 10 }) + fl(190, 123, 216, 123, { c: O, w: 4, k: 10 }) + fl(292, 123, 318, 123, { c: O, w: 4, k: 10 }) + fl(394, 123, 416, 123, { c: O, w: 4, k: 10 }) +
      Object.keys(C).map(boite).join("") + rond(440, 123, 21, { f: roue ? O : GRIS, fo: roue ? 0.75 : 0.4, w: roue ? 2.6 : 1.5 }) + rond(440, 123, 4, { f: "currentColor" }) + t(440, 160, "roue", { t: 12, a: "middle", g: roue }) +
      l(14, 168, 34, 168, { c: B, w: 1.3 }) + t(38, 172, "une information", { t: 11 }) + l(150, 168, 170, 168, { c: O, w: 4 }) + t(174, 172, "de l'énergie", { t: 11 }) + `</svg>`; };

  /* ---------- Seconde SI : puissance, énergie, rendement ---------- */
  // Une pile (ou une batterie) alimente un appareil : U à côté de la pile, I sur le fil, la puissance dans l'appareil. o.secteur : une prise du secteur (~) à la place de la pile.
  D.pileAppareil = (o) => svg(350, 112, `Une source de tension alimente ${o.nom}. ${o.U}. ${o.I}. ${o.P}.`, 400) +
    (o.secteur ? che("M44 38 V22 H262 V34 M44 66 V90 H262 V78") + rond(44, 52, 14, { f: "var(--d-w, #fff)" }) + `<path d="M36 52 q4 -8 8 0 t8 0" fill="none" stroke="var(--d-i, #15202b)" stroke-width="1.6"/>` : che("M44 44 V22 H262 V34 M44 60 V90 H262 V78") + l(30, 44, 58, 44, { w: 1.5 }) + l(37, 60, 51, 60, { w: 4 }) + t(22, 41, "+", { t: 12, g: 1 })) + t(64, 57, o.U, { g: 1 }) +
    fl(132, 22, 160, 22, { c: B, w: 2 }) + t(146, 13, o.I, { a: "middle", c: /\?/.test(o.I) ? undefined : B, g: 1 }) +
    bo(214, 34, 96, 44, { f: GRIS, fo: 0.45 }) + t(262, 52, o.nom, { a: "middle" }) + t(262, 68, o.P, { a: "middle", g: 1 }) + `</svg>`;
  // Un appareil, une durée, une énergie : appareil × horloge = énergie.
  D.conso = (o) => svg(360, 96, `${o.nom} de ${o.P} qui fonctionne pendant ${o.t}. Énergie : ${o.E}.`, 410) +
    bo(10, 18, 100, 50, { f: GRIS, fo: 0.45 }) + t(60, 39, o.nom, { a: "middle" }) + t(60, 56, o.P, { a: "middle", g: 1 }) + t(128, 49, "×", { t: 16, a: "middle", g: 1 }) +
    horloge(172, 40, 20) + t(172, 78, "pendant " + o.t, { a: "middle", g: 1 }) + t(216, 49, "=", { t: 16, a: "middle", g: 1 }) + t(232, 39, "énergie", {}) + t(232, 56, o.E, { g: 1, t: 12.5 }) + (o.note ? t(180, 93, o.note, { t: 9.5, a: "middle" }) : "") + `</svg>`;
  // Une batterie alimente un appareil : combien de temps ?
  D.autonomie = (o) => svg(360, 92, `Une batterie de ${o.E} alimente ${o.nom} qui consomme ${o.P}. Durée : ${o.t}.`, 410) +
    bo(12, 24, 96, 44, { f: "var(--d-j, #fff3bf)", fo: 0.9 }) + bo(108, 38, 7, 16, { f: "currentColor", r: 1 }) + `<text x="60" y="42" font-size="11" fill="var(--d-i, #15202b)" text-anchor="middle">batterie</text><text x="60" y="58" font-size="11" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">${o.E}</text>` +
    fl(120, 46, 158, 46, { c: O, w: 4, k: 10 }) + bo(162, 24, 96, 44, { f: GRIS, fo: 0.45 }) + t(210, 42, o.nom, { a: "middle" }) + t(210, 58, o.P, { a: "middle", g: 1 }) + horloge(300, 40, 19) + t(300, 78, o.t, { a: "middle", g: 1, t: 12 }) + `</svg>`;
  // L'étiquette d'une batterie, telle qu'elle est imprimée.
  D.etiquetteBatterie = (o) => svg(330, 84, `Une batterie. Sur son étiquette : ${o.U}, ${o.Q}. Énergie stockée : ${o.E}.`, 380) +
    bo(12, 16, 150, 52, { f: "var(--d-j, #fff3bf)", fo: 0.9, w: 2 }) + bo(162, 32, 8, 20, { f: "currentColor", r: 1 }) + `<text x="87" y="38" font-size="13" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">${o.U}</text><text x="87" y="57" font-size="13" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">${o.Q}</text>` +
    t(87, 80, "l'étiquette de la batterie", { t: 9, a: "middle" }) + t(192, 40, "énergie stockée", {}) + t(192, 58, o.E, { g: 1, t: 12.5 }) + `</svg>`;
  // Le bilan d'un moteur : ce qu'il absorbe, ce qu'il rend d'utile, ce qu'il perd.
  D.rendement = (o) => svg(390, 124, `Un ${o.nom || "moteur"} : une puissance absorbée${o.Pa ? " (" + o.Pa + ")" : ""}, une puissance utile${o.Pu ? " (" + o.Pu + ")" : ""}.${o.eta ? " " + o.eta + "." : ""} Le reste est perdu en chaleur.`, 440) +
    fl(14, 46, 134, 46, { c: O, w: 9, k: 16 }) + t(70, 26, "absorbée", { a: "middle" }) + (o.Pa ? t(70, 70, o.Pa, { a: "middle", g: 1 }) : "") +
    bo(138, 20, 108, 52, { f: GRIS, fo: 0.45 }) + t(192, 42, o.nom || "moteur", { a: "middle" }) + (o.eta ? t(192, 58, o.eta, { a: "middle", g: 1 }) : "") +
    fl(250, 46, 372, 46, { c: V, w: 6, k: 14 }) + t(308, 26, "utile", { a: "middle" }) + (o.Pu ? t(308, 70, o.Pu, { a: "middle", g: 1 }) : "") +
    fl(192, 74, 192, 104, { c: R, w: 3, k: 10 }) + t(192, 119, o.pertes || "pertes (chaleur, frottements)", { a: "middle", t: 10 }) + `</svg>`;

  /* ---------- BTS : monophasé ---------- */
  // Un récepteur monophasé entre phase et neutre. o.U, o.I : textes ; o.charge : 1 ou 2 lignes dans le récepteur ;
  // o.app = { A, W, V } : ce qu'affichent les appareils ; o.C : un condensateur en parallèle et son texte ; o.sous : une ligne sous le récepteur.
  D.mono = (o) => { const a = o.app || {};
    return svg(390, o.sous ? 132 : 116, `Un récepteur monophasé alimenté entre phase et neutre. ${[o.U, o.I, a.W, a.A, a.V].filter(Boolean).join(". ")}. ${(o.charge || []).join(", ")}.${o.C ? " Un condensateur est branché en parallèle : " + o.C + "." : ""}`, 440) +
      che("M34 28 H314 V40 M314 82 V98 H34") + rond(34, 28, 3, { f: "currentColor" }) + rond(34, 98, 3, { f: "currentColor" }) + t(8, 32, "Ph", { t: 10 }) + t(8, 102, "N", { t: 10 }) +
      (a.V ? l(66, 28, 66, 98) + app(66, 63, "V") + t(82, 67, a.V, { g: 1 }) : fl(66, 60, 66, 33, { c: B, w: 1.3 }) + fl(66, 66, 66, 93, { c: B, w: 1.3 }) + t(74, 67, o.U, { g: 1, c: /\?/.test(o.U) ? undefined : B })) +
      (a.A ? app(160, 28, "A") + t(160, 12, a.A, { a: "middle", g: 1 }) : o.I ? fl(150, 28, 180, 28, { c: B, w: 2.2 }) + t(165, 17, o.I, { a: "middle", g: 1, c: /\?/.test(o.I) ? undefined : B }) : "") +
      (a.W ? app(226, 28, "W") + t(226, 12, a.W, { a: "middle", g: 1 }) : "") +
      (o.C ? che("M236 28 V56 M236 66 V98") + l(225, 56, 247, 56, { w: 2.2 }) + l(225, 66, 247, 66, { w: 2.2 }) + t(219, 65, o.C, { a: "end", g: 1 }) : "") +
      bo(264, 40, 100, 42, { f: GRIS, fo: 0.45 }) + (o.charge || []).map((x, i, T) => t(314, T.length === 1 ? 65 : 57 + i * 15, x, { a: "middle", g: i === 1 })).join("") + (o.sous ? t(314, 124, o.sous, { a: "middle", g: 1 }) : "") + `</svg>`; };
  // Le triangle des puissances : P à plat, Q debout, S en travers. Chaque côté porte son texte.
  D.triangle = (o) => svg(350, 150, `Le triangle des puissances. ${[o.P, o.Q, o.S, o.phi].filter(Boolean).join(". ")}.`, 400) +
    che("M40 118 H240 V34 Z", { f: GRIS, fo: 0.3, w: 1 }) + l(40, 118, 240, 118, { c: B, w: 3 }) + l(240, 118, 240, 34, { c: O, w: 3 }) + l(40, 118, 240, 34, { w: 3 }) + che("M82 118 A42 42 0 0 0 78.7 101.7", { w: 1.2 }) + che("M228 118 V106 H240", { w: 1 }) +
    t(92, 112, o.phi || "φ", { t: 11 }) + t(140, 138, o.P, { a: "middle", g: 1, c: /\?/.test(o.P) ? undefined : B }) + t(250, 80, o.Q, { g: 1, c: /\?/.test(o.Q) ? undefined : AM }) + t(132, 66, o.S, { a: "end", g: 1 }) + `</svg>`;
  // Relever le facteur de puissance : même P, l'angle se ferme, le condensateur fournit la différence de Q. Dessin à l'échelle (c1, c2 : cos φ avant et après).
  D.releve = (o) => { const t1 = Math.tan(Math.acos(o.c1)), t2 = Math.tan(Math.acos(o.c2)), b = Math.min(170, 100 / t1), x0 = 30, x1 = +(x0 + b).toFixed(1), y0 = 126, y1 = +(y0 - b * t1).toFixed(1), y2 = +(y0 - b * t2).toFixed(1);
    return svg(390, 172, `Relèvement du facteur de puissance. ${o.P}. Avant : cos φ = ${SIP.nb(o.c1)}. Après : cos φ = ${SIP.nb(o.c2)}. ${o.reseau}. La puissance réactive que doit fournir le condensateur est à calculer.`, 440) +
      l(x0, y0, x1, y0, { c: B, w: 3 }) + l(x0, y0, x1, y1, { w: 1.6, d: "5 4" }) + l(x0, y0, x1, y2, { w: 2.4 }) + l(x1, y0, x1, y2, { c: O, w: 3 }) + l(x1, y2, x1, y1, { c: R, w: 4 }) +
      t((x0 + x1) / 2, y0 + 15, o.P, { a: "middle", g: 1, c: B }) + t(x1 + 9, (y1 + y2) / 2 + 4, "Q_C = ? (le condensateur)", {}) + t(x1 + 9, (y0 + y2) / 2 + 4, "Q après", { c: AM }) +
      l(30, 152, 56, 152, { w: 1.6, d: "5 4" }) + t(62, 156, "avant : cos φ = " + SIP.nb(o.c1), { g: 1 }) + l(30, 166, 56, 166, { w: 2.4 }) + t(62, 170, "après : cos φ = " + SIP.nb(o.c2), { g: 1 }) + t(382, 156, "réseau :", { a: "end", t: 10 }) + t(382, 170, o.reseau, { a: "end", g: 1 }) + `</svg>`; };

  /* ---------- BTS : schémas de liaison à la terre ----------
     o.type : "TT", "TN", "TN-C" ou "IT". o.U0, o.RA, o.RB, o.Id, o.Uc, o.ddr : textes (absents = non dessinés). o.defaut : l'éclair du défaut et le sens du courant. */
  D.slt = (o) => { const ty = o.type, tn = /^TN/.test(ty), it = ty === "IT", c = ty === "TN-C";
    const boucle = o.defaut && !it;
    return svg(430, 214, `Schéma ${ty}${o.defaut ? ", avec un défaut entre une phase et la masse du récepteur" : ""}. ${[o.U0, o.RA, o.RB, o.ddr, o.Id, o.Uc].filter(Boolean).join(". ")}.`, 480) +
      t(8, 14, "schéma " + ty, { g: 1, t: 12 }) +
      che("M92 30 a5 5 0 0 1 0 10 a5 5 0 0 1 0 10 a5 5 0 0 1 0 10", { w: 2 }) + (o.U0 ? t(82, 49, o.U0, { a: "end", g: 1 }) : "") +
      l(92, 30, 356, 30) + t(362, 34, "L", { t: 10.5, g: 1 }) + l(92, 60, 356, 60, { c: c ? V : B, w: c ? 2 : 1.5 }) + t(362, 64, c ? "PEN" : "N", { t: 10.5, g: 1, c: c ? V : B }) + rond(92, 60, 3, { f: "currentColor" }) +
      // le neutre : à la terre (TT, TN) ou isolé, surveillé par le CPI (IT)
      (it ? l(92, 60, 92, 112) + bo(72, 112, 40, 22, { f: "var(--d-w, #fff)" }) + `<text x="92" y="127" font-size="10.5" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">CPI</text>` + l(92, 134, 92, 184) + t(118, 121, "neutre isolé,", { t: 9.5 }) + t(118, 133, "surveillé par le CPI", { t: 9.5 })
          : l(92, 60, 92, 118) + bo(84, 118, 16, 30, { f: "var(--d-w, #fff)", r: 1 }) + l(92, 148, 92, 184) + (o.RB ? t(106, 137, o.RB, { g: 1 }) : "")) + terre(92, 184) +
      // le récepteur (à droite) dans sa masse métallique ; le défaut va du récepteur à la masse
      l(304, 30, 304, 110) + l(330, 60, 330, 110, { c: c ? V : B }) + bo(258, 98, 92, 56, { w: 3, r: 6 }) + bo(290, 110, 52, 34, { f: GRIS, fo: 0.45, w: 1 }) + t(316, 131, "récepteur", { a: "middle", t: 9.5 }) + t(356, 150, "masse", { t: 9.5 }) +
      (o.defaut ? che("M290 118 l-12 6 l8 3 l-16 8 l-10 3", { c: R, w: 2.4 }) + t(252, 122, "défaut", { a: "end", c: R, g: 1, t: 10.5 }) : "") +
      // la masse : reliée à la terre (TT, IT) ou au conducteur de protection (TN)
      (tn ? (c ? che("M274 60 V98", { c: V, w: 2, d: "6 3" }) + rond(274, 60, 3, { f: V, c: V }) : che("M92 60 V82 H274 V98", { c: V, w: 2, d: "6 3" }) + t(176, 77, "PE", { t: 10.5, g: 1, c: V, a: "middle" }))
          : l(304, 154, 304, 160) + bo(296, 160, 16, 20, { f: "var(--d-w, #fff)", r: 1 }) + l(304, 180, 304, 184) + terre(304, 184) + (o.RA ? t(318, 174, o.RA, { g: 1 }) : "")) +
      (o.ddr ? bo(150, 22, 44, 46, { f: "var(--d-w, #fff)" }) + `<text x="172" y="49" font-size="10.5" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">DDR</text>` + t(172, 82, o.ddr, { a: "middle", g: 1 }) : "") +
      // le chemin du courant de défaut
      (boucle ? fl(216, 30, 244, 30, { c: R, w: 2.4 }) + (o.Id ? t(230, 20, o.Id, { a: "middle", g: 1, c: /\?/.test(o.Id) ? undefined : R }) : "") +
        (tn ? (c ? fl(232, 60, 204, 60, { c: R, w: 2.4 }) : fl(232, 82, 204, 82, { c: R, w: 2.4 })) : che("M304 196 V204 H92 V196", { c: R, w: 1.6, d: "5 4" }) + fl(212, 204, 184, 204, { c: R, w: 2.4 }) + t(198, 199, "retour par la terre", { a: "middle", t: 9.5, c: R })) : "") +
      (o.Uc ? fl(244, 156, 244, 192, { c: B, w: 1.3 }) + t(238, 178, o.Uc, { a: "end", g: 1 }) : "") + `</svg>`; };

  /* ---------- BTS : triphasé ----------
     o.U, o.V, o.I : textes ; o.N : le neutre est dessiné ; o.I3 : les trois courants mesurés ; o.W : [P1, P2] (deux wattmètres) ;
     o.charge = { type: "boite" | "moteur" | "etoile" | "triangle", L: lignes de texte, R, J } ; o.bornes : U, V, W écrits à l'arrivée sur le moteur. */
  D.tri = (o) => { const ch = o.charge || { type: "rien" }, Y = [26, 54, 82], N = o.N || o.V, fin = ch.type === "moteur" ? [301, 289, 301] : ch.type === "boite" ? [286, 286, 286] : ch.type === "rien" ? [300, 300, 300] : [270, 270, 270];
    const h = Math.max(N ? 122 : 102, ch.type === "moteur" && (ch.L || []).length ? 110 + ch.L.length * 14 : 0);
    return svg(410, h, `Un réseau triphasé (L1, L2, L3${N ? " et le neutre" : ""}) alimente ${ch.type === "moteur" ? "un moteur" : ch.type === "etoile" ? "trois résistances couplées en étoile" : ch.type === "triangle" ? "un récepteur couplé en triangle" : ch.type === "rien" ? "une installation" : "un récepteur triphasé"}. ${[o.U, o.V, o.I].concat(o.I3 || [], o.W || [], ch.L || [], [ch.R, ch.J]).filter(Boolean).join(". ")}.`, 470) +
      Y.map((y, i) => l(36, y, fin[i], y) + t(8, y + 4, "L" + (i + 1), { t: 10.5, g: 1 })).join("") + (N ? l(36, 108, 250, 108, { c: B }) + t(8, 112, "N", { t: 10.5, g: 1, c: B }) : "") +
      (o.U ? fl(64, 37, 64, 29, { c: B, w: 1.3, k: 6 }) + fl(64, 43, 64, 51, { c: B, w: 1.3, k: 6 }) + t(72, 44, o.U, { g: 1, c: /\?/.test(o.U) ? undefined : B }) : "") +
      (o.V ? fl(64, 92, 64, 85, { c: B, w: 1.3, k: 6 }) + fl(64, 98, 64, 105, { c: B, w: 1.3, k: 6 }) + t(72, 99, o.V, { g: 1, c: /\?/.test(o.V) ? undefined : B }) : "") +
      (o.I ? fl(186, 26, 214, 26, { c: B, w: 2.2 }) + t(200, 15, o.I, { a: "middle", g: 1, c: /\?/.test(o.I) ? undefined : B }) : "") +
      (o.I3 ? o.I3.map((x, i) => fl(170, Y[i], 196, Y[i], { c: B, w: 2.2 }) + t(204, Y[i] - 6, x, { g: 1 })).join("") : "") +
      (o.W ? o.W.map((x, i) => app(160, Y[i], "W") + t(176, Y[i] - 7, x, { g: 1 })).join("") : "") +
      (ch.type === "rien" ? "" : ch.type === "boite" ? bo(286, 12, 114, 84, { f: GRIS, fo: 0.45 }) + (ch.L || []).map((x, i, T) => t(343, 58 - (T.length - 1) * 8 + i * 16, x, { a: "middle", g: i > 0 })).join("")
        : ch.type === "moteur" ? rond(336, 54, 37, { f: GRIS, fo: 0.45 }) + t(336, 52, "M", { a: "middle", g: 1, t: 15 }) + t(336, 68, "3 ~", { a: "middle", t: 11 }) + (o.bornes ? ["U", "V", "W"].map((x, i) => t(fin[i] - 6, Y[i] - 5, x, { a: "end", t: 10.5, g: 1 })).join("") : "") + (ch.L || []).map((x, i) => t(336, 108 + i * 14, x, { a: "middle", g: 1 })).join("")
        : ch.type === "etoile" ? Y.map((y) => bo(270, y - 7, 48, 14, { f: "var(--d-w, #fff)", r: 1 }) + l(318, y, 350, y)).join("") + l(350, 26, 350, 82) + rond(350, 54, 3, { f: "currentColor" }) + t(294, 12, ch.R, { a: "middle", g: 1 }) + t(310, 99, "couplage étoile", { a: "middle", t: 9.5 })
        : rond(270, 26, 3, { f: "currentColor" }) + rond(270, 54, 3, { f: "currentColor" }) + rond(270, 82, 3, { f: "currentColor" }) + l(270, 26, 270, 82) + bo(263, 31, 14, 18, { f: "var(--d-w, #fff)", r: 1 }) + bo(263, 59, 14, 18, { f: "var(--d-w, #fff)", r: 1 }) + che("M270 26 H326 V82 H270") + bo(319, 43, 14, 22, { f: "var(--d-w, #fff)", r: 1 }) + (ch.J ? fl(344, 40, 344, 68, { c: B, w: 2 }) + t(352, 58, ch.J, { g: 1 }) : "") + t(300, 98, "couplage triangle", { a: "middle", t: 9.5 })) + `</svg>`; };
  // La plaque signalétique d'un moteur : des cases [étiquette, valeur], trois par ligne.
  D.plaque = (o) => { const C = o.cases, lignes = Math.ceil(C.length / 3), h = 34 + lignes * 36 + 8;
    return svg(366, h, `Plaque signalétique : ${C.map((x) => x[0] + " " + x[1]).join(" ; ")}.`, 420) + bo(3, 3, 360, h - 6, { f: "var(--d-q, #e8ecef)", fo: 0.9, w: 2, r: 8 }) + [[13, 13], [353, 13], [13, h - 13], [353, h - 13]].map((p) => rond(p[0], p[1], 3.2, { w: 1, f: "var(--d-w, #fff)" })).join("") +
      `<text x="183" y="24" font-size="11.5" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle" letter-spacing=".6">${o.titre || "MOTEUR ASYNCHRONE TRIPHASÉ"}</text>` +
      C.map((x, i) => { const cx = 14 + (i % 3) * 114, cy = 34 + Math.floor(i / 3) * 36; return `<rect x="${cx}" y="${cy}" width="110" height="32" rx="2" fill="var(--d-w, #fff)" stroke="var(--d-i, #15202b)" stroke-width="1"/><text x="${cx + 5}" y="${cy + 11}" font-size="8.5" fill="var(--d-i, #15202b)">${x[0]}</text><text x="${cx + 55}" y="${cy + 26}" font-size="${Math.min(12.5, 104 / (String(x[1]).replace(/<[^>]*>/g, "").length * 0.58)).toFixed(1).replace(/\.0$/, "")}" font-weight="700" fill="${/\?/.test(x[1]) ? R : "var(--d-i, #15202b)"}" text-anchor="middle">${x[1]}</text>`; }).join("") + `</svg>`; };
  // Le stator vu de face : ses pôles nord et sud, alternés. On compte les paires.
  D.stator = (o) => { const n = o.poles, cx = 66, cy = 64, P = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    return svg(360, 128, `Le stator d'un moteur asynchrone vu de face : ${n} pôles, nord et sud alternés. ${o.f}.`, 410) + rond(cx, cy, 54, { w: 2 }) +
      Array.from({ length: n }, (_, i) => { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2 + 0.06, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2 - 0.06, am = (a0 + a1) / 2, nord = i % 2 === 0;
        return `<path d="M${P(50, a0)} A50 50 0 0 1 ${P(50, a1)} L${P(28, a1)} A28 28 0 0 0 ${P(28, a0)} Z" fill="${nord ? R : B}" fill-opacity=".8" stroke="none"/><text x="${(cx + 39 * Math.cos(am)).toFixed(1)}" y="${(cy + 39 * Math.sin(am) + 4).toFixed(1)}" font-size="${n > 6 ? 10 : 11.5}" font-weight="700" fill="var(--d-w, #fff)" text-anchor="middle">${nord ? "N" : "S"}</text>`; }).join("") + rond(cx, cy, 22, { f: GRIS, fo: 0.6 }) + t(cx, cy + 4, "rotor", { a: "middle", t: 9.5 }) +
      t(140, 44, "stator : " + n + " pôles", { g: 1, t: 12 }) + t(140, 61, "(nord et sud alternés)", { t: 10 }) + t(140, 84, "alimentation : " + o.f, { g: 1, t: 12 }) + t(140, 106, o.ns || "", { t: 12 }) + `</svg>`; };
  // Le champ tournant et le rotor : deux vitesses.
  D.tournant = (o) => svg(390, 128, `Un moteur asynchrone vu de face : le champ tournant du stator${o.ns ? ", " + o.ns : ""}, et le rotor${o.n ? ", " + o.n : ""}.${o.g ? " " + o.g + "." : ""}`, 440) +
    che("M66 12 A52 52 0 1 1 20.9 38", { c: B, w: 3, d: "7 4" }) + `<polygon points="20.9,38 22,52 32,42" fill="${B}" transform="rotate(-18 20.9 38)"/>` +
    rond(66, 64, 30, { f: O, fo: 0.35, w: 2 }) + che("M66 44 A20 20 0 1 1 48.7 54", { c: AM, w: 2.4 }) + `<polygon points="48.7,54 50,64 57,56" fill="${AM}" transform="rotate(-18 48.7 54)"/>` +
    l(140, 36, 166, 36, { c: B, w: 3, d: "7 4" }) + t(172, 34, "champ tournant du stator", {}) + (o.ns ? t(172, 50, o.ns, { g: 1, t: 12 }) : "") +
    bo(140, 68, 26, 12, { f: O, fo: 0.35 }) + t(172, 76, "rotor", {}) + (o.n ? t(172, 92, o.n, { g: 1, t: 12 }) : "") + (o.g ? t(140, 116, o.g, { g: 1, t: 12 }) : "") + `</svg>`;
  // L'arbre des puissances du moteur asynchrone : ce qui entre, ce qui passe au rotor, ce qui sort, et les pertes en chemin.
  D.bilanMAS = (o) => svg(400, 140, `Le bilan des puissances d'un moteur asynchrone. ${[o.Pa, o.Ptr, o.g, o.pjr, o.Pu].filter(Boolean).join(". ")}.`, 450) +
    fl(10, 40, 392, 40, { c: O, w: 7, k: 15 }) + bo(92, 22, 70, 36, { f: "var(--d-w, #fff)" }) + `<text x="127" y="44" font-size="11" fill="var(--d-i, #15202b)" text-anchor="middle">stator</text>` + bo(238, 22, 70, 36, { f: "var(--d-w, #fff)" }) + `<text x="273" y="${o.g ? 38 : 44}" font-size="11" fill="var(--d-i, #15202b)" text-anchor="middle">rotor</text>` + (o.g ? `<text x="273" y="52" font-size="10.5" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">${o.g}</text>` : "") +
    t(48, 16, o.Pa || "absorbée P_a", { a: "middle", g: 1 }) + t(200, 16, o.Ptr || "transmise au rotor", { a: "middle", g: 1 }) + t(350, 16, o.Pu || "utile P_u", { a: "middle", g: 1 }) +
    fl(127, 60, 127, 88, { c: R, w: 2.6, k: 9 }) + t(127, 102, "pertes au stator", { a: "middle", t: 10 }) + t(127, 114, "(Joule et fer)", { a: "middle", t: 10 }) +
    fl(258, 60, 258, 88, { c: R, w: 2.6, k: 9 }) + t(254, 102, "pertes Joule", { a: "end", t: 10 }) + t(254, 114, "au rotor", { a: "end", t: 10 }) + (o.pjr ? t(254, 128, o.pjr, { a: "end", g: 1 }) : "") +
    fl(290, 60, 290, 88, { c: R, w: 2.6, k: 9 }) + t(294, 102, "pertes", { t: 10 }) + t(294, 114, "mécaniques", { t: 10 }) + `</svg>`;
  // Les trois tensions simples d'un réseau triphasé, en vecteurs.
  D.fresnel = (o = {}) => { const P = (a, r) => [+(90 + r * Math.cos(a)).toFixed(1), +(70 - r * Math.sin(a)).toFixed(1)], A = [Math.PI / 2, Math.PI / 2 - 2 * Math.PI / 3, Math.PI / 2 + 2 * Math.PI / 3];
    return svg(340, 136, "Les trois tensions simples V1, V2 et V3 d'un réseau triphasé équilibré, dessinées en vecteurs. L'angle entre V1 et V2 est à trouver.", 390) + A.map((a, i) => { const p = P(a, 54), q = P(a, 63); return fl(90, 70, p[0], p[1], { c: [R, AM, B][i], w: 2.4 }) + t(q[0], q[1] + 4, "V" + (i + 1), { a: "middle", g: 1, c: [R, AM, B][i] }); }).join("") +
      che("M90 44 A26 26 0 0 1 112.5 83", { c: R, w: 1.4 }) + t(120, 56, o.angle || "?", { t: 13 }) + t(186, 58, "trois tensions de même valeur,", { t: 10.5 }) + t(186, 73, "décalées du même angle", { t: 10.5 }) + `</svg>`; };

  /* ---------- BTS STI : dimensionner, motoriser ---------- */
  // Un tableau et ses départs moteurs : n moteurs identiques sous un jeu de barres.
  D.departs = (o) => { const n = o.n, X = (i) => (n === 1 ? 200 : +(52 + i * (296 / (n - 1))).toFixed(1));
    return svg(400, 138, `Un tableau électrique alimente ${n} moteurs${o.P ? " de " + o.P + " chacun" : ""}. ${[o.Ku, o.Ks, o.total].filter(Boolean).join(". ")}.`, 450) +
      l(200, 6, 200, 34) + (o.total ? t(210, 18, o.total, { g: 1 }) : "") + l(30, 34, 370, 34, { w: 4 }) + (o.Ks ? t(30, 24, o.Ks, { g: 1 }) : "") +
      Array.from({ length: n }, (_, i) => l(X(i), 34, X(i), 66) + rond(X(i), 78, 12, { f: GRIS, fo: 0.45 }) + t(X(i), 82, "M", { a: "middle", g: 1, t: 10.5 })).join("") +
      t(200, 112, n + " moteurs" + (o.P ? " de " + o.P + " chacun" : ""), { a: "middle", g: 1, t: 12 }) + (o.Ku ? t(200, 130, "chaque moteur : " + o.Ku, { a: "middle", g: 1 }) : "") + `</svg>`; };
  // Une ligne : le tableau, le câble (sa longueur, sa section), le récepteur au bout. o.disj : un disjoncteur au départ ; o.notes : lignes écrites dessous.
  D.ligne = (o) => { const N = o.notes || [], xi = o.disj ? 212 : 160;
    return svg(410, 86 + N.length * 16, `Une ligne électrique : ${[(o.source || []).join(" "), o.disj, o.cable, o.L, o.Ib, (o.charge || []).join(" ")].concat(N).filter(Boolean).join(". ")}.`, 460) +
      l(78, 44, 312, 44, { c: "#b87333", w: 5 }) + bo(8, 22, 70, 44, { f: "var(--d-w, #fff)" }) + (o.source || []).map((x, i) => `<text x="43" y="${41 + i * 15}" font-size="11" font-weight="${i ? 700 : 400}" fill="var(--d-i, #15202b)" text-anchor="middle">${x}</text>`).join("") +
      (o.disj ? bo(96, 32, 40, 24, { f: "var(--d-w, #fff)" }) + `<text x="116" y="48" font-size="10.5" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">Q1</text>` + t(116, 24, o.disj, { a: "middle", g: 1 }) : "") +
      (o.cable ? t(o.disj ? 236 : 195, 16, o.cable, { a: "middle", g: 1 }) : "") + (o.Ib ? fl(xi, 44, xi + 30, 44, { c: B, w: 2.2 }) + t(xi + 15, 35, o.Ib, { a: "middle", g: 1, c: /\?/.test(o.Ib) ? undefined : B }) : "") +
      (o.L ? cote(78, 60, 312, 60) + t(195, 76, o.L, { a: "middle", g: 1 }) : "") + bo(312, 22, 92, 44, { f: GRIS, fo: 0.45 }) + (o.charge || []).map((x, i, T) => t(358, T.length === 1 ? 48 : 41 + i * 15, x, { a: "middle", g: i === 1 })).join("") +
      N.map((x, i) => t(78, (o.L ? 96 : 84) + i * 16, x, { g: 1 })).join("") + `</svg>`; };
  // Un monte-charge : moteur, réducteur, tambour, câble, cabine. Chaque texte est facultatif ; o.descente : la flèche de vitesse pointe vers le bas.
  D.monteCharge = (o) => { const N = o.notes || [];
    return svg(o.v && !o.v.includes(" = ") ? 424 : 410, 192, `Un monte-charge : un moteur${o.moteur ? " (" + o.moteur + ")" : ""}, un réducteur${o.red ? " (" + o.red + ")" : ""}, un tambour${o.tambour ? " " + o.tambour : ""}${o.nt ? " (" + o.nt + ")" : ""} sur lequel s'enroule le câble, et la cabine avec sa charge. ${[o.m, o.v, o.h].concat(N).filter(Boolean).join(". ")}.`, 460) +
      l(78, 38, 100, 38, { w: 3 }) + l(176, 38, 264, 38, { w: 3 }) + bo(8, 22, 70, 32, { f: GRIS, fo: 0.45 }) + t(43, 42, "moteur", { a: "middle" }) + (o.moteur ? t(43, 69, o.moteur, { a: "middle", g: 1 }) : "") +
      bo(100, 22, 76, 32, { f: GRIS, fo: 0.45 }) + t(138, 42, "réducteur", { a: "middle" }) + (o.red ? t(138, 69, o.red, { a: "middle", g: 1 }) : "") +
      rond(286, 38, 22, { f: GRIS, fo: 0.6, w: 2 }) + rond(286, 38, 3, { f: "currentColor" }) + t(286, 11, "tambour" + (o.tambour ? " " + o.tambour : ""), { a: "middle", g: !!o.tambour }) + (o.nt ? t(220, 54, o.nt, { a: "middle", g: 1 }) : "") +
      l(308, 38, 308, 112, { w: 2 }) + bo(276, 112, 64, 50, { f: "var(--d-j, #fff3bf)", fo: 0.9, w: 2 }) + `<text x="308" y="133" font-size="11" fill="var(--d-i, #15202b)" text-anchor="middle">cabine</text><text x="308" y="148" font-size="11" fill="var(--d-i, #15202b)" text-anchor="middle">+ charge</text>` + (o.m ? t(308, 180, o.m, { a: "middle", g: 1 }) : "") +
      (o.v ? (o.descente ? fl(356, 118, 356, 158, { c: B, w: 2.4 }) : fl(356, 158, 356, 118, { c: B, w: 2.4 })) + t(364, 136, o.v.split(" = ")[0] + (o.v.includes(" = ") ? " =" : ""), { g: 1, c: B }) + (o.v.includes(" = ") ? t(364, 151, o.v.split(" = ")[1], { g: 1, c: /\?/.test(o.v) ? undefined : B }) : "") : "") +
      (o.h ? cote(262, 66, 262, 162) + t(256, 118, o.h, { a: "end", g: 1 }) : "") + N.map((x, i) => t(8, 104 + i * 17, x, { g: 1 })).join("") + `</svg>`; };
  // Les puissances normalisées des moteurs, sur une règle ; le repère rouge marque la valeur calculée.
  D.normalisees = (o) => { const Vn = o.valeurs, X = (i) => +(50 + i * (300 / (Vn.length - 1))).toFixed(1); let k = Vn.findIndex((v) => v >= o.calcul); if (k < 1) k = 1; const xm = +(X(k - 1) + (X(k) - X(k - 1)) * (o.calcul - Vn[k - 1]) / (Vn[k] - Vn[k - 1])).toFixed(1);
    return svg(400, 90, `Les puissances normalisées des moteurs : ${Vn.map((v) => SIP.nb(v)).join(", ")} ${o.unite}. Le calcul donne ${SIP.nb(o.calcul)} ${o.unite}.`, 450) + l(30, 50, 370, 50, { w: 2 }) +
      Vn.map((v, i) => l(X(i), 44, X(i), 56, { w: 2 }) + t(X(i), 70, SIP.nb(v) + " " + o.unite, { a: "middle", g: 1 })).join("") + `<polygon points="${xm},46 ${xm - 6},34 ${xm + 6},34" fill="${R}"/>` + t(xm, 26, "le calcul : " + SIP.nb(o.calcul) + " " + o.unite, { a: "middle", c: R, g: 1 }) + t(200, 86, "puissances normalisées des moteurs (catalogue)", { a: "middle", t: 9.5 }) + `</svg>`; };

  /* ---------- BTS ADM : maintenance, diagnostic ---------- */
  // Une période de marche coupée par n pannes.
  D.frise = (o) => svg(400, 84, `Une période de fonctionnement coupée par ${o.n} pannes. ${o.duree}.`, 450) + bo(20, 26, 360, 18, { f: V, fo: 0.55, r: 2, w: 1 }) +
    Array.from({ length: o.n }, (_, i) => `<rect x="${(20 + 360 * (i + 0.5 + 0.28 * Math.sin(i * 2.4 + 1)) / o.n - 2.5).toFixed(1)}" y="22" width="5" height="26" fill="${R}"/>`).join("") +
    `<rect x="20" y="6" width="5" height="12" fill="${R}"/>` + t(30, 16, o.n + " pannes", { g: 1 }) + cote(20, 58, 380, 58) + t(200, 75, o.duree, { a: "middle", g: 1 }) + `</svg>`;
  // Des durées, une par ligne, avec leur valeur écrite au bout de la barre.
  D.durees = (o) => { const m = Math.max.apply(null, o.L), X = (v) => +(96 + v * (200 / m)).toFixed(1);
    return svg(360, o.L.length * 17 + 10, `${o.L.length} durées : ${o.L.map((v) => SIP.nb(v) + " " + o.unite).join(", ")}.`, 410) + o.L.map((v, i) => t(2, 17 + i * 17, o.nom + " " + (i + 1), { t: 10 }) + `<rect x="96" y="${8 + i * 17}" width="${(X(v) - 96).toFixed(1)}" height="11" rx="2" fill="${R}" fill-opacity=".55"/>` + t(X(v) + 7, 17 + i * 17, SIP.nb(v) + " " + o.unite, { g: 1 })).join("") + `</svg>`; };
  // Marche, panne, marche, panne : le MTBF et le MTTR sur une frise.
  D.cycle = (o) => svg(400, o.D ? 112 : 94, `Une frise : des périodes de marche (${o.mtbf}) séparées par des réparations (${o.mttr}).${o.D ? " " + o.D + "." : ""}`, 450) +
    [[20, 130, V], [150, 26, R], [176, 130, V], [306, 26, R], [332, 48, V]].map((x) => `<rect x="${x[0]}" y="26" width="${x[1]}" height="18" fill="${x[2]}" fill-opacity="${x[2] === V ? 0.55 : 0.85}"/>`).join("") +
    t(85, 18, "en marche", { a: "middle", t: 10 }) + t(163, 18, "en panne", { a: "middle", t: 10, c: R }) + cote(20, 56, 150, 56) + t(85, 72, o.mtbf, { a: "middle", g: 1 }) + cote(150, 56, 176, 56, { c: R }) + t(163, 88, o.mttr, { a: "middle", g: 1 }) + (o.D ? t(200, 107, o.D, { a: "middle", g: 1, t: 12 }) : "") + `</svg>`;
  // La courbe en baignoire : le taux de défaillance au fil de la vie d'un équipement.
  D.baignoire = () => svg(400, 130, "La courbe en baignoire : le taux de défaillance descend pendant la jeunesse, reste bas pendant la maturité, puis remonte pendant l'usure.", 450) +
    fl(40, 106, 40, 10, { w: 1.3 }) + fl(40, 106, 388, 106, { w: 1.3 }) + t(48, 16, "taux de défaillance λ", { t: 10 }) + t(386, 98, "temps", { t: 10, a: "end" }) +
    che("M52 24 C76 72 98 86 132 86 L268 86 C302 86 330 66 366 22", { c: R, w: 3 }) + l(132, 30, 132, 106, { d: "4 4", w: 1 }) + l(268, 30, 268, 106, { d: "4 4", w: 1 }) +
    t(86, 122, "jeunesse", { a: "middle", g: 1 }) + t(200, 122, "maturité (vie utile)", { a: "middle", g: 1 }) + t(326, 122, "usure", { a: "middle", g: 1 }) + `</svg>`;
  // La fiabilité R(t) qui baisse avec le temps de fonctionnement ; le point à lire est marqué.
  D.fiabilite = (o) => { const Y = (x) => +(106 - 84 * Math.exp(-2.2 * x)).toFixed(1), xm = 0.3, X = (x) => 44 + 300 * x;
    return svg(400, 130, `La fiabilité baisse avec le temps de fonctionnement. ${o.mtbf}. ${o.t}. ${o.R}.`, 450) + fl(44, 106, 44, 8, { w: 1.3 }) + fl(44, 106, 388, 106, { w: 1.3 }) + t(52, 14, "fiabilité R (probabilité de marcher sans panne)", { t: 10 }) + t(38, 26, "100 %", { t: 9.5, a: "end" }) +
      che("M44 22 " + Array.from({ length: 30 }, (_, i) => `L${X((i + 1) / 30).toFixed(1)} ${Y((i + 1) / 30)}`).join(" "), { c: B, w: 2.6 }) + l(X(xm), Y(xm), X(xm), 106, { d: "4 4", w: 1 }) + l(44, Y(xm), X(xm), Y(xm), { d: "4 4", w: 1 }) + rond(X(xm), Y(xm), 4.5, { f: R, c: R }) +
      t(X(xm) + 9, Y(xm) - 6, o.R, {}) + t(X(xm), 122, o.t, { a: "middle", g: 1 }) + t(386, 122, "temps de fonctionnement", { a: "end", t: 10 }) + t(386, 44, o.mtbf, { a: "end", g: 1 }) + `</svg>`; };
  // Deux pannes séparées par le MTBF, et la suite sur 1 000 h.
  D.pannesMille = (o) => svg(400, 92, `Une frise de 1 000 heures de fonctionnement. Entre deux pannes : ${o.mtbf}. Le nombre de pannes en 1 000 heures est à trouver.`, 450) + bo(20, 26, 360, 18, { f: V, fo: 0.55, r: 2, w: 1 }) +
    [20, 96].map((x) => `<rect x="${x - 2.5}" y="22" width="5" height="26" fill="${R}"/>`).join("") + t(58, 10, o.mtbf, { a: "middle", g: 1 }) + cote(20, 17, 96, 17) + t(140, 39, "puis une panne tous les MTBF…", { t: 10 }) +
    cote(20, 58, 380, 58) + t(200, 75, "en 1 000 h : ? pannes", { a: "middle", t: 12 }) + `</svg>`;
  // Les trois enroulements d'un moteur, couplés en triangle ou en étoile, et l'ohmmètre branché entre deux bornes.
  D.enroulements = (o) => { const tr = o.couplage === "triangle", A = [58, 106], Bp = [198, 106], C = tr ? [128, 20] : [128, 14], S = [128, 72];
    const res = (p, q, nom) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; return l(p[0], p[1], q[0], q[1]) + `<rect x="${mx - 18}" y="${my - 6.5}" width="36" height="13" rx="1" fill="var(--d-w, #fff)" stroke="currentColor" stroke-width="1.5" transform="rotate(${a.toFixed(1)} ${mx} ${my})"/>`; };
    return svg(400, 156, `Les trois enroulements d'un moteur couplés en ${o.couplage}. Un ohmmètre branché entre deux bornes affiche ${o.mes}. La résistance d'un enroulement est à trouver.`, 450) +
      (tr ? res(A, Bp) + res(A, C) + res(Bp, C) + t(128, 96, "R", { a: "middle", t: 10.5, g: 1 }) + t(80, 58, "R", { a: "end", t: 10.5, g: 1 }) + t(176, 58, "R", { t: 10.5, g: 1 })
          : res(S, A) + res(S, Bp) + res(S, C) + rond(S[0], S[1], 3, { f: "currentColor" }) + t(84, 82, "R", { a: "end", t: 10.5, g: 1 }) + t(172, 82, "R", { t: 10.5, g: 1 }) + t(140, 46, "R", { t: 10.5, g: 1 })) +
      [A, Bp, C].map((p) => rond(p[0], p[1], 3.5, { f: "currentColor" })).join("") + che(`M${A[0]} ${A[1]} V138 H117 M139 138 H${Bp[0]} V${Bp[1]}`, { c: B }) + app(128, 138, "Ω") +
      t(236, 34, "couplage " + o.couplage, { g: 1, t: 12 }) + t(236, 50, tr ? "(barrettes en place)" : "", { t: 10 }) + t(236, 82, "l'ohmmètre affiche", {}) + t(236, 100, o.mes, { g: 1, t: 13, c: B }) + t(236, 130, "un enroulement : R = ?", { t: 12 }) + `</svg>`; };
  // Un mégohmmètre branché entre un enroulement du moteur et sa masse. o.lignes : ce qu'il affiche ; o.bas : ce qu'on cherche.
  D.megohm = (o) => svg(400, 116, `Un mégohmmètre branché entre un enroulement du moteur et sa masse. ${(o.lignes || []).concat([o.bas]).filter(Boolean).join(". ")}.`, 450) +
    rond(52, 50, 30, { f: GRIS, fo: 0.45 }) + t(52, 48, "M", { a: "middle", g: 1, t: 14 }) + t(52, 63, "3 ~", { a: "middle", t: 10.5 }) + l(52, 80, 52, 94) + terre(52, 94) +
    che("M80 40 H150 M150 62 H112 V94 H62", { c: B }) + t(115, 34, "enroulement", { a: "middle", t: 9.5 }) + t(118, 106, "masse", { t: 9.5 }) + bo(150, 28, 76, 46, { f: "var(--d-w, #fff)" }) + `<text x="188" y="48" font-size="13" font-weight="700" fill="var(--d-i, #15202b)" text-anchor="middle">MΩ</text><text x="188" y="64" font-size="9" fill="var(--d-i, #15202b)" text-anchor="middle">mégohmmètre</text>` +
    (o.lignes || []).map((x, i) => t(242, 42 + i * 18, x, { g: 1, t: 12 })).join("") + (o.bas ? t(242, 100, o.bas, { t: 12 }) : "") + `</svg>`;
  // Une ligne de grille AMDEC : le mode de défaillance et ses notes F, G, D ; la criticité C. o.ici : la colonne mise en couleur.
  D.amdec = (o) => { const col = [["F", 232], ["G", 274], ["D", 316], ["C", 358]];
    return svg(410, 82, `Une ligne de grille AMDEC. Mode de défaillance : ${o.mode}. F = ${o.F}, G = ${o.G}, D = ${o.D}, criticité C = ${o.C}.`, 460) + bo(6, 8, 394, 22, { f: GRIS, fo: 0.6, r: 0, w: 1 }) + bo(6, 30, 394, 28, { r: 0, w: 1 }) + t(14, 23, "mode de défaillance", { t: 10 }) + t(14, 48, o.mode, { t: 10.5, g: 1 }) +
      col.map(([k, x]) => l(x, 8, x, 58, { w: 1 }) + (o.ici === k ? bo(x, 8, 42, 50, { f: O, fo: 0.4, r: 0, w: 2 }) : "") + t(x + 21, 23, k, { a: "middle", g: 1 }) + t(x + 21, 49, o[k], { a: "middle", g: 1, t: 12.5 })).join("") +
      t(6, 75, "F : fréquence · G : gravité · D : détection · C : criticité", { t: 9.5 }) + `</svg>`; };

  /* ---------- Mécanique et énergie : situations génériques (questions de cours de 1re et de Terminale) ---------- */
  const lignes = (x, y, L, o = {}) => (L || []).map((s, i) => t(x, y + i * (o.pas || 17), s, { g: 1, a: o.a, t: o.t })).join("");
  // Un solide tiré par une force sur une distance. o.F, o.d, o.a (angle), o.m (dans le solide), o.L : lignes écrites à droite.
  D.travail = (o) => { const ang = o.a && !/= 0\s*°/.test(o.a) ? 0.52 : 0, x2 = +(114 + 72 * Math.cos(ang)).toFixed(1), y2 = +(72 - 72 * Math.sin(ang)).toFixed(1);
    return svg(400, 128, `Un solide est déplacé par une force. ${[o.F, o.a, o.d, o.m].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + l(16, 92, 300, 92, { w: 2 }) +
      Array.from({ length: 20 }, (_, i) => l(24 + i * 14, 92, 16 + i * 14, 100, { w: 1, o: 0.5 })).join("") + bo(54, 54, 60, 38, { f: GRIS, fo: 0.6 }) + (o.m ? t(84, 78, o.m, { a: "middle", t: 10, g: 1 }) : "") + bo(214, 54, 60, 38, { d: "5 4", w: 1.2 }) +
      fl(114, 72, x2, y2, { c: R, w: 3, k: 11 }) + (o.F ? (ang ? t(x2 + 4, y2 - 6, o.F, { g: 1, c: /\?/.test(o.F) ? undefined : R }) : t(150, 64, o.F, { a: "middle", g: 1, c: /\?/.test(o.F) ? undefined : R })) : "") + (ang ? l(114, 72, 170, 72, { w: 1, d: "3 3" }) + che("M150 72 A36 36 0 0 0 145.2 54", { w: 1 }) + t(156, 66, o.a, { t: 10.5, g: 1 }) : o.a ? t(120, 88, o.a, { t: 10, g: 1 }) : "") +
      (o.d ? cote(84, 108, 244, 108) + t(164, 123, o.d, { a: "middle", g: 1 }) : "") + lignes(312, 40, o.L) + `</svg>`; };
  // Un arbre qui tourne : le couple (o.C ; o.frein : il freine, sa flèche tourne à l'envers), la vitesse (o.N), un volant d'inertie (o.J), et des lignes à droite (o.L).
  D.arbre = (o) => svg(400, 112, `Un arbre en rotation${o.J ? " portant un volant d'inertie" : ""}. ${[o.C, o.N, o.J].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) +
    bo(30, 46, 180, 20, { f: GRIS, fo: 0.6, r: 9 }) + (o.J ? `<ellipse cx="156" cy="56" rx="13" ry="36" fill="${GRIS}" stroke="currentColor" stroke-width="1.8"/>` + t(166, 12, o.J, { a: "middle", g: 1 }) : "") +
    (o.C ? (o.frein ? che("M70 82 A11 26 0 0 0 70 30", { c: R, w: 2.6 }) + `<polygon points="70,30 80,36 73,41" fill="${R}"/>` : che("M70 30 A11 26 0 0 1 70 82", { c: R, w: 2.6 }) + `<polygon points="70,82 80,76 73,71" fill="${R}"/>`) +
      t(70, 22, o.C, { a: "middle", g: 1, c: /\?/.test(o.C) ? undefined : R }) : "") +
    (o.N ? che("M196 36 A8 20 0 0 1 196 76", { c: B, w: 2 }) + `<polygon points="196,76 205,71 199,66" fill="${B}"/>` + t(150, 104, o.N, { a: "middle", g: 1, c: /\?/.test(o.N) ? undefined : B }) : "") + lignes(238, 44, o.L) + `</svg>`;
  // Un véhicule sur une route : sa vitesse (o.v), sa masse (o.m), une force (o.F ; o.frein : elle le retient), le rayon de roue (o.R), des lignes à droite (o.L).
  D.vehicule = (o) => svg(410, 116, `Un véhicule sur une route horizontale. ${[o.v, o.m, o.F, o.R].concat(o.L || []).filter(Boolean).join(". ")}.`, 460) + l(10, 88, 250, 88, { w: 2 }) +
    che("M62 74 V60 Q62 54 70 53 L92 50 Q104 34 122 34 H150 Q166 34 174 50 L184 54 Q190 56 190 62 V74 Z", { f: GRIS, fo: 0.6 }) + rond(90, 75, 13, { f: "var(--d-w, #fff)", w: 2 }) + rond(158, 75, 13, { f: "var(--d-w, #fff)", w: 2 }) + rond(90, 75, 2.5, { f: "currentColor" }) + rond(158, 75, 2.5, { f: "currentColor" }) +
    (o.m ? t(126, 62, o.m, { a: "middle", t: 10.5, g: 1 }) : "") + (o.v ? fl(96, 20, 150, 20, { c: B, w: 2.4 }) + t(156, 24, o.v, { g: 1, c: /\?/.test(o.v) ? undefined : B }) : "") +
    (o.F ? (o.frein ? fl(60, 64, 16, 64, { c: R, w: 3, k: 11 }) + t(8, 52, o.F, { g: 1, c: /\?/.test(o.F) ? undefined : R }) : fl(192, 64, 238, 64, { c: R, w: 3, k: 11 }) + t(196, 52, o.F, { g: 1, c: /\?/.test(o.F) ? undefined : R })) : "") +
    (o.R ? t(158, 107, o.R, { a: "middle", t: 10.5, g: 1 }) : "") + lignes(268, 40, o.L) + `</svg>`;
  // Un point haut et un point bas. o.mode : "pente" (un chemin qui descend), "vertical" (chute ou lancer), "bassins" (deux réservoirs). o.haut, o.bas : lignes ; o.h : la hauteur.
  D.denivele = (o) => { const m = o.mode || "pente", H = m === "vertical" ? [120, 24] : [64, 30], Bp = m === "vertical" ? [120, 100] : [236, 100];
    return svg(400, 124, `Un point haut et un point bas. En haut : ${(o.haut || []).join(", ")}. En bas : ${(o.bas || []).join(", ")}. ${o.h || ""}.`, 450) +
      (m === "bassins" ? bo(20, 26, 88, 22, { f: "var(--d-e, #74c0fc)", fo: 0.7, r: 2 }) + bo(192, 92, 88, 22, { f: "var(--d-e, #74c0fc)", fo: 0.7, r: 2 }) + che("M108 44 L192 96", { w: 5, c: "#868e96" })
        : m === "vertical" ? l(120, 24, 120, 100, { d: "5 4", w: 1.3 }) + l(84, 104, 156, 104, { w: 2 }) : che("M64 30 C120 34 150 96 236 100 H300", { w: 2.4 }) + l(40, 30, 64, 30, { w: 2.4 })) +
      (m === "bassins" ? "" : rond(H[0], H[1] - (m === "vertical" ? 0 : 6), 6, { f: O, c: AM }) + rond(Bp[0], Bp[1] - 6, 6, { f: O, fo: 0.35, c: AM })) +
      lignes(m === "vertical" ? 134 : m === "bassins" ? 22 : (o.haut || []).length > 1 ? 110 : 78, m === "bassins" ? 16 : 22, o.haut, { pas: 15 }) + lignes(m === "vertical" ? 134 : m === "bassins" ? 196 : 246, m === "vertical" ? 84 : m === "bassins" ? 99 - 15 * Math.max(1, (o.bas || []).length) : 76, o.bas, { pas: 15 }) +   // deux lignes en haut : à droite du chemin ; deux lignes en bas : au-dessus du bassin
      (o.h ? (m === "vertical" ? cote(72, 24, 72, 100) + t(66, 66, o.h, { a: "end", g: 1 }) : cote(336, m === "bassins" ? 37 : 30, 336, m === "bassins" ? 103 : 100) + t(344, 70, o.h, { g: 1 })) : "") + `</svg>`; };
  // Des constituants en série : o.blocs = [[nom, 2e ligne], …] ; o.entree, o.sortie : ce qui entre et ce qui sort ; o.bas : une ligne dessous.
  D.chaine = (o) => { const n = o.blocs.length, w = (316 - (n - 1) * 18) / n, X = (i) => 52 + i * (w + 18);
    return svg(420, o.bas ? 100 : 80, `Une chaîne de ${n} constituants en série : ${o.blocs.map((x) => x.filter(Boolean).join(" ")).join(", ")}. ${[o.entree, o.sortie, o.bas].filter(Boolean).join(". ")}.`, 470) +
      fl(8, 50, 50, 50, { c: O, w: 5, k: 11 }) + fl(370, 50, 412, 50, { c: V, w: 5, k: 11 }) + (o.entree ? t(6, 22, o.entree, { g: 1 }) : "") + (o.sortie ? t(414, 22, o.sortie, { a: "end", g: 1 }) : "") +
      o.blocs.map((x, i) => bo(X(i), 30, w, 40, { f: GRIS, fo: 0.45 }) + t(X(i) + w / 2, x[1] ? 46 : 54, x[0], { a: "middle", t: n > 3 ? 9.5 : 10.5 }) + (x[1] ? t(X(i) + w / 2, 62, x[1], { a: "middle", g: 1, t: n > 3 ? 10 : 11 }) : "") + (i < n - 1 ? fl(X(i) + w + 1, 50, X(i) + w + 17, 50, { c: O, w: 3, k: 8 }) : "")).join("") +
      (o.bas ? t(210, 92, o.bas, { a: "middle", g: 1, t: 12 }) : "") + `</svg>`; };

  /* ---------- Électricité : batteries, signaux, récepteurs en parallèle ---------- */
  // Un pack de batteries : o.s éléments en série (un nombre, ou "?"), o.p branches en parallèle ; o.elem : ce que porte un élément ; o.L : lignes dessous.
  D.pack = (o) => { const inconnu = !(+o.s > 0), n = inconnu ? 4 : Math.min(+o.s, 8), p = Math.min(+o.p || 1, 4), x0 = 34, yb = 22 + p * 24, L = o.L || [];
    return svg(400, yb + 20 + L.length * 17, `Un pack de batteries : ${inconnu ? "un nombre inconnu d'" : o.s + " "}éléments en série${p > 1 ? ", " + p + " branches en parallèle" : ""}. Chaque élément : ${o.elem}. ${L.join(". ")}.`, 450) +
      Array.from({ length: p }, (_, r) => { const y = 20 + r * 24; return l(x0 - 12, y + 8, x0 + n * 40 + 4, y + 8, { w: 1.3 }) + Array.from({ length: n }, (_, i) => (inconnu && i === 2 ? `<rect x="${x0 + i * 40 - 2}" y="${y}" width="34" height="16" fill="var(--d-w, #fff)" stroke="none"/>` + t(x0 + i * 40 + 15, y + 12, "…", { a: "middle", g: 1, t: 13 }) : bo(x0 + i * 40, y, 28, 16, { f: "var(--d-j, #fff3bf)", fo: 1, r: 2 }) + bo(x0 + i * 40 + 28, y + 5, 3, 6, { f: "currentColor", r: 0, w: 1 }))).join(""); }).join("") +
      (p > 1 ? l(x0 - 12, 28, x0 - 12, 28 + (p - 1) * 24, { w: 1.3 }) + l(x0 + n * 40 + 4, 28, x0 + n * 40 + 4, 28 + (p - 1) * 24, { w: 1.3 }) : "") + t(x0 - 26, 32, "−", { g: 1, t: 13 }) + t(x0 + n * 40 + 10, 32, "+", { g: 1, t: 13 }) +
      t(x0, yb + 12, "chaque élément : " + o.elem, { g: 1 }) + lignes(x0, yb + 29, L) + `</svg>`; };
  // Un signal périodique : o.forme "sinus" (par défaut) ou "carre". o.T : la période ; o.max : l'amplitude ; o.dt : un second signal décalé ;
  // o.haut, o.bas : les deux niveaux d'un signal rectangulaire ; o.zero : le niveau bas est 0 V, sur l'axe (une MLI) ; o.moy : la valeur moyenne, en pointillés ; o.L : lignes à droite.
  D.onde = (o) => { const car = o.forme === "carre", P = 96, x0 = 30, y0 = 64, A = 34; let d = "", d2 = "";
    const wh = car ? Math.max(14, Math.min(82, 96 * (+o.th || 3) / ((+o.th || 3) + (+o.tl || 1)))) : 0;   // rectangulaire : la durée du niveau haut, à l'échelle
    if (car) d = `M${x0} ${y0 - A} H${x0 + wh} V${y0 + A} H${x0 + 96} V${y0 - A} H${x0 + 96 + wh} V${y0 + A} H${x0 + 192}`;
    else for (let i = 0; i <= 96; i++) { const x = x0 + i * 2, a = (i * 2 / P) * 2 * Math.PI; d += (i ? " L" : "M") + x + " " + (y0 - A * Math.sin(a)).toFixed(1); d2 += (i ? " L" : "M") + x + " " + (y0 - A * Math.sin(a - Math.PI / 2)).toFixed(1); }
    return svg(400, car ? 146 : 134, `Un signal ${car ? "rectangulaire" : "sinusoïdal"}. ${[o.T, o.max, o.dt, o.haut, o.bas].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) +
      fl(x0, o.zero ? y0 + A : y0, 244, o.zero ? y0 + A : y0, { w: 1.2, k: 7 }) + fl(x0, 114, x0, 8, { w: 1.2, k: 7 }) + t(246, (o.zero ? y0 + A : y0) + 14, "t", { t: 10, a: "end" }) +
      (car && o.moy ? (() => { const ym = +(y0 + A - 2 * A * wh / 96).toFixed(1); return l(x0, ym, x0 + 192, ym, { c: O, w: 2, d: "6 4" }) + t(x0 + 196, ym + 4, o.moy, { g: 1, t: 10, c: rq(o.moy, AM) }); })() : "") + (o.dt && !car ? che(d2, { c: O, w: 2, d: "5 3" }) : "") + che(d, { c: B, w: 2.4 }) +
      (car ? (o.haut ? t(x0 + 6, y0 - A - 7, o.haut, { g: 1, t: 10 }) : "") + (o.bas ? t(x0 + Math.max(6, wh - 10), y0 + A + 13, o.bas, { g: 1, t: 10 }) : "") + (o.T ? cote(x0, 126, x0 + 96, 126) + t(x0 + 48, 141, o.T, { a: "middle", g: 1, t: 10 }) : "")
           : (o.max ? cote(x0 + 24, y0, x0 + 24, y0 - A) + t(x0 + 30, y0 - A - 5, o.max, { g: 1, t: 10.5 }) : "") + (o.dt ? cote(x0 + 24, 20, x0 + 48, 20, { c: AM }) + t(x0 + 54, 18, o.dt, { g: 1, t: 10.5, c: /\?/.test(o.dt) ? undefined : AM }) : "") + (o.T ? cote(x0 + 24, 112, x0 + 120, 112) + t(x0 + 72, 127, o.T, { a: "middle", g: 1, t: 10.5 }) : "")) +
      lignes(o.zero && o.moy ? 300 : 258, 44, o.L) + `</svg>`; };
  // Des récepteurs en parallèle sous la même tension : o.R = [[nom, ligne, ligne], …] (2 ou 3) ; o.U ; o.I : le courant total ; o.L : lignes dessous.
  D.paralleles = (o) => { const n = o.R.length, w = n > 2 ? 84 : 104, X = (i) => 124 + i * (w + 14), L = o.L || [];
    return svg(410, 130 + L.length * 17, `Des récepteurs branchés en parallèle sous la même tension. ${[o.U, o.I].filter(Boolean).join(". ")}. ${o.R.map((x) => x.join(" ")).join(" ; ")}. ${L.join(". ")}.`, 460) +
      l(30, 24, X(n - 1) + w / 2, 24) + l(30, 116, X(n - 1) + w / 2, 116) + rond(30, 24, 3, { f: "currentColor" }) + rond(30, 116, 3, { f: "currentColor" }) + t(6, 28, "Ph", { t: 10 }) + t(6, 120, "N", { t: 10 }) +
      (o.U ? fl(52, 64, 52, 30, { c: B, w: 1.3 }) + fl(52, 76, 52, 110, { c: B, w: 1.3 }) + t(40, 74, o.U, { g: 1, t: 10.5, c: B }) : "") + (o.I ? fl(72, 24, 100, 24, { c: B, w: 2.2 }) + t(86, 14, o.I, { a: "middle", g: 1, c: /\?/.test(o.I) ? undefined : B }) : "") +
      o.R.map((x, i) => l(X(i) + w / 2, 24, X(i) + w / 2, 40) + l(X(i) + w / 2, 100, X(i) + w / 2, 116) + bo(X(i), 40, w, 60, { f: GRIS, fo: 0.45 }) + x.map((s, k) => t(X(i) + w / 2, (x.length === 3 ? 58 : 66) + k * 15, s, { a: "middle", g: k > 0, t: 10.5 })).join("")).join("") + lignes(30, 140, L) + `</svg>`; };

  /* ---------- Machines électriques ---------- */
  // Le modèle électrique du moteur à courant continu : la tension U, le courant I, la résistance d'induit R, la f.é.m. E ; o.L : lignes dessous.
  D.mcc = (o) => { const L = o.L || [];
    return svg(400, 112 + L.length * 17, `Le modèle électrique d'un moteur à courant continu : une résistance d'induit en série avec la force électromotrice. ${[o.U, o.I, o.R, o.E].concat(L).filter(Boolean).join(". ")}.`, 450) +
      che("M34 26 H104 M160 26 H250 V42 M250 82 V98 H34") + rond(34, 26, 3, { f: "currentColor" }) + rond(34, 98, 3, { f: "currentColor" }) + t(14, 30, "+", { g: 1, t: 12 }) + t(14, 102, "−", { g: 1, t: 12 }) +
      bo(104, 18, 56, 16, { f: "var(--d-w, #fff)", r: 1 }) + (o.R ? t(132, 50, o.R, { a: "middle", g: 1 }) : t(132, 50, "R", { a: "middle", t: 10 })) + rond(250, 62, 20, { f: GRIS, fo: 0.6 }) + t(250, 67, "M", { a: "middle", g: 1, t: 14 }) + (o.E ? t(224, 66, o.E, { a: "end", g: 1 }) : "") +
      (o.U ? fl(52, 58, 52, 32, { c: B, w: 1.3 }) + fl(52, 68, 52, 92, { c: B, w: 1.3 }) + t(60, 67, o.U, { g: 1, c: /\?/.test(o.U) ? undefined : B }) : "") + (o.I ? fl(62, 26, 90, 26, { c: B, w: 2.2 }) + t(76, 15, o.I, { a: "middle", g: 1, c: /\?/.test(o.I) ? undefined : B }) : "") +
      l(270, 62, 330, 62, { w: 4 }) + che("M306 46 A7 16 0 0 1 306 78", { c: AM, w: 2 }) + `<polygon points="306,78 314,73 308,69" fill="${AM}"/>` + t(338, 66, "arbre", { t: 10 }) + lignes(34, 120, L) + `</svg>`; };
  // Le plan couple – vitesse et ses quatre quadrants (numérotés, sans leurs noms) ; o.C, o.W : les deux valeurs à placer.
  D.quadrants = (o) => svg(400, 132, `Le plan couple (axe horizontal) et vitesse (axe vertical), avec ses quatre quadrants numérotés. ${[o.C, o.W].filter(Boolean).join(". ")}.`, 450) +
    fl(20, 66, 206, 66, { w: 1.4 }) + fl(112, 124, 112, 8, { w: 1.4 }) + t(204, 82, "couple C", { a: "end", t: 10 }) + t(118, 16, "vitesse Ω", { t: 10 }) +
    [[160, 40, "1"], [64, 40, "2"], [64, 100, "3"], [160, 100, "4"]].map((q) => rond(q[0], q[1] - 4, 11, { w: 1 }) + t(q[0], q[1], q[2], { a: "middle", g: 1, t: 12 })).join("") +
    t(232, 44, "la machine :", { t: 10.5 }) + lignes(232, 62, [o.C, o.W].filter(Boolean)) + t(232, 104, "quadrant et mode = ?", {}) + `</svg>`;

  SIP.dessin = D;
  /* ---------- statique : poids, vérin, ressort, levier, mât, repère, élingues (30 novembre) ---------- */
  const rq = (s, c) => (/\?/.test(String(s)) ? undefined : c);   // ce qu'on cherche (« ? ») reste en rouge
  // Une charge suspendue et son poids : o.m (écrit dans la charge), o.P (la flèche), o.L (lignes à droite).
  D.poids = (o) => svg(400, 124, `Une charge suspendue et son poids. ${[o.m, o.P].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + l(60, 14, 200, 14, { w: 2 }) + Array.from({ length: 10 }, (_, i) => l(66 + i * 14, 14, 74 + i * 14, 6, { w: 1, o: 0.5 })).join("")
    + l(130, 14, 130, 36) + bo(92, 36, 76, 44, { f: GRIS, fo: 0.6 }) + (o.m ? t(130, 62, o.m, { a: "middle", g: 1 }) : "") + fl(130, 80, 130, 116, { c: R, w: 3, k: 11 }) + (o.P ? t(140, 106, o.P, { g: 1, c: rq(o.P, R) }) : "") + lignes(250, 44, o.L) + `</svg>`;
  // Un vérin : o.D (diamètre du piston), o.p (pression dans la chambre, en bleu), o.F (l'effort au bout de la tige).
  D.verin = (o) => svg(400, 118, `Un vérin : la pression pousse le piston. ${[o.D, o.p, o.F].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + l(8, 60, 40, 60, { c: B, w: 4 }) + bo(40, 34, 150, 52, { r: 3 }) + bo(42, 36, 86, 48, { r: 2, f: B, fo: 0.22, c: "none" })
    + bo(128, 36, 10, 48, { r: 1, f: GRIS, fo: 0.9 }) + bo(138, 54, 112, 12, { r: 2, f: GRIS, fo: 0.6 }) + (o.p ? t(85, 64, o.p, { a: "middle", g: 1, c: rq(o.p, B) }) : "") + cote(28, 36, 28, 84) + (o.D ? t(40, 104, o.D, { g: 1, t: 10.5 }) : "")
    + fl(252, 60, 304, 60, { c: R, w: 3, k: 11 }) + (o.F ? t(256, 47, o.F, { g: 1, c: rq(o.F, R) }) : "") + lignes(256, 88, o.L) + `</svg>`;
  // Un ressort comprimé : o.k (raideur), o.l0 (longueur libre, en pointillés), o.l (longueur comprimée), o.F.
  D.ressort = (o) => { const zig = (x0, x1, y) => { const n = 16, pas = (x1 - x0) / n; let d = `M${x0} ${y}`; for (let i = 0; i < n; i++) d += `L${(x0 + pas * (i + 0.5)).toFixed(1)} ${y + (i % 2 ? 12 : -12)}`; return che(d + `L${x1} ${y}`, { w: 2 }); };
    return svg(400, 122, `Un ressort. ${[o.k, o.l0, o.l, o.F].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + l(30, 20, 30, 78, { w: 3 }) + zig(30, 170, 50) + l(170, 30, 170, 70, { w: 3 }) + l(226, 30, 226, 70, { w: 1.2, d: "4 3" }) + fl(220, 50, 176, 50, { c: R, w: 3, k: 10 })
      + (o.F ? t(232, 46, o.F, { g: 1, c: rq(o.F, R) }) : "") + (o.k ? t(100, 26, o.k, { a: "middle", g: 1 }) : "") + (o.l ? cote(30, 88, 170, 88) + t(100, 101, o.l, { a: "middle", g: 1, t: 10.5 }) : "") + (o.l0 ? cote(30, 108, 226, 108) + t(232, 112, o.l0, { g: 1, t: 10.5 }) : "") + lignes(300, 76, o.L) + `</svg>`; };
  // Un levier : une barre, son axe (o.axe : { x, t, ecrou }), un second appui (o.appui : { x, t }), des forces (o.F : [{ x, t, s : "bas" ou "haut", c }]),
  // des cotes sous la barre (o.cotes : [{ a, b, t }]). x, a, b : la place le long de la barre, de 0 (à gauche) à 1 (à droite).
  D.levier = (o) => { const X = (k) => 40 + 230 * k, y = 62, A = o.axe || { x: 0 }, C = o.cotes || [], tri = (x) => che(`M${x} ${y + 5}l-10 16h20z`, { f: GRIS, fo: 0.9 }) + l(x - 16, y + 21, x + 16, y + 21, { w: 2 });
    let h = svg(400, 122 + 18 * C.length, `${o.nom || "Un levier"}, son axe et les forces qu'il reçoit. ${[A.t].concat((o.F || []).map((f) => f.t), C.map((c) => c.t), o.L || []).filter(Boolean).join(". ")}.`, 450) + bo(34, y - 5, 242, 10, { r: 3, f: GRIS, fo: 0.7 });
    h += A.ecrou ? che(`M${X(A.x) - 9} ${y}l4.5 -8h9l4.5 8l-4.5 8h-9z`, { f: "var(--d-w, #fff)", w: 2 }) + t(X(A.x), y + 26, A.t || "", { a: "middle", g: 1 }) : tri(X(A.x)) + t(X(A.x), y + 35, A.t || "", { a: "middle", g: 1 });
    if (o.appui) h += tri(X(o.appui.x)) + t(X(o.appui.x), y + 35, o.appui.t || "", { a: "middle", g: 1 });
    for (const f of o.F || []) { const x = X(f.x), haut = f.s === "haut", c = f.c || R, dr = f.x > 0.75; h += (haut ? fl(x, y + 46, x, y + 8, { c, w: 3, k: 10 }) : fl(x, y - 46, x, y - 8, { c, w: 3, k: 10 })) + t(dr ? x - 7 : x + 7, haut ? y + 46 : y - 38, f.t, { g: 1, c: rq(f.t, c), a: dr ? "end" : "start" }); }
    C.forEach((c, i) => { const yy = y + 54 + i * 18; h += cote(X(c.a), yy, X(c.b), yy) + t((X(c.a) + X(c.b)) / 2, yy + 13, c.t, { a: "middle", g: 1, t: 10.5 }); });
    return h + lignes(300, 30, o.L) + `</svg>`; };
  // Un mât planté dans le sol, poussé par une force horizontale : o.F, o.vers ("gauche" ou "droite"), o.h (la hauteur du support de la force), o.pied.
  D.mat = (o) => { const g = !/droite/.test(o.vers || "gauche"); return svg(400, 132, `Un mât planté dans le sol, poussé par une force horizontale. ${[o.F, o.h, o.pied].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + l(40, 116, 220, 116, { w: 2 }) + Array.from({ length: 12 }, (_, i) => l(48 + i * 14, 116, 40 + i * 14, 124, { w: 1, o: 0.5 })).join("")
    + bo(126, 34, 8, 82, { r: 1, f: GRIS, fo: 0.8 }) + bo(104, 10, 52, 44, { r: 4, f: "var(--d-w, #fff)", w: 2 }) + (g ? fl(214, 32, 160, 32, { c: R, w: 3, k: 11 }) : fl(46, 32, 100, 32, { c: R, w: 3, k: 11 })) + (o.F ? t(g ? 166 : 48, 22, o.F, { g: 1, c: rq(o.F, R) }) : "")
    + cote(236, 32, 236, 116) + (o.h ? t(242, 78, o.h, { g: 1, t: 10.5 }) : "") + l(160, 32, 236, 32, { w: 1, d: "3 3" }) + rond(130, 116, 3.5, { f: "currentColor" }) + t(118, 112, o.pied || "", { g: 1, a: "end" }) + lignes(300, 36, o.L) + `</svg>`; };
  // Un repère (x vers la droite, y vers le haut, origine O) : un point (o.pt), une force qui en part (o.F ; o.vers : "gauche" si elle va vers la gauche),
  // son angle avec x (o.a), ses composantes en pointillés bleus (o.Fx, o.Fy).
  D.repere = (o) => { const ox = 44, oy = 108, px = 142, py = 70, ang = o.vers === "gauche" ? 2.6 : 0.79, fx = +(px + 60 * Math.cos(ang)).toFixed(1), fy = +(py - 60 * Math.sin(ang)).toFixed(1), gch = fx < px;
    return svg(400, 130, `Un repère d'origine O, x vers la droite, y vers le haut. ${[o.pt, o.F, o.a, o.Fx, o.Fy].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + fl(ox, oy, ox + 196, oy, { w: 1.4 }) + fl(ox, oy, ox, oy - 96, { w: 1.4 }) + t(ox + 200, oy + 4, "x", { g: 1 }) + t(ox - 5, oy - 98, "y", { g: 1, a: "end" }) + t(ox - 6, oy + 13, "O", { g: 1, a: "end" })
      + l(ox, oy, px, py, { w: 1, d: "3 3" }) + rond(px, py, 3, { f: "currentColor" }) + (o.pt ? t(px - 4, py + 17, o.pt, { g: 1, t: 10.5 }) : "") + fl(px, py, fx, fy, { c: R, w: 3, k: 11 }) + (o.F ? t(gch ? Math.max(fx - 4, ox + 6 + o.F.length * 6.8) : fx + 5, fy - (gch && fx - 4 < ox + 6 + o.F.length * 6.8 ? 9 : 5), o.F, { g: 1, c: rq(o.F, R), a: gch ? "end" : "start" }) : "")
      + (o.a ? l(px, py, px + 50, py, { w: 1, d: "3 3" }) + che(`M${px + 26} ${py} A26 26 0 0 0 ${(px + 26 * Math.cos(ang)).toFixed(1)} ${(py - 26 * Math.sin(ang)).toFixed(1)}`, { w: 1 }) + t(px + 54, py + 4, o.a, { t: 10.5, g: 1 }) : "")
      + (o.Fx ? l(px, fy, fx, fy, { c: B, w: 2, d: "5 3" }) + t((px + fx) / 2, fy - 6, o.Fx, { a: "middle", g: 1, t: 10.5, c: rq(o.Fx, B) }) : "") + (o.Fy ? l(px, py, px, fy, { c: B, w: 2, d: "5 3" }) + t(px - 6, (py + fy) / 2 + 4, o.Fy, { g: 1, t: 10.5, a: "end", c: rq(o.Fy, B) }) : "")
      + lignes(262, 34, o.L) + `</svg>`; };
  // Une charge suspendue à un crochet par deux élingues symétriques : o.m, o.a (angle de chaque élingue avec la verticale), o.T (tension d'une élingue).
  D.elingues = (o) => svg(400, 132, `Une charge suspendue à un crochet par deux élingues symétriques. ${[o.m, o.a, o.T].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + che("M130 4v12a7 7 0 1 0 7 7", { w: 2.4 }) + l(130, 26, 86, 88, { w: 2 }) + l(130, 26, 174, 88, { w: 2 }) + l(130, 26, 130, 74, { w: 1, d: "3 3" })
    + che("M130 58 A32 32 0 0 0 148.6 52.1", { w: 1 }) + (o.a ? t(136, 72, o.a, { t: 10.5, g: 1 }) : "") + bo(80, 88, 100, 34, { f: GRIS, fo: 0.6 }) + (o.m ? t(130, 110, o.m, { a: "middle", g: 1 }) : "") + fl(106, 60, 120, 40, { c: R, w: 3, k: 9 }) + (o.T ? t(98, 52, o.T, { g: 1, a: "end", c: rq(o.T, R) }) : "") + lignes(236, 40, o.L) + `</svg>`;

  // Un solide en équilibre sous trois forces : leurs supports (en pointillés) se coupent en un même point I. o.L : lignes à droite.
  D.troisForces = (o) => svg(400, 136, `Un solide en équilibre sous trois forces non parallèles : leurs supports se coupent en un même point. ${(o.L || []).join(". ")}.`, 450) + che("M70 52q30 -34 78 -18q46 14 34 52q-14 34 -70 28q-58 -6 -42 -62z", { f: GRIS, fo: 0.55 })
    + l(126, 70, 60, 30, { w: 1, d: "3 3" }) + l(126, 70, 206, 42, { w: 1, d: "3 3" }) + l(126, 70, 126, 122, { w: 1, d: "3 3" }) + fl(84, 44.5, 60, 30, { c: R, w: 3, k: 10 }) + fl(172, 54, 206, 42, { c: R, w: 3, k: 10 }) + fl(126, 96, 126, 122, { c: R, w: 3, k: 10 })
    + rond(126, 70, 3.2, { f: "currentColor" }) + t(132, 66, "I", { g: 1 }) + t(52, 24, "F_1", { g: 1, c: R }) + t(210, 38, "F_2", { g: 1, c: R }) + t(134, 131, "F_3", { g: 1, c: R }) + lignes(250, 60, o.L) + `</svg>`;

  /* ---------- Terminale, séquence 7 : frottement et adhérence ---------- */
  const hachures = (x0, x1, y) => l(x0, y, x1, y, { w: 2 }) + Array.from({ length: Math.floor((x1 - x0 - 8) / 14) }, (_, i) => l(x0 + 8 + i * 14, y, x0 + i * 14, y + 8, { w: 1, o: 0.5 })).join("");
  // Un solide posé sur son support, et l'action de contact au point où ils se touchent : o.N (la normale) et o.T (le long du support), en bleu ;
  // o.A (leur somme, en rouge, penchée ; o.droit : le long de la normale) ; o.phi (l'angle entre A et la normale) ; o.cone (le cône en pointillés et son demi-angle) ;
  // o.F (un effort horizontal sur le solide) ; o.m (sa masse) ; o.mvt (une flèche de mouvement au-dessus) ; o.roues (deux roues : un robot) ; o.L (lignes à droite).
  D.contact = (o) => { const ax = 130, ay = 100, P = (r, k) => [+(ax + k * r * 0.407).toFixed(1), +(ay - r * 0.914).toFixed(1)], hA = P(78, -1), cg = P(82, -1), cd = P(82, 1), a1 = P(34, -1), c1 = P(62, -1), c2 = P(62, 1);
    let h = svg(400, 132, `${o.roues ? "Un robot sur sa piste" : "Un solide posé sur son support"}${o.N || o.T || o.A || o.cone ? ", et l'action de contact" : ""}. ${[o.m, o.N, o.T, o.A, o.phi, o.cone, o.F, o.mvt].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + hachures(20, 250, ay);
    h += o.roues ? bo(66, 46, 128, 36, { f: GRIS, fo: 0.6 }) + rond(92, 88, 12, { f: "var(--d-w, #fff)", w: 2 }) + rond(168, 88, 12, { f: "var(--d-w, #fff)", w: 2 }) + rond(92, 88, 2.5, { f: "currentColor" }) + rond(168, 88, 2.5, { f: "currentColor" }) : bo(56, 46, 148, 54, { f: GRIS, fo: 0.6 });
    if (o.m) h += o.roues ? t(130, 69, o.m, { a: "middle", g: 1 }) : t(198, 92, o.m, { a: "end", g: 1 });
    if (o.cone) h += l(ax, ay, ax, 16, { w: 1, d: "2 3" }) + l(ax, ay, cg[0], cg[1], { w: 1.3, d: "5 4" }) + l(ax, ay, cd[0], cd[1], { w: 1.3, d: "5 4" }) + che(`M${c1[0]} ${c1[1]} A62 62 0 0 1 ${c2[0]} ${c2[1]}`, { w: 1 }) + t(cd[0] + 6, cd[1] + 14, o.cone, { g: 1 });
    if (o.N) h += fl(ax, ay, ax, 22, { c: B, w: 3, k: 10 }) + t(ax + 7, 24, o.N, { g: 1, c: rq(o.N, B) });
    if (o.T) h += fl(ax, ay, 66, ay, { c: B, w: 3, k: 10 }) + t(98, 124, o.T, { a: "middle", g: 1, c: rq(o.T, B) });
    if (o.A) h += o.droit ? fl(ax, ay, ax, 22, { c: R, w: 3, k: 10 }) + t(ax + 7, 24, o.A, { g: 1, c: rq(o.A, R) }) : fl(ax, ay, hA[0], hA[1], { c: R, w: 3, k: 10 }) + t(hA[0] - 6, hA[1] + 2, o.A, { a: "end", g: 1, c: rq(o.A, R) });
    if (o.phi) h += (o.N ? "" : l(ax, ay, ax, 40, { w: 1, d: "3 3" })) + che(`M${ax} ${ay - 34} A34 34 0 0 0 ${a1[0]} ${a1[1]}`, { w: 1 }) + l(123, 66.6, 138, 61, { w: 0.8 }) + t(140, 64, o.phi, { g: 1, t: 10.5 });
    if (o.F) h += o.roues ? fl(194, 62, 244, 62, { c: R, w: 3, k: 11 }) + t(198, 52, o.F, { g: 1, c: rq(o.F, R) }) : fl(204, 70, 250, 70, { c: R, w: 3, k: 11 }) + t(208, 60, o.F, { g: 1, c: rq(o.F, R) });
    if (o.mvt) h += fl(96, 30, 164, 30, { c: B, w: 2.4 }) + t(130, 22, o.mvt, { a: "middle", g: 1, c: B });
    return h + lignes(262, o.F ? 90 : 40, o.L) + `</svg>`; };
  // Un solide sur un plan incliné : o.a (l'angle du plan), o.m (la masse), o.P (le poids), o.N (l'action normale du plan), o.T (le frottement, le long du plan),
  // o.F (une poussée le long du plan, vers le haut), o.cable (un câble qui le tire vers le haut du plan : un téléphérique), o.L (lignes à droite).
  D.plan = (o) => { const th = 19.8, s = 0.339, c = 0.941, cx = 140, cy = 72.4, gx = +(cx - 15 * s).toFixed(1), gy = +(cy - 15 * c).toFixed(1), S = (k, n) => [+(cx + k * c - (n || 0) * s).toFixed(1), +(cy - k * s - (n || 0) * c).toFixed(1)];
    let h = svg(400, 132, `Un solide posé sur un plan incliné${o.cable ? ", tiré par un câble vers le haut du plan" : ""}. ${[o.a, o.m, o.P, o.N, o.T, o.F, o.cable].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + che("M30 112 L230 112 L230 40 Z", { f: GRIS, fo: 0.35, w: 1.2 }) + l(30, 112, 230, 40, { w: 2.4 })
      + `<g transform="translate(${cx} ${cy}) rotate(${-th})"><rect x="-26" y="-30" width="52" height="30" rx="3" fill="${GRIS}" fill-opacity="0.75" stroke="currentColor" stroke-width="1.5"/></g>`;
    if (o.a) h += che("M76 112 A46 46 0 0 0 73.3 96.4", { w: 1 }) + t(82, 108, o.a, { g: 1, t: 10.5 });
    if (o.m) h += t(152, 28, o.m, { g: 1 });
    if (o.P) h += fl(gx, gy, gx, gy + 44, { c: R, w: 3, k: 10 }) + t(gx + 6, gy + 44, o.P, { g: 1, c: rq(o.P, R) });
    if (o.N) { const e = S(0, 58); h += fl(cx, cy, e[0], e[1], { c: B, w: 3, k: 10 }) + t(e[0] - 6, e[1] + 4, o.N, { a: "end", g: 1, c: rq(o.N, B) }); }
    if (o.T) { const a = S(30), e = S(74); h += fl(a[0], a[1], e[0], e[1], { c: B, w: 3, k: 10 }) + t(192, 80, o.T, { a: "middle", g: 1, c: rq(o.T, B) }); }
    if (o.F) { const a = S(-72, 12), e = S(-30, 12); h += fl(a[0], a[1], e[0], e[1], { c: R, w: 3, k: 10 }) + t(84, 64, o.F, { a: "end", g: 1, c: rq(o.F, R) }); }
    if (o.cable) { const a = S(26, 15), e = S(70, 15), f = S(96, 15); h += l(a[0], a[1], f[0], f[1], { w: 1.6 }) + fl(a[0], a[1], e[0], e[1], { c: R, w: 3, k: 10 }) + t(234, 22, o.cable, { g: 1, c: rq(o.cable, R) }); }
    return h + lignes(262, 38, o.L) + `</svg>`; };
  // Un frein à disque, vu par la tranche : le disque, son axe, deux plaquettes qui le serrent. o.N (l'effort de chaque plaquette), o.r (le rayon moyen), o.L.
  D.frein = (o) => svg(400, 132, `Un frein à disque vu par la tranche : deux plaquettes serrent le disque. ${[o.N, o.r].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + bo(175, 14, 10, 98, { r: 2, f: GRIS, fo: 0.8 }) + l(120, 112, 250, 112, { w: 1, d: "9 3 2 3" })
    + bo(157, 22, 16, 30, { r: 2, f: "var(--d-w, #fff)", w: 2 }) + bo(187, 22, 16, 30, { r: 2, f: "var(--d-w, #fff)", w: 2 }) + fl(110, 28, 155, 28, { c: R, w: 3, k: 10 }) + fl(250, 28, 205, 28, { c: R, w: 3, k: 10 }) + (o.N ? t(104, 32, o.N, { a: "end", g: 1, c: rq(o.N, R) }) + t(256, 32, "N", { g: 1, c: R }) : "")
    + l(203, 37, 232, 37, { w: 1, d: "3 3" }) + cote(228, 37, 228, 112) + (o.r ? t(234, 76, o.r, { g: 1 }) + t(234, 89, "rayon moyen", { t: 9.5 }) : "") + t(126, 107, "axe de la roue", { t: 9.5, a: "middle" }) + t(112, 66, "disque", { t: 9.5, a: "end" }) + l(116, 63, 173, 63, { w: 0.8 }) + lignes(300, 40, o.L) + `</svg>`;
  // Une roue sur le sol : o.N (la charge, la réaction du sol en bleu), o.T (l'effort du sol sur la roue, le long du sol), o.C (le couple sur la roue), o.d (son diamètre), o.L.
  D.roue = (o) => svg(400, 140, `Une roue sur le sol. ${[o.d ? "Diamètre : " + o.d : "", o.N, o.T, o.C].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + hachures(20, 250, 112) + rond(130, 68, 44, { f: "var(--d-w, #fff)", w: 2.6 }) + rond(130, 68, 38, { w: 1 }) + rond(130, 68, 4, { f: "currentColor" })
    + (o.N ? fl(130, 112, 130, 76, { c: B, w: 3, k: 10 }) + t(80, 104, o.N, { a: "end", g: 1, c: rq(o.N, B) }) : "") + (o.T ? fl(130, 112, 190, 112, { c: R, w: 3, k: 10 }) + t(162, 135, o.T, { a: "middle", g: 1, c: rq(o.T, R) }) : "")
    + (o.C ? che("M108 47 A30 30 0 0 1 152 47", { c: R, w: 2.6 }) + `<polygon points="154,50 143,47 150,39" fill="${R}"/>` + t(130, 15, o.C, { a: "middle", g: 1, c: rq(o.C, R) }) : "") + (o.d ? cote(204, 24, 204, 112) + t(210, 64, o.d, { g: 1 }) + t(210, 77, "diamètre", { t: 9.5 }) : "") + lignes(282, 40, o.L) + `</svg>`;

  /* ---------- Terminale, séquence 11 : dynamique (PFD, inertie, énergie cinétique) (1er décembre) ---------- */
  const AC = "var(--d-m, #6741d9)";   // l'accélération : en violet, pour ne pas la confondre avec la vitesse (en bleu)
  // Une rame de métro sur ses rails : o.m (écrit dans la caisse), o.v (la vitesse, flèche bleue), o.F (l'effort des moteurs ; o.frein : il la retient), o.L (lignes à droite).
  D.rame = (o) => svg(410, 112, `Une rame de métro sur ses rails. ${[o.m, o.v, o.F].concat(o.L || []).filter(Boolean).join(". ")}.`, 460) +
    l(10, 92, 262, 92, { w: 2.6 }) + Array.from({ length: 18 }, (_, i) => l(14 + i * 14, 97, 22 + i * 14, 97, { w: 3, o: 0.4 })).join("") +
    che("M50 80 V44 Q50 36 58 36 H200 Q211 36 214 48 L217 80 Z", { f: GRIS, fo: 0.6 }) +
    [62, 86, 110, 134, 158, 182].map((x) => bo(x, 42, 16, 12, { f: "var(--d-w, #fff)", r: 2, w: 1.2 })).join("") + che("M200 42 H208 L211 54 H200 Z", { f: "var(--d-w, #fff)", w: 1.2 }) +
    [70, 92, 170, 192].map((x) => rond(x, 85, 6.5, { f: "var(--d-w, #fff)", w: 2 })).join("") +
    (o.m ? t(133, 72, o.m, { a: "middle", t: 10.5, g: 1 }) : "") + (o.v ? fl(104, 20, 158, 20, { c: B, w: 2.4 }) + t(164, 24, o.v, { g: 1, c: rq(o.v, B) }) : "") +
    (o.F ? (o.frein ? fl(48, 62, 8, 62, { c: R, w: 3, k: 11 }) + t(6, 108, o.F, { g: 1, c: rq(o.F, R) }) : fl(219, 62, 262, 62, { c: R, w: 3, k: 11 }) + t(222, 52, o.F, { g: 1, c: rq(o.F, R) })) : "") +
    lignes(o.F && !o.frein ? 294 : 274, 40, o.L) + `</svg>`;
  // Une cabine d'ascenseur pendue à son câble : o.m (dans la cabine), o.T (la tension du câble, vers le haut), o.P (le poids, vers le bas), en rouge ;
  // o.v ("haut" ou "bas" : la vitesse, flèche bleue à gauche), o.a (l'accélération, flèche violette à droite, son texte ; o.aBas : vers le bas), o.L (lignes à droite).
  D.cabine = (o) => svg(400, 150, `Une cabine d'ascenseur pendue à son câble. ${[o.m, o.T, o.P, o.v ? "elle va vers le " + o.v : "", o.a].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) +
    bo(80, 0, 60, 6, { f: GRIS, fo: 0.85, r: 1, w: 1 }) + l(110, 6, 110, 46, { w: 2 }) + bo(76, 46, 68, 62, { f: "var(--d-j, #fff3bf)", fo: 0.9, w: 2 }) + t(110, 64, "cabine", { a: "middle", t: 10.5 }) + (o.m ? t(110, 86, o.m, { a: "middle", g: 1 }) : "") +
    (o.T ? fl(110, 46, 110, 12, { c: R, w: 3, k: 10 }) + t(118, 26, o.T, { g: 1, c: rq(o.T, R) }) : "") + (o.P ? fl(110, 108, 110, 146, { c: R, w: 3, k: 10 }) + t(118, 136, o.P, { g: 1, c: rq(o.P, R) }) : "") +
    (o.v ? (o.v === "bas" ? fl(62, 56, 62, 98, { c: B, w: 2.4 }) : fl(62, 98, 62, 56, { c: B, w: 2.4 })) + t(54, 81, "v", { a: "end", g: 1, c: B, t: 12 }) : "") +
    (o.a ? (o.aBas ? fl(158, 56, 158, 98, { c: AC, w: 2.4 }) : fl(158, 98, 158, 56, { c: AC, w: 2.4 })) + t(166, 81, o.a, { g: 1, c: rq(o.a, AC) }) : "") + lignes(258, 44, o.L) + `</svg>`;
  // Le chariot d'un pont roulant, qui roule sous sa poutre, et la charge pendue au câble : o.m (dans la charge) ; o.F (la traction, vers l'avant), o.Fr (la résistance, vers l'arrière), en rouge ;
  // o.v (la vitesse, en bleu), o.a (l'accélération, en violet), sous la charge ; o.N (le moteur du chariot et sa vitesse) ; o.L (lignes à droite).
  D.pontRoulant = (o) => { const F = [o.v && [o.v, B], o.a && [o.a, AC]].filter(Boolean);
    return svg(410, 122 + F.length * 16, `Le chariot d'un pont roulant, sous sa poutre, et la charge pendue au câble. ${[o.m, o.F, o.Fr, o.v, o.a, o.N].concat(o.L || []).filter(Boolean).join(". ")}.`, 460) +
      bo(10, 8, 250, 12, { f: GRIS, fo: 0.85, r: 1 }) + t(14, 34, "poutre", { t: 9.5 }) + rond(106, 25, 5, { f: "var(--d-w, #fff)", w: 1.8 }) + rond(154, 25, 5, { f: "var(--d-w, #fff)", w: 1.8 }) + bo(92, 30, 76, 26, { f: GRIS, fo: 0.6 }) +
      (o.N ? t(118, 47, "chariot", { a: "middle", t: 10 }) + rond(152, 43, 9, { f: "var(--d-w, #fff)" }) + t(152, 47, "M", { a: "middle", g: 1, t: 10 }) + t(176, 47, o.N, { g: 1, c: rq(o.N, B) }) : t(130, 47, "chariot", { a: "middle", t: 10 })) +
      l(130, 56, 130, 78, { w: 2 }) + bo(100, 78, 60, 32, { f: "var(--d-j, #fff3bf)", fo: 0.9, w: 2 }) + (o.m ? t(130, 98, o.m, { a: "middle", g: 1 }) : "") +
      (o.F ? fl(170, 43, 214, 43, { c: R, w: 3, k: 10 }) + t(218, 47, o.F, { g: 1, c: rq(o.F, R) }) : "") + (o.Fr ? fl(90, 43, 46, 43, { c: R, w: 3, k: 10 }) + t(12, 62, o.Fr, { g: 1, c: rq(o.Fr, R) }) : "") +
      F.map(([s, c], i) => fl(100, 126 + i * 16, 152, 126 + i * 16, { c, w: 2.4 }) + t(158, 130 + i * 16, s, { g: 1, c: rq(s, c) })).join("") + lignes(274, 40, o.L) + `</svg>`; };
  // Un solide qui tourne autour de son axe, pour son moment d'inertie. o.forme :
  //   "points" : o.n masses (o.m : chacune) à la distance o.d de l'axe, vues de dessus (un manège) ;
  //   "cylindre" : plein, couché, o.D son diamètre ; o.e : son épaisseur (c'est un disque) ;   "sphere" : pleine, o.D son diamètre ;
  //   "creux" : une couronne, o.De et o.Di ses diamètres extérieur et intérieur (ou o.R1 et o.R2 : ses rayons) ;   "pave" : o.A et o.B ses côtés, l'axe parallèle à la 3e arête ;
  //   "deux" : le même tambour, rayon × o.k (o.J1, o.J2) ;   "pleinCouronne" : un disque plein et une couronne de même masse.
  // o.m : la masse ; o.L : lignes à droite.
  D.inertie = (o) => { const f = o.forme, axe = (x1, y1, x2, y2) => l(x1, y1, x2, y2, { w: 1, d: "9 3 2 3" }), ext = (x1, y1, x2, y2) => l(x1, y1, x2, y2, { w: 1, o: 0.55 });
    let h = "", H = 140, xL = 214, yL = 40, nom = "";
    if (f === "points") { const n = Math.max(1, Math.min(+o.n || 1, 12)), cx = 100, cy = 72, r = 54, pt = (i) => [cx + r * Math.cos(2 * Math.PI * i / n), cy - r * Math.sin(2 * Math.PI * i / n)];
      nom = n > 1 ? `${n} masses ponctuelles qui tournent autour d'un axe, vues de dessus` : "une masse ponctuelle qui tourne autour d'un axe";
      h = (n > 1 ? rond(cx, cy, r, { w: 1, d: "4 4" }) : "") +
        Array.from({ length: n }, (_, i) => `<circle cx="${pt(i)[0].toFixed(1)}" cy="${pt(i)[1].toFixed(1)}" r="6.5" fill="${O}" stroke="${AM}" stroke-width="1.5"/>`).join("") +
        rond(cx, cy, 5, { f: "var(--d-w, #fff)", w: 2 }) + rond(cx, cy, 1.5, { f: "currentColor" }) + t(cx - 9, cy + 20, "axe", { t: 9.5, a: "end" }) + cote(cx, cy + 0.01, cx + r - 7, cy) +
        (o.d ? t(cx + r / 2, cy - 7, o.d, { a: "middle", g: 1 }) : "") + (o.m ? t(cx + r + 4, cy + 22, o.m, { g: 1 }) : ""); }
    else if (f === "cylindre") { const lg = o.e ? 26 : 84, x0 = 104 - lg / 2, x1 = x0 + lg;
      nom = o.e ? "un disque plein (un cylindre court)" : "un cylindre plein, couché, qui tourne autour de son axe";
      h = che(`M${x0} 30 H${x1} A14 40 0 0 1 ${x1} 110 H${x0} A14 40 0 0 1 ${x0} 30 Z`, { f: GRIS, fo: 0.5, w: 1.6 }) + `<ellipse cx="${x1}" cy="70" rx="14" ry="40" fill="${GRIS}" fill-opacity="0.9" stroke="currentColor" stroke-width="1.6"/>` +
        axe(x0 - 30, 70, x1 + 21, 70) + (o.m ? t(104, 20, o.m, { a: "middle", g: 1 }) : "");
      if (o.D) h += ext(x1, 30, x1 + 30, 30) + ext(x1, 110, x1 + 30, 110) + cote(x1 + 26, 30, x1 + 26, 110) + t(x1 + 32, 74, o.D, { g: 1 });
      if (o.e) { h += ext(x0, 110, x0, 128) + ext(x1, 110, x1, 128) + cote(x0, 124, x1, 124) + t((x0 + x1) / 2, 138, o.e, { a: "middle", g: 1 }); H = 144; }
      xL = o.D ? x1 + 100 : x1 + 40; }
    else if (f === "sphere") { nom = "une sphère pleine qui tourne autour d'un axe passant par son centre";
      h = rond(104, 72, 46, { f: GRIS, fo: 0.55, w: 1.8 }) + `<ellipse cx="104" cy="72" rx="46" ry="12" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/>` + axe(104, 12, 104, 132) +
        (o.D ? ext(58, 72, 58, 136) + ext(150, 72, 150, 136) + cote(58, 132, 150, 132) + t(104, 147, o.D, { a: "middle", g: 1 }) : "") + (o.m ? t(146, 28, o.m, { g: 1 }) : "");
      H = 152; xL = 226; }
    else if (f === "creux") { const cx = 100, cy = 76, Re = 50, Ri = 33, an = (r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
      nom = "une couronne (un cylindre creux) vue de face";
      h = `<path d="${an(Re)} ${an(Ri)}" fill="${GRIS}" fill-opacity="0.75" fill-rule="evenodd" stroke="currentColor" stroke-width="1.6"/>` + rond(cx, cy, 2.5, { f: "currentColor" }) + (o.m ? t(cx, 17, o.m, { a: "middle", g: 1 }) : "");
      if (o.De) { h += ext(cx - Re, cy, cx - Re, 144) + ext(cx + Re, cy, cx + Re, 144) + cote(cx - Re, 140, cx + Re, 140) + t(cx, 156, "Ø ext. " + o.De, { a: "middle", g: 1 }); H = 162; }
      if (o.Di) h += cote(cx - Ri, cy, cx + Ri, cy) + t(cx, cy - 8, "Ø int.", { a: "middle", t: 10 }) + t(cx, cy + 20, o.Di, { a: "middle", g: 1 });
      if (o.R1) h += fl(cx, cy, 138.3, 43.9, { w: 1.6, k: 7 }) + t(142, 40, o.R1, { g: 1 }) + fl(cx, cy, cx, cy + Ri, { w: 1.6, k: 7 }) + t(cx + 6, cy + 25, o.R2, { g: 1 });
      xL = 176; }
    else if (f === "pave") { const x0 = 56, y0 = 56, w = 92, hh = 58, dx = 34, dy = -24, cx = x0 + w / 2, cy = y0 + hh / 2;
      nom = "un parallélépipède qui tourne autour d'un axe passant par son centre";
      h = che(`M${x0} ${y0} L${x0 + dx} ${y0 + dy} H${x0 + w + dx} L${x0 + w} ${y0} Z`, { f: GRIS, fo: 0.35 }) + che(`M${x0 + w} ${y0} L${x0 + w + dx} ${y0 + dy} V${y0 + hh + dy} L${x0 + w} ${y0 + hh} Z`, { f: GRIS, fo: 0.7 }) +
        bo(x0, y0, w, hh, { f: GRIS, fo: 0.5, r: 0 }) + axe(cx - 1.1 * dx, cy - 1.1 * dy, cx + 2.2 * dx, cy + 2.2 * dy) + rond(cx, cy, 2.5, { f: "currentColor" }) +
        (o.A ? cote(x0, y0 + hh + 12, x0 + w, y0 + hh + 12) + t(cx, y0 + hh + 27, o.A, { a: "middle", g: 1 }) : "") + (o.B ? cote(x0 - 12, y0, x0 - 12, y0 + hh) + t(x0 - 18, cy + 4, o.B, { a: "end", g: 1 }) : "") +
        t(190, 28, "axe ∥ à la", { t: 10 }) + t(190, 41, "3e arête", { t: 10 });
      H = 148; xL = 262; }
    else if (f === "deux") { const k = Math.min(Math.max(+String(o.k || 2).replace(",", ".") || 2, 1.2), 3), r2 = Math.round(18 * k), c2 = 104 + r2;
      nom = `deux tambours de même masse, vus de face : le second a un rayon ${o.k} fois plus grand`;
      h = rond(52, 72, 18, { f: GRIS, fo: 0.6, w: 1.6 }) + rond(c2, 72, r2, { f: GRIS, fo: 0.6, w: 1.6 }) + fl(52, 72, 70, 72, { w: 1.4, k: 6 }) + t(60, 66, "R", { a: "middle", g: 1, t: 10.5 }) +
        fl(c2, 72, c2 + r2, 72, { w: 1.4, k: 6 }) + t(c2, 72 - r2 - 7, "R × " + o.k, { a: "middle", g: 1, t: 10.5 }) + (o.J1 ? t(52, 142, o.J1, { a: "middle", g: 1 }) : "") + (o.J2 ? t(c2, 142, o.J2, { a: "middle", g: 1 }) : "");
      H = 150; xL = c2 + r2 + 18; }
    else if (f === "pleinCouronne") { nom = "un disque plein et une couronne de même masse et de même diamètre";
      h = rond(60, 70, 40, { f: GRIS, fo: 0.7, w: 1.6 }) + rond(60, 70, 3, { f: "currentColor" }) +
        `<path d="M130 70 a40 40 0 1 0 80 0 a40 40 0 1 0 -80 0 Z M142 70 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 Z" fill="${GRIS}" fill-opacity="0.9" fill-rule="evenodd" stroke="currentColor" stroke-width="1.6"/>` +
        che("M170 42 V98 M142 70 H198", { w: 2 }) + rond(170, 70, 7, { f: "var(--d-w, #fff)", w: 1.6 }) + t(60, 128, "disque plein", { a: "middle", g: 1 }) + t(170, 128, "couronne", { a: "middle", g: 1 });
      xL = 232; }
    return svg(400, Math.max(H, yL + (o.L || []).length * 17 + 4), `${nom}. ${[o.m, o.d, o.D, o.e, o.De, o.Di, o.A, o.B, o.J1, o.J2].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) + h + lignes(xL, yL, o.L) + `</svg>`; };

  /* ---------- Terminale, robot sumo : adhérence, statique, exigences (1er décembre) ---------- */
  // Le robot sumo vu de côté : deux roues motrices à l'arrière (contact M), la roue folle à l'avant (contact F), la lame devant, le centre de gravité G.
  // o.e (l'empattement, coté au-dessus), o.d (de l'axe des roues à G), o.xG (d / e, pour placer G ; 0,35 par défaut) ; o.P (le poids, en rouge) ;
  // o.Nr, o.Nb (le sol sur les roues et sur la roue folle, en bleu, sous les contacts) ; o.T (le sol pousse les roues vers l'avant, en rouge) ;
  // o.F et o.hc (l'adversaire pousse la lame, à la hauteur h_c) ; o.AB (les contacts nommés M et F) ;
  // o.dyna (le robot pousse un dynamomètre fixé à un support : ce qu'il indique) ; o.balance (les roues sur une balance, la roue folle sur une cale : ce qu'indique la balance) ;
  // o.a (l'accélération, flèche violette au-dessus ; o.aRecul : vers l'arrière, il freine) ; o.hG (la hauteur de G, cotée) ; o.trott (une trottinette : deux roues, le plateau, la potence) ; o.L (lignes).
  D.sumo = (o) => { const xA = 60, xB = 210, yS = 112, bal = !!o.balance, sol = bal ? 126 : yS, yG = 75,
      xG = +(xA + 150 * Math.min(0.6, Math.max(0.08, o.xG == null || isNaN(o.xG) ? 0.35 : +o.xG))).toFixed(1),
      hpx = Math.min(46, Math.max(18, (parseFloat(String(o.hc || "").replace(/[^\d,]/g, "").replace(",", ".")) || 24) * 1.25)), yF = +(yS - hpx).toFixed(1), xLame = +(226 + 16 * (yF - 60) / 46).toFixed(1),
      N = o.Nr || o.Nb, H = N ? 152 : bal ? 150 : o.T ? 130 : 124;
    let h = svg(420, H, `${o.trott ? "Une trottinette vue de côté : la roue arrière motrice, la roue avant" : "Le robot sumo vu de côté : deux roues motrices à l'arrière, une roue folle à l'avant, la lame devant"}${o.dyna ? ", qui pousse un dynamomètre fixé à un support" : ""}${bal ? " ; les roues motrices sont posées sur une balance, la roue folle sur une cale" : ""}. ${[o.e, o.d, o.hG, o.P, o.Nr, o.Nb, o.T, o.a, o.F, o.hc, o.dyna, o.balance].concat(o.L || []).filter(Boolean).join(". ")}.`, 470);
    h += hachures(10, o.hc ? 320 : o.dyna ? 316 : 292, sol) + (bal ? bo(30, 112, 60, 14, { f: "var(--d-w, #fff)", r: 2 }) + t(60, 123, o.balance, { a: "middle", g: 1, t: 10, c: B }) + t(60, 146, "balance", { a: "middle", t: 9.5 }) + bo(198, 112, 24, 14, { f: GRIS, fo: 0.5, r: 1 }) + t(210, 146, "cale", { a: "middle", t: 9.5 }) : "");
    h += (o.trott ? bo(46, 87, 180, 7, { f: GRIS, fo: 0.85, r: 2 }) + l(216, 88, 202, 28, { w: 3 }) + l(190, 28, 214, 28, { w: 3 }) + rond(xB, 94, 18, { f: "var(--d-w, #fff)", w: 2.4 }) + rond(xB, 94, 3, { f: "currentColor" })
        : bo(36, 58, 190, 34, { f: GRIS, fo: 0.6 }) + che("M226 60 L242 106 H226 Z", { f: GRIS, fo: 0.9 }) + l(xB, 92, xB, 100, { w: 2 }) + rond(xB, 106, 6, { f: "var(--d-w, #fff)", w: 1.8 })) +
      rond(xA, 94, 18, { f: "var(--d-w, #fff)", w: 2.4 }) + rond(xA, 94, 3, { f: "currentColor" }) + rond(xG, yG, 5, { f: "var(--d-w, #fff)", w: 1.6 }) + l(xG - 5, yG, xG + 5, yG, { w: 1 }) + l(xG, yG - 5, xG, yG + 5, { w: 1 }) + t(xG - 8, yG - 6, "G", { a: "end", g: 1, t: 10.5 });
    if (o.bord) h += bo(256, yS - 5, 34, 5, { f: "var(--d-w, #fff)", r: 0, w: 1.2 }) + l(292, yS, 292, yS + 16, { w: 2 }) + t(273, yS - 10, "bordure", { a: "middle", t: 9.5 });
    if (o.AB) h += t(xA - 21, yS - 3, "M", { a: "end", g: 1, t: 10.5 }) + t(xB - 12, yS - 3, "F", { a: "end", g: 1, t: 10.5 });
    if (o.e) h += l(xA, 26, xA, 76, { w: 1, d: "3 3", o: 0.6 }) + l(xB, 26, xB, 99, { w: 1, d: "3 3", o: 0.6 }) + cote(xA, 30, xB, 30) + t((xA + xB) / 2, 24, o.e, { a: "middle", g: 1 });
    if (o.d) h += l(xA, 44, xA, 76, { w: 1, d: "3 3", o: 0.6 }) + l(xG, 44, xG, yG - 6, { w: 1, d: "3 3", o: 0.6 }) + cote(xA, 48, xG, 48) + (xG - xA < 64 ? t(xG + 6, 53, o.d, { g: 1 }) : t((xA + xG) / 2, 42, o.d, { a: "middle", g: 1 }));
    if (o.P) h += fl(xG, yG + 6, xG, 110, { c: R, w: 3, k: 10 }) + t(xG + 7, 106, o.P, { g: 1, c: rq(o.P, R) });
    if (o.Nr) h += fl(xA, sol + 34, xA, sol + 2, { c: B, w: 3, k: 10 }) + t(xA + 7, sol + 30, o.Nr, { g: 1, c: rq(o.Nr, B) });
    if (o.Nb) h += fl(xB, sol + 34, xB, sol + 2, { c: B, w: 3, k: 10 }) + t(xB + 7, sol + 30, o.Nb, { g: 1, c: rq(o.Nb, B) });
    if (o.T) h += fl(xA, sol + 6, xA + 56, sol + 6, { c: R, w: 3, k: 10 }) + `<g stroke="var(--d-w, #fff)" stroke-width="3.5" style="paint-order:stroke">${t(xA + 62, sol + 10, o.T, { g: 1, c: rq(o.T, R) })}</g>`;   // un liseré blanc : le texte reste lisible sur les hachures
    if (o.F) h += fl(300, yF, xLame + 2, yF, { c: R, w: 3, k: 10 }) + t(250, yF - 7, o.F, { g: 1, c: rq(o.F, R) });
    if (o.hc) h += cote(312, yF, 312, yS) + t(318, (yF + yS) / 2 + 4, o.hc, { g: 1 });
    if (o.a) h += (o.aRecul ? fl(290, 46, 234, 46, { c: AC, w: 2.4 }) : fl(234, 46, 290, 46, { c: AC, w: 2.4 })) + t(234, 38, o.a, { g: 1, c: rq(o.a, AC) });
    if (o.hG) h += l(xG + 5, yG, xG + 16, yG, { w: 1, o: 0.6 }) + cote(xG + 12, yG, xG + 12, yS) + t(xG + 18, 100, o.hG, { g: 1 });
    if (o.dyna) h += che("M243 84 H256 M296 84 H314", { w: 2 }) + bo(256, 74, 40, 20, { f: "var(--d-w, #fff)", r: 3 }) + `<path d="M261 84 l3 -6 l4 12 l4 -12 l4 12 l4 -12 l4 12 l3 -6" fill="none" stroke="currentColor" stroke-width="1.3"/>` +
      l(314, 62, 314, sol, { w: 3 }) + Array.from({ length: 4 }, (_, i) => l(314, 70 + i * 12, 322, 64 + i * 12, { w: 1, o: 0.5 })).join("") + t(276, 68, o.dyna, { a: "middle", g: 1, c: B }) + t(276, 106, "dynamomètre", { a: "middle", t: 9.5 });
    return h + lignes(o.dyna ? 14 : 300, o.dyna ? 20 : o.a ? 62 : 24, o.L, { pas: o.dyna ? 15 : 17 }) + `</svg>`; };
  // Le robot vu de dessus, dans le carré que permet le règlement : o.dims (« 225 × 170 mm »), o.lim (le côté du carré, 200 par défaut), o.L (lignes à droite).
  D.encombrement = (o) => { const v = String(o.dims).split("×").map((x) => parseFloat(x.replace(/[^\d,]/g, "").replace(",", ".")) || 200), k = 0.5, x0 = 64, y0 = 16, c = (o.lim || 200) * k, w = v[0] * k, hh = v[1] * k, yb = y0 + Math.max(c, hh);
    return svg(400, yb + 34, `Le robot vu de dessus : ${v[0]} mm sur ${v[1]} mm. En pointillés, le carré de ${o.lim || 200} mm de côté que permet le règlement. ${(o.L || []).join(". ")}.`, 450) +
      bo(x0, y0, c, c, { d: "5 4", w: 1.2, r: 0 }) + bo(x0, y0, w, hh, { f: GRIS, fo: 0.6, r: 6 }) +
      cote(x0, yb + 10, x0 + w, yb + 10) + t(x0 + w / 2, yb + 26, v[0] + " mm", { a: "middle", g: 1 }) + cote(x0 - 12, y0, x0 - 12, y0 + hh) + t(x0 - 18, y0 + hh / 2 + 4, v[1] + " mm", { a: "end", g: 1 }) +
      lignes(Math.max(x0 + w, x0 + c) + 18, 34, o.L) + `</svg>`; };

  /* ---------- Terminale, robot sumo : commande, capteurs, programme ---------- */
  // Un convertisseur analogique-numérique : la tension d'entrée (o.Ue), le nombre de bits (o.bits), la référence (o.Vref), la valeur lue (o.N) ; o.L : lignes à droite.
  D.can = (o) => svg(400, 104, `Un convertisseur analogique-numérique (CAN). ${[o.Ue, o.bits, o.Vref, o.N].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) +
    fl(16, 50, 118, 50, { c: B, w: 2.4 }) + (o.Ue ? t(20, 42, o.Ue, { g: 1, c: rq(o.Ue, B) }) : "") + t(20, 66, "tension", { t: 9.5 }) + bo(120, 24, 96, 52, { f: GRIS, fo: 0.6 }) +
    t(168, 46, "CAN", { a: "middle", g: 1, t: 13 }) + (o.bits ? t(168, 64, o.bits, { a: "middle", g: 1, c: rq(o.bits) }) : "") + fl(216, 50, 296, 50, { c: V, w: 2.4 }) +
    (o.N ? t(222, 42, o.N, { g: 1, c: rq(o.N, V) }) : "") + t(222, 66, "nombre lu", { t: 9.5 }) + (o.Vref ? t(168, 94, o.Vref, { a: "middle", g: 1 }) : "") + lignes(306, 30, o.L) + `</svg>`;
  // Les valeurs lues par le capteur de ligne, sur la règle de 0 à 1023 : o.noir, o.blanc, o.seuil ; o.bas : une ligne dessous.
  D.seuil = (o) => { const nbx = (v) => parseFloat(String(v).replace(/[^\d,]/g, "").replace(",", ".")) || 0, X = (n) => +(30 + 340 * Math.min(1, Math.max(0, n / 1023))).toFixed(1), xn = X(nbx(o.noir)), xs = X(nbx(o.seuil)), xb = X(nbx(o.blanc));
    return svg(400, 116, `Les valeurs lues par le capteur de ligne, de 0 à 1023. Noir : ${o.noir}. Seuil : ${o.seuil}. Blanc : ${o.blanc}.`, 450) + l(30, 60, 370, 60, { w: 2 }) + t(30, 78, "0", { a: "middle", t: 9.5 }) + t(370, 78, "1023", { a: "middle", t: 9.5 }) +
      l(xn, 52, xn, 68, { w: 2.4 }) + t(xn, 84, "noir : " + o.noir, { a: "middle", g: 1 }) + l(xb, 52, xb, 68, { w: 2.4 }) + t(xb, 30, "blanc : " + o.blanc, { a: "middle", g: 1 }) +
      l(xs, 48, xs, 72, { c: R, w: 2.6 }) + t(xs, 44, "seuil : " + o.seuil, { a: "middle", g: 1, c: R }) + (o.bas ? t(200, 108, o.bas, { a: "middle", g: 1, t: 12 }) : "") + `</svg>`; };
  // Le capteur à ultrasons du robot et l'adversaire : la salve part, l'écho revient. o.d (la distance), o.t (la durée de l'aller-retour), o.c (la vitesse du son), o.L (lignes dessous).
  D.ultrason = (o) => { const L = o.L || [];
    return svg(420, L.length ? 130 + L.length * 16 : 124, `Le capteur à ultrasons du robot envoie une salve vers l'adversaire et reçoit l'écho. ${[o.d, o.t, o.c].concat(L).filter(Boolean).join(". ")}.`, 470) +
      bo(16, 46, 76, 44, { f: GRIS, fo: 0.6 }) + t(54, 72, "robot", { a: "middle", t: 10 }) + rond(98, 58, 6, { f: "var(--d-w, #fff)", w: 1.6 }) + rond(98, 78, 6, { f: "var(--d-w, #fff)", w: 1.6 }) +
      bo(316, 36, 60, 54, { f: "var(--d-p, #ffe3e3)", fo: 0.9 }) + t(346, 67, "adversaire", { a: "middle", t: 9.5 }) +
      fl(106, 58, 314, 58, { c: B, w: 2, d: "6 4" }) + t(210, 52, "salve", { a: "middle", t: 9.5, c: B }) + fl(314, 78, 106, 78, { c: O, w: 2, d: "6 4" }) + t(210, 92, "écho", { a: "middle", t: 9.5, c: AM }) +
      (o.t ? t(210, 30, o.t, { a: "middle", g: 1 }) : "") + (o.c ? t(16, 30, o.c, { g: 1, t: 10 }) : "") + l(104, 96, 104, 112, { w: 1, o: 0.6 }) + l(316, 92, 316, 112, { w: 1, o: 0.6 }) + cote(104, 106, 316, 106) +
      (o.d ? t(210, 120, o.d, { a: "middle", g: 1 }) : "") + L.map((s, i) => t(16, 140 + i * 16, s, { g: 1 })).join("") + `</svg>`; };

  /* ---------- Terminale, séquence 9 : composants de commutation (1er décembre) ---------- */
  // Un transistor NPN en commutation : V_CC en haut, la charge (o.charge : "lampe", "bobine" ou "R") entre V_CC et le collecteur, l'émetteur à la masse,
  // la base par R_B depuis la sortie d'une carte. Textes : o.VCC, o.Rc (la charge), o.Vcmd (la sortie de la carte), o.RB, o.IB, o.IC, o.IE, o.VCE, o.VBE, o.L (lignes à droite).
  D.transistor = (o) => { const ch = o.charge || "lampe", cx = 200, cy = 104;
    const charge = ch === "bobine" ? bo(cx - 14, 32, 28, 26, { f: GRIS, fo: 0.8, r: 1 }) + l(cx - 14, 58, cx + 14, 32, { w: 1 })
      : ch === "R" ? bo(cx - 8, 30, 16, 30, { f: "var(--d-w, #fff)", r: 1 }) : rond(cx, 45, 12, { f: "var(--d-w, #fff)", w: 1.8 }) + l(cx - 8.5, 36.5, cx + 8.5, 53.5, { w: 1.4 }) + l(cx - 8.5, 53.5, cx + 8.5, 36.5, { w: 1.4 });
    return svg(420, 170, `Un transistor NPN en commutation : la charge (${ch}) entre V_CC et le collecteur, l'émetteur à la masse, la base commandée par une carte à travers R_B. ${[o.VCC, o.Rc, o.Vcmd, o.RB, o.IB, o.IC, o.IE, o.VCE, o.VBE].concat(o.L || []).filter(Boolean).join(". ")}.`, 470) +
      l(cx - 40, 14, cx + 40, 14, { w: 2.4 }) + (o.VCC ? t(cx + 46, 18, o.VCC, { g: 1 }) : t(cx + 46, 18, "V_CC", { g: 1 })) + l(cx, 14, cx, ch === "lampe" ? 33 : 30, { w: 1.6 }) + charge + l(cx, ch === "lampe" ? 57 : 58, cx, 84, { w: 1.6 }) +
      (o.Rc ? t(cx - 20, 50, o.Rc, { a: "end", g: 1 }) : "") + rond(cx - 4, cy, 20, { f: "var(--d-w, #fff)", w: 1.6 }) + l(cx - 12, cy - 12, cx - 12, cy + 12, { w: 2.6 }) +
      l(cx - 12, cy - 5, cx, 84, { w: 1.6 }) + l(cx - 12, cy + 5, cx, 124, { w: 1.6 }) + `<polygon points="${cx},124 ${cx - 8},121 ${cx - 4},115" fill="currentColor"/>` + l(cx, 124, cx, 144, { w: 1.6 }) +
      l(cx - 10, 144, cx + 10, 144, { w: 2 }) + l(cx - 6, 148, cx + 6, 148, { w: 1.5 }) + l(cx - 2.5, 152, cx + 2.5, 152, { w: 1.5 }) +
      l(cx - 34, cy, cx - 12, cy, { w: 1.6 }) + bo(cx - 84, cy - 6, 34, 12, { f: "var(--d-w, #fff)", r: 1 }) + l(cx - 50, cy, cx - 34, cy, { w: 1.6 }) + l(cx - 124, cy, cx - 84, cy, { w: 1.6 }) +
      bo(16, cy - 16, 62, 32, { f: GRIS, fo: 0.6 }) + t(47, cy + 4, "carte", { a: "middle", t: 10 }) + (o.Vcmd ? t(47, cy + 30, o.Vcmd, { a: "middle", g: 1 }) : "") +
      t(cx - 67, cy - 12, o.RB || "R_B", { a: "middle", g: 1 }) + (o.IB ? fl(cx - 46, cy + 8, cx - 22, cy + 8, { c: B, w: 2, k: 7 }) + t(cx - 60, cy + 24, o.IB, { a: "middle", g: 1, c: rq(o.IB, B) }) : "") +
      (o.IC ? fl(cx + 10, 62, cx + 10, 80, { c: B, w: 2, k: 7 }) + t(cx + 16, 75, o.IC, { g: 1, c: rq(o.IC, B) }) : "") + (o.IE ? fl(cx + 10, 126, cx + 10, 142, { c: B, w: 2, k: 7 }) + t(cx + 16, 140, o.IE, { g: 1, c: rq(o.IE, B) }) : "") +
      (o.VCE ? t(cx + 26, cy + 4, o.VCE, { g: 1 }) : "") + (o.VBE ? t(cx - 70, 156, o.VBE, { a: "middle", g: 1 }) : "") + lignes(316, 34, o.L) + `</svg>`; };
  // Un circuit série : la source o.E (à gauche) et des éléments sur le fil du haut, o.el = [[sorte, texte], …] (sorte : "R", "diode", "del", "bobine", "lampe") ; o.I : le courant ; o.L : lignes à droite.
  D.serie = (o) => { const E = o.el || [], n = E.length, X = (i) => (n === 1 ? 175 : 110 + i * (140 / (n - 1))), y = 30;
    const sym = (k, x) => k === "R" ? bo(x - 18, y - 7, 36, 14, { f: "var(--d-w, #fff)", r: 1 }) : k === "bobine" ? bo(x - 16, y - 10, 32, 20, { f: GRIS, fo: 0.8, r: 1 }) + l(x - 16, y + 10, x + 16, y - 10, { w: 1 })
      : k === "lampe" ? rond(x, y, 11, { f: "var(--d-w, #fff)", w: 1.8 }) + l(x - 7.8, y - 7.8, x + 7.8, y + 7.8, { w: 1.4 }) + l(x - 7.8, y + 7.8, x + 7.8, y - 7.8, { w: 1.4 })
      : `<polygon points="${x - 9},${y - 10} ${x - 9},${y + 10} ${x + 8},${y}" fill="var(--d-w, #fff)" stroke="currentColor" stroke-width="1.6"/>` + l(x + 8, y - 10, x + 8, y + 10, { w: 2.4 }) +
        (k === "del" ? fl(x + 2, y - 12, x + 12, y - 22, { w: 1.2, k: 5 }) + fl(x + 8, y - 10, x + 18, y - 20, { w: 1.2, k: 5 }) : "");
    return svg(420, 128, `Un circuit série : une source${o.E ? " (" + o.E + ")" : ""} et ${E.map((e) => e[0] === "R" ? "une résistance" : e[0] === "del" ? "une DEL" : e[0] === "bobine" ? "une bobine" : e[0] === "lampe" ? "une lampe" : "une diode").join(", ")}. ${E.map((e) => e[1]).concat([o.I]).concat(o.L || []).filter(Boolean).join(". ")}.`, 470) +
      che(`M40 ${y + 22} V${y} H310 V104 H40 V${y + 54}`, { w: 1.6 }) + rond(40, y + 38, 16, { f: "var(--d-w, #fff)", w: 1.8 }) + t(40, y + 35, "+", { a: "middle", g: 1, t: 12 }) + t(40, y + 50, "−", { a: "middle", g: 1, t: 12 }) +
      (o.E ? t(64, y + 56, o.E, { g: 1 }) : "") + E.map((e, i) => `<rect x="${X(i) - 20}" y="${y - 3}" width="40" height="6" fill="var(--paper, #fff)" stroke="none"/>` + sym(e[0], X(i)) + (e[1] ? t(X(i), y + 30, e[1], { a: "middle", g: 1, c: rq(e[1]) }) : "")).join("") +
      (o.I ? fl(310, 52, 310, 82, { c: B, w: 2.2, k: 8 }) + t(318, 72, o.I, { g: 1, c: rq(o.I, B) }) : "") + lignes(330, 100, o.L) + `</svg>`; };

  // Un pont en H : T1 et T2 sur le bras gauche, T3 et T4 sur le bras droit (T1 et T3 côté V_CC), le moteur au milieu. o.fermes : les transistors fermés (["T1", "T4"]) ; o.L : lignes à droite.
  D.pontH = (o) => { const F = o.fermes || [], k = (nom, x, y1, y2, g) => { const ferme = F.includes(nom), a = y1 + 12, b = y2 - 12;
      return l(x, y1, x, a, { w: 1.6 }) + l(x, b, x, y2, { w: 1.6 }) + rond(x, a, 2.4, { f: "currentColor" }) + rond(x, b, 2.4, { f: "currentColor" }) + (ferme ? l(x, a, x, b, { w: 2.6, c: B }) : l(x, b, x - 12, a + 4, { w: 2 })) +
        t(g ? x - 16 : x + 16, (y1 + y2) / 2 + 4, nom, { a: g ? "end" : "start", g: 1, c: ferme ? B : undefined }); };
    return svg(400, 150, `Un pont en H : T1 et T2 sur le bras gauche, T3 et T4 sur le bras droit, T1 et T3 côté V_CC, le moteur au milieu. ${F.length ? F.join(" et ") + " fermés" : "Tous ouverts"}. ${(o.L || []).join(". ")}.`, 450) +
      l(80, 18, 240, 18, { w: 2.4 }) + t(246, 22, "V_CC", { g: 1 }) + l(80, 132, 240, 132, { w: 2.4 }) + t(246, 136, "masse", { t: 10 }) +
      k("T1", 100, 18, 70, true) + k("T2", 100, 80, 132, true) + k("T3", 220, 18, 70, false) + k("T4", 220, 80, 132, false) + l(100, 70, 100, 80, { w: 1.6 }) + l(220, 70, 220, 80, { w: 1.6 }) +
      l(100, 75, 146, 75, { w: 1.6 }) + l(174, 75, 220, 75, { w: 1.6 }) + rond(160, 75, 14, { f: GRIS, fo: 0.6, w: 1.8 }) + t(160, 79, "M", { a: "middle", g: 1 }) + lignes(286, 40, o.L) + `</svg>`; };

  /* ---------- Terminale, séquence 9 : l'amplificateur linéaire intégré (ALI) ---------- */
  // Un montage à ALI (triangle : e− en haut, e+ en bas, la sortie à droite). o.m : "nu" (deux entrées libres : ALI seul, comparateur),
  // "suiveur", "noninv", "inv", "add", "sous" ou "hyst". Textes : o.Ve (o.Ve1, o.Ve2), o.R1, o.R2, o.Vs, o.sat ; montages nu et hyst : o.em, o.ep
  // (ce qui arrive sur e− et sur e+) ; o.i1, o.i2 : les courants de l'inverseur ; o.eps : la flèche ε ; o.Ie : [I_e−, I_e+] ; o.A : dans le triangle (sinon ∞) ;
  // o.alim : ["+15 V", "−15 V"] ; o.L : lignes à droite, sous la sortie. Le nom du montage n'est jamais écrit : c'est parfois la question.
  D.ali = (o = {}) => { const m = o.m || "nu";
    const masse = (x, y) => l(x - 8, y, x + 8, y, { w: 2 }) + [0, 1, 2].map((i) => l(x - 4 + i * 6, y + 1, x - 8 + i * 6, y + 6, { w: 1 })).join("");
    const Rh = (cx, y, s, dy) => bo(cx - 20, y - 7, 40, 14, { f: "var(--d-w, #fff)", r: 1 }) + (s ? t(cx, y + dy, s, { a: "middle", g: 1 }) : "");   // résistance couchée, son texte dessus (dy < 0) ou dessous
    const Rv = (x, cy, s, d) => bo(x - 7, cy - 18, 14, 36, { f: "var(--d-w, #fff)", r: 1 }) + (s ? t(d ? x + 12 : x - 12, cy + 4, s, { a: d ? "start" : "end", g: 1 }) : "");   // debout, son texte à gauche (à droite si d)
    const borne = (x, y) => rond(x, y, 3.5, { f: "var(--d-w, #fff)", w: 1.5 }), pt = (x, y) => rond(x, y, 2.6, { f: "currentColor", w: 0 });
    const gauche = (y, s) => borne(80, y) + t(72, y + 4, s, { a: "end", g: 1 });   // une entrée à gauche, son texte devant
    const surPlus = (x) => borne(x, 110) + che(`M${x + 3.5} 110 H220`) + t(x, 131, o.Ve || "V_e", { a: "middle", g: 1 });   // V_e sur e+, son texte dessous
    const plusMasse = che("M220 110 H200 V140") + masse(200, 140);
    const haut = m === "suiveur" ? che("M220 70 H190 V30 H340 V90") + pt(340, 90)
      : ["noninv", "inv", "add", "sous"].includes(m) ? che("M220 70 H190 V30 H245 M285 30 H340 V90") + Rh(265, 30, o.R2 || "R_2", -12) + pt(190, 70) + pt(340, 90) : "";
    const DESC = { nu: "deux entrées, e− en haut et e+ en bas, la sortie à droite, aucune liaison entre la sortie et les entrées", suiveur: "V_e arrive sur e+, la sortie est reliée à e− par un fil",
      noninv: "V_e arrive sur e+, R_1 entre e− et la masse, R_2 entre la sortie et e−", inv: "e+ à la masse, V_e arrive sur e− à travers R_1, R_2 entre la sortie et e−",
      add: "e+ à la masse, V_e1 et V_e2 arrivent sur e− chacune à travers une résistance R_1, R_2 entre la sortie et e−",
      sous: "V_e1 arrive sur e− à travers R_1 ; V_e2 arrive sur e+ à travers R_1, avec R_2 entre e+ et la masse ; R_2 entre la sortie et e−",
      hyst: "U_e arrive sur e− ; e+ est relié à la sortie par R_2 et à la masse par R_1" };
    let c = "", h = 160;
    if (m === "suiveur") c = surPlus(160);
    else if (m === "noninv") c = surPlus(160) + che("M190 70 H110 V100 M110 136 V150") + Rv(110, 118, o.R1 || "R_1") + masse(110, 150);
    else if (m === "inv") c = gauche(70, o.Ve || "V_e") + che("M83.5 70 H115 M155 70 H190") + Rh(135, 70, o.R1 || "R_1", 21) + plusMasse +
      (o.i1 ? fl(90, 61, 110, 61, { c: B, w: 1.8, k: 6 }) + t(100, 53, o.i1, { a: "middle", g: 1, c: rq(o.i1, B) }) : "") +
      (o.i2 ? fl(181, 62, 181, 40, { c: B, w: 1.8, k: 6 }) + t(175, 54, o.i2, { a: "end", g: 1, c: rq(o.i2, B) }) : "");
    else if (m === "add") c = gauche(70, o.Ve1 || "V_e1") + che("M83.5 70 H115 M155 70 H190") + Rh(135, 70, o.R1 || "R_1", -13) +
      gauche(100, o.Ve2 || "V_e2") + che("M83.5 100 H115 M155 100 H175 V70") + Rh(135, 100, o.R1 || "R_1", 21) + pt(175, 70) + plusMasse;
    else if (m === "sous") { c = gauche(70, o.Ve1 || "V_e1") + che("M83.5 70 H115 M155 70 H190") + Rh(135, 70, o.R1 || "R_1", -13) +
      gauche(110, o.Ve2 || "V_e2") + che("M83.5 110 H115 M155 110 H220 M200 110 V122 M200 158 V166") + Rh(135, 110, o.R1 || "R_1", 21) + Rv(200, 140, o.R2 || "R_2", true) + masse(200, 166) + pt(200, 110); h = 182; }
    else if (m === "hyst") { c = borne(150, 70) + che("M153.5 70 H220") + t(142, 74, o.em || "U_e", { a: "end", g: 1 }) +
      che("M220 110 H160 V117 M160 153 V160 M200 110 V150 H250 M290 150 H340 V90") + Rv(160, 135, o.R1 || "R_1") + masse(160, 160) + Rh(270, 150, o.R2 || "R_2", 21) + pt(200, 110) + pt(340, 90); h = 182; }
    else { c = borne(180, 70) + borne(180, 110) + che("M183.5 70 H220 M183.5 110 H220") + (o.em ? t(172, 74, o.em, { a: "end", g: 1 }) : "") + (o.ep ? t(172, 114, o.ep, { a: "end", g: 1 }) : "") +
      (o.eps ? fl(198, 75, 198, 105, { c: B, w: 1.8, k: 6 }) + t(191, 94, o.eps, { a: "end", g: 1, c: rq(o.eps, B) }) : "") +
      (o.Ie ? fl(186, 62, 206, 62, { c: B, w: 1.6, k: 5 }) + t(195, 54, o.Ie[0], { a: "middle", g: 1, c: rq(o.Ie[0], B) }) + fl(186, 118, 206, 118, { c: B, w: 1.6, k: 5 }) + t(195, 134, o.Ie[1], { a: "middle", g: 1, c: rq(o.Ie[1], B) }) : ""); h = 150; }
    if (o.L && o.L.length) h = Math.max(h, 130 + 17 * (o.L.length - 1));
    const tri = che("M220 50 L290 90 L220 130 Z", { f: "var(--d-w, #fff)", w: 1.8 }) + t(225, 76, "−", { t: 15, g: 1, c: "var(--d-i, #15202b)" }) + t(225, 116, "+", { t: 14, g: 1, c: "var(--d-i, #15202b)" }) + t(253, 95, o.A || "∞", { a: "middle", t: o.A ? 9.5 : 14, c: rq(o.A, "var(--d-i, #15202b)") });
    return svg(440, h, `Un montage à ALI : ${DESC[m] || DESC.nu}. ${[o.Ve, o.Ve1, o.Ve2, o.R1, o.R2, o.sat, o.em, o.ep, o.eps, o.i1, o.i2, o.Vs].concat(o.Ie || [], o.alim || [], o.L || []).filter(Boolean).join(". ")}.`, 500) +
      haut + c + tri + che("M290 90 H356.5") + borne(360, 90) + t(368, 94, o.Vs || "V_s", { g: 1 }) + (o.sat ? t(316, 16, o.sat, { g: 1 }) : "") +
      (o.alim ? l(245, 64, 245, 40) + t(251, 44, o.alim[0], { g: 1 }) + l(245, 116, 245, 140) + t(251, 144, o.alim[1], { g: 1 }) : "") + lignes(350, 122, o.L) + `</svg>`; };
  // La caractéristique de transfert d'un ALI : V_s en fonction de ε, une pente très raide puis deux paliers à ±V_sat. o.p, o.n : les textes des paliers ;
  // o.calc : le résultat d'un calcul qui dépasse le palier (pointillé rouge au-dessus) ; o.L : lignes à droite.
  D.aliCarac = (o = {}) => { const cx = 150, cy = 92, s = 46;
    return svg(400, 170, `La caractéristique de transfert d'un ALI : V_s en fonction de ε. Une pente très raide autour de zéro, puis la sortie reste bloquée à +V_sat ou à −V_sat. ${[o.p, o.n, o.calc].concat(o.L || []).filter(Boolean).join(". ")}.`, 450) +
      fl(24, cy, 286, cy, { w: 1.2, k: 7 }) + t(292, cy + 4, "ε", { g: 1, t: 12 }) + fl(cx, 162, cx, 8, { w: 1.2, k: 7 }) + t(cx - 8, 16, "V_s", { a: "end", g: 1 }) +
      che(`M34 ${cy + s} H${cx - 7} L${cx + 7} ${cy - s} H276`, { c: B, w: 2.6 }) +
      t(276, cy - s - 8, o.p || "+V_sat", { a: "end", g: 1 }) + t(34, cy + s + 17, o.n || "−V_sat", { g: 1 }) +
      (o.calc ? che(`M${cx + 7} ${cy - s} L${cx + 13} ${cy - s - 32}`, { c: R, w: 1.6, d: "4 3" }) + rond(cx + 13, cy - s - 32, 3, { f: R, c: R }) + t(cx + 22, cy - s - 28, o.calc, { g: 1, c: R }) : "") +
      lignes(300, 124, o.L) + `</svg>`; };
  // Un amplificateur : un petit signal sinusoïdal entre, le même, plus grand, ressort (même fréquence). o.e, o.s : textes sous l'entrée et la sortie.
  D.ampliSignal = (o = {}) => { const sin = (x0, y0, a) => { let d = `M${x0} ${y0}`; for (let i = 1; i <= 48; i++) d += ` L${(x0 + i * 2.5).toFixed(1)} ${(y0 - a * Math.sin(i / 24 * 2 * Math.PI)).toFixed(1)}`; return d; };
    return svg(420, 122, `Un amplificateur : un petit signal sinusoïdal entre, il ressort plus grand, avec la même fréquence. ${[o.e, o.s].filter(Boolean).join(". ")}.`, 470) +
      l(20, 60, 140, 60, { w: 0.8, c: GRIS }) + che(sin(20, 60, 10), { c: B, w: 2 }) + t(80, 98, o.e || "entrée", { a: "middle", g: 1 }) +
      fl(146, 60, 170, 60, { w: 1.6, k: 7 }) + che("M176 30 L236 60 L176 90 Z", { f: "var(--d-w, #fff)", w: 1.8 }) + t(197, 64, "A", { a: "middle", g: 1, c: "var(--d-i, #15202b)" }) + fl(242, 60, 266, 60, { w: 1.6, k: 7 }) +
      l(272, 60, 392, 60, { w: 0.8, c: GRIS }) + che(sin(272, 60, 30), { c: O, w: 2 }) + t(332, 114, o.s || "sortie", { a: "middle", g: 1 }) + `</svg>`; };

  /* ---------- Terminale, séquence 10 : les systèmes asservis ---------- */
  // Un schéma-bloc : la consigne o.E entre dans le comparateur (+), l'écart o.eps traverse les blocs de la chaîne directe o.blocs = [[nom, texte, 3e ligne], …],
  // la sortie o.S part à droite ; la chaîne de retour o.retour = [nom, texte, 3e ligne] ramène la mesure o.M au « − » (o.retour absent : retour unitaire, un fil).
  // o.ouverte : ni comparateur ni retour ; o.pert : une perturbation qui tombe sur le dernier bloc ; o.ici : le bloc mis en couleur (son rang, ou "retour") ; o.L : lignes dessous.
  // les lignes d'un bloc : son nom (sur deux lignes avec « \n »), puis ses valeurs, en gras
  const ligBloc = (b) => String(b[0]).split("\n").map((z) => [z, 0]).concat(b.slice(1).filter(Boolean).map((z) => [z, 1]));
  D.boucle = (o = {}) => { const Bl = o.blocs || [["système"]], n = Bl.length, x0 = o.ouverte ? 40 : 108, w = (410 - x0 - (n - 1) * 14) / n, X = (i) => x0 + i * (w + 14);
    const L = o.L || [], hr = o.retour ? Math.max(30, 14 * ligBloc(o.retour).length + 10) : 30, h = (o.ouverte ? 92 : 108 + hr) + (L.length ? 6 + 17 * L.length : 0);
    const bloc = (x, y, bw, bh, b, ici) => { const Lb = ligBloc(b), k = Lb.length; return bo(x, y, bw, bh, { f: ici ? O : GRIS, fo: ici ? 0.55 : 0.45, w: ici ? 2.2 : 1.5 }) +
      Lb.map((z, i) => t(x + bw / 2, y + bh / 2 + 4 + (i - (k - 1) / 2) * 14, z[0], { a: "middle", g: z[1], t: z[1] ? 10.5 : 10, c: ici ? "currentColor" : undefined })).join(""); };
    const yb = 26, hb = 48, yc = 50, yr = 96;
    return svg(460, h, `Un schéma-bloc${o.ouverte ? " en boucle ouverte" : " en boucle fermée"} : ${o.E ? o.E + ", " : ""}${o.ouverte ? "" : "un comparateur, "}${Bl.map((b) => b.filter(Boolean).join(" ")).join(", ")}${o.S ? ", " + o.S : ""}${o.ouverte ? "" : `, et en retour ${o.retour ? o.retour.filter(Boolean).join(" ") : "un simple fil (retour unitaire)"}`}. ${[o.eps, o.M, o.pert].concat(L).filter(Boolean).join(". ")}.`, 520) +
      (o.ouverte ? fl(8, yc, x0 - 2, yc, { w: 1.6, k: 7 }) : fl(8, yc, 52, yc, { w: 1.6, k: 7 }) + rond(64, yc, 11, { f: "var(--d-w, #fff)", w: 1.6 }) + l(56.2, yc - 7.8, 71.8, yc + 7.8, { w: 1.2 }) + l(56.2, yc + 7.8, 71.8, yc - 7.8, { w: 1.2 }) +
        t(46, yc - 8, "+", { t: 12, g: 1 }) + t(50, yc + 26, "−", { t: 14, g: 1 }) + fl(76, yc, x0 - 2, yc, { w: 1.6, k: 7 }) + (o.eps ? t(92, yc - 10, o.eps, { a: "middle", g: 1, c: rq(o.eps, B) }) : "")) +
      (o.E ? t(8, o.ouverte ? 16 : yc - 24, o.E, { g: 1, c: rq(o.E, B) }) : "") +
      Bl.map((b, i) => bloc(X(i), yb, w, hb, b, o.ici === i) + (i < n - 1 ? fl(X(i) + w + 1, yc, X(i) + w + 13, yc, { w: 1.6, k: 6 }) : "")).join("") +
      fl(X(n - 1) + w + 1, yc, 454, yc, { w: 1.6, k: 7 }) + (o.S ? t(454, 16, o.S, { a: "end", g: 1, c: rq(o.S, B) }) : "") +
      (o.pert ? fl(X(n - 1) + w / 2, 4, X(n - 1) + w / 2, yb - 2, { c: R, w: 2, k: 7 }) + t(X(n - 1) + w / 2 - 7, 13, o.pert, { a: "end", g: 1, c: R, t: 10 }) : "") +
      (o.ouverte ? "" : rond(424, yc, 2.6, { f: "currentColor", w: 0 }) + (o.retour
        ? che(`M424 ${yc} V${yr + hr / 2} H292 M200 ${yr + hr / 2} H64`) + bloc(200, yr, 92, hr, o.retour, o.ici === "retour")
        : che(`M424 ${yc} V${yr + hr / 2} H64`)) + fl(64, yr + hr / 2, 64, yc + 13, { w: 1.6, k: 7 }) + (o.M ? t(132, yr + hr / 2 - 7, o.M, { a: "middle", g: 1, c: rq(o.M, B) }) : "")) +
      lignes(8, h - 6 - 17 * (L.length - 1), L) + `</svg>`; };

  // Une réponse à un échelon s(t). o.forme : "ordre1" (montée exponentielle, sans dépassement), "osc" (un dépassement puis des oscillations qui s'éteignent),
  // "instable" (des oscillations qui grandissent), "regul" (consigne fixe : une perturbation fait chuter la sortie, qui revient), "suivi" (la consigne change, la sortie suit).
  // Textes, à droite à la hauteur de leur niveau : o.cons (la consigne, en pointillés), o.fin (la valeur finale), o.max (le maximum, marqué d'un point), o.bande : [haut, bas] (la bande ±5 %,
  // élargie pour se voir), o.ecart (double flèche entre consigne et valeur finale) ; sous l'axe du temps : o.t1 (l'échelon), o.t2 (l'entrée dans la bande, ou 3τ en ordre 1) ;
  // o.tau = [repère, texte du point à 63 %] ; o.debut : la valeur de départ ; o.y : le nom de l'axe vertical ; o.pert : le nom de la perturbation ; o.L : lignes à droite.
  D.reponse = (o = {}) => { const f = o.forme || "osc", y0 = 156, yF = f === "instable" ? 92 : 70, A = y0 - yF, xs = o.t1 ? 84 : 52, xe = 312, L = o.L || [];
    const yD = o.debut ? 128 : y0, Y = (s) => yD - s * (yD - yF), yC = o.ecart ? yF - 20 : yF;
    const s1 = (u) => 1 - Math.exp(-u), so = (u) => 1 - Math.exp(-0.7 * u) * (Math.cos(2 * u) + 0.35 * Math.sin(2 * u)), si = (u) => 1 - Math.cos(1.8 * u) * (0.45 + 0.55 * Math.exp(-u)) * Math.exp(0.07 * u);
    let pts = [], cons = "";
    const trace = (fn) => { for (let x = xs; x <= xe; x += 2) pts.push([x, Math.max(10, Math.min(y0 + 8, fn(x)))]); };
    if (f === "ordre1") trace((x) => Y(s1((x - xs) / 60)));
    else if (f === "instable") trace((x) => Y(si((x - xs) / 22)));
    else if (f === "regul") trace((x) => (x < 150 ? yF : yF + 34 * ((x - 150) / 18) * Math.exp(1 - (x - 150) / 18)));
    else if (f === "suivi") { const C = [[xs, 0.55], [168, 1.25], [248, 0.35]], c = (x) => C.filter((k) => x >= k[0]).pop()[1];
      let s = 0; for (let x = xs; x <= xe; x += 2) { s += (c(x) - s) * 0.09; pts.push([x, Y(s)]); }
      cons = che(`M${xs} ${Y(0.55)} H168 V${Y(1.25)} H248 V${Y(0.35)} H${xe}`, { c: B, w: 1.4, d: "5 4" }); }
    else trace((x) => Y(so((x - xs) / 28)));
    const yMax = Math.min(...pts.map((p) => p[1])), pMax = pts.find((p) => p[1] === yMax);
    let x2 = null; if (o.t2) { if (f === "ordre1") x2 = xs + 180; else { for (let k = pts.length - 1; k > 0; k--) if (Math.abs(pts[k][1] - yF) > 15) { x2 = pts[Math.min(k + 1, pts.length - 1)][0]; break; } } }
    const rep = (x, y, s) => l(x, y0, x, y, { w: 1, d: "3 3", c: B }) + t(x, y0 + 15, s, { a: "middle", g: 1, c: rq(s, B) });
    const niveau = (y, s, d) => (d ? l(xs, y, xe, y, { w: 1.2, d: "5 4", c: B }) : "") + t(328, y + 4, s, { g: 1, t: 10.5, c: rq(s, B) });
    const H = Math.max(176, 112 + 17 * L.length);
    return svg(470, H, `Une réponse à un échelon : la sortie en fonction du temps${{ ordre1: ", une montée sans dépassement (premier ordre)", osc: ", avec un dépassement puis des oscillations qui s'éteignent", instable: ", avec des oscillations qui grandissent", regul: " ; la consigne reste fixe, une perturbation fait chuter la sortie qui revient", suivi: " ; la consigne change, la sortie la suit" }[f] || ""}. ${[o.cons, o.fin, o.max, o.ecart, o.t1, o.t2, o.debut, o.pert].concat(o.bande || [], o.tau || [], L).filter((x) => x && x !== true).join(". ")}.`, 520) +
      fl(40, y0, 318, y0, { w: 1.2, k: 7 }) + t(320, y0 + 15, "t", { g: 1 }) + fl(40, y0 + 6, 40, 8, { w: 1.2, k: 7 }) + t(46, 14, o.y || "sortie", { g: 1, t: 10.5 }) +
      (o.bande ? `<rect x="${xs}" y="${yF - 15}" width="${xe - xs}" height="30" fill="${V}" fill-opacity="0.1"/>` + l(xs, yF - 15, xe, yF - 15, { w: 1, d: "3 3", c: V }) + l(xs, yF + 15, xe, yF + 15, { w: 1, d: "3 3", c: V }) : "") +
      (o.cons && f !== "suivi" ? niveau(yC, o.cons, true) : "") + cons + (o.fin ? niveau(yF, o.fin, !o.cons || o.ecart) : "") +
      (o.bande && o.bande[0] && o.bande[0] !== true ? t(328, yF - 15 + 4, o.bande[0], { g: 1, t: 10.5, c: rq(o.bande[0], V) }) : "") + (o.bande && o.bande[1] && o.bande[1] !== true ? t(328, yF + 15 + 4, o.bande[1], { g: 1, t: 10.5, c: rq(o.bande[1], V) }) : "") +
      (o.ecart ? fl(300, yC + 10, 300, yF - 2, { c: R, w: 1.4, k: 5 }) + fl(300, yC + 10, 300, yC + 2, { c: R, w: 1.4, k: 5 }) + t(296, yC + 14, o.ecart, { a: "end", g: 1, t: 10.5, c: rq(o.ecart, R) }) : "") +
      che("M" + pts.map((p) => p[0] + " " + p[1].toFixed(1)).join(" L"), { c: O, w: 2.6 }) + (o.debut ? che(`M40 ${yD} H${xs}`, { c: O, w: 2.6 }) + t(34, yD + 4, o.debut, { a: "end", g: 1, t: 10.5 }) : "") +
      (o.max ? rond(pMax[0], yMax, 3.2, { f: R, c: R }) + l(pMax[0], yMax, xe, yMax, { w: 1, d: "2 3", c: R }) + t(328, yMax + 4, o.max, { g: 1, t: 10.5, c: rq(o.max, R) }) : "") +
      (o.t1 ? rep(xs, yD, o.t1) : "") + (o.t2 && x2 ? (f === "ordre1" ? rep(x2, Y(0.95), o.t2) + rond(x2, Y(0.95), 3.2, { f: R, c: R }) + t(x2 + 7, Y(0.95) + 15, "95 %", { g: 1, t: 10.5, c: B }) : rep(x2, Math.min(yF + 15, y0), o.t2)) : "") +
      (o.tau ? rep(xs + 60, Y(0.632), o.tau[0]) + rond(xs + 60, Y(0.632), 3.2, { f: R, c: R }) + l(40, Y(0.632), xs + 60, Y(0.632), { w: 1, d: "3 3", c: B }) + t(xs + 68, Y(0.632) + 14, o.tau[1], { g: 1, t: 10.5, c: rq(o.tau[1], B) }) : "") +
      (o.pert ? fl(150, 20, 150, yF - 6, { c: R, w: 2, k: 7 }) + t(156, 24, o.pert, { g: 1, t: 10.5, c: R }) : "") +
      lignes(334, 112, L, { t: 10.5 }) + `</svg>`; };

  /* ---------- Terminale, séquence 12 : diagrammes d'états-transitions ---------- */
  // Un diagramme d'états-transitions (stm), placé à la main. o.E = [{ n, x, y (centre), w, ici (en couleur), c (couleur de fond), l: ["entry / …", …] (compartiment sous le nom) }] ;
  // o.T = [{ de, vers, e (étiquette, « \n » pour deux lignes), d (décalage de côté : deux flèches entre les mêmes états), pts: [[x, y], …] (trajet coudé), b: "haut" | "bas" (transition réflexive),
  // lx, ly, la (où écrire l'étiquette ; la : "start", "middle", "end") }] ; o.init = [{ x, y, vers: [x, y] }] (disque plein) ; o.fin = [{ x, y, de: [x, y] }] (disque cerclé) ;
  // o.cadres = [{ x, y, w, h, n (nom en haut à gauche), d (tirets) }] (état composite ou groupe) ; o.sep = [[x1, y1, x2, y2]] (pointillés) ; o.W, o.H ; o.L (lignes, à o.Lx, o.Ly).
  D.etats = (o) => { const W = o.W || 460, H = o.H || 180, E = {}, nu = (s) => String(s).replace(/_/g, "_\u200b"), L = (o.L || []).map(nu);   // nu : « ticket_valide » garde son « _ » (pas d'indice)
    (o.E || []).forEach((e) => { E[e.n] = Object.assign({ w: 96 }, e, { h: e.l && e.l.length ? 32 + 13 * e.l.length : 30 }); });
    const bord = (e, ux, uy) => Math.min(ux ? e.w / 2 / Math.abs(ux) : 1e9, uy ? e.h / 2 / Math.abs(uy) : 1e9);
    const etiq = (tr) => (tr.e ? String(tr.e).split("\n").map((s, k, A) => t(tr.lx, tr.ly + (k - (A.length - 1) / 2) * 13, nu(s), { a: tr.la || "middle", t: 10, c: rq(s, B) })).join("") : "");
    const trans = (tr) => { const a = E[tr.de], b = E[tr.vers];
      if (tr.b) { const s = tr.b === "bas" ? 1 : -1, y = a.y + s * a.h / 2, x = a.x, k = s * 26;
        return che(`M${x - 14} ${y} C${x - 14} ${y + k} ${x + 14} ${y + k} ${x + 14} ${y + s * 7}`, { c: B, w: 1.5 }) + `<polygon points="${x + 14},${y} ${x + 10},${y + s * 8} ${x + 18},${y + s * 8}" fill="${B}"/>` + etiq(tr); }
      if (tr.pts) { const P = tr.pts, n = P.length; return che("M" + P.slice(0, n - 1).map((p) => p.join(" ")).join(" L"), { c: B, w: 1.5 }) + fl(P[n - 2][0], P[n - 2][1], P[n - 1][0], P[n - 1][1], { c: B, w: 1.5, k: 7 }) + etiq(tr); }
      const dx = b.x - a.x, dy = b.y - a.y, Lg = Math.hypot(dx, dy), ux = dx / Lg, uy = dy / Lg, d = tr.d || 0, nx = -uy * d, ny = ux * d, ta = bord(a, ux, uy), tb = bord(b, ux, uy) + 2;
      return fl(+(a.x + nx + ux * ta).toFixed(1), +(a.y + ny + uy * ta).toFixed(1), +(b.x + nx - ux * tb).toFixed(1), +(b.y + ny - uy * tb).toFixed(1), { c: B, w: 1.5, k: 7 }) + etiq(tr); };
    const etat = (e) => { const x0 = e.x - e.w / 2, y0 = e.y - e.h / 2, c = e.l && e.l.length;
      return bo(x0, y0, e.w, e.h, { r: 10, f: e.ici ? O : e.c || GRIS, fo: e.ici ? 0.55 : e.c ? 0.3 : 0.35, w: e.ici ? 2.2 : 1.6 }) + t(e.x, c ? y0 + 18 : e.y + 4, nu(e.n), { a: "middle", g: 1, t: 10.5 }) +
        (c ? l(x0, y0 + 25, x0 + e.w, y0 + 25, { w: 1 }) + e.l.map((s, k) => t(x0 + 7, y0 + 38 + 13 * k, nu(s), { t: 9.5 })).join("") : ""); };
    const desc = `Un diagramme d'états-transitions : ${(o.E || []).map((e) => e.n).join(", ")}. ${(o.T || []).map((tr) => `${tr.de} vers ${tr.vers} sur ${String(tr.e || "").replace(/\n/g, " ")}`).join(" ; ")}.${L.length ? " " + L.join(". ") + "." : ""}`;
    return svg(W, H, desc, W + 50) +
      (o.cadres || []).map((c) => bo(c.x, c.y, c.w, c.h, { r: 14, d: c.d ? "6 4" : undefined, w: 1.5 }) + (c.n ? t(c.x + 10, c.y + 17, nu(c.n), { g: 1, t: 10.5 }) : "")).join("") +
      (o.sep || []).map((s) => l(s[0], s[1], s[2], s[3], { w: 1.2, d: "6 4" })).join("") +
      (o.T || []).map(trans).join("") + Object.values(E).map(etat).join("") +
      (o.init || []).map((i) => rond(i.x, i.y, 6, { f: "currentColor", w: 0 }) + fl(i.x + (i.vers[0] - i.x) * 0.2, i.y + (i.vers[1] - i.y) * 0.2, i.vers[0], i.vers[1], { w: 1.5, k: 7 })).join("") +
      (o.fin || []).map((f) => rond(f.x, f.y, 8.5, { w: 1.6 }) + rond(f.x, f.y, 5, { f: "currentColor", w: 0 }) + fl(f.de[0], f.de[1], f.x - 10, f.y, { w: 1.5, k: 7 })).join("") +
      lignes(o.Lx === undefined ? 14 : o.Lx, o.Ly === undefined ? H - 6 - 17 * (L.length - 1) : o.Ly, L, { t: 10.5 }) + `</svg>`; };

  /* ---------- Terminale, séquence 12 : algorithmique et intelligence artificielle ---------- */
  // Un organigramme. Boucle (o.test) : le bloc de départ o.debut (lignes), le losange o.test, le bloc répété o.corps (à droite, sur « oui ») et son retour avant le test,
  // puis o.fin sous le losange (« non »). Choix (o.tests = [[condition, action], …], o.sinon) : des losanges l'un sous l'autre, chaque « oui » mène à son action à droite,
  // le dernier « non » à o.sinon. o.L : lignes à droite, en bas. Écrire « &lt; » et « &gt; » pour < et >.
  D.algo = (o) => { const L = o.L || [];
    const bloc = (x, y, w, T) => { const h = 10 + 14 * T.length; return { h, s: bo(x, y, w, h, { f: GRIS, fo: 0.35, r: 3 }) + T.map((s, k) => t(x + w / 2, y + 16 + 14 * k, s, { a: "middle", t: 10.5, g: 1 })).join("") }; };
    const los = (cx, cy, s) => che(`M${cx - 94} ${cy} L${cx} ${cy - 25} L${cx + 94} ${cy} L${cx} ${cy + 25} Z`, { f: O, fo: 0.15 }) + t(cx, cy + 4, s, { a: "middle", t: 10.5, g: 1, c: "currentColor" });   // un test, pas une inconnue : pas en rouge
    let c = "", y = 8, bas;
    const d = bloc(36, y, 188, o.debut || []); c += d.s; y += d.h;
    if (o.tests) {
      o.tests.forEach((tt) => { const cy = y + 45; c += fl(130, y, 130, cy - 26, { w: 1.4, k: 6 }) + los(130, cy, tt[0]);
        const a = bloc(266, cy - 12, 186, [tt[1]]); c += fl(225, cy, 264, cy, { w: 1.4, k: 6 }) + t(244, cy - 6, "oui", { a: "middle", t: 9.5 }) + a.s + t(124, cy + 40, "non", { a: "end", t: 9.5 }); y = cy + 25; });
      bas = y + 20; c += fl(130, y, 130, bas - 1, { w: 1.4, k: 6 }) + bloc(36, bas, 188, [o.sinon]).s; bas += 24;
    } else if (o.repeter) {   // RÉPÉTER … JUSQU'À : l'action d'abord, puis le test ; « non » : on recommence
      const yJ = y + 13, yc = y + 28, cor = bloc(36, yc, 188, o.corps || []), cy = yc + cor.h + 45;
      c += che(`M130 ${y} V${yc - 1}`, { w: 1.4 }) + `<polygon points="130,${yc} 126,${yc - 8} 134,${yc - 8}" fill="currentColor"/>` + cor.s + fl(130, yc + cor.h, 130, cy - 26, { w: 1.4, k: 6 }) + los(130, cy, o.test) +
        che(`M224 ${cy} H250 V${yJ} H130`, { w: 1.4 }) + rond(130, yJ, 2.6, { f: "currentColor", w: 0 }) + t(237, cy - 6, "non", { a: "middle", t: 9.5 });
      const f = bloc(36, cy + 47, 188, o.fin || []); c += fl(130, cy + 25, 130, cy + 46, { w: 1.4, k: 6 }) + t(124, cy + 41, "oui", { a: "end", t: 9.5 }) + f.s; bas = cy + 47 + f.h;
    } else {
      const cy = y + 51, cor = bloc(266, cy - (10 + 14 * (o.corps || []).length) / 2, 186, o.corps || []), yJ = y + 13;
      c += che(`M130 ${y} V${cy - 26}`, { w: 1.4 }) + `<polygon points="130,${cy - 25} 126,${cy - 33} 134,${cy - 33}" fill="currentColor"/>` + los(130, cy, o.test) +
        fl(225, cy, 264, cy, { w: 1.4, k: 6 }) + t(244, cy - 6, "oui", { a: "middle", t: 9.5 }) + cor.s +
        che(`M359 ${cy - cor.h / 2} V${yJ} H130`, { w: 1.4 }) + rond(130, yJ, 2.6, { f: "currentColor", w: 0 });
      const f = bloc(36, cy + 47, 188, o.fin || []); c += fl(130, cy + 25, 130, cy + 46, { w: 1.4, k: 6 }) + t(124, cy + 41, "non", { a: "end", t: 9.5 }) + f.s; bas = cy + 47 + f.h;
    }
    const Ly = bas - 8 - 17 * Math.max(0, L.length - 1) + 4, H = Math.max(bas, Ly + 17 * Math.max(0, L.length - 1)) + 8;
    return svg(460, H, `Un organigramme : ${[].concat(o.debut || [], o.repeter ? ["répéter : " + (o.corps || []).join(", "), "jusqu'à : " + o.test, "puis : " + (o.fin || []).join(", ")] : o.test ? [o.test, "oui : " + (o.corps || []).join(", "), "non : " + (o.fin || []).join(", ")] : (o.tests || []).map((tt) => `${tt[0]} oui : ${tt[1]}`).concat(["sinon : " + o.sinon])).join(" ; ")}. ${L.join(". ")}.`.replace(/&lt;/g, "<").replace(/&gt;/g, ">"), 510) +
      c + lignes(266, Ly, L, { t: 10.5 }) + `</svg>`; };
  // Une liste Python : ses cases, leurs indices dessous (o.neg : aussi ceux qui partent de la fin, −1, −2…). o.nom ; o.v (les valeurs) ; o.L : lignes dessous.
  D.liste = (o) => { const v = o.v || [], n = v.length, w = Math.min(54, 300 / Math.max(n, 1)), x0 = 150, L = o.L || [], H = (o.neg ? 92 : 76) + 17 * L.length;
    return svg(460, H, `La liste ${o.nom || "L"} : ${v.join(", ")}. Indices de 0 à ${n - 1}${o.neg ? `, ou de −${n} à −1 en partant de la fin` : ""}. ${L.join(". ")}.`, 510) +
      t(x0 - 10, 40, (o.nom || "L") + " =", { a: "end", g: 1, t: 12 }) +
      v.map((x, i) => bo(x0 + i * w, 20, w, 30, { f: GRIS, fo: 0.35, r: 0 }) + t(x0 + i * w + w / 2, 40, String(x), { a: "middle", g: 1, t: 12 }) +
        t(x0 + i * w + w / 2, 66, String(i), { a: "middle", t: 10, c: B }) + (o.neg ? t(x0 + i * w + w / 2, 82, String(i - n), { a: "middle", t: 10, c: V }) : "")).join("") +
      t(x0 - 10, 66, "indice", { a: "end", t: 9.5, c: B }) + (o.neg ? t(x0 - 10, 82, "depuis la fin", { a: "end", t: 9.5, c: V }) : "") + lignes(14, H - 8 - 17 * Math.max(0, L.length - 1), L, { t: 10.5 }) + `</svg>`; };
  // Un neurone : les entrées o.x à gauche, leurs poids o.w sur les flèches, la somme Σ, le biais o.b (en haut), la somme pondérée o.s ; o.act : la fonction d'activation (une boîte), o.y : la sortie ;
  // o.L : lignes dessous (sert aussi pour une somme pondérée qui n'est pas un neurone : le niveau de gris d'un pixel).
  D.neurone = (o) => { const x = o.x || [], n = x.length, W = o.w || [], Y = (i) => (n === 1 ? 74 : 30 + i * (88 / (n - 1))), cx = 250, cy = 74, L = o.L || [];
    return svg(460, 140 + 17 * L.length, `Un neurone : ${x.map((s, i) => `entrée ${s}${W[i] ? ", sur sa flèche : " + W[i] : ""}`).join(" ; ")} ; une somme Σ${o.b ? `, une flèche de plus vers la somme : ${o.b}` : ""}. ${[o.s, o.act, o.y].filter(Boolean).join(". ")}.`, 510) +
      x.map((s, i) => { const yb = cy + (Y(i) - cy) * 0.12, yl = Y(i) + (yb - Y(i)) * (60 / 137);
        return t(84, Y(i) + 4, s, { a: "end", g: 1, t: 10.5 }) + fl(90, Y(i), cx - 23, +yb.toFixed(1), { w: 1.4, k: 6 }) + (W[i] ? t(150, +(yl - 9).toFixed(1), W[i], { a: "middle", t: 10, g: 1, c: rq(W[i], B) }) : ""); }).join("") +
      rond(cx, cy, 22, { f: GRIS, fo: 0.35, w: 1.6 }) + t(cx, cy + 6, "Σ", { a: "middle", t: 17, g: 1 }) + (o.b ? fl(cx, 10, cx, cy - 23, { w: 1.4, k: 6 }) + t(cx + 8, 22, o.b, { g: 1, t: 10.5, c: rq(o.b, B) }) : "") +
      (o.act ? fl(cx + 23, cy, 330, cy, { w: 1.4, k: 6 }) + (o.s ? t(300, cy - 8, o.s, { a: "middle", g: 1, t: 10.5 }) : "") + bo(332, cy - 16, 66, 32, { f: O, fo: 0.2 }) + t(365, cy + 4, o.act, { a: "middle", g: 1, t: 10.5, c: o.act === "?" ? undefined : "currentColor" }) +
          fl(399, cy, 452, cy, { w: 1.4, k: 6 }) + (o.y ? t(452, cy - 8, o.y, { a: "end", g: 1, t: 10.5 }) : "")
        : fl(cx + 23, cy, 452, cy, { w: 1.4, k: 6 }) + (o.s ? t(452, cy - 8, o.s, { a: "end", g: 1, t: 10.5 }) : "")) + lignes(14, 148, L, { t: 10.5 }) + `</svg>`; };
  // Une barre partagée : o.total (au-dessus) ; o.parts = [[texte, fraction, couleur], …], le texte sous sa part ; o.L : lignes dessous.
  D.barre = (o) => { const P = o.parts || [], L = o.L || [], H = 96 + 17 * L.length; let x = 30;
    return svg(460, H, `${o.total || ""} : ${P.map((p) => p[0]).join(", ")}. ${L.join(". ")}.`, 510) + (o.total ? t(230, 20, o.total, { a: "middle", g: 1, t: 11.5 }) : "") +
      P.map((p) => { const w = 400 * p[1], s = bo(+x.toFixed(1), 30, +w.toFixed(1), 30, { f: p[2] || GRIS, fo: 0.35, r: 0 }) + t(+(x + w / 2).toFixed(1), 78, p[0], { a: "middle", g: 1, t: 10.5 }); x += w; return s; }).join("") + lignes(30, 104, L, { t: 10.5 }) + `</svg>`; };

  /* ---------- Terminale, séquence 13 : spectres et filtres ---------- */
  // Un spectre : des raies verticales. o.R = [[f (nombre), hauteur de 0 à 1, texte en haut, texte en bas], …] ; o.fmax : la fin de l'axe ;
  // o.fc = [f, texte] : la coupure d'un passe-bas idéal (pointillés, ce qui passe sur fond vert) ; o.y : le nom de l'axe ; o.L : lignes dessous.
  D.spectre = (o) => { const Rr = o.R || [], fmax = o.fmax || Math.max(1, ...Rr.map((r) => r[0])) * 1.12, X = (f) => +(40 + 380 * f / fmax).toFixed(1), y0 = 118, L = o.L || [], H = 142 + (L.length ? 4 + 17 * L.length : 0);
    return svg(460, H, `Un spectre : ${Rr.map((r) => [r[3], r[2]].filter(Boolean).join(" ")).filter(Boolean).join(", ")}.${o.fc ? " Passe-bas idéal : " + o.fc[1] + "." : ""} ${L.join(". ")}.`, 510) +
      (o.fc ? `<rect x="40" y="12" width="${+(X(o.fc[0]) - 40).toFixed(1)}" height="${y0 - 12}" fill="${V}" fill-opacity="0.09"/>` + l(X(o.fc[0]), 12, X(o.fc[0]), y0, { c: V, d: "5 4", w: 1.4 }) + t(X(o.fc[0]) + 5, 24, o.fc[1], { g: 1, c: V, t: 10.5 }) : "") +
      fl(34, y0, 440, y0, { w: 1.2, k: 7 }) + t(442, y0 + 16, "f", { g: 1, a: "end", t: 11 }) + fl(40, y0 + 4, 40, 8, { w: 1.2, k: 7 }) + t(47, 15, o.y || "amplitude", { g: 1, t: 10 }) +
      Rr.map((r) => { const x = X(r[0]), y = +(y0 - 88 * r[1]).toFixed(1), inc = /\?/.test((r[2] || "") + (r[3] || ""));
        return l(x, y0, x, y, { c: inc ? R : B, w: 3.2 }) + (r[2] ? (x < 52 ? t(x + 5, y - 5, r[2], { g: 1, t: 10 }) : t(x, y - 6, r[2], { a: "middle", g: 1, t: 10 })) : "") + (r[3] ? t(x, y0 + 15, r[3], { a: "middle", t: 9.5, g: 1 }) : ""); }).join("") +
      lignes(14, 156, L, { t: 10.5 }) + `</svg>`; };
  // Le gain d'un filtre en fonction de la fréquence (échelle logarithmique, une décade = 100 px) : o.type "bas", "haut" ou "bande" ; o.n : l'ordre (pente de −20 × n dB par décade) ;
  // textes : o.Gmax (le palier), o.fc (sous l'axe, à la coupure ; o.fc2 : la seconde coupure d'un passe-bande), o.m3 (au point à −3 dB), o.pt = [décades depuis f_c, texte] (un point de la courbe),
  // o.bp : la bande passante (double flèche) ; o.L : lignes à droite.
  D.gain = (o) => { const ty = o.type || "bas", n = o.n || 1, xc = ty === "bande" ? 170 : ty === "haut" ? 260 : 190, xc2 = 320, y0 = 44, k = 1.5, L = o.L || [];
    const G = (x) => { const lb = (xx, xf) => -10 * Math.log10(1 + Math.pow(10, 2 * n * (xx - xf) / 100)), lh = (xx, xf) => -10 * Math.log10(1 + Math.pow(10, 2 * n * (xf - xx) / 100));
      return ty === "haut" ? lh(x, xc) : ty === "bande" ? lh(x, xc) + lb(x, xc2) : lb(x, xc); };
    const Y = (x) => +Math.min(148, y0 - k * G(x)).toFixed(1); let d = `M40 ${Y(40)}`; for (let x = 44; x <= 430; x += 4) d += ` L${x} ${Y(x)}`;
    const H = 176, rep = (x, s) => l(x, Y(x), x, 150, { w: 1, d: "3 3", c: B }) + t(x, 166, s, { a: "middle", g: 1, t: 10, c: rq(s, B) });
    return svg(460, H, `Le gain d'un filtre ${{ bas: "passe-bas", haut: "passe-haut", bande: "passe-bande" }[ty]} en fonction de la fréquence (échelle logarithmique). ${[o.Gmax, o.fc, o.fc2, o.m3, o.pt && o.pt[1], o.bp].concat(L).filter(Boolean).join(". ")}.`, 510) +
      fl(36, 150, 440, 150, { w: 1.2, k: 7 }) + t(442, 140, "f", { g: 1, a: "end", t: 11 }) + fl(40, 156, 40, 10, { w: 1.2, k: 7 }) + t(47, 16, "G (dB)", { g: 1, t: 10 }) +
      l(40, y0, 430, y0, { w: 1, d: "4 4", c: GRIS }) + che(d, { c: O, w: 2.6 }) + (o.Gmax ? t(ty === "haut" ? 430 : 48, y0 - 7, o.Gmax, { g: 1, t: 10.5, a: ty === "haut" ? "end" : "start" }) : "") +
      (o.fc ? rep(xc, o.fc) : "") + (o.fc2 ? rep(xc2, o.fc2) : "") +
      (o.m3 ? rond(xc, Y(xc), 3.2, { f: R, c: R }) + t(xc + (ty === "haut" ? 8 : -8), Y(xc) + 18, o.m3, { g: 1, t: 10.5, a: ty === "haut" ? "start" : "end", c: rq(o.m3, R) }) : "") +
      (o.pt ? rond(xc + 100 * o.pt[0], Y(xc + 100 * o.pt[0]), 3.2, { f: R, c: R }) + l(xc + 100 * o.pt[0], Y(xc + 100 * o.pt[0]), xc + 100 * o.pt[0], 150, { w: 1, d: "3 3", c: R }) + t(xc + 100 * o.pt[0] + 7, Y(xc + 100 * o.pt[0]) - 6, o.pt[1], { g: 1, t: 10.5, c: rq(o.pt[1], R) }) : "") +
      (o.bp ? fl(xc + 4, 26, xc2 - 4, 26, { w: 1.2, k: 6, c: V }) + fl(xc2 - 4, 26, xc + 4, 26, { w: 1.2, k: 6, c: V }) + t((xc + xc2) / 2, 20, o.bp, { a: "middle", g: 1, t: 10.5, c: rq(o.bp, V) }) : "") +
      lignes(o.Lx || 300, o.Ly || 18, L, { t: 10.5 }) + `</svg>`; };
  // Une cellule RC : o.type "bas" (R en série, C vers la masse) ou "haut" (C en série, R vers la masse) ; textes o.R, o.C, o.Ve, o.Vs ; o.L : lignes à droite.
  D.rc = (o) => { const bas = (o.type || "bas") === "bas", L = o.L || [], H = 150;
    const Rh = (cx, y) => bo(cx - 22, y - 7, 44, 14, { f: "var(--d-w, #fff)", r: 1 }), Ch = (cx, y) => l(cx - 4, y - 11, cx - 4, y + 11, { w: 2.6 }) + l(cx + 4, y - 11, cx + 4, y + 11, { w: 2.6 });
    const Rv = (x, cy) => bo(x - 7, cy - 20, 14, 40, { f: "var(--d-w, #fff)", r: 1 }), Cv = (x, cy) => l(x - 13, cy - 4, x + 13, cy - 4, { w: 2.6 }) + l(x - 13, cy + 4, x + 13, cy + 4, { w: 2.6 });
    return svg(460, H, `Une cellule RC ${bas ? ": R en série, C entre la sortie et la masse" : ": C en série, R entre la sortie et la masse"}. ${[o.R, o.C, o.Ve, o.Vs].concat(L).filter(Boolean).join(". ")}.`, 510) + `<g transform="translate(56 0)">` +
      che("M40 40 H108 M152 40 H250 M250 40 V58 M250 98 V118 M40 118 H290 M250 40 H290", { w: 1.6 }) + rond(40, 40, 3.5, { f: "var(--d-w, #fff)" }) + rond(40, 118, 3.5, { f: "var(--d-w, #fff)" }) + rond(290, 40, 3.5, { f: "var(--d-w, #fff)" }) + rond(290, 118, 3.5, { f: "var(--d-w, #fff)" }) +
      rond(250, 40, 2.6, { f: "currentColor", w: 0 }) + rond(250, 118, 2.6, { f: "currentColor", w: 0 }) +
      (bas ? `<rect x="110" y="34" width="40" height="12" fill="var(--paper, #fff)" stroke="none"/>` + Rh(130, 40) + Cv(250, 78) : `<rect x="112" y="28" width="36" height="24" fill="var(--paper, #fff)" stroke="none"/>` + Ch(130, 40) + Rv(250, 78)) +
      t(130, 24, bas ? o.R || "R" : o.C || "C", { a: "middle", g: 1, t: 10.5 }) + t(229, 82, bas ? o.C || "C" : o.R || "R", { a: "end", g: 1, t: 10.5 }) +
      fl(26, 112, 26, 46, { c: B, w: 1.6, k: 6 }) + t(20, 82, o.Ve || "V_e", { a: "end", g: 1, t: 10.5, c: rq(o.Ve || "", B) }) + fl(306, 112, 306, 46, { c: B, w: 1.6, k: 6 }) + t(314, 82, o.Vs || "V_s", { g: 1, t: 10.5, c: rq(o.Vs || "", B) }) +
      lignes(o.Lx || 330, o.Ly || 112, L, { t: 10.5 }) + `</g></svg>`; };

  /* ---------- Terminale, séquence 13 : modulations numériques ---------- */
  // Le chronogramme d'une modulation : une case par bit, la valeur du bit au-dessus (o.haut, sinon o.bits), le signal modulé dans la case, un texte dessous (o.bas).
  // o.type : "ask" (bit 0 : amplitude moitié), "ook" (bit 0 : rien), "fsk" (bit 0 : f_p, bit 1 : 2·f_p), "psk" (bit 1 : phase retournée) ; o.ici : le rang (à partir de 1) de la case en couleur ; o.L : lignes dessous.
  D.modul = (o) => { const bits = String(o.bits || "").replace(/[^01]/g, ""), n = bits.length || 1, w = 400 / n, ty = o.type || "ask", L = o.L || [], H = 138 + (L.length ? 6 + 17 * L.length : 0), y0 = 80;
    let d = "";
    [...bits].forEach((b, i) => { const x0 = 40 + i * w, A = ty === "ook" ? (b === "1" ? 30 : 0) : ty === "ask" ? (b === "1" ? 30 : 15) : 26, cyc = ty === "fsk" ? (b === "1" ? 4 : 2) : 3, ph = ty === "psk" && b === "1" ? Math.PI : 0;
      for (let k = 0; k <= 48; k++) { const x = x0 + (w * k) / 48, y = y0 - A * Math.sin(2 * Math.PI * cyc * k / 48 + ph); d += `${d ? " L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; } });
    const haut = o.haut || [...bits], bas = o.bas || [];
    return svg(460, H, `Le chronogramme d'un signal modulé, une case par bit : ${{ ask: "l'amplitude change avec le bit", ook: "la sinusoïde est coupée pour un 0", fsk: "la fréquence change avec le bit", psk: "la sinusoïde s'inverse avec le bit" }[ty] || ""}. Bits : ${haut.join(" ")}.${bas.length ? " Dessous : " + bas.filter(Boolean).join(", ") + "." : ""} ${L.join(". ")}.`, 510) +
      (o.ici ? `<rect x="${(40 + (o.ici - 1) * w).toFixed(1)}" y="8" width="${w.toFixed(1)}" height="${y0 + 56}" fill="${O}" fill-opacity="0.15"/>` : "") +
      [...Array(n + 1)].map((_, i) => l(+(40 + i * w).toFixed(1), 8, +(40 + i * w).toFixed(1), y0 + 40, { w: 1, d: "3 3", c: GRIS })).join("") +
      t(34, 24, "bits", { a: "end", t: 9.5 }) + haut.map((s, i) => t(+(40 + (i + 0.5) * w).toFixed(1), 24, s, { a: "middle", g: 1, t: 12 })).join("") +
      l(40, y0, 440, y0, { w: 0.8, c: GRIS }) + t(34, y0 + 4, "signal", { a: "end", t: 9.5 }) + che(d, { c: B, w: 1.8 }) +
      bas.map((s, i) => (s ? t(+(40 + (i + 0.5) * w).toFixed(1), y0 + 52, s, { a: "middle", g: 1, t: 10 }) : "")).join("") + lignes(14, 152, L, { t: 10.5 }) + `</svg>`; };

  /* ---------- Première SI, séquence 1 : les lois de l'électricité (schémas) ---------- */
  const INK = "var(--d-i, #15202b)";   // un trait ou un texte posé sur un fond blanc reste sombre, même en mode sombre
  // Un symbole centré en (x, y) sur un fil horizontal (v : vertical). k : "R" résistance, "lampe", "moteur", "del", "C" condensateur, "boite" (un récepteur, en gris), "pile" (le générateur : + en haut).
  const symE = (k, x, y, v) => {
    if (k === "lampe") return rond(x, y, 11, { f: "var(--d-w, #fff)", w: 1.8 }) + l(x - 7.8, y - 7.8, x + 7.8, y + 7.8, { w: 1.4, c: INK }) + l(x - 7.8, y + 7.8, x + 7.8, y - 7.8, { w: 1.4, c: INK });
    if (k === "moteur") return rond(x, y, 13, { f: "var(--d-w, #fff)", w: 1.8 }) + `<text x="${x}" y="${y + 4.5}" font-size="12" font-weight="700" fill="${INK}" text-anchor="middle">M</text>`;
    if (k === "boite") return `<rect x="${v ? x - 11 : x - 20}" y="${v ? y - 20 : y - 11}" width="${v ? 22 : 40}" height="${v ? 40 : 22}" fill="var(--paper, #fff)"/>` + bo(v ? x - 11 : x - 20, v ? y - 20 : y - 11, v ? 22 : 40, v ? 40 : 22, { f: GRIS, fo: 0.6 });
    if (k === "C") return v ? `<rect x="${x - 13}" y="${y - 4}" width="26" height="8" fill="var(--paper, #fff)"/>` + l(x - 13, y - 4, x + 13, y - 4, { w: 2.6 }) + l(x - 13, y + 4, x + 13, y + 4, { w: 2.6 })
      : `<rect x="${x - 4}" y="${y - 13}" width="8" height="26" fill="var(--paper, #fff)"/>` + l(x - 4, y - 13, x - 4, y + 13, { w: 2.6 }) + l(x + 4, y - 13, x + 4, y + 13, { w: 2.6 });
    if (k === "del") return v ? `<polygon points="${x - 10},${y - 9} ${x + 10},${y - 9} ${x},${y + 8}" fill="var(--d-w, #fff)" stroke="currentColor" stroke-width="1.6"/>` + l(x - 10, y + 8, x + 10, y + 8, { w: 2.4 }) + fl(x + 12, y - 2, x + 22, y - 10, { w: 1.2, k: 5 }) + fl(x + 12, y + 6, x + 22, y - 2, { w: 1.2, k: 5 })
      : `<polygon points="${x - 9},${y - 10} ${x - 9},${y + 10} ${x + 8},${y}" fill="var(--d-w, #fff)" stroke="currentColor" stroke-width="1.6"/>` + l(x + 8, y - 10, x + 8, y + 10, { w: 2.4 }) + fl(x + 2, y - 12, x + 12, y - 22, { w: 1.2, k: 5 }) + fl(x + 8, y - 10, x + 18, y - 20, { w: 1.2, k: 5 });
    if (k === "pile") return rond(x, y, 16, { f: "var(--d-w, #fff)", w: 1.8 }) + `<text x="${x}" y="${y - 3}" font-size="13" font-weight="700" fill="${INK}" text-anchor="middle">+</text><text x="${x}" y="${y + 12}" font-size="13" font-weight="700" fill="${INK}" text-anchor="middle">−</text>`;
    return v ? bo(x - 7, y - 18, 14, 36, { f: "var(--d-w, #fff)", r: 1 }) : bo(x - 18, y - 7, 36, 14, { f: "var(--d-w, #fff)", r: 1 });
  };
  const SORTES = { R: "une résistance", lampe: "une lampe", moteur: "un moteur", del: "une DEL", C: "un condensateur", boite: "un récepteur", pile: "un générateur" };
  // un texte de schéma : en gras s'il porte une valeur, dans la couleur c (sauf « ? », en rouge)
  const ec = (x, y, s, a, c, tt) => (s ? t(x, y, s, { a: a || "middle", g: /[\d?]/.test(s) ? 1 : 0, c: c ? rq(s, c) : undefined, t: tt || 10.5 }) : "");
  const fI = (x1, y1, x2, y2) => fl(x1, y1, x2, y2, { c: B, w: 2.2, k: 8 }), fU = (x1, y1, x2, y2) => fl(x1, y1, x2, y2, { c: V, w: 1.4, k: 6 });
  const noeudPt = (x, y) => rond(x, y, 3.2, { f: "currentColor", w: 0 }), bornO = (x, y) => rond(x, y, 3.5, { f: "var(--paper, #fff)", w: 1.5 });
  const dits = (E) => (E || []).filter(Boolean).map((e) => [SORTES[e.k || "R"], e.nom, e.U].filter(Boolean).join(" ")).join(" ; ");

  // Un dipôle seul entre deux bornes. o.sorte : "R" (par défaut), "boite", "lampe", "moteur" ; o.nom : son nom ou sa valeur (au-dessus) ;
  // o.I : le courant (flèche bleue sur le fil, vers la droite) ; o.U : la tension (flèche verte dessous ; o.conv "generateur" : dans le sens de I, sinon en sens contraire ; o.Uvers "A" ou "B" l'impose) ;
  // o.app = { V, A } : un voltmètre en parallèle (au-dessus) et un ampèremètre en série, avec ce qu'ils affichent ; o.bornes = ["A", "B"] ; o.masse = { A, B } : les potentiels des bornes ; o.L : lignes dessous.
  D.dipole = (o) => { const ap = o.app || {}, L = o.L || [], k = o.sorte || "R", ms = o.masse, y = ap.V ? 86 : 46, xa = 40, xb = 300, xd = 170, vG = (o.Uvers || (o.conv === "generateur" ? "B" : "A")) === "A";
    const bas = ms ? y + 80 : o.U ? y + 42 : y + 14, H = bas + 8 + (L.length ? 6 + 17 * L.length : 0), hd = k === "boite" ? 11 : k === "moteur" ? 13 : 7;
    return svg(400, H, `Un dipôle entre deux bornes${o.conv ? ", fléché en convention " + (o.conv === "generateur" ? "générateur" : "récepteur") : ""}. ${[o.nom, o.I, o.U, ap.V && "le voltmètre indique " + ap.V, ap.A && "l'ampèremètre indique " + ap.A, ms && ms.A, ms && ms.B].concat(L).filter(Boolean).join(". ")}.`, 450) +
      l(xa, y, xb, y, { w: 1.6 }) + bornO(xa, y) + bornO(xb, y) + (o.bornes ? ec(xa, y - 10, o.bornes[0], "middle", null, 11.5) + ec(xb, y - 10, o.bornes[1], "middle", null, 11.5) : "") +
      (ap.V ? che(`M128 ${y} V${y - 40} H212 V${y}`, { w: 1.4 }) + noeudPt(128, y) + noeudPt(212, y) + app(170, y - 40, "V") + ec(170, y - 58, ap.V, "middle") : "") +
      (ap.A ? app(246, y, "A") + ec(246, y - 18, ap.A, "middle") : "") +
      symE(k, xd, y, false) + ec(xd, y - hd - 7, o.nom, "middle") +
      (o.I ? fI(62, y, 100, y) + ec(81, y - 10, o.I, "middle", B) : "") +
      (o.U ? (vG ? fU(196, y + 22, 144, y + 22) : fU(144, y + 22, 196, y + 22)) + ec(xd, y + 38, o.U, "middle", V) : "") +
      (ms ? l(xa, y + 62, xb, y + 62, { w: 1, d: "4 4", o: 0.7 }) + terre(xd, y + 62) + t(xd + 16, y + 76, "masse (0 V)", { t: 10 }) +
        fU(xa, y + 58, xa, y + 6) + ec(xa + 8, y + 42, ms.A, "start", V) + fU(xb, y + 58, xb, y + 6) + ec(xb - 8, y + 42, ms.B, "end", V) : "") +
      lignes(20, bas + 16, L) + `</svg>`; };

  // Un nœud et ses branches : o.br = [[direction, "entre" ou "sort", texte], …], direction parmi g, h, d, b, hg, hd, bg, bd ; o.L : lignes dessous.
  D.noeud = (o) => { const L = o.L || [], cx = 150, cy = 84, R0 = 60, A = { g: 180, d: 0, h: -90, b: 90, hg: -135, hd: -45, bg: 135, bd: 45 };
    const yb = Math.max(cy + 10, ...o.br.map(([d]) => { const si = Math.sin(A[d] * Math.PI / 180); return cy + (R0 + 6) * si + (si > 0.3 ? 12 : si < -0.3 ? -4 : 4); }));   // le bas du texte le plus bas
    return svg(420, Math.round(yb + 10 + (L.length ? 8 + 17 * L.length : 0)), `Un nœud où se rejoignent ${o.br.length} fils. ${o.br.map((x) => x[2] + (x[1] === "entre" ? " arrive au nœud" : " repart du nœud")).join(" ; ")}. ${L.join(". ")}.`, 470) +
      o.br.map(([d, s, txt]) => { const a = A[d] * Math.PI / 180, c = Math.cos(a), si = Math.sin(a), X = (r) => +(cx + r * c).toFixed(1), Y = (r) => +(cy + r * si).toFixed(1);
        return l(cx, cy, X(R0), Y(R0), { w: 1.6 }) + (s === "entre" ? fI(X(48), Y(48), X(16), Y(16)) : fI(X(16), Y(16), X(48), Y(48))) +
          ec(X(R0 + 6), Y(R0 + 6) + (si > 0.3 ? 12 : si < -0.3 ? -4 : 4), txt, Math.abs(c) < 0.3 ? "middle" : c > 0 ? "start" : "end", B, 11); }).join("") +
      rond(cx, cy, 4.5, { f: "currentColor", w: 0 }) + lignes(20, Math.round(yb + 26), L) + `</svg>`; };

  // Une maille (un circuit série) : le générateur à gauche (o.gen : sa tension, flèche verte vers la borne + ; o.genNom : pile, batterie…) ;
  // o.haut = [{ k, nom, U }, …] : 1 à 3 dipôles sur le fil du haut ; o.droite = { k, nom, U } : un dipôle sur le fil de droite (la sortie d'un pont diviseur) ;
  // U : la tension du dipôle (flèche verte, en sens contraire du courant) ; o.I : le courant (en bas) ; o.Is = [en haut, à droite, en bas] : trois courants ; o.parcours : le sens de parcours ; o.L : lignes dessous.
  D.maille = (o) => { const Hh = o.haut || [], n = Hh.length, dr = o.droite, X = (i) => (n === 1 ? (dr ? 175 : 185) : n === 2 ? (dr ? 130 + i * 112 : 140 + i * 110) : 115 + i * 75), x0 = 40, x1 = 330, y0 = 40, y1 = 130, ym = 85, L = o.L || [], Is = o.Is || [];
    const Ib = Is[2] || o.I, bas = Ib ? y1 + 20 : y1 + 6, H = bas + 8 + (L.length ? 6 + 17 * L.length : 0);
    return svg(460, H, `Un circuit série (une maille) : un générateur${o.genNom ? " (" + o.genNom + ")" : ""}${o.gen ? " de tension " + o.gen : ""}, puis ${dits(Hh.concat([dr]))}. ${[o.I].concat(Is, o.parcours ? ["le sens de parcours est dessiné au milieu"] : [], L).filter(Boolean).join(". ")}.`, 510) +
      che(`M${x0} ${y0} H${x1} V${y1} H${x0} Z`, { w: 1.6 }) + symE("pile", x0, ym, true) + (o.gen ? fU(x0 + 22, ym + 18, x0 + 22, ym - 18) + ec(x0 + 30, ym + 4, o.gen, "start", V) : "") + (o.genNom ? t(x0 + 30, ym + 19, o.genNom, { t: 10 }) : "") +
      Hh.map((e, i) => symE(e.k || "R", X(i), y0, false) + ec(X(i), e.k === "del" ? y0 - 26 : y0 - 14, e.nom, "middle") + (e.U ? fU(X(i) + 18, y0 + 18, X(i) - 18, y0 + 18) + ec(X(i), y0 + 34, e.U, "middle", V) : "")).join("") +
      (dr ? symE(dr.k || "R", x1, ym, true) + ec(x1 - 16, ym + 4, dr.nom, "end") + (dr.U ? fU(x1 + 16, ym + 20, x1 + 16, ym - 20) + ec(x1 + 24, ym + 4, dr.U, "start", V) : "") : "") +
      (Is[0] ? fI(52, y0, 84, y0) + ec(68, y0 + 17, Is[0], "middle", B) : "") + (Is[1] && !dr ? fI(x1, ym - 18, x1, ym + 18) + ec(x1 + 10, ym + 4, Is[1], "start", B) : "") +
      (Ib ? fI(215, y1, 175, y1) + ec(195, y1 + 17, Ib, "middle", B) : "") +
      (o.parcours ? che("M180 104 A15 15 0 1 1 195 119", { w: 1.6 }) + `<polygon points="188,119 196,114.5 196,123.5" fill="currentColor"/>` + t(216, 108, "sens de parcours", { t: 10 }) : "") +
      lignes(20, bas + 16, L) + `</svg>`; };

  // Des branches en parallèle entre le fil du haut et celui du bas : o.gen (le générateur à gauche, sa tension ; o.genNom) ou, sans générateur, deux bornes o.bornes = ["A", "C"] ;
  // o.br = [{ el: [{ k, nom, U }, …] (1 ou 2 dipôles), I }, …] (2 ou 3 branches) ; o.I : le courant du générateur ; o.serie / o.serieBas : un dipôle sur le fil du haut / du bas, avant les branches ;
  // o.noeuds = ["A", "B"] : les lettres des nœuds ; o.L : lignes dessous.
  D.branches = (o) => { const Br = o.br || [], n = Br.length, sr = o.serie, sb = o.serieBas, xs = sr || sb ? 180 : 140, pas = n === 3 ? 110 : 150, XB = (i) => xs + i * pas, x0 = 40, y0 = 34, y1 = 150, ym = 92, L = o.L || [];
    const xf = XB(n - 1), bas = sb ? y1 + 26 : y1 + 8, H = bas + 8 + (L.length ? 6 + 17 * L.length : 0);
    return svg(460, H, `Des branches en parallèle${o.gen ? ", alimentées par un générateur" + (o.genNom ? " (" + o.genNom + ")" : "") + " de tension " + o.gen : o.bornes ? " entre les points " + o.bornes.join(" et ") : ""}. ${sr ? "En série sur le fil du haut : " + dits([sr]) + ". " : ""}${sb ? "En série sur le fil du bas : " + dits([sb]) + ". " : ""}${Br.map((b, i) => "Branche " + (i + 1) + " : " + dits(b.el) + (b.I ? ", courant " + b.I : "")).join(". ")}. ${[o.I].concat(L).filter(Boolean).join(". ")}.`, 510) +
      l(x0, y0, xf, y0, { w: 1.6 }) + l(x0, y1, xf, y1, { w: 1.6 }) +
      (o.gen || o.genNom ? l(x0, y0, x0, y1, { w: 1.6 }) + symE("pile", x0, ym, true) + (o.gen ? fU(x0 + 22, ym + 18, x0 + 22, ym - 18) + ec(x0 + 30, ym + 4, o.gen, "start", V) : "") + (o.genNom ? t(x0 + 30, ym + 19, o.genNom, { t: 10 }) : "")
        : bornO(x0, y0) + bornO(x0, y1) + (o.bornes ? ec(x0 - 9, y0 + 4, o.bornes[0], "end", null, 11.5) + ec(x0 - 9, y1 + 4, o.bornes[1], "end", null, 11.5) : "")) +
      (sr ? symE(sr.k || "R", 105, y0, false) + ec(105, y0 - 14, sr.nom, "middle") + (sr.U ? fU(123, y0 + 18, 87, y0 + 18) + ec(105, y0 + 34, sr.U, "middle", V) : "") : "") +
      (sb ? symE(sb.k || "R", 105, y1, false) + ec(105, y1 + 22, sb.nom, "middle") + (sb.U ? fU(87, y1 - 16, 123, y1 - 16) + ec(105, y1 - 24, sb.U, "middle", V) : "") : "") +
      (o.I ? (sr ? fI(48, y0, 82, y0) + ec(66, y0 + 18, o.I, "middle", B) : fI(56, y0, 100, y0) + ec(78, y0 - 10, o.I, "middle", B)) : "") +
      Br.map((b, i) => { const x = XB(i), E = b.el || [], Y = E.length === 1 ? [ym + 4] : [74, 118];
        return l(x, y0, x, y1, { w: 1.6 }) + (i < n - 1 ? noeudPt(x, y0) + noeudPt(x, y1) : "") +
          (b.I ? fI(x, y0 + 4, x, E.length === 1 ? y0 + 30 : y0 + 19) + ec(x + 8, y0 + 18, b.I, "start", B) : "") +
          E.map((e, j) => symE(e.k || "R", x, Y[j], true) + ec(x + 14, Y[j] - (e.U ? 2 : -4), e.nom, "start") + (e.U ? fU(x - 13, Y[j] + 18, x - 13, Y[j] - 18) + ec(x + 14, Y[j] + 12, e.U, "start", V) : "")).join(""); }).join("") +
      (o.noeuds ? ec(XB(0) - 7, y0 - 7, o.noeuds[0], "end", null, 11.5) + ec(XB(0) - 7, y1 + 16, o.noeuds[1], "end", null, 11.5) : "") +
      lignes(20, bas + 16, L) + `</svg>`; };

  // Une association de dipôles entre deux bornes A et B : o.mode "serie", "parallele" ou "mixte" (les deux premiers en parallèle, puis le dernier en série) ;
  // o.R : les textes des dipôles ; o.k : "R" (par défaut) ou "C" ; o.eq : la valeur équivalente (dessous) ; o.I : le courant qui entre en A ; o.Ib : les courants des branches ; o.L : lignes dessous.
  D.assoc = (o) => { const R0 = o.R || [], k = o.k || "R", L = o.L || [], m = o.mode || "serie", Ib = o.Ib || [];
    const par = m === "serie" ? [] : m === "mixte" ? R0.slice(0, 2) : R0, se = m === "serie" ? R0 : m === "mixte" ? R0.slice(2) : [], np = par.length;
    const h = np ? (np - 1) * 40 : 0, yc = np ? 30 + h / 2 + (np > 1 ? 10 : 0) : 46, Yp = (i) => yc - h / 2 + i * 40, xg = 110, xd = m === "mixte" ? 270 : 300, xm = (xg + xd) / 2 + 12;
    const bas = (np ? Yp(np - 1) : yc) + 14, yeq = bas + 18, H = yeq + 10 + (L.length ? 8 + 17 * L.length : 0);
    const quoi = k === "C" ? ["un condensateur", "des condensateurs"] : ["une résistance", "des résistances"];
    return svg(420, H, `Entre les bornes A et B, ${m === "serie" ? quoi[1] + " en série" : m === "parallele" ? quoi[1] + " en parallèle" : "deux " + (k === "C" ? "condensateurs" : "résistances") + " en parallèle, puis " + quoi[0] + " en série"} : ${R0.join(", ")}. ${[o.I && "courant qui entre : " + o.I].concat(Ib, [o.eq], L).filter(Boolean).join(". ")}.`, 470) +
      bornO(30, yc) + bornO(390, yc) + ec(30, yc + 20, "A", "middle", null, 11.5) + ec(390, yc + 20, "B", "middle", null, 11.5) +
      (m === "serie" ? l(30, yc, 390, yc, { w: 1.6 }) + se.map((s, i) => { const x = 30 + (i + 1) * 360 / (se.length + 1); return symE(k, x, yc, false) + ec(x, yc - 18, s, "middle"); }).join("")
        : l(30, yc, xg, yc, { w: 1.6 }) + l(xd, yc, 390, yc, { w: 1.6 }) + l(xg, Yp(0), xg, Yp(np - 1), { w: 1.6 }) + l(xd, Yp(0), xd, Yp(np - 1), { w: 1.6 }) + noeudPt(xg, yc) + noeudPt(xd, yc) +
          par.map((s, i) => l(xg, Yp(i), xd, Yp(i), { w: 1.6 }) + symE(k, xm, Yp(i), false) + ec(xm, Yp(i) - (k === "C" ? 18 : 12), s, "middle") + (Ib[i] ? fI(xg + 10, Yp(i), xg + 40, Yp(i)) + ec(xg + 25, Yp(i) - 10, Ib[i], "middle", B) : "")).join("") +
          (m === "mixte" ? se.map((s) => symE(k, 335, yc, false) + ec(335, yc - 18, s, "middle")).join("") : "")) +
      (o.I ? fI(42, yc, 84, yc) + ec(63, yc - 10, o.I, "middle", B) : "") + ec(210, yeq, o.eq, "middle") + lignes(20, yeq + 22, L) + `</svg>`; };

  /* ---------- Première SI, séquence 1 : les transmissions (roues dentées, poulies, chaîne, vis) ---------- */
  // Une roue dentée de rayon r (au primitif), centrée en (x, y) ; dc : décalée d'une demi-dent, pour engrener avec sa voisine.
  const dentee = (x, y, r, dc) => { const n = Math.max(10, Math.round(r / 3)), st = 2 * Math.PI / n; let d = "";
    for (let i = 0; i < n; i++) { const a = i * st + (dc ? st / 2 : 0); [[r - 3, a], [r + 3, a + st * 0.15], [r + 3, a + st * 0.45], [r - 3, a + st * 0.6]].forEach(([q, b], k) => { d += (i + k ? " L" : "M") + (x + q * Math.cos(b)).toFixed(1) + " " + (y + q * Math.sin(b)).toFixed(1); }); }
    return che(d + " Z", { f: GRIS, fo: 0.55, w: 1.3 }) + rond(x, y, Math.min(7, r * 0.25), { f: "var(--paper, #fff)", w: 1.3 }) + rond(x, y, 1.8, { f: "currentColor", w: 0 }); };
  const poulie = (x, y, r) => rond(x, y, r, { f: GRIS, fo: 0.55, w: 1.5 }) + rond(x, y, r - 5, { w: 1 }) + rond(x, y, Math.min(7, r * 0.25), { f: "var(--paper, #fff)", w: 1.3 }) + rond(x, y, 1.8, { f: "currentColor", w: 0 });
  // une flèche de rotation au-dessus d'une roue (rayon R) : dans le sens des aiguilles d'une montre (hor) ou non
  const tourne = (x, y, R, hor, c) => { const P = (a) => [x + R * Math.cos(a * Math.PI / 180), y - R * Math.sin(a * Math.PI / 180)], s = P(hor ? 150 : 30), e = P(hor ? 30 : 150), th = (hor ? 30 : 150) * Math.PI / 180;
    const u = hor ? [Math.sin(th), Math.cos(th)] : [-Math.sin(th), -Math.cos(th)], nx = -u[1], ny = u[0], f = (v) => v.toFixed(1);
    return che(`M${f(s[0])} ${f(s[1])} A${R} ${R} 0 0 ${hor ? 1 : 0} ${f(e[0])} ${f(e[1])}`, { c: c || B, w: 2 }) +
      `<polygon points="${f(e[0] + 5 * u[0])},${f(e[1] + 5 * u[1])} ${f(e[0] - 4 * u[0] + 4.5 * nx)},${f(e[1] - 4 * u[1] + 4.5 * ny)} ${f(e[0] - 4 * u[0] - 4.5 * nx)},${f(e[1] - 4 * u[1] - 4.5 * ny)}" fill="${c || B}"/>`; };
  // Des roues qui se transmettent la rotation : o.type "engrenage" (roues dentées en contact, 1 à 4), "poulies" (et leur courroie), "chaine" (deux pignons et leur chaîne) ;
  // o.v : leurs tailles relatives (Z ou d, une par roue) ; o.T = [[lignes de la roue 1], [lignes de la dernière roue]] : sous les roues, à gauche et à droite (o.sous : sous chaque roue) ;
  // o.sens = [true (sens des aiguilles d'une montre), false, "?" (le sens cherché) ou null, une valeur par roue] ; o.a : l'entraxe (cote) ; o.d : le diamètre de la roue (une seule roue) ; o.L : lignes dessous.
  D.roues = (o) => { const ty = o.type || "engrenage", v = o.v || [1], n = v.length, vm = Math.max(...v), r = v.map((x) => Math.max(15, Math.round(56 * x / vm))), rm = Math.max(...r), T = o.T || [], L = o.L || [], S = o.sens || [];
    const X = [0]; for (let i = 1; i < n; i++) X.push(X[i - 1] + r[i - 1] + r[i] + (ty === "engrenage" ? 0 : 86));
    const dx = 220 - (X[0] - r[0] + X[n - 1] + r[n - 1]) / 2; for (let i = 0; i < n; i++) X[i] += dx;
    const yc = rm + (S.some((x) => x === true || x === false || x === "?") ? 30 : 10), yb = yc + rm + (o.a || o.d ? 34 : 8), nl = n === 1 ? 0 : Math.max(0, ...T.map((x) => (x || []).length)), ybas = yb + 14 + 15 * nl, H = ybas + (L.length ? 8 + 17 * L.length : 0);
    const xm = n === 1 ? X[0] : ty === "engrenage" && n === 2 ? X[0] + r[0] : (X[0] + X[n - 1]) / 2;
    const tg = (i, j, bas) => { const sp = (r[i] - r[j]) / (X[j] - X[i]), cp = Math.sqrt(1 - sp * sp), k = bas ? 1 : -1; return `M${(X[i] + r[i] * sp).toFixed(1)} ${(yc + k * r[i] * cp).toFixed(1)} L${(X[j] + r[j] * sp).toFixed(1)} ${(yc + k * r[j] * cp).toFixed(1)}`; };
    const nom = ty === "poulies" ? "deux poulies reliées par une courroie" : ty === "chaine" ? "deux roues dentées reliées par une chaîne" : n === 1 ? "une roue dentée" : n + " roues dentées en contact, à la suite";
    return svg(440, H, `${nom[0].toUpperCase() + nom.slice(1)}. ${T.map((x) => (x || []).join(", ")).filter(Boolean).join(" ; ")}.${o.a ? " Entraxe : " + o.a + "." : ""}${o.d ? " Diamètre : " + o.d + "." : ""} ${L.join(". ")}.`, 490) +
      (ty === "engrenage" ? X.map((x, i) => dentee(x, yc, r[i], i % 2 === 1)).join("") : (ty === "chaine" ? dentee(X[0], yc, r[0]) + dentee(X[1], yc, r[1]) : poulie(X[0], yc, r[0]) + poulie(X[1], yc, r[1])) +
        che(tg(0, 1, false) + " " + tg(0, 1, true), { w: ty === "chaine" ? 3 : 2.6, d: ty === "chaine" ? "3 2" : null })) +
      X.map((x, i) => (S[i] === "?" ? ec(x, yc - r[i] - 12, "sens ?", "middle", null, 11) : S[i] === true || S[i] === false ? tourne(x, yc, r[i] + 9, S[i]) : "")).join("") +
      (o.a && n > 1 ? l(X[0], yc, X[0], yc + rm + 18, { w: 1, d: "3 3" }) + l(X[n - 1], yc, X[n - 1], yc + rm + 18, { w: 1, d: "3 3" }) + cote(X[0], yc + rm + 14, X[n - 1], yc + rm + 14) + ec((X[0] + X[n - 1]) / 2, yc + rm + 29, o.a, "middle") : "") +
      (o.d && n === 1 ? l(X[0] - r[0], yc, X[0] - r[0], yc + r[0] + 18, { w: 1, d: "3 3" }) + l(X[0] + r[0], yc, X[0] + r[0], yc + r[0] + 18, { w: 1, d: "3 3" }) + cote(X[0] - r[0], yc + r[0] + 14, X[0] + r[0], yc + r[0] + 14) + ec(X[0], yc + r[0] + 29, o.d, "middle") : "") +
      (n === 1 ? (T[0] || []).map((s, k) => ec(X[0] + r[0] + 22, yc - 8 * ((T[0] || []).length - 1) + 15 * k + 4, s, "start")).join("")
        : o.sous ? T.map((x, i) => (x || []).map((s, k) => ec(X[i === 0 ? 0 : n - 1], yb + 14 + 15 * k, s, "middle")).join("")).join("")
        : (T[0] || []).map((s, k) => ec(xm - 12, yb + 14 + 15 * k, s, "end")).join("") + (T[1] || []).map((s, k) => ec(xm + 12, yb + 14 + 15 * k, s, "start")).join("")) +
      lignes(20, ybas + 16, L) + `</svg>`; };
  // Une roue et sa vis sans fin (vue de face) : o.vis = [lignes de la vis], o.roue = [lignes de la roue] ; o.L : lignes dessous.
  D.visSansFin = (o) => { const L = o.L || [], x = 250, y = 66, r = 46, H = 152 + (L.length ? 8 + 17 * L.length : 0);
    return svg(440, H, `Une roue dentée entraînée par une vis sans fin placée dessous, à angle droit. Vis : ${(o.vis || []).join(", ")}. Roue : ${(o.roue || []).join(", ")}. ${L.join(". ")}.`, 490) +
      dentee(x, y, r) + tourne(x, y, r + 9, true) + `<rect x="150" y="${y + r + 4}" width="200" height="24" rx="6" fill="${GRIS}" fill-opacity="0.55" stroke="currentColor" stroke-width="1.5"/>` +
      Array.from({ length: 19 }, (_, i) => l(158 + i * 10, y + r + 6, 166 + i * 10, y + r + 26, { w: 1 })).join("") + l(118, y + r + 16, 150, y + r + 16, { w: 3 }) + l(350, y + r + 16, 380, y + r + 16, { w: 3 }) +
      che(`M112 ${y + r + 2} A6 14 0 0 1 112 ${y + r + 30}`, { c: B, w: 2 }) + `<polygon points="112,${y + r + 30} 120,${y + r + 25} 114,${y + r + 22}" fill="${B}"/>` +
      (o.vis || []).map((s, k) => ec(100, y + r + 14 + 15 * k, s, "end")).join("") + (o.roue || []).map((s, k) => ec(x + r + 22, y - 10 + 15 * k, s, "start")).join("") + lignes(20, 168, L) + `</svg>`; };
  // Une rotation transformée en translation : o.type "cremaillere" (un pignon sur une crémaillère) ou "visEcrou" (une vis et son écrou) ;
  // o.T : les textes du pignon ou de la vis ; o.V : la vitesse de translation (flèche bleue) ; o.dep : un déplacement, une course (cote) ; o.L : lignes dessous.
  D.transfo = (o) => { const L = o.L || [], T = o.T || [], cr = o.type === "cremaillere", H = (cr ? (o.dep ? 168 : 136) : 146) + (L.length ? 8 + 17 * L.length : 0);
    if (cr) return svg(440, H, `Un pignon qui engrène avec une crémaillère : quand il tourne, la crémaillère avance en ligne droite. ${T.concat([o.V, o.dep], L).filter(Boolean).join(". ")}.`, 490) +
      dentee(150, 62, 40) + tourne(150, 62, 49, false) + che("M40 108 " + Array.from({ length: 30 }, (_, i) => `H${46 + i * 12} V102 H${52 + i * 12} V108`).join(" ") + " H400 V124 H40 Z", { f: GRIS, fo: 0.55, w: 1.3 }) +
      T.map((s, k) => ec(212, 30 + 15 * k, s, "start")).join("") + (o.V ? fl(262, 92, 342, 92, { c: B, w: 2.4, k: 9 }) + ec(302, 84, o.V, "middle", B) : "") +
      (o.dep ? l(150, 108, 150, 146, { w: 1, d: "3 3" }) + l(330, 124, 330, 146, { w: 1, d: "3 3" }) + cote(150, 142, 330, 142) + ec(240, 158, o.dep, "middle") : "") + lignes(20, o.dep ? 184 : 152, L) + `</svg>`;
    return svg(440, H, `Une vis qui tourne et son écrou qui avance en ligne droite. ${T.concat([o.V, o.dep], L).filter(Boolean).join(". ")}.`, 490) +
      `<rect x="50" y="56" width="350" height="20" rx="3" fill="${GRIS}" fill-opacity="0.4" stroke="currentColor" stroke-width="1.4"/>` + Array.from({ length: 34 }, (_, i) => l(56 + i * 10, 56, 62 + i * 10, 76, { w: 1 })).join("") +
      bo(196, 44, 58, 44, { f: GRIS, fo: 0.9 }) + t(225, 70, "écrou", { a: "middle", t: 10, c: INK }) + l(26, 66, 50, 66, { w: 3 }) + che("M34 46 A7 20 0 0 1 34 86", { c: B, w: 2 }) + `<polygon points="34,86 42,80 36,76" fill="${B}"/>` +
      T.map((s, k) => ec(26, 108 + 15 * k, s, "start")).join("") + (o.V ? fl(200, 30, 256, 30, { c: B, w: 2.4, k: 9 }) + ec(266, 34, o.V, "start", B) : "") +
      (o.dep ? l(225, 88, 225, 112, { w: 1, d: "3 3" }) + l(390, 76, 390, 112, { w: 1, d: "3 3" }) + cote(225, 108, 390, 108) + ec(308, 124, o.dep, "middle") : "") + lignes(20, 162, L) + `</svg>`; };

  /* ---------- Première SI, séquence 1 : l'analyse du besoin et SysML ---------- */
  const garde_ = (s) => String(s).replace(/_/g, "_​");   // dans un nom SysML, « radio_AUTO » garde son « _ »
  // La bête à cornes, ses trois questions et le système au milieu ; o.sys : le système ; o.L : lignes dessous.
  D.beteCornes = (o) => { const L = o.L || [], H = 168 + (L.length ? 6 + 17 * L.length : 0);
    return svg(420, H, `La bête à cornes ${o.sys} : en haut à gauche « À qui rend-il service ? », en haut à droite « Sur quoi agit-il ? », en bas « Dans quel but ? ». ${L.join(". ")}.`, 470) +
      bo(16, 10, 166, 34, { f: GRIS, fo: 0.35 }) + t(99, 31, "À qui rend-il service ?", { a: "middle", t: 10.5, c: "currentColor" }) + bo(238, 10, 166, 34, { f: GRIS, fo: 0.35 }) + t(321, 31, "Sur quoi agit-il ?", { a: "middle", t: 10.5, c: "currentColor" }) +
      che("M99 44 C99 70 130 82 150 84", { w: 1.6 }) + che("M321 44 C321 70 290 82 270 84", { w: 1.6 }) +
      `<ellipse cx="210" cy="90" rx="76" ry="20" fill="${GRIS}" fill-opacity="0.75" stroke="currentColor" stroke-width="1.6"/>` + t(210, 94, o.sys, { a: "middle", g: 1, t: 10.5, c: INK }) +
      che("M210 110 V126", { w: 1.6 }) + `<polygon points="210,132 205,123 215,123" fill="currentColor"/>` + bo(118, 132, 184, 28, { f: GRIS, fo: 0.35 }) + t(210, 150, "Dans quel but ?", { a: "middle", t: 10.5, c: "currentColor" }) +
      lignes(20, 186, L) + `</svg>`; };
  // Un diagramme de séquence réduit : l'acteur (o.acteur) et le système (o.sys), 4 messages de haut en bas ; o.ref = [rang, texte] : le seul message écrit ;
  // o.ask : le rang du message cherché (bande et « ? ») ; les autres messages sont des pointillés gris. o.L : lignes dessous.
  D.sequence = (o) => { const L = o.L || [], Y = (k) => 86 + (k - 1) * 28, H = 196 + (L.length ? 6 + 17 * L.length : 0);
    return svg(440, H, `Un diagramme de séquence : l'acteur ${o.acteur} à gauche, le système ${o.sys} à droite, quatre messages de haut en bas.${o.ref ? " Message " + o.ref[0] + " : " + o.ref[1] + "." : ""}${o.ask ? " Le message " + o.ask + " est à trouver." : ""} ${L.join(". ")}.`, 490) +
      rond(110, 14, 6) + l(110, 20, 110, 33) + l(100, 25, 120, 25) + l(110, 33, 102, 43) + l(110, 33, 118, 43) + t(110, 56, o.acteur, { a: "middle", t: 10 }) +
      bo(300, 16, 110, 30, { f: GRIS, fo: 0.75 }) + t(355, 35, o.sys, { a: "middle", g: 1, t: 10.5, c: INK }) + l(110, 62, 110, 186, { w: 1.2, d: "5 4" }) + l(355, 46, 355, 186, { w: 1.2, d: "5 4" }) +
      fl(26, 66, 26, 180, { w: 1.2, k: 7 }) + t(26, 60, "temps", { a: "middle", t: 9.5 }) +
      [1, 2, 3, 4].map((k) => (o.ask === k ? `<rect x="118" y="${Y(k) - 16}" width="230" height="22" rx="4" fill="${R}" fill-opacity="0.1" stroke="${R}" stroke-width="1"/>` + t(233, Y(k), "?", { a: "middle", t: 13 })
        : o.ref && o.ref[0] === k ? (/^L'(utilisateur|usager)/.test(o.ref[1]) ? fl(112, Y(k), 353, Y(k), { w: 1.5, k: 7 }) : fl(353, Y(k), 112, Y(k), { w: 1.5, k: 7 })) + t(233, Y(k) - 5, garde_(o.ref[1]), { a: "middle", t: 9 }) : l(116, Y(k), 349, Y(k), { w: 1.2, d: "2 4", c: GRIS }))).join("") +
      lignes(20, 214, L) + `</svg>`; };
  // Une exigence et ses sous-exigences (relation de contenance ⊕) : o.parent = [Id, texte], o.enfants = [[Id, texte], …] (3 au plus) ; o.ici : le rang de l'enfant mis en couleur.
  D.exigences = (o) => { const E = o.enfants || [], n = E.length, X = (i) => 220 + (i - (n - 1) / 2) * 142, boite = (x, y, w, id, tx, ici) => bo(x - w / 2, y, w, 50, { f: GRIS, fo: 0.3, c: ici ? O : undefined, w: ici ? 2.4 : 1.5 }) +
      t(x, y + 13, "«requirement»", { a: "middle", t: 9 }) + t(x, y + 28, "Id = " + id, { a: "middle", t: 10 }) + t(x, y + 43, tx, { a: "middle", g: 1, t: 10 });
    return svg(440, 160, `Un diagramme des exigences : l'exigence ${o.parent.join(" ")} contient ${E.map((e) => e.join(" ")).join(", ")}.`, 490) +
      boite(220, 6, 170, o.parent[0], o.parent[1]) + E.map((e, i) => l(220, 72, X(i), 104, { w: 1.4 })).join("") + rond(220, 64, 7, { f: "var(--paper, #fff)", w: 1.4 }) + l(213, 64, 227, 64, { w: 1.2 }) + l(220, 57, 220, 71, { w: 1.2 }) +
      E.map((e, i) => boite(X(i), 104, 132, e[0], e[1], o.ici === i)).join("") + `</svg>`; };
  // Un diagramme de définition de blocs à compléter : le bloc o.tout en haut, ses blocs o.parties dessous, reliés par une relation inconnue (« ? »). o.L : lignes dessous.
  D.bdd = (o) => { const P = o.parties || [], n = P.length, w = n === 3 ? 124 : 160, X = (i) => 220 + (i - (n - 1) / 2) * (w + 18), L = o.L || [], H = 154 + (L.length ? 6 + 17 * L.length : 0);
    const bloc = (x, y, bw, nom) => bo(x - bw / 2, y, bw, 38, { f: GRIS, fo: 0.45 }) + t(x, y + 14, "«block»", { a: "middle", t: 9 }) + t(x, y + 30, nom, { a: "middle", g: 1, t: 10.5 });
    return svg(440, H, `Un diagramme de définition de blocs : le bloc ${o.tout} en haut, ${P.join(", ")} dessous ; le symbole de la relation est à trouver. ${L.join(". ")}.`, 490) +
      bloc(220, 8, 170, o.tout) + P.map((p, i) => l(X(i), 108, 220, 70, { w: 1.4 })).join("") + bo(208, 48, 24, 20, { f: "var(--paper, #fff)", c: R, w: 1.4 }) + t(220, 63, "?", { a: "middle", t: 13 }) +
      P.map((p, i) => bloc(X(i), 108, w, p)).join("") + lignes(20, 172, L) + `</svg>`; };

  // Un diagramme de bloc interne réduit : deux parties, leurs ports et le flux qui va de l'une à l'autre (sa nature est cherchée). o.A, o.B : les noms des parties ; o.L : lignes dessous.
  D.ibd = (o) => { const L = o.L || [], H = 104 + (L.length ? 6 + 17 * L.length : 0);
    return svg(440, H, `Un diagramme de bloc interne : ${o.A || "une partie"} envoie un flux à ${o.B || "une autre partie"} par leurs ports ; la nature du flux est à trouver. ${L.join(". ")}.`, 490) +
      bo(10, 6, 420, 90, { r: 6, d: "5 4", w: 1.2 }) + t(18, 20, "ibd", { t: 9.5 }) + bo(40, 30, 130, 46, { f: GRIS, fo: 0.45 }) + t(105, 57, o.A || "partie qui envoie", { a: "middle", t: 10.5 }) +
      bo(270, 30, 130, 46, { f: GRIS, fo: 0.45 }) + t(335, 57, o.B || "partie qui reçoit", { a: "middle", t: 10.5 }) + bo(166, 49, 9, 9, { f: "var(--paper, #fff)", r: 0, w: 1.4 }) + bo(265, 49, 9, 9, { f: "var(--paper, #fff)", r: 0, w: 1.4 }) +
      fl(177, 53.5, 263, 53.5, { c: O, w: 3, k: 9 }) + t(220, 44, "?", { a: "middle", t: 13 }) + lignes(20, 122, L) + `</svg>`; };

  // La famille des diagrammes SysML : exigences, comportement (UC, SD, STM), structure (BDD, IBD). o.L : lignes dessous.
  D.sysmlFamille = (o) => { const L = o.L || [], G = [[75, "Exigences", ["REQ : exigences"]], [220, "Comportement", ["UC : cas d'utilisation", "SD : séquence", "STM : états"]], [365, "Structure", ["BDD : blocs", "IBD : bloc interne"]]], H = 140 + (L.length ? 6 + 17 * L.length : 0);
    return svg(440, H, `Les diagrammes SysML : ${G.map((g) => g[1] + " (" + g[2].join(", ") + ")").join(" ; ")}. ${L.join(". ")}.`, 490) +
      bo(150, 6, 140, 26, { f: GRIS, fo: 0.6 }) + t(220, 23, "Diagrammes SysML", { a: "middle", g: 1, t: 10.5, c: INK }) +
      G.map(([x, nom, F]) => l(220, 32, x, 52, { w: 1.3 }) + bo(x - 62, 52, 124, 24, { f: GRIS, fo: 0.3 }) + t(x, 68, nom, { a: "middle", g: 1, t: 10.5 }) + F.map((f, k) => t(x, 94 + 15 * k, f, { a: "middle", t: 10 })).join("")).join("") +
      lignes(20, 158, L) + `</svg>`; };

  /* ---------- Première SI, séquence 2 : cinématique (trajet, solide en rotation) ---------- */
  // Un trajet en ligne droite de A à B : o.nom (le mobile, dans sa boîte en A), o.A et o.B (les textes sous les repères), o.d (la distance, cotée au-dessus), o.v (la vitesse, flèche bleue) ; o.L : lignes dessous.
  D.trajet = (o) => { const L = o.L || [], H = 132 + (L.length ? 6 + 17 * L.length : 0);
    return svg(420, H, `Un trajet en ligne droite de A à B${o.nom ? " : " + o.nom : ""}. ${[o.A && "en A : " + o.A, o.B && "en B : " + o.B, o.d && "distance : " + o.d, o.v && "vitesse : " + o.v].concat(L).filter(Boolean).join(". ")}.`, 470) +
      l(24, 90, 396, 90, { w: 2 }) + Array.from({ length: 26 }, (_, i) => l(30 + i * 14, 90, 24 + i * 14, 97, { w: 1, o: 0.45 })).join("") +
      [[70, "A", o.A], [350, "B", o.B]].map(([x, n, s]) => l(x, 84, x, 98, { w: 2 }) + t(x, 112, n, { a: "middle", g: 1, t: 11.5 }) + ec(x, 127, s, "middle")).join("") +
      bo(38, 62, 64, 24, { f: GRIS, fo: 0.75 }) + t(70, 78, o.nom || "mobile", { a: "middle", t: 9.5, c: INK }) +
      (o.v ? fl(110, 70, 170, 70, { c: B, w: 2.4, k: 9 }) + ec(176, 74, o.v, "start", B) : "") +
      (o.d ? l(70, 44, 70, 60, { w: 1, d: "3 3" }) + l(350, 44, 350, 84, { w: 1, d: "3 3" }) + cote(70, 48, 350, 48) + ec(210, 40, o.d, "middle") : "") + lignes(20, 150, L) + `</svg>`; };
  // Un solide qui tourne autour de O (disque, roue, poulie, bras) : o.N (sa rotation, flèche bleue en haut), o.R (un rayon, de O vers la droite), o.diam (un diamètre), o.V (la vitesse d'un point du bord) ;
  // o.pts = [[fraction du rayon, nom, vitesse], …] : des points sur le rayon ; o.an, o.at : l'accélération normale (vers O) et tangentielle d'un point du bord ;
  // o.sol : la roue roule sur le sol (o.Vaxe : la vitesse de son axe ; o.dsol : la distance parcourue, cotée) ; o.trajet : seulement le cercle de la trajectoire ; o.fentes : les fentes d'un disque de codeur ; o.L : lignes à droite.
  D.disque = (o) => { const L = o.L || [], cx = 130, cy = 88, r = 56, P = o.pts || [], qx = +(cx + r * Math.SQRT1_2).toFixed(1), qy = +(cy + r * Math.SQRT1_2).toFixed(1), H = o.sol ? (o.dsol ? 196 : 172) : 160;
    return svg(440, H, `${o.trajet ? "Une trajectoire circulaire de centre O" : o.sol ? "Une roue qui roule sur le sol, de centre O" : "Un solide qui tourne autour de O"}. ${[o.N, o.R, o.diam, o.V, o.an, o.at, o.Vaxe, o.dsol].concat(P.map((p) => p[1] + (p[2] ? " : " + p[2] : "")), L).filter(Boolean).join(". ")}.`, 490) +
      (o.trajet ? rond(cx, cy, r, { w: 1.4, d: "5 4" }).replace("/>", ' stroke-dasharray="5 4"/>') : rond(cx, cy, r, { f: GRIS, fo: 0.35, w: 1.6 })) + rond(cx, cy, 3, { f: "currentColor", w: 0 }) +
      (o.fentes ? Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16, c = Math.cos(a), si = Math.sin(a); return l(+(cx + (r - 11) * c).toFixed(1), +(cy + (r - 11) * si).toFixed(1), +(cx + (r - 3) * c).toFixed(1), +(cy + (r - 3) * si).toFixed(1), { w: 2.4 }); }).join("") : "") +   // o.fentes : le disque d'un codeur (P.length ? t(cx - 10, cy + 4, "O", { a: "end", g: 1, t: 11 }) + (o.R || o.diam ? "" : l(cx, cy, cx + r, cy, { w: 1, d: "3 3" })) : t(cx - 6, cy + 16, "O", { a: "end", g: 1, t: 11 })) +
      (o.N ? tourne(cx, cy, r + 10, !!o.sol) + ec(cx - 40, 16, o.N, "end", B) : "") +
      (o.diam ? l(cx - r, cy, cx + r, cy, { w: 1.3 }) + ec(cx, cy - 6, o.diam, "middle", INK) : o.R ? l(cx, cy, cx + r, cy, { w: 1.3 }) + ec(cx + r / 2 - 4, cy - 7, o.R, "middle", INK, 10) : "") +
      (o.V ? rond(cx + r, cy, 2.6, { f: B, c: B }) + fl(cx + r, cy, cx + r, cy - 46, { c: B, w: 2.2, k: 8 }) + ec(cx + r + 8, cy - 34, o.V, "start", B) : "") +
      P.map(([f, n, v], i) => { const x = +(cx + r * f).toFixed(1), h = 46 * f; return rond(x, cy, 2.6, { f: "currentColor", w: 0 }) + ec(f > 0.95 ? x + 6 : x, cy + 15, n, f > 0.95 ? "start" : "middle") +
        (v ? fl(x, cy, x, +(cy - h).toFixed(1), { c: B, w: 2, k: 7 }) + ec(i === P.length - 1 ? x + 6 : x - 5, +(cy - h + 6).toFixed(1), v, i === P.length - 1 ? "start" : "end", B) : ""); }).join("") +
      (o.an || o.at ? rond(qx, qy, 2.6, { f: "currentColor", w: 0 }) : "") + (o.an ? fl(qx, qy, qx - 26, qy - 26, { c: AC, w: 2.2, k: 8 }) + ec(qx - 22, qy - 3, o.an, "end", AC) : "") +
      (o.at ? fl(qx, qy, qx + 26, qy - 26, { c: AC, w: 2.2, k: 8 }) + ec(qx + 30, qy - 22, o.at, "start", AC) : "") +
      (o.sol ? l(30, cy + r + 1, 420, cy + r + 1, { w: 2 }) + Array.from({ length: 28 }, (_, i) => l(36 + i * 14, cy + r + 1, 30 + i * 14, cy + r + 8, { w: 1, o: 0.45 })).join("") +
        (o.Vaxe ? fl(cx, cy, cx + 90, cy, { c: B, w: 2.4, k: 9 }) + ec(cx + 96, cy + 4, o.Vaxe, "start", B) : "") +
        (o.dsol ? l(cx, cy + r + 10, cx, cy + r + 26, { w: 1, d: "3 3" }) + l(400, cy + r + 10, 400, cy + r + 26, { w: 1, d: "3 3" }) + cote(cx, cy + r + 22, 400, cy + r + 22) + ec(265, cy + r + 38, o.dsol, "middle") : "") : "") +
      lignes(272, 40, L) + `</svg>`; };

  /* ---------- Première SI, séquence 2 : équations du mouvement (graphes en fonction du temps) ---------- */
  // Un graphe en fonction du temps (vitesse, vitesse angulaire) : o.pts = [[t, y], …] (des valeurs relatives, pour la forme) ; o.yl, o.xl : les noms des axes ;
  // o.ylab = [[y, texte]] : des niveaux écrits à gauche de l'axe ; o.tlab = [[t, texte]] : des instants écrits sous l'axe ; o.seg = [[i, texte]] : un texte le long du segment i ;
  // o.aire : l'aire sous la courbe, en bleu clair, et son texte (la distance ou l'angle parcouru) ; o.L : lignes dessous.
  D.profil = (o) => { const P = o.pts, tm = Math.max(...P.map((p) => p[0])) || 1, ym = Math.max(...P.map((p) => Math.abs(p[1]))) || 1, X = (v) => +(90 + 250 * v / tm).toFixed(1), Y = (v) => +(132 - 100 * v / ym).toFixed(1);
    const L = o.L || [], H = 160 + (L.length ? 6 + 17 * L.length : 0), d = P.map((p, i) => (i ? "L" : "M") + X(p[0]) + " " + Y(p[1])).join(" "), yA = (v) => { const p = P.find((q) => q[0] === v); return p ? Y(p[1]) : 132; };
    const mx = P.reduce((s, p) => s + X(p[0]), 0) / P.length, my = P.reduce((s, p) => s + Y(p[1]), 0) / P.length;
    return svg(440, H, `Un graphe : ${o.yl || "v"} en fonction du temps. ${[...(o.ylab || []).map((x) => x[1]), ...(o.tlab || []).map((x) => x[1]), ...(o.seg || []).map((x) => x[1]), o.aire && "aire sous la courbe : " + o.aire].concat(L).filter(Boolean).join(". ")}.`, 490) +
      (o.aire ? `<path d="${d} L${X(P[P.length - 1][0])} 132 L${X(P[0][0])} 132 Z" fill="${B}" fill-opacity="0.14"/>` : "") +
      fl(90, 132, 390, 132, { w: 1.3, k: 7 }) + fl(90, 140, 90, 12, { w: 1.3, k: 7 }) + t(98, 16, o.yl || "v", { t: 10.5 }) + t(388, 125, o.xl || "t", { a: "end", t: 10.5 }) +
      (() => { let bas = -99; return (o.ylab || []).slice().sort((a, b) => b[0] - a[0]).map(([v, s]) => { const p = P.find((q) => q[1] === v), yt = Math.max(Y(v) + 4, bas + 12); bas = yt;          // deux niveaux proches : leurs textes s'écartent
        return (p && v ? l(90, Y(v), X(p[0]), Y(v), { w: 1, d: "3 3" }) : "") + ec(84, yt, s, "end", B); }).join(""); })() +
      (o.tlab || []).map(([v, s]) => l(X(v), yA(v), X(v), 136, { w: 1, d: "3 3" }) + ec(X(v), 148, s, "middle")).join("") +
      che(d, { c: B, w: 2.4 }) +
      (o.seg || []).map(([i, s]) => { const a = P[i], b2 = P[i + 1], dx = X(b2[0]) - X(a[0]), dy = Y(b2[1]) - Y(a[1]), n = Math.hypot(dx, dy) || 1, k = Math.sign(b2[1] - a[1]);
        const cx = (X(a[0]) + X(b2[0])) / 2, cy = (Y(a[1]) + Y(b2[1])) / 2, dedans = k > 0 && cx + 10 * dy / n - 6.2 * String(s).length < 96;   // une montée raide près de l'axe : le texte passe sous la courbe
        const xm = cx + (k ? (dedans ? -1 : 1) * 10 * dy / n : 0), ymi = cy + (k ? (dedans ? 1 : -1) * 10 * dx / n + 4 : -8);   // décalé perpendiculairement au segment
        return ec(+xm.toFixed(1), +ymi.toFixed(1), s, k > 0 && !dedans ? "end" : k ? "start" : "middle"); }).join("") +
      (o.aire ? ec(mx, (my + 132) / 2 + 4, o.aire, "middle") : "") + lignes(20, 178, L) + `</svg>`; };
  // Une équation dans un cadre, et la question dessous : o.f ; o.L : lignes dessous.
  D.formule = (o) => { const L = o.L || [], H = 60 + (L.length ? 6 + 17 * L.length : 0);
    return svg(420, H, `L'équation : ${o.f}. ${L.join(". ")}.`, 470) + bo(60, 8, 300, 40, { f: GRIS, fo: 0.35 }) + t(210, 33, o.f, { a: "middle", g: 1, t: 13 }) + lignes(20, 72, L) + `</svg>`; };

  /* ---------- Première SI, séquence 6 : liaisons, classes d'équivalence ---------- */
  // Le tableau des mobilités d'une liaison : o.v = { Tx: 1, Ty: "?", … } (une case vide : « ? ») ; o.ici : la case en couleur ; o.nom : la liaison (titre) ; o.L : lignes dessous.
  D.mobilites = (o) => { const v = o.v || {}, L = o.L || [], H = 104 + (L.length ? 6 + 17 * L.length : 0), K = [["Tx", "Ty", "Tz"], ["Rx", "Ry", "Rz"]];
    return svg(420, H, `Le tableau des mobilités${o.nom ? " de la liaison " + o.nom : ""} : ${K.flat().map((k) => k + " = " + (v[k] === undefined ? "?" : v[k])).join(", ")}. ${L.join(". ")}.`, 470) +
      (o.nom ? t(210, 14, o.nom, { a: "middle", g: 1, t: 11, c: "currentColor" }) : "") +
      K.map((ligne, i) => t(108, 48 + i * 34, i ? "rotations" : "translations", { a: "end", t: 10 }) + ligne.map((k, j) => { const x = 116 + j * 64, y = 26 + i * 34, ici = o.ici === k, s = v[k] === undefined ? "?" : String(v[k]);
        return bo(x, y, 60, 30, { f: ici ? O : GRIS, fo: ici ? 0.25 : 0.3, c: ici ? O : undefined, w: ici ? 2.2 : 1.2, r: 2 }) + t(x + 6, y + 12, k.replace(/^(.)(.)$/, "$1_$2"), { t: 9.5 }) + t(x + 42, y + 22, s, { a: "middle", g: 1, t: 12.5 }); }).join("")).join("") +
      lignes(20, 116, L) + `</svg>`; };
  // Les pièces d'un mécanisme, numérotées de 1 à o.n : o.ressort (barré : il ne compte pas), o.liens = [[a, b], …] (assemblées sans mouvement, reliées par un arc), o.ici : la pièce en couleur ; o.L : lignes dessous.
  D.pieces = (o) => { const n = o.n, X = (k) => +(30 + (k - 1) * (380 / Math.max(1, n - 1))).toFixed(1), L = o.L || [], H = 88 + (L.length ? 6 + 17 * L.length : 0);
    return svg(440, H, `Les pièces 1 à ${n} d'un mécanisme.${o.ressort ? " La pièce " + o.ressort + " est un ressort." : ""}${(o.liens || []).length ? " Assemblées sans mouvement : " + o.liens.map((p) => p.join(" et ")).join(", ") + "." : ""} ${L.join(". ")}.`, 490) +
      (o.liens || []).map(([a, b]) => { const xa = X(Math.min(a, b)), xb = X(Math.max(a, b)); return che(`M${xa} 44 Q${(xa + xb) / 2} ${(44 - 14 - (xb - xa) * 0.12).toFixed(1)} ${xb} 44`, { c: O, w: 2.2 }); }).join("") +
      Array.from({ length: n }, (_, i) => { const k = i + 1, x = X(k), res = k === o.ressort, ici = k === o.ici;
        return rond(x, 58, 13, { f: ici ? O : "var(--d-w, #fff)", fo: ici ? 0.35 : undefined, w: ici ? 2.4 : 1.5 }).replace("/>", res ? ' stroke-dasharray="3 3"/>' : "/>") + `<text x="${x}" y="62" font-size="11.5" font-weight="700" fill="${INK}" text-anchor="middle">${k}</text>` + (res ? t(x, 84, "ressort", { a: "middle", t: 9 }) : ""); }).join("") +
      lignes(20, 104, L) + `</svg>`; };
  // Un graphe des liaisons : o.noeuds = les classes (2 à 4, sur un cercle), o.liens = [[i, j], …] ; o.ask = [i, j] : la liaison cherchée (« ? »). o.L : lignes dessous.
  D.graphe = (o) => { const N = o.noeuds || [], n = N.length, P = N.map((_, i) => [+(210 + 100 * Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n)).toFixed(1), +(78 + 52 * Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n)).toFixed(1)]), L = o.L || [], H = 150 + (L.length ? 6 + 17 * L.length : 0);
    const eq = (a, b) => o.ask && ((o.ask[0] === a && o.ask[1] === b) || (o.ask[0] === b && o.ask[1] === a));
    return svg(420, H, `Un graphe des liaisons entre les classes ${N.join(", ")}.${o.ask ? " La liaison entre " + N[o.ask[0]] + " et " + N[o.ask[1]] + " est à trouver." : ""} ${L.join(". ")}.`, 470) +
      (o.liens || []).map(([a, b]) => l(P[a][0], P[a][1], P[b][0], P[b][1], { w: eq(a, b) ? 2.4 : 1.4, c: eq(a, b) ? R : undefined }) + (eq(a, b) ? `<rect x="${(P[a][0] + P[b][0]) / 2 - 11}" y="${(P[a][1] + P[b][1]) / 2 - 10}" width="22" height="20" rx="4" fill="var(--paper, #fff)" stroke="${R}" stroke-width="1.2"/>` + t((P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2 + 5, "?", { a: "middle", t: 13 }) : "")).join("") +
      N.map((s, i) => `<ellipse cx="${P[i][0]}" cy="${P[i][1]}" rx="24" ry="16" fill="${GRIS}" fill-opacity="0.85" stroke="currentColor" stroke-width="1.6"/>` + `<text x="${P[i][0]}" y="${P[i][1] + 5}" font-size="13" font-weight="700" fill="${INK}" text-anchor="middle">${s}</text>`).join("") +
      lignes(20, 160, L) + `</svg>`; };

  /* ---------- Première SI, séquence 3 : signaux (signal logique, oscilloscope) ---------- */
  // Un signal logique, un bit par case : o.bits = [1, 0, …] ; o.haut, o.bas : les tensions des deux niveaux ; o.haut2 : ce qu'on écrit au-dessus de chaque case (« ? ») ; o.L : lignes dessous.
  D.bits = (o) => { const B2 = o.bits || [], n = B2.length || 1, w = Math.min(60, 300 / n), x0 = 70, L = o.L || [], H = 120 + (L.length ? 6 + 17 * L.length : 0), Y = (b) => (b ? 40 : 90);
    let d = `M${x0} ${Y(B2[0])}`; B2.forEach((b, i) => { const x = +(x0 + i * w).toFixed(1); if (i) d += ` V${Y(b)}`; d += ` H${+(x + w).toFixed(1)}`; });
    return svg(440, H, `Un signal logique, un bit par case : ${B2.map((b) => (b ? o.haut : o.bas)).join(", ")}. ${L.join(". ")}.`, 490) +
      fl(x0, 104, x0 + n * w + 24, 104, { w: 1.2, k: 7 }) + t(x0 + n * w + 24, 118, "t", { a: "end", t: 10 }) + l(x0, 104, x0, 26, { w: 1.2 }) +
      ec(x0 - 6, 44, o.haut, "end") + ec(x0 - 6, 94, o.bas, "end") + Array.from({ length: n + 1 }, (_, i) => l(+(x0 + i * w).toFixed(1), 26, +(x0 + i * w).toFixed(1), 104, { w: 1, d: "3 3", c: GRIS })).join("") +
      che(d, { c: B, w: 2.6 }) + B2.map((b, i) => ec(+(x0 + (i + 0.5) * w).toFixed(1), 20, o.haut2 || "?", "middle", null, 11)).join("") + lignes(20, 134, L) + `</svg>`; };
  // L'écran d'un oscilloscope (10 × 8 divisions) et une sinusoïde : o.divT (une période, en divisions), o.divV (du creux à la crête, en divisions) ; o.base, o.sens : les réglages ; o.L : lignes à droite.
  D.oscillo = (o) => { const x0 = 20, y0 = 14, c = 20, P = (o.divT || 4) * c, a = (o.divV || 5) * c / 2, ym = y0 + 4 * c, L = o.L || [];
    let d = ""; for (let k = 0; k <= 100; k++) { const x = x0 + 2 * k, y = ym - a * Math.sin(2 * Math.PI * (x - x0) / P); d += (k ? " L" : "M") + x + " " + y.toFixed(1); }
    return svg(440, 194, `L'écran d'un oscilloscope, 10 divisions sur 8, et une sinusoïde.${o.base ? " Base de temps : " + o.base + "." : ""}${o.sens ? " Calibre : " + o.sens + "." : ""} ${L.join(". ")}.`, 490) +
      `<rect x="${x0}" y="${y0}" width="200" height="160" fill="${GRIS}" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>` +
      Array.from({ length: 9 }, (_, i) => l(x0 + (i + 1) * c, y0, x0 + (i + 1) * c, y0 + 160, { w: 0.8, d: "2 3", o: 0.6 })).join("") + Array.from({ length: 7 }, (_, i) => l(x0, y0 + (i + 1) * c, x0 + 200, y0 + (i + 1) * c, { w: 0.8, d: "2 3", o: 0.6 })).join("") +
      l(x0, ym, x0 + 200, ym, { w: 1.1 }) + che(d, { c: B, w: 2.2 }) +
      (o.divT ? cote(x0, y0 + 170, x0 + P, y0 + 170, { c: O }) : "") +
      (o.base ? t(236, 30, "base de temps : " + o.base, { g: 1, t: 10.5 }) : "") + (o.sens ? t(236, o.base ? 48 : 30, "calibre : " + o.sens, { g: 1, t: 10.5 }) : "") +
      lignes(236, (o.base ? 18 : 0) + (o.sens ? 18 : 0) + 40, L, { t: 10.5 }) + `</svg>`; };

  /* ---------- Première SI, séquence 3 : conversion analogique-numérique ---------- */
  // Un signal échantillonné : la sinusoïde, ses échantillons (des points tous les T_e) ; o.Te : la période d'échantillonnage (cotée) ; o.L : lignes à droite.
  D.echant = (o) => { const x0 = 30, y0 = 62, A = 34, L = o.L || [], Y = (x) => +(y0 - A * Math.sin(2 * Math.PI * (x - x0) / 96)).toFixed(1); let d = "";
    for (let k = 0; k <= 96; k++) { const x = x0 + 2 * k; d += (k ? " L" : "M") + x + " " + Y(x); }
    return svg(440, 140, `Un signal échantillonné : on prélève sa valeur à intervalles réguliers.${o.Te ? " Période d'échantillonnage : " + o.Te + "." : ""} ${L.join(". ")}.`, 490) +
      fl(x0, y0, 236, y0, { w: 1.2, k: 7 }) + fl(x0, 112, x0, 14, { w: 1.2, k: 7 }) + t(234, y0 + 14, "t", { a: "end", t: 10 }) + che(d, { c: GRIS, w: 2 }) +
      Array.from({ length: 12 }, (_, i) => { const x = x0 + 8 + i * 16; return l(x, y0, x, Y(x), { w: 1.2, d: "2 2" }) + rond(x, Y(x), 3.2, { f: B, c: B }); }).join("") +
      (o.Te ? cote(x0 + 56, 116, x0 + 72, 116, { c: O }) + ec(x0 + 64, 132, o.Te, "middle") : "") + lignes(258, 44, L) + `</svg>`; };

  /* ---------- Première SI, séquence 4 : réseaux (adresses IP, trames, couches OSI) ---------- */
  // Des adresses IPv4 octet par octet : o.rows = [[nom, "192.168.1.20"], …] (un « ? » par case inconnue) ; o.n : le préfixe (la partie réseau, en orange) ; o.L : lignes dessous.
  D.ip = (o) => { const R2 = o.rows || [], n = o.n, L = o.L || [], X = (k) => 74 + k * 90, H = 14 + R2.length * 40 + (L.length ? 8 + 17 * L.length : 0);
    return svg(440, H, `Des adresses IPv4, octet par octet${n !== undefined ? " ; les " + n + " premiers bits (la partie réseau) sont en orange" : ""}. ${R2.map((r) => r[0] + " : " + r[1]).join(" ; ")}. ${L.join(". ")}.`, 490) +
      R2.map(([nom, v], r) => { const y = 12 + r * 40, oc = String(v).split(/[.\s]+/).filter(Boolean);
        return t(66, y + 19, nom, { a: "end", t: 10.5 }) + [0, 1, 2, 3].map((k) => { const pl = n === undefined ? 0 : Math.max(0, Math.min(8, n - 8 * k)) / 8;
          return bo(X(k), y, 82, 28, { f: GRIS, fo: 0.3, r: 3 }) + (pl ? `<rect x="${X(k)}" y="${y}" width="${(82 * pl).toFixed(1)}" height="28" rx="3" fill="${O}" fill-opacity="0.28"/>` : "") +
            ec(X(k) + 41, y + 19, oc[k] || "?", "middle", null, /^[01]{8}$/.test(oc[k] || "") ? 10.5 : 12.5) + (k < 3 ? t(X(k) + 86, y + 21, ".", { a: "middle", g: 1, t: 13 }) : ""); }).join(""); }).join("") +
      lignes(20, 14 + R2.length * 40 + 14, L) + `</svg>`; };
  // Une trame et ses morceaux, de gauche à droite : o.parts = [[nom, taille], …] (les données sont plus larges) ; o.L : lignes dessous.
  D.trame = (o) => { const P = o.parts || [], L = o.L || [], W = P.map((p) => (/donn/.test(p[0]) ? (o.etroit ? 90 : 150) : o.etroit ? 50 : 62)), H = 62 + (L.length ? 8 + 17 * L.length : 0); let x = 20;
    return svg(440, H, `Une trame : ${P.map((p) => p[0] + " (" + p[1] + ")").join(", ")}. ${L.join(". ")}.`, 490) +
      P.map(([nom, tl], i) => { const x0 = x; x += W[i] + 4; return bo(x0, 10, W[i], 42, { f: /donn/.test(nom) ? B : GRIS, fo: /donn/.test(nom) ? 0.15 : 0.4, r: 3 }) + t(x0 + W[i] / 2, 27, nom, { a: "middle", t: o.etroit ? 8.5 : 9.5 }) + ec(x0 + W[i] / 2, 44, tl, "middle"); }).join("") +
      lignes(20, 76, L) + `</svg>`; };
  // Les 7 couches du modèle OSI, de 1 (en bas) à 7 (en haut) : o.noms (écrire leurs noms), o.ici (la couche en couleur ; sans nom : « ? ») ; o.L : lignes à droite.
  D.osi = (o) => { const N = ["Physique", "Liaison de données", "Réseau", "Transport", "Session", "Présentation", "Application"], L = o.L || [];
    return svg(440, 214, `Les 7 couches du modèle OSI, de 1 en bas à 7 en haut.${o.ici ? " La couche " + o.ici + " est en couleur." : ""} ${L.join(". ")}.`, 490) +
      [7, 6, 5, 4, 3, 2, 1].map((k, i) => { const y = 8 + i * 28, ici = o.ici === k; return bo(46, y, 200, 24, { f: ici ? O : GRIS, fo: ici ? 0.28 : 0.3, c: ici ? O : undefined, w: ici ? 2.2 : 1.2, r: 3 }) +
        t(34, y + 17, String(k), { a: "end", g: 1, t: 11.5 }) + (o.noms ? t(146, y + 17, N[k - 1], { a: "middle", t: 10.5 }) : ici ? t(146, y + 17, "?", { a: "middle", t: 12 }) : ""); }).join("") +
      lignes(264, 40, L) + `</svg>`; };

  /* ---------- Première SI, séquence 5 : numération (rangs et poids, opérations posées, décalage) ---------- */
  // Le tableau des rangs d'un nombre, une case par chiffre : o.ch (le contenu des cases : un chiffre, « ? » ou "") ; o.tc : la taille du texte des cases ;
  // o.haut : ce qu'on écrit au-dessus de chaque case (les poids ; "" : rien), o.tHaut : son titre (« poids ») ; o.bas : dessous (true : les rangs, de n − 1 à 0), o.tBas : son titre (« rang ») ;
  // o.groupe : des paquets de o.groupe cases comptés depuis la droite (un petit écart entre eux), o.gh : ce qu'on écrit au-dessus de chaque paquet (null : rien), o.gici : les paquets en couleur ;
  // o.ici : les cases en couleur ; o.titre : le nombre, en haut à gauche ; o.acc : un trait sous toutes les cases et son texte (« 9 bits »), o.accs = [[i0, i1, texte], …] : sous une partie des cases ; o.L : lignes dessous.
  D.cases = (o) => { const C = o.ch || [], n = Math.max(1, C.length), g = o.groupe || 0, G = g ? Math.ceil(n / g) : 1, gap = g ? 10 : 0,
      w = +Math.min(40, (340 - (G - 1) * gap) / n).toFixed(1), gi = (i) => (g ? G - 1 - Math.floor((n - 1 - i) / g) : 0), x0 = +(84 + (340 - n * w - (G - 1) * gap) / 2).toFixed(1),
      X = (i) => +(x0 + i * w + gi(i) * gap).toFixed(1), xm = (i) => +(X(i) + w / 2).toFixed(1), haut = o.haut || [], bas = o.bas === true ? C.map((_, i) => String(n - 1 - i)) : o.bas || [],
      ici = o.ici || [], L = o.L || [], tc = o.tc || (w < 26 ? 12 : 14), tp = w < 26 ? 8.5 : 10, vide = (s) => s === "" || s === null || s === undefined;
    let y = 8, s = "";
    if (o.titre) { s += t(20, 24, o.titre, { g: 1, t: 13 }); y = 36; }
    if (o.gh) { for (let k = 0; k < G; k++) { if (o.gh[k] === null) continue; const I2 = C.map((_, i) => i).filter((i) => gi(i) === k), xa = X(I2[0]), xb = X(I2[I2.length - 1]) + w, xc = +((xa + xb) / 2).toFixed(1), c = (o.gici || []).includes(k);
        s += bo(xa + 4, y, xb - xa - 8, 24, { f: c ? O : GRIS, fo: c ? 0.28 : 0.35, c: c ? O : undefined, w: c ? 2 : 1.2, r: 3 }) + t(xc, y + 17, o.gh[k], { a: "middle", g: 1, t: 13 }) +
          l(xc, y + 24, xc, y + 31, { w: 1 }) + l(xa + 1, y + 31, xb - 1, y + 31, { w: 1 }) + l(xa + 1, y + 31, xa + 1, y + 36, { w: 1 }) + l(xb - 1, y + 31, xb - 1, y + 36, { w: 1 }); }
      y += 40; }
    if (haut.length) { s += (o.tHaut === "" ? "" : t(x0 - 8, y + 11, o.tHaut || "poids", { a: "end", t: 9.5, c: B })) + haut.map((h, i) => (vide(h) ? "" : t(xm(i), y + 11, h, { a: "middle", t: tp, g: 1, c: rq(h, B) }))).join(""); y += 16; }
    s += C.map((c, i) => { const k = ici.includes(i); return bo(X(i), y, w, 30, { f: k ? O : GRIS, fo: k ? 0.28 : 0.35, c: k ? O : undefined, w: k ? 2.2 : 1.2, r: 0 }) + (vide(c) ? "" : t(xm(i), y + 20, c, { a: "middle", g: 1, t: tc })); }).join("");
    y += 30;
    if (bas.length) { s += (o.tBas === "" ? "" : t(x0 - 8, y + 14, o.tBas || "rang", { a: "end", t: 9.5 })) + bas.map((h, i) => (vide(h) ? "" : t(xm(i), y + 14, h, { a: "middle", t: tp }))).join(""); y += 20; }
    const A = o.accs || (o.acc ? [[0, n - 1, o.acc]] : []);
    if (A.length) { A.forEach(([i0, i1, tx]) => { const xa = X(i0) + 1, xb = X(i1) + w - 1; s += l(xa, y + 9, xb, y + 9, { w: 1 }) + l(xa, y + 4, xa, y + 9, { w: 1 }) + l(xb, y + 4, xb, y + 9, { w: 1 }) + t(+((xa + xb) / 2).toFixed(1), y + 24, tx, { a: "middle", g: 1, t: i1 > i0 ? 11 : 9.5 }); }); y += 30; }
    const H = Math.round(y + (L.length ? 10 + 17 * L.length : 4));
    return svg(440, H, `${o.titre ? o.titre + " : " : ""}un tableau de ${n} case${n > 1 ? "s" : ""}${C.some((c) => !vide(c)) ? " (" + C.map((c) => (vide(c) ? "vide" : c)).join(", ") + ")" : ""}${haut.some((h) => !vide(h)) ? " ; au-dessus : " + haut.map((h) => (vide(h) ? "rien" : h)).join(", ") : ""}. ${L.join(". ")}.`, 490) +
      s + lignes(20, y + 18, L) + `</svg>`; };
  // La colonne j d'une opération posée, comptée depuis la droite (q4 : un petit écart tous les 4 bits)
  const colX = (j, q4) => +(352 - j * 24 - (q4 ? Math.floor(j / 4) * 10 : 0)).toFixed(1);
  const chiffres = (s, y, q4, c, d0) => String(s).split("").reverse().map((d, j) => t(colX(j + (d0 || 0), q4), y, d, { a: "middle", g: 1, t: 16, c })).reverse().join("");
  // Une opération posée en colonnes, alignée à droite : o.a, o.b (deux nombres binaires ; les espaces ne comptent pas), o.op (« + », « ET », « OU ») ; o.q4 : un petit écart tous les 4 bits ;
  // o.retenues : une ligne de cases pour les retenues ; o.res = "cols" : un « ? » par colonne (sinon un seul « ? ») ; o.L : lignes dessous.
  D.pose = (o) => { const A = String(o.a).replace(/\s/g, ""), Bb = String(o.b).replace(/\s/g, ""), m = Math.max(A.length, Bb.length), q4 = !!o.q4, L = o.L || [], y0 = o.retenues ? 30 : 6,
      xg = colX(m, q4) + 2, H = y0 + (L.length ? 112 + 17 * L.length : 104);
    return svg(440, H, `L'opération posée en colonnes : ${A} ${o.op} ${Bb}.${o.retenues ? " Une ligne de cases pour les retenues." : ""} ${L.join(". ")}.`, 490) +
      (o.retenues ? Array.from({ length: m }, (_, j) => bo(colX(j + 1, q4) - 7, 8, 14, 14, { d: "2 2", w: 1, r: 2 })).join("") + t(colX(m, q4) - 14, 19, "retenues", { a: "end", t: 9.5 }) : "") +
      chiffres(A, y0 + 24, q4) + chiffres(Bb, y0 + 54, q4) + t(xg, y0 + 54, o.op, { a: "end", g: 1, t: String(o.op).length > 1 ? 13 : 18, c: B }) + l(xg - 34, y0 + 66, colX(0, q4) + 14, y0 + 66, { w: 2 }) +
      (o.res === "cols" ? chiffres("?".repeat(m), y0 + 92, q4) : t(colX(0, q4) + 6, y0 + 92, "?", { a: "end", t: 18 })) + lignes(20, y0 + 122, L) + `</svg>`; };
  // Un décalage vers la gauche : o.a (les bits de départ), o.k (le nombre de rangs), o.titre ; chaque bit descend de o.k colonnes vers la gauche, les zéros ajoutés à droite sont en orange ; o.L : lignes dessous.
  D.decale = (o) => { const A = String(o.a).replace(/\s/g, ""), k = o.k || 1, n = A.length, L = o.L || [], y1 = o.titre ? 52 : 26, y2 = y1 + 56, xl = colX(n + k) + 6, H = y2 + (L.length ? 22 + 17 * L.length : 14);
    return svg(440, H, `${o.titre ? o.titre + " : " : ""}les bits ${A} décalés de ${k} rang${k > 1 ? "s" : ""} vers la gauche ; ${k > 1 ? k + " zéros sont ajoutés" : "un zéro est ajouté"} à droite. ${L.join(". ")}.`, 490) +
      (o.titre ? t(20, 22, o.titre, { g: 1, t: 13 }) : "") + t(xl, y1, "avant", { a: "end", t: 10 }) + t(xl, y2, "après", { a: "end", t: 10 }) + chiffres(A, y1, false) +
      A.split("").map((_, i) => { const j = n - 1 - i; return fl(colX(j), y1 + 7, colX(j + k) + 3, y2 - 19, { w: 1.2, k: 6, c: B }); }).join("") +
      chiffres(A, y2, false, undefined, k) + chiffres("0".repeat(k), y2, false, O) + lignes(20, y2 + 32, L) + `</svg>`; };

  /* ---------- Première SI, séquence 5 : algorithmique (tableau de suivi des variables) ---------- */
  // Un tableau de suivi : une ligne par instruction (o.lignes), une colonne par variable (o.vars) ; o.v[i][j] : la valeur de la variable j après l'instruction i ("" : rien à écrire ; « ? » : à trouver) ; o.L : lignes dessous.
  D.suivi = (o) => { const Lg = o.lignes || [], V2 = o.vars || [], n = Lg.length, m = V2.length, w = 64, wi = 170, x0 = +(20 + (400 - wi - m * w) / 2).toFixed(1), L = o.L || [], val = (i, j) => (o.v[i] || [])[j], H = 42 + n * 26 + (L.length ? 14 + 17 * L.length : 4);
    return svg(440, H, `Un tableau de suivi des variables ${V2.join(", ")}, une ligne par instruction : ${Lg.map((s, i) => s + " (" + V2.map((v, j) => (val(i, j) ? v + " = " + val(i, j) : "")).filter(Boolean).join(", ") + ")").join(" ; ")}. ${L.join(". ")}.`.replace(/&lt;/g, "<").replace(/&gt;/g, ">"), 490) +
      `<rect x="${x0}" y="10" width="${wi + m * w}" height="26" fill="${GRIS}" fill-opacity="0.5"/>` + bo(x0, 10, wi + m * w, 26 + n * 26, { r: 0 }) +
      t(x0 + wi / 2, 28, "instruction", { a: "middle", t: 10.5, g: 1 }) + V2.map((v, j) => t(x0 + wi + j * w + w / 2, 28, v, { a: "middle", t: 12.5, g: 1 })).join("") +
      Array.from({ length: m }, (_, j) => l(x0 + wi + j * w, 10, x0 + wi + j * w, 36 + n * 26, { w: 1 })).join("") +
      Lg.map((s, i) => { const y = 36 + i * 26; return l(x0, y, x0 + wi + m * w, y, { w: i ? 0.8 : 1.4, o: i ? 0.45 : undefined }) + t(x0 + 10, y + 17, s, { t: 11.5, c: "currentColor" }) +
        V2.map((_, j) => (val(i, j) ? t(x0 + wi + j * w + w / 2, y + 18, val(i, j), { a: "middle", g: 1, t: 13 }) : "")).join(""); }).join("") +
      lignes(20, 36 + n * 26 + 24, L) + `</svg>`; };

  /* ---------- Première SI, séquence 5 : transmissions et bus (trame série, série ou parallèle, niveaux d'un signal) ---------- */
  // Une trame série asynchrone (UART) : le repos à 1, le start, o.d bits de données (D0 d'abord), o.p bit de parité (0 ou 1), o.s bits de stop ; au-dessus, le niveau de la ligne (données : haut ou bas) ;
  // o.Tbit : la durée d'un bit, cotée sous le start ; o.acc : un texte sous toute la trame ; o.L : lignes dessous.
  D.uart = (o) => { const d = o.d || 8, p = o.p ? 1 : 0, s2 = o.s || 1, C = ["start"].concat(Array.from({ length: d }, (_, i) => "D_" + i), p ? ["P"] : [], Array(s2).fill("stop")), n = C.length,
      w = +Math.min(30, 330 / n).toFixed(1), x0 = 70, X = (i) => +(x0 + i * w).toFixed(1), hi = 22, lo = 42, mi = 32, L = o.L || [];
    let sig = `M20 ${hi} H${x0} V${lo} H${X(1)}`, bus = "";
    C.forEach((c, i) => { if (i === 0) return; const a = X(i), b2 = X(i + 1); if (c === "stop") { sig += ` M${a} ${hi} H${b2}`; return; }
      bus += `M${a} ${mi} L${a + 3} ${hi} H${b2 - 3} L${b2} ${mi} L${b2 - 3} ${lo} H${a + 3} Z`; });
    sig += ` H${X(n) + 16}`;
    let y = 80, z = "";
    if (o.Tbit) { z += cote(X(0), y + 9, X(1), y + 9, { c: O }) + t(X(0), y + 24, o.Tbit, { g: 1, t: 10.5 }); y += 30; }
    if (o.acc) { const xa = X(0), xb = X(n); z += l(xa, y + 9, xb, y + 9, { w: 1 }) + l(xa, y + 4, xa, y + 9, { w: 1 }) + l(xb, y + 4, xb, y + 9, { w: 1 }) + t(+((xa + xb) / 2).toFixed(1), y + 24, o.acc, { a: "middle", g: 1, t: 11 }); y += 30; }
    const H = Math.round(y + (L.length ? 12 + 17 * L.length : 6));
    return svg(440, H, `Une trame série asynchrone : la ligne au repos à 1, un bit de start à 0, ${d} bits de données${p ? ", un bit de parité" : ""}, ${s2} bit${s2 > 1 ? "s" : ""} de stop à 1. ${[o.Tbit, o.acc].concat(L).filter(Boolean).join(". ")}.`, 490) +
      t(22, hi - 6, "repos", { t: 9 }) + che(bus, { c: B, w: 1.4, f: B, fo: 0.08 }) + che(sig, { c: B, w: 2.2 }) +
      C.map((c, i) => { const k = c === "start" || c === "stop" ? GRIS : c === "P" ? O : B; return bo(X(i), 52, w, 28, { f: k, fo: k === GRIS ? 0.55 : 0.16, r: 0, w: 1.1 }) + t(+(X(i) + w / 2).toFixed(1), 70, c, { a: "middle", t: c.length > 3 ? 8 : 9.5, g: 1 }); }).join("") +
      z + lignes(20, y + 18, L) + `</svg>`; };
  // Une liaison série (o.mode = "serie" : un fil, les bits d'un octet l'un après l'autre) ou parallèle (8 fils, les 8 bits ensemble), entre un émetteur et un récepteur ; o.L : lignes dessous.
  D.liaison = (o) => { const par = o.mode === "parallele", L = o.L || [], Y = (i) => 17 + i * 15, yS = 62, H = (par ? 150 : 104) + (L.length ? 10 + 17 * L.length : 0), xA = 96, xB = 352;
    const cel = (x, y, s3) => `<rect x="${x}" y="${y - 6}" width="22" height="12" fill="var(--paper, #fff)"/>` + bo(x, y - 6, 22, 12, { f: B, fo: 0.16, r: 1, w: 1 }) + t(x + 11, y + 3.5, s3, { a: "middle", t: 8 });
    return svg(440, H, `Une liaison ${par ? "parallèle : 8 fils, les 8 bits d'un octet passent en même temps" : "série : 1 fil, les bits d'un octet passent l'un après l'autre"}. ${L.join(". ")}.`, 490) +
      bo(20, par ? 10 : 40, 76, par ? 120 : 44, { f: GRIS, fo: 0.5 }) + t(58, par ? 74 : 66, "émetteur", { a: "middle", t: 10, g: 1 }) + bo(xB, par ? 10 : 40, 76, par ? 120 : 44, { f: GRIS, fo: 0.5 }) + t(xB + 38, par ? 74 : 66, "récepteur", { a: "middle", t: 10, g: 1 }) +
      (par ? Array.from({ length: 8 }, (_, i) => l(xA, Y(i) + 3, xB, Y(i) + 3, { w: 1.2 }) + cel(213, Y(i) + 3, "b" + i)).join("") + t(224, 146, "8 fils : les 8 bits passent ensemble", { a: "middle", g: 1, t: 10.5 })
        : l(xA, yS, xB, yS, { w: 1.4 }) + Array.from({ length: 8 }, (_, i) => cel(118 + i * 26, yS, "b" + i)).join("") + t(224, 96, "1 fil : les bits passent l'un après l'autre", { a: "middle", g: 1, t: 10.5 })) +
      lignes(20, (par ? 150 : 104) + 14, L) + `</svg>`; };
  // Un signal à o.M niveaux de tension (2 à 16) : six symboles, un niveau chacun ; o.L : lignes à droite.
  D.niveaux = (o) => { const M = Math.max(2, Math.min(16, o.M || 4)), Y = (k) => +(112 - k * (90 / (M - 1))).toFixed(1), x0 = 44, w = 38, P2 = [M - 1, 1, Math.floor(M / 2), 0, M - 2, Math.ceil(M / 3)], L = o.L || [];
    let d = ""; P2.forEach((k, i) => { d += (i ? ` V${Y(k)}` : `M${x0} ${Y(k)}`) + ` H${x0 + (i + 1) * w}`; });
    return svg(440, 152, `Un signal à ${M} niveaux de tension : chaque symbole prend un des ${M} niveaux. ${L.join(". ")}.`, 490) +
      Array.from({ length: M }, (_, k) => l(x0, Y(k), x0 + 6 * w, Y(k), { w: 0.8, d: "3 3", c: GRIS })).join("") + Array.from({ length: 7 }, (_, i) => l(x0 + i * w, 16, x0 + i * w, 116, { w: 0.8, d: "2 3", o: 0.5 })).join("") +
      che(d, { c: B, w: 2.4 }) + l(x0 - 10, Y(0), x0 - 10, Y(M - 1), { w: 1 }) + l(x0 - 14, Y(0), x0 - 6, Y(0), { w: 1 }) + l(x0 - 14, Y(M - 1), x0 - 6, Y(M - 1), { w: 1 }) +
      t(x0 - 16, 70, M + " niveaux", { a: "middle", g: 1, t: 10 }).replace("<text ", `<text transform="rotate(-90 ${x0 - 16} 70)" `) + cote(x0, 130, x0 + w, 130, { c: O }) + t(x0 + w / 2, 145, "1 symbole", { a: "middle", t: 9.5 }) +
      lignes(x0 + 6 * w + 18, 40, L, { t: 10.5 }) + `</svg>`; };

  SIP.dessin._ = { svg, t, l, bo, rond, che, fl, cote, app, terre, horloge, B, R, V, O, GRIS, AM };
})();
