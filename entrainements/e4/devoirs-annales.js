/* =====================================================================
   BTS Électrotechnique · E4 (U4) — DEVOIRS D'ANNALES EN DEUX FOIS 2 H
   Chaque sujet d'annales (4 h) est coupé en deux devoirs de 2 h, dans l'ordre
   du sujet : la 1re moitié, puis la 2de (qui s'ouvre une fois la 1re rendue).
   Les questions sont celles des sujets en morceaux (e4/morceaux.js), jouées
   avec le moteur des devoirs (e4/series.js) : chaque élève a ses valeurs,
   chronomètre de 2 h (le devoir est rendu à la fin du temps), deux essais
   pour un calcul, une seule note transmise. Pénalité d'une erreur :
   20 / nombre de questions (pen), pour qu'un devoir de 30 à 50 questions
   reste noté sur 20 comme une épreuve où chaque question compte autant.
   Rédaction : en plus des questions des morceaux, des questions de
   rédaction (type "redac", vérifiées par l'IA du site, élément par élément)
   reprennent les justifications et conclusions demandées par le sujet.
   Version papier : le même questionnement, avec les valeurs du sujet officiel.
   Ouverture : un devoir ne s'ouvre qu'à partir de sa date (ouvre, AAAA-MM-JJ,
   heure de Tahiti) ; ouvre: null → fermé tant que le professeur n'a pas fixé
   la date (l'aperçu du professeur les montre tous).
   Ajouter les devoirs dans SIP.DEVOIRS_E4 et les études dans SIP.SERIES_E4
   (contenu/bts2.js).
   ===================================================================== */
window.E4 = window.E4 || {};
(function (E4) {
"use strict";
if (!E4.DEVOIRS || !E4.SERIES_DEVOIRS || !E4.tirerMorceau || !E4.morceau) return;
const DV = E4.DEVOIRS;

/* questions de rédaction ajoutées après la dernière question d'un repère du sujet (apres : « A.9 ») */
const RED = {
  "marilyn-1": [
    { apres: "A.4", ref: "A.4", nid: "protections", lv: 2, type: "redac", min: 3,
      q: "Rédige la justification de la question A.4 : pourquoi le déclencheur magnétique Im du disjoncteur QCA3-4 doit-il être réglé au moins à la valeur que tu as trouvée ?",
      el: ["Le déclencheur magnétique ne doit pas couper au démarrage de l'unité de refroidissement : Im doit être supérieur au courant de démarrage (pointe de démarrage)",
           "Valeur retenue : le premier réglage possible au-dessus du courant de démarrage, écrite avec son unité (A)"],
      expl: "Au démarrage, l'unité absorbe une pointe de courant bien supérieure à son courant nominal. Le déclencheur magnétique, réglé trop bas, couperait à chaque démarrage : on règle donc Im au-dessus du courant de démarrage, sur le premier réglage disponible du déclencheur (valeur en ampères), tout en restant inférieur au courant de court-circuit minimal pour protéger la ligne." },
    { apres: "A.6", ref: "A.6", nid: "cables", lv: 2, type: "redac", min: 4,
      q: "Rédige la justification de la question A.6 : comment as-tu choisi la section minimale des conducteurs du câble C4 ?",
      el: ["Calcule ou rappelle le courant fictif I'Z = Iz / K, avec Iz (ou In) et le coefficient global K de la question A.5",
           "Lit dans le tableau du dossier ressources la bonne colonne (lettre de sélection, isolant, nombre de conducteurs chargés)",
           "Retient la section dont le courant admissible est immédiatement supérieur ou égal à I'Z, écrite en mm²"],
      expl: "On corrige d'abord le courant à transporter par le coefficient global K : I'Z = Iz / K. Dans le tableau des courants admissibles, on se place dans la colonne qui correspond à la lettre de sélection, à l'isolant et au nombre de conducteurs chargés, puis on retient la première section dont le courant admissible est supérieur ou égal à I'Z." },
    { apres: "A.9", ref: "A.9", nid: "protections", lv: 2, type: "redac", min: 4,
      q: "Rédige la réponse à la question A.9 : justifier que, dans les conditions d'installation du câble C4, la protection des personnes est assurée (ou ne l'est pas).",
      el: ["Compare la longueur réelle du câble C4 à la longueur maximale protégée Lmax calculée en A.8",
           "Explique le principe : en schéma TN, le courant de défaut doit être assez grand pour faire déclencher le magnétique ; c'est le cas tant que la longueur reste inférieure à Lmax",
           "Conclusion cohérente avec la comparaison : protection des personnes assurée (L inférieure à Lmax), sinon non assurée"],
      expl: "En schéma TN, un défaut d'isolement se transforme en court-circuit entre phase et PE. Plus le câble est long, plus le courant de défaut est faible : au-delà de Lmax, il ne fait plus déclencher le déclencheur magnétique assez vite. On compare donc la longueur réelle du câble C4 à Lmax : si elle est inférieure, la protection des personnes est assurée par le disjoncteur." },
    { apres: "A.16", ref: "A.16", nid: "bilan-puissances", lv: 2, type: "redac", min: 4,
      q: "Rédige la réponse à la question A.16 : comparer les taux de charge obtenus à la contrainte fixée par le CCTP, puis conclure.",
      el: ["Rappelle la contrainte du CCTP : un seul transformateur doit pouvoir alimenter l'installation avec un taux de charge inférieur à 90 %",
           "Compare à cette limite les deux taux calculés (TR1 pour la chaîne A, puis TR1 seul pour les chaînes A et B)",
           "Conclut : contrainte respectée ou non ; si elle ne l'est pas, il faut agir (par exemple compenser l'énergie réactive, comme en partie B)"],
      expl: "Le CCTP impose qu'en cas de défaillance d'un transformateur, l'autre alimente seul les deux chaînes avec un taux de charge inférieur à 90 %. On compare les taux trouvés en A.14 et A.15 à 90 % : en fonctionnement normal la contrainte est tenue, mais TR1 seul dépasse la limite ; il faut donc réduire la puissance apparente, ce que fait la compensation de l'énergie réactive étudiée en partie B." }
  ]
};

/* les coupes : [id, nom court, titre du site, morceaux de la 1re moitié, morceaux de la 2de, ouverture 1, ouverture 2] */
const COUPES = [
  ["marilyn", "Marilyn 2026", "Data center Marilyn", ["marilyn-A1", "marilyn-A2"], ["marilyn-B", "marilyn-C", "marilyn-DE"], "2026-11-30", "2026-12-09"],
  ["beauval", "Beauval 2025", "ZooParc de Beauval", ["beauval-A", "beauval-B"], ["beauval-C", "beauval-D"], null, null],
  ["stratus", "Stratus 2024", "Usine Stratus", ["stratus-A1", "stratus-A2", "stratus-B1", "stratus-B2"], ["stratus-C", "stratus-D", "stratus-E"], null, null],
  ["cogeneration", "Cogénération 2023", "Cogénération", ["cogeneration-A1", "cogeneration-A2", "cogeneration-B"], ["cogeneration-C", "cogeneration-D"], null, null],
  ["microcentrale", "Microcentrale 2023", "Microcentrale hydroélectrique", ["microcentrale-A1", "microcentrale-A2", "microcentrale-B"], ["microcentrale-C", "microcentrale-D"], null, null],
  ["telesiege", "Télésiège 2022", "Télésiège", ["telesiege-A1", "telesiege-A2", "telesiege-A3", "telesiege-B1"], ["telesiege-B2", "telesiege-C", "telesiege-D"], null, null],
  ["aerosol", "Aérosol 2022", "Usine d'aérosols VDLV", ["aerosol-A", "aerosol-B", "aerosol-C1"], ["aerosol-C2", "aerosol-D"], null, null]
];

/* questions d'une moitié : les morceaux dans l'ordre, puis les rédactions à leur place */
function questions(did, ids) {
  let qs = [];
  ids.forEach((m) => { qs = qs.concat(E4.tirerMorceau(m, false)); });
  (RED[did] || []).forEach((r) => {
    let k = -1; qs.forEach((q, i) => { if (q.ref === r.apres) k = i; });
    const q = Object.assign({}, r); delete q.apres;
    if (k < 0) qs.push(q); else qs.splice(k + 1, 0, q);
  });
  return qs;
}
/* « Départ de… » → « départ de… », mais « PUE et… » reste en capitales */
const minus = (s) => (/^\p{Lu}{2}/u.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const NB = {};
const nbM = (m) => (NB[m] != null ? NB[m] : (NB[m] = (() => { try { return E4.tirerMorceau(m, true).length; } catch (e) { return 0; } })()));

COUPES.forEach(([id, court, titreSite, m1, m2, o1, o2]) => {
  const ok = m1.concat(m2).every((m) => E4.morceau(m));
  if (!ok) return;
  const sid = "an-" + id, S = E4.morceau(m1[0]).sujet;
  E4.SERIES_DEVOIRS.push({ id: sid, annale: true, titre: `Annales · ${court} en deux devoirs de 2 h`, notions: [],
    desc: `Le sujet ${court} (${titreSite}) en deux devoirs de 2 h, dans l'ordre du sujet, avec tes valeurs. Rédige sur ta copie comme à l'épreuve : les rédactions sont vérifiées par l'IA. Le même questionnement existe sur papier.` });
  [[1, m1, o1], [2, m2, o2]].forEach(([k, ids, ouvre]) => {
    const did = `${sid}-${k}`;
    const parties = ids.map((m) => { const x = E4.morceau(m); return [x.partie, x.titre, nbM(m)]; });
    (RED[`${id}-${k}`] || []).forEach((r) => { const p = parties.find((x) => String(x[0]).charAt(0) === String(r.apres).charAt(0)) || parties[parties.length - 1]; p[2]++; });
    const n = parties.reduce((a, p) => a + p[2], 0);
    DV.push({ id: did, serie: sid, annale: true, sujet: S, court: k === 1 ? "1re moitié" : "2de moitié", titre: court,
      resume: `${court} · ${k === 1 ? "première" : "seconde"} moitié du sujet, en 2 h chrono : ${ids.map((m) => minus(E4.morceau(m).titre)).join(", ")}.`,
      duree_min: 120, limite_min: 120, pen: n ? 20 / n : 2, ouvre: ouvre,
      parties, gen: () => questions(`${id}-${k}`, ids), niveau: k, nomNiveau: `${k === 1 ? "1re" : "2de"} moitié · 2 h`,
      apres: k === 2 ? `${sid}-1` : undefined });
  });
});
})(window.E4);
