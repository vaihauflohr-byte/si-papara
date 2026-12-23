/* =====================================================================
   Compétences du programme de SI (BO — première et terminale générales)
   Chaque module déclare competences: ["A2", "M11", …]
   ===================================================================== */
SIP.COMPETENCES = {
  // INNOVER
  I1: { dom: "Innover", classe: "1re", txt: "Rompre avec l'existant, améliorer l'existant" },
  I2: { dom: "Innover", classe: "Tle", txt: "Élaborer une démarche globale d'innovation" },
  I3: { dom: "Innover", classe: "1re", txt: "Imaginer une solution originale, appropriée et esthétique" },
  I4: { dom: "Innover", classe: "Tle", txt: "Représenter une solution originale" },
  I5: { dom: "Innover", classe: "Tle", txt: "Matérialiser une solution virtuelle" },
  I6: { dom: "Innover", classe: "Tle", txt: "Évaluer une solution" },
  // ANALYSER
  A1: { dom: "Analyser", classe: "1re", txt: "Analyser le besoin, l'organisation matérielle et fonctionnelle d'un produit (ingénierie système)" },
  A2: { dom: "Analyser", classe: "1re", txt: "Caractériser la puissance et l'énergie nécessaires ; repérer les échanges d'énergie" },
  A3: { dom: "Analyser", classe: "Tle", txt: "Analyser la réversibilité d'un élément de la chaîne de puissance" },
  A4: { dom: "Analyser", classe: "Tle", txt: "Analyser le traitement de l'information" },
  A5: { dom: "Analyser", classe: "Tle", txt: "Analyser le comportement d'un objet décrit par événements discrets" },
  A6: { dom: "Analyser", classe: "Tle", txt: "Analyser les échanges d'information d'un système avec un réseau" },
  A7: { dom: "Analyser", classe: "Tle", txt: "Analyser les principes de modulation et démodulation numériques" },
  A8: { dom: "Analyser", classe: "1re", txt: "Analyser les protocoles d'un réseau de communication et les supports matériels" },
  A9: { dom: "Analyser", classe: "Tle", txt: "Analyser le comportement d'un système asservi" },
  A10: { dom: "Analyser", classe: "Tle", txt: "Analyser les charges appliquées à un ouvrage ou une structure" },
  A11: { dom: "Analyser", classe: "Tle", txt: "Analyser des résultats d'expérimentation et de simulation" },
  A12: { dom: "Analyser", classe: "1re", txt: "Quantifier les écarts de performances (attendu, mesuré, simulé)" },
  A13: { dom: "Analyser", classe: "Tle", txt: "Rechercher les causes des écarts ; valider les modèles" },
  // MODÉLISER ET RÉSOUDRE
  M1: { dom: "Modéliser", classe: "1re", txt: "Proposer et justifier des hypothèses simplificatrices" },
  M2: { dom: "Modéliser", classe: "1re", txt: "Caractériser les grandeurs effort / flux d'une transmission de puissance" },
  M3: { dom: "Modéliser", classe: "1re", txt: "Associer un modèle aux composants d'une chaîne de puissance" },
  M4: { dom: "Modéliser", classe: "1re", txt: "Traduire le comportement attendu ou observé d'un objet (algorithme, états)" },
  M5: { dom: "Modéliser", classe: "Tle", txt: "Traduire un algorithme en un programme exécutable" },
  M6: { dom: "Modéliser", classe: "1re", txt: "Modéliser sous forme graphique une structure, un mécanisme, un circuit" },
  M7: { dom: "Modéliser", classe: "1re", txt: "Modéliser les mouvements et les actions mécaniques" },
  M8: { dom: "Modéliser", classe: "1re", txt: "Caractériser les échanges d'informations (signaux, protocole, débit)" },
  M9: { dom: "Modéliser", classe: "Tle", txt: "Associer un modèle à un système asservi (capteurs, consigne, erreur)" },
  M10: { dom: "Modéliser", classe: "Tle", txt: "Élaborer un modèle de connaissance (ordre 0, 1, 2)" },
  M11: { dom: "Modéliser", classe: "1re", txt: "Déterminer courants et tensions dans un circuit (lois de Kirchhoff)" },
  M12: { dom: "Modéliser", classe: "Tle", txt: "Déterminer les actions mécaniques à l'équilibre (PFS, Coulomb)" },
  M13: { dom: "Modéliser", classe: "1re", txt: "Déterminer les grandeurs géométriques et cinématiques d'un mécanisme" },
  M14: { dom: "Modéliser", classe: "Tle", txt: "Déterminer une grandeur flux ou effort par le PFD" },
  M15: { dom: "Modéliser", classe: "Tle", txt: "Quantifier des performances en résolvant les équations" },
  // EXPÉRIMENTER ET SIMULER
  E1: { dom: "Expérimenter", classe: "1re", txt: "Prévoir l'ordre de grandeur d'une mesure ; identifier les erreurs de mesure" },
  E2: { dom: "Expérimenter", classe: "1re", txt: "Conduire des essais en sécurité ; proposer un protocole" },
  E3: { dom: "Expérimenter", classe: "Tle", txt: "Instrumenter un produit (chaîne d'acquisition, microcontrôleur)" },
  E4: { dom: "Expérimenter", classe: "Tle", txt: "Mettre en œuvre une communication entre objets intelligents" },
  E5: { dom: "Expérimenter", classe: "1re", txt: "Relever les grandeurs caractéristiques d'un protocole de communication" },
  E6: { dom: "Expérimenter", classe: "Tle", txt: "Modifier les paramètres influents pour optimiser les performances" },
  E7: { dom: "Expérimenter", classe: "Tle", txt: "Mettre en œuvre une simulation numérique multi-physique" },
  E8: { dom: "Expérimenter", classe: "Tle", txt: "Valider un modèle numérique (écarts, limites de validité)" },
  // COMMUNIQUER
  C1: { dom: "Communiquer", classe: "Tle", txt: "Présenter un protocole, une démarche, une solution" },
  C2: { dom: "Communiquer", classe: "1re", txt: "Rendre compte de résultats" },
  C3: { dom: "Communiquer", classe: "1re", txt: "Collecter, extraire, organiser l'information (dossiers techniques)" },
  C4: { dom: "Communiquer", classe: "Tle", txt: "Documenter un programme informatique" }
};

/* Terminale : les compétences que travaille chaque notion du bac (séries, vérification de la fiche, « Observe et réponds »).
   Les notions de sciences physiques n'y sont pas, sauf la mesure et les incertitudes. */
SIP.COMP_NOTIONS = {
  "ana-exigences": ["A1"], "ana-structure": ["A1", "M3"], "ana-ecarts": ["A12", "A13"], "ana-comportement": ["A5", "M4"], "simu-modele": ["E7", "M3"], "phy-mesure": ["E1"],
  "info-programmation": ["M4", "M5"], "info-numerisation": ["E3"], "info-transmission": ["A8", "M8"], "info-codage": ["M8"], "info-logique": ["M4"],
  "meca-actions": ["M7"], "meca-statique": ["M12"], "meca-frottement": ["M12"], "meca-cinematique": ["M7", "M13"], "meca-transmission": ["M2", "M13"], "meca-dynamique": ["M14"], "meca-liaisons": ["M6"], "meca-fluides": ["M7"], "meca-rdm": ["A10", "M15"],
  "ener-puissance": ["A2", "M2"], "ener-rendement": ["A2"], "ener-stockage": ["A2"], "ener-sources": ["A2"], "ener-moteur": ["M3"], "ener-circuits": ["M11"], "ener-convertisseur": ["A3", "M3"], "ener-thermique": ["M15"],
  "auto-performances": ["A9"], "auto-correcteur": ["A9", "E6"], "auto-schema-bloc": ["M9"], "innov-conception": ["I6"]
};

/* Le bilan des compétences d'un élève, à partir de ses résultats : la même règle pour l'élève (« Mes compétences ») et pour le professeur.
   Chaque activité de la classe (questions de cours, notion du bac, banc d'essai) compte une fois, avec sa MEILLEURE note :
   refaire une série ne peut donc que faire monter. La note d'une compétence est la moyenne des activités faites qui la travaillent.
     SIP.bilanComp("TSI", historique) → { A2: { code, moy (sur 20, null si rien), n (essais), act: [{ genre, cle, nom, note, fois… }] }, … } */
SIP.bilanComp = function (niveau, E) {
  const A = SIP.modulesDu(niveau).filter((m) => (m.competences || []).length).map((m) => ({ genre: "module", cle: m.id, nom: m.titre, comp: m.competences }));
  if (niveau === "TSI" && SIP.BAC) {
    SIP.BAC.notions.forEach((n) => { if (SIP.COMP_NOTIONS[n.id]) A.push({ genre: "notion", cle: n.id, nom: n.lab, comp: SIP.COMP_NOTIONS[n.id], notion: n }); });
    (SIP.BANCS_ESSAI || []).forEach((b) => A.push({ genre: "banc", cle: b.module, nom: "Banc d'essai : " + b.titre, comp: b.comp, page: b.page }));
    (SIP.ACTIVITES || []).forEach((b) => A.push({ genre: "banc", cle: b.module, nom: b.titre, comp: b.comp, page: b.page }));
  }
  const par = {}; A.forEach((a) => { a.note = null; a.fois = 0; par[a.genre + ":" + a.cle] = a; });
  (E || []).forEach((t) => {
    if (!t.score_max) return; const m = t.module || "", x = t.type === "externe" && /^(?:bac|fiche|observe)-(.+?)(?:-s\d+)?$/.exec(m);
    const a = par[t.type === "entrainement" ? "module:" + m : /^(?:banc|tracer|multi)-/.test(m) && t.type === "externe" ? "banc:" + m : x ? "notion:" + x[1] : ""]; if (!a) return;
    a.fois++; a.note = Math.max(a.note === null ? 0 : a.note, (20 * t.score) / t.score_max);
  });
  const C = {};
  A.forEach((a) => a.comp.forEach((c) => { if (SIP.COMPETENCES[c]) (C[c] = C[c] || { code: c, act: [] }).act.push(a); }));
  Object.values(C).forEach((x) => { const f = x.act.filter((a) => a.note !== null); x.n = f.reduce((s, a) => s + a.fois, 0); x.moy = f.length ? f.reduce((s, a) => s + a.note, 0) / f.length : null; });
  return C;
};
