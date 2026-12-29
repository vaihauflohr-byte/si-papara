/* ===================== 1re SI · LA DÉMARCHE : MESURER, COMPARER, INNOVER (28 décembre 2026) =====================
   Deux séries pour les compétences de Première qui n'avaient pas d'entraînement (programme de spécialité SI,
   BO spécial n° 1 du 22 janvier 2019) :
     1si-dem-mesures      A12 quantifier les écarts (attendu, mesuré, simulé) · E1 ordre de grandeur, erreurs de mesure
                          E2 conduire des essais en sécurité, règles de raccordement · C2 rendre compte de résultats
     1si-dem-innovation   I1 rompre avec l'existant, améliorer l'existant · I3 imaginer une solution originale, appropriée et esthétique
   Conventions du professeur : l'écart relatif se calcule en valeur absolue, |valeur − référence| sur la référence, × 100, écrit
   en fraction ; un écart entre modèle et mesures ne se commente comme un écart réel que s'il dépasse la dispersion des essais.
   Chaque question a son dessin ; chaque nombre de l'énoncé est écrit sur le dessin. Les dessins communs avec la Seconde
   viennent de assets/dessins-2si.js (SIP.D2) : ce fichier est donc chargé aussi pour la classe de Première (assets/charger.js). */
(function () {
  if (!SIP.D2) return;          // sans assets/dessins-2si.js (vieille page gardée en mémoire), pas de série sans dessins
  const N = SIP.nb, FR = (n, d) => (SIP.frac ? SIP.frac(n, d) : n + " / " + d), D2 = SIP.D2;
  const SEQ = "Démarche · Mesurer et innover";
  const BLEU = "var(--d-b, #1d3f7a)", ROUGE = "var(--d-r, #b42318)", VERT = "var(--d-v, #146c43)", ORANGE = "var(--d-o, #f08c00)", GRIS = "var(--d-g, #c9d6e8)", JAUNE = "var(--d-j, #fff3bf)", FOND = "var(--d-w, #ffffff)";
  const S = (w, h, alt, max) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${max || w + 40}px;width:100%;display:block;margin:6px 0" role="img" aria-label="${alt}">`;
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 11}" fill="${o.c || "currentColor"}" text-anchor="${o.a || "start"}"${o.g ? ' font-weight="700"' : ""}>${t}</text>`;
  const bo = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 6 : o.r}" fill="${o.f || GRIS}" fill-opacity="${o.o == null ? 0.4 : o.o}" stroke="${o.s || "currentColor"}" stroke-width="${o.w || 1.4}"${o.d ? ' stroke-dasharray="5 3"' : ""}/>`;
  const ln = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.c || "currentColor"}" stroke-width="${o.w || 1.4}"${o.d ? ` stroke-dasharray="${o.d}"` : ""} stroke-linecap="round"/>`;
  const rd = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || FOND}" stroke="${o.s || "currentColor"}" stroke-width="${o.w == null ? 1.4 : o.w}"/>`;
  const autres = (r, L, bon, n = 3) => r.melange(L.filter((x) => x !== bon)).slice(0, n);

  /* ---------- les dessins de ce fichier ---------- */
  // Une droite graduée de a à b ; marques = [[valeur, nom, couleur]] (la 1re au-dessus, la 2e au-dessous) ; o.bande = [bas, haut] : l'intervalle d'une mesure ; o.u : l'unité
  const axe = (a, b, M, o = {}) => { const X = (v) => +(34 + (v - a) / (b - a) * 292).toFixed(1), u = o.u ? " " + o.u : "", y = 62, H = o.bas && M.length > 1 ? 142 : 124;
    let g = S(360, H, o.alt || `Une droite graduée de ${N(a)} à ${N(b)}${u}. ` + M.map((m) => `${m[1]} : ${m[3] || N(m[0]) + u}`).join(". ") + "." + (o.bande ? ` L'intervalle de la mesure est colorié.` : ""), 430);
    if (o.bande) g += `<rect x="${X(o.bande[0])}" y="${y - 9}" width="${+(X(o.bande[1]) - X(o.bande[0])).toFixed(1)}" height="18" fill="${ORANGE}" fill-opacity=".4" stroke="${ORANGE}" stroke-width="1.2"/>`;
    g += ln(26, y, 334, y, { w: 2 }) + [a, b].map((v) => ln(X(v), y - 6, X(v), y + 6, { w: 1.6 })).join("") + T(X(a), y + 22, N(a), { a: "middle", t: 10 }) + T(X(b), y + 22, N(b) + u, { a: "middle", t: 10 });
    M.forEach((m, i) => { const x = X(m[0]), c = m[2] || (i ? ORANGE : BLEU), haut = i % 2 === 0;
      g += `<circle cx="${x}" cy="${y}" r="5.5" fill="${c}" stroke="currentColor" stroke-width="1.1"/>` + (haut ? ln(x, y - 8, x, y - 22, { w: 1 }) + T(x, y - 39, m[1], { a: "middle", t: 10.5 }) + T(x, y - 26, m[3] || N(m[0]) + u, { a: "middle", g: 1, c })
        : ln(x, y + 8, x, y + 30, { w: 1 }) + T(x, y + 43, m[1], { a: "middle", t: 10.5 }) + T(x, y + 56, m[3] || N(m[0]) + u, { a: "middle", g: 1, c })); });
    return g + (o.bas ? T(180, H - 4, o.bas, { a: "middle", g: 1, c: ROUGE, t: 10.5 }) : "") + "</svg>"; };
  // Des barres à comparer : L = [[nom, texte, valeur, couleur]]
  const barres = (L, o = {}) => { const m = Math.max(...L.map((x) => x[2])), H = 14 + L.length * 30 + (o.bas ? 20 : 0);
    return S(360, H, o.alt || L.map((x) => x[0] + " : " + x[1]).join(". ") + "." + (o.bas ? " " + o.bas : ""), 430) + L.map(([n, tx, v, c], i) => T(118, 28 + i * 30, n, { a: "end", t: 10.5 }) + bo(126, 14 + i * 30, Math.max(3, +(150 * v / m).toFixed(1)), 20, { f: c || BLEU, o: 0.65, r: 3 }) + T(+(134 + Math.max(3, 150 * v / m)).toFixed(1), 28 + i * 30, tx, { g: 1, t: 10.5 })).join("")
      + (o.bas ? T(180, H - 6, o.bas, { a: "middle", g: 1, c: ROUGE, t: 10.5 }) : "") + "</svg>"; };
  // Les trois performances et les trois écarts ; q : l'écart cherché ("am", "as" ou "sm")
  const trio = (q) => { const P = { a: [180, 26, "attendu", "le cahier des charges"], s: [74, 104, "simulé", "le modèle"], m: [286, 104, "mesuré", "le système réel"] }, E = [["a", "s", "as"], ["a", "m", "am"], ["s", "m", "sm"]];
    return S(360, 132, "Trois performances : attendue, dans le cahier des charges ; simulée, avec le modèle ; mesurée, sur le système réel. Trois écarts les relient deux à deux." + (q ? " L'un des trois est marqué d'un point d'interrogation." : ""), 430)
      + E.map(([i, j, k]) => { const A = P[i], B = P[j], hi = k === q, x1 = A[0] + (B[0] - A[0]) * 0.3, y1 = A[1] + (B[1] - A[1]) * 0.3 + (i === "s" ? 0 : 6), x2 = A[0] + (B[0] - A[0]) * 0.7, y2 = A[1] + (B[1] - A[1]) * 0.7 - (i === "s" ? 0 : 6);
        return ln(+x1.toFixed(1), +y1.toFixed(1), +x2.toFixed(1), +y2.toFixed(1), { c: hi ? ROUGE : "currentColor", w: hi ? 2.6 : 1.4, d: hi ? "" : "4 3" }) + (hi ? T(+((x1 + x2) / 2 + (k === "sm" ? 0 : k === "as" ? -12 : 12)).toFixed(1), +((y1 + y2) / 2 + (k === "sm" ? -7 : 4)).toFixed(1), "écart ?", { a: k === "sm" ? "middle" : k === "as" ? "end" : "start", g: 1, c: ROUGE, t: 11 }) : ""); }).join("")
      + Object.values(P).map(([x, y, n, s]) => bo(x - 62, y - 18, 124, 36, { f: FOND, o: 1 }) + bo(x - 62, y - 18, 124, 36) + T(x, y - 3, n, { a: "middle", g: 1 }) + T(x, y + 11, s, { a: "middle", t: 9.5 })).join("") + "</svg>"; };
  // Une cible et dix mesures : k = 0 groupées au centre, 1 groupées à côté, 2 dispersées autour du centre, 3 dispersées et à côté
  const PTS = [[[2, -3], [-4, 2], [3, 3], [-2, -4], [5, 0], [0, 5], [-5, -1], [1, -1], [-1, 3], [4, -4]],
    [[30, -22], [24, -27], [33, -29], [27, -19], [36, -24], [29, -32], [23, -22], [34, -18], [31, -26], [26, -30]],
    [[-26, -8], [20, 24], [-10, 30], [28, -16], [4, -32], [-30, 14], [14, 6], [-16, -26], [32, 10], [-4, 12]],
    [[8, -40], [40, -6], [14, -8], [44, -34], [22, -44], [48, -18], [4, -22], [30, -26], [36, 4], [18, -30]]];
  const cible = (k) => S(360, 124, ["Une cible et dix mesures, toutes serrées au centre.", "Une cible et dix mesures, serrées entre elles, mais loin du centre.", "Une cible et dix mesures, éparpillées tout autour du centre.", "Une cible et dix mesures, éparpillées et loin du centre."][k] + " Le centre de la cible est la vraie valeur.", 430)
    + [54, 38, 22, 7].map((r, i) => rd(96, 62, r, { f: i % 2 ? FOND : GRIS, w: 1.1 })).join("") + PTS[k].map(([x, y]) => `<circle cx="${96 + x}" cy="${62 + y}" r="3.2" fill="${ROUGE}" stroke="currentColor" stroke-width=".7"/>`).join("")
    + T(176, 36, "centre de la cible :", { t: 10.5 }) + T(176, 50, "la vraie valeur", { g: 1, t: 10.5 }) + T(176, 76, "chaque point rouge :", { t: 10.5 }) + T(176, 90, "une mesure", { g: 1, t: 10.5, c: ROUGE }) + "</svg>";
  // Deux séries de mesures sur la même droite graduée
  const nuages = (A, B, a, b, u) => { const X = (v) => +(60 + (v - a) / (b - a) * 270).toFixed(1), rang = (L, y, c, n) => T(8, y + 4, n, { g: 1, c }) + ln(56, y, 334, y, { w: 1 }) + L.map((v) => `<circle cx="${X(v)}" cy="${y}" r="4.6" fill="${c}" fill-opacity=".75" stroke="currentColor" stroke-width=".8"/>`).join("");
    return S(360, 104, `Deux séries de cinq mesures, en ${u}. Série A : ${A.map((v) => N(v)).join(" ; ")}. Série B : ${B.map((v) => N(v)).join(" ; ")}.`, 430) + rang(A, 26, BLEU, "série A") + rang(B, 58, ORANGE, "série B")
      + [a, (a + b) / 2, b].map((v) => ln(X(v), 76, X(v), 82) + T(X(v), 96, N(v) + (v === b ? " " + u : ""), { a: "middle", t: 10 })).join("") + ln(56, 76, 334, 76, { w: 1.4 }) + "</svg>"; };
  // Une pile, une lampe, et deux appareils de mesure : le 1 dans la boucle, le 2 aux bornes de la lampe ; o.bas : une ligne dessous
  const circuit = (o = {}) => S(360, 128, "Un circuit : une pile et une lampe reliées par deux fils. L'appareil 1 est placé dans la boucle, sur le fil du haut. L'appareil 2 est branché aux deux bornes de la lampe." + (o.bas ? " " + o.bas : ""), 430)
    + `<path d="M50 30H250V94H50Z" fill="none" stroke="currentColor" stroke-width="1.8"/>` + bo(34, 46, 32, 32, { f: FOND, o: 1, r: 3 }) + ln(40, 56, 60, 56, { w: 3 }) + ln(45, 66, 55, 66, { w: 2 }) + T(38, 42, "+", { a: "middle", g: 1 }) + T(22, 66, "pile", { a: "end", t: 10 })
    + rd(250, 62, 13) + ln(241, 53, 259, 71) + ln(259, 53, 241, 71) + rd(150, 30, 13, { f: JAUNE }) + T(150, 34.5, "1", { a: "middle", g: 1, t: 13 })
    + `<path d="M250 30H310V50M310 74V94H250" fill="none" stroke="currentColor" stroke-width="1.8"/>` + rd(310, 62, 13, { f: JAUNE }) + T(310, 66.5, "2", { a: "middle", g: 1, t: 13 }) + T(228, 66, "lampe", { a: "end", t: 10 })
    + (o.bas ? T(180, 120, o.bas, { a: "middle", g: 1, c: ROUGE, t: 10.5 }) : "") + "</svg>";
  // Un multimètre : ses calibres, la valeur qu'on s'attend à lire
  const calibres = (C, att) => S(360, 104, `Un multimètre et ses calibres : ${C.join(", ")}. On s'attend à lire environ ${att}.`, 430) + bo(20, 8, 150, 88, { f: JAUNE, o: 0.7, r: 9 }) + bo(36, 18, 118, 26, { f: FOND, o: 1, r: 3 }) + T(95, 36, "≈ " + att, { a: "middle", g: 1, t: 13 })
    + rd(95, 68, 17, { f: GRIS }) + ln(95, 68, 106, 56, { w: 2.4 }) + T(210, 22, "calibres :", { t: 10.5 }) + C.map((c, i) => bo(204, 30 + i * 22, 86, 18, { f: FOND, o: 1, r: 3 }) + T(247, 43 + i * 22, c, { a: "middle", g: 1, t: 10.5 })).join("") + T(318, 56, "lequel ?", { a: "middle", g: 1, c: ROUGE, t: 10.5 }) + "</svg>";
  // Avant de mesurer : ce qu'on va mesurer, et l'ordre de grandeur à prévoir
  const prevoir = (quoi) => S(360, 72, `Avant de mesurer : ${quoi}. L'ordre de grandeur est à prévoir.`, 430) + bo(6, 6, 348, 26, { f: FOND, o: 1 }) + T(16, 23, "on va mesurer :", { t: 10.5 }) + T(108, 23, quoi, { g: 1 }) + bo(6, 40, 348, 26, { f: JAUNE, o: 0.7 }) + T(16, 57, "ordre de grandeur prévu :", { t: 10.5 }) + T(158, 58, "?", { g: 1, c: ROUGE, t: 14 }) + "</svg>";
  // Une carte mentale : le sujet au centre, des branches autour (un nom « ? » est à trouver)
  const carte = (centre, Br) => { const P = [[62, 26], [298, 26], [50, 96], [310, 96], [180, 112]];
    return S(360, 128, `Une carte mentale. Au centre : ${centre === "?" ? "un mot à trouver" : centre}. Autour, les branches : ${Br.join(", ")}.`, 430) + Br.slice(0, 5).map((b, i) => ln(180, 62, P[i][0], P[i][1] - 3, { w: 1.6, c: [BLEU, VERT, ORANGE, ROUGE, BLEU][i] })).join("")
      + Br.slice(0, 5).map((b, i) => bo(P[i][0] - 48, P[i][1] - 13, 96, 22, { f: FOND, o: 1, r: 10 }) + bo(P[i][0] - 48, P[i][1] - 13, 96, 22, { r: 10, o: 0.25 }) + T(P[i][0], P[i][1] + 2.5, b, { a: "middle", t: 10 })).join("")
      + `<ellipse cx="180" cy="62" rx="62" ry="19" fill="${JAUNE}" stroke="${centre === "?" ? ROUGE : "currentColor"}" stroke-width="${centre === "?" ? 2.2 : 1.6}"/>` + T(180, 66.5, centre, { a: "middle", g: 1, t: centre === "?" ? 15 : 11, c: centre === "?" ? ROUGE : "" }) + "</svg>"; };

  /* ------------------------------------------------------------------ 1. MESURES ET ÉCARTS ------------------------------------------------------------------ */
  // [le système, la grandeur, l'unité, la valeur attendue, des valeurs mesurées]
  const ATT = [["de la trottinette", "vitesse maximale", "km/h", 25, [23.5, 24.2, 26.1, 22.8]], ["du portail", "durée d'ouverture", "s", 15, [16.2, 14.1, 17.4, 13.5]], ["du robot", "vitesse d'avance", "m/s", 0.5, [0.46, 0.53, 0.44, 0.47]],
    ["du drone", "autonomie de vol", "min", 20, [18.4, 21.2, 17.5, 19.1]], ["de l'ascenseur", "vitesse de la cabine", "m/s", 1.6, [1.52, 1.68, 1.44, 1.56]]];
  const rond1 = (d) => { const p = Math.pow(10, Math.floor(Math.log10(d))); return Math.ceil(d / p - 1e-9) * p; };          // arrondi au-dessus, à un chiffre : 3,52 → 4 ; 0,096 → 0,1
  const bornes = (att, L) => { const d = rond1(Math.max(...L.map((m) => Math.abs(m - att))) * 1.6); return [+(att - d).toPrecision(6), +(att + d).toPrecision(6)]; };
  const dAtt = (c, mes, bas) => { const [a, b] = bornes(c[3], c[4]); return axe(a, b, [[c[3], "attendu", BLEU], [mes, "mesuré", ORANGE]], { u: c[2], bas }); };
  // [la grandeur, l'unité, la valeur simulée, la valeur mesurée]
  const SIMU = [["vitesse du robot", "m/s", 0.52, 0.48], ["durée d'ouverture du portail", "s", 14.5, 15.6], ["courant du moteur", "A", 1.25, 1.36], ["température de l'eau", "°C", 64, 61], ["hauteur du saut du robot", "cm", 12.5, 11.4]];
  // [ce qu'on mesure, l'unité, cinq mesures]
  const SERIES = [["la durée d'ouverture du portail", "s", [14.8, 15.3, 15.1, 14.6, 15.2], "durée, en s"], ["la vitesse du robot", "m/s", [0.48, 0.52, 0.5, 0.47, 0.53], "vitesse, en m/s"], ["la tension de la batterie", "V", [7.38, 7.42, 7.4, 7.36, 7.44], "tension, en V"],
    ["la masse de la pièce imprimée", "g", [12.4, 12.9, 12.6, 12.3, 12.8], "masse, en g"], ["la distance du lancer", "m", [8.6, 9.4, 9.1, 8.8, 9.6], "distance, en m"]];
  const tabMes = (s, q) => D2.tableau(["essai", "1", "2", "3", "4", "5"], [[s[3], ...s[2].map((v) => N(v))]], { w: [2.2, 1, 1, 1, 1, 1], alt: `Un tableau de cinq essais. ${s[0]}, en ${s[1]} : ${s[2].map((v) => N(v)).join(" ; ")}. ${q}` });
  const somme = (L) => L.reduce((a, b) => a + b, 0);
  // [la grandeur, la limite écrite, le sens, la limite, l'unité, deux mesures qui respectent, deux qui ne respectent pas]
  const EXIG = [["autonomie", "≥", 20, "km", [21.4, 20.6], [18.6, 19.2], 3], ["masse du robot", "≤", 1, "kg", [0.94, 0.98], [1.06, 1.12], 0.2], ["durée d'ouverture", "≤", 15, "s", [13.8, 14.6], [16.2, 15.7], 3], ["portée du capteur", "≥", 300, "mm", [320, 345], [270, 285], 60]];
  const UNC = [[152.3, 0.5, "g", "La balance"], [4.93, 0.05, "V", "Le voltmètre"], [23.6, 0.4, "°C", "Le thermomètre"], [0.48, 0.02, "m/s", "Le radar"], [1250, 25, "Ω", "L'ohmmètre"]];
  const GRAND = [["le courant dans une DEL témoin", "courant d'une DEL témoin", ["20 mA", "20 A", "2 µA", "200 A"]], ["la tension d'une pile ronde AA neuve", "tension d'une pile AA", ["1,5 V", "15 V", "150 mV", "230 V"]], ["la puissance d'une bouilloire", "puissance d'une bouilloire", ["2 kW", "20 W", "2 MW", "200 mW"]],
    ["la masse d'un téléphone portable", "masse d'un téléphone", ["200 g", "20 g", "2 kg", "20 kg"]], ["la vitesse d'un piéton", "vitesse d'un piéton", ["5 km/h", "50 km/h", "0,5 km/h", "500 km/h"]], ["le temps que met le son pour parcourir 2 m dans l'air", "durée du son sur 2 m", ["6 ms", "6 s", "6 µs", "0,6 s"]]];
  const CALIB = [["150 mA", ["20 mA", "200 mA", "10 A"], 1], ["8 V", ["2 V", "20 V", "200 V"], 1], ["1,2 A", ["20 mA", "200 mA", "10 A"], 2], ["45 mA", ["20 mA", "200 mA", "10 A"], 1], ["1,4 V", ["2 V", "20 V", "200 V"], 0], ["4,7 kΩ", ["2 kΩ", "20 kΩ", "200 kΩ"], 1]];
  const ROLE3 = { am: ["la performance mesurée sur le système réel à celle du cahier des charges", "Vérifier que le système réel respecte le cahier des charges"], as: ["la performance simulée avec le modèle à celle du cahier des charges", "Vérifier, avant de fabriquer, que la solution répondra au besoin"], sm: ["la performance simulée avec le modèle à la performance mesurée sur le système réel", "Vérifier que le modèle décrit bien le système réel"] };
  const QUALITE = ["Il est juste et fidèle", "Il est fidèle, mais pas juste", "Il est juste en moyenne, mais peu fidèle", "Il n'est ni juste ni fidèle"];
  const QUAL_EXP = ["Les mesures sont serrées (fidèle) et autour de la vraie valeur (juste).", "Les mesures sont serrées entre elles : le capteur est fidèle. Mais elles sont toutes décalées du même côté : c'est une erreur systématique, qu'un réglage (un étalonnage) peut corriger.",
    "Les mesures entourent la vraie valeur, mais elles sont éparpillées : ce sont des erreurs aléatoires. Faire la moyenne de plusieurs mesures les réduit.", "Les mesures sont éparpillées (erreurs aléatoires) et décalées (erreur systématique)."];
  const NOTION_ECART = `<div class="q-notion-t">Le mot à connaître : <b>écart relatif</b></div><p>On compare une valeur à une <b>référence</b> : écart relatif = ${FR("|valeur − référence|", "référence")} × 100, en %. Les barres | | veulent dire « sans le signe » : un écart relatif est toujours positif. On dit ensuite en mots si la valeur est au-dessus ou au-dessous.</p>`;

  SIP.definirModule({
    id: "1si-dem-mesures",
    niveaux: ["1SI"],
    sequence: SEQ,
    titre: "Mesures et écarts : attendu, mesuré, simulé",
    description: "Écart absolu et écart relatif, les trois écarts, moyenne et dispersion, incertitude, erreurs de mesure, ordre de grandeur, calibre et branchement des appareils, rendre compte.",
    competences: ["A12", "E1", "E2", "C2"],
    nbQuestions: 10,
    questions: [
      // ---------- Écart absolu, écart relatif ----------
      { fiche: "1si-dem-ecarts", gen: (r) => { const c = r.pick(ATT), mes = r.pick(c[4]), e = Math.abs(mes - c[3]);
          return { enonce: dAtt(c, mes, "écart absolu = ?") + `Cahier des charges ${c[0]} : ${c[1]} de <b>${N(c[3])} ${c[2]}</b>. On mesure <b>${N(mes)} ${c[2]}</b>. Écart absolu entre la mesure et la valeur attendue ?`, reponse: e, unite: c[2],
            aide: "L'écart absolu est la différence entre les deux valeurs, sans le signe : |mesuré − attendu|. Il garde l'unité de la grandeur.",
            explication: `Écart absolu = |mesuré − attendu| = |${N(mes)} − ${N(c[3])}| = ${N(e)} ${c[2]}. La mesure est ${mes > c[3] ? "au-dessus" : "au-dessous"} de la valeur attendue.` }; } },
      { fiche: "1si-dem-ecarts", gen: (r) => { const c = r.pick(ATT), mes = r.pick(c[4]), e = Math.abs(mes - c[3]) / c[3] * 100;
          return { enonce: dAtt(c, mes, "écart relatif = ? %") + `Cahier des charges ${c[0]} : ${c[1]} de <b>${N(c[3])} ${c[2]}</b>. On mesure <b>${N(mes)} ${c[2]}</b>. Écart relatif par rapport à la valeur attendue (en %) ?`, reponse: e, unite: "%", notion: NOTION_ECART,
            aide: `La référence est la valeur attendue : écart relatif = ${FR("|mesuré − attendu|", "attendu")} × 100.`,
            explication: `Référence = valeur attendue : écart relatif = ${FR(`|${N(mes)} − ${N(c[3])}|`, N(c[3]))} × 100 = ${FR(N(Math.abs(mes - c[3])), N(c[3]))} × 100 = ${N(e, 3)} %. La mesure est ${mes > c[3] ? "supérieure" : "inférieure"} de ${N(e, 3)} % à la valeur attendue.` }; } },
      { fiche: "1si-dem-ecarts", gen: (r) => { const c = r.pick(SIMU), e = Math.abs(c[3] - c[2]) / c[2] * 100;
          return { enonce: barres([["simulé (modèle)", `${N(c[2])} ${c[1]}`, c[2], BLEU], ["mesuré (réel)", `${N(c[3])} ${c[1]}`, c[3], ORANGE]], { bas: "écart relatif = ? %" }) + `${c[0][0].toUpperCase() + c[0].slice(1)} : la simulation du modèle donne <b>${N(c[2])} ${c[1]}</b>, la mesure sur le système réel donne <b>${N(c[3])} ${c[1]}</b>. Écart relatif entre la mesure et la simulation, par rapport à la simulation (en %) ?`, reponse: e, unite: "%", tolerance: 3,
            aide: `La référence est la valeur simulée : écart relatif = ${FR("|mesuré − simulé|", "simulé")} × 100.`,
            explication: `Référence = valeur simulée : écart relatif = ${FR(`|${N(c[3])} − ${N(c[2])}|`, N(c[2]))} × 100 = ${FR(N(Math.abs(c[3] - c[2])), N(c[2]))} × 100 = ${N(e, 3)} %.` }; } },
      { fiche: "1si-dem-ecarts", gen: (r) => { const k = r.pick(["am", "as", "sm"]);
          return { type: "qcm", enonce: trio(k) + `On compare ${ROLE3[k][0]}. À quoi sert cet écart ?`, choix: [ROLE3[k][1]].concat(["am", "as", "sm"].filter((x) => x !== k).map((x) => ROLE3[x][1])).concat(["Calculer le prix de vente du système"]), bonne: 0,
            explication: `Trois écarts, trois usages : attendu–mesuré, le système réel respecte-t-il le cahier des charges ? Attendu–simulé, la solution conçue répondra-t-elle au besoin ? Simulé–mesuré, le modèle est-il fidèle au réel ?` }; } },
      { fiche: "1si-dem-ecarts", gen: (r) => { const c = r.pick(EXIG), ok = r.pick([true, false]), mes = r.pick(ok ? c[4] : c[5]), inf = c[1] === "≤", [a, b] = [+(c[2] - c[6]).toPrecision(6), +(c[2] + c[6]).toPrecision(6)];
          const bon = ok ? `Respectée : ${N(mes)} ${c[3]} ${inf ? "≤" : "≥"} ${N(c[2])} ${c[3]}` : `Non respectée : ${N(mes)} ${c[3]} ${inf ? "&gt;" : "&lt;"} ${N(c[2])} ${c[3]}`;
          return { type: "qcm", enonce: axe(a, b, [[c[2], `exigence : ${c[1]}`, ROUGE, `${N(c[2])} ${c[3]}`], [mes, "mesuré", ORANGE]], { u: c[3], bas: "exigence respectée ?" }) + `Exigence du cahier des charges : ${c[0]} <b>${c[1]} ${N(c[2])} ${c[3]}</b>. On mesure <b>${N(mes)} ${c[3]}</b>. Conclusion ?`,
            choix: [bon, ok ? `Non respectée : ${N(mes)} ${c[3]} est différent de ${N(c[2])} ${c[3]}` : `Respectée : l'écart est petit, on l'arrondit`, "On ne peut pas conclure sans faire une simulation", "On ne peut pas conclure sans connaître le prix"], bonne: 0,
            explication: `On compare la mesure au niveau de l'exigence, dans le bon sens : ${inf ? "la mesure doit être au plus égale à la limite" : "la mesure doit être au moins égale à la limite"}. ${N(mes)} ${c[3]} ${ok ? (inf ? "≤" : "≥") : (inf ? "&gt;" : "&lt;")} ${N(c[2])} ${c[3]} : l'exigence ${ok ? "est respectée" : "n'est pas respectée"}.` }; } },
      // ---------- Moyenne, dispersion, incertitude, erreurs ----------
      { fiche: "1si-dem-mesure", gen: (r) => { const s = r.pick(SERIES), m = somme(s[2]) / 5;
          return { enonce: tabMes(s, "La moyenne est à trouver.") + `On mesure cinq fois ${s[0]}. Valeur moyenne ?`, reponse: m, unite: s[1], tolerance: 1,
            aide: "Moyenne = la somme des cinq mesures, divisée par 5.", explication: `Moyenne = ${FR(s[2].map((v) => N(v)).join(" + "), "5")} = ${FR(N(somme(s[2]), 5), "5")} = ${N(m, 5)} ${s[1]}.` }; } },
      { fiche: "1si-dem-mesure", gen: (r) => { const s = r.pick(SERIES), a = Math.min(...s[2]), b = Math.max(...s[2]);
          return { enonce: tabMes(s, "L'étendue est à trouver.") + `On mesure cinq fois ${s[0]}. Étendue de la série (la plus grande mesure moins la plus petite) ?`, reponse: b - a, unite: s[1],
            aide: "Repère la plus grande et la plus petite des cinq mesures, puis fais la différence.", explication: `Étendue = plus grande − plus petite = ${N(b)} − ${N(a)} = ${N(b - a)} ${s[1]}. Elle dit de combien les mesures s'éparpillent : c'est une façon simple de chiffrer la dispersion.` }; } },
      { fiche: "1si-dem-mesure", gen: (r) => { const petit = r.pick([true, false]), disp = r.pick([4, 5, 6]), ec = petit ? disp - r.pick([1.5, 2, 2.5]) : disp + r.pick([3, 4, 6]);
          return { type: "qcm", enonce: barres([["écart modèle – mesures", `${N(ec)} %`, ec, ORANGE], ["dispersion des essais", `${N(disp)} %`, disp, BLEU]], { bas: "que conclure ?" }) + `L'écart entre le modèle et la moyenne des mesures vaut <b>${N(ec)} %</b>. D'un essai à l'autre, les mesures se dispersent de <b>${N(disp)} %</b>. Que conclure ?`,
            choix: petit ? ["Les essais ne mettent pas le modèle en défaut", "Le modèle est faux, il faut le refaire", "L'écart est réel, il faut l'expliquer", "Les mesures sont fausses, il faut les jeter"] : ["L'écart est réel, il faut l'expliquer", "Les essais ne mettent pas le modèle en défaut", "L'écart vient forcément du hasard", "Les mesures sont fausses, il faut les jeter"], bonne: 0,
            explication: petit ? `${N(ec)} % &lt; ${N(disp)} % : l'écart est plus petit que la dispersion des essais. Il peut venir du hasard des mesures : on ne peut pas dire que le modèle se trompe.` : `${N(ec)} % &gt; ${N(disp)} % : l'écart dépasse la dispersion des essais. Le hasard ne suffit pas à l'expliquer : le modèle oublie quelque chose (un frottement, une perte…), à chercher.` }; } },
      { fiche: "1si-dem-mesure", gen: (r) => { const k = r.int(0, 3);
          return { type: "qcm", enonce: cible(k) + `Un capteur mesure dix fois la même grandeur. Sur la cible, le centre est la vraie valeur et chaque point est une mesure. Que dire de ce capteur ?`, choix: [QUALITE[k]].concat(QUALITE.filter((x, i) => i !== k)), bonne: 0,
            explication: `${QUAL_EXP[k]} Juste : les mesures sont centrées sur la vraie valeur. Fidèle : les mesures sont serrées entre elles.` }; } },
      { fiche: "1si-dem-mesure", gen: (r) => { const c = r.pick(UNC), lo = +(c[0] - c[1]).toPrecision(6), hi = +(c[0] + c[1]).toPrecision(6), d = c[1] * 3, I = (x, y) => `${N(x, 6)} ${c[2]} et ${N(y, 6)} ${c[2]}`;
          return { type: "qcm", enonce: axe(+(c[0] - d).toPrecision(6), +(c[0] + d).toPrecision(6), [[c[0], "affiché", BLEU]], { u: c[2], bande: [lo, hi], bas: `± ${N(c[1])} ${c[2]} : entre quelles valeurs ?`, alt: `Une droite graduée. La valeur affichée, ${N(c[0])} ${c[2]}, est au milieu d'une zone coloriée de ${N(c[1])} ${c[2]} de chaque côté.` }) + `${c[3]} affiche <b>${N(c[0], 6)} ${c[2]}</b>, avec une incertitude de <b>±&nbsp;${N(c[1])}&nbsp;${c[2]}</b>. La vraie valeur est très probablement comprise entre…`,
            choix: [I(lo, hi), I(c[0], hi), I(lo, c[0]), I(+(c[0] - 2 * c[1]).toPrecision(6), +(c[0] + 2 * c[1]).toPrecision(6))], bonne: 0,
            explication: `« ± ${N(c[1])} » veut dire : ${N(c[1])} ${c[2]} en moins, ou ${N(c[1])} ${c[2]} en plus. ${N(c[0], 6)} − ${N(c[1])} = ${N(lo, 6)} et ${N(c[0], 6)} + ${N(c[1])} = ${N(hi, 6)} ${c[2]}.` }; } },
      { fiche: "1si-dem-mesure", gen: (r) => { const dedans = r.pick([true, false]), ref = 5, u = 0.05, mes = dedans ? r.pick([4.97, 5.03, 4.96]) : r.pick([4.91, 5.08, 4.88]), lo = +(mes - u).toFixed(2), hi = +(mes + u).toFixed(2);
          return { type: "qcm", enonce: axe(4.8, 5.2, [[ref, "annoncé", ROUGE, "5,00 V"], [mes, "mesuré", ORANGE]], { u: "V", bande: [lo, hi], bas: "la mesure est-elle compatible ?" }) + `La notice annonce une sortie de <b>5,00 V</b>. On mesure <b>${N(mes)} V</b>, avec une incertitude de <b>±&nbsp;${N(u)}&nbsp;V</b>. La mesure est-elle compatible avec la notice ?`,
            choix: dedans ? [`Oui : 5,00 V est entre ${N(lo)} V et ${N(hi)} V`, `Non : ${N(mes)} V n'est pas égal à 5,00 V`, "Non : une mesure a toujours raison", "On ne peut pas le savoir sans la moyenne"] : [`Non : 5,00 V n'est pas entre ${N(lo)} V et ${N(hi)} V`, `Oui : ${N(mes)} V est proche de 5,00 V`, "Oui : une notice a toujours raison", "On ne peut pas le savoir sans la moyenne"], bonne: 0,
            explication: `L'intervalle de la mesure va de ${N(mes)} − ${N(u)} = ${N(lo)} V à ${N(mes)} + ${N(u)} = ${N(hi)} V. La valeur annoncée, 5,00 V, ${dedans ? "est dans cet intervalle : la mesure est compatible avec la notice" : "est en dehors de cet intervalle : l'écart ne s'explique pas par l'incertitude"}.` }; } },
      { fiche: "1si-dem-mesure", gen: (r) => { const A = [9.8, 9.9, 10, 10.1, 10.2], B = [9.2, 9.6, 10, 10.4, 10.8], inv = r.pick([true, false]);
          return { type: "qcm", enonce: nuages(inv ? B : A, inv ? A : B, 9, 11, "V") + `Deux capteurs mesurent cinq fois la même tension. Les deux séries ont la même moyenne, 10 V. Laquelle a le plus grand écart-type ?`,
            choix: [inv ? "La série A : ses mesures sont plus éparpillées" : "La série B : ses mesures sont plus éparpillées", inv ? "La série B : ses mesures sont plus serrées" : "La série A : ses mesures sont plus serrées", "Aucune : même moyenne, donc même écart-type", "On ne peut pas comparer deux séries de mesures"], bonne: 0,
            explication: `L'écart-type dit de combien, en moyenne, les mesures s'écartent de leur moyenne. Des mesures serrées donnent un petit écart-type, des mesures éparpillées un grand. La moyenne seule ne dit rien de la dispersion.` }; } },
      // ---------- Avant et pendant l'essai : ordre de grandeur, calibre, branchement, sécurité ----------
      { fiche: "1si-dem-essai", gen: (r) => { const c = r.pick(GRAND);
          return { type: "qcm", enonce: prevoir(c[1]) + `Avant de mesurer, on prévoit l'ordre de grandeur du résultat. Pour ${c[0]}, on s'attend à environ…`, choix: c[2].slice(), bonne: 0,
            explication: `Environ ${c[2][0]}. Prévoir l'ordre de grandeur sert à choisir l'appareil et son calibre, et à repérer tout de suite un résultat absurde (une erreur de branchement, d'unité ou de virgule).` }; } },
      { fiche: "1si-dem-essai", gen: (r) => { const c = r.pick(CALIB);
          return { type: "qcm", enonce: calibres(c[1], c[0]) + `On s'attend à mesurer environ <b>${c[0]}</b>. Le multimètre propose les calibres ${c[1].join(", ")}. Lequel choisir pour la mesure la plus précise ?`, choix: [c[1][c[2]]].concat(c[1].filter((x, i) => i !== c[2])).concat(["N'importe lequel : le résultat sera le même"]), bonne: 0,
            explication: `On prend le plus petit calibre qui reste au-dessus de la valeur attendue : ${c[1][c[2]]}. Un calibre trop petit sature (l'appareil affiche un dépassement, ou son fusible fond) ; un calibre trop grand donne moins de chiffres, donc une mesure moins précise.` }; } },
      { fiche: "1si-dem-essai", gen: (r) => { const amp = r.pick([true, false]);
          return { type: "qcm", enonce: circuit({ bas: amp ? "lequel est l'ampèremètre ?" : "lequel est le voltmètre ?" }) + `Deux appareils sont branchés sur ce circuit. Lequel est ${amp ? "l'<b>ampèremètre</b> (il mesure le courant)" : "le <b>voltmètre</b> (il mesure la tension de la lampe)"} ?`,
            choix: amp ? ["L'appareil 1 : il est en série, dans la boucle", "L'appareil 2 : il est aux bornes de la lampe", "Les deux : seul le réglage change", "Aucun : il faut une pince autour du fil"] : ["L'appareil 2 : il est aux bornes de la lampe", "L'appareil 1 : il est en série, dans la boucle", "Les deux : seul le réglage change", "Aucun : il faut couper le fil de la lampe"], bonne: 0,
            explication: `Un ampèremètre se branche en série : le courant qu'il mesure doit le traverser (appareil 1). Un voltmètre se branche en dérivation, aux deux bornes du composant dont on veut la tension (appareil 2).` }; } },
      { type: "qcm", fiche: "1si-dem-essai", enonce: circuit({ bas: "on veut déplacer l'appareil 1 : que faire d'abord ?" }) + "On veut déplacer l'appareil 1 pour mesurer le courant ailleurs dans le montage. Que fait-on d'abord ?", choix: ["On coupe l'alimentation du montage", "On augmente la tension pour mieux voir", "On débranche seulement le fil de la lampe", "On laisse tout branché pour gagner du temps"], bonne: 0,
        explication: "On ne modifie jamais un câblage sous tension : on coupe l'alimentation, on recâble, on fait vérifier, puis on remet sous tension. C'est la première règle pour conduire un essai en sécurité." },
      // ---------- Rendre compte ----------
      { type: "qcm", fiche: "1si-dem-essai", enonce: D2.graphe({ P: [[1, 2], [2, 4.1], [3, 6], [4, 5.1], [5, 10]], xmin: 0, xmax: 5, ymin: 0, ymax: 10, xt: [1, 2, 3, 4, 5], yt: [0, 2, 4, 6, 8, 10], xl: "le courant, en A", yl: "la tension, en V", vert: 1, alt: "Un graphique : la tension, en volts, en fonction du courant, en ampères. Cinq points : 1 A, 2 V ; 2 A, 4,1 V ; 3 A, 6 V ; 4 A, 5,1 V ; 5 A, 10 V." })
          + "On a relevé la tension aux bornes d'une résistance pour cinq courants. Un des cinq points semble faux. Lequel ?", choix: ["Le point à 4 A", "Le point à 1 A", "Le point à 3 A", "Le point à 5 A"], bonne: 0,
        explication: "Pour une résistance, la tension est proportionnelle au courant : les points doivent s'aligner sur une droite qui passe par zéro (ici, environ 2 V par ampère). À 4 A, on attend environ 8 V, pas 5,1 V : ce point est à refaire. Le graphique montre tout de suite ce qu'un tableau cache." },
      { fiche: "1si-dem-essai", gen: (r) => { const c = r.pick([["graphique", "montrer comment la tension varie quand le courant augmente"], ["carte", "résumer un compte rendu autour d'un mot central, avec ses idées en branches"], ["schema", "montrer comment les blocs du système sont reliés entre eux"], ["croquis", "montrer vite, à la main, la forme d'une pièce à fabriquer"]]), ordre = r.melange(["carte", "croquis", "schema", "graphique"]);
          return { type: "qcm", enonce: D2.outils(ordre) + `Pour rendre compte d'un travail, on choisit l'outil qui convient. Lequel prendre pour ${c[1]} ?`, choix: ["ABCD"[ordre.indexOf(c[0])]].concat(["A", "B", "C", "D"].filter((x) => x !== "ABCD"[ordre.indexOf(c[0])])).map((x) => "L'outil " + x), bonne: 0,
            explication: `C'est ${D2.NOM_OUT[c[0]]} : l'outil ${"ABCD"[ordre.indexOf(c[0])]}. Un graphique montre une évolution, un schéma des liens, un croquis une forme, une carte mentale des idées rangées autour d'un sujet.` }; } }
    ],
    fiches: [
      { id: "1si-dem-ecarts", titre: "Écart absolu, écart relatif, les trois écarts",
        recto: "Comment chiffre-t-on un écart, et quels sont les trois écarts d'une étude ?",
        verso: `${trio("")}<div class="formule">écart absolu = |valeur − référence|</div><div class="formule">écart relatif = ${FR("|valeur − référence|", "référence")} × 100</div><ul><li><b>Attendu – mesuré</b> : le système réel respecte-t-il le cahier des charges ?</li><li><b>Attendu – simulé</b> : la solution conçue répondra-t-elle au besoin ?</li><li><b>Simulé – mesuré</b> : le modèle est-il fidèle au réel ?</li></ul><p class="astuce">Un écart relatif est toujours positif. On dit en mots si la valeur est au-dessus ou au-dessous de la référence, et on nomme la référence.</p>`,
        quiz: [{ enonce: "Attendu 20 km, mesuré 18 km : écart relatif ?", choix: ["10 %", "2 %", "11,1 %"], bonne: 0 },
               { enonce: "L'écart simulé – mesuré sert à…", choix: ["valider le modèle", "fixer le prix", "choisir la couleur"], bonne: 0 },
               { enonce: "Un écart relatif se donne…", choix: ["toujours positif, en %", "avec son signe, en %", "sans unité ni signe"], bonne: 0 }] },
      { id: "1si-dem-mesure", titre: "Moyenne, dispersion, incertitude, erreurs",
        recto: "Que fait-on de plusieurs mesures de la même grandeur ?",
        verso: `${cible(1)}<ul><li><b>Moyenne</b> : la somme des mesures, divisée par leur nombre.</li><li><b>Dispersion</b> : de combien les mesures s'éparpillent. L'étendue (plus grande − plus petite) et l'écart-type la chiffrent.</li><li><b>Incertitude</b> : « 4,93 V ± 0,05 V » veut dire entre 4,88 V et 4,98 V.</li><li><b>Erreur systématique</b> : toutes les mesures décalées du même côté (capteur fidèle, mais pas juste). <b>Erreurs aléatoires</b> : mesures éparpillées.</li></ul><p class="astuce">Un écart entre modèle et mesures plus petit que la dispersion des essais ne met pas le modèle en défaut.</p>`,
        quiz: [{ enonce: "Mesures 4,8 ; 5,0 ; 5,2 : la moyenne vaut…", choix: ["5,0", "5,2", "15"], bonne: 0 },
               { enonce: "Des mesures serrées mais toutes décalées :", choix: ["erreur systématique", "erreurs aléatoires", "aucune erreur"], bonne: 0 },
               { enonce: "12,0 g ± 0,2 g : la masse est entre…", choix: ["11,8 g et 12,2 g", "12,0 g et 12,2 g", "11,6 g et 12,4 g"], bonne: 0 }] },
      { id: "1si-dem-essai", titre: "Préparer un essai et en rendre compte",
        recto: "Que fait-on avant, pendant et après une mesure ?",
        verso: `${circuit()}<ul><li><b>Avant</b> : prévoir l'ordre de grandeur, choisir l'appareil et le plus petit calibre qui reste au-dessus de la valeur attendue.</li><li><b>Brancher</b> : l'ampèremètre en série (1), le voltmètre en dérivation, aux bornes du composant (2). On câble <b>hors tension</b>.</li><li><b>Après</b> : un tableau avec les unités, un graphique pour voir une évolution et repérer un point faux, une phrase de conclusion.</li></ul><p class="astuce">Un résultat très loin de l'ordre de grandeur prévu : on cherche d'abord une erreur de branchement, d'unité ou de virgule.</p>`,
        quiz: [{ enonce: "Un ampèremètre se branche…", choix: ["en série", "en dérivation", "aux bornes de la pile"], bonne: 0 },
               { enonce: "On attend 150 mA : calibre à choisir ?", choix: ["200 mA", "20 mA", "10 A"], bonne: 0 },
               { enonce: "Pour voir une évolution, on trace…", choix: ["un graphique", "un croquis", "une carte mentale"], bonne: 0 }] }
    ]
  });

  /* ------------------------------------------------------------------ 2. INNOVER ------------------------------------------------------------------ */
  const RUPT = { lumiere: true, telephone: true, courrier: true, batterie: false, velo: false };
  const POURQ = { lumiere: "On ne fait plus de lumière en brûlant de la cire, mais avec de l'électricité : le principe change.", telephone: "Sans fil, le téléphone suit la personne : la façon de téléphoner change.", courrier: "Le message ne voyage plus sur du papier : il arrive en quelques secondes.",
    batterie: "C'est le même téléphone, avec une batterie qui dure plus longtemps : on améliore ce qui existe.", velo: "C'est le même vélo, en plus léger : on améliore ce qui existe." };
  // [phrase, "besoin", "fonction", "contrainte" ou "solution"]
  const PHRASES = [["« Se déplacer en ville sans effort »", "besoin"], ["« Une trottinette électrique pliable »", "solution"], ["« Coûter moins de 30 000 F »", "contrainte"], ["« Éclairer la route devant le vélo »", "fonction"], ["« Pouvoir lire dans le noir »", "besoin"],
    ["« Une lampe frontale à DEL »", "solution"], ["« Peser moins de 1 kg »", "contrainte"], ["« Prévenir quand la rivière monte »", "fonction"]];
  const SORTE = { besoin: "Un besoin", fonction: "Une fonction", contrainte: "Une contrainte", solution: "Une solution" };
  const SORTE_EXP = { besoin: "Un besoin dit ce qui manque à quelqu'un, sans dire comment y répondre.", fonction: "Une fonction dit ce que l'objet doit faire, avec un verbe d'action.", contrainte: "Une contrainte est une limite à respecter : un prix, une masse, une taille, une règle.", solution: "Une solution est un objet précis : une façon parmi d'autres de répondre au besoin." };
  const DEMARCHE = [["le besoin", "ce qui manque,", "et pour qui"], ["état de l'art", "ce qui existe", "déjà"], ["les idées", "beaucoup,", "sans juger"], ["le choix", "des critères,", "et un prototype"]];
  // [critère, poids], notes des solutions A, B, C sur 5
  const MATR = [{ C: [["coût", 3], ["masse", 2], ["solidité", 1]], n: [[5, 3, 4], [3, 5, 2], [4, 2, 5]] }, { C: [["autonomie", 2], ["prix", 3], ["esthétique", 1]], n: [[5, 2, 3], [3, 5, 4], [2, 4, 5]] }, { C: [["facile à fabriquer", 2], ["solidité", 2], ["masse", 1]], n: [[3, 4, 5], [5, 2, 3], [4, 5, 2]] }];
  const totalM = (m, j) => m.C.reduce((s, c, i) => s + c[1] * m.n[j][i], 0);
  const tabM = (m, q, tot) => D2.tableau(["critère", "poids", "solution A", "solution B", "solution C"], m.C.map((c, i) => [c[0], "× " + c[1], m.n[0][i] + "", m.n[1][i] + "", m.n[2][i] + ""]).concat([["total", "", ...[0, 1, 2].map((j) => (j === q ? "?" : tot ? totalM(m, j) + "" : "…"))]]), { w: [1.7, 0.8, 1, 1, 1], gauche: 1,
    alt: `Un tableau de choix. Critères et poids : ${m.C.map((c) => c[0] + ", poids " + c[1]).join(" ; ")}. Notes sur 5 : solution A, ${m.n[0].join(", ")} ; solution B, ${m.n[1].join(", ")} ; solution C, ${m.n[2].join(", ")}.` + (tot ? ` Totaux : ${[0, 1, 2].map((j) => "ABC"[j] + ", " + totalM(m, j)).join(" ; ")}.` : "") });
  const BIO = [["la fermeture auto-agrippante (le scratch)", "les crochets des fruits de la bardane, qui s'accrochent aux poils", ["les crochets", "de la bardane"], ["le scratch"]], ["le nez du train à grande vitesse japonais", "le bec du martin-pêcheur, qui entre dans l'eau sans éclabousser", ["le bec du", "martin-pêcheur"], ["le nez", "du train"]],
    ["les combinaisons de natation rapides", "la peau du requin, qui glisse dans l'eau", ["la peau", "du requin"], ["la combinaison", "de natation"]]];
  const AMELIO = [["La nouvelle version du robot", "pèse", "kg", 2.4, 1.8], ["Le nouveau moteur", "consomme", "W", 60, 48], ["La nouvelle trottinette", "se recharge en", "h", 5, 4], ["La nouvelle pièce", "s'imprime en", "min", 80, 60], ["Le nouveau boîtier", "coûte", "F", 2500, 2000]];

  SIP.definirModule({
    id: "1si-dem-innovation",
    niveaux: ["1SI"],
    sequence: SEQ,
    titre: "Innover : améliorer, rompre, imaginer",
    description: "Amélioration ou innovation de rupture, besoin et solution, recherche d'idées (remue-méninges, carte mentale, nature), choisir avec des critères, solution originale, appropriée et esthétique.",
    competences: ["I1", "I3"],
    nbQuestions: 10,
    questions: [
      // ---------- Améliorer l'existant, rompre avec l'existant ----------
      { fiche: "1si-inn-rupture", gen: (r) => { const k = r.pick(Object.keys(RUPT)), p = D2.PAIRES[k];
          return { type: "qcm", enonce: D2.avantApres(k) + `On passe de « ${p[2]} » à « ${p[3]} ». De quel type d'innovation s'agit-il ?`, choix: RUPT[k] ? ["Une innovation de rupture", "Une amélioration de l'existant", "Une simple réparation", "Un retour en arrière"] : ["Une amélioration de l'existant", "Une innovation de rupture", "Une simple réparation", "Une découverte scientifique"], bonne: 0,
            explication: `${POURQ[k]} Une <b>amélioration</b> garde le même principe et le rend meilleur ; une <b>rupture</b> répond au besoin d'une façon nouvelle.` }; } },
      { type: "qcm", fiche: "1si-inn-rupture", enonce: D2.avantApres("courrier", { mot: "rupture" }) + "Qu'est-ce qui fait d'une innovation une innovation « de rupture » ?", choix: ["Elle répond au besoin d'une façon nouvelle", "Elle coûte plus cher que l'ancien produit", "Elle garde le principe et le rend meilleur", "Elle est fabriquée dans un autre pays"], bonne: 0,
        explication: "Rompre avec l'existant, c'est changer de principe : le courriel ne transporte plus de papier. Garder le principe et le rendre meilleur (plus léger, plus rapide, moins cher), c'est améliorer l'existant." },
      { fiche: "1si-inn-rupture", gen: (r) => { const c = r.pick(AMELIO), g = (c[3] - c[4]) / c[3] * 100;
          return { enonce: barres([["avant", `${N(c[3])} ${c[2]}`, c[3], GRIS], ["après", `${N(c[4])} ${c[2]}`, c[4], VERT]], { bas: "gain = ? %" }) + `${c[0]} ${c[1]} <b>${N(c[4])} ${c[2]}</b> au lieu de <b>${N(c[3])} ${c[2]}</b>. De combien de % a-t-on amélioré l'existant (gain par rapport à l'ancienne valeur) ?`, reponse: g, unite: "%",
            aide: `La référence est l'ancienne valeur : gain = ${FR("|après − avant|", "avant")} × 100.`, explication: `Gain = ${FR(`|${N(c[4])} − ${N(c[3])}|`, N(c[3]))} × 100 = ${FR(N(c[3] - c[4]), N(c[3]))} × 100 = ${N(g, 3)} %. Chiffrer le gain permet de dire si l'amélioration vaut son coût.` }; } },
      { fiche: "1si-inn-rupture", gen: (r) => { const c = r.pick(PHRASES);
          return { type: "qcm", enonce: D2.etapes([["le besoin", "ce qui manque"], ["la fonction", "ce que l'objet", "doit faire"], ["la contrainte", "une limite", "à respecter"], ["la solution", "un objet précis"]], { sans: 1, bas: `${c[0]} : dans quelle case ?` }) + `${c[0]} : de quoi s'agit-il ?`, choix: [SORTE[c[1]]].concat(Object.keys(SORTE).filter((x) => x !== c[1]).map((x) => SORTE[x])), bonne: 0,
            explication: `${SORTE_EXP[c[1]]} Avant d'imaginer une solution, on écrit le besoin, les fonctions et les contraintes : sinon, on invente un objet qui ne sert pas.` }; } },
      // ---------- Imaginer : chercher des idées ----------
      { fiche: "1si-inn-idees", gen: (r) => { const q = r.int(0, 3), noms = ["Le besoin", "L'état de l'art", "La recherche d'idées", "Le choix"];
          return { type: "qcm", enonce: D2.etapes(DEMARCHE, { q, t: 9.5, titre: "Imaginer une solution : les étapes" }) + "Dans la démarche pour imaginer une solution, quelle étape manque ?", choix: [noms[q]].concat(autres(r, noms, noms[q])), bonne: 0,
            explication: "On part du besoin, on regarde ce qui existe déjà (l'état de l'art), on cherche beaucoup d'idées sans les juger, on choisit avec des critères, puis on fabrique un prototype et on l'essaie." }; } },
      { type: "qcm", fiche: "1si-inn-idees", enonce: D2.idees(["un bras qui plie", "une roue en plus", "un aimant", "le faire flotter", "copier la fourmi", "une ventouse"], { titre: "Remue-méninges : porter la charge" }) + "Pendant un remue-méninges (brainstorming), quelle règle suit-on ?", choix: ["On note toutes les idées, sans les juger", "On garde seulement l'idée du chef d'équipe", "On écarte tout de suite les idées bizarres", "On s'arrête dès la première bonne idée"], bonne: 0,
        explication: "Pendant la recherche, on veut beaucoup d'idées : on les note toutes, on rebondit sur celles des autres, on ne critique pas. Le tri vient après, avec des critères." },
      { fiche: "1si-inn-idees", gen: (r) => { const s = r.pick([["Aider une personne âgée à ouvrir un bocal", ["serrer", "tourner", "tenir", "matériaux", "prix"]], ["Arroser les plantes pendant les vacances", ["mesurer", "stocker l'eau", "énergie", "prévenir", "prix"]], ["Ranger les vélos au lycée", ["place", "sécurité", "abri", "accès", "coût"]]]);
          return { type: "qcm", enonce: carte("?", s[1]) + `Une équipe range ses idées dans une carte mentale (carte heuristique), pour le problème « ${s[0]} ». Que place-t-on au centre de la carte ?`, choix: ["Le problème à résoudre", "Le nom du chef de l'équipe", "Le prix de la solution retenue", "La date de fin du projet"], bonne: 0,
            explication: `Au centre, le sujet : ici « ${s[0]} ». Chaque branche est une piste, qui se divise à son tour. La carte montre d'un coup d'œil toutes les idées et leurs liens.` }; } },
      { fiche: "1si-inn-idees", gen: (r) => { const c = r.pick(BIO);
          return { type: "qcm", enonce: D2.etapes([["dans la nature", ...c[2]], ["l'idée", "on copie", "le principe"], ["l'objet", ...c[3]]], { h: 58 }) + `Pour inventer ${c[0]}, on a copié ${c[1]}. Comment s'appelle cette façon de trouver des idées ?`, choix: ["Le biomimétisme : s'inspirer de la nature", "Le remue-méninges : noter toutes les idées", "L'état de l'art : lister ce qui existe", "La carte mentale : ranger les idées"], bonne: 0,
            explication: "S'inspirer du vivant s'appelle le biomimétisme. C'est une méthode de créativité parmi d'autres : la nature a déjà essayé beaucoup de solutions." }; } },
      { type: "qcm", fiche: "1si-inn-idees", enonce: D2.etapes(DEMARCHE, { q: 1, t: 9.5, titre: "Imaginer une solution : les étapes" }) + "Avant de chercher des idées, on regarde les solutions qui existent déjà, leurs points forts et leurs défauts. Comment s'appelle cette étape ?", choix: ["L'état de l'art", "Le remue-méninges", "Le prototype", "Le cahier des charges"], bonne: 0,
        explication: "Faire l'état de l'art (on dit aussi une veille), c'est chercher ce qui existe : produits vendus, brevets, articles. On évite de réinventer, et on voit ce qu'il reste à améliorer." },
      // ---------- Choisir : des critères, une solution originale, appropriée et esthétique ----------
      { fiche: "1si-inn-choisir", gen: (r) => { const m = r.pick(MATR), q = r.int(0, 2), tot = totalM(m, q);
          return { enonce: tabM(m, q, false) + `Trois solutions sont notées sur 5 pour chaque critère, et chaque critère a un poids. Total de la <b>solution ${"ABC"[q]}</b> (chaque note multipliée par le poids du critère, puis la somme) ?`, reponse: tot, unite: "points", absolu: 0.5,
            aide: "Pour chaque ligne : note × poids. Puis additionne les trois résultats.", explication: `Total = ${m.C.map((c, i) => `${m.n[q][i]} × ${c[1]}`).join(" + ")} = ${m.C.map((c, i) => m.n[q][i] * c[1]).join(" + ")} = ${tot} points.` }; } },
      { fiche: "1si-inn-choisir", gen: (r) => { const m = r.pick(MATR), T3 = [0, 1, 2].map((j) => totalM(m, j)), g = T3.indexOf(Math.max(...T3));
          return { type: "qcm", enonce: tabM(m, -1, true) + "Le tableau donne le total de chaque solution, notes multipliées par les poids. Quelle solution retient-on ?", choix: [`La solution ${"ABC"[g]}`].concat([0, 1, 2].filter((j) => j !== g).map((j) => `La solution ${"ABC"[j]}`)).concat(["Aucune : il faut tirer au sort"]), bonne: 0,
            explication: `Totaux : ${[0, 1, 2].map((j) => "ABC"[j] + " = " + T3[j]).join(" ; ")}. La solution ${"ABC"[g]} a le plus grand total : c'est celle qui répond le mieux aux critères, compte tenu de leur importance. On écrit ce choix et sa raison.` }; } },
      { fiche: "1si-inn-choisir", gen: (r) => { const c = r.pick([["originale", "Elle n'est pas une copie de ce qui existe", 0], ["appropriée", "Elle répond au besoin et respecte les contraintes", 1], ["esthétique", "Elle est agréable à regarder et à utiliser", 2]]), L = ["Elle n'est pas une copie de ce qui existe", "Elle répond au besoin et respecte les contraintes", "Elle est agréable à regarder et à utiliser", "Elle est la plus chère de toutes les solutions"];
          return { type: "qcm", enonce: D2.etapes([["originale", "?"], ["appropriée", "?"], ["esthétique", "?"]].map((x, i) => (i === c[2] ? [x[0], "que veut dire", "ce mot ?"] : [x[0]])), { sans: 1, hi: c[2], titre: "Une bonne solution est…" }) + `On demande une solution « originale, appropriée et esthétique ». Que veut dire « <b>${c[0]}</b> » ?`, choix: [c[1]].concat(L.filter((x) => x !== c[1])), bonne: 0,
            explication: "Originale : nouvelle, pas copiée. Appropriée : elle répond au besoin et respecte les contraintes du cahier des charges. Esthétique : sa forme, ses couleurs et sa prise en main donnent envie de l'utiliser." }; } },
      { type: "qcm", fiche: "1si-inn-choisir", enonce: D2.stades({ q: 1 }) + "Une fois la solution choisie, on fabrique un premier objet qui fonctionne, pour faire les essais. Comment l'appelle-t-on ?", choix: ["Le prototype", "La maquette", "Le produit", "Le cahier des charges"], bonne: 0,
        explication: "La maquette montre la forme, sans forcément fonctionner. Le prototype est le premier objet qui fonctionne : on le teste, on mesure les écarts avec le cahier des charges, on corrige. Le produit est la version finale." }
    ],
    fiches: [
      { id: "1si-inn-rupture", titre: "Améliorer l'existant ou rompre avec l'existant",
        recto: "Quelle différence entre une amélioration et une innovation de rupture ?",
        verso: `${D2.avantApres("lumiere", { mot: "rupture" })}<ul><li><b>Amélioration</b> : même principe, en mieux (plus léger, plus rapide, moins cher). On chiffre le gain : ${FR("|après − avant|", "avant")} × 100.</li><li><b>Rupture</b> : on répond au besoin d'une façon nouvelle (de la bougie à l'ampoule, de la lettre au courriel).</li><li>On part toujours du <b>besoin</b>, des <b>fonctions</b> et des <b>contraintes</b>, jamais d'une solution toute faite.</li></ul><p class="astuce">« Une trottinette électrique » est une solution. « Se déplacer en ville sans effort » est le besoin.</p>`,
        quiz: [{ enonce: "Le même vélo, mais plus léger :", choix: ["une amélioration", "une rupture", "une découverte"], bonne: 0 },
               { enonce: "« Peser moins de 1 kg » est…", choix: ["une contrainte", "un besoin", "une solution"], bonne: 0 },
               { enonce: "De 80 min à 60 min : gain ?", choix: ["25 %", "20 %", "33 %"], bonne: 0 }] },
      { id: "1si-inn-idees", titre: "Chercher des idées",
        recto: "Comment trouve-t-on des idées de solution ?",
        verso: `${carte("le problème", ["piste 1", "piste 2", "piste 3", "piste 4", "piste 5"])}<ul><li><b>État de l'art</b> : d'abord, ce qui existe déjà, avec ses points forts et ses défauts.</li><li><b>Remue-méninges</b> : beaucoup d'idées, toutes notées, sans les juger.</li><li><b>Carte mentale</b> : le problème au centre, les pistes en branches.</li><li><b>Biomimétisme</b> : copier un principe de la nature.</li></ul><p class="astuce">On cherche d'abord, on trie ensuite : critiquer trop tôt fait perdre les bonnes idées.</p>`,
        quiz: [{ enonce: "Au centre d'une carte mentale, on écrit…", choix: ["le problème", "le prix", "la date"], bonne: 0 },
               { enonce: "Pendant le remue-méninges, on…", choix: ["note tout sans juger", "vote tout de suite", "garde une seule idée"], bonne: 0 },
               { enonce: "Copier la peau du requin, c'est…", choix: ["du biomimétisme", "un état de l'art", "un prototype"], bonne: 0 }] },
      { id: "1si-inn-choisir", titre: "Choisir une solution",
        recto: "Comment choisit-on entre plusieurs idées ?",
        verso: `${tabM(MATR[0], -1, true)}<ul><li>On fixe des <b>critères</b> (coût, masse, solidité…) et leur <b>poids</b> : plus un critère compte, plus son poids est grand.</li><li>On note chaque solution, on multiplie chaque note par le poids, on additionne : le plus grand total l'emporte.</li><li>La solution doit être <b>originale</b> (pas une copie), <b>appropriée</b> (elle répond au besoin, dans les contraintes) et <b>esthétique</b>.</li></ul><p class="astuce">Puis un prototype, des essais, et la mesure des écarts avec le cahier des charges.</p>`,
        quiz: [{ enonce: "Note 4, poids 3 : cette ligne compte pour…", choix: ["12", "7", "1"], bonne: 0 },
               { enonce: "Une solution « appropriée »…", choix: ["répond au besoin", "est la plus chère", "copie l'existant"], bonne: 0 },
               { enonce: "Le premier objet qui fonctionne :", choix: ["le prototype", "la maquette", "le croquis"], bonne: 0 }] }
    ]
  });
})();
