/* =====================================================================
   SI Papara — Usine 3D : construire sa propre ligne (27 décembre 2026)
   On touche une pièce de la liste : elle se pose toute seule au bon endroit (un tapis au bout du précédent, une cellule sur le tapis
   choisi…), puis on la glisse, on la tourne, on la règle. Les adresses de l'automate se donnent toutes seules et ne bougent plus.
   Un tapis emmène avec lui ce qui est posé dessus. Tout se garde dans le navigateur ; un lien ou un fichier la donne à quelqu'un d'autre.
   La ligne : voir monde.js. Repère au sol : x vers la droite, z vers celui qui regarde ; pas de 0,5 m (0,25 m pour les capteurs).
   ===================================================================== */
(function (SIP) {
"use strict";
const U = SIP.USINE, E = U.E, P = U.PIECES, SA = window.SchemasAutomate, G3 = SIP.G3, esc = U.esc, $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)], r5 = (v, k) => Math.round(v / (k || 0.5)) * (k || 0.5);
const C = { sel: null, hist: [], fut: [], drag: null, id: null }; U.C = C;
const la = (id) => E.ligne.pieces.find((q) => q.id === id), dans = () => E.mode === "construire", tapis = () => E.ligne.pieces.filter((q) => q.t === "tapis"), POSE = { cellule: 1, arrivee: 1, depart: 1, butee: 1, doseur: 1 };

/* ---------- des lignes pour commencer ---------- */
const cmd = (x, z) => [{ id: "pup", t: "pupitre", x, z, r: 0 }, { id: "col", t: "colonne", x: x + 1.25, z, r: 0, n: { v: "H1", o: "H2", r: "H3" } }];
const MODELES = [
  { id: "ab", nom: "De A à B", dit: "Un tapis, une cellule au bout : le plus simple pour commencer.", f: () => ({ titre: "De A à B", pieces: [...cmd(-1.5, 2), { id: "ta1", t: "tapis", x: -2.5, z: 0, r: 0, p: { L: 5 } }, { id: "arr", t: "arrivee", x: -2, z: 0, r: 0 }, { id: "ce1", t: "cellule", x: 1, z: 0, r: 0 }, { id: "dep", t: "depart", x: 2, z: 0, r: 0 }, { id: "arm", t: "armoire", x: -1, z: -1.75, r: 0 }] }) },
  { id: "tobo", nom: "Poussoir et toboggan", dit: "Un tapis, deux cellules, un poussoir en face d'un toboggan.", f: () => ({ titre: "Poussoir et toboggan", pieces: [...cmd(-2.5, 2.25), { id: "ta1", t: "tapis", x: -3.5, z: 0, r: 0, p: { L: 6 } }, { id: "arr", t: "arrivee", x: -3, z: 0, r: 0 }, { id: "ce1", t: "cellule", x: -1, z: 0, r: 0, p: { h: "bas" } }, { id: "ce2", t: "cellule", x: -1, z: 0, r: 0, p: { h: "haut" } }, { id: "ce3", t: "cellule", x: 0.75, z: 0, r: 0, p: { h: "bas", mode: "prox" } }, { id: "ver", t: "poussoir", x: 0.5, z: 0, r: 1 }, { id: "tob", t: "toboggan", x: 0.5, z: 0.5, r: 1, p: { attend: "grand" } }, { id: "dep", t: "depart", x: 2, z: 0, r: 0, p: { attend: "petit" } }, { id: "arm", t: "armoire", x: -2, z: -1.75, r: 0 }] }) },
  { id: "tri", nom: "Le tri de colis", dit: "La ligne des missions, à transformer comme tu veux.", f: () => { const l = U.scene("tri").ligne(U.commande(U.qui())); l.titre = "Mon tri de colis"; return l; } },
  { id: "fus", nom: "La jonction de deux lignes", dit: "Deux arrivées qui se rejoignent sur un seul tapis.", f: () => { const l = U.scene("fus").ligne(U.commande(U.qui())); l.titre = "Ma jonction"; return l; } },
  { id: "rem", nom: "Le remplissage de caisses", dit: "Une trémie qui remplit les caisses avant leur départ.", si: () => !!U.scene("rem"), f: () => { const s = U.scene("rem"); if (!s) return { titre: "Mon remplissage", pieces: [] }; const l = s.ligne(U.commande(U.qui())); l.titre = "Mon remplissage"; return l; } },
  { id: "vide", nom: "Sol vide", dit: "Rien du tout : à toi.", f: () => ({ titre: "Ma ligne", pieces: [] }) }
];

/* ---------- entrer, sortir ---------- */
U.construire = (o) => {
  o = o || {}; if (E.essai) U.finirEssai(null); U.quitterMode(); E.mode = "construire"; E.run = false; E.pause = false; E.verdict = null; const d = U.memoire().ligne, g = o.ligne ? o : d && d.ligne ? d : { ligne: MODELES[0].f() };
  Object.assign(C, { sel: null, hist: [], fut: [], drag: null, id: g.id || null }); E.ligne = U.propre(g.ligne); figer(); U.ouvrir({ ligne: E.ligne, prog: g.prog || null, cle: "" }); accorder(); document.body.classList.add("construit"); $("#us-o-mission").textContent = "Ma ligne"; U.onglet("mission"); garder(); vue(); U.barre();
};
const quitter = U.quitterMode; U.quitterMode = () => { if (quitter) quitter(); document.body.classList.remove("construit"); $("#us-o-mission").textContent = "Mission"; $("#us-outils").hidden = true; C.sel = null; C.drag = null; };
U.garderPlus = () => { if (dans()) garder(); };
function garder() { const d = U.memoire(); d.ligne = { ligne: E.ligne, prog: U.API.prog, id: C.id }; if (!U.memoriser(d)) U.dire("Le navigateur ne peut plus rien garder : enregistre ta ligne dans un fichier (Partager).", "ko"); }

/* ---------- les adresses et les noms, donnés une fois pour toutes ---------- */
function figer() { const m = new U.Monde(E.ligne, {}); for (const q of E.ligne.pieces) { q.a = {}; q.n = {}; } for (const b of m.ES) { const q = la(b.q.id); q.a[b.c] = b.adr; q.n[b.c] = b.nom; } C.trop = m.ES.trop; C.ES = m.ES; return m; }
function accorder() { const N = U.API.prog.noms, R = {}; for (const a of Object.keys(N)) if (!/^%[IQ]0\./.test(a)) R[a] = N[a]; for (const b of C.ES) { for (const a of Object.keys(R)) if (R[a].toLowerCase() === b.nom.toLowerCase()) delete R[a]; R[b.adr] = b.nom; } U.API.prog.noms = R; }
// un nom changé change aussi dans le programme
function renommer(ancien, nouveau) { const re = new RegExp(`(^|[^%A-Za-z0-9_À-ÿ.])${ancien.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9_À-ÿ])`, "gi"), f = (x) => { if (typeof x === "string") return x.toLowerCase() === ancien.toLowerCase() ? nouveau : x.replace(re, (m, a) => a + nouveau); if (Array.isArray(x)) return x.map(f); if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === "com" || k === "t" || k === "lang" ? v : f(v)])); return x; }; const p = U.API.prog, noms = p.noms; U.API.prog = SA.validerProg(Object.assign(f(Object.assign({}, p, { noms: {} })), { noms, lang: p.lang })); }

/* ---------- modifier, annuler ---------- */
const noter = (avant) => { C.hist.push(avant || JSON.stringify(E.ligne)); if (C.hist.length > 80) C.hist.shift(); C.fut = []; };
function apres(o) { E.ligne = U.propre(E.ligne); figer(); accorder(); if (E.run) { E.run = false; } U.monter(); surbrillance(); garder(); if (!o || !o.sansVue) vue(); E.sale = true; }
const revenir = (de, vers) => { if (!de.length) return; vers.push(JSON.stringify(E.ligne)); E.ligne = JSON.parse(de.pop()); if (!la(C.sel)) C.sel = null; apres(); };
U.o_annulerL = () => revenir(C.hist, C.fut); U.o_refaireL = () => revenir(C.fut, C.hist);
function surbrillance() { if (!dans()) return; for (const n of E.V.N) n.x = n.q && n.q.id === C.sel ? 0.85 : 0; $("#us-outils").hidden = !C.sel || E.run; E.sale = true; }
function choisir(id) { C.sel = id && la(id) ? id : null; surbrillance(); vue(); }

/* ---------- où poser une pièce : elle s'accroche au tapis le plus proche ---------- */
// le tapis dont l'axe passe à moins de d du point ; u : le long du tapis, w : en travers
function proche(X, Z, d, sauf) { let b = null; for (const o of tapis()) { if (o.id === sauf) continue; const [u, w] = U.loc(o, X, Z), e = Math.abs(w) + (u < 0 ? -u : u > o.p.L ? u - o.p.L : 0); if (e < d && (!b || e < b.e)) b = { o, u: Math.max(0, Math.min(o.p.L, u)), w, e }; } return b; }
function accrocher(q, X, Z) {                                                  // rend { x, z, r } pour la pièce q lâchée en (X, Z)
  if (POSE[q.t]) { const n = proche(X, Z, 99); if (!n) return { x: r5(X), z: r5(Z), r: q.r }; const L = n.o.p.L, u = q.t === "arrivee" || q.t === "depart" ? Math.max(0.5, Math.min(L - 0.5, r5(n.u - 0.5) + 0.5)) : Math.max(0.25, Math.min(L - 0.25, r5(n.u, 0.25))), [x, z] = U.tr(n.o, u, 0); return { x, z, r: q.t === "cellule" ? ((q.r ^ n.o.r) & 1 ? n.o.r : q.r) : n.o.r }; }
  if (q.t === "poussoir") { const n = proche(X, Z, 2.1); if (n && Math.abs(n.w) > 0.3) { const [x, z] = U.tr(n.o, Math.max(0.5, Math.min(n.o.p.L - 0.5, r5(n.u, 0.25))), 0); return { x, z, r: (n.o.r + (n.w < 0 ? 1 : 3)) & 3 }; } return { x: r5(X), z: r5(Z), r: q.r }; }
  if (q.t === "toboggan") {
    let b = null; for (const o of tapis()) for (const [u, w, r, cx, cz] of [[o.p.L, 0, o.r, o.p.L + 1, 0], ...[1, -1].map((s) => { const v = Math.max(0.5, Math.min(o.p.L - 0.5, r5(U.loc(o, X, Z)[0], 0.25))); return [v, s * 0.5, (o.r + (s > 0 ? 1 : 3)) & 3, v, s * 1.5]; })]) { const [a, c] = U.tr(o, cx, cz), e = Math.hypot(a - X, c - Z); if (e < 1.1 && (!b || e < b.e)) { const [x, z] = U.tr(o, u, w); b = { e, x, z, r }; } }
    if (b) return { x: b.x, z: b.z, r: b.r }; const d = U.dir(q, 1, 0); return { x: r5(X - d[0]), z: r5(Z - d[1]), r: q.r };
  }
  return { x: r5(X, q.t === "tapis" ? 0.5 : 0.25), z: r5(Z, q.t === "tapis" ? 0.5 : 0.25), r: q.r };
}
// ce qui est posé sur un tapis (et ce qui y est accroché) : il l'emmène avec lui
const portes = (o) => E.ligne.pieces.filter((q) => { if (q.t === "tapis" || !(POSE[q.t] || q.t === "poussoir" || q.t === "toboggan")) return false; const [u, w] = U.loc(o, q.x, q.z); return u > -0.05 && u < o.p.L + 0.05 && Math.abs(w) < (q.t === "toboggan" ? 0.55 : 0.12); });
const chevauche = (q) => { const S = (x) => U.rect(x, ...(x.t === "tapis" ? [0.02, x.p.L - 0.02, -0.45, 0.45] : [0.02, 2, -0.45, 0.45])), a = S(q); return E.ligne.pieces.find((o) => o.id !== q.id && (o.t === "tapis" || o.t === "toboggan") && (() => { const b = S(o); return Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0) > 0.06 && Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0) > 0.06; })()); };
// une place libre par terre : le pupitre et la colonne devant, l'armoire derrière
const place = (o, m) => U.rect(o, ...P[o.t].emprise(o.p).map((v, i) => v + (i % 2 ? m : -m)));
function libre(q) {
  const L = E.ligne.pieces.filter((o) => o.id !== q.id && o !== q); if (!L.length) return { x: q.t === "tapis" ? -2 : 0, z: 0, r: 0 }; const T = tapis()[0], b = U.boiteDe(L), cx = T ? U.tr(T, 1.5, 0)[0] : (b[0] + b[1]) / 2, cz = T ? T.z : (b[2] + b[3]) / 2, pup = L.find((o) => o.t === "pupitre");
  const seul = (x, z) => { const a = place(Object.assign({}, q, { x, z, r: 0 }), 0.24); return !L.some((o) => { const c = place(o, 0); return a.x0 < c.x1 && a.x1 > c.x0 && a.z0 < c.z1 && a.z1 > c.z0; }); };
  const dep = q.t === "colonne" && pup ? [pup.x + 1.25, pup.z] : q.t === "armoire" ? [cx, cz - 1.75] : [cx, cz + 2], s = q.t === "armoire" ? -0.5 : 0.5; for (let k = 0; k < 40; k++) for (const d of [0, 1, -1, 2, -2]) { const x = r5(dep[0] + d, 0.25), z = r5(dep[1] + k * s, 0.25); if (seul(x, z)) return { x, z, r: 0 }; } return { x: r5(b[1] + 1), z: r5(cz), r: 0 };
}

function ajouter(t, p) {
  if (!P[t] || E.ligne.pieces.length >= 60) return; if (E.run) U.arreter(); const q = { id: "", t, x: 0, z: 0, r: 0, p: Object.assign(Object.fromEntries(P[t].par.map((k) => [k.id, k.d])), p), n: {}, a: {} }; let k = 1; while (la(t.slice(0, 2) + k)) k++; q.id = t.slice(0, 2) + k;
  const S = la(C.sel), T = tapis(), o = S && S.t === "tapis" ? S : (S && proche(S.x, S.z, 0.6) || {}).o || T[T.length - 1]; let ou = null; const sur = (u) => { const [x, z] = U.tr(o, u, 0); return { x, z, r: o.r }; }, pris = (u, ty) => E.ligne.pieces.some((x) => x.t === ty && Math.hypot(x.x - sur(u).x, x.z - sur(u).z) < 0.2);
  if (o) {
    const L = o.p.L; if (t === "tapis") { const c = [[L, 0, o.r], [L - 0.5, 0.5, (o.r + 1) & 3], [L - 0.5, -0.5, (o.r + 3) & 3]].map(([u, w, r]) => { const [x, z] = U.tr(o, u, w); return { x, z, r }; }); ou = c.find((w) => !chevauche(Object.assign({}, q, w))) || null; }
    else if (t === "arrivee") ou = sur(0.5); else if (t === "depart") ou = sur(L - 0.5); else if (t === "butee" || t === "cellule" || t === "doseur") { let u = Math.max(0.25, r5(L / 2)); while (pris(u, t) && u < L - 0.5 && !(t === "cellule" && !E.ligne.pieces.some((x) => x.t === t && Math.hypot(x.x - sur(u).x, x.z - sur(u).z) < 0.2 && x.p.h === q.p.h))) u += 0.5; ou = sur(u); }
    else if (t === "poussoir") { let u = r5(L / 2); while (pris(u, t) && u < L - 0.5) u += 1; ou = Object.assign(sur(u), { r: (o.r + 1) & 3 }); }
    else if (t === "toboggan") { const v = E.ligne.pieces.find((x) => x.t === "poussoir" && !E.ligne.pieces.some((y) => y.t === "toboggan" && Math.hypot(y.x - x.x, y.z - x.z) < 0.6)); if (v) { const [x, z] = U.tr(v, 0.5, 0); ou = { x, z, r: v.r }; } else { const [x, z] = U.tr(o, L, 0); ou = { x, z, r: o.r }; } if (chevauche(Object.assign({}, q, ou))) ou = null; }
  }
  noter(); Object.assign(q, ou || libre(q)); E.ligne.pieces.push(q); C.sel = q.id; apres(); regarder(q); U.dire(`${P[t].nom} : ${P[t].dit}`);
}
// amener la pièce dans l'image si elle n'y est pas
function regarder(q) { const [x, z] = U.tr(q, q.t === "tapis" ? q.p.L / 2 : 0, 0), p = E.cam.ecran([x, 0.8, z]); if (!p || p[0] < 0.08 || p[0] > 0.92 || p[1] < 0.12 || p[1] > 0.88) E.cam.aller({ c: [x * 0.6 + E.cam.c[0] * 0.4, 0.45, z * 0.6 + E.cam.c[2] * 0.4], d: Math.max(E.cam.d, 8) }); }

/* ---------- déplacer, tourner, copier, supprimer ---------- */
function deplacerVers(q, w) {                                                  // avec tout ce qu'un tapis porte
  const L = q.t === "tapis" ? portes(q).map((o) => ({ o, l: U.loc(q, o.x, o.z) })) : [], dr = (w.r - q.r) & 3; Object.assign(q, w); for (const { o, l } of L) { [o.x, o.z] = U.tr(q, l[0], l[1]); o.r = (o.r + dr) & 3; }
}
const sol = (x, y, h) => { const R = E.cam.rayon(x, y), t = (h - R.o[1]) / R.v[1]; return t > 0 && t < 80 ? [R.o[0] + R.v[0] * t, R.o[2] + R.v[2] * t] : null; };
const prendre = (x, y, e) => {
  if (!dans() || E.run || E.essai) return false; const q = U.viserPiece(x, y); if (!q) return false; if (q.id !== C.sel) { if (e.pointerType !== "mouse") return false; choisir(q.id); }
  const s = sol(x, y, 0.7), l = la(q.id); if (!s) return false; const c = l.t === "poussoir" ? U.tr(l, -1, 0) : l.t === "toboggan" ? U.tr(l, 1, 0) : [l.x, l.z]; C.drag = { id: q.id, dx: c[0] - s[0], dz: c[1] - s[1], avant: JSON.stringify(E.ligne), bouge: false }; return true;
};
U.prendre = prendre;
U.deplacer = (x, y) => { const D = C.drag; if (!D) return; const s = sol(x, y, 0.7), q = la(D.id); if (!s || !q) return; const w = accrocher(q, Math.max(-12, Math.min(12, s[0] + D.dx)), Math.max(-12, Math.min(12, s[1] + D.dz))); if (w.x === q.x && w.z === q.z && w.r === q.r) return; D.bouge = true; deplacerVers(q, w); U.monter(); surbrillance(); };
U.poser = (annule) => { const D = C.drag; C.drag = null; if (!D) return; if (annule) { E.ligne = JSON.parse(D.avant); apres(); } else if (D.bouge) { noter(D.avant); apres(); } };
U.annulerGeste = () => { if (C.drag) U.poser(true); };
const clicP = (x, y) => { if (!dans() || E.run) return; const q = U.viserPiece(x, y); choisir(q ? q.id : null); };
U.o_tourner = () => { const q = la(C.sel); if (!q) return; noter(); deplacerVers(q, { x: q.x, z: q.z, r: (q.r + (demi(q) ? 2 : 1)) & 3 }); apres(); };
// ce qui est accroché à un tapis se retourne d'un demi-tour ; le reste tourne d'un quart
const demi = (q) => !!POSE[q.t] || (q.t === "poussoir" && !!proche(q.x, q.z, 0.2));
U.o_copier = () => { const q = la(C.sel); if (q) { const h = C.hist.length; ajouter(q.t, Object.assign({}, q.p)); void h; } };
U.o_supprimer = () => { const q = la(C.sel); if (!q) return; const L = q.t === "tapis" ? portes(q) : []; noter(); E.ligne.pieces = E.ligne.pieces.filter((o) => o !== q && !L.includes(o)); C.sel = null; apres(); U.dire(`${P[q.t].nom} enlevé${/^(cellule|butee|arrivee|colonne|armoire|doseur)$/.test(q.t) ? "e" : ""}${L.length ? `, avec ce qui était posé dessus (${L.length})` : ""}. « Annuler » le remet.`); };
U.touche = (e) => {
  if (!dans() || E.run) return false; const k = e.key; if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(k)) { if (/y/i.test(k) || e.shiftKey) U.o_refaireL(); else U.o_annulerL(); return true; } if (k === "Escape" && C.sel) { choisir(null); return true; } const q = la(C.sel); if (!q) return false;
  if (k === "Delete" || k === "Backspace") { U.o_supprimer(); return true; } if (/^r$/i.test(k)) { U.o_tourner(); return true; } const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k]; if (!d) return false; const s = POSE[q.t] ? 0.25 : 0.5; noter(); deplacerVers(q, { x: q.x + d[0] * s, z: q.z + d[1] * s, r: q.r }); apres(); return true;
};
function regler(id, v) { const q = la(C.sel), k = q && P[q.t].par.find((x) => x.id === id); if (!k) return; const c = k.choix.find((x) => String(x[0]) === v); if (!c) return; noter(); const L = q.t === "tapis" && id === "L" ? portes(q).map((o) => ({ o, l: U.loc(q, o.x, o.z) })) : []; const av = q.p.L; q.p[id] = c[0]; for (const { o, l } of L) { const u = o.t === "depart" ? (l[0] > av - 0.8 ? q.p.L - 0.5 : Math.min(l[0], q.p.L - 0.5)) : o.t === "toboggan" && l[0] > av - 0.05 ? q.p.L : Math.min(l[0], q.p.L - 0.25); [o.x, o.z] = U.tr(q, u, l[1]); } apres(); }
function nommer(c, v) { const q = la(C.sel), n = SA.nomValide(v, true), a = q && q.n[c]; if (!a || v === a) return vue(); if (!n) { U.dire(`« ${esc(v)} » ${esc(SA.pourquoiPas(v))}`, "ko"); return vue(); } if (C.ES.some((b) => b.nom.toLowerCase() === n.toLowerCase() && !(b.q.id === q.id && b.c === c))) { U.dire(`« ${esc(n)} » est déjà pris.`, "ko"); return vue(); } noter(); q.n[c] = n; renommer(a, n); apres(); }

/* ---------- la petite barre près de la pièce choisie ---------- */
U.placerPlus = () => { const z = $("#us-outils"); if (z.hidden || !dans()) return; const q = E.K.m.Q.find((x) => x.id === C.sel); if (!q) return; const v = U.volume(q), [x, y] = U.tr(q, (v[0] + v[1]) / 2, (v[4] + v[5]) / 2), p = E.cam.ecran([x, v[3] + 0.25, y]), W = E.V.cv.clientWidth, H = E.V.cv.clientHeight; if (!p) return; z.style.transform = `translate(${Math.round(Math.max(6, Math.min(W - z.offsetWidth - 6, p[0] * W - z.offsetWidth / 2)))}px,${Math.round(Math.max(54, Math.min(H - z.offsetHeight - 70, p[1] * H - z.offsetHeight - 6)))}px)`; };

/* ---------- ce qui manque ou coince ---------- */
function remarques() {
  const L = [], Q = E.ligne.pieces, a = (t) => Q.some((q) => q.t === t), nom = (q) => q.n.av || q.n.yv || P[q.t].nom; if (!Q.length) return ["Touche « Tapis » pour commencer."]; if (!a("tapis")) L.push("Il manque un tapis."); else if (!a("arrivee")) L.push("Aucun colis n'arrivera : pose une « Arrivée » au début d'un tapis."); if (!a("pupitre")) L.push("Il n'y a pas de pupitre : pas de bouton Départ ni d'arrêt d'urgence.");
  for (const o of tapis()) { const fin = U.tr(o, o.p.L + 0.25, 0), dep = Q.some((q) => q.t === "depart" && (() => { const [u, w] = U.loc(o, q.x, q.z); return Math.abs(w) < 0.1 && Math.abs(u - o.p.L + 0.5) < 0.6; })()), suite = Q.some((q) => { if (q.id === o.id || (q.t !== "tapis" && q.t !== "toboggan")) return false; const [u, w] = U.loc(q, fin[0], fin[1]); return u > -0.3 && u < (q.p.L || 2) + 0.05 && Math.abs(w) < 0.55; }); if (!dep && !suite) L.push(`Au bout du tapis ${nom(o)}, les colis tombent par terre : ajoute un tapis, un toboggan ou un « Départ ».`); if (o.id < (chevauche(o) || { id: "" }).id) L.push(`Le tapis ${nom(o)} en chevauche un autre.`); }
  for (const q of Q) if (q.t === "poussoir" && !proche(q.x, q.z, 0.2)) L.push(`Le poussoir ${nom(q)} n'est en face d'aucun tapis.`);
  for (const q of Q) if (q.t === "doseur" && !proche(q.x, q.z, 0.2)) L.push(`La trémie ${nom(q)} n'est au-dessus d'aucun tapis : le produit tombera par terre.`);
  if (a("doseur") && a("arrivee") && !Q.some((q) => q.t === "arrivee" && q.p.quoi === "caisse")) L.push("La trémie n'a rien à remplir : touche une « Arrivée » et, dans « Colis », choisis « caisses à remplir »."); if (C.trop && C.trop.length) L.push(`L'automate n'a que ${U.NE} entrées et ${U.NS} sorties : ${C.trop.length} borne${C.trop.length > 1 ? "s ne sont pas reliées" : " n'est pas reliée"}.`); return L;
}

/* ---------- le panneau ---------- */
const S = (d) => `<svg viewBox="0 0 48 34" aria-hidden="true">${d}</svg>`, ICO = {
  tapis: S('<path class="a" d="M4 14h40v7H4z"/><path d="M4 14h40v7H4zM10 21v9M38 21v9M18 17.500h9m-3-2.500l3 2.500-3 2.500"/>'), arrivee: S('<path class="a" d="M6 5h22v19H6z"/><path d="M6 5h22v19H6zM2 24h44M34 15h9m-3.500-3l3.500 3-3.500 3"/>'), depart: S('<path class="v" d="M20 5h22v19H20z"/><path d="M20 5h22v19H20zM2 24h44M5 15h9m-3.500-3l3.500 3-3.500 3"/>'), toboggan: S('<path class="a" d="M4 8h9l20 15v4L13 12H4z"/><path d="M4 8h9l20 15v4L13 12H4zM35 14v14h10V14M8 12v17M22 20v9"/>'),
  "cellule:bas": S('<path class="a" d="M4 21h40v6H4z"/><path d="M4 21h40v6H4zM10 21V12M38 21V12"/><path class="r" d="M12 17h24"/><rect class="j" x="6.500" y="13.500" width="6" height="7"/>'), "cellule:haut": S('<path class="a" d="M4 24h40v5H4z"/><path d="M4 24h40v5H4zM10 24V4M38 24V4"/><path class="r" d="M12 8h24"/><rect class="j" x="6.500" y="4.500" width="6" height="7"/>'),
  poussoir: S('<path class="g" d="M4 12h20v10H4z"/><path d="M4 12h20v10H4zM24 17h12M8 22v7M20 22v7"/><path class="o" d="M36 8h4v18h-4z"/>'), butee: S('<path class="a" d="M4 25h40v5H4z"/><path d="M4 25h40v5H4zM14 25V4h20v21M24 4V1"/><path class="o" d="M17 10h14v13H17z"/>'), pupitre: S('<path class="g" d="M10 15l28-6v8l-28 6z"/><path d="M10 15l28-6v8l-28 6zM14 22v9h20V18"/><circle class="v" cx="17" cy="17.500" r="2.200"/><circle class="r2" cx="24" cy="16" r="2.200"/><circle class="j" cx="31.500" cy="14.500" r="2.800"/>'),
  colonne: S('<path d="M24 17v13M18 31h12"/><path class="r2" d="M20 2h8v5h-8z"/><path class="j" d="M20 7h8v5h-8z"/><path class="v" d="M20 12h8v5h-8z"/>'), armoire: S('<path class="g" d="M14 3h20v28H14z"/><path d="M14 3h20v28H14zM18 8h12v7H18zM31 18v4"/>'),
  doseur: S('<path class="a" d="M4 26h40v5H4z"/><path class="g" d="M13 3h22l-8 10h-6z"/><path d="M4 26h40v5H4zM13 3h22l-8 10h-6zM17 26v-7h14v7"/><path class="o" d="M21 13h6v3.500h-6z"/>') };
const connue = (k) => { const t = k.split(":")[0]; return !!P[t] && (!U.DESSINS || !!U.DESSINS[t]); };   // un fichier plus ancien à côté : la pièce attend
const PAL = [["Transport", ["tapis", "arrivee", "depart", "toboggan"]], ["Capteurs", ["cellule:bas", "cellule:haut"]], ["Actionneurs", ["poussoir", "butee", "doseur"]], ["Commande", ["pupitre", "colonne", "armoire"]]], COURT = { doseur: "Trémie", arrivee: "Arrivée", depart: "Départ", "cellule:bas": "Cellule basse", "cellule:haut": "Cellule haute", colonne: "Colonne", armoire: "Armoire" };
function vue() {
  if (!dans()) return; const z = $("#us-mission"), q = la(C.sel), nI = C.ES.filter((b) => b.s === "I").length, nQ = C.ES.length - nI, R = remarques(), haut = z.scrollTop;
  let h = `<div class="co-t"><label class="cache-lu" for="co-titre">Le nom de la ligne</label><input id="co-titre" type="text" maxlength="60" value="${esc(E.ligne.titre)}" autocomplete="off"><button type="button" class="co-i" data-o="annulerL" title="Annuler (Ctrl+Z)" aria-label="Annuler"${C.hist.length ? "" : " disabled"}><svg viewBox="0 0 24 24"><path d="M9 14L4.500 9.500 9 5"/><path d="M5 9.500h9a5.500 5.500 0 010 11h-3"/></svg></button><button type="button" class="co-i" data-o="refaireL" title="Rétablir (Ctrl+Y)" aria-label="Rétablir"${C.fut.length ? "" : " disabled"}><svg viewBox="0 0 24 24"><path d="M15 14l4.500-4.500L15 5"/><path d="M19 9.500h-9a5.500 5.500 0 000 11h3"/></svg></button></div><p class="mi-niv">${nI} entrée${nI > 1 ? "s" : ""} sur ${U.NE} · ${nQ} sortie${nQ > 1 ? "s" : ""} sur ${U.NS}</p>`;
  if (q) { const B = C.ES.filter((b) => b.q.id === q.id); h += `<section class="co-s" aria-label="La pièce choisie"><h3>${esc(P[q.t].nom)}</h3><p>${esc(P[q.t].dit)}</p>${P[q.t].par.map((k) => `<label>${esc(k.nom)}<select data-par="${k.id}">${k.choix.map(([v, t]) => `<option value="${v}"${v === q.p[k.id] ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`).join("")}${B.map((b) => `<label>${esc(U.maj(b.dit))}<span class="co-n"><input type="text" data-nom="${b.c}" value="${esc(b.nom)}" maxlength="16" spellcheck="false" autocomplete="off"><code>${b.adr}</code></span></label>`).join("")}<div class="co-b"><button type="button" class="btn sec" data-o="tourner">${demi(q) ? "Retourner" : "Tourner"}</button><button type="button" class="btn sec" data-o="copier">Copier</button><button type="button" class="btn sec" data-o="supprimer">Supprimer</button></div></section>`; }
  if (R.length) h += `<ul class="co-r">${R.slice(0, 5).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  h += `<h3>Ajouter une pièce</h3><p class="mi-note">Touche une pièce : elle se pose. Pour la déplacer, touche-la sur la machine, puis glisse-la.</p>${PAL.map(([t, L]) => `<h4>${t}</h4><div class="co-p">${L.filter(connue).map((k) => `<button type="button" data-piece="${k}" title="${esc(P[k.split(":")[0]].dit)}">${ICO[k]}<span>${COURT[k] || P[k].nom}</span></button>`).join("")}</div>`).join("")}`;
  h += `<h3>Ma ligne</h3><div class="mi-act"><button type="button" class="btn" data-o="programmer">Programmer</button><button type="button" class="btn sec" data-o="enregistrerL">Enregistrer</button><button type="button" class="btn sec" data-o="meslignes">Mes lignes</button><button type="button" class="btn sec" data-o="partager">Partager</button></div>`; z.innerHTML = h; z.scrollTop = haut;
  $("#co-titre").onchange = (e) => { E.ligne.titre = e.target.value.trim().slice(0, 60) || "Ma ligne"; garder(); }; $$("#us-mission [data-par]").forEach((s) => (s.onchange = () => regler(s.dataset.par, s.value))); $$("#us-mission [data-nom]").forEach((s) => (s.onchange = () => nommer(s.dataset.nom, s.value.trim()))); $$("#us-mission [data-piece]").forEach((b) => (b.onclick = () => { const [t, k] = b.dataset.piece.split(":"); ajouter(t, k ? { h: k } : {}); }));
}
const vueM = U.vueMission; U.vueMission = () => (dans() ? vue() : vueM());

/* ---------- enregistrer, ouvrir, partager ---------- */
const lignes = () => (Array.isArray(U.memoire().lignes) ? U.memoire().lignes : []);
U.o_enregistrerL = () => { const d = U.memoire(), L = Array.isArray(d.lignes) ? d.lignes : [], o = { id: C.id || Date.now().toString(36), titre: E.ligne.titre, ligne: E.ligne, prog: U.API.prog, quand: Date.now() }, i = L.findIndex((x) => x.id === o.id); C.id = o.id; if (i >= 0) L[i] = o; else L.unshift(o); d.lignes = L.slice(0, 30); d.ligne = { ligne: E.ligne, prog: U.API.prog, id: C.id }; U.dire(U.memoriser(d) ? `« ${esc(o.titre)} » est enregistrée dans « Mes lignes », sur cet appareil.` : "Le navigateur est plein : enregistre ta ligne dans un fichier (Partager).", "ok"); };
U.o_meslignes = () => { const L = lignes(), d = U.fenetre("Mes lignes", `${L.length ? `<div class="fe-l">${L.map((x, i) => `<div class="co-l"><button type="button" class="fe-m" data-ouvrir="${i}"><span class="no">${i + 1}</span><span><b>${esc(x.titre || "Ma ligne")}</b><small>${(x.ligne.pieces || []).length} pièces · ${new Date(x.quand).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</small></span><span></span></button><button type="button" class="d-x" data-jeter="${i}" aria-label="Supprimer ${esc(x.titre)}">×</button></div>`).join("")}</div>` : "<p>Tu n'as pas encore enregistré de ligne.</p>"}<h3>Partir d'un modèle</h3><div class="fe-l">${MODELES.map((m, i) => m.si && !m.si() ? "" : `<button type="button" class="fe-m" data-modele="${i}"><span class="no">+</span><span><b>${esc(m.nom)}</b><small>${esc(m.dit)}</small></span><span></span></button>`).join("")}</div>`); d.querySelectorAll("[data-ouvrir]").forEach((b) => (b.onclick = () => { const x = lignes()[+b.dataset.ouvrir]; mettreDeCote(); U.fermer(); U.construire({ ligne: x.ligne, prog: x.prog, id: x.id }); })); d.querySelectorAll("[data-jeter]").forEach((b) => (b.onclick = () => { if (b.dataset.sur) { const m = U.memoire(); m.lignes.splice(+b.dataset.jeter, 1); U.memoriser(m); U.o_meslignes(); } else { b.dataset.sur = 1; b.textContent = "Sûr ?"; } })); d.querySelectorAll("[data-modele]").forEach((b) => (b.onclick = () => { const m = MODELES[+b.dataset.modele]; mettreDeCote(); U.fermer(); U.construire({ ligne: m.f() }); })); };
// la ligne en cours va être remplacée : si elle a été travaillée et pas enregistrée, elle passe dans « Mes lignes »
function mettreDeCote() { const d = U.memoire(), c = d.ligne; if (!c || !c.ligne || !c.ligne.pieces || c.ligne.pieces.length < 3 || MODELES.some((m) => m.id !== "vide" && JSON.stringify(U.propre(m.f()).pieces.map((q) => [q.t, q.x, q.z, q.r])) === JSON.stringify(c.ligne.pieces.map((q) => [q.t, q.x, q.z, q.r])) && !(c.prog && !vide(c.prog)))) return; const L = Array.isArray(d.lignes) ? d.lignes : [], i = L.findIndex((x) => x.id === c.id), o = { id: c.id || Date.now().toString(36), titre: c.ligne.titre, ligne: c.ligne, prog: c.prog, quand: Date.now() }; if (i >= 0) L[i] = o; else L.unshift(o); d.lignes = L.slice(0, 30); U.memoriser(d); }
const vide = (p) => !(p.st || "").trim() && !(p.grafcet && p.grafcet.transitions && p.grafcet.transitions.length) && !(p.ladder || []).some((R) => R.l && R.l.some((li) => li.s || (li.c || []).some(Boolean))) && !(p.fbd || []).some((R) => R.e);
const b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }, de64 = (t) => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function compacter(o) { const u = new TextEncoder().encode(JSON.stringify(o)); if (window.CompressionStream) try { return "z" + b64(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer())); } catch (e) { void e; } return "j" + b64(u); }
async function deplier(c) { const u = de64(c.slice(1)); return JSON.parse(new TextDecoder().decode(c[0] === "z" ? gonfler(u) : u)); }
// décompresser ici, sans compter sur le navigateur (les iPad d'avant iOS 16.4 ne savent pas) : le format « deflate » (RFC 1951)
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
function gonfler(u) {
  let p = 0, b = 0, n = 0, fin = 0; const S = []; const bits = (k) => { while (n < k) { if (p >= u.length) throw new Error("lien coupé"); b |= u[p++] << n; n += 8; } const v = b & ((1 << k) - 1); b >>>= k; n -= k; return v; };
  const table = (L) => { const c = new Array(16).fill(0), o = [0, 0], s = []; for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 15; i++) o[i + 1] = o[i] + c[i]; L.forEach((l, i) => { if (l) s[o[l]++] = i; }); return { c, s }; };
  const lire = (T) => { let v = 0, a = 0, i = 0; for (let l = 1; l < 16; l++) { v |= bits(1); const k = T.c[l]; if (v - k < a) return T.s[i + v - a]; i += k; a = (a + k) << 1; v <<= 1; } throw new Error("lien abîmé"); };
  while (!fin) {
    fin = bits(1); const t = bits(2); let TL, TD; if (t === 3) throw new Error("lien abîmé");
    if (t === 0) { b = 0; n = 0; let l = u[p] | (u[p + 1] << 8); p += 4; while (l--) { if (p >= u.length) throw new Error("lien coupé"); S.push(u[p++]); } continue; }
    if (t === 1) { TL = table(Array.from({ length: 288 }, (x, i) => (i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8))); TD = table(new Array(30).fill(5)); }
    else {
      const nl = bits(5) + 257, nd = bits(5) + 1, nc = bits(4) + 4, C = new Array(19).fill(0), L = []; for (let i = 0; i < nc; i++) C[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const T = table(C);
      while (L.length < nl + nd) { const s = lire(T); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (k--) L.push(v); } } TL = table(L.slice(0, nl)); TD = table(L.slice(nl, nl + nd));
    }
    for (;;) { const s = lire(TL); if (s < 256) { S.push(s); continue; } if (s === 256) break; const l = LB[s - 257] + bits(LX[s - 257]), d = lire(TD), r = DB[d] + bits(DX[d]); if (!(r <= S.length) || S.length > 4e6) throw new Error("lien abîmé"); for (let i = 0; i < l; i++) S.push(S[S.length - r]); }
  }
  return new Uint8Array(S);
}
U.gonfler = gonfler;
const paquet = (avec) => ({ v: 1, ligne: Object.assign({}, E.ligne), prog: avec ? U.API.prog : undefined });
U.o_partager = async () => {
  const d = U.fenetre("Partager ma ligne", `<p>Celui qui ouvre le lien reçoit une copie : il peut la modifier sans changer la tienne.</p><label class="co-c"><input type="checkbox" id="pt-p" checked> <span>Donner aussi mon programme</span></label><p class="pa-l"><input type="text" id="pt-l" readonly aria-label="Le lien"></p><div class="rang"><button type="button" class="btn" id="pt-c">Copier le lien</button> <button type="button" class="btn sec" id="pt-f">Télécharger le fichier</button></div><h3>Ouvrir une ligne</h3><p class="mi-note">Un fichier .json enregistré ici, par toi ou par un autre.</p><input type="file" id="pt-o" accept=".json,application/json">`);
  const maj = async () => { const c = await compacter(paquet($("#pt-p").checked)); $("#pt-l").value = (/^http/.test(location.protocol) ? location.origin + location.pathname : "https://si.ka-ilei.com/entrainements/usine.html") + "#ligne=" + c; }; await maj(); $("#pt-p").onchange = maj;
  $("#pt-c").onclick = async (e) => { const i = $("#pt-l"); try { await navigator.clipboard.writeText(i.value); } catch (x) { i.select(); document.execCommand("copy"); } e.target.textContent = "Lien copié"; };
  $("#pt-f").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({ type: "usine-3d" }, paquet($("#pt-p").checked)))], { type: "application/json" })); a.download = (E.ligne.titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w -]+/g, "").trim() || "ligne") + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  $("#pt-o").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; let o = null; try { o = JSON.parse(await f.text()); } catch (x) { o = null; } recevoir(o); }; void d;
};
function recevoir(o) { if (!o || !o.ligne || !Array.isArray(o.ligne.pieces)) { U.dire("Ce n'est pas une ligne de l'Usine 3D, ou le fichier est abîmé.", "ko"); return false; } mettreDeCote(); U.fermer(); U.construire({ ligne: o.ligne, prog: o.prog ? SA.validerProg(o.prog) : null }); U.dire(`« ${esc(E.ligne.titre)} » est ouverte. C'est ta copie.`, "ok"); return true; }

/* ---------- la liste des modes, les liens ---------- */
const autres = U.autresModes; U.autresModes = () => { const n = lignes().length; return (autres ? autres() : "") + `<h3>Construire sa ligne</h3><p>Pose les tapis, les capteurs et les vérins, puis écris le programme. Les adresses se donnent toutes seules.</p><div class="fe-l"><button type="button" class="fe-m" data-o="construire"><span class="no">+</span><span><b>Construire ma ligne</b><small>Onze pièces à assembler</small></span><span class="nt">${n ? `${n} enregistrée${n > 1 ? "s" : ""}` : ""}</span></button></div>`; };
U.o_construire = () => { U.fermer(); if (location.hash) history.replaceState(null, "", location.pathname); U.construire(); };
const avantLien = U.ouvrirLien; U.ouvrirLien = (k, x, h) => { if (k === "construire") { U.construire(); return true; } if (k === "ligne") { const c = h.slice(6); U.construire(); deplier(c).then(recevoir, () => U.dire("Ce lien est abîmé : il manque sans doute la fin.", "ko", 9000)).then(() => history.replaceState(null, "", location.pathname)); return true; } return avantLien ? avantLien(k, x, h) : false; };
U.clicConstruire = clicP; U.surbrillance = surbrillance;
U.aidePlus = (U.aidePlus || "") + `<h3>Construire une ligne</h3><p>Touche une pièce de la liste : elle se pose toute seule, au bout du tapis choisi ou dessus. Glisse-la pour la déplacer ; <b>R</b> la tourne, <b>Suppr</b> l'enlève, <b>Ctrl+Z</b> annule. Un tapis emmène ce qui est posé dessus. Lance le programme : la construction se fige jusqu'à l'arrêt.</p>`;
void G3;
})(window.SIP);
