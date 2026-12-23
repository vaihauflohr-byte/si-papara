/* =====================================================================
   SI Papara — « Vérifie que tu as compris », deuxième partie (22 décembre 2026) : les 19 fiches qui n'avaient pas encore leurs questions.
   DS 08 phy-ondes, info-transmission · DS 09 meca-dynamique, phy-gravitation · DS 10 auto-schema-bloc, auto-performances, auto-correcteur ·
   DS 11 meca-liaisons, meca-fluides · DS 12 ener-circuits · DS 13 ana-comportement · DS 14 ener-sources ·
   en autonomie : innov-conception, phy-optique, info-logique, ener-convertisseur, dd-environnement, phy-fluides, phy-electricite.
   Format : en-tête de assets/verif.js ; première partie : contenu/verif-bac.js. Huit questions par fiche, dans l'ordre de ses parties.
   Les images viennent de la banque des questions (SIP.des, assets/dessins.js) ou des petits outils ci-dessous.
   Une question numérique : gen(r) tire ses valeurs, la réponse et la correction sont calculées avec les mêmes.
   ===================================================================== */
window.SIP = window.SIP || {};
SIP.VERIF_BAC = SIP.VERIF_BAC || {};
(function (SIP) {
  const V = SIP.VERIF_BAC;
  const { v } = SIP.FICHE_OUTILS;
  const fr = (a, b) => SIP.ANIM.fr(a, b), nf3 = (x) => SIP.ANIM.nf3z(x);
  // nombre avec d décimales : 1 250,5
  const fx = (x, d = 0) => { const [e, f] = Math.abs(Number(x)).toFixed(d).split("."); return (x < 0 ? "−" : "") + e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (f ? "," + f : ""); };
  const p10 = (k) => `10<sup>${k < 0 ? "−" + -k : k}</sup>`;
  const sci = (x) => { const e = Math.floor(Math.log10(Math.abs(Number(x.toPrecision(3))))); return e >= -1 && e < 3 ? nf3(x) : `${fx(x / 10 ** e, 2)}·${p10(e)}`; };          // 6,28·10⁻³ ; de 0,1 à 999, sans puissance
  const sciU = (x) => sci(x).replace(/<sup>(.*?)<\/sup>/, (_, k) => k.replace("−", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]));          // la même, en texte simple : pour les choix d'une question
  const non = (t) => `<span class="sr">non (</span><span style="display:inline-block;border-top:1px solid currentColor;line-height:1.1;padding-top:1px">${t}</span><span class="sr">)</span>`;
  const prog = (...l) => `<pre class="code" style="margin:6px 0 2px">${l.map((s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;")).join("\n")}</pre>`;
  const g = 9.81, G_ = 6.67e-11, MT = 5.97e24, RT = 6.37e6;

  // ---------------------------------------------------------------- petits dessins
  const des = (n, o) => (SIP.des ? SIP.des(n, o || {}) : "");
  const sv = (w, h, label, c) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${Math.round(w * 1.2)}px" role="img" aria-label="${label}" font-family="system-ui,sans-serif" font-size="14" fill="currentColor">${c}</svg>`;
  const tx = (x, y, t, o) => `<text x="${x}" y="${y}"${o || ""}>${t}</text>`, M = ' text-anchor="middle"', B = ' font-weight="700"', AC = "var(--accent)", RO = "var(--bad)", VE = "var(--good)", OR = "var(--warn)";
  const ln = (x1, y1, x2, y2, o) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${o || ' stroke-width="1.6"'}/>`;
  const fl = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), k = 9, p = (d) => `${(x2 - k * Math.cos(a + d)).toFixed(1)},${(y2 - k * Math.sin(a + d)).toFixed(1)}`; return `<g stroke="${c || "currentColor"}" fill="${c || "currentColor"}"><line x1="${x1}" y1="${y1}" x2="${(x2 - 6 * Math.cos(a)).toFixed(1)}" y2="${(y2 - 6 * Math.sin(a)).toFixed(1)}" stroke-width="${w || 2.4}"/><polygon points="${x2},${y2} ${p(0.42)} ${p(-0.42)}" stroke="none"/></g>`; };
  const bo = (x, y, w, h, c, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c || "currentColor"}" fill-opacity="${o == null ? 0.12 : o}" stroke="${c || "currentColor"}" stroke-width="1.5"/>`;
  // un tableau : la première ligne est l'en-tête ; larg : la largeur de chaque colonne ; ici : le rang de la ligne en couleur
  const tabl = (label, lignes, larg, ici) => { const W = larg.reduce((a, b) => a + b, 0), h = 27, X = (j) => 6 + larg.slice(0, j).reduce((a, b) => a + b, 0);
    return sv(W + 12, lignes.length * h + 12, label, lignes.map((l, i) => l.map((t, j) => `<rect x="${X(j)}" y="${6 + i * h}" width="${larg[j]}" height="${h}" fill="${i === ici ? OR : i ? "currentColor" : AC}" fill-opacity="${i === ici ? 0.2 : i ? 0.02 : 0.14}" stroke="currentColor" stroke-opacity=".45" stroke-width="1"/>${tx(X(j) + larg[j] / 2, 6 + i * h + 18.5, t, M + (i && j ? "" : B))}`).join("")).join("")); };
  // un caractère 8N1 sur la ligne : repos, start, D0 à D7, stop
  const chrono = (bits) => { const L = [0, ...bits, 1], x0 = 46, w = 30, hi = 34, lo = 74, Y = (b) => (b ? hi : lo); let d = `M14 ${hi}H${x0}`; L.forEach((b, i) => { d += `V${Y(b)}H${x0 + (i + 1) * w}`; }); d += `V${hi}H${x0 + 10 * w + 26}`;
    return sv(396, 112, "Chronogramme d'un caractère 8N1 : repos à 1, start à 0, puis les huit bits de données dans l'ordre d'arrivée, puis stop à 1", L.map((b, i) => ln(x0 + i * w, 20, x0 + i * w, 84, ' stroke-width=".8" stroke-dasharray="3 3" opacity=".6"') + tx(x0 + i * w + w / 2, 102, i === 0 ? "start" : i === 9 ? "stop" : "D" + (i - 1), M + ' font-size="12.500"')).join("") + ln(x0 + 10 * w, 20, x0 + 10 * w, 84, ' stroke-width=".8" stroke-dasharray="3 3" opacity=".6"') + `<path d="${d}" fill="none" stroke="${AC}" stroke-width="3"/>` + tx(10, 26, "1", ' font-size="12.500"') + tx(10, 78, "0", ' font-size="12.500"')); };
  // le spectre, et une longueur d'onde marquée
  const spectre = (l) => { const X = (n) => 20 + (n - 200) * 0.3, g = l > 1000; return sv(400, 92, `Axe des longueurs d'onde de 200 à 1 400 nanomètres ; une flèche à ${l} nanomètres`, `<defs><linearGradient id="vb2sp" x1="0" x2="1"><stop offset="0" stop-color="#6a2bb8"/><stop offset=".25" stop-color="#1a8be0"/><stop offset=".38" stop-color="#23b34a"/><stop offset=".5" stop-color="#f2de24"/><stop offset=".68" stop-color="#e2392e"/><stop offset="1" stop-color="#7a1410"/></linearGradient></defs>${bo(X(200), 34, X(400) - X(200), 26)}<rect x="${X(400)}" y="34" width="${X(800) - X(400)}" height="26" fill="url(#vb2sp)"/>${bo(X(800), 34, X(1400) - X(800), 26)}${[400, 800].map((n) => tx(X(n), 78, n + " nm", M + ' font-size="13"')).join("")}${fl(X(l), 6, X(l), 32, RO, 3)}${tx(X(l) + (g ? -8 : 8), 18, fx(l) + " nm", B + (g ? ' text-anchor="end"' : ""))}`); };
  const orbite = (o) => sv(372, 190, "Un satellite S sur une orbite circulaire autour de la Terre", `<circle cx="150" cy="96" r="76" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="6 4"/><circle cx="150" cy="96" r="30" fill="${AC}" fill-opacity=".30" stroke="${AC}" stroke-width="1.8"/>${tx(150, 101, "Terre", M + B)}<circle cx="226" cy="96" r="6" fill="currentColor"/>${tx(236, 114, "S", B)}${(o.v ? fl(226, 88, 226, 34, AC, 3) + tx(234, 46, o.v, B + ` fill="${AC}"`) : "") + (o.F ? fl(218, 96, 186, 96, RO, 3) + tx(196, 86, o.F, B + ` fill="${RO}"`) : "") + (o.h ? tx(236, 134, o.h) : "")}`);
  const verite = (S, tetes) => tabl(`Table de vérité : S vaut ${S.split("").join(", ")} pour a b égal à 00, 01, 10, 11`, [tetes || ["a", "b", "S"], ...["00", "01", "10", "11"].map((e, i) => [e[0], e[1], S[i]])], [46, 46, 46]);
  const visEcrou = (p, N) => sv(400, 110, `Une vis de pas ${p} qui tourne à ${N} fait avancer un écrou`, `${bo(20, 40, 40, 34)}<rect x="60" y="50" width="270" height="14" fill="${AC}" fill-opacity=".22" stroke="currentColor" stroke-width="1.4"/>${Array.from({ length: 22 }, (_, i) => ln(66 + i * 12, 64, 72 + i * 12, 50, ' stroke-width="1.1"')).join("")}<rect x="170" y="34" width="54" height="46" rx="4" fill="var(--d-w, #fff)"/>${bo(170, 34, 54, 46, OR, 0.3)}${tx(197, 62, "écrou", M + B + ' font-size="13"')}${fl(232, 26, 290, 26, RO, 3)}${tx(296, 31, "v = ?", B)}${tx(40, 32, "vis", M + ' font-size="13"')}${tx(60, 100, "pas : " + p, B)}${tx(210, 100, "vitesse : " + N, B)}`);
  const vases = () => sv(340, 128, "Un tube fin et une grande cuve remplis d'eau à la même hauteur ; un point rouge au fond de chacun", `<path d="M50 20V104H74V20M150 20V104H310V20" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="51.500" y="34" width="21" height="69" fill="${AC}" fill-opacity=".30"/><rect x="151.500" y="34" width="157" height="69" fill="${AC}" fill-opacity=".30"/><circle cx="62" cy="94" r="5" fill="${RO}"/><circle cx="230" cy="94" r="5" fill="${RO}"/>${tx(62, 124, "A", M + B)}${tx(230, 124, "B", M + B)}${ln(86, 34, 138, 34, ' stroke-width="1" stroke-dasharray="4 3"')}${ln(86, 104, 138, 104, ' stroke-width="1" stroke-dasharray="4 3"')}${fl(112, 69, 112, 36)}${fl(112, 69, 112, 102)}${tx(119, 74, "5 m", B + ' font-size="13"')}`);
  const conduite = (d1, d2, a, b) => sv(400, 116, `Une conduite passe du diamètre ${d1} au diamètre ${d2}`, `<path d="M14 18H170C200 18 204 38 232 38H386V78H232C204 78 200 98 170 98H14Z" fill="${AC}" fill-opacity=".20" stroke="none"/><path d="M14 18H170C200 18 204 38 232 38H386M14 98H170C200 98 204 78 232 78H386" fill="none" stroke="currentColor" stroke-width="2.200"/>${fl(24, 58, 62, 58, AC, 3)}${tx(110, a ? 50 : 63, "Ø " + d1, M + B)}${tx(110, 74, a, M)}${tx(312, b ? 54 : 63, "Ø " + d2, M + B)}${tx(312, 72, b, M + B)}`);
  const eolienne = (R, w) => sv(330, 168, `Une éolienne de rayon ${R} dans un vent de ${w}`, `<path d="M196 162L200 66h6l4 96Z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="1.300"/><circle cx="203" cy="66" r="50" fill="none" stroke="currentColor" stroke-width="1.200" stroke-dasharray="5 4"/>${[-90, 30, 150].map((a) => { const u = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180); return ln(203, 66, (203 + 50 * u).toFixed(1), (66 + 50 * q).toFixed(1), ' stroke-width="5" stroke-linecap="round"'); }).join("")}<circle cx="203" cy="66" r="6" fill="${AC}"/>${[40, 66, 92].map((y) => fl(40, y, 110, y, AC, 3)).join("")}${tx(75, 122, w, M + B)}${tx(262, 40, "R = " + R, B)}`);

  // un couple moteur au cours du temps : le démarrage, puis la vitesse constante
  const paliers = () => sv(360, 142, "Couple du moteur : 12 newtons-mètres pendant le démarrage, puis 8 newtons-mètres à vitesse constante", `${fl(46, 116, 344, 116, "", 1.6)}${fl(46, 122, 46, 10, "", 1.6)}${tx(54, 16, "couple (N·m)", ' font-size="12.500"')}${tx(340, 134, "t", M)}<path d="M46 116V40H150V66H326" fill="none" stroke="${AC}" stroke-width="3"/>${ln(46, 66, 150, 66, ' stroke-width="1" stroke-dasharray="4 3"')}${tx(38, 45, "12", ' text-anchor="end"' + B)}${tx(38, 71, "8", ' text-anchor="end"' + B)}${tx(98, 134, "démarrage", M + ' font-size="12.500"')}${tx(238, 134, "vitesse constante", M + ' font-size="12.500"')}`);
  const pente = () => sv(340, 132, "Un chariot de 50 kilogrammes monte une pente de 10 degrés", `<path d="M20 116H320L320 63Z" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-width="1.800"/>${tx(112, 112, "10°", B + ' font-size="13"')}<g transform="translate(176 88) rotate(-10)">${bo(-34, -36, 68, 26, AC, 0.25)}<circle cx="-20" cy="-6" r="6" fill="currentColor"/><circle cx="20" cy="-6" r="6" fill="currentColor"/>${tx(0, -18, "50 kg", M + B + ' font-size="13"')}${fl(38, -23, 92, -23, RO, 3)}${tx(66, -32, "F = ?", M + B + ` fill="${RO}"`)}</g>`);
  // un drone sous-marin : deux profondeurs, ou les deux forces
  const drone = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="30" ry="13" fill="${OR}" fill-opacity=".45" stroke="currentColor" stroke-width="1.600"/><circle cx="${x + 13}" cy="${y - 2}" r="5" fill="var(--d-w, #fff)" stroke="currentColor" stroke-width="1.300"/><path d="M${x - 30} ${y}l-12 -9v18Z" fill="currentColor"/>`;
  const plongee = (m) => sv(340, 152, m ? `Un drone sous-marin de ${m} entre deux eaux, avec son poids et la poussée d'Archimède` : "Un drone sous-marin à 5 mètres puis à 20 mètres de profondeur", `<rect x="8" y="22" width="324" height="124" rx="4" fill="${AC}" fill-opacity=".18"/><path d="M8 22q13 -7 27 0t27 0t27 0t27 0t27 0t27 0t27 0t27 0t27 0t27 0t27 0t27 0" fill="none" stroke="${AC}" stroke-width="2.200"/>` + (m ? `${drone(170, 84)}${fl(170, 70, 170, 34, AC, 3)}${fl(170, 98, 170, 134, RO, 3)}${tx(180, 46, "Π", B)}${tx(180, 132, "P", B)}${tx(216, 89, m, B)}` : `${drone(96, 48)}${drone(236, 122)}${tx(140, 53, "5 m", B)}${tx(280, 127, "20 m", B)}${fl(118, 68, 196, 108, "", 2)}`));
  const aile = () => sv(320, 110, "Une aile de profil avance vers la gauche dans l'air", `<path d="M74 66C82 44 132 38 178 46C216 52 244 62 262 70C222 72 180 72 140 74C106 76 78 76 74 66Z" fill="${AC}" fill-opacity=".25" stroke="currentColor" stroke-width="1.800"/>${fl(62, 62, 12, 62, AC, 3)}${tx(38, 52, "v", M + B + ` fill="${AC}"`)}${tx(170, 65, "aile", M + ' font-size="13"')}<path d="M288 40H250M300 62H278M288 86H236" stroke="currentColor" stroke-width="1.300" stroke-dasharray="6 4" fill="none"/>`);
  const panneaux = () => { const P = (x) => `${bo(x, 26, 96, 52, AC, 0.22)}${[1, 2, 3].map((i) => ln(x + i * 24, 26, x + i * 24, 78, ' stroke-width="1"')).join("")}${ln(x, 52, x + 96, 52, ' stroke-width="1"')}${tx(x + 7, 21, "−", B)}${tx(x + 82, 21, "+", B)}`; return sv(330, 112, "Deux panneaux solaires branchés en série : le plus de l'un relié au moins de l'autre", `${P(44)}${P(190)}<path d="M140 52H190M44 52H16V96M286 52H314V96" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="100" r="4" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="314" cy="100" r="4" fill="none" stroke="currentColor" stroke-width="1.600"/>${tx(28, 105, "−", B)}${tx(292, 105, "+", B)}`); };
  const i2c = () => sv(360, 116, "Une carte Arduino reliée à un capteur par deux fils, SCL et SDA", `${bo(12, 18, 104, 76, AC, 0.2)}${bo(256, 28, 92, 56, OR, 0.25)}${tx(64, 50, "carte", M + B)}${tx(64, 68, "Arduino", M + B)}${tx(302, 61, "capteur", M + B)}${ln(116, 42, 256, 42, ' stroke-width="2.200"')}${ln(116, 70, 256, 70, ' stroke-width="2.200"')}${tx(186, 36, "SCL", M + B + ' font-size="13"')}${tx(186, 86, "SDA", M + B + ' font-size="13"')}`);
  // un réservoir surélevé et son robinet, ou un réservoir percé
  const reservoir = (h) => sv(330, 164, `Un réservoir est ${h} mètres plus haut qu'un robinet fermé`, `${bo(22, 14, 84, 40)}<rect x="23.500" y="26" width="81" height="26.500" fill="${AC}" fill-opacity=".35"/>${ln(30, 54, 30, 150)}${ln(98, 54, 98, 150)}${ln(10, 150, 320, 150, ' stroke-width="2"')}<path d="M64 54V130H226" fill="none" stroke="${AC}" stroke-width="6" stroke-opacity=".7"/><path d="M226 122h20v8h10v10h-8v-4h-22Z" fill="currentColor"/><path d="M231 122v-8M225 113h12" stroke="currentColor" stroke-width="3"/>${tx(262, 128, "p = ?", B + ` fill="${RO}"`)}${ln(112, 26, 176, 26, ' stroke-width="1" stroke-dasharray="4 3"')}${fl(166, 70, 166, 28)}${fl(166, 70, 166, 128)}${tx(174, 82, h + " m", B)}`);
  const perce = () => sv(330, 166, "Un réservoir de 6 mètres de haut, rempli jusqu'à 5 mètres, percé à 1 mètre du sol", `<path d="M110 22V154H214V22" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="111.500" y="44" width="101" height="109" fill="${AC}" fill-opacity=".28"/>${ln(12, 155, 322, 155, ' stroke-width="2"')}<path d="M215 132q40 0 56 23" fill="none" stroke="${AC}" stroke-width="4"/><circle cx="214" cy="132" r="4" fill="${RO}"/>${[[74, 22, "6 m"], [26, 44, "5 m"]].map(([x, y, t]) => fl(x, 90, x, y + 1) + fl(x, 90, x, 153) + tx(x + 6, 100, t, B + ' font-size="13"') + ln(x - 6, y, 108, y, ' stroke-width="1" stroke-dasharray="4 3"')).join("")}${tx(224, 124, "trou à 1 m", B + ' font-size="13"')}`);
  // deux barres d'énergie à la même échelle ; une décharge ; un fragment alt
  const barres = (label, L) => sv(350, 22 + L.length * 32, label, L.map(([n, x, c], i) => tx(92, 32 + i * 32, n, ' text-anchor="end" font-size="13"') + `<rect x="100" y="${16 + i * 32}" width="${Math.round(x * 64)}" height="22" rx="3" fill="${c}" fill-opacity=".55" stroke="currentColor" stroke-width="1"/>` + tx(108 + Math.round(x * 64), 32 + i * 32, fx(x, 2) + " eV", B + ' font-size="13"')).join(""));
  const decharge = () => sv(330, 142, "Décharge d'un condensateur : la tension part de 10 volts et diminue de moins en moins vite", `${fl(44, 116, 318, 116, "", 1.6)}${fl(44, 122, 44, 10, "", 1.6)}${tx(52, 16, "u (V)", ' font-size="12.500"')}${tx(314, 134, "t", M)}<path d="M44 34${Array.from({ length: 27 }, (_, i) => `L${44 + (i + 1) * 10} ${(116 - 82 * Math.exp(-(i + 1) / 6)).toFixed(1)}`).join("")}" fill="none" stroke="${OR}" stroke-width="3"/>${tx(38, 39, "10", ' text-anchor="end"' + B)}${ln(104, 116, 104, 85.8, ' stroke-width="1" stroke-dasharray="4 3"')}${ln(44, 85.8, 104, 85.8, ' stroke-width="1" stroke-dasharray="4 3"')}<circle cx="104" cy="85.800" r="4" fill="${RO}"/>${tx(38, 90, "?", ' text-anchor="end"' + B + ` fill="${RO}"`)}${tx(104, 134, "τ", M + B)}`);
  const alt = () => sv(340, 142, "Un fragment alt avec deux branches : si un obstacle est vu, reculer ; sinon, avancer", `<rect x="14" y="12" width="312" height="118" fill="none" stroke="currentColor" stroke-width="1.800"/><path d="M14 12h52v14l-10 10H14Z" fill="${AC}" fill-opacity=".25" stroke="currentColor" stroke-width="1.400"/>${tx(36, 29, "alt", M + B)}${ln(14, 78, 326, 78, ' stroke-width="1.400" stroke-dasharray="7 5"')}${tx(76, 32, "[obstacle vu]", B + ' font-size="13"')}${tx(24, 96, "[sinon]", B + ' font-size="13"')}${fl(96, 62, 246, 62, AC)}${tx(170, 55, "reculer()", M + ' font-size="13"')}${fl(96, 118, 246, 118, AC)}${tx(170, 111, "avancer()", M + ' font-size="13"')}`);

  /* ==================================================================== DS 08 */
  /* ------------------------------------------------ Ondes, son et interférences */
  V["phy-ondes"] = [
    { apres: "essentiel", type: "qcm",
      q: "Dehors, dans l'espace, un astronaute frappe la coque de la station avec un marteau. Un deuxième, à 3 m de lui, relié à rien, entend-il le coup ?",
      choix: ["Non : sans matière, le son ne se propage pas", "Oui, mais bien plus faiblement que dans l'air", "Oui, avec un retard d'environ un centième de seconde"], bonne: 0,
      expl: "Le son est une onde <b>mécanique</b> : il lui faut un milieu matériel. Dans le vide, seules les ondes électromagnétiques passent : c'est pourquoi les astronautes se parlent par radio." },
    { apres: "essentiel", type: "vf",
      q: "Un son passe de l'air dans l'eau : sa fréquence ne change pas, mais sa longueur d'onde augmente.",
      vrai: true, expl: `La fréquence est fixée par la source. Dans l'eau, le son va plus vite (1 500 m/s au lieu de 340), donc λ = ${fr("v", "f")} est multipliée par 4,4.` },
    { apres: "formules", type: "num",
      gen(r) { const dt = r.tirer([1.5, 2.4, 3.2, 4.1, 5.8]), d = (340 * dt * 1e-3) / 2 * 100;
        return { q: "Le capteur à ultrasons du robot reçoit l'écho de l'adversaire. À quelle distance est-il ?", fig: des("ultrason", { c: "v = 340 m/s", t: `Δt = ${fx(dt, 1)} ms`, d: "d = ?" }), rep: d, unite: "cm",
          expl: `L'onde fait l'<b>aller et le retour</b> : d = ${fr("v·Δt", "2")} = ${fr(`340 × ${fx(dt, 1)}·${p10(-3)}`, "2")} = ${nf3(d / 100)} m, soit ${nf3(d)} cm.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const f = r.tirer([25, 40, 50, 80]), [mil, c] = r.tirer([["l'air", 340], ["l'eau", 1500]]), la = c / (f * 1e3) * 1e3;
        return { q: `Longueur d'onde de ces ultrasons dans ${mil} ?`, fig: des("onde", { T: "λ = ?", L: [`f = ${f} kHz`, `v = ${fx(c)} m/s`] }), rep: la, unite: "mm",
          expl: `λ = ${fr("v", "f")} = ${fr(fx(c), `${f}·${p10(3)}`)} = ${sci(la / 1e3)} m, soit ${nf3(la)} mm. La fréquence doit être en <b>hertz</b>, pas en kilohertz.` }; } },
    { apres: "methode", type: "ordre",
      q: "Deux machines différentes tournent en même temps. Remets dans l'ordre le calcul du niveau sonore total.",
      items: [`Calculer l'intensité de chaque machine : I = I<sub>0</sub>·10<sup>L/10</sup>`, "Additionner les deux intensités", `Revenir en décibels : L = 10·log ${fr("I", "I<sub>0</sub>")}`, "Comparer au seuil de 85 dB et conclure"],
      expl: "On ne peut additionner que des <b>intensités</b>, en W/m². Les décibels ne s'ajoutent jamais directement." },
    { apres: "exemple", type: "num",
      gen(r) { const L1 = r.tirer([96, 98, 100, 102]), r1 = r.tirer([1, 2, 3]), k = r.tirer([4, 5, 8, 10]), L2 = L1 - 20 * Math.log10(k);
        return { q: "Quel niveau sonore reçoit le spectateur ?", fig: sv(400, 104, `Une enceinte : ${L1} décibels à ${r1} mètres ; un spectateur à ${r1 * k} mètres`, `${bo(16, 30, 34, 50, AC, 0.25)}<circle cx="33" cy="64" r="9" fill="none" stroke="currentColor" stroke-width="1.600"/><circle cx="33" cy="43" r="5" fill="none" stroke="currentColor" stroke-width="1.600"/>${[0, 1, 2].map((i) => `<path d="M${64 + i * 16} ${40 - i * 6}q${10 + i * 3} ${15 + i * 6} 0 ${30 + i * 12}" fill="none" stroke="${AC}" stroke-width="2"/>`).join("")}<circle cx="150" cy="56" r="5" fill="${RO}"/>${tx(150, 40, L1 + " dB", M + B)}${tx(150, 80, r1 + " m", M)}<circle cx="352" cy="38" r="8" fill="currentColor"/><path d="M340 78v-18a12 12 0 0 1 24 0v18" fill="currentColor" fill-opacity=".5"/>${tx(352, 98, r1 * k + " m", M)}${tx(290, 50, "L = ?", B)}`), rep: L2, unite: "dB", tol: 0.6,
          expl: `Distance multipliée par ${k} : L<sub>2</sub> = L<sub>1</sub> − 20·log ${fr("r<sub>2</sub>", "r<sub>1</sub>")} = ${L1} − 20·log ${k} = ${L1} − ${nf3(20 * Math.log10(k))} = ${nf3(L2)} dB.` }; } },
    { apres: "pieges", type: "qcm",
      gen(r) { const L = r.tirer([68, 70, 74, 78]); return { q: `Une pompe fait ${L} dB. On en installe une deuxième, identique, juste à côté. Quel niveau avec les deux ?`, choix: [`${L + 3} dB`, `${2 * L} dB`, `${L} dB`, `${L + 10} dB`], bonne: 0,
          expl: `L'intensité double : +3 dB, donc ${L + 3} dB. ${2 * L} dB, ce serait plus fort qu'un avion au décollage. Et +10 dB demanderait dix pompes.` }; } },
    { apres: "pieges", type: "qcm",
      gen(r) { const L = r.tirer([80, 84, 86, 90]); return { q: `À 3 m d'un groupe électrogène, on mesure ${L} dB. Que mesure-t-on à 6 m, dehors ?`, choix: [`${L - 6} dB`, `${L / 2} dB`, `${L - 3} dB`, `${L - 12} dB`], bonne: 0,
          expl: "Distance doublée : l'énergie se répartit sur une sphère quatre fois plus grande. L'intensité est divisée par 4, soit −6 dB. Le niveau en dB, lui, n'est jamais divisé par 2." }; } },
  ];

  /* ------------------------------------------------ Trames, protocoles et réseaux */
  V["info-transmission"] = [
    { apres: "essentiel", type: "qcm",
      q: "Sur ce bus I2C, le capteur doit envoyer sa mesure à la carte. Qui fournit l'horloge ?", fig: i2c(),
      choix: ["La carte, qui est le maître, sur la ligne SCL", "Le capteur, puisqu'il parle, sur la ligne SDA", "Personne : l'I2C est une liaison asynchrone"], bonne: 0,
      expl: "En I2C, le <b>maître</b> cadence tous les échanges sur SCL, même quand c'est l'esclave qui envoie les données sur SDA. L'horloge commune fait de l'I2C une liaison <b>synchrone</b>." },
    { apres: "essentiel", type: "vf",
      q: "Sur une liaison série asynchrone au repos, la ligne est à 0, et le bit de start la fait passer à 1.", fig: des("uart", { d: 8, s: 1 }),
      vrai: false, expl: "C'est l'inverse : repos à <b>1</b>, start à <b>0</b>. Cette descente prévient le récepteur qu'un caractère commence ; le stop ramène la ligne à 1." },
    { apres: "formules", type: "num",
      gen(r) { const D = r.tirer([4800, 9600, 19200]), n = r.tirer([12, 16, 20, 24]), t = (n * 10) / D * 1e3;
        return { q: `Durée d'envoi d'un message de ${n} caractères ?`, fig: des("uart", { d: 8, s: 1, L: [`format 8N1 ; débit ${fx(D)} bit/s`, `${n} caractères : t = ?`] }), rep: t, unite: "ms",
          expl: `En 8N1, un caractère prend 1 start + 8 données + 1 stop = 10 bits. t = ${fr(`${n} × 10`, fx(D))} = ${sci(t / 1e3)} s, soit ${nf3(t)} ms.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const n = r.tirer([24, 25, 26, 27, 28]), h = 2 ** (32 - n) - 2, der = 256 - 2 ** (32 - n);
        return { q: "Combien d'appareils peut-on adresser dans ce réseau ?", fig: des("ip", { n, rows: [["réseau", "192.168.10.0"], ["masque", `255.255.255.${der}`]], L: [`préfixe /${n} : ${32 - n} bits pour les appareils`] }), rep: h, unite: "appareils", tol: 0.01, entier: true,
          expl: `2<sup>${32 - n}</sup> − 2 = ${2 ** (32 - n)} − 2 = ${h}. On retire l'adresse du réseau et celle de diffusion, interdites aux appareils.` }; } },
    { apres: "methode", type: "ordre",
      q: "Remets dans l'ordre la lecture d'un caractère sur un oscilloscope.",
      items: ["Repérer le start : la ligne descend de 1 à 0", `Découper en cases de durée T<sub>b</sub> = ${fr("1", "D")}`, "Lire les bits dans l'ordre d'arrivée : D0 d'abord", "Réécrire l'octet de D7 à D0", "Convertir en hexadécimal, puis en caractère ou en valeur"],
      expl: "Le premier bit reçu est le poids <b>faible</b>. Si on oublie de retourner l'octet, on décode un autre nombre." },
    { apres: "exemple", type: "qcm",
      gen(r) { const o = r.tirer([0x29, 0x4b, 0x35, 0x6c, 0x53]), bits = Array.from({ length: 8 }, (_, i) => (o >> i) & 1), h = (x) => "0x" + (x & 255).toString(16).toUpperCase().padStart(2, "0"), envers = parseInt(bits.join(""), 2);
        return { q: "Quel octet cette trame transporte-t-elle ?", fig: chrono(bits), choix: [h(o), h(envers), h(~o), h(o << 1)], bonne: 0,
          expl: `Dans l'ordre d'arrivée : ${bits.join(" ")}. On retourne, de D7 à D0 : ${bits.slice().reverse().slice(0, 4).join("")} ${bits.slice().reverse().slice(4).join("")}, soit ${h(o)}. ${h(envers)} vient d'une lecture sans retourner l'octet ; ${h(o << 1)}, du start compté comme une donnée.` }; } },
    { apres: "pieges", type: "num",
      gen(r) { const D = r.tirer([9600, 19200, 57600, 115200]); return { q: `Une liaison 8N1 fonctionne à ${fx(D)} bit/s. Combien d'octets de données passent chaque seconde, au mieux ?`, fig: des("uart", { d: 8, s: 1, L: [`${fx(D)} bits par seconde`] }), rep: D / 10, unite: "octets/s", tol: 0.5, entier: true,
          expl: `Chaque octet occupe <b>10</b> bits sur la ligne, pas 8 : ${fr(fx(D), "10")} = ${fx(D / 10)} octets par seconde.` }; } },
    { apres: "pieges", type: "vf",
      q: "Un parasite inverse <b>deux</b> bits d'un caractère envoyé avec un bit de parité. Le récepteur s'en aperçoit.",
      vrai: false, expl: "Deux erreurs se compensent : le nombre de 1 garde la même parité. La parité détecte <b>une</b> erreur (ou un nombre impair), sans dire où. Pour mieux protéger, on utilise un CRC." },
  ];

  /* ==================================================================== DS 09 */
  /* ------------------------------------------------ Principe fondamental de la dynamique */
  V["meca-dynamique"] = [
    { apres: "essentiel", type: "qcm",
      q: "Le moteur d'un treuil donne 12 N·m pendant le démarrage, puis 8 N·m quand la charge monte à vitesse constante. À quoi servaient les 4 N·m de plus ?", fig: paliers(),
      choix: ["À accélérer la charge et tout ce qui tourne", "À vaincre les frottements, plus forts au départ", "À compenser le rendement du réducteur"], bonne: 0,
      expl: "Seul l'<b>excédent</b> de couple accélère : C<sub>m</sub> − C<sub>r</sub> = J·α. À vitesse constante, α = 0 : le moteur ne donne plus que le couple résistant." },
    { apres: "essentiel", type: "vf",
      q: "Ces deux volants ont la même masse. Celui dont la matière est loin de l'axe est le plus difficile à lancer.", fig: des("inertie", { forme: "pleinCouronne", L: ["même masse"] }),
      vrai: true, expl: "Le moment d'inertie compte la masse <b>et</b> le carré de sa distance à l'axe : J = m·d² pour une masse ponctuelle. Loin de l'axe, elle pèse bien plus dans la rotation." },
    { apres: "formules", type: "num",
      gen(r) { const m = r.tirer([0.8, 1, 1.2, 1.5]), vv = r.tirer([0.6, 0.8, 1, 1.2]), t = r.tirer([0.4, 0.5, 0.8]), Fr = r.tirer([0.4, 0.5, 0.6]), a = vv / t, F = m * a + Fr;
        return { q: `Le robot passe de 0 à ${fx(vv, 2)} m/s en ${fx(t, 2)} s. Quelle force motrice lui faut-il ?`, fig: des("vehicule", { m: fx(m, 2) + " kg", F: "F = ?", L: [`frottements : ${fx(Fr, 2)} N`, `v : 0 → ${fx(vv, 2)} m/s`, `en ${fx(t, 2)} s`] }), rep: F, unite: "N",
          expl: `a = ${fr(fx(vv, 2), fx(t, 2))} = ${nf3(a)} m/s². F − F<sub>r</sub> = m·a, donc F = ${fx(m, 2)} × ${nf3(a)} + ${fx(Fr, 2)} = ${nf3(F)} N. Le moteur doit vaincre les frottements <b>et</b> accélérer.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const J = r.tirer([0.02, 0.04, 0.05, 0.08]), N = r.tirer([900, 1200, 1500]), t = r.tirer([2, 2.5, 4]), Cr = r.tirer([0.5, 0.8, 1.2]), al = (2 * Math.PI * N) / 60 / t, C = J * al + Cr;
        return { q: `On veut atteindre cette vitesse en ${fx(t, 1)} s, en partant de l'arrêt. Quel couple moteur faut-il ?`, fig: des("arbre", { C: "C_m = ?", N: `N = ${fx(N)} tr/min`, J: `J = ${fx(J, 2)} kg·m²`, L: [`C_r = ${fx(Cr, 1)} N·m`, `en ${fx(t, 1)} s`] }), rep: C, unite: "N·m",
          expl: `ω = ${fr(`2π × ${fx(N)}`, "60")} = ${nf3(al * t)} rad/s ; α = ${fr(nf3(al * t), fx(t, 1))} = ${nf3(al)} rad/s². C<sub>m</sub> = J·α + C<sub>r</sub> = ${fx(J, 2)} × ${nf3(al)} + ${fx(Cr, 1)} = ${nf3(C)} N·m.` }; } },
    { apres: "methode", type: "ordre",
      q: "Quel couple moteur au démarrage ? Remets les étapes dans l'ordre.",
      items: [`Calculer l'accélération pendant la phase : a = ${fr("Δv", "Δt")}`, "Isoler la charge et écrire le PFD : F = m·a + F<sub>r</sub>", "Passer à la roue : C = F·R", `Remonter le réducteur : C<sub>e</sub> = ${fr("r·C<sub>s</sub>", "η")}`, "Comparer au couple que peut donner le moteur"],
      expl: "On part du mouvement voulu, et on remonte la chaîne de la charge jusqu'au moteur." },
    { apres: "exemple", type: "num",
      gen(r) { const Cs = r.tirer([0.6, 0.9, 1.2, 1.8]), n = r.tirer([20, 30, 40, 50]), eta = r.tirer([0.7, 0.75, 0.8, 0.9]), Ce = Cs / n / eta;
        return { q: "Quel couple le moteur doit-il fournir à l'entrée du réducteur ?", fig: des("chaine", { blocs: [["moteur", "C_e = ?"], ["réducteur", `r = 1/${n}`], ["roue", `${fx(Cs, 1)} N·m`]], bas: `rendement du réducteur : η = ${fx(eta, 2)}` }), rep: Ce * 1e3, unite: "mN·m",
          expl: `C<sub>e</sub> = ${fr("r·C<sub>s</sub>", "η")} = ${fr(fx(Cs, 1), `${n} × ${fx(eta, 2)}`)} = ${nf3(Ce)} N·m, soit ${nf3(Ce * 1e3)} mN·m. En remontant vers le moteur, on <b>divise</b> par le rendement.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Un disque passe de 0 à 1 500 tr/min en 3,0 s. Un élève écrit : α = 1 500 sur 3,0 = 500 rad/s². Qu'en penses-tu ?",
      choix: ["Faux : 1 500 tr/min font 157 rad/s, donc α = 52,4 rad/s²", "Juste : l'accélération est la vitesse sur la durée", "Faux : 1 500 tr/min font 25 rad/s, donc α = 8,33 rad/s²", "Faux : il fallait multiplier, α = 1 500 × 3,0"], bonne: 0,
      expl: `ω = ${fr("2π·N", "60")} = 157 rad/s. Diviser par 60 donne des <b>tours</b> par seconde (25), pas des radians.` },
    { apres: "pieges", type: "qcm",
      q: "Ce chariot monte à vitesse constante, avec 20 N de frottements. Quelle force motrice ?", fig: pente(),
      choix: ["105 N : le poids sur la pente, plus les frottements", "20 N : à vitesse constante, seuls les frottements", "0 N : pas d'accélération, donc pas de force", "511 N : tout le poids, plus les frottements"], bonne: 0,
      expl: "a = 0, donc F = m·g·sin α + F<sub>r</sub> = 50 × 9,81 × sin 10° + 20 = 85,2 + 20 = 105 N. Vitesse constante veut dire forces <b>équilibrées</b>, pas force nulle." },
  ];

  /* ------------------------------------------------ Gravitation et satellites */
  V["phy-gravitation"] = [
    { apres: "essentiel", type: "qcm",
      q: "Dans la station spatiale, à 400 km d'altitude, les astronautes flottent. Pourquoi ?",
      choix: ["Ils tombent autour de la Terre, avec la station", "La pesanteur est nulle dès qu'on quitte l'air", "La Lune compense l'attraction de la Terre"], bonne: 0,
      expl: "À 400 km, g vaut encore 8,69 m/s², presque autant qu'au sol. La station et ses occupants sont en chute libre permanente : ils tombent <b>ensemble</b>, donc rien ne les plaque au plancher." },
    { apres: "essentiel", type: "vf",
      q: `En orbite circulaire, la force exercée par la Terre a le même sens que la vitesse ${v("v")}.`, fig: orbite({ v: "v" }),
      vrai: false, expl: "La force est dirigée vers le <b>centre</b> de la Terre, perpendiculaire à la vitesse. Elle ne le fait ni accélérer ni ralentir : elle courbe sa trajectoire." },
    { apres: "formules", type: "num",
      gen(r) { const h = r.tirer([400, 550, 700, 1200, 2000]), d = RT + h * 1e3, vv = Math.sqrt((G_ * MT) / d) / 1e3;
        return { q: `Vitesse de ce satellite ? (G·M<sub>T</sub> = 3,98·${p10(14)} SI ; R<sub>T</sub> = 6 370 km)`, fig: orbite({ v: "v = ?", h: `h = ${fx(h)} km` }), rep: vv, unite: "km/s", tol: 1,
          expl: `r = 6 370 + ${fx(h)} = ${fx(6370 + h)} km = ${sci(d)} m. v = √${`<span style="white-space:nowrap">(${fr("G·M<sub>T</sub>", "r")})</span>`} = ${nf3(vv * 1e3)} m/s, soit ${nf3(vv)} km/s.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const h = r.tirer([300, 800, 1500, 3000]), d = RT + h * 1e3, gg = (G_ * MT) / d ** 2;
        return { q: `Intensité de la pesanteur g à cette altitude ? (G·M<sub>T</sub> = 3,98·${p10(14)} SI ; R<sub>T</sub> = 6 370 km)`, fig: orbite({ F: "F", h: `h = ${fx(h)} km` }), rep: gg, unite: "m/s²", tol: 1,
          expl: `g = ${fr("G·M<sub>T</sub>", "(R<sub>T</sub> + h)²")} avec R<sub>T</sub> + h = ${fx(6370 + h)} km = ${sci(d)} m : g = ${nf3(gg)} m/s². Il baisse avec l'altitude, sans jamais s'annuler.` }; } },
    { apres: "methode", type: "ordre",
      q: "Trouver la vitesse d'un satellite en orbite circulaire : remets les étapes dans l'ordre.",
      items: ["Choisir le système (le satellite) et le référentiel géocentrique", "Faire le bilan : une seule force, vers le centre de la Terre", "Écrire la 2<sup>e</sup> loi de Newton : la masse du satellite se simplifie", `Projeter sur ${v("u")}<sub>n</sub> : ${fr("v²", "r")} = ${fr("G·M<sub>T</sub>", "r²")}`, "Calculer v avec r = R<sub>T</sub> + h en mètres"],
      expl: "C'est toujours la même démonstration. Le jury attend le référentiel, le bilan des forces et la projection, pas seulement la formule finale." },
    { apres: "exemple", type: "num",
      gen(r) { const [h, vv] = r.tirer([[500, 7.61], [700, 7.5], [1000, 7.35], [20200, 3.87]]), d = 6370 + h, T = (2 * Math.PI * d) / vv / 60;
        return { q: "Durée d'un tour, en minutes ? (R<sub>T</sub> = 6 370 km)", fig: orbite({ v: `${fx(vv, 2)} km/s`, h: `h = ${fx(h)} km` }), rep: T, unite: "min", tol: 1,
          expl: `r = 6 370 + ${fx(h)} = ${fx(d)} km. T = ${fr("2π·r", "v")} = ${fr(`2π × ${fx(d)}`, fx(vv, 2))} = ${fx(T * 60)} s, soit ${nf3(T)} min. Des km avec des km/s : tout est cohérent.` }; } },
    { apres: "pieges", type: "qcm",
      gen(r) { const h = r.tirer([600, 800, 900]); return { q: "Quelle valeur faut-il mettre à la place de r dans les formules ?", fig: orbite({ F: "F", h: `h = ${h} km` }), choix: [`${fx(6370 + h)} km`, `${h} km`, "6 370 km", `${fx(6370 - h)} km`], bonne: 0,
          expl: `r se compte depuis le <b>centre</b> de la Terre : r = R<sub>T</sub> + h = 6 370 + ${h} = ${fx(6370 + h)} km. L'altitude h part du sol.` }; } },
    { apres: "pieges", type: "qcm",
      q: "On remplace un satellite de 500 kg par un satellite de 1 000 kg, sur la même orbite. Que devient la vitesse nécessaire ?",
      choix: ["Elle ne change pas", "Elle est divisée par 2", "Elle est multipliée par 2", "Elle est divisée par √2"], bonne: 0,
      expl: "Deux fois plus lourd : deux fois plus attiré, mais deux fois plus dur à dévier. La masse se simplifie : v ne dépend que de la Terre et du rayon de l'orbite." },
  ];

  /* ==================================================================== DS 10 */
  /* ------------------------------------------------ Schéma-bloc et fonction de transfert */
  V["auto-schema-bloc"] = [
    { apres: "essentiel", type: "qcm",
      q: "Une côte ralentit cette trottinette. Grâce à quel élément la commande va-t-elle réagir ?", fig: des("boucle", { E: "consigne", eps: "ε", blocs: [["correcteur"], ["hacheur"], ["moteur"]], retour: ["capteur"], S: "vitesse", M: "mesure", pert: "la côte" }),
      choix: ["Le capteur, qui mesure la vitesse réelle", "Le hacheur, qui règle la tension du moteur", "Le moteur, qui force davantage tout seul"], bonne: 0,
      expl: "Sans mesure, pas d'écart, donc pas de correction. Le capteur renvoie la vitesse au comparateur : l'écart ε augmente, et toute la chaîne directe suit." },
    { apres: "essentiel", type: "vf",
      q: "En boucle ouverte, l'effet d'une perturbation finit par être corrigé, mais plus lentement qu'en boucle fermée.", fig: des("boucle", { ouverte: true, E: "consigne", blocs: [["hacheur"], ["moteur"]], S: "vitesse", pert: "la charge" }),
      vrai: false, expl: "En boucle ouverte, personne ne mesure la sortie : la perturbation n'est <b>jamais</b> corrigée. Le système est rapide et stable, mais aveugle." },
    { apres: "formules", type: "num",
      gen(r) { const a = r.tirer([4, 5, 8, 10]), b = r.tirer([2.4, 3.6, 4.8]), c = r.tirer([20, 25, 30]); return { q: "Gain de la chaîne directe, en (tr/min)/V ?", fig: des("boucle", { ouverte: true, E: "ε", blocs: [["correcteur", "K_1 = " + a], ["hacheur", "K_2 = " + fx(b, 1)], ["moteur", "K_3 = " + c, "(tr/min)/V"]], S: "N" }), rep: a * b * c, unite: "(tr/min)/V", tol: 1,
          expl: `Des blocs en série se <b>multiplient</b> : H = ${a} × ${fx(b, 1)} × ${c} = ${nf3(a * b * c)} (tr/min)/V.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const H = r.tirer([200, 300, 400, 600]), K = r.tirer([0.01, 0.02, 0.03]), E = r.tirer([3, 4, 5]), S = (H / (1 + H * K)) * E;
        return { q: "Valeur de la sortie S en régime permanent ?", fig: des("boucle", { E: `E = ${E} V`, eps: "ε", blocs: [["chaîne directe", "H = " + H]], retour: ["capteur", "K_c = " + fx(K, 2)], S: "S = ?" }), rep: S, unite: "tr/min", tol: 1,
          expl: `S = ${fr("H", "1 + H·K<sub>c</sub>")}·E = ${fr(H, `1 + ${H} × ${fx(K, 2)}`)} × ${E} = ${fr(H, nf3(1 + H * K))} × ${E} = ${nf3(S)} tr/min. Écrire S = H·E, ce serait la boucle ouverte.` }; } },
    { apres: "methode", type: "ordre",
      q: "Exploiter un schéma-bloc : remets les étapes dans l'ordre.",
      items: ["Repérer consigne, mesure, écart, sortie, perturbation", "Relever le gain de chaque bloc, avec son unité", "Multiplier les gains de la chaîne directe : H", `Écrire S = ${fr("H", "1 + H·K<sub>c</sub>")}·E et calculer la sortie`, "Comparer à la consigne et conclure sur l'exigence"],
      expl: "On lit d'abord, on calcule ensuite. Un gain sans unité cache souvent une erreur de lecture." },
    { apres: "exemple", type: "num",
      gen(r) { const HK = r.tirer([4, 9, 14, 19, 24]), e = 100 / (1 + HK); return { q: "Consigne et mesure sont de même nature. Erreur, en % de la consigne ?", fig: des("boucle", { E: "consigne", eps: "ε = ?", blocs: [["chaîne directe", "H"]], retour: ["capteur", "K_c"], S: "S", L: [`gain de boucle H·K_c = ${HK}`] }), rep: e, unite: "%", tol: 1,
          expl: `ε = ${fr("E", "1 + H·K<sub>c</sub>")} : l'erreur vaut ${fr("1", 1 + HK)} de la consigne, soit ${nf3(e)} %. Plus le gain de boucle est grand, plus elle est petite.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Trois blocs en série ont pour gains 10, 2,4 et 30. Quel est le gain de l'ensemble ?", fig: des("boucle", { ouverte: true, E: "entrée", blocs: [["bloc 1", "10"], ["bloc 2", "2,4"], ["bloc 3", "30"]], S: "sortie" }),
      choix: ["720", "42,4", "14,1", "0,0014"], bonne: 0,
      expl: "Chaque bloc multiplie ce qu'il reçoit : 10 × 2,4 × 30 = 720. Additionner donnerait 42,4 : ce n'est jamais le cas pour des blocs en série." },
    { apres: "pieges", type: "qcm",
      gen(r) { const t = r.tirer([0.6, 0.9, 1.2, 1.5]); return { q: "Ce système du premier ordre atteint 95 % de sa valeur finale à l'instant indiqué. Que vaut τ ?", fig: des("reponse", { forme: "ordre1", fin: "valeur finale", tau: ["τ = ?", "63 %"], t2: `t = ${fx(t, 1)} s` }), choix: [`${fx(t / 3, 2)} s`, `${fx(t, 2)} s`, `${fx(t * 0.63, 2)} s`, `${fx(t * 3, 2)} s`], bonne: 0,
          expl: `95 % est atteint au bout de 3τ : τ = ${fr(fx(t, 1), "3")} = ${fx(t / 3, 2)} s. À τ, la sortie n'en est qu'à 63 %.` }; } },
  ];

  /* ------------------------------------------------ Précision, rapidité, stabilité */
  V["auto-performances"] = [
    { apres: "essentiel", type: "qcm",
      q: "Ce système est-il stable ?", fig: des("reponse", { forme: "osc", y: "s(t)" }),
      choix: ["Oui : les oscillations s'éteignent", "Non : la sortie oscille au départ", "On ne peut pas savoir sans la consigne"], bonne: 0,
      expl: "Les oscillations diminuent et la sortie devient constante : c'est <b>stable</b>, même si c'est mal amorti. La consigne, elle, servirait à juger la <b>précision</b>." },
    { apres: "essentiel", type: "vf",
      q: "On peut lire une erreur statique et un temps de réponse sur cette courbe.", fig: des("reponse", { forme: "instable", y: "s(t)" }),
      vrai: false, expl: "Les oscillations grandissent : le système est <b>instable</b>, il n'a pas de valeur finale. On conclut « instable » et on s'arrête là." },
    { apres: "formules", type: "num",
      gen(r) { const c = r.tirer([50, 100, 120, 200]), k = r.tirer([0.92, 0.95, 0.88, 0.97]), f = c * k; return { q: "Erreur statique, en % ?", fig: des("reponse", { forme: "ordre1", y: "s (cm)", cons: `consigne ${c}`, fin: `finale ${fx(f, f % 1 ? 1 : 0)}`, ecart: "erreur = ?" }), rep: (1 - k) * 100, unite: "%", tol: 1,
          expl: `ε<sub>s</sub> = ${fr(`${c} − ${fx(f, f % 1 ? 1 : 0)}`, c)} × 100 = ${nf3((1 - k) * 100)} %. La référence est la <b>consigne</b>.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const f = r.tirer([40, 50, 80, 90]), k = r.tirer([1.08, 1.12, 1.15, 1.25]), m = f * k; return { q: "Dépassement, en % ?", fig: des("reponse", { forme: "osc", y: "s (cm)", fin: `finale ${f}`, max: `max ${fx(m, 1)}` }), rep: (k - 1) * 100, unite: "%", tol: 1,
          expl: `D = ${fr(`${fx(m, 1)} − ${f}`, f)} × 100 = ${nf3((k - 1) * 100)} %. La référence est la <b>valeur finale</b>, pas la consigne.` }; } },
    { apres: "methode", type: "ordre",
      q: "Tu reçois une réponse à un échelon. Dans quel ordre la lis-tu ?",
      items: ["Regarder si la sortie se stabilise", "Lire la valeur finale et la consigne : ε<sub>s</sub>", "Lire le premier pic : D", "Tracer la bande à ± 5 % de la valeur finale : t<sub>5%</sub>", "Comparer chaque valeur à son exigence"],
      expl: "La stabilité d'abord : si elle manque, le reste ne se lit pas. Puis la valeur finale, qui sert de référence au dépassement et à la bande." },
    { apres: "exemple", type: "qcm",
      q: "La consigne vaut 50,0 cm et la sortie se stabilise à 46,0 cm. Entre quelles valeurs placer la bande du temps de réponse à 5 % ?", fig: des("reponse", { forme: "osc", y: "x (cm)", fin: "46,0", bande: ["?", "?"] }),
      choix: ["43,7 et 48,3 cm", "47,5 et 52,5 cm", "41,0 et 51,0 cm", "45,0 et 47,0 cm"], bonne: 0,
      expl: "La bande se construit autour de la <b>valeur finale</b> : 0,95 × 46,0 = 43,7 et 1,05 × 46,0 = 48,3 cm. Autour de la consigne, on trouverait 47,5 et 52,5 : la courbe n'y resterait jamais." },
    { apres: "pieges", type: "qcm",
      q: "La courbe entre dans la bande à 0,8 s, en ressort à 1,1 s, puis y rentre à 1,9 s et n'en sort plus. Que vaut t<sub>5%</sub> ?", fig: des("reponse", { forme: "osc", y: "s(t)", bande: [true, true], fin: "valeur finale" }),
      choix: ["1,9 s", "0,8 s", "1,1 s", "0,3 s"], bonne: 0,
      expl: "On retient la <b>dernière</b> entrée : à partir de 1,9 s, la sortie reste dans la bande. À 0,8 s, elle ne fait que passer." },
    { apres: "pieges", type: "qcm",
      q: "Consigne 100, valeur finale 90, maximum 108. Que vaut le dépassement ?", fig: des("reponse", { forme: "osc", y: "s", fin: "finale 90", max: "max 108" }),
      choix: ["20 %", "8 %", "18 %", "10 %"], bonne: 0,
      expl: `D = ${fr("108 − 90", "90")} × 100 = 20 %. 8 % compare le maximum à la consigne ; 18, c'est l'écart avant de diviser ; 10 %, c'est l'erreur statique.` },
  ];

  /* ------------------------------------------------ Correcteurs P, PI, PID */
  V["auto-correcteur"] = [
    { apres: "essentiel", type: "qcm",
      q: "Une trottinette roule à 19 km/h au lieu des 20 demandés, et n'y arrive jamais tout à fait. Quelle action faut-il ajouter au correcteur ?", fig: des("reponse", { forme: "ordre1", y: "v (km/h)", cons: "consigne 20", fin: "19", ecart: "1 km/h" }),
      choix: ["L'action intégrale, qui additionne les écarts", "L'action dérivée, qui freine avant la consigne", "Aucune : un petit écart reste toujours"], bonne: 0,
      expl: "Tant qu'il reste un écart, la somme Σε grandit et la commande augmente : l'écart finit par <b>s'annuler</b>. L'action dérivée, elle, sert à amortir." },
    { apres: "essentiel", type: "vf",
      q: "Avec un correcteur proportionnel seul, un gain assez grand annule exactement l'erreur statique.",
      vrai: false, expl: `Le gain la <b>diminue</b>, sans l'annuler : ε<sub>s</sub> = ${fr("1", "1 + K·K<sub>p</sub>")} n'est jamais nul. Il faut un écart pour fabriquer une commande. Et trop de gain rend le système instable.` },
    { apres: "formules", type: "num",
      gen(r) { const K = r.tirer([0.25, 0.5, 2]), Kp = r.tirer([4, 6, 8, 12]), e = 100 / (1 + K * Kp); return { q: "Erreur statique, en % de la consigne ? (premier ordre, retour unitaire)", fig: des("boucle", { E: "consigne", eps: "ε", blocs: [["correcteur P", "K_p = " + Kp], ["système", "K = " + fx(K, K % 1 ? 2 : 0)]], S: "sortie" }), rep: e, unite: "%", tol: 1,
          expl: `K·K<sub>p</sub> = ${fx(K, K % 1 ? 2 : 0)} × ${Kp} = ${nf3(K * Kp)} ; ε<sub>s</sub> = ${fr("1", `1 + ${nf3(K * Kp)}`)} = ${nf3(e / 100)}, soit ${nf3(e)} %.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const K = r.tirer([0.2, 0.25, 0.4, 0.5]), e = r.tirer([5, 10, 4]), Kp = (100 / e - 1) / K; return { q: `Exigence : erreur statique de ${e} % au plus. Quelle est la plus petite valeur de K<sub>p</sub> ?`, fig: des("boucle", { E: "consigne", eps: "ε", blocs: [["correcteur P", "K_p = ?"], ["système", "K = " + fx(K, 2)]], S: "sortie" }), rep: Kp, unite: "", tol: 1,
          expl: `${fr("1", "1 + K·K<sub>p</sub>")} ≤ ${fx(e / 100, 2)}, donc 1 + K·K<sub>p</sub> ≥ ${fx(100 / e)} et K<sub>p</sub> ≥ ${fr(fx(100 / e - 1), fx(K, 2))} = ${nf3(Kp)}.` }; } },
    { apres: "methode", type: "ordre",
      q: "Régler un correcteur : remets les étapes dans l'ordre.",
      items: ["Relever les exigences et la limite de la commande", "Essayer P seul : calculer le K<sub>p</sub> qu'impose la précision", "Vérifier la commande au démarrage et la stabilité", "Si c'est impossible, passer au PI", "Vérifier D et t<sub>5%</sub> sur la réponse simulée, puis conclure"],
      expl: "On commence par le plus simple. Le PI ne vient que si le P ne peut pas tenir la précision sans saturer ni devenir instable." },
    { apres: "exemple", type: "qcm",
      q: "Exigences : erreur statique de 2 % au plus, dépassement de 10 % au plus. Quel réglage retenir ?", fig: tabl("Trois réglages : P, erreur 12 %, dépassement 5 % ; PI, erreur 0, dépassement 18 % ; PID, erreur 0, dépassement 6 %", [["réglage", "erreur", "dépassement"], ["P", "12 %", "5 %"], ["PI", "0 %", "18 %"], ["PID", "0 %", "6 %"]], [96, 96, 116]),
      choix: ["Le PID : les deux exigences sont tenues", "Le P : c'est lui qui dépasse le moins", "Le PI : son erreur statique est nulle"], bonne: 0,
      expl: "Le P n'est pas assez précis (12 % &gt; 2 %), le PI dépasse trop (18 % &gt; 10 %). Seul le PID respecte les deux : l'intégrale annule l'erreur, la dérivée amortit." },
    { apres: "pieges", type: "qcm",
      q: "Avec K·K<sub>p</sub> = 2, l'erreur statique vaut 33,3 %. On double K<sub>p</sub>. Que devient-elle ?",
      choix: ["20,0 %", "16,7 %", "0 %", "66,7 %"], bonne: 0,
      expl: `K·K<sub>p</sub> = 4 : ε<sub>s</sub> = ${fr("1", "1 + 4")} = 20,0 %. À cause du 1 au dénominateur, doubler le gain ne divise pas l'erreur par 2.` },
    { apres: "pieges", type: "qcm",
      q: "Avec un correcteur PI, le robot a atteint sa vitesse : l'écart est nul. Que vaut alors la commande ?",
      choix: ["Elle garde sa valeur, grâce au terme Ki·Σε", "Elle est nulle, puisque l'écart est nul", "Elle est maximale, pour garder la vitesse"], bonne: 0,
      expl: "Quand ε = 0, le terme proportionnel s'annule, mais la somme Σε garde ce qu'elle a accumulé : u = Ki·Σε. C'est elle qui entretient le mouvement." },
  ];

  /* ==================================================================== DS 11 */
  /* ------------------------------------------------ Liaisons et schéma cinématique */
  const LI = [["glissière", { Tx: 1, Ty: 0, Tz: 0, Rx: 0, Ry: 0, Rz: 0 }, 1], ["pivot", { Tx: 0, Ty: 0, Tz: 0, Rx: 1, Ry: 0, Rz: 0 }, 1], ["pivot glissant", { Tx: 1, Ty: 0, Tz: 0, Rx: 1, Ry: 0, Rz: 0 }, 2], ["rotule", { Tx: 0, Ty: 0, Tz: 0, Rx: 1, Ry: 1, Rz: 1 }, 3], ["appui plan", { Tx: 1, Ty: 1, Tz: 0, Rx: 0, Ry: 0, Rz: 1 }, 3]];
  V["meca-liaisons"] = [
    { apres: "essentiel", type: "qcm",
      q: "Le tiroir d'un bureau sort sur ses rails, sans tourner. Quelle est la liaison entre le tiroir et le bureau ?", fig: sv(330, 118, "Un tiroir sort d'un bureau en suivant ses rails", `${bo(20, 18, 150, 84)}${bo(34, 44, 200, 32, OR, 0.28)}${ln(34, 80, 170, 80, ' stroke-width="3"')}<rect x="226" y="54" width="7" height="12" rx="2" fill="currentColor"/>${fl(250, 60, 312, 60, AC, 3.4)}`),
      choix: ["Glissière", "Pivot", "Pivot glissant", "Appui plan"], bonne: 0,
      expl: "Une seule mobilité : une translation, le long des rails. C'est une <b>glissière</b> (1 ddl). Un pivot glissant laisserait en plus le tiroir tourner sur lui-même." },
    { apres: "essentiel", type: "vf",
      q: "Dans un roulement, les billes appartiennent à la même classe d'équivalence que la bague intérieure.",
      vrai: false, expl: "Une classe d'équivalence réunit des pièces <b>sans mouvement</b> entre elles. Les billes roulent : elles ne vont dans aucune classe, comme les ressorts et les joints. Le roulement réalise, lui, une liaison." },
    { apres: "formules", type: "qcm",
      gen(r) { const L = r.tirer(LI), autres = LI.filter((x) => x[0] !== L[0]).sort(() => Math.random() - 0.5).slice(0, 3); return { q: "Quelle liaison a ces mobilités ?", fig: des("mobilites", { v: L[1], L: ["1 : mouvement possible ; 0 : bloqué"] }), choix: [L[0], ...autres.map((x) => x[0])].map((x) => x[0].toUpperCase() + x.slice(1)), bonne: 0,
          expl: `${Object.keys(L[1]).filter((k) => L[1][k]).map((k) => `${k[0]}<sub>${k[1]}</sub>`).join(", ")} : ${L[2]} mobilité${L[2] > 1 ? "s" : ""}, c'est la liaison <b>${L[0]}</b>. Compte d'abord les 1, puis regarde s'ils sont sur les translations ou sur les rotations.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const p = r.tirer([2, 4, 5, 8]), N = r.tirer([300, 450, 600, 900]), vv = (p * N) / 60; return { q: "À quelle vitesse l'écrou avance-t-il ?", fig: visEcrou(p + " mm", N + " tr/min"), rep: vv, unite: "mm/s", tol: 1,
          expl: `N = ${fr(N, "60")} = ${nf3(N / 60)} tr/s. À chaque tour, l'écrou avance d'un pas : v = p·N = ${p} × ${nf3(N / 60)} = ${nf3(vv)} mm/s.` }; } },
    { apres: "methode", type: "ordre",
      q: "Du mécanisme au schéma cinématique : remets les étapes dans l'ordre.",
      items: ["Colorier les pièces sans mouvement entre elles : les classes", "Pour chaque contact, chercher les mouvements possibles", "Nommer chaque liaison, avec son centre et son axe", "Tracer le graphe : une ellipse par classe, un trait par liaison", "Dessiner les symboles et les relier, une couleur par classe"],
      expl: "Le graphe vérifie qu'on n'oublie ni une classe ni un contact, avant de se lancer dans le dessin." },
    { apres: "exemple", type: "qcm",
      q: "Axe linéaire : la vis 1 tourne dans le bâti 0, l'écrou du chariot 2 est vissé sur la vis, et le chariot suit un rail du bâti. Quelle est la liaison cherchée ?", fig: des("graphe", { noeuds: ["0", "1", "2"], liens: [[0, 1], [1, 2], [2, 0]], ask: [2, 0], L: ["0–1 : pivot ; 1–2 : hélicoïdale"] }),
      choix: ["Glissière : le chariot ne fait que coulisser", "Pivot glissant : il coulisse et il tourne", "Hélicoïdale : il avance en tournant", "Encastrement : le rail est fixe"], bonne: 0,
      expl: "Le rail empêche le chariot de tourner avec la vis : il ne reste qu'une translation. Sans rail, l'écrou tournerait avec la vis et n'avancerait pas." },
    { apres: "pieges", type: "qcm",
      q: "Un axe lisse tourne dans un trou rond, sans épaulement ni circlip pour l'arrêter dans sa longueur. Quelle liaison ?", fig: sv(330, 104, "Un axe lisse traverse un bloc percé et dépasse des deux côtés", `${bo(110, 14, 110, 76)}<rect x="34" y="40" width="262" height="24" fill="${AC}" fill-opacity=".35" stroke="currentColor" stroke-width="1.600"/>${ln(20, 52, 312, 52, ' stroke-width="1" stroke-dasharray="14 4 3 4"')}`),
      choix: ["Pivot glissant : rien ne bloque la translation", "Pivot : l'axe est fait pour tourner dans le trou", "Glissière : l'axe peut coulisser dans le trou", "Rotule : l'axe est guidé par une forme ronde"], bonne: 0,
      expl: "Il peut tourner <b>et</b> coulisser : 2 mobilités, pivot glissant. Pour en faire un pivot, il faut deux arrêts en translation." },
    { apres: "pieges", type: "qcm",
      q: "Une vis avance en tournant dans son écrou. Combien de degrés de liberté a cette liaison ?", fig: visEcrou("p", "N"),
      choix: ["1", "2", "3", "5"], bonne: 0,
      expl: "La translation et la rotation sont <b>liées</b> par le pas : si on connaît l'une, on connaît l'autre. Une seule mobilité indépendante, donc 1 ddl." },
  ];

  /* ------------------------------------------------ Fluides : pression, Archimède, traînée */
  V["meca-fluides"] = [
    { apres: "essentiel", type: "qcm",
      q: "Ce drone sous-marin descend. Que devient la poussée d'Archimède ?", fig: plongee(),
      choix: ["Elle ne change pas", "Elle est multipliée par 4", "Elle augmente un peu"], bonne: 0,
      expl: "Π = ρ·V·g : ni la profondeur ni la masse n'y figurent. La <b>pression</b> augmente, elle, mais autant dessus que dessous : la différence reste la même." },
    { apres: "essentiel", type: "vf",
      q: "La portance de cette aile est opposée à sa vitesse.", fig: aile(),
      vrai: false, expl: "La portance est <b>perpendiculaire</b> à la vitesse : c'est elle qui porte le planeur. Celle qui s'oppose à la vitesse, c'est la <b>traînée</b>." },
    { apres: "formules", type: "num",
      gen(r) { const D = r.tirer([25, 32, 40, 50]), p = r.tirer([5, 6, 7]), S = Math.PI * (D / 1e3) ** 2 / 4, F = p * 1e5 * S; return { q: "Force de ce vérin quand il pousse ?", fig: des("verin", { D: `Ø ${D} mm`, p: `${p} bar`, F: "F = ?" }), rep: F, unite: "N", tol: 1,
          expl: `S = ${fr(`π × ${fx(D / 1e3, 3)}²`, "4")} = ${sci(S)} m² ; F = p·S = ${p}·${p10(5)} × ${sci(S)} = ${nf3(F)} N.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const k = r.tirer([54, 72, 90, 108]), SC = r.tirer([0.5, 0.6, 0.7]), T = 0.5 * 1.2 * SC * (k / 3.6) ** 2; return { q: "Traînée sur cette voiture ? (ρ<sub>air</sub> = 1,2 kg/m³)", fig: des("vehicule", { v: k + " km/h", F: "T = ?", frein: true, L: [`S·C_x = ${fx(SC, 2)} m²`] }), rep: T, unite: "N", tol: 1,
          expl: `v = ${fr(k, "3,6")} = ${nf3(k / 3.6)} m/s ; T = ½ × 1,2 × ${fx(SC, 2)} × ${nf3(k / 3.6)}² = ${nf3(T)} N.` }; } },
    { apres: "methode", type: "ordre",
      q: "Calculer une force due à un fluide : remets les étapes dans l'ordre.",
      items: ["Convertir : m/s, m², Pa, m³", "Choisir le fluide, donc ρ, et la bonne surface", "Calculer la force avec sa formule", "Donner sa direction et son sens", "La reporter dans le bilan des actions, puis conclure"],
      expl: "La plupart des erreurs viennent des unités et du choix de la surface : on règle ces deux points avant de calculer." },
    { apres: "exemple", type: "num",
      gen(r) { const m = r.tirer([6.2, 8.4, 10.5, 12.3]), Vv = (m / 1025) * 1e3; return { q: "Ce drone doit rester entre deux eaux, dans le lagon (ρ = 1 025 kg/m³). Quel volume doit-il avoir ?", fig: plongee(fx(m, 1) + " kg"), rep: Vv, unite: "L", tol: 1,
          expl: `Entre deux eaux : Π = P, soit ρ·V·g = m·g, donc V = ${fr("m", "ρ")} = ${fr(fx(m, 1), "1 025")} = ${sci(Vv / 1e3)} m³, soit ${nf3(Vv)} L. g se simplifie.` }; } },
    { apres: "pieges", type: "qcm",
      gen(r) { const k = r.tirer([2, 3]); return { q: `Un vélo roule ${k} fois plus vite. Que devient la traînée de l'air ?`, choix: [`Elle est multipliée par ${k * k}`, `Elle est multipliée par ${k}`, `Elle est multipliée par ${k ** 3}`, "Elle ne change pas"], bonne: 0,
          expl: `T suit <b>v²</b> : ${k}² = ${k * k}. Le facteur ${k ** 3}, c'est pour la puissance, qui suit v³.` }; } },
    { apres: "pieges", type: "qcm",
      gen(r) { const q = r.tirer([30, 60, 90, 120]); return { q: `Une pompe débite ${q} L/min. Quelle valeur mettre dans P<sub>hyd</sub> = ρ·g·H·Q ?`, choix: [`${sciU(q / 6e4)} m³/s`, `${fx(q)} m³/s`, `${fx(q / 60, 1)} m³/s`, `${fx(q / 1000, 2)} m³/s`], bonne: 0,
          expl: `Des litres aux m³ : sur 1 000. Des minutes aux secondes : sur 60. En tout, sur 60 000 : ${fr(q, "60 000")} = ${sci(q / 6e4)} m³/s.` }; } },
  ];

  /* ==================================================================== DS 12 */
  /* ------------------------------------------------ Circuits : lois de Kirchhoff */
  V["ener-circuits"] = [
    { apres: "essentiel", type: "qcm",
      q: "Pour mesurer la tension aux bornes d'un moteur en marche, comment brancher le multimètre ?",
      choix: ["En voltmètre, en parallèle sur le moteur", "En voltmètre, en série avec le moteur", "En ampèremètre, en parallèle sur le moteur"], bonne: 0,
      expl: "La tension se mesure <b>entre deux points</b> : en parallèle, sans rien couper. Un ampèremètre en parallèle ferait un court-circuit : fusible grillé, ou pire." },
    { apres: "essentiel", type: "vf",
      q: "La résistance équivalente à ces deux résistances est plus petite que 100 Ω.", fig: des("assoc", { mode: "parallele", R: ["100 Ω", "400 Ω"] }),
      vrai: true, expl: `En parallèle, le courant a deux chemins : ça passe mieux. R<sub>éq</sub> = ${fr("100 × 400", "100 + 400")} = 80 Ω, plus petite que la plus petite des deux.` },
    { apres: "formules", type: "num",
      gen(r) { const a = r.tirer([0.8, 1.2, 1.5, 2]), b = r.tirer([0.3, 0.45, 0.5]); return { q: "Valeur du courant I<sub>3</sub> ?", fig: des("noeud", { br: [["g", "entre", `I_1 = ${fx(a, 2)} A`], ["hd", "sort", `I_2 = ${fx(b, 2)} A`], ["bd", "sort", "I_3 = ?"]] }), rep: a - b, unite: "A", tol: 1,
          expl: `Loi des nœuds : ce qui arrive repart. ${fx(a, 2)} = ${fx(b, 2)} + I<sub>3</sub>, donc I<sub>3</sub> = ${nf3(a - b)} A.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const E = r.tirer([9, 12, 12.6, 24]), [a, b] = r.tirer([[18, 10], [22, 10], [47, 10], [33, 15]]), U = (E * b) / (a + b); return { q: "Tension U<sub>2</sub> à vide ?", fig: des("maille", { gen: `${fx(E, E % 1 ? 1 : 0)} V`, haut: [{ k: "R", nom: `R_1 = ${a} kΩ` }], droite: { k: "R", nom: `R_2 = ${b} kΩ`, U: "U_2 = ?" } }), rep: U, unite: "V", tol: 1,
          expl: `Pont diviseur : U<sub>2</sub> = E·${fr("R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")} = ${fx(E, E % 1 ? 1 : 0)} × ${fr(b, a + b)} = ${nf3(U)} V.` }; } },
    { apres: "methode", type: "ordre",
      q: "Analyser un circuit : remets les étapes dans l'ordre.",
      items: ["Flécher les courants, puis les tensions", "Écrire la loi des nœuds et la loi des mailles", "Écrire U = R·I pour chaque résistance", "Calculer, en gardant des unités cohérentes", "Vérifier sur une autre maille, puis conclure"],
      expl: "Sans flèches, pas de signes, donc pas de loi des mailles. Si un courant sort négatif, c'est que son vrai sens est l'autre : on ne recommence pas." },
    { apres: "exemple", type: "num",
      gen(r) { const E = r.tirer([5, 9, 12]), U = r.tirer([1.9, 2.1, 3]), I = r.tirer([10, 15, 20]), R = ((E - U) / I) * 1e3; return { q: "Quelle résistance pour protéger cette LED ?", fig: des("serie", { E: E + " V", el: [["R", "R = ?"], ["del", `${fx(U, 1)} V`]], I: I + " mA" }), rep: R, unite: "Ω", tol: 1,
          expl: `La résistance prend le reste de la tension : R = ${fr(`${E} − ${fx(U, 1)}`, `${I}·${p10(-3)}`)} = ${nf3(R)} Ω. Oublier les ${fx(U, 1)} V de la LED donnerait ${nf3((E / I) * 1e3)} Ω.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Ce pont donne 4,5 V à vide. On branche dessus une petite lampe. Que devient la tension ?", fig: des("maille", { gen: "12,6 V", haut: [{ k: "R", nom: "18 kΩ" }], droite: { k: "R", nom: "10 kΩ", U: "4,5 V" } }),
      choix: ["Elle s'effondre : la lampe est en parallèle sur R₂", "Elle reste à 4,5 V : le pont fixe la tension", "Elle monte : la lampe ajoute une résistance"], bonne: 0,
      expl: "Le pont diviseur ne marche qu'<b>à vide</b>, ou presque. Une lampe de quelques ohms en parallèle sur 10 kΩ écrase R<sub>2</sub> : la tension tombe presque à zéro. Un pont mesure, il n'alimente pas." },
    { apres: "pieges", type: "qcm",
      q: "Une résistance de 2,2 kΩ est traversée par 5,0 mA. Quelle tension à ses bornes ?", fig: des("dipole", { nom: "2,2 kΩ", I: "5,0 mA", U: "U = ?" }),
      choix: ["11 V", "11 000 V", "0,011 V", "0,44 V"], bonne: 0,
      expl: `2,2·${p10(3)} × 5,0·${p10(-3)} = 11 V. Des kΩ multipliés par des mA donnent directement des <b>volts</b>.` },
  ];

  /* ==================================================================== DS 13 */
  /* ------------------------------------------------ Diagrammes d'états et de séquence */
  const portail = (ici) => des("etats", { W: 372, H: 112, E: [{ n: "FERMÉ", x: 44, y: 78, w: 74, ici: ici === 0 }, { n: "OUVERTURE", x: 186, y: 78, w: 96, ici: ici === 1 }, { n: "OUVERT", x: 328, y: 78, w: 74, ici: ici === 2 }], T: [{ de: "FERMÉ", vers: "OUVERTURE", e: "bouton", lx: 108, ly: 66 }, { de: "OUVERTURE", vers: "OUVERT", e: "fin_ouv", lx: 262, ly: 66 }], init: [{ x: 44, y: 18, vers: [44, 60] }] });
  V["ana-comportement"] = [
    { apres: "essentiel", type: "qcm",
      q: "Le portail est dans l'état OUVERTURE, en couleur. Quelqu'un appuie encore sur le bouton. Que se passe-t-il ?", fig: portail(1),
      choix: ["Rien : aucune transition « bouton » ne sort de cet état", "Le portail repart de l'état FERMÉ, puis s'ouvre", "Le portail passe tout de suite dans l'état OUVERT"], bonne: 0,
      expl: "On ne regarde que les flèches qui <b>sortent de l'état actif</b>. Ici, seule « fin_ouv » compte : l'événement « bouton » est ignoré, et perdu." },
    { apres: "essentiel", type: "vf",
      q: "Dans ce diagramme, les 3 secondes se comptent depuis le début du scénario.", fig: des("etats", { W: 340, H: 76, E: [{ n: "RECUL", x: 56, y: 44, w: 92, ici: true }, { n: "RECHERCHE", x: 278, y: 44, w: 108 }], T: [{ de: "RECUL", vers: "RECHERCHE", e: "after(3 s)", lx: 162, ly: 34 }] }),
      vrai: false, expl: "after se compte depuis l'<b>entrée dans l'état</b>, ici RECUL. Si on quitte l'état et qu'on y revient, le compte repart de zéro." },
    { apres: "formules", type: "qcm",
      q: "La batterie est à 15 % et le signal « départ » arrive. Que se passe-t-il ?", fig: des("etats", { W: 372, H: 78, E: [{ n: "ATTENTE", x: 50, y: 46, w: 86, ici: true }, { n: "MARCHE", x: 324, y: 46, w: 82 }], T: [{ de: "ATTENTE", vers: "MARCHE", e: "départ [batterie &gt; 20 %] / bip", lx: 188, ly: 34 }] }),
      choix: ["Rien : la garde est fausse, l'événement est perdu", "Le robot part dès que la batterie dépasse 20 %", "Le robot part, mais sans faire entendre le bip"], bonne: 0,
      expl: "La <b>garde</b>, entre crochets, est regardée au moment où l'événement arrive. Fausse : la transition n'est pas franchie, et rien n'est gardé en mémoire." },
    { apres: "formules", type: "ordre",
      q: "Une transition est franchie. Dans quel ordre les actions s'exécutent-elles ?",
      items: ["exit de l'état quitté", "l'effet écrit après la barre /", "entry du nouvel état", "do du nouvel état"],
      expl: "On sort, on fait l'effet, on entre, puis on agit. C'est l'ordre à respecter aussi dans le programme." },
    { apres: "methode", type: "qcm",
      q: "Pour faire tourner un diagramme d'états à la main, que faut-il noter à chaque changement d'état ?",
      choix: ["Le nouvel état et l'instant où on y entre", "Seulement la liste des événements arrivés", "La durée totale depuis le début du scénario"], bonne: 0,
      expl: "L'instant d'entrée sert à calculer les <b>after</b> : la transition part à t<sub>entrée</sub> + Δt. Un petit tableau « instant, événement, état » évite presque toutes les erreurs." },
    { apres: "exemple", type: "num",
      gen(r) { const t1 = r.tirer([3.5, 4.2, 5.1]), dl = r.tirer([1.2, 1.8, 2.4]), back = r.tirer([1, 1.5]), t = t1 + dl + back + 3; return { q: `Le robot entre en RECHERCHE à t = ${fx(t1, 1)} s. À t = ${fx(t1 + dl, 1)} s, il voit la ligne. À quel instant inverse-t-il son sens pour la première fois ?`,
          fig: des("etats", { W: 360, H: 128, E: [{ n: "RECHERCHE", x: 78, y: 84, w: 112 }, { n: "RECUL", x: 300, y: 84, w: 92 }], T: [{ de: "RECHERCHE", vers: "RECUL", e: "ligne", d: -10, lx: 194, ly: 66 }, { de: "RECUL", vers: "RECHERCHE", e: `after(${fx(back, back % 1 ? 1 : 0)} s)`, d: -10, lx: 194, ly: 110 }, { de: "RECHERCHE", vers: "RECHERCHE", e: "after(3 s) / inverser", b: "haut", lx: 78, ly: 38 }] }), rep: t, unite: "s", tol: 0.5,
          expl: `Il quitte RECHERCHE à ${fx(t1 + dl, 1)} s, avant les 3 s. RECUL dure ${fx(back, back % 1 ? 1 : 0)} s : retour à ${fx(t1 + dl + back, 1)} s. Le compte repart de zéro : ${fx(t1 + dl + back, 1)} + 3 = ${fx(t, 1)} s.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Dans ce programme, un seul appui fait passer de A à C. Quelle est l'erreur ?" + prog("if etat == \"A\" and appui:", "    etat = \"B\"", "if etat == \"B\" and appui:", "    etat = \"C\""),
      choix: ["Le deuxième if devrait être un elif", "Il manque un else à la fin du programme", "Il faut écrire = au lieu de == dans les tests"], bonne: 0,
      expl: "Après le premier test, etat vaut déjà \"B\" : le deuxième if est vrai aussi, avec le même appui. Avec <b>elif</b>, une seule transition est franchie à chaque passage." },
    { apres: "pieges", type: "qcm",
      q: "Dans ce fragment d'un diagramme de séquence, combien de branches sont exécutées ?", fig: alt(),
      choix: ["Une seule : celle dont la condition est vraie", "Les deux, l'une après l'autre, de haut en bas", "Les deux en même temps, en parallèle"], bonne: 0,
      expl: "<b>alt</b>, c'est un if … else. Pour deux actions en même temps, c'est <b>par</b> ; pour répéter, <b>loop</b> ; pour une seule branche facultative, <b>opt</b>." },
  ];

  /* ==================================================================== DS 14 */
  /* ------------------------------------------------ Photovoltaïque, éolien, hydrogène */
  V["ener-sources"] = [
    { apres: "essentiel", type: "qcm",
      q: "Une école veut « produire son électricité avec de l'hydrogène ». Que lui répondre ?",
      choix: ["L'hydrogène stocke : il faut d'abord une source", "C'est possible : l'hydrogène est une énergie primaire", "C'est possible, et sans aucune perte d'énergie"], bonne: 0,
      expl: "On fabrique l'hydrogène avec de l'électricité, puis on la récupère en partie : environ 30 % au retour. C'est un <b>stockage</b>, utile seulement avec des panneaux ou une éolienne en amont." },
    { apres: "essentiel", type: "vf",
      q: "Dans ce montage, les courants des deux panneaux s'ajoutent.", fig: panneaux(),
      vrai: false, expl: "En série, ce sont les <b>tensions</b> qui s'ajoutent ; le courant est le même partout. Les courants s'ajoutent en parallèle. Dans les deux cas, la puissance double." },
    { apres: "formules", type: "num",
      gen(r) { const n = r.tirer([4, 6, 8, 10]), P = r.tirer([375, 400, 425]), h = r.tirer([4.2, 4.8, 5]), E = (n * P * h) / 1e3; return { q: "Énergie produite dans la journée ?", fig: tabl(`${n} panneaux de ${P} watts-crête, ${fx(h, 1)} heures équivalentes`, [["panneaux", "puissance crête", "soleil"], [String(n), P + " Wc chacun", fx(h, 1) + " h à 1 000 W/m²"]], [86, 130, 160]), rep: E, unite: "kWh", tol: 1,
          expl: `E = n·P<sub>c</sub>·h = ${n} × ${P} × ${fx(h, 1)} = ${fx(n * P * h)} Wh, soit ${nf3(E)} kWh. Le watt-crête est une puissance : sans la durée, pas d'énergie.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const R = r.tirer([1.2, 1.5, 2]), w = r.tirer([6, 7, 8]), S = Math.PI * R * R, P = 0.5 * 1.2 * S * w ** 3 * 0.35; return { q: "Puissance de cette éolienne ? (ρ = 1,2 kg/m³ ; C<sub>p</sub> = 0,35)", fig: eolienne(fx(R, 1) + " m", w + " m/s"), rep: P, unite: "W", tol: 1,
          expl: `S = π × ${fx(R, 1)}² = ${nf3(S)} m² ; P = ½ × 1,2 × ${nf3(S)} × ${w}³ × 0,35 = ${nf3(P)} W.` }; } },
    { apres: "methode", type: "ordre",
      q: "Combien de panneaux pour un site isolé ? Remets les étapes dans l'ordre.",
      items: ["Additionner les besoins d'une journée, en Wh", "Diviser par le rendement : c'est ce qu'il faut produire", "Prendre le mois le moins ensoleillé : E = P<sub>c</sub>·h", "Diviser, puis arrondir au-dessus", "Vérifier la surface et l'assemblage"],
      expl: "On part toujours du besoin, et on dimensionne pour le pire mois : sinon, l'installation s'arrête en juin." },
    { apres: "exemple", type: "num",
      gen(r) { const B = r.tirer([4000, 5000, 7500, 9000]), eta = r.tirer([0.75, 0.8]), P = 400, h = r.tirer([4.2, 4.4, 4.6]), x = B / eta / (P * h), n = Math.ceil(x); return { q: "Combien de panneaux faut-il installer ?", fig: tabl("Le besoin, le rendement, le panneau et le soleil du mois le moins favorable", [["besoin par jour", "rendement", "un panneau", "soleil"], [fx(B) + " Wh", fx(eta, 2), P + " Wc", fx(h, 1) + " h"]], [122, 88, 92, 70]), rep: n, unite: "panneaux", tol: 0.01, entier: true,
          expl: `À produire : ${fr(fx(B), fx(eta, 2))} = ${fx(B / eta)} Wh. Un panneau : ${P} × ${fx(h, 1)} = ${fx(P * h)} Wh. ${fr(fx(B / eta), fx(P * h))} = ${nf3(x)}, donc <b>${n}</b> panneaux : on arrondit au-dessus.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Le vent passe de 4 à 8 m/s. Que devient la puissance de l'éolienne, avant sa limite ?",
      choix: ["Elle est multipliée par 8", "Elle est multipliée par 2", "Elle est multipliée par 4", "Elle augmente de 4 W"], bonne: 0,
      expl: "La puissance suit le <b>cube</b> du vent : 2³ = 8. C'est pour cela qu'un site un peu plus venté change tout." },
    { apres: "pieges", type: "qcm",
      q: "Combien d'énergie les panneaux doivent-ils produire ?", fig: des("chaine", { blocs: [["panneaux", "? Wh"], ["batterie, onduleur", "η = 0,80"], ["appareils", "6 000 Wh"]] }),
      choix: ["7 500 Wh", "4 800 Wh", "6 000 Wh", "6 800 Wh"], bonne: 0,
      expl: `On <b>divise</b> par le rendement : ${fr("6 000", "0,80")} = 7 500 Wh. Multiplier donnerait moins que le besoin : impossible.` },
  ];

  /* ==================================================================== en autonomie */
  /* ------------------------------------------------ Innovation et conception */
  V["innov-conception"] = [
    { apres: "essentiel", type: "qcm",
      q: "Dans un cahier des charges, une exigence est notée F0. Qu'est-ce que cela veut dire ?",
      choix: ["Impératif : une solution qui la rate est éliminée", "Sans importance : on la traite en dernier", "Pas encore chiffrée : on fixera le niveau plus tard"], bonne: 0,
      expl: "La flexibilité va de F0, <b>non négociable</b>, à F3, très négociable. On vérifie donc les F0 en premier, avant de compter des points." },
    { apres: "essentiel", type: "vf",
      q: "Tu peux breveter ton invention après l'avoir montrée sur internet, si tu es le premier à l'avoir montrée.",
      vrai: false, expl: "Pour être brevetée, une invention doit être <b>nouvelle</b> le jour du dépôt : rien de public avant, même de ta part. On dépose d'abord, on montre ensuite." },
    { apres: "formules", type: "num",
      gen(r) { const P = [3, 2, 1], N = [r.tirer([3, 4, 5]), r.tirer([2, 3, 4]), r.tirer([2, 4, 5])], s = P.reduce((a, p, i) => a + p * N[i], 0); return { q: "Score de cette solution ?", fig: tabl("Poids et notes de la solution pour trois critères", [["critère", "poids", "note sur 5"], ["solidité", "3", String(N[0])], ["masse", "2", String(N[1])], ["prix", "1", String(N[2])]], [110, 80, 104]), rep: s, unite: "points", tol: 0.01, entier: true,
          expl: `Score = 3 × ${N[0]} + 2 × ${N[1]} + 1 × ${N[2]} = ${s}, sur un maximum de 5 × 6 = 30. Sans les poids, on trouverait ${N[0] + N[1] + N[2]}.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const Vv = r.tirer([24, 36, 48, 65]), [mat, rho] = r.tirer([["PLA", 1.24], ["PETG", 1.27], ["ASA", 1.07]]); return { q: "Masse de cette pièce imprimée ?", fig: tabl(`Une pièce en ${mat} de ${Vv} centimètres cubes`, [["matière", "masse volumique", "volume"], [mat, fx(rho, 2) + " g/cm³", Vv + " cm³"]], [84, 136, 90]), rep: Vv * rho, unite: "g", tol: 1,
          expl: `m = ρ·V = ${fx(rho, 2)} × ${Vv} = ${nf3(Vv * rho)} g. Des g/cm³ avec des cm³ : les unités vont ensemble.` }; } },
    { apres: "methode", type: "ordre",
      q: "Choisir une solution : remets les étapes dans l'ordre.",
      items: ["Relever les critères, les poids et les niveaux F0", "Écarter les solutions qui ne respectent pas un F0", "Calculer le score des solutions qui restent", "Choisir, en citant les scores", "Fabriquer un prototype et mesurer"],
      expl: "Éliminer avant de noter évite de choisir une solution brillante… mais interdite. Et rien n'est validé tant que le prototype n'a pas été mesuré." },
    { apres: "exemple", type: "qcm",
      q: "Boîtier en plein soleil. Exigence F0 : tenir 65 °C. Quelle matière choisir ?", fig: tabl("Trois matières : PLA 31 points, ramollit à 55 degrés ; PETG 30 points, 75 degrés ; ASA 27 points, 95 degrés", [["matière", "score", "tient jusqu'à"], ["PLA", "31", "55 °C"], ["PETG", "30", "75 °C"], ["ASA", "27", "95 °C"]], [92, 80, 124]),
      choix: ["Le PETG, meilleur score parmi celles qui tiennent", "Le PLA, qui a le meilleur score des trois", "L'ASA, qui supporte la plus haute température"], bonne: 0,
      expl: "Le PLA est éliminé : 55 °C &lt; 65 °C. Entre le PETG et l'ASA, les deux conviennent : on prend le meilleur score, 30." },
    { apres: "pieges", type: "qcm",
      q: "À partir de combien de pièces le moule devient-il plus intéressant que l'impression 3D ?", fig: tabl("Moule : 600 000 francs au départ puis 150 francs par pièce ; impression 3D : rien au départ, 900 francs par pièce", [["procédé", "au départ", "par pièce"], ["moule", "600 000 F", "150 F"], ["impression 3D", "0 F", "900 F"]], [118, 100, 96]),
      choix: ["800 pièces", "667 pièces", "4 000 pièces", "571 pièces"], bonne: 0,
      expl: `Chaque pièce moulée fait gagner 900 − 150 = 750 F : ${fr("600 000", "750")} = 800 pièces. Diviser par 900 (667) oublie le prix de la pièce moulée.` },
    { apres: "pieges", type: "qcm",
      q: "Exigence : 1,20 kg. Mesure : 1,10 kg. Un élève écrit : écart = 0,10 sur 1,10 = 9,1 %. Qu'en penses-tu ?",
      choix: ["Faux : la référence est l'exigence, donc 8,33 %", "Juste : on divise toujours par ce qu'on a mesuré", "Faux : on divise par la somme, donc 4,3 %"], bonne: 0,
      expl: `La référence, c'est ce qu'on <b>devait</b> atteindre : ${fr("|1,10 − 1,20|", "1,20")} × 100 = 8,33 %.` },
  ];

  /* ------------------------------------------------ Optique : le photon */
  const hc = 6.63e-34 * 3e8, eV = 1.6e-19;
  V["phy-optique"] = [
    { apres: "essentiel", type: "qcm",
      gen(r) { const [l, n] = r.tirer([[940, 0], [850, 0], [300, 1], [260, 1], [550, 2], [650, 2]]), N = ["Infrarouge", "Ultraviolet", "Visible"]; return { q: "Dans quel domaine se trouve cette lumière ?", fig: spectre(l), choix: [N[n], ...N.filter((_, i) => i !== n)], bonne: 0,
          expl: `Le visible va de 400 à 800 nm. ${l} nm : ${["au-delà de 800, infrarouge", "en dessous de 400, ultraviolet", "entre les deux, visible"][n]}. Plus λ est courte, plus le photon est énergétique.` }; } },
    { apres: "essentiel", type: "vf",
      q: "Quand on double la puissance d'un laser, chaque photon porte deux fois plus d'énergie.",
      vrai: false, expl: `Chaque photon garde E = ${fr("h·c", "λ")}, qui ne dépend que de la <b>couleur</b>. Deux fois plus de puissance, c'est deux fois plus de <b>photons</b> par seconde.` },
    { apres: "formules", type: "num",
      gen(r) { const l = r.tirer([450, 520, 590, 650, 850]), E = hc / (l * 1e-9) / eV; return { q: `Énergie d'un photon de cette lumière, en eV ? (h·c = 1,99·${p10(-25)} J·m ; 1 eV = 1,60·${p10(-19)} J)`, fig: spectre(l), rep: E, unite: "eV", tol: 1.5,
          expl: `E = ${fr(`1,99·${p10(-25)}`, `${l}·${p10(-9)}`)} = ${sci(E * eV)} J, puis on divise par 1,60·${p10(-19)} : ${nf3(E)} eV.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const [m, Eg] = r.tirer([["le silicium", 1.12], ["l'arséniure de gallium", 1.42], ["le germanium", 0.67], ["le tellurure de cadmium", 1.5]]), l = (hc / (Eg * eV)) * 1e9; return { q: `Pour ${m}, il faut au moins ${fx(Eg, 2)} eV pour libérer un électron. Quelle est la plus grande longueur d'onde utile ? (h·c = 1,99·${p10(-25)} J·m)`, rep: l, unite: "nm", tol: 1.5,
          expl: `λ = ${fr("h·c", "E<sub>g</sub>")} = ${fr(`1,99·${p10(-25)}`, `${fx(Eg, 2)} × 1,60·${p10(-19)}`)} = ${sci(l * 1e-9)} m, soit ${nf3(l)} nm. Au-delà, les photons sont trop faibles.` }; } },
    { apres: "methode", type: "ordre",
      q: "Une lumière peut-elle libérer un électron ? Remets les étapes dans l'ordre.",
      items: ["Convertir λ en mètres", `Calculer E = ${fr("h·c", "λ")}, en joules`, "Convertir E en électronvolts", "Comparer E au seuil W<sub>0</sub> ou E<sub>g</sub>", "Conclure en citant les deux valeurs"],
      expl: "Le seuil est presque toujours donné en eV : on convertit E avant de comparer." },
    { apres: "exemple", type: "qcm",
      q: "Une photodiode au silicium (seuil 1,12 eV, soit 1 110 nm) reçoit cette lumière. Que se passe-t-il ?", fig: spectre(1300),
      choix: ["Rien : chaque photon est trop faible", "Un courant circule, assez faible", "Un courant circule si la lampe est puissante"], bonne: 0,
      expl: "1 300 nm &gt; 1 110 nm : le photon porte 0,96 eV, moins que 1,12. Même avec une lampe très puissante, <b>aucun</b> photon ne suffit : la photodiode est aveugle à cette lumière." },
    { apres: "pieges", type: "qcm",
      q: `Un élève trouve E = 3,1·${p10(-28)} J pour un photon rouge de 650 nm. Quelle erreur a-t-il faite ?`,
      choix: ["Il a laissé λ en nanomètres", "Il a oublié de convertir en électronvolts", "Il a multiplié par λ au lieu de diviser"], bonne: 0,
      expl: `Avec λ = 650 au lieu de 650·${p10(-9)}, l'énergie est un milliard de fois trop petite. Un photon visible porte autour de 3·${p10(-19)} J : retiens cet ordre de grandeur.` },
    { apres: "pieges", type: "qcm",
      q: "Une cellule au silicium absorbe ce photon. Que devient la différence d'énergie ?", fig: barres("Un photon de 2,70 électronvolts et le seuil du silicium, 1,12 électronvolt", [["photon", 2.7, AC], ["seuil", 1.12, OR]]),
      choix: ["Elle est perdue en chaleur", "Elle libère un deuxième électron", "Elle ressort en lumière infrarouge"], bonne: 0,
      expl: "Un photon libère <b>un</b> électron ; le surplus, 2,70 − 1,12 = 1,58 eV, échauffe la cellule. C'est une des raisons du rendement limité des panneaux." },
  ];

  /* ------------------------------------------------ Logique booléenne */
  const PORTES = [["ET", "0001"], ["OU", "0111"], ["OU exclusif", "0110"], ["NON-ET", "1110"], ["NON-OU", "1000"]];
  V["info-logique"] = [
    { apres: "essentiel", type: "qcm",
      gen(r) { const P = r.tirer(PORTES), A = PORTES.filter((x) => x !== P).sort(() => Math.random() - 0.5).slice(0, 3); return { q: "Quelle porte logique a cette table de vérité ?", fig: verite(P[1]), choix: [P[0], ...A.map((x) => x[0])], bonne: 0,
          expl: { ET: "S vaut 1 seulement si a <b>et</b> b valent 1.", OU: "S vaut 1 dès qu'<b>une</b> entrée vaut 1, et aussi si les deux valent 1.", "OU exclusif": "S vaut 1 quand les entrées sont <b>différentes</b>.", "NON-ET": "C'est la table du ET, retournée : S vaut 0 seulement pour 1 et 1.", "NON-OU": "C'est la table du OU, retournée : S vaut 1 seulement pour 0 et 0." }[P[0]] }; } },
    { apres: "essentiel", type: "vf",
      q: "Avec 5 entrées, une table de vérité a 10 lignes.",
      vrai: false, expl: "Chaque entrée double le nombre de cas : 2<sup>5</sup> = <b>32</b> lignes." },
    { apres: "formules", type: "qcm",
      q: `D'après la loi de De Morgan, ${non("a·b")} est égal à…`,
      choix: [`${non("a")} + ${non("b")}`, `${non("a")}·${non("b")}`, "a + b", `${non("a + b")}`], bonne: 0,
      expl: `On coupe la barre <b>et</b> on change le signe. « Pas (a et b) », c'est « pas a <b>ou</b> pas b ».` },
    { apres: "formules", type: "num",
      gen(r) { const x = r.tirer([0b10110110, 0b01011101, 0b11001011, 0b01110110]), bin = x.toString(2).padStart(8, "0"), res = x & 15; return { q: "On applique ce masque avec un ET bit à bit. Résultat, en décimal ?", fig: tabl("Un octet et le masque 0000 1111", [["octet", `${bin.slice(0, 4)} ${bin.slice(4)}`], ["masque", "0000 1111"], ["octet &amp; masque", "?"]], [130, 130], 2), rep: res, unite: "", tol: 0.01, entier: true,
          expl: `Le masque garde les 4 bits de droite : 0000 ${bin.slice(4)}, soit ${res}. Les bits en face des 0 du masque passent à 0.` }; } },
    { apres: "methode", type: "ordre",
      q: "D'une phrase à un programme : remets les étapes dans l'ordre.",
      items: ["Nommer les entrées et la sortie, et dire ce que veut dire 1", "Remplir la table de vérité, dans l'ordre du binaire", "Écrire l'équation", "Simplifier, puis vérifier sur deux lignes de la table", "Écrire la ligne de programme, avec ses parenthèses"],
      expl: "Sans la première étape, on se trompe de sens une fois sur deux : capteur à 1 quand il voit, ou quand il ne voit pas ?" },
    { apres: "exemple", type: "qcm",
      q: "La pompe tourne s'il y a de l'eau (n), et si le robinet est ouvert (r) ou l'arrosage en cours (a). Quelle ligne est juste ?",
      choix: ["pompe = n and (r or a)", "pompe = n and r or a", "pompe = n or (r and a)", "pompe = (n and r) and a"], bonne: 0,
      expl: "Python calcule <b>and</b> avant <b>or</b>. Sans parenthèses, « n and r or a » fait tourner la pompe dès que a = 1, même à vide." },
    { apres: "pieges", type: "qcm",
      q: "En logique, que vaut 1 + 1 ?", fig: verite("0111", ["a", "b", "a + b"]),
      choix: ["1", "2", "0", "10"], bonne: 0,
      expl: "Le + est un <b>OU</b> : « au moins un des deux ». Le résultat ne peut être que 0 ou 1. Pour obtenir 0, ce serait un OU exclusif." },
    { apres: "pieges", type: "qcm",
      q: "Quel masque permet de lire le bit b2 d'un octet ?", fig: des("cases", { ch: ["x", "x", "x", "x", "x", "x", "x", "x"], groupe: 4, haut: ["b7", "b6", "b5", "b4", "b3", "b2", "b1", "b0"], tHaut: "", ici: [5] }),
      choix: ["0000 0100", "0010 0000", "0000 0010", "1111 1011"], bonne: 0,
      expl: "On compte depuis la <b>droite</b>, en commençant par b0 : b2 est la troisième case en partant de la droite." },
  ];

  /* ------------------------------------------------ Convertisseurs */
  V["ener-convertisseur"] = [
    { apres: "essentiel", type: "qcm",
      q: "Quel convertisseur faut-il mettre entre ces panneaux et les prises de la maison ?", fig: des("chaine", { blocs: [["panneaux", "continu"], ["?"], ["prises", "alternatif"]] }),
      choix: ["Un onduleur", "Un hacheur", "Un redresseur"], bonne: 0,
      expl: "Les panneaux donnent du <b>continu</b>, la maison veut de l'<b>alternatif</b> : c'est le travail d'un onduleur. Le redresseur fait l'inverse, le hacheur reste en continu." },
    { apres: "essentiel", type: "vf",
      q: "Pour faire tourner le moteur plus vite, il suffit d'augmenter la fréquence de découpage du hacheur.",
      vrai: false, expl: "La vitesse suit la tension <b>moyenne</b>, donc le rapport cyclique α. La fréquence, elle, sert à lisser le courant et à ne pas entendre siffler." },
    { apres: "formules", type: "num",
      gen(r) { const T = r.tirer([40, 50, 100]), a = r.tirer([0.2, 0.3, 0.6, 0.7]), on = T * a; return { q: "Rapport cyclique de cette commande ?", fig: des("onde", { forme: "carre", zero: true, haut: `t_on = ${fx(on)} µs`, th: a, tl: 1 - a, T: `T = ${T} µs`, L: ["α = ?"] }), rep: a, unite: "", tol: 1,
          expl: `α = ${fr("t<sub>on</sub>", "T")} = ${fr(fx(on), T)} = ${fx(a, 2)}, sans unité. Les deux durées sont en µs : pas besoin de convertir.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const U = r.tirer([7.4, 11.1, 12, 24]), a = r.tirer([0.25, 0.4, 0.55, 0.8]); return { q: "Tension moyenne reçue par le moteur ?", fig: des("onde", { forme: "carre", zero: true, haut: `${fx(U, U % 1 ? 1 : 0)} V`, th: a, tl: 1 - a, T: "T", moy: "⟨u⟩ = ?", L: [`α = ${fx(a, 2)}`] }), rep: U * a, unite: "V", tol: 1,
          expl: `⟨u⟩ = α·U = ${fx(a, 2)} × ${fx(U, U % 1 ? 1 : 0)} = ${nf3(U * a)} V.` }; } },
    { apres: "methode", type: "ordre",
      q: "On veut une certaine vitesse. Remets dans l'ordre les étapes jusqu'au programme.",
      items: ["Relever la vitesse voulue et la vitesse maximale", `Calculer α = ${fr("N", "N<sub>max</sub>")}`, "Vérifier que α ne dépasse pas 1", "Calculer n = α × 255, arrondi", "Écrire analogWrite(broche, n)"],
      expl: "Si α dépasse 1, la batterie ne suffit pas : aucun programme n'y pourra rien." },
    { apres: "exemple", type: "num",
      gen(r) { const Nm = r.tirer([5000, 6000, 8000]), k = r.tirer([0.25, 0.4, 0.6, 0.75]), N = Nm * k, n = Math.round(k * 255); return { q: `Le moteur tourne à ${fx(Nm)} tr/min quand α = 1. Quel nombre n écrire dans analogWrite pour ${fx(N)} tr/min ?`, rep: n, unite: "", tol: 0.8, entier: true,
          expl: `α = ${fr(fx(N), fx(Nm))} = ${fx(k, 2)} ; n = ${fx(k, 2)} × 255 = ${(k * 255) % 1 ? `${fx(k * 255, 2)}, soit ${n}` : n}. Sur 8 bits, le maximum est 255.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Un programme ferme ces deux transistors en même temps. Que se passe-t-il ?", fig: des("pontH", { fermes: ["T1", "T2"] }),
      choix: ["Un court-circuit de la batterie", "Le moteur tourne à pleine vitesse", "Le moteur freine puis s'arrête"], bonne: 0,
      expl: "T1 et T2 sont sur le <b>même bras</b> : le courant va tout droit du + à la masse, sans passer par le moteur. On ferme toujours en diagonale : T1 et T4, ou T2 et T3." },
    { apres: "pieges", type: "qcm",
      q: "Un élève trouve une tension moyenne de 780 V pour cette commande. Quelle erreur a-t-il faite ?", fig: des("onde", { forme: "carre", zero: true, haut: "12 V", th: 0.65, tl: 0.35, T: "T", moy: "⟨u⟩", L: ["α = 65 %"] }),
      choix: ["Il a calculé avec 65 au lieu de 0,65", "Il a divisé par α au lieu de multiplier", "Il a pris la fréquence à la place de α"], bonne: 0,
      expl: "0,65 × 12 = 7,80 V. Une tension moyenne plus grande que celle de la batterie est <b>impossible</b> avec un hacheur série : ce contrôle prend deux secondes." },
  ];

  /* ------------------------------------------------ Impact environnemental */
  V["dd-environnement"] = [
    { apres: "essentiel", type: "qcm",
      q: "Une table en bois sert vingt ans sans rien consommer. Quelle étape de sa vie pèse le plus ?",
      choix: ["La fabrication, matières comprises", "L'utilisation, qui dure vingt ans", "Le transport, si elle vient de loin"], bonne: 0,
      expl: "Un objet qui ne consomme rien n'émet rien à l'usage, même en vingt ans. Et en bateau, le transport compte peu. Le bon levier : la faire <b>durer</b>." },
    { apres: "essentiel", type: "vf",
      q: "Un produit qui a voyagé 12 000 km en porte-conteneurs a forcément un mauvais bilan carbone.",
      vrai: false, expl: "En bateau, une tonne n'émet que 0,015 kg de CO₂ par kilomètre : souvent moins de 1 % du total. En <b>avion</b>, ce serait une autre histoire : cinquante fois plus." },
    { apres: "formules", type: "num",
      gen(r) { const m = r.tirer([25, 40, 60, 80]), d = r.tirer([8000, 12000, 16000]), [n, fe] = r.tirer([["bateau", 0.015], ["avion", 0.8]]), E = (m / 1e3) * d * fe; return { q: "Émissions de ce transport ?", fig: tabl(`Un colis de ${m} kilogrammes transporté sur ${d} kilomètres en ${n}`, [["masse", "distance", n], [m + " kg", fx(d) + " km", fx(fe, n === "bateau" ? 3 : 2) + " kg par t·km"]], [80, 110, 146]), rep: E, unite: "kg CO₂ éq", tol: 1,
          expl: `m en tonnes : ${fx(m / 1e3, 3)} t. Émissions = ${fx(m / 1e3, 3)} × ${fx(d)} × ${fx(fe, n === "bateau" ? 3 : 2)} = ${nf3(E)} kg CO₂ éq.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const E = r.tirer([150, 300, 450, 900]), N = r.tirer([8, 10, 12]); return { q: "Émissions de l'utilisation, à Tahiti ?", fig: tabl(`Un appareil de ${E} kilowattheures par an pendant ${N} ans`, [["consommation", "durée", "électricité"], [E + " kWh par an", N + " ans", "0,65 kg par kWh"]], [124, 80, 134]), rep: E * N * 0.65, unite: "kg CO₂ éq", tol: 1,
          expl: `E<sub>an</sub>·N·FE = ${E} × ${N} × 0,65 = ${fx(E * N * 0.65)} kg CO₂ éq.` }; } },
    { apres: "methode", type: "ordre",
      q: "Faire un bilan carbone : remets les étapes dans l'ordre.",
      items: ["Fixer le service rendu et la durée", "Calculer chaque étape : quantité × FE", "Additionner, puis calculer la part de chacune", "Nommer l'étape qui pèse le plus", "Proposer un levier qui agit sur elle"],
      expl: "Le levier vient à la fin : agir sur une étape à 1 % ne change rien, même avec beaucoup d'efforts." },
    { apres: "exemple", type: "num",
      gen(r) { const D = r.tirer([240, 300, 430, 600]), E = r.tirer([300, 420, 550]), t = D / (E * 0.65); return { q: "En combien d'années la fabrication est-elle remboursée ?", fig: tabl(`Fabrication ${D} kilogrammes, économie ${E} kilowattheures par an`, [["pour fabriquer", "économie", "électricité"], [D + " kg CO₂", E + " kWh par an", "0,65 kg par kWh"]], [118, 118, 134]), rep: t, unite: "ans", tol: 1.5,
          expl: `Évité chaque année : ${E} × 0,65 = ${nf3(E * 0.65)} kg. t = ${fr(D, nf3(E * 0.65))} = ${nf3(t)} an${t >= 2 ? "s" : ""}. La dette <b>sur</b> le gain annuel, jamais l'inverse.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Tu gardes ton téléphone jusqu'au bout, puis tu le remplaces. Lequel pèse le moins sur le climat ?", fig: tabl("Téléphone A : 60 kilogrammes, 3 ans ; téléphone B : 80 kilogrammes, 5 ans", [["téléphone", "CO₂ en tout", "durée"], ["A", "60 kg", "3 ans"], ["B", "80 kg", "5 ans"]], [100, 104, 80]),
      choix: ["B : 16 kg par an, contre 20 pour A", "A : 60 kg, contre 80 pour B", "Aucun : les deux bilans se valent"], bonne: 0,
      expl: "On compare pour le <b>même service</b> : une année d'usage. 60 sur 3 = 20 kg par an ; 80 sur 5 = 16 kg par an." },
    { apres: "pieges", type: "qcm",
      q: "Pour ce transport, un élève trouve 8 100 kg de CO₂. Quelle erreur a-t-il faite ?", fig: tabl("45 kilogrammes, 12 000 kilomètres, bateau : 0,015 kilogramme par tonne et par kilomètre", [["masse", "distance", "bateau"], ["45 kg", "12 000 km", "0,015 kg par t·km"]], [80, 110, 146]),
      choix: ["Il a laissé la masse en kilogrammes", "Il a pris le facteur de l'avion", "Il a compté le trajet aller et retour"], bonne: 0,
      expl: "45 kg = 0,045 t : le résultat est 8,10 kg, mille fois moins. Transporter un objet ne peut pas émettre 180 fois sa masse en bateau." },
  ];

  /* ------------------------------------------------ Pression, débit, Bernoulli */
  V["phy-fluides"] = [
    { apres: "essentiel", type: "qcm",
      q: "Au fond du tube fin (A) ou au fond de la grande cuve (B) : où la pression est-elle la plus forte ?", fig: vases(),
      choix: ["C'est la même en A et en B", "En B : il y a bien plus d'eau", "En A : l'eau y est serrée"], bonne: 0,
      expl: "Seule compte la <b>profondeur</b>. Même hauteur d'eau, même pression : ni la largeur ni la quantité n'interviennent." },
    { apres: "essentiel", type: "vf",
      q: "Quand l'eau arrive dans la partie étroite de cette conduite horizontale, sa pression augmente.", fig: conduite("100 mm", "50 mm", "", ""),
      vrai: false, expl: "Elle doit aller plus vite pour garder le même débit, et là où la vitesse augmente, la pression <b>baisse</b> : c'est l'effet Venturi." },
    { apres: "formules", type: "num",
      gen(r) { const h = r.tirer([12, 18, 25, 32, 40]), p = 1000 * g * h; return { q: "Le robinet est fermé. Quelle pression l'eau y exerce-t-elle, en plus de celle de l'air ? (eau : 1 000 kg/m³)", fig: reservoir(h), rep: p / 1e5, unite: "bar", tol: 1,
          expl: `Δp = ρ·g·h = 1 000 × 9,81 × ${h} = ${sci(p)} Pa, soit ${nf3(p / 1e5)} bar. Contrôle rapide : 10 m d'eau font environ 1 bar.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const [a, b] = r.tirer([[100, 50], [80, 40], [60, 20], [50, 25], [90, 30]]), v1 = r.tirer([0.4, 0.5, 0.6, 0.8]), k = (a / b) ** 2; return { q: "Vitesse de l'eau dans la partie étroite ?", fig: conduite(a + " mm", b + " mm", `${fx(v1, 2)} m/s`, "v = ?"), rep: v1 * k, unite: "m/s", tol: 1,
          expl: `Diamètre divisé par ${a / b}, section divisée par ${k} : v<sub>2</sub> = ${k} × ${fx(v1, 2)} = ${nf3(v1 * k)} m/s.` }; } },
    { apres: "methode", type: "ordre",
      q: "Appliquer Bernoulli : remets les étapes dans l'ordre.",
      items: ["Choisir deux points A et B sur le même courant", "Convertir : Pa, m, m³/s", "Trouver la vitesse avec S<sub>1</sub>·v<sub>1</sub> = S<sub>2</sub>·v<sub>2</sub>", "Écrire la relation et barrer ce qui est égal ou nul", "Calculer et comparer à l'exigence"],
      expl: "Tout l'art est dans le choix des points : un où l'on sait tout (la surface du réservoir, l'air libre), un où l'on cherche." },
    { apres: "exemple", type: "num",
      gen(r) { const v1 = r.tirer([0.5, 0.8, 1]), v2 = v1 * r.tirer([4, 5]), dp = 500 * (v2 ** 2 - v1 ** 2); return { q: "De combien la pression baisse-t-elle, en Pa ? (eau : 1 000 kg/m³, conduite horizontale)", fig: conduite("grand", "petit", `${fx(v1, 2)} m/s`, `${fx(v2, 2)} m/s`), rep: dp, unite: "Pa", tol: 1,
          expl: `p<sub>1</sub> − p<sub>2</sub> = ½·ρ·(v<sub>2</sub>² − v<sub>1</sub>²) = ½ × 1 000 × (${fx(v2, 2)}² − ${fx(v1, 2)}²) = ${nf3(dp)} Pa.` }; } },
    { apres: "pieges", type: "qcm",
      gen(r) { const k = r.tirer([2, 3]); return { q: "Que devient la vitesse de l'eau dans la partie étroite ?", fig: conduite("d", `d / ${k}`, "", ""), choix: [`Elle est multipliée par ${k * k}`, `Elle est multipliée par ${k}`, `Elle est divisée par ${k}`, "Elle ne change pas"], bonne: 0,
          expl: `La section dépend du <b>carré</b> du diamètre : divisée par ${k * k}. Même débit, donc vitesse multipliée par ${k * k}.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Quelle hauteur h mettre dans v = √(2·g·h) pour trouver la vitesse du jet ?", fig: perce(),
      choix: ["4 m : de la surface de l'eau au trou", "5 m : toute la hauteur d'eau", "1 m : la hauteur du trou", "6 m : la hauteur du réservoir"], bonne: 0,
      expl: "h se compte depuis la <b>surface libre</b> de l'eau jusqu'au trou : 5 − 1 = 4 m." },
  ];

  /* ------------------------------------------------ Condensateur et circuit RC */
  V["phy-electricite"] = [
    { apres: "essentiel", type: "qcm",
      q: "Une fois le condensateur complètement chargé, que vaut le courant dans ce circuit ?", fig: des("rc", { type: "bas", R: "10 kΩ", C: "47 µF", Ve: "5 V", Vs: "5 V" }),
      choix: ["Il est nul", "Il vaut E sur R", "Il est maximal"], bonne: 0,
      expl: `i = C·${fr("du", "dt")} : la tension ne varie plus, donc plus de courant. Chargé, le condensateur se comporte comme un <b>interrupteur ouvert</b>. E sur R, c'était au tout début.` },
    { apres: "essentiel", type: "vf",
      q: "Au bout d'une constante de temps τ, la charge est terminée.", fig: des("reponse", { forme: "ordre1", y: "u (V)", fin: "E", tau: ["τ", "?"] }),
      vrai: false, expl: "À τ, on n'en est qu'à <b>63 %</b>. Il faut environ <b>5τ</b> pour dire que c'est fini (99 %)." },
    { apres: "formules", type: "num",
      gen(r) { const R = r.tirer([1, 2.2, 4.7, 10]), C = r.tirer([10, 47, 100, 220]); return { q: "Constante de temps de ce circuit ?", fig: des("rc", { type: "bas", R: `${fx(R, R % 1 ? 1 : 0)} kΩ`, C: `${C} µF`, Ve: "E", Vs: "u" }), rep: R * C, unite: "ms", tol: 1,
          expl: `τ = R·C = ${fx(R, R % 1 ? 1 : 0)}·${p10(3)} × ${C}·${p10(-6)} = ${sci((R * C) / 1e3)} s, soit ${nf3(R * C)} ms. Des kΩ par des µF donnent directement des <b>ms</b>.` }; } },
    { apres: "formules", type: "num",
      gen(r) { const C = r.tirer([100, 150, 220, 470]), U = r.tirer([12, 24, 48]), W = 0.5 * C * 1e-6 * U * U; return { q: `Énergie stockée dans un condensateur de ${C} µF chargé sous ${U} V ?`, rep: W * 1e3, unite: "mJ", tol: 1,
          expl: `W = ½·C·u² = ½ × ${C}·${p10(-6)} × ${U}² = ${sci(W)} J, soit ${nf3(W * 1e3)} mJ. N'oublie pas le carré.` }; } },
    { apres: "methode", type: "ordre",
      q: "Trouver C à partir d'une courbe de charge : remets les étapes dans l'ordre.",
      items: ["Lire la valeur finale E", "Calculer 0,63 × E", "Lire l'instant où la courbe atteint cette valeur : c'est τ", `Calculer C = ${fr("τ", "R")}, en secondes et en ohms`, "Comparer à la valeur annoncée"],
      expl: "Pour une décharge, la seule chose qui change est la deuxième étape : on cherche 0,37 × E." },
    { apres: "exemple", type: "num",
      gen(r) { const R = r.tirer([1, 2, 5, 10]), t = r.tirer([0.1, 0.2, 0.5]), C = (t / (R * 1e3)) * 1e6; return { q: `On relève cette charge à travers R = ${R} kΩ. Que vaut C ?`, fig: des("reponse", { forme: "ordre1", y: "u (V)", fin: "5,0 V", tau: [`${fx(t, 2)} s`, "3,15 V"] }), rep: C, unite: "µF", tol: 1,
          expl: `3,15 V, c'est 0,63 × 5,0 : on lit donc τ = ${fx(t, 2)} s. C = ${fr(fx(t, 2), `${R}·${p10(3)}`)} = ${sci(C * 1e-6)} F, soit ${nf3(C)} µF.` }; } },
    { apres: "pieges", type: "qcm",
      q: "Ce condensateur se décharge dans une résistance. Quelle tension reste-t-il au bout de τ ?", fig: decharge(),
      choix: ["3,7 V", "6,3 V", "5,0 V", "0 V"], bonne: 0,
      expl: "En <b>décharge</b>, il reste 37 % : 3,7 V. Les 63 %, c'est ce qui est déjà parti… ou ce qu'on lit en charge." },
    { apres: "pieges", type: "qcm",
      q: "On double la tension aux bornes d'un condensateur. Que devient l'énergie stockée ?",
      choix: ["Elle est multipliée par 4", "Elle est multipliée par 2", "Elle est divisée par 2", "Elle ne change pas"], bonne: 0,
      expl: "W = ½·C·<b>u²</b> : deux fois plus de tension, quatre fois plus d'énergie. C'est pour cela que le flash travaille sous 300 V." },
  ];
})(window.SIP);
