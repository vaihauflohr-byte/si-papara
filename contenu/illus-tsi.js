/* =====================================================================
   SI Papara — les dessins des « questions de cours » de Terminale (séries tsi-*), ajoutés sans toucher aux générateurs.
   Voir illustrer() dans assets/moteur.js. Pour chaque série, une liste :
       [un bout de l'énoncé, (b, q, x) => dessin, indice facultatif]
   b : les textes en gras de l'énoncé, dans l'ordre ; x : tous ses nombres, dans l'ordre ; q : la question tirée.
   La question est reconnue à son texte : si l'énoncé change, le dessin disparaît (l'essai /tmp/serie/e2e_clarte_site.py le signale)
   au lieu de se poser sur une autre question. L'indice s'affiche après un premier essai faux. Dessins : assets/dessins.js.
   ===================================================================== */
(function () {
  const D = (...a) => (SIP.des ? SIP.des(...a) : ""), F = (n, d) => (SIP.frac ? SIP.frac(n, d) : n + " / " + d), I = SIP.ILLUS = SIP.ILLUS || {};
  const sansU = (s) => String(s).replace(/\s*[a-zA-Z°%·⁻¹²³/]+$/, "");   // « 110 ch » → « 110 »

  /* ---------- S8 · Énergétique : travail, énergies et rendement ---------- */
  I["tsi-s8-energetique"] = [
    ["déplace son point d'application", (b) => D("travail", { F: b[0], d: b[1], a: b[2], L: ["travail W = ?"] }), "W = F × d × cos α, calculatrice en degrés."],
    ["soumis à un couple moteur", (b) => D("arbre", { C: b[0], L: [b[1], "travail W = ?"] }), "Deux étapes : <b>1.</b> l'angle en radians, θ = nombre de tours × 2π. <b>2.</b> W = C × θ."],
    ["fournit un travail de", (b) => D("conso", { nom: "treuil", P: "P = ?", t: b[1], E: b[0] }), `P = ${F("W", "t")}, avec W en joules (1 kJ = 1 000 J).`],
    ["Un arbre transmet un couple", (b) => D("arbre", { C: b[0], N: b[1], L: ["P = ?"] }), `Deux étapes : <b>1.</b> la vitesse en rad/s, ω = ${F("2π × N", "60")}. <b>2.</b> P = C × ω.`],
    ["puissance à la roue motrice", (b) => D("vehicule", { v: b[1], R: "rayon de roue : " + b[2], L: ["P à la roue : " + b[0], "couple sur", "la roue = ?"] }), `Trois étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> ω = ${F("V", "R")}, avec R en mètres. <b>3.</b> C = ${F("P", "ω")}, avec P en watts.`],
    ["la force de traction vaut", (b) => D("vehicule", { v: b[0], F: b[1], L: ["P = ? kW"] }), "Deux étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> P = F × V, en watts ; divise par 1 000 pour des kW."],
    ["Un moteur thermique est annoncé", (b) => D("plaque", { titre: "MOTEUR THERMIQUE", cases: [["ch", sansU(b[0])], ["kW", "?"], ["1 ch", "736 W"]] }), "Multiplie les chevaux par 736 pour avoir des watts, puis divise par 1 000 pour des kW."],
    ["puissance en chevaux", (b) => D("plaque", { titre: "MOTEUR ÉLECTRIQUE", cases: [["kW", sansU(b[0])], ["ch", "?"], ["1 ch", "736 W"]] }), "Mets la puissance en watts (× 1 000), puis divise par 736."],
    ["Un couple est dit", () => D("arbre", { C: "couple C", N: "vitesse ω" })],
    ["Un élève écrit", () => D("arbre", { C: "C = 10 N·m", N: "N = 1 500 tr/min", L: ["P = ?"] })],
    ["Véhicule électrique de", (b) => D("vehicule", { m: b[0], v: b[1], L: ["énergie", "cinétique = ?"] }), `Deux étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> E<sub>c</sub> = ${F("1", "2")} × m × V², en joules ; divise par 1 000 pour des kJ.`],
    ["Un volant d'inertie (", (b) => D("arbre", { J: b[0], N: b[1], L: ["énergie", "cinétique = ?"] }), `Deux étapes : <b>1.</b> ω = ${F("2π × N", "60")}, en rad/s. <b>2.</b> E<sub>c</sub> = ${F("1", "2")} × J × ω².`],
    ["Un ascenseur (cabine + passagers", (b) => D("monteCharge", { m: "m = " + b[0], h: b[1], notes: ["g = 9,81 m/s²", "énergie", "potentielle = ?"] }), "Deux étapes : <b>1.</b> la hauteur, nombre d'étages × 3 m. <b>2.</b> E<sub>p</sub> = m × g × h, en joules ; divise par 1 000 pour des kJ."],
    ["possède une énergie cinétique", (b) => D("vehicule", { m: b[0], v: "v = ?", L: ["E_c = " + b[1]] }), `E<sub>c</sub> = ${F("1", "2")} × m × v², donc v² = ${F("2 × E<sub>c</sub>", "m")} ; prends ensuite la racine carrée.`],
    ["son énergie cinétique est multipliée par", (b) => D("vehicule", { v: "vitesse × " + b[0], L: ["énergie", "cinétique × ?"] })],
    ["On veut stocker", (b) => D("arbre", { J: b[1], N: "N = ? tr/min", L: ["énergie à", "stocker : " + b[0]] }), `Trois étapes : <b>1.</b> l'énergie en joules (1 kJ = 1 000 J). <b>2.</b> ω² = ${F("2 × E", "J")}, puis la racine carrée. <b>3.</b> N = ${F("60 × ω", "2π")}.`],
    ["Une STEP a pompé", (b) => D("denivele", { mode: "bassins", haut: [b[0] + " d'eau"], bas: ["1 m³ d'eau = 1 000 kg"], h: b[1] }), "Trois étapes : <b>1.</b> la masse d'eau, en kg (volume × 1 000). <b>2.</b> E<sub>p</sub> = m × g × h, en joules. <b>3.</b> 1 MWh = 3 600 000 000 J."],
    ["Ordre de grandeur de l'énergie cinétique", () => D("vehicule", { m: "1 tonne", v: "50 km/h", L: ["énergie", "cinétique ≈ ?"] })],
    ["tombe sans vitesse initiale", (b) => D("denivele", { mode: "vertical", haut: [b[0], "lâché sans vitesse"], bas: ["v = ?"], h: b[1] }), `L'énergie potentielle perdue devient de l'énergie cinétique : m × g × h = ${F("1", "2")} × m × v², donc v = √(2 × g × h). La masse ne compte pas.`],
    ["Un wagonnet passe en A", (b) => D("denivele", { haut: ["A : " + b[0]], bas: ["B : v = ?"], h: b[1] }), `L'énergie mécanique se conserve : ${F("1", "2")} × v<sub>B</sub>² = ${F("1", "2")} × v<sub>A</sub>² + g × h, donc v<sub>B</sub> = √(v<sub>A</sub>² + 2 × g × h).`],
    ["lancée verticalement vers le haut", (b) => D("denivele", { mode: "vertical", haut: ["au sommet : v = 0"], bas: ["lancée à " + b[0]], h: "h = ?" }), `Toute l'énergie cinétique devient potentielle : ${F("1", "2")} × m × v² = m × g × h, donc h = ${F("v²", "2 × g")}.`],
    ["freins classiques", (b) => D("vehicule", { m: b[0], v: b[1] + " → 0", L: ["énergie dissipée", "en chaleur = ?"] }), `Toute l'énergie cinétique part en chaleur. Deux étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> E<sub>c</sub> = ${F("1", "2")} × m × V², en joules ; divise par 1 000 pour des kJ.`],
    ["est poussé par une force horizontale", (b) => D("travail", { m: b[0], F: b[1], d: b[2], L: ["départ : à l'arrêt", "v = ?"] }), `Le travail de la force devient de l'énergie cinétique : F × d = ${F("1", "2")} × m × v². Isole v², puis prends la racine carrée.`],
    ["Une force de freinage constante", (b) => D("vehicule", { m: b[0], v: b[1], F: b[2], frein: true, L: ["distance", "d'arrêt = ?"] }), `Le travail de la force de freinage absorbe l'énergie cinétique : F × d = ${F("1", "2")} × m × V², avec V en m/s (les km/h divisés par 3,6).`],
    ["Un convertisseur absorbe", (b) => D("rendement", { nom: "convertisseur", Pa: b[0], Pu: b[1], eta: "rendement = ? %" }), `η = ${F("puissance restituée", "puissance absorbée")}, × 100 pour l'avoir en %.`],
    ["Treuil : moteur (η", (b, q, x) => D("chaine", { blocs: [["moteur", "η = " + x[0]], ["réducteur", "η = " + x[1]], ["treuil, poulies", "η = " + x[2]]], bas: "rendement global = ? %" }), "En série, les rendements se multiplient ; × 100 pour l'avoir en %."],
    ["La charge d'un treuil demande", (b, q, x) => D("chaine", { blocs: [["moteur", "η = " + x[1]], ["réducteur", "η = " + x[2]], ["treuil", "η = " + x[3]]], entree: "P absorbée = ?", sortie: b[0] }), `Deux étapes : <b>1.</b> le rendement global, produit des trois. <b>2.</b> P absorbée = ${F("P utile", "rendement global")} : on absorbe plus qu'on ne restitue.`],
    ["Puissance perdue", (b) => D("rendement", { Pa: b[0], eta: "rendement : " + b[1], pertes: "puissance perdue = ? W" }), "Deux étapes : <b>1.</b> la puissance utile, η × P absorbée (η en nombre, P en watts). <b>2.</b> Pertes = P absorbée − P utile."],
    ["Trois constituants en série", (b, q, x) => D("chaine", { blocs: [["constituant 1", "η = " + x[0]], ["constituant 2", "η = " + x[1]], ["constituant 3", "η = " + x[2]]], bas: "rendement global = ?" })],
    ["Mesures sur un treuil", null, `Chaque ligne du tableau donne un rendement : ${F("P sortie", "P entrée")}. Pour toute la chaîne : ${F("P sortie du treuil", "P entrée du moteur")}. × 100 pour l'avoir en %.`],
    ["Un fabricant annonce un réducteur", (b) => D("rendement", { nom: "réducteur", eta: "η = " + b[0] + " annoncé" })],
    ["Ascenseur sans contrepoids : masse à lever", (b) => D("monteCharge", { m: "m = " + b[0], v: "v = " + b[1], notes: ["rendement global : " + b[2], "g = 9,81 m/s²", "P électrique = ? kW"] }), `Trois étapes : <b>1.</b> la puissance utile, m × g × V. <b>2.</b> P électrique = ${F("P utile", "rendement")}. <b>3.</b> Divise par 1 000 pour des kW.`],
    ["s'enroule sur un tambour de", (b) => D("monteCharge", { tambour: "Ø " + b[0], v: "v = " + b[1], nt: "? tr/min" }), `À chaque tour, le câble s'enroule d'un périmètre π × D (D en mètres). Tours par seconde : ${F("V", "π × D")} ; × 60 pour des tr/min.`],
    ["Treuil : charge", (b) => D("monteCharge", { m: "m = " + b[0], tambour: "rayon " + b[1], red: "rapport " + b[2], moteur: "C = ?", notes: ["rendement du", "réducteur : " + b[3], "g = 9,81 m/s²"] }), `Trois étapes : <b>1.</b> le couple au tambour, m × g × R (R en mètres). <b>2.</b> Le réducteur le divise : multiplie par le rapport. <b>3.</b> Divise par le rendement : le moteur doit fournir plus.`],
    ["forces résistantes (roulement + air)", (b) => D("vehicule", { v: b[0], F: b[1], frein: true, L: ["rendement batterie", "→ roues : " + b[2], "P batterie = ? kW"] }), `Trois étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> P aux roues = F × V. <b>3.</b> P batterie = ${F("P aux roues", "rendement")} ; divise par 1 000 pour des kW.`],
    ["Un ascenseur sans contrepoids (", (b) => D("monteCharge", { m: "m = " + b[0], h: b[1], notes: ["rendement global : " + b[2], "g = 9,81 m/s²", "énergie électrique = ? Wh"] }), `Trois étapes : <b>1.</b> l'énergie utile, m × g × h (h = étages × 3 m), en joules. <b>2.</b> E électrique = ${F("E utile", "rendement")}. <b>3.</b> 1 Wh = 3 600 J.`],
    ["doit être levée de", (b) => D("monteCharge", { m: "m = " + b[0], h: "h = " + b[1], notes: ["puissance utile", "au câble : " + b[2], "g = 9,81 m/s²", "durée = ?"] }), `Deux étapes : <b>1.</b> l'énergie à fournir, m × g × h, en joules. <b>2.</b> t = ${F("E", "P")}, avec P en watts.`],
    ["Levage à vitesse constante", () => D("monteCharge", { m: "masse m", v: "vitesse V", notes: ["puissance utile = ?"] })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Dans quelle unité SI exprime-t-on", null, "Pense à une formule du cours qui contient cette grandeur (P = C·ω, P = F·V, E = ½·J·ω²…) et retrouve son unité à partir de celles des autres."],
    ["Travail de son poids", null, "W = F·d·cos θ : quel angle fait le poids, vertical, avec un déplacement horizontal ?"],
    ["reste constante lorsque", null, "L'énergie mécanique se conserve si rien ne la change en chaleur, et si rien ne lui en apporte ni ne lui en retire : à quoi penses-tu ?"],
    ["Un palan à moufle permet de lever", null, "Un palan ne crée pas d'énergie : le travail (effort × déplacement) est le même des deux côtés. Si l'effort est plus petit, que se passe-t-il pour la longueur de corde tirée ?"],
    ["Un parachutiste descend à vitesse constante", null, "À vitesse constante, l'énergie cinétique ne change pas. Où part l'énergie potentielle perdue : qu'est-ce qui freine le parachutiste ?"],
    ["Le théorème de l'énergie cinétique affirme", null, "Le théorème relie le travail des forces, entre deux instants, à la variation d'une énergie : laquelle ?"],
    ["Pourquoi la puissance demandée au démarrage d'un ascenseur", null, "Au démarrage, la cabine monte et prend de la vitesse : en plus de l'énergie potentielle, quelle énergie faut-il lui donner ?"]
  ];
  /* ---------- S8 · Sources et grandeurs électriques ---------- */
  const val = (s) => String(s).split(" = ").pop();   // « P = 2 250 W » → « 2 250 W »
  I["tsi-s8-sources"] = [
    ["par jour pendant", (b) => D("conso", { nom: "appareil", P: b[0], t: b[1], E: "? kWh", note: "et cela pendant " + b[2] }), "Deux étapes : <b>1.</b> la durée totale, heures par jour × nombre de jours. <b>2.</b> E = P × t, avec P en kW (1 000 W = 1 kW) pour des kWh."],
    ["Exprime cette énergie en", (b) => D("etiquetteBatterie", { U: b[0], Q: "", E: "? " + b[1] }), "1 Wh, c'est 1 W pendant 3 600 s : 1 Wh = 3 600 J = 3,6 kJ."],
    ["Ses turbines délivrent", (b) => D("denivele", { mode: "bassins", haut: ["énergie stockée : " + b[0]], bas: ["turbines : " + b[1], "durée = ? h"] }), `t = ${F("E", "P")} : des MWh divisés par des MW donnent des heures.`],
    ["Durée de chauffe", (b) => D("conso", { nom: "chauffe-eau", P: b[0], t: "? min", E: b[1] }), `Deux étapes : <b>1.</b> t = ${F("E", "P")}, en heures (des kWh divisés par des kW). <b>2.</b> × 60 pour des minutes.`],
    ["Une batterie de capacité", (b) => D("autonomie", { E: b[0], nom: "récepteur", P: b[1], t: "? h" }), `t = ${F("capacité (Ah)", "courant (A)")}.`],
    ["Pack d'accumulateurs de", (b) => D("autonomie", { E: b[0], nom: "robot", P: b[1], t: "? min" }), `Deux étapes : <b>1.</b> t = ${F("capacité (mAh)", "courant (mA)")}, en heures. <b>2.</b> × 60 pour des minutes.`],
    ["Énergie stockée (Wh)", (b) => D("etiquetteBatterie", { U: b[0].split(" – ")[0], Q: b[0].split(" – ")[1], E: "? Wh" }), "E = U × Q : des volts fois des ampères-heures donnent des wattheures."],
    ["faut-il associer en série", (b) => D("pack", { s: "?", p: 1, elem: b[0], L: ["tension voulue : " + b[2], "nombre d'éléments = ?"] }), "En série, les tensions s'ajoutent : nombre d'éléments × tension d'un élément = tension voulue."],
    ["Tension et capacité du pack", (b, q, x) => D("pack", { s: x[2], p: x[3], elem: b[1], L: [b[0] + " : " + x[2] + " en série, " + x[3] + " en parallèle", "tension du pack = ?", "capacité du pack = ?"] })],
    ["Énergie du pack", (b, q, x) => D("pack", { s: x[0], p: x[1], elem: b[2], L: [b[0] + " × " + b[1], "énergie du pack = ? Wh"] }), "Trois étapes : <b>1.</b> en série, les tensions s'ajoutent. <b>2.</b> En parallèle, les capacités s'ajoutent. <b>3.</b> E = U du pack × Q du pack."],
    ["Trottinette électrique : batterie", (b) => D("autonomie", { E: b[0], nom: "trottinette", P: b[1], t: "? min" }), `Trois étapes : <b>1.</b> l'énergie de la batterie, E = U × Q, en Wh. <b>2.</b> t = ${F("E", "P")}, en heures. <b>3.</b> × 60 pour des minutes.`],
    ["doit alimenter une alarme", (b) => D("autonomie", { E: b[0], nom: "alarme", P: "I = ?", t: b[1] }), `I = ${F("capacité (Ah)", "durée (h)")}.`],
    ["Une résistance chauffante", (b) => D("pileAppareil", { nom: b[0], U: "U = " + b[1], I: "I", P: "P = ?" }), `P = ${F("U²", "R")} (ou : I = ${F("U", "R")}, puis P = U × I).`],
    ["est parcourue par un courant continu", (b) => D("pileAppareil", { nom: b[0], U: "U", I: b[1], P: "P = ?" }), "P = R × I² (ou : U = R × I, puis P = U × I)."],
    ["sont branchées en parallèle", (b) => D("pack", { s: 1, p: 2, elem: b[0], L: ["l'ensemble = ?"] })],
    ["Sur l'oscilloscope, la période", (b) => D("onde", { T: b[0], L: ["fréquence = ?"] }), `f = ${F("1", "T")}, avec T en secondes (1 ms = 0,001 s).`],
    ["a pour fréquence", (b) => D("onde", { T: "T", L: [b[0], "pulsation ω = ?"] }), "ω = 2π × f, en rad/s."],
    ["·cos(", (b, q, x) => D("onde", { max: x[0] + " V", T: /Période/.test(q.enonce) ? "T = ? ms" : "T", L: ["u(t) = " + x[0] + "·cos(" + x[1] + "·t)"].concat(/Période/.test(q.enonce) ? [] : ["fréquence = ?"]) }), `Le nombre devant t est la pulsation ω, en rad/s. Période : T = ${F("2π", "ω")}, en secondes (× 1 000 pour des ms). Fréquence : f = ${F("ω", "2π")}.`],
    ["a une amplitude", (b) => D("onde", { max: b[0], L: ["valeur efficace = ?"] }), `Pour un sinus : U<sub>eff</sub> = ${F("U<sub>max</sub>", "√2")}.`],
    ["Un voltmètre (mode AC) affiche", (b) => D("onde", { max: "U_max = ?", L: ["le voltmètre (AC)", "affiche " + b[0]] }), "Le voltmètre affiche la valeur efficace : U<sub>max</sub> = U<sub>eff</sub> × √2."],
    ["sont décalés de", (b) => D("onde", { T: b[0], dt: b[1], L: ["déphasage = ?"] }), `Un décalage d'une période entière vaut un tour : φ = ${F("Δt", "T")} × 360° (ou × 2π en radians).`],
    ["Un signal rectangulaire vaut", (b, q, x) => D("onde", { forme: "carre", haut: b[0], bas: b[1], th: x[1].replace(",", "."), tl: x[3].replace(",", "."), T: "T = " + x[4] + " ms", L: ["valeur moyenne = ?"] }), `Valeur moyenne = ${F("(tension haute × sa durée) + (tension basse × sa durée)", "période")} ; la tension basse est négative.`],
    ["Valeur efficace du courant", (b) => D("mono", { U: b[1], I: "I = ?", charge: [b[0]] }), `Trois étapes : <b>1.</b> ω = 2π × f. <b>2.</b> l'impédance : Z = ${F("1", "C × ω")} pour un condensateur (C en farads), Z = L × ω pour une inductance. <b>3.</b> I = ${F("U", "Z")}.`],
    ["Valeur moyenne de la tension sinusoïdale du secteur", () => D("onde", { T: "T", L: ["secteur : 230 V ; 50 Hz", "valeur moyenne = ?"] })],
    ["Puissance active ?", (b) => D("mono", { U: "U = " + b[0], I: b[1], charge: ["récepteur", b[2]], sous: "P = ?" }), "P = U × I × cos φ."],
    ["Puissance réactive Q", (b) => { const p = b[0].split(" ; "); return D("mono", { U: "U = " + p[0], I: "I = " + p[1], charge: ["moteur", p[2]], sous: "Q = ?" }); }, "Deux étapes : <b>1.</b> sin φ = √(1 − cos² φ). <b>2.</b> Q = U × I × sin φ."],
    ["Puissance apparente S", (b) => D("triangle", { P: b[0], Q: b[1], S: "S = ?" }), "Dans le triangle des puissances, S est l'hypoténuse : S = √(P² + Q²)."],
    ["Un wattmètre indique", (b) => D("mono", { app: { W: val(b[0]), A: val(b[2]), V: val(b[1]) }, charge: ["récepteur", "cos φ = ?"] }), `Deux étapes : <b>1.</b> S = U × I. <b>2.</b> cos φ = ${F("P", "S")}.`],
    ["absorbe une puissance active", (b) => D("mono", { U: "U = " + b[1], I: "I = ?", charge: ["moteur", b[2]], sous: b[0] }), `P = U × I × cos φ, donc I = ${F("P", "U × cos φ")}.`],
    ["deux moteurs en parallèle", (b, q, x) => D("paralleles", { U: x[0] + " V", I: "I = ?", R: [["moteur M1", x[2] + " A", "cos φ = " + x[4]], ["moteur M2", x[6] + " A", "cos φ = " + x[8]]] }), `Les courants ne s'additionnent pas directement. Boucherot : <b>1.</b> P et Q de chaque moteur (P = U × I × cos φ, Q = U × I × sin φ). <b>2.</b> Additionne les P, additionne les Q. <b>3.</b> S = √(P² + Q²), puis I = ${F("S", "U")}.`],
    ["un radiateur (", (b, q, x) => D("paralleles", { U: x[0] + " V", R: [["radiateur", b[0], "cos φ = " + x[2]], ["moteur", b[1], "cos φ = " + x[4]]], L: ["facteur de puissance de l'ensemble = ?"] }), `Boucherot : <b>1.</b> la puissance réactive du moteur, Q = P × tan φ (le radiateur n'en a pas). <b>2.</b> P totale et Q totale. <b>3.</b> S = √(P² + Q²), puis cos φ = ${F("P totale", "S")}.`],
    ["Bilan d'une installation", null, `Boucherot : additionne les P, additionne les Q (avec leur signe), puis S = √(P² + Q²) et I = ${F("S", "U")}.`],
    ["tension simple V =", (b) => D("tri", { V: b[0], U: "U = ?" }), "U = V × √3."],
    ["tension entre phases U =", (b) => D("tri", { U: b[0], V: "V = ?" }), `V = ${F("U", "√3")}.`],
    ["alimenté en triphasé", (b, q) => D("tri", { U: "U = " + b[0], I: b[1], charge: { type: "boite", L: [/^Four/.test(q.enonce) ? "four" : "atelier", b[2], "P = ? kW"] } }), "P = √3 × U × I × cos φ, en watts ; divise par 1 000 pour des kW."],
    ["sur le réseau", (b) => D("tri", { U: "U = " + b[1], I: "I = ?", charge: { type: "boite", L: ["récepteur", b[0], b[2]] } }), `P = √3 × U × I × cos φ, donc I = ${F("P", "√3 × U × cos φ")}, avec P en watts.`],
    ["par ligne. Puissance apparente", (b) => D("tri", { U: "U = " + b[0], I: "I = " + b[1], charge: { type: "boite", L: ["installation", "S = ? kVA"] } }), "S = √3 × U × I, en VA ; divise par 1 000 pour des kVA."],
    ["chaque enroulement est parcouru par", (b) => D("tri", { I: "I = ?", charge: { type: "triangle", J: b[1] } }), "En triangle, I = J × √3."],
    ["Récepteur couplé en triangle : courant de ligne", (b) => D("tri", { I: b[1], charge: { type: "triangle", J: "J = ?" } }), `En triangle, J = ${F("I", "√3")}.`],
    ["sont déphasées entre elles", () => D("fresnel")],
    ["La tension composée U d'un réseau triphasé est mesurée", () => D("tri", { U: "U", V: "V" })],
    ["Un élève calcule la puissance d'un four triphasé", () => D("tri", { U: "U = 400 V", I: "I = 10 A", charge: { type: "boite", L: ["four", "cos φ = 1", "P = ?"] } })],
    ["Réseau de distribution français", () => D("tri", { U: "U = ?", V: "V = ?" })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["est une énergie finale", null, "L'énergie primaire est prise dans la nature ; l'énergie finale est celle livrée à l'utilisateur, prête à servir chez lui. Laquelle arrive chez toi ?"],
    ["Parmi ces sources d'énergie, laquelle est", null, "Une source renouvelable se reconstitue à l'échelle d'une vie humaine (soleil, vent, eau, chaleur de la Terre) ; le charbon, le pétrole, le gaz ou l'uranium, une fois utilisés, ne reviennent pas."],
    ["Stockage de l'électricité : avec ", null, "Que change-t-il dans l'objet quand il se charge : une réaction chimique, des charges accumulées sur des plaques, une masse montée en hauteur, de l'air comprimé ?"],
    ["la part non souhaitée (les « pertes »)", null, "Touche un moteur ou un chargeur qui a fonctionné longtemps : que sens-tu ?"],
    ["la plus grande part de l'électricité produite en France", null, "Relis le tableau de la production d'électricité en France : une source y est très largement majoritaire, et elle n'est pas renouvelable."],
    ["Dans la chaîne de puissance, la fonction Alimenter", null, "Alimenter, c'est le début de la chaîne de puissance : d'où vient l'énergie ?"],
    ["Que représente l'indication", null, "Ah : des ampères multipliés par des heures, c'est-à-dire un courant pendant une durée. Est-ce une puissance, une énergie, une tension, ou une quantité d'électricité ?"],
    ["Pour obtenir une tension continue à partir du secteur", null, "Le secteur donne 230 V alternatif ; le téléphone veut quelques volts continus. Dans quel ordre : baisser la tension, la rendre toujours de même signe, puis l'aplatir ?"],
    ["En régime sinusoïdal, pour un", null, "Résistance : u = R·i à chaque instant. Bobine : le courant a du mal à s'établir. Condensateur : il faut le charger avant que sa tension monte. Qui est en avance, qui est en retard ?"],
    ["Sur une prise de courant, l'indication", null, "Les plaques et les multimètres donnent la valeur qui chauffe une résistance autant qu'une tension continue de même valeur : comment l'appelle-t-on ?"],
    ["Méthode de Boucherot : pour un groupement de récepteurs, on additionne", null, "Les puissances apparentes S ne s'additionnent pas, à cause des déphasages : quelles puissances se conservent, chacune de son côté ?"],
    ["Un récepteur capacitif (φ", null, "Q = U·I·sin φ : quel est le signe de sin φ quand φ est négatif ?"]
  ];
  /* ---------- S8 · Machines électriques : MCC et MAS ---------- */
  const TR = (s) => String(s).replace(/\s*tr\/min$/, "");
  I["tsi-s8-machines"] = [
    ["Force électromotrice E", (b) => D("mcc", { U: b[0], I: b[1], R: b[2], E: "E = ?" }), "Loi des mailles : U = E + R × I, donc E = U − R × I."],
    ["présente une f.é.m.", (b) => D("mcc", { E: b[1], L: [b[0], "fréquence de rotation N = ? tr/min"] }), `Deux étapes : <b>1.</b> E = K<sub>e</sub> × Ω, donc Ω = ${F("E", "K<sub>e</sub>")}, en rad/s. <b>2.</b> N = ${F("60 × Ω", "2π")}.`],
    ["Couple moteur ?", (b) => D("mcc", { I: "I = " + b[1], L: [b[0], "couple moteur C = ?"] }), "C = k<sub>c</sub> × I."],
    ["Le couple résistant sur l'arbre d'un MCC", (b) => D("mcc", { I: "I = ?", L: ["couple résistant : " + b[0], b[1]] }), `En régime établi, le couple moteur égale le couple résistant : I = ${F("C", "k<sub>c</sub>")}.`],
    ["courant absorbé I =", (b) => D("mcc", { U: b[0], R: b[1], I: b[3], E: "E", L: [b[2], "fréquence de rotation = ?"] }), `Trois étapes : <b>1.</b> E = U − R × I. <b>2.</b> Ω = ${F("E", "K<sub>e</sub>")}, en rad/s. <b>3.</b> N = ${F("60 × Ω", "2π")}, en tr/min.`],
    ["alors qu'il est à l'arrêt", (b) => D("mcc", { U: b[0], R: b[1], I: "I = ?", E: "E = 0" }), `À l'arrêt, le moteur ne tourne pas : sa f.é.m. est nulle. Il reste I = ${F("U", "R")} (le courant de démarrage).`],
    ["Robot Sumo : moteur alimenté par le pack", (b) => D("mcc", { U: "U = " + b[0], R: b[1], I: b[3], E: "E", L: [b[2], "vitesse angulaire ω = ? rad/s"] }), `Deux étapes : <b>1.</b> E = U − R × I. <b>2.</b> ω = ${F("E", "k")}.`],
    ["On veut qu'un MCC", (b) => D("mcc", { U: "U = ?", R: b[1], I: "I = " + b[3], E: "E", L: [b[0], "vitesse voulue : " + b[2]] }), `Trois étapes : <b>1.</b> Ω = ${F("2π × N", "60")}, en rad/s. <b>2.</b> E = K<sub>e</sub> × Ω. <b>3.</b> U = E + R × I.`],
    ["Essai d'un MCC :", (b) => D("mcc", { U: b[0], I: b[1], L: ["couple utile " + b[2] + " à " + b[3], "rendement = ? %"] }), `Trois étapes : <b>1.</b> la puissance absorbée, U × I. <b>2.</b> la puissance utile, C × Ω, avec Ω = ${F("2π × N", "60")}. <b>3.</b> η = ${F("P utile", "P absorbée")} × 100.`],
    ["Pertes par effet Joule", (b) => D("mcc", { R: b[0], I: b[1], L: ["pertes Joule dans l'induit = ?"] }), "p<sub>J</sub> = R × I²."],
    ["MCC à aimants", (b) => D("mcc", { U: b[0], I: b[1], R: b[2], L: ["pertes fer + mécaniques : " + b[3], "puissance utile = ?"] }), "On part de la puissance absorbée et on retire les pertes : P utile = U × I − R × I² − pertes fer et mécaniques."],
    ["MCC à inducteur bobiné", (b) => D("mcc", { L: ["induit : " + b[0], "inducteur : " + b[1], "couple utile " + b[2] + " à " + b[3], "rendement = ? %"] }), `Trois étapes : <b>1.</b> la puissance absorbée : celle de l'induit plus celle de l'inducteur (U × I chacune). <b>2.</b> la puissance utile, C × Ω, avec Ω = ${F("2π × N", "60")}. <b>3.</b> η = ${F("P utile", "P absorbée")} × 100.`],
    ["Moteur asynchrone sur réseau", (b) => D("tri", { U: "U = " + b[0], I: b[1], charge: { type: "moteur", L: [b[2], "P électrique = ?"] } }), "P = √3 × U × I × cos φ."],
    ["Rendement nominal", (b) => { const p = b[0].split(" ; "); return D("plaque", { cases: [["kW", sansU(p[0])], ["V", sansU(p[1])], ["A", sansU(p[2])], ["cos φ", val(p[3])], ["rendement", "? %"]] }); }, `La plaque donne la puissance <b>utile</b>. Deux étapes : <b>1.</b> la puissance absorbée, √3 × U × I × cos φ. <b>2.</b> η = ${F("P utile", "P absorbée")} × 100, avec P utile en watts.`],
    ["Couple utile nominal", (b) => { const p = b[0].split(" – "); return D("plaque", { cases: [["kW", sansU(p[0])], ["min⁻¹", TR(p[1])], ["couple utile", "? N·m"]] }); }, `Deux étapes : <b>1.</b> Ω = ${F("2π × N", "60")}, en rad/s. <b>2.</b> C = ${F("P", "Ω")}, avec P en watts.`],
    ["Essais d'un MCC", null, `Sur la ligne de l'essai : P absorbée = U × I ; P utile = C × Ω avec Ω = ${F("2π × N", "60")} ; η = ${F("P utile", "P absorbée")} × 100.`],
    ["Vitesse de synchr", (b, q, x) => D("stator", { poles: 2 * +x[0], f: "f = " + b[1], ns: b[0] + " paires · n_s = ? tr/min" }), `n<sub>s</sub> = ${F("60 × f", "p")}, avec p le nombre de paires de pôles.`],
    ["tournant à N", (b) => D("tournant", { ns: "n_s = ? (" + b[0] + ", " + b[1] + ")", n: b[2].replace(/^NR/, "N_R"), g: "glissement g = ? %" }), `Deux étapes : <b>1.</b> n<sub>s</sub> = ${F("60 × f", "p")}. <b>2.</b> g = ${F("n<sub>s</sub> − N<sub>R</sub>", "n<sub>s</sub>")} × 100.`],
    ["glissement nominal g =", (b) => D("tournant", { ns: b[0] + ", " + b[1], n: "vitesse du rotor = ? tr/min", g: "glissement " + b[2] }), `Deux étapes : <b>1.</b> n<sub>s</sub> = ${F("60 × f", "p")}, avec p le nombre de <b>paires</b> de pôles. <b>2.</b> n = n<sub>s</sub> × (1 − g), avec g en nombre (4 % = 0,04).`],
    ["Nombre de paires de pôles", (b) => D("plaque", { cases: [["Hz", sansU(b[0])], ["min⁻¹", TR(b[1])], ["paires de pôles", "?"]] }), `La vitesse de la plaque est juste en dessous d'une vitesse de synchronisme (à 50 Hz : 3 000, 1 500, 1 000, 750 tr/min). Puis p = ${F("60 × f", "n<sub>s</sub>")}.`],
    ["Quelle fréquence régler", (b, q, x) => D("stator", { poles: 2 * +x[0], f: "f = ?", ns: b[0] + " · n_s = " + b[1] }), `n<sub>s</sub> = ${F("60 × f", "p")}, donc f = ${F("p × n<sub>s</sub>", "60")}.`],
    [". Réseau triphasé :", (b) => D("plaque", { cases: [["V", b[0].replace(/ V/g, "")], ["couplage", "Δ / Y"], ["réseau", b[1]]] })],
    ["Tension aux bornes d'un enroulement", (b) => D("tri", { U: "U = " + b[1], charge: /triangle/.test(b[0]) ? { type: "triangle" } : { type: "etoile", R: "un enroulement : ? V" } }), `En triangle, chaque enroulement est branché entre deux phases : il reçoit U. En étoile, il est entre une phase et le point commun : il reçoit ${F("U", "√3")}.`],
    ["Comment inverse-t-on le sens de rotation", () => D("tri", { bornes: true, charge: { type: "moteur" } })],
    ["est-il dit « asynchrone »", () => D("tournant", { ns: "vitesse n_s", n: "vitesse n" })],
    ["tourne en charge nominale", (b) => D("stator", { poles: 4, f: "f = 50 Hz", ns: "en charge : n ≈ ?" })],
    ["À vide (sans charge), un moteur asynchrone", () => D("tournant", { ns: "vitesse n_s", n: "vitesse n" })],
    ["Plan couple (axe horizontal)", (b) => D("quadrants", { C: b[0], W: b[1] })],
    ["convention récepteur", (b) => D("mcc", { U: b[0], I: b[1] })],
    ["freinée jusqu'à l'arrêt par sa machine", (b) => D("vehicule", { m: b[0], v: b[1] + " → 0", L: [b[2] + " de l'énergie", "revient à la batterie", "énergie récupérée = ? Wh"] }), `Quatre étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> E<sub>c</sub> = ${F("1", "2")} × m × V², en joules. <b>3.</b> La part récupérée (le pourcentage, en nombre). <b>4.</b> 1 Wh = 3 600 J.`],
    ["la machine du treuil fonctionne en génératrice", (b) => D("monteCharge", { m: "m = " + b[0], v: "v = " + b[1], descente: true, notes: ["rendement global : " + b[2], "g = 9,81 m/s²", "P renvoyée = ? kW"] }), "Trois étapes : <b>1.</b> la puissance mécanique de la charge qui descend, m × g × V. <b>2.</b> En génératrice, on en récupère une partie : multiplie par le rendement. <b>3.</b> Divise par 1 000 pour des kW."],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Dans un moteur à courant continu, que désigne", null, "Pense au moteur démonté : ce qui tourne (rotor), ce qui est fixe (stator), l'espace entre les deux, les pièces qui amènent le courant au rotor et celle qui l'inverse."],
    ["Pour faire varier la vitesse d'un MCC", null, "La vitesse d'un MCC est presque proportionnelle à la tension à ses bornes : quel convertisseur fait varier une tension moyenne ?"],
    ["voit son couple résistant augmenter", null, "C = k·I : si le couple demandé augmente, que fait le courant ? Puis E = U − R·I, et la vitesse suit E."],
    ["Un pont en H sert à", null, "Le pont en H peut croiser les fils du moteur : que change le signe de la tension pour un moteur à courant continu ?"],
    ["Quelles pertes d'un moteur varient comme le carré", null, "Quelle formule de pertes contient I au carré ?"],
    ["Pourquoi le stator et le rotor sont-ils constitués de tôles", null, "Le fer du moteur est traversé par un champ qui varie : il s'y crée des courants qui chauffent. Comment des tôles isolées les unes des autres les gênent-elles ?"],
    ["Quelle machine convient ?", null, "Qu'exige l'application : des positions précises sans capteur, une vitesse liée à la fréquence, un moteur robuste et simple, ou une variation de vitesse facile ?"],
    ["Quelle machine correspond à cette description", null, "Repère les mots clés de la description : collecteur et balais, cage, aimants, bobines décalées de 120°, alimentation alternative ou continue. Quelle machine les réunit ?"],
    ["Principal atout du moteur à courant continu", null, "Pour changer la vitesse d'un MCC, il suffit de changer la tension à ses bornes : en quoi est-ce un avantage ?"],
    ["Quel inconvénient du MCC le moteur brushless", null, "Brushless veut dire « sans balais » : quelle pièce frotte et s'use dans un MCC ?"],
    ["Un moteur synchrone branché directement sur le réseau", null, "Un moteur synchrone tourne exactement à la vitesse du champ tournant. À l'arrêt, peut-il suivre d'un coup un champ qui tourne déjà très vite ?"],
    ["Comment fonctionne la machine électrique ?", null, "Qui fournit l'énergie, et qui la reçoit ? Si la machine reçoit de l'électricité et entraîne quelque chose, c'est un moteur ; si elle est entraînée et produit de l'électricité, c'est une génératrice."],
    ["Phase de récupération : si le variateur", null, "L'énergie ne peut pas disparaître : si elle ne repart pas vers le réseau, en quoi peut-on la transformer sans danger ?"],
    ["peut fonctionner dans les quatre quadrants", null, "Les quatre quadrants : la vitesse dans un sens ou dans l'autre, et le couple dans le même sens que la vitesse ou contre elle. Que veut dire un couple opposé à la vitesse ?"]
  ];
  /* ---------- S7 · Statique : forces, moments, torseurs, équilibre ---------- */
  const nb = (v) => parseFloat(String(v).replace(/[^\d,.-]/g, "").replace(",", ".")) || 0;
  const cle = (F, d, L) => D("levier", { nom: "Une clé sur un écrou", axe: { x: 0, t: "O", ecrou: true }, F: [{ x: 1, t: F }], cotes: [{ a: 0, b: 1, t: d }], L });
  const brouette = (b, F, axe) => D("levier", { nom: "La brouette, vue de côté : sa roue en A, ses poignées à droite", axe: { x: 0, t: axe || "A (roue)" }, F, cotes: [{ a: 0, b: 0.22, t: b[1] }, { a: 0, b: 1, t: b[2] }] });
  I["tsi-s7-statique"] = [
    ["Norme de son poids", (b) => D("poids", { m: b[0], P: "P = ?" }), "P = m × g, en newtons."],
    ["Quelle est sa masse", (b) => D("poids", { m: "m = ?", P: b[0] }), `m = ${F("P", "g")}, en kilogrammes.`],
    ["Vérin pneumatique", (b) => D("verin", { D: b[0], p: b[1], F: "F = ?" }), `Trois étapes : <b>1.</b> la surface du piston, S = ${F("π × D²", "4")}, avec D en mètres. <b>2.</b> la pression en pascals (1 bar = 100 000 Pa). <b>3.</b> F = p × S.`],
    ["On veut un effort de poussée", (b) => D("verin", { D: "D = " + b[1], p: "p = ?", F: "F = " + b[0] }), `Deux étapes : <b>1.</b> la surface du piston, S = ${F("π × D²", "4")}, avec D en mètres. <b>2.</b> p = ${F("F", "S")}, en pascals ; divise par 100 000 pour des bars.`],
    ["Vérin hydraulique", (b) => D("verin", { D: b[0], p: b[1], F: "F = ?" }), `1 MPa = 1 N/mm² : garde D en millimètres. <b>1.</b> S = ${F("π × D²", "4")}, en mm². <b>2.</b> F = p × S, directement en newtons ; divise par 1 000 pour des kN.`],
    ["Ressort de rappel", (b) => D("ressort", { k: b[0], l0: b[1], l: b[2], F: "F = ?" }), "Deux étapes : <b>1.</b> de combien il est écrasé : l0 − l, en mètres. <b>2.</b> F = k × (l0 − l)."],
    ["Ressort de compression", (b) => D("ressort", { k: "k = ?", L: [b[0], b[1], b[2]] }), `k = ${F("G × d⁴", "8 × D³ × n")}. Garde tout en millimètres : k est en N/mm.`],
    ["Serrage d'un écrou", (b) => cle(b[0], b[1], ["moment = ?"]), "M = F × d, avec d en mètres."],
    ["Il faut un moment de", (b) => cle("F = " + b[1], "longueur = ?", ["moment voulu :", b[0]]), `d = ${F("M", "F")}, en mètres.`],
    ["Clé dynamométrique", (b) => cle("F = ?", b[1], ["moment réglé :", b[0]]), `F = ${F("M", "d")}, avec d en mètres.`],
    ["appliquée au bout d'une clé", (b) => cle(b[0], b[1], ["angle entre la force", "et la clé : " + b[2], "moment = ?"]), "Seule la partie de la force perpendiculaire à la clé fait tourner : M = F × d × sin(angle), avec d en mètres."],
    ["Panneau routier", (b) => D("mat", { F: b[0], vers: b[1], h: b[2], pied: "D", L: ["M_D(F) = ?", "avec son signe"] }), "M = F × hauteur. Signe : regarde dans quel sens la force ferait tourner le panneau autour de D ; le sens trigo (inverse des aiguilles d'une montre) est positif."],
    ["Remorque-benne : le poids", (b) => D("levier", { nom: "La benne, vue de côté", axe: { x: 1, t: "I" }, F: [{ x: 0.3, t: b[0] }], cotes: [{ a: 0.3, b: 1, t: b[1] }], L: ["M_I(P) = ? N·m", "avec son signe"] }), "Deux étapes : <b>1.</b> le poids en newtons (1 daN = 10 N). <b>2.</b> M = P × distance. Signe : regarde dans quel sens le poids ferait tourner la benne autour de I ; le sens trigo est positif."],
    ["Signe du moment", () => D("levier", { nom: "Une barre", axe: { x: 0, t: "O" }, F: [{ x: 0.8, t: "F" }], L: ["sens trigo positif", "signe du moment", "en O = ?"] })],
    ["a son support qui passe par D", (b) => D("repere", { pt: b[2], F: b[0], a: b[1], L: ["M_O(F) = ?"] }), "Deux étapes : <b>1.</b> les composantes : F_x = F × cos α et F_y = F × sin α. <b>2.</b> M_O = x_D × F_y − y_D × F_x."],
    ["Distance OM de O au support", () => D("repere", { pt: "D", F: "F", a: "α", L: ["bras de levier", "OM = ?"] }), `Le moment vaut la force multipliée par le bras de levier : OM = ${F("M_O", "F")}.`],
    ["Composante selon z de MO(F)", (b) => D("repere", { pt: b[0], F: b[1], vers: "gauche", L: ["M_O(F) = ? N·m", "avec son signe"] }), "Produit en croix : M_O = x_A × F_y − y_A × F_x. Garde bien les signes."],
    ["Torseur d'une action au point A", (b) => { const m = /X = ([^;]+);\s*Y = ([^)]+)/.exec(b[0]) || [0, "", ""]; return D("repere", { pt: "A", F: "R", vers: "gauche", L: ["X = " + m[1].trim() + " N", "Y = " + m[2].trim() + " N", b[1], b[2], "M_B = ?"] }); }, "Changement de point : M_B = M_A − (x_AB × Y − y_AB × X). Garde bien les signes."],
    ["fait un angle α", (b) => D("repere", { F: b[0], a: b[1], Fx: b[2] === "Fx" ? "F_x = ?" : "F_x", Fy: b[2] === "Fy" ? "F_y = ?" : "F_y" }), "F_x = F × cos α (le long de x) ; F_y = F × sin α (le long de y). Calculatrice en degrés."],
    ["V = V1 ∧ V2", (b, q) => { const m = /V1 \(([^)]*)\) et V2 \(([^)]*)\)/.exec(String(q.enonce).replace(/<[^>]+>/g, "")) || [0, "", ""]; return D("plaque", { titre: "PRODUIT VECTORIEL V = V1 ∧ V2", cases: [["V1 (x1 ; y1 ; z1)", m[1]], ["V2 (x2 ; y2 ; z2)", m[2]], ["V selon " + b[0], "?"]] }); },
      (b) => "Composante selon " + b[0] + " : " + ({ x: "y1 × z2 − z1 × y2", y: "z1 × x2 − x1 × z2", z: "x1 × y2 − y1 × x2" }[b[0]] || "x1 × y2 − y1 × x2") + ". Garde bien les signes."],
    ["supposée parfaite. Combien d'inconnues", () => D("plaque", { titre: "LIAISON PARFAITE", cases: [["dans l'espace", "6 composantes"], ["mobilités", "?"], ["inconnues", "?"]] }), "Une liaison peut transmettre 6 composantes (3 forces et 3 moments). Chaque mobilité en annule une : inconnues = 6 − nombre de mobilités."],
    ["la notation B3/5", (b) => D("levier", { nom: "Le panneau 5", axe: { x: 0, t: "E" }, F: [{ x: 0.9, t: b[0], s: "haut", c: "#1c7ed6" }], L: ["Que veut dire", b[0] + " ?"] })],
    ["Leurs supports", (b) => D("troisForces", { L: [b[0]] })],
    ["Brouette à l'arrêt", (b) => brouette(b, [{ x: 0.22, t: b[0] }, { x: 1, t: "T = ?", s: "haut", c: "#1c7ed6" }]), `Moments autour de A : T × distance des mains = F × distance de la charge, donc T = ${F("F × distance de la charge", "distance des mains")}.`],
    ["Action verticale du sol", (b) => brouette(b, [{ x: 0.22, t: b[0] }, { x: 1, t: "T", s: "haut", c: "#1c7ed6" }, { x: 0, t: "sol = ?", s: "haut" }], " "), "Les forces verticales s'équilibrent : sol + T = F, donc sol = F − T."],
    ["Poutre de pont roulant (poids propre négligé)", (b) => { const k = Math.min(0.85, Math.max(0.15, nb(b[2]) / (nb(b[0].replace(/^[^=]*=/, "")) || 1)));
      return D("levier", { nom: "La poutre du pont roulant", axe: { x: 0, t: "A" }, appui: { x: 1, t: "B" }, F: [{ x: k, t: b[1] }], cotes: [{ a: 0, b: k, t: b[2] }, { a: 0, b: 1, t: b[0] }], L: ["réaction en " + b[3], "= ?"] }); },
      `Deux étapes : <b>1.</b> moments autour de A : R_B × AB = F × d, donc R_B = ${F("F × d", "AB")}. <b>2.</b> les forces verticales s'équilibrent : R_A = F − R_B.`],
    ["BAM d'une passerelle", null, `Moments autour de A : R_B × distance de A à B = la somme de chaque force multipliée par sa distance à A. Donc R_B = ${F("somme des (force × distance à A)", "distance de A à B")}.`],
    ["Pince coupante", (b) => D("levier", { nom: "Une branche de la pince", axe: { x: 0.18, t: "axe" }, F: [{ x: 1, t: b[0] }, { x: 0, t: "fil = ?", c: "#1c7ed6" }], cotes: [{ a: 0.18, b: 1, t: b[1] }, { a: 0, b: 0.18, t: b[2] }] }), `Moments autour de l'axe : effort sur le fil × petite distance = F1 × grande distance, donc effort = ${F("F1 × grande distance", "petite distance")}.`],
    ["Grue à tour", (b) => D("levier", { nom: "La flèche de la grue", axe: { x: 0.24, t: "mât" }, F: [{ x: 1, t: b[0] }, { x: 0, t: "contrepoids = ?", c: "#1c7ed6" }], cotes: [{ a: 0.24, b: 1, t: b[1] }, { a: 0, b: 0.24, t: b[2] }] }), `Les moments s'équilibrent sur l'axe du mât : masse du contrepoids × sa distance = masse de la charge × sa distance, donc contrepoids = ${F("charge × distance de la charge", "distance du contrepoids")}.`],
    ["élingues symétriques", (b) => D("elingues", { m: b[0], a: b[2], T: "T = ?", L: [b[1]] }), `Deux étapes : <b>1.</b> le poids, P = m × g. <b>2.</b> les deux élingues se partagent le poids, en biais : T = ${F("P", "2 × cos α")}.`],
    ["Abri suspendu : le panneau 5 (horizontal", (b) => D("levier", { nom: "Le panneau 5", axe: { x: 0, t: "E (mur)" }, F: [{ x: 0.42, t: b[0] }, { x: 0.92, t: "B_3/5 = ?", s: "haut", c: "#1c7ed6" }], cotes: [{ a: 0, b: 0.42, t: b[2] }, { a: 0, b: 0.92, t: b[3] }], L: ["bielle inclinée", "de " + b[1], "sur le panneau"] }),
      `Moments autour de E : seule la partie verticale de l'effort de la bielle retient le panneau. B × sin(angle) × EB = P × EG5, donc B = ${F("P × EG5", "EB × sin(angle)")}.`],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Laquelle de ces actions mécaniques", null, "Une action à distance agit sans que les deux solides se touchent (aimant, électroaimant, pesanteur) ; les autres agissent au contact."],
    ["Contact sans frottement entre le sol", null, "Sans frottement, l'action de contact n'a pas de composante tangentielle : quelle direction lui reste-t-il ?"],
    ["1 MPa correspond à", null, "1 Pa = 1 N/m², et 1 m² = 1 000 000 mm². Combien de N/m² dans 1 MPa, et donc combien de newtons sur 1 mm² ?"],
    ["Un élève trouve M =", null, "Le moment vaut F × d, où d est le bras de levier : la distance entre le point et le support de la force, mesurée perpendiculairement à ce support."],
    ["Le moment d'une force F en un point situé sur son support", null, "M = F × d : si le point est sur le support de la force, que vaut la distance d ?"],
    ["n'arrive pas à desserrer un écrou", null, "M = F × d : sans augmenter F, sur quoi peut-il agir ?"],
    ["que représentent L, M et N", null, "Un torseur a deux parties : la résultante (X, Y, Z, en N) et le moment en un point. À laquelle appartiennent L, M et N ?"],
    ["la résultante est un champ", null, "La résultante dépend-elle du point où l'on écrit le torseur ? Et le moment, qui dépend d'un bras de levier ?"],
    ["Quand peut-on ramener l'étude à un problème plan", null, "Pour travailler dans un plan, il faut que tout soit symétrique par rapport à ce plan : la forme du mécanisme, mais aussi… ?"],
    ["Quelle liaison parfaite transmet ce torseur", null, "Chaque composante nulle du torseur laisse un mouvement possible : une force nulle selon x laisse la translation Tx, un moment nul autour de x laisse la rotation Rx. Quels mouvements restent ?"],
    ["Quelle liaison a pour mobilités", null, "Compte les mobilités et regarde leur type (translations, rotations) : quelle liaison du tableau du cours les laisse ?"],
    ["Combien d'inconnues apporte", null, "En problème plan, une liaison apporte autant d'inconnues que de mouvements qu'elle empêche dans le plan (Tx, Ty, Rz) : que bloque-t-elle ?"],
    ["Quelle action ne peut-elle pas transmettre", null, "Une liaison parfaite ne transmet aucune action selon ses mobilités : autour de quel axe le pivot laisse-t-il tourner ?"],
    ["Une liaison parfaite possède", null, "Un torseur a 6 composantes, et chaque mobilité de la liaison en annule une."],
    ["Le PFS suffit-il pour trouver toutes les actions inconnues", null, "Compte les inconnues de chaque liaison en problème plan, puis compare au nombre d'équations du PFS dans le plan : 3."],
    ["la biellette 7 (poids négligé) est articulée", null, "Un solide soumis à deux actions seulement : à quelles conditions peut-il rester en équilibre ? Pense à une corde tendue entre deux points."],
    ["Abri suspendu : on isole le panneau", null, "N'écris dans le bilan que les actions des pièces qui touchent le panneau isolé, plus son poids : par où le panneau est-il tenu ?"],
    ["Dans quel ordre mène-t-on une étude de dimensionnement", null, "On ne calcule la résistance d'une pièce qu'après avoir trouvé les actions qu'elle subit, et on ne les trouve qu'après l'avoir isolée et avoir modélisé ses liaisons : par quoi commence-t-on ?"]
  ];
  /* ---------- S7 · Statique : frottement et adhérence (lois de Coulomb) ---------- */
  const fsub = (s) => String(s).replace(/\bfs\b/, "f_s").replace(/φs/, "φ_s");   // « fs = 0,8 » : le s en indice
  I["tsi-s7-frottement"] = [
    ["Effort tangentiel maximal avant glissement", (b, q, x) => D("contact", { N: b[1], T: "T max = ?", L: [b[0], "f_s = " + x[0]] }), "À la limite du glissement : T<sub>max</sub> = f<sub>s</sub> × N."],
    ["est inclinée de", (b) => { const n = /normal/.test(b[2]); return D("contact", { A: "A_2/1 = " + b[0], phi: b[1], N: n ? "N_2/1 = ?" : "N_2/1", T: n ? "T_2/1" : "T_2/1 = ?" }); },
      (b) => (/normal/.test(b[2]) ? "N est la partie de A le long de la normale : N = A × cos(angle)." : "T est la partie de A le long du contact : T = A × sin(angle).") + " Calculatrice en degrés."],
    ["pour la faire démarrer", (b, q, x) => D("contact", { m: b[0], F: "F = ?", L: ["f_s = " + x[1], "g = 9,81 m/s²"] }), "Deux étapes : <b>1.</b> le sol porte le poids : N = m × g. <b>2.</b> elle démarre quand F atteint f<sub>s</sub> × N."],
    ["au dynamomètre", (b) => D("contact", { m: b[0], F: b[1], L: ["il démarre", "f_s = ?"] }), `Deux étapes : <b>1.</b> N = m × g. <b>2.</b> au démarrage, T = F, donc f<sub>s</sub> = ${F("F", "N")}.`],
    ["Essais de décollement", null, `Pour chaque essai, f<sub>s</sub> = ${F("T", "N")}. Fais ensuite la moyenne des trois valeurs.`],
    ["plaquée avec", (b, q, x) => D("contact", { N: b[0], T: b[1], L: ["f_s = " + x[1], "adhérence", "ou glissement ?"] })],
    ["Frein à disque de VTT", (b) => D("frein", { N: b[0], r: b[2], L: [b[1], "2 plaquettes", "couple = ?"] }), "Trois étapes : <b>1.</b> une plaquette freine avec T = f × N. <b>2.</b> il y en a deux : 2 × T. <b>3.</b> couple = 2 × T × rayon, avec le rayon en mètres."],
    ["Une caisse glisse vers la droite", () => D("contact", { mvt: "la caisse glisse", L: ["T_sol/caisse :", "quel sens ?"] })],
    ["Angle de frottement mesuré", (b) => D("contact", { A: "A_2/1", N: "N", T: "T", phi: b[0], L: ["f = ?"] }), "f = tan φ, calculatrice en degrés."],
    ["Demi-angle au sommet du cône", (b, q, x) => D("contact", { cone: "φ_s = ?", L: [b[0], "f_s = " + x[0]] }), "tan φ<sub>s</sub> = f<sub>s</sub>, donc φ<sub>s</sub> = arctan(f<sub>s</sub>) : touche tan⁻¹, calculatrice en degrés."],
    ["Pour tenir la pièce en équilibre", (b) => D("contact", { cone: fsub(b[0]), L: ["pour l'équilibre,", "A_2/1 devrait être", "inclinée de " + b[1], "sur la normale"] })],
    ["Équilibre strict", (b) => D("contact", { N: b[0], T: b[1], A: "A_2/1", phi: "φ_s = ?" }), `Deux étapes : <b>1.</b> tan φ<sub>s</sub> = ${F("T", "N")}. <b>2.</b> φ<sub>s</sub> = arctan de ce nombre : touche tan⁻¹, calculatrice en degrés.`],
    ["À la limite du glissement", (b, q, x) => D("contact", { N: b[0], T: "T = f_s × N", A: "A_2/1 = ?", L: ["f_s = " + x[1]] }), "Deux étapes : <b>1.</b> T = f<sub>s</sub> × N. <b>2.</b> N et T sont perpendiculaires : A = √(N² + T²)."],
    ["que l'on incline progressivement", (b, q, x) => D("plan", { a: "α = ?", L: [b[0], "f_s = " + x[0], "elle commence", "à glisser"] }), "Elle commence à glisser quand tan α = f<sub>s</sub>, donc α = arctan(f<sub>s</sub>) : touche tan⁻¹, calculatrice en degrés."],
    ["On incline une planche", (b) => D("plan", { a: b[0], L: ["le bloc commence", "à glisser", "f_s = ?"] }), "À la limite, f<sub>s</sub> = tan α, calculatrice en degrés."],
    ["reste immobile sur un plan incliné de", (b, q) => { const tg = /tangentiel/.test(q.enonce); return D("plan", { m: b[0], a: b[1], P: "P", N: tg ? "" : "N = ?", T: tg ? "T = ?" : "" }); },
      (b, q) => "Deux étapes : <b>1.</b> le poids, P = m × g. <b>2.</b> " + (/tangentiel/.test(q.enonce) ? "le frottement retient la partie du poids qui tire le long du plan : T = P × sin α." : "le plan porte la partie du poids qui appuie dessus : N = P × cos α.") + " Calculatrice en degrés."],
    ["est posée sur un plan incliné de", (b, q, x) => D("plan", { a: b[1], L: [b[0], "f_s = " + x[0], "immobile,", "ou elle glisse ?"] })],
    ["Si on double la masse du bloc", () => D("plan", { m: "masse × 2", a: "angle limite = ?" })],
    ["soumise seulement à son poids", () => D("plan", { P: "P", L: ["A_2/1 : quelle", "direction ?"] })],
    ["vers le haut d'une rampe", (b) => D("plan", { m: b[0], a: b[2], F: "F = ?", L: [b[3], "vitesse constante"] }), "Vitesse constante : les forces s'équilibrent. Trois étapes, avec P = m × g : <b>1.</b> ce qui tire vers le bas de la rampe : P × sin α. <b>2.</b> le frottement : f × N, avec N = P × cos α. <b>3.</b> la poussée équilibre les deux : F = P × sin α + f × P × cos α."],
    ["Poussée maximale avant patinage", (b) => D("contact", { roues: true, m: b[0], F: "poussée max = ?", L: [fsub(b[1]), "toutes roues", "motrices"] }), "Deux étapes : <b>1.</b> toutes les roues sont motrices : N = le poids = m × g. <b>2.</b> poussée max = f<sub>s</sub> × N."],
    ["doit pousser avec", (b, q, x) => D("contact", { roues: true, m: "m = ?", F: "poussée : " + b[0], L: ["f_s = " + x[0], "toutes roues", "motrices"] }), `Deux étapes : <b>1.</b> il faut un appui N = ${F("poussée", "f<sub>s</sub>")}. <b>2.</b> cet appui est le poids du robot : m = ${F("N", "g")}.`],
    ["VTT + cycliste", (b, q, x) => D("roue", { N: "N", T: "traction max = ?", L: ["VTT + cycliste :", b[0] + ", dont " + b[1], "sur cette roue", "sol : f_s ≈ " + x[2]] }),
      (b) => `Deux étapes : <b>1.</b> la charge sur la roue arrière : N = ${F(b[1].replace(/\s*%/, ""), "100")} × m × g. <b>2.</b> traction max = f<sub>s</sub> × N.`],
    ["Roue arrière de VTT", (b, q, x) => D("roue", { d: b[0], N: b[1], T: "T", C: "couple max = ?", L: ["f_s = " + x[2]] }), "Deux étapes : <b>1.</b> l'effort du sol sur le pneu : T = f<sub>s</sub> × N. <b>2.</b> couple = T × rayon, avec le rayon en mètres (la moitié du diamètre)."],
    ["freinage sur les 4 roues", (b, q, x) => D("vehicule", { m: b[0], F: "F = ? kN", frein: true, L: ["freinage max", "sur les 4 roues", /mouillée/.test(q.enonce) ? "route mouillée" : "route sèche", "f_s = " + x[2]] }), "Deux étapes : <b>1.</b> N = le poids = m × g. <b>2.</b> freinage max = f<sub>s</sub> × N, en newtons ; divise par 1 000 pour des kN."],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["ne dépend pas…", null, "f<sub>s</sub> dépend des deux matériaux et de leur état (sec, mouillé, lubrifié, rugueux). Pense à une brique posée à plat, puis sur la tranche : faut-il pousser plus fort ?"],
    ["Dans une liaison parfaite (frottement négligé)", null, "Sans frottement, la composante tangentielle T est nulle : quelle composante reste, et quelle est sa direction ?"],
    ["Pour mettre une armoire en mouvement", null, "Au démarrage, le contact adhère ; ensuite, il glisse. Lequel des deux coefficients, f<sub>s</sub> ou f, est le plus grand ?"],
    ["Le cône de frottement au point de contact", null, "Sur quelle droite est portée la composante normale N ? Jusqu'à quel angle l'action R peut-elle s'en écarter sans que le contact glisse ?"],
    ["D'après le cours, quel est le coefficient d'adhérence du contact", null, "Cherche dans le tableau des coefficients du cours. Repère : plus le contact glisse facilement (le téflon, par exemple), plus le coefficient est petit."],
    ["Freinage d'urgence sans ABS", null, "Roues bloquées, le pneu glisse sur la route : on passe de l'adhérence au frottement. Lequel des deux coefficients est le plus grand ?"],
    ["En VTT, dans une montée très raide", null, "La poussée maximale de la roue arrière vaut T = f<sub>s</sub>·N : sans changer de pneu, sur quoi peux-tu agir pour l'augmenter ?"],
    ["Robot sumo : avant chaque combat, on nettoie les pneus", null, "La poussée maximale vaut T = f<sub>s</sub>·N : que changent des pneus propres, et le lest posé au-dessus des roues motrices ?"]
  ];
  /* ---------- S11 · Dynamique : PFD, moments d'inertie, inertie ramenée, énergie cinétique ---------- */
  const coupe = (s, n) => String(s).split(" ").reduce((L, m) => { const d = L[L.length - 1]; if (d && (d + " " + m).length <= n) L[L.length - 1] = d + " " + m; else L.push(m); return L; }, []);   // une phrase en lignes courtes
  const kRed = (s) => String(s).split("/")[1] || "k";   // « r = 1/40 » → « 40 »
  const OMEGA = `ω = ${F("2π × N", "60")}, en rad/s`, VMS = "la vitesse en m/s (les km/h divisés par 3,6)";
  I["tsi-s11-dynamique"] = [
    ["le chariot et sa charge (", (b) => D("pontRoulant", { m: b[0], a: b[1], F: "F = ?", Fr: b[2] ? "F_r = " + b[2] : "", L: b[2] ? [] : ["résistances", "négligées"] }),
      (b) => b[2] ? "Les forces le long du mouvement : F − F<sub>r</sub> = m × a. Donc F = m × a + F<sub>r</sub>, en newtons." : "Les forces le long du mouvement : F = m × a, en newtons (m en kg, a en m/s²)."],
    ["elle passe de 0 à", (b) => D("rame", { m: b[0], v: "0 → " + b[1], F: "F = ? kN", L: ["en " + b[2], "résistances", "négligées"] }),
      `Trois étapes : <b>1.</b> ${VMS}. <b>2.</b> a = ${F("V", "t")}. <b>3.</b> F = m × a, avec m en kg (1 t = 1 000 kg) ; divise par 1 000 pour des kN.`],
    ["fournissent un effort de traction de", (b) => D("rame", { m: b[0], F: "F = " + b[1], L: ["résistances", "négligées", "a = ?"] }), `a = ${F("F", "m")}, avec F en newtons (1 kN = 1 000 N) et m en kg (1 t = 1 000 kg).`],
    ["Cabine d'ascenseur chargée", (b) => D("cabine", { m: b[0], T: "T = ?", P: "P = m × g", v: "haut", a: b[2], L: ["elle démarre", b[1], "g = 9,81 m/s²"] }),
      "Les forces le long du câble, vers le haut : T − m × g = m × a. Donc T = m × (g + a)."],
    ["qui monte et ralentit", (b) => D("cabine", { m: b[0], T: "T = ?", P: "P = m × g", v: "haut", a: b[2], aBas: true, L: ["elle monte", "et " + b[1] + " :", "décélération", "g = 9,81 m/s²"] }),
      "Elle ralentit en montant : son accélération est dirigée vers le bas. T − m × g = m × (− a), donc T = m × (g − a)."],
    ["un capteur mesure une tension de câble", (b) => D("cabine", { m: b[1], T: b[0], P: "P = m × g", v: "haut", a: "a = ?", L: ["démarrage", "en montée", "g = 9,81 m/s²"] }),
      `T − m × g = m × a, donc a = ${F("T", "m")} − g.`],
    ["Cabine de téléphérique", (b) => D("plan", { a: b[1], m: b[0], P: "P", cable: "F = ? kN", L: ["au départ :", "a = " + b[2], "frottements", "négligés"] }),
      "Deux étapes : <b>1.</b> le poids tire vers le bas de la pente avec P × sin α (P = m × g, calculatrice en degrés). <b>2.</b> F − P × sin α = m × a, donc F = m × a + P × sin α, en newtons ; divise par 1 000 pour des kN."],
    ["s'arrête en", (b) => D("rame", { v: b[0] + " → 0", L: ["arrêt en " + b[1], "a = ?", "(négative :", "elle freine)"] }),
      `Deux étapes : <b>1.</b> ${VMS}. <b>2.</b> a = ${F("vitesse finale − vitesse de départ", "durée")} ; la vitesse finale est 0, donc a est négative.`],
    ["Ascenseur de masse m : pendant", (b) => D("cabine", { T: "T", P: "m·g", v: /arrêt/.test(b[0]) ? "" : /descente/.test(b[0]) ? "bas" : "haut", L: coupe(b[0] + " :", 18).concat(["T comparée à m·g ?"]) })],
    ["Le câble exerce sur la cabine une force de", () => D("cabine", { T: "câble → cabine : 8 000 N", L: ["et la cabine", "sur le câble ?"] })],
    ["monte à vitesse constante", () => D("cabine", { T: "T = ?", P: "m·g", v: "haut", L: ["vitesse", "constante"] })],
    ["Démarrage d'un moteur :", null, `Deux étapes : <b>1.</b> dans le tableau, la vitesse atteinte et la durée du démarrage (là où N cesse d'augmenter) ; ${OMEGA}. <b>2.</b> α = ${F("ω", "durée du démarrage")}.`],
    ["Rotor + volant", (b) => D("arbre", { J: b[0], C: "C_m = ?", N: "0 → " + b[1], L: ["en " + b[2], b[3] ? "C_r = " + b[3] : "C_r négligé"] }),
      `Trois étapes : <b>1.</b> ${OMEGA}. <b>2.</b> α = ${F("ω", "t")}. <b>3.</b> C<sub>m</sub> − C<sub>r</sub> = J × α, donc C<sub>m</sub> = J × α + C<sub>r</sub>.`],
    ["Machine d'inertie", (b) => D("arbre", { J: b[0], C: "C_m = " + b[1], N: "0 → " + b[3], L: ["C_r = " + b[2], "durée = ?"] }),
      `Trois étapes : <b>1.</b> α = ${F("C<sub>m</sub> − C<sub>r</sub>", "J")}. <b>2.</b> ${OMEGA}. <b>3.</b> t = ${F("ω", "α")}.`],
    ["Arbre d'inertie", (b) => D("arbre", { J: b[0], C: "C_m = " + b[1], L: ["C_r = " + b[2], "α = ?"] }), `C<sub>m</sub> − C<sub>r</sub> = J × α, donc α = ${F("C<sub>m</sub> − C<sub>r</sub>", "J")}, en rad/s².`],
    ["pour l'arrêter en", (b) => D("arbre", { J: b[0], N: b[1] + " → 0", C: "C_f = ?", frein: true, L: ["arrêt en " + b[2]] }),
      `Trois étapes : <b>1.</b> ${OMEGA}. <b>2.</b> la décélération α = ${F("ω", "t")}. <b>3.</b> C<sub>f</sub> = J × α.`],
    ["Un élève écrit α", () => D("arbre", { N: "0 → 1 500 tr/min", L: ["en 3 s", "α = ? rad/s²"] })],
    ["Manège :", (b) => D("inertie", { forme: "points", n: parseInt(b[0], 10), d: b[2], L: [b[0], "de " + b[1] + " chacune", "J = ?"] }),
      "Une masse ponctuelle : J = m × d². Pour toutes les nacelles : J = nombre de nacelles × m × d²."],
    ["Tambour d'enroulement assimilé", (b) => D("inertie", { forme: "cylindre", m: "m = " + b[1], D: "Ø " + b[2], L: [b[0], "J = ?"] }),
      `Deux étapes : <b>1.</b> le rayon en mètres, R = ${F("D", "2")} (1 mm = 0,001 m). <b>2.</b> J = ${F("1", "2")} × m × R².`],
    ["disque plein en acier", (b) => D("inertie", { forme: "cylindre", D: "Ø " + b[0], e: b[1], L: ["acier :", "ρ = 7 800 kg/m³", "J = ?"] }),
      `Trois étapes, tout en mètres : <b>1.</b> R = ${F("D", "2")} ; le volume du disque, π × R² × épaisseur. <b>2.</b> m = ρ × volume. <b>3.</b> J = ${F("1", "2")} × m × R².`],
    ["Boule de broyeur", (b) => D("inertie", { forme: "sphere", m: "m = " + b[0], D: "Ø " + b[1], L: ["sphère pleine", "J = ?"] }),
      `Deux étapes : <b>1.</b> R = ${F("D", "2")}, en mètres. <b>2.</b> sphère pleine : J = ${F("2", "5")} × m × R².`],
    ["Couronne de volant", (b) => D("inertie", { forme: "creux", m: "m = " + b[0], De: b[1], Di: b[2], L: ["J = ?"] }),
      `Deux étapes : <b>1.</b> les rayons en mètres, R<sub>1</sub> = ${F("D extérieur", "2")} et R<sub>2</sub> = ${F("D intérieur", "2")}. <b>2.</b> J = ${F("1", "2")} × m × (R<sub>1</sub>² + R<sub>2</sub>²).`],
    ["On le remplace par un tambour de", (b) => { const k = b[2].replace(/\s*fois plus grand/, ""); return D("inertie", { forme: "deux", k, J1: "J_1 = " + b[0], J2: "J_2 = ?", L: [b[1], "rayon × " + k] }); },
      (b) => { const k = b[2].replace(/\s*fois plus grand/, ""); return `Même masse, même forme : J est proportionnel au rayon au carré. Rayon × ${k}, donc J × ${k}², soit J<sub>2</sub> = ${k}² × J<sub>1</sub>.`; }],
    ["Quelle formule donne le moment d'inertie", (b) => { const f = b[0];
      if (/ponctuelle/.test(f)) return D("inertie", { forme: "points", n: 1, d: "d", m: "m", L: ["une masse", "ponctuelle", "J = ?"] });
      if (/cylindre plein/.test(f)) return D("inertie", { forme: "cylindre", m: "masse m", D: "Ø = 2R", L: ["cylindre plein", "J = ?"] });
      if (/sphère/.test(f)) return D("inertie", { forme: "sphere", m: "masse m", D: "Ø = 2R", L: ["sphère pleine", "J = ?"] });
      if (/creux/.test(f)) return D("inertie", { forme: "creux", m: "masse m", R1: "R_1", R2: "R_2", L: ["cylindre creux", "J = ?"] });
      return D("inertie", { forme: "pave", A: "A", B: "B", L: ["masse m", "J = ?"] }); }],
    ["Deux volants de même masse", () => D("inertie", { forme: "pleinCouronne", L: ["même masse,", "même diamètre :", "J le plus grand ?"] })],
    ["réducteur de rapport", (b) => D("chaine", { blocs: [["moteur", b[0].replace(/^Jm/, "J_m")], ["réducteur", b[1]], ["tambour", b[2].replace(/^Jc/, "J_c")]], bas: "inertie vue du moteur : J_éq = ?" }),
      (b) => `Le tambour, vu du moteur, compte pour J<sub>c</sub> × r², avec r = ${F("1", kRed(b[1]))}. Donc J<sub>éq</sub> = J<sub>m</sub> + ${F("J<sub>c</sub>", kRed(b[1]) + "²")}.`],
    ["se déplaçant à", (b) => D("pontRoulant", { m: b[0], v: "v = " + b[1], N: b[2], L: ["J de la charge", "ramenée", "au moteur = ?"] }),
      `Deux étapes : <b>1.</b> ω<sub>m</sub> = ${F("2π × N", "60")}, en rad/s. <b>2.</b> même énergie cinétique, vue du moteur : ${F("1", "2")} × J × ω<sub>m</sub>² = ${F("1", "2")} × m × v², donc J = ${F("m × v²", "ω<sub>m</sub>²")}.`],
    ["Treuil d'ascenseur", (b) => D("monteCharge", { tambour: "Ø " + b[1], red: b[2], m: "m = " + b[0], notes: ["rotor : " + b[3].replace(/^Jm/, "J_m"), "J totale ramenée", "au moteur = ?"] }),
      (b) => `Trois étapes : <b>1.</b> R = ${F("D", "2")}, en mètres. <b>2.</b> la cabine, vue du moteur : J<sub>cabine</sub> = m × R² × r² = ${F("m × R²", kRed(b[2]) + "²")}. <b>3.</b> J<sub>éq</sub> = J<sub>m</sub> + J<sub>cabine</sub>.`],
    ["suspendue à un tambour", (b) => D("monteCharge", { m: "m = " + b[0], tambour: "Ø " + b[1], red: b[2], moteur: "C_r = ?", notes: ["rendement 1", "g = 9,81 m/s²"] }),
      (b) => `Trois étapes : <b>1.</b> R = ${F("D", "2")}, en mètres. <b>2.</b> au tambour : C = m × g × R. <b>3.</b> le réducteur le divise : C<sub>r</sub> = ${F("C", kRed(b[2]))}.`],
    ["Ascenseur : inertie ramenée", (b) => D("arbre", { J: b[0].replace(/^Jéq/, "J_éq"), C: "C_m = ?", N: "0 → " + b[2], L: ["C_r = " + b[1], "en " + b[3]] }),
      `Trois étapes : <b>1.</b> ${OMEGA}. <b>2.</b> α = ${F("ω", "t")}. <b>3.</b> C<sub>m</sub> = J<sub>éq</sub> × α + C<sub>r</sub>.`],
    ["Temps de démarrage jusqu'à", (b) => D("arbre", { J: "J_éq = " + b[0], C: "C_m = " + b[1], N: "0 → " + b[3], L: ["C_r = " + b[2], "durée = ?"] }),
      `Trois étapes : <b>1.</b> α = ${F("C<sub>m</sub> − C<sub>r</sub>", "J<sub>éq</sub>")}. <b>2.</b> ${OMEGA}. <b>3.</b> t = ${F("ω", "α")}.`],
    ["Vue du moteur, quelle inertie", () => D("chaine", { blocs: [["moteur", "J_m = 0,01 kg·m²"], ["réducteur", "r = 1/50"], ["tambour", "J_c = 10 kg·m²"]], bas: "vue du moteur : la plus grande ?" })],
    ["Énergie cinétique, en MJ", (b) => D("rame", { m: b[0], v: b[1], L: ["énergie", "cinétique = ? MJ"] }),
      `Trois étapes : <b>1.</b> ${VMS}. <b>2.</b> W = ${F("1", "2")} × m × V², avec m en kg (1 t = 1 000 kg). <b>3.</b> 1 MJ = 1 000 000 J.`],
    ["Énergie stockée, en kJ", (b) => D("arbre", { J: b[0], N: b[1], L: ["énergie", "stockée = ? kJ"] }),
      `Deux étapes : <b>1.</b> ${OMEGA}. <b>2.</b> W = ${F("1", "2")} × J × ω², en joules ; divise par 1 000 pour des kJ.`],
    ["On veut stocker", (b) => D("arbre", { J: "J = ?", N: b[1], L: ["énergie à", "stocker : " + b[0]] }),
      `Trois étapes : <b>1.</b> l'énergie en joules (1 kJ = 1 000 J). <b>2.</b> ${OMEGA}. <b>3.</b> W = ${F("1", "2")} × J × ω², donc J = ${F("2 × W", "ω²")}.`],
    ["Le métro passe de", () => D("rame", { v: "40 → 80 km/h", L: ["énergie", "cinétique × ?"] })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["loi de Newton : dans un repère galiléen", null, "Si les forces se compensent, leur somme est nulle : que vaut alors l'accélération, et que devient la vitesse ?"],
    ["Quelles équations du PFD écrire pour", null, "Le solide bouge-t-il ? En translation (une force donne une accélération), en rotation autour d'un axe fixe (un couple donne une accélération angulaire), ou les deux à la fois ? Immobile, c'est la statique."],
    ["Dans ΣM = J·α, les unités sont", null, "Un couple se mesure en N·m, une accélération angulaire en rad/s² : quelle unité reste pour J ?"],
    ["Pourquoi l'inertie d'une charge ramenée à l'arbre moteur", null, "Pense à l'énergie cinétique ½·J·ω² : elle est la même, que l'on regarde la charge ou l'arbre moteur. Comment la vitesse de la charge se déduit-elle de celle du moteur ?"],
    ["Au freinage, un métro récupère une partie", null, "Une machine électrique marche dans les deux sens : en moteur, elle reçoit de l'électricité ; au freinage, entraînée par les roues, que peut-elle faire ?"]
  ];
  /* ---------- Robot sumo · adhérence, statique, exigences ---------- */
  const nbx = (s) => parseFloat(String(s).replace(/[^\d,]/g, "").replace(",", ".")) || 0;   // « e = 120 mm » → 120
  const Nr_ = (s) => String(s).replace(/^Nr/, "N_r");
  const MOM_R = `les moments autour du contact de la bille : N<sub>r</sub> × e = P × (e − d), donc N<sub>r</sub> = ${F("P × (e − d)", "e")}`;
  I["tsi-sumo-adherence"] = [
    ["Coefficient d'adhérence gomme / PVC", (b) => D("sumo", { Nr: Nr_(b[1]), T: "F_max = ?", L: [b[0]] }), "F<sub>max</sub> = µ × N<sub>r</sub>."],
    ["bille folle à l'avant, e =", (b) => D("sumo", { e: b[1], d: b[2], xG: nbx(b[2]) / nbx(b[1]), P: "P", Nr: "N_r", Nb: "N_b", T: "F_max = ?", L: [b[0], b[3]] }),
      `Trois étapes : <b>1.</b> P = m × g. <b>2.</b> ${MOM_R}. <b>3.</b> F<sub>max</sub> = µ × N<sub>r</sub>.`],
    ["pour calculer sa poussée maximale, on multiplie µ par", () => D("sumo", { P: "P", Nr: "N_r", Nb: "N_b", T: "F_max", L: ["F_max = µ × ?"] })],
    ["commence à glisser quand l'inclinaison atteint", (b) => D("plan", { a: b[0], L: ["le patin commence", "à glisser", "µ = ?"] }), "µ = tan α, calculatrice en degrés."],
    ["On veut vérifier au plan incliné une gomme", (b) => D("plan", { a: "α = ?", L: ["gomme annoncée :", b[0], "à quel angle", "glisse-t-elle ?"] }),
      "À la limite du glissement, tan α = µ, donc α = arctan(µ) : touche tan⁻¹, calculatrice en degrés."],
    ["est tiré horizontalement au dynamomètre", (b) => D("contact", { m: b[0], F: b[1], L: ["il décroche", "µ = ?"] }),
      `Deux étapes : <b>1.</b> N = m × g, avec m en kg (1 g = 0,001 kg). <b>2.</b> au décrochage, µ = ${F("F", "N")}.`],
    ["Trois essais au dynamomètre sur un patin de", (b) => D("contact", { m: b[0], F: "F", L: ["3 essais", "(le tableau)", "µ moyen = ?"] }),
      `Trois étapes : <b>1.</b> la moyenne des trois forces, ${F("F<sub>1</sub> + F<sub>2</sub> + F<sub>3</sub>", "3")}. <b>2.</b> N = m × g, avec m en kg. <b>3.</b> µ = ${F("F moyenne", "N")}.`],
    ["Trois mesures de µ au plan incliné", null, `Deux étapes : <b>1.</b> la moyenne des trois valeurs, et l'étendue (la plus grande moins la plus petite). <b>2.</b> dispersion = ${F("étendue", "moyenne")} × 100.`],
    ["ses roues patinent quand l'appareil indique", (b) => D("sumo", { dyna: b[0], Nr: Nr_(b[1]), T: "T", L: ["les roues patinent", "µ = ?"] }),
      `Au patinage, l'effort du sol sur les roues vaut µ × N<sub>r</sub> : c'est ce qu'indique le dynamomètre. Donc µ = ${F("F", "N<sub>r</sub>")}.`],
    ["le patin commence à glisser pour l'angle", () => D("plan", { a: "α", L: ["le patin commence", "à glisser", "µ = ?"] })],
    ["en ordre de marche", (b) => D("sumo", { P: "P = ?", L: [b[0] + " en ordre", "de marche", "g = 9,81 N·kg⁻¹"] }), "P = m × g, avec m en kg (1 g = 0,001 kg)."],
    ["sur l'ensemble des deux roues motrices", (b) => D("sumo", { e: b[1], d: b[2], xG: nbx(b[2]) / nbx(b[1]), P: "P", Nr: "N_r = ?", Nb: "N_b", L: [b[0], "à l'arrêt"] }),
      `Deux étapes : <b>1.</b> P = m × g. <b>2.</b> ${MOM_R}.`],
    ["du sol sur la bille folle", (b) => D("sumo", { e: b[1], d: b[2], xG: nbx(b[2]) / nbx(b[1]), P: "P", Nr: "N_r", Nb: "N_b = ?", L: [b[0], "à l'arrêt"] }),
      `Deux étapes : <b>1.</b> P = m × g. <b>2.</b> les moments autour du contact des roues : N<sub>b</sub> × e = P × d, donc N<sub>b</sub> = ${F("P × d", "e")}.`],
    ["Quelle part du poids (en %) repose sur les roues motrices", (b) => D("sumo", { e: b[0], d: b[1], xG: nbx(b[1]) / nbx(b[0]), P: "P", Nr: "N_r", Nb: "N_b", L: ["part du poids", "sur les roues", "motrices = ? %"] }),
      `Les moments autour du contact de la bille donnent N<sub>r</sub> = P × ${F("e − d", "e")} : la part du poids sur les roues motrices est ${F("e − d", "e")} × 100.`],
    ["On pose les deux roues motrices du robot", (b) => D("sumo", { balance: b[1], e: b[2], d: "d = ?", L: [b[0]] }),
      `Deux étapes : <b>1.</b> la part du poids sur les roues, ${F("masse lue", "m")}. <b>2.</b> cette part vaut ${F("e − d", "e")}, donc d = e × (1 − ${F("masse lue", "m")}).`],
    ["Robot isolé, à l'arrêt sur le dohyō horizontal", () => D("sumo", { L: ["robot isolé,", "à l'arrêt :", "actions extérieures ?"] })],
    ["Moment du poids au point de contact B", () => D("sumo", { e: "e", d: "d", P: "P", AB: true, L: ["M_B(P) = ?"] })],
    ["Un élève trouve N", () => D("sumo", { P: "P = 9,32 N", Nr: "N_r = 5,82 N", Nb: "N_b = 4,10 N", L: ["que penser ?"] })],
    ["Le calcul donne une poussée disponible", (b) => D("plaque", { titre: "EXIGENCE EX1", cases: [["poussée calculée", b[0].replace(/^[^=]*=\s*/, "")], ["exigence Ex1", "≥ 6,0 N"], ["écart relatif", "? %"]] }),
      `écart = ${F("|valeur − référence|", "référence")} × 100 : la référence est le niveau de l'exigence, 6,0 N.`],
    ["Le modèle (µ·N", (b) => D("sumo", { dyna: "F mesurée", L: ["modèle : " + b[0], "3 essais : le tableau", "écart = ? %"] }),
      `Deux étapes : <b>1.</b> la moyenne des trois mesures, ${F("F<sub>1</sub> + F<sub>2</sub> + F<sub>3</sub>", "3")}. <b>2.</b> écart = ${F("|moyenne − modèle|", "modèle")} × 100 : la référence est le modèle.`],
    ["Après changement de la gomme des roues", (b) => D("plaque", { titre: "ESSAIS DE POUSSÉE", cases: [["avant", b[0]], ["après", b[1]], ["dispersion", b[2]]] })],
    ["Un robot pèse", (b) => D("encombrement", { dims: b[1], L: ["masse : " + b[0], "Ex2 : masse ≤ 1,000 kg", "et ≤ 200 × 200 mm", "(en pointillés)", "verdict ?"] })],
    ["on recule la batterie, masse inchangée", (b) => D("sumo", { e: b[3], d: "d max = ?", P: "P", Nr: "N_r", T: b[0], L: [b[1], b[2]] }),
      `Trois étapes : <b>1.</b> il faut N<sub>r</sub> = ${F("F", "µ")}. <b>2.</b> P = m × g. <b>3.</b> N<sub>r</sub> = P × ${F("e − d", "e")}, donc d = e × (1 − ${F("N<sub>r</sub>", "P")}).`],
    ["quelle masse totale faudrait-il", (b) => D("sumo", { e: b[1], d: b[0], xG: nbx(b[0]) / nbx(b[1]), T: "F_max = " + b[3], L: [b[2], "m = ?"] }),
      `Deux étapes : <b>1.</b> il faut N<sub>r</sub> = ${F("F", "µ")}. <b>2.</b> N<sub>r</sub> = m × g × ${F("e − d", "e")}, donc m = ${F("N<sub>r</sub> × e", "g × (e − d)")}.`],
    ["Effort qui le ferait basculer vers l'arrière", (b) => D("sumo", { d: b[2], xG: nbx(b[2]) / 120, P: "P", F: "F = ?", hc: b[0].replace(/^hc/, "h_c"), AB: true, L: [b[1]] }),
      `Il bascule autour du contact A des roues. À la limite, les moments autour de A s'équilibrent : F × h<sub>c</sub> = P × d, donc F = ${F("P × d", "h<sub>c</sub>")}, avec P = m × g.`],
    ["Coefficient de sécurité au basculement", (b) => D("sumo", { d: b[3], xG: nbx(b[3]) / 120, P: "P", F: "F = " + b[0], hc: b[1].replace(/^hc/, "h_c"), AB: true, L: [b[2], "sécurité = ?"] }),
      `Trois étapes, autour du contact A des roues : <b>1.</b> le moment qui le retient (le poids) : P × d, avec P = m × g. <b>2.</b> le moment qui le renverse : F × h<sub>c</sub>. <b>3.</b> coefficient = ${F("P × d", "F × h<sub>c</sub>")}, d et h<sub>c</sub> dans la même unité.`],
    ["On rend la bille folle motrice", (b) => D("sumo", { P: "P", T: "F_max = ?", L: ["robot de " + b[0], b[1], "bille motrice :", "tout le poids", "sur des roues"] }),
      "Deux étapes : <b>1.</b> tout le poids est porté par des roues motrices : N = m × g. <b>2.</b> F<sub>max</sub> = µ × N."],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["« sans unité »", null, `µ = ${F("T", "N")} : quelle est l'unité de chacune des deux grandeurs ? Que reste-t-il quand on divise l'une par l'autre ?`],
    ["du dossier technique caractérise", null, "µ dépend des deux surfaces qui se touchent et de leur état (propre, poussiéreux, usé). Si on change de piste ou de pneu, µ change-t-il ?"],
    ["Avec des moteurs deux fois plus puissants, la poussée", null, "La poussée est limitée par la plus petite des deux limites : celle des moteurs, ou l'adhérence µ·N<sub>r</sub>. Laquelle limite déjà ici ?"],
    ["à quelle exigence se rattache le critère", null, "De quoi parle le critère : pousser l'adversaire, respecter le règlement, rester dans l'aire, trouver l'adversaire, se déplacer ? L'exigence a le même but."],
    ["Pour conclure sur Ex1, quelle référence", null, `Écart relatif = ${F("|valeur − référence|", "référence")} × 100 : la référence, c'est la valeur imposée par le cahier des charges.`],
    ["Un élève écrit : « écart =", null, `Écart relatif = ${F("|valeur − référence|", "référence")} × 100 : regarde les barres de part et d'autre de la différence.`],
    ["Quelle conclusion est rédigée comme on l'attend", null, "Une conclusion complète donne la valeur trouvée, la valeur exigée, la comparaison et la réponse (exigence satisfaite ou non)."],
    ["Sur quel terme cette modification agit-elle", null, "µ dépend des surfaces en contact ; N est l'effort qui appuie les roues motrices sur le sol. La modification change-t-elle les surfaces, l'appui, ou ni l'un ni l'autre ?"],
    ["un élève propose d'ajouter", null, "Avant de juger la poussée, relis le règlement (exigence Ex2) : la masse du robot est-elle limitée ?"],
    ["Reculer la batterie pour ramener G", null, "G se rapproche des roues motrices : l'effort N<sub>r</sub> sur ces roues augmente-t-il ? Et G se rapproche-t-il du point autour duquel le robot pourrait basculer ?"]
  ];
  /* ---------- Robot sumo · chaîne de puissance : moteur, réducteur, rendement, batterie ---------- */
  const expo = (s) => String(s).replace(/−(\d)/g, '<tspan dy="-4" font-size="75%">−$1</tspan><tspan dy="4">​</tspan>');   // « 10−3 », « m·s−1 » : l'exposant en haut
  const ix = (s) => String(s).replace(/ηr\b/g, "η_r").replace(/\bRi\b/g, "R_i").replace(/\bI0\b/g, "I_0").replace(/ωm\b/g, "ω_m").replace(/vroue\b/g, "v_roue").replace(/vrobot\b/g, "v_robot");
  const kR = (s) => String(s).split("/")[1] || "i";   // « 1/30 » → « 30 »
  const etaDe = (q) => ((/η<sub>r<\/sub> = ([\d,]+)/.exec(q.enonce) || [])[1] || "η_r");
  const CHAINE_MOT = [["moteur", ""], ["réducteur", ""], ["roue / sol", ""]];
  I["tsi-sumo-motorisation"] = [
    ["sur quel bloc place-t-on le paramètre", (b) => D("chaine", { blocs: [["source de", "tension"], ["résistance", "d'induit"], ["machine à", "courant continu"]] }) +
      D("chaine", { blocs: [["réducteur", ""], ["roue", ""], ["masse en", "translation"]], bas: "paramètre " + expo(ix(b[0])) + " : quel bloc ?" })],
    ["La simulation du modèle multiphysique donne une vitesse de roue", (b) => D("plaque", { titre: "VITESSE DE LA ROUE", cases: [["simulation", expo(b[0])], ["mesure (5 essais)", expo(b[1])], ["écart relatif", "? %"]] }),
      `écart = ${F("|mesure − simulation|", "simulation")} × 100 : la référence est la simulation.`],
    ["Critère d'acceptation du modèle", (b) => D("plaque", { titre: "MODÈLE DE LA ROUE", cases: [["écart", b[0]], ["critère", b[1]], ["dispersion", b[2]]] })],
    ["répartis également sur ses deux roues motrices de rayon", (b) => D("roue", { T: "T", C: "C = ? mN·m", L: ["poussée totale :", b[0], "sur 2 roues", b[1]] }),
      `Deux étapes : <b>1.</b> chaque roue pousse avec la moitié, T = ${F("F", "2")}. <b>2.</b> C = T × R, avec R en mètres ; × 1 000 pour des mN·m.`],
    ["Couple à la roue C", (b) => D("chaine", { blocs: [["moteur", "C_m = ?"], ["réducteur " + b[1], ix(b[2])], ["roue", b[0].replace(/^[^=]*=\s*/, "")]] }),
      (b) => `Le réducteur multiplie le couple par ${kR(b[1])}, mais en perd une partie : C<sub>m</sub> = ${F("C<sub>roue</sub>", kR(b[1]) + " × η<sub>r</sub>")}.`],
    ["Poussée totale", (b) => D("chaine", { blocs: [["moteur", "C_m = ? mN·m"], ["réducteur " + b[2], ix(b[3])], ["roue", "R = " + b[1]]], bas: "poussée totale " + b[0] + " sur 2 roues" }),
      (b) => `Trois étapes : <b>1.</b> chaque roue pousse avec ${F("F", "2")}. <b>2.</b> le couple à la roue, C<sub>roue</sub> = ${F("F", "2")} × R, R en mètres. <b>3.</b> C<sub>m</sub> = ${F("C<sub>roue</sub>", kR(b[2]) + " × η<sub>r</sub>")} ; × 1 000 pour des mN·m.`],
    ["Moteur à", (b) => D("chaine", { blocs: [["moteur", b[0]], ["réducteur", b[1]], ["roue", b[2]]], bas: "vitesse périphérique v = ?" }),
      (b) => `Trois étapes : <b>1.</b> la roue tourne ${kR(b[1])} fois moins vite : N<sub>roue</sub> = ${F("N<sub>m</sub>", kR(b[1]))}. <b>2.</b> ω = ${F("2π × N<sub>roue</sub>", "60")}. <b>3.</b> v = ω × R, avec R en mètres.`],
    ["Pour que le robot roule à", (b, q) => { const m = /rayon (\d+) mm, réducteur 1\/(\d+)/.exec(q.enonce) || [0, "?", "i"]; return D("chaine", { blocs: [["moteur", "N = ? tr/min"], ["réducteur", "1/" + m[2]], ["roue", "R = " + m[1] + " mm"]], bas: "le robot roule à " + expo(b[0]) }); },
      (b, q) => { const k = (/réducteur 1\/(\d+)/.exec(q.enonce) || [0, "i"])[1]; return `Trois étapes : <b>1.</b> ω<sub>roue</sub> = ${F("v", "R")}, R en mètres. <b>2.</b> le moteur tourne ${k} fois plus vite : ω<sub>m</sub> = ${k} × ω<sub>roue</sub>. <b>3.</b> N = ${F("60 × ω<sub>m</sub>", "2π")}, en tr/min.`; }],
    ["Convertis-la en tr/min", (b) => D("arbre", { N: ix(b[0]), L: ["N = ? tr/min"] }), `N = ${F("60 × ω", "2π")}.`],
    ["Au tachymètre : moteur à", (b) => D("chaine", { blocs: [["moteur", b[0]], ["réducteur", "1/i : i = ?"], ["roue", b[1]]] }), `i = ${F("N<sub>moteur</sub>", "N<sub>roue</sub>")}.`],
    ["Un moteur doit fournir C =", (b) => D("arbre", { C: b[0], L: [expo(b[1]), ix(b[2]), "I = ?"] }),
      `Le courant crée le couple, plus le courant à vide : I = ${F("C", "k")} + I<sub>0</sub>, avec C en N·m (1 mN·m = 0,001 N·m).`],
    ["Roues calées (adhérence supposée infinie)", (b) => D("mcc", { U: b[0], R: ix(b[1]), E: "E = 0", I: "I = ?", L: ["roues calées : le moteur", "ne tourne pas, E = 0"] }),
      `Le moteur ne tourne pas : E = 0. Donc U = R<sub>i</sub> × I, et I = ${F("U", "R<sub>i</sub>")}.`],
    ["Rotor bloqué, adhérence supposée infinie", (b, q) => D("chaine", { blocs: [["moteur", ix(b[1])], ["réducteur " + b[3], "η_r = " + etaDe(q)], ["roue", b[4]]], entree: b[0], sortie: "F = ?", bas: "rotor bloqué · " + expo(b[2]) }),
      (b) => `Quatre étapes : <b>1.</b> rotor bloqué, E = 0 : I = ${F("U", "R<sub>i</sub>")}. <b>2.</b> C<sub>m</sub> = k × I. <b>3.</b> à la roue : C = C<sub>m</sub> × ${kR(b[3])} × η<sub>r</sub>. <b>4.</b> F = ${F("C", "R")}, avec R en mètres.`],
    ["Force électromotrice E", (b) => D("mcc", { U: b[0], R: ix(b[1]), I: b[2], E: "E = ?" }), "Loi des mailles : U = E + R<sub>i</sub> × I, donc E = U − R<sub>i</sub> × I."],
    ["Vitesse de rotation ω", (b) => D("mcc", { U: b[0], R: ix(b[1]), I: b[2], E: "E", L: [expo(b[3]), "ω_m = ?"] }),
      `Deux étapes : <b>1.</b> E = U − R<sub>i</sub> × I. <b>2.</b> E = k × ω, donc ω<sub>m</sub> = ${F("E", "k")}, en rad/s.`],
    ["Vitesse périphérique de la roue", (b) => D("mcc", { U: b[0], R: ix(b[1]), I: b[2], E: "E", L: [expo(b[3]), "réducteur " + b[4] + ", roue " + b[5], "vitesse périphérique v = ?"] }),
      (b) => `Quatre étapes : <b>1.</b> E = U − R<sub>i</sub> × I. <b>2.</b> ω<sub>m</sub> = ${F("E", "k")}. <b>3.</b> la roue tourne ${kR(b[4])} fois moins vite : ω<sub>roue</sub> = ${F("ω<sub>m</sub>", kR(b[4]))}. <b>4.</b> v = ω<sub>roue</sub> × R, avec R en mètres.`],
    ["Essai à vide d'un moteur", (b) => D("mcc", { U: b[0], R: ix(b[3]), I: ix(b[1]), E: "E", L: ["essai à vide : " + b[2], "k = ?"] }),
      `Trois étapes : <b>1.</b> E = U − R<sub>i</sub> × I<sub>0</sub>. <b>2.</b> ω = ${F("2π × N", "60")}. <b>3.</b> k = ${F("E", "ω")} ; × 1 000 pour l'avoir en × 10<sup>−3</sup>.`],
    ["Chacun des deux moteurs absorbe", (b) => D("mcc", { U: b[1], I: b[0], L: ["deux moteurs comme celui-ci", "P absorbée = ?"] }), "P = U × I pour un moteur ; × 2 pour les deux."],
    ["en poussant l'adversaire avec", (b) => D("sumo", { F: "F = " + b[1], L: ["il avance à", expo(b[0]), "P utile = ?"] }), "P = F × v (F en N, v en m/s), en watts."],
    ["chaque moteur absorbe", (b) => D("chaine", { blocs: [["2 moteurs", b[2] + " chacun"], ["réducteurs", ""], ["roues", ""]], entree: b[3], sortie: b[0] + " à " + expo(b[1]), bas: "rendement global = ? %" }),
      `Trois étapes : <b>1.</b> P absorbée = 2 × U × I (deux moteurs). <b>2.</b> P utile = F × v. <b>3.</b> η = ${F("P utile", "P absorbée")} × 100.`],
    ["Pertes par effet Joule dans les induits", (b) => D("mcc", { R: ix(b[0]), I: "I = " + b[1], L: ["deux moteurs comme celui-ci", "pertes Joule = ?"] }), "Pertes Joule d'un moteur : R<sub>i</sub> × I² ; pour les deux moteurs, × 2."],
    ["Puissance perdue dans le réducteur", (b, q) => D("arbre", { C: "C = " + b[0], N: "ω = " + b[1], L: ["vers le réducteur", "η_r = " + etaDe(q), "pertes = ?"] }),
      "Deux étapes : <b>1.</b> la puissance reçue par le réducteur, P = C × ω, avec C en N·m (1 mN·m = 0,001 N·m). <b>2.</b> il en perd la part (1 − η<sub>r</sub>) : pertes = P × (1 − η<sub>r</sub>)."],
    ["Puissance perdue au contact roue-sol", (b) => D("roue", { T: "F = " + b[2], L: ["roue : " + expo(b[0]), "robot : " + expo(b[1]), "pertes = ?"] }),
      "La roue glisse un peu sur le sol : pertes = F × (v<sub>roue</sub> − v<sub>robot</sub>)."],
    ["Rendement du contact roue-sol", (b) => D("roue", { L: ["roue : " + expo(b[0]), "robot : " + expo(b[1]), "rendement = ? %"] }), `Même effort, vitesses différentes : η = ${F("v<sub>robot</sub>", "v<sub>roue</sub>")} × 100.`],
    ["Rendements : moteur", (b) => D("chaine", { blocs: [["moteur", "η = " + b[0]], ["réducteur", "η = " + b[1]], ["contact roue-sol", "η = " + b[2]]], bas: "rendement global = ? %" }), "En série, les rendements se multiplient ; × 100 pour l'avoir en %."],
    ["à quel poste correspondent les pertes", (b) => D("chaine", { blocs: CHAINE_MOT, bas: /\d/.test(b[0]) ? "pertes " + ix(b[0]) + " : quel poste ?" : "ces pertes : à quel poste ?" })],
    ["Pack NiMH", (b) => { const u = String(b[0]).split(/\s+–\s+/); return D("etiquetteBatterie", { U: u[0], Q: u[1] || "", E: "E = ? W·h" }); }, "E = U × Q, avec Q en A·h (les mA·h divisés par 1 000) : le résultat est en W·h."],
    ["Autonomie estimée", (b) => D("autonomie", { E: b[0], nom: "le robot", P: b[1], t: "? min" }),
      `Deux étapes : <b>1.</b> la durée en heures, t = ${F("Q", "I")}, avec Q en A·h (les mA·h divisés par 1 000). <b>2.</b> × 60 pour des minutes.`],
    ["Pendant un combat de", (b) => D("conso", { nom: "les moteurs", P: b[1], t: b[0], E: "E = ? J" }), "E = P × t, avec t en secondes (1 min = 60 s)."],
    ["Exprime cette énergie en kJ", (b) => D("plaque", { titre: "BATTERIE", cases: [["énergie stockée", b[0]], ["en kJ", "?"]] }), "1 W·h = 3 600 J : multiplie par 3 600, puis divise par 1 000 pour des kJ."],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Chaîne de puissance du robot sumo : quel composant assure la fonction", null, "Suis l'énergie de la batterie jusqu'au dohyō : alimenter (la source), distribuer (doser l'énergie sur un ordre), convertir (changer sa nature), transmettre (adapter vitesse et couple), agir (sur l'extérieur)."],
    ["Quelles grandeurs effort / flux caractérisent la puissance transmise", null, "Quelle énergie passe à cet endroit : électrique (tension, courant), mécanique de rotation (couple, vitesse angulaire) ou de translation (force, vitesse) ?"],
    ["Dans le robot, le pont en H", null, "Le pont en H est placé entre la batterie et les moteurs, et il reçoit les ordres du microcontrôleur : alimenter, distribuer, convertir ou transmettre ?"],
    ["On connaît le couple à la roue et on cherche le couple moteur", null, "Le réducteur multiplie le couple par i et en perd un peu : C<sub>roue</sub> = C<sub>moteur</sub> × i × η<sub>r</sub>. Isole C<sub>moteur</sub>."],
    ["À rotor bloqué, pourquoi le courant", null, "Rotor bloqué : ω = 0. Que vaut alors la force électromotrice E = k·ω, et que reste-t-il dans U = E + R·I ?"],
    ["Quel élément limite réellement la poussée du robot", null, "La poussée réelle est la plus petite des deux limites : celle que les moteurs peuvent fournir, ou celle que le contact roue-sol transmet sans patiner."],
    ["Un moteur doit fournir le couple C", null, "Le couple vient du courant en plus du courant à vide : C = k × (I − I<sub>0</sub>). Isole I."],
    ["Le rendement du contact vaut", null, `Le rendement vaut ${F("puissance en sortie", "puissance en entrée")}, avec P = F × V : l'effort est le même des deux côtés du contact, seules les vitesses changent.`],
    ["Sur le pack : «", null, "mA·h : un courant multiplié par une durée. Quelle grandeur est-ce ? Et pour avoir l'énergie, par quoi faut-il la multiplier ?"]
  ];
  /* ---------- Robot sumo · démarrage, freinage, inertie des roues, transfert de charge ---------- */
  const hG_ = (s) => String(s).replace(/^hG/, "h_G");
  const MOM_TR = `${F("m × a × h<sub>G</sub>", "e")}`;
  I["tsi-sumo-demarrage"] = [
    ["effort normal sur les roues motrices N", (b) => D("sumo", { Nr: Nr_(b[1]), T: "T max", a: "a max = ?", L: ["robot de " + b[0], b[2]] }),
      `Deux étapes : <b>1.</b> la poussée maximale du sol, T = µ × N<sub>r</sub>. <b>2.</b> a = ${F("T", "m")}.`],
    ["en avant de l'axe des roues motrices, µ", (b) => D("sumo", { e: b[1], d: b[2], xG: nbx(b[2]) / nbx(b[1]), P: "P", Nr: "N_r", Nb: "N_b", T: "T", a: "a max = ?", L: ["robot de " + b[0], b[3]] }),
      `Trois étapes : <b>1.</b> P = m × g, puis ${MOM_R}. <b>2.</b> T = µ × N<sub>r</sub>. <b>3.</b> a = ${F("T", "m")}.`],
    ["Quel effort tangentiel total le sol doit-il exercer", (b) => D("sumo", { T: "T = ?", a: "a = " + expo(b[1]), L: ["robot de " + b[0], "résistances", "négligées"] }), "PFD : T = m × a."],
    ["résistances au roulement f =", (b) => D("sumo", { T: b[0], a: "a = ?", L: ["résistances :", b[1], "masse " + b[2]] }), `PFD : T − f = m × a, donc a = ${F("T − f", "m")}.`],
    ["Effort normal minimal", (b) => D("sumo", { Nr: "N_r min = ?", T: "T", a: "a = " + expo(b[0]), L: ["robot de " + b[1], b[2]] }),
      `Deux étapes : <b>1.</b> il faut T = m × a. <b>2.</b> sans patinage, T ≤ µ × N<sub>r</sub>, donc N<sub>r</sub> = ${F("m × a", "µ")}.`],
    ["Trottinette électrique", (b) => D("sumo", { trott: true, e: "e = " + b[1], d: "d = " + b[2], xG: nbx(b[2]) / nbx(b[1]), P: "P", Nr: "N_r", T: "T", a: "a max = ?", L: [b[0] + " en charge", b[3]] }),
      `Trois étapes : <b>1.</b> P = m × g ; les moments autour du contact de la roue avant : N<sub>r</sub> = ${F("P × (e − d)", "e")}. <b>2.</b> T = µ × N<sub>r</sub>. <b>3.</b> a = ${F("T", "m")}.`],
    ["Durée pour atteindre", (b) => D("sumo", { a: "a = " + expo(b[0]), L: ["départ arrêté", "vitesse visée :", expo(b[1]), "durée = ? ms"] }), `t = ${F("v", "a")}, en secondes ; × 1 000 pour des ms.`],
    ["Distance parcourue pour atteindre", (b) => D("sumo", { a: "a = " + expo(b[0]), L: ["départ arrêté", "vitesse visée :", expo(b[1]), "distance = ? mm"] }),
      `Deux étapes : <b>1.</b> la durée, t = ${F("v", "a")}. <b>2.</b> la distance, x = ${F("1", "2")} × a × t², en mètres ; × 1 000 pour des mm.`],
    ["Vitesse atteinte au bout de", (b) => D("sumo", { a: "a = " + expo(b[0]), L: ["départ arrêté", "au bout de " + b[1], "v = ?"] }), "v = a × t, avec t en secondes (1 ms = 0,001 s)."],
    ["Distance parcourue en", (b) => D("sumo", { a: "a = " + expo(b[0]), L: ["départ arrêté", "pendant " + b[1], "distance = ? mm"] }),
      `x = ${F("1", "2")} × a × t², avec t en secondes ; × 1 000 pour des mm.`],
    ["Freinage roues motrices bloquées", (b) => D("sumo", { Nr: Nr_(b[1]), L: [b[0], b[2], "lancé à " + expo(b[3]), "roues bloquées :", "distance = ? mm"] }),
      `Trois étapes : <b>1.</b> la force de freinage, T = µ × N<sub>r</sub>. <b>2.</b> la décélération, a = ${F("T", "m")}. <b>3.</b> la distance, d = ${F("v²", "2 × a")}, en mètres ; × 1 000 pour des mm.`],
    ["Accélération constante minimale", (b) => D("sumo", { a: "a = ?", L: ["depuis l'arrêt :", expo(b[0]), "en " + b[1]] }), `v² = 2 × a × x, donc a = ${F("v²", "2 × x")}, avec x en mètres.`],
    ["Critère de l'exigence Ex5", (b, q) => { const c = (/≥ ([\d,]+ m·s−\d)/.exec(String(q.enonce).replace(/<[^>]+>/g, "")) || [0, ""])[1];
      return D("plaque", { titre: "EXIGENCE EX5 « SE DÉPLACER »", cases: [["le calcul donne", expo(b[0])], ["Ex5 demande", "≥ " + expo(c)]] }); }],
    ["assimilée à un disque homogène", (b) => D("roue", { L: ["disque homogène", "m = " + b[0], "R = " + b[1], "J = ?"] }),
      `J = ${F("1", "2")} × m × R², avec m en kg et R en m ; × 1 000 000 pour l'avoir en × 10<sup>−6</sup> kg·m².`],
    ["Les deux roues motrices ont chacune un moment d'inertie", (b) => D("arbre", { J: expo(b[0]), L: ["2 roues de rayon", b[1], "masse équivalente", "= ? g"] }),
      `Masse équivalente = ${F("2 × J", "R²")}, avec J en kg·m² et R en m ; × 1 000 pour des grammes.`],
    ["Accélération en tenant compte de leur inertie", (b) => D("sumo", { T: b[0], a: "a = ?", L: ["robot de " + b[1], "+ roues : " + b[3], "(masse équivalente)"] }),
      `Les roues comptent en plus pour leur masse équivalente : a = ${F("T", "m + m<sub>éq</sub>")}, les masses en kg.`],
    ["Erreur relative (en %) commise sur l'accélération", (b) => D("sumo", { T: b[0], L: ["robot de " + b[1], "roues : " + b[2], "erreur sur a = ? %"] }),
      `Deux étapes : <b>1.</b> a sans les roues = ${F("T", "m")} ; a avec les roues = ${F("T", "m + m<sub>éq</sub>")}. <b>2.</b> erreur = ${F("|a avec − a sans|", "a sans")} × 100.`],
    ["transfert de charge compris", (b) => D("sumo", { e: b[2], d: b[3], xG: nbx(b[3]) / nbx(b[2]), hG: hG_(b[4]), a: expo(b[0]), Nr: "N_r = ?", Nb: "N_b", L: [b[1]] }),
      `Deux étapes : <b>1.</b> à l'arrêt, N<sub>r</sub> = m × g × ${F("e − d", "e")}. <b>2.</b> l'accélération reporte en plus sur les roues motrices ${MOM_TR} : ajoute-le.`],
    ["Supplément de charge reporté sur les roues motrices", (b) => D("sumo", { e: b[1], hG: hG_(b[2]), a: "a = " + expo(b[3]), Nr: "N_r", L: ["robot de " + b[0], "supplément = ?"] }),
      `Supplément = ${MOM_TR}, avec h<sub>G</sub> et e dans la même unité.`],
    ["corrigé du transfert de charge", (b) => D("sumo", { e: b[2], d: b[3], xG: nbx(b[3]) / nbx(b[2]), hG: hG_(b[4]), a: "mesure : " + expo(b[0]), Nr: "N_r", T: "T", L: [b[1], b[5], "a permise = ?"] }),
      `Trois étapes : <b>1.</b> N<sub>r</sub> = m × g × ${F("e − d", "e")} + ${MOM_TR}, avec a mesurée. <b>2.</b> T = µ × N<sub>r</sub>. <b>3.</b> a permise = ${F("T", "m")}.`],
    ["Écart relatif mesure / modèle", (b) => D("plaque", { titre: "ACCÉLÉRATION AU DÉMARRAGE", cases: [["modèle statique", expo(b[0].replace(/^[^=]*=\s*/, ""))], ["mesure", expo(b[1])], ["écart relatif", "? %"]] }),
      `écart = ${F("|mesure − modèle|", "modèle")} × 100 : la référence est le modèle.`],
    ["(décélération)", (b) => D("sumo", { e: b[2], d: b[3], xG: nbx(b[3]) / nbx(b[2]), hG: hG_(b[4]), a: "freinage " + expo(b[0]), aRecul: true, Nr: "N_r = ?", Nb: "N_b", L: [b[1]] }),
      `Deux étapes : <b>1.</b> à l'arrêt, N<sub>r</sub> = m × g × ${F("e − d", "e")}. <b>2.</b> au freinage, la charge part vers l'avant : enlève ${MOM_TR}.`],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["quelle action mécanique extérieure met le robot en mouvement", null, "Une action extérieure vient de l'extérieur du robot : le moteur et le réducteur en font partie. Qui pousse le robot vers l'avant, au contact des roues ?"],
    ["Un constructeur affirme", null, `Sur route mouillée, l'adhérence limite l'accélération : a ≤ ${F("µ·N", "m")}. La puissance du moteur apparaît-elle dans cette limite ?`],
    ["On ajoute du lest exactement au centre de gravité", null, `a<sub>max</sub> = µ·g·${F("e − d", "e")} : la masse apparaît-elle dans cette formule ? Le lest change-t-il e ou d ?`],
    ["Le robot freine en bloquant ses roues motrices", null, "Au freinage, ce qui ralentit le robot, c'est l'action du sol sur les roues : jusqu'où peut-elle aller sans glisser ?"],
    ["Distance de freinage calculée", null, "Entre la détection de la bordure et le début du freinage, le robot roule encore pendant le temps de réaction : cette distance est-elle comptée dans le résultat ?"],
    ["Pour ramener l'inertie des roues à une masse équivalente", null, "Pour passer d'une rotation (J, ω) à une translation (m, v), il faut relier ω et v : quelle relation, pour une roue qui roule ?"],
    ["Négliger l'inertie des roues fausse l'accélération", null, "Compare l'erreur due à l'hypothèse à la dispersion des mesures : les mesures peuvent-elles voir une erreur aussi petite ?"],
    ["Au démarrage, l'inertie du robot reporte de la charge", null, "Dans une voiture qui accélère, on est plaqué vers l'arrière : vers quelles roues la charge se reporte-t-elle ?"],
    ["Quel paramètre explique principalement l'écart", null, "Le modèle statique ne tient pas compte du transfert de charge au démarrage : de quelle grandeur du robot dépend ce transfert ?"],
    ["Au freinage (roues motrices arrière bloquées), le transfert de charge", null, "Quand on freine, on est projeté vers l'avant : les roues arrière sont-elles plus ou moins chargées ?"]
  ];
  /* ---------- Robot sumo · commande : MLI, CAN, capteur de ligne, ultrasons, réaction, programme ---------- */
  const C343 = "c = 343 " + expo("m·s−1");
  const NDE = `N = ${F("U × 1 024", "3,30")}, partie entière`;
  I["tsi-sumo-commande"] = [
    ["impose au pont en H un rapport cyclique", (b) => { const a = Math.min(95, Math.max(5, nbx(b[1]))); return D("onde", { forme: "carre", zero: true, haut: b[2], th: a, tl: 100 - a, T: "une période", moy: "U moy = ?", L: [b[0], b[1]] }); },
      "U<sub>moy</sub> = α × U, avec α en nombre (30 % = 0,30)."],
    ["Quel rapport cyclique α (en %) faut-il imposer", (b) => { const r = Math.min(95, Math.max(5, 100 * nbx(b[1]) / (nbx(b[0]) || 1))); return D("onde", { forme: "carre", zero: true, haut: b[0], th: r, tl: 100 - r, T: "une période", moy: b[1], L: ["voulue : " + b[1], "α = ? %"] }); },
      `α = ${F("U<sub>moy</sub>", "U")} ; × 100 pour l'avoir en %.`],
    ["a une tension de référence", (b) => D("can", { bits: b[0], Vref: b[1].replace(/^Vref/, "V_ref"), L: ["quantum q = ? mV"] }), `q = ${F("V<sub>ref</sub>", "2<sup>n</sup>")}, avec n le nombre de bits ; × 1 000 pour des mV.`],
    ["Plus grande valeur numérique que peut renvoyer un CAN", (b) => D("can", { bits: b[0], N: "N max = ?" }), "Avec n bits, on compte de 0 à 2<sup>n</sup> − 1."],
    ["Le capteur de réflectance délivre", (b) => D("can", { Ue: b[0], bits: "10 bits", Vref: "V_ref = 3,30 V", N: "N = ?" }), NDE + "."],
    ["le programme lit N =", (b) => D("can", { Ue: "U_e = ?", bits: "10 bits", Vref: "V_ref = 3,30 V", N: b[0] }), `U = N × q, avec q = ${F("3,30", "1 024")} V.`],
    ["Valeur numérique du seuil placé à mi-distance", (b) => D("can", { bits: "10 bits", Vref: "V_ref = 3,30 V", N: "seuil = ?", L: ["blanc : " + b[0], "noir : " + b[1], "seuil au milieu"] }),
      `Deux étapes : <b>1.</b> chaque tension en nombre : ${NDE}. <b>2.</b> le seuil au milieu, ${F("N<sub>blanc</sub> + N<sub>noir</sub>", "2")}.`],
    ["Plus petite marge de bruit", (b) => D("seuil", { blanc: b[0], noir: b[1], seuil: b[2], bas: "plus petite marge = ? points" }),
      "Les deux marges : seuil − N<sub>noir</sub>, et N<sub>blanc</sub> − seuil. Garde la plus petite."],
    ["du capteur ultrasonore (c", (b) => D("ultrason", { d: "d = " + b[0], t: "aller-retour : Δt = ? ms", c: C343 }), `Le son fait l'aller et le retour : Δt = ${F("2 × d", "c")}, avec d en mètres ; × 1 000 pour des ms.`],
    ["Le capteur ultrasonore mesure un écho au bout de", (b) => D("ultrason", { d: "d = ? mm", t: "écho au bout de " + b[0], c: C343 }),
      `d = ${F("c × Δt", "2")}, avec Δt en secondes (1 µs = 0,000 001 s) ; × 1 000 pour des mm.`],
    ["Fréquence de rafraîchissement", (b) => D("ultrason", { d: "d = " + b[0], t: "aller-retour : Δt", c: C343, L: ["attente entre deux salves : " + b[1], "fréquence des mesures = ?"] }),
      `Trois étapes : <b>1.</b> l'aller-retour, Δt = ${F("2 × d", "c")}. <b>2.</b> une mesure dure Δt + l'attente. <b>3.</b> f = ${F("1", "durée d'une mesure")}, la durée en secondes.`],
    ["Distance qu'il parcourt entre deux mesures", (b) => D("ultrason", { t: "une mesure toutes les " + b[0], L: ["l'adversaire avance à " + expo(b[1]), "entre deux mesures : ? mm"] }), "x = v × T, avec T en secondes ; × 1 000 pour des mm."],
    ["Portée maximale de détection", (b) => D("ultrason", { d: "portée max = ? mm", t: "attente de l'écho : " + b[0] + " au plus", c: C343 }),
      `L'écho doit revenir avant la fin de l'attente : d = ${F("c × t", "2")}, avec t en secondes ; × 1 000 pour des mm.`],
    ["À Papara, il fait", (b) => D("ultrason", { d: "réellement " + b[2], c: "à " + b[0] + " : c = " + expo(b[1]), L: ["le programme calcule avec 343 " + expo("m·s−1"), "distance calculée = ? mm"] }),
      `Deux étapes : <b>1.</b> la vraie durée de l'aller-retour, Δt = ${F("2 × d", "c réelle")}. <b>2.</b> le programme en tire d = ${F("343 × Δt", "2")}.`],
    ["Distance parcourue pendant ce retard", (b) => D("sumo", { bord: true, L: ["lancé à " + expo(b[1]), "retard " + b[0], "pendant le retard :", "? mm"] }), "d = v × t, avec t en secondes ; × 1 000 pour des mm."],
    ["Distance totale entre détection et arrêt", (b) => D("sumo", { bord: true, Nr: Nr_(b[3]), L: ["lancé à " + expo(b[0]), "retard " + b[1], b[2], b[4], "arrêt après ? mm"] }),
      `Trois étapes : <b>1.</b> pendant le retard, d<sub>1</sub> = v × t. <b>2.</b> la décélération, a = ${F("µ × N<sub>r</sub>", "m")}, puis le freinage, d<sub>2</sub> = ${F("v²", "2 × a")}. <b>3.</b> total = d<sub>1</sub> + d<sub>2</sub>, en mm.`],
    ["Retard de traitement maximal admissible", (b) => D("sumo", { bord: true, a: "freinage " + expo(b[1]), aRecul: true, L: ["lancé à " + expo(b[0]), "Ex3 : arrêt en", "25 mm au plus", "retard max = ? ms"] }),
      `Trois étapes : <b>1.</b> le freinage, d<sub>2</sub> = ${F("v²", "2 × a")}. <b>2.</b> il reste 25 mm − d<sub>2</sub> pour le retard. <b>3.</b> t = ${F("25 mm − d<sub>2</sub>", "v")}, en secondes ; × 1 000 pour des ms.`],
    ["Marge restante, en % du niveau de l'exigence", (b) => D("sumo", { bord: true, a: "freinage " + expo(b[2]), aRecul: true, L: ["lancé à " + expo(b[0]), "retard " + b[1], "Ex3 : 25 mm au plus", "marge = ? %"] }),
      `Trois étapes : <b>1.</b> la distance totale, v × t + ${F("v²", "2 × a")}. <b>2.</b> la marge, 25 mm − distance. <b>3.</b> en % : ${F("marge", "25 mm")} × 100.`],
    ["Quel est l'état suivant", (b) => D("plaque", { titre: "PROGRAMME DE COMBAT", cases: b.map((x) => [/^[A-ZÉ]{4,}$/.test(x) ? "état actuel" : "donnée", x]).concat([["état suivant", "?"]]) })],
    ["Que fait le robot", (b) => D("plaque", { titre: "MESURES", cases: [["capteur de ligne", b[0]], ["capteur à ultrasons", b[1]], ["le robot", "?"]] })],
    ["règle en % les moteurs gauche et droit", (b) => { const m = /\((−?\d+), (−?\d+)\)/.exec(b[0]) || [0, "?", "?"]; return D("plaque", { titre: "INSTRUCTION " + b[0], cases: [["moteur gauche", m[1] + " %"], ["moteur droit", m[2] + " %"], ["mouvement", "?"]] }); }],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Robot sumo : quelle fonction assure", null, "Chaîne d'information : acquérir (capter une grandeur), traiter (calculer, décider), communiquer (envoyer les ordres). Que fait ce composant ?"],
    ["le pont en H est placé", null, "Le pont en H reçoit des ordres (de l'information) et laisse passer l'énergie vers les moteurs (de la puissance) : où se trouve-t-il ?"],
    ["Un élève calcule le quantum d'un CAN", null, `Pour un CAN de n bits, q = ${F("PE", "2<sup>n</sup>")}, comme dans le cours : combien vaut 2<sup>10</sup> ?`],
    ["Pourquoi placer le seuil de détection à mi-distance", null, "Une mesure bouge un peu à cause du bruit : où placer le seuil pour que ni le blanc ni le noir ne le franchissent par erreur ?"],
    ["la détection « clignote »", null, "Au bord de la ligne, la mesure oscille autour du seuil. Avec deux seuils écartés, faut-il un plus grand changement pour basculer ?"],
    ["Un élève calcule Δt", null, "L'onde va jusqu'à l'adversaire, puis revient : quelle distance parcourt-elle en tout ?"],
    ["Pourquoi le programme attend-il 10 ms", null, "Une salve peut rebondir plusieurs fois sur les objets autour : que risque-t-on si la salve suivante part trop tôt ?"],
    ["Le dohyō est poussiéreux", null, "Au freinage, la décélération maximale est d'environ µ·g : si µ diminue, la distance de freinage augmente-t-elle ou diminue-t-elle ?"],
    ["Pendant le temps de réaction de la chaîne d'information", null, "Pendant le temps de réaction, l'ordre de freiner n'est pas encore arrivé aux moteurs : que fait le robot ?"],
    ["Programme de combat : if", null, "La bordure est blanche, et le blanc donne une valeur haute : sur la bordure, n est-il plus grand ou plus petit que le seuil ? Un adversaire en vue est-il plus près ou plus loin que la portée ?"],
    ["est une condition de transition valide", null, "Une condition se vérifie (vrai ou faux) ; une action s'exécute ; un nom en majuscules est un état. Laquelle est une condition ?"],
    ["On inverse les tests du programme", null, "Avec if … elif, seul le premier test vrai est exécuté. Si l'adversaire est en vue pendant que le robot est sur la bordure, quel bloc s'exécute maintenant ?"],
    ["Le robot recule au moment précis", null, "Il faut garder la priorité à la bordure, sauf dans un cas précis : quand l'adversaire est déjà au contact. Quelle proposition garde cette sécurité ?"],
    ["Comment le robot sort-il de l'état RECUL", null, "Regarde l'étiquette de la transition qui part de RECUL : un événement d'un capteur, ou une durée (after) ?"]
  ];
  /* ---------- S9 · Composants : transistor en commutation, diode, relais ---------- */
  const tr = (s) => String(s).replace(/\b([RVI])(CE|BE|CC|OH|V|C|B|E)\b/g, "$1_$2");   // « VCE sat » → « V_CE sat », « RB » → « R_B »
  I["tsi-s9-composants"] = [
    ["Un transistor saturé commande une lampe", (b) => D("transistor", { VCC: tr(b[2]), charge: "lampe", Rc: tr(b[1]), IC: "I_C = ?", VCE: "V_CE sat = 0,2 V", L: [b[0]] }),
      `I<sub>C</sub> = ${F("V<sub>CC</sub> − V<sub>CE sat</sub>", "R<sub>V</sub>")}.`],
    ["Courant de base minimal", (b) => D("transistor", { charge: "R", Rc: "charge", IC: tr(b[0]), IB: "I_B min = ?", L: [b[1], "pour le saturer"] }),
      `On prend le plus petit β (le cas le plus défavorable) : I<sub>B min</sub> = ${F("I<sub>C</sub>", "β<sub>min</sub>")}.`],
    ["Une sortie de carte Arduino", (b) => D("transistor", { Vcmd: tr(b[0]), RB: "R_B = ?", IB: tr(b[1]), VBE: "V_BE = 0,6 V" }),
      `Loi des mailles côté base : R<sub>B</sub> = ${F("V<sub>OH</sub> − V<sub>BE</sub>", "I<sub>B</sub>")}, avec I<sub>B</sub> en ampères.`],
    ["Comme dans le cours :", (b, q, x) => D("transistor", { VCC: "V_CC = " + x[0] + " V", Rc: "R_V = " + x[1] + " Ω", Vcmd: "V_OH = 5 V", RB: "R_B max = ?", VCE: "V_CE sat = 0,2 V", VBE: "V_BE = 0,6 V", L: [x[4] + " &lt; β &lt; " + x[5]] }),
      `Trois étapes : <b>1.</b> I<sub>C</sub> = ${F("V<sub>CC</sub> − V<sub>CE sat</sub>", "R<sub>V</sub>")}. <b>2.</b> I<sub>B min</sub> = ${F("I<sub>C</sub>", "β<sub>min</sub>")}. <b>3.</b> R<sub>B max</sub> = ${F("V<sub>OH</sub> − V<sub>BE</sub>", "I<sub>B min</sub>")}.`],
    ["Sortie de microcontrôleur à", (b) => D("transistor", { Vcmd: "V_OH = " + b[0], RB: tr(b[1]), IB: "I_B = ?", VBE: "V_BE = 0,6 V" }),
      `I<sub>B</sub> = ${F("V<sub>OH</sub> − V<sub>BE</sub>", "R<sub>B</sub>")}, avec R<sub>B</sub> en ohms (1 kΩ = 1 000 Ω).`],
    ["Courant d'émetteur", (b) => D("transistor", { IC: tr(b[0]), IB: tr(b[1]), IE: "I_E = ?", L: ["saturé"] }), "Ce qui entre par le collecteur et par la base ressort par l'émetteur : I<sub>E</sub> = I<sub>C</sub> + I<sub>B</sub>."],
    ["Puissance dissipée dans le transistor", (b, q) => { const v = (/alimentée en ([\d,]+) V/.exec(q.enonce) || [0, "?"])[1]; return D("transistor", { charge: "R", Rc: "charge", VCC: "V_CC = " + v + " V", IC: tr(b[1]), VCE: tr(b[0]), L: ["P dissipée = ?"] }); },
      "P = V<sub>CE sat</sub> × I<sub>C</sub>."],
    ["Gain en courant β", (b) => D("transistor", { charge: "R", Rc: "charge", IC: tr(b[1]), IB: tr(b[0]) + " au plus", L: ["β minimal = ?"] }), `β<sub>min</sub> = ${F("I<sub>C</sub>", "I<sub>B</sub>")}.`],
    ["Courant nécessaire pour alimenter la bobine", (b) => D("serie", { E: b[0], el: [["bobine", "R = " + b[1]]], I: "I = ?" }), `Loi d'Ohm : I = ${F("U", "R")}.`],
    ["Résistance de la bobine ?", (b) => D("serie", { E: b[0], el: [["bobine", "R = ?"]], I: "I = " + b[1] }), `R = ${F("U", "I")}, avec I en ampères.`],
    ["Puissance consommée par la bobine", (b) => D("serie", { E: b[0], el: [["bobine", "R = " + b[1]]], L: ["P = ?"] }), `P = ${F("U²", "R")}.`],
    ["Circuit série : générateur", (b) => D("serie", { E: b[0], el: [["diode", "seuil " + b[1]], ["R", b[2]]], I: "I = ?" }), `La diode garde sa tension de seuil : I = ${F("E − U<sub>seuil</sub>", "R")}.`],
    ["Pont en H : T1 et T2 sur le bras gauche", (b) => { const m = /T(\d) et T(\d)/.exec(b[0]); return D("pontH", { fermes: m ? ["T" + m[1], "T" + m[2]] : [], L: coupe(b[0], 20).concat(["que se passe-t-il ?"]) }); }],
    ["Résistance de protection à placer en série", (b) => D("serie", { E: b[2], el: [["R", "R = ?"], ["del", "seuil " + b[0]]], I: "I = " + b[1] }), `R = ${F("E − U<sub>seuil</sub>", "I")}, avec I en ampères.`]
  ];
  /* ---------- S9 · Hacheur, redresseur, onduleur ---------- */
  const vb = (s) => String(s).replace(/^[^=]*=\s*/, "");   // « UC = 43,2 V » → « 43,2 V »
  const mli = (haut, a, o) => D("onde", Object.assign({ forme: "carre", zero: true, haut, th: Math.min(0.95, Math.max(0.05, a)), tl: 1 - Math.min(0.95, Math.max(0.05, a)), T: "T" }, o));
  I["tsi-s9-hacheur"] = [
    ["Hacheur série alimenté sous", (b) => mli(b[0], nbx(b[1]), { moy: "U_C = ?", L: [b[1]] }), "U<sub>C</sub> = α × V."],
    ["doit recevoir une tension moyenne", (b) => mli(b[0], nbx(b[1]) / (nbx(b[0]) || 1), { moy: vb(b[1]), L: ["U_C voulue", "α = ? %"] }), `α = ${F("U<sub>C</sub>", "V")} ; × 100 pour l'avoir en %.`],
    ["la commande du transistor est à l'état haut pendant", (b) => mli("commande", nbx(b[0]) / (nbx(b[1]) || 1), { T: b[1], L: [b[0].replace(/^Ton/, "T_on"), "α = ? %"] }), `α = ${F("T<sub>on</sub>", "T")} ; × 100 pour l'avoir en %.`],
    ["Chronogramme d'un hacheur série alimenté sous", (b, q) => { const v = [...String(q.enonce).matchAll(/<td>([\d,]+)<\/td>/g)].map((m) => nbx(m[1])); return mli(b[0], v.length > 1 ? v[0] / ((v[0] + v[1]) || 1) : 0.5, { moy: "U_C = ?", L: ["durées :", "le tableau"] }); },
      `U<sub>C</sub> = V × ${F("T<sub>on</sub>", "T<sub>on</sub> + T<sub>off</sub>")} (la durée « fermé » sur la période).`],
    ["analogWrite", (b) => { const n = /(\d+)\)/.exec(b[0]); return mli(b[1], n ? +n[1] / 255 : 0.5, { moy: "U moy = ?", L: ["analogWrite", b[0].replace(/^analogWrite/, "")] }); },
      `Deux étapes : <b>1.</b> α = ${F("valeur écrite", "255")}. <b>2.</b> U<sub>moy</sub> = α × V.`],
    ["On le commande par hacheur avec", (b) => D("arbre", { N: "N = ?", L: [b[0] + " sous " + b[1], "hacheur : " + b[2]] }), "La vitesse suit la tension moyenne : N = α × N<sub>0</sub>."],
    ["à pleine tension (α = 1)", (b, q, x) => D("arbre", { N: "voulu : " + b[0], L: ["à α = 1 : " + x[0] + " tr/min", "α = ? %"] }), `α = ${F("N voulue", "N à pleine tension")} ; × 100 pour l'avoir en %.`],
    ["Puissance moyenne reçue par le moteur", (b, q, x) => mli("V = " + x[0] + " V", nbx(x[1]), { moy: "U_C", L: ["α = " + x[1], b[0], "P = ?"] }), "Deux étapes : <b>1.</b> U<sub>C</sub> = α × V. <b>2.</b> P = U<sub>C</sub> × I."],
    ["Durée de fermeture T", (b) => mli("commande", nbx(b[1]), { T: "T", L: [b[0], b[1], "T_on = ?"] }), `Deux étapes : <b>1.</b> T = ${F("1", "f")}, avec f en hertz. <b>2.</b> T<sub>on</sub> = α × T.`],
    ["Fréquence de découpage (en kHz)", (b) => mli("U", 0.5, { T: "T = " + b[0], L: ["f = ? kHz"] }), `f = ${F("1", "T")}, avec T en secondes (1 µs = 0,000 001 s) ; divise par 1 000 pour des kHz.`],
    ["la diode de roue libre conduit-elle", (b) => mli("commande", nbx(b[1]) / 100, { T: "T", L: [b[0], b[1], "diode : ? µs"] }),
      `Deux étapes : <b>1.</b> T = ${F("1", "f")}. <b>2.</b> la diode conduit quand le transistor est ouvert : (1 − α) × T.`],
    ["Pertes dans le hacheur", (b) => D("chaine", { blocs: [["hacheur", b[0]], ["moteur", "reçoit " + b[1]]], bas: "pertes dans le hacheur = ?" }),
      `Deux étapes : <b>1.</b> P absorbée = ${F("P utile", "η")}. <b>2.</b> pertes = P absorbée − P utile.`],
    ["dents de scie", (b, q) => D("plaque", { titre: "COURANT DANS LE MOTEUR", cases: [["minimum", vb(b[0])], ["maximum", vb(b[1])], [/Ondulation/.test(q.enonce) ? "ondulation Δi" : "valeur moyenne", "?"]] }),
      (b, q) => /Ondulation/.test(q.enonce) ? "Δi = I<sub>max</sub> − I<sub>min</sub>." : `I<sub>moy</sub> = ${F("I<sub>max</sub> + I<sub>min</sub>", "2")}, pour des dents de scie régulières.`],
    ["est redressée puis filtrée", (b) => D("onde", { max: "U_max = ?", L: ["valeur efficace :", b[0], "continu ≈ U_max"] }), "U<sub>max</sub> = U × √2."],
    ["maintient-il le rapport U/f constant", null, "Le flux magnétique dans la machine suit le rapport U/f : en le gardant constant, on garde le même couple possible à toutes les vitesses."],
    ["U/f constant", (b, q, x) => D("plaque", { titre: "VARIATEUR À U/f CONSTANT", cases: [["nominal", x[0] + " V – 50 Hz"], ["fréquence", b[1]], ["tension", "?"]] }), `U/f reste constant : U = U<sub>n</sub> × ${F("f", "50")}.`],
    ["Vitesse de synchronisme en tr/min", (b) => D("plaque", { titre: "MOTEUR ASYNCHRONE SUR ONDULEUR", cases: [["pôles", b[0]], ["fréquence", b[1]], ["synchronisme", "? tr/min"]] }), `n<sub>s</sub> = ${F("60 × f", "p")}, en tr/min.`],
    ["Fréquence à régler sur l'onduleur", (b) => D("plaque", { titre: "MOTEUR ASYNCHRONE SUR ONDULEUR", cases: [["pôles", b[0]], ["synchronisme", b[1]], ["fréquence", "? Hz"]] }), `f = ${F("p × n<sub>s</sub>", "60")}.`],
    ["on mesure aux bornes du moteur", (b) => D("mcc", { U: b[0], I: b[1], L: ["(convention récepteur)", "fonctionnement ?"] })],
    ["Commande MLI intersective", (b) => D("plaque", { titre: "MLI INTERSECTIVE", cases: [["modulante", b[0]], ["porteuse", b[1]], ["transistor", "?"]] })]
  ];
  /* ---------- S9 · L'amplificateur linéaire intégré (ALI) ---------- */
  // les valeurs de l'énoncé recopiées telles quelles (« R<sub>1</sub> = 4,7 kΩ » → « R_1 = 4,7 kΩ ») ; le gras « Ve = 1,5 V » → « V_e = 1,5 V »
  const aliTxt = (q) => String(q.enonce).replace(/<sub>(.*?)<\/sub>/g, "_$1").replace(/<sup>(.*?)<\/sup>/g, "$1").replace(/<[^>]+>/g, "");
  const aliPr = (q, re, d) => (aliTxt(q).match(re) || [d || ""])[0];
  const aliR = (q, k) => aliPr(q, new RegExp("R_" + k + " = [\\d,]+ kΩ"), "R_" + k), aliSat = (q) => aliPr(q, /±?V_sat = ±?[\d,]+ V/);
  const aliVe = (s) => String(s).replace(/\b([VU])(e1|e2|e\+|e−|réf|e|s)(?= |=|$)/g, "$1_$2");
  // le montage décrit en mots dans les QCM « Câblage d'un ALI : … » (MONTAGES dans contenu/tsi-s9-s10.js), dessiné sans son nom
  const aliMontage = (q) => { const s = aliTxt(q);
    return /sortie reliée directement/.test(s) ? "suiveur" : /R_1 entre e− et la masse/.test(s) ? "noninv" : /V_e1 et V_e2 arrivent/.test(s) ? "add" : /V_e1 sur e− à travers/.test(s) ? "sous"
      : /e\+ relié à la sortie/.test(s) ? "hyst" : /V_e arrive sur e−/.test(s) ? "inv" : /U_e sur e\+/.test(s) ? "compNI" : "compI"; };
  const aliDessin = (m) => (m === "compNI" ? D("ali", { m: "nu", ep: "U_e", em: "U_réf", Vs: "U_s" }) : m === "compI" ? D("ali", { m: "nu", em: "U_e", ep: "U_réf", Vs: "U_s" }) : D("ali", { m }));
  const A_NI = `1 + ${F("R<sub>2</sub>", "R<sub>1</sub>")}`, A_I = `−${F("R<sub>2</sub>", "R<sub>1</sub>")}`;
  const SATURE = "Compare à V<sub>sat</sub> : si le calcul dépasse V<sub>sat</sub>, la sortie reste bloquée à +V<sub>sat</sub> ou à −V<sub>sat</sub> (le signe du calcul).";
  I["tsi-s9-ali"] = [
    ["(entre e− et la masse)", (b, q) => D("ali", { m: "noninv", R1: aliR(q, 1), R2: aliR(q, 2), L: ["A = ?"] }), `A = ${A_NI}, avec R<sub>1</sub> et R<sub>2</sub> dans la même unité.`],
    ["Tension de sortie pour", (b, q) => D("ali", { m: /non inverseur/.test(b[0]) ? "noninv" : "inv", R1: aliR(q, 1), R2: aliR(q, 2), sat: aliSat(q), Ve: aliVe(b[1]), Vs: "V_s = ?" }),
      (b) => `Deux étapes : <b>1.</b> A = ${/non inverseur/.test(b[0]) ? A_NI : A_I}, puis le calcul A × V<sub>e</sub>. <b>2.</b> ${SATURE}`],
    ["On veut un amplificateur", (b, q) => D("ali", { m: /non inverseur/.test(b[0]) ? "noninv" : "inv", R1: aliR(q, 1), R2: "R_2 = ?", L: ["A = " + b[1]] }),
      (b) => (/non inverseur/.test(b[0]) ? `A = ${A_NI}, donc R<sub>2</sub> = (A − 1) × R<sub>1</sub>.` : `A = ${A_I} (A est négatif), donc R<sub>2</sub> = |A| × R<sub>1</sub>.`)],
    ["qui traverse R", (b, q) => D("ali", { m: "inv", R1: aliR(q, 1), R2: aliR(q, 2), Ve: aliPr(q, /V_e = -?[\d,]+ V/, "V_e"), i1: "i_1", i2: "i_2 = ?" }),
      `Deux étapes : <b>1.</b> e− est une masse virtuelle (0 V) : i<sub>1</sub> = ${F("V<sub>e</sub>", "R<sub>1</sub>")} ; des volts sur des kΩ donnent des mA. <b>2.</b> Aucun courant n'entre dans l'ALI : i<sub>2</sub> = i<sub>1</sub>.`],
    ["Tension d'entrée maximale", (b, q) => D("ali", { m: "noninv", R1: aliR(q, 1), R2: aliR(q, 2), sat: aliSat(q), Ve: "V_e max = ?" }),
      `Deux étapes : <b>1.</b> A = ${A_NI}. <b>2.</b> Le montage reste linéaire tant que A × V<sub>e</sub> ≤ V<sub>sat</sub> : V<sub>e max</sub> = ${F("V<sub>sat</sub>", "A")}.`],
    ["Additionneur inverseur : R", (b, q) => D("ali", { m: "add", R1: aliR(q, 1), R2: aliR(q, 2), sat: aliSat(q), Ve1: aliVe(b[0]), Ve2: aliVe(b[1]), Vs: "V_s = ?" }),
      `Deux étapes : <b>1.</b> V<sub>s</sub> = −${F("R<sub>2</sub>", "R<sub>1</sub>")} × (V<sub>e1</sub> + V<sub>e2</sub>), attention aux signes. <b>2.</b> ${SATURE}`],
    ["Soustracteur du cours : R", (b, q) => D("ali", { m: "sous", R1: aliR(q, 1), R2: aliR(q, 2), sat: aliSat(q), Ve1: aliVe(b[0]), Ve2: aliVe(b[1]), Vs: "V_s = ?" }),
      `Deux étapes : <b>1.</b> V<sub>s</sub> = ${F("R<sub>2</sub>", "R<sub>1</sub>")} × (V<sub>e2</sub> − V<sub>e1</sub>) : la tension sur e+ compte en « + ». <b>2.</b> ${SATURE}`],
    ["ALI réel", (b) => D("ali", { m: "nu", A: "A = 10⁵", eps: "ε = ? µV", Vs: aliVe(b[1]) }), `ε = ${F("V<sub>s</sub>", "A")}, en volts (10<sup>5</sup> = 100 000) ; × 1 000 000 pour des µV.`],
    ["Tension de sortie Us pour", (b, q) => { const inv = /^inverseur/.test(b[0]), ue = aliVe(b[b.length - 1]), ur = aliPr(q, /U_réf = -?[\d,]+ V/, "U_réf");
        return D("ali", { m: "nu", em: inv ? ue : ur, ep: inv ? ur : ue, sat: aliSat(q), Vs: "U_s = ?" }); },
      "Calcule ε = V<sub>+</sub> − V<sub>−</sub> (la tension sur e+ moins celle sur e−). Si ε > 0, U<sub>s</sub> = +V<sub>sat</sub> ; si ε &lt; 0, U<sub>s</sub> = −V<sub>sat</sub>."],
    ["Comparateur à hystérésis inverseur", (b, q) => D("ali", { m: "hyst", R1: aliR(q, 1), R2: aliR(q, 2), sat: aliSat(q), Vs: "U_s", L: [/Seuil haut/.test(q.enonce) ? "seuil haut = ?" : "largeur = ?"] }),
      (b, q) => (/Seuil haut/.test(q.enonce) ? `V<sub>+</sub> vient d'un diviseur de tension : V<sub>+</sub> = ±V<sub>sat</sub> × ${F("R<sub>1</sub>", "R<sub>1</sub> + R<sub>2</sub>")} ; le seuil haut est la valeur positive.`
        : `Deux étapes : <b>1.</b> diviseur de tension : V<sub>+</sub> = ±V<sub>sat</sub> × ${F("R<sub>1</sub>", "R<sub>1</sub> + R<sub>2</sub>")}, ce sont les deux seuils. <b>2.</b> La largeur est l'écart entre eux : 2 × la valeur positive.`)],
    ["Relevés sur un amplificateur inverseur", (b, q) => D("ali", { m: "inv", R1: aliR(q, 1), R2: "R_2 = ?", sat: aliSat(q), L: ["relevés :", "le tableau"] }),
      `Deux étapes : <b>1.</b> prends un point où la sortie n'est pas bloquée à ±14 V : A = ${F("V<sub>s</sub>", "V<sub>e</sub>")}. <b>2.</b> A = ${A_I}, donc R<sub>2</sub> = |A| × R<sub>1</sub>.`],
    // QCM
    ["Quel est ce montage", (b, q) => aliDessin(aliMontage(q)), "Regarde d'abord où revient la sortie : sur e− (contre-réaction : montage linéaire), sur e+ ou nulle part (la sortie bascule). Puis regarde où arrive la tension d'entrée."],
    ["Régime de fonctionnement", (b, q) => aliDessin(aliMontage(q)), "Une liaison entre la sortie et e− : régime linéaire. Rien, ou une liaison vers e+ : la sortie bascule entre +V<sub>sat</sub> et −V<sub>sat</sub>."],
    ["ALI sans contre-réaction", (b, q) => D("ali", { m: "nu", ep: aliVe(b[0]), em: aliVe(b[1]), sat: aliSat(q), Vs: "V_s = ?" }), "ε = V<sub>e+</sub> − V<sub>e−</sub> : positif, la sortie va à +V<sub>sat</sub> ; négatif, à −V<sub>sat</sub>."],
    ["Un amplificateur délivre en sortie", () => D("ampliSignal", {})],
    ["La tension différentielle d'entrée ε", () => D("ali", { m: "nu", em: "V_e−", ep: "V_e+", Vs: "V_s = A·ε", L: ["ε = ?"] })],
    ["que valent les courants d'entrée", () => D("ali", { m: "nu", Ie: ["I_e− = ?", "I_e+ = ?"] })],
    ["Caractéristiques de l'ALI idéal", () => D("ali", { m: "nu", A: "A = ?", L: ["Z_e = ?", "Z_s = ?"] })],
    ["utilise une alimentation", () => D("ali", { m: "nu", alim: ["+15 V", "−15 V"] })],
    ["masse virtuelle", () => D("ali", { m: "inv", L: ["V_e− = ?"] })],
    ["Intérêt du montage suiveur", () => D("ali", { m: "suiveur", Vs: "V_s = V_e" })],
    ["L'amplification d'un montage non inverseur", () => D("ali", { m: "noninv", L: ["A = ?"] })],
    ["Amplificateur inverseur avec R", () => D("ali", { m: "inv", R1: "R_1 = R", R2: "R_2 = R", Vs: "V_s = ?" })],
    ["le calcul donne V", () => D("aliCarac", { p: "+V_sat ≈ 14 V", n: "−V_sat ≈ −14 V", calc: "calcul : 22 V" })],
    ["La tension de sortie d'un ALI est toujours", () => D("aliCarac", {})],
    ["Additionneur inverseur (même", () => D("ali", { m: "add", Vs: "V_s = ?" })],
    ["Soustracteur du cours (V", () => D("ali", { m: "sous", Vs: "V_s = ?" })],
    ["Dans le soustracteur, pour exprimer", () => D("ali", { m: "sous", L: ["V− = ?"] })],
    ["Un comparateur (sans contre-réaction)", () => D("ali", { m: "nu", em: "U_réf", ep: "U_e", Vs: "U_s = ?" })],
    ["Intérêt d'un comparateur à hystérésis", () => D("ali", { m: "hyst" })],
    ["Un comparateur à hystérésis se reconnaît", () => D("ali", { m: "hyst" })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Condition de câblage pour un fonctionnement en régime", null, "En régime linéaire, une partie de la sortie revient sur une entrée pour réduire l'écart ε : sur laquelle des deux entrées doit-elle revenir ?"],
    ["En régime linéaire, pour faire les calculs, on écrit", null, `L'amplification A est très grande et V<sub>s</sub> reste finie : que vaut alors ε = ${F("V<sub>s</sub>", "A")} ?`]
  ];
  /* ---------- S10 · Les systèmes asservis ---------- */
  const axeY = (s) => (/tr\/min/.test(s) ? "N (tr/min)" : /°C/.test(s) ? "θ (°C)" : /mm/.test(s) ? "x (mm)" : "sortie");   // le nom de l'axe, d'après l'unité
  const asvIdx = (s) => String(s).replace(/\b([tU])(1|2|c|n)\b/g, "$1_$2");   // « t1 = 0,8 s » → « t_1 = 0,8 s », « Uc » → « U_c »
  const enDeux = (s) => { const m = /^(.*? pour) (.*)$/.exec(s); return m ? [m[1], m[2]] : [s]; };   // « 2 V pour 1000 tr/min » sur deux lignes
  const BOUCLE = { E: "consigne", S: "sortie", blocs: [["correcteur"], ["pré-\nactionneur"], ["actionneur"], ["système"]], retour: ["capteur"] };
  const ECART_PC = `${F("consigne − valeur finale", "consigne")} × 100`;
  I["tsi-s10-asserv"] = [
    ["valeur finale mesurée", (b) => D("reponse", { forme: "ordre1", y: axeY(b[0]), cons: "consigne " + b[0], fin: "finale " + b[1], ecart: "erreur = ?" }),
      "L'erreur statique est l'écart qui reste à la fin : consigne − valeur finale, dans l'unité de la sortie."],
    ["Erreur statique en % de la consigne", (b) => D("reponse", { forme: "ordre1", y: axeY(b[0]), cons: "consigne " + b[0], fin: "finale " + b[1], ecart: "erreur = ? %" }),
      `Deux étapes : <b>1.</b> l'écart, consigne − valeur finale. <b>2.</b> en % de la consigne : ${ECART_PC}.`],
    ["valeur maximale atteinte", (b) => D("reponse", { forme: "osc", y: axeY(b[0]), fin: "finale " + b[0], max: "max " + b[1], L: ["D = ? %"] }),
      `D = ${F("S<sub>max</sub> − S<sub>∞</sub>", "S<sub>∞</sub>")} × 100 : ce qui dépasse la valeur finale, en % de la valeur finale.`],
    ["La consigne est appliquée à", (b) => D("reponse", { forme: "osc", bande: [true, true], t1: asvIdx(b[0]), t2: asvIdx(b[1]), L: ["t_r5% = ?"] }),
      "t<sub>r5%</sub> = t<sub>2</sub> − t<sub>1</sub> : de l'échelon jusqu'à l'entrée définitive dans la bande ±5 %."],
    ["de la bande qui sert à mesurer", (b, q) => { const haut = /haute/.test(q.enonce); return D("reponse", { forme: "osc", y: axeY(b[0]), fin: b[0], bande: haut ? ["borne haute = ?", ""] : ["", "borne basse = ?"] }); },
      (b, q) => (/haute/.test(q.enonce) ? "La bande va de 95 % à 105 % de S<sub>∞</sub> : borne haute = 1,05 × S<sub>∞</sub>." : "La bande va de 95 % à 105 % de S<sub>∞</sub> : borne basse = 0,95 × S<sub>∞</sub>.")],
    ["Réponse d'un moteur asservi à un échelon", (b, q) => { const fin = (/valeur finale ([\d   ]+tr\/min)/.exec(aliTxt(q)) || [, "valeur finale"])[1], D_ = /Dépassement/.test(q.enonce);
        return D("reponse", { forme: "osc", y: "N (tr/min)", fin: "finale " + fin, bande: D_ ? null : [true, true], L: [D_ ? "D = ? %" : "t_r5% = ?", "valeurs :", "le tableau"] }); },
      (b, q) => (/Dépassement/.test(q.enonce) ? `Deux étapes : <b>1.</b> lis le plus grand N du tableau, S<sub>max</sub>. <b>2.</b> D = ${F("S<sub>max</sub> − S<sub>∞</sub>", "S<sub>∞</sub>")} × 100.`
        : "Deux étapes : <b>1.</b> la bande ±5 % va de 0,95 × S<sub>∞</sub> à 1,05 × S<sub>∞</sub>. <b>2.</b> cherche dans le tableau l'instant à partir duquel N ne sort plus de la bande.")],
    ["ordre de gain statique", (b) => D("reponse", { forme: "ordre1", y: "N (tr/min)", fin: "N∞ = K × U", tau: ["t = τ", "N = ?"], L: [b[0], "échelon : " + b[1]] }),
      "Deux étapes : <b>1.</b> la valeur finale, N<sub>∞</sub> = K × U. <b>2.</b> à t = τ, la sortie a fait 63 % du chemin : N = 0,63 × N<sub>∞</sub>."],
    ["de constante de temps", (b) => D("reponse", { forme: "ordre1", fin: "valeur finale", tau: [b[0], "63 %"], t2: "t_r5% = ?" }), "Pour un 1<sup>er</sup> ordre, t<sub>r5%</sub> ≈ 3τ : à 3τ, la sortie atteint 95 % de sa valeur finale."],
    ["a un temps de réponse à 5 %", (b) => D("reponse", { forme: "ordre1", fin: "valeur finale", tau: ["τ = ?", "63 %"], t2: "t_r5% = " + b[0] }), `t<sub>r5%</sub> ≈ 3τ, donc τ = ${F("t<sub>r5%</sub>", "3")}.`],
    ["(1er ordre, valeur finale", (b) => D("reponse", { forme: "ordre1", y: "N (tr/min)", fin: "finale " + b[0], tau: ["τ = ?", "63 %"], L: ["valeurs :", "le tableau"] }),
      "Deux étapes : <b>1.</b> 63 % de la valeur finale : 0,63 × N<sub>∞</sub>. <b>2.</b> cherche dans le tableau l'instant où N atteint cette valeur : c'est τ."],
    ["à un moteur à l'arrêt", (b) => D("reponse", { forme: "ordre1", y: "N (tr/min)", fin: "finale " + b[1], L: ["échelon : " + b[0], "K = ?"] }),
      `K = ${F("variation de la sortie", "variation de l'entrée")} = ${F("N", "U")}, en (tr/min)/V.`],
    ["Four initialement à", (b) => D("reponse", { forme: "ordre1", y: "θ (°C)", debut: "20 °C", fin: "finale " + b[1], L: ["échelon : " + b[0], "K = ?"] }),
      `K = ${F("Δθ", "ΔP")} : la variation de température (finale − 20 °C) divisée par la puissance de l'échelon.`],
    ["chaîne directe de gain", (b) => D("boucle", { E: "consigne", blocs: [["chaîne directe", b[0]]], retour: ["chaîne de retour", b[1]], S: "sortie", L: ["gain de la boucle fermée H = ?"] }),
      `Formule de Black : H = ${F("A", "1 + A × B")}.`],
    ["Asservissement de vitesse du cours", (b, q) => { const k = (n) => aliPr(q, new RegExp("K_" + n + " = [\\d,]+"), "K_" + n);
        return D("boucle", { E: asvIdx(b[0]), eps: "ε", blocs: [["régulateur", k(1) + " V⁻¹"], ["hacheur", "K_2 = 24 V"], ["moteur", "K_3 = 100", "(tr/min)/V"]], retour: ["dynamo tachy", k(4), "V/(tr/min)"], S: "N = ?", M: "U_n" }); },
      `Deux étapes : <b>1.</b> la chaîne directe A = K<sub>1</sub> × K<sub>2</sub> × K<sub>3</sub>, le retour B = K<sub>4</sub>. <b>2.</b> Black : N = U<sub>c</sub> × ${F("A", "1 + A × B")}.`],
    ["Écart ε en sortie du comparateur", (b) => D("boucle", { E: asvIdx(b[2]), eps: "ε = ?", blocs: [["régulateur"], ["hacheur"], ["moteur"]], retour: ["dynamo tachy"].concat(enDeux(b[0])), S: "N = " + b[1], M: "U_n" }),
      `Deux étapes : <b>1.</b> la mesure : U<sub>n</sub> = ${F("N × (tension pour 1000 tr/min)", "1000")}. <b>2.</b> l'écart : ε = U<sub>c</sub> − U<sub>n</sub>.`],
    ["Une dynamo tachymétrique délivre", (b, q) => { const inv = /Vitesse du moteur/.test(q.enonce);
        return D("boucle", { ouverte: true, E: inv ? "N = ?" : "N = " + b[1], blocs: [["dynamo tachy"].concat(enDeux(b[0]))], S: inv ? asvIdx(b[1]) : "U_n = ?" }); },
      (b, q) => (/Vitesse du moteur/.test(q.enonce) ? `N = ${F("U<sub>n</sub> × 1000", "tension pour 1000 tr/min")}.` : `U<sub>n</sub> = ${F("N × (tension pour 1000 tr/min)", "1000")}.`)],
    ["le gain statique de la boucle ouverte vaut", (b) => D("boucle", { E: "consigne", eps: "ε", blocs: [["correcteur P\net système", b[1]]], S: "sortie", L: ["retour unitaire : erreur statique = ? %"] }),
      `Retour unitaire, correcteur P : l'erreur statique vaut ${F("consigne", "1 + K")}, soit ${F("100", "1 + K")} % de la consigne.`],
    ["Gain K minimal", (b) => D("boucle", { E: "consigne", eps: "ε", blocs: [["correcteur P\net système", "K = ?"]], S: "sortie", L: ["retour unitaire : erreur statique ≤ " + b[0]] }),
      `L'erreur en % vaut ${F("100", "1 + K")}. Elle doit rester sous l'exigence : 1 + K ≥ ${F("100", "exigence en %")}, puis K = ce nombre − 1.`],
    // QCM
    ["qu'est-ce qui joue le rôle", () => D("boucle", Object.assign({ pert: "perturbation" }, BOUCLE)),
      "Suis la boucle : la consigne entre, l'organe de commande (pré-actionneur) dose l'énergie, le capteur mesure la sortie, la perturbation vient de l'extérieur."],
    ["Quel critère de performance caractérise-t-on par", (b, q) => { const s = aliTxt(q);
        return /augmente sans cesse/.test(s) ? D("reponse", { forme: "instable", cons: "consigne" }) : /devienne constante/.test(s) ? D("reponse", { forme: "osc", fin: "valeur finale" })
          : /temps|bande/.test(s) ? D("reponse", { forme: "osc", bande: [true, true], t1: "échelon", t2: "?" }) : D("reponse", { forme: "ordre1", cons: "consigne", fin: "valeur finale", ecart: "écart" }); }],
    ["Quelle action d'un correcteur PID", () => D("boucle", { E: "consigne", blocs: [["correcteur", "P, I, D"], ["système"]], retour: ["capteur"], S: "sortie", ici: 0 })],
    ["Cahier des charges d'un asservissement de vitesse", (b, q) => { const s = aliTxt(q), v = (re) => (re.exec(s) || [, "?"])[1];
        return D("reponse", { forme: "osc", y: "N (tr/min)", fin: "finale " + v(/valeur finale ([\d   ,]+tr\/min)/), max: "max " + v(/maximum ([\d   ,]+tr\/min)/), L: ["consigne " + v(/consigne ([\d   ,]+tr\/min)/), "t_r5% = " + v(/t_r5% = ([\d,]+ s)/)] }); },
      `Compare chaque mesure à son exigence : erreur = ${ECART_PC} ; D = ${F("max − finale", "finale")} × 100 ; t<sub>r5%</sub> est donné.`],
    ["Maintenir la sortie constante", () => D("reponse", { forme: "regul", cons: "consigne", pert: "perturbation" })],
    ["Faire suivre à la sortie", () => D("reponse", { forme: "suivi", L: ["- - consigne", "— sortie"] })],
    ["Inconvénients d'un système en boucle fermée", () => D("boucle", { E: "consigne", blocs: [["correcteur"], ["système"]], retour: ["capteur"], S: "sortie", pert: "perturbation" })],
    ["le comparateur élabore", () => D("boucle", { E: "consigne", eps: "?", blocs: [["correcteur"], ["système"]], retour: ["capteur"], M: "mesure", S: "sortie" })],
    ["Où place-t-on en général le correcteur", () => D("boucle", { E: "consigne", blocs: [["pré-\nactionneur"], ["système"]], retour: ["capteur"], S: "sortie", L: ["où ajouter le correcteur ?"] })],
    ["la transmittance vaut", () => D("boucle", { ouverte: true, E: "U", blocs: [["moteur", "T = ?"]], S: "N" })],
    ["la charge du moteur augmente", () => D("boucle", { E: "U_c", eps: "ε", blocs: [["régulateur"], ["hacheur"], ["moteur"]], retour: ["dynamo tachy"], S: "N", M: "U_n", pert: "charge" })],
    ["Rôle du capteur dans un système asservi", () => D("boucle", { E: "consigne", blocs: [["correcteur"], ["système"]], retour: ["capteur", "rôle ?"], S: "sortie", ici: "retour" })],
    ["Le temps de réponse à 5 % est", () => D("reponse", { forme: "osc", bande: [true, true], t1: "t_1", t2: "t_2", L: ["t_r5% = ?"] })],
    ["Un système asservi est stable si", () => D("reponse", { forme: "osc", fin: "valeur finale" })],
    ["L'erreur statique s'exprime généralement", () => D("reponse", { forme: "ordre1", cons: "consigne", fin: "valeur finale", ecart: "erreur" })],
    ["Lorsqu'on augmente le gain de l'action proportionnelle", () => D("boucle", { E: "consigne", blocs: [["correcteur", "P"], ["système"]], retour: ["capteur"], S: "sortie", ici: 0 })],
    ["Lorsqu'on augmente l'action intégrale", () => D("boucle", { E: "consigne", blocs: [["correcteur", "I"], ["système"]], retour: ["capteur"], S: "sortie", ici: 0 })],
    ["à t = τ, la sortie atteint", () => D("reponse", { forme: "ordre1", fin: "valeur finale", tau: ["t = τ", "? %"] })],
    ["La réponse indicielle d'un système du 1", () => D("reponse", { forme: "ordre1", fin: "valeur finale" })],
    ["Formule de Black", () => D("boucle", { E: "E", blocs: [["chaîne directe", "A"]], retour: ["chaîne de retour", "B"], S: "S", L: ["H = ?"] })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["De quel type de commande s'agit-il", null, "Cherche si la sortie est mesurée par un capteur et comparée à la consigne : si oui, la boucle est fermée ; sinon, elle est ouverte."]
  ];

  /* ---------- S12 · Diagrammes d'états-transitions ---------- */
  // Les automates des questions (AUTOS dans contenu/tsi-s12-s13.js), dessinés à la main : la place des états et des étiquettes.
  const ST = (n, x, y, w, plus) => Object.assign({ n, x, y, w: w || 96 }, plus || {});
  const STM = {
    "Tourniquet de métro": { H: 178, E: [ST("Verrouillé", 230, 62), ST("Déverrouillé", 385, 62), ST("Maintenance", 78, 62), ST("Alarme", 230, 150)], init: [{ x: 230, y: 18, vers: [230, 46] }],
      T: [{ de: "Verrouillé", vers: "Déverrouillé", e: "ticket_valide", d: -6, lx: 307, ly: 40 }, { de: "Déverrouillé", vers: "Verrouillé", e: "passage", d: -6, lx: 307, ly: 94 },
        { de: "Déverrouillé", vers: "Déverrouillé", b: "haut", e: "ticket_valide / rendre_ticket", lx: 385, ly: 13 },
        { de: "Maintenance", vers: "Verrouillé", e: "clé_maintenance", d: -6, lx: 153, ly: 40 }, { de: "Verrouillé", vers: "Maintenance", e: "clé_maintenance", d: -6, lx: 153, ly: 94 },
        { de: "Verrouillé", vers: "Alarme", e: "passage_forcé", d: -6, lx: 242, ly: 112, la: "start" }, { de: "Alarme", vers: "Verrouillé", e: "reset", d: -6, lx: 218, ly: 112, la: "end" }] },
    "Portail automatique": { H: 196, E: [ST("Fermé", 95, 48), ST("Ouverture", 365, 48), ST("Ouvert", 365, 150), ST("Fermeture", 95, 150)], init: [{ x: 18, y: 48, vers: [46, 48] }],
      T: [{ de: "Fermé", vers: "Ouverture", e: "bip", lx: 230, ly: 40 }, { de: "Ouverture", vers: "Ouvert", e: "fdc_ouvert", lx: 357, ly: 103, la: "end" },
        { de: "Ouvert", vers: "Fermeture", e: "after(30 s)", d: 6, lx: 230, ly: 134 }, { de: "Ouvert", vers: "Fermeture", e: "bip", d: -6, lx: 230, ly: 178 },
        { de: "Fermeture", vers: "Fermé", e: "fdc_fermé", lx: 87, ly: 103, la: "end" },
        { de: "Fermeture", vers: "Ouverture", e: "obstacle / bip_sonore", d: -6, lx: 214, ly: 88, la: "end" }, { de: "Fermeture", vers: "Ouverture", e: "bip", d: 6, lx: 248, ly: 116, la: "start" }] },
    "Alarme de maison intelligente": { H: 212, E: [ST("Désarmée", 58, 105, 92), ST("Armée", 222, 56), ST("Pré-alarme", 392, 56), ST("Sirène", 306, 152)],
      cadres: [{ x: 152, y: 16, w: 300, h: 172, d: 1 }], init: [{ x: 30, y: 160, vers: [30, 122] }],
      T: [{ de: "Désarmée", vers: "Armée", pts: [[58, 90], [58, 56], [173, 56]], e: "code_ok", lx: 112, ly: 48 },
        { de: "Sirène", vers: "Désarmée", pts: [[152, 105], [106, 105]], e: "code_ok", lx: 129, ly: 97 },
        { de: "Désarmée", vers: "Sirène", pts: [[80, 120], [80, 152], [257, 152]], e: "panique", lx: 180, ly: 144 },
        { de: "Armée", vers: "Pré-alarme", e: "détection", lx: 307, ly: 46 }, { de: "Armée", vers: "Sirène", e: "panique", lx: 250, ly: 112, la: "end" },
        { de: "Pré-alarme", vers: "Sirène", e: "after(30 s) /\nenvoyer_SMS", lx: 362, ly: 112, la: "start" }],
      L: ["cadre : code_ok part des trois états qu'il entoure"], Lx: 152, Ly: 206 },
    "Robot sumo": { H: 196, E: [ST("RECHERCHE", 95, 50, 100), ST("ATTAQUE", 240, 50), ST("RECUL", 168, 150), ST("ARRET", 395, 100)],
      cadres: [{ x: 8, y: 14, w: 290, h: 172, d: 1 }], init: [{ x: 22, y: 50, vers: [44, 50] }],
      T: [{ de: "RECHERCHE", vers: "ATTAQUE", e: "adversaire_vu", d: -6, lx: 168, ly: 29 }, { de: "ATTAQUE", vers: "RECHERCHE", e: "adversaire_perdu", d: -6, lx: 168, ly: 83 },
        { de: "RECHERCHE", vers: "RECUL", e: "ligne_blanche", lx: 168, ly: 104 }, { de: "RECUL", vers: "RECHERCHE", pts: [[119, 150], [62, 150], [62, 66]], e: "after(400 ms)", lx: 68, ly: 134, la: "start" },
        { de: "ATTAQUE", vers: "RECUL", e: "ligne_blanche", lx: 214, ly: 124, la: "start" },
        { de: "ARRET", vers: "ARRET", pts: [[298, 100], [345, 100]], e: "arrêt_urgence", lx: 395, ly: 74 }],
      L: ["arrêt_urgence : depuis les", "trois états du cadre"], Lx: 316, Ly: 150 },
    "Machine à café": { H: 132, E: [ST("Veille", 52, 50, 84), ST("Chauffe", 165, 50, 84), ST("Prêt", 278, 50, 84), ST("Préparation", 395, 50, 84)], init: [{ x: 52, y: 12, vers: [52, 34] }],
      T: [{ de: "Veille", vers: "Chauffe", e: "marche", d: -6, lx: 109, ly: 26 }, { de: "Chauffe", vers: "Veille", e: "marche", d: -6, lx: 109, ly: 82 },
        { de: "Chauffe", vers: "Prêt", e: "when(T ≥ 90 °C)", lx: 221, ly: 26 }, { de: "Prêt", vers: "Préparation", e: "café", d: -6, lx: 336, ly: 26 },
        { de: "Préparation", vers: "Prêt", e: "after(25 s)", d: -6, lx: 336, ly: 82 }, { de: "Prêt", vers: "Veille", pts: [[278, 65], [278, 104], [40, 104], [40, 66]], e: "marche", lx: 165, ly: 118 }] }
  };
  const stm = (nom, plus) => (STM[nom] ? D("etats", Object.assign({}, STM[nom], plus || {})) : "");
  const autoDe = (b) => (STM[b[0]] ? b[0] : "");
  // deux états et une transition : l'étiquette au-dessus de la flèche (« \n » : deux lignes)
  const deuxEtats = (S, C, e, plus) => D("etats", Object.assign({ H: 96, E: [ST(S, 82, 48, 132), ST(C, 378, 48, 132)], T: [{ de: S, vers: C, e, lx: 230, ly: e.includes("\n") ? 30 : 38 }] }, plus || {}));
  const feuStm = (q, L) => { const v = [...String(q.enonce).matchAll(/after\((\d+) s\)/g)].map((m) => m[1]);
    return D("etats", { H: 172, E: [ST("Vert", 80, 40, 90, { c: "#146c43" }), ST("Orange", 380, 40, 90, { c: "#f08c00" }), ST("Rouge", 230, 132, 90, { c: "#b42318" })], init: [{ x: 14, y: 40, vers: [34, 40] }],
      T: [{ de: "Vert", vers: "Orange", e: `after(${v[0]} s)`, lx: 230, ly: 32 }, { de: "Orange", vers: "Rouge", e: `after(${v[1]} s)`, lx: 322, ly: 96, la: "start" }, { de: "Rouge", vers: "Vert", e: `after(${v[2]} s)`, lx: 138, ly: 96, la: "end" }],
      L, Lx: 300, Ly: 150 }); };
  // un état composite : l'état d'avant, le super-état et ses sous-états (le premier est l'initial), l'état visé depuis le bord
  const composite = (K) => { const n = K.sous.length, slot = 308 / n;
    return D("etats", { H: 186, E: [ST(K.avant, 90, 26, 120), ...K.sous.map((s, i) => ST(s, 14 + slot * (i + 0.5), 130, Math.min(96, slot - 12))), ST(K.cible, 400, 120, 100)],
      cadres: [{ x: 14, y: 62, w: 308, h: 112, n: K.sup }], init: [{ x: 14 + slot / 2, y: 92, vers: [14 + slot / 2, 113] }],
      T: [{ de: K.avant, vers: K.avant, pts: [[90, 42], [90, 61]], e: K.entrer, lx: 98, ly: 55, la: "start" }, { de: K.cible, vers: K.cible, pts: [[322, 120], [349, 120]], e: K.ext, lx: 400, ly: 96 }] }); };
  const comp = (q) => { const s = String(q.enonce).replace(/<[^>]+>/g, ""), m = /^(.*?) : le super-état (.*?) contient (.*?) \(sous-état initial.*?\)\. (.*?) → .*? sur (.*?) ; une flèche part du bord de .*? vers (.*?) sur (.*?)\./.exec(s);
    return m ? composite({ avant: m[4], sup: m[2], sous: m[3].split(", "), entrer: m[5], cible: m[6], ext: m[7] }) : ""; };
  const orthogonal = () => D("etats", { H: 186, E: [ST("Arrêt", 215, 60, 90), ST("Marche", 385, 60, 90), ST("Éteint", 215, 140, 90), ST("Allumé", 385, 140, 90)],
    cadres: [{ x: 8, y: 8, w: 444, h: 170, n: "Confort" }], sep: [[8, 100, 452, 100]], init: [{ x: 140, y: 60, vers: [168, 60] }, { x: 140, y: 140, vers: [168, 140] }],
    T: [{ de: "Arrêt", vers: "Marche", e: "froid", d: -6, lx: 300, ly: 44 }, { de: "Marche", vers: "Arrêt", e: "chaud", d: -6, lx: 300, ly: 90 },
      { de: "Éteint", vers: "Allumé", e: "présence", d: -6, lx: 300, ly: 124 }, { de: "Allumé", vers: "Éteint", e: "absence", d: -6, lx: 300, ly: 170 }],
    L: ["Chauffage", "", "", "", "", "Éclairage"], Lx: 22, Ly: 64 });
  const chaine = (plus) => D("etats", Object.assign({ H: 70, E: [ST("État 1", 120, 35, 110), ST("État 2", 300, 35, 110)], init: [{ x: 22, y: 35, vers: [63, 35] }], fin: [{ x: 430, y: 35, de: [357, 35] }],
    T: [{ de: "État 1", vers: "État 2", e: "événement", lx: 210, ly: 26 }] }, plus || {}));
  const ENTREE = "Un événement non prévu dans l'état actif est ignoré.";
  I["tsi-s12-etats"] = [
    ["Combien de transitions sont franchies", (b) => stm(autoDe(b)), "Suis la séquence depuis l'état initial, un événement à la fois : un événement qui ne part pas de l'état actif est ignoré et ne franchit rien ; compte les flèches suivies."],
    ["combien de fois l'action", (b) => stm(autoDe(b)), "entry s'exécute à chaque entrée dans l'état, y compris par une transition réflexive (une flèche qui revient sur le même état). Suis la séquence et compte les arrivées dans cet état."],
    ["Séquence d'événements", (b) => stm(autoDe(b)), `Pars de l'état initial (le disque plein) et suis les flèches, un événement à la fois. ${ENTREE}`],
    ["Quelle séquence amène le système", (b) => stm(autoDe(b)), "Essaie chaque séquence en suivant les flèches depuis l'état initial."],
    ["Quel événement fait passer le système", (b) => stm(autoDe(b)), "Cherche la flèche qui part du premier état et arrive dans le second : son étiquette est l'événement."],
    ["survient. Quel est l'état actif ensuite", (b) => stm(autoDe(b)), `Cherche une flèche qui part de l'état actif avec cet événement. S'il n'y en a pas, l'événement est ignoré : l'état ne change pas.`],
    ["Programme du robot sumo", (b) => D("plaque", { titre: "MESURES DU ROBOT", cases: [["capteur de ligne", b[0]], ["distance", b[1]], ["état", "?"]] }), "Les tests se lisent dans l'ordre : if d'abord (la bordure), puis elif, puis else."],
    ["Quelle est sa couleur à", (b, q) => feuStm(q, [b[0] + " : couleur ?"]), `Deux étapes : <b>1.</b> la durée d'un cycle, T = vert + orange + rouge. <b>2.</b> retire de t autant de cycles entiers que possible, puis regarde où tombe le reste.`],
    ["passe-t-il au rouge pour la", (b, q) => feuStm(q, ["rouge pour la " + b[0], "t = ? s"]), "Deux étapes : <b>1.</b> le premier passage au rouge, à vert + orange. <b>2.</b> ensuite un passage à chaque cycle, tous les T = vert + orange + rouge."],
    ["Que se passe-t-il ?", (b, q) => { const m = /transition (.*?) → (.*?) étiquetée/.exec(String(q.enonce).replace(/<[^>]+>/g, "")); return m ? deuxEtats(m[1], m[2], b[1], { H: 112, L: [b[0], "quand " + b[1].split(" [")[0] + " arrive : " + b[2]] }) : ""; },
      (b, q) => (/étiquetée/.test(String(q.enonce)) ? "Une garde [condition] est vérifiée au moment où l'événement arrive : vraie, la transition est franchie ; fausse, l'événement est perdu." : "Une transition externe interrompt l'activité do en cours ; puis on fait exit, l'effet de la transition, et entry du nouvel état.")],
    ["Pendant combien de secondes la sirène", (b, q) => D("etats", { H: 172, E: [ST("Armée", 70, 40), ST("Pré-alarme", 230, 40), ST("Sirène", 390, 40), ST("Désarmée", 310, 128)],
        T: [{ de: "Armée", vers: "Pré-alarme", e: b[0], lx: 150, ly: 30 }, { de: "Pré-alarme", vers: "Sirène", e: b[1], lx: 310, ly: 30 },
          { de: "Pré-alarme", vers: "Désarmée", e: "code_ok", lx: 256, ly: 96, la: "end" }, { de: "Sirène", vers: "Désarmée", e: "code_ok", lx: 366, ly: 96, la: "start" }],
        L: ["intrus : t = 0", "code saisi : " + b[2], "sirène : ? s"], Lx: 14, Ly: 118 }),
      "Deux étapes : <b>1.</b> la sirène part 30 s après l'entrée en Pré-alarme, si le code n'est pas arrivé avant. <b>2.</b> elle sonne jusqu'au code : durée = instant du code − 30 s (0 si le code arrive avant)."],
    ["Quel est l'événement déclencheur", (b, q) => { const m = /étiquetée « (.*?) \[(.*?)\] \/ (.*?) »/.exec(String(q.enonce).replace(/<[^>]+>/g, "")); return m ? deuxEtats(b[0], b[1], `${m[1]} [${m[2]}]\n/ ${m[3]}`) : ""; }],
    ["Quel est la condition de garde", (b, q) => { const m = /étiquetée « (.*?) \[(.*?)\] \/ (.*?) »/.exec(String(q.enonce).replace(/<[^>]+>/g, "")); return m ? deuxEtats(b[0], b[1], `${m[1]} [${m[2]}]\n/ ${m[3]}`) : ""; }],
    ["Quel est l'effet", (b, q) => { const m = /étiquetée « (.*?) \[(.*?)\] \/ (.*?) »/.exec(String(q.enonce).replace(/<[^>]+>/g, "")); return m ? deuxEtats(b[0], b[1], `${m[1]} [${m[2]}]\n/ ${m[3]}`) : ""; }],
    ["De quel type d'événement s'agit-il", (b) => D("etats", { H: 84, E: [ST("A", 40, 48, 50), ST("B", 420, 48, 50)], T: [{ de: "A", vers: "B", e: b[0], lx: 230, ly: 38 }] })],
    ["Dans quel ordre ces actions", (b, q) => { const s = String(q.enonce).replace(/<[^>]+>/g, ""), m = /l'état (.*?) possède « exit \/ (.*?) »\. La transition « (.*?) \/ (.*?) » mène à (.*?), qui possède « entry \/ (.*?) »/.exec(s);
        return m ? D("etats", { H: 108, E: [ST(m[1], 90, 52, 150, { l: ["exit / " + m[2]] }), ST(m[5], 370, 52, 150, { l: ["entry / " + m[6]] })], T: [{ de: m[1], vers: m[5], e: `${m[3]}\n/ ${m[4]}`, lx: 230, ly: 36 }] }) : ""; }],
    ["une flèche part du bord de", (b, q) => comp(q)],   // les deux questions de l'état composite
    ["l'état orthogonal", () => orthogonal()],
    ["Un état devient", () => chaine({ E: [ST("État 1", 120, 35, 110), ST("État 2", 300, 35, 110, { ici: 1 })], L: [], fin: [] })],
    ["Comment représente-t-on l'", () => chaine()],
    ["L'état final correspond", () => chaine()],
    ["à événements discrets", () => stm("Portail automatique")],
    ["est en cours quand une transition externe", () => D("etats", { H: 96, E: [ST("État 1", 110, 48, 170, { l: ["entry / action_1", "do / activité", "exit / action_2"] }), ST("État 2", 380, 48, 110)], T: [{ de: "État 1", vers: "État 2", e: "événement", lx: 270, ly: 38 }] })],
    ["où placer « couper_résistance »", () => D("etats", { H: 96, E: [ST("Chauffe", 110, 48, 170, { l: ["entry / …", "do / …", "exit / …"] }), ST("Maintien", 380, 48, 110)], T: [{ de: "Chauffe", vers: "Maintien", e: "when(T ≥ 200 °C)", lx: 270, ly: 38 }], L: ["couper_résistance : où ?"], Lx: 230, Ly: 90 })],
    ["transition réflexive", () => D("etats", { H: 100, E: [ST("État", 230, 62, 170, { l: ["entry / action_1", "exit / action_2"] })], T: [{ de: "État", vers: "État", b: "haut", e: "événement", lx: 252, ly: 18, la: "start" }] })],
    ["Que signifie une transition étiquetée", () => deuxEtats("État 1", "État 2", "after(2 s)")],
    ["la transition RECUL → RECHERCHE", () => stm("Robot sumo")],
    ["prioritaire", () => stm("Robot sumo")],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["de quel élément du diagramme d'états s'agit-il", null, "Cherche le mot clé de la définition (départ, fin, condition, même état, entrée, pendant, sortie, source et cible) : le nom de l'élément le reprend, en français ou en anglais (entry, do, exit)."],
    ["de quel élément s'agit-il ?", null, "Regarde ce que fait l'élément : il contient d'autres états, il en fait vivre plusieurs en même temps, il choisit une sortie, il partage des segments, il sépare un chemin en deux, ou il en réunit deux."],
    ["le diagramme d'états-transitions (stm", null, "Il décrit comment le système réagit aux événements, au fil du temps : est-ce sa structure, ses exigences, ou son comportement ?"],
    ["ne peut pas déclencher une transition", null, "Une transition est déclenchée par un événement, une condition (when) ou une durée (after). Laquelle de ces étiquettes est plutôt une action à exécuter ?"],
    ["aucune transition partant de l'état actif ne le porte", null, "Seules les transitions qui partent de l'état actif peuvent être franchies, et aucune ne porte cet événement : le système a-t-il une raison de changer d'état ?"]
  ];

  /* ---------- S12 · Algorithmique et intelligence artificielle ---------- */
  // les nombres du code (les < et > du code sont écrits &lt; et &gt; dans l'énoncé)
  const cd = (q, re) => (re.exec(aliTxt(q)) || []).slice(1);
  const AL_BOUCLE = "Suis la boucle tour par tour, en notant les variables à chaque tour, jusqu'à ce que le test devienne faux.";
  const MAT = "Lignes : la classe réelle ; colonnes : la classe prédite. La diagonale (réel = prédit) compte les bonnes réponses, les deux autres cases les erreurs.";
  I["tsi-s12-algo-ia"] = [
    ["Que vaut s à la fin ?", (b, q) => { const r2 = cd(q, /range\((\d+), (\d+)\)/);
        if (r2.length) return D("algo", { debut: ["s = 0", "i = " + r2[0]], test: `i &lt; ${r2[1]} ?`, corps: ["s = s + i", "i = i + 1"], fin: ["s = ?"] });
        const [a, n, k] = cd(q, /s = (\d+)\s+for i in range\((\d+)\):\s+s = s \+ (\d+)/); return D("algo", { debut: ["s = " + a, "i = 0"], test: `i &lt; ${n} ?`, corps: ["s = s + " + k, "i = i + 1"], fin: ["s = ?"] }); },
      (b, q) => (/range\(\d+, \d+\)/.test(q.enonce) ? "range(a, b) donne a, a + 1, … jusqu'à b − 1 (b est exclu) : additionne ces valeurs de i à s." : "range(n) fait n tours (i = 0 à n − 1) : s augmente du même nombre à chaque tour, donc s = départ + n × ce nombre.")],
    ["Que vaut n à la fin ?", (b, q) => { if (/while/.test(q.enonce)) { const [x0, Lm] = cd(q, /x = (\d+)\s+n = 0\s+while x &lt; (\d+)/); return D("algo", { debut: ["x = " + x0, "n = 0"], test: `x &lt; ${Lm} ?`, corps: ["x = x × 2", "n = n + 1"], fin: ["n = ?"] }); }
        const [a, bb, p] = cd(q, /range\((\d+), (\d+), (\d+)\)/); return D("algo", { debut: ["n = 0", "i = " + a], test: `i &lt; ${bb} ?`, corps: ["n = n + 1", "i = i + " + p], fin: ["n = ?"] }); },
      (b, q) => (/while/.test(q.enonce) ? AL_BOUCLE + " Ici x double à chaque tour et n compte les tours." : "i part de la première valeur et avance du pas tant qu'il reste plus petit que la deuxième : compte les tours.")],
    ["Que vaut x à la fin ?", (b, q) => { const [x0, Lm] = cd(q, /x = (\d+)\s+n = 0\s+while x &lt; (\d+)/); return D("algo", { debut: ["x = " + x0, "n = 0"], test: `x &lt; ${Lm} ?`, corps: ["x = x × 2", "n = n + 1"], fin: ["x = ?"] }); },
      AL_BOUCLE + " Ici x double à chaque tour : la boucle s'arrête dès que x atteint ou dépasse la limite."],
    ["que vaut trajets à la fin", (b, q) => { const [B0, S, c] = cd(q, /batterie = (\d+)\s+trajets = 0\s+while batterie &gt; (\d+):\s+batterie = batterie - (\d+)/);
        return D("algo", { debut: ["batterie = " + B0, "trajets = 0"], test: `batterie &gt; ${S} ?`, corps: ["batterie = batterie − " + c, "trajets = trajets + 1"], fin: ["trajets = ?"] }); },
      AL_BOUCLE + " La batterie baisse à chaque trajet ; la boucle s'arrête dès que la batterie n'est plus au-dessus du seuil."],
    ["Commande du chauffage d'un four", (b, q) => { const [t1, t2] = cd(q, /if T &lt; (\d+):[\s\S]*?elif T &lt; (\d+):/);
        return D("algo", { debut: [b[0]], tests: [[`T &lt; ${t1} ?`, "P = 2000"], [`T &lt; ${t2} ?`, "P = 800"]], sinon: "P = 0", L: ["P = ?"] }); },
      "Les tests se lisent dans l'ordre : le premier qui est vrai donne P, et les suivants ne sont pas lus. Si aucun n'est vrai, c'est le bloc else."],
    ["Maison intelligente : T =", (b) => D("algo", { debut: [b[0], b[1]], tests: [["T &gt; 25 et H &lt; 60 ?", "ventilation"], ["T &gt; 25 ?", "climatisation"]], sinon: "veille", L: ["mode = ?"] }),
      "Avec and, les deux conditions doivent être vraies. Les tests se lisent dans l'ordre : le premier vrai donne le mode."],
    ["Conditionnement de", (b, q) => { const [a, k] = cd(q, /Conditionnement de (\d+) bouteilles par caisses de (\d+)/), r = /Que vaut reste/.test(aliTxt(q));
        return D("plaque", { titre: "DIVISION ENTIÈRE", cases: [["bouteilles", "n = " + a], ["par caisse", k], [r ? "reste = n % " + k : "caisses = n // " + k, "?"]] }); },
      "n // 6 : le nombre de caisses pleines (le quotient entier) ; n % 6 : les bouteilles qui restent. Vérifie : n = 6 × caisses + reste."],
    ["Validation d'une saisie", (b, q) => D("algo", { debut: ["N = saisie"], test: "N &lt; 0 ou N &gt; 20 ?", corps: ["afficher « erreur »", "N = saisie"], fin: ["afficher N + 17"], L: ["saisies : " + b[0], /Combien de fois/.test(q.enonce) ? "« erreur » : ? fois" : "affiché : ?"] }),
      "Chaque valeur hors de [0 ; 20] fait afficher « erreur » et redemander. La première valeur correcte arrête la boucle, puis le programme affiche N + 17."],
    ["l'algorithme de RANSAC traite", (b) => D("plaque", { titre: "RANSAC SUR LE ROBOT DINO", cases: [["rangées", b[0]], ["un tour de boucle", b[1]], ["durée maximale", b[2]], ["Nb_Iterations_max", "?"]] }),
      `Deux étapes : <b>1.</b> durée = rangées × Nb × durée d'un tour, toutes les durées en µs (1 ms = 1 000 µs). <b>2.</b> Nb = ${F("durée maximale", "rangées × durée d'un tour")}, arrondi à l'entier en dessous.`],
    ["Que vaut x ?", (b, q) => { const [v, i, j] = cd(q, /L = \[([^\]]*)\]\s+x = L\[(-?\d+)\] \+ L\[(-?\d+)\]/); return D("liste", { v: (v || "").split(", "), neg: true, L: [`x = L[${i}] + L[${j}] = ?`] }); },
      "Les indices commencent à 0 (la 1<sup>re</sup> case est L[0]) ; L[-1] est la dernière case."],
    ["Que vaut i_max", (b, q) => { const [v] = cd(q, /scores = \[([^\]]*)\]/); return D("liste", { nom: "scores", v: (v || "").split(", "), L: ["i_​max = ?"] }); },
      "La boucle garde le plus grand score vu jusque-là (score_max) et son indice (i_max) ; les indices vont de 0 à len − 1."],
    ["Que vaut y ?", (b, q) => { const [f, p1, p2] = cd(q, /def (\w+)\((\w+), (\w+)\):/), [a1, a2] = cd(q, /y = \w+\(([-\d.]+), ([-\d.]+)\)/);
        return D("boucle", { ouverte: true, E: `${p1} = ${a1} ; ${p2} = ${a2}`, blocs: [[`${f}(${p1}, ${p2})`]], S: "y = ?" }); },
      "Les arguments remplacent les paramètres dans l'ordre (le 1<sup>er</sup> argument va dans le 1<sup>er</sup> paramètre), puis on calcule ce que la fonction renvoie (return)."],
    ["L.append(", (b, q) => { const [n, k] = cd(q, /for i in range\((\d+)\):\s+L\.append\((\d+) \* i\)/), ex = (cd(q, /Que vaut (.*?) à la fin/)[0] || "len(L)");
        return D("algo", { debut: ["L = [ ]", "i = 0"], test: `i &lt; ${n} ?`, corps: [`ajouter ${k} × i à L`, "i = i + 1"], fin: [ex + " = ?"] }); },
      "Chaque tour ajoute une case à la fin de L : L = [0, k, 2k, …]. Les indices vont de 0 à len(L) − 1, et L[-1] est la dernière case."],
    ["POS_MOYENNE", (b, q) => { const [v] = cd(q, /POS_RANGEE = \[([^\]]*)\]/); return D("liste", { nom: "POS_​RANGEE", v: (v || "").split(", "), L: ["POS_​MOYENNE = ?"] }); },
      `Deux étapes : <b>1.</b> s = la somme des 4 positions. <b>2.</b> POS_MOYENNE = ${F("s", "4")}.`],
    ["Pixel de composantes", (b) => D("neurone", { x: ["R", "V", "B"], w: ["× 0,11", "× 0,83", "× 0,06"], s: "G = ?", L: [b[0], "pixel : " + b[1]] }),
      "Multiplie chaque composante par son coefficient, puis additionne les trois produits."],
    ["Traitement d'image du robot DINO", (b, q) => { const v = cd(q, /R = (\d+), V = (\d+), B = (\d+)/); return D("plaque", { titre: b[0].toUpperCase(), cases: [["R (rouge)", v[0]], ["V (vert)", v[1]], ["B (bleu)", v[2]], ["après traitement", "?"]] }); },
      "Deux étapes : <b>1.</b> G = 0,11 × R + 0,83 × V + 0,06 × B. <b>2.</b> compare G à 127."],
    ["Neurone à 2 entrées", (b, q) => { const [x1, x2, w1, w2, bb] = cd(q, /x₁ = ([-\d,]+), x₂ = ([-\d,]+) ; poids w₁ = ([-\d,]+), w₂ = ([-\d,]+) ; biais b = ([-\d,]+)/);
        return D("neurone", { x: ["x₁ = " + x1, "x₂ = " + x2], w: ["w₁ = " + w1, "w₂ = " + w2], b: "b = " + bb, s: "s = ?" }); },
      "s = w₁ × x₁ + w₂ × x₂ + b : multiplie chaque entrée par son poids, additionne, puis ajoute le biais (attention aux signes)."],
    ["Neurone de tri", (b, q) => { const [w1, w2, bb] = cd(q, /s = (\d+)·x₁ \+ (\d+)·x₂ − ([\d,]+)/); return D("neurone", { x: ["x₁", "x₂"], w: ["w₁ = " + w1, "w₂ = " + w2], b: "b = −" + bb, s: "s", act: "s ≥ 0 ?", y: "1 : salade" }); },
      "Pour chaque plant : calcule s avec ses x₁ et x₂ ; il est classé salade si s ≥ 0. Compte les salades."],
    ["Neurone à activation", (b, q) => D("neurone", { x: ["x₁", "x₂", "x₃"], w: ["w₁", "w₂", "w₃"], b: "b = " + (cd(q, /Biais b = ([-\d,]+)/)[0] || "?"), s: "s", act: "ReLU", y: "y = ?" }),
      "Deux étapes : <b>1.</b> s = somme des entrées multipliées par leurs poids, plus le biais. <b>2.</b> ReLU : y = s si s est positif, sinon y = 0."],
    ["Quel biais b faut-il", (b, q) => { const [w1, w2] = cd(q, /w₁ = ([-\d,]+), w₂ = ([-\d,]+)/), [x1, x2] = cd(q, /quand x₁ = (\d+) et x₂ = (\d+)/);
        return D("neurone", { x: ["x₁ = " + x1, "x₂ = " + x2], w: ["w₁ = " + w1, "w₂ = " + w2], b: "b = ?", s: "s = 0" }); },
      "s = w₁ × x₁ + w₂ × x₂ + b doit valoir 0, donc b = −(w₁ × x₁ + w₂ × x₂) : le biais est l'opposé de la somme des produits."],
    ["images étiquetées :", (b, q) => { const [N, p] = cd(q, /dispose de (\d+) images étiquetées : (\d+) %/), test = /Nombre d'images de test/.test(q.enonce);
        return D("barre", { total: N + " images étiquetées", parts: [["entraînement : " + p + " %", +p / 100, "#146c43"], ["test", 1 - p / 100, "#f08c00"]], L: [test ? "images de test = ?" : "images d'entraînement = ?"] }); },
      `Deux étapes : <b>1.</b> entraînement = ${F("pourcentage", "100")} × nombre d'images. <b>2.</b> test = le reste (total − entraînement).`],
    ["il en classe correctement", (b) => { const N = nbx(b[0]), ok = nbx(b[1]);
        return D("barre", { total: b[0], parts: [["bien classées : " + b[1], N ? ok / N : 0.9, "#146c43"], ["erreurs", N ? 1 - ok / N : 0.1, "#b42318"]], L: ["taux de réussite = ? %"] }); },
      `Taux de réussite = ${F("images bien classées", "images de test")} × 100.`],
    ["Matrice de confusion d'un classifieur", null, (b, q) => (/Taux de réussite/.test(q.enonce) ? `Deux étapes : <b>1.</b> additionne les bonnes prédictions, sur la diagonale (réel = prédit). <b>2.</b> taux = ${F("bonnes prédictions", "total des images")} × 100.` : MAT)],
    ["que modifie-t-on ?", () => D("neurone", { x: ["x₁", "x₂"], w: ["w₁ ?", "w₂ ?"], b: "b ?", s: "s" })],
    ["Rôle de la fonction d'activation", () => D("neurone", { x: ["x₁", "x₂"], w: ["w₁", "w₂"], b: "b", s: "s", act: "?", y: "y" })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Quel modèle faut-il retenir", null, "Le bon modèle est celui qui réussit sur des données qu'il n'a jamais vues : regarde d'abord la colonne « test », et méfie-toi d'un grand écart entre entraînement et test."],
    ["Quel modèle est en sur-apprentissage", null, "Un modèle en sur-apprentissage a appris par cœur : presque tout juste à l'entraînement, beaucoup moins au test. Pour quel modèle l'écart est-il le plus grand ?"],
    ["De quel type de traitement s'agit-il", null, "Les exemples ont-ils une bonne réponse connue (une étiquette) ? Si oui, c'est supervisé : on prédit une catégorie (classification) ou un nombre (régression). Sinon, la machine forme elle-même des groupes."],
    ["de quelle notion d'IA s'agit-il", null, "Suis le neurone : des entrées, chacune multipliée par un coefficient, une somme, puis une fonction qui donne la sortie. Puis l'apprentissage : des exemples étiquetés, des données gardées pour le test. À quelle étape se rapporte la définition ?"],
    ["Quelles valeurs prend i dans for i in range(", null, "En Python, on commence à compter à 0, et range(n) donne n valeurs : quelle est la dernière ?"],
    ["quelle est la différence entre = et ==", null, "Dans « x = 3 », on range 3 dans la variable x. Dans « if x == 3: », que fait-on ?"],
    ["qu'est-ce qui délimite le bloc d'instructions", null, "Un programme Python n'a ni accolades ni FIN SI : comment voit-on quelles lignes sont dans la boucle ?"],
    ["Quelle structure exécute son traitement au moins une fois", null, "Où est le test : avant le traitement, ou après ? Si le test est après, le traitement a déjà été fait une fois."],
    ["pourquoi limite-t-on le nombre d'itérations", null, "Le robot doit finir le calcul d'une image avant la suivante : que gagne-t-on, et que perd-on, avec une itération de plus ?"],
    ["quelles lignes complètent le test pour garder la droite", null, "Quand on trouve mieux que le record, c'est le record qui prend la nouvelle valeur, pas l'inverse. Et il faut garder aussi la droite qui a fait ce record."],
    ["Dans une image en niveaux de gris, chaque pixel", null, "Un octet code 256 valeurs, de 0 à 255. Un pixel à 0 n'envoie aucune lumière : est-il noir ou blanc ?"],
    ["Pourquoi garde-t-on des données de test séparées", null, "Un élève qui a vu le sujet du contrôle avant aura une bonne note : prouve-t-elle qu'il a compris ? C'est pareil pour un modèle."],
    ["Qu'est-ce que le sur-apprentissage", null, "Pense à un élève qui récite par cœur les exercices corrigés, mais bloque devant un exercice nouveau."],
    ["Un apprentissage est dit supervisé quand", null, "Superviser, c'est guider : dans les exemples d'entraînement, connaît-on déjà la bonne réponse ?"],
    ["Dans une matrice de confusion (lignes", null, "Sur une case de la diagonale, la classe réelle et la classe prédite sont les mêmes : le modèle a-t-il eu raison ?"],
    ["Quel modèle est trop simple", null, "Un modèle trop simple n'a même pas réussi à apprendre ses propres exemples : ses deux taux de réussite sont faibles. Lequel ?"]
  ];

  /* ---------- S13 · Spectres et filtres ---------- */
  const hz = (s) => { const m = /([\d   ,]+)\s*(k?)Hz/.exec(String(s)); return m ? nbx(m[1]) * (m[2] ? 1000 : 1) : 0; };   // « 3,4 kHz » → 3400
  const fcx = (s) => String(s).replace(/\bfc(\d?)\b/g, "f_c$1").replace(/\bG(max)\b/g, "G_$1").replace(/\bV([es]) max\b/g, "V_$1 max").replace(/\bV([es])\b/g, "V_$1");
  const raiesCarre = (f, nmax, ici, haut) => { const R = []; for (let n = 1; n <= nmax; n += 2) R.push([n * f, 0.85 / n, n === ici ? haut || "?" : "", n === 1 ? "f" : n === ici ? n + "f" : ""]); return R; };
  I["tsi-s13-filtrage"] = [
    ["Fréquence de son harmonique de rang", (b, q) => { const n = +(/rang (\d+)/.exec(aliTxt(q)) || [, 3])[1], T = /période/.test(b[0]);
        return D("spectre", { R: Array.from({ length: n }, (_, k) => [k + 1, 0.85 / (k + 1) + 0.05, k + 1 === n ? "?" : "", k === 0 ? "f" : k + 1 === n ? n + " f" : ""]), L: [fcx(b[0]), "rang " + n + " : f = ?"] }); },
      (b) => (/période/.test(b[0]) ? `Deux étapes : <b>1.</b> f = ${F("1", "T")}, avec T en secondes (1 ms = 0,001 s). <b>2.</b> l'harmonique de rang n a pour fréquence n × f.` : "L'harmonique de rang n a pour fréquence n × f.")],
    ["présente une raie à", (b) => { const f = hz(b[0]), fr = hz(b[1]), n = Math.max(1, Math.round(fr / (f || 1)));
        return D("spectre", { R: Array.from({ length: n }, (_, k) => [k + 1, 0.85 / (k + 1) + 0.05, k + 1 === n ? "rang ?" : "", k === 0 ? b[0] : k + 1 === n ? b[1] : ""]) }); },
      `rang = ${F("fréquence de la raie", "fréquence du signal")}.`],
    ["Signal carré alternatif d'amplitude", (b, q) => { const n = +(/rang (\d+)/.exec(aliTxt(q)) || [, 1])[1];
        return D("spectre", { R: raiesCarre(1, Math.max(7, n), n, "? V"), L: ["carré ±" + vb(b[0]) + " (" + fcx(b[0]) + ")", n === 1 ? "fondamental : ?" : "rang " + n + " : ?"] }); },
      `Amplitude de l'harmonique de rang n d'un carré ±A : ${F("4 × A", "n × π")} ; le fondamental est le rang 1.`],
    ["le fondamental a une amplitude de", (b, q) => { const n = +(/rang (\d+)/.exec(aliTxt(q)) || [, 3])[1]; return D("spectre", { R: raiesCarre(1, Math.max(7, n), n, "? V").map((r, k) => (k === 0 ? [r[0], r[1], b[0], r[3]] : r)) }); },
      `Les amplitudes d'un carré valent ${F("4A", "nπ")} : celle du rang n est celle du fondamental divisée par n.`],
    ["Laquelle de ces fréquences est", (b) => D("spectre", { R: [[1, 0.85, "", "f = " + b[0]]], fmax: 8, L: ["les autres raies : lesquelles ?"] }),
      "Un carré alternatif ne contient que les harmoniques de rang impair : f, 3f, 5f, 7f…"],
    ["Spectre d'un signal périodique", null, (b, q) => (/Période/.test(q.enonce) ? `Deux étapes : <b>1.</b> la fréquence du signal est celle du fondamental (la première raie après 0 Hz). <b>2.</b> T = ${F("1", "f")} ; × 1 000 pour des ms.`
      : /moyenne/.test(q.enonce) ? "La valeur moyenne est la composante continue : la raie à 0 Hz." : "Le fondamental est la première raie après le continu (0 Hz) ; les autres sont ses harmoniques.")],
    ["Combien de raies sinusoïdales", (b) => { const f = hz(b[0]), fc = hz(b[1]), k = Math.min(15, Math.floor(fc / (f || 1)) + 4);
        return D("spectre", { R: raiesCarre(f, k).map((r, i) => [r[0], r[1], "", i === 0 ? fcx(b[0]) : ""]), fc: [fc, "f_c"], L: [fcx(b[1]), "raies en sortie : ?"] }); },
      "Un carré alternatif contient f, 3f, 5f… : compte les raies impaires situées sous f<sub>c</sub>, les seules que laisse passer le passe-bas idéal."],
    ["Il traverse un", (b, q) => { const s = aliTxt(q), f0 = hz((/\+ ([\d  ]+ ?k?Hz)/.exec(s) || [])[1] || "100 Hz"), V0 = (/continu \(([\d,]+ V)\)/.exec(s) || [])[1] || "";
        return D("spectre", { R: [[0.08 * f0, 0.6, V0, "0"], [f0, 0.85, "", "f"], [3 * f0, 0.3, "", "3f"], [5 * f0, 0.18, "", "5f"], [7 * f0, 0.13, "", "7f"]], fmax: 8 * f0, L: [fcx(b[0]), "en sortie : ?"] }); },
      "Un filtre idéal laisse passer seulement les raies de sa bande passante : regarde lesquelles sont du bon côté de la coupure."],
    ["On veut extraire l'harmonique de rang", (b) => { const n = +(/rang (\d+)/.exec(b[0]) || [, 7])[1]; return D("spectre", { R: raiesCarre(hz(b[1]), n + 2, n, "à garder"), L: [b[0] + " de " + b[1]] }); },
      "Le passe-bande doit garder la raie de rang n et couper ses voisines (rangs n − 2 et n + 2) : ses coupures se placent entre elles."],
    ["Un filtre reçoit", (b) => D("boucle", { ouverte: true, E: fcx(b[0]), blocs: [["filtre"]], S: fcx(b[1]), L: ["G = ? dB"] }),
      `Deux étapes : <b>1.</b> A = ${F("V<sub>s max</sub>", "V<sub>e max</sub>")}. <b>2.</b> G = 20 × log(A), en dB.`],
    ["Coefficient d'amplification A", (b) => D("boucle", { ouverte: true, E: "V_e", blocs: [["filtre", b[0]]], S: "V_s", L: ["A = ?"] }), `G = 20 × log(A), donc A = 10 puissance ${F("G", "20")}.`],
    ["Valeur efficace de sortie", (b) => D("boucle", { ouverte: true, E: fcx(b[0]), blocs: [["filtre", b[1]]], S: "V_s = ?" }), `Deux étapes : <b>1.</b> A = 10 puissance ${F("G", "20")}. <b>2.</b> V<sub>s</sub> = A × V<sub>e</sub>.`],
    ["Quel est son gain à la fréquence de coupure", (b) => D("gain", { type: "bas", Gmax: fcx(b[0]), fc: "f_c", m3: "G = ? dB" }), "À la fréquence de coupure, le gain est 3 dB sous le gain maximal : G = G<sub>max</sub> − 3 dB."],
    ["Un filtre passe-bande a", (b) => (/fc1/.test(b[0]) ? D("gain", { type: "bande", Gmax: "G_max", fc: fcx(b[0]), fc2: fcx(b[1]), bp: "bande passante : ?" }) : D("gain", { type: "bande", Gmax: "G_max", fc: fcx(b[1]), fc2: "f_c2 = ?", bp: "bande passante : " + b[0] })),
      "Bande passante = f<sub>c2</sub> − f<sub>c1</sub> : l'écart entre les deux fréquences de coupure."],
    ["Que fait-il au signal", (b) => D("boucle", { ouverte: true, E: "V_e", blocs: [["filtre", b[0]]], S: "V_s = ?" }), "G > 0 dB : le filtre amplifie ; G &lt; 0 dB : il atténue ; G = 0 dB : V<sub>s</sub> = V<sub>e</sub>."],
    ["Sans calculatrice", (b) => D("boucle", { ouverte: true, E: "V_e", blocs: [["filtre", "A = " + b[0]]], S: "V_s", L: ["G = ? dB"] }), "G = 20 × log(A) : A = 10 donne 20 dB, A = 100 donne 40 dB, A = 0,1 donne −20 dB…"],
    ["Filtre RC : ", (b) => D("rc", { R: fcx(b[0]), C: fcx(b[1]), L: ["f_c = ?"] }), `f<sub>c</sub> = ${F("1", "2π × R × C")}, avec R en ohms et C en farads (1 µF = 0,000 001 F).`],
    ["On veut un filtre RC", (b) => D("rc", { R: fcx(b[1]), C: "C = ? nF", L: [fcx(b[0])] }), `C = ${F("1", "2π × R × f<sub>c</sub>")}, en farads ; × 1 000 000 000 pour des nF.`],
    ["Quelle résistance R donne", (b) => D("rc", { C: fcx(b[0]), R: "R = ?", L: [fcx(b[1])] }), `R = ${F("1", "2π × C × f<sub>c</sub>")}, avec C en farads (1 nF = 0,000 000 001 F).`],
    ["Quel type de filtre obtient-on", (b, q) => { const s = aliTxt(q); return /^Montage : Ve → R en série/.test(s) ? D("rc", { type: "bas", R: "R", C: "C" }) : /^Montage : Ve → C en série/.test(s) ? D("rc", { type: "haut", R: "R", C: "C" }) : ""; }],
    ["Gain approximatif (asymptote)", (b, q) => { const fc = (/f_c = ([\d  ,]+ ?k?Hz)/.exec(aliTxt(q)) || [, ""])[1], k = Math.round(Math.log10((hz(b[1]) || 10) / (hz(fc) || 1)));
        return D("gain", { type: "bas", n: +(/ordre (\d)/.exec(b[0]) || [, 1])[1], Gmax: "0 dB", fc: "f_c = " + fc, pt: [k, "G = ?"], L: [b[0], "G à " + b[1] + " = ?"] }); },
      "Au-delà de f<sub>c</sub>, le gain baisse de 20 × ordre dB à chaque décade (chaque fois que f est multipliée par 10) : compte les décades entre f<sub>c</sub> et f."],
    ["Filtre RC passif (", (b) => D("rc", { Ve: "V_e = " + b[0], Vs: "V_s = ?", L: ["f = f_c"] }), `À f<sub>c</sub>, G = −3 dB, soit A = ${F("1", "√2")} ≈ 0,707 : V<sub>s</sub> = 0,707 × V<sub>e</sub>.`],
    ["cellule RC (R =", (b, q) => { const s = aliTxt(q), r = (/R = ([\d,]+ k?Ω)/.exec(s) || [])[1], c = (/C = ([\d,]+ [nµ]F)/.exec(s) || [])[1];
        return D("ali", { m: "noninv", R1: aliR(q, 1), R2: aliR(q, 2), Ve: "V_e", L: ["avant e+, la", "cellule RC :", "R = " + r, "C = " + c] }); },
      (b, q) => (/Gain/.test(q.enonce) ? `Deux étapes : <b>1.</b> A<sub>0</sub> = 1 + ${F("R<sub>2</sub>", "R<sub>1</sub>")}. <b>2.</b> G<sub>0</sub> = 20 × log(A<sub>0</sub>).` : `La cellule RC fixe la coupure : f<sub>c</sub> = ${F("1", "2π × R × C")} ; l'ALI ne fait qu'amplifier.`)],
    ["Filtre actif passe-bas inverseur", (b, q) => { const c = (/C = ([\d,]+ [nµ]F)/.exec(aliTxt(q)) || [])[1]; return D("ali", { m: "inv", R1: aliR(q, 1), R2: aliR(q, 2), L: ["C = " + c, "en parallèle", "sur R_2"] }); },
      (b, q) => (/Coefficient/.test(q.enonce) ? `En basse fréquence, C est un circuit ouvert : montage inverseur, |A<sub>0</sub>| = ${F("R<sub>2</sub>", "R<sub>1</sub>")}.` : /Gain/.test(q.enonce) ? `Deux étapes : <b>1.</b> |A<sub>0</sub>| = ${F("R<sub>2</sub>", "R<sub>1</sub>")}. <b>2.</b> G<sub>0</sub> = 20 × log(|A<sub>0</sub>|).` : `f<sub>c</sub> = ${F("1", "2π × R<sub>2</sub> × C")}, avec R en ohms et C en farads.`)],
    ["comparé à un filtre du 1", (b) => D("gain", { type: "bas", n: 2, Gmax: "G_max", fc: "f_c", L: [b[0], "pente : ? dB par décade"] })],
    ["entre dans un", (b) => D("spectre", { R: [[0.08, 0.6, "? V", "0"], [1, 0.85, "", "1 kHz"], [3, 0.3, "", "3 kHz"], [5, 0.18, "", "5 kHz"], [7, 0.13, "", "7 kHz"]], fmax: 8, L: ["carré de 0 à 6 V, 1 kHz ;", fcx(b[0])] })],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["quel filtre utiliser ?", null, "Quelles fréquences veut-on garder, et lesquelles enlever : les basses, les hautes, une petite plage, ou tout sauf une plage ?"],
    ["Quelle est la fréquence de coupure à", null, `À la coupure, la sortie vaut ${F("Ve max", "√2")} ≈ 0,707 × Ve max. Calcule cette tension, puis cherche-la dans le tableau.`],
    ["De quel type de filtre s'agit-il", null, "0 dB : le signal passe sans être atténué ; −20 ou −40 dB : il est très atténué. Quelles fréquences passent : les basses, les hautes, ou une plage au milieu ?"],
    ["Que dit la décomposition en série de Fourier", null, "Pense au spectre d'un signal périodique de fréquence f : où sont les raies ? À n'importe quelle fréquence, ou seulement à des multiples de f ?"],
    ["Dans le spectre d'un signal carré alternatif", null, "Revois le spectre du carré dans le cours : y a-t-il une raie à 2f ? à 3f ? Et la hauteur des raies diminue-t-elle quand le rang augmente ?"],
    ["Un filtre passe-bas peut aussi être appelé", null, "S'il laisse passer les basses fréquences, que fait-il aux hautes ?"],
    ["ou coupe-bande, c'est", null, "Une trappe attrape et retient : ce filtre retient une plage de fréquences et laisse passer le reste. Quel autre nom lui donne le cours ?"],
    ["l'amplitude de sortie vaut", null, `−3 dB veut dire une amplitude multipliée par environ 0,707. Calcule ${F(1, 2)}, ${F(1, 3)} et ${F(1, "√2")} : lequel vaut 0,707 ?`],
    ["Avantage d'un filtre actif", null, "L'ALI est alimenté : peut-il donner en sortie plus qu'il ne reçoit ? Et que devient un filtre RC seul quand on branche une charge à sa sortie ?"],
    ["Dans un filtre actif, l'ALI fonctionne en régime", null, "Un filtre doit donner une sortie proportionnelle à l'entrée, pas du tout ou rien : quel régime de l'ALI, et quel branchement de la sortie vers une entrée, le permettent ?"]
  ];

  /* ---------- S13 · Transmettre : supports, modulations, débits ---------- */
  const rangBit = (s) => +(/(\d+)e bit/.exec(String(s)) || [, 1])[1];
  const bitsDe = (s) => String(s).replace(/[^01]/g, "");
  I["tsi-s13-modulation"] = [
    ["Une antenne quart d'onde mesure λ/4", (b, q) => { const s = aliTxt(q), f = (/\(f = ([^)]*)\)/.exec(s) || [, "?"])[1]; return D("plaque", { titre: "ANTENNE QUART D'ONDE", cases: [["fréquence", f], ["vitesse c", "3×10⁸ m/s"], ["longueur λ/4", "?"]] }); },
      `Deux étapes : <b>1.</b> λ = ${F("c", "f")}, avec f en hertz (1 GHz = 1 000 000 000 Hz). <b>2.</b> l'antenne mesure ${F("λ", "4")}, en mètres ; × 100 pour des cm.`],
    ["Une antenne quart d'onde mesure", (b) => D("plaque", { titre: "ANTENNE QUART D'ONDE", cases: [["longueur λ/4", b[0]], ["vitesse c", "3×10⁸ m/s"], ["fréquence", "? MHz"]] }),
      `Deux étapes : <b>1.</b> λ = 4 × la longueur, en mètres (1 cm = 0,01 m). <b>2.</b> f = ${F("c", "λ")}, en hertz ; divise par 1 000 000 pour des MHz.`],
    ["Un canal transmet sans trop d'atténuation", (b) => D("gain", { type: "bande", Gmax: "G_max", fc: b[0], fc2: b[1], bp: "largeur : ?" }),
      "Largeur de la bande passante = fréquence haute − fréquence basse, dans la même unité (1 kHz = 1 000 Hz)."],
    ["Amplitude du signal modulé pendant le", (b) => { const k = rangBit(b[3]), bits = bitsDe(b[2]);
        return D("modul", { type: b[0] === "OOK" ? "ook" : "ask", bits, ici: k, bas: [...bits].map((_, i) => (i === k - 1 ? "? V" : "")), L: [fcx(b[1]).replace(/Ap/, "A_p") + " ; données : " + b[2], "amplitude pendant le " + b[3] + " : ?"] }); },
      (b) => (b[0] === "OOK" ? "OOK : un bit à 1 envoie la porteuse (amplitude A<sub>p</sub>), un bit à 0 n'envoie rien (0 V). Compte les bits depuis la gauche." : `ASK : un bit à 1 donne l'amplitude A<sub>p</sub>, un bit à 0 une amplitude plus petite (ici ${F("A<sub>p</sub>", "2")}). Compte les bits depuis la gauche.`)],
    ["Fréquence du signal pendant le", (b) => { const k = rangBit(b[3]), bits = bitsDe(b[2]);
        return D("modul", { type: "fsk", bits, ici: k, bas: [...bits].map((_, i) => (i === k - 1 ? "? kHz" : "")), L: [fcx(b[1]).replace(/fp/, "f_p") + " ; données : " + b[2], "fréquence pendant le " + b[3] + " : ?"] }); },
      "FSK du cours : un bit à 0 donne f<sub>0</sub> = f<sub>p</sub>, un bit à 1 donne f<sub>1</sub> = 2 × f<sub>p</sub>. Compte les bits depuis la gauche."],
    ["Amplitude relevée sur chaque durée de bit", (b, q) => { const Ap = nbx((/A_p = ([\d,]+) V/.exec(aliTxt(q)) || [, "1"])[1]), amp = String(b[1]).split(" | ").map(nbx), bits = amp.map((a) => (a >= Ap - 1e-9 ? "1" : "0")).join("");
        return D("modul", { type: b[0] === "OOK" ? "ook" : "ask", bits, haut: [...bits].map(() => "?"), bas: String(b[1]).split(" | "), L: ["relevé : " + b[1]] }); },
      "Une amplitude égale à A<sub>p</sub> correspond à un bit à 1 ; une amplitude plus petite (ou nulle en OOK) à un bit à 0. Lis les cases de gauche à droite."],
    ["Fréquence mesurée sur chaque durée de bit", (b, q) => { const fp = nbx((/f_p = ([\d,]+) kHz/.exec(aliTxt(q)) || [, "1"])[1]), fr = String(b[1]).split(" | ").map(nbx), bits = fr.map((f) => (f > fp + 1e-9 ? "1" : "0")).join("");
        return D("modul", { type: "fsk", bits, haut: [...bits].map(() => "?"), bas: String(b[1]).split(" | "), L: ["relevé : " + b[1]] }); },
      "La fréquence f<sub>p</sub> correspond à un bit à 0, la fréquence 2 × f<sub>p</sub> à un bit à 1. Lis les cases de gauche à droite."],
    ["Combien de périodes de sinusoïde", (b, q) => { const s = aliTxt(q), fp = (/f_p = ([^,]*),/.exec(s) || [, "?"])[1], deb = (/débit ([^.]*)\./.exec(s) || [, "?"])[1];
        return D("plaque", { titre: /^FSK/.test(s) ? "MODULATION FSK" : "MODULATION ASK", cases: [["porteuse f_p", fp], ["débit", deb], ["périodes : un bit " + b[0], "?"]] }); },
      `Deux étapes : <b>1.</b> durée d'un bit : T<sub>b</sub> = ${F("1", "D")}. <b>2.</b> nombre de périodes = T<sub>b</sub> × la fréquence pendant ce bit (en FSK, un bit à 1 est à 2 × f<sub>p</sub>).`],
    ["Chaque bit dure", (b) => D("plaque", { titre: "TRANSMISSION NUMÉRIQUE", cases: [["durée d'un bit T_b", vb(b[0])], ["débit D", "? bit/s"]] }), `D = ${F("1", "T<sub>b</sub>")}, avec T<sub>b</sub> en secondes (1 µs = 0,000 001 s).`],
    ["Débit binaire D ?", (b) => D("plaque", { titre: "MODULATION À PLUSIEURS ÉTATS", cases: [["états M", vb(b[0])], ["rapidité R", vb(b[1])], ["débit D", "? bit/s"]] }),
      "Deux étapes : <b>1.</b> bits par symbole : n tel que 2<sup>n</sup> = M (M = 64 donne n = 6). <b>2.</b> D = n × R."],
    ["Rapidité de modulation R ?", (b) => D("plaque", { titre: "MODULATION À PLUSIEURS ÉTATS", cases: [["débit D", vb(b[0])], ["états M", vb(b[1])], ["rapidité R", "? bauds"]] }),
      `Deux étapes : <b>1.</b> bits par symbole : n tel que 2<sup>n</sup> = M. <b>2.</b> R = ${F("D", "n")}.`],
    ["Nombre d'états M de la modulation", (b) => D("plaque", { titre: "MODULATION À PLUSIEURS ÉTATS", cases: [["débit D", vb(b[0])], ["rapidité R", vb(b[1])], ["états M", "?"]] }),
      `Deux étapes : <b>1.</b> bits par symbole : n = ${F("D", "R")}. <b>2.</b> M = 2<sup>n</sup>.`],
    ["Combien de bits transporte chaque symbole", (b) => D("plaque", { titre: "MODULATION À PLUSIEURS ÉTATS", cases: [["états M", vb(b[0])], ["bits par symbole", "?"]] }), "Cherche n tel que 2<sup>n</sup> = M : chaque symbole transporte n bits."],
    ["Combien d'états M faut-il", (b) => D("plaque", { titre: "MODULATION À PLUSIEURS ÉTATS", cases: [["à transporter", b[0]], ["états M", "?"]] }), "M = 2<sup>n</sup> : avec n bits par symbole, il faut 2 × 2 × … (n fois) états."],
    ["Durée de transmission (en-têtes négligés)", (b) => D("plaque", { titre: "ENVOI D'UN MESSAGE", cases: [["message", b[0]], ["débit", b[1]], ["durée", "? s"]] }),
      `Deux étapes : <b>1.</b> le message en bits : 1 octet = 8 bits. <b>2.</b> durée = ${F("nombre de bits", "débit")}.`],
    ["Capacité maximale C selon Shannon", (b) => D("plaque", { titre: "CANAL DE TRANSMISSION", cases: [["bande passante B", vb(b[0])], ["rapport S/B", b[1]], ["capacité C", "? bit/s"]] }),
      `Deux étapes : <b>1.</b> le rapport en puissances : S/B = 10 puissance ${F("dB", "10")} (30 dB donne 1 000). <b>2.</b> Shannon : C = B × log<sub>2</sub>(1 + S/B).`],
    ["fois plus grande que celle du bruit. Rapport", (b) => D("plaque", { titre: "SIGNAL ET BRUIT", cases: [["puissance du signal", b[0]], ["rapport S/B", "? dB"]] }), "Rapport en dB = 10 × log(rapport des puissances)."],
    ["Combien de fois la puissance du signal", (b) => D("plaque", { titre: "SIGNAL ET BRUIT", cases: [["rapport S/B", b[0]], ["signal / bruit", "? fois"]] }), `Rapport des puissances = 10 puissance ${F("dB", "10")}.`],
    ["Capteur LoRa sur pile de", (b) => D("plaque", { titre: "CAPTEUR LORA", cases: [["pile", b[0]], ["émissions par jour", nbx(b[1]) + " × " + b[2]], ["à l'émission", b[3]], ["en veille", b[4]], ["autonomie", "? jours"]] }),
      `Trois étapes : <b>1.</b> charge par jour à l'émission : nombre × durée × courant (en mA·h : les secondes divisées par 3 600). <b>2.</b> en veille : 0,01 mA × 24 h. <b>3.</b> autonomie = ${F("capacité de la pile", "charge par jour")}.`],
    // QCM de cours : un indice chacun (une question à se poser, un repère du cours)
    ["Le signal est-il transmis correctement", null, "Place le spectre du signal et la bande passante du canal sur le même axe des fréquences : le spectre est-il tout entier dedans, en partie, ou complètement à côté ?"],
    ["de quoi s'agit-il", null, "Suis le trajet de l'information : quel signal la contient au départ, lequel la transporte, quelle opération les combine, et par où passe le résultat ? La définition parle de laquelle de ces étapes ?"],
    ["quel support de transmission", null, "Le signal est-il guidé par un câble, ou part-il dans l'air ? Et dans un câble, voyage-t-il sous forme de lumière ou de courant électrique ?"],
    ["La porteuse est émise pour un 1 et coupée", null, "C'est un cas particulier de l'ASK : l'amplitude vaut soit le maximum, soit zéro. Le cours lui donne un nom à part : lequel ?"],
    ["Quelle constante de temps", null, `τ doit être bien plus grand que la période de la porteuse, Tp = ${F(1, "fp")}, pour lisser les arches, mais bien plus petit que la durée d'un bit, Tb = ${F(1, "débit")}, pour suivre les données. Calcule Tp et Tb, puis choisis τ entre les deux.`],
    ["Quelle technologie sans fil choisir", null, "Note les besoins : portée (quelques mètres, une maison, des kilomètres), débit, consommation, vue directe ou non. Quelle technologie du tableau du cours les remplit tous ?"],
    ["de quelle technologie s'agit-il", null, "Compare au tableau du cours : quelle technologie a le plus gros débit ? Laquelle porte le plus loin ? Laquelle consomme le moins ?"],
    ["Pourquoi module-t-on un signal numérique", null, "Le spectre d'un signal numérique est près de 0 Hz : une antenne de taille raisonnable peut-elle émettre si bas ? Et si toutes les sources émettaient dans la même bande ?"],
    ["La porteuse est…", null, "Le nom dit tout : elle « porte » l'information. Pour une antenne de taille raisonnable, sa fréquence doit-elle être basse ou élevée ?"],
    ["Transmission en bande de base sur un long câble", null, "Compare le spectre du signal en bande de base (près de 0 Hz) à la bande passante du câble : ces fréquences passent-elles ?"],
    ["En modulation PSK, l'information est portée par", null, "PSK : Phase Shift Keying. Que veut dire « phase shift » ?"],
    ["Quel circuit réalise une modulation d'amplitude", null, "Moduler en amplitude, c'est faire varier l'amplitude de la porteuse au rythme du signal modulant : quelle opération entre les deux signaux fait cela ?"],
    ["Un VCO (oscillateur contrôlé en tension) sert à", null, "Lis le nom : un oscillateur produit une sinusoïde, et ici une tension la contrôle. Qu'est-ce que la tension d'entrée change dans la sinusoïde ?"],
    ["Le détecteur d'enveloppe (diode + R + C) sert à démoduler", null, "L'enveloppe, c'est la courbe qui relie les sommets de la porteuse. Dans quelle modulation cette courbe contient-elle l'information ?"],
    ["Lequel de ces circuits sert à démoduler un signal FSK", null, "Un détecteur d'enveloppe voit l'amplitude, pas la fréquence : quel circuit du cours se cale sur la fréquence du signal reçu ?"],
    ["Avantage de la FSK par rapport à l'ASK", null, "Le bruit modifie surtout l'amplitude d'un signal. Si l'information est dans la fréquence, le bruit la gêne-t-il autant ?"],
    ["Principal inconvénient de la modulation ASK", null, "Le bruit s'ajoute au signal et change son amplitude : que devient une information portée par l'amplitude ?"],
    ["Pour augmenter le débit sans augmenter la rapidité", null, "Débit = rapidité de modulation × nombre de bits par symbole, avec M = 2ⁿ états pour n bits. Si la rapidité ne bouge pas, que reste-t-il à augmenter ?"],
    ["Selon Shannon, la capacité maximale", null, `C = B × log₂(1 + ${F("S", "N")}) : quand C augmente-t-elle ?`],
    ["La rapidité de modulation, en bauds, compte", null, "Le baud compte les états successifs de la porteuse ; chaque état est un symbole qui peut porter plusieurs bits. Que compte-t-il par seconde ?"],
    ["Bande de fréquences utilisée par LoRa en Europe", null, "LoRa ne prend pas la bande 2,4 GHz du Wi-Fi et du Bluetooth : il travaille sous le gigahertz, dans une bande libre. Laquelle ?"],
    ["Pourquoi un capteur LoRa peut-il fonctionner plusieurs années", null, "Qu'est-ce qui use la pile d'un objet sans fil : émettre, ou dormir ? Combien de fois par jour un capteur LoRa émet-il ?"],
    ["Quelle modulation", null, "Regarde ce qui change avec le bit : l'amplitude (ASK ; OOK si elle tombe à zéro), la fréquence (FSK) ou la phase (PSK) ?"]
  ];
  // dans les indices, « R_B » s'écrit avec le B en indice (dans les dessins, c'est assets/dessins.js qui le fait)
  I["tsi-s7-statique"].forEach((e) => { if (typeof e[2] === "string") e[2] = e[2].replace(/_([A-Za-z0-9]+)/g, "<sub>$1</sub>"); });
})();
