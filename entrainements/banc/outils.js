/* =====================================================================
   SI Papara — banc d'essai : les outils communs (22 décembre 2026)
   Nombres à la française, tirages rejouables, courbes. Chargé avant les bancs (treuil.js…) et le moteur.
     SIP.BE.nb(0.10712)      → « 0,107 » (3 chiffres significatifs, zéros gardés)
     SIP.BE.alea(graine)     → tirages rejouables : R.tire([..]), R.entre(a, b), R.melange([..])
     SIP.BE.graphe({...})    → une courbe SVG ; SIP.BE.curseur(zone, …) → la lecture au doigt ou à la souris
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  "use strict";
  const BE = (SIP.BE = SIP.BE || {});
  SIP.BANCS = SIP.BANCS || {};

  BE.g = 9.81;
  BE.esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // une fraction écrite en entier : numérateur au-dessus du trait (jamais de signe ÷)
  BE.fr = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  BE.f = (s) => `<span class="f">${s}</span>`;

  /* ---------- nombres ---------- */
  const milliers = (e) => e.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
  BE.dec = (x, d) => { const s = Math.abs(x).toFixed(d), [e, f] = s.split("."); return (x < 0 && Number(s) !== 0 ? "−" : "") + milliers(e) + (f ? "," + f : ""); };
  BE.nb = (x, s = 3) => {
    if (!isFinite(x)) return "—"; if (x === 0) return "0";
    const y = Number(x.toPrecision(s)), d = Math.max(0, s - 1 - Math.floor(Math.log10(Math.abs(y)) + 1e-9));
    return BE.dec(y, d);
  };
  // la réponse tapée par l'élève : virgule ou point, espaces, signe moins typographique
  BE.lire = (t) => { if (window.SIP_NOMBRE) return SIP_NOMBRE.lire(t); const s = String(t == null ? "" : t).replace(/\s/g, "").replace(/−/g, "-").replace(",", "."); return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : NaN; };
  BE.moy = (L) => L.reduce((a, b) => a + b, 0) / (L.length || 1);
  // la dispersion d'une série d'essais : l'écart le plus grand à la moyenne, en %
  BE.disp = (L) => { const m = BE.moy(L); return L.length ? Math.max(...L.map((x) => Math.abs(x - m))) / Math.abs(m) * 100 : 0; };

  /* ---------- tirages rejouables (la même graine redonne le même sujet) ---------- */
  BE.graine = () => Math.floor(Math.random() * 4294967295) >>> 0;
  BE.alea = (graine) => {
    let a = graine >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { r, tire: (L) => L[Math.floor(r() * L.length)], entre: (x, y) => x + (y - x) * r(),
      melange: (L) => { const b = L.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; } };
  };

  /* ---------- une courbe ----------
     o = { L, H, alt, x: { min, max, pas, nom, d }, y: { … }, series: [{ nom, c: "mes" | "sim" | "sim0", type: "ligne" | "points", pts: [[x, y]…] }], refs: [{ y | x, t, droite, sous }] }
     legende: false quand deux courbes côte à côte partagent la même (BE.legende sous la paire).
     Les couleurs ne disent jamais seules de quoi il s'agit : le nom est écrit en légende, sous la courbe. */
  const taille = (o) => { if (!o.L) { const p = window.innerWidth < 640; o.L = p ? 372 : 560; o.H = p ? 262 : o.H0 || 310; } const g = { g: 50, d: 16, h: 16, b: 48 }; return { L: o.L, H: o.H, g, W: o.L - g.g - g.d, h: o.H - g.h - g.b }; };
  BE.graphe = (o) => {
    const { L, H, g, W, h } = taille(o), n1 = (v) => Math.round(v * 10) / 10;
    const X = (x) => n1(g.g + ((x - o.x.min) / (o.x.max - o.x.min)) * W), Y = (y) => n1(g.h + h - ((y - o.y.min) / (o.y.max - o.y.min)) * h);
    let s = "";
    const pas = (a) => { const T = []; for (let v = a.min; v <= a.max + 1e-9; v += a.pas) T.push(Math.round(v * 1e6) / 1e6); return T; };
    pas(o.y).forEach((v) => { s += `<path d="M${g.g} ${Y(v)}H${g.g + W}" class="${v === o.y.min ? "bg-axe" : "bg-gr"}"/><text x="${g.g - 9}" y="${n1(Y(v) + 4.5)}" class="bg-t" text-anchor="end">${BE.dec(v, o.y.d || 0)}</text>`; });
    pas(o.x).forEach((v) => { s += `${o.x.grille && v > o.x.min ? `<path d="M${X(v)} ${g.h}V${g.h + h}" class="bg-gr"/>` : ""}<path d="M${X(v)} ${g.h + h}v5" class="bg-axe"/><text x="${X(v)}" y="${g.h + h + 20}" class="bg-t" text-anchor="middle">${BE.dec(v, o.x.d || 0)}</text>`; });
    s += `<text x="${g.g + W / 2}" y="${H - 6}" class="bg-n" text-anchor="middle">${o.x.nom}</text><text transform="translate(13 ${g.h + h / 2}) rotate(-90)" class="bg-n" text-anchor="middle">${o.y.nom}</text>`;
    let noms = "";                                   // les noms des repères passent par-dessus les courbes, avec un liseré
    (o.refs || []).forEach((r) => {
      if (r.y != null) { s += `<path d="M${g.g} ${Y(r.y)}H${g.g + W}" class="bg-ref"/>`; noms += `<text x="${r.droite ? g.g + W - 5 : g.g + 5}" y="${n1(Y(r.y) + (r.sous ? 17 : -7))}" class="bg-tr"${r.droite ? ' text-anchor="end"' : ""}>${r.t}</text>`; }
      else s += `<path d="M${X(r.x)} ${g.h}V${g.h + h}" class="bg-ref"/><text x="${n1(X(r.x) + (r.gauche ? -7 : 7))}" y="${g.h + 12}" class="bg-tr"${r.gauche ? ' text-anchor="end"' : ""}>${r.t}</text>`;
    });
    (o.series || []).forEach((S) => {
      if (S.type === "points") s += S.pts.map((p) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="6" class="bg-p ${S.c}"/>`).join("");
      else s += `<path d="${S.pts.map((p, i) => (i ? "L" : "M") + X(p[0]) + " " + Y(p[1])).join("")}" class="bg-l ${S.c}"/>`;
    });
    s += noms;
    const leg = o.legende === false ? [] : (o.series || []).filter((S) => S.nom);
    return `<div class="bg"${o.id ? ` id="${o.id}"` : ""}><svg viewBox="0 0 ${L} ${H}" role="img" aria-label="${BE.esc(o.alt || "")}">${s}<g class="bg-cur" hidden><path class="bg-cx" d=""/><circle class="bg-cp" r="6"/></g><rect class="bg-zone" x="${g.g}" y="${g.h}" width="${W}" height="${h}" fill="transparent"/></svg>
      <div class="bg-bulle" hidden></div>${leg.length > 1 || (leg.length === 1 && o.legende) ? BE.legende(leg) : ""}</div>`;
  };
  BE.legende = (series) => `<p class="bg-leg">${series.map((S) => `<span><i class="${S.type === "points" ? "pt" : "li"} ${S.c}"></i>${S.nom}</span>`).join("")}</p>`;
  /* lire une courbe : on suit la souris, le doigt ou les flèches du clavier.
     lire(x) → { x, y, html } : le point montré et le texte de la bulle (null : rien à montrer) */
  BE.curseur = (zone, o, lire) => {
    const { L, H, g, W, h } = taille(o);
    const svg = zone.querySelector("svg"), cible = zone.querySelector(".bg-zone"), cur = zone.querySelector(".bg-cur"), bulle = zone.querySelector(".bg-bulle"); if (!svg || !cible) return;
    let x = null;
    const montrer = (v) => {
      x = Math.max(o.x.min, Math.min(o.x.max, v)); const p = lire(x); if (!p) return cacher();
      const px = g.g + ((p.x - o.x.min) / (o.x.max - o.x.min)) * W, py = g.h + h - ((p.y - o.y.min) / (o.y.max - o.y.min)) * h;
      cur.removeAttribute("hidden"); cur.querySelector(".bg-cx").setAttribute("d", `M${px} ${g.h}V${g.h + h}M${g.g} ${py}H${px}`); const c = cur.querySelector(".bg-cp"); c.setAttribute("cx", px); c.setAttribute("cy", py);
      bulle.hidden = false; bulle.innerHTML = p.html; bulle.style.left = Math.max(14, Math.min(86, (px / L) * 100)) + "%"; bulle.style.top = (py / H) * svg.getBoundingClientRect().height + "px"; bulle.classList.toggle("bas", py < H * 0.32);
    };
    const cacher = () => { cur.setAttribute("hidden", ""); bulle.hidden = true; };
    const suivre = (e) => { const r = svg.getBoundingClientRect(); montrer(o.x.min + (((e.clientX - r.left) / r.width) * L - g.g) / W * (o.x.max - o.x.min)); };
    cible.setAttribute("tabindex", "0"); cible.setAttribute("aria-label", "Lire la courbe : flèches gauche et droite");
    cible.addEventListener("pointermove", suivre); cible.addEventListener("pointerdown", (e) => { suivre(e); });
    cible.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") cacher(); });
    cible.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); montrer((x == null ? (o.x.min + o.x.max) / 2 : x) + d * (o.x.max - o.x.min) / (e.shiftKey ? 20 : 200)); });
    cible.addEventListener("focus", () => { if (x == null && cible.matches(":focus-visible")) montrer((o.x.min + o.x.max) / 2); });
    return { montrer, cacher };
  };
})(window.SIP);
