/* ===================== BTS — option ADM =====================
   Analyse, diagnostic, maintenance */

// ---------- BTS 1 ADM ----------
(function () {
  // Écritures courtes. D("nom", …) rend le dessin de assets/dessins.js, ou "" s'il n'est pas chargé (vieille page gardée en mémoire).
  const N = SIP.nb, F = SIP.frac || ((n, d) => n + " / " + d), D = SIP.des || (() => "");
SIP.definirModule({
  id: "bts1-adm-fmd",
  sequence: "Option ADM · Maintenance",
  niveaux: ["BTS1-ADM"],
  titre: "Maintenance : stratégies et indicateurs",
  description: "Types et niveaux de maintenance, MTBF, MTTR, disponibilité, fiabilité.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts1-adm-fmd", gen: (r) => { const np = r.int(3, 12), T = r.pas(1200, 4800, 100); return { enonce: `${D("frise", { n: np, duree: `au total : ${N(T)} h de bon fonctionnement` })}Sur un semestre, un équipement a cumulé <b>${N(T)} h</b> de bon fonctionnement et subi <b>${np} pannes</b>. MTBF ?`, reponse: T / np, unite: "h",
      aide: `Le MTBF est le temps moyen de bon fonctionnement entre deux pannes : ${F("temps total de bon fonctionnement", "nombre de pannes")}.`, explication: `MTBF = ${F("temps total de bon fonctionnement", "nombre de pannes")} = ${F(N(T), np)} = <b>${N(T / np)} h</b>.` }; } },
    { fiche: "bts1-adm-fmd", gen: (r) => { const n = r.int(3, 5); const t = Array.from({ length: n }, () => r.pas(0.5, 4, 0.5)); const s = t.reduce((a, b) => a + b, 0); return { enonce: `${D("durees", { L: t, unite: "h", nom: "intervention" })}Durées des ${n} dernières interventions correctives : <b>${t.map((x) => N(x)).join(" h ; ")} h</b>. MTTR ?`, reponse: s / n, unite: "h",
      aide: `Le MTTR est la durée moyenne d'une réparation : ${F("somme des durées", "nombre d'interventions")}.`, explication: `MTTR = ${F("somme des durées", "nombre d'interventions")} = ${F(t.map((x) => N(x)).join(" + "), n)} = ${F(N(s), n)} = <b>${N(s / n)} h</b>.` }; } },
    { fiche: "bts1-adm-fmd", gen: (r) => { const mtbf = r.pas(100, 500, 20), mttr = r.pas(2, 12, 1); return { enonce: `${D("cycle", { mtbf: `MTBF = ${mtbf} h`, mttr: `MTTR = ${mttr} h`, D: "disponibilité = ? %" })}<b>MTBF = ${mtbf} h</b>, <b>MTTR = ${mttr} h</b>. Disponibilité opérationnelle, en % ?`, reponse: 100 * mtbf / (mtbf + mttr), unite: "%", tolerance: 0.2,
      aide: `La disponibilité est la part du temps où l'équipement marche : D = ${F("MTBF", "MTBF + MTTR")}, × 100 pour l'avoir en %.`, explication: `D = ${F("MTBF", "MTBF + MTTR")} = ${F(mtbf, mtbf + mttr)} = ${N(mtbf / (mtbf + mttr))}, soit <b>${N(100 * mtbf / (mtbf + mttr))} %</b>.` }; } },
    { fiche: "bts1-adm-fiabilite", gen: (r) => { const mtbf = r.pick([200, 250, 400, 500, 800, 1000, 2000]); return { enonce: `${D("pannesMille", { mtbf: `MTBF = ${N(mtbf)} h` })}En période de maturité, <b>MTBF = ${N(mtbf)} h</b>. Taux de défaillance λ, exprimé en <b>pannes pour 1 000 h</b> ?`, reponse: 1000 / mtbf, unite: "pannes/1000 h",
      aide: `λ = ${F("1", "MTBF")}, en pannes par heure ; × 1 000 pour l'avoir en pannes pour 1 000 h.`, explication: `λ = ${F("1", "MTBF")} = ${F(1, N(mtbf))} panne par heure, soit ${F("1 000", N(mtbf))} = <b>${N(1000 / mtbf)} pannes pour 1 000 h</b>.` }; } },
    { fiche: "bts1-adm-fiabilite", gen: (r) => { const mtbf = r.pick([500, 800, 1000, 2000]), t = r.pick([50, 100, 200, 300, 500]); const R = 100 * Math.exp(-t / mtbf); return { enonce: `${D("fiabilite", { mtbf: `MTBF = ${N(mtbf)} h`, t: `t = ${t} h`, R: "R = ? %" })}Taux de défaillance constant, <b>MTBF = ${N(mtbf)} h</b>. Probabilité de fonctionner sans panne pendant <b>${t} h</b>, en % ?`, reponse: R, unite: "%",
      aide: `Avec un taux de défaillance constant, la fiabilité suit une loi exponentielle : R(t) = e<sup>−${F("t", "MTBF")}</sup> ; × 100 pour l'avoir en %.`, explication: `R(t) = e<sup>−${F("t", "MTBF")}</sup> = e<sup>−${F(t, N(mtbf))}</sup> = ${N(R / 100)}, soit <b>${N(R)} %</b>.` }; } },
    { type: "qcm", fiche: "bts1-adm-types", enonce: "Un dépannage <b>provisoire</b> pour relancer la production en attendant la réparation définitive est une maintenance…", choix: ["Corrective palliative", "Corrective curative", "Préventive systématique", "Préventive conditionnelle"], bonne: 0, explication: "Palliative = provisoire ; curative = réparation durable." },
    { type: "qcm", fiche: "bts1-adm-types", enonce: "Remplacer les roulements <b>à intervalles fixes</b> (toutes les 4 000 h), quel que soit leur état, c'est de la maintenance…", choix: ["Préventive systématique", "Préventive conditionnelle", "Corrective curative", "Améliorative"], bonne: 0, explication: "Systématique = selon un échéancier (temps ou nombre d'unités d'usage)." },
    { type: "qcm", fiche: "bts1-adm-types", enonce: "On mesure les vibrations chaque mois et on intervient <b>quand un seuil est dépassé</b> : maintenance…", choix: ["Préventive conditionnelle", "Préventive systématique", "Corrective palliative", "Corrective curative"], bonne: 0, explication: "Conditionnelle = déclenchée par l'état mesuré. Si on extrapole l'évolution pour prévoir la date, elle devient prévisionnelle." },
    { type: "qcm", fiche: "bts1-adm-niveaux", enonce: "Réglage simple prévu par le constructeur, fait par l'opérateur <b>sans démontage</b> ni outillage spécifique : niveau de maintenance ?", choix: ["Niveau 1", "Niveau 2", "Niveau 3", "Niveau 4"], bonne: 0, explication: "Niveau 1 : actions simples, sur place, par l'exploitant." },
    { type: "qcm", fiche: "bts1-adm-niveaux", enonce: "Diagnostic d'une panne et réparation par échange de composants, par un <b>technicien spécialisé</b> avec l'outillage prévu : niveau ?", choix: ["Niveau 3", "Niveau 1", "Niveau 2", "Niveau 5"], bonne: 0, explication: "Le diagnostic est la signature du niveau 3." },
    { type: "qcm", fiche: "bts1-adm-fiabilite", enonce: `${D("baignoire")}Sur la « courbe en baignoire », le taux de défaillance est constant pendant…`, choix: ["La période de maturité (vie utile)", "La période de jeunesse", "La période d'usure", "Aucune période"], bonne: 0, explication: "Jeunesse : λ décroît ; maturité : λ constant (loi exponentielle) ; vieillesse : λ croît." }
  ],
  fiches: [
    {
      id: "bts1-adm-types", titre: "Les types de maintenance",
      recto: "Quelles sont les formes de maintenance corrective et préventive ?",
      verso: `<p><b>Corrective</b> (après la défaillance)</p><ul><li><b>Palliative</b> : dépannage provisoire</li><li><b>Curative</b> : réparation durable</li></ul>
        <p><b>Préventive</b> (avant la défaillance)</p><ul><li><b>Systématique</b> : échéancier (heures, cycles, calendrier)</li><li><b>Conditionnelle</b> : déclenchée par un seuil sur un paramètre surveillé</li><li><b>Prévisionnelle</b> : prévision à partir de l'évolution du paramètre</li></ul>
        <p class="astuce">Référence : NF EN 13306.</p>`,
      quiz: [{ enonce: "Changer un filtre tous les 6 mois :", choix: ["Préventive systématique", "Préventive conditionnelle", "Corrective curative"], bonne: 0 }, { enonce: "Réparation durable après panne :", choix: ["Corrective curative", "Corrective palliative", "Prévisionnelle"], bonne: 0 }]
    },
    {
      id: "bts1-adm-niveaux", titre: "Les 5 niveaux de maintenance",
      recto: "Quels sont les 5 niveaux de maintenance et qui intervient ?",
      verso: `<ol><li>Actions simples (réglages, consommables accessibles) — <b>opérateur</b></li>
        <li>Procédures simples, échanges standard — <b>technicien habilité</b></li>
        <li><b>Diagnostic</b>, réparation par échange de composants — <b>technicien spécialisé</b></li>
        <li>Travaux importants de maintenance — <b>équipe spécialisée</b>, outillage spécifique</li>
        <li>Rénovation, reconstruction — <b>atelier central ou constructeur</b></li></ol>`,
      quiz: [{ enonce: "Le diagnostic apparaît au niveau…", choix: ["3", "1", "5"], bonne: 0 }, { enonce: "La reconstruction d'un équipement relève du niveau…", choix: ["5", "2", "3"], bonne: 0 }]
    },
    {
      id: "bts1-adm-fmd", titre: "MTBF, MTTR, disponibilité",
      recto: "Définitions de MTBF, MTTR et formule de la disponibilité ?",
      verso: `<div class="formule">MTBF = Σ TBF / nb de pannes &nbsp;·&nbsp; MTTR = Σ TTR / nb d'interventions</div><div class="formule">D = MTBF / (MTBF + MTTR)</div>
        <p>MTBF → <b>fiabilité</b> · MTTR → <b>maintenabilité</b> · D → <b>disponibilité</b> (FMD).</p>
        <p class="astuce">Améliorer D : augmenter le MTBF (préventif, fiabilisation) ou réduire le MTTR (pièces en stock, procédures, accessibilité).</p>`,
      quiz: [{ enonce: "MTBF = 98 h, MTTR = 2 h : D = …", choix: ["98 %", "96 %", "49 %"], bonne: 0 }, { enonce: "Le MTTR mesure…", choix: ["La maintenabilité", "La fiabilité", "La disponibilité"], bonne: 0 }]
    },
    {
      id: "bts1-adm-fiabilite", titre: "Fiabilité : loi exponentielle",
      recto: "Relation entre λ et MTBF, et expression de la fiabilité R(t) quand λ est constant ?",
      verso: `<div class="formule">λ = 1 / MTBF &nbsp;·&nbsp; R(t) = e<sup>−λt</sup></div>
        <p>Valable en <b>période de maturité</b> (λ constant) de la courbe en baignoire.</p>
        <p class="astuce">R(MTBF) = e<sup>−1</sup> ≈ <b>37 %</b> : à t = MTBF, 63 % des équipements sont déjà tombés en panne.</p>`,
      quiz: [{ enonce: "R(t = MTBF) ≈ …", choix: ["37 %", "50 %", "63 %"], bonne: 0 }, { enonce: "MTBF = 500 h ⇒ λ = …", choix: ["0,002 panne/h", "500 pannes/h", "0,5 panne/h"], bonne: 0 }]
    }
  ]
});

// ---------- BTS 2 ADM ----------
SIP.definirModule({
  id: "bts2-adm-diagnostic",
  sequence: "Option ADM · Maintenance",
  niveaux: ["BTS2-ADM"],
  titre: "Diagnostic d'un départ moteur",
  description: "Consignation, démarche de diagnostic, mesures sur moteur, AMDEC.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts2-adm-mesures", gen: (r) => { const b = r.pas(1.7, 2.0, 0.05), ds = [-0.15, -0.1, -0.05, 0.05, 0.1, 0.15]; const I = r.melange([b, b + r.pick(ds), b + r.pick([0].concat(ds))]).map((x) => +x.toFixed(2)); const moy = (I[0] + I[1] + I[2]) / 3, ec = Math.max(...I.map((x) => Math.abs(x - moy))), d = 100 * ec / moy; return { enonce: `${D("tri", { I3: I.map((x, i) => `I_${i + 1} = ${N(x)} A`), charge: { type: "moteur", L: ["pompe P1"] } })}Moteur de la pompe P1 (station de pompage) : courants mesurés sur les trois phases, <b>${I.map((x) => N(x)).join(" A ; ")} A</b>. Déséquilibre de courant, en % ?`, reponse: d, unite: "%", tolerance: 5,
      aide: `Trois étapes : <b>1.</b> la moyenne des trois courants. <b>2.</b> Le plus grand écart entre un courant et cette moyenne. <b>3.</b> ${F("plus grand écart", "moyenne")} × 100.`,
      explication: `I<sub>moy</sub> = ${F(I.map((x) => N(x)).join(" + "), 3)} = ${N(moy)} A ; plus grand écart à la moyenne = ${N(ec)} A ; déséquilibre = ${F(N(ec), N(moy))} × 100 = <b>${N(d)} %</b>.` }; } },
    { fiche: "bts2-adm-mesures", gen: (r) => { const Rm = r.pas(1.2, 6, 0.2); return { enonce: `${D("enroulements", { couplage: "triangle", mes: `${N(Rm)} Ω` })}Moteur couplé en <b>triangle</b>, barrettes en place : l'ohmmètre affiche <b>${N(Rm)} Ω</b> entre deux bornes. Résistance R d'un enroulement ?`, reponse: 1.5 * Rm, unite: "Ω",
      aide: `Entre deux bornes, l'ohmmètre voit un enroulement (R) en parallèle avec les deux autres en série (2R) : R<sub>mes</sub> = ${F("2 × R", "3")}, donc R = 1,5 × R<sub>mes</sub>.`,
      explication: `Entre deux bornes, on voit R en parallèle avec 2R : R<sub>mes</sub> = ${F("2 × R", "3")}, donc R = 1,5 × ${N(Rm)} = <b>${N(1.5 * Rm)} Ω</b>.` }; } },
    { fiche: "bts2-adm-mesures", gen: (r) => { const Rm = r.pas(2, 12, 0.4); return { enonce: `${D("enroulements", { couplage: "étoile", mes: `${N(Rm)} Ω` })}Moteur couplé en <b>étoile</b> : l'ohmmètre affiche <b>${N(Rm)} Ω</b> entre deux bornes de phase. Résistance R d'un enroulement ?`, reponse: Rm / 2, unite: "Ω",
      aide: `En étoile, entre deux bornes, deux enroulements sont en série : R<sub>mes</sub> = 2 × R, donc R = ${F("R<sub>mes</sub>", "2")}.`, explication: `En étoile, deux enroulements sont en série : R<sub>mes</sub> = 2 × R, donc R = ${F(N(Rm), 2)} = <b>${N(Rm / 2)} Ω</b>.` }; } },
    { fiche: "bts2-adm-mesures", gen: (r) => { const R1 = r.pick([20, 40, 50, 80, 100, 150]), ip = r.pick([0.8, 1.2, 1.5, 2.2, 3, 4]); return { enonce: `${D("megohm", { lignes: [`à 1 min : ${R1} MΩ`, `à 10 min : ${N(R1 * ip)} MΩ`], bas: "index de polarisation = ?" })}Essai d'isolement d'un moteur au mégohmmètre : <b>${R1} MΩ</b> à <b>1 min</b>, <b>${N(R1 * ip)} MΩ</b> à <b>10 min</b>. Index de polarisation ?`, reponse: ip, unite: "",
      aide: `L'index de polarisation compare les deux mesures : IP = ${F("R à 10 min", "R à 1 min")}.`, explication: `IP = ${F("R à 10 min", "R à 1 min")} = ${F(N(R1 * ip), R1)} = <b>${N(ip)}</b> → ${ip < 1 ? "isolement dangereux" : ip < 2 ? "isolement douteux" : "isolement correct"}.` }; } },
    { fiche: "bts2-adm-amdec", gen: (r) => { const kf = r.int(1, 4), kg = r.int(2, 4), kd = r.int(1, 4); return { enonce: `${D("amdec", { mode: "contact du contacteur KM1 collé", F: kf, G: kg, D: kd, C: "?" })}AMDEC : le mode de défaillance « contact du contacteur KM1 collé » est coté <b>F = ${kf}</b>, <b>G = ${kg}</b>, <b>D = ${kd}</b>. Criticité C ?`, reponse: kf * kg * kd, unite: "", tolerance: 0,
      aide: "La criticité est le produit des trois notes : C = F × G × D.", explication: `C = F × G × D = ${kf} × ${kg} × ${kd} = <b>${kf * kg * kd}</b>. On compare au seuil fixé par l'entreprise.` }; } },
    { type: "qcm", fiche: "bts2-adm-consignation", enonce: "Ordre des étapes de la consignation électrique (NF C 18-510) ?", choix: ["Séparer → condamner → identifier → VAT → MALT-CC", "Identifier → VAT → séparer → condamner → MALT-CC", "Condamner → séparer → VAT → identifier → MALT-CC", "VAT → séparer → condamner → identifier → MALT-CC"], bonne: 0, explication: "La VAT se fait sur l'ouvrage identifié, après séparation et condamnation." },
    { type: "qcm", fiche: "bts2-adm-mesures", enonce: `${D("tri", { I3: ["I_1 : élevé", "I_2 : élevé", "I_3 = 0 A"], charge: { type: "moteur", L: ["il chauffe et ronfle"] } })}Moteur triphasé qui <b>chauffe et ronfle</b> : courant élevé sur deux phases, nul sur la troisième. Cause probable ?`, choix: ["Perte d'une phase (fusible fondu, contact défectueux)", "Couplage étoile au lieu de triangle", "Surtension du réseau", "Rotor bloqué par le frein uniquement"], bonne: 0, explication: "Fonctionnement en « monophasé » : le moteur perd du couple et surchauffe. Le thermique doit déclencher." },
    { type: "qcm", fiche: "bts2-adm-mesures", enonce: `${D("megohm", { lignes: ["circuit 230/400 V"], bas: "tension d'essai = ?" })}Tension d'essai du mégohmmètre pour un circuit <b>230/400 V</b> ?`, choix: ["500 V continu", "230 V alternatif", "50 V continu", "1 000 V alternatif"], bonne: 0, explication: "NF C 15-100 : 500 V continu pour les circuits jusqu'à 500 V (hors TBT)." },
    { type: "qcm", fiche: "bts2-adm-mesures", enonce: `${D("megohm", { lignes: ["index de polarisation", "IP = 0,9"], bas: "remettre en service ?" })}Index de polarisation mesuré : <b>0,9</b>. Décision ?`, choix: ["Ne pas remettre en service : isolement dégradé (humidité, pollution) → nettoyer, sécher, remesurer", "Remettre en service, la valeur est bonne", "Changer le relais thermique", "Inverser deux phases"], bonne: 0, explication: "IP < 1 : isolement dangereux ; 1 à 2 : douteux ; ≥ 2 : correct." },
    { type: "qcm", fiche: "bts2-adm-demarche", enonce: "Face à une panne, la première étape de la démarche de diagnostic est…", choix: ["Constater et recueillir les informations (opérateur, historique, symptômes)", "Remplacer le composant le plus cher", "Mesurer au hasard les tensions", "Consigner puis démonter le moteur"], bonne: 0, explication: "On observe et on s'informe avant de formuler des hypothèses." },
    { type: "qcm", fiche: "bts2-adm-amdec", enonce: `${D("amdec", { mode: "(un mode de défaillance)", F: "", G: "", D: "élevée", C: "", ici: "D" })}Dans une AMDEC, une note de <b>détection D élevée</b> signifie que la défaillance…`, choix: ["Est difficile à détecter avant qu'elle produise ses effets", "Est facile à détecter", "Est très fréquente", "Est très grave"], bonne: 0, explication: "D élevé = détection difficile, donc criticité plus forte." }
  ],
  fiches: [
    {
      id: "bts2-adm-consignation", titre: "Consignation électrique",
      recto: "Quelles sont les 5 étapes de la consignation électrique, dans l'ordre ?",
      verso: `<ol><li><b>Séparer</b> l'ouvrage de toute source (coupure pleinement apparente)</li>
        <li><b>Condamner</b> l'organe de séparation (cadenas + pancarte)</li>
        <li><b>Identifier</b> l'ouvrage sur le lieu de travail</li>
        <li><b>VAT</b> : vérifier l'absence de tension (VAT testé avant et après)</li>
        <li><b>MALT-CC</b> : mise à la terre et en court-circuit, quand elle est requise</li></ol>
        <p class="astuce">NF C 18-510 — réalisée par une personne habilitée (BC, ou BR pour ses propres interventions).</p>`,
      quiz: [{ enonce: "Juste après « séparer » :", choix: ["Condamner", "VAT", "Identifier"], bonne: 0 }, { enonce: "Le VAT se teste…", choix: ["Avant et après la vérification", "Une fois par an", "Jamais"], bonne: 0 }]
    },
    {
      id: "bts2-adm-demarche", titre: "Démarche de diagnostic",
      recto: "Quelles sont les étapes d'une démarche de diagnostic ?",
      verso: `<ol><li><b>Constater</b> et recueillir (opérateur, historique GMAO, symptômes)</li>
        <li><b>Formuler des hypothèses</b> (dossier technique, schémas)</li>
        <li><b>Tester</b> : du plus probable et du plus simple au moins probable</li>
        <li><b>Localiser</b> l'élément défaillant, <b>remédier</b></li>
        <li><b>Vérifier</b> le bon fonctionnement, <b>renseigner</b> l'historique</li></ol>`,
      quiz: [{ enonce: "On teste d'abord les hypothèses…", choix: ["Les plus probables et les plus simples", "Les plus coûteuses", "Au hasard"], bonne: 0 }, { enonce: "Après la remise en état, on…", choix: ["Vérifie et renseigne l'historique", "Ferme le dossier sans trace", "Démonte à nouveau"], bonne: 0 }]
    },
    {
      id: "bts2-adm-mesures", titre: "Mesures de diagnostic sur un moteur",
      recto: "Quelles mesures faire sur un moteur asynchrone suspect, et comment les interpréter ?",
      verso: `<ul><li><b>Isolement</b> : mégohmmètre 500 V continu ; <b>IP = R<sub>10 min</sub> / R<sub>1 min</sub></b> — &lt; 1 dangereux, 1 à 2 douteux, ≥ 2 correct</li>
        <li><b>Enroulements</b> : trois résistances égales. Entre bornes : étoile R<sub>mes</sub> = 2R ; triangle R<sub>mes</sub> = 2R/3</li>
        <li><b>Courants</b> : déséquilibre = écart max à la moyenne / moyenne</li></ul>
        <p class="astuce">Courant nul sur une phase + moteur qui ronfle = perte de phase.</p>`,
      quiz: [{ enonce: "IP = 3 :", choix: ["Isolement correct", "Isolement dangereux", "Moteur en court-circuit"], bonne: 0 }, { enonce: "Triangle, R<sub>mes</sub> = 2 Ω ⇒ R enroulement = …", choix: ["3 Ω", "1 Ω", "4 Ω"], bonne: 0 }]
    },
    {
      id: "bts2-adm-amdec", titre: "AMDEC et criticité",
      recto: "Comment calcule-t-on la criticité dans une AMDEC, et que signifie chaque note ?",
      verso: `<div class="formule">C = F × G × D</div>
        <ul><li><b>F</b> : fréquence d'apparition</li><li><b>G</b> : gravité des effets</li><li><b>D</b> : non-détection (élevée = difficile à détecter)</li></ul>
        <p>Au-dessus du <b>seuil</b> fixé par l'entreprise → actions correctives ou préventives, puis nouvelle cotation.</p>`,
      quiz: [{ enonce: "F = 2, G = 3, D = 4 : C = …", choix: ["24", "9", "12"], bonne: 0 }, { enonce: "D élevé signifie…", choix: ["Détection difficile", "Détection facile", "Défaillance rare"], bonne: 0 }]
    }
  ]
});
})();
