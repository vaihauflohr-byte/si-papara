/* =====================================================================
   SI Papara — modèle multiphysique : la feuille (22 décembre 2026)
   Poser, relier, déplacer, supprimer, annuler ; lancer le calcul (calcul.js) et montrer les valeurs sur les liens.
   L'état est dans MP.E ; panneau.js (palette, réglages, fichiers), courbes.js (graphes) et missions.js s'en servent.
     MP.E = { M : le modèle, sel : { t: "c", id } ou { t: "l", i }, vue : { x, y, z }, R : le résultat, j : l'instant montré, traces, avant, mission }
   ===================================================================== */
(function (SIP) {
"use strict";
const MP = SIP.MP, LIB = MP.lib, DOM = MP.DOM, esc = SIP.BE.esc, W = 116, H = 96, YP = -17, PAS = 8;
const E = (MP.E = { M: null, sel: null, vue: { x: 0, y: 0, z: 1 }, R: null, j: null, traces: [], avant: null, mission: null, puiss: false, hist: [], fut: [], rempli: 0 });
const $ = (q) => document.querySelector(q), n1 = (v) => Math.round(v * 10) / 10;
let svg, feuille;

/* ---------- le modèle ---------- */
const vide = () => ({ titre: "Mon modèle", duree: 0, comps: [], liens: [] });
const comp = (id) => E.M.comps.find((c) => c.id === id), copie = (x) => JSON.parse(JSON.stringify(x));
const nomDe = (c) => c.nom || LIB[c.type].court || LIB[c.type].nom;
MP.nomDe = nomDe; MP.comp = comp;
const neufId = () => { let n = 1; while (E.M.comps.some((c) => c.id === "c" + n)) n++; return "c" + n; };
const relies = (port) => E.M.liens.filter((l) => l[0] === port || l[1] === port);
const portDe = (cle) => { const [id, k] = cle.split("."), c = comp(id); return c ? LIB[c.type].ports[k] : null; };
const coteDe = (c, k) => { const p = LIB[c.type].ports[k]; return c.r && (p.c === "g" || p.c === "d") ? Object.assign({}, p, { c: p.c === "g" ? "d" : "g" }) : p; };      // c.r : le bloc est retourné
// le point d'un port sur la feuille, et vers où il regarde ; un port « deux » (une masse, une cuve…) sert des deux côtés du bloc : le lien part du côté de l'autre composant (vers)
function endroit(cle, vers) {
  const [id, k] = cle.split("."), c = comp(id), p = coteDe(c, k); let q = p.c; if (vers && p.deux && (q === "g" ? vers.x > c.x + W / 2 + 8 : vers.x < c.x - W / 2 - 8)) q = q === "g" ? "d" : "g";
  return q === "g" ? { x: c.x - W / 2, y: c.y + YP, u: -1, v: 0 } : q === "d" ? { x: c.x + W / 2, y: c.y + YP, u: 1, v: 0 } : q === "b" ? { x: c.x, y: c.y + H / 2 + 3, u: 0, v: 1 } : { x: c.x, y: c.y - H / 2, u: 0, v: -1 };
}
// les points où un port est dessiné : le sien, ou les côtés qui servent ; et celui où l'on peut encore brancher sans se gêner
const pointsDe = (cle) => { if (!portDe(cle).deux) return [endroit(cle)]; const P = relies(cle).map((l) => endroit(cle, comp((l[0] === cle ? l[1] : l[0]).split(".")[0]))), g = P.find((e) => e.u < 0), d = P.find((e) => e.u > 0); return g || d ? [g, d].filter(Boolean) : [endroit(cle)]; };
const placeDe = (cle) => { if (!relies(cle).length) return endroit(cle); if (!portDe(cle).deux) return null; const P = pointsDe(cle); if (P.length > 1) return null; return endroit(cle, { x: P[0].u < 0 ? 1e6 : -1e6 }); };
const portsDe = (c) => Object.keys(LIB[c.type].ports).map((k) => c.id + "." + k);

/* ---------- annuler, garder ---------- */
function noter() { E.hist.push(JSON.stringify(E.M)); if (E.hist.length > 80) E.hist.shift(); E.fut = []; }
MP.noter = noter;
function reprendre(de, vers) { if (!de.length) return; vers.push(JSON.stringify(E.M)); E.M = JSON.parse(de.pop()); if (E.sel && (E.sel.t === "c" ? !comp(E.sel.id) : !E.M.liens[E.sel.i])) E.sel = null; change(); }
MP.annuler = () => reprendre(E.hist, E.fut); MP.refaire = () => reprendre(E.fut, E.hist);
const CLE = () => { const s = SIP.session && SIP.session.get ? SIP.session.get() : null; return "sip-multi:" + (sessionStorage.getItem("sip_prof") ? "prof" : s ? s.eleve_id || s.nom || "eleve" : "appareil"); };
MP.memoire = () => { try { const d = JSON.parse(localStorage.getItem(CLE()) || "null"); return d && typeof d === "object" && !Array.isArray(d) ? d : {}; } catch (e) { return {}; } };
MP.memoriser = (d) => { try { localStorage.setItem(CLE(), JSON.stringify(d)); return true; } catch (e) { return false; } };
const garder = () => { if (E.mission) { if (MP.garderMission) MP.garderMission(); return; } const d = MP.memoire(); d.cours = { M: E.M, traces: E.traces }; MP.memoriser(d); };
MP.garder = garder;

/* ---------- le modèle a changé : redessiner, recalculer si on regardait déjà des courbes ---------- */
function change(o) { o = o || {}; if (!o.calque) garder(); if (E.R && !o.sansCalcul) MP.lancer({ doux: 1 }); dessiner(); if (!o.sansPanneau && MP.panneau) MP.panneau(); if (MP.barre) MP.barre(); if (MP.suiviMission) MP.suiviMission(); }
MP.change = change;
// Un modèle peut venir d'un fichier ou d'une ancienne version : on ne garde que ce que l'atelier connaît, pour ne jamais bloquer la page.
const a = (o, k) => Object.prototype.hasOwnProperty.call(o, k), nombre = (v) => typeof v === "number" && isFinite(v);
MP.propre = function (M) {
  const R = {}, T = {}, N = {}; M = M || {}; if (M.titre) R.titre = String(M.titre).slice(0, 70); if (nombre(M.duree) && M.duree > 0) R.duree = Math.min(M.duree, 1e8);
  R.comps = (Array.isArray(M.comps) ? M.comps : []).filter((c) => c && a(LIB, c.type) && nombre(c.x) && nombre(c.y) && Math.abs(c.x) < 1e5 && Math.abs(c.y) < 1e5).slice(0, 200).map((c, i) => {
    let id = String(c.id).replace(/\W/g, "") || "c" + (i + 1); while (a(T, id)) id += "x"; T[id] = c.type; if (!a(N, c.id)) N[c.id] = id; const p = {};
    (LIB[c.type].par || []).forEach((q) => { const v = c.p && a(c.p, q.id) ? c.p[q.id] : undefined; if (q.choix ? q.choix.some((x) => x[0] === v) : nombre(v)) p[q.id] = v; });
    const k = { id, type: c.type, x: c.x, y: c.y, p }; if (c.r) k.r = 1; if (c.nom) k.nom = String(c.nom).slice(0, 40); return k; });
  const port = (k) => { const [i, q] = String(k).split("."), id = a(N, i) ? N[i] : ""; return id && a(LIB[T[id]].ports, q) ? { k: id + "." + q, d: LIB[T[id]].ports[q].d } : null; }, vus = {};
  R.liens = (Array.isArray(M.liens) ? M.liens : []).map((l) => { const x = Array.isArray(l) && l.length === 2 && port(l[0]), y = x && port(l[1]); if (!y || x.d !== y.d || x.k === y.k) return null; const c = [x.k, y.k].sort().join(">"); if (a(vus, c)) return null; vus[c] = 1; return [x.k, y.k]; }).filter(Boolean);
  return R;
};
/* La feuille en cours va être remplacée (modèle tout prêt, lien, fichier, feuille neuve) : si l'élève y a travaillé, elle passe d'abord dans
   « Mes modèles ». Un modèle tout prêt qu'on n'a pas changé n'est pas copié. Huit copies automatiques au plus ; jamais un modèle qu'il a enregistré lui-même. */
const enTexte = (M) => { const x = Object.assign(vide(), MP.propre(M)); return JSON.stringify([x.comps, x.liens]); };
function proteger(neuf) {
  const d = MP.memoire(), c = d.cours && d.cours.M; if (!c || !MP.propre(c).comps.length) return false;
  const j = enTexte(c); if (j === enTexte(neuf) || (MP.MODELES || []).some((m) => enTexte(m.M) === j)) return false;
  const L = Array.isArray(d.modeles) ? d.modeles : []; if (L.some((m) => enTexte(m.M) === j)) return true;
  L.unshift({ t: Date.now(), auto: 1, M: Object.assign({}, c, { titre: ((c.titre || "Mon modèle").replace(/ \(copie automatique\)$/, "") + " (copie automatique)").slice(0, 70) }), traces: d.cours.traces });
  for (const m of L.filter((x) => x.auto).slice(8)) L.splice(L.indexOf(m), 1);
  d.modeles = L; return MP.memoriser(d);
}
MP.poserModele = function (M, o) {
  o = o || {}; E.garde = !E.mission && !o.calque && proteger(M); const T = o.traces || (M && M.traces) || []; E.M = Object.assign(vide(), MP.propre(M)); E.sel = null; E.R = null; E.j = null; E.avant = null; E.traces = (Array.isArray(T) ? T : []).filter((t) => t && /^(?:[efps]:\w+\.\w+>\w+\.\w+|niv:\w+\.\w+|mes:\w+:\d+)$/.test(t.k)).map((t) => copie(t)); E.hist = []; E.fut = []; E.rempli = 0;
  if (MP.courbes) MP.courbes(); change({ sansCalcul: 1, calque: o.calque }); cadrer();
};

/* ---------- poser un composant, relier ---------- */
const occupe = (x, y, sauf) => E.M.comps.some((c) => c.id !== sauf && Math.abs(c.x - x) < W + 14 && Math.abs(c.y - y) < H + 14);
function placeLibre(x, y) { for (let r = 0; r < 14; r++) for (const [i, j] of [[0, 0], [0, 1], [0, -1], [1, 0], [1, 1], [1, -1], [-1, 0], [-1, 1], [-1, -1]]) { const X = x + i * r * 40, Y = y + j * r * 40; if (!occupe(X, Y)) return [X, Y]; } return [x, y]; }
const grille = (v) => Math.round(v / PAS) * PAS;
const compatibles = (a, b) => { const p = portDe(a), q = portDe(b); return p && q && a.split(".")[0] !== b.split(".")[0] && p.d === q.d && (p.d !== "si" || p.sens !== q.sens); };
// une entrée de signal n'accepte qu'un lien ; les autres ports, autant qu'on veut
const libre = (cle) => { const p = portDe(cle); return p.d === "si" && p.sens === "in" ? !relies(cle).length : true; };
MP.portsPour = (type, cle) => { const p = portDe(cle); return Object.entries(LIB[type].ports).filter(([, q]) => q.d === p.d && (p.d !== "si" || q.sens !== p.sens)).map(([k]) => k); };
// un lien se lit de la source vers la charge, quel que soit le sens du geste : une sortie, puis ce qui se relie des deux côtés, puis une entrée
const rang = (cle) => { const p = portDe(cle); return p.c !== "g" ? 0 : p.deux ? 1 : 2; };
function relier(a, b) {
  if (!compatibles(a, b)) return false; if (E.M.liens.some((l) => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a))) return true;
  const p = portDe(a), [src, dst] = (p.d === "si" ? p.sens === "in" : rang(b) < rang(a)) ? [b, a] : [a, b]; if (p.d === "si") E.M.liens = E.M.liens.filter((l) => l[1] !== dst); E.M.liens.push([src, dst]); return true;
}
MP.ajouter = function (type, o) {
  o = o || {}; noter(); let x, y, r; const e = o.port ? placeDe(o.port) : null, K = o.port ? MP.portsPour(type, o.port) : [], P = LIB[type].ports, face = e && e.u ? (e.u > 0 ? "g" : "d") : "", k0 = K.find((k) => P[k].c === face) || K[0];
  if (o.port && !e) { const c = comp(o.port.split(".")[0]); x = c.x + 40; y = c.y + H + 48; }                  // le port sert déjà : le nouveau se met en dessous
  else if (o.port) { let q = P[k0].c; const d = 78; if (e.u && (q === "g" || q === "d") && q !== face) { r = 1; q = face; } if (e.u) { x = e.x + e.u * (d + W / 2); y = q === "g" || q === "d" ? e.y - YP : e.y + (q === "b" ? -1 : 1) * (H / 2 + 60); } else { y = e.y + e.v * (64 + H / 2); x = q === "g" ? e.x + W / 2 + 40 : q === "d" ? e.x - W / 2 - 40 : e.x; if (q === "g" || q === "d") y -= YP; } }
  else if (o.x != null) { x = o.x; y = o.y; } else { const b = svg.getBoundingClientRect(); x = (b.width / 2 - E.vue.x) / E.vue.z; y = (b.height / 2 - E.vue.y) / E.vue.z; }
  [x, y] = placeLibre(grille(x), grille(y)); const c = { id: neufId(), type, x, y, p: {} }; if (r) c.r = 1; E.M.comps.push(c); if (o.port) relier(o.port, c.id + "." + k0);
  E.sel = { t: "c", id: c.id }; E.rempli = 1; change(); montrer(c); return c;
};
function montrer(c) { const r = svg.getBoundingClientRect(), v = E.vue, m = (W / 2 + 46) * v.z, n = (H / 2 + 44) * v.z, X = c.x * v.z + v.x, Y = c.y * v.z + v.y, bas = MP.basCache ? MP.basCache() : 0; if (X < m) v.x += m - X; if (X > r.width - m) v.x -= X - (r.width - m); if (Y < n) v.y += n - Y; if (Y > r.height - bas - n) v.y -= Y - (r.height - bas - n); dessiner(); }
MP.retourner = () => { const c = E.sel && E.sel.t === "c" && comp(E.sel.id); if (!c) return; noter(); if (c.r) delete c.r; else c.r = 1; change({ sansCalcul: 1 }); };
MP.supprimer = function () { const s = E.sel; if (!s) return; noter(); if (s.t === "c") { E.M.liens = E.M.liens.filter((l) => !l.some((q) => q.split(".")[0] === s.id)); E.M.comps = E.M.comps.filter((c) => c.id !== s.id); E.traces = E.traces.filter((t) => !t.k.includes(s.id + ".") && !t.k.startsWith("mes:" + s.id)); } else E.M.liens.splice(s.i, 1); E.sel = null; change(); };

/* ---------- ce qu'il faut entre deux domaines ---------- */
const ENTRE = { "el-ro": "un moteur", "ro-tr": "une roue, un tambour ou une vis", "el-th": "une résistance chauffante", "hy-ro": "une pompe", "el-tr": "un moteur, puis une roue ou une vis", "el-hy": "un moteur, puis une pompe", "hy-tr": "une pompe et un moteur", "ro-th": "un moteur" };
function refus(a, b) {
  const p = portDe(a), q = portDe(b); if (a.split(".")[0] === b.split(".")[0]) return "Un composant ne se relie pas à lui-même.";
  if (p.d === "si" && q.d === "si") return p.sens === "in" ? "Ce sont deux entrées : un signal part d'une sortie (un capteur, une consigne, un correcteur)." : "Ce sont deux sorties : un signal arrive sur une entrée.";
  if (p.d === "si" || q.d === "si") return "Un signal ne transporte pas de puissance. Pour passer de l'un à l'autre, il faut un capteur, ou un composant que l'on commande (hacheur, interrupteur).";
  const LE = { el: "l'électricité", ro: "la rotation", tr: "la translation", th: "la chaleur", hy: "l'eau" }; return `On ne relie pas ${LE[p.d]} et ${LE[q.d]} directement : il faut ${ENTRE[[p.d, q.d].sort().join("-")] || "un convertisseur"} entre les deux.`;
}

/* ---------- le dessin ---------- */
const FORME = { el: "M-6.500 -6.500H6.500V6.500H-6.500Z", ro: "M-7 0A7 7 0 1 1 7 0A7 7 0 1 1 -7 0Z", tr: "M0 -8.500L8.500 0L0 8.500L-8.500 0Z", th: "M0 -8.500L8 6H-8Z", hy: "M-4.500 -7.500H4.500L8.500 0L4.500 7.500H-4.500L-8.500 0Z", si: "M-5.500 -6L6.500 0L-5.500 6Z" };
MP.formePort = (d) => FORME[d];
// le chemin d'un lien : une courbe souple pour la puissance ; pour un signal qui revient en arrière, des angles droits qui contournent les blocs
const bez = (C, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * C[0][k] + 3 * u * u * t * C[1][k] + 3 * u * t * t * C[2][k] + t * t * t * C[3][k]); };
function trajet(a, b, dom) {
  let P = null; const HB = H / 2 + 17;
  if (dom === "si" && a.u) {
    const x1 = a.x + a.u * 20, haut = a.y - 31, milieu = haut - b.y > 26 ? (haut + b.y) / 2 : b.y - 31 - (a.y + H / 2) > 26 ? (b.y - 31 + a.y + H / 2) / 2 : null;
    if (b.v === 1) { if ((b.x - x1) * a.u > 0 && a.y - b.y > 14) P = [[b.x, a.y]]; else if (haut - b.y > 26) P = [[x1, a.y], [x1, (haut + b.y) / 2], [b.x, (haut + b.y) / 2]]; else { const Y = Math.max(a.y + HB + 16, b.y + 26); P = [[x1, a.y], [x1, Y], [b.x, Y]]; } }
    else if (b.u && (b.x + b.u * 20 - x1) * a.u < 0) { const Y = milieu != null ? milieu : Math.max(a.y, b.y) + HB + 16, x2 = b.x + b.u * 20; P = [[x1, a.y], [x1, Y], [x2, Y], [x2, b.y]]; }
  }
  if (!P) { const d = Math.max(26, Math.min(110, Math.hypot(b.x - a.x, b.y - a.y) * 0.45)), C = [[a.x, a.y], [a.x + a.u * d, a.y + a.v * d], [b.x + b.u * d, b.y + b.v * d], [b.x, b.y]], Q = []; for (let t = 0; t <= 1.0001; t += 0.04) Q.push(bez(C, t)); return { d: `M${n1(a.x)} ${n1(a.y)}C${C.slice(1).map((p) => n1(p[0]) + " " + n1(p[1])).join(" ")}`, Q, vert: Math.abs(b.y - a.y) > Math.abs(b.x - a.x) * 0.8 }; }
  const L = [[a.x, a.y], ...P, [b.x, b.y]], Q = []; let d = `M${n1(a.x)} ${n1(a.y)}`; for (let i = 1; i < L.length; i++) { const [p, q, s2] = [L[i - 1], L[i], L[i + 1]], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 9)); for (let k = 0; k <= n; k++) Q.push([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); if (!s2) { d += `L${n1(q[0])} ${n1(q[1])}`; break; } const l1 = Math.hypot(q[0] - p[0], q[1] - p[1]), l2 = Math.hypot(s2[0] - q[0], s2[1] - q[1]), r = Math.min(10, l1 / 2, l2 / 2), u = [q[0] - ((q[0] - p[0]) * r) / (l1 || 1), q[1] - ((q[1] - p[1]) * r) / (l1 || 1)], v = [q[0] + ((s2[0] - q[0]) * r) / (l2 || 1), q[1] + ((s2[1] - q[1]) * r) / (l2 || 1)]; d += `L${n1(u[0])} ${n1(u[1])}Q${n1(q[0])} ${n1(q[1])} ${n1(v[0])} ${n1(v[1])}`; }
  return { d, Q, vert: false };
}
const trajetLien = (l) => trajet(endroit(l[0], comp(l[1].split(".")[0])), endroit(l[1], comp(l[0].split(".")[0])), portDe(l[0]).d);
MP.traitLien = (d, D) => ({ el: `<path d="${D}" class="ml el"/><path d="${D}" class="ml-i"/>`, ro: `<path d="${D}" class="ml ro"/><path d="${D}" class="ml-t"/>`, tr: `<path d="${D}" class="ml tr"/>`, th: `<path d="${D}" class="ml th"/>`, hy: `<path d="${D}" class="ml hy"/><path d="${D}" class="ml-e"/>`, si: `<path d="${D}" class="ml si"/>` }[d]);
// les deux valeurs d'un lien à l'instant montré
const crete = (R, k, y) => { const m = (R.mx = R.mx || {}); if (m[k] == null) { let v = 0; for (let j = 0; j < y.length; j++) { const a = Math.abs(y[j]); if (a > v) v = a; } m[k] = v; } return m[k]; }, net = (v, m) => (Math.abs(v) < 1.5e-3 * m && Math.abs(v) < 0.02 || Math.abs(v) < 1e-5 * m ? 0 : v);
function valeurs(i) {
  const R = E.R, l = E.M.liens[i], p = portDe(l[0]); if (!R || !R.ok && !R.n || !p) return null; const j = Math.min(R.n - 1, E.j == null ? R.n - 1 : E.j), D = DOM[p.d];
  if (p.d === "si") { const s = MP.signal(R, l[0]); return s ? { s: net(s[j], crete(R, "s" + i, s)), d: p.d } : null; }
  const n = MP.niveau(R, l[0]), q = MP.debitLien(R, i); if (!n) return null; const niv = net(n[j], crete(R, "n" + i, n)), deb = q ? net(q[j], crete(R, "q" + i, q)) : null, e = D.niv === "e" ? niv : deb, f = D.niv === "e" ? deb : niv;
  return { d: p.d, e: e == null ? null : e * D.ke, f: f == null ? null : f * D.kf, P: deb == null ? null : p.d === "th" ? deb : niv * deb };
}
MP.valeursLien = valeurs;
const zero = (v, ref) => (Math.abs(v) < 1e-9 * (ref || 1) || Math.abs(v) < 1e-7 ? 0 : v);
// l'étiquette d'un lien : au-dessus, en dessous, à droite ou à gauche de son milieu, là où elle ne cache pas un bloc
// l'étiquette d'un lien : près de lui, sans couvrir un bloc, ni une autre étiquette, ni un autre lien
let etiq = [], chemins = [];                                                         // les étiquettes déjà posées { x, y, w, h } et les chemins, dans l'ordre des liens
function etiquette(T, w, h, i0) {
  const n = T.Q.length - 1; let best = null;
  [0.5, 0.35, 0.65, 0.2, 0.8].forEach((t, r) => { const i = Math.round(n * t), m = T.Q[i], g = T.Q[Math.max(0, i - 1)], k0 = T.Q[Math.min(n, i + 1)], vert = Math.abs(k0[1] - g[1]) > Math.abs(k0[0] - g[0]) * 0.8, L = vert ? [[w / 2 + 9, 0], [-w / 2 - 9, 0], [0, -h / 2 - 9]] : [[0, -h / 2 - 9], [0, h / 2 + 10], [w / 2 + 9, 0]]; L.forEach(([dx, dy], k) => { const x = m[0] + dx, y = m[1] + dy; let c = r * 8 + k * 6; E.M.comps.forEach((b) => { const ox = (W + w) / 2 - Math.abs(b.x - x), oy = (H + h) / 2 - Math.abs(b.y - y); if (ox > 0 && oy > 0) c += ox * oy * 0.12; }); etiq.forEach((b) => { if (b && Math.abs(b.x - x) < (b.w + w) / 2 + 3 && Math.abs(b.y - y) < (b.h + h) / 2 + 3) c += 60; }); chemins.forEach((q, j) => { if (j === i0 || !q) return; let m2 = 0; for (const z of q.Q) if (Math.abs(z[0] - x) < w / 2 + 3 && Math.abs(z[1] - y) < h / 2 + 3) m2++; c += Math.min(26, m2 * 5); }); if (!best || c < best.c) best = { c, x, y }; }); }); return [best.x, best.y];
}
function lienSVG(l, i, pMax) {
  const p = portDe(l[0]); if (!p || !portDe(l[1])) return ""; const C = chemins[i], D = C.d, v = E.R ? valeurs(i) : null, on = E.sel && E.sel.t === "l" && E.sel.i === i;
  let s = (on ? `<path d="${D}" class="ml-sel"/>` : "");
  if (v && E.puiss && v.P != null && pMax > 0) s += `<path d="${D}" class="ml-p ${p.d}" style="stroke-width:${n1(4 + 22 * Math.sqrt(Math.abs(v.P) / pMax))}px"/>`;
  s += MP.traitLien(p.d, D); if (p.d === "si") { const e = endroit(l[1]); s += `<path d="M0 0L-11 -5.500V5.500Z" transform="translate(${e.x + e.u * 7} ${e.y + e.v * 7}) rotate(${e.u ? (e.u < 0 ? 0 : 180) : e.v > 0 ? -90 : 90})" class="ml-f"/>`; }
  if (v && v.P != null && Math.abs(v.P) > 1e-6 * (pMax || 1)) s += `<path d="${D}" class="ml-c${v.P < 0 ? " rec" : ""}"/>`;
  let t = "";
  if (v) {
    const L2 = v.d === "si" ? [MP.nb(zero(v.s), 3)] : E.puiss ? [v.P == null ? "" : MP.nb(Math.abs(zero(v.P, pMax)), 3) + " W"] : v.d === "th" ? [MP.nb(v.e, 3) + " °C", v.f == null ? "" : MP.nb(Math.abs(zero(v.f)), 3) + " W"] : [MP.nb(zero(v.d === "tr" || v.d === "ro" ? v.f : v.e), 3) + " " + (v.d === "tr" || v.d === "ro" ? DOM[v.d].uf : DOM[v.d].ue), v.e == null || v.f == null ? "" : MP.nb(Math.abs(zero(v.d === "tr" || v.d === "ro" ? v.e : v.f)), 3) + " " + (v.d === "tr" || v.d === "ro" ? DOM[v.d].ue : DOM[v.d].uf)];
    const T = L2.filter(Boolean), w = Math.max(...T.map((x) => x.length)) * 6.7 + 12, h = T.length * 15 + 5, [x, y] = etiquette(C, w, h, i); etiq[i] = { x, y, w, h };
    if (T.length) t = `<g class="ml-v ${v.d}"><rect x="${n1(x - w / 2)}" y="${n1(y - h / 2)}" width="${n1(w)}" height="${h}" rx="5"/>${T.map((x2, k) => `<text x="${n1(x)}" y="${n1(y - h / 2 + 15 + k * 15)}" text-anchor="middle">${x2}</text>`).join("")}</g>`;
  }
  return { s, t };
}
function blocSVG(c) {
  const d = LIB[c.type], on = E.sel && E.sel.t === "c" && E.sel.id === c.id, p = MP.valeurs(c), douteux = !MP.tait() && (d.par || []).some((q) => q.doute && q.doute(p[q.id], p)), nom = nomDe(c);
  let s = `<g transform="translate(${c.x} ${c.y})" class="mb c-${d.cat}${on ? " on" : ""}${E.vise && E.vise.split(".")[0] === c.id ? " vise" : ""}"><rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" rx="11" class="mb-f"/><g transform="translate(0 ${YP})${c.r && !/<text/.test(d.img) ? " scale(-1 1)" : ""}" class="mi">${d.img}</g><text y="22" text-anchor="middle" class="mb-n"${nom.length > 17 ? ` textLength="106" lengthAdjust="spacingAndGlyphs"` : ""}>${esc(nom)}</text><text y="37" text-anchor="middle" class="mb-v">${esc(d.dit(p))}</text>${douteux ? `<g transform="translate(${W / 2 - 13} ${H / 2 - 13})" class="mb-d"><circle r="9"/><text y="5" text-anchor="middle">?</text></g>` : ""}`;
  Object.entries(d.ports).forEach(([k, q]) => { const cle = c.id + "." + k, br = relies(cle).length > 0; pointsDe(cle).forEach((e) => { s += `<path d="${FORME[q.d]}" transform="translate(${e.x - c.x} ${e.y - c.y})${q.d === "si" ? ` rotate(${q.sens === "in" ? { g: 0, d: 180, b: -90, h: 90 }[coteDe(c, k).c] : { g: 180, d: 0, b: 90, h: -90 }[coteDe(c, k).c]})` : ""}" class="mp ${q.d}${br ? " br" : ""}${E.vise === cle ? " vise" : ""}${E.depuis && E.depuis !== cle ? (compatibles(E.depuis, cle) ? " oui" : " non") : ""}"/>`; }); });
  return s + "</g>";
}
// les « + » du composant choisi : un par port où l'on peut encore brancher quelque chose
const plus = () => { if (!E.sel || E.sel.t !== "c" || E.depuis) return []; const c = comp(E.sel.id); if (!c) return []; return portsDe(c).filter(libre).map((k) => { const e = placeDe(k); return e && { k, x: e.x + e.u * 26, y: e.y + e.v * 26 }; }).filter(Boolean); };
function dessiner() {
  if (!svg) return; const v = E.vue; feuille.setAttribute("transform", `translate(${n1(v.x)} ${n1(v.y)}) scale(${v.z})`); $("#mp-pts").setAttribute("patternTransform", `translate(${n1(v.x)} ${n1(v.y)}) scale(${v.z})`);
  let pMax = 0; if (E.R && E.R.n) E.M.liens.forEach((l, i) => { const q = valeurs(i); if (q && q.P != null) pMax = Math.max(pMax, Math.abs(q.P)); });
  etiq = []; chemins = E.M.liens.map((l) => (portDe(l[0]) && portDe(l[1]) ? trajetLien(l) : null)); const Li = E.M.liens.map((l, i) => lienSVG(l, i, pMax)); let tmp = ""; if (E.depuis && E.doigt) { const v2 = E.vise && comp(E.vise.split(".")[0]), a = endroit(E.depuis, v2 || { x: E.doigt[0] }), b = E.vise ? endroit(E.vise, comp(E.depuis.split(".")[0])) : { x: E.doigt[0], y: E.doigt[1], u: -a.u, v: -a.v }; tmp = `<g class="ml-neuf">${MP.traitLien(portDe(E.depuis).d, trajet(a, b, E.vise ? portDe(E.depuis).d : "").d)}</g>`; }
  feuille.innerHTML = `<g class="g-l">${Li.map((x) => (x ? x.s : "")).join("")}${tmp}</g><g class="g-b">${E.M.comps.map(blocSVG).join("")}</g><g class="g-v">${Li.map((x) => (x ? x.t : "")).join("")}</g><g>${plus().map((q) => `<g transform="translate(${n1(q.x)} ${n1(q.y)})" class="mp-plus"><circle r="13"/><path d="M-6 0H6M0 -6V6"/></g>`).join("")}</g>`;
  const z = $("#mp-zoom"); if (z) z.textContent = Math.round(v.z * 100) + " %"; const vd = $("#mp-vide"); if (vd) vd.hidden = E.M.comps.length > 0; svg.classList.toggle("simu", !!E.R);
}
MP.dessiner = dessiner;
function toutVoir() {
  const r = svg.getBoundingClientRect(), C = E.M.comps, bas = MP.basCache ? MP.basCache() : 0; if (!C.length || !r.width) { E.vue = { x: r.width / 2, y: r.height / 2, z: r.width < 620 ? 0.8 : 1 }; return dessiner(); }
  const x0 = Math.min(...C.map((c) => c.x)) - W / 2 - 42, x1 = Math.max(...C.map((c) => c.x)) + W / 2 + 42, y0 = Math.min(...C.map((c) => c.y)) - H / 2 - 30, y1 = Math.max(...C.map((c) => c.y)) + H / 2 + 26, h = Math.max(120, r.height - bas), z = Math.max(0.3, Math.min(r.width < 620 ? 0.8 : 1.25, r.width / (x1 - x0), h / (y1 - y0)));
  E.vue = { z, x: r.width / 2 - ((x0 + x1) / 2) * z, y: h / 2 - ((y0 + y1) / 2) * z }; dessiner();
}
MP.toutVoir = toutVoir;
// au téléphone, tout voir d'un coup rend les blocs illisibles : on garde une taille lisible, centrée sur le bloc choisi, sinon sur le début de la chaîne
function cadrer() { toutVoir(); if (window.innerWidth >= 980 || !E.M.comps.length) return; const v = E.vue, mini = Math.min(0.68, svg.getBoundingClientRect().width / 520); if (v.z >= mini) return; const r = svg.getBoundingClientRect(), h = Math.max(120, r.height - (MP.basCache ? MP.basCache() : 0)), C = E.M.comps, c = E.sel && E.sel.t === "c" ? comp(E.sel.id) : null, x0 = Math.min(...C.map((k) => k.x)) - W / 2 - 14, y = c ? c.y : (Math.min(...C.map((k) => k.y)) + Math.max(...C.map((k) => k.y))) / 2; E.vue = { z: mini, x: c ? r.width / 2 - c.x * mini : -x0 * mini, y: h / 2 - y * mini }; dessiner(); }
MP.cadrer = cadrer;
MP.zoomer = (k, cx, cy) => { const r = svg.getBoundingClientRect(), v = E.vue, z = Math.max(0.3, Math.min(2.5, v.z * k)); if (cx == null) { cx = r.width / 2; cy = r.height / 2; } v.x = cx - ((cx - v.x) * z) / v.z; v.y = cy - ((cy - v.y) * z) / v.z; v.z = z; dessiner(); };

/* ---------- le doigt et la souris ---------- */
const ici = (e) => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, monde = (p) => [(p[0] - E.vue.x) / E.vue.z, (p[1] - E.vue.y) / E.vue.z];
function viser(p, tactile) {
  const [x, y] = monde(p), z = E.vue.z, r = (tactile ? 22 : 13) / Math.min(1.2, z);
  const pl = plus().find((q) => Math.hypot(q.x - x, q.y - y) < Math.max(14, r)); if (pl) return { t: "plus", k: pl.k };
  let best = null; E.M.comps.forEach((c) => portsDe(c).forEach((k) => pointsDe(k).forEach((e) => { const d = Math.hypot(e.x + e.u * 4 - x, e.y + e.v * 4 - y); if (d < r && (!best || d < best.d)) best = { t: "port", k, d }; }))); if (best) return best;
  for (let i = E.M.comps.length - 1; i >= 0; i--) { const c = E.M.comps[i]; if (Math.abs(c.x - x) < W / 2 && Math.abs(c.y - y) < H / 2) return { t: "c", id: c.id }; }
  let lien = null; E.M.liens.forEach((l, i) => { if (!portDe(l[0]) || !portDe(l[1])) return; const C = trajetLien(l); for (const q of C.Q) { const d = Math.hypot(q[0] - x, q[1] - y); if (d < (tactile ? 18 : 11) / Math.min(1, z) && (!lien || d < lien.d)) lien = { t: "l", i, d }; } const q = etiq[i]; if (E.R && !lien && q && Math.abs(q.x - x) < q.w / 2 && Math.abs(q.y - y) < q.h / 2) lien = { t: "l", i, d: 9 }; });
  return lien || { t: "fond" };
}
MP.choisir = (s) => { E.sel = s; dessiner(); if (MP.panneau) MP.panneau(); if (MP.barre) MP.barre(); };
const doigts = new Map(); let geste = null;
function bas(e) {
  if (e.button > 0) return; svg.focus({ preventScroll: true }); if (MP.fermerMenus) MP.fermerMenus(); const p = ici(e); doigts.set(e.pointerId, p); try { svg.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
  if (doigts.size === 2) { const [a, b] = [...doigts.values()]; geste = { t: "pince", d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; E.depuis = E.vise = null; return dessiner(); }
  const q = viser(p, e.pointerType !== "mouse"); geste = { t: q.t, q, p0: p, p, bouge: false };
  if (q.t === "c") { const c = comp(q.id), [x, y] = monde(p); geste.dx = c.x - x; geste.dy = c.y - y; if (!E.sel || E.sel.id !== q.id) MP.choisir({ t: "c", id: q.id }); else geste.deja = true; }
  if (q.t === "port") { E.depuis = q.k; E.doigt = monde(p); dessiner(); }
}
function bouge(e) {
  if (!doigts.has(e.pointerId)) { if (e.pointerType === "mouse") { const q = viser(ici(e)); svg.style.cursor = q.t === "port" ? "crosshair" : q.t === "c" ? "grab" : q.t === "l" || q.t === "plus" ? "pointer" : "default"; } return; }
  const p = ici(e); doigts.set(e.pointerId, p); if (!geste) return;
  if (geste.t === "pince") { const [a, b] = [...doigts.values()]; if (!b) return; const d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; E.vue.x += m[0] - geste.m[0]; E.vue.y += m[1] - geste.m[1]; MP.zoomer(d / geste.d, m[0], m[1]); geste.d = d; geste.m = m; return; }
  if (!geste.bouge && Math.hypot(p[0] - geste.p0[0], p[1] - geste.p0[1]) < 5) return;
  if (geste.t === "c") { if (!geste.bouge) noter(); const [x, y] = monde(p), c = comp(geste.q.id); c.x = grille(x + geste.dx); c.y = grille(y + geste.dy); aligner(c); dessiner(); }
  else if (geste.t === "port") { E.doigt = monde(p); const q = viser(p, true); E.vise = q.t === "port" && q.k !== E.depuis && compatibles(E.depuis, q.k) ? q.k : q.t === "c" ? portsDe(comp(q.id)).find((k) => compatibles(E.depuis, k) && libre(k)) || null : null; dessiner(); }
  else if (geste.t === "fond" || geste.t === "l" || geste.t === "plus") { E.vue.x += p[0] - geste.p[0]; E.vue.y += p[1] - geste.p[1]; dessiner(); }
  geste.bouge = true; geste.p = p;
}
// un port presque en face d'un autre : le bloc se cale, le lien est droit
function aligner(c) { E.M.liens.forEach((l) => { const i = l.findIndex((k) => k.split(".")[0] === c.id); if (i < 0) return; const a = endroit(l[i]), b = endroit(l[1 - i]); if (a.u && b.u && Math.abs(a.y - b.y) < 11) c.y += b.y - a.y; if (a.v && b.v && Math.abs(a.x - b.x) < 11) c.x += b.x - a.x; }); }
function leve(e) {
  doigts.delete(e.pointerId); const g = geste; if (!g) return; if (g.t === "pince") { geste = null; return; } geste = null; const p = ici(e);
  if (g.t === "port") {
    const de = E.depuis, vers = E.vise, q = viser(p, true); E.depuis = E.vise = E.doigt = null;
    if (!g.bouge) { if (E.enAttente && E.enAttente !== de) { const a = E.enAttente; E.enAttente = null; return finir(a, de); } if (libre(de) && MP.menuPlus && !relies(de).length) { MP.choisir({ t: "c", id: de.split(".")[0] }); return MP.menuPlus(de, p); } return MP.choisir({ t: "c", id: de.split(".")[0] }); }
    if (vers) return finir(de, vers); dessiner(); if (q.t === "port" && q.k !== de) return MP.dire(refus(de, q.k), "att"); if (q.t === "c" && q.id !== de.split(".")[0]) { const k = portsDe(comp(q.id))[0]; return MP.dire(refus(de, portsDe(comp(q.id)).find((x) => portDe(x).d !== "si") || k), "att"); } if (q.t === "fond" && MP.menuPlus) return MP.menuPlus(de, p); return;
  }
  if (g.t === "c" && g.bouge) return change({ sansCalcul: 1, sansPanneau: 1 });
  const tel = window.innerWidth < 980; if (g.bouge) return; if (g.t === "plus") return MP.menuPlus(g.q.k, p); if (g.t === "c" && g.deja && tel) return MP.feuilleTel("pan");       // au téléphone : un deuxième appui ouvre les réglages
  if (g.t === "l") { MP.choisir({ t: "l", i: g.q.i }); if (tel) MP.feuilleTel("pan"); return; } if (g.t === "fond") MP.choisir(null);
}
function finir(a, b) { noter(); if (relier(a, b)) { E.sel = { t: "l", i: E.M.liens.findIndex((l) => l.includes(a) && l.includes(b)) }; change(); } else { E.hist.pop(); MP.dire(refus(a, b), "att"); dessiner(); } }
const clavier = (e) => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return; const k = e.key;
  if ((k === "Delete" || k === "Backspace") && E.sel) { e.preventDefault(); MP.supprimer(); } else if ((e.ctrlKey || e.metaKey) && /^z$/i.test(k)) { e.preventDefault(); e.shiftKey ? MP.refaire() : MP.annuler(); } else if ((e.ctrlKey || e.metaKey) && /^y$/i.test(k)) { e.preventDefault(); MP.refaire(); } else if (k === "Escape") { if (document.body.classList.contains("grand-co") && !E.sel) { MP.agrandir(); return; } if (MP.fermerMenus) MP.fermerMenus(); MP.choisir(null); }
  else if (E.sel && E.sel.t === "c" && /^Arrow/.test(k) && document.activeElement === svg) { e.preventDefault(); const c = comp(E.sel.id); noter(); c.x += k === "ArrowLeft" ? -PAS : k === "ArrowRight" ? PAS : 0; c.y += k === "ArrowUp" ? -PAS : k === "ArrowDown" ? PAS : 0; change({ sansCalcul: 1, sansPanneau: 1 }); }
};

/* ---------- le calcul ---------- */
// ce qui empêche un modèle de marcher, dit avec les mots de l'élève
MP.diagnostic = function () {
  const M = E.M, T = M.comps.map((c) => c.type), dit = []; if (!M.comps.length) return ["La feuille est vide : pose d'abord une batterie, puis ce qu'elle alimente."];
  if (!T.some((t) => ["batterie", "source", "panneau", "masvar", "forceext"].includes(t)) && !M.comps.some((c) => (c.type === "masse" && MP.valeurs(c).a) || (c.type === "corps") || c.type === "reservoir")) dit.push("Rien n'alimente ce modèle : ajoute une batterie ou une alimentation.");
  const seuls = M.comps.filter((c) => M.comps.length > 1 && !portsDe(c).some((k) => relies(k).length)); if (seuls.length) dit.push(`${seuls.map((c) => "« " + nomDe(c) + " »").join(", ")} ${seuls.length > 1 ? "ne sont reliés" : "n'est relié"} à rien.`);
  M.comps.forEach((c) => { const d = LIB[c.type], lb = Object.entries(d.ports).filter(([k, q]) => q.d !== "si" && !q.libre && !relies(c.id + "." + k).length); if (["reducteur", "roue", "vis", "hacheur", "resistance", "bobine", "interrupteur", "conduite", "pompe"].includes(c.type) && lb.length === 1 && Object.keys(d.ports).some((k) => relies(c.id + "." + k).length)) dit.push(`« ${nomDe(c)} » : rien n'est branché côté ${lb[0][1].n}.`); });
  return dit;
};
// une mission peut taire les valeurs douteuses, pour que l'élève les cherche lui-même
MP.tait = () => !!(E.mission && E.mission.m.sansDoute && !E.mission.S.doute);
MP.doutes = () => MP.tait() ? [] : E.M.comps.flatMap((c) => { const p = MP.valeurs(c); return (LIB[c.type].par || []).filter((q) => q.doute && q.doute(p[q.id], p)).map((q) => ({ id: c.id, q: q.id, t: `« ${nomDe(c)} », ${q.nom.toLowerCase()} : ${q.doute(p[q.id], p)}` })); });
// les grandeurs les plus parlantes, quand l'élève n'en a choisi aucune : ce qui se passe au bout de la chaîne, puis le courant du convertisseur
function tracesParDefaut() {
  const M = E.M, T = []; const lien = (f) => M.liens.findIndex((l) => l.some(f)), cat = (k) => { const c = comp(k.split(".")[0]); return LIB[c.type].cat; }, d = (l) => portDe(l[0]).d;
  let i = lien((k) => ["agir", "chal", "eau"].includes(cat(k)) && portDe(k).d !== "si"); if (i < 0) i = lien((k) => cat(k) === "trans"); if (i < 0) i = lien((k) => cat(k) === "conv" && portDe(k).d !== "el" && portDe(k).d !== "si"); if (i < 0) i = M.liens.findIndex((l) => d(l) !== "si");
  if (i >= 0) T.push({ k: cleLien(i, { el: "e", ro: "f", tr: "f", th: "e", hy: "f" }[d(M.liens[i])]) }); else { const m = M.comps.find((c) => c.type === "moteur" || c.type === "masvar"); if (m) return [{ k: `niv:${m.id}.ro` }]; const x = M.comps.find((c) => LIB[c.type].ports && Object.values(LIB[c.type].ports)[0].d !== "si"); return x ? [{ k: `niv:${portsDe(x).find((k) => portDe(k).d !== "si")}` }] : []; }
  const m = M.comps.find((c) => ["moteur", "chauffante"].includes(c.type) && relies(c.id + ".el").length); if (m) { const j = M.liens.findIndex((l) => l.includes(m.id + ".el")); T.push({ k: cleLien(j, "f") }); } return T;
}
const cleLien = (i, q) => `${q}:${E.M.liens[i][0]}>${E.M.liens[i][1]}`; MP.cleLien = cleLien;
MP.lancer = function (o) {
  o = o || {}; const pb = MP.diagnostic(); if (!E.M.comps.length) { if (!o.doux) MP.dire(pb[0], "att"); E.R = null; if (MP.courbes) MP.courbes(); return; }
  E.D = E.M.duree || MP.dureeAuto(E.M); if (!E.M.duree && E.avant && E.avant.D > E.D && E.avant.D < 20 * E.D) E.D = E.avant.D;          // on compare deux réglages sur la même durée
  let R; try { R = MP.simuler(E.M, { duree: E.D }); } catch (e) { R = { ok: false, n: 0, vide: true, x: [], err: e.message }; }
  const jx = E.j; E.R = R.n > 1 ? R : null; E.j = jx != null && E.R && jx < R.n - 1 ? jx : null; E.pb = pb;
  if (!E.R) { if (!o.doux) MP.dire(pb[0] || "Le calcul n'aboutit pas : vérifie les liens et les valeurs.", "ko"); } else {
    if (!E.traces.some((t) => MP.courbe(t.k))) E.traces = tracesParDefaut(); if (!o.doux) { const enorme = R.x.some((y, i) => Math.abs(y[y.length - 1]) > 1e7 && R.S.dom[i] !== "hy"), dt = MP.doutes(); if (!R.ok) MP.dire(`Le calcul s'arrête à ${MP.nb(R.arret, 3)} s : une valeur devient trop grande. Vérifie les réglages.`, "ko"); else if (enorme) MP.dire("Une grandeur s'emballe : rien ne la freine. Ajoute une masse, une inertie ou une charge.", "att"); else if (dt.length) MP.dire(dt[0].t, "att"); else if (pb.length) MP.dire(pb[0], "att"); else MP.dire(""); }
  }
  dessiner(); if (MP.courbes) MP.courbes(o); if (MP.panneau && !o.doux) MP.panneau(); if (MP.barre) MP.barre(); if (MP.suiviMission) MP.suiviMission();
};
MP.arreter = () => { E.R = null; E.j = null; E.avant = null; dessiner(); if (MP.courbes) MP.courbes(); if (MP.panneau) MP.panneau(); if (MP.barre) MP.barre(); };
/* une courbe par sa clé : « e:c1.s>c2.el » (effort d'un lien), « f:… » (flux), « p:… » (puissance), « s:… » (signal), « niv:c2.ro », « mes:c5:0 » */
MP.courbe = function (k) {
  const R = E.R; if (!R) return null; const [t, a, b] = k.split(":");
  if (t === "mes") { const K = R.S.par[a], m = K && K.d.mes && K.d.mes[+b]; if (!m) return null; const y = m.y(R, K); return y ? { y, nom: `${m.nom} · ${nomDe(comp(a))}`, court: m.nom, u: m.u } : null; }
  if (t === "niv") { const y = MP.niveau(R, a), p = portDe(a); if (!y || !p) return null; const D = DOM[p.d], f = D.niv === "f"; return { y: Array.from(y, (v) => v * (f ? D.kf : D.ke)), nom: `${f ? D.flux : D.eff} · ${nomDe(comp(a.split(".")[0]))}`, court: f ? D.flux : D.eff, u: f ? D.uf : D.ue }; }
  const [u, v] = a.split(">"), i = E.M.liens.findIndex((l) => l[0] === u && l[1] === v); if (i < 0 || !portDe(u) || !R.S.liens[i]) return null; const p = portDe(u), D = DOM[p.d], cu = comp(u.split(".")[0]), cv = comp(v.split(".")[0]), ou = `${nomDe(cu)} → ${nomDe(cv)}`;
  if (p.d === "si") { const y = MP.signal(R, u); return y ? { y, nom: `Signal · ${ou}`, court: `Signal · ${nomDe(cu)}`, u: LIB[cu.type].us || uniteSignal(cu.id) } : null; }
  const n = MP.niveau(R, u), q = t === "p" || (t === "e") !== (D.niv === "e") ? MP.debitLien(R, i) : null; if (!n) return null;
  if (t === "p") return q ? { y: MP.puissance(p.d, n, q), nom: `Puissance · ${ou}`, court: "Puissance", u: "W" } : null; if (t === "f" && p.d === "th") return q ? { y: q, nom: `Flux thermique · ${ou}`, court: "Flux thermique", u: "W" } : null;
  const eff = t === "e", y = eff === (D.niv === "e") ? n : q; if (!y) return null; const f = eff ? D.ke : D.kf; return { y: f === 1 ? y : Array.from(y, (x) => x * f), nom: `${eff ? D.eff : D.flux} · ${ou}`, court: eff ? D.eff : D.flux, u: eff ? D.ue : D.uf };
};
// l'unité d'un signal remonte jusqu'au capteur : une consigne comparée à des rad/s est en rad/s
function uniteSignal(id, prof) { prof = prof || 0; if (prof > 6) return ""; const c = comp(id); if (!c) return ""; if (LIB[c.type].us) return LIB[c.type].us; if (c.type === "comparateur") { for (const k of ["m", "p"]) { const l = E.M.liens.find((x) => x[1] === `${id}.${k}`); if (l && comp(l[0].split(".")[0]).type !== "consigne") return uniteSignal(l[0].split(".")[0], prof + 1); } return ""; } if (c.type === "consigne") { const l = E.M.liens.find((x) => x[0] === `${id}.s`); if (l && comp(l[1].split(".")[0]).type === "comparateur") return uniteSignal(l[1].split(".")[0], prof + 1); } return ""; }

/* ---------- au démarrage ---------- */
MP.brancherFeuille = function () {
  svg = $("#mp-svg"); feuille = $("#mp-feuille"); svg.addEventListener("pointerdown", bas); svg.addEventListener("pointermove", bouge); svg.addEventListener("pointerup", leve);
  svg.addEventListener("pointercancel", (e) => { doigts.delete(e.pointerId); geste = null; E.depuis = E.vise = E.doigt = null; dessiner(); }); svg.addEventListener("wheel", (e) => { e.preventDefault(); const p = ici(e); MP.zoomer(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), p[0], p[1]); }, { passive: false });
  svg.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false }); document.addEventListener("keydown", clavier);
  let l0 = 0; new ResizeObserver(() => { const r = svg.getBoundingClientRect(); if (Math.abs(r.width - l0) > 60) { l0 = r.width; cadrer(); } }).observe(svg);
};
Object.assign(MP, { endroit, placeDe, relies, portDe, compatibles, relier, vide, W, H });
})(window.SIP);
