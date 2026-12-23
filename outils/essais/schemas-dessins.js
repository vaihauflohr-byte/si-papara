/* Contrôle des dessins de Schéma simu, dans la page : appelé par schemas-dessins.py */
window.CONTROLES = {
  /* les textes de la feuille qui touchent un fil, un trait de symbole ou un autre texte ; prof : de combien (en pixels) */
  textes: (o) => {
  o = o || {}; const MG = o.marge || 0; const S = document.querySelector(o.svg || "#sc-svg"), R = [], vus = {};
  const T = [...S.querySelectorAll("text")].filter((t) => { const s = getComputedStyle(t); return t.textContent.trim() && s.display !== "none" && s.visibility !== "hidden" && +s.opacity > 0.05; });
  const enc = (t) => {   // la boîte de l'encre, plus serrée que la boîte du texte ; par lettres pour un texte tourné
    const b = t.getBoundingClientRect(), v = b.height > b.width * 1.6 && t.textContent.trim().length > 2;
    return v ? { x1: b.left + b.width * 0.24, x2: b.right - b.width * 0.24, y1: b.top + 0.5, y2: b.bottom - 0.5 } : { x1: b.left + 0.6, x2: b.right - 0.6, y1: b.top + b.height * 0.24, y2: b.bottom - b.height * 0.24 };
  };
  const B = T.map(enc);
  const formes = [...S.querySelectorAll("path,line,polyline,polygon,rect,circle,ellipse")].filter((e) => { if (e.closest("defs,pattern,clipPath")) return false; const s = getComputedStyle(e); return s.display !== "none" && s.visibility !== "hidden" && s.stroke !== "none" && +s.opacity > 0.05 && !/^rgba\(\d+, \d+, \d+, 0\)$/.test(s.stroke) && parseFloat(s.strokeWidth) > 0 && !e.closest("[hidden]"); });
  const ech = S.getScreenCTM ? (S.querySelector("#sc-monde") || S).getScreenCTM().a : 1;
  formes.forEach((e, n) => {
    let L; try { L = e.getTotalLength(); } catch (x) { return; } if (!L) return;
    const M = e.getScreenCTM(), pas = Math.max(0.5, 1.5 / (Math.abs(M.a) + Math.abs(M.b))), bb = e.getBoundingClientRect(), dem = (parseFloat(getComputedStyle(e).strokeWidth) || 1) * (Math.abs(M.a) + Math.abs(M.b)) / 2;
    const C = B.map((b, i) => i).filter((i) => bb.left - 2 - MG <= B[i].x2 && bb.right + 2 + MG >= B[i].x1 && bb.top - 2 <= B[i].y2 && bb.bottom + 2 >= B[i].y1); if (!C.length) return;
    for (let s = 0; s <= L; s += pas) {
      const p = e.getPointAtLength(s), x = p.x * M.a + p.y * M.c + M.e, y = p.x * M.b + p.y * M.d + M.f;
      for (const i of C) if (x > B[i].x1 - dem * 0.5 - MG && x < B[i].x2 + dem * 0.5 + MG && y > B[i].y1 - dem * 0.4 && y < B[i].y2 + dem * 0.4) {
        const k = i + "|" + n, prof = Math.round(Math.min(x - B[i].x1, B[i].x2 - x, y - B[i].y1, B[i].y2 - y) * 10) / 10;
        if (!vus[k]) { vus[k] = { texte: T[i].textContent.trim().slice(0, 30), avec: e.tagName + "." + (e.getAttribute("class") || (e.parentNode.getAttribute("class") || "")), x: Math.round(x), y: Math.round(y), prof, lg: 0 }; R.push(vus[k]); }
        vus[k].lg += 1.5; if (prof > vus[k].prof) { vus[k].prof = prof; vus[k].x = Math.round(x); vus[k].y = Math.round(y); }
      }
    }
  });
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const a = B[i], b = B[j], w = Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1), h = Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1); if (w > 0.8 && h > 0.8) R.push({ texte: T[i].textContent.trim().slice(0, 30), avec: "texte « " + T[j].textContent.trim().slice(0, 30) + " »", x: Math.round(Math.max(a.x1, b.x1)), y: Math.round(Math.max(a.y1, b.y1)), prof: Math.round(Math.min(w, h) * 10) / 10 }); }
  return { ech, R };
},

  /* deux textes d'appareils différents, sur la même ligne et sans espace entre eux : ils se lisent comme un seul mot */
  colles: (min) => {
    const S = document.querySelector("#sc-svg"), k = (S.querySelector("#sc-monde") || S).getScreenCTM().a, R = [];
    const T = [...S.querySelectorAll("text")].filter((t) => t.textContent.trim() && getComputedStyle(t).display !== "none").map((t) => { const b = t.getBoundingClientRect(); return { t: t.textContent.trim(), g: t.parentNode, x1: b.left / k, x2: b.right / k, y1: (b.top + b.height * 0.2) / k, y2: (b.bottom - b.height * 0.2) / k }; });
    for (const a of T) for (const b of T) {
      if (a === b || a.g === b.g || a.x1 > b.x1 || a.y2 - a.y1 > (a.x2 - a.x1) * 1.6 || b.y2 - b.y1 > (b.x2 - b.x1) * 1.6) continue;
      if (Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1) < 0.5 * Math.min(a.y2 - a.y1, b.y2 - b.y1)) continue;
      const e = b.x1 - a.x2; if (e < min && e > -30) R.push(`« ${a.t} » et « ${b.t} » : ${Math.round(e * 10) / 10}`);
    }
    return R;
  },

  /* des GRAFCET tirés au hasard (bien formés, ou à moitié écrits) : dessinés, mesurés, puis relus en suivant les traits */
  grafcet: ([graine, N]) => {
  let g = graine; const al = () => { g |= 0; g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const ent = (a, b) => a + Math.floor(al() * (b - a + 1)), un = (L) => L[ent(0, L.length - 1)];
  const noms = { "%I0.0": "S1", "%I0.1": "S2", "%I0.2": "B1", "%I0.3": "ACY", "%I0.4": "AUTO", "%Q0.0": "KM1", "%Q0.1": "DESCENTE", "%Q0.2": "H1", "%C0": "LOT" };
  const recep = () => { const n = un([1, 1, 2, 2, 3, 5]); let t = ""; for (let i = 0; i < n; i++) t += (i ? un([".", "+"]) : "") + un(["S1", "S2", "B1", "/S1", "/ACY", "AUTO", "↑B1", "/AUTO"]); return t; };
  const action = () => un([() => ({ t: "n", v: un(["KM1", "DESCENTE", "H1"]) }), () => ({ t: "n", v: "KM1", si: "/AUTO.S2" }), () => ({ t: "s", v: "H1" }), () => ({ t: "inc", v: "%C0" })])();
  const etape = (n, init) => ({ n, init: !!init, com: al() < 0.3 ? un(["attente", "le tapis avance", "montée en grande vitesse"]) : "", actions: Array.from({ length: un([0, 1, 1, 2, 3, 4]) }, action) });
  function bien() {   // séquences, choix, ET, reprises : toujours refermés
    const E = [], T = []; let n = 0;
    const neuve = (init) => { E.push(etape(n, init)); return n++; };
    const tr = (de, vers) => T.push({ de: [].concat(de), vers: [].concat(vers), r: recep() });
    const bloc = (dep, prof, anciens) => {   // part de l'étape dep, rend l'étape de fin
      let c = dep; const k = ent(1, 3);
      for (let i = 0; i < k; i++) {
        const q = al();
        if (prof > 0 && q < 0.25) { const x = [neuve(), neuve()].concat(al() < 0.3 ? [neuve()] : []); tr(c, x); const f = x.map((e) => bloc(e, prof - 1, [])); const s = neuve(); tr(f, s); c = s; }
        else if (prof > 0 && q < 0.55) { const s = neuve(), m = ent(2, 3); for (let j = 0; j < m; j++) { if (j && al() < 0.3) { tr(c, s); continue; } const x = neuve(); tr(c, x); const f = bloc(x, prof - 1, []); tr(f, s); } c = s; }
        else { const s = neuve(); tr(c, s); if (al() < 0.35 && anciens.length) tr(c, un(anciens)); anciens.push(c); c = s; }
      }
      return c;
    };
    const z = neuve(true), f = bloc(z, 2, [z]); if (al() < 0.85) tr(f, z); else tr(f, un(E).n);
    return { E, T };
  }
  function moitie() {   // n'importe quoi : transitions incomplètes, étapes inconnues ou en double, liaisons multiples
    const E = [], m = ent(1, 8); for (let i = 0; i < m; i++) E.push(etape(al() < 0.04 && i ? i - 1 : i * un([1, 1, 1, 10]) % 90, i === 0 || al() < 0.1));
    const N = E.map((e) => e.n), L = () => { const q = al(); return q < 0.08 ? [] : q < 0.8 ? [un(N)] : q < 0.95 ? [un(N), un(N)] : [77]; };
    return { E, T: Array.from({ length: ent(0, 11) }, () => ({ de: L(), vers: L(), r: al() < 0.1 ? "" : recep() })) };
  }
  let z = document.getElementById("zz"); if (!z) { z = document.createElement("div"); z.id = "zz"; z.style.cssText = "position:absolute;left:0;top:0;background:#fff"; document.body.append(z); }
  const R = { n: 0, textes: 0, sansRenvoi: 0, fautes: [] };
  for (let i = 0; i < N; i++) {
    const sorte = i % 2 ? "moitie" : "bien", { E, T } = i % 2 ? moitie() : bien();
    const P = window.SchemasAutomate.validerProg({ lang: "grafcet", noms, grafcet: { etapes: E, transitions: T } }); let sv;
    const faute = (t) => { if (R.fautes.length < 400) R.fautes.push({ i, sorte, t, P }); };
    try { sv = window.SchemasProgramme.svgGrafcet(P, null); } catch (x) { faute("exception " + x.message + " " + JSON.stringify(x)); continue; }
    z.innerHTML = sv; R.n++;
    const q = (s) => [...z.querySelectorAll(s)];
    if (q("[data-ge]").length !== P.grafcet.etapes.length) faute("étapes dessinées : " + q("[data-ge]").length + "/" + P.grafcet.etapes.length);
    const nums = new Set(P.grafcet.etapes.map((e) => e.n)), att = P.grafcet.transitions.filter((t) => t.de.some((n) => nums.has(n))).length;
    if (q("[data-gt]").length !== att) faute("transitions dessinées : " + q("[data-gt]").length + "/" + att);
    if (!q(".gf-renvoi").length && sorte === "bien") R.sansRenvoi++;
    const bt = q("text").map((t) => { const b = t.getBBox(), h = b.height; return { t: t.textContent, c: t.getAttribute("class") || "num", x1: b.x + 0.5, x2: b.x + b.width - 0.5, y1: b.y + h * 0.24, y2: b.y + h * 0.80, el: t }; }); R.textes += bt.length;
    const seg = []; q("line").forEach((l) => { const a = (k) => +l.getAttribute(k); seg.push({ x1: Math.min(a("x1"), a("x2")), x2: Math.max(a("x1"), a("x2")), y1: Math.min(a("y1"), a("y2")), y2: Math.max(a("y1"), a("y2")) }); });
    q("path.gf-l").forEach((p) => { const m = p.getAttribute("d").match(/M([-\d.]+) ([-\d.]+)H([-\d.]+)V([-\d.]+)H([-\d.]+)V([-\d.]+)/).slice(1).map(Number), s = (a, b, c, d) => seg.push({ x1: Math.min(a, c), x2: Math.max(a, c), y1: Math.min(b, d), y2: Math.max(b, d) }); s(m[0], m[1], m[2], m[1]); s(m[2], m[1], m[2], m[3]); s(m[2], m[3], m[4], m[3]); s(m[4], m[3], m[4], m[5]); });
    const rc = q("rect.gf-act, .gf-st rect:first-child").map((r) => { const a = (k) => +r.getAttribute(k); return { x1: a("x"), x2: a("x") + a("width"), y1: a("y"), y2: a("y") + a("height"), act: r.classList.contains("gf-act") }; });
    bt.forEach((b, j) => {
      for (const s of seg) if (s.x2 > b.x1 && s.x1 < b.x2 && s.y2 > b.y1 && s.y1 < b.y2) { faute(`« ${b.t} » (${b.c}) sur un trait`); break; }
      for (let k = j + 1; k < bt.length; k++) { const c = bt[k]; if (c.x2 > b.x1 && c.x1 < b.x2 && c.y2 > b.y1 && c.y1 < b.y2) { faute(`« ${b.t} » sur « ${c.t} »`); break; } }
      for (const s of rc) { const touche = s.x2 > b.x1 && s.x1 < b.x2 && s.y2 > b.y1 && s.y1 < b.y2, dedans = b.x1 >= s.x1 && b.x2 <= s.x2 && b.y1 >= s.y1 && b.y2 <= s.y2; if (touche && !dedans) { faute(`« ${b.t} » (${b.c}) sur le bord d'un cadre`); break; } }
    });
    {   // relire le dessin comme un lecteur : suivre les traits, et retrouver ce que chaque transition relie
      const barres = q("[data-gt]").map((l) => ({ k: +l.dataset.gt, x: (+l.getAttribute("x1") + +l.getAttribute("x2")) / 2, y: +l.getAttribute("y1") }));
      const S1 = []; q("line.gf-l").forEach((l) => { const a = (k) => +l.getAttribute(k); S1.push([a("x1"), a("y1"), a("x2"), a("y2")]); });
      q("path.gf-l").forEach((p) => { const m = p.getAttribute("d").match(/M([-\d.]+) ([-\d.]+)H([-\d.]+)V([-\d.]+)H([-\d.]+)V([-\d.]+)/).slice(1).map(Number); S1.push([m[0], m[1], m[2], m[1]], [m[2], m[1], m[2], m[3]], [m[2], m[3], m[4], m[3]], [m[4], m[3], m[4], m[5]]); });
      let S2 = S1.map((s) => ({ x1: Math.min(s[0], s[2]), x2: Math.max(s[0], s[2]), y1: Math.min(s[1], s[3]), y2: Math.max(s[1], s[3]) }));
      const presque = (a, b) => Math.abs(a - b) < 0.6;
      for (const b of barres) { const N2 = []; for (const s of S2) { if (presque(s.x1, s.x2) && presque(s.x1, b.x) && s.y1 < b.y + 0.3 && s.y2 > b.y - 0.3) { if (s.y1 < b.y - 0.3) N2.push({ x1: s.x1, x2: s.x2, y1: s.y1, y2: b.y - 0.5 }); if (s.y2 > b.y + 0.3) N2.push({ x1: s.x1, x2: s.x2, y1: b.y + 0.5, y2: s.y2 }); } else N2.push(s); } S2 = N2; }
      const et = P.grafcet.etapes, st = q("[data-ge]").map((g) => { const r = g.querySelector("rect"), a = (k) => +r.getAttribute(k); return { i: +g.dataset.ge, x: a("x") + 17, y1: a("y"), y2: a("y") + 34 }; });
      const pere = S2.map((_, i) => i), tr = (i) => { while (pere[i] !== i) i = pere[i]; return i; }, joint = (i, j) => { pere[tr(i)] = tr(j); };
      const dans = (x, y, s) => x > s.x1 - 0.6 && x < s.x2 + 0.6 && y > s.y1 - 0.3 && y < s.y2 + 0.3;
      const bouts = (s) => [[s.x1, s.y1], [s.x2, s.y2]];
      // les doubles traits : deux horizontales à 4 l'une de l'autre, de même étendue
      const dbl = []; S2.forEach((a, i) => S2.forEach((b, j) => { if (presque(a.y1, a.y2) && presque(b.y1, b.y2) && presque(b.y1 - a.y1, 4) && presque(a.x1, b.x1) && presque(a.x2, b.x2) && a.x2 - a.x1 > 20) dbl.push([i, j]); }));
      const horsD = new Set(dbl.flat()); let croix = 0;
      for (let i = 0; i < S2.length; i++) for (let j = i + 1; j < S2.length; j++) { if (horsD.has(i) || horsD.has(j)) continue; const a = S2[i], b = S2[j]; if (bouts(a).some(([x, y]) => dans(x, y, b)) || bouts(b).some(([x, y]) => dans(x, y, a))) joint(i, j); else if (a.x2 > b.x1 && a.x1 < b.x2 && a.y2 > b.y1 && a.y1 < b.y2) croix++; }
      R.croix = (R.croix || 0) + croix; if (croix && sorte === 'bien') faute('croisement de deux traits');
      const touche = (n, k) => S2.some((s, i) => !horsD.has(i) && tr(i) === n && (dans(s.x1, s.y1, S2[k]) || dans(s.x2, s.y2, S2[k]))), voisins = (k) => [...new Set(S2.map((s, i) => i).filter((i) => !horsD.has(i) && (dans(S2[i].x1, S2[i].y1, S2[k]) || dans(S2[i].x2, S2[i].y2, S2[k]))).map(tr))];
      const filet = (x, y) => { const i = S2.findIndex((s) => presque(s.x1, s.x2) && dans(x, y, s)); return i < 0 ? -1 : tr(i); };
      const textes = q("text").map((t) => ({ t: t.textContent, x: +t.getAttribute("x"), y: +t.getAttribute("y"), c: t.getAttribute("class") }));
      const hautE = (n) => st.filter((e) => filet(e.x, e.y1 - 0.2) === n || S2.some((s, i) => tr(i) === n && presque(s.x1, e.x) && presque(s.x2, e.x) && presque(s.y2, e.y1))).map((e) => e.i);
      const basE = (n) => st.filter((e) => S2.some((s, i) => tr(i) === n && presque(s.x1, e.x) && presque(s.x2, e.x) && presque(s.y1, e.y2))).map((e) => e.i);
      const nb = (L) => [...new Set(L)].sort((a, b) => a - b).join(","), prem = new Map(); et.forEach((e, i) => { if (!prem.has(e.n)) prem.set(e.n, i); });
      for (const b of barres) {
        const t = P.grafcet.transitions[b.k], bas = filet(b.x, b.y + 1), haut = filet(b.x, b.y - 1);
        let V = [], D = [];
        const dB = dbl.filter(([i]) => touche(bas, i)); V = hautE(bas); for (const [, j] of dB) for (const m of voisins(j)) V = V.concat(hautE(m));
        const rv = textes.find((x) => /^vers X/.test(x.t) && presque(x.x, b.x) && x.y > b.y && x.y < b.y + 46); if (rv) V = V.concat(rv.t.match(/X\d+/g).map((w) => prem.get(+w.slice(1))).filter((x) => x !== undefined));
        const dH = dbl.filter(([, j]) => touche(haut, j)); D = basE(haut); for (const [i] of dH) for (const m of voisins(i)) D = D.concat(basE(m));
        const av = textes.find((x) => /^avec X/.test(x.t) && presque(x.x, b.x + 19) && x.y < b.y && x.y > b.y - 40); if (av) D = D.concat(av.t.match(/X\d+/g).map((w) => prem.get(+w.slice(1))));
        const vuD = nb(t.de.filter((n) => prem.has(n)).map((n) => prem.get(n))), vuV = nb(t.vers.filter((n) => prem.has(n)).map((n) => prem.get(n)));
        if (nb(D) !== vuD) faute(`la transition part de ${nb(D)} au lieu de ${vuD}`);
        if (nb(V) !== vuV) faute(`la transition arrive à ${nb(V)} au lieu de ${vuV}`);
      }
      // « de (k) » : exactement les renvois qui visent l'étape
      for (const e of st) { const d = textes.find((x) => /^de \(/.test(x.t) && presque(x.x, e.x + 9) && x.y < e.y1 && x.y > e.y1 - 26), lu = d ? nb(d.t.match(/\d+/g).map((k) => +k - 1)) : "", att = nb(barres.filter((b) => { const rv = textes.find((x) => /^vers X/.test(x.t) && presque(x.x, b.x) && x.y > b.y && x.y < b.y + 46); return rv && rv.t.match(/X\d+/g).some((w) => prem.get(+w.slice(1)) === e.i); }).map((b) => b.k)); if (lu !== att) faute(`« de (…) » : ${lu} au lieu de ${att}`); }
    }
    const v = z.querySelector("svg").viewBox.baseVal; const gg = z.querySelector("svg > g").getBBox(); const tf = z.querySelector("svg > g").transform.baseVal.getItem(0).matrix;
    if (gg.x + tf.e < 0 || gg.y + tf.f < 0 || gg.x + tf.e + gg.width > v.width || gg.y + tf.f + gg.height > v.height) faute("le dessin sort du cadre");
  }
  return R;
},

  /* une machine en grand, dans un état forcé */
  machine: ([k, etat]) => {
  const MA = window.SchemasMachine, s = document.querySelector('#ma-svg');
  window.__gel = true; const E = window.__E; if (!E) return 'pas de E';
  const E2 = Object.assign({}, E, { pieces: {} }); for (const id in E.pieces) E2.pieces[id] = Object.assign({}, E.pieces[id]);
  const pid = window.__pid; E2.pieces[pid] = Object.assign({}, E.pieces[pid], etat); MA.maj(E2);
  const v = s.viewBox.baseVal, R = [];
  const T = [...s.querySelectorAll('text')].filter((t) => t.textContent.trim() && getComputedStyle(t).display !== 'none' && !t.closest('[style*="display: none"], [style*="display:none"]')).map((t) => { const b = t.getBBox(), m = t.getCTM(), z = s.getCTM().inverse().multiply(m); return { t: t.textContent, x1: b.x + z.e + 0.6, x2: b.x + b.width + z.e - 0.6, y1: b.y + z.f + b.height * 0.24, y2: b.y + z.f + b.height * 0.8 }; });
  T.forEach((a, i) => { if (a.x1 < v.x - 0.5 || a.x2 > v.x + v.width + 0.5 || a.y1 < v.y - 0.5 || a.y2 > v.y + v.height + 0.5) R.push(`« ${a.t} » sort du dessin`); for (const b of T.slice(i + 1)) if (a.x2 > b.x1 && a.x1 < b.x2 && a.y2 > b.y1 && a.y1 < b.y2) R.push(`« ${a.t} » sur « ${b.t} »`); });
  return R;
}
};
