// Parcours d'entraînement BTS 2 — documents Word de l'étape 2 « Simuler et choisir les constituants » :
//   la fiche commune, un dossier d'étude par partie (ses données, ses tableaux à remplir), et le corrigé du professeur
//   quand build.py a été lancé avec CORRIGE_ETAPE2 (le corrigé n'est jamais dans ce dépôt).
// usage : node rendre_svg.js out                                            (les figures : etude-*.png ; npm : playwright)
//         node etape2.js out/entrainement.json dossier-sortie logo.png      (npm : docx)
const fs = require("fs");
const path = require("path");
const { Packer, Paragraph, TextRun, AlignmentType, VerticalAlign, HeadingLevel } = require("docx");

const DATA = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const OUTDIR = process.argv[3];
const { W, C, maj1, t, para, h1, h2, h3, puce, cp, cell, row, table, entete, apres, encadre, tableDonnees, CASE, figure, titre, document } =
  require("./commun-word.js")({ logo: fs.readFileSync(process.argv[4]), images: path.dirname(path.resolve(process.argv[2])) });
const E2 = DATA.etapes.find((e) => e.id === "s2"), P2 = DATA.etape2, CAT = DATA.catalogue, CTL = DATA.corrige2, PLUS = DATA.corrige2_plus;
const DROITE = AlignmentType.RIGHT, MILIEU = AlignmentType.CENTER, POINTS = (n) => t("…".repeat(n), { color: C.gris });
const DELAI = { S: "stock", F: "bateau" };
const nf = (x, d = 0) => Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\u202f/g, "\u00a0");
const partieDe = (pid) => { for (const c of DATA.cas) for (const p of c.parties) if (p.id === pid) return Object.assign({ cas: c }, p); throw new Error(pid); };
const critTxt = (k) => `${k} (${DATA.crit[k].unite}) — ${DATA.crit[k].txt}`;
const sansUnite = (u) => (u ? ` ${u}` : "");
const section = (x) => [apres(160), h1(x, false)];      // un titre de partie sans changer de page
const serre = (x, o) => cell(x, Object.assign({ mt: 16, mb: 16 }, o));   // les tableaux du corrigé : des lignes basses

// ---------- la grille N1 à N4 de l'étape ----------
function grilleNiveaux(cases) {
  const w = [1612, 2063, 2063, 2063, 2063];
  return table(w, [entete(["Critère", "N1", "N2", "N3", "N4"], w, [null, MILIEU, MILIEU, MILIEU, MILIEU])].concat(E2.crit.map((k) => row([
    cell([cp(k, { bold: true, color: C.bleu }), cp(DATA.crit[k].txt, { size: 15, color: C.gris })], { w: w[0] }),
    ...P2.descripteurs[k].map((x, i) => cell([cp(x, { size: 15 })].concat(cases ? [cp([CASE(), t(" moi    ", { size: 15 }), CASE(), t(" prof", { size: 15 })], { spacing: { before: 60 } })] : []), { w: w[i + 1] })),
  ]))));
}

// =============================================================================================
// 1. Fiche commune
// =============================================================================================
function fiche() {
  const out = titre("PARCOURS D'ENTRAÎNEMENT AU PROJET", `Étape 2 — ${E2.titre}`, "Fiche commune : méthode, règles, trames");
  const L = 2500, V = W - L, lab = (x) => cell(cp(x, { bold: true }), { w: L, fill: C.tresclair, v: VerticalAlign.CENTER });
  out.push(table([L, V], [
    row([lab("Dans le vrai projet"), cell(cp(E2.vrai), { w: V })]),
    row([lab("Tâches des contrats"), cell(cp(E2.taches), { w: V })]),
    row([lab("Quand, combien de temps"), cell(cp(`${maj1(E2.quand)} · ${E2.duree} (indicatif, au rythme de la classe)`), { w: V })]),
    row([lab("Critères des grilles"), cell(E2.crit.map((k) => cp(critTxt(k))), { w: V })]),
  ]));
  out.push(h2("Pourquoi cette étape"));
  P2.pourquoi.forEach((x) => out.push(para(x)));
  out.push(h3("Ce que tu sauras faire")); P2.objectifs.forEach((x) => out.push(puce(x)));
  out.push(h2("Déroulé"));
  const wd = [2900, 1300, 5664];
  out.push(table(wd, [entete(["Temps", "Durée", "Ce que tu fais"], wd)].concat(P2.deroule.map((d) => row([cell(cp(d.titre, { bold: true }), { w: wd[0] }), cell(cp(d.duree), { w: wd[1] }), cell(cp(d.txt), { w: wd[2] })])))));
  out.push(encadre("Ton étude est aussi sur le site : page « Mon projet », onglet « Étape 2 ». Il vérifie chaque résultat tout de suite et te dit pourquoi il est faux. Le papier sert à poser tes calculs.", { italics: false }));
  out.push(h2("Méthode"));
  [["Calculer", P2.methode.calculer], ["Simuler", P2.methode.simuler], ["Choisir et chiffrer", P2.methode.choisir]].forEach(([a, L2]) => { out.push(h3(a)); L2.forEach((x) => out.push(puce(x))); });
  out.push(...section("RÈGLES ET FORMULES"));
  const wr = [2300, 5164, 2400];
  out.push(table(wr, [entete(P2.regles.cols, wr)].concat(P2.regles.lignes.map((l) => row(l.map((x, i) => cell(cp(x, { bold: i === 0, size: i === 2 ? 16 : 18 }), { w: wr[i] })))))));
  out.push(h3(P2.ks.titre)); out.push(tableDonnees(P2.ks));
  out.push(h3(P2.bareme.titre)); out.push(tableDonnees(P2.bareme));
  out.push(para(`Heure de travail : ${nf(P2.bareme.taux)} XPF hors taxes. TVA en Polynésie : ${P2.tva.fournitures} % sur le matériel, ${P2.tva.main_oeuvre} % sur le travail.`));
  out.push(h2("Trames"));
  out.push(h3("Bilan de puissance et note de calcul")); P2.trame_calcul.forEach((x) => out.push(puce(x)));
  out.push(h3("Nomenclature et devis")); P2.trame_devis.forEach((x) => out.push(puce(x)));
  out.push(h3("Point d'avancement (si tu l'animes)")); P2.reunion.odj.forEach((x) => out.push(puce(x))); out.push(para(P2.reunion.cr));
  out.push(h1("ME POSITIONNER"));
  out.push(para("Coche le niveau qui décrit le mieux ton travail sur cette étape, puis compare avec ton professeur. Mêmes niveaux que les grilles du CCF."));
  out.push(grilleNiveaux(true));
  return document("Étape 2 · fiche commune", "Parcours d'entraînement, étape 2 : fiche commune", `Étape 2 — ${E2.titre} — fiche commune`, out);
}

// =============================================================================================
// 2. Dossier d'étude d'une partie : ses données, ses tableaux à remplir
// =============================================================================================
function dossier(pid) {
  const E = DATA.etudes[pid], p = partieDe(pid), S = E.simu;
  const out = titre("ÉTAPE 2 · SIMULER ET CHOISIR LES CONSTITUANTS", p.titre, `Partie ${pid} · ${p.cas.court}`);
  const wi = [6576, 3288];
  out.push(table(wi, [row([cell(cp([t("Nom : ", { bold: true }), POINTS(30)]), { w: wi[0] }), cell(cp([t("Date : ", { bold: true }), t("……… / ……… / 2027", { color: C.gris })]), { w: wi[1] })], { h: 420 })]));
  out.push(encadre(E.but, { italics: false }));
  out.push(...figure(`etude-${pid}.png`, E.figure));
  out.push(h2("Les réponses à tes questions de l'étape 1"));
  const wq = [2500, 7364];
  out.push(table(wq, E.reponses.map(([q, r]) => row([cell(cp(q, { bold: true }), { w: wq[0], fill: C.tresclair }), cell(cp(r), { w: wq[1] })]))));
  out.push(h2(E.donnees.titre)); out.push(tableDonnees(E.donnees));
  (E.notes || []).forEach((x) => out.push(para(x, { spacing: { before: 60, after: 40 } })));

  out.push(...section("1. CALCULS"));
  const wc = [4500, 5364], entC = (a) => entete([a, "Mon calcul : formule, valeurs, résultat"], wc);
  out.push(table(wc, [entC("Question")].concat(E.calculs.map((q) => row([
    cell([cp(q[1], { bold: true, color: C.bleu }), cp(q[2]), cp([t("Aide : ", { bold: true, size: 16, color: C.gris }), t(q[4], { size: 16, color: C.gris })], { spacing: { before: 60 } })], { w: wc[0] }),
    cell([cp(""), cp(""), cp(""), cp(""), cp([t("Résultat : ", { bold: true }), POINTS(8), t(sansUnite(q[3]))], { spacing: { before: 60 } })], { w: wc[1], v: VerticalAlign.BOTTOM }),
  ], { h: 1500 })))));

  out.push(...section("2. SIMULATION"));
  out.push(para([t(`Outil : ${S.outil}. `, { bold: true }), t("Il s'ouvre depuis ta page « Mon projet », étape 2, onglet « Simulation ».")]));
  out.push(para(S.intro));
  if ((S.reglages || []).length) {
    const w = [4000, 2100, 3764];
    out.push(h3("Mes réglages")); out.push(table(w, [entete(["Réglage", "Valeur", "D'où elle vient"], w)].concat(S.reglages.map((r) => row([cell(cp(r[1], { bold: true }), { w: w[0] }), cell(cp([POINTS(6), t(sansUnite(r[2]))]), { w: w[1] }), cell(cp(""), { w: w[2] })], { h: 400 })))));
  }
  if ((S.resultats || []).length) {
    const w = [6400, 3464];
    out.push(h3("Ce que je lis dans la simulation")); out.push(table(w, [entete(["Question", "Résultat lu"], w)].concat(S.resultats.map((r) => row([cell([cp(r[1], { bold: true }), cp(r[2])], { w: w[0] }), cell(cp([POINTS(8), t(sansUnite(r[3]))]), { w: w[1], v: VerticalAlign.CENTER })], { h: 560 })))));
  }
  if ((S.essais || []).length) {
    const w = [2700, 3000, 2864, 1300];
    out.push(h3("Mes essais"));
    if (S.suite) out.push(para([t(`Outil : ${S.suite[0]}. `, { bold: true }), t(S.suite[2])]));
    out.push(table(w, [entete(["Essai", "Ce que le client attend", "Ce que j'observe", "Conforme"], w, [null, null, null, MILIEU])].concat(S.essais.map((x) => row([
      cell(cp(x[0], { bold: true }), { w: w[0] }), cell(cp(x[1]), { w: w[1] }), cell(cp(""), { w: w[2] }), cell(cp([CASE(), t(" oui  ", { size: 16 }), CASE(), t(" non", { size: 16 })], { align: MILIEU }), { w: w[3], v: VerticalAlign.CENTER }),
    ], { h: 760 })))));
  }
  out.push(encadre([t("Pour viser N4. ", { bold: true, color: C.bleu }), t(E.loin, { color: C.bleu })]));

  out.push(...section("3. CHOIX DU MATÉRIEL"));
  out.push(para("Coche un matériel par besoin, compte, et écris pourquoi : un nombre, une règle ou une demande du client. Plusieurs matériels peuvent convenir. Fournisseur et prix fictifs, hors taxes."));
  const wk = [500, 1650, 5114, 1400, 1200], K = { keepNext: true };   // keepNext : un besoin et ses matériels restent sur la même page
  E.choix.forEach((c) => out.push(table(wk, [
    row([cell([cp(c[1], { bold: true, color: C.bleu, ...K }), cp([t("À regarder : ", { bold: true, size: 16 }), t(c[2], { size: 16 })], K)], { w: W, span: 5, fill: C.clair })]),
    ...c[3].map((r) => row([cell(cp([CASE()], K), { w: wk[0] }), cell(cp(r, { size: 16, ...K }), { w: wk[1] }), cell(cp(CAT[r][0], K), { w: wk[2] }), cell(cp(`${nf(CAT[r][1])} XPF`, { align: DROITE, ...K }), { w: wk[3] }), cell(cp(DELAI[CAT[r][2]], { size: 16, ...K }), { w: wk[4] })])),
    row([cell(cp([t(`Quantité${c[4] ? ` (${c[4]})` : ""} : `, { bold: true }), POINTS(5), t("     Pourquoi : ", { bold: true })]), { w: W, span: 5 })], { h: 900 }),
  ]), apres(120)));

  out.push(...section("4. NOMENCLATURE ET DEVIS"));
  const petit = [...new Set(E.attendu.flatMap((a) => a[1]))].filter((r) => !E.choix.some((c) => c[3].includes(r)) && CAT[r]).sort((a, b) => CAT[a][0].localeCompare(CAT[b][0], "fr"));
  out.push(h3("Petit matériel, câbles et appareils que tu peux ajouter"));
  const wp = [1650, 5614, 1400, 1200];
  out.push(table(wp, [entete(["Référence", "Désignation", "Prix", "Délai"], wp, [null, null, DROITE])].concat(petit.map((r) => row([cell(cp(r, { size: 16 }), { w: wp[0] }), cell(cp(CAT[r][0]), { w: wp[1] }), cell(cp(`${nf(CAT[r][1])} XPF`, { align: DROITE }), { w: wp[2] }), cell(cp(DELAI[CAT[r][2]], { size: 16 }), { w: wp[3] })])))));
  out.push(h3("Ma nomenclature"));
  const wn = [1500, 3564, 900, 1300, 1500, 1100];
  out.push(table(wn, [entete(["Référence", "Désignation", "Quantité", "Prix unitaire", "Total", "Délai"], wn)].concat(Array.from({ length: 18 }, () => row(wn.map((w) => cell(cp(""), { w })), { h: 370 })))));
  out.push(h3("Mon devis"));
  const wv = [6464, 3400];
  out.push(table(wv, [
    ...P2.taches_mo.map(([, x]) => row([cell(cp(x, { keepNext: true }), { w: wv[0] }), cell(cp([POINTS(6), t(" h")], { align: DROITE }), { w: wv[1] })], { h: 380 })),
    ...["Fournitures, hors taxes", `Main-d'œuvre, hors taxes (${nf(P2.bareme.taux)} XPF de l'heure)`].map((x) => row([cell(cp(x, { keepNext: true }), { w: wv[0] }), cell(cp([POINTS(9), t(" XPF")], { align: DROITE }), { w: wv[1] })], { h: 380 })),
    row([cell(cp("Total hors taxes", { bold: true, keepNext: true }), { w: wv[0], fill: C.tresclair }), cell(cp([POINTS(9), t(" XPF", { bold: true })], { align: DROITE }), { w: wv[1], fill: C.tresclair })], { h: 380 }),
    ...[`TVA sur les fournitures, ${P2.tva.fournitures} %`, `TVA sur la main-d'œuvre, ${P2.tva.main_oeuvre} %`].map((x) => row([cell(cp(x, { keepNext: true }), { w: wv[0] }), cell(cp([POINTS(9), t(" XPF")], { align: DROITE }), { w: wv[1] })], { h: 380 })),
    row([cell(cp("Total toutes taxes comprises", { bold: true, keepNext: true }), { w: wv[0], fill: C.tresclair }), cell(cp([POINTS(9), t(" XPF", { bold: true })], { align: DROITE }), { w: wv[1], fill: C.tresclair })], { h: 380 }),
  ]));
  out.push(para(`Budget : ${nf(E.budget[0])} XPF hors taxes (${E.budget[1]}). Dans le coffret, garde 20 % de place libre.`, { spacing: { before: 100 } }));
  return document(`Étape 2 · dossier ${pid}`, `Parcours d'entraînement, étape 2 : dossier d'étude ${pid}`, `Étape 2 — ${pid} — ${p.titre}`, out);
}

// =============================================================================================
// 3. Corrigé du professeur
// =============================================================================================
const valeur = (k, u) => `${Number(Math.abs(k.v) >= 1000 ? Math.round(k.v) : k.v.toPrecision(3)).toLocaleString("fr-FR", { maximumFractionDigits: 3 }).replace(/\u202f/g, "\u00a0")}${sansUnite(u)}`;   // trois chiffres significatifs
function reference(pid) {   // la nomenclature et le devis de référence : le premier matériel juste de chaque besoin, et le petit matériel
  const E = DATA.etudes[pid], c = CTL[pid];
  const L = E.choix.map((x) => [c[x[0]].ok[0], c[x[0]].ref || c[x[0]].q[0]]).concat(c.plus).map(([r, q]) => ({ r, q, d: CAT[r][0], pu: CAT[r][1], s: CAT[r][2], m: CAT[r][3], fam: CAT[r][4], tot: CAT[r][1] * q }));
  const F = L.reduce((s, l) => s + l.tot, 0), h = Object.values(c.hexpl).reduce((s, x) => s + x, 0), MO = h * P2.bareme.taux;
  const env = L.find((l) => l.fam === "enveloppe"), mod = L.filter((l) => l.fam !== "enveloppe").reduce((s, l) => s + l.m * l.q, 0);
  return { L, F, h, MO, HT: F + MO, tf: (F * P2.tva.fournitures) / 100, tm: (MO * P2.tva.main_oeuvre) / 100, ttc: F * (1 + P2.tva.fournitures / 100) + MO * (1 + P2.tva.main_oeuvre / 100), mod, cap: env ? env.m : 0 };
}
function corrige() {
  const out = titre("PARCOURS D'ENTRAÎNEMENT AU PROJET", "CORRIGÉ — Étape 2", `${E2.titre} · document réservé au professeur`);
  out.push(encadre("À garder pour toi : ce corrigé n'est pas sur le site, dont les fichiers sont publics. Le site vérifie les nombres et les références tout seul. À toi de juger ce qu'il ne sait pas lire : la justification de chaque choix, les observations des essais, la réponse à « Pour viser N4 ».", { italics: false }));
  out.push(h2("Vue d'ensemble"));
  const wo = [900, 3764, 1500, 1500, 1100, 1100];
  out.push(table(wo, [entete(["Partie", "Étude", "Devis de référence", "Budget", "Heures", "Bateau"], wo, [null, null, DROITE, DROITE, DROITE, DROITE])].concat(Object.keys(DATA.etudes).map((pid) => { const R = reference(pid);
    return row([cell(cp(pid, { bold: true, color: C.bleu2 }), { w: wo[0] }), cell(cp(partieDe(pid).titre), { w: wo[1] }), cell(cp(nf(R.HT), { align: DROITE }), { w: wo[2] }), cell(cp(nf(DATA.etudes[pid].budget[0]), { align: DROITE }), { w: wo[3] }), cell(cp(`${nf(R.h)} h`, { align: DROITE }), { w: wo[4] }), cell(cp(String(R.L.filter((l) => l.s === "F").length), { align: DROITE }), { w: wo[5] })]); }))));
  out.push(para("Montants hors taxes, en XPF. « Bateau » : nombre de matériels à commander huit semaines avant.", { run: { size: 17, color: C.gris }, spacing: { before: 60 } }));
  out.push(h2("Pendant les séances"));
  ["Séance A : regarde d'abord les réglages. Presque toutes les erreurs viennent de 400 V, de 50 Hz ou d'une longueur oubliée ; le site nomme le réglage à vérifier.",
    "Séance B : lis les justifications. « Parce que c'est mieux » vaut N1 ; un nombre, une règle ou une demande du client vaut N3.",
    "Séance C : demande ce qu'il faut commander en premier. Ce qui vient par bateau décide de la date du chantier.",
    "Dans ton espace, « Projets », « Ouvrir » : tu vois les réponses de chaque étudiant, le nombre d'essais faux et ce qui manque à sa liste.",
    "Un étudiant décidé peut retrouver les réponses dans les fichiers du site. C'est un entraînement sans note : la justification et l'oral disent s'il a compris."].forEach((x) => out.push(puce(x)));
  out.push(h2("Ce qu'on attend, critère par critère")); out.push(grilleNiveaux(false));
  if (PLUS) { out.push(h2("Au point d'avancement : ce qui dépend d'une autre partie")); DATA.cas.forEach((c) => { out.push(h3(`${c.id} · ${c.court}`)); (PLUS.liens[c.id] || []).forEach((x) => out.push(puce(x))); }); }

  Object.keys(DATA.etudes).forEach((pid) => {
    const E = DATA.etudes[pid], c = CTL[pid], p = partieDe(pid), S = E.simu, R = reference(pid);
    out.push(h1(`${pid} — ${p.titre.toUpperCase()}`));
    const wc = [2900, 4964, 2000];
    out.push(h2("Calculs"));
    out.push(table(wc, [entete(["Question", "Calcul", "Résultat"], wc, [null, null, DROITE])].concat(E.calculs.map((q) => row([serre(cp(q[1], { bold: true }), { w: wc[0] }), serre(cp(c[q[0]].expl), { w: wc[1] }), serre(cp(valeur(c[q[0]], q[3]), { bold: true, align: DROITE }), { w: wc[2] })])))));
    out.push(h2(`Simulation : ${S.outil}`));
    if ((S.reglages || []).length) out.push(table(wc, [entete(["Réglage", "Source", "Valeur"], wc, [null, null, DROITE])].concat(S.reglages.map((q) => row([serre(cp(q[1], { bold: true }), { w: wc[0] }), serre(cp(c[q[0]].expl), { w: wc[1] }), serre(cp(valeur(c[q[0]], q[2]), { align: DROITE }), { w: wc[2] })])))), apres(100));
    if ((S.resultats || []).length) out.push(table(wc, [entete(["À lire", "Ce que ça veut dire", "Résultat"], wc, [null, null, DROITE])].concat(S.resultats.map((q) => row([serre(cp(q[1], { bold: true }), { w: wc[0] }), serre(cp(c[q[0]].expl), { w: wc[1] }), serre(cp(valeur(c[q[0]], q[3]), { bold: true, align: DROITE }), { w: wc[2] })])))));
    const sol = PLUS && PLUS.solution[pid];
    if (sol) {
      out.push(h3(`Une solution qui passe tous les essais (${S.suite ? S.suite[0] : S.outil})`));
      sol.forEach(([k, x]) => { if (k === "t") out.push(para(x)); else x.forEach((l, i) => out.push(new Paragraph({ spacing: { before: i ? 0 : 60, after: i === x.length - 1 ? 100 : 0, line: 250 }, indent: { left: 240 }, children: [new TextRun({ text: l, font: "Consolas", size: 16 })] }))); });
    }
    out.push(h2("Choix du matériel"));
    const wk = [2100, 3000, 4764];
    out.push(table(wk, [entete(["Besoin", "Juste, et pourquoi", "Les autres : la raison donnée par le site"], wk)].concat(E.choix.map((x) => { const k = c[x[0]], q = k.q[0] === k.q[1] ? (k.q[0] > 1 ? ` × ${k.q[0]}` : "") : ` (${k.q[0]} à ${k.q[1]}${x[4] ? " " + x[4] : ""})`;
      return row([serre(cp(x[1], { bold: true }), { w: wk[0] }), serre([cp(k.ok.join(" ou ") + q, { bold: true, color: C.vert, size: 17 }), cp(k.expl, { size: 17 })], { w: wk[1] }),
        serre(x[3].filter((r) => !k.ok.includes(r)).map((r) => cp([t(r + " : ", { bold: true, size: 16 }), t(k.non[r], { size: 16 })])), { w: wk[2] })]); }))));
    out.push(h2("Nomenclature et devis de référence"));
    const wn = [1500, 4164, 800, 1200, 1300, 900], ld = (a, b, o = {}) => row([serre(cp(a, { bold: o.b }), { w: wn[0] + wn[1] + wn[2] + wn[3], span: 4, fill: o.b ? C.tresclair : undefined }), serre(cp(nf(b), { bold: o.b, align: DROITE }), { w: wn[4], fill: o.b ? C.tresclair : undefined }), serre(cp(""), { w: wn[5], fill: o.b ? C.tresclair : undefined })]);
    out.push(table(wn, [entete(["Référence", "Désignation", "Qté", "Prix unitaire", "Total HT", "Délai"], wn, [null, null, DROITE, DROITE, DROITE])].concat(R.L.map((l) => row([
      serre(cp(l.r, { size: 16 }), { w: wn[0] }), serre(cp(l.d, { size: 17 }), { w: wn[1] }), serre(cp(nf(l.q), { align: DROITE }), { w: wn[2] }), serre(cp(nf(l.pu), { align: DROITE }), { w: wn[3] }), serre(cp(nf(l.tot), { align: DROITE }), { w: wn[4] }), serre(cp(DELAI[l.s], { size: 16 }), { w: wn[5] })])),
      [ld("Fournitures, hors taxes", R.F), ld(`Main-d'œuvre : ${P2.taches_mo.map(([k, x]) => `${x.charAt(0).toLowerCase() + x.slice(1)} ${c.hexpl[k]} h`).join(" ; ")}. Total ${R.h} h`, R.MO), ld("Total hors taxes", R.HT, { b: 1 }), ld(`TVA : ${P2.tva.fournitures} % sur les fournitures`, R.tf), ld(`TVA : ${P2.tva.main_oeuvre} % sur la main-d'œuvre`, R.tm), ld("Total toutes taxes comprises", R.ttc, { b: 1 })])));
    out.push(para([t(`Budget : ${nf(E.budget[0])} XPF hors taxes ; il reste ${nf(E.budget[0] - R.HT)} XPF. `), t(`Le site accepte de ${c.h[0]} à ${c.h[1]} heures. `), t(R.cap ? `Place : ${R.mod} modules, ${Math.ceil(R.mod * 1.2 - 1e-9)} avec la réserve, pour ${R.cap}.` : "")], { spacing: { before: 80 } }));
    if (PLUS && PLUS.loin[pid]) { out.push(h3("Pour viser N4")); out.push(para(E.loin, { run: { italics: true, color: C.gris } })); PLUS.loin[pid].forEach((x) => out.push(puce(x))); }
  });
  return document("Étape 2 · corrigé du professeur", "Parcours d'entraînement, étape 2 : corrigé (réservé au professeur)", "Étape 2 — corrigé du professeur", out);
}

const propre = (s) => s.normalize("NFC").replace(/[’']/g, " ").replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/ +/g, " ").trim() + ".docx";
(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const docs = [["Etape 2 - fiche commune", fiche()]].concat(Object.keys(DATA.etudes).map((pid) => [`Etape 2 - ${pid} - ${partieDe(pid).titre}`, dossier(pid)])).concat(CTL ? [["Etape 2 - corrige du professeur", corrige()]] : []);
  for (const [nom, doc] of docs) {
    const f = path.join(OUTDIR, propre(nom)), b = await Packer.toBuffer(doc);
    fs.writeFileSync(f, b); console.log("✓", path.basename(f), Math.round(b.length / 1024) + " ko");
  }
})().catch((e) => { console.error(e); process.exit(1); });
