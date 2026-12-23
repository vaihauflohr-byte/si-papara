/* =====================================================================
   SI Papara — modèle multiphysique : la bibliothèque de composants (22 décembre 2026)
   Une entrée par composant :
     nom, court, cat (rayon de la palette), dit(p) : la valeur écrite sous l'image, loi : ses équations, quoi : une phrase
     ports : { nom: { d: domaine, c: "g" | "d" | "h" | "b" (côté), n: son nom, libre: 1 (peut rester en l'air), deux: 1 (se relie à gauche et à droite), sens/z: pour un signal } }
     par : [{ id, nom, u, v, aide, choix, doute(v, p) → phrase si la valeur est peu plausible }]   (valeurs dans l'unité affichée)
     z : le domaine de chaque inconnue interne ; f(C) : les équations (voir calcul.js) ; init, debut, apres, instants, cumul
     mes : ce que le bloc sait dire en plus de ses liens : [{ nom, u, y(R, K) → une courbe }]
   ===================================================================== */
(function (SIP) {
"use strict";
const MP = (SIP.MP = SIP.MP || {}), L = (MP.lib = MP.lib || {}), G = 9.81, RHO = 1000, TA = 20;
/* les domaines : l'effort, le flux, leurs unités ; niveau : lequel des deux est commun à tout le nœud */
MP.DOM = {
  el: { nom: "électricité", eff: "Tension", flux: "Courant", e: "U", f: "I", ue: "V", uf: "A", niv: "e", ke: 1, kf: 1 },
  ro: { nom: "rotation", eff: "Couple", flux: "Vitesse angulaire", e: "C", f: "ω", ue: "N·m", uf: "rad/s", niv: "f", ke: 1, kf: 1 },
  tr: { nom: "translation", eff: "Force", flux: "Vitesse", e: "F", f: "v", ue: "N", uf: "m/s", niv: "f", ke: 1, kf: 1 },
  th: { nom: "chaleur", eff: "Température", flux: "Flux thermique", e: "T", f: "Φ", ue: "°C", uf: "W", niv: "e", ke: 1, kf: 1 },
  hy: { nom: "eau", eff: "Pression", flux: "Débit", e: "p", f: "Q", ue: "bar", uf: "m³/h", niv: "e", ke: 1e-5, kf: 3600 },
  si: { nom: "information", eff: "Signal", flux: "", e: "s", f: "", ue: "", uf: "", niv: "e", ke: 1, kf: 1 }
};
MP.CATS = [["alim", "Alimenter"], ["mod", "Moduler"], ["conv", "Convertir"], ["trans", "Transmettre"], ["agir", "Agir"], ["chal", "Chauffer"], ["eau", "Pomper"], ["cmd", "Commander"], ["mes", "Mesurer"]];

/* ---------- petits outils ---------- */
const sec = (v, e) => Math.tanh(v / e), VR = 0.05, VT = 0.004, borne = (v, a, b) => (v < a ? a : v > b ? b : v);
const El = (c, n, o) => Object.assign({ d: "el", c, n }, o), Ro = (c, n, o) => Object.assign({ d: "ro", c, n }, o), Tr = (c, n, o) => Object.assign({ d: "tr", c, n }, o), Th = (c, n, o) => Object.assign({ d: "th", c, n }, o), Hy = (c, n, o) => Object.assign({ d: "hy", c, n }, o);
const En = (c, n) => ({ d: "si", c, n, sens: "in" }), So = (c, n, z) => ({ d: "si", c, n, sens: "out", z });
const X = (R, K, k) => R.x[K.z0 + k], niv = (R, K, k) => (K.n[k] >= 0 ? R.x[K.n[k]] : null), carte = (n, f) => { const r = new Float64Array(n); for (let j = 0; j < n; j++) r[j] = f(j); return r; };
// les dessins : 72 × 48, centrés en 0 ; i1 fond clair, i2 encre, i3 papier, i4 couleur du rayon, il trait, ig trait épais, ik et ikg : les mêmes, toujours sombres (sur un fond clair)
const D = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""} class="${c}"/>`, O = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`, P = (d, c) => `<path d="${d}" class="${c || "il"}"/>`, Tx = (x, y, t, s, c) => `<text x="${x}" y="${y}" font-size="${s || 13}" text-anchor="middle" class="${c || "it"}">${t}</text>`;
const roue = (x, y, r, n, c, a0) => { let d = ""; for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n + (a0 || 0), p = (2 * Math.PI) / n; [[-0.26, r - 2.4], [-0.15, r + 2.2], [0.15, r + 2.2], [0.26, r - 2.4]].forEach(([k, q], j) => { d += (i || j ? "L" : "M") + (x + q * Math.cos(a + k * p)).toFixed(1) + " " + (y + q * Math.sin(a + k * p)).toFixed(1); }); } return P(d + "Z", c); };
const cadran = (t, c) => O(0, 0, 19, "i3") + P("M-12.500 8A15 15 0 1 1 12.500 8", "ik") + P("M0 2L9 -8", "ikg") + O(0, 2, 2.6, "i2") + Tx(0, 15, t, 9.5, c);

/* =================================================================== ALIMENTER */
L.batterie = {
  nom: "Batterie", cat: "alim", ports: { s: El("d", "bornes") }, dit: (p) => `${MP.court(p.E)} V`, quoi: "Elle stocke l'énergie. Sa tension baisse un peu quand elle débite, à cause de sa résistance interne. Pleine, elle ne prend plus rien.", loi: "U = E − r·I",
  par: [{ id: "E", nom: "Tension à vide", u: "V", v: 12, aide: "Lue sur l'étiquette. Deux batteries en série : les tensions s'ajoutent." }, { id: "r", nom: "Résistance interne", u: "Ω", v: 0.05, aide: "Quelques centièmes d'ohm pour une bonne batterie, plus pour des piles.", doute: (v) => (v > 5 ? "Une résistance interne de plusieurs ohms : ce serait une batterie très fatiguée." : "") }, { id: "Q", nom: "Capacité", u: "A·h", v: 7, aide: "7 A·h : 7 A pendant une heure, ou 1 A pendant sept heures." }, { id: "c0", nom: "Charge au départ", u: "%", v: 100 }],
  z: ["el", "si"], init: (p) => ({ a: [p.E], z: [0, p.c0 / 100] }), cumul: [1],
  f(C) { const p = C.p, i = C.z[0], q = C.z[1], e = p.E * (q > 0.04 ? 1 : Math.max(0, q / 0.04)); C.q[0] = -i; C.r[0] = C.a[0] - e + Math.max(p.r, 1e-4) * i; C.r[1] = C.dz[1] + (i / (3600 * Math.max(p.Q, 1e-3))) * (i < 0 ? borne((1 - q) / 0.01, 0, 1) : 1); },
  mes: [{ nom: "Charge restante", u: "%", y: (R, K) => carte(R.n, (j) => 100 * X(R, K, 1)[j]) }],
  img: D(-25, -13, 46, 26, "i4", 4) + D(21, -6, 5, 12, "i2", 1) + P("M-17 0H-7M-12 -5V5M4 0H14", "ib")
};
L.source = {
  nom: "Alimentation", cat: "alim", ports: { s: El("d", "bornes") }, dit: (p) => `${MP.court(p.U)} V`, quoi: "Une alimentation réglée, ou le secteur : elle garde la même tension quel que soit le courant.", loi: "U = constante",
  par: [{ id: "U", nom: "Tension", u: "V", v: 12, aide: "Pour le secteur, 230 V." }, { id: "t0", nom: "Mise en marche à", u: "s", v: 0, aide: "Avant cet instant, la tension est nulle." }],
  z: ["el"], instants: (p) => [p.t0], f(C) { const p = C.p; C.q[0] = -C.z[0]; C.r[0] = C.a[0] - (C.t >= p.t0 - 1e-12 ? p.U : 0) + 1e-3 * C.z[0]; },
  img: D(-26, -17, 52, 34, "i3", 4) + D(-20, -12, 27, 13, "i2", 2) + Tx(-6.500, -1.500, "12,0", 10, "ie") + O(16, -6, 5, "i4") + O(-12, 9, 3, "i2") + O(0, 9, 3, "i4") + P("M10 9H20", "ik")
};
L.panneau = {
  nom: "Panneau solaire", cat: "alim", ports: { s: El("d", "bornes") }, dit: (p) => `${MP.court(p.Icc)} A · ${MP.court(p.Uco)} V`, quoi: "Il donne un courant presque constant, jusqu'à une tension limite. La puissance est la plus grande au coude de la courbe.", loi: "I = Icc·(éclairement/1000) à basse tension, puis chute vers Uco",
  par: [{ id: "Icc", nom: "Courant de court-circuit", u: "A", v: 8, aide: "Noté Isc sur la plaque." }, { id: "Uco", nom: "Tension à vide", u: "V", v: 22, aide: "Notée Voc sur la plaque." }, { id: "G", nom: "Éclairement", u: "W/m²", v: 1000, aide: "1000 en plein soleil à midi, 200 sous les nuages." }],
  z: [], init: (p) => ({ a: [0.9 * p.Uco] }), f(C) { const p = C.p, u = C.a[0] / Math.max(0.1, p.Uco); C.q[0] = -p.Icc * (p.G / 1000 + 1e-6) * (u <= 1 ? 1 - 0.06 * u - 0.94 * Math.pow(Math.max(0, u), 12) : 0.02 * (1 - u)); },   // une diode évite le retour
  img: P("M-22 14L-13 -8H25L16 14Z", "i5") + P("M-10 -8L-19 14M2 -8L-7 14M14 -8L5 14M-17.500 3H20.500", "iw") + O(-22, -13, 5, "i4") + P("M-22 -22V-20M-31 -13H-29M-28.400 -19.400L-27 -18M-15.600 -19.400L-17 -18")
};

/* =================================================================== MODULER */
L.hacheur = {
  nom: "Hacheur", cat: "mod", ports: { e: El("g", "entrée"), s: El("d", "sortie"), c: En("b", "commande α") }, dit: (p) => (p.sens === "deux" ? "pont en H" : `α = ${MP.court(p.al)}`), quoi: "Il hache la tension très vite. Le moteur reçoit la tension moyenne : α fois celle de l'entrée.", loi: "U(sortie) = α·U(entrée) ; I(entrée) = α·I(sortie)",
  par: [{ id: "al", nom: "Rapport cyclique α", u: "", v: 0.75, aide: "Entre 0 et 1. Sert seulement si rien n'est branché sur l'entrée commande.", doute: (v) => (Math.abs(v) > 1 ? "Un rapport cyclique ne dépasse pas 1. Pour 75 %, écris 0,75." : "") }, { id: "sens", nom: "Sens de marche", choix: [["un", "un seul sens (0 à 1)"], ["deux", "deux sens (−1 à 1)"]], v: "un" }],
  z: ["el"], f(C) { const p = C.p, s = C.s[2], al = borne(s === undefined ? p.al : s, p.sens === "deux" ? -1 : 0, 1), i = C.z[0]; C.q[0] = al * i; C.q[1] = -i; C.r[0] = C.a[1] - al * C.a[0] + 1e-3 * i; },
  mes: [{ nom: "Rapport cyclique", u: "", y: (R, K) => { const s = K.sig[2] >= 0 ? R.x[K.sig[2]] : null; return carte(R.n, (j) => borne(s ? s[j] : K.p.al, K.p.sens === "deux" ? -1 : 0, 1)); } }],
  img: D(-24, -17, 48, 34, "i3", 4) + P("M-18 8H-14V-8H-4V8H0V-8H10V8H14V-8H18", "ikg")
};
L.interrupteur = {
  nom: "Interrupteur", cat: "mod", ports: { e: El("g", "entrée"), s: El("d", "sortie"), c: En("b", "commande") }, dit: (p) => (p.to > 0 ? `${MP.court(p.tf)} s → ${MP.court(p.to)} s` : `à ${MP.court(p.tf)} s`), quoi: "Ouvert, il ne laisse rien passer. Fermé, il laisse tout passer. Un thermostat ou une consigne peut le commander.", loi: "fermé : même tension des deux côtés ; ouvert : I = 0",
  par: [{ id: "tf", nom: "Se ferme à", u: "s", v: 0 }, { id: "to", nom: "S'ouvre à", u: "s", v: 0, aide: "0 : il ne s'ouvre plus." }], z: [], instants: (p) => [p.tf].concat(p.to > 0 ? [p.to] : []),
  f(C) { const p = C.p, s = C.s[2], g = s === undefined ? (C.t >= p.tf - 1e-12 && !(p.to > 0 && C.t >= p.to - 1e-12) ? 1 : 0) : borne(s, 0, 1), i = (C.a[0] - C.a[1]) * (g * 200 + 1e-7); C.q[0] = i; C.q[1] = -i; },
  img: P("M-34 6H-14M14 6H34M-12 5L10 -11", "ig") + O(-13, 6, 3, "i3") + O(14, 6, 3, "i3")
};
L.resistance = {
  nom: "Résistance", cat: "mod", ports: { e: El("g", "entrée"), s: El("d", "sortie") }, dit: (p) => `${MP.court(p.R)} Ω`, quoi: "Placée en série : elle limite le courant et chauffe. Un long câble se modélise comme ça.", loi: "U(entrée) − U(sortie) = R·I",
  par: [{ id: "R", nom: "Résistance", u: "Ω", v: 1 }], z: [], f(C) { const i = (C.a[0] - C.a[1]) / Math.max(C.p.R, 1e-4); C.q[0] = i; C.q[1] = -i; },
  mes: [{ nom: "Pertes Joule", u: "W", y: (R, K) => carte(R.n, (j) => { const d = niv(R, K, 0)[j] - niv(R, K, 1)[j]; return (d * d) / Math.max(K.p.R, 1e-4); }) }], img: P("M-34 0H-19M19 0H34", "ig") + D(-19, -8, 38, 16, "i4", 1)
};
L.bobine = {
  nom: "Bobine", cat: "mod", ports: { e: El("g", "entrée"), s: El("d", "sortie") }, dit: (p) => `${MP.court(p.L)} mH`, quoi: "Placée en série : elle empêche le courant de varier brusquement.", loi: "U(entrée) − U(sortie) = L·dI/dt",
  par: [{ id: "L", nom: "Inductance", u: "mH", v: 100 }], z: ["el"], f(C) { const i = C.z[0]; C.q[0] = i; C.q[1] = -i; C.r[0] = C.a[0] - C.a[1] - C.p.L * 1e-3 * C.dz[0]; }, img: P("M-34 4H-20A6.600 8 0 0 1 -6.800 4A6.600 8 0 0 1 6.600 4A6.600 8 0 0 1 20 4H34", "ic")
};
L.condensateur = {
  nom: "Condensateur", cat: "mod", ports: { e: El("g", "bornes", { deux: 1 }) }, dit: (p) => `${MP.court(p.C)} µF`, quoi: "Placé entre les deux fils : il se charge et empêche la tension de varier brusquement.", loi: "I = C·dU/dt",
  par: [{ id: "C", nom: "Capacité", u: "µF", v: 1000 }], z: [], f(C) { C.q[0] = C.p.C * 1e-6 * C.da[0]; }, img: P("M-34 0H-5M5 0H20M-5 -15V15M5 -15V15", "ic")
};

/* =================================================================== CONVERTIR */
L.moteur = {
  nom: "Moteur à courant continu", court: "Moteur CC", cat: "conv", ports: { el: El("g", "bornes"), ro: Ro("d", "arbre"), th: Th("b", "chaleur", { libre: 1 }) }, dit: (p) => `R = ${MP.court(p.R)} Ω`, quoi: "Il convertit : le courant donne le couple, la vitesse donne la force électromotrice.", loi: "U = R·I + L·dI/dt + k·ω ; C = k·I − J·dω/dt − frottements",
  par: [{ id: "R", nom: "Résistance d'induit", u: "Ω", v: 2.36, aide: "Mesurée à l'ohmmètre, rotor bloqué." }, { id: "L", nom: "Inductance", u: "mH", v: 0.5, aide: "Elle joue seulement sur les tout premiers instants." }, { id: "k", nom: "Constante k", u: "V·s/rad", v: 0.00589, aide: "La même valeur sert en N·m/A pour le couple.", doute: (v) => (v > 20 ? "Une constante k de plus de 20 : l'as-tu donnée en V par tr/min ?" : "") }, { id: "J", nom: "Inertie du rotor", u: "kg·m²", v: 3.4e-7, doute: (v) => (v > 1 ? "Un rotor de plus de 1 kg·m² ? C'est celui d'une grosse machine. Vérifie l'unité (g·cm² ?)." : "") }, { id: "f", nom: "Frottement visqueux", u: "N·m·s/rad", v: 0 }, { id: "Cs", nom: "Frottement sec", u: "N·m", v: 0, aide: "Le couple perdu à vide : k × le courant à vide." }],
  z: ["el"], f(C) { const p = C.p, i = C.z[0], w = C.a[1]; C.q[0] = i; C.q[1] = p.J * C.da[1] + p.f * w + p.Cs * sec(w, VR) - p.k * i; C.q[2] = -p.R * i * i; C.r[0] = C.a[0] - p.R * i - p.L * 1e-3 * C.dz[0] - p.k * w; },
  mes: [{ nom: "Pertes Joule", u: "W", y: (R, K) => carte(R.n, (j) => K.p.R * X(R, K, 0)[j] ** 2) }], rend: ["el", "ro"],
  img: D(-22, -14, 36, 28, "i4", 6) + P("M-14 -14V14M-6 -14V14M2 -14V14", "iw") + D(14, -4, 15, 8, "i3", 1) + D(-16, 14, 24, 4, "i2", 1)
};
L.chauffante = {
  nom: "Résistance chauffante", court: "Chauffage", cat: "conv", ports: { el: El("g", "bornes"), th: Th("d", "chaleur", { libre: 1 }) }, dit: (p) => `${MP.court(p.R)} Ω`, quoi: "Toute l'énergie électrique devient de la chaleur. Sans rien à chauffer, elle sert de lampe ou de récepteur.", loi: "I = U/R ; Φ = U²/R",
  par: [{ id: "R", nom: "Résistance", u: "Ω", v: 26.5, aide: "Pour 2 000 W sous 230 V : R = U²/P = 26,5 Ω." }], z: [], f(C) { const R = Math.max(C.p.R, 1e-4), i = C.a[0] / R; C.q[0] = i; C.q[1] = -R * i * i; },
  img: P("M-34 2H-22L-18 -10L-10 14L-2 -10L6 14L10 2H14", "ic") + P("M20 12C16 6 24 2 20 -6M29 12C25 6 33 2 29 -6", "ih")
};
L.carte = {
  nom: "Carte électronique", court: "Carte", cat: "conv", ports: { el: El("g", "bornes") }, dit: (p) => `${MP.court(p.I)} A`, quoi: "La carte, l'écran, les capteurs : ils consomment toujours le même courant.", loi: "I = constante",
  par: [{ id: "I", nom: "Courant consommé", u: "A", v: 0.2 }], z: [], f(C) { C.q[0] = C.p.I * sec(C.a[0], 0.2); }, img: D(-23, -16, 46, 32, "i4", 4) + D(-10, -8, 18, 14, "i2", 2) + P("M-16 12V16M-8 12V16M0 12V16M8 12V16M16 12V16", "iw") + O(16, -9, 2.6, "i3") + O(-17, -9, 2.6, "i3")
};
L.masvar = {
  nom: "Moteur asynchrone sur variateur", court: "Moteur 3~", cat: "conv", ports: { c: En("b", "fréquence (0 à 1)"), ro: Ro("d", "arbre") }, dit: (p) => `${MP.court(p.Pn)} kW · ${MP.court(p.fr)} Hz`, quoi: "Le variateur règle la fréquence, donc la vitesse. Le moteur glisse un peu : il tourne moins vite que le champ.", loi: "ωs = 2π·f/p ; C = 2·Cmax/(Δω/Δm + Δm/Δω)",
  par: [{ id: "Pn", nom: "Puissance nominale", u: "kW", v: 4 }, { id: "Nn", nom: "Vitesse nominale", u: "tr/min", v: 2900 }, { id: "pp", nom: "Paires de pôles", u: "", v: 1 }, { id: "cm", nom: "Couple maximal / nominal", u: "", v: 2.6 }, { id: "fr", nom: "Fréquence", u: "Hz", v: 50, aide: "Sert seulement si rien n'est branché sur l'entrée." }, { id: "tr", nom: "Rampe de démarrage", u: "s", v: 2 }, { id: "J", nom: "Inertie du rotor", u: "kg·m²", v: 0.01 }, { id: "rd", nom: "Rendement moteur et variateur", u: "", v: 0.84, doute: (v) => (v > 1 ? "Un rendement ne dépasse pas 1." : "") }],
  z: [], lim: () => ({ a: [null, 60] }), instants: (p) => [0, p.tr], debut(C) { const p = C.p, wn = (p.Nn * Math.PI) / 30, ws = (100 * Math.PI) / p.pp, l = Math.max(1.05, p.cm); C.m.Cm = (l * p.Pn * 1000) / wn; C.m.Dm = Math.max(0.5, ws - wn) * (l + Math.sqrt(l * l - 1)); },
  f(C) { const p = C.p, s = C.s[0], f = borne(s === undefined ? p.fr / 50 : s, 0, 1.4) * 50, r = p.tr > 0 ? Math.min(1, C.t / p.tr) : 1, d = (2 * Math.PI * f * r) / p.pp - C.a[1], Dm = C.m.Dm; C.q[1] = p.J * C.da[1] - (2 * C.m.Cm * d * Dm) / (d * d + Dm * Dm); },
  mes: [{ nom: "Puissance prise au réseau", u: "W", y: (R, K) => { const w = niv(R, K, 1), q = R.q[K.id + ".ro"], s = K.sig[0] >= 0 ? R.x[K.sig[0]] : null, p = K.p; return carte(R.n, (j) => { const f = borne(s ? s[j] : p.fr / 50, 0, 1.4) * 50 * (p.tr > 0 ? Math.min(1, R.t[j] / p.tr) : 1), ws = (2 * Math.PI * f) / p.pp; return Math.max(0, (-q[j] * Math.max(ws, w[j])) / Math.max(0.1, p.rd)); }); } }, { nom: "Vitesse en tr/min", u: "tr/min", y: (R, K) => carte(R.n, (j) => (niv(R, K, 1)[j] * 30) / Math.PI) }],
  img: D(-20, -12, 34, 28, "i4", 6) + P("M-12 -12V16M-4 -12V16M4 -12V16", "iw") + D(14, -2, 14, 8, "i3", 1) + D(-16, -21, 22, 9, "i2", 2) + P("M-13 -16.500Q-10 -20.500 -7 -16.500T-1 -16.500", "ie2")
};
L.pompe = {
  nom: "Pompe centrifuge", court: "Pompe", cat: "conv", ports: { ro: Ro("g", "arbre"), hy: Hy("d", "refoulement") }, dit: (p) => `${MP.court(p.H0)} m · ${MP.court(p.Qm)} m³/h`, quoi: "Plus elle débite, moins elle monte haut. Sa hauteur varie comme le carré de la vitesse.", loi: "H = H0·(N/Nn)² − H0·(Q/Qmax)² ; C·ω = p·Q/η",
  par: [{ id: "H0", nom: "Hauteur à débit nul", u: "m", v: 40 }, { id: "Qm", nom: "Débit maximal (hauteur nulle)", u: "m³/h", v: 24 }, { id: "Nn", nom: "Vitesse de ces valeurs", u: "tr/min", v: 2900 }, { id: "rd", nom: "Rendement", u: "", v: 0.6, doute: (v) => (v > 1 ? "Un rendement ne dépasse pas 1." : "") }],
  z: ["q"], init: () => ({ z: [-1e-9] }), lim: (p) => ({ a: [60], z: [(0.25 * p.Qm) / 3600] }), f(C) { const p = C.p, w = C.a[0], q = C.z[0], n = w / ((p.Nn * Math.PI) / 30), Qm = p.Qm / 3600, h = p.H0 * n * Math.abs(n); C.q[1] = -q; const pr = RHO * G * (q >= 0 ? h - p.H0 * (q / Qm) * (q / Qm + 0.004) : h - (p.H0 * q * 4e3) / Qm); C.r[0] = (C.a[1] - pr) * 1e-4; C.q[0] = (Math.max(0, C.a[1]) * Math.max(0, q)) / (Math.max(0.05, p.rd) * Math.sqrt(w * w + 4)) + 0.02 * sec(w, 1) + 2e-3 * C.da[0]; },
  mes: [{ nom: "Hauteur manométrique", u: "m", y: (R, K) => carte(R.n, (j) => niv(R, K, 1)[j] / (RHO * G)) }], rend: ["ro", "hy"],
  img: O(-4, 2, 17, "i4") + P("M-4 2C2 -8 10 -4 8 6M-4 2C-14 8 -14 -4 -6 -10M-4 2C4 12 -4 18 -12 14", "iw") + P("M-4 -15H26V-5H11", "i4b") + D(26, -18, 4, 16, "i2", 1)
};

/* =================================================================== TRANSMETTRE */
L.reducteur = {
  nom: "Réducteur", cat: "trans", ports: { e: Ro("g", "entrée"), s: Ro("d", "sortie") }, dit: (p) => `r = ${MP.rapport(p.r)}`, quoi: "Il divise la vitesse et multiplie le couple. Une partie de la puissance se perd dans les engrenages.", loi: "ω(sortie) = r·ω(entrée) ; P(sortie) = η·P(entrée)",
  par: [{ id: "r", nom: "Rapport de réduction r", u: "", v: 1 / 30, frac: 1, aide: "Vitesse de sortie sur vitesse d'entrée. Tape 1/30.", doute: (v) => (Math.abs(v) > 1 ? `Un rapport de ${MP.court(v)} multiplie la vitesse par ${MP.court(v)}. Un réducteur a un rapport plus petit que 1 : 1/${MP.court(v)}.` : "") }, { id: "eta", nom: "Rendement η", u: "", v: 0.7, aide: "Entre 0 et 1.", doute: (v) => (v > 1 ? "Un rendement ne dépasse pas 1. Pour 70 %, écris 0,70." : v < 0.2 ? "Moins de 20 % : c'est très faible." : "") }],
  z: ["c"], debut(C) { C.m.dir = 1; }, apres(C) { const P0 = C.z[0] * C.a[0]; if (Math.abs(P0) > 1e-12) C.m.dir = P0 > 0 ? 1 : -1; },
  f(C) { const p = C.p, r = Math.abs(p.r) < 1e-9 ? 1e-9 : p.r, e = borne(p.eta, 0.01, 1), c = C.z[0]; C.q[0] = c; C.q[1] = (-c / r) * (C.m.dir > 0 ? e : 1 / e); C.r[0] = Math.abs(r) < 1 ? C.a[0] - C.a[1] / r - 1e-6 * c : C.a[0] * r - C.a[1] - 1e-6 * c * r; },
  mes: [{ nom: "Pertes", u: "W", y: (R, K) => carte(R.n, (j) => niv(R, K, 0)[j] * R.q[K.id + ".e"][j] + niv(R, K, 1)[j] * R.q[K.id + ".s"][j]) }], rend: ["e", "s"], img: roue(-17, 5, 8, 9, "i3", 0.2) + O(-17, 5, 2, "i2") + roue(9, -1, 16, 18, "i4", 0) + O(9, -1, 3, "i2")
};
L.roue = {
  nom: "Roue, tambour, poulie", court: "Roue", cat: "trans", ports: { ro: Ro("g", "axe"), tr: Tr("d", "contact") }, dit: (p) => `R = ${MP.court(p.R)} m`, quoi: "Elle transforme une rotation en translation : la roue sur le sol, le tambour sur le câble.", loi: "v = R·ω ; F = C/R",
  par: [{ id: "R", nom: "Rayon", u: "m", v: 0.03, aide: "En mètres : 30 mm, c'est 0,030 m. Et le rayon, pas le diamètre.", doute: (v) => (v >= 3 ? `${MP.court(v)} m de rayon ? Une roue de ${MP.court(v)} mm a un rayon de ${MP.court(v / 1000)} m.` : "") }],
  z: ["c"], f(C) { const R = Math.max(1e-6, C.p.R), c = C.z[0]; C.q[0] = c; C.q[1] = -c / R; C.r[0] = C.a[1] / R - C.a[0] + 1e-6 * c; }, img: O(0, 0, 19, "i2") + O(0, 0, 12, "i4") + P("M0 -12V12M-10.400 -6L10.400 6M-10.400 6L10.400 -6", "iw") + O(0, 0, 3, "i2") + P("M-30 21H30", "ig")
};
L.vis = {
  nom: "Vis et écrou", court: "Vis-écrou", cat: "trans", ports: { ro: Ro("g", "vis"), tr: Tr("d", "écrou") }, dit: (p) => `pas ${MP.court(p.pas)} mm`, quoi: "Un tour de vis fait avancer l'écrou d'un pas : lent, mais très fort.", loi: "v = pas·ω/2π ; F = η·C·2π/pas",
  par: [{ id: "pas", nom: "Pas", u: "mm", v: 5, aide: "L'avance de l'écrou en un tour." }, { id: "eta", nom: "Rendement η", u: "", v: 0.9, aide: "0,9 pour une vis à billes, 0,3 pour une vis simple.", doute: (v) => (v > 1 ? "Un rendement ne dépasse pas 1." : "") }],
  z: ["c"], debut(C) { C.m.dir = 1; }, apres(C) { const q = C.z[0] * C.a[0]; if (Math.abs(q) > 1e-12) C.m.dir = q > 0 ? 1 : -1; },
  f(C) { const k = (Math.max(1e-6, C.p.pas) * 1e-3) / (2 * Math.PI), e = borne(C.p.eta, 0.01, 1), c = C.z[0]; C.q[0] = c; C.q[1] = (-c / k) * (C.m.dir > 0 ? e : 1 / e); C.r[0] = C.a[1] / k - C.a[0] + 1e-6 * c; }, rend: ["ro", "tr"],
  img: D(-32, -5, 64, 10, "i3", 1) + P("M-28 5L-23 -5M-20 5L-15 -5M15 5L20 -5M23 5L28 -5", "ik") + D(-12, -14, 24, 28, "i4", 3) + P("M-4 -14V14M4 -14V14", "iw")
};
L.helice = {
  nom: "Hélice", cat: "trans", ports: { ro: Ro("g", "arbre"), tr: Tr("d", "poussée") }, dit: (p) => `Ø ${MP.court(p.D)} m`, quoi: "Elle visse dans l'eau. Elle recule un peu : le bateau avance moins vite que le pas de l'hélice.", loi: "v0 = pas·ω/2π ; F = ½·ρ·S·v0·(v0 − v) ; C·ω = F·v0/η",
  par: [{ id: "D", nom: "Diamètre", u: "m", v: 0.25 }, { id: "pas", nom: "Pas", u: "m", v: 0.2, aide: "La distance qu'elle ferait en un tour si elle ne reculait pas." }, { id: "eta", nom: "Rendement des pales", u: "", v: 0.75, doute: (v) => (v > 1 ? "Un rendement ne dépasse pas 1." : "") }], z: [],
  f(C) { const p = C.p, w = C.a[0], k = p.pas / (2 * Math.PI), v0 = k * w, F = 0.5 * 1025 * ((Math.PI * p.D * p.D) / 4) * (Math.abs(v0) + 0.02) * (v0 - C.a[1]); C.q[1] = -F; C.q[0] = (F * k) / borne(p.eta, 0.05, 1) + 2e-3 * C.da[0] + 2e-6 * w * Math.abs(w); }, rend: ["ro", "tr"], img: P("M-34 0H-2", "ig") + P("M0 -2C-9 -20 6 -26 4 -4ZM2 1C22 2 22 16 3 5ZM-2 1C-14 18 -26 10 -4 -2Z", "i4") + O(0, 0, 4.500, "i2") + P("M18 -14Q23 -17 28 -14M20 -7Q25 -10 30 -7", "ih")
};
L.inertie = {
  nom: "Inertie", cat: "trans", ports: { ro: Ro("g", "axe", { deux: 1 }) }, dit: (p) => `${MP.court(p.J)} kg·m²`, quoi: "Un volant, un tambour, une hélice : plus l'inertie est grande, plus la mise en vitesse est longue.", loi: "C = J·dω/dt",
  par: [{ id: "J", nom: "Moment d'inertie J", u: "kg·m²", v: 0.001 }], z: [], f(C) { C.q[0] = C.p.J * C.da[0]; }, mes: [{ nom: "Énergie cinétique", u: "J", y: (R, K) => carte(R.n, (j) => 0.5 * K.p.J * niv(R, K, 0)[j] ** 2) }], img: O(2, 0, 20, "i4") + O(2, 0, 11, "i3") + O(2, 0, 3, "i2") + P("M-34 0H-1", "ig")
};
L.frotrot = {
  nom: "Frottements de l'arbre", court: "Frottement", cat: "trans", ports: { ro: Ro("g", "axe") }, dit: (p) => `${MP.court(p.Cs)} N·m`, quoi: "Les roulements, les joints : un couple qui s'oppose toujours à la rotation.", loi: "C = Cs + f·ω",
  par: [{ id: "Cs", nom: "Frottement sec", u: "N·m", v: 0.01 }, { id: "f", nom: "Frottement visqueux", u: "N·m·s/rad", v: 0 }], z: [], f(C) { C.q[0] = C.p.f * C.a[0] + C.p.Cs * sec(C.a[0], VR); }, img: O(0, 3, 15, "i3") + O(0, 3, 3, "i2") + P("M-14 -5A17 17 0 0 1 14 -5L10 -13H-10Z", "i4") + P("M-34 3H-3", "ig")
};
L.couple = {
  nom: "Couple résistant", cat: "trans", ports: { ro: Ro("g", "axe") }, dit: (p) => `${MP.court(p.C)} N·m`, quoi: "La charge que le moteur doit entraîner. Elle s'oppose toujours à la rotation.", loi: "C = constante, opposé à ω",
  par: [{ id: "C", nom: "Couple", u: "N·m", v: 0.1 }, { id: "t0", nom: "Appliqué à partir de", u: "s", v: 0 }], z: [], instants: (p) => [p.t0], f(C) { C.q[0] = C.t >= C.p.t0 - 1e-12 ? C.p.C * sec(C.a[0], VR) : 0; }, img: O(0, 0, 9, "i3") + O(0, 0, 3, "i2") + P("M-34 0H-3", "ig") + P("M12 -13A18 18 0 1 1 -2 -17.800", "ic") + P("M12 -13L4 -14.500M12 -13L11.500 -5", "ic")
};

/* =================================================================== AGIR */
L.masse = {
  nom: "Masse", cat: "agir", ports: { tr: Tr("g", "point d'attache", { deux: 1 }) }, dit: (p) => (p.a ? `${MP.court(p.m)} kg · ${MP.court(p.a)}°` : `${MP.court(p.m)} kg`), quoi: "Ce qui se déplace : le robot, la pirogue, la charge. Sur une pente, son poids tire vers le bas.", loi: "F = m·dv/dt + m·g·sin(pente)",
  par: [{ id: "m", nom: "Masse", u: "kg", v: 1, doute: (v) => (v > 1e5 ? "Plus de 100 tonnes ? Vérifie l'unité : la masse se donne en kilogrammes." : "") }, { id: "a", nom: "Pente", u: "°", v: 0, aide: "0 : sol horizontal. 90 : la charge est levée à la verticale." }],
  z: ["tr"], cumul: [0], f(C) { const p = C.p; C.q[0] = p.m * C.da[0] + p.m * G * Math.sin((p.a * Math.PI) / 180); C.r[0] = C.dz[0] - C.a[0]; },
  mes: [{ nom: "Distance parcourue", u: "m", y: (R, K) => X(R, K, 0) }, { nom: "Énergie cinétique", u: "J", y: (R, K) => carte(R.n, (j) => 0.5 * K.p.m * niv(R, K, 0)[j] ** 2) }],
  img: P("M-20 15L-13 -9H13L20 15Z", "i4") + P("M-6 -9A6 6 0 1 1 6 -9", "ig") + Tx(0, 10, "kg", 13, "iw2")
};
L.forceres = {
  nom: "Force résistante", cat: "agir", ports: { tr: Tr("g", "point d'attache") }, dit: (p) => `${MP.court(p.F)} N`, quoi: "Un frottement, un adversaire, un outil : une force constante qui s'oppose toujours au mouvement.", loi: "F = constante, opposée à v",
  par: [{ id: "F", nom: "Force", u: "N", v: 3.5 }, { id: "t0", nom: "Appliquée à partir de", u: "s", v: 0 }], z: [], instants: (p) => [p.t0], f(C) { C.q[0] = C.t >= C.p.t0 - 1e-12 ? C.p.F * sec(C.a[0], VT) : 0; }, img: D(-26, -12, 26, 24, "i3", 2) + P("M31 0H6M14 -8L5 0L14 8", "ic") + P("M-30 17H30", "ig") + P("M-26 17L-30 22M-16 17L-20 22M-6 17L-10 22M4 17L0 22M14 17L10 22M24 17L20 22")
};
L.forceext = {
  nom: "Force extérieure", cat: "agir", ports: { tr: Tr("g", "point d'attache") }, dit: (p) => `${MP.court(p.F)} N`, quoi: "Le vent, une poussée : elle garde son sens, même si l'objet recule. Négative, elle freine.", loi: "F = constante",
  par: [{ id: "F", nom: "Force (+ pousse vers l'avant)", u: "N", v: 10 }, { id: "t0", nom: "Commence à", u: "s", v: 0 }, { id: "t1", nom: "S'arrête à", u: "s", v: 0, aide: "0 : elle ne s'arrête pas." }], z: [], instants: (p) => [p.t0].concat(p.t1 > 0 ? [p.t1] : []), f(C) { const p = C.p; C.q[0] = C.t >= p.t0 - 1e-12 && !(p.t1 > 0 && C.t >= p.t1 - 1e-12) ? -p.F : 0; }, img: P("M-30 -8H-6M-30 0H-2M-30 8H-6", "ih") + P("M-2 0H26M17 -9L27 0L17 9", "ic")
};
L.visqueux = {
  nom: "Frottement visqueux", court: "Frott. visqueux", cat: "agir", ports: { tr: Tr("g", "point d'attache") }, dit: (p) => `${MP.court(p.f)} N·s/m`, quoi: "Un freinage proportionnel à la vitesse : un amortisseur, une coque à faible vitesse.", loi: "F = f·v",
  par: [{ id: "f", nom: "Coefficient f", u: "N·s/m", v: 5 }], z: [], f(C) { C.q[0] = C.p.f * C.a[0]; }, img: P("M-34 0H2", "ig") + D(-8, -13, 30, 26, "i4", 2) + P("M2 -10V10", "ikg") + P("M22 0H32M32 -14V14", "ig")
};
L.trainee = {
  nom: "Traînée (air ou eau)", court: "Traînée", cat: "agir", ports: { tr: Tr("g", "point d'attache") }, dit: (p) => (p.mil === "eau" ? "dans l'eau" : "dans l'air"), quoi: "La résistance du fluide : elle grandit comme le carré de la vitesse.", loi: "F = ½·ρ·S·Cx·v²",
  par: [{ id: "mil", nom: "Fluide", choix: [["air", "l'air (1,2 kg/m³)"], ["eau", "l'eau (1025 kg/m³)"]], v: "air" }, { id: "S", nom: "Surface frontale S", u: "m²", v: 0.6 }, { id: "Cx", nom: "Coefficient Cx", u: "", v: 0.9, aide: "0,05 pour une aile, 0,3 pour une voiture, 1 pour une planche." }], z: [], f(C) { const p = C.p, r = p.mil === "eau" ? 1025 : 1.2; C.q[0] = 0.5 * r * p.S * p.Cx * C.a[0] * (Math.abs(C.a[0]) + 0.02); }, img: P("M20 0C10 -13 -10 -12 -20 0C-10 12 10 13 20 0Z", "i4") + P("M-33 -14C-14 -22 14 -22 32 -12M-33 14C-14 22 14 22 32 12M24 0H34")
};
L.ressort = {
  nom: "Ressort et amortisseur", court: "Ressort", cat: "agir", ports: { a: Tr("g", "un bout"), b: Tr("d", "l'autre bout", { libre: 1 }) }, dit: (p) => `${MP.court(p.k)} N/m`, quoi: "Il se comprime et repousse. Un bout laissé libre est fixé au bâti.", loi: "F = k·x + c·v",
  par: [{ id: "k", nom: "Raideur k", u: "N/m", v: 500 }, { id: "c", nom: "Amortissement c", u: "N·s/m", v: 10 }], z: ["tr"], cumul: [], f(C) { const d = C.a[0] - C.a[1], F = C.p.k * C.z[0] + C.p.c * d; C.q[0] = F; C.q[1] = -F; C.r[0] = C.dz[0] - d; }, mes: [{ nom: "Compression", u: "mm", y: (R, K) => carte(R.n, (j) => 1000 * X(R, K, 0)[j]) }],
  img: P("M-34 0H-26M26 0H34M-26 -12V12M26 -12V12", "ig") + P("M-26 -8L-20 -15L-12 -1L-4 -15L4 -1L12 -15L20 -1L26 -8", "ic") + P("M-26 9H-2M8 9H26M8 4H-6V14H8M-2 6V12")
};

/* =================================================================== CHAUFFER */
L.corps = {
  nom: "Corps à chauffer", court: "Cuve, corps", cat: "chal", ports: { th: Th("g", "surface", { deux: 1 }) }, dit: (p) => `${MP.court(p.m)} kg`, quoi: "De l'eau, de l'huile, une pièce : plus il y en a, plus c'est long à chauffer.", loi: "Φ = m·c·dT/dt",
  par: [{ id: "m", nom: "Masse", u: "kg", v: 50 }, { id: "c", nom: "Capacité thermique c", u: "J/(kg·K)", v: 4186, aide: "Eau 4186, huile de coco 2000, aluminium 900, acier 460." }, { id: "T0", nom: "Température au départ", u: "°C", v: 25 }], z: [], init: (p) => ({ a: [p.T0] }), f(C) { C.q[0] = C.p.m * C.p.c * C.da[0]; },
  img: P("M-20 -16V12A5 5 0 0 0 -15 17H15A5 5 0 0 0 20 12V-16", "i3") + P("M-20 -5Q-10 -10 0 -5T20 -5V12A5 5 0 0 1 15 17H-15A5 5 0 0 1 -20 12Z", "i4") + D(5, -21, 5, 26, "i3", 2.5) + O(7.500, 7, 4.600, "i2")
};
L.paroi = {
  nom: "Paroi, isolation", court: "Paroi", cat: "chal", ports: { a: Th("g", "côté chaud"), b: Th("d", "côté froid", { libre: 1 }) }, dit: (p) => `${MP.court(p.Rth)} K/W`, quoi: "La chaleur la traverse d'autant plus vite que l'écart de température est grand. Un côté laissé libre donne sur l'air à 20 °C.", loi: "Φ = (Ta − Tb)/Rth",
  par: [{ id: "Rth", nom: "Résistance thermique", u: "K/W", v: 0.2, aide: "Plus elle est grande, mieux ça isole. Rth = e/(λ·S)." }], z: [], f(C) { const q = (C.a[0] - C.a[1]) / Math.max(1e-6, C.p.Rth); C.q[0] = q; C.q[1] = -q; }, img: D(-9, -20, 18, 40, "i4") + P("M-9 -10L9 -20M-9 0L9 -10M-9 10L9 0M-9 20L9 10", "iw") + P("M-32 0H-14M-20 -6L-13 0L-20 6", "ih") + P("M13 0H29M23 -6L30 0L23 6", "ih")
};
L.air = {
  nom: "Air ambiant", cat: "chal", ports: { th: Th("g", "contact") }, dit: (p) => `${MP.court(p.T)} °C`, quoi: "Sa température ne change pas, quoi qu'on lui donne.", loi: "T = constante",
  par: [{ id: "T", nom: "Température", u: "°C", v: 28 }], z: ["th"], init: (p) => ({ a: [p.T] }), f(C) { C.q[0] = C.z[0]; C.r[0] = C.a[0] - C.p.T - 1e-6 * C.z[0]; }, img: P("M-26 -7H8A6 6 0 1 0 2 -13M-26 1H20A6 6 0 1 1 14 7M-26 9H-2A5 5 0 1 1 -7 14", "ic")
};

/* =================================================================== POMPER */
L.conduite = {
  nom: "Conduite", cat: "eau", ports: { e: Hy("g", "entrée"), s: Hy("d", "sortie") }, dit: (p) => `${MP.court(p.h)} m à ${MP.court(p.Q)} m³/h`, quoi: "L'eau y perd de la pression par frottement : quatre fois plus quand le débit double.", loi: "Δp = K·Q²",
  par: [{ id: "h", nom: "Pertes de charge", u: "m", v: 8, aide: "La hauteur perdue pour le débit écrit en dessous." }, { id: "Q", nom: "pour un débit de", u: "m³/h", v: 12 }], z: ["q"], f(C) { const Q = C.p.Q / 3600, K = (RHO * G * C.p.h) / (Q * Q), q = C.z[0]; C.q[0] = q; C.q[1] = -q; C.r[0] = (C.a[0] - C.a[1] - K * q * Math.abs(q) - K * Q * 0.002 * q) * 1e-4; }, img: P("M-34 -7H34V7H-34Z", "i4") + D(-22, -10, 6, 20, "i3", 1) + D(14, -10, 6, 20, "i3", 1) + P("M-8 0H8M3 -4L9 0L3 4", "iw")
};
L.reservoir = {
  nom: "Réservoir en hauteur", court: "Réservoir", cat: "eau", ports: { hy: Hy("g", "pied", { deux: 1 }) }, dit: (p) => `à ${MP.court(p.z)} m`, quoi: "Le château d'eau : plus il est haut, plus il faut de pression pour le remplir.", loi: "p = ρ·g·(z + niveau)",
  par: [{ id: "z", nom: "Hauteur du fond", u: "m", v: 25 }, { id: "S", nom: "Surface", u: "m²", v: 10 }, { id: "h0", nom: "Niveau au départ", u: "m", v: 1 }], z: ["q", "tr"], cumul: [1], init: (p) => ({ a: [RHO * G * (p.z + p.h0)], z: [0, p.h0] }), f(C) { const p = C.p; C.q[0] = C.z[0]; C.r[0] = (C.a[0] - RHO * G * (p.z + C.z[1]) - 1e5 * C.z[0]) * 1e-4; C.r[1] = C.dz[1] - C.z[0] / Math.max(1e-6, p.S); },
  mes: [{ nom: "Niveau d'eau", u: "m", y: (R, K) => X(R, K, 1) }], img: P("M-17 -20V2H17V-20", "i3") + P("M-17 -12Q-8 -16 0 -12T17 -12V2H-17Z", "i4") + P("M-13 2L-17 20M13 2L17 20M-15 11H15M0 2V20", "ig")
};
L.usage = {
  nom: "Consommation d'eau", court: "Robinets", cat: "eau", ports: { hy: Hy("g", "réseau") }, dit: (p) => `${MP.court(p.Q)} m³/h`, quoi: "Les robinets du quartier : un débit qui sort du réseau.", loi: "Q = constante",
  par: [{ id: "Q", nom: "Débit", u: "m³/h", v: 5 }, { id: "t0", nom: "À partir de", u: "s", v: 0 }], z: [], instants: (p) => [p.t0], f(C) { C.q[0] = C.t >= C.p.t0 - 1e-12 ? (C.p.Q / 3600) * sec(C.a[0], 2e4) : 0; }, img: P("M-30 -8H6V-16H12V-8H20A6 6 0 0 1 26 -2V8H15V3H-30Z", "i4") + D(1, -20, 16, 5, "i2", 2) + P("M20 12C16 18 24 18 20 12Z", "i4")
};

/* =================================================================== COMMANDER */
L.consigne = {
  nom: "Consigne", cat: "cmd", ports: { s: So("d", "valeur", 0) }, dit: (p) => MP.court(p.v), quoi: "La valeur que l'on demande : un échelon, une rampe, ou un trapèze avec un palier.", loi: "rampe, palier, descente",
  par: [{ id: "v", nom: "Valeur demandée", u: "", v: 1 }, { id: "t0", nom: "Départ à", u: "s", v: 0 }, { id: "tm", nom: "Durée de la montée", u: "s", v: 0, aide: "0 : un échelon." }, { id: "tp", nom: "Durée du palier", u: "s", v: 0, aide: "0 : le palier ne finit pas." }, { id: "td", nom: "Durée de la descente", u: "s", v: 0 }], z: ["si"],
  instants: (p) => [p.t0, p.t0 + p.tm].concat(p.tp > 0 ? [p.t0 + p.tm + p.tp, p.t0 + p.tm + p.tp + p.td] : []),
  f(C) { const p = C.p, t = C.t - p.t0 + 1e-12; let y = t < 0 ? 0 : t < p.tm ? t / p.tm : 1; if (p.tp > 0 && t >= p.tm + p.tp) y = p.td > 0 ? Math.max(0, 1 - (t - p.tm - p.tp) / p.td) : 0; C.r[0] = C.z[0] - p.v * y; }, img: P("M-24 16V-18M-28 14H26") + P("M-24 14H-12V-8H22", "ic")
};
L.comparateur = {
  nom: "Comparateur", cat: "cmd", ports: { p: En("g", "+ consigne"), m: En("b", "− mesure"), s: So("d", "écart", 0) }, dit: () => "écart", quoi: "Il fait la différence entre ce qu'on demande et ce qu'on mesure.", loi: "ε = consigne − mesure", par: [], z: ["si"], f(C) { C.r[0] = C.z[0] - (C.s[0] || 0) + (C.s[1] || 0); }, img: O(0, 0, 17, "i3") + P("M-12 -12L12 12M12 -12L-12 12", "ik") + Tx(-10, 4, "+", 13) + Tx(0, 15, "−", 13)
};
L.correcteur = {
  nom: "Correcteur P ou PI", court: "Correcteur", cat: "cmd", ports: { e: En("g", "écart"), s: So("d", "commande", 0) }, dit: (p) => (p.Ki ? `Kp ${MP.court(p.Kp)} · Ki ${MP.court(p.Ki)}` : `Kp = ${MP.court(p.Kp)}`), quoi: "P : la commande est proportionnelle à l'écart. I : elle grandit tant qu'il reste un écart, et finit par l'annuler.", loi: "commande = Kp·ε + Ki·∫ε dt, entre mini et maxi",
  par: [{ id: "Kp", nom: "Gain proportionnel Kp", u: "", v: 1 }, { id: "Ki", nom: "Gain intégral Ki", u: "1/s", v: 0 }, { id: "min", nom: "Commande mini", u: "", v: 0 }, { id: "max", nom: "Commande maxi", u: "", v: 1, aide: "Le rapport cyclique d'un hacheur s'arrête à 1." }], z: ["si", "si"],
  f(C) { const p = C.p, e = C.s[0] || 0, v = p.Kp * e + C.z[1], u = borne(v, p.min, p.max); C.r[0] = C.z[0] - u; C.r[1] = C.dz[1] - (p.Ki ? p.Ki * e + ((u - v) * Math.max(p.Ki, 1e-9)) / Math.max(Math.abs(p.Kp), 0.05) : 0); }, img: D(-23, -16, 46, 32, "i4", 4) + Tx(0, 6, "P I", 17, "iw2")
};
L.gain = {
  nom: "Gain", cat: "cmd", ports: { e: En("g", "entrée"), s: So("d", "sortie", 0) }, dit: (p) => `× ${MP.court(p.K)}`, quoi: "Il multiplie un signal, pour l'adapter ou changer d'unité.", loi: "sortie = K·entrée", par: [{ id: "K", nom: "Gain K", u: "", v: 2, frac: 1 }], z: ["si"], f(C) { C.r[0] = C.z[0] - C.p.K * (C.s[0] || 0); }, img: P("M-18 -17V17L20 0Z", "i4") + Tx(-7, 5, "K", 14, "iw2")
};
L.thermostat = {
  nom: "Tout ou rien", cat: "cmd", ports: { e: En("g", "mesure"), s: So("d", "marche 0 ou 1", 0) }, dit: (p) => `${MP.court(p.v)} ± ${MP.court(p.h / 2)}`, quoi: "Un thermostat, un flotteur : il met en marche en dessous de la consigne, il arrête au-dessus. L'écart entre les deux évite de battre sans arrêt.", loi: "marche si mesure < consigne − h/2 ; arrêt si mesure > consigne + h/2",
  par: [{ id: "v", nom: "Consigne", u: "", v: 60 }, { id: "h", nom: "Écart marche-arrêt h", u: "", v: 4 }], z: ["si"], debut(C) { C.m.on = null; },
  apres(C) { const p = C.p, x = C.s[0] === undefined ? 0 : C.s[0], a = C.m.on; if (C.m.on === null) C.m.on = x < p.v ? 1 : 0; else if (x > p.v + p.h / 2) C.m.on = 0; else if (x < p.v - p.h / 2) C.m.on = 1; if (a !== C.m.on) C.m.saut = 1; }, f(C) { C.r[0] = C.z[0] - (C.m.on === null ? 1 : C.m.on); }, img: P("M-28 14H-6V-13H28M-14 -13V14M12 14V-13M-28 14H12", "ic") + P("M-18 3L-14 -3L-10 3M8 -3L12 3L16 -3")
};

/* =================================================================== MESURER */
const parallele = (id, nom, court, port, lettre, unite, k, aide) => { L[id] = { nom, court, cat: "mes", ports: { m: port, s: So("d", "mesure", 0) }, dit: () => unite, quoi: aide, loi: "il ne prend aucune puissance", par: [], z: ["si"], f(C) { C.q[0] = 0; C.r[0] = C.z[0] - k * C.a[0]; }, img: cadran(lettre), us: unite, para: 1 }; };
const serie = (id, nom, court, d, lettre, unite, k, aide) => { L[id] = { nom, court, cat: "mes", ports: { e: { d, c: "g", n: "entrée" }, s: { d, c: "d", n: "sortie" }, m: So("b", "mesure", 1) }, dit: () => unite, quoi: aide, loi: "il laisse tout passer", par: [], z: [d === "ro" ? "c" : d, "si"], f(C) { const i = C.z[0]; C.q[0] = i; C.q[1] = -i; C.r[0] = C.a[0] - C.a[1] - 1e-7 * i; C.r[1] = C.z[1] - k * i; }, img: P("M-34 0H-19M19 0H34", "ig") + cadran(lettre), us: unite, serie: 1 }; };
parallele("captens", "Capteur de tension", "Tension", El("g", "bornes"), "V", "V", 1, "Il se branche en parallèle, entre les deux fils.");
serie("capcour", "Capteur de courant", "Courant", "el", "A", "A", 1, "Il se branche en série : tout le courant le traverse.");
parallele("capvrot", "Capteur de vitesse de rotation", "Vitesse ω", Ro("g", "arbre"), "ω", "rad/s", 1, "Il se branche en parallèle, sur l'arbre : un codeur, un tachymètre.");
serie("capcouple", "Capteur de couple", "Couple", "ro", "C", "N·m", 1, "Il se branche en série : tout le couple passe par lui.");
parallele("capvit", "Capteur de vitesse", "Vitesse v", Tr("g", "sur la pièce"), "v", "m/s", 1, "Il se branche en parallèle, sur la pièce qui bouge.");
serie("capforce", "Capteur de force", "Force", "tr", "F", "N", 1, "Il se branche en série : toute la force passe par lui.");
L.cappos = { nom: "Capteur de position", court: "Position", cat: "mes", ports: { m: Tr("g", "sur la pièce"), s: So("d", "mesure", 0) }, dit: () => "m", quoi: "Il donne la distance parcourue depuis le départ.", loi: "x = ∫v dt", par: [], z: ["si"], cumul: [0], f(C) { C.q[0] = 0; C.r[0] = C.dz[0] - C.a[0]; }, img: cadran("x"), us: "m", para: 1 };
parallele("captemp", "Capteur de température", "Température", Th("g", "au contact"), "T", "°C", 1, "Il touche ce qu'on mesure.");
parallele("caphaut", "Capteur de hauteur d'eau", "Hauteur", Hy("g", "au pied"), "H", "m", 1 / (RHO * G), "Un capteur de pression au pied de la colonne : il lit la hauteur d'eau au-dessus de lui.");

/* ---------- nombres courts, pour les étiquettes ---------- */
const EXP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
MP.nb = (v, c = 3) => {
  if (v == null || !isFinite(v)) return "—"; if (v === 0) return "0"; const a = Math.abs(v);
  if (a >= 1e6 || a < 1e-3) { const e = Math.floor(Math.log10(a) + 1e-9), m = Number((v / Math.pow(10, e)).toPrecision(c)); return `${String(m).replace(".", ",").replace("-", "−")}·10${String(e).replace(/./g, (x) => EXP[x])}`; }
  const y = Number(v.toPrecision(c)), d = Math.max(0, c - 1 - Math.floor(Math.log10(Math.abs(y)) + 1e-9)), [e, f] = Math.abs(y).toFixed(d).split("."); return (y < 0 ? "−" : "") + e.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f") + (f ? "," + f : "");
};
MP.court = (v) => (typeof v !== "number" ? String(v) : MP.nb(v, 4).replace(/(,\d*?)0+(?=$|·)/, "$1").replace(/,(?=$|·)/, ""));
MP.rapport = (r) => { const n = 1 / r; return Math.abs(r) < 1 && Math.abs(n - Math.round(n)) < 1e-6 * Math.abs(n) ? `1/${Math.round(n)}` : MP.court(r); };
// ce que l'élève tape : « 0,75 », « 1/30 », « 3,4·10⁻⁷ », « 3.4e-7 »
MP.lireNb = (t) => {
  let s = String(t == null ? "" : t).replace(/[\s\u202f\u00a0]/g, "").replace(/−/g, "-").replace(/,/g, "."); if (!s) return NaN;
  s = s.replace(/(?:[·×x*.]10(?:\^|(?=[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹+-]))|e)([⁻⁺+-]?[⁰¹²³⁴⁵⁶⁷⁸⁹\d]+)$/i, (m, e) => "e" + e.replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (c) => ({ "⁻": "-", "⁺": "+" })[c] || "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)));
  const n = "[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?"; if (new RegExp(`^${n}$`, "i").test(s)) return Number(s); const f = new RegExp(`^(${n})\\/(${n})$`, "i").exec(s); return f && Number(f[2]) !== 0 ? Number(f[1]) / Number(f[2]) : NaN;
};
})(typeof window !== "undefined" ? (window.SIP = window.SIP || {}) : (globalThis.SIP = globalThis.SIP || {}));
