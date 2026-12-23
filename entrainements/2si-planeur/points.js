/* Projet planeur, Seconde SI : les POINTS et la note du projet.
   200 points = 20 / 20 (la note du jeu, c'est les points divisés par 10). Les défis sont rangés en quatre paliers :
     ★ Décollage, les bases du projet (102 points : un peu plus de 10 / 20) ;
     ★★ Croisière, du bon travail (46 points : on arrive vers 15 / 20) ;
     ★★★ Haute altitude, c'est difficile (30 points : vers 18 / 20) ;
     ★★★★ Record, presque impossible (22 points : 20 / 20).
   Pour le bulletin, chaque défi compte dans un des trois BLOCS DE COMPÉTENCES du programme de seconde (CIT et SI) :
   projet et créativité (69 points), démarche scientifique (84), présenter et argumenter (47) ; chaque bloc donne une note
   sur 20 (ses points gagnés sur ses points possibles). Chaque bloc a ses défis faciles et difficiles : le 20 y reste presque
   impossible. Les critères A à F de l'ancien barème restent dans les données (c), sans servir aux notes.
   Un défi est vérifié par le site (cases, fiche, carnet d'essais, atelier 3D, séries notées), ou validé par le professeur
   (supervision → « En direct » ; gardé dans projets_eleves.retours.planeur.v). Les défis faits sur des mesures que l'élève
   écrit lui-même attendent que le professeur les ait vues : les lancers du concours (concours, 4, 6 et 8 m) et le carnet
   d'essais (lancers réguliers, progrès, prévision juste). Les évaluations de l'atelier 3D se refont : la note de chaque rendu
   est gardée (essai.H), et chaque nouveau rendu est plus exigeant pour les défis ★★ et ★★★ (voir rendus, monte, vingt). Le calcul (calculer) ne dépend pas de la page : il sert à l'élève, au professeur et aux essais (Node). */
(function (g) {
  "use strict";
  const PALIERS = [
    { e: 1, nom: "Décollage", dit: "les bases du projet" },
    { e: 2, nom: "Croisière", dit: "du bon travail" },
    { e: 3, nom: "Haute altitude", dit: "c'est difficile" },
    { e: 4, nom: "Record", dit: "presque impossible" },
  ];
  const CRITERES = { A: ["Connaissances", 50], B: ["Modèle 3D", 48], C: ["Essais et amélioration", 45], D: ["Performance", 18], E: ["Créativité et esthétique", 20], F: ["Travail d'équipe", 19] };          // l'ancien barème, gardé dans les données
  // les trois blocs de compétences du programme de seconde CIT et SI (BO spécial n° 1 du 22 janvier 2019) : une note sur 20 chacun
  const BLOCS = {
    cit: { nom: "Projet et créativité", long: "Mettre en œuvre une démarche de projet et de créativité", ens: "CIT" },
    si: { nom: "Démarche scientifique", long: "Raisonner, pratiquer une démarche scientifique, expérimenter", ens: "SI" },
    arg: { nom: "Présenter et argumenter", long: "Présenter et argumenter (dont lire un plan et représenter en 3D)", ens: "CIT et SI" },
  };
  const SERIES = { vol: ["2si-pl-vol", "Planeur 1"], onshape: ["2si-pl-onshape", "Planeur 2"], essais: ["2si-pl-essais", "Planeur 3"] };
  // ce que le professeur valide (une case chacun, dans sa supervision)
  const VALIDES = {          // dans l'ordre où ça arrive pendant le projet
    seances: "Travail à chaque séance, matériel respecté",
    stl: "Les STL de la version 1 reçus, prêts à imprimer",
    carnet: "Carnet d'essais vérifié : les mesures notées sont vraies",
    concours: "Les trois lancers du concours sont vus (les distances notées sont justes)",
    delais: "Délais tenus : fichiers et carnet rendus à temps",
    oral: "Oral clair, en deux minutes, avec les chiffres des essais",
    convainc: "Oral qui convainc : pourquoi la version 2 vole mieux ou moins bien, graphique ou schéma à l'appui",
    part: "Chacun de l'équipe a une part visible du travail",
    style: "Un vrai style : finition soignée, signe de l'équipe",
    autonome: "Équipe autonome, qui aide aussi les autres",
  };
  // les défis qui attendent que le professeur ait vu : ce qu'il doit faire, dit à l'élève
  const ATTEND = { concours: "le professeur doit valider les lancers du concours", carnet: "le professeur doit vérifier ton carnet d'essais" };
  const BLEU0 = "#1d4f9c", ORANGE0 = "#f08c00";   // les couleurs de départ d'une idée
  const fr = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 1 : d });
  const plein = (x) => String(x == null ? "" : x).trim() !== "";
  const nombre = (x) => { const v = parseFloat(String(x == null ? "" : x).trim().replace(/\s/g, "").replace(",", ".")); return isFinite(v) ? v : null; };
  const lancers = (d, i) => { const e = ((d.essais || {})[i]) || {}; return [e.d1, e.d2, e.d3].map(nombre).filter((x) => x != null && x >= 0); };
  const moy = (d, i) => { const L = lancers(d, i); return L.length === 3 ? (L[0] + L[1] + L[2]) / 3 : null; };
  const choisie = (a) => (a && Array.isArray(a.idees) && a.choisi != null ? a.idees[a.choisi] || null : null);
  const noteDe = (n) => (n == null ? "" : `ta note : ${fr(n)} / 20`);
  // combien de choses changent nettement d'une idée à l'autre (deux idées sont « vraiment différentes » à partir de deux)
  const DEPART = { b: 200, c0: 45, k: 1, fl: 0, rond: 0, sb: 80, nez: "biseau", der: "droite" };          // le planeur de départ (atelier.js, BASE)
  function ecarts(p, q) {
    const n = (k) => +p[k] || 0, m = (k) => +q[k] || 0;
    return [Math.abs(n("b") - m("b")) >= 15, Math.abs(n("c0") - m("c0")) >= 5, Math.abs(n("k") - m("k")) >= 0.15, Math.abs(n("fl") - m("fl")) >= 8, !!p.rond !== !!q.rond,
      Math.abs(n("sb") - m("sb")) >= 10, (p.nez || "biseau") !== (q.nez || "biseau"), (p.der || "droite") !== (q.der || "droite")].filter(Boolean).length;
  }
  const differentes = (p, q) => ecarts(p, q) >= 2;
  // les trois pièces du planeur « tout en noir » : toutes leurs esquisses entièrement définies (Planeur3D.definition, comme le défi 5 de l'atelier)
  function toutNoir(ch, P3) {
    if (!P3 || !P3.definition || !ch) return false;
    try { const D = P3.definition(ch); return ["fus", "aile", "stab"].every((k) => D[k] && D[k].n > 0 && D[k].ok === D[k].n); } catch (e) { return false; }
  }

  /* ---------- les défis, palier par palier, dans l'ordre où on les rencontre pendant le projet :
     [id, critère, étoiles, points, titre, comment faire, où aller, vérification]. vérification(x) → true / false, ou { fait, pts (points
     en partie), info } ; prof : validé par le professeur ; attend : fait par l'élève, compte quand le professeur a vu (concours, carnet) ---------- */
  const DEFIS = [];
  const ajoute = (id, c, e, pts, titre, comment, aller, test, o) => DEFIS.push(Object.assign({ id, c, e, pts, titre, comment, aller, test }, o || {}));
  const serie = (k, s) => (x) => {
    if (!x.S) return { fait: false, info: "connecte-toi au site : tes séries comptent quand tu es connecté" };
    const n = x.S[k];
    return n == null ? { fait: false, info: "pas encore faite" } : { fait: n >= s, info: `ta meilleure note : ${fr(n)} / 20` };
  };
  const SERIE = (k, e, pts, s, comment) => ajoute(`${k}-${s}`, "A", e, pts, `Série « ${SERIES[k][1]} » : ${s} / 20 ou plus`, comment, "module:" + SERIES[k][0], serie(k, s));          // « Y aller » ouvre la série elle-même
  /* Les évaluations de l'atelier 3D : l'élève peut les refaire, et ce qu'il a gagné reste gagné (la note de chaque rendu est gardée,
     essai.H). Mais plus on s'approche de 20, plus c'est exigeant : ★ 10 / 20 à n'importe quel rendu ; ★★ 16 / 20 au premier rendu,
     un point de plus à chaque nouveau rendu (17 au deuxième, 18 au troisième… 20 au cinquième) ; ★★★ 20 / 20 au premier ou au
     deuxième rendu de chacune des deux évaluations. */
  function rendus(x, m) {          // la note de chaque rendu de l'évaluation m, dans l'ordre (null : rendu d'avant, note inconnue)
    const T = Math.max(+((x.es.T || {})[m]) || 0, x.R[m] ? 1 : 0), H0 = (x.es.H || {})[m], H = Array.isArray(H0) ? H0.slice(0, T).map((n) => (typeof n === "number" && isFinite(n) ? n : null)) : [];
    while (H.length < T) H.push(null);
    if (x.R[m] && T && H[T - 1] == null) H[T - 1] = x.N[m - 1];          // la pièce rendue en ce moment : sa note se calcule
    return H;
  }
  const exige = (k) => Math.min(20, 16 + k);          // ★★ : la note demandée au rendu numéro k + 1
  const enCours = (x, m) => (!x.R[m] && x.N[m - 1] != null ? `, en cours : ${x.N[m - 1]} / 20` : "");
  const rendue10 = (x, m) => { const H = rendus(x, m), n = H.filter((v) => v != null); return { fait: H.some((v) => v != null && v >= 10),
    info: H.length ? `${H.length > 1 ? `rendue ${H.length} fois, ` : "rendue, "}${n.length ? `note : ${n[n.length - 1]} / 20` : "note inconnue"}${enCours(x, m)}` : x.N[m - 1] != null ? `pas encore rendue (en cours : ${x.N[m - 1]} / 20)` : "" }; };
  const monte = (x, m) => { const H = rendus(x, m), fait = H.some((v, k) => v != null && v >= exige(k)), n = H.filter((v) => v != null);
    return { fait, info: fait ? "" : !H.length ? `au premier rendu : 16 / 20${enCours(x, m)}` : `rendue ${H.length} fois${n.length ? ` (dernière note : ${n[n.length - 1]} / 20)` : ""} : au prochain rendu, il te faut ${exige(H.length)} / 20` }; };
  const vingt = (x, m) => { const H = rendus(x, m); return { ok: H.slice(0, 2).some((v) => v === 20), passe: H.length >= 2 && !H.slice(0, 2).some((v) => v === 20) }; };
  const moyD = (i, s) => (x) => { const m = moy(x.d, i); return { fait: m != null && m >= s, info: m == null ? "" : `ta moyenne : ${fr(m, 2)} m` }; };
  // ★ Décollage : les bases
  SERIE("vol", 1, 8, 10, "Elle s'ouvre dans ton projet. Tu peux la refaire : c'est ta meilleure note qui compte.");
  ajoute("equipe", "F", 1, 5, "Ton équipe est formée : son nom et ses membres", "Étape 2 : écris-les dans la page.", "etapes#2e", (x) => plein((x.d.f || {}).eqNom) && plein((x.d.f || {}).eqMb));
  ajoute("atelier", "B", 1, 10, "Les cinq défis de l'atelier 3D (2 points par défi)", "Atelier 3D, pièce d'essai : la plaque, le biseau, le trou, le congé, tout en noir.", "cao#tu-0",
    (x) => { const n = ["d1", "d2", "d3", "d4", "d5"].filter((k) => x.es[k]).length; return { fait: n === 5, pts: 2 * n, info: `${n} défi${n > 1 ? "s" : ""} sur 5` }; });
  ajoute("tuto", "B", 1, 5, "Le didacticiel noté à 20 / 20", "Atelier 3D, pièce d'essai, bouton « Didacticiel noté » : suis le bouton qui clignote.", "cao#tu-1", (x) => ({ fait: x.N[0] === 20 || +((x.es.B || {})[1]) === 20, info: noteDe(x.N[0]) }));
  ajoute("eval1", "B", 1, 5, "Évaluation 1, la platine : rendue, avec 10 / 20 ou plus", "Atelier 3D, bouton « Évaluation 1 » : rien ne clignote, lis le plan. Tu peux la refaire.", "cao#tu-2", (x) => rendue10(x, 2));
  ajoute("eval2", "B", 1, 5, "Évaluation 2, le support : rendue, avec 10 / 20 ou plus", "Atelier 3D, bouton « Évaluation 2 ». Tu peux la refaire.", "cao#tu-3", (x) => rendue10(x, 3));
  SERIE("onshape", 1, 8, 10, "Elle s'ouvre dans ton projet. Tu peux la refaire : c'est ta meilleure note qui compte.");
  ajoute("idees", "E", 1, 7, "Trois idées dessinées, une choisie, et pourquoi", "Onglet « Créer ».", "creer", (x) => !!x.ch && String((x.a && x.a.pourquoi) || "").trim().length >= 10);
  ajoute("nom", "E", 1, 4, "Un nom et des couleurs à toi pour ton planeur", "Onglet « Créer » : son nom, la couleur du fuselage ou de l'aile.", "creer", (x) => !!x.ch && plein(x.ch.nom) && ((x.ch.cf || BLEU0) !== BLEU0 || (x.ch.ca || ORANGE0) !== ORANGE0));
  ajoute("sim1", "C", 1, 3, "Version 1 : la distance prévue par le simulateur, notée", "Onglet « Simulateur » : entre tes valeurs, puis « Noter dans le carnet ».", "sim", (x) => nombre(x.e(0).prev) != null);
  ajoute("fiche", "B", 1, 7, "Ta version 1 conforme : la fiche toute verte", "Étape 5 : relève les dimensions et les volumes de tes pièces dans l'atelier 3D.", "etapes#4c", (x) => {
    const f = x.d.f || {}, c = x.d.c || {}, n = (k) => nombre(f[k]), V = ["vf", "va", "vs"].map(n), env = n("env"), ep = n("ep"), lon = n("lon");
    const m = V.every((v) => v != null) ? V.reduce((s, v) => s + v, 0) * 1.24 + (n("lest") || 0) : null, cn = ep == null ? NaN : ep / 0.2;
    return env != null && env <= 210 && ep > 0 && Math.abs(cn - Math.round(cn)) < 1e-6 && lon != null && lon <= 210 && m != null && m <= 30 && !!c.plat; });
  SERIE("essais", 1, 8, 10, "Elle s'ouvre dans ton projet. Tu peux la refaire : c'est ta meilleure note qui compte.");
  ajoute("protocole", "C", 1, 4, "Ton protocole d'essai, écrit avant le premier lancer", "Onglet « Mes essais » : les quatre lignes du protocole.", "essais", (x) => ["p1", "p2", "p3", "p4"].every((k) => plein(x.d[k])));
  ajoute("v1", "C", 1, 6, "Version 1 : pesée, et trois lancers notés", "Onglet « Mes essais » : la masse et les trois distances.", "essais#t-essais", (x) => nombre(x.e(0).m) != null && lancers(x.d, 0).length === 3);
  ajoute("modif", "C", 1, 4, "Une seule modification : laquelle, pourquoi, et ce que tu attends", "Onglet « Mes essais », « Entre la version 1 et la version 2 ».", "essais#modif", (x) => ["modif", "pourquoi", "attendu"].every((k) => plein(x.d[k])));
  ajoute("concours", "D", 1, 8, "Ton planeur a volé au concours : trois lancers notés", "Ligne « Concours » de « Mes essais ». Le professeur valide après le concours.", "essais#t-essais", (x) => lancers(x.d, 2).length === 3, { attend: "concours" });
  ajoute("seances", "F", 1, 5, "Le professeur valide : tu travailles à chaque séance, matériel respecté", "Le professeur le valide en classe.", "", null, { prof: "seances" });
  // ★★ Croisière : du bon travail
  SERIE("vol", 2, 5, 15, "Refais la série : les questions et les valeurs changent.");
  ajoute("eval1-16", "B", 2, 3, "Évaluation 1 : 16 / 20 au premier rendu, un point de plus à chaque nouveau rendu", "Relis le plan : chaque cote compte. 17 / 20 au deuxième rendu, 18 au troisième…", "cao#tu-2", (x) => monte(x, 2));
  ajoute("eval2-16", "B", 2, 3, "Évaluation 2 : 16 / 20 au premier rendu, un point de plus à chaque nouveau rendu", "Relis le plan : chaque cote compte. 17 / 20 au deuxième rendu, 18 au troisième…", "cao#tu-3", (x) => monte(x, 3));
  SERIE("onshape", 2, 5, 15, "Refais la série : les questions et les valeurs changent.");
  ajoute("diff", "E", 2, 4, "Trois idées vraiment différentes", "Au moins deux choses changent nettement d'une idée à l'autre : envergure, forme de l'aile, flèche, nez, queue…", "creer", (x) => {
    const I = (x.a && Array.isArray(x.a.idees) ? x.a.idees : []).filter(Boolean);
    return I.length >= 3 && differentes(I[0], I[1]) && differentes(I[0], I[2]) && differentes(I[1], I[2]); });
  ajoute("stl", "B", 2, 4, "Le professeur a reçu les STL de ta version 1, prêts à imprimer", "Atelier 3D : suis la carte « Fabriquer ton planeur » jusqu'à « Rendre ma version 1 ». Ton professeur reçoit tes trois pièces, sans fichier à envoyer.", "cao",
    (x) => ({ fait: false, info: (Array.isArray(x.a.rendus) ? x.a.rendus : []).some((r) => r && r.v === 1 && r.s && typeof r.s === "object") ? "ta version 1 est rendue" : "" }), { prof: "stl" });          // la case du professeur : la version 1 rendue dans l'atelier 3D se voit ici
  SERIE("essais", 2, 5, 15, "Refais la série : les questions et les valeurs changent.");
  ajoute("v2", "C", 2, 6, "Version 2 : la prévision du simulateur, et trois lancers", "Teste ta modification dans le simulateur, puis lance trois fois.", "essais#t-essais", (x) => nombre(x.e(1).prev) != null && lancers(x.d, 1).length === 3);
  ajoute("c4", "D", 2, 4, "Concours : 4 m de moyenne ou plus", "La moyenne de tes trois lancers du concours.", "essais#t-essais", moyD(2, 4), { attend: "concours" });
  ajoute("oral", "C", 2, 3, "Tes deux minutes devant la classe : les trois phrases prêtes", "Étape 8 : « Notre version 1… », « Nous avons changé… », « Résultat… ».", "etapes#7o", (x) => ["o1", "o2", "o3"].every((k) => plein((x.d.f || {})[k])));
  ajoute("delais", "F", 2, 4, "Le professeur valide : délais tenus (fichiers et carnet rendus à temps)", "Le professeur le valide.", "", null, { prof: "delais" });
  // ★★★ Haute altitude : c'est difficile
  SERIE("vol", 3, 3, 18, "Presque sans faute.");
  ajoute("evals-20", "B", 3, 3, "Les deux évaluations à 20 / 20, au premier ou au deuxième rendu", "Toutes les cotes justes, sur les deux pièces. Après deux rendus d'une évaluation sans 20 / 20, ce défi est passé.", "cao#tu-2",
    (x) => { const a = vingt(x, 2), b = vingt(x, 3); return { fait: a.ok && b.ok, perdu: a.passe || b.passe }; });
  SERIE("onshape", 3, 3, 18, "Presque sans faute.");
  ajoute("forme", "E", 3, 2, "Un planeur vraiment à toi : trois choses changées nettement par rapport au planeur de départ, et son fuselage redessiné", "Envergure, forme de l'aile, flèche, nez, queue… sans sortir du cahier des charges, et il doit encore bien voler.", "creer",
    (x) => { if (!x.ch) return false; const n = ecarts(x.ch, DEPART), f = !!x.ch.cao && Array.isArray(x.ch.cao.fus) && x.ch.cao.fus.length > 0; return { fait: n >= 3 && f, info: `${n} chose${n > 1 ? "s" : ""} changée${n > 1 ? "s" : ""}${f ? "" : ", fuselage pas encore redessiné"}` }; });
  SERIE("essais", 3, 3, 18, "Presque sans faute.");
  ajoute("regulier", "C", 3, 4, "Des lancers réguliers : trois lancers d'une même version à 50 cm près, et 3 m de moyenne ou plus", "Même lanceur, même geste, même hauteur.", "essais#t-essais", (x) => {
    for (let i = 0; i < 3; i++) { const L = lancers(x.d, i); if (L.length === 3 && Math.max(...L) - Math.min(...L) <= 0.5 + 1e-9 && moy(x.d, i) >= 3) return true; } return false; }, { attend: "carnet" });
  ajoute("progres", "C", 3, 4, "Un vrai progrès : ta version 2 va au moins 15 % plus loin que ta version 1", "Change une seule chose, celle que le vol de ta version 1 t'a montrée.", "essais#t-essais", (x) => {
    const a = moy(x.d, 0), b = moy(x.d, 1); if (a == null || b == null || !(a > 0)) return false;
    return { fait: b >= 1.15 * a - 1e-9, info: `${b >= a ? "+" : "−"}${fr(Math.abs(b - a) / a * 100, 0)} %` }; }, { attend: "carnet" });
  ajoute("c6", "D", 3, 3, "Concours : 6 m de moyenne ou plus", "", "essais#t-essais", moyD(2, 6), { attend: "concours" });
  ajoute("part", "F", 3, 2, "Le professeur valide : chacun de ton équipe a une part visible du travail", "Le professeur le valide.", "", null, { prof: "part" });
  ajoute("oral-clair", "C", 3, 3, "Ton oral devant la classe : clair, en deux minutes, avec les chiffres de tes essais", "Le professeur le valide après ton passage.", "", null, { prof: "oral" });
  // ★★★★ Record : presque impossible
  ajoute("series-20", "A", 4, 2, "Les trois séries à 20 / 20", "Sans aucune faute.", "series", (x) => !!x.S && Object.keys(SERIES).every((k) => x.S[k] === 20));
  ajoute("noir", "B", 4, 3, "Ton planeur tout en noir : toutes les esquisses de ses trois pièces entièrement cotées", "Comme le défi 5 de la pièce d'essai, mais sur ton planeur : fuselage, aile et stabilisateur.", "cao", (x) => !!x.ch && toutNoir(x.ch, x.P3));
  ajoute("prevision", "C", 4, 5, "Une prévision juste : ta version 2 à moins de 10 % de la distance prévue par le simulateur", "Mets dans le simulateur les vraies valeurs de ton planeur (masse, point d'équilibre).", "sim", (x) => {
    const m = moy(x.d, 1), p = nombre(x.e(1).prev); if (m == null || p == null || !(m > 0)) return false;
    return { fait: Math.abs(p - m) / m <= 0.1 + 1e-9, info: `écart ${fr(Math.abs(p - m) / m * 100, 0)} %` }; }, { attend: "carnet" });
  ajoute("c8", "D", 4, 3, "Concours : 8 m de moyenne ou plus", "", "essais#t-essais", moyD(2, 8), { attend: "concours" });
  ajoute("style", "E", 4, 3, "Le professeur valide : un vrai style, finition soignée et signe de ton équipe", "Une référence transformée en forme à toi, sans nuire au vol.", "", null, { prof: "style" });
  ajoute("autonome", "F", 4, 3, "Le professeur valide : une équipe autonome, qui aide aussi les autres", "Le professeur le valide.", "", null, { prof: "autonome" });
  ajoute("oral-convainc", "C", 4, 3, "Ton oral convainc : tu expliques pourquoi ta version 2 vole mieux (ou moins bien), graphique ou schéma à l'appui", "Le professeur le valide après ton passage.", "", null, { prof: "convainc" });
  // le bloc de compétences de chaque défi (le programme : « Utiliser des outils de communication (croquis, schémas, représentations
  // numériques) » est dans « Présenter et argumenter » : apprendre l'atelier 3D, lire un plan et le modéliser y comptent)
  const BLOC_DE = {
    cit: ["equipe", "seances", "delais", "part", "autonome", "idees", "nom", "diff", "forme", "style", "fiche", "stl", "noir", "onshape-10", "onshape-15", "onshape-18"],
    si: ["vol-10", "vol-15", "vol-18", "essais-10", "essais-15", "essais-18", "series-20", "sim1", "protocole", "v1", "v2", "regulier", "progres", "prevision", "concours", "c4", "c6", "c8"],
    arg: ["atelier", "tuto", "eval1", "eval2", "eval1-16", "eval2-16", "evals-20", "modif", "oral", "oral-clair", "oral-convainc"],
  };
  DEFIS.forEach((df) => { df.b = Object.keys(BLOC_DE).find((k) => BLOC_DE[k].indexOf(df.id) >= 0) || ""; });

  /* ---------- le calcul : o = { d (avancement), a (atelier), P3 (Planeur3D, pour les notes de l'atelier), series ({ vol, onshape, essais } : meilleures
     notes sur 20, ou null si l'élève n'est pas connecté), valides ({ concours, stl, … } : ce que le professeur a validé) } ---------- */
  function calculer(o) {
    o = o || {};
    const d = o.d && typeof o.d === "object" ? o.d : {}, a = o.a && typeof o.a === "object" ? o.a : {}, P3 = o.P3 || null, V = o.valides && typeof o.valides === "object" ? o.valides : {};
    const es = a.essai && typeof a.essai === "object" ? a.essai : {};
    let N = [null, null, null]; try { if (P3 && P3.notesEssai && a.essai) N = P3.notesEssai(es) || N; } catch (e) { N = [null, null, null]; }
    const x = { d, a, es, R: es.R || {}, N, S: o.series || null, V, P3, ch: choisie(a), e: (i) => ((d.essais || {})[i]) || {} };
    // ce que le professeur a vu : quand il valide le concours ou le carnet, il garde les lancers qu'il avait sous les yeux
    // ({ L } pour le concours, { e } pour le carnet) ; les défis qui l'attendaient se calculent sur ces valeurs-là
    const vu = (k) => {
      const sv = V[k]; if (!sv || typeof sv !== "object") return x;
      const E = Object.assign({}, d.essais || {});
      if (k === "concours" && Array.isArray(sv.L)) E[2] = { d1: sv.L[0], d2: sv.L[1], d3: sv.L[2] };
      if (k === "carnet" && sv.e && typeof sv.e === "object") [0, 1, 2].forEach((i) => { E[i] = sv.e[i] && typeof sv.e[i] === "object" ? sv.e[i] : {}; });
      const dv = Object.assign({}, d, { essais: E }); return Object.assign({}, x, { d: dv, e: (i) => E[i] || {} });
    };
    const defis = DEFIS.map((df) => {
      let r = {};
      if (df.test) { try { r = df.test(df.attend && V[df.attend] ? vu(df.attend) : x); } catch (e) { r = false; } if (typeof r === "boolean" || r == null) r = { fait: !!r }; }
      let pts = r.pts != null ? Math.max(0, Math.min(df.pts, r.pts)) : r.fait ? df.pts : 0, etat = r.fait ? "gagne" : r.perdu ? "perdu" : pts > 0 ? "partiel" : "afaire";
      if (df.prof) { const ok = !!V[df.prof]; pts = ok ? df.pts : 0; etat = ok ? "gagne" : "prof"; }
      else if (df.attend && V[df.attend]) { if (!r.fait && df.attend === "concours") { pts = 0; etat = "perdu"; } }          // le concours a eu lieu : ce qui n'est pas atteint est passé
      else if (df.attend && (r.fait || pts > 0)) { pts = 0; etat = "attente"; }
      return { id: df.id, c: df.c, b: df.b, e: df.e, max: df.pts, pts, etat, titre: df.titre, comment: df.comment, aller: df.aller, info: r.info || "", prof: df.prof || df.attend || "", attend: df.attend || "" };
    });
    const pts = defis.reduce((s, y) => s + y.pts, 0), parC = {}, parE = {}, parB = {};
    for (const k of Object.keys(CRITERES)) parC[k] = { pts: 0, max: 0 };
    for (const p of PALIERS) parE[p.e] = { pts: 0, max: 0 };
    for (const k of Object.keys(BLOCS)) parB[k] = { pts: 0, max: 0, note: 0 };
    for (const y of defis) { parC[y.c].pts += y.pts; parC[y.c].max += y.max; parE[y.e].pts += y.pts; parE[y.e].max += y.max; parB[y.b].pts += y.pts; parB[y.b].max += y.max; }
    for (const k of Object.keys(BLOCS)) parB[k].note = parB[k].max ? Math.round((parB[k].pts / parB[k].max) * 200) / 10 : 0;          // la note du bloc, sur 20, au dixième
    // le prochain défi à tenter : le plus facile d'abord, dans l'ordre du projet ; pas ce que le professeur valide, ni le concours (il a sa date),
    // ni les séries si l'élève n'est pas connecté (elles ne comptent pas)
    const prochain = defis.find((y) => (y.etat === "afaire" || y.etat === "partiel") && !(y.prof && !y.attend) && y.attend !== "concours" && !(y.c === "A" && !x.S)) || null;
    return { pts, max: 200, note: Math.round(pts) / 10, defis, parC, parE, parB, prochain };
  }
  // les meilleures notes des trois séries du projet, sur 20, à partir de l'historique des entraînements de l'élève
  function seriesDe(historique) {
    const S = {};
    for (const k of Object.keys(SERIES)) {
      const L = (historique || []).filter((t) => t && t.module === SERIES[k][0] && +t.score_max > 0).map((t) => (20 * +t.score) / +t.score_max);
      S[k] = L.length ? Math.round(Math.max(...L) * 100) / 100 : null;
    }
    return S;
  }
  /* ---------- ce que le professeur valide (sa supervision « En direct », la page des notes) : retours.planeur.v ----------
     Pour le concours et le carnet, il garde les lancers qu'il a sous les yeux (vu) : les points se calculent sur ces valeurs-là. */
  function vu(d, k) {
    const E = (d && typeof d === "object" && d.essais && typeof d.essais === "object") ? d.essais : {}, c = (i) => (E[i] && typeof E[i] === "object" ? E[i] : {});
    const L = (i) => [c(i).d1, c(i).d2, c(i).d3].map((x) => (x == null ? "" : x)), z = (x) => (x == null ? "" : x);
    if (k === "concours") return { L: L(2) };
    const e = {}; [0, 1, 2].forEach((i) => { const l = L(i); e[i] = { m: z(c(i).m), d1: l[0], d2: l[1], d3: l[2], prev: z(c(i).prev) }; }); return { e };
  }
  // les retours de l'élève, avec une case cochée (on) ou décochée : un nouvel objet, le reste des retours est gardé
  function valider(retours, k, on, d) {
    const cur = retours && typeof retours === "object" ? retours : {}, pl = Object.assign({}, cur.planeur && typeof cur.planeur === "object" ? cur.planeur : {}), v = Object.assign({}, pl.v && typeof pl.v === "object" ? pl.v : {});
    if (on) v[k] = ATTEND[k] ? Object.assign({ t: new Date().toISOString() }, vu(d, k)) : new Date().toISOString(); else delete v[k];
    return Object.assign({}, cur, { planeur: Object.assign(pl, { v }) });
  }
  const valides = (retours) => { const pl = retours && typeof retours === "object" ? retours.planeur : null; return (pl && pl.v && typeof pl.v === "object") ? pl.v : {}; };
  // validé, puis l'élève a changé ses lancers : ses points restent ceux de ce que le professeur a vu
  function change(v, k, d) { const sv = v && v[k]; if (!ATTEND[k] || !sv || typeof sv !== "object") return false; const S = vu(d, k); return JSON.stringify(k === "concours" ? sv.L : sv.e) !== JSON.stringify(k === "concours" ? S.L : S.e); }
  const zone = (note) => (note >= 18 ? "Record : presque impossible" : note >= 15 ? "Haute altitude : c'est difficile" : note >= 10 ? "Croisière : du bon travail" : "Décollage : les bases");

  const API = { PALIERS, CRITERES, BLOCS, SERIES, VALIDES, ATTEND, DEFIS, calculer, seriesDe, zone, fr, ecarts, vu, valider, valides, change };
  if (typeof module === "object" && module.exports) { module.exports = API; return; }
  g.PlaneurPoints = API;

  /* ==================== sur la page du projet (2si-planeur.html) : le jeu ====================
     En haut de chaque onglet (#guide, sous les onglets) : ton NIVEAU (ta note, l'avion qui monte) et UN DÉFI BONUS à la fois. En bas de
     l'écran, toujours visible, la barre de TA MISSION (la prochaine ligne des étapes : ce qu'elle rapporte, « J'y vais » qui ouvre le bon
     endroit, le met en lumière et fait clignoter ce qu'il faut toucher). Une mission finie, un défi gagné, un niveau passé : c'est fêté,
     et la barre propose la mission suivante. L'onglet « Mes points » est le journal : tous les défis, palier par palier. La page fournit
     les missions (window.PLANEUR_MISSIONS : courante, fait, cocher, aller) et la lumière (window.PLANEUR_LUMIERE). */
  const jeu = document.getElementById("guide"), page = document.getElementById("pts-page");
  if (!jeu || !page) return;
  const K1 = "sip_2si_planeur", K2 = "sip_2si_planeur_atelier", KG = "sip_2si_planeur_gagnes", KP = "sip_2si_planeur_points", KJ = "sip_2si_planeur_jeu";
  const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const etoiles = (e) => "★".repeat(e) + `<span class="pts-vide">${"★".repeat(4 - e)}</span>`;
  const M = () => g.PLANEUR_MISSIONS || null;
  // les niveaux : ta note, comme une altitude
  const NIVEAUX = [{ n: 1, nom: "Décollage", de: 0 }, { n: 2, nom: "Croisière", de: 10 }, { n: 3, nom: "Haute altitude", de: 15 }, { n: 4, nom: "Record", de: 18 }];
  const niveauDe = (note) => NIVEAUX.filter((x) => note >= x.de).pop();
  // ce que rapporte chaque mission (une ligne des étapes) : les défis qu'elle fait gagner
  const MISSION_DEFIS = { "1c": ["vol-10"], "2e": ["equipe"], a2: ["atelier"], a3: ["atelier"], a8: ["atelier"], a9: ["atelier"], a13: ["atelier"], a10: ["tuto"], a11: ["eval1"], a12: ["eval2"],
    "3f": ["onshape-10"], "5i": ["idees"], "5j": ["nom"], "5s": ["sim1"], "4d": ["fiche"], "4e": ["stl"], "5a": ["essais-10"], "5p": ["protocole"], "5e": ["v1"], "5g": ["modif"], "6d": ["v2"], "7b": ["concours"], "7o": ["oral"] };
  const QUAND = { stl: "quand le professeur aura validé ta version 1", concours: "quand le professeur aura vu tes lancers" };
  // les défis bonus, un à la fois, du plus facile au plus difficile ; chacun s'ouvre quand la mission qui le prépare est faite
  const BONUS = [["vol-15", "1c"], ["eval1-16", "a11"], ["eval2-16", "a12"], ["onshape-15", "3f"], ["diff", "5i"], ["essais-15", "5a"], ["vol-18", "1c"], ["evals-20", "a12"],
    ["onshape-18", "3f"], ["forme", "a7"], ["essais-18", "5a"], ["regulier", "5e"], ["progres", "6d"], ["series-20", "5a"], ["noir", "a7"], ["prevision", "6d"]];
  // pour « Y aller » depuis un défi : la mission dont la page sait quoi faire clignoter
  const VISE_DEFI = { "eval1-16": "a11", "eval2-16": "a12", "evals-20": "a11", diff: "5i", forme: "a7", noir: "a7", regulier: "5e", progres: "6d", prevision: "6s", c4: "7b", c6: "7b", c8: "7b" };
  Object.keys(MISSION_DEFIS).forEach((m) => MISSION_DEFIS[m].forEach((id) => { if (!(id in VISE_DEFI)) VISE_DEFI[id] = m; }));
  const SERIE_MISSION = { vol: "1c", onshape: "3f", essais: "5a" };          // la mission « Fais la série » se valide toute seule quand la série est faite
  let series = null, R = null, minut = 0, lu = 0, seriesLues = false;
  const ouverts = {}, deplies = new Set();          // les paliers et les défis ouverts ou fermés par l'élève restent comme il les a mis
  page.addEventListener("toggle", (ev) => { const d = ev.target, k = d.dataset && (d.dataset.defi || (d.dataset.note != null ? "note" : "")); if (d.dataset && d.dataset.palier) ouverts[d.dataset.palier] = d.open; else if (k) { if (d.open) deplies.add(k); else deplies.delete(k); } }, true);
  const session = () => { try { return window.SIP && SIP.session && SIP.session.get(); } catch (e) { return null; } };
  async function lireSeries(force) {          // les séries notées de l'élève connecté (son historique d'entraînements)
    const s = session(); if (!s || !window.SIP || !SIP.api || !SIP.api.etat) { series = null; seriesLues = true; return; }          // en aperçu : les séries faites en aperçu (base de ce navigateur)
    if (!force && Date.now() - lu < 60000) return; lu = Date.now();
    try { const r = await SIP.api.etat(); series = seriesDe((r && r.historique) || []); seriesLues = true; } catch (e) { /* hors ligne : on garde ce qu'on avait */ }
  }
  function calcul() { return calculer({ d: lire(K1) || {}, a: lire(K2) || {}, P3: window.Planeur3D || null, series, valides: valides(window.PLANEUR_RETOURS) }); }
  const jauge = (note, grand) => `<div class="pts-jauge${grand ? " grand" : ""}" role="img" aria-label="Ta note : ${fr(note)} sur 20"><div class="pts-zones"><i></i><i></i><i></i><i></i></div><b class="pts-rempli" style="width:${Math.min(100, note * 5)}%"></b><span class="pts-avion" style="left:${Math.min(100, note * 5)}%">✈</span></div>
    ${grand ? `<div class="pts-graduation"><span style="left:0">0</span><span style="left:50%">10</span><span style="left:75%">15</span><span style="left:90%">18</span><span style="left:100%">20</span></div>` : ""}`;
  const texte = (h) => { const d = document.createElement("div"); d.innerHTML = h; d.querySelectorAll(".discret").forEach((x) => x.remove()); const t = d.textContent.replace(/\s+/g, " ").trim(); return t.length > 120 ? t.slice(0, 117).replace(/\s\S*$/, "") + "…" : t; };
  // ce que la mission fait gagner : les points des défis pas encore gagnés (un défi de l'atelier : 2 points)
  function gain(id) {
    let pts = 0, quand = "";
    (MISSION_DEFIS[id] || []).forEach((k) => { const y = R.defis.find((d) => d.id === k); if (!y || y.etat === "gagne" || y.etat === "attente") return; pts += k === "atelier" ? 2 : y.max - (y.pts || 0); if (QUAND[k]) quand = QUAND[k]; });
    return { pts, quand };
  }
  const boutonMission = (m, cls, txt) => m.module ? `<button type="button" class="btn${cls || ""}" data-aller="module:${esc(m.module)}" data-vise="${esc(m.id)}">${txt || "Ouvrir la série →"}</button>` : m.va ? `<button type="button" class="btn${cls || ""}" data-aller="${esc(m.va)}" data-vise="${esc(m.id)}">${txt || "J'y vais →"}</button>` : "";
  function bonus() {          // le défi bonus du moment : le premier ouvert (sa mission est faite) et pas encore gagné ; les séries, seulement connecté
    const c = (lire(K1) || {}).c || {};
    for (const [id, m] of BONUS) { const y = R.defis.find((d) => d.id === id); if (!y || !(y.etat === "afaire" || y.etat === "partiel") || !c[m] || (y.c === "A" && !series)) continue; return y; }
    return null;
  }
  function rendreJeu() {          // en haut de chaque onglet : le niveau et le défi bonus (la mission est dans la barre du bas)
    const N = niveauDe(R.note), suiv = NIVEAUX[N.n] || null, reste = suiv ? Math.max(1, Math.round(suiv.de * 10 - R.pts)) : 0, b = bonus();
    jeu.className = "jeu no-print";
    let h = `<div class="jeu-niv${b ? "" : " seul"}"><button type="button" class="jeu-note" data-aller="eval" title="Tous mes défis et mes points"><span>Niveau ${N.n} · ${N.nom}</span><b>${fr(R.note)}<small> / 20</small></b></button>
      <div class="jeu-alt">${jauge(R.note)}<span>${suiv ? `Encore ${reste} point${reste > 1 ? "s" : ""} pour le niveau ${suiv.n}, ${suiv.nom}` : "Niveau 4, Record : tu es tout en haut"} · <button type="button" class="btn-lien" data-aller="eval">mes défis →</button></span></div></div>`;
    if (b) h += `<div class="jeu-bonus"><span class="jeu-bt">Défi bonus <span class="pts-et">${etoiles(b.e)}</span></span><b>${esc(b.titre)}</b><span class="jeu-bp">+${b.max - b.pts}</span>${b.info ? `<small>${esc(b.info)}</small>` : ""}
      ${b.aller ? `<button type="button" class="btn sec" data-aller="${esc(b.aller)}" data-vise="${esc(VISE_DEFI[b.id] || "")}">J'y vais →</button>` : ""}</div>`;
    jeu.innerHTML = h;
    rendreBarre();
  }
  /* La barre de mission, toujours visible en bas de l'écran, comme dans un jeu (29 novembre, « il faut que ce soit immersif et
     qu'ils suivent sans devoir chercher un peu partout ailleurs ») : LA mission du moment, ce qu'elle rapporte, et UN geste.
     « J'y vais → » : la page ouvre le bon onglet, met l'endroit en lumière (« ★ Ici ») et grise le reste (window.PLANEUR_LUMIERE).
     Sur place : « C'est fait ✓ » (ou elle se coche toute seule). Mission réussie : « Mission accomplie ✓ +N points », puis
     « Mission suivante → » emmène au bon endroit suivant. Une série s'ouvre par-dessus le projet. « ▾ » la réduit à une ligne
     (et dans l'atelier 3D en plein écran, elle reste sur une ligne). */
  let barre = null, accompli = null, petit = false;
  try { petit = localStorage.getItem("sip_planeur_mm_petit") === "1"; } catch (e) { /* rien */ }
  const L = () => g.PLANEUR_LUMIERE || null;
  function laBarre() {
    if (barre) return barre;
    barre = document.createElement("div"); barre.id = "mm"; barre.className = "mm no-print"; barre.setAttribute("role", "region"); barre.setAttribute("aria-label", "Ta mission");
    document.body.appendChild(barre); document.documentElement.classList.add("avec-mm");
    const taille = () => document.documentElement.style.setProperty("--mm-h", barre.offsetHeight + "px");
    if (g.ResizeObserver) new ResizeObserver(taille).observe(barre); else g.addEventListener("resize", taille);
    barre.addEventListener("click", (ev) => {
      const p = ev.target.closest("[data-mm-petit]");
      if (p) { petit = !petit; try { localStorage.setItem("sip_planeur_mm_petit", petit ? "1" : "0"); } catch (e) { /* rien */ } rendreBarre(); return; }
      const f = ev.target.closest("[data-gfait]"); if (f && M()) { accompli = null; M().cocher(f.dataset.gfait); return; }
      const l = ev.target.closest("[data-lire]"); if (l && g.PLANEUR_LECTURES) { accompli = null; g.PLANEUR_LECTURES.ouvrir(l.dataset.lire); return; }
      const t = ev.target.closest("[data-mm-tout]"); if (t && L()) { L().eteindre(); return; }
      const cv = ev.target.closest("[data-carte]"); if (cv && g.PLANEUR_IMMERSION) { g.PLANEUR_IMMERSION.carte(); return; }
      if (ev.target.closest("[data-aller]")) accompli = null;
    });
    return barre;
  }
  function rendreBarre() {
    if (!R) return;
    const b = laBarre(), m = M() ? M().courante() : null, lum = L(), ici = !!m && !!lum && lum.active() && lum.mission() === m.id;
    const ok = accompli && Date.now() - accompli.t < 20000 ? accompli : null;
    const bravo = ok ? `<span class="mm-bravo-t">Mission accomplie ✓${ok.plus > 0 ? ` <b>+${ok.plus} point${ok.plus > 1 ? "s" : ""}</b>` : ""}</span>` : "";
    const replier = `<button type="button" class="mm-petit" data-mm-petit aria-label="${petit ? "Agrandir la barre de mission" : "Réduire la barre de mission"}" title="${petit ? "Agrandir" : "Réduire"}">${petit ? "▴" : "▾"}</button>`
      + `<button type="button" class="mm-carte-b" data-carte aria-label="La carte du vol : toutes tes missions" title="La carte du vol"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18c3-1 4-6 7-6s3 3 5 3 3-5 6-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.5 3"/><circle cx="3" cy="18" r="2" fill="currentColor"/><path d="M21 4l-4.2 1.3 1.6 1.6z" fill="currentColor"/></svg></button>`;
    let ic = ""; try { ic = g.PLANEUR_IMMERSION ? g.PLANEUR_IMMERSION.icone() : ""; } catch (e) { ic = ""; }
    const avion = ic ? `<span class="mm-avion" aria-hidden="true">${ic}</span>` : "";          // le planeur de l'élève, posé sur la barre
    b.classList.toggle("mm-ok", !!ok); b.classList.toggle("mm-red", petit); b.classList.toggle("mm-ici-on", ici); b.classList.toggle("mm-a-avion", !!avion);
    if (!m) {
      b.innerHTML = `${avion}<div class="mm-in"><div class="mm-l">${bravo}<span class="mm-et">Toutes les missions sont faites</span><b class="mm-t">Bravo à ton équipe ! Pour monter encore : les défis bonus, en haut de la page.</b></div><div class="mm-b">${replier}</div></div>`;
      return;
    }
    const gn = gain(m.id), auto = m.auto || (!!m.module && !!session()), suivante = !!ok;          // une série se coche toute seule si l'élève est connecté (ou en aperçu)
    const aller = boutonMission(m, " mm-go", m.module ? (suivante ? "Mission suivante : la série →" : "Ouvrir la série →") : suivante ? "Mission suivante →" : "J'y vais →");
    const lecture = !!(g.PLANEUR_LECTURES && g.PLANEUR_LECTURES.a(m.id));          // une lecture : quelques questions pour vérifier qu'elle est comprise (lectures.js)
    const fait = lecture ? `<button type="button" class="btn${ici || !aller ? "" : " sec"} mm-fait" data-lire="${esc(m.id)}">J'ai lu : je vérifie →</button>`
      : `<button type="button" class="btn${ici || !aller ? "" : " sec"} mm-fait" data-gfait="${esc(m.id)}">C'est fait ✓</button>`;
    const indice = m.module ? "Elle se coche toute seule à la fin de la série." : "Elle se coche toute seule quand c'est fait.";
    let actions;
    if (ici) actions = (auto ? `<span class="mm-auto">${indice}</span>` : fait) + `<button type="button" class="btn-lien mm-tout" data-mm-tout>Tout voir</button>`;
    else actions = (aller || `<span class="etiquette">à faire en vrai, dans la salle</span>`) + (auto ? `<span class="mm-auto">${indice}</span>` : fait);
    const gainH = gn.pts ? `<span class="mm-gain">+${gn.pts} point${gn.pts > 1 ? "s" : ""}${gn.quand ? ` <small>${esc(gn.quand)}</small>` : ""}</span>` : "";
    if (petit || document.documentElement.classList.contains("cao-fige")) {          // une ligne : la mission et le geste principal
      const un = ici ? (auto ? `<span class="mm-auto">se coche toute seule</span>` : fait) : (aller || (auto ? "" : fait));
      b.innerHTML = `<div class="mm-in mm-ligne">${bravo}<span class="mm-t1"><span class="mm-n">Mission ${m.n}/${m.total}</span> ${esc(texte(String(m.t).replace(/\s+ci-dessous\b/g, "")))}</span><div class="mm-b">${un}${replier}</div></div>`;
      return;
    }
    b.innerHTML = `${avion}<div class="mm-in"><div class="mm-l">${bravo}<span class="mm-et">Mission ${m.n} sur ${m.total} · Étape ${m.etape} : ${esc(m.titre)}</span><p class="mm-t">${String(m.t).replace(/\s+ci-dessous\b/g, "")}</p></div>
      <div class="mm-b">${gainH}${actions}${replier}</div></div>`;
  }
  function rendre() {
    clearTimeout(minut);
    // les séries faites (élève connecté) : leurs missions se cochent toutes seules, avant de fêter (« Mission accomplie », avec ses points)
    if (series && M()) Object.keys(SERIE_MISSION).forEach((k) => { if (series[k] != null && !M().fait(SERIE_MISSION[k])) M().cocher(SERIE_MISSION[k]); });
    R = calcul();
    const s = session(), N = niveauDe(R.note);
    if (L() && L().finie()) L().eteindre();          // la mission mise en lumière est faite : la page revient, la barre dit la suite
    rendreJeu();
    // une ligne par défi : son titre et ses points ; le détail et « Y aller » s'ouvrent dessous (22 décembre : la page était quatre fois trop longue)
    const ligne = (y) => { const info = [y.comment ? esc(y.comment) : "", y.info ? `<i>${esc(y.info)}</i>` : "", y.etat === "attente" ? `<i>fait : ${esc(ATTEND[y.attend] || "le professeur doit le voir")}</i>` : y.etat === "prof" ? "<i>le professeur le valide</i>" : y.etat === "perdu" ? `<i>${y.attend === "concours" ? "le concours a eu lieu : ce défi est passé" : "ce défi est passé"}</i>` : ""].filter(Boolean);
      return `<details class="pts-d ${y.etat}" data-defi="${esc(y.id)}"${deplies.has(y.id) ? " open" : ""}><summary><span class="pts-ic" aria-hidden="true">${{ gagne: "✓", partiel: "◐", attente: "⏳", prof: "👤", afaire: "○", perdu: "✕" }[y.etat]}</span><span class="pts-dt">${esc(y.titre)}</span>
        <span class="pts-p">${y.etat === "gagne" ? `+${y.pts}` : y.etat === "partiel" ? `${y.pts} / ${y.max}` : y.etat === "perdu" ? `<s>${y.max}</s>` : `${y.max}`}<small>pts</small></span></summary>
        <div class="pts-dd">${info.map((x) => `<p>${x}</p>`).join("")}<p>Compte dans « ${esc(BLOCS[y.b].nom)} ».</p>${y.aller && (y.etat === "afaire" || y.etat === "partiel") ? `<button type="button" class="btn-lien pts-va" data-aller="${esc(y.aller)}" data-vise="${esc(VISE_DEFI[y.id] || "")}">Y aller →</button>`
          : y.aller && y.etat === "gagne" ? `<button type="button" class="btn-lien pts-va" data-aller="${esc(y.aller)}" title="Revenir à ce défi pour le refaire ou le revoir : tes points restent acquis">Y retourner →</button>` : ""}</div></details>`; };          // un défi gagné : on peut y retourner (30 nov.), sans rallumer sa mission
    page.innerHTML = `<div class="carte pts-tete"><div class="pts-grand"><span>Niveau ${N.n} · ${N.nom}</span><b>${fr(R.note)}<small> / 20</small></b><span class="discret">${R.pts} points sur 200</span></div>
        <div class="pts-droite">${jauge(R.note, true)}<p class="pts-legende"><b>Niveau 1, jusqu'à 10</b> : les bases du projet · <b>niveau 2, de 10 à 15</b> : du bon travail · <b>niveau 3, de 15 à 18</b> : c'est difficile · <b>niveau 4, 18 à 20</b> : presque impossible.</p>
        ${!s ? `<p class="astuce"><b>Connecte-toi au site</b> (Mon espace) : tes séries notées comptent dans ta note, et le professeur voit tes points.</p>` : ""}</div></div>
      <div class="carte pts-blocs"><h2 style="margin-top:0">Tes notes par bloc de compétences</h2>
        <p class="discret" style="margin-top:0">Les trois blocs du programme de seconde (CIT et SI) : ce sont les notes du bulletin. Chacune, ce sont tes points du bloc sur ses points possibles, ramenés sur 20. Chaque bloc a ses défis faciles et ses défis difficiles.</p>
        <div class="pts-bl">${Object.keys(BLOCS).map((k) => { const q = R.parB[k]; return `<div class="pts-b"><span class="pts-be">${esc(BLOCS[k].ens)}</span><b>${esc(BLOCS[k].nom)}</b><strong>${fr(q.note)}<small> / 20</small></strong><span class="pts-pb"><i style="width:${q.max ? (q.pts / q.max) * 100 : 0}%"></i></span><small>${q.pts} points sur ${q.max}</small></div>`; }).join("")}</div></div>
      ${PALIERS.map((P) => { const L = R.defis.filter((y) => y.e === P.e), q = R.parE[P.e];
        const ouvert = ouverts[P.e] != null ? ouverts[P.e] : P.e <= 2 || q.pts > 0;
        return `<details class="carte pts-palier p${P.e}" data-palier="${P.e}"${ouvert ? " open" : ""}><summary><span class="pts-et">${etoiles(P.e)}</span><span class="pts-pn"><b>${esc(P.nom)}</b><span class="discret">${esc(P.dit)}</span></span><span class="pts-pq">${q.pts} / ${q.max}<small> points</small></span><span class="pts-pb"><i style="width:${q.max ? (q.pts / q.max) * 100 : 0}%"></i></span></summary>
          <div class="pts-liste">${L.map(ligne).join("")}</div></details>`; }).join("")}
      <details class="carte pl-repli" data-note${deplies.has("note") ? " open" : ""}><summary><h2>Comment ta note se calcule</h2></summary>
        <ul><li><b>200 points = 20 / 20</b> : ta note du jeu, ce sont tes points divisés par 10.</li>
          <li>Pour le <b>bulletin</b>, chaque défi compte dans un des trois blocs de compétences ; chaque bloc donne sa note sur 20.</li>
          <li>Les défis faciles rapportent beaucoup de points ensemble ; les difficiles, peu à la fois, mais ce sont eux qui font passer au-dessus de 15.</li>
          <li>Le site vérifie presque tout. Le professeur valide ce qu'il voit en classe (👤), ton carnet d'essais et les lancers du concours (⏳).</li>
          <li>Tu peux refaire les évaluations de l'atelier 3D : ce que tu as gagné reste gagné. Plus tu t'approches de 20, plus c'est exigeant : ★★, un point de plus à chaque nouveau rendu ; ★★★, 20 / 20 au premier ou au deuxième rendu.</li>
          <li>Un défi passé (✕) ne se rattrape plus.</li></ul>
        <div class="pl-scroll"><table class="pl pts-tab"><tr><th></th><th>Bloc de compétences</th>${PALIERS.map((P) => `<th class="n">${"★".repeat(P.e)}</th>`).join("")}<th class="n">Total</th><th class="n">Toi</th><th class="n">Ta note</th></tr>
        ${Object.keys(BLOCS).map((k) => `<tr><td class="n"><b>${esc(BLOCS[k].ens)}</b></td><td>${esc(BLOCS[k].nom)}</td>${PALIERS.map((P) => `<td class="n">${DEFIS.filter((x) => x.b === k && x.e === P.e).reduce((s2, x) => s2 + x.pts, 0)}</td>`).join("")}<td class="n"><b>${R.parB[k].max}</b></td><td class="n">${R.parB[k].pts}</td><td class="n"><b>${fr(R.parB[k].note)}</b></td></tr>`).join("")}
        <tr><th colspan="2">Total</th>${PALIERS.map((P) => `<th class="n">${R.parE[P.e].max}</th>`).join("")}<th class="n">200</th><th class="n">${R.pts}</th><th class="n">${fr(R.note)}</th></tr></table></div></details>`;
    const mc = M() ? M().courante() : null; let pl = null; try { pl = g.PlaneurAtelier && g.PlaneurAtelier.mien ? g.PlaneurAtelier.mien() : null; } catch (e) { pl = null; }
    try { localStorage.setItem(KP, JSON.stringify({ pts: R.pts, note: R.note, t: Date.now(), qui: (s && s.eleve_id) || "",          // pour la tuile du tableau de bord : la note, la mission du moment, le planeur
      m: mc ? { id: mc.id, n: mc.n, total: mc.total, etape: mc.etape, titre: mc.titre, t: M().texte ? M().texte(mc.t, 140) : "" } : null, pl: pl ? { nom: pl.nom || "", cf: pl.cf, ca: pl.ca } : null })); } catch (e) { /* rien */ }
    feter();
    try { document.dispatchEvent(new CustomEvent("planeur-points")); } catch (e) { /* rien */ }          // immersion.js : le haut de la page, la carte du vol
  }
  // les messages qui fêtent : empilés en bas de l'écran, avec une croix ; « J'y vais » mène à la mission suivante
  let boite = null;
  function toast(t) {
    if (!boite) { boite = document.createElement("div"); boite.className = "pts-toasts"; document.body.appendChild(boite); }
    const el = document.createElement("div"); el.className = "pts-bravo " + t.cls; el.setAttribute("role", "status");
    el.innerHTML = t.h + `<button type="button" class="pts-x" aria-label="Fermer">×</button>`; boite.appendChild(el);
    const fin = () => { el.classList.add("fin"); setTimeout(() => el.remove(), 500); };
    el.querySelector(".pts-x").onclick = fin; el.addEventListener("click", (ev) => { if (ev.target.closest("[data-aller], a")) fin(); });
    setTimeout(fin, t.cls === "mission" || t.cls === "niveau" ? 9000 : 4800);
  }
  // une mission finie, un niveau passé, un défi gagné : on le dit (pas au premier chargement). Tant que les séries ou les validations
  // du professeur ne sont pas encore lues, leurs défis gardent l'état d'avant, et le niveau aussi : on ne refête pas ce qui était acquis.
  function feter() {
    const avant = lire(KG), retoursLus = window.PLANEUR_RETOURS !== undefined || !session(), lus = seriesLues && retoursLus;
    const enAttente = (y) => (!seriesLues && y.c === "A") || (!retoursLus && !!y.prof);
    const maint = R.defis.filter((y) => (enAttente(y) ? Array.isArray(avant) && avant.indexOf(y.id) >= 0 : y.etat === "gagne")).map((y) => y.id);
    try { localStorage.setItem(KG, JSON.stringify(maint)); } catch (e) { /* rien */ }
    const s = session(), qui = (s && s.eleve_id) || "", m = M() ? M().courante() : null, N = niveauDe(R.note).n, J = lire(KJ), meme = !!J && (J.qui || "") === qui;
    try { localStorage.setItem(KJ, JSON.stringify({ m: m ? m.id : "", z: lus || !meme ? N : J.z, pts: lus || !meme ? R.pts : J.pts, qui })); } catch (e) { /* rien */ }
    if (!Array.isArray(avant)) return;
    let nv = R.defis.filter((y) => y.etat === "gagne" && !enAttente(y) && avant.indexOf(y.id) < 0);
    const T = [];
    if (meme && lus && typeof J.z === "number" && N > J.z) T.push({ cls: "niveau", h: `<b>Niveau ${N} : ${NIVEAUX[N - 1].nom} ${"★".repeat(N)}</b><span>Bravo ! Tu passes au niveau supérieur.</span>` });          // d'abord le plus important
    if (meme && J.m && J.m !== (m ? m.id : "") && M() && M().fait(J.m)) {          // la mission d'avant est faite : la barre le fête, et propose la suivante
      const plus = lus && typeof J.pts === "number" ? R.pts - J.pts : 0;
      accompli = { plus, t: Date.now() }; rendreBarre(); setTimeout(rendreBarre, 20500);
      if (barre) { barre.classList.remove("mm-fete"); void barre.offsetWidth; barre.classList.add("mm-fete"); }
      if (plus > 0) nv = [];          // les points sont déjà dans « Mission accomplie »
    }
    if (nv.length > 2) {          // beaucoup d'un coup (en revenant sur la page) : un seul message
      const p = nv.reduce((s2, y) => s2 + y.pts, 0);
      T.push({ cls: "lot", h: `<b>+${p} points</b><span>${nv.length} défis réussis : ${nv.slice(0, 3).map((y) => esc(y.titre)).join(" · ")}${nv.length > 3 ? "…" : ""}</span>` });
    } else nv.forEach((y) => T.push({ cls: "p" + y.e, h: `<b>+${y.pts} points</b><span class="pts-et">${"★".repeat(y.e)}</span><span>${esc(y.titre)}</span>` }));
    T.forEach((t, i) => setTimeout(() => toast(t), i * 700));
  }
  const plusTard = () => { clearTimeout(minut); minut = setTimeout(rendre, 500); };
  // aller là où se fait une mission ou un défi : la page sait ouvrir l'onglet et faire clignoter ce qu'il faut toucher
  function aller(dest, vise) {
    if (dest === "series") dest = "module:" + SERIES[Object.keys(SERIES).sort((a, b) => ((series && series[a]) || 0) - ((series && series[b]) || 0))[0]][0];          // la série la plus loin de 20
    if (M()) { M().aller(dest, vise || ""); return; }
    if (dest === "tab") { location.href = "../index.html#/tableau"; return; }
    if (dest.startsWith("module:")) { location.href = "../index.html#/module/" + dest.slice(7); return; }
    const [sec] = dest.split("#"); if (typeof g.ouvrir === "function") g.ouvrir(sec); history.replaceState(null, "", "#" + sec); window.scrollTo(0, 0);
  }
  document.addEventListener("click", (ev) => { const b = ev.target.closest("[data-aller]"); if (!b || !(jeu.contains(b) || page.contains(b) || (boite && boite.contains(b)) || (barre && barre.contains(b)))) return; ev.preventDefault(); aller(b.dataset.aller, b.dataset.vise); });
  document.addEventListener("planeur-ici", () => rendreBarre());          // l'endroit de la mission s'allume ou s'éteint : la barre change de geste
  document.addEventListener("planeur-plein", () => rendreBarre());          // l'atelier 3D passe en plein écran, ou en sort
  // tout ce qui change le projet passe par PLANEUR_SYNC (la page, l'atelier d'idées, l'atelier 3D) : les points suivent
  const avant = g.PLANEUR_SYNC; g.PLANEUR_SYNC = function () { if (avant) avant.apply(this, arguments); plusTard(); };
  g.addEventListener("planeur-idee", plusTard);
  document.addEventListener("planeur-retours", plusTard);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) lireSeries().then(plusTard); });
  let bientotT = 0;
  function continuer() {          // ce que fait « J'y vais » (ou « Ouvrir la série ») pour la mission du moment ; une mission à faire en vrai : la barre s'anime
    const m = M() ? M().courante() : null; if (!m) return false;
    if (m.module) { aller("module:" + m.module, m.id); return true; }
    if (m.va) { aller(m.va, m.id); return true; }
    const b = laBarre(); b.classList.remove("mm-fete"); void b.offsetWidth; b.classList.add("mm-fete"); return false;
  }
  g.PLANEUR_POINTS = { calcul, rendre: () => rendre(), dernier: () => R, relireSeries: () => lireSeries(true).then(rendre),          // pour la page et les essais
    continuer, aller, niveau: () => { if (!R) return null; const N = niveauDe(R.note); return { n: N.n, nom: N.nom, note: R.note, pts: R.pts, niveaux: NIVEAUX }; },
    bientot: () => { clearTimeout(bientotT); bientotT = setTimeout(rendre, 30); } };          // une case cochée, une mission finie : le jeu suit tout de suite
  rendre();
  lireSeries(true).then(rendre);
  g.addEventListener("load", () => setTimeout(rendre, 1500));          // l'atelier 3D a calculé ses notes
})(typeof window !== "undefined" ? window : globalThis);
