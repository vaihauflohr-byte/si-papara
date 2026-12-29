/* =====================================================================
   SI Papara — les cours des trois champs de Seconde hors planeur (28 décembre 2026) : 2si-information, 2si-structures,
   2si-innovation. Un cours = un module de contenu/seconde-si-champs.js, avec le même identifiant. Même format que
   contenu/cours-2si.js ; les dessins sont ceux des questions (assets/dessins-2si.js). Après un changement : node outils/index-bac.js
   Fils rouges : la rivière qui prévient et le robot ; le pont en spaghettis et la tour en papier ; le planeur et son cahier des charges.
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const { fr, F } = SIP.COURS_OUTILS;
  const D2 = SIP.D2 || new Proxy({}, { get: () => () => "" });          // outils/index-bac.js ne lit que les titres : sans les dessins, le fichier se charge quand même
  const fig = (s) => `<figure class="des">${s}</figure>`;
  const C = {};

  // ==================================================================== 1. capteur, seuil, programme
  const figProg = D2.blocs([["toujours", "boucle", 0], ["si distance &lt; 20 alors", "si", 1], ["arrêter les moteurs", "act", 2], ["sinon", "si", 1], ["avancer", "act", 2]]);
  const figCompteur = D2.blocs([["définir compteur à 0", "var", 0], ["répéter 4 fois", "boucle", 0], ["modifier compteur de 3", "var", 1], ["montrer le nombre compteur", "act", 0]], { titre: "au démarrage" });
  const NIV = [30, 38, 51, 72, 84, 92, 96];
  const figCrue = D2.graphe({ P: NIV.map((v, i) => [6 + i, v]), xmin: 6, xmax: 12, ymin: 0, ymax: 100, xt: [6, 7, 8, 9, 10, 11, 12], yt: [0, 20, 40, 60, 80, 100], xl: "l'heure", yl: "le niveau de la rivière, en cm", seuil: 60, sl: "seuil : 60 cm", sd: 1, sbas: 1, fx: (v) => v + " h", vert: 1,
    alt: `Le niveau de la rivière, en centimètres, relevé à chaque heure : ${NIV.map((v, i) => `${6 + i} h, ${v}`).join(" ; ")}. Le seuil d'alerte est à 60 centimètres.` });
  const figET = D2.tableau(["la terre est sèche", "il fait nuit", "l'arrosage"], [["oui", "oui", "ouvert"], ["oui", "non", "fermé"], ["non", "oui", "fermé"], ["non", "non", "fermé"]], { ligne: 0 });

  C["2si-information"] = {
    titre: "Un capteur, un seuil, un programme", sous: "Comment une carte sait ce qui se passe autour d'elle, et comment elle décide. C'est tout le défi de la rivière qui prévient.",
    objectifs: ["Choisir le capteur qui donne la bonne information.", "Distinguer un signal tout ou rien et une mesure.", "Régler un seuil avec des mesures.", "Lire un programme en blocs : toujours, si, sinon, répéter, compteur."],
    ecrans: [
      { t: "Une rivière qui prévient", html: `${fig(D2.situation("riviere"))}<p>Quand il pleut dans la vallée, l'eau monte vite. Pour prévenir à temps, une carte doit <b>savoir</b> à quelle hauteur est l'eau, puis <b>décider</b> de sonner.</p>`,
        q: "Que manque-t-il à la carte pour savoir où est l'eau ?", r: `<p>Un <b>capteur</b>. Sans lui, la carte est aveugle. Ici, il faut un capteur de <b>niveau</b>.</p>` },
      { t: "À chaque besoin, son capteur", html: `${fig(D2.situation("nuit", { capteur: ["capteur", "de lumière"] }))}<p>Un capteur change quelque chose du monde réel (une lumière, une distance, une température) en un <b>signal</b> que la carte sait lire. Pour le choisir, une seule question : <b>de quelle information le programme a-t-il besoin ?</b></p>`,
        q: "Quel capteur pour arrêter un robot avant un mur ? Et pour arroser une plante quand la terre est sèche ?", r: `<p>Un capteur à <b>ultrasons</b>, qui mesure la distance. Puis un capteur d'<b>humidité</b>, planté dans la terre.</p>` },
      { t: "Oui ou non, ou bien un nombre", html: `${fig(D2.signaux({ a: "tout ou rien : un bouton", b: "une mesure : une température" }))}<p>Certains capteurs répondent par <b>oui ou non</b> : c'est un signal tout ou rien, 0 ou 1. D'autres donnent un <b>nombre</b> qui change peu à peu : c'est une mesure.</p>`,
        q: "Le capteur qui dit si le portail du lycée est fermé : A ou B ? Et celui qui donne la hauteur de l'eau ?", r: `<p>Le portail : <b>A</b>, fermé ou pas fermé. La hauteur de l'eau : <b>B</b>, elle peut valoir 30, 31, 32 cm…</p>` },
      { t: "Comment le robot voit : l'écho", html: `${fig(D2.sonar({ haut: "le son : 340 m en 1 s · aller-retour : 0,002 s", bas: "distance : 0,34 m" }))}${F(`distance = ${fr("340 × durée de l'aller-retour", "2")}`)}<p>Le capteur envoie un son très aigu et attend son écho. 340 × 0,002 = 0,68 m pour l'aller et le retour : le mur est à <b>0,34 m</b>.</p>`,
        q: "L'écho revient au bout de 0,004 s. À quelle distance est le mur ?", r: `<p>340 × 0,004 = 1,36 m, aller et retour. Le mur est à la moitié : <b>0,68 m</b>. Deux fois plus de temps, deux fois plus loin.</p>` },
      { t: "Le seuil : la limite qui déclenche", html: `${fig(D2.jauge(72, 60))}<p>Le programme compare la mesure à une valeur limite, le <b>seuil</b>. Ici : « si le niveau dépasse 60 cm, sonner l'alerte ». 72 cm, c'est plus que 60 : l'alerte sonne.</p>`,
        q: "Même seuil, mais le niveau est à 45 cm. Que fait la carte ?", r: `<p><b>Rien</b> : 45 cm est sous le seuil. Elle continue à surveiller.</p>` },
      { t: "Régler un seuil avec des mesures", html: `${fig(D2.regleSeuil([[150, "la nuit"], [800, "le jour"]], { seuil: 450 }))}<p>Une lampe doit s'allumer la nuit. On mesure d'abord : le capteur donne 150 la nuit, 800 le jour. Le bon seuil est <b>entre les deux</b>. Trop bas, la lampe ne s'allume jamais ; trop haut, elle reste allumée même le jour.</p>`,
        q: "Pour la rivière : tous les jours, le niveau va jusqu'à 45 cm ; elle déborde à 90 cm. Proposes-tu 40, 70 ou 95 cm ?", r: `<p><b>70 cm</b>. À 40 cm, l'alerte sonnerait tous les jours pour rien. À 95 cm, elle sonnerait après le débordement : trop tard.</p>` },
      { t: "Le programme : toujours, si, sinon", html: `${fig(figProg)}<p>La carte lit ses blocs de haut en bas. <b>toujours</b> : elle recommence sans arrêt. <b>si … alors … sinon</b> : elle teste, puis elle choisit.</p>`,
        q: "Le capteur mesure 12 cm. Que fait le robot ? Et à 50 cm ?", r: `<p>12 est plus petit que 20 : la condition est vraie, il <b>s'arrête</b>. 50 n'est pas plus petit que 20 : c'est le « sinon », il <b>avance</b>.</p>` },
      { t: "Répéter, compter", html: `${fig(figCompteur)}<p><b>répéter 4 fois</b> : la carte refait quatre fois ce qui est dans la boucle. Le <b>compteur</b> est une variable : une case où elle garde un nombre.</p>`,
        q: "Quel nombre s'affiche à la fin ?", r: `<p>Le compteur part de 0 et reçoit 4 fois 3 : 0 + 4 × 3 = <b>12</b>.</p>` },
      { t: "Deux conditions : ET, OU", html: `${fig(figET)}<p>L'arrosage s'ouvre si la terre est sèche <b>ET</b> s'il fait nuit : il faut les deux. Avec <b>OU</b>, une seule condition suffirait.</p>`,
        q: "Une alarme sonne si la porte OU la fenêtre est ouverte. La porte est fermée, la fenêtre est ouverte : sonne-t-elle ?", r: `<p><b>Oui</b> : avec OU, une seule condition vraie suffit.</p>` },
      { t: "Lire une courbe de mesures", html: `${fig(figCrue)}<p>La carte relève le niveau à chaque heure. Sur la courbe, l'alerte se déclenche au <b>premier point au-dessus du trait rouge</b>.</p>`,
        q: "À quelle heure l'alerte sonne-t-elle ? Combien de temps avant que l'eau atteigne 90 cm ?", r: `<p>À <b>9 h</b> : 72 cm, alors qu'à 8 h il n'y avait que 51 cm. Le niveau passe 90 cm vers 11 h : l'alerte laisse environ <b>deux heures</b> pour se mettre à l'abri.</p>` },
      { t: "Les pièges", html: `<ul><li>Choisir le capteur avant de savoir <b>quelle information</b> il faut.</li><li>Oublier de diviser par 2 avec les ultrasons : le son fait l'aller <b>et</b> le retour.</li><li>Régler un seuil au hasard : il se règle avec des <b>mesures</b>.</li><li>Mettre le test « au démarrage » : la carte ne regarderait qu'<b>une fois</b>. Sa place est dans « toujours ».</li><li>Confondre ET (les deux) et OU (au moins une).</li></ul>` },
    ],
  };

  // ==================================================================== 2. matériaux et structures
  const figMat = D2.tableau(["matériau", "1 cm³ pèse", "solidité", "va dans l'eau", "prix"], [["le balsa", "0,15 g", "petite", "non", "moyen"], ["le PLA", "1,24 g", "moyenne", "oui", "petit"], ["l'aluminium", "2,7 g", "grande", "oui", "grand"]], { gauche: 1, w: [1.35, 1, 1, 1.15, 0.8] });
  const figLatte = D2.graphe({ P: [0, 100, 200, 300, 400, 500].map((m) => [m, m * 0.02]), xmin: 0, xmax: 600, ymin: 0, ymax: 12, xt: [0, 100, 200, 300, 400, 500, 600], yt: [0, 2, 4, 6, 8, 10, 12], xl: "la charge, en g", yl: "de combien la latte plie, en mm", vert: 1,
    alt: "Un essai : on charge une latte et on mesure de combien elle plie. 100 grammes : 2 millimètres ; 200 : 4 ; 300 : 6 ; 400 : 8 ; 500 : 10. Les points sont alignés sur une droite qui part de zéro." });

  C["2si-structures"] = {
    titre: "Faire solide et léger", sous: "Une tour en papier, un pont en spaghettis : ce qui tient n'est pas ce qui est gros, c'est ce qui est bien pensé.",
    objectifs: ["Reconnaître une pièce tirée, poussée ou pliée.", "Utiliser les triangles et les bonnes formes pour faire raide.", "Calculer une masse avec la masse volumique.", "Choisir un matériau avec un tableau de critères."],
    ecrans: [
      { t: "Porter beaucoup, peser peu", html: `${fig(D2.pont(60, 1500))}<p>Un pont en spaghettis de 60 g qui porte 1 500 g : il porte bien plus que sa propre masse. Le secret n'est pas la quantité de matière, c'est l'endroit <b>où on la met</b>.</p>`,
        q: "Combien de fois sa propre masse ce pont porte-t-il ?", r: `<p>${fr("1 500", "60")} = <b>25 fois</b>. C'est ce nombre qui départage deux ponts.</p>` },
      { t: "Tirer, pousser, plier", html: `${fig(D2.effort3())}<p>Une pièce peut être chargée de trois façons. <b>Traction</b> : on tire dessus. <b>Compression</b> : on pousse dessus. <b>Flexion</b> : on appuie entre deux appuis.</p>`,
        q: "La chaîne d'une balançoire, quand tu es assis dessus ?", r: `<p>En <b>traction</b> : ton poids tire dessus. Une chaîne ou une corde ne sait d'ailleurs faire que cela.</p>` },
      { t: "Dans les objets de tous les jours", html: `${fig(D2.objet("etagere"))}<p>Les livres appuient au milieu, entre les deux supports : l'étagère <b>plie</b>. La flexion est ce qui déforme le plus une pièce : on cherche à l'éviter.</p>`,
        q: "Et les pieds d'une table chargée ?", r: `<p>En <b>compression</b> : la charge appuie dessus, dans leur longueur.</p>` },
      { t: "Le triangle ne se déforme pas", html: `${fig(D2.cadres())}<p>Quatre barres vissées forment un cadre qui se couche. Une <b>diagonale</b> le coupe en deux triangles : pour déformer un triangle, il faudrait changer la longueur d'une barre.</p>`,
        q: "Au dos d'une étagère en kit, il y a souvent une croix ou un panneau. À quoi sert-il ?", r: `<p>Il fait des <b>triangles</b> : sans lui, le meuble se coucherait sur le côté, comme le cadre A.</p>` },
      { t: "Des ponts tout en triangles", html: `${fig(D2.treillis())}<p>Un <b>treillis</b> est fait de barres qui ne dessinent que des triangles. Chaque barre est seulement tirée ou poussée, presque jamais pliée.</p>`,
        q: "Où as-tu déjà vu des treillis ?", r: `<p>Les grues, les pylônes électriques, les charpentes de toit, les ponts métalliques.</p>` },
      { t: "À plat ou sur la tranche", html: `${fig(D2.regle())}<p>Même règle, même charge. Sur la tranche, elle est <b>haute</b> dans le sens où l'on appuie : elle plie beaucoup moins.</p>`,
        q: "Comment sont posées les poutres qui portent un toit ou un plancher ?", r: `<p><b>Sur la tranche</b> : plus hautes que larges, pour plier le moins possible.</p>` },
      { t: "Le tube : raide et léger", html: `${fig(D2.sections())}<p>Avec la même quantité de matière, le tube est plus <b>raide</b> : sa matière est loin du centre, là où elle résiste le mieux quand la pièce plie.</p>`,
        q: "Pour la tour en papier, vaut-il mieux plier la feuille en bande ou la rouler en tube ?", r: `<p>La <b>rouler en tube</b> : c'est la même feuille, mais elle est bien plus raide.</p>` },
      { t: "Haute et fine : elle flambe", html: `${fig(D2.flambe())}<p>Une colonne haute et fine ne s'écrase pas : elle se plie d'un coup sur le côté. On dit qu'elle <b>flambe</b>.</p>`,
        q: "Que changer pour que la colonne A tienne ?", r: `<p>La faire plus <b>large</b>, plus <b>courte</b>, ou la tenir par le milieu avec une autre pièce.</p>` },
      { t: "La masse volumique", html: `${fig(D2.cubes(["balsa", "PLA", "alu", "acier"]))}${F("masse = volume × masse volumique &nbsp;&nbsp;·&nbsp;&nbsp; g, cm³, g par cm³")}<p>La masse volumique est la masse de 1 cm³ de matière. Une pièce de 20 cm³ en aluminium : 20 × 2,7 = <b>54 g</b>.</p>`,
        q: "La même pièce de 20 cm³, en PLA ?", r: `<p>20 × 1,24 = <b>24,8 g</b> : plus de deux fois plus légère.</p>` },
      { t: "Choisir un matériau", html: `${fig(figMat)}<p>On ne cherche pas « le meilleur » matériau : on prend celui qui tient <b>toutes les exigences</b> du cahier des charges.</p>`,
        q: "Une pièce qui va dans l'eau, la moins chère possible : laquelle ?", r: `<p>Le balsa ne va pas dans l'eau. Entre le PLA et l'aluminium, le moins cher est le <b>PLA</b>.</p>` },
      { t: "Essayer, tracer, prévoir", html: `${fig(figLatte)}<p>On charge une latte, petit à petit, et on mesure de combien elle plie. Les points sont alignés : cette droite est un <b>modèle</b>, qui permet de prévoir.</p>`,
        q: "De combien la latte plie-t-elle à 300 g ? Et à 600 g, sans faire l'essai ?", r: `<p>À 300 g : <b>6 mm</b>. À 600 g, le double : <b>12 mm</b>. On le vérifie ensuite par une mesure.</p>` },
      { t: "Les pièges", html: `<ul><li>Croire que « plus gros » veut dire « plus solide » : c'est la <b>forme</b> qui compte.</li><li>Laisser un cadre sans diagonale : il se couche.</li><li>Poser une latte à plat : elle plie. Sur la tranche, elle tient.</li><li>Comparer deux ponts par leur charge seule : on divise par leur <b>masse</b>.</li><li>Oublier que deux pièces de même taille n'ont pas la même masse : tout dépend de la matière.</li></ul>` },
    ],
  };

  // ==================================================================== 3. créativité et innovation
  const CYCLE = ["matières premières", "fabrication", "transport", "utilisation", "fin de vie"];
  const figCDC = D2.tableau(["ce qu'on exige", "on le vérifie avec", "le niveau à tenir"], [["la masse", "une balance", "30 g au maximum"], ["l'envergure", "une règle", "210 mm au maximum"], ["la distance de vol", "un mètre ruban", "5 m au moins"]], { gauche: 1, w: [1.1, 1, 1.15] });
  const figRobot = D2.tableau(["ce qu'on exige", "le niveau à tenir", "ce qu'on a mesuré"], [["la masse", "1 kg au maximum", "0,9 kg"], ["la largeur", "20 cm au maximum", "22 cm"], ["la longueur", "20 cm au maximum", "20 cm"]], { gauche: 1, w: [1, 1.2, 1.2], ligne: 1 });
  const figNotes = D2.tableau(["", "légèreté", "solidité", "prix", "total"], [["solution A", "4 sur 5", "2 sur 5", "5 sur 5", "11"], ["solution B", "3 sur 5", "5 sur 5", "4 sur 5", "12"], ["solution C", "5 sur 5", "1 sur 5", "3 sur 5", "9"]], { gauche: 1, w: [1.2, 1, 1, 1, 0.8], ligne: 1 });

  C["2si-innovation"] = {
    titre: "Du besoin à l'objet", sous: "Un bon objet répond à un besoin. Avant de dessiner, on se demande pour qui, pour quoi faire, et à quelles conditions.",
    objectifs: ["Distinguer besoin, fonction, solution et exigence.", "Dire si un changement est une amélioration ou une rupture.", "Suivre un produit sur tout son cycle de vie.", "Chercher des idées, en choisir une, la présenter."],
    ecrans: [
      { t: "On part du besoin, pas de l'objet", html: `${fig(D2.etapes([["le besoin", "aller au lycée", "sans polluer"], ["la fonction", "transporter", "une personne"], ["la solution", "une trottinette", "électrique"]], { h: 58 }))}<p>Le <b>besoin</b> : ce que veut la personne. La <b>fonction</b> : ce que l'objet doit faire. La <b>solution</b> : l'objet choisi. Pour un même besoin, il y a toujours plusieurs solutions.</p>`,
        q: "Trouve deux autres solutions pour ce besoin.", r: `<p>Un vélo, la marche, le bus, une voiture partagée à plusieurs… C'est pour cela qu'on ne commence jamais par dessiner l'objet.</p>` },
      { t: "Une exigence se mesure", html: `${fig(figCDC)}<p>Une <b>exigence</b> dit ce que l'objet doit faire, avec un <b>nombre</b> : on peut alors la vérifier par une mesure. La liste des exigences s'appelle le <b>cahier des charges</b>.</p>`,
        q: "« Le planeur doit être léger. » Que manque-t-il pour en faire une exigence ?", r: `<p>Un <b>nombre</b> : « le planeur pèse 30 g au maximum ». Sans nombre, chacun a son avis.</p>` },
      { t: "Conforme, ou pas", html: `${fig(figRobot)}<p>Un produit est <b>conforme</b> seulement si <b>toutes</b> les exigences sont tenues. « Au maximum » accepte la valeur exacte : 20 cm pour 20 cm, c'est bon.</p>`,
        q: "Ce robot est-il conforme ?", r: `<p><b>Non</b>. La masse et la longueur sont bonnes, mais il mesure 22 cm de large pour 20 cm au maximum.</p>` },
      { t: "Améliorer, ou tout changer", html: `${fig(D2.avantApres("velo", { mot: "amélioration" }))}${fig(D2.avantApres("lumiere", { mot: "rupture" }))}<p><b>Améliorer</b> : le même produit, un peu meilleur. <b>Rompre</b> : répondre au besoin d'une façon toute nouvelle, qui finit par remplacer l'ancienne.</p>`,
        q: "Passer de la lettre par la poste au courriel : amélioration ou rupture ?", r: `<p>Une <b>rupture</b> : le besoin est le même (envoyer un message), mais on ne s'y prend plus du tout pareil.</p>` },
      { t: "Découverte, invention, innovation", html: `${fig(D2.etapes([["la découverte", "on trouve ce qui", "existait déjà"], ["l'invention", "on crée un objet", "nouveau"], ["l'innovation", "l'invention sert", "à beaucoup de gens"]], { h: 58 }))}<p>On <b>découvre</b> ce qui existait déjà. On <b>invente</b> un objet nouveau. L'invention devient une <b>innovation</b> quand elle sert à beaucoup de gens.</p>`,
        q: "L'électricité, l'ampoule, l'éclairage dans toutes les maisons : lequel est quoi ?", r: `<p>L'électricité : une <b>découverte</b>. L'ampoule : une <b>invention</b>. Les maisons éclairées : une <b>innovation</b>.</p>` },
      { t: "Le cycle de vie d'un produit", html: `${fig(D2.rond(CYCLE, { centre: "le cycle de vie" }))}<p>Un produit pèse sur l'environnement à <b>chaque</b> étape : quand on extrait ses matières, quand on le fabrique, quand on le transporte, quand on s'en sert, quand on le jette.</p>`,
        q: "Pour ton planeur imprimé, à quelles étapes peux-tu agir le plus facilement ?", r: `<p>À la <b>fabrication</b> : n'imprimer que des pièces vérifiées au simulateur, pour ne pas gâcher de fil. Et en <b>fin de vie</b> : garder ou réparer, plutôt que jeter.</p>` },
      { t: "Chercher des idées à plusieurs", html: `${fig(D2.idees(["une aile plus longue", "un nez plus lourd", "une aile en V", "un planeur plus léger", "une queue plus grande", "une aile en flèche"], { titre: "Comment voler plus loin ?" }))}<p>Pendant un <b>remue-méninges</b>, on cherche le plus d'idées possible, sans les juger. Une idée bizarre en fait souvent naître une bonne.</p>`,
        q: "Quand trie-t-on les idées ?", r: `<p><b>Après</b>, et avec des critères : jamais pendant qu'on cherche.</p>` },
      { t: "Choisir avec des critères", html: `${fig(figNotes)}<p>L'équipe note chaque solution sur chaque critère, puis additionne. Le choix se <b>justifie</b> : ce n'est plus « j'aime » ou « je n'aime pas ».</p>`,
        q: "Pourquoi la solution C, la plus légère, n'est-elle pas gardée ?", r: `<p>Elle est très légère, mais trop peu <b>solide</b> : son total est le plus petit. Un seul critère ne suffit pas.</p>` },
      { t: "Maquette, prototype, produit", html: `${fig(D2.stades())}<p>La <b>maquette</b> montre la forme. Le <b>prototype</b> fonctionne : on le teste, on le corrige. Le <b>produit</b> est la version finale.</p>`,
        q: "Ton premier planeur imprimé pique du nez. Est-ce un échec ?", r: `<p><b>Non</b> : c'est un prototype, il est fait pour cela. Tu mesures, tu changes une seule chose, tu relances.</p>` },
      { t: "Combien ça coûte", html: `${fig(D2.bobine(2500, 25, { q: "matière : 62,5 F" }))}${F("coût = prix du kilo × masse en kg")}<p>25 g = 0,025 kg. 2 500 × 0,025 = <b>62,5 F</b> de fil pour cette pièce.</p>`,
        q: "Et pour un planeur complet de 30 g ?", r: `<p>30 g = 0,030 kg ; 2 500 × 0,030 = <b>75 F</b>. Le coût fait partie du cahier des charges, comme la masse.</p>` },
      { t: "Montrer son idée", html: `${fig(D2.outils(["carte", "croquis", "schema", "graphique"], { noms: 1 }))}<p>À chaque but son outil. La <b>carte mentale</b> range les idées. Le <b>croquis</b> montre la forme. Le <b>schéma</b> montre comment les pièces sont reliées, avec des symboles. Le <b>graphique</b> montre les mesures.</p>`,
        q: "Que choisis-tu pour montrer que ta version 2 vole plus loin que la version 1 ?", r: `<p>Un <b>graphique</b>, ou un tableau de mesures : des nombres, pas des adjectifs.</p>` },
      { t: "Présenter en une minute", html: `${fig(D2.etapes([["le besoin"], ["ma solution"], ["mes essais"], ["ma conclusion"]], { titre: "Présenter son projet en une minute" }))}<p>Quatre temps : le <b>besoin</b>, <b>ma solution</b>, <b>mes essais</b> avec des nombres, puis <b>ma conclusion</b> : les exigences sont-elles tenues, et que ferais-je mieux ?</p>`,
        q: "Par quoi commences-tu ?", r: `<p>Par le <b>besoin</b> : à quoi sert l'objet, et pour qui. Celui qui écoute comprend alors tout le reste.</p>` },
      { t: "Les pièges", html: `<ul><li>Commencer par l'objet au lieu du <b>besoin</b>.</li><li>Écrire une exigence sans <b>nombre</b> : on ne peut pas la vérifier.</li><li>Dire « conforme » alors qu'une exigence n'est pas tenue.</li><li>Juger les idées pendant le remue-méninges.</li><li>Présenter avec des adjectifs (« il vole super bien ») au lieu de <b>mesures</b>.</li></ul>` },
    ],
  };

  SIP.COURS_2SI = Object.assign(SIP.COURS_2SI || {}, C);
})(window.SIP);
