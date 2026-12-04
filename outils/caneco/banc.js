#!/usr/bin/env node
/* =====================================================================
   Banc de comparaison avec Caneco BT.
   Le moteur du « Calcul de l'installation » (entrainements/schemas/dimensionnement.js) refait chaque cas de
   outils/caneco/cas.js (de vraies notes de calcul Caneco) et compare chacune de ses valeurs à ce que Caneco imprime :
     =  identique au chiffre affiché par Caneco
     ≈  à un chiffre près sur le dernier chiffre affiché (une autre façon d'arrondir)
     ✗  plus loin : le banc échoue (code 1)
   node outils/caneco/banc.js           le compte rendu complet
   node outils/caneco/banc.js --court   seulement le bilan
   ===================================================================== */
"use strict";
const path = require("path");
const D = require(path.join(__dirname, "../../entrainements/schemas/dimensionnement.js"));
const CAS = require("./cas.js");
const court = process.argv.includes("--court");
const lire = (t) => Number(String(t).replace(",", "."));
const decimales = (t) => { const m = String(t).split(",")[1]; return m ? m.length : 0; };
const fr = (x, d) => x.toFixed(d).replace(".", ",");
const NOMS = { ik3: "Ik3 max", ik2: "Ik2 max", ik1: "Ik1 max", ik2min: "Ik2 min", ik1min: "Ik1 min", if: "If", du: "ΔU", lmax: "Lmax" };
const UNITES = { du: "%", lmax: "m" };
let exacts = 0, proches = 0, faux = 0;
const sortie = [];
function comparer(ou, k, v, t) {
  const ref = lire(t), d = decimales(t), u = Math.pow(10, -d);
  const exact = Math.abs(Math.round(v / u) * u - ref) < u / 2, proche = !exact && Math.abs(v - ref) <= u * 1.0001;
  if (exact) exacts++; else if (proche) proches++; else faux++;
  const e = ((v - ref) / ref) * 100;
  sortie.push(`  ${exact ? "=" : proche ? "≈" : "✗"} ${ou.padEnd(26)} ${(NOMS[k] + " (" + (UNITES[k] || "kA") + ")").padEnd(15)} site ${fr(v, d + 2).padStart(11)}   Caneco ${t.padStart(8)}   (${e >= 0 ? "+" : ""}${e.toFixed(3)} %)`);
}
for (const c of CAS) {
  sortie.push(`\n${c.titre}\n  (${c.note})`);
  // la source telle que Caneco l'a prise (sans passer par valider, qui ramène la puissance aux tailles proposées sur le site)
  const dim = { origine: "prive", source: Object.assign({}, c.source), neutre: c.neutre };
  const noeuds = { source: D.zSource(dim) }, kb = D.iksDe(noeuds.source, c.neutre, true);
  for (const k of Object.keys(c.bornes)) comparer("bornes du transformateur", k, kb[k], c.bornes[k]);
  for (const e of c.etapes) {
    const depart = noeuds[e.depuis], k = Object.assign({ iso: "PR" }, e.cable), cos = e.cos == null ? 1 : e.cos;
    const fin = (noeuds[e.nom] = D.ajouterCable(depart, k)), val = Object.assign({}, D.iksDe(fin, c.neutre, true));
    if (e.ib) val.du = (100 * D.chuteDe(k.L, k.S, { b: 1, cos, sin: Math.sqrt(1 - cos * cos), Ib: e.ib, rho1: D.KRHO1[k.iso] * (D.RHO0_AME[k.ame] || D.RHO0), lam: D.XL / 1000, n: k.n })) / D.U0N;
    if (e.im) val.lmax = D.lmaxBoucle(depart, k, e.im, e.boucle);
    for (const x of Object.keys(e.attendu)) comparer(e.nom, x, val[x], e.attendu[x]);
  }
}
// les courants admissibles (tableau de la NF C 15-100, lettre E, PR, 3 conducteurs chargés) : 1 % d'écart permis
sortie.push("\nCourants admissibles, câble multiconducteur sur chemin de câbles perforé (lettre E, PR3)");
let izFaux = 0;
for (const x of CAS.IZ) {
  const i = D.SECTIONS.indexOf(x.S), v = D.IZ[i][D.COL.E.PR3 - 1], e = ((v - x.iz) / x.iz) * 100, ok = Math.abs(e) <= 1;
  if (!ok) izFaux++;
  sortie.push(`  ${ok ? "≈" : "✗"} ${(x.S + " mm²").padEnd(26)} ${"Iz (A)".padEnd(15)} site ${String(v).padStart(11)}   Caneco ${String(x.iz).replace(".", ",").padStart(8)}   (${e >= 0 ? "+" : ""}${e.toFixed(2)} %)`);
}
const n = exacts + proches + faux;
if (!court) console.log(sortie.join("\n"));
console.log(`\nBanc Caneco : ${n} valeurs comparées — ${exacts} identiques au chiffre affiché, ${proches} à un chiffre près, ${faux} en écart ; courants admissibles : ${CAS.IZ.length - izFaux} sur ${CAS.IZ.length} à moins de 1 %.`);
process.exit(faux || izFaux ? 1 : 0);
