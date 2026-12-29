/* =====================================================================
   SI Papara — Usine 3D : l'apparence des pièces (27 décembre 2026)
   U.habiller(vue, monde) pose dans la vue 3D les formes de chaque pièce et rend un objet :
     maj(dt)   met les formes à jour d'après l'état de la machine (tapis, lame, voyants, colis…)
     zones     ce qu'on peut toucher : { q, quoi, b: boîte dans le repère de la pièce }
     ancres    où accrocher l'étiquette de chaque borne d'automate : { borne, p: [x, y, z] dans le repère de la pièce }
   Une pièce dont l'automate n'a pas de nouvelles ne bouge pas : tout vient de monde.js.
   ===================================================================== */
(function (SIP) {
"use strict";
const U = SIP.USINE, G3 = SIP.G3, F = G3.Forme, M4 = G3.M4, HT = U.HT, LB = U.LB, Q90 = Math.PI / 2;
const C = (U.TEINTES = { bleu: "#2f588f", alu: "#b7c0c9", gris: "#6d7884", fonce: "#3a434d", noir: "#20252b", bande: "#23292f", clair: "#d3dae1", jaune: "#f2b10a", orange: "#e9720f", rouge: "#d3261b", vert: "#1f9d4c", bleuB: "#2368c4", blanc: "#f5f7f9", carton: "#c0935c", ruban: "#dfc391" });
const pose = (q, x, y, z, ry, rz, o) => { const [X, Z] = U.tr(q, x || 0, z || 0); return M4.pose(X, y || 0, Z, (q.r & 3) * Q90 + (ry || 0), rz || 0, 1, o); };
U.pose = pose;
const lum = (h) => G3.couleur(h);

/* ---------- petits morceaux partagés ---------- */
function rayures(f, x0, x1, y0, y1, z0, z1, n, ax) {                            // bande de danger jaune et noire
  for (let k = 0; k < n; k++) { const t = (k2) => (ax === 2 ? z0 + ((z1 - z0) * k2) / n : x0 + ((x1 - x0) * k2) / n), c = k % 2 ? C.noir : C.jaune; if (ax === 2) f.boite(x0, x1, y0, y1, t(k), t(k + 1), c, { c: 0 }); else f.boite(t(k), t(k + 1), y0, y1, z0, z1, c, { c: 0 }); }
}
function chevron(f, x, y, z, s, sens, couleur) { const e = s * sens, d = z > 0 ? 0.0022 : -0.0022; f.prisme([[x - e, y - s * 0.8], [x + e, y], [x - e, y + s * 0.8]], 2, Math.min(z, z + d), Math.max(z, z + d), couleur); }

const D = {};
D.tapis = (q, W, V) => {
  const L = q.p.L, f = new F();
  for (const c of [-1, 1]) {
    f.boite(0.012, L - 0.012, 0.6, HT - 0.006, c * 0.41 - 0.022, c * 0.41 + 0.022, C.bleu, { c: 0.006, m: 0.22 }); f.boite(0.012, L - 0.012, 0.588, 0.6, c * 0.41 - 0.032, c * 0.41 + 0.032, C.alu, { c: 0.002, m: 0.55 });
    for (let x = 0.5; x < L; x += 1) { chevron(f, x, 0.672, c * 0.4322, 0.036, 1, C.blanc); if (q.p.deux) chevron(f, x - 0.16, 0.672, c * 0.4322, 0.036, -1, C.blanc); }
    for (const [a, b] of U.rives(q, c, W)) {
      f.boite(a, b, HT + 0.082, HT + 0.118, c * 0.42 - 0.011, c * 0.42 + 0.011, C.alu, { c: 0.005, m: 0.6 }); const n = Math.max(1, Math.round((b - a) / 0.7));
      for (let k = 0; k <= n; k++) { const x = a + 0.03 + ((b - a - 0.06) * k) / n; f.boite(x - 0.012, x + 0.012, 0.66, HT + 0.1, c * 0.439 - 0.006, c * 0.439 + 0.006, C.gris, { c: 0.002, m: 0.4 }); }
    }
  }
  const n = Math.max(2, Math.round(L / 1.6) + 1);
  for (let i = 0; i < n; i++) {
    const x = 0.24 + ((L - 0.48) * i) / (n - 1);
    for (const c of [-1, 1]) { f.boite(x - 0.026, x + 0.026, 0.02, 0.592, c * 0.41 - 0.02, c * 0.41 + 0.02, C.gris, { c: 0.004, m: 0.35 }); f.cyl(1, x, 0, c * 0.41, 0.046, 0.02, C.noir, { n: 14 }); }
    f.boite(x - 0.018, x + 0.018, 0.2, 0.236, -0.392, 0.392, C.gris, { c: 0.003, m: 0.35 });
  }
  // le motoréducteur, sous la sortie du tapis
  f.boite(L - 0.56, L - 0.36, 0.36, 0.575, 0.12, 0.3, C.fonce, { c: 0.012, m: 0.3 }); f.cyl(0, L - 0.57, 0.46, 0.21, 0.078, -0.26, C.bleuB, { n: 20, m: 0.3 }); for (let k = 0; k < 6; k++) f.cyl(0, L - 0.6 - k * 0.036, 0.46, 0.21, 0.086, -0.012, C.bleuB, { n: 20, m: 0.3 });
  f.cyl(0, L - 0.83, 0.46, 0.21, 0.07, -0.045, C.noir, { n: 20 }); f.boite(L - 0.74, L - 0.64, 0.53, 0.575, 0.17, 0.25, C.fonce, { c: 0.005 }); for (const x of [0.055, L - 0.055]) f.cyl(2, x, HT - 0.052, -0.41, 0.016, 0.82, C.alu, { n: 10, m: 0.6 });
  const m = pose(q); V.noeud(V.geo(f), { m, q }); const b = V.noeud(V.geo(new F().bande(L, LB, HT, 0.05, C.bande)), { m, q, genre: "tapis" });
  return { maj() { b.d = q.e.u % 64; }, ancres: { av: [L * 0.5, 0.5, 0.44], ar: [L * 0.5 - 0.6, 0.5, 0.44] } };
};

/* les tunnels d'arrivée et de départ : un capot, une bande de danger et un rideau de lanières que le colis écarte */
function tunnel(q, W, V, sens) {
  const f = new F(), x1 = 0.5 * sens, y1 = 1.44, bord = (a, b) => [Math.min(a, b), Math.max(a, b)]; for (const c of [-1, 1]) { const [z0, z1] = bord(c * 0.485, c * 0.515); f.boite(-0.5, 0.5, 0.56, y1, z0, z1, C.clair, { c: 0.006, m: 0.18 }); f.boite(-0.36, 0.36, 0.86, 1.2, ...bord(c * 0.5145, c * 0.517), sens > 0 ? C.bleu : C.vert, { c: 0.002 }); for (const x of [-0.42, 0.42]) f.boite(x - 0.03, x + 0.03, 0, 0.56, z0 - 0.005, z1 + 0.005, C.gris, { c: 0.004, m: 0.35 }); }
  f.boite(-0.5, 0.5, y1, y1 + 0.03, -0.515, 0.515, C.clair, { c: 0.008, m: 0.18 }); f.boite(...bord(-x1, -x1 + 0.03 * sens), HT + 0.012, y1, -0.485, 0.485, C.fonce, { c: 0 }); rayures(f, ...bord(x1 - 0.02 * sens, x1 + 0.004 * sens), 1.34, y1 - 0.002, -0.485, 0.485, 10, 2);
  for (const c of [-1, 1]) f.boite(...bord(x1 - 0.02 * sens, x1 + 0.004 * sens), HT + 0.02, 1.34, ...bord(c * 0.485, c * 0.44), C.jaune, { c: 0 });
  // une grosse flèche sur le capot : ce qui sort, ce qui part
  f.prisme([[0.2, 0], [-0.02, 0.16], [-0.02, -0.16]], 1, y1 + 0.03, y1 + 0.033, C.blanc); f.boite(-0.24, -0.02, y1 + 0.03, y1 + 0.033, -0.07, 0.07, C.blanc, { c: 0 }); V.noeud(V.geo(f), { m: pose(q), q });
  const g = V.geo(new F().boite(-0.003, 0.003, -0.575, 0, -0.07, 0.07, "#46525f", { c: 0.001, m: 0.5 })), L = []; for (let k = 0; k < 6; k++) L.push({ n: V.noeud(g, { m: M4.id(), q }), z: -0.367 + k * 0.1467, a: 0 });
  return { maj(dt) { for (const l of L) { let but = 0; for (const c of W.colis) { const [x, z] = U.loc(q, c.x, c.z); if (Math.abs(z - l.z) > 0.27) continue; const d = x + 0.2 - (x1 - 0.012 * sens); if (d > 0 && d < 0.42) but = Math.max(but, Math.min(1.1, Math.atan2(d, Math.max(0.12, 1.335 - (c.y + c.h))))); } l.a += (but - l.a) * Math.min(1, dt * 14); pose(q, x1 - 0.012 * sens, 1.335, l.z, 0, l.a, l.n.m); } }, ancres: {} };
}
D.arrivee = (q, W, V) => tunnel(q, W, V, 1);
D.depart = (q, W, V) => tunnel(q, W, V, -1);

D.cellule = (q, W, V) => {
  const h = HT + (q.p.h === "haut" ? 0.37 : 0.11), f = new F(), pied = (z, haut) => { f.boite(-0.014, 0.014, 0.6, haut, z - 0.012, z + 0.012, C.alu, { c: 0.003, m: 0.55 }); f.boite(-0.03, 0.03, 0.6, 0.66, z - 0.016, z + 0.016, C.gris, { c: 0.003, m: 0.4 }); };
  pied(-0.468, h + 0.05); f.boite(-0.019, 0.019, h - 0.03, h + 0.034, -0.51, -0.452, C.jaune, { c: 0.005, m: 0.15 }); f.boite(-0.012, 0.012, h - 0.016, h + 0.012, -0.4535, -0.45, C.noir, { c: 0.001, m: 0.9 }); f.cyl(1, 0, h - 0.11, -0.49, 0.006, 0.08, C.noir, { n: 8 });
  if (q.p.mode !== "prox") { pied(0.468, h + 0.05); f.cyl(2, 0, h, 0.4535, 0.034, -0.008, C.rouge, { n: 20, m: 0.6 }); f.cyl(2, 0, h, 0.4535, 0.04, 0.006, C.fonce, { n: 20 }); }
  V.noeud(V.geo(f), { m: pose(q), q }); const led = V.noeud(V.geo(new F().cyl(1, 0, h + 0.034, -0.482, 0.010, 0.010, "#7a4a10", { n: 10 })), { m: pose(q), q, ombre: false, t: [...lum("#ffb020"), 0] });
  const r = V.noeud(V.geo(new F().boite(-0.0035, 0.0035, h - 0.0035, h + 0.0035, 0, 1, "#ff2a1a", { c: 0 })), { genre: "uni", a: 0.62, ombre: false }), a = [0, -0.449];
  return { maj() { const b = !!q.in.b; led.t[3] = led.e = b ? 1 : 0; pose(q, 0, 0, a[1], 0, 0, r.m); const l = Math.max(0.001, q.e.z - a[1]); for (const k of [8, 9, 10]) r.m[k] *= l; }, ancres: { b: [0, h + 0.1, -0.48] } };
};

D.poussoir = (q, W, V) => {
  const f = new F(), y = HT + 0.15; f.boite(-1.42, -0.56, 0.63, 0.67, -0.17, 0.17, C.bleu, { c: 0.006, m: 0.22 }); for (const x of [-1.36, -0.62]) for (const z of [-0.13, 0.13]) { f.boite(x - 0.022, x + 0.022, 0.015, 0.63, z - 0.022, z + 0.022, C.gris, { c: 0.004, m: 0.35 }); f.cyl(1, x, 0, z, 0.04, 0.015, C.noir, { n: 12 }); }
  f.cyl(0, -1.36, y, 0, 0.052, 0.70, C.alu, { n: 24, m: 0.7 }); for (const x of [-1.385, -0.665]) f.boite(x, x + 0.05, y - 0.068, y + 0.068, -0.075, 0.075, C.fonce, { c: 0.006, m: 0.35 }); for (const x of [-1.33, -0.72]) f.boite(x - 0.03, x + 0.03, 0.67, y - 0.05, -0.05, 0.05, C.gris, { c: 0.003, m: 0.35 });
  f.boite(-1.22, -1.02, 0.67, 0.74, 0.09, 0.165, C.noir, { c: 0.005 }); f.cyl(1, -1.06, 0.74, 0.127, 0.007, 0.16, C.bleuB, { n: 8 }); f.cyl(2, -1.06, 0.9, 0.127, 0.007, -0.08, C.bleuB, { n: 8 }); V.noeud(V.geo(f), { m: pose(q), q });
  const l = new F().boite(-0.03, -0.006, -0.12, 0.125, -0.15, 0.15, C.orange, { c: 0.006, m: 0.2 }).boite(-0.006, 0, -0.11, 0.115, -0.14, 0.14, C.noir, { c: 0.001 }).cyl(0, -0.93, 0, 0, 0.016, 0.9, C.alu, { n: 14, m: 0.95 }).boite(-0.05, -0.03, -0.03, 0.03, -0.05, 0.05, C.fonce, { c: 0.003 });
  const lame = V.noeud(V.geo(l), { q }), voy = V.noeud(V.geo(new F().boite(-1.19, -1.15, 0.74, 0.752, 0.11, 0.145, "#5b3a12", { c: 0.002 })), { m: pose(q), q, ombre: false, t: [...lum("#ffb020"), 0] }); const fin = (x) => V.noeud(V.geo(new F().boite(x - 0.03, x + 0.03, y + 0.05, y + 0.075, -0.018, 0.018, C.noir, { c: 0.003 }).boite(x - 0.01, x + 0.01, y + 0.075, y + 0.083, -0.01, 0.01, "#7a4a10", { c: 0.001 })), { m: pose(q), q, ombre: false, t: [...lum("#ffb020"), 0] }), re = fin(-1.29), so = fin(-0.78);
  return { maj() { pose(q, -0.4 + q.e.s, y, 0, 0, 0, lame.m); voy.t[3] = voy.e = q.out.yv ? 1 : 0; re.t[3] = q.in.re ? 0.55 : 0; so.t[3] = q.in.so ? 0.55 : 0; re.e = q.in.re ? 0.5 : 0; so.e = q.in.so ? 0.5 : 0; }, ancres: { yv: [-1.12, 0.78, 0.2], re: [-1.32, 1.08, 0], so: [-0.76, 1.08, 0] } };
};

D.butee = (q, W, V) => {
  const f = new F(); for (const c of [-1, 1]) f.boite(-0.03, 0.03, 0.6, 1.72, c * 0.47 - 0.022, c * 0.47 + 0.022, C.alu, { c: 0.005, m: 0.5 }); f.boite(-0.045, 0.045, 1.66, 1.74, -0.5, 0.5, C.bleu, { c: 0.008, m: 0.22 }).cyl(1, 0, 1.74, 0, 0.036, 0.3, C.alu, { n: 20, m: 0.7 }).boite(-0.045, 0.045, 2.02, 2.06, -0.045, 0.045, C.fonce, { c: 0.005 }); V.noeud(V.geo(f), { m: pose(q), q });
  const g = new F().boite(-0.01, 0.01, 0.02, 0.32, -LB, LB, C.orange, { c: 0.004, m: 0.2 }).cyl(1, 0, 0.32, 0, 0.013, 0.72, C.alu, { n: 12, m: 0.9 }); for (let k = 0; k < 5; k++) g.boite(-0.012, 0.012, 0.03, 0.31, -0.34 + k * 0.15, -0.28 + k * 0.15, C.noir, { c: 0 }); const n = V.noeud(V.geo(g), { q }), v = V.noeud(V.geo(new F().boite(0.045, 0.055, 1.68, 1.72, -0.02, 0.02, "#5b3a12", { c: 0.002 })), { m: pose(q), q, ombre: false, t: [...lum("#ffb020"), 0] });
  return { maj() { pose(q, 0, HT + 0.6 * q.e.s, 0, 0, 0, n.m); v.t[3] = v.e = q.out.yv ? 1 : 0; }, ancres: { yv: [0, 1.7, 0.3], ha: [0, 1.86, -0.2] } };
};
// la trémie de remplissage : un portique au-dessus du tapis, un cône, une vanne, un bec ; le jet descend jusqu'au produit (ou jusqu'au tapis)
D.doseur = (q, W, V) => {
  const f = new F(), yB = 1.3, yC = 1.5, yH = 2.0;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) f.boite(sx * 0.3 - 0.025, sx * 0.3 + 0.025, 0, 1.6, sz * 0.5 - 0.025, sz * 0.5 + 0.025, C.alu, { c: 0.005, m: 0.5 });
  for (const s of [-1, 1]) f.boite(-0.33, 0.33, 1.57, 1.63, s * 0.5 - 0.03, s * 0.5 + 0.03, C.bleu, { c: 0.006, m: 0.22 }).boite(s * 0.3 - 0.03, s * 0.3 + 0.03, 1.57, 1.63, -0.47, 0.47, C.bleu, { c: 0.006, m: 0.22 });
  f.cyl(1, 0, yC, 0, 0.055, yH - yC, C.clair, { n: 28, r2: 0.36, m: 0.45 }).cyl(1, 0, yH, 0, 0.375, 0.03, C.alu, { n: 28, m: 0.6 }).cyl(1, 0, yH + 0.03, 0, 0.12, 0.035, C.fonce, { n: 18, m: 0.3 });
  f.cyl(1, 0, yB, 0, 0.042, yC - yB, C.fonce, { n: 16, m: 0.5 }).boite(-0.075, 0.075, 1.4, 1.47, -0.075, 0.075, C.orange, { c: 0.006, m: 0.3 }).boite(0.075, 0.2, 1.405, 1.465, -0.035, 0.035, C.gris, { c: 0.005, m: 0.3 });
  f.boite(-0.03, 0.03, HT + 0.09, HT + 0.17, -0.5, -0.452, C.jaune, { c: 0.004 }).boite(-0.008, 0.008, HT + 0.12, HT + 0.14, -0.452, -0.44, C.noir, { c: 0 });          // le détecteur de caisse, au bord du tapis
  f.boite(-0.14, -0.125, 1.16, 1.57, 0.1, 0.115, C.alu, { c: 0.002, m: 0.6 }).boite(-0.155, -0.11, 1.12, 1.17, 0.085, 0.13, C.noir, { c: 0.004 });                    // la sonde de niveau
  V.noeud(V.geo(f), { m: pose(q), q });
  const jet = V.noeud(V.geo(new F().cyl(1, 0, 0, 0, 0.03, 1, PRODUIT, { n: 10 })), { q, ombre: false, vis: false }), v = V.noeud(V.geo(new F().boite(0.2, 0.212, 1.42, 1.45, -0.02, 0.02, "#5b3a12", { c: 0.002 })), { m: pose(q), q, ombre: false, t: [...lum("#ffb020"), 0] });
  return { maj() {
    const e = q.e, coule = e.o > 0.5, goutte = !coule && e.goutte > 0; v.t[3] = v.e = q.out.yv ? 1 : 0; jet.vis = coule || goutte; if (!jet.vis) return;
    const y0 = e.niv >= 0 ? HT + 0.02 + Math.min(1.05, e.niv) * (U.COLIS.caisse.h - 0.03) : HT, m = pose(q, 0, y0, 0, 0, 0, jet.m), L = yB - y0, k = goutte ? 0.35 : 1; for (let i = 0; i < 4; i++) { m[i] *= k; m[4 + i] *= L; m[8 + i] *= k; }
  }, ancres: { yv: [0.16, 1.5, 0], pos: [0, HT + 0.13, -0.48], plein: [-0.13, 1.3, 0.11] } };
};
D.toboggan = (q, W, V) => {
  const f = new F(), y = (x) => HT - Math.max(0, x - 0.24) * 0.42, p = (a, b, e) => [[a, y(a)], [b, y(b)], [b, y(b) - e], [a, y(a) - e]]; for (const [a, b] of [[0.02, 0.24], [0.24, 1.42]]) { f.prisme(p(a, b, 0.012), 2, -0.4, 0.4, "#c8d0d8", { m: 0.75 }); for (const c of [-1, 1]) f.prisme([[a, y(a) + 0.13], [b, y(b) + 0.13], [b, y(b) - 0.05], [a, y(a) - 0.05]], 2, c * 0.42 - 0.014, c * 0.42 + 0.014, C.bleu, { m: 0.22 }); }
  for (const x of [0.16, 0.95]) for (const c of [-1, 1]) f.boite(x - 0.022, x + 0.022, 0, y(x) - 0.05, c * 0.42 - 0.02, c * 0.42 + 0.02, C.gris, { c: 0.004, m: 0.35 });
  // le chariot grillagé, au bout
  for (const x of [1.42, 1.98]) for (const z of [-0.44, 0.44]) { f.boite(x - 0.012, x + 0.012, 0.09, 0.95, z - 0.012, z + 0.012, C.alu, { c: 0.003, m: 0.6 }); f.cyl(2, x, 0.045, z - 0.012, 0.045, 0.024, C.noir, { n: 14 }); } f.boite(1.4, 2, 0.09, 0.115, -0.46, 0.46, C.gris, { c: 0.004, m: 0.4 });
  for (let k = 0; k < 6; k++) { const h = 0.2 + k * 0.14; f.boite(1.976, 1.984, h, h + 0.008, -0.44, 0.44, C.alu, { c: 0 }); for (const z of [-0.44, 0.44]) f.boite(1.42, 1.98, h, h + 0.008, z - 0.004, z + 0.004, C.alu, { c: 0 }); } for (let k = 1; k < 8; k++) f.boite(1.976, 1.984, 0.115, 0.92, -0.44 + k * 0.11 - 0.004, -0.44 + k * 0.11 + 0.004, C.alu, { c: 0 }); V.noeud(V.geo(f), { m: pose(q), q });
  // les colis déjà tombés dans le chariot (trois au plus à la fois, puis on vide)
  const g = V.geo(formeColis("petit")), L = [0, 1, 2].map((k) => V.noeud(g, { q, m: pose(q, 1.7, 0.116 + 0.245 * k, k % 2 ? 0.08 : -0.1, k * 0.35), vis: false }));
  return { maj() { const n = q.e.bons + q.e.faux, k = n ? ((n - 1) % 3) + 1 : 0; L.forEach((x, i) => { x.vis = i < k; }); }, ancres: {} };
};

/* le pupitre : le dessus est penché vers l'opérateur ; on clique sur ses boutons */
const PEN = Math.atan2(0.2, 0.36), PUP = { S1: -0.3, S2: -0.1, S3: 0.1, AU: 0.31 };
D.pupitre = (q, W, V) => {
  const f = new F(); f.boite(-0.4, 0.4, 0.05, 0.78, -0.13, 0.13, C.clair, { c: 0.012, m: 0.18 }).boite(-0.36, 0.36, 0, 0.05, -0.1, 0.1, C.fonce, { c: 0 }).prisme([[0.22, 0.78], [-0.16, 0.99], [-0.18, 0.99], [-0.18, 0.76], [0.22, 0.76]], 0, -0.46, 0.46, C.clair, { m: 0.18 });
  const haut = (x, d) => { const n = [0, Math.cos(PEN), Math.sin(PEN)], m = new Float32Array(16); m[0] = 1; m[4] = n[0]; m[5] = n[1]; m[6] = n[2]; m[9] = -n[2]; m[10] = n[1]; m[12] = x; m[13] = 0.885 + n[1] * d; m[14] = 0.03 + n[2] * d; m[15] = 1; return m; }, Z = [], S = [], base = pose(q);
  V.noeud(V.geo(f), { m: base, q });
  for (const b of U.PIECES.pupitre.boutons) {
    const x = PUP[b.c], au = b.coul === "au", t = { vert: C.vert, rouge: C.rouge, bleu: C.bleuB, au: C.rouge }[b.coul], g = new F(); if (au) g.cyl(1, 0, 0.001, 0, 0.074, 0.006, C.jaune, { n: 28 }); g.cyl(1, 0, 0.002, 0, 0.047, 0.012, C.alu, { n: 26, m: 0.6 }); if (!au) g.boite(-0.055, 0.055, 0.001, 0.004, -0.115, -0.072, C.blanc, { c: 0.001 });
    V.noeud(V.geo(g), { m: M4.mul(base, haut(x, 0)), q }); const h = new F(); if (au) h.cyl(1, 0, 0, 0, 0.022, 0.03, C.fonce, { n: 16 }).cyl(1, 0, 0.026, 0, 0.05, 0.016, t, { n: 28, m: 0.25 }).cyl(1, 0, 0.042, 0, 0.05, 0.01, t, { n: 28, r2: 0.036, m: 0.25 }); else h.cyl(1, 0, 0, 0, 0.035, 0.022, t, { n: 24, m: 0.25 }).cyl(1, 0, 0.022, 0, 0.035, 0.004, t, { n: 24, r2: 0.030, m: 0.25 });
    const n = V.noeud(V.geo(h), { q }); S.push({ b, n, x, d: 0.012 }); const c = haut(x, 0.03); Z.push({ q, quoi: "bouton", c: b.c, n, b: [x - 0.075, x + 0.075, c[13] - 0.07, c[13] + 0.07, c[14] - 0.075, c[14] + 0.075] });
  }
  return { maj(dt) { for (const s of S) { s.d += ((q.e[s.b.c] ? -0.004 : 0.012) - s.d) * Math.min(1, dt * 30); M4.mul(base, haut(s.x, s.d), s.n.m); } }, zones: Z, ancres: { S1: [PUP.S1, 1.1, 0.02], S2: [PUP.S2, 1.1, 0.02], S3: [PUP.S3, 1.1, 0.02], AU: [PUP.AU, 1.1, 0.02] } };
};
D.colonne = (q, W, V) => {
  const f = new F().cyl(1, 0, 0, 0, 0.13, 0.02, C.fonce, { n: 24, m: 0.3 }).cyl(1, 0, 0.02, 0, 0.018, 1.5, C.alu, { n: 14, m: 0.6 }).cyl(1, 0, 1.5, 0, 0.046, 0.05, C.noir, { n: 22 }).cyl(1, 0, 1.808, 0, 0.046, 0.018, C.noir, { n: 22 }); V.noeud(V.geo(f), { m: pose(q), q });
  const T = [["v", "#0f5a2c", "#35ff86", 1.55], ["o", "#7d4a08", "#ffb224", 1.636], ["r", "#6e1410", "#ff4a36", 1.722]].map(([c, a, b, y]) => ({ c, n: V.noeud(V.geo(new F().cyl(1, 0, y, 0, 0.044, 0.08, a, { n: 24, m: 0.5 })), { m: pose(q), q, t: [...lum(b), 0] }) }));
  return { maj() { for (const l of T) { const v = q.out[l.c] ? 1 : 0; l.n.t[3] = v; l.n.e = v; } }, ancres: { v: [0, 1.59, 0.05], o: [0, 1.68, 0.05], r: [0, 1.77, 0.05] } };
};
D.armoire = (q, W, V) => {
  const f = new F().boite(-0.44, 0.44, 0.1, 1.9, -0.2, 0.19, C.clair, { c: 0.012, m: 0.18 }).boite(-0.42, 0.42, 0, 0.1, -0.18, 0.17, C.fonce, { c: 0 }).boite(-0.415, 0.415, 0.13, 1.87, 0.19, 0.2, C.clair, { c: 0.004, m: 0.18 });
  f.boite(-0.3, 0.3, 1.1, 1.62, 0.199, 0.206, C.fonce, { c: 0.004 }).boite(-0.275, 0.275, 1.125, 1.595, 0.2055, 0.2075, "#1b2733", { c: 0, m: 0.9 }).boite(-0.22, 0.2, 1.26, 1.46, 0.207, 0.214, "#59636e", { c: 0.004 }).boite(-0.22, 0.2, 1.33, 1.39, 0.2135, 0.2155, C.noir, { c: 0 }).boite(0.33, 0.36, 0.95, 1.1, 0.2, 0.225, C.noir, { c: 0.005 });
  f.prisme([[-0.06, 0.72], [0.06, 0.72], [0, 0.825]], 2, 0.2, 0.2025, C.jaune).boite(-0.008, 0.008, 0.755, 0.795, 0.2025, 0.2035, C.noir, { c: 0 }).boite(-0.008, 0.008, 0.735, 0.747, 0.2025, 0.2035, C.noir, { c: 0 }); V.noeud(V.geo(f), { m: pose(q), q });
  const g = V.geo(new F().boite(-0.0075, 0.0075, -0.006, 0.006, 0, 0.002, "#22302a", { c: 0 })), L = [], pt = (x, y, lire) => L.push({ n: V.noeud(g, { m: pose(q, x, y, 0.2155), q, ombre: false, t: [...lum("#58ff9a"), 0] }), lire });
  for (let k = 0; k < U.NE; k++) pt(-0.2 + k * 0.0245, 1.425, () => W.entreesVues && W.entreesVues[k]); for (let k = 0; k < U.NS; k++) pt(-0.2 + k * 0.0245, 1.295, () => W.sortiesVues && W.sortiesVues[k]); pt(0.165, 1.36, () => W.run);
  return { maj() { for (const l of L) { const v = l.lire() ? 1 : 0; l.n.t[3] = v; l.n.e = v; } }, zones: [{ q, quoi: "armoire", b: [-0.44, 0.44, 0, 1.9, -0.2, 0.22] }], ancres: {} };
};
U.DESSINS = D;
// la boîte où l'on touche une pièce, dans son repère : [x0, x1, y0, y1, z0, z1]
U.volume = (q) => { const p = q.p; return { tapis: [0, p.L, 0.3, HT + 0.05, -0.45, 0.45], butee: [-0.06, 0.06, 0.62, 2.06, -0.5, 0.5], toboggan: [0, 2, 0, HT + 0.1, -0.46, 0.46], arrivee: [-0.52, 0.52, 0, 1.5, -0.52, 0.52], depart: [-0.52, 0.52, 0, 1.5, -0.52, 0.52], cellule: [-0.07, 0.07, 0.62, p.h === "haut" ? 1.3 : 1.02, -0.54, p.mode === "prox" ? -0.42 : 0.5], poussoir: [-1.45, -0.36, 0.02, 1.1, -0.2, 0.2], pupitre: [-0.46, 0.46, 0, 1.05, -0.2, 0.24], colonne: [-0.13, 0.13, 0, 1.84, -0.13, 0.13], armoire: [-0.44, 0.44, 0, 1.9, -0.2, 0.22], doseur: [-0.36, 0.36, 0.62, 2.05, -0.52, 0.52] }[q.t] || [-0.3, 0.3, 0, 1, -0.3, 0.3]; };

/* ---------- les colis ---------- */
const PRODUIT = "#d8c39a";   // le coprah séché
function formeColis(k) {
  if (U.COLIS[k].ouverte) {                                                    // une caisse en plastique, ouverte dessus : un fond, quatre parois, un rebord, deux poignées
    const K = U.COLIS[k], l = K.l / 2, h = K.h, e = 0.016, c = "#2e6eb5", o = { c: 0.004, m: 0.18 }, f = new F().boite(-l, l, 0, 0.018, -l, l, c, o);
    f.boite(-l, l, 0.018, h, -l, -l + e, c, o).boite(-l, l, 0.018, h, l - e, l, c, o).boite(-l, -l + e, 0.018, h, -l + e, l - e, c, o).boite(l - e, l, 0.018, h, -l + e, l - e, c, o);
    for (const s of [-1, 1]) { f.boite(-l - 0.006, l + 0.006, h - 0.028, h, s * l - (s > 0 ? 0 : 0.006), s * l + (s > 0 ? 0.006 : 0), "#255c99", { c: 0.002, m: 0.18 }).boite(s * l - (s > 0 ? 0 : 0.006), s * l + (s > 0 ? 0.006 : 0), h - 0.028, h, -l, l, "#255c99", { c: 0.002, m: 0.18 }); f.boite(-0.07, 0.07, h - 0.1, h - 0.06, s * l - (s > 0 ? 0 : 0.0015), s * l + (s > 0 ? 0.0015 : 0), C.noir, { c: 0 }); }
    return f;
  }
  const K = U.COLIS[k], l = K.l / 2, h = K.h, f = new F().boite(-l, l, 0, h, -l, l, C.carton, { c: 0.007 }).boite(-l - 0.0012, l + 0.0012, h - 0.09, h + 0.0012, -0.028, 0.028, C.ruban, { c: 0.0005, m: 0.25 });
  f.boite(0.02, 0.15, h * 0.5 - 0.05, h * 0.5 + 0.05, l, l + 0.0014, C.blanc, { c: 0 }).boite(0.035, 0.135, h * 0.5 + 0.012, h * 0.5 + 0.032, l + 0.0014, l + 0.002, C.noir, { c: 0 }).boite(0.035, 0.1, h * 0.5 - 0.03, h * 0.5 - 0.02, l + 0.0014, l + 0.002, C.gris, { c: 0 }); return f;
}

/* =====================================================================
   HABILLER : toute la ligne, le sol, les colis
   ===================================================================== */
// la place de chaque pièce avec sa hauteur : pour cadrer l'image
const HAUT = { tapis: 0.95, arrivee: 1.4, depart: 1.4, cellule: 1.35, poussoir: 1.1, butee: 1.1, doseur: 2.05, toboggan: 1, pupitre: 1.05, colonne: 1.6, armoire: 1.95 };
U.boitesDe = (Q) => (Q.length ? Q.map((q) => { const r = U.rect(q, ...U.PIECES[q.t].emprise(q.p)); return [r.x0, r.x1, 0, HAUT[q.t] || 1.2, r.z0, r.z1]; }) : [[-2, 2, 0, 1, -2, 2]]);
U.boiteDe = (Q) => { let b = [9e9, -9e9, 9e9, -9e9]; for (const q of Q) { const e = U.PIECES[q.t].emprise(q.p), r = U.rect(q, ...e); b = [Math.min(b[0], r.x0), Math.max(b[1], r.x1), Math.min(b[2], r.z0), Math.max(b[3], r.z1)]; } return Q.length ? b : [-2, 2, -2, 2]; };
U.habiller = (V, W, o) => {
  V.vider(); const A = [], zones = [], ancres = [], b = U.boiteDe(W.Q), cx = (b[0] + b[1]) / 2, cz = (b[2] + b[3]) / 2;
  if (o && o.grille) { const g = new F(), k = 10; for (let i = -2 * k; i <= 2 * k; i++) { const c = i % 2 ? "#7f8b97" : "#5f6c79"; g.trait([i / 2, 0.004, -k], [i / 2, 0.004, k], c).trait([-k, 0.004, i / 2], [k, 0.004, i / 2], c); } V.noeud(V.geo(g), { genre: "lignes", ombre: false }); }
  const sol = new F(), S = lum("#878f98"); sol.quad([-60, 0, -60], [60, 0, -60], [60, 0, 60], [-60, 0, 60], [0, 1, 0], S, 0); V.noeud(V.geo(sol), { genre: "sol", ombre: false });
  const m = 0.7, l = 0.05, t = new F(), [x0, x1, z0, z1] = [b[0] - m, b[1] + m, b[2] - m, b[3] + m]; for (const [a, c, d, e] of [[x0, x1, z0, z0 + l], [x0, x1, z1 - l, z1], [x0, x0 + l, z0, z1], [x1 - l, x1, z0, z1]]) t.quad([a, 0.0025, d], [c, 0.0025, d], [c, 0.0025, e], [a, 0.0025, e], [0, 1, 0], lum("#d9a514"), 0.05); V.noeud(V.geo(t), { ombre: false });
  for (const q of W.Q) { const d = D[q.t](q, W, V); A.push(d); for (const z of d.zones || []) zones.push(z); for (const e of W.ES) if (e.q === q && d.ancres && d.ancres[e.c]) ancres.push({ borne: e, q, p: d.ancres[e.c] }); }
  const G = {}; for (const k of Object.keys(U.COLIS)) G[k] = V.geo(formeColis(k)); const pris = new Map();
  let GC = null; const contenu = () => GC || (GC = V.geo(new F().boite(-0.183, 0.183, 0, 1, -0.183, 0.183, PRODUIT, { c: 0 })));   // ce qu'il y a dans une caisse : un bloc qu'on étire en hauteur
  V.eclairer([cx, 0.4, cz], Math.max(3.2, Math.hypot(b[1] - b[0], b[3] - b[2]) / 2 + 1.1));
  const maj = (dt) => {
    for (const a of A) a.maj(dt || 0.016);
    for (const [c, n] of pris) if (!c.vit) { V.retirer(n); if (n.cont) V.retirer(n.cont); pris.delete(c); }
    for (const c of W.colis) { let n = pris.get(c); if (!n) { n = V.noeud(G[c.k], { colis: c }); pris.set(c, n); } const p = c.pente ? 0.4 : c.porte ? 0 : Math.min(0.5, (HT - c.y) * 0.9), vers = c.pente ? (c.pente.r & 3) * Q90 : c.tombe || 0; c.pi = (c.pi || 0) + ((c.y > 0 && (c.pente || !c.porte) ? p : 0) - (c.pi || 0)) * Math.min(1, (dt || 0.016) * 16); M4.pose(c.x, c.y, c.z, vers, -c.pi, c.bas ? Math.max(0.02, Math.min(1, (U.RAMASSE - (W.t - c.tb)) / 0.4)) : 1, n.m); if (vers) { const m0 = n.m.slice(), r = M4.pose(0, 0, 0, -vers, 0, 1); M4.mul(m0, r, n.m); }
      if (c.plein != null) { if (!n.cont) n.cont = V.noeud(contenu(), { colis: c, ombre: false }); const m = n.cont.m, s = Math.min(1.06, c.plein) * (c.h - 0.03); n.cont.vis = c.plein > 0.01; for (let i = 0; i < 16; i++) m[i] = n.m[i]; for (let i = 0; i < 3; i++) { m[12 + i] += m[4 + i] * 0.019; m[4 + i] *= s; } } }
  };
  maj(0.016); return { maj, zones, ancres, boite: b, centre: [cx, 0.6, cz] };
};
})(window.SIP);
