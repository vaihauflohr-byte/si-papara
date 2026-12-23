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
    { type: "qcm", fiche: "bts1-adm-types", enonce: `${D("maint", { k: 0 })}Un tuyau fuit : on pose du ruban pour relancer la production, <b>en attendant</b> la vraie réparation. C'est une maintenance…`, choix: ["Corrective palliative", "Corrective curative", "Préventive systématique", "Préventive conditionnelle"], bonne: 0, explication: "Palliative = provisoire ; curative = réparation durable." },
    { type: "qcm", fiche: "bts1-adm-types", enonce: `${D("maint", { k: 1 })}On remplace les roulements <b>toutes les 4 000 h</b>, quel que soit leur état. C'est une maintenance…`, choix: ["Préventive systématique", "Préventive conditionnelle", "Corrective curative", "Améliorative"], bonne: 0, explication: "Systématique = selon un échéancier (temps ou nombre d'unités d'usage)." },
    { type: "qcm", fiche: "bts1-adm-types", enonce: `${D("maint", { k: 2 })}On mesure les vibrations chaque mois, et on intervient <b>quand le seuil est dépassé</b>. C'est une maintenance…`, choix: ["Préventive conditionnelle", "Préventive systématique", "Corrective palliative", "Corrective curative"], bonne: 0, explication: "Conditionnelle = déclenchée par l'état mesuré. Si on extrapole l'évolution pour prévoir la date, elle devient prévisionnelle." },
    { type: "qcm", fiche: "bts1-adm-niveaux", enonce: `${D("marches", { L: ["l'opérateur règle,", "sans démonter"] })}Un réglage simple, prévu par le constructeur : l'opérateur le fait <b>sans démontage</b> ni outillage spécifique. Niveau de maintenance ?`, choix: ["Niveau 1", "Niveau 2", "Niveau 3", "Niveau 4"], bonne: 0, explication: "Niveau 1 : actions simples, sur place, par l'exploitant." },
    { type: "qcm", fiche: "bts1-adm-niveaux", enonce: `${D("marches", { outil: "mesure", L: ["un technicien trouve", "la panne et échange"] })}Un <b>technicien spécialisé</b> fait le diagnostic d'une panne, puis répare par échange de composants, avec l'outillage prévu. Niveau de maintenance ?`, choix: ["Niveau 3", "Niveau 1", "Niveau 2", "Niveau 5"], bonne: 0, explication: "Le diagnostic est la signature du niveau 3." },
    { type: "qcm", fiche: "bts1-adm-fiabilite", enonce: `${D("baignoire")}Sur la « courbe en baignoire », le taux de défaillance est constant pendant…`, choix: ["La période de maturité", "La période de jeunesse", "La période d'usure", "Aucune des trois périodes"], bonne: 0, explication: "Jeunesse : λ décroît ; maturité, ou vie utile : λ constant (loi exponentielle) ; usure : λ croît." }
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
    { type: "qcm", fiche: "bts2-adm-consignation", enonce: `${D("titre", { alt: "Un technicien va intervenir sur un départ", L: ["intervenir", "sur un départ :", "quel ordre ?"] })}Dans quel ordre se fait la consignation électrique (NF C 18-510) ?`, choix: ["Séparer → condamner → identifier → VAT → MALT-CC", "Identifier → VAT → séparer → condamner → MALT-CC", "Condamner → séparer → VAT → identifier → MALT-CC", "VAT → séparer → condamner → identifier → MALT-CC"], bonne: 0, explication: "La VAT se fait sur l'ouvrage identifié, après séparation et condamnation." },
    { type: "qcm", fiche: "bts2-adm-mesures", enonce: `${D("tri", { I3: ["I_1 : élevé", "I_2 : élevé", "I_3 = 0 A"], charge: { type: "moteur", L: ["il chauffe et ronfle"] } })}Moteur triphasé qui <b>chauffe et ronfle</b> : courant élevé sur deux phases, nul sur la troisième. Cause probable ?`, choix: ["Une phase manque : fusible fondu ou mauvais contact", "Le moteur est couplé en étoile au lieu du triangle", "La tension du réseau est trop forte sur les phases", "Le frein est resté serré et bloque le rotor"], bonne: 0, explication: "Fonctionnement en « monophasé » : le moteur perd du couple et surchauffe. Le thermique doit déclencher." },
    { type: "qcm", fiche: "bts2-adm-mesures", enonce: `${D("megohm", { lignes: ["circuit 230/400 V"], bas: "tension d'essai = ?" })}Tension d'essai du mégohmmètre pour un circuit <b>230/400 V</b> ?`, choix: ["500 V continu", "230 V alternatif", "50 V continu", "1 000 V alternatif"], bonne: 0, explication: "NF C 15-100 : 500 V continu pour les circuits jusqu'à 500 V (hors TBT)." },
    { type: "qcm", fiche: "bts2-adm-mesures", enonce: `${D("megohm", { lignes: ["index de polarisation", "IP = 0,9"], bas: "remettre en service ?" })}Index de polarisation mesuré : <b>0,9</b>. Décision ?`, choix: ["Ne pas remettre en service : nettoyer, sécher, remesurer", "Remettre en service : l'isolement est bon", "Remettre en service, avec un relais thermique neuf", "Inverser deux phases, puis refaire la mesure"], bonne: 0, explication: "IP < 1 : isolement dégradé (humidité, pollution), dangereux ; 1 à 2 : douteux ; ≥ 2 : correct." },
    { type: "qcm", fiche: "bts2-adm-demarche", enonce: `${D("titre", { alt: "Un technicien devant une machine en panne", L: ["machine en panne :", "par quoi", "commencer ?"] })}Face à une panne, quelle est la première étape du diagnostic ?`, choix: ["Constater, et questionner l'opérateur sur les symptômes", "Remplacer d'abord le composant qui coûte le plus cher", "Mesurer des tensions au hasard, jusqu'à trouver une anomalie", "Consigner la machine, puis démonter le moteur"], bonne: 0, explication: "On observe et on s'informe (opérateur, historique, symptômes) avant de formuler des hypothèses, puis on les vérifie par des mesures choisies." },
    { type: "qcm", fiche: "bts2-adm-amdec", enonce: `${D("amdec", { mode: "(un mode de défaillance)", F: "", G: "", D: "élevée", C: "", ici: "D" })}Dans une AMDEC, une note de <b>détection D élevée</b> signifie que la défaillance…`, choix: ["Est difficile à voir venir", "Est facile à voir venir", "Arrive très souvent", "A des effets très graves"], bonne: 0, explication: "D élevé = détection difficile avant les effets, donc criticité plus forte. Souvent : c'est F ; grave : c'est G." }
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
// ---------- Systèmes du labo : le Ciné 3S (BTS 1 et BTS 2, les deux options ; sous U51, avec la tuile de l'atelier schémas) ----------
// Inspiré des TP du constructeur (Specta-Simul), réécrit : les valeurs sont celles du Ciné 3S tel qu'il est redessiné dans
// l'atelier schémas (le programme du TSX 37, le folio), et des relevés faits au labo, arrondis.
SIP.definirModule({
  id: "bts-cine3s",
  sequence: "Systèmes du labo · Ciné 3S",
  niveaux: ["BTS1-STI", "BTS1-ADM", "BTS2-STI", "BTS2-ADM"],
  titre: "Le Ciné 3S du labo : mesures et réglages",
  description: "La température lue par l'automate, la régulation, le gradateur, l'extraction, les régimes de neutre, le désenfumage et le BAES.",
  nbQuestions: 10,
  questions: [
    // la mesure de température : sonde PT100, transmetteur 4-20 mA (−50 à +50 °C), entrée %IW3.0 du TSX 37 (0 à 10 000)
    { fiche: "cine3s-mesure", gen: (r) => { const t = r.pas(15, 32, 0.5), I = 4 + 0.16 * (t + 50); return { enonce: `${D("chaine", { blocs: [["sonde", "PT100"], ["transmetteur", "I = ? mA"]], entree: `θ = ${N(t)} °C`, sortie: "vers l'automate", bas: "−50 °C → 4 mA · +50 °C → 20 mA" })}Au Ciné 3S, le transmetteur de la sonde donne <b>4 mA à −50 °C</b> et <b>20 mA à +50 °C</b>, en proportion. Il fait <b>${N(t)} °C</b> dans la salle : quel courant envoie-t-il à l'automate ?`, reponse: I, unite: "mA",
      aide: `16 mA pour 100 °C : ${F("16", "100")} = 0,16 mA par °C, en partant de 4 mA à −50 °C. I = 4 + 0,16 × (θ + 50).`, explication: `I = 4 + 0,16 × (${N(t)} + 50) = 4 + 0,16 × ${N(t + 50)} = <b>${N(I)} mA</b>.` }; } },
    { fiche: "cine3s-mesure", gen: (r) => { const t = r.pas(16, 30, 0.5), n = 100 * (t + 50); return { enonce: `${D("chaine", { blocs: [["sonde", "PT100"], ["transmetteur", "4-20 mA"], ["TSX 37", "%IW3.0 = ?"]], entree: `θ = ${N(t)} °C`, sortie: "nombre lu", bas: "−50 °C → 0 · +50 °C → 10 000" })}L'entrée analogique %IW3.0 du TSX 37 lit <b>0 à 4 mA</b> (−50 °C) et <b>10 000 à 20 mA</b> (+50 °C). Il fait <b>${N(t)} °C</b> dans la salle : quel nombre l'automate lit-il ?`, reponse: n, unite: "", absolu: 10,
      aide: `De −50 à +50 °C, l'automate compte de 0 à 10 000 : 100 par °C, en partant de 0 à −50 °C. N = 100 × (θ + 50).`, explication: `N = 100 × (${N(t)} + 50) = 100 × ${N(t + 50)} = <b>${N(n)}</b>.` }; } },
    { fiche: "cine3s-mesure", gen: (r) => { const n = r.pas(6400, 8200, 5), t = n / 100 - 50; return { enonce: `${D("chaine", { blocs: [["sonde", "PT100"], ["transmetteur", "4-20 mA"], ["TSX 37", `%IW3.0 = ${N(n)}`]], entree: "θ = ? °C", sortie: "nombre lu", bas: "−50 °C → 0 · +50 °C → 10 000" })}Le programme du Ciné 3S lit <b>%IW3.0 = ${N(n)}</b> (0 à −50 °C, 10 000 à +50 °C). Quelle température fait-il dans la salle ?`, reponse: t, unite: "°C", absolu: 0.06,
      aide: `100 par °C, et 0 à −50 °C : θ = ${F("N", "100")} − 50. Le programme fait la même chose en dixièmes de °C : TEMP := MESURE / 10 − 500.`, explication: `θ = ${F(N(n), "100")} − 50 = ${N(n / 100)} − 50 = <b>${N(t)} °C</b> (TEMP = ${N(n / 10 - 500)} dixièmes de °C).` }; } },
    // la régulation : le chauffage TOR à hystérésis, l'extraction PV ↔ GV, le soufflage
    { fiche: "cine3s-regulation", gen: (r) => { const C = r.int(19, 24), h = r.pick([3, 4, 5, 8, 10]); return { enonce: `${D("boucle", { E: `consigne ${C} °C`, blocs: [["automate", "TOR"], ["chauffage", "R1 à R3"], ["salle"]], S: "θ salle", retour: ["sonde", "PT100"], L: [`hystérésis : ${h} dixièmes de °C`] })}Au pupitre du Ciné 3S : <b>consigne ${C} °C</b>, <b>hystérésis ${h}</b> (en dixièmes de °C). S7 sur AUTO : le chauffage s'arrête à la consigne. Au-dessous de quelle température repart-il ?`, reponse: C - h / 10, unite: "°C", absolu: 0.04,
      aide: `L'hystérésis est en dixièmes de °C : ${h} dixièmes = ${N(h / 10)} °C. Le chauffage repart sous la consigne moins l'hystérésis.`, explication: `${C} − ${N(h / 10)} = <b>${N(C - h / 10)} °C</b>. Dans le programme, en dixièmes : SEUIL_CH := CONS10 − HYST = ${C * 10} − ${h} = ${C * 10 - h}.` }; } },
    { fiche: "cine3s-regulation", gen: (r) => { const C = r.int(19, 24), e = r.pick([5, 10, 15, 20]), gv = r.pick([true, false]), v = gv ? C + e / 10 : C - e / 10; return { enonce: `${D("boucle", { E: `consigne ${C} °C`, blocs: [["automate", "PV ou GV"], ["extraction", "M1"], ["salle"]], S: "θ salle", retour: ["sonde", "PT100"], L: [`écart : ${e} dixièmes de °C`] })}S10 sur AUTO : l'extraction tourne en petite vitesse ; elle passe en grande vitesse au-dessus de la consigne plus l'écart, et revient en petite vitesse sous la consigne moins l'écart. <b>Consigne ${C} °C</b>, <b>écart ${e}</b> (dixièmes de °C). ${gv ? "À quelle température passe-t-elle en grande vitesse ?" : "Elle tourne en grande vitesse : à quelle température revient-elle en petite vitesse ?"}`, reponse: v, unite: "°C", absolu: 0.04,
      aide: `L'écart est en dixièmes de °C : ${e} dixièmes = ${N(e / 10)} °C. ${gv ? "La GV : au-dessus de la consigne plus l'écart." : "Le retour en PV : sous la consigne moins l'écart."}`, explication: `${C} ${gv ? "+" : "−"} ${N(e / 10)} = <b>${N(v)} °C</b>. Entre les deux seuils, la vitesse ne change pas : c'est ce qui évite de passer de PV à GV sans arrêt.` }; } },
    { fiche: "cine3s-regulation", gen: (r) => { const d = r.pick([5, 8, 10]), t0 = r.int(15, 18), dt = r.pas(480, 660, 6), v = d / (dt / 3600); return { enonce: `${D("chaine", { blocs: [["chauffage", "≈ 600 W"], ["salle", `${t0} → ${t0 + d} °C`]], entree: "énergie", sortie: "v = ? °C/h", bas: `Δt = ${N(dt)} s` })}Au labo, chauffage seul (environ 600 W) : la salle passe de <b>${t0} °C</b> à <b>${t0 + d} °C</b> en <b>${N(dt)} s</b>. Vitesse de montée de la température, en °C par heure ?`, reponse: v, unite: "°C/h",
      aide: `Vitesse = ${F("Δθ", "Δt")}, avec Δt en heures : ${F("Δt en s", "3 600")}.`, explication: `Δθ = ${d} °C ; Δt = ${F(N(dt), "3 600")} = ${N(dt / 3600)} h ; v = ${F(d, N(dt / 3600))} = <b>${N(v)} °C/h</b>.` }; } },
    { type: "qcm", fiche: "cine3s-regulation", enonce: `${D("oscille", { c: "21 °C", h: "21,5 °C", b: "21,1 °C", t: "8 min" })}Relevé au labo, S7 sur AUTO, consigne <b>21 °C</b> : la température de la salle monte et descend sans arrêt. Pourquoi ?`, choix: ["Le chauffage marche en tout ou rien : à pleine puissance, ou pas du tout", "La sonde PT100 est usée : une sonde neuve donnerait une ligne droite", "Le gradateur des rampes perturbe la mesure de la température", "Le chauffage est proportionnel : il cherche sa consigne sans la trouver"], bonne: 0, explication: "Une régulation tout ou rien donne toujours une oscillation près de la consigne. Son amplitude dépend de l'hystérésis et de l'inertie de la salle : après l'arrêt, les résistances encore chaudes font monter un peu la température." },
    { type: "qcm", fiche: "cine3s-regulation", enonce: `${D("gaine", { q: "encore 5 s : pourquoi ?" })}Le chauffage s'arrête. Pourquoi le soufflage (M2) tourne-t-il encore <b>5 s</b> ?`, choix: ["Pour évacuer la chaleur des résistances, qui sont dans sa gaine", "Pour mesurer la température moyenne de l'air de la salle", "Pour que la régulation garde le même réglage d'hystérésis", "Pour désenfumer la salle avant la prochaine séance"], bonne: 0, explication: "Sans air, la chaleur resterait sur les résistances, qui surchaufferaient. Le programme garde KM6 (le soufflage) 5 s après KM2 (le chauffage) : TOF(POST_VENTIL, CHAUFFE, T#5S)." },
    // l'éclairage : le gradateur GR1 des rampes latérales, commandé en 0-10 V par %QW0.10 ; l'éclairage fixe KM3
    { fiche: "cine3s-eclairage", gen: (r) => { const p = r.pick([50, 100, 200, 250]), T = r.pick([0.1, 0.2, 0.5]), d = 10000 / p * T; return { enonce: `${D("formule", { f: "%QW0.10 = GRAD / 1000 (en volts)", L: [`GRAD : de 0 à 10 000, + ${p} tous les ${N(T)} s`, "durée de 0 à 10 V = ?"] })}Dans le programme du Ciné 3S, GRAD va de 0 à 10 000 : il gagne <b>${p}</b> tous les <b>${N(T)} s</b>, et le gradateur reçoit GRAD / 1000 volts. Combien de temps les rampes mettent-elles pour passer de 0 à 10 V ?`, reponse: d, unite: "s",
      aide: `Le nombre de pas : ${F("10 000", p)} ; chaque pas dure ${N(T)} s.`, explication: `${F("10 000", p)} = ${N(10000 / p)} pas de ${N(T)} s : <b>${N(d)} s</b>. Le vrai programme : 100 tous les 0,1 s, 10 s.` }; } },
    { type: "qcm", fiche: "cine3s-eclairage", enonce: `${D("releve3", { P: [[1, 60], [5, 160], [9.5, 230]], Xm: 10, Ym: 250, x: "commande du gradateur", y: "tension aux lampes" })}Relevé au labo : la tension aux lampes, selon la commande du gradateur. Que montre-t-il ?`, choix: ["La tension aux lampes ne suit pas la commande en proportion", "La tension aux lampes est proportionnelle à la commande", "Le gradateur abaisse la tension avec un transformateur", "Les lampes reçoivent un courant continu, réglable par la commande"], bonne: 0, explication: "À 5 V, la moitié de la commande, les lampes ont déjà 160 V sur 230. Le gradateur découpe chaque alternance : la tension efficace n'est pas proportionnelle à l'angle de conduction. L'éclairement, lui, monte surtout dans la seconde moitié de la course." },
    { type: "qcm", fiche: "cine3s-eclairage", enonce: `${D("decoupe", { a: 0.45 })}Voici la tension aux bornes des rampes latérales. Comment le gradateur GR1 fait-il varier la lumière ?`, choix: ["Il ne laisse passer qu'une partie de chaque alternance", "Il abaisse la tension du secteur avec un transformateur", "Il change la fréquence du courant envoyé aux lampes", "Il branche les lampes en série, puis en parallèle"], bonne: 0, explication: "Un gradateur (triac ou thyristors) retarde l'amorçage dans chaque alternance : plus il conduit tôt, plus la lampe reçoit de puissance. Sa commande 0-10 V règle cet instant ; à 10 V, il conduit presque toute l'alternance." },
    { type: "qcm", fiche: "cine3s-eclairage", enonce: `${D("eclSalle", { r: "rampes latérales E4, E5", f: "E1, E2 : quand ?" })}En mode manuel, on appuie sur <b>S5</b>. Quand l'éclairage fixe (KM3 : E1, E2) s'allume-t-il ?`, choix: ["Quand les rampes latérales sont à pleine lumière", "Dès l'appui sur S5, avant les rampes latérales", "Au début du spectacle, sur l'ordre de l'automate", "Quand la salle atteint la consigne de température"], bonne: 0, explication: "S5 lance la montée des rampes (10 s) ; à fond, KM3 colle. S6 fait retomber KM3 tout de suite, puis les rampes descendent peu à peu (10 s)." },
    // l'extraction : le moteur Dahlander, PV (KM4) et GV (KM5 + KM51) ; les mesures faites au labo
    { fiche: "cine3s-extraction", gen: (r) => { const U = r.pick([400, 410, 418]), I = r.pas(0.5, 0.6, 0.01), P = r.pas(110, 135, 1), k = P / (Math.sqrt(3) * U * I); return { enonce: `${D("tri", { U: `U = ${U} V`, I: `I = ${N(I)} A`, charge: { type: "moteur", L: [`P = ${P} W`, "cos φ = ?"] } })}Mesures sur l'extraction M1 du Ciné 3S, en petite vitesse : <b>U = ${U} V</b>, <b>I = ${N(I)} A</b>, <b>P = ${P} W</b>. Facteur de puissance ?`, reponse: k, unite: "", absolu: 0.01,
      aide: `En triphasé : P = √3 × U × I × cos φ, donc cos φ = ${F("P", "√3 × U × I")}.`, explication: `cos φ = ${F(P, `1,732 × ${U} × ${N(I)}`)} = ${F(P, N(Math.sqrt(3) * U * I))} = <b>${N(k, 3)}</b> : très faible. Le moteur tourne presque à vide (il est surdimensionné pour ce ventilateur) : son courant est surtout magnétisant.` }; } },
    { type: "qcm", fiche: "cine3s-extraction", enonce: `${D("dahlander", {})}L'extraction est un moteur Dahlander. En grande vitesse, KM5 alimente 2U, 2V et 2W. Que fait <b>KM51</b> ?`, choix: ["Il relie 1U, 1V et 1W entre elles : c'est le point étoile", "Il inverse deux phases pour changer le sens de rotation", "Il couple le moteur en étoile, le temps du démarrage", "Il court-circuite le relais thermique au démarrage"], bonne: 0, explication: "Petite vitesse : le réseau sur 1U 1V 1W (triangle). Grande vitesse : le réseau sur 2U 2V 2W, et 1U 1V 1W reliées par KM51 (double étoile). KM51 21-22 empêche aussi KM4 de coller en même temps." },
    { type: "qcm", fiche: "cine3s-extraction", enonce: `${D("deuxVit", { a: ["petite vitesse", "0,54 A"], b: ["grande vitesse", "0,41 A"] })}Relevé au labo sur l'extraction. Pourquoi y a-t-il plus de courant en petite vitesse ?`, choix: ["Le moteur, presque à vide, absorbe surtout un courant magnétisant", "Le relais thermique de la petite vitesse est réglé trop haut", "La petite vitesse est alimentée en 230 V au lieu de 400 V", "Il manque une phase quand le moteur est en grande vitesse"], bonne: 0, explication: "Presque à vide, un moteur asynchrone absorbe surtout son courant magnétisant : la puissance active reste faible (environ 120 W ici), le facteur de puissance aussi (environ 0,3). Le moteur est surdimensionné pour ce ventilateur." },
    // la sécurité : régimes de neutre, désenfumage, BAES et télécommande, consignation
    { type: "qcm", fiche: "cine3s-securite", enonce: `${D("ilot", {})}Au Ciné 3S, quel est le schéma de liaison à la terre de l'extraction et du soufflage ?`, choix: ["IT : l'îlot est isolé de la terre, et le CPI le surveille", "TT : le neutre et les masses ont chacun leur prise de terre", "TN-S : le neutre et la protection sont deux conducteurs séparés", "TN-C : le neutre et la protection sont un seul conducteur"], bonne: 0, explication: "TR2 (400 V / 400 V) sépare la ventilation du réseau TT : au premier défaut d'isolement, rien ne coupe, la salle reste ventilée ; le CPI allume H13 pour qu'on cherche le défaut." },
    { type: "qcm", fiche: "cine3s-securite", enonce: `${D("fumees", { L: ["KM1 ouvert,", "mais l'extraction", "tourne : par où ?"] })}Au désenfumage (déclencheur DM), KM1 retombe. Comment l'extraction tourne-t-elle quand même en grande vitesse ?`, choix: ["KMDEF l'alimente directement par le réseau TT, sans l'îlot IT", "L'automate la relance en petite vitesse avec le contacteur KM4", "La batterie du bloc de secours alimente le moteur d'extraction", "Elle ne tourne pas : au désenfumage, tout s'arrête dans la salle"], bonne: 0, explication: "KMDEF, protégé par Q11, ne peut coller que si KM1 est retombé (KM1 21-22 dans sa chaîne) ; KM51 fait le point étoile. L'extraction évacue les fumées en grande vitesse." },
    { type: "qcm", fiche: "cine3s-securite", enonce: `${D("magSeul", { n: "Q11", L: ["pas de relais", "thermique"] })}Q11 protège l'extraction pendant le désenfumage. Pourquoi est-ce un disjoncteur <b>magnétique seul</b>, sans thermique ?`, choix: ["Pour ne pas arrêter le désenfumage sur une surcharge", "Pour protéger les personnes contre les contacts indirects", "Pour que le moteur démarre plus vite en grande vitesse", "Pour que le désenfumage s'arrête dès que le moteur chauffe"], bonne: 0, explication: "Au désenfumage, l'extraction doit tourner jusqu'au bout, même si elle chauffe : on préfère perdre le moteur qu'arrêter l'évacuation des fumées. La protection contre les courts-circuits, elle, reste." },
    { fiche: "cine3s-securite", gen: (r) => { const C = r.pick([1.6, 2, 4, 6]), n = r.pick([1, 2]), I = r.pick([0.5, 0.8, 1]), t = C / (n * I); return { enonce: `${D("autonomie", { E: `${N(C)} Ah`, nom: "le BAES", P: `${n > 1 ? n + " × " : ""}${N(I)} A`, t: "t = ? h" })}Le secteur coupé, le BAES allume <b>${n} lampe${n > 1 ? "s" : ""} de sécurité de ${N(I)} A</b> sur sa batterie de <b>${N(C)} Ah</b>. Autonomie théorique, en heures ?`, reponse: t, unite: "h",
      aide: `Le courant total : ${n} × ${N(I)} A. Puis t = ${F("capacité (Ah)", "courant (A)")}.`, explication: `I = ${n} × ${N(I)} = ${N(n * I)} A ; t = ${F(N(C) + " Ah", N(n * I) + " A")} = <b>${N(t)} h</b>, sans compter l'électronique du bloc : le fabricant annonce moins (sa marge de sécurité).` }; } },
    { type: "qcm", fiche: "cine3s-securite", enonce: `${D("baes", { on: 1, L: ["au désenfumage,", "E3 s'allume", "pourquoi ?"] })}Au désenfumage, le bloc de secours (BAES) E3 s'allume. Pourquoi ?`, choix: ["KM1 est retombé : sans secteur, il passe sur sa batterie", "L'automate allume ses lampes avec une de ses sorties", "La télécommande l'allume à chaque désenfumage de la salle", "Le déclencheur DM lui envoie directement une tension"], bonne: 0, explication: "Un BAES surveille son alimentation, prise ici après KM1 : sans secteur, il bascule sur sa batterie et allume ses lampes « S » (sécurité)." },
    { type: "qcm", fiche: "cine3s-securite", enonce: `${D("baes", { tele: 1, L: ["salle fermée", "secteur coupé"] })}La salle est fermée, le secteur coupé. À quoi sert le bouton <b>EXTINCTION</b> de la télécommande des BAES ?`, choix: ["À les mettre au repos, pour garder leur batterie chargée", "À les couper définitivement, avant de les remplacer", "À vérifier que leurs lampes de sécurité fonctionnent", "À recharger leurs batteries plus vite que d'habitude"], bonne: 0, explication: "La télécommande, alimentée avant KM1 et avec sa propre réserve, envoie un ordre aux blocs : EXTINCTION les met au repos, ALLUMAGE les rallume. Leur batterie sera prête pour une coupure pendant l'ouverture." },
    { type: "qcm", fiche: "cine3s-securite", enonce: `${D("titre", { alt: "Un technicien doit changer la batterie du bloc de secours E3, alimenté par Q3", L: ["batterie de E3", "alimenté par Q3", "dans quel ordre ?"] })}Il faut changer la batterie du BAES E3, alimenté par Q3. Dans quel ordre ?`, choix: ["Ouvrir Q3, le cadenasser, identifier, vérifier l'absence de tension", "Vérifier l'absence de tension, ouvrir Q3, puis le cadenasser", "Couper KM1 avec S3, puis débrancher la batterie du bloc", "Débrancher la batterie, ouvrir Q3, vérifier l'absence de tension"], bonne: 0, explication: "Séparer, condamner, identifier, vérifier l'absence de tension aux bornes du BAES. Un contacteur comme KM1 n'est pas un organe de séparation : il peut se refermer." }
  ],
  fiches: [
    {
      id: "cine3s-mesure", titre: "Ciné 3S : la température lue par l'automate",
      recto: "Comment l'automate du Ciné 3S connaît-il la température de la salle ?",
      verso: `<p>Une <b>sonde PT100</b> (sa résistance augmente avec la température) et son <b>transmetteur</b>, qui en fait un courant <b>4-20 mA</b> :</p>
        <ul><li>−50 °C → 4 mA ; +50 °C → 20 mA : <b>I = 4 + 0,16 × (θ + 50)</b> (mA)</li>
        <li>l'entrée analogique <b>%IW3.0</b> du TSX 37 lit 0 à 4 mA, 10 000 à 20 mA : <b>N = 100 × (θ + 50)</b></li>
        <li>le programme en tire la température en dixièmes de °C : <b>TEMP := MESURE / 10 − 500</b></li></ul>
        <p class="astuce">4 mA au bas de l'échelle (le « zéro vivant ») : un fil coupé donne 0 mA, une valeur impossible qu'on repère tout de suite (le pupitre affiche alors −75 °C).</p>`,
      quiz: [{ enonce: "Il fait 20 °C : %IW3.0 lit…", choix: ["7 000", "2 000", "5 000"], bonne: 0 }, { enonce: "Le transmetteur envoie 12 mA : il fait…", choix: ["0 °C", "12 °C", "−25 °C"], bonne: 0 }]
    },
    {
      id: "cine3s-regulation", titre: "Ciné 3S : chauffage et extraction en automatique",
      recto: "Sur AUTO, quand le chauffage et l'extraction changent-ils d'état ?",
      verso: `<p>Les réglages du pupitre : la <b>consigne</b> (°C), l'<b>hystérésis</b> et l'<b>écart</b> (en dixièmes de °C).</p>
        <ul><li><b>Chauffage</b> (S7 sur AUTO) : il repart sous <b>consigne − hystérésis</b>, s'arrête à la <b>consigne</b> ; le soufflage tourne avec lui, et 5 s de plus pour refroidir les résistances</li>
        <li><b>Extraction</b> (S10 sur AUTO) : <b>GV</b> au-dessus de <b>consigne + écart</b>, retour en <b>PV</b> sous <b>consigne − écart</b></li></ul>
        <p>Une régulation <b>tout ou rien</b> : la température oscille autour de la consigne (quelques dixièmes de °C, quelques minutes de période).</p>`,
      quiz: [{ enonce: "Consigne 21 °C, hystérésis 5 : le chauffage repart sous…", choix: ["20,5 °C", "16 °C", "21,5 °C"], bonne: 0 }, { enonce: "Le soufflage s'arrête…", choix: ["5 s après le chauffage", "En même temps que le chauffage", "Jamais"], bonne: 0 }]
    },
    {
      id: "cine3s-eclairage", titre: "Ciné 3S : le gradateur des rampes",
      recto: "Comment s'allume la salle du Ciné 3S ?",
      verso: `<ul><li><b>S5</b> : les rampes latérales E4, E5 montent peu à peu ; le gradateur <b>GR1</b> reçoit 0 à 10 V de la sortie analogique <b>%QW0.10</b> (GRAD / 1000, GRAD de 0 à 10 000 en 10 s)</li>
        <li>à fond (10 V) : l'éclairage fixe <b>KM3</b> (E1, E2) ; <b>H8</b> tant qu'une lampe est allumée</li>
        <li><b>S6</b> : le fixe s'éteint tout de suite, puis les rampes descendent en 10 s ; l'arrêt d'urgence ou le désenfumage éteignent tout</li></ul>
        <p>Le gradateur ne laisse passer qu'une partie de chaque alternance : la tension aux lampes, et l'éclairement, ne suivent pas la commande en proportion.</p>`,
      quiz: [{ enonce: "Le gradateur reçoit sa commande de…", choix: ["La sortie analogique %QW0.10", "Un bouton du pupitre directement", "La sonde PT100"], bonne: 0 }, { enonce: "Le fixe s'allume…", choix: ["Quand les rampes sont à fond", "Dès S5", "Avec S6"], bonne: 0 }]
    },
    {
      id: "cine3s-extraction", titre: "Ciné 3S : l'extraction deux vitesses",
      recto: "Comment l'extraction du Ciné 3S passe-t-elle de petite à grande vitesse ?",
      verso: `<p>M1 est un moteur <b>Dahlander</b> (un seul bobinage) :</p>
        <ul><li><b>PV</b> : KM4 alimente 1U 1V 1W (triangle)</li>
        <li><b>GV</b> : KM5 alimente 2U 2V 2W, <b>KM51</b> relie 1U 1V 1W (double étoile)</li>
        <li>verrouillages : KM51 21-22 dans la chaîne de KM4 ; F1, F2 : les relais thermiques ; IP1 : l'interrupteur de proximité</li></ul>
        <p class="astuce">Relevé au labo : en PV, environ 0,5 A et 120 W, facteur de puissance vers 0,3 : le moteur tourne presque à vide.</p>`,
      quiz: [{ enonce: "En GV, KM51…", choix: ["Relie 1U, 1V, 1W", "Inverse deux phases", "Alimente 1U, 1V, 1W"], bonne: 0 }, { enonce: "cos φ = P / (√3 U I) avec P = 120 W, U = 400 V, I = 0,5 A :", choix: ["≈ 0,35", "≈ 0,9", "≈ 0,05"], bonne: 0 }]
    },
    {
      id: "cine3s-securite", titre: "Ciné 3S : neutre, désenfumage, BAES",
      recto: "Que se passe-t-il au Ciné 3S en cas d'incendie, et comment la salle est-elle protégée ?",
      verso: `<ul><li><b>Régimes de neutre</b> : chauffage et éclairage en <b>TT</b> ; extraction et soufflage dans un îlot <b>IT</b> (transformateur de séparation TR2, contrôleur d'isolement CPI → H13)</li>
        <li><b>Désenfumage</b> : DM fait retomber KM1 ; KA3 prévient l'automate (%I0.13) ; KMDEF alimente la GV de l'extraction par <b>Q11</b> (magnétique seul) depuis le réseau TT ; H3 et le diffuseur sonore H4</li>
        <li><b>BAES</b> E3 (après KM1) : sans secteur, ses lampes de sécurité s'allument sur sa batterie ; autonomie = capacité / courant. La <b>télécommande</b> (avant KM1) les met au repos ou les rallume</li>
        <li><b>Consignation</b> (sur Q3) : séparer, condamner, identifier, VAT</li></ul>`,
      quiz: [{ enonce: "Au premier défaut d'isolement dans l'îlot IT…", choix: ["Rien ne coupe, le CPI le signale", "Q0 déclenche", "KM1 retombe"], bonne: 0 }, { enonce: "Q11 est…", choix: ["Un disjoncteur magnétique seul", "Un interrupteur différentiel", "Un relais thermique"], bonne: 0 }]
    }
  ]
});
})();
