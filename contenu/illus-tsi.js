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
  ];
})();
