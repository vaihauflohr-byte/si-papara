/* =====================================================================
   BANQUE DE FLASHS — questions « flash » de début de séance (Terminale SI ; et, depuis le 2 décembre 2026, Seconde SI :
   les questions qui ont niveau: "2SI", à la fin du fichier), rangées par notion.
   21 questions, 3 par notion déjà étudiée en classe :
     ana-exigences, ana-structure (cours-ds01.js) · meca-actions, meca-statique, meca-frottement
     (cours-ds02.js) · info-programmation, info-codage (cours-bac.js).
   Même format que les questions de contenu/flashs.js, avec en plus id et notion :
     { id, notion, theme, enonce (HTML), fig (dessin SVG, ou bloc de code), ia (l'énoncé en texte pour l'IA,
       avec toutes les données du dessin), corrige (HTML), elements [{ t, p, aide }] (ce que l'IA vérifie : t est aussi
       montré à l'élève dans sa correction ; aide, les précisions pour le correcteur, ne part qu'à l'IA : formulations
       acceptées, réponses fausses fréquentes, cas « en partie ») }
   Une question = environ 1 minute pour un élève, avec la calculatrice ; chaque question a son dessin.
   Conventions : virgule décimale, fractions écrites en entier (jamais de signe de division), 3 chiffres significatifs, moments
   signés (sens trigonométrique positif), écart relatif positif par rapport à la valeur de l'exigence,
   g = 9,81 N/kg. Dessins en currentColor, le rouge pour ce qui est mis en avant (lisibles en mode sombre).
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const fr = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  const R = "style=\"stroke:var(--bad,#b42318)\"", RF = "style=\"fill:var(--bad,#b42318)\"";

  // ------------------------------------------------------------ petits outils de dessin
  const k = (v) => +(+v).toFixed(1);
  const svg = (w, h, label, body, large) => `<svg viewBox="0 0 ${w} ${h}" class="fl-fig${large ? " fl-large" : ""}" role="img" aria-label="${label}">
<g font-family="inherit" font-size="15" fill="currentColor">${body}</g></svg>`;
  const tx = (x, y, s, o) => `<text x="${k(x)}" y="${k(y)}"${o ? " " + o : ""}>${s}</text>`;
  const ln = (x1, y1, x2, y2, o) => `<line x1="${k(x1)}" y1="${k(y1)}" x2="${k(x2)}" y2="${k(y2)}" stroke="currentColor" ${o || 'stroke-width="1.5"'}/>`;
  const PALE = 'fill-opacity=".7"', MIL = 'text-anchor="middle"', FIN = 'text-anchor="end"', GRAS = 'font-weight="700"';
  // flèche pleine de (x1, y1) vers (x2, y2) ; o.red : en rouge ; o.w : épaisseur ; o.dash : en pointillés
  const fl = (x1, y1, x2, y2, o) => {
    o = o || {};
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, s = o.s || 12, hw = o.hw || 6;
    const bx = x2 - ux * s, by = y2 - uy * s;
    return `<line x1="${k(x1)}" y1="${k(y1)}" x2="${k(bx)}" y2="${k(by)}" stroke="currentColor" ${o.red ? R + " " : ""}stroke-width="${o.w || 2.5}"${o.dash ? ' stroke-dasharray="6 4"' : ""}/>`
      + `<polygon points="${k(x2)},${k(y2)} ${k(bx - uy * hw)},${k(by + ux * hw)} ${k(bx + uy * hw)},${k(by - ux * hw)}"${o.red ? " " + RF : ""}/>`;
  };
  // lien SysML : pointillés, pointe ouverte
  const dar = (x1, y1, x2, y2) => {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, s = 12;
    const bx = x2 - ux * s, by = y2 - uy * s;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.5" stroke-dasharray="6 4"/>`
      + `<polyline points="${k(bx - uy * 6)},${k(by + ux * 6)} ${x2},${y2} ${k(bx + uy * 6)},${k(by - ux * 6)}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
  };
  const boite = (x, y, w, h, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${(o && o.rx) || 4}" fill="currentColor" fill-opacity="${(o && o.op) || 0.07}" stroke="currentColor" stroke-width="${(o && o.sw) || 1.5}"${o && o.red ? " " + R : ""}/>`;
  const sol = (x1, x2, y) => { let s = ln(x1, y, x2, y, 'stroke-width="2"'); for (let x = x1 + 9; x <= x2; x += 10) s += ln(x, y, x - 7, y + 7, 'stroke-width="1"'); return s; };
  const point = (x, y, r) => `<circle cx="${k(x)}" cy="${k(y)}" r="${r || 3.5}"/>`;
  const gsym = (x, y) => `<circle cx="${k(x)}" cy="${k(y)}" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M${k(x)} ${k(y - 7)} A7 7 0 0 1 ${k(x + 7)} ${k(y)} L${k(x)} ${k(y)} Z M${k(x)} ${k(y + 7)} A7 7 0 0 1 ${k(x - 7)} ${k(y)} L${k(x)} ${k(y)} Z"/>`;
  // une lettre avec un indice : N_A
  const ind = (a, b, suite) => `${a}<tspan dy="5" font-size="14">${b}</tspan>${suite ? `<tspan dy="-5">${suite}</tspan>` : ""}`;
  // une puissance : 2^7
  const pui = (a, b, suite) => `${a}<tspan dy="-8" font-size="14">${b}</tspan>${suite ? `<tspan dy="8">${suite}</tspan>` : ""}`;
  // cote horizontale avec son texte au-dessus
  const cote = (x1, x2, y, lab) => ln(x1, y, x2, y, 'stroke-width="1.2"') + ln(x1, y - 6, x1, y + 6, 'stroke-width="1.2"') + ln(x2, y - 6, x2, y + 6, 'stroke-width="1.2"') + tx((x1 + x2) / 2, y - 7, lab, MIL);
  // arc fléché : sens trigonométrique si a1 > a0 (angles en degrés, 0 = vers la droite)
  const arc = (cx, cy, r, a0, a1) => {
    const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1), gr = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 0 : 1;
    const tg = a1 > a0 ? a1 + 90 : a1 - 90, ux = Math.cos(tg * Math.PI / 180), uy = -Math.sin(tg * Math.PI / 180);
    const bx = x1 - ux * 9, by = y1 - uy * 9;
    return `<path d="M${k(x0)} ${k(y0)} A${r} ${r} 0 ${gr} ${sw} ${k(x1)} ${k(y1)}" fill="none" stroke="currentColor" stroke-width="1.6"/>`
      + `<polygon points="${k(x1)},${k(y1)} ${k(bx - uy * 4.5)},${k(by + ux * 4.5)} ${k(bx + uy * 4.5)},${k(by - ux * 4.5)}"/>`;
  };
  // la convention de signe des moments : un petit arc « + » dans le sens trigonométrique
  const signe = (cx, cy) => arc(cx, cy, 16, -60, 220) + tx(cx, cy + 5, "+", `${MIL} ${GRAS}`);
  // un rond numéroté rouge (connecteur d'un ibd)
  const rond = (cx, cy, n) => `<circle cx="${cx}" cy="${cy}" r="11" fill="none" stroke="currentColor" stroke-width="1.8" ${R}/>` + tx(cx, cy + 5, n, `${MIL} ${GRAS} ${RF}`);

  // =================================================================== ana-exigences
  const figPortailReq = svg(450, 166, "Exigence SysML : «requirement» Ouverture du portail, Id 1.2, Text : le portail doit s'ouvrir en 15 s au plus. À droite, le chronomètre de l'essai affiche une durée mesurée de 12 s",
    boite(8, 12, 300, 144)
    + tx(158, 36, "«requirement»", `${MIL} font-size="14" ${PALE}`)
    + tx(158, 60, "Ouverture du portail", `${MIL} ${GRAS}`)
    + tx(158, 84, 'Id = "1.2"', MIL)
    + tx(158, 112, "Text = « le portail doit s'ouvrir", MIL)
    + tx(158, 134, "en 15 s au plus »", MIL)
    + tx(385, 34, "essai", `${MIL} font-size="14" ${PALE}`)
    + `<rect x="378" y="44" width="14" height="8" rx="2"/>`
    + boite(340, 52, 90, 42, { rx: 10, sw: 1.8 })
    + tx(385, 79, "12 s", `${MIL} ${GRAS} font-size="16" ${RF}`)
    + tx(385, 116, "durée mesurée", `${MIL} font-size="14" ${PALE}`));

  const figPompeReq = svg(560, 250, "Diagramme des exigences d'une station de pompage : en haut, l'exigence 1.1 Débit, Text : au moins 2,0 mètres cubes par heure. En dessous, trois éléments reliés à elle par des flèches en pointillés : à gauche le bloc Pompe solaire 750 W avec le lien satisfy ; au milieu l'exigence 1.1.1 Puissance solaire avec le lien deriveReqt ; à droite le cas de test Mesure au compteur d'eau avec le lien verify",
    boite(150, 8, 260, 100)
    + tx(280, 30, "«requirement»", `${MIL} font-size="14" ${PALE}`)
    + tx(280, 53, "Débit", `${MIL} ${GRAS}`)
    + tx(280, 75, 'Id = "1.1"', MIL)
    + tx(280, 97, "Text = « au moins 2,0 m³/h »", MIL)
    + boite(10, 170, 160, 72) + tx(90, 191, "«block»", `${MIL} font-size="14" ${PALE}`) + tx(90, 212, "Pompe solaire", `${MIL} ${GRAS}`) + tx(90, 233, "750 W", MIL)
    + boite(200, 170, 160, 72) + tx(280, 191, "«requirement»", `${MIL} font-size="14" ${PALE}`) + tx(280, 212, "Puissance solaire", `${MIL} ${GRAS}`) + tx(280, 233, 'Id = "1.1.1"', MIL)
    + boite(390, 170, 160, 72) + tx(470, 191, "«testCase»", `${MIL} font-size="14" ${PALE}`) + tx(470, 212, "Mesure", `${MIL} ${GRAS}`) + tx(470, 233, "au compteur d'eau", MIL)
    + dar(90, 170, 205, 108) + tx(138, 138, "«satisfy»", `${FIN} font-size="14"`)
    + dar(280, 170, 280, 108) + tx(288, 146, "«deriveReqt»", 'font-size="14"')
    + dar(470, 170, 355, 108) + tx(422, 138, "«verify»", 'font-size="14"'), true);

  const figVitesse = svg(460, 178, "Extrait du cahier des charges du robot sumo : critère vitesse du robot, niveau 0,50 m/s, flexibilité plus ou moins 10 %. En dessous, l'essai sur la piste : le robot roule à v = 0,58 m/s",
    `<rect x="10" y="10" width="440" height="34" fill="currentColor" fill-opacity=".07"/>`
    + `<rect x="10" y="10" width="440" height="70" fill="none" stroke="currentColor" stroke-width="1.5"/>`
    + ln(10, 44, 450, 44) + ln(180, 10, 180, 80) + ln(310, 10, 310, 80)
    + tx(95, 33, "Critère", `${MIL} ${GRAS}`) + tx(245, 33, "Niveau", `${MIL} ${GRAS}`) + tx(380, 33, "Flexibilité", `${MIL} ${GRAS}`)
    + tx(95, 67, "vitesse du robot", MIL) + tx(245, 67, "0,50 m/s", MIL) + tx(380, 67, "± 10 %", MIL)
    + tx(20, 110, "essai sur la piste :", `font-size="14" ${PALE}`)
    + ln(20, 166, 330, 166, 'stroke-width="2"')
    + boite(60, 122, 110, 30, { rx: 6, op: 0.12 })
    + `<circle cx="85" cy="156" r="10" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/><circle cx="145" cy="156" r="10" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/>`
    + fl(180, 137, 262, 137, { red: true })
    + tx(272, 142, "v = 0,58 m/s", `${GRAS} ${RF}`));

  // =================================================================== ana-structure
  const chaineP = (() => {
    const W = 96, A = 30, xs = [0, 1, 2, 3, 4].map((i) => 4 + i * (W + A));
    const blocs = [["Batterie", "24 V"], ["Variateur", ""], ["Moteur", "électrique"], ["Réducteur", ""], ["Bras du", "portail"]];
    const fonc = ["Alimenter", "Distribuer", "?", "?", "Agir"];
    let s = "";
    blocs.forEach((b, i) => {
      const x = xs[i], c = x + W / 2;
      s += boite(x, 44, W, 62, { rx: 5 });
      s += b[1] ? tx(c, 71, b[0], `${MIL} ${GRAS}`) + tx(c, 93, b[1], `${MIL} font-size="14"`) : tx(c, 80, b[0], `${MIL} ${GRAS}`);
      s += fonc[i] === "?" ? tx(c, 32, "?", `${MIL} ${GRAS} font-size="16" ${RF}`) : tx(c, 32, fonc[i], `${MIL} font-weight="600"`);
      if (i < 4) s += fl(x + W + 3, 75, xs[i + 1] - 3, 75, { w: 3, s: 10, hw: 5.5 });
    });
    s += tx((xs[4] + W + 4) / 2, 136, "chaîne de puissance du portail motorisé : l'énergie va de gauche à droite", `${MIL} font-size="14" ${PALE}`);
    return svg(xs[4] + W + 4, 146, "Chaîne de puissance d'un portail motorisé, de gauche à droite : batterie 24 V (fonction alimenter), variateur (fonction distribuer), moteur électrique (fonction à trouver), réducteur (fonction à trouver), bras du portail (fonction agir)", s, true);
  })();

  const chaineI = (() => {
    const W = 150, A = 35, xs = [40, 225, 410];
    const blocs = [["Capteur", "à ultrasons"], ["Carte", "microcontrôleur"], ["Module", "Bluetooth"]];
    const fonc = ["?", "Traiter", "?"];
    let s = "";
    blocs.forEach((b, i) => {
      const x = xs[i], c = x + W / 2;
      s += boite(x, 44, W, 64, { rx: 5 });
      s += tx(c, 71, b[0], `${MIL} ${GRAS}`) + tx(c, 93, b[1], `${MIL} ${GRAS}`);
      s += fonc[i] === "?" ? tx(c, 32, "?", `${MIL} ${GRAS} font-size="16" ${RF}`) : tx(c, 32, fonc[i], `${MIL} font-weight="600"`);
      if (i < 2) s += fl(x + W + 3, 76, xs[i + 1] - 3, 76, { w: 2, dash: true, s: 10, hw: 5.5 });
    });
    s += tx(300, 136, "chaîne d'information du robot sumo (pointillés : information)", `${MIL} font-size="14" ${PALE}`);
    return svg(600, 146, "Chaîne d'information du robot sumo, de gauche à droite, reliée par des flèches en pointillés : capteur à ultrasons (fonction à trouver), carte microcontrôleur (fonction traiter), module Bluetooth (fonction à trouver)", s, true);
  })();

  const ibdEolienne = (() => {
    const y = 62, h = 56, cy = y + h / 2;
    const bl = [["Hélice", 14, 92], ["Multiplicateur", 150, 128], ["Génératrice", 322, 116], ["Batterie", 482, 100]];
    let s = `<rect x="2" y="2" width="596" height="146" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M2 26 L226 26 L236 2" fill="none" stroke="currentColor" stroke-width="1.2"/>`
      + tx(10, 19, "ibd [Block] Éolienne", `font-size="14" ${GRAS}`);
    const port = (x) => `<rect x="${x - 5}" y="${cy - 5}" width="10" height="10" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.2"/>`;
    bl.forEach((b, i) => {
      const [nom, x, w] = b;
      s += boite(x, y, w, h);
      s += tx(x + w / 2, y + 22, "«block»", `${MIL} font-size="14" ${PALE}`) + tx(x + w / 2, y + 44, nom, `${MIL} ${GRAS}`);
      if (i > 0) s += port(x);
      if (i < 3) s += port(x + w);
    });
    for (let i = 0; i < 3; i++) {
      const x0 = bl[i][1] + bl[i][2] + 5, x1 = bl[i + 1][1] - 5;
      s += fl(x0, cy, x1, cy, { w: 2, s: 9, hw: 5 });
      if (i > 0) s += rond((x0 + x1) / 2, cy - 26, String(i));
    }
    s += tx(300, 140, "les connecteurs portent l'énergie d'un bloc à l'autre", `${MIL} font-size="14" ${PALE}`);
    return svg(600, 150, "Diagramme de blocs internes ibd de l'éolienne : quatre blocs reliés par des connecteurs, Hélice, puis Multiplicateur, puis Génératrice, puis Batterie. Le connecteur 1 relie le multiplicateur à la génératrice, le connecteur 2 relie la génératrice à la batterie", s, true);
  })();

  // =================================================================== meca-actions
  const figBalance = svg(420, 206, "Le robot sumo posé sur une balance ; l'écran de la balance affiche 0,850 kg ; le centre de gravité G du robot est marqué ; g = 9,81 N/kg",
    tx(12, 24, "g = 9,81 N/kg")
    + tx(210, 66, "robot sumo", `${MIL} font-size="14" ${PALE}`)
    + ln(60, 196, 360, 196, 'stroke-width="2"')
    + boite(110, 150, 200, 44, { rx: 6 })
    + boite(90, 140, 240, 10, { rx: 2, op: 0.18 })
    + `<rect x="160" y="158" width="100" height="28" rx="3" fill="none" stroke="currentColor" stroke-width="1.2"/>`
    + tx(210, 178, "0,850 kg", `${MIL} ${GRAS} ${RF}`)
    + boite(135, 80, 150, 38, { rx: 8, op: 0.1 })
    + `<polygon points="285,88 308,140 285,140" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="1.2"/>`
    + `<circle cx="165" cy="126" r="14" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/><circle cx="255" cy="126" r="14" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/>`
    + point(165, 126, 2.5) + point(255, 126, 2.5)
    + gsym(210, 99) + tx(222, 95, "G", GRAS));

  const figPortailMoment = svg(440, 196, "Portail vu de dessus, charnière en O à gauche ; le vent pousse le portail au point A avec une force F = 120 N perpendiculaire au portail, vers le bas du dessin ; la distance OA vaut 1,50 m ; convention : le sens + est le sens trigonométrique",
    tx(10, 24, "vue de dessus", `font-size="14" ${PALE}`)
    + boite(22, 58, 22, 44, { rx: 1, op: 0.18 })
    + boite(56, 74, 344, 12, { rx: 2, op: 0.1 })
    + `<circle cx="50" cy="80" r="6" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/>` + point(50, 80, 2)
    + tx(56, 64, "O", GRAS)
    + point(380, 80) + tx(366, 106, "A", GRAS)
    + fl(380, 14, 380, 72, { red: true, w: 3 })
    + tx(370, 36, "F = 120 N", `${FIN} ${GRAS} ${RF}`)
    + ln(50, 90, 50, 132, 'stroke-width="1" stroke-dasharray="3 3"') + ln(380, 90, 380, 132, 'stroke-width="1" stroke-dasharray="3 3"')
    + cote(50, 380, 126, "1,50 m")
    + signe(70, 170) + tx(96, 175, "sens + : sens trigonométrique", 'font-size="14"'));

  const figManivelle = (() => {
    const O = [290, 150], B = [130, 30];
    let s = `<circle cx="${O[0]}" cy="${O[1]}" r="34" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-width="1.5"/>`;
    s += `<line x1="${O[0]}" y1="${O[1]}" x2="${B[0]}" y2="${B[1]}" stroke="currentColor" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/>`;
    s += point(O[0], O[1], 4.5) + tx(300, 142, "O", GRAS);
    s += `<circle cx="${B[0]}" cy="${B[1]}" r="7"/>` + tx(110, 22, "B", GRAS);
    s += ln(B[0], B[1], B[0], 208, 'stroke-width="1" stroke-dasharray="5 4"');
    s += fl(B[0], B[1] + 8, B[0], 112, { red: true, w: 3 });
    s += tx(121, 82, "F = 60 N", `${FIN} ${GRAS} ${RF}`);
    s += `<text x="221" y="77" transform="rotate(36.87 221 77)" text-anchor="middle">OB = 0,25 m</text>`;
    s += ln(O[0], 188, O[0], 208, 'stroke-width="1" stroke-dasharray="3 3"');
    s += cote(B[0], O[0], 202, "0,20 m");
    s += signe(395, 40) + tx(395, 78, "sens +", `${MIL} font-size="14"`);
    return svg(440, 216, "Manivelle d'un treuil : l'axe O, le bras OB long de 0,25 m monte vers la gauche jusqu'à la poignée B ; en B on pousse vers le bas avec F = 60 N ; la droite d'action de F, verticale, passe à 0,20 m de O (distance horizontale) ; convention : le sens + est le sens trigonométrique", s);
  })();

  // =================================================================== meca-statique
  const figVerin = (() => {
    const A = [52, 150], B = [330, 66], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L];
    const ang = (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(2);
    let s = tx(70, 24, "poids du vérin négligé", `font-size="14" ${PALE}`);
    s += boite(10, 60, 30, 136, { rx: 1, op: 0.15 }) + tx(25, 50, "pilier", `${MIL} font-size="14" ${PALE}`);
    s += ln(40, 150, 46, 150, 'stroke-width="2"');
    s += `<g transform="rotate(${ang} ${A[0]} ${A[1]})">`
      + `<rect x="${A[0] + 10}" y="${A[1] - 9}" width="150" height="18" rx="3" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="1.5"/>`
      + `<line x1="${A[0] + 160}" y1="${A[1]}" x2="${k(A[0] + L - 7)}" y2="${A[1]}" stroke="currentColor" stroke-width="5"/>`
      + tx(A[0] + 85, A[1] + 5, "vérin", `${MIL} font-size="14"`) + `</g>`;
    s += `<circle cx="${A[0]}" cy="${A[1]}" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="${B[0]}" cy="${B[1]}" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
    s += tx(54, 180, "A", GRAS) + tx(334, 92, "B", GRAS) + tx(316, 112, "(sur le portail)", `font-size="14" ${PALE}`);
    s += tx(52, 130, "?", `${MIL} ${GRAS} font-size="16" ${RF}`);
    s += fl(B[0] + 76 * u[0], B[1] + 76 * u[1], B[0] + 8 * u[0], B[1] + 8 * u[1], { red: true, w: 3 });
    s += tx(394, 30, "300 N", `${MIL} ${GRAS} ${RF}`);
    return svg(440, 196, "Vérin d'un portail, poids négligé, articulé en A sur le pilier et en B sur le portail ; il ne subit que deux forces, en A et en B ; la force en B, en rouge, vaut 300 N, elle est dirigée le long du vérin, de B vers A ; la force en A est à trouver", s);
  })();

  const figPasserelle = svg(460, 196, "Passerelle posée sur deux appuis A et B distants de 3,00 m ; un pêcheur appuie avec P = 600 N, vertical vers le bas, à 1,00 m de A ; les actions des appuis N A et N B, verticales vers le haut, sont à trouver ; poids de la passerelle négligé",
    tx(170, 22, "pêcheur", `${MIL} font-size="14" ${PALE}`)
    + boite(30, 100, 400, 12, { rx: 2, op: 0.12 })
    + `<polygon points="50,112 36,136 64,136" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="1.4"/>`
    + `<polygon points="410,112 396,136 424,136" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="1.4"/>`
    + sol(24, 76, 136) + sol(384, 436, 136)
    + tx(20, 128, "A", GRAS) + tx(432, 128, "B", GRAS)
    + fl(170, 32, 170, 98, { red: true, w: 3 }) + tx(178, 56, "P = 600 N", `${GRAS} ${RF}`)
    + fl(50, 112, 50, 40) + tx(58, 54, ind("N", "A", " = ?"), GRAS)
    + fl(410, 112, 410, 40) + tx(402, 54, ind("N", "B", " = ?"), `${FIN} ${GRAS}`)
    + ln(50, 148, 50, 192, 'stroke-width="1" stroke-dasharray="3 3"') + ln(410, 148, 410, 192, 'stroke-width="1" stroke-dasharray="3 3"') + ln(170, 114, 170, 164, 'stroke-width="1" stroke-dasharray="3 3"')
    + cote(50, 170, 160, "1,00 m") + cote(50, 410, 186, "3,00 m"));

  const figCale = (() => {
    const a = 10 * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), O = [30, 200];
    const Q = (s, h) => [O[0] + s * ca - h * sa, O[1] - s * sa - h * ca];
    const E = Q(420, 0), G = Q(230, 28), C = Q(295, 28), Tb = Q(375, 28), Nb = Q(200, 0), Nh = Q(200, 0).map((v, i) => v + 80 * [-sa, -ca][i]);
    let s = tx(14, 24, "chariot + pirogue, remontés à vitesse constante", `font-size="14" ${PALE}`);
    s += `<polygon points="${O[0]},${O[1]} ${k(E[0])},${k(E[1])} ${k(E[0])},${O[1]}" fill="currentColor" fill-opacity=".08"/>`;
    s += ln(O[0], O[1], E[0], E[1], 'stroke-width="2.2"') + ln(O[0], O[1], k(E[0]), O[1], 'stroke-width="1" stroke-dasharray="4 3"');
    s += `<path d="M${O[0] + 110} ${O[1]} A110 110 0 0 0 ${k(O[0] + 110 * ca)} ${k(O[1] - 110 * sa)}" fill="none" stroke="currentColor" stroke-width="1.2"/>` + tx(150, 194, "α = 10°", GRAS);
    s += `<g transform="rotate(-10 ${k(G[0])} ${k(G[1])})"><rect x="${k(G[0] - 65)}" y="${k(G[1] - 28)}" width="130" height="56" rx="5" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.5"/></g>`;
    s += gsym(G[0], G[1]) + tx(G[0] + 10, G[1] - 9, "G", GRAS);
    s += fl(G[0], G[1], G[0], G[1] + 84, { red: true, w: 3 }) + tx(G[0] + 9, 228, "P = 2 500 N", `${GRAS} ${RF}`);
    s += point(C[0], C[1], 3) + fl(C[0], C[1], Tb[0], Tb[1]) + tx(Tb[0] + 6, Tb[1] - 6, "T = ?", GRAS);
    s += fl(Nb[0], Nb[1], Nh[0], Nh[1]) + tx(Nh[0] - 6, Nh[1] + 2, "N = ?", `${FIN} ${GRAS}`);
    return svg(460, 236, "Chariot et pirogue sur une cale en pente d'angle alpha = 10°, remontés à vitesse constante, sans frottement ; trois forces : le poids P = 2 500 N vertical vers le bas en G, l'effort T du câble parallèle à la pente vers le haut, et l'appui N de la cale perpendiculaire à la pente ; T et N sont à trouver", s);
  })();

  // =================================================================== valeurs qui changent (flash relancé « avec d'autres valeurs »)
  // r : tirage au hasard réglé par assets/flash.js (le même chez le prof et chez tous les élèves)
  const choix = (r, a) => a[Math.floor(r() * a.length)];
  const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const mil = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const dec = (x, d) => (+x).toFixed(d).replace(".", ",");
  const cs3 = (x) => {   // 3 chiffres significatifs, virgule décimale, espace entre les milliers
    if (!+x) return "0";
    const v = +(+x).toPrecision(3), e = Math.floor(Math.log10(Math.abs(v)));
    const [ent, frac] = v.toFixed(Math.max(0, 2 - e)).split(".");
    return mil(ent) + (frac ? "," + frac : "");
  };

  // =================================================================== meca-frottement
  const figSumoPousse = (N, f, R) => svg(460, 140, `Le robot sumo, à gauche, pousse un adversaire, à droite ; l'adversaire résiste avec une force de ${R} N sur le robot ; l'appui de la piste sur les roues motrices du robot vaut N = ${N} N ; coefficient d'adhérence entre la gomme et la piste f = ${f}`,
    `<g transform="translate(0,-56)">` + tx(40, 80, "le robot pousse →", 'font-size="14"')
    + `<rect x="10" y="140" width="440" height="10" fill="currentColor" fill-opacity=".07"/>` + ln(10, 140, 450, 140, 'stroke-width="2"')
    + boite(40, 94, 130, 34, { rx: 6, op: 0.12 }) + tx(126, 116, "robot", `${MIL} font-size="14"`)
    + `<circle cx="75" cy="124" r="16" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/>` + point(75, 124, 2.5)
    + boite(232, 94, 130, 34, { rx: 6, op: 0.12 }) + tx(282, 116, "adversaire", `${MIL} font-size="14"`)
    + `<circle cx="342" cy="124" r="16" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/>` + point(342, 124, 2.5)
    + fl(230, 111, 172, 111, { red: true, w: 3 }) + tx(201, 102, `${R} N`, `${MIL} ${GRAS} ${RF}`)
    + fl(75, 186, 75, 142, { w: 2.5 }) + tx(86, 172, `N = ${N} N`, GRAS)
    + tx(232, 176, `gomme sur la piste : f = ${f}`, GRAS) + `</g>`);

  const figGlaciere = (phi, th) => {
    const panneau = (x0, deg, txtHaut, txtBas, angTxt, rouge) => {
      const a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), O = [x0, 160], Lg = 220;
      const Q = (s, h) => [O[0] + s * ca - h * sa, O[1] - s * sa - h * ca];
      const E = Q(Lg, 0), M = Q(120, 20);
      let s = tx(x0 - 16, 24, txtHaut, 'font-size="14"');
      s += ln(x0 - 16, 160, x0 + Lg + 14, 160, 'stroke-width="1.5"');
      s += `<line x1="${O[0]}" y1="${O[1]}" x2="${k(E[0])}" y2="${k(E[1])}" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`;
      s += ln(E[0], E[1], E[0], 160, 'stroke-width="1.5"');
      s += `<g transform="rotate(${-deg} ${k(M[0])} ${k(M[1])})"><rect x="${k(M[0] - 30)}" y="${k(M[1] - 18)}" width="60" height="36" rx="4" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="1.5"/></g>`;
      s += tx(M[0], M[1] - 30, "glacière", `${MIL} font-size="14"`);
      s += `<path d="M${O[0] + 62} ${O[1]} A62 62 0 0 0 ${k(O[0] + 62 * ca)} ${k(O[1] - 62 * sa)}" fill="none" stroke="currentColor" stroke-width="1.4"${rouge ? " " + R : ""}/>`;
      s += tx(O[0] + 70, O[1] - 6, angTxt, `${GRAS}${rouge ? " " + RF : ""}`);
      s += tx(x0 - 16, 186, txtBas, `font-size="14" ${PALE}`);
      return s;
    };
    let s = panneau(30, phi, "Essai : on incline la planche", `à ${phi}°, elle commence à glisser`, `${phi}°`, true);
    s += ln(286, 10, 286, 190, 'stroke-width="1" stroke-dasharray="4 4" stroke-opacity=".4"');
    s += panneau(320, th, "Sur le pont du bateau", `le pont penche de ${th}° : glisse-t-elle ?`, `${th}°`, false);
    return svg(560, 196, `À gauche, l'essai : on incline une planche, la glacière commence à glisser quand l'angle atteint ${phi}°. À droite, la même glacière est posée sur le pont du bateau, qui penche de ${th}°`, s, true);
  };

  const figRoueFrein = (N, T, f, route) => svg(440, 196, `Roue arrière d'un scooter qui freine sur une route ${route} : au contact B, le sol appuie avec N = ${N} N vers le haut et doit retenir la roue avec T = ${T} N vers l'arrière ; le scooter avance vers la droite ; route ${route} f = ${f}`,
    `<rect x="20" y="150" width="400" height="10" fill="currentColor" fill-opacity=".07"/>` + ln(20, 150, 420, 150, 'stroke-width="2"')
    + `<circle cx="200" cy="106" r="44" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="200" cy="106" r="32" fill="none" stroke="currentColor" stroke-width="1.2"/>` + point(200, 106, 4)
    + fl(200, 150, 200, 30) + tx(210, 42, `N = ${N} N`, GRAS)
    + fl(200, 150, 112, 150, { red: true, w: 3.5 }) + tx(150, 180, `T = ${T} N`, `${MIL} ${GRAS} ${RF}`)
    + point(200, 150, 4) + tx(208, 172, "B", GRAS)
    + tx(296, 80, "le scooter avance", 'font-size="14"') + fl(296, 94, 380, 94, { w: 2 })
    + tx(236, 186, `route ${route} : f = ${f}`, GRAS));

  // =================================================================== info-programmation
  const codeListe = `<pre class="code fl-code"><span class="fl-n"> 1</span>  niveaux = [12, 15, 9, 14]   <span class="fl-c"># hauteurs d'eau en cm</span>
<span class="fl-n"> 2</span>  <b>for</b> i <b>in</b> range(3):
<span class="fl-n"> 3</span>      print(niveaux[i])</pre>`;

  const codeCuve = `<pre class="code fl-code"><span class="fl-n"> 1</span>  niveau = 120        <span class="fl-c"># eau dans la cuve, en cm</span>
<span class="fl-n"> 2</span>  n = 0
<span class="fl-n"> 3</span>  <b>while</b> niveau &gt; 50:
<span class="fl-n"> 4</span>      niveau = niveau - 30
<span class="fl-n"> 5</span>      n = n + 1
<span class="fl-n"> 6</span>  print(n, niveau)</pre>`;

  const algoPompe = svg(450, 288, "Algorigramme de la pompe : Début ; lire h, la hauteur d'eau (mesure : h = 35 cm) ; test h inférieur à 20 ? ; si oui : pompe prend la valeur arrêt ; si non : pompe prend la valeur marche ; puis Fin",
    `<rect x="97" y="6" width="120" height="30" rx="15" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(157, 26, "Début", `${MIL} ${GRAS}`)
    + fl(157, 36, 157, 52, { w: 1.5, s: 8, hw: 4 })
    + `<polygon points="112,84 124,52 214,52 202,84" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(163, 73, "lire h", MIL)
    + tx(226, 73, "mesure : h = 35 cm", `${GRAS} ${RF}`)
    + fl(157, 84, 157, 100, { w: 1.5, s: 8, hw: 4 })
    + `<polygon points="157,100 229,130 157,160 85,130" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(157, 135, "h &lt; 20 ?", `${MIL} ${GRAS}`)
    + fl(229, 130, 290, 130, { w: 1.5, s: 8, hw: 4 }) + tx(244, 122, "oui", 'font-size="14"')
    + `<rect x="290" y="114" width="146" height="32" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(363, 135, "pompe ← arrêt", MIL)
    + fl(157, 160, 157, 186, { w: 1.5, s: 8, hw: 4 }) + tx(165, 178, "non", 'font-size="14"')
    + `<rect x="84" y="186" width="146" height="32" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(157, 207, "pompe ← marche", MIL)
    + ln(157, 218, 157, 240) + ln(363, 146, 363, 240) + ln(363, 240, 157, 240)
    + fl(157, 240, 157, 252, { w: 1.5, s: 8, hw: 4 })
    + `<rect x="97" y="252" width="120" height="30" rx="15" fill="none" stroke="currentColor" stroke-width="1.5"/>` + tx(157, 272, "Fin", `${MIL} ${GRAS}`));

  // =================================================================== info-codage
  const figOctetDe = (bits) => {
    const poids = [128, 64, 32, 16, 8, 4, 2, 1];
    let s = tx(20, 16, "octet envoyé par le capteur (les petits nombres sont les poids) :", `font-size="14" ${PALE}`);
    for (let i = 0; i < 8; i++) {
      const x = 20 + i * 48 + (i >= 4 ? 12 : 0), on = bits[i] === "1";
      s += tx(x + 21, 40, poids[i], `${MIL} font-size="14"`);
      s += `<rect x="${x}" y="48" width="42" height="40" rx="4" fill="currentColor" fill-opacity="${on ? ".1" : "0"}" stroke="currentColor" stroke-width="1.5"/>`;
      s += tx(x + 21, 74, bits[i], `${MIL} ${GRAS} font-size="16"${on ? " " + RF : ""}`);
    }
    s += tx(20, 116, "hexadécimal : A = 10, B = 11, C = 12, D = 13, E = 14, F = 15", 'font-size="14"');
    return svg(430, 126, `Un octet de 8 bits, de gauche à droite : ${bits.split("").join(" ")}, avec les poids 128, 64, 32, 16, 8, 4, 2, 1 au-dessus des cases ; rappel : en hexadécimal, A = 10, B = 11, C = 12, D = 13, E = 14, F = 15`, s);
  };
  const figOctet = figOctetDe("01001101");

  const figCuveDe = (H, b) => {
    let s = `<path d="M40 40 L40 180 L160 180 L160 40" fill="none" stroke="currentColor" stroke-width="2"/>`;
    s += `<rect x="41" y="100" width="118" height="79" fill="currentColor" fill-opacity=".12"/>` + ln(41, 100, 159, 100, 'stroke-width="1.2"');
    s += boite(78, 12, 44, 18, { rx: 3, op: 0.2 }) + tx(130, 26, "capteur", 'font-size="14"');
    s += ln(100, 30, 100, 98, 'stroke-width="1" stroke-dasharray="4 3"');
    s += ln(178, 40, 178, 180, 'stroke-width="1.5"');
    [0, 1, 2, 3, 4].forEach((i) => {
      const y = 180 - 35 * i;
      s += ln(172, y, 184, y, 'stroke-width="1.5"');
      if (i % 2 === 0) s += tx(190, y + 5, `${H * i / 4} cm`, 'font-size="14"');
    });
    s += tx(262, 50, "résolution : 1 cm", `${GRAS} ${RF}`);
    s += tx(262, 70, "(au centimètre près)", `font-size="14" ${PALE}`);
    s += tx(262, 112, "puissances de 2 :", 'font-size="14"');
    const ps = [b - 2, b - 1, b, b + 1];
    ps.forEach((n, i) => { s += tx(272, 138 + i * 25, pui("2", n, ` = ${2 ** n}`), 'font-size="16"'); });
    return svg(440, 222, `Une cuve d'eau avec un capteur au-dessus ; une règle graduée de 0 cm à ${H} cm ; résolution : 1 cm, au centimètre près ; rappel des puissances de 2 : ${ps.map((n) => `2 puissance ${n} = ${2 ** n}`).join(", ")}`, s);
  };
  const figCuve = figCuveDe(200, 8);

  const figTrameDe = (t1, t2) => {
    const oct = ["A5", t1, t2, "0D"], sens = [["début", ""], ["température", "(en °C)"], ["hauteur d'eau", "(en cm)"], ["fin", ""]];
    let s = tx(14, 20, "trame envoyée par le capteur de la cuve, en hexadécimal :", `font-size="14" ${PALE}`);
    oct.forEach((o, i) => {
      const x = 20 + i * 106, c = x + 45, mis = i === 1 || i === 2;
      s += tx(c, 46, `octet ${i}`, `${MIL} font-size="14"`);
      s += `<rect x="${x}" y="54" width="90" height="40" rx="4" fill="currentColor" fill-opacity="${mis ? ".1" : "0"}" stroke="currentColor" stroke-width="${mis ? 2.2 : 1.5}"${mis ? " " + R : ""}/>`;
      s += tx(c, 80, o, `${MIL} ${GRAS} font-size="16" style="font-family:var(--f-mono,monospace)"`);
      s += tx(c, 116, sens[i][0], `${MIL} font-size="14"`) + (sens[i][1] ? tx(c, 134, sens[i][1], `${MIL} font-size="14"`) : "");
    });
    s += tx(14, 162, "hexadécimal : A = 10, B = 11, C = 12, D = 13, E = 14, F = 15", 'font-size="14"');
    return svg(450, 172, `Trame de 4 octets écrits en hexadécimal : octet 0 = A5 (début), octet 1 = ${t1} (température en °C), octet 2 = ${t2} (hauteur d'eau en cm), octet 3 = 0D (fin) ; rappel : A = 10, B = 11, C = 12, D = 13, E = 14, F = 15`, s);
  };
  const figTrame = figTrameDe("1C", "4B");

  // valeurs qui changent en codage : un quartet « 1101 → 8 + 4 + 1 = 13 → D » (court : « 1101 → 13 → D »)
  const HEX = "0123456789ABCDEF", SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const supN = (n) => String(n).split("").map((c) => SUPS[+c]).join("");
  const hex2 = (n) => HEX[n >> 4] + HEX[n & 15];
  const quartet = (n, court) => {
    const b = n.toString(2).padStart(4, "0"), p = [8, 4, 2, 1].filter((w, i) => b[i] === "1");
    return `${b} → ` + (!court && p.length > 1 ? `${p.join(" + ")} = ${n}` : `${n}`) + (n >= 10 ? ` → ${HEX[n]}` : "");
  };
  // un octet de la trame : calcul et réponses fausses fréquentes (chiffres recollés, ×10 au lieu de ×16, octet recopié)
  const octetLu = (n) => {
    const a = n >> 4, b = n & 15, h = hex2(n);
    const faux = [`${a}${b}`, String(10 * a + b)].filter((x, i, t) => x !== String(n) && x !== h && t.indexOf(x) === i);
    return { h, calc: `${h} = ${a} × 16 + ${b}`, faux: b < 10 && a < 10 ? `${h} lu comme un nombre décimal, ou laissé tel quel` : `${faux.length ? faux.join(", ") + " ou " : ""}${h} laissé tel quel` };
  };

  // =================================================================== la banque
  SIP.FLASH_BANQUE = [
    // ---------------------------------------------------------------- ana-exigences
    {
      id: "ana-exigences-1", notion: "ana-exigences", theme: "Exigences · lire une exigence",
      enonce: "Écris l'exigence 1.2 avec un signe ≤ ou ≥, et l'unité. Le chronomètre donne la durée mesurée à l'essai : l'exigence est-elle respectée ?",
      fig: figPortailReq,
      ia: "Diagramme des exigences d'un portail motorisé : exigence «requirement» Ouverture du portail, Id = \"1.2\", Text = « le portail doit s'ouvrir en 15 s au plus ». À l'essai, le chronomètre mesure une durée d'ouverture de 12 s. Écrire l'exigence 1.2 avec un signe ≤ ou ≥ et l'unité. L'exigence est-elle respectée ?",
      corrige: "« au plus » donne le signe ≤ : <b>t ≤ 15 s</b> (critère : la durée d'ouverture ; niveau : 15 s). Essai : 12 s ≤ 15 s : l'exigence 1.2 est <b>respectée</b>.",
      elements: [
        { t: "Inégalité t ≤ 15 s (« au plus » donne ≤ ; durée d'ouverture au plus 15 s, avec l'unité s)", p: 1, aide: "Il faut le signe ≤ et la valeur 15 s : t ≤ 15 s (ou « durée ≤ 15 s »). Le critère et le niveau n'ont pas à être nommés. Signe < (strict) ou unité oubliée : partiel. Signe ≥ ou > : absent." },
        { t: "12 s ≤ 15 s : l'exigence 1.2 est respectée", p: 1, aide: "« Respectée » avec la comparaison 12 s ≤ 15 s : present. « Respectée » sans comparaison : partiel. « Non respectée » : absent, sauf si c'est cohérent avec une inégalité fausse écrite juste avant (erreur reportée)." }
      ]
    },
    {
      id: "ana-exigences-2", notion: "ana-exigences", theme: "Exigences · satisfy et verify",
      enonce: "Diagramme des exigences d'une station de pompage. Quel élément <b>satisfait</b> l'exigence 1.1 ? Quel élément la <b>vérifie</b> ?",
      fig: figPompeReq,
      ia: "Diagramme des exigences d'une station de pompage. Exigence «requirement» Débit, Id = \"1.1\", Text = « au moins 2,0 m³/h ». Trois éléments sont reliés à l'exigence 1.1 par des flèches en pointillés : le bloc «block» Pompe solaire 750 W (lien «satisfy») ; l'exigence «requirement» Puissance solaire, Id = \"1.1.1\" (lien «deriveReqt») ; le cas de test «testCase» Mesure au compteur d'eau (lien «verify»). Quel élément satisfait l'exigence 1.1 ? Quel élément la vérifie ?",
      corrige: "Le lien «satisfy» part toujours d'un bloc, la solution : c'est le bloc <b>Pompe solaire</b> qui satisfait 1.1. Le lien «verify» part toujours d'un cas de test, l'essai : c'est la <b>Mesure au compteur d'eau</b> qui vérifie 1.1. (Puissance solaire est une exigence déduite de 1.1, lien «deriveReqt».)",
      elements: [
        { t: "Satisfait 1.1 : le bloc Pompe solaire (lien «satisfy»)", p: 1, aide: "« Pompe solaire », « la pompe », « le bloc Pompe solaire 750 W » : present. Le nom du lien «satisfy» n'est pas exigé. « Puissance solaire » (exigence 1.1.1) ou « Mesure au compteur d'eau » : absent." },
        { t: "Vérifie 1.1 : le cas de test Mesure au compteur d'eau (lien «verify»)", p: 1, aide: "« Mesure au compteur d'eau », « le compteur d'eau », « le cas de test » : present. Le nom du lien «verify» n'est pas exigé. « Pompe solaire » ou « Puissance solaire » : absent." }
      ]
    },
    {
      id: "ana-exigences-3", notion: "ana-exigences", theme: "Exigences · flexibilité",
      enonce: "Calcule l'écart relatif entre la vitesse mesurée et le niveau demandé. L'exigence est-elle respectée, avec sa flexibilité ?",
      fig: figVitesse,
      ia: "Cahier des charges du robot sumo : critère = vitesse du robot ; niveau = 0,50 m/s ; flexibilité = ± 10 %. À l'essai sur la piste, le robot roule à v = 0,58 m/s. Calculer l'écart relatif entre la vitesse mesurée et le niveau demandé. L'exigence est-elle respectée, avec sa flexibilité ?",
      corrige: `Écart = ${fr("|0,58 − 0,50|", "0,50")} × 100 = ${fr("0,08", "0,50")} × 100 = <b>16,0 %</b> (la référence est le niveau, 0,50 m/s). 16,0 % &gt; 10 % : l'exigence <b>n'est pas respectée</b>. Autre façon : avec ± 10 %, il faut 0,45 m/s ≤ v ≤ 0,55 m/s, et 0,58 m/s est au-dessus.`,
      elements: [
        { t: "Écart relatif = 16,0 % (|0,58 − 0,50| sur 0,50, fois 100 ; la valeur de référence est le niveau 0,50 m/s)", p: 1, aide: "16 % (ou 16,0 %) avec le calcul |0,58 − 0,50| sur 0,50 : present. 16 % sans calcul : partiel. −16 % : partiel (un écart relatif s'écrit positif). 0,08 m/s sans pourcentage : partiel. 13,8 % (calculé par rapport à 0,58) : absent." },
        { t: "16,0 % > 10 % : l'exigence n'est pas respectée (0,58 m/s est en dehors de l'intervalle 0,45 à 0,55 m/s)", p: 1, aide: "« Non respectée » avec la comparaison 16 % > 10 % (ou 0,58 m/s en dehors de 0,45 à 0,55 m/s) : present. « Non respectée » sans comparaison : partiel. « Respectée » : absent, sauf si c'est cohérent avec un écart faux écrit juste avant (erreur reportée)." }
      ]
    },
    // ---------------------------------------------------------------- ana-structure
    {
      id: "ana-structure-1", notion: "ana-structure", theme: "Structure · chaîne de puissance",
      enonce: "Voici la chaîne de puissance d'un portail motorisé. Quelle fonction réalise le moteur ? Et le réducteur ?",
      fig: chaineP,
      ia: "Chaîne de puissance d'un portail motorisé, de gauche à droite : batterie 24 V (fonction alimenter) → variateur (fonction distribuer) → moteur électrique (fonction à trouver) → réducteur (fonction à trouver) → bras du portail (fonction agir). Quelle fonction réalise le moteur ? Et le réducteur ?",
      corrige: "Le moteur <b>convertit</b> : l'énergie électrique devient de l'énergie mécanique (rotation). Le réducteur <b>transmet</b> : l'énergie reste mécanique, il change seulement la vitesse et le couple.",
      elements: [
        { t: "Moteur : convertir (énergie électrique → énergie mécanique)", p: 1, aide: "Le verbe convertir suffit (« convertir », « convertit », « transforme l'énergie électrique en énergie mécanique ») : present, sans exiger les formes d'énergie. « Démarrer », « faire tourner », « actionner », « alimenter », « distribuer », « agir » : absent." },
        { t: "Réducteur : transmettre (l'énergie reste mécanique ; il adapte la vitesse et le couple)", p: 1, aide: "Le verbe transmettre suffit (« transmettre », « transmet l'énergie mécanique ») : present, sans exiger la vitesse ni le couple. Sans le verbe transmettre, « adapte la vitesse et le couple » ou « réduit la vitesse » : partiel. « Réduire » seul, « freiner », « convertir », « distribuer » : absent." }
      ]
    },
    {
      id: "ana-structure-2", notion: "ana-structure", theme: "Structure · chaîne d'information",
      enonce: "Voici la chaîne d'information du robot sumo. Quelle fonction réalise le capteur à ultrasons ? Et le module Bluetooth ?",
      fig: chaineI,
      ia: "Chaîne d'information du robot sumo, de gauche à droite : capteur à ultrasons (fonction à trouver) → carte microcontrôleur (fonction traiter) → module Bluetooth (fonction à trouver). Quelle fonction réalise le capteur à ultrasons ? Et le module Bluetooth ?",
      corrige: "Le capteur à ultrasons <b>acquiert</b> l'information (il mesure la distance de l'adversaire). Le module Bluetooth <b>communique</b> (il envoie l'information au téléphone).",
      elements: [
        { t: "Capteur à ultrasons : acquérir (il mesure une grandeur, la distance)", p: 1, aide: "Le verbe acquérir suffit (« acquérir », « acquiert », « capter », « mesurer la distance », « détecter l'adversaire ») : present. « Traiter », « communiquer », « convertir », « transmettre » : absent." },
        { t: "Module Bluetooth : communiquer (il envoie l'information vers l'extérieur, le téléphone)", p: 1, aide: "Le verbe communiquer suffit (« communiquer », « communique », « envoyer l'information au téléphone ») : present. « Transmettre l'information » ou « envoyer les données » : present. « Transmettre » seul : partiel (c'est un verbe de la chaîne de puissance). « Traiter », « acquérir » : absent." }
      ]
    },
    {
      id: "ana-structure-3", notion: "ana-structure", theme: "Structure · blocs internes (ibd)",
      enonce: "Diagramme de blocs internes d'une éolienne. Quelle énergie passe par le connecteur 1 ? Et par le connecteur 2 ? Pour chacun, donne les deux grandeurs avec leurs unités.",
      fig: ibdEolienne,
      ia: "Diagramme de blocs internes (ibd) d'une éolienne : quatre blocs reliés par des connecteurs, dans l'ordre Hélice → Multiplicateur → Génératrice → Batterie. Le connecteur 1 relie le multiplicateur à la génératrice ; le connecteur 2 relie la génératrice à la batterie. Quelle énergie passe par le connecteur 1 ? Et par le connecteur 2 ? Pour chacun, donner les deux grandeurs (effort et flux) avec leurs unités.",
      corrige: "Connecteur 1 (multiplicateur → génératrice) : énergie <b>mécanique de rotation</b>, couple <b>C en N·m</b> et vitesse angulaire <b>ω en rad/s</b>. Connecteur 2 (génératrice → batterie) : énergie <b>électrique</b>, tension <b>U en V</b> et courant <b>I en A</b>. La génératrice convertit l'énergie mécanique en énergie électrique.",
      elements: [
        { t: "Connecteur 1 : énergie mécanique de rotation, couple C (N·m) et vitesse angulaire ω (rad/s)", p: 1, aide: "Il faut l'énergie mécanique (de rotation), le couple en N·m et la vitesse angulaire en rad/s (tr/min accepté). Énergie juste avec une seule des deux grandeurs, ou sans les unités : partiel. Énergie électrique ou grandeurs électriques : absent." },
        { t: "Connecteur 2 : énergie électrique, tension U (V) et courant I (A)", p: 1, aide: "Il faut l'énergie électrique, la tension en V et le courant (l'intensité) en A. Énergie juste avec une seule des deux grandeurs, ou sans les unités : partiel. Énergie mécanique : absent." }
      ]
    },
    // ---------------------------------------------------------------- meca-actions
    {
      id: "meca-actions-1", notion: "meca-actions", theme: "Actions · le poids",
      enonce: "Le robot sumo est posé sur une balance. Calcule son poids P. En quel point s'applique-t-il, et dans quel sens ?",
      fig: figBalance,
      ia: "Le robot sumo est posé sur une balance qui affiche 0,850 kg. Son centre de gravité est G. On prend g = 9,81 N/kg. Calculer le poids P du robot. En quel point s'applique-t-il, et dans quel sens ?",
      corrige: "P = m × g = 0,850 × 9,81, soit <b>P = 8,34 N</b> (une masse en kg, un poids en N). Il s'applique au <b>centre de gravité G</b>, <b>vertical, vers le bas</b>.",
      elements: [
        { t: "P = 8,34 N (0,850 × 9,81 ; un poids en newtons)", p: 1, aide: "8,34 N (ou 8,3 N) avec le calcul 0,850 × 9,81 : present. Résultat juste sans calcul : partiel. Sans unité, ou en kg : partiel. 0,850 N ou 8 340 N : absent." },
        { t: "Appliqué au centre de gravité G, vertical, vers le bas", p: 1, aide: "Il faut le point G (centre de gravité) et le sens vers le bas. « Vers le bas » sans le point G, ou G sans le sens : partiel. Vers le haut, ou un autre point (contact au sol, balance) : absent." }
      ]
    },
    {
      id: "meca-actions-2", notion: "meca-actions", theme: "Actions · moment d'une force",
      enonce: "Vue de dessus : le vent pousse le portail en A. Calcule le moment de F par rapport à la charnière O, avec son signe.",
      fig: figPortailMoment,
      ia: "Portail vu de dessus, charnière en O. Le vent pousse le portail au point A, à 1,50 m de O, avec une force F = 120 N perpendiculaire au portail ; cette force fait tourner le portail autour de O dans le sens des aiguilles d'une montre. Convention : moment positif dans le sens trigonométrique. Calculer le moment de F par rapport à O, avec son signe.",
      corrige: "F est perpendiculaire au portail : le bras de levier est OA = 1,50 m. |M| = 120 × 1,50 = 180 N·m. F fait tourner le portail dans le sens des aiguilles d'une montre : <b>M<sub>O</sub>(F) = −180 N·m</b>.",
      elements: [
        { t: "Valeur du moment : 180 N·m (120 × 1,50, bras de levier 1,50 m)", p: 1, aide: "180 N·m avec le calcul 120 × 1,50 : present ; −180 N·m compte aussi pour la valeur. 180 N·m sans calcul : partiel. 180 sans unité, ou en N, ou en N/m : partiel. Une autre valeur : absent." },
        { t: "Signe négatif : MO(F) = −180 N·m (rotation dans le sens des aiguilles d'une montre)", p: 1, aide: "Le signe moins (−180 N·m), justifié par le sens horaire (sens des aiguilles d'une montre) : present. Signe − sans justification : partiel. +180 N·m, ou pas de signe : absent. Valeur fausse mais signe − juste et justifié : present (erreur reportée)." }
      ]
    },
    {
      id: "meca-actions-3", notion: "meca-actions", theme: "Actions · bras de levier",
      enonce: "On pousse la manivelle du treuil en B. Quel est le bras de levier de F par rapport à O ? Calcule le moment de F en O, avec son signe.",
      fig: figManivelle,
      ia: "Manivelle d'un treuil d'axe O. Le bras OB mesure 0,25 m ; la poignée B est en haut à gauche de O. En B, on pousse verticalement vers le bas avec F = 60 N. La droite d'action de F (verticale) passe à 0,20 m de O (distance horizontale entre O et la droite d'action). Convention : moment positif dans le sens trigonométrique. Quel est le bras de levier de F par rapport à O ? Calculer le moment de F en O, avec son signe.",
      corrige: "Le bras de levier est la distance de O à la droite d'action de F, à angle droit : <b>d = 0,20 m</b> (pas OB = 0,25 m). F pousse vers le bas à gauche de O : elle fait tourner dans le sens trigonométrique. <b>M<sub>O</sub>(F) = +60 × 0,20 = +12,0 N·m</b>.",
      elements: [
        { t: "Bras de levier d = 0,20 m (distance de O à la droite d'action de F, à angle droit ; pas OB = 0,25 m)", p: 1, aide: "0,20 m : present, sans justification exigée. 0,20 sans unité : partiel. OB = 0,25 m ou une autre distance : absent." },
        { t: "MO(F) = +12,0 N·m (60 × 0,20, positif : sens trigonométrique)", p: 1, aide: "+12 N·m (ou 12 N·m avec « positif » ou « sens trigonométrique ») avec le calcul 60 × 0,20 : present. Valeur juste sans calcul, sans signe, ou avec le signe − : partiel. 15 N·m (calculé avec OB = 0,25 m) : partiel si c'est cohérent avec le bras de levier écrit juste avant (erreur reportée), sinon absent." }
      ]
    },
    // ---------------------------------------------------------------- meca-statique
    {
      id: "meca-statique-1", notion: "meca-statique", theme: "Statique · solide soumis à 2 forces",
      enonce: "Le vérin du portail (poids négligé) est en équilibre. Il ne subit que deux forces : en A et en B. La force en B est en rouge. Donne la direction, le sens et la valeur de la force en A.",
      fig: figVerin,
      ia: "Le vérin d'un portail, de poids négligé, est articulé en A sur le pilier et en B sur le portail. Il est en équilibre et ne subit que deux forces, en A et en B. La force en B vaut 300 N ; elle est dirigée le long du vérin, de B vers A. Donner la direction, le sens et la valeur (norme) de la force en A.",
      corrige: "Un solide en équilibre soumis à deux forces : elles sont <b>sur la même droite</b>, de <b>sens opposés</b> et de <b>même valeur</b>. La force en A est portée par la droite <b>(AB)</b>, l'axe du vérin, dirigée <b>de A vers B</b>, et vaut <b>300 N</b>.",
      elements: [
        { t: "Direction : la droite (AB), l'axe du vérin ; sens : de A vers B (opposé à la force en B)", p: 1, aide: "Il faut la direction ET le sens. Direction juste : la droite (AB), l'axe du vérin, le long du vérin. Sens juste : de A vers B, vers B, vers le portail, opposé à la force en B. Les deux justes : present ; une seule des deux : partiel ; aucune : absent. « À gauche », « horizontale » ou « diagonale » ne sont pas une direction (il faut la droite (AB) ou l'axe du vérin). « De B vers A », « vers A », « vers le pilier » : sens faux." },
        { t: "Valeur : 300 N (même valeur que la force en B)", p: 1, aide: "300 N : present, sans calcul exigé (même valeur que la force en B). 300 sans unité : partiel. Une autre valeur : absent." }
      ]
    },
    {
      id: "meca-statique-2", notion: "meca-statique", theme: "Statique · somme des moments",
      enonce: "Un pêcheur se tient sur une passerelle posée sur deux appuis A et B. Écris les moments en A pour trouver N<sub>B</sub>, puis la somme des forces pour trouver N<sub>A</sub>.",
      fig: figPasserelle,
      ia: "Une passerelle (poids négligé) est posée sur deux appuis A et B, distants de 3,00 m. Un pêcheur appuie dessus avec P = 600 N, vertical vers le bas, à 1,00 m de A. Les appuis exercent N_A en A et N_B en B, verticaux vers le haut. La passerelle est en équilibre. Écrire les moments en A pour trouver N_B, puis la somme des forces pour trouver N_A.",
      corrige: `Moments en A (sens trigonométrique positif) : 3,00 × N<sub>B</sub> − 1,00 × 600 = 0, donc N<sub>B</sub> = ${fr("1,00 × 600", "3,00")} = <b>200 N</b>. Somme des forces : N<sub>A</sub> + N<sub>B</sub> − 600 = 0, donc N<sub>A</sub> = 600 − 200 = <b>400 N</b> (l'appui le plus proche du pêcheur porte le plus).`,
      elements: [
        { t: "NB = 200 N (moments en A : 3,00 × NB − 1,00 × 600 = 0)", p: 1, aide: "200 N avec l'équation des moments en A (3,00 × NB = 1,00 × 600, ou équivalent) : present. 200 N sans équation : partiel. Sans unité : partiel. 400 N ou 600 N : absent." },
        { t: "NA = 400 N (somme des forces : NA + NB = 600 N)", p: 1, aide: "400 N avec la somme des forces (NA + NB = 600 N, ou NA = 600 − NB) : present. 400 N sans calcul : partiel. NB faux mais NA = 600 − NB bien calculé avec lui : present (erreur reportée)." }
      ]
    },
    {
      id: "meca-statique-3", notion: "meca-statique", theme: "Statique · 3 forces sur une pente",
      enonce: "Le chariot et sa pirogue remontent la cale à vitesse constante, sans frottement. Calcule l'effort T du câble, puis l'appui N de la cale. Rappel : le poids se partage en P·sin α le long de la pente et P·cos α perpendiculaire à la pente.",
      fig: figCale,
      ia: "Un chariot et sa pirogue (poids P = 2 500 N) remontent une cale en pente d'angle α = 10° à vitesse constante, sans frottement. Trois forces : le poids P, l'effort T du câble (parallèle à la pente, vers le haut) et l'appui N de la cale (perpendiculaire à la pente). Rappel : le poids se partage en P·sin α le long de la pente et P·cos α perpendiculaire à la pente. Calculer T, puis N.",
      corrige: "Vitesse constante : on applique le PFS. Le long de la pente : T − P·sin α = 0, donc T = 2 500 × sin 10° = <b>434 N</b>. Perpendiculaire à la pente : N − P·cos α = 0, donc N = 2 500 × cos 10° = 2 462, soit <b>N = 2 460 N</b>.",
      elements: [
        { t: "T = 434 N (T = P·sin α = 2 500 × sin 10°)", p: 1, aide: "434 N (ou 434,1 N) avec le calcul 2 500 × sin 10° : present. Résultat juste sans calcul : partiel. 2 462 N (calculé avec cos) : absent. −1 360 N (calculatrice en radians) : absent." },
        { t: "N = 2 460 N (N = P·cos α = 2 500 × cos 10° = 2 462 N)", p: 1, aide: "2 460 N (ou 2 462 N) avec le calcul 2 500 × cos 10° : present. Résultat juste sans calcul : partiel. 434 N (calculé avec sin) : absent." }
      ]
    },
    // ---------------------------------------------------------------- meca-frottement
    {
      id: "meca-frottement-1", notion: "meca-frottement", theme: "Frottement · force maximale",
      enonce: "N est l'appui de la piste sur les roues motrices du robot. Calcule la poussée maximale avant que les roues patinent. Le robot peut-il pousser l'adversaire, qui résiste avec 6,0 N ?",
      fig: figSumoPousse("8,00", "0,70", "6,0"),
      ia: "Robot sumo qui pousse un adversaire. L'appui de la piste sur les roues motrices du robot vaut N = 8,00 N. Coefficient d'adhérence entre la gomme des roues et la piste : f = 0,70. L'adversaire résiste avec une force de 6,0 N. Calculer la poussée maximale du robot avant que ses roues patinent. Le robot peut-il pousser l'adversaire ?",
      corrige: "Loi de Coulomb : la poussée maximale vaut F<sub>max</sub> = f × N = 0,70 × 8,00 = <b>5,60 N</b>. 6,0 N &gt; 5,60 N : les roues <b>patinent</b>, le robot <b>ne peut pas</b> pousser l'adversaire.",
      elements: [
        { t: "Poussée maximale Fmax = f × N = 0,70 × 8,00 = 5,60 N", p: 1, aide: "5,60 N (ou 5,6 N) avec le calcul f × N : present. Résultat juste sans calcul : partiel. Sans unité : partiel. f + N, N sur f ou f sur N : absent." },
        { t: "6,0 N > 5,60 N : les roues patinent (glissent), le robot ne peut pas pousser l'adversaire", p: 1, aide: "La conclusion juste avec la comparaison de 6,0 N à Fmax : present. Conclusion juste sans comparaison : partiel. Conclusion cohérente avec un Fmax faux écrit juste avant : present (erreur reportée). Conclusion contraire : absent." }
      ],
      variante: (r) => {
        const N = choix(r, [6, 7, 8, 9, 10, 12]), f = choix(r, [0.5, 0.6, 0.7, 0.8, 0.9]), Fmax = f * N, pousse = r() < 0.5;
        const R = Math.round(Fmax * (pousse ? 0.65 + 0.2 * r() : 1.15 + 0.2 * r()) * 10) / 10;   // nettement en dessous ou au-dessus
        const sN = cs3(N), sf = dec(f, 2), sR = dec(R, 1), sF = cs3(Fmax);
        return {
          enonce: `N est l'appui de la piste sur les roues motrices du robot. Calcule la poussée maximale avant que les roues patinent. Le robot peut-il pousser l'adversaire, qui résiste avec ${sR} N ?`,
          fig: figSumoPousse(sN, sf, sR),
          ia: `Robot sumo qui pousse un adversaire. L'appui de la piste sur les roues motrices du robot vaut N = ${sN} N. Coefficient d'adhérence entre la gomme des roues et la piste : f = ${sf}. L'adversaire résiste avec une force de ${sR} N. Calculer la poussée maximale du robot avant que ses roues patinent. Le robot peut-il pousser l'adversaire ?`,
          corrige: `Loi de Coulomb : la poussée maximale vaut F<sub>max</sub> = f × N = ${sf} × ${sN} = <b>${sF} N</b>. `
            + (pousse ? `${sR} N &lt; ${sF} N : les roues <b>ne patinent pas</b>, le robot <b>peut</b> pousser l'adversaire.` : `${sR} N &gt; ${sF} N : les roues <b>patinent</b>, le robot <b>ne peut pas</b> pousser l'adversaire.`),
          elements: [
            { t: `Poussée maximale Fmax = f × N = ${sf} × ${sN} = ${sF} N`, p: 1, aide: `${sF} N avec le calcul f × N : present. Résultat juste sans calcul : partiel. Sans unité : partiel. f + N, N sur f ou f sur N : absent.` },
            { t: pousse ? `${sR} N < ${sF} N : les roues ne patinent pas, le robot peut pousser l'adversaire` : `${sR} N > ${sF} N : les roues patinent (glissent), le robot ne peut pas pousser l'adversaire`, p: 1, aide: `La conclusion juste avec la comparaison de ${sR} N à Fmax : present. Conclusion juste sans comparaison : partiel. Conclusion cohérente avec un Fmax faux écrit juste avant : present (erreur reportée). Conclusion contraire : absent.` }
          ]
        };
      }
    },
    {
      id: "meca-frottement-2", notion: "meca-frottement", theme: "Frottement · angle et tan φ",
      enonce: "Sur la planche, la glacière commence à glisser quand l'angle atteint 22°. Calcule le coefficient d'adhérence f. Sur le pont du bateau, qui penche de 15°, la glacière glisse-t-elle ?",
      fig: figGlaciere(22, 15),
      ia: "Essai : on incline une planche ; la glacière posée dessus commence à glisser quand l'angle atteint 22°. Ensuite, la même glacière est posée sur le pont d'un bateau qui penche de 15°. Calculer le coefficient d'adhérence f. La glacière glisse-t-elle sur le pont incliné de 15° ?",
      corrige: "À l'angle où ça commence à glisser, f = tan φ : f = tan 22° = <b>0,404</b>. Sur le pont : 15° &lt; 22° (ou tan 15° = 0,268 &lt; 0,404) : la glacière <b>ne glisse pas</b>.",
      elements: [
        { t: "f = tan 22° = 0,404", p: 1, aide: "0,404 (ou 0,40) avec le calcul tan 22° : present. Valeur juste sans calcul : partiel. sin 22° ou cos 22° : absent. Calculatrice en radians : absent." },
        { t: "15° < 22° (ou tan 15° = 0,268 < 0,404) : la glacière ne glisse pas", p: 1, aide: "La conclusion juste avec une comparaison (des angles 15° et 22°, ou des tangentes) : present. Conclusion juste sans comparaison : partiel. Conclusion contraire : absent." }
      ],
      variante: (r) => {
        const phi = entre(r, 16, 30);
        let th = entre(r, 8, 30); while (Math.abs(th - phi) < 3) th = entre(r, 8, 30);
        const glisse = th > phi, sf = cs3(Math.tan(phi * Math.PI / 180)), st = cs3(Math.tan(th * Math.PI / 180));
        return {
          enonce: `Sur la planche, la glacière commence à glisser quand l'angle atteint ${phi}°. Calcule le coefficient d'adhérence f. Sur le pont du bateau, qui penche de ${th}°, la glacière glisse-t-elle ?`,
          fig: figGlaciere(phi, th),
          ia: `Essai : on incline une planche ; la glacière posée dessus commence à glisser quand l'angle atteint ${phi}°. Ensuite, la même glacière est posée sur le pont d'un bateau qui penche de ${th}°. Calculer le coefficient d'adhérence f. La glacière glisse-t-elle sur le pont incliné de ${th}° ?`,
          corrige: `À l'angle où ça commence à glisser, f = tan φ : f = tan ${phi}° = <b>${sf}</b>. Sur le pont : `
            + (glisse ? `${th}° &gt; ${phi}° (ou tan ${th}° = ${st} &gt; ${sf}) : la glacière <b>glisse</b>.` : `${th}° &lt; ${phi}° (ou tan ${th}° = ${st} &lt; ${sf}) : la glacière <b>ne glisse pas</b>.`),
          elements: [
            { t: `f = tan ${phi}° = ${sf}`, p: 1, aide: `${sf} avec le calcul tan ${phi}° : present. Valeur juste sans calcul : partiel. sin ${phi}° ou cos ${phi}° : absent. Calculatrice en radians : absent.` },
            { t: glisse ? `${th}° > ${phi}° (ou tan ${th}° = ${st} > ${sf}) : la glacière glisse` : `${th}° < ${phi}° (ou tan ${th}° = ${st} < ${sf}) : la glacière ne glisse pas`, p: 1, aide: `La conclusion juste avec une comparaison (des angles ${th}° et ${phi}°, ou des tangentes) : present. Conclusion juste sans comparaison : partiel. Conclusion contraire : absent.` }
          ]
        };
      }
    },
    {
      id: "meca-frottement-3", notion: "meca-frottement", theme: "Frottement · glisse ou pas ?",
      enonce: `Le scooter freine sur une route mouillée. Pour s'arrêter, le sol doit retenir la roue avec T = 600 N. Calcule ${fr("T", "N")}, puis dis si la roue glisse.`,
      fig: figRoueFrein("1 000", "600", "0,50", "mouillée"),
      ia: "La roue arrière d'un scooter freine sur une route mouillée. Au contact B, le sol appuie avec N = 1 000 N et doit retenir la roue avec T = 600 N. Coefficient d'adhérence sur route mouillée : f = 0,50. Calculer T sur N, puis dire si la roue glisse.",
      corrige: `${fr("T", "N")} = ${fr("600", "1 000")} = <b>0,600</b>. 0,600 &gt; f = 0,50 : l'action du sol sort du cône d'adhérence, <b>la roue glisse</b> (elle se bloque et dérape).`,
      elements: [
        { t: "T sur N = 600 sur 1 000 = 0,600", p: 1, aide: "0,600 (ou 0,6) avec le calcul 600 sur 1 000 : present. Valeur juste sans calcul : partiel. N sur T (1,67) : absent." },
        { t: "0,600 > f = 0,50 : la roue glisse (l'équilibre est impossible)", p: 1, aide: "La conclusion juste avec la comparaison de T sur N à f = 0,50 : present. Conclusion juste sans comparaison : partiel. Conclusion cohérente avec un T sur N faux écrit juste avant : present (erreur reportée). Conclusion contraire : absent." }
      ],
      variante: (r) => {
        const N = choix(r, [800, 900, 1000, 1100, 1200]), seche = r() < 0.4, f = seche ? choix(r, [0.7, 0.8]) : choix(r, [0.4, 0.5, 0.6]);
        // T à 10 N près, nettement au-dessus ou au-dessous de f × N (et T sur N reste plus petit que 1)
        const glisse = r() < 0.5, T = Math.round((N * f * (glisse ? (seche ? 1.1 + 0.08 * r() : 1.15 + 0.2 * r()) : 0.65 + 0.2 * r())) / 10) * 10;
        const route = seche ? "sèche" : "mouillée", sN = mil(N), sT = mil(T), sf = dec(f, 2), sq = cs3(T / N);
        return {
          enonce: `Le scooter freine sur une route ${route}. Pour s'arrêter, le sol doit retenir la roue avec T = ${sT} N. Calcule ${fr("T", "N")}, puis dis si la roue glisse.`,
          fig: figRoueFrein(sN, sT, sf, route),
          ia: `La roue arrière d'un scooter freine sur une route ${route}. Au contact B, le sol appuie avec N = ${sN} N et doit retenir la roue avec T = ${sT} N. Coefficient d'adhérence sur route ${route} : f = ${sf}. Calculer T sur N, puis dire si la roue glisse.`,
          corrige: `${fr("T", "N")} = ${fr(sT, sN)} = <b>${sq}</b>. `
            + (glisse ? `${sq} &gt; f = ${sf} : l'action du sol sort du cône d'adhérence, <b>la roue glisse</b> (elle se bloque et dérape).` : `${sq} &lt; f = ${sf} : l'action du sol reste dans le cône d'adhérence, <b>la roue ne glisse pas</b> (le scooter freine sans déraper).`),
          elements: [
            { t: `T sur N = ${sT} sur ${sN} = ${sq}`, p: 1, aide: `${sq} avec le calcul ${sT} sur ${sN} : present. Valeur juste sans calcul : partiel. N sur T : absent.` },
            { t: glisse ? `${sq} > f = ${sf} : la roue glisse (l'équilibre est impossible)` : `${sq} < f = ${sf} : la roue ne glisse pas (l'action du sol reste dans le cône d'adhérence)`, p: 1, aide: `La conclusion juste avec la comparaison de T sur N à f = ${sf} : present. Conclusion juste sans comparaison : partiel. Conclusion cohérente avec un T sur N faux écrit juste avant : present (erreur reportée). Conclusion contraire : absent.` }
          ]
        };
      }
    },
    // ---------------------------------------------------------------- info-programmation
    {
      id: "info-programmation-1", notion: "info-programmation", theme: "Python · liste et range",
      enonce: "Combien de tours fait la boucle ? Quelles valeurs le programme affiche-t-il ?",
      fig: codeListe,
      ia: "Programme Python :\nniveaux = [12, 15, 9, 14]   # hauteurs d'eau en cm\nfor i in range(3):\n    print(niveaux[i])\nCombien de tours fait la boucle ? Quelles valeurs le programme affiche-t-il ?",
      corrige: "<code>range(3)</code> donne i = 0, 1, 2 : <b>3 tours</b>. Le premier élément d'une liste a l'indice 0 : le programme affiche <b>12, 15 et 9</b>. La valeur 14 (indice 3) n'est pas affichée.",
      elements: [
        { t: "La boucle fait 3 tours (i = 0, 1, 2)", p: 1, aide: "3 tours : present, sans justification exigée. 2 ou 4 tours : absent." },
        { t: "Affiche 12, 15 et 9 (niveaux[0], niveaux[1], niveaux[2] ; 14 n'est pas affiché)", p: 1, aide: "Les trois valeurs 12, 15 et 9 : present (l'ordre n'est pas exigé). Seulement deux d'entre elles, ou 14 affiché en plus : partiel. 15, 9, 14 ou une autre liste : absent." }
      ]
    },
    {
      id: "info-programmation-2", notion: "info-programmation", theme: "Python · boucle while",
      enonce: "Fais tourner le programme à la main. Que valent <code>n</code> et <code>niveau</code> à la fin ?",
      fig: codeCuve,
      ia: "Programme Python :\nniveau = 120        # eau dans la cuve, en cm\nn = 0\nwhile niveau > 50:\n    niveau = niveau - 30\n    n = n + 1\nprint(n, niveau)\nFaire tourner le programme à la main. Que valent n et niveau à la fin ?",
      corrige: "Le test est fait avant chaque tour : 120 &gt; 50 → 90 ; 90 &gt; 50 → 60 ; 60 &gt; 50 → 30 ; 30 &gt; 50 est faux, on sort. <b>n = 3</b> et <b>niveau = 30</b> (et pas 50) : le programme affiche <code>3 30</code>.",
      elements: [
        { t: "n = 3 (3 tours : 120 → 90 → 60 → 30)", p: 1, aide: "n = 3 : present, sans justification exigée. 2 ou 4 : absent." },
        { t: "niveau = 30 à la fin (30 > 50 est faux, on sort ; pas 50)", p: 1, aide: "niveau = 30 : present, sans justification exigée. 50, 60 ou 0 : absent." }
      ]
    },
    {
      id: "info-programmation-3", notion: "info-programmation", theme: "Algorigramme · le test",
      enonce: "La pompe suit cet algorigramme. La mesure donne h = 35 cm : que devient <code>pompe</code> ? Écris la ligne Python qui traduit le losange.",
      fig: algoPompe,
      ia: "Algorigramme de la pompe d'une cuve : Début → lire h (hauteur d'eau, en cm) → test « h < 20 ? » → si oui : pompe ← arrêt ; si non : pompe ← marche → Fin. La mesure donne h = 35 cm. Que devient pompe ? Écrire la ligne Python qui traduit le losange.",
      corrige: "35 &lt; 20 est faux : on suit la branche « non », <b>pompe = marche</b>. Le losange devient <b><code>if h &lt; 20:</code></b> (la branche « non » devient le <code>else:</code>).",
      elements: [
        { t: "pompe prend la valeur « marche » (35 < 20 est faux : branche non)", p: 1, aide: "« marche » (la pompe marche, démarre ou est en marche) : present, sans justification exigée. « arrêt » : absent." },
        { t: "Ligne Python : if h < 20:", p: 1, aide: "if h < 20: (les espaces ne comptent pas) : present. Sans les deux-points : partiel. Test inversé (if h >= 20:, if h > 20:) ou while à la place de if : partiel. = ou == à la place de < : absent." }
      ]
    },
    // ---------------------------------------------------------------- info-codage
    {
      id: "info-codage-1", notion: "info-codage", theme: "Codage · binaire et hexadécimal",
      enonce: "Le capteur envoie cet octet. Convertis-le en décimal, puis en hexadécimal.",
      fig: figOctet,
      ia: "Un capteur envoie l'octet (0100 1101) en binaire. Les poids des bits, de gauche à droite : 128, 64, 32, 16, 8, 4, 2, 1. Rappel : en hexadécimal, A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Convertir cet octet en décimal, puis en hexadécimal.",
      corrige: "Bits à 1 : poids 64, 8, 4 et 1. 64 + 8 + 4 + 1 = <b>77</b>. En hexadécimal, on coupe en deux paquets de 4 bits : 0100 → 4 ; 1101 → 8 + 4 + 1 = 13 → D. L'octet vaut <b>4D</b>.",
      elements: [
        { t: "(0100 1101) en binaire = 77 en décimal (64 + 8 + 4 + 1)", p: 1, aide: "77 avec le calcul des poids (64 + 8 + 4 + 1) : present. 77 sans calcul : partiel. Une autre valeur : absent." },
        { t: "En hexadécimal : 4D (0100 → 4 ; 1101 → 13 → D)", p: 1, aide: "4D (ou 0x4D, 4Dh) : present, sans justification exigée. D4 ou 413 : absent." }
      ],
      variante: (r) => {
        // deux quartets non nuls et différents, dont au moins un s'écrit avec une lettre
        let h = 4, l = 13;
        for (let i = 0; i < 60; i++) { h = entre(r, 1, 15); l = entre(r, 1, 15); if (h !== l && (h >= 10 || l >= 10)) break; }
        const v = 16 * h + l, bits = v.toString(2).padStart(8, "0"), oct = `${bits.slice(0, 4)} ${bits.slice(4)}`;
        const poids = [128, 64, 32, 16, 8, 4, 2, 1].filter((w, i) => bits[i] === "1"), somme = poids.join(" + ");
        const liste = poids.length > 1 ? `${poids.slice(0, -1).join(", ")} et ${poids[poids.length - 1]}` : `${poids[0]}`;
        const hx = HEX[h] + HEX[l], faux = [HEX[l] + HEX[h], `${h}${l}`].filter((x, i, t) => x !== hx && t.indexOf(x) === i);
        return {
          enonce: "Le capteur envoie cet octet. Convertis-le en décimal, puis en hexadécimal.",
          fig: figOctetDe(bits),
          ia: `Un capteur envoie l'octet (${oct}) en binaire. Les poids des bits, de gauche à droite : 128, 64, 32, 16, 8, 4, 2, 1. Rappel : en hexadécimal, A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Convertir cet octet en décimal, puis en hexadécimal.`,
          corrige: `Bits à 1 : poids ${liste}. ${somme} = <b>${v}</b>. En hexadécimal, on coupe en deux paquets de 4 bits : ${quartet(h)} ; ${quartet(l)}. L'octet vaut <b>${hx}</b>.`,
          elements: [
            { t: `(${oct}) en binaire = ${v} en décimal (${somme})`, p: 1, aide: `${v} avec le calcul des poids (${somme}) : present. ${v} sans calcul : partiel. Une autre valeur : absent.` },
            { t: `En hexadécimal : ${hx} (${quartet(h, true)} ; ${quartet(l, true)})`, p: 1, aide: `${hx} (ou 0x${hx}, ${hx}h) : present, sans justification exigée. ${faux.join(" ou ")} : absent.` }
          ]
        };
      }
    },
    {
      id: "info-codage-2", notion: "info-codage", theme: "Codage · nombre de bits",
      enonce: "Le capteur mesure la hauteur d'eau de 0 à 200 cm, au centimètre près. Combien de valeurs différentes faut-il coder ? Combien de bits au minimum ?",
      fig: figCuve,
      ia: "Un capteur mesure la hauteur d'eau d'une cuve de 0 à 200 cm, avec une résolution de 1 cm (au centimètre près). Rappel : 2^6 = 64, 2^7 = 128, 2^8 = 256, 2^9 = 512. Combien de valeurs différentes faut-il coder ? Combien de bits au minimum ?",
      corrige: "De 0 à 200 cm au centimètre près : <b>201 valeurs</b> (on compte le zéro). 2<sup>7</sup> = 128 est trop petit ; 2<sup>8</sup> = 256 ≥ 201 : il faut <b>8 bits</b>, soit 1 octet.",
      elements: [
        { t: "201 valeurs (de 0 à 200 cm, en comptant le 0)", p: 1, aide: "201 : present, sans calcul exigé. 200 (le zéro oublié) ou 256 : absent." },
        { t: "8 bits au minimum (2⁷ = 128 < 201 ≤ 2⁸ = 256), soit 1 octet", p: 1, aide: "8 bits justifié (2⁷ = 128 < 201 ≤ 2⁸ = 256, ou « 128 trop petit, 256 suffit ») : present. 8 bits sans justification : partiel. « 1 octet » n'est pas exigé. 7 bits ou 9 bits : absent. Nombre de valeurs faux mais nombre de bits cohérent avec lui et justifié : present (erreur reportée)." }
      ],
      variante: (r) => {
        // hauteurs choisies loin des puissances de 2 (pas de piège à 256 valeurs pile) : de 6 à 9 bits
        const H = choix(r, [50, 60, 80, 100, 120, 150, 180, 250, 300, 400, 500]), N = H + 1;
        let b = 1; while (2 ** b < N) b++;
        const p1 = 2 ** (b - 1), p2 = 2 ** b, octet = b === 8 ? ", soit 1 octet" : "";
        const rappel = [b - 2, b - 1, b, b + 1].map((n) => `2^${n} = ${2 ** n}`).join(", ");
        return {
          enonce: `Le capteur mesure la hauteur d'eau de 0 à ${H} cm, au centimètre près. Combien de valeurs différentes faut-il coder ? Combien de bits au minimum ?`,
          fig: figCuveDe(H, b),
          ia: `Un capteur mesure la hauteur d'eau d'une cuve de 0 à ${H} cm, avec une résolution de 1 cm (au centimètre près). Rappel : ${rappel}. Combien de valeurs différentes faut-il coder ? Combien de bits au minimum ?`,
          corrige: `De 0 à ${H} cm au centimètre près : <b>${N} valeurs</b> (on compte le zéro). 2<sup>${b - 1}</sup> = ${p1} est trop petit ; 2<sup>${b}</sup> = ${p2} ≥ ${N} : il faut <b>${b} bits</b>${octet}.`,
          elements: [
            { t: `${N} valeurs (de 0 à ${H} cm, en comptant le 0)`, p: 1, aide: `${N} : present, sans calcul exigé. ${H} (le zéro oublié) ou ${p2} : absent.` },
            { t: `${b} bits au minimum (2${supN(b - 1)} = ${p1} < ${N} ≤ 2${supN(b)} = ${p2})${octet}`, p: 1, aide: `${b} bits justifié (2${supN(b - 1)} = ${p1} < ${N} ≤ 2${supN(b)} = ${p2}, ou « ${p1} trop petit, ${p2} suffit ») : present. ${b} bits sans justification : partiel.${b === 8 ? " « 1 octet » n'est pas exigé." : ""} ${b - 1} bits ou ${b + 1} bits : absent. Nombre de valeurs faux mais nombre de bits cohérent avec lui et justifié : present (erreur reportée).` }
          ]
        };
      }
    },
    {
      id: "info-codage-3", notion: "info-codage", theme: "Codage · lire une trame",
      enonce: "Le capteur de la cuve envoie cette trame. Décode la température (octet 1) et la hauteur d'eau (octet 2), avec leur unité.",
      fig: figTrame,
      ia: "Trame de 4 octets envoyée par le capteur d'une cuve, en hexadécimal : octet 0 = A5 (début) ; octet 1 = 1C (température, en °C) ; octet 2 = 4B (hauteur d'eau, en cm) ; octet 3 = 0D (fin). Rappel : A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Décoder la température et la hauteur d'eau, avec leur unité.",
      corrige: "Le chiffre de gauche pèse 16, celui de droite pèse 1. Température : 1C = 1 × 16 + 12 = <b>28 °C</b>. Hauteur d'eau : 4B = 4 × 16 + 11 = <b>75 cm</b>.",
      elements: [
        { t: "Température : 1C = 1 × 16 + 12 = 28 °C", p: 1, aide: "28 °C avec le calcul 1 × 16 + 12 : present. 28 °C sans calcul, ou 28 sans unité : partiel. 112, 22 ou 1C laissé tel quel : absent." },
        { t: "Hauteur d'eau : 4B = 4 × 16 + 11 = 75 cm", p: 1, aide: "75 cm avec le calcul 4 × 16 + 11 : present. 75 cm sans calcul, ou 75 sans unité : partiel. 411 ou 4B laissé tel quel : absent." }
      ],
      variante: (r) => {
        // température de l'eau de 17 à 39 °C, hauteur de 20 à 250 cm ; au moins une lettre dans les deux octets
        let T = 28, H = 75;
        for (let i = 0; i < 60; i++) { T = entre(r, 17, 39); H = entre(r, 20, 250); if (T % 16 >= 10 || H % 16 >= 10 || H >= 160) break; }
        const t = octetLu(T), h = octetLu(H);
        return {
          enonce: "Le capteur de la cuve envoie cette trame. Décode la température (octet 1) et la hauteur d'eau (octet 2), avec leur unité.",
          fig: figTrameDe(t.h, h.h),
          ia: `Trame de 4 octets envoyée par le capteur d'une cuve, en hexadécimal : octet 0 = A5 (début) ; octet 1 = ${t.h} (température, en °C) ; octet 2 = ${h.h} (hauteur d'eau, en cm) ; octet 3 = 0D (fin). Rappel : A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Décoder la température et la hauteur d'eau, avec leur unité.`,
          corrige: `Le chiffre de gauche pèse 16, celui de droite pèse 1. Température : ${t.calc} = <b>${T} °C</b>. Hauteur d'eau : ${h.calc} = <b>${H} cm</b>.`,
          elements: [
            { t: `Température : ${t.calc} = ${T} °C`, p: 1, aide: `${T} °C avec le calcul ${t.calc.split(" = ")[1]} : present. ${T} °C sans calcul, ou ${T} sans unité : partiel. ${t.faux} : absent.` },
            { t: `Hauteur d'eau : ${h.calc} = ${H} cm`, p: 1, aide: `${H} cm avec le calcul ${h.calc.split(" = ")[1]} : present. ${H} cm sans calcul, ou ${H} sans unité : partiel. ${h.faux} : absent.` }
          ]
        };
      }
    }
  ];

  // =================================================================== SECONDE SI (2 décembre 2026)
  /* Les flashs de la Seconde SI : trois questions par notion, dans l'ordre de l'année (SIP.FLASH_NOTIONS_2SI) : les deux
     notions du début d'année (chaînes, énergie), puis celles du projet planeur, dans l'ordre de ses étapes. Mêmes règles que
     pour la Terminale : chaque nombre de l'énoncé se lit sur le dessin, ce qu'on cherche est en rouge (« ? »), le texte « ia »
     redit tout le dessin pour l'IA. Les mots et les formules sont ceux des séries Planeur 1, 2, 3 et des fiches (finesse =
     distance parcourue sur hauteur perdue, centre de gravité entre 25 % et 40 % de la corde, charge alaire en g/cm²,
     allongement = envergure sur corde, couches de 0,2 mm, PLA 1,24 g/cm³, écart relatif par rapport à V1). Une question
     = environ une minute pour un élève de Seconde. Le prof choisit la dernière notion vue par le groupe : le tirage en prend
     une question, et deux dans les notions d'avant.
     28 décembre 2026 : trois notions de plus, à la fin de la liste, pour les trois champs hors planeur (capteur, seuil et
     programme ; matériaux et structures ; du besoin à la solution). Leurs dessins sont ceux des séries (SIP.D2, assets/dessins-2si.js). */
  SIP.FLASH_NOTIONS_2SI = [
    { id: "2si-chaines", lab: "Chaînes d'information et d'énergie", quand: "début d'année" },
    { id: "2si-energie", lab: "Puissance, énergie, rendement", quand: "début d'année" },
    { id: "2si-forces", lab: "Les forces et la finesse", quand: "planeur · étape 1" },
    { id: "2si-cg", lab: "Le centre de gravité", quand: "planeur · étape 1" },
    { id: "2si-pieces", lab: "Les pièces du planeur", quand: "planeur · étapes 1 et 4" },
    { id: "2si-cdc", lab: "Le cahier des charges et ses mots", quand: "planeur · étape 2" },
    { id: "2si-cao", lab: "L'atelier 3D : esquisse et extrusion", quand: "planeur · étape 3" },
    { id: "2si-impression", lab: "L'impression 3D", quand: "planeur · étapes 3 et 5" },
    { id: "2si-aile", lab: "La forme de l'aile", quand: "planeur · étape 5" },
    { id: "2si-mesure", lab: "Mesurer et comparer des lancers", quand: "planeur · étape 6" },
    { id: "2si-demarche", lab: "Améliorer : une seule chose à la fois", quand: "planeur · étapes 6 et 7" },
    // les trois champs hors planeur (28 décembre 2026) : mis à la fin, pour qu'un flash ne tire jamais une notion pas encore vue.
    // Si le professeur les traite plus tôt dans l'année, il suffit de remonter ces trois lignes à leur place.
    { id: "2si-information", lab: "Capteur, seuil et programme", quand: "après le planeur" },
    { id: "2si-structures", lab: "Matériaux et structures", quand: "après le planeur" },
    { id: "2si-innovation", lab: "Du besoin à la solution", quand: "après le planeur" }
  ];
  // un nombre : d décimales au plus, sans zéros inutiles, virgule décimale, espace entre les milliers
  const N2 = (x, d = 2) => { let s = (+x).toFixed(d); if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [e, f] = s.split("."); return mil(e) + (f ? "," + f : ""); };
  const RT = (x, y, s, o) => tx(x, y, s, `${o || ""} ${GRAS} ${RF}`);   // un texte en rouge : ce qu'on cherche
  const coteV = (x, y1, y2, lab, o) => ln(x, y1, x, y2, 'stroke-width="1.2"') + ln(x - 6, y1, x + 6, y1, 'stroke-width="1.2"') + ln(x - 6, y2, x + 6, y2, 'stroke-width="1.2"')
    + (lab ? tx(o && o.gauche ? x - 9 : x + 9, (y1 + y2) / 2 + 5, lab, o && o.gauche ? FIN : "") : "");
  const coteB = (x1, x2, y, lab, o) => ln(x1, y, x2, y, 'stroke-width="1.2"') + ln(x1, y - 6, x1, y + 6, 'stroke-width="1.2"') + ln(x2, y - 6, x2, y + 6, 'stroke-width="1.2"')
    + (lab ? (o && o.rouge ? RT((x1 + x2) / 2, y + 20, lab, MIL) : tx((x1 + x2) / 2, y + 20, lab, MIL)) : "");   // cote, son texte en dessous
  // cote horizontale, son texte au-dessus, qui commence en xt (aligné à gauche, pour ne pas sortir du cadre)
  const coteH = (x1, x2, y, lab, xt) => ln(x1, y, x2, y, 'stroke-width="1.2"') + ln(x1, y - 6, x1, y + 6, 'stroke-width="1.2"') + ln(x2, y - 6, x2, y + 6, 'stroke-width="1.2"') + tx(xt, y - 8, lab, 'font-size="13.5"');
  const tirets = (x1, y1, x2, y2) => ln(x1, y1, x2, y2, 'stroke-width="1" stroke-dasharray="4 3" stroke-opacity=".55"');
  // un dessin de contenu/…/dessins.js (SIP.des), mis au format des figures de flash
  // (son bleu foncé, peu lisible en mode sombre : ses textes prennent la couleur du texte, ses traits un bleu moyen)
  const DES = (nom, o) => { const s = SIP.des ? SIP.des(nom, o) : ""; return s ? s.replace(/^<svg ([^>]*?)style="[^"]*"/, '<svg class="fl-fig fl-large" $1')
    .replace(/(<text[^>]*?)fill="#1d3f7a"/g, '$1fill="currentColor"').replace(/#1d3f7a/g, "#3b7dd8") : ""; };
  // un dessin de assets/dessins-2si.js (SIP.D2 : les dessins des séries et des cours « information », « structures », « innovation »),
  // mis au format des figures de flash. Ses couleurs suivent déjà le jour et la nuit (--d-…). Le fichier est chargé avec les flashs
  // (assets/charger.js, paquet « flash ») : le professeur projette un flash de Seconde depuis le paquet de la Terminale.
  const D2F = (nom, ...a) => { const s = SIP.D2 && SIP.D2[nom] ? SIP.D2[nom](...a) : ""; return s ? s.replace(/^<svg ([^>]*?)style="[^"]*"/, '<svg class="fl-fig fl-large" $1') : ""; };

  // ------------------------------------------------------------ le planeur, vu de côté (il vole vers la gauche : le nez à gauche)
  const CORPS = `<g stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M50 86 H382 V96 H50 Q38 96 38 91 Q38 86 50 86 Z" fill="currentColor" fill-opacity=".08"/>`
    + `<path d="M356 86 L374 50 H390 L386 86 Z" fill="currentColor" fill-opacity=".08"/>`
    + `<path d="M150 82 Q162 72 192 73 Q226 75 242 82 Q200 85 150 82 Z" fill="currentColor" fill-opacity=".3"/>`
    + `<path d="M336 84 Q346 79 362 80 Q378 82 384 85 Q360 87 336 84 Z" fill="currentColor" fill-opacity=".3"/></g>`;
  const sensVol = fl(118, 34, 46, 34, { w: 1.6, s: 9, hw: 4.5, dash: true }) + tx(82, 24, "sens du vol", `${MIL} font-size="13" ${PALE}`);
  const figForces = (L) => svg(430, 168, `Un planeur vu de côté, qui vole vers la gauche (son nez est à gauche). Trois forces : la flèche ${L.portance} part de l'aile vers le haut ; la flèche ${L.poids} part du centre de gravité G vers le bas ; la flèche ${L.trainee} est horizontale, vers la droite, c'est-à-dire vers l'arrière du planeur.`,
    sensVol + CORPS + gsym(176, 91) + tx(162, 116, "G", `${MIL} font-size="14" ${GRAS}`)
    + fl(198, 75, 198, 20, { w: 2.6 }) + tx(210, 30, L.portance, `${GRAS} font-size="17"`)
    + fl(176, 98, 176, 158, { w: 2.6 }) + tx(188, 154, L.poids, `${GRAS} font-size="17"`)
    + fl(250, 66, 318, 66, { w: 2.6 }) + tx(326, 71, L.trainee, `${GRAS} font-size="17"`));

  // un vol plané : lâché à la hauteur h, posé à la distance d ; fin : « finesse : 6 », « finesse = ? » ou rien
  const miniPlaneur = (x, y) => `<path d="M${x - 14} ${y - 3} H${x + 12} Q${x + 17} ${y} ${x + 12} ${y + 3} H${x - 14} Z M${x - 14} ${y - 3} L${x - 20} ${y - 11} H${x - 16} L${x - 10} ${y - 3}" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`;
  const figGlisse = (h, d, fin, label, inconnue) => svg(460, 184, label,
    sol(20, 440, 140) + `<path d="M76 40 L400 140" fill="none" stroke="currentColor" stroke-width="2.2" stroke-dasharray="7 5"/>` + miniPlaneur(76, 40)
    + `<circle cx="400" cy="140" r="5" ${RF}/>` + tirets(76, 46, 76, 140)
    + coteV(46, 40, 140, "") + (inconnue === "h" ? RT(56, 98, h) : tx(56, 98, h, GRAS))
    + coteB(76, 400, 160, d, { rouge: inconnue === "d" }) + tx(76, 22, "départ", `${MIL} font-size="13" ${PALE}`)
    + (fin ? (inconnue === "f" ? RT(250, 62, fin) : tx(250, 62, fin, GRAS)) : ""));

  // le planeur posé en équilibre sur un doigt (mm depuis le nez) : a, début de l'aile ; c, la corde ; d, le doigt ; L, la longueur
  const figEquilibre = (a, c, d, L) => { const X = (x) => +(40 + x * 1.75).toFixed(1);
    return svg(480, 214, `Un planeur vu de côté, en équilibre sur un doigt, sous le fuselage. Du nez au début de l'aile : ${N2(a)} mm. La corde de l'aile (sa largeur, du début à la fin de l'aile) : ${N2(c)} mm. Du nez au doigt : ${N2(d)} mm. En bas : la zone visée pour le centre de gravité, de 25 % à 40 % de la corde.`,
      coteH(X(0), X(a), 34, `du nez au début de l'aile : ${N2(a)} mm`, X(0)) + tirets(X(0), 40, X(0), 94) + tirets(X(a), 40, X(a), 84)
      + coteH(X(a), X(a + c), 70, `corde : ${N2(c)} mm`, X(a))
      + `<rect x="${X(a)}" y="86" width="${k(c * 1.75)}" height="8" fill="currentColor" fill-opacity=".3" stroke="currentColor" stroke-width="1.4"/>`
      + `<rect x="${X(0)}" y="96" width="${k(L * 1.75)}" height="9" rx="3" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-width="1.8"/>`
      + tx(X(0) - 6, 105, "nez", `${FIN} font-size="13"`)
      + `<path d="M${X(d)} 107 l-9 18 h18 z" ${RF}/>` + tx(X(d) + 13, 123, "doigt", `font-size="13" ${GRAS} ${RF}`)
      + tirets(X(0), 107, X(0), 146) + tirets(X(d), 127, X(d), 146) + coteB(X(0), X(d), 146, "") + tx(X(0), 166, `du nez au doigt : ${N2(d)} mm`, 'font-size="13.5"')
      + tx(240, 204, "zone visée pour le centre de gravité : de 25 % à 40 % de la corde", `${MIL} font-size="13" ${PALE}`), true); };

  // un vol vu de côté : cabre (lève le nez, ralentit, tombe), pique, cloche (monte en cloche), plonge (descend trop vite)
  const VOLS = {
    cabre: ["M70 112 Q150 44 236 52 Q276 58 266 86 L286 138", "il lève le nez, ralentit, puis tombe"],
    pique: ["M70 60 Q150 66 236 138", "il pique vers le sol tout de suite"],
    cloche: ["M70 104 Q120 60 170 74 Q206 88 230 64 Q262 40 300 96 L320 138", "il monte en cloche, plusieurs fois"],
    plonge: ["M70 66 Q190 84 330 138", "il descend trop vite, le nez un peu bas"]
  };
  const figVol = (v) => svg(430, 176, `Le vol observé, vu de côté : ${VOLS[v][1]}. Il part de la gauche.`,
    sol(20, 410, 140) + `<path d="${VOLS[v][0]}" fill="none" ${R} stroke-width="2.6" stroke-dasharray="7 5"/>` + miniPlaneur(56, +VOLS[v][0].split(" ")[1])
    + tx(215, 166, `le vol observé : ${VOLS[v][1]}`, `${MIL} font-size="14"`));

  // le planeur et son lest : « + n g » dans le nez
  const figLest = (n) => svg(430, 140, `Le planeur vu de côté, son centre de gravité G sous l'aile. On ajoute ${n} g de lest (de la pâte) dans le nez, à gauche.`,
    CORPS + gsym(196, 91) + tx(196, 118, "G", `${MIL} font-size="14" ${GRAS}`)
    + `<circle cx="52" cy="91" r="6" ${RF}/>` + fl(84, 40, 56, 82, { red: true, w: 2 }) + RT(86, 36, `+ ${n} g de lest dans le nez`));

  // les pièces, repérées par des lettres : P = { aile: "A", stab: "B", derive: "C", fus: "D" }
  const figPieces = (P) => svg(440, 160, `Le planeur vu de côté, quatre pièces repérées par une lettre : ${P.aile}, la pièce posée sur le dessus du fuselage, au milieu ; ${P.stab}, la petite pièce horizontale à l'arrière ; ${P.derive}, la pièce verticale à l'arrière ; ${P.fus}, le long corps qui relie tout.`,
    CORPS + ln(196, 73, 196, 34, 'stroke-width="1"') + tx(196, 28, P.aile, `${MIL} ${GRAS} font-size="17"`)
    + ln(360, 86, 360, 128, 'stroke-width="1"') + tx(360, 146, P.stab, `${MIL} ${GRAS} font-size="17"`)
    + ln(382, 60, 412, 40, 'stroke-width="1"') + tx(420, 40, P.derive, `${GRAS} font-size="17"`)
    + ln(110, 96, 110, 128, 'stroke-width="1"') + tx(110, 146, P.fus, `${MIL} ${GRAS} font-size="17"`));

  // le fuselage du planeur de départ : ses deux fentes et le trou du nez, repérés par ①②③ (F = { aile, stab, nez })
  const figFuselage = (F) => svg(440, 130, `Le fuselage du planeur de départ, vu de côté, sans ses ailes. ${F.aile} : la grande fente, au milieu. ${F.stab} : la petite fente, à l'arrière. ${F.nez} : le trou du nez, tout à l'avant.`,
    `<path d="M50 70 H382 V84 H50 Q34 84 34 77 Q34 70 50 70 Z M356 70 L374 34 H390 L386 70 Z" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<rect x="150" y="73" width="92" height="4" rx="2" fill="currentColor"/><rect x="334" y="73" width="44" height="4" rx="2" fill="currentColor"/><circle cx="52" cy="77" r="4" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="1.6"/>`
    + ln(196, 72, 196, 40, 'stroke-width="1"') + tx(196, 34, F.aile, `${MIL} ${GRAS} font-size="17"`)
    + ln(356, 79, 356, 104, 'stroke-width="1"') + tx(356, 122, F.stab, `${MIL} ${GRAS} font-size="17"`)
    + ln(52, 82, 64, 104, 'stroke-width="1"') + tx(68, 122, F.nez, `${MIL} ${GRAS} font-size="17"`));

  // une aile rectangulaire vue de dessus, à l'échelle : envergure b, corde c (mm) ; dedans : un texte au milieu ; rouge : en rouge
  const figAile = (b, c, dedans, rouge) => { const w = k(b * 1.4), h = k(c * 1.4), x0 = 30, y0 = 24;
    return svg(470, y0 + h + 52, `Une aile rectangulaire vue de dessus. Envergure (sa longueur, d'un bout à l'autre) : ${N2(b)} mm. Corde (sa largeur) : ${N2(c)} mm.${dedans ? " " + dedans.replace(/<[^>]+>/g, "") + "." : ""}`,
      `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="3" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/>`
      + coteB(x0, x0 + w, y0 + h + 14, `envergure : ${N2(b)} mm`) + coteV(x0 + w + 12, y0, y0 + h, `corde : ${N2(c)} mm`)
      + (dedans ? (rouge ? RT(x0 + w / 2, y0 + h / 2 + 5, dedans, MIL) : tx(x0 + w / 2, y0 + h / 2 + 5, dedans, `${MIL} ${GRAS}`)) : "")); };
  // deux ailes à la même échelle, l'une sous l'autre
  const figDeuxAiles = (A, B) => { const s = 1.4, x0 = 30, y1 = 30, h1 = k(A[1] * s), y2 = y1 + h1 + 58, h2 = k(B[1] * s);
    const une = (P, y, h, nom) => `<rect x="${x0}" y="${y}" width="${k(P[0] * s)}" height="${h}" rx="3" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/>`
      + tx(x0, y - 8, nom, GRAS) + tx(x0 + k(P[0] * s) + 12, y + h / 2 + 5, `${P[0]} mm × ${P[1]} mm`);
    return svg(470, y2 + h2 + 20, `Deux ailes vues de dessus, à la même échelle. Aile 1 : envergure ${A[0]} mm, corde ${A[1]} mm. Aile 2 : envergure ${B[0]} mm, corde ${B[1]} mm. Elles ont la même surface.`,
      une(A, y1, h1, "aile 1") + une(B, y2, h2, "aile 2")); };

  // un tableau dessiné : lignes [[…], …], largeurs des colonnes ; la première ligne en gras ; o.rouge : [ligne, colonne] en rouge
  const tableau = (L, cols, x0, y0, o) => { const H = 30; let s = "", x = x0; const W = cols.reduce((a, b) => a + b, 0);
    s += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="currentColor" fill-opacity=".08"/><rect x="${x0}" y="${y0}" width="${W}" height="${H * L.length}" fill="none" stroke="currentColor" stroke-width="1.5"/>`;
    for (let i = 1; i < L.length; i++) s += ln(x0, y0 + H * i, x0 + W, y0 + H * i, 'stroke-width="1"');
    cols.slice(0, -1).forEach((w) => { x += w; s += ln(x, y0, x, y0 + H * L.length, 'stroke-width="1"'); });
    L.forEach((ligne, i) => { let cx = x0; ligne.forEach((t, j) => { const rouge = o && o.rouge && o.rouge[0] === i && o.rouge[1] === j;
      s += rouge ? RT(cx + 10, y0 + H * i + 20, t, 'font-size="14"') : tx(cx + 10, y0 + H * i + 20, t, `font-size="14"${i === 0 ? " " + GRAS : ""}`); cx += cols[j]; }); });
    return s; };

  // le cahier des charges du planeur et les mesures de l'équipe
  const figCdc = (env, lon, m) => svg(470, 154, `Le cahier des charges du planeur : envergure 210 mm au maximum ; longueur 210 mm au maximum ; masse 30 g au maximum, lest compris. Le planeur de l'équipe : envergure ${N2(env)} mm, longueur ${N2(lon)} mm, masse ${N2(m)} g, lest compris.`,
    tableau([["Critère", "Exigence", "Notre planeur"], ["envergure", "210 mm au maximum", `${N2(env)} mm`], ["longueur", "210 mm au maximum", `${N2(lon)} mm`], ["masse (lest compris)", "30 g au maximum", `${N2(m)} g`]], [160, 170, 130], 5, 8)
    + tx(235, 148, "le cahier des charges et les mesures de l'équipe", `${MIL} font-size="13" ${PALE}`));
  // trois phrases du projet, à classer
  const figCartes = (P) => svg(470, 150, `Trois phrases sur le planeur, numérotées. ${P.map((p) => p[0] + " : « " + p[1] + " »").join(". ")}.`,
    P.map((p, i) => boite(5, 6 + i * 46, 460, 38, { rx: 6 }) + tx(22, 31 + i * 46, p[0], `${GRAS} font-size="17"`) + tx(50, 31 + i * 46, `« ${p[1]} »`, 'font-size="13"')).join(""));
  // les masses des pièces et la masse maximale
  const figMasses = (M, max) => svg(420, 186, `Les masses du planeur : ${M.map((x) => x[0] + " " + N2(x[1]) + " g").join(", ")}. Le cahier des charges : masse ${max} g au maximum, lest compris.`,
    tableau([["Pièce", "Masse"]].concat(M.map((x) => [x[0], `${N2(x[1])} g`])), [190, 120], 5, 8)
    + tx(5, 178, `exigence : ${max} g au maximum, lest compris`, `font-size="14" ${GRAS}`));

  // ------------------------------------------------------------ l'atelier 3D
  const PAPIER = `fill="#fff" stroke="currentColor" stroke-opacity=".35"`, NOIR = "#1b1f24", BLEU = "#1c7ed6";
  // une esquisse : le rectangle part de l'origine, une seule cote (sa longueur L) ; le côté du bas est noir, les autres bleus
  const figEsquisse = (L) => svg(440, 176, `Une esquisse dans l'atelier 3D : un rectangle qui part de l'origine. Une seule cote : sa longueur, ${L} mm, sur le côté du bas. Le côté du bas est noir ; le côté du haut et les deux côtés verticaux sont bleus.`,
    `<rect x="5" y="5" width="430" height="166" rx="8" ${PAPIER}/>`
    + `<g stroke-width="3" stroke-linecap="round"><line x1="70" y1="120" x2="290" y2="120" stroke="${NOIR}"/><line x1="70" y1="120" x2="70" y2="50" stroke="${BLEU}"/><line x1="290" y1="120" x2="290" y2="50" stroke="${BLEU}"/><line x1="70" y1="50" x2="290" y2="50" stroke="${BLEU}"/></g>`
    + `<circle cx="70" cy="120" r="4.5" fill="${NOIR}"/><text x="58" y="140" fill="${NOIR}" font-size="13" text-anchor="end">origine</text>`
    + `<g stroke="${NOIR}" stroke-width="1.2"><line x1="70" y1="150" x2="290" y2="150"/><line x1="70" y1="144" x2="70" y2="156"/><line x1="290" y1="144" x2="290" y2="156"/></g><text x="180" y="145" fill="${NOIR}" font-size="15" font-weight="700" text-anchor="middle">${L}</text>`
    + `<text x="312" y="74" fill="${BLEU}" font-size="13" font-weight="700">bleu</text><text x="312" y="125" fill="${NOIR}" font-size="13" font-weight="700">noir</text>`);
  // une plaque en perspective : longueur L, largeur l, épaisseur e (mm) ; et la masse volumique du PLA
  const figPlaque = (L, l, e) => svg(470, 196, `Une plaque en PLA, dessinée en perspective. Longueur : ${N2(L)} mm. Largeur : ${N2(l)} mm. Épaisseur : ${N2(e)} mm. En bas à droite : 1 cm³ de PLA pèse 1,24 g.`,
    `<g stroke="currentColor" stroke-width="2" stroke-linejoin="round" fill="currentColor"><path d="M40 110 H250 V128 H40 Z" fill-opacity=".2"/><path d="M40 110 L90 60 H300 L250 110 Z" fill-opacity=".1"/><path d="M250 110 L300 60 V78 L250 128 Z" fill-opacity=".28"/></g>`
    + coteB(40, 250, 146, `longueur : ${N2(L)} mm`)
    + coteV(312, 60, 78, `épaisseur : ${N2(e)} mm`)
    + ln(280, 86, 318, 102, 'stroke-width="1"') + tx(322, 107, `largeur : ${N2(l)} mm`, "")
    + boite(320, 134, 140, 46, { rx: 6 }) + tx(390, 154, "PLA :", `${MIL} font-size="13"`) + tx(390, 172, "1 cm³ = 1,24 g", `${MIL} ${GRAS} font-size="14"`));
  // une pièce vue de dessus : un trou ① et un coin arrondi ② (o : les numéros)
  const figFonctions = (o) => svg(440, 170, `Une plaque vue de dessus, faite dans l'atelier 3D. ${o.trou} : un trou rond qui traverse la plaque. ${o.conge} : le coin en haut à droite, arrondi.`,
    `<path d="M60 30 H254 A40 40 0 0 1 294 70 V140 H60 Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="2"/><circle cx="130" cy="88" r="20" fill="var(--paper,#fff)" stroke="currentColor" stroke-width="2"/>`
    + ln(144, 74, 196, 50, 'stroke-width="1"') + tx(202, 52, o.trou, `${GRAS} font-size="17"`) + ln(286, 44, 326, 26, 'stroke-width="1"') + tx(332, 30, o.conge, `${GRAS} font-size="17"`));
  // une pièce posée sur le plateau, son épaisseur e (mm), une couche de 0,2 mm en couleur
  const figCouches = (e) => { const h = k(e * 30), y = 96 - h;
    return svg(450, 124, `Une pièce de ${N2(e)} mm d'épaisseur posée sur le plateau de l'imprimante. En bas, une seule couche est coloriée : 1 couche = 0,2 mm. Le nombre de couches est à trouver.`,
      `<rect x="40" y="${y}" width="230" height="${h}" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="40" y="90" width="230" height="6" ${RF} fill-opacity=".75"/>`
      + sol(20, 300, 97) + coteV(286, y, 96, `épaisseur : ${N2(e)} mm`) + RT(155, y - 8, "? couches", MIL) + tx(155, 120, "en rouge : 1 couche = 0,2 mm", `${MIL} font-size="13"`)); };
  // deux façons de poser l'aile sur le plateau
  const figPose = (e) => svg(450, 140, `Deux façons de poser une aile de ${N2(e)} mm d'épaisseur sur le plateau de l'imprimante : A, à plat, toute sa grande face sur le plateau ; B, debout, posée sur sa tranche.`,
    sol(20, 200, 104) + sol(250, 430, 104) + `<rect x="40" y="97" width="140" height="7" fill="currentColor" fill-opacity=".35" stroke="currentColor" stroke-width="1.5"/><rect x="336" y="22" width="7" height="82" fill="currentColor" fill-opacity=".35" stroke="currentColor" stroke-width="1.5"/>`
    + tx(110, 130, "A : à plat", `${MIL} ${GRAS}`) + tx(340, 130, "B : debout", `${MIL} ${GRAS}`) + tx(110, 84, `aile de ${N2(e)} mm d'épaisseur`, `${MIL} font-size="13"`));
  // les volumes des pièces donnés par l'atelier 3D
  const figVolumes = (V) => svg(430, 156, `Les volumes donnés par l'atelier 3D : ${V.map((x) => x[0] + " " + N2(x[1]) + " cm³").join(", ")}. À droite : 1 cm³ de PLA pèse 1,24 g. La masse du planeur est à trouver.`,
    tableau([["Pièce", "Volume"]].concat(V.map((x) => [x[0], `${N2(x[1])} cm³`])), [160, 110], 5, 8)
    + boite(292, 14, 132, 46, { rx: 6 }) + tx(358, 34, "PLA :", `${MIL} font-size="13"`) + tx(358, 52, "1 cm³ = 1,24 g", `${MIL} ${GRAS} font-size="14"`)
    + RT(292, 100, "masse = ? g"));

  // ------------------------------------------------------------ les lancers
  // des lancers sur une règle en mètres : V = [[nom, [distances]], …]
  const figTirs = (V, titre) => { const tous = V.flatMap((x) => x[1]), max = Math.ceil(Math.max(...tous) + 0.5), X = (m) => k(96 + m * (340 / max)), n = tous.length, yA = 20 + n * 22 + 6; let s = "", i = 0;
    for (let m = 0; m <= max; m++) s += ln(X(m), yA, X(m), yA + 6, 'stroke-width="1"') + tx(X(m), yA + 20, m, `${MIL} font-size="12"`);
    V.forEach(([nom, L]) => L.forEach((v, j) => { const y = 20 + i * 22; s += ln(X(0), y, X(v), y, 'stroke-width="2" stroke-opacity=".35"') + point(X(v), y, 5) + tx(X(v) + 9, y + 5, `${N2(v)} m`, `font-size="13.5" ${GRAS}`) + (j === 0 || V.length === 1 ? tx(8, y + 5, V.length === 1 ? `lancer ${j + 1}` : nom, `font-size="13"${V.length > 1 ? " " + GRAS : ""}`) : ""); i++; }));
    return svg(470, yA + 30, titre, s + ln(X(0), yA, X(max), yA, 'stroke-width="1.5"') + tx(X(max) + 4, yA + 20, "m", 'font-size="12"')); };
  // deux moyennes en barres : V1 et V2 ; le gain en rouge à calculer
  const figBarres = (v1, v2) => { const s = 300 / Math.max(v1, v2), w1 = k(v1 * s), w2 = k(v2 * s);
    return svg(450, 112, `Deux barres : la version 1 a une moyenne de ${N2(v1)} m ; la version 2, ${N2(v2)} m. L'écart relatif de la version 2 par rapport à la version 1 est à trouver.`,
      `<rect x="44" y="12" width="${w1}" height="22" fill="currentColor" fill-opacity=".25" stroke="currentColor"/><rect x="44" y="48" width="${w2}" height="22" fill="currentColor" fill-opacity=".25" stroke="currentColor"/>`
      + tx(36, 29, "V1", `${FIN} ${GRAS}`) + tx(36, 65, "V2", `${FIN} ${GRAS}`) + tx(44 + w1 + 8, 29, `${N2(v1)} m`, GRAS) + tx(44 + w2 + 8, 65, `${N2(v2)} m`, GRAS)
      + RT(225, 100, "écart relatif de V2 par rapport à V1 : ? %", MIL)); };
  // deux moyennes sur une règle, et ce qui varie d'un lancer à l'autre
  const figGain = (m1, m2, et) => { const a = Math.floor(Math.min(m1, m2) - 1), b = Math.ceil(Math.max(m1, m2) + et + 0.5), X = (m) => k(60 + (m - a) * (360 / (b - a))); let s = "";
    for (let m = a; m <= b; m++) s += ln(X(m), 80, X(m), 86, 'stroke-width="1"') + tx(X(m), 101, `${m} m`, `${MIL} font-size="12"`);
    return svg(470, 150, `Sur une règle : la moyenne de la version 1, ${N2(m1)} m, et celle de la version 2, ${N2(m2)} m. En dessous : d'un lancer à l'autre, le même planeur varie d'environ ${N2(et)} m.`,
      ln(X(a), 80, X(b), 80, 'stroke-width="1.5"') + s + ln(X(m1), 34, X(m1), 80, 'stroke-width="2.6"') + ln(X(m2), 50, X(m2), 80, `stroke-width="2.6" ${R}`)
      + tx(X(m1) - 6, 32, `V1 : ${N2(m1)} m`, `${FIN} ${GRAS}`) + tx(X(m2) + 6, 48, `V2 : ${N2(m2)} m`, `${GRAS} ${RF}`)
      + coteB(X(m1), X(m1 + et), 114, "") + tx(X(m1), 140, `d'un lancer à l'autre : ${N2(et)} m`, 'font-size="13"')); };
  // ce qui a changé entre V1 et V2
  const figChangements = (L, res) => svg(470, 54 + L.length * 30, `Le carnet d'essais de l'équipe. Entre la version 1 et la version 2, ce qui a changé : ${L.join(" ; ")}. Résultat : ${res}.`,
    tx(10, 22, "Entre V1 et V2, l'équipe a changé :", GRAS) + L.map((x, i) => tx(26, 50 + i * 30, `• ${x}`, 'font-size="14.5"')).join("")
    + tx(10, 42 + L.length * 30, `Résultat : ${res}`, `${GRAS} font-size="14.5"`));
  // la boucle d'amélioration, deux étapes cachées (rouge « ? »)
  const BOUCLE = ["CONCEVOIR", "FABRIQUER", "ESSAYER", "ANALYSER", "AMÉLIORER"];
  const figBoucle = (cachees) => { const P = [[70, 40], [235, 40], [400, 40], [318, 118], [152, 118]]; let s = "";
    P.forEach(([x, y], i) => { s += boite(x - 64, y - 20, 128, 38, { rx: 8 }) + (cachees.includes(i) ? RT(x, y + 5, "?", 'text-anchor="middle" font-size="18"') : tx(x, y + 5, BOUCLE[i], `${MIL} font-size="13" ${GRAS}`)); });
    s += fl(136, 40, 169, 40, { w: 2, s: 9, hw: 4.5 }) + fl(301, 40, 334, 40, { w: 2, s: 9, hw: 4.5 }) + fl(400, 60, 360, 98, { w: 2, s: 9, hw: 4.5 }) + fl(252, 118, 218, 118, { w: 2, s: 9, hw: 4.5 }) + fl(110, 98, 74, 62, { w: 2, s: 9, hw: 4.5 });
    return svg(470, 150, `La démarche d'amélioration en boucle : ${BOUCLE.map((b, i) => (cachees.includes(i) ? "une étape cachée" : b.toLowerCase())).join(", puis ")}, puis on recommence. Les étapes cachées sont marquées d'un point d'interrogation.`, s); };
  // le carnet d'essais : deux lancers faits dans des conditions différentes
  const figCarnet = (d1, d2) => svg(470, 122, `Le carnet d'essais d'une équipe. Version 1 : lancée par le lanceur A, debout sur la ligne de départ : ${N2(d1)} m. Version 2 : lancée par le lanceur B, debout sur une chaise : ${N2(d2)} m.`,
    tableau([["Version", "Qui lance, et d'où", "Distance"], ["V1", "lanceur A, sur la ligne", `${N2(d1)} m`], ["V2", "lanceur B, sur une chaise", `${N2(d2)} m`]], [90, 250, 120], 5, 8)
    + tx(235, 114, "le carnet d'essais de l'équipe", `${MIL} font-size="13" ${PALE}`));

  // ------------------------------------------------------------ les données qui changent quand le flash est relancé
  const perm = (r, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const NUM = ["①", "②", "③"];

  // ---- chaînes : la fonction d'un composant du robot (base : le capteur)
  const COMPOSANTS = {
    capteur: ["le capteur à ultrasons", "Acquérir", "chaîne d'information", "il prélève une information sur le monde extérieur (la distance d'un obstacle)", "« prendre une mesure », « détecter », « capter » : present. « Traiter », « Communiquer » : absent."],
    carte: ["la carte micro:bit", "Traiter", "chaîne d'information", "elle exécute le programme et décide (avancer, reculer…)", "« calculer », « décider », « exécuter le programme » : present. « Acquérir », « Communiquer » : absent."],
    ecran: ["l'écran LCD", "Communiquer", "chaîne d'information", "il affiche une information pour l'utilisateur", "« afficher », « restituer », « informer l'utilisateur » : present. « Traiter », « Acquérir » : absent."],
    batterie: ["la batterie", "Alimenter", "chaîne d'énergie", "elle fournit l'énergie électrique au robot", "« fournir l'énergie », « stocker l'énergie » : present. « Convertir », « Distribuer » : absent."],
    pont: ["le pont en H", "Distribuer", "chaîne d'énergie", "il laisse passer ou non l'énergie vers le moteur, sur ordre de la carte", "« moduler », « commander le moteur » (au sens de laisser passer l'énergie sur ordre) : present. « Convertir », « Alimenter » : absent."],
    moteur: ["le moteur", "Convertir", "chaîne d'énergie", "il transforme l'énergie électrique en énergie mécanique (de rotation)", "« transformer l'énergie » : present. « Transmettre », « Distribuer » : absent."],
    reducteur: ["le réducteur", "Transmettre", "chaîne d'énergie", "il amène l'énergie mécanique du moteur à la roue, en adaptant vitesse et couple", "« adapter la vitesse », « réduire la vitesse » : present. « Convertir », « Distribuer » : absent."]
  };
  const qComposant = (c) => { const [nom, f, ch, pq, aide] = COMPOSANTS[c];
    return {
      enonce: "Quelle fonction réalise le composant en orange ? Dans quelle chaîne est-il : la chaîne d'information ou la chaîne d'énergie ?",
      fig: DES("robot", { ici: c }),
      ia: `Dessin d'un robot roulant et de ses composants. En haut, reliés par des traits fins (l'information) : le capteur à ultrasons, la carte micro:bit, l'écran LCD. En bas, reliés par des traits épais (l'énergie) : la batterie, le pont en H, le moteur, le réducteur, la roue. Le composant en orange est ${nom}. Quelle fonction réalise-t-il ? Dans quelle chaîne est-il : la chaîne d'information ou la chaîne d'énergie ?`,
      corrige: `${nom[0].toUpperCase() + nom.slice(1)} : <b>${f}</b> (${pq}). Il fait partie de la <b>${ch}</b>.`,
      elements: [
        { t: `Fonction : ${f} (${pq})`, p: 1, aide: `${f} : present. ${aide} Le verbe exact n'est pas exigé si l'idée est la bonne.` },
        { t: `${ch[0].toUpperCase() + ch.slice(1)}`, p: 1, aide: `« ${ch} » : present. L'autre chaîne : absent. Si l'élève ne nomme pas la chaîne : absent.` }
      ]
    }; };

  // ---- énergie
  const qPuissance = (U, I) => { const P = U * I;
    return {
      enonce: "Calcule la puissance absorbée par le moteur.",
      fig: DES("pileAppareil", { nom: "moteur", U: `U = ${N2(U)} V`, I: `I = ${N2(I)} A`, P: "P = ?" }),
      ia: `Une source de tension continue alimente un moteur. Tension aux bornes du moteur : U = ${N2(U)} V. Courant absorbé : I = ${N2(I)} A. Calculer la puissance absorbée par le moteur.`,
      corrige: `P = U × I = ${N2(U)} × ${N2(I)} = <b>${N2(P)} W</b>.`,
      elements: [
        { t: `P = U × I = ${N2(U)} × ${N2(I)}`, p: 1, aide: `La formule P = U × I ou le calcul ${N2(U)} × ${N2(I)} : present. U sur I, I sur U ou U + I : absent.` },
        { t: `P = ${N2(P)} W`, p: 1, aide: `${N2(P)} W : present. Sans unité ou unité fausse (V, A, J) : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  const qEnergie = (P, t) => { const E = P * t;
    return {
      enonce: "Calcule l'énergie consommée par la lampe, en wattheures (Wh).",
      fig: DES("conso", { nom: "lampe", P: `${N2(P)} W`, t: `${N2(t)} h`, E: "? Wh" }),
      ia: `Une lampe de ${N2(P)} W fonctionne pendant ${N2(t)} h. Calculer l'énergie consommée, en wattheures (Wh).`,
      corrige: `E = P × t = ${N2(P)} × ${N2(t)} = <b>${N2(E)} Wh</b> (puissance en W, durée en h : énergie en Wh).`,
      elements: [
        { t: `E = P × t = ${N2(P)} × ${N2(t)}`, p: 1, aide: `La formule E = P × t ou le calcul ${N2(P)} × ${N2(t)} : present. P sur t : absent. Durée mise en secondes (${N2(t * 3600)} s, résultat en J) : partiel, car l'énergie est demandée en Wh.` },
        { t: `E = ${N2(E)} Wh`, p: 1, aide: `${N2(E)} Wh : present. Sans unité, ou « W » au lieu de « Wh » : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  const qRendement = (Pa, Pu) => { const eta = (100 * Pu) / Pa;
    return {
      enonce: "Calcule le rendement du moteur, en %.",
      fig: DES("rendement", { Pa: `${N2(Pa)} W`, Pu: `${N2(Pu)} W`, eta: "rendement = ? %" }),
      ia: `Un moteur absorbe une puissance de ${N2(Pa)} W et fournit une puissance utile de ${N2(Pu)} W ; le reste est perdu en chaleur. Calculer le rendement du moteur, en %.`,
      corrige: `Rendement = ${fr("puissance utile", "puissance absorbée")} × 100 = ${fr(N2(Pu), N2(Pa))} × 100 = <b>${N2(eta, 1)} %</b>.`,
      elements: [
        { t: `Rendement = ${N2(Pu)} sur ${N2(Pa)} (puissance utile sur puissance absorbée), fois 100`, p: 1, aide: `Le calcul ${N2(Pu)} sur ${N2(Pa)} (× 100) : present. ${N2(Pa)} sur ${N2(Pu)} (plus de 100 %) : absent.` },
        { t: `Rendement = ${N2(eta, 1)} %`, p: 1, aide: `${N2(eta, 1)} % : present. ${N2(Pu / Pa, 3)} (sans le × 100) : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };

  // ---- les forces et la finesse
  const NOM_F = { portance: "la portance", poids: "le poids", trainee: "la traînée" };
  const AIDE_F = { portance: "« la portance » : present. « la force de l'air vers le haut », « l'air qui pousse l'aile vers le haut » : present. « la poussée » seule : partiel.",
    poids: "« le poids » : present. « la pesanteur », « la gravité », « la force de gravité » : present.",
    trainee: "« la traînée » : present. « la résistance de l'air », « le frottement de l'air », « la force de l'air qui freine » : present." };
  const qForces = (L) => { const ordre = Object.keys(L).sort((x, y) => NUM.indexOf(L[x]) - NUM.indexOf(L[y]));
    return {
      enonce: `Le planeur vole vers la gauche. Nomme les forces ${NUM.join(", ").replace(/, ③/, " et ③")}.`,
      fig: figForces(L),
      ia: `Planeur vu de côté, qui vole vers la gauche (son nez est à gauche). Trois forces sont dessinées : ${L.portance} une flèche qui part de l'aile, vers le haut ; ${L.poids} une flèche qui part du centre de gravité G, vers le bas ; ${L.trainee} une flèche horizontale vers la droite, c'est-à-dire vers l'arrière du planeur. Nommer les forces ①, ② et ③.`,
      corrige: ordre.map((f) => `${L[f]} : <b>${NOM_F[f]}</b> (${f === "portance" ? "l'air pousse l'aile vers le haut" : f === "poids" ? "vers le bas, au centre de gravité G" : "l'air freine le planeur, vers l'arrière"})`).join(" ; ") + ".",
      elements: ordre.map((f) => ({ t: `${L[f]} : ${NOM_F[f]}`, p: 1, aide: `${AIDE_F[f]} Une autre force à la place de ${NOM_F[f]} pour ${L[f]} : absent.` }))
    }; };
  const qFinesse = (h, f) => { const d = h * f;
    return {
      enonce: `Ce planeur est lâché à ${N2(h)} m de haut et se pose ${N2(d)} m plus loin. Calcule sa finesse.`,
      fig: figGlisse(`${N2(h)} m`, `${N2(d)} m`, "finesse = ?", `Un planeur lâché à ${N2(h)} m de haut, qui se pose ${N2(d)} m plus loin, en ligne droite. Sa finesse est à trouver.`, "f"),
      ia: `Un planeur est lâché à ${N2(h)} m de haut. Il descend en ligne droite et se pose ${N2(d)} m plus loin (distance mesurée au sol, depuis le point de départ). Calculer sa finesse.`,
      corrige: `Finesse = ${fr("distance parcourue", "hauteur perdue")} = ${fr(N2(d), N2(h))} = <b>${N2(f)}</b> (sans unité : il avance de ${N2(f)} m pour 1 m de descente).`,
      elements: [
        { t: `Finesse = distance parcourue sur hauteur perdue = ${N2(d)} sur ${N2(h)}`, p: 1, aide: `Le calcul ${N2(d)} sur ${N2(h)} (ou la formule distance sur hauteur) : present. ${N2(h)} sur ${N2(d)} (= ${N2(h / d, 2)}) : absent. Produit ${N2(d)} × ${N2(h)} : absent.` },
        { t: `Finesse = ${N2(f)}`, p: 1, aide: `${N2(f)} : present. La finesse n'a pas d'unité : « ${N2(f)} m » est partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  const qDistance = (h, f) => { const d = h * f;
    return {
      enonce: `Ce planeur a une finesse de ${N2(f)}. Lâché à ${N2(h)} m de haut, à quelle distance se pose-t-il ?`,
      fig: figGlisse(`${N2(h)} m`, "distance = ? m", `finesse : ${N2(f)}`, `Un planeur de finesse ${N2(f)}, lâché à ${N2(h)} m de haut. La distance où il se pose est à trouver.`, "d"),
      ia: `Un planeur a une finesse de ${N2(f)}. Il est lâché à ${N2(h)} m de haut et descend en ligne droite. À quelle distance (mesurée au sol depuis le point de départ) se pose-t-il ?`,
      corrige: `Finesse ${N2(f)} : il avance de ${N2(f)} m pour 1 m de descente. Distance = finesse × hauteur = ${N2(f)} × ${N2(h)} = <b>${N2(d)} m</b>.`,
      elements: [
        { t: `Distance = finesse × hauteur = ${N2(f)} × ${N2(h)}`, p: 1, aide: `Le calcul ${N2(f)} × ${N2(h)} : present. ${N2(f)} sur ${N2(h)} ou ${N2(h)} sur ${N2(f)} : absent.` },
        { t: `Distance = ${N2(d)} m`, p: 1, aide: `${N2(d)} m : present. Sans unité : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };

  // ---- le centre de gravité
  const qCorde = (a, c, p, L) => { const d = a + (c * p) / 100, x = d - a, ok = p >= 25 && p <= 40;
    return {
      enonce: "Le planeur tient en équilibre sur le doigt : son centre de gravité est juste au-dessus. À quel pourcentage de la corde de l'aile est-il ? Est-il dans la zone visée ?",
      fig: figEquilibre(a, c, d, L),
      ia: `Un planeur vu de côté tient en équilibre sur un doigt placé sous le fuselage : son centre de gravité est juste au-dessus du doigt. Distances mesurées depuis le nez : du nez au début de l'aile, ${N2(a)} mm ; du nez au doigt, ${N2(d)} mm. La corde de l'aile (sa largeur, du début à la fin de l'aile) vaut ${N2(c)} mm. La zone visée pour le centre de gravité va de 25 % à 40 % de la corde, comptés depuis le début de l'aile. Calculer à quel pourcentage de la corde se trouve le centre de gravité, et dire s'il est dans la zone visée.`,
      corrige: `Du début de l'aile au doigt : ${N2(d)} − ${N2(a)} = ${N2(x)} mm. En % de la corde : ${fr(N2(x), N2(c))} × 100 = <b>${N2(p)} %</b>. `
        + (ok ? `${N2(p)} % est entre 25 % et 40 % : le centre de gravité est <b>dans la zone</b>, le planeur est bien équilibré.` : p < 25 ? `${N2(p)} % &lt; 25 % : le centre de gravité est <b>trop en avant</b>, le planeur va piquer.` : `${N2(p)} % &gt; 40 % : le centre de gravité est <b>trop en arrière</b>, le planeur va cabrer.`),
      elements: [
        { t: `Du début de l'aile au doigt : ${N2(d)} − ${N2(a)} = ${N2(x)} mm`, p: 1, aide: `${N2(x)} mm : present. L'élève qui part du nez (${N2(d)} sur ${N2(c)}, ou ${N2(d)} sur la longueur) : absent.` },
        { t: `${fr(N2(x), N2(c))} × 100 = ${N2(p)} % de la corde`, p: 1, aide: `${N2(p)} % avec le calcul ${N2(x)} sur ${N2(c)} : present. Résultat juste sans calcul : partiel. Pourcentage faux mais calculé juste à partir d'une distance fausse écrite juste avant : present (erreur reportée).` },
        { t: ok ? `${N2(p)} % est entre 25 % et 40 % : dans la zone visée` : `${N2(p)} % ${p < 25 ? "< 25 %" : "> 40 %"} : hors de la zone visée (${p < 25 ? "trop en avant, il va piquer" : "trop en arrière, il va cabrer"})`, p: 1, aide: `La conclusion juste avec la comparaison à 25 % et 40 % : present. Conclusion juste sans comparaison : partiel. Conclusion cohérente avec un pourcentage faux écrit juste avant : present (erreur reportée). « Piquer » et « cabrer » ne sont pas exigés.` }
      ]
    }; };
  const qVol = (v) => { const ar = v === "cabre";
    return {
      enonce: `Ton planeur, lesté dans le nez, fait ce vol : ${VOLS[v][1]}. Où est son centre de gravité : trop en avant ou trop en arrière ? Que changes-tu ?`,
      fig: figVol(v),
      ia: `Un planeur lesté dans le nez est lancé. Vol observé, vu de côté : ${VOLS[v][1]}. Son centre de gravité est-il trop en avant ou trop en arrière ? Que faut-il changer ?`,
      corrige: ar ? "Il cabre : le centre de gravité est <b>trop en arrière</b> (la queue est trop lourde). On <b>ajoute un peu de lest dans le nez</b> (1 à 3 g), par petites quantités, puis on relance."
        : "Il pique : le centre de gravité est <b>trop en avant</b> (il y a trop de lest). On <b>enlève un peu de lest du nez</b>, puis on relance.",
      elements: [
        { t: ar ? "Centre de gravité trop en arrière (la queue est trop lourde)" : "Centre de gravité trop en avant (le nez est trop lourd)", p: 1, aide: ar ? "« trop en arrière » : present. « trop en avant » : absent." : "« trop en avant » : present. « trop en arrière » : absent." },
        { t: ar ? "Ajouter un peu de lest dans le nez" : "Enlever un peu de lest du nez", p: 1, aide: ar ? "« ajouter du lest dans le nez », « alourdir le nez », « avancer le centre de gravité » : present. « enlever du lest » : absent. Agrandir l'aile ou lancer plus fort : absent." : "« enlever du lest », « alléger le nez », « reculer le centre de gravité » : present. « ajouter du lest » : absent." }
      ]
    }; };
  const qLest = (n) => ({
    enonce: `On ajoute ${N2(n)} g de lest dans le nez. Le centre de gravité G se déplace-t-il vers l'avant ou vers l'arrière ? Que fait le planeur si on met beaucoup trop de lest ?`,
    fig: figLest(n),
    ia: `Un planeur vu de côté ; son centre de gravité G est sous l'aile. On ajoute ${N2(n)} g de lest (de la pâte) dans le nez. Le centre de gravité se déplace-t-il vers l'avant ou vers l'arrière ? Que fait le planeur si on met beaucoup trop de lest ?`,
    corrige: "La masse ajoutée est devant G : le centre de gravité <b>avance</b>, vers le nez. Avec beaucoup trop de lest, G est trop en avant : le planeur <b>pique</b> (il plonge vers le sol).",
    elements: [
      { t: "G se déplace vers l'avant (vers le nez)", p: 1, aide: "« vers l'avant », « vers le nez » : present. « vers l'arrière » : absent. « Il ne bouge pas » : absent." },
      { t: "Beaucoup trop de lest : le planeur pique (il plonge vers le sol)", p: 1, aide: "« il pique », « il plonge », « il tombe en avant, nez vers le sol » : present. « il cabre », « il monte » : absent. « il est trop lourd » seul : partiel." }
    ]
  });

  // ---- les pièces
  const ROLE = {
    aile: ["l'aile", "elle crée la portance, qui tient le planeur en l'air", "« porter le planeur », « le faire voler », « créer la portance » : present."],
    stab: ["le stabilisateur", "il empêche le nez de monter ou de descendre tout seul (il stabilise le planeur)", "« stabiliser », « garder le planeur à plat », « l'empêcher de piquer ou de cabrer » : present. Le rôle de la dérive à la place : absent."],
    derive: ["la dérive", "elle garde le planeur dans l'axe : il ne part pas à gauche ou à droite", "« garder la direction », « aller droit », « stabilité gauche-droite » : present. Le rôle du stabilisateur à la place : absent."],
    fus: ["le fuselage", "il relie toutes les pièces et porte le lest du nez", "« tenir les pièces ensemble », « relier l'aile et la queue » : present."]
  };
  const qPieces = (P, deux) => ({
    enonce: `À quoi sert la pièce ${P[deux[0]]} ? Et la pièce ${P[deux[1]]} ?`,
    fig: figPieces(P),
    ia: `Planeur vu de côté, quatre pièces repérées par une lettre : ${P.aile}, la pièce posée sur le dessus du fuselage, au milieu (l'aile) ; ${P.stab}, la petite pièce horizontale à l'arrière (le stabilisateur) ; ${P.derive}, la pièce verticale à l'arrière (la dérive) ; ${P.fus}, le long corps qui relie tout (le fuselage). À quoi sert la pièce ${P[deux[0]]} ? Et la pièce ${P[deux[1]]} ?`,
    corrige: deux.map((x) => `${P[x]}, <b>${ROLE[x][0]}</b> : ${ROLE[x][1]}.`).join(" "),
    elements: deux.map((x) => ({ t: `${P[x]}, ${ROLE[x][0]} : ${ROLE[x][1]}`, p: 1, aide: `Le rôle juste : present (le nom de la pièce n'est pas exigé). ${ROLE[x][2]} Le nom seul, sans le rôle : partiel.` }))
  });
  const FENTE = { aile: ["la grande fente", "on y glisse l'aile"], stab: ["la petite fente, à l'arrière", "on y glisse le stabilisateur"], nez: ["le trou du nez", "on y met le lest (la pâte), pour placer le centre de gravité"] };
  const qFuselage = (F, deux) => ({
    enonce: `Voici le fuselage du planeur de départ, sans ses ailes. À quoi sert ${F[deux[0]]} ? Et ${F[deux[1]]} ?`,
    fig: figFuselage(F),
    ia: `Le fuselage du planeur de départ, vu de côté, sans ses ailes. ${F.aile} : la grande fente, au milieu du fuselage. ${F.stab} : la petite fente, à l'arrière. ${F.nez} : le trou du nez, tout à l'avant. À quoi sert ${F[deux[0]]} ? Et ${F[deux[1]]} ?`,
    corrige: deux.map((x) => `${F[x]} (${FENTE[x][0]}) : <b>${FENTE[x][1]}</b>.`).join(" "),
    elements: deux.map((x) => ({ t: `${F[x]}, ${FENTE[x][0]} : ${FENTE[x][1]}`, p: 1, aide: x === "nez" ? "« mettre le lest », « mettre de la pâte », « alourdir le nez », « régler l'équilibre » : present. « accrocher l'élastique » ou « décorer » : absent." : `« ${x === "aile" ? "tenir l'aile" : "tenir le stabilisateur"} », « y glisser ${x === "aile" ? "l'aile" : "le stabilisateur"} » : present. L'autre pièce à la place : absent.` }))
  });
  const qSurface = (b, c) => { const S = (b * c) / 100;
    return {
      enonce: "Calcule la surface de cette aile rectangulaire, en cm².",
      fig: figAile(b, c, "surface = ? cm²", true),
      ia: `Une aile rectangulaire vue de dessus : envergure (sa longueur, d'un bout à l'autre) ${N2(b)} mm ; corde (sa largeur) ${N2(c)} mm. Calculer sa surface, en cm².`,
      corrige: `En cm : ${N2(b)} mm = ${N2(b / 10)} cm et ${N2(c)} mm = ${N2(c / 10)} cm. Surface = envergure × corde = ${N2(b / 10)} × ${N2(c / 10)} = <b>${N2(S)} cm²</b>. (Ou : ${N2(b)} × ${N2(c)} = ${N2(b * c)} mm² = ${N2(S)} cm².)`,
      elements: [
        { t: `Surface = envergure × corde, en cm : ${N2(b / 10)} × ${N2(c / 10)}`, p: 1, aide: `Le calcul ${N2(b / 10)} × ${N2(c / 10)}, ou ${N2(b)} × ${N2(c)} = ${N2(b * c)} mm² puis la conversion : present. ${N2(b)} × ${N2(c)} sans conversion : partiel. Envergure + corde : absent.` },
        { t: `Surface = ${N2(S)} cm²`, p: 1, aide: `${N2(S)} cm² : present. ${N2(b * c)} cm² (oubli de conversion) : absent. ${N2(b * c)} mm² juste mais pas converti en cm² : partiel. Sans unité : partiel.` }
      ]
    }; };

  // ---- le cahier des charges
  const qCdc = (env, lon, m) => { const ok = [env <= 210, lon <= 210, m <= 30], tout = ok.every(Boolean), Lb = ["envergure", "longueur", "masse"], V = [`${N2(env)} mm`, `${N2(lon)} mm`, `${N2(m)} g`], X = ["210 mm", "210 mm", "30 g"];
    const ART = ["l'envergure", "la longueur", "la masse"], ko = ART.filter((x, i) => !ok[i]), bons = ART.filter((x, i) => ok[i]);
    return {
      enonce: "Le planeur de l'équipe respecte-t-il le cahier des charges ? Justifie pour chaque exigence.",
      fig: figCdc(env, lon, m),
      ia: `Cahier des charges du planeur : envergure 210 mm au maximum ; longueur 210 mm au maximum ; masse 30 g au maximum, lest compris. Le planeur de l'équipe : envergure ${N2(env)} mm ; longueur ${N2(lon)} mm ; masse ${N2(m)} g, lest compris. Le planeur respecte-t-il le cahier des charges ? Justifier pour chaque exigence.`,
      corrige: Lb.map((x, i) => `${x[0].toUpperCase() + x.slice(1)} : ${V[i]} ${ok[i] ? "≤" : "&gt;"} ${X[i]}, ${ok[i] ? "conforme" : "<b>non conforme</b>"}.`).join(" ")
        + (tout ? " Les trois exigences sont respectées : le planeur <b>respecte</b> le cahier des charges." : ` Le planeur <b>ne respecte pas</b> le cahier des charges (${ko.join(" et ")}).`),
      elements: [
        { t: Lb.map((x, i) => `${x} ${V[i]} ${ok[i] ? "≤" : ">"} ${X[i]}`).join(" ; "), p: 1, aide: `Les trois comparaisons (une par exigence), justes : present. Une seule ou deux comparaisons écrites : partiel. Une comparaison fausse : partiel.` },
        { t: tout ? "Toutes les exigences sont respectées : le planeur est conforme" : `Non conforme : ${ko.join(" et ")} ${ko.length > 1 ? "dépassent" : "dépasse"} l'exigence${bons.length ? ` (${bons.join(" et ")} ${bons.length > 1 ? "sont conformes" : "est conforme"})` : ""}`, p: 1, aide: tout ? "« conforme », « il respecte le cahier des charges » : present. « non conforme » : absent." : `« non conforme » en nommant ${ko.join(" et ")} : present. « non conforme » sans dire pourquoi : partiel. « conforme » : absent.` }
      ]
    }; };
  const MOTS = { besoin: "le besoin", fonction: "une fonction", exigence: "une exigence" };
  const PHRASES = { besoin: ["Un planeur lancé à la main, qui va le plus loin possible"], fonction: ["Rester stable en vol", "Résister au lancer", "Planer"], exigence: ["Masse de 30 g au maximum", "Envergure de 210 mm au maximum", "Longueur de 210 mm au maximum"] };
  const qMots = (ordre, k) => { const P = ordre.map((x, i) => [NUM[i], PHRASES[x][x === "besoin" ? 0 : k % PHRASES[x].length], x]);
    return {
      enonce: `Pour chaque phrase, dis si c'est le besoin, une fonction ou une exigence du planeur.`,
      fig: figCartes(P),
      ia: `Trois phrases sur le planeur du projet : ${P.map((p) => `${p[0]} « ${p[1]} »`).join(" ; ")}. Pour chaque phrase, dire si c'est le besoin, une fonction ou une exigence du planeur. Rappel du cours : le besoin = ce à quoi le produit doit servir ; une fonction = ce que le produit doit faire ; une exigence = une fonction avec un chiffre qu'on peut vérifier.`,
      corrige: P.map((p) => `${p[0]} « ${p[1]} » : <b>${MOTS[p[2]]}</b>${p[2] === "besoin" ? " (ce à quoi le planeur doit servir)" : p[2] === "fonction" ? " (ce que le planeur doit faire)" : " (une fonction avec un chiffre qu'on peut vérifier)"}.`).join(" "),
      elements: P.map((p) => ({ t: `${p[0]} : ${MOTS[p[2]]}`, p: 1, aide: `« ${p[2]} » : present. Un autre mot (${Object.keys(MOTS).filter((x) => x !== p[2]).join(" ou ")}) : absent. « contrainte » : absent.` }))
    }; };
  const qMasses = (M, max) => { const t = M.reduce((a, x) => a + x[1], 0), ok = t <= max;
    return {
      enonce: "Calcule la masse totale du planeur. Respecte-t-il l'exigence de masse ?",
      fig: figMasses(M, max),
      ia: `Les masses du planeur : ${M.map((x) => `${x[0]} ${N2(x[1])} g`).join(" ; ")}. Exigence du cahier des charges : masse ${max} g au maximum, lest compris. Calculer la masse totale du planeur. Respecte-t-il l'exigence de masse ?`,
      corrige: `Masse totale = ${M.map((x) => N2(x[1])).join(" + ")} = <b>${N2(t)} g</b>. ${N2(t)} g ${ok ? "≤" : "&gt;"} ${max} g : l'exigence ${ok ? "<b>est respectée</b>" : "<b>n'est pas respectée</b>"}.`,
      elements: [
        { t: `Masse totale = ${M.map((x) => N2(x[1])).join(" + ")} = ${N2(t)} g`, p: 1, aide: `${N2(t)} g avec l'addition des ${M.length} masses : present. Le lest oublié (${N2(t - M[M.length - 1][1])} g) : absent. Résultat juste sans calcul : partiel. Sans unité : partiel.` },
        { t: `${N2(t)} g ${ok ? "≤" : ">"} ${max} g : ${ok ? "l'exigence est respectée" : "l'exigence n'est pas respectée"}`, p: 1, aide: `La conclusion juste avec la comparaison à ${max} g : present. Conclusion juste sans comparaison : partiel. Conclusion cohérente avec une masse fausse écrite juste avant : present (erreur reportée).` }
      ]
    }; };

  // ---- l'atelier 3D
  const qEsquisse = (L) => ({
    enonce: "Dans l'atelier 3D, les traits bleus de cette esquisse ne sont pas encore définis. Quelle cote manque-t-il ? Que veut dire « tous les traits sont noirs » ?",
    fig: figEsquisse(L),
    ia: `Une esquisse dans l'atelier 3D (comme dans Onshape) : un rectangle qui part de l'origine. Une seule cote est posée : sa longueur, ${L} mm, sur le côté du bas. Le côté du bas est noir ; le côté du haut et les deux côtés verticaux sont bleus (pas encore définis). Quelle cote manque-t-il ? Que veut dire « tous les traits sont noirs » ?`,
    corrige: "Il manque la <b>cote de la hauteur</b> du rectangle (un côté vertical) : rien ne fixe encore la hauteur, l'esquisse peut se déformer. Quand tous les traits sont noirs, l'esquisse est <b>entièrement définie</b> : elle ne peut plus se déformer, chaque dimension est fixée.",
    elements: [
      { t: "Il manque la cote de la hauteur (un côté vertical du rectangle)", p: 1, aide: "« la hauteur », « la largeur » (au sens du côté vertical), « une cote sur un côté vertical » : present. « une cote » sans dire laquelle : partiel. « la longueur » : absent (elle est déjà cotée)." },
      { t: "Traits noirs : l'esquisse est entièrement définie, elle ne peut plus se déformer", p: 1, aide: "« entièrement définie », « complètement cotée », « elle ne peut plus bouger / se déformer » : present. « elle est finie » seul : partiel. « elle est extrudée » ou « elle est imprimée » : absent." }
    ]
  });
  const qPlaque = (L, l, e) => { const mm3 = L * l * e, V = mm3 / 1000, m = V * 1.24;
    return {
      enonce: "Calcule le volume de cette plaque en cm³, puis sa masse.",
      fig: figPlaque(L, l, e),
      ia: `Une plaque en PLA, en forme de pavé : longueur ${N2(L)} mm, largeur ${N2(l)} mm, épaisseur ${N2(e)} mm. 1 cm³ de PLA pèse 1,24 g (1 cm³ = 1 000 mm³). Calculer le volume de la plaque en cm³, puis sa masse.`,
      corrige: `Volume = ${N2(L)} × ${N2(l)} × ${N2(e)} = ${N2(mm3)} mm³ = <b>${N2(V, 3)} cm³</b> (1 cm³ = 1 000 mm³). Masse = ${N2(V, 3)} × 1,24 = <b>${N2(m, 2)} g</b>.`,
      elements: [
        { t: `Volume = ${N2(L)} × ${N2(l)} × ${N2(e)} = ${N2(mm3)} mm³ = ${N2(V, 3)} cm³`, p: 1, aide: `${N2(V, 3)} cm³ avec le calcul : present. ${N2(mm3)} mm³ juste mais pas converti : partiel. ${N2(mm3)} cm³ (oubli de conversion) : absent. Résultat juste sans calcul : partiel.` },
        { t: `Masse = ${N2(V, 3)} × 1,24 = ${N2(m, 2)} g`, p: 1, aide: `${N2(m, 2)} g (ou ${N2(m, 1)} g) avec le calcul volume × 1,24 : present. Volume sur 1,24 : absent. Masse cohérente avec un volume faux écrit juste avant : present (erreur reportée). Sans unité : partiel.` }
      ]
    }; };
  const qFonctions = (o) => ({
    enonce: `Quelle fonction de l'atelier 3D a fait le trou ${o.trou} ? Et le coin arrondi ${o.conge} ?`,
    fig: figFonctions(o),
    ia: `Une plaque vue de dessus, faite dans l'atelier 3D (comme dans Onshape). ${o.trou} : un trou rond qui traverse la plaque. ${o.conge} : un coin arrondi. Quelle fonction de l'atelier 3D a fait le trou ${o.trou} ? Et le coin arrondi ${o.conge} ?`,
    corrige: `${o.trou} : une <b>esquisse</b> (un cercle) sur la face de la plaque, puis <b>Extruder</b> en enlevant la matière (« Supprimer », à travers tout). ${o.conge} : un <b>congé</b>.`,
    elements: [
      { t: `${o.trou} : une esquisse (un cercle), puis Extruder en enlevant la matière (Supprimer, à travers tout)`, p: 1, aide: "« extrusion qui enlève », « Extruder, Supprimer », « extrusion à travers tout » : present. « Extruder » seul : partiel. « perçage », « trou » (sans fonction de l'atelier) : partiel. « Congé » : absent." },
      { t: `${o.conge} : un congé`, p: 1, aide: "« congé » : present. « arrondi » ou « arrondir le coin » sans le mot congé : partiel. « chanfrein » : absent." }
    ]
  });

  // ---- l'impression 3D
  const qCouches = (e) => { const n = Math.round(e / 0.2);
    return {
      enonce: `L'imprimante dépose des couches de 0,2 mm. Combien de couches faut-il pour cette pièce de ${N2(e)} mm d'épaisseur ?`,
      fig: figCouches(e),
      ia: `L'imprimante 3D fabrique une pièce couche par couche ; chaque couche fait 0,2 mm d'épaisseur. La pièce fait ${N2(e)} mm d'épaisseur. Combien de couches faut-il ?`,
      corrige: `Nombre de couches = ${fr("épaisseur de la pièce", "épaisseur d'une couche")} = ${fr(N2(e) + " mm", "0,2 mm")} = <b>${n} couches</b>.`,
      elements: [
        { t: `Nombre de couches = ${N2(e)} sur 0,2`, p: 1, aide: `Le calcul ${N2(e)} sur 0,2 : present. ${N2(e)} × 0,2 : absent. Compter couche par couche (0,2 ; 0,4 ; …) jusqu'à ${N2(e)} : present.` },
        { t: `${n} couches`, p: 1, aide: `${n} : present. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  const qPose = (e) => ({
    enonce: `Pour imprimer cette aile de ${N2(e)} mm d'épaisseur, choisis-tu la position A ou la position B ? Pourquoi ?`,
    fig: figPose(e),
    ia: `Deux façons de poser une aile de ${N2(e)} mm d'épaisseur sur le plateau de l'imprimante 3D : A, à plat, toute sa grande face sur le plateau ; B, debout, posée sur sa tranche. Quelle position choisir pour l'imprimer, et pourquoi ?`,
    corrige: "Position <b>A, à plat</b> : toute la grande face colle au plateau, la pièce ne peut pas bouger ni se décoller, et il ne faut pas de support. Debout (B), la lame ne tiendrait que par sa tranche : elle risque de se décoller ou de tomber pendant l'impression.",
    elements: [
      { t: "Position A, à plat", p: 1, aide: "« A », « à plat » : present. « B » : absent." },
      { t: "Toute la grande face colle au plateau : la pièce tient, elle ne se décolle pas (debout, elle ne tiendrait que par sa tranche)", p: 1, aide: "Une raison juste : la pièce colle bien / tient / ne tombe pas / ne se décolle pas, ou c'est plus rapide et sans support : present. « C'est plus facile » sans raison : partiel. Une raison fausse : absent." }
    ]
  });
  const qVolumes = (V) => { const t = V.reduce((a, x) => a + x[1], 0), m = t * 1.24;
    return {
      enonce: "Calcule la masse du planeur, sans le lest.",
      fig: figVolumes(V),
      ia: `L'atelier 3D donne le volume de chaque pièce du planeur : ${V.map((x) => `${x[0]} ${N2(x[1])} cm³`).join(" ; ")}. 1 cm³ de PLA pèse 1,24 g. Calculer la masse du planeur, sans le lest.`,
      corrige: `Volume total = ${V.map((x) => N2(x[1])).join(" + ")} = ${N2(t)} cm³. Masse = ${N2(t)} × 1,24 = <b>${N2(m, 1)} g</b>.`,
      elements: [
        { t: `Volume total = ${V.map((x) => N2(x[1])).join(" + ")} = ${N2(t)} cm³`, p: 1, aide: `${N2(t)} cm³ avec l'addition : present. Une pièce oubliée : absent. Additionner les masses de chaque pièce (chaque volume × 1,24) : present.` },
        { t: `Masse = ${N2(t)} × 1,24 = ${N2(m, 1)} g`, p: 1, aide: `${N2(m, 1)} g (ou ${N2(m, 2)} g) avec le calcul × 1,24 : present. Volume sur 1,24 : absent. Masse cohérente avec un volume faux écrit juste avant : present (erreur reportée). Sans unité : partiel.` }
      ]
    }; };

  // ---- la forme de l'aile
  const qCharge = (m, b, c) => { const S = (b * c) / 100, q = m / S;
    return {
      enonce: `Le planeur qui porte cette aile pèse ${N2(m)} g. Calcule sa charge alaire, en g/cm².`,
      fig: figAile(b, c, `le planeur pèse ${N2(m)} g`),
      ia: `Une aile rectangulaire vue de dessus : envergure ${N2(b)} mm ; corde ${N2(c)} mm. Le planeur qui porte cette aile pèse ${N2(m)} g. Calculer sa charge alaire, en g/cm² (charge alaire = masse sur surface de l'aile).`,
      corrige: `Surface = ${N2(b / 10)} cm × ${N2(c / 10)} cm = ${N2(S)} cm². Charge alaire = ${fr("masse", "surface de l'aile")} = ${fr(N2(m), N2(S))} = <b>${N2(q, 2)} g/cm²</b>. Plus elle est petite, plus le planeur peut voler lentement sans tomber.`,
      elements: [
        { t: `Surface de l'aile = ${N2(b / 10)} × ${N2(c / 10)} = ${N2(S)} cm²`, p: 1, aide: `${N2(S)} cm² : present. ${N2(b * c)} (mm², sans conversion) : partiel.` },
        { t: `Charge alaire = ${N2(m)} sur ${N2(S)} = ${N2(q, 2)} g/cm²`, p: 1, aide: `${N2(q, 2)} g/cm² avec le calcul masse sur surface : present. Surface sur masse : absent. Charge cohérente avec une surface fausse écrite juste avant : present (erreur reportée). Sans unité : partiel.` }
      ]
    }; };
  const qAllongement = (A, B) => { const a1 = A[0] / A[1], a2 = B[0] / B[1], g = a1 > a2 ? 1 : 2;
    return {
      enonce: "Ces deux ailes ont la même surface. Calcule l'allongement de chacune. Laquelle freine le moins ?",
      fig: figDeuxAiles(A, B),
      ia: `Deux ailes rectangulaires de même surface, vues de dessus. Aile 1 : envergure ${A[0]} mm, corde ${A[1]} mm. Aile 2 : envergure ${B[0]} mm, corde ${B[1]} mm. Calculer l'allongement de chaque aile (envergure sur corde). Laquelle freine le moins ?`,
      corrige: `Allongement = ${fr("envergure", "corde")} : aile 1, ${fr(A[0], A[1])} = <b>${N2(a1, 2)}</b> ; aile 2, ${fr(B[0], B[1])} = <b>${N2(a2, 2)}</b>. À surface égale, l'aile qui a le plus grand allongement, <b>l'aile ${g}</b> (la plus longue et la plus étroite), freine le moins : meilleure finesse.`,
      elements: [
        { t: `Allongements : aile 1, ${A[0]} sur ${A[1]} = ${N2(a1, 2)} ; aile 2, ${B[0]} sur ${B[1]} = ${N2(a2, 2)}`, p: 1, aide: `Les deux allongements justes : present. Un seul juste : partiel. Corde sur envergure : absent.` },
        { t: `L'aile ${g}, au plus grand allongement (la plus longue et la plus étroite), freine le moins`, p: 1, aide: `« l'aile ${g} » avec la justification (plus grand allongement, ou plus longue et plus étroite) : present. « l'aile ${g} » sans justification : partiel. L'autre aile : absent, sauf si c'est cohérent avec des allongements faux écrits juste avant.` }
      ]
    }; };
  const qCalage = (trop) => ({
    enonce: `Ton planeur est bien équilibré (centre de gravité au bon endroit), mais ${trop ? "il monte en cloche à chaque lancer" : "il descend trop vite, le nez un peu bas"}. Que vérifies-tu ? Que changes-tu ?`,
    fig: figVol(trop ? "cloche" : "plonge"),
    ia: `Un planeur bien équilibré (centre de gravité au bon endroit) ${trop ? "monte en cloche à chaque lancer" : "descend trop vite, le nez un peu bas"}. Que faut-il vérifier, et que faut-il changer ?`,
    corrige: `On vérifie le <b>calage</b> : l'inclinaison de l'aile par rapport au stabilisateur. ${trop ? "Il monte en cloche : le calage est <b>trop grand</b> (l'avant de l'aile est trop relevé). On le <b>diminue</b> : la fente de l'aile doit moins pencher." : "Il plonge : le calage est <b>trop petit</b> (l'aile est presque à plat). On l'<b>augmente</b> : on relève un peu l'avant de l'aile."}`,
    elements: [
      { t: "Le calage : l'inclinaison de l'aile par rapport au stabilisateur", p: 1, aide: "« le calage », « l'inclinaison (l'angle) de l'aile », « la fente de l'aile » : present. « le centre de gravité » ou « le lest » : absent (l'énoncé dit qu'il est bien équilibré)." },
      { t: trop ? "Calage trop grand : le diminuer (moins relever l'avant de l'aile)" : "Calage trop petit : l'augmenter (relever un peu l'avant de l'aile)", p: 1, aide: trop ? "« diminuer le calage », « baisser l'avant de l'aile », « moins incliner l'aile » : present. « augmenter le calage » : absent." : "« augmenter le calage », « relever l'avant de l'aile », « incliner un peu plus l'aile » : present. « diminuer le calage » : absent." }
    ]
  });

  // ---- les lancers
  const qMoyenne = (L) => { const s = L.reduce((a, b) => a + b, 0), m = s / 3, e = Math.max(...L) - Math.min(...L);
    return {
      enonce: "Voici les trois lancers du même planeur. Calcule la distance moyenne, puis l'étendue.",
      fig: figTirs([["", L]], `Les trois lancers du même planeur, sur une règle en mètres : ${L.map((x) => N2(x) + " m").join(", ")}.`),
      ia: `Trois lancers du même planeur, par le même lanceur : ${L.map((x) => N2(x) + " m").join(" ; ")}. Calculer la distance moyenne, puis l'étendue (plus grande distance moins plus petite distance).`,
      corrige: `Moyenne = ${fr(L.map((x) => N2(x)).join(" + "), "3")} = ${fr(N2(s), "3")} = <b>${N2(m, 2)} m</b>. Étendue = ${N2(Math.max(...L))} − ${N2(Math.min(...L))} = <b>${N2(e, 2)} m</b>.`,
      elements: [
        { t: `Moyenne = (${L.map((x) => N2(x)).join(" + ")}) sur 3 = ${N2(m, 2)} m`, p: 1, aide: `${N2(m, 2)} m (arrondi à 0,1 près accepté) avec le calcul : present. La somme ${N2(s)} m sans diviser par 3 : absent. Résultat juste sans calcul : partiel.` },
        { t: `Étendue = ${N2(Math.max(...L))} − ${N2(Math.min(...L))} = ${N2(e, 2)} m`, p: 1, aide: `${N2(e, 2)} m : present. Sans unité : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  const qEcart = (v1, v2) => { const g = v2 - v1, e = (100 * Math.abs(g)) / v1;
    return {
      enonce: "Calcule l'écart relatif de la version 2 par rapport à la version 1, en %.",
      fig: figBarres(v1, v2),
      ia: `Distance moyenne de la version 1 d'un planeur : ${N2(v1)} m. Distance moyenne de la version 2 : ${N2(v2)} m. Calculer l'écart relatif de la version 2 par rapport à la version 1, en % (la référence est la version 1).`,
      corrige: `Écart relatif = ${fr("| V2 − V1 |", "V1")} × 100 = ${fr(`| ${N2(v2)} − ${N2(v1)} |`, N2(v1))} × 100 = ${fr(N2(Math.abs(g)), N2(v1))} × 100 = <b>${N2(e, 1)} %</b> (la version 2 va ${N2(e, 1)} % plus loin).`,
      elements: [
        { t: `Écart relatif = | ${N2(v2)} − ${N2(v1)} | sur ${N2(v1)}, fois 100 (la référence est V1)`, p: 1, aide: `Le calcul avec V1 = ${N2(v1)} au dénominateur : present. Avec V2 au dénominateur (${N2((100 * Math.abs(g)) / v2, 1)} %) : absent. Le gain ${N2(Math.abs(g))} m seul, sans pourcentage : partiel.` },
        { t: `Écart relatif = ${N2(e, 1)} %`, p: 1, aide: `${N2(e, 1)} % : present. ${N2(Math.abs(g) / v1, 3)} (sans le × 100) : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  const qGain = (m1, m2, et) => { const g = m2 - m1, net = g > et;
    return {
      enonce: "La version 2 est-elle vraiment meilleure que la version 1 ? Compare le gain à la variation d'un lancer à l'autre.",
      fig: figGain(m1, m2, et),
      ia: `Distance moyenne de la version 1 : ${N2(m1)} m. Distance moyenne de la version 2 : ${N2(m2)} m. D'un lancer à l'autre, le même planeur varie d'environ ${N2(et)} m. La version 2 est-elle vraiment meilleure ? Comparer le gain (V2 − V1) à cette variation.`,
      corrige: `Gain = ${N2(m2)} − ${N2(m1)} = <b>${N2(g)} m</b>. ${net ? `${N2(g)} m &gt; ${N2(et)} m : le gain est plus grand que la variation d'un lancer à l'autre, la version 2 est <b>vraiment meilleure</b>.` : `${N2(g)} m &lt; ${N2(et)} m : le gain est plus petit que la variation d'un lancer à l'autre : <b>on ne peut pas dire</b> que la version 2 est meilleure ; il faut d'autres lancers.`}`,
      elements: [
        { t: `Gain = ${N2(m2)} − ${N2(m1)} = ${N2(g)} m`, p: 1, aide: `${N2(g)} m : present. Sans unité : partiel. Un écart relatif en % au lieu du gain : partiel.` },
        { t: net ? `${N2(g)} m > ${N2(et)} m : la version 2 est vraiment meilleure` : `${N2(g)} m < ${N2(et)} m : on ne peut pas dire que la version 2 est meilleure (il faut d'autres lancers)`, p: 1, aide: net ? `« oui », « vraiment meilleure » avec la comparaison ${N2(g)} m > ${N2(et)} m : present. « oui » sans comparaison : partiel. « non » : absent.` : `« on ne peut pas savoir », « pas vraiment », « non » avec la comparaison ${N2(g)} m < ${N2(et)} m : present. Sans comparaison : partiel. « oui, elle est meilleure car ${N2(m2)} > ${N2(m1)} » : absent.` }
      ]
    }; };

  // ---- la démarche
  const CHANGES = ["l'aile, plus longue", "le lest, 2 g de plus", "la dérive, plus grande", "le stabilisateur, plus large", "le nez, plus long"];
  const qUneChose = (L, mieux) => ({
    enonce: `Entre la version 1 et la version 2, l'équipe a changé plusieurs choses. Peut-elle dire ce qui a ${mieux ? "amélioré" : "dégradé"} le vol ? Pourquoi ?`,
    fig: figChangements(L, mieux ? "la version 2 vole plus loin" : "la version 2 vole moins loin"),
    ia: `Le carnet d'essais d'une équipe. Entre la version 1 et la version 2 de son planeur, elle a changé : ${L.join(" ; ")}. Résultat : la version 2 vole ${mieux ? "plus" : "moins"} loin. L'équipe peut-elle dire ce qui a ${mieux ? "amélioré" : "dégradé"} le vol ? Pourquoi ?`,
    corrige: `<b>Non</b> : ${L.length} choses ont changé en même temps, on ne peut pas savoir laquelle a ${mieux ? "amélioré" : "dégradé"} le vol (ou si l'une a aidé et l'autre gêné). Il faut <b>changer une seule chose à la fois</b>.`,
    elements: [
      { t: "Non, on ne peut pas savoir quelle modification a joué", p: 1, aide: "« non », « on ne sait pas », « impossible à dire » : present. « oui, c'est l'aile » (ou une autre pièce) : absent." },
      { t: "Plusieurs choses ont changé en même temps : il faut n'en changer qu'une à la fois", p: 1, aide: "La raison (plusieurs modifications à la fois) ou la règle (une seule modification à la fois) : present. « il faut d'autres lancers » seul : partiel." }
    ]
  });
  const qBoucle = (cachees) => ({
    enonce: "Complète les étapes cachées de la boucle d'amélioration.",
    fig: figBoucle(cachees),
    ia: `La démarche d'amélioration d'un objet technique, en boucle : ${BOUCLE.map((b, i) => (cachees.includes(i) ? "[étape cachée]" : b.toLowerCase())).join(", puis ")}, puis on recommence. Donner les étapes cachées.`,
    corrige: `La boucle : ${BOUCLE.map((b, i) => (cachees.includes(i) ? `<b>${b.toLowerCase()}</b>` : b.toLowerCase())).join(" → ")} → et on recommence.`,
    elements: cachees.map((i) => ({ t: `Étape cachée : ${BOUCLE[i].toLowerCase()}`, p: 1, aide: `« ${BOUCLE[i].toLowerCase()} » : present. Un synonyme clair (${["dessiner, imaginer", "imprimer, construire", "tester, lancer", "observer, comprendre les résultats", "modifier, corriger"][i]}) : present. Une autre étape de la boucle à cette place : absent.` }))
  });
  const qCarnet = (d1, d2) => ({
    enonce: "Cette équipe dit : « la version 2 est meilleure ». Sa comparaison est-elle juste ? Pourquoi ?",
    fig: figCarnet(d1, d2),
    ia: `Le carnet d'essais d'une équipe. Version 1 : lancée par le lanceur A, debout sur la ligne de départ : ${N2(d1)} m. Version 2 : lancée par le lanceur B, debout sur une chaise : ${N2(d2)} m. L'équipe dit : « la version 2 est meilleure ». Sa comparaison est-elle juste ? Pourquoi ?`,
    corrige: "<b>Non</b> : le lanceur et l'endroit du lancer (la hauteur de départ) ont changé en même temps que le planeur. Pour comparer de façon juste, on garde <b>le même lanceur, le même geste et la même ligne de départ</b> : seul le planeur doit changer.",
    elements: [
      { t: "Non, la comparaison n'est pas juste", p: 1, aide: "« non », « pas juste », « on ne peut pas comparer » : present. « oui » : absent." },
      { t: "Le lanceur et l'endroit du lancer ont changé : seul le planeur doit changer (même lanceur, même ligne de départ)", p: 1, aide: "Le lanceur différent ET la chaise (hauteur de départ différente) : present. Une seule des deux raisons : partiel. « il faut plus de lancers » seul : partiel." }
    ]
  });

  // ------------------------------------------------------------ les trois champs hors planeur (28 décembre 2026)
  // Mêmes dessins et mêmes mots que les séries « Capteur, seuil et programme », « Matériaux et structures », « Du besoin à la solution ».
  // ---- information : le capteur et son signal, le seuil, le programme en blocs
  const SIGNAUX = [["Un capteur de température", "B", "la température peut valoir 24, 25, 26,5 °C…"], ["Un bouton poussoir", "A", "il est appuyé, ou il ne l'est pas"],
    ["Un capteur de niveau d'eau", "B", "le niveau peut valoir 36, 37, 38,5 cm…"], ["Un capteur qui dit si une porte est ouverte ou fermée", "A", "la porte est ouverte, ou elle est fermée"],
    ["Un capteur à ultrasons, qui mesure une distance", "B", "la distance peut valoir 7, 12, 15,5 cm…"]];
  const qSignal = (i) => { const [nom, d, pq] = SIGNAUX[i], tor = d === "A";
    return {
      enonce: `${nom} envoie un signal à la carte. Ce signal ressemble-t-il au dessin A ou au dessin B ? Pourquoi ?`,
      fig: D2F("signaux"),
      ia: `Deux dessins de signaux en fonction du temps. Dessin A : un signal qui n'a que deux niveaux, 0 ou 1 (tout ou rien). Dessin B : un signal qui prend beaucoup de valeurs et varie peu à peu (une mesure). ${nom} envoie un signal à la carte. Ce signal ressemble-t-il au dessin A ou au dessin B ? Pourquoi ?`,
      corrige: tor ? `Au <b>dessin A</b> : c'est un signal <b>tout ou rien</b>, il n'a que deux valeurs, 0 ou 1 (${pq}).` : `Au <b>dessin B</b> : c'est une <b>mesure</b>, le signal prend beaucoup de valeurs (${pq}).`,
      elements: [
        { t: `Le dessin ${d}`, p: 1, aide: `« ${d} » : present. L'autre dessin : absent. Si l'élève ne nomme pas le dessin mais décrit sans erreur le bon signal (${tor ? "deux valeurs seulement, 0 ou 1" : "une valeur qui change peu à peu"}) : present.` },
        tor ? { t: "Tout ou rien : deux valeurs seulement, 0 ou 1", p: 1, aide: "« tout ou rien », « 0 ou 1 », « oui ou non », « deux valeurs », « deux états », « logique », « binaire » : present. Une raison fausse ou pas de raison : absent." }
          : { t: "Une mesure : le signal prend beaucoup de valeurs", p: 1, aide: "« une mesure », « beaucoup de valeurs », « une valeur qui change peu à peu », « un nombre », « analogique » : present. Une raison fausse ou pas de raison : absent." }
      ]
    }; };
  const qSeuil = (nuit, jour) => { const mil2 = (nuit + jour) / 2;
    return {
      enonce: "La lampe doit s'allumer la nuit, jamais le jour. Le programme dit : « si la lumière est plus petite que le seuil, allumer la lampe ». Propose un seuil qui convient, et explique ton choix.",
      fig: D2F("regleSeuil", [[nuit, "la nuit"], [jour, "le jour"]]),
      ia: `Une règle graduée de 0 à 1 023 : ce que lit le capteur de lumière. La nuit, il donne ${N2(nuit)}. Le jour, il donne ${N2(jour)}. La lampe doit s'allumer la nuit, jamais le jour. Le programme dit : « si la lumière est plus petite que le seuil, allumer la lampe ». Proposer un seuil qui convient, et expliquer ce choix.`,
      corrige: `Le seuil doit être <b>entre ${N2(nuit)} et ${N2(jour)}</b> : par exemple <b>${N2(mil2)}</b>, au milieu. La nuit, ${N2(nuit)} est plus petit que le seuil : la lampe s'allume. Le jour, ${N2(jour)} est plus grand : elle reste éteinte.`,
      elements: [
        { t: `Un seuil entre ${N2(nuit)} et ${N2(jour)} (par exemple ${N2(mil2)})`, p: 1, aide: `Tout nombre entre ${N2(nuit)} et ${N2(jour)}, sans les atteindre : present. ${N2(nuit)} ou ${N2(jour)} exactement : partiel. Un nombre plus petit que ${N2(nuit)} ou plus grand que ${N2(jour)} : absent.` },
        { t: "Il est entre la valeur de la nuit et celle du jour : la nuit, la lumière est sous le seuil ; le jour, elle est au-dessus", p: 1, aide: `« entre les deux valeurs », « au milieu », « plus grand que ${N2(nuit)} et plus petit que ${N2(jour)} », ou la vérification des deux cas (la nuit la lampe s'allume, le jour non) : present. Un seul des deux cas vérifié : partiel. Pas d'explication : absent.` }
      ]
    }; };
  const qRepeter = (n, d) => ({
    enonce: "Le robot exécute ce programme une fois. Quelle distance a-t-il parcourue à la fin ?",
    fig: D2F("blocs", [[`répéter ${n} fois`, "boucle", 0], [`avancer de ${d} cm`, "act", 1], ["tourner à droite", "act", 1]]),
    ia: `Un programme en blocs pour un robot. Le bloc « répéter ${n} fois » contient deux blocs : « avancer de ${d} cm », puis « tourner à droite ». Le robot exécute ce programme une fois. Quelle distance a-t-il parcourue à la fin ?`,
    corrige: `La boucle fait ${n} fois « avancer de ${d} cm » : ${n} × ${d} = <b>${N2(n * d)} cm</b>. Tourner ne fait pas avancer.`,
    elements: [
      { t: `${n} × ${d} : le bloc « avancer » est fait ${n} fois`, p: 1, aide: `Le calcul ${n} × ${d}, ou ${d} ajouté ${n} fois : present. ${n} + ${d} : absent. ${d} seul (le bloc compté une seule fois) : absent.` },
      { t: `${N2(n * d)} cm`, p: 1, aide: `${N2(n * d)} cm, ou ${N2(n * d / 100)} m : present. Sans unité : partiel. Résultat juste sans calcul : partiel.` }
    ]
  });
  // ---- structures : traction, compression, flexion ; la diagonale ; la masse d'une pièce
  const EFFORTS = {
    traction: ["en traction", "on tire dessus, elle s'allonge", "Elle s'allonge (on tire dessus)", "deux flèches, une à chaque bout, qui s'éloignent de la barre : on tire sur les deux bouts", "« elle s'allonge », « elle s'étire », « elle s'étend » : present. « on tire dessus » seul (c'est écrit sous le dessin) : partiel."],
    compression: ["en compression", "on pousse dessus dans sa longueur, elle se raccourcit", "Elle se raccourcit (on pousse dessus)", "deux flèches, une à chaque bout, qui pointent vers la barre : on pousse sur les deux bouts", "« elle se raccourcit », « elle s'écrase », « elle se tasse » : present. « on pousse dessus » seul (c'est écrit sous le dessin) : partiel."],
    flexion: ["en flexion", "on appuie au milieu, entre deux appuis, et elle plie", "Elle plie (on appuie au milieu, entre deux appuis)", "la barre est posée sur deux appuis, et une flèche appuie dessus au milieu, vers le bas", "« elle plie », « elle se courbe », « elle fléchit », « elle s'affaisse au milieu » : present. « on appuie au milieu » seul (c'est écrit sous le dessin) : partiel."]
  };
  const qEffort = (k) => { const [nom, effet, court, vu, mots] = EFFORTS[k];
    return {
      enonce: "Les flèches rouges montrent les forces. Comment cette barre travaille-t-elle : en traction, en compression ou en flexion ? Que lui arrive-t-il ?",
      fig: D2F("effort", k),
      ia: `Dessin d'une barre et des forces qu'elle reçoit (flèches rouges) : ${vu}. Comment cette barre travaille-t-elle : en traction, en compression ou en flexion ? Que lui arrive-t-il ?`,
      corrige: `La barre travaille <b>${nom}</b> : ${effet}.`,
      elements: [
        { t: `Elle travaille ${nom}`, p: 1, aide: `« ${k} » : present. Un autre mot (${Object.keys(EFFORTS).filter((x) => x !== k).join(", ")}, torsion) : absent.` },
        { t: court, p: 1, aide: `${mots} Un effet qui va avec un autre effort : absent. Pas d'effet donné : absent.` }
      ]
    }; };
  const qCadre = () => ({
    enonce: "Les deux cadres sont faits des mêmes barres, tenues par des vis qui les laissent tourner. On pousse sur le côté : le cadre A se couche, le cadre B tient. Qu'a-t-on ajouté au cadre B ? Pourquoi tient-il ?",
    fig: D2F("cadres", { b: "B : il tient", alt: "Deux cadres poussés sur le côté. A : quatre barres articulées, le cadre se couche. B : le même cadre avec une barre de plus, il garde sa forme." }),
    ia: "Deux cadres carrés, faits de quatre barres articulées (elles peuvent tourner autour des vis), poussés sur le côté par une force (flèche rouge). Cadre A : il se couche, il devient un losange. Cadre B : le même cadre avec une barre de plus, en diagonale (dessinée en orange) : il garde sa forme. Qu'a-t-on ajouté au cadre B ? Pourquoi tient-il ?",
    corrige: "On a ajouté une <b>barre en diagonale</b>. Elle coupe le carré en <b>deux triangles</b> : pour déformer un triangle, il faudrait changer la longueur d'une barre. C'est pour cela que les ponts, les grues et les pylônes sont faits de triangles.",
    elements: [
      { t: "Une barre en diagonale", p: 1, aide: "« une diagonale », « une barre en travers », « une barre en biais », « la barre orange » : present. « une barre de plus » sans dire où : partiel." },
      { t: "Elle dessine des triangles, et un triangle ne se déforme pas", p: 1, aide: "L'idée du triangle (« ça fait des triangles », « un triangle garde sa forme », « un triangle est indéformable ») : present. « c'est plus solide », « elle bloque le cadre », « il y a plus de barres », sans l'idée du triangle : partiel." }
    ]
  });
  const MATIERES = { alu: ["en aluminium", 2.7], acier: ["en acier", 7.8], PLA: ["en PLA", 1.24], pin: ["en bois de pin", 0.5] };   // les mêmes que SIP.D2.MAT : la masse de 1 cm³, en g
  const qMasse = (V, k) => { const [nom, rho] = MATIERES[k], m = Math.round(V * rho * 100) / 100;
    return {
      enonce: "Calcule la masse de cette pièce.",
      fig: D2F("piece", V, k),
      ia: `Une pièce de volume ${N2(V)} cm³, ${nom}. Un cube de 1 cm³ de cette matière pèse ${N2(rho)} g (sa masse volumique est ${N2(rho)} g/cm³). Calculer la masse de la pièce.`,
      corrige: `Masse = volume × masse de 1 cm³ = ${N2(V)} × ${N2(rho)} = <b>${N2(m)} g</b>.`,
      elements: [
        { t: `Masse = volume × masse de 1 cm³ = ${N2(V)} × ${N2(rho)}`, p: 1, aide: `Le produit ${N2(V)} × ${N2(rho)} : present. Une division ou une addition des deux nombres : absent.` },
        { t: `${N2(m)} g`, p: 1, aide: `${N2(m)} g : present. Sans unité ou unité fausse (cm³, kg) : partiel. Résultat juste sans calcul : partiel.` }
      ]
    }; };
  // ---- innovation : besoin, fonction, solution ; amélioration ou rupture ; choisir avec des notes
  const PROJETS = [
    [["aller au lycée", "sans polluer"], ["transporter", "une personne"], ["une trottinette", "électrique"]],
    [["boire frais", "toute la journée"], ["garder l'eau", "au froid"], ["une gourde", "à double paroi"]],
    [["lire le soir sans", "gêner les autres"], ["éclairer", "seulement la page"], ["une petite lampe", "à pince"]]
  ];
  // P : le projet [besoin, fonction, solution] ; ordre : ce que portent les cartes A, B, C (0 le besoin, 1 la fonction, 2 la solution)
  const qCartes = (P, ordre) => { const C = PROJETS[P], L = (x) => "ABC"[ordre.indexOf(x)], dit = (x) => C[x].join(" ");
    return {
      enonce: "Ces trois cartes parlent du même projet. Laquelle donne le besoin ? Laquelle donne la fonction ? Laquelle donne la solution ?",
      fig: D2F("etapes", ordre.map((x, j) => ["ABC"[j]].concat(C[x])), { h: 58, sans: 1, alt: `Trois cartes. ${ordre.map((x, j) => `${"ABC"[j]} : ${dit(x)}`).join(". ")}.` }),
      ia: `Trois cartes parlent du même projet. ${ordre.map((x, j) => `Carte ${"ABC"[j]} : « ${dit(x)} »`).join(". ")}. Laquelle donne le besoin (ce que veut la personne) ? Laquelle donne la fonction (ce que l'objet doit faire) ? Laquelle donne la solution (l'objet choisi) ?`,
      corrige: `Le <b>besoin</b>, ce que veut la personne : la carte <b>${L(0)}</b> (« ${dit(0)} »). La <b>fonction</b>, ce que l'objet doit faire : la carte <b>${L(1)}</b> (« ${dit(1)} »). La <b>solution</b>, l'objet choisi : la carte <b>${L(2)}</b> (« ${dit(2)} »).`,
      elements: [
        { t: `Le besoin : la carte ${L(0)} (« ${dit(0)} »)`, p: 1, aide: `La carte ${L(0)} pour le besoin, ou sa phrase recopiée : present. Une autre carte : absent.` },
        { t: `La fonction : la carte ${L(1)} ; la solution : la carte ${L(2)}`, p: 1, aide: `Fonction = ${L(1)} et solution = ${L(2)} (lettres ou phrases recopiées) : present. Une seule des deux juste : partiel. Les deux inversées : absent.` }
      ]
    }; };
  // les mêmes paires que SIP.D2.PAIRES (les textes écrits sous les dessins) ; 1 : une rupture, 0 : une amélioration
  const AVANT_APRES = { telephone: [1, "le téléphone à fil", "le téléphone portable"], lumiere: [1, "la bougie", "l'ampoule électrique"], courrier: [1, "la lettre par la poste", "le courriel"],
    batterie: [0, "un téléphone", "le même, meilleure batterie", " Sur le dessin d'après, la batterie porte un signe « + »."], velo: [0, "un vélo", "le même vélo, plus léger", " Sur le dessin d'après, il est écrit « −2 kg »."] };
  const qRupture = (k) => { const [rup, av, ap, plus = ""] = AVANT_APRES[k];
    return {
      enonce: "Regarde l'avant et l'après. Ce changement est-il une amélioration ou une innovation de rupture ? Pourquoi ?",
      fig: D2F("avantApres", k),
      ia: `Deux dessins reliés par une flèche. Avant : ${av}. Après : ${ap}.${plus} Ce changement est-il une amélioration ou une innovation de rupture ? Pourquoi ?`,
      corrige: rup ? "C'est une <b>innovation de rupture</b> : le besoin reste le même, mais la façon d'y répondre est <b>toute nouvelle</b>, et l'ancien produit finit par disparaître."
        : "C'est une <b>amélioration</b> : c'est <b>le même produit</b>, rendu un peu meilleur sur un point.",
      elements: rup ? [
        { t: "Une innovation de rupture", p: 1, aide: "« rupture », « innovation de rupture » : present. « amélioration » : absent. « invention » ou « innovation » sans le mot rupture : partiel." },
        { t: "Le même besoin, mais une façon toute nouvelle d'y répondre : l'ancien produit est remplacé", p: 1, aide: "« on ne s'y prend plus du tout pareil », « c'est un objet tout nouveau », « il remplace l'ancien », « ça change la façon de faire » : present. Pas de raison : absent." }
      ] : [
        { t: "Une amélioration", p: 1, aide: "« amélioration » : present. « rupture » : absent." },
        { t: "C'est le même produit, en un peu mieux sur un point", p: 1, aide: "« c'est le même objet », « on a seulement amélioré un point » (la batterie, la masse) : present. Pas de raison : absent." }
      ]
    }; };
  // Lg : les notes des solutions A, B, C sur trois critères ; un seul meilleur total
  const qNotes = (Lg) => { const tot = Lg.map((l) => l.reduce((a, b) => a + b, 0)), g = tot.indexOf(Math.max(...tot)), X = "ABC"[g];
    return {
      enonce: "L'équipe a noté ses trois solutions sur trois critères, de 1 (mauvais) à 5 (très bon). Calcule les trois totaux. Quelle solution garde-t-elle ?",
      fig: D2F("tableau", ["", "légèreté", "solidité", "prix", "total"], Lg.map((l, i) => ["solution " + "ABC"[i]].concat(l.map((x) => x + " sur 5"), "?")), { gauche: 1, w: [1.2, 1, 1, 1, 0.8] }),
      ia: `Un tableau de notes, de 1 (mauvais) à 5 (très bon), pour trois solutions et trois critères : légèreté, solidité, prix. ${Lg.map((l, i) => `Solution ${"ABC"[i]} : légèreté ${l[0]}, solidité ${l[1]}, prix ${l[2]}`).join(". ")}. La colonne « total » est à calculer. Calculer les trois totaux, puis dire quelle solution l'équipe garde.`,
      corrige: `Totaux : ${Lg.map((l, i) => `${"ABC"[i]} = ${l.join(" + ")} = ${tot[i]}`).join(" ; ")}. Le meilleur total est celui de la <b>solution ${X}</b> : c'est elle que l'équipe garde.`,
      elements: [
        { t: `Les trois totaux : A = ${tot[0]}, B = ${tot[1]}, C = ${tot[2]}`, p: 1, aide: "Les trois totaux justes : present. Deux justes sur trois : partiel. Un seul juste, ou aucun : absent." },
        { t: `La solution ${X} : elle a le plus grand total`, p: 1, aide: `« ${X} » : present. Une autre solution : absent.` }
      ]
    }; };
  // trois lignes de notes tirées au hasard, avec un seul meilleur total
  const notesAuHasard = (r) => { for (let k = 0; k < 60; k++) { const Lg = [0, 1, 2].map(() => [0, 1, 2].map(() => 1 + Math.floor(r() * 5))), tot = Lg.map((l) => l[0] + l[1] + l[2]).sort((a, b) => b - a); if (tot[0] > tot[1]) return Lg; } return [[4, 3, 2], [3, 5, 4], [2, 3, 3]]; };

  const Q2SI = [
    // ---------------------------------------------------------------- chaînes (début d'année)
    { id: "2si-chaines-1", notion: "2si-chaines", theme: "Chaînes · la fonction d'un composant", ...qComposant("capteur"), variante: (r) => qComposant(choix(r, ["carte", "ecran", "batterie", "pont", "moteur", "reducteur"])) },
    { id: "2si-chaines-2", notion: "2si-chaines", theme: "Chaînes · le pont en H",
      enonce: "Le pont en H (en orange) reçoit les ordres de la carte micro:bit. Que fait-il de l'énergie de la batterie ? Quelle est sa fonction ?",
      fig: DES("robot", { ici: "pont", ordres: true }),
      ia: "Dessin d'un robot roulant. Chaîne d'énergie, reliée par des traits épais : la batterie, le pont en H (en orange), le moteur, le réducteur, la roue. La carte micro:bit envoie ses ordres au pont en H (une flèche fine nommée « les ordres »). Que fait le pont en H de l'énergie de la batterie ? Quelle est sa fonction ?",
      corrige: "Sur ordre de la carte, le pont en H <b>laisse passer ou non</b> l'énergie de la batterie vers le moteur (et peut l'inverser pour changer le sens de rotation). Sa fonction : <b>Distribuer</b>.",
      elements: [
        { t: "Il laisse passer (ou non) l'énergie de la batterie vers le moteur, sur ordre de la carte", p: 1, aide: "« il envoie l'énergie au moteur quand la carte le demande », « il commande le moteur », « il donne ou coupe le courant au moteur » : present. « il transforme l'énergie » : absent. « il stocke l'énergie » : absent." },
        { t: "Fonction : Distribuer", p: 1, aide: "« Distribuer » : present. « Moduler » : present. « Convertir », « Alimenter », « Transmettre » : absent." }
      ] },
    { id: "2si-chaines-3", notion: "2si-chaines", theme: "Chaînes · le moteur",
      enonce: "Le moteur (en orange) convertit l'énergie. Quelle énergie reçoit-il ? Quelle énergie fournit-il au réducteur ?",
      fig: DES("robot", { ici: "moteur" }),
      ia: "Dessin d'un robot roulant. Chaîne d'énergie, reliée par des traits épais : la batterie, le pont en H, le moteur (en orange), le réducteur, la roue. Le moteur convertit l'énergie. Quelle forme d'énergie reçoit-il ? Quelle forme d'énergie fournit-il au réducteur ?",
      corrige: "Le moteur reçoit de l'<b>énergie électrique</b> (venue de la batterie, par le pont en H) et fournit de l'<b>énergie mécanique</b> (de rotation) au réducteur.",
      elements: [
        { t: "Il reçoit de l'énergie électrique", p: 1, aide: "« électrique », « le courant de la batterie » : present. « mécanique » : absent. « chimique » : absent (c'est la batterie qui la stocke)." },
        { t: "Il fournit de l'énergie mécanique (de rotation)", p: 1, aide: "« mécanique », « de rotation », « cinétique », « il fait tourner l'axe » : present. « électrique » : absent. « thermique » seule : absent." }
      ] },
    // ---------------------------------------------------------------- énergie (début d'année)
    { id: "2si-energie-1", notion: "2si-energie", theme: "Énergie · la puissance P = U × I", ...qPuissance(6, 1.5), variante: (r) => qPuissance(choix(r, [3.3, 5, 6, 9, 12]), choix(r, [0.5, 0.8, 1.2, 1.5, 2, 2.5])) },
    { id: "2si-energie-2", notion: "2si-energie", theme: "Énergie · E = P × t", ...qEnergie(60, 2.5), variante: (r) => qEnergie(choix(r, [20, 40, 60, 100, 150]), choix(r, [0.5, 1.5, 2, 2.5, 3, 4])) },
    { id: "2si-energie-3", notion: "2si-energie", theme: "Énergie · le rendement", ...qRendement(80, 60), variante: (r) => { const Pa = choix(r, [20, 40, 50, 80, 100, 200]), eta = choix(r, [0.5, 0.6, 0.7, 0.75, 0.8, 0.9]); return qRendement(Pa, Pa * eta); } },
    // ---------------------------------------------------------------- les forces et la finesse
    { id: "2si-forces-1", notion: "2si-forces", theme: "Forces · les nommer", ...qForces({ portance: "①", poids: "②", trainee: "③" }),
      variante: (r) => { const n = perm(r, NUM); return qForces({ portance: n[0], poids: n[1], trainee: n[2] }); } },
    { id: "2si-forces-2", notion: "2si-forces", theme: "Finesse · la calculer", ...qFinesse(1.5, 6), variante: (r) => qFinesse(choix(r, [1, 1.2, 1.5, 2]), choix(r, [4, 5, 7, 8])) },
    { id: "2si-forces-3", notion: "2si-forces", theme: "Finesse · la distance", ...qDistance(1.2, 7), variante: (r) => qDistance(choix(r, [1, 1.5, 1.8, 2]), choix(r, [4, 5, 6, 8])) },
    // ---------------------------------------------------------------- le centre de gravité
    { id: "2si-cg-1", notion: "2si-cg", theme: "Centre de gravité · en % de la corde", ...qCorde(90, 50, 30, 200),
      variante: (r) => { const c = choix(r, [40, 50]), p = choix(r, [10, 20, 30, 35, 50, 60]); return qCorde(choix(r, [80, 85, 90, 95]), c, p, choix(r, [190, 200, 210])); } },
    { id: "2si-cg-2", notion: "2si-cg", theme: "Centre de gravité · lire le vol", ...qVol("cabre"), variante: (r) => qVol(r() < 0.5 ? "cabre" : "pique") },
    { id: "2si-cg-3", notion: "2si-cg", theme: "Centre de gravité · le lest", ...qLest(2), variante: (r) => qLest(choix(r, [1, 2, 3])) },
    // ---------------------------------------------------------------- les pièces
    { id: "2si-pieces-1", notion: "2si-pieces", theme: "Pièces · à quoi elles servent", ...qPieces({ aile: "A", stab: "B", derive: "C", fus: "D" }, ["stab", "derive"]),
      variante: (r) => { const L = perm(r, ["A", "B", "C", "D"]), P = { aile: L[0], stab: L[1], derive: L[2], fus: L[3] }; return qPieces(P, perm(r, ["aile", "stab", "derive", "fus"]).slice(0, 2)); } },
    { id: "2si-pieces-2", notion: "2si-pieces", theme: "Pièces · les fentes et le nez", ...qFuselage({ aile: "①", stab: "②", nez: "③" }, ["aile", "nez"]),
      variante: (r) => { const n = perm(r, NUM), F = { aile: n[0], stab: n[1], nez: n[2] }; return qFuselage(F, perm(r, ["aile", "stab", "nez"]).slice(0, 2)); } },
    { id: "2si-pieces-3", notion: "2si-pieces", theme: "Aile · sa surface", ...qSurface(200, 45), variante: (r) => qSurface(choix(r, [160, 180, 200, 210]), choix(r, [40, 45, 50, 60])) },
    // ---------------------------------------------------------------- le cahier des charges
    { id: "2si-cdc-1", notion: "2si-cdc", theme: "Cahier des charges · conforme ?", ...qCdc(205, 198, 32),
      variante: (r) => { const env = choix(r, [190, 200, 205, 215, 220]), lon = choix(r, [185, 198, 206, 212]), m = choix(r, [24, 27, 29, 31, 33]); return qCdc(env, lon, m); } },
    { id: "2si-cdc-2", notion: "2si-cdc", theme: "Le besoin, une fonction, une exigence", ...qMots(["fonction", "exigence", "besoin"], 0),
      variante: (r) => qMots(perm(r, ["besoin", "fonction", "exigence"]), Math.floor(r() * 3)) },
    { id: "2si-cdc-3", notion: "2si-cdc", theme: "Cahier des charges · la masse", ...qMasses([["aile", 8], ["fuselage", 14], ["stabilisateur", 2], ["lest", 3]], 30),
      variante: (r) => qMasses([["aile", choix(r, [6, 7, 8, 9, 10])], ["fuselage", choix(r, [11, 12, 13, 14, 15, 17])], ["stabilisateur", choix(r, [1, 2])], ["lest", choix(r, [2, 3, 4])]], 30) },
    // ---------------------------------------------------------------- l'atelier 3D
    { id: "2si-cao-1", notion: "2si-cao", theme: "Atelier 3D · une esquisse définie", ...qEsquisse(60), variante: (r) => qEsquisse(choix(r, [40, 50, 60, 70, 80])) },
    { id: "2si-cao-2", notion: "2si-cao", theme: "Atelier 3D · volume et masse d'une pièce", ...qPlaque(60, 20, 4),
      variante: (r) => qPlaque(choix(r, [40, 50, 60, 80]), choix(r, [20, 25, 30]), choix(r, [2, 4, 5])) },
    { id: "2si-cao-3", notion: "2si-cao", theme: "Atelier 3D · les fonctions", ...qFonctions({ trou: "①", conge: "②" }),
      variante: (r) => (r() < 0.5 ? qFonctions({ trou: "①", conge: "②" }) : qFonctions({ trou: "②", conge: "①" })) },
    // ---------------------------------------------------------------- l'impression 3D
    { id: "2si-impression-1", notion: "2si-impression", theme: "Impression 3D · les couches", ...qCouches(1.2), variante: (r) => qCouches(choix(r, [0.6, 0.8, 1, 1.4, 1.6, 2])) },
    { id: "2si-impression-2", notion: "2si-impression", theme: "Impression 3D · poser la pièce", ...qPose(0.8), variante: (r) => qPose(choix(r, [0.6, 0.8, 1])) },
    { id: "2si-impression-3", notion: "2si-impression", theme: "Impression 3D · la masse du planeur", ...qVolumes([["fuselage", 10.5], ["aile", 6], ["stabilisateur", 1.5]]),
      variante: (r) => qVolumes([["fuselage", choix(r, [9, 9.5, 10, 10.5, 11, 12])], ["aile", choix(r, [5, 5.5, 6, 6.5, 7, 8])], ["stabilisateur", choix(r, [1, 1.5])]]) },
    // ---------------------------------------------------------------- la forme de l'aile
    { id: "2si-aile-1", notion: "2si-aile", theme: "Aile · la charge alaire", ...qCharge(24, 200, 50),
      variante: (r) => qCharge(choix(r, [18, 20, 24, 27, 30]), choix(r, [160, 200]), choix(r, [40, 50])) },
    { id: "2si-aile-2", notion: "2si-aile", theme: "Aile · l'allongement", ...qAllongement([200, 45], [150, 60]),
      variante: (r) => { const P = choix(r, [[[200, 45], [150, 60]], [[180, 40], [120, 60]], [[210, 40], [140, 60]], [[200, 30], [120, 50]]]); return r() < 0.5 ? qAllongement(P[0], P[1]) : qAllongement(P[1], P[0]); } },
    { id: "2si-aile-3", notion: "2si-aile", theme: "Aile · le calage", ...qCalage(true), variante: (r) => qCalage(r() < 0.5) },
    // ---------------------------------------------------------------- les lancers
    { id: "2si-mesure-1", notion: "2si-mesure", theme: "Lancers · moyenne et étendue", ...qMoyenne([4.6, 5.2, 4.9]),
      variante: (r) => { const b = choix(r, [3.5, 4, 4.5, 5, 5.5, 6]), d = () => Math.round((b + (entre(r, -6, 6) / 10)) * 10) / 10; let L;
        do { L = [d(), d(), d()]; } while (new Set(L).size < 3); return qMoyenne(L); } },
    { id: "2si-mesure-2", notion: "2si-mesure", theme: "Lancers · l'écart relatif", ...qEcart(4, 5),
      variante: (r) => { const v1 = choix(r, [3, 4, 5, 6]), g = choix(r, [10, 20, 25, 30, 50]); return qEcart(v1, Math.round(v1 * (1 + g / 100) * 100) / 100); } },
    { id: "2si-mesure-3", notion: "2si-mesure", theme: "Lancers · vraiment meilleure ?", ...qGain(5.2, 5.5, 0.8),
      variante: (r) => { const m1 = choix(r, [4.2, 4.8, 5.2, 5.6]), et = choix(r, [0.6, 0.8, 1]), g = choix(r, [0.2, 0.3, 0.4, 1.4, 1.8, 2]); return qGain(m1, Math.round((m1 + g) * 10) / 10, et); } },
    // ---------------------------------------------------------------- la démarche
    { id: "2si-demarche-1", notion: "2si-demarche", theme: "Démarche · une seule chose à la fois", ...qUneChose([CHANGES[0], CHANGES[1], CHANGES[2]], true),
      variante: (r) => qUneChose(perm(r, CHANGES).slice(0, choix(r, [2, 3])), r() < 0.6) },
    { id: "2si-demarche-2", notion: "2si-demarche", theme: "Démarche · la boucle d'amélioration", ...qBoucle([2, 4]),
      variante: (r) => qBoucle(perm(r, [0, 1, 2, 3, 4]).slice(0, 2).sort((x, y) => x - y)) },
    { id: "2si-demarche-3", notion: "2si-demarche", theme: "Démarche · comparer de façon juste", ...qCarnet(4.8, 6.1),
      variante: (r) => { const d1 = choix(r, [4.2, 4.6, 4.8, 5.1]); return qCarnet(d1, Math.round((d1 + choix(r, [0.9, 1.3, 1.7])) * 10) / 10); } },
    // ---------------------------------------------------------------- capteur, seuil et programme (hors planeur)
    { id: "2si-information-1", notion: "2si-information", theme: "Capteur · tout ou rien, ou une mesure", ...qSignal(0), variante: (r) => qSignal(Math.floor(r() * SIGNAUX.length)) },
    { id: "2si-information-2", notion: "2si-information", theme: "Seuil · le régler", ...qSeuil(200, 700), variante: (r) => qSeuil(choix(r, [100, 150, 200, 250, 300]), choix(r, [600, 700, 800, 900])) },
    { id: "2si-information-3", notion: "2si-information", theme: "Programme · la boucle « répéter »", ...qRepeter(5, 20), variante: (r) => qRepeter(choix(r, [3, 4, 5, 6, 8]), choix(r, [10, 15, 20, 25, 30])) },
    // ---------------------------------------------------------------- matériaux et structures (hors planeur)
    { id: "2si-structures-1", notion: "2si-structures", theme: "Efforts · traction, compression, flexion", ...qEffort("traction"), variante: (r) => qEffort(choix(r, ["traction", "compression", "flexion"])) },
    { id: "2si-structures-2", notion: "2si-structures", theme: "Structures · la diagonale", ...qCadre() },
    { id: "2si-structures-3", notion: "2si-structures", theme: "Matériau · la masse d'une pièce", ...qMasse(25, "alu"), variante: (r) => qMasse(choix(r, [10, 20, 25, 40, 50]), choix(r, ["alu", "acier", "PLA", "pin"])) },
    // ---------------------------------------------------------------- du besoin à la solution (hors planeur)
    { id: "2si-innovation-1", notion: "2si-innovation", theme: "Besoin, fonction, solution", ...qCartes(0, [1, 2, 0]), variante: (r) => qCartes(Math.floor(r() * PROJETS.length), perm(r, [0, 1, 2])) },
    { id: "2si-innovation-2", notion: "2si-innovation", theme: "Innover · amélioration ou rupture", ...qRupture("telephone"), variante: (r) => qRupture(choix(r, ["telephone", "lumiere", "courrier", "batterie", "velo"])) },
    { id: "2si-innovation-3", notion: "2si-innovation", theme: "Choisir · le tableau de notes", ...qNotes([[4, 3, 2], [3, 5, 4], [2, 3, 3]]), variante: (r) => qNotes(notesAuHasard(r)) }
  ];
  // la zone de réponse de l'élève : « ton calcul et ton résultat, avec l'unité » (par défaut) ne va pas aux questions sans calcul
  const SANS_CALCUL = ["2si-chaines-1", "2si-chaines-2", "2si-chaines-3", "2si-forces-1", "2si-cg-2", "2si-cg-3", "2si-pieces-1", "2si-pieces-2",
    "2si-cdc-2", "2si-cao-1", "2si-cao-3", "2si-impression-2", "2si-aile-3", "2si-demarche-1", "2si-demarche-2", "2si-demarche-3",
    "2si-information-1", "2si-structures-1", "2si-structures-2", "2si-innovation-1", "2si-innovation-2"];
  const PH = { "2si-cdc-1": "Pour chaque exigence : ta comparaison et ta conclusion", "2si-information-2": "Ton seuil, et pourquoi il convient", "2si-innovation-3": "Tes trois totaux, et la solution gardée" };
  Q2SI.forEach((q) => { q.niveau = "2SI"; if (SANS_CALCUL.includes(q.id)) q.ph = "Ta réponse, en quelques mots"; if (PH[q.id]) q.ph = PH[q.id]; SIP.FLASH_BANQUE.push(q); });

  // espaces insécables (le caractère, pas l'entité : flash.js envoie le texte brut à l'IA) entre un nombre
  // et son unité, et dans les milliers, pour que « 16,0 % » ou « 2 460 N » ne soient pas coupés en fin de ligne
  const insec = (h) => h.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(\d) (?=(?:%|N·m|N|m\/s|m³\/h|m|s|cm|°C|kg|W|V|mm³|mm²|mm|cm³|cm²|g\/cm²|g|Wh|A|couches)(?![A-Za-zÀ-ÿ³²]))/g, "$1\u00a0");
  SIP.FLASH_BANQUE.forEach((q) => { q.enonce = insec(q.enonce); q.corrige = insec(q.corrige); q.elements.forEach((e) => { e.t = insec(e.t); if (e.aide) e.aide = insec(e.aide); }); });
  // une question avec d'autres valeurs (flash relancé « avec d'autres valeurs ») ; null si elle n'a pas de valeurs qui changent
  SIP.FLASH_VARIANTE = (q, r) => {
    if (!q || typeof q.variante !== "function") return null;
    const v = q.variante(r);
    v.enonce = insec(v.enonce); v.corrige = insec(v.corrige); v.elements.forEach((e) => { e.t = insec(e.t); if (e.aide) e.aide = insec(e.aide); });
    return Object.assign({}, q, v, { variee: true });
  };
})(window.SIP);
