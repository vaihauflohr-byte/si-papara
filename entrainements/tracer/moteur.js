/* =====================================================================
   SI Papara — « À toi de tracer » : le moteur (Terminale, 22 décembre 2026)
   Page entrainements/tracer.html. L'élève part d'un point et tire une flèche ; le site vérifie, dans cet ordre,
   le point, la direction, le sens puis la longueur, et dit laquelle des quatre choses est à revoir.
     #                    les deux séries, et tous les dessins un par un
     #forces/3/2          série n° 3, dessin 2 (cinq dessins, sur 20)
     #forces/3/bilan      la note et ce qu'il faut revoir
     #dessin/planeur      un seul dessin, sans note
   Barème d'un dessin : 4 points. Forces : 1 point pour le bilan des actions, 3 pour les flèches. Vitesses : 4 pour les flèches.
   Juste du premier coup : tous les points ; au deuxième essai : la moitié (un quart si seule la longueur est fausse) ; ensuite, le corrigé.
   Les dessins sont dans figures.js. La note part toute seule à la fin (résultat « externe », modules tracer-forces et tracer-vitesses).
   ===================================================================== */
(function (SIP) {
"use strict";
const TR = SIP.TR, BE = SIP.BE, { esc, dec } = BE, FIG = TR.figures, $app = document.getElementById("app"), RACINE = "../", L = 640, H = 400, NB = 5;
const session = () => (SIP.session && SIP.session.get ? SIP.session.get() : null), apercu = () => !!(SIP.apercu && SIP.apercu.actif && SIP.apercu.actif());
const pts = (x) => dec(Math.round(x * 100) / 100, 2).replace(/,?0+$/, ""), n20 = (x) => pts(Math.round(x * 4) / 4);
const SERIES = {
  forces: { module: "tracer-forces", titre: "Les forces", quoi: "Fais le bilan des actions, puis trace chaque force : le bon point, la bonne direction, le bon sens.", img: "robot-pousse", ordre: [1, 2, 2, 3, 3] },
  vitesses: { module: "tracer-vitesses", titre: "Les vitesses et les accélérations", quoi: "Roue, pale, engrenage, virage : trace la vitesse d'un point et compare les longueurs.", img: "roue", ordre: [1, 2, 2, 3, 3] }
};

/* ---------- la géométrie ---------- */
const n1 = (v) => Math.round(v * 10) / 10, rad = (a) => (a * Math.PI) / 180, deg = (r) => (r * 180) / Math.PI, mod = (a) => ((a % 360) + 360) % 360;
const ecart = (a, b) => { const d = mod(a - b); return d > 180 ? d - 360 : d; };                         // a − b, entre −180 et 180
const pol = (x, y, a, l) => [x + l * Math.cos(rad(a)), y - l * Math.sin(rad(a))];
function place(x, y, a, m = 8) { const c = Math.cos(rad(a)), s = -Math.sin(rad(a)); return Math.min(c > 1e-6 ? (L - m - x) / c : c < -1e-6 ? (m - x) / c : 1e9, s > 1e-6 ? (H - m - y) / s : s < -1e-6 ? (m - y) / s : 1e9); }   // la place qui reste avant le bord

/* ---------- un dessin prêt à l'emploi : tirage, miroir, corrigé ---------- */
function monter(F, graine) {
  const p = F.tirer(BE.alea(graine)), s = F.scene(p), m = !!p.m, mx = (x) => (m ? L - x : x), ma = (a) => mod(m ? 180 - a : a), D = { F, p, m, fond: s.fond, pts: {} };
  Object.entries(s.points).forEach(([k, [x, y, dx, dy]]) => { D.pts[k] = { x: mx(x), y, lx: mx(x) + (m ? -dx : dx), ly: y + dy, nom: (s.noms || {})[k] || k }; });
  D.donnes = (s.donnes || []).map((d) => ({ x: d.libre ? mx(d.libre[0]) : D.pts[d.pt].x, y: d.libre ? d.libre[1] : D.pts[d.pt].y, a: ma(d.a), l: d.l, nom: d.nom, c: d.c }));
  D.vec = F.vecteurs(p).map((q) => Object.assign({}, q, { a: q.a == null ? null : ma(q.a), pieges: (q.pieges || []).map((x) => ({ a: ma(x.a), t: x.t })), mSens: m && q.mSensM ? q.mSensM : q.mSens }));
  D.droites = [0, 90].concat((s.droites || []).map(ma));
  D.aide = (fin) => { if (!F.aide) return null; const A = F.aide(p, fin), q = (P) => [mx(P[0]), P[1]]; return { lignes: (A.lignes || []).map((l) => l.map(q)), droits: (A.droits || []).map(([x, y, a]) => [mx(x), y, m ? 90 - a : a]), I: A.I ? q(A.I) : null }; };
  D.suite = F.suite ? F.suite(p).map((d) => ({ x: mx(d.x), y: d.y, a: ma(d.a), l: d.l, nom: d.nom })) : [];
  D.consigne = m && F.consigneM ? F.consigneM(p) : F.consigne(p); D.fin = F.fin(p);
  const N = (D.normes = F.normes ? F.normes(p) : null); D.sol = {};
  const ech = N ? Math.min(130, 158 / Math.max(...Object.values(N)), ...D.vec.map((q) => (place(D.pts[q.pt].x, D.pts[q.pt].y, q.a, 20)) / N[q.id])) : 0;
  D.vec.forEach((q) => {
    if (q.nul) { D.sol[q.id] = { pt: q.pt, nul: true }; return; }
    const r = q.l || {}, base = (x) => (typeof x === "number" ? x : D.sol[x].l);
    let l = N ? N[q.id] * ech : r.eg != null ? base(r.eg) * r.k : r.sup ? base(r.sup) * 1.45 : r.inf ? base(r.inf) * 0.55 : 84;
    D.sol[q.id] = { pt: q.pt, a: q.a, l: Math.min(l, place(D.pts[q.pt].x, D.pts[q.pt].y, q.a)) };
  });
  return D;
}

/* ---------- la vérification : le point, la direction, le sens, la longueur ---------- */
function juger(D, q, T) {
  const t = T[q.id]; if (!t) return { ok: false, quoi: "rien", dit: "Pas encore tracé." };
  if (q.nul) return t.nul ? { ok: true } : { ok: false, quoi: "nul", dit: q.mNul };
  if (t.nul) return { ok: false, quoi: "nul", dit: q.mNul || "Ce vecteur n'est pas nul : ce point se déplace." };
  if (t.pt !== q.pt) return { ok: false, quoi: "Le point", dit: q.mPt };
  const e = Math.abs(ecart(t.a, q.a)), tol = q.tol || 7;
  if (e > tol) {
    if (180 - e <= tol) return { ok: false, quoi: "Le sens", dit: q.mSens };
    const pg = (q.pieges || []).find((x) => Math.abs(ecart(t.a, x.a)) <= 8);
    return { ok: false, quoi: "La direction", dit: pg ? pg.t : q.mDir };
  }
  const r = q.l; if (!r) return { ok: true };
  const long = (x) => (typeof x === "number" ? x : T[x] && !T[x].nul ? T[x].l : null), b = long(r.eg != null ? r.eg : r.sup || r.inf);
  if (r.min) return t.l >= r.min ? { ok: true } : { ok: false, quoi: "La longueur", dit: "Trace une flèche plus longue : on doit voir sa direction." };
  if (b == null) return { ok: true };
  const bon = r.eg != null ? Math.abs(t.l / (b * r.k) - 1) <= (r.tol || 0.18) : r.sup ? t.l > b * 1.08 : t.l < b * 0.92;
  return bon ? { ok: true } : { ok: false, quoi: "La longueur", dit: q.mLong };
}

/* ---------- les symboles : à l'écran et dans le dessin ---------- */
const decoupe = (nom) => { const m = /^([A-Za-z])(?:_(.+)|\((.+)\))?$/.exec(nom); return m ? { b: m[1], s: m[2] || m[3] || "" } : null; };
const symbole = (nom) => { const d = decoupe(nom); return d ? `<span class="vec tr-sy"><span class="sr">vecteur </span>${d.b}</span>${d.s ? `<sub>${esc(d.s)}</sub>` : ""}` : esc(nom); };
let ECH = 1; const GR = () => ECH;                                                                       // les lettres sont plus grandes quand le dessin est petit (téléphone)
const large = (nom) => { const d = decoupe(nom); return (d ? 14 + d.s.length * 7.4 : nom.length * 10.6) * GR(); };
const lettre = (nom, x, y, c, k) => { const d = decoupe(nom), w = large(nom); return `<g transform="translate(${n1(x - w / 2)} ${n1(y)}) scale(${k || GR()})" class="tr-nom ${c}">${d ? `<path d="M0 -18H13M9 -21.500L13.500 -18L9 -14.500"/><text x="0" y="0">${d.b}${d.s ? `<tspan dy="6" class="tr-ind">${esc(d.s)}</tspan>` : ""}</text>` : `<text x="0" y="0">${esc(nom)}</text>`}</g>`; };
// pose les noms des flèches : la première place libre, du bout de la flèche vers ses côtés ; ce qui gêne : les autres noms, les points, les autres flèches
function noms(D, F, I) {
  const g = GR(), h = 26 * g, B = Object.values(D.pts).map((P) => [P.lx, P.ly - 1, 17 * g, 20 * g]), S = []; if (I) B.push([I[0] + 20, I[1] - 13, 12 * g, 20 * g]);
  F.forEach((f, i) => { if (f.nul) S.push([f.x, f.y, i]); else for (let d = 0; d <= f.l + 4; d += 9) { const q = pol(f.x, f.y, f.a, d); S.push([q[0], q[1], i]); } });
  return F.map((f, i) => {
    if (!f.nom) return ""; const w = large(f.nom), C = [], c = Math.abs(Math.cos(rad(f.a || 0))), sn = Math.abs(Math.sin(rad(f.a || 0))), e = 11 + (c * h) / 2 + (sn * w) / 2;
    if (f.nul) C.push([f.x + 25 + w / 2, f.y], [f.x - 25 - w / 2, f.y], [f.x, f.y + 24 + h / 2], [f.x, f.y - 24 - h / 2], [f.x + 25 + w / 2, f.y + 28]);
    else { const t = (d, cote) => { const q = pol(f.x, f.y, f.a, d); return cote ? pol(q[0], q[1], f.a + 90 * cote, e) : q; }, k = c >= 0.3 ? 1 : -1; C.push(t(f.l + 9 + (c * w) / 2 + (sn * h) / 2), t(f.l * 0.86, k), t(f.l * 0.86, -k), t(f.l * 0.5, k), t(f.l * 0.5, -k), t(f.l * 0.2, k), t(f.l * 0.2, -k)); }
    let best = null; C.forEach(([x, y], n) => {
      const X = Math.max(w / 2 + 4, Math.min(L - w / 2 - 4, x)), Y = Math.max(h / 2 + 3, Math.min(H - h / 2 - 3, y)); let m = n * 4 + (Math.abs(X - x) + Math.abs(Y - y)) * 3;
      B.forEach((b) => { const ox = (w + b[2]) / 2 - Math.abs(X - b[0]), oy = (h + b[3]) / 2 - Math.abs(Y - b[1]); if (ox > 0 && oy > 0) m += 60 + ox * oy * 0.2; }); S.forEach((q) => { if (Math.abs(q[0] - X) < w / 2 + 3 && Math.abs(q[1] - Y) < h / 2 + 1) m += q[2] === i ? 30 : 16; });
      if (!best || m < best.m) best = { m, X, Y };
    });
    B.push([best.X, best.Y, w, h]); return lettre(f.nom, best.X, best.Y + 8 * g, f.c);
  }).join("");
}
const dessiner = (D, F, I) => F.map((f) => (f.nul ? nulSVG(f, f.c) : fleche(f, f.c, f))).join("") + noms(D, F, I);
function fleche(t, c, o) {
  o = o || {}; const [X, Y] = pol(t.x, t.y, t.a, t.l), h = Math.min(17, t.l * 0.6), [bx, by] = pol(t.x, t.y, t.a, t.l - h * 0.82), g = pol(X, Y, t.a + 158, h), d = pol(X, Y, t.a - 158, h), M = pol(t.x, t.y, t.a, t.l * 0.5);
  const f = `M${n1(t.x)} ${n1(t.y)}L${n1(bx)} ${n1(by)}`, tete = `M${n1(X)} ${n1(Y)}L${n1(g[0])} ${n1(g[1])}L${n1(d[0])} ${n1(d[1])}Z`;
  return `<g class="tr-f ${c}${o.cl || ""}"><path class="tr-halo" d="${f}"/><path class="tr-halo t" d="${tete}"/><path class="tr-fut" d="${f}"/><path class="tr-tete" d="${tete}"/></g>${o.badge ? `<g transform="translate(${n1(M[0])} ${n1(M[1])})" class="tr-badge ${c}"><circle r="10"/><path d="${o.badge === "ok" ? "M-4.500 0.500L-1.200 4L5 -3.500" : "M-3.600 -3.600L3.600 3.600M3.600 -3.600L-3.600 3.600"}"/></g>` : ""}`;
}
const nomPt = (nom, x, y) => `<text transform="translate(${n1(x)} ${n1(y)}) scale(${GR()})" class="tr-pn" text-anchor="middle">${nom}</text>`;
const nulSVG = (P, c) => `<g transform="translate(${n1(P.x)} ${n1(P.y)})" class="tr-nul ${c}"><circle r="13"/><circle r="19"/></g>`;
const support = (x, y, a, c) => { const A = pol(x, y, a, place(x, y, a, 0)), B = pol(x, y, a + 180, place(x, y, a + 180, 0)); return `<path d="M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}" class="${c || "tr-support"}"/>`; };
const construction = (A) => (!A ? "" : A.lignes.map(([P, Q]) => `<path d="M${n1(P[0])} ${n1(P[1])}L${n1(Q[0])} ${n1(Q[1])}" class="tr-aide"/>`).join("") +
  A.droits.map(([x, y, a]) => { const u = pol(x, y, a, 15), w = pol(x, y, a + 90, 15), k = pol(u[0], u[1], a + 90, 15); return `<path d="M${n1(u[0])} ${n1(u[1])}L${n1(k[0])} ${n1(k[1])}L${n1(w[0])} ${n1(w[1])}" class="tr-droit"/>`; }).join("") + (A.I ? `<circle cx="${n1(A.I[0])}" cy="${n1(A.I[1])}" r="6" class="tr-i"/>${nomPt("I", A.I[0] + 20, A.I[1] - 6)}` : ""));
const points = (D, actif) => Object.entries(D.pts).map(([k, P]) => `<circle cx="${P.x}" cy="${n1(P.y)}" r="${k === actif ? 9 : 6.5}" class="tr-pt${k === actif ? " on" : ""}"/>${nomPt(P.nom, P.lx, P.ly + 6)}`).join("");
const fondSVG = (D) => (D.m ? `<g transform="translate(${L} 0) scale(-1 1)">${D.fond}</g>` : D.fond);
const scene = (D, dedans, attr) => `<svg viewBox="0 0 ${L} ${H}" class="dc tr-svg" ${attr || 'aria-hidden="true"'}>${fondSVG(D)}${dedans || ""}</svg>`;
// le polygone des forces : les flèches du corrigé mises bout à bout
function polygone(D) {
  if (!D.normes) return "";
  const ids = (D.F.ordre || D.vec.map((q) => q.id)), V = ids.map((id) => ({ id, nom: D.vec.find((q) => q.id === id).nom, a: D.sol[id].a, l: D.normes[id] })), plat = V.every((q) => Math.abs(Math.sin(rad(q.a - V[0].a))) < 0.02);
  let x = 0, y = 0; const S = V.map((q, i) => { if (plat && i && Math.abs(ecart(q.a, V[i - 1].a)) > 90) { const d = pol(0, 0, V[0].a + (Math.cos(rad(V[0].a + 90)) >= 0 ? 90 : -90), 0.2 * Math.max(...V.map((k) => k.l))); x += d[0]; y += d[1]; } const A = [x, y]; [x, y] = pol(x, y, q.a, q.l); return { q, A, B: [x, y] }; });
  const X = S.flatMap((s) => [s.A[0], s.B[0]]), Y = S.flatMap((s) => [s.A[1], s.B[1]]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(170 / Math.max(x1 - x0, 0.01), 132 / Math.max(y1 - y0, 0.01)), W = (x1 - x0) * k + 128, G = (y1 - y0) * k + 56, cx = (S.reduce((a, s) => a + s.A[0] + s.B[0], 0) / (2 * S.length)), cy = S.reduce((a, s) => a + s.A[1] + s.B[1], 0) / (2 * S.length);
  const px = (v) => (v - x0) * k + 64, py = (v) => (v - y0) * k + 28;
  return `<svg viewBox="0 0 ${n1(W)} ${n1(G)}" class="tr-poly" style="max-width:${Math.round(W * 1.05)}px" role="img" aria-label="Les forces mises bout à bout : le polygone est fermé">${S.map((s) => { const t = { x: px(s.A[0]), y: py(s.A[1]), a: s.q.a, l: s.q.l * k }, M = pol(t.x, t.y, t.a, t.l / 2), n = plat ? (s === S[0] ? -1 : 1) * (Math.cos(rad(V[0].a + 90)) >= 0 ? 1 : -1) : Math.sign((M[0] - px(cx)) * Math.cos(rad(t.a + 90)) - (M[1] - py(cy)) * Math.sin(rad(t.a + 90))) || 1, w = 14 + decoupe(s.q.nom).s.length * 7.4, N = pol(M[0], M[1], t.a + 90 * n, 15 + (Math.abs(Math.sin(rad(t.a))) * w) / 2 + Math.abs(Math.cos(rad(t.a))) * 7);
    return fleche(t, "f") + lettre(s.q.nom, N[0] + (large(s.q.nom) - w) / 2, N[1] + 7, "f", 1); }).join("")}</svg>`;
}

/* ---------- ce qui est gardé dans le navigateur, un dossier par élève ---------- */
const CLE = () => { const s = session(); return "sip-tracer:" + (apercu() ? "apercu" : s ? s.eleve_id || s.nom || "eleve" : "appareil"); };
let secours = {};
const lire = () => { let d; try { d = JSON.parse(localStorage.getItem(CLE()) || "null"); } catch (e) { d = null; } d = d || secours[CLE()] || {}; return Object.assign({ n: 0, series: [], vus: {} }, d); };
const ecrire = (d) => { d.series = d.series.slice(-10); secours[CLE()] = d; try { localStorage.setItem(CLE(), JSON.stringify(d)); } catch (e) { /* stockage plein ou bloqué : gardé pour la visite */ } };
const garder = (S) => { if (S.seul) return; const d = lire(), i = d.series.findIndex((x) => x.n === S.n); if (i >= 0) d.series[i] = S; else d.series.push(S); d.n = Math.max(d.n, S.n); ecrire(d); };
const noteDe = (E) => (E ? (E.b || 0) + (E.v || 0) : 0), noteSerie = (S) => S.figs.reduce((a, E) => a + noteDe(E), 0) * (20 / (4 * S.figs.length));
const neuf = (id) => ({ id, g: BE.graine(), T: {}, V: {}, k: 0 });

// cinq dessins, du plus simple au plus difficile ; le vérin passe avant la barrière, qui s'en sert
function nouvelle(cle) {
  const R = BE.alea(BE.graine()), d = lire(), vus = new Set(d.series.filter((s) => s.cle === cle).slice(-1).flatMap((s) => s.figs.map((f) => f.id))), liste = [];
  SERIES[cle].ordre.forEach((niv) => { const L0 = FIG.filter((f) => f.serie === cle && f.niveau === niv && !liste.includes(f.id)), L1 = L0.filter((f) => !vus.has(f.id)); liste.push(R.tire(L1.length ? L1 : L0).id); });
  const S = { cle, n: d.n + 1, debut: Date.now(), figs: liste.map(neuf) }; garder(S); return S;
}

/* =================================================================== un dessin à l'écran */
let defaire = () => 0;
function vueDessin(S, i) {
  defaire(); const E = S.figs[i], F = FIG.find((f) => f.id === E.id), D = monter(F, E.g), forces = F.serie === "forces", B = forces ? F.bilan : null, multi = S.figs.length > 1;
  if (B && !E.B) E.B = { o: BE.alea(E.g + 7).melange([...B.justes.map((_, k) => "j" + k), ...B.pieges.map((_, k) => "p" + k)]), c: {}, k: 0 };
  const valeur = forces ? 3 : 4; let sel = null, prolonge = false, drag = null, origine = null;
  const reste = () => D.vec.filter((q) => !(E.V[q.id] && E.V[q.id].fait)), manque = () => reste().filter((q) => !E.T[q.id]);
  const suivantATracer = () => { const m = manque(); sel = m.length ? m[0].id : reste().length ? sel && reste().some((q) => q.id === sel) ? sel : reste()[0].id : null; };
  const aBilan = () => B && !E.B.fini; if (!aBilan() && !E.fin) suivantATracer();
  $app.innerHTML = `<div class="tr-haut">${multi ? `<a class="tr-quitter" href="#">Quitter la série</a><ol class="tr-pas" aria-label="Dessin ${i + 1} sur ${S.figs.length}">${S.figs.map((e, k) => `<li class="${k === i ? "ici" : e.fin ? (noteDe(e) >= 3.6 ? "ok" : noteDe(e) >= 2 ? "mi" : "ko") : ""}">${e.fin || k === i ? `<a href="#${S.cle}/${S.n}/${k + 1}">${k + 1}</a>` : `<span>${k + 1}</span>`}</li>`).join("")}</ol>` : `<a class="tr-quitter" href="#">Tous les dessins</a>`}</div>
    <h1 class="tr-h1">${F.titre}</h1><p class="tr-cons">${D.consigne}</p>
    <div class="tr-deux"><div class="tr-gauche"><div class="tr-cadre">${scene(D, '<g class="tr-c1"></g><g class="tr-c2"></g><g class="tr-c3"></g><g class="tr-c4"></g>', `role="application" tabindex="0" aria-label="${esc(F.titre)}. Au clavier : Entrée change de point, gauche et droite tournent la flèche, haut et bas changent sa longueur."`)}<p class="tr-cours"></p></div><div class="tr-outils"></div></div><div class="tr-droite"></div></div>`;
  const $ = (q) => $app.querySelector(q), svg = $(".tr-svg"), lu = $(".tr-cours"), droite = $(".tr-droite"), outils = $(".tr-outils"); ECH = svg.getBoundingClientRect().width < 480 ? 1.35 : 1;
  const etat = (q) => E.V[q.id] || null, juste = (q) => etat(q) && etat(q).ok, essayes = () => E.k > 0;

  /* --- le dessin --- */
  function peindre() {
    const montreAide = E.fin || (essayes() && D.vec.some((q) => !juste(q) && E.V[q.id] && E.V[q.id].quoi !== "Le point"));
    const A = montreAide ? D.aide(!!E.fin) : null; $(".tr-c1").innerHTML = construction(A);
    const F = D.donnes.map((d) => Object.assign({}, d, { c: "d" })); if (E.fin) D.suite.forEach((d) => F.push(Object.assign({}, d, { c: "s" })));
    let t = "", u = "";
    D.vec.forEach((q) => {
      const tr = drag && drag.id === q.id ? drag : E.T[q.id], v = etat(q);
      if (E.fin && !juste(q)) { const z = D.sol[q.id], P = D.pts[z.pt]; F.push({ x: P.x, y: P.y, a: z.a, l: z.l, nul: z.nul, c: "s", nom: q.nom }); return; }
      if (!tr || (drag === tr && !tr.l)) return; const P = D.pts[tr.pt], c = juste(q) ? "ok" : v && !v.revu ? "ko" : "e", on = sel === q.id && !E.fin && !juste(q);
      if (tr.nul) { F.push({ x: P.x, y: P.y, nul: 1, c, nom: q.nom }); return; }
      if ((prolonge && !E.fin) || drag === tr) t += support(P.x, P.y, tr.a);
      F.push({ x: P.x, y: P.y, a: tr.a, l: tr.l, c, nom: q.nom, cl: on ? " on" : "", badge: c === "ok" ? "ok" : c === "ko" ? "ko" : "" });
      if (on) { const Z = pol(P.x, P.y, tr.a, tr.l); u += `<circle cx="${n1(Z[0])}" cy="${n1(Z[1])}" r="13" class="tr-poignee"/>`; }
    });
    $(".tr-c2").innerHTML = t; $(".tr-c3").innerHTML = points(D, drag ? drag.pt : origine); $(".tr-c4").innerHTML = dessiner(D, F, A && A.I) + u;
    svg.classList.toggle("actif", !E.fin && !aBilan()); lecture();
  }
  const refLong = (q) => { const r = q.l; if (!r || r.min) return null; const id = r.eg != null ? r.eg : r.sup || r.inf; if (typeof id === "number") { const d = D.donnes.find((x) => Math.abs(x.l - id) < 1); return d ? { l: d.l, nom: d.nom } : null; } return E.T[id] && !E.T[id].nul ? { l: E.T[id].l, nom: D.vec.find((x) => x.id === id).nom } : null; };
  // la ligne sous le dessin : la flèche à tracer, et sa longueur comparée quand la règle porte sur la longueur
  function lecture() {
    const q = D.vec.find((x) => x.id === (drag ? drag.id : sel)), r = drag && q ? refLong(q) : null; lu.hidden = !!E.fin || !!aBilan(); if (lu.hidden) return;
    lu.innerHTML = r ? `${symbole(q.nom)} : sa longueur vaut <b>${dec(drag.l / r.l, 1)}</b> fois celle de ${symbole(r.nom)}` : q && (!E.T[q.id] || (E.V[q.id] && !E.V[q.id].revu) || drag) ? `${E.T[q.id] && !drag ? "À corriger" : "À tracer"} : ${symbole(q.nom)}, ${q.quoi}` : manque().length ? "Choisis une flèche dans la liste." : "Toutes tes flèches sont tracées : vérifie.";
  }

  /* --- tracer au doigt, à la souris, au clavier --- */
  const pos = (e) => { const b = svg.getBoundingClientRect(); return [((e.clientX - b.left) * L) / b.width, ((e.clientY - b.top) * H) / b.height]; };
  const rayon = () => Math.max(26, (24 * L) / svg.getBoundingClientRect().width);
  const proche = (x, y) => { const c = Object.entries(D.pts).map(([k, P]) => [k, Math.hypot(P.x - x, P.y - y)]).sort((a, b) => a[1] - b[1])[0]; return c && c[1] <= rayon() * 1.15 ? c[0] : null; };
  const bout = (id) => { const t = E.T[id]; return t && !t.nul ? pol(D.pts[t.pt].x, D.pts[t.pt].y, t.a, t.l) : null; };
  function viser(pt, x, y) {
    const P = D.pts[pt]; let a = mod(deg(Math.atan2(P.y - y, x - P.x))), l = Math.hypot(x - P.x, y - P.y);
    for (const r of D.droites.flatMap((r) => [r, r + 180])) if (Math.abs(ecart(a, r)) <= 4) { a = mod(r); break; }
    return { a, l: Math.min(l, place(P.x, P.y, a)) };
  }
  const libre = (id) => { const q = D.vec.find((x) => x.id === id); return q && !juste(q); };
  function commence(e) {
    if (E.fin || aBilan() || (e.button && e.button > 0)) return false; const [x, y] = pos(e), R = rayon();
    const tips = D.vec.filter((q) => libre(q.id) && bout(q.id)).map((q) => ({ id: q.id, d: Math.hypot(bout(q.id)[0] - x, bout(q.id)[1] - y) })).sort((a, b) => a.d - b.d), pt = proche(x, y), dp = pt ? Math.hypot(D.pts[pt].x - x, D.pts[pt].y - y) : 1e9;
    if (tips.length && tips[0].d <= R && (tips[0].d < dp || tips[0].id === sel) && !(E.T[sel] == null && dp < tips[0].d)) { sel = tips[0].id; const t = E.T[sel]; drag = { id: sel, pt: t.pt, a: t.a, l: t.l, avant: t }; origine = null; return true; }
    if (!sel) return false;
    if (pt) { drag = { id: sel, pt, a: 0, l: 0, x0: x, y0: y, neuf: true, avant: E.T[sel] }; origine = pt; return true; }
    if (origine) { const v = viser(origine, x, y); drag = { id: sel, pt: origine, a: v.a, l: v.l, avant: E.T[sel] }; return true; }
    return false;
  }
  const bas = (e) => { if (!commence(e)) return; try { svg.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } peindre(); e.preventDefault(); majOutils(); };
  const bouge = (e) => { if (!drag) return; const [x, y] = pos(e), v = viser(drag.pt, x, y); drag.a = v.a; drag.l = v.l; peindre(); };
  const leve = () => {
    if (!drag) return; const d = drag; drag = null;
    if (d.l < 24) { if (d.neuf) { origine = d.pt; peindre(); dire(`Point ${D.pts[d.pt].nom} choisi. Fais glisser depuis ce point, ou touche l'endroit où la flèche s'arrête.`); } else peindre(); return; }
    poser(d.id, { pt: d.pt, a: n1(d.a), l: n1(d.l) });
  };
  function poser(id, t) { E.T[id] = t; if (E.V[id]) E.V[id].revu = true; origine = null; garder(S); const q = D.vec.find((x) => x.id === id); if (manque().length) suivantATracer(); else sel = q.id; peindre(); majListe(); majOutils(); dire(""); }
  const doigt = (e) => { if (drag || (!E.fin && !aBilan() && sel && e.touches.length === 1 && (() => { const [x, y] = pos(e.touches[0]); return proche(x, y) || (bout(sel) && Math.hypot(bout(sel)[0] - x, bout(sel)[1] - y) < rayon()); })())) e.preventDefault(); };
  const clavier = (e) => {
    if (E.fin || aBilan() || !sel || !libre(sel)) return; const K = Object.keys(D.pts); let t = E.T[sel];
    if (e.key === "Enter" || e.key === " ") { const k = t ? K[(K.indexOf(t.pt) + 1) % K.length] : K[0]; t = { pt: k, a: t && !t.nul ? t.a : 0, l: t && !t.nul ? t.l : 80 }; }
    else if (t && !t.nul && /^Arrow/.test(e.key)) { const p = e.shiftKey ? 1 : 5; t = Object.assign({}, t); if (e.key === "ArrowLeft") t.a = mod(t.a + p); if (e.key === "ArrowRight") t.a = mod(t.a - p); if (e.key === "ArrowUp") t.l += 6; if (e.key === "ArrowDown") t.l = Math.max(28, t.l - 6); t.l = Math.min(t.l, place(D.pts[t.pt].x, D.pts[t.pt].y, t.a)); }
    else return;
    e.preventDefault(); const garde = sel; E.T[sel] = t; if (E.V[sel]) E.V[sel].revu = true; garder(S); sel = garde; peindre(); majListe(); majOutils();
  };
  svg.addEventListener("pointerdown", bas); svg.addEventListener("pointermove", bouge); svg.addEventListener("pointerup", leve); svg.addEventListener("pointercancel", () => { drag = null; peindre(); }); svg.addEventListener("touchstart", doigt, { passive: false }); svg.addEventListener("keydown", clavier);

  /* --- les boutons sous le dessin --- */
  function majOutils() {
    if (E.fin || aBilan()) { outils.innerHTML = ""; return; } const t = sel && E.T[sel];
    outils.innerHTML = `<button type="button" class="tr-o" data-o="droites" aria-pressed="${prolonge}">Prolonger<span> les flèches</span></button>${forces ? "" : `<button type="button" class="tr-o" data-o="nul"${sel && libre(sel) ? "" : " disabled"}><span>Ce </span>vecteur <span>est </span>nul</button>`}<button type="button" class="tr-o" data-o="efface"${t && libre(sel) ? "" : " disabled"}>Effacer</button>`;
    outils.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => {
      const o = b.dataset.o; if (o === "droites") prolonge = !prolonge; if (o === "efface" && sel) { delete E.T[sel]; garder(S); }
      if (o === "nul" && sel) { const q = D.vec.find((x) => x.id === sel); poser(sel, { pt: q.pt, nul: true }); return; }
      peindre(); majListe(); majOutils();
    }));
  }

  /* --- à droite : le bilan des actions, puis la liste des flèches --- */
  const dire = (x, c) => { const z = $(".tr-dit"); if (z) { z.className = "tr-dit" + (c ? " " + c : ""); z.innerHTML = x; } };
  const texteItem = (k) => (k[0] === "j" ? B.justes[+k.slice(1)] : B.pieges[+k.slice(1)][0]), maj = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function vueBilanActions() {
    const Z = E.B, ok = (k) => k[0] === "j";
    droite.innerHTML = `<div class="tr-bloc"><h2>1. Le bilan des actions</h2><p>${B.question}</p><div class="tr-coches">${Z.o.map((k) => `<button type="button" class="tr-coche${Z.vu && Z.c[k] && !ok(k) ? " ko" : ""}" data-k="${k}" aria-pressed="${!!Z.c[k]}"><i aria-hidden="true"></i><span>${maj(texteItem(k))}${Z.vu && Z.c[k] && !ok(k) ? `<small>${B.pieges[+k.slice(1)][1]}</small>` : ""}</span></button>`).join("")}</div><p class="tr-dit" aria-live="polite"></p><div class="tr-bas"><button type="button" class="btn" data-v="bilan">Vérifier</button></div></div>`;
    droite.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { const k = b.dataset.k; Z.c[k] = !Z.c[k]; b.setAttribute("aria-pressed", !!Z.c[k]); garder(S); }));
    $("[data-v]").onclick = () => {
      const trop = Z.o.filter((k) => Z.c[k] && !ok(k)), manq = Z.o.filter((k) => ok(k) && !Z.c[k]); if (!Z.o.some((k) => Z.c[k])) { dire("Coche les actions que tu gardes.", "att"); return; }
      Z.k++; if (!trop.length && !manq.length) { E.b = Z.k === 1 ? 1 : 0.5; Z.fini = true; }
      else if (Z.k >= 2) { E.b = 0; Z.fini = true; Z.rate = true; }
      else { Z.vu = true; vueBilanActions(); dire([trop.length ? (trop.length > 1 ? `${trop.length} actions sont en trop.` : "Une action est en trop.") : "", manq.length ? (manq.length > 1 ? `Il en manque ${manq.length}.` : "Il en manque une.") : ""].filter(Boolean).join(" ") + " Corrige, puis vérifie encore.", "ko"); garder(S); return; }
      Z.vu = false; garder(S); suivantATracer(); toutPeindre();
    };
  }
  const bilanFait = () => (!B ? "" : `<details class="tr-bilan"${E.B.rate ? " open" : ""}><summary>${E.b === 1 ? "✓" : E.b ? "½" : "✗"} Le bilan : ${B.justes.length} actions</summary><ul>${B.justes.map((t) => `<li>${maj(t)}</li>`).join("")}</ul>${E.B.o.filter((k) => k[0] === "p" && E.B.c[k]).map((k) => `<p class="discret"><b>${maj(texteItem(k))}</b> : ${B.pieges[+k.slice(1)][1]}</p>`).join("")}</details>`);
  function majListe() {
    const ul = $(".tr-liste"); if (!ul) return;
    ul.innerHTML = D.vec.map((q) => { const v = etat(q), c = juste(q) ? "ok" : v && !v.revu ? "ko" : E.T[q.id] ? "trace" : "", on = sel === q.id && !E.fin;
      return `<li><button type="button" class="tr-puce ${c}" data-q="${q.id}" aria-pressed="${on}"${juste(q) || E.fin ? " disabled" : ""}><span class="tr-sym">${symbole(q.nom)}</span><span class="tr-quoi">${maj(q.quoi)}</span><span class="tr-et" aria-hidden="true">${c === "ok" ? "✓" : c === "ko" ? "✗" : c === "trace" ? "tracée" : on ? "à toi" : ""}</span></button>${v && !v.ok && !v.revu ? `<p class="tr-msg"><b>${v.quoi === "nul" || v.quoi === "rien" ? "À revoir" : v.quoi}.</b> ${v.dit}</p>` : ""}</li>`; }).join("");
    ul.querySelectorAll("[data-q]").forEach((b) => (b.onclick = () => { sel = b.dataset.q; origine = null; peindre(); majListe(); majOutils(); }));
    const b = $('[data-v="trace"]'); if (b) b.classList.toggle("sec", manque().length > 0);
  }
  function verifier() {
    const m = manque(); if (m.length) { sel = m[0].id; majListe(); peindre(); majOutils(); dire(`Il te reste ${m.length > 1 ? m.length + " flèches" : "une flèche"} à tracer : ${m.map((q) => symbole(q.nom)).join(", ")}.`, "att"); return; }
    if (E.k && !reste().some((q) => E.V[q.id].revu)) { dire("Corrige d'abord les flèches en rouge.", "att"); return; }
    E.k++; D.vec.forEach((q) => { if (juste(q)) return; const r = juger(D, q, E.T); E.V[q.id] = r.ok ? { ok: 1, fait: 1, f: E.k === 1 ? 1 : 0.5 } : { ok: 0, quoi: r.quoi, dit: r.dit, f: E.k >= 2 && r.quoi === "La longueur" ? 0.25 : 0 }; });
    E.v = (valeur * D.vec.reduce((a, q) => a + (E.V[q.id].f || 0), 0)) / D.vec.length;
    if (!reste().length || E.k >= 2) { E.fin = Date.now(); if (S.seul) { const d = lire(); d.vus[F.id] = Math.max(d.vus[F.id] || 0, noteDe(E)); ecrire(d); } else { const d = lire(); d.vus[F.id] = Math.max(d.vus[F.id] || 0, noteDe(E)); ecrire(d); garder(S); } } else { sel = reste()[0].id; garder(S); }
    toutPeindre(); const n = reste().length;
    if (!E.fin) dire(`${D.vec.length - n} ${D.vec.length - n > 1 ? "justes" : "juste"} sur ${D.vec.length}. Corrige ${n > 1 ? "les flèches en rouge" : "la flèche en rouge"} : il te reste un essai.`, "ko");
    if (window.innerWidth < 900) (E.fin ? $(".tr-fin") : $(".tr-dit")).scrollIntoView({ block: E.fin ? "start" : "center", behavior: "smooth" });
  }
  function vueTracer() {
    droite.innerHTML = `<div class="tr-bloc">${bilanFait()}<h2>${forces ? "2. Trace les forces" : "Trace les vecteurs"}</h2>${E.fin ? "" : `<p class="tr-aider">Choisis une flèche dans la liste, appuie sur le bon point du dessin et fais glisser.</p>`}<ul class="tr-liste"></ul>${E.fin ? finHTML() : `<p class="tr-dit" aria-live="polite"></p><div class="tr-bas"><button type="button" class="btn" data-v="trace">Vérifier</button></div>`}</div>`;
    majListe(); const b = $('[data-v="trace"]'); if (b) b.onclick = verifier; const r = $('[data-v="autre"]'); if (r) r.onclick = () => { S.figs[0] = neuf(F.id); vueDessin(S, 0); window.scrollTo(0, 0); };
  }
  function finHTML() {
    const n = noteDe(E), tout = n >= 3.99, suite = multi ? (i + 1 < S.figs.length ? `<a class="btn" href="#${S.cle}/${S.n}/${i + 2}">Dessin suivant</a>` : `<a class="btn" href="#${S.cle}/${S.n}/bilan">Voir ma note</a>`) : `<button type="button" class="btn" data-v="autre">Recommencer, autrement</button>`;
    return `<div class="tr-fin"><p class="tr-pt4 ${tout ? "ok" : n >= 2 ? "mi" : "ko"}"><b>${pts(n)} / 4</b> ${tout ? "Tout est juste du premier coup." : D.vec.every(juste) ? "Tes flèches sont justes." : "En vert, en pointillé : le corrigé."}</p>
      <div class="tr-retiens"><b>À retenir</b><p>${D.fin}</p></div>${D.normes ? `<div class="tr-somme"><b>La somme est nulle</b><p>Les flèches du corrigé, mises bout à bout, se referment.</p>${polygone(D)}</div>` : ""}
      <div class="tr-bas">${suite}<a class="tr-fiche" href="${RACINE}index.html#/fiche/${F.fiche}">Revoir la fiche</a></div></div>`;
  }
  function toutPeindre() { if (aBilan()) vueBilanActions(); else vueTracer(); majOutils(); peindre(); }
  toutPeindre(); defaire = () => 0;
}

/* =================================================================== la fin d'une série */
const MOTS = { "Le point": "le point d'application", "La direction": "la direction", "Le sens": "le sens", "La longueur": "la longueur" };
async function envoyer(S, dit) {
  if (S.envoye || apercu() || !session()) return; const n = Math.round(noteSerie(S) * 4) / 4;
  const details = S.figs.map((E) => { const F = FIG.find((f) => f.id === E.id), D = monter(F, E.g); return { q: F.titre, rep: [F.bilan ? `bilan ${E.b === 1 ? "✓" : E.b ? "½" : "✗"}` : "", ...D.vec.map((q) => `${q.nom.replace("_", " ")} ${E.V[q.id] ? (E.V[q.id].f === 1 ? "✓" : E.V[q.id].f === 0.5 ? "½" : "✗ (" + (MOTS[E.V[q.id].quoi] || "à revoir") + ")") : "✗"}`)].filter(Boolean).join(" · "), attendu: "Point, direction, sens et longueur de chaque vecteur", pts: Math.round(noteDe(E) * 100) / 100, bareme: 4, erreurs: noteDe(E) < 3.99 ? 1 : 0, notion: F.fiche }; });
  try { await SIP.ecrire("enregistrer", { module: SERIES[S.cle].module, titre: `À toi de tracer · ${SERIES[S.cle].titre} · série n° ${S.n}`, type: "externe", score: n, score_max: 20, duree_s: Math.min(7200, Math.round((S.fini - S.debut) / 1000)), details }); S.envoye = 1; garder(S); dit(""); }
  catch (e) { dit(e.message === "SESSION_EXPIREE" ? "Ta connexion a expiré : reconnecte-toi, puis rouvre cette page pour envoyer ta note." : "Envoi impossible pour le moment : " + e.message); }
}
function vueNote(S) {
  if (S.figs.some((E) => !E.fin)) return aller(`${S.cle}/${S.n}/${S.figs.findIndex((E) => !E.fin) + 1}`, true);
  if (!S.fini) { S.fini = Date.now(); garder(S); }
  const n = noteSerie(S), K = SERIES[S.cle], s = session(), err = {}; S.figs.forEach((E) => Object.values(E.V).forEach((v) => { if (v.quoi && MOTS[v.quoi]) err[v.quoi] = (err[v.quoi] || 0) + 1; }));
  const pire = Object.entries(err).sort((a, b) => b[1] - a[1])[0], CONSEIL = { "Le point": "Avant de tracer, demande-toi où ça touche. Un poids part de G, une action de contact part du contact.", "La direction": "Cherche la droite avant la flèche : verticale, le long du câble, perpendiculaire au contact, ou perpendiculaire au rayon.", "Le sens": "Dis la phrase à voix haute : « le câble tire », « le sol pousse ». Le sens vient tout seul.", "La longueur": "Compare avant de tracer : deux fois plus loin, deux fois plus vite ; équilibre, même longueur." };
  const fiches = [...new Set(S.figs.filter((E) => noteDe(E) < 3).map((E) => FIG.find((f) => f.id === E.id).fiche))], NOM = (id) => { const f = (SIP.FICHES_INDEX || {})[id]; return (f && f.titre) || { "meca-actions": "Actions mécaniques et moments", "meca-statique": "Principe fondamental de la statique", "meca-frottement": "Adhérence et frottement", "meca-fluides": "Portance et traînée", "meca-cinematique": "Cinématique", "meca-transmission": "Transmetteurs", "phy-newton": "2e loi de Newton" }[id] || "La fiche"; };
  $app.innerHTML = `<div class="tr-haut"><a class="tr-quitter" href="#">Toutes les séries</a></div><h1 class="tr-h1">${K.titre} : ${n20(n)} / 20</h1><p class="tr-cons">${n >= 16 ? "Tu sais tracer. Au DS, ces points sont pour toi." : n >= 10 ? "Tu as compris l'essentiel. Une deuxième série te fera gagner les points qui manquent." : "C'est normal au début : tracer s'apprend en traçant. Relis les corrigés, puis refais une série."}</p>
    ${pire ? `<div class="tr-conseil"><b>Ton point à travailler : ${MOTS[pire[0]]}</b><p>${CONSEIL[pire[0]]}</p></div>` : ""}
    <ol class="tr-res">${S.figs.map((E, k) => { const F = FIG.find((f) => f.id === E.id), D = monter(F, E.g), c = noteDe(E) >= 3.6 ? "ok" : noteDe(E) >= 2 ? "mi" : "ko"; return `<li><a href="#${S.cle}/${S.n}/${k + 1}">${scene(D, D.donnes.map((d) => fleche(d, "d")).join("") + D.vec.map((q) => { const z = D.sol[q.id], P = D.pts[z.pt]; return z.nul ? "" : fleche({ x: P.x, y: P.y, a: z.a, l: z.l }, "s"); }).join(""))}<span class="tr-res-t"><b>${F.titre}</b><span>Revoir le corrigé</span></span><b class="tr-res-n ${c}">${pts(noteDe(E))} / 4</b></a></li>`; }).join("")}</ol>
    ${fiches.length ? `<p>À relire : ${fiches.map((f) => `<a href="${RACINE}index.html#/fiche/${f}">${NOM(f)}</a>`).join(" · ")}</p>` : ""}
    <p class="tr-envoi">${apercu() ? "Aperçu professeur : rien n'est envoyé." : !s ? `Tu n'es pas connecté : ta note reste sur cet appareil. <a href="${RACINE}index.html#/connexion/TSI">Me connecter</a>` : S.envoye ? "Ta note est envoyée à ton professeur." : "J'envoie ta note…"}</p>
    <p class="rang"><button type="button" class="btn" data-neuf="${S.cle}">Refaire une série</button> <button type="button" class="btn sec" data-neuf="${S.cle === "forces" ? "vitesses" : "forces"}">${S.cle === "forces" ? "Passer aux vitesses" : "Passer aux forces"}</button></p>`;
  brancher(); window.scrollTo(0, 0); const z = $app.querySelector(".tr-envoi");
  if (s && !apercu() && !S.envoye) envoyer(S, (m) => { if (z.isConnected) z.textContent = m || "Ta note est envoyée à ton professeur."; });
}

/* =================================================================== l'accueil */
const brancher = () => $app.querySelectorAll("[data-neuf]").forEach((b) => (b.onclick = () => { const S = nouvelle(b.dataset.neuf); aller(`${S.cle}/${S.n}/1`); }));
function vueAccueil() {
  const d = lire(), s = session(); ECH = 1;
  const carte = (cle) => { const K = SERIES[cle], S = d.series.filter((x) => x.cle === cle), enc = S.filter((x) => x.figs.some((E) => !E.fin)).pop(), fin = S.filter((x) => x.fini), best = fin.length ? Math.max(...fin.map(noteSerie)) : null, k = enc ? enc.figs.findIndex((E) => !E.fin) + 1 : 0;
    return `<article class="carte tr-carte"><div class="tr-carte-i">${SIP.decor.scene(K.module)}</div><div class="tr-carte-t"><h2>${K.titre}</h2><p>${K.quoi}</p><p class="discret">Cinq dessins, du plus simple au plus difficile. Note sur 20.${best != null ? ` Ta meilleure note : <b>${n20(best)} / 20</b>.` : ""}</p><p class="rang">${enc ? `<a class="btn" href="#${cle}/${enc.n}/${k}">Reprendre au dessin ${k}</a> <button type="button" class="btn sec" data-neuf="${cle}">Nouvelle série</button>` : `<button type="button" class="btn" data-neuf="${cle}">Commencer</button>`}</p></div></article>`; };
  const mini = (F) => { const D = monter(F, 11), v = d.vus[F.id]; return `<a class="tr-mini" href="#dessin/${F.id}">${scene(D, points(D))}<span><b>${F.titre}</b><small>${["", "Facile", "Moyen", "Difficile"][F.niveau]}${v != null ? ` · ${v >= 3.99 ? "✓ réussi" : pts(v) + " / 4"}` : ""}</small></span></a>`; };
  $app.innerHTML = `<h1 class="tr-h1">À toi de tracer</h1><p class="tr-cons">Au bac, on te donne un dessin et on te demande d'y tracer des forces ou des vitesses. Ici, tu traces au doigt ou à la souris, et le site vérifie chaque flèche : le point, la direction, le sens, la longueur.</p>
    ${!s ? `<p class="tr-info">Tu n'es pas connecté : tu peux t'entraîner, mais ta note restera sur cet appareil. <a href="${RACINE}index.html#/connexion/TSI">Me connecter</a></p>` : ""}
    <div class="tr-cartes">${carte("forces")}${carte("vitesses")}</div>
    <h2 class="tr-h2">Un seul dessin, sans note</h2><h3 class="tr-h3">Les forces</h3><div class="tr-grille">${FIG.filter((f) => f.serie === "forces").sort((a, b) => a.niveau - b.niveau).map(mini).join("")}</div>
    <h3 class="tr-h3">Les vitesses et les accélérations</h3><div class="tr-grille">${FIG.filter((f) => f.serie === "vitesses").sort((a, b) => a.niveau - b.niveau).map(mini).join("")}</div>`;
  brancher(); window.scrollTo(0, 0);
}

/* ---------- les pages ---------- */
const mesurer = () => { const h = document.querySelector(".haut"); document.documentElement.style.setProperty("--tr-haut", (h ? h.offsetHeight : 0) + "px"); };
mesurer(); window.addEventListener("resize", mesurer);
const aller = (h, sans) => { if (sans) { history.replaceState(null, "", "#" + h); afficher(); } else location.hash = h; };
let SEUL = null;
function afficher() {
  const [a, n, k] = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/");
  if (a === "dessin" && FIG.some((f) => f.id === n)) { if (!SEUL || SEUL.figs[0].id !== n) SEUL = { seul: 1, figs: [neuf(n)] }; vueDessin(SEUL, 0); return window.scrollTo(0, 0); }
  SEUL = null; if (!SERIES[a]) return vueAccueil();
  const S = lire().series.find((x) => x.cle === a && x.n === Number(n)); if (!S) return vueAccueil(); if (k === "bilan") return vueNote(S);
  const i = Math.max(0, Math.min(S.figs.length - 1, (Number(k) || 1) - 1)), j = S.figs.findIndex((E) => !E.fin); vueDessin(S, j >= 0 && i > j ? j : i); window.scrollTo(0, 0);
}
window.addEventListener("hashchange", afficher);
window.addEventListener("online", () => { if (SIP.viderFile) SIP.viderFile().catch(() => 0); });
Object.assign(TR, { monter, juger, dessiner, construction, points, scene, polygone, afficher, nouvelle, lire });
afficher();
})(window.SIP);
