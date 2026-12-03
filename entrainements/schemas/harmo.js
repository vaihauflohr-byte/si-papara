/* =====================================================================
   Atelier schémas — les harmoniques (2 décembre, le banc Harmotris du labo)
   Sans la page (marche aussi dans Node) : les formes d'onde des récepteurs non linéaires, leur spectre, et le calcul d'un
   réseau linéaire, rang par rang (superposition) :
   - un récepteur non linéaire est une source de courant : pour chaque rang h, il tire I_h (un phaseur, efficace), calé sur la
     tension fondamentale à ses bornes (son angle × h) ;
   - le réseau : des nœuds, des impédances (selfs, condensateurs, résistances, liaisons des points de mesure), des sources
     (le réseau de distribution : f.é.m. et impédance de court-circuit), des transformateurs (enroulements couplés, rapport N,
     impédance de fuite ramenée au secondaire) ;
   - pour chaque rang, la méthode des nœuds (Y · V = J, Gauss en complexes) donne les tensions ; les courants des branches en
     découlent. Les mesures (comme un analyseur de réseau) : valeurs efficaces, THD (%f, rapporté au fondamental), P, Q1, S, D,
     facteur de puissance λ = P / S et cos φ1.
   Convention : x(θ) = Σ √2·|X_h|·cos(h·θ + arg X_h), θ = ω·t ; la tension de référence d'un récepteur est √2·V·cos θ.
   ===================================================================== */
(function (g) {
  "use strict";
  const RANGS = []; for (let h = 1; h <= 25; h += 2) RANGS.push(h);   // les rangs impairs, jusqu'au 25e (1 250 Hz)
  const W = 2 * Math.PI * 50, RAC2 = Math.SQRT2, DEG = Math.PI / 180, NPT = 720;

  /* ---------- complexes : [re, im] ---------- */
  const cx = (re, im) => [re, im || 0];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return d < 1e-300 ? [0, 0] : [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const ech = (a, k) => [a[0] * k, a[1] * k], mod = (a) => Math.hypot(a[0], a[1]), arg = (a) => Math.atan2(a[1], a[0]);
  const pol = (r, rad) => [r * Math.cos(rad), r * Math.sin(rad)], rot = (a, rad) => mul(a, pol(1, rad)), conj = (a) => [a[0], -a[1]];

  /* ---------- formes d'onde (une période, en fonction de θ), puis spectre ---------- */
  // le spectre d'une forme (θ en radians) : { h: phaseur efficace } pour les rangs impairs
  function spectre(f) {
    const S = {};
    for (const h of RANGS) S[h] = [0, 0];
    for (let k = 0; k < NPT; k++) {
      const th = (2 * Math.PI * k) / NPT, x = f(th);
      if (!x) continue;
      for (const h of RANGS) { S[h][0] += x * Math.cos(h * th); S[h][1] -= x * Math.sin(h * th); }
    }
    for (const h of RANGS) S[h] = ech(S[h], RAC2 / NPT);
    return S;
  }
  // puissance active d'une forme de courant sous √2·V·cos θ
  function puissance(f, V) { let p = 0; for (let k = 0; k < NPT; k++) { const th = (2 * Math.PI * k) / NPT; p += RAC2 * V * Math.cos(th) * f(th); } return p / NPT; }
  // une forme mise à l'échelle pour tirer P (W) sous V
  function aPuissance(forme, P, V) { const p = puissance(forme, V); const k = p > 1e-12 ? P / p : 0; return (th) => k * forme(th); }

  /* les récepteurs (sous 230 V ; la phase φ = θ + 90° : la tension vaut √2·V·sin φ) :
     - resistif : un courant en phase avec la tension (halogène sans gradateur, banc de charge) ;
     - gradateur : halogène derrière un gradateur à angle de phase (triac) : il conduit de α à 180° dans chaque alternance ;
       pos (0 à 1) : la molette ; α = (1 − pos) · 165° ; la puissance suit (1 − α/π + sin 2α / 2π) ;
     - electronique : lampe à ballast électronique sans correction (redresseur et condensateur) : des pointes de courant
       près du sommet de la tension (riche en rang 3, 5, 7…), un peu en avance ;
     - magnetique : lampe à ballast magnétique (self) : un courant en retard (cos φ1 0,5), un peu de rang 3 ;
     - led : un driver avec correction du facteur de puissance : presque sinusoïdal ;
     - moteur1 : un ventilateur (moteur monophasé) : en retard de 40° ;
     - pont6 : l'entrée d'un variateur (pont de diodes triphasé et condensateur) : deux bosses par alternance ; plus
       la self en amont est grosse (x en %), plus elles sont larges et basses (moins de rang 5 et 7) : de 48° (x = 0,5 %)
       à 92° (x = 12 %). */
  const alphaDe = (pos) => (1 - Math.max(0, Math.min(1, pos))) * 165 * DEG;
  const fractionGradateur = (pos) => { const a = alphaDe(pos); return 1 - a / Math.PI + Math.sin(2 * a) / (2 * Math.PI); };
  const FORMES = {
    resistif: () => (th) => Math.cos(th),
    gradateur: (o) => { const a = alphaDe(o.pos == null ? 1 : o.pos); return (th) => { const ph = (th + Math.PI / 2) % (2 * Math.PI), u = ph % Math.PI; return u >= a ? Math.sin(ph) : 0; }; },
    electronique: () => { const t1 = 52 * DEG, t2 = 93 * DEG; return (th) => { const ph = (th + Math.PI / 2) % (2 * Math.PI), u = ph % Math.PI, s = ph < Math.PI ? 1 : -1;
      return u >= t1 && u <= t2 ? s * Math.pow(Math.sin((Math.PI * (u - t1)) / (t2 - t1)), 1.3) : 0; }; },
    magnetique: () => (th) => Math.cos(th - 60 * DEG) + 0.12 * Math.cos(3 * th - 135 * DEG) + 0.03 * Math.cos(5 * th + 30 * DEG),
    led: () => (th) => Math.cos(th + 8 * DEG) + 0.08 * Math.cos(3 * th + 180 * DEG),
    moteur1: () => (th) => Math.cos(th - 40 * DEG),
    pont6: (o) => {   // le courant de la phase 1 ; largeur des bosses : de 38° (x = 1 %) à 60° (x = 10 % et plus)
      const x = Math.max(0.5, Math.min(12, o.x == null ? 4 : o.x)), lw = (48 + 44 * Math.sqrt((x - 0.5) / 11.5)) * DEG;
      const bosse = (u, c) => { const d = Math.abs(u - c); return d < lw / 2 ? Math.pow(Math.cos((Math.PI * d) / lw), 2) : 0; };
      return (th) => { const ph = (th + Math.PI / 2) % (2 * Math.PI), u = ph % Math.PI, s = ph < Math.PI ? 1 : -1;
        return s * (bosse(u, 60 * DEG) + bosse(u, 120 * DEG)); };
    }
  };
  const cache = new Map();
  // le spectre (phaseurs efficaces, rapportés à une tension de référence d'angle 0) d'un récepteur de puissance P sous 230 V
  function spectreRecepteur(sorte, P, o) {
    o = o || {};
    const cle = sorte + "|" + Math.round((o.pos == null ? 1 : o.pos) * 200) + "|" + Math.round((o.x || 0) * 10);
    let S = cache.get(cle);
    if (!S) {
      const forme = (FORMES[sorte] || FORMES.resistif)(o);
      S = spectre(aPuissance(forme, 1, 230));   // pour 1 W
      if (cache.size > 500) cache.clear();
      cache.set(cle, S);
    }
    const k = Math.max(0, P || 0), R = {};
    for (const h of RANGS) R[h] = ech(S[h], k);
    return R;
  }

  /* ---------- le réseau, rang par rang ----------
     R = { n: nombre de nœuds (0 … n−1 ; −1 : la référence, le neutre de la source idéale),
           z: [{ a, b, z(h) → [re, im], id }]                       impédances (branches),
           src: [{ a, e(h) → [re, im], z(h) → [re, im], id }]        sources (f.é.m. e en série avec z, entre a et la référence),
           tr: [{ p1, p2, s1, s2, N, z(h), id }]                     enroulements couplés (V_s = V_p / N − z · I_s),
           ch: [{ a, b, S: { h: phaseur }, ref: [na, nb] }]          récepteurs non linéaires (tirent S[h] de a vers b, calé sur V(na) − V(nb)),
           fuite: petite admittance de chaque nœud vers la référence (un nœud isolé reste défini) } */
  function resoudreRang(R, h, inj) {
    const n = R.n, Yr = [], Yi = [], Jr = new Float64Array(n), Ji = new Float64Array(n);
    for (let i = 0; i < n; i++) { Yr.push(new Float64Array(n)); Yi.push(new Float64Array(n)); Yr[i][i] = R.fuite || 1e-7; }
    const ajY = (i, j, y) => { if (i < 0 || j < 0) return; Yr[i][j] += y[0]; Yi[i][j] += y[1]; };
    const branche = (a, b, y) => { ajY(a, a, y); ajY(b, b, y); ajY(a, b, ech(y, -1)); ajY(b, a, ech(y, -1)); };
    for (const e of R.z) { const z = e.z(h); if (mod(z) < 1e-12) continue; branche(e.a, e.b, div([1, 0], z)); }
    for (const s of R.src) {
      const z = s.z(h), y = div([1, 0], z), e = s.e(h);
      ajY(s.a, s.a, y);
      if (s.a >= 0) { const j = mul(e, y); Jr[s.a] += j[0]; Ji[s.a] += j[1]; }
    }
    for (const t of R.tr) {   // y · [[1/N², −1/N], [−1/N, 1]] sur (V_p, V_s)
      const y = div([1, 0], t.z(h)), N = t.N, a = ech(y, 1 / (N * N)), b = ech(y, -1 / N);
      const P = [[t.p1, 1], [t.p2, -1]], S = [[t.s1, 1], [t.s2, -1]];
      for (const [i, si] of P) for (const [j, sj] of P) ajY(i, j, ech(a, si * sj));
      for (const [i, si] of S) for (const [j, sj] of S) ajY(i, j, ech(y, si * sj));
      for (const [i, si] of P) for (const [j, sj] of S) { ajY(i, j, ech(b, si * sj)); ajY(j, i, ech(b, si * sj)); }
    }
    for (const c of inj) {   // le courant tiré de a vers b : il sort du nœud a, entre dans le nœud b
      if (c.a >= 0) { Jr[c.a] -= c.i[0]; Ji[c.a] -= c.i[1]; }
      if (c.b >= 0) { Jr[c.b] += c.i[0]; Ji[c.b] += c.i[1]; }
    }
    // Gauss (pivot partiel), en complexes
    const Vr = new Float64Array(n), Vi = new Float64Array(n);
    for (let c = 0; c < n; c++) {
      let p = c, best = Yr[c][c] * Yr[c][c] + Yi[c][c] * Yi[c][c];
      for (let k = c + 1; k < n; k++) { const m = Yr[k][c] * Yr[k][c] + Yi[k][c] * Yi[k][c]; if (m > best) { best = m; p = k; } }
      if (best < 1e-300) continue;
      if (p !== c) { [Yr[c], Yr[p]] = [Yr[p], Yr[c]]; [Yi[c], Yi[p]] = [Yi[p], Yi[c]]; let tmp = Jr[c]; Jr[c] = Jr[p]; Jr[p] = tmp; tmp = Ji[c]; Ji[c] = Ji[p]; Ji[p] = tmp; }
      const pr = Yr[c][c], pi = Yi[c][c], d = pr * pr + pi * pi;
      for (let k = c + 1; k < n; k++) {
        const ar = Yr[k][c], ai = Yi[k][c]; if (!ar && !ai) continue;
        const fr = (ar * pr + ai * pi) / d, fi = (ai * pr - ar * pi) / d;
        const rk = Yr[k], ik = Yi[k], rc = Yr[c], ic = Yi[c];
        for (let j = c; j < n; j++) { rk[j] -= fr * rc[j] - fi * ic[j]; ik[j] -= fr * ic[j] + fi * rc[j]; }
        Jr[k] -= fr * Jr[c] - fi * Ji[c]; Ji[k] -= fr * Ji[c] + fi * Jr[c];
      }
    }
    for (let c = n - 1; c >= 0; c--) {
      let sr = Jr[c], si = Ji[c];
      for (let j = c + 1; j < n; j++) { sr -= Yr[c][j] * Vr[j] - Yi[c][j] * Vi[j]; si -= Yr[c][j] * Vi[j] + Yi[c][j] * Vr[j]; }
      const pr = Yr[c][c], pi = Yi[c][c], d = pr * pr + pi * pi;
      if (d < 1e-300) { Vr[c] = 0; Vi[c] = 0; continue; }
      Vr[c] = (sr * pr + si * pi) / d; Vi[c] = (si * pr - sr * pi) / d;
    }
    const V = []; for (let i = 0; i < n; i++) V.push([Vr[i], Vi[i]]);
    return V;
  }
  const vDe = (V, i) => (i < 0 ? [0, 0] : V[i]);
  // tous les rangs : le fondamental d'abord (deux passes : les récepteurs se calent sur la tension qu'ils reçoivent), puis les harmoniques
  function resoudre(R) {
    const angle = (c, V) => { const u = sub(vDe(V, c.ref[0]), vDe(V, c.ref[1])); return mod(u) > 1e-6 ? arg(u) : (c.ang0 || 0); };
    const injections = (h, V) => R.ch.map((c) => ({ a: c.a, b: c.b, i: rot(c.S[h] || [0, 0], h * (V ? angle(c, V) : c.ang0 || 0)) }));
    let V1 = resoudreRang(R, 1, injections(1, null));
    V1 = resoudreRang(R, 1, injections(1, V1));
    const res = { 1: V1 };
    for (const h of RANGS) if (h > 1) res[h] = resoudreRang(R, h, injections(h, V1));
    const inj = {}; for (const h of RANGS) inj[h] = injections(h, V1);
    return { V: res, inj };
  }
  // le courant d'une branche (de a vers b) au rang h
  function courantBranche(sol, e, h) { const z = e.z(h); return mod(z) < 1e-12 ? [0, 0] : div(sub(vDe(sol.V[h], e.a), vDe(sol.V[h], e.b)), z); }

  /* ---------- mesures (un spectre : { h: phaseur efficace }) ---------- */
  const efficace = (S) => Math.sqrt(RANGS.reduce((a, h) => a + (S[h] ? S[h][0] * S[h][0] + S[h][1] * S[h][1] : 0), 0));
  function thd(S) { const f = S[1] ? mod(S[1]) : 0; if (f < 1e-9) return null; const hs = Math.sqrt(RANGS.reduce((a, h) => a + (h > 1 && S[h] ? S[h][0] * S[h][0] + S[h][1] * S[h][1] : 0), 0)); return (100 * hs) / f; }
  // une phase : la tension (spectre), le courant (spectre) → V, I, THD, P, Q1, S, D, λ, cos φ1
  function grandeurs(Vs, Is) {
    const V = efficace(Vs), I = efficace(Is);
    let P = 0; for (const h of RANGS) if (Vs[h] && Is[h]) P += Vs[h][0] * Is[h][0] + Vs[h][1] * Is[h][1];
    const s1 = Vs[1] && Is[1] ? mul(Vs[1], conj(Is[1])) : [0, 0], Q1 = s1[1], S = V * I, D2 = S * S - P * P - Q1 * Q1;
    // sous 0,5 V ou 1 mA, le THD ne veut rien dire (le bruit du calcul) : pas de THD
    return { V, I, thdV: V > 0.5 ? thd(Vs) : null, thdI: I > 1e-3 ? thd(Is) : null, P, Q1, S, D: Math.sqrt(Math.max(0, D2)), lambda: S > 1e-3 ? P / S : null,
      cos1: mod(s1) > 1e-6 ? s1[0] / mod(s1) : null, i1: Is[1] ? mod(Is[1]) : 0 };
  }
  // une période de forme d'onde (n points) à partir d'un spectre, pour le dessin
  function forme(S, n) {
    const L = [];
    for (let k = 0; k < n; k++) { const th = (2 * Math.PI * k) / n; let x = 0; for (const h of RANGS) if (S[h]) x += RAC2 * (S[h][0] * Math.cos(h * th) - S[h][1] * Math.sin(h * th)); L.push(x); }
    return L;
  }

  const API = { RANGS, W, cx, add, sub, mul, div, ech, mod, arg, pol, rot, conj, spectre, puissance, spectreRecepteur, fractionGradateur, alphaDe,
    resoudre, resoudreRang, courantBranche, efficace, thd, grandeurs, forme };
  if (typeof module === "object" && module.exports) module.exports = API;
  else g.SchemasHarmo = API;
})(typeof window !== "undefined" ? window : globalThis);
