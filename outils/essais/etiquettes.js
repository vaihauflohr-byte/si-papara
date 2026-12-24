/* SI Papara — essai : les textes d'une figure coupés par un trait, posés l'un sur l'autre, ou sortis du cadre (24 décembre 2026).
   Se charge dans une page du site (python3 outils/essais/etiquettes.py). TRAVERSE(racine) → [{ i, t, quoi, b }] : le rang de la figure, le texte, ce qui ne va pas, sa place. */
window.TRAVERSE = (racine) => {
  const O = [], nb = (x) => parseFloat(x) || 0, un = (x) => nb(x === "" ? 1 : x);
  const figures = [...racine.querySelectorAll("svg")].filter((s) => { const r = s.getBoundingClientRect(); return r.width > 60 && r.height > 40 && !s.closest(".sc-b, button, .ico, .logo") && !(s.parentElement && s.parentElement.closest("svg")); });
  // la zone utile d'un texte : du haut des minuscules à la ligne de base
  const zone = (b) => ({ x0: b.x0 + 1.2, x1: b.x1 - 1.2, y0: b.y0 + (b.y1 - b.y0) * 0.28, y1: b.y1 - (b.y1 - b.y0) * 0.24 });
  const boite = (t) => { try { const M = t.getScreenCTM(), b = t.getBBox(), P = [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]), X = P.map((p) => p[0]), Y = P.map((p) => p[1]);
    const tourne = Math.abs(Math.atan2(M.b, M.a)) > 0.05, I = tourne ? M.inverse() : null, k = 1.2 / Math.hypot(M.a, M.b);
    return { x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y), tourne, I, loc: { x0: b.x + k, x1: b.x + b.width - k, y0: b.y + b.height * 0.28, y1: b.y + b.height * 0.76 } }; } catch (e) { return null; } };
  // le point (x, y) de l'écran tombe-t-il dans l'encre du texte ? (un texte tourné se regarde dans son propre repère)
  const dansTexte = (b, z) => (b.tourne ? ([x, y]) => { const u = b.I.a * x + b.I.c * y + b.I.e, v = b.I.b * x + b.I.d * y + b.I.f; return u > b.loc.x0 && u < b.loc.x1 && v > b.loc.y0 && v < b.loc.y1; } : ([x, y]) => x > z.x0 && x < z.x1 && y > z.y0 && y < z.y1);
  // un dessin découpé par un rectangle (clip-path) : ce qui dépasse ne se voit pas
  const decoupe = (e) => { const a = e.closest("[clip-path]"), id = a && /#([^)"']+)/.exec(a.getAttribute("clip-path")), c = id && document.getElementById(id[1]), r = c && c.querySelector("rect"); if (!r) return null;
    const M = a.getScreenCTM().inverse(), v = (k) => nb(r.getAttribute(k)); return ([x, y]) => { const p = M.a * x + M.c * y + M.e - v("x"), q = M.b * x + M.d * y + M.f - v("y"); return p >= 0 && p <= v("width") && q >= 0 && q <= v("height"); }; };
  figures.forEach((S, i) => {
    const T = [...S.querySelectorAll("text")].filter((t) => { const s = getComputedStyle(t); return t.textContent.trim() && t.getBoundingClientRect().width > 1 && s.visibility !== "hidden" && un(s.opacity) > 0.25; })
      .map((t) => { const s = getComputedStyle(t); return { t, b: boite(t), txt: t.textContent.trim().replace(/\s+/g, " "), lisere: /stroke/.test(s.paintOrder) && s.stroke !== "none" && nb(s.strokeWidth) >= 2 }; }).filter((q) => q.b);
    const dire = (q, quoi) => O.push({ i, t: q.txt.slice(0, 40), quoi, b: [q.b.x0, q.b.y0, q.b.x1, q.b.y1].map(Math.round) });
    // 1. sorti du cadre
    const C = S.getBoundingClientRect();
    for (const q of T) { const z = zone(q.b), d = Math.max(q.b.x1 - C.right, C.left - q.b.x0, z.y1 - C.bottom, C.top - z.y0); if (d > (q.b.tourne ? 5 : 1)) dire(q, `sort du cadre de ${Math.round(d)} px`); }
    // 2. deux textes l'un sur l'autre
    for (let a = 0; a < T.length; a++) for (let b = a + 1; b < T.length; b++) { if (T[a].b.tourne || T[b].b.tourne) continue; const p = zone(T[a].b), q = zone(T[b].b); if (Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0) > 2 && Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0) > 1.5 && T[a].txt !== T[b].txt) dire(T[a], `sur le texte « ${T[b].txt.slice(0, 30)} »`); }
    // 3. coupé par un trait visible (ni clair, ni caché par un fond dessiné entre les deux)
    const rang = new Map(); [...S.querySelectorAll("*")].forEach((e, k) => rang.set(e, k));
    const hors = "defs, marker, pattern, clipPath, mask, symbol";
    const fonds = [...S.querySelectorAll("rect, path, polygon, circle, ellipse")].filter((e) => { const s = getComputedStyle(e); return s.fill !== "none" && !/rgba?\([^)]*, 0\)|url\(/.test(s.fill) && un(s.fillOpacity) * un(s.opacity) > 0.8 && !e.closest(hors); });
    const vus = new Set();
    for (const e of S.querySelectorAll("line, path, polyline, polygon, rect, circle, ellipse")) {
      const s = getComputedStyle(e), c = (s.stroke.match(/[\d.]+/g) || []).map(Number);
      if (e.closest(hors) || s.visibility === "hidden" || s.display === "none" || s.stroke === "none" || nb(s.strokeWidth) <= 0.4 || un(s.strokeOpacity) * un(s.opacity) <= 0.45 || (c.length >= 3 && 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2] > 205)) continue;
      const M = e.getScreenCTM(); let L = 0; try { L = e.getTotalLength(); } catch (x) { } if (!M || !L) continue;
      let P = []; const pas = Math.max(1.4 / Math.hypot(M.a, M.b), L / 4000), dedans = decoupe(e); for (let d = 0; d <= L; d += pas) { const p = e.getPointAtLength(d); P.push([M.a * p.x + M.c * p.y + M.e, M.b * p.x + M.d * p.y + M.f]); }
      if (dedans) P = P.filter(dedans);
      for (const q of T) { if (vus.has(q) || (q.lisere && rang.get(e) < rang.get(q.t))) continue;   // le liseré coupe les traits dessinés avant le texte
        const D = P.filter(dansTexte(q.b, zone(q.b))); if (D.length < 3) continue;
        if (rang.get(e) < rang.get(q.t) && fonds.some((f) => { if (rang.get(f) <= rang.get(e) || rang.get(f) >= rang.get(q.t)) return false; const r = f.getBoundingClientRect(); return D.every(([x, y]) => x >= r.left - 0.5 && x <= r.right + 0.5 && y >= r.top - 0.5 && y <= r.bottom + 0.5); })) continue;
        vus.add(q); dire(q, `coupé par un trait (${e.tagName}, ${D.length} points)`); }
    }
  });
  return O;
};
