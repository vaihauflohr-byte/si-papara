/* ===================== BTS 2 — tronc commun (STI + ADM) =====================
   Modules propres à chaque option : bts-sti.js et bts-adm.js. */
(function () {
  // Écritures courtes. D("nom", …) rend le dessin de assets/dessins.js, ou "" s'il n'est pas chargé (vieille page gardée en mémoire).
  const N = SIP.nb, F = SIP.frac || ((n, d) => n + " / " + d), D = SIP.des || (() => "");
SIP.definirModule({
  id: "bts2-tri",
  sequence: "Tronc commun · Électrotechnique",
  niveaux: ["BTS2-STI", "BTS2-ADM"],
  titre: "Réseaux triphasés équilibrés",
  description: "Tensions simples et composées, couplages, puissances, méthode des deux wattmètres.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts2-tr-tensions", gen: (r) => { const U = r.pick([230, 380, 400, 690]); return { enonce: `${D("tri", { U: `U = ${U} V`, V: "V = ?" })}Réseau triphasé de tension composée (entre deux phases) <b>U = ${U} V</b>. Tension simple V (entre une phase et le neutre) ?`, reponse: U / Math.sqrt(3), unite: "V",
      aide: `La tension simple est √3 fois plus petite que la tension composée : V = ${F("U", "√3")}.`, explication: `V = ${F("U", "√3")} = ${F(U, "1,732")} = <b>${N(U / Math.sqrt(3))} V</b>.` }; } },
    { fiche: "bts2-tr-puissances", gen: (r) => { const U = 400, I = r.pas(5, 60, 1), c = r.pick([0.75, 0.8, 0.82, 0.85, 0.88]); const P = Math.sqrt(3) * U * I * c; return { enonce: `${D("tri", { U: "U = 400 V", I: `I = ${N(I)} A`, charge: { type: "boite", L: ["récepteur", "équilibré", `cos φ = ${N(c)}`] } })}Récepteur triphasé équilibré sous <b>U = 400 V</b>, courant en ligne <b>I = ${N(I)} A</b>, <b>cos φ = ${N(c)}</b>. Puissance active, en <b>kW</b> ?`, reponse: P / 1000, unite: "kW",
      aide: "P = √3 × U × I × cos φ donne des watts : divise par 1 000 pour l'avoir en kW.", explication: `P = √3 × U × I × cos φ = 1,732 × 400 × ${N(I)} × ${N(c)} = ${N(P)} W = <b>${N(P / 1000)} kW</b>.` }; } },
    { fiche: "bts2-tr-puissances", gen: (r) => { const P = r.pick([5.5, 7.5, 11, 15, 22]) * 1000, c = r.pick([0.8, 0.85, 0.86]), eta = r.pick([0.85, 0.88, 0.9]); const Pa = P / eta; const I = Pa / (Math.sqrt(3) * 400 * c); return { enonce: `${D("tri", { U: "U = 400 V", I: "I = ?", charge: { type: "moteur", L: [`P_u = ${N(P / 1000)} kW · η = ${N(eta * 100)} %`, `cos φ = ${N(c)}`] } })}Moteur triphasé : <b>P<sub>u</sub> = ${N(P / 1000)} kW</b>, <b>η = ${N(eta * 100)} %</b>, <b>cos φ = ${N(c)}</b>, réseau <b>400 V</b>. Courant en ligne ?`, reponse: I, unite: "A",
      aide: `Deux étapes : <b>1.</b> la puissance absorbée P<sub>a</sub> = ${F("P<sub>u</sub>", "η")}, avec P<sub>u</sub> en watts et η en nombre (${N(eta * 100)} % = ${N(eta)}). <b>2.</b> I = ${F("P<sub>a</sub>", "√3 × U × cos φ")}.`,
      explication: `P<sub>a</sub> = ${F("P<sub>u</sub>", "η")} = ${F(N(P), N(eta))} = ${N(Pa)} W ; I = ${F("P<sub>a</sub>", "√3 × U × cos φ")} = ${F(N(Pa), `1,732 × 400 × ${N(c)}`)} = <b>${N(I)} A</b>.` }; } },
    { fiche: "bts2-tr-couplage", gen: (r) => { const I = r.pas(10, 50, 1); return { enonce: `${D("tri", { I: `I = ${N(I)} A`, charge: { type: "triangle", J: "J = ?" } })}Récepteur couplé en <b>triangle</b>, courant en ligne <b>I = ${N(I)} A</b>. Courant J dans chaque enroulement ?`, reponse: I / Math.sqrt(3), unite: "A",
      aide: `En triangle, le courant d'un enroulement est √3 fois plus petit que le courant en ligne : J = ${F("I", "√3")}.`, explication: `En triangle, J = ${F("I", "√3")} = ${F(N(I), "1,732")} = <b>${N(I / Math.sqrt(3))} A</b>.` }; } },
    { fiche: "bts2-tr-puissances", gen: (r) => { const P1 = r.pick([2000, 3000, 4000, 5000]), P2 = r.pick([500, 1000, 1500]); return { enonce: `${D("tri", { W: [`P_1 = ${N(P1)} W`, `P_2 = ${N(P2)} W`], charge: { type: "boite", L: ["récepteur", "équilibré", "Q = ?"] } })}Méthode des deux wattmètres : <b>P<sub>1</sub> = ${N(P1)} W</b>, <b>P<sub>2</sub> = ${N(P2)} W</b>. Puissance réactive absorbée ?`, reponse: Math.sqrt(3) * (P1 - P2), unite: "var",
      aide: "Méthode des deux wattmètres : P = P<sub>1</sub> + P<sub>2</sub> et Q = √3 × (P<sub>1</sub> − P<sub>2</sub>).", explication: `Q = √3 × (P<sub>1</sub> − P<sub>2</sub>) = 1,732 × ${N(P1 - P2)} = <b>${N(Math.sqrt(3) * (P1 - P2))} var</b> (et P = P<sub>1</sub> + P<sub>2</sub> = ${N(P1 + P2)} W).` }; } },
    { fiche: "bts2-tr-puissances", gen: (r) => { const R = r.pick([10, 20, 40, 50]); const V = 400 / Math.sqrt(3); return { enonce: `${D("tri", { U: "U = 400 V", charge: { type: "etoile", R: `R = ${R} Ω` } })}Trois résistances de <b>${R} Ω</b> couplées en <b>étoile</b> sur un réseau <b>400 V</b>. Puissance totale ?`, reponse: 3 * V * V / R, unite: "W",
      aide: `Deux étapes : <b>1.</b> en étoile, chaque résistance est sous la tension simple V = ${F("U", "√3")}. <b>2.</b> P = 3 × ${F("V²", "R")}.`, explication: `Chaque résistance est sous V = ${F(400, "√3")} = 231 V : P = 3 × ${F("V²", "R")} = 3 × ${F("231²", R)} = <b>${N(3 * V * V / R)} W</b>. (En triangle : 3 fois plus.)` }; } },
    { type: "qcm", fiche: "bts2-tr-couplage", enonce: `${D("plaque", { cases: [["V", "230 / 400"], ["couplage", "Δ / Y"], ["Hz", "50"]] })}Plaque moteur <b>230 V / 400 V</b>, réseau <b>400 V</b> entre phases. Couplage ?`, choix: ["Étoile", "Triangle", "Étoile-triangle obligatoire", "Impossible"], bonne: 0, explication: `La première tension de la plaque est celle que supporte un enroulement : 230 V. En étoile, il reçoit V = ${F(400, "√3")} = 230 V ✓.` },
    { type: "qcm", fiche: "bts2-tr-couplage", enonce: `${D("plaque", { cases: [["V", "400 / 690"], ["couplage", "Δ / Y"], ["Hz", "50"]] })}Plaque moteur <b>400 V / 690 V</b>, réseau <b>400 V</b> entre phases. Couplage ?`, choix: ["Triangle", "Étoile", "Au choix", "Impossible"], bonne: 0, explication: "Chaque enroulement supporte 400 V : en triangle il reçoit U = 400 V ✓. Ce moteur permet un démarrage étoile-triangle." },
    { type: "qcm", fiche: "bts2-tr-tensions", enonce: `${D("fresnel")}Déphasage entre deux tensions simples successives d'un réseau triphasé équilibré :`, choix: ["120°", "90°", "60°", "180°"], bonne: 0, explication: `Un tour complet (360°) partagé en trois : ${F("360°", "3")} = 120°, soit ${F("2π", "3")} rad.` }
  ],
  fiches: [
    {
      id: "bts2-tr-tensions", titre: "Tensions simples et composées",
      recto: "Relation entre U et V, et leurs définitions ?",
      verso: `<div class="formule">U = √3 × V</div><ul><li><b>V</b> : tension simple, entre phase et neutre (230 V)</li><li><b>U</b> : tension composée, entre deux phases (400 V)</li></ul><p>Tensions déphasées de <b>120°</b>, ordre direct 1-2-3.</p>`,
      quiz: [{ enonce: "U = 400 V ⇒ V ≈ …", choix: ["230 V", "690 V", "133 V"], bonne: 0 }, { enonce: "V se mesure entre…", choix: ["Phase et neutre", "Deux phases", "Phase et terre du moteur"], bonne: 0 }]
    },
    {
      id: "bts2-tr-couplage", titre: "Étoile ou triangle ?",
      recto: "Règle de choix du couplage à partir de la plaque signalétique ?",
      verso: `<p>La <b>petite</b> tension de la plaque = tension que supporte un enroulement.</p><ul><li>Si elle vaut <b>V</b> du réseau → <b>étoile</b> (J = I)</li><li>Si elle vaut <b>U</b> du réseau → <b>triangle</b> (J = I/√3)</li></ul><p class="astuce">230/400 V sur 400 V → Y. &nbsp;400/690 V sur 400 V → Δ.</p>`,
      quiz: [{ enonce: "230/400 V sur réseau 400 V :", choix: ["Étoile", "Triangle", "Impossible"], bonne: 0 }, { enonce: "En triangle, J = …", choix: ["I / √3", "I", "√3 · I"], bonne: 0 }]
    },
    {
      id: "bts2-tr-puissances", titre: "Puissances en triphasé",
      recto: "Formules de P, Q, S en triphasé équilibré et méthode des deux wattmètres ?",
      verso: `<div class="formule">P = √3·U·I·cos φ &nbsp;·&nbsp; Q = √3·U·I·sin φ &nbsp;·&nbsp; S = √3·U·I</div><p>Valables <b>quel que soit le couplage</b> (U et I en ligne).</p><div class="formule">2 wattmètres : P = P<sub>1</sub> + P<sub>2</sub> &nbsp;·&nbsp; Q = √3·(P<sub>1</sub> − P<sub>2</sub>)</div>`,
      quiz: [{ enonce: "P<sub>1</sub> = 3 kW, P<sub>2</sub> = 1 kW : P = …", choix: ["4 kW", "2 kW", "3,46 kW"], bonne: 0 }, { enonce: "P = √3·U·I·cos φ dépend-il du couplage ?", choix: ["Non", "Oui, seulement en étoile", "Oui, seulement en triangle"], bonne: 0 }]
    }
  ]
});

SIP.definirModule({
  id: "bts2-mas",
  sequence: "Tronc commun · Électrotechnique",
  niveaux: ["BTS2-STI", "BTS2-ADM"],
  titre: "Moteur asynchrone triphasé",
  description: "Vitesse de synchronisme, glissement, bilan de puissances, couple.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts2-ma-vitesse", gen: (r) => { const f = r.pick([50, 60]), p = r.pick([1, 2, 3, 4]); return { enonce: `${D("stator", { poles: 2 * p, f: `f = ${f} Hz`, ns: "n_s = ? tr/min" })}Moteur asynchrone à <b>${2 * p} pôles</b> alimenté en <b>${f} Hz</b>. Vitesse de synchronisme, en tr/min ?`, reponse: 60 * f / p, unite: "tr/min",
      aide: `Deux étapes : <b>1.</b> compte les paires de pôles (${2 * p} pôles = ${p} paire${p > 1 ? "s" : ""}, p = ${p}). <b>2.</b> n<sub>s</sub> = ${F("60 × f", "p")}.`, explication: `${2 * p} pôles, donc p = ${p} paire${p > 1 ? "s" : ""} de pôles : n<sub>s</sub> = ${F("60 × f", "p")} = ${F(`60 × ${f}`, p)} = <b>${N(60 * f / p)} tr/min</b>.` }; } },
    { fiche: "bts2-ma-vitesse", gen: (r) => { const ns = r.pick([1500, 1000, 1800, 1200]), g = r.pick([0.02, 0.03, 0.04, 0.05]); const n = ns * (1 - g); return { enonce: `${D("tournant", { ns: `n_s = ${N(ns)} tr/min`, n: `n = ${N(n)} tr/min`, g: "glissement g = ? %" })}Vitesse de synchronisme n<sub>s</sub> = <b>${N(ns)} tr/min</b> ; le moteur tourne à <b>${N(n)} tr/min</b>. Glissement, en % ?`, reponse: g * 100, unite: "%",
      aide: `Le glissement compare le retard du rotor à la vitesse du champ : g = ${F("n<sub>s</sub> − n", "n<sub>s</sub>")}, × 100 pour l'avoir en %.`, explication: `g = ${F("n<sub>s</sub> − n", "n<sub>s</sub>")} = ${F(N(ns - n), N(ns))} = ${N(g)}, soit <b>${N(g * 100)} %</b>.` }; } },
    { fiche: "bts2-ma-bilan", gen: (r) => { const P = r.pick([1.5, 3, 4, 5.5, 7.5, 11]) * 1000, n = r.pick([1440, 1455, 1460, 2900, 960, 1740]); const C = P / (2 * Math.PI * n / 60); return { enonce: `${D("plaque", { cases: [["kW", N(P / 1000)], ["min⁻¹", N(n)], ["couple utile", "? N·m"]] })}Moteur de <b>${N(P / 1000)} kW</b> utiles à <b>${N(n)} tr/min</b>. Couple utile ?`, reponse: C, unite: "N·m",
      aide: `Deux étapes : <b>1.</b> la vitesse angulaire Ω = ${F("2π × n", "60")}, en rad/s. <b>2.</b> C<sub>u</sub> = ${F("P<sub>u</sub>", "Ω")}, avec P<sub>u</sub> en watts (${N(P / 1000)} kW = ${N(P)} W).`,
      explication: `Ω = ${F(`2π × ${N(n)}`, 60)} = ${N(2 * Math.PI * n / 60)} rad/s ; C<sub>u</sub> = ${F("P<sub>u</sub>", "Ω")} = ${F(N(P), N(2 * Math.PI * n / 60))} = <b>${N(C)} N·m</b>.` }; } },
    { fiche: "bts2-ma-bilan", gen: (r) => { const Ptr = r.pick([3000, 4000, 5000, 8000]), g = r.pick([0.03, 0.04, 0.05]); return { enonce: `${D("bilanMAS", { Ptr: `P_tr = ${N(Ptr)} W`, g: `g = ${N(g * 100)} %`, pjr: "p_jr = ?" })}Puissance transmise au rotor <b>P<sub>tr</sub> = ${N(Ptr)} W</b>, glissement <b>${N(g * 100)} %</b>. Pertes Joule au rotor ?`, reponse: g * Ptr, unite: "W",
      aide: `Les pertes Joule du rotor sont la part « g » de la puissance transmise : p<sub>jr</sub> = g × P<sub>tr</sub>, avec g en nombre (${N(g * 100)} % = ${N(g)}).`, explication: `p<sub>jr</sub> = g × P<sub>tr</sub> = ${N(g)} × ${N(Ptr)} = <b>${N(g * Ptr)} W</b>.` }; } },
    { fiche: "bts2-ma-bilan", gen: (r) => { const U = 400, I = r.pas(5, 25, 0.5), c = r.pick([0.8, 0.83, 0.85]), eta = r.pick([0.82, 0.85, 0.88]); const Pa = Math.sqrt(3) * U * I * c; return { enonce: `${D("tri", { U: "U = 400 V", I: `I = ${N(I)} A`, charge: { type: "moteur", L: [`cos φ = ${N(c)} · η = ${N(eta * 100)} %`, "P_u = ? kW"] } })}Moteur sous <b>400 V</b>, <b>I = ${N(I)} A</b>, <b>cos φ = ${N(c)}</b>, <b>η = ${N(eta * 100)} %</b>. Puissance utile, en <b>kW</b> ?`, reponse: Pa * eta / 1000, unite: "kW",
      aide: `Trois étapes : <b>1.</b> la puissance absorbée P<sub>a</sub> = √3 × U × I × cos φ. <b>2.</b> P<sub>u</sub> = η × P<sub>a</sub>, avec η en nombre (${N(eta * 100)} % = ${N(eta)}). <b>3.</b> Divise par 1 000 pour l'avoir en kW.`,
      explication: `P<sub>a</sub> = √3 × U × I × cos φ = 1,732 × 400 × ${N(I)} × ${N(c)} = ${N(Pa)} W ; P<sub>u</sub> = η × P<sub>a</sub> = ${N(eta)} × ${N(Pa)} = ${N(Pa * eta)} W = <b>${N(Pa * eta / 1000)} kW</b>.` }; } },
    { type: "qcm", fiche: "bts2-ma-vitesse", enonce: `${D("tournant", { ns: "vitesse n_s", n: "vitesse n" })}Un moteur asynchrone peut-il tourner exactement à n<sub>s</sub> en fonctionnement moteur ?`, choix: ["Non : sans glissement, il n'a plus de couple", "Oui, à vide, quand rien ne le freine", "Oui, si le variateur est bien réglé", "Oui, quand il est couplé en triangle"], bonne: 0, explication: "C'est le principe même de l'asynchrone : il faut g > 0 pour induire des courants dans le rotor, donc un couple." },
    { type: "qcm", fiche: "bts2-ma-vitesse", enonce: `${D("tri", { bornes: true, charge: { type: "moteur" } })}Pour inverser le sens de rotation d'un moteur asynchrone triphasé, on…`, choix: ["Permute deux phases", "Permute les trois phases", "Inverse le neutre", "Passe d'étoile à triangle"], bonne: 0, explication: "Permuter 2 phases inverse l'ordre de succession et donc le sens du champ tournant." },
    { type: "qcm", fiche: "bts2-ma-bilan", enonce: `${D("consigneV", { U: "consigne", f: "", g: ["vitesse réglable :", "par quoi ?"] })}Un variateur (ATV) règle la vitesse d'un moteur asynchrone. Sur quoi agit-il ?`, choix: ["La fréquence, avec U/f à peu près constant", "Le nombre de pôles, en changeant le bobinage", "Le couplage, étoile ou triangle, du moteur", "Le facteur de puissance, avec des condensateurs"], bonne: 0, explication: `n<sub>s</sub> = ${F("60 × f", "p")} : on agit sur f, en gardant ${F("U", "f")} constant pour conserver le flux.` }
  ],
  fiches: [
    {
      id: "bts2-ma-vitesse", titre: "Vitesse de synchronisme et glissement",
      recto: "Formules de n_s et du glissement g ?",
      verso: `<div class="formule">n<sub>s</sub> = 60·f / p &nbsp;(tr/min, p = paires de pôles)</div><div class="formule">g = (n<sub>s</sub> − n) / n<sub>s</sub></div><p>50 Hz : 2 pôles → 3 000 ; 4 pôles → 1 500 ; 6 pôles → 1 000 tr/min.<br>60 Hz : 3 600 ; 1 800 ; 1 200 tr/min.</p><p class="astuce">g nominal : quelques %.</p>`,
      quiz: [{ enonce: "4 pôles à 60 Hz : n<sub>s</sub> = …", choix: ["1 800 tr/min", "1 500 tr/min", "3 600 tr/min"], bonne: 0 }, { enonce: "n<sub>s</sub> = 1 500, n = 1 440 : g = …", choix: ["4 %", "6 %", "96 %"], bonne: 0 }]
    },
    {
      id: "bts2-ma-bilan", titre: "Bilan de puissances du MAS",
      recto: "Chaîne du bilan de puissances d'un moteur asynchrone ?",
      verso: `<div class="formule">P<sub>a</sub> → (− P<sub>js</sub> − P<sub>fs</sub>) → P<sub>tr</sub> → (− P<sub>jr</sub>) → P<sub>m</sub> → (− P<sub>méca</sub>) → P<sub>u</sub></div><ul><li>P<sub>a</sub> = √3·U·I·cos φ</li><li>P<sub>jr</sub> = g·P<sub>tr</sub> &nbsp;·&nbsp; P<sub>tr</sub> = C<sub>em</sub>·Ω<sub>s</sub></li><li>P<sub>u</sub> = C<sub>u</sub>·Ω &nbsp;·&nbsp; η = P<sub>u</sub>/P<sub>a</sub></li></ul>`,
      quiz: [{ enonce: "P<sub>jr</sub> = …", choix: ["g·P<sub>tr</sub>", "(1−g)·P<sub>tr</sub>", "P<sub>a</sub> − P<sub>u</sub>"], bonne: 0 }, { enonce: "P<sub>u</sub> = …", choix: ["C<sub>u</sub>·Ω", "C<sub>u</sub>·n", "√3·U·I"], bonne: 0 }]
    }
  ]
});

/* Devoirs notés de l'entraînement E4 (entrainements/e4/devoirs.js et e4/devoirs-<étude>.js, page entrainements/bts-e4.html#/devoirs),
   groupés en études de quatre niveaux. Ces listes servent au tableau de bord des BTS 2 (tuile « travail noté ») et à l'onglet
   « Devoirs BTS 2 » du professeur ; elles doivent suivre E4.SERIES_DEVOIRS et E4.DEVOIRS.
   La note d'un devoir est le premier résultat transmis dans le module e4-devoir-<id>. */
SIP.SERIES_E4 = [
  { id: "dim", titre: "Dimensionner une installation" },
  { id: "pompe", titre: "Station de pompage" },
  { id: "prot", titre: "Protéger les personnes et les biens" },
  { id: "eco", titre: "Énergie, coûts et environnement" },
  { id: "reg", titre: "Mesurer, réguler, communiquer" },
  { id: "poste", titre: "Poste de livraison et transformateur" },
  { id: "secours", titre: "Alimentation de secours" },
  { id: "moteur", titre: "Motorisation" },
  { id: "qualite", titre: "Qualité de l'énergie" }
];
SIP.DEVOIRS_E4 = [
  { id: "dim1", serie: "dim", court: "Niveau 1", titre: "Dimensionner une installation", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "Bilan de puissance", 8], ["B", "Câble et protection", 10], ["C", "Compensation", 2]] },
  { id: "dim2", serie: "dim", court: "Niveau 2", titre: "Dimensionner une installation", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Bilan de puissance", 5], ["B", "Câble et protection", 8], ["C", "Compensation", 3]] },
  { id: "dim3", serie: "dim", court: "Niveau 3", titre: "Dimensionner une installation", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Bilan et transformateur", 3], ["B", "Câble C2", 5], ["C", "Courts-circuits", 4], ["D", "Compensation", 2]] },
  { id: "dim4", serie: "dim", court: "Niveau 4", titre: "Dimensionner une installation", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Bilan et transformateur", 2], ["B", "Q2 et câble C2", 3], ["C", "Courts-circuits", 3], ["D", "Protection des personnes", 2], ["E", "Compensation", 2]] },
  { id: "pompe1", serie: "pompe", court: "Niveau 1", titre: "Station de pompage", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "Débit et hauteur géométrique", 4], ["B", "Pertes de charge et HMT", 5], ["C", "Pompe et moteur", 5], ["D", "Énergie et coût", 3]] },
  { id: "pompe2", serie: "pompe", court: "Niveau 2", titre: "Station de pompage", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Besoin et conduite", 4], ["B", "Choix de la pompe", 4], ["C", "Moteur", 3], ["D", "Énergie", 3]] },
  { id: "pompe3", serie: "pompe", court: "Niveau 3", titre: "Station de pompage", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Le réseau", 4], ["B", "Point de fonctionnement", 4], ["C", "Moteur et énergie", 4]] },
  { id: "pompe4", serie: "pompe", court: "Niveau 4", titre: "Station de pompage", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Point de fonctionnement", 3], ["B", "Débit réduit : vanne ou variateur", 5], ["C", "Moteur à vitesse réduite", 2]] },
  { id: "prot1", serie: "prot", court: "Niveau 1", titre: "Protéger les personnes et les biens", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "Le défaut en schéma TT", 5], ["B", "Le disjoncteur et le DDR", 4], ["C", "Temps de coupure et prise de terre", 4]] },
  { id: "prot2", serie: "prot", court: "Niveau 2", titre: "Protéger les personnes et les biens", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Le défaut en schéma TN-S", 4], ["B", "Le disjoncteur protège-t-il ?", 4], ["C", "Solutions", 3], ["D", "Section du câble", 2]] },
  { id: "prot3", serie: "prot", court: "Niveau 3", titre: "Protéger les personnes et les biens", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Les schémas", 2], ["B", "L'atelier en TN-S", 4], ["C", "Le bâtiment annexe en TT", 3], ["D", "La ligne en IT", 3]] },
  { id: "prot4", serie: "prot", court: "Niveau 4", titre: "Protéger les personnes et les biens", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Réglage du magnétique", 3], ["B", "Sélectivité", 2], ["C", "La ligne en IT", 3], ["D", "Types de DDR", 2]] },
  { id: "eco1", serie: "eco", court: "Niveau 1", titre: "Énergie, coûts et environnement", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "Éclairage", 6], ["B", "Moteur", 6]] },
  { id: "eco2", serie: "eco", court: "Niveau 2", titre: "Énergie, coûts et environnement", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Énergie et abonnement", 4], ["B", "La facture", 2], ["C", "Décaler un usage", 3], ["D", "Énergie réactive", 4]] },
  { id: "eco3", serie: "eco", court: "Niveau 3", titre: "Énergie, coûts et environnement", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Production", 3], ["B", "Autoconsommation", 4], ["C", "Investissement", 3], ["D", "Environnement", 2]] },
  { id: "eco4", serie: "eco", court: "Niveau 4", titre: "Énergie, coûts et environnement", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Bilan thermique", 4], ["B", "Consommation", 3], ["C", "Décision", 3]] },
  { id: "reg1", serie: "reg", court: "Niveau 1", titre: "Mesurer, réguler, communiquer", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "Le transmetteur 4-20 mA", 4], ["B", "La carte d'entrées", 4], ["C", "Régulation tout ou rien", 5]] },
  { id: "reg2", serie: "reg", court: "Niveau 2", titre: "Mesurer, réguler, communiquer", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Identifier le procédé", 3], ["B", "Choisir et régler le correcteur", 4], ["C", "Essai en boucle fermée", 3], ["D", "Consigne et sécurité", 2]] },
  { id: "reg3", serie: "reg", court: "Niveau 3", titre: "Mesurer, réguler, communiquer", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Le réseau Ethernet", 4], ["B", "La liaison Modbus", 3], ["C", "Le comptage", 5]] },
  { id: "reg4", serie: "reg", court: "Niveau 4", titre: "Mesurer, réguler, communiquer", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Identifier", 2], ["B", "Régler le PI", 4], ["C", "Mise en œuvre numérique", 4]] },
  { id: "poste1", serie: "poste", court: "Niveau 1", titre: "Poste de livraison et transformateur", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "La plaque du transformateur", 5], ["B", "Le raccordement HTA", 2], ["C", "Pertes et rendement", 5]] },
  { id: "poste2", serie: "poste", court: "Niveau 2", titre: "Poste de livraison et transformateur", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Choisir la puissance", 3], ["B", "Les pertes du CCTP", 3], ["C", "Le coût des pertes", 3], ["D", "Le comptage", 2]] },
  { id: "poste3", serie: "poste", court: "Niveau 3", titre: "Poste de livraison et transformateur", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Le raccordement", 2], ["B", "Les TC de protection", 2], ["C", "La chute de tension", 6], ["D", "Le court-circuit", 2]] },
  { id: "poste4", serie: "poste", court: "Niveau 4", titre: "Poste de livraison et transformateur", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Choisir TR2", 2], ["B", "Partage de la charge", 2], ["C", "Court-circuit", 2], ["D", "Comptage et exploitation", 3]] },
  { id: "secours1", serie: "secours", court: "Niveau 1", titre: "Alimentation de secours", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "L'ASI", 3], ["B", "La batterie", 5], ["C", "Le groupe électrogène", 3]] },
  { id: "secours2", serie: "secours", court: "Niveau 2", titre: "Alimentation de secours", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Le bilan", 3], ["B", "Le groupe", 3], ["C", "Le gazole", 3], ["D", "Inverseur et courant", 2]] },
  { id: "secours3", serie: "secours", court: "Niveau 3", titre: "Alimentation de secours", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Redondance", 2], ["B", "L'ASI à volant", 4], ["C", "La cuve", 3], ["D", "Le disjoncteur", 2]] },
  { id: "secours4", serie: "secours", court: "Niveau 4", titre: "Alimentation de secours", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "La batterie lithium", 4], ["B", "La recharge", 2], ["C", "Les essais du groupe", 2], ["D", "Le volant d'inertie", 2]] },
  { id: "moteur1", serie: "moteur", court: "Niveau 1", titre: "Motorisation", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "La charge", 2], ["B", "Tambour et réducteur", 4], ["C", "Le moteur", 5]] },
  { id: "moteur2", serie: "moteur", court: "Niveau 2", titre: "Motorisation", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Régler le variateur", 4], ["B", "Couples et puissance", 3], ["C", "Variateur et frein", 3]] },
  { id: "moteur3", serie: "moteur", court: "Niveau 3", titre: "Motorisation", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "Le couple", 3], ["B", "Le point de fonctionnement", 3], ["C", "Le démarrage", 3], ["D", "Le moteur", 2]] },
  { id: "moteur4", serie: "moteur", court: "Niveau 4", titre: "Motorisation", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Le démarrage", 4], ["B", "La descente", 3], ["C", "La rentabilité", 2]] },
  { id: "qualite1", serie: "qualite", court: "Niveau 1", titre: "Qualité de l'énergie", niveau: 1, nomNiveau: "Pas à pas", parties: [["A", "Lire le spectre", 4], ["B", "Les effets sur l'installation", 4], ["C", "Le neutre des bureaux", 3]] },
  { id: "qualite2", serie: "qualite", court: "Niveau 2", titre: "Qualité de l'énergie", niveau: 2, nomNiveau: "Par étapes", parties: [["A", "Les puissances", 4], ["B", "La compensation en gradins", 4], ["C", "Le risque de résonance", 3]] },
  { id: "qualite3", serie: "qualite", court: "Niveau 3", titre: "Qualité de l'énergie", niveau: 3, nomNiveau: "Comme à l'épreuve", parties: [["A", "La distorsion de la tension", 5], ["B", "Le filtre accordé", 4], ["C", "Avec le filtre", 2]] },
  { id: "qualite4", serie: "qualite", court: "Niveau 4", titre: "Qualité de l'énergie", niveau: 4, nomNiveau: "Au-delà de l'épreuve", parties: [["A", "Le filtre actif", 4], ["B", "Le transformateur", 3], ["C", "Les pertes", 2]] }
];
/* devoirs d'annales en deux fois 2 h (entrainements/e4/devoirs-annales.js) : un sujet d'annales = une étude de deux devoirs */
SIP.SERIES_E4.push(
  { id: "an-marilyn", titre: "Annales · Marilyn 2026 en deux devoirs de 2 h" },
  { id: "an-beauval", titre: "Annales · Beauval 2025 en deux devoirs de 2 h" },
  { id: "an-stratus", titre: "Annales · Stratus 2024 en deux devoirs de 2 h" },
  { id: "an-cogeneration", titre: "Annales · Cogénération 2023 en deux devoirs de 2 h" },
  { id: "an-microcentrale", titre: "Annales · Microcentrale 2023 en deux devoirs de 2 h" },
  { id: "an-telesiege", titre: "Annales · Télésiège 2022 en deux devoirs de 2 h" },
  { id: "an-aerosol", titre: "Annales · Aérosol 2022 en deux devoirs de 2 h" }
);
SIP.DEVOIRS_E4.push(
  { id: "an-marilyn-1", serie: "an-marilyn", court: "1re moitié", titre: "Marilyn 2026", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["A","Départ de la nouvelle unité de refroidissement ; Bilan de puissance et taux de charge",35]] },
  { id: "an-marilyn-2", serie: "an-marilyn", court: "2de moitié", titre: "Marilyn 2026", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["B","Compensation de l'énergie réactive",10],["C","Alimentation de secours",12],["D","PUE et impact environnemental",4],["E","PUE et impact environnemental",5]] },
  { id: "an-beauval-1", serie: "an-beauval", court: "1re moitié", titre: "Beauval 2025", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["A","Alimentation du site",15],["B","Dimensionnement du nouveau départ",20]] },
  { id: "an-beauval-2", serie: "an-beauval", court: "2de moitié", titre: "Beauval 2025", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["C","Caractérisation de la motopompe",12],["D","Contrôle de débit et économies d'énergie",17]] },
  { id: "an-stratus-1", serie: "an-stratus", court: "1re moitié", titre: "Stratus 2024", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["A","Taux de charge et compensation ; Protection des personnes en schéma TNS",28],["B","Courants de court-circuit ; Disjoncteur et câble de la ligne A30",24]] },
  { id: "an-stratus-2", serie: "an-stratus", court: "2de moitié", titre: "Stratus 2024", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["C","Motorisation du dérouleur",10],["D","Régulation de la position du vérin",15],["E","Bilan économique",11]] },
  { id: "an-cogeneration-1", serie: "an-cogeneration", court: "1re moitié", titre: "Cogénération 2023", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["Q","",30]] },
  { id: "an-cogeneration-2", serie: "an-cogeneration", court: "2de moitié", titre: "Cogénération 2023", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["Q","",31]] },
  { id: "an-microcentrale-1", serie: "an-microcentrale", court: "1re moitié", titre: "Microcentrale 2023", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["Q","",26]] },
  { id: "an-microcentrale-2", serie: "an-microcentrale", court: "2de moitié", titre: "Microcentrale 2023", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["Q","",31]] },
  { id: "an-telesiege-1", serie: "an-telesiege", court: "1re moitié", titre: "Télésiège 2022", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["A","Vitesse et confort des passagers ; Moteur de la motrice ; Variateur et fréquence de réglage",26],["B","Raccordement HTA et comptage",9]] },
  { id: "an-telesiege-2", serie: "an-telesiege", court: "2de moitié", titre: "Télésiège 2022", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["B","Disjoncteur DJ1 et câbles du moteur",13],["C","Mode secours et groupe électrogène",16],["D","Régulation de la tension du câble",16]] },
  { id: "an-aerosol-1", serie: "an-aerosol", court: "1re moitié", titre: "Aérosol 2022", niveau: 1, nomNiveau: "1re moitié · 2 h", parties: [["A","Cuverie et automatisation",16],["B","Pompes de circulation",9],["C","Bilan de puissance et transformateur",10]] },
  { id: "an-aerosol-2", serie: "an-aerosol", court: "2de moitié", titre: "Aérosol 2022", niveau: 2, nomNiveau: "2de moitié · 2 h", parties: [["C","Courts-circuits et disjoncteurs",16],["D","Onduleur et compteurs d'énergie",14]] }
);
})();
