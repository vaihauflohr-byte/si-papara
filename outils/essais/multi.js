/* Contrôle du calcul du modèle multiphysique (entrainements/multi/calcul.js et composants.js) : node outils/essais/multi.js
   Chaque cas compare la simulation à une solution exacte, écrite à la main. Le robot est celui du cours du DS 07 (contenu/cours-ds07.js). */
require("../../entrainements/multi/calcul.js"); require("../../entrainements/multi/composants.js");
const MP = globalThis.SIP.MP; let ko = 0, n = 0;
const dit = (nom, x, y, tol = 0.005) => { n++; const e = Math.abs(x - y) / Math.max(Math.abs(y), 1e-12), ok = e <= tol; if (!ok) ko++; console.log(`${ok ? "ok " : "NON"} ${nom.padEnd(58)} ${MP.nb(x, 4).padStart(12)}  attendu ${MP.nb(y, 4).padStart(10)}  écart ${(100 * e).toFixed(2)} %`); };
const vrai = (nom, c, x) => { n++; if (!c) ko++; console.log(`${c ? "ok " : "NON"} ${nom}${x != null ? " : " + x : ""}`); };
const M = (comps, liens, duree) => ({ comps: comps.map(([id, type, p]) => ({ id, type, p: p || {} })), liens, duree });
const fin = (y) => y[y.length - 1];

// 1. circuit RC : 10 V, 1 000 Ω, 1 000 µF → τ = 1 s
let R = MP.simuler(M([["s", "source", { U: 10 }], ["r", "resistance", { R: 1000 }], ["c", "condensateur", { C: 1000 }]], [["s.s", "r.e"], ["r.s", "c.e"]], 6)), u = MP.niveau(R, "c.e");
dit("RC : tension à t = 1 s", MP.a(R.t, u, 1), 10 * (1 - Math.exp(-1))); dit("RC : temps de réponse à 5 % = 3τ", MP.lire(R.t, u).t5, 3, 0.02); dit("RC : constante de temps lue à 63 %", MP.lire(R.t, u).tau, 1, 0.01);
// 2. circuit RL
R = MP.simuler(M([["s", "source", { U: 12 }], ["r", "resistance", { R: 4 }], ["l", "bobine", { L: 200 }], ["x", "chauffante", { R: 2 }]], [["s.s", "r.e"], ["r.s", "l.e"], ["l.s", "x.el"]], 0.3));
dit("RL : courant final", fin(MP.interne(R, "l", 0)), 2); dit("RL : courant à t = τ", MP.a(R.t, MP.interne(R, "l", 0), 0.2 / 6), 2 * (1 - Math.exp(-1)));
// 3. moteur à vide
R = MP.simuler(M([["b", "source", { U: 6 }], ["m", "moteur", { R: 2.36, L: 0, k: 0.00589, J: 3.4e-7 }]], [["b.s", "m.el"]], 0.2)); let w = MP.niveau(R, "m.ro");
dit("moteur à vide : ω = U/k", fin(w), 6 / 0.00589); dit("moteur à vide : τ = R·J/k²", MP.lire(R.t, w).tau, (2.36 * 3.4e-7) / 0.00589 ** 2, 0.02); dit("moteur : courant d'appel = U/R", MP.interne(R, "m", 0)[1], 6 / 2.36, 0.05);
// 4. le robot du cours du DS 07
const robot = (r, F) => M([["b", "source", { U: 5.7 }], ["m", "moteur", { R: 2.36, L: 0, k: 5.89e-3, J: 3.4e-7 }], ["d", "reducteur", { r, eta: 0.7 }], ["w", "roue", { R: 0.03 }], ["a", "masse", { m: 1 }], ["f", "forceres", { F }]], [["b.s", "m.el"], ["m.ro", "d.e"], ["d.s", "w.ro"], ["w.tr", "a.tr"], ["a.tr", "f.tr"]], 2);
R = MP.simuler(robot(1 / 30, 3.5)); let v = MP.niveau(R, "a.tr");
dit("robot 1/30 : vitesse", fin(v), 0.628, 0.003); dit("robot 1/30 : courant", fin(MP.interne(R, "m", 0)), 0.849, 0.003); dit("robot 1/30 : t5 %", MP.lire(R.t, v).t5, 0.36, 0.06); dit("robot 1/30 : puissance aux roues", fin(v) * 3.5, 2.2, 0.005);
dit("robot 1/30 : couple moteur", -fin(R.q["m.ro"]), 0.005, 0.01); dit("robot 1/30 : ω moteur", fin(MP.niveau(R, "m.ro")), 628, 0.003);
for (const [r, a, b] of [[1 / 20, 0.686, 1.27], [1 / 50, 0.458, 0.509]]) { R = MP.simuler(robot(r, 3.5)); dit(`robot ${MP.rapport(r)} : vitesse`, fin(MP.niveau(R, "a.tr")), a, 0.004); dit(`robot ${MP.rapport(r)} : courant`, fin(MP.interne(R, "m", 0)), b, 0.005); }
R = MP.simuler(robot(1 / 30, 0)); dit("robot 1/30 à vide : vitesse", fin(MP.niveau(R, "a.tr")), 0.969, 0.003);
// 5. le même, avec inductance et inertie : le bilan d'énergie se ferme
R = MP.simuler(M([["b", "batterie", { E: 24, r: 0.1, Q: 20 }], ["h", "hacheur", { al: 0.75 }], ["m", "moteur", { R: 0.6, L: 1, k: 0.08, J: 2e-4 }], ["d", "reducteur", { r: 0.1, eta: 0.8 }], ["w", "roue", { R: 0.1 }], ["a", "masse", { m: 30 }], ["f", "forceres", { F: 40 }]], [["b.s", "h.e"], ["h.s", "m.el"], ["m.ro", "d.e"], ["d.s", "w.ro"], ["w.tr", "a.tr"], ["w.tr", "f.tr"]], 8));
{ const E = (p, y) => MP.energie(R.t, MP.puissance("el", y, R.q[p])), I = MP.interne(R, "m", 0), Wb = -E("b.s", MP.niveau(R, "b.s")), pj = MP.energie(R.t, I.map((i) => 0.6 * i * i)), we = MP.niveau(R, "d.e"), ws = MP.niveau(R, "d.s"), pr = MP.energie(R.t, we.map((x, j) => x * R.q["d.e"][j] + ws[j] * R.q["d.s"][j])), vf = MP.niveau(R, "a.tr"), Wf = E("f.tr", vf), Ec = 0.5 * 30 * fin(vf) ** 2 + 0.5 * 2e-4 * fin(we) ** 2 + 0.5 * 1e-3 * fin(I) ** 2;
  dit("chariot : énergie fournie = pertes + travail + énergie stockée", Wb, pj + pr + Wf + Ec, 0.01); vrai("chariot : le rendement du réducteur vaut 0,80", Math.abs(-fin(ws) * fin(R.q["d.s"]) / (fin(we) * fin(R.q["d.e"])) - 0.8) < 1e-6); }
// 6. treuil : la charge monte à la verticale
R = MP.simuler(M([["b", "source", { U: 12 }], ["m", "moteur", { R: 1, L: 0, k: 0.05, J: 1e-5 }], ["d", "reducteur", { r: 1 / 50, eta: 0.6 }], ["w", "roue", { R: 0.02 }], ["a", "masse", { m: 5, a: 90 }]], [["b.s", "m.el"], ["m.ro", "d.e"], ["d.s", "w.ro"], ["w.tr", "a.tr"]], 3));
{ const Cm = (5 * 9.81 * 0.02) / 50 / 0.6, om = (12 - Cm / 0.05) / 0.05; dit("treuil : vitesse de montée", fin(MP.niveau(R, "a.tr")), (om / 50) * 0.02); dit("treuil : courant", fin(MP.interne(R, "m", 0)), Cm / 0.05); }
// 7. cuve : chauffage et pertes
R = MP.simuler(M([["s", "source", { U: 230 }], ["r", "chauffante", { R: 26.45 }], ["c", "corps", { m: 50, c: 4186, T0: 20 }], ["p", "paroi", { Rth: 0.03 }]], [["s.s", "r.el"], ["r.th", "c.th"], ["c.th", "p.a"]], 40000));
{ const T = MP.niveau(R, "c.th"), t = 50 * 4186 * 0.03; dit("cuve : température finale", fin(T), 20 + 2000 * 0.03, 0.01); dit("cuve : température à t = τ", MP.a(R.t, T, t), 20 + 60 * (1 - Math.exp(-1)), 0.005); }
// 8. pompe, conduite, réservoir : le point de fonctionnement
R = MP.simuler(M([["v", "source", { U: 230 }], ["m", "masvar", { J: 0.02 }], ["p", "pompe", { H0: 40, Qm: 24 }], ["c", "conduite", { h: 8, Q: 12 }], ["t", "reservoir", { z: 25, S: 1e6, h0: 0 }]], [["m.ro", "p.ro"], ["p.hy", "c.e"], ["c.s", "t.hy"]], 8));
{ const N = fin(MP.niveau(R, "m.ro")) / ((2900 * Math.PI) / 30), Q = Math.sqrt((40 * N * N - 25) / (40 / 576 + 8 / 144)); dit("pompage : débit au point de fonctionnement (m³/h)", fin(MP.interne(R, "p", 0)) * 3600, Q, 0.01); vrai("pompage : le moteur asynchrone glisse un peu", N > 0.99 && N < 1.034, (N * 2900).toFixed(0) + " tr/min"); }
// 9. asservissement de vitesse : l'écart statique d'un correcteur P, puis PI
const boucle = (Kp, Ki) => M([["c", "consigne", { v: 100 }], ["k", "comparateur"], ["p", "correcteur", { Kp, Ki }], ["b", "source", { U: 24 }], ["h", "hacheur", {}], ["m", "moteur", { R: 1, L: 0, k: 0.1, J: 1e-3 }], ["q", "couple", { C: 0.2 }], ["s", "capvrot"]], [["c.s", "k.p"], ["s.s", "k.m"], ["k.s", "p.e"], ["p.s", "h.c"], ["b.s", "h.e"], ["h.s", "m.el"], ["m.ro", "q.ro"], ["m.ro", "s.m"]], 3);
R = MP.simuler(boucle(0.02, 0)); { const K = 24 * 0.02; dit("vitesse, correcteur P : valeur finale", fin(MP.niveau(R, "m.ro")), (K * 100 - 0.2 / 0.1) / (K + 0.1)); }
R = MP.simuler(boucle(0.02, 0.1)); dit("vitesse, correcteur PI : l'écart s'annule", fin(MP.niveau(R, "m.ro")), 100, 0.002);
// 10. batterie : 7 A·h sous 3,5 A durent deux heures
R = MP.simuler(M([["b", "batterie", { E: 12, r: 0, Q: 7 }], ["x", "carte", { I: 3.5 }]], [["b.s", "x.el"]], 9000)); dit("batterie : vide au bout de 2 h", MP.premier(R.t, MP.interne(R, "b", 1), 0.04) / 3600, 1.92, 0.01);
// 11. masse et ressort : la période
R = MP.simuler(M([["f", "forceext", { F: 1 }], ["m", "masse", { m: 1 }], ["r", "ressort", { k: 100, c: 0 }]], [["f.tr", "m.tr"], ["m.tr", "r.a"]], 4)); { const x = MP.interne(R, "r", 0); dit("masse-ressort : amplitude 2F/k", Math.max(...x), 0.02, 0.01); dit("masse-ressort : période 2π√(m/k)", 2 * R.t[x.indexOf(Math.max(...x.slice(0, 500)))], 2 * Math.PI / 10, 0.02); }
// 12. thermostat : la température reste entre les deux seuils
R = MP.simuler(M([["s", "source", { U: 230 }], ["i", "interrupteur", {}], ["r", "chauffante", { R: 26.45 }], ["c", "corps", { m: 20, T0: 25 }], ["p", "paroi", { Rth: 0.05 }], ["k", "captemp"], ["t", "thermostat", { v: 60, h: 4 }]], [["s.s", "i.e"], ["i.s", "r.el"], ["r.th", "c.th"], ["c.th", "p.a"], ["c.th", "k.m"], ["k.s", "t.e"], ["t.s", "i.c"]], 14400));
{ const T = MP.niveau(R, "c.th").slice(-1200); vrai("thermostat : entre 58 et 62 °C", Math.min(...T) > 57.8 && Math.max(...T) < 62.3, `${Math.min(...T).toFixed(1)} à ${Math.max(...T).toFixed(1)}`); }
// 13. les durées automatiques
[["robot", robot(1 / 30, 3.5), 0.3, 3], ["cuve", M([["s", "source", { U: 230 }], ["r", "chauffante", {}], ["c", "corps", {}], ["p", "paroi", { Rth: 0.03 }]], [["s.s", "r.el"], ["r.th", "c.th"], ["c.th", "p.a"]]), 15000, 90000]].forEach(([a, m, x, y]) => { const d = MP.dureeAuto(m); vrai(`durée automatique : ${a}`, d >= x && d <= y, d + " s"); });
// 14. un moteur branché seul, un montage sans source, une masse sans rien : pas de plantage
[M([["m", "moteur"]], []), M([["m", "masse"], ["r", "roue"]], [["r.tr", "m.tr"]]), M([["a", "source"], ["b", "source", { U: 6 }]], [["a.s", "b.s"]]), M([["r", "reducteur"]], []), M([["p", "pompe"]], []), M([["c", "corps"], ["r", "chauffante"]], [["r.th", "c.th"]])].forEach((m, i) => { const r = MP.simuler(m, { duree: 1, pas: 200 }); vrai(`montage incomplet n° ${i + 1} : le calcul va au bout`, r.ok && r.x.every((y) => y.every(isFinite))); });
// 15. chaque composant seul, puis chaque paire de composants reliables
{ const T = Object.keys(MP.lib); let mal = [], np = 0; T.forEach((a) => T.forEach((b) => Object.entries(MP.lib[a].ports).forEach(([ka, pa]) => Object.entries(MP.lib[b].ports).forEach(([kb, pb]) => { if (pa.d !== pb.d || (pa.d === "si" && pa.sens === pb.sens)) return; np++; const r = MP.simuler(M([["a", a], ["b", b]], [["a." + ka, "b." + kb]]), { duree: 1, pas: 40 }); if (!r.ok || !r.x.every((y) => y.every(isFinite))) mal.push(`${a}.${ka}-${b}.${kb}`); })))); vrai(`${np} paires de composants reliées, calcul au bout`, !mal.length, mal.slice(0, 12).join(" ") || "toutes"); }
{ const t0 = Date.now(); for (let i = 0; i < 10; i++) MP.simuler(boucle(0.02, 0.1)); console.log(`   une simulation de 2 400 pas : ${((Date.now() - t0) / 10).toFixed(0)} ms`); }
[["0,75", 0.75], ["1/30", 1 / 30], ["3,4·10⁻⁷", 3.4e-7], ["3.4e-7", 3.4e-7], ["5,89·10^-3", 5.89e-3], ["2 000", 2000], ["−4", -4], ["abc", NaN], ["1/0", NaN], ["5,89x10-3", 5.89e-3], ["14,10", 14.1], ["56,10441672", 56.10441672], ["0,10", 0.1], ["1,1000", 1.1], ["3,4.10^-7", 3.4e-7], ["2,5×10³", 2500], ["1 020", 1020], [",5", 0.5], ["12 V", NaN]].forEach(([t, v]) => vrai(`lecture de « ${t} »`, isNaN(v) ? isNaN(MP.lireNb(t)) : Math.abs(MP.lireNb(t) - v) <= 1e-12 * Math.abs(v), MP.lireNb(t)));
// un nombre écrit par la page, ou copié en entier, se relit toujours
{ let mal = ""; for (let i = 0; i < 40000 && !mal; i++) { const v = (Math.random() < 0.5 ? -1 : 1) * Math.pow(10, Math.random() * 16 - 8); [2, 3, 4, 5].forEach((c) => { const t = MP.nb(v, c); if (!(Math.abs(MP.lireNb(t) - v) <= Math.pow(10, 1 - c) * Math.abs(v) * 0.51)) mal = t; }); const t = String(v).replace(".", ","); if (MP.lireNb(t) !== v) mal = t; } vrai("40 000 nombres écrits puis relus", !mal, mal || "tous justes"); }
console.log(ko ? `${ko} écart(s) sur ${n}` : `tout est juste (${n} contrôles)`); process.exit(ko ? 1 : 0);
