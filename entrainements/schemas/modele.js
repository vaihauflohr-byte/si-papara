/* =====================================================================
   Atelier schémas — le MODÈLE (aucun accès à la page : marche aussi dans Node)
   - le catalogue des symboles : bornes (position sur la grille, numéro), paramètres, préfixe du repère ;
   - la géométrie : rotation, boîte d'un symbole, bornes à leur place sur la feuille ;
   - la liste des liaisons (« netlist ») : ce qui est relié à quoi, d'après le dessin
     (une borne ou un bout de fil posé sur un fil y est relié ; deux fils qui se croisent ne le sont pas) ;
   - les repères automatiques (KM1, S2…) et les numéros de bornes des contacts (13-14, 21-22…) ;
   - le tracé automatique d'un fil à angles droits entre deux bornes ;
   - la lecture sûre d'un fichier .json importé.
   Coordonnées : en pas de grille (entiers). Un pas = G pixels à zoom 1.
   ===================================================================== */
(function (g) {
  "use strict";
  const G = 10;

  /* ---------- rotation (quart de tour dans le sens des aiguilles d'une montre, y vers le bas) ---------- */
  const rotP = (x, y, r) => (r === 1 ? [-y, x] : r === 2 ? [-x, -y] : r === 3 ? [y, -x] : [x, y]);
  const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], o: [-1, 0] };
  const NOM_DIR = (v) => (v[1] < 0 ? "n" : v[1] > 0 ? "s" : v[0] > 0 ? "e" : "o");
  const rotDir = (d, r) => (DIRS[d] ? NOM_DIR(rotP(DIRS[d][0], DIRS[d][1], r)) : d);

  /* ---------- numéros de bornes « 13-14 » ---------- */
  function paire(num, a, b) {
    const m = /^\s*([0-9A-Za-z]{1,4})\s*-\s*([0-9A-Za-z]{1,4})\s*$/.exec(num == null ? "" : String(num));
    return m ? [m[1], m[2]] : [a, b];
  }
  const deux = (na, nb) => [{ id: "a", x: 0, y: -3, d: "n", n: na }, { id: "b", x: 0, y: 3, d: "s", n: nb }];
  const deuxNum = (p, na, nb) => { const [a, b] = paire(p.num, na, nb); return deux(a, b); };
  const poles = (n) => {
    const L = [];
    for (let k = 0; k < n; k++) {
      const x = 2 * k - (n - 1);
      L.push({ id: String(2 * k + 1), x, y: -3, d: "n", n: String(2 * k + 1) }, { id: String(2 * k + 2), x, y: 3, d: "s", n: String(2 * k + 2) });
    }
    return L;
  };

  /* ---------- le catalogue ----------
     cat : rangement dans la palette · pref : début du repère automatique (KM → KM1, KM2…)
     lien : le symbole appartient à un appareil dessiné ailleurs (contact de KM1, pôles de KM1…)
     p : paramètres par défaut · bornes(p) : bornes dans le repère du symbole · boite : [x0, y0, x1, y1] */
  const TYPES = {};
  const def = (id, o) => { TYPES[id] = Object.assign({ id, p: {}, pref: "", boite: [-1, -3, 1, 3] }, o); };
  // p.nom (boutons, voyants, bobines, automate, variateur) : le nom écrit sur l'étiquette de l'armoire (machine.js), facultatif

  // Alimentations
  // slt : schéma de liaison à la terre (TT, TN-S, IT) ; ra, rn : prises de terre des masses et du neutre, en TT (ohms)
  // source : « reseau » (le réseau de distribution) ou « groupe » (un groupe électrogène de kva kVA, qui cale si on lui demande
  // plus de 3 fois son courant nominal : un démarrage direct de gros moteur le fait caler)
  def("reseau", { nom: "Réseau triphasé", court: "Réseau 3~", cat: "alim", p: { slt: "TT", ra: 20, rn: 10, source: "reseau", kva: 20 }, boite: [-1, -1.6, 9, 2],
    bornes: () => ["L1", "L2", "L3", "N", "PE"].map((id, i) => ({ id, x: 2 * i, y: 2, d: "s", n: id })) });
  def("alim", { nom: "Repère de potentiel", court: "Potentiel", cat: "alim", p: { pot: "L" }, boite: (p) => (p.pot === "PE" ? [-1, -1, 3, 2] : p.pot === "+24" ? [-2, -1, 2, 2] : [-1.5, -1, 1.5, 2]),
    bornes: () => [{ id: "a", x: 0, y: 2, d: "s", n: "" }], rotDefaut: (p) => (/^(N|0V|PE)$/.test(p.pot) ? 2 : 0) });
  // alimentation 24 V continu (2 décembre, comme l'AL912E de la platine de la station de pompage : 230 V ~ → 24 V = 1 A) : L et N en
  // haut, + et − en bas ; ses sorties ne sont à 24 V que si elle est alimentée (on la consigne avec le reste)
  def("alim24", { nom: "Alimentation 24 V continu (230 V ~ → 24 V =)", court: "Alim. 24 V =", cat: "alim", pref: "U", p: {}, boite: [-3.6, -3, 3.6, 3],
    bornes: () => [{ id: "L", x: -2, y: -3, d: "n", n: "L" }, { id: "N", x: 2, y: -3, d: "n", n: "N" }, { id: "P", x: -2, y: 3, d: "s", n: "+" }, { id: "M", x: 2, y: 3, d: "s", n: "−" }] });
  def("transfo", { nom: "Transformateur de commande", court: "Transfo", cat: "alim", pref: "T", p: { prim: 400, sec: 24 }, boite: [-2.4, -4, 2.4, 4],
    bornes: (p) => [{ id: "p1", x: -1, y: -4, d: "n", n: "0" }, { id: "p2", x: 1, y: -4, d: "n", n: String(p.prim) },
      { id: "s1", x: -1, y: 4, d: "s", n: "0" }, { id: "s2", x: 1, y: 4, d: "s", n: String(p.sec) }] });
  // transformateur triphasé de séparation (TR2 de la salle de spectacle 3SA : 400/400 V, 3150 VA, 2 décembre) : primaire 1U 1V 1W,
  // secondaire 2U 2V 2W, sans neutre. Son secondaire est un îlot isolé de la terre (schéma IT) : un premier défaut d'isolement d'un
  // récepteur de l'îlot ne fait pas passer de courant (le contrôleur d'isolement le signale) ; un deuxième, sur une autre phase, est
  // un court-circuit. Rapport 1 : chaque phase du secondaire suit la même phase du primaire.
  // couplage « Dyn11 » (2 décembre, T1 de l'Harmotris : la source séparée, 400 V / 230 V, 2 kVA) : primaire en triangle, secondaire en
  // étoile, son neutre 2N (relié à la terre) ; le secondaire est un réseau à lui (230 V entre phases, en avance de 30°) ; u2 : la
  // tension entre phases au secondaire ; ucc : sa tension de court-circuit (%)
  def("transfo3", { nom: "Transformateur triphasé (de séparation, ou Dyn 400/230 V)", court: "Transfo triphasé", cat: "alim", pref: "TR", p: { kva: 3.15, couplage: "Yy0", u2: 400, ucc: 5 }, boite: [-4.4, -5, 4.4, 5],
    bornes: (p) => [["1U", -2, -5, "n"], ["1V", 0, -5, "n"], ["1W", 2, -5, "n"], ["2U", -2, 5, "s"], ["2V", 0, 5, "s"], ["2W", 2, 5, "s"]].concat(p.couplage === "Dyn11" ? [["2N", 4, 5, "s"]] : []).map(([id, x, y, d]) => ({ id, x, y, d, n: id })) });

  // Protections
  def("fusible", { nom: "Fusible", court: "Fusible", cat: "prot", pref: "F", p: { cal: 2 }, boite: [-1, -3, 1, 3], bornes: () => deux("1", "2") });
  def("sectionneur", { nom: "Sectionneur porte-fusibles", court: "Sectionneur", cat: "prot", pref: "Q", p: { cal: 10 }, boite: [-4.2, -3, 2.8, 3], bornes: () => poles(3) });
  // interrupteur-sectionneur de proximité (IP1, IP2 de la salle 3SA, 2 décembre) : trois pôles sans fusible, manœuvrés à la main près
  // du moteur (on le cadenasse ouvert pour intervenir) ; un deuxième symbole au même repère donne trois pôles de plus (IP1 coupe les
  // deux bobinages du moteur deux vitesses) ; un contact au même repère suit sa poignée. etat : « ferme » ou « ouvert » au départ
  def("inter_sect", { nom: "Interrupteur-sectionneur (3 ou 4 pôles, cadenassable)", court: "Inter.-sectionneur", cat: "prot", pref: "Q", p: { etat: "ferme", poles: 3 },
    boite: (p) => (+p.poles === 4 ? [-5.6, -3, 3.8, 3] : [-4.6, -3, 2.8, 3]), bornes: (p) => poles(+p.poles === 4 ? 4 : 3) });
  def("disjoncteur", { nom: "Disjoncteur", court: "Disjoncteur", cat: "prot", pref: "Q", p: { poles: 2, cal: 10 },
    boite: (p) => { const n = Math.max(1, Math.min(4, p.poles | 0)); return [-(n - 1) - 4.6, -3, (n - 1) + 0.8, 3]; }, bornes: (p) => poles(Math.max(1, Math.min(4, p.poles | 0))) });   // 4 pôles : N, L1, L2, L3
  def("disj_moteur", { nom: "Disjoncteur-moteur", court: "Disj. moteur", cat: "prot", pref: "Q", p: { cal: 6 }, boite: [-6.6, -3, 2.8, 3], bornes: () => poles(3) });
  def("thermique", { nom: "Relais thermique", court: "Relais thermique", cat: "prot", pref: "F", p: { cal: 6 }, boite: [-3, -3, 3, 3], bornes: () => poles(3) });
  // interrupteur différentiel : 2, 3 ou 4 pôles (en 2 et 4 pôles, le dernier est le neutre) ; idn : sensibilité IΔn en mA
  const nDdr = (p) => Math.max(2, Math.min(4, p.poles | 0));
  def("differentiel", { nom: "Interrupteur différentiel", court: "Différentiel", cat: "prot", pref: "Q", p: { poles: 4, idn: 30 },
    boite: (p) => [-(nDdr(p) - 1) - 4.6, -3, (nDdr(p) - 1) + 1.2, 3],
    bornes: (p) => { const n = nDdr(p); return poles(n).map((b) => (n !== 3 && +b.id > 2 * n - 2 ? Object.assign({}, b, { n: "N" }) : b)); } });
  // contrôleur permanent d'isolement (schéma IT) : entre le réseau (L) et la terre (PE) ; son contact d'alarme : un contact lié, repère CPI1
  def("cpi", { nom: "Contrôleur permanent d'isolement", court: "Contrôleur d'isolement", cat: "prot", pref: "CPI", boite: [-2.6, -3, 2.6, 3],
    bornes: () => [{ id: "L", x: 0, y: -3, d: "n", n: "L" }, { id: "PE", x: 0, y: 3, d: "s", n: "PE" }] });

  // bobine à manque de tension (MN, 2 décembre, Q1 de l'Harmotris) : elle appartient au disjoncteur de même repère ; tant qu'elle
  // n'est pas alimentée, il ne se ferme pas, et il s'ouvre dès qu'elle perd sa tension (la chaîne de sécurité)
  def("mn", { nom: "Bobine à manque de tension (MN) d'un disjoncteur", court: "Bobine MN", cat: "prot", pref: "Q", lien: true, p: { tension: "230~" }, boite: [-1.6, -3, 2.6, 3], bornes: () => deux("D1", "D2") });
  // point de mesure (2 décembre, l'Harmotris : U1, I1… sur le flanc du coffret) : des douilles de tension et, si courant = « oui »,
  // un cavalier par conducteur, qu'on enlève pour brancher un ampèremètre (sans lui, le circuit est ouvert) ; neutre = « oui » :
  // le premier conducteur est le neutre (une boucle, sans cavalier, pour la pince)
  def("mesure", { nom: "Point de mesure (douilles de tension, cavaliers de courant)", court: "Point de mesure", cat: "prot", pref: "I", p: { poles: 3, courant: "oui", neutre: "non", nom: "" },
    boite: (p) => { const n = Math.max(1, Math.min(4, p.poles | 0)); return [-(n - 1) - 1.6, -3, (n - 1) + 4.4, 3]; }, bornes: (p) => poles(Math.max(1, Math.min(4, p.poles | 0))),
    libre: (id, p) => !!p && p.neutre === "oui" && id === "2" });   // son neutre peut ne servir qu'à mesurer la tension

  // Commande (organes que l'on actionne à la main pendant la simulation)
  def("bp_no", { nom: "Bouton poussoir à fermeture", court: "BP marche", cat: "cmd", pref: "S", p: { nom: "", num: "13-14" }, boite: [-3, -3, 1, 3], bornes: (p) => deuxNum(p, "13", "14") });
  def("bp_nf", { nom: "Bouton poussoir à ouverture", court: "BP arrêt", cat: "cmd", pref: "S", p: { nom: "", num: "11-12" }, boite: [-3, -3, 1.6, 3], bornes: (p) => deuxNum(p, "11", "12") });
  def("arret_urgence", { nom: "Arrêt d'urgence (coup de poing)", court: "Arrêt d'urgence", cat: "cmd", pref: "S", p: { nom: "", num: "11-12" }, boite: [-3.4, -3, 1.6, 3], bornes: (p) => deuxNum(p, "11", "12") });
  def("selecteur", { nom: "Sélecteur 2 positions", court: "Sélecteur", cat: "cmd", pref: "S", p: { nom: "", num: "13-14", contact: "no" }, boite: [-3.2, -3, 1.6, 3], bornes: (p) => deuxNum(p, p.contact === "nf" ? "11" : "13", p.contact === "nf" ? "12" : "14") });
  def("interrupteur", { nom: "Interrupteur", court: "Interrupteur", cat: "cmd", pref: "S", p: { nom: "", num: "13-14" }, boite: [-3, -3, 1, 3], bornes: (p) => deuxNum(p, "13", "14") });
  // commutateur à plusieurs positions (S7 « MANU / 0 / AUTO » et S10 « 0 / PV / GV / AUTO » de la salle 3SA, 2 décembre) : un symbole par
  // contact, tous au même repère ; positions : les noms des positions, séparés par « / » (la manette passe de l'une à la suivante) ;
  // ferme : la position où ce contact est fermé ; depart : la position de la manette au départ
  def("commutateur", { nom: "Commutateur à positions (un contact par position)", court: "Commutateur", cat: "cmd", pref: "S", p: { nom: "", num: "13-14", positions: "MANU/0/AUTO", ferme: "AUTO", depart: "0" },
    boite: [-3.6, -3, 1.6, 3], bornes: (p) => deuxNum(p, "13", "14") });
  def("fdc_no", { nom: "Fin de course à fermeture", court: "Fin de course NO", cat: "cmd", pref: "S", p: { nom: "", num: "13-14" }, boite: [-2.4, -3, 1, 3], bornes: (p) => deuxNum(p, "13", "14") });
  def("fdc_nf", { nom: "Fin de course à ouverture", court: "Fin de course NF", cat: "cmd", pref: "S", p: { nom: "", num: "11-12" }, boite: [-2.4, -3, 1.6, 3], bornes: (p) => deuxNum(p, "11", "12") });
  def("capteur", { nom: "Capteur de proximité", court: "Capteur", cat: "cmd", pref: "B", p: { nom: "", num: "13-14" }, boite: [-3.6, -3, 1, 3], bornes: (p) => deuxNum(p, "13", "14") });
  // compteur d'eau à émetteur d'impulsions (2 décembre, projet « Injection automatique ») : son contact (ILS, à fermeture) se ferme
  // une fois tous les « litres » litres d'eau ; la partie opérative qui le nomme (réglage « Compteur ») fait passer l'eau
  def("compteur", { nom: "Compteur d'eau à émetteur d'impulsions", court: "Compteur d'eau", cat: "cmd", pref: "B", p: { nom: "", num: "13-14", litres: 10 }, boite: [-3.8, -3, 1.6, 3], bornes: (p) => deuxNum(p, "13", "14") });
  // capteur 3 fils : BN (marron, +) et BU (bleu, −) en haut, BK (noir, sortie) en bas
  def("capteur3", { nom: "Capteur 3 fils (PNP ou NPN)", court: "Capteur 3 fils", cat: "cmd", pref: "B", p: { nom: "", type: "PNP", sortie: "NO", detection: "inductif" }, boite: [-4.4, -3, 2.6, 3.4],
    bornes: () => [{ id: "BN", x: -1, y: -3, d: "n", n: "BN" }, { id: "BU", x: 1, y: -3, d: "n", n: "BU" }, { id: "BK", x: 0, y: 3, d: "s", n: "BK" }] });
  // transmetteur 4-20 mA deux fils (pression ou niveau) : + au +24 V, − sur une entrée courant (AI3 d'un variateur) ; 4 mA en bas de
  // son étendue, 20 mA en haut. Une partie opérative (surpresseur, cuve) lui donne sa mesure, par son repère.
  // sonde de température PT100 (deux fils, sans polarité) : elle se branche sur l'entrée PT100 d'un régulateur ; le four la nomme
  def("sonde", { nom: "Sonde de température PT100", court: "Sonde PT100", cat: "cmd", pref: "B", p: { nom: "",}, boite: [-2.8, -3, 4.2, 3], bornes: () => deux("1", "2") });
  def("transmetteur", { nom: "Transmetteur 4-20 mA (pression, niveau)", court: "Transmetteur 4-20 mA", cat: "cmd", pref: "B", p: { mesure: "pression", etendue: 10 }, boite: [-2.8, -3, 4.2, 3],
    bornes: () => [{ id: "p", x: 0, y: -3, d: "n", n: "+" }, { id: "m", x: 0, y: 3, d: "s", n: "−" }] });
  // pressostat, interrupteur de niveau (électrode ou flotteur), thermostat (2 décembre, la chaudière de Morinda) : un contact, à
  // fermeture ou à ouverture, actionné par la pression, le niveau d'eau ou la température d'une partie opérative : « po », son
  // repère (vide : la seule qui a cette grandeur). Actionné quand la grandeur atteint le seuil, relâché quand elle redescend sous
  // seuil − écart (le différentiel). Niveau : actionné quand l'eau est au-dessus du seuil (l'électrode est dans l'eau). rearm
  // « manuel » : un limiteur de sécurité, qui reste en défaut (pression ou température trop haute, manque d'eau) jusqu'à ce qu'on
  // le réarme, la grandeur revenue. Sans partie opérative, on l'actionne à la main.
  const grandeur = (id, nom, court, p) => def(id, { nom, court, cat: "cmd", pref: "B", p: Object.assign({ nom: "", num: p.contact === "nf" ? "11-12" : "13-14", rearm: "auto", po: "" }, p),
    boite: id === "thermostat" ? [-1.6, -3, 2.6, 3] : [-3.8, -3, 1.6, 3], bornes: (q) => deuxNum(q, q.contact === "nf" ? "11" : "13", q.contact === "nf" ? "12" : "14") });
  grandeur("pressostat", "Pressostat (contact actionné par la pression)", "Pressostat", { contact: "nf", seuil: 8, ecart: 1 });
  grandeur("flotteur", "Interrupteur de niveau (électrode ou flotteur)", "Niveau", { contact: "no", seuil: 30, ecart: 0 });
  grandeur("thermostat", "Thermostat (contact actionné par la température)", "Thermostat", { contact: "nf", seuil: 90, ecart: 5 });

  // gradateur (variateur de lumière à triac, 2 décembre, VAR1 à VAR3 de l'Harmotris) : en série avec une lampe halogène ; un
  // bouton poussoir l'allume ou l'éteint, la molette (pos, en %) règle l'angle d'amorçage : moins de puissance, plus d'harmoniques.
  // commande « 0-10V » (4 décembre, le gradateur des rampes latérales du Ciné 3S) : ni bouton ni molette, une entrée 0-10 V (bornes
  // 6 +, 5 −, à droite) : la sortie analogique d'un automate ; la puissance de la lampe suit la tension (0,5 V : éteinte, 10 V : à fond)
  const grad010 = (p) => !!p && p.commande === "0-10V";
  def("gradateur", { nom: "Gradateur (variateur de lumière à triac)", court: "Gradateur", cat: "cmd", pref: "VAR", p: { nom: "", pos: 100, etat: "eteint", commande: "" },
    boite: (p) => (grad010(p) ? [-2.8, -3, 4, 3] : [-2.8, -3, 3.4, 3]),
    bornes: (p) => (grad010(p) ? deux("1", "2").concat([{ id: "c6", x: 4, y: -1, d: "e", n: "6" }, { id: "c5", x: 4, y: 1, d: "e", n: "5" }]) : deux("1", "2")) });

  // Contacteurs et relais
  def("bobine", { nom: "Bobine de contacteur", court: "Bobine KM", cat: "rel", pref: "KM", p: { nom: "", tension: "230~" }, boite: [-1.4, -3, 1.4, 3], bornes: () => deux("A1", "A2") });
  def("relais", { nom: "Bobine de relais auxiliaire", court: "Relais KA", cat: "rel", pref: "KA", p: { tension: "230~" }, boite: [-1.4, -3, 1.4, 3], bornes: () => deux("A1", "A2") });
  def("tempo_travail", { nom: "Relais temporisé travail (retard à l'enclenchement)", court: "Tempo. travail", cat: "rel", pref: "KA", p: { tension: "230~", delai: 3 }, boite: [-2.4, -3, 2.6, 3], bornes: () => deux("A1", "A2") });
  // télérupteur (relais à impulsions, 2 décembre) : chaque impulsion sur sa bobine A1-A2 fait changer ses contacts d'état, et ils y
  // restent (repère TL, l'usage en éclairage) ; ses contacts sont des contacts à fermeture ou à ouverture repérés TL1
  def("telerupteur", { nom: "Télérupteur (bobine d'un relais à impulsions)", court: "Télérupteur", cat: "rel", pref: "TL", p: { tension: "230~" }, boite: [-1.4, -3, 1.4, 3], bornes: () => deux("A1", "A2") });
  def("tempo_repos", { nom: "Relais temporisé repos (retard au déclenchement)", court: "Tempo. repos", cat: "rel", pref: "KA", p: { tension: "230~", delai: 3 }, boite: [-2.4, -3, 2.6, 3], bornes: () => deux("A1", "A2") });
  // module de sécurité (relais de sécurité) : alimentation A1-A2 ; deux canaux d'entrée (S11-S12, S21-S22 : les deux contacts
  // de l'arrêt d'urgence) ; boucle de réarmement S33-S34 (le bouton de réarmement et les contacts NF des contacteurs commandés :
  // la boucle de retour) ; sorties de sécurité 13-14, 23-24 (fermées quand il est armé), sortie de signalisation 41-42 (fermée
  // quand il ne l'est pas). Il s'arme au front montant de S33-S34, les deux canaux fermés ; il désarme dès qu'un canal s'ouvre ;
  // si un seul canal s'est ouvert, il attend que les deux s'ouvrent avant de pouvoir être réarmé.
  const BORNES_MS = [["A1", -12], ["S11", -9], ["S12", -7], ["S21", -3], ["S22", -1], ["13", 3], ["23", 7], ["41", 11]].map(([id, x]) => ({ id, x, y: -4, d: "n", n: id }))
    .concat([["A2", -12], ["S33", -9], ["S34", -7], ["14", 3], ["24", 7], ["42", 11]].map(([id, x]) => ({ id, x, y: 4, d: "s", n: id })));
  // relais statique (une phase) : son entrée A1+ A2− (3 à 32 V continu) commande sa sortie 1/L1 – 2/T1, sans pièce mobile (il
  // peut commuter toutes les secondes, sans s'user)
  def("ssr", { nom: "Relais statique", court: "Relais statique", cat: "rel", pref: "KS", p: {}, boite: [-3.4, -3, 3.4, 3],
    bornes: () => [{ id: "1", x: -2, y: -3, d: "n", n: "1/L1" }, { id: "2", x: -2, y: 3, d: "s", n: "2/T1" }, { id: "A1", x: 2, y: -3, d: "n", n: "A1+" }, { id: "A2", x: 2, y: 3, d: "s", n: "A2−" }] });
  // relais de contrôle de niveau pour liquides conducteurs (comme les RM4-LG01 de la station de pompage, 2 décembre) : alimenté
  // en A1-A2, il mesure la résistance entre son électrode et la masse de la cuve (bornes B1-B2 : on ne les câble pas, on choisit
  // la partie opérative « po » et l'électrode) ; son relais (15-18 à fermeture, 15-16 à ouverture) colle quand l'eau touche
  // l'électrode (fonction « vidange »), ou quand elle ne la touche pas (fonction « remplissage ») ; sensibilité de 5 à 100 kΩ :
  // l'eau entre l'électrode et la masse fait 4 kΩ environ, le film d'eau qui reste sur l'électrode sortie de l'eau 40 kΩ. Réglé
  // au-dessus de 40 kΩ, le relais croit toujours voir de l'eau : il « reste à 1 » (la station se règle à 10 kΩ).
  // electrode : bb, bh (bassin bas, haut), rb, ri, rh (réservoir bas, intermédiaire, haut)
  // Bornes (3 décembre, comme au folio 03 de la platine : 18 au +24 V, 15 vers l'entrée du module) : 18 et 16 en haut, le commun
  // 15 en bas (avant : 15 en haut, 16 et 18 en bas ; un schéma déjà câblé sur 15 et 18 garde le même contact)
  def("rm4", { nom: "Relais de contrôle de niveau (électrodes)", court: "Relais de niveau", cat: "rel", pref: "U", p: { tension: "24~", po: "", electrode: "bb", fonction: "vidange", sensib: 10 },
    boite: [-6.8, -3.6, 4.6, 3], libre: (id) => id === "16",
    bornes: () => [{ id: "A1", x: -3, y: -3, d: "n", n: "A1" }, { id: "18", x: 2, y: -3, d: "n", n: "18" }, { id: "16", x: 4, y: -3, d: "n", n: "16" },
      { id: "A2", x: -3, y: 3, d: "s", n: "A2" }, { id: "15", x: 3, y: 3, d: "s", n: "15" }] });
  def("module", { nom: "Module de sécurité (arrêt d'urgence)", court: "Module de sécurité", cat: "rel", pref: "KA", p: { tension: "24=" }, boite: [-13.4, -4, 12.4, 4],
    libre: (id) => /^(41|42)$/.test(id), bornes: () => BORNES_MS });
  def("poles", { nom: "Pôles de puissance d'un contacteur", court: "Pôles KM", cat: "rel", pref: "KM", lien: true, p: { n: 3 },
    boite: (p) => (+p.n === 4 ? [-4.4, -3, 3.6, 3] : [-3.4, -3, 2.6, 3]), bornes: (p) => poles(+p.n === 4 ? 4 : 3) });
  def("contact_no", { nom: "Contact à fermeture (NO)", court: "Contact NO", cat: "rel", pref: "KM", lien: true, p: { num: "13-14" }, boite: [-1.4, -3, 1, 3], bornes: (p) => deuxNum(p, "13", "14") });
  def("contact_nf", { nom: "Contact à ouverture (NF)", court: "Contact NF", cat: "rel", pref: "KM", lien: true, p: { num: "21-22" }, boite: [-1.2, -3, 1.6, 3], bornes: (p) => deuxNum(p, "21", "22") });
  def("contact_tno", { nom: "Contact temporisé à fermeture", court: "Tempo. NO", cat: "rel", pref: "KA", lien: true, p: { num: "67-68" }, boite: [-2.4, -3, 1, 3], bornes: (p) => deuxNum(p, "67", "68") });
  def("contact_tnf", { nom: "Contact temporisé à ouverture", court: "Tempo. NF", cat: "rel", pref: "KA", lien: true, p: { num: "55-56" }, boite: [-2.4, -3, 1.6, 3], bornes: (p) => deuxNum(p, "55", "56") });
  def("contact_th_nf", { nom: "Contact du relais thermique 95-96", court: "Thermique 95-96", cat: "rel", pref: "F", lien: true, p: { num: "95-96" }, boite: [-3, -3, 1.6, 3], bornes: (p) => deuxNum(p, "95", "96") });
  def("contact_th_no", { nom: "Contact du relais thermique 97-98", court: "Thermique 97-98", cat: "rel", pref: "F", lien: true, p: { num: "97-98" }, boite: [-3, -3, 1, 3], bornes: (p) => deuxNum(p, "97", "98") });

  // Récepteurs
  // frein à manque de courant d'un moteur de levage : serré au repos (par ressort), desserré quand sa bobine est alimentée
  def("frein", { nom: "Frein à manque de courant (moteur de levage)", court: "Frein", cat: "rec", pref: "YB", p: { nom: "", tension: "230~" }, boite: [-1.6, -3, 4.6, 3], bornes: () => deux("A1", "A2") });
  // résistance chauffante (une phase) : puissance en kW sous sa tension
  def("chauffage", { nom: "Résistance chauffante", court: "Résistance chauffante", cat: "rec", pref: "E", p: { puissance: 2, tension: "230~" }, boite: [-1.6, -3, 4.2, 3], bornes: () => deux("1", "2") });
  def("electrovanne", { nom: "Électrovanne (bobine de distributeur)", court: "Électrovanne", cat: "rec", pref: "YV", p: { nom: "", tension: "230~" }, boite: [-1.6, -3, 4.2, 3], bornes: () => deux("A1", "A2") });
  def("voyant", { nom: "Voyant", court: "Voyant", cat: "rec", pref: "H", p: { nom: "", couleur: "vert", tension: "230~" }, boite: [-1.2, -3, 1.6, 3], bornes: () => deux("X1", "X2") });
  // éclairage du bâtiment (2 décembre, projets U61-U62) : luminaire (LED, tube ; EN 60617 11-15-04), prise de courant 2P+T
  // (11-13), bloc autonome d'éclairage de sécurité (BAES : il s'allume quand le secteur disparaît, sur sa batterie)
  // techno (2 décembre, l'Harmotris) : « led », « halogene », « electronique » (lampe à ballast électronique), « magnetique » (à
  // ballast magnétique) : la forme de son courant (ses harmoniques) ; gradateur : le repère du gradateur qui le commande (halogène)
  def("luminaire", { nom: "Luminaire (LED, halogène, lampe à ballast)", court: "Luminaire", cat: "rec", pref: "E", p: { nom: "", watts: 36, nb: 1, tension: "230~", techno: "led", gradateur: "" }, boite: [-2.6, -3, 2.6, 3], bornes: () => deux("L", "N") });
  // les éléments des filtres (2 décembre, l'Harmotris) : self (inductance, en mH), self triphasée (L10, l'inductance de ligne d'un
  // variateur), condensateur (µF). Une self conduit (elle ne coupe rien) ; pour les harmoniques, son impédance croît avec le rang,
  // celle du condensateur diminue.
  def("self", { nom: "Inductance (self)", court: "Self", cat: "rec", pref: "L", p: { nom: "", mH: 3 }, boite: [-1.6, -3, 3, 3], bornes: () => deux("1", "2") });
  def("self3", { nom: "Self triphasée (inductance de ligne)", court: "Self triphasée", cat: "rec", pref: "L", p: { mH: 6 }, boite: [-3.8, -3, 3.8, 3],
    bornes: () => [["E1", "S1", -2], ["E2", "S2", 0], ["E3", "S3", 2]].flatMap(([a, b, x]) => [{ id: a, x, y: -3, d: "n", n: a }, { id: b, x, y: 3, d: "s", n: b }]) });
  def("condensateur", { nom: "Condensateur", court: "Condensateur", cat: "rec", pref: "C", p: { uF: 20 }, boite: [-2.4, -3, 3, 3], bornes: () => deux("1", "2") });
  // ventilateur (moteur monophasé, 230 V) : il refroidit la partie opérative de l'Harmotris
  def("ventilateur", { nom: "Ventilateur (moteur monophasé)", court: "Ventilateur", cat: "rec", pref: "M", p: { nom: "", watts: 40 }, boite: [-3, -3, 3, 3], bornes: () => deux("L", "N") });
  def("prise", { nom: "Prise de courant 2P+T", court: "Prise 2P+T", cat: "rec", pref: "XD", p: { nom: "", charge: 0 }, boite: [-3, -3, 3, 3],
    bornes: () => [{ id: "L", x: -2, y: -3, d: "n", n: "L" }, { id: "N", x: 0, y: -3, d: "n", n: "N" }, { id: "PE", x: 2, y: -3, d: "n", n: "PE" }] });
  // tc « oui » (4 décembre, le Ciné 3S) : ses deux bornes de télécommande, à gauche (− en haut, + en bas), reliées à une télécommande
  // de blocs (mise au repos, allumage)
  def("baes", { nom: "Bloc autonome d'éclairage de sécurité (BAES)", court: "BAES", cat: "rec", pref: "E", p: { nom: "", autonomie: 1, tc: "" },
    boite: (p) => (p.tc === "oui" ? [-4, -3, 2.6, 3] : [-2.6, -3, 2.6, 3]),
    libre: (id) => id === "tm" || id === "tp",
    bornes: (p) => (p.tc === "oui" ? deux("L", "N").concat([{ id: "tm", x: -4, y: -1, d: "o", n: "−" }, { id: "tp", x: -4, y: 1, d: "o", n: "+" }]) : deux("L", "N")) });
  // télécommande de blocs autonomes (4 décembre, celle du Ciné 3S) : alimentée en 230 V (L, N), avant le contacteur général ; sa sortie
  // (+, −, en bas) va aux bornes de télécommande des BAES. Deux boutons : EXTINCTION met au repos les blocs allumés sur leur batterie
  // (le secteur coupé exprès : la batterie est gardée pour quand il le faudra vraiment) ; ALLUMAGE les rallume (secteur présent : il
  // les allume 3 s après la fin de son signal, pour les essayer). Son signal dure 5 s (sa LED) ; sans secteur, sa réserve la fait marcher.
  def("telecommande", { nom: "Télécommande de BAES (mise au repos, allumage)", court: "Télécommande BAES", cat: "rec", pref: "U", p: { nom: "" }, boite: [-3.4, -3, 3.4, 3],
    bornes: () => [{ id: "L", x: -2, y: -3, d: "n", n: "L" }, { id: "N", x: 2, y: -3, d: "n", n: "N" }, { id: "tp", x: -2, y: 3, d: "s", n: "+" }, { id: "tm", x: 2, y: 3, d: "s", n: "−" }] });
  // avertisseur sonore (klaxon, sirène ; EN 60617 08-10-05) : il sonne quand il reçoit sa tension
  def("avertisseur", { nom: "Avertisseur sonore (klaxon, sirène)", court: "Avertisseur sonore", cat: "rec", pref: "HA", p: { nom: "", tension: "230~" }, boite: [-1.6, -3, 3.6, 3], bornes: () => deux("X1", "X2") });
  // brûleur (fioul ou gaz) et sa boîte de contrôle de flamme : commandé en 230 V (L, N) ; il prébalaye le foyer (« prevent »
  // secondes), puis allume sa flamme. Les sorties de la boîte (230 V, prises sur L) : SERV tant que la flamme brûle (brûleur en
  // service), DEF quand il s'est mis en sécurité (flamme perdue) ; on le réarme par son bouton. La chaudière le nomme (« Brûleur »).
  def("bruleur", { nom: "Brûleur et sa boîte de contrôle de flamme", court: "Brûleur", cat: "rec", pref: "E", p: { nom: "", prevent: 4 }, boite: [-2.6, -4, 6, 4],
    libre: (id) => id === "SERV" || id === "DEF",
    bornes: () => [{ id: "L", x: 0, y: -4, d: "n", n: "L" }, { id: "N", x: 0, y: 4, d: "s", n: "N" }, { id: "SERV", x: 5, y: -1, d: "e", n: "SERV" }, { id: "DEF", x: 5, y: 1, d: "e", n: "DEF" }] });
  // puissance : la puissance utile (kW), pour le courant que mesure la pince (In ≈ P / (√3 · 400 V · 0,8 · 0,82))
  def("moteur", { nom: "Moteur asynchrone triphasé", court: "Moteur M 3~", cat: "rec", pref: "M", p: { puissance: 2.2 }, boite: [-2.8, -4, 4.4, 3.4],
    bornes: () => [{ id: "U", x: -2, y: -4, d: "n", n: "U" }, { id: "V", x: 0, y: -4, d: "n", n: "V" }, { id: "W", x: 2, y: -4, d: "n", n: "W" }, { id: "PE", x: 4, y: -4, d: "n", n: "PE" }] });
  // q : la puissance réactive fournie (kvar) sous 400 V ; trois condensateurs couplés, sans résistance de décharge dessinée
  def("condensateurs", { nom: "Batterie de condensateurs", court: "Condensateurs", cat: "rec", pref: "C", p: { q: 2.5 }, boite: [-3.2, -4, 3.2, 2.6],
    bornes: () => [{ id: "L1", x: -2, y: -4, d: "n", n: "L1" }, { id: "L2", x: 0, y: -4, d: "n", n: "L2" }, { id: "L3", x: 2, y: -4, d: "n", n: "L3" }] });
  def("moteur6", { nom: "Moteur 6 bornes (étoile-triangle)", court: "Moteur 6 bornes", cat: "rec", pref: "M", p: { plaque: "400/690", puissance: 2.2 }, boite: [-2.8, -4, 4.4, 5],
    bornes: () => [{ id: "U1", x: -2, y: -4, d: "n", n: "U1" }, { id: "V1", x: 0, y: -4, d: "n", n: "V1" }, { id: "W1", x: 2, y: -4, d: "n", n: "W1" },
      { id: "U2", x: -2, y: 5, d: "s", n: "U2" }, { id: "V2", x: 0, y: 5, d: "s", n: "V2" }, { id: "W2", x: 2, y: 5, d: "s", n: "W2" }, { id: "PE", x: 4, y: -4, d: "n", n: "PE" }] });

  // moteur deux vitesses à couplage Dahlander (un seul bobinage, prise au milieu de chaque enroulement ; repères IEC 60034-8) :
  // petite vitesse sur 1U 1V 1W (triangle, 2U 2V 2W libres) ; grande vitesse sur 2U 2V 2W avec 1U 1V 1W reliées (double étoile).
  // puissance : en grande vitesse ; pv : en petite vitesse (kW)
  def("moteur2v", { nom: "Moteur deux vitesses (Dahlander)", court: "Moteur 2 vitesses", cat: "rec", pref: "M", p: { puissance: 2.2, pv: 1.5 }, boite: [-2.8, -4, 4.4, 5],
    bornes: () => [{ id: "1U", x: -2, y: -4, d: "n", n: "1U" }, { id: "1V", x: 0, y: -4, d: "n", n: "1V" }, { id: "1W", x: 2, y: -4, d: "n", n: "1W" },
      { id: "2U", x: -2, y: 5, d: "s", n: "2U" }, { id: "2V", x: 0, y: 5, d: "s", n: "2V" }, { id: "2W", x: 2, y: 5, d: "s", n: "2W" }, { id: "PE", x: 4, y: -4, d: "n", n: "PE" }] });

  // Solaire et recharge : des symboles pour DESSINER et câbler le schéma d'un projet (panneaux, coffret continu, onduleur,
  // batterie, borne). Le moteur de simulation ne les connaît pas : rien ne circule du côté continu, et la borne ne
  // consomme rien. Le côté alternatif, lui, se colore comme le reste (tensions, protections).
  // nb, wc : le nombre de panneaux de la chaîne et leur puissance crête (Wc)
  def("panneaux", { nom: "Panneaux photovoltaïques (une chaîne)", court: "Panneaux", cat: "sol", pref: "PV", p: { nb: 10, wc: 425 }, boite: [-2.6, -3.7, 2.6, 3],
    bornes: () => [{ id: "plus", x: -1, y: 3, d: "s", n: "+" }, { id: "moins", x: 1, y: 3, d: "s", n: "−" }] });
  // interrupteur-sectionneur à deux pôles, entre les panneaux et l'onduleur (pôle + à gauche, pôle − à droite)
  def("sect_cc", { nom: "Interrupteur-sectionneur du côté continu", court: "Sectionneur continu", cat: "sol", pref: "Q", p: { cal: 25 }, boite: [-3.4, -3, 2, 3],
    bornes: () => [{ id: "1", x: -1, y: -3, d: "n", n: "+" }, { id: "2", x: -1, y: 3, d: "s", n: "+" }, { id: "3", x: 1, y: -3, d: "n", n: "−" }, { id: "4", x: 1, y: 3, d: "s", n: "−" }] });
  // parafoudre : un pôle par conducteur protégé (1 à 4), le pied commun à la terre
  const nPf = (p) => Math.max(1, Math.min(4, p.poles | 0));
  def("parafoudre", { nom: "Parafoudre", court: "Parafoudre", cat: "sol", pref: "PF", p: { poles: 2 }, boite: (p) => [-(nPf(p) - 1) - 1.4, -3, (nPf(p) - 1) + 1.4, 3],
    bornes: (p) => { const n = nPf(p), L = []; for (let k = 0; k < n; k++) L.push({ id: String(k + 1), x: 2 * k - (n - 1), y: -3, d: "n", n: "" }); L.push({ id: "PE", x: 0, y: 3, d: "s", n: "PE" }); return L; } });
  // kva : puissance (kVA) ; phases : 1 (L, N) ou 3 (L1, L2, L3, N) ; hybride « oui » : deux bornes de plus, à droite, pour la batterie
  const triOnd = (p) => Number(p.phases) !== 1, hybride = (p) => p.hybride !== "non";
  def("onduleur", { nom: "Onduleur solaire", court: "Onduleur", cat: "sol", pref: "OND", p: { kva: 6, phases: 3, hybride: "oui" }, boite: (p) => [-5.4, -5, hybride(p) ? 6 : 5.4, 5],
    libre: (id) => id === "N",
    bornes: (p) => {
      const L = [{ id: "pvp", x: -1, y: -5, d: "n", n: "PV+" }, { id: "pvm", x: 1, y: -5, d: "n", n: "PV−" }];
      if (hybride(p)) L.push({ id: "bap", x: 6, y: -1, d: "e", n: "BAT+" }, { id: "bam", x: 6, y: 1, d: "e", n: "BAT−" });
      if (triOnd(p)) ["L1", "L2", "L3", "N", "PE"].forEach((id, k) => L.push({ id, x: 2 * k - 4, y: 5, d: "s", n: id }));
      else L.push({ id: "L", x: -1, y: 5, d: "s", n: "L" }, { id: "N", x: 1, y: 5, d: "s", n: "N" }, { id: "PE", x: 3, y: 5, d: "s", n: "PE" });
      return L;
    } });
  // kwh : énergie stockée ; u : tension (V). Borne + en haut, borne − en bas
  def("batterie", { nom: "Batterie de stockage", court: "Batterie", cat: "sol", pref: "BAT", p: { kwh: 10, u: 48 }, boite: [-1.6, -3, 1.6, 3], bornes: () => deux("+", "−") });
  // kw : puissance de la borne ; jusqu'à 7,4 kW elle est monophasée (L, N, PE), au-delà triphasée (L1, L2, L3, N, PE)
  const monoIrve = (p) => Number(p.kw) <= 7.4;
  def("irve", { nom: "Borne de recharge de véhicule électrique (IRVE)", court: "Borne de recharge", cat: "sol", pref: "IRVE", p: { kw: 7.4 }, boite: (p) => (monoIrve(p) ? [-2.4, -4, 4.4, 2.6] : [-5, -4, 5, 2.6]),
    bornes: (p) => (monoIrve(p) ? [["L", -1], ["N", 1], ["PE", 3]] : [["L1", -4], ["L2", -2], ["L3", 0], ["N", 2], ["PE", 4]]).map(([id, x]) => ({ id, x, y: -4, d: "n", n: id })) });

  // Automate et variateur
  // libre(id) : cette borne peut rester sans fil (pas de rond orange, pas de remarque)
  const BORNES_API = (() => {
    const L = [{ id: "p24", x: -11, y: -6, d: "n", n: "+24V" }, { id: "m0", x: -9, y: -6, d: "n", n: "0V" }, { id: "COM", x: -7, y: -6, d: "n", n: "COM" }];
    for (let k = 0; k < 8; k++) L.push({ id: "I" + k, x: -5 + 2 * k, y: -6, d: "n", n: "%I0." + k });
    L.push({ id: "C0", x: -11, y: 6, d: "s", n: "C0" });
    for (let k = 0; k < 4; k++) L.push({ id: "Q" + k, x: -9 + 2 * k, y: 6, d: "s", n: "%Q0." + k });
    L.push({ id: "C1", x: -1, y: 6, d: "s", n: "C1" });
    for (let k = 4; k < 8; k++) L.push({ id: "Q" + k, x: 1 + 2 * (k - 4), y: 6, d: "s", n: "%Q0." + k });
    L.push({ id: "AQ0", x: 9, y: 6, d: "s", n: "AQ0" });
    return L;
  })();
  // l'automate en 230 V alternatif (comme un Zelio SR2…FU ou une LOGO! 230RCE, 2 décembre) : L et N à la place de +24V et 0V,
  // les entrées se câblent en 230 V par rapport à N (pas de COM) ; les sorties à relais ne changent pas
  const BORNES_API_230 = BORNES_API.filter((b) => b.id !== "COM").map((b) => (b.id === "p24" ? Object.assign({}, b, { n: "L" }) : b.id === "m0" ? Object.assign({}, b, { n: "N" }) : b));
  // le module logique à 12 entrées et 8 sorties à relais (modele « zelio », comme le Zelio SR1A201BD de la platine de la station
  // de pompage, 2 décembre) : + et − (24 V continu), entrées I1…I9, IA, IB, IC (%I0.0…%I0.11 dans le programme), lues par
  // rapport au − ; chaque sortie Q1…Q8 (%Q0.0…%Q0.7) est un contact de relais indépendant, bornes 1 et 2 ; pas de sortie analogique
  const NOMS_ZELIO = ["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8", "I9", "IA", "IB", "IC"];
  const BORNES_ZELIO = (() => {
    const L = [{ id: "p24", x: -15, y: -6, d: "n", n: "+" }, { id: "m0", x: -13, y: -6, d: "n", n: "−" }];
    for (let k = 0; k < 12; k++) L.push({ id: "I" + k, x: -11 + 2 * k, y: -6, d: "n", n: NOMS_ZELIO[k] });
    for (let k = 0; k < 8; k++) L.push({ id: "Q" + k + "a", x: -15 + 4 * k, y: 6, d: "s", n: "1" }, { id: "Q" + k, x: -13 + 4 * k, y: 6, d: "s", n: "2" });
    return L;
  })();
  const zelio = (q) => !!q && q.modele === "zelio";
  // l'automate TSX 37-22 de la salle de spectacle 3SA (modele « tsx », 2 décembre) : +24V et 0V ; 16 entrées 24 V continu, %I0.0…%I0.15
  // (sur la platine, le module de l'emplacement 1 : %I1.0…%I1.15), lues par rapport à COM (au 0 V) ; une entrée analogique 4-20 mA,
  // %IW3.0 (le module analogique de l'emplacement 3 ; de 0 à 10000) : le − d'un transmetteur deux fils dont le + est au +24 V ;
  // 12 sorties à relais, %Q0.0…%Q0.11 (q0…q11 sur les folios), en trois groupes de quatre : communs C0 (%Q0.0…%Q0.3), C1 (%Q0.4…%Q0.7),
  // C2 (%Q0.8…%Q0.11), au début de la rangée du bas. À gauche (4 décembre, comme au folio « raccordement automate ») : la sortie
  // analogique intégrée %QW0.10, 0-10 V (%QW0 dans le programme, en volts) et son 0 V : la commande du gradateur du Ciné 3S
  const BORNES_TSX = (() => {
    const L = [{ id: "p24", x: -21, y: -6, d: "n", n: "+24V" }, { id: "m0", x: -19, y: -6, d: "n", n: "0V" }, { id: "COM", x: -17, y: -6, d: "n", n: "COM" }];
    for (let k = 0; k < 16; k++) L.push({ id: "I" + k, x: -15 + 2 * k, y: -6, d: "n", n: "%I0." + k });
    L.push({ id: "IW30", x: 18, y: -6, d: "n", n: "%IW3.0" });
    for (let g = 0; g < 3; g++) L.push({ id: "C" + g, x: -21 + 2 * g, y: 6, d: "s", n: "C" + g });
    for (let k = 0; k < 12; k++) L.push({ id: "Q" + k, x: -15 + 2 * k, y: 6, d: "s", n: "%Q0." + k });
    L.push({ id: "AQ0", x: -24, y: 2, d: "o", n: "%QW0.10" }, { id: "AQM", x: -24, y: 4, d: "o", n: "0V" });
    return L;
  })();
  const tsx = (q) => !!q && q.modele === "tsx";
  // l'automate Twido TWDLMDA20DRT du monte-charge (modele « twido », 4 décembre) : +24V et 0V ; 12 entrées 24 V continu,
  // %I0.0…%I0.11, lues par rapport à COM (au 0 V) ; 8 sorties : %Q0.0 et %Q0.1 à transistors (source : COM+ au +24 V, −V au 0 V),
  // %Q0.2 à %Q0.4 à relais sur COM1, %Q0.5 et %Q0.6 sur COM2, %Q0.7 sur COM3
  const BORNES_TWIDO = (() => {
    const L = [{ id: "p24", x: -15, y: -6, d: "n", n: "+24V" }, { id: "m0", x: -13, y: -6, d: "n", n: "0V" }, { id: "COM", x: -11, y: -6, d: "n", n: "COM" }];
    for (let k = 0; k < 12; k++) L.push({ id: "I" + k, x: -9 + 2 * k, y: -6, d: "n", n: "%I0." + k });
    [["CP", "COM+"], ["MV", "−V"], ["Q0"], ["Q1"], ["C1", "COM1"], ["Q2"], ["Q3"], ["Q4"], ["C2", "COM2"], ["Q5"], ["Q6"], ["C3", "COM3"], ["Q7"]]
      .forEach(([id, n], k) => L.push({ id, x: -15 + 2 * k, y: 6, d: "s", n: n || "%Q0." + id.slice(1) }));
    return L;
  })();
  const twido = (q) => !!q && q.modele === "twido";
  def("automate", { nom: "Automate programmable (API)", court: "Automate", cat: "api", pref: "API", boite: (q) => (zelio(q) ? [-16.4, -6, 16.4, 6] : tsx(q) ? [-24, -6, 19.4, 6] : twido(q) ? [-16.4, -6, 14.4, 6] : [-12.4, -6, 10.4, 6]), p: { nom: "", alim: "24", modele: "" },
    libre: (id) => id !== "p24" && id !== "m0", bornes: (q) => (zelio(q) ? BORNES_ZELIO : tsx(q) ? BORNES_TSX : twido(q) ? BORNES_TWIDO : q && q.alim === "230" ? BORNES_API_230 : BORNES_API) });
  const BORNES_VAR = [
    { id: "L1", x: -2, y: -5, d: "n", n: "L1" }, { id: "L2", x: 0, y: -5, d: "n", n: "L2" }, { id: "L3", x: 2, y: -5, d: "n", n: "L3" }, { id: "PE", x: 4, y: -5, d: "n", n: "PE" },
    { id: "U", x: -2, y: 17, d: "s", n: "U" }, { id: "V", x: 0, y: 17, d: "s", n: "V" }, { id: "W", x: 2, y: 17, d: "s", n: "W" }, { id: "PE2", x: 4, y: 17, d: "s", n: "PE" },
    { id: "R1A", x: 8, y: -3, d: "e", n: "R1A" }, { id: "R1C", x: 8, y: -1, d: "e", n: "R1C" }, { id: "P24", x: 8, y: 1, d: "e", n: "+24V" },
    { id: "LI1", x: 8, y: 3, d: "e", n: "LI1" }, { id: "LI2", x: 8, y: 5, d: "e", n: "LI2" }, { id: "LI3", x: 8, y: 7, d: "e", n: "LI3" }, { id: "LI4", x: 8, y: 9, d: "e", n: "LI4" },
    { id: "P10", x: 8, y: 11, d: "e", n: "+10V" }, { id: "AI1", x: 8, y: 13, d: "e", n: "AI1" }, { id: "COM", x: 8, y: 15, d: "e", n: "COM" },
    { id: "AI3", x: 8, y: 17, d: "e", n: "AI3" }];   // AI3 : entrée 4-20 mA (le retour d'une régulation PID)
  const BORNES_VAR_R2 = BORNES_VAR.concat([{ id: "R2A", x: -5, y: 11, d: "o", n: "R2A" }, { id: "R2C", x: -5, y: 13, d: "o", n: "R2C" }]);
  def("variateur", { nom: "Variateur de vitesse (ATV)", court: "Variateur", cat: "api", pref: "U",
    // ref « pid » : la consigne de vitesse vient de sa régulation PID (retour sur AI3, consigne interne rpi en % de l'étendue du
    // transmetteur ; gains rpg, rig en 1/s, rdg en s, comme rPG, rIG, rdG d'un ATV)
    // mode « manu » (régulation PID) : la vitesse est imposée (man, en % de HSP), la mesure n'est plus suivie (boucle ouverte)
    // r2 « frein » (levage, comme l'ATV31 du monte-charge) : son relais R2 en logique de frein, ses bornes R2A et R2C à gauche
    p: { nom: "", hsp: 50, lsp: 0, acc: 3, dec: 3, sp2: 10, sp3: 25, sp4: 50, ref: "AI1", rpi: 30, rpg: 1, rig: 1, rdg: 0, mode: "auto", man: 50, r2: "" },
    boite: (q) => (q && q.r2 === "frein" ? [-5.4, -5, 8, 17] : [-3.4, -5, 8, 17]),
    libre: (id) => !/^(L1|L2|L3|U|V|W)$/.test(id), bornes: (q) => (q && q.r2 === "frein" ? BORNES_VAR_R2 : BORNES_VAR) });
  // potentiomètre : les trois bornes à gauche (1 en haut, 2 = curseur, 3 en bas), à poser contre +10V, AI1, COM d'un variateur
  // démarreur progressif (ATS) : 1/L1, 3/L2, 5/L3 en haut, 2/T1, 4/T2, 6/T3 en bas ; commande deux fils : RUN reçoit son +24V,
  // il démarre le moteur (rampe ACC, courant limité à ILt fois In) ; RUN ouvert, il l'arrête (roue libre si DEC = 0, sinon rampe).
  // R1A-R1C : fermé quand il est prêt (sous tension, sans défaut) ; R2A-R2C : fermé quand le démarrage est fini.
  const BORNES_DS = [
    { id: "L1", x: -2, y: -5, d: "n", n: "1/L1" }, { id: "L2", x: 0, y: -5, d: "n", n: "3/L2" }, { id: "L3", x: 2, y: -5, d: "n", n: "5/L3" }, { id: "PE", x: 4, y: -5, d: "n", n: "PE" },
    { id: "U", x: -2, y: 11, d: "s", n: "2/T1" }, { id: "V", x: 0, y: 11, d: "s", n: "4/T2" }, { id: "W", x: 2, y: 11, d: "s", n: "6/T3" }, { id: "PE2", x: 4, y: 11, d: "s", n: "PE" },
    { id: "R1A", x: 8, y: -3, d: "e", n: "R1A" }, { id: "R1C", x: 8, y: -1, d: "e", n: "R1C" }, { id: "R2A", x: 8, y: 1, d: "e", n: "R2A" }, { id: "R2C", x: 8, y: 3, d: "e", n: "R2C" },
    { id: "P24", x: 8, y: 5, d: "e", n: "+24V" }, { id: "RUN", x: 8, y: 7, d: "e", n: "RUN" }, { id: "COM", x: 8, y: 9, d: "e", n: "COM" }];
  def("demarreur", { nom: "Démarreur progressif (ATS)", court: "Démarreur", cat: "api", pref: "U", p: { nom: "", acc: 5, ilt: 3.5, dec: 0 }, boite: [-3.4, -5, 8, 11],
    libre: (id) => !/^(L1|L2|L3|U|V|W)$/.test(id), bornes: () => BORNES_DS });
  // régulateur de température PID : alimenté en 230 V entre L et N ; il lit sa sonde PT100 (bornes T1, T2) ; sa sortie logique (+ et −,
  // 24 V continu) commande un relais statique, par trains d'impulsions (sur chaque période « cycle », allumée une part égale à sa sortie).
  // sp : consigne (°C) ; xp : bande proportionnelle (°C) ; ti : temps d'intégrale (s, 0 : sans) ; td : temps de dérivée (s)
  const BORNES_REG = [
    { id: "L", x: 0, y: -4, d: "n", n: "L" }, { id: "N", x: 2, y: -4, d: "n", n: "N" },
    { id: "OP", x: -4, y: -2, d: "o", n: "+" }, { id: "OM", x: -4, y: 4, d: "o", n: "−" }, { id: "T1", x: 6, y: 2, d: "e", n: "T1" }, { id: "T2", x: 6, y: 4, d: "e", n: "T2" }];
  def("regulateur", { nom: "Régulateur de température PID", court: "Régulateur PID", cat: "api", pref: "REG", p: { sp: 150, xp: 20, ti: 60, td: 10, cycle: 2, mode: "auto", man: 50 }, boite: [-4, -4, 6, 4.8],
    libre: (id) => id !== "L" && id !== "N", bornes: () => BORNES_REG });
  def("potentiometre", { nom: "Potentiomètre de consigne", court: "Potentiomètre", cat: "api", pref: "R", p: { pos: 50 }, boite: [-2, -2.8, 2.4, 2.8],
    bornes: () => [{ id: "1", x: -2, y: -2, d: "o", n: "1" }, { id: "2", x: -2, y: 0, d: "o", n: "2" }, { id: "3", x: -2, y: 2, d: "o", n: "3" }] });
  // afficheur de tableau (indicateur numérique, 2 décembre) : alimenté en 230 V (L, N), il lit un transmetteur 4-20 mA deux fils
  // (son + sur la sortie +24V de l'afficheur, son − sur l'entrée mA) ou une sonde PT100 (T1, T2), selon « entree » ; il affiche la
  // mesure à son échelle (min à 4 mA, max à 20 mA, unité, décimales). Deux relais de seuil (11-14, 21-24) : fonction « haut » (fermé
  // quand la mesure atteint le seuil, rouvert sous seuil − hystérésis), « bas » (fermé quand elle descend au seuil), « non ». Sans
  // mesure (moins de 3,6 mA : fil coupé), il affiche « Err » et ses relais en service se ferment : une alarme plutôt qu'une mesure fausse.
  def("afficheur", { nom: "Afficheur de tableau (4-20 mA ou PT100, deux seuils)", court: "Afficheur", cat: "api", pref: "P",
    p: { nom: "", entree: "mA", min: 0, max: 16, unite: "bar", dec: 1, f1: "non", s1: 0, f2: "non", s2: 0, hyst: 0.5 }, boite: [-5, -4, 5, 5],
    libre: (id) => id !== "L" && id !== "N",
    bornes: (p) => [{ id: "L", x: -1, y: -4, d: "n", n: "L" }, { id: "N", x: 1, y: -4, d: "n", n: "N" }].concat(p.entree === "pt100"
      ? [{ id: "T1", x: -3, y: 5, d: "s", n: "T1" }, { id: "T2", x: -1, y: 5, d: "s", n: "T2" }]
      : [{ id: "P24", x: -3, y: 5, d: "s", n: "+24V" }, { id: "MA", x: -1, y: 5, d: "s", n: "mA" }],
      [["11", -2], ["14", 0], ["21", 2], ["24", 4]].map(([id, y]) => ({ id, x: 5, y, d: "e", n: id }))) });

  // Partie opérative animée (pas de bornes) : elle lit le moteur et actionne les capteurs, par leurs repères
  def("chariot", { nom: "Chariot sur rail (partie opérative)", court: "Chariot", cat: "po", pref: "PO", sansRot: true, boite: [-16, -5, 16, 5],
    p: { moteur: "M1", sens: "1", gauche: "S3", droite: "S4", duree: 4, depart: "gauche" }, bornes: () => [] });
  def("tri", { nom: "Tapis de tri avec aiguillage (partie opérative)", court: "Tri", cat: "po", pref: "PO", sansRot: true, boite: [-16, -7.4, 20, 10.4],
    p: { moteur: "M1", sens: "1", capteur: "B1", verin: "YV1", rentre: "S4", sorti: "S5", duree: 6, ecart: 30, caisses: 0, course: 0.5 }, bornes: () => [] });
  def("tapis", { nom: "Tapis roulant et caisses (partie opérative)", court: "Tapis", cat: "po", pref: "PO", sansRot: true, boite: [-16, -7.4, 16.5, 5.4],
    p: { moteur: "M1", sens: "1", capteur: "B1", duree: 6, ecart: 30, caisses: 0 }, bornes: () => [] });
  def("cuve", { nom: "Cuve et pompe (partie opérative)", court: "Cuve", cat: "po", pref: "PO", sansRot: true, boite: [-10, -8.4, 12.5, 8.4],
    p: { moteur: "M1", bas: "B1", haut: "B2", duree: 10, conso: 40, niveau: 50, transmetteur: "" }, bornes: () => [] });   // transmetteur : de niveau, 4-20 mA (facultatif)
  // les systèmes du labo : barrière levante (boucles de détection amont et aval), monte-charge à deux niveaux
  // (ralentissements, porte), station de pompage (trois pompes : P1 0,75 kW, P2 et P3 0,37 kW ; quatre électrodes)
  def("barriere", { nom: "Barrière levante et voitures (partie opérative)", court: "Barrière", cat: "po", pref: "PO", sansRot: true, boite: [-16, -7.4, 17, 5.4],
    p: { moteur: "M1", sens: "1", haut: "S3", bas: "S4", amont: "B1", aval: "B2", duree: 3, badge: "", vert: "", rouge: "" }, bornes: () => [] });   // badge, vert, rouge : facultatifs, montrés sur la machine en grand (machine.js)
  def("montecharge", { nom: "Monte-charge à deux étages (partie opérative)", court: "Monte-charge", cat: "po", pref: "PO", sansRot: true, boite: [-12, -11, 14, 10],
    p: { moteur: "M1", sens: "1", bas: "B1", haut: "B2", ralbas: "B3", ralhaut: "B4", porte: "S4", duree: 8, depart: "bas", frein: "",
      porte1: "", porte2: "", verrou1: "", surbas: "", surhaut: "", machinerie: "", avance: 0 }, bornes: () => [] });   // frein : le repère du frein du moteur (facultatif)
  // le monte-charge du labo (DEC Industrie, 4 décembre) : porte1 et porte2, les contacts des deux portes palières (fermés porte
  // fermée) ; verrou1, le contact de la porte de l'étage 1 actionné quand la cabine est en face ; surbas et surhaut, les surcourses ;
  // machinerie, le contact de la porte de la machinerie (actionné porte ouverte) ; avance : les capteurs de position (bas et haut)
  // s'actionnent ce pourcentage de la course avant l'étage, la rampe de décélération du variateur finit le trajet
  def("station", { nom: "Station de pompage à trois pompes (partie opérative)", court: "Station de pompage", cat: "po", pref: "PO", sansRot: true, boite: [-14, -8.8, 13, 8.4],
    p: { pompe1: "M1", pompe2: "M2", pompe3: "M3", tbas: "B1", bas: "B2", haut: "B3", thaut: "B4", duree: 20, conso: 40, niveau: 50 }, bornes: () => [] });
  // la station de pompage du labo telle qu'elle est (SPBE-C, 2 décembre) : le puits d'exhaure (60 L), le bassin de reprise (25 L,
  // électrodes bas 20 % et haut 80 %) et le réservoir, le château d'eau (25 L, électrodes bas 20 %, intermédiaire 50 %, haut 80 %) ;
  // P1 remonte l'eau du puits au bassin, P2 et P3 du bassin au réservoir ; les vannes V1 et V2 (la consommation des abonnés) et V3
  // (la vidange du bassin) la rendent au puits ; un trop-plein ramène au bassin ce qui dépasse du réservoir ; le clapet C4 empêche le
  // réservoir de se vider dans le bassin par P2 et P3 à l'arrêt. Ses électrodes sont lues par des relais de niveau (« rm4 »).
  // puits, bassin, reservoir : les niveaux de départ (%) ; v1, v2, v3 : « ouverte » ou « fermee »
  def("spbe", { nom: "Station de pompage SPBE-C : puits, bassin de reprise, château d'eau (partie opérative)", court: "Station SPBE-C", cat: "po", pref: "PO", sansRot: true,
    boite: [-17, -10.6, 17, 10.4], p: { pompe1: "M1", pompe2: "M2", pompe3: "M3", puits: 80, bassin: 0, reservoir: 0, v1: "fermee", v2: "fermee", v3: "fermee" }, bornes: () => [] });
  // surpresseur (régulation de pression) : une pompe centrifuge (son moteur, sur variateur) remplit un ballon, les robinets
  // consomment (conso, en %). pmax : la pression de la pompe à débit nul, à 50 Hz (bar) ; duree : le temps de réaction du ballon
  // (s) ; transmetteur : le repère du transmetteur de pression 4-20 mA
  // four (étuve) : chauffé par sa résistance (repère chauffage), mesuré par sa sonde (repère sonde) ; tmax : la température qu'il
  // atteindrait chauffé tout le temps (°C) ; duree : sa constante de temps (s) ; retard : l'inertie de la résistance, le temps que sa
  // chaleur arrive à l'air et à la sonde (s) ;
  // depart : la température de départ, celle de la pièce (°C)
  def("four", { nom: "Four (étuve) à résistance (partie opérative)", court: "Four", cat: "po", pref: "PO", sansRot: true, boite: [-11, -8.6, 12, 8.6],
    p: { chauffage: "E1", sonde: "B1", tmax: 300, duree: 60, retard: 8, depart: 20 }, bornes: () => [] });
  def("surpresseur", { nom: "Surpresseur : pompe, ballon et robinets (partie opérative)", court: "Surpresseur", cat: "po", pref: "PO", sansRot: true, boite: [-12, -8.6, 13, 8.6],
    p: { moteur: "M1", transmetteur: "B1", pmax: 6, duree: 2, conso: 30 }, bornes: () => [] });
  // chaudière vapeur (2 décembre, la chaudière de Morinda) : le brûleur (repère « bruleur ») chauffe l'eau ; la pompe alimentaire (un
  // moteur, « pompe », sens 1) la remplit ; l'usine prend la vapeur (« conso », en %). La pression suit la température (vapeur
  // saturée : 100 °C à 0 bar, 175 °C vers 8 bar). Mesures : transmetteurs 4-20 mA de pression (« tpression ») et de niveau
  // (« tniveau », 0-100 % du tube de niveau), sonde PT100 (« sonde ») ; les pressostats, interrupteurs de niveau et thermostats
  // montés dessus la nomment. duree : chauffe à froid jusqu'à 175 °C (s) ; depart : pression au départ (bar, 0 : froide) ; niveau :
  // niveau d'eau au départ (%) ; soupape : pression d'ouverture de la soupape de sécurité (bar)
  // pompe doseuse (2 décembre) : alimentée en 230 V (L, N), elle fait un coup de « dose » mL à chaque impulsion sur son entrée,
  // un contact sec entre IMP et COM (le contact du compteur d'eau) ; au plus « cadence » coups par minute
  def("pompedos", { nom: "Pompe doseuse (entrée impulsions)", court: "Pompe doseuse", cat: "rec", pref: "M", p: { nom: "", dose: 0.2, cadence: 120 }, boite: [-2.6, -3, 4, 3],
    libre: (id) => id === "I1" || id === "I2",
    bornes: () => [{ id: "L", x: 0, y: -3, d: "n", n: "L" }, { id: "N", x: 0, y: 3, d: "s", n: "N" }, { id: "I1", x: 4, y: -1, d: "e", n: "IMP" }, { id: "I2", x: 4, y: 1, d: "e", n: "COM" }] });
  // télétransmetteur d'alarmes (2 décembre, projet barrière, lot 2 : le coffret de télégestion) : alimenté en 230 V (L, N en
  // haut), quatre entrées sur contacts secs (DI1 à DI4 et leur commun COM, en bas) ; un contact qui se ferme envoie son alarme
  // (SMS d'astreinte), et sa fin quand il s'ouvre ; la coupure de son alimentation est signalée aussi (sur sa batterie)
  def("teletrans", { nom: "Télétransmetteur d'alarmes (4 entrées, SMS)", court: "Télétransmetteur", cat: "api", pref: "A",
    p: { nom: "", e1: "Défaut", e2: "", e3: "", e4: "" }, boite: [-6, -3, 6, 3],
    libre: (id) => /^(DI\d|COM)$/.test(id),
    bornes: () => [{ id: "L", x: -4, y: -3, d: "n", n: "L" }, { id: "N", x: -2, y: -3, d: "n", n: "N" }, { id: "DI1", x: -4, y: 3, d: "s", n: "DI1" },
      { id: "DI2", x: -2, y: 3, d: "s", n: "DI2" }, { id: "DI3", x: 0, y: 3, d: "s", n: "DI3" }, { id: "DI4", x: 2, y: 3, d: "s", n: "DI4" }, { id: "COM", x: 4, y: 3, d: "s", n: "COM" }] });
  // injection de produit dans l'eau d'une tour de ruissellement (2 décembre) : l'eau passe par le compteur (débit réglable), la
  // pompe doseuse pique dans le bidon de produit et l'injecte ; le dosage mesuré (mL par m³ d'eau) se compare à la cible
  def("injection", { nom: "Injection de produit : compteur d'eau, pompe doseuse, bidon (partie opérative)", court: "Injection de produit", cat: "po", pref: "PO", sansRot: true,
    boite: [-14, -8.6, 13, 8.6], p: { compteur: "B1", pompe: "M1", debit: 10, bidon: 60, cible: 20 }, bornes: () => [] });
  // silo à drêche (2 décembre, projet « Automatisation du silo à drêche ») : la vis d'extraction (son moteur, sens 1), la vanne
  // guillotine (une électrovanne : alimentée, elle s'ouvre ; un ressort la referme) et ses deux fins de course, le capteur de rotation
  // de la vis (une impulsion par tour), la présence de la remorque, la drêche en bas du silo ; « kgtour » kg par tour de vis
  def("silo", { nom: "Silo à drêche : vis d'extraction, vanne et remorque (partie opérative)", court: "Silo à drêche", cat: "po", pref: "PO", sansRot: true,
    boite: [-14, -9, 14, 11.2], p: { vis: "M1", vanne: "YV1", ouverte: "B1", fermee: "B2", rotation: "B3", remorque: "B4", bas: "B5", stock: 60, course: 2, kgtour: 20, tour: 1 }, bornes: () => [] });
  def("chaudiere", { nom: "Chaudière vapeur : brûleur, pompe alimentaire et vapeur (partie opérative)", court: "Chaudière vapeur", cat: "po", pref: "PO", sansRot: true,
    boite: [-14, -9.2, 14.6, 9.6], p: { bruleur: "E1", pompe: "M1", tpression: "", tniveau: "", sonde: "", conso: 40, niveau: 60, depart: 6, soupape: 10, duree: 60 }, bornes: () => [] });
  // salle de spectacle (la maquette 3SA, « Specta-Simul », 2 décembre) : l'extraction (un moteur deux vitesses : PV ou GV) renouvelle
  // l'air, le soufflage (un moteur) pousse l'air sur les résistances du chauffage (leurs repères, séparés par des virgules), le public et
  // l'éclairage (des luminaires, facultatif) apportent de la chaleur ; le transmetteur 4-20 mA de la sonde PT100 (−50 à +50 °C) la mesure.
  // Le pupitre opérateur (Magelis) écrit dans l'automate (repère « automate ») la consigne (°C, %MW201), l'écart de ventilation PV ↔ GV
  // (%MW202) et l'hystérésis du chauffage (%MW203), en dixièmes de °C, et affiche %MW200 : la température lue par l'automate, en
  // dixièmes de °C. exterieur, depart : °C ; public : le nombre de spectateurs (0 à 200)
  def("salle", { nom: "Salle de spectacle (Ciné 3S) : extraction, soufflage, chauffage, éclairage, public (partie opérative)", court: "Ciné 3S", cat: "po", pref: "PO", sansRot: true,
    boite: [-18, -12, 18, 12], p: { extraction: "M1", soufflage: "M2", chauffage: "R1,R2,R3", eclairage: "", baes: "", transmetteur: "B1", automate: "", exterieur: 15, depart: 19, public: 0, consigne: 21, ecart: 1, hyst: 0.5 },
    bornes: () => [] });

  // le banc Harmotris (2 décembre) : la partie opérative (les lampes, sous l'armoire, et ses deux ventilateurs), la porte de l'armoire,
  // et l'analyseur de réseau : ce que mesurent les points de mesure (harmoniques). porte : le repère du contact de porte (fin de course
  // à ouverture, actionné porte ouverte) ; ventilateurs, halogenes : les repères (leur chaleur, leur refroidissement, pour le
  // thermostat de surveillance) ; neutre : le point de mesure dont le neutre passe dans l'afficheur « température du neutre »
  def("harmotris", { nom: "Banc Harmotris : lampes, ventilation, porte, analyseur (partie opérative)", court: "Harmotris", cat: "po", pref: "PO", sansRot: true,
    boite: [-18, -12, 18, 12], p: { porte: "S12", ventilateurs: "M1,M2", halogenes: "HAL1,HAL2,HAL3", neutre: "I1", ambiante: 25 }, bornes: () => [] });

  const CATS = [
    { id: "alim", nom: "Alimentation" }, { id: "prot", nom: "Protection" }, { id: "cmd", nom: "Commande" },
    { id: "rel", nom: "Contacteurs et relais" }, { id: "rec", nom: "Récepteurs" }, { id: "api", nom: "Automate, variateur, démarreur" }, { id: "po", nom: "Partie opérative" }, { id: "sol", nom: "Solaire et recharge" }];

  /* familles utiles au moteur et à l'éditeur */
  const SOLAIRES = ["panneaux", "sect_cc", "parafoudre", "onduleur", "batterie"];   // dessinés et câblés, pas simulés (la borne « irve », elle, charge)
  const BOBINES = ["bobine", "relais", "tempo_travail", "tempo_repos", "telerupteur"];
  const TEMPOS = ["tempo_travail", "tempo_repos"];
  const ORGANES = ["bp_no", "bp_nf", "arret_urgence", "selecteur", "interrupteur", "fdc_no", "fdc_nf", "capteur", "pressostat", "flotteur", "thermostat", "compteur", "commutateur"];   // organe = son propre contact
  const GRANDEURS = { pressostat: "pression", flotteur: "niveau", thermostat: "temperature" };   // le contact suit cette grandeur de la partie opérative
  const CONTACTS_LIES = ["contact_no", "contact_nf", "contact_tno", "contact_tnf", "contact_th_nf", "contact_th_no"];
  const AVEC_NUM = ORGANES.concat(CONTACTS_LIES);
  const POTENTIELS = [
    { id: "L", nom: "L", aide: "phase L (230 V)" }, { id: "N", nom: "N", aide: "neutre" },
    { id: "L1", nom: "L1", aide: "phase 1" }, { id: "L2", nom: "L2", aide: "phase 2" }, { id: "L3", nom: "L3", aide: "phase 3" },
    { id: "+24", nom: "+24 V", aide: "+24 V continu" }, { id: "0V", nom: "0 V", aide: "0 V continu" }, { id: "PE", nom: "PE", aide: "terre" }];
  const TENSIONS = [{ id: "230~", nom: "230 V ~" }, { id: "24~", nom: "24 V ~" }, { id: "48~", nom: "48 V ~" }, { id: "400~", nom: "400 V ~" }, { id: "24=", nom: "24 V continu" }];
  const COULEURS = [{ id: "vert", nom: "vert", code: "GN" }, { id: "rouge", nom: "rouge", code: "RD" }, { id: "orange", nom: "orange", code: "OG" },
    { id: "jaune", nom: "jaune", code: "YE" }, { id: "blanc", nom: "blanc", code: "WH" }, { id: "bleu", nom: "bleu", code: "BU" }];

  // commutateur à positions : la liste des positions (« MANU/0/AUTO » → MANU, 0, AUTO), de deux à huit
  function positions(pc) { const L = String(parametres(pc).positions || "").split("/").map((x) => x.trim()).filter(Boolean).slice(0, 8); return L.length >= 2 ? L : ["0", "1"]; }
  function nature(pc) {   // « no » : contact à fermeture, « nf » : à ouverture (pour les symboles à deux bornes qui coupent)
    const t = pc.type;
    if (t === "selecteur" || GRANDEURS[t]) return parametres(pc).contact === "nf" ? "nf" : "no";
    if (/^(bp_nf|arret_urgence|fdc_nf|contact_nf|contact_tnf|contact_th_nf)$/.test(t)) return "nf";
    if (/^(bp_no|interrupteur|fdc_no|capteur|contact_no|contact_tno|contact_th_no|compteur|commutateur)$/.test(t)) return "no";
    return null;
  }

  /* ---------- géométrie ---------- */
  const parametres = (pc) => Object.assign({}, (TYPES[pc.type] || {}).p, pc.p || {});
  function bornesLocales(pc) { const T = TYPES[pc.type]; return T ? T.bornes(parametres(pc)) : []; }
  function bornesAbs(pc) {
    const r = pc.rot | 0;
    return bornesLocales(pc).map((b) => { const [x, y] = rotP(b.x, b.y, r); return { id: b.id, x: pc.x + x, y: pc.y + y, d: rotDir(b.d, r), n: b.n }; });
  }
  function boiteLocale(pc) { const T = TYPES[pc.type]; if (!T) return [-1, -1, 1, 1]; return typeof T.boite === "function" ? T.boite(parametres(pc)) : T.boite; }
  function boiteAbs(pc) {
    const [x0, y0, x1, y1] = boiteLocale(pc), r = pc.rot | 0;
    const a = rotP(x0, y0, r), b = rotP(x1, y1, r);
    return [pc.x + Math.min(a[0], b[0]), pc.y + Math.min(a[1], b[1]), pc.x + Math.max(a[0], b[0]), pc.y + Math.max(a[1], b[1])];
  }

  /* ---------- un point sur un fil ---------- */
  function surSegment(P, A, B) {
    const [x, y] = P, [x0, y0] = A, [x1, y1] = B;
    if (x < Math.min(x0, x1) - 1e-9 || x > Math.max(x0, x1) + 1e-9 || y < Math.min(y0, y1) - 1e-9 || y > Math.max(y0, y1) + 1e-9) return false;
    return Math.abs((x1 - x0) * (y - y0) - (y1 - y0) * (x - x0)) < 1e-9;
  }
  function surFil(P, f) { for (let i = 0; i + 1 < f.pts.length; i++) if (surSegment(P, f.pts[i], f.pts[i + 1])) return i; return -1; }
  const estSommet = (P, f) => f.pts.some((q) => q[0] === P[0] && q[1] === P[1]);

  /* ---------- la liste des liaisons ----------
     Rend : nb (nombre de nœuds), borne["idPièce:idBorne"] → nœud, fil[idFil] → nœud,
     points (points de jonction à dessiner), bouts (bouts de fils reliés à rien), libres (bornes reliées à rien). */
  function netlist(s) {
    const cle = new Map(), parent = [];
    const id = (x, y) => { const k = x + "," + y; let i = cle.get(k); if (i === undefined) { i = parent.length; parent.push(i); cle.set(k, i); } return i; };
    const find = (i) => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    const union = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[b] = a; };
    const fils = (s.fils || []).filter((f) => f.pts && f.pts.length >= 2);
    for (const f of fils) { const i0 = id(f.pts[0][0], f.pts[0][1]); for (const p of f.pts) union(i0, id(p[0], p[1])); }
    const bornes = [];
    for (const pc of s.pieces || []) for (const b of bornesAbs(pc)) { bornes.push([pc, b]); id(b.x, b.y); }
    // degré de chaque point : bouts de fils, passages de fils, bornes
    const deg = new Map(), nbB = new Map();
    const plus = (m, k, v) => m.set(k, (m.get(k) || 0) + v);
    const kk = (P) => P[0] + "," + P[1];
    for (const f of fils) {
      plus(deg, kk(f.pts[0]), 1); plus(deg, kk(f.pts[f.pts.length - 1]), 1);
      for (let i = 1; i + 1 < f.pts.length; i++) plus(deg, kk(f.pts[i]), 2);
    }
    for (const [, b] of bornes) { plus(deg, b.x + "," + b.y, 1); plus(nbB, b.x + "," + b.y, 1); }
    const acc = [];
    for (const f of fils) acc.push([f.pts[0], f], [f.pts[f.pts.length - 1], f]);
    for (const [, b] of bornes) acc.push([[b.x, b.y], null]);
    const vus = new Set();
    for (const [P, propre] of acc) {
      for (const f of fils) {
        const i = surFil(P, f);
        if (i < 0) continue;
        union(id(P[0], P[1]), id(f.pts[0][0], f.pts[0][1]));
        if (f !== propre && !estSommet(P, f)) { const k = kk(P) + "|" + f.id; if (!vus.has(k)) { vus.add(k); plus(deg, kk(P), 2); } }
      }
    }
    // numéros de nœuds compacts
    const num = new Map(); let nb = 0;
    const noeud = (i) => { const r = find(i); let n = num.get(r); if (n === undefined) { n = nb++; num.set(r, n); } return n; };
    const borne = {}, fil = {};
    for (const [pc, b] of bornes) borne[pc.id + ":" + b.id] = noeud(id(b.x, b.y));
    for (const f of fils) fil[f.id] = noeud(id(f.pts[0][0], f.pts[0][1]));
    const points = [], bouts = [], libres = [];
    for (const [k, d] of deg) {
      const [x, y] = k.split(",").map(Number), b = nbB.get(k) || 0;
      if (d >= 3) points.push([x, y, noeud(cle.get(k))]);
      else if (d === 1 && b === 0) bouts.push([x, y]);
    }
    for (const [pc, b] of bornes) { const k = b.x + "," + b.y; if ((deg.get(k) || 0) <= 1) libres.push({ piece: pc.id, borne: b.id, x: b.x, y: b.y }); }
    return { nb, borne, fil, points, bouts, libres };
  }

  /* ---------- tracé automatique à angles droits ---------- */
  function nettoyer(pts) {
    const P = [];
    for (const p of pts) { const q = [Math.round(p[0]), Math.round(p[1])]; if (!P.length || P[P.length - 1][0] !== q[0] || P[P.length - 1][1] !== q[1]) P.push(q); }
    for (let i = 1; i + 1 < P.length;) {
      const a = P[i - 1], b = P[i], c = P[i + 1];
      if ((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1])) P.splice(i, 1); else i++;
    }
    return P;
  }
  const dirSeg = (a, b) => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
  function chevauche(a, b, c, d) {   // deux segments alignés qui se recouvrent sur une longueur
    if (a[0] === b[0] && c[0] === d[0] && a[0] === c[0]) { const lo = Math.max(Math.min(a[1], b[1]), Math.min(c[1], d[1])), hi = Math.min(Math.max(a[1], b[1]), Math.max(c[1], d[1])); return hi - lo > 0; }
    if (a[1] === b[1] && c[1] === d[1] && a[1] === c[1]) { const lo = Math.max(Math.min(a[0], b[0]), Math.min(c[0], d[0])), hi = Math.min(Math.max(a[0], b[0]), Math.max(c[0], d[0])); return hi - lo > 0; }
    return false;
  }
  function traverseBoite(a, b, bx) {   // le segment entre-t-il dans la boîte (bords exclus) ?
    const [x0, y0, x1, y1] = bx, e = 0.25;
    if (a[0] === b[0]) { const x = a[0]; if (x <= x0 + e || x >= x1 - e) return false; const lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]); return hi > y0 + e && lo < y1 - e; }
    if (a[1] === b[1]) { const y = a[1]; if (y <= y0 + e || y >= y1 - e) return false; const lo = Math.min(a[0], b[0]), hi = Math.max(a[0], b[0]); return hi > x0 + e && lo < x1 - e; }
    return false;
  }
  /* a, b : points [x, y] ; da, db : direction de sortie de chaque borne (n, s, e, o ou null) ;
     s : le schéma (pour éviter les symboles, les autres bornes et les fils) ; ignorer : ids de fils à ne pas regarder */
  function router(a, da, b, db, s, ignorer) {
    const ea = DIRS[da] || [0, 0], eb = DIRS[db] || [0, 0];
    const cands = [], ajout = (mid) => cands.push(nettoyer([a].concat(mid, [b])));
    const interieurs = (A, B) => {
      const my = Math.round((A[1] + B[1]) / 2), mx = Math.round((A[0] + B[0]) / 2);
      return [[], [[A[0], B[1]]], [[B[0], A[1]]], [[A[0], my], [B[0], my]], [[mx, A[1]], [mx, B[1]]]];
    };
    for (const m of interieurs(a, b)) ajout(m);
    for (let k = 1; k <= 3; k++) {
      const A = [a[0] + ea[0] * k, a[1] + ea[1] * k], B = [b[0] + eb[0] * k, b[1] + eb[1] * k];
      for (const m of interieurs(A, B)) ajout([A].concat(m, [B]));
      for (const m of interieurs(A, b)) ajout([A].concat(m));
      for (const m of interieurs(a, B)) ajout(m.concat([B]));
    }
    for (let off = 1; off <= 4; off++) {
      if (ea[1] || eb[1]) { const y = (ea[1] > 0 || eb[1] > 0) ? Math.max(a[1], b[1]) + off : Math.min(a[1], b[1]) - off; ajout([[a[0], y], [b[0], y]]); }
      if (ea[0] || eb[0]) { const x = (ea[0] > 0 || eb[0] > 0) ? Math.max(a[0], b[0]) + off : Math.min(a[0], b[0]) - off; ajout([[x, a[1]], [x, b[1]]]); }
    }
    // ce qu'il faut éviter
    const boites = [], dangers = [], segs = [];
    if (s) {
      for (const pc of s.pieces || []) {
        boites.push(boiteAbs(pc));
        for (const t of bornesAbs(pc)) if (!(t.x === a[0] && t.y === a[1]) && !(t.x === b[0] && t.y === b[1])) dangers.push([t.x, t.y]);
      }
      for (const f of s.fils || []) {
        if (ignorer && ignorer.has && ignorer.has(f.id)) continue;
        for (let i = 0; i + 1 < f.pts.length; i++) segs.push([f.pts[i], f.pts[i + 1]]);
        for (const q of [f.pts[0], f.pts[f.pts.length - 1]]) if (!(q[0] === a[0] && q[1] === a[1]) && !(q[0] === b[0] && q[1] === b[1])) dangers.push(q);
      }
    }
    let meilleur = null, score = Infinity;
    for (const P of cands) {
      if (P.length < 2 && !(a[0] === b[0] && a[1] === b[1])) continue;
      let ok = true, long = 0, pen = 0;
      for (let i = 0; i + 1 < P.length; i++) { if (P[i][0] !== P[i + 1][0] && P[i][1] !== P[i + 1][1]) { ok = false; break; } long += Math.abs(P[i + 1][0] - P[i][0]) + Math.abs(P[i + 1][1] - P[i][1]); }
      if (!ok) continue;
      if (P.length >= 2) {
        const d0 = dirSeg(P[0], P[1]); if (ea[0] || ea[1]) { if (d0[0] === -ea[0] && d0[1] === -ea[1]) pen += 120; else if (d0[0] !== ea[0] || d0[1] !== ea[1]) pen += 6; }
        const d1 = dirSeg(P[P.length - 2], P[P.length - 1]); if (eb[0] || eb[1]) { if (d1[0] === eb[0] && d1[1] === eb[1]) pen += 120; else if (d1[0] !== -eb[0] || d1[1] !== -eb[1]) pen += 6; }
      }
      for (let i = 0; i + 1 < P.length; i++) {
        const A = P[i], B = P[i + 1];
        for (const bx of boites) if (traverseBoite(A, B, bx)) pen += 60;
        for (const q of dangers) if (surSegment(q, A, B)) pen += 1000;
        for (const [c, d] of segs) if (chevauche(A, B, c, d)) pen += 400;
      }
      for (let i = 1; i + 1 < P.length; i++) for (const [c, d] of segs) if (surSegment(P[i], c, d)) pen += 600;
      const sc = long + 3 * (P.length - 2) + pen;
      if (sc < score - 1e-9) { score = sc; meilleur = P; }
    }
    return meilleur || nettoyer([a, [a[0], b[1]], b]);
  }

  /* ---------- repères et numéros automatiques ---------- */
  function refsUtilises(s, pref) {
    const re = new RegExp("^" + pref + "(\\d+)$"), L = new Set();
    for (const pc of s.pieces || []) { const T = TYPES[pc.type]; if (!T || T.lien) continue; const m = re.exec(pc.ref || ""); if (m) L.add(+m[1]); }
    return L;
  }
  function prochainRef(s, pref) { if (!pref) return ""; const L = refsUtilises(s, pref); let i = 1; while (L.has(i)) i++; return pref + i; }

  /* numéro d'un contact : chiffre des unités = fonction (1-2 ouverture, 3-4 fermeture, 5-6 et 7-8 temporisés),
     chiffre des dizaines = rang du contact sur l'appareil (1, 2, 3…) */
  function numeroContact(s, pc) {
    const t = pc.type;
    if (t === "contact_th_nf") return "95-96";
    if (t === "contact_th_no") return "97-98";
    const nat = nature(pc); if (!nat) return null;
    const tempo = t === "contact_tno" || t === "contact_tnf";
    const pris = new Set();
    for (const q of s.pieces || []) {
      if (q === pc || q.id === pc.id || q.ref !== pc.ref || AVEC_NUM.indexOf(q.type) < 0) continue;
      const n = paire(parametres(q).num, "", "")[0]; if (n.length >= 2) pris.add(n.slice(0, -1));
    }
    const f = tempo ? (nat === "no" ? ["7", "8"] : ["5", "6"]) : (nat === "no" ? ["3", "4"] : ["1", "2"]);
    let d = tempo ? (nat === "no" ? 6 : 5) : ORGANES.indexOf(t) >= 0 ? 1 : (nat === "no" ? 1 : 2);
    if (pris.has(String(d))) { d = 1; while (pris.has(String(d)) && d < 9) d++; }
    return d + f[0] + "-" + d + f[1];
  }

  /* les appareils auxquels un symbole « lié » peut appartenir */
  function appareilsPour(s, type) {
    const L = [], vu = new Set(), add = (r) => { if (r && !vu.has(r)) { vu.add(r); L.push(r); } };
    const T = (pc) => pc.type;
    for (const pc of s.pieces || []) {
      if (type === "poles" && T(pc) === "bobine") add(pc.ref);
      else if ((type === "contact_tno" || type === "contact_tnf") && TEMPOS.indexOf(T(pc)) >= 0) add(pc.ref);
      else if ((type === "contact_th_nf" || type === "contact_th_no") && (T(pc) === "thermique" || T(pc) === "disj_moteur")) add(pc.ref);
      else if ((type === "contact_no" || type === "contact_nf") && (BOBINES.indexOf(T(pc)) >= 0 || /^(sectionneur|disjoncteur|disj_moteur)$/.test(T(pc)))) add(pc.ref);
      else if (type === "mn" && T(pc) === "disjoncteur") add(pc.ref);   // la bobine à manque de tension : le repère de son disjoncteur
    }
    return L;
  }

  /* ---------- schéma : création, copie, lecture sûre d'un fichier ---------- */
  const FORMAT = "schemas-papara";
  function nouveau(titre) { return { format: FORMAT, version: 1, titre: titre || "Mon schéma", pieces: [], fils: [] }; }
  const cloner = (s) => JSON.parse(JSON.stringify(s));
  function nouvelId(s, prefixe) {
    let n = 0; const re = new RegExp("^" + prefixe + "(\\d+)$");
    for (const o of (prefixe === "f" ? s.fils : s.pieces) || []) { const m = re.exec(o.id || ""); if (m) n = Math.max(n, +m[1]); }
    return prefixe + (n + 1);
  }
  const entier = (v, min, max, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  // le programme d'un automate est vérifié par automate.js (chargé avant l'éditeur, ou par require dans Node)
  function automateJs() { if (typeof module === "object" && module.exports) { try { return require("./automate.js"); } catch (e) { return null; } } return g.SchemasAutomate || null; }
  // le calcul de l'installation (Fichier → Calcul de l'installation) est vérifié par dimensionnement.js
  function dimJs() { if (typeof module === "object" && module.exports) { try { return require("./dimensionnement.js"); } catch (e) { return null; } } return g.SchemasDim || null; }
  function dossierJs() { if (typeof module === "object" && module.exports) { try { return require("./dossier.js"); } catch (e) { return null; } } return g.SchemasDossier || null; }
  // les hypothèses de « Dimensionner l'armoire » (Fichier, armoire.js, 4 décembre) : gardées avec le schéma
  function armoireJs() { if (typeof module === "object" && module.exports) { try { return require("./armoire.js"); } catch (e) { return null; } } return g.SchemasArmoire || null; }   // le dossier (page de garde, cartouche, indices…), 3 décembre
  const libreOk = (pc, id) => { const T = TYPES[pc.type]; return !!(T && T.libre && T.libre(id, parametres(pc))); };
  const texte = (v, max) => String(v == null ? "" : v).replace(/[\u0000-\u001f<>]/g, "").slice(0, max);
  // la longueur gardée pour un texte (16 par défaut) ; elle suit ce que le panneau laisse écrire : le nom, 32 (ceux des exemples du labo, « interrupteurs de
  // proximité » ; la case d'un élève s'arrête à 16) ; les listes de repères et les positions d'un commutateur (« ARRET/MANUEL/AUTOMATIQUE »), 80 ; les entrées du télétransmetteur, 24
  const LONGS = { nom: 32, chauffage: 80, eclairage: 80, ventilateurs: 80, halogenes: 80, positions: 80, e1: 24, e2: 24, e3: 24, e4: 24 };
  const FROID = { depart: 1, exterieur: 1 };   // des températures (°C) : les seuls nombres qui peuvent être négatifs
  function valider(o) {
    if (!o || typeof o !== "object") throw new Error("Ce fichier ne contient pas de schéma.");
    if (o.format && o.format !== FORMAT) throw new Error("Ce fichier n'est pas un schéma de l'atelier.");
    if (!Array.isArray(o.pieces) || !Array.isArray(o.fils)) throw new Error("Ce fichier ne contient pas de schéma (pièces et fils manquants).");
    const s = nouveau(texte(o.titre || "Schéma importé", 80)), ids = new Set();
    for (const q of o.pieces.slice(0, 600)) {
      if (!q || !TYPES[q.type]) continue;
      const T = TYPES[q.type], p = {};
      for (const k of Object.keys(T.p)) if (q.p && q.p[k] != null) {   // un nombre (0 compris : Ti = 0, I = 0…) ; vide ou pas un nombre : la valeur par défaut
        const x = q.p[k] === "" ? NaN : Number(q.p[k]);
        p[k] = typeof T.p[k] === "number" ? (Number.isFinite(x) ? Math.max(FROID[k] ? -100 : 0, Math.min(1e5, x)) : T.p[k]) : texte(q.p[k], LONGS[k] || 16);
      }
      let id = texte(q.id, 20) || "p"; if (!/^p\d+$/.test(id) || ids.has(id)) id = "p" + (ids.size + 1000 + Math.floor(Math.random() * 1e6));
      ids.add(id);
      const pc = { id, type: q.type, x: entier(q.x, -2000, 2000, 0), y: entier(q.y, -2000, 2000, 0), rot: entier(q.rot, 0, 3, 0), ref: texte(q.ref, 12), p };
      if (q.type === "automate") { const SA = automateJs(); pc.prog = SA ? SA.validerProg(q.prog) : (q.prog && typeof q.prog === "object" ? JSON.parse(JSON.stringify(q.prog)) : undefined); }
      s.pieces.push(pc);
    }
    const fids = new Set();
    for (const f of o.fils.slice(0, 2000)) {
      if (!f || !Array.isArray(f.pts)) continue;
      const pts = nettoyer(f.pts.slice(0, 200).filter((q) => Array.isArray(q) && q.length >= 2).map((q) => [entier(q[0], -2000, 2000, 0), entier(q[1], -2000, 2000, 0)]));
      if (pts.length < 2) continue;
      let id = texte(f.id, 20); if (!/^f\d+$/.test(id) || fids.has(id)) id = "f" + (fids.size + 1000 + Math.floor(Math.random() * 1e6));
      fids.add(id);
      s.fils.push({ id, pts });
    }
    if (o.dim && typeof o.dim === "object") { const D = dimJs(), d = D ? D.valider(o.dim) : null; if (d && (d.departs.length || d.arrivee)) s.dim = d; }
    if (o.dossier && typeof o.dossier === "object") { const DJ = dossierJs(), d = DJ ? DJ.valider(o.dossier) : null; if (d) s.dossier = d; }
    if (o.armoire && typeof o.armoire === "object") { const AJ = armoireJs(); if (AJ) s.armoire = AJ.valider(o.armoire); }
    return s;
  }
  function bornesDe(s) { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const pc of s.pieces) { const b = boiteAbs(pc); x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
    for (const f of s.fils) for (const q of f.pts) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
    return Number.isFinite(x0) ? [x0, y0, x1, y1] : [0, 0, 40, 30];
  }

  const API = { positions, G, TYPES, CATS, SOLAIRES, BOBINES, TEMPOS, ORGANES, GRANDEURS, CONTACTS_LIES, AVEC_NUM, POTENTIELS, TENSIONS, COULEURS, DIRS,
    rotP, rotDir, paire, parametres, nature, bornesLocales, bornesAbs, boiteLocale, boiteAbs, surSegment, surFil,
    netlist, nettoyer, router, prochainRef, numeroContact, appareilsPour, nouveau, cloner, nouvelId, valider, bornesDe, libreOk, FORMAT, NOMS_ZELIO };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasModele = API;
})(typeof window !== "undefined" ? window : globalThis);
