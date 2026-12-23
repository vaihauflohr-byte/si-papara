/* =====================================================================
   SI Papara — modèle multiphysique : le calcul (22 décembre 2026)
   Aucun affichage ici : ce fichier tourne aussi sous Node (outils/essais/multi.js le compare à des solutions exactes).

   Un modèle : { duree, comps: [{ id, type, x, y, nom, p: { R: 2.36, … } }], liens: [["c1.s", "c2.el"], …] }
   Un lien transporte une PUISSANCE : un effort et un flux. Les ports reliés forment un nœud : même « niveau » pour tous
   (tension, vitesse, température, pression), et la somme des « débits » qui entrent dans les composants est nulle
   (courants, couples, forces, flux de chaleur, débits). Un lien d'information (domaine si) porte seulement un nombre.

     domaine   niveau (commun au nœud)      débit (somme nulle)       puissance
     el        tension U (V)                courant I (A)             U·I
     ro        vitesse angulaire ω (rad/s)  couple C (N·m)            C·ω
     tr        vitesse v (m/s)              force F (N)               F·v
     th        température T (°C)           flux thermique Φ (W)      Φ
     hy        pression p (Pa)              débit Q (m³/s)            p·Q

   Chaque composant (composants.js) écrit ses équations dans f(C) :
     C.a[k], C.da[k] : niveau du port k et sa dérivée   C.z[k], C.dz[k] : ses inconnues à lui et leurs dérivées
     C.s[k] : le signal reçu par le port k (undefined si rien n'est branché)   C.p : ses paramètres   C.t : le temps   C.m : sa mémoire
     → C.q[k] : ce qui ENTRE dans le composant par le port k   → C.r[k] = 0 : une équation par inconnue
   Méthode : tout est résolu ensemble, à chaque pas, par Newton ; dérivées par différences rétrogrades d'ordre 2 (ordre 1 au départ
   et à chaque échelon). Stable même quand un phénomène est bien plus rapide que le pas.
   ===================================================================== */
(function (SIP) {
"use strict";
const MP = (SIP.MP = SIP.MP || {}), LIB = (MP.lib = MP.lib || {});
MP.TA = 20;                                                                     // la température de l'air quand rien n'est branché (°C)
const NIV0 = { el: 0, ro: 0, tr: 0, th: MP.TA, hy: 0 }, FUITE = { el: 1e-10, ro: 1e-11, tr: 1e-8, th: 1e-8, hy: 1e-17 }, PETIT = { el: 1e-7, ro: 1e-7, tr: 1e-8, th: 1e-6, hy: 1e-3, si: 1e-8, q: 1e-9, c: 1e-9 }, TYPE = { el: 1, ro: 5, tr: 0.1, th: 10, hy: 1e4, si: 1, q: 1e-4, c: 1e-2 };                       // q : un débit, c : un couple

/* ---------- le montage du système : nœuds, inconnues, branchements ---------- */
MP.monter = function (M) {
  const comps = M.comps.map((c) => { const d = LIB[c.type]; if (!d) throw new Error("Composant inconnu : " + c.type); return { c, d, id: c.id, ports: Object.keys(d.ports), p: MP.valeurs(c) }; });
  const par = {}; comps.forEach((K) => (par[K.id] = K));
  const pere = {}, trouve = (x) => { while (pere[x] !== x) x = pere[x] = pere[pere[x]]; return x; }, branche = {}, sources = {};
  comps.forEach((K) => K.ports.forEach((k) => (pere[K.id + "." + k] = K.id + "." + k)));
  const bons = (M.liens || []).filter(([a, b]) => a in pere && b in pere), arbre = [], alertes = [];
  bons.forEach(([a, b], i) => {
    const [ia, ka] = a.split("."), [ib, kb] = b.split("."), pa = par[ia].d.ports[ka], pb = par[ib].d.ports[kb]; if (pa.d !== pb.d) return;
    branche[a] = branche[b] = 1;
    if (pa.d === "si") { const [src, dst] = pa.sens === "out" ? [a, b] : [b, a]; if (pa.sens === pb.sens) return; if (sources[dst]) alertes.push({ id: dst.split(".")[0], t: "Deux signaux arrivent sur la même entrée : je ne garde que le premier." }); else sources[dst] = src; return; }
    const ra = trouve(a), rb = trouve(b); if (ra !== rb) { pere[ra] = rb; arbre.push(i); }
  });
  // un nœud par groupe de ports reliés ; un port facultatif que rien ne touche n'a pas de nœud (il vaut l'air ambiant, ou le bâti)
  const noeuds = [], num = {};
  comps.forEach((K) => { K.n = K.ports.map((k) => { const P = K.d.ports[k], cle = K.id + "." + k; if (P.d === "si") return -1; if (P.libre && !branche[cle]) return -1; const r = trouve(cle); if (!(r in num)) { num[r] = noeuds.length; noeuds.push({ d: P.d, ports: [] }); } noeuds[num[r]].ports.push(cle); return num[r]; }); });
  let N = noeuds.length; comps.forEach((K) => { K.z0 = N; K.nz = K.d.z ? K.d.z.length : 0; N += K.nz; });
  comps.forEach((K) => { K.sig = K.ports.map((k) => { const s = sources[K.id + "." + k]; if (!s) return -1; const [i, q] = s.split("."); return par[i].z0 + par[i].d.ports[q].z; }); });
  const dom = new Array(N); noeuds.forEach((n, i) => (dom[i] = n.d)); comps.forEach((K) => { for (let k = 0; k < K.nz; k++) dom[K.z0 + k] = K.d.z[k]; });
  // la liste des inconnues dont dépend chaque composant
  comps.forEach((K) => {
    K.loc = []; K.n.forEach((n, k) => { if (n >= 0) K.loc.push({ g: n, t: "a", k }); }); for (let k = 0; k < K.nz; k++) K.loc.push({ g: K.z0 + k, t: "z", k }); K.sig.forEach((g, k) => { if (g >= 0) K.loc.push({ g, t: "s", k }); });
    const P = K.ports.length; K.C = { a: new Float64Array(P), da: new Float64Array(P), q: new Float64Array(P), s: new Array(P), z: new Float64Array(K.nz), dz: new Float64Array(K.nz), r: new Float64Array(K.nz), n: K.n.map((x) => x >= 0), p: K.p, t: 0, m: {} };
    K.n.forEach((n, k) => { if (n < 0) { const q = K.d.ports[K.ports[k]]; K.C.a[k] = q.d === "si" ? 0 : NIV0[q.d]; } });
    if (K.d.debut) K.d.debut(K.C);
  });
  return { M, comps, par, noeuds, N, dom, liens: bons, arbre, branche, alertes, sources };
};

/* les valeurs des paramètres : celles du modèle, sinon celles de la bibliothèque */
MP.valeurs = function (c) { const p = {}; (LIB[c.type].par || []).forEach((q) => { const v = c.p && c.p[q.id]; p[q.id] = v == null || (typeof q.v === "number" && !isFinite(v)) ? q.v : v; }); return p; };

/* ---------- un système linéaire, par pivot de Gauss (lignes mises à l'échelle) ---------- */
function gauss(A, b, n, ech) {
  for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < n; j++) { const v = Math.abs(A[i * n + j]); if (v > m) m = v; } if (!(m > 0)) return i + 1; ech[i] = 1 / m; }
  for (let k = 0; k < n; k++) {
    let p = k, best = Math.abs(A[k * n + k]) * ech[k]; for (let i = k + 1; i < n; i++) { const v = Math.abs(A[i * n + k]) * ech[i]; if (v > best) { best = v; p = i; } }
    if (!(best > 1e-18)) return k + 1;
    if (p !== k) { for (let j = k; j < n; j++) { const t = A[k * n + j]; A[k * n + j] = A[p * n + j]; A[p * n + j] = t; } const t = b[k]; b[k] = b[p]; b[p] = t; ech[p] = ech[k]; }
    const piv = A[k * n + k];
    for (let i = k + 1; i < n; i++) { const f = A[i * n + k] / piv; if (f === 0) continue; for (let j = k + 1; j < n; j++) A[i * n + j] -= f * A[k * n + j]; b[i] -= f * b[k]; }
  }
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i * n + j] * b[j]; b[i] = s / A[i * n + i]; }
  return 0;
}

/* ---------- la simulation ---------- */
MP.simuler = function (M, o) {
  o = o || {}; const S = MP.monter(M), N = S.N, D = o.duree || M.duree || 1, NP = o.pas || 2400, h0 = D / NP, res = { S, ok: true, t: new Float64Array(NP + 1), n: NP + 1, duree: D, alertes: S.alertes };
  if (!N) return Object.assign(res, { ok: false, vide: true, x: [], q: {} });
  const x = new Float64Array(N), x1 = new Float64Array(N), x2 = new Float64Array(N), xs = new Float64Array(N), g = new Float64Array(N), J = new Float64Array(N * N), ech = new Float64Array(N), hist = new Float64Array(N), gros = new Float64Array(N);
  S.noeuds.forEach((n, i) => (x[i] = NIV0[n.d]));
  S.comps.forEach((K) => { if (K.d.init) { const I = K.d.init(K.p); (I.a || []).forEach((v, k) => { if (v != null && K.n[k] >= 0) x[K.n[k]] = v; }); (I.z || []).forEach((v, k) => { if (v != null) x[K.z0 + k] = v; }); } });
  // certaines inconnues n'avancent pas trop d'un coup (le débit d'une pompe, la vitesse d'un moteur asynchrone) : Newton ne saute pas d'une solution à l'autre
  const lims = []; S.comps.forEach((K) => { const l = K.d.lim ? K.d.lim(K.p) : null; if (!l) return; (l.a || []).forEach((v, k) => { if (v && K.n[k] >= 0) lims.push([K.n[k], v]); }); (l.z || []).forEach((v, k) => { if (v) lims.push([K.z0 + k, v]); }); });
  let beta = 0, t = 0;
  const charge = (K) => { const C = K.C; C.t = t; for (const L of K.loc) { const v = x[L.g]; if (L.t === "a") { C.a[L.k] = v; C.da[L.k] = beta * v + hist[L.g]; } else if (L.t === "z") { C.z[L.k] = v; C.dz[L.k] = beta * v + hist[L.g]; } else C.s[L.k] = v; } };
  function assembler() {
    g.fill(0); J.fill(0);
    for (let i = 0; i < S.noeuds.length; i++) { const f = FUITE[S.dom[i]]; g[i] = f * (x[i] - NIV0[S.dom[i]]); J[i * N + i] = f; }
    for (const K of S.comps) {
      const C = K.C, P = K.n.length, nz = K.nz; charge(K); K.d.f(C);
      const q = K.q0 || (K.q0 = new Float64Array(P)), r = K.r0 || (K.r0 = new Float64Array(nz)); for (let k = 0; k < P; k++) { q[k] = C.q[k]; if (K.n[k] >= 0) g[K.n[k]] += q[k]; } for (let k = 0; k < nz; k++) { r[k] = C.r[k]; g[K.z0 + k] = r[k]; }
      for (const L of K.loc) {
        const v = x[L.g], d = Math.max(Math.abs(v), gros[L.g] * 0.1, TYPE[S.dom[L.g]]) * 1e-6;
        if (L.t === "a") { C.a[L.k] = v + d; C.da[L.k] += beta * d; } else if (L.t === "z") { C.z[L.k] = v + d; C.dz[L.k] += beta * d; } else C.s[L.k] = v + d;
        K.d.f(C); for (let k = 0; k < P; k++) if (K.n[k] >= 0) J[K.n[k] * N + L.g] += (C.q[k] - q[k]) / d; for (let k = 0; k < nz; k++) J[(K.z0 + k) * N + L.g] += (C.r[k] - r[k]) / d;
        if (L.t === "a") { C.a[L.k] = v; C.da[L.k] = beta * v + hist[L.g]; } else if (L.t === "z") { C.z[L.k] = v; C.dz[L.k] = beta * v + hist[L.g]; } else C.s[L.k] = v;
      }
    }
  }
  // la taille des erreurs, chaque équation ramenée à l'échelle de ses inconnues ; poids[i] vient du dernier jacobien
  const poids = new Float64Array(N), xa = new Float64Array(N), dx = new Float64Array(N);
  const peser = () => { for (let i = 0; i < N; i++) { let m = 0; for (let j = 0; j < N; j++) { const v = Math.abs(J[i * N + j]) * Math.max(gros[j], Math.abs(x[j]), PETIT[S.dom[j]] * 1e3); if (v > m) m = v; } poids[i] = m > 0 ? 1 / m : 0; } };
  const taille = () => { let m = 0; for (let i = 0; i < N; i++) { const v = Math.abs(g[i]) * poids[i]; if (!(v <= m)) m = isFinite(v) ? v : Infinity; } return m; };
  function residus() { g.fill(0); for (let i = 0; i < S.noeuds.length; i++) g[i] = FUITE[S.dom[i]] * (x[i] - NIV0[S.dom[i]]); for (const K of S.comps) { charge(K); K.d.f(K.C); for (let k = 0; k < K.n.length; k++) if (K.n[k] >= 0) g[K.n[k]] += K.C.q[k]; for (let k = 0; k < K.nz; k++) g[K.z0 + k] = K.C.r[k]; } }
  // une avance d'un pas : renvoie vrai si Newton converge. Après cinq tours sans succès, le pas est raccourci tant qu'il n'améliore rien.
  function resoudre() {
    for (let it = 0; it < (lims.length ? 120 : 60); it++) {
      assembler(); const lent = it >= 5; let avant = 0; if (lent) { peser(); avant = taille(); } for (let i = 0; i < N; i++) g[i] = -g[i]; const e = gauss(J, g, N, ech); if (e) { res.singulier = 1; return false; }
      let pire = 0; for (let i = 0; i < N; i++) { if (!isFinite(g[i])) return false; const v = Math.abs(g[i]) / (Math.max(gros[i], Math.abs(x[i])) * 1e-6 + PETIT[S.dom[i]]); if (v > pire) pire = v; }
      if (lims.length) { let k = 1; for (const [i, l] of lims) { const v = Math.abs(g[i]); if (v > l) k = Math.min(k, l / v); } if (k < 1) { for (let i = 0; i < N; i++) x[i] += k * g[i]; continue; } }
      if (!lent || pire < 1) { for (let i = 0; i < N; i++) x[i] += g[i]; if (pire < 1) return true; continue; }
      xa.set(x); dx.set(g); let k = 1, bon = 1, best = Infinity; for (let e2 = 0; e2 < 9; e2++) { for (let i = 0; i < N; i++) x[i] = xa[i] + k * dx[i]; residus(); const m = taille(); if (m < best) { best = m; bon = k; } if (m < avant * (1 - 0.1 * k)) break; k *= 0.5; } for (let i = 0; i < N; i++) x[i] = xa[i] + bon * dx[i];
    }
    return false;
  }
  const ordre1 = (h) => { beta = 1 / h; for (let i = 0; i < N; i++) hist[i] = -x1[i] / h; }, ordre2 = (h) => { beta = 1.5 / h; for (let i = 0; i < N; i++) hist[i] = (-4 * x1[i] + x2[i]) / (2 * h); };
  const apres = () => { for (const K of S.comps) if (K.d.apres) { charge(K); K.d.apres(K.C); } for (let i = 0; i < N; i++) { const v = Math.abs(x[i]); if (v > gros[i]) gros[i] = v; } };
  res.x = Array.from({ length: N }, () => new Float64Array(NP + 1)); res.q = {}; S.comps.forEach((K) => K.ports.forEach((k, i) => { if (K.n[i] >= 0) res.q[K.id + "." + k] = new Float64Array(NP + 1); }));
  const noter = (j) => { res.t[j] = t; for (let i = 0; i < N; i++) res.x[i][j] = x[i]; for (const K of S.comps) { charge(K); K.d.f(K.C); K.n.forEach((n, i) => { if (n >= 0) res.q[K.id + "." + K.ports[i]][j] = K.C.q[i]; }); } };
  // les instants où un échelon arrive : la dérivée repart à l'ordre 1 juste après
  const instants = new Set(); S.comps.forEach((K) => (K.d.instants ? K.d.instants(K.p) : []).forEach((v) => { const j = Math.round(v / h0); if (j >= 0 && j <= NP) instants.add(j); }));
  // le tout début : un pas minuscule donne les valeurs juste après la mise en marche, sans bouger les états
  x1.set(x); const h1 = h0 * 1e-5; ordre1(h1); t = 0; if (!resoudre()) { x.set(x1); beta = 0; hist.fill(0); } else apres(); noter(0); x1.set(x); let depuis = 0;
  for (let j = 1; j <= NP; j++) {
    t = j * h0; if (instants.has(j) || instants.has(j - 1)) depuis = 0; for (const K of S.comps) if (K.C.m.saut) { depuis = 0; K.C.m.saut = 0; }
    xs.set(x); if (depuis < 1) ordre1(h0); else { ordre2(h0); if (depuis > 1) for (let i = 0; i < N; i++) x[i] = 2 * x1[i] - x2[i]; }
    let ok = resoudre();
    if (!ok) {                                                                  // Newton n'y arrive pas : le même pas en petits morceaux
      x.set(xs); const a1 = x1.slice(); ok = true; for (const k of [10, 200]) { x.set(xs); x1.set(a1); ok = true; for (let i = 1; i <= k && ok; i++) { t = (j - 1 + i / k) * h0; ordre1(h0 / k); ok = resoudre(); if (ok) x1.set(x); } if (ok) break; }
      x1.set(a1); depuis = -1; t = j * h0; if (!ok) { res.ok = false; res.arret = (j - 1) * h0; res.n = j; break; } ordre1(h0);
    }
    apres(); noter(j); x2.set(x1); x1.set(x); depuis++;
  }
  if (res.n < NP + 1) { res.t = res.t.slice(0, res.n); res.x = res.x.map((v) => v.slice(0, res.n)); Object.keys(res.q).forEach((k) => (res.q[k] = res.q[k].slice(0, res.n))); }
  return res;
};

/* ---------- lire les résultats ---------- */
MP.niveau = (R, port) => { const [i, k] = port.split("."), K = R.S.par[i], n = K.n[K.ports.indexOf(k)]; return n >= 0 ? R.x[n] : null; };        // le niveau d'un port, à chaque instant
MP.interne = (R, id, k) => { const K = R.S.par[id]; return R.x[K.z0 + k]; };                                                                    // une inconnue d'un composant
MP.signal = (R, port) => { const [i, k] = port.split("."), K = R.S.par[i], P = K.d.ports[k]; if (P.sens === "out") return R.x[K.z0 + P.z]; const s = K.sig[K.ports.indexOf(k)]; return s >= 0 ? R.x[s] : null; };
/* le débit d'un lien, de sa première extrémité vers la seconde : la somme de ce qui entre dans les composants situés du second côté.
   Un lien en trop (il double un chemin) n'a pas de débit défini : null. */
MP.debitLien = function (R, i) {
  const S = R.S, [a, b] = S.liens[i]; if (!S.arbre.includes(i)) return null; const vus = new Set([b]), file = [b];
  while (file.length) { const p = file.pop(); S.arbre.forEach((j) => { if (j === i) return; const [u, v] = S.liens[j], o = u === p ? v : v === p ? u : null; if (o && !vus.has(o)) { vus.add(o); file.push(o); } }); }
  const t = new Float64Array(R.n); vus.forEach((p) => { const q = R.q[p]; if (q) for (let j = 0; j < R.n; j++) t[j] += q[j]; }); return t;
};
MP.puissance = (d, niv, deb) => { const r = new Float64Array(deb.length); for (let j = 0; j < r.length; j++) r[j] = d === "th" ? deb[j] : niv[j] * deb[j]; return r; };
MP.energie = (t, P) => { let s = 0; for (let j = 1; j < t.length; j++) s += ((P[j] + P[j - 1]) / 2) * (t[j] - t[j - 1]); return s; };

/* ce que dit une courbe : valeur finale, temps de réponse à 5 %, constante de temps (63 %), extrêmes */
MP.lire = function (t, y) {
  const n = y.length, fin = y[n - 1], deb = y[0]; let max = -Infinity, min = Infinity, iM = 0, im = 0; for (let j = 0; j < n; j++) { if (y[j] > max) { max = y[j]; iM = j; } if (y[j] < min) { min = y[j]; im = j; } }
  const amp = max - min, a = Math.floor(n * 0.85); let bouge = 0; for (let j = a; j < n; j++) bouge = Math.max(bouge, Math.abs(y[j] - fin)); const stable = amp < 1e-12 || bouge <= Math.max(0.012 * Math.abs(fin), 0.012 * amp);
  let t5 = null, tau = null;
  if (stable && Math.abs(fin) > 1e-12 * Math.max(1, Math.abs(max))) {
    const saut = fin - deb; if (Math.abs(saut) > 0.02 * amp) { const b = 0.05 * Math.abs(saut); let j = n - 1; while (j > 0 && Math.abs(y[j - 1] - fin) <= b) j--; if (j > 0) { const u = Math.abs(y[j - 1] - fin), w = Math.abs(y[j] - fin); t5 = t[j - 1] + ((u - b) / (u - w || 1)) * (t[j] - t[j - 1]); }
      const c = deb + 0.632 * saut; for (let i = 1; i < n; i++) if ((y[i] - c) * (y[i - 1] - c) <= 0) { tau = t[i - 1] + ((c - y[i - 1]) / (y[i] - y[i - 1] || 1)) * (t[i] - t[i - 1]); break; } }
  }
  return { fin, deb, max, min, tMax: t[iM], tMin: t[im], stable, t5, tau };
};
MP.a = (t, y, T) => { const n = t.length; if (T <= t[0]) return y[0]; if (T >= t[n - 1]) return y[n - 1]; const k = T / (t[1] - t[0]), j = Math.min(n - 2, Math.floor(k)); return y[j] + (y[j + 1] - y[j]) * ((T - t[j]) / (t[j + 1] - t[j])); };
MP.premier = (t, y, v) => { for (let j = 1; j < y.length; j++) if ((y[j] - v) * (y[j - 1] - v) <= 0 && y[j] !== y[j - 1]) return t[j - 1] + ((v - y[j - 1]) / (y[j] - y[j - 1])) * (t[j] - t[j - 1]); return null; };

/* une durée raisonnable : la plus courte où tout s'est stabilisé (on ne regarde pas ce qui s'accumule : position, charge, niveau) */
MP.dureeAuto = function (M) {
  const jolie = (v) => { const e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e; return (m <= 1 ? 1 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * e; };
  let mini = 0; M.comps.forEach((c) => { const d = LIB[c.type]; if (d && d.instants) d.instants(MP.valeurs(c)).forEach((v) => (mini = Math.max(mini, v))); });
  for (const D0 of [0.01, 0.1, 1, 10, 100, 1000, 1e4, 1e5]) {
    const D = Math.max(D0, 0); if (D < mini * 1.4) continue; let R; try { R = MP.simuler(M, { duree: D, pas: 260 }); } catch (e) { return 1; } if (!R.ok || !R.x.length) continue;
    const S = R.S, ex = new Set(); S.comps.forEach((K) => (K.d.cumul || []).forEach((k) => ex.add(K.z0 + k))); let tard = 0, bouge = false, calme = true;
    R.x.forEach((y, i) => { if (ex.has(i)) return; let mx = -Infinity, mn = Infinity; for (const v of y) { if (v > mx) mx = v; if (v < mn) mn = v; } const amp = mx - mn, f = y[y.length - 1]; if (amp < 1e-4 * Math.max(Math.abs(mx), Math.abs(mn)) || amp < PETIT[S.dom[i]] * 1e3) return; bouge = true; const b = 0.02 * amp; let j = y.length - 1; while (j > 0 && Math.abs(y[j - 1] - f) <= b) j--; if (j > y.length * 0.72) calme = false; tard = Math.max(tard, R.t[j]); });
    if (calme && bouge) return jolie(Math.max(tard * 2.2, mini * 1.6, D * 0.02)); if (!bouge && D0 >= 10) return jolie(Math.max(1, mini * 1.6));
  }
  return jolie(Math.max(10, mini * 1.6));
};
})(typeof window !== "undefined" ? (window.SIP = window.SIP || {}) : (globalThis.SIP = globalThis.SIP || {}));
