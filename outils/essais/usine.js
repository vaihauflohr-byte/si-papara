/* Usine 3D : essais de la machine, sans image (27 décembre 2026)
     node outils/essais/usine.js            tout vérifier : la physique, les adresses, les missions avec un programme vide, les pannes
     node outils/essais/usine.js --pannes   refaire la liste des pannes qui se voient (entrainements/usine/scenes.js, « pannes »)
   Les programmes justes des missions ne sont pas ici : le dépôt est public (corrigé gardé par le professeur). */
"use strict";
global.window = global; const path = require("path"), fs = require("fs"), R = path.join(__dirname, "../../entrainements/");
global.SchemasAutomate = require(R + "schemas/automate.js"); require(R + "usine/monde.js"); require(R + "usine/scenes.js"); const U = SIP.USINE; let ko = 0, n = 0;
const ok = (t, c, d) => { n++; if (!c) { ko++; console.log("✗", t, d === undefined ? "" : JSON.stringify(d)); } };
const V = (cote) => ({ cote, autre: cote === "grand" ? "petit" : "grand", lot: 3, T: 2 });
const NAT = U.NATURES || { S: ["fil", "colle"], AU: ["fil", "colle"], B: ["fil", "mort", "colle"], V: ["fil", "mort", "colle"], KM: ["fil", "bloque", "lent"], YV: ["fil", "bloque", "lent"], H: ["fil"] };
const natures = (b) => (b.s === "I" ? (b.q.t === "pupitre" ? NAT.S : NAT.B) : b.q.t === "colonne" ? NAT.H : b.q.t === "doseur" ? ["fil", "bloque"] : NAT.KM);
/* la machine du constructeur pendant 80 s : départ, 73 s de tri, arrêt, redémarrage, arrêt d'urgence */
function observer(s, v, p, g) {
  const K = new U.Machine(U.propre(s.ligne(v)), null, { graine: g, flux: s.fluxPannes }), m = K.m; K.api = s.pilote(v, m); if (p) m.casser(p); K.demarrer(); const r = { bons: 0, faux: [], der: 0, tombe: 0, vmax: {} };
  m.suivi.push((d) => { if (d.quoi === "parti") { r.der = m.t; if (d.ok) r.bons++; else r.faux.push(d.c.k); } if (d.quoi === "tombe") r.tombe++; });
  const val = (x) => m.valeur(m.par[x]), T = m.Q.filter((q) => q.t === "tapis"), P = m.Q.find((q) => q.t === "poussoir"), a = (t) => Math.abs(m.t - t) < 0.005;
  while (m.t < 82) {
    if (a(0.5)) m.bouton("S1", 1); if (a(0.8)) m.bouton("S1", 0); if (a(74)) { r.fige = { e: K.api.etape(), sorti: P.e.s }; m.bouton("S2", 1); } if (a(74.6)) { r.arret = !val("KM2"); m.bouton("S2", 0); } if (a(77)) { r.reparti = val("KM2"); m.bouton("S1", 1); } if (a(77.3)) m.bouton("S1", 0); if (a(79)) m.bouton("AU", 1); if (a(79.6)) r.urgence = !val("KM2");
    K.tour(); if (m.t > 3 && m.t < 73) for (const q of T) r.vmax[q.id] = Math.max(r.vmax[q.id] || 0, Math.abs(q.e.v)); if (a(2)) { r.demarre = T.some((q) => q.out.av); r.h1 = val("H1"); }
  }
  return r;
}
function symptome(v, r, N) {
  if (!r.demarre) return "rien"; for (const [id, s] of [["ta1", "entree"], ["ta2", "droit"], ["ta3", "face"]]) if (r.vmax[id] < 0.02) return s;
  const c = r.faux.filter((k) => k === v.cote).length; if (r.faux.length - c) return "pousse_tout"; if (c) return "pas_pousse"; if (74 - r.der > 30) return r.fige.sorti > 0.5 ? "reste_sorti" : "bloque";
  if (Object.values(r.vmax).some((x) => x < 0.4)) return "tapis_lent"; if (r.bons < N.bons - 2) return "cadence"; if (!r.h1) return "lampe"; if (!r.arret) return "arret"; if (r.reparti) return "repart"; if (!r.urgence) return "urgence"; return "";
}
/* la trémie du constructeur pendant 82 s : départ, 73 s de remplissage, arrêt, redémarrage, arrêt d'urgence */
function observerR(s, v, p, g) {
  const K = new U.Machine(U.propre(s.ligne(v)), null, { graine: g, flux: s.fluxPannes }), m = K.m; K.api = s.pilote(v, m); if (p) m.casser(p); K.demarrer(); const r = { bons: 0, faux: [], der: 0, tombe: 0, vmax: {}, renv: {}, h3: 0, pauses: 0 };
  m.suivi.push((d) => { if (d.quoi === "parti") { r.der = m.t; if (d.ok) r.bons++; else r.faux.push(d.c.k); } if (d.quoi === "tombe") r.tombe++; if (d.quoi === "renverse") r.renv[d.cause] = (r.renv[d.cause] || 0) + 1; });
  const val = (x) => m.valeur(m.par[x]), T = m.Q.filter((q) => q.t === "tapis"), a = (t) => Math.abs(m.t - t) < 0.005; let tournait = false;
  while (m.t < 82) {
    if (a(0.5)) m.bouton("S1", 1); if (a(0.8)) m.bouton("S1", 0); if (a(74)) m.bouton("S2", 1); if (a(74.6)) { r.arret = !val("H1"); m.bouton("S2", 0); } if (a(77)) { r.reparti = val("H1"); m.bouton("S1", 1); } if (a(77.3)) m.bouton("S1", 0); if (a(79)) m.bouton("AU", 1); if (a(79.6)) r.urgence = !val("H1") && !val("KM1") && !val("YV1");
    K.tour(); if (m.t > 3 && m.t < 73) { for (const q of T) r.vmax[q.id] = Math.max(r.vmax[q.id] || 0, Math.abs(q.e.v)); if (val("H3") && !r.h3) r.h3 = m.t; const t = T[0].out.av; if (tournait && !t) r.pauses++; tournait = t; }
    if (a(2)) { r.demarre = val("H1") || val("KM1") || val("YV1"); r.h1 = val("H1"); r.cmd = K.api.etape() > 0; }
  }
  return r;
}
function symptomeR(v, r, N) {
  if (!r.cmd) return "rien"; if (r.renv.vide) return "coule_vide"; if (r.vmax.ta1 < 0.02) return "tapis"; if (r.renv.deborde) return "deborde"; if (r.h3 && !r.bons) return "rien_coule";
  if (r.faux.length && !r.bons) return r.pauses ? "arret_vide" : "passe"; if (r.vmax.ta1 < 0.4) return "tapis_lent"; if (r.h3 || r.renv.goutte || r.tombe || r.faux.length || r.bons < N.bons - 1) return "autre";
  if (!r.h1) return "lampe"; if (!r.arret) return "arret"; if (r.reparti) return "repart"; if (!r.urgence) return "urgence"; return "";
}
/* la jonction du constructeur pendant 82 s : départ en cascade, 70 s de passage, arrêt, redémarrage, arrêt d'urgence (le délai de la commande d'essai est de 2 s) */
function observerF(s, v, p, g) {
  const K = new U.Machine(U.propre(s.ligne(v)), null, { graine: g, flux: s.fluxPannes }), m = K.m; K.api = s.pilote(v, m); if (p) m.casser(p); K.demarrer(); const r = { A: 0, B: 0, der: 0, tombe: 0, vmax: {}, heurt: 0, coince: 0, eteint: false };
  m.suivi.push((d) => { if (d.quoi === "parti") { r.der = m.t; r[d.c.k === v.cote ? "A" : "B"]++; } if (d.quoi === "tombe") r.tombe++; });
  const val = (x) => m.valeur(m.par[x]), T = m.Q.filter((q) => q.t === "tapis"), a = (t) => Math.abs(m.t - t) < 0.005;
  while (m.t < 82) {
    if (a(0.5)) m.bouton("S1", 1); if (a(0.8)) m.bouton("S1", 0); if (a(74)) m.bouton("S2", 1); if (a(74.6)) m.bouton("S2", 0); if (m.t > 74.6 && m.t < 76.9 && !val("H1")) r.eteint = true; if (a(76.95)) r.reparti = val("H1"); if (a(77)) m.bouton("S1", 1); if (a(77.3)) m.bouton("S1", 0); if (a(79)) m.bouton("AU", 1); if (a(79.6)) r.urgence = !val("KM1") && !val("KM2") && !val("KM3");
    K.tour(); if (m.t > 4 && m.t < 73) { for (const q of T) r.vmax[q.id] = Math.max(r.vmax[q.id] || 0, Math.abs(q.e.v)); const C = m.colis; for (let i = 0; i < C.length; i++) { if (C[i].gene > 4) r.coince++; for (let j = i + 1; j < C.length; j++) if (C[i].y > 0.5 && C[j].y > 0.5 && Math.abs(C[i].x - C[j].x) < 0.405 && Math.abs(C[i].z - C[j].z) < 0.405) r.heurt++; } }
    if (a(1.5)) { r.cmd = K.api.etape() > 0; r.h1 = val("H1"); }
  }
  r.bons = r.A + r.B; return r;
}
function symptomeF(v, r, N) {
  if (!r.cmd) return "rien"; if (r.vmax.ta3 < 0.02) return "commun"; if (r.vmax.ta1 < 0.02) return "ligne_a"; if (r.vmax.ta2 < 0.02) return "ligne_b"; if (r.heurt) return "heurt";
  if (r.bons <= 2 && 73 - r.der > 30) return "bloque"; if (!r.B && r.A > 3) return "b_attend"; if (!r.A && r.B > 3) return "a_attend"; if (r.vmax.ta1 < 0.3 || r.vmax.ta2 < 0.3 || r.vmax.ta3 < 0.5) return "tapis_lent";
  if (r.tombe || r.coince || r.bons < N.bons - 2) return "autre"; if (!r.h1) return "lampe"; if (!r.eteint) return "arret"; if (r.reparti) return "repart"; if (!r.urgence) return "urgence"; return "";
}
const OBS = { tri: [observer, symptome, 7], rem: [observerR, symptomeR, 3], fus: [observerF, symptomeF, 8] };
function pannesDe(s, cote, T) {
  const [obs, sym, mini] = OBS[s.id], v = Object.assign(V(cote), T ? { T } : {}), L = [], m = new U.Monde(U.propre(s.ligne(v)), {}), G = [5, 9, 13], N = G.map((g) => obs(s, v, null, g)); G.forEach((g, i) => ok(`${s.id} ${cote} : la machine du constructeur marche juste`, sym(v, N[i], N[i]) === "" && N[i].bons > mini, N[i]));
  for (const b of m.ES) for (const k of natures(b)) { const S = G.map((g, i) => sym(v, obs(s, v, { n: b.nom, k }, g), N[i])); if (S[0] && S[0] !== "autre" && S.every((x) => x === S[0])) L.push(`${b.nom} ${k} ${S[0]}`); }
  return L.join("|");
}
if (process.argv.includes("--pannes")) {
  const f = R + "usine/scenes.js"; let t = fs.readFileSync(f, "utf8");
  for (const s of U.SCENES) if (s.pilote && OBS[s.id]) { const x = `pannes: { grand: "${pannesDe(s, "grand")}", petit: "${pannesDe(s, "petit")}" },`, d = t.indexOf(`id: "${s.id}", titre:`); if (d < 0) { ko++; continue; } t = t.slice(0, d) + t.slice(d).replace(/pannes: \{ grand: "[^"]*", petit: "[^"]*" \},/, x); console.log(s.id, ":", x.split("|").length, "pannes écrites"); }
  fs.writeFileSync(f, t); process.exit(ko ? 1 : 0);
}
/* ---------- la physique ---------- */
const mon = (pieces, o) => new U.Monde(U.propre({ pieces }), Object.assign({ graine: 3 }, o)), av = (m, s, Q) => { for (let i = 0; i < s * 60; i++) { m.sorties(Q || [true, true, true, true]); m.pas(); } };
{ const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r: 0, p: { L: 4 } }]), c = m.poser("petit", 0.5, 0); av(m, 4); ok("un tapis à 0,5 m/s : 1,9 m en 4 s", Math.abs(c.x - 2.4) < 0.08, c.x); ok("le colis reste posé", c.y === U.HT && c.porte); av(m, 5); ok("au bout, il tombe par terre", c.y === 0 && m.tombes === 1, [c.x, c.y]); }
for (const r of [0, 1, 2, 3]) { const m = mon([{ id: "a", t: "tapis", x: 1, z: -1, r, p: { L: 3 } }]), [x, z] = U.tr(m.Q[0], 0.5, 0), c = m.poser("grand", x, z); av(m, 3); const l = U.loc(m.Q[0], c.x, c.z); ok(`le même tapis tourné de ${r} quart(s)`, Math.abs(l[0] - 1.9) < 0.08 && Math.abs(l[1]) < 1e-9, l); }
{ const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r: 0, p: { L: 3 } }, { id: "b", t: "tapis", x: 3, z: 0, r: 0, p: { L: 3 } }]); const C = [0.5, 1.2, 1.9, 2.6].map((x) => m.poser("petit", x, 0)); av(m, 14, [true, false]); C.sort((a, b) => a.x - b.x); ok("quatre colis s'accumulent derrière un tapis arrêté sans se traverser", C.every((c, i) => !i || c.x - C[i - 1].x > 0.398), C.map((c) => c.x.toFixed(3))); ok("et personne ne tombe", m.tombes === 0); }
{ const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r: 0, p: { L: 4 } }, { id: "v", t: "poussoir", x: 2, z: 0, r: 1 }, { id: "b", t: "tapis", x: 2, z: 0.5, r: 1, p: { L: 2 } }]), c = m.poser("grand", 2, 0), yv = +m.par.YV1.adr.split(".")[1], Q = []; Q[yv] = true; Q[+m.par.KM2.adr.split(".")[1]] = true; av(m, 0.6, Q); ok("le poussoir sort en moins d'une seconde", m.Q[1].e.s > 0.4, m.Q[1].e.s); av(m, 1.2, Q); ok("le colis est passé sur le tapis d'en face", c.z > 0.8 && c.y === U.HT, [c.x, c.z]); ok("fin de course sorti", m.Q[1].in.so && !m.Q[1].in.re); }
{ const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r: 0, p: { L: 4 } }, { id: "b", t: "cellule", x: 2, z: 0, r: 0, p: { h: "bas" } }, { id: "h", t: "cellule", x: 2, z: 0, r: 0, p: { h: "haut" } }]); const p = m.poser("petit", 2, 0); m.sorties([]); m.pas(); ok("un petit colis coupe le rayon bas, pas le haut", m.Q[1].in.b && !m.Q[2].in.b); m.enlever(p); m.poser("grand", 2, 0); m.pas(); ok("un grand colis coupe les deux", m.Q[1].in.b && m.Q[2].in.b); }
for (const r of [0, 1, 2, 3]) { const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r, p: { L: 2 } }, { id: "t", t: "toboggan", x: 2 * [1, 0, -1, 0][r], z: 2 * [0, 1, 0, -1][r], r, p: { attend: "grand" } }]); m.poser("grand", ...U.tr(m.Q[0], 0.5, 0)); m.poser("petit", ...U.tr(m.Q[0], 1.2, 0)); let bas = 9; for (let i = 0; i < 60 * 9; i++) { m.sorties([true]); m.pas(); for (const c of m.colis) bas = Math.min(bas, c.y); } ok(`le toboggan (${r} quart) avale les deux colis sans les laisser tomber`, m.colis.length === 0 && m.tombes === 0 && m.Q[1].e.bons === 1 && m.Q[1].e.faux === 1 && bas < 0.5, [m.colis.length, m.tombes, m.Q[1].e, bas]); }
{ const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r: 0, p: { L: 4 } }, { id: "b", t: "butee", x: 2.5, z: 0, r: 0 }]), yv = +m.par.YV1.adr.split(".")[1], Q = [true]; const A = m.poser("petit", 0.4, 0), B = m.poser("grand", 1.2, 0); av(m, 7, Q); ok("la butée baissée retient deux colis", Math.abs(B.x + 0.2 - 2.488) < 0.02 && A.x < B.x - 0.398, [A.x, B.x]); Q[yv] = true; av(m, 0.9, Q); ok("levée, elle laisse passer", B.x > 2.5 && m.Q[1].in.ha, B.x); Q[yv] = false; av(m, 0.3, Q); ok("elle ne retombe pas sur un colis", m.Q[1].e.s > 0.8 || B.x - 0.2 > 2.51, [m.Q[1].e.s, B.x]); av(m, 2, Q); const C = m.poser("petit", 0.6, 0); av(m, 6, Q); ok("puis elle retient le suivant", Math.abs(C.x + 0.2 - 2.488) < 0.02, C.x); }
/* ---------- une ligne qui arrive par le côté ; des colis qui tombent au même endroit ---------- */
for (const r of [0, 1, 2, 3]) { const d = [[1, 0], [0, 1], [-1, 0], [0, -1]][r], c = [[1, 0], [0, 1], [-1, 0], [0, -1]][(r + 3) & 3], m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r, p: { L: 4, v: 0.8 } }, { id: "b", t: "tapis", x: d[0] - 3.5 * c[0], z: d[1] - 3.5 * c[1], r: (r + 3) & 3, p: { L: 3 } }]), C = m.poser("grand", d[0] - 1.5 * c[0], d[1] - 1.5 * c[1]); let gene = 0; for (let i = 0; i < 60 * 7; i++) { m.sorties([true, true]); m.pas(); gene = Math.max(gene, C.gene); }
  const u = C.x * d[0] + C.z * d[1], w = C.x * c[0] + C.z * c[1]; ok(`sens ${r} : un colis venu du côté entre sur le tapis et repart, guidé par le bout de la barrière`, C.y === U.HT && u > 1.6 && u < 3.9 && Math.abs(w) < 0.22 && gene < 1, [u, w, C.y, gene]); }
{ const m = mon([{ id: "a", t: "tapis", x: -2, z: 0, r: 0, p: { L: 3, v: 0.8 } }, { id: "r", t: "arrivee", x: -1.5, z: 0, r: 0, p: { esp: 1 } }]); let max = 0, vite = 0; for (let i = 0; i < 60 * 120; i++) { m.sorties([true]); m.pas(); max = Math.max(max, m.colis.length); for (const c of m.colis) vite = Math.max(vite, Math.hypot(c.vx, c.vz)); }
  ok("un tapis sans sortie : les colis tombent en tas, sans être éjectés, et sont ramassés", m.tombes > 40 && max < 22 && vite < 2.01, [m.tombes, max, vite]); }
/* ---------- la trémie de remplissage et ses caisses (sans automate : la vanne et le tapis sont commandés à la main) ---------- */
for (const t of [2, 3, 4]) {
  const m = mon([{ id: "a", t: "tapis", x: 0, z: 0, r: 0, p: { L: 4 } }, { id: "d", t: "doseur", x: 2, z: 0, r: 0, p: { t } }, { id: "s", t: "depart", x: 3.5, z: 0, r: 0, p: { attend: "pleine" } }]), n = (k) => +m.par[k].adr.split(".")[1], km = n("KM1"), yv = n("YV1"), b1 = n("B1"), b2 = n("B2"), Q = [], ev = [];
  m.suivi.push((d) => { if (d.quoi === "renverse") ev.push(d.cause); if (d.quoi === "parti") ev.push(d.ok ? "bonne" : "refusée"); });
  av(m, 0.2, Q); ok("sans caisse, la trémie ne voit rien", !m.entrees()[b1] && !m.entrees()[b2]); const c = m.poser("caisse", 2, 0); av(m, 0.2, Q); ok("une caisse sous le bec : elle est vue, et elle est vide", m.entrees()[b1] && !m.entrees()[b2] && c.plein === 0, c.plein);
  Q[yv] = true; let quand = 0; for (let i = 0; i < 60 * 7 && !quand; i++) { m.sorties(Q); m.pas(); if (m.entrees()[b2]) quand = (i + 1) / 60; } ok(`vanne ouverte, la caisse est pleine en ${t} s`, Math.abs(quand - t) < 0.3 && !ev.length, [quand, ev]);
  Q[yv] = false; av(m, 0.5, Q); const plein = c.plein; Q[km] = true; av(m, 5, Q); ok("une caisse pleine est acceptée au départ, sans rien renverser", ev.join() === "bonne" && plein >= 1 && plein < 1.1, [ev, plein]);
  const d = m.poser("caisse", 2, 0); Q[km] = false; Q[yv] = true; av(m, t + 1.5, Q); ok("vanne laissée ouverte : la caisse déborde", ev.includes("deborde") && d.plein > 1.09, [ev, d.plein]); Q[yv] = false; Q[km] = true; av(m, 5, Q); ev.length = 0; av(m, 0.5, Q);
  Q[yv] = true; av(m, 0.6, Q); ok("vanne ouverte sans caisse : le produit tombe sur le tapis", ev.includes("vide"), ev); Q[yv] = false; ev.length = 0; m.poser("caisse", 2, 0); av(m, 5, Q); ok("une caisse vide est refusée au départ", ev.join() === "refusée", ev);
}
/* ---------- les adresses, les lignes abîmées ---------- */
{ const L = Array.from({ length: 30 }, (x, i) => ({ id: "c" + i, t: "cellule", x: i, z: 0, r: 0 })), m = mon(L); ok("16 entrées au plus, le reste est dit", m.ES.length === 16 && m.ES.trop.length === 14); ok("adresses toutes différentes", new Set(m.ES.map((b) => b.adr)).size === 16); }
for (const x of [null, 3, "a", {}, { pieces: 5 }, { pieces: [null, { t: "zz" }, { t: "tapis", x: "a", z: 1e9, r: 77, p: { L: 99 } }, { t: "__proto__" }] }]) { let r = null; try { r = U.propre(x); new U.Monde(r, {}); } catch (e) { r = null; } ok("une ligne abîmée s'ouvre quand même", !!r, x); }
/* ---------- les missions : un programme vide échoue toujours, avec une raison ; les commandes sont variées ---------- */
for (const s of U.SCENES) for (const cote of ["grand", "petit"]) for (const m of s.missions) { const v = V(cote), r = U.jouer(s, m, U.progVide(U.propre(s.ligne(v))), v, 7); ok(`${m.id} ${cote} : un programme vide est refusé`, !r.ok && r.dit.length > 20, r); ok(`${m.id} : textes`, m.demande(v).length > 1 && m.indice(v).length > 30 && !/undefined|NaN/.test(JSON.stringify([m.demande(v), m.indice(v), m.etapes(v)]))); }
{ const C = Array.from({ length: 400 }, (x, i) => U.commande("eleve" + i)), g = C.filter((c) => c.cote === "grand").length; ok("deux commandes à peu près aussi fréquentes", g > 150 && g < 250, g); ok("au moins vingt commandes différentes", new Set(C.map((c) => JSON.stringify(c))).size >= 20); }
/* ---------- les pannes ---------- */
{ const s = U.scene("rem"); for (const T of [3, 5]) ok(`rem : les mêmes pannes quand le bec met ${T} s à se vider`, pannesDe(s, "grand", T) === s.pannes.grand, T); }
for (const s of U.SCENES) if (s.pannes) for (const cote of ["grand", "petit"]) { const L = pannesDe(s, cote); ok(`${s.id} ${cote} : la liste des pannes est à jour (node outils/essais/usine.js --pannes)`, L === s.pannes[cote]); for (const p of L.split("|")) ok("chaque symptôme a sa phrase", !!s.symptomes[p.split(" ")[2]], p); console.log(`${s.id} ${cote} : ${L.split("|").length} pannes, ${new Set(L.split("|").map((p) => p.split(" ")[2])).size} symptômes`); }
console.log(`${n} contrôles, ${ko} à revoir`); process.exit(ko ? 1 : 0);
