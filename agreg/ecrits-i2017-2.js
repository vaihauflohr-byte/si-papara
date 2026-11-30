/* Écrits de l'agrégation : fiche question par question du sujet interne 2017, épreuve 2 (étude d'un système, option
   ingénierie électrique) : le Smart Building Kergrid (architecture SysML, stratégies de gestion de l'énergie,
   production photovoltaïque, modèle de la cellule, réseau IP, Modbus et machine d'état).
   Énoncés résumés (le sujet officiel s'ouvre par son lien), copie modèle rédigée pour l'entraînement, « ce que le jury
   a écrit » d'après les éléments de correction et les commentaires du rapport du jury 2017 (option ingénierie
   électrique).
   Écarts signalés dans les réponses : Q20 (le corrigé fait baisser I0 avec la température ; il augmente), Q29 (100 µs au
   corrigé pour 10 ko à 100 Mbit/s, au moins 0,8 ms en réalité).
   w : poids de la question ; pct : poids estimé des parties ; nt : notion liée. */
(window.ECRITS_FICHES = window.ECRITS_FICHES || {})['i2017-2'] = {
  titre: 'Le Smart Building KERGRID',
  rapport: 'https://media.devenirenseignant.gouv.fr/file/int/07/5/rj_2017-agregation-int-sii-ie2_811075.pdf',
  general: [
    'Le jury attend des réponses synthétiques, sans paraphrase, appuyées au besoin sur des tableaux ou des graphiques : comparer, plutôt que recopier les données techniques.',
    'Rigueur : unités, homogénéité des relations, ordres de grandeur, analyse dimensionnelle pour contrôler les formules ; syntaxe et orthographe soignées, textes cohérents et structurés.',
    'Diagramme de blocs bien exploité ; partie photovoltaïque peu abordée, paramètres électriques des modules et des onduleurs souvent ignorés ; modèle de la cellule : premières questions bien traitées, interprétation (température, résistance série) difficile ; gestion de l’énergie mal traitée, réponses approximatives en réseau et peu de modèles de comportement ; conclusion générale rarement abordée.',
    'Session 2017 (option ingénierie électrique) : 385 inscrits, 239 présents aux deux épreuves d’admissibilité, 20 admissibles et 6 admis pour 6 postes ; moyenne des admissibles 11,95. Épreuve 2 : seule la répartition des notes est publiée (250 candidats).'
  ],
  parties: [
    { id: 'B', titre: 'Présentation du site : architecture SysML, stockage, PMS', q: [1, 4], pct: 8,
      jury: 'Il fallait extraire des informations d’un diagramme de blocs ; la plupart des candidats l’ont fait correctement.',
      lecture: { ordre: 1, min: 15, cadeaux: 'Q2 (125,3 kWc), Q3 (56 < 60 kWh)', piege: 'Q1 : ne citer que le premier niveau du diagramme de blocs.' } },
    { id: 'C', titre: 'Bâtiment passif, stratégies de gestion, réseau intelligent', q: [5, 9], pct: 14,
      jury: 'Réponses synthétiques attendues, sans paraphrase, sous forme de tableaux ou de graphiques ; comparer les deux réglementations plutôt que recopier les données.',
      lecture: { ordre: 8, min: 30, cadeaux: 'Q6 (péninsule électrique bretonne), Q8 (éléments du smartgrid)', piege: 'Q7 : un tableau mode par mode (contraintes, flux, limites, contrôle) vaut mieux qu’un long texte.' } },
    { id: 'D1', titre: 'Production photovoltaïque : énergie annuelle, équilibre, onduleurs', q: [10, 12], pct: 14,
      jury: 'Partie peu abordée alors qu’elle reflète des problèmes réels d’installation ; paramètres électriques souvent ignorés ; manque de rigueur sur les unités et l’homogénéité des relations.',
      lecture: { ordre: 2, min: 30, cadeaux: 'Q10 (≈ 108 MWh par an), Q12 (≈ 127 kW)', piege: 'Q12 : vérifier tension, courant et puissance d’entrée de l’onduleur, pas seulement la puissance.' } },
    { id: 'D2', titre: 'Ombrage et diodes by-pass', q: [13, 14], pct: 6,
      jury: 'Le jury recommande d’étudier l’ombrage et les solutions de protection.',
      lecture: { ordre: 3, min: 12, cadeaux: 'Q14 (rôle de la diode by-pass)', piege: 'Q13 : en série, le courant est commun ; la cellule ombragée passe en inverse et chauffe.' } },
    { id: 'E1', titre: 'Modèle de la cellule photovoltaïque', q: [15, 19], pct: 16,
      jury: 'Questions 15 à 17 assez bien traitées ; question 19 rarement abordée.',
      lecture: { ordre: 4, min: 35, cadeaux: 'Q16 (loi des nœuds), Q17 (Vd = V + Rs·I)', piege: 'Q19 : Newton In+1 = In − h(In)/h′(In), avec la dérivée de l’exponentielle.' } },
    { id: 'E2', titre: 'Exploitation du modèle : température et résistance série', q: [20, 22], pct: 8,
      jury: 'Beaucoup de candidats peinent à tirer des formules l’effet de la température et de la résistance série.',
      lecture: { ordre: 5, min: 18, cadeaux: 'Q22 (ventilation, faible Rs)', piege: 'Q20 : I0 augmente avec T, d’où la baisse de Vco.' } },
    { id: 'F1', titre: 'Réseau : routeur, adressage, table de routage', q: [23, 25], pct: 9,
      jury: 'Connaissances TCP/IP un peu meilleures qu’aux sessions précédentes, mais réponses encore approximatives.',
      lecture: { ordre: 6, min: 20, cadeaux: 'Q24 (/26 : 62 hôtes)', piege: 'Q24 : adresse de réseau et adresse de diffusion ne sont pas attribuables.' } },
    { id: 'F2', titre: 'Modbus RS485 et Modbus/TCP : temps de lecture', q: [26, 30], pct: 10,
      jury: 'Partie mal traitée dans l’ensemble.',
      lecture: { ordre: 7, min: 25, cadeaux: 'Q26 (adressage par IP)', piege: 'Q27 : le pire cas est le cycle le plus court de AUT1, qui laisse le moins de temps au PC.' } },
    { id: 'F3', titre: 'Machine d’état et programmation en langage structuré', q: [31, 33], pct: 11,
      jury: 'La commande demandait une abstraction par des modèles de comportement (machines d’état, diagrammes de séquence).',
      lecture: { ordre: 9, min: 30, cadeaux: 'Q32 (une transition par événement de la figure 8)', piege: 'Q31 : l’hystérésis entre 90 % et 100 % de charge évite les commutations incessantes.' } },
    { id: 'G', titre: 'Conclusion générale', q: [34, 34], pct: 4,
      jury: 'Très peu traitée, et souvent restée au niveau des généralités.',
      lecture: { ordre: 10, min: 10, cadeaux: 'Q34 (bilan avantages et inconvénients chiffré)', piege: 'Q34 : s’appuyer sur les résultats obtenus (56 kWh, 108 MWh, temps de lecture), pas sur des généralités.' } }
  ],
  plan: {
    resume: 'Six parties en 4 h autour d’un bâtiment tertiaire producteur et pilotable : architecture SysML (B), stratégies de gestion (C), production photovoltaïque (D), modèle de la cellule (E), réseau, Modbus et machine d’état (F), conclusion (G). Commencer par B, rapide, puis le photovoltaïque D et E, cœur électrotechnique, le réseau F1 et F2, et finir par C, F3 et la conclusion, en gardant dix minutes pour celle-ci.',
    conseils: [
      'Photovoltaïque : Eél = Esol·Ppk·fperf/Iref ; chaînes de modules dimensionnées en tension (Vco à froid ≤ tension maximale de l’onduleur), en courant et en puissance d’entrée.',
      'Cellule : I = IL − I0·(exp((V + Rs·I)/(n·Vt)) − 1) − (V + Rs·I)/Rsh ; la température fait chuter Vco (≈ −2 mV·K⁻¹ par cellule), la résistance série affaisse le coude.',
      'Réseau : /26 = 64 adresses, 62 hôtes ; un routeur sépare deux réseaux IP et leurs diffusions ; Modbus/RS485 adresse un esclave, Modbus/TCP une adresse IP.',
      'Machine d’état : variable d’état et structure CASE ; dans chaque état, les actions puis les tests d’événements qui changent l’état, un seul état actif par cycle.'
    ]
  },
  q: [
    /* ---------- B : présentation du site ---------- */
    { n: 1, p: 'B', w: 1, nt: '', q: 'Annexe 1 (diagramme de blocs) : éléments de premier niveau du système Kergrid.',
      r: 'On lit les blocs directement reliés au bloc système par composition : PMS (gestion de l’énergie), production (toit photovoltaïque et éoliennes), stockage (batteries et leur onduleur), raccordement au réseau, tableau général basse tension, bornes de recharge et bâtiment (charges). Le sous-détail de chaque bloc n’est pas demandé.',
      j: 'PMS, onduleur de tête, production d’énergie, stockage, réseau 400 V, borne de recharge, TGBT et bâtiment ; questions bien traitées.' },
    { n: 2, p: 'B', w: 1, nt: 'puiss', q: 'Puissance solaire installée.',
      r: 'Nombre de modules × puissance crête unitaire : 522 × 240 Wc ≈ 125,3 kWc, cohérent avec les 126 kWc annoncés sur la figure 2.',
      j: '522 × 240 Wc = 125 280 Wc, soit environ 125,3 kWc.' },
    { n: 3, p: 'B', w: 1, nt: 'puiss', q: 'Autonomie complète exigée : 2 h à 30 kW en moyenne, sans énergies renouvelables. L’exigence est-elle validée ?',
      r: 'Énergie nécessaire : 30 kW × 2 h = 60 kWh ; stockage : 56 kWh au plus, avant même de compter la profondeur de décharge et les rendements de conversion. 56 < 60 : exigence non validée, l’autonomie plafonnant à 1 h 50 environ.',
      j: 'Exigence non validée : 56 kWh disponibles contre 60 kWh nécessaires.' },
    { n: 4, p: 'B', w: 1, nt: '', q: 'Éléments constituant le PMS (Power Management System).',
      r: 'D’après le diagramme : compteurs d’énergie communicants (25), automates (3), poste de supervision (PC) et interface d’affichage grand public (mur écran du hall).',
      j: '25 compteurs d’énergie, 3 automates, 1 PC et 1 interface grand public.' },

    /* ---------- C : bâtiment et stratégies ---------- */
    { n: 5, p: 'C', w: 1, nt: 'thermo', q: 'Label PassivHaus (annexe 2) : facteurs privilégiés et contraintes constructives ; comparaison avec la RT2012.',
      r: 'PassivHaus vise un besoin de chauffage très faible (≤ 15 kWh·m⁻² par an), une énergie primaire tous usages ≤ 120 kWh·m⁻² par an et une très bonne étanchéité à l’air : isolation renforcée, suppression des ponts thermiques, menuiseries performantes, ventilation double flux, apports solaires passifs.\nRT2012 : consommation conventionnelle d’énergie primaire ≤ 50 kWh·m⁻² par an en moyenne, modulée selon la zone, sur cinq usages seulement. PassivHaus porte d’abord sur les besoins (l’enveloppe) et sur tous les usages, la RT2012 sur une consommation réglementaire.',
      j: 'PassivHaus : chauffage inférieur à 15 kWh·m⁻², énergie primaire inférieure à 120 kWh·m⁻², bonne étanchéité ; RT2012 : énergie primaire inférieure à environ 50 kWh·m⁻² ; comparer plutôt que recopier.' },
    { n: 6, p: 'C', w: 1, nt: 'puiss', q: 'Contraintes d’approvisionnement électrique dans ce type de région ; conclure sur la gestion de l’énergie dans le bâtiment.',
      r: 'La Bretagne produit peu de l’électricité qu’elle consomme et se trouve loin des grandes centrales (péninsule électrique, lignes longues) : réseau fragile aux pointes hivernales, risques de chutes de tension, de délestage ou de coupure, appels à l’effacement. Un bâtiment qui produit, stocke et pilote sa consommation soulage le réseau aux pointes et reste alimenté en cas de défaillance : la gestion locale de l’énergie est justifiée.',
      j: 'Région excentrée des lieux de production, exposée aux coupures et aux effacements lors des pointes : une gestion locale de l’énergie est nécessaire.' },
    { n: 7, p: 'C', w: 2, nt: 'puiss', q: 'Autoconsommation, effacement, revente, mode îloté : contraintes d’exploitation, transferts d’énergie, limites, moyens de contrôle ; conclure.',
      r: 'Autoconsommation : production locale consommée en priorité, batterie en tampon, réseau en appoint ; limitée par l’intermittence ; comptage et pilotage de la batterie.\nEffacement : plus de soutirage pendant une pointe, sur les énergies renouvelables et la batterie, avec délestage si besoin ; limité par les 56 kWh ; ordre du gestionnaire de réseau.\nRevente : surplus injecté, complété par la batterie ; limitée par le contrat et la consigne d’injection ; comptage de l’injection et régulation de la production.\nÎloté : déconnexion du réseau, l’onduleur de batterie fixe tension et fréquence ; limité par le stockage et la puissance ; découplage et protections à adapter.\nTous exigent un comptage fin et la supervision du PMS : le bâtiment devient un producteur-consommateur pilotable.',
      j: 'Quatre modes décrits (effacement, autoconsommation, revente, îloté), chacun avec ses contraintes, ses transferts d’énergie et ses limites ; réponses synthétiques attendues.' },
    { n: 8, p: 'C', w: 1, nt: '', q: 'Annexe 4 : éléments de Kergrid qui justifient son interconnexion avec un réseau intelligent.',
      r: 'Production locale pilotable (photovoltaïque, éolien), stockage par batteries, comptage communicant et réactif, supervision (PMS) capable de recevoir des ordres du gestionnaire de réseau, bornes de recharge pilotables, place dans un réseau maillé proche d’autres producteurs.',
      j: 'Autoproduction locale, comptage fiable et réactif, interopérabilité avec le gestionnaire de réseau, place dans un réseau maillé proche d’autres producteurs d’énergie renouvelable.' },
    { n: 9, p: 'C', w: 1, nt: '', q: 'Conclure sur les solutions énergétiques déployées pour valider une solution de type smartgrid.',
      r: 'Production photovoltaïque et éolienne, stockage, comptage réparti et PMS interfacé avec le gestionnaire : Kergrid peut produire, stocker, s’effacer ou injecter à la demande. C’est bien une brique de smartgrid, avec une limite : 56 kWh de stockage ne permettent que des effacements courts.',
      j: 'Apports photovoltaïques et éoliens, raccordement en HTA et comptage réparti valident une solution de type smartgrid.' },

    /* ---------- D1 : production photovoltaïque ---------- */
    { n: 10, p: 'D1', w: 2, nt: 'puiss', q: 'Norme NF EN 15316-4 (DT2) : production photovoltaïque annuelle (toitures inclinées de 3°, orientées sud + 15°, modules faiblement ventilés).',
      r: 'Eél = Esol·Ppk·fperf/Iref : irradiation annuelle sur le plan des modules ≈ 1 150 kWh·m⁻² (plan quasi horizontal), Ppk = 125,28 kWc, facteur de performance 0,75 pour des modules faiblement ventilés, Iref = 1 kW·m⁻².\nEél ≈ 1 150 × 125,28 × 0,75 ≈ 108 MWh par an, soit environ 860 kWh par kWc.',
      j: 'Eél = 1 150 × 125,28 × 1 × 0,75/1, soit environ 108 MWh par an ; le jury relève un manque de rigueur sur les unités et l’homogénéité des relations.' },
    { n: 11, p: 'D1', w: 2, nt: 'puiss', q: 'Consommation de 88 kW pendant 8 h par jour, production mensuelle prévisionnelle (DT3), batterie de 56 kWh et 100 kW : équilibre production/consommation selon les périodes ; capacité à s’effacer temporairement ou durablement.',
      r: 'Besoin : 88 × 8 = 704 kWh par jour ouvré ; production moyenne ≈ 108 000/365 ≈ 300 kWh par jour, très inégale entre l’été et l’hiver.\nDe juin à septembre, la production journalière approche ou dépasse le besoin : autoconsommation, voire effacement d’une journée entière. De mars à octobre, effacements de quelques heures, la batterie (56 kWh, soit 38 min à 88 kW) lissant les écarts. En hiver, la production ne couvre qu’une petite part du besoin : effacement court seulement. La batterie déplace et lisse l’énergie, elle n’assure pas une autonomie longue.',
      j: 'Consommation de 704 kWh par jour ; autoconsommation envisageable de juin à septembre ; effacements temporaires possibles de mars à octobre, et sur des journées complètes de juin à septembre.' },
    { n: 12, p: 'D1', w: 3, nt: 'puiss', q: 'Onduleurs Conext TL 20000 (six appareils, DT4 à DT6), chaînes de 22 modules : justifier l’association ; puissance maximale à l’entrée des onduleurs et puissance totale produite.',
      r: 'Une chaîne de 22 modules donne Vmpp ≈ 22 × 29,8 ≈ 656 V, dans la plage de suivi du point de puissance maximale et sous la tension d’entrée maximale de 1 000 V (à vérifier aussi en circuit ouvert par temps froid).\nDeux chaînes en parallèle par entrée : 2 × 8,08 ≈ 16,2 A, sous le courant admissible de 30 A. Deux entrées par onduleur : ≈ 2 × 656 × 16,2 ≈ 21,2 kW, dans la puissance d’entrée admissible.\nTotal : 6 × 21,2 ≈ 127 kW.',
      j: 'Deux chaînes de 22 modules par entrée : Vmpp ≈ 655,6 V (< 1 000 V), I = 16,16 A (< 30 A), environ 21,2 kW par onduleur, 127 kW au total ; paramètres électriques souvent ignorés par les candidats.' },

    /* ---------- D2 : ombrage ---------- */
    { n: 13, p: 'D2', w: 2, nt: 'elec', q: 'DREP1, figure 11 : caractéristique I = f(U) d’un panneau de 18 cellules dont une à l’ombre ; justifier ; conséquences pour la cellule ombragée.',
      r: 'Les cellules en série ont le même courant. La cellule ombragée ne produit qu’un faible photocourant ; pour un courant supérieur, les 17 autres la forcent en polarisation inverse. Tant que le courant reste sous son courant de court-circuit, les tensions s’additionnent ; au-delà, la tension du panneau s’effondre : courbe à deux paliers et forte perte de puissance.\nLa cellule ombragée devient réceptrice : elle dissipe la puissance des autres, d’où un point chaud qui peut la détruire (claquage, dégradation de l’encapsulant).',
      j: 'La cellule ombragée se polarise en inverse et dissipe une partie de la puissance produite ; la puissance du panneau est réduite.' },
    { n: 14, p: 'D2', w: 1, nt: 'elec', q: 'Diodes by-pass sur des groupes de cellules (figure 5) : pourquoi protègent-elles le panneau en cas d’ombrage partiel ?',
      r: 'Quand la tension d’un groupe devient négative à cause d’une cellule ombragée, sa diode by-pass conduit : le courant des autres groupes la traverse au lieu de forcer la cellule en inverse. La tension inverse de la cellule reste limitée, sans claquage ni point chaud, et le panneau ne perd que le groupe court-circuité. La caractéristique présente alors deux maximums de puissance, que le suivi de l’onduleur doit savoir départager.',
      j: 'La diode court-circuite le groupe de cellules ombragées, qui n’absorbe plus la puissance des autres : elle protège la cellule, mais réduit la puissance du panneau.' },

    /* ---------- E1 : modèle de la cellule ---------- */
    { n: 15, p: 'E1', w: 1, nt: 'elec', q: 'DREP1, figure 12 : caractéristiques I = f(V) de la jonction pour quatre irradiations de 0 à 1 000 W·m⁻² ; quadrant du fonctionnement générateur.',
      r: 'Sans lumière, caractéristique d’une diode. L’éclairement ajoute un photocourant proportionnel à l’irradiation : quatre courbes décalées de IL ∝ E. La production se fait dans le quadrant où V et I sont de même signe en convention générateur, entre le court-circuit (Icc ∝ E) et le circuit ouvert (Vco, qui ne croît qu’en logarithme de E).',
      j: 'Fonctionnement générateur dans le premier quadrant ; questions 15 à 17 assez bien traitées.' },
    { n: 16, p: 'E1', w: 1, nt: 'elec', q: 'Figure 6 : courant de sortie I en fonction de IL, Ij et Ip.',
      r: 'Loi des nœuds au point commun de la source, de la diode et de Rsh : le photocourant se partage entre la diode, la résistance parallèle et la sortie, d’où I = IL − Ij − Ip.',
      j: 'I = IL − (Ij + Ip).' },
    { n: 17, p: 'E1', w: 2, nt: 'elec', q: 'Équation liant I, IL, I0, V, Vt, Rs et Rsh, avec Ij = I0·(exp(Vd/Vt) − 1).',
      r: 'La diode et Rsh voient Vd = V + Rs·I : Ij = I0·(exp((V + Rs·I)/Vt) − 1) et Ip = (V + Rs·I)/Rsh. D’où I = IL − I0·(exp((V + Rs·I)/Vt) − 1) − (V + Rs·I)/Rsh, équation implicite en I.',
      j: 'I = IL − I0·(exp((Rs·I + V)/Vt) − 1) − (Rs/Rsh)·I − V/Rsh.' },
    { n: 18, p: 'E1', w: 2, nt: 'elec', q: 'Expression de Rs en fonction de dV, dI, n, k, T, q et I0 au point V = Voc.',
      r: 'À vide (I = 0, Rsh infinie), dériver l’équation de la cellule : dI/dV = −I0·(q/(n·k·T))·exp(q·Voc/(n·k·T))·(1 + Rs·dI/dV). D’où Rs = −dV/dI − (n·k·T/q)/[I0·exp(q·Voc/(n·k·T))]. La pente mesurée près de Voc donne Rs, qui y a le plus d’influence.',
      j: 'Rs = −dV/dI − (n·k·T/q)/[I0·exp(q·Voc/(n·k·T))] ; avec Rsh infinie, I = IL − I0·(exp(q·(V + Rs·I)/(n·k·T)) − 1).' },
    { n: 19, p: 'E1', w: 2, nt: 'python', q: 'DR1 (méthode de Newton) : équation récurrente In+1 permettant de reconstituer I = f(V).',
      r: 'h(I) = Icc − I − I0·(exp(q·(V + Rs·I)/(n·k·T)) − 1) ; h′(I) = −1 − I0·(q·Rs/(n·k·T))·exp(q·(V + Rs·I)/(n·k·T)).\nIn+1 = In − h(In)/h′(In), en partant de Icc, jusqu’à |In+1 − In| < ε, pour chaque tension V balayée de 0 à Voc.',
      j: 'Itération de Newton In+1 = In − h(In)/h′(In) ; question rarement abordée.' },

    /* ---------- E2 : exploitation du modèle ---------- */
    { n: 20, p: 'E2', w: 2, nt: 'elec', q: 'DREP2, figure 13 (25 °C, 1 000 W·m⁻²) : allure à T2 = 50 °C ; justifier.',
      r: 'Quand T augmente, I0 croît très vite (comme T³·exp(−Eg/kT)) et l’emporte sur la hausse de Vt : Vco baisse d’environ 2,2 mV par kelvin et par cellule (≈ −0,4 % par kelvin), Icc augmente à peine. La courbe se décale vers les tensions plus faibles : la puissance maximale perd environ 10 % entre 25 et 50 °C.\nÀ signaler : le corrigé écrit que I0 diminue quand T augmente ; c’est l’inverse, et c’est précisément ce qui fait baisser Vco.',
      j: 'Le corrigé conclut à une baisse de Vco, la caractéristique étant translatée sans changer de pente, en attribuant cette baisse à une diminution de I0.' },
    { n: 21, p: 'E2', w: 2, nt: 'elec', q: 'DREP2, figure 14 (Rs = 0,01 Ω) : allure pour Rs′ = 0,02 Ω ; justifier.',
      r: 'À courant donné, la chute Rs·I double : la tension de sortie baisse d’autant, surtout aux forts courants. Icc et Vco ne bougent presque pas (I = 0 en Vco, V ≈ 0 en Icc), mais la pente près de Vco diminue et le coude s’affaisse : facteur de forme et puissance maximale réduits.',
      j: 'La pente de I = f(V) près de Vco diminue, la chute de tension dans la résistance série augmentant à courant donné.' },
    { n: 22, p: 'E2', w: 1, nt: 'elec', q: 'Conclure sur l’optimisation de l’utilisation des cellules d’après les deux tracés.',
      r: 'Deux leviers : la température des cellules (ventilation et implantation des modules ; ici, des modules faiblement ventilés limitent le facteur de performance à 0,75) et la résistance série (connectique, sections de câbles, choix de modules d’après les données constructeur). Le suivi du point de puissance maximale par l’onduleur s’adapte ensuite à l’éclairement et à la température.',
      j: 'Deux leviers : la température des panneaux (implantation et ventilation) et la résistance série (choix des panneaux d’après les données constructeur) ; effets souvent mal tirés des formules.' },

    /* ---------- F1 : réseau ---------- */
    { n: 23, p: 'F1', w: 1, nt: 'bus', q: 'Rôle d’un routeur ; justifier son ajout entre le réseau de l’établissement (172.16.0.0/16) et le réseau des automates.',
      r: 'Un routeur relie des réseaux IP différents et achemine les paquets de l’un à l’autre d’après sa table de routage (couche 3), sans propager les diffusions. Il isole ici dans un sous-réseau le trafic permanent de lecture des automates (Modbus/TCP), qui ne charge plus le réseau de l’établissement, et permet de filtrer les accès au réseau de commande.',
      j: 'Le routeur travaille au niveau IP (couche 3), découpe le réseau en sous-réseaux et confine le trafic de lecture continue des automates.' },
    { n: 24, p: 'F1', w: 2, nt: 'bus', q: 'Adresse IP privée ; DREP3 : adresses utilisables pour 192.168.1.128/26.',
      r: 'Adresse privée : réservée aux réseaux internes (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16), non routée sur Internet.\n/26 : masque 255.255.255.192, 64 adresses. Réseau 192.168.1.128 ; diffusion 192.168.1.191 ; hôtes de 192.168.1.129 à 192.168.1.190, soit 62 adresses (2⁶ − 2).',
      j: 'Adresses privées non routables sur Internet ; réseau 192.168.1.128, masque 255.255.255.192, plage à partir de 192.168.1.129 jusqu’à 192.168.1.191, 62 hôtes adressables (2⁶ − 2).' },
    { n: 25, p: 'F1', w: 1, nt: 'bus', q: 'DREP3 : table de routage du routeur (interfaces 192.168.1.150 et 172.16.0.254).',
      r: 'Deux routes directement connectées : 192.168.1.128/255.255.255.192 par l’interface 192.168.1.150 ; 172.16.0.0/255.255.0.0 par l’interface 172.16.0.254 ; éventuellement une route par défaut vers la passerelle de l’établissement. Les automates prennent 192.168.1.150 comme passerelle.',
      j: 'Route 192.168.1.128/255.255.255.192 par l’interface 192.168.1.150 ; route 172.16.0.0/255.255.0.0 par l’interface 172.16.0.254.' },

    /* ---------- F2 : Modbus ---------- */
    { n: 26, p: 'F2', w: 1, nt: 'bus', q: 'Pourquoi Modbus/TCP n’a pas de champ « numéro d’esclave », contrairement à Modbus/RS485.',
      r: 'Sur RS485, tous les esclaves partagent la même paire de fils : seul le numéro d’esclave désigne celui qui doit répondre. En TCP/IP, l’appareil est désigné par son adresse IP et la connexion TCP est point à point : l’adressage est fait par les couches réseau. L’en-tête MBAP garde un octet d’identification d’unité, utile seulement derrière une passerelle vers une liaison série.',
      j: 'Sur RS485, le numéro d’esclave désigne l’appareil sur le bus partagé ; en Modbus/TCP, l’adresse IP s’en charge.' },
    { n: 27, p: 'F2', w: 1, nt: 'bus', q: 'Justifier que l’hypothèse la plus pessimiste est celle où le maître lit un seul mot par esclave.',
      r: 'On veut que le PC lise toute la table de AUT1 avant que celui-ci ne la remette à jour. Le cas le plus défavorable est donc celui où AUT1 rafraîchit sa table le plus vite, c’est-à-dire quand il ne lit qu’un mot par compteur : son cycle de scrutation est alors le plus court.',
      j: 'Le pire cas est celui où AUT1 lit le moins de données, un seul mot, son cycle étant alors le plus rapide.' },
    { n: 28, p: 'F2', w: 2, nt: 'bus', q: 'Temps pour que AUT1 lise un mot sur chacun des 23 compteurs (38 400 bauds).',
      r: 'Requête de 8 octets (esclave, fonction, adresse, nombre de mots, CRC) suivie d’un silence de 3,5 caractères ; réponse de 7 octets plus le silence. Avec 11 bits par caractère (start, 8 bits, parité, stop) : (8 + 3,5 + 7 + 3,5) × 11/38 400 ≈ 6,3 ms par compteur, soit ≈ 145 ms pour 23 compteurs, temps de traitement des esclaves en plus. En comptant 8 bits par octet comme le corrigé : 4,8 ms et ≈ 110 ms. Ordre de grandeur : un dixième de seconde.',
      j: 'Environ 2,4 ms à l’émission (8 octets plus 3,5 octets de silence), autant pour la réponse, soit 4,8 ms par compteur et environ 110 ms au pire pour 23 compteurs.' },
    { n: 29, p: 'F2', w: 2, nt: 'bus', q: 'Temps de lecture, par le PC, de toute la table de AUT1 (données contiguës, 10 ko) en 100BASE-TX.',
      r: '10 ko = 81 920 bits ; à 100 Mbit/s (10 ns par bit) : ≈ 0,8 ms de transmission. Modbus/TCP limite une lecture à 125 registres (250 octets) : une quarantaine de requêtes, chacune avec ses en-têtes TCP/IP et Ethernet et le temps de réponse de l’automate, soit en pratique de quelques millisecondes à quelques dizaines de millisecondes.\nÀ signaler : le corrigé annonce 100 µs ; 10 ko à 100 Mbit/s demandent au moins 0,8 ms. La conclusion ne change pas.',
      j: 'Le corrigé retient 100 Mbit/s, soit 10 ns par bit, et annonce 10 ko transmis en 100 µs.' },
    { n: 30, p: 'F2', w: 1, nt: 'bus', q: 'Conclure sur la stratégie de gestion mise en place.',
      r: 'Le PC lit toute la table en quelques millisecondes, alors que AUT1 met une bonne centaine de millisecondes à la rafraîchir : aucune donnée n’est perdue, avec une marge d’un facteur 10 à 100. Architecture simple et suffisante, à condition que AUT2 et le PC ne saturent pas AUT1 de requêtes ; la vraie limite reste la liaison RS485, lente.',
      j: 'Stratégie simple mais adaptée : le PC lit bien plus vite que AUT1 n’interroge les compteurs.' },

    /* ---------- F3 : machine d'état ---------- */
    { n: 31, p: 'F3', w: 2, nt: 'python', q: 'DREP4 : machine d’état du mode autoconsommation (états : consommation au maximum autonome, chargement batterie, revente ; événements : nouvelle période tarifaire, demande opérateur, surproduction, production insuffisante, charge à 90 % et à 100 %, ProdPlus, JusteProd).',
      r: 'Entrée dans le mode sur « nouvelle période tarifaire » ou « demande opérateur », vers « consommation au maximum autonome ».\nConsommation autonome → chargement batterie sur « surproduction » ; chargement batterie → consommation autonome sur « production insuffisante » ; chargement batterie → revente sur « charge batterie à 100 % » ; revente → chargement batterie sur « charge batterie à 90 % », hystérésis qui évite les commutations incessantes ; revente → consommation autonome sur « production insuffisante ». Dans l’état revente, ProdPlus (régulation photovoltaïque activée) et JusteProd (régulation retirée) sont des transitions internes.',
      j: 'États et événements donnés, avec la remarque que tropProd et ProdPlus désignent le même événement ; la commande demandait des modèles de comportement (machines d’état, diagrammes de séquence).' },
    { n: 32, p: 'F3', w: 2, nt: 'python', q: 'DREP5 : compléter le pseudo-code de la machine d’état du mode revente (figure 8 : FRS, FRD, FRB) en ne programmant que la gestion des événements.',
      r: 'Cas FRS : SI délestage ALORS Etat ← FRD FIN SI.\nCas FRD : SI relestage ALORS Etat ← FRS SINON SI puissance de production insuffisante ALORS Etat ← FRB FIN SI.\nCas FRB : SI puissance de production suffisante ALORS Etat ← FRD SINON SI niveau minimal de la batterie ALORS Mode ← revente du surplus (fin de la machine) FIN SI.\nLes actions de chaque état restent avant ces tests ; un seul état est actif à chaque tour de la boucle TANT QUE.',
      j: 'Réponse attendue sur le DREP5 ; le jury souligne l’intérêt des modèles de comportement pour la commande.' },
    { n: 33, p: 'F3', w: 1, nt: 'python', q: 'Conclure sur la méthode de mise au point du programme de gestion d’énergie.',
      r: 'Démarche d’ingénierie système : cahier des charges, puis modèle de comportement (machine d’état) validé par simulation, puis traduction systématique en code (structure CASE sur une variable d’état), enfin essais. Chaque mode est développé et testé séparément, une machine de supervision choisit le mode actif : programme lisible, vérifiable et évolutif.',
      j: 'Démarche d’ingénierie système : spécification, modélisation par machine d’état, puis implémentation ; chaque mode développé séparément, coordonné par une machine d’état de supervision.' },

    /* ---------- G : conclusion ---------- */
    { n: 34, p: 'G', w: 2, nt: '', q: 'Conclure sur la problématique du sujet : avantages et inconvénients d’une telle solution.',
      r: 'Avantages : production locale d’environ 108 MWh par an, autoconsommation et effacements qui soulagent un réseau régional fragile, supervision fine (comptage, modes pilotables), bâtiment acteur d’un réseau intelligent, émissions réduites.\nInconvénients : stockage limité (56 kWh, moins de 2 h à 30 kW), production faible en hiver quand le réseau est le plus tendu, implantation des panneaux non optimisée (ombrages, ventilation), coût et complexité (automates, réseau, maintenance, cybersécurité), dépendance au cadre contractuel de revente. Solution pertinente comme démonstrateur, à compléter par davantage de stockage et une meilleure implantation.',
      j: 'Pas de corrigé type ; le jury note que la conclusion générale a été très peu traitée et souvent restée au niveau des généralités.' }
  ]
};
