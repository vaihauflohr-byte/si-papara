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
})();
