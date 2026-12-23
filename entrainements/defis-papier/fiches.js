/* =====================================================================
   SI Papara — Seconde : trois défis sans ordinateur, et le mémo du professeur (22 décembre 2026)
   Champ du programme : matériaux et structures (l'énergie et l'information ont leurs défis sur écran, 2si-defis.html).
   Mêmes quatre temps et même barème que les défis sur écran : comprendre 6, cahier des charges 8, démarche 2, raconter 4.
   Une fiche = deux pages A4 (recto verso). DP.fiches.tour.pages() → ["<section class=fp>…", "…"]
   Les seuils viennent d'un calcul (voir LISEZMOI.md) : les refaire si on change une limite de matière.
   ===================================================================== */
window.DP = window.DP || {};
(function (DP) {
"use strict";
const d = (nom, cls) => `<div class="dp-d${cls ? " " + cls : ""}">${DP.dessins[nom]()}</div>`;
const bl = (mm) => `<i class="bl" style="width:${mm}mm"></i>`, fil = `<i class="bl f"></i>`, lig = `<i class="bl l"></i>`;   // à compléter : un blanc, jusqu'au bout de la ligne, une ligne entière
const fx = (n, k) => `<span class="fx"><span>${n}</span><span>${k}</span></span>`;   // une fraction, le trait en entier
// typographie : espaces insécables devant : ; ? ! » et entre un nombre et son unité (le texte seulement, pas les balises)
const typo = (h) => h.replace(/>([^<]+)</g, (_, t) => ">" + t.replace(/ ([:;?!»])/g, "\u00a0$1").replace(/« /g, "«\u00a0").replace(/(\d) (cm²|cm|mm|m|s|g|kg|L|cL|min|h|N|points?|feuilles|spaghettis|brins)(?![\wéè])/g, "$1\u00a0$2") + "<");

const tete = (f) => `<header class="fp-t"><img src="${DP.racine || "../"}assets/logo-papara.svg" alt="Lycée Tuianu Le Gayic, Papara"><div class="fp-ti"><small>Seconde SI · défi sans ordinateur</small><b>${f.titre}</b></div><div class="fp-n"><span>Prénoms</span><i></i><span>Date</span><i></i></div></header>`;
const titre = (n, t, p, x) => `<h2><b>${n}</b>${t}${x ? `<em>${x}</em>` : ""}${p ? `<span>${p} points</span>` : ""}</h2>`;
const mission = (f) => titre(1, "La mission") + `<div class="fp-mis">${d(f.id + "-mission")}<div><p>${f.mission}</p><p class="fp-cl"><b>Le cahier des charges.</b> Deux points par exigence tenue.</p><ol class="fp-cdc">${f.exigences.map(([t, x]) => `<li><b>${t}</b> ${x}</li>`).join("")}</ol></div></div>
  <div class="fp-mat"><p><b>Matériel.</b> ${f.materiel}</p><p class="fp-as">${f.astuce}</p></div>`;
const aides = (L) => `<div class="fp-aides">${L.map(([n, t]) => `<figure>${d(n)}<figcaption>${t}</figcaption></figure>`).join("")}</div>`;
const carnet = (cols, larg) => `<table class="fp-tab carnet"><colgroup>${larg.map((w) => `<col style="width:${w}mm">`).join("")}</colgroup><thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${[1, 2, 3].map((i) => `<tr><th>${i}</th>${i === 1 ? `<td class="pre">premier essai</td>` : "<td></td>"}${"<td></td>".repeat(cols.length - 2)}</tr>`).join("")}</tbody></table>`;
const raconter = (L) => titre(4, "Raconter", 4, "quatre phrases avec vos chiffres, puis une minute devant la classe") + `<ol class="fp-phr">${L.map((x) => `<li>${x}</li>`).join("")}</ol>`;
const note = `<table class="fp-note"><tr><th>Professeur</th><td>Comprendre<b>/ 6</b></td><td>Cahier des charges<b>/ 8</b></td><td>Démarche<b>/ 2</b></td><td>Raconter<b>/ 4</b></td><td class="n">Note<b>/ 20</b></td></tr></table>`;
const page = (h, k) => typo(`<section class="fp" data-p="${k}">${h}</section>`);
const recto = (f) => page(tete(f) + mission(f) + titre(2, "Comprendre", 6) + f.comprendre(), f.id + "-1");
const verso = (f) => page(`<p class="fp-v"><b>${f.titre}</b><span>Prénoms ${bl(62)}</span></p>` + titre(3, "Concevoir", 10, "quatre coups de main pour commencer") + aides(f.aides) +
  `<div class="fp-con"><div class="fp-idee"><p><b>Notre idée</b>, dessinée avec ses mesures</p></div>${d(f.id + "-essai")}</div><div class="fp-ess">${f.essai}</div>` + carnet(f.carnet[0], f.carnet[1]) + `<p class="fp-perf">${f.perf}</p>` + raconter(f.raconter) + note, f.id + "-2");
const UNE = "<b>Trois essais.</b> Entre deux essais, changez <b>une seule chose</b>. Sinon, vous ne saurez pas ce qui a marché.";

const F = (DP.fiches = {
  tour: {
    id: "tour", titre: "La tour anticyclone", sujet: "Un mât d'un mètre, en papier, qui reste debout dans le vent.", outils: "Papier, adhésif, ventilateur", pdf: "defi-1-tour-de-papier.pdf",
    mission: "Un cyclone a couché l'antenne radio de l'île. Il faut un mât de secours. <b>Vous le construisez en papier.</b>",
    exigences: [["Hauteur.", "1 m ou plus, du sol au sommet."], ["Charge.", "L'antenne pèse 100 g : elle tient 30 s tout en haut."], ["Vent.", "Debout 10 s devant le ventilateur, à 2 m, petite vitesse."], ["Matière.", "8 feuilles et 1,50 m d'adhésif au plus. La tour est posée, pas collée au sol."]],
    materiel: "Feuilles A4, 6 feuilles de brouillon, adhésif, ciseaux, règle, crayon, une pile de grands cahiers identiques.",
    astuce: "<b>L'antenne, sans balance :</b> une feuille A4 pèse 5 g. Pliez-en 20 ensemble, vous avez 100 g.",
    comprendre: () => `<h3>Avec la même feuille, quelle forme porte le plus ?</h3>
      <p>Faites chaque forme avec une feuille de brouillon. Pariez d'abord. Puis posez les cahiers un par un, bien au milieu, jusqu'à ce que la forme s'écrase. Recommencez avec une autre feuille.</p>${d("tour-formes", "large")}
      <table class="fp-tab"><colgroup><col style="width:23mm"><col style="width:33mm"><col style="width:23mm"><col style="width:23mm"><col style="width:23mm"><col></colgroup><thead><tr><th></th><th>Notre pari<small>1re, 2e ou 3e ?</small></th><th>Essai 1<small>cahiers portés</small></th><th>Essai 2<small>cahiers portés</small></th><th>Moyenne</th><th>Où s'écrase-t-elle d'abord ?</th></tr></thead><tbody>${["Triangle", "Carré", "Tube"].map((x) => `<tr><th>${x}</th>${"<td></td>".repeat(5)}</tr>`).join("")}</tbody></table>
      <p class="fp-c">La forme la plus solide est ${bl(30)}. Elle porte ${bl(14)} fois plus de cahiers que la moins solide.</p>
      <div class="fp-deux">${d("tour-penche")}<div><h3>Quelle tour tombe ?</h3><p>Le vent penche les deux tours de la même façon. Un fil à plomb part du milieu de chacune. <b>Entourez celle qui tombe</b>, puis complétez.</p><p class="fp-c">Une tour tombe quand le fil à plomb sort de ${bl(52)}.</p></div></div>`,
    aides: [["tour-rouler", "Roulez serré autour d'un crayon : le tube s'écrase moins."], ["tour-emboiter", "Emboîtez les tubes sur 3 cm."], ["tour-base", "Écartez les pieds : la base devient large."], ["tour-barre", "Une barre penchée empêche le mât de se coucher."]],
    essai: `<p>${UNE} Mesurez la hauteur, posez l'antenne, comptez 30 s. Ensuite seulement, allumez le ventilateur.</p>`,
    carnet: [["Essai", "Ce que nous avons changé", "Hauteur<small>cm</small>", "Feuilles", "100 g<small>30 s ?</small>", "Vent<small>10 s ?</small>", "Ce qui a lâché"], [12, 54, 19, 17, 17, 17, 50]],
    perf: `<b>Notre meilleure tour :</b> ${fx("hauteur (cm)", "nombre de feuilles")} = ${fx(bl(16), bl(16))} = ${bl(16)} cm par feuille. Le plus grand gagne.`,
    raconter: [`Notre tour mesure ${bl(18)} cm. Elle est faite de ${bl(14)} feuilles.`, `Nous avons choisi ${fil} parce que, dans l'expérience, ${lig}`, `À l'essai ${bl(9)} , ${fil} a lâché. Nous avons changé ${fil} <s></s> Résultat : la tour ${fil}`, `On retrouve la même forme dans ${fil} parce que ${lig}`]
  },
  pont: {
    id: "pont", titre: "La passerelle de la vallée", sujet: "Un pont en spaghettis qui franchit 30 cm et porte 500 g.", outils: "Spaghettis, adhésif, balance", pdf: "defi-2-pont-en-spaghettis.pdf",
    mission: "La rivière en crue a emporté la passerelle. <b>Vous en construisez une nouvelle avec des spaghettis.</b>",
    exigences: [["Longueur.", "Franchir 30 cm entre deux tables. Le pont est posé, pas collé."], ["Charge.", "Porter 500 g au milieu pendant 10 s."], ["Ne pas plier.", "Sous cette charge, le milieu descend de 2 cm au plus."], ["Matière.", "30 spaghettis et 2 m d'adhésif au plus."]],
    materiel: "Spaghettis, adhésif, ciseaux, règle, gomme, ficelle, une balance de cuisine, une bouteille de 1,5 L, un carton.",
    astuce: "<b>Attention aux yeux :</b> un spaghetti qui casse envoie des morceaux. Gardez le visage loin.",
    comprendre: () => `<h3>Court ou long : lequel plie le premier ?</h3>
      <p>Posez un spaghetti debout sur la balance. Appuyez doucement dessus avec la gomme. Lisez la masse au moment où il plie. Trois essais pour chaque longueur.</p>${d("pont-balance", "large")}
      <table class="fp-tab"><colgroup><col style="width:36mm"><col><col><col><col></colgroup><thead><tr><th>Longueur</th><th>Essai 1<small>g</small></th><th>Essai 2<small>g</small></th><th>Essai 3<small>g</small></th><th>Moyenne<small>g</small></th></tr></thead><tbody>${["24 cm", "12 cm", "6 cm"].map((x) => `<tr><th>${x}</th>${"<td></td>".repeat(4)}</tr>`).join("")}</tbody></table>
      <p class="fp-c">Quand on coupe la longueur en deux, la masse portée est multipliée par ${bl(14)} environ. Dans un pont, une barre que la charge écrase doit donc être ${bl(28)}.</p>
      <div class="fp-deux">${d("pont-formes")}<div><h3>Carré ou triangle ?</h3><p>Fabriquez-les avec des bouts de spaghetti de 8 cm et de l'adhésif. Poussez, puis dessinez.</p><p class="fp-c">Celui qui garde sa forme est le ${bl(26)}.</p><p>Sur le dessin du carré, <b>ajoutez la barre</b> qui l'empêche de se déformer.</p></div></div>`,
    aides: [["pont-faisceau", "Attachez trois brins ensemble : ils plient bien moins qu'un seul."], ["pont-raccord", "Trop court ? Croisez les bouts sur 5 cm."], ["pont-triangles", "Faites des triangles, avec des barres courtes."], ["pont-cotes", "Montez deux côtés à plat, puis reliez-les."]],
    essai: `<p>${UNE} Une règle posée d'une table à l'autre montre le niveau de départ : mesurez de combien le milieu passe dessous. À la toute fin, ajoutez de l'eau jusqu'à la rupture : c'est votre record.</p>`,
    carnet: [["Essai", "Ce que nous avons changé", "Spaghettis", "Masse portée<small>g</small>", "Descente<small>cm</small>", "10 s ?", "Ce qui a cassé"], [12, 49, 21, 26, 20, 13, 45]],
    perf: `<b>Notre meilleur pont :</b> ${fx("masse portée (g)", "masse du pont (g)")} = ${fx(bl(14), bl(14))} = ${bl(14)} fois sa masse. Un spaghetti : 1 g environ.`,
    raconter: [`Notre pont pèse ${bl(16)} g et porte ${bl(18)} g : ${bl(14)} fois sa masse.`, `Nos barres sont ${fil} parce que, dans l'expérience, ${lig}`, `À l'essai ${bl(9)} , ${fil} a cassé. Nous avons changé ${fil} <s></s> Résultat : le pont ${fil}`, `On voit des triangles dans ${fil} parce que ${lig}`]
  },
  colis: {
    id: "colis", titre: "Le colis du ciel", sujet: "Un colis qui descend lentement et tombe dans le cercle.", outils: "Papier, fil, chronomètre", pdf: "defi-3-chute-lente.pdf",
    mission: "Un avion largue des médicaments sur un atoll sans piste. <b>Vous inventez ce qui freine la chute du colis.</b>",
    exigences: [["Durée.", "2 m en 1,5 s ou plus (moyenne de 5 lâchers)."], ["Cible.", "Dans le cercle de 50 cm, au moins 3 fois sur 5."], ["Régularité.", "Moins de 0,5 s d'écart entre ces 5 lâchers."], ["Matière.", "2 feuilles, 2 m de fil et 50 cm d'adhésif au plus."]],
    materiel: "Feuilles A4, fil à coudre, adhésif, ciseaux, règle, un chronomètre, une marque à 2 m sur le mur, un cercle au sol.",
    astuce: "<b>Le colis, sans balance :</b> une feuille A4 pliée en petit paquet. Elle pèse 5 g.",
    comprendre: () => `<h3>Qu'est-ce qui freine une feuille qui tombe ?</h3>
      <div class="fp-chute">${d("colis-lacher")}<div><p>Prenez trois feuilles identiques, donc de même masse. Lâchez-les de 2 m, bras levé, sans les pousser. Chronométrez trois chutes pour chacune.</p>${d("colis-feuilles")}</div></div>
      <table class="fp-tab"><colgroup><col style="width:34mm"><col style="width:34mm"><col><col><col><col></colgroup><thead><tr><th></th><th>Surface</th><th>Chute 1<small>s</small></th><th>Chute 2<small>s</small></th><th>Chute 3<small>s</small></th><th>Moyenne<small>s</small></th></tr></thead><tbody>${[["À plat", "624 cm²"], ["Pliée en deux", "312 cm²"], ["En boule", "environ 40 cm²"]].map(([x, y]) => `<tr><th>${x}</th><td class="pre">${y}</td>${"<td></td>".repeat(4)}</tr>`).join("")}</tbody></table>
      <div class="fp-deux g">${d("colis-graphe")}<div><h3>Tracer, puis conclure</h3><p><b>Placez vos trois points</b> sur le graphe, avec la durée moyenne.</p><p class="fp-c">À plat, la feuille met ${bl(14)} fois plus de temps qu'en boule. Sa masse n'a pas changé. Ce qui la freine, c'est ${bl(60)}.</p></div></div>`,
    aides: [["colis-parachute", "Parachute : quatre fils égaux, et un trou pour ne pas balancer."], ["colis-patron", "Hélicoptère : découpez une bande, pliez la queue en trois."], ["colis-helico", "Une pale de chaque côté : il tourne et balaie une grande surface."], ["colis-cone", "Cône : il tombe droit, mais plus vite."]],
    essai: `<p>${UNE} Lâchez sans lancer, les pieds au sol, cinq fois à chaque essai. Personne n'arrête un chronomètre pile au bon moment : la moyenne de cinq mesures est plus sûre qu'une seule.</p>`,
    carnet: [["Essai", "Ce que nous avons changé", "Durée des cinq lâchers<small>s</small>", "Moyenne<small>s</small>", "Écart<small>plus long − plus court, en s</small>", "Dans le cercle<small>sur 5</small>"], [12, 51, 52, 21, 27, 23]],
    perf: `<b>Notre meilleur colis :</b> vitesse moyenne = ${fx("distance (m)", "durée (s)")} = ${fx("2", bl(16))} = ${bl(16)} m/s. La plus petite gagne.`,
    raconter: [`Notre colis descend 2 m en ${bl(16)} s : sa vitesse moyenne est de ${bl(16)} m/s.`, `Nous avons choisi ${fil} parce que, dans l'expérience, ${lig}`, `À l'essai ${bl(9)} , le problème était ${fil} Nous avons changé ${fil} <s></s> Résultat : le colis ${fil}`, `On retrouve la même idée dans ${fil} parce que ${lig}`]
  }
});
Object.values(F).forEach((f) => { f.pages = () => [recto(f), verso(f)]; });

/* ---------- le mémo du professeur : une page ---------- */
const M = [
  ["À préparer, par équipe de deux", "12 feuilles neuves, 6 de brouillon, un rouleau d'adhésif, une douzaine de grands cahiers identiques, ou des livres.<br><b>Pour tous :</b> un ventilateur, un repère au sol à 2 m.", "40 spaghettis (un paquet de 500 g en contient environ 500), un rouleau d'adhésif, de la ficelle.<br><b>Pour tous :</b> une ou deux balances au gramme, une bouteille de 1,5 L marquée tous les 10 cL, un carton.", "8 feuilles, du fil à coudre, un rouleau d'adhésif, un téléphone pour le chronomètre.<br><b>Pour tous :</b> une marque à 2 m sur le mur, des cercles de 50 cm au sol, à la craie ou en ficelle."],
  ["Réponses, partie 2", "Le tube, 3 à 4 fois plus : tout le papier porte. Les faces plates du triangle et du carré se gondolent, puis les plis cèdent.<br>La tour A tombe. Le fil sort de <b>sa base</b>.", "Environ <b>4</b> fois plus quand la longueur est coupée en deux. La barre doit être <b>courte</b>.<br>Le <b>triangle</b> garde sa forme. La barre à ajouter est une diagonale.", "À plat, environ <b>3</b> fois plus de temps qu'en boule.<br>Ce qui freine : <b>l'air sous la feuille</b>, donc la surface."],
  ["Ordres de grandeur", "Un pied large de 25 cm résiste à un petit ventilateur. Quatre tubes emboîtés font 1,10 m.", "24 cm : 30 à 40 g. 12 cm : 120 à 160 g. 6 cm : 490 à 640 g.<br>Un pont de 30 spaghettis pèse environ 28 g.", "À plat 2 s, pliée 1,5 s, en boule 0,7 s.<br>Parachute d'une feuille : 1,4 s. De deux feuilles : 1,6 s."],
  ["Là où ça coince", "Tubes trop gros et mous : rouler plus serré. Tour qui bascule : écarter les pieds.", "Barres du dessus trop longues : 10 à 12 cm suffisent. Nœuds qui glissent : un tour d'adhésif de plus.", "Parachute qui balance : agrandir un peu le trou. Trop rapide : plus de surface, ou des pales plus longues."],
  ["À faire noter à la fin", "La forme compte autant que la matière. Une tour tient tant que son centre de gravité reste au-dessus de sa base.", "Une barre courte plie moins qu'une longue. Un triangle ne se déforme pas.", "L'air freine ce qui tombe. Grande surface et petite masse : chute lente."]
];
DP.memo = () => page(`<header class="fp-t"><img src="${DP.racine || "../"}assets/logo-papara.svg" alt="Lycée Tuianu Le Gayic, Papara"><div class="fp-ti"><small>Seconde SI · trois défis sans ordinateur</small><b>Mémo du professeur</b></div></header>
  <p class="fp-in">Une séance de 1 h 30 par défi, à deux. La fiche se suit sans toi : tu peux rester avec les élèves qui sont sur les ordinateurs. Compte 25 min pour « Comprendre », 45 min pour « Concevoir », 15 min pour « Raconter ». Si la classe a besoin de plus de temps, coupe après « Comprendre ».</p>
  <table class="fp-memo"><colgroup><col style="width:27mm"><col><col><col></colgroup><thead><tr><th></th>${Object.values(F).map((f) => `<th>${f.titre}</th>`).join("")}</tr></thead><tbody>${M.map((l) => `<tr><th>${l[0]}</th>${l.slice(1).map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>
  <div class="fp-mb"><div><h3>Noter sur 20</h3><p><b>Comprendre, 6.</b> Mesures 3, conclusions 3.<br><b>Cahier des charges, 8.</b> Deux points par exigence, vérifiée devant toi sur le meilleur essai.<br><b>Démarche, 2.</b> Trois essais notés : 1. Un essai où une seule chose a changé : 1.<br><b>Raconter, 4.</b> Un point par phrase juste, avec ses chiffres.</p></div>
  <div><h3>Ou trois notes, par compétence</h3><p><b>Projet et créativité :</b> cahier des charges, sur 8.<br><b>Démarche scientifique :</b> comprendre et démarche, sur 8.<br><b>Présenter et argumenter :</b> raconter, sur 4.</p><p>C'est le même barème que les défis sur écran. Avec la pirogue solaire (énergie) et la rivière (information), les trois champs du programme sont couverts : ici, matériaux et structures.</p></div></div>
  <p class="fp-av"><b>À savoir.</b> Ces valeurs viennent de calculs et d'expériences publiées, pas d'essais faits dans ta salle. Fais chaque expérience une fois avant la séance. Si une exigence est trop dure ou trop facile avec ton matériel, annonce un autre nombre à la classe.</p>`, "memo");
})(window.DP);
