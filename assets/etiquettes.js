/* =====================================================================
   SI Papara — des étiquettes que les traits ne coupent pas (24 décembre 2026)
   Les figures du bac se dessinent avec des valeurs tirées au hasard : une lettre bien placée pour α = 40° peut tomber sur la flèche
   pour α = 12°. SIP_ETIQ.figure(svg) reçoit la figure finie (une chaîne) et la rend avec ses étiquettes dégagées :
     - une étiquette coupée se décale vers la place libre la plus proche (14 pixels au plus) ;
     - si le trait est fin et passe dessous (cote, axe, pointillé), elle reste où elle est et l'interrompt, comme sur un dessin technique ;
     - un mot centré dans une case un peu trop étroite rapetisse.
   Ne bougent jamais : les graduations, les signes seuls (+, −, …), les numéros dans leur rond, les textes tournés ou vides.
   La figure est mesurée pour de vrai dans une case invisible de la page (polices et courbes exactes). Sans navigateur, ou au moindre
   souci, la figure revient telle quelle. Appelé par genGroup (entrainements/bac-si.html, et donc l'évaluation sur papier).
   Contrôle : python3 outils/essais/etiquettes.py
   ===================================================================== */
(function () {
  "use strict";
  if (window.SIP_ETIQ) return;
  const DMAX = 14, DIR = 16, SIGNE = /^[+\-−–×·.…÷=≈,;:]*$/, GRAD = /^\s*[-−]?\d+(?:[,.]\d+)?\s*$/, OPAQUE = 0.8, FORMES = /^(line|rect|circle|ellipse|polyline|polygon|path)$/;
  const PLACES = []; for (const r of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, DMAX]) for (let k = 0; k < DIR; k++) PLACES.push([r * Math.cos(2 * Math.PI * k / DIR), r * Math.sin(2 * Math.PI * k / DIR), r]);
  const nb = (x) => parseFloat(x) || 0;
  let labo = null, garde = new Map();

  // les points d'un tracé, tous les 1,5 px, dans le repère de la figure
  function tracer(e, M, zone) {
    const P = [], t = e.tagName, at = (k) => nb(e.getAttribute(k)), va = (x, y) => { const X = M.a * x + M.c * y + M.e, Y = M.b * x + M.d * y + M.f; if (X > zone[0] && X < zone[2] && Y > zone[1] && Y < zone[3]) P.push([X, Y]); };
    const seg = (a, b, c, d) => { const n = Math.min(900, Math.max(1, Math.ceil(Math.hypot(c - a, d - b) * Math.hypot(M.a, M.b) / 1.5))); for (let i = 0; i <= n; i++) va(a + (c - a) * i / n, b + (d - b) * i / n); };
    if (t === "line") seg(at("x1"), at("y1"), at("x2"), at("y2"));
    else if (t === "rect") { const x = at("x"), y = at("y"), w = at("width"), h = at("height"); seg(x, y, x + w, y); seg(x + w, y, x + w, y + h); seg(x + w, y + h, x, y + h); seg(x, y + h, x, y); }
    else if (t === "circle" || t === "ellipse") { const rx = t === "circle" ? at("r") : at("rx"), ry = t === "circle" ? at("r") : at("ry"), n = Math.ceil(Math.max(12, 4.2 * Math.max(rx, ry))); for (let i = 0; i < n; i++) va(at("cx") + rx * Math.cos(2 * Math.PI * i / n), at("cy") + ry * Math.sin(2 * Math.PI * i / n)); }
    else if (t === "polyline" || t === "polygon") { const v = (e.getAttribute("points") || "").match(/-?\d*\.?\d+(?:e-?\d+)?/g) || []; for (let i = 0; i + 3 < v.length; i += 2) seg(+v[i], +v[i + 1], +v[i + 2], +v[i + 3]); if (t === "polygon" && v.length > 5) seg(+v[v.length - 2], +v[v.length - 1], +v[0], +v[1]); }
    else if (t === "path") { const L = e.getTotalLength(), n = Math.min(700, Math.ceil(L * Math.hypot(M.a, M.b) / 1.5)); for (let i = 0; i <= n; i++) { const p = e.getPointAtLength(L * i / n); va(p.x, p.y); } }
    return P;
  }
  // la zone d'encre d'un texte : du haut des lettres à la ligne de base, et dessous s'il y a un jambage ou un indice
  const encre = (b) => [b.x0 + 0.6, b.y0 + 0.25 * b.h, b.x1 - 0.6, b.y0 + (b.bas ? 0.95 : 0.8) * b.h];

  const I = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  // la boîte d'une forme dans le repère de la figure ; sans rotation ni courbe, elle se lit sur les attributs
  function boite(e, M) {
    const t = e.tagName, at = (k) => nb(e.getAttribute(k)); let x, y, w, h;
    if (t === "line") { x = Math.min(at("x1"), at("x2")); y = Math.min(at("y1"), at("y2")); w = Math.abs(at("x1") - at("x2")); h = Math.abs(at("y1") - at("y2")); }
    else if (t === "rect") { x = at("x"); y = at("y"); w = at("width"); h = at("height"); }
    else if (t === "circle") { const r = at("r"); x = at("cx") - r; y = at("cy") - r; w = h = 2 * r; }
    else { const b = e.getBBox(); x = b.x; y = b.y; w = b.width; h = b.height; }
    if (M === I) return [x, y, x + w, y + h, w, h];
    const C = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map((p) => [M.a * p[0] + M.c * p[1] + M.e, M.b * p[0] + M.d * p[1] + M.f]), X = C.map((c) => c[0]), Y = C.map((c) => c[1]);
    return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y), w, h];
  }

  function degager(svg) {
    const R = svg.getScreenCTM(); if (!R) return 0; const Ri = R.inverse(), vb = svg.viewBox.baseVal, W = vb.x + vb.width, H = vb.y + vb.height;
    const droit = !svg.querySelector("[transform]") && Math.abs(R.a - 1) < 1e-6 && Math.abs(R.d - 1) < 1e-6 && !vb.x && !vb.y, mat = droit ? () => I : (e) => Ri.multiply(e.getScreenCTM());
    const T = [], Q = []; let grad = 0, rang = 0; const caches = svg.querySelector("defs,marker,clipPath,mask,pattern,symbol") ? new Set(svg.querySelectorAll("defs *,marker *,clipPath *,mask *,pattern *,symbol *")) : null;
    for (const e of svg.getElementsByTagName("*")) { rang++; if (caches && caches.has(e)) continue; const n = e.tagName;
      if (n === "text") { const s = e.textContent.replace(/[\s\u200b]+/g, " ").trim(); if (!s) continue; if (GRAD.test(s)) grad++; const bb = e.getBBox(), M = mat(e), rot = Math.abs(M.b) > 1e-3 || M.a <= 0, X = [bb.x, bb.x + bb.width].map((x) => M.a * x + M.c * bb.y + M.e);
        T.push({ e, s, M, fixe: rot || SIGNE.test(s) || /v-numt/.test(e.getAttribute("class") || "") || !!e.closest(".fn-b"), nombre: GRAD.test(s), liseré: /paint-order:\s*stroke/.test(e.getAttribute("style") || ""), x0: Math.min(...X), x1: Math.max(...X), y0: M.d * bb.y + M.f, h: bb.height * M.d, bas: /[gjpqyQφβρμηψ,;()‖|]/.test(s) || !!e.firstElementChild, rang }); }
      else if (FORMES.test(n)) Q.push({ e, rang, cl: e.getAttribute("class") || "" }); }
    const mobiles = T.filter((t) => !t.fixe && !(t.nombre && grad >= 4)); if (!mobiles.length) return 0;
    // les styles se répètent : un par classe
    const styles = new Map(), style = (e) => { const g = e.parentNode === svg ? "" : (e.parentNode.getAttribute("class") || "") + (e.parentNode.getAttribute("style") || "") + e.parentNode.getAttribute("stroke") + e.parentNode.getAttribute("fill") + e.parentNode.getAttribute("opacity"), k = [e.tagName, e.getAttribute("class"), e.getAttribute("style"), e.getAttribute("stroke"), e.getAttribute("fill"), e.getAttribute("stroke-width"), e.getAttribute("opacity"), e.getAttribute("fill-opacity"), e.getAttribute("marker-end"), e.getAttribute("marker-start"), g].join("|"); let v = styles.get(k); if (!v) { const c = getComputedStyle(e), op = c.opacity === "" ? 1 : nb(c.opacity), u = (x) => (x === "" ? 1 : nb(x)); v = { non: c.display === "none" || op < 0.2, ep: c.stroke === "none" ? 0 : nb(c.strokeWidth) * u(c.strokeOpacity), plein: c.fill !== "none" && !/url|, 0\)$/.test(c.fill) && u(c.fillOpacity) * op > OPAQUE, bout: !!c.markerEnd && c.markerEnd !== "none", debut: !!c.markerStart && c.markerStart !== "none" }; styles.set(k, v); } return v; };
    for (const q of Q) { q.M = mat(q.e); q.b = boite(q.e, q.M); }
    const pres = (q, L, m) => L.some((t) => t.x1 > q.b[0] - m && t.x0 < q.b[2] + m && t.y0 + t.h > q.b[1] - m && t.y0 < q.b[3] + m);
    // les fonds pleins cachent ce qui est dessiné avant eux
    let F = null; const fonds = () => F || (F = Q.filter((q) => q.e.tagName !== "line" && q.b[4] > 0 && q.b[5] > 0 && !style(q.e).non && style(q.e).plein).map((q) => ({ ...q, Mi: q.M === I ? I : q.M.inverse(), petit: q.b[4] < 16 && q.b[5] < 16 })));
    const dans = (f, x, y) => { if (x < f.b[0] || x > f.b[2] || y < f.b[1] || y > f.b[3]) return false; if (f.e.tagName === "rect" && f.Mi === I) return true; const p = svg.createSVGPoint(); p.x = f.Mi.a * x + f.Mi.c * y + f.Mi.e; p.y = f.Mi.b * x + f.Mi.d * y + f.Mi.f; try { return f.e.isPointInFill(p); } catch (z) { return true; } };
    const cache = (x, y, a, b) => fonds().some((f) => f.rang > a && f.rang < b && dans(f, x, y));
    const traits = (L, m) => { const zone = [Math.min(...L.map((t) => t.x0)) - m, Math.min(...L.map((t) => t.y0)) - m, Math.max(...L.map((t) => t.x1)) + m, Math.max(...L.map((t) => t.y0 + t.h)) + m], S = [];
      for (const q of Q) { if (/v-grid/.test(q.cl) || !pres(q, L, m)) continue; const c = style(q.e); if (c.non) continue; const P = c.ep > 0.4 ? tracer(q.e, q.M, zone) : [];
        if (c.plein && c.ep <= 0.4 && q.b[4] < 16 && q.b[5] < 16) { const x = (q.b[0] + q.b[2]) / 2, y = (q.b[1] + q.b[3]) / 2, r = q.b[4] / 2; P.push([x, y]); for (let a = 0; a < 8; a++) P.push([x + r * Math.cos(a * Math.PI / 4), y + r * Math.sin(a * Math.PI / 4)]); }
        if (P.length && q.e.tagName !== "rect") { if (c.bout) P.push(...pointe(P, true)); if (c.debut) P.push(...pointe(P, false)); }
        if (P.length) S.push({ P, ep: c.ep, rang: q.rang, fin: c.ep <= 1.4 && !/v-(wheel|body|block|box)/.test(q.cl) }); }
      return S; };
    // ce qui se trouve autour d'une étiquette : pour chaque trait, ses points que l'œil voit
    const autour = (t, S, m) => { const z = encre(t), a = z[0] - m, b = z[1] - m, c = z[2] + m, d = z[3] + m, L = []; for (const s of S) { const P = s.P.filter((p) => p[0] > a && p[0] < c && p[1] > b && p[1] < d && !(s.rang < t.rang && cache(p[0], p[1], s.rang, t.rang))); if (P.length) L.push({ P, r: s.ep > 5 ? s.ep / 2 : 1, fin: s.fin, dessous: s.rang < t.rang }); } return L; };
    const compter = (t, L, dx, dy) => { const z = encre(t); let gros = 0, fins = 0, dessus = false; for (const s of L) { let n = 0; for (const p of s.P) if (p[0] > z[0] + dx - s.r && p[0] < z[2] + dx + s.r && p[1] > z[1] + dy - s.r && p[1] < z[3] + dy + s.r) n++; if (n < 2) continue; if (s.fin) fins += n; else gros += n; if (!s.dessous) dessus = true; } return { gros, fins, dessus }; };
    const textes = (t, dx, dy) => { const z = encre(t); return T.some((u) => { if (u === t) return false; const y = encre(u); return z[0] + dx < y[2] + 2.5 && y[0] < z[2] + dx + 2.5 && z[1] + dy < y[3] + 1.5 && y[1] < z[3] + dy + 1.5; }); };
    // d'abord, seulement les étiquettes coupées ; le plus souvent, il n'y en a pas
    const S0 = traits(mobiles, 0), coupee = (t, S, m) => { t.L = autour(t, S, m); t.c = compter(t, t.L, 0, 0); t.sur = textes(t, 0, 0); return t.sur || t.c.gros || (t.c.fins && (!t.liseré || t.c.dessus)); };
    const aFaire = mobiles.filter((t) => coupee(t, S0, 7)); if (!aFaire.length) return 0;
    const S = traits(aFaire, DMAX + 8); let n = 0;
    // un mot centré dans une case un peu trop étroite : il rapetisse, il ne sort pas de sa case
    const serre = (t) => { const w = t.x1 - t.x0, x = (t.x0 + t.x1) / 2, y = t.y0 + 0.52 * t.h; if (t.e.getAttribute("text-anchor") !== "middle") return false;
      const q = Q.filter((r) => r.e.tagName === "rect" && !style(r.e).non && x > r.b[0] && x < r.b[2] && y > r.b[1] && y < r.b[3] && r.b[3] - r.b[1] > 0.7 * t.h).sort((u, v) => u.b[4] - v.b[4])[0], l = q ? q.b[2] - q.b[0] : 0; if (!q || Math.abs((q.b[0] + q.b[2]) / 2 - x) > 3 || w < l - 3 || (l - 6) / w < 0.72) return false;
      t.e.setAttribute("style", `${(t.e.getAttribute("style") || "").replace(/;?\s*$/, ";").replace(/^;$/, "")}font-size:${(nb(getComputedStyle(t.e).fontSize) * (l - 6) / w).toFixed(2)}px`); t.x0 = x - (l - 6) / 2; t.x1 = x + (l - 6) / 2; return true; };
    for (const t of aFaire) { if (!coupee(t, S, DMAX + 8)) continue; if (serre(t)) { n++; if (!coupee(t, S, DMAX + 8)) continue; } const z0 = encre(t), L = t.L, c0 = t.c;
      // le liseré : possible si tout passe dessous ; il coûte peu sur un trait fin
      let mieux = { cout: t.sur || c0.dessus ? 1e6 : c0.gros ? 13 + c0.gros : 4.5 + 0.12 * c0.fins, liseré: true };
      for (const [dx, dy, r] of PLACES) { if (r >= mieux.cout) break; if (z0[0] + dx < vb.x + 2 || z0[2] + dx > W - 2 || z0[1] + dy < vb.y + 1 || z0[3] + dy > H - 1 || textes(t, dx, dy)) continue; const c = compter(t, L, dx, dy); if (c.gros || (c.fins && (c.dessus || !t.liseré))) continue; const cout = r + (c.fins ? 2 : 0); if (cout < mieux.cout) mieux = { cout, dx, dy }; }
      if (mieux.cout >= 1e6) { if (t.sur) continue; t.e.parentNode.appendChild(t.e); t.rang = 1e6; }   // coupée par un trait dessiné après elle, et nulle part où aller : elle passe devant, avec son liseré
      if (mieux.liseré) { const x = (z0[0] + z0[2]) / 2, y = (z0[1] + z0[3]) / 2, f = fonds().filter((q) => q.rang < t.rang && !q.petit && dans(q, x, y)).pop(), k = f ? f.cl : "", st = (t.e.getAttribute("style") || "").replace(/;?\s*$/, ";").replace(/^;$/, ""); t.e.setAttribute("style", `${st}paint-order:stroke;stroke:var(${/v-(body|block)/.test(k) ? "--paper-2" : /v-boxq/.test(k) ? "--warn-soft" : "--paper"});stroke-width:4px;stroke-linejoin:round`); t.liseré = true; }
      else { const a = t.M, dx = mieux.dx / a.a, dy = mieux.dy / a.d, tr = t.e.getAttribute("transform"); t.e.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})${tr ? " " + tr : ""}`); t.x0 += mieux.dx; t.x1 += mieux.dx; t.y0 += mieux.dy; }
      n++; }
    return n;
  }
  // la pointe d'une flèche, au bout du trait : un petit triangle de points
  function pointe(P, fin) { const a = fin ? P[P.length - 1] : P[0], b = fin ? P[Math.max(0, P.length - 6)] : P[Math.min(P.length - 1, 5)], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, u = [(a[0] - b[0]) / d, (a[1] - b[1]) / d], O = []; for (let k = 0; k <= 8; k += 2) for (const w of [-0.45, 0, 0.45]) O.push([a[0] - u[0] * k - u[1] * k * w, a[1] - u[1] * k + u[0] * k * w]); return O; }

  function figure(txt) {
    if (typeof txt !== "string" || !/^\s*<svg\b/.test(txt) || !/<text\b/.test(txt) || !document.body) return txt;
    if (garde.has(txt)) return garde.get(txt);
    let r = txt;
    try {
      if (!labo || !labo.isConnected) { labo = document.createElement("div"); labo.className = "fl-bac doc-c"; labo.setAttribute("aria-hidden", "true"); labo.style.cssText = "position:absolute;left:0;top:0;width:400px;height:0;overflow:hidden;padding:0;margin:0;border:0;visibility:hidden;pointer-events:none;contain:strict"; document.body.appendChild(labo); }
      labo.innerHTML = txt; const s = labo.querySelector("svg"), st = s.getAttribute("style"); s.style.cssText = "display:block;width:400px;height:auto;max-width:none;max-height:none";
      if (degager(s)) { if (st === null) s.removeAttribute("style"); else s.setAttribute("style", st); r = s.outerHTML; }
    } catch (e) { r = txt; }
    if (labo) labo.textContent = "";
    if (garde.size > 40) garde.clear(); garde.set(txt, r); garde.set(r, r);
    return r;
  }
  window.SIP_ETIQ = { figure };
})();
