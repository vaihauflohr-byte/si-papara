/* =====================================================================
   SI Papara — Usine 3D : la machine (27 décembre 2026)
   Aucun affichage ici : ce fichier tourne aussi sous Node (outils/essais/usine.js).

   Une LIGNE : { titre, pieces: [{ id, t: type, x, z, r: quarts de tour, p: { réglages }, n: { borne: mnémonique }, a: { borne: adresse }, d: { borne: ce qu'elle fait } }], flux: {…} }
     le sol est en mètres, x vers la droite, z vers celui qui regarde ; un quart de tour envoie x sur z.
   Une PIÈCE du catalogue (U.PIECES) dit : ses réglages (par), ses entrées et sorties d'automate (es), la place qu'elle prend (emprise),
     ce qu'elle porte (surfaces), ce qui arrête un colis (murs), et ce qu'elle fait à chaque pas (pas, capte).
   Un MONDE la fait vivre : new U.Monde(ligne, { graine }), puis, à chaque pas de 1/60 s :
     m.entrees() → les 16 entrées ; m.sorties(Q) ← les 12 sorties ; m.pas()
   Les colis : des boîtes toujours droites (elles ne tournent que sur une table tournante). Un tapis les entraîne par frottement ;
     deux colis, une butée, une barrière latérale ou un poussoir se repoussent sans se traverser ; sans appui sous leur centre, ils tombent, par terre ou sur un colis déjà tombé ; un colis tombé est ramassé au bout de 15 s.
   ===================================================================== */
(function (g) {
"use strict";
const SIP = (g.SIP = g.SIP || {}), U = (SIP.USINE = SIP.USINE || {});
const DT = (U.DT = 1 / 60), HT = (U.HT = 0.75), LB = (U.LB = 0.38), G = 9.81, MU = 0.6, RAMASSE = (U.RAMASSE = 15);   // HT : hauteur du dessus des tapis ; LB : demi-largeur de la bande
const COS = [1, 0, -1, 0], SIN = [0, 1, 0, -1], entre = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- des tirages rejouables ---------- */
U.alea = (graine) => { let a = graine >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
U.hacher = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };

/* ---------- du repère d'une pièce au sol de l'usine ---------- */
U.tr = (q, x, z) => [q.x + x * COS[q.r & 3] - z * SIN[q.r & 3], q.z + x * SIN[q.r & 3] + z * COS[q.r & 3]];
U.dir = (q, x, z) => [x * COS[q.r & 3] - z * SIN[q.r & 3], x * SIN[q.r & 3] + z * COS[q.r & 3]];
U.rect = (q, x0, x1, z0, z1) => { const a = U.tr(q, x0, z0), b = U.tr(q, x1, z1); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]) }; };
// et retour : un point du sol dans le repère de la pièce
U.loc = (q, X, Z) => { const x = X - q.x, z = Z - q.z, c = COS[q.r & 3], s = SIN[q.r & 3]; return [x * c + z * s, -x * s + z * c]; };

/* ---------- les colis ---------- */
U.COLIS = {
  petit: { nom: "petit colis", l: 0.4, h: 0.24 },
  grand: { nom: "grand colis", l: 0.4, h: 0.5 },
  caisse: { nom: "caisse", une: true, l: 0.4, h: 0.3, ouverte: true }                // ouverte dessus : une trémie la remplit (c.plein, de 0 à 1)
};

/* =====================================================================
   LE CATALOGUE DES PIÈCES
   ===================================================================== */
const P = (U.PIECES = {});
P.tapis = {
  nom: "Tapis", cat: "Transport", dit: "Il emporte les colis dans le sens de la flèche.",
  par: [{ id: "L", nom: "Longueur", choix: [[1, "1 m"], [2, "2 m"], [3, "3 m"], [4, "4 m"], [5, "5 m"], [6, "6 m"]], d: 3 }, { id: "v", nom: "Vitesse", choix: [[0.3, "lente (0,3 m/s)"], [0.5, "normale (0,5 m/s)"], [0.8, "rapide (0,8 m/s)"]], d: 0.5 }, { id: "deux", nom: "Sens", choix: [[0, "un seul sens"], [1, "deux sens"]], d: 0 }],
  es: (q) => (q.p.deux ? [{ c: "av", s: "Q", pre: "KM", dit: "moteur du tapis, en avant" }, { c: "ar", s: "Q", pre: "KM", dit: "moteur du tapis, en arrière" }] : [{ c: "av", s: "Q", pre: "KM", dit: "moteur du tapis" }]),
  emprise: (p) => [0, p.L, -0.5, 0.5], etat: () => ({ v: 0, u: 0 }),
  pas(q, dt) { const s = (q.out.av ? 1 : 0) - (q.p.deux && q.out.ar ? 1 : 0), but = s * q.p.v * (q.panne === "lent" ? 0.32 : q.panne === "bloque" ? 0 : 1); q.e.v += entre(but - q.e.v, -2.2 * dt, 2.2 * dt); if (Math.abs(q.e.v) < 1e-5) q.e.v = 0; q.e.u += q.e.v * dt; },
  surfaces: (q) => [Object.assign(U.rect(q, 0.02, q.p.L - 0.02, -LB, LB), { y: HT, q })],
  allure(q, s) { const d = U.dir(q, q.e.v, 0); s.vx = d[0]; s.vz = d[1]; },
  // les barrières latérales : ouvertes là où un autre tapis part ou arrive, et devant un poussoir
  murs(q, W) { const L = []; for (const c of [-1, 1]) for (const s of U.rives(q, c, W)) L.push(Object.assign(U.rect(q, s[0], s[1], c * 0.42 - 0.02, c * 0.42 + 0.02), { y0: HT, y1: HT + 0.13, q, vers: s.g ? U.dir(q, 0, -c) : null })); return L; }
};
P.arrivee = {
  nom: "Arrivée des colis", cat: "Transport", dit: "Un tunnel posé sur le début d'un tapis : les colis en sortent.",
  par: [{ id: "esp", nom: "Écart entre les colis", choix: [[2.7, "large"], [1.6, "moyen"], [1.0, "serré"]], d: 2.7 }, { id: "quoi", nom: "Colis", choix: [["melange", "petits et grands"], ["petit", "petits"], ["grand", "grands"], ["caisse", "caisses à remplir"]], d: "melange" }],
  es: () => [], emprise: () => [-0.5, 0.5, -0.5, 0.5], surTapis: true, etat: () => ({ n: 0, der: null, esp: 0, bat: 0 }),
  pas(q, dt, W) {
    const e = q.e, F = W.flux, [X, Z] = U.tr(q, -0.22, 0); if (F.stop || (F.n && e.n >= F.n) || (F.seul && F.seul !== q.id)) return;   // flux d'une mission : seul (une seule arrivée donne), espDe (un écart par arrivée)
    if (e.der && e.der.vit) { const d = Math.hypot(e.der.x - X, e.der.z - Z); if (d < e.esp) return; }
    if (W.colis.some((c) => Math.abs(c.x - X) < 0.46 && Math.abs(c.z - Z) < 0.46 && Math.abs(c.y - HT) < 0.5)) return;
    const k = F.suite ? { p: "petit", g: "grand" }[F.suite[e.n % F.suite.length]] : q.p.quoi === "melange" ? W.tirerTaille() : q.p.quoi, esp = (F.espDe && F.espDe[q.id]) || F.esp || [q.p.esp, q.p.esp * 1.25];
    e.der = W.poser(k, X, Z); e.n++; e.esp = esp[0] + (esp[1] - esp[0]) * W.r();
  }
};
P.depart = {
  nom: "Départ des colis", cat: "Transport", dit: "Un tunnel posé sur la fin d'un tapis : les colis y entrent et partent.",
  par: [{ id: "attend", nom: "On y attend", choix: [["tout", "tous les colis"], ["petit", "les petits"], ["grand", "les grands"], ["pleine", "les caisses pleines"]], d: "tout" }],
  es: () => [], emprise: () => [-0.5, 0.5, -0.5, 0.5], surTapis: true, etat: () => ({ bons: 0, faux: 0, bat: 0 }),
  pas(q, dt, W) { for (const c of W.colis.slice()) { const [x, z] = U.loc(q, c.x, c.z); if (Math.abs(z) < 0.45 && x > -0.12 && x < 0.5 && c.y > 0.3) { const ok = q.p.attend === "tout" || q.p.attend === c.k || (q.p.attend === "pleine" && c.plein >= 0.9); q.e[ok ? "bons" : "faux"]++; W.enlever(c); W.dire("parti", { c, q, ok }); } } }
};
P.cellule = {
  nom: "Cellule photoélectrique", cat: "Capteurs", dit: "Elle vaut 1 quand un colis coupe le rayon. Basse : tous les colis. Haute : les grands seulement.",
  par: [{ id: "h", nom: "Hauteur du rayon", choix: [["bas", "basse : tous les colis"], ["haut", "haute : les grands"]], d: "bas" }, { id: "mode", nom: "Modèle", choix: [["reflex", "avec réflecteur en face"], ["prox", "sans réflecteur, de près"]], d: "reflex" }],
  es: (q) => [{ c: "b", s: "I", pre: "B", dit: q.p.h === "haut" ? "cellule haute : un grand colis" : "cellule basse : un colis" }],
  emprise: () => [-0.1, 0.1, -0.5, 0.5], surTapis: true, etat: () => ({ z: 0.44 }),
  capte(q, W) {                                                                 // le rayon part de z = −0,46 et va vers +z ; e.z : là où il s'arrête
    const y = HT + (q.p.h === "haut" ? 0.37 : 0.11), a = U.tr(q, 0, -0.45), b = U.tr(q, 0, q.p.mode === "prox" ? 0.2 : 0.45), x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), z0 = Math.min(a[1], b[1]), z1 = Math.max(a[1], b[1]); let t = 9;
    for (const c of W.colis) if (y > c.y && y < c.y + c.h && c.x + c.lx / 2 > x0 && c.x - c.lx / 2 < x1 && c.z + c.lz / 2 > z0 && c.z - c.lz / 2 < z1) { const m = [U.loc(q, c.x - c.lx / 2, c.z - c.lz / 2)[1], U.loc(q, c.x + c.lx / 2, c.z + c.lz / 2)[1]]; t = Math.min(t, Math.max(-0.45, Math.min(...m))); }
    q.in.b = t < 9; q.e.z = t < 9 ? t : q.p.mode === "prox" ? 0.2 : 0.45;
  }
};
/* ---------- la trémie de remplissage (29 décembre 2026) ----------
   Une caisse est « dessous » quand son milieu est à moins de 14 cm de l'axe du bec : le produit tombe dedans.
   e.o : ouverture de la vanne (0 à 1, en 1/8 s). Vanne ouverte : la caisse dessous se remplit (pleine en p.t secondes) ; sans caisse,
   le produit tombe sur le tapis (« renverse »). Au-delà de 110 %, la caisse déborde. Après la fermeture, le bec goutte encore
   pendant flux.goutte secondes (réglé par la mission ; 0 : jamais) : une caisse qui part trop tôt laisse tomber ces gouttes sur le tapis. */
const SOUS = (U.SOUS = 0.14), sousTremie = (q, W) => W.colis.find((c) => { if (c.plein == null || Math.abs(c.y - HT) > 0.05) return false; const [x, z] = U.loc(q, c.x, c.z); return Math.abs(x) < SOUS && Math.abs(z) < SOUS; }) || null;
P.doseur = {
  nom: "Trémie de remplissage", cat: "Actionneurs", dit: "Une trémie au-dessus du tapis. Vanne commandée (1) : le produit coule dans la caisse qui est dessous. Elle dit aussi si une caisse est là, et si elle est pleine.",
  par: [{ id: "t", nom: "Une caisse est pleine en", choix: [[2, "2 s"], [3, "3 s"], [4, "4 s"]], d: 3 }],
  es: () => [{ c: "yv", s: "Q", pre: "YV", dit: "vanne de la trémie (1 : le produit coule)" }, { c: "pos", s: "I", pre: "B", dit: "une caisse est sous la trémie" }, { c: "plein", s: "I", pre: "B", dit: "la caisse sous la trémie est pleine" }],
  emprise: () => [-0.35, 0.35, -0.5, 0.5], surTapis: true, etat: () => ({ o: 0, coule: false, goutte: 0, perdu: 0, dit: false, niv: -1 }),
  pas(q, dt, W) {
    const e = q.e, avant = e.coule; e.o = entre(e.o + (q.out.yv && q.panne !== "bloque" ? 8 : -8) * dt, 0, 1); e.coule = e.o > 0.5;
    if (e.coule) e.goutte = 0; else if (avant) e.goutte = W.flux.goutte || 0; else e.goutte = Math.max(0, e.goutte - dt);
    const c = sousTremie(q, W); e.niv = c ? c.plein : -1;
    if (e.coule && c) { c.plein += dt / q.p.t; if (c.plein > 1.1) { c.plein = 1.1; if (!c.deborde) { c.deborde = true; W.dire("renverse", { q, c, cause: "deborde" }); } } }
    if ((e.coule || e.goutte > 0) && !c) { e.perdu += dt; if (e.perdu > 0.1 && !e.dit) { e.dit = true; W.dire("renverse", { q, cause: e.coule ? "vide" : "goutte" }); } } else { e.perdu = 0; if (!e.coule && e.goutte <= 0) e.dit = false; }
  },
  capte(q, W) { const c = sousTremie(q, W); q.in.pos = !!c; q.in.plein = !!c && c.plein >= 1; }
};
const COURSE = (U.COURSE = 0.8);
P.poussoir = {
  nom: "Poussoir", cat: "Actionneurs", dit: "Un vérin pneumatique : il sort tant que l'électrovanne est commandée, et rentre tout seul.",
  par: [{ id: "v", nom: "Vitesse", choix: [[0.6, "lente"], [0.9, "normale"], [1.4, "rapide"]], d: 0.9 }],
  es: () => [{ c: "yv", s: "Q", pre: "YV", dit: "électrovanne du poussoir" }, { c: "re", s: "I", pre: "FC", dit: "poussoir rentré" }, { c: "so", s: "I", pre: "FC", dit: "poussoir sorti" }],
  emprise: () => [-1.5, -0.5, -0.5, 0.5], etat: () => ({ s: 0, v: 0, recul: 0, f: 0 }),
  pas(q, dt) {
    const e = q.e, k = q.panne === "lent" ? 0.18 : 1, av = !!q.out.yv && q.panne !== "bloque", s0 = e.s; if (e.recul > 0.002) { e.s = Math.max(0, e.s - e.recul); e.f = Math.min(1, e.f + 0.1); } else e.f = Math.max(0, e.f - 0.05); e.recul = 0;
    e.s = entre(e.s + (av ? q.p.v * k : -1.1 * q.p.v * k) * dt, 0, COURSE); e.v = (e.s - s0) / dt; q.in.re = e.s <= 0.012; q.in.so = e.s >= COURSE - 0.012;
  },
  murs: (q) => [Object.assign(U.rect(q, -0.40 + q.e.s - 0.30, -0.40 + q.e.s, -0.15, 0.15), { y0: HT + 0.02, y1: HT + 0.28, q, lame: U.dir(q, 1, 0) })], mobile: true
};
P.butee = {
  nom: "Butée", cat: "Actionneurs", dit: "Une plaque qui barre le tapis. Commandée (1), elle se lève et laisse passer ; à 0, elle retombe et retient les colis.",
  par: [], es: () => [{ c: "yv", s: "Q", pre: "YV", dit: "électrovanne de la butée (1 : elle se lève)" }, { c: "ha", s: "I", pre: "FC", dit: "butée levée" }], emprise: () => [-0.1, 0.1, -0.5, 0.5], surTapis: true, etat: () => ({ s: 0 }),
  pas(q, dt, W) {                                                               // e.s : 0 baissée, 1 levée ; elle ne descend pas sur un colis
    const k = q.panne === "lent" ? 0.2 : q.panne === "bloque" ? 0 : 1, dessous = W.colis.find((c) => { const [x, z] = U.loc(q, c.x, c.z); return Math.abs(z) < 0.5 && Math.abs(x) < 0.215 && c.y > 0.3; }), bas = dessous ? Math.min(1, (dessous.h + 0.03) / 0.6) : 0;
    q.e.s = q.out.yv ? Math.min(1, q.e.s + 3 * k * dt) : Math.max(Math.min(q.e.s, bas), q.e.s - 3 * k * dt); q.in.ha = q.e.s > 0.98;
  },
  murs: (q) => (q.e.s > 0.9 ? [] : [Object.assign(U.rect(q, -0.012, 0.012, -LB, LB), { y0: HT + 0.6 * q.e.s, y1: HT + 0.6 * q.e.s + 0.3, q })]), mobile: true
};
P.toboggan = {
  nom: "Toboggan", cat: "Transport", dit: "Les colis y glissent tout seuls jusqu'au chariot. Mets-le en face d'un poussoir ou au bout d'un tapis.",
  par: [{ id: "attend", nom: "On y attend", choix: [["tout", "tous les colis"], ["petit", "les petits"], ["grand", "les grands"], ["pleine", "les caisses pleines"]], d: "tout" }], es: () => [], emprise: () => [0, 2, -0.5, 0.5], etat: () => ({ bons: 0, faux: 0, pile: 0 }),
  surfaces: (q) => [Object.assign(U.rect(q, 0.02, 1.5, -LB, LB), { y: HT, q, pente: (x, z) => HT - Math.max(0, U.loc(q, x, z)[0] - 0.24) * 0.42 })],
  allure(q, s) { const d = U.dir(q, 0.95, 0); s.vx = d[0]; s.vz = d[1]; },
  murs: (q) => [-1, 1].map((c) => Object.assign(U.rect(q, 0.04, 1.9, c * 0.42 - 0.02, c * 0.42 + 0.02), { y0: 0.2, y1: HT + 0.13, q })),
  pas(q, dt, W) { for (const c of W.colis.slice()) { const [x, z] = U.loc(q, c.x, c.z); if (Math.abs(z) < 0.45 && x > 1.36 && x < 1.9) { const ok = q.p.attend === "tout" || q.p.attend === c.k || (q.p.attend === "pleine" && c.plein >= 0.9); q.e[ok ? "bons" : "faux"]++; W.enlever(c); W.dire("parti", { c, q, ok }); } } }
};
P.pupitre = {
  nom: "Pupitre", cat: "Commande", dit: "Départ, arrêt, acquittement et arrêt d'urgence.",
  par: [], es: () => [{ c: "S1", s: "I", pre: "S", dit: "bouton Départ (1 quand on appuie)" }, { c: "S2", s: "I", pre: "S", dit: "bouton Arrêt (0 quand on appuie)" }, { c: "S3", s: "I", pre: "S", dit: "bouton Acquittement (1 quand on appuie)" }, { c: "AU", s: "I", pre: "AU", dit: "arrêt d'urgence (0 quand il est enfoncé)" }],
  boutons: [{ c: "S1", nom: "Départ", k: "no", coul: "vert" }, { c: "S2", nom: "Arrêt", k: "nf", coul: "rouge" }, { c: "S3", nom: "Acquittement", k: "no", coul: "bleu" }, { c: "AU", nom: "Arrêt d'urgence", k: "au", coul: "au" }],
  emprise: () => [-0.5, 0.5, -0.25, 0.25], etat: () => ({ S1: 0, S2: 0, S3: 0, AU: 0 }),
  capte(q) { for (const b of P.pupitre.boutons) q.in[b.c] = b.k === "no" ? !!q.e[b.c] : !q.e[b.c]; }
};
P.colonne = {
  nom: "Colonne lumineuse", cat: "Commande", dit: "Vert, orange, rouge : elle dit de loin où en est la machine.",
  par: [], es: () => [{ c: "v", s: "Q", pre: "H", dit: "lampe verte" }, { c: "o", s: "Q", pre: "H", dit: "lampe orange" }, { c: "r", s: "Q", pre: "H", dit: "lampe rouge" }], emprise: () => [-0.25, 0.25, -0.25, 0.25], etat: () => ({})
};
P.armoire = { nom: "Armoire électrique", cat: "Commande", dit: "L'automate est dedans. Clique dessus pour le programmer.", par: [], es: () => [], emprise: () => [-0.5, 0.5, -0.25, 0.25], etat: () => ({}) };

/* ---------- les barrières latérales d'un tapis : ses côtés, moins les ouvertures ----------
   Là où un autre tapis ARRIVE par le côté, le bout des barrières sert de guide (g) : il ramène le colis vers le milieu de la bande. */
U.rives = (q, c, W) => {
  const T = [], G = []; const ouvrir = (u, l) => T.push([u - l, u + l]);
  for (const o of W.Q) {
    if (o === q) continue; const pts = o.t === "tapis" ? [[0, 0], [o.p.L, 0]] : o.t === "toboggan" ? [[0, 0]] : null;
    if (pts) for (const [x, z] of pts) { const [X, Z] = U.tr(o, x, z), [u, w] = U.loc(q, X, Z); if (Math.abs(w - c * 0.5) < 0.12 && u > 0 && u < q.p.L && (o.r & 1) !== (q.r & 1)) { ouvrir(u, 0.46); if (o.t === "tapis" && (x > 0 || o.p.deux)) G.push(u); } }
    if (o.t === "poussoir") { const [u, w] = U.loc(q, o.x, o.z), d = U.loc(q, ...U.tr(o, 1, 0)); if (Math.abs(w) < 0.12 && u > 0 && u < q.p.L && Math.abs(d[1] - w) > 0.5) ouvrir(u, d[1] - w > 0 === c > 0 ? 0.46 : 0.24); }
  }
  let L = [[0.03, q.p.L - 0.03]]; for (const [a, b] of T) L = L.flatMap(([x, y]) => (b <= x || a >= y ? [[x, y]] : [[x, a], [b, y]].filter(([m, n]) => n - m > 0.08))); for (const s of L) s.g = G.some((u) => Math.abs(s[0] - u - 0.46) < 0.02 || Math.abs(s[1] - u + 0.46) < 0.02); return L;
};

/* =====================================================================
   LES ADRESSES : chaque borne reçoit la première adresse libre, dans l'ordre des pièces
   ===================================================================== */
U.NE = 16; U.NS = 12;
U.propre = (l) => {                                                            // une ligne venue d'un fichier ou d'un lien : on ne garde que ce qu'on connaît
  const R = { v: 1, titre: String((l && l.titre) || "Ma ligne").slice(0, 60), pieces: [] }, vus = {}; const nb = (v, a, b) => (typeof v === "number" && isFinite(v) ? entre(Math.round(v * 4) / 4, a, b) : 0);
  for (const q of (l && Array.isArray(l.pieces) ? l.pieces : []).slice(0, 60)) {
    if (!q || !Object.prototype.hasOwnProperty.call(P, q.t)) continue; let id = String(q.id || "").replace(/\W/g, "").slice(0, 12) || "p" + (R.pieces.length + 1); while (vus[id]) id += "x"; vus[id] = 1; const p = {}, n = {}, a = {}, d = {};
    for (const o of P[q.t].par) { const v = q.p ? q.p[o.id] : undefined; p[o.id] = o.choix.some((c) => c[0] === v) ? v : o.d; }
    for (const [de, vers, re] of [[q.n, n, /^[A-Za-zÀ-ÿ_][A-Za-z0-9À-ÿ_]{0,15}$/], [q.a, a, /^%[IQ]0\.\d{1,2}$/]]) if (de && typeof de === "object") for (const k of Object.keys(de).slice(0, 8)) if (re.test(String(de[k]))) vers[k] = String(de[k]);
    if (q.d && typeof q.d === "object") for (const k of Object.keys(q.d).slice(0, 8)) d[k] = String(q.d[k]).replace(/[<>]/g, "").slice(0, 70);
    R.pieces.push({ id, t: q.t, x: nb(q.x, -20, 20), z: nb(q.z, -20, 20), r: ((q.r | 0) % 4 + 4) % 4, p, n, a, d });
  }
  if (l && l.flux && typeof l.flux === "object") { const f = {}; if (Array.isArray(l.flux.esp) && l.flux.esp.length === 2 && l.flux.esp.every((v) => typeof v === "number" && v > 0.4 && v < 20)) f.esp = l.flux.esp.slice(); if (/^[pg]{1,60}$/.test(l.flux.suite || "")) f.suite = l.flux.suite; if (l.flux.grands >= 0 && l.flux.grands <= 1) f.grands = +l.flux.grands; R.flux = f; }
  return R;
};
U.adresser = (Q) => {                                                          // Q : les pièces du monde → [{ adr, nom, q, c, s, dit }], et ce qui ne tient plus dans l'automate
  const L = [], pris = {}, noms = {}, trop = []; const taille = { I: U.NE, Q: U.NS };
  const tout = Q.flatMap((q) => P[q.t].es(q).map((b) => ({ q, c: b.c, s: b.s, dit: (q.d && q.d[b.c]) || b.dit, pre: b.pre, veut: q.a && q.a[b.c], nom: (q.n && q.n[b.c]) || "" })));
  for (const b of tout) { const m = /^%([IQ])0\.(\d+)$/.exec(b.veut || ""); if (m && m[1] === b.s && +m[2] < taille[b.s] && !pris[b.veut]) { b.adr = b.veut; pris[b.adr] = 1; } }
  for (const b of tout) if (b.nom) { if (noms[b.nom.toLowerCase()]) b.nom = ""; else noms[b.nom.toLowerCase()] = 1; }
  for (const b of tout) {
    if (!b.adr) { let k = 0; while (k < taille[b.s] && pris[`%${b.s}0.${k}`]) k++; if (k >= taille[b.s]) { trop.push(b); continue; } b.adr = `%${b.s}0.${k}`; pris[b.adr] = 1; }
    if (!b.nom) { let k = 1; if (b.pre === "AU" && !noms.au) b.nom = "AU"; else { while (noms[(b.pre + k).toLowerCase()]) k++; b.nom = b.pre + k; } noms[b.nom.toLowerCase()] = 1; }
    L.push(b);
  }
  const num = (b) => (b.s === "I" ? 0 : 100) + +b.adr.split(".")[1]; L.sort((a, b) => num(a) - num(b)); L.trop = trop; return L;
};

/* =====================================================================
   LE MONDE
   ===================================================================== */
class Monde {
  constructor(ligne, o) {
    o = o || {}; this.ligne = ligne; this.graine = o.graine == null ? 1 : o.graine; this.flux = Object.assign({ grands: 0.5 }, ligne.flux || {}, o.flux || {}); this.suivi = [];
    this.Q = ligne.pieces.map((q) => ({ id: q.id, t: q.t, x: q.x, z: q.z, r: q.r | 0, p: Object.assign(Object.fromEntries(P[q.t].par.map((k) => [k.id, k.d])), q.p), n: q.n || {}, a: q.a || {}, d: q.d || {}, K: P[q.t] }));
    this.ES = U.adresser(this.Q); this.par = {}; for (const b of this.ES) this.par[b.nom] = b; this.pannes = {}; this.defauts = {}; this.zero();
  }
  zero() {                                                                     // tout remettre au départ, avec la même suite de colis
    this.t = 0; this.n = 0; this.colis = []; this.id = 0; this.r = U.alea(this.graine); this.sac = []; this.tombes = 0; this.partis = 0; this.Qs = [];
    for (const q of this.Q) { q.e = q.K.etat ? q.K.etat() : {}; q.in = {}; q.out = {}; q.panne = q.panne || ""; }
    this.S = this.Q.flatMap((q) => (q.K.surfaces ? q.K.surfaces(q) : [])); this.S.forEach((s) => { s.vx = s.vz = 0; }); this.fixes = this.Q.flatMap((q) => (q.K.murs && !q.K.mobile ? q.K.murs(q, this) : [])); this.mobiles = this.Q.filter((q) => q.K.murs && q.K.mobile);
    this.sorties([]); for (const q of this.Q) { if (q.K.pas) q.K.pas(q, 1e-9, this); if (q.K.capte) q.K.capte(q, this); } this.forcer();
  }
  dire(quoi, d) { d = Object.assign({ quoi, t: this.t }, d || {}); for (const f of this.suivi) f(d); }
  // les tailles sortent d'un sac mélangé (4 colis) : jamais une longue suite de la même, et toujours des deux
  tirerTaille() { if (!this.sac.length) { const n = Math.round(4 * this.flux.grands), L = [0, 1, 2, 3].map((k) => (k < n ? "grand" : "petit")); for (let i = 3; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } this.sac = L; } return this.sac.pop(); }
  poser(k, x, z) { const K = U.COLIS[k], c = { id: ++this.id, k, x, z, y: HT, lx: K.l, lz: K.l, h: K.h, vx: 0, vz: 0, vy: 0, porte: true, vit: true, ne: this.t, gene: 0 }; if (K.ouverte) c.plein = 0; this.colis.push(c); this.dire("arrive", { c }); return c; }
  enlever(c) { c.vit = false; const i = this.colis.indexOf(c); if (i >= 0) this.colis.splice(i, 1); this.partis++; }
  /* ---------- l'automate lit et commande ---------- */
  valeur(b) { const v = b.s === "I" ? !!b.q.in[b.c] : !!b.q.out[b.c]; return v; }
  entrees() { const E = new Array(U.NE).fill(false); for (const b of this.ES) if (b.s === "I") { const f = this.pannes[b.nom]; E[+b.adr.split(".")[1]] = f === "0" ? false : f === "1" ? true : !!b.q.in[b.c]; } return E; }
  sorties(Q) { for (const b of this.ES) if (b.s === "Q") { const f = this.pannes[b.nom]; b.q.out[b.c] = f === "0" ? false : f === "1" ? true : !!Q[+b.adr.split(".")[1]]; } }
  bouton(nom, v) { for (const q of this.Q) if (q.t === "pupitre") for (const b of P.pupitre.boutons) { const e = this.ES.find((x) => x.q === q && x.c === b.c); if (e && (e.nom === nom || b.c === nom)) { q.e[b.c] = v ? 1 : 0; P.pupitre.capte(q); this.forcer(); return true; } } return false; }
  /* ---------- une panne : { n: le nom d'une entrée ou d'une sortie, k: sa nature } ----------
     fil    le fil est coupé entre la machine et l'automate : l'autre bout n'a plus rien
     mort   un capteur ne réagit plus (son voyant reste éteint)      colle  il reste à 1 (un bouton : coincé dans cet état)
     bloque un moteur ou un vérin commandé qui ne bouge pas          lent   il bouge trop lentement */
  casser(p) { this.reparer(); const b = p && this.par[p.n]; if (!b) return false; if (p.k === "fil") this.pannes[b.nom] = "0"; else if (b.s === "I") this.defauts[b.nom] = p.k; else b.q.panne = p.k; this.panne = p; this.forcer(); return true; }
  reparer() { this.pannes = {}; this.defauts = {}; this.panne = null; for (const q of this.Q) q.panne = ""; }
  forcer() { for (const n of Object.keys(this.defauts)) { const b = this.par[n]; b.q.in[b.c] = this.defauts[n] === "colle"; if (b.q.t === "cellule" && b.q.in[b.c]) b.q.e.z = -0.43; } }
  /* ---------- un pas de 1/60 s ---------- */
  pas() {
    this.t = ++this.n * DT; for (const q of this.Q) if (q.K.pas) q.K.pas(q, DT, this); for (const s of this.S) if (s.q.K.allure) s.q.K.allure(s.q, s);
    this.bouger(); if (this.tombes) for (const c of this.colis.slice()) if (c.bas && this.t - c.tb > RAMASSE) { c.vit = false; this.colis.splice(this.colis.indexOf(c), 1); }
    for (const q of this.Q) if (q.K.capte) q.K.capte(q, this); this.forcer();
  }
  hauteur(s, x, z) { return s.pente ? s.pente(x, z) : s.y; }
  bouger() {
    const C = this.colis, S = this.S, M = this.mobiles.flatMap((q) => q.K.murs(q, this));
    for (const c of C) {
      c.ox = c.x; c.oz = c.z; let A = 0, X = 0, Z = 0, a0 = 9e9, a1 = -9e9, b0 = 9e9, b1 = -9e9;
      if (c.y > 0) for (const s of S) {
        if (c.vy < -0.01 || Math.abs(this.hauteur(s, c.x, c.z) - c.y) > 0.014) continue; const x0 = Math.max(c.x - c.lx / 2, s.x0), x1 = Math.min(c.x + c.lx / 2, s.x1), z0 = Math.max(c.z - c.lz / 2, s.z0), z1 = Math.min(c.z + c.lz / 2, s.z1); if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) continue;
        const a = (x1 - x0) * (z1 - z0); A += a; X += a * s.vx; Z += a * s.vz; a0 = Math.min(a0, x0); a1 = Math.max(a1, x1); b0 = Math.min(b0, z0); b1 = Math.max(b1, z1);
      }
      const sur = !A && c.y > 0 && c.vy > -0.01 ? C.find((o) => o !== c && Math.abs(o.y + o.h - c.y) < 0.014 && Math.abs(o.x - c.x) < o.lx / 2 && Math.abs(o.z - c.z) < o.lz / 2) : null; if (sur) { A = 1; X = sur.vx; Z = sur.vz; a0 = b0 = -9e9; a1 = b1 = 9e9; }   // posé sur un autre colis
      const av = c.porte; c.porte = c.y <= 0 || (A > 0 && c.x >= a0 - 0.004 && c.x <= a1 + 0.004 && c.z >= b0 - 0.004 && c.z <= b1 + 0.004);
      const P0 = c.porte && c.y > 0 ? S.find((s) => s.pente && c.x > s.x0 && c.x < s.x1 && c.z > s.z0 && c.z < s.z1 && Math.abs(s.pente(c.x, c.z) - c.y) < 0.014) : null; c.pente = P0 && P0.pente(c.x, c.z) < HT - 0.004 ? P0.q : null;
      if (c.porte) { const k = MU * G * DT, wx = A ? X / A : 0, wz = A ? Z / A : 0; c.vx += entre(wx - c.vx, -k, k); c.vz += entre(wz - c.vz, -k, k); c.vy = 0; c.veut = Math.hypot(wx, wz); }
      else {
        c.veut = 0; c.vy -= G * DT; let y = c.y + c.vy * DT, sol = 0, sous = null; for (const o of C) if (o !== c && o.y + o.h <= c.y + 0.002 && o.y + o.h > sol && Math.abs(o.x - c.x) < o.lx / 2 && Math.abs(o.z - c.z) < o.lz / 2) { sol = o.y + o.h; sous = o; } for (const s of S) { const h = this.hauteur(s, c.x, c.z); if (c.x > s.x0 && c.x < s.x1 && c.z > s.z0 && c.z < s.z1 && h <= c.y + 0.002 && h > sol) { sol = h; sous = null; } }
        if (y <= sol) { y = sol; c.vy = 0; if (!c.bas && c.y > 0 && (sol === 0 || (sous && sous.bas))) { c.bas = true; c.tb = this.t; this.tombes++; this.dire("tombe", { c }); } } c.y = y; if (av && c.tombe == null) { c.tombe = Math.atan2(c.vz, c.vx); const e = ((Math.imul(c.id, 2654435761) >>> 0) / 4294967296 - 0.5) * 0.9, n = Math.hypot(c.vx, c.vz) || 1, ux = c.vx / n, uz = c.vz / n; c.vx -= uz * e; c.vz += ux * e; }   // il part un peu de travers : un tas, pas une file
      }
      c.x += c.vx * DT; c.z += c.vz * DT; c.px = c.x; c.pz = c.z; if (P0 && c.x > P0.x0 && c.x < P0.x1 && c.z > P0.z0 && c.z < P0.z1) c.y = P0.pente(c.x, c.z);
    }
    const F = this.fixes, pousse = (c, m, dur) => {                               // sortir le colis d'un obstacle, par le plus court (ou dans le sens de la lame)
      if (c.y >= m.y1 - 0.004 || c.y + c.h <= m.y0 + 0.004) return 0; const dx0 = c.x + c.lx / 2 - m.x0, dx1 = m.x1 - (c.x - c.lx / 2), dz0 = c.z + c.lz / 2 - m.z0, dz1 = m.z1 - (c.z - c.lz / 2); if (dx0 <= 0 || dx1 <= 0 || dz0 <= 0 || dz1 <= 0) return 0;
      if (m.lame) { const [lx, lz] = m.lame, p = lx > 0 ? dx1 : lx < 0 ? dx0 : lz > 0 ? dz1 : dz0; if (p < 0.14) { if (dur) { c.x += lx * p; c.z += lz * p; } return p; } }
      const p = Math.min(dx0, dx1, dz0, dz1); if (dur) { if (p === dx0) c.x -= p; else if (p === dx1) c.x += p; else if (p === dz0) c.z -= p; else c.z += p;
        const g = m.vers; if (g && (g[0] ? p === dz0 || p === dz1 : p === dx0 || p === dx1) && (c.x - (m.x0 + m.x1) / 2) * g[0] + (c.z - (m.z0 + m.z1) / 2) * g[1] > 0) { c.x += g[0] * 0.008; c.z += g[1] * 0.008; } }   // le bout d'une barrière, à une jonction : un guide
      return p;
    };
    for (let it = 0; it < 10; it++) {
      for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        const a = C[i], b = C[j]; if (a.y >= b.y + b.h - 0.004 || b.y >= a.y + a.h - 0.004) continue; const px = (a.lx + b.lx) / 2 - Math.abs(a.x - b.x), pz = (a.lz + b.lz) / 2 - Math.abs(a.z - b.z); if (px <= 0 || pz <= 0) continue;
        if (px < pz) { const s = a.x < b.x ? -0.5 : 0.5; a.x += s * px; b.x -= s * px; } else { const s = a.z < b.z ? -0.5 : 0.5; a.z += s * pz; b.z -= s * pz; }
      }
      for (const c of C) { for (const m of M) pousse(c, m, true); for (const m of F) pousse(c, m, true); }
    }
    for (const c of C) {
      const ex = c.x - c.px, ez = c.z - c.pz, l = Math.hypot(ex, ez); if (l > 0.03) { c.x = c.px + (ex * 0.03) / l; c.z = c.pz + (ez * 0.03) / l; }   // un colis coincé s'écarte (1,8 m/s au plus), il n'est pas éjecté
      for (const m of M) { const p = pousse(c, m, false); if (p > 0.002 && p < 0.14) m.q.e.recul = Math.max(m.q.e.recul, p); }
      c.vx = (c.x - c.ox) / DT; c.vz = (c.z - c.oz) / DT; const n = Math.hypot(c.vx, c.vz); if (n > 2) { c.vx *= 2 / n; c.vz *= 2 / n; } if (Math.abs(c.vx) < 1e-6) c.vx = 0; if (Math.abs(c.vz) < 1e-6) c.vz = 0;
      c.gene = c.porte && c.y > 0 && c.veut > 0.1 && Math.hypot(c.vx, c.vz) < 0.02 ? c.gene + DT : 0;
    }
  }
  // chercher une pièce par son nom ou celui d'une de ses bornes
  piece(id) { return this.Q.find((q) => q.id === id) || (this.par[id] && this.par[id].q) || null; }
}
U.Monde = Monde;

/* ---------- la machine et son automate : un tour = lire, calculer, commander, avancer ---------- */
class Machine {
  constructor(ligne, prog, o) { this.m = new Monde(ligne, o); this.marche = false; this.main = {}; this.charger(prog); }
  charger(prog) { const SA = g.SchemasAutomate; this.api = prog && SA ? SA.creerAutomate(prog, U.NE, U.NS) : null; this.S = []; }
  demarrer() { if (this.api) this.api.demarrer(this.m.t * 1000); this.marche = true; }
  arreter() { this.marche = false; this.S = []; }
  tour() {
    let Q = []; const I = this.m.entrees(); if (this.marche && this.api) Q = this.api.scan(I, this.m.t * 1000).Q; else for (const b of this.m.ES) if (b.s === "Q" && this.main[b.nom]) Q[+b.adr.split(".")[1]] = true;   // automate à l'arrêt : les sorties se commandent à la main
    this.S = Q; this.m.entreesVues = I; this.m.sortiesVues = Q; this.m.run = this.marche; this.m.sorties(Q); this.m.pas();
  }
}
U.Machine = Machine;
if (typeof module === "object" && module.exports) module.exports = U;
})(typeof window !== "undefined" ? window : globalThis);
