/* =====================================================================
   SI Papara — missions à étoiles, deuxième partie (22 décembre 2026) : les 19 notions qui n'en avaient pas.
   Moteur et format : assets/missions.js. Trois missions par notion : ★ Manipule, ★ Calcule, ★ Défi.
   Chaque valeur visée a été cherchée en balayant l'animation : la solution existe, et elle n'est pas déjà réglée au départ.
   ===================================================================== */
window.SIP = window.SIP || {};
SIP.MISSIONS_BAC = SIP.MISSIONS_BAC || {};
(function (SIP) {
  const M = SIP.MISSIONS_BAC;
  const f2 = (x) => x.toFixed(2).replace(".", ",");
  const nf3 = (x) => SIP.ANIM.nf3z(x), nf = (x, d = 2) => SIP.ANIM.nf(x, d), fr = (a, b) => SIP.ANIM.fr(a, b);
  const p10 = (x) => { const e = Math.floor(Math.log10(Math.abs(Number(x.toPrecision(3))))); return `${(x / 10 ** e).toFixed(2).replace(".", ",")} × 10<sup>${e < 0 ? "−" + -e : e}</sup>`; };
  const aucun = (m, cle, max) => m.mesTexte(cle) === "aucun" || m.mes(cle) <= max;          // dépassement « aucun » ou sous la limite

  /* ------------------------------------------------ Logique : portes et tables de vérité */
  const PORTES = {
    ET: ["la porte ET", "S = a·b", 1, "une seule : a = b = 1"], OU: ["la porte OU", "S = a + b", 3, "toutes, sauf a = b = 0"], OUX: ["la porte OU exclusif", "S = a ⊕ b", 2, "les deux où a et b sont différentes"],
    NET: ["la porte NON-ET", "c'est le ET retourné", 3, "le ET n'en a qu'une à 1 : retourné, il en a trois"], NOU: ["la porte NON-OU", "c'est le OU retourné", 1, "le OU en a trois à 1 : retourné, il n'en a qu'une"],
    POMPE: ["la pompe", "P = n·(r + a)", 3, "il faut n = 1 (4 combinaisons), et parmi elles r + a = 1 : toutes sauf r = a = 0, donc 3 sur 8"],
  };
  const RELEVES = { OUX: "0, 1, 1, 0", NET: "1, 1, 1, 0", NOU: "1, 0, 0, 0" };
  M["info-logique"] = [
    {
      titre: "Arroser robinet fermé",
      preparer(m) { m.regler("Montage", "POMPE"); m.fixer("Montage", "POMPE"); [1, 2, 3].forEach((i) => m.regler("Entrée " + i, 0)); },
      but: "Le robinet reste fermé (r = 0). Trouve les entrées qui font quand même <b>tourner la pompe</b>.",
      indice: "P = n·(r + a) : il faut de l'eau, <b>et</b> au moins une demande.",
      reussi: (m) => m.choix("Entrée 2") === 0 && m.mes("S") === 1,
      solution: [(m) => m.regler("Entrée 1", 1), (m) => m.regler("Entrée 3", 1)],
      bravo: "Avec n = 1 et a = 1 : r + a = 0 + 1 = 1, puis P = 1·1 = 1. Sans eau (n = 0), la pompe reste à l'arrêt quoi qu'on demande : c'est le ET qui la protège.",
    },
    {
      titre: "Compte les 1",
      type: "calcul",
      preparer(m) { m.var.k = m.tirer(Object.keys(PORTES)); m.fixer("Montage", m.var.k); [1, 2, 3].forEach((i) => m.fixer("Entrée " + i, 0)); m.masquer("un"); m.figer(); m.cacherEtat(); },
      but: (m) => `Sans manipuler : dans toute la table de vérité de <b>${PORTES[m.var.k][0]}</b> (${PORTES[m.var.k][1]}), combien de combinaisons donnent une sortie à 1 ?`,
      indice: (m) => (m.var.k === "POMPE" ? "Trois entrées : 2³ = 8 combinaisons. Écarte d'abord toutes celles où n = 0." : "Deux entrées : 2² = 4 combinaisons. Écris-les : 00, 01, 10, 11, puis la sortie de chacune."),
      reponse: (m) => PORTES[m.var.k][2],
      unite: "", tolerance: 0,
      bravo: (m) => `Pour ${PORTES[m.var.k][0]} : ${PORTES[m.var.k][3]}.`,
    },
    {
      titre: "Quelle porte est-ce ?",
      defi: true,
      preparer(m) { m.var.k = m.tirer(Object.keys(RELEVES)); m.regler("Montage", "ET"); m.regler("Entrée 1", 0); m.regler("Entrée 2", 0); },
      but: (m) => `Pour (a, b) = 00, puis 01, 10, 11, un relevé donne <b>S = ${RELEVES[m.var.k]}</b>. Trouve la porte, puis prouve-le en remplissant toute sa table.`,
      indice: "Regarde d'abord la première et la dernière colonne (00 et 11) : ces deux valeurs suffisent à éliminer presque toutes les portes.",
      reussi: (m) => m.choix("Montage") === m.var.k && m.mes("vu") === 4,
      solution: [(m) => m.regler("Montage", m.var.k), (m) => m.regler("Entrée 2", 1), (m) => m.regler("Entrée 1", 1), (m) => m.regler("Entrée 2", 0)],
      bravo: (m) => `S = ${RELEVES[m.var.k]} : c'est bien ${PORTES[m.var.k][0]}. Deux circuits qui ont la même table de vérité font exactement la même chose, même si leur schéma est différent.`,
    },
  ];

  /* ------------------------------------------------ Optique : le seuil des photons */
  const HC = 6.63e-34 * 3e8, EV = 1.6e-19;
  M["phy-optique"] = [
    {
      titre: "Réveille le silicium",
      preparer(m) { m.regler("Puissance", 3); m.regler("Longueur", 1300); m.fixer("Matériau", 1.12); m.masquer("lm"); },
      but: "À 1 300 nm, il ne se passe rien. Trouve la <b>plus grande longueur d'onde</b> qui libère encore des électrons dans le silicium.",
      indice: "Baisse λ peu à peu : chaque photon gagne de l'énergie. Arrête-toi dès qu'il atteint 1,12 eV.",
      reussi: (m) => m.curseur("Longueur") === 1110,
      solution: (m) => m.regler("Longueur", 1110),
      bravo: "λ = 1 110 nm, dans l'infrarouge. Au-delà, chaque photon porte moins de 1,12 eV et traverse le silicium. C'est pourquoi un capteur au silicium voit une LED à 940 nm, mais pas une LED à 1 550 nm.",
    },
    {
      titre: "L'énergie d'un photon",
      type: "calcul",
      preparer(m) { m.var.l = m.tirer([450, 530, 620, 850, 940]); m.fixer("Longueur", m.var.l); m.fixer("Matériau", 1.12); m.masquer("EJ", "E", "N", "el"); m.cacher(/^\d.*eV$/); m.cacherEtat(); },
      but: (m) => `La lumière a une longueur d'onde <b>λ = ${m.var.l} nm</b>. Calcule l'énergie d'un photon, en électronvolts.`,
      indice: `E = ${fr("h·c", "λ")}, avec λ en mètres et h·c = 1,99 × 10<sup>−25</sup> J·m. Tu obtiens des joules : divise par 1,60 × 10<sup>−19</sup> pour avoir des eV.`,
      reponse: (m) => HC / (m.var.l * 1e-9) / EV,
      unite: "eV", tolerance: 2,
      bravo: (m) => { const E = HC / (m.var.l * 1e-9); return `E = ${fr("1,99 × 10<sup>−25</sup>", `${m.var.l} × 10<sup>−9</sup>`)} = ${p10(E)} J, soit ${fr(p10(E), "1,60 × 10<sup>−19</sup>")} = ${nf3(E / EV)} eV : plus que les 1,12 eV du silicium, il est absorbé.`; },
    },
    {
      titre: "Le métal qui résiste",
      defi: true,
      preparer(m) { m.regler("Longueur", 500); m.regler("Puissance", 10); m.fixer("Matériau", 4.3); m.masquer("lm"); },
      but: "Arrache au zinc au moins <b>1,35 × 10<sup>16</sup> électrons par seconde</b>.",
      indice: `Deux conditions : un photon assez énergétique (4,3 eV), et beaucoup de photons. N = ${fr("P", "E")} : à puissance égale, plus λ est longue, plus ils sont nombreux.`,
      reussi: (m) => { const l = m.curseur("Longueur") * 1e-9, P = m.curseur("Puissance") * 1e-3; return HC / l / EV >= 4.2995 && (P * l) / HC >= 1.35e16; },
      solution: (m) => m.regler("Longueur", 280),
      bravo: `Il fallait rester juste sous le seuil, 289 nm. À 280 nm et 10 mW, N = ${fr("P", "E")} = 1,41 × 10<sup>16</sup> par seconde. Plus loin dans l'ultraviolet, chaque photon a de l'énergie en trop, mais il y en a moins : on perd des électrons.`,
    },
  ];

  /* ------------------------------------------------ Fluides : le Venturi */
  const vit = (Q, d) => (Q * 1e-3) / ((Math.PI * (d / 1000) ** 2) / 4), baisse = (Q, d) => 500 * (vit(Q, d) ** 2 - vit(Q, 40) ** 2);
  M["phy-fluides"] = [
    {
      titre: "Quatre fois plus vite",
      preparer(m) { m.regler("Diamètre", 30); m.fixer("Débit", 0.6); m.fixer("Pression", 1.2); },
      but: "Le tuyau fait 40 mm de diamètre. Trouve le diamètre du passage étroit où l'eau va <b>quatre fois plus vite</b> qu'à l'entrée.",
      indice: "Le débit est le même partout : la vitesse est multipliée par 4 si la <b>section</b> est divisée par 4. Et la section dépend du carré du diamètre.",
      reussi: (m) => m.curseur("Diamètre") === 20,
      solution: (m) => m.regler("Diamètre", 20),
      bravo: "d<sub>2</sub> = 20 mm : diamètre divisé par 2, section divisée par 2² = 4, vitesse multipliée par 4. Le débit, lui, n'a pas changé.",
    },
    {
      titre: "La baisse de pression",
      type: "calcul",
      preparer(m) { m.var.Q = m.tirer([0.4, 0.5, 0.6, 0.8]); m.var.d = m.tirer([16, 20, 25]); m.fixer("Débit", m.var.Q); m.fixer("Diamètre", m.var.d); m.fixer("Pression", 2); m.masquer("r", "v2", "dp", "p2", "dh"); m.cacher(/v₂|Δh|aspire/); m.cacherEtat(); },
      but: (m) => `Un débit de ${nf(m.var.Q)} L/s passe d'un diamètre de 40 mm à <b>${m.var.d} mm</b>, à la même hauteur. L'eau arrive à v<sub>1</sub> = ${nf3(vit(m.var.Q, 40))} m/s. Calcule la baisse de pression p<sub>1</sub> − p<sub>2</sub>.`,
      indice: `D'abord la vitesse : v<sub>2</sub> = v<sub>1</sub>·(${fr("d<sub>1</sub>", "d<sub>2</sub>")})². Puis Bernoulli à la même hauteur : p<sub>1</sub> − p<sub>2</sub> = ½·ρ·(v<sub>2</sub>² − v<sub>1</sub>²).`,
      reponse: (m) => baisse(m.var.Q, m.var.d),
      unite: "Pa", tolerance: 3,
      bravo: (m) => { const v = m.var; return `v<sub>2</sub> = ${nf3(vit(v.Q, 40))} × (${fr("40", v.d)})² = ${nf3(vit(v.Q, v.d))} m/s, puis ½ × 1 000 × (${nf3(vit(v.Q, v.d))}² − ${nf3(vit(v.Q, 40))}²) = ${nf3(baisse(v.Q, v.d))} Pa.`; },
    },
    {
      titre: "La trompe à eau",
      defi: true,
      preparer(m) { m.regler("Diamètre", 24); m.fixer("Débit", 0.6); m.fixer("Pression", 0.8); },
      but: "Pour vider un aquarium de laboratoire, on veut que le tube 2 <b>aspire l'air</b>. Trouve le plus grand diamètre qui y arrive, avec ce débit et cette pression.",
      indice: "Il aspire quand la baisse de pression dépasse la pression d'entrée : p<sub>2</sub> devient négative (sous celle de l'air). Resserre millimètre par millimètre.",
      reussi: (m) => m.curseur("Diamètre") === 13,
      solution: (m) => m.regler("Diamètre", 13),
      bravo: "À 13 mm, v<sub>2</sub> = 4,52 m/s et la pression baisse de 10 100 Pa, plus que les 7 850 Pa de l'entrée. À 14 mm, elle ne baisse que de 7 480 Pa : l'eau reste dans le tube.",
    },
  ];

  /* ------------------------------------------------ Diagramme d'états : le robot sumo */
  const zero = (m, bat, d) => { m.regler("Charge de la batterie", bat); m.regler("Distance", d); m.cliquer("Recommencer"); };
  M["ana-comportement"] = [
    {
      titre: "Jusqu'à l'attaque",
      preparer(m) { zero(m, 10, 60); },
      but: "La batterie est à 10 %. Amène le robot jusqu'à l'état <b>ATTAQUE</b>.",
      indice: "Suis les flèches depuis ATTENTE : un événement avec sa garde, un after, puis un when. Rien n'avance tant que la garde est fausse.",
      reussi: (m) => m.mesTexte("S") === "ATTAQUE",
      solution: [(m) => { m.regler("Charge de la batterie", 60); m.cliquer("départ"); }, (m) => { for (let i = 0; i < 5; i++) m.cliquer("+ 1 s"); }, (m) => m.regler("Distance", 20)],
      bravo: "Il fallait charger au-dessus de 20 % <b>avant</b> d'envoyer « départ » : un événement qui arrive quand la garde est fausse est perdu. Puis 5 s de décompte, et un adversaire à moins de 30 cm.",
    },
    {
      titre: "Le premier demi-tour",
      type: "calcul",
      preparer(m) { m.var.t = m.tirer([5.5, 6, 6.5, 7, 7.5]); zero(m, 80, 60); m.figer(); m.fixer("Charge de la batterie", 80); m.fixer("Distance", 60); },
      but: (m) => `« départ » arrive à t = 0, puis « ligne » à <b>t = ${nf(m.var.t, 1)} s</b>. L'adversaire est loin. À quel instant le robot change-t-il de sens <b>pour la première fois</b> ?`,
      indice: "Note l'heure d'entrée dans chaque état : DÉCOMPTE dure 5 s, RECUL dure 1 s. Et after(3 s) se compte depuis la <b>dernière</b> entrée en RECHERCHE.",
      reponse: (m) => m.var.t + 4,
      unite: "s", tolerance: 0.5,
      bravo: (m) => `0 s : DÉCOMPTE. 5 s : RECHERCHE. ${nf(m.var.t, 1)} s : RECUL. ${nf(m.var.t + 1, 1)} s : retour en RECHERCHE, et le compte repart de zéro. ${nf(m.var.t + 1, 1)} + 3 = ${nf(m.var.t + 4, 1)} s, et non 8 s.`,
    },
    {
      titre: "Dix secondes sans demi-tour",
      defi: true,
      preparer(m) { zero(m, 80, 60); m.fixer("Distance", 60); },
      but: "L'adversaire reste loin (d = 60 cm). Tiens <b>10 s de combat après le décompte</b> sans un seul changement de sens.",
      indice: "after(3 s) se déclenche si le robot reste 3 s de suite en RECHERCHE. Quel événement le fait sortir de RECHERCHE avant ?",
      reussi: (m) => m.mes("rc") >= 10 && m.mes("inv") === 0,
      solution(m) { m.cliquer("départ"); for (let i = 0; i < 5; i++) m.cliquer("+ 1 s"); for (let k = 0; k < 4; k++) { m.cliquer("+ 1 s"); m.cliquer("+ 1 s"); m.cliquer("ligne"); m.cliquer("+ 1 s"); } },
      bravo: "Chaque « ligne » envoie le robot en RECUL : quand il revient en RECHERCHE une seconde plus tard, after(3 s) repart de zéro. En lui montrant la ligne au moins toutes les 3 s, le demi-tour n'arrive jamais.",
    },
  ];

  /* ------------------------------------------------ Ondes : deux haut-parleurs */
  M["phy-ondes"] = [
    {
      titre: "La zone de silence",
      preparer(m) { m.regler("Position", 0); m.fixer("Fréquence", 850); m.fixer("Écart b", 1); m.fixer("Alimentation", "meme"); },
      but: `Les deux haut-parleurs jouent le même son de 850 Hz. Déplace le micro jusqu'à la première <b>zone de silence</b>, là où δ = 0,5·λ.`,
      indice: "Au milieu, les deux sons font le même chemin et s'ajoutent. En t'écartant, l'un fait un chemin plus long : cherche l'endroit où la différence vaut une demi-longueur d'onde.",
      reussi: (m) => Math.abs(Math.abs(m.mes("q")) - 0.5) <= 0.02,
      solution: (m) => m.regler("Position", 0.82),
      bravo: "δ = 0,5·λ : quand l'un pousse l'air, l'autre l'aspire, et les deux sons s'annulent. Avec deux générateurs indépendants, ces silences disparaissent : on gagne simplement 3 dB partout.",
    },
    {
      titre: "Calcule l'interfrange",
      type: "calcul",
      preparer(m) { m.var.f = m.tirer([500, 680, 850, 1000, 1360]); m.var.b = m.tirer([0.8, 1, 1.25, 1.6]); m.fixer("Fréquence", m.var.f); m.fixer("Écart b", m.var.b); m.fixer("Alimentation", "meme"); m.masquer("lam", "delta", "q", "i"); m.cacher(/λ|i =|interfrange/i); m.cacherEtat(); },
      but: (m) => `Son de ${nf(m.var.f, 0)} Hz dans l'air (v = 340 m/s), haut-parleurs écartés de b = ${nf(m.var.b)} m, micro sur une ligne à D = 4,0 m. Calcule <b>l'interfrange i</b>, la distance entre deux zones fortes.`,
      indice: `Deux étapes : λ = ${fr("v", "f")}, puis i = ${fr("λ·D", "b")}.`,
      reponse: (m) => ((340 / m.var.f) * 4) / m.var.b,
      unite: "m", tolerance: 2,
      bravo: (m) => { const l = 340 / m.var.f; return `λ = ${fr("340", nf(m.var.f, 0))} = ${nf3(l)} m, puis i = ${fr(`${nf3(l)} × 4,0`, nf(m.var.b))} = ${nf3((l * 4) / m.var.b)} m. Un son plus aigu ou des haut-parleurs plus écartés resserrent les zones.`; },
    },
    {
      titre: "Le deuxième silence",
      defi: true,
      preparer(m) { m.regler("Fréquence", 680); m.regler("Écart b", 1); m.fixer("Alimentation", "meme"); m.fixer("Position", 1.2); },
      but: "Le micro est vissé à y = 1,20 m. Règle f et b pour qu'il tombe dans la <b>deuxième</b> zone de silence : δ = 1,5·λ.",
      indice: "Pars d'un écart b et lis δ. Il faut alors λ = δ divisé par 1,5 : c'est la fréquence qui la règle. Si f arrive en butée, augmente b.",
      reussi: (m) => Math.abs(Math.abs(m.mes("q")) - 1.5) <= 0.03,
      solution: [(m) => m.regler("Écart b", 1.2), (m) => m.regler("Fréquence", 1490)],
      bravo: (m) => `Avec b = ${nf(m.curseur("Écart b"))} m et f = ${nf(m.curseur("Fréquence"), 0)} Hz, l'un des sons a une longueur d'onde et demie de retard. Les silences sont à 0,5·λ, 1,5·λ, 2,5·λ… : toujours un demi en plus.`,
    },
  ];

  /* ------------------------------------------------ Transmission : la trame série */
  const BITS = { "8N1": 10, "8E1": 11, "8O1": 11, "8N2": 11 }, bin8 = (c) => c.toString(2).padStart(8, "0").replace(/^(.{4})/, "$1 ");
  M["info-transmission"] = [
    {
      titre: "Envoie le bon octet",
      preparer(m) { m.var.c = m.tirer([75, 83, 90, 104, 118]); m.regler("Code ASCII", 65); m.fixer("Parasite", 0); m.regler("Format", "8N1"); },
      but: (m) => `Envoie le caractère dont l'octet est <b>${bin8(m.var.c)}</b> (de D7 à D0), et attends la fin de la trame.`,
      indice: "Additionne les poids des bits à 1 : 128, 64, 32, 16, 8, 4, 2, 1 de gauche à droite. Le total est le code ASCII à régler.",
      reussi: (m) => m.mesTexte("hex").startsWith("0x" + m.var.c.toString(16).toUpperCase()),
      solution: (m) => m.regler("Code ASCII", m.var.c),
      bravo: (m) => { const p = [128, 64, 32, 16, 8, 4, 2, 1].filter((x) => m.var.c & x); return `${p.join(" + ")} = ${m.var.c} : c'est le code de « ${String.fromCharCode(m.var.c)} », 0x${m.var.c.toString(16).toUpperCase()} en hexadécimal. Sur la ligne, les bits partent dans l'autre sens : D0 en premier.`; },
    },
    {
      titre: "Durée d'un caractère",
      type: "calcul",
      preparer(m) { m.var.F = m.tirer(["8N1", "8E1", "8N2"]); m.var.D = m.tirer([1200, 9600, 19200]); m.fixer("Format", m.var.F); m.fixer("Débit", m.var.D); m.masquer("N", "Tb", "t", "eta", "cps"); m.cacher(/ms|µs/); m.cacherEtat(); },
      but: (m) => `Liaison en <b>${m.var.F}</b> à ${nf(m.var.D, 0)} bit/s. Combien de temps faut-il pour envoyer <b>un caractère</b> ?`,
      indice: `Compte les bits de la trame : 1 start, 8 données, 1 parité si le format a un E ou un O, puis 1 ou 2 stops. Ensuite t = ${fr("N<sub>bits</sub>", "D")}.`,
      reponse: (m) => (BITS[m.var.F] / m.var.D) * 1000,
      unite: "ms", tolerance: 2,
      bravo: (m) => `Trame ${m.var.F} : ${BITS[m.var.F]} bits. t = ${fr(BITS[m.var.F], nf(m.var.D, 0))} = ${nf3((BITS[m.var.F] / m.var.D) * 1000)} ms, pour 8 bits utiles seulement.`,
    },
    {
      titre: "Démasque le parasite",
      defi: true,
      preparer(m) { m.regler("Format", "8N1"); m.regler("Débit", 1200); m.fixer("Parasite", 1); },
      but: "Un parasite retourne le bit D2. Règle la liaison pour que le récepteur <b>détecte l'erreur</b> et qu'un caractère passe en moins de 1,2 ms.",
      indice: "Quel format ajoute un bit qui surveille le nombre de 1 ? Pour la durée, joue sur le débit.",
      reussi: (m) => /erreur détectée/.test(m.mesTexte("par")) && (BITS[m.choix("Format")] / m.choix("Débit")) * 1000 < 1.2,
      solution: [(m) => m.regler("Débit", 9600), (m) => m.regler("Format", "8E1")],
      bravo: "Avec un bit de parité, un bit retourné rend le nombre de 1 faux : l'erreur est vue, mais pas corrigée, il faut renvoyer le caractère. Attention : deux bits retournés dans la même trame passeraient inaperçus.",
    },
  ];

  /* ------------------------------------------------ Dynamique : lancer le robot */
  M["meca-dynamique"] = [
    {
      titre: "Démarre en douceur",
      preparer(m) { m.regler("Durée du démarrage", 0.3); m.fixer("Masse", 0.7); m.fixer("Rapport", 30); },
      but: "Le moteur chauffe si on lui demande plus de 1,5 mN·m. Règle la durée du démarrage pour rester <b>sous 1,5 mN·m</b>.",
      indice: "Plus le démarrage est court, plus l'accélération est forte, et plus le couple d'accélération J<sub>eq</sub>·α<sub>m</sub> est grand.",
      reussi: (m) => m.mes("Cm") <= 1.5,
      solution: (m) => m.regler("Durée du démarrage", 0.6),
      bravo: (m) => `Avec t<sub>d</sub> = ${f2(m.curseur("Durée du démarrage"))} s, C<sub>m</sub> = ${m.mesTexte("Cm")}. Rallonger le démarrage diminue seulement le couple d'accélération : le couple résistant, lui, ne change pas.`,
    },
    {
      titre: "L'effort au sol",
      type: "calcul",
      preparer(m) { m.var.m = m.tirer([0.5, 0.6, 0.8, 1]); m.var.t = m.tirer([0.25, 0.4, 0.5, 0.8]); m.fixer("Masse", m.var.m); m.fixer("Durée du démarrage", m.var.t); m.masquer("a", "F", "am", "J", "Ca", "Cr", "Cm", "w", "P"); m.cacher(/N$|m\/s²/); m.cacherEtat(); },
      but: (m) => `Le robot (${f2(m.var.m)} kg) passe de 0 à 0,80 m/s en ${f2(m.var.t)} s. Ses deux roues motrices poussent aussi contre la résistance au roulement, F<sub>r</sub> = 0,05·m·g. Calcule l'effort de <b>chaque roue</b> sur le sol (g = 9,81 N/kg).`,
      indice: `a = ${fr("Δv", "Δt")}, puis le principe fondamental : 2·F − F<sub>r</sub> = m·a. Deux roues se partagent l'effort.`,
      reponse: (m) => (m.var.m * (0.8 / m.var.t) + 0.05 * m.var.m * 9.81) / 2,
      unite: "N", tolerance: 2,
      bravo: (m) => { const v = m.var, a = 0.8 / v.t, F = 0.05 * v.m * 9.81; return `a = ${fr("0,80", f2(v.t))} = ${nf3(a)} m/s² ; F<sub>r</sub> = 0,05 × ${f2(v.m)} × 9,81 = ${nf3(F)} N. F = ${fr(`${f2(v.m)} × ${nf3(a)} + ${nf3(F)}`, "2")} = ${nf3((v.m * a + F) / 2)} N par roue.`; },
    },
    {
      titre: "Le départ le plus court",
      defi: true,
      preparer(m) { m.regler("Durée du démarrage", 0.5); m.regler("Masse", 0.5); m.fixer("Rapport", 30); m.var.vus = new Set(); },
      but: "Trouve la durée la plus courte <b>sans que les roues patinent</b>, pour un robot de 0,50 kg. Puis vérifie-la avec 1,00 kg.",
      indice: "Compare l'effort de chaque roue à f·N, le maximum que le sol peut encaisser. Ne touche pas au réducteur : il ne change rien à l'effort au sol.",
      reussi(m) { const M = m.curseur("Masse"); if (m.curseur("Durée du démarrage") === 0.2 && (M === 0.5 || M === 1)) m.var.vus.add(M); return m.var.vus.size === 2; },
      solution: [(m) => m.regler("Durée du démarrage", 0.2), (m) => m.regler("Masse", 1)],
      bravo: "t<sub>d</sub> = 0,20 s dans les deux cas. L'effort à fournir et l'adhérence du sol sont tous les deux proportionnels à la masse : un robot plus lourd ne démarre pas plus fort.",
    },
  ];

  /* ------------------------------------------------ Gravitation : se mettre en orbite */
  const GM = 6.67e-11 * 5.97e24, RT = 6.37e6, vCirc = (h) => Math.sqrt(GM / (RT + h * 1e3)) / 1e3;          // km/s
  M["phy-gravitation"] = [
    {
      titre: "En orbite à 400 km",
      preparer(m) { m.regler("Vitesse de lancement", 5.5); m.fixer("Altitude", 400); m.masquer("vc", "T", "vl"); },
      but: "À 5,5 km/s, le satellite retombe. Trouve la vitesse qui le met en <b>orbite circulaire</b> à 400 km.",
      indice: "Trop lent, il plonge vers la Terre ; trop rapide, il s'éloigne et l'orbite s'allonge. Encadre la bonne valeur, puis affine.",
      reussi: (m) => Math.abs(m.curseur("Vitesse de lancement") - vCirc(400)) < 0.035,
      solution: (m) => m.regler("Vitesse de lancement", 7.67),
      bravo: "7,67 km/s, environ 27 600 km/h : c'est l'allure de la station spatiale, qui fait le tour de la Terre en 1 h 32 min. La Terre l'attire toujours : il tombe, mais il avance assez vite pour la contourner.",
    },
    {
      titre: "Calcule la vitesse",
      type: "calcul",
      preparer(m) { m.var.h = m.tirer([500, 800, 1400, 20200]); m.fixer("Altitude", m.var.h); m.regler("Vitesse de lancement", 0); m.fixer("Vitesse de lancement", 0); m.masquer("vc", "T", "vl"); m.cacherEtat(); },
      but: (m) => `Un satellite tourne en cercle à <b>h = ${nf(m.var.h, 0)} km</b>. Calcule sa vitesse (rayon de la Terre 6 370 km, G·M = 3,98 × 10<sup>14</sup> m³/s²).`,
      indice: `r = R + h, en mètres. Puis v = √(${fr("G·M", "r")}), en m/s : divise par 1 000 pour les km/s.`,
      reponse: (m) => vCirc(m.var.h),
      unite: "km/s", tolerance: 1,
      bravo: (m) => { const r = RT + m.var.h * 1e3; return `r = 6 370 + ${nf(m.var.h, 0)} = ${nf(r / 1e3, 0)} km = ${p10(r)} m, puis v = √(${fr("3,98 × 10<sup>14</sup>", p10(r))}) = ${nf3(vCirc(m.var.h) * 1000)} m/s, soit ${nf3(vCirc(m.var.h))} km/s. La masse du satellite n'y change rien.`; },
    },
    {
      titre: "Immobile dans le ciel",
      defi: true,
      preparer(m) { m.regler("Altitude", 20000); m.regler("Vitesse de lancement", 4.5); },
      but: "Un satellite de télévision doit rester <b>au-dessus du même point</b> de l'équateur : un tour en 23 h 56 min. Trouve son altitude, puis la vitesse d'une orbite circulaire.",
      indice: "Règle d'abord l'altitude pour que la période sur l'orbite circulaire atteigne 23 h 56 min. Lis ensuite la vitesse qu'il faut à cette altitude.",
      reussi: (m) => Math.abs(m.curseur("Altitude") - 35790) <= 250 && Math.abs(m.curseur("Vitesse de lancement") - 3.07) <= 0.03,
      solution: [(m) => m.regler("Altitude", 35790), (m) => m.regler("Vitesse de lancement", 3.07)],
      bravo: "Environ 35 800 km d'altitude et 3,07 km/s : c'est l'orbite géostationnaire. Il n'y en a qu'une, au-dessus de l'équateur : tous les satellites de télévision s'y partagent la place.",
    },
  ];

  /* ------------------------------------------------ Schéma-bloc : la vitesse asservie */
  M["auto-schema-bloc"] = [
    {
      titre: "Moins de 2 % d'erreur",
      preparer(m) { m.regler("Gain K1", 0.5); m.fixer("Boucle", "BF"); m.fixer("Charge", 0); m.fixer("Consigne", 2000); },
      but: "Boucle fermée, sans charge. Règle le gain K1 pour que l'erreur statique soit d'<b>au plus 2 %</b>.",
      indice: `Sans charge, l'erreur vaut ${fr("1", "1 + H·K4")}. Plus le gain de boucle H·K4 est grand, plus l'erreur est petite.`,
      reussi: (m) => m.mes("es") <= 2,
      solution: (m) => m.regler("Gain K1", 4.3),
      bravo: "Il faut 1 + H·K4 ≥ 50, donc un gain de boucle d'au moins 49 : K1 = 4,1 V⁻¹ suffit. L'erreur diminue, mais ne s'annule jamais avec un simple gain.",
    },
    {
      titre: "L'erreur statique",
      type: "calcul",
      preparer(m) { m.var.k = m.tirer([0.5, 1, 1.5, 2, 3]); m.fixer("Boucle", "BF"); m.fixer("Charge", 0); m.fixer("Consigne", 2000); m.fixer("Gain K1", m.var.k); m.masquer("H", "B", "N", "eps", "es", "chute"); m.cacher(/écart|\d.*(tr\/min|V)$|^[−\d][\d\s,]*$/); m.cacherEtat(); },
      but: (m) => `K1 = ${nf(m.var.k, 1)} V⁻¹, K2 = 24, K3 = 250 (tr/min)/V et K4 = 0,002 V/(tr/min), sans charge. Calcule <b>l'erreur statique</b>, en % de la consigne.`,
      indice: `Gain de boucle : K1·K2·K3·K4. L'erreur relative vaut ${fr("1", "1 + K1·K2·K3·K4")}, puis × 100.`,
      reponse: (m) => 100 / (1 + 12 * m.var.k),
      unite: "%", tolerance: 2,
      bravo: (m) => { const B = 12 * m.var.k; return `K1·K2·K3·K4 = ${nf(m.var.k, 1)} × 24 × 250 × 0,002 = ${nf(B, 1)}. Erreur : ${fr("1", `1 + ${nf(B, 1)}`)} × 100 = ${nf3(100 / (1 + B))} %.`; },
    },
    {
      titre: "La boucle encaisse",
      defi: true,
      preparer(m) { m.regler("Boucle", "BO"); m.regler("Charge", 0); m.regler("Gain K1", 0.3); m.fixer("Consigne", 2000); m.var.c = null; },
      but: "En boucle <b>ouverte</b>, trouve la charge qui fait perdre 800 tr/min. Garde-la, ferme la boucle, et règle K1 pour ne plus perdre que <b>100 tr/min</b> au plus.",
      indice: `En boucle fermée, la chute est divisée par 1 + H·K4, avec H·K4 = 12·K1. Il faut diviser 800 par 8 au moins.`,
      reussi(m) { const c = m.curseur("Charge"), b = m.choix("Boucle"); if (b === "BO" && Math.abs(m.mes("chute") - 800) < 5) m.var.c = c; return m.var.c != null && b === "BF" && c === m.var.c && m.mes("chute") <= 100; },
      solution: [(m) => m.regler("Charge", 0.04), (m) => m.regler("Boucle", "BF"), (m) => m.regler("Gain K1", 1)],
      bravo: (m) => `À 0,04 N·m, la boucle ouverte perd 800 tr/min ; la boucle fermée n'en perd plus que ${nf3(800 / (1 + 12 * m.curseur("Gain K1")))} avec K1 = ${nf(m.curseur("Gain K1"), 1)} V⁻¹. Elle voit la vitesse baisser, et augmente la commande toute seule.`,
    },
  ];

  /* ------------------------------------------------ Performances : précision, rapidité, amortissement */
  M["auto-performances"] = [
    {
      titre: "Sans dépasser",
      preparer(m) { m.regler("Gain proportionnel", 0.5); m.fixer("Perturbation", 0); },
      but: "Le robot dépasse sa cible. Supprime <b>tout dépassement</b>, en gardant un temps de réponse d'au plus 2,3 s.",
      indice: "Baisse le gain : la commande est moins forte, le robot prend moins d'élan. Mais trop bas, il devient lent.",
      reussi: (m) => m.mesTexte("D") === "aucun" && m.mes("t5") <= 2.3 && !/>/.test(m.mesTexte("t5")),
      solution: (m) => m.regler("Gain proportionnel", 0.11),
      bravo: (m) => `Kp = ${nf(m.curseur("Gain proportionnel"))} V/cm : aucun dépassement et t<sub>5%</sub> = ${m.mesTexte("t5")}. Un robot qui se gare au bord d'un ring n'a pas le droit de dépasser, même un peu.`,
    },
    {
      titre: "L'erreur dans la pente",
      type: "calcul",
      preparer(m) { m.var.k = m.tirer([0.1, 0.16, 0.2, 0.25, 0.4]); m.fixer("Gain proportionnel", m.var.k); m.fixer("Perturbation", 8); m.masquer("eps", "th"); m.cacher(/%/); m.cacherEtat(); },
      but: (m) => `La consigne est de 50 cm, mais dans la pente le robot s'arrête à <b>${nf3(50 - 0.8 / m.var.k)} cm</b>. Calcule l'erreur statique, en % de la consigne.`,
      indice: `ε<sub>s</sub> = ${fr("|x<sub>c</sub> − s<sub>∞</sub>|", "x<sub>c</sub>")} × 100 : la référence est la consigne, pas la valeur atteinte.`,
      reponse: (m) => (0.8 / m.var.k / 50) * 100,
      unite: "%", tolerance: 2,
      bravo: (m) => `Écart : 50 − ${nf3(50 - 0.8 / m.var.k)} = ${nf3(0.8 / m.var.k)} cm. ε<sub>s</sub> = ${fr(nf3(0.8 / m.var.k), "50")} × 100 = ${nf3(1.6 / m.var.k)} %. Il s'arrête quand la commande Kp·ε compense juste la pente.`,
    },
    {
      titre: "Le plus rapide",
      defi: true,
      preparer(m) { m.regler("Gain proportionnel", 0.4); m.fixer("Perturbation", 0); },
      but: "Trouve le gain Kp qui donne le temps de réponse à 5 % <b>le plus court</b> de tous.",
      indice: "Ce n'est ni le plus petit gain, ni le plus grand. Surveille le dépassement : tant qu'il reste dans la bande des 5 %, il ne rallonge pas le temps de réponse.",
      reussi: (m) => m.mes("t5") <= 1.25 && !/>/.test(m.mesTexte("t5")),
      solution: (m) => m.regler("Gain proportionnel", 0.17),
      bravo: "Kp = 0,17 V/cm : 1,22 s, avec 4,5 % de dépassement. Juste au-dessus, le dépassement sort de la bande des 5 % et le temps de réponse saute à 1,9 s. Un petit dépassement fait gagner du temps ; un grand en fait perdre.",
    },
  ];

  /* ------------------------------------------------ Correcteur : P ou PI */
  M["auto-correcteur"] = [
    {
      titre: "Annule l'erreur",
      preparer(m) { m.regler("Correcteur", 0); m.regler("Gain intégral", 0.4); m.fixer("Gain proportionnel", 0.3); m.fixer("Perturbation", 8); },
      but: "Dans la pente, le correcteur P laisse une erreur de 5,3 %. Fais-la descendre <b>sous 0,5 %</b>, avec un dépassement d'au plus 20 %.",
      indice: "Quel correcteur continue de pousser tant qu'il reste un écart ? Ensuite, baisse Ki si ça dépasse trop.",
      reussi: (m) => m.choix("Correcteur") === 1 && m.mes("eps") <= 0.5 && aucun(m, "D", 20) && m.mesTexte("eps") !== "—",
      solution: [(m) => m.regler("Correcteur", 1), (m) => m.regler("Gain intégral", 0.12)],
      bravo: (m) => `Avec le PI et Ki = ${nf(m.curseur("Gain intégral"))}, l'erreur tombe à ${m.mesTexte("eps")} : l'action intégrale additionne l'écart et pousse jusqu'à ce qu'il disparaisse. Trop de Ki, et le robot oscille.`,
    },
    {
      titre: "Quel gain faut-il ?",
      type: "calcul",
      preparer(m) { m.var.e = m.tirer([2, 2.5, 4, 5]); m.fixer("Correcteur", 0); m.fixer("Gain proportionnel", 0.6); m.fixer("Perturbation", 8); m.masquer("eps", "th", "sinf"); m.cacher(/%|s∞|cm$/); m.cacherEtat(); },
      but: (m) => `Correcteur P seul. La pente freine le robot de d = 8 cm/s, et l'écart qui reste vaut ${fr("d", "K<sub>v</sub>·K<sub>p</sub>")}, avec K<sub>v</sub> = 10 (cm/s)/V. Quel gain K<sub>p</sub> ne laisse que <b>${nf(m.var.e, 1)} cm</b> d'écart ?`,
      indice: `Retourne la formule : K<sub>p</sub> = ${fr("d", "K<sub>v</sub>·ε")}.`,
      reponse: (m) => 8 / (10 * m.var.e),
      unite: "V/cm", tolerance: 1,
      bravo: (m) => `K<sub>p</sub> = ${fr("8", `10 × ${nf(m.var.e, 1)}`)} = ${nf3(0.8 / m.var.e)} V/cm. Pour annuler l'écart, il faudrait un gain infini : c'est là qu'on ajoute l'action intégrale.`,
    },
    {
      titre: "Tout le cahier des charges",
      defi: true,
      preparer(m) { m.regler("Gain proportionnel", 0.4); m.regler("Gain intégral", 0.2); m.fixer("Correcteur", 1); m.fixer("Perturbation", 8); },
      but: "Règle Kp et Ki pour tenir, dans la pente : erreur ≤ 2 %, dépassement ≤ <b>10 %</b> et temps de réponse ≤ 2 s.",
      indice: "Commence par un Kp modéré, qui dépasse peu tout seul. Puis ajoute Ki par très petites touches : à peine quelques centièmes.",
      reussi: (m) => m.mes("eps") <= 2 && aucun(m, "D", 10) && m.mes("t5") <= 2 && !/>/.test(m.mesTexte("t5")),
      solution: [(m) => m.regler("Gain proportionnel", 0.17), (m) => m.regler("Gain intégral", 0.02)],
      bravo: (m) => `Kp = ${nf(m.curseur("Gain proportionnel"))} et Ki = ${nf(m.curseur("Gain intégral"))} : erreur ${m.mesTexte("eps")}, dépassement ${m.mesTexte("D")}, t<sub>5%</sub> = ${m.mesTexte("t5")}. Régler un correcteur, c'est toujours chercher ce compromis.`,
    },
  ];

  /* ------------------------------------------------ Liaisons : compter les mobilités */
  const LIA = {
    piv: ["pivot", 1, "une seule rotation, et aucune translation"], gli: ["glissière", 1, "une seule translation, et aucune rotation"], pg: ["pivot glissant", 2, "une translation et une rotation, indépendantes, le long du même axe"],
    rot: ["rotule", 3, "les trois rotations, et aucune translation"], ap: ["appui plan", 3, "deux translations et une rotation"], sd: ["sphérique à doigt", 2, "deux rotations, et aucune translation"],
    la: ["linéaire annulaire", 4, "une translation et trois rotations"], pon: ["ponctuelle", 5, "deux translations et trois rotations"],
  };
  const essayer6 = (m) => m.zone._registre.curseurs.forEach((c) => c.set(5));
  M["meca-liaisons"] = [
    {
      titre: "Retrouve la liaison",
      preparer(m) { m.var.k = m.tirer(["pg", "rot", "ap", "gli"]); m.regler("Liaison", "enc"); },
      but: (m) => `Trouve la liaison qui autorise <b>${LIA[m.var.k][2]}</b>. Prouve-le en essayant les 6 mouvements.`,
      indice: "Choisis une liaison, puis essaie chaque curseur (ou le bouton « Essayer les 6 mouvements ») : la pièce suit, ou elle bloque.",
      reussi: (m) => m.choix("Liaison") === m.var.k && m.mes("ess") === 6,
      solution: [(m) => m.regler("Liaison", m.var.k), essayer6],
      bravo: (m) => `C'est la liaison ${LIA[m.var.k][0]} : ${LIA[m.var.k][1]} degré${LIA[m.var.k][1] > 1 ? "s" : ""} de liberté. Les autres mouvements bloquent : ce sont eux qui transmettent des efforts.`,
    },
    {
      titre: "Degrés de liaison",
      type: "calcul",
      preparer(m) { m.var.k = m.tirer(Object.keys(LIA)); m.regler("Liaison", m.var.k); m.fixer("Liaison", m.var.k); m.masquer("ddl", "dl", "tor", "mob"); m.cacherEtat(); },
      but: (m) => `La liaison <b>${LIA[m.var.k][0]}</b> autorise ${LIA[m.var.k][2]}. Combien a-t-elle de <b>degrés de liaison</b>, c'est-à-dire de mouvements bloqués ?`,
      indice: "Dans l'espace, il y a 6 mouvements possibles : 3 translations et 3 rotations. Degrés de liaison = 6 − degrés de liberté.",
      reponse: (m) => 6 - LIA[m.var.k][1],
      unite: "", tolerance: 0,
      bravo: (m) => `6 − ${LIA[m.var.k][1]} = ${6 - LIA[m.var.k][1]} mouvements bloqués, donc ${6 - LIA[m.var.k][1]} composante${6 - LIA[m.var.k][1] > 1 ? "s" : ""} dans le torseur des actions transmissibles.`,
    },
    {
      titre: "Elle tourne, donc elle avance",
      defi: true,
      preparer(m) { m.regler("Liaison", "pg"); },
      but: "Dans une seule liaison, la pièce tourne et avance, mais n'a qu'<b>un seul</b> degré de liberté. Trouve-la et essaie ses 6 mouvements.",
      indice: "Cherche une liaison où on ne peut pas faire tourner la pièce sans la faire avancer. Il y en a une dans chaque bouchon de bouteille.",
      reussi: (m) => m.choix("Liaison") === "hel" && m.mes("ess") === 6,
      solution: [(m) => m.regler("Liaison", "hel"), essayer6],
      bravo: "La liaison hélicoïdale : à chaque tour, la vis avance d'un pas. Rotation et translation sont liées, elles ne comptent que pour un seul degré de liberté. Dans la pivot glissant, elles sont libres : cela en fait deux.",
    },
  ];

  /* ------------------------------------------------ Aérodynamique : la traînée */
  const tr = (v, S, C) => 0.5 * 1.29 * S * C * (v / 3.6) ** 2;
  M["meca-fluides"] = [
    {
      titre: "Une traînée quadruplée",
      preparer(m) { m.regler("Vitesse v", 60); m.fixer("Forme", 0.32); m.fixer("Maître-couple", 2.2); },
      but: `À 60 km/h, la traînée de cette voiture vaut ${nf3(tr(60, 2.2, 0.32))} N. Trouve la vitesse où elle est <b>quatre fois plus grande</b>.`,
      indice: "La traînée dépend de v². Pour la multiplier par 4, par combien faut-il multiplier la vitesse ?",
      reussi: (m) => Math.abs(m.curseur("Vitesse v") - 120) <= 1,
      solution: (m) => m.regler("Vitesse v", 120),
      bravo: "Vitesse doublée, traînée multipliée par 2² = 4, et puissance multipliée par 2³ = 8 : de 60 à 120 km/h, le moteur doit fournir huit fois plus contre l'air.",
    },
    {
      titre: "Calcule la traînée",
      type: "calcul",
      preparer(m) { const c = m.tirer([[0.25, 2], [0.32, 2.2], [0.45, 2.8], [0.8, 6]]); m.var.C = c[0]; m.var.S = c[1]; m.var.v = m.tirer([50, 80, 90, 110]); m.fixer("Forme", c[0]); m.fixer("Maître-couple", c[1]); m.fixer("Vitesse v", m.var.v); m.masquer("v", "T", "P", "x4"); m.cacher(/N$|kW|kN/); m.cacherEtat(); },
      but: (m) => `Un véhicule roule à <b>${m.var.v} km/h</b> : C<sub>x</sub> = ${nf(m.var.C)}, maître-couple S = ${nf(m.var.S, 1)} m². Calcule sa traînée (air : ρ = 1,29 kg/m³).`,
      indice: `Convertis d'abord la vitesse : ${fr("km/h", "3,6")} donne des m/s. Puis T = ½·ρ·S·C<sub>x</sub>·v².`,
      reponse: (m) => tr(m.var.v, m.var.S, m.var.C),
      unite: "N", tolerance: 2,
      bravo: (m) => { const v = m.var; return `v = ${fr(v.v, "3,6")} = ${nf3(v.v / 3.6)} m/s. T = ½ × 1,29 × ${nf(v.S, 1)} × ${nf(v.C)} × ${nf3(v.v / 3.6)}² = ${nf3(tr(v.v, v.S, v.C))} N.`; },
    },
    {
      titre: "Le camion bridé",
      defi: true,
      preparer(m) { m.regler("Vitesse v", 110); m.fixer("Forme", 0.8); m.fixer("Maître-couple", 6); },
      but: "Ce camion (C<sub>x</sub> = 0,80, S = 6 m²) ne doit pas dépenser plus de <b>30 kW</b> contre l'air. Quelle est sa plus grande vitesse, au km/h près ?",
      indice: "La puissance dépend de v³ : un petit ralentissement la fait beaucoup baisser. Encadre 30 kW entre deux vitesses qui se suivent.",
      reussi: (m) => m.curseur("Vitesse v") === 76,
      solution: (m) => m.regler("Vitesse v", 76),
      bravo: "76 km/h : 29,1 kW. À 77 km/h, on passe déjà à 30,3 kW. À 110 km/h, il en faudrait 88 : presque trois fois plus. Rouler un peu moins vite est l'économie la plus simple.",
    },
  ];

  /* ------------------------------------------------ Circuits : le pont diviseur */
  M["ener-circuits"] = [
    {
      titre: "3 V à partir de 12 V",
      preparer(m) { m.regler("Résistance R 1", 10); m.regler("Résistance R 2", 10); m.fixer("Tension E", 12); m.fixer("Charge", "vide"); },
      but: "La batterie donne 12 V, l'entrée du capteur en veut <b>3 V</b>. Règle R<sub>1</sub> et R<sub>2</sub>, sans charge.",
      indice: `U<sub>2</sub> doit être le quart de E : ${fr("R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")} = ${fr("1", "4")}. Combien de fois R<sub>1</sub> doit-elle être plus grande que R<sub>2</sub> ?`,
      reussi: (m) => Math.abs(m.mes("U2") - 3) < 0.05,
      solution: (m) => m.regler("Résistance R 1", 30),
      bravo: (m) => `R<sub>1</sub> = ${m.curseur("Résistance R 1")} kΩ et R<sub>2</sub> = ${m.curseur("Résistance R 2")} kΩ : R<sub>1</sub> vaut trois fois R<sub>2</sub>, elle garde les trois quarts de la tension. Tous les couples dans ce rapport conviennent à vide.`,
    },
    {
      titre: "Le pont à vide",
      type: "calcul",
      preparer(m) { const c = m.tirer([[10, 22], [33, 10], [22, 47], [47, 15], [15, 33]]); m.var.a = c[0]; m.var.b = c[1]; m.var.E = m.tirer([5, 9, 12]); m.fixer("Tension E", m.var.E); m.fixer("Résistance R 1", c[0]); m.fixer("Résistance R 2", c[1]); m.fixer("Charge", "vide"); m.masquer("I", "U1", "U2", "I2", "U2v", "ec", "P"); m.cacher(/\d.*(V|mA|µA)$/); m.cacherEtat(); },
      but: (m) => `E = ${nf(m.var.E, 1)} V, R<sub>1</sub> = ${m.var.a} kΩ, R<sub>2</sub> = ${m.var.b} kΩ, rien n'est branché sur la sortie. Calcule <b>U<sub>2</sub></b>.`,
      indice: `Pont diviseur : U<sub>2</sub> = E·${fr("R<sub>2</sub>", "R<sub>1</sub> + R<sub>2</sub>")}. Les kΩ se simplifient.`,
      reponse: (m) => (m.var.E * m.var.b) / (m.var.a + m.var.b),
      unite: "V", tolerance: 2,
      bravo: (m) => { const v = m.var; return `U<sub>2</sub> = ${nf(v.E, 1)} × ${fr(v.b, `${v.a} + ${v.b}`)} = ${nf3((v.E * v.b) / (v.a + v.b))} V.`; },
    },
    {
      titre: "Un pont qui tient",
      defi: true,
      preparer(m) { m.regler("Résistance R 1", 22); m.regler("Résistance R 2", 22); m.fixer("Tension E", 12); m.fixer("Charge", 10); },
      but: "Il faut 6 V à vide, et une charge de 10 kΩ ne doit pas faire bouger la sortie de <b>plus de 5 %</b>. Règle R<sub>1</sub> et R<sub>2</sub>.",
      indice: "La charge prend du courant au pont. Pour qu'elle ne le dérange pas, R<sub>2</sub> doit être beaucoup plus petite qu'elle.",
      reussi: (m) => Math.abs(m.mes("U2v") - 6) < 0.05 && m.mes("ec") <= 5,
      solution: [(m) => m.regler("Résistance R 1", 1), (m) => m.regler("Résistance R 2", 1)],
      bravo: "R<sub>1</sub> = R<sub>2</sub> = 1 kΩ : la charge est dix fois plus grande que R<sub>2</sub>, l'écart tombe à 4,8 %. Le prix à payer : le pont consomme 6 mA en permanence. C'est pourquoi on préfère souvent un régulateur.",
    },
  ];

  /* ------------------------------------------------ Sources : la pension du motu */
  M["ener-sources"] = [
    {
      titre: "Sans vent",
      preparer(m) { m.regler("Nombre de panneaux", 4); m.fixer("Vitesse des alizés", 0); m.fixer("Ensoleillement", 5); m.fixer("Longueur des pales", 1.2); },
      but: "L'éolienne est en panne. Combien de panneaux faut-il au moins pour que la pension reste <b>autonome</b> ?",
      indice: "Ajoute des panneaux jusqu'à ce que le réservoir finisse la journée au moins aussi plein qu'à minuit : le bilan doit passer au-dessus de 0 g.",
      reussi: (m) => m.curseur("Nombre de panneaux") === 10 && m.etat().ok,
      solution: (m) => m.regler("Nombre de panneaux", 10),
      bravo: "10 panneaux : ils produisent 20 kWh pour 8 kWh consommés. Il faut produire deux fois et demie la consommation, parce que l'hydrogène ne rend la nuit que 29 % de ce qu'il a reçu le jour.",
    },
    {
      titre: "L'énergie du soleil",
      type: "calcul",
      preparer(m) { m.var.n = m.tirer([3, 5, 6, 8, 11]); m.var.h = m.tirer([4.4, 5.4, 6.1]); m.fixer("Nombre de panneaux", m.var.n); m.fixer("Ensoleillement", m.var.h); m.masquer("kc", "pv", "es", "ed", "er", "dm"); m.cacher(/kWh/); m.cacherEtat(); },
      but: (m) => `<b>${m.var.n} panneaux</b> de 400 Wc reçoivent l'équivalent de ${nf(m.var.h, 1)} h de plein soleil. Calcule l'énergie produite dans la journée.`,
      indice: "E = n·P<sub>c</sub>·h. Avec des kilowatts-crête et des heures, tu obtiens des kilowattheures.",
      reponse: (m) => m.var.n * 0.4 * m.var.h,
      unite: "kWh", tolerance: 2,
      bravo: (m) => `E = ${m.var.n} × 0,400 × ${nf(m.var.h, 1)} = ${nf3(m.var.n * 0.4 * m.var.h)} kWh. Les ${nf(m.var.h, 1)} h ne sont pas la durée du jour : c'est la durée de plein soleil qui donnerait la même énergie.`,
    },
    {
      titre: "Les pales les plus courtes",
      defi: true,
      preparer(m) { m.regler("Longueur des pales", 0.6); m.fixer("Nombre de panneaux", 3); m.fixer("Ensoleillement", 5); m.fixer("Vitesse des alizés", 8); },
      but: "Le toit ne porte que 3 panneaux, et les alizés soufflent à 8 m/s. Trouve les <b>pales les plus courtes</b> qui rendent la pension autonome.",
      indice: "La puissance de l'éolienne dépend du carré de la longueur des pales : quelques centimètres comptent. Avance de 0,1 m en 0,1 m.",
      reussi: (m) => m.curseur("Longueur des pales") === 1 && m.etat().ok,
      solution: (m) => m.regler("Longueur des pales", 1),
      bravo: "1,0 m suffit : l'éolienne tourne aussi la nuit, quand les panneaux ne donnent rien. Le vent évite de passer par l'hydrogène, qui perd 70 % de l'énergie.",
    },
  ];

  /* ------------------------------------------------ Conception : la matrice de décision */
  const NOTES = [[5, 3, 2], [5, 1, 3], [1, 4, 5], [1, 5, 5], [2, 5, 3]], POIDS = ["Poids du coût", "Poids de l'autonomie", "Poids des émissions", "Poids du bruit", "Poids de l'entretien"], SOLU = ["du hors-bord thermique", "du moteur électrique", "de l'électrique + solaire"];
  const poids = (m, w, fixe) => w.forEach((x, i) => (fixe ? m.fixer : m.regler)(POIDS[i], x));
  M["innov-conception"] = [
    {
      titre: "Le retour du thermique",
      preparer(m) { poids(m, [2, 3, 2, 2, 1]); m.regler("Autonomie minimale", 30); m.regler("Flexibilité", 0); },
      but: "Change les poids des critères pour que le <b>hors-bord thermique</b> l'emporte.",
      indice: "Regarde les critères où il a 5 pastilles, et ceux où il n'en a qu'une. Donne du poids aux premiers.",
      reussi: (m) => /^thermique/.test(m.mesTexte("ret")),
      solution: (m) => m.regler("Poids du coût", 5),
      bravo: "Les notes n'ont pas bougé : seules les priorités ont changé. C'est pour cela qu'on fixe et qu'on justifie les poids <b>avant</b> de noter les solutions, d'après le cahier des charges.",
    },
    {
      titre: "Calcule un score",
      type: "calcul",
      preparer(m) { m.var.j = m.tirer([0, 1, 2]); m.var.w = [1, 2, 3, 4, 5].map(() => m.entre(1, 5)); poids(m, m.var.w, true); m.fixer("Autonomie minimale", 0); m.masquer("sT", "sE", "sS", "ret"); m.cacher((t) => /points/.test(t.textContent) || (/^\d+$/.test(t.textContent) && +t.getAttribute("x") > 160)); m.cacherEtat(); },          // les produits poids × note
      but: (m) => `Les poids sont ${m.var.w.join(", ")} (dans l'ordre du tableau). Calcule le <b>score ${SOLU[m.var.j]}</b> : compte ses pastilles, une par point.`,
      indice: "Pour chaque critère, multiplie le poids par la note. Puis additionne les cinq produits.",
      reponse: (m) => m.var.w.reduce((s, w, i) => s + w * NOTES[i][m.var.j], 0),
      unite: "points", tolerance: 0,
      bravo: (m) => `${m.var.w.map((w, i) => `${w} × ${NOTES[i][m.var.j]}`).join(" + ")} = ${m.var.w.reduce((s, w, i) => s + w * NOTES[i][m.var.j], 0)} points.`,
    },
    {
      titre: "L'électrique tout seul",
      defi: true,
      preparer(m) { poids(m, [2, 3, 2, 2, 1]); m.fixer("Poids des émissions", 2); m.fixer("Poids du bruit", 2); m.regler("Autonomie minimale", 30); m.regler("Flexibilité", 0); },
      but: "Fais gagner le <b>moteur électrique</b> seul, sans toucher aux poids du CO₂ et du bruit.",
      indice: "Deux obstacles : il ne tient que 25 km, et l'autonomie exigée l'élimine tant qu'elle est impérative. Ensuite, cherche les critères où il a de meilleures notes que l'électrique + solaire.",
      reussi: (m) => /^électrique ·|^électrique$/.test(m.mesTexte("ret").replace(/\s+/g, " ").trim()) || (/^électrique/.test(m.mesTexte("ret")) && !/solaire/.test(m.mesTexte("ret"))),
      solution: [(m) => m.regler("Autonomie minimale", 20), (m) => m.regler("Poids de l'autonomie", 0), (m) => m.regler("Poids de l'entretien", 5), (m) => m.regler("Poids du coût", 5)],
      bravo: "Il fallait d'abord lever l'exigence d'autonomie (la baisser à 25 km, ou la rendre négociable), puis donner du poids au coût et à l'entretien. Pour un bateau qui reste dans le lagon, ce choix se défend.",
    },
  ];

  /* ------------------------------------------------ Convertisseur : le hacheur et la MLI */
  M["ener-convertisseur"] = [
    {
      titre: "1 800 tr/min",
      preparer(m) { m.regler("Rapport cyclique", 0.3); m.fixer("Tension U", 12); m.fixer("Diode", "oui"); },
      but: "Sous 12 V, le moteur ferait 3 000 tr/min à pleine tension. Règle le rapport cyclique pour qu'il tourne à <b>1 800 tr/min</b>.",
      indice: `La vitesse suit la tension moyenne, donc α : ${fr("1 800", "3 000")}.`,
      reussi: (m) => Math.abs(m.curseur("Rapport cyclique") - 0.6) < 0.005,
      solution: (m) => m.regler("Rapport cyclique", 0.6),
      bravo: `α = ${fr("1 800", "3 000")} = 0,60 : le moteur reçoit 12 V pendant 60 % du temps, soit 7,2 V en moyenne. Le transistor ne fait que s'ouvrir et se fermer : il chauffe très peu.`,
    },
    {
      titre: "Le nombre à envoyer",
      type: "calcul",
      preparer(m) { m.var.U = m.tirer([12, 15, 20, 24]); m.var.a = m.tirer([0.25, 0.4, 0.6, 0.75]); m.fixer("Tension U", m.var.U); m.fixer("Rapport cyclique", 0.5); m.masquer("n", "um", "N", "ton"); m.cacherEtat(); },
      but: (m) => `La batterie donne ${m.var.U} V. Quel nombre n mettre dans <code>analogWrite(broche, n)</code> pour que le moteur reçoive <b>${nf(m.var.a * m.var.U)} V en moyenne</b> ?`,
      indice: `α = ${fr("⟨u⟩", "U")}. La MLI est sur 8 bits : n va de 0 (jamais fermé) à 255 (toujours fermé).`,
      reponse: (m) => Math.round(m.var.a * 255),
      unite: "", tolerance: 1,
      bravo: (m) => `α = ${fr(nf(m.var.a * m.var.U), m.var.U)} = ${nf(m.var.a)}, puis n = ${nf(m.var.a)} × 255 ≈ ${Math.round(m.var.a * 255)}.`,
    },
    {
      titre: "Un courant lisse",
      defi: true,
      preparer(m) { m.regler("Fréquence", 490); m.regler("Rapport cyclique", 0.5); m.fixer("Tension U", 24); m.fixer("Diode", "oui"); },
      but: "La batterie passe à 24 V, mais le moteur veut toujours <b>6 V en moyenne</b>, avec une ondulation du courant d'au plus 0,05 A.",
      indice: "Règle d'abord α pour les 6 V. Ensuite, découpe plus vite : le courant n'a plus le temps de monter ni de descendre.",
      reussi: (m) => Math.abs(m.mes("um") - 6) < 0.13 && m.mes("di") <= 0.05,
      solution: [(m) => m.regler("Rapport cyclique", 0.25), (m) => m.regler("Fréquence", 20000)],
      bravo: "α = 0,25 et 20 kHz : l'ondulation tombe à 0,023 A, quarante fois moins qu'à 490 Hz. En plus, on n'entend plus le moteur siffler : au-delà de 20 kHz, l'oreille ne perçoit plus rien.",
    },
  ];

  /* ------------------------------------------------ Environnement : le cycle de vie */
  const PROD = { tel: ["Un smartphone", 4], clim: ["Un climatiseur", 1200], scoot: ["Un scooter électrique", 180] };
  M["dd-environnement"] = [
    {
      titre: "Quand le transport domine",
      preparer(m) { m.regler("Produit", "tel"); m.regler("Durée d'utilisation", 3); m.regler("Transport", "bateau"); m.regler("Électricité", "ile"); m.regler("Part de matière", 0); },
      but: "Trouve un cas où c'est le <b>transport</b> qui émet le plus de CO₂.",
      indice: "Transport = masse × distance × facteur d'émission. Quel mode de transport émet le plus ? Et quel produit est le plus lourd ?",
      reussi: (m) => /^transport/i.test(m.mesTexte("dom")),
      solution: [(m) => m.regler("Produit", "scoot"), (m) => m.regler("Transport", "avion")],
      bravo: "Un produit lourd qui voyage en avion : 0,80 kg de CO₂ par tonne et par kilomètre, contre 0,015 en bateau, plus de cinquante fois moins. Pour une île, choisir le bateau compte énormément.",
    },
    {
      titre: "La phase d'utilisation",
      type: "calcul",
      preparer(m) { m.var.p = m.tirer(Object.keys(PROD)); m.var.N = m.tirer([2, 4, 5, 8, 10]); m.var.e = m.tirer(["ile", "pv"]); m.fixer("Produit", m.var.p); m.fixer("Durée d'utilisation", m.var.N); m.fixer("Électricité", m.var.e); m.masquer("tot", "dom", "an", "u", "gr"); m.cacher(/^\d|%|total/); m.cacherEtat(); },
      but: (m) => `${PROD[m.var.p][0]} consomme ${nf(PROD[m.var.p][1], 0)} kWh par an. On le garde <b>${m.var.N} ans</b>, avec l'électricité ${m.var.e === "ile" ? "du réseau (0,65" : "de panneaux solaires (0,05"} kg CO₂ éq par kWh). Combien émet son utilisation ?`,
      indice: "Énergie d'une année × nombre d'années × facteur d'émission.",
      reponse: (m) => PROD[m.var.p][1] * m.var.N * (m.var.e === "ile" ? 0.65 : 0.05),
      unite: "kg CO₂ éq", tolerance: 2,
      bravo: (m) => { const F = m.var.e === "ile" ? 0.65 : 0.05, E = PROD[m.var.p][1]; return `${nf(E, 0)} × ${m.var.N} × ${nf(F)} = ${nf3(E * m.var.N * F)} kg CO₂ éq. ${m.var.e === "ile" ? "Avec des panneaux solaires, ce serait treize fois moins." : "Avec le réseau de l'île, ce serait treize fois plus."}`; },
    },
    {
      titre: "Moins de 10 kg par an",
      defi: true,
      preparer(m) { m.regler("Produit", "tel"); m.fixer("Produit", "tel"); m.fixer("Durée d'utilisation", 5); m.regler("Transport", "avion"); m.regler("Électricité", "ile"); m.regler("Part de matière", 0); },
      but: "Un smartphone gardé 5 ans. Fais descendre son bilan <b>sous 10 kg CO₂ éq par année</b> d'utilisation.",
      indice: "Un seul levier ne suffit pas : change le transport, l'électricité et la part de matière recyclée. Regarde à chaque fois ce que tu gagnes.",
      reussi: (m) => m.mes("an") < 10,
      solution: [(m) => m.regler("Transport", "bateau"), (m) => m.regler("Électricité", "pv"), (m) => m.regler("Part de matière", 70)],
      bravo: "Il faut les trois leviers à la fois, et la fabrication reste la plus lourde. Le meilleur levier, c'est encore de le garder longtemps : venu par bateau et gardé 8 ans, il passe sous 10 kg par an sans rien changer d'autre.",
    },
  ];

  /* ------------------------------------------------ Condensateur : charge et énergie */
  M["phy-electricite"] = [
    {
      titre: "Un condensateur lent",
      preparer(m) { m.regler("Résistance R", 10); m.regler("Capacité C", 100); },
      but: "La lampe d'une cage d'escalier doit s'éteindre lentement. Règle R et C pour obtenir une constante de temps <b>τ = 4,7 s</b>.",
      indice: "τ = R·C, avec R en ohms et C en farads : 10 kΩ et 100 µF donnent 1 s.",
      reussi: (m) => Math.abs((m.curseur("Résistance R") * m.choix("Capacité C")) / 1000 - 4.7) < 0.02,
      solution: (m) => m.regler("Résistance R", 47),
      bravo: (m) => `${m.curseur("Résistance R")} kΩ × ${nf(m.choix("Capacité C"), 0)} µF = 4,7 s. Plusieurs couples conviennent : seul le produit R·C compte pour la durée.`,
    },
    {
      titre: "L'énergie stockée",
      type: "calcul",
      preparer(m) { m.var.C = m.tirer([100, 470, 1000]); m.var.E = m.tirer([5, 6, 9, 12]); m.fixer("Capacité C", m.var.C); m.fixer("Tension E", m.var.E); m.masquer("W", "q"); m.cacherEtat(); },
      but: (m) => `Un condensateur de <b>${nf(m.var.C, 0)} µF</b> est chargé sous <b>${nf(m.var.E, 1)} V</b>. Calcule l'énergie qu'il stocke, en millijoules.`,
      indice: "W = ½·C·E², avec C en farads (1 µF = 10<sup>−6</sup> F). Le résultat est en joules : multiplie par 1 000.",
      reponse: (m) => (0.5 * m.var.C * m.var.E ** 2) / 1000,
      unite: "mJ", tolerance: 2,
      bravo: (m) => `W = ½ × ${nf(m.var.C, 0)} × 10<sup>−6</sup> × ${nf(m.var.E, 1)}² = ${nf3((0.5 * m.var.C * m.var.E ** 2) / 1000)} mJ. La tension est au carré : la doubler multiplie l'énergie par 4.`,
    },
    {
      titre: "Plein, vite et sans casse",
      defi: true,
      preparer(m) { m.regler("Résistance R", 10); m.regler("Capacité C", 470); m.regler("Tension E", 6); },
      but: "Il faut stocker au moins <b>50 mJ</b>, charger en 10 s au plus (5τ), et ne jamais demander plus de <b>6 mA</b> au générateur.",
      indice: `L'énergie choisit C et E. Puis R est prise en étau : assez petite pour charger vite, assez grande pour limiter le courant de départ ${fr("E", "R")}.`,
      reussi: (m) => { const R = m.curseur("Résistance R"), C = m.choix("Capacité C"), E = m.curseur("Tension E"); return (0.5 * C * E * E) / 1000 >= 50 - 1e-9 && (5 * R * C) / 1000 <= 10 + 1e-9 && E / R <= 6 + 1e-9; },
      solution: [(m) => m.regler("Capacité C", 1000), (m) => m.regler("Tension E", 12), (m) => m.regler("Résistance R", 2)],
      bravo: (m) => `C = 1 000 µF, E = ${nf(m.curseur("Tension E"), 1)} V et R = 2 kΩ : charge en 5 × 2 = 10 s, courant de départ ${nf3(m.curseur("Tension E") / 2)} mA. Avec 1 kΩ, le courant serait trop fort ; avec 3 kΩ, la charge trop longue.`,
    },
  ];
})(window.SIP);
