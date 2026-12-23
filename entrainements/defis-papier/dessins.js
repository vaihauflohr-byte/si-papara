/* =====================================================================
   SI Papara — Seconde : les dessins des défis sans ordinateur (22 décembre 2026)
   Au trait, avec des gris : ils restent lisibles une fois photocopiés en noir et blanc. Aucune couleur ne porte
   seule une information. Échelle : 4 unités = 1 mm sur la feuille, donc un texte de 14 fait 10 points.
     DP.dessins["tour-mission"]() → "<svg…>"
   Styles des traits (.t trait, .tf trait fin, .tp pointillé, .b blanc, .g1 à .g3 gris…) : papier.css
   ===================================================================== */
window.DP = window.DP || {};
(function (DP) {
"use strict";
const n1 = (v) => Math.round(v * 10) / 10;
const P = (d, c) => `<path d="${d}" class="${c}"/>`;
const R = (x, y, w, h, c, r) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ""} class="${c}"/>`;
const C = (x, y, r, c) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${r}" class="${c}"/>`;
const E = (x, y, a, b, c) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${a}" ry="${b}" class="${c}"/>`;
const L = (a, b, c, d, k) => P(`M${n1(a)} ${n1(b)}L${n1(c)} ${n1(d)}`, k);
const T = (x, y, t, c, a) => `<text x="${n1(x)}" y="${n1(y)}" class="${c || "tx"}" text-anchor="${a || "middle"}">${t}</text>`;
const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
const svg = (w, h, alt, s, y0) => `<svg viewBox="0 ${y0 || 0} ${w} ${h - (y0 || 0)}" role="img" aria-label="${alt}">${s}</svg>`;   // y0 : on coupe le vide du haut
// une flèche : le trait s'arrête au pied de la pointe
function fl(a, b, c, d, k, t) { const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, h = t || 9, x = c - u * h, y = d - v * h, w = h * 0.45;
  return L(a, b, x, y, k || "al") + P(`M${n1(c)} ${n1(d)}L${n1(x - v * w)} ${n1(y + u * w)}L${n1(x + v * w)} ${n1(y - u * w)}Z`, (k || "al") === "al" ? "a" : "n"); }
// une cote : trait fin, deux pointes, la valeur sur fond blanc
function cote(a, b, c, d, t, o) { o = o || {}; const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, p = (x, y, s) => P(`M${n1(x)} ${n1(y)}l${n1(s * u * 8 - v * 3)} ${n1(s * v * 8 + u * 3)}l${n1(v * 6)} ${n1(-u * 6)}Z`, "n");
  return L(a, b, c, d, "tf") + p(a, b, 1) + p(c, d, -1) + (t ? T((a + c) / 2 + (o.dx || 0), (b + d) / 2 + (o.dy == null ? -6 : o.dy), t, "tx tb ha", o.a) : ""); }

/* ---------- des morceaux qui reviennent ---------- */
const palmier = (x, y, s, pen) => G(`translate(${x} ${y}) scale(${s})`, P("M-3 0C-2 -20 3 -40 14 -58L20 -56C10 -38 6 -20 6 0Z", "g3") + G("translate(17 -58)", (pen ? [[-18, 0.8], [6, 1.1], [26, 1.15], [48, 1], [74, 0.8]] : [[-160, 0.9], [-128, 0.9], [-60, 1], [-24, 1.1], [14, 1]]).map(([a, k]) => G(`rotate(${a}) scale(${k})`, P("M0 0C12 -13 32 -14 46 -3C32 -5 14 -3 0 0Z", "g2"))).join("") + C(0, 2, 3.6, "n")));
const vague = (x, y, n) => P(`M${x} ${y}` + "q6 -6 12 0t12 0".repeat(n), "tf");
const nuage = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, P("M-26 10a12 12 0 0 1 4 -23a17 17 0 0 1 32 -3a13 13 0 0 1 10 26Z", "b"));
const rafale = (x, y, l) => P(`M${x} ${y}h${l}c14 0 14 -17 2 -17c-7 0 -9 8 -3 10`, "al") + P(`M${x + 12} ${y + 12}h${l - 22}`, "al");
// un tube de papier entre deux points, avec sa largeur
function tube(a, b, c, d, w, k) { const l = Math.hypot(c - a, d - b), u = (c - a) / l, v = (d - b) / l, h = w / 2; return P(`M${n1(a - v * h)} ${n1(b + u * h)}L${n1(c - v * h)} ${n1(d + u * h)}L${n1(c + v * h)} ${n1(d - u * h)}L${n1(a + v * h)} ${n1(b - u * h)}Z`, k || "b"); }
// un spaghetti (ou un faisceau) : un trait épais bordé de noir
const spa = (a, b, c, d, w) => L(a, b, c, d, "sp0") .replace("/>", ` style="stroke-width:${(w || 3) + 1.8}"/>`) + L(a, b, c, d, "sp1").replace("/>", ` style="stroke-width:${w || 3}"/>`);
const bague = (x, y, a, w) => G(`translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})`, R(-3.5, -(w || 5), 7, 2 * (w || 5), "n", 1.5));
// un nœud d'adhésif
const noeud = (x, y) => C(x, y, 4.6, "g3");
const paquet = (x, y, s) => G(`translate(${x} ${y}) scale(${s || 1})`, R(-20, -14, 40, 14, "g2", 2) + P("M-20 -9.500h40M-20 -5h40", "tf") + P("M-4 -14v14M4 -14v14", "tf"));
const cahiers = (x, y, n, w) => { let s = ""; w = w || 84; for (let i = 0; i < n; i++) { const b = y - i * 8; s += P(`M${x - w / 2} ${b - 8}l16 -10h${w - 8}l-8 10Z`, i === n - 1 ? "b" : "b") + P(`M${x + w / 2} ${b - 8}l8 -10v8l-8 10Z`, "g3") + R(x - w / 2, b - 8, w, 8, i % 2 ? "g1" : "g2"); } return s; };
// un ventilateur vu de trois quarts, qui souffle vers la gauche
const ventilo = (x, y) => G(`translate(${x} ${y})`, P("M-4 0h34l-5 -10h-24Z", "g3") + P("M9 -10V-52h8V-10Z", "g2") + E(8, -84, 15, 34, "b") + E(8, -84, 9, 24, "g1") + P("M8 -84C2 -98 4 -108 8 -107C13 -106 13 -96 8 -84C14 -74 13 -62 8 -61C3 -61 3 -72 8 -84Z", "g3") + C(8, -84, 4, "n") + P("M20 -100c10 4 12 28 0 34Z", "g3"));
// un personnage simple, le bras levé
function eleve(x, y, h, bras) { const k = h / 130; return G(`translate(${x} ${y}) scale(${k})`, P("M-13 0L-9 -52H9L13 0H4L0 -40L-4 0Z", "g3") + P("M-14 -50C-16 -76 -14 -92 -8 -96H8C14 -92 16 -76 14 -50Z", "g1") + (bras || "") + C(0, -112, 14, "b") + P("M-14 -114C-15 -130 15 -130 14 -114C6 -121 -6 -121 -14 -114Z", "n")); }
const doigt = (x, y) => G(`translate(${x} ${y})`, P("M34 -57h26v18H34Z", "g1") + P("M-7.500 -30V-8a7.500 7.500 0 0 0 15 0V-30H28a8 8 0 0 0 8 -8V-52a8 8 0 0 0 -8 -8H4a11.500 11.500 0 0 0 -11.500 11.500Z", "b") + P("M7.500 -30V-42M17 -30v-11M26.500 -31v-10", "tf") + P("M-3.500 -8a3.500 3.500 0 0 0 7 0V-12a3.500 3.500 0 0 0 -7 0Z", "g1"));

const D = (DP.dessins = {});

/* =================================================================== LA TOUR ANTICYCLONE */
const mat = (x, y, h, o) => {        // un mât de tubes emboîtés sur trois pieds ; y = le sol, h = la hauteur
  o = o || {}; const w = o.w || 9, y0 = y - h * 0.32, j = [0, 0.36, 0.7].map((k) => y0 - k * (h * 0.68));
  return tube(x, y0 + 4, x - h * 0.26, y, w * 0.86, "g1") + tube(x, y0 + 4, x + h * 0.26, y, w * 0.86, "g1") + tube(x, y0 + 6, x + h * 0.05, y + h * 0.035, w * 0.86, "b") + tube(x, y0 + 8, x, y - h, w, "b") + j.map((v) => R(x - w / 2 - 1.5, v - 3, w + 3, 6, "g3", 1)).join(""); };
D["tour-mission"] = () => svg(340, 252, "Une île après un cyclone : une tour en papier porte l'antenne radio, dans le vent",
  P("M0 218C44 206 74 210 112 198C150 188 206 190 242 202C282 212 312 214 340 218V252H0Z", "g1") + vague(8, 236, 5) + vague(196, 240, 5) + vague(118, 246, 2) + nuage(292, 52, 1.1) + nuage(44, 44, 0.95)
  + palmier(58, 210, 0.98, 1) + palmier(276, 210, 0.86, 1) + mat(170, 194, 128)
  + paquet(170, 66, 0.9) + P("M170 53V30", "t") + C(170, 28, 3.5, "n") + P("M160 37a13 13 0 0 1 0 -18M180 37a13 13 0 0 0 0 -18M151 43a24 24 0 0 1 0 -30M189 43a24 24 0 0 0 0 -30", "tf")
  + rafale(16, 96, 62) + rafale(30, 130, 40) + rafale(214, 104, 50) + rafale(222, 150, 30));

// l'expérience : la même feuille, trois formes
D["tour-formes"] = () => { const y = 188, h = 79, b = y - h;          // chaque forme est vue d'un peu plus haut : on voit son dessus
  const s1 = R(56, 74, 113, 79, "b") + R(159, 74, 10, 79, "g2") + cote(32, 74, 32, 153, "21 cm", { dy: 5 }) + T(107, 110, "une feuille", "tx") + T(107, 127, "couchée", "tx") + P("M164 158v14h14", "tf") + T(182, 177, "2 cm collés", "tx", "start") + fl(188, 114, 226, 114, "al", 11);
  const coin = (x, d, k, tri) => P(`M${x - d} ${b - k}L${x} ${b + k}V${y}L${x - d} ${y - 2 * k}Z`, "b") + P(`M${x + d} ${b - k}L${x} ${b + k}V${y}L${x + d} ${y - 2 * k}Z`, "g1") + P(tri ? `M${x - d} ${b - k}H${x + d}L${x} ${b + k}Z` : `M${x - d} ${b - k}L${x} ${b - 3 * k}L${x + d} ${b - k}L${x} ${b + k}Z`, "g3");
  const tub = (x) => P(`M${x - 18} ${b}V${y - 7}a18 7 0 0 0 36 0V${b}Z`, "b") + E(x, b, 18, 7, "g3");
  const f = [[312, (x) => coin(x, 20, 6, 1), "triangle", "3 faces de 9 cm"], [470, (x) => coin(x, 20, 5, 0), "carré", "4 faces de 7 cm"], [628, tub, "tube", "sans pli"]].map(([x, k, t, u]) => L(x - 58, y + 2, x + 66, y + 2, "tf") + k(x) + cahiers(x, b - 40, 2) + fl(x, b - 38, x, b - 15, "al", 10) + T(x, y + 21, t, "tx tb") + T(x, y + 38, u, "tx")).join("");
  return svg(744, 232, "Une feuille couchée, pliée en triangle, pliée en carré, roulée en tube ; des cahiers posés dessus un par un", s1 + f + T(684, 24, "un cahier", "tx", "start") + T(684, 41, "à la fois", "tx", "start"), 11); };

// deux tours penchées pareil : le fil à plomb
D["tour-penche"] = () => { const y = 172, a = 16, tour = (x, dem, hg, corps, nom) => { const px = x + dem, r = (a * Math.PI) / 180, dx = -dem, gx = px + dx * Math.cos(r) + hg * Math.sin(r), gy = y + dx * Math.sin(r) - hg * Math.cos(r);
    return G(`rotate(${a} ${px} ${y})`, corps(x)) + P(`M${n1(gx)} ${n1(gy)}V${y - 7}`, "tp") + P(`M${n1(gx - 5)} ${y - 9}h10l-5 9Z`, "n") + C(gx, gy, 6.5, "b") + C(gx, gy, 2.6, "n") + T(x, y + 25, nom, "tx tb gd"); };
  const etroite = (x) => R(x - 5, y - 132, 10, 127, "b") + R(x - 12, y - 6, 24, 6, "g3") + paquet(x, y - 132, 0.8);
  const large = (x) => tube(x, y - 56, x - 46, y - 3, 8, "g1") + tube(x, y - 56, x + 46, y - 3, 8, "g1") + R(x - 5, y - 132, 10, 90, "b") + R(x - 50, y - 6, 100, 6, "g3") + paquet(x, y - 132, 0.8);
  return svg(372, 204, "Deux tours penchées du même angle par le vent, chacune avec un fil à plomb accroché en son milieu : A a un pied étroit, B un pied large",
    R(0, y, 372, 5, "s2") + L(0, y, 372, y, "t") + tour(92, 12, 88, etroite, "A") + tour(262, 50, 76, large, "B") + rafale(8, 66, 36) + rafale(158, 66, 36)); };

// quatre coups de main
D["tour-rouler"] = () => svg(176, 112, "Une feuille roulée serrée autour d'un crayon", R(70, 22, 92, 72, "b") + R(56, 6, 10, 98, "g3", 1) + P("M56 6l5 -6l5 6Z", "b") + R(48, 22, 26, 72, "g1", 3) + P("M56 22V94M66 22V94", "tf") + P("M40 58H14M24 48L14 58L24 68", "al") + T(116, 62, "la feuille", "tx") + T(20, 92, "serré", "tx"));
D["tour-emboiter"] = () => svg(176, 112, "Un tube glissé de 3 cm dans un autre, avec un tour d'adhésif", R(6, 46, 92, 24, "b") + E(98, 58, 5, 12, "g2") + P("M66 50H98M66 66H98M66 50V66", "tp") + R(98, 50, 72, 16, "g1") + E(170, 58, 3.4, 8, "g3") + R(92, 43, 10, 30, "n", 2) + cote(66, 86, 98, 86, "3 cm", { dy: 19 }) + L(66, 72, 66, 90, "tf") + L(98, 74, 98, 90, "tf") + T(97, 34, "un tour d'adhésif", "tx"));
D["tour-base"] = () => svg(176, 112, "Un mât sur trois pieds écartés", E(88, 90, 68, 15, "s1") + E(88, 90, 68, 15, "tp") + tube(88, 36, 24, 88, 8, "g1") + tube(88, 36, 152, 88, 8, "g1") + tube(88, 36, 98, 102, 8, "b") + tube(88, 42, 88, 4, 9, "b") + R(82, 32, 12, 9, "g3", 1));
D["tour-barre"] = () => svg(176, 112, "Une barre penchée forme un triangle avec le mât et le pied", P("M62 98L62 42L128 98Z", "or") + tube(62, 100, 62, 4, 9, "b") + tube(20, 98, 156, 98, 9, "b") + tube(62, 42, 128, 96, 9, "g2") + [[62, 98], [62, 42], [128, 97]].map((p) => noeud(p[0], p[1])).join(""));
D["tour-essai"] = () => svg(372, 232, "L'essai : la hauteur du sol au sommet, 100 g en haut, un ventilateur à 2 m", R(0, 206, 372, 5, "s2") + L(0, 206, 372, 206, "t") + mat(118, 202, 158) + paquet(118, 44, 0.95) + T(118, 22, "100 g", "tx tb") + cote(34, 44, 34, 205, "1 m", { dy: 0 }) + T(34, 141, "ou plus", "tx ha") + L(26, 44, 96, 44, "tp") + ventilo(320, 206) + [[288, 104], [280, 122], [288, 140]].map((p) => fl(p[0], p[1], p[0] - 62, p[1], "al", 10)).join("") + cote(118, 222, 326, 222, "2 m", { dy: 5 }));

/* =================================================================== LA PASSERELLE DE LA VALLÉE */
D["pont-mission"] = () => svg(340, 252, "Une vallée : une passerelle en triangles franchit la rivière, un marcheur la traverse",
  P("M0 132L36 74L62 104L104 40L142 96L176 62L214 108L252 50L296 100L340 70V170H0Z", "s1") + P("M0 132L36 74L62 104L104 40L142 96L176 62L214 108L252 50L296 100L340 70", "tf") + nuage(196, 26, 0.9)
  + P("M88 212H252L244 252H96Z", "g1") + P("M0 128H74L96 252H0Z", "g2") + P("M340 128H266L244 252H340Z", "g2") + vague(104, 222, 3) + vague(182, 228, 2) + vague(132, 238, 4)
  + palmier(26, 128, 0.72) + palmier(300, 128, 0.7)
  + [[66, 124], [118, 124], [170, 124], [222, 124]].map(([x, y]) => spa(x, y, x + 26, y + 40, 4) + spa(x + 26, y + 40, x + 52, y, 4)).join("") + spa(92, 164, 248, 164, 4) + spa(60, 124, 280, 124, 5) + [66, 118, 170, 222, 274].map((x) => noeud(x, 124)).join("") + [92, 144, 196, 248].map((x) => noeud(x, 164)).join("")
  + G("translate(148 121)", P("M-7 0L-1 -20L6 0M-1 -20V-38", "gros") + P("M-1 -34L9 -25L17 -29", "gros") + R(-12, -40, 10, 17, "g3", 3) + C(0, -46, 7, "b") + P("M17 -36V0", "t") + P("M-8 -49h17c-3 -7 -13 -7 -17 0Z", "n")));

// l'expérience : un spaghetti debout sur une balance
D["pont-balance"] = () => { const y = 208, bal = (x, L0, f, nom) => { const pl = y - 34, h = L0 * 4.2, top = pl - h;
    return P(`M${x - 58} ${y}l8 -26h100l8 26Z`, "g2") + R(x - 25, y - 21, 50, 17, "b", 2) + T(x + 16, y - 8, "g", "tx") + P(`M${x - 19} ${y - 9}h24`, "tp") + R(x - 48, pl, 96, 7, "g3", 2) + P(`M${x} ${pl}Q${x + f * 2} ${(pl + top) / 2} ${x} ${top}`, "sp0") + P(`M${x} ${pl}Q${x + f * 2} ${(pl + top) / 2} ${x} ${top}`, "sp1") + R(x - 13, top - 9, 26, 9, "g1", 2) + doigt(x, top - 9) + cote(x - 34, top, x - 34, pl, "", {}) + T(x - 42, (top + pl) / 2 + 5, nom, "tx tb ha", "end"); };
  return svg(744, 214, "Un spaghetti debout sur une balance de cuisine, un doigt appuie dessus avec une gomme : trois longueurs, 24, 12 et 6 centimètres", L(20, y, 724, y, "t") + bal(130, 24, 13, "24 cm") + bal(424, 12, 8, "12 cm") + bal(650, 6, 4, "6 cm") + T(222, 66, "une gomme sous le doigt", "tx", "start") + P("M218 62C196 60 170 60 148 66", "tf") + T(222, 108, "Lisez la masse", "tx", "start") + T(222, 125, "au moment où il plie.", "tx", "start") + P("M218 114C200 114 180 116 152 120", "tf")); };
D["pont-formes"] = () => { const c = (x, y, s) => spa(x, y, x + s, y, 3) + spa(x + s, y, x + s, y + s, 3) + spa(x + s, y + s, x, y + s, 3) + spa(x, y + s, x, y, 3) + [[0, 0], [s, 0], [s, s], [0, s]].map((p) => noeud(x + p[0], y + p[1])).join("");
  const t = (x, y, s) => spa(x, y + s, x + s, y + s, 3) + spa(x + s, y + s, x + s / 2, y + s * 0.13, 3) + spa(x + s / 2, y + s * 0.13, x, y + s, 3) + [[0, s], [s, s], [s / 2, s * 0.13]].map((p) => noeud(x + p[0], y + p[1])).join("");
  return svg(372, 176, "Un carré et un triangle en spaghettis, poussés sur le coin du haut ; à droite, deux cadres vides pour dessiner ce que l'on voit",
    T(100, 13, "Poussez le coin du haut", "tx tb") + T(290, 13, "Dessinez-les après", "tx tb") + c(76, 26, 54) + fl(28, 28, 66, 28, "al", 10) + t(76, 106, 60) + fl(56, 116, 96, 116, "al", 10) + R(214, 22, 152, 66, "tp0", 5) + R(214, 104, 152, 66, "tp0", 5)); };

const treillis = (x, y, l, h, n, w, f) => { const p = l / n, B = (i) => [x + i * p, y + (f || 0) * 4 * (i / n) * (1 - i / n)], H = (i) => { const b = B(i + 0.5); return [b[0], b[1] - h]; }, t = (a, b) => spa(a[0], a[1], b[0], b[1], w), k = (a) => noeud(a[0], a[1]); let s = "", z = "";   // f : de combien le milieu descend
  for (let i = 0; i < n; i++) { s += t(B(i), H(i)) + t(H(i), B(i + 1)) + t(B(i), B(i + 1)) + (i < n - 1 ? t(H(i), H(i + 1)) : ""); z += k(H(i)); } for (let i = 0; i <= n; i++) z += k(B(i)); return s + z; };
D["pont-faisceau"] = () => svg(176, 112, "Trois spaghettis attachés ensemble tous les 4 cm", [42, 48, 54].map((y) => spa(10, y, 128, y, 4)).join("") + [28, 69, 110].map((x) => bague(x, 48, 0, 11)).join("") + cote(28, 76, 69, 76, "4 cm", { dy: 19 }) + L(28, 62, 28, 80, "tf") + L(69, 62, 69, 80, "tf") + C(154, 48, 17, "b") + [[148, 44], [160, 44], [154, 54.5]].map((p) => C(p[0], p[1], 5.6, "or")).join("") + T(88, 22, "3 brins, bien serrés", "tx"));
D["pont-raccord"] = () => svg(176, 112, "Deux spaghettis qui se croisent sur 5 cm, deux tours d'adhésif", spa(4, 46, 114, 46, 4.5) + spa(62, 53, 172, 53, 4.5) + bague(72, 49.5, 0, 9) + bague(104, 49.5, 0, 9) + cote(62, 76, 114, 76, "5 cm", { dy: 19 }) + L(62, 58, 62, 80, "tf") + L(114, 54, 114, 80, "tf"));
D["pont-triangles"] = () => svg(176, 112, "Un côté du pont : une suite de triangles", R(0, 90, 20, 9, "g3") + R(156, 90, 20, 9, "g3") + treillis(12, 84, 152, 46, 4, 3.4) + cote(20, 104, 156, 104, "30 cm", { dy: 5 }));
D["pont-cotes"] = () => { const p = [[12, 94], [48, 94], [84, 94], [120, 94]], q = [[30, 60], [66, 60], [102, 60]], dx = 42, dy = -34, A = (a, b) => { const m = (z) => [z[0] + a, z[1] + b], t = (u, v, w) => { const i = m(u), j = m(v); return spa(i[0], i[1], j[0], j[1], w || 2.8); }; let s = t(p[0], p[3]) + t(q[0], q[2]); for (let i = 0; i < 3; i++) s += t(p[i], q[i]) + t(q[i], p[i + 1]); return s; }, tr = (z) => spa(z[0], z[1], z[0] + dx, z[1] + dy, 2.2);
  return svg(176, 112, "Deux côtés identiques, reliés par des traverses", A(dx, dy) + p.map(tr).join("") + q.map(tr).join("") + A(0, 0) + p.concat(q).map((z) => C(z[0], z[1], 3.4, "g3")).join("")); };
D["pont-essai"] = () => { const y = 66, f = 13; return svg(372, 236, "L'essai : le pont posé entre deux tables écartées de 30 cm, une bouteille d'eau accrochée au milieu ; il descend de 2 cm au plus",
    R(0, y, 92, 9, "g3") + R(12, y + 9, 9, 148, "g2") + R(280, y, 92, 9, "g3") + R(351, y + 9, 9, 148, "g2") + L(0, 224, 372, 224, "t")
    + L(74, y - 3, 298, y - 3, "tp0") + treillis(74, y - 3, 224, 34, 6, 3.4, f) + cote(92, y + 34, 280, y + 34, "", {}) + T(130, y + 39, "30 cm", "tx tb ha")
    + P(`M186 ${y - 3 + f}V126`, "t") + P("M176 134v-8h20v8c10 6 14 14 14 24v40a5 5 0 0 1 -5 5h-38a5 5 0 0 1 -5 -5v-40c0 -10 4 -18 14 -24Z", "b") + P("M163 174h46v24a4 4 0 0 1 -4 4h-38a4 4 0 0 1 -4 -4Z", "s2") + L(162, 174, 210, 174, "tf") + T(220, 160, "0,5 L d'eau", "tx", "start") + T(220, 177, "= 500 g", "tx tb", "start") + P("M142 224v-13h88v13", "t") + T(240, 218, "un carton", "tx", "start")
    + P(`M207 ${y - 11}v8M207 ${y + 20}v-8`, "t") + P(`M207 ${y - 3}l-3 -7h6ZM207 ${y + 12}l-3 7h6Z`, "n") + P(`M212 ${y + 17}C230 ${y + 24} 236 ${y + 24} 246 ${y + 21}`, "tf") + T(250, y + 25, "2 cm au plus", "tx ha", "start")); };

/* =================================================================== LE COLIS DU CIEL */
const colis = (x, y, s) => G(`translate(${x} ${y}) scale(${s || 1})`, R(-12, -10, 24, 20, "g2", 2) + P("M-12 -2h24M-3 -10v20M3 -10v20", "tf"));
const parachute = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, P("M-52 0C-46 -44 46 -44 52 0C42 -9 28 -9 18 0C8 -8 -8 -8 -18 0C-28 -9 -42 -9 -52 0Z", "b") + P("M-18 0C-16 -22 -8 -32 0 -33C8 -32 16 -22 18 0", "tf") + E(0, -32.5, 5, 2, "n") + P("M-52 0L-7 60M-18 0L-3 60M18 0L3 60M52 0L7 60", "tf") + colis(0, 70, 1));
const cible = (x, y, a, b) => E(x, y, a, b, "b") + E(x, y, a * 0.6, b * 0.6, "g2") + E(x, y, a * 0.22, b * 0.22, "n");
D["colis-mission"] = () => svg(340, 252, "Un avion largue un colis sous un parachute au-dessus d'un atoll ; une cible est tracée sur le motu",
  E(170, 214, 164, 34, "g2") + E(170, 210, 118, 21, "g1") + P("M40 210q8 -5 16 0", "tf") + vague(96, 206, 2) + vague(196, 214, 3) + vague(140, 220, 2) + palmier(28, 212, 0.62) + palmier(286, 206, 0.66) + palmier(306, 220, 0.5) + cible(170, 239, 28, 6.5)
  + G("translate(262 46) rotate(-4)", P("M-58 2C-58 -8 -44 -12 -30 -12H34C46 -12 56 -8 62 0C56 6 44 9 32 9H-36C-48 9 -58 8 -58 2Z", "b") + P("M-52 -8L-64 -34H-52L-32 -12Z", "g2") + P("M-8 2L-34 28H-20L22 2Z", "g3") + P("M36 -11C44 -11 50 -7 54 -4H38Z", "n") + [-22, -8, 6, 20].map((x) => R(x, -8, 7, 6, "g1", 1.5)).join("") + P("M66 -14V14", "gros"))
  + P("M206 66C178 72 156 78 144 88", "tp0") + parachute(130, 124, 0.82) + fl(130, 200, 156, 230, "al", 10) + nuage(52, 52, 1));

// l'expérience : trois feuilles, la même masse
D["colis-lacher"] = () => { const y = 222, H = 176, m = y - H; return svg(252, 236, "Un élève lâche une feuille à plat, à la marque 2 mètres sur le mur",
    L(0, y, 252, y, "t") + R(0, y, 252, 5, "s2") + L(232, 8, 232, y, "t") + R(232, 8, 10, y - 8, "s1") + L(204, m, 242, m, "gros") + cote(216, m, 216, y, "2 m", { dx: -4, dy: 4, a: "end" })
    + P(`M104 ${m + 5}l60 -10l24 8l-60 11Z`, "b") + eleve(72, y, 142, P("M7 -92L28 -156L37 -153L20 -84Z", "g1") + C(33, -157, 5.5, "b") + P("M-12 -88L-30 -62L-20 -44L-13 -48L-20 -62L-6 -80Z", "g1") + R(-28, -52, 11, 17, "n", 2)) + fl(146, m + 24, 146, m + 78, "al", 11) + T(24, 196, "chrono", "tx")); };
D["colis-feuilles"] = () => svg(456, 134, "La même feuille à plat, pliée en deux et en boule, vue de dessous, avec sa surface", [[70, 89, 63, "à plat", "624 cm²"], [228, 45, 63, "pliée en deux", "312 cm²"]].map(([x, w, h, t, s]) => R(x - w / 2, 74 - h, w, h, "b") + T(x, 95, t, "tx tb") + T(x, 113, s, "tx")).join("") + L(228 - 22, 13, 228 - 22, 72, "gros") + P("M378 32c8 -7 20 -5 25 4c7 5 7 16 1 22c-5 9 -20 10 -27 3c-9 -3 -11 -18 -5 -23c1 -4 3 -6 6 -6Z", "g1") + P("M382 38l10 6l-4 9l12 3M380 52l8 -2M396 36l-3 8", "tf") + T(388, 95, "en boule", "tx tb") + T(388, 113, "environ 40 cm²", "tx") + T(149, 46, "=", "tx gd") + T(308, 46, "=", "tx gd") + T(149, 66, "5 g", "tx") + T(308, 66, "5 g", "tx"));
D["colis-graphe"] = () => { const x0 = 46, y0 = 202, W = 308, H = 184; let s = ""; for (let i = 0; i <= 14; i++) s += L(x0 + i * 22, y0, x0 + i * 22, y0 - H, i % 2 ? "gr2" : "gr"); for (let i = 0; i <= 10; i++) s += L(x0, y0 - i * 18.4, x0 + W, y0 - i * 18.4, i % 2 ? "gr2" : "gr");
  for (let i = 0; i <= 7; i++) s += T(x0 + i * 44, y0 + 17, i * 100, "tx pt"); for (let i = 0; i <= 5; i++) s += T(x0 - 6, y0 - i * 36.8 + 4.5, ["0", "0,5", "1", "1,5", "2", "2,5"][i], "tx pt", "end");
  return svg(372, 240, "Un quadrillage : la surface en abscisse, la durée de chute en ordonnée", s + fl(x0, y0, x0 + W + 14, y0, "t", 9) + fl(x0, y0, x0, y0 - H - 14, "t", 9) + T(x0 + W / 2, y0 + 34, "Surface (cm²)", "tx tb") + T(x0 + 8, 13, "Durée de la chute (s)", "tx tb ha", "start")); };

D["colis-parachute"] = () => svg(176, 124, "Un parachute carré, un trou au milieu, quatre fils de la même longueur", P("M22 32L98 12L158 30L82 52Z", "b") + E(90, 31.5, 8, 3.6, "n") + P("M22 32L88 102M82 52L88 102M158 30L88 102M98 12L88 102", "tf") + colis(88, 110, 0.95) + T(172, 70, "fils", "tx", "end") + T(172, 86, "égaux", "tx", "end") + T(4, 14, "un petit trou", "tx", "start") + P("M50 18L80 28", "tf"));
D["colis-patron"] = () => svg(176, 124, "Le patron de l'hélicoptère : une bande de 10 cm sur 30 ; on coupe les traits pleins, on plie les pointillés", G("translate(32 0)", R(0, 26, 142, 54, "b") + L(0, 53, 85, 53, "gros") + L(85, 26, 85, 80, "tp") + L(96, 26, 96, 44, "gros") + L(96, 62, 96, 80, "gros") + L(96, 44, 142, 44, "tp") + L(96, 62, 142, 62, "tp") + T(42, 44, "pale", "tx") + T(42, 71, "pale", "tx") + cote(0, 16, 85, 16, "17 cm", { dy: -4 }) + T(120, 18, "queue", "tx") + cote(-10, 26, -10, 80, "")) + G("translate(8 53) rotate(-90)", T(0, 5, "10 cm", "tx tb")) + L(12, 100, 38, 100, "gros") + T(44, 105, "couper", "tx", "start") + L(98, 100, 124, 100, "tp") + T(130, 105, "plier", "tx", "start"));
D["colis-helico"] = () => svg(176, 124, "L'hélicoptère monté : les deux pales pliées de chaque côté, le colis en bas", P("M88 46L18 30L10 42L84 58Z", "b") + P("M88 46L158 30L166 42L92 58Z", "g1") + R(81, 50, 14, 44, "b") + colis(88, 104, 0.9) + P("M40 18C60 6 116 6 136 18", "al") + P("M143 24l-11 -1.500l5.500 -8Z", "a"));
D["colis-cone"] = () => svg(176, 124, "Un cône, la pointe et le colis en bas", P("M30 32L88 100L146 32Z", "g1") + E(88, 32, 58, 15, "g3") + colis(88, 108, 0.85) + fl(160, 60, 160, 104, "al", 10));
D["colis-essai"] = () => { const y = 214, H = 172, m = y - H; return svg(372, 240, "L'essai : lâcher à 2 mètres, au-dessus d'un cercle de 50 centimètres", L(0, y, 372, y, "t") + R(0, y, 372, 5, "s2") + cote(316, m, 316, y - 1, "2 m", { dx: 8, dy: 4, a: "start" }) + L(204, m, 326, m, "tp")
    + cible(200, y - 1, 46, 9) + G(`translate(200 ${m})`, P("M0 0L-46 -10L-52 -2L-3 9Z", "b") + P("M0 0L46 -10L52 -2L3 9Z", "g1") + R(-5, 2, 10, 28, "b") + colis(0, 38, 0.75)) + eleve(118, y, 140, P("M8 -92L62 -146L69 -139L20 -82Z", "g1") + C(68, -145, 5.5, "b") + P("M-12 -88L-30 -62L-20 -44L-13 -48L-20 -62L-6 -80Z", "g1") + R(-28, -52, 11, 17, "n", 2)) + fl(200, m + 58, 200, y - 22, "al", 11) + cote(154, y + 17, 246, y + 17, "", {}) + T(280, y + 21, "50 cm", "tx tb")); };
})(window.DP);
