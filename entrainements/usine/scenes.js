/* =====================================================================
   SI Papara — Usine 3D : les scènes et leurs missions (27 au 29 décembre 2026)
   Une SCÈNE : { id, titre, court, dit, ligne(v), vue: l'œil au départ, missions: [...] }   v : la commande de l'étudiant (elle change de l'un à l'autre)
   Une MISSION : { id, titre, niveau, demande(v), rappel, indice(v), flux(v) : l'arrivée des colis, etapes(v) : ce que « Vérifier » contrôle,
     essai(T, v) : le contrôle lui-même, écrit comme une recette (un générateur : chaque « yield » laisse passer un pas de la machine) }
   « Vérifier » joue l'essai sur la machine de l'étudiant et s'arrête à l'instant de l'erreur, avec sa raison (U.Essai).
   Pas de programme solution ici : le dépôt est public. Aucun affichage : ce fichier tourne aussi sous Node (outils/essais/usine.js).
   ===================================================================== */
(function (g) {
"use strict";
const U = g.SIP.USINE;

/* ---------- la commande de chaque étudiant : même machine, données différentes ---------- */
U.commande = (qui) => { const r = U.alea(U.hacher("usine:" + qui)); const cote = r() < 0.5 ? "grand" : "petit"; return { cote, autre: cote === "grand" ? "petit" : "grand", lot: 3 + Math.floor(r() * 3), T: 2 + Math.floor(r() * 4), avant: r() < 0.5 ? 1 : 0 }; };
const QUAI = { grand: "bateau", petit: "avion" }, PL = { grand: "grands", petit: "petits" };

/* =====================================================================
   VÉRIFIER : l'essai avance en même temps que la machine
   ===================================================================== */
class Echec { constructor(dit, ou) { this.dit = dit; this.ou = ou || null; } }
class Essai {
  constructor(K, mission, v) { this.K = K; this.m = K.m; this.v = v; this.regles = []; this.faites = []; this.fini = null; this.etapes = mission.etapes(v); this.par = {}; this.casses = []; this.m.suivi.push((d) => { this.ev = d; for (const f of this.regles) if (f.sur) this.juger(f.f(d)); }); this.fil = mission.essai(this, v); }
  juger(dit, ou) { if (dit && !this.fini) this.fini = { ok: false, dit: typeof dit === "string" ? dit : dit.dit, ou: ou || (dit && dit.ou) || null, i: this.faites.length }; }
  pas() { const r = this.avance(); if (r && this.casses.length) this.ranger(); return r; }   // à appeler juste avant chaque tour de la machine ; l'essai fini, sa panne est enlevée
  avance() {
    if (this.fini) return this.fini; for (const r of this.regles) if (!r.sur) { const d = r.f(); if (d) { this.juger(d); return this.fini; } }
    try { if (this.fil.next().done && !this.fini) this.fini = { ok: true }; } catch (e) { if (!(e instanceof Echec)) throw e; this.juger(e.dit, e.ou); } return this.fini;
  }
  ok(i) { this.faites[i] = true; }
  rate(dit, ou) { throw new Echec(dit, ou); }
  // les sorties et les entrées, par leur nom
  s(n) { const b = this.m.par[n]; return b ? this.m.valeur(b) : false; }
  *dors(s) { const t = this.m.t + s - 1e-6; while (this.m.t < t) yield; }
  *attends(f, max, dit, ou) { const t = this.m.t + max; while (!f()) { if (this.m.t > t) this.rate(typeof dit === "function" ? dit() : dit, ou); yield; } }
  *garde(s, f, dit, ou) { const t = this.m.t + s; while (this.m.t < t) { if (!f()) this.rate(typeof dit === "function" ? dit() : dit, ou); yield; } }
  *appuie(n, s) { this.m.bouton(n, 1); yield* this.dors(s || 0.3); this.m.bouton(n, 0); yield* this.dors(0.1); }
  toujours(f) { const r = { f }; this.regles.push(r); return r; }               // f rend une phrase quand c'est raté
  surEvenement(f) { const r = { f, sur: 1 }; this.regles.push(r); return r; }
  lever(r) { const i = this.regles.indexOf(r); if (i >= 0) this.regles.splice(i, 1); }
  // une panne que l'essai pose lui-même sur une pièce (rem4) ; la page l'enlève quand l'essai est fini (ranger)
  casser(q, k) { q.panne = k; this.casses.push(q); }
  ranger() { for (const q of this.casses) q.panne = ""; this.casses = []; }
}
U.Essai = Essai; U.Echec = Echec;
// jouer un essai jusqu'au bout sans rien montrer ; rend le verdict (et l'instant)
U.jouer = (scene, mission, prog, v, graine, max) => { const K = new U.Machine(U.propre(scene.ligne(v)), prog, { graine, flux: mission.flux(v) }), T = new Essai(K, mission, v); K.demarrer(); let r = null; const n = (max || 900) * 60; for (let i = 0; i < n && !r; i++) { r = T.pas(); if (!r) K.tour(); } return Object.assign({ t: K.m.t, faites: T.faites }, r || { ok: false, dit: "L'essai est trop long : la machine n'avance plus." }); };

/* =====================================================================
   LE TRI DE COLIS PAR TAILLE — un entrepôt du port de Papeete : les petits colis partent en avion, les grands en bateau
   ===================================================================== */
const TAPIS = ["KM1", "KM2", "KM3"], NT = { KM1: "le tapis d'entrée (KM1)", KM2: "le tapis tout droit (KM2)", KM3: "le tapis du poussoir (KM3)" };
const tournent = (T) => TAPIS.every((k) => T.s(k)), arretes = (T) => TAPIS.every((k) => !T.s(k));
// qui tourne, qui ne tourne pas, en une phrase
const phrase = (T, v, un, des, tous) => { const L = TAPIS.filter((k) => T.s(k) === v); return L.length === 3 ? tous : L.length === 1 ? `${NT[L[0]]} ${un}` : `${L[0]} et ${L[1]} ${des}`; };
const encore = (T) => phrase(T, true, "tourne encore", "tournent encore", "les trois tapis tournent encore"), manque = (T) => phrase(T, false, "ne tourne pas", "ne tournent pas", "aucun tapis ne tourne"), cale = (T) => phrase(T, false, "s'arrête", "s'arrêtent", "tous les tapis s'arrêtent");
function* repos(T) { yield* T.dors(0.2); yield* T.garde(1, () => arretes(T) && !T.s("YV1"), () => `Personne n'a appuyé sur S1, et pourtant ${T.s("YV1") ? "le poussoir sort" : phrase(T, true, "tourne", "tournent", "les trois tapis tournent")}.`); }
function* depart(T) { yield* T.appuie("S1"); if (!tournent(T)) T.rate(`On a appuyé sur S1, mais ${manque(T)}.`); }
function* urgence(T, quoi) {
  T.m.bouton("AU", 1); yield* T.dors(0.25); if (!arretes(T) || T.s("YV1")) T.rate(`L'arrêt d'urgence est enfoncé${quoi || ""}, mais ${T.s("YV1") ? "l'électrovanne YV1 est encore commandée" : encore(T)}. Rappelle-toi : AU vaut 0 quand il est enfoncé.`);
  yield* T.dors(0.8); T.m.bouton("AU", 0); yield* T.garde(1.5, () => arretes(T) && !T.s("YV1"), () => "On a déverrouillé l'arrêt d'urgence, et la machine repart toute seule. C'est interdit : il faut un nouvel appui sur S1.");
}
// un colis au mauvais endroit, tombé, coincé : l'essai s'arrête là
function surveiller(T, o) {
  o = o || {}; T.surEvenement((d) => {
    if (d.quoi === "parti" && !d.ok) return { dit: `Un ${U.COLIS[d.c.k].nom} est parti ${d.c.k === "grand" ? "en avion" : "en bateau"}.${d.c.k === T.v.cote ? " Le poussoir ne l'a pas poussé." : " Il ne fallait pas le pousser."}`, ou: d.q };
    if (d.quoi === "tombe") return { dit: `Un ${U.COLIS[d.c.k].nom} est tombé.`, ou: d.c };
  });
  let dur = 0; T.toujours(() => {
    const c = T.m.colis.find((x) => x.gene > 4); if (c) return { dit: `Un ${U.COLIS[c.k].nom} est coincé : le tapis tourne et il n'avance plus.`, ou: c };
    const p = T.m.Q.find((q) => q.t === "poussoir"); dur = p.out.yv && !p.in.so && p.e.v < 0.05 && p.e.s > 0.02 ? dur + U.DT : 0; if (dur > 1.5) return { dit: "Le poussoir force : un colis est coincé contre la barrière. Est-ce que le tapis d'entrée tournait encore ?", ou: p };
  });
}
function* passer(T, n, max, quoi) { let k = 0; const r = T.surEvenement((d) => { if (d.quoi === "parti") k++; }); let t = T.m.t, k0 = 0; while (k < n) { if (k > k0) { k0 = k; t = T.m.t; } if (T.m.t - t > max) T.rate((typeof quoi === "function" ? quoi() : quoi) || "Plus aucun colis n'arrive au bout : la machine attend quelque chose qui ne vient pas."); yield; } T.lever(r); }

/* =====================================================================
   DEUX LIGNES, UN SEUL TAPIS — une usine de jus de fruits de Moorea : deux lignes de cartons se rejoignent avant le quai.
   La ligne A arrive tout droit, la ligne B par le côté ; la jonction ne prend qu'un colis à la fois.
   ===================================================================== */
const KF = ["KM1", "KM2", "KM3"], NF = { KM1: "le tapis de la ligne A (KM1)", KM2: "le tapis de la ligne B (KM2)", KM3: "le tapis commun (KM3)" };
const tousF = (T) => KF.every((k) => T.s(k)), aucunF = (T) => KF.every((k) => !T.s(k)), sec = (x) => x.toFixed(1).replace(".", ",") + " s";
const ditF = (T, v, un, des, tous) => { const L = KF.filter((k) => T.s(k) === v); return L.length === 3 ? tous : L.length === 1 ? `${NF[L[0]]} ${un}` : `${L[0]} et ${L[1]} ${des}`; };
const encoreF = (T) => ditF(T, true, "tourne encore", "tournent encore", "les trois tapis tournent encore"), manqueF = (T) => ditF(T, false, "ne tourne pas", "ne tournent pas", "aucun tapis ne tourne");
function* reposF(T) { yield* T.dors(0.2); yield* T.garde(1, () => aucunF(T), () => `Personne n'a appuyé sur S1, et pourtant ${ditF(T, true, "tourne", "tournent", "les trois tapis tournent")}.`); }
function* departF(T, v) { yield* T.appuie("S1"); yield* T.attends(() => tousF(T), v.T + 1.5, () => `On a appuyé sur S1, mais ${v.T + 1} s plus tard ${manqueF(T)}.`); }
function* urgenceF(T, v) {
  T.m.bouton("AU", 1); yield* T.dors(0.25); if (!aucunF(T)) T.rate(`L'arrêt d'urgence est enfoncé, mais ${encoreF(T)}. Il arrête tout d'un coup, sans délai. Rappelle-toi : AU vaut 0 quand il est enfoncé.`);
  yield* T.dors(0.8); T.m.bouton("AU", 0); yield* T.garde(v.T + 1.5, () => aucunF(T), () => `On a déverrouillé l'arrêt d'urgence, et ${ditF(T, true, "repart tout seul", "repartent tout seuls", "les trois tapis repartent tout seuls")}. C'est interdit : après un arrêt d'urgence, rien ne repart sans un nouvel appui sur S1.${T.s("KM3") && !T.s("KM1") && !T.s("KM2") ? " Regarde la temporisation de KM3 : son délai ne doit pas reprendre." : ""}`);
}
// deux colis qui se touchent, un colis tombé, coincé, ou qui attend trop longtemps au bout de sa ligne : l'essai s'arrête là
function surveillerF(T, attente) {
  T.surEvenement((d) => { if (d.quoi === "tombe") return { dit: `Un ${U.COLIS[d.c.k].nom} est tombé.`, ou: d.c }; });
  const att = { B1: 0, B2: 0 }, max = attente || 14;
  T.toujours(() => {
    const C = T.m.colis; for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = C[i], b = C[j]; if (a.y > 0.5 && b.y > 0.5 && Math.abs(a.x - b.x) < 0.405 && Math.abs(a.z - b.z) < 0.405) return { dit: a.k !== b.k ? "Deux colis se heurtent à la jonction : celui de la ligne A et celui de la ligne B y sont entrés en même temps." : "Deux colis de la même ligne se heurtent.", ou: a }; }
    const c = C.find((x) => x.gene > 4); if (c) return { dit: `Un ${U.COLIS[c.k].nom} est coincé à la jonction : le tapis de sa ligne s'est arrêté avant qu'il soit passé.`, ou: c };
    for (const [b, k, n] of [["B1", "KM1", "A"], ["B2", "KM2", "B"]]) { att[b] = T.s(b) && !T.s(k) ? att[b] + U.DT : 0; if (att[b] > max) return { dit: `Un colis attend au bout de la ligne ${n} depuis plus de ${max} s, tapis arrêté. Deux causes possibles : la jonction n'est pas rendue quand le colis d'avant a passé B3, ou rien ne remet ${k} en marche pour le colis qui attend.`, ou: T.m.par[b].q }; }
    return null;
  });
}
// f(ligne, l'autre attend) à chaque colis qui part du bout de sa ligne : sa cellule à 1 et son tapis en marche, 4 pas de suite
function lachers(T, f) {
  const L = [["A", "B1", "KM1"], ["B", "B2", "KM2"]], n = { A: 0, B: 0 }, w = { A: 0, B: 0 };
  return T.toujours(() => { let r = null; for (const [x, b, k] of L) w[x] = T.s(b) && !T.s(k) ? w[x] + 1 : 0; for (const [x, b, k] of L) { n[x] = T.s(b) && T.s(k) ? n[x] + 1 : 0; if (n[x] === 4 && !r) r = f(x, w[x === "A" ? "B" : "A"] >= 4); } return r; });
}
// Un seul colis à la fois dans la jonction : entre le moment où un colis part du bout de sa ligne et celui où B3 le voit, aucun autre colis
// ne doit avancer vers la jonction (sa cellule à 1 et son tapis en marche). Sans cette règle, une ligne qui ne s'arrête jamais passait tant que
// les colis ne se touchaient pas. Rendre la jonction dès que B3 voit le colis (front montant) reste permis.
function unAlaFois(T) {
  let occ = "", b3 = false;
  T.toujours(() => { const x = T.s("B3"); if (x && !b3) occ = ""; b3 = x; return null; });
  lachers(T, (x) => { if (occ) return { dit: `Un colis de la ligne ${x} avance vers la jonction alors que le colis d'avant${occ === x ? "" : `, celui de la ligne ${occ},`} n'a pas encore atteint B3. Il devait attendre, son tapis arrêté : un seul colis à la fois.`, ou: T.m.par[x === "A" ? "B1" : "B2"].q }; occ = x; return null; });
}
const LIGNES = (v) => ({ A: PL[v.cote], B: PL[v.autre] });

/* =====================================================================
   REMPLISSAGE DE CAISSES — un atelier de coprah des Tuamotu : une trémie remplit les caisses avant leur départ en goélette.
   Un seul tapis (KM1), une trémie (vanne YV1, B1 : une caisse est dessous, B2 : elle est pleine). Une caisse est pleine en 3 s.
   ===================================================================== */
function* reposR(T) { yield* T.dors(0.2); yield* T.garde(1, () => !T.s("KM1") && !T.s("YV1"), () => `Personne n'a appuyé sur S1, et pourtant ${T.s("YV1") ? "la vanne YV1 est ouverte" : "le tapis KM1 tourne"}.`); if (T.s("H1")) T.rate("La machine est à l'arrêt, et la lampe verte H1 est allumée."); }
function* departR(T) { T.m.bouton("S1", 1); yield* T.dors(0.3); const km = T.s("KM1"), h = T.s("H1"); T.m.bouton("S1", 0); if (!km) T.rate("On appuie sur S1, mais le tapis KM1 ne tourne pas."); if (!h) T.rate("Le tapis tourne, mais la lampe verte H1 reste éteinte."); yield* T.dors(0.5); if (!T.s("KM1")) T.rate("On a lâché S1, et le tapis s'arrête : il faut garder l'ordre en mémoire."); }
function* urgenceR(T) {
  T.m.bouton("AU", 1); yield* T.dors(0.25); if (T.s("KM1") || T.s("YV1")) T.rate(`L'arrêt d'urgence est enfoncé, mais ${T.s("YV1") ? "la vanne YV1 est encore ouverte" : "le tapis KM1 tourne encore"}. Rappelle-toi : AU vaut 0 quand il est enfoncé.`);
  yield* T.dors(0.8); T.m.bouton("AU", 0); yield* T.garde(1.5, () => !T.s("KM1") && !T.s("YV1"), () => `On a déverrouillé l'arrêt d'urgence, et ${T.s("YV1") ? "la vanne se rouvre toute seule" : "le tapis repart tout seul"}. C'est interdit : il faut un nouvel appui sur S1.`);
}
// du produit renversé, une caisse partie sans être pleine, une caisse tombée : l'essai s'arrête là
function surveillerR(T) {
  T.surEvenement((d) => {
    if (d.quoi === "renverse") return { dit: d.cause === "deborde" ? "La caisse déborde : la vanne est restée ouverte alors que la caisse était pleine (B2 = 1)." : d.cause === "goutte" ? "La caisse repart trop tôt : le bec n'a pas fini de se vider, des morceaux tombent sur le tapis." : "Du produit tombe sur le tapis : la vanne YV1 est ouverte et il n'y a pas de caisse dessous (B1 = 0).", ou: d.c || d.q };
    if (d.quoi === "parti" && !d.ok) return { dit: `Une caisse est partie sans être pleine : elle n'est remplie qu'à ${Math.round((d.c.plein || 0) * 100)} %.`, ou: d.q };
    if (d.quoi === "tombe") return { dit: "Une caisse est tombée.", ou: d.c };
  });
}
// une caisse : elle arrive, s'arrête, se remplit, attend (o.T secondes, que le bec se vide), repart. o.a, o.b : étapes à cocher ; o.plein() : au moment où elle est pleine
function* cycleR(T, o) {
  o = o || {}; const tre = T.m.par.YV1 && T.m.par.YV1.q;
  yield* T.attends(() => T.s("B1"), 16, "Aucune caisse n'arrive sous la trémie : le tapis KM1 tourne-t-il ?");
  yield* T.attends(() => T.s("YV1"), 0.6, "Une caisse vide est sous la trémie (B1 = 1), mais la vanne YV1 reste fermée.", tre);
  yield* T.dors(0.45); if (T.s("KM1")) T.rate("Une caisse se remplit sous la trémie, et le tapis tourne encore.", tre); if (o.a != null) T.ok(o.a);
  yield* T.attends(() => T.s("B2"), 6, "La vanne est commandée, mais la caisse ne se remplit pas.", tre); if (o.plein) o.plein();
  yield* T.attends(() => !T.s("YV1"), 0.25, "La caisse est pleine (B2 = 1), mais la vanne YV1 reste ouverte.", tre); const t0 = T.m.t;
  if (o.T) {
    yield* T.attends(() => T.s("KM1"), o.T + 2, `La caisse est pleine depuis plus de ${o.T + 1} s, et le tapis ne repart pas.`, tre); const d = T.m.t - t0;
    if (d < o.T - 0.35) T.rate(`Le tapis repart ${sec(d)} après la fermeture de la vanne. Le bec met ${o.T} s à se vider : la caisse doit attendre ${o.T} s.`, tre); if (d > o.T + 0.8) T.rate(`Le tapis repart ${sec(d)} après la fermeture de la vanne : c'est trop long, le temps demandé est de ${o.T} s.`, tre);
  } else yield* T.attends(() => T.s("KM1"), 0.6, "La caisse est pleine (B2 = 1), mais le tapis ne repart pas.", tre);
  yield* T.attends(() => !T.s("B1"), 4, "Le tapis tourne, mais la caisse pleine reste sous la trémie.", tre); if (o.b != null) T.ok(o.b);
}
// la caisse suivante est sous la trémie et la vanne est ouverte depuis un moment : c'est là qu'on essaie un arrêt
function* enRemplissage(T, s) { yield* T.attends(() => T.s("B1"), 16, "La caisse suivante n'arrive pas sous la trémie."); yield* T.attends(() => T.s("YV1"), 0.6, "Une caisse vide est sous la trémie (B1 = 1), mais la vanne YV1 reste fermée."); yield* T.dors(s || 0.9); }

U.SCENES = [{
  id: "tri", titre: "Tri de colis par taille", court: "Tri de colis", dit: "Entrepôt du port de Papeete : les petits colis partent en avion, les grands en bateau.",
  vue: { c: [-0.35, 0.35, 0.8], d: 9.3, az: 0.42, el: 0.58 },
  ligne: (v) => ({ titre: "Tri de colis par taille", pieces: [
    { id: "pup", t: "pupitre", x: -2.5, z: 2.25, r: 0, d: { S3: "bouton Acquittement (1 quand on appuie)" } },
    { id: "ta1", t: "tapis", x: -4.5, z: 0, r: 0, p: { L: 5 }, n: { av: "KM1" }, d: { av: "moteur du tapis d'entrée" } },
    { id: "ta2", t: "tapis", x: 0.5, z: 0, r: 0, p: { L: 3 }, n: { av: "KM2" }, d: { av: "moteur du tapis tout droit" } },
    { id: "ta3", t: "tapis", x: 0, z: 0.5, r: 1, p: { L: 3 }, n: { av: "KM3" }, d: { av: "moteur du tapis en face du poussoir" } },
    { id: "arr", t: "arrivee", x: -4, z: 0, r: 0 },
    { id: "ce1", t: "cellule", x: -1.5, z: 0, r: 0, p: { h: "bas" }, n: { b: "B1" }, d: { b: "cellule basse : un colis, petit ou grand" } },
    { id: "ce2", t: "cellule", x: -1.5, z: 0, r: 0, p: { h: "haut" }, n: { b: "B2" }, d: { b: "cellule haute : seulement un grand colis" } },
    { id: "ce3", t: "cellule", x: 0.25, z: 0, r: 0, p: { h: "bas", mode: "prox" }, n: { b: "B3" }, d: { b: "un colis est devant le poussoir" } },
    { id: "ver", t: "poussoir", x: 0, z: 0, r: 1, n: { yv: "YV1", re: "V1_RENTRE", so: "V1_SORTI" }, d: { yv: "électrovanne du poussoir (1 : il sort)" } },
    { id: "ce4", t: "cellule", x: 0, z: 2, r: 1, p: { h: "bas" }, n: { b: "B4" }, d: { b: "un colis poussé passe" } },
    { id: "ce5", t: "cellule", x: 2, z: 0, r: 0, p: { h: "bas" }, n: { b: "B5" }, d: { b: "un colis passe tout droit" } },
    { id: "dep", t: "depart", x: 0, z: 3, r: 1, p: { attend: v.cote } }, { id: "ded", t: "depart", x: 3, z: 0, r: 0, p: { attend: v.autre } },
    { id: "col", t: "colonne", x: -1.25, z: 2.25, r: 0, n: { v: "H1", o: "H2", r: "H3" } }, { id: "arm", t: "armoire", x: -2.5, z: -1.75, r: 0 }
  ] }),
  /* La machine du constructeur, pour chercher une panne : le bon fonctionnement, écrit ici en clair (ce n'est pas un programme d'automate).
     rend { demarrer, scan(entrées), etape(), memo() } ; etapes : ce que l'afficheur de la machine dit de chaque étape. */
  etapes: (v) => ["La ligne est arrêtée : elle attend S1.", `Les tapis tournent : elle attend un ${v.cote} colis devant B3.`, "KM1 est arrêté, YV1 = 1 : elle attend V1_SORTI.", "KM1 est arrêté, YV1 = 0 : elle attend V1_RENTRE."],
  memo: (v) => `Un ${v.cote} colis est passé devant B1 et B2 : il sera poussé (H2 allumée).`,
  pilote: (v, m) => {
    const A = {}; for (const b of m.ES) A[b.nom] = +b.adr.split(".")[1]; let e = 0, memo = false;
    return { demarrer() { e = 0; memo = false; }, etape: () => e, memo: () => memo, scan(E) {
      const i = (n) => !!E[A[n]], Q = new Array(U.NS).fill(false); if (!i("S2") || !i("AU")) e = 0; else if (e === 0 && i("S1")) e = 1;
      if (i("B1") && i("B2") === (v.cote === "grand")) memo = true; if (e === 1 && memo && i("B3")) { e = 2; memo = false; } if (e === 2 && i("V1_SORTI")) e = 3; if (e === 3 && i("V1_RENTRE")) e = 1;
      Q[A.KM1] = e === 1 && i("V1_RENTRE"); Q[A.KM2] = Q[A.KM3] = Q[A.H1] = e > 0; Q[A.YV1] = e === 2; Q[A.H2] = memo && e > 0; return { Q, aq: 0 };
    } };
  },
  fluxPannes: { esp: [2.2, 2.7] },
  // ce que dit l'opérateur
  symptomes: { rien: "J'appuie sur Départ, et rien ne se passe.", entree: "Le tapis d'entrée ne démarre pas. Les deux autres tournent.", droit: "Le tapis tout droit ne tourne pas : les colis s'entassent.", face: "Le tapis en face du poussoir ne tourne pas.",
    pas_pousse: (v) => `Les ${PL[v.cote]} colis ne partent plus en ${QUAI[v.cote]} : ils s'en vont avec les ${PL[v.autre]}.`, pousse_tout: (v) => `Le poussoir envoie tous les colis en ${QUAI[v.cote]}, même les ${PL[v.autre]}.`, reste_sorti: "Le poussoir sort au premier colis à pousser, et il ne rentre plus.",
    bloque: "La ligne s'arrête dès qu'un colis à pousser arrive devant le poussoir, et elle ne repart plus.", tapis_lent: "Sur un des tapis, les colis avancent au ralenti.", cadence: "On fait moins de colis que d'habitude : la ligne s'arrête trop longtemps à chaque poussée.", lampe: "La machine marche, mais la lampe verte reste éteinte.",
    arret: "J'appuie sur Arrêt, et la ligne continue.", repart: "J'appuie sur Arrêt : la ligne s'arrête, puis elle repart toute seule.", urgence: "J'appuie sur l'arrêt d'urgence, et la ligne continue !" },
  /* PANNES : les pannes qui se voient, et leur symptôme, selon la commande. Liste FABRIQUÉE par l'essai (node outils/essais/usine.js --pannes), qui la vérifie aussi. */
  pannes: { grand: "S1 fil rien|S1 colle repart|S2 fil rien|S2 colle arret|AU fil rien|AU colle urgence|B1 fil pas_pousse|B1 mort pas_pousse|B2 fil pas_pousse|B2 mort pas_pousse|B2 colle pousse_tout|B3 fil pas_pousse|B3 mort pas_pousse|V1_RENTRE fil entree|V1_RENTRE mort entree|V1_SORTI fil reste_sorti|V1_SORTI mort reste_sorti|V1_SORTI colle pas_pousse|KM1 fil entree|KM1 bloque entree|KM1 lent tapis_lent|KM2 fil droit|KM2 bloque droit|KM2 lent tapis_lent|KM3 fil face|KM3 bloque face|KM3 lent tapis_lent|YV1 fil bloque|YV1 bloque bloque|YV1 lent cadence|H1 fil lampe", petit: "S1 fil rien|S1 colle repart|S2 fil rien|S2 colle arret|AU fil rien|AU colle urgence|B1 fil pas_pousse|B1 mort pas_pousse|B1 colle pousse_tout|B2 fil pousse_tout|B2 mort pousse_tout|B2 colle pas_pousse|B3 fil pas_pousse|B3 mort pas_pousse|B3 colle bloque|V1_RENTRE fil entree|V1_RENTRE mort entree|V1_SORTI fil reste_sorti|V1_SORTI mort reste_sorti|V1_SORTI colle pas_pousse|KM1 fil entree|KM1 bloque entree|KM1 lent tapis_lent|KM2 fil droit|KM2 bloque droit|KM2 lent tapis_lent|KM3 fil face|KM3 bloque face|KM3 lent tapis_lent|YV1 fil bloque|YV1 bloque bloque|YV1 lent cadence|H1 fil lampe" },
  // la commande de l'étudiant, en une phrase (à partir de la deuxième mission)
  commande: (v, i) => (i > 0 ? `Ta commande : le poussoir envoie les <b>${PL[v.cote]} colis</b> en <b>${QUAI[v.cote]}</b>. Les ${PL[v.autre]} continuent tout droit, en ${QUAI[v.autre]}.` : ""),
  // ce qui est écrit au-dessus des deux départs
  pancartes: (v) => [{ q: "dep", t: maj(QUAI[v.cote]), s: "les " + PL[v.cote] }, { q: "ded", t: maj(QUAI[v.autre]), s: "les " + PL[v.autre] }],
  missions: [
    { id: "tri1", titre: "Mets la ligne en marche", niveau: 1,
      demande: () => ["<b>S1</b> met en marche les trois tapis (<b>KM1, KM2, KM3</b>) et la lampe verte <b>H1</b>. On lâche S1 : ça continue.", "<b>S2</b> arrête tout.", "L'arrêt d'urgence <b>AU</b> arrête tout aussi. Quand on le déverrouille, rien ne repart tout seul."],
      rappel: "S2 et AU sont câblés pour valoir <b>1 au repos</b> et <b>0 quand on appuie</b> : un fil coupé arrête la machine. Sur une vraie machine, l'arrêt d'urgence coupe aussi la puissance par un relais de sécurité : on ne compte jamais sur le programme seul.",
      indice: () => "C'est un auto-maintien, comme avec un contacteur : une mémoire « en marche » (par exemple %M0) passe à 1 avec S1, et y reste tant que S2 et AU valent 1. Les tapis et H1 suivent cette mémoire.",
      flux: () => ({ esp: [2.2, 2.8] }), etapes: () => ["Au repos, rien ne tourne", "S1 lance les trois tapis et H1", "S1 lâché, la ligne continue", "S2 arrête tout", "S1 et S2 ensemble : rien ne démarre", "L'arrêt d'urgence arrête tout, rien ne repart seul"],
      *essai(T) {
        yield* repos(T); if (T.s("H1")) T.rate("La machine est à l'arrêt, et la lampe verte H1 est allumée."); T.ok(0);
        T.m.bouton("S1", 1); yield* T.dors(0.3); if (!tournent(T)) T.rate(`On appuie sur S1, mais ${manque(T)}.`); if (!T.s("H1")) T.rate("Les tapis tournent, mais la lampe verte H1 reste éteinte."); T.ok(1);
        T.m.bouton("S1", 0); yield* T.dors(0.1); yield* T.garde(2.5, () => tournent(T) && T.s("H1"), () => `On a lâché S1, et ${T.s("H1") ? cale(T) : "la lampe H1 s'éteint"}. Il faut garder l'ordre en mémoire.`); T.ok(2);
        T.m.bouton("S2", 1); yield* T.dors(0.25); if (!arretes(T)) T.rate(`On appuie sur S2, mais ${encore(T)}.`); if (T.s("H1")) T.rate("Tout est arrêté, mais la lampe verte H1 reste allumée."); T.m.bouton("S2", 0); yield* T.garde(1.2, () => arretes(T), "On a lâché S2, et la ligne repart toute seule."); T.ok(3);
        T.m.bouton("S2", 1); yield* T.dors(0.15); T.m.bouton("S1", 1); yield* T.dors(0.15); yield* T.garde(0.5, () => arretes(T), "S1 et S2 sont appuyés ensemble, et la ligne tourne. L'arrêt doit gagner."); T.m.bouton("S1", 0); yield* T.dors(0.15); T.m.bouton("S2", 0); yield* T.dors(0.3); T.ok(4);
        yield* depart(T); yield* T.dors(1); yield* urgence(T); yield* depart(T); yield* T.dors(0.5); T.ok(5);
      } },
    { id: "tri2", titre: "Repère les colis à pousser", niveau: 2,
      demande: (v) => [`La lampe orange <b>H2</b> s'allume quand un <b>${v.cote} colis</b> passe devant <b>B1</b> et <b>B2</b>.`, "Elle reste allumée jusqu'à ce que ce colis arrive devant <b>B3</b>.", `Pour un ${v.autre} colis, elle ne s'allume jamais.`, "S1, S2 et AU marchent toujours comme avant."],
      rappel: "B1 (rayon bas) voit <b>tous</b> les colis. B2 (rayon haut) ne voit que les <b>grands</b>.",
      indice: (v) => `Le colis avance : devant B3, les cellules B1 et B2 ne le voient plus. Il faut donc une mémoire (par exemple %M1). Elle passe à 1 quand B1 voit un colis ${v.cote === "grand" ? "et que B2 le voit aussi" : "et que B2 ne voit rien"}, et à 0 quand B3 vaut 1.`,
      flux: (v) => ({ esp: [2.2, 2.7], suite: v.cote === "grand" ? "pgpggp" : "gpgppg" }), etapes: (v) => ["S1 met la ligne en marche", `Un ${v.autre} colis passe : H2 reste éteinte`, `Un ${v.cote} colis passe : H2 s'allume`, "H2 reste allumée jusqu'à B3, puis s'éteint", "Encore quatre colis", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        yield* repos(T); yield* depart(T); T.ok(0); const dist = (c) => c.x; let n = 0; const vus = new Set();
        const suivre = function* (c) {
          const p = c.k === v.cote, nom = U.COLIS[c.k].nom; yield* T.attends(() => dist(c) + 0.2 > -1.5 + 0.12, 30, "Le tapis d'entrée ne fait plus avancer les colis."); yield* T.dors(0.1);
          if (p && !T.s("H2")) T.rate(`Un ${nom} est devant B1 et B2, et H2 reste éteinte.`, c); if (!p && T.s("H2")) T.rate(`Un ${nom} est devant B1, et H2 s'allume. Elle est réservée aux ${PL[v.cote]}.`, c); if (p) T.ok(2);
          while (dist(c) + 0.2 < 0.25 - 0.06) { if (p && !T.s("H2")) T.rate("Le colis n'est pas encore arrivé devant B3, et H2 est déjà éteinte.", c); if (!p && T.s("H2")) T.rate(`H2 est allumée, mais c'est un ${nom} qui avance vers B3.`, c); yield; }
          yield* T.attends(() => dist(c) + 0.2 > 0.25 + 0.14, 5, "Le tapis d'entrée s'est arrêté."); if (T.s("H2")) T.rate("Le colis est arrivé devant B3, et H2 reste allumée.", c); T.ok(p ? 3 : 1); n++;
        };
        while (n < 6) { yield* T.attends(() => T.m.colis.some((c) => !vus.has(c)), 25, "Les colis n'avancent plus : le tapis d'entrée doit tourner."); const c = T.m.colis.find((x) => !vus.has(x)); vus.add(c); yield* suivre(c); } T.ok(4);
        yield* urgence(T); T.ok(5);
      } },
    { id: "tri3", titre: "Trie les colis", niveau: 2,
      demande: (v) => [`Les <b>${PL[v.cote]} colis</b> partent en <b>${QUAI[v.cote]}</b> : le poussoir <b>YV1</b> les envoie sur le tapis d'en face. Les ${PL[v.autre]} continuent tout droit, vers l'${v.autre === "petit" ? "avion" : "autre quai"}.`.replace("vers l'autre quai", "vers le bateau"), "Pendant que le poussoir sort et rentre, le tapis d'entrée <b>KM1</b> est arrêté.", "Il repart quand le poussoir est rentré (<b>V1_RENTRE</b>)."],
      rappel: "YV1 = 1 : le poussoir sort. YV1 = 0 : il rentre tout seul. <b>V1_SORTI</b> et <b>V1_RENTRE</b> disent où il est.",
      indice: () => "Pense en étapes : 1. la ligne tourne ; 2. un colis à pousser arrive devant B3 : KM1 s'arrête et YV1 = 1 ; 3. V1_SORTI = 1 : YV1 = 0 ; 4. V1_RENTRE = 1 : KM1 repart. Un GRAFCET s'écrit presque mot pour mot.",
      flux: () => ({ esp: [2.2, 2.7] }), etapes: (v) => ["S1 met la ligne en marche", "KM1 est arrêté pendant que le poussoir travaille", "Dix colis : chacun part au bon endroit", "S2 pendant une poussée : tout s'arrête, le poussoir rentre", "On relance avec S1 : le tri reprend"],
      *essai(T) {
        yield* repos(T); yield* depart(T); T.ok(0); surveiller(T); const p = T.m.Q.find((q) => q.t === "poussoir"); let sorti = false;
        const r = T.toujours(() => { if (p.e.s > 0.06) sorti = true; if (p.e.s > 0.06 && T.s("KM1")) return { dit: "Le poussoir est sorti et le tapis d'entrée KM1 tourne : le colis va partir de travers.", ou: p }; return null; });
        const d = T.surEvenement((e) => { if (e.quoi === "parti" && sorti) T.ok(1); }); yield* passer(T, 10, 45); T.ok(1); T.ok(2); T.lever(d);
        yield* T.attends(() => p.e.s > 0.25 && p.out.yv, 60, "Le poussoir ne sort plus."); T.m.bouton("S2", 1); yield* T.dors(0.25); if (!arretes(T) || T.s("YV1")) T.rate(`On appuie sur S2 pendant que le poussoir sort, mais ${T.s("YV1") ? "YV1 reste à 1" : encore(T)}.`, p); T.m.bouton("S2", 0); yield* T.attends(() => p.in.re, 4, "Le poussoir n'est pas rentré.", p); yield* T.garde(1, () => arretes(T) && !T.s("YV1"), "La ligne est repartie toute seule après S2."); T.ok(3); T.lever(r);
        // le colis interrompu peut rester devant le poussoir : on le retire à la main, comme le ferait l'opérateur
        for (const c of T.m.colis.slice()) if (Math.abs(c.x) < 0.75 && c.z < 1.1) T.m.enlever(c); T.m.dire("retire"); yield* T.dors(0.5); T.neuf = true; yield* T.appuie("S1"); yield* T.attends(() => T.s("KM1") || T.s("YV1"), 3, "On appuie sur S1 après l'arrêt, et la ligne ne repart pas."); yield* T.dors(1); T.ok(4);
      } },
    { id: "tri4", titre: "Prépare un lot", niveau: 3,
      demande: (v) => [`Au bout de <b>${v.lot} ${PL[v.cote]} colis</b> passés devant <b>B4</b>, le lot est complet : <b>KM1</b> et <b>KM2</b> s'arrêtent, et la lampe rouge <b>H3</b> s'allume.`, `Le tapis <b>KM3</b> tourne encore <b>${v.T} s</b> pour vider le quai, puis il s'arrête.`, "La machine attend : S1 ne la relance pas. <b>S3</b> (acquittement) remet le compteur à zéro et relance la ligne."],
      rappel: "Compte les colis avec un compteur (<b>%C0</b>) et le délai avec une temporisation (<b>%TM0</b>). Un colis ne doit compter qu'une fois.",
      indice: (v) => `Le compteur avance d'une unité quand B4 passe de 0 à 1 (front montant, ↑B4). Quand il vaut ${v.lot}, une étape « lot complet » allume H3 et garde KM3 ; ${v.T} s plus tard, KM3 s'arrête. S3 remet %C0 à 0.`,
      flux: (v) => ({ esp: [2.2, 2.6], suite: v.cote === "grand" ? "gpggp" : "pgppg" }), etapes: (v) => ["S1 met la ligne en marche, H3 est éteinte", `Avant ${v.lot} colis, la ligne ne s'arrête pas`, `Au ${v.lot}e colis : KM1 et KM2 s'arrêtent, H3 s'allume`, `KM3 tourne encore ${v.T} s, puis s'arrête`, "S1 ne relance pas la ligne", "S3 relance un lot complet"],
      *essai(T, v) {
        yield* repos(T); yield* depart(T); if (T.s("H3")) T.rate("Le lot commence, et la lampe rouge H3 est déjà allumée."); T.ok(0); surveiller(T);
        for (let tour = 0; tour < 2; tour++) {
          let n = 0, av = T.s("B4"); const cote = T.toujours(() => { const b = T.s("B4"); if (b && !av) n++; av = b; return null; }), t0 = T.m.t; let der = T.m.t, k = 0;
          while (n < v.lot) { if (n > k) { k = n; der = T.m.t; } if (T.s("H3")) T.rate(`H3 s'allume après ${n} colis poussé${n > 1 ? "s" : ""}. Le lot est de ${v.lot}.${tour ? " Est-ce que le compteur est bien revenu à zéro ?" : ""}`); if (T.m.t - der > 45) T.rate(T.s("KM1") ? "Plus aucun colis n'arrive devant B4." : `Le tapis d'entrée est arrêté, et le lot n'est pas complet (${n} colis sur ${v.lot}).${tour ? " Est-ce que S3 a bien tout relancé ?" : ""}`); yield; }
          T.ok(1); const t1 = T.m.t; yield* T.dors(0.35); const p = T.m.Q.find((q) => q.t === "poussoir"); if (!T.s("H3")) T.rate(`${v.lot} colis sont passés devant B4, et H3 ne s'allume pas.`); if (T.s("KM1") || T.s("KM2")) T.rate(`Le lot est complet, mais ${T.s("KM1") ? "KM1" : "KM2"} tourne encore.`); T.ok(2);
          if (!T.s("KM3")) T.rate(`KM3 s'est arrêté tout de suite : il doit tourner encore ${v.T} s.`); yield* T.attends(() => !T.s("KM3"), v.T + 2.5, `KM3 tourne toujours, plus de ${v.T + 2} s après la fin du lot.`); const d = T.m.t - t1; if (Math.abs(d - v.T) > 0.6) T.rate(`KM3 s'est arrêté au bout de ${d.toFixed(1).replace(".", ",")} s. On demande ${v.T} s.`); T.ok(3);
          if (!T.s("H3")) T.rate("Le lot est complet, mais H3 s'est éteinte avant l'appui sur S3."); yield* T.appuie("S1"); yield* T.garde(1.2, () => !T.s("KM1") && !T.s("KM2") && T.s("H3"), "Un appui sur S1 a relancé la ligne, alors que le lot complet n'est pas acquitté."); T.ok(4); T.lever(cote); if (tour) break;
          yield* T.appuie("S3"); yield* T.dors(0.2); if (T.s("H3")) T.rate("On a appuyé sur S3, et H3 reste allumée."); if (!T.s("KM1")) T.rate("On a appuyé sur S3, et la ligne ne repart pas."); 
        } T.ok(5);
      } },
    { id: "tri5", titre: "Double la cadence", niveau: 3,
      demande: (v) => ["Les colis arrivent <b>deux fois plus serrés</b> : il peut y en avoir <b>deux à la fois</b> entre les cellules B1, B2 et le poussoir.", `Trie-les sans erreur : les ${PL[v.cote]} en ${QUAI[v.cote]}, les ${PL[v.autre]} en ${QUAI[v.autre]}.`, "Une seule mémoire ne suffit plus.", `Le lot n'est plus compté : la ligne ne s'arrête plus au bout de ${v.lot} colis.`],
      rappel: "Les colis restent dans l'ordre : le premier qui passe devant B1 est le premier qui arrive devant B3.",
      indice: () => "Fais une file d'attente avec deux mémoires : quand un colis entre (B1), écris sa taille dans la première case libre ; quand un colis arrive devant B3, lis la première case, puis avance la deuxième d'un rang.",
      flux: () => ({ esp: [1.0, 1.3] }), etapes: () => ["S1 met la ligne en marche", "Six colis, sans erreur", "Seize colis, sans erreur", "L'arrêt d'urgence arrête tout"],
      // Un programme par scène : l'étudiant arrive ici avec le compteur de la mission 4. S'il le garde, sa ligne s'arrête au bout du lot : on le lui dit en clair.
      *essai(T) {
        const lot = () => (T.s("H3") ? "La lampe rouge H3 est allumée et la ligne s'est arrêtée : ton programme compte encore le lot de la mission 4. Ici, le lot n'est plus compté : enlève le compteur." : "Plus aucun colis n'arrive au bout : la machine attend quelque chose qui ne vient pas. Si ton programme compte encore le lot de la mission 4, enlève le compteur : ici, le lot n'est plus compté.");
        yield* repos(T); yield* depart(T); T.ok(0); surveiller(T); yield* passer(T, 6, 45, lot); T.ok(1); yield* passer(T, 10, 45, lot); T.ok(2); yield* urgence(T); T.ok(3);
      } }
  ]
}, {
  id: "fus", titre: "Deux lignes, un seul tapis", court: "Jonction", dit: "Usine de jus de fruits de Moorea : deux lignes de cartons se rejoignent avant le quai.",
  vue: { az: 0.42, el: 0.58 },
  ligne: (v) => ({ titre: "Deux lignes, un seul tapis", pieces: [
    { id: "pup", t: "pupitre", x: -3.25, z: 1.75, r: 0, d: { S3: "bouton Acquittement (1 quand on appuie)" } },
    { id: "ta1", t: "tapis", x: -4.5, z: 0, r: 0, p: { L: 3 }, n: { av: "KM1" }, d: { av: "moteur du tapis de la ligne A" } },
    { id: "ta2", t: "tapis", x: -1, z: -3.5, r: 1, p: { L: 3 }, n: { av: "KM2" }, d: { av: "moteur du tapis de la ligne B" } },
    { id: "ta3", t: "tapis", x: -1.5, z: 0, r: 0, p: { L: 4, v: 0.8 }, n: { av: "KM3" }, d: { av: "moteur du tapis commun (il va plus vite)" } },
    { id: "arA", t: "arrivee", x: -4, z: 0, r: 0, p: { quoi: v.cote } }, { id: "arB", t: "arrivee", x: -1, z: -3, r: 1, p: { quoi: v.autre } },
    { id: "ce1", t: "cellule", x: -2, z: 0, r: 0, p: { h: "bas" }, n: { b: "B1" }, d: { b: "un colis est au bout de la ligne A" } },
    { id: "ce2", t: "cellule", x: -1, z: -1, r: 1, p: { h: "bas" }, n: { b: "B2" }, d: { b: "un colis est au bout de la ligne B" } },
    { id: "ce3", t: "cellule", x: -0.25, z: 0, r: 0, p: { h: "bas" }, n: { b: "B3" }, d: { b: "un colis sort de la jonction" } },
    { id: "ce4", t: "cellule", x: 1.25, z: 0, r: 0, p: { h: "bas" }, n: { b: "B4" }, d: { b: "un colis arrive au quai" } },
    { id: "dep", t: "depart", x: 2, z: 0, r: 0, p: { attend: "tout" } },
    { id: "col", t: "colonne", x: -2.25, z: 1.75, r: 0, n: { v: "H1", o: "H2", r: "H3" } }, { id: "arm", t: "armoire", x: -3, z: -1.75, r: 0 }
  ] }),
  commande: (v) => `Ta commande : la ligne A apporte les <b>${PL[v.cote]} colis</b>, la ligne B les ${PL[v.autre]}.`,
  pancartes: (v) => [{ q: "arA", t: "Ligne A", s: "les " + PL[v.cote] }, { q: "arB", t: "Ligne B", s: "les " + PL[v.autre] }, { q: "dep", t: "Quai", s: "tous les colis" }],
  /* La machine du constructeur, pour chercher une panne : démarrage en cascade, un seul colis à la fois dans la jonction, chacun son tour. Pas de recette. */
  etapes: (v) => ["La machine est arrêtée : elle attend S1.", `Le tapis commun tourne : les deux lignes démarrent dans ${v.T} s.`, "Les trois tapis tournent : la jonction est libre.", "Un colis de la ligne A passe : la jonction est prise jusqu'à ce qu'il ait quitté B3.", "Un colis de la ligne B passe : la jonction est prise jusqu'à ce qu'il ait quitté B3.", `Arrêt demandé : le tapis commun tourne encore ${v.T} s pour se vider.`],
  memo: () => "Le dernier colis passé venait de la ligne A : si les deux lignes attendent, la ligne B passera d'abord.",
  pilote: (v, m) => {
    const A = {}; for (const b of m.ES) A[b.nom] = +b.adr.split(".")[1]; let e = 0, t0 = 0, passe = "", quitte = false, dernier = "", b3 = false;
    return { demarrer() { e = 0; t0 = m.t; passe = ""; quitte = false; dernier = ""; b3 = false; }, etape: () => (e === 2 ? (passe === "A" ? 3 : passe === "B" ? 4 : 2) : e), memo: () => dernier === "A", scan(E) {
      const i = (n) => !!E[A[n]], Q = new Array(U.NS).fill(false);
      if (!i("AU")) { e = 0; passe = ""; quitte = false; } else if (!i("S2")) { if (e === 1) e = 0; else if (e === 2) { e = 5; t0 = m.t; } } else if (e === 0 && i("S1")) { e = 1; t0 = m.t; }
      if (e === 1 && m.t - t0 >= v.T) e = 2; if (e === 5 && m.t - t0 >= v.T) e = 0;
      if (passe) { if (!quitte && !i(passe === "A" ? "B1" : "B2")) quitte = true; if (quitte && b3 && !i("B3")) { dernier = passe; passe = ""; quitte = false; } }
      else if (e === 2) { if (i("B1") && (!i("B2") || dernier !== "A")) passe = "A"; else if (i("B2")) passe = "B"; }
      b3 = i("B3"); Q[A.KM3] = Q[A.H1] = e > 0; Q[A.KM1] = e === 2 && (!i("B1") || (passe === "A" && !quitte)); Q[A.KM2] = e === 2 && (!i("B2") || (passe === "B" && !quitte)); return { Q, aq: 0 };
    } };
  },
  fluxPannes: { espDe: { arA: [2.2, 2.6], arB: [2.4, 2.9] } },
  // ce que dit l'opérateur
  symptomes: { rien: "J'appuie sur Départ, et rien ne se passe.", commun: "Le tapis commun ne tourne pas : les colis s'entassent à la jonction.", ligne_a: "Le tapis de la ligne A ne démarre pas. Les deux autres tournent.", ligne_b: "Le tapis de la ligne B ne démarre pas. Les deux autres tournent.",
    heurt: "Des colis des deux lignes se rentrent dedans à la jonction.", bloque: "Un premier colis passe la jonction, puis les deux lignes restent arrêtées.", b_attend: "Les colis de la ligne A passent, mais ceux de la ligne B attendent au bout de leur tapis : ils ne passent jamais.",
    a_attend: "Les colis de la ligne B passent, mais ceux de la ligne A attendent au bout de leur tapis : ils ne passent jamais.", tapis_lent: "Sur un des tapis, les colis avancent au ralenti.", lampe: "La machine marche, mais la lampe verte reste éteinte.",
    arret: "J'appuie sur Arrêt, et la ligne continue.", repart: "J'appuie sur Arrêt : la ligne s'arrête, puis elle repart toute seule.", urgence: "J'appuie sur l'arrêt d'urgence, et la ligne continue !" },
  /* PANNES : liste FABRIQUÉE par l'essai (node outils/essais/usine.js --pannes), qui la vérifie aussi. */
  pannes: { grand: "S1 fil rien|S1 colle repart|S2 fil rien|S2 colle arret|AU fil rien|AU colle urgence|B1 fil heurt|B1 mort heurt|B1 colle b_attend|B2 fil heurt|B2 mort heurt|B2 colle a_attend|B3 fil bloque|B3 mort bloque|B3 colle bloque|KM1 fil ligne_a|KM1 bloque ligne_a|KM1 lent tapis_lent|KM2 fil ligne_b|KM2 bloque ligne_b|KM2 lent tapis_lent|KM3 fil commun|KM3 bloque commun|KM3 lent tapis_lent|H1 fil lampe", petit: "S1 fil rien|S1 colle repart|S2 fil rien|S2 colle arret|AU fil rien|AU colle urgence|B1 fil heurt|B1 mort heurt|B1 colle b_attend|B2 fil heurt|B2 mort heurt|B2 colle a_attend|B3 fil bloque|B3 mort bloque|B3 colle bloque|KM1 fil ligne_a|KM1 bloque ligne_a|KM1 lent tapis_lent|KM2 fil ligne_b|KM2 bloque ligne_b|KM2 lent tapis_lent|KM3 fil commun|KM3 bloque commun|KM3 lent tapis_lent|H1 fil lampe" },
  missions: [
    { id: "fus1", titre: "Démarre en cascade", niveau: 2,
      demande: (v) => [`<b>S1</b> : le tapis commun <b>KM3</b> démarre tout de suite, avec la lampe verte <b>H1</b>. Les tapis des deux lignes, <b>KM1</b> et <b>KM2</b>, démarrent <b>${v.T} s plus tard</b>.`, `<b>S2</b> : KM1 et KM2 s'arrêtent tout de suite. KM3 tourne encore <b>${v.T} s</b> pour se vider, puis il s'arrête avec H1.`, "L'arrêt d'urgence <b>AU</b> arrête les trois tapis d'un coup, sans délai. Quand on le déverrouille, rien ne repart tout seul."],
      rappel: "On démarre toujours le tapis qui <b>reçoit</b> avant ceux qui <b>donnent</b>, et on l'arrête en dernier. Sinon les colis s'entassent à la jonction. Dans cette mission, seule la ligne A envoie des colis.",
      indice: (v) => `Garde une mémoire « marche » (%M0), comme dans le tri : S1 la met à 1, S2 ou AU la remettent à 0. KM1 et KM2 : une temporisation à l'enclenchement (TON, ${v.T} s) sur %M0. KM3 : une temporisation au déclenchement (TOF, ${v.T} s) sur %M0. Attention à l'arrêt d'urgence : il coupe KM3 sans attendre, et le délai ne doit pas reprendre quand on le déverrouille.`,
      flux: () => ({ esp: [2.2, 2.8], seul: "arA" }), etapes: (v) => ["Au repos, rien ne tourne", "S1 : KM3 et H1 tout de suite, pas encore KM1 ni KM2", `KM1 et KM2 démarrent ${v.T} s après`, "S2 : KM1 et KM2 s'arrêtent, KM3 continue", `KM3 et H1 s'arrêtent ${v.T} s après`, "L'arrêt d'urgence arrête tout d'un coup, rien ne repart seul"],
      *essai(T, v) {
        yield* reposF(T); if (T.s("H1")) T.rate("La machine est à l'arrêt, et la lampe verte H1 est allumée."); T.ok(0);
        T.m.bouton("S1", 1); const t0 = T.m.t; yield* T.dors(0.3); T.m.bouton("S1", 0);
        if (!T.s("KM3")) T.rate("On appuie sur S1, et le tapis commun KM3 ne démarre pas. C'est lui qui part en premier."); if (!T.s("H1")) T.rate("KM3 tourne, mais la lampe verte H1 reste éteinte.");
        if (T.s("KM1") || T.s("KM2")) T.rate(`${T.s("KM1") && T.s("KM2") ? "KM1 et KM2 démarrent" : (T.s("KM1") ? "KM1" : "KM2") + " démarre"} en même temps que KM3. Il faut attendre ${v.T} s : le tapis commun d'abord.`); T.ok(1);
        yield* T.attends(() => T.s("KM1") || T.s("KM2"), v.T + 2.5, `${v.T + 2} s après S1, KM1 et KM2 ne tournent toujours pas.`); const d = T.m.t - t0;
        if (Math.abs(d - v.T) > 0.6) T.rate(`KM1 et KM2 démarrent ${sec(d)} après S1. Le délai demandé est de ${v.T} s.`); yield* T.dors(0.1); if (!tousF(T)) T.rate(`KM1 et KM2 doivent démarrer ensemble : ${manqueF(T)}.`);
        yield* T.garde(2.5, () => tousF(T) && T.s("H1"), () => `On a lâché S1, mais la marche ne tient pas : ${tousF(T) ? "la lampe H1 s'éteint" : manqueF(T)}. Il faut garder l'ordre en mémoire.`); T.ok(2);
        T.m.bouton("S2", 1); const t1 = T.m.t; yield* T.dors(0.25); T.m.bouton("S2", 0);
        if (T.s("KM1") || T.s("KM2")) T.rate(`On appuie sur S2, mais ${T.s("KM1") && T.s("KM2") ? "KM1 et KM2 tournent encore" : NF[T.s("KM1") ? "KM1" : "KM2"] + " tourne encore"}. Les deux lignes s'arrêtent tout de suite.`);
        if (!T.s("KM3")) T.rate(`On appuie sur S2, et le tapis commun KM3 s'arrête tout de suite. Il doit tourner encore ${v.T} s pour se vider.`); T.ok(3);
        yield* T.attends(() => !T.s("KM3"), v.T + 2.5, `KM3 tourne toujours, ${v.T + 2} s après S2.`); const d2 = T.m.t - t1; if (Math.abs(d2 - v.T) > 0.6) T.rate(`KM3 s'arrête ${sec(d2)} après S2. Le délai demandé est de ${v.T} s.`);
        if (T.s("KM1") || T.s("KM2")) T.rate("Pendant que le tapis commun se vide, une des deux lignes est repartie."); yield* T.dors(0.2); if (T.s("H1")) T.rate("Tout est arrêté, mais la lampe verte H1 reste allumée."); yield* T.garde(1.2, () => aucunF(T), "La ligne est arrêtée, et elle repart toute seule."); T.ok(4);
        yield* T.appuie("S1"); yield* T.attends(() => tousF(T), v.T + 1.5, () => `On relance avec S1, mais ${manqueF(T)}.`); yield* T.dors(0.8); yield* urgenceF(T, v); T.ok(5);
      } },
    { id: "fus2", titre: "Protège la jonction", niveau: 2,
      demande: () => ["Les deux lignes envoient des colis. À la jonction, <b>un seul colis à la fois</b> : deux colis ne doivent jamais se toucher.", "Un colis qui arrive au bout de sa ligne (<b>B1</b> pour la ligne A, <b>B2</b> pour la ligne B) <b>attend</b>, son tapis arrêté, tant que la jonction est occupée.", "La jonction est libre quand le colis d'avant est passé devant <b>B3</b>. Alors le colis qui attend part sans tarder.", "S1, S2 et AU marchent comme dans la mission 1."],
      rappel: "La jonction est une <b>ressource partagée</b> : une mémoire « jonction occupée » dit si un colis est en train de passer. Elle passe à 1 quand on laisse partir un colis, et à 0 quand B3 le voit sortir.",
      indice: () => "Une mémoire « occupée » (%M1) et une mémoire par ligne (« A passe », « B passe »). Si B1 = 1 et que la jonction est libre : « occupée » et « A passe » passent à 1. KM1 tourne si B1 = 0 ou si « A passe » ; « A passe » retombe quand le colis quitte B1. Pareil pour la ligne B avec B2 et KM2. Front descendant de B3 : « occupée » revient à 0. Si les deux colis arrivent ensemble, choisis-en un.",
      // la ligne A plus serrée que la ligne B : sinon les deux lignes se calent l'une sur l'autre, et un colis de B n'arrive jamais pendant qu'un colis de A passe
      flux: () => ({ espDe: { arA: [3.0, 3.4], arB: [4.4, 5.0] } }), etapes: () => ["S1 met la ligne en marche", "Deux colis arrivent ensemble : un seul passe, l'autre attend", "Douze colis passent sans se toucher", "Les deux lignes sont servies", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        yield* reposF(T); yield* departF(T, v); T.ok(0); surveillerF(T); unAlaFois(T); const n = { A: 0, B: 0 }; T.surEvenement((d) => { if (d.quoi === "parti") n[d.c.k === v.cote ? "A" : "B"]++; });
        yield* passer(T, 2, 40, "Aucun colis n'arrive au quai : quand la voie est libre, les trois tapis doivent tourner."); T.ok(1); yield* passer(T, 10, 40); T.ok(2);
        for (const l of ["A", "B"]) if (n[l] < 4) T.rate(`Sur douze colis, ${n[l]} seulement ${n[l] > 1 ? "viennent" : "vient"} de la ligne ${l} : elle attend trop.`); T.ok(3); yield* urgenceF(T, v); T.ok(4);
      } },
    { id: "fus3", titre: "Chacun son tour", niveau: 3,
      demande: () => ["Les colis arrivent maintenant <b>serrés</b> : il y en a presque toujours un qui attend sur chaque ligne.", "Quand un colis attend sur <b>chaque</b> ligne, ils passent <b>chacun leur tour</b> : un de la ligne A, un de la ligne B, un de la ligne A…", "Quand une seule ligne a un colis, il passe sans attendre l'autre.", "Toujours un seul colis à la fois dans la jonction."],
      rappel: "Avec une priorité fixe (toujours la ligne A d'abord), la ligne B ne passerait plus jamais : c'est une <b>famine</b>. Il faut se souvenir de la ligne qui est passée en dernier.",
      indice: () => "Ajoute une mémoire « la ligne A est passée en dernier » (%M4). Quand la jonction est libre et que B1 et B2 valent 1 tous les deux, laisse partir la ligne qui n'est pas passée en dernier, puis change la mémoire. En GRAFCET : après l'étape d'attente, deux branches (une par ligne) dont les conditions s'excluent.",
      flux: () => ({ espDe: { arA: [1.0, 1.2], arB: [2.0, 2.4] } }), etapes: () => ["S1 met la ligne en marche", "Quatre colis passent sans se toucher", "Dix colis : chacun son tour", "Les deux lignes sont servies", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        yield* reposF(T); yield* departF(T, v); T.ok(0); surveillerF(T); unAlaFois(T); const n = { A: 0, B: 0 }; let der = null;
        lachers(T, (x, autre) => { if (x === der && autre) return { dit: `Deux colis de la ligne ${x} partent à la suite, alors qu'un colis attend sur la ligne ${x === "A" ? "B" : "A"}. Chacun son tour.`, ou: T.m.par[x === "A" ? "B2" : "B1"].q }; der = x; n[x]++; return null; });
        yield* passer(T, 4, 40, "Aucun colis n'arrive au quai : quand la voie est libre, les trois tapis doivent tourner."); T.ok(1); yield* passer(T, 6, 40); T.ok(2);
        for (const l of ["A", "B"]) if (n[l] < 4) T.rate(`Sur dix colis, ${n[l]} seulement ${n[l] > 1 ? "viennent" : "vient"} de la ligne ${l}.`); T.ok(3); yield* urgenceF(T, v); T.ok(4);
      } },
    { id: "fus4", titre: "Respecte la recette", niveau: 3,
      demande: (v) => [`La recette du jour : <b>${v.lot} colis de la ligne A</b> (les ${LIGNES(v).A}), puis <b>1 colis de la ligne B</b> (un ${v.autre}), et on recommence.`, `Après ${v.lot} colis de la ligne A, la ligne A attend que le colis de la ligne B soit passé.`, "La lampe orange <b>H2</b> est allumée quand c'est le tour de la ligne B.", "Toujours un seul colis à la fois dans la jonction."],
      rappel: "Un compteur (<b>%C0</b>) compte les colis de la ligne A. Un colis ne doit compter qu'une fois : compte sur un <b>front</b>.",
      indice: (v) => `Compte les colis de la ligne A quand ils quittent B1 (front descendant). Quand %C0 vaut ${v.lot}, c'est le tour de la ligne B : H2 s'allume, et un colis qui arrive devant B1 attend. Quand le colis de la ligne B a passé B3, remets %C0 à 0.`,
      flux: () => ({ espDe: { arA: [1.0, 1.2], arB: [2.0, 2.4] } }), etapes: (v) => ["S1 met la ligne en marche", `${v.lot} colis de la ligne A passent d'abord, H2 éteinte`, "Puis un seul colis de la ligne B, H2 allumée", "La recette recommence, deux fois encore", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        yield* reposF(T); yield* departF(T, v); T.ok(0); surveillerF(T, 12 + 5 * v.lot); unAlaFois(T); let a = 0, tours = 0, der = T.m.t;
        lachers(T, (x) => {
          der = T.m.t; if (x === "A") { if (a >= v.lot) return { dit: `${v.lot} colis de la ligne A sont passés : c'est le tour de la ligne B, et pourtant un colis de la ligne A part.`, ou: T.m.par.B1.q }; if (a < v.lot - 1 && T.s("H2")) return { dit: `H2 est allumée, alors que ${a ? a : "aucun"} colis de la ligne A sur ${v.lot} ${a > 1 ? "sont passés" : a ? "est passé" : "n'est passé"}.`, ou: T.m.par.B1.q }; a++; if (a === v.lot && !tours) T.ok(1); return null; }
          if (a < v.lot) return { dit: `Un colis de la ligne B part après ${a ? a : "aucun"} colis de la ligne A. La recette en demande ${v.lot}.`, ou: T.m.par.B2.q }; if (!T.s("H2")) return { dit: "C'est le tour de la ligne B, et la lampe orange H2 est éteinte.", ou: T.m.par.B2.q }; a = 0; tours++; if (tours === 1) T.ok(2); return null;
        });
        while (tours < 3) { if (T.m.t - der > 45) T.rate("Plus aucun colis ne part : la machine attend quelque chose qui ne vient pas."); yield; } T.ok(3); yield* T.dors(1); yield* urgenceF(T, v); T.ok(4);
      } }
  ]
}, {
  id: "rem", titre: "Remplissage de caisses", court: "Remplissage", dit: "Atelier de coprah des Tuamotu : une trémie remplit les caisses avant leur départ en goélette.",
  vue: { az: 0.5, el: 0.5 },
  ligne: () => ({ titre: "Remplissage de caisses", pieces: [
    { id: "pup", t: "pupitre", x: -2.75, z: 1.75, r: 0, d: { S3: "bouton Acquittement (1 quand on appuie)" } },
    { id: "ta1", t: "tapis", x: -3, z: 0, r: 0, p: { L: 5 }, n: { av: "KM1" }, d: { av: "moteur du tapis" } },
    { id: "arr", t: "arrivee", x: -2.5, z: 0, r: 0, p: { quoi: "caisse" } },
    { id: "tre", t: "doseur", x: -0.5, z: 0, r: 0, p: { t: 3 }, n: { yv: "YV1", pos: "B1", plein: "B2" } },
    { id: "dep", t: "depart", x: 1.5, z: 0, r: 0, p: { attend: "pleine" } },
    { id: "col", t: "colonne", x: -1.75, z: 1.75, r: 0, n: { v: "H1", o: "H2", r: "H3" } }, { id: "arm", t: "armoire", x: 0.5, z: -1.75, r: 0 }
  ] }),
  commande: (v, i) => (i === 1 ? `Ta commande : le bec met <b>${v.T} s</b> à se vider.` : i === 2 ? `Ta commande : une palette de <b>${v.lot} caisses</b>, et un bec qui met <b>${v.T} s</b> à se vider.` : i === 3 ? `Ta commande : le défaut arrive au bout de <b>${v.T + 3} s</b>, et le bec met <b>${v.T} s</b> à se vider.` : ""),
  pancartes: () => [{ q: "arr", t: "Caisses vides", s: "à remplir" }, { q: "dep", t: "Goélette", s: "caisses pleines" }],
  /* La machine du constructeur, pour chercher une panne (comme dans le tri) : remplir, laisser le bec se vider, surveiller le remplissage. La palette n'est pas comptée. */
  etapes: (v) => ["La machine est arrêtée : elle attend S1.", "Le tapis tourne : elle attend une caisse sous la trémie (B1).", "Le tapis est arrêté, YV1 = 1 : elle attend que la caisse soit pleine (B2).", `La vanne est fermée : le bec se vide pendant ${v.T} s.`, "Le tapis repart : elle attend que la caisse quitte la trémie (B1 = 0)."],
  memo: (v) => `Défaut de remplissage : la vanne est restée ouverte ${v.T + 3} s sans que la caisse soit pleine (H3 allumée). S3 l'acquitte.`,
  pilote: (v, m) => {
    const A = {}; for (const b of m.ES) A[b.nom] = +b.adr.split(".")[1]; let e = 0, memo = false, t0 = 0; const va = (n) => { if (n !== e) { e = n; t0 = m.t; } };
    return { demarrer() { e = 0; memo = false; t0 = m.t; }, etape: () => e, memo: () => memo, scan(E) {
      const i = (n) => !!E[A[n]], Q = new Array(U.NS).fill(false); if (i("S3") && memo) { memo = false; t0 = m.t; } if (!i("S2") || !i("AU")) va(0); else if (e === 0 && i("S1")) va(1);
      if (e === 1 && i("B1")) va(i("B2") ? 3 : 2); if (e === 2 && i("B2")) va(3); if (e === 2 && !memo && m.t - t0 >= v.T + 3) memo = true; if (e === 3 && m.t - t0 >= v.T) va(4); if (e === 4 && !i("B1")) va(1);
      Q[A.KM1] = e === 1 || e === 4; Q[A.YV1] = e === 2 && !memo; Q[A.H1] = e > 0; Q[A.H3] = memo; return { Q, aq: 0 };
    } };
  },
  fluxPannes: { goutte: 1.5 },
  // ce que dit l'opérateur
  symptomes: { rien: "J'appuie sur Départ, et rien ne se passe.", tapis: "La lampe verte s'allume, mais le tapis ne tourne pas : aucune caisse n'arrive.", tapis_lent: "Les caisses avancent au ralenti.",
    passe: "Les caisses passent sous la trémie sans s'arrêter : elles partent vides.", arret_vide: "Les caisses s'arrêtent sous la trémie, mais rien ne coule : elles repartent vides.", rien_coule: "La caisse s'arrête sous la trémie, rien ne coule, et au bout d'un moment la lampe rouge s'allume.",
    coule_vide: "Dès le départ, le coprah coule sur le tapis : il n'y a pas de caisse sous la trémie !", deborde: "La caisse se remplit, mais la vanne ne se ferme pas : ça déborde, puis la lampe rouge s'allume.", lampe: "La machine marche, mais la lampe verte reste éteinte.",
    arret: "J'appuie sur Arrêt, et la machine continue.", repart: "J'appuie sur Arrêt : la machine s'arrête, puis elle repart toute seule.", urgence: "J'appuie sur l'arrêt d'urgence, et la machine continue !" },
  /* PANNES : liste FABRIQUÉE par l'essai (node outils/essais/usine.js --pannes), qui la vérifie aussi. La même pour les deux commandes : ici, la taille des colis ne compte pas. */
  pannes: { grand: "S1 fil rien|S1 colle repart|S2 fil rien|S2 colle arret|AU fil rien|AU colle urgence|B1 fil passe|B1 mort passe|B1 colle coule_vide|B2 fil deborde|B2 mort deborde|B2 colle arret_vide|KM1 fil tapis|KM1 bloque tapis|KM1 lent tapis_lent|YV1 fil rien_coule|YV1 bloque rien_coule|H1 fil lampe", petit: "S1 fil rien|S1 colle repart|S2 fil rien|S2 colle arret|AU fil rien|AU colle urgence|B1 fil passe|B1 mort passe|B1 colle coule_vide|B2 fil deborde|B2 mort deborde|B2 colle arret_vide|KM1 fil tapis|KM1 bloque tapis|KM1 lent tapis_lent|YV1 fil rien_coule|YV1 bloque rien_coule|H1 fil lampe" },
  missions: [
    { id: "rem1", titre: "Remplis la caisse", niveau: 1,
      demande: () => ["<b>S1</b> met le tapis <b>KM1</b> en marche, avec la lampe verte <b>H1</b>. <b>S2</b> arrête tout, l'arrêt d'urgence <b>AU</b> aussi. Rien ne repart sans un nouvel appui sur S1.", "Une caisse arrive sous la trémie (<b>B1</b> = 1) : le tapis s'arrête et la vanne <b>YV1</b> s'ouvre.", "La caisse est pleine (<b>B2</b> = 1) : la vanne se ferme et le tapis repart.", "La vanne ne s'ouvre <b>jamais</b> sans caisse dessous, ni sur une caisse pleine."],
      rappel: "Une vanne ne s'ouvre jamais sans condition : c'est un <b>verrouillage</b>. Le produit ne coule que s'il y a une caisse (B1), et jamais dans une caisse pleine (B2). Une caisse est pleine en 3 s.",
      indice: () => "Garde une mémoire « marche » (%M0), comme dans le tri : S1 la met à 1, S2 ou AU la remettent à 0. La vanne s'ouvre quand trois choses sont vraies en même temps : la machine est en marche, une caisse est dessous, elle n'est pas pleine. Le tapis, lui, ne s'arrête que dans un cas : une caisse est dessous et elle n'est pas encore pleine.",
      flux: () => ({ esp: [2.2, 2.8] }), etapes: () => ["Au repos, rien ne tourne, la vanne est fermée", "S1 : le tapis et H1, et ça continue quand on lâche", "La caisse s'arrête sous la trémie, la vanne s'ouvre", "Caisse pleine : la vanne se ferme, le tapis repart", "Trois caisses partent pleines", "S2 en plein remplissage : tout s'arrête ; S1 : ça reprend", "L'arrêt d'urgence ferme la vanne et arrête le tapis"],
      *essai(T) {
        yield* reposR(T); T.ok(0); surveillerR(T); let partis = 0; T.surEvenement((d) => { if (d.quoi === "parti") partis++; }); yield* departR(T); T.ok(1);
        yield* cycleR(T, { a: 2, b: 3 }); yield* cycleR(T); yield* cycleR(T); yield* T.attends(() => partis >= 2, 10, "Les caisses pleines n'arrivent pas au quai."); T.ok(4);
        yield* enRemplissage(T, 1); yield* T.appuie("S2"); if (T.s("YV1")) T.rate("On a appuyé sur S2 pendant le remplissage, mais la vanne YV1 reste ouverte."); if (T.s("KM1")) T.rate("On a appuyé sur S2, mais le tapis KM1 tourne."); if (T.s("H1")) T.rate("La machine est arrêtée (S2), mais la lampe verte H1 reste allumée.");
        yield* T.garde(1, () => !T.s("YV1") && !T.s("KM1"), "On a appuyé sur S2, et la machine repart toute seule.");
        yield* T.appuie("S1"); if (!T.s("YV1")) T.rate("On relance avec S1 : la caisse n'est qu'à moitié pleine, la vanne doit se rouvrir."); yield* cycleR(T); T.ok(5);
        yield* enRemplissage(T); yield* urgenceR(T); T.ok(6);
      } },
    { id: "rem2", titre: "Laisse le bec se vider", niveau: 2,
      demande: (v) => [`Quand la vanne se ferme, le bec finit de se vider : des morceaux tombent encore pendant près de ${v.T} s.`, `La caisse pleine attend donc <b>${v.T} s</b> sous la trémie, vanne fermée, avant de repartir.`, "Tout le reste marche comme dans la mission 1."],
      rappel: "Une <b>temporisation</b> à l'enclenchement (TON) retarde un ordre : sa sortie passe à 1 quand son entrée est restée à 1 pendant tout le délai.",
      indice: (v) => `Une temporisation (TON, ${v.T} s) sur « B1 ET B2 » : la caisse est pleine depuis ${v.T} s. Le tapis tourne quand il n'y a pas de caisse sous la trémie, ou quand la temporisation a fini. En GRAFCET : une étape « le bec se vide », quittée au bout de ${v.T} s.`,
      flux: (v) => ({ esp: [1.8, 2.2], goutte: v.T - 0.5 }), etapes: (v) => ["S1 met la machine en marche", "La caisse se remplit, la vanne se ferme quand elle est pleine", `Elle attend ${v.T} s que le bec se vide, puis repart`, "Quatre caisses partent pleines, rien ne tombe sur le tapis", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        yield* reposR(T); yield* departR(T); T.ok(0); surveillerR(T); let partis = 0; T.surEvenement((d) => { if (d.quoi === "parti") partis++; });
        yield* cycleR(T, { T: v.T, a: 1, b: 2 }); for (let k = 0; k < 3; k++) yield* cycleR(T, { T: v.T }); yield* T.attends(() => partis >= 3, 12, "Les caisses pleines n'arrivent pas au quai."); T.ok(3);
        yield* enRemplissage(T); yield* urgenceR(T); T.ok(4);
      } },
    { id: "rem3", titre: "Compte une palette", niveau: 3,
      demande: (v) => [`Une palette reçoit <b>${v.lot} caisses</b>. Quand ${v.lot} caisses ont été remplies, la lampe orange <b>H2</b> s'allume : la palette est pleine.`, "La caisse suivante s'arrête sous la trémie, mais la vanne reste fermée.", "<b>S3</b> (palette changée) : H2 s'éteint, le compte repart à zéro et le remplissage reprend.", `Le bec met toujours ${v.T} s à se vider.`],
      rappel: "Un compteur (<b>%C0</b>) compte des <b>fronts</b> : une caisse ne compte qu'une fois, au moment où B2 passe à 1.",
      indice: (v) => `Un compteur CTU : il compte les fronts montants de B2, S3 le remet à zéro, sa sortie passe à 1 à ${v.lot}. Tant que sa sortie est à 1 : H2 allumée, vanne fermée. En GRAFCET : une action « compter +1 à l'activation » sur %C0, dans une étape activée une seule fois par caisse ; la condition s'écrit %C0.V >= ${v.lot} ; S3 mène à une étape qui remet %C0 à 0.`,
      flux: (v) => ({ esp: [1.6, 1.9], goutte: v.T - 0.5 }), etapes: (v) => ["S1 met la machine en marche", `${v.lot} caisses se remplissent, H2 éteinte`, "Palette pleine : H2 allumée, la caisse suivante attend sans se remplir", "S3 : H2 s'éteint, le remplissage reprend", "Une deuxième palette se remplit, H2 se rallume", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        yield* reposR(T); yield* departR(T); T.ok(0); surveillerR(T); let n = 0; const tre = T.m.par.YV1.q;
        T.toujours(() => (n >= v.lot && T.s("YV1") ? { dit: `${v.lot} caisses sont pleines : la palette est pleine, et pourtant la vanne s'ouvre. Elle attend l'appui sur S3.`, ou: tre } : null));
        const lot = function* (k0) { for (let k = k0; k <= v.lot; k++) { if (T.s("H2")) T.rate(k === 1 ? "La lampe orange H2 est allumée, alors qu'aucune caisse n'est encore pleine." : `La lampe orange H2 est allumée, alors que ${k - 1} caisse${k > 2 ? "s" : ""} sur ${v.lot} ${k > 2 ? "sont pleines" : "est pleine"}.`, T.m.par.H2.q); yield* cycleR(T, { T: v.T, plein: () => { n++; } }); } };
        yield* lot(1); T.ok(1);
        yield* T.attends(() => T.s("B1"), 16, "La caisse suivante n'arrive pas sous la trémie."); yield* T.dors(0.6); if (T.s("KM1")) T.rate("La palette est pleine : la caisse suivante doit attendre sous la trémie, et le tapis tourne encore.", tre); if (!T.s("H2")) T.rate(`${v.lot} caisses sont pleines : la lampe orange H2 doit être allumée.`, T.m.par.H2.q);
        yield* T.garde(1.5, () => !T.s("KM1") && T.s("H2"), () => (T.s("KM1") ? "La caisse vide repart sans attendre l'appui sur S3." : "La lampe H2 s'éteint toute seule : elle attend l'appui sur S3.")); T.ok(2);
        n = 0; yield* T.appuie("S3"); if (T.s("H2")) T.rate("On a appuyé sur S3 (palette changée), mais la lampe H2 reste allumée."); if (!T.s("YV1")) T.rate("On a appuyé sur S3, mais la vanne ne s'ouvre pas : la caisse qui attendait doit se remplir.", tre); T.ok(3);
        yield* lot(1); yield* T.dors(0.3); if (!T.s("H2")) T.rate(`Deuxième palette : ${v.lot} caisses sont pleines, et H2 reste éteinte. Le compte est-il bien reparti de zéro après S3 ?`, T.m.par.H2.q); T.ok(4);
        yield* urgenceR(T); T.ok(5);
      } },
    { id: "rem4", titre: "Surveille le remplissage", niveau: 3,
      demande: (v) => [`Une caisse se remplit en 3 s. Si la vanne est ouverte depuis <b>${v.T + 3} s</b> et que la caisse n'est toujours pas pleine, c'est un <b>défaut</b> : vanne bloquée, trémie vide…`, "En défaut : la vanne se ferme, la lampe rouge <b>H3</b> s'allume, la caisse reste sous la trémie.", "Le défaut reste, même quand la panne est réparée, jusqu'à l'appui sur <b>S3</b>. Alors H3 s'éteint et le remplissage reprend.", `Le bec met toujours ${v.T} s à se vider. La palette n'est plus comptée.`],
      rappel: "C'est un <b>chien de garde</b> : une temporisation qui vérifie qu'une action finit à temps. Un défaut se <b>mémorise</b> : il ne s'efface que par un acquittement.",
      indice: (v) => `Une temporisation (TON, ${v.T + 3} s) sur la vanne YV1. Quand elle a fini, une mémoire « défaut » passe à 1 ; S3 la remet à 0. La vanne : comme avant, ET PAS défaut. H3 = défaut. En GRAFCET : de l'étape où la vanne est ouverte part une transition « t/X…/${v.T + 3}s » vers une étape « défaut » (H3), quittée par S3.`,
      flux: (v) => ({ esp: [1.8, 2.2], goutte: v.T - 0.5 }), etapes: (v) => ["S1 met la machine en marche", "Deux caisses se remplissent, H3 éteinte", `La vanne se bloque : au bout de ${v.T + 3} s, H3 s'allume et la vanne se ferme`, "Le défaut reste tant que S3 n'a pas été appuyé", "S3 : H3 s'éteint, la caisse se remplit et repart", "L'arrêt d'urgence arrête tout"],
      *essai(T, v) {
        const D = v.T + 3, tre = T.m.par.YV1.q, sain = () => T.toujours(() => (T.s("H3") ? { dit: `La lampe rouge H3 s'allume alors que tout va bien : une caisse se remplit en 3 s, le défaut n'arrive qu'au bout de ${D} s.`, ou: T.m.par.H3.q } : null));
        yield* reposR(T); yield* departR(T); T.ok(0); surveillerR(T); const r = sain(); yield* cycleR(T, { T: v.T }); yield* cycleR(T, { T: v.T }); T.ok(1); T.lever(r);
        yield* T.attends(() => T.s("B1"), 16, "La caisse suivante n'arrive pas sous la trémie."); T.casser(tre, "bloque");   // la vanne est commandée, mais rien ne coule
        yield* T.attends(() => T.s("YV1"), 0.6, "Une caisse vide est sous la trémie (B1 = 1), mais la vanne YV1 reste fermée.", tre); const t0 = T.m.t;
        yield* T.attends(() => T.s("H3"), D + 1.5, `La vanne est commandée depuis plus de ${D + 1} s et la caisse est toujours vide : c'est un défaut. La lampe rouge H3 doit s'allumer.`, tre); const d = T.m.t - t0;
        if (d < D - 0.5) T.rate(`H3 s'allume ${sec(d)} après l'ouverture de la vanne. Le délai demandé est de ${D} s.`, T.m.par.H3.q); if (d > D + 0.8) T.rate(`H3 s'allume ${sec(d)} après l'ouverture de la vanne : c'est trop tard, le délai demandé est de ${D} s.`, T.m.par.H3.q);
        yield* T.dors(0.3); if (T.s("YV1")) T.rate("Défaut : la lampe H3 est allumée, mais la vanne YV1 reste commandée.", tre); if (T.s("KM1")) T.rate("Défaut : le tapis repart avec une caisse vide.", tre); T.ok(2);
        const tient = () => T.s("H3") && !T.s("YV1") && !T.s("KM1"), pourquoi = (quoi) => () => (!T.s("H3") ? `${quoi} la lampe H3 s'éteint toute seule. Le défaut reste jusqu'à l'appui sur S3.` : T.s("YV1") ? `${quoi} la vanne se rouvre toute seule. Le défaut reste jusqu'à l'appui sur S3.` : `${quoi} le tapis repart tout seul.`);
        yield* T.garde(1.5, tient, pourquoi("Personne n'a appuyé sur S3, et")); tre.panne = ""; yield* T.garde(1.2, tient, pourquoi("La panne est réparée, mais personne n'a appuyé sur S3 :")); T.ok(3);
        yield* T.appuie("S3"); if (T.s("H3")) T.rate("On a appuyé sur S3, mais la lampe rouge H3 reste allumée.", T.m.par.H3.q); if (!T.s("YV1")) T.rate("On a acquitté le défaut avec S3, mais la vanne ne se rouvre pas : la caisse attend toujours.", tre);
        sain(); yield* cycleR(T, { T: v.T }); T.ok(4); yield* enRemplissage(T); yield* urgenceR(T); T.ok(5);
      } }
  ]
}];
// Un fichier plus ancien à côté (réseau lent, copie gardée par le navigateur) : sans la trémie dans le catalogue ou dans les dessins, la scène attend.
if (!(U.PIECES && U.PIECES.doseur) || (U.DESSINS && !U.DESSINS.doseur)) U.SCENES = U.SCENES.filter((s) => s.id !== "rem");
function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
U.maj = maj; U.QUAI = QUAI;
U.scene = (id) => U.SCENES.find((s) => s.id === id) || null;
U.mission = (id) => { for (const s of U.SCENES) for (const m of s.missions) if (m.id === id) return { s, m, i: s.missions.indexOf(m) }; return null; };
// le programme vide d'une scène : les noms des entrées et des sorties sont déjà là
U.progVide = (ligne) => { const SA = g.SchemasAutomate, m = new U.Monde(ligne, {}), P = SA.progDefaut(); P.noms = Object.fromEntries(m.ES.map((b) => [b.adr, b.nom])); return SA.validerProg(P); };
if (typeof module === "object" && module.exports) module.exports = U;
})(typeof window !== "undefined" ? window : globalThis);
