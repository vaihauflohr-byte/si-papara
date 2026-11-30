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
  const B = "#1d3f7a", R = "#b42318", V = "#146c43", O = "#f08c00", GRIS = "#c9d6e8";
  const svg = (w, h, alt, max) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${max || Math.round(w * 1.2)}px;width:100%;display:block;margin:6px 0" role="img" aria-label="${String(alt).replace(/<[^>]+>/g, "").replace(/_/g, "").replace(/"/g, "&quot;")}">`;
  // texte ; un « ? » le met en rouge et en gras (c'est ce qu'on cherche)
  const ind = (s) => String(s).replace(/_([A-Za-z0-9Δ]+)/g, '<tspan dy="3" font-size="75%">$1</tspan><tspan dy="-3">\u200b</tspan>');   // « R_A » : le A en indice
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
  const app = (x, y, lettre, o = {}) => rond(x, y, 11, { f: "#fff", w: 1.5 }) + `<text x="${x}" y="${y + 4}" font-size="11" font-weight="700" fill="#15202b" text-anchor="middle">${lettre}</text>`;
  const terre = (x, y) => l(x - 10, y, x + 10, y, { w: 2 }) + l(x - 6, y + 4, x + 6, y + 4, { w: 1.5 }) + l(x - 2.5, y + 8, x + 2.5, y + 8, { w: 1.5 });
  const horloge = (x, y, r) => rond(x, y, r, { f: "#fff", w: 1.8 }) + `<path d="M${x} ${y - r * 0.62} V${y} l${r * 0.42} ${r * 0.28}" fill="none" stroke="#15202b" stroke-width="1.8" stroke-linecap="round"/>`;
  const D = {};

  /* ---------- Seconde SI : le robot et ses composants ----------
     ici = le composant mis en couleur ; ordres = la flèche des ordres est nommée. Les noms des fonctions ne sont pas écrits : c'est la question. */
  D.robot = (o = {}) => { const C = { capteur: [14, 30, 92, ["capteur", "à ultrasons"]], carte: [150, 30, 92, ["carte", "micro:bit"]], ecran: [286, 30, 92, ["écran LCD"]], batterie: [14, 104, 74, ["batterie"]], pont: [116, 104, 74, ["pont en H"]], moteur: [218, 104, 74, ["moteur"]], reducteur: [320, 104, 74, ["réducteur"]] };
    const boite = (k) => { const [x, y, w, L] = C[k], ici = o.ici === k; return bo(x, y, w, 38, { f: ici ? O : GRIS, fo: ici ? 0.75 : 0.4, w: ici ? 2.6 : 1.5, c: ici ? "#15202b" : undefined }) + L.map((s, i) => `<text x="${x + w / 2}" y="${y + (L.length === 1 ? 24 : 16 + i * 14)}" font-size="12" font-weight="${ici ? 700 : 400}" fill="${ici ? "#15202b" : "currentColor"}" text-anchor="middle">${s}</text>`).join(""); };
    const roue = o.ici === "roue";
    return svg(470, 176, "Un robot roulant et ses composants : capteur à ultrasons, carte micro:bit et écran LCD reliés par des traits fins ; batterie, pont en H, moteur, réducteur et roue reliés par des traits épais." + (o.ici ? " Le composant de la question est en orange." : ""), 520) +
      fl(106, 49, 148, 49, { c: B, w: 1.3 }) + fl(242, 49, 284, 49, { c: B, w: 1.3 }) + fl(170, 68, 158, 102, { c: B, w: 1.3 }) + (o.ordres ? t(174, 90, "les ordres", { t: 11.5, c: B, g: 1 }) : "") +
      fl(88, 123, 114, 123, { c: O, w: 4, k: 10 }) + fl(190, 123, 216, 123, { c: O, w: 4, k: 10 }) + fl(292, 123, 318, 123, { c: O, w: 4, k: 10 }) + fl(394, 123, 416, 123, { c: O, w: 4, k: 10 }) +
      Object.keys(C).map(boite).join("") + rond(440, 123, 21, { f: roue ? O : GRIS, fo: roue ? 0.75 : 0.4, w: roue ? 2.6 : 1.5 }) + rond(440, 123, 4, { f: "currentColor" }) + t(440, 160, "roue", { t: 12, a: "middle", g: roue }) +
      l(14, 168, 34, 168, { c: B, w: 1.3 }) + t(38, 172, "une information", { t: 11 }) + l(150, 168, 170, 168, { c: O, w: 4 }) + t(174, 172, "de l'énergie", { t: 11 }) + `</svg>`; };

  /* ---------- Seconde SI : puissance, énergie, rendement ---------- */
  // Une pile (ou une batterie) alimente un appareil : U à côté de la pile, I sur le fil, la puissance dans l'appareil. o.secteur : une prise du secteur (~) à la place de la pile.
  D.pileAppareil = (o) => svg(350, 112, `Une source de tension alimente ${o.nom}. ${o.U}. ${o.I}. ${o.P}.`, 400) +
    (o.secteur ? che("M44 38 V22 H262 V34 M44 66 V90 H262 V78") + rond(44, 52, 14, { f: "#fff" }) + `<path d="M36 52 q4 -8 8 0 t8 0" fill="none" stroke="#15202b" stroke-width="1.6"/>` : che("M44 44 V22 H262 V34 M44 60 V90 H262 V78") + l(30, 44, 58, 44, { w: 1.5 }) + l(37, 60, 51, 60, { w: 4 }) + t(22, 41, "+", { t: 12, g: 1 })) + t(64, 57, o.U, { g: 1 }) +
    fl(132, 22, 160, 22, { c: B, w: 2 }) + t(146, 13, o.I, { a: "middle", c: /\?/.test(o.I) ? undefined : B, g: 1 }) +
    bo(214, 34, 96, 44, { f: GRIS, fo: 0.45 }) + t(262, 52, o.nom, { a: "middle" }) + t(262, 68, o.P, { a: "middle", g: 1 }) + `</svg>`;
  // Un appareil, une durée, une énergie : appareil × horloge = énergie.
  D.conso = (o) => svg(360, 96, `${o.nom} de ${o.P} qui fonctionne pendant ${o.t}. Énergie : ${o.E}.`, 410) +
    bo(10, 18, 100, 50, { f: GRIS, fo: 0.45 }) + t(60, 39, o.nom, { a: "middle" }) + t(60, 56, o.P, { a: "middle", g: 1 }) + t(128, 49, "×", { t: 16, a: "middle", g: 1 }) +
    horloge(172, 40, 20) + t(172, 78, "pendant " + o.t, { a: "middle", g: 1 }) + t(216, 49, "=", { t: 16, a: "middle", g: 1 }) + t(232, 39, "énergie", {}) + t(232, 56, o.E, { g: 1, t: 12.5 }) + (o.note ? t(180, 93, o.note, { t: 9.5, a: "middle" }) : "") + `</svg>`;
  // Une batterie alimente un appareil : combien de temps ?
  D.autonomie = (o) => svg(360, 92, `Une batterie de ${o.E} alimente ${o.nom} qui consomme ${o.P}. Durée : ${o.t}.`, 410) +
    bo(12, 24, 96, 44, { f: "#fff3bf", fo: 0.9 }) + bo(108, 38, 7, 16, { f: "currentColor", r: 1 }) + `<text x="60" y="42" font-size="11" fill="#15202b" text-anchor="middle">batterie</text><text x="60" y="58" font-size="11" font-weight="700" fill="#15202b" text-anchor="middle">${o.E}</text>` +
    fl(120, 46, 158, 46, { c: O, w: 4, k: 10 }) + bo(162, 24, 96, 44, { f: GRIS, fo: 0.45 }) + t(210, 42, o.nom, { a: "middle" }) + t(210, 58, o.P, { a: "middle", g: 1 }) + horloge(300, 40, 19) + t(300, 78, o.t, { a: "middle", g: 1, t: 12 }) + `</svg>`;
  // L'étiquette d'une batterie, telle qu'elle est imprimée.
  D.etiquetteBatterie = (o) => svg(330, 84, `Une batterie. Sur son étiquette : ${o.U}, ${o.Q}. Énergie stockée : ${o.E}.`, 380) +
    bo(12, 16, 150, 52, { f: "#fff3bf", fo: 0.9, w: 2 }) + bo(162, 32, 8, 20, { f: "currentColor", r: 1 }) + `<text x="87" y="38" font-size="13" font-weight="700" fill="#15202b" text-anchor="middle">${o.U}</text><text x="87" y="57" font-size="13" font-weight="700" fill="#15202b" text-anchor="middle">${o.Q}</text>` +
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
    t(92, 112, o.phi || "φ", { t: 11 }) + t(140, 138, o.P, { a: "middle", g: 1, c: /\?/.test(o.P) ? undefined : B }) + t(250, 80, o.Q, { g: 1, c: /\?/.test(o.Q) ? undefined : "#8a5a00" }) + t(132, 66, o.S, { a: "end", g: 1 }) + `</svg>`;
  // Relever le facteur de puissance : même P, l'angle se ferme, le condensateur fournit la différence de Q. Dessin à l'échelle (c1, c2 : cos φ avant et après).
  D.releve = (o) => { const t1 = Math.tan(Math.acos(o.c1)), t2 = Math.tan(Math.acos(o.c2)), b = Math.min(170, 100 / t1), x0 = 30, x1 = +(x0 + b).toFixed(1), y0 = 126, y1 = +(y0 - b * t1).toFixed(1), y2 = +(y0 - b * t2).toFixed(1);
    return svg(390, 172, `Relèvement du facteur de puissance. ${o.P}. Avant : cos φ = ${SIP.nb(o.c1)}. Après : cos φ = ${SIP.nb(o.c2)}. ${o.reseau}. La puissance réactive que doit fournir le condensateur est à calculer.`, 440) +
      l(x0, y0, x1, y0, { c: B, w: 3 }) + l(x0, y0, x1, y1, { w: 1.6, d: "5 4" }) + l(x0, y0, x1, y2, { w: 2.4 }) + l(x1, y0, x1, y2, { c: O, w: 3 }) + l(x1, y2, x1, y1, { c: R, w: 4 }) +
      t((x0 + x1) / 2, y0 + 15, o.P, { a: "middle", g: 1, c: B }) + t(x1 + 9, (y1 + y2) / 2 + 4, "Q_C = ? (le condensateur)", {}) + t(x1 + 9, (y0 + y2) / 2 + 4, "Q après", { c: "#8a5a00" }) +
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
      (it ? l(92, 60, 92, 112) + bo(72, 112, 40, 22, { f: "#fff" }) + `<text x="92" y="127" font-size="10.5" font-weight="700" fill="#15202b" text-anchor="middle">CPI</text>` + l(92, 134, 92, 184) + t(118, 121, "neutre isolé,", { t: 9.5 }) + t(118, 133, "surveillé par le CPI", { t: 9.5 })
          : l(92, 60, 92, 118) + bo(84, 118, 16, 30, { f: "#fff", r: 1 }) + l(92, 148, 92, 184) + (o.RB ? t(106, 137, o.RB, { g: 1 }) : "")) + terre(92, 184) +
      // le récepteur (à droite) dans sa masse métallique ; le défaut va du récepteur à la masse
      l(304, 30, 304, 110) + l(330, 60, 330, 110, { c: c ? V : B }) + bo(258, 98, 92, 56, { w: 3, r: 6 }) + bo(290, 110, 52, 34, { f: GRIS, fo: 0.45, w: 1 }) + t(316, 131, "récepteur", { a: "middle", t: 9.5 }) + t(356, 150, "masse", { t: 9.5 }) +
      (o.defaut ? che("M290 118 l-12 6 l8 3 l-16 8 l-10 3", { c: R, w: 2.4 }) + t(252, 122, "défaut", { a: "end", c: R, g: 1, t: 10.5 }) : "") +
      // la masse : reliée à la terre (TT, IT) ou au conducteur de protection (TN)
      (tn ? (c ? che("M274 60 V98", { c: V, w: 2, d: "6 3" }) + rond(274, 60, 3, { f: V, c: V }) : che("M92 60 V82 H274 V98", { c: V, w: 2, d: "6 3" }) + t(176, 77, "PE", { t: 10.5, g: 1, c: V, a: "middle" }))
          : l(304, 154, 304, 160) + bo(296, 160, 16, 20, { f: "#fff", r: 1 }) + l(304, 180, 304, 184) + terre(304, 184) + (o.RA ? t(318, 174, o.RA, { g: 1 }) : "")) +
      (o.ddr ? bo(150, 22, 44, 46, { f: "#fff" }) + `<text x="172" y="49" font-size="10.5" font-weight="700" fill="#15202b" text-anchor="middle">DDR</text>` + t(172, 82, o.ddr, { a: "middle", g: 1 }) : "") +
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
        : ch.type === "etoile" ? Y.map((y) => bo(270, y - 7, 48, 14, { f: "#fff", r: 1 }) + l(318, y, 350, y)).join("") + l(350, 26, 350, 82) + rond(350, 54, 3, { f: "currentColor" }) + t(294, 12, ch.R, { a: "middle", g: 1 }) + t(310, 99, "couplage étoile", { a: "middle", t: 9.5 })
        : rond(270, 26, 3, { f: "currentColor" }) + rond(270, 54, 3, { f: "currentColor" }) + rond(270, 82, 3, { f: "currentColor" }) + l(270, 26, 270, 82) + bo(263, 31, 14, 18, { f: "#fff", r: 1 }) + bo(263, 59, 14, 18, { f: "#fff", r: 1 }) + che("M270 26 H326 V82 H270") + bo(319, 43, 14, 22, { f: "#fff", r: 1 }) + (ch.J ? fl(344, 40, 344, 68, { c: B, w: 2 }) + t(352, 58, ch.J, { g: 1 }) : "") + t(300, 98, "couplage triangle", { a: "middle", t: 9.5 })) + `</svg>`; };
  // La plaque signalétique d'un moteur : des cases [étiquette, valeur], trois par ligne.
  D.plaque = (o) => { const C = o.cases, lignes = Math.ceil(C.length / 3), h = 34 + lignes * 36 + 8;
    return svg(366, h, `Plaque signalétique : ${C.map((x) => x[0] + " " + x[1]).join(" ; ")}.`, 420) + bo(3, 3, 360, h - 6, { f: "#e8ecef", fo: 0.9, w: 2, r: 8 }) + [[13, 13], [353, 13], [13, h - 13], [353, h - 13]].map((p) => rond(p[0], p[1], 3.2, { w: 1, f: "#fff" })).join("") +
      `<text x="183" y="24" font-size="11.5" font-weight="700" fill="#15202b" text-anchor="middle" letter-spacing=".6">${o.titre || "MOTEUR ASYNCHRONE TRIPHASÉ"}</text>` +
      C.map((x, i) => { const cx = 14 + (i % 3) * 114, cy = 34 + Math.floor(i / 3) * 36; return `<rect x="${cx}" y="${cy}" width="110" height="32" rx="2" fill="#fff" stroke="#15202b" stroke-width="1"/><text x="${cx + 5}" y="${cy + 11}" font-size="8.5" fill="#15202b">${x[0]}</text><text x="${cx + 55}" y="${cy + 26}" font-size="12.5" font-weight="700" fill="${/\?/.test(x[1]) ? R : "#15202b"}" text-anchor="middle">${x[1]}</text>`; }).join("") + `</svg>`; };
  // Le stator vu de face : ses pôles nord et sud, alternés. On compte les paires.
  D.stator = (o) => { const n = o.poles, cx = 66, cy = 64, P = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    return svg(360, 128, `Le stator d'un moteur asynchrone vu de face : ${n} pôles, nord et sud alternés. ${o.f}.`, 410) + rond(cx, cy, 54, { w: 2 }) +
      Array.from({ length: n }, (_, i) => { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2 + 0.06, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2 - 0.06, am = (a0 + a1) / 2, nord = i % 2 === 0;
        return `<path d="M${P(50, a0)} A50 50 0 0 1 ${P(50, a1)} L${P(28, a1)} A28 28 0 0 0 ${P(28, a0)} Z" fill="${nord ? R : B}" fill-opacity=".8" stroke="none"/><text x="${(cx + 39 * Math.cos(am)).toFixed(1)}" y="${(cy + 39 * Math.sin(am) + 4).toFixed(1)}" font-size="${n > 6 ? 10 : 11.5}" font-weight="700" fill="#fff" text-anchor="middle">${nord ? "N" : "S"}</text>`; }).join("") + rond(cx, cy, 22, { f: GRIS, fo: 0.6 }) + t(cx, cy + 4, "rotor", { a: "middle", t: 9.5 }) +
      t(140, 44, "stator : " + n + " pôles", { g: 1, t: 12 }) + t(140, 61, "(nord et sud alternés)", { t: 10 }) + t(140, 84, "alimentation : " + o.f, { g: 1, t: 12 }) + t(140, 106, o.ns || "", { t: 12 }) + `</svg>`; };
  // Le champ tournant et le rotor : deux vitesses.
  D.tournant = (o) => svg(390, 128, `Un moteur asynchrone vu de face : le champ tournant du stator${o.ns ? ", " + o.ns : ""}, et le rotor${o.n ? ", " + o.n : ""}.${o.g ? " " + o.g + "." : ""}`, 440) +
    che("M66 12 A52 52 0 1 1 20.9 38", { c: B, w: 3, d: "7 4" }) + `<polygon points="20.9,38 22,52 32,42" fill="${B}" transform="rotate(-18 20.9 38)"/>` +
    rond(66, 64, 30, { f: O, fo: 0.35, w: 2 }) + che("M66 44 A20 20 0 1 1 48.7 54", { c: "#8a5a00", w: 2.4 }) + `<polygon points="48.7,54 50,64 57,56" fill="#8a5a00" transform="rotate(-18 48.7 54)"/>` +
    l(140, 36, 166, 36, { c: B, w: 3, d: "7 4" }) + t(172, 34, "champ tournant du stator", {}) + (o.ns ? t(172, 50, o.ns, { g: 1, t: 12 }) : "") +
    bo(140, 68, 26, 12, { f: O, fo: 0.35 }) + t(172, 76, "rotor", {}) + (o.n ? t(172, 92, o.n, { g: 1, t: 12 }) : "") + (o.g ? t(140, 116, o.g, { g: 1, t: 12 }) : "") + `</svg>`;
  // L'arbre des puissances du moteur asynchrone : ce qui entre, ce qui passe au rotor, ce qui sort, et les pertes en chemin.
  D.bilanMAS = (o) => svg(400, 140, `Le bilan des puissances d'un moteur asynchrone. ${[o.Pa, o.Ptr, o.g, o.pjr, o.Pu].filter(Boolean).join(". ")}.`, 450) +
    fl(10, 40, 392, 40, { c: O, w: 7, k: 15 }) + bo(92, 22, 70, 36, { f: "#fff" }) + `<text x="127" y="44" font-size="11" fill="#15202b" text-anchor="middle">stator</text>` + bo(238, 22, 70, 36, { f: "#fff" }) + `<text x="273" y="${o.g ? 38 : 44}" font-size="11" fill="#15202b" text-anchor="middle">rotor</text>` + (o.g ? `<text x="273" y="52" font-size="10.5" font-weight="700" fill="#15202b" text-anchor="middle">${o.g}</text>` : "") +
    t(48, 16, o.Pa || "absorbée P_a", { a: "middle", g: 1 }) + t(200, 16, o.Ptr || "transmise au rotor", { a: "middle", g: 1 }) + t(350, 16, o.Pu || "utile P_u", { a: "middle", g: 1 }) +
    fl(127, 60, 127, 88, { c: R, w: 2.6, k: 9 }) + t(127, 102, "pertes au stator", { a: "middle", t: 10 }) + t(127, 114, "(Joule et fer)", { a: "middle", t: 10 }) +
    fl(258, 60, 258, 88, { c: R, w: 2.6, k: 9 }) + t(254, 102, "pertes Joule", { a: "end", t: 10 }) + t(254, 114, "au rotor", { a: "end", t: 10 }) + (o.pjr ? t(254, 128, o.pjr, { a: "end", g: 1 }) : "") +
    fl(290, 60, 290, 88, { c: R, w: 2.6, k: 9 }) + t(294, 102, "pertes", { t: 10 }) + t(294, 114, "mécaniques", { t: 10 }) + `</svg>`;
  // Les trois tensions simples d'un réseau triphasé, en vecteurs.
  D.fresnel = (o = {}) => { const P = (a, r) => [+(90 + r * Math.cos(a)).toFixed(1), +(70 - r * Math.sin(a)).toFixed(1)], A = [Math.PI / 2, Math.PI / 2 - 2 * Math.PI / 3, Math.PI / 2 + 2 * Math.PI / 3];
    return svg(340, 136, "Les trois tensions simples V1, V2 et V3 d'un réseau triphasé équilibré, dessinées en vecteurs. L'angle entre V1 et V2 est à trouver.", 390) + A.map((a, i) => { const p = P(a, 54), q = P(a, 66); return fl(90, 70, p[0], p[1], { c: [R, "#8a5a00", B][i], w: 2.4 }) + t(q[0], q[1] + 4, "V" + (i + 1), { a: "middle", g: 1, c: [R, "#8a5a00", B][i] }); }).join("") +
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
      l(78, 44, 312, 44, { c: "#b87333", w: 5 }) + bo(8, 22, 70, 44, { f: "#fff" }) + (o.source || []).map((x, i) => `<text x="43" y="${41 + i * 15}" font-size="11" font-weight="${i ? 700 : 400}" fill="#15202b" text-anchor="middle">${x}</text>`).join("") +
      (o.disj ? bo(96, 32, 40, 24, { f: "#fff" }) + `<text x="116" y="48" font-size="10.5" font-weight="700" fill="#15202b" text-anchor="middle">Q1</text>` + t(116, 24, o.disj, { a: "middle", g: 1 }) : "") +
      (o.cable ? t(o.disj ? 236 : 195, 16, o.cable, { a: "middle", g: 1 }) : "") + (o.Ib ? fl(xi, 44, xi + 30, 44, { c: B, w: 2.2 }) + t(xi + 15, 35, o.Ib, { a: "middle", g: 1, c: /\?/.test(o.Ib) ? undefined : B }) : "") +
      (o.L ? cote(78, 60, 312, 60) + t(195, 76, o.L, { a: "middle", g: 1 }) : "") + bo(312, 22, 92, 44, { f: GRIS, fo: 0.45 }) + (o.charge || []).map((x, i, T) => t(358, T.length === 1 ? 48 : 41 + i * 15, x, { a: "middle", g: i === 1 })).join("") +
      N.map((x, i) => t(78, (o.L ? 96 : 84) + i * 16, x, { g: 1 })).join("") + `</svg>`; };
  // Un monte-charge : moteur, réducteur, tambour, câble, cabine. Chaque texte est facultatif ; o.descente : la flèche de vitesse pointe vers le bas.
  D.monteCharge = (o) => { const N = o.notes || [];
    return svg(410, 192, `Un monte-charge : un moteur${o.moteur ? " (" + o.moteur + ")" : ""}, un réducteur${o.red ? " (" + o.red + ")" : ""}, un tambour${o.tambour ? " " + o.tambour : ""}${o.nt ? " (" + o.nt + ")" : ""} sur lequel s'enroule le câble, et la cabine avec sa charge. ${[o.m, o.v, o.h].concat(N).filter(Boolean).join(". ")}.`, 460) +
      l(78, 38, 100, 38, { w: 3 }) + l(176, 38, 264, 38, { w: 3 }) + bo(8, 22, 70, 32, { f: GRIS, fo: 0.45 }) + t(43, 42, "moteur", { a: "middle" }) + (o.moteur ? t(43, 69, o.moteur, { a: "middle", g: 1 }) : "") +
      bo(100, 22, 76, 32, { f: GRIS, fo: 0.45 }) + t(138, 42, "réducteur", { a: "middle" }) + (o.red ? t(138, 69, o.red, { a: "middle", g: 1 }) : "") +
      rond(286, 38, 22, { f: GRIS, fo: 0.6, w: 2 }) + rond(286, 38, 3, { f: "currentColor" }) + t(286, 11, "tambour" + (o.tambour ? " " + o.tambour : ""), { a: "middle", g: !!o.tambour }) + (o.nt ? t(220, 54, o.nt, { a: "middle", g: 1 }) : "") +
      l(308, 38, 308, 112, { w: 2 }) + bo(276, 112, 64, 50, { f: "#fff3bf", fo: 0.9, w: 2 }) + `<text x="308" y="133" font-size="11" fill="#15202b" text-anchor="middle">cabine</text><text x="308" y="148" font-size="11" fill="#15202b" text-anchor="middle">+ charge</text>` + (o.m ? t(308, 180, o.m, { a: "middle", g: 1 }) : "") +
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
    const res = (p, q, nom) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, a = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; return l(p[0], p[1], q[0], q[1]) + `<rect x="${mx - 18}" y="${my - 6.5}" width="36" height="13" rx="1" fill="#fff" stroke="currentColor" stroke-width="1.5" transform="rotate(${a.toFixed(1)} ${mx} ${my})"/>`; };
    return svg(400, 156, `Les trois enroulements d'un moteur couplés en ${o.couplage}. Un ohmmètre branché entre deux bornes affiche ${o.mes}. La résistance d'un enroulement est à trouver.`, 450) +
      (tr ? res(A, Bp) + res(A, C) + res(Bp, C) + t(128, 96, "R", { a: "middle", t: 10.5, g: 1 }) + t(80, 58, "R", { a: "end", t: 10.5, g: 1 }) + t(176, 58, "R", { t: 10.5, g: 1 })
          : res(S, A) + res(S, Bp) + res(S, C) + rond(S[0], S[1], 3, { f: "currentColor" }) + t(84, 82, "R", { a: "end", t: 10.5, g: 1 }) + t(172, 82, "R", { t: 10.5, g: 1 }) + t(140, 46, "R", { t: 10.5, g: 1 })) +
      [A, Bp, C].map((p) => rond(p[0], p[1], 3.5, { f: "currentColor" })).join("") + che(`M${A[0]} ${A[1]} V138 H117 M139 138 H${Bp[0]} V${Bp[1]}`, { c: B }) + app(128, 138, "Ω") +
      t(236, 34, "couplage " + o.couplage, { g: 1, t: 12 }) + t(236, 50, tr ? "(barrettes en place)" : "", { t: 10 }) + t(236, 82, "l'ohmmètre affiche", {}) + t(236, 100, o.mes, { g: 1, t: 13, c: B }) + t(236, 130, "un enroulement : R = ?", { t: 12 }) + `</svg>`; };
  // Un mégohmmètre branché entre un enroulement du moteur et sa masse. o.lignes : ce qu'il affiche ; o.bas : ce qu'on cherche.
  D.megohm = (o) => svg(400, 116, `Un mégohmmètre branché entre un enroulement du moteur et sa masse. ${(o.lignes || []).concat([o.bas]).filter(Boolean).join(". ")}.`, 450) +
    rond(52, 50, 30, { f: GRIS, fo: 0.45 }) + t(52, 48, "M", { a: "middle", g: 1, t: 14 }) + t(52, 63, "3 ~", { a: "middle", t: 10.5 }) + l(52, 80, 52, 94) + terre(52, 94) +
    che("M80 40 H150 M150 62 H112 V94 H62", { c: B }) + t(115, 34, "enroulement", { a: "middle", t: 9.5 }) + t(118, 106, "masse", { t: 9.5 }) + bo(150, 28, 76, 46, { f: "#fff" }) + `<text x="188" y="48" font-size="13" font-weight="700" fill="#15202b" text-anchor="middle">MΩ</text><text x="188" y="64" font-size="9" fill="#15202b" text-anchor="middle">mégohmmètre</text>` +
    (o.lignes || []).map((x, i) => t(242, 42 + i * 18, x, { g: 1, t: 12 })).join("") + (o.bas ? t(242, 100, o.bas, { t: 12 }) : "") + `</svg>`;
  // Une ligne de grille AMDEC : le mode de défaillance et ses notes F, G, D ; la criticité C. o.ici : la colonne mise en couleur.
  D.amdec = (o) => { const col = [["F", 232], ["G", 274], ["D", 316], ["C", 358]];
    return svg(410, 82, `Une ligne de grille AMDEC. Mode de défaillance : ${o.mode}. F = ${o.F}, G = ${o.G}, D = ${o.D}, criticité C = ${o.C}.`, 460) + bo(6, 8, 394, 22, { f: GRIS, fo: 0.6, r: 0, w: 1 }) + bo(6, 30, 394, 28, { r: 0, w: 1 }) + t(14, 23, "mode de défaillance", { t: 10 }) + t(14, 48, o.mode, { t: 10.5, g: 1 }) +
      col.map(([k, x]) => l(x, 8, x, 58, { w: 1 }) + (o.ici === k ? bo(x, 8, 42, 50, { f: O, fo: 0.4, r: 0, w: 2 }) : "") + t(x + 21, 23, k, { a: "middle", g: 1 }) + t(x + 21, 49, o[k], { a: "middle", g: 1, t: 12.5 })).join("") +
      t(6, 75, "F : fréquence · G : gravité · D : détection · C : criticité", { t: 9.5 }) + `</svg>`; };

  SIP.dessin = D;
  SIP.dessin._ = { svg, t, l, bo, rond, che, fl, cote, app, terre, horloge, B, R, V, O, GRIS };
})();
