/* =====================================================================
   SI Papara — les dessins des « questions de cours » de Première (séries 1si-*), ajoutés sans toucher aux générateurs.
   Même principe que contenu/illus-tsi.js (voir illustrer() dans assets/moteur.js) : pour chaque série, une liste
       [un bout de l'énoncé, (b, q, x) => dessin, indice facultatif]
   b : les textes en gras de l'énoncé, dans l'ordre ; x : tous ses nombres, dans l'ordre ; q : la question tirée.
   La question est reconnue à son texte : si l'énoncé change, le dessin disparaît (l'essai /tmp/serie/e2e_clarte_site.py le signale).
   L'indice s'affiche après un premier essai faux. Dessins : assets/dessins.js.
   ===================================================================== */
(function () {
  const D = (...a) => (SIP.des ? SIP.des(...a) : ""), F = (n, d) => (SIP.frac ? SIP.frac(n, d) : n + " / " + d), I = SIP.ILLUS = SIP.ILLUS || {};
  const nbx = (s) => parseFloat(String(s).replace(/[^\d,]/g, "").replace(",", ".")) || 0;   // « e = 120 mm » → 120
  const vb = (s) => String(s).replace(/^[^=]*=\s*/, "");   // « UC = 43,2 V » → « 43,2 V »
  const ix = (s) => String(s).replace(/\bU([es])\b/g, "U_$1").replace(/\bQv\b/g, "Q_v").replace(/η(\d|g)\b/g, "η_$1");   // « Ue » → « U_e », « η1 » → « η_1 »
  const mli = (haut, a, o) => D("onde", Object.assign({ forme: "carre", zero: true, haut, th: Math.min(0.95, Math.max(0.05, a)), tl: 1 - Math.min(0.95, Math.max(0.05, a)), T: "T" }, o));
  const W_RAD = `ω = ${F("2π × N", "60")}`;
  const lignesDe = (s, n) => String(s).split(" ").reduce((L, x) => { const k = L.length - 1; if (L[k] && (L[k] + " " + x).length > n) L.push(x); else L[k] = (L[k] ? L[k] + " " : "") + x; return L; }, [""]);   // un texte long coupé en lignes de n caractères au plus

  /* ---------- S1 · La chaîne de puissance : puissances, rendements ---------- */
  I["1si-s1-puissance"] = [
    ["quelle fonction réalise", (b) => D("boucle", { ouverte: true, E: "énergie", blocs: [["Alimenter"], ["Distribuer"], ["Convertir"], ["Transmettre"]], S: "action", L: lignesDe("« " + b[0] + " »", 58).concat(["quelle fonction ?"]) }),
      "Suis l'énergie : alimenter (la source), distribuer (doser l'énergie sur un ordre), convertir (changer sa nature), transmettre (l'adapter jusqu'à l'effecteur)."],
    ["fonctionne avec un rapport cyclique", (b) => mli(ix(b[0]), nbx(b[1]), { moy: "U_s = ?", L: [b[1]] }), "U<sub>s</sub> = α × U<sub>e</sub> : la tension moyenne est la part α de la tension d'alimentation."],
    ["délivre au moteur une tension moyenne", (b) => mli(ix(b[0]), nbx(b[1]) / (nbx(b[0]) || 1), { moy: ix(b[1]), L: ["α = ?"] }), `α = ${F("U<sub>s</sub>", "U<sub>e</sub>")}, un nombre entre 0 et 1.`],
    ["Le hacheur passe à", (b) => D("arbre", { N: "N = ?", L: [b[0] + " sous " + b[1], "hacheur : " + b[2]] }), "Deux étapes : <b>1.</b> la nouvelle tension, α × U. <b>2.</b> la vitesse est proportionnelle à la tension : N = α × N<sub>0</sub>."],
    ["Puissance électrique fournie", (b, q) => D("pileAppareil", { nom: "appareil", U: b[0], I: b[1], P: "P = ?" }), "P = U × I, en watts."],
    ["La roue motrice d'une trottinette pousse", (b) => D("vehicule", { F: b[0], v: b[1], L: ["P = ?"] }), "P = F × V, en watts (F en newtons, V en m/s)."],
    ["Le moteur-roue d'un gyropode", (b) => D("arbre", { C: b[0], N: b[1], L: ["P = ?"] }), "P = C × ω, en watts (ω en rad/s)."],
    ["en fournissant un couple", (b) => D("arbre", { C: b[1], N: b[0], L: ["P = ?"] }), `Deux étapes : <b>1.</b> ${W_RAD}, en rad/s. <b>2.</b> P = C × ω.`],
    ["est alimenté sous", (b) => D("plaque", { titre: "VÉRIN", cases: [["pression", b[0]], ["débit", vb(b[1])], ["puissance reçue", "? W"]] }),
      "Deux étapes : <b>1.</b> les unités du système international : 1 bar = 100 000 Pa, 1 L/s = 0,001 m³/s. <b>2.</b> P = p × Q<sub>v</sub>, en watts."],
    ["Intensité du courant absorbé", (b) => D("pileAppareil", { nom: "moteur", U: b[1], I: "I = ?", P: b[0] }), `I = ${F("P", "U")}, en ampères.`],
    ["Couple sur l'arbre moteur", (b) => D("arbre", { C: "C = ?", N: b[1], L: [b[0]] }), `Deux étapes : <b>1.</b> ${W_RAD}. <b>2.</b> C = ${F("P", "ω")}, en N·m.`],
    ["Force de propulsion au contact roue-sol", (b) => D("vehicule", { v: b[1], F: "F = ?", L: [b[0]] }), `Deux étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> F = ${F("P", "V")}, en newtons.`],
    ["en vitesse angulaire", (b) => D("arbre", { N: b[0], L: ["ω = ? rad/s"] }), `${W_RAD}, en rad/s.`],
    ["Fréquence de rotation N en tr/min", (b) => D("arbre", { N: b[0], L: ["N = ? tr/min"] }), `N = ${F("60 × ω", "2π")}, en tr/min.`],
    ["Agrafeuse électrique", (b) => D("arbre", { C: b[0], N: b[1], L: ["P = ? W"] }), "Deux étapes : <b>1.</b> le couple en N·m (1 N·mm = 0,001 N·m). <b>2.</b> P = C × ω."],
    ["Rendement (en %)", (b) => D("rendement", { nom: "appareil", Pa: b[0], Pu: b[1], eta: "η = ? %" }), `η = ${F("puissance utile", "puissance absorbée")} × 100.`],
    ["Puissance perdue", (b) => D("rendement", { nom: "moteur", Pa: b[0], Pu: b[1], pertes: "pertes = ?" }), "Puissance perdue = puissance absorbée − puissance utile."],
    ["Puissance disponible en sortie", (b) => D("rendement", { nom: "réducteur", Pa: b[1], Pu: "? kW", eta: b[0] }), "P<sub>utile</sub> = η × P<sub>absorbée</sub>."],
    ["Puissance électrique absorbée", (b) => D("rendement", { nom: "moteur", Pa: "? W", Pu: b[0], eta: b[1] }), `P<sub>absorbée</sub> = ${F("P<sub>utile</sub>", "η")} : elle est toujours plus grande que la puissance utile.`],
    ["Énergie perdue en chaleur", (b) => D("rendement", { nom: "moteur", Pa: b[0], eta: b[1], pertes: "pendant " + b[2] + " : ? kJ" }),
      "Trois étapes : <b>1.</b> puissance perdue = (1 − η) × P<sub>absorbée</sub>. <b>2.</b> la durée en secondes (× 60). <b>3.</b> E = P × t, en joules ; divise par 1 000 pour des kJ."],
    ["Laquelle est la plus efficace", (b) => D("plaque", { titre: "DEUX CHAUDIÈRES", cases: [["A : reçoit", b[0]], ["A : fournit", b[1]], ["A : rendement", "?"], ["B : reçoit", b[2]], ["B : fournit", b[3]], ["B : rendement", "?"]] }),
      `Calcule les deux rendements, η = ${F("chaleur fournie", "puissance reçue")} : le plus grand est le plus efficace.`],
    ["Rendement global (en %)", (b, q) => (b.length >= 3 ? D("chaine", { blocs: [["variateur", ix(b[0])], ["moteur", ix(b[1])], ["poulies", ix(b[2])]], bas: "rendement global = ? %" }) : ""),
      "En série, les rendements se multiplient : η<sub>g</sub> = η<sub>1</sub> × η<sub>2</sub> × η<sub>3</sub> ; × 100 pour l'avoir en %."],
    ["Puissance en sortie du différentiel", (b, q) => { const e = [...String(q.enonce).matchAll(/η = ([\d,]+)/g)].map((m) => "η = " + m[1]);
        return D("chaine", { blocs: [["variateur", e[0]], ["moteur", e[1]], ["différentiel", e[2]]], entree: "batterie : " + b[0], bas: "puissance en sortie = ?" }); },
      "Multiplie la puissance de la batterie par chaque rendement, dans l'ordre : P<sub>sortie</sub> = P<sub>batterie</sub> × η<sub>1</sub> × η<sub>2</sub> × η<sub>3</sub>."],
    ["On mesure", (b, q) => { const e = [...String(q.enonce).replace(/<sub>(\d)<\/sub>/g, "$1").matchAll(/η(\d) = ([\d,]+)/g)].map((m) => "η_" + m[1] + " = " + m[2]);
        return D("chaine", { blocs: [["variateur", e[0]], ["moteur", e[1]], ["réducteur", "η_3 = ?"]], bas: "global : " + ix(b[0]).replace("ηg", "η_g") }); },
      `η<sub>g</sub> = η<sub>1</sub> × η<sub>2</sub> × η<sub>3</sub>, donc η<sub>3</sub> = ${F("η<sub>g</sub>", "η<sub>1</sub> × η<sub>2</sub>")}.`],
    ["Mesures sur la chaîne de puissance d'un portail", null, (b, q) => (/global/.test(q.enonce) ? `η<sub>global</sub> = ${F("puissance en sortie de la chaîne", "puissance à l'entrée")} × 100 : prends la première et la dernière puissance du tableau.` : `η = ${F("puissance en sortie du constituant", "puissance à son entrée")} × 100 : lis ses deux puissances dans le tableau.`)],
    ["quelles sont les grandeurs flux et effort", (b, q) => { const pos = (/\(([^)]*)\)/.exec(String(q.enonce).replace(/<[^>]+>/g, "")) || [, ""])[1];
        return D("boucle", { ouverte: true, blocs: [["batterie"], ["variateur"], ["moteur"], ["poulies\ncourroie"], ["roue"]], L: ["repère " + b[0] + " : " + pos] }); },
      "Regarde quelle énergie passe à cet endroit (électrique, mécanique de rotation, de translation…) : l'effort « pousse » (tension, couple, force), le flux « circule » (courant, vitesse)."],
    ["doit recevoir", (b, q) => { const e = [...String(q.enonce).matchAll(/η = ([\d,]+)/g)].map((m) => "η = " + m[1]);
        return D("chaine", { blocs: [["variateur", e[0]], ["moteur", e[1]], ["transmission", e[2]]], entree: "batterie : ? W", sortie: "roue : " + b[0] }); },
      `On remonte la chaîne : P<sub>batterie</sub> = ${F("P<sub>roue</sub>", "η<sub>1</sub> × η<sub>2</sub> × η<sub>3</sub>")}.`]
  ];
  /* ---------- S1 · Énergie : formes, conversions, stockage ---------- */
  const ecx = (s) => String(s).replace(/\bE([acp])\b/g, "E_$1");   // « Ec = 359 J » → « E_c = 359 J »
  const MEMO_J = "1 Wh = 3 600 J ; 1 kWh = 3 600 000 J = 3,6 MJ.";
  I["1si-s1-energie"] = [
    ["Convertis", (b) => D("plaque", { titre: "CONVERSION D'ÉNERGIE", cases: [["énergie", b[0]], ["1 Wh", "3 600 J"], [/kWh/.test(b[0]) ? "en MJ" : "en kJ", "?"]] }), MEMO_J],
    ["Combien cela fait-il en wattheures", (b) => D("plaque", { titre: "CONVERSION D'ÉNERGIE", cases: [["énergie", b[0]], ["1 Wh", "3 600 J"], ["en Wh", "?"]] }), `Deux étapes : <b>1.</b> l'énergie en joules (1 kJ = 1 000 J). <b>2.</b> en Wh : ${F("énergie en joules", "3 600")}.`],
    ["Une barre de céréales apporte", (b) => D("plaque", { titre: "ÉNERGIE D'UN ALIMENT", cases: [["barre de céréales", b[0]], ["1 kcal", "4,185 kJ"], ["en kJ", "?"]] }), "1 kcal = 1 000 cal = 4 185 J = 4,185 kJ : multiplie le nombre de kcal par 4,185."],
    ["sur un vélo d'entraînement. Énergie mécanique", (b) => D("conso", { nom: "cycliste", P: b[0], t: b[1], E: "E = ? kcal" }),
      "Trois étapes : <b>1.</b> la durée en secondes (× 60). <b>2.</b> E = P × t, en joules. <b>3.</b> en kcal : divise par 4 185."],
    ["Énergie perdue (chaleur)", (b) => D("rendement", { nom: "appareil", Pa: ecx(b[0]), Pu: b[1], pertes: "énergie perdue = ?" }), "Énergie perdue = énergie reçue − énergie utile."],
    ["Énergie cinétique ?", (b) => D("vehicule", { m: b[0], v: b[1], L: ["E_c = ?"] }), `E<sub>c</sub> = ${F("1", "2")} × m × V², avec V en m/s.`],
    ["Énergie cinétique en", (b) => D("vehicule", { m: b[0], v: b[1], L: ["E_c = ? kJ"] }), `Trois étapes : <b>1.</b> la vitesse en m/s (les km/h divisés par 3,6). <b>2.</b> E<sub>c</sub> = ${F("1", "2")} × m × V², en joules. <b>3.</b> divise par 1 000 pour des kJ.`],
    ["possèdent une énergie cinétique", (b) => D("vehicule", { m: b[0], v: "V = ?", L: [ecx(b[1])] }), `E<sub>c</sub> = ${F("1", "2")} × m × V², donc V² = ${F("2 × E<sub>c</sub>", "m")} ; prends ensuite la racine carrée.`],
    ["gravissent une côte de dénivelé", (b) => D("denivele", { haut: ["cycliste + vélo : " + b[0], "E_p gagnée en haut = ?"], bas: ["départ"], h: b[1] }), "E<sub>p</sub> = m × g × h, en joules ; divise par 1 000 pour des kJ."],
    ["De quelle hauteur l'a-t-elle levée", (b) => D("denivele", { mode: "vertical", haut: ["charge " + b[0], ecx(b[1])], bas: ["sol"], h: "h = ?" }), `Deux étapes : <b>1.</b> l'énergie en joules (1 kJ = 1 000 J). <b>2.</b> h = ${F("E<sub>p</sub>", "m × g")}.`],
    ["Le volant d'inertie d'un vélo", (b) => D("arbre", { J: b[0], N: b[1], L: ["E_c = ?"] }), `Deux étapes : <b>1.</b> ω = ${F("2π × N", "60")}, en rad/s. <b>2.</b> E<sub>c</sub> = ${F("1", "2")} × J × ω².`],
    ["Un ressort de raideur", (b) => D("plaque", { titre: "RESSORT COMPRIMÉ", cases: [["raideur", vb(b[0])], ["écrasement", vb(b[1])], ["énergie stockée", "? J"]] }), `Deux étapes : <b>1.</b> x en mètres (1 mm = 0,001 m). <b>2.</b> E = ${F("1", "2")} × k × x².`],
    ["Un wagonnet de montagnes russes part sans vitesse", (b) => D("denivele", { haut: ["départ : V = 0"], bas: ["en bas : V = ?"], h: b[0] }), `L'énergie potentielle devient de l'énergie cinétique : m × g × h = ${F("1", "2")} × m × V², donc V = √(2 × g × h).`],
    ["si l'on multiplie", (b, q) => { const f = (/Avec (.*?), si l'on multiplie/.exec(String(q.enonce).replace(/<[^>]+>/g, "")) || [, "la formule"])[1]; return D("plaque", { titre: "on multiplie " + b[0], cases: [["formule", f], ["l'énergie est", "× ?"]] }); },
      "Regarde la formule : une grandeur au carré multiplie l'énergie par le carré du facteur ; une grandeur simple, par le facteur lui-même."],
    ["a une tension", (b) => D("etiquetteBatterie", { U: vb(b[0]), Q: vb(b[1]), E: "E = ? Wh" }), "E = Q × U : des ampères-heures fois des volts donnent des wattheures (Wh)."],
    ["est complètement chargée", (b) => { const m = /(.*?) – (.*)/.exec(b[0]) || [, b[0], ""]; return D("etiquetteBatterie", { U: m[1], Q: m[2], E: "E = ? kJ" }); },
      "Trois étapes : <b>1.</b> E = Q × U, en Wh. <b>2.</b> en joules : × 3 600. <b>3.</b> divise par 1 000 pour des kJ."],
    ["Charge électrique", (b, q) => D("plaque", { titre: "CHARGE ÉLECTRIQUE", cases: [["courant", vb(b[0])], ["durée", b[1]], ["charge Q", /coulombs/.test(q.enonce) ? "? C" : "? Ah"]] }),
      (b, q) => (/coulombs/.test(q.enonce) ? "Q = I × t, avec t en secondes : le résultat est en coulombs (C)." : "Q = I × t, avec t en heures : le résultat est en ampères-heures (Ah).")],
    ["Autonomie (en heures)", (b) => D("autonomie", { E: b[0], nom: "trottinette", P: b[1], t: "durée = ? h" }), `Deux étapes : <b>1.</b> l'énergie stockée, E = Q × U, en Wh. <b>2.</b> durée = ${F("E", "P")}, en heures.`],
    ["Un supercondensateur de capacité", (b) => D("plaque", { titre: "SUPERCONDENSATEUR", cases: [["capacité", vb(b[0])], ["tension", vb(b[1])], ["énergie", "? J"]] }), `E = ${F("1", "2")} × C × U², en joules.`],
    ["Une bobine d'inductance", (b) => D("plaque", { titre: "BOBINE", cases: [["inductance", vb(b[0])], ["courant", vb(b[1])], ["énergie", "? mJ"]] }), `Deux étapes : <b>1.</b> L en henrys (1 mH = 0,001 H). <b>2.</b> E = ${F("1", "2")} × L × I², en joules ; × 1 000 pour des mJ.`],
    ["Un chauffe-eau solaire chauffe", (b) => D("plaque", { titre: "CHAUFFE-EAU SOLAIRE", cases: [["eau", b[0]], ["température", b[1]], ["énergie reçue", "? kWh"]] }),
      "Trois étapes : <b>1.</b> la masse d'eau en kg (1 L ≈ 1 kg). <b>2.</b> E = m × c × (T<sub>2</sub> − T<sub>1</sub>), en joules. <b>3.</b> en kWh : divise par 3 600 000."],
    ["sans pertes. Élévation de température", (b) => D("plaque", { titre: "CHAUFFER DE L'EAU", cases: [["énergie fournie", b[0]], ["masse d'eau", b[1]], ["élévation", "? °C"]] }),
      `Deux étapes : <b>1.</b> l'énergie en joules (1 kJ = 1 000 J). <b>2.</b> ΔT = ${F("E", "m × c")}.`],
    ["Lors d'un freinage, un disque de frein", (b) => D("plaque", { titre: "DISQUE DE FREIN EN ACIER", cases: [["masse", vb(b[0])], ["échauffement", b[1]], ["énergie absorbée", "? kJ"]] }),
      "E = m × c × ΔT, en joules ; divise par 1 000 pour des kJ."],
    ["Essai d'une bouilloire", null, `Trois étapes : <b>1.</b> l'énergie reçue par l'eau : m × c × (T<sub>2</sub> − T<sub>1</sub>). <b>2.</b> l'énergie électrique : P × t, t en secondes. <b>3.</b> η = ${F("énergie reçue par l'eau", "énergie électrique")} × 100.`],
    ["Le moteur d'un treuil fournit un travail", (b) => D("conso", { nom: "treuil", P: "P = ?", t: b[1], E: b[0] }), `P = ${F("W", "t")}, avec W en joules (1 kJ = 1 000 J) et t en secondes.`],
    ["Énergie consommée (en kWh)", (b) => D("conso", { nom: "appareil", P: b[0], t: b[1], E: "E = ? kWh" }), "E = P × t, avec P en kW (divise les watts par 1 000) et t en heures : le résultat est en kWh."],
    ["On tire une remorque de vélo", (b) => D("travail", { F: b[0], a: b[1], d: b[2], L: ["W = ?"] }), "W = F × d × cos α, calculatrice en degrés."],
    ["pendant", (b, q) => (/tours/.test(b[1] || "") ? D("arbre", { C: b[0], L: [b[1], "W = ?"] }) : ""), "Deux étapes : <b>1.</b> l'angle en radians, θ = nombre de tours × 2π. <b>2.</b> W = C × θ."],
    ["Puissance en kW ?", (b) => D("plaque", { titre: "PUISSANCE D'UN MOTEUR", cases: [["puissance", b[0]], ["1 ch", "736 W"], ["en kW", "?"]] }), "Multiplie les chevaux par 736 pour avoir des watts, puis divise par 1 000 pour des kW."],
    ["combien de chevaux", (b) => D("plaque", { titre: "PUISSANCE D'UN MOTEUR", cases: [["puissance", b[0]], ["1 ch", "736 W"], ["en ch", "?"]] }), "Mets la puissance en watts (× 1 000), puis divise par 736."],
    ["Puissance moyenne nécessaire pour cette montée", (b) => D("denivele", { haut: ["cycliste + vélo : " + b[0], "monte en " + b[2] + " : P = ?"], bas: ["départ"], h: b[1] }),
      "Trois étapes : <b>1.</b> E<sub>p</sub> = m × g × h. <b>2.</b> la durée en secondes (× 60). <b>3.</b> P = " + F("E<sub>p</sub>", "t") + "."]
  ];
  /* ---------- S1 · Lois de l'électricité : Ohm, Kirchhoff, associations, puissance ---------- */
  const stx = (q) => String(q.enonce).replace(/<sub>(.*?)<\/sub>/g, "_$1").replace(/<\/?(table|tr|td|th)\b[^>]*>/g, " ").replace(/<[^>]+>/g, "");   // l'énoncé en texte, « R<sub>1</sub> » → « R_1 »
  const gs = (q) => (String(q.enonce).match(/<b>[\s\S]*?<\/b>/g) || []).map((x) => x.replace(/<sub>(.*?)<\/sub>/g, "_$1").replace(/<[^>]+>/g, ""));   // les textes en gras, indices compris
  const moins = (s) => String(s).replace(/-(?=\d)/g, "−");
  const E12 = "10 · 12 · 15 · 18 · 22 · 27 · 33 · 39 · 47 · 56 · 68 · 82";
  I["1si-s1-kirchhoff"] = [
    // loi d'Ohm et mesures
    ["est traversée par un courant", (b, q) => { const g = gs(q); return D("dipole", { nom: g[0], I: g[1], U: "U = ?" }); },
      "Deux étapes : <b>1.</b> le courant en ampères (1 mA = 0,001 A). <b>2.</b> loi d'Ohm : U = R × I, en volts."],
    ["aux bornes d'une résistance", (b, q) => { const g = gs(q); return D("dipole", { nom: g[1], U: g[0], I: "I = ? mA" }); },
      `Deux étapes : <b>1.</b> R en ohms (1 kΩ = 1 000 Ω), puis la loi d'Ohm : I = ${F("U", "R")}, en ampères. <b>2.</b> × 1 000 pour des mA.`],
    ["le voltmètre indique", (b) => D("dipole", { nom: "R = ?", app: { V: b[0], A: b[1] } }),
      `Deux étapes : <b>1.</b> le courant en ampères (1 mA = 0,001 A). <b>2.</b> loi d'Ohm : R = ${F("U", "I")}, en ohms.`],
    ["Relevés sur un dipôle ohmique", () => D("dipole", { nom: "R = ?", app: { V: "U", A: "I" }, L: ["U et I : une colonne du tableau"] }),
      `Prends une colonne du tableau : R = ${F("U", "I")}, avec I en ampères (1 mA = 0,001 A). Les autres colonnes donnent la même valeur.`],
    ["Feu de trottinette", (b, q) => { const g = gs(q), c = (/une DEL (\S+)/.exec(stx(q)) || [, ""])[1];
        return D("maille", { gen: "E = " + g[2], haut: [{ nom: "R = ?", U: "U_R" }, { k: "del", nom: "DEL " + c, U: g[0] }], I: g[1] }); },
      `Deux étapes : <b>1.</b> loi des mailles : U<sub>R</sub> = E − V<sub>F</sub>. <b>2.</b> loi d'Ohm : R = ${F("U<sub>R</sub>", "I")}, avec I en ampères (1 mA = 0,001 A).`],
    ["Le calcul de la résistance de protection", (b, q) => { const s = stx(q), c = (/DEL (\S+)/.exec(s) || [, ""])[1], i = (/\(I = ([\d,]+ mA)\)/.exec(s) || [, ""])[1];
        return D("maille", { haut: [{ nom: b[0] + " (calcul)" }, { k: "del", nom: "DEL " + c }], I: i ? "I = " + i : "", L: ["série E12 : " + E12, "(et ces valeurs × 10, × 100, × 1 000…)"] }); },
      "Une résistance plus grande laisse passer un courant plus petit : la DEL ne risque rien. Une plus petite laisserait passer trop de courant."],
    ["l'ampèremètre se branche", () => D("maille", { genNom: "générateur", haut: [{ k: "lampe", nom: "lampe" }], Is: ["I"], L: ["Pour mesurer I, où brancher l'ampèremètre ?"] }), "Le courant à mesurer doit traverser l'appareil."],
    ["On double la tension appliquée", () => D("dipole", { nom: "R (valeur fixe)", U: "U × 2", I: "I → ?" }), `Loi d'Ohm : I = ${F("U", "R")}, et R ne change pas.`],
    // loi des nœuds
    ["Un nœud reçoit le courant", (b, q) => { const g = gs(q); return D("noeud", { br: [["g", "entre", g[0]], ["hd", "sort", g[1]], ["bd", "sort", "I_3 = ?"]] }); },
      "Loi des nœuds : ce qui arrive au nœud en repart, I<sub>1</sub> = I<sub>2</sub> + I<sub>3</sub>."],
    ["arrivent, i2 et i3 repartent", (b, q) => { const s = stx(q), v = {}, k = (/de i_(\d) \?/.exec(s) || [, ""])[1]; s.replace(/i_(\d) = (-?[\d,]+) A/g, (m, j, x) => { v[j] = x; });
        const e = (j) => (j === k ? "i_" + j + " = ?" : "i_" + j + " = " + moins(v[j] || "") + " A");
        return D("noeud", { br: [["g", "entre", e("1")], ["h", "sort", e("2")], ["d", "sort", e("3")], ["b", "entre", e("4")]] }); },
      "Loi des nœuds : i<sub>1</sub> + i<sub>4</sub> = i<sub>2</sub> + i<sub>3</sub> (ce qui arrive = ce qui repart). Isole l'inconnue ; un résultat négatif veut dire que ce courant circule dans l'autre sens."],
    ["sont tous fléchés", (b, q) => { const v = {}; stx(q).replace(/I_(\d) = (-?[\d,]+) A/g, (m, j, x) => { v[j] = moins(x); });
        return D("noeud", { br: [["g", "entre", "I_1 = " + v[1] + " A"], ["h", "entre", "I_2 = " + v[2] + " A"], ["d", "entre", "I_3 = " + v[3] + " A"], ["b", "entre", "I_4 = ?"]] }); },
      "Tous les courants sont fléchés vers le nœud : I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub> + I<sub>4</sub> = 0, donc I<sub>4</sub> = −(I<sub>1</sub> + I<sub>2</sub> + I<sub>3</sub>). Attention aux signes."],
    ["alimente deux résistances en parallèle", (b, q) => { const g = gs(q); return D("branches", { gen: g[0], br: [{ el: [{ nom: g[1] }], I: "I_1" }, { el: [{ nom: g[2] }], I: "I_2" }], I: "I_3 = ?" }); },
      `Trois étapes : <b>1.</b> les deux branches ont la tension du générateur : I<sub>1</sub> = ${F("U", "R<sub>1</sub>")}. <b>2.</b> de même, I<sub>2</sub> = ${F("U", "R<sub>2</sub>")}. <b>3.</b> loi des nœuds : I<sub>3</sub> = I<sub>1</sub> + I<sub>2</sub>.`],
    ["la batterie alimente en parallèle", () => D("branches", { genNom: "batterie", I: "I_batterie", br: [{ el: [{ k: "boite", nom: "contrôleur" }], I: "I = ?" }, { el: [{ k: "lampe", nom: "phare" }], I: "I_phare" }, { el: [{ k: "lampe", nom: "feu arrière" }], I: "I_feu" }], L: ["Les courants mesurés sont dans le tableau."] }),
      "Loi des nœuds : le courant de la batterie se partage entre les trois branches, I<sub>batterie</sub> = I<sub>contrôleur</sub> + I<sub>phare</sub> + I<sub>feu</sub>."],
    ["un élève trouve", (b, q) => D("noeud", { br: [["g", "entre", "I_1"], ["hd", "sort", "I_2"], ["bd", "sort", gs(q)[0]]], L: ["Que conclure du signe − ?"] }),
      "Le sens de chaque flèche est choisi au départ, au hasard : ce n'est pas forcément le vrai sens du courant."],
    ["La loi des nœuds traduit", () => D("noeud", { br: [["g", "entre", "I_1"], ["h", "entre", "I_2"], ["d", "sort", "I_3"]], L: ["un nœud : un point où", "se rejoignent au moins 3 fils"] }),
      "Pense à un carrefour : aucune voiture ne reste coincée au milieu."],
    ["Circuit série : pile, lampe, moteur", () => D("maille", { genNom: "pile", haut: [{ k: "lampe", nom: "lampe" }, { k: "moteur", nom: "moteur" }], Is: ["I_1", "I_2", "I_3"], L: ["Compare I_1, I_2 et I_3."] }),
      "Un circuit série n'a qu'un seul chemin, sans aucun nœud : le courant ne peut pas se partager."],
    // loi des mailles
    ["alimente trois récepteurs en série", (b, q) => { const g = gs(q); return D("maille", { gen: "E = " + g[0], genNom: "batterie", haut: [{ k: "boite", nom: "récepteur 1", U: g[1] }, { k: "boite", nom: "récepteur 2", U: g[2] }, { k: "boite", nom: "récepteur 3", U: "U_3 = ?" }] }); },
      "Loi des mailles : la tension de la batterie se partage entre les récepteurs, E = U<sub>1</sub> + U<sub>2</sub> + U<sub>3</sub>."],
    ["Par rapport à la masse", (b, q) => { const g = gs(q); return D("dipole", { sorte: "boite", bornes: ["A", "B"], masse: { A: g[0], B: g[1] }, U: g[2] + " = ?", Uvers: g[2] === "U_AB" ? "A" : "B" }); },
      (b, q) => (gs(q)[2] === "U_AB" ? "U<sub>AB</sub> = V<sub>A</sub> − V<sub>B</sub> : le potentiel de A moins celui de B. Attention aux signes." : "U<sub>BA</sub> = V<sub>B</sub> − V<sub>A</sub> : le potentiel de B moins celui de A. Attention aux signes.")],
    ["deux branches sont en parallèle : l'une contient", (b, q) => { const g = gs(q); return D("branches", { bornes: ["A", "C"], br: [{ el: [{ nom: "R_3", U: g[0] }] }, { el: [{ nom: "R_1", U: g[1] }, { nom: "R_2", U: "U_R2 = ?" }] }] }); },
      "Les deux branches sont branchées entre les mêmes points A et C : elles ont la même tension. Donc U<sub>R3</sub> = U<sub>R1</sub> + U<sub>R2</sub>."],
    ["Circuit à deux mailles", () => D("branches", { gen: "V", serie: { nom: "R_1", U: "V_1" }, serieBas: { nom: "R_5", U: "V_5" }, noeuds: ["A", "B"], br: [{ el: [{ nom: "R_3", U: "V_3" }] }, { el: [{ nom: "R_2", U: "V_2" }, { nom: "R_4", U: "V_4 = ?" }] }], L: ["Les valeurs de V, V_1, V_2 et V_5 sont dans le tableau."] }),
      "Deux étapes : <b>1.</b> la grande maille (générateur, R<sub>1</sub>, R<sub>3</sub>, R<sub>5</sub>) : V = V<sub>1</sub> + V<sub>3</sub> + V<sub>5</sub>, d'où V<sub>3</sub>. <b>2.</b> la petite maille (R<sub>3</sub>, R<sub>2</sub>, R<sub>4</sub>) : V<sub>3</sub> = V<sub>2</sub> + V<sub>4</sub>, d'où V<sub>4</sub>."],
    ["alimente en série R", (b, q) => { const s = stx(q), k = (/bornes de R_(\d)/.exec(s) || [, "1"])[1], r = (j) => (new RegExp("R_" + j + " = [\\d,]+ Ω").exec(s) || ["R_" + j])[0];
        return D("maille", { gen: "E = " + b[0], haut: ["1", "2", "3"].map((j) => ({ nom: r(j), U: j === k ? "U_R" + j + " = ?" : "" })) }); },
      `Deux étapes : <b>1.</b> en série, le même courant traverse tout : I = ${F("E", "R<sub>1</sub> + R<sub>2</sub> + R<sub>3</sub>")}. <b>2.</b> loi d'Ohm pour la résistance demandée : U = R × I.`],
    ["Un élève annonce", (b, q) => { const g = gs(q), a = (/annonce U_2 = (-?[\d,]+ V)/.exec(stx(q)) || [, ""])[1];
        return D("maille", { gen: g[0], haut: [{ k: "boite", nom: "récepteur 1", U: g[1] }, { k: "boite", nom: "récepteur 2", U: "U_2 = ?" }], L: ["Un élève annonce U_2 = " + moins(a) + "."] }); },
      "Loi des mailles : E = U<sub>1</sub> + U<sub>2</sub>. En série, les récepteurs se partagent la tension du générateur."],
    ["fléchée dans le sens du parcours", () => D("maille", { gen: "U", haut: [{ nom: "R_1", U: "U_1" }, { nom: "R_2", U: "U_2" }], parcours: true }),
      "Fais le tour de la maille dans le sens du parcours : une flèche dans ce sens compte +, une flèche en sens contraire compte −. La somme vaut 0."],
    ["Deux dipôles branchés en parallèle", () => D("branches", { bornes: ["A", "B"], br: [{ el: [{ k: "boite", nom: "dipôle 1" }] }, { el: [{ k: "boite", nom: "dipôle 2" }] }] }), "Les deux dipôles sont branchés entre les deux mêmes points A et B."],
    ["Le sens de parcours d'une maille", null, "Si tu changes de sens, chaque terme de l'équation change de signe : l'équation est multipliée par −1."],
    // associations et diviseurs
    ["Trois résistances en série", (b, q) => D("assoc", { mode: "serie", R: stx(q).match(/\d[\d,]* k?Ω/g), eq: "R_équ = ? Ω" }), "Deux étapes : <b>1.</b> toutes les valeurs en ohms (1 kΩ = 1 000 Ω). <b>2.</b> en série, les résistances s'additionnent."],
    ["Deux résistances en parallèle", (b, q) => D("assoc", { mode: "parallele", R: stx(q).match(/R_\d = [\d,]+ k?Ω/g), eq: "R_équ = ? Ω" }),
      `R<sub>équ</sub> = ${F("R<sub>1</sub> × R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")}, avec toutes les valeurs en ohms (1 kΩ = 1 000 Ω).`],
    ["Trois résistances en parallèle", (b, q) => D("assoc", { mode: "parallele", R: stx(q).match(/\d[\d,]* k?Ω/g), eq: "R_équ = ?" }),
      `Deux étapes : <b>1.</b> ${F("1", "R<sub>équ</sub>")} = ${F("1", "R<sub>1</sub>")} + ${F("1", "R<sub>2</sub>")} + ${F("1", "R<sub>3</sub>")}. <b>2.</b> R<sub>équ</sub> est l'inverse de cette somme.`],
    ["sont en parallèle ; l'ensemble est en série", (b, q) => D("assoc", { mode: "mixte", R: stx(q).match(/R_\d = [\d,]+ k?Ω/g), eq: "R_équ = ?" }),
      `Deux étapes : <b>1.</b> R<sub>1</sub> et R<sub>2</sub> en parallèle : ${F("R<sub>1</sub> × R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")}. <b>2.</b> en série avec R<sub>3</sub> : on additionne.`],
    ["montées en parallèle équivalent à", (b, q) => D("assoc", { mode: "parallele", R: Array.from({ length: parseInt(stx(q), 10) || 2 }, () => "R"), eq: "R_équ = " + b[1], L: ["chacune : R = ?"] }),
      `n résistances identiques en parallèle : R<sub>équ</sub> = ${F("R", "n")}, donc R = n × R<sub>équ</sub>.`],
    ["Deux condensateurs", (b, q) => D("assoc", { mode: b[0] === "série" ? "serie" : "parallele", k: "C", R: stx(q).match(/C_\d = [\d,]+ µF/g), eq: "C_équ = ? µF" }),
      (b) => (b[0] === "série" ? `Condensateurs en série : la règle s'inverse, C<sub>équ</sub> = ${F("C<sub>1</sub> × C<sub>2</sub>", "C<sub>1</sub> + C<sub>2</sub>")} (comme des résistances en parallèle).` : "Condensateurs en parallèle : la règle s'inverse, les capacités s'additionnent (comme des résistances en série).")],
    ["Sans calculatrice", () => D("assoc", { mode: "parallele", R: ["R_1 = 1 kΩ", "R_2 = 10 Ω"], eq: "R_équ ≈ ?" }), "En parallèle, la résistance équivalente est toujours plus petite que la plus petite des résistances."],
    ["Quelle association se calcule avec", null, "Les bobines suivent les mêmes règles que les résistances ; les condensateurs suivent les règles inverses."],
    ["Pour lire la tension de la batterie", (b, q) => { const g = gs(q); return D("maille", { gen: g[0], genNom: "batterie", haut: [{ nom: g[1] + " (côté +)" }], droite: { nom: g[2], U: "V_2 = ?" }, L: ["V_2 va sur l'entrée analogique 0–5 V."] }); },
      `Pont diviseur à vide : le même courant traverse R<sub>1</sub> et R<sub>2</sub>, donc V<sub>2</sub> = V × ${F("R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")}.`],
    ["On veut V2", (b, q) => { const g = gs(q); return D("maille", { gen: "V = " + g[1], haut: [{ nom: "R_1 = ?" }], droite: { nom: g[2], U: g[0] } }); },
      `Deux étapes : <b>1.</b> loi des mailles : V<sub>1</sub> = V − V<sub>2</sub>. <b>2.</b> le même courant traverse R<sub>1</sub> et R<sub>2</sub> : R<sub>1</sub> = R<sub>2</sub> × ${F("V<sub>1</sub>", "V<sub>2</sub>")}, en kΩ.`],
    ["se partage entre deux résistances", (b, q) => { const g = gs(q), k = (/Courant I_(\d) dans/.exec(stx(q)) || [, "1"])[1]; return D("assoc", { mode: "parallele", R: [g[1], g[2]], I: g[0], Ib: [k === "1" ? "I_1 = ?" : "I_1", k === "2" ? "I_2 = ?" : "I_2"] }); },
      `Diviseur de courant : I<sub>1</sub> = I × ${F("R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")} et I<sub>2</sub> = I × ${F("R<sub>1</sub>", "R<sub>1</sub> + R<sub>2</sub>")}. Le plus grand courant passe dans la plus petite résistance.`],
    ["est en série avec l'ensemble", (b, q) => { const s = stx(q), r = (j) => (new RegExp("R_" + j + " = [\\d,]+ Ω").exec(s) || ["R_" + j])[0];
        return D("branches", { gen: b[0], serie: { nom: r(3) }, br: [{ el: [{ nom: r(1) }], I: "I_1 = ?" }, { el: [{ nom: r(2) }] }] }); },
      `Quatre étapes : <b>1.</b> R<sub>1</sub> et R<sub>2</sub> en parallèle : ${F("R<sub>1</sub> × R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")}. <b>2.</b> R<sub>équ</sub> = R<sub>3</sub> + (R<sub>1</sub> et R<sub>2</sub>), puis I = ${F("U", "R<sub>équ</sub>")}. <b>3.</b> la tension des deux branches : U − R<sub>3</sub> × I. <b>4.</b> I<sub>1</sub> = ${F("cette tension", "R<sub>1</sub>")}.`],
    ["Diviseur de courant : I se partage", () => D("assoc", { mode: "parallele", R: ["R_1", "R_2"], I: "I", Ib: ["I_1 = ?", "I_2"] }),
      "Le courant passe plus facilement par la plus petite résistance : I<sub>1</sub> est d'autant plus grand que l'autre résistance, R<sub>2</sub>, est grande."],
    ["Pont diviseur : V alimente", () => D("maille", { gen: "V", haut: [{ nom: "R_1", U: "V_1 = ?" }], droite: { nom: "R_2", U: "V_2" } }),
      `Le même courant traverse R<sub>1</sub> et R<sub>2</sub> : I = ${F("V", "R<sub>1</sub> + R<sub>2</sub>")}, puis V<sub>1</sub> = R<sub>1</sub> × I.`],
    // puissance, énergie, conventions
    ["Le moteur d'une trottinette est alimenté sous", (b) => D("pileAppareil", { nom: "moteur", U: b[0], I: b[1], P: "P = ?" }), "P = U × I, en watts."],
    ["Le bobinage d'un moteur", (b, q) => { const g = gs(q); return D("dipole", { nom: "bobinage : " + g[0], I: g[1], L: ["pertes par effet Joule : P_J = ?"] }); }, "P<sub>J</sub> = R × I², en watts."],
    ["Une résistance chauffante", (b, q) => { const g = gs(q); return D("dipole", { nom: g[0], U: g[1], L: ["puissance dissipée : P = ?"] }); }, `P = ${F("U²", "R")}, en watts.`],
    ["supporte au maximum", (b) => D("dipole", { nom: "R = " + b[0], I: "I max = ? mA", L: ["puissance maximale : " + b[1]] }),
      `Deux étapes : <b>1.</b> P = R × I², donc I = √(${F("P", "R")}), en ampères. <b>2.</b> × 1 000 pour des mA.`],
    ["Un phare de", (b) => D("conso", { nom: "phare", P: b[0], t: b[1], E: "E = ? " + b[2] }),
      (b) => (b[2] === "Wh" ? "E = P × t, avec P en watts et t en heures : le résultat est en wattheures (Wh)." : "Deux étapes : <b>1.</b> la durée en secondes (1 h = 3 600 s). <b>2.</b> E = P × t, en joules ; divise par 1 000 pour des kJ.")],
    ["Autonomie théorique", (b, q) => { const g = gs(q); return D("autonomie", { E: g[0], nom: "trottinette", P: g[1], t: "durée = ? h" }); }, `Q = I × t, donc t = ${F("Q", "I")}, en heures.`],
    ["Un dipôle est fléché en", (b, q) => { const m = /U = ([\d,]+ V) et I = (-?[\d,]+ A)/.exec(stx(q)) || [, "", ""], gen = /générateur/.test(b[0]);
        return D("dipole", { sorte: "boite", nom: "dipôle", conv: gen ? "generateur" : "recepteur", U: "U = " + m[1], I: "I = " + moins(m[2]), L: [b[0] + " : P = U × I = ?"] }); },
      "P = U × I. En convention récepteur, P &gt; 0 veut dire que le dipôle reçoit de la puissance ; en convention générateur, P &gt; 0 veut dire qu'il en fournit."],
    ["En convention générateur, les flèches", null, "Dans une pile, le courant monte de la borne − vers la borne +, et la flèche de tension pointe vers la borne + : compare les deux sens."],
    ["On double le courant qui traverse une résistance", () => D("dipole", { nom: "R", I: "I × 2", L: ["puissance dissipée : P → ?"] }), "P = R × I² : le courant est au carré."],
    ["1 Wh correspond à", () => D("conso", { nom: "appareil", P: "1 W", t: "1 h", E: "1 Wh = ? J" }), "1 Wh, c'est 1 W pendant 1 h ; 1 h = 3 600 s, et 1 W pendant 1 s donne 1 J."]
  ];
  /* ---------- S1 · Transmission de puissance mécanique ---------- */
  const zx = (s) => nbx(vb(s));   // « Z_1 = 15 dents » → 15
  I["1si-s1-transmissions"] = [
    // rapports de transmission
    ["Un pignon moteur de", (b, q) => { const g = gs(q); return D("roues", { v: [zx(g[0]), zx(g[2])], sens: [true, false], T: [["pignon moteur", g[0], g[1]], ["roue", g[2], "N_2 = ?"]] }); },
      `N<sub>2</sub> = N<sub>1</sub> × ${F("Z<sub>1</sub>", "Z<sub>2</sub>")} : la petite roue entraîne la grande, qui tourne moins vite.`],
    ["pignon menant de", (b) => D("roues", { v: [nbx(b[0]), nbx(b[1])], sens: [true, false], T: [["pignon menant", b[0]], ["roue menée", b[1]]], L: ["rapport de transmission : R = ?"] }), `R = ${F("Z<sub>menant</sub>", "Z<sub>mené</sub>")}, un nombre décimal.`],
    ["On veut que la roue menée tourne à", (b) => D("roues", { v: [nbx(b[1]), nbx(b[1]) * nbx(b[0]) / (nbx(b[2]) || 1)], sens: [true, false], T: [["pignon moteur", b[1], b[0]], ["roue menée", "Z_2 = ?", b[2]]] }),
      `${F("N<sub>2</sub>", "N<sub>1</sub>")} = ${F("Z<sub>1</sub>", "Z<sub>2</sub>")}, donc Z<sub>2</sub> = Z<sub>1</sub> × ${F("N<sub>1</sub>", "N<sub>2</sub>")}.`],
    ["la poulie du moteur", (b, q) => { const g = gs(q); return D("roues", { type: "poulies", v: [zx(g[0]), zx(g[2])], sens: [true, true], T: [["poulie du moteur", g[0], g[1]], ["poulie de la roue", g[2], "N_2 = ?"]] }); },
      `Poulies et courroie : N<sub>2</sub> = N<sub>1</sub> × ${F("d<sub>1</sub>", "d<sub>2</sub>")}.`],
    ["Le cycliste pédale à", (b) => D("roues", { type: "chaine", v: [nbx(b[0]), nbx(b[1])], sens: [true, true], T: [["plateau (pédalier)", b[0], b[2]], ["pignon arrière", b[1], "N_roue = ?"]] }),
      `La roue arrière tourne avec le pignon arrière : N<sub>roue</sub> = N<sub>pédalier</sub> × ${F("Z<sub>plateau</sub>", "Z<sub>pignon</sub>")}.`],
    ["Réducteur à deux étages", (b) => D("chaine", { entree: "moteur : " + b[0], blocs: [["étage 1", "roues 1 et 2"], ["étage 2", "roues 3 et 4"]], sortie: "sortie : ? tr/min", bas: "les nombres de dents sont dans le tableau" }),
      `Deux étapes : <b>1.</b> R = ${F("Z<sub>1</sub> × Z<sub>3</sub>", "Z<sub>2</sub> × Z<sub>4</sub>")} (les roues menantes en haut, les menées en bas). <b>2.</b> N<sub>S</sub> = R × N<sub>E</sub>.`],
    ["Motoréducteur à trois étages", () => D("chaine", { entree: "entrée : N_E", blocs: [["étage 1"], ["étage 2"], ["étage 3"]], sortie: "sortie : N_S", bas: "N_E est divisée par ?" }),
      `Deux étapes : <b>1.</b> R = ${F("Z<sub>menante</sub>", "Z<sub>menée</sub>")} × ${F("Z<sub>menante</sub>", "Z<sub>menée</sub>")} × ${F("Z<sub>menante</sub>", "Z<sub>menée</sub>")}, une fraction par étage. <b>2.</b> la vitesse est divisée par ${F("1", "R")}.`],
    ["une vis sans fin à", (b) => D("visSansFin", { vis: ["vis : " + b[0], b[1]], roue: ["roue : " + b[2], "N = ?"] }), `Roue et vis sans fin : R = ${F("nombre de filets de la vis", "Z<sub>roue</sub>")}, puis N<sub>roue</sub> = R × N<sub>vis</sub>.`],
    ["Un transmetteur reçoit", (b, q) => { const g = gs(q); return D("chaine", { entree: g[0], blocs: [["transmetteur"]], sortie: g[1], bas: "réducteur ou multiplicateur ?" }); },
      `R = ${F("N<sub>S</sub>", "N<sub>E</sub>")} : plus petit que 1, la vitesse baisse (réducteur) ; plus grand que 1, elle augmente (multiplicateur).`],
    ["On passe du pignon arrière", () => D("roues", { type: "chaine", v: [44, 28], sens: [true, true], T: [["même plateau", "même cadence"], ["pignon : 28 dents,", "puis 14 dents"]], L: ["la roue arrière : N_roue → ?"] }),
      `N<sub>roue</sub> = N<sub>pédalier</sub> × ${F("Z<sub>plateau</sub>", "Z<sub>pignon</sub>")} : Z<sub>pignon</sub> est en bas de la fraction.`],
    ["diamètres primitifs", (b, q) => { const g = gs(q); return D("roues", { v: [zx(g[0]), zx(g[2])], sens: [true, false], T: [["pignon moteur", g[0], g[1]], ["roue", g[2], "N_2 = ?"]] }); },
      `N<sub>2</sub> = N<sub>1</sub> × ${F("d<sub>1</sub>", "d<sub>2</sub>")}, comme avec les nombres de dents.`],
    // engrenages : géométrie
    ["Sens de rotation de la sortie", (b, q) => { const s = stx(q), ty = /courroie/.test(s) ? "poulies" : /chaîne/.test(s) ? "chaine" : "engrenage", n = ty !== "engrenage" ? 2 : /quatre arbres/.test(s) ? 4 : /trois arbres|roue folle/.test(s) ? 3 : 2;
        return D("roues", { type: ty, v: [24, 40, 24, 40].slice(0, n), sous: true, sens: [true].concat(Array(n - 2).fill(null), ["?"]), T: [["entrée"], ["sortie"]], L: /roue folle/.test(s) ? ["au milieu : la roue intermédiaire (roue folle)"] : [] }); },
      "Chaque contact entre deux roues dentées (à l'extérieur) inverse le sens de rotation ; une courroie ou une chaîne garde le sens."],
    ["Roue dentée de module", (b, q) => { const g = gs(q); return D("roues", { v: [1], T: [[g[0], g[1]]], d: "d = ?" }); }, "d = m × Z, en mm."],
    ["Entraxe a ?", (b, q) => { const g = gs(q); return D("roues", { v: [zx(g[1]), zx(g[2])], T: [["pignon", g[1]], ["roue", g[2]]], a: "a = ?", L: ["module : " + g[0]] }); },
      `a = ${F("d<sub>1</sub> + d<sub>2</sub>", "2")} = ${F("m × (Z<sub>1</sub> + Z<sub>2</sub>)", "2")}, en mm.`],
    ["a un diamètre primitif", (b) => D("roues", { v: [1], T: [["roue de " + b[0], "module m = ?"]], d: b[1] }), `d = m × Z, donc m = ${F("d", "Z")}, en mm.`],
    ["Pas au primitif", (b) => D("roues", { v: [1], T: [["roue dentée", b[0], "pas p = ?"]] }), "p = π × m : le pas est la longueur d'une dent et d'un creux, mesurée sur le cercle primitif."],
    ["L'entraxe imposé est", (b) => D("roues", { v: [nbx(b[2]), 2 * zx(b[0]) / (nbx(b[1]) || 1) - nbx(b[2])], T: [["pignon : " + b[2]], ["roue : Z_2 = ?"]], a: b[0], L: ["module : " + b[1]] }),
      `a = ${F("m × (Z<sub>1</sub> + Z<sub>2</sub>)", "2")}, donc Z<sub>1</sub> + Z<sub>2</sub> = ${F("2 × a", "m")} ; enlève ensuite Z<sub>1</sub>.`],
    ["Condition pour que deux roues dentées puissent engrener", null, "Pour que les dents s'emboîtent, elles doivent avoir la même taille."],
    ["Peuvent-ils engrener ensemble", (b, q) => { const g = gs(q); return D("roues", { v: [zx(g[0]), zx(g[2])], T: [["pignon", g[0], g[1]], ["roue", g[2], g[3]]], L: ["engrènent-ils ?"] }); },
      `Calcule le module de chacun, m = ${F("d", "Z")} : ils engrènent si les deux modules sont égaux.`],
    ["Dans un engrenage, le", null, "Vocabulaire : l'engrenage, c'est l'ensemble des deux roues dentées ; le pignon et la roue se distinguent par leur taille."],
    // puissance, couple, rendement
    ["en vitesse angulaire ω", (b) => D("arbre", { N: b[0], L: ["ω = ? rad/s"] }), `${W_RAD}, en rad/s.`],
    ["Fréquence de rotation N en tr/min", (b) => D("arbre", { L: [b[0], "N = ? tr/min"] }), `N = ${F("60 × ω", "2π")}, en tr/min.`],
    ["Un arbre transmet un couple", (b) => D("arbre", { C: b[0], N: b[1], L: ["P = ?"] }), `Deux étapes : <b>1.</b> ${W_RAD}, en rad/s. <b>2.</b> P = C × ω, en watts.`],
    ["Le moteur-roue d'une trottinette fournit", (b) => D("arbre", { C: "C = ?", N: b[1], L: [b[0]] }), `Deux étapes : <b>1.</b> ${W_RAD}, en rad/s. <b>2.</b> C = ${F("P", "ω")}, en N·m.`],
    ["Essai d'un réducteur", () => D("rendement", { nom: "réducteur", Pa: "P_E = C_E × ω_E", Pu: "P_S = C_S × ω_S", eta: "η = ? %" }),
      `Trois étapes : <b>1.</b> les deux vitesses en rad/s, ${W_RAD}. <b>2.</b> P = C × ω à l'entrée et à la sortie. <b>3.</b> η = ${F("P<sub>S</sub>", "P<sub>E</sub>")} × 100.`],
    ["et de rendement", (b, q) => { const g = gs(q); return D("chaine", { entree: g[2], blocs: [["réducteur", g[0] + " ; " + g[1]]], sortie: "C_S = ?" }); },
      `Sans pertes, le couple serait multiplié par ${F("1", "R")} ; avec les pertes : C<sub>S</sub> = η × ${F("C<sub>E</sub>", "R")}.`],
    ["Puissance perdue (dissipée en chaleur)", (b, q) => { const g = gs(q); return D("rendement", { nom: "réducteur", Pa: g[0], eta: "η = " + g[1], pertes: "pertes = ?" }); },
      "Deux étapes : <b>1.</b> P<sub>S</sub> = η × P<sub>E</sub> (un pourcentage : divise-le par 100). <b>2.</b> pertes = P<sub>E</sub> − P<sub>S</sub>."],
    ["Transmission de moto, moteur de", (b) => D("boucle", { ouverte: true, E: "moteur : " + b[0], blocs: [["embrayage"], ["boîte de\nvitesses"], ["cardan"], ["engrenage\nconique"]], S: "roue : ? kW" }),
      "Les rendements se multiplient : η<sub>global</sub> = η<sub>1</sub> × η<sub>2</sub> × η<sub>3</sub> × η<sub>4</sub>, puis P<sub>roue</sub> = η<sub>global</sub> × P<sub>moteur</sub>."],
    ["Gyropode : un moteur fournit", (b) => D("chaine", { entree: "moteur : " + b[0] + ", " + b[1], blocs: [["réducteur", b[2] + " ; " + b[3]]], sortie: "roue : C = ?" }),
      `Trois étapes : <b>1.</b> N<sub>roue</sub> = R × N<sub>moteur</sub>, puis ω<sub>roue</sub> = ${F("2π × N", "60")}. <b>2.</b> P<sub>roue</sub> = η × P<sub>moteur</sub>. <b>3.</b> C = ${F("P<sub>roue</sub>", "ω<sub>roue</sub>")}.`],
    ["Un élève écrit", (b, q) => { const m = /C = ([\d,]+ N·m), N = (\d+ tr\/min)/.exec(stx(q)) || [, "", ""]; return D("arbre", { C: "C = " + m[1], N: "N = " + m[2], L: ["l'élève : P = C × N ?"] }); },
      `Dans P = C × ω, la vitesse angulaire ω est en rad/s : ${W_RAD}.`],
    ["Un réducteur divise la vitesse de rotation par 10", () => D("chaine", { entree: "ω_E ; C_E", blocs: [["réducteur", "sans pertes"]], sortie: "ω_E divisée par 10 ; C_S = ?" }),
      "Sans pertes, la puissance se conserve : C<sub>S</sub> × ω<sub>S</sub> = C<sub>E</sub> × ω<sub>E</sub>."],
    ["la vitesse angulaire ω s'exprime en", null, "Dans P = C × ω, tout est en unités du système international : P en W, C en N·m."],
    ["Un élève trouve un rendement", null, `η = ${F("P<sub>S</sub>", "P<sub>E</sub>")} : un réducteur peut-il rendre plus de puissance qu'il n'en reçoit ?`],
    // transformation de mouvement
    ["Vitesse de la crémaillère", (b) => D("transfo", { type: "cremaillere", T: ["pignon : module " + b[0], b[1], b[2]], V: "V = ? mm/s" }),
      `Trois étapes : <b>1.</b> le rayon primitif, r = ${F("m × Z", "2")}, en mm. <b>2.</b> ${W_RAD}, en rad/s. <b>3.</b> V = ω × r, en mm/s.`],
    ["engrène avec une crémaillère", (b) => D("transfo", { type: "cremaillere", T: ["pignon : " + b[0], b[1], "il fait " + b[2]], dep: "déplacement = ?" }),
      "Un tour de pignon fait avancer la crémaillère du périmètre primitif, π × d, avec d = m × Z ; multiplie ensuite par le nombre de tours."],
    ["Système vis-écrou", (b) => D("transfo", { type: "visEcrou", T: ["vis : " + b[0], b[1]], V: "V = ? mm/s" }), `L'écrou avance d'un pas à chaque tour : V = p × ${F("N", "60")}, en mm/s (N en tr/min).`],
    ["Durée pour une course de", (b) => D("transfo", { type: "visEcrou", T: ["vis : " + b[0], b[1]], dep: "course : " + b[2], L: ["durée = ?"] }),
      `Deux étapes : <b>1.</b> V = p × ${F("N", "60")}, en mm/s. <b>2.</b> t = ${F("course", "V")}, en secondes.`],
    ["Vélo à assistance électrique", (b) => D("roues", { type: "chaine", v: [nbx(b[0]), nbx(b[1])], sens: [true, true], T: [["plateau : " + b[0], "cadence " + b[2]], ["pignon : " + b[1], "roue : Ø " + b[3]]], L: ["vitesse du vélo : V = ? km/h"] }),
      `Trois étapes : <b>1.</b> N<sub>roue</sub> = N<sub>pédalier</sub> × ${F("Z<sub>plateau</sub>", "Z<sub>pignon</sub>")}, puis ω = ${F("2π × N", "60")}. <b>2.</b> V = ω × r, avec r en mètres (la moitié du diamètre). <b>3.</b> × 3,6 pour des km/h.`],
    ["Un vérin électrique (vis-écrou", (b) => D("chaine", { entree: "puissance à fournir : P = ?", blocs: [["vis-écrou", b[0]]], sortie: b[1] + " ; " + b[2] }),
      `Deux étapes : <b>1.</b> la puissance utile, F × V, avec V en m/s (1 mm/s = 0,001 m/s). <b>2.</b> la puissance à fournir : ${F("P<sub>utile</sub>", "η")}.`],
    ["transforme une rotation continue en translation continue", null, "Cherche le système dont la sortie avance en ligne droite, sans s'arrêter, quand l'entrée tourne."],
    ["Quelle transformation de mouvement réalise", null, "Imagine la sortie quand l'entrée tourne à vitesse constante : avance-t-elle en ligne droite ou tourne-t-elle ? Sans arrêt, en va-et-vient ou par à-coups ?"],
    ["un pignon-crémaillère est", null, "Un adaptateur garde une rotation (P = C × ω) ; un transformateur change la rotation en translation (P = F × V)."],
    // choix d'une solution
    ["quelle solution de transmission choisir", null, "Arbres proches : engrenages (cylindriques si les arbres sont parallèles, coniques si leurs axes se coupent, roue et vis sinon). Arbres éloignés : courroie (elle peut glisser) ou chaîne (sans glissement)."],
    ["Quel composant permet de", null, "Transmission permanente : accouplement (deux sens) ou roue libre (un seul sens). Transmission temporaire : embrayage (progressif), frein (ralentit), limiteur de couple (patine au-delà d'un couple)."],
    ["est dit réversible lorsque", null, "Réversible : l'énergie peut aussi circuler à l'envers, de la sortie vers l'entrée."],
    ["Pour un treuil qui doit rester bloqué", null, "Il faut un transmetteur que la charge ne peut pas entraîner à l'envers : un système non réversible."],
    ["pourquoi une courroie crantée", null, "Une courroie lisse transmet par adhérence : elle peut glisser. Les crans, eux, s'emboîtent dans la poulie."],
    ["Transmission de moto : ordre des éléments", null, "Suis l'énergie depuis le moteur : d'abord ce qui permet de démarrer en douceur, puis ce qui change le rapport, enfin ce qui renvoie la rotation vers la roue."],
    ["la puissance est transmise par", null, "Une courroie lisse n'a pas de dents : elle entraîne la poulie par frottement."]
  ];
  /* ---------- S1 · Analyse du besoin et SysML (que des QCM : des schémas pour lire les diagrammes, un indice pour chacun) ---------- */
  const BDD_CAS = [[/Réveil est constitué/, "Réveil", ["Afficheur", "Horloge", "Projecteur"]], [/contient une Radio/, "Radio-réveil", ["Radio"]], [/pile du radio-réveil/, "Radio-réveil", ["Pile"]],
    [/batterie amovible/, "Trottinette", ["Batterie"]], [/Le cadre fait partie/, "Trottinette", ["Cadre"]]];
  const seqActeurs = (s) => (/radio-réveil/.test(s) ? ["utilisateur", "radio-réveil"] : /Segway/.test(s) ? ["utilisateur", "Segway"] : /location/.test(s) ? ["usager", "système"] : ["usager", "trottinette"]);
  I["1si-s1-sysml"] = [
    ["Quel diagramme SysML faut-il utiliser pour", (b) => D("sysmlFamille", { L: lignesDe("but : " + b[0], 58).concat(["quel diagramme ?"]) }), "Les six diagrammes : exigences (ce que le système doit faire), cas d'utilisation (ses services et ses acteurs), séquence (les échanges dans l'ordre du temps), états (les situations du système), définition de blocs (de quoi il est fait), bloc interne (les flux entre ses parties)."],
    ["Donne le sigle SysML", null, "Les sigles viennent de l'anglais : Block Definition Diagram, Internal Block Diagram, Use Case, Sequence Diagram, State Machine, Requirement."],
    ["Lequel de ces diagrammes est un diagramme", null, "Structurels : ils disent de quoi le système est fait. Comportementaux : ils disent ce qu'il fait et comment il réagit."],
    ["Pourquoi utilise-t-on le langage SysML", null, "SysML est un langage de dessins : tous les métiers qui conçoivent le système le lisent de la même façon."],
    ["Laquelle de ces affirmations est", null, "Rappel : le diagramme de séquence montre l'ordre des échanges, le bloc interne les flux, la définition de blocs la décomposition du système."],
    ["la route (acteur non humain)", null, "Un acteur humain est un bonhomme ; un acteur qui n'est pas une personne n'est pas dessiné comme une personne."],
    ["Dans le diagramme des cas d'utilisation", null, "Acteur principal : celui pour qui le service est rendu, à gauche. Acteur secondaire : il participe au service sans en profiter, à droite. Les services sont dans le cadre du système."],
    ["Diagramme des cas d'utilisation :", null, "«include» : le cas inclus se fait à chaque fois avec l'autre. «extend» : il s'ajoute seulement dans certains cas."],
    ["Bête à cornes", (b, q) => { const s = (/Bête à cornes d(?:'une?|u) (.*?) :/.exec(stx(q)) || [, "du produit"])[1]; return D("beteCornes", { sys: s, L: ["« " + b[0] + " » : dans quelle case ?"] }); },
      "À qui ? l'utilisateur. Sur quoi ? la matière d'œuvre, ce que le système transforme. Dans quel but ? le besoin, avec un verbe."],
    ["un cas d'utilisation s'écrit", null, "Un cas d'utilisation est un service rendu par le système : une action, donc un verbe."],
    ["où place-t-on les acteurs principaux", null, "On lit le diagramme de gauche à droite : celui qui demande le service, puis le système, puis ceux qui l'aident."],
    ["La bête à cornes pose trois questions", null, "L'analyse du besoin ne s'intéresse pas encore aux solutions techniques."],
    ["Le diagramme de contexte d'un système permet de", null, "Le contexte, c'est tout ce qui entoure le système."],
    ["Quelle relation SysML utiliser", null, "«satisfy» : un bloc réalise l'exigence. «verify» : un test la contrôle. «deriveReqt» : une exigence découle d'une autre. «refine» : on la précise. Contenance (⊕) : on la découpe en sous-exigences."],
    ["Dans un modèle SysML", null, "Un cas d'utilisation : un verbe à l'infinitif, un service. Une exigence : « Le système doit… », souvent avec une valeur chiffrée."],
    ["quel bloc est relié par «satisfy»", null, "Cherche le bloc dont c'est le rôle : c'est lui qui réalise l'exigence."],
    ["Le texte d'une exigence commence", null, "Une exigence dit ce que le système doit faire ou respecter."],
    ["Le diagramme des exigences se substitue", null, "Les exigences, c'est ce qu'on écrivait avant dans le cahier des charges."],
    ["Dans un bloc «requirement», on trouve", null, "Un bloc «requirement» : un numéro pour s'y retrouver, et une phrase."],
    ["l'exigence d'Id 1.2", () => D("exigences", { parent: ["1", "Déplacer sans effort"], enfants: [["1.1", "…"], ["1.2", "Consigne direction"], ["1.3", "Rester équilibré"]], ici: 1 }),
      "La numérotation 1.1, 1.2, 1.3 et le symbole ⊕ montrent une décomposition."],
    ["Diagramme de définition de blocs :", (b, q) => { const s = stx(q), g = [...s.matchAll(/« ([^»]+) »/g)].map((m) => m[1]), c = BDD_CAS.find((x) => x[0].test(s));
        return c ? D("bdd", { tout: c[1], parties: c[2] }) : g.length >= 3 ? D("bdd", { tout: g[2], parties: g.slice(0, 2) }) : ""; },
      "Composition (losange plein) : la partie n'existe pas sans le tout. Agrégation (losange vide) : elle peut exister à part. Généralisation (triangle creux) : « est une sorte de »."],
    ["quelle est la nature du flux", (b) => D("ibd", { L: lignesDe("flux : " + b[0], 58).concat(["nature du flux : ?"]) }), "Un flux transporte de la matière, de l'énergie (électrique, mécanique, thermique) ou de l'information (un signal, une consigne, une mesure)."],
    ["un port (petit carré", null, "Un port est une porte sur le bord du bloc : par là entrent ou sortent les flux."],
    ["Le diagramme de définition de blocs (BDD) décrit", null, "Le BDD range les parties du système comme un arbre : le tout en haut, ses parties dessous."],
    ["Le diagramme de bloc interne (IBD) décrit", null, "L'IBD montre comment les parties d'un bloc sont reliées entre elles."],
    ["une transition est franchie quand", null, "La condition, entre crochets, est une garde : elle doit être vraie au moment où l'événement arrive."],
    ["Dans un diagramme d'états,", null, "Un état : une situation qui dure (rectangle arrondi). Un événement : ce qui arrive et déclenche une transition. Une condition : entre crochets [ ]. Une action : « do / … ». Une transition : la flèche."],
    ["Diagramme de séquence «", (b, q) => { const s = stx(q), a = seqActeurs(s), m = /juste sous « (.*?) »/.exec(b[0] || "");
        return D("sequence", { acteur: a[0], sys: a[1], ref: m ? [2, m[1]] : null, ask: m ? 3 : /premier/.test(b[0] || "") ? 1 : 4 }); },
      "Dans un diagramme de séquence, le temps s'écoule de haut en bas : remets les messages dans l'ordre de l'histoire."],
    ["le système est vu comme", null, "Dans le diagramme de séquence « système », on ne regarde pas à l'intérieur du système."],
    ["l'ordre chronologique se lit", null, "Les lignes de vie sont verticales."],
    ["do / émettre son", null, "« entry / » : en entrant dans l'état ; « do / » : pendant tout l'état ; « exit / » : en le quittant."]
  ];
})();
