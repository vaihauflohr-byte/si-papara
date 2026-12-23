/* =====================================================================
   SI Papara — « Réussir l'écrit » : fiches de méthode pour le bac SI
   (Terminale). Affichées sur la page #/methode du site.
   Format de l'épreuve : note de service du BO n° 19 du 9 mai 2024
   (à partir de la session 2025).
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  // fraction écrite en entier : numérateur au-dessus du trait (jamais de signe ÷)
  const fr = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;

  // un dessin par fiche, aux couleurs du thème (jour et nuit) : T texte, R rectangle, P tracé, N pastille numérotée, B bulle « point perdu »
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 12}" fill="var(--${o.c || "ink"})" text-anchor="${o.a || "middle"}"${o.g === 0 ? "" : ' font-weight="600"'}${o.i ? ' font-style="italic"' : ""} style="font-family:var(--f-${o.f || "body"})">${t}</text>`;
  const R = (x, y, w, h, c, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 5 : o.r}" fill="var(--${c})" stroke="var(--${o.s || "ink"})" stroke-width="${o.e == null ? 1.6 : o.e}"/>`;
  const P = (d, o = {}) => `<path d="${d}" fill="${o.f ? `var(--${o.f})` : "none"}" stroke="var(--${o.c || "ink"})" stroke-width="${o.e || 1.6}" stroke-linecap="round" stroke-linejoin="round"${o.d ? ` stroke-dasharray="${o.d}"` : ""}/>`;
  const N = (x, y, n) => `<circle cx="${x}" cy="${y}" r="10" fill="var(--accent)"/><text x="${x}" y="${y + 4.2}" font-size="12" fill="var(--accent-ink)" text-anchor="middle" font-weight="700" style="font-family:var(--f-body)">${n}</text>`;
  const fl = (x1, y1, x2, y2, c = "ink") => { const a = Math.atan2(y2 - y1, x2 - x1), p = (k) => `${(x2 - 7 * Math.cos(a + k)).toFixed(1)} ${(y2 - 7 * Math.sin(a + k)).toFixed(1)}`; return P(`M${x1} ${y1}L${x2} ${y2}M${p(0.5)}L${x2} ${y2}L${p(-0.5)}`, { c }); };
  const im = (h, alt, d) => `<svg viewBox="0 0 340 ${h}" role="img" aria-label="${alt}">${d}</svg>`;
  const IMAGES = {
    // la note : la moitié pour la SI, un quart pour la physique, un quart pour l'épreuve pratique ; largeurs à l'échelle
    epreuve: () => im(196, "La note du bac de SI : la moitié pour l'écrit de sciences de l'ingénieur, un quart pour l'écrit de sciences physiques, un quart pour l'épreuve pratique",
      P("M12 40V32H248V40") + T(130, 24, "écrit : 3 h 30") + P("M254 40V32H328V40") + T(291, 24, "pratique : 1 h") + R(10, 46, 160, 62, "accent-soft") + R(170, 46, 80, 62, "warn-soft") + R(250, 46, 80, 62, "good-soft") +
      T(90, 87, "1/2", { t: 30, f: "disp", c: "accent" }) + T(210, 87, "1/4", { t: 26, f: "disp", c: "warn" }) + T(290, 87, "1/4", { t: 26, f: "disp", c: "good" }) + T(90, 126, "sciences de l'ingénieur") + T(90, 141, "2 h 30", { g: 0, c: "ink-2" }) + T(210, 126, "physique") + T(210, 141, "1 h", { g: 0, c: "ink-2" }) + T(290, 126, "banc d'essai") + T(290, 141, "1 h", { g: 0, c: "ink-2" }) +
      R(72, 152, 26, 34, "paper", { r: 2 }) + P("M77 160H93M77 166H93M77 172H88") + P("M94 184L112 162L117 166L99 188L93 190Z", { f: "warn-soft" }) + P("M190 152H230M210 152L226 178") + `<circle cx="227" cy="181" r="6" fill="var(--warn)"/>` + P("M196 176A28 28 0 0 0 213 182", { d: "3 3" }) + R(266, 164, 26, 18, "good-soft", { r: 3 }) + P("M292 173H304M262 188H318") + `<circle cx="309" cy="173" r="6" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>` + P("M279 164V156H300")),
    // les 150 minutes : lire, répondre (une case par point), relire
    temps: () => { let c = ""; for (let i = 1; i < 18; i++) { const x = 31.3 + i * 16; if (x < 306) c += P(`M${x.toFixed(1)} 78V110`, { c: "rule", e: 1 }); }
      return im(178, "Les 2 heures 30 de l'écrit de SI : 10 minutes pour lire, environ 130 minutes pour répondre, 10 minutes pour relire. Un point vaut 7 minutes 30",
        `<circle cx="34" cy="32" r="21" fill="var(--paper)" stroke="var(--ink)" stroke-width="2"/>` + P("M34 32V18M34 32L45 39", { e: 2.2 }) + P("M34 14v2M34 48v2M16 32h2M50 32h2") + T(66, 40, "2 h 30", { t: 26, f: "disp", a: "start" }) + T(134, 38, "= 150 min pour 20 points", { a: "start", g: 0, c: "ink-2", t: 11.500 }) +
        R(10, 78, 320, 32, "accent-soft", { r: 4 }) + c + R(10, 78, 21.3, 32, "warn-soft", { r: 4 }) + R(308.700, 78, 21.3, 32, "good-soft", { r: 4 }) + T(170, 71, "répondre : une case = 1 point", { c: "accent" }) + T(10, 71, "lire", { a: "start", c: "warn" }) + T(330, 71, "relire", { a: "end", c: "good" }) +
        P("M95.300 116V122H111.300V116", { c: "bad" }) + T(103, 137, "7 min 30", { c: "bad" }) + T(10, 124, "0", { a: "start", g: 0, t: 10.500 }) + T(31, 124, "10", { g: 0, t: 10.500 }) + T(309, 124, "2 h 20", { g: 0, t: 10.500, a: "end" }) + T(332, 124, "2 h 30", { g: 0, t: 10.500, a: "end" }).replace('x="332" y="124"', 'x="332" y="137"') + T(170, 164, "Bloqué ? Passe à la question suivante, et reviens.", { g: 0, i: 1, c: "ink-2" })); },
    // la copie modèle, en quatre lignes
    calcul: () => im(206, "Une réponse en quatre temps sur la copie : la relation, l'application numérique, le résultat avec son unité, une phrase",
      R(6, 6, 328, 194, "paper", { r: 4 }) + P("M44 6V200", { c: "bad", e: 1 }) + [52, 98, 142, 184].map((y) => P(`M6 ${y}H334`, { c: "rule", e: 1 })).join("") + N(25, 32, 1) + N(25, 77, 2) + N(25, 121, 3) + N(25, 165, 4) +
      T(54, 37, "C =", { a: "start", t: 15, f: "mono" }) + T(97, 30, "P", { t: 14, f: "mono" }) + P("M88 34H106") + T(97, 47, "ω", { t: 14, f: "mono" }) + T(328, 37, "la relation", { a: "end", g: 0, c: "ink-2" }) +
      T(54, 82, "C =", { a: "start", t: 15, f: "mono" }) + T(103, 75, "150", { t: 14, f: "mono" }) + P("M88 79H118") + T(103, 92, "314", { t: 14, f: "mono" }) + T(328, 82, "les valeurs, en unités SI", { a: "end", g: 0, c: "ink-2" }) +
      R(52, 107, 128, 26, "good-soft", { s: "good" }) + T(60, 125, "C = 0,477 N·m", { a: "start", t: 14, f: "mono", c: "good" }) + T(328, 125, "le résultat et l'unité", { a: "end", g: 0, c: "ink-2" }) + T(54, 162, "Le moteur fournit un couple", { a: "start", i: 1 }) + T(54, 177, "de 0,477 N·m.", { a: "start", i: 1 }) + T(328, 170, "la phrase", { a: "end", g: 0, c: "ink-2" })),
    // la valeur et l'exigence, sur le même axe
    conclure: () => { const X = (v) => 16 + v * 7.6, ax = (y, v, ok) => `<rect x="${X(25)}" y="${y - 12}" width="${X(40) - X(25)}" height="12" fill="var(--good-soft)"/><rect x="${X(0)}" y="${y - 12}" width="${X(25) - X(0)}" height="12" fill="var(--bad-soft)"/>` + fl(X(0), y, X(41.5), y) + P(`M${X(25)} ${y - 20}V${y + 6}`, { c: "ink", e: 2.2 }) + T(X(25), y + 19, "25 km exigés", { t: 11 }) + `<circle cx="${X(v)}" cy="${y - 6}" r="5.500" fill="var(--${ok ? "good" : "bad"})"/>` + T(X(v), y - 19, `${v} km`, { c: ok ? "good" : "bad" });
      return im(196, "Deux conclusions : 31 kilomètres, c'est plus que les 25 kilomètres exigés, l'exigence est satisfaite ; 19 kilomètres, c'est moins, l'exigence n'est pas satisfaite",
        ax(46, 31, true) + T(16, 84, "31 km > 25 km : l'exigence est satisfaite.", { a: "start", c: "good" }) + ax(140, 19, false) + T(16, 178, "19 km < 25 km : l'exigence n'est pas satisfaite,", { a: "start", c: "bad" }) + T(16, 192, "il manque 6 km.", { a: "start", c: "bad" })); },
    // l'exigence chiffrée surlignée, puis les axes et les deux régimes d'une courbe
    documents: () => im(212, "Lire un document : la valeur chiffrée surlignée dans une exigence ; sur une courbe, le nom des axes, le régime transitoire puis le régime permanent",
      R(6, 6, 150, 84, "paper", { r: 3 }) + T(81, 20, "«requirement»", { t: 9.500, i: 1, g: 0, c: "ink-3" }) + T(81, 34, "Autonomie") + P("M6 41H156", { e: 1 }) + T(13, 56, 'Id = "1.3"', { a: "start", t: 10.500, g: 0 }) + `<rect x="44" y="75" width="38" height="13" rx="2" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="1"/>` + T(13, 70, 'Text = "Rouler au', { a: "start", t: 10.500, g: 0 }) + T(13, 85, "moins", { a: "start", t: 10.500, g: 0 }) + T(63, 85, "25 km", { t: 10.500, c: "warn" }) + T(84, 85, '"', { a: "start", t: 10.500, g: 0 }) + fl(196, 60, 92, 80, "warn") + T(200, 50, "surligne la valeur", { a: "start", c: "warn" }) + T(200, 64, "à respecter", { a: "start", c: "warn" }) +
      `<rect x="44" y="118" width="96" height="70" fill="var(--accent-soft)"/><rect x="140" y="118" width="180" height="70" fill="var(--good-soft)"/>` + fl(44, 188, 332, 188) + fl(44, 188, 44, 108) + P("M44 188C58 122 78 116 96 132S124 146 142 139S200 140 320 140", { c: "accent", e: 2.6 }) + T(92, 182, "transitoire", { c: "accent", t: 11 }) + T(230, 182, "permanent", { c: "good", t: 11 }) + T(50, 112, "vitesse (m/s)", { a: "start", t: 10.500 }) + T(332, 203, "temps (s)", { a: "end", t: 10.500 }) + T(332, 111, "lis d'abord les axes et leurs unités", { a: "end", t: 11, i: 1, g: 0, c: "ink-2" })),
    // une copie corrigée : ce qui manque, en rouge
    erreurs: () => { const l = [["C = 0,477", "et l'unité ?"], ["v = 36 km/h, E = ½·m·36²", "à convertir en m/s"], ["η = 1,2", "impossible : au plus 1"], ["écart = −5 %", "toujours positif"], ["(rien)", "écris au moins la relation"]];
      return im(196, "Une copie corrigée : une unité oubliée, une conversion oubliée, un rendement plus grand que 1, un écart négatif, une question laissée blanche",
        R(6, 6, 328, 184, "paper", { r: 4 }) + P("M36 6V190", { c: "bad", e: 1 }) + l.map(([a, z], i) => { const y = 30 + i * 36; return (i ? P(`M6 ${y - 19}H334`, { c: "rule", e: 1 }) : "") + P(`M16 ${y - 7}l9 9M25 ${y - 7}l-9 9`, { c: "bad", e: 2.4 }) + T(44, y, a, { a: "start", t: 12.500, f: i === 4 ? "body" : "mono", i: i === 4, g: i === 4 ? 0 : 1, c: i === 4 ? "ink-3" : "ink" }) + T(328, y + (i === 1 ? 13 : 0), z, { a: "end", t: 11.500, c: "bad" }); }).join("")); },
    // deux exercices, une demi-heure chacun ; une mesure et son incertitude
    physique: () => im(186, "Deux exercices indépendants de 30 minutes ; une mesure s'écrit avec son incertitude, 9,79 plus ou moins 0,05",
      R(10, 10, 130, 62, "warn-soft") + R(200, 10, 130, 62, "accent-soft") + T(75, 36, "Exercice 1", { t: 15, f: "disp" }) + T(75, 56, "30 min", { g: 0, c: "ink-2" }) + T(265, 36, "Exercice 2", { t: 15, f: "disp" }) + T(265, 56, "30 min", { g: 0, c: "ink-2" }) + fl(144, 32, 196, 32) + fl(196, 50, 144, 50) + T(170, 24, "bloqué ?", { t: 11, i: 1, g: 0, c: "ink-2" }) +
      T(170, 106, "g = (9,79 ± 0,05) m/s²", { t: 14, f: "mono" }) + `<rect x="100" y="124" width="140" height="16" rx="3" fill="var(--good-soft)"/>` + P("M30 140H310") + [30, 100, 170, 240, 310].map((x) => P(`M${x} 136V144`)).join("") + P("M100 120V140M240 120V140", { c: "good", e: 2.2 }) + `<circle cx="170" cy="132" r="5" fill="var(--good)"/>` + T(100, 158, "9,74", { t: 11 }) + T(170, 158, "9,79", { t: 11, c: "good" }) + T(240, 158, "9,84", { t: 11 }) + T(170, 178, "la vraie valeur est sans doute dans la bande", { g: 0, i: 1, c: "ink-2", t: 11 })),
    // deux semaines de révision
    plan: () => { const J = ["L", "M", "M", "J", "V", "S", "D"], x = (j) => 62 + j * 39, y = (k) => 34 + k * 62; let c = "";
      for (let k = 0; k < 2; k++) { c += T(8, y(k) + 30, "sem. " + (k + 1), { a: "start", t: 11, g: 0, c: "ink-2" }); for (let j = 0; j < 7; j++) { const serie = j === 2 && k === 0, blanc = j === 2 && k === 1; c += R(x(j), y(k), 34, 54, serie ? "accent-soft" : blanc ? "warn-soft" : "paper", { e: 1.2, s: serie ? "accent" : blanc ? "warn" : "rule", r: 4 }) + `<circle cx="${x(j) + 17}" cy="${y(k) + 14}" r="5" fill="var(--good)"/>`; } }
      c += T(x(2) + 17, y(0) + 35, "série", { t: 10, c: "accent" }) + T(x(2) + 17, y(0) + 47, "16/20", { t: 10, c: "accent" }) + T(x(2) + 17, y(1) + 35, "sujet", { t: 10, c: "warn" }) + T(x(2) + 17, y(1) + 47, "blanc", { t: 10, c: "warn" });
      return im(196, "Deux semaines de révision : un point vert chaque jour pour la révision du jour, une série à 16 sur 20 la première semaine, un sujet blanc la deuxième", J.map((n, j) => T(x(j) + 17, 24, n, { t: 11.500 })).join("") + c + `<circle cx="14" cy="178" r="5" fill="var(--good)"/>` + T(24, 182, "révision du jour, 5 à 10 min : tous les jours", { a: "start", g: 0, t: 11.500 })); }
  };

  SIP.METHODE = {
    titre: "Réussir l'écrit",
    intro: "Huit fiches pour transformer ce que tu sais en points le jour de l'épreuve. Relis-les avant chaque DS et avant chaque sujet blanc.",
    fiches: [
      {
        id: "epreuve", titre: "L'épreuve en bref",
        html: `
<ul>
  <li><b>Écrit : 3 h 30</b>, en deux parties notées chacune sur 20 :
    <ul>
      <li><b>sciences de l'ingénieur</b>, 2 h 30 environ : elle compte pour <b>la moitié</b> de ta note ;</li>
      <li><b>sciences physiques</b>, 1 h environ : deux exercices indépendants, <b>un quart</b> de ta note.</li>
    </ul></li>
  <li><b>Épreuve pratique : 1 h</b>, notée sur 20, <b>un quart</b> de ta note : tu valides une performance d'un système par des expériences et des simulations. <a href="entrainements/banc-essai.html">T'y entraîner sur le banc d'essai</a>.</li>
  <li>Le sujet de SI s'appuie sur <b>un produit innovant</b> (mobilité, territoire intelligent, santé, conception responsable…). Il évalue deux choses : <b>analyser</b> le produit pour comprendre sa complexité, et <b>modéliser</b> pour prévoir ses performances.</li>
  <li><b>Calculatrice autorisée</b> en mode examen.</li>
</ul>
<p class="astuce">Conséquence : la partie SI pèse deux fois plus que la physique. Mais une heure de physique bien préparée rapporte vite des points : ne la sacrifie pas.</p>`
      },
      {
        id: "temps", titre: "Gérer tes 2 h 30 de SI",
        html: `
<ol>
  <li><b>10 minutes pour lire tout le sujet</b>, crayon en main : surligne les exigences chiffrées du cahier des charges, repère les documents techniques (DT) et les documents réponses (DR).</li>
  <li><b>Un point vaut environ 7 min 30</b> (150 minutes pour 20 points). Une question sur 1 point ne mérite pas 20 minutes : passe et reviens.</li>
  <li><b>Les parties sont souvent indépendantes</b>, et un résultat intermédiaire est souvent donné plus loin (« on admet que… »). Bloqué ? Prends la valeur donnée et continue.</li>
  <li><b>Commence par ce que tu maîtrises</b>, mais numérote clairement tes réponses et rends tous les documents réponses.</li>
  <li><b>Garde 10 minutes à la fin</b> pour relire les unités, les conclusions et les documents réponses.</li>
</ol>`
      },
      {
        id: "calcul", titre: "Une question de calcul, en 4 temps",
        html: `
<ol>
  <li><b>La relation littérale</b>, avec le nom des grandeurs.</li>
  <li><b>L'application numérique</b>, avec les valeurs converties en unités SI.</li>
  <li><b>Le résultat</b>, avec son unité et 3 chiffres significatifs.</li>
  <li><b>Une phrase</b> qui répond à la question posée.</li>
</ol>
<p><b>Exemple.</b> Un moteur fournit 150 W à 3 000 tr/min. Quel couple fournit-il ?</p>
<div class="formule">ω = ${fr("2π·N", "60")} = ${fr("2π × 3 000", "60")} = 314 rad/s</div>
<div class="formule">C = ${fr("P", "ω")} = ${fr("150", "314")} = 0,477 N·m</div>
<p>« Le moteur fournit un couple de 0,477 N·m. »</p>
<p class="astuce">La relation et la démarche rapportent des points même si le résultat est faux. Un résultat seul, sans relation, en rapporte peu.</p>
<h3>Les conversions qui reviennent tout le temps</h3>
<ul>
  <li>Vitesse : v (en m/s) = ${fr("v (en km/h)", "3,6")}</li>
  <li>Vitesse de rotation : ω (en rad/s) = ${fr("2π·N", "60")}, avec N en tr/min</li>
  <li>Énergie : 1 Wh = 3 600 J ; 1 kWh = 3,6 × 10<sup>6</sup> J</li>
  <li>Charge : 1 Ah = 1 000 mAh = 3 600 C</li>
  <li>Température : T (en K) = θ (en °C) + 273,15</li>
  <li>Longueurs et surfaces : 1 mm = 10<sup>−3</sup> m ; 1 mm² = 10<sup>−6</sup> m²</li>
</ul>`
      },
      {
        id: "conclure", titre: "Conclure par rapport au cahier des charges",
        html: `
<ul>
  <li><b>Compare toujours à l'exigence chiffrée</b>, et cite-la : « L'exigence 1.3 (autonomie d'au moins 25 km) est satisfaite : 31 km > 25 km. »</li>
  <li><b>Si elle n'est pas satisfaite</b>, dis-le franchement, de combien, et propose une piste si on te la demande.</li>
</ul>
<h3>L'écart relatif</h3>
<div class="formule">écart = ${fr("| valeur − référence |", "référence")} × 100</div>
<ul>
  <li>Il est <b>toujours positif</b> (valeur absolue), en %.</li>
  <li><b>Précise toujours la référence</b> : « par rapport à la mesure », « par rapport au cahier des charges »…</li>
  <li>Exemple : simulation 4,2 m/s, mesure 4,0 m/s, référence = la mesure : écart = ${fr("| 4,2 − 4,0 |", "4,0")} × 100 = 5 %.</li>
</ul>
<h3>Interpréter un écart</h3>
<ul>
  <li>Écart plus petit que la dispersion des essais : <b>les essais ne mettent pas le modèle en défaut</b>.</li>
  <li>Écart important : cherche <b>l'hypothèse du modèle</b> qui l'explique (frottements négligés, rendement supposé constant, masse approchée, capteur imprécis…), puis propose de l'améliorer.</li>
</ul>`
      },
      {
        id: "documents", titre: "Lire les documents",
        html: `
<ul>
  <li><b>Diagramme des exigences</b> : repère les valeurs chiffrées et les relations. <i>satisfy</i> : le bloc qui satisfait l'exigence ; <i>verify</i> : le test qui la vérifie ; <i>deriveReqt</i> : exigence déduite d'une autre ; ⊕ : contenance (une exigence décomposée en sous-exigences).</li>
  <li><b>Chaîne de puissance</b> : alimenter → moduler → convertir → transmettre → agir. <b>Chaîne d'information</b> : acquérir → traiter → communiquer. Précise la nature de chaque flux : énergie électrique, énergie mécanique de rotation ou de translation, information.</li>
  <li><b>Courbes</b> : lis d'abord le nom et l'unité des axes. Repère le régime transitoire et le régime permanent. Relève les points avec leurs unités et trace sur le document réponse si on te le demande.</li>
  <li><b>Documents techniques</b> : surligne seulement les données utiles à la question, avec leurs unités.</li>
  <li><b>Programmes et algorigrammes</b> : fais tourner le programme « à la main » dans un petit tableau (une colonne par variable).</li>
</ul>`
      },
      {
        id: "erreurs", titre: "Les erreurs qui coûtent des points",
        html: `
<ul>
  <li><b>Un résultat sans unité</b>, ou avec la mauvaise unité.</li>
  <li><b>Une conversion oubliée</b> : km/h, tr/min, mAh, Wh, mm, °C.</li>
  <li><b>Arrondir trop tôt</b> : garde les valeurs exactes dans la calculatrice, arrondis seulement le résultat final (3 chiffres significatifs).</li>
  <li><b>Un résultat absurde non signalé</b> : un rendement supérieur à 1, une masse négative, un vélo à 400 m/s. Vérifie l'ordre de grandeur, et si tu ne trouves pas l'erreur, écris que le résultat est incohérent.</li>
  <li><b>Confondre</b> puissance (W) et énergie (J ou Wh), couple (N·m) et force (N), masse (kg) et poids (N).</li>
  <li><b>Conclure sans comparer</b> à l'exigence du cahier des charges.</li>
  <li><b>Un écart relatif négatif</b>, ou sans dire par rapport à quoi.</li>
  <li><b>Laisser une question blanche</b> : écris au moins la relation et la démarche.</li>
</ul>`
      },
      {
        id: "physique", titre: "La partie sciences physiques (1 h)",
        html: `
<ul>
  <li><b>Deux exercices indépendants</b> : si l'un bloque, passe à l'autre. Compte environ 30 minutes par exercice.</li>
  <li>On te demande de <b>modéliser</b> et de <b>résoudre avec prise d'initiative</b> : écris tes hypothèses et ta démarche, même incomplète ; elle est valorisée.</li>
  <li>Les notions qui tombent le plus souvent : 2<sup>e</sup> loi de Newton et mouvements, mesures et incertitudes, ondes et son, thermodynamique, gravitation, énergie mécanique.</li>
  <li><b>Incertitudes</b> : un résultat de mesure s'écrit avec son incertitude et son unité, par exemple g = (9,79 ± 0,05) m/s².</li>
</ul>`
      },
      {
        id: "plan", titre: "Ta routine jusqu'à l'écrit",
        html: `
<ul>
  <li><b>Tous les jours, 5 à 10 minutes</b> : la révision du jour. C'est elle qui ancre les formules et le vocabulaire dans ta mémoire.</li>
  <li><b>Chaque semaine</b> : chaque notion de la semaine jusqu'à <b>16/20</b> avant son DS, et un parcours « Travaille tes faiblesses ».</li>
  <li><b>Toutes les deux semaines</b> : un <b>sujet blanc</b> chronométré. Relis chaque correction ouverte et refais ensuite une série sur les notions en rouge.</li>
  <li><b>Pendant les vacances</b> : un parcours par jour sur les notions déjà vues, et un sujet blanc par semaine.</li>
  <li><b>Les dernières semaines</b> : sujets complets en temps limité, en classe, et relecture des fiches des notions les plus probables.</li>
</ul>
<p class="astuce">Viser 20, c'est surtout ne perdre aucun point facile : unités, conversions, phrase de conclusion, comparaison au cahier des charges. Ces points-là se gagnent à chaque question.</p>`
      }
    ]
  };
  SIP.METHODE.fiches.forEach((f) => { if (IMAGES[f.id]) f.img = IMAGES[f.id](); });
})(window.SIP);
