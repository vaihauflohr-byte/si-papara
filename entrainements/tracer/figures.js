/* =====================================================================
   SI Papara — « À toi de tracer » : les dessins (Terminale, 22 décembre 2026)
   Chaque figure décrit une scène de 640 × 400 et les vecteurs que l'élève doit tracer dessus. Le moteur (moteur.js) fait le reste.
     { id, serie: "forces" | "vitesses", niveau: 1 à 3, titre, fiche,
       tirer(R)   → les valeurs du tirage (P) ; P.m = true : la scène est retournée (gauche ↔ droite), c'est le moteur qui la retourne
       scene(P)   → { fond, points: { G: [x, y, dx, dy] }, donnes: [{ pt, a, l, nom, c }], droites: [angles] }
       consigne(P), bilan: { question, justes: […], pieges: [[texte, pourquoi]…] } (forces seulement)
       vecteurs(P) → [{ id, nom, quoi, pt, a, l, nul, mPt, mDir, mSens, mLong, mNul, pieges: [{ a, t }], pour }]
       aide(P, fin) → la construction : { lignes: [[A, B]…], droits: [[x, y, a]…], I }, montrée après une première erreur et à la fin
       normes(P)   → les vraies normes (le poids vaut 1) : le corrigé est à l'échelle et le polygone des forces se ferme ; ordre: [ids]
       suite(P)    → des flèches de plus, montrées à la fin seulement
       fin(P)      → ce qu'il faut retenir du dessin }
   Angles en degrés, sens trigonométrique, 0 = vers la droite, 90 = vers le haut. l : longueur demandée
   { eg: "id" | nombre, k: 2, tol } (égale à k fois) ou { sup: "id" } (plus longue que).
   ===================================================================== */
window.SIP = window.SIP || {};
SIP.TR = SIP.TR || {};
(function (SIP) {
"use strict";
const TR = SIP.TR, { P: Tr, g: Gr, palme, vagues, pirogue, planeur, robot } = SIP.decor.outils;
const n1 = (v) => Math.round(v * 10) / 10, rad = (a) => (a * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI;
const v = (x) => `<span class="vec"><span class="sr">vecteur </span>${x}</span>`, sub = (a, b) => v(`${a}<sub>${b}</sub>`);
const Re = (x, y, w, h, c, r) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ""} class="${c}"/>`, Ce = (x, y, r, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${c}"/>`;
const pol = (x, y, a, l) => [x + l * Math.cos(rad(a)), y - l * Math.sin(rad(a))];
const angle = (A, B) => deg(Math.atan2(A[1] - B[1], B[0] - A[0]));          // direction de A vers B, y de l'écran vers le bas
const FIG = (TR.figures = []);

/* ---------- des décors et des objets ---------- */
const ciel = (y) => Re(-20, -20, 680, 440, "dc-ciel") + Tr(`M-20 ${y - 70}L60 ${y - 118}L120 ${y - 88}L206 ${y - 150}L270 ${y - 104}L352 ${y - 138}L430 ${y - 92}L520 ${y - 132}L590 ${y - 96}L660 ${y - 122}V420H-20Z`, "dc-mont1");
const sol = (y, c) => Re(-20, y, 680, 440 - y, c || "dc-terre") + Tr(`M-20 ${y}H660`, "dc-gros");
// le robot sumo vu de côté, à plat sur y = 0 : roue motrice à l'arrière (x = -84), roue folle à l'avant (x = 96), lame devant (x = 178)
function robotCote(c) {
  const led = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) led.push(Re(-72 + i * 11, -150 + j * 8, 5, 4, "dc-led"));
  return Tr("M-142 -126H52L92 -78H-142Z", "dc-gris dc-tr") + Re(-146, -80, 268, 24, c + " dc-tr", 5) + Re(-86, -158, 74, 24, "dc-encre", 3) + led.join("") + Re(-60, -134, 22, 8, "dc-encre") + Tr("M116 -76L182 0H150L104 -58Z", "dc-blanc dc-tr") +
    Ce(74, -100, 11, "dc-blanc dc-tr") + Ce(74, -100, 4.5, "dc-encre") + Re(88, -58, 16, 34, "dc-gris dc-tr") + Ce(96, -16, 16, "dc-gris dc-tr") + Ce(96, -16, 3, "dc-encre") + Ce(-84, -44, 44, "dc-encre") + Ce(-84, -44, 24, "dc-soleil") + Ce(-84, -44, 5, "dc-encre") + Tr("M-84 -68V-20M-108 -44H-60", "dc-fin");
}
// une pirogue vue de côté, posée sur y = 0
const coque = (e) => Gr(`scale(${e || 1})`, Tr("M-96 -10C-62 8 62 14 104 -16C96 6 62 18 4 18C-54 18 -82 8 -96 -10Z", "dc-bois dc-tr") + Tr("M-60 -1C-24 6 34 7 66 -2", "dc-fin"));
const roueTxt = (x, y, r, c) => Ce(x, y, r, "dc-encre") + Ce(x, y, r * 0.62, c || "dc-gris") + Ce(x, y, r * 0.16, "dc-encre");
// un engrenage : n dents
function engrenage(x, y, r, n, c, a0) { let d = ""; const h = 9; for (let i = 0; i < n; i++) { const a = (i * 360) / n + (a0 || 0), p = 360 / n; [[-0.25, r - h * 0.5], [-0.14, r + h * 0.5], [0.14, r + h * 0.5], [0.25, r - h * 0.5]].forEach(([k, q], j) => { const m = pol(x, y, a + k * p, q); d += (i || j ? "L" : "M") + n1(m[0]) + " " + n1(m[1]); }); } return Tr(d + "Z", c + " dc-tr") + Ce(x, y, r * 0.55, "dc-papier") + Ce(x, y, r * 0.55, "tr-vide dc-tr") + Ce(x, y, 9, "dc-encre"); }
// une flèche de rotation (sens trigonométrique si s = 1)
function tourne(x, y, r, a1, a2, s) { const A = pol(x, y, s > 0 ? a1 : a2, r), B = pol(x, y, s > 0 ? a2 : a1, r), t = (s > 0 ? a2 : a1) + s * 90, h = 13, u = (k) => pol(B[0], B[1], t + k, -h);
  return Tr(`M${n1(A[0])} ${n1(A[1])}A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} ${s > 0 ? 0 : 1} ${n1(B[0])} ${n1(B[1])}`, "tr-rot") + Tr(`M${n1(u(24)[0])} ${n1(u(24)[1])}L${n1(B[0])} ${n1(B[1])}L${n1(u(-24)[0])} ${n1(u(-24)[1])}`, "tr-rot"); }
const quadri = (p, c) => { let d = ""; for (let x = 0; x <= 640; x += p) d += `M${x} 0V400`; for (let y = 0; y <= 400; y += p) d += `M0 ${y}H640`; return Tr(d, c || "tr-quad"); };

/* =================================================================== LES FORCES */
const POIDS = (qui) => ({ id: "P", nom: "P", quoi: `le poids ${qui}`, pt: "G", a: -90, mPt: "Le poids s'applique au centre de gravité G.", mDir: "Le poids est toujours vertical, même quand l'objet est penché.", mSens: "Le poids tire vers le bas." });

FIG.push({
  id: "robot-arret", serie: "forces", niveau: 1, titre: "Le robot à l'arrêt", fiche: "meca-actions",
  tirer: (R) => ({ av: R.tire([0, 1]), m: R.tire([true, false]) }),
  scene: (p) => ({ fond: Re(-20, -20, 680, 440, "dc-fond") + sol(330, "dc-tat") + Gr("translate(310 330)", robotCote("dc-lagonf")), points: { G: [p.av ? 356 : 268, 232, p.av ? -18 : 16, -12], A: [226, 330, -26, 26], B: [406, 330, 14, 26], C: [490, 330, 14, 26], O: [226, 286, -20, 16] } }),
  consigne: () => `On isole <b>le robot</b>, arrêté sur un sol horizontal. A : contact de la roue motrice. B : contact de la roue folle.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur le robot ?", justes: ["le poids du robot", "l'action du sol en A", "l'action du sol en B"], pieges: [["la force des moteurs", "Les moteurs sont dans le robot : leur action est intérieure, on ne la compte pas."], ["l'action du robot sur le sol", "C'est l'action réciproque : elle s'exerce sur le sol, pas sur le robot."]] },
  vecteurs: (p) => [Object.assign(POIDS("du robot"), {}),
    { id: "NA", nom: "N_A", quoi: "l'action du sol en A", pt: "A", a: 90, mPt: "Cette action s'exerce au contact de la roue motrice : le point A.", mDir: "Le sol est horizontal et rien ne pousse le robot : l'action du sol est perpendiculaire au sol.", mSens: "Le sol porte le robot : il pousse vers le haut." },
    { id: "NB", nom: "N_B", quoi: "l'action du sol en B", pt: "B", a: 90, l: p.av ? { sup: "NA" } : { inf: "NA" }, mPt: "Cette action s'exerce au contact de la roue folle : le point B.", mDir: "L'action du sol est perpendiculaire au sol.", mSens: "Le sol porte le robot : il pousse vers le haut.", mLong: `G est plus près de ${p.av ? "B" : "A"} : c'est l'appui ${p.av ? "B" : "A"} qui porte le plus. Sa flèche doit être la plus longue.` }],
  normes: (p) => { const b = ((p.av ? 356 : 268) - 226) / 180; return { P: 1, NA: 1 - b, NB: b }; },
  fin: (p) => `Trois forces verticales. La plus grande des deux réactions est du côté de G, ici en ${p.av ? "B" : "A"}. Leur somme vaut le poids : ${sub("N", "A")} + ${sub("N", "B")} + ${v("P")} = ${v("0")}.`
});

FIG.push({
  id: "robot-pousse", serie: "forces", niveau: 2, titre: "Le robot pousse son adversaire", fiche: "meca-frottement",
  tirer: (R) => ({ m: R.tire([true, false]) }),
  scene: () => ({ fond: Re(-20, -20, 680, 440, "dc-fond") + sol(330, "dc-tat") + Gr("translate(474 330) scale(-.62 .62)", robotCote("dc-aile")) + Gr("translate(214 330)", robotCote("dc-lagonf")), points: { G: [200, 240, -26, -10], A: [130, 330, -26, 26], B: [310, 330, 8, 26], C: [379, 310, 4, -20] }, donnes: [{ libre: [70, 60], a: 0, l: 92, nom: "sens de marche", c: "v" }] }),
  consigne: () => `On isole <b>le robot bleu</b>. Il avance lentement, à vitesse constante, en poussant l'orange avec sa lame, au point C. La roue folle tourne sans frotter.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur le robot bleu ?", justes: ["le poids du robot bleu", "l'action du sol sur la roue motrice", "l'action du sol sur la roue folle", "l'action de l'adversaire sur la lame"], pieges: [["la poussée du robot bleu sur l'adversaire", "Cette action s'exerce sur l'adversaire. Sur le robot bleu, on compte la réciproque : l'adversaire pousse la lame."], ["le couple des moteurs", "Les moteurs sont dans le robot : leur action est intérieure."]] },
  vecteurs: () => [POIDS("du robot bleu"),
    { id: "NA", nom: "N_A", quoi: "l'action normale du sol en A", pt: "A", a: 90, mPt: "Cette action s'exerce au contact de la roue motrice : le point A.", mDir: "« Normale » veut dire perpendiculaire au contact : ici, verticale.", mSens: "Le sol porte le robot : il pousse vers le haut." },
    { id: "TA", nom: "T_A", quoi: "l'adhérence du sol sur la roue motrice", pt: "A", a: 0, mPt: "L'adhérence se fait au contact de la roue motrice : le point A.", mDir: "L'adhérence est le long du sol : elle est horizontale.", mSens: "La roue pousse le sol vers l'arrière. Le sol pousse donc la roue vers l'avant : c'est cette force qui fait avancer le robot." },
    { id: "NB", nom: "N_B", quoi: "l'action du sol en B", pt: "B", a: 90, mPt: "Cette action s'exerce au contact de la roue folle : le point B.", mDir: "La roue folle tourne sans frotter : l'action du sol est perpendiculaire au sol.", mSens: "Le sol porte le robot : il pousse vers le haut." },
    { id: "F", nom: "F", quoi: "l'action de l'adversaire sur la lame", pt: "C", a: 180, l: { eg: "TA", k: 1, tol: 0.2 }, mPt: "L'adversaire touche le robot bleu par la lame : le point C.", mDir: "L'adversaire résiste à la poussée, le long du sol : cette force est horizontale.", mSens: "L'adversaire résiste : il repousse le robot bleu vers l'arrière.", mLong: `La vitesse est constante, donc les forces s'annulent. Horizontalement, il n'y a que ${sub("T", "A")} et ${v("F")} : même longueur.` }],
  normes: () => ({ P: 1, NA: 0.653, TA: 0.42, NB: 0.347, F: 0.42 }), ordre: ["P", "TA", "NA", "NB", "F"],
  fin: () => `Vitesse constante : la somme des forces est nulle. Donc ${v("F")} = −${sub("T", "A")}. Le robot ne peut pas pousser plus fort que son adhérence, T = µ·N au maximum.`
});

FIG.push({
  id: "chariot-cale", serie: "forces", niveau: 2, titre: "Le chariot sur la cale", fiche: "meca-statique",
  tirer: (R) => ({ al: R.tire([14, 17, 20]), m: R.tire([true, false]) }),
  scene: (p) => { const O = [300, 300], r = (x, y) => [O[0] + x * Math.cos(rad(p.al)) + y * Math.sin(rad(p.al)), O[1] - x * Math.sin(rad(p.al)) + y * Math.cos(rad(p.al))], t = Math.tan(rad(p.al)), y0 = (x) => n1(300 - (x - 300) * t);
    const G = r(-4, -66), A = r(-86, 0), B = r(86, 0), C = r(128, -34);
    return { fond: ciel(250) + Re(-20, 250, 680, 190, "dc-lagon") + Tr(vagues(268, -20, 200, 40, 4), "dc-vague") + Tr(`M-20 ${y0(-20)}L660 ${y0(660)}V440H-20Z`, "dc-gris") + Tr(`M-20 ${y0(-20)}L660 ${y0(660)}`, "dc-gros") +
        Gr(`translate(${O[0]} ${O[1]}) rotate(${-p.al})`, Tr("M128 -34H268", "dc-gros") + Re(262, -52, 40, 52, "dc-lagonf dc-tr", 4) + Ce(270, -34, 13, "dc-soleil dc-tr") + Re(-118, -44, 240, 12, "dc-aile dc-tr", 3) + Tr("M-60 -44L-74 -62M60 -44L74 -62", "dc-gros3") + roueTxt(-86, -20, 20) + roueTxt(86, -20, 20) + Gr("translate(0 -74)", coque(1.12))),
      points: { G: [G[0], G[1], 14, -10], A: [A[0], A[1], -8, 28], B: [B[0], B[1], -2, 30], C: [C[0], C[1], 2, -14] }, droites: [p.al, p.al + 90], donnes: [] }; },
  consigne: (p) => `On isole <b>le chariot et sa pirogue</b>. Le câble du treuil les retient à l'arrêt sur la cale, inclinée de ${p.al}°. Les roues tournent sans frotter.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur l'ensemble chariot et pirogue ?", justes: ["le poids de l'ensemble", "l'action du câble", "l'action du sol en A", "l'action du sol en B"], pieges: [["l'action de la pirogue sur le chariot", "Les deux sont isolés ensemble : leur action mutuelle est intérieure."], ["la force qui fait descendre le chariot", "Ce n'est pas une force de plus : c'est le poids qui a une composante le long de la pente."]] },
  vecteurs: (p) => [Object.assign(POIDS("de l'ensemble"), { pieges: [{ a: p.al - 90, t: "Tu l'as tracé perpendiculaire à la cale. Le poids reste vertical : la Terre ne sait pas que le sol est penché." }] }),
    { id: "T", nom: "T", quoi: "l'action du câble", pt: "C", a: p.al, mPt: "Le câble est accroché au point C.", mDir: "Un câble tendu ne peut tirer que dans son axe : ici, le long de la cale.", mSens: "Un câble tire, il ne pousse pas : la flèche va vers le treuil." },
    { id: "NA", nom: "N_A", quoi: "l'action du sol en A", pt: "A", a: p.al + 90, mPt: "Le point de contact de la roue du bas est A.", mDir: "Sans frottement, l'action du sol est perpendiculaire au sol. Le sol est penché : la force aussi.", mSens: "Le sol repousse la roue : la flèche s'éloigne du sol.", pieges: [{ a: 90, t: "Tu l'as tracée verticale. Sans frottement, l'action du sol est perpendiculaire à la cale, pas à l'horizontale." }] },
    { id: "NB", nom: "N_B", quoi: "l'action du sol en B", pt: "B", a: p.al + 90, mPt: "Le point de contact de la roue du haut est B.", mDir: "Même règle qu'en A : perpendiculaire à la cale.", mSens: "Le sol repousse la roue : la flèche s'éloigne du sol.", pieges: [{ a: 90, t: "Verticale ? Sans frottement, l'action du sol est perpendiculaire à la cale." }] }],
  aide: (p) => { const r = (x, y) => [300 + x * Math.cos(rad(p.al)) + y * Math.sin(rad(p.al)), 300 - x * Math.sin(rad(p.al)) + y * Math.cos(rad(p.al))]; return { droits: [[...r(-86, 0), p.al], [...r(86, 0), p.al]], lignes: [[r(-86, 0), r(-86, -150)], [r(86, 0), r(86, -150)]] }; },
  normes: (p) => { const s = Math.sin(rad(p.al)), c = Math.cos(rad(p.al)), b = (82 * c - 32 * s) / 172; return { P: 1, T: s, NA: c - b, NB: b }; }, ordre: ["P", "T", "NA", "NB"],
  fin: (p) => `Le long de la cale, seuls le câble et le poids agissent : T = m·g·sin ${p.al}°. Plus la cale est raide, plus le câble tire.`
});

FIG.push({
  id: "pirogue-elingues", serie: "forces", niveau: 1, titre: "La pirogue suspendue", fiche: "meca-statique",
  tirer: (R) => ({ h: R.tire([44, 62]), e: R.tire([150, 176]), m: false }),
  scene: (p) => { const D = [320, p.h], A = [320 - p.e, 262], B = [320 + p.e, 262]; return { fond: ciel(330) + Re(-20, 330, 680, 110, "dc-lagon") + Tr(vagues(350, -20, 660, 56, 4) + vagues(372, 10, 660, 64, 4), "dc-vague") + Re(300, -20, 40, n1(p.h + 2), "dc-gris dc-tr") + Tr(`M${D[0]} ${D[1]}L${A[0]} ${A[1]}M${D[0]} ${D[1]}L${B[0]} ${B[1]}`, "dc-gros") + Ce(D[0], D[1], 9, "dc-aile dc-tr") + Gr("translate(316 268)", coque(2.05)),
      points: { G: [320, 286, 16, 20], A: [A[0], A[1], -22, 26], B: [B[0], B[1], 12, 26], D: [D[0], D[1], 18, 0] }, droites: [angle(A, D), angle(B, D)] }; },
  consigne: () => `On isole <b>la pirogue</b>, immobile au bout de deux élingues accrochées au crochet D.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur la pirogue ?", justes: ["le poids de la pirogue", "l'action de l'élingue en A", "l'action de l'élingue en B"], pieges: [["l'action du crochet en D", "Le crochet touche les élingues, pas la pirogue. Sur la pirogue, on compte les élingues."], ["l'action de l'eau", "La pirogue ne touche plus l'eau."]] },
  vecteurs: (p) => { const D = [320, p.h], A = [320 - p.e, 262], B = [320 + p.e, 262]; return [POIDS("de la pirogue"),
    { id: "TA", nom: "T_A", quoi: "l'action de l'élingue en A", pt: "A", a: angle(A, D), mPt: "Cette élingue est accrochée à la pirogue en A.", mDir: "Une élingue tendue tire dans son axe : la flèche est sur la droite (AD).", mSens: "Une élingue tire : la flèche part de A et va vers D.", pieges: [{ a: 90, t: "Tu l'as tracée verticale. L'élingue est penchée : elle tire dans son axe." }] },
    { id: "TB", nom: "T_B", quoi: "l'action de l'élingue en B", pt: "B", a: angle(B, D), l: { eg: "TA", k: 1, tol: 0.2 }, mPt: "Cette élingue est accrochée à la pirogue en B.", mDir: "Même règle : la flèche est sur la droite (BD).", mSens: "Une élingue tire : la flèche va vers D.", mLong: "Le dessin est symétrique : les deux élingues tirent aussi fort. Les flèches ont la même longueur." }]; },
  aide: (p) => ({ lignes: [[[320 - p.e, 262], [320, p.h]], [[320 + p.e, 262], [320, p.h]], [[320, 380], [320, p.h]]] }),
  normes: (p) => { const t = 1 / (2 * Math.sin(rad(angle([320 - p.e, 262], [320, p.h])))); return { P: 1, TA: t, TB: t }; },
  fin: () => `Trois forces, trois droites qui se coupent en D. C'est toujours vrai pour un solide en équilibre soumis à trois forces non parallèles. Plus les élingues sont écartées, plus elles tirent fort.`
});

const BAR = { A: [150, 214], K: [150, 326], B: [250, 214], G: [360, 214] };
const barriere = (f) => Re(-20, -20, 680, 440, "dc-ciel") + sol(352, "dc-terre") + Re(120, 226, 60, 126, "dc-lagonf dc-tr", 4) + (f ? "" : "") + Re(118, 203, 474, 22, "dc-blanc dc-tr", 4) + [0, 1, 2, 3, 4, 5].map((i) => Tr(`M${214 + i * 64} 203h30l-14 22h-30Z`, "dc-aile")).join("");
const verin = (K, B, l) => { const a = angle(K, B), M = pol(K[0], K[1], a, l * 0.58); return Tr(`M${n1(M[0])} ${n1(M[1])}L${B[0]} ${B[1]}`, "dc-gros3") + Gr(`translate(${K[0]} ${K[1]}) rotate(${n1(-a)})`, Re(4, -9, l * 0.58, 18, "dc-gris dc-tr", 4)) + Ce(K[0], K[1], 6, "dc-soleil dc-tr") + Ce(B[0], B[1], 6, "dc-soleil dc-tr"); };
FIG.push({
  id: "barriere", serie: "forces", niveau: 3, titre: "La barrière du parking", fiche: "meca-statique",
  tirer: (R) => ({ m: R.tire([true, false]) }),
  scene: () => { const L = Math.hypot(BAR.B[0] - BAR.K[0], BAR.B[1] - BAR.K[1]); return { fond: barriere() + verin(BAR.K, BAR.B, L) + Ce(BAR.A[0], BAR.A[1], 8, "dc-soleil dc-tr"), points: { A: [...BAR.A, -12, -16], B: [...BAR.B, 20, 26], G: [...BAR.G, 14, -16], K: [...BAR.K, -30, 6] }, droites: [angle(BAR.K, BAR.B)] }; },
  aide: () => { const s = (BAR.K[1] - BAR.B[1]) / (BAR.B[0] - BAR.K[0]), y = BAR.B[1] - (BAR.G[0] - BAR.B[0]) * s; return { I: [BAR.G[0], n1(y)], lignes: [[BAR.G, [BAR.G[0], y - 40]], [BAR.K, pol(BAR.K[0], BAR.K[1], angle(BAR.K, BAR.B), 356)], [BAR.A, [BAR.G[0], y]]] }; },
  consigne: () => `On isole <b>le bras de la barrière</b>, immobile. Il est articulé en A. Un vérin à gaz le pousse en B. Le poids du vérin est négligé.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur le bras ?", justes: ["le poids du bras", "l'action du vérin en B", "l'action de la pivot en A"], pieges: [["l'action du vérin en K", "En K, le vérin touche le poteau, pas le bras."], ["l'action du sol sur le poteau", "Le poteau n'est pas isolé : on n'étudie que le bras."]] },
  vecteurs: () => { const c = FIG.find((f) => f.id === "barriere").aide(), aI = angle(BAR.A, c.I); return [POIDS("du bras"),
    { id: "TV", nom: "F", quoi: "l'action du vérin sur le bras", pt: "B", a: angle(BAR.K, BAR.B), mPt: "Le vérin pousse le bras au point B.", mDir: "Le vérin n'est soumis qu'à deux forces, en K et en B. Elles sont sur la droite (KB) : il pousse dans son axe.", mSens: "Le vérin empêche le bras de tomber : il pousse vers le haut." },
    { id: "RA", nom: "R_A", quoi: "l'action de la pivot en A", pt: "A", a: aI + 180, mPt: "L'action de la pivot s'exerce en A.", mDir: "Trois forces, équilibre : les trois droites se coupent au même point. Prolonge le poids et le vérin, ils se coupent en I. La troisième passe par A et I.", mSens: "Le vérin pousse le bras vers la droite. Pour que la somme soit nulle, la pivot doit le retenir de l'autre côté : la flèche s'éloigne de I.", mSensM: "Le vérin pousse le bras vers la gauche. Pour que la somme soit nulle, la pivot doit le retenir de l'autre côté : la flèche s'éloigne de I." }]; },
  normes: () => { const a = angle(BAR.K, BAR.B), F = 210 / (100 * Math.sin(rad(a))); return { P: 1, TV: F, RA: Math.hypot(F * Math.cos(rad(a)), F * Math.sin(rad(a)) - 1) }; },
  fin: () => `Solide soumis à trois forces : droites concourantes en I, somme nulle. On connaît deux directions, la troisième s'en déduit. Le vérin pousse presque trois fois plus fort que le poids : il est penché et accroché près de A.`
});

FIG.push({
  id: "verin", serie: "forces", niveau: 2, titre: "Le vérin de la barrière", fiche: "meca-statique",
  tirer: (R) => ({ m: R.tire([true, false]) }),
  scene: () => { const K = [196, 318], B = [420, 112], L = Math.hypot(B[0] - K[0], B[1] - K[1]); return { fond: Re(-20, -20, 680, 440, "dc-fond") + `<g opacity=".32">${Re(130, 96, 470, 34, "dc-blanc dc-tr", 6)}${[0, 1, 2, 3, 4].map((i) => Tr(`M${190 + i * 88} 96h42l-20 34h-42Z`, "dc-aile")).join("")}${Re(150, 130, 92, 240, "dc-lagonf dc-tr", 6)}</g>` + verin(K, B, L), points: { K: [...K, -30, 8], B: [...B, 14, 22], M: [(K[0] + B[0]) / 2, (K[1] + B[1]) / 2, 20, 18] }, droites: [angle(K, B)] }; },
  consigne: () => `On isole <b>le vérin seul</b>. Il pousse le bras en B et s'appuie sur le poteau en K. Son poids est négligé. M est le milieu du vérin.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur le vérin ?", justes: ["l'action du bras en B", "l'action du poteau en K"], pieges: [["le poids du vérin", "L'énoncé dit de le négliger."], ["la pression du gaz", "Le gaz est à l'intérieur du vérin : son action est intérieure."]] },
  vecteurs: () => { const K = [196, 318], B = [420, 112], a = angle(K, B); return [
    { id: "FB", nom: "F_B", quoi: "l'action du bras sur le vérin", pt: "B", a: a + 180, mPt: "Le bras touche le vérin au point B.", mDir: "Deux forces seulement, et l'équilibre : elles sont sur la même droite, (KB).", mSens: "Le vérin pousse le bras vers le haut. En retour, le bras appuie sur le vérin, vers le bas.", pieges: [{ a: -90, t: "Tu l'as tracée verticale. Avec deux forces seulement, elles sont sur la droite qui joint leurs points : (KB)." }] },
    { id: "FK", nom: "F_K", quoi: "l'action du poteau sur le vérin", pt: "K", a, l: { eg: "FB", k: 1, tol: 0.2 }, mPt: "Le poteau touche le vérin au point K.", mDir: "Même droite que l'autre force : (KB).", mSens: "Les deux forces sont opposées : le vérin est comprimé.", mLong: "Deux forces en équilibre ont la même norme : même longueur." }]; },
  aide: () => { const K = [196, 318], B = [420, 112], a = angle(K, B); return { lignes: [[pol(K[0], K[1], a, -110), pol(B[0], B[1], a, 130)]] }; },
  normes: () => ({ FB: 1, FK: 1 }),
  fin: () => `Solide soumis à deux forces : même droite, même norme, sens opposés. C'est pour ça qu'on isole d'abord le vérin : il donne la direction qu'il manque sur le bras.`
});

FIG.push({
  id: "caisse", serie: "forces", niveau: 3, titre: "La caisse qui ne glisse pas", fiche: "meca-frottement",
  tirer: (R) => ({ al: R.tire([15, 18, 21]), m: R.tire([true, false]) }),
  scene: (p) => { const O = [320, 262], t = Math.tan(rad(p.al)), y0 = (x) => n1(262 - (x - 320) * t), G = [320 - 62 * Math.sin(rad(p.al)), 262 - 62 * Math.cos(rad(p.al))], A = [G[0], y0(G[0])];
    return { fond: Re(-20, -20, 680, 440, "dc-fond") + Tr(`M-20 ${y0(-20)}L660 ${y0(660)}V440H-20Z`, "dc-gris") + Tr(`M-20 ${y0(-20)}L660 ${y0(660)}`, "dc-gros") + Gr(`translate(${O[0]} ${O[1]}) rotate(${-p.al})`, Re(-92, -124, 184, 124, "dc-bois dc-tr", 4) + Tr("M-92 -84H92M-92 -42H92M-62 -124V0M62 -124V0", "dc-fin")), points: { G: [G[0], G[1], 16, -8], A: [A[0], A[1], 16, 26] }, droites: [p.al, p.al + 90] }; },
  consigne: (p) => `On isole <b>la caisse</b>. Elle est posée sur une rampe de ${p.al}° et ne glisse pas, grâce à l'adhérence. A est le point du contact situé sous G. Trace l'action <b>totale</b> de la rampe, adhérence comprise.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur la caisse ?", justes: ["le poids de la caisse", "l'action de la rampe"], pieges: [["la force qui entraîne la caisse vers le bas", "Ce n'est pas une force de plus : c'est l'effet du poids le long de la rampe."]] },
  vecteurs: (p) => [Object.assign(POIDS("de la caisse"), { pieges: [{ a: p.al - 90, t: "Perpendiculaire à la rampe ? Non : le poids est vertical." }] }),
    { id: "R", nom: "R", quoi: "l'action totale de la rampe", pt: "A", a: 90, l: { eg: "P", k: 1, tol: 0.2 }, mPt: "La rampe touche la caisse. L'énoncé place cette action en A, sous G.", mDir: "Deux forces seulement, et l'équilibre : elles sont sur la même droite, donc verticales toutes les deux.", mSens: "La rampe porte la caisse : elle pousse vers le haut.", mLong: "Deux forces en équilibre ont la même norme : même longueur que le poids.", pieges: [{ a: p.al + 90, t: "Tu as tracé seulement la partie normale. Avec l'adhérence, l'action totale est penchée par rapport à la rampe : ici, elle est verticale." }] }],
  aide: (p) => { const x = 320 - 62 * Math.sin(rad(p.al)); return { lignes: [[[x, 30], [x, 390]]] }; },
  normes: () => ({ P: 1, R: 1 }),
  fin: (p) => `L'action de la rampe s'écarte de la normale d'un angle égal à la pente, ${p.al}°. La caisse tient tant que cet angle reste plus petit que l'angle d'adhérence φ, avec tan φ = µ.`
});

FIG.push({
  id: "planeur", serie: "forces", niveau: 2, titre: "Le planeur descend", fiche: "meca-fluides",
  tirer: (R) => ({ g: R.tire([12, 15, 18]), m: R.tire([true, false]) }),
  scene: (p) => { const G = [320, 196], d = pol(G[0], G[1], -p.g, 300), e = pol(G[0], G[1], -p.g, -300); return { fond: ciel(400) + Tr(`M${n1(e[0])} ${n1(e[1])}L${n1(d[0])} ${n1(d[1])}`, "dc-traj") + Gr(`translate(320 196) rotate(${p.g - 6.6}) scale(-1 1)`, planeur(0, 0, 2.3, 0)), points: { G: [320, 196, 14, 26], N: [...pol(G[0], G[1], -p.g, 134), 8, -14], Q: [...pol(G[0], G[1], -p.g, -132), -26, 4] }, droites: [-p.g, 90 - p.g], donnes: [{ libre: pol(G[0], G[1], -p.g, 196), a: -p.g, l: 78, nom: "vitesse", c: "v" }] }; },
  consigne: () => `On isole <b>le planeur</b>. Il descend en ligne droite, à vitesse constante, le long de la trajectoire en pointillé. On place l'action de l'air en G.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur le planeur ?", justes: ["le poids du planeur", "la portance de l'air", "la traînée de l'air"], pieges: [["la force du lancer", "Le planeur n'est plus dans la main : il garde sa vitesse, mais plus rien ne le pousse."], ["la poussée du moteur", "Un planeur n'a pas de moteur."]] },
  vecteurs: (p) => [POIDS("du planeur"),
    { id: "Rz", nom: "R_z", quoi: "la portance", pt: "G", a: 90 - p.g, l: { min: 60 }, mPt: "L'énoncé place l'action de l'air en G.", mDir: "La portance est perpendiculaire à la vitesse, donc à la trajectoire.", mSens: "La portance porte le planeur : elle va vers le haut.", pieges: [{ a: 90, t: "Tu l'as tracée verticale. La portance est perpendiculaire à la trajectoire, qui descend." }] },
    { id: "Rx", nom: "R_x", quoi: "la traînée", pt: "G", a: 180 - p.g, l: { inf: "Rz" }, mPt: "L'énoncé place l'action de l'air en G.", mDir: "La traînée est sur la trajectoire.", mSens: "La traînée freine : elle s'oppose à la vitesse.", mLong: "Un planeur plane bien quand sa portance est bien plus grande que sa traînée : la flèche de la traînée est plus courte.", pieges: [{ a: 180, t: "Tu l'as tracée horizontale. La traînée est sur la trajectoire, qui descend." }] }],
  aide: (p) => ({ lignes: [[pol(320, 196, 90 - p.g, 170), pol(320, 196, 90 - p.g, -40)]], droits: [[320, 196, 90 - p.g]] }),
  normes: (p) => ({ P: 1, Rz: Math.cos(rad(p.g)), Rx: Math.sin(rad(p.g)) }),
  fin: (p) => { const f = (1 / Math.tan(rad(p.g))).toFixed(1).replace(".", ","); return `Portance et traînée équilibrent le poids. Leur rapport s'appelle la finesse. Ici, elle vaut ${f} : le planeur avance de ${f} m quand il descend de 1 m.`; }
});

FIG.push({
  id: "potence", serie: "forces", niveau: 3, titre: "La potence de l'atelier", fiche: "meca-actions",
  tirer: (R) => ({ m: R.tire([true, false]) }),
  scene: () => { const D = [112, 92], B = [392, 252]; return { fond: Re(-20, -20, 680, 440, "dc-fond") + Re(-20, -20, 124, 440, "dc-gris") + Tr("M104 -20V420", "dc-gros") + Tr(`M${D[0]} ${D[1]}L${B[0]} ${B[1]}`, "dc-gros") + Re(112, 240, 412, 24, "dc-lagonf dc-tr", 3) + Re(104, 228, 14, 48, "dc-encre") + Re(100, 78, 18, 28, "dc-encre") + Tr("M512 264V312", "dc-gros") + Re(476, 312, 72, 56, "dc-soleil dc-tr", 3) + Ce(120, 252, 8, "dc-soleil dc-tr") + Ce(D[0], D[1], 7, "dc-soleil dc-tr") + Ce(B[0], B[1], 7, "dc-soleil dc-tr") + Ce(512, 252, 7, "dc-soleil dc-tr"), points: { A: [120, 252, 12, 34], B: [...B, 10, 34], C: [512, 252, 16, -14], D: [...D, 16, -6] }, droites: [angle(B, D)] }; },
  aide: () => { const D = [112, 92], B = [392, 252], y = 252 + ((512 - 392) * 160) / 280; return { I: [512, n1(y)], lignes: [[[512, 252], [512, y + 30]], [D, [B[0] + 170, B[1] + 97.1]], [[120, 252], [512, y]]] }; },
  consigne: () => `On isole <b>le bras horizontal</b>, immobile. Il est articulé au mur en A, tenu par un câble (BD), et porte une charge en C. Le poids du bras est négligé.`,
  bilan: { question: "Quelles actions extérieures s'exercent sur le bras ?", justes: ["l'action de la charge en C", "l'action du câble en B", "l'action de la pivot en A"], pieges: [["l'action du câble en D", "En D, le câble tire sur le mur, pas sur le bras."], ["le poids du bras", "L'énoncé dit de le négliger."]] },
  vecteurs: () => { const D = [112, 92], B = [392, 252], c = FIG.find((f) => f.id === "potence").aide(); return [
    { id: "FC", nom: "F_C", quoi: "l'action de la charge", pt: "C", a: -90, mPt: "La charge est accrochée au point C.", mDir: "La charge pend : elle tire à la verticale.", mSens: "La charge tire vers le bas." },
    { id: "TB", nom: "T_B", quoi: "l'action du câble sur le bras", pt: "B", a: angle(B, D), mPt: "Sur le bras, le câble est accroché en B.", mDir: "Un câble tendu tire dans son axe : la droite (BD).", mSens: "Un câble tire, il ne pousse pas : la flèche part de B et va vers D.", pieges: [{ a: 90, t: "Tu l'as tracée verticale. Le câble est penché : il tire dans son axe." }] },
    { id: "RA", nom: "R_A", quoi: "l'action de la pivot en A", pt: "A", a: angle([120, 252], c.I), mPt: "L'action de la pivot s'exerce en A.", mDir: "Trois forces, équilibre : les trois droites se coupent au même point. La charge et le câble se coupent en I. La troisième passe par A et I.", mSens: "Le câble tire le bras vers le mur. Pour que la somme soit nulle, le mur repousse le bras : la flèche va vers I." }]; },
  normes: () => { const b = angle([392, 252], [112, 92]), s = Math.sin(rad(b)), c = Math.cos(rad(b)), T = 392 / (272 * s); return { FC: 1, TB: T, RA: Math.hypot(T * c, T * s - 1) }; },
  fin: () => `Trois forces, trois droites concourantes en I. Le câble tire presque trois fois plus fort que la charge : il est penché et accroché plus près du mur.`
});

/* =================================================================== LES VITESSES ET LES ACCÉLÉRATIONS */
FIG.push({
  id: "roue", serie: "vitesses", niveau: 2, titre: "La roue qui roule sans glisser", fiche: "meca-cinematique",
  tirer: (R) => ({ m: R.tire([true, false]) }),
  scene: () => { const O = [320, 208], r = 112; return { fond: Re(-20, -20, 680, 440, "dc-fond") + sol(320, "dc-gris") + Ce(O[0], O[1], r, "dc-encre") + Ce(O[0], O[1], r - 18, "dc-gris") + [0, 36, 72, 108, 144].map((a) => { const A = pol(O[0], O[1], a, r - 18), B = pol(O[0], O[1], a + 180, r - 18); return Tr(`M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}`, "dc-gros"); }).join("") + Ce(O[0], O[1], 12, "dc-aile dc-tr"), points: { O: [...O, -26, 26], I: [320, 320, -6, 30], S: [320, 96, -6, -16], F: [432, 208, 20, -14] }, droites: [45, -45], donnes: [{ pt: "O", a: 0, l: 76, nom: "v_O", c: "v" }] }; },
  consigne: () => `La roue avance vers la droite et <b>roule sans glisser</b>. La vitesse de son centre O est tracée. Trace la vitesse des points I, S et F par rapport au sol.`,
  consigneM: () => `La roue avance vers la gauche et <b>roule sans glisser</b>. La vitesse de son centre O est tracée. Trace la vitesse des points I, S et F par rapport au sol.`,
  vecteurs: () => [
    { id: "vI", nom: "v_I", c: "v", quoi: "la vitesse du point de contact I", pt: "I", nul: true, mNul: "Rouler sans glisser, c'est justement ça : au contact, la roue ne se déplace pas par rapport au sol. La vitesse de I est nulle." },
    { id: "vS", nom: "v_S", c: "v", quoi: "la vitesse du point du haut S", pt: "S", a: 0, l: { eg: 76, k: 2, tol: 0.18 }, mPt: "La vitesse de S se trace à partir de S.", mDir: "La roue tourne autour de I à cet instant : la vitesse de S est perpendiculaire à (IS), donc horizontale.", mSens: "La roue avance : le haut va dans le même sens que le centre.", mLong: "S est deux fois plus loin de I que O. Sa vitesse est deux fois plus grande : la flèche doit être deux fois plus longue." },
    { id: "vF", nom: "v_F", c: "v", quoi: "la vitesse du point F", pt: "F", a: -45, l: { eg: 76, k: Math.SQRT2, tol: 0.22 }, mPt: "La vitesse de F se trace à partir de F.", mDir: "La vitesse de F est perpendiculaire à (IF). Imagine le segment qui joint I et F, et trace à angle droit.", mSens: "À l'avant, la roue descend vers le sol.", mLong: "IF est √2 fois plus long que IO : la flèche fait environ 1,4 fois celle de O.", pieges: [{ a: -90, t: "Tu as compté la rotation, mais pas l'avancée. La roue avance en même temps qu'elle tourne : la flèche est penchée." }] }],
  aide: () => ({ lignes: [[[320, 320], [320, 96]], [[320, 320], [432, 208]]], droits: [[320, 96, -90], [432, 208, -135]], I: null }),
  fin: () => `À chaque instant, la roue tourne autour de son point de contact I. La vitesse d'un point est perpendiculaire à la droite qui le joint à I, et proportionnelle à cette distance. Le haut d'une roue va deux fois plus vite que le véhicule.`
});

FIG.push({
  id: "eolienne", serie: "vitesses", niveau: 1, titre: "La pale de l'éolienne", fiche: "meca-cinematique",
  tirer: (R) => ({ a: R.tire([28, 40, 52, 128, 142]), k: R.tire([2, 1.5]), s: R.tire([1, -1]), m: false }),
  scene: (p) => { const O = [320, 236], L = 184, B = pol(O[0], O[1], p.a, L), A = pol(O[0], O[1], p.a, L / p.k); const pale = (a, c) => Gr(`translate(${O[0]} ${O[1]}) rotate(${-a})`, Tr("M0 -7C40 -22 80 -18 184 -2L184 2C120 8 40 10 0 7Z", c)); return { fond: ciel(400) + Tr("M312 240L306 420H334L328 240Z", "dc-gris dc-tr") + pale(p.a + 120, "dc-gris dc-tr") + pale(p.a + 240, "dc-gris dc-tr") + pale(p.a, "dc-blanc dc-tr") + Ce(O[0], O[1], 15, "dc-lagonf dc-tr") + tourne(O[0], O[1], 62, p.a + 30, p.a + 88, p.s), points: { O: [...O, -34, 30], A: [...A, 10, 26], B: [...B, 12, 22] }, droites: [p.a, p.a + 90], donnes: [{ pt: "A", a: p.a + 90 * p.s, l: 66, nom: "v_A", c: "v" }] }; },
  consigne: (p) => `La pale tourne autour de O, dans le sens de la flèche. La vitesse de A est tracée. OB = ${p.k === 2 ? "2" : "1,5"} × OA. Trace la vitesse de B, puis celle de O.`,
  vecteurs: (p) => [
    { id: "vB", nom: "v_B", c: "v", quoi: "la vitesse du bout de pale B", pt: "B", a: p.a + 90 * p.s, l: { eg: 66, k: p.k, tol: 0.18 }, mPt: "La vitesse de B se trace à partir de B.", mDir: "B décrit un cercle de centre O. Sa vitesse est perpendiculaire au rayon (OB).", mSens: "Regarde la flèche de rotation : A et B tournent dans le même sens.", mLong: `Même vitesse angulaire pour toute la pale : v = R·ω. B est ${p.k === 2 ? "deux" : "1,5"} fois plus loin que A, il va ${p.k === 2 ? "deux" : "1,5"} fois plus vite.` },
    { id: "vO", nom: "v_O", c: "v", quoi: "la vitesse du centre O", pt: "O", nul: true, mNul: "O est sur l'axe de rotation : il ne bouge pas. Sa vitesse est nulle." }],
  aide: (p, fin) => { const O = [320, 236], B = pol(O[0], O[1], p.a, 184), t = pol(B[0], B[1], p.a + 90 * p.s, 66 * p.k); return { lignes: [[O, B]].concat(fin ? [[O, t]] : []), droits: [[B[0], B[1], p.s > 0 ? p.a + 90 : p.a + 180]] }; },
  fin: () => `Rotation autour d'un axe fixe : vitesse perpendiculaire au rayon, v = R·ω. Les extrémités des vitesses sont alignées avec O : c'est le « triangle des vitesses ».`
});

FIG.push({
  id: "engrenage", serie: "vitesses", niveau: 2, titre: "Deux roues dentées", fiche: "meca-transmission",
  tirer: (R) => ({ s: R.tire([1, -1]), m: R.tire([true, false]) }),
  scene: (p) => { const O1 = [214, 210], O2 = [396, 210]; return { fond: Re(-20, -20, 680, 440, "dc-papier") + quadri(20) + engrenage(O1[0], O1[1], 112, 28, "dc-lagonf", 0) + engrenage(O2[0], O2[1], 70, 18, "dc-soleil", 10) + tourne(O1[0], O1[1], 40, 60, 210, p.s), points: { O1: [...O1, -12, 34], O2: [...O2, -12, 34], I: [326, 210, -26, 36], M: [396, 140, 10, 24], N: [214, 98, -30, 24] }, noms: { O1: "O₁", O2: "O₂" }, droites: [], donnes: [] }; },
  consigne: () => `La roue 1 tourne dans le sens de la flèche et entraîne la roue 2. I est leur point de contact. Trace la vitesse de I, puis de M (en haut de la roue 2), puis de N (en haut de la roue 1).`,
  vecteurs: (p) => [
    { id: "vI", nom: "v_I", c: "v", quoi: "la vitesse du point de contact I", pt: "I", a: 90 * p.s, l: { min: 44 }, mPt: "La vitesse de I se trace à partir de I.", mDir: "I appartient à la roue 1, qui tourne autour de O₁ : sa vitesse est perpendiculaire au rayon (O₁I).", mSens: "Suis la flèche de la roue 1 jusqu'au point I." },
    { id: "vM", nom: "v_M", c: "v", quoi: "la vitesse du point M", pt: "M", a: p.s > 0 ? 0 : 180, l: { eg: "vI", k: 1, tol: 0.2 }, mPt: "La vitesse de M se trace à partir de M.", mDir: "M tourne autour de O₂ : sa vitesse est perpendiculaire à (O₂M).", mSens: "Deux roues extérieures tournent en sens contraires. Pars de la vitesse de I et fais tourner la roue 2.", mLong: "I et M sont sur la même roue, à la même distance de O₂ : même longueur." },
    { id: "vN", nom: "v_N", c: "v", quoi: "la vitesse du point N", pt: "N", a: p.s > 0 ? 180 : 0, l: { eg: "vI", k: 1, tol: 0.2 }, mPt: "La vitesse de N se trace à partir de N.", mDir: "N tourne autour de O₁ : sa vitesse est perpendiculaire à (O₁N).", mSens: "N est sur la roue 1 : suis sa flèche de rotation.", mLong: "I et N sont sur la même roue, à la même distance de O₁ : même longueur." }],
  aide: (p) => ({ lignes: [[[214, 210], [326, 210]], [[396, 210], [326, 210]], [[396, 210], [396, 140]], [[214, 210], [214, 98]]], droits: [[326, 210, p.s > 0 ? 90 : 180], [396, 140, p.s > 0 ? -90 : 180], [214, 98, p.s > 0 ? 180 : -90]] }),
  fin: () => `Au contact, les deux roues ont la même vitesse : R₁·ω₁ = R₂·ω₂. La petite roue tourne donc plus vite, et dans l'autre sens.`
});

FIG.push({
  id: "courant", serie: "vitesses", niveau: 2, titre: "La pirogue dans le courant", fiche: "meca-cinematique",
  tirer: (R) => { const a = R.tire([90, 60, 120, 75]), c = R.tire([0, 180, -20]); return { a, c, le: R.tire([140, 160]), lc: R.tire([80, 100]), m: false }; },
  scene: (p) => { const G = [320, 264]; return { fond: Re(-20, -20, 680, 440, "dc-lagon") + quadri(20, "tr-quadb") + Gr(`translate(${G[0]} ${G[1]}) rotate(${90 - p.a})`, Tr("M0 -84C13 -50 13 50 0 84C-13 50 -13 -50 0 -84Z", "dc-bois dc-tr") + Tr("M8 -28H50M8 30H50", "dc-gros") + Tr("M50 -56C57 -30 57 34 50 56C43 34 43 -30 50 -56Z", "dc-bois2 dc-tr")), points: { G: [...G, -28, 26] }, droites: [], donnes: [{ pt: "G", a: p.a, l: p.le, nom: "v(pirogue/eau)", c: "v" }, { pt: "G", a: p.c, l: p.lc, nom: "v(eau/sol)", c: "v2" }] }; },
  consigne: () => `Vue de dessus. La pirogue rame par rapport à l'eau, et le courant entraîne l'eau. Trace la vitesse de la pirogue <b>par rapport au sol</b>. Le quadrillage t'aide pour la longueur.`,
  vecteurs: (p) => { const x = p.le * Math.cos(rad(p.a)) + p.lc * Math.cos(rad(p.c)), y = p.le * Math.sin(rad(p.a)) + p.lc * Math.sin(rad(p.c)); return [
    { id: "vs", nom: "v(pirogue/sol)", c: "v", quoi: "la vitesse de la pirogue par rapport au sol", pt: "G", a: deg(Math.atan2(y, x)), tol: 6, l: { eg: Math.hypot(x, y), k: 1, tol: 0.12 }, mPt: "Pars de G, comme les deux autres.", mDir: "On ajoute les deux vecteurs. Reporte le courant au bout de la vitesse de la pirogue : l'arrivée donne la réponse.", mSens: "La somme va du départ du premier vecteur à l'arrivée du second.", mLong: "La direction est bonne. Pour la longueur, mets les deux flèches bout à bout et compte les carreaux.", pieges: [{ a: p.a, t: "C'est la direction de la pirogue par rapport à l'eau. Vue du sol, le courant la fait dériver." }] }]; },
  aide: (p) => { const A = pol(320, 264, p.a, p.le), B = pol(A[0], A[1], p.c, p.lc), C = pol(320, 264, p.c, p.lc); return { lignes: [[A, B], [C, B]] }; },
  fin: () => `Composition des vitesses : ${v("v")}<sub>pirogue/sol</sub> = ${v("v")}<sub>pirogue/eau</sub> + ${v("v")}<sub>eau/sol</sub>. On additionne des vecteurs, pas des nombres. Pour arriver en face, il faut viser contre le courant.`
});

FIG.push({
  id: "virage", serie: "vitesses", niveau: 2, titre: "Le virage autour de la bouée", fiche: "phy-newton",
  tirer: (R) => ({ a: R.tire([20, 50, 130, 155, 215]), s: R.tire([1, -1]), m: false }),
  scene: (p) => { const O = [320, 204], r = 132, G = pol(O[0], O[1], p.a, r); return { fond: Re(-20, -20, 680, 440, "dc-lagon") + Tr(vagues(70, 10, 640, 80, 4) + vagues(330, -10, 640, 80, 4), "dc-vague") + Ce(O[0], O[1], r, "tr-traj") + Ce(O[0], O[1], 13, "dc-aile dc-tr") + tourne(O[0], O[1], 158, p.a + 162, p.a + 198, p.s) + Gr(`translate(${n1(G[0])} ${n1(G[1])}) rotate(${-p.a})`, Tr("M0 -56C10 -34 10 34 0 56C-10 34 -10 -34 0 -56Z", "dc-bois dc-tr")), points: { G: [...G, 16, -14], O: [...O, -8, 38] }, droites: [p.a, p.a + 90] }; },
  consigne: () => `Vue de dessus. La pirogue tourne autour de la bouée O, à vitesse <b>constante</b>, sur le cercle en pointillé et dans le sens de la flèche. Trace sa vitesse, puis son accélération.`,
  vecteurs: (p) => [
    { id: "v", nom: "v", c: "v", quoi: "la vitesse", pt: "G", a: p.a + 90 * p.s, mPt: "La vitesse du centre de la pirogue se trace à partir de G.", mDir: "La vitesse est tangente à la trajectoire : perpendiculaire au rayon (OG).", mSens: "Suis la flèche : elle donne le sens du mouvement." },
    { id: "a", nom: "a", c: "ac", quoi: "l'accélération", pt: "G", a: p.a + 180, mPt: "L'accélération se trace aussi à partir de G.", mDir: "La vitesse garde sa valeur, mais elle change de direction. Dans un mouvement circulaire uniforme, l'accélération est sur le rayon.", mSens: "L'accélération pointe vers le centre du virage : c'est de ce côté que la vitesse tourne.", pieges: [{ a: p.a, t: "Vers l'extérieur ? C'est ce que tu ressens dans un virage. Mais la pirogue tourne vers O : son accélération aussi." }, { a: p.a + 90 * p.s, t: "Une accélération dans le sens de la vitesse ferait accélérer la pirogue. Ici, la vitesse est constante." }] }],
  aide: (p) => { const G = pol(320, 204, p.a, 132); return { lignes: [[[320, 204], G]], droits: [[G[0], G[1], p.s > 0 ? p.a + 90 : p.a + 180]] }; },
  fin: () => `Tourner, c'est accélérer, même à vitesse constante. a = ${`<span class="frac"><span class="nu">v²</span><span class="sr"> sur </span><span class="de">R</span></span>`}, dirigée vers le centre. Une force dans cette direction est donc nécessaire : ici, celle de l'eau sur la coque.`
});

FIG.push({
  id: "lancer", serie: "vitesses", niveau: 3, titre: "Le ballon en l'air", fiche: "phy-newton",
  tirer: (R) => ({ m: R.tire([true, false]) }),
  scene: () => { const f = (x) => n1(84 + 0.0058 * (x - 320) * (x - 320)); let d = `M96 ${f(96)}`; for (let x = 108; x <= 544; x += 12) d += `L${x} ${f(x)}`; const b = (x, c) => Ce(x, f(x), 17, c + " dc-tr") + Tr(`M${x - 17} ${f(x)}H${x + 17}M${x} ${f(x) - 17}V${f(x) + 17}`, "dc-fin"); return { fond: ciel(400) + sol(384, "dc-terre") + Tr(d, "tr-traj") + `<g opacity=".45">${b(150, "dc-aile")}</g>` + b(320, "dc-aile") + b(470, "dc-aile"), points: { S: [320, 84, -8, -28], B: [470, f(470), 24, -8] }, droites: [deg(Math.atan(-0.0116 * 150)), 90 + deg(Math.atan(-0.0116 * 150))] }; },
  consigne: () => `Un ballon est lancé de la gauche vers la droite. On néglige l'air. S est le point le plus haut. Trace la vitesse et l'accélération en S, puis la vitesse en B.`,
  consigneM: () => `Un ballon est lancé de la droite vers la gauche. On néglige l'air. S est le point le plus haut. Trace la vitesse et l'accélération en S, puis la vitesse en B.`,
  vecteurs: () => [
    { id: "vS", nom: "v_S", c: "v", quoi: "la vitesse en S", pt: "S", a: 0, mPt: "On demande la vitesse au point S.", mDir: "La vitesse est tangente à la trajectoire. Au sommet, la courbe est horizontale.", mSens: "Le ballon continue d'avancer.", mNul: "Au sommet, le ballon ne monte plus, mais il avance toujours : sa vitesse n'est pas nulle." },
    { id: "aS", nom: "a_S", c: "ac", quoi: "l'accélération en S", pt: "S", a: -90, mPt: "On demande l'accélération au point S.", mDir: "Une seule force agit, le poids. La 2e loi de Newton donne a = g : l'accélération est verticale.", mSens: "Comme le poids, elle pointe vers le bas.", mNul: "Le poids agit tout le temps, au sommet aussi : l'accélération n'est jamais nulle.", pieges: [{ a: 0, t: "Dans le sens du mouvement ? Aucune force ne pousse le ballon vers l'avant : il n'y a que le poids." }] },
    { id: "vB", nom: "v_B", c: "v", quoi: "la vitesse en B", pt: "B", a: deg(Math.atan(-0.0116 * 150)), l: { sup: "vS" }, mPt: "On demande la vitesse au point B.", mDir: "La vitesse est tangente à la trajectoire au point B.", mSens: "Le ballon redescend.", mLong: "En descendant, le ballon va de plus en plus vite : cette flèche est plus longue que celle de S.", pieges: [{ a: -90, t: "Le ballon descend, mais il avance aussi : sa vitesse suit la courbe." }] }],
  suite: () => [[150, 251.6], [470, 214.5]].map(([x, y]) => ({ x, y, a: -90, l: 84, nom: "a" })),
  fin: () => `Sans l'air, une seule force : le poids. L'accélération est la même partout, ${v("a")} = ${v("g")}. La vitesse, elle, change tout le temps et reste tangente à la trajectoire.`
});

FIG.push({
  id: "bielle", serie: "vitesses", niveau: 3, titre: "Bielle et manivelle", fiche: "meca-cinematique",
  tirer: (R) => ({ t: R.tire([48, 62, 118, 132]), s: R.tire([1, -1]), m: R.tire([true, false]) }),
  scene: (p) => { const O = [170, 236], r = 92, L = 268, A = pol(O[0], O[1], p.t, r), B = [A[0] + Math.sqrt(L * L - (O[1] - A[1]) ** 2), O[1]]; return { fond: Re(-20, -20, 680, 440, "dc-papier") + quadri(20) + Ce(O[0], O[1], r, "tr-traj") + Tr("M330 198H620M330 274H620", "dc-gros3") + Re(B[0] - 34, 202, 68, 68, "dc-gris dc-tr", 4) + Tr(`M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}`, "tr-bielle") + Tr(`M${O[0]} ${O[1]}L${n1(A[0])} ${n1(A[1])}`, "tr-maniv") + Ce(O[0], O[1], 11, "dc-soleil dc-tr") + Ce(A[0], A[1], 9, "dc-soleil dc-tr") + Ce(B[0], B[1], 9, "dc-soleil dc-tr") + tourne(O[0], O[1], 114, p.t + 30, p.t + 76, p.s), points: { O: [...O, -8, 40], A: [...A, -8, -20], B: [...B, 14, -44] }, droites: [p.t, p.t + 90, angle(A, B)] }; },
  consigne: () => `La manivelle (OA) tourne autour de O dans le sens de la flèche. La bielle (AB) entraîne le piston, qui coulisse entre deux guides horizontaux. Trace la vitesse de A, puis celle de B.`,
  vecteurs: (p) => [
    { id: "vA", nom: "v_A", c: "v", quoi: "la vitesse de A", pt: "A", a: p.t + 90 * p.s, mPt: "La vitesse de A se trace à partir de A.", mDir: "A tourne autour de O : sa vitesse est perpendiculaire à la manivelle (OA).", mSens: "Suis la flèche de rotation de la manivelle." },
    { id: "vB", nom: "v_B", c: "v", quoi: "la vitesse du piston, en B", pt: "B", a: p.s > 0 ? 180 : 0, mPt: "La vitesse du piston se trace à partir de B.", mDir: "Les guides sont horizontaux : le piston ne peut aller que dans cette direction.", mSens: "La bielle a une longueur fixe. Regarde de quel côté A emmène le piston : A est au-dessus de l'axe et tourne.", pieges: [{ a: p.t + 90 * p.s, t: "C'est la direction de la vitesse de A. Le piston, lui, est guidé : il coulisse à l'horizontale." }] }],
  aide: (p) => { const A = pol(170, 236, p.t, 92); return { lignes: [[[170, 236], A], [[340, 236], [620, 236]]], droits: [[A[0], A[1], p.s > 0 ? p.t + 90 : p.t + 180]] }; },
  fin: () => `Chaque liaison impose une direction : cercle pour la manivelle, droite pour le piston. La bielle, elle, a un mouvement plan général : ses points ont tous des vitesses différentes.`
});
})(window.SIP);
