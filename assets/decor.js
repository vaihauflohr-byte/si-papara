/* =====================================================================
   SI Papara — le décor du site (22 décembre 2026)
   Le paysage de Papara, coté comme un dessin technique : la montagne et ses courbes de niveau, l'éolienne, la ligne
   électrique, le réservoir et sa station de pompage, l'atelier vu en coupe (toit solaire, armoire, monte-charge),
   le lagon et la pirogue solaire, le planeur, les robots sur leur tatami. Une seule scène, dessinée ici en SVG :
     SIP.decor.panorama()          toute la scène (l'accueil) ;
     SIP.decor.bandeau("TSI")      le morceau de la scène qui parle de la classe (tableaux de bord, connexion) ;
     SIP.decor.scene("robots")     un petit dessin pour une carte (robots, télécommande, schéma, planeur, flash…).
   Couleurs : variables CSS --dc-… (assets/style.css), jour et nuit. Rien à charger, rien à télécharger d'autre.
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const n1 = (v) => Math.round(v * 10) / 10;
  const P = (d, c, o) => `<path d="${d}"${c ? ` class="${c}"` : ""}${o || ""}/>`;
  const g = (t, s) => `<g transform="${t}">${s}</g>`;

  // ---------- la montagne et la mer ----------
  // une crête : liste de points, reliés par des segments presque droits (les arêtes vives des montagnes de Tahiti)
  const crete = (pts, bas) => "M" + pts.map((p) => p[0] + " " + p[1]).join("L") + `L${pts[pts.length - 1][0]} ${bas}L${pts[0][0]} ${bas}Z`;
  // courbes de niveau : la crête ramenée vers le bas, de plus en plus douce
  function niveaux(pts, bas, k) {
    let s = "";
    for (let i = 1; i <= k; i++) {
      const f = i / (k + 1), q = pts.map((p) => [p[0], n1(p[1] + (bas - p[1]) * f * 0.92)]);
      let d = `M${q[0][0]} ${q[0][1]}`;
      for (let j = 1; j < q.length - 1; j++) { const mx = n1((q[j][0] + q[j + 1][0]) / 2), my = n1((q[j][1] + q[j + 1][1]) / 2); d += `Q${q[j][0]} ${q[j][1]} ${mx} ${my}`; }
      d += `L${q[q.length - 1][0]} ${q[q.length - 1][1]}`;
      s += P(d, "dc-niv");
    }
    return s;
  }
  const LOIN = [[-40, 300], [60, 262], [130, 214], [178, 236], [252, 168], [300, 196], [372, 122], [410, 150], [452, 104], [520, 176], [588, 150], [640, 196], [716, 158], [772, 206], [860, 176], [930, 224], [1010, 196], [1098, 246], [1190, 222], [1290, 262], [1400, 244], [1510, 282], [1660, 268]];
  const PRES = [[-40, 356], [70, 330], [150, 288], [214, 306], [300, 246], [348, 274], [430, 232], [500, 290], [580, 270], [668, 318], [760, 300], [850, 336], [960, 322], [1080, 346], [1220, 332], [1360, 350], [1500, 338], [1660, 354]];
  const vagues = (y, x0, x1, pas, a) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += pas) d += `q${pas / 4} ${-a} ${pas / 2} 0t${pas / 2} 0`; return d; };

  // ---------- ce qui pousse et ce qu'on a bâti ----------
  function palme(x, y, h, pench, e) {
    const cx = pench, cy = -h, tr = `M-3 0C${n1(pench * 0.1 - 3)} ${n1(-h * 0.45)} ${n1(pench * 0.55 - 2)} ${n1(-h * 0.8)} ${cx - 1.6} ${cy}L${cx + 1.6} ${cy}C${n1(pench * 0.6 + 3)} ${n1(-h * 0.78)} ${n1(pench * 0.16 + 4)} ${n1(-h * 0.42)} 4 0Z`;
    const f = (a, l, t) => { const r = (a * Math.PI) / 180, ex = l * Math.cos(r), ey = -l * Math.sin(r) + t, mx = l * 0.52 * Math.cos(r), my = -l * 0.62 * Math.sin(r) - l * 0.2; return `M${cx} ${cy}Q${n1(cx + mx)} ${n1(cy + my)} ${n1(cx + ex)} ${n1(cy + ey)}Q${n1(cx + mx * 0.86)} ${n1(cy + my + l * 0.24)} ${cx} ${cy}Z`; };
    return g(`translate(${x} ${y}) scale(${e || 1})`, P(tr, "dc-tronc") + [[172, 33, 13], [146, 34, 4], [112, 29, 0], [66, 29, 0], [32, 35, 5], [6, 34, 14], [-24, 26, 14], [204, 26, 14]].map((v) => P(f(v[0], v[1], v[2]), "dc-palme")).join("") + `<circle cx="${cx - 2}" cy="${cy + 4}" r="2.4" class="dc-noix"/><circle cx="${cx + 3}" cy="${cy + 5}" r="2.4" class="dc-noix"/>`);
  }
  function eolienne(x, y, h, r) {
    const pale = `M0 -2.6C${n1(r * 0.14)} ${n1(-r * 0.1)} ${n1(r * 0.4)} ${n1(-r * 0.075)} ${r} -0.8L${r} 0.8C${n1(r * 0.5)} ${n1(r * 0.03)} ${n1(r * 0.2)} 2.4 0 2.2Z`;
    return g(`translate(${x} ${y})`, P(`M-4.5 0L-2 ${-h}H2L4.5 0Z`, "dc-blanc dc-tr") + `<g transform="translate(0 ${-h})"><g class="dc-pales">${[10, 130, 250].map((a) => g(`rotate(${a})`, P(pale, "dc-blanc dc-tr"))).join("")}</g><circle r="4" class="dc-blanc dc-tr"/></g>`);
  }
  function pylone(x, y, h, e) {
    const w = 15, t = 4, k = 5; let s = `M${-w} 0L${-t} ${-h}M${w} 0L${t} ${-h}M${-t} ${-h}L0 ${-h - 9}L${t} ${-h}`;
    for (let i = 0; i < k; i++) { const a = i / k, b = (i + 1) / k, wa = w + (t - w) * a, wb = w + (t - w) * b, ya = -h * a, yb = -h * b; s += `M${n1(-wa)} ${n1(ya)}L${n1(wb)} ${n1(yb)}M${n1(wa)} ${n1(ya)}L${n1(-wb)} ${n1(yb)}M${n1(-wb)} ${n1(yb)}H${n1(wb)}`; }
    [[0.98, 20], [0.8, 24]].forEach((b) => { s += `M${-b[1]} ${n1(-h * b[0])}H${b[1]}M${-b[1]} ${n1(-h * b[0])}L${-t} ${n1(-h * b[0] - 6)}M${b[1]} ${n1(-h * b[0])}L${t} ${n1(-h * b[0] - 6)}M${-b[1]} ${n1(-h * b[0])}v5M${b[1]} ${n1(-h * b[0])}v5`; });
    return g(`translate(${x} ${y}) scale(${e || 1})`, P(s, "dc-fer"));
  }
  const fil = (x1, y1, x2, y2, f) => P(`M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.max(y1, y2) + f} ${x2} ${y2}`, "dc-fil");
  const hach = (x, y, w, h, id) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/><rect x="${x}" y="${y}" width="${w}" height="${h}" class="dc-coupe"/>`;
  function panneaux(x, y, n, w, dx, dy) { let s = ""; for (let i = 0; i < n; i++) { const a = x + i * (w + 3); s += P(`M${a} ${y}h${w}l${dx} ${dy}h${-w}Z`, "dc-pv") + P(`M${n1(a + w / 3)} ${y}l${dx} ${dy}M${n1(a + (2 * w) / 3)} ${y}l${dx} ${dy}M${n1(a + dx / 2)} ${n1(y + dy / 2)}h${w}`, "dc-pvl"); } return s; }

  // l'atelier du lycée, vu en coupe (murs et dalles hachurés) : toit solaire, armoire électrique ouverte, moteur, monte-charge
  function atelier(x, y, id) {
    const armoire = `<rect x="52" y="-64" width="40" height="58" rx="2" class="dc-blanc dc-tr"/><path d="M92 -64l15 -7v58l-15 7Z" class="dc-gris dc-tr"/><path d="M56 -55h32M56 -40h32M56 -25h32" class="dc-fin"/>` +
      [0, 1, 2, 3, 4].map((i) => `<rect x="${57 + i * 6.2}" y="-59" width="4.6" height="8" rx=".8" class="${i === 2 ? "dc-soleil" : "dc-lagonf"}"/>`).join("") + [0, 1, 2].map((i) => `<rect x="${58 + i * 10}" y="-45" width="7.5" height="10" rx="1" class="dc-encre"/>`).join("") + `<path d="M57 -20h30M57 -15h30M57 -11h30" class="dc-cuivre"/>`;
    const moteur = `<rect x="128" y="-24" width="34" height="18" rx="4" class="dc-lagonf dc-tr"/><path d="M134 -24v18M140 -24v18M146 -24v18M152 -24v18" class="dc-fin"/><rect x="138" y="-29" width="12" height="6" rx="1" class="dc-lagonf dc-tr"/><path d="M162 -15h9" class="dc-gros"/><path d="M107 -18C116 -18 116 -12 128 -12" class="dc-cuivre"/>`;
    const monte = `<rect x="194" y="-92" width="40" height="86" class="dc-vide"/><path d="M215 -92v28" class="dc-fin"/><rect x="201" y="-64" width="28" height="28" rx="1.5" class="dc-soleil dc-tr"/><rect x="207" y="-52" width="16" height="16" class="dc-blanc dc-tr"/><path d="M207 -52l16 16M223 -52l-16 16" class="dc-fin"/><circle cx="215" cy="-96" r="5" class="dc-blanc dc-tr"/>` + cote(241, -8, 241, -38, "v", { dx: -7, dy: -20, i: 1 });
    return g(`translate(${x} ${y})`, `<rect x="0" y="-104" width="250" height="100" class="dc-int"/>` + `<path d="M8 -52h180" class="dc-fin"/>` + armoire + moteur + monte + `<rect x="14" y="-40" width="22" height="34" class="dc-lagonf dc-tr"/><path d="M14 -48h22" class="dc-gros"/>` +
      hach(-6, -108, 8, 104, id) + hach(248, -108, 8, 104, id) + hach(-10, -6, 270, 9, id) + P("M-16 -108L10 -126H262L268 -108Z", "dc-toit dc-tr") + panneaux(14, -124, 6, 34, -6, 13));
  }
  // le réservoir sur sa butte, la conduite et la station de pompage
  function pompage(x, y) {
    return g(`translate(${x} ${y})`, P("M-64 0C-40 -16 -28 -44 0 -46H44C70 -44 82 -14 112 0Z", "dc-butte") + `<path d="M46 -60V-36C46 -22 112 -26 112 -10V-6" class="dc-tuyau"/><rect x="-6" y="-82" width="54" height="38" rx="3" class="dc-blanc dc-tr"/><path d="M-6 -68q6.7 -4 13.5 0t13.5 0t13.5 0t13.5 0V-47a3 3 0 0 1-3 3H-3a3 3 0 0 1-3-3Z" class="dc-eau"/><path d="M-6 -82h54" class="dc-gros"/>` +
      `<path d="M94 0V-26L116 -36L138 -26V0Z" class="dc-blanc dc-tr"/><path d="M90 -25L116 -37L142 -25" class="dc-toitl"/><circle cx="110" cy="-11" r="7" class="dc-lagonf dc-tr"/><rect x="117" y="-16" width="14" height="10" rx="2" class="dc-lagonf dc-tr"/>` + cote(-22, -44, -22, -68, "h"));
  }
  function pirogue(x, y, e) {
    return g(`translate(${x} ${y}) scale(${e || 1})`, `<path d="M-6 17C20 25 74 25 104 15C80 34 18 34 -6 17Z" class="dc-bois2 dc-tr"/><path d="M22 0L30 18M62 0L66 19" class="dc-gros"/><path d="M-46 -9C-30 1 60 7 108 -12C98 4 74 9 30 9C-6 9 -34 6 -46 -9Z" class="dc-bois dc-tr"/><path d="M4 -5L16 -21H62L50 -4Z" class="dc-pv"/><path d="M19.500 -5L31.500 -21M35 -4.500L47 -21M10 -13H56" class="dc-pvl"/>` + P("M-60 16q9 -5 18 0t18 0M96 24q9 -5 18 0t18 0", "dc-vague"));
  }
  // le planeur du projet de Seconde : fuselage bleu, aile et stabilisateur orange (vu de trois quarts)
  function planeur(x, y, e, a) {
    return g(`translate(${x} ${y}) rotate(${a || 0}) scale(${e || 1})`, `<path d="M8 -4L-34 -38L-20 -41L30 -7Z" class="dc-aile2"/><path d="M-62 5L-58 0L48 -8L58 -9L58 -5L-52 9Z" class="dc-fus dc-tr"/><path d="M40 -8L52 -30L62 -31L58 -8Z" class="dc-fus dc-tr"/><path d="M46 -5L74 9L63 11L34 -3Z" class="dc-aile dc-tr"/><path d="M-10 -2L34 37L18 41L-34 1Z" class="dc-aile dc-tr"/>`);
  }
  // un robot sumo vu de trois quarts : la lame devant, une roue motrice, les yeux à ultrasons, la carte et ses voyants
  function robot(x, y, e, c, miroir) {
    const led = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) led.push(`<rect x="${-16 + i * 5}" y="${-41 + j * 3.4}" width="2.6" height="1.8" class="dc-led"/>`);
    return g(`translate(${x} ${y}) scale(${miroir ? -e : e} ${e})`, `<ellipse cx="0" cy="2" rx="48" ry="6" class="dc-ombre"/><path d="M-36 -10L-30 -31H20L34 -10Z" class="${c} dc-tr"/><path d="M-30 -31L-22 -39H14L20 -31Z" class="dc-gris dc-tr"/><rect x="-20" y="-44" width="26" height="12" rx="1.6" class="dc-encre"/>${led.join("")}` +
      `<path d="M34 -10L52 0H28L22 -10Z" class="dc-blanc dc-tr"/><path d="M27 -21L36 -9" class="dc-gros"/><circle cx="21" cy="-24" r="4.200" class="dc-blanc dc-tr"/><circle cx="21" cy="-24" r="1.700" class="dc-encre"/><circle cx="-16" cy="-8" r="11" class="dc-encre"/><circle cx="-16" cy="-8" r="5" class="dc-soleil"/><circle cx="-16" cy="-8" r="1.500" class="dc-encre"/><path d="M8 -6h12" class="dc-gros"/><circle cx="16" cy="-3.500" r="3.600" class="dc-gris dc-tr"/>`);
  }
  const tatami = (x, y, rx) => `<ellipse cx="${x}" cy="${y + 7}" rx="${rx}" ry="${n1(rx * 0.17)}" class="dc-tat3"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${n1(rx * 0.17)}" class="dc-tat2"/><ellipse cx="${x}" cy="${y}" rx="${n1(rx * 0.94)}" ry="${n1(rx * 0.156)}" class="dc-tat"/>`;

  // ---------- les cotes du dessin technique ----------
  const fleche = (x, y, a) => { const r = (a * Math.PI) / 180, u = 7; return `M${n1(x - u * Math.cos(r - 0.38))} ${n1(y - u * Math.sin(r - 0.38))}L${x} ${y}L${n1(x - u * Math.cos(r + 0.38))} ${n1(y - u * Math.sin(r + 0.38))}`; };
  function cote(x1, y1, x2, y2, t, o) {
    o = o || {}; const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
    return P(`M${x1} ${y1}L${x2} ${y2}` + fleche(x2, y2, a) + (o.simple ? "" : fleche(x1, y1, a + 180)), o.i ? "dc-ci" : "dc-cote") + (t ? `<text x="${n1(mx + (o.dx != null ? o.dx : vert ? 7 : 0))}" y="${n1(my + (o.dy != null ? o.dy : vert ? 4 : -6))}" class="dc-txt${o.i ? " dc-ti" : ""}"${vert || o.g ? "" : ' text-anchor="middle"'}>${t}</text>` : "");
  }
  const force = (x1, y1, x2, y2) => P(`M${x1} ${y1}L${x2} ${y2}` + fleche(x2, y2, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI), "dc-force");
  const axe = (x, y, r) => P(`M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}`, "dc-axe");

  // ---------- la scène entière (1600 × 560) ----------
  let NUM = 0;
  const defs = (id) => `<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" class="dc-h"/></pattern></defs>`;
  function monde(id, o) {
    o = o || {};
    const S = 392;                                   // le niveau du sol
    let s = defs(id) + `<rect x="-40" width="1700" height="600" class="dc-ciel"/>`;
    s += `<g class="dc-nuit">${[[90, 60], [210, 30], [330, 84], [520, 40], [690, 74], [880, 34], [1010, 92], [1330, 50], [1460, 96], [1540, 30], [610, 110], [1230, 24]].map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i % 3 ? 1.300 : 2}" class="dc-etoile"/>`).join("")}</g>`;
    s += `<circle cx="1196" cy="112" r="44" class="dc-astre"/>` + axe(1196, 112, 62);
    s += P("M240 92c6 -14 28 -16 36 -4c12 -8 30 0 28 12h-74c-6 -2 2 -10 10 -8Z", "dc-nuage") + P("M936 70c8 -18 36 -20 46 -4c15 -9 36 0 34 15h-92c-8 -2 2 -13 12 -11Z", "dc-nuage") + P("M1410 134c5 -12 24 -14 31 -3c10 -6 25 0 23 10h-63c-5 -2 2 -9 9 -7Z", "dc-nuage");
    s += P(crete(LOIN, 420), "dc-mont1") + niveaux(LOIN, 420, 4) + P(crete(PRES, 440), "dc-mont2") + niveaux(PRES, 430, 4);
    s += P(`M-40 ${S - 14}C200 ${S - 24} 420 ${S - 4} 700 ${S - 12}S1240 ${S - 22} 1660 ${S - 10}V470H-40Z`, "dc-terre");
    // la ligne électrique, de la montagne à l'atelier
    s += pylone(196, S - 34, 92, 0.8) + pylone(436, S - 14, 112, 1) + pylone(1540, S - 18, 100, 0.95);
    s += fil(212, S - 104, 412, S - 122, 26) + fil(216, S - 90, 412, S - 102, 26) + fil(-40, S - 96, 180, S - 104, 20) + (o.sansAtelier ? fil(460, S - 122, 1520, S - 112, 70) : fil(460, S - 122, 650, S - 108, 30) + fil(460, S - 102, 650, S - 100, 28) + fil(908, S - 108, 1520, S - 112, 40));
    s += eolienne(318, S - 40, 130, 56) + (o.nu ? "" : cote(318, S - 170, 366, S - 199, "R", { dx: 4, dy: -4, g: 1 }));
    s += pompage(1150, S - 6);
    s += palme(560, S - 6, 74, 12, 1) + palme(596, S - 2, 58, -9, 0.92) + palme(1008, S - 4, 70, -14, 1) + palme(1046, S, 88, 10, 1.05) + palme(1398, S - 2, 80, -12, 1.05) + palme(1438, S - 4, 62, 13, 0.95) + palme(92, S - 6, 84, 14, 1.05) + palme(54, S - 2, 62, -10, 0.95);
    if (!o.sansAtelier) s += atelier(650, S + 4, id);
    // la plage, le récif, le lagon
    s += P(`M-40 ${S + 8}C160 ${S + 2} 380 ${S + 14} 640 ${S + 7}H930C1160 ${S + 12} 1380 ${S + 2} 1660 ${S + 10}V${S + 40}H-40Z`, "dc-plage");
    s += P(`M-40 ${S + 26}C180 ${S + 18} 420 ${S + 34} 700 ${S + 26}S1260 ${S + 18} 1660 ${S + 28}V600H-40Z`, "dc-lagon") + P(vagues(S + 48, 20, 560, 60, 5) + vagues(S + 48, 1010, 1580, 60, 5) + vagues(S + 78, -30, 470, 74, 6) + vagues(S + 78, 1080, 1640, 74, 6), "dc-vague") + P(`M-40 ${S + 112}C260 ${S + 100} 520 ${S + 122} 820 ${S + 112}S1330 ${S + 100} 1660 ${S + 114}V600H-40Z`, "dc-large") + P(vagues(S + 110, -40, 1640, 50, 6), "dc-recif");
    s += pirogue(1290, S + 62, 1);
    // le tatami et ses deux robots, au premier plan
    s += tatami(782, S + 76, 190) + robot(700, S + 76, 1.12, "dc-lagonf") + robot(866, S + 76, 1.12, "dc-aile", true) + (o.nu ? "" : force(762, S + 60, 780, S + 60) + force(804, S + 60, 786, S + 60) + `<text x="783" y="${S + 48}" class="dc-txt dc-f" text-anchor="middle">F</text>`);
    // le planeur et sa trajectoire
    s += P("M70 236C250 78 440 62 566 104", "dc-traj") + `<g class="dc-vol">${planeur(612, 118, 1.12, -6)}</g>`;
    if (!o.nu) s += cote(690, 122, 794, 154, "", { simple: 1 }) + `<text x="744" y="126" class="dc-txt" transform="rotate(17 744 126)">v = 6 m/s</text>`;
    return s;
  }
  function panorama(o) {
    o = o || {}; const id = "dch" + ++NUM;
    return `<svg class="dc dc-panorama" viewBox="${o.vue || "0 0 1600 540"}" preserveAspectRatio="${o.cadre || "xMidYMax slice"}" role="img" aria-label="${o.titre || "Le paysage de Papara coté comme un dessin technique : montagne, éolienne, ligne électrique, planeur, atelier en coupe, station de pompage, pirogue solaire et robots"}">${monde(id, o)}</svg>`;
  }
  // le morceau de la scène qui parle de la classe
  const CADRES = {
    "2SI": ["392 12 460 206", "Le planeur au-dessus de la montagne"], "1SI": ["1068 288 470 214", "Le réservoir, la station de pompage et la pirogue solaire"],
    "TSI": ["560 292 446 206", "Deux robots sumo sur leur tatami, au bord du lagon", { sansAtelier: 1 }], "BTS1": ["120 158 470 216", "L'éolienne et la ligne électrique"],
    "BTS2": ["602 250 372 172", "L'atelier en coupe : toit solaire, armoire électrique, moteur et monte-charge"]
  };
  const cle = (niv) => (/^BTS1/.test(niv) ? "BTS1" : /^BTS2/.test(niv) ? "BTS2" : niv);
  function bandeau(niv, o) {
    const c = CADRES[cle(niv)] || CADRES.TSI;
    return panorama(Object.assign({ vue: c[0], titre: c[1], cadre: "xMidYMid slice" }, c[2] || {}, o || {}));
  }

  // ---------- petits dessins pour les cartes (240 × 120) ----------
  // un crayon (la mine en x, y), une flèche épaisse, un point à trouver, une lettre surmontée d'une flèche
  const crayon = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, `<path d="M0 0L6.500 -14H-6.500Z" class="dc-plage dc-tr"/><path d="M0 0L2.300 -5H-2.300Z" class="dc-encre"/><path d="M-6.500 -14H6.500V-52H-6.500Z" class="dc-soleil dc-tr"/><path d="M-2.200 -14V-52M2.200 -14V-52" class="dc-fin"/><path d="M-6.500 -52H6.500V-61a3 3 0 0 0 -3 -3H-3.500a3 3 0 0 0 -3 3Z" class="dc-aile dc-tr"/>`);
  const tireSur = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 10, b = (k) => [n1(x2 - h * Math.cos(a + k)), n1(y2 - h * Math.sin(a + k))], f = `M${x1} ${y1}L${n1(x2 - 7 * Math.cos(a))} ${n1(y2 - 7 * Math.sin(a))}`, t = `M${x2} ${y2}L${b(0.44).join(" ")}L${b(-0.44).join(" ")}Z`; return P(f, "dc-tirh") + P(t, "dc-tirh") + P(f, "dc-tir") + P(t, "dc-tirt"); };
  const interro = (x, y) => `<circle cx="${x}" cy="${y}" r="7.500" class="dc-blanc dc-tr"/><text x="${x}" y="${y + 4}" text-anchor="middle" class="dc-qm">?</text>`;
  const symb = (x, y, t) => `<g transform="translate(${x} ${y})"><path d="M-5 -13H5M2 -15.500L5.500 -13L2 -10.500" class="dc-tirl"/><text x="0" y="0" text-anchor="middle" class="dc-tirn">${t}</text></g>`;
  const cadre = (s, l, vb) => { const id = "dch" + ++NUM; return `<svg class="dc dc-scene" viewBox="${vb || "0 0 240 120"}" role="img" aria-label="${l}">${defs(id)}${s(id)}</svg>`; };
  const SCENES = {
    robots: () => cadre(() => `<rect width="240" height="120" class="dc-fond"/>` + tatami(120, 88, 104) + robot(78, 88, 0.86, "dc-lagonf") + robot(166, 88, 0.86, "dc-aile", true), "Deux robots sumo face à face sur leur tatami"),
    telecommande: () => cadre(() => `<rect width="240" height="120" class="dc-fond"/><path d="M96 46a26 26 0 0 1 0 28M108 38a40 40 0 0 1 0 44M120 30a54 54 0 0 1 0 60" class="dc-onde"/><g transform="translate(28 14)"><rect width="50" height="92" rx="8" class="dc-encre"/><rect x="4" y="8" width="42" height="74" rx="2" class="dc-blanc"/><circle cx="25" cy="36" r="13" class="dc-gris"/><circle cx="30" cy="31" r="6.500" class="dc-lagonf"/><circle cx="16" cy="66" r="5.500" class="dc-soleil"/><circle cx="34" cy="66" r="5.500" class="dc-aile"/></g><path d="M134 95h96" class="dc-gros"/>` + robot(182, 93, 0.9, "dc-lagonf"), "Un téléphone qui pilote un robot"),
    planeur: () => cadre(() => `<rect width="240" height="120" class="dc-ciel"/>` + P("M0 96L30 74L52 84L92 52L120 78L150 62L188 90L240 72V120H0Z", "dc-mont1") + P("M0 108L50 92L96 104L150 88L240 104V120H0Z", "dc-mont2") + P("M8 74C50 36 86 30 116 40", "dc-traj") + planeur(144, 50, 0.86, -7), "Le planeur en vol au-dessus de la montagne"),
    atelier: () => cadre((id) => `<rect width="286" height="140" class="dc-ciel"/>` + atelier(18, 134, id), "L'atelier en coupe : toit solaire, armoire électrique, moteur, monte-charge", "0 0 286 140"),
    schema: () => cadre(() => `<rect x="-300" y="-200" width="840" height="520" class="dc-papier"/><path d="${Array.from({ length: 25 }, (_, i) => `M-300 ${i * 20 - 180}H540`).join("")}${Array.from({ length: 41 }, (_, i) => `M${i * 20 - 280} -200V320`).join("")}" class="dc-quadri"/>` +
      `<path d="M24 14H216M24 108H216" class="dc-sch"/><path d="M52 14V30M52 42V56M52 68V78M52 98V108M112 14V56M112 68V84M112 108V96M172 14V56M172 68V78M172 98V108M52 50H82V56M82 68V74H52" class="dc-sch"/>` +
      `<path d="M52 42L44 29M44 29M44 35H36M36 31V39M52 68L44 55M82 68L74 55M112 68L104 55M172 68L164 55" class="dc-sch"/><rect x="40" y="78" width="24" height="20" class="dc-sch2"/><rect x="160" y="78" width="24" height="20" class="dc-sch2"/><circle cx="112" cy="90" r="7" class="dc-sch3"/><path d="M107 85L117 95M117 85L107 95" class="dc-sch"/><circle cx="52" cy="14" r="2.200" class="dc-encre"/><circle cx="112" cy="14" r="2.200" class="dc-encre"/><circle cx="172" cy="14" r="2.200" class="dc-encre"/><circle cx="52" cy="50" r="2.200" class="dc-encre"/><circle cx="52" cy="74" r="2.200" class="dc-encre"/><path d="M60 14V24" class="dc-non"/>` +
      `<text x="24" y="48" class="dc-lt">S1</text><text x="86" y="66" class="dc-lt">KM1</text><text x="70" y="92" class="dc-lt">KM1</text><text x="123" y="94" class="dc-lt">H1</text><text x="189" y="92" class="dc-lt">KM2</text>`, "Un schéma de commande : bouton, contacteurs, voyant"),
    flash: () => cadre(() => `<rect width="240" height="120" class="dc-fond"/><circle cx="120" cy="66" r="40" class="dc-blanc dc-tr2"/><path d="M112 14h16M120 14v12M150 32l8 -8" class="dc-gros3"/><path d="M120 66V36A30 30 0 0 1 149 74Z" class="dc-soleil"/><circle cx="120" cy="66" r="4" class="dc-encre"/><path d="M120 66V38" class="dc-gros"/>` + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M120 31v5" class="dc-gros" transform="rotate(${a} 120 66)"/>`).join(""), "Un chronomètre"),
    // le réseau ne répond pas : une antenne sur son motu, dont les ondes s'arrêtent avant le téléphone
    reseau: () => cadre(() => `<rect x="-300" y="-200" width="840" height="290" class="dc-ciel"/><rect x="-300" y="86" width="840" height="240" class="dc-lagon"/>` + P(vagues(100, -290, 540, 60, 4) + vagues(112, -276, 540, 66, 5), "dc-vague") +
      `<ellipse cx="78" cy="92" rx="60" ry="12" class="dc-plage"/>` + palme(42, 90, 38, -7, .8) + P("M70 90L84 30L98 90M73.500 75H94.500M77 60H91M80.500 45H87.500M73.500 75L91 60M94.500 75L77 60", "dc-cote") + `<circle cx="84" cy="27" r="4" class="dc-led"/>` +
      P("M97 18a16 16 0 0 1 0 18M71 18a16 16 0 0 0 0 18M106 11a28 28 0 0 1 0 32M62 11a28 28 0 0 0 0 32", "dc-onde") + `<path d="M118 27H146" class="dc-traj"/>` + P("M150 19l16 16M166 19l-16 16", "dc-force") +
      `<rect x="182" y="8" width="34" height="62" rx="6" class="dc-encre"/><rect x="185.500" y="14" width="27" height="48" rx="2" class="dc-blanc"/><circle cx="192" cy="38" r="2.600" class="dc-gris"/><circle cx="199" cy="38" r="2.600" class="dc-gris"/><circle cx="206" cy="38" r="2.600" class="dc-gris"/>`, "Une antenne sur un motu ; ses ondes n'arrivent pas jusqu'au téléphone"),
    // les pages encore vides : « Mes notes » et « Mes fiches » avant le premier entraînement
    notes: () => cadre(() => `<rect x="-300" y="-200" width="840" height="520" class="dc-fond"/><rect x="34" y="12" width="172" height="98" rx="7" class="dc-blanc dc-tr"/><path d="M48 38H192M48 58H192M48 78H192" class="dc-quadri" style="opacity:1"/>` +
      [[54, 24, "dc-aile"], [77, 36, "dc-soleil"], [100, 31, "dc-soleil"], [123, 47, "dc-lagonf"], [146, 55, "dc-lagonf"], [169, 64, "dc-lagonf"]].map(([x, h, c]) => `<rect x="${x}" y="${98 - h}" width="15" height="${h}" rx="2.500" class="${c} dc-tr"/>`).join("") + `<path d="M46 98H196" class="dc-gros"/><path d="M50 82L84 62L107 66L130 48L153 38L170 28" class="dc-traj"/>` +
      `<path d="M176.500 9L180.600 18.200L190.600 19.200L183.100 25.900L185.300 35.700L176.500 30.600L167.700 35.700L169.900 25.900L162.400 19.200L172.400 18.200Z" class="dc-soleil dc-tr"/>`, "Des notes qui montent, et une étoile"),
    fiches: () => cadre(() => { const carte = (x, y, a, c, s) => g(`translate(${x} ${y}) rotate(${a})`, `<rect x="-29" y="-38" width="58" height="76" rx="6" class="${c} dc-tr"/>` + s);
      return `<rect x="-300" y="-200" width="840" height="520" class="dc-fond"/>` + carte(84, 64, -13, "dc-lagonf", `<path d="M-17 -20H17M-17 -9H10M-17 2H14" class="dc-gros" style="stroke:#fff"/>`) + carte(156, 64, 13, "dc-soleil", `<path d="M-17 -20H17M-17 -9H10M-17 2H14" class="dc-gros"/>`) +
        carte(120, 60, 0, "dc-blanc", `<path d="M-9 -12C-9 -26 11 -26 10 -12C9 -3 0 -4 0 6" class="dc-gros3" style="stroke:var(--dc-aile)"/><circle cx="0" cy="16" r="3.400" class="dc-aile"/>`) +
        `<circle cx="150" cy="94" r="13" class="dc-lagonf dc-tr"/><path d="M143.500 94L148.500 99L157 89" class="dc-gros3" style="stroke:#fff;stroke-width:3.400"/><path d="M52 34a38 38 0 0 1 22 -20M66 10l9 3l-4 8.500" class="dc-cote"/><path d="M188 94a38 38 0 0 1 -18 17M178 114l-9 -2l3 -9" class="dc-cote"/>`; }, "Des fiches de révision à retourner"),
    energie: () => cadre(() => `<rect width="240" height="120" class="dc-ciel"/>` + P("M0 90L40 66L70 78L120 50L160 80L240 62V120H0Z", "dc-mont1") + P("M0 104C60 96 160 108 240 98V120H0Z", "dc-terre") + eolienne(52, 104, 70, 32) + pylone(196, 104, 62, 0.9) + g("translate(98 104)", `<path d="M0 0V-14M44 0V-14" class="dc-gros"/>` + panneaux(-4, -34, 3, 15, -8, 20)), "Une éolienne, des panneaux solaires et une ligne électrique"),
    pompage: () => cadre(() => `<rect width="240" height="120" class="dc-ciel"/>` + P("M0 98C80 90 160 102 240 94V120H0Z", "dc-terre") + pompage(82, 102), "Un réservoir et sa station de pompage"),
    pirogue: () => cadre(() => `<rect x="-300" width="840" height="120" class="dc-ciel"/>` + P("M-300 48L-120 40L-60 24L-20 34L18 10L54 30L84 22L132 48L186 58L540 62V70H-300Z", "dc-mont1") + `<path d="M-300 62H540V200H-300Z" class="dc-lagon"/>` + P(vagues(80, -300, 530, 40, 4) + vagues(104, -300, 540, 48, 5), "dc-vague") + pirogue(88, 78, 1), "Une pirogue solaire sur le lagon"),
    // la rivière surveillée (entrainements/2si-defis.html) : la règle graduée, la carte sur son poteau, la maison qui reçoit l'alerte
    riviere: () => cadre(() => `<rect x="-300" width="840" height="120" class="dc-ciel"/>` + P("M-300 66L0 58L40 34L74 50L118 14L160 44L204 26L240 48L540 60V120H-300Z", "dc-mont1") + P("M-300 82L0 78L60 66L120 76L186 64L240 74L540 84V200H-300Z", "dc-mont2") + `<path d="M-300 92H62L84 118V200H-300ZM156 118L178 92H540V200H156Z" class="dc-terre"/><path d="M74 104H168L156 118V200H84V118Z" class="dc-lagon"/>` + P("M82 109q8 -4 16 0t16 0t16 0t16 0", "dc-vague") +
      `<rect x="92" y="70" width="9" height="44" class="dc-blanc dc-tr"/><path d="M92 78h5M92 86h5M92 94h5M92 102h5" class="dc-fin"/><path d="M58 92V46" class="dc-gros"/><rect x="45" y="36" width="26" height="22" rx="3" class="dc-encre"/><path d="M53 42h2M58 42h2M63 42h2M53 47h2M58 47h2M63 47h2M53 52h2M58 52h2M63 52h2" stroke="#ff6a5a" stroke-width="2"/><path d="M58 58L88 66" class="dc-fil"/><path d="M78 38a13 13 0 0 1 0 18M87 32a24 24 0 0 1 0 30M97 26a37 37 0 0 1 0 40" class="dc-onde"/>` +
      `<path d="M182 92V62H222V92Z" class="dc-blanc dc-tr"/><path d="M176 64L202 44L228 64Z" class="dc-toit dc-tr"/><rect x="190" y="72" width="10" height="20" class="dc-bois dc-tr"/><rect x="206" y="70" width="11" height="10" class="dc-soleil dc-tr"/><g transform="translate(26 24)"><path d="M-22 6a10 10 0 0 1 6 -18a14 14 0 0 1 26 -2a11 11 0 0 1 6 20Z" class="dc-nuage dc-tr"/><path d="M-12 11l-4 9M-1 11l-4 9M10 11l-4 9" class="dc-tuyau" style="stroke-width:2.4"/></g>`, "Une rivière, une carte qui mesure le niveau de l'eau et une maison qui reçoit l'alerte"),
    // les défis sans ordinateur (entrainements/2si-defis-papier.html) : la tour de papier, le pont en spaghettis, le colis et son parachute
    papier: () => cadre(() => { const spa = (d) => `<path d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--dc-encre);stroke-width:4.4"/><path d="${d}" fill="none" stroke-linecap="round" stroke-linejoin="round" style="stroke:var(--dc-soleil);stroke-width:2.4"/>`;
      return `<rect x="-300" width="840" height="120" class="dc-ciel"/>` + P("M-300 64L-96 52L-40 26L2 52L40 30L88 58L132 24L174 54L214 38L262 62L540 54V120H-300Z", "dc-mont1") + P("M99 100H153V200H99Z", "dc-lagon") + P("M103 111q6 -3 12 0t12 0t12 0", "dc-vague") + P("M-300 98H91L107 120V200H-300ZM145 120L161 98H540V200H145Z", "dc-terre") +
        P("M42 66L24 98H30.500L46 72ZM50 66L68 98H61.500L46 72Z", "dc-blanc dc-tr") + `<rect x="42.500" y="32" width="7" height="68" class="dc-blanc dc-tr"/><path d="M41 47h10M41 62h10" class="dc-gros"/><rect x="35" y="23" width="22" height="9" rx="1.500" class="dc-aile dc-tr"/><path d="M46 23V14M38 18a8 8 0 0 1 0 -9M54 18a8 8 0 0 0 0 -9" class="dc-fer"/>` +
        spa("M84 96H168M90 96L100.500 82L111 96L121.500 82L132 96L142.500 82L153 96L162 84M100.500 82H142.500") + g("translate(206 34)", P("M-22 0C-20 -22 20 -22 22 0C16 -4 11 -4 7.500 0C3 -4 -3 -4 -7.500 0C-11 -4 -16 -4 -22 0Z", "dc-aile dc-tr") + `<path d="M-22 0L-4 28M-7.500 0L-2 28M7.500 0L2 28M22 0L4 28" class="dc-fil"/><rect x="-8" y="28" width="16" height="13" rx="1.500" class="dc-bois dc-tr"/><path d="M0 28v13M-8 34h16" class="dc-fin"/>`) + P("M206 84v8", "dc-gros"); }, "Une tour en papier, un pont en spaghettis et un colis sous son parachute"),
    // le banc d'essai (entrainements/banc-essai.html) : un treuil, sa charge devant la règle, l'ampèremètre, le chronomètre
    // le modèle multiphysique (entrainements/multiphysique.html) : trois blocs, leurs liens, et la courbe que donne le calcul
    multi: () => cadre(() => { let pts = ""; for (let y = -198; y < 320; y += 12) pts += `M-294 ${y}H540`; const bloc = (x, s) => `<rect x="${x}" y="12" width="54" height="42" rx="6" class="dc-blanc dc-tr"/>` + g(`translate(${x + 27} 33)`, s); let c = "M20 108"; for (let x = 0; x <= 200; x += 5) c += `L${20 + x} ${n1(108 - 38 * (1 - Math.exp(-x / 38)))}`;
      return `<rect x="-300" y="-200" width="840" height="520" class="dc-papier"/><path d="${pts}" class="dc-pts" stroke-dasharray=".01 11.99"/><path d="M68 33H94" class="dc-mel"/><path d="M68 33H94" class="dc-mel2"/><path d="M148 33H172" class="dc-mro"/>` + bloc(14, `<rect x="-17" y="-9" width="31" height="18" rx="2.500" class="dc-soleil dc-tr"/><rect x="14" y="-4" width="4" height="8" class="dc-encre"/><path d="M-11 0H-4M-7.500 -3.500V3.500M3 0H10" class="dc-gros"/>`) + bloc(94, `<rect x="-17" y="-10" width="26" height="20" rx="4" class="dc-lagonf dc-tr"/><path d="M-11 -10V10M-5 -10V10M1 -10V10" class="dc-fin"/><rect x="9" y="-3" width="10" height="6" class="dc-gris dc-tr"/><rect x="-13" y="10" width="18" height="3" class="dc-encre"/>`) + bloc(172, `<circle r="14" class="dc-encre"/><circle r="9" class="dc-aile"/><path d="M0 -9V9M-7.800 -4.500L7.800 4.500M-7.800 4.500L7.800 -4.500" class="dc-fin"/><circle r="2.400" class="dc-encre"/><path d="M-22 15H22" class="dc-gros"/>`) +
        `<path d="M20 64V108H226" class="dc-gros"/><path d="M20 70H222" class="dc-traj"/><path d="${c}" class="dc-mco"/>`; }, "Trois blocs reliés, une batterie, un moteur, une roue, et la courbe de vitesse"),
    // l'Usine 3D (entrainements/usine.html) : un tapis, ses colis, le poussoir et le tapis d'en face, vus de trois quarts
    usine: () => cadre(() => {
      const I = (x, y, z) => n1(110 + (x - z) * .76) + " " + n1(68 + (x + z) * .37 - y * .82), f = (L, c) => `<path d="M${L.map((q) => I(...q)).join("L")}Z" class="${c}"/>`;
      const b = (x, z, l, w, y, h, dessus, face, bout) => f([[x, y + h, z], [x + l, y + h, z], [x + l, y + h, z + w], [x, y + h, z + w]], dessus + " dc-tr") + f([[x, y, z + w], [x + l, y, z + w], [x + l, y + h, z + w], [x, y + h, z + w]], face + " dc-tr") + f([[x + l, y, z], [x + l, y, z + w], [x + l, y + h, z + w], [x + l, y + h, z]], bout + " dc-tr");
      const pieds = (L) => L.map(([x, z]) => `<path d="M${I(x, 14, z)}L${I(x, 0, z)}" class="dc-gros"/>`).join(""), colis = (x, z, h) => b(x, z, 17, 17, 22, h, "dc-soleil", "dc-bois", "dc-bois") + `<path d="M${I(x + 8.5, 22 + h, z)}L${I(x + 8.5, 22 + h, z + 17)}" class="dc-fin"/>`;
      return `<rect x="-300" y="-200" width="840" height="520" class="dc-fond"/>` + f([[-120, 0, -52], [120, 0, -52], [120, 0, 84], [-120, 0, 84]], "dc-gris") + pieds([[-96, 12], [-40, 12], [30, 12], [92, 12]]) + b(-9, -48, 18, 30, 20, 8, "dc-lagonf", "dc-lagonf", "dc-lagonf") + b(-104, -13, 208, 26, 14, 8, "dc-encre", "dc-lagonf", "dc-lagonf") + b(-8, -16, 16, 4, 22, 14, "dc-fus", "dc-fus", "dc-fus") +
        colis(-86, -8, 14) + colis(-46, -8, 28) + `<path d="M${I(-22, 34, -14)}L${I(-22, 34, 15)}" class="dc-force"/>` + colis(58, -8, 14) + pieds([[-11, 66], [11, 66]]) + b(-13, 13, 26, 62, 14, 8, "dc-encre", "dc-lagonf", "dc-lagonf") + colis(-8, 34, 28);
    }, "Une ligne de tapis qui trie des colis : les grands partent sur le côté, poussés par un vérin"),
    // « À toi de tracer » (entrainements/tracer.html) : un crayon trace une flèche sur le dessin
    "tracer-forces": () => cadre(() => `<rect x="-300" width="840" height="120" class="dc-fond"/>` + tatami(112, 90, 98) + robot(104, 88, 1.35, "dc-lagonf") + tireSur(104, 52, 104, 110) + `<circle cx="104" cy="52" r="3.600" class="dc-blanc dc-tr"/>` + interro(82, 104) + interro(178, 100) + crayon(104, 113, 38) + symb(90, 66, "P"), "Un robot, et un crayon qui trace son poids"),
    "tracer-vitesses": () => cadre(() => `<rect x="-300" width="840" height="120" class="dc-fond"/><path d="M-300 104H540V260H-300Z" class="dc-gris"/><path d="M-300 104H540" class="dc-gros"/><circle cx="92" cy="62" r="42" class="dc-encre"/><circle cx="92" cy="62" r="34" class="dc-gris"/><path d="M92 28V96M58 62H126M68 38L116 86M68 86L116 38" class="dc-gros"/>` + tireSur(92, 62, 138, 62) + `<circle cx="92" cy="62" r="4.600" class="dc-soleil dc-tr"/>` + interro(92, 110) + tireSur(92, 20, 158, 20) + `<circle cx="92" cy="20" r="3.600" class="dc-blanc dc-tr"/>` + crayon(161, 20, 24) + symb(142, 58, "v"), "Une roue, et un crayon qui trace la vitesse du point du haut"),
    banc: () => cadre(() => `<rect width="240" height="120" class="dc-fond"/><path d="M-300 107H540V260H-300Z" class="dc-gris"/><path d="M96 8H214V15H96Z" class="dc-gris dc-tr"/><path d="M204 8h9v99h-9Z" class="dc-blanc dc-tr"/><path d="M204 22h4M204 32h4M204 42h4M204 52h4M204 62h4M204 72h4M204 82h4M204 92h4" class="dc-fin"/>` +
      `<path d="M56 86L131 20A7 7 0 0 1 143 25V54" class="dc-cote"/><circle cx="136" cy="25" r="7.500" class="dc-soleil dc-tr"/><circle cx="136" cy="25" r="2" class="dc-encre"/><path d="M168 47H204M168 92H204" class="dc-traj"/><path d="M143 52v26" class="dc-gros"/>` + [0, 1, 2, 3].map((i) => `<rect x="124" y="${74 - i * 6}" width="38" height="5.400" rx="2" class="${i % 2 ? "dc-fus" : "dc-lagonf"} dc-tr"/>`).join("") + `<rect x="121" y="80" width="44" height="3.500" class="dc-encre"/><path d="M178 86V66M172.500 72.500L178 66L183.500 72.500" class="dc-force"/>` +
      `<rect x="18" y="78" width="34" height="20" rx="4" class="dc-lagonf dc-tr"/><path d="M25 78v20M31 78v20M37 78v20" class="dc-fin"/><circle cx="60" cy="90" r="13" class="dc-bois dc-tr"/><circle cx="60" cy="90" r="9" class="dc-blanc dc-tr"/><path d="M60 82v16M52 90h16" class="dc-fin"/><path d="M16 103h62v4H16Z" class="dc-bois dc-tr"/><path d="M24 98v5M46 98v5M60 102v2" class="dc-gros"/>` +
      `<rect x="18" y="12" width="52" height="42" rx="6" class="dc-aile dc-tr"/><rect x="23" y="17" width="42" height="18" rx="2" class="dc-blanc dc-tr"/><path d="M30 31a14 14 0 0 1 28 0M44 31l8 -9" class="dc-gros"/><circle cx="30" cy="45" r="3" class="dc-encre"/><circle cx="58" cy="45" r="3" class="dc-encre"/><path d="M30 48C30 64 34 66 34 78M58 48C60 60 44 62 42 78" class="dc-cuivre"/>`, "Un banc d'essai : un treuil lève une charge devant une règle graduée")
  };
  // d'autres fichiers ajoutent leurs scènes avec les mêmes outils (assets/decor-e4.js) : SIP.decor.ajouter(nom, () => "<svg…>")
  SIP.decor = { panorama, bandeau, scene: (nom) => (SCENES[nom] ? SCENES[nom]() : ""), scenes: Object.keys(SCENES), cle, ajouter: (nom, f) => { SCENES[nom] = f; }, outils: { P, g, cadre, palme, eolienne, pylone, fil, panneaux, vagues, pompage, robot, tatami, planeur, pirogue } };
  // <div data-decor="robots"></div> : une scène ; <div data-decor="classe:BTS2"></div> : le morceau de paysage d'une classe
  const remplir = () => document.querySelectorAll("[data-decor]").forEach((d) => { if (d.firstChild) return; const n = d.dataset.decor; d.innerHTML = /^classe:/.test(n) ? bandeau(n.slice(7)) : SIP.decor.scene(n); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", remplir); else remplir();
})(window.SIP);
