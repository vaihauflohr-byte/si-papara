/* Atelier schémas — les machines du labo en vraie 3D (27 décembre 2026)
   Olivier : « Mes machines en 3D », la barrière, le monte-charge, le silo, la station de pompage, « les mêmes, en vraie 3D ».
   machine.js garde tout ce qu'il faisait (la phrase d'état, l'armoire, les gestes) ; à la place de son dessin, ce fichier montre la
   même machine en 3D : on tourne autour, on s'approche, on touche les mêmes boutons et les mêmes vannes. Rien n'est calculé ici :
   tout vient de l'état de la simulation (E.pieces, E.appareils), comme pour le dessin, qui reste derrière et prend la place si le
   navigateur n'a pas la 3D. Chargé seulement quand on simule une de ces machines (avec ../usine/image3d.js, le moteur d'image).

     SchemasMachine3D.ouvrir(zone, o) → { maj(e, E), fermer(), redim(), oeil(quoi) }, ou null sans 3D
       o = { pc, P : ses paramètres, schema, ref(« @monter »…) : le bouton du schéma, clic(sélecteur dans le dessin), tenir(ref), lacher(ref),
             tropLent() : l'ordinateur ne suit pas, même en baissant tout }
   Un MODÈLE (MODELES[type]) : { boite : la place prise [x0, x1, y0, y1, z0, z1], az, el : l'œil au départ, construire(S) → maj(e, E) }
     S (la scène) : noeud(dessine, options), pose, etirer, voir, allumer, etq (une étiquette), zone (ce qu'on touche), anime(fonction).
   Repère, en mètres : x vers la droite, y vers le haut, z vers celui qui regarde. Les places viennent du dessin de machine.js. */
(function () {
  "use strict";
  const G3 = window.SIP && window.SIP.G3; if (!G3) return;
  const F = G3.Forme, M4 = G3.M4, lin = G3.couleur, PI = Math.PI, Q90 = PI / 2;
  const net = (v) => String(v == null ? "" : v).trim(), c01 = (v) => Math.min(1, Math.max(0, Number(v) || 0)), bord = (a, b) => (a < b ? [a, b] : [b, a]);
  const C = { alu: "#bcc5ce", gris: "#77828d", fonce: "#3a434d", noir: "#20252b", clair: "#d8dee4", blanc: "#f5f7f9", creme: "#e9dfc6", jaune: "#f2b10a", orange: "#e9720f", rouge: "#d3261b", vert: "#1f9d4c", bleu: "#2368c4", eau: "#4aa9ea", verre: "#bcd8ea", carton: "#c0935c", laiton: "#b8893a", acier: "#9aa5b0" };
  const calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =====================================================================
     LA SCÈNE : ce dont chaque machine se sert
     ===================================================================== */
  class Scene {
    constructor(V, o) { this.V = V; this.pc = o.pc; this.P = o.P || {}; this.schema = o.schema || { pieces: [] }; this.o = o; this.E = []; this.Z = []; this.A = []; this.feux = []; this.sale = true; this.t = 0; }
    noeud(dessine, o) { const f = new F(); dessine(f); return this.V.noeud(this.V.geo(f), o); }
    pose(n, x, y, z, ry, rz) { const k = [x, y, z, ry || 0, rz || 0].map((v) => v.toFixed(4)).join(); if (k === n.k) return; n.k = k; M4.pose(x, y, z, ry, rz, 1, n.m); this.sale = true; }
    // une forme de 0 à 1 en hauteur, posée en y et étirée sur h (le niveau d'un liquide)
    etirer(n, y, h) { const k = y.toFixed(4) + "|" + h.toFixed(4); if (k === n.k) return; n.k = k; n.m[13] = y; n.m[5] = Math.max(1e-4, h); n.vis = h > 0.002; this.sale = true; }
    voir(n, v) { if (n.vis !== !!v) { n.vis = !!v; this.sale = true; } }
    teinte(n, h, dose, e) { const k = h + dose + (e || 0); if (k === n.kt) return; n.kt = k; n.t = [...lin(h), dose]; n.e = e || 0; this.sale = true; }
    // une lampe : éteinte, sa couleur sombre ; allumée, sa couleur vive. ref : l'appareil du schéma qui l'allume
    lampe(dessine, couleur, ref) { const n = this.noeud(dessine, { ombre: false }); n.c = couleur; if (ref) this.feux.push({ n, ref }); return n; }
    allumer(n, v) { this.teinte(n, n.c, v ? 1 : 0, v ? 0.92 : 0); }
    anime(f) { this.A.push(f); }
    alim(ref) { const a = ((this.dernier || {}).appareils || {})[ref]; return !!(a && a.alim); }
    appuye(ref) { const a = ((this.dernier || {}).appareils || {})[ref]; return !!(a && (a.appuye || a.maintenu)); }
    // une étiquette : le repère, un mot ; p : le point montré. o.pt : une pastille d'état ; o.n = 2 : seulement en grand ; o.cote : "g", "d", "h"
    etq(ref, mot, p, o) {
      o = o || {}; const e = document.createElement("span"), S = this; e.className = "m3-e" + (o.pt ? " pt" : "") + (o.c ? " " + o.c : ""); if (ref) { const b = document.createElement("b"); b.textContent = ref; e.appendChild(b); } const s = document.createElement("span"); s.textContent = mot || ""; e.appendChild(s); if (!mot) s.hidden = true;
      const t = { e, p, n: o.n || 1, cote: o.cote || "", cache: false, l: 0, h: 0, v: false, a: false, m: mot || "",
        on(v) { v = !!v; if (v !== t.v) { t.v = v; e.classList.toggle("on", v); } }, alerte(v) { v = !!v; if (v !== t.a) { t.a = v; e.classList.toggle("ko", v); } },
        dire(m) { if (m !== t.m) { t.m = m; s.textContent = m; s.hidden = !m; t.l = 0; S.sale = true; } }, voir(v) { if (t.cache !== !v) { t.cache = !v; S.sale = true; } }, classe(c, v) { e.classList.toggle(c, !!v); } };
      this.E.push(t); return t;
    }
    // ce qu'on touche : b, une boîte ; tenir : un bouton du schéma qui reste appuyé ; clic : l'endroit du dessin de machine.js qui sait quoi faire
    zone(b, o) { const z = Object.assign({ b }, o); this.Z.push(z); return z; }
  }
  // approcher une valeur en douceur
  const vers = (v, but, dt, k) => (Math.abs(but - v) < 0.002 ? but : v + (but - v) * (1 - Math.exp(-dt * (k || 8))));

  /* ---------- petits morceaux partagés ---------- */
  // un moteur électrique couché le long de x : l'arbre sort du côté s ; carcasse à ailettes, capot du ventilateur, boîte à bornes
  function moteur(f, x, y, z, r, L, s, couleur) {
    f.cyl(0, x, y, z, r * 0.92, -s * L, couleur, { n: 24, m: 0.28 }); for (let k = 0; k < 7; k++) f.cyl(0, x - s * L * (0.14 + k * 0.115), y, z, r, -s * L * 0.045, couleur, { n: 24, m: 0.28 });
    f.cyl(0, x + s * 0.001, y, z, r * 0.98, -s * L * 0.08, C.fonce, { n: 24, m: 0.3 }); f.cyl(0, x - s * L * 0.97, y, z, r * 0.97, -s * L * 0.2, C.noir, { n: 24, m: 0.2 }); f.cyl(0, x, y, z, r * 0.2, s * r * 0.6, C.alu, { n: 12, m: 0.8 });
    f.boite(...bord(x - s * L * 0.3, x - s * L * 0.66), y + r * 0.8, y + r * 1.38, z - r * 0.42, z + r * 0.42, C.fonce, { c: r * 0.06, m: 0.25 }); for (const q of [0.22, 0.78]) f.boite(...bord(x - s * L * (q - 0.07), x - s * L * (q + 0.07)), y - r * 1.12, y - r * 0.7, z - r * 0.8, z + r * 0.8, couleur, { c: r * 0.05, m: 0.25 });
  }
  // le même, debout : il pose sur y, le ventilateur en haut
  function moteurDebout(f, x, y, z, r, H, couleur) {
    f.cyl(1, x, y, z, r * 0.92, H, couleur, { n: 24, m: 0.28 }); for (let k = 0; k < 7; k++) f.cyl(1, x, y + H * (0.12 + k * 0.115), z, r, H * 0.045, couleur, { n: 24, m: 0.28 });
    f.cyl(1, x, y - 0.001, z, r * 1.12, H * 0.07, C.fonce, { n: 24, m: 0.3 }); f.cyl(1, x, y + H * 0.97, z, r * 0.97, H * 0.2, C.noir, { n: 24, m: 0.2 }); f.boite(x - r * 0.42, x + r * 0.42, y + H * 0.36, y + H * 0.72, z + r * 0.8, z + r * 1.35, C.fonce, { c: r * 0.06, m: 0.25 });
  }
  function rayures(f, x0, x1, y0, y1, z0, z1, n, ax) { for (let k = 0; k < n; k++) { const t = (j) => (ax === 2 ? z0 + ((z1 - z0) * j) / n : ax === 1 ? y0 + ((y1 - y0) * j) / n : x0 + ((x1 - x0) * j) / n), c = k % 2 ? C.noir : C.jaune; if (ax === 2) f.boite(x0, x1, y0, y1, t(k), t(k + 1), c, { c: 0 }); else if (ax === 1) f.boite(x0, x1, t(k), t(k + 1), z0, z1, c, { c: 0 }); else f.boite(t(k), t(k + 1), y0, y1, z0, z1, c, { c: 0 }); } }
  // un bouton rond sur une face tournée vers nous (z), avec sa collerette
  const poussoir = (f, x, y, z, r, couleur) => { f.cyl(2, x, y, z, r * 1.35, r * 0.25, C.alu, { n: 18, m: 0.7 }); f.cyl(2, x, y, z, r, r * 0.8, couleur, { n: 18, m: 0.35 }); };
  // un détecteur : un petit boîtier ; la diode s'allume quand il est actionné
  function detecteur(S, x0, x1, y0, y1, z0, z1, led) {
    S.noeud((f) => f.boite(x0, x1, y0, y1, z0, z1, "#3f4b57", { c: 0.004, m: 0.3 })); return S.lampe((f) => f.boite(led[0] - 0.012, led[0] + 0.012, led[1] - 0.008, led[1] + 0.008, led[2] - 0.004, led[2] + 0.004, "#27402f", { c: 0.002 }), "#35e06a");
  }
  const atelier = (S) => S.noeud((f) => f.boite(-14, 14, -0.1, 0, -14, 14, "#a7b0b9", { c: 0 }), { genre: "sol", ombre: false });

  const MODELES = {};

  /* =====================================================================
     LA BARRIÈRE LEVANTE (DECMA PARK) : la voie, ses deux boucles, l'armoire crème, la lisse, la borne du ticket, les feux, les voitures
     La voie va de z = 0 (de notre côté) à z = -3,4 ; la lisse est en x = 0 ; 1 de voie dans la simulation = 10 m.
     ===================================================================== */
  const PEINTURES = ["#3b7fd0", "#2f9d97", "#e0992b", "#8069cf", "#aeb6bf"];
  function voiture(f, c) {                                                       // l'avant en x = 0, 4 m de long, posée au sol
    f.prisme([[-3.97, 0.34], [-3.99, 0.62], [-3.86, 0.8], [-3.3, 0.87], [-0.98, 0.87], [-0.16, 0.74], [0, 0.56], [0, 0.36], [-0.08, 0.27], [-3.88, 0.27]], 2, -0.86, 0.86, c, { m: 0.6 });
    f.prisme([[-3.28, 0.86], [-2.72, 1.38], [-2.55, 1.43], [-1.62, 1.43], [-1.45, 1.39], [-0.88, 0.86]], 2, -0.72, 0.72, "#22313f", { m: 0.95 }); f.boite(-2.7, -1.48, 1.42, 1.455, -0.71, 0.71, c, { c: 0.016, m: 0.6 });
    for (const s of [-1, 1]) {
      const z = (a, b) => bord(s * a, s * b); f.prisme([[-3.3, 0.86], [-2.74, 1.385], [-2.6, 1.43], [-2.72, 0.86]], 2, ...z(0.715, 0.73), c, { m: 0.6 }); f.prisme([[-0.86, 0.86], [-1.43, 1.395], [-1.53, 1.43], [-0.99, 0.86]], 2, ...z(0.715, 0.73), c, { m: 0.6 }); f.boite(-2.1, -2.03, 0.86, 1.42, ...z(0.715, 0.73), c, { c: 0.002, m: 0.6 });
      f.boite(-3.35, -0.55, 0.265, 0.34, ...z(0.8, 0.872), "#2a3038", { c: 0.004 }); f.boite(-1.24, -1.04, 0.86, 0.97, ...z(0.8, 0.94), c, { c: 0.02, m: 0.6 }); f.boite(-2.36, -2.2, 0.7, 0.725, ...z(0.855, 0.868), C.alu, { c: 0.002, m: 0.8 });
      for (const x of [-3.15, -0.8]) { f.cyl(2, x, 0.34, s * 0.85, 0.385, s * 0.018, "#1a1e23", { n: 26 }); f.cyl(2, x, 0.315, s * 0.68, 0.315, s * 0.205, "#16191d", { n: 26, m: 0.1 }); f.cyl(2, x, 0.315, s * 0.882, 0.2, s * 0.008, "#c9d1d8", { n: 20, m: 0.75 }); f.cyl(2, x, 0.315, s * 0.888, 0.06, s * 0.008, "#7d8790", { n: 12, m: 0.7 }); }
      f.boite(-0.06, 0.004, 0.57, 0.67, ...z(0.48, 0.8), "#f6f9ff", { c: 0.012, m: 0.9 }); f.boite(-3.996, -3.95, 0.63, 0.75, ...z(0.52, 0.83), "#7d1512", { c: 0.01, m: 0.6 });
    }
    f.boite(-0.02, 0.012, 0.4, 0.5, -0.27, 0.27, C.blanc, { c: 0.004 }); f.boite(-4.002, -3.97, 0.42, 0.52, -0.27, 0.27, C.blanc, { c: 0.004 }); f.boite(-0.05, 0.006, 0.52, 0.6, -0.4, 0.4, "#20262c", { c: 0.004 });
  }
  MODELES.barriere = {
    boite: [-7.2, 6.6, 0, 2.6, -4.3, 1.1], cadre: [-5.9, 5.3, 0, 1.75, -3, 0.75], az: -0.3, el: 0.42, marge: [0.005, 0.03],
    construire(S) {
      const p = S.P, D = 0.1;                                                    // D : la hauteur du trottoir
      S.noeud((f) => f.boite(-70, 70, -0.2, -0.03, -70, 70, "#7fa162", { c: 0 }), { genre: "sol", d: 1, ombre: false }); S.noeud((f) => f.boite(-70, 70, -0.1, 0, -3.4, 0, "#565f69", { c: 0 }), { genre: "sol", d: 1, ombre: false });
      S.noeud((f) => { for (const [a, b] of [[0.14, 1.7], [-5.1, -3.54]]) f.boite(-70, 70, -0.05, D - 0.004, a, b, "#b3b9bf", { c: 0 }); }, { genre: "sol", d: 1, ombre: false });
      S.noeud((f) => { for (let x = -24; x < 26; x++) for (const [a, b] of [[0, 0.14], [-3.54, -3.4]]) f.boite(x + 0.006, x + 0.994, -0.05, D, a, b, "#cfd4d9", { c: 0.012 }); });
      S.noeud((f) => {                                                           // la peinture : deux flèches, la ligne d'arrêt
        const B = "#eef1f3", h = 0.004; for (const x of [-10.4, 10.6]) { f.boite(x - 1.5, x, 0, h, -1.88, -1.52, B, { c: 0 }); f.prisme([[x, -2.25], [x + 0.9, -1.7], [x, -1.15]], 1, 0, h, B); } f.boite(-0.72, -0.45, 0, h, -3.25, -0.15, B, { c: 0 });
      }, { ombre: false });
      S.noeud((f) => { for (let x = -23; x < 24; x += 2.3) f.boite(x, x + 2.24, 0, 0.95, -6.6, -5.7, "#4e7a42", { c: 0.09 }); }, { genre: "sol", d: 1, ombre: false });   // une haie, derrière
      // les deux boucles : au labo, deux tapis sombres posés au sol, bordés de jaune et noir ; verts quand ils voient une voiture
      const boucle = (x0, x1, ref, nom) => {
        const n = S.noeud((f) => f.boite(x0, x1, 0.002, 0.012, -2.95, -0.45, "#2b3138", { c: 0 }), { ombre: false, a: ref ? 1 : 0.4 }); if (!ref) return null;
        S.noeud((f) => { const k = Math.round((x1 - x0) / 0.25); for (const z of [-2.95, -0.53]) rayures(f, x0, x1, 0.003, 0.017, z, z + 0.08, k, 0); for (const x of [x0, x1 - 0.08]) rayures(f, x, x + 0.08, 0.003, 0.0165, -2.95, -0.45, 10, 2); }, { ombre: false });
        const e = S.etq(ref, nom, [(x0 + x1) / 2, 0.02, -0.5], { pt: 1, cote: "b" }); return (v) => { S.teinte(n, "#22a455", v ? 0.8 : 0, v ? 0.25 : 0); e.on(v); };
      };
      const am = boucle(-6, -1, net(p.amont), "boucle amont"), av = boucle(0.4, 5.4, net(p.aval), "boucle aval");
      // l'armoire crème sur ses roulettes : le bandeau, la porte vitrée (le motoréducteur vert, la manivelle qui lève la lisse)
      const x0 = -0.38, x1 = 0.38, z0 = 0.36, z1 = 0.95, yb = D + 0.09, yt = 1.68, ym = 1.46;
      S.noeud((f) => {
        const o = { c: 0.008, m: 0.15 }, e = 0.02; f.boite(x0, x1, yb, yt, z0, z0 + e, C.creme, o); for (const s of [x0, x1 - e]) f.boite(s, s + e, yb, yt, z0 + 0.006, z1, C.creme, o); f.boite(x0, x1, yt - e, yt, z0, z1 + 0.004, C.creme, o); f.boite(x0, x1, yb, yb + e, z0, z1, C.creme, o);
        f.boite(x0, x1, ym, yt - 0.004, z1 - 0.05, z1 + 0.002, "#f1e9d4", o); f.boite(x0, x1, yb, yb + 0.07, z1 - 0.03, z1 + 0.002, C.creme, o); for (const s of [x0, x1 - 0.05]) f.boite(s, s + 0.05, yb + 0.06, ym + 0.01, z1 - 0.03, z1 + 0.002, C.creme, o);
        f.boite(x0 + e, x1 - e, yb + e, ym, z0 + e, z0 + e + 0.01, "#59636e", { c: 0 }); for (const y of [0.42, 0.66]) { f.boite(-0.32, 0.32, y - 0.012, y + 0.012, 0.4, 0.42, C.alu, { c: 0.001, m: 0.6 }); for (let k = 0; k < 6; k++) { const x = -0.28 + k * 0.095; f.boite(x, x + 0.08, y - 0.065, y + 0.065, 0.42, 0.52, k === 2 ? "#cfe3cf" : "#e8ebee", { c: 0.005, m: 0.2 }); f.boite(x + 0.028, x + 0.052, y - 0.02, y + 0.02, 0.52, 0.535, k % 3 ? C.noir : C.bleu, { c: 0.002 }); } }
        f.cyl(2, -0.09, 1, 0.4, 0.105, 0.3, "#2d8a57", { n: 24, m: 0.3 }); for (let k = 0; k < 5; k++) f.cyl(2, -0.09, 1, 0.43 + k * 0.05, 0.115, 0.018, "#2d8a57", { n: 24, m: 0.3 }); f.cyl(2, -0.09, 1, 0.7, 0.06, 0.02, C.noir, { n: 18 }); f.boite(-0.03, 0.17, 0.94, 1.34, 0.42, 0.62, "#3d6f55", { c: 0.012, m: 0.25 }); f.cyl(2, 0.1, 1.24, 0.6, 0.034, 0.09, C.alu, { n: 16, m: 0.8 });
        [[C.blanc, -0.29], [C.vert, -0.185], [C.rouge, -0.08], [C.noir, 0.025], ["", 0.16], [C.noir, 0.295]].forEach(([c, x]) => { if (c) poussoir(f, x, 1.565, z1 + 0.002, 0.021, c); else { f.boite(x - 0.045, x + 0.045, 1.52, 1.61, z1, z1 + 0.012, C.jaune, { c: 0.003 }); f.cyl(2, x, 1.565, z1 + 0.01, 0.026, 0.014, C.rouge, { n: 16 }); f.boite(x - 0.006, x + 0.006, 1.542, 1.588, z1 + 0.02, z1 + 0.034, C.rouge, { c: 0.002 }); } });
        f.prisme([[-0.24, 1.36], [-0.17, 1.36], [-0.205, 1.42]], 2, z1 - 0.004, z1 - 0.001, C.jaune); f.cyl(2, 0.335, 0.85, z1, 0.014, 0.012, C.alu, { n: 12, m: 0.8 });
        for (const x of [x0 + 0.08, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) { f.cyl(0, x - 0.018, D + 0.04, z, 0.04, 0.036, C.noir, { n: 16 }); f.boite(x - 0.026, x + 0.026, D + 0.05, yb, z - 0.02, z + 0.02, C.gris, { c: 0.003, m: 0.5 }); }
        f.cyl(1, 0.1, yt, 0.6, 0.055, 0.03, C.jaune, { n: 20 }); f.cyl(1, 0.1, yt + 0.03, 0.6, 0.02, 0.025, C.noir, { n: 12 }); f.cyl(1, 0.1, yt + 0.055, 0.6, 0.044, 0.024, C.rouge, { n: 20, m: 0.4, r2: 0.034 });   // l'arrêt d'urgence, dessus
        f.cyl(1, -0.18, yt, 0.6, 0.06, 0.025, C.noir, { n: 20 }); for (const s of [-0.1, 0.08]) f.boite(s, s + 0.02, 0.98, 1.12, 0.27, z0 + 0.01, C.fonce, { c: 0.003, m: 0.3 });   // les deux paliers de l'axe
        f.cyl(0, -0.14, 1.05, 0.3, 0.024, 0.28, C.alu, { n: 14, m: 0.8 });
      });
      const vb = S.schema.pieces.find((x) => x.type === "voyant" && x.ref && /balise|flash|gyro/i.test(net((x.p || {}).nom)));
      const balise = S.lampe((f) => { f.cyl(1, -0.18, yt + 0.025, 0.6, 0.05, 0.075, "#c9660f", { n: 20, m: 0.6 }); f.boule(-0.18, yt + 0.1, 0.6, 0.05, "#c9660f", { m: 0.6 }); }, "#ff9a1f"); if (vb) S.anime(() => S.allumer(balise, S.alim(vb.ref) && Math.floor(S.t * 2.4) % 2 === 0));
      const man = S.noeud((f) => { f.boite(-0.02, 0.15, -0.018, 0.018, 0, 0.02, C.alu, { c: 0.004, m: 0.7 }); f.cyl(2, 0.13, 0, 0.02, 0.018, 0.06, C.rouge, { n: 12 }); }); S.pose(man, 0.1, 1.24, 0.69);
      S.noeud((f) => f.boite(x0 + 0.05, x1 - 0.05, yb + 0.07, ym, z1 - 0.018, z1 - 0.012, C.verre, { c: 0, m: 0.95 }), { a: 0.2, ombre: false });
      // la lisse, rouge et blanche ; elle tourne autour de l'axe, derrière l'armoire
      const lisse = S.noeud((f) => { f.boite(-0.1, 3.95, -0.045, 0.045, -0.028, 0.028, C.blanc, { c: 0.008, m: 0.3 }); for (let k = 0; k < 6; k++) f.boite(0.42 + k * 0.62, 0.72 + k * 0.62, -0.0465, 0.0465, -0.0295, 0.0295, "#d8281c", { c: 0.008, m: 0.3 }); f.boite(3.95, 3.975, -0.05, 0.05, -0.033, 0.033, C.noir, { c: 0.008 }); f.boite(-0.12, 0.12, -0.062, 0.062, -0.04, 0.04, C.fonce, { c: 0.008, m: 0.4 }); });
      // de l'autre côté, l'appui où elle se pose et son fin de course ; le fin de course « levée », sur un petit mât
      S.noeud((f) => { f.boite(-0.035, 0.035, D, 0.98, -3.71, -3.63, C.gris, { c: 0.006, m: 0.4 }); f.boite(-0.09, 0.09, D, D + 0.015, -3.76, -3.58, C.gris, { c: 0.004, m: 0.4 }); f.boite(-0.085, 0.085, 0.97, 0.998, -3.71, -3.61, C.fonce, { c: 0.004 }); for (const x of [-0.085, 0.062]) f.boite(x, x + 0.023, 0.99, 1.13, -3.71, -3.61, C.fonce, { c: 0.004 }); });
      let fb = null, fh = null, eb = null, eh = null;
      if (net(p.bas)) { fb = detecteur(S, 0.09, 0.15, 0.93, 1.03, -3.7, -3.62, [0.12, 0.99, -3.616]); eb = S.etq(net(p.bas), "baissée", [0.13, 1.02, -3.62], { pt: 1, cote: "h" }); }
      if (net(p.haut)) { S.noeud((f) => { f.boite(-0.2, -0.17, 1.6, 2.2, 0.37, 0.4, C.gris, { c: 0.003, m: 0.4 }); f.boite(-0.2, -0.02, 2.14, 2.17, 0.36, 0.4, C.gris, { c: 0.003, m: 0.4 }); f.cyl(0, -0.03, 2.15, 0.275, 0.022, 0.05, C.jaune, { n: 12 }); }); fh = detecteur(S, -0.05, 0.05, 2.1, 2.2, 0.3, 0.37, [0, 2.15, 0.374]); eh = S.etq(net(p.haut), "levée", [0.05, 2.15, 0.34], { pt: 1, cote: "d" }); }
      // les feux, tournés vers les voitures qui arrivent
      if (net(p.vert) || net(p.rouge)) {
        const X = 4.7, Z = -4, a = 0.93, feu = (y, c, sombre, ref, mot) => { if (!ref) return; const n = S.lampe((f) => f.cyl(2, 0, y, 0.1, 0.082, 0.02, sombre, { n: 22, m: 0.5 }), c, ref); S.pose(n, X, 0, Z, a); S.etq(ref, "", [X, y, Z], { cote: "d" }).lampe = ref; };
        const b = S.noeud((f) => { f.cyl(1, 0, D, 0, 0.045, 1.9, C.gris, { n: 16, m: 0.4 }); f.cyl(1, 0, D, 0, 0.11, 0.02, C.gris, { n: 18, m: 0.4 }); f.boite(-0.13, 0.13, 1.95, 2.52, -0.09, 0.1, "#23292f", { c: 0.02, m: 0.2 }); for (const y of [2.11, 2.36]) { f.cyl(2, 0, y, 0.1, 0.1, 0.012, "#0f1215", { n: 22 }); f.boite(-0.1, 0.1, y + 0.085, y + 0.1, 0.1, 0.21, "#0f1215", { c: 0.004 }); } }); S.pose(b, X, 0, Z, a); feu(2.36, "#ff4030", "#4d1713", net(p.rouge)); feu(2.11, "#3cf07a", "#143d22", net(p.vert));
      }
      // la borne du ticket (le badge) : on la touche, comme le bouton
      let led = null, ebad = null; const rb = net(p.badge);
      if (rb) {
        const n = S.noeud((f) => { f.boite(-0.05, 0.05, D, 1.02, -0.04, 0.04, C.gris, { c: 0.008, m: 0.4 }); f.boite(-0.12, 0.12, D, D + 0.02, -0.1, 0.1, C.gris, { c: 0.004, m: 0.4 }); f.boite(-0.15, 0.15, 0.96, 1.36, -0.07, 0.07, "#2c3e55", { c: 0.03, m: 0.35 }); f.boite(-0.1, 0.1, 1.2, 1.3, 0.066, 0.074, "#9fb4c7", { c: 0.004, m: 0.6 }); f.boite(-0.085, 0.085, 1.0, 1.13, 0.066, 0.074, "#f0f3f6", { c: 0.006 }); f.boite(-0.05, 0.05, 1.035, 1.095, 0.073, 0.078, C.bleu, { c: 0.003 }); }); S.pose(n, -2, 0, 0.75, -0.62);
        led = S.lampe((f) => f.boite(-0.085, 0.085, 1.155, 1.178, 0.066, 0.078, "#27402f", { c: 0.004 }), "#35e06a"); S.pose(led, -2, 0, 0.75, -0.62);
        const b = S.schema.pieces.find((x) => x.ref === rb), nom = (b && net((b.p || {}).nom)) || "ticket"; ebad = S.etq(rb, nom, [-2, 0.12, 0.8], { pt: 1, cote: "b", c: "act" }); S.zone([-2.24, -1.76, D, 1.5, 0.5, 1], { tenir: rb, titre: `Passer le badge (${rb}) : clique ici`, t: ebad });
      }
      const em = S.etq(net(p.moteur) || "?", "moteur", [0.02, 0.98, 0.96], { cote: "d" });
      // cinq voitures au plus ; chacune garde sa couleur jusqu'à la sortie
      const autos = PEINTURES.map((c) => ({ n: S.noeud((f) => voiture(f, c), { vis: false }), s: S.lampe((f) => { for (const s of [-1, 1]) f.boite(-4.002, -3.955, 0.635, 0.745, ...bord(s * 0.525, s * 0.825), "#7d1512", { c: 0.008 }); }, "#ff2d1c"), k: S.lampe((f) => { for (const s of [-1, 1]) for (const x of [-3.93, -0.09]) f.boite(x - 0.03, x + 0.03, 0.66, 0.72, ...bord(s * 0.8, s * 0.875), "#a35a10", { c: 0.006 }); }, "#ffa51f"), id: -1, a: 0 }));
      let file = [], suite = 0, kPose = 0, vu = 0, sous = false, pos = 0;
      S.anime((dt) => {
        kPose = c01(kPose + ((sous ? 1 : -1) * dt) / 0.28); const G = 0.6, T = 0.21, pose = pos >= 0.9 ? pos : pos >= G ? T + ((pos - G) * (0.9 - T)) / (0.9 - G) : (pos * T) / G; vu = pos + kPose * (pose - pos);   // posée sur un toit : la lisse y reste, comme dans le dessin
        S.pose(lisse, 0, 1.05, 0.3, -Q90, (c01(vu) * 85 * PI) / 180); S.pose(man, 0.1, 1.24, 0.69, 0, -PI * pos);
        autos.forEach((c, j) => {
          const v = file.find((x) => x.id % 5 === j); if (!v) { S.voir(c.n, false); S.voir(c.s, false); S.voir(c.k, false); c.a = 0; return; }
          if (c.id !== v.id) { c.id = v.id; c.a = 0; c.x = v.x; } const arrete = Math.abs(v.x - c.x) < 1e-5; c.x = v.x; c.a = Math.min(1, c.a + dt / 0.35); const a = c.a * Math.min(1, Math.max(0, (2.02 - v.x) / 0.12)), al = a > 0.995 ? 1 : a; if (al !== c.n.a) { c.n.a = al; S.sale = true; }
          for (const n of [c.n, c.s, c.k]) S.pose(n, 10 * v.x, 0, -1.7); S.voir(c.n, a > 0.01); S.voir(c.s, al === 1); S.voir(c.k, al === 1); S.allumer(c.s, arrete); S.allumer(c.k, v.choc && Math.floor(S.t * 3) % 2 === 0);
        });
      });
      return (e) => {
        const V = e.voitures || [], K = e.chocV || []; while (file.length && (!V.length || V[0] < file[0].x - 0.15 || V.length < file.length)) file.shift(); V.forEach((x, j) => { if (!file[j]) file.push({ id: suite++ }); file[j].x = x; file[j].choc = !!K[j]; });
        pos = Number(e.pos) || 0; sous = V.some((x) => x > -0.02 && x - 0.4 < 0.02); if (am) am(e.ca); if (av) av(e.cv); if (fb) { S.allumer(fb, e.cb); eb.on(e.cb); } if (fh) { S.allumer(fh, e.ch); eh.on(e.ch); }
        const mv = Math.abs(e.vit || 0) * 1000 > 0.02 ? Math.sign(e.vit) : 0; em.dire(mv > 0 ? "moteur ▲" : mv < 0 ? "moteur ▼" : "moteur"); em.alerte(e.butee || e.surVoiture);
        if (led) { const on = S.appuye(rb), attend = V.some((x) => Math.abs(x + 0.06) < 0.004) && pos < 0.05 && !mv; S.allumer(led, on); ebad.on(on); ebad.classe("appel", attend && !on); }
      };
    }
  };

  /* =====================================================================
     LE MONTE-CHARGE : un bâti en profilés d'alu fermé de panneaux transparents ; dessus, le treuil (tambour jaune, réducteur, moteur et
     son frein) ; une cabine blanche, son contrepoids au fond ; en bas une porte battante, en haut une porte guillotine ; à chaque
     étage, sa boîte d'appel. Une course = 1 m. Au labo (un contact par porte) : les surcourses, le volant, la porte de la machinerie.
     ===================================================================== */
  MODELES.montecharge = {
    boite: [-1.15, 0.8, 0, 2.3, -0.3, 0.6], cadre: [-0.8, 0.62, 0.02, 2.2, -0.22, 0.24], az: 0.5, el: 0.2, marge: [0.12, 0.07],
    commandes(S) {
      if (!(net(S.P.porte1) || net(S.P.porte2))) return []; const L = [["▲ volant", "Volant du moteur : monter la cabine à la main (un cran, 2 % de la course ; le frein desserré par sa manette)", '[data-quoi="volant"][data-v="1"]'], ["▼ volant", "Volant du moteur : descendre la cabine à la main", '[data-quoi="volant"][data-v="-1"]']];
      if (net(S.P.machinerie)) L.push(["Machinerie", "Ouvrir ou fermer la porte de la machinerie (son contact coupe la ligne de sécurité)", '[data-quoi="machinerie"]']); return L;
    },
    construire(S) {
      const p = S.P, labo = !!(net(p.porte1) || net(p.porte2)), mach = labo && !!net(p.machinerie), PS = S.schema.pieces, nomDe = (x) => net((x.p || {}).nom), B0 = 0.045;   // B0 : la hauteur du plancher de la cabine à l'étage 1
      atelier(S);
      S.noeud((f) => {
        const a = { c: 0.004, m: 0.6 }, al = "#c3cbd3"; for (const x of [-0.3, 0.3]) for (const z of [-0.23, 0.23]) { f.boite(x - 0.02, x + 0.02, 0, 1.82, z - 0.02, z + 0.02, al, a); for (const s of [-1, 1]) f.boite(x - 0.0035, x + 0.0035, 0.04, 1.78, ...bord(z + s * 0.0195, z + s * 0.0205), "#7c8791", { c: 0 }); for (const s of [-1, 1]) f.boite(...bord(x + s * 0.0195, x + s * 0.0205), 0.04, 1.78, z - 0.0035, z + 0.0035, "#7c8791", { c: 0 }); }
        for (const [y0, y1] of [[0, 0.04], [0.96, 1], [1.78, 1.82]]) { for (const z of [-0.23, 0.23]) f.boite(-0.28, 0.28, y0, y1, z - 0.02, z + 0.02, al, a); for (const x of [-0.3, 0.3]) f.boite(x - 0.02, x + 0.02, y0, y1, -0.21, 0.21, al, a); }
        for (const s of [-1, 1]) f.boite(...bord(s * 0.262, s * 0.274), 0.04, 1.78, 0.02, 0.04, C.acier, { c: 0.001, m: 0.8 });   // les guides de la cabine
        // le palier de l'étage 2, à gauche, et son garde-corps
        f.boite(-1.12, -0.33, 0.94, 1, -0.23, 0.23, "#c9cfd6", { c: 0.006, m: 0.1 }); rayures(f, -1.12, -0.33, 0.975, 1.0015, 0.215, 0.2315, 16, 0); for (const z of [-0.19, 0.19]) f.boite(-1.09, -1.05, 0, 0.94, z - 0.02, z + 0.02, C.gris, { c: 0.004, m: 0.4 });
        for (const x of [-1.1, -0.74, -0.37]) f.cyl(1, x, 1, -0.215, 0.011, 0.46, C.jaune, { n: 10, m: 0.2 }); for (const y of [1.24, 1.46]) f.cyl(0, -1.11, y, -0.215, 0.012, 0.75, C.jaune, { n: 10, m: 0.2 }); for (const y of [1.24, 1.46]) f.cyl(2, -1.1, y, -0.215, 0.012, 0.43, C.jaune, { n: 10, m: 0.2 }); f.cyl(1, -1.1, 1, 0.215, 0.011, 0.46, C.jaune, { n: 10, m: 0.2 });
        // le treuil : la platine, les paliers du tambour, le réducteur, le moteur
        f.boite(-0.34, mach ? 0.66 : 0.58, 1.82, 1.855, -0.25, 0.25, "#a9b2bb", { c: 0.006, m: 0.45 }); for (const x of [-0.15, 0.125]) f.boite(x, x + 0.025, 1.855, 2.075, -0.14, -0.035, C.fonce, { c: 0.008, m: 0.3 });
        f.boite(0.165, 0.265, 1.87, 2.15, -0.17, -0.005, "#5f7183", { c: 0.018, m: 0.35 }); f.boite(0.15, 0.285, 1.855, 1.885, -0.19, 0.015, "#5f7183", { c: 0.004, m: 0.35 }); f.cyl(0, 0.13, 2.03, -0.0875, 0.03, 0.05, C.alu, { n: 16, m: 0.8 }); moteur(f, 0.265, 2.03, -0.0875, 0.07, 0.2, -1, C.bleu); f.boite(0.29, 0.45, 1.855, 1.956, -0.15, -0.025, C.fonce, { c: 0.006, m: 0.3 });
      });
      const panneaux = S.noeud((f) => { const o = { c: 0, m: 0.95 }; f.boite(-0.28, 0.28, 0.04, 1.78, -0.234, -0.229, C.verre, o); for (const x of [-0.3, 0.3]) f.boite(x - 0.0025, x + 0.0025, 0.04, 1.78, -0.21, 0.21, C.verre, o); f.boite(-0.28, 0.28, 0.46, 0.96, 0.229, 0.233, C.verre, o); f.boite(-0.28, 0.28, 1.43, 1.78, 0.229, 0.233, C.verre, o); }, { a: 0.13, ombre: false }); void panneaux;
      // la cabine et la caisse qu'elle porte ; sur son côté droit, les deux cames qui poussent les détecteurs
      const cab = S.noeud((f) => {
        const b = "#eef2f5", o = { c: 0.003, m: 0.25 }; f.boite(-0.25, 0.25, 0, 0.018, -0.12, 0.2, "#aab3bc", { c: 0.003, m: 0.5 }); f.boite(-0.25, 0.25, 0.018, 0.44, -0.12, -0.11, b, o); for (const s of [-1, 1]) f.boite(...bord(s * 0.24, s * 0.25), 0.018, 0.44, -0.12, 0.2, b, o); f.boite(-0.25, 0.25, 0.43, 0.44, -0.12, 0.2, b, o);
        for (const s of [-1, 1]) f.boite(...bord(s * 0.225, s * 0.252), 0, 0.442, 0.186, 0.204, "#c9d1d9", { c: 0.003, m: 0.55 }); f.boite(-0.25, 0.25, 0.415, 0.442, 0.186, 0.204, "#c9d1d9", { c: 0.003, m: 0.55 }); f.boite(-0.03, 0.03, 0.44, 0.47, -0.03, 0.03, C.fonce, { c: 0.004, m: 0.4 });
        f.boite(-0.12, 0.12, 0.02, 0.2, -0.06, 0.14, C.carton, { c: 0.004 }); f.boite(-0.02, 0.02, 0.1, 0.2015, -0.0615, 0.1415, "#dfc391", { c: 0 }); for (const s of [-1, 1]) for (const y of [0.03, 0.39]) f.boite(...bord(s * 0.248, s * 0.262), y, y + 0.03, 0.01, 0.05, C.fonce, { c: 0.002 });
        for (const z of [0.122, -0.078]) f.prisme([[0.25, 0.17], [0.278, 0.2], [0.278, 0.24], [0.25, 0.27]], 2, z - 0.016, z + 0.016, C.orange);
      });
      const cp = S.noeud((f) => { f.boite(-0.11, 0.11, 0, 0.26, -0.205, -0.15, "#4a545e", { c: 0.005, m: 0.4 }); for (let k = 1; k < 5; k++) f.boite(-0.112, 0.112, k * 0.052 - 0.003, k * 0.052 + 0.003, -0.207, -0.148, "#2c343b", { c: 0 }); f.boite(-0.02, 0.02, 0.26, 0.285, -0.19, -0.16, C.alu, { c: 0.003, m: 0.7 }); });
      const cable = (z) => S.noeud((f) => f.boite(-0.0045, 0.0045, 0, 1, z - 0.0045, z + 0.0045, "#2a3037", { c: 0 })), c1 = cable(0), c2 = cable(-0.175);
      const tambour = S.noeud((f) => { f.cyl(2, 0, 0, -0.11, 0.08, 0.22, "#e3a90c", { n: 28, m: 0.3 }); for (const z of [-0.12, 0.11]) f.cyl(2, 0, 0, z, 0.105, 0.01, "#e3a90c", { n: 28, m: 0.3 }); for (let k = 0; k < 9; k++) f.cyl(2, 0, 0, -0.088 + k * 0.02, 0.0855, 0.009, "#3a3f45", { n: 24, m: 0.4 }); for (const z of [-0.1215, 0.1195]) for (let k = 0; k < 4; k++) { const a = k * Q90; f.cyl(2, 0.065 * Math.cos(a), 0.065 * Math.sin(a), z, 0.018, 0.002, k ? "#8a660a" : C.rouge, { n: 12 }); } });
      const frein = S.noeud((f) => { f.cyl(0, 0.505, 2.03, -0.0875, 0.074, 0.045, "#7d8894", { n: 24, m: 0.35 }); f.boite(0.508, 0.546, 2.085, 2.125, -0.11, -0.065, "#7d8894", { c: 0.005, m: 0.3 }); });
      if (labo) S.noeud((f) => { f.cyl(0, 0.55, 2.03, -0.0875, 0.012, 0.045, C.alu, { n: 10, m: 0.8 }); for (let k = 0; k < 16; k++) { const a = (k * PI) / 8, b = a + PI / 8; f.tuyau([[0.592, 2.03 + 0.07 * Math.sin(a), -0.0875 + 0.07 * Math.cos(a)], [0.592, 2.03 + 0.07 * Math.sin(b), -0.0875 + 0.07 * Math.cos(b)]], 0.0075, C.noir, { n: 8, bout: 1 }); } for (let k = 0; k < 3; k++) { const a = (k * 2 * PI) / 3; f.tuyau([[0.592, 2.03, -0.0875], [0.592, 2.03 + 0.07 * Math.sin(a), -0.0875 + 0.07 * Math.cos(a)]], 0.006, C.alu, { n: 8 }); } });
      let porteM = null;
      if (mach) {   // le carter du treuil : transparent, sa porte devant (son contact coupe la ligne de sécurité)
        const x0 = -0.3, x1 = 0.65; S.noeud((f) => { const o = { c: 0.002, m: 0.6 }; for (const x of [x0, x1]) for (const z of [-0.24, 0.24]) f.boite(x - 0.008, x + 0.008, 1.855, 2.2, z - 0.008, z + 0.008, C.alu, o); for (const z of [-0.24, 0.24]) f.boite(x0, x1, 2.192, 2.208, z - 0.008, z + 0.008, C.alu, o); for (const x of [x0, x1]) f.boite(x - 0.008, x + 0.008, 2.192, 2.208, -0.24, 0.24, C.alu, o); });
        S.noeud((f) => { const o = { c: 0, m: 0.95 }; f.boite(x0, x1, 1.86, 2.2, -0.242, -0.238, C.verre, o); f.boite(x0, x1, 2.198, 2.202, -0.24, 0.24, C.verre, o); for (const x of [x0, x1]) f.boite(x - 0.002, x + 0.002, 1.86, 2.2, -0.24, 0.24, C.verre, o); }, { a: 0.12, ombre: false });
        const l = x1 - x0 - 0.02; porteM = { a: 0, n: [S.noeud((f) => { const o = { c: 0.002, m: 0.6 }; for (const [a, b] of [[0, 0.014], [l - 0.014, l]]) f.boite(a, b, 0, 0.325, -0.006, 0.006, C.alu, o); for (const [a, b] of [[0, 0.014], [0.311, 0.325]]) f.boite(0, l, a, b, -0.006, 0.006, C.alu, o); f.boite(l - 0.06, l - 0.045, 0.13, 0.2, 0.006, 0.022, C.noir, { c: 0.003 }); }), S.noeud((f) => f.boite(0.014, l - 0.014, 0.014, 0.311, -0.002, 0.002, C.verre, { c: 0, m: 0.95 }), { a: 0.16, ombre: false })] };
        S.zone([x0, x1, 1.86, 2.2, 0.2, 0.28], { clic: '[data-quoi="machinerie"]', titre: "Ouvrir ou fermer la porte de la machinerie" });
      }
      // les portes : en bas la battante (elle vient vers nous), en haut la guillotine (elle monte)
      const cadre = (f, h) => { const o = { c: 0.002, m: 0.6 }; for (const [a, b] of [[0, 0.024], [0.536, 0.56]]) f.boite(a, b, 0, h, -0.008, 0.008, C.alu, o); for (const [a, b] of [[0, 0.024], [h - 0.024, h]]) f.boite(0, 0.56, a, b, -0.008, 0.008, C.alu, o); }, verre = (h) => S.noeud((f) => f.boite(0.02, 0.54, 0.02, h - 0.02, -0.002, 0.002, C.verre, { c: 0, m: 0.95 }), { a: 0.2, ombre: false });
      const pb = [S.noeud((f) => { cadre(f, 0.41); f.boite(0.49, 0.505, 0.17, 0.25, 0.008, 0.03, C.noir, { c: 0.004 }); }), verre(0.41)], ph = [S.noeud((f) => { cadre(f, 0.42); f.boite(0, 0.56, 0.2, 0.218, -0.008, 0.008, C.alu, { c: 0.002, m: 0.6 }); f.boite(0.24, 0.32, 0.045, 0.06, 0.008, 0.03, C.noir, { c: 0.004 }); }), verre(0.42)]; let ob = 0, oh = 0, bb = 0, bh = 0;
      const k1 = detecteur(S, -0.375, -0.322, 0.36, 0.43, 0.235, 0.27, [-0.348, 0.41, 0.273]), k2 = detecteur(S, -0.375, -0.322, 1.32, 1.39, 0.235, 0.27, [-0.348, 1.37, 0.273]);
      const e1 = S.etq(net(labo ? p.porte1 : p.porte), "porte fermée", [-0.348, 0.4, 0.27], { pt: 1, cote: "g" }), e2 = labo ? S.etq(net(p.porte2), "porte fermée", [-0.348, 1.36, 0.27], { pt: 1, cote: "g" }) : null;
      // les détecteurs, sur le montant de droite : la came de la cabine arrive en face
      const capt = (ref, mot, y, z) => { if (!ref) return null; const l = detecteur(S, 0.279, 0.318, y - 0.022, y + 0.022, z - 0.018, z + 0.018, [0.299, y + 0.01, z + 0.021]), e = S.etq(ref, mot, [0.318, y, z], { pt: 1, cote: "d" }); return (v) => { S.allumer(l, v); e.on(v); }; };
      const yc = B0 + 0.22, D = labo ? { sh: capt(net(p.surhaut), "surcourse", yc + 1.05, -0.078), h: capt(net(p.haut), "étage 2", yc + 1, 0.122), b: capt(net(p.bas), "étage 1", yc, 0.122), sb: capt(net(p.surbas), "surcourse", yc - 0.05, -0.078) } : { h: capt(net(p.haut), "en haut", yc + 1, 0.122), rh: capt(net(p.ralhaut), "ralentir", yc + 0.85, 0.122), rb: capt(net(p.ralbas), "ralentir", yc + 0.15, 0.122), b: capt(net(p.bas), "en bas", yc, 0.122) };
      // les boîtes d'appel : le bouton blanc envoie à l'étage 2, le vert à l'étage 1 ; le voyant rouge : indisponible
      const bp = (re) => PS.find((x) => /^bp_n[of]$/.test(x.type) && x.ref && re.test(nomDe(x))) || null, voy = (re, k) => PS.filter((x) => (x.type === "voyant" || x.type === "avertisseur") && x.ref && re.test(nomDe(x))).sort((a, b) => a.ref.localeCompare(b.ref, "fr", { numeric: true }))[k] || null, rouge1 = PS.find((x) => x.type === "voyant" && x.ref && /indisponible|porte ouverte/i.test(nomDe(x)));
      const appel = (x, y, z, k, ys) => {
        S.noeud((f) => { f.boite(x - 0.015, x + 0.015, ys, y, z - 0.03, z - 0.005, C.gris, { c: 0.003, m: 0.4 }); f.boite(x - 0.07, x + 0.07, ys, ys + 0.01, z - 0.07, z + 0.04, C.gris, { c: 0.003, m: 0.4 }); f.boite(x - 0.07, x + 0.07, y, y + 0.25, z - 0.03, z + 0.02, "#dfe4e8", { c: 0.012, m: 0.2 }); for (const h of [0.2, 0.125, 0.05]) f.cyl(2, x, y + h, z + 0.02, 0.03, 0.005, C.alu, { n: 20, m: 0.7 }); });
        const bouton = (h, sombre, vif, b, v, titre) => { const n = S.lampe((f) => f.cyl(2, x, y + h, z + 0.024, 0.0225, 0.014, sombre, { n: 20, m: 0.35 }), vif, v ? v.ref : ""); void n; if (b) { S.zone([x - 0.05, x + 0.05, y + h - 0.036, y + h + 0.036, z, z + 0.06], { tenir: b.ref, titre: `${b.ref} : ${titre}` }); S.etq(b.ref, "", [x + 0.03, y + h, z + 0.03], { cote: x < 0 ? "g" : "d", n: 2, c: "act" }); } };
        const du = (q) => { const x = S.o.ref ? S.o.ref(q) : ""; return x ? { ref: x } : null; }, blanc = labo ? bp(k === 2 ? /appel.*[ée]tage ?2/i : /renvoi.*[ée]tage ?2/i) : du("@monter"), vert = labo ? bp(k === 1 ? /appel.*[ée]tage ?1/i : /renvoi.*[ée]tage ?1/i) : du("@descendre"), r = labo ? voy(/indisponible/i, k - 1) : rouge1;
        bouton(0.2, "#e9ecef", "#ffffff", blanc, labo ? voy(/appel.*[ée]tage ?2/i, k - 1) : null, "envoyer la cabine à l'étage 2"); bouton(0.125, "#1c7a3d", "#3cf07a", vert, labo ? voy(/appel.*[ée]tage ?1/i, k - 1) : null, "envoyer la cabine à l'étage 1"); S.lampe((f) => f.cyl(2, x, y + 0.05, z + 0.024, 0.02, 0.01, "#5d1713", { n: 20, m: 0.5 }), "#ff4030", r ? r.ref : "");
        const buz = labo ? voy(/buzzer/i, k - 1) : null; if (buz) S.lampe((f) => f.cyl(2, x + 0.048, y + 0.228, z + 0.02, 0.012, 0.006, "#4a545e", { n: 12 }), "#ffd43b", buz.ref);
      };
      appel(0.43, 0.3, 0.26, 1, 0); appel(-0.46, 1.2, 0.17, 2, 1);
      S.etq("", "étage 2", [-0.95, 1.47, -0.21], { cote: "h", c: "txt" }); S.etq("", "étage 1", [-0.62, 0, 0.3], { cote: "c", c: "txt" });
      const em = S.etq(net(p.moteur) || "?", "treuil", [0.2, 2.2, 0], { cote: "h" }), ef = net(p.frein) ? S.etq(net(p.frein), "frein serré", [0.527, 2.11, -0.07], { cote: "d" }) : null;
      S.anime((dt) => { ob = vers(ob, bb, dt, 7); oh = vers(oh, bh, dt, 7); for (const n of pb) S.pose(n, -0.28, 0.045, 0.258, ob * 1.45); for (const n of ph) S.pose(n, -0.28, 1.003 + oh * 0.4, 0.262); if (porteM) { porteM.a = vers(porteM.a, porteM.o ? 1 : 0, dt, 7); for (const n of porteM.n) S.pose(n, -0.29, 1.866, 0.24, porteM.a * 1.4); } });
      return (e) => {
        const x = Number(e.pos) || 0, y = B0 + x, yp = 1.46 - x, mv = Math.abs(e.vit || 0) * 1000 > 0.02 ? Math.sign(e.vit) : 0, po = e.porteOuverte || 0, ferme = !!e.porte;
        S.pose(cab, 0, y, 0); S.etirer(c1, y + 0.46, 2.03 - y - 0.46); S.pose(cp, 0, yp, 0); S.etirer(c2, yp + 0.28, 2.03 - yp - 0.28); S.pose(tambour, 0, 2.03, -0.0875, Q90, -x / 0.0875);
        bb = labo ? po === 1 : !ferme && x < 0.5; bh = labo ? po === 2 : !ferme && x >= 0.5; bb = bb ? 1 : 0; bh = bh ? 1 : 0; if (porteM) porteM.o = !!e.machOuverte;
        S.allumer(k1, labo ? e.cp1 : e.cp); S.allumer(k2, labo ? e.cp2 : e.cp); e1.on(labo ? e.cp1 : e.cp); e1.dire(labo ? (po === 1 ? "porte ouverte" : "porte fermée") : ferme ? "porte fermée" : "porte ouverte"); e1.alerte(labo ? po === 1 && mv : !ferme && mv); if (e2) { e2.on(e.cp2); e2.dire(po === 2 ? "porte ouverte" : "porte fermée"); e2.alerte(po === 2 && mv); }
        for (const [k, v] of [["sh", e.csh], ["h", e.ch], ["rh", e.crh], ["rb", e.crb], ["b", e.cb], ["sb", e.csb]]) if (D[k]) D[k](v);
        em.dire(mv > 0 ? "treuil ▲" : mv < 0 ? "treuil ▼" : "treuil"); em.alerte(e.butee); if (e.frein) { S.teinte(frein, e.frein === "serre" ? "#c22a20" : "#2f9e5a", 0.85); if (ef) { ef.dire(e.frein === "serre" ? "frein serré" : "frein desserré"); ef.alerte(e.glisse || e.contreFrein); } }
      };
    }
  };

  /* =====================================================================
     LE SILO À DRÊCHE : le silo sur ses pieds, sa paroi devant transparente pour voir la drêche ; la vis d'extraction et son moteur ;
     au bout, la vanne guillotine et son vérin ; dessous, la remorque. 1 pixel du dessin = 2 cm.
     ===================================================================== */
  // l'hélice de la vis, le long de z : une bande qui tourne autour de l'arbre, vue des deux côtés
  function helice(f, L, r0, r1, pas, couleur) {
    const n = Math.round((L / pas) * 18), col = lin(couleur), P = (k, r) => { const a = (k / 18) * 2 * PI; return [r * Math.cos(a), r * Math.sin(a), (k / 18) * pas]; }, N = (k, s) => { const a = (k / 18) * 2 * PI, i = pas / (2 * PI * ((r0 + r1) / 2)), l = Math.hypot(1, i); return [(s * i * Math.sin(a)) / l, (-s * i * Math.cos(a)) / l, s / l]; };
    for (let k = 0; k < n; k++) for (const s of [1, -1]) { const a = P(k, r0), b = P(k, r1), c = P(k + 1, r1), d = P(k + 1, r0), z = (q) => [q[0], q[1], q[2] + s * 0.004]; f.tri(z(a), z(b), z(c), N(k, s), N(k, s), N(k + 1, s), col, 0.55); f.tri(z(a), z(c), z(d), N(k, s), N(k + 1, s), N(k + 1, s), col, 0.55); }
  }
  MODELES.silo = {
    boite: [-3.1, 2.1, 0, 5, -0.9, 0.9], cadre: [-2.75, 1.65, 0, 4.72, -0.5, 0.5], az: -0.42, el: 0.2, marge: [0.05, 0.04],
    construire(S) {
      const p = S.P, X = -1.88, R = 0.6, YC = 2, YB = 1.48, YT = 4.52, r0 = 0.12, YV = 1.28, DR = "#80592f";   // la drêche
      atelier(S);
      const demi = (f, y0, y1, ra, rb, a0, a1, n, couleur, dedans, m) => { const col = lin(couleur), h = y1 - y0, l = Math.hypot(h, ra - rb) || 1; for (let k = 0; k < n; k++) { const a = a0 + ((a1 - a0) * k) / n, b = a0 + ((a1 - a0) * (k + 1)) / n, q = (t, r, y) => [X + r * Math.cos(t), y, r * Math.sin(t)], g = (t) => { const s = dedans ? -1 : 1; return [(s * Math.cos(t) * h) / l, (s * (ra - rb)) / l, (s * Math.sin(t) * h) / l]; }; f.tri(q(a, ra, y0), q(b, ra, y0), q(b, rb, y1), g(a), g(b), g(b), col, m); f.tri(q(a, ra, y0), q(b, rb, y1), q(a, rb, y1), g(a), g(b), g(a), col, m); } };
      S.noeud((f) => {
        // la moitié du fond, dedans et dehors ; le toit et son tuyau de remplissage ; les cercles ; les pieds
        const A0 = PI * 0.98, A1 = PI * 2.02, T = "#c9d0d7"; demi(f, YC, YT, R, R, A0, A1, 22, T, false, 0.5); demi(f, YC, YT, R - 0.012, R - 0.012, A0, A1, 22, "#aeb7bf", true, 0.35); demi(f, YB, YC, r0, R, A0, A1, 22, T, false, 0.5); demi(f, YB, YC, r0 - 0.01, R - 0.012, A0, A1, 22, "#aeb7bf", true, 0.35);
        f.cyl(1, X, YT, 0, R + 0.015, 0.05, C.acier, { n: 36, m: 0.5 }); f.cyl(1, X, YT + 0.05, 0, R, 0.17, T, { n: 36, m: 0.5, r2: 0.13 }); f.cyl(1, X, YT + 0.2, 0, 0.09, 0.12, C.acier, { n: 20, m: 0.5 }); for (const y of [YC, 2.62, 3.25, 3.88]) for (let k = 0; k < 36; k++) { const a = (k * PI) / 18, b = a + PI / 18, w = R + 0.012; f.tuyau([[X + w * Math.cos(a), y, w * Math.sin(a)], [X + w * Math.cos(b), y, w * Math.sin(b)]], 0.014, C.acier, { n: 6, m: 0.5 }); }
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = X + sx * 0.47, z = sz * 0.47; f.boite(x - 0.035, x + 0.035, 0, 2.35, z - 0.035, z + 0.035, C.gris, { c: 0.006, m: 0.4 }); f.boite(x - 0.09, x + 0.09, 0, 0.015, z - 0.09, z + 0.09, C.gris, { c: 0.003, m: 0.4 }); }
        for (const z of [-0.47, 0.47]) f.boite(X - 0.47, X + 0.47, 0.78, 0.83, z - 0.025, z + 0.025, C.gris, { c: 0.004, m: 0.4 }); for (const x of [X - 0.47, X + 0.47]) f.boite(x - 0.025, x + 0.025, 0.78, 0.83, -0.47, 0.47, C.gris, { c: 0.004, m: 0.4 });
        for (const z of [-0.16, 0.16]) f.cyl(1, X - R - 0.09, 0.3, z, 0.014, 4.5, C.jaune, { n: 8 }); for (let y = 0.5; y < 4.75; y += 0.28) f.cyl(2, X - R - 0.09, y, -0.16, 0.011, 0.32, C.jaune, { n: 8 });   // l'échelle
        // le tube de la vis : sa moitié du bas et ses deux bouts ; la chute, dessous
        f.boite(-2.1, -2.06, YV - 0.15, YV + 0.15, -0.15, 0.15, C.acier, { c: 0.006, m: 0.4 }); f.boite(0.76, 0.8, YV - 0.15, YV + 0.15, -0.15, 0.15, C.acier, { c: 0.006, m: 0.4 }); for (let k = 0; k < 12; k++) { const a = PI + (k * PI) / 12, b = a + PI / 12, q = (t, x, r) => [x, YV + r * Math.sin(t), r * Math.cos(t)], g = (t, s) => [0, s * Math.sin(t), s * Math.cos(t)], c = lin("#b9c2ca"); for (const [xa, xb] of [[-2.06, 0.5], [0.76, 0.77]]) for (const [r, s] of [[0.135, 1], [0.125, -1]]) { f.tri(q(a, xa, r), q(b, xa, r), q(b, xb, r), g(a, s), g(b, s), g(b, s), c, 0.45); f.tri(q(a, xa, r), q(b, xb, r), q(a, xb, r), g(a, s), g(b, s), g(a, s), c, 0.45); } }
        f.cyl(1, X, YV + 0.1, 0, r0 + 0.02, YB - YV - 0.09, C.acier, { n: 24, m: 0.4 }); for (const [a, b, c, d] of [[0.46, 0.48, -0.16, 0.16], [0.8, 0.82, -0.16, 0.16], [0.46, 0.82, -0.16, -0.14], [0.46, 0.82, 0.14, 0.16]]) f.boite(a, b, 0.8, YV - 0.02, c, d, "#aab3bc", { c: 0.004, m: 0.4 });
        for (const x of [-1.05, 0.2]) { f.boite(x - 0.03, x + 0.03, 0, YV - 0.13, -0.03, 0.03, C.gris, { c: 0.005, m: 0.4 }); f.boite(x - 0.03, x + 0.03, YV - 0.16, YV - 0.12, -0.16, 0.16, C.gris, { c: 0.005, m: 0.4 }); f.boite(x - 0.09, x + 0.09, 0, 0.015, -0.09, 0.09, C.gris, { c: 0.003 }); }
        // le moteur de la vis, son réducteur, le support
        f.boite(-2.36, -2.14, YV - 0.13, YV + 0.13, -0.13, 0.13, "#5f7183", { c: 0.02, m: 0.35 }); moteur(f, -2.36, YV, 0, 0.125, 0.34, 1, C.bleu); f.cyl(0, -2.14, YV, 0, 0.035, 0.06, C.alu, { n: 14, m: 0.8 }); f.boite(-2.75, -2.12, 1.06, 1.1, -0.17, 0.17, C.gris, { c: 0.004, m: 0.4 }); f.boite(-2.4, -2.34, 0, 1.06, -0.03, 0.03, C.gris, { c: 0.005, m: 0.4 }); f.boite(-2.46, -2.28, 0, 0.015, -0.09, 0.09, C.gris, { c: 0.003 });
        // la vanne guillotine : ses glissières, son vérin
        for (const z of [-0.18, 0.165]) f.boite(0.42, 1.3, 0.8, 0.85, z, z + 0.015, C.fonce, { c: 0.002, m: 0.3 }); f.cyl(0, 1.36, 0.825, 0, 0.062, 0.52, C.alu, { n: 24, m: 0.75 }); for (const x of [1.33, 1.86]) f.boite(x, x + 0.05, 0.745, 0.905, -0.08, 0.08, C.fonce, { c: 0.006, m: 0.35 }); f.boite(1.29, 1.33, 0.77, 0.88, -0.17, 0.17, C.fonce, { c: 0.004, m: 0.3 }); f.boite(1.5, 1.7, 0.89, 0.97, -0.045, 0.045, C.noir, { c: 0.006 }); f.tuyau([[1.55, 0.96, 0], [1.55, 1.12, 0], [1.86, 1.12, 0], [1.86, 0.9, 0]], 0.012, C.bleu, { n: 8 });
      });
      S.noeud((f) => { demi(f, YC, YT, R, R, PI * 0.02, PI * 0.98, 22, "#c5dcea", false, 0.95); demi(f, YB, YC, r0, R, PI * 0.02, PI * 0.98, 22, "#c5dcea", false, 0.95); }, { a: 0.16, ombre: false }); S.noeud((f) => { for (let k = 0; k < 12; k++) { const a = (k * PI) / 12, b = a + PI / 12, q = (t, x) => [x, YV + 0.135 * Math.sin(t), 0.135 * Math.cos(t)], g = (t) => [0, Math.sin(t), Math.cos(t)], c = lin("#c5dcea"); f.tri(q(a, -2.06), q(b, -2.06), q(b, 0.77), g(a), g(b), g(b), c, 0.95); f.tri(q(a, -2.06), q(b, 0.77), q(a, 0.77), g(a), g(b), g(a), c, 0.95); } }, { a: 0.18, ombre: false });
      // la drêche : dans le cône, puis dans le cylindre ; un tas un peu bombé
      const grain = { genre: "sol", d: 1, ombre: false }, dc = S.noeud((f) => { f.cyl(1, X, 0, 0, r0 - 0.012, 1, DR, { n: 32, r2: R - 0.02 }); }, grain), dy = S.noeud((f) => f.cyl(1, X, 0, 0, R - 0.02, 1, DR, { n: 32 }), grain), dt = S.noeud((f) => f.cyl(1, 0, 0, 0, 1, 0.12, "#90683c", { n: 32, r2: 0.05 }), grain);
      const vis = S.noeud((f) => { f.cyl(2, 0, 0, 0, 0.03, 2.84, C.alu, { n: 12, m: 0.7 }); helice(f, 2.55, 0.028, 0.115, 0.24, "#8f9aa5"); });
      const gv = S.noeud((f) => f.cyl(0, -2.05, YV - 0.045, 0, 0.09, 2.5, DR, { n: 16 }), grain);
      const lame = S.noeud((f) => { f.boite(0.43, 0.86, 0.818, 0.832, -0.16, 0.16, "#dfe5ea", { c: 0.002, m: 0.85 }); f.boite(0.86, 0.89, 0.79, 0.86, -0.05, 0.05, C.fonce, { c: 0.004 }); f.cyl(0, 0.89, 0.825, 0, 0.018, 0.5, C.alu, { n: 12, m: 0.9 }); }), cible = S.noeud((f) => { f.cyl(2, 0, 0, 0, 0.06, 0.016, C.fonce, { n: 18, m: 0.4 }); f.boite(0.02, 0.085, -0.016, 0.016, 0, 0.016, C.orange, { c: 0.002 }); });
      const det = (ref, mot, b, led, a, o) => { if (!ref) return null; const l = detecteur(S, ...b, led), e = S.etq(ref, mot, a, Object.assign({ pt: 1 }, o)); return { on(v) { S.allumer(l, v); e.on(v); }, e }; };
      const dB = det(net(p.bas), "niveau bas", [X + 0.36, X + 0.46, 1.68, 1.76, 0.05, 0.13], [X + 0.41, 1.72, 0.134], [X + 0.46, 1.72, 0.12], { cote: "d" }), dR = det(net(p.rotation), "0 tour", [-2.13, -2.07, YV + 0.17, YV + 0.25, -0.03, 0.03], [-2.1, YV + 0.21, 0.034], [-2.12, YV + 0.27, 0.02], { cote: "g" });
      const dF = det(net(p.fermee), "fermée", [0.34, 0.41, 0.79, 0.86, 0.16, 0.22], [0.375, 0.825, 0.224], [0.36, 0.82, 0.21], { cote: "g" }), dO = det(net(p.ouverte), "ouverte", [1.38, 1.45, 0.64, 0.71, 0.05, 0.11], [1.415, 0.675, 0.114], [1.45, 0.67, 0.09], { cote: "d" }), dM = det(net(p.remorque), "remorque", [-0.42, -0.34, 0.3, 0.38, 0.3, 0.36], [-0.38, 0.34, 0.364], [-0.4, 0.3, 0.34], { cote: "g" }); if (dM) S.noeud((f) => { f.boite(-0.4, -0.36, 0, 0.3, 0.31, 0.35, C.gris, { c: 0.004, m: 0.4 }); f.boite(-0.44, -0.32, 0, 0.012, 0.27, 0.39, C.gris, { c: 0.003 }); });
      const tours = dR ? null : S.etq("", "0 tour", [-2.1, YV + 0.2, 0.1], { cote: "h" }), em = S.etq(net(p.vis) || "?", "vis", [-2.55, YV - 0.2, 0.1], { cote: "b" }), ev = S.etq(net(p.vanne) || "?", "vanne", [1.62, 0.95, 0.04], { cote: "d" }), en = S.etq("60 %", "", [X, 3.7, R], { cote: "c", c: "v" });
      // la remorque : elle arrive par la droite ; sa charge monte ; on la touche pour l'appeler ou la renvoyer
      const V1 = "#2f8f45", rem = S.noeud((f) => {
        const o = { c: 0.01, m: 0.25 }, x0 = -0.2, x1 = 1.55, y0 = 0.34, y1 = 0.7; f.boite(x0, x1, y0 - 0.05, y0, -0.44, 0.44, "#2a3f31", o); for (const z of [-0.44, 0.415]) { f.boite(x0, x1, y0, y1, z, z + 0.025, V1, o); for (let k = 0; k < 5; k++) { const x = x0 + 0.12 + k * 0.38; f.boite(x, x + 0.045, y0, y1 + 0.004, ...(z < 0 ? [z - 0.016, z] : [z + 0.025, z + 0.041]), "#276f38", { c: 0.004, m: 0.2 }); } } for (const x of [x0, x1 - 0.025]) f.boite(x, x + 0.025, y0, y1, -0.42, 0.42, V1, o);
        for (const x of [0.3, 1.05]) for (const s of [-1, 1]) { f.cyl(2, x, 0.19, s * 0.33, 0.19, s * 0.11, "#1a1d21", { n: 26, m: 0.1 }); f.cyl(2, x, 0.19, s * 0.436, 0.11, s * 0.008, C.jaune, { n: 18, m: 0.3 }); f.cyl(2, x, 0.19, s * 0.444, 0.035, s * 0.012, C.gris, { n: 12, m: 0.5 }); } for (const x of [0.3, 1.05]) f.boite(x - 0.025, x + 0.025, 0.165, 0.29, -0.33, 0.33, C.fonce, { c: 0.004 }); for (const z of [-0.28, 0.24]) f.boite(x0 + 0.05, x1 - 0.05, 0.25, 0.3, z, z + 0.04, C.fonce, { c: 0.004 });
        f.boite(1.55, 2.05, 0.26, 0.31, -0.03, 0.03, C.fonce, { c: 0.006, m: 0.3 }); f.cyl(1, 2.05, 0.25, 0, 0.05, 0.07, C.fonce, { n: 16, m: 0.3 }); f.cyl(1, 1.85, 0, 0, 0.02, 0.28, C.gris, { n: 10, m: 0.5 });
      }), charge = S.noeud((f) => { f.boite(-0.175, 1.525, 0, 1, -0.415, 0.415, DR, { c: 0 }); }, grain), bosse = S.noeud((f) => f.cyl(1, 0.64, 0, 0, 0.4, 0.12, "#90683c", { n: 24, r2: 0.04 }), grain), ek = S.etq("", "0 kg", [0.68, 0.52, 0.46], { cote: "c", c: "v" }), abs = S.etq("", "pas de remorque", [0.65, 0.1, 0.2], { cote: "c" });
      S.zone([-0.3, 1.65, 0, 0.75, -0.5, 0.55], { clic: '[data-quoi="remorque"]', titre: "Une remorque arrive, ou repart avec sa charge" });
      const tas = S.noeud((f) => { f.cyl(1, 0.64, 0, 0, 0.5, 0.2, DR, { n: 26, r2: 0.03 }); f.cyl(1, 0.3, 0, 0.3, 0.2, 0.07, DR, { n: 18, r2: 0.02 }); }, Object.assign({ vis: false }, grain)), G = Array.from({ length: 26 }, (x, k) => S.noeud((f) => f.boite(-0.022, 0.022, -0.02, 0.02, -0.022, 0.022, k % 3 ? DR : "#a07544", { c: 0.004 }), { vis: false, ombre: false }));
      let xr = 0, la = false, coule = false, ybas = 0, tour = 0, prem = true;
      S.anime((d) => {
        xr = prem ? (la ? 0 : 5) : vers(xr, la ? 0 : 5, d, la ? 3.2 : 2); prem = false; for (const n of [rem]) { S.pose(n, xr, 0, 0); S.voir(n, xr < 4.6); } if (S.kc != null) { const h = 0.33 * c01(S.kc / 2000); charge.m[12] = xr; charge.k = ""; S.etirer(charge, 0.345, h); charge.vis = h > 0.003 && xr < 4.6; S.pose(bosse, xr, 0.34 + h, 0); S.voir(bosse, S.kc > 40 && xr < 4.6); } ek.p[0] = 0.68 + xr; ek.voir(la && xr < 1.5); abs.voir(!la && xr > 2.5);
        S.pose(vis, -2.1, YV, 0, -Q90, -tour * 2 * PI); S.pose(cible, -2.1, YV, 0, -Q90, -tour * 2 * PI);
        G.forEach((n, k) => { if (!coule) { S.voir(n, false); return; } const H = 0.8 - ybas, u = ((S.t * 1.15 + k / 26) % 1), y = 0.8 - H * u * u, a = (k * 2.4) % 6.28; S.voir(n, true); S.pose(n, 0.64 + 0.085 * Math.cos(a) * (0.5 + u), y, 0.085 * Math.sin(a) * (0.5 + u), a + S.t, k); });
      });
      return (e) => {
        const niv = c01(e.niv), y = YB + niv * (YT - 0.06 - YB), r = c01(e.r), t = !!e.tourne, ouvre = r > 0.04, kg = Math.round(Number(e.charge) || 0); la = !!e.remorque; tour = Number(e.tour) || 0; S.kc = kg;
        const hc = Math.min(y, YC) - YB, rh = r0 - 0.012 + (R - r0) * c01(hc / (YC - YB)); S.etirer(dc, YB, Math.max(0.001, hc)); { const s = hc / (YC - YB); dc.vis = niv > 0.002; void s; } S.etirer(dy, YC, Math.max(0, y - YC)); const kt = y.toFixed(3); if (dt.k !== kt) { dt.k = kt; const m = M4.pose(X, y, 0, 0, 0, 1, dt.m); m[0] = m[10] = rh; m[5] = rh; S.sale = true; } dt.vis = niv > 0.004;
        S.voir(gv, niv > 0.002 || t); S.pose(lame, 0.42 * r, 0, 0); coule = t && ouvre && niv > 0.001; ybas = la ? 0.36 + 0.33 * c01(kg / 2000) : 0.02; S.voir(tas, !!e.sol);
        if (dB) dB.on(niv >= 0.1); const n = e.tours || 0, tx = `${n} tour${n > 1 ? "s" : ""}`; if (dR) { dR.on(t && tour % 1 < 0.5); dR.e.dire(tx); } else tours.dire(tx); if (dF) dF.on(r <= 0.04); if (dO) dO.on(r >= 0.96); if (dM) dM.on(la);
        const q = Math.round(niv * 100) + " %"; if (en.q !== q) { en.q = q; en.e.firstChild.textContent = q; en.l = 0; S.sale = true; } ek.dire(kg.toLocaleString("fr-FR") + " kg"); em.dire(e.force ? "la vis force !" : "vis"); em.alerte(e.force); abs.dire(e.sol ? "la drêche tombe par terre !" : "pas de remorque"); abs.alerte(e.sol);
      };
    }
  };

  /* =====================================================================
     LA STATION DE POMPAGE DU LABO (SPBE-C), comme le vrai banc : le châssis jaune sur roulettes ; en haut, la cuve transparente en deux
     (le réservoir, le bassin de reprise) ; dessous, les vannes V1, V2, V3 qui tombent dans le puits d'exhaure ; en bas, les trois
     pompes ; derrière, les tuyaux qui remontent ; à droite, le coffret de confinement. 1 pixel du dessin = 1 cm.
     ===================================================================== */
  const TUYAU = "#262c32";
  // des tuyaux où l'on voit l'eau avancer quand elle coule ; L : une liste de tracés
  const conduite = (S, L, r, couleur) => { const n = S.noeud((f) => { for (const t of L) f.tuyau(t, r, couleur || TUYAU, { bout: 1, m: 0.35 }); }); n.coule = 0; S.anime((dt) => { if (!n.coule) return; n.d = (n.d + dt * n.coule) % 20; S.sale = true; }); return { n, on(v) { v = v ? 0.55 : 0; if (n.coule !== v) { n.coule = v; n.genre = v ? "flux" : ""; S.sale = true; } } }; };
  // un bac transparent : ses parois, ses arêtes, son eau ; niveau(fr) la fait monter
  function bac(S, x0, x1, y0, y1, z0, z1, sansGauche) {
    const e = 0.006; S.noeud((f) => { const o = { c: 0.001, m: 0.9 }, a = "#dbe8f1"; f.boite(x0, x1, y0, y0 + 0.012, z0, z1, a, o); for (const x of sansGauche ? [x1 - e] : [x0, x1 - e]) for (const z of [z0, z1 - e]) f.boite(x, x + e, y0, y1, z, z + e, a, o); for (const z of [z0, z1 - e]) f.boite(x0, x1, y1 - e, y1, z, z + e, a, o); for (const x of sansGauche ? [x1 - e] : [x0, x1 - e]) f.boite(x, x + e, y1 - e, y1, z0, z1, a, o); });
    const eau = S.noeud((f) => f.boite(x0 + 0.008, x1 - 0.008, 0, 1, z0 + 0.008, z1 - 0.008, C.eau, { c: 0, m: 0.6 }), { a: 0.6, ombre: false, genre: "eau", vis: false }); S.noeud((f) => { const o = { c: 0, m: 0.95 }; for (const x of sansGauche ? [x1 - 0.004] : [x0 + 0.002, x1 - 0.004]) f.boite(x, x + 0.002, y0, y1, z0, z1, C.verre, o); for (const z of [z0 + 0.002, z1 - 0.004]) f.boite(x0, x1, y0, y1, z, z + 0.002, C.verre, o); }, { a: 0.13, ombre: false });
    let fr = 0; S.anime((dt) => { if (fr > 0.002 && eau.agite) { eau.d = (eau.d + dt * 1.6) % 100; S.sale = true; } }); return { eau, y: () => y0 + 0.012 + fr * (y1 - y0 - 0.02), niveau(v, agite) { fr = c01(v); eau.agite = agite; S.etirer(eau, y0 + 0.012, fr * (y1 - y0 - 0.02)); } };
  }
  const jet = (S, x, z, r) => { const n = S.noeud((f) => f.cyl(1, x, 0, z, r, 1, "#7cc4f5", { n: 10, m: 0.8 }), { a: 0.72, ombre: false, vis: false }); return (v, y0, y1) => { if (v && y1 - y0 > 0.004) { S.etirer(n, y0, y1 - y0); S.voir(n, true); } else S.voir(n, false); }; };
  // une vanne quart de tour : le corps en laiton, la poignée rouge (le long du tuyau : ouverte)
  function vanne(S, x, y, z, r) { S.noeud((f) => { f.boule(x, y, z, r * 1.5, C.laiton, { m: 0.75 }); for (const s of [-1, 1]) f.cyl(1, x, y + s * r * 1.1, z, r * 1.35, s * r * 0.9, C.laiton, { n: 6, m: 0.7 }); f.cyl(2, x, y, z + r, r * 0.45, r * 1.5, C.laiton, { n: 10, m: 0.7 }); }); const l = S.noeud((f) => { f.boite(-0.012, 0.115, -0.011, 0.011, 0, 0.007, C.rouge, { c: 0.003, m: 0.3 }); f.boite(0.05, 0.12, -0.013, 0.013, -0.002, 0.011, C.rouge, { c: 0.005, m: 0.2 }); }); let a = 0, but = 0; S.anime((dt) => { a = vers(a, but, dt, 12); S.pose(l, x, y, z + r * 2.4, 0, a * Q90); }); return (o) => { but = o ? 1 : 0; }; }
  const clapet = (f, x, y, z, r) => { f.cyl(1, x, y - r * 1.8, z, r * 1.55, r * 3.6, C.laiton, { n: 16, m: 0.7 }); for (const s of [-1, 1]) f.cyl(1, x, y + s * r * 1.3, z, r * 1.85, s * r * 0.9, C.laiton, { n: 6, m: 0.7 }); f.prisme([[x - r * 0.8, y - r * 0.7], [x + r * 0.8, y - r * 0.7], [x, y + r * 0.8]], 2, z + r * 1.5, z + r * 1.62, C.noir); };
  // une pompe centrifuge couchée : aspiration à gauche, refoulement en haut, moteur à droite ; le manchon tourne avec elle
  function pompe(S, x, y, z, k) {
    S.noeud((f) => { const g = "#2f8f8a"; f.cyl(0, x - 0.045, y, z, 0.085 * k, 0.07, g, { n: 26, m: 0.35 }); f.cyl(0, x - 0.052, y, z, 0.062 * k, 0.09, g, { n: 24, m: 0.35 }); f.cyl(0, x - 0.09, y, z, 0.034 * k, 0.045, g, { n: 18, m: 0.35 }); f.cyl(1, x - 0.01, y + 0.05, z, 0.032 * k, 0.055 * k + 0.02, g, { n: 18, m: 0.35 }); f.boite(x - 0.05, x + 0.03, y - 0.12, y - 0.06, z - 0.05, z + 0.05, g, { c: 0.006, m: 0.3 }); moteur(f, x + 0.115, y, z, 0.066 * k, 0.17, -1, C.bleu); f.boite(x - 0.06, x + 0.3, y - 0.12, y - 0.108, z - 0.075, z + 0.075, C.gris, { c: 0.004, m: 0.4 }); f.boite(x + 0.13, x + 0.27, y - 0.11, y - 0.06, z - 0.045, z + 0.045, C.gris, { c: 0.004, m: 0.3 }); });
    const m = S.noeud((f) => { f.cyl(2, 0, 0, 0, 0.026, 0.05, C.fonce, { n: 14, m: 0.5 }); f.boite(-0.006, 0.006, -0.0285, 0.0285, 0.008, 0.042, C.orange, { c: 0.001 }); f.boite(-0.0285, 0.0285, -0.006, 0.006, 0.008, 0.042, C.orange, { c: 0.001 }); }); let a = 0, on = false; S.pose(m, x + 0.05, y, z, -Q90, 0); S.anime((dt) => { if (on) { a = (a + dt * 9) % (2 * PI); S.pose(m, x + 0.05, y, z, -Q90, a); } }); return (v) => { on = !!v; };
  }
  MODELES.spbe = {
    boite: [-1.95, 1.85, 0, 2.6, -0.3, 0.3], cadre: [-1.86, 1.78, 0.04, 2.46, -0.2, 0.2], az: -0.24, el: 0.22, marge: [0.05, 0.07],
    construire(S) {
      const p = S.P, T = (x, y, q) => [x / 100, (116 - y) / 100, 0.24 - q / 100], L = (...a) => a.map((q) => T(...q)), J = "#efb70e", B = "#ece4cf";
      atelier(S);
      S.noeud((f) => {
        const o = { c: 0.005, m: 0.2 }; for (const x of [-1.86, 1.72]) for (const z of [-0.24, 0.14]) f.boite(x, x + 0.06, 0.12, 1.02, z, z + 0.06, J, o); f.boite(0.54, 0.6, 0.16, 1.02, 0.14, 0.2, J, o); for (const z of [-0.24, 0.14]) f.boite(-1.8, 1.72, 0.12, 0.18, z, z + 0.06, J, o); for (const x of [-1.86, 1.72]) f.boite(x, x + 0.06, 0.12, 0.18, -0.18, 0.14, J, o);
        f.boite(-1.88, 1.8, 1, 1.06, -0.25, 0.21, J, o); for (const x of [-1.5, -0.7, 0.2]) f.boite(x, x + 0.05, 0.18, 0.24, -0.2, 0.16, J, o); f.boite(-1.74, 0.36, 0.24, 0.28, -0.13, 0.13, "#adb5bd", { c: 0.004, m: 0.5 });
        for (const x of [-1.83, 1.75]) for (const z of [-0.21, 0.17]) { f.cyl(0, x - 0.02, 0.05, z, 0.05, 0.04, C.noir, { n: 20 }); f.cyl(0, x - 0.022, 0.05, z, 0.02, 0.044, C.rouge, { n: 14, m: 0.3 }); f.boite(x - 0.028, x + 0.028, 0.06, 0.12, z - 0.02, z + 0.02, C.gris, { c: 0.004, m: 0.5 }); }
        f.boite(-1.74, 0.18, 1.06, 1.84, -0.225, -0.21, B, { c: 0.003, m: 0.1 }); f.boite(-1.74, 0.18, 1.82, 1.88, -0.19, 0.185, B, { c: 0.006, m: 0.15 }); for (const x of [-1.72, 0.12]) f.boite(x, x + 0.04, 1.06, 1.82, 0.13, 0.17, B, { c: 0.004, m: 0.15 });
        // les clapets, les deux brides de l'élément démontable, le manomètre
        const c = (x, y, q, r) => { const a = T(x, y, q); clapet(f, a[0], a[1], a[2], r); }; c(-150, 57, 22, 0.021); c(-100, 57, 22, 0.021); c(-4, 56, 22, 0.021); c(-100, 30, 34, 0.021);
        for (const y of [-4, -26]) for (const d of [0.012, -0.012]) { const a = T(-18, y, 34); f.cyl(1, a[0], a[1] + d - 0.005, a[2], 0.044, 0.01, C.alu, { n: 20, m: 0.6 }); } f.tuyau(L([-18, -5.5, 34], [-18, -24.5, 34]), 0.0215, "#8d99a5", { m: 0.6 });
        const m = T(-18, -50, 34); f.tuyau([m, [0.03, m[1], m[2]], [0.03, m[1], 0.045]], 0.009, C.laiton, { bout: 1, m: 0.7 }); f.cyl(2, 0.03, m[1], 0.045, 0.075, 0.028, C.noir, { n: 30, m: 0.4 }); f.cyl(2, 0.03, m[1], 0.073, 0.066, 0.002, C.blanc, { n: 30 }); for (let k = 0; k <= 8; k++) { const a = (-225 + k * 33.75) * (PI / 180); f.cyl(2, 0.03 - 0.054 * Math.cos(a + PI), m[1] - 0.054 * Math.sin(a), 0.075, 0.0035, 0.001, k > 6 ? C.rouge : C.noir, { n: 6 }); }
        for (const [x0, w, y] of [[-1.09, 0.16, 2.5], [-1.18, 0.16, 1.6]]) f.tuyau([[x0, y - 0.06, 0.02], [x0, y, 0.02], [x0 + w, y, 0.02], [x0 + w, y - 0.06, 0.02]], 0.008, C.alu, { bout: 1, m: 0.7 });   // les anses
        // le coffret de confinement : la façade, sa vitre, ses deux rangées de bornes ; le tapis noir devant
        f.boite(0.8, 1.74, 1.06, 2.4, -0.2, 0.05, "#ece6d6", { c: 0.012, m: 0.15 }); f.boite(0.78, 1.76, 1.06, 1.066, 0.05, 0.2, "#23282d", { c: 0.002 }); f.boite(1.74, 1.79, 2.2, 2.32, -0.1, -0.02, C.rouge, { c: 0.01, m: 0.3 }); f.cyl(2, 0.91, 2.28, 0.05, 0.058, 0.014, C.jaune, { n: 24 }); f.cyl(2, 0.91, 2.28, 0.064, 0.022, 0.02, C.noir, { n: 14 }); f.cyl(2, 0.91, 2.28, 0.08, 0.042, 0.024, C.rouge, { n: 22, m: 0.4, r2: 0.034 });
        f.boite(1.04, 1.6, 2.19, 2.36, 0.05, 0.055, C.blanc, { c: 0.003 }); for (const [x, c2] of [[1.14, "#e8590c"], [1.32, C.blanc], [1.5, C.vert]]) poussoir(f, x, 2.26, 0.055, 0.02, c2); f.boite(0.88, 1.66, 1.5, 2.12, 0.05, 0.054, "#46525f", { c: 0 }); for (const [a, b, c2, d] of [[0.86, 0.89, 1.48, 2.14], [1.65, 1.68, 1.48, 2.14], [0.86, 1.68, 1.48, 1.51], [0.86, 1.68, 2.11, 2.14]]) f.boite(a, b, c2, d, 0.05, 0.13, "#2b3a4d", { c: 0.004, m: 0.35 });
        [2.02, 1.86, 1.7, 1.57].forEach((y, r) => { f.boite(0.91, 1.63, y - 0.01, y + 0.01, 0.054, 0.066, C.alu, { c: 0.001, m: 0.6 }); for (let i = 0; i < [5, 4, 4, 5][r]; i++) { const w = r === 1 && i === 1 ? 0.24 : 0.09, x = 0.94 + i * 0.13 + (r === 1 && i > 1 ? 0.13 : 0); f.boite(x, x + w, y - 0.05, y + 0.05, 0.06, 0.105, r === 1 && i === 1 ? "#dfe5ea" : i % 2 ? "#eef1f3" : "#d5dbe0", { c: 0.004, m: 0.15 }); f.boite(x + w * 0.3, x + w * 0.7, y - 0.014, y + 0.014, 0.105, 0.112, r === 1 && i === 1 ? "#3a7a5a" : i % 3 ? C.noir : C.bleu, { c: 0.002 }); } });
        for (let i = 0; i < 6; i++) { f.cyl(2, 0.92 + i * 0.142, 1.38, 0.05, 0.027, 0.02, C.vert, { n: 18, m: 0.3 }); f.cyl(2, 0.92 + i * 0.142, 1.24, 0.05, 0.027, 0.02, C.noir, { n: 18, m: 0.3 }); }
        f.tuyau(L([-160, 10, 18], [-160, 32, 18]), 0.02, TUYAU, { m: 0.35 });
      });
      S.noeud((f) => f.boite(0.89, 1.65, 1.51, 2.11, 0.118, 0.121, C.verre, { c: 0, m: 0.95 }), { a: 0.14, ombre: false });
      vanne(S, ...T(-160, 24, 18), 0.02)(false);
      const aig = S.noeud((f) => { f.boite(-0.012, 0.05, -0.0028, 0.0028, 0, 0.002, C.rouge, { c: 0 }); f.cyl(2, 0, 0, 0, 0.007, 0.004, C.noir, { n: 10 }); }, { ombre: false }); let va = 0, ba = 0; S.anime((dt) => { va = vers(va, ba, dt, 6); S.pose(aig, 0.03, 1.66, 0.0765, 0, ((225 - 270 * va) * PI) / 180); });
      // les tuyaux : l'eau y avance quand elle coule
      const Y = { a23: conduite(S, [L([-40, -72, 38], [-40, 94, 38], [-164, 94, 38], [-164, 94, 22], [-164, 76, 22], [-159, 76, 22]), L([-114, 94, 38], [-114, 94, 22], [-114, 76, 22], [-109, 76, 22])], 0.02), p12: conduite(S, [L([-100, 48, 22], [-100, 42, 34], [-100, -122, 34], [-114, -122, 18], [-114, -88, 18])], 0.02), p0: conduite(S, [L([-5, 62, 22], [-5, 46, 22], [-18, 40, 34], [-18, -122, 34], [-32, -122, 18], [-32, -88, 18])], 0.02), p0a: conduite(S, [L([-56, 10, 22], [-56, 76, 22], [-13, 76, 22])], 0.02), p1: conduite(S, [L([-151, 62, 22], [-151, 48, 22], [-100, 48, 22])], 0.02), p2: conduite(S, [L([-101, 62, 22], [-101, 48, 22])], 0.02) };
      const VA = [["v1", -160], ["v2", -120], ["v3", -60]].map(([k, x], i) => { const a = T(x, -53, 16), t = conduite(S, [L([x, -66, 16], [x, -40, 16])], 0.018), v = vanne(S, a[0], a[1], a[2], 0.02), j = jet(S, a[0], a[2], 0.012), e = S.etq("V" + (i + 1), "", [a[0] - 0.03, a[1], a[2] + 0.03], { cote: "g", c: "act", pt: 1 }); S.zone([a[0] - 0.09, a[0] + 0.13, a[1] - 0.09, a[1] + 0.13, a[2] - 0.05, a[2] + 0.1], { clic: `[data-quoi="vanne"][data-v="${k}"]`, titre: `Ouvrir ou fermer ${"V" + (i + 1)}` }); return { k, t, v, j, e }; });
      const puits = bac(S, -1.68, -0.5, 1.06, 1.56, -0.04, 0.16), res = bac(S, -1.68, -0.78, 1.88, 2.44, -0.16, 0.16), bas = bac(S, -0.78, 0.12, 1.88, 2.44, -0.16, 0.16, true);
      // les électrodes des relais de niveau : leur pointe s'allume dans l'eau
      const EL = [["rh", "NRH", -1.62, "res", 0.8, "g"], ["ri", "NRI", -1.55, "res", 0.5, "g"], ["rb", "NRB", -1.48, "res", 0.2, "g"], ["bb", "NBB", 0, "bassin", 0.2, "d"], ["bh", "NBH", 0.07, "bassin", 0.8, "d"]].map(([k, nom, x, c, h, cote]) => { const y = 1.892 + h * 0.54; S.noeud((f) => { f.cyl(1, x, y, 0.1, 0.0055, 2.46 - y, "#e4e9ed", { n: 8, m: 0.9 }); f.cyl(1, x, 2.44, 0.1, 0.016, 0.05, C.noir, { n: 12 }); }); return { c, h, l: S.lampe((f) => f.boule(x, y, 0.1, 0.012, "#7d8790", { n: 10 }), "#35e06a"), e: S.etq(nom, "", [x, y, 0.11], { cote, pt: 1 }) }; });
      S.noeud((f) => { f.boite(-1.66, -1.44, 2.44, 2.452, 0.08, 0.12, C.blanc, { c: 0.002 }); f.boite(-0.04, 0.11, 2.44, 2.452, 0.08, 0.12, C.blanc, { c: 0.002 }); });
      const PO = [["P1", -4, net(p.pompe1)], ["P2", -150, net(p.pompe2)], ["P3", -100, net(p.pompe3)]].map(([nom, x, ref]) => { const a = T(x, 76, 22); return { t: pompe(S, a[0], a[1], a[2], 1), e: S.etq(nom, ref, [a[0] + 0.08, 0.26, 0.13], { cote: "b", pt: 1 }), ref }; });
      const er = S.etq("0 %", "réservoir", [-1.23, 2.44, 0.16], { cote: "h" }), eb = S.etq("0 %", "bassin", [-0.33, 2.44, 0.16], { cote: "h" }), ep = S.etq("0 %", "puits d'exhaure", [-1.02, 1.3, 0.16], { cote: "c" }), jb = jet(S, -0.32, 0.06, 0.012), jr = jet(S, -1.14, 0.06, 0.012), nappe = S.noeud((f) => f.boite(-0.76, 0.1, 1.07, 2.44, 0.164, 0.172, "#7cc4f5", { c: 0, m: 0.9 }), { a: 0.5, vis: false, ombre: false });
      for (const [t, x, y, q, c] of [["C1", -4, 56, 22, "d"], ["C2", -150, 57, 22, "g"], ["C3", -100, 57, 22, "d"], ["C4", -100, 30, 34, "g"], ["V4", -160, 24, 18, "g"]]) S.etq(t, "", T(x, y, q), { n: 2, cote: c }); S.etq("", "manomètre", [0.1, 1.66, 0.07], { n: 2, cote: "d" }); S.etq("", "élément démontable", [-0.16, 1.31, -0.08], { n: 2, cote: "d" });
      const env = S.etq("", "une pompe tourne à l'envers !", [-0.7, 0.62, 0.13], { cote: "c", c: "ko" }); env.cache = true;
      const pc = (t, v) => { const q = Math.round(c01(v) * 100) + " %"; if (t.q !== q) { t.q = q; t.e.firstChild.textContent = q; t.l = 0; S.sale = true; } };
      return (e) => {
        const N = { puits: c01(e.puits), bassin: c01(e.bassin), res: c01(e.res) }, P = e.pompes || [], O = { v1: !!e.v1, v2: !!e.v2, v3: !!e.v3 }, sec = e.aSec || [], p23 = !!(P[1] || P[2]), jp = !!P[0] && !sec[0], jq = p23 && !((sec[1] || !P[1]) && (sec[2] || !P[2]));
        const co = { v1: O.v1 && N.res > 0.002, v2: O.v2 && N.res > 0.002, v3: O.v3 && N.bassin > 0.002 }; puits.niveau(N.puits, co.v1 || co.v2 || co.v3); res.niveau(N.res, jq); bas.niveau(N.bassin, jp); pc(er, N.res); pc(eb, N.bassin); pc(ep, N.puits);
        for (const q of EL) { const v = N[q.c] >= q.h; S.allumer(q.l, v); q.e.on(v); } PO.forEach((q, k) => { q.t(P[k]); q.e.on(P[k]); q.e.dire(sec[k] ? "à sec !" : q.ref); q.e.alerte(sec[k]); }); env.voir(e.envers);
        Y.p0.on(P[0]); Y.p0a.on(P[0]); Y.p1.on(P[1]); Y.p2.on(P[2]); Y.a23.on(p23); Y.p12.on(p23); jb(jp, bas.y(), 2.04); jr(jq, res.y(), 2.04); for (const v of VA) { v.v(O[v.k]); v.e.on(O[v.k]); v.t.on(co[v.k]); v.j(co[v.k], puits.y(), 1.56); }
        ba = P[0] ? (sec[0] ? 0.08 : 0.62) : 0; S.voir(nappe, !!e.deborde); eb.dire(e.deborde ? "le bassin déborde !" : "bassin"); eb.alerte(e.deborde);
      };
    }
  };

  /* =====================================================================
     LA STATION DE POMPAGE À TROIS POMPES (l'exemple « Station de pompage » et son défi) : trois pompes verticales côte à côte, la bâche
     transparente et ses quatre électrodes, la sortie d'eau réglable
     ===================================================================== */
  MODELES.station = {
    boite: [-1.6, 0.75, 0, 1.95, -0.6, 0.6], cadre: [-1.42, 0.62, 0, 1.8, -0.5, 0.5], az: 0.34, el: 0.26, marge: [0.12, 0.05],
    construire(S) {
      const p = S.P, ZP = [0.36, 0, -0.36], XA = -1.26, XR = -0.72, YT = 0.2; atelier(S);
      S.noeud((f) => {
        f.boite(-1.42, -0.58, 0, 0.05, -0.56, 0.56, "#9aa4ae", { c: 0.006, m: 0.35 }); f.boite(-0.44, 0.44, 0.3, 0.34, -0.26, 0.26, "#aeb7bf", { c: 0.006, m: 0.4 }); for (const x of [-0.38, 0.38]) for (const z of [-0.2, 0.2]) { f.boite(x - 0.025, x + 0.025, 0, 0.3, z - 0.025, z + 0.025, C.gris, { c: 0.004, m: 0.4 }); f.boite(x - 0.05, x + 0.05, 0, 0.012, z - 0.05, z + 0.05, C.gris, { c: 0.003 }); }
        for (const x of [XA, XR]) for (const z of [-0.5, 0.5]) f.boite(x - 0.02, x + 0.02, 0.05, YT - 0.04, z - 0.02, z + 0.02, C.gris, { c: 0.004, m: 0.4 }); f.boite(-0.15, 0.3, 1.52, 1.54, -0.05, 0.05, C.blanc, { c: 0.003 });
        ZP.forEach((z, k) => { if (!net(p["pompe" + (k + 1)])) return; f.boite(-1.1, -0.9, 0.05, 0.075, z - 0.09, z + 0.09, C.fonce, { c: 0.004, m: 0.3 }); f.cyl(1, -1, 0.075, z, 0.07, 0.2, "#2f8f8a", { n: 24, m: 0.35 }); f.cyl(1, -1, 0.275, z, 0.052, 0.3, "#d5dce2", { n: 24, m: 0.85 }); f.cyl(1, -1, 0.575, z, 0.066, 0.03, "#2f8f8a", { n: 24, m: 0.35 }); for (const s of [-1, 1]) f.boite(-1 + s * 0.045 - 0.01, -1 + s * 0.045 + 0.01, 0.6, 0.69, z - 0.03, z + 0.03, "#2f8f8a", { c: 0.003, m: 0.3 }); f.cyl(1, -1, 0.68, z, 0.066, 0.02, "#2f8f8a", { n: 24, m: 0.35 }); moteurDebout(f, -1, 0.7, z, 0.074, 0.24, C.bleu); });
      });
      const PO = ZP.map((z, k) => { const ref = net(p["pompe" + (k + 1)]); if (!ref) return null; const a = conduite(S, [[[XA, YT, z], [-1.06, YT, z]]], 0.024, "#3a6ea5"), b = conduite(S, [[[-0.94, YT, z], [XR, YT, z]]], 0.024, "#3a6ea5"), m = S.noeud((f) => { f.cyl(1, 0, 0, 0, 0.022, 0.075, C.fonce, { n: 14, m: 0.5 }); for (const s of [-1, 1]) f.boite(...bord(s * 0.02, s * 0.027), 0.01, 0.065, -0.007, 0.007, C.orange, { c: 0.001 }); }); let t = 0, on = false; S.pose(m, -1, 0.605, z, 0, 0); S.anime((dt) => { if (on) { t = (t + dt * 9) % (2 * PI); S.pose(m, -1, 0.605, z, t, 0); } }); return { on(v) { on = !!v; a.on(v); b.on(v); }, e: S.etq(ref, "P" + (k + 1), [-1, 0.98, z], { cote: "h", pt: 1 }) }; });
      const asp = conduite(S, [[[XA, YT, -0.62], [XA, YT, 0.5]]], 0.036, "#3a6ea5"), ref = conduite(S, [[[XR, YT, 0.5], [XR, YT, -0.44], [XR, 1.7, -0.44], [-0.3, 1.7, -0.44], [-0.3, 1.7, 0], [-0.3, 1.5, 0]]], 0.03, "#3a6ea5");
      const cuve = bac(S, -0.4, 0.4, 0.34, 1.52, -0.22, 0.22), H = 1.16, jr = jet(S, -0.3, 0, 0.02), js = jet(S, 0, 0, 0.012), ouv = vanne(S, 0, 0.24, 0, 0.022); S.noeud((f) => f.tuyau([[0, 0.34, 0], [0, 0.17, 0]], 0.022, "#3a6ea5", { m: 0.35 }));
      const EL = [["tbas", 0.1, "très bas"], ["bas", 0.3, "bas"], ["haut", 0.7, "haut"], ["thaut", 0.9, "très haut"]].map(([k, h, mot], j) => { const r = net(p[k]); if (!r) return null; const x = -0.06 + j * 0.095, y = 0.352 + h * H; S.noeud((f) => { f.cyl(1, x, y, 0, 0.007, 1.54 - y, "#e4e9ed", { n: 8, m: 0.9 }); f.cyl(1, x, 1.54, 0, 0.018, 0.05, C.noir, { n: 12 }); }); const l = S.lampe((f) => f.boule(x, y, 0, 0.016, "#7d8790", { n: 10 }), "#35e06a"), e = S.etq(r, mot, [x, y, 0], { cote: "d", pt: 1 }); return (v) => { S.allumer(l, v); e.on(v); }; });
      const en = S.etq("0 %", "", [-0.2, 0.62, 0.22], { cote: "c", c: "v" }), es = S.etq("", "sortie 0 %", [0.02, 0.16, 0.04], { cote: "d" }), nappe = S.noeud((f) => { f.boite(-0.4, 0.4, 0.3, 1.52, 0.224, 0.232, "#7cc4f5", { c: 0, m: 0.9 }); f.boite(0.404, 0.412, 0.3, 1.52, -0.22, 0.22, "#7cc4f5", { c: 0, m: 0.9 }); }, { a: 0.5, vis: false, ombre: false }); S.etq("", "aspiration", [XA, YT, 0.5], { n: 2, cote: "b" });
      return (e) => {
        const niv = c01(e.niv), P = e.pompes || [], m = P.some(Boolean), sort = (e.conso || 0) > 0 && niv > 0.001; cuve.niveau(niv, m || sort); PO.forEach((q, k) => { if (!q) return; q.on(P[k]); q.e.on(P[k]); }); asp.on(m); ref.on(m); jr(m, cuve.y(), 1.5); js(sort, 0.01, 0.17); ouv((e.conso || 0) > 0);
        (e.cn || []).forEach((v, j) => { if (EL[j]) EL[j](v); }); const q = Math.round(niv * 100) + " %"; if (en.q !== q) { en.q = q; en.e.firstChild.textContent = q; en.l = 0; S.sale = true; } en.dire(e.deborde ? "la bâche déborde !" : e.vide ? "vide" : ""); en.alerte(e.deborde || e.vide); es.dire("sortie " + Math.round((e.conso || 0) * 100) + " %"); S.voir(nappe, !!e.deborde);
      };
    }
  };

  /* =====================================================================
     L'IMAGE : une seule pour toute la page (le navigateur en limite le nombre), l'œil, les gestes, les étiquettes
     ===================================================================== */
  let V = null, cv = null, mort = false, vie = null;
  function vue() {
    if (mort) return null; if (V) return V;
    cv = document.createElement("canvas"); cv.className = "m3-cv"; cv.tabIndex = 0; try { V = new G3.Vue(cv, { ratio: 2 }); } catch (e) { V = null; }
    if (!V || !V.gl) { V = null; mort = true; return null; } brancher(); return V;
  }
  const nuit = () => { const t = document.documentElement.dataset.theme; return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; };
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };

  function ouvrir(zone, o) {
    fermer(); const mo = MODELES[o.pc.type]; if (!mo || !vue()) return null;
    V.vider(); const S = new Scene(V, o), etq = el("div", "m3-etq"); etq.setAttribute("aria-hidden", "true"); etq.innerHTML = '<svg><path/></svg>';
    vie = { S, mo, zone, etq, trait: etq.querySelector("path"), cam: new G3.Camera({ min: 0.5, max: 40, bord: 12 }), der: 0, avant: 0, raf: 0, geste: null, doigts: new Map(), pret: false };
    let maj; try { maj = mo.construire(S); } catch (e) { console.error(e); vie = null; V.vider(); return null; }
    const b = mo.boite; V.eclairer([(b[0] + b[1]) / 2, 0.3, (b[4] + b[5]) / 2], Math.max(1.6, Math.hypot(b[1] - b[0], b[3] - b[2], b[5] - b[4]) * 0.56)); const n = nuit(); V.fond = lin(n ? "#4c5966" : mo.ciel || "#cdd7e1"); V.jour = n ? 0.8 : 1;
    zone.appendChild(cv); zone.appendChild(etq); for (const t of S.E) etq.appendChild(t.e); const cde = mo.commandes ? mo.commandes(S) : []; if (cde.length) { const z = el("div", "m3-cmd"); for (const [txt, titre, sel] of cde) { const q = el("button", ""); q.type = "button"; q.textContent = txt; q.title = titre; q.onclick = () => o.clic(sel); z.appendChild(q); } zone.appendChild(z); vie.cmd = z; } cv.setAttribute("aria-label", o.titre || "La machine en 3D"); cv.setAttribute("role", "img"); oeil("3d", true); vie.raf = requestAnimationFrame(boucle);
    return { maj(e, E) { if (!vie || vie.S !== S) return; S.dernier = E || {}; maj(e, E || {}); for (const f of S.feux) S.allumer(f.n, S.alim(f.ref)); for (const t of S.E) if (t.lampe) t.on(S.alim(t.lampe)); }, fermer() { if (vie && vie.S === S) fermer(); }, redim() { S.sale = true; if (vie && !vie.touche) oeil("3d", true); }, oeil, _S: S };
  }
  function fermer() { if (!vie) return; const v = vie; vie = null; cancelAnimationFrame(v.raf); v.etq.remove(); if (v.cmd) v.cmd.remove(); if (cv.parentNode) cv.remove(); cv.title = ""; V.vider(); }

  function boucle(ts) {
    if (!vie) return; const v = vie, S = v.S; v.raf = requestAnimationFrame(boucle); const dt = Math.min(0.1, Math.max(0, (ts - (v.der || ts)) / 1000)); v.der = ts; if (document.hidden || !cv.clientWidth) return;
    S.t += dt; for (const f of S.A) f(dt); if (v.cam.avancer(dt)) S.sale = true; if (v.w !== cv.clientWidth || v.h !== cv.clientHeight) { v.w = cv.clientWidth; v.h = cv.clientHeight; S.sale = true; if (!v.touche) oeil("3d", true); }
    if (V.tropLent) { V.tropLent = false; V.lent = 0; if (S.o.tropLent) { S.o.tropLent(); return; } }
    if (!S.sale) { v.avant = 0; return; } S.sale = false; V.dessiner(v.cam); placer(); V.rythme(ts - (v.avant || ts)); v.avant = ts;
  }

  /* ---------- l'œil ---------- */
  // à quelle distance se mettre pour voir toute la machine, avec un peu de place autour pour les étiquettes
  function reculer(b, az, el, mx, my) {
    const cam = new G3.Camera({ min: 0.2, max: 60, bord: 40 }), asp = Math.max(0.3, cv.clientWidth / Math.max(1, cv.clientHeight)), c = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2]; Object.assign(cam, { c: c.slice(), az, el }); let a = 0.4, z = 45;
    const tient = (d) => { cam.d = d; cam.c = c.slice(); cam.matrice(asp); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let k = 0; k < 8; k++) { const q = cam.ecran([b[k & 1], b[2 + ((k >> 1) & 1)], b[4 + ((k >> 2) & 1)]]); if (!q) return false; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } cam.ec = [(x0 + x1) / 2 - 0.5, (y0 + y1) / 2 - 0.5]; return x1 - x0 < 1 - 2 * mx && y1 - y0 < 1 - 2 * my; };
    for (let k = 0; k < 22; k++) { const m = (a + z) / 2; if (tient(m)) z = m; else a = m; } tient(z); cam.asp = asp; cam.glisser(cam.ec[0] * asp * -1, 0); const dy = cam.ec[1] * 2 * Math.tan(cam.angleV(asp) / 2) * z; return { c: [cam.c[0], Math.max(0, c[1] - dy * Math.cos(el)), cam.c[2]], d: z };
  }
  function oeil(quoi, vite) {
    if (!vie) return; const { mo, S, cam } = vie, m = mo.marge || [0.1, 0.05]; if (quoi === "plus" || quoi === "moins") { cam.zoomer(quoi === "plus" ? 0.8 : 1.25); vie.touche = true; S.sale = true; return; } if (!cv.clientWidth) return;
    const [az, e] = quoi === "face" ? [0, 0.12] : quoi === "haut" ? [0, 1.5] : [mo.az, mo.el], r = reculer(mo.cadre || mo.boite, az, e, m[0], m[1]); vie.touche = quoi !== "3d"; cam.aller({ c: r.c, d: r.d, az, el: e }, vite || calme); S.sale = true;
  }

  /* ---------- les gestes ---------- */
  const point = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  function viser(x, y, doigt) {                                                  // la zone touchée ; au doigt, un peu à côté compte aussi
    if (!vie) return null; const E = doigt ? 14 : 5, L = [[0, 0], [E, 0], [-E, 0], [0, E], [0, -E]]; for (const [dx, dy] of L) { const R = vie.cam.rayon(x + dx / cv.clientWidth, y + dy / cv.clientHeight); let best = null; for (const z of vie.S.Z) { if (z.cache) continue; const d = G3.toucher(R, z.b); if (d != null && (!best || d < best.d)) best = { d, z }; } if (best) return best.z; } return null;
  }
  function brancher() {
    cv.addEventListener("contextmenu", (e) => e.preventDefault());
    cv.addEventListener("pointerdown", (e) => {
      if (!vie) return; const v = vie, D = v.doigts, [x, y] = point(e); D.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (z) { void z; } cv.focus({ preventScroll: true });
      if (D.size === 2) { finir(); const [a, b] = [...D.values()]; v.geste = { k: "deux", l: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; } if (D.size > 2) return;
      const z = e.button === 0 ? viser(x, y, e.pointerType !== "mouse") : null; if (z && z.tenir) { v.geste = { k: "tenir", ref: z.tenir }; v.S.o.tenir(z.tenir); return; }
      v.geste = { k: e.button === 2 || e.button === 1 || e.shiftKey ? "glisse" : "tourne", x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, z }; cv.classList.add("tourne");
    });
    cv.addEventListener("pointermove", (e) => {
      if (!vie) return; const v = vie, D = v.doigts, g = v.geste, h = cv.clientHeight; if (!D.has(e.pointerId)) { if (e.pointerType === "mouse") { const z = viser(...point(e)); cv.classList.toggle("main", !!z); const t = z ? z.titre || "" : ""; if (cv.title !== t) cv.title = t; } return; } D.set(e.pointerId, [e.clientX, e.clientY]); if (!g || g.k === "tenir") return; v.touche = true; v.S.sale = true;
      if (g.k === "deux" && D.size >= 2) { const [a, b] = [...D.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (l > 10) v.cam.zoomer(g.l / l); v.cam.glisser((m[0] - g.m[0]) / h, (m[1] - g.m[1]) / h); g.l = l; g.m = m; return; }
      if (g.k === "tourne") v.cam.tourner(((e.clientX - g.x) / h) * 3, ((e.clientY - g.y) / h) * 2.2); if (g.k === "glisse") v.cam.glisser((e.clientX - g.x) / h, (e.clientY - g.y) / h); g.x = e.clientX; g.y = e.clientY;
    });
    const finir = () => { const g = vie && vie.geste; if (!g) return; vie.geste = null; cv.classList.remove("tourne"); if (g.k === "tenir") vie.S.o.lacher(g.ref); };
    const fin = (e) => { if (!vie) return; vie.doigts.delete(e.pointerId); const g = vie.geste; if (!g) return; const clic = e.type === "pointerup" && g.z && g.z.clic && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 7; const S = vie.S; finir(); if (clic) S.o.clic(g.z.clic); };
    for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) cv.addEventListener(t, fin);
    // la molette zoome si l'image a été touchée, ou en grand ; sinon elle fait défiler la page, comme partout
    cv.addEventListener("wheel", (e) => { if (!vie || !(document.activeElement === cv || document.body.classList.contains("ma-grand"))) return; e.preventDefault(); vie.cam.zoomer(Math.exp(Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 16 : 1))) * 0.0022)); vie.touche = true; vie.S.sale = true; }, { passive: false });
    cv.addEventListener("keydown", (e) => { if (!vie) return; const c = vie.cam, k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.09], ArrowDown: [0, -0.09] }[e.key]; if (k) c.tourner(k[0], k[1]); else if (e.key === "+" || e.key === "=") c.zoomer(0.88); else if (e.key === "-") c.zoomer(1.14); else return; e.preventDefault(); e.stopPropagation(); vie.touche = true; vie.S.sale = true; });
  }

  /* ---------- les étiquettes : à côté de ce qu'elles nomment, reliées par un trait, sans se couvrir ---------- */
  // les places déjà prises par les boutons posés sur l'image (mesurées une fois par taille)
  function pris0() {
    const v = vie, k = cv.clientWidth + "x" + cv.clientHeight; if (v.kp !== k) { v.kp = k; const r = cv.getBoundingClientRect(); v.boutons = [...v.zone.parentNode.querySelectorAll(".m3-mode, .m3-oeil, .m3-cmd")].map((e) => { const b = e.getBoundingClientRect(); return { x: b.left - r.left - 3, y: b.top - r.top - 3, l: b.width + 6, h: b.height + 6 }; }).filter((b) => b.l > 6); } return v.boutons.slice();
  }
  function placer() {
    const v = vie, W = cv.clientWidth, H = cv.clientHeight, grand = W >= 640, b = v.mo.boite, mi = v.cam.ecran([(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (b[4] + b[5]) / 2]), cx = mi ? mi[0] * W : W / 2, L = [], P = pris0(), pris = (t) => P.find((o) => t.x < o.x + o.l && t.x + t.l > o.x && t.y < o.y + o.h && t.y + t.h > o.y);
    for (const t of v.S.E) {
      const q = t.cache || (t.n > 1 && !grand) ? null : v.cam.ecran(t.p); if (!q || q[0] < -0.02 || q[0] > 1.02 || q[1] < -0.02 || q[1] > 1.02) { if (t.vu !== false) { t.vu = false; t.e.style.visibility = "hidden"; } continue; } if (t.vu !== true) { t.vu = true; t.e.style.visibility = ""; }
      if (!t.l) { t.l = t.e.offsetWidth; t.h = t.e.offsetHeight; } t.ax = q[0] * W; t.ay = q[1] * H; const c = t.cote || (t.ax < cx ? "g" : "d"), ec = 13; t.x = c === "h" || c === "b" || c === "c" ? t.ax - t.l / 2 : c === "g" ? t.ax - ec - t.l : t.ax + ec; t.y = c === "h" ? t.ay - t.h - 9 : c === "b" ? t.ay + 8 : t.ay - t.h / 2; t.x = Math.max(3, Math.min(W - t.l - 3, t.x)); t.y = Math.max(3, Math.min(H - t.h - 3, t.y)); L.push(t);
    }
    L.sort((x, y) => x.y - y.y); for (const t of L) { const y0 = t.y; let o; for (let k = 0; k < 14 && (o = pris(t)); k++) t.y = o.y + o.h + 2; if (t.y > H - t.h - 2) { t.y = y0; for (let k = 0; k < 14 && (o = pris(t)); k++) t.y = o.y - t.h - 2; if (t.y < 2) t.y = y0; } P.push(t); }
    let d = ""; for (const t of L) { t.e.style.transform = `translate(${Math.round(t.x)}px,${Math.round(t.y)}px)`; const x = Math.max(t.x, Math.min(t.x + t.l, t.ax)), y = Math.max(t.y, Math.min(t.y + t.h, t.ay)); if (Math.hypot(x - t.ax, y - t.ay) > 5) d += `M${t.ax.toFixed(1)} ${t.ay.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`; } v.trait.setAttribute("d", d);
  }

  window.SchemasMachine3D = { types: Object.keys(MODELES), a: (type) => !!MODELES[type] && !mort, ouvrir, fermer, oeil, _test: { MODELES, get vie() { return vie; }, get V() { return V; } } };
})();
