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
})();
