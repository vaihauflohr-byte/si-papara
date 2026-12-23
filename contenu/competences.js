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
  if (/^BTS/.test(niveau || "")) return SIP.bilanCompBTS(niveau, E);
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

/* ---------- BTS Électrotechnique : les 18 compétences du référentiel de 2020, rangées par unité d'examen ----------
   Intitulés raccourcis. Répartition par unité : Éduscol STI, « Liens entre unités de formation, compétences et activités » (BTS Électrotechnique à partir de 2022).
   vg : la petite image de la compétence (assets/vignettes.js). ailleurs : une compétence qui se travaille surtout hors du site. */
SIP.COMPETENCES_BTS = {
  C5: { dom: "U4", txt: "Interpréter un besoin client, un CCTP, un cahier des charges", vg: "dossier-table" },
  C6: { dom: "U4", txt: "Modéliser le comportement d'une installation", vg: "mas" },
  C8: { dom: "U4", txt: "Dimensionner les constituants d'une installation", vg: "dimens" },
  C10: { dom: "U4", txt: "Proposer l'architecture d'une installation", vg: "schemas-projets" },
  C2: { dom: "U51", txt: "Extraire les informations nécessaires dans les documents", vg: "docs" },
  C13: { dom: "U51", txt: "Mesurer les grandeurs caractéristiques d'une installation", vg: "harmotris" },
  C17: { dom: "U51", txt: "Réaliser un diagnostic : performance, énergie, sécurité", vg: "panne" },
  C18: { dom: "U51", txt: "Réaliser des opérations de maintenance", vg: "maintenance" },
  C1: { dom: "U52", txt: "Recenser et prendre en compte les normes et les réglementations", vg: "bts1-habil" },
  C3: { dom: "U52", txt: "Gérer les risques et les aléas", vg: "chantier-simu" },
  C12: { dom: "U52", txt: "Gérer et conduire le projet ou le chantier, du planning à la réception", vg: "planning" },
  C7: { dom: "U61", txt: "Simuler le comportement d'une installation", vg: "multi" },
  C9: { dom: "U61", txt: "Choisir les constituants d'une installation", vg: "bts1-protection" },
  C11: { dom: "U61", txt: "Réaliser les documents techniques : plans, schémas, dossier", vg: "schema-simu" },
  C4: { dom: "U62", txt: "Communiquer à l'oral et à l'écrit, y compris en anglais", vg: "anglais", ailleurs: "en cours d'anglais et à l'oral du projet" },
  C14: { dom: "U62", txt: "Réaliser un ouvrage, une installation, un équipement", vg: "projet", ailleurs: "surtout au labo et sur ton projet" },
  C15: { dom: "U62", txt: "Configurer et programmer les matériels", vg: "bts1-grafcet" },
  C16: { dom: "U62", txt: "Appliquer un protocole pour mettre en service", vg: "station", ailleurs: "surtout au labo et sur ton projet" }
};
SIP.UNITES_COMP_BTS = [
  { id: "U4", nom: "Conception, étude préliminaire", sous: "épreuve écrite E4, 4 h, coefficient 5" },
  { id: "U51", nom: "Analyse, diagnostic, maintenance", sous: "CCF sur les systèmes du labo, coefficient 3" },
  { id: "U52", nom: "Conduite de projet, de chantier", sous: "CCF, coefficient 3" },
  { id: "U61", nom: "Conception, étude détaillée", sous: "projet, coefficient 3" },
  { id: "U62", nom: "Réalisation, mise en service", sous: "projet, coefficient 3" }
];
/* SI : la petite image de chaque compétence (« Mes compétences ») */
Object.entries({ A1: "ana-exigences", A2: "ener-puissance", A3: "ener-convertisseur", A4: "ia", A5: "ana-comportement", A6: "reseaux", A7: "modulation", A8: "info-transmission", A9: "auto-performances", A10: "meca-rdm", A11: "mouvement-courbes", A12: "ana-ecarts", A13: "ener-rendement",
  M1: "meca-frottement", M2: "meca-transmission", M3: "ener-moteur", M4: "info-logique", M5: "info-programmation", M6: "meca-liaisons", M7: "meca-actions", M8: "info-codage", M9: "auto-schema-bloc", M10: "phy-electricite", M11: "ener-circuits", M12: "meca-statique", M13: "meca-cinematique", M14: "meca-dynamique", M15: "phy-energie-meca",
  E1: "phy-mesure", E2: "banc", E3: "info-numerisation", E4: "relais", E5: "signaux", E6: "auto-correcteur", E7: "multi", E8: "simu-modele", C1: "soutenance", C2: "fiches", C3: "docs", C4: "info-programmation", I1: "defis", I2: "innov-conception", I3: "pl-dessin", I4: "tracer", I5: "planeur", I6: "innov-conception" })
  .forEach(([c, v]) => { SIP.COMPETENCES[c].vg = v; });
SIP.dicoComp = (niveau) => (/^BTS/.test(niveau || "") ? SIP.COMPETENCES_BTS : SIP.COMPETENCES);
SIP.aCompetences = (niveau) => /^BTS/.test(niveau || "") || SIP.modulesDu(niveau).some((m) => (m.competences || []).length);

/* Les compétences que travaille chaque série de questions de cours */
SIP.COMP_MODULES_BTS = {
  "bts1-mono": ["C6"], "bts1-slt": ["C10", "C1"], "bts1-transfo": ["C6", "C8"], "bts1-protection": ["C8", "C9"], "bts1-grafcet": ["C15", "C6"], "bts1-capteurs": ["C13"], "bts1-habil": ["C1", "C18"], "bts1-eclairage": ["C8"],
  "bts1-sti-dimens": ["C8", "C9"], "bts1-adm-fmd": ["C18"], "bts-cine3s": ["C13"], "bts2-tri": ["C6"], "bts2-mas": ["C6"], "bts2-demarrage": ["C8", "C9"], "bts2-harmoniques": ["C13", "C17"], "bts2-pompes": ["C6", "C8"],
  "bts2-reseaux": ["C15"], "bts2-solaire": ["C8", "C10"], "bts2-chantier": ["C12", "C3"], "bts2-sti-levage": ["C8", "C9"], "bts2-adm-diagnostic": ["C17", "C18"]
};
/* Les autres activités : re = les résultats qui comptent (nom du module enregistré) ; plusieurs exercices de la même famille comptent
   ensemble, avec la moyenne de leurs meilleures notes. n : BTS 1 (« 1 »), BTS 2 (« 2 ») ou les deux. sans : une activité qui ne donne pas de note. */
SIP.activitesBTS = function (niveau) {
  const an = /^BTS1/.test(niveau) ? "1" : "2", E4 = "entrainements/bts-e4.html#/", SC = "entrainements/schemas.html", A = [];
  const N = [["protections", "Protections et sécurité", ["C8", "C1"]], ["bilan-puissances", "Bilan de puissances", ["C8"]], ["fluides", "Mécanique des fluides", ["C6", "C8"]], ["economie-normes", "Économie, normes et règlements", ["C5", "C1"]],
    ["regulation-automatisme", "Régulation, automatisme et communication", ["C10", "C6"]], ["cables", "Câbles et chute de tension", ["C8"]], ["transformateur", "Transformateur et poste de livraison", ["C8"]], ["secours-asi", "Alimentation de secours", ["C10", "C8"]],
    ["mecanique", "Mécanique", ["C6"]], ["rendement-energie", "Rendement et énergie", ["C6"]], ["compensation", "Compensation d'énergie réactive", ["C8"]], ["thermique-environnement", "Thermique et environnement", ["C6"], "2"],
    ["harmoniques", "Harmoniques", ["C6"], "2"], ["moteurs", "Moteurs et génératrices", ["C6"], "2"], ["chaine-energie", "Chaîne énergétique", ["C10"], "2"], ["variateurs", "Variateurs et convertisseurs", ["C10"], "2"]];
  N.forEach(([id, nom, comp, n]) => A.push({ cle: "e4-" + id, nom: "E4 : " + nom, comp, n, re: new RegExp("^e4-(?:serie|notion|annales)-" + id + "$"), page: E4 + "serie/" + id, vg: id }));
  const D = { dim: ["C5", "C8"], pompe: ["C6", "C8"], prot: ["C8"], eco: ["C5"], reg: ["C6", "C10"], poste: ["C8"], secours: ["C10", "C8"], moteur: ["C6", "C8"], qualite: ["C6"] };
  (SIP.SERIES_E4 || []).forEach((x) => A.push({ cle: "devoir-" + x.id, nom: "Devoir noté : " + x.titre.replace(/^Annales · /, "").replace(/ en deux devoirs de 2 h$/, ""), comp: D[x.id] || ["C5", "C6", "C8", "C10"], n: "2", re: new RegExp("^e4-devoir-" + x.id + "-?\\d(?:-entr)?$"), page: E4 + "devoirs/" + x.id, vg: "et-" + x.id, note: 1 }));
  A.push({ cle: "e4-sujets", nom: "Sujets d'annales, entiers ou en morceaux", comp: ["C5", "C6", "C8", "C10"], n: "2", re: /^e4-(?:20\d\d.*|morceau-.*|express|cible)$/, page: E4 + "morceaux", vg: "e4-morceaux" },
    { cle: "e4-atelier", nom: "Atelier documents : trouver la donnée", comp: ["C2"], re: /^e4-atelier-/, page: "entrainements/bts-u4-atelier.html", vg: "docs" },
    { cle: "u51-dossier", nom: "Dossier sur table", comp: ["C2", "C17"], re: /^u51-dossier-/, page: "entrainements/bts-dossier.html", vg: "dossier-table" },
    { cle: "dep-spbe", nom: "Station de pompage : trouver la panne", comp: ["C17", "C18"], re: /^schemas-dep-p6-/, page: SC + "#depannage=p6-spbe", vg: "station" },
    { cle: "dep-3sa", nom: "Ciné 3S : trouver la panne", comp: ["C17", "C18"], re: /^schemas-dep-p7-/, page: SC + "#depannage=p7-3sa", vg: "cine3s" },
    { cle: "dep-harmotris", nom: "Banc Harmotris : mesurer, puis trouver la panne", comp: ["C13", "C17"], re: /^schemas-dep-p8-/, page: SC + "#depannage=p8-harmotris", vg: "harmotris" },
    { cle: "dep-mc", nom: "Monte-charge : trouver la panne", comp: ["C17", "C18"], re: /^schemas-dep-p9-/, page: SC + "#depannage=p9-mc-labo", vg: "monte-charge" },
    { cle: "dep", nom: "Schéma simu : cinq pannes cachées", comp: ["C17"], re: /^schemas-dep-p[1-5]-/, page: SC + "#depannages", vg: "panne" },
    { cle: "lecture", nom: "Schéma simu : lire un schéma", comp: ["C2"], re: /^schemas-lecture-/, page: SC + "#lecture=l1-marche-arret", vg: "schema-simu" },
    { cle: "chantier", nom: "Dirige un chantier", comp: ["C12", "C3"], re: /^u52-chantier-/, page: "entrainements/bts-chantier.html", vg: "chantier-simu" },
    { cle: "docs-chantier", nom: "Documents de chantier", comp: ["C1", "C12"], page: "entrainements/bts-chantier.html#/documents", vg: "chantier-docs", sans: 1 },
    { cle: "multi", nom: "Modèle multiphysique : missions", comp: ["C7"], re: /^multi-/, page: "entrainements/multiphysique.html", vg: "multi" },
    { cle: "schemas-dim", nom: "Schéma simu : câbles et protections", comp: ["C9", "C8"], re: /^schemas-(?:dim|icc|solaire)-/, page: SC + "#cables=atelier", vg: "e4-cables" },
    { cle: "defis-api", nom: "Schéma simu : défis automate et régulation", comp: ["C15"], re: /^schemas-defi-d(?:7|8|9|11|13|14|15|20|21|22|23|30|31|32|33|44|45|47|48)-/, page: SC + "#defis=automate", vg: "bts1-grafcet" },
    { cle: "defis", nom: "Schéma simu : défis de câblage", comp: ["C11"], re: /^schemas-defi-/, page: SC + "#defis=commande", vg: "schema-simu" },
    { cle: "service", nom: "Schéma simu : mettre en service", comp: ["C16"], re: /^schemas-service-/, page: SC + "#service=ms1-pompe", vg: "station" },
    { cle: "anglais", nom: "Anglais du projet", comp: ["C4"], n: "2", page: "entrainements/bts-projets.html#/anglais", vg: "anglais", sans: 1 },
    { cle: "oral", nom: "Soutenance blanche", comp: ["C4"], n: "2", page: "entrainements/bts-projets.html#/oral", vg: "soutenance", sans: 1 });
  return A.filter((x) => !x.n || x.n === an).map((x) => Object.assign({ genre: "outil" }, x));
};
SIP.bilanCompBTS = function (niveau, E) {
  // en BTS 2, les séries de première année comptent aussi : l'élève peut les refaire
  const L1 = /^BTS2-/.test(niveau) ? SIP.modulesDu(niveau.replace("BTS2-", "BTS1-")).filter((m) => !m.niveaux.includes(niveau)) : [];
  const M = SIP.modulesDu(niveau).concat(L1).filter((m) => SIP.COMP_MODULES_BTS[m.id]).map((m) => ({ genre: "module", cle: m.id, nom: m.titre, comp: SIP.COMP_MODULES_BTS[m.id], vg: m.id })), X = SIP.activitesBTS(niveau), A = M.concat(X), mod = {};
  A.forEach((a) => { a.note = null; a.fois = 0; a.best = {}; }); M.forEach((a) => { mod[a.cle] = a; });
  (E || []).forEach((t) => {
    if (!t.score_max) return; const m = t.module || "", a = t.type === "entrainement" ? mod[m] : t.type === "externe" ? X.find((x) => x.re && x.re.test(m)) : null; if (!a) return;
    a.fois++; a.best[m] = Math.max(a.best[m] || 0, (20 * t.score) / t.score_max);
  });
  A.forEach((a) => { const L = Object.values(a.best); if (L.length) a.note = L.reduce((x, y) => x + y, 0) / L.length; });
  const C = {};
  Object.keys(SIP.COMPETENCES_BTS).forEach((c) => { const act = A.filter((a) => a.comp.includes(c)), f = act.filter((a) => a.note !== null);
    if (act.length) C[c] = { code: c, act, n: f.reduce((s, a) => s + a.fois, 0), moy: f.length ? f.reduce((s, a) => s + a.note, 0) / f.length : null }; });
  return C;
};
