/* =====================================================================
   Atelier schémas — le MOTEUR DE SIMULATION (aucun accès à la page : marche aussi dans Node)
   Principe :
   - chaque borne est un nœud ; les fils et les contacts fermés réunissent des nœuds (union-find) ;
   - les repères de potentiel (L, N, L1…, +24 V, 0 V, PE) et le secondaire d'un transformateur alimenté
     imposent un potentiel à leur nœud ;
   - un récepteur (bobine, voyant, primaire de transformateur) fonctionne quand ses deux bornes sont
     sur la bonne paire de potentiels (230 V entre phase et neutre, 400 V entre deux phases…) ;
   - les contacts dépendent des bobines : on recommence jusqu'à ce que plus rien ne bouge (point fixe),
     un changement d'enclenchement à la fois (les retombées d'abord) ; un état déjà vu = oscillation ;
   - deux potentiels différents réunis sans récepteur entre eux = court-circuit : la protection la plus
     petite sur le chemin déclenche (fusible, disjoncteur) ; sans protection, toute l'alimentation est coupée ;
   - temporisations et échauffement des moteurs en temps simulé (avancer(ms)) : les essais utilisent une
     horloge fictive, la page avance au rythme de l'écran.
   Automate (API) : ses entrées lisent le 24 V continu entre Ix et COM, ses sorties à relais ferment
   Cx-Qx ; après chaque point fixe, l'automate fait ses cycles, et si une sortie change on recommence.
   Variateur : alimenté par L1, L2, L3, il fournit U, V, W (fréquence variable, rampes ACC/DEC, sens
   par l'ordre des phases) ; ses entrées LI1…LI4 lisent son +24 V ; la consigne vient de AI1 (0-10 V),
   de la molette ou des vitesses présélectionnées. Les tensions analogiques (0-10 V) sont calculées à part.
   Harmoniques (2 décembre, le banc Harmotris) : à la demande (harmoniques()), le réseau de puissance est refait en impédances
   (selfs, condensateurs, transformateur Dyn, liaisons des points de mesure) et les récepteurs non linéaires (lampes à gradateur,
   à ballast, entrée d'un variateur) en sources de courant, rang par rang (harmo.js) : ce que lit un analyseur de réseau à chaque
   point de mesure.
   Prévu pour plus tard : un système animé n'aura qu'à agir sur les appareils (action()) et à lire l'état (etat()).
   ===================================================================== */
(function (g) {
  "use strict";
  const M = (typeof module === "object" && module.exports) ? require("./modele.js") : g.SchemasModele;
  const SA = (typeof module === "object" && module.exports) ? require("./automate.js") : g.SchemasAutomate;
  const HA = (typeof module === "object" && module.exports) ? require("./harmo.js") : g.SchemasHarmo;   // les harmoniques (l'analyseur de réseau)

  /* ---------- appareils ---------- */
  const PRINCIPAL = { bobine: "contacteur", relais: "relais", tempo_travail: "travail", tempo_repos: "repos", thermique: "thermique",
    sectionneur: "sectionneur", disjoncteur: "disjoncteur", disj_moteur: "disj_moteur", fusible: "fusible",
    bp_no: "bouton", bp_nf: "bouton", arret_urgence: "au", selecteur: "selecteur", interrupteur: "interrupteur",
    fdc_no: "fdc", fdc_nf: "fdc", capteur: "capteur", transfo: "transfo", voyant: "voyant", moteur: "moteur", moteur6: "moteur", moteur2v: "moteur",
    automate: "automate", variateur: "variateur", demarreur: "demarreur", potentiometre: "potentiometre", capteur3: "capteur", chariot: "chariot", cuve: "cuve", tapis: "tapis", tri: "tri", electrovanne: "electrovanne",
    barriere: "barriere", montecharge: "montecharge", station: "station", differentiel: "differentiel", cpi: "cpi", condensateurs: "condensateurs", irve: "irve", module: "module", frein: "frein", transmetteur: "transmetteur", surpresseur: "surpresseur",
    sonde: "sonde", ssr: "ssr", chauffage: "chauffage", regulateur: "regulateur", four: "four",
    pressostat: "pressostat", flotteur: "flotteur", thermostat: "thermostat", bruleur: "bruleur", afficheur: "afficheur", avertisseur: "klaxon", chaudiere: "chaudiere",
    telerupteur: "telerupteur", luminaire: "luminaire", prise: "prise", baes: "baes", compteur: "compteur", pompedos: "pompedos", injection: "injection", silo: "silo", teletrans: "teletrans",
    rm4: "rm4", spbe: "spbe", alim24: "alim24", inter_sect: "interrupteur", commutateur: "commutateur", transfo3: "transfo3", salle: "salle",
    self: "self", self3: "self", condensateur: "capa", gradateur: "gradateur", mesure: "mesure", ventilateur: "ventilateur", harmotris: "harmotris", telecommande: "telecommande" };
  // plusieurs contacts pour un même appareil (un pressostat peut avoir un contact à ouverture et un à fermeture, même repère)
  const MULTI = new Set(["bouton", "au", "selecteur", "interrupteur", "fdc", "capteur", "pressostat", "flotteur", "thermostat", "commutateur"]);
  const GRANDEUR = { pressostat: "pression", flotteur: "niveau", thermostat: "temperature" };   // ce que suit le contact
  const UNITE_G = { pression: "bar", niveau: "%", temperature: "°C" }, NOM_G = { pression: "la pression", niveau: "le niveau d'eau", temperature: "la température" };
  const A_BOBINE = new Set(["contacteur", "relais", "travail", "repos", "telerupteur"]);
  const NOM_SORTE = { contacteur: "le contacteur", relais: "le relais", travail: "le relais temporisé", repos: "le relais temporisé",
    thermique: "le relais thermique", sectionneur: "le sectionneur", disjoncteur: "le disjoncteur", disj_moteur: "le disjoncteur-moteur",
    differentiel: "un interrupteur différentiel", cpi: "un contrôleur d'isolement",
    fusible: "le fusible", bouton: "le bouton", au: "l'arrêt d'urgence", selecteur: "le sélecteur", interrupteur: "l'interrupteur",
    fdc: "le fin de course", capteur: "le capteur", transfo: "le transformateur", voyant: "le voyant", moteur: "le moteur",
    automate: "l'automate", variateur: "le variateur", demarreur: "le démarreur", potentiometre: "le potentiomètre", chariot: "le chariot", cuve: "la cuve", tapis: "le tapis", tri: "le tapis de tri", electrovanne: "l'électrovanne",
    barriere: "la barrière", montecharge: "le monte-charge", station: "la station de pompage", module: "le module de sécurité", frein: "le frein", transmetteur: "le transmetteur", surpresseur: "le surpresseur",
    sonde: "la sonde", ssr: "le relais statique", chauffage: "la résistance chauffante", regulateur: "le régulateur", four: "le four",
    pressostat: "le pressostat", flotteur: "l'interrupteur de niveau", thermostat: "le thermostat", bruleur: "le brûleur", afficheur: "l'afficheur", klaxon: "l'avertisseur sonore", chaudiere: "la chaudière",
    telerupteur: "le télérupteur", luminaire: "le luminaire", prise: "la prise de courant", baes: "le bloc de secours (BAES)",
    compteur: "le compteur d'eau", pompedos: "la pompe doseuse", injection: "l'injection de produit", silo: "le silo à drêche", teletrans: "le télétransmetteur",
    rm4: "le relais de contrôle de niveau", spbe: "la station de pompage", alim24: "l'alimentation 24 V continu",
    commutateur: "le commutateur", transfo3: "le transformateur triphasé", salle: "la salle de spectacle",
    self: "la self", capa: "le condensateur", gradateur: "le gradateur", mesure: "le point de mesure", ventilateur: "le ventilateur", harmotris: "le banc Harmotris",
    telecommande: "la télécommande des BAES" };
  const T_DS = { U: "2/T1", V: "4/T2", W: "6/T3" };
  // la station SPBE-C (2 décembre) : volumes (L) ; débits (L/s) de P1, P2, P3 ; des vannes V1, V2 (consommation), V3 (vidange du
  // bassin) ; la fuite du clapet C4 ; électrodes : la cuve et la hauteur (fraction) ; résistance (kΩ) vue par un relais de niveau
  const SPBE = { puits: 60, bassin: 25, res: 25, q: [1.25, 0.5, 0.5], vanne: 0.35, v3: 0.4, fuite: 0.3, envers: 0.4, rEau: 4, rFilm: 40 };
  // la salle de spectacle 3SA (2 décembre), en °C par seconde, le temps de la maquette (plus vite que la vraie salle) : le chauffage à
  // pleine puissance (ses résistances, le soufflage en marche) ; le public, salle pleine (200 spectateurs) ; un luminaire allumé ; les
  // pertes, par °C d'écart avec l'extérieur : les murs, l'extraction en PV, en GV. La sonde PT100 et son transmetteur : −50 à +50 °C
  const SALLE = { chauffe: 0.25, public: 0.15, lampe: 0.004, murs: 0.004, pv: 0.010, gv: 0.030, places: 200, tmin: -50, tmax: 50 };
  const ELEC_SPBE = { bb: ["bassin", 0.2, "bassin bas"], bh: ["bassin", 0.8, "bassin haut"], rb: ["res", 0.2, "réservoir bas"], ri: ["res", 0.5, "réservoir intermédiaire"], rh: ["res", 0.8, "réservoir haut"] };
  const zelioDe = (d) => !!(d && d.principal && d.principal.type === "automate" && d.principal.p && d.principal.p.modele === "zelio");
  const tsxDe = (d) => !!(d && d.principal && d.principal.type === "automate" && d.principal.p && d.principal.p.modele === "tsx");   // le TSX 37 de la salle 3SA : 16 entrées, 12 sorties
  const twidoDe = (d) => !!(d && d.principal && d.principal.type === "automate" && d.principal.p && d.principal.p.modele === "twido");   // le Twido du monte-charge : 12 entrées, 8 sorties
  const NOMS_Z = ["I1", "I2", "I3", "I4", "I5", "I6", "I7", "I8", "I9", "IA", "IB", "IC"];
  const nomEntree = (d, k) => (zelioDe(d) ? NOMS_Z[k] : "%I0." + k);   // les sorties d'un démarreur progressif
  // récepteurs simples de l'éclairage du bâtiment (2 décembre) : jugés après le point fixe, comme les voyants
  const RECEPTEURS_SIMPLES = new Set(["luminaire", "prise", "baes", "pompedos", "teletrans", "ventilateur", "telecommande"]);
  const NOM_RECEPTEUR = { luminaire: "Le luminaire", prise: "La prise", baes: "Le BAES", pompedos: "La pompe doseuse", teletrans: "Le télétransmetteur", ventilateur: "Le ventilateur", telecommande: "La télécommande" };
  // le banc Harmotris (2 décembre) : le coffret (capacité thermique J/K, pertes par ses parois W/K, par ventilateur en marche W/K),
  // le conducteur neutre (°C de plus par A², constante de temps en ms) ; le réseau de la salle vu du banc (Ω à 50 Hz par
  // conducteur), la prise de terre (le neutre et les masses, en TT, Ω)
  const HARMO_TH = { C: 1500, g0: 5, gv: 40, kn: 0.8, tauN: 30000 };
  const RES_H = { r: 0.15, x: 0.1, terre: 30 };
  // un gradateur à angle de phase : la part de la puissance qui passe (molette pos, de 0 à 1 ; angle d'amorçage (1 − pos) · 165°)
  const fracGrad = (pos) => { const a = (1 - clamp(pos, 0, 1)) * 165 * Math.PI / 180; return 1 - a / Math.PI + Math.sin(2 * a) / (2 * Math.PI); };
  // le gradateur commandé en 0-10 V (4 décembre, le Ciné 3S) : la puissance suit la tension (loi linéaire : 0,5 V éteint, 10 V à
  // fond, comme le relevé du TP) ; posPourFrac : la position de molette qui donne cette puissance (pour ses harmoniques)
  const fracCde = (u) => clamp((u - 0.5) / 9.5, 0, 1);
  const posPourFrac = (f) => { let a = 0, b = 1; for (let i = 0; i < 30; i++) { const c = (a + b) / 2; if (fracGrad(c) < f) a = c; else b = c; } return (a + b) / 2; };
  // l'éclairement de la salle (lux, au luxmètre) : la lumière du jour par les portes, 10 lux par watt de lampe ; une halogène
  // gradée éclaire moins que sa puissance (elle rougit)
  const LUX = { ambiant: 40, parW: 10 };
  const BIDON_L = 20;   // le bidon de produit de l'injection : 20 litres
  const SILO_KG = 20000, REMORQUE_KG = 2000;   // le silo à drêche : 20 t ; la remorque : 2 t
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // vapeur saturée (chaudière) : la pression relative (bar) d'après la température de l'eau, et l'inverse. Approximation
  // (T/100)⁴ − 1 : 100 °C → 0 bar, 151 °C → 4,2 bar (vrai : 3,9), 175 °C → 8,4 bar (vrai : 7,9)
  const presSat = (T) => (T <= 100 ? 0 : Math.pow(T / 100, 4) - 1);
  const tempSat = (p) => 100 * Math.pow(1 + Math.max(0, p), 0.25);
  const nf1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");

  /* ---------- potentiels ---------- */
  const BASE = {
    L1: { chaud: true, net: "R", ph: 0, nom: "L1" }, L2: { chaud: true, net: "R", ph: 1, nom: "L2" }, L3: { chaud: true, net: "R", ph: 2, nom: "L3" },
    N: { chaud: false, net: "R", nom: "N" }, PE: { chaud: false, net: "PE", nom: "PE (terre)" },
    "+24": { chaud: true, net: "DC", nom: "+24 V" }, "0V": { chaud: false, net: "DC", nom: "0 V" } };
  const POT_ALIM = { L: "L1", N: "N", L1: "L1", L2: "L2", L3: "L3", "+24": "+24", "0V": "0V", PE: "PE" };
  function lireTension(t) { const m = /^(\d+)([~=])$/.exec(String(t || "")); return m ? { v: +m[1], ac: m[2] === "~" } : { v: 230, ac: true }; }
  const txtTension = (u) => `${u.v} V${u.ac ? " ~" : " continu"}`;
  /* résistance équivalente entre ra et rb d'un réseau de résistances E = [[x, y, R]] : on injecte 1 A en ra, rb à 0 V,
     et on résout les tensions des nœuds (méthode des nœuds, Gauss) ; Infinity si rien ne relie ra à rb */
  function resEquivalente(E, ra, rb) {
    const adj = new Map(), lien = (x, y, g) => { if (!adj.has(x)) adj.set(x, []); adj.get(x).push([y, g]); };
    for (const [x, y, R] of E) { lien(x, y, 1 / R); lien(y, x, 1 / R); }
    const vus = new Set([ra]), file = [ra];
    while (file.length) { const x = file.pop(); for (const [y] of adj.get(x) || []) if (!vus.has(y)) { vus.add(y); file.push(y); } }
    if (!vus.has(rb)) return Infinity;
    const L = [...vus].filter((x) => x !== rb), idx = new Map(L.map((x, i) => [x, i])), n = L.length;
    const G = L.map(() => new Float64Array(n + 1));
    for (const x of L) { const i = idx.get(x); for (const [y, g] of adj.get(x) || []) { G[i][i] += g; if (y !== rb) G[i][idx.get(y)] -= g; } }
    G[idx.get(ra)][n] = 1;
    for (let c = 0; c < n; c++) {
      let p = c; for (let k = c + 1; k < n; k++) if (Math.abs(G[k][c]) > Math.abs(G[p][c])) p = k;
      if (Math.abs(G[p][c]) < 1e-15) continue;
      if (p !== c) { const z = G[c]; G[c] = G[p]; G[p] = z; }
      for (let k = 0; k < n; k++) if (k !== c && G[k][c]) { const f = G[k][c] / G[c][c]; for (let j = c; j <= n; j++) G[k][j] -= f * G[c][j]; }
    }
    const i = idx.get(ra); return G[i][n] / G[i][i];
  }
  const nfD = (x, d) => x.toFixed(d).replace(".", ",");
  const txtOhm = (r) => (r == null ? "—" : r === Infinity ? "OL" : r < 0.05 ? "0,0 Ω" : r < 9.95 ? nfD(r, 1) + " Ω" : r < 999.5 ? Math.round(r) + " Ω"
    : r < 9995 ? nfD(r / 1000, 2) + " kΩ" : r < 999500 ? nfD(r / 1000, 1) + " kΩ" : nfD(r / 1e6, 2) + " MΩ");

  class UF {
    constructor(n) { this.p = new Int32Array(n); for (let i = 0; i < n; i++) this.p[i] = i; }
    find(i) { const p = this.p; while (p[i] !== i) { p[i] = p[p[i]]; i = p[i]; } return i; }
    union(a, b) { a = this.find(a); b = this.find(b); if (a !== b) this.p[b] = a; }
  }

  /* options.panne (dépannage) : { fil: id } un fil coupé, { piece: id, i } un contact (ou un pôle i) qui ne conduit plus,
     une bobine ou un voyant coupé. Pannes « réalistes » (sorte) : { piece, i, sorte: "soude" } un contact (ou un pôle) soudé,
     qui reste fermé ; { piece, sorte: "court" } une bobine en court-circuit (elle relie ses deux bornes : le fusible fond) ;
     { piece, sorte: "reglage" } un relais thermique réglé trop bas (il déclenche alors que le moteur tire son courant
     normal) ; { piece, sorte: "phases" } deux phases inversées au bornier d'un moteur (il tourne à l'envers).
     Le dessin ne change pas : seuls les mesures et le fonctionnement le montrent. */
  function simulation(schema, options) {
    const opt = options || {}, panne = opt.panne && (opt.panne.fil || opt.panne.piece) ? opt.panne : null;
    const s = schema, pieces = s.pieces || [], netR = M.netlist(s);   // netR : le schéma tel qu'il est dessiné
    const net = panne && panne.fil ? M.netlist(Object.assign({}, s, { fils: (s.fils || []).filter((f) => f.id !== panne.fil) })) : netR;
    const NB = Math.max(1, net.nb);
    const nd = (pc, b) => { const n = net.borne[pc.id + ":" + b]; return n == null ? -1 : n; };
    const INFO = Object.assign({}, BASE);
    const info = (p) => INFO[p] || null;
    const chaud = (p) => !!(INFO[p] && INFO[p].chaud);
    const nomPot = (p) => (INFO[p] ? INFO[p].nom : p);

    let t = 0, sale = true, defaut = null;
    let coupe = false, avant = null, cale = false;   // cale : le groupe électrogène a calé (plus de tension nulle part)   // consignation : l'alimentation générale coupée ; avant : les potentiels juste avant la coupure
    const journal = [], courts = [];
    const dev = {}, devDe = new Map(), remarques = [];
    let vibrentAvant = new Set();

    /* ----- les appareils du schéma ----- */
    function etatInitial(d) {
      const P = d.principal ? M.parametres(d.principal) : {};
      switch (d.sorte) {
        case "contacteur": case "relais": case "travail": case "repos":
          Object.assign(d, { alim: false, depuis: -1e12, jamais: true, grille: false, main: false, soude: false, delai: Math.max(100, Math.min(600000, Math.round((Number(P.delai) || 3) * 1000))) }); break;
        case "telerupteur": Object.assign(d, { alim: false, depuis: -1e12, jamais: true, grille: false, bascule: false }); break;   // bascule : ses contacts ont changé d'état
        case "luminaire": case "prise": Object.assign(d, { alim: false, grille: false }); break;
        case "baes": Object.assign(d, { alim: false, grille: false, charge: false, secours: false, repos: false, force: false, forceDebut: null, forceFin: null, tc: null, alimAv: undefined }); break;   // charge : il a déjà été alimenté (batterie chargée)
        // la télécommande des BAES : reserve, sa réserve d'énergie (elle a déjà été alimentée) ; led : le signal en cours (5 s)
        case "telecommande": Object.assign(d, { alim: false, grille: false, reserve: false, led: null, baes: [] }); break;
        case "transfo": Object.assign(d, { alim: false, grille: false }); break;
        // module de sécurité : sorties fermées quand il est armé ; discord : un seul canal s'est ouvert (il attend les deux) ;
        // rPrec : la boucle S33-S34 était fermée au dernier passage (il s'arme sur un front montant ; vrai au départ : pas
        // de réarmement tout seul à la mise sous tension)
        case "module": Object.assign(d, { alim: false, grille: false, sorties: false, discord: false, rPrec: true, c1: false, c2: false, r: false }); break;
        case "voyant": case "electrovanne": case "frein": case "ssr": case "chauffage": Object.assign(d, { alim: false, grille: false }); break;
        case "regulateur": Object.assign(d, { alim: false, grille: false, sortie: false, u: 0, I: 0, pvPrec: null, derF: 0, pv: null, sonde: null }); break;
        case "sonde": Object.assign(d, { temp: 20 }); break;
        case "four": { const t0 = clamp(Number(P.depart) || 20, -20, 60); Object.assign(d, { temp: t0, tvue: t0, porte: false, hf: 0, pic: t0, creux: t0, ecart: 0, hist: [], chauffe: false, perf: null, reg: null }); break; }
        // chaudière : la température de l'eau (la pression en découle), le niveau (fraction du tube de niveau), la vapeur demandée ;
        // asec : le brûleur chauffe sans eau (danger) ; soupape : la soupape de sécurité souffle ; noye : trop d'eau (primage)
        case "chaudiere": {
          const p0 = clamp(Number(P.depart) || 0, 0, 30), t0 = p0 > 0 ? tempSat(p0) : 20, n0 = clamp((P.niveau == null ? 60 : Number(P.niveau) || 0) / 100, 0, 1.1);
          Object.assign(d, { temp: t0, tvue: t0, pres: presSat(t0), niv: n0, conso: clamp((Number(P.conso) || 0) / 100, 0, 1), hf: 0, chauffe: false, alimente: false, envers: false, purge: false,
            soupape: false, soupapes: 0, asec: false, asecs: 0, noye: false, pic: presSat(t0), creux: presSat(t0), ecart: 0, hist: [], nPic: n0 * 100, nCreux: n0 * 100, perf: null, reg: null });
          break;
        }
        case "bruleur": Object.assign(d, { alim: false, grille: false, defaut: false, depuis: -1e12, jamais: true }); break;
        case "silo": Object.assign(d, { niv: clamp((P.stock == null ? 60 : Number(P.stock) || 0) / 100, 0, 1), r: 0, tour: 0, remorque: false, charge: 0, parTerre: 0, bourrages: 0, force: false, forceAvant: false,
          tombe: false, deborde: false, videDit: false, charges: 0 }); break;   // niv : fraction du silo (20 t) ; r : la vanne (0 fermée, 1 ouverte) ; tour : tours de vis
        case "pompedos": Object.assign(d, { alim: false, grille: false, entree: false, coups: 0, dernier: -1e12, ko: false, sec: false, trop: false }); break;
        case "teletrans": Object.assign(d, { alim: false, grille: false, entrees: [false, false, false, false], ko: false, alarmes: 0, alimAvant: false }); break;
        // relais de niveau : eau (il voit de l'eau, selon sa sensibilité), dans (son électrode est dans l'eau)
        case "rm4": Object.assign(d, { alim: false, grille: false, eau: false, dans: false, depuis: -1e12, jamais: true }); break;
        case "alim24": Object.assign(d, { alim: false, grille: false, depuis: -1e12, jamais: true }); break;
        case "spbe": {   // les volumes d'eau (L), les vannes, ce qui a été signalé (pompe à sec, à l'envers, débordement)
          const f = (k, d0) => clamp((P[k] == null || P[k] === "" ? d0 : Number(P[k]) || 0) / 100, 0, 1);
          Object.assign(d, { puits: f("puits", 80) * SPBE.puits, bassin: f("bassin", 0) * SPBE.bassin, res: f("reservoir", 0) * SPBE.res,
            v1: P.v1 === "ouverte", v2: P.v2 === "ouverte", v3: P.v3 === "ouverte", fuite: false, sol: 0, deborde: false, debords: 0, aSec: [false, false, false], enversDit: [false, false, false], envers: false });
          break;
        }
        case "injection": {   // le débit d'eau (m³/h), l'eau passée (m³), le produit injecté (mL), le bidon (% de 20 L), les impulsions
          const b0 = clamp(P.bidon == null ? 60 : Number(P.bidon) || 0, 0, 100);
          Object.assign(d, { debit: clamp(Number(P.debit) || 0, 0, 200), vol: 0, prod: 0, bidon: b0, imp: 0, vol0: 0, prod0: 0, sec: false });
          break;
        }
        case "afficheur": Object.assign(d, { alim: false, grille: false, val: null, mA: 0, err: false, r1: false, r2: false, tr: null, sonde: null }); break;
        case "klaxon": Object.assign(d, { alim: false, grille: false }); break;
        case "pressostat": case "flotteur": case "thermostat": Object.assign(d, { actionne: false, verrou: false, coince: false }); break;
        case "condensateurs": d.alim = false; break;   // batterie de condensateurs : alimentée quand ses trois bornes voient les trois phases
        // borne de recharge : alimentée quand la phase et le neutre (ou les trois phases) arrivent ; elle charge si une voiture est
        // branchée ; « sur » = la protection juste en amont, quand son calibre est trop petit (elle déclenche après SEUIL_IRVE)
        case "irve": Object.assign(d, { alim: false, branche: true, sur: null, chauffe: 0 }); break;
        case "thermique": d.declenche = false; break;
        case "sectionneur": Object.assign(d, { ferme: true, fondus: [false, false, false] }); break;
        case "disjoncteur": case "disj_moteur": case "differentiel": Object.assign(d, { ferme: true, declenche: false }); break;
        case "cpi": Object.assign(d, { alarme: false, actionne: false }); break;
        // l'interrupteur (commande) est ouvert au départ ; l'interrupteur-sectionneur de proximité (même sorte) selon son réglage
        case "interrupteur": {   // panne « ouvert » : quelqu'un a laissé l'interrupteur de proximité ouvert (cadenassé) après une intervention
          const pp = panne && panne.sorte === "ouvert" ? pieces.find((q) => q.id === panne.piece) : null, laisse = !!(pp && pp.type === "inter_sect" && (pp.ref || "").trim() === d.ref);
          d.actionne = !!(d.principal && d.principal.type === "inter_sect" && P.etat !== "ouvert" && !laisse); break;
        }
        case "commutateur": { const L = d.principal ? M.positions(d.principal) : ["0", "1"]; Object.assign(d, { pos: Math.max(0, L.indexOf(String(P.depart == null ? "" : P.depart).trim())), actionne: false }); break; }
        case "transfo3": Object.assign(d, { itPhase: null, itDouble: false }); if (P.couplage === "Dyn11") Object.assign(d, { alim: false, grille: false }); break;
        // la salle de spectacle : sa température (°C), le public, l'extérieur ; le pupitre opérateur (consigne, écart, hystérésis) ;
        // tLue : la température que l'automate a calculée (%MW200, en °C) ; chaleurR : la chaleur des résistances qui passe dans l'air
        case "salle": {
          const t0 = clamp(P.depart == null || P.depart === "" ? 19 : Number(P.depart) || 0, -20, 45);
          Object.assign(d, { temp: t0, ext: clamp(Number(P.exterieur) || 0, -20, 45), public: clamp(Math.round(Number(P.public) || 0), 0, SALLE.places),
            consigne: clamp(Number(P.consigne) || 0, 5, 40), ecart: clamp(Number(P.ecart) || 0, 0, 20), hyst: clamp(Number(P.hyst) || 0, 0, 10),
            tLue: null, chaleurR: 0, vitesse: "arret", souffle: false, chauffe: 0, lampes: 0, sansAir: false, sansAirDit: false, pic: t0, creux: t0, hist: [],
            lux: LUX.ambiant, lumN: [], mode: 0, message: -1, modeDemande: null });
          // panne : quelqu'un a changé un réglage au pupitre opérateur (la consigne, l'écart de ventilation, l'hystérésis du chauffage)
          if (panne && d.principal && panne.piece === d.principal.id && /^(consigne|ecart|hyst)$/.test(panne.sorte)) d[panne.sorte] = Number(panne.valeur);
          break;
        }
        case "fusible": d.fondu = false; break;
        // le gradateur : allumé ou éteint (son bouton), sa molette (pos, de 0 à 1) ; un point de mesure : ses cavaliers en place
        case "gradateur": Object.assign(d, P.commande === "0-10V" ? { on: false, pos: 0, uc: 0, cde: true, grille: false }
          : { on: P.etat === "allume", pos: clamp((P.pos == null || P.pos === "" ? 100 : Number(P.pos) || 0) / 100, 0, 1), grille: false }); break;
        case "mesure": d.cav = [true, true, true, true]; break;
        case "ventilateur": Object.assign(d, { alim: false, grille: false }); break;
        // le banc Harmotris : la température dans le coffret, celle du conducteur neutre (°C), la porte (fermée), la chaleur des lampes (W)
        case "harmotris": { const ta = clamp(P.ambiante == null || P.ambiante === "" ? 25 : Number(P.ambiante) || 0, 0, 45); Object.assign(d, { temp: ta, tN: ta, iN: 0, porte: false, chaleur: 0, ventiles: 0, chaudDit: false }); break; }
        case "bouton": Object.assign(d, { appuye: false, maintenu: false }); break;
        case "moteur": Object.assign(d, { w: 0, sens: 0, etatM: "arret", couplage: null, chauffe: 0, tente: false, grille: false, var: null, bloque: false, regleBas: false, pointe: 0, dem: false, tourne: false, t0: 0 }); break;
        case "chariot": Object.assign(d, { pos: P.depart === "droite" ? 1 : P.depart === "milieu" ? 0.5 : 0, vit: 0, butee: 0, butees: 0 }); break;
        case "tapis": Object.assign(d, { pos: 0, vit: 0, vues: 0, bac: 0, entrees: 0 }); break;
        case "tri": Object.assign(d, { pos: 0, vit: 0, vues: 0, bac: 0, entrees: 0, r: 0, bac1: 0, bac2: 0, cote: 0, tombees: 0, coince: false }); break;
        case "cuve": Object.assign(d, { niv: clamp((Number(P.niveau) || 0) / 100, 0, 1), conso: clamp((Number(P.conso) || 0) / 100, 0, 1), deborde: false, debords: 0, vide: false, envers: false,
          pic: clamp(Number(P.niveau) || 0, 0, 100), creux: clamp(Number(P.niveau) || 0, 0, 100), ecart: 0, hist: [], perf: null, reg: null }); break;
        case "surpresseur": Object.assign(d, { pres: 0, conso: clamp((Number(P.conso) || 0) / 100, 0, 1), vitP: 0, envers: false, pic: 0, creux: 0, ecart: 0, hist: [], perf: null, reg: null }); break;
        case "transmetteur": Object.assign(d, { mA: 4, x: 0, alim: false, envers: false }); break;
        case "station": Object.assign(d, { niv: clamp((Number(P.niveau) || 0) / 100, 0, 1), conso: clamp((Number(P.conso) || 0) / 100, 0, 1), deborde: false, debords: 0, vide: false, envers: false }); break;
        case "barriere": Object.assign(d, { pos: 0, vit: 0, butee: 0, butees: 0, voitures: [], passees: 0, chocs: 0, surVoiture: false }); break;
        case "montecharge": Object.assign(d, { pos: P.depart === "haut" ? 1 : 0, vit: 0, butee: 0, butees: 0, porte: true, dangers: 0, danger: false, brusques: 0, glisse: false, glissades: 0, contreFrein: false, forcages: 0, chutes: 0,
          porteOuverte: 0, machOuverte: false, surcourses: 0, surcourse: 0 }); break;   // le monte-charge du labo : la porte ouverte (0 : aucune, 1 ou 2 : celle de cet étage), la porte de la machinerie
        case "automate": {
          const nE = zelioDe(d) || twidoDe(d) ? 12 : tsxDe(d) ? 16 : 8, nS = tsxDe(d) ? 12 : 8;
          Object.assign(d, { alim: false, grille: false, run: d.run === false ? false : true, actif: false, entrees: new Array(nE).fill(false), sorties: new Array(nS).fill(false), aq: 0, ko: new Set(), instable: false, api: SA.creerAutomate(d.principal && d.principal.prog, nE, nS), alimTxt: "" });
          if (tsxDe(d)) Object.assign(d, { mA: 0, iw: 0, tr: null });   // l'entrée analogique %IW3.0 : le courant de la boucle, la valeur lue
          break;
        }
        case "variateur": Object.assign(d, { alim: false, grille: false, defaut: null, fs: 0, cible: 0, dir: 1, LI: [false, false, false, false], ai1: 0, ordre: 0, deux: false, fRef: 0, origine: "AI1", molette: d.molette == null ? 0.5 : d.molette, aiTrop: false,
          ai3: 0, tr: null, pv: 0, pidI: 0, pidU: 0, pidE: 0, pvPrec: null, derF: 0, lff: false }); break;
        case "demarreur": Object.assign(d, { alim: false, grille: false, defaut: null, fs: 0, cible: 0, dir: 1, LI: [false], ordre: 0, fRef: 50 }); break;
        case "potentiometre": d.pos = clamp((Number(P.pos) || 0) / 100, 0, 1); break;
        default: d.actionne = false; if (d.sorte === "capteur") Object.assign(d, { alim: false, grille: false });
      }
    }
    function nouvelAppareil(cle, ref, sorte, pc) {
      const d = { cle, ref, sorte, principal: pc || null, pieces: pc ? [pc] : [] };
      etatInitial(d); dev[cle] = d; if (pc) devDe.set(pc.id, d); return d;
    }
    for (const pc of pieces) {
      const sorte = PRINCIPAL[pc.type]; if (!sorte) continue;
      const ref = (pc.ref || "").trim() || ("?" + pc.id);
      const d = dev[ref];
      if (d && d.principal) {
        if (MULTI.has(sorte) && MULTI.has(d.sorte)) { d.pieces.push(pc); devDe.set(pc.id, d); continue; }
        remarques.push({ niveau: "alerte", texte: `Deux symboles portent le repère ${ref} : renomme l'un des deux.`, refs: [ref] });
        nouvelAppareil(ref + "#" + pc.id, ref, sorte, pc);
        continue;
      }
      nouvelAppareil(ref, ref, sorte, pc);
    }
    for (const pc of pieces) {
      if (M.CONTACTS_LIES.indexOf(pc.type) < 0 && pc.type !== "poles" && pc.type !== "mn") continue;
      const ref = (pc.ref || "").trim();
      let d = dev[ref];
      if (!d) {
        if (pc.type === "contact_th_nf" || pc.type === "contact_th_no") d = nouvelAppareil(ref || "?" + pc.id, ref, "thermique", null);
        else {
          d = nouvelAppareil(ref || "?" + pc.id, ref, "absent", null);
          remarques.push({ niveau: "alerte", texte: ref ? `Le contact ${ref} n'a pas d'appareil ${ref} : ajoute la bobine ${ref} ou change le repère du contact.` : "Un contact n'a pas de repère : donne-lui le repère de sa bobine (KM1…).", refs: [ref] });
        }
      }
      if ((pc.type === "contact_tno" || pc.type === "contact_tnf") && d.sorte !== "travail" && d.sorte !== "repos" && d.sorte !== "absent" && !d.avertiTempo) {
        d.avertiTempo = true;
        remarques.push({ niveau: "alerte", texte: `Un contact temporisé porte le repère ${ref}, mais ${ref} n'est pas un relais temporisé : il agit sans retard.`, refs: [ref] });
      }
      if ((pc.type === "contact_th_nf" || pc.type === "contact_th_no") && d.sorte !== "thermique" && d.sorte !== "disj_moteur" && !d.avertiTh) {
        d.avertiTh = true;
        remarques.push({ niveau: "alerte", texte: `Le contact 95-96 / 97-98 ${ref} appartient à un relais thermique, mais ${ref} n'en est pas un.`, refs: [ref] });
      }
      if (pc.type === "poles" && !A_BOBINE.has(d.sorte) && d.sorte !== "absent" && !d.avertiPoles) {
        d.avertiPoles = true;
        remarques.push({ niveau: "alerte", texte: `Les pôles ${ref} appartiennent à un contacteur : ${ref} doit être une bobine de contacteur.`, refs: [ref] });
      }
      if (pc.type === "mn") {   // la bobine à manque de tension d'un disjoncteur
        if (d.sorte === "disjoncteur") { d.mn = pc; d.alim = false; }   // d.alim : sa bobine MN est alimentée
        else if (d.sorte !== "absent" && !d.avertiMn) { d.avertiMn = true; remarques.push({ niveau: "alerte", texte: `La bobine à manque de tension ${ref} appartient à un disjoncteur : ${ref} doit être un disjoncteur.`, refs: [ref] }); }
      }
      d.pieces.push(pc); devDe.set(pc.id, d);
    }
    // bornes et bouts de fils reliés à rien (le réseau peut garder N ou PE libres)
    const borneLibre = new Set(netR.libres.map((l) => l.piece + ":" + l.borne));
    {
      const L = [];
      for (const l of netR.libres) {
        const pc = pieces.find((q) => q.id === l.piece); if (!pc || pc.type === "reseau" || M.libreOk(pc, l.borne)) continue;
        const b = M.bornesLocales(pc).find((q) => q.id === l.borne);
        if (pc.type === "alim") { const P = M.parametres(pc); L.push("repère " + ((M.POTENTIELS.find((x) => x.id === P.pot) || {}).nom || P.pot)); }
        else L.push(((pc.ref || M.TYPES[pc.type].court) + " " + ((b && b.n) || "")).trim());
      }
      if (L.length) remarques.push({ niveau: "info", texte: `${L.length > 1 ? L.length + " bornes ne sont reliées" : "Une borne n'est reliée"} à rien : ${L.slice(0, 5).join(", ")}${L.length > 5 ? "…" : ""}.`, refs: [] });
      if (netR.bouts.length) remarques.push({ niveau: "info", texte: `${netR.bouts.length > 1 ? netR.bouts.length + " bouts de fils ne sont reliés" : "Un bout de fil n'est relié"} à rien.`, refs: [] });
    }
    const appareils = Object.values(dev);
    for (const d of appareils) if (d.sorte === "luminaire" && d.principal) {   // le gradateur qui commande une lampe (halogène)
      const r = String(M.parametres(d.principal).gradateur || "").trim(); if (!r) continue;
      const gr = dev[r];
      if (gr && gr.sorte === "gradateur") d.grad = gr;
      else remarques.push({ niveau: "alerte", texte: `Le luminaire ${d.ref} est commandé par le gradateur ${r}, mais ${gr ? r + " n'est pas un gradateur" : "aucun appareil ne porte ce repère"}.`, refs: [d.ref] });
    }
    const fracLum = (d) => (d && d.grad ? (d.grad.on ? fracGrad(d.grad.pos) : 0) : 1);   // la part de sa puissance qu'une lampe reçoit
    const bobines = appareils.filter((d) => A_BOBINE.has(d.sorte) || d.sorte === "transfo");
    function actionne(d) {
      switch (d.sorte) {
        case "contacteur": case "relais": return d.alim || !!d.main || !!d.soude;   // main : poussé à la main (hors tension, pour mesurer) ; soude : panne (pôles soudés)
        case "module": return !!d.sorties;
        case "rm4": return !!d.alim && !d.grille && d.eau !== !!d.inverse;   // son relais colle (15-18 fermé)
        case "travail": case "repos": return d.alim;
        case "telerupteur": return !!d.bascule;
        case "thermique": return d.declenche;
        case "sectionneur": case "disjoncteur": case "disj_moteur": case "differentiel": return d.ferme;
        case "bouton": return d.appuye || d.maintenu;
        case "absent": return false;
        case "variateur": return !!d.alim && !d.grille && !d.defaut;   // son relais R1 (prêt, sans défaut) : un contact « R1A-R1C » à son repère, dessiné dans la commande
        default: return !!d.actionne;
      }
    }
    function actionneRetarde(d) {
      if (d.sorte === "travail") return d.alim && t - d.depuis >= d.delai - 1e-6;
      if (d.sorte === "repos") return d.alim || (!d.jamais && t - d.depuis < d.delai - 1e-6);
      return actionne(d);
    }
    function progression(d) {
      if (d.sorte === "travail") return d.alim ? Math.min(1, (t - d.depuis) / d.delai) : 0;
      if (d.sorte === "repos") return !d.alim && !d.jamais && t - d.depuis < d.delai ? (t - d.depuis) / d.delai : 0;
      return 0;
    }

    /* ----- ce qui conduit (contacts, pôles, protections) ----- */
    const cond = [];
    for (const pc of pieces) {
      const d = devDe.get(pc.id), P = M.parametres(pc), T = pc.type, nat = M.nature(pc);
      if (T === "commutateur" && d) {   // un contact du commutateur : fermé dans sa position (sa manette entre deux positions : ouvert)
        const L = M.positions(pc), k = L.indexOf(String(P.ferme == null ? "" : P.ferme).trim());
        cond.push({ pc, i: 0, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", ferme: () => !d.transit && k >= 0 && d.pos === k });
      } else if (T === "inter_sect" && d) {   // l'interrupteur-sectionneur de proximité : trois (ou quatre) pôles, sans protection
        for (let k = 0, n = +P.poles === 4 ? 4 : 3; k < n; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => !d.transit && !!d.actionne });
      } else if (T === "transfo3" && d && P.couplage !== "Dyn11") {   // transformateur de séparation : chaque phase du secondaire suit celle du primaire (rapport 1) ; sep : la limite de l'îlot IT
        ["U", "V", "W"].forEach((b, k) => cond.push({ pc, i: k, n1: nd(pc, "1" + b), n2: nd(pc, "2" + b), b1: "1" + b, b2: "2" + b, ferme: () => true, sep: d }));
      } else if ((T === "self" || T === "self3") && d) {   // une self conduit (pour les harmoniques : une impédance, imp)
        (T === "self3" ? [["E1", "S1"], ["E2", "S2"], ["E3", "S3"]] : [["a", "b"]]).forEach(([x, y], k) =>
          cond.push({ pc, i: k, n1: nd(pc, x), n2: nd(pc, y), b1: x, b2: y, ferme: () => true, imp: { mH: Math.max(0.01, Number(P.mH) || 1) } }));
      } else if (T === "gradateur" && d) {   // le gradateur conduit allumé (sa molette au-dessus du minimum)
        cond.push({ pc, i: 0, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", ferme: () => d.on && d.pos > 0.01 && !d.grille });
      } else if (T === "mesure" && d) {   // un point de mesure : chaque conducteur passe par son cavalier (le neutre : une boucle, pour la pince)
        const n = Math.max(1, Math.min(4, P.poles | 0)), neutre = P.neutre === "oui", sans = P.courant === "non";
        for (let k = 0; k < n; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2),
          ferme: () => sans || (neutre && k === 0) || !!d.cav[k], mes: { d, k, neutre: neutre && k === 0 } });
      } else if (nat && d) {
        const tempo = T === "contact_tno" || T === "contact_tnf";
        // d.transit : un organe qu'on manœuvre a, un instant, tous ses contacts ouverts (coupure avant fermeture)
        cond.push({ pc, i: 0, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", ferme: () => !d.transit && (nat === "no") === (tempo ? actionneRetarde(d) : actionne(d)) });
      } else if (T === "poles" && d) {
        for (let k = 0, n = +P.n === 4 ? 4 : 3; k < n; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => actionne(d) });
      } else if (T === "sectionneur" && d) {
        for (let k = 0; k < 3; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => d.ferme && !d.fondus[k], prot: { d, cal: Number(P.cal) || 10, sorte: "fusible" } });
      } else if (T === "disjoncteur" && d) {
        const n = Math.max(1, Math.min(4, P.poles | 0));
        for (let k = 0; k < n; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => d.ferme, prot: { d, cal: Number(P.cal) || 10, sorte: "disj" } });
      } else if (T === "differentiel" && d) {   // pas de protection contre les surintensités : il ne coupe que sur une fuite
        const n = Math.max(2, Math.min(4, P.poles | 0));
        for (let k = 0; k < n; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => d.ferme, ddr: d });
      } else if (T === "disj_moteur" && d) {
        for (let k = 0; k < 3; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => d.ferme, prot: { d, cal: Number(P.cal) || 6, sorte: "disj" }, therm: d });
      } else if (T === "thermique" && d) {
        for (let k = 0; k < 3; k++) cond.push({ pc, i: k, n1: nd(pc, String(2 * k + 1)), n2: nd(pc, String(2 * k + 2)), b1: String(2 * k + 1), b2: String(2 * k + 2), ferme: () => true, therm: d });
      } else if (T === "fusible" && d) {
        cond.push({ pc, i: 0, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", ferme: () => !d.fondu, prot: { d, cal: Number(P.cal) || 2, sorte: "fusible" } });
      } else if (T === "capteur3" && d) {
        const pnp = P.type !== "NPN", no = P.sortie !== "NC";
        cond.push({ pc, i: 0, n1: nd(pc, pnp ? "BN" : "BU"), n2: nd(pc, "BK"), b1: pnp ? "BN" : "BU", b2: "BK", ferme: () => d.alim && !d.grille && no === !!d.actionne });
      } else if (T === "automate" && d) {
        if (zelioDe(d)) for (let k = 0; k < 8; k++) cond.push({ pc, i: k, n1: nd(pc, "Q" + k + "a"), n2: nd(pc, "Q" + k), b1: "Q" + k + "a", b2: "Q" + k, ferme: () => d.actif && d.sorties[k] });
        else if (tsxDe(d)) for (let k = 0; k < 12; k++) { const c = "C" + Math.floor(k / 4); cond.push({ pc, i: k, n1: nd(pc, c), n2: nd(pc, "Q" + k), b1: c, b2: "Q" + k, ferme: () => d.actif && d.sorties[k] }); }
        // le Twido : %Q0.0 et %Q0.1 à transistors (source, depuis COM+), %Q0.2 à %Q0.4 sur COM1, %Q0.5 et %Q0.6 sur COM2, %Q0.7 sur COM3
        else if (twidoDe(d)) for (let k = 0; k < 8; k++) { const c = k < 2 ? "CP" : k < 5 ? "C1" : k < 7 ? "C2" : "C3"; cond.push({ pc, i: k, n1: nd(pc, c), n2: nd(pc, "Q" + k), b1: c, b2: "Q" + k, ferme: () => d.actif && d.sorties[k] }); }
        else for (let k = 0; k < 8; k++) cond.push({ pc, i: k, n1: nd(pc, k < 4 ? "C0" : "C1"), n2: nd(pc, "Q" + k), b1: k < 4 ? "C0" : "C1", b2: "Q" + k, ferme: () => d.actif && d.sorties[k] });
      } else if (T === "variateur" && d) {
        cond.push({ pc, i: 0, n1: nd(pc, "R1A"), n2: nd(pc, "R1C"), b1: "R1A", b2: "R1C", ferme: () => d.alim && !d.grille && !d.defaut });
        cond.push({ pc, i: 1, n1: nd(pc, "PE"), n2: nd(pc, "PE2"), b1: "PE", b2: "PE2", ferme: () => true });   // la borne de terre traverse le variateur
        // R2 affecté à la logique de frein (levage) : R2A-R2C fermé de l'ordre de marche jusqu'à l'arrêt (fin de la rampe DEC)
        if (M.parametres(pc).r2 === "frein") cond.push({ pc, i: 2, n1: nd(pc, "R2A"), n2: nd(pc, "R2C"), b1: "R2A", b2: "R2C", ferme: () => freinVar(d) });
      } else if (T === "ssr" && d) {
        cond.push({ pc, i: 0, n1: nd(pc, "1"), n2: nd(pc, "2"), b1: "1", b2: "2", ferme: () => d.alim && !d.grille });
      } else if (T === "module" && d) {
        cond.push({ pc, i: 0, n1: nd(pc, "13"), n2: nd(pc, "14"), b1: "13", b2: "14", ferme: () => d.sorties });
        cond.push({ pc, i: 1, n1: nd(pc, "23"), n2: nd(pc, "24"), b1: "23", b2: "24", ferme: () => d.sorties });
        cond.push({ pc, i: 2, n1: nd(pc, "41"), n2: nd(pc, "42"), b1: "41", b2: "42", ferme: () => !d.sorties });
      } else if (T === "rm4" && d) {   // le relais de niveau : 15-18 se ferme quand son relais colle, 15-16 s'ouvre
        cond.push({ pc, i: 0, n1: nd(pc, "15"), n2: nd(pc, "18"), b1: "15", b2: "18", ferme: () => actionne(d) });
        cond.push({ pc, i: 1, n1: nd(pc, "15"), n2: nd(pc, "16"), b1: "15", b2: "16", ferme: () => !actionne(d) });
      } else if (T === "bruleur" && d) {   // la boîte de contrôle met la phase L sur SERV (flamme) ou sur DEF (en sécurité)
        cond.push({ pc, i: 0, n1: nd(pc, "L"), n2: nd(pc, "SERV"), b1: "L", b2: "SERV", ferme: () => flammeDe(d) });
        cond.push({ pc, i: 1, n1: nd(pc, "L"), n2: nd(pc, "DEF"), b1: "L", b2: "DEF", ferme: () => !!d.defaut && !d.grille });
      } else if (T === "afficheur" && d) {   // ses deux relais de seuil
        cond.push({ pc, i: 0, n1: nd(pc, "11"), n2: nd(pc, "14"), b1: "11", b2: "14", ferme: () => d.alim && !d.grille && d.r1 });
        cond.push({ pc, i: 1, n1: nd(pc, "21"), n2: nd(pc, "24"), b1: "21", b2: "24", ferme: () => d.alim && !d.grille && d.r2 });
      } else if (T === "demarreur" && d) {
        cond.push({ pc, i: 0, n1: nd(pc, "R1A"), n2: nd(pc, "R1C"), b1: "R1A", b2: "R1C", ferme: () => d.alim && !d.grille && !d.defaut });   // prêt
        cond.push({ pc, i: 1, n1: nd(pc, "R2A"), n2: nd(pc, "R2C"), b1: "R2A", b2: "R2C", ferme: () => finDS(d) });                          // démarrage fini
        cond.push({ pc, i: 2, n1: nd(pc, "PE"), n2: nd(pc, "PE2"), b1: "PE", b2: "PE2", ferme: () => true });   // la terre traverse le démarreur
      }
    }
    // panne : le contact (ou le pôle) bouge comme d'habitude, mais il ne conduit plus (soudé : il reste fermé)
    if (panne && panne.piece && (!panne.sorte || panne.sorte === "soude")) for (const c of cond) if (c.pc.id === panne.piece && (panne.i == null || panne.i === c.i)) {
      const conduit = panne.sorte === "soude"; c.meca = c.ferme; c.ferme = () => conduit;
    }
    const condValides = cond.filter((c) => c.n1 >= 0 && c.n2 >= 0);

    /* ----- les sources ----- */
    const sources = [], analog = [];   // analog : sources de tension 0-10 V (sortie AQ0, +10 V, curseur d'un potentiomètre)
    for (const pc of pieces) {
      const P = M.parametres(pc);
      if (pc.type === "alim") sources.push({ n: nd(pc, "a"), pot: POT_ALIM[P.pot] || "L1", actif: () => !coupe && !cale, renvoi: true });
      else if (pc.type === "reseau") for (const id of ["L1", "L2", "L3", "N", "PE"]) sources.push({ n: nd(pc, id), pot: id, actif: () => !coupe && !cale, renvoi: true });
      else if (pc.type === "transfo") {
        const d = devDe.get(pc.id), k = "T:" + d.cle, sec = Number(P.sec) || 24;
        INFO[k + "+"] = { chaud: true, net: k, v: sec, nom: `${d.ref} ${sec} V` };
        INFO[k + "-"] = { chaud: false, net: k, v: sec, nom: `${d.ref} 0 V` };
        d.pots = [k + "+", k + "-"];
        sources.push({ n: nd(pc, "s2"), pot: k + "+", actif: () => d.alim && !d.grille }, { n: nd(pc, "s1"), pot: k + "-", actif: () => d.alim && !d.grille });
      } else if (pc.type === "transfo3" && P.couplage === "Dyn11") {   // Dyn11 : le secondaire en étoile est un réseau à lui (Y:…) ; 2N, son neutre
        const d = devDe.get(pc.id); if (!d) continue;
        const k = "Y:" + d.cle, u2 = clamp(Number(P.u2) || 230, 24, 1000);   // les noms : les bornes du secondaire (2U, 2V, 2W, 2N)
        ["U", "V", "W"].forEach((b, i) => { INFO[k + ":" + b] = { chaud: true, net: k, ph: i, v: u2, nom: `${d.ref} 2${b}` }; sources.push({ n: nd(pc, "2" + b), pot: k + ":" + b, actif: () => d.alim && !d.grille }); });
        INFO[k + ":N"] = { chaud: false, net: k, v: u2, nom: `${d.ref} 2N` };
        sources.push({ n: nd(pc, "2N"), pot: k + ":N", actif: () => d.alim && !d.grille });
        d.pots = ["U", "V", "W", "N"].map((b) => k + ":" + b); d.k = k; d.dyn = true;
      } else if (pc.type === "variateur") {
        const d = devDe.get(pc.id), k = "V:" + d.cle;
        ["U", "V", "W"].forEach((b, i) => { INFO[k + ":" + b] = { chaud: true, net: k, ph: i, nom: `${d.ref} ${b}`, var: d }; sources.push({ n: nd(pc, b), pot: k + ":" + b, actif: () => sortieVar(d) }); });
        d.k = k;
        sources.push({ n: nd(pc, "P24"), pot: "+24", actif: () => d.alim && !d.grille }, { n: nd(pc, "COM"), pot: "0V", actif: () => d.alim && !d.grille });
        analog.push({ n: nd(pc, "P10"), valeur: () => 10, actif: () => d.alim && !d.grille });
      } else if (pc.type === "regulateur") {
        const d = devDe.get(pc.id);
        sources.push({ n: nd(pc, "OP"), pot: "+24", actif: () => d.alim && !d.grille && d.sortie }, { n: nd(pc, "OM"), pot: "0V", actif: () => d.alim && !d.grille });
      } else if (pc.type === "alim24") {   // l'alimentation 24 V continu : son + et son − ne sont à 24 V que si elle est alimentée
        const d = devDe.get(pc.id);
        sources.push({ n: nd(pc, "P"), pot: "+24", actif: () => d.alim && !d.grille }, { n: nd(pc, "M"), pot: "0V", actif: () => d.alim && !d.grille });
      } else if (pc.type === "afficheur" && P.entree !== "pt100") {   // sa sortie +24V alimente le transmetteur deux fils
        const d = devDe.get(pc.id);
        sources.push({ n: nd(pc, "P24"), pot: "+24", actif: () => d.alim && !d.grille });
      } else if (pc.type === "demarreur") {   // ses sorties suivent ses entrées (mêmes phases), le temps de la rampe et après
        const d = devDe.get(pc.id), k = "V:" + d.cle;
        ["U", "V", "W"].forEach((b, i) => { INFO[k + ":" + b] = { chaud: true, net: k, ph: i, nom: `${d.ref} ${T_DS[b]}`, var: d }; sources.push({ n: nd(pc, b), pot: k + ":" + b, actif: () => sortieVar(d) }); });
        d.k = k;
        sources.push({ n: nd(pc, "P24"), pot: "+24", actif: () => d.alim && !d.grille }, { n: nd(pc, "COM"), pot: "0V", actif: () => d.alim && !d.grille });
      } else if (pc.type === "automate") {
        const d = devDe.get(pc.id);
        analog.push({ n: nd(pc, "AQ0"), valeur: () => d.aq, actif: () => d.actif });
        if (P.modele === "tsx") sources.push({ n: nd(pc, "AQM"), pot: "0V", actif: () => d.alim && !d.grille });   // le 0 V de la sortie %QW0.10
      } else if (pc.type === "potentiometre") {
        const d = devDe.get(pc.id), src = { n: nd(pc, "2"), actif: () => true };
        src.valeur = (uf, m, prof) => {   // diviseur de tension : le curseur entre les bornes 1 et 3
          const v1 = vNoeud(uf, m, nd(pc, "1"), src, prof + 1), v3 = vNoeud(uf, m, nd(pc, "3"), src, prof + 1);
          if (v1 == null && v3 == null) return null;
          if (v1 == null) return v3; if (v3 == null) return v1;
          return v3 + d.pos * (v1 - v3);
        };
        analog.push(src);
      }
    }
    const sortieVar = (d) => d.alim && !d.grille && !d.defaut && (Math.abs(d.cible) > 0 || Math.abs(d.fs) > 1e-9);
    // le relais R2 en logique de frein : il desserre le frein quand le variateur a un ordre de marche et une consigne (0 Hz demandés :
    // il le laisse serré, comme l'ATV31 qui attend sa fréquence de levée de frein), et le garde desserré jusqu'à la fin de la rampe d'arrêt
    const freinVar = (d) => !!d.alim && !d.grille && !d.defaut && ((d.ordre !== 0 && Math.abs(d.cible) >= 0.5) || Math.abs(d.fs) > 1e-9);
    // brûleur : la flamme brûle quand il est alimenté depuis la fin du prébalayage (prevent), sans s'être mis en sécurité
    const preventDe = (d) => clamp(Number(M.parametres(d.principal).prevent) || 0, 0, 120) * 1000;
    function flammeDe(d) { return !!d && d.sorte === "bruleur" && d.alim && !d.grille && !d.defaut && !d.jamais && t - d.depuis >= preventDe(d) - 1e-6; }
    // démarreur progressif : démarrage fini (relais R2) ; sa limite de courant ILt, en fois le courant nominal du moteur
    function finDS(d) { return d.alim && !d.grille && !d.defaut && d.ordre === 1 && d.fs >= 50 - 1e-9; }
    function limiteDS(d) { return clamp(Number(M.parametres(d.principal).ilt) || 3.5, 1.5, 6); }

    /* ----- les récepteurs ----- */
    const charges = [];
    for (const pc of pieces) {
      const d = devDe.get(pc.id), P = M.parametres(pc);
      if (!d) continue;
      if (M.BOBINES.indexOf(pc.type) >= 0) charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "bobine" });
      else if (pc.type === "voyant") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "voyant" });
      else if (pc.type === "electrovanne") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "ev" });
      else if (pc.type === "chauffage") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "chauffage" });
      else if (pc.type === "ssr") charges.push({ pc, d, n1: nd(pc, "A1"), n2: nd(pc, "A2"), b1: "A1", b2: "A2", cote: lireTension("24="), sorte: "ssr" });
      else if (pc.type === "regulateur") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "regulateur" });
      else if (pc.type === "frein") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "frein" });
      else if (pc.type === "transfo") charges.push({ pc, d, n1: nd(pc, "p1"), n2: nd(pc, "p2"), b1: "p1", b2: "p2", cote: { v: Number(P.prim) || 400, ac: true }, sorte: "transfo" });
      else if (pc.type === "transfo3" && P.couplage === "Dyn11") charges.push({ pc, d, n1: nd(pc, "1U"), n2: nd(pc, "1V"), b1: "1U", b2: "1V", cote: { v: 400, ac: true }, sorte: "transfo3" });   // jugé sur ses trois enroulements
      else if (pc.type === "mn" && d.sorte === "disjoncteur") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "mn" });
      else if (pc.type === "ventilateur") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension("230~"), sorte: "ventilateur" });
      else if (pc.type === "capteur3") charges.push({ pc, d, n1: nd(pc, "BN"), n2: nd(pc, "BU"), b1: "BN", b2: "BU", cote: { v: 24, ac: false }, sorte: "capteur3" });
      else if (pc.type === "module") charges.push({ pc, d, n1: nd(pc, "A1"), n2: nd(pc, "A2"), b1: "A1", b2: "A2", cote: lireTension(P.tension), sorte: "module" });
      else if (pc.type === "rm4") charges.push({ pc, d, n1: nd(pc, "A1"), n2: nd(pc, "A2"), b1: "A1", b2: "A2", cote: lireTension(P.tension), sorte: "rm4" });
      else if (pc.type === "alim24") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "alim24" });
      else if (pc.type === "avertisseur") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "klaxon" });
      else if (pc.type === "bruleur") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "bruleur" });
      else if (pc.type === "afficheur") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "afficheur" });
      else if (pc.type === "luminaire") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension(P.tension), sorte: "luminaire" });
      else if (pc.type === "baes") charges.push({ pc, d, n1: nd(pc, "a"), n2: nd(pc, "b"), b1: "a", b2: "b", cote: lireTension("230~"), sorte: "baes" });
      else if (pc.type === "prise") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "prise" });
      else if (pc.type === "pompedos") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "pompedos" });
      else if (pc.type === "teletrans") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "teletrans" });
      else if (pc.type === "telecommande") charges.push({ pc, d, n1: nd(pc, "L"), n2: nd(pc, "N"), b1: "L", b2: "N", cote: lireTension("230~"), sorte: "telecommande" });
    }
    if (panne && panne.piece && !panne.sorte && panne.i == null) for (const ch of charges) if (ch.pc.id === panne.piece) ch.coupee = true;   // bobine ou voyant coupé (un relais de niveau HS)
    if (panne && panne.sorte === "court") for (const ch of charges) if (ch.pc.id === panne.piece) {   // spires en court-circuit : elle n'attire plus, et relie ses bornes
      ch.coupee = true; ch.court = true;
      if (ch.n1 >= 0 && ch.n2 >= 0) condValides.push({ pc: ch.pc, i: 0, n1: ch.n1, n2: ch.n2, b1: ch.b1, b2: ch.b2, ferme: () => true, court: true });
    }
    const inversees = panne && panne.sorte === "phases" ? panne.piece : null;   // deux phases inversées au bornier de ce moteur
    const thBas = panne && panne.sorte === "reglage" ? devDe.get(panne.piece) || null : null;   // relais thermique réglé trop bas
    const moteurs = pieces.filter((pc) => /^moteur(6|2v)?$/.test(pc.type) && devDe.get(pc.id)).map((pc) => ({ pc, d: devDe.get(pc.id) }));

    /* ----- schéma de liaison à la terre (SLT) et défauts d'isolement (une phase touche la carcasse d'un moteur) -----
       TT : le neutre et les masses ont chacun leur prise de terre (Rn, Ra) : un défaut fait passer Id = 230 / (Ra + Rn),
       7,7 A : trop peu pour un fusible ou un disjoncteur ; c'est le différentiel en amont qui coupe (si Id ≥ IΔn). Sans lui,
       la carcasse reste à Uc = Ra · Id (153 V) : danger. TN-S : les masses sont reliées au neutre par le PE : un défaut est
       un court-circuit phase-PE, la protection (fusible, disjoncteur) coupe. IT : neutre isolé : un premier défaut ne fait
       presque pas de courant, pas de danger, pas de coupure, le contrôleur d'isolement (CPI) le signale ; un deuxième défaut
       sur une autre phase est un court-circuit entre phases par le PE : la protection coupe. */
    const pcRes = pieces.find((q) => q.type === "reseau"), PRes = pcRes ? M.parametres(pcRes) : {};
    const SLT = /^(TT|TN-S|IT)$/.test(PRes.slt) ? PRes.slt : "TT", RA = Math.max(0.1, Number(PRes.ra) || 20), RN = Math.max(0.1, Number(PRes.rn) || 10);
    const ID_TT = 230 / (RA + RN), UC_TT = RA * ID_TT;
    // groupe électrogène : il cale si les moteurs lui demandent plus de 3 fois son courant nominal pendant plus de 0,3 s
    const GROUPE = PRes.source === "groupe" ? { kva: Math.max(1, Number(PRes.kva) || 20), trop: 0 } : null;
    if (GROUPE) GROUPE.imax = (3 * GROUPE.kva * 1000) / (Math.sqrt(3) * 400);
    const isoDef = new Map();   // appareil moteur → les bornes en défaut
    let isoVivants = [], itDouble = false, itPhase = null;
    const differentiels = appareils.filter((d) => d.sorte === "differentiel" && d.principal), cpis = appareils.filter((d) => d.sorte === "cpi" && d.principal);
    /* îlots IT (2 décembre, la salle 3SA) : le secondaire d'un transformateur de séparation (transfo3) n'a pas de point relié à la
       terre, quel que soit le schéma du réseau. Une borne est dans l'îlot si elle perd sa phase quand on ouvre ce transformateur. Ses
       défauts d'isolement suivent les règles du schéma IT : le premier ne fait rien (le contrôleur d'isolement de l'îlot le signale),
       le deuxième, sur une autre phase, est un court-circuit. ilotDe : « moteur:borne » → l'îlot où le défaut a été vu en dernier. */
    const ilots = appareils.filter((d) => d.sorte === "transfo3" && d.principal), ilotDe = new Map();
    function vueIlots(uf, m) {   // pour chaque îlot : les potentiels sans lui (calculés une fois par passage)
      return ilots.map((T) => { const u2 = new UF(NB); for (const c of condValides) if (c.sep !== T && c.ferme()) u2.union(c.n1, c.n2); return { T, uf: u2, m: potentiels(u2) }; });
    }
    function ilotDuNoeud(V, uf, m, n) { if (n < 0) return null; const p = potDe(uf, m, n); if (!p) return null; for (const z of V) if (potDe(z.uf, z.m, n) !== p) return z.T; return null; }
    const bornesIso = (pc) => (pc.type === "moteur6" ? ["U1", "V1", "W1"] : pc.type === "moteur2v" ? ["1U", "1V", "1W"] : ["U", "V", "W"]);
    // panne : { piece, sorte: "isolement", borne } un enroulement d'un moteur touche sa carcasse (borne : 1U… ; rien : la première)
    const isoPanne = panne && panne.sorte === "isolement" ? devDe.get(panne.piece) || null : null;
    function poserIsoPanne() { if (isoPanne && isoPanne.sorte === "moteur" && isoPanne.principal) { const L = bornesIso(isoPanne.principal); isoDef.set(isoPanne, new Set([L.indexOf(panne.borne) >= 0 ? panne.borne : L[0]])); } }
    poserIsoPanne();
    for (const { pc, d } of moteurs) bornesIso(pc).forEach((b, k) => {   // TN-S, ou IT au deuxième défaut : la borne en défaut et le PE se touchent
      const n1 = nd(pc, b), n2 = nd(pc, "PE");
      if (n1 >= 0 && n2 >= 0) condValides.push({ pc, i: 20 + k, n1, n2, b1: b, b2: "PE", iso: true, ferme: () => { const S = isoDef.get(d); if (!S || !S.has(b)) return false; const T = ilotDe.get(d.cle + ":" + b); return T ? T.itDouble : SLT === "TN-S" || itDouble; } });
    });
    const idnDe = (dd) => Math.max(1, Number(M.parametres(dd.principal).idn) || 30);
    function amontDe(dd, v) {   // le différentiel dd alimente-t-il la borne en défaut ? (sans lui, elle perd sa phase)
      const u2 = new UF(NB); for (const c of condValides) if (c.ddr !== dd && c.ferme()) u2.union(c.n1, c.n2);
      return potDe(u2, potentiels(u2), nd(v.pc, v.b)) !== v.p;
    }
    function majIsolement(uf, m) {
      const V = [], VI = ilots.length ? vueIlots(uf, m) : [];
      for (const [d, S] of isoDef) {
        const pc = d.principal; if (!pc) continue;
        for (const b of S) {
          const p = potDe(uf, m, nd(pc, b)), i = info(p);
          if (i && i.chaud && i.net === "R") {
            const ilot = VI.length ? ilotDuNoeud(VI, uf, m, nd(pc, b)) : null;
            ilotDe.set(d.cle + ":" + b, ilot);
            V.push({ d, pc, b, p, terre: potDe(uf, m, nd(pc, "PE")) === "PE", ilot });
          }
        }
      }
      isoVivants = V;
      for (const T of ilots) {   // chaque îlot IT : la phase en défaut (premier défaut) ou deux phases (deuxième défaut)
        const phT = new Set(V.filter((v) => v.terre && v.ilot === T).map((v) => v.p));
        T.itDouble = phT.size >= 2; T.itPhase = phT.size === 1 ? [...phT][0] : null;
      }
      const ph = new Set(V.filter((v) => v.terre && !v.ilot).map((v) => v.p));
      itDouble = SLT === "IT" && ph.size >= 2;
      itPhase = SLT === "IT" && ph.size === 1 ? [...ph][0] : null;
      if (SLT === "TT") for (const v of V) if (v.terre && !v.ilot) for (const dd of differentiels) if (dd.ferme && ID_TT * 1000 >= idnDe(dd) && amontDe(dd, v)) {
        dd.ferme = false; dd.declenche = true;
        log("erreur", `Défaut d'isolement sur ${v.d.ref} : ${dd.ref} a déclenché (courant de fuite Id ≈ ${nf1(ID_TT)} A, plus que ses ${idnDe(dd)} mA).`, { refs: [dd.ref, v.d.ref], isolement: true });
      }
      for (const c of cpis) {
        const pc = c.principal, iL = info(potDe(uf, m, nd(pc, "L"))), surveille = !!(iL && iL.net === "R") && potDe(uf, m, nd(pc, "PE")) === "PE";
        c.ilot = VI.length ? ilotDuNoeud(VI, uf, m, nd(pc, "L")) : null;   // le contrôleur d'isolement d'un îlot ne voit que l'îlot
        const al = surveille && (c.ilot ? V.some((v) => v.terre && v.ilot === c.ilot) : SLT !== "IT" || V.some((v) => v.terre && !v.ilot));
        if (c.ilot && al !== c.alarme) { c.alarme = c.actionne = al; if (al) log("alerte", `${c.ref} signale un défaut d'isolement dans l'îlot IT de ${c.ilot.ref}.`, { refs: [c.ref] }); continue; }
        if (al !== c.alarme) { c.alarme = c.actionne = al; if (al && SLT === "IT") log("alerte", `${c.ref} signale un défaut d'isolement.`, { refs: [c.ref] }); }
      }
    }
    const sigIso = () => differentiels.map((d) => (d.ferme ? "1" : "0")).join("") + cpis.map((d) => (d.alarme ? "1" : "0")).join("") + (itDouble ? "D" : "") + (itPhase || "")
      + ilots.map((T) => (T.itDouble ? "D" : "") + (T.itPhase || "")).join("/");

    /* ----- calcul des nœuds ----- */
    function unir(sauf) { const uf = new UF(NB); for (const c of condValides) if (c !== sauf && c.ferme()) uf.union(c.n1, c.n2); return uf; }
    function potentiels(uf) {
      const m = new Map();
      if (defaut) return m;
      for (const src of sources) {
        if (src.n < 0 || !src.actif()) continue;
        const r = uf.find(src.n); let e = m.get(r); if (!e) { e = new Set(); m.set(r, e); } e.add(src.pot);
      }
      return m;
    }
    function conflits(m) {   // en IT, le neutre n'est pas à la terre : une phase qui touche le PE n'est pas un court-circuit
      const L = [];
      for (const [r, e] of m) { const P = SLT === "IT" ? [...e].filter((p) => p !== "PE") : [...e]; if (P.length > 1 && P.some(chaud)) L.push({ r, pots: P }); }
      return L;
    }
    // le potentiel d'un nœud : un seul ; exceptions, le neutre d'un transformateur Dyn ou le 0 V d'un transformateur de commande reliés à la terre
    function potEns(e) {
      if (!e || !e.size) return null;
      if (e.size === 1) return e.values().next().value;
      if (e.size === 2 && e.has("PE")) for (const p of e) if (p !== "PE" && (p.indexOf("Y:") === 0 || p.indexOf("T:") === 0) && INFO[p] && !INFO[p].chaud) return p;
      return null;
    }
    function potDe(uf, m, n) { if (n < 0) return null; return potEns(m.get(uf.find(n))); }
    function tension(a, b) {
      if (!a || !b) return { v: 0 };
      if (a === b) return { v: 0, meme: true };
      const A = info(a), B = info(b);
      if (!A || !B) return { inconnu: true };
      if (itPhase && ((A.net === "R" && B.net === "PE") || (B.net === "R" && A.net === "PE"))) {   // IT, premier défaut : la terre est à la phase en défaut
        const p = A.net === "R" ? a : b, v = p === itPhase ? 0 : p === "N" ? 230 : 400;   // la phase en défaut : 0 V ; le neutre : 230 V ; les deux autres phases : 400 V
        return v ? { v, ac: true, terre: true } : { v: 0, meme: true };
      }
      if (!A.chaud && !B.chaud) return { v: 0, meme: true };
      if (A.net === "R" && B.net === "R") return { v: A.chaud && B.chaud ? 400 : 230, ac: true };
      if (A.net === B.net && A.net.indexOf("Y:") === 0) return { v: A.chaud && B.chaud ? A.v : Math.round(A.v / Math.sqrt(3)), ac: true };   // le secondaire d'un Dyn : entre phases, ou phase-neutre
      if ((A.net.indexOf("Y:") === 0 && A.chaud && B.net === "PE") || (B.net.indexOf("Y:") === 0 && B.chaud && A.net === "PE")) return { v: Math.round((A.net === "PE" ? B.v : A.v) / Math.sqrt(3)), ac: true, terre: true };
      if ((A.net === "R" && A.chaud && B.net === "PE") || (B.net === "R" && B.chaud && A.net === "PE")) return { v: 230, ac: true, terre: true };
      if (A.net === "DC" && B.net === "DC") return { v: 24, ac: false };
      if (A.net === B.net && A.net.indexOf("T:") === 0) return { v: A.v, ac: true };
      if (A.net === B.net && A.net.indexOf("V:") === 0) return { v: 400, ac: true, variateur: true };   // entre deux sorties d'un variateur
      return { inconnu: true };
    }
    function juger(ch, u) {
      if (u.inconnu) return { on: false, etat: "sources" };
      if (!u.v) return { on: false, etat: "" };
      const c = ch.cote;
      if (u.ac !== c.ac) return { on: false, etat: "nature", u };
      if (u.v > c.v * 1.25) return { on: false, etat: "forte", u, grille: true };
      if (u.v < c.v * 0.8) return { on: false, etat: "faible", u };
      return { on: true, etat: "ok", u };
    }
    const tensionCharge = (ch, uf, m) => tension(potDe(uf, m, ch.n1), potDe(uf, m, ch.n2));
    function jugerCharge(ch, uf, m) {   // un capteur 3 fils veut le +24 V sur BN (marron) et le 0 V sur BU (bleu)
      if (ch.sorte === "transfo3") {   // le primaire en triangle (Dyn) : ses trois enroulements, chacun entre deux phases
        const P = ["1U", "1V", "1W"].map((b) => potDe(uf, m, nd(ch.pc, b))), J = [[0, 1], [1, 2], [2, 0]].map(([x, y]) => juger(ch, tension(P[x], P[y])));
        const gr = J.find((x) => x.grille); if (gr) return gr;
        if (J.every((x) => x.on)) return J[0];
        if (J.some((x) => x.on)) return { on: false, etat: "phase", u: J.find((x) => x.on).u };   // il manque une phase
        return J.find((x) => x.etat) || { on: false, etat: "" };
      }
      const j = juger(ch, tensionCharge(ch, uf, m));
      if (ch.sorte === "capteur3" && j.on && potDe(uf, m, ch.n1) !== "+24") return { on: false, etat: "inverse", u: j.u };
      return j;
    }

    function log(niveau, texte, extra) { journal.push(Object.assign({ t, niveau, texte }, extra || {})); if (journal.length > 200) journal.splice(0, journal.length - 200); }
    function noeudsDe(uf, r) { const L = []; for (let i = 0; i < NB; i++) if (uf.find(i) === r) L.push(i); return L; }
    function separe(c, conf) {
      const uf = unir(c), m = potentiels(uf);
      for (const [, e] of m) { const L = conf.pots.filter((p) => e.has(p)); if (L.length >= 2 && L.some(chaud)) return false; }
      return true;
    }
    function declencher(c) {
      const d = c.prot.d;
      if (c.prot.sorte === "fusible") { if (c.pc.type === "sectionneur") d.fondus[c.i] = true; else d.fondu = true; }
      else { d.ferme = false; d.declenche = true; }
      return d;
    }
    function traiterCourt(conf, uf) {
      const txt = conf.pots.map(nomPot).join(" et ");
      courts.push({ t, noeuds: noeudsDe(uf, conf.r) });
      let cands = condValides.filter((c) => c.prot && c.ferme() && separe(c, conf)), coupe = null;
      if (!cands.length) {   // court-circuit au secondaire d'un transformateur : sa protection au primaire
        const tr = appareils.find((d) => (d.sorte === "transfo" || d.sorte === "transfo3") && d.pots && conf.pots.some((p) => d.pots.indexOf(p) >= 0));
        if (tr) {
          const ch = charges.find((x) => x.d === tr);
          cands = condValides.filter((c) => { if (!c.prot || !c.ferme()) return false; const u2 = unir(c), m2 = potentiels(u2); return !jugerCharge(ch, u2, m2).on; });
          if (cands.length) coupe = tr;
        }
      }
      if (cands.length) {
        const min = Math.min(...cands.map((c) => c.prot.cal)), noms = [];
        for (const c of cands.filter((x) => x.prot.cal === min)) { const d = declencher(c); if (noms.indexOf(d.ref) < 0) noms.push(d.ref); }
        if (coupe) { coupe.alim = false; coupe.depuis = t; }   // le transformateur n'est plus alimenté
        const fus = cands.some((c) => c.prot.cal === min && c.prot.sorte === "fusible");
        const iso = [...isoDef.keys()].map((d) => d.ref);
        const dbIlot = ilots.find((T) => T.itDouble);
        if (iso.length && dbIlot && !itDouble) log("erreur", `Deuxième défaut d'isolement dans l'îlot IT de ${dbIlot.ref} : court-circuit entre ${txt} par la terre : ${noms.join(", ")} ${fus ? (noms.length > 1 ? "ont fondu" : "a fondu") : (noms.length > 1 ? "ont déclenché" : "a déclenché")}.`, { court: true, isolement: true, refs: noms.concat(iso) });
        else if (iso.length && (SLT === "TN-S" || itDouble)) log("erreur", `${SLT === "TN-S" ? `Défaut d'isolement sur ${iso.join(", ")} (schéma TN-S) : c'est un court-circuit entre ${txt}` : `Deuxième défaut d'isolement (schéma IT) : court-circuit entre ${txt} par la terre`} : ${noms.join(", ")} ${fus ? (noms.length > 1 ? "ont fondu" : "a fondu") : (noms.length > 1 ? "ont déclenché" : "a déclenché")}.`, { court: true, isolement: true, refs: noms.concat(iso) });
        else log("erreur", `Court-circuit entre ${txt} ! ${noms.join(", ")} ${fus ? (noms.length > 1 ? "ont fondu" : "a fondu") : (noms.length > 1 ? "ont déclenché" : "a déclenché")}. Cherche les deux potentiels qui se touchent sans récepteur entre eux.`, { court: true, refs: noms });
      } else {
        defaut = { pots: conf.pots, t };
        log("erreur", `Court-circuit entre ${txt} ! Rien ne protège ce circuit (ni fusible, ni disjoncteur) : toute l'alimentation est coupée.`, { court: true, global: true });
      }
    }
    // tout ce que le point fixe peut mettre sous tension : bobines, transformateurs, capteurs 3 fils
    const sousTension = [...new Set(bobines.concat(charges.filter((ch) => ch.sorte === "capteur3" || ch.sorte === "module" || ch.sorte === "rm4" || ch.sorte === "alim24" || ch.sorte === "ssr" || ch.sorte === "regulateur" || ch.sorte === "bruleur" || ch.sorte === "afficheur" || ch.sorte === "mn" || ch.sorte === "transfo3").map((ch) => ch.d)))];
    const signature = () => sousTension.map((d) => (d.alim ? "1" : "0")).join("");
    const mns = appareils.filter((d) => d.sorte === "disjoncteur" && d.mn);   // les disjoncteurs à bobine à manque de tension (d.alim : leur bobine MN)

    let dernier = null, vibrent = new Set();
    function pointFixe() {
      const vus = new Map(), histo = [], bloques = new Set();
      vus.set(signature(), 0);
      let uf = null, m = null;
      for (let it = 0; it < 600; it++) {
        uf = unir(null); m = potentiels(uf);
        const cf = conflits(m);
        if (cf.length) { traiterCourt(cf[0], uf); continue; }
        const off = [], on = [];
        for (const ch of charges) {
          if (ch.sorte === "voyant" || ch.sorte === "ev" || ch.sorte === "frein" || ch.sorte === "chauffage" || ch.sorte === "klaxon" || RECEPTEURS_SIMPLES.has(ch.sorte)) continue;
          const d = ch.d; if (bloques.has(d)) continue;
          const j = ch.coupee ? { on: false, etat: "" } : jugerCharge(ch, uf, m);
          if (j.grille && !d.grille) {
            d.grille = true;
            log("erreur", `${ch.sorte === "transfo" || ch.sorte === "transfo3" ? "Le transformateur" : ch.sorte === "mn" ? "La bobine à manque de tension de" : ch.sorte === "capteur3" ? "Le capteur" : ch.sorte === "module" ? "Le module de sécurité" : ch.sorte === "rm4" ? "Le relais de niveau" : ch.sorte === "alim24" ? "L'alimentation 24 V" : ch.sorte === "ssr" ? "L'entrée du relais statique" : ch.sorte === "regulateur" ? "Le régulateur" : ch.sorte === "bruleur" ? "La boîte de contrôle du brûleur" : ch.sorte === "afficheur" ? "L'afficheur" : "La bobine"} ${d.ref} (${txtTension(ch.cote)}) reçoit ${txtTension(j.u)} : ${ch.sorte === "transfo" || ch.sorte === "transfo3" || ch.sorte === "afficheur" ? "il grille" : ch.sorte === "capteur3" ? "il est détruit" : "elle grille"} !`, { refs: [d.ref] });
          }
          const veut = j.on && !d.grille;
          if (veut !== d.alim) (veut ? on : off).push(d);
        }
        if (!on.length && !off.length) {
          // tout est stable : un disjoncteur fermé dont la bobine à manque de tension n'est pas alimentée déclenche
          const L = mns.filter((d) => d.ferme && !d.alim);
          if (!L.length) break;
          for (const d of L) { d.ferme = false; d.declenche = true; log("alerte", `${d.ref} a déclenché : sa bobine à manque de tension (MN) n'est pas alimentée (la chaîne de sécurité est ouverte).`, { refs: [d.ref], mn: true }); }
          continue;
        }
        const app = off.length ? off : [on[0]];
        for (const d of app) { d.alim = !d.alim; d.depuis = t; d.jamais = false; if (d.sorte === "telerupteur" && d.alim) d.bascule = !d.bascule; }
        histo.push(app);
        const sig = signature();
        if (vus.has(sig)) {
          const L = new Set(); for (let k = vus.get(sig); k < histo.length; k++) for (const d of histo[k]) L.add(d);
          for (const d of L) { if (d.alim) { d.alim = false; d.depuis = t; } bloques.add(d); }
          vus.clear(); vus.set(signature(), histo.length);
          continue;
        }
        vus.set(sig, histo.length);
      }
      for (const d of bloques) vibrent.add(d.cle);
      return { uf, m };
    }
    // le dosage mesuré depuis « mesurer » (ou le départ) : mL de produit par m³ d'eau ; rien tant que l'eau n'a pas coulé
    const dosageDe = (s) => { const v = s.vol - s.vol0; return v > 1e-6 ? (s.prod - s.prod0) / v : null; };
    function coupPompe(d) {   // un coup de la pompe doseuse : « dose » mL pris dans le bidon de son injection, au plus « cadence » par minute
      const P = M.parametres(d.principal), cad = clamp(Number(P.cadence) || 120, 1, 600), dose = clamp(Number(P.dose) || 0, 0, 1000);
      if (t - d.dernier < 60000 / cad - 1e-6) { if (!d.trop) { d.trop = true; log("alerte", `La pompe doseuse ${d.ref} reçoit plus de ${cad} impulsions par minute : elle ne suit pas, des coups sont perdus.`, { refs: [d.ref] }); } return; }
      d.dernier = t; d.coups++;
      const s = d.inj; if (!s) return;
      if (s.bidon <= 1e-9) { if (!s.sec) { s.sec = true; log("alerte", `La pompe doseuse ${d.ref} pompe à vide : le bidon de produit de ${s.ref} est vide. L'eau n'est plus traitée.`, { refs: [d.ref, s.ref] }); } return; }
      const l = Math.min(dose / 1000, (s.bidon / 100) * BIDON_L);
      s.prod += l * 1000; s.bidon = Math.max(0, s.bidon - (l / BIDON_L) * 100);
    }
    let oscilleAvant = false;
    function evaluer() {
      sale = false;
      vibrent = new Set();
      let uf = null, m = null, oscille = false;
      const vus = new Set();
      for (let tour = 0; tour < 40; tour++) {
        ({ uf, m } = pointFixe());
        const sig = electronique(uf, m);
        if (sig === null) break;           // rien n'a changé : le schéma est stable
        if (vus.has(sig)) { oscille = true; break; }
        vus.add(sig);
        if (tour === 39) oscille = true;
      }
      if (oscille && !oscilleAvant) log("alerte", "L'automate et le câblage s'entretiennent : une sortie change, ce qui change une entrée, qui rechange la sortie… (le schéma oscille).", {});
      oscilleAvant = oscille;
      // la télécommande et ses BAES : sa sortie (+, −) sur leurs bornes de télécommande (+ sur +, − sur −)
      for (const d of telecommandes) d.baes = [];
      for (const b of baesTc) {
        const np = nd(b.principal, "tp"), nm = nd(b.principal, "tm");
        b.tc = np >= 0 && nm >= 0 ? telecommandes.find((d) => { const tp = nd(d.principal, "tp"), tm = nd(d.principal, "tm"); return tp >= 0 && tm >= 0 && uf.find(tp) === uf.find(np) && uf.find(tm) === uf.find(nm); }) || null : null;
        if (b.tc) b.tc.baes.push(b);
      }
      // voyants, électrovannes, freins
      for (const ch of charges) {
        if (ch.sorte !== "voyant" && ch.sorte !== "ev" && ch.sorte !== "frein" && ch.sorte !== "chauffage" && ch.sorte !== "klaxon" && !RECEPTEURS_SIMPLES.has(ch.sorte)) continue;
        const j = ch.coupee ? { on: false, etat: "" } : juger(ch, tensionCharge(ch, uf, m));
        if (RECEPTEURS_SIMPLES.has(ch.sorte)) {   // luminaire, prise, BAES (2 décembre)
          if (j.grille && !ch.d.grille) { ch.d.grille = true; log("erreur", `${NOM_RECEPTEUR[ch.sorte]} ${ch.d.ref} (${txtTension(ch.cote)}) reçoit ${txtTension(j.u)} : ${ch.sorte === "prise" ? "l'appareil branché grille" : "il grille"} !`, { refs: [ch.d.ref] }); }
          const avant = ch.d.secours;
          ch.d.alim = j.on && !ch.d.grille;
          if (ch.sorte === "baes") {
            const b = ch.d, alimAv = b.alimAv, forceAv = b.force;
            if (b.alim) { b.charge = true; b.repos = false; }   // le retour du secteur annule la mise au repos
            if (b.forceDebut != null && t >= b.forceDebut - 1e-6) { b.forceDebut = null; if (b.alim) { b.force = true; log("info", `${b.ref} : allumé par la télécommande (ses lampes de sécurité s'allument, sa veilleuse s'éteint).`, { refs: [b.ref] }); } }
            if (b.forceFin != null && t >= b.forceFin - 1e-6) { b.forceFin = null; if (b.force) { b.force = false; log("info", `${b.ref} : éteint par la télécommande, il repasse en veille.`, { refs: [b.ref] }); } }
            if (!b.alim) b.force = false;
            b.secours = !b.grille && ((!b.alim && b.charge && !b.repos) || (b.alim && b.force));
            if (alimAv !== undefined && b.alim !== alimAv) {   // le secteur disparaît ou revient
              if (!b.alim && b.secours) log("info", `${b.ref} : le secteur a disparu, le BAES s'allume sur sa batterie (éclairage d'évacuation).`, { refs: [b.ref] });
              else if (b.alim && avant && !forceAv) log("info", `${b.ref} : le secteur est revenu, le BAES s'éteint et recharge sa batterie.`, { refs: [b.ref] });
            }
            b.alimAv = b.alim;
          }
          if (ch.sorte === "telecommande" && ch.d.alim) ch.d.reserve = true;   // une fois alimentée, sa réserve la fait marcher sans secteur
          if (ch.sorte === "prise") ch.d.terre = potDe(uf, m, nd(ch.pc, "PE")) === "PE";
          if (ch.sorte === "pompedos") {
            const d = ch.d, x = nd(ch.pc, "I1"), y = nd(ch.pc, "I2");
            if (!d.ko) for (const n of [x, y]) {
              const pn = n >= 0 ? potDe(uf, m, n) : null, i = pn ? info(pn) : null;
              if (i && i.chaud) { d.ko = true; log("erreur", `L'entrée impulsions de la pompe doseuse ${d.ref} reçoit ${nomPot(pn)} : elle est détruite ! Elle attend un contact sec, sans tension : le contact du compteur d'eau, entre IMP et COM.`, { refs: [d.ref] }); break; }
            }
            const e = !d.ko && x >= 0 && y >= 0 && uf.find(x) === uf.find(y);
            if (e && !d.entree && d.alim) coupPompe(d);
            d.entree = e;
          }
          if (ch.sorte === "teletrans") {   // les contacts secs entre DIx et COM ; une tension les détruit ; chaque changement, alimenté, part en SMS
            const d = ch.d, P = M.parametres(ch.pc), com = nd(ch.pc, "COM"), lib = (k) => String(P["e" + (k + 1)] || "").trim() || "entrée DI" + (k + 1);
            if (!d.ko) for (const id of ["DI1", "DI2", "DI3", "DI4", "COM"]) {
              const n = nd(ch.pc, id), pn = n >= 0 ? potDe(uf, m, n) : null, i = pn ? info(pn) : null;
              if (i && i.chaud) { d.ko = true; log("erreur", `Les entrées du télétransmetteur ${d.ref} reçoivent ${nomPot(pn)} : elles sont détruites ! Elles attendent des contacts secs (sans tension), entre DI1 à DI4 et COM.`, { refs: [d.ref] }); break; }
            }
            for (let k = 0; k < 4; k++) {
              const n = nd(ch.pc, "DI" + (k + 1)), e = !d.ko && n >= 0 && com >= 0 && uf.find(n) === uf.find(com);
              if (e !== d.entrees[k] && d.alim) { if (e) d.alarmes++; log(e ? "alerte" : "info", e ? `${d.ref} envoie l'alarme « ${lib(k)} » (DI${k + 1}) par SMS à l'astreinte.` : `${d.ref} envoie la fin d'alarme « ${lib(k)} » (DI${k + 1}).`, { refs: [d.ref] }); }
              d.entrees[k] = e;
            }
            if (d.alimAvant && !d.alim) { d.alarmes++; log("alerte", `${d.ref} n'est plus alimenté : il envoie l'alarme « coupure secteur » sur sa batterie.`, { refs: [d.ref] }); }
            else if (!d.alimAvant && d.alim && d.vu) log("info", `${d.ref} est de nouveau alimenté : il envoie « retour secteur ».`, { refs: [d.ref] });
            if (d.alim) d.vu = true;
            d.alimAvant = d.alim;
          }
          continue;
        }
        if (j.grille && !ch.d.grille) { ch.d.grille = true; log("erreur", `${ch.sorte === "ev" ? "La bobine de l'électrovanne" : ch.sorte === "frein" ? "La bobine du frein" : ch.sorte === "chauffage" ? "La résistance chauffante" : ch.sorte === "klaxon" ? "L'avertisseur sonore" : "Le voyant"} ${ch.d.ref} (${txtTension(ch.cote)}) reçoit ${txtTension(j.u)} : ${ch.sorte === "ev" ? "elle grille" : "il grille"} !`, { refs: [ch.d.ref] }); }
        ch.d.alim = j.on && !ch.d.grille;
      }
      // oscillations
      const vib = vibrent;
      for (const k of vib) if (!vibrentAvant.has(k)) log("alerte", `${dev[k].ref} vibre : sa bobine se coupe elle-même (un de ses propres contacts à ouverture est en série avec elle ?).`, { refs: [dev[k].ref] });
      vibrentAvant = vib;
      // moteurs
      for (const mo of moteurs) analyserMoteur(mo, uf, m);
      for (const pc of pieces) if (pc.type === "condensateurs") { const d = devDe.get(pc.id); if (d) d.alim = new Set(["L1", "L2", "L3"].map((b) => phaseDe(potDe(uf, m, nd(pc, b)))).filter((x) => x !== null)).size === 3; }
      for (const pc of pieces) if (pc.type === "irve") {
        const d = devDe.get(pc.id); if (!d) continue;
        const mono = irveMono(pc), P = (b) => potDe(uf, m, nd(pc, b));
        d.alim = mono ? phaseDe(P("L")) !== null && P("N") === "N" : new Set(["L1", "L2", "L3"].map((b) => phaseDe(P(b))).filter((x) => x !== null)).size === 3;
        const c = d.alim && d.branche ? protAmont(nd(pc, mono ? "L" : "L1")) : null;
        d.sur = c && c.prot.cal < 0.95 * irveI(pc) ? c : null;
        if (!d.sur) d.chauffe = 0;
      }
      dernier = { uf, m };
      if (thBas) for (const mo of moteurs) mo.d.regleBas = mo.d.etatM === "marche" && !mo.d.bloque && condValides.some((c) => c.therm === thBas && c.ferme() && cheminMoteur(mo, c));
    }

    /* ----- automates et variateurs : mis à jour après chaque point fixe ----- */
    const automates = appareils.filter((d) => d.sorte === "automate" && d.principal);
    const variateurs = appareils.filter((d) => d.sorte === "variateur" && d.principal);
    const demarreurs = appareils.filter((d) => d.sorte === "demarreur" && d.principal), convs = variateurs.concat(demarreurs);
    const modules = appareils.filter((d) => d.sorte === "module" && d.principal);
    const transmetteurs = appareils.filter((d) => d.sorte === "transmetteur" && d.principal);
    const regulateurs = appareils.filter((d) => d.sorte === "regulateur" && d.principal), sondes = appareils.filter((d) => d.sorte === "sonde" && d.principal);
    const afficheurs = appareils.filter((d) => d.sorte === "afficheur" && d.principal), bruleurs = appareils.filter((d) => d.sorte === "bruleur" && d.principal);
    const grandeurs = appareils.filter((d) => GRANDEUR[d.sorte] && d.principal);   // pressostats, interrupteurs de niveau, thermostats
    const gradsCde = appareils.filter((d) => d.sorte === "gradateur" && d.principal && d.cde);   // les gradateurs commandés en 0-10 V
    const telecommandes = appareils.filter((d) => d.sorte === "telecommande" && d.principal), baesTc = appareils.filter((d) => d.sorte === "baes" && d.principal && M.parametres(d.principal).tc === "oui");
    const NOMB = { P24: "+24V", LI1: "LI1", LI2: "LI2", LI3: "LI3", LI4: "LI4", COM: "COM", P10: "+10V", AI1: "AI1" };
    /* tension 0-10 V d'un nœud, par rapport au 0 V (null : en l'air ; NaN : alternatif ou mélange) */
    function vNoeud(uf, m, n, sauf, prof) {
      if (n < 0 || prof > 4) return null;
      const r = uf.find(n), e = m.get(r);
      if (e && e.size) { if (e.size > 1) return NaN; const p = e.values().next().value; return p === "+24" ? 24 : p === "0V" ? 0 : NaN; }
      for (const a of analog) if (a !== sauf && a.n >= 0 && a.actif() && uf.find(a.n) === r) return a.valeur(uf, m, prof);
      return null;
    }
    function sigElec() {
      let x = "";
      for (const d of automates) { x += (d.actif ? "1" : "0") + (d.grille ? "g" : ""); for (const b of d.sorties) x += b ? "1" : "0"; x += ";"; }
      for (const d of variateurs) x += (d.alim ? "1" : "0") + (d.grille ? "g" : "") + (d.defaut || "") + (sortieVar(d) ? "1" : "0") + ";";
      for (const d of demarreurs) x += (d.alim ? "1" : "0") + (d.grille ? "g" : "") + (d.defaut || "") + (sortieVar(d) ? "1" : "0") + (finDS(d) ? "f" : "") + ";";
      for (const d of modules) x += (d.sorties ? "1" : "0") + (d.discord ? "d" : "") + ";";
      for (const d of regulateurs) x += (d.sortie ? "1" : "0") + (d.sonde ? "s" : "") + ";";
      for (const d of afficheurs) x += (d.r1 ? "1" : "0") + (d.r2 ? "1" : "0") + (d.err ? "e" : "") + ";";
      for (const d of gradsCde) x += (d.on ? "1" : "0") + Math.round(d.pos * 1000) + ";";
      return x;
    }
    // le gradateur commandé en 0-10 V : la tension entre ses bornes 6 (+) et 5 (−) ; sans tension (fil coupé, automate arrêté), il est éteint
    function majGradCde(d, uf, m) {
      const pc = d.principal, vp = vNoeud(uf, m, nd(pc, "c6"), null, 0), vm = vNoeud(uf, m, nd(pc, "c5"), null, 0);
      const u = Number.isFinite(vp) && Number.isFinite(vm) ? clamp(vp - vm, 0, 10) : 0, f = fracCde(u);
      d.uc = Math.round(u * 100) / 100; d.on = f > 0.002; d.pos = d.on ? posPourFrac(f) : 0;
    }
    function electronique(uf, m) {
      const iso = isoDef.size || differentiels.length || cpis.length || itDouble || itPhase;
      if (!automates.length && !variateurs.length && !demarreurs.length && !modules.length && !regulateurs.length && !afficheurs.length && !iso) { for (const tr of transmetteurs) { tr.alim = false; tr.envers = false; } return null; }
      const avant = sigElec() + sigIso();
      for (const tr of transmetteurs) { tr.alim = false; tr.envers = false; }
      for (const d of automates) majAutomate(d, uf, m);
      for (const d of variateurs) majVariateur(d, uf, m);
      for (const d of demarreurs) majDemarreur(d, uf, m);
      for (const d of modules) majModule(d, uf);
      for (const d of regulateurs) majRegulateur(d, uf);
      for (const d of afficheurs) majAfficheur(d, uf, m);
      for (const d of gradsCde) majGradCde(d, uf, m);
      if (iso) majIsolement(uf, m);
      const apres = sigElec() + sigIso();
      return apres === avant ? null : apres;
    }
    function majAutomate(d, uf, m) {
      const pc = d.principal, pb = (b) => potDe(uf, m, nd(pc, b)), a230 = M.parametres(pc).alim === "230";
      const pp = pb("p24"), u = tension(pp, pb("m0"));
      let alim = false, quoi = "";
      if (a230) {   // l'automate 230 V alternatif (Zelio, LOGO!) : L, N ; ses entrées en 230 V par rapport à N
        if (u.v && u.ac && u.v >= 300) { if (!d.grille) { d.grille = true; log("erreur", `${d.ref} reçoit ${txtTension(u)} sur son alimentation : il est détruit ! Cet automate s'alimente en 230 V alternatif, entre une phase (L) et le neutre (N).`, { refs: [d.ref] }); } }
        else if (u.v && u.ac && u.v >= 100) alim = true;
        else if (u.v) quoi = "nature230";
        d.alimTxt = quoi; d.alim = alim && !d.grille;
        const actif = d.alim && d.run;
        if (actif && !d.actif) d.api.demarrer(t);
        d.actif = actif;
        const pn = pb("m0");
        for (let k = 0; k < 8; k++) {
          const ui = tension(pb("I" + k), pn);
          if (ui.v >= 300 && !d.ko.has(k)) { d.ko.add(k); log("erreur", `L'entrée %I0.${k} de ${d.ref} reçoit ${txtTension(ui)} : elle est détruite ! Ses entrées se câblent en 230 V : phase → bouton ou capteur → %I0.${k}, et sa borne N au neutre.`, { refs: [d.ref] }); }
          d.entrees[k] = !!(d.alim && !d.ko.has(k) && ui.ac && ui.v >= 100 && ui.v < 300);
        }
        if (d.actif) { const r = d.api.scan(d.entrees, t); d.sorties = r.Q; d.aq = r.aq; const e = d.api.etat(); d.instable = e.instable; d.fugaces = e.fugaces; }
        else { d.sorties = new Array(8).fill(false); d.aq = 0; d.instable = false; d.fugaces = false; }
        return;
      }
      if (u.v && u.ac && u.v >= 100) {
        if (!d.grille) { d.grille = true; log("erreur", `${d.ref} reçoit ${txtTension(u)} sur son alimentation : il est détruit ! Cet automate s'alimente en 24 V continu (bornes +24V et 0V).`, { refs: [d.ref] }); }
      } else if (u.v === 24 && !u.ac) { if (pp === "+24") alim = true; else quoi = "inverse"; }
      else if (u.v) quoi = "nature";
      d.alimTxt = quoi;
      d.alim = alim && !d.grille;
      const actif = d.alim && d.run;
      if (actif && !d.actif) d.api.demarrer(t);   // mise sous tension, ou passage en RUN : démarrage à froid
      d.actif = actif;
      const z = zelioDe(d), x = tsxDe(d), pcom = pb(z ? "m0" : "COM");   // le module logique (Zelio) lit ses entrées par rapport à son −
      for (let k = 0; k < (z || twidoDe(d) ? 12 : x ? 16 : 8); k++) {   // le Twido : 12 entrées
        const pi = pb("I" + k), i = info(pi);
        if (i && i.chaud && (i.net === "R" || (i.net.indexOf("T:") === 0 && i.v >= 100)) && !d.ko.has(k)) {
          d.ko.add(k);
          log("erreur", `L'entrée ${nomEntree(d, k)} de ${d.ref} reçoit ${nomPot(pi)} (alternatif) : elle est détruite ! Les entrées se câblent en 24 V continu : +24 V → bouton ou capteur → ${nomEntree(d, k)}, et ${z ? "le − du module" : "la borne COM"} au 0 V.`, { refs: [d.ref] });
        }
        const ui = tension(pi, pcom);
        d.entrees[k] = d.alim && !d.ko.has(k) && ui.v === 24 && !ui.ac;
      }
      let ana = null;
      if (x) {   // %IW3.0 (4-20 mA) : un transmetteur deux fils, son + au +24 V, son − sur la borne %IW3.0 ; 4 mA → 0, 20 mA → 10000
        const nI = nd(pc, "IW30"); d.tr = null; d.mA = 0;
        if (nI >= 0 && d.alim) for (const tr of transmetteurs) {
          const np = nd(tr.principal, "p"), nm = nd(tr.principal, "m");
          if (nm >= 0 && uf.find(nm) === uf.find(nI) && potDe(uf, m, np) === "+24") { d.tr = tr; tr.alim = true; }
          else if (np >= 0 && uf.find(np) === uf.find(nI) && potDe(uf, m, nm) === "+24") tr.envers = true;
        }
        if (d.tr) d.mA = d.tr.mA;
        d.iw = Math.round(((d.mA - 4) / 16) * 10000);   // sans courant (fil coupé) : −2500, une mesure de −75 °C
        ana = { "%IW3.0": d.iw };
        if (d.salle) ecrirePupitre(d.salle, d);
      }
      if (d.actif) { const r = d.api.scan(d.entrees, t, ana); d.sorties = r.Q; d.aq = r.aq; const e = d.api.etat(); d.instable = e.instable; d.fugaces = e.fugaces; }
      else { d.sorties = new Array(x ? 12 : 8).fill(false); d.aq = 0; d.instable = false; d.fugaces = false; }
      if (d.salle) {   // le pupitre affiche %MW200, la température vue par l'automate ; le mode (%MW204), le message du spectacle (%MW220)
        const sl = d.salle; sl.tLue = d.actif ? d.api.lireMot(200) / 10 : null;
        sl.mode = d.actif ? d.api.lireMot(204) : 0; sl.message = d.actif ? d.api.lireMot(220) : -1;
      }
    }
    // le pupitre opérateur (Magelis) de la salle 3SA écrit ses réglages dans les mots de l'automate : consigne (°C), écart PV ↔ GV et
    // hystérésis du chauffage (en dixièmes de °C)
    function ecrirePupitre(s, d) {
      d.api.ecrireMot(201, Math.round(s.consigne)); d.api.ecrireMot(202, Math.round(s.ecart * 10)); d.api.ecrireMot(203, Math.round(s.hyst * 10));
      if (s.modeDemande != null && d.actif) { d.api.ecrireMot(204, s.modeDemande); s.modeDemande = null; }   // une touche : écrit une fois (l'automate peut le remettre à 0)
    }
    function detruire(d, pourquoi) { d.grille = true; d.alim = false; d.fs = 0; d.cible = 0; log("erreur", `${d.ref} est détruit : ${pourquoi}.`, { refs: [d.ref] }); }
    function majVariateur(d, uf, m) {
      const pc = d.principal, P = M.parametres(pc), pb = (b) => potDe(uf, m, nd(pc, b));
      if (!d.grille) for (const b of ["U", "V", "W"]) {
        const p = pb(b), i = info(p);
        if (i && i.chaud && i.net === "R") { detruire(d, `le réseau (${nomPot(p)}) arrive sur sa borne ${b}. U, V, W sont des sorties : le réseau se branche sur L1, L2, L3`); break; }
      }
      if (!d.grille) for (const b of Object.keys(NOMB)) {
        const p = pb(b), i = info(p);
        if (i && i.chaud && (i.net === "R" || (i.net.indexOf("T:") === 0 && i.v >= 100))) { detruire(d, `sa borne ${NOMB[b]} reçoit ${nomPot(p)}. Les bornes de commande sont en 24 V continu (et 0-10 V pour AI1)`); break; }
      }
      const ph = ["L1", "L2", "L3"].map((b) => { const i = info(pb(b)); return i && i.chaud && i.net === "R" ? i.ph : null; });
      const n = new Set(ph.filter((x) => x !== null)).size;
      const avant = d.alim && !d.defaut && Math.abs(d.fs) > 0.05;
      d.defaut = !d.grille && n > 0 && n < 3 ? "PHF" : null;
      if (n === 0) d.olf = false;   // OLF (surcharge du moteur) : il reste en défaut jusqu'à ce qu'on coupe son alimentation
      if (!d.defaut && d.olf && !d.grille) d.defaut = "OLF";
      const dejaAlim = d.alim;   // déjà alimenté au passage d'avant : son +24 V est là (pas de faux LFF à la mise sous tension)
      d.alim = n === 3 && !d.grille;
      // AI3 (4-20 mA) : le courant d'un transmetteur deux fils, son + au +24 V et son − sur AI3 (à l'envers : rien ne passe)
      const n3 = nd(pc, "AI3"); d.tr = null; d.ai3 = 0;
      if (n3 >= 0) for (const tr of transmetteurs) {
        const np = nd(tr.principal, "p"), nm = nd(tr.principal, "m");
        if (nm >= 0 && uf.find(nm) === uf.find(n3) && potDe(uf, m, np) === "+24") { d.tr = tr; tr.alim = true; }
        else if (np >= 0 && uf.find(np) === uf.find(n3) && potDe(uf, m, nm) === "+24") tr.envers = true;
      }
      if (d.tr && d.alim) d.ai3 = d.tr.mA;
      if (P.ref === "pid" && dejaAlim && d.alim && !d.defaut && d.ai3 < 3) d.defaut = "LFF";   // régulation sans retour : perte du 4-20 mA
      if (d.defaut === "LFF") { if (!d.lff) { d.lff = true; log("erreur", `${d.ref} affiche LFF : son entrée 4-20 mA (AI3) ne reçoit rien, la régulation n'a plus de mesure. Le moteur s'arrête.`, { refs: [d.ref] }); } }
      else d.lff = false;
      if (!d.alim || d.defaut) { if (avant && !(d.olf && d.alim)) log("alerte", `${d.ref} n'est plus alimenté : le moteur s'arrête en roue libre.`, { refs: [d.ref] }); d.fs = 0; }   // OLF : déjà dit
      const pcom = pb("COM");
      d.LI = ["LI1", "LI2", "LI3", "LI4"].map((b) => { const u = tension(pb(b), pcom); return d.alim && !d.defaut && u.v === 24 && !u.ac; });
      const av = d.LI[0], ar = d.LI[1];
      d.deux = av && ar;
      d.ordre = av && !ar ? 1 : ar && !av ? -1 : 0;
      const hsp = clamp(Number(P.hsp) || 50, 1, 100), lsp = clamp(Number(P.lsp) || 0, 0, hsp);
      const ps = (d.LI[2] ? 1 : 0) + (d.LI[3] ? 2 : 0);
      const v = vNoeud(uf, m, nd(pc, "AI1"), null, 0);
      d.ai1 = v == null || !Number.isFinite(v) ? 0 : clamp(v, 0, 30);
      d.aiTrop = Number.isFinite(v) && v > 10.5;
      let f;
      if (ps) { f = Number([0, P.sp2, P.sp3, P.sp4][ps]) || 0; d.origine = "SP" + (ps + 1); }
      else if (P.ref === "molette") { f = lsp + (hsp - lsp) * d.molette; d.origine = "molette"; }
      else if (P.ref === "pid") { f = (hsp * clamp(d.pidU, 0, 100)) / 100; d.origine = "PID"; }
      else { f = lsp + (hsp - lsp) * clamp(d.ai1 / 10, 0, 1); d.origine = "AI1"; }
      d.fRef = clamp(f, lsp, hsp);
      d.cible = d.alim && !d.defaut ? d.ordre * d.fRef : 0;
      d.dir = d.fs !== 0 ? Math.sign(d.fs) : d.cible !== 0 ? Math.sign(d.cible) : d.dir;
      INFO[d.k + ":V"].ph = d.dir > 0 ? 1 : 2; INFO[d.k + ":W"].ph = d.dir > 0 ? 2 : 1;   // marche arrière : deux phases croisées
    }
    /* régulateur : sa sonde est branchée quand ses deux bornes sont sur T1 et T2 (dans un sens ou dans l'autre) ; sa sortie logique
       est allumée pendant u % de chaque période « cycle » (u : la sortie du PID, de 0 à 100 %) */
    function majRegulateur(d, uf) {
      const pc = d.principal, n1 = nd(pc, "T1"), n2 = nd(pc, "T2"), r = (n) => (n >= 0 ? uf.find(n) : -1);
      d.sonde = null;
      if (n1 >= 0 && n2 >= 0) for (const s of sondes) {
        const a = r(nd(s.principal, "a")), b = r(nd(s.principal, "b"));
        if (a >= 0 && b >= 0 && a !== b && ((a === r(n1) && b === r(n2)) || (a === r(n2) && b === r(n1)))) { d.sonde = s; break; }
      }
      const fo = d.sonde && d.sonde.pilote && d.sonde.pilote.sorte === "four" ? d.sonde.pilote : null;
      d.pv = d.sonde ? (fo ? fo.tvue : 20) : null;
      const Tc = clamp(Number(M.parametres(pc).cycle) || 2, 0.2, 60) * 1000, ph = ((t % Tc) + Tc) % Tc;
      const manuR = M.parametres(d.principal).mode === "manu";   // en manuel, la sortie est imposée, même sans sonde
      d.sortie = !!(d.alim && !d.grille && (d.sonde || manuR) && d.u > 0 && (d.u >= 100 || ph + 1e-6 < (d.u / 100) * Tc));
    }
    /* afficheur de tableau : après chaque point fixe, ce qui est branché sur son entrée (un transmetteur, son + sur un +24 V et son −
       sur l'entrée mA, comme AI3 d'un variateur ; ou une sonde PT100 sur T1, T2), puis la mesure et ses relais (lireAfficheur) */
    function majAfficheur(d, uf, m) {
      const pc = d.principal, P = M.parametres(pc), r = (n) => (n >= 0 ? uf.find(n) : -1);
      d.tr = null; d.sonde = null;
      if (P.entree === "pt100") {
        const n1 = nd(pc, "T1"), n2 = nd(pc, "T2");
        if (n1 >= 0 && n2 >= 0) for (const s of sondes) {
          const a = r(nd(s.principal, "a")), b = r(nd(s.principal, "b"));
          if (a >= 0 && b >= 0 && a !== b && ((a === r(n1) && b === r(n2)) || (a === r(n2) && b === r(n1)))) { d.sonde = s; break; }
        }
      } else {
        const nI = nd(pc, "MA");
        if (nI >= 0 && d.alim && !d.grille) for (const tr of transmetteurs) {
          const np = nd(tr.principal, "p"), nm = nd(tr.principal, "m");
          if (nm >= 0 && uf.find(nm) === uf.find(nI) && potDe(uf, m, np) === "+24") { d.tr = tr; tr.alim = true; }
          else if (np >= 0 && uf.find(np) === uf.find(nI) && potDe(uf, m, nm) === "+24") tr.envers = true;
        }
      }
      lireAfficheur(d);
    }
    // la mesure (à l'échelle de l'afficheur) et ses deux relais de seuil, avec l'hystérésis ; rend true si un relais a changé
    function lireAfficheur(d) {
      const P = M.parametres(d.principal), av = (d.r1 ? 1 : 0) + (d.r2 ? 2 : 0);
      if (!d.alim || d.grille) { d.val = null; d.err = false; d.mA = 0; d.r1 = false; d.r2 = false; return av !== 0; }
      let x = null;
      if (P.entree === "pt100") { if (d.sonde) { const s = d.sonde.pilote; x = s && (s.sorte === "four" || s.sorte === "chaudiere") ? s.tvue : 20; } }
      else if (d.tr) {
        d.mA = d.tr.mA;
        const mn = Number(P.min) || 0, mx = Number(P.max); if (d.mA >= 3.6) x = mn + ((Number.isFinite(mx) ? mx : 100) - mn) * (d.mA - 4) / 16;
      } else d.mA = 0;
      d.err = x == null; d.val = x;
      const h = Math.max(0, Number(P.hyst) || 0) + 1e-9;
      const relais = (f, s, avant) => {
        if (f !== "haut" && f !== "bas") return false;
        if (d.err) return true;   // sans mesure : en alarme (sécurité positive)
        s = Number(s) || 0;
        return f === "haut" ? (avant ? x > s - h : x >= s - 1e-9) : (avant ? x < s + h : x <= s + 1e-9);
      };
      d.r1 = relais(P.f1, P.s1, d.r1); d.r2 = relais(P.f2, P.s2, d.r2);
      return (d.r1 ? 1 : 0) + (d.r2 ? 2 : 0) !== av;
    }
    /* module de sécurité : un canal est fermé quand ses deux bornes sont reliées (le contact de l'arrêt d'urgence fermé) ;
       il s'arme au front montant de la boucle S33-S34 (réarmement et boucle de retour), les deux canaux fermés ; il désarme dès
       qu'un canal s'ouvre. Si un seul canal s'est ouvert (l'autre ponté, ou un contact soudé), il attend que les deux s'ouvrent. */
    function majModule(d, uf) {
      const pc = d.principal, ferme = (a, b) => { const x = nd(pc, a), y = nd(pc, b); return x >= 0 && y >= 0 && uf.find(x) === uf.find(y); };
      const c1 = ferme("S11", "S12"), c2 = ferme("S21", "S22"), r = ferme("S33", "S34");
      d.c1 = c1; d.c2 = c2; d.r = r;
      if (!d.alim) { if (d.sorties) log("alerte", `${d.ref} n'est plus alimenté (A1-A2) : ses sorties s'ouvrent.`, { refs: [d.ref] }); d.sorties = false; d.rPrec = true; return; }
      if (d.sorties) {
        if (!c1 || !c2) {
          d.sorties = false;
          if (c1 !== c2) { d.discord = true; log("alerte", `${d.ref} : un seul canal s'est ouvert (${c1 ? "S21-S22" : "S11-S12"}). Ses sorties s'ouvrent, et il ne se réarmera qu'après l'ouverture des deux canaux ensemble.`, { refs: [d.ref] }); }
          else log("info", `${d.ref} : les deux canaux se sont ouverts, ses sorties 13-14 et 23-24 s'ouvrent.`, { refs: [d.ref] });
        }
      } else {
        if (!c1 && !c2) d.discord = false;
        if (c1 && c2 && !d.discord && r && !d.rPrec) { d.sorties = true; log("info", `${d.ref} réarmé : ses sorties 13-14 et 23-24 se ferment.`, { refs: [d.ref] }); }
      }
      d.rPrec = r;
    }
    // démarreur progressif : commande deux fils (RUN reçoit son +24V : marche) ; ses sorties reprennent les phases de ses entrées
    const NOMD = { P24: "+24V", RUN: "RUN", COM: "COM" };
    function majDemarreur(d, uf, m) {
      const pc = d.principal, pb = (b) => potDe(uf, m, nd(pc, b));
      if (!d.grille) for (const b of ["U", "V", "W"]) {
        const p = pb(b), i = info(p);
        if (i && i.chaud && i.net === "R") { detruire(d, `le réseau (${nomPot(p)}) arrive sur sa borne ${T_DS[b]}. 2/T1, 4/T2, 6/T3 vont au moteur : le réseau se branche sur 1/L1, 3/L2, 5/L3`); break; }
      }
      if (!d.grille) for (const b of Object.keys(NOMD)) {
        const p = pb(b), i = info(p);
        if (i && i.chaud && (i.net === "R" || (i.net.indexOf("T:") === 0 && i.v >= 100))) { detruire(d, `sa borne ${NOMD[b]} reçoit ${nomPot(p)}. Sa commande est en 24 V continu : son +24V → un contact → RUN`); break; }
      }
      const ph = ["L1", "L2", "L3"].map((b) => { const i = info(pb(b)); return i && i.chaud && i.net === "R" ? i.ph : null; });
      const n = new Set(ph.filter((x) => x !== null)).size;
      const avant = d.alim && !d.defaut && d.fs > 0.05;
      d.defaut = !d.grille && n > 0 && n < 3 ? "PHF" : null;
      d.alim = n === 3 && !d.grille;
      if (!d.alim || d.defaut) { if (avant) log("alerte", `${d.ref} n'est plus alimenté : le moteur s'arrête en roue libre.`, { refs: [d.ref] }); d.fs = 0; }
      const u = tension(pb("RUN"), pb("COM"));
      d.LI = [d.alim && !d.defaut && u.v === 24 && !u.ac];
      d.ordre = d.LI[0] ? 1 : 0;
      d.cible = d.alim && !d.defaut ? 50 * d.ordre : 0;
      if (n === 3) ["U", "V", "W"].forEach((b, k) => { INFO[d.k + ":" + b].ph = ph[k]; });   // 1/L1 → 2/T1, 3/L2 → 4/T2, 5/L3 → 6/T3
    }
    // les rampes, en Hz par ms. Démarreur : la rampe ACC dure plus longtemps si la limite de courant est basse (sous 3 In, le
    // couple du moteur baisse comme le carré du courant) ; DEC = 0 : arrêt en roue libre (tout de suite)
    function taux(d) {
      const P = M.parametres(d.principal);
      if (d.sorte === "demarreur") {
        const k = limiteDS(d), acc = clamp(Number(P.acc) || 5, 0.5, 120) * Math.max(1, (3 / k) * (3 / k)), dec = Number(P.dec) > 0 ? clamp(Number(P.dec), 0.5, 120) : 0.001;
        return { acc: 50 / acc / 1000, dec: 50 / dec / 1000 };
      }
      return { acc: 50 / clamp(Number(P.acc) || 3, 0.1, 600) / 1000, dec: 50 / clamp(Number(P.dec) || 3, 0.1, 600) / 1000 };
    }
    function rampe(d, dt) {
      if (!d.alim || d.defaut || d.grille) { d.fs = 0; return; }
      const c = d.cible, { acc, dec } = taux(d);
      let f = d.fs, reste = dt;
      for (let k = 0; k < 4 && reste > 1e-9 && f !== c; k++) {
        if (f !== 0 && Math.sign(f) !== Math.sign(c)) { const tz = Math.abs(f) / dec; if (tz <= reste) { f = 0; reste -= tz; } else { f -= Math.sign(f) * dec * reste; reste = 0; } }
        else if (Math.abs(c) > Math.abs(f)) { const tz = (Math.abs(c) - Math.abs(f)) / acc; if (tz <= reste) { f = c; reste -= tz; } else { f += Math.sign(c) * acc * reste; reste = 0; } }
        else { const tz = (Math.abs(f) - Math.abs(c)) / dec; if (tz <= reste) { f = c; reste -= tz; } else { f -= Math.sign(f) * dec * reste; reste = 0; } }
      }
      d.fs = f;
    }
    function finRampe(d) {
      if (!d.alim || d.defaut || d.grille || d.fs === d.cible) return Infinity;
      const { acc, dec } = taux(d), f = d.fs, c = d.cible;
      const dt = f !== 0 && Math.sign(f) !== Math.sign(c) ? Math.abs(f) / dec : Math.abs(c) > Math.abs(f) ? (Math.abs(c) - Math.abs(f)) / acc : (Math.abs(f) - Math.abs(c)) / dec;
      return t + Math.max(dt, 0.001);
    }

    /* ----- partie opérative animée : chariot sur rail, cuve et pompe, tapis et caisses ----- */
    // Elle lit l'état d'un moteur (sens, vitesse) et actionne des fins de course ou des capteurs, par leurs repères.
    const systemes = appareils.filter((d) => /^(chariot|cuve|tapis|tri|barriere|montecharge|station|surpresseur|four|chaudiere|injection|silo|spbe|salle|harmotris)$/.test(d.sorte) && d.principal);
    const NOM_PO = { chariot: "Le chariot", cuve: "La cuve", tapis: "Le tapis", tri: "Le tapis de tri", barriere: "La barrière", montecharge: "Le monte-charge", station: "La station de pompage", surpresseur: "Le surpresseur", four: "Le four", chaudiere: "La chaudière", injection: "L'injection de produit", silo: "Le silo à drêche", spbe: "La station de pompage", salle: "Le Ciné 3S", harmotris: "Le banc Harmotris" };
    // barrière : la lisse va de 0 (fermée) à 1 (levée) en « duree » secondes. Les voitures roulent sur une voie (x : de −1 à 1,6 ;
    // la lisse en 0 ; x est l'avant de la voiture, longue de 0,4). Une voiture attend au pied de la lisse (avant en −0,06) tant que
    // la lisse n'est pas levée à 90 %, plus le temps de voir le feu vert (0,8 s) ; une fois engagée, elle passe. Sous la lisse (de −0,02 à 0,02), elle l'empêche de descendre
    // plus bas que 60 % (son toit) : c'est un choc. Boucle amont de −0,6 à −0,1, boucle aval de 0,04 à 0,54 : une boucle voit une
    // voiture dès qu'un bout de la voiture est au-dessus.
    const VOIE = { long: 0.4, ecart: 0.1, vit: 0.25 / 1000, arret: -0.06, passe: 0.9, sous: 0.02, garde: 0.6, amont: [-0.6, -0.1], aval: [0.04, 0.54], entree: -1, sortie: 1.66 };
    const REAC_V = 800;   // le conducteur arrêté au pied de la lisse démarre 0,8 s après qu'elle est levée (v.part : l'instant où il part)
    const BORDS_VOIE = [-0.6, -0.1, -0.06, -0.02, 0.02, 0.04, 0.54, 1.66];
    const surZone = (s, a, b) => s.voitures.some((v) => v.x > a + 1e-9 && v.x - VOIE.long < b - 1e-9);
    function limiteVoiture(s, k) {   // jusqu'où la voiture k peut avancer maintenant
      const v = s.voitures[k];
      let L = Infinity;
      if (v.x <= VOIE.arret + 1e-9 && (s.pos < VOIE.passe || t < (v.part || 0) - 1e-6)) L = VOIE.arret;   // elle attend que la lisse se lève
      if (k > 0) L = Math.min(L, s.voitures[k - 1].x - VOIE.long - VOIE.ecart);
      return L;
    }
    function avancerVoitures(s, dt) {
      s.voitures.forEach((v, k) => {
        const L = limiteVoiture(s, k); if (v.x < L) v.x = Math.min(L, v.x + VOIE.vit * dt);
        if (!v.passe && v.x - VOIE.long >= VOIE.sous - 1e-9) { v.passe = true; s.passees++; }   // passée : tout entière au-delà de la lisse
      });
      while (s.voitures.length && s.voitures[0].x - VOIE.long >= VOIE.sortie - 1e-9) s.voitures.shift();
    }
    // monte-charge : la cabine va de 0 (en bas) à 1 (en haut) ; capteurs de niveau à 4 % des bouts, de ralentissement à 15 %
    function arriveeCabine(s, ou) {   // sans capteur de ralentissement (le monte-charge du labo), elle arrive à pleine vitesse : la rampe DEC l'arrête
      const v = s.mot && s.mot.var, f = v ? Math.abs(v.fs) : 0;
      if (v && f > 15 && (s.cRB || s.cRH)) { s.brusques++; log("alerte", `La cabine du monte-charge ${s.ref} arrive ${ou} à ${nf1(f)} Hz : trop vite. Elle doit passer en petite vitesse dès le capteur de ralentissement.`, { refs: [s.ref] }); }
    }
    // station : P1 (0,75 kW) débite deux fois plus que P2 ou P3 (0,37 kW) ; « duree » : temps pour remplir la bâche vide avec
    // une petite pompe ; la consommation est en % du débit des trois pompes ensemble ; électrodes à 10, 30, 70 et 90 %
    const POIDS_ST = [2, 1, 1], NIV_ST = [0.1, 0.3, 0.7, 0.9];
    const bande = (s) => s.sorte === "tapis" || s.sorte === "tri";   // les deux tapis
    // tapis de tri : la cellule est au bout de la bande (1) ; quand une caisse tombe, le volet décide du bac ;
    // le vérin (distributeur monostable : bobine alimentée → la tige sort) fait sa course en « course » secondes
    const xsT = (s) => (s.sorte === "tri" ? 1 : XS_T), SEUILS_V = [0, 0.02, 0.04, 0.96, 0.98, 1];
    // tapis : longueur 1 ; une caisse (longueur W_T) arrive à gauche chaque fois que le tapis a avancé de « ecart » ;
    // l'avant de la caisse k est à pos − k·ecart ; le capteur regarde le point XS_T ; au bout (1), la caisse tombe dans le bac
    const XS_T = 0.6, W_T = 0.08;
    const geoT = (s) => { const P = M.parametres(s.principal); return { d: clamp((Number(P.ecart) || 30) / 100, 0.12, 1), N: Math.max(0, Math.round(Number(P.caisses) || 0)) }; };
    function caisseDevant(s) {
      const G = geoT(s), u = s.pos - xsT(s); if (u < -1e-9) return false;
      const k = Math.floor((u + 1e-9) / G.d); if (G.N && k >= G.N) return false;
      return u - k * G.d <= W_T + 1e-9;
    }
    function compterT(s) {   // caisses vues par le capteur (leur avant l'a atteint), tombées dans le bac, sorties du magasin
      const G = geoT(s), nb = (u) => (u < -1e-9 ? 0 : Math.min(G.N || Infinity, Math.floor((u + 1e-9) / G.d) + 1));
      s.vues = nb(s.pos - xsT(s)); s.bac = nb(s.pos - 1 - W_T); s.entrees = nb(s.pos);
    }
    // seuils des capteurs, avec un peu d'hystérésis : un fin de course est actionné à 4 % du bout et relâché à 5 % ;
    // le capteur de niveau bas retombe sous 20 % (et remonte à 22 %), le capteur haut monte à 80 % (et retombe sous 78 %)
    const SEUILS_CH = [0, 0.04, 0.05, 0.95, 0.96, 1], SEUILS_CU = [0, 0.2, 0.22, 0.78, 0.8, 1], TAU_CH = 120;
    // le monte-charge du labo : les étages en 0 et 1 ; en face d'une porte à 3 % près ; les surcourses à 5 % au-delà ; les butées à 10 %
    const MC_FACE = 0.03, MC_SUR = [-0.05, 1.05], MC_BUTEE = [-0.1, 1.1];
    for (const s of systemes) {
      const P = M.parametres(s.principal), ch = s.sorte === "chariot", cu = s.sorte === "cuve", nom = `${NOM_PO[s.sorte]} ${s.ref}`;
      const lien = (r, quoi) => {
        r = String(r || "").trim(); if (!r) return null;
        const d = dev[r];
        if (!d) remarques.push({ niveau: "alerte", texte: `${nom} : aucun appareil ne porte le repère ${r} (${quoi}).`, refs: [s.ref] });
        return d || null;
      };
      const m = s.sorte === "four" || s.sorte === "salle" || s.sorte === "harmotris" ? null : s.sorte === "chaudiere" ? lien(P.pompe, "sa pompe alimentaire") : s.sorte === "silo" ? lien(P.vis, "le moteur de sa vis") : lien(P.moteur, cu || s.sorte === "surpresseur" ? "sa pompe" : "son moteur");
      s.mot = m && m.sorte === "moteur" ? m : null;
      if (m && !s.mot) remarques.push({ niveau: "alerte", texte: `${nom} : ${m.ref} n'est pas un moteur.`, refs: [s.ref] });
      const capt = (r, quoi) => {
        const d = lien(r, quoi); if (!d) return null;
        if (d.sorte !== "fdc" && d.sorte !== "capteur") { remarques.push({ niveau: "alerte", texte: `${nom} : ${d.ref} n'est ni un fin de course ni un capteur (${quoi}).`, refs: [s.ref] }); return null; }
        if (d.pilote && d.pilote !== s) remarques.push({ niveau: "alerte", texte: `${d.ref} est actionné par deux parties opératives.`, refs: [d.ref] });
        d.pilote = s; d.piloteRef = s.ref;
        return d;
      };
      const trans = (r, quoi) => {   // un transmetteur 4-20 mA : la partie opérative lui donne sa mesure
        const d = lien(r, quoi); if (!d) return null;
        if (d.sorte !== "transmetteur") { remarques.push({ niveau: "alerte", texte: `${nom} : ${d.ref} n'est pas un transmetteur 4-20 mA (${quoi}).`, refs: [s.ref] }); return null; }
        if (d.pilote && d.pilote !== s) remarques.push({ niveau: "alerte", texte: `${d.ref} mesure pour deux parties opératives.`, refs: [d.ref] });
        d.pilote = s; d.piloteRef = s.ref;
        return d;
      };
      if (ch) { s.cG = capt(P.gauche, "fin de course gauche"); s.cD = capt(P.droite, "fin de course droite"); }
      else if (cu) { s.cB = capt(P.bas, "niveau bas"); s.cH = capt(P.haut, "niveau haut"); s.tr = trans(P.transmetteur, "transmetteur de niveau"); }
      else if (s.sorte === "surpresseur") s.tr = trans(P.transmetteur, "transmetteur de pression");
      else if (s.sorte === "four") {
        const c = lien(P.chauffage, "sa résistance chauffante");
        s.chauf = c && c.sorte === "chauffage" ? c : null;
        if (c && !s.chauf) remarques.push({ niveau: "alerte", texte: `${nom} : ${c.ref} n'est pas une résistance chauffante.`, refs: [s.ref] });
        const so = lien(P.sonde, "sa sonde de température");
        s.so = so && so.sorte === "sonde" ? so : null;
        if (so && !s.so) remarques.push({ niveau: "alerte", texte: `${nom} : ${so.ref} n'est pas une sonde PT100.`, refs: [s.ref] });
        if (s.so) { if (s.so.pilote && s.so.pilote !== s) remarques.push({ niveau: "alerte", texte: `${s.so.ref} est dans deux fours.`, refs: [s.so.ref] }); s.so.pilote = s; s.so.piloteRef = s.ref; }
      }
      else if (s.sorte === "chaudiere") {   // le brûleur, les transmetteurs de pression et de niveau, la sonde (facultatifs)
        const b = lien(P.bruleur, "son brûleur");
        s.br = b && b.sorte === "bruleur" ? b : null;
        if (b && !s.br) remarques.push({ niveau: "alerte", texte: `${nom} : ${b.ref} n'est pas un brûleur.`, refs: [s.ref] });
        s.trP = trans(P.tpression, "transmetteur de pression"); s.trN = trans(P.tniveau, "transmetteur de niveau");
        const so = lien(P.sonde, "sa sonde de température");
        s.so = so && so.sorte === "sonde" ? so : null;
        if (so && !s.so) remarques.push({ niveau: "alerte", texte: `${nom} : ${so.ref} n'est pas une sonde PT100.`, refs: [s.ref] });
        if (s.so) { if (s.so.pilote && s.so.pilote !== s) remarques.push({ niveau: "alerte", texte: `${s.so.ref} mesure pour deux parties opératives.`, refs: [s.so.ref] }); s.so.pilote = s; s.so.piloteRef = s.ref; }
      }
      else if (s.sorte === "silo") {   // la vanne (électrovanne) et ses fins de course, la rotation de la vis, la remorque, la drêche en bas
        const v = lien(P.vanne, "l'électrovanne de sa vanne");
        s.ev = v && v.sorte === "electrovanne" ? v : null;
        if (v && !s.ev) remarques.push({ niveau: "alerte", texte: `${nom} : ${v.ref} n'est pas une électrovanne (la vanne du silo).`, refs: [s.ref] });
        s.cO = capt(P.ouverte, "vanne ouverte"); s.cF = capt(P.fermee, "vanne fermée"); s.cR = capt(P.rotation, "rotation de la vis");
        s.cRm = capt(P.remorque, "remorque présente"); s.cB = capt(P.bas, "drêche en bas du silo");
      }
      else if (s.sorte === "injection") {   // le compteur d'eau (son contact), la pompe doseuse
        const c = lien(P.compteur, "son compteur d'eau");
        s.cpt = c && c.sorte === "compteur" ? c : null;
        if (c && !s.cpt) remarques.push({ niveau: "alerte", texte: `${nom} : ${c.ref} n'est pas un compteur d'eau à émetteur d'impulsions.`, refs: [s.ref] });
        if (s.cpt) { if (s.cpt.pilote && s.cpt.pilote !== s) remarques.push({ niveau: "alerte", texte: `${s.cpt.ref} compte l'eau de deux parties opératives.`, refs: [s.cpt.ref] }); s.cpt.pilote = s; s.cpt.piloteRef = s.ref; }
        const pd = lien(P.pompe, "sa pompe doseuse");
        s.pd = pd && pd.sorte === "pompedos" ? pd : null;
        if (pd && !s.pd) remarques.push({ niveau: "alerte", texte: `${nom} : ${pd.ref} n'est pas une pompe doseuse.`, refs: [s.ref] });
        if (s.pd) s.pd.inj = s;
      }
      else if (s.sorte === "barriere") { s.cH = capt(P.haut, "barrière ouverte"); s.cB = capt(P.bas, "barrière fermée"); s.cA = capt(P.amont, "boucle amont"); s.cV = capt(P.aval, "boucle aval"); }
      else if (s.sorte === "montecharge") {
        s.cB = capt(P.bas, "cabine en bas"); s.cH = capt(P.haut, "cabine en haut"); s.cRB = capt(P.ralbas, "ralentissement en bas"); s.cRH = capt(P.ralhaut, "ralentissement en haut");
        s.cP = capt(P.porte, "porte fermée");
        // le monte-charge du labo (DEC Industrie) : une porte palière par étage (son contact : fermé porte fermée), le contact de
        // la porte de l'étage 1 actionné quand la cabine est en face, les deux surcourses (dans la ligne de sécurité), la porte de
        // la machinerie ; la cabine peut dépasser l'étage (jusqu'aux butées, à 10 % de la course) ; les capteurs de position
        // s'actionnent « avance » % avant l'étage (la boule sur le câble) : la rampe de décélération du variateur finit le trajet
        s.cP1 = capt(P.porte1, "porte de l'étage 1 fermée"); s.cP2 = capt(P.porte2, "porte de l'étage 2 fermée"); s.cV1 = capt(P.verrou1, "cabine en face de la porte de l'étage 1");
        s.cSB = capt(P.surbas, "surcourse en bas"); s.cSH = capt(P.surhaut, "surcourse en haut"); s.cM = capt(P.machinerie, "porte de la machinerie ouverte");
        s.labo = !!(String(P.porte1 || "").trim() || String(P.porte2 || "").trim());
        s.av = s.labo ? clamp((Number(P.avance) || 0) / 100, 0, 0.45) : 0;
        if (s.labo) s.seuilsMC = [...new Set([MC_BUTEE[0], MC_SUR[0], MC_SUR[0] + 0.01, -MC_FACE, MC_FACE, s.av, s.av + 0.01, 1 - s.av - 0.01, 1 - s.av, 1 - MC_FACE, 1 + MC_FACE, MC_SUR[1] - 0.01, MC_SUR[1], MC_BUTEE[1]])].sort((a, b) => a - b);
        const fr = lien(P.frein, "son frein");
        s.frein = fr && fr.sorte === "frein" ? fr : null;
        if (fr && !s.frein) remarques.push({ niveau: "alerte", texte: `${nom} : ${fr.ref} n'est pas un frein.`, refs: [s.ref] });
      } else if (s.sorte === "salle") {   // l'extraction (moteur deux vitesses), le soufflage, les résistances, les luminaires, le transmetteur, l'automate du pupitre
        const mo = (r, quoi, deux) => {
          const d = lien(r, quoi); if (!d) return null;
          if (d.sorte !== "moteur" || (deux && d.principal.type !== "moteur2v")) { remarques.push({ niveau: "alerte", texte: `${nom} : ${d.ref} n'est pas ${deux ? "un moteur deux vitesses" : "un moteur"} (${quoi}).`, refs: [s.ref] }); return null; }
          return d;
        };
        s.extr = mo(P.extraction, "son extraction", true); s.souf = mo(P.soufflage, "son soufflage", false);
        const liste = (txt, sorte, quoi, nomS) => String(txt || "").split(/[,;\s]+/).filter(Boolean).map((r) => {
          const d = lien(r, quoi); if (d && d.sorte !== sorte) { remarques.push({ niveau: "alerte", texte: `${nom} : ${d.ref} n'est pas ${nomS} (${quoi}).`, refs: [s.ref] }); return null; }
          return d;
        }).filter(Boolean);
        s.chauf = liste(P.chauffage, "chauffage", "son chauffage", "une résistance chauffante"); s.lum = liste(P.eclairage, "luminaire", "son éclairage", "un luminaire");
        s.baes = liste(P.baes, "baes", "son bloc de secours", "un BAES");
        s.tr = trans(P.transmetteur, "le transmetteur de sa sonde de température");
        const a = lien(P.automate, "l'automate de son pupitre opérateur");
        s.api = a && a.sorte === "automate" && tsxDe(a) ? a : null;
        if (a && !s.api) remarques.push({ niveau: "alerte", texte: `${nom} : ${a.ref} n'est pas un automate TSX 37 (modèle « tsx ») : le pupitre opérateur n'a pas où écrire ses réglages.`, refs: [s.ref] });
        if (s.api) s.api.salle = s;
      } else if (s.sorte === "harmotris") {   // la porte (son contact), les ventilateurs, les lampes halogènes (leur chaleur), le neutre mesuré
        const liste = (txt, sorte, quoi, nomS) => String(txt || "").split(/[,;\s]+/).filter(Boolean).map((r) => {
          const d = lien(r, quoi); if (d && d.sorte !== sorte) { remarques.push({ niveau: "alerte", texte: `${nom} : ${d.ref} n'est pas ${nomS} (${quoi}).`, refs: [s.ref] }); return null; }
          return d;
        }).filter(Boolean);
        s.cP = capt(P.porte, "le contact de sa porte");
        s.vents = liste(P.ventilateurs, "ventilateur", "sa ventilation", "un ventilateur");
        s.halos = liste(P.halogenes, "luminaire", "ses lampes halogènes", "un luminaire");
        const mN = lien(P.neutre, "le point de mesure de son neutre");
        s.mesN = mN && mN.sorte === "mesure" ? mN : null;
        if (mN && !s.mesN) remarques.push({ niveau: "alerte", texte: `${nom} : ${mN.ref} n'est pas un point de mesure (le neutre de son afficheur).`, refs: [s.ref] });
      } else if (s.sorte === "station" || s.sorte === "spbe") {
        s.mots = [P.pompe1, P.pompe2, P.pompe3].map((r, k) => {
          const d = lien(r, `la pompe P${k + 1}`); if (!d) return null;
          if (d.sorte !== "moteur") { remarques.push({ niveau: "alerte", texte: `${nom} : ${d.ref} n'est pas un moteur (pompe P${k + 1}).`, refs: [s.ref] }); return null; }
          return d;
        });
        if (s.sorte === "station") s.cN = [capt(P.tbas, "électrode très bas"), capt(P.bas, "électrode bas"), capt(P.haut, "électrode haut"), capt(P.thaut, "électrode très haut")];
        else s.fuite = !!(panne && panne.piece === s.principal.id && panne.sorte === "clapet");   // panne : le clapet C4 ne tient plus
      } else {
        s.cC = capt(P.capteur, "capteur des caisses"); compterT(s);
        if (s.sorte === "tri") {
          const v = lien(P.verin, "l'électrovanne du vérin");
          s.ev = v && v.sorte === "electrovanne" ? v : null;
          if (v && !s.ev) remarques.push({ niveau: "alerte", texte: `${nom} : ${v.ref} n'est pas une électrovanne (bobine du distributeur du vérin).`, refs: [s.ref] });
          s.cR = capt(P.rentre, "vérin rentré"); s.cS = capt(P.sorti, "vérin sorti");
          s.tombees = s.bac;
        }
      }
    }
    /* pressostats, interrupteurs de niveau, thermostats : la partie opérative dont ils suivent la grandeur (réglage « po » ; vide :
       la seule qui a cette grandeur). Sans partie opérative, on les actionne à la main. */
    const DONNE = { pression: /^(chaudiere|surpresseur)$/, niveau: /^(chaudiere|cuve|station|injection)$/, temperature: /^(chaudiere|four|harmotris)$/ };
    function valeurGrandeur(s, g) {   // bar, % du tube de niveau (de la cuve), °C
      if (!s) return null;
      if (g === "pression") return s.sorte === "chaudiere" || s.sorte === "surpresseur" ? s.pres : null;
      if (g === "niveau") return /^(chaudiere|cuve|station)$/.test(s.sorte) ? s.niv * 100 : s.sorte === "injection" ? s.bidon : null;   // injection : le bidon de produit
      if (g === "temperature") return s.sorte === "chaudiere" || s.sorte === "four" || s.sorte === "harmotris" ? s.temp : null;
      return null;
    }
    for (const d of grandeurs) {
      const g = GRANDEUR[d.sorte], P = M.parametres(d.principal), r = String(P.po || "").trim(), quoi = NOM_SORTE[d.sorte];
      d.grandeur = g;
      let s = null;
      if (r) {
        s = dev[r] || null;
        if (!s) remarques.push({ niveau: "alerte", texte: `${d.ref} (${quoi}) est monté sur ${r}, mais aucun appareil ne porte ce repère.`, refs: [d.ref] });
        else if (!DONNE[g].test(s.sorte)) { remarques.push({ niveau: "alerte", texte: `${d.ref} (${quoi}) est monté sur ${r}, qui n'a pas de ${g === "temperature" ? "température" : g} à mesurer.`, refs: [d.ref] }); s = null; }
      } else {
        const L = systemes.filter((x) => DONNE[g].test(x.sorte));
        if (L.length === 1) s = L[0];
        else if (L.length > 1) remarques.push({ niveau: "alerte", texte: `${d.ref} (${quoi}) : plusieurs parties opératives ont ${NOM_G[g]} (${L.map((x) => x.ref).join(", ")}). Choisis la sienne dans son réglage « Monté sur ».`, refs: [d.ref] });
      }
      if (s) { d.pilote = s; d.piloteRef = s.ref; }
    }
    /* relais de niveau (RM4) : la station SPBE-C dont ils lisent une électrode (réglage « po » ; vide : la seule station). Une panne
       peut avoir tourné le sélecteur de fonction (« fonction ») ou monté la sensibilité au maximum (« sensib ») : ça se voit sur le relais. */
    const rm4s = appareils.filter((d) => d.sorte === "rm4" && d.principal);
    for (const d of rm4s) {
      const P = M.parametres(d.principal), r = String(P.po || "").trim(), pf = panne && panne.piece === d.principal.id ? panne.sorte : null;
      let s = null;
      if (r) {
        s = dev[r] || null;
        if (!s) remarques.push({ niveau: "alerte", texte: `${d.ref} (relais de niveau) lit une électrode de ${r}, mais aucun appareil ne porte ce repère.`, refs: [d.ref] });
        else if (s.sorte !== "spbe") { remarques.push({ niveau: "alerte", texte: `${d.ref} (relais de niveau) : ${r} n'a pas d'électrodes (il faut la station de pompage SPBE-C).`, refs: [d.ref] }); s = null; }
      } else {
        const L = systemes.filter((x) => x.sorte === "spbe");
        if (L.length === 1) s = L[0];
        else if (L.length > 1) remarques.push({ niveau: "alerte", texte: `${d.ref} (relais de niveau) : plusieurs stations (${L.map((x) => x.ref).join(", ")}). Choisis la sienne dans son réglage « Station ».`, refs: [d.ref] });
      }
      d.po = s; d.poRef = s ? s.ref : null;
      d.elec = ELEC_SPBE[P.electrode] ? P.electrode : "bb";
      d.inverse = (P.fonction === "remplissage") !== (pf === "fonction");
      d.sensib = pf === "sensib" ? 100 : clamp(Number(P.sensib) || 10, 5, 100);
    }
    function appliquerCapteurs() {
      let change = false;
      const poser = (d, v) => { if (d && !!d.actionne !== v) { d.actionne = v; change = true; } };
      const E = 1e-9;
      for (const d of grandeurs) {   // actionné au seuil ; relâché sous seuil − écart ; limiteur (réarmement manuel) : il reste en défaut
        const s = d.pilote; if (!s || d.coince) continue;
        const v = valeurGrandeur(s, d.grandeur); if (v == null) continue;
        const P = M.parametres(d.principal), seuil = Number(P.seuil) || 0, ec = Math.max(1e-6, Number(P.ecart) || 0);
        let act = d.actionne ? v > seuil - ec + E : v >= seuil - E;
        if (P.rearm === "manuel") {
          const defaut = d.grandeur === "niveau" ? !act : act;   // le défaut : le manque d'eau, ou la grandeur trop haute
          if (defaut && !d.verrou) { d.verrou = true; log("alerte", `${d.ref} (${NOM_SORTE[d.sorte]} de sécurité, ${String(Number(P.seuil) || 0).replace(".", ",")} ${UNITE_G[d.grandeur]}) s'est verrouillé : ${d.grandeur === "niveau" ? "le niveau d'eau est trop bas" : d.grandeur === "pression" ? "la pression est trop haute" : "la température est trop haute"}. Il faudra le réarmer.`, { refs: [d.ref] }); }
          if (d.verrou) act = d.grandeur !== "niveau";
        }
        poser(d, act);
      }
      for (const s of systemes) {
        // au seuil même, le capteur bascule (le temps de l'événement tombe pile dessus)
        if (s.sorte === "chariot") {
          if (s.cG) poser(s.cG, s.cG.actionne ? s.pos < 0.05 - E : s.pos <= 0.04 + E);
          if (s.cD) poser(s.cD, s.cD.actionne ? s.pos > 0.95 + E : s.pos >= 0.96 - E);
        } else if (bande(s)) {
          if (s.cC) poser(s.cC, caisseDevant(s));
          if (s.sorte === "tri") {
            if (s.cR) poser(s.cR, s.cR.actionne ? s.r < 0.04 - E : s.r <= 0.02 + E);
            if (s.cS) poser(s.cS, s.cS.actionne ? s.r > 0.96 + E : s.r >= 0.98 - E);
          }
        } else if (s.sorte === "cuve") {
          if (s.cB) poser(s.cB, s.cB.actionne ? s.niv > 0.2 + E : s.niv >= 0.22 - E);
          if (s.cH) poser(s.cH, s.cH.actionne ? s.niv > 0.78 + E : s.niv >= 0.8 - E);
        } else if (s.sorte === "station") {   // une électrode est dans l'eau à 1 % au-dessus de son niveau, et en sort à 1 % dessous
          s.cN.forEach((c, k) => { if (c) poser(c, c.actionne ? s.niv > NIV_ST[k] - 0.01 + E : s.niv >= NIV_ST[k] + 0.01 - E); });
        } else if (s.sorte === "barriere") {
          if (s.cH) poser(s.cH, s.cH.actionne ? s.pos > 0.95 + E : s.pos >= 0.96 - E);
          if (s.cB) poser(s.cB, s.cB.actionne ? s.pos < 0.05 - E : s.pos <= 0.04 + E);
          if (s.cA) poser(s.cA, surZone(s, VOIE.amont[0], VOIE.amont[1]));
          if (s.cV) poser(s.cV, surZone(s, VOIE.aval[0], VOIE.aval[1]));
        } else if (s.sorte === "silo") {
          if (s.cO) poser(s.cO, s.cO.actionne ? s.r > 0.95 + E : s.r >= 0.96 - E);
          if (s.cF) poser(s.cF, s.cF.actionne ? s.r < 0.05 - E : s.r <= 0.04 + E);
          if (s.cR) poser(s.cR, s.tour - Math.floor(s.tour) < 0.5);
          if (s.cRm) poser(s.cRm, !!s.remorque);
          if (s.cB) poser(s.cB, s.cB.actionne ? s.niv > 0.08 + E : s.niv >= 0.1 - E);
        } else if (s.sorte === "injection") {
          if (s.cpt && !s.cpt.coince) {
            const per = clamp(Number(M.parametres(s.cpt.principal).litres) || 10, 0.1, 100000), r = (s.vol * 1000) % per, av = !!s.cpt.actionne;
            poser(s.cpt, r >= 0.7 * per - 1e-6);
            if (!av && s.cpt.actionne) s.imp++;
          }
        } else if (s.sorte === "harmotris") {   // le contact de porte : actionné porte ouverte
          if (s.cP) poser(s.cP, !!s.porte);
        } else if (s.sorte === "montecharge" && s.labo) {   // le monte-charge du labo
          const hAv = !!(s.cH && s.cH.actionne), bAv = !!(s.cB && s.cB.actionne), a = s.av;
          if (s.cB) poser(s.cB, s.cB.actionne ? s.pos < a + 0.01 - E : s.pos <= a + E);
          if (s.cH) poser(s.cH, s.cH.actionne ? s.pos > 1 - a - 0.01 + E : s.pos >= 1 - a - E);
          if (s.cP1) poser(s.cP1, s.porteOuverte !== 1);
          if (s.cP2) poser(s.cP2, s.porteOuverte !== 2);
          if (s.cV1) poser(s.cV1, Math.abs(s.pos) <= MC_FACE + E);
          if (s.cSB) poser(s.cSB, s.cSB.actionne ? s.pos < MC_SUR[0] + 0.01 - E : s.pos <= MC_SUR[0] + E);
          if (s.cSH) poser(s.cSH, s.cSH.actionne ? s.pos > MC_SUR[1] - 0.01 + E : s.pos >= MC_SUR[1] - E);
          if (s.cM) poser(s.cM, !!s.machOuverte);
          const sc = (s.cSB && s.cSB.actionne) ? -1 : (s.cSH && s.cSH.actionne) ? 1 : 0;
          if (sc && sc !== s.surcourse) { s.surcourses++; log("erreur", `Surcourse ${sc > 0 ? "en haut" : "en bas"} : la cabine du monte-charge ${s.ref} a dépassé l'étage ${sc > 0 ? 2 : 1}, ${(sc > 0 ? s.cSH : s.cSB).ref} ouvre la ligne de sécurité. Pour repartir, il faut ramener la cabine à la main (volant moteur, frein desserré par sa manette).`, { refs: [s.ref, (sc > 0 ? s.cSH : s.cSB).ref] }); }
          s.surcourse = sc;
          if (s.cH && !hAv && s.cH.actionne) arriveeCabine(s, "en haut");
          if (s.cB && !bAv && s.cB.actionne) arriveeCabine(s, "en bas");
        } else if (s.sorte === "montecharge") {
          const hAv = !!(s.cH && s.cH.actionne), bAv = !!(s.cB && s.cB.actionne);
          if (s.cB) poser(s.cB, s.cB.actionne ? s.pos < 0.05 - E : s.pos <= 0.04 + E);
          if (s.cH) poser(s.cH, s.cH.actionne ? s.pos > 0.95 + E : s.pos >= 0.96 - E);
          if (s.cRB) poser(s.cRB, s.cRB.actionne ? s.pos < 0.16 - E : s.pos <= 0.15 + E);
          if (s.cRH) poser(s.cRH, s.cRH.actionne ? s.pos > 0.84 + E : s.pos >= 0.85 - E);
          if (s.cP) poser(s.cP, !!s.porte);
          if (s.cH && !hAv && s.cH.actionne) arriveeCabine(s, "en haut");
          if (s.cB && !bAv && s.cB.actionne) arriveeCabine(s, "en bas");
        }
      }
      // relais de niveau : l'électrode est dans l'eau (à 1 % au-dessus de sa hauteur ; elle en sort à 1 % dessous) : 4 kΩ entre
      // elle et la masse ; sortie de l'eau, mouillée : 40 kΩ. Le relais voit de l'eau sous sa sensibilité.
      for (const d of rm4s) {
        const s = d.po; if (!s) continue;
        const [cuve, h] = ELEC_SPBE[d.elec], x = s[cuve] / SPBE[cuve];
        d.dans = d.dans ? x > h - 0.01 + E : x >= h + 0.01 - E;
        const voit = (d.dans ? SPBE.rEau : SPBE.rFilm) < d.sensib;
        if (voit !== d.eau) { d.eau = voit; change = true; }
      }
      return change;
    }
    const tourne = (m) => !!m && !m.grille && (m.etatM === "marche" || m.etatM === "surtension");
    const facteurVit = (m, maxi) => m.niveau * (m.var ? (maxi ? Math.max(Math.abs(m.var.fs), Math.abs(m.var.cible)) : Math.abs(m.var.fs)) / 50 : 1);
    const freinSerre = (s) => !!s.frein && !(s.frein.alim && !s.frein.grille);   // monte-charge : frein serré (pas alimenté)
    function vitCible(s, maxi) {   // chariot : fraction de la course par ms (+ : vers la droite)
      const m = s.mot, P = M.parametres(s.principal), D = clamp(Number(P.duree) || 4, 0.5, 120) * 1000;
      if (s.sorte === "montecharge" && s.frein) {   // frein serré : la cabine ne bouge pas ; desserré sans moteur : elle glisse vers le bas
        if (freinSerre(s)) return 0;
        if (!tourne(m)) return s.pos > (s.labo ? MC_BUTEE[0] : 0) + 1e-9 ? -1.5 / D : 0;
      }
      if (!tourne(m)) return 0;
      return (String(P.sens) === "2" ? -1 : 1) * (m.sens || 1) * facteurVit(m, maxi) / D;
    }
    const dureeCuve = (s) => clamp(Number(M.parametres(s.principal).duree) || 10, 1, 600) * 1000;
    function debitCuve(s, maxi) {   // cuve : niveau apporté par la pompe en une ms (elle ne pompe que dans le sens 1)
      const m = s.mot; if (!tourne(m) || m.bloque || m.sens !== 1) return 0;
      return facteurVit(m, maxi) / dureeCuve(s);
    }
    const dureeSt = (s) => clamp(Number(M.parametres(s.principal).duree) || 20, 1, 600) * 1000;
    const pompeSt = (m, maxi) => (tourne(m) && !m.bloque && m.sens === 1 ? facteurVit(m, maxi) : 0);
    const debitStation = (s, maxi) => s.mots.reduce((a, m, k) => a + POIDS_ST[k] * pompeSt(m, maxi), 0) / dureeSt(s);
    const consoSt = (s) => (4 * s.conso) / dureeSt(s);
    function integrerSystemes(dt) {
      for (const s of systemes) if (s.mot) { s.mot.bloque = false; s.mot.parFrein = false; }   // bloqué si au moins un chariot force contre une butée (ou un treuil contre son frein)
      for (const s of systemes) {
        if (bande(s)) {   // comme le chariot, sans butée : le tapis (moteur-frein) suit son moteur en 0,12 s
          const vt = vitCible(s, false), e = Math.exp(-dt / TAU_CH);
          s.pos += vt * dt + (s.vit - vt) * TAU_CH * (1 - e);
          s.vit = vt + (s.vit - vt) * e;
          if (s.sorte === "tri") {   // le vérin, puis les caisses qui tombent : le volet décide du bac
            const but = s.ev && s.ev.alim ? 1 : 0, v = 1 / (clamp(Number(M.parametres(s.principal).course) || 0.5, 0.1, 10) * 1000);
            if (!s.coince) s.r = s.r < but ? Math.min(but, s.r + v * dt) : Math.max(but, s.r - v * dt);
          }
          compterT(s);
          if (s.sorte === "tri") {
            for (; s.tombees < s.bac; s.tombees++) {
              if (s.r <= 0.2) s.bac1++;
              else if (s.r >= 0.8) s.bac2++;
              else { s.cote++; log("alerte", `Une caisse tombe à côté des bacs : le volet de ${s.ref} était entre les deux (le vérin bougeait encore).`, { refs: [s.ref] }); }
            }
            if (s.tombees > s.bac) s.tombees = s.bac;   // le tapis a reculé
          }
        } else if (s.sorte === "chariot") {
          const vt = vitCible(s, false), e = Math.exp(-dt / TAU_CH);
          let p = s.pos + vt * dt + (s.vit - vt) * TAU_CH * (1 - e);   // le chariot (moteur-frein) suit son moteur en 0,12 s
          s.vit = vt + (s.vit - vt) * e;
          if (p <= 0) { p = 0; if (s.vit < 0) s.vit = 0; }
          if (p >= 1) { p = 1; if (s.vit > 0) s.vit = 0; }
          s.pos = p;
          const pousse = p <= 1e-9 && vt < -1e-12 ? -1 : p >= 1 - 1e-9 && vt > 1e-12 ? 1 : 0;
          if (pousse && !s.butee) { s.butees++; log("alerte", `Le chariot ${s.ref} arrive en butée ${pousse > 0 ? "à droite" : "à gauche"} et ${s.mot.ref} force : il est bloqué et chauffe.`, { refs: [s.ref, s.mot.ref] }); }
          s.butee = pousse;
          if (s.mot && pousse) s.mot.bloque = true;
        } else if (s.sorte === "barriere") {
          avancerVoitures(s, dt);
          const vt = vitCible(s, false), e = Math.exp(-dt / TAU_CH);
          let p = s.pos + vt * dt + (s.vit - vt) * TAU_CH * (1 - e);   // la lisse suit son moteur (moteur-frein) en 0,12 s
          s.vit = vt + (s.vit - vt) * e;
          if (p <= 0) { p = 0; if (s.vit < 0) s.vit = 0; }
          if (p >= 1) { p = 1; if (s.vit > 0) s.vit = 0; }
          const sous = s.voitures.filter((v) => v.x > -VOIE.sous + 1e-9 && v.x - VOIE.long < VOIE.sous - 1e-9);
          s.surVoiture = false;
          if (sous.length && p <= VOIE.garde + 1e-9) {   // la lisse touche la voiture : elle reste sur son toit
            for (const v of sous) if (!v.choc) { v.choc = true; s.chocs++; log("erreur", `La barrière ${s.ref} touche une voiture ! La lisse ne doit pas descendre tant qu'une voiture est dessous : attends qu'elle ait quitté ${s.cV ? "la boucle aval " + s.cV.ref : "la boucle aval"}.`, { refs: [s.ref] }); }
            p = VOIE.garde; if (s.vit < 0) s.vit = 0; s.surVoiture = vt < -1e-12;
          }
          s.pos = p;
          for (const v of s.voitures) if (Math.abs(v.x - VOIE.arret) < 1e-9) { if (p < VOIE.passe) v.part = Infinity; else if (v.part === Infinity) v.part = t + dt + REAC_V; }
          const pousse = p <= 1e-9 && vt < -1e-12 ? -1 : p >= 1 - 1e-9 && vt > 1e-12 ? 1 : 0;
          if (pousse && !s.butee) { s.butees++; log("alerte", `La lisse de la barrière ${s.ref} arrive en butée ${pousse > 0 ? "en haut" : "en bas"} et ${s.mot.ref} force : il est bloqué et chauffe.`, { refs: [s.ref, s.mot.ref] }); }
          s.butee = pousse;
          if (s.mot && (pousse || s.surVoiture)) s.mot.bloque = true;
        } else if (s.sorte === "montecharge") {
          const vt = vitCible(s, false), e = Math.exp(-dt / TAU_CH), [lo, hi] = s.labo ? MC_BUTEE : [0, 1];   // le labo : elle peut dépasser l'étage
          let p = s.pos + vt * dt + (s.vit - vt) * TAU_CH * (1 - e);
          s.vit = vt + (s.vit - vt) * e;
          if (p <= lo) { p = lo; if (s.vit < 0) s.vit = 0; }
          if (p >= hi) { p = hi; if (s.vit > 0) s.vit = 0; }
          if (s.frein) {   // le frein du moteur de levage
            const m = s.mot, serre = freinSerre(s);
            if (serre && tourne(m)) {
              m.bloque = true; m.parFrein = true;
              if (!s.contreFrein) { s.contreFrein = true; s.forcages++; log("erreur", `${m.ref} tourne, mais le frein ${s.frein.ref} est serré (pas alimenté) : le moteur force contre le frein et chauffe. Le frein doit être alimenté (desserré) pendant que le moteur tourne.`, { refs: [m.ref, s.frein.ref] }); }
            } else s.contreFrein = false;
            const glisse = !serre && !tourne(m) && s.pos > lo + 1e-9;
            if (glisse && !s.glisse) { s.glissades++; log("erreur", `Danger : la cabine du monte-charge ${s.ref} glisse vers le bas ! Le frein ${s.frein.ref} est desserré (alimenté) alors que le moteur ne la retient pas. Il ne doit être alimenté que pendant que le moteur tourne.`, { refs: [s.ref, s.frein.ref] }); }
            if (s.glisse && p <= lo + 1e-9 && s.pos > lo + 1e-9) { s.chutes++; log("erreur", `La cabine du monte-charge ${s.ref} est retombée jusqu'en bas.`, { refs: [s.ref] }); }
            s.glisse = glisse && p > lo + 1e-9;
          }
          s.pos = p;
          const pousse = !tourne(s.mot) ? 0 : p <= lo + 1e-9 && vt < -1e-12 ? -1 : p >= hi - 1e-9 && vt > 1e-12 ? 1 : 0;   // une cabine qui glisse (moteur arrêté) ne force pas
          if (pousse && !s.butee) { s.butees++; log("alerte", `La cabine du monte-charge ${s.ref} arrive en butée ${pousse > 0 ? "en haut" : "en bas"} et ${s.mot.ref} force : il est bloqué et chauffe.`, { refs: [s.ref, s.mot.ref] }); }
          s.butee = pousse;
          if (s.mot && pousse) s.mot.bloque = true;
          // danger : le moteur reçoit l'ordre de tourner (contacteur fermé, ou ordre LI1/LI2 donné au variateur ; sa rampe de
          // décélération après l'ordre d'arrêt n'en est pas un) alors que la porte est ouverte
          const va = s.mot && s.mot.var, commande = !!s.mot && (va ? va.alim && va.ordre !== 0 : tourne(s.mot));
          if (commande && !s.porte && !s.danger) { s.danger = true; s.dangers++; log("erreur", `Danger : la cabine du monte-charge ${s.ref} bouge alors que la porte est ouverte ! Elle ne doit partir que porte fermée${s.cP ? " (" + s.cP.ref + " actionné)" : ""}.`, { refs: [s.ref] }); }
          if (!commande || s.porte) s.danger = false;
        } else if (s.sorte === "four") {
          // premier ordre : il tend vers depart + (tmax − depart) quand il chauffe (vers depart sinon), en duree secondes ; porte
          // ouverte : il perd trois fois plus vite (la température visée et la constante de temps divisées par 3). La chaleur arrive
          // à la sonde avec un retard (tvue).
          const P = M.parametres(s.principal), ta = clamp(Number(P.depart) || 20, -20, 60), tm = clamp(Number(P.tmax) || 300, ta + 10, 1500);
          const tau = clamp(Number(P.duree) || 60, 5, 3600) * 1000, ret = clamp(Number(P.retard) || 0, 0, 60) * 1000;
          s.chauffe = !!(s.chauf && s.chauf.alim && !s.chauf.grille);
          // la résistance et les parois ne chauffent l'air (et la sonde) qu'avec retard : la chaleur apportée suit l'alimentation de
          // la résistance avec la constante de temps « retard » (elle lisse aussi les impulsions du relais statique)
          s.hf += ((s.chauffe ? 1 : 0) - s.hf) * (1 - Math.exp(-dt / Math.max(1, ret)));
          const k = s.porte ? 3 : 1, cible = ta + ((tm - ta) * s.hf) / k;
          s.temp = cible + (s.temp - cible) * Math.exp((-dt * k) / tau);
          s.tvue = s.temp;
          suivre(s, s.temp, t + dt);
        } else if (s.sorte === "chaudiere") {
          integrerChaudiere(s, dt);
        } else if (s.sorte === "salle") {
          integrerSalle(s, dt);
        } else if (s.sorte === "harmotris") {
          integrerHarmotris(s, dt);
        } else if (s.sorte === "injection") {
          s.vol += (s.debit / 3600) * (dt / 1000);   // m³
        } else if (s.sorte === "silo") {
          integrerSilo(s, dt);
        } else if (s.sorte === "spbe") {
          integrerSpbe(s, dt);
        } else if (s.sorte === "surpresseur") {
          // pompe centrifuge : à la vitesse x (1 à 50 Hz), pression à débit nul pmax·x², débit x·√(1 − p / (pmax·x²)) (clapet
          // anti-retour : rien au-dessus) ; robinets : conso·√(p / pmax) ; le ballon : dp/dt = (débit pompe − robinets)·pmax / duree
          const P = M.parametres(s.principal), pm = clamp(Number(P.pmax) || 6, 1, 16), tau = clamp(Number(P.duree) || 2, 0.2, 60) * 1000, m = s.mot;
          const x = tourne(m) && !m.bloque && m.sens === 1 ? facteurVit(m, false) : 0;
          s.vitP = x; s.envers = tourne(m) && m.sens !== 1;
          for (let reste = dt; reste > 1e-9;) {
            const h = Math.min(reste, 20), pf = pm * x * x;
            const qp = pf > 1e-9 ? x * Math.sqrt(Math.max(0, 1 - s.pres / pf)) : 0, qc = s.conso * Math.sqrt(Math.max(0, s.pres) / pm);
            s.pres = clamp(s.pres + ((qp - qc) * pm * h) / tau, 0, pm);
            reste -= h;
          }
          suivre(s, s.pres, t + dt);
        } else if (s.sorte === "station") {
          const q = debitStation(s, false), c = consoSt(s);
          let n = s.niv + (q - c) * dt;
          if (n >= 1 - 1e-9) { n = 1; if (q > c && !s.deborde) { s.deborde = true; s.debords++; log("erreur", `La bâche de la station ${s.ref} déborde ! Les pompes auraient dû s'arrêter au niveau haut.`, { refs: [s.ref] }); } }
          else if (n < 0.97) s.deborde = false;
          if (n <= 1e-9) { n = 0; if (c > q && !s.vide) { s.vide = true; log("alerte", `La bâche de la station ${s.ref} est vide.`, { refs: [s.ref] }); } }
          else if (n > 0.02) s.vide = false;
          s.niv = n;
          const env = s.mots.filter((m) => tourne(m) && m.sens !== 1).map((m) => m.ref);
          s.envers = env.length ? env : false;
        } else {
          const q = debitCuve(s, false), c = s.conso / dureeCuve(s);
          let n = s.niv + (q - c) * dt;
          if (n >= 1 - 1e-9) { n = 1; if (q > c && !s.deborde) { s.deborde = true; s.debords++; log("erreur", `La cuve ${s.ref} déborde ! La pompe ${s.mot ? s.mot.ref + " " : ""}aurait dû s'arrêter au niveau haut.`, { refs: [s.ref] }); } }
          else if (n < 0.97) s.deborde = false;
          if (n <= 1e-9) { n = 0; if (c > q && !s.vide) { s.vide = true; log("alerte", `La cuve ${s.ref} est vide.`, { refs: [s.ref] }); } }
          else if (n > 0.02) s.vide = false;
          s.niv = n;
          s.envers = tourne(s.mot) && s.mot.sens !== 1;
          suivre(s, n * 100, t + dt);
        }
      }
      if (appliquerCapteurs()) sale = true;
    }
    /* la chaudière vapeur, par pas de 20 ms (températures en °C, temps en s) :
       - la flamme chauffe l'eau de B = 155 / duree °C par seconde (de 20 à 175 °C en « duree ») ; sa chaleur arrive en 1,5 s ;
       - au-dessus de 100 °C, l'usine prend la vapeur : conso × 1,2 B × √(p / 8) (à 8 bar, toute la vapeur demandée ; plein débit :
         1,2 fois ce que donne la flamme) ; la soupape, ouverte, en laisse partir 3 B ; les pertes : 0,002 × (T − 20) ;
       - la pompe alimentaire (sens 1, à sa vitesse) remplit le tube de niveau de 5 % par seconde, avec de l'eau de la bâche à 80 °C
         (le tube : un dixième de l'eau de la chaudière) ; la vapeur l'en vide de 1,5 % par seconde pour B ; la purge, de 8 % par seconde ;
       - la soupape s'ouvre à sa pression et se referme 0,5 bar plus bas ; sous 10 % de niveau, la flamme chauffe des tubes sans eau. */
    const NIV_DANGER = 0.1;
    /* silo à drêche : la vanne suit son électrovanne (course « course » s) ; la vis tourne avec son moteur (sens 1) : un tour en
       « tour » s à pleine vitesse, « kgtour » kg de drêche par tour, qui tombent dans la remorque (ou par terre). Vanne fermée (moins
       de la moitié ouverte), la vis pousse la drêche contre elle : elle force (le moteur est bloqué et chauffe). */
    /* la station SPBE-C : le débit d'une pompe (L/s), nominal si elle tourne dans le bon sens, 40 % à l'envers (une pompe centrifuge
       qui tourne à l'envers débite mal), rien à l'arrêt ; une pompe ne prend que l'eau qu'il y a */
    const debitSpbe = (m, k) => (tourne(m) && !m.bloque ? SPBE.q[k] * facteurVit(m, false) * (m.sens === 1 ? 1 : SPBE.envers) : 0);
    const spbeBouge = (s) => s.mots.some((m) => tourne(m)) || ((s.v1 || s.v2) && s.res > 1e-9) || (s.v3 && s.bassin > 1e-9) || (s.fuite && s.res / SPBE.res - s.bassin / SPBE.bassin > 1e-6);
    const NOMS_P = ["P1", "P2", "P3"];
    /* la salle de spectacle : la chaleur des résistances (le soufflage la porte dans la salle ; sans lui, elle reste sur les résistances,
       un quart seulement passe), du public et des luminaires ; les pertes par les murs et par l'air extrait (PV, GV : le débit suit la
       vitesse de l'extraction), proportionnelles à l'écart avec l'extérieur. L'automate relit la mesure dès qu'elle change d'un dixième. */
    const debitSalle = (w) => { const a = Math.abs(w || 0); return a <= 0.5 ? SALLE.pv * (a / 0.5) : SALLE.pv + ((SALLE.gv - SALLE.pv) * (a - 0.5)) / 0.5; };
    function integrerSalle(s, dt) {
      const k = dt / 1000, mx = s.extr, ms = s.souf;
      s.vitesse = mx && (mx.etatM === "marche" || Math.abs(mx.w) > 0.05) ? (Math.abs(mx.w) > 0.75 ? "gv" : Math.abs(mx.w) > 0.05 ? "pv" : "arret") : "arret";
      s.souffle = !!(ms && Math.abs(ms.w) > 0.3);
      const n = s.chauf.length, on = s.chauf.filter((d) => d.alim && !d.grille).length;
      s.chauffe = n ? on / n : 0;
      // les lampes : leur part de puissance (une lampe gradée chauffe moins) ; l'éclairement (lux) : une halogène gradée rougit, elle éclaire
      // moins que sa puissance
      s.lumN = s.lum.map((d) => (d.alim && !d.grille ? fracLum(d) : 0));
      s.lampes = s.lumN.reduce((a, f) => a + f, 0);
      const lx = Math.round(LUX.ambiant + s.lum.reduce((a, d, k) => { const f = s.lumN[k], Q = M.parametres(d.principal); if (!f) return a;
        return a + LUX.parW * Math.max(1, Number(Q.watts) || 36) * Math.max(1, Number(Q.nb) || 1) * (d.grad ? Math.pow(f, 1.4) : f); }, 0));
      s.lux = lx;
      s.sansAir = s.chauffe > 0 && !s.souffle && !(ms && ms.etatM === "marche");   // le soufflage qui démarre (alimenté) compte : l'air arrive
      if (s.sansAir && !s.sansAirDit) { s.sansAirDit = true; log("alerte", `${s.ref} : les résistances du chauffage chauffent sans soufflage. La chaleur reste sur elles : elles risquent de griller. Le soufflage doit tourner avec le chauffage.`, { refs: [s.ref] }); }
      if (!s.sansAir) s.sansAirDit = false;
      const apport = SALLE.chauffe * s.chauffe * (s.souffle ? 1 : 0.25) + SALLE.public * (s.public / SALLE.places) + SALLE.lampe * s.lampes;
      const pertes = (SALLE.murs + debitSalle(mx && mx.w)) * (s.temp - s.ext);
      const avant = Math.round(s.temp * 10);
      s.temp = clamp(s.temp + (apport - pertes) * k, -20, 60);
      s.pic = Math.max(s.pic, s.temp); s.creux = Math.min(s.creux, s.temp);
      if (Math.round(s.temp * 10) !== avant) sale = true;   // la mesure a changé d'un dixième de degré : l'automate la relit
    }
    /* le banc Harmotris : les lampes halogènes chauffent le coffret (leur puissance, gradateur compris) ; ses parois et ses
       ventilateurs en marche le refroidissent ; le thermostat de surveillance (60 °C) suit cette température. Le conducteur neutre
       s'échauffe comme le carré de son courant (les harmoniques de rang 3 s'y ajoutent) : l'afficheur « température du neutre ». */
    function integrerHarmotris(s, dt) {
      const ta = clamp(Number(M.parametres(s.principal).ambiante) || 25, 0, 45);
      let q = 0;
      for (const d of s.halos) if (d.alim && !d.grille) q += Math.max(0, Number(M.parametres(d.principal).watts) || 0) * Math.max(1, Number(M.parametres(d.principal).nb) || 1) * fracLum(d);
      const nv = s.vents.filter((d) => d.alim && !d.grille).length, gt = HARMO_TH.g0 + HARMO_TH.gv * nv;
      s.chaleur = q; s.ventiles = nv;
      s.temp = clamp(s.temp + ((q - gt * (s.temp - ta)) / HARMO_TH.C) * (dt / 1000), -10, 150);
      const H = s.mesN ? calculerHarmo() : null, pN = H && H.points[s.mesN.ref];
      s.iN = pN && pN.iN != null ? pN.iN : 0;
      s.tN += (ta + HARMO_TH.kn * s.iN * s.iN - s.tN) * (1 - Math.exp(-dt / HARMO_TH.tauN));
      const chaud = s.temp >= 55;
      if (chaud && !s.chaudDit) log("alerte", `Il fait ${Math.round(s.temp)} °C dans le coffret ${s.ref} : ${nv ? "la ventilation ne suffit plus" : "les ventilateurs ne tournent pas"}. Le thermostat de surveillance va couper.`, { refs: [s.ref] });
      s.chaudDit = chaud || (s.chaudDit && s.temp > 50);
    }
    function integrerSpbe(s, dt) {
      const h = dt / 1000, q = s.mots.map((m, k) => debitSpbe(m, k));
      const x1 = Math.min(q[0] * h, s.puits); s.puits -= x1; s.bassin += x1;                 // P1 : du puits au bassin de reprise
      const q23 = q[1] + q[2], x23 = Math.min(q23 * h, s.bassin); s.bassin -= x23; s.res += x23;   // P2, P3 : du bassin au réservoir
      const xc = Math.min(((s.v1 ? 1 : 0) + (s.v2 ? 1 : 0)) * SPBE.vanne * h, s.res); s.res -= xc; s.puits += xc;   // V1, V2 : la consommation
      const xv = Math.min((s.v3 ? SPBE.v3 : 0) * h, s.bassin); s.bassin -= xv; s.puits += xv;   // V3 : la vidange du bassin
      if (s.fuite && q23 <= 0) {   // le clapet C4 ne tient plus : le réservoir se vide dans le bassin par P2 et P3 (siphon), jusqu'à ce que les
        const dh = s.res / SPBE.res - s.bassin / SPBE.bassin;   // deux niveaux soient pareils (les deux cuves sont à la même hauteur)
        if (dh > 1e-6) { const xf = Math.min(SPBE.fuite * h, s.res, (dh * SPBE.res) / 2); s.res -= xf; s.bassin += xf; }
      }
      if (s.res > SPBE.res) { s.bassin += s.res - SPBE.res; s.res = SPBE.res; }   // le trop-plein du réservoir déverse dans le bassin
      if (s.bassin > SPBE.bassin) {
        s.sol += s.bassin - SPBE.bassin; s.bassin = SPBE.bassin;
        if (!s.deborde) { s.deborde = true; s.debords++; log("erreur", `Le bassin de reprise de ${s.ref} déborde : l'eau coule par terre ! P1 doit s'arrêter quand l'eau touche l'électrode haut du bassin.`, { refs: [s.ref] }); }
      } else if (s.bassin < 0.97 * SPBE.bassin) s.deborde = false;
      if (s.puits > SPBE.puits) { s.sol += s.puits - SPBE.puits; s.puits = SPBE.puits; }
      const src = [s.puits, s.bassin, s.bassin];   // une pompe qui tourne sans eau se désamorce (bruit anormal) ; une pompe à l'envers débite mal
      s.mots.forEach((m, k) => {
        const sec = tourne(m) && !m.bloque && src[k] <= 0.01;
        if (sec && !s.aSec[k]) log("alerte", `La pompe ${NOMS_P[k]} (${m.ref}) tourne à sec : ${k ? "le bassin de reprise" : "le puits"} est vide. Elle fait un bruit anormal : il faut l'arrêter.`, { refs: [s.ref, m.ref] });
        s.aSec[k] = sec;
        const env = tourne(m) && m.sens !== 1;
        if (env && !s.enversDit[k]) log("alerte", `La pompe ${NOMS_P[k]} (${m.ref}) tourne à l'envers : elle débite très mal. Deux phases sont croisées au bornier.`, { refs: [s.ref, m.ref] });
        s.enversDit[k] = env;
      });
      s.envers = s.mots.some((m) => tourne(m) && m.sens !== 1);
    }
    function integrerSilo(s, dt) {
      const P = M.parametres(s.principal), crs = clamp(Number(P.course) || 2, 0.2, 30) * 1000, but = s.ev && s.ev.alim && !s.ev.grille ? 1 : 0;
      s.r = s.r < but ? Math.min(but, s.r + dt / crs) : Math.max(but, s.r - dt / crs);
      const m = s.mot, marche = tourne(m) && m.sens === 1;
      s.force = marche && s.r < 0.5 && s.niv > 1e-6;
      if (s.force) { m.bloque = true; if (!s.forceAvant) { s.bourrages++; log("alerte", `La vis de ${s.ref} pousse la drêche contre la vanne fermée : elle force (bourrage), le moteur ${m.ref} chauffe. Il faut ouvrir la vanne avant de lancer la vis.`, { refs: [s.ref, m.ref] }); } }
      s.forceAvant = s.force;
      const v = marche && !m.bloque ? facteurVit(m, false) / (clamp(Number(P.tour) || 1, 0.2, 10) * 1000) : 0;   // tours par ms
      if (v <= 0) return;
      const dto = v * dt; s.tour += dto;
      const kg = Math.min(dto * clamp(Number(P.kgtour) || 20, 1, 1000), s.niv * SILO_KG);
      if (kg <= 0) { if (!s.videDit) { s.videDit = true; log("info", `Le silo ${s.ref} est vide : la vis tourne à vide.`, { refs: [s.ref] }); } return; }
      s.niv = Math.max(0, s.niv - kg / SILO_KG);
      if (s.remorque) {
        s.charge += kg;
        if (s.charge > REMORQUE_KG && !s.deborde) { s.deborde = true; log("alerte", `La remorque sous ${s.ref} déborde (plus de ${REMORQUE_KG} kg) : la drêche tombe par terre.`, { refs: [s.ref] }); }
        if (s.charge > REMORQUE_KG) { s.parTerre += s.charge - REMORQUE_KG; s.charge = REMORQUE_KG; }
      } else {
        s.parTerre += kg;
        if (!s.tombe) { s.tombe = true; log("alerte", `Pas de remorque sous la vanne de ${s.ref} : la drêche tombe par terre !`, { refs: [s.ref] }); }
      }
    }
    function integrerChaudiere(s, dt) {
      const P = M.parametres(s.principal), B = 155 / clamp(Number(P.duree) || 60, 10, 3600), ps = clamp(Number(P.soupape) || 10, 0.5, 40);
      const fl = !!(s.br && flammeDe(s.br)), m = s.mot, q = tourne(m) && !m.bloque && m.sens === 1 ? facteurVit(m, false) : 0;
      s.chauffe = fl; s.alimente = q > 0; s.envers = !!m && tourne(m) && m.sens !== 1;
      for (let reste = dt; reste > 1e-9;) {
        const h = Math.min(reste, 20), hs = h / 1000;
        s.hf += ((fl ? 1 : 0) - s.hf) * (1 - Math.exp(-h / 1500));
        const p = presSat(s.temp);
        if (s.soupape) { if (p < ps - 0.5) s.soupape = false; }
        else if (p >= ps - 1e-9) { s.soupape = true; s.soupapes++; log("erreur", `La soupape de sécurité de la chaudière ${s.ref} s'ouvre : la pression a atteint ${nf1(p)} bar. Le pressostat de sécurité aurait dû couper le brûleur avant.`, { refs: [s.ref] }); }
        const vap = s.conso * 1.2 * Math.sqrt(Math.max(0, Math.min(1.5, p / 8))), sou = s.soupape ? 3 : 0;
        s.temp += hs * (B * (s.hf - vap - sou) - 0.002 * (s.temp - 20) + 0.005 * q * (80 - s.temp));
        if (s.temp < 20 && !fl) s.temp = Math.max(s.temp, 15);
        s.niv += hs * (0.05 * q - 0.015 * (vap + sou) * (B / (155 / 60)) - (s.purge ? 0.08 : 0));
        if (s.niv < 0) s.niv = 0; else if (s.niv > 1.15) s.niv = 1.15;
        reste -= h;
      }
      s.pres = presSat(s.temp); s.tvue = s.temp;
      const sec = fl && s.niv < NIV_DANGER;
      if (sec && !s.asec) { s.asecs++; log("erreur", `DANGER : le brûleur ${s.br.ref} chauffe la chaudière ${s.ref} sans eau (niveau ${Math.round(s.niv * 100)} %) : les tubes rougissent, la chaudière peut exploser. Les sécurités de niveau très bas doivent couper le brûleur avant.`, { refs: [s.ref, s.br.ref] }); }
      s.asec = sec;
      const noye = s.niv > 0.97;
      if (noye && !s.noye) log("alerte", `La chaudière ${s.ref} est trop pleine (niveau ${Math.round(s.niv * 100)} %) : la vapeur emporte de l'eau vers l'usine (primage). La pompe alimentaire aurait dû s'arrêter.`, { refs: [s.ref] });
      s.noye = noye;
      s.nPic = Math.max(s.nPic, s.niv * 100); s.nCreux = Math.min(s.nCreux, s.niv * 100);
      suivre(s, s.pres, t + dt);
    }
    // une grandeur régulée (pression en bar, niveau en %) : la plus haute et la plus basse depuis l'action « mesurer », et
    // son écart sur les 3 dernières secondes (stable ou non)
    function suivre(s, v, tf) {
      s.pic = Math.max(s.pic, v); s.creux = Math.min(s.creux, v);
      const cu = s.sorte === "cuve", fen = s.sorte === "four" ? 10000 : 3000;   // le four : sur 10 s (il est lent)
      s.hist.push([tf, cu ? v / 100 : v]); while (s.hist.length > 2 && s.hist[0][0] < tf - fen) s.hist.shift();
      let a = Infinity, b = -Infinity; for (const q of s.hist) { if (q[1] < a) a = q[1]; if (q[1] > b) b = q[1]; }
      s.ecart = s.hist.length ? (b - a) * (cu ? 100 : 1) : 0;
      suivrePerf(s, v, tf);
    }
    /* les performances d'une régulation (1er décembre). Un « échelon » commence quand la régulation démarre ou que sa consigne
       change ; une « perturbation » quand la porte du four s'ouvre ou se ferme, ou que les robinets (la vidange) changent (une
       deuxième perturbation avant que la mesure soit stable continue la même). On garde la réponse (un point par pas, 50 ms au
       plus) ; quand elle est stable (elle a bougé de moins de 1 % de la variation sur les derniers 40 % du temps écoulé, au
       moins 2 s pour le surpresseur, 8 s sinon), on calcule : la valeur finale (la moyenne sur ces secondes),
       l'erreur statique (consigne − valeur finale), le dépassement (au-delà de la valeur finale, en % de la variation), le
       temps de réponse à 5 % (depuis le début, jusqu'à ce que la mesure reste à moins de 5 % de la variation de sa valeur
       finale) ; pour une perturbation : l'écart le plus grand avec la valeur d'avant, et le temps de retour (à 5 % de cet écart).
       Une fois stable, les mesures se précisent ensuite (la valeur finale est toujours la moyenne des dernières secondes). */
    const TOL_PERF = { four: 0.3, surpresseur: 0.01, cuve: 0.3 }, FEN_PERF = { surpresseur: 2000 };
    function regulationDe(s) {   // la régulation qui tient cette grandeur : { actif, c : la consigne, dans l'unité de la grandeur }
      if (s.sorte === "four") {
        const d = regulateurs.find((r) => r.sonde && r.sonde.pilote === s);
        if (!d) return null;
        const Q = M.parametres(d.principal), en = !!(d.alim && !d.grille);
        return { actif: en && Q.mode !== "manu", manu: en && Q.mode === "manu", c: Number(Q.sp) || 0, u: d.u || 0, ref: d.ref };
      }
      if (s.sorte !== "surpresseur" && s.sorte !== "cuve") return null;
      // le variateur en PID qui lit le transmetteur de cette partie opérative (sinon, celui de sa pompe)
      const d = variateurs.find((v) => v.tr && v.tr.pilote === s && M.parametres(v.principal).ref === "pid") || (s.mot && s.mot.var);
      if (!d || d.sorte !== "variateur" || M.parametres(d.principal).ref !== "pid") return null;
      const sp = clamp(Number(M.parametres(d.principal).rpi) || 0, 0, 100), tr = d.tr && d.tr.pilote === s ? d.tr : s.tr;
      const c = s.sorte === "cuve" ? sp : (sp * clamp(Number(tr ? M.parametres(tr.principal).etendue : 10) || 10, 0.1, 1000)) / 100;
      const en = !!(d.alim && !d.defaut && !d.grille && d.ordre !== 0 && d.origine === "PID"), manu = M.parametres(d.principal).mode === "manu";
      return { actif: en && !manu, manu: en && manu, c, u: d.pidU || 0, ref: d.ref };
    }
    function suivrePerf(s, v, tf) {
      const R = regulationDe(s), sig = s.sorte === "four" ? (s.porte ? "o" : "f") : String(Math.round((s.conso || 0) * 1000)), av = s.reg;
      if (R && R.manu) {   // manuel : la réponse en boucle ouverte, à chaque changement de la sortie imposée
        let p = s.perf;
        if (!av || !av.manu || Math.abs(R.u - av.u) > 1e-9) p = s.perf = { sorte: "bo", t0: tf, y0: v, u0: av ? av.u : 0, u1: R.u, c: R.c, reg: R.ref, n: 1, H: [], max: v, tMax: tf, min: v, tMin: tf, dev: 0, devS: 0, tDev: tf, fini: false, arret: null, calc: tf };
        s.reg = { actif: false, manu: true, c: R.c, u: R.u, sig };
        noterPerf(p, v, tf); if (tf - p.calc >= 250) calculerPerf(s, p, tf);
        return;
      }
      if (!R || !R.actif) { if (s.perf && s.perf.arret == null) s.perf.arret = tf; s.reg = { actif: false, c: R ? R.c : null, u: R ? R.u : 0, sig }; return; }
      const quoi = !av || !av.actif || Math.abs(R.c - av.c) > 1e-9 ? "echelon" : sig !== av.sig ? "perturbation" : null;
      s.reg = { actif: true, c: R.c, u: R.u, sig };
      let p = s.perf;
      if (quoi === "perturbation" && p && p.sorte === "perturbation" && !p.fini && p.arret == null) p.n++;
      else if (quoi) p = s.perf = { sorte: quoi, t0: tf, y0: v, c: R.c, c0: av && av.actif ? av.c : null, reg: R.ref, n: 1, H: [], max: v, tMax: tf, min: v, tMin: tf, dev: 0, devS: 0, tDev: tf, fini: false, arret: null, calc: tf };
      if (!p || p.arret != null) return;
      p.c = R.c;
      noterPerf(p, v, tf);
      if (tf - p.calc >= 250) calculerPerf(s, p, tf);
    }
    function noterPerf(p, v, tf) {   // un point de la réponse, le plus haut, le plus bas, l'écart le plus grand avec le départ
      const H = p.H, der = H[H.length - 1];
      if (der && tf - der[0] < 1) der[1] = v; else H.push([tf, v]);
      if (H.length > 12000) p.H = H.filter((q, k) => k % 2 === 0 || k === H.length - 1);
      if (v > p.max) { p.max = v; p.tMax = tf; }
      if (v < p.min) { p.min = v; p.tMin = tf; }
      if (Math.abs(v - p.y0) > p.dev) { p.dev = Math.abs(v - p.y0); p.devS = v - p.y0; p.tDev = tf; }
    }
    function calculerPerf(s, p, tf) {
      p.calc = tf;
      const H = p.H, n = H.length, f0 = FEN_PERF[s.sorte] || 8000, el = tf - p.t0, W = Math.max(f0, 0.4 * el);
      if (n < 3 || el < 2 * f0) return;
      let a = Infinity, b = -Infinity, som = 0, m = 0;
      for (let k = n - 1; k >= 0 && H[k][0] >= tf - W; k--) { const y = H[k][1]; if (y < a) a = y; if (y > b) b = y; som += y; m++; }
      if (m < 3) return;
      const yInf = som / m, ech = p.sorte === "echelon", amp = ech ? yInf - p.y0 : p.devS, tolA = TOL_PERF[s.sorte] || 0.01;
      if (p.sorte === "bo") {   // boucle ouverte : stable, puis le gain statique K et le modèle de Broïda (t28, t40 → τ, T)
        // (pas de dépassement en boucle ouverte : il suffit que la courbe ne bouge presque plus sur les dernières secondes, 10 % du
        // temps écoulé, au moins deux fois la fenêtre de base ; la valeur finale se précise ensuite)
        let a2 = Infinity, b2 = -Infinity, s2 = 0, m2 = 0;
        for (let k = n - 1; k >= 0 && H[k][0] >= tf - Math.max(2 * f0, 0.1 * el); k--) { const y = H[k][1]; if (y < a2) a2 = y; if (y > b2) b2 = y; s2 += y; m2++; }
        if (m2 < 3 || (!p.fini && b2 - a2 > Math.max(0.01 * Math.abs(s2 / m2 - p.y0), tolA))) return;
        p.fini = true; p.yInf = s2 / m2;   // la valeur finale : la moyenne des dernières secondes (elle se précise ensuite)
        const du = p.u1 - p.u0, dy = p.yInf - p.y0;
        p.sans = Math.abs(du) < 0.5 || Math.abs(dy) < tolA;
        if (p.sans) return;
        p.K = dy / du;
        const passe = (fr) => { const yc = p.y0 + fr * dy; for (let k = 1; k < n; k++) { const [ta, ya] = H[k - 1], [tb, yb] = H[k]; if ((ya - yc) * (yb - yc) <= 0 && ya !== yb) return ta + ((tb - ta) * (yc - ya)) / (yb - ya) - p.t0; } return null; };
        p.t28 = passe(0.28); p.t40 = passe(0.4); p.t63 = passe(0.632);
        if (p.t28 != null && p.t40 != null) { p.tau = 5.5 * (p.t40 - p.t28); p.T = Math.max(0, 2.8 * p.t28 - 1.8 * p.t40); }
        return;
      }
      if (!p.fini && b - a > Math.max(0.01 * Math.abs(ech ? p.c - p.y0 : amp), tolA)) return;
      p.fini = true; p.yInf = yInf; p.eps = p.c - yInf;   // stable une fois : les mesures, qui se précisent ensuite
      p.sans = Math.abs(amp) < tolA;   // pas de vraie variation (déjà à la consigne, ou perturbation sans effet)
      if (p.sans) { p.tr = 0; p.dep = 0; return; }
      const bande = 0.05 * Math.abs(ech ? amp : p.devS);
      let kd = -1; for (let k = n - 1; k >= 0; k--) if (Math.abs(H[k][1] - yInf) > bande) { kd = k; break; }
      p.tr = kd < 0 ? 0 : (kd + 1 < n ? H[kd + 1][0] : tf) - p.t0;
      if (ech) { const haut = amp >= 0; p.dep = Math.max(0, (((haut ? p.max : p.min) - yInf) / amp) * 100); p.yExt = haut ? p.max : p.min; p.tExt = haut ? p.tMax : p.tMin; }
      else { p.yExt = p.y0 + p.devS; p.tExt = p.tDev; }
    }
    function resumePerf(s) {   // ce que la page lit (sans la courbe)
      const p = s.perf; if (!p) return null;
      if (p.sorte === "bo") return { sorte: "bo", t0: p.t0, y0: p.y0, u0: p.u0, u1: p.u1, c: p.c, reg: p.reg, fini: !!p.fini, sans: !!(p.fini && p.sans), arret: null,
        yInf: p.fini ? p.yInf : null, K: p.fini && !p.sans ? p.K : null, t28: p.fini ? p.t28 : null, t40: p.fini ? p.t40 : null, t63: p.fini ? p.t63 : null,
        tau: p.fini ? p.tau : null, T: p.fini ? p.T : null, unite: s.sorte === "four" ? "°C" : s.sorte === "cuve" ? "%" : "bar" };
      return { sorte: p.sorte, t0: p.t0, y0: p.y0, c: p.c, c0: p.c0, reg: p.reg, n: p.n, arret: p.arret, fini: !!p.fini, sans: !!(p.fini && p.sans),
        yInf: p.fini ? p.yInf : null, eps: p.fini ? p.eps : null, tr: p.fini ? p.tr : null, dep: p.fini && p.sorte === "echelon" ? p.dep : null,
        ecart: p.sorte === "perturbation" ? p.devS : null, yExt: p.fini ? p.yExt : null, tExt: p.fini ? p.tExt : null,
        unite: s.sorte === "four" ? "°C" : s.sorte === "cuve" ? "%" : "bar" };
    }
    function prochainSysteme(s) {
      if (s.sorte === "surpresseur" || s.sorte === "four" || s.sorte === "chaudiere" || s.sorte === "injection" || s.sorte === "silo" || s.sorte === "spbe" || s.sorte === "salle" || s.sorte === "harmotris") return Infinity;   // continu : avancer() va par petits pas (continu())
      if (bande(s)) {   // le prochain bord de caisse devant le capteur, dans un sens ou dans l'autre ; et la course du vérin
        let te = Infinity;
        const vt = vitCible(s, true), vm = Math.max(Math.abs(s.vit), Math.abs(vt));
        if (vm >= 1e-12) {
          const G = geoT(s), u = s.pos - xsT(s);
          let dist = Infinity;
          if (u < 0) dist = -u;
          else {
            const k = Math.floor(u / G.d), r = u - k * G.d;
            if (!(G.N && k >= G.N)) { const devant = r <= W_T; dist = Math.min(devant ? W_T - r : G.d - r, devant ? r : r - W_T); }
          }
          if (dist < Infinity) te = t + Math.max(dist / vm, 0.5);
        }
        if (s.sorte === "tri" && !s.coince) {
          const but = s.ev && s.ev.alim ? 1 : 0;
          if (Math.abs(but - s.r) > 1e-9) {
            const v = 1 / (clamp(Number(M.parametres(s.principal).course) || 0.5, 0.1, 10) * 1000);
            let d = Infinity; for (const y of SEUILS_V) if ((y - s.r) * (but - s.r) > 0 && Math.abs(y - s.r) > 1e-7) d = Math.min(d, Math.abs(y - s.r));
            if (d < Infinity) te = Math.min(te, t + Math.max(d / v, 0.5));
          }
        }
        return te;
      }
      if (s.sorte === "barriere") return prochainBarriere(s);
      let x, vm, seuils;
      if (s.sorte === "chariot" || s.sorte === "montecharge") {
        x = s.pos; seuils = s.sorte === "chariot" ? SEUILS_CH : s.seuilsMC || SEUILS_MC;
        const vt = vitCible(s, true);
        if (s.butee && Math.sign(vt) === s.butee && Math.abs(s.vit) < 1e-12) return Infinity;   // il pousse contre la butée : il ne bouge plus
        vm = Math.max(Math.abs(s.vit), Math.abs(vt));
      } else {
        const st = s.sorte === "station";
        x = s.niv; seuils = st ? SEUILS_ST : SEUILS_CU;
        const c = st ? consoSt(s) : s.conso / dureeCuve(s), q0 = st ? debitStation(s, false) : debitCuve(s, false), q1 = st ? debitStation(s, true) : debitCuve(s, true);
        if ((x >= 1 - 1e-9 && q1 >= c) || (x <= 1e-9 && c >= q1)) return Infinity;   // pleine qui déborde, ou vide
        vm = Math.max(Math.abs(q0 - c), Math.abs(q1 - c));
      }
      if (vm < 1e-12) return Infinity;
      let d = Infinity;
      for (const y of seuils) { const dd = Math.abs(y - x); if (dd > 1e-7) d = Math.min(d, dd); }
      return d === Infinity ? Infinity : t + Math.max(d / vm, 0.5);
    }
    const SEUILS_MC = [0, 0.04, 0.05, 0.15, 0.16, 0.84, 0.85, 0.95, 0.96, 1], SEUILS_ST = [0, 0.09, 0.11, 0.29, 0.31, 0.69, 0.71, 0.89, 0.91, 1];
    const SEUILS_BA = [0, 0.04, 0.05, VOIE.garde, VOIE.passe, 0.95, 0.96, 1];
    function prochainBarriere(s) {
      let te = Infinity;
      const vt = vitCible(s, true), bloquee = (s.butee && Math.sign(vt) === s.butee) || (s.surVoiture && vt < 0);
      if (!(bloquee && Math.abs(s.vit) < 1e-12)) {   // la lisse : son prochain seuil
        const vm = Math.max(Math.abs(s.vit), Math.abs(vt));
        if (vm >= 1e-12) { let d = Infinity; for (const y of SEUILS_BA) { const dd = Math.abs(y - s.pos); if (dd > 1e-7) d = Math.min(d, dd); } if (d < Infinity) te = t + Math.max(d / vm, 0.5); }
      }
      s.voitures.forEach((v, k) => {   // les voitures qui roulent : le prochain bord de zone (avant ou arrière), ou là où elles s'arrêtent
        if (v.part > t + 1e-6 && v.part < Infinity) te = Math.min(te, v.part);   // le conducteur va démarrer
        const L = limiteVoiture(s, k); if (v.x >= L - 1e-9) return;
        let d = L - v.x;
        for (const b of BORDS_VOIE) { const d1 = b - v.x, d2 = b - (v.x - VOIE.long); if (d1 > 1e-7) d = Math.min(d, d1); if (d2 > 1e-7) d = Math.min(d, d2); }
        if (d < Infinity) te = Math.min(te, t + Math.max(d / VOIE.vit, 0.5));
      });
      return te;
    }
    appliquerCapteurs();

    /* ----- moteurs ----- */
    const phaseDe = (p) => { const i = info(p); return i && i.chaud && (i.net === "R" || i.net.indexOf("V:") === 0) ? i.ph : null; };
    const varDe = (L) => { const V = L.map((p) => (info(p) && info(p).var) || null); return V.every((v) => v && v === V[0]) ? V[0] : V.some(Boolean) ? "mixte" : null; };
    function sensDe(ph) { return (ph[1] - ph[0] + 3) % 3 === 1 ? 1 : -1; }
    function analyserMoteur(mo, uf, m) {
      const pc = mo.pc, d = mo.d, pb = (b) => potDe(uf, m, nd(pc, b));
      let etatM = "arret", sens = 0, couplage = null, niveau = 0, detail = "";
      const avecAutre = (L) => L.some((p) => p && phaseDe(p) === null);
      let vr = null;
      if (pc.type === "moteur") {
        const P = ["U", "V", "W"].map(pb), ph = P.map(phaseDe), n = new Set(ph.filter((x) => x !== null)).size;
        vr = varDe(P);
        if (vr === "mixte") detail = "branchement";
        else if (n === 3) { etatM = "marche"; sens = sensDe(ph); niveau = 1; }
        else if (n === 2) etatM = "2ph";
        if (avecAutre(P) && n > 0) detail = "branchement";
      } else if (pc.type === "moteur2v") {
        // Dahlander : petite vitesse (« pv ») : trois phases sur 1U 1V 1W, 2U 2V 2W sans potentiel et pas reliées (triangle) ;
        // grande vitesse (« gv ») : trois phases sur 2U 2V 2W, 1U 1V 1W reliées entre elles sans potentiel (double étoile) ;
        // le même ordre des phases donne le même sens (repères IEC 60034-8). Le réseau des deux côtés : mal couplé (« deux »)
        const B1 = ["1U", "1V", "1W"], B2 = ["2U", "2V", "2W"], h = B1.map(pb), b = B2.map(pb), ph1 = h.map(phaseDe), ph2 = b.map(phaseDe);
        const n1 = new Set(ph1.filter((x) => x !== null)).size, n2 = new Set(ph2.filter((x) => x !== null)).size;
        const rac = (x) => uf.find(Math.max(0, nd(pc, x)));
        const relies = (L) => { const r = L.map(rac); return r[0] === r[1] && r[1] === r[2] && !m.has(r[0]); };   // 1U 1V 1W : un point étoile
        const distincts = (L) => new Set(L.map(rac)).size === 3;   // 2U 2V 2W : aucune reliée à une autre
        const toutes = new Set(h.concat(b).map(phaseDe).filter((x) => x !== null)).size;
        let mal = "";
        vr = varDe(n2 && !n1 ? b : h);
        if (n1 && n2) { etatM = toutes >= 2 ? "couplage" : "2ph"; mal = "deux"; }
        else if (n1 === 3) { if (b.every((x) => !x) && distincts(B2)) { couplage = "pv"; etatM = "marche"; niveau = 0.5; sens = sensDe(ph1); } else { etatM = "couplage"; mal = "pv"; } }
        else if (n2 === 3) { if (relies(B1)) { couplage = "gv"; etatM = "marche"; niveau = 1; sens = sensDe(ph2); } else { etatM = "couplage"; mal = "gv"; } }
        else if (n1 === 2 || n2 === 2) etatM = "2ph";
        d.mal2v = mal;
        if (avecAutre(h.concat(b)) && toutes > 0) detail = "branchement";
      } else {
        const P = d.principal ? M.parametres(d.principal) : {}, nominal = P.plaque === "230/400" ? 230 : 400;
        const h = ["U1", "V1", "W1"].map(pb), b = ["U2", "V2", "W2"].map(pb), ph1 = h.map(phaseDe);
        const r2 = ["U2", "V2", "W2"].map((x) => uf.find(Math.max(0, nd(pc, x))));
        vr = varDe(h);
        const n1 = new Set(ph1.filter((x) => x !== null)).size;
        const toutes = new Set(h.concat(b).map(phaseDe).filter((x) => x !== null)).size;
        const u = [0, 1, 2].map((k) => tension(h[k], b[k]));
        let vEnr = null;
        if (r2[0] === r2[1] && r2[1] === r2[2] && !m.has(r2[0])) {   // U2, V2, W2 réunies, sans potentiel : point étoile
          if (n1 === 3) { couplage = "etoile"; vEnr = 230; } else if (n1 === 2) etatM = "2ph";
        } else if (u.every((x) => x.v === 400) && n1 === 3) { couplage = "triangle"; vEnr = 400; }
        else if (u.every((x) => x.v === 230) && n1 === 3) { couplage = "etoile"; vEnr = 230; }
        else if (u.some((x) => x.v > 0)) etatM = toutes >= 3 ? "couplage" : "2ph";
        if (vEnr) {
          sens = sensDe(ph1);
          const r = vEnr / nominal;
          if (r > 1.3) { etatM = "surtension"; niveau = 1; }
          else { etatM = "marche"; niveau = r < 0.8 ? 0.72 : 1; }
        }
        if (avecAutre(h) && toutes > 0) detail = "branchement";
      }
      if (inversees === pc.id) sens = -sens;
      if (vr === "mixte") { etatM = "arret"; niveau = 0; vr = null; }
      if (d.grille) { etatM = "grille"; niveau = 0; sens = 0; }
      d.etatM = etatM; d.couplage = couplage; d.niveau = niveau; d.detail = detail; d.var = vr;
      if (etatM === "marche" || etatM === "surtension") d.sens = sens;
      d.terre = potDe(uf, m, nd(pc, "PE")) === "PE";
    }
    const chauffant = (d) => !d.grille && (d.etatM === "2ph" || d.etatM === "couplage" || d.etatM === "surtension" || (d.etatM === "marche" && (d.bloque || d.regleBas)));
    // régulation PID d'un variateur (ref « pid ») : erreur = consigne − mesure, en % de l'étendue du transmetteur ; sortie (en % de
    // HSP) = rPG × erreur + intégrale (rIG × erreur, par seconde) − rdG × vitesse de la mesure (dérivée filtrée, 0,1 s) ; l'intégrale
    // ne grossit plus quand la sortie est en butée (0 ou 100 %). La consigne de fréquence suit tout de suite (puis la rampe).
    function pid(d, dt) {
      const P = M.parametres(d.principal);
      if (P.ref !== "pid") return;
      const sp = clamp(Number(P.rpi) || 0, 0, 100), pv = d.tr && d.alim ? clamp(((d.tr.mA - 4) / 16) * 100, -25, 125) : 0, s = dt / 1000;
      d.pv = pv; d.pidE = sp - pv;
      if (!(d.alim && !d.defaut && !d.grille && d.ordre !== 0)) { d.pidI = 0; d.pidU = 0; d.pvPrec = null; d.derF = 0; return; }
      const kp = clamp(Number(P.rpg) || 0, 0, 100), ki = clamp(Number(P.rig) || 0, 0, 100), kd = clamp(Number(P.rdg) || 0, 0, 100), e = sp - pv;
      if (d.pvPrec != null && s > 0) { const a = Math.min(1, s / 0.1); d.derF += a * ((pv - d.pvPrec) / Math.max(s, 1e-6) - d.derF); }
      d.pvPrec = pv;
      if (P.mode === "manu") {   // manuel : la vitesse imposée ; l'intégrale suit, pour repasser en automatique sans à-coup
        d.pidU = clamp(Number(P.man) || 0, 0, 100); d.pidI = clamp(d.pidU - kp * e + kd * d.derF, -100, 200);
      } else {
      let I = d.pidI + ki * e * s;
      const u0 = kp * e + I - kd * d.derF;
      if ((u0 > 100 && e > 0) || (u0 < 0 && e < 0)) I = d.pidI;
      d.pidI = clamp(I, -100, 200);
      d.pidU = clamp(kp * e + d.pidI - kd * d.derF, 0, 100);
      }
      if (d.origine === "PID") {
        const hsp = clamp(Number(P.hsp) || 50, 1, 100), lsp = clamp(Number(P.lsp) || 0, 0, hsp);
        d.fRef = clamp((hsp * d.pidU) / 100, lsp, hsp); d.cible = d.ordre * d.fRef;
      }
    }
    // la pression vue par le transmetteur : celle d'il y a RETARD_SP ms (le temps qu'elle arrive au transmetteur, au bout de la conduite)
    const RETARD_SP = 500;
    function presVue(s) {
      const tv = t - RETARD_SP, H = s.hist;
      if (!H.length || H[0][0] > tv) return H.length ? H[0][1] : s.pres;
      for (let k = H.length - 1; k >= 0; k--) if (H[k][0] <= tv) { const a = H[k], b = H[k + 1]; return !b ? a[1] : a[1] + ((b[1] - a[1]) * (tv - a[0])) / Math.max(1e-9, b[0] - a[0]); }
      return s.pres;
    }
    // régulateur de température : sortie (en %) = 100 / Xp × (erreur + intégrale de l'erreur / Ti − Td × vitesse de la mesure) ; erreur
    // = consigne − mesure (°C) ; l'intégrale ne grossit plus quand la sortie est en butée ; Ti = 0 : pas d'intégrale
    function regPID(d, dt) {
      const P = M.parametres(d.principal), s = dt / 1000, so = d.sonde, f = so && so.pilote && so.pilote.sorte === "four" ? so.pilote : null;
      d.pv = so ? (f ? f.tvue : 20) : null;
      const manu = P.mode === "manu";
      if (!(d.alim && !d.grille && (so || manu))) { d.u = 0; d.I = 0; d.pvPrec = null; d.derF = 0; return; }
      if (manu && !so) { d.u = clamp(Number(P.man) || 0, 0, 100); return; }   // manuel sans sonde : la sortie imposée, rien à mesurer
      const sp = Number(P.sp) || 0, xp = clamp(Number(P.xp) || 20, 0.1, 1000), ti = Math.max(0, Number(P.ti) || 0), td = Math.max(0, Number(P.td) || 0), e = sp - d.pv;
      if (d.pvPrec != null && s > 0) { const a = Math.min(1, s / 2); d.derF += a * ((d.pv - d.pvPrec) / Math.max(s, 1e-6) - d.derF); }   // dérivée filtrée sur 2 s
      d.pvPrec = d.pv;
      if (manu) {   // manuel (boucle ouverte) : la sortie imposée ; l'intégrale suit, pour repasser en automatique sans à-coup
        d.u = clamp(Number(P.man) || 0, 0, 100);
        d.I = ti > 0 ? clamp((d.u * xp) / 100 - e + td * d.derF, -2 * xp, 2 * xp) : 0;
        return;
      }
      let I = ti > 0 ? d.I + (e * s) / ti : 0;
      const u0 = (100 / xp) * (e + I - td * d.derF);
      if ((u0 > 100 && e > 0) || (u0 < 0 && e < 0)) I = d.I;
      d.I = clamp(I, -2 * xp, 2 * xp);
      d.u = clamp((100 / xp) * (e + d.I - td * d.derF), 0, 100);
    }
    function majTransmetteurs() {   // la mesure de chaque transmetteur : 4 mA en bas de son étendue, 20 mA en haut
      for (const d of transmetteurs) {
        const s = d.pilote, P = M.parametres(d.principal);
        let x = 0;
        if (s && s.sorte === "surpresseur") x = presVue(s) / clamp(Number(P.etendue) || 10, 0.1, 1000);
        else if (s && s.sorte === "cuve") x = s.niv;
        else if (s && s.sorte === "chaudiere") x = P.mesure === "niveau" ? s.niv : s.pres / clamp(Number(P.etendue) || 10, 0.1, 1000);
        else if (s && s.sorte === "salle") x = (s.temp - SALLE.tmin) / (SALLE.tmax - SALLE.tmin);   // la sonde PT100 et son transmetteur : −50 à +50 °C
        d.x = x; d.mA = 4 + 16 * clamp(x, 0, 1);
      }
    }
    // une régulation qui tourne, ou un surpresseur qui vit : avancer() va par pas de 50 ms au plus
    const continu = () => regulateurs.some((d) => d.alim && !d.grille) || systemes.some((s) => s.sorte === "salle" || s.sorte === "harmotris") || systemes.some((s) => s.sorte === "spbe" && spbeBouge(s)) || systemes.some((s) => s.sorte === "injection" && s.debit > 0) || systemes.some((s) => s.sorte === "silo" && (tourne(s.mot) || Math.abs((s.ev && s.ev.alim && !s.ev.grille ? 1 : 0) - s.r) > 1e-9)) || systemes.some((s) => s.sorte === "chaudiere" && (s.temp > 20.05 || s.hf > 1e-3 || s.purge || tourne(s.mot) || flammeDe(s.br))) || systemes.some((s) => s.sorte === "four" && (s.chauffe || Math.abs(s.temp - (Number(M.parametres(s.principal).depart) || 20)) > 0.05)) || variateurs.some((d) => d.origine === "PID" && d.alim && !d.defaut && d.ordre !== 0) || systemes.some((s) => s.sorte === "surpresseur" && (s.vitP > 0 || tourne(s.mot) || (s.pres > 1e-3 && s.conso > 0)));
    function integrer(dt) {
      for (const d of variateurs) { if (d.tr && d.alim) d.ai3 = d.tr.mA; pid(d, dt); }
      for (const d of regulateurs) regPID(d, dt);
      for (const pc of pieces) if (pc.type === "irve") { const d = devDe.get(pc.id); if (d && d.sur) d.chauffe += dt; }
      if (GROUPE && !cale && !coupe) { if (courantGroupe() > GROUPE.imax) { GROUPE.trop += dt; if (GROUPE.trop >= 300 - 1e-6) GROUPE.doitCaler = true; } else GROUPE.trop = 0; }
      for (const d of convs) rampe(d, dt);
      for (const { pc, d } of moteurs) {
        let cible = 0;
        const marche = d.etatM === "marche" || d.etatM === "surtension";
        // la pointe de courant d'un démarrage : de la mise en marche (moteur arrêté) jusqu'à l'arrêt suivant
        if (marche && !d.tourne && Math.abs(d.w) < 0.05) { d.dem = true; d.t0 = t; d.pointe = 0; }
        d.tourne = marche;
        if (!marche) d.dem = false;
        const c0 = marche ? courantMoteur(pc, d) : null;
        if (c0) d.pointe = Math.max(d.pointe, c0.I / c0.iN);
        if (marche) cible = d.bloque ? 0 : d.sens * d.niveau * (d.var ? Math.abs(d.var.fs) / 50 : 1);
        else if (d.etatM === "2ph" && Math.abs(d.w) > 0.25) cible = Math.sign(d.w) * 0.8;   // il tournait : il continue en peinant
        d.w += (cible - d.w) * (1 - Math.exp(-dt / (marche && d.var ? 140 : 700)));   // sur variateur, le moteur suit la rampe
        if (Math.abs(d.w) < 1e-4 && cible === 0) d.w = 0;
        if (marche) { const c1 = courantMoteur(pc, d); if (c1) d.pointe = Math.max(d.pointe, c1.I / c1.iN); }
        if (d.dem && marche && !d.bloque && Math.abs(cible) > 0.05 && Math.abs(cible - d.w) < 0.03 && (!d.var || d.var.fs === d.var.cible)) {
          d.dem = false;
          const mode = d.var ? (d.var.sorte === "demarreur" ? `, par le démarreur progressif ${d.var.ref}` : `, par le variateur ${d.var.ref}`) : d.couplage === "etoile" ? ", en étoile" : d.couplage === "pv" ? ", en petite vitesse" : d.couplage === "gv" ? ", en grande vitesse" : ", démarrage direct";
          log("info", `${d.ref} a démarré en ${nf1((t + dt - d.t0) / 1000)} s${mode} : pointe de courant ${nf1(d.pointe)} In (${Math.round(d.pointe * In(pc, d))} A).`, { refs: [d.ref], pointe: d.pointe });
        }
        if (chauffant(d)) d.chauffe += dt; else d.chauffe = Math.max(0, d.chauffe - dt / 2);
        if (!chauffant(d) && d.chauffe === 0) d.tente = false;
      }
      integrerSystemes(dt);
      majTransmetteurs();
      for (const d of afficheurs) if (lireAfficheur(d)) sale = true;   // un relais de seuil a basculé
    }
    const SEUIL_TH = 4000, SEUIL_GRILLE = 9000, SEUIL_IRVE = 2000;
    // borne de recharge : monophasée jusqu'à 7,4 kW ; son courant par phase (cos φ = 1)
    const irveMono = (pc) => Number(M.parametres(pc).kw) <= 7.4;
    const irveI = (pc) => { const kw = Math.max(0, Number(M.parametres(pc).kw) || 0); return (kw * 1000) / ((irveMono(pc) ? 1 : 3) * 230); };
    // la première protection (disjoncteur, fusible) en amont d'un point, en remontant un par un les pôles fermés qui s'y suivent
    function protAmont(n0) {
      let n = n0, vu = null;
      for (let k = 0; k < 8 && n >= 0; k++) {
        const L = condValides.filter((c) => c !== vu && c.b1 != null && c.b2 != null && c.ferme() && (c.n1 === n || c.n2 === n));
        if (L.length !== 1) return null;
        if (L[0].prot) return L[0];
        vu = L[0]; n = vu.n1 === n ? vu.n2 : vu.n1;
      }
      return null;
    }
    function cheminMoteur(mo, c) {
      if (!dernier) return false;
      const u2 = unir(c), m2 = potentiels(u2), bornes = mo.pc.type === "moteur" ? ["U", "V", "W"] : mo.pc.type === "moteur2v" ? ["1U", "1V", "1W", "2U", "2V", "2W"] : ["U1", "V1", "W1", "U2", "V2", "W2"];
      return bornes.some((b) => potDe(dernier.uf, dernier.m, nd(mo.pc, b)) !== potDe(u2, m2, nd(mo.pc, b)));
    }
    function traiterChauffe() {
      for (const pc of pieces) if (pc.type === "irve") {   // une protection trop petite devant une borne en charge
        const d = devDe.get(pc.id); if (!d || !d.sur || d.chauffe < SEUIL_IRVE - 1e-6) continue;
        const c = d.sur, fus = c.prot.sorte === "fusible", pr = declencher(c);
        log("erreur", `${d.ref} demande ${Math.round(irveI(pc))} A : ${pr.ref} (${c.prot.cal} A) ${fus ? "a fondu" : "a déclenché"}. Il faut une protection d'un calibre au moins égal au courant de la borne.`, { refs: [pr.ref, d.ref], surcharge: true });
        d.sur = null; d.chauffe = 0; sale = true;
      }
      for (const mo of moteurs) {
        const d = mo.d;
        if (!chauffant(d)) continue;
        if (d.regleBas && d.etatM === "marche" && !d.bloque) {   // le relais thermique, réglé trop bas, déclenche (le moteur, lui, ne chauffe pas)
          if (d.chauffe >= SEUIL_TH - 1e-6) {
            if (thBas.sorte === "thermique") thBas.declenche = true; else { thBas.ferme = false; thBas.declenche = true; }
            log("erreur", `${thBas.ref} a déclenché pendant que ${d.ref} tournait.`, { refs: [thBas.ref, d.ref], thermique: true });
            d.chauffe = 0; d.regleBas = false; sale = true;
          }
          continue;
        }
        const pourquoi = d.bloque && d.etatM === "marche" ? (d.parFrein ? "est bloqué (il force contre le frein serré)" : "est bloqué (le chariot force contre la butée)") : d.etatM === "2ph" ? "marche sur deux phases" : d.etatM === "surtension" ? "a ses enroulements sous une tension trop forte" : "est mal couplé";
        if (d.chauffe >= SEUIL_TH - 1e-6 && !d.tente && d.var && d.var.alim && !d.var.grille && !d.var.defaut) {   // derrière un variateur : c'est lui qui le protège
          const va = d.var; va.olf = true; d.chauffe = 0; sale = true;
          log("erreur", `${va.ref} se met en défaut OLF (surcharge du moteur) : ${d.ref} ${pourquoi}. Le variateur arrête le moteur ; pour le réarmer, on coupe son alimentation, une fois la cause trouvée.`, { refs: [va.ref, d.ref], thermique: true });
          continue;
        }
        if (d.chauffe >= SEUIL_TH - 1e-6 && !d.tente) {
          d.tente = true;
          const c = condValides.find((x) => x.therm && x.ferme() && !(x.therm.sorte === "thermique" && x.therm.declenche) && cheminMoteur(mo, x));
          if (c) {
            const th = c.therm;
            if (th.sorte === "thermique") th.declenche = true; else { th.ferme = false; th.declenche = true; }
            log("erreur", `${d.ref} ${pourquoi} et chauffe : ${th.ref} a déclenché.`, { refs: [th.ref, d.ref], thermique: true });
            d.chauffe = 0; sale = true;
          } else log("alerte", `${d.ref} ${pourquoi} et chauffe, et aucun relais thermique ne le protège !`, { refs: [d.ref] });
        }
        if (d.chauffe >= SEUIL_GRILLE - 1e-6 && chauffant(d)) {
          d.grille = true; d.etatM = "grille"; sale = true;
          log("erreur", `${d.ref} a grillé : il ${pourquoi} depuis trop longtemps sans protection.`, { refs: [d.ref] });
        }
      }
    }
    function prochain() {
      let e = Infinity;
      for (const d of bobines) {
        if (d.sorte === "travail" && d.alim && t - d.depuis < d.delai - 1e-6) e = Math.min(e, d.depuis + d.delai);
        if (d.sorte === "repos" && !d.alim && !d.jamais && t - d.depuis < d.delai - 1e-6) e = Math.min(e, d.depuis + d.delai);
      }
      for (const { d } of moteurs) if (chauffant(d)) {
        const seuil = d.tente ? SEUIL_GRILLE : SEUIL_TH;
        if (d.chauffe < seuil - 1e-6) e = Math.min(e, t + (seuil - d.chauffe));
      }
      for (const pc of pieces) if (pc.type === "irve") { const d = devDe.get(pc.id); if (d && d.sur && d.chauffe < SEUIL_IRVE - 1e-6) e = Math.min(e, t + (SEUIL_IRVE - d.chauffe)); }
      for (const d of automates) if (d.actif) { const pe = d.api.prochain(); if (pe < Infinity) e = Math.min(e, Math.max(pe, t + 0.001)); }
      for (const d of convs) e = Math.min(e, finRampe(d));
      for (const { d } of moteurs) if (d.dem && (d.etatM === "marche" || d.etatM === "surtension") && !d.bloque) {   // la fin d'un démarrage (pour le journal)
        const c = d.sens * d.niveau * (d.var ? Math.abs(d.var.fs) / 50 : 1), ec = Math.abs(c - d.w);
        if (Math.abs(c) > 0.05 && ec >= 0.03) e = Math.min(e, t + Math.max(1, (d.var ? 140 : 700) * Math.log(ec / 0.0299)));
      }
      if (GROUPE && !cale && !coupe && courantGroupe() > GROUPE.imax) e = Math.min(e, t + Math.max(1, 300 - GROUPE.trop));
      for (const s of systemes) e = Math.min(e, prochainSysteme(s));
      for (const b of baesTc) for (const x of [b.forceDebut, b.forceFin]) if (x != null) e = Math.min(e, Math.max(x, t));   // la télécommande : l'allumage, l'extinction à venir
      for (const d of bruleurs) if (d.alim && !d.grille && !d.defaut && !d.jamais) { const f = d.depuis + preventDe(d); if (f > t + 1e-6) e = Math.min(e, f); }   // la fin du prébalayage : la flamme
      for (const d of regulateurs) if (d.alim && !d.grille && (d.sonde || M.parametres(d.principal).mode === "manu")) {   // le prochain front de la sortie (tout de suite si elle est en retard)
        const Tc = clamp(Number(M.parametres(d.principal).cycle) || 2, 0.2, 60) * 1000, deb = Math.floor(t / Tc) * Tc, fin = deb + (d.u / 100) * Tc;
        const veut = d.u > 0 && (d.u >= 100 || t - deb + 1e-6 < fin - deb);
        if (veut !== d.sortie) e = Math.min(e, t + 1);
        else if (d.u > 0 && d.u < 100) e = Math.min(e, d.sortie ? Math.max(fin, t + 1) : deb + Tc);
      }
      return e;
    }
    // des contacts qui suivent une grandeur continue (ou les capteurs du silo, l'émetteur d'impulsions du compteur d'eau) :
    // s'ils basculent en route, on réévalue aussitôt, sans attendre la fin du pas
    const suitGrandeurs = grandeurs.length > 0 || afficheurs.length > 0 || rm4s.length > 0 || systemes.some((s) => s.sorte === "silo" || s.sorte === "injection" || s.sorte === "salle" || s.sorte === "harmotris");
    // un moteur qui démarre (ou va démarrer) : on avance par pas de 0,1 s au plus, pour suivre sa pointe de courant
    const demarrage = () => moteurs.some(({ d }) => (d.etatM === "marche" || d.etatM === "surtension") && (d.dem || (!d.tourne && Math.abs(d.w) < 0.05)));
    function avancer(ms) {
      const fin = t + Math.max(0, Number(ms) || 0);
      for (let garde = 0; garde < 100000; garde++) {
        const e = prochain(), jusqua = Math.min(e, fin, demarrage() ? t + 100 : Infinity, continu() ? t + 50 : Infinity);
        if (jusqua > t) { integrer(jusqua - t); t = jusqua; }
        if (GROUPE && GROUPE.doitCaler) { GROUPE.doitCaler = false; if (!cale) caler(); }
        if (e <= jusqua) { traiterChauffe(); evaluer(); }
        else { if (sale && suitGrandeurs) evaluer(); if (jusqua >= fin) break; }   // un pressostat, un niveau, un seuil d'afficheur a basculé en route
      }
      if (sale) evaluer();
      return api;
    }

    /* ----- actions de l'utilisateur (ou, plus tard, d'un automate) ----- */
    function action(ref, quoi, valeur) {
      const d = dev[ref]; if (!d) return false;
      const S = d.sorte;
      if (d.pilote && /^(appuyer|relacher|basculer)$/.test(quoi)) return false;
      // un disjoncteur à bobine à manque de tension ne se ferme pas tant qu'elle n'est pas alimentée
      if (S === "disjoncteur" && d.mn && !d.alim && !d.ferme && /^(basculer|fermer|rearmer)$/.test(quoi)) {
        log("alerte", `${d.ref} ne se ferme pas : sa bobine à manque de tension (MN) n'est pas alimentée. La chaîne de sécurité est ouverte : cherche pourquoi.`, { refs: [d.ref] });
        return false;
      }
      if (S === "telecommande" && (quoi === "allumage" || quoi === "extinction")) {   // les deux boutons de la télécommande des BAES
        if (d.grille || (!d.alim && !d.reserve)) { log("alerte", `${d.ref} ne réagit pas : elle n'est pas alimentée et sa réserve est vide.`, { refs: [d.ref] }); return false; }
        const al = quoi === "allumage";
        d.led = { sorte: quoi, t0: t };
        log("info", `${d.ref} : appui sur ${al ? "ALLUMAGE" : "EXTINCTION"} ; sa LED s'allume 5 s (le signal vers les blocs)${d.alim ? "" : ", sur sa réserve (pas de secteur)"}.`, { refs: [d.ref] });
        if (!d.baes.length) log("alerte", `${d.ref} n'est reliée à aucun BAES : sa sortie (+, −) va aux bornes de télécommande des blocs (+ sur +, − sur −).`, { refs: [d.ref] });
        for (const b of d.baes) {
          if (b.grille) continue;
          if (al) {
            if (b.alim) { b.forceDebut = t + 8000; b.forceFin = null; }   // secteur présent : il s'allume 3 s après la fin du signal
            else if (b.repos) { b.repos = false; log("info", `${b.ref} : rallumé par la télécommande, sur sa batterie.`, { refs: [b.ref] }); }
          } else if (b.alim) { b.forceDebut = null; if (b.force) b.forceFin = t + 5000; }   // secteur présent : il s'éteint à la fin du signal
          else if (b.secours) { b.repos = true; log("info", `${b.ref} : mis au repos par la télécommande (ses lampes s'éteignent, sa batterie est gardée pour plus tard).`, { refs: [b.ref] }); }
        }
        evaluer(); return true;
      }
      if (S === "harmotris" && quoi === "porte") {   // la porte du coffret
        d.porte = valeur == null ? !d.porte : !!valeur; log("info", `Porte du coffret ${d.ref} ${d.porte ? "ouverte" : "fermée"}.`, { refs: [d.ref] });
        appliquerCapteurs(); evaluer(); return true;
      }
      if (S === "mesure" && quoi === "cavalier") {   // enlever (ou remettre) le cavalier d'un conducteur : sans lui, le circuit est ouvert
        const k = clamp(Math.round(Number(valeur) || 0), 0, 3); d.cav[k] = !d.cav[k];
        log("info", `${d.ref} : cavalier ${k + 1} ${d.cav[k] ? "remis en place" : "enlevé : ce conducteur est ouvert"}.`, { refs: [d.ref] });
        evaluer(); return true;
      }   // c'est le chariot ou l'eau qui l'actionne
      if (quoi === "voiture") {   // barrière : une voiture arrive (5 au plus sur la voie)
        if (S !== "barriere" || d.voitures.length >= 5) return false;
        const der = d.voitures[d.voitures.length - 1];
        d.voitures.push({ x: der ? Math.min(VOIE.entree, der.x - VOIE.long - VOIE.ecart) : VOIE.entree, choc: false });
        appliquerCapteurs(); evaluer(); return true;
      }
      if (S === "chaudiere" && quoi === "purge") {   // la vanne de purge (au bas de la chaudière) : le niveau baisse vite
        const v = valeur == null ? !d.purge : !!valeur; if (v === d.purge) return true;
        d.purge = v; log("info", `Vanne de purge de la chaudière ${d.ref} ${v ? "ouverte : le niveau d'eau baisse" : "fermée"}.`, { refs: [d.ref] });
        evaluer(); return true;
      }
      if (S === "spbe" && /^(vanne|ouvrir|fermer)$/.test(quoi)) {   // les vannes : V1, V2 (la consommation), V3 (la vidange du bassin)
        const k = String(valeur || "").trim().toLowerCase(); if (!/^v[123]$/.test(k)) return false;
        const v = quoi === "vanne" ? !d[k] : quoi === "ouvrir"; if (v === d[k]) return true;
        d[k] = v; log("info", `Vanne ${k.toUpperCase()} de ${d.ref} ${v ? "ouverte" : "fermée"}${k === "v3" ? " (vidange du bassin de reprise)" : " (consommation des abonnés)"}.`, { refs: [d.ref] });
        evaluer(); return true;
      }
      if (S === "spbe" && quoi === "remplir") {   // rien : toute l'eau retourne au puits ; un nombre : le puits (%) ; { puits, bassin, reservoir } (%)
        if (valeur == null) { d.puits = Math.min(SPBE.puits, d.puits + d.bassin + d.res + d.sol); d.bassin = 0; d.res = 0; }
        else {
          const o = typeof valeur === "object" ? valeur : { puits: valeur };
          if (o.puits != null) d.puits = (clamp(Number(o.puits) || 0, 0, 100) / 100) * SPBE.puits;
          if (o.bassin != null) d.bassin = (clamp(Number(o.bassin) || 0, 0, 100) / 100) * SPBE.bassin;
          if (o.reservoir != null) d.res = (clamp(Number(o.reservoir) || 0, 0, 100) / 100) * SPBE.res;
        }
        d.sol = 0; d.deborde = false;
        log("info", `Station ${d.ref} : puits à ${Math.round((d.puits / SPBE.puits) * 100)} %, bassin à ${Math.round((d.bassin / SPBE.bassin) * 100)} %, réservoir à ${Math.round((d.res / SPBE.res) * 100)} %.`, { refs: [d.ref] });
        appliquerCapteurs(); evaluer(); return true;
      }
      if (S === "spbe" && quoi === "clapet") {   // panne : le clapet anti-siphonnage C4 ne tient plus (ou réparé)
        const v = valeur == null ? !d.fuite : !!valeur; if (v === d.fuite) return true;
        d.fuite = v; log(v ? "alerte" : "info", v ? `Panne : le clapet C4 de ${d.ref} ne tient plus. À l'arrêt de P2 et P3, le réservoir se vide dans le bassin par les pompes.` : `Le clapet C4 de ${d.ref} est réparé.`, { refs: [d.ref] });
        evaluer(); return true;
      }
      if (S === "bruleur" && quoi === "panne") {   // la flamme s'éteint toute seule : la boîte de contrôle met le brûleur en sécurité
        if (d.defaut) return true;
        if (!d.alim || d.grille) { log("info", `Le brûleur ${d.ref} n'est pas en marche : pas de flamme à perdre.`, { refs: [d.ref] }); return false; }
        d.defaut = true; log("alerte", `Le brûleur ${d.ref} a perdu sa flamme : sa boîte de contrôle le met en sécurité (sortie DEF). On le réarme par son bouton, une fois la cause trouvée.`, { refs: [d.ref] });
        evaluer(); return true;
      }
      if (S === "four" && quoi === "porte") {   // la porte du four
        d.porte = valeur == null ? !d.porte : !!valeur; log("info", `Porte du four ${d.ref} ${d.porte ? "ouverte" : "fermée"}.`, { refs: [d.ref] });
        evaluer(); return true;
      }
      if (S === "montecharge" && d.labo && (quoi === "ouvrir" || quoi === "fermer" || quoi === "porte")) {   // le labo : la porte de l'étage où est la cabine
        const fermer = quoi === "porte" ? (valeur == null ? !!d.porteOuverte : !!valeur) : quoi === "fermer";
        if (fermer) { if (d.porteOuverte) { log("info", `Porte de l'étage ${d.porteOuverte} du monte-charge ${d.ref} fermée.`, { refs: [d.ref] }); d.porteOuverte = 0; } }
        else if (!d.porteOuverte) {   // chaque porte a un verrou mécanique : elle ne s'ouvre que si la cabine est en face, arrêtée
          const k = Math.abs(d.pos) <= MC_FACE ? 1 : Math.abs(d.pos - 1) <= MC_FACE ? 2 : 0;
          if (!k || Math.abs(d.vit) * 1000 > 1e-3) {
            const ou = d.pos > 1 + MC_FACE ? `au-dessus de l'étage 2 (${Math.round((d.pos - 1) * 100)} % de la course)` : d.pos < -MC_FACE ? `sous l'étage 1 (${Math.round(-d.pos * 100)} % de la course)` : d.pos < 0.5 ? `à ${Math.round(d.pos * 100)} % de la course au-dessus de l'étage 1` : `à ${Math.round((1 - d.pos) * 100)} % de la course sous l'étage 2`;
            log("info", `Les portes du monte-charge ${d.ref} restent verrouillées : ${k ? "la cabine bouge" : "la cabine n'est en face d'aucune porte, elle est " + ou}.`, { refs: [d.ref] });
            return false;
          }
          d.porteOuverte = k; log("info", `Porte de l'étage ${k} du monte-charge ${d.ref} ouverte.`, { refs: [d.ref] });
        }
        d.porte = !d.porteOuverte;
        appliquerCapteurs(); evaluer(); return true;
      }
      if (S === "montecharge" && quoi === "machinerie") {   // la porte de la machinerie : son contact coupe la ligne de sécurité
        d.machOuverte = valeur == null ? !d.machOuverte : !!valeur;
        log("info", `Porte de la machinerie du monte-charge ${d.ref} ${d.machOuverte ? "ouverte" : "fermée"}.`, { refs: [d.ref] });
        appliquerCapteurs(); evaluer(); return true;
      }
      if (S === "montecharge" && quoi === "volant") {   // à la main : on desserre le frein par sa manette, on tourne le volant du moteur
        const sens = Number(valeur) < 0 ? -1 : 1, m = d.mot;
        if (m && (tourne(m) || (m.var && m.var.alim && m.var.ordre !== 0))) { log("alerte", `On ne tourne pas le volant du monte-charge ${d.ref} pendant que le moteur tourne.`, { refs: [d.ref] }); return false; }
        // une porte palière ouverte : on ne bouge jamais la cabine (on se ferait cisailler entre la cabine et le palier)
        if (d.labo && d.porteOuverte) { log("alerte", `Ferme d'abord la porte de l'étage ${d.porteOuverte} : on ne bouge jamais la cabine du monte-charge ${d.ref} porte palière ouverte, même à la main.`, { refs: [d.ref] }); return false; }
        const [lo, hi] = d.labo ? MC_BUTEE : [0, 1], p = clamp(d.pos + 0.02 * sens, lo, hi);
        if (p === d.pos) return false;
        d.pos = p; d.vit = 0;
        log("info", `Volant du monte-charge ${d.ref} : la cabine ${sens > 0 ? "monte" : "descend"} à la main (frein desserré par sa manette).`, { refs: [d.ref] });
        appliquerCapteurs(); evaluer(); return true;
      }
      if (S === "montecharge" && (quoi === "ouvrir" || quoi === "fermer" || quoi === "porte")) {   // la porte palière
        const v = quoi === "porte" ? (valeur == null ? !d.porte : !!valeur) : quoi === "fermer";
        if (v !== d.porte) { d.porte = v; log("info", `Porte du monte-charge ${d.ref} ${v ? "fermée" : "ouverte"}.`, { refs: [d.ref] }); }
        appliquerCapteurs(); evaluer(); return true;
      }
      // un bouton (ou un autre organe) manœuvré coupe avant de fermer : ses contacts qui s'ouvrent s'ouvrent d'abord, puis ceux
      // qui se ferment se ferment. Entre les deux, une bobine qui perd son alimentation a le temps de retomber : c'est ce qui
      // fait marcher la marche par à-coups (le 21-22 de S3 dans l'auto-maintien), comme en vrai.
      const org = S === "bouton" || MULTI.has(S), av = org ? { a: d.appuye, m: d.maintenu, x: d.actionne, act: actionne(d) } : null;
      if (quoi === "appuyer") { if (S === "bouton") d.appuye = true; else if (MULTI.has(S)) d.actionne = true; else return false; }
      else if (quoi === "relacher") { if (S === "bouton") d.appuye = false; else if (S !== "au" && MULTI.has(S)) d.actionne = false; else return false; }
      else if (quoi === "maintenir") { if (S !== "bouton") return false; d.maintenu = valeur == null ? !d.maintenu : !!valeur; }
      else if (quoi === "coincer" && GRANDEUR[S]) {   // panne : le pressostat (le niveau, le thermostat) reste bloqué ; « repos » ou « actionne » : dans cet état
        const v = valeur == null ? !d.coince : !!valeur;
        if (valeur === "repos" || valeur === "actionne") d.actionne = valeur === "actionne";
        else if (v === d.coince) return true;
        d.coince = v;
        log(v ? "alerte" : "info", v ? `Panne : ${d.ref} reste bloqué ${d.actionne ? "actionné" : "au repos"}, quoi qu'il arrive.` : `${d.ref} est réparé : il suit de nouveau ${NOM_G[d.grandeur] || "sa grandeur"}.`, { refs: [d.ref] });
        if (!v) appliquerCapteurs();
      }
      else if (quoi === "coincer") {   // panne de la partie opérative : la tige du vérin du tapis de tri ne bouge plus
        if (S !== "tri") return false;
        const v = valeur == null ? !d.coince : !!valeur;
        if (v === d.coince) return true;
        d.coince = v;
        log(v ? "alerte" : "info", v ? `Panne : la tige du vérin de ${d.ref} est bloquée.` : `Panne réparée : la tige du vérin de ${d.ref} bouge de nouveau.`, { refs: [d.ref] });
      } else if (quoi === "regler") {   // potentiomètre, ou molette du variateur : valeur de 0 à 1
        const v = clamp(Number(valeur) || 0, 0, 1);
        if (S === "gradateur" && d.cde) return false;   // commandé en 0-10 V : pas de molette
        if (S === "potentiometre" || S === "gradateur") d.pos = v; else if (S === "variateur") d.molette = v; else if (S === "cuve" || S === "station" || S === "surpresseur" || S === "chaudiere") d.conso = v;
        else if (S === "injection") d.debit = clamp(Number(valeur) || 0, 0, 200);   // l'injection : le débit d'eau en m³/h (pas de 0 à 1)
        else return false;
      } else if (quoi === "run" || quoi === "stop") { if (S !== "automate") return false; d.run = quoi === "run"; }
      else if (quoi === "isolement") {   // défaut d'isolement : la phase de la borne « valeur » touche la carcasse (la même borne : réparé ; rien : tout réparé)
        if (S !== "moteur" || !d.principal) return false;
        const S2 = isoDef.get(d) || new Set();
        if (valeur == null || valeur === "" || valeur === false) S2.clear();
        else { if (bornesIso(d.principal).indexOf(valeur) < 0) return false; if (S2.has(valeur)) S2.delete(valeur); else S2.add(valeur); }
        if (S2.size) isoDef.set(d, S2); else isoDef.delete(d);
        log("info", S2.size ? `Défaut d'isolement sur ${d.ref} : ${[...S2].join(", ")} touche${S2.size > 1 ? "nt" : ""} la carcasse.` : `${d.ref} : défaut d'isolement réparé.`, { refs: [d.ref] });
      }
      else if (quoi === "tester") {   // le bouton test d'un différentiel : il fait passer une petite fuite ; sous tension, il déclenche
        if (S !== "differentiel") return false;
        if (!d.ferme) return true;
        const sousT = !!dernier && condValides.some((c) => c.ddr === d && (potDe(dernier.uf, dernier.m, c.n1) || potDe(dernier.uf, dernier.m, c.n2)));
        if (sousT) { d.ferme = false; d.declenche = true; }
        log("info", sousT ? `Test : ${d.ref} a déclenché (le bouton test fait passer une fuite).` : `Test : ${d.ref} n'est pas sous tension, il ne peut pas déclencher.`, { refs: [d.ref] });
      }
      else if (quoi === "pid") {   // régler la consigne ou un gain de la régulation, en marche : { k: "rpi" | "rpg" | "rig" | "rdg", v }
        const o = valeur || {}, x = Number(o.v);
        if ((S === "regulateur" || S === "variateur") && o.k === "mode" && (o.v === "auto" || o.v === "manu")) {   // automatique ou manuel
          if (M.parametres(d.principal).mode !== o.v) log("info", `${d.ref} passe en ${o.v === "manu" ? "manuel : sa sortie est imposée (boucle ouverte)" : "automatique : il régule de nouveau"}.`, { refs: [d.ref] });
          d.principal.p = Object.assign({}, d.principal.p, { mode: o.v });
        }
        else if (S === "regulateur" && /^(sp|xp|ti|td|man)$/.test(o.k) && Number.isFinite(x)) { d.principal.p = Object.assign({}, d.principal.p, { [o.k]: clamp(x, 0, o.k === "sp" ? 1500 : o.k === "man" ? 100 : 3600) }); }
        else if (S !== "variateur" || !/^(rpi|rpg|rig|rdg|man)$/.test(o.k) || !Number.isFinite(x)) return false;
        else d.principal.p = Object.assign({}, d.principal.p, { [o.k]: clamp(x, 0, 100) });
      }
      else if (quoi === "bidon") {   // l'injection : le bidon de produit (en %, ou rempli)
        if (S !== "injection") return false;
        d.bidon = clamp(valeur == null ? 100 : Number(valeur) || 0, 0, 100); if (d.bidon > 0) d.sec = false;
        log("info", `Le bidon de produit de ${d.ref} est à ${Math.round(d.bidon)} %.`, { refs: [d.ref] });
        appliquerCapteurs();   // le flotteur du bidon suit tout de suite
      }
      else if (quoi === "mesurer" && S === "injection") { d.vol0 = d.vol; d.prod0 = d.prod; }   // le dosage se mesure depuis ici
      else if (quoi === "remorque") {   // le silo : une remorque arrive sous la vanne, ou repart (avec sa charge)
        if (S !== "silo") return false;
        const v = valeur == null ? !d.remorque : !!valeur; if (v === d.remorque) return true;
        if (!v) { log("info", `La remorque repart de ${d.ref} avec ${Math.round(d.charge)} kg de drêche.`, { refs: [d.ref] }); if (d.charge > 0) d.charges++; d.charge = 0; d.deborde = false; }
        else { d.tombe = false; log("info", `Une remorque vide arrive sous la vanne de ${d.ref}.`, { refs: [d.ref] }); }
        d.remorque = v; appliquerCapteurs();   // le détecteur de remorque la voit tout de suite
      }
      else if (quoi === "remplir") { if (S !== "silo") return false; d.niv = clamp(valeur == null ? 1 : Number(valeur) || 0, 0, 1); d.videDit = false; log("info", `Le silo ${d.ref} est rempli à ${Math.round(d.niv * 100)} %.`, { refs: [d.ref] }); appliquerCapteurs(); }
      else if (quoi === "mesurer") {   // surpresseur : on repart de la pression actuelle pour noter le plus haut et le plus bas
        if (S !== "surpresseur" && S !== "cuve" && S !== "four" && S !== "chaudiere" && S !== "salle") return false;
        const v = S === "cuve" ? d.niv * 100 : S === "four" || S === "salle" ? d.temp : d.pres; d.pic = v; d.creux = v;
        if (S === "chaudiere") { d.nPic = d.niv * 100; d.nCreux = d.niv * 100; }
      }
      else if (quoi === "souder") {   // panne : les pôles d'un contacteur se soudent ; ses contacts suivent (le NF reste ouvert : contact miroir)
        if (S !== "contacteur") return false;
        const v = valeur == null ? !d.soude : !!valeur; if (v === !!d.soude) return true;
        d.soude = v; log(v ? "alerte" : "info", v ? `Les pôles de ${d.ref} se sont soudés (panne) : ils restent fermés, et son contact NF reste ouvert, même quand sa bobine n'est plus alimentée.` : `${d.ref} est réparé : ses pôles ne sont plus soudés.`, { refs: [d.ref] });
      }
      else if (quoi === "pousser") {   // hors tension, on enfonce l'équipage mobile d'un contacteur (ou d'un relais) pour mesurer ses contacts
        if (S !== "contacteur" && S !== "relais") return false;
        const v = valeur == null ? !d.main : !!valeur; if (v === d.main) return true;
        d.main = v; log("info", v ? `${d.ref} enfoncé à la main.` : `${d.ref} relâché.`, { refs: [d.ref] });
      }
      else if (quoi === "position") {   // un commutateur : sa manette sur la position nommée (MANU, 0, AUTO…)
        if (S !== "commutateur") return false;
        const L = M.positions(d.principal), k = L.indexOf(String(valeur == null ? "" : valeur).trim());
        if (k < 0) return false;
        d.pos = k;
      }
      else if (S === "salle" && quoi === "mode") {   // la touche du pupitre : la simulation du spectacle (1) ou le mode manuel (0), écrite dans %MW204
        if (!d.api || !d.api.actif) { log("alerte", `Le pupitre opérateur de ${d.ref} ne répond pas : l'automate n'est pas en marche.`, { refs: [d.ref] }); return false; }
        const v = valeur == null || valeur === "" ? (d.mode === 1 ? 0 : 1) : (Number(valeur) === 1 || valeur === "simulation" ? 1 : 0);
        d.modeDemande = v; sale = true;
        log("info", `Pupitre opérateur : ${v ? "la simulation du spectacle" : "le mode manuel"} (MODE, %MW204 = ${v}).`, { refs: [d.ref] });
      }
      else if (S === "salle" && /^(public|exterieur|consigne|ecart|hyst)$/.test(quoi)) {   // la salle : le public, l'extérieur ; son pupitre opérateur
        const x = Number(String(valeur == null ? "" : valeur).replace(",", ".")); if (!Number.isFinite(x)) return false;
        if (quoi === "public") { d.public = clamp(Math.round(x), 0, SALLE.places); log("info", d.public ? `${d.public} spectateurs dans la salle ${d.ref}.` : `La salle ${d.ref} est vide.`, { refs: [d.ref] }); }
        else if (quoi === "exterieur") { d.ext = clamp(x, -20, 45); log("info", `Il fait ${nf1(d.ext)} °C dehors.`, { refs: [d.ref] }); }
        else if (quoi === "consigne") { d.consigne = clamp(Math.round(x), 5, 40); log("info", `Pupitre opérateur : consigne de température ${d.consigne} °C.`, { refs: [d.ref] }); }
        else if (quoi === "ecart") { d.ecart = clamp(Math.round(x * 10) / 10, 0, 20); log("info", `Pupitre opérateur : écart de ventilation ${nf1(d.ecart)} °C (la GV au-dessus de la consigne + ${nf1(d.ecart)} °C).`, { refs: [d.ref] }); }
        else { d.hyst = clamp(Math.round(x * 10) / 10, 0, 10); log("info", `Pupitre opérateur : hystérésis du chauffage ${nf1(d.hyst)} °C.`, { refs: [d.ref] }); }
        sale = true;
      }
      else if (quoi === "basculer") {
        if (S === "automate") d.run = !d.run;
        else if (S === "commutateur") d.pos = (d.pos + 1) % M.positions(d.principal).length;
        else if (S === "telerupteur") { d.bascule = !d.bascule; log("info", `${d.ref} basculé à la main (sa manette).`, { refs: [d.ref] }); }
        else if (S === "gradateur") { if (d.cde) return false; d.on = !d.on; }
        else if (S === "bouton") d.maintenu = !d.maintenu;
        else if (MULTI.has(S)) d.actionne = !d.actionne;
        else if (S === "sectionneur" || S === "disjoncteur" || S === "disj_moteur" || S === "differentiel") { if (d.ferme) d.ferme = false; else { d.ferme = true; d.declenche = false; } }
        else if (S === "thermique") d.declenche = !d.declenche;
        else if (S === "irve") { d.branche = !d.branche; log("info", `${d.ref} : voiture ${d.branche ? "branchée" : "débranchée"}.`, { refs: [d.ref] }); }
        else return false;
      } else if ((quoi === "ouvrir" || quoi === "fermer") && S === "interrupteur") d.actionne = quoi === "fermer";   // l'interrupteur-sectionneur de proximité
      else if (quoi === "ouvrir") { if (d.ferme === undefined) return false; d.ferme = false; }
      else if (quoi === "fermer") { if (d.ferme === undefined) return false; d.ferme = true; d.declenche = false; }
      else if (quoi === "surcharge") {
        if (S === "thermique") { if (d.declenche) return false; d.declenche = true; }
        else if (S === "disj_moteur") { if (!d.ferme) return false; d.ferme = false; d.declenche = true; }
        else return false;
        log("info", `Surcharge : ${d.ref} a déclenché.`, { refs: [d.ref], surcharge: true });
      } else if (quoi === "rearmer") {
        if (S === "thermique") d.declenche = false;
        else if (S === "disjoncteur" || S === "disj_moteur" || S === "differentiel") { d.ferme = true; d.declenche = false; }
        else if (S === "fusible") d.fondu = false;
        else if (S === "sectionneur") { d.fondus = [false, false, false]; d.ferme = true; }
        else if (S === "bruleur") {   // le bouton de réarmement : il recommence son cycle (prébalayage, puis flamme)
          if (!d.defaut) return false;
          d.defaut = false; d.depuis = t; log("info", `Le brûleur ${d.ref} est réarmé${d.alim ? " : il prébalaye, puis rallume sa flamme" : ""}.`, { refs: [d.ref] });
        }
        else if (GRANDEUR[S]) {   // un limiteur de sécurité : il ne se réarme que si la grandeur est revenue
          if (!d.verrou) return false;
          const P = M.parametres(d.principal), v = valeurGrandeur(d.pilote, d.grandeur), seuil = Number(P.seuil) || 0, ec = Number(P.ecart) || 0;
          const revenu = v == null || (d.grandeur === "niveau" ? v >= seuil : v <= seuil - ec);
          if (!revenu) { log("alerte", `${d.ref} ne se réarme pas : ${d.grandeur === "niveau" ? "le niveau d'eau est encore trop bas" : d.grandeur === "pression" ? "la pression est encore trop haute" : "la température est encore trop haute"} (${nf1(v)} ${UNITE_G[d.grandeur]}).`, { refs: [d.ref] }); return false; }
          d.verrou = false; log("info", `${d.ref} est réarmé.`, { refs: [d.ref] });
          appliquerCapteurs();
        }
        else return false;
      } else return false;
      if (org && actionne(d) !== av.act) {
        const ap = { a: d.appuye, m: d.maintenu, x: d.actionne };
        Object.assign(d, { appuye: av.a, maintenu: av.m, actionne: av.x, transit: true }); evaluer();
        Object.assign(d, { appuye: ap.a, maintenu: ap.m, actionne: ap.x, transit: false });
      }
      evaluer();
      return true;
    }
    // le courant que les moteurs demandent au groupe électrogène (par phase) ; un variateur ne prend au réseau que la puissance utile
    function courantGroupe() {
      let I = 0;
      for (const { pc, d } of moteurs) { const c = courantMoteur(pc, d); if (c) I += d.var && d.var.sorte === "variateur" ? c.I * Math.abs(d.w) * 0.9 : c.I; }
      return I;
    }
    function caler() {
      cale = true; sale = true;
      const I = courantGroupe();
      log("erreur", `Le groupe électrogène a calé : les moteurs lui demandaient ${Math.round(I)} A, et il ne peut pas fournir plus de ${Math.round(GROUPE.imax)} A (3 fois son courant nominal, ${nf1(GROUPE.kva)} kVA). Plus aucune tension. Limite la pointe de courant au démarrage (étoile-triangle, démarreur progressif, variateur), puis « Tout remettre à zéro ».`, { refs: [], cale: true });
    }
    function rearmerAlimentation() { if (!defaut) return false; defaut = null; log("info", "Alimentation remise."); evaluer(); return true; }
    function reinitialiser() {
      for (const d of appareils) etatInitial(d);
      appliquerCapteurs();
      defaut = null; coupe = false; cale = false; if (GROUPE) { GROUPE.trop = 0; GROUPE.doitCaler = false; } avant = null; isoDef.clear(); poserIsoPanne(); isoVivants = []; itDouble = false; itPhase = null; t = 0; journal.length = 0; courts.length = 0; vibrentAvant = new Set(); oscilleAvant = false; majTransmetteurs(); evaluer(); return api;
    }

    /* ----- ce que la page (ou un essai) lit ----- */
    function messages() {
      const L = remarques.slice();
      if (!dernier) return L;
      const { uf, m } = dernier;
      if (defaut) L.push({ niveau: "erreur", texte: "Court-circuit : l'alimentation est coupée. Corrige le schéma, puis « Remettre le courant ».", refs: [] });
      for (const ch of charges) {
        const d = ch.d, quoi = ch.sorte === "voyant" ? "Le voyant" : ch.sorte === "transfo" ? "Le primaire du transformateur" : ch.sorte === "capteur3" ? "Le capteur" : ch.sorte === "ev" ? "La bobine de l'électrovanne" : ch.sorte === "frein" ? "La bobine du frein" : ch.sorte === "module" ? "Le module de sécurité" : ch.sorte === "rm4" ? "Le relais de niveau" : ch.sorte === "alim24" ? "L'alimentation 24 V" : ch.sorte === "chauffage" ? "La résistance chauffante" : ch.sorte === "ssr" ? "L'entrée du relais statique" : ch.sorte === "regulateur" ? "Le régulateur" : ch.sorte === "bruleur" ? "Le brûleur" : ch.sorte === "afficheur" ? "L'afficheur" : ch.sorte === "klaxon" ? "L'avertisseur sonore" : ch.sorte === "transfo3" ? "Le primaire du transformateur" : ch.sorte === "mn" ? "La bobine à manque de tension de" : NOM_RECEPTEUR[ch.sorte] || (ch.d.sorte === "telerupteur" ? "La bobine du télérupteur" : "La bobine");
        if (ch.coupee) continue;
        if (d.grille) { L.push({ niveau: "erreur", texte: ch.sorte === "capteur3" ? `Le capteur ${d.ref} est détruit (mauvaise tension).` : `${quoi} ${d.ref} a grillé (mauvaise tension).`, refs: [d.ref] }); continue; }
        const j = jugerCharge(ch, uf, m);
        if (ch.sorte === "capteur3") {
          if (j.etat === "inverse") L.push({ niveau: "alerte", texte: `Le capteur ${d.ref} est branché à l'envers : BN (marron) va au +24 V, BU (bleu) au 0 V.`, refs: [d.ref] });
          else if (!j.on && (potDe(uf, m, ch.n1) || potDe(uf, m, ch.n2)) && !j.etat) L.push({ niveau: "alerte", texte: `Le capteur ${d.ref} n'est pas alimenté : BN (marron) au +24 V, BU (bleu) au 0 V. Sa sortie BK ne donne rien sans lui.`, refs: [d.ref] });
        }
        if (j.etat === "faible") L.push({ niveau: "alerte", texte: `${quoi} ${d.ref} (${txtTension(ch.cote)}) ne reçoit que ${txtTension(j.u)} : ${ch.sorte === "voyant" ? "il ne s'allume pas" : "rien ne se passe"}.`, refs: [d.ref] });
        else if (j.etat === "nature") L.push({ niveau: "alerte", texte: `${quoi} ${d.ref} est prévu${ch.sorte === "bobine" || ch.sorte === "ev" || ch.sorte === "prise" ? "e" : ""} pour ${txtTension(ch.cote)} et reçoit ${txtTension(j.u)} : ça ne convient pas.`, refs: [d.ref] });
        else if (j.etat === "sources") L.push({ niveau: "alerte", texte: `${quoi} ${d.ref} a ses deux bornes sur deux alimentations différentes : il n'y a pas de tension entre elles.`, refs: [d.ref] });
        else if (j.etat === "phase") L.push({ niveau: "alerte", texte: `Le transformateur ${d.ref} ne reçoit pas ses trois phases : son secondaire n'a pas de tension.`, refs: [d.ref] });
      }
      for (const ch of charges) if (ch.sorte === "prise" && ch.d.alim && !ch.d.terre) L.push({ niveau: "alerte", texte: `La prise ${ch.d.ref} n'est pas reliée à la terre (sa borne PE) : un appareil à carcasse métallique branché dessus serait dangereux en cas de défaut.`, refs: [ch.d.ref] });
      for (const { d } of moteurs) {
        if (d.etatM === "2ph") L.push({ niveau: "alerte", texte: `${d.ref} marche sur deux phases : ${Math.abs(d.w) > 0.3 ? "il peine" : "il ronfle sans démarrer"} et chauffe.`, refs: [d.ref] });
        if (d.etatM === "couplage") L.push({ niveau: "alerte", refs: [d.ref], texte: d.mal2v === "deux" ? `${d.ref} reçoit le réseau à la fois sur 1U 1V 1W et sur 2U 2V 2W : ses enroulements sont sous une tension trop forte, il ne démarre pas et chauffe. Les contacteurs de petite et de grande vitesse ne doivent jamais être fermés ensemble (verrouillage).`
          : d.mal2v === "gv" ? `${d.ref} reçoit le réseau sur 2U 2V 2W, mais 1U, 1V et 1W ne sont pas reliées entre elles : en grande vitesse, il faut les relier (double étoile). Il ne démarre pas et chauffe.`
          : d.mal2v === "pv" ? `${d.ref} reçoit le réseau sur 1U 1V 1W, mais 2U, 2V, 2W ne sont pas libres : en petite vitesse, elles restent en l'air (triangle). Il ne démarre pas et chauffe.`
          : `${d.ref} est mal couplé (ni en étoile, ni en triangle) : il ne démarre pas et chauffe.` });
        if (d.etatM === "surtension") L.push({ niveau: "alerte", texte: `${d.ref} : en triangle sur 400 V, ses enroulements prévus pour 230 V sont en surtension. Couple-le en étoile.`, refs: [d.ref] });
        if (d.detail === "branchement") L.push({ niveau: "alerte", texte: `${d.ref} : une borne du moteur est reliée au neutre, à la terre ou à une autre source. Le moteur ne se branche que sur L1, L2, L3.`, refs: [d.ref] });
        if (d.grille) L.push({ niveau: "erreur", texte: `${d.ref} a grillé. « Tout remettre à zéro » pour recommencer.`, refs: [d.ref] });
        if ((d.etatM === "marche" || d.etatM === "surtension") && !d.terre) L.push({ niveau: "info", texte: `${d.ref} : sa carcasse n'est pas reliée à la terre (borne PE). Danger en cas de défaut !`, refs: [d.ref] });
      }
      for (const v of isoVivants) {
        if (!v.terre) L.push({ niveau: "erreur", texte: `DANGER : défaut d'isolement sur ${v.d.ref} (${v.b}), et sa carcasse n'est pas reliée au PE : elle est à 230 V. Qui la touche peut être électrocuté, et rien ne coupe.`, refs: [v.d.ref] });
        else if (SLT === "TT" && !v.ilot) L.push(UC_TT > 50 ? { niveau: "erreur", texte: `DANGER : défaut d'isolement sur ${v.d.ref} (${v.b}) : sa carcasse est à ${Math.round(UC_TT)} V par rapport à la terre (plus de 50 V), et rien ne coupe : ${differentiels.length ? "le différentiel n'est pas en amont du moteur, ou pas assez sensible." : "en TT, il faut un différentiel en amont."}`, refs: [v.d.ref] }
          : { niveau: "alerte", texte: `Défaut d'isolement sur ${v.d.ref} (${v.b}) : sa carcasse est à ${Math.round(UC_TT)} V (moins de 50 V) : pas dangereux, mais à réparer.`, refs: [v.d.ref] });
        else if (v.ilot && !v.ilot.itDouble) L.push({ niveau: "alerte", texte: `Premier défaut d'isolement sur ${v.d.ref} (${v.b}, phase ${v.p}), dans l'îlot IT de ${v.ilot.ref} : pas de danger et pas de coupure. ${cpis.some((c) => c.alarme && c.ilot === v.ilot) ? "Le contrôleur d'isolement le signale" : "Sans contrôleur d'isolement sur l'îlot, personne ne le voit"} : il faut trouver le défaut et le réparer avant qu'un deuxième, sur une autre phase, ne fasse un court-circuit.`, refs: [v.d.ref] });
        else if (SLT === "IT" && !itDouble && !v.ilot) L.push({ niveau: "alerte", texte: `Premier défaut d'isolement sur ${v.d.ref} (${v.b}, phase ${v.p}) : en schéma IT, pas de danger et pas de coupure. ${cpis.some((c) => c.alarme) ? "Le contrôleur d'isolement le signale" : "Sans contrôleur d'isolement, personne ne le voit"} : il faut le trouver et le réparer avant un deuxième défaut.`, refs: [v.d.ref] });
      }
      for (const [d, S] of isoDef) if (!isoVivants.some((v) => v.d === d)) L.push({ niveau: "info", texte: `${d.ref} a un défaut d'isolement (${[...S].join(", ")}), hors tension pour l'instant : à réparer avant de remettre en marche.`, refs: [d.ref] });
      for (const c of cpis) if (SLT !== "IT" && c.alarme && !c.ilot) L.push({ niveau: "info", texte: `${c.ref} : en schéma ${SLT}, le neutre est relié à la terre : le contrôleur d'isolement voit un défaut permanent. Il ne s'utilise qu'en schéma IT.`, refs: [c.ref] });
      for (const k of vibrentAvant) L.push({ niveau: "alerte", texte: `${dev[k].ref} vibre : sa bobine se coupe elle-même.`, refs: [dev[k].ref] });
      for (const d of automates) {
        const nE = d.api.erreurs.length;
        if (d.grille) L.push({ niveau: "erreur", texte: `${d.ref} est détruit (mauvaise alimentation). Corrige le schéma, puis « Tout remettre à zéro ».`, refs: [d.ref] });
        else if (!d.alim && M.parametres(d.principal).alim === "230") L.push({ niveau: "alerte", texte: d.alimTxt === "nature230" ? `${d.ref} s'alimente en 230 V alternatif : en 24 V continu, il ne s'allume pas.` : `${d.ref} n'est pas alimenté : relie sa borne L à une phase et sa borne N au neutre (230 V).`, refs: [d.ref] });
        else if (!d.alim) L.push({ niveau: "alerte", texte: d.alimTxt === "inverse" ? `${d.ref} : son alimentation est inversée (le +24 V arrive sur la borne 0V).` : d.alimTxt === "nature" ? `${d.ref} s'alimente en 24 V continu : il ne marche pas en alternatif.` : `${d.ref} n'est pas alimenté : relie sa borne +24V au +24 V et sa borne 0V au 0 V.`, refs: [d.ref] });
        else if (!d.run) L.push({ niveau: "info", texte: `${d.ref} est en STOP : il n'exécute pas son programme et ses sorties restent ouvertes.`, refs: [d.ref] });
        if (nE) L.push({ niveau: "alerte", texte: `Le programme de ${d.ref} a ${nE > 1 ? nE + " erreurs" : "une erreur"} : ${d.api.erreurs[0].texte}`, refs: [d.ref] });
        if (d.actif) {   // les oublis de câblage les plus fréquents : le commun des entrées, celui des sorties, une entrée reliée au 0 V
          const pc = d.principal, libre = (b) => borneLibre.has(pc.id + ":" + b), nomB = (b) => (M.bornesLocales(pc).find((q) => q.id === b) || {}).n || b, ent = M.bornesLocales(pc).map((q) => q.id).filter((b) => /^I\d+$/.test(b) && !libre(b));
          if (!zelioDe(d) && libre("COM") && ent.length) L.push({ niveau: "alerte", texte: `${d.ref} ne voit aucune entrée : sa borne COM n'est reliée à rien. Relie-la au 0 V.`, refs: [d.ref] });
          else if (potDe(uf, m, nd(pc, zelioDe(d) ? "m0" : "COM")) === "0V") { const b = ent.find((x) => potDe(uf, m, nd(pc, x)) === "0V"); if (b) L.push({ niveau: "info", texte: `L'entrée ${nomB(b)} de ${d.ref} reçoit le 0 V : elle reste à 0. C'est le +24 V que le bouton ou le capteur doit lui amener.`, refs: [d.ref] }); }
          const so = cond.find((c) => c.pc === pc && /^Q\d+$/.test(c.b2) && c.ferme() && !libre(c.b2) && libre(c.b1));
          if (so) L.push({ niveau: "alerte", texte: `${d.ref} : la sortie ${nomB(so.b2)} est à 1, mais ${zelioDe(d) ? "son autre borne" : `son commun ${nomB(so.b1)}`} n'est relié${zelioDe(d) ? "e" : ""} à rien : rien n'en sort. Amène-lui l'alimentation de la bobine (la phase ou le +24 V).`, refs: [d.ref] });
        }
        if (d.actif && d.instable) L.push({ niveau: "alerte", texte: `Le programme de ${d.ref} ne se stabilise pas : une sortie change à chaque cycle (une bobine se coupe elle-même ?).`, refs: [d.ref] });
        if (d.actif && d.fugaces) L.push({ niveau: "alerte", texte: `Le GRAFCET de ${d.ref} tourne en rond sans s'arrêter : des réceptivités toujours vraies forment une boucle.`, refs: [d.ref] });
        for (const k of d.ko) L.push({ niveau: "erreur", texte: `L'entrée %I0.${k} de ${d.ref} est détruite (« Tout remettre à zéro » après correction).`, refs: [d.ref] });
      }
      for (const s of systemes) {
        if (s.sorte === "chariot" && s.butee) { const c = s.butee > 0 ? s.cD : s.cG; L.push({ niveau: "alerte", texte: `Le chariot ${s.ref} force contre la butée ${s.butee > 0 ? "de droite" : "de gauche"} : ${s.mot.ref} est bloqué et chauffe. Il doit s'arrêter quand le chariot actionne ${c ? c.ref : "le fin de course"}.`, refs: [s.ref] }); }
        if (s.sorte === "tri" && s.coince) L.push({ niveau: "alerte", texte: `Panne : la tige du vérin de ${s.ref} est bloquée${s.ev && s.ev.alim && s.r < 0.98 ? ` : ${s.ev.ref} est alimentée, mais la tige ne sort pas` : !(s.ev && s.ev.alim) && s.r > 0.02 ? " : elle ne rentre pas" : ""}. Clique sur « Débloquer la tige » pour la réparer.`, refs: [s.ref] });
        if (s.sorte === "tri" && s.cote) L.push({ niveau: "alerte", texte: `${s.cote} caisse${s.cote > 1 ? "s sont tombées" : " est tombée"} à côté des bacs : le volet de ${s.ref} doit être en place avant qu'une caisse tombe (le vérin met ${String(M.parametres(s.principal).course).replace(".", ",")} s à faire sa course).`, refs: [s.ref] });
        if ((s.sorte === "barriere" || s.sorte === "montecharge") && s.butee) {
          const c = s.butee > 0 ? s.cH : s.cB, ba = s.sorte === "barriere";
          L.push({ niveau: "alerte", texte: `${ba ? "La lisse de la barrière" : "La cabine du monte-charge"} ${s.ref} force contre la butée ${s.butee > 0 ? "du haut" : "du bas"} : ${s.mot.ref} est bloqué et chauffe. Il doit s'arrêter quand ${c ? c.ref + " est actionné" : "le capteur est actionné"}.`, refs: [s.ref] });
        }
        if (s.sorte === "barriere" && s.surVoiture) L.push({ niveau: "erreur", texte: `La lisse de la barrière ${s.ref} est posée sur une voiture : ${s.mot ? s.mot.ref : "le moteur"} force pour la descendre.`, refs: [s.ref] });
        if (s.sorte === "montecharge" && s.glisse) L.push({ niveau: "erreur", texte: `Danger : la cabine du monte-charge ${s.ref} glisse vers le bas (frein ${s.frein.ref} desserré, moteur arrêté).`, refs: [s.ref] });
        if (s.sorte === "montecharge" && s.contreFrein) L.push({ niveau: "alerte", texte: `${s.mot.ref} force contre le frein ${s.frein.ref} serré : le frein doit être alimenté pendant que le moteur tourne.`, refs: [s.ref] });
        if (s.sorte === "montecharge" && s.labo) {
          const k = s.porteOuverte, c = k === 1 ? s.cP1 : k === 2 ? s.cP2 : null;
          if (k) L.push({ niveau: "info", texte: `La porte de l'étage ${k} du monte-charge ${s.ref} est ouverte${c ? ` (${c.ref} ouvert)` : ""} : la cabine ne doit pas bouger.`, refs: [s.ref] });
          if (s.machOuverte) L.push({ niveau: "info", texte: `La porte de la machinerie du monte-charge ${s.ref} est ouverte${s.cM ? ` : ${s.cM.ref} coupe la ligne de sécurité` : ""}.`, refs: [s.ref] });
          if (s.surcourse) L.push({ niveau: "alerte", texte: `La cabine du monte-charge ${s.ref} est en surcourse ${s.surcourse > 0 ? "en haut" : "en bas"} : ${(s.surcourse > 0 ? s.cSH : s.cSB) ? (s.surcourse > 0 ? s.cSH : s.cSB).ref + " coupe la ligne de sécurité" : "elle doit revenir à l'étage"}. Ramène-la au volant (carte de ${s.ref}).`, refs: [s.ref] });
          else if (Math.abs(s.vit) * 1000 < 1e-4 && !(s.mot && s.mot.var && Math.abs(s.mot.var.fs) > 1e-9)) {   // arrêtée hors d'un étage
            const ec = s.pos < 0.5 ? s.pos : s.pos - 1, k2 = s.pos < 0.5 ? 1 : 2;
            if (Math.abs(ec) > MC_FACE && (s.pos < 0.2 || s.pos > 0.8)) L.push({ niveau: "alerte", texte: `La cabine du monte-charge ${s.ref} s'est arrêtée ${Math.round(Math.abs(ec) * 100)} % de la course ${ec > 0 ? "au-dessus" : "au-dessous"} de l'étage ${k2} : ses portes restent verrouillées. Sur le vrai, on avance ou on recule la boule du capteur de position sur le câble (ou on règle la décélération DEC du variateur).`, refs: [s.ref] });
          }
        }
        else if (s.sorte === "montecharge" && !s.porte) L.push({ niveau: "info", texte: `La porte du monte-charge ${s.ref} est ouverte${s.cP ? ` (${s.cP.ref} au repos)` : ""} : la cabine ne doit pas bouger.`, refs: [s.ref] });
        if (s.sorte === "station") {
          if (s.deborde) L.push({ niveau: "erreur", texte: `La bâche de la station ${s.ref} déborde ! Les pompes doivent s'arrêter quand l'eau atteint ${s.cN[2] ? s.cN[2].ref + " (électrode haut)" : "le niveau haut"}.`, refs: [s.ref] });
          else if (s.vide) L.push({ niveau: "alerte", texte: `La bâche de la station ${s.ref} est vide.`, refs: [s.ref] });
          if (s.envers) L.push({ niveau: "alerte", texte: `${s.envers.length > 1 ? "Les pompes " + s.envers.join(" et ") + " tournent" : "La pompe " + s.envers[0] + " tourne"} dans le sens 2 : ${s.envers.length > 1 ? "elles ne pompent" : "elle ne pompe"} pas. Croise deux phases.`, refs: [s.ref] });
        }
        if (s.sorte === "surpresseur" && s.envers) L.push({ niveau: "alerte", texte: `La pompe ${s.mot.ref} tourne dans le sens 2 : elle ne pompe pas. Croise deux phases.`, refs: [s.ref] });
        if (s.sorte === "spbe") {
          if (s.deborde) L.push({ niveau: "erreur", texte: `Le bassin de reprise de ${s.ref} déborde : l'eau coule par terre !`, refs: [s.ref] });
          s.mots.forEach((m, k) => {
            if (s.aSec[k]) L.push({ niveau: "alerte", texte: `La pompe ${NOMS_P[k]} (${m.ref}) tourne à sec : ${k ? "le bassin de reprise" : "le puits"} est vide.`, refs: [s.ref, m.ref] });
            if (s.enversDit[k]) L.push({ niveau: "alerte", texte: `La pompe ${NOMS_P[k]} (${m.ref}) tourne à l'envers : elle débite très mal.`, refs: [s.ref, m.ref] });
          });
        }
        if (s.sorte === "cuve") {
          if (s.deborde) L.push({ niveau: "erreur", texte: `La cuve ${s.ref} déborde ! La pompe doit s'arrêter quand l'eau atteint ${s.cH ? s.cH.ref + " (niveau haut)" : "le niveau haut"}.`, refs: [s.ref] });
          else if (s.vide) L.push({ niveau: "alerte", texte: `La cuve ${s.ref} est vide.`, refs: [s.ref] });
          if (s.envers) L.push({ niveau: "alerte", texte: `La pompe ${s.mot.ref} tourne dans le sens 2 : elle ne pompe pas. Croise deux phases.`, refs: [s.ref] });
        }
      }
      for (const d of regulateurs) if (d.alim && !d.grille && !d.sonde) L.push({ niveau: "alerte", texte: `${d.ref} n'a pas de sonde : il affiche « ---- » et ne chauffe pas. Les deux fils de la sonde PT100 vont sur T1 et T2.`, refs: [d.ref] });
      for (const s of systemes) if (s.sorte === "four" && s.porte) L.push({ niveau: "info", texte: `La porte du four ${s.ref} est ouverte : il perd sa chaleur.`, refs: [s.ref] });
      for (const s of systemes) if (s.sorte === "harmotris") {
        if (s.porte) L.push({ niveau: "info", texte: `La porte du coffret ${s.ref} est ouverte${s.cP ? ` (${s.cP.ref} est actionné)` : ""}.`, refs: [s.ref] });
        if (s.temp >= 55) L.push({ niveau: "alerte", texte: `Il fait ${Math.round(s.temp)} °C dans le coffret ${s.ref} : ${s.ventiles ? "la ventilation ne suffit plus" : "ses ventilateurs ne tournent pas"}.`, refs: [s.ref] });
      }
      for (const s of systemes) if (s.sorte === "chaudiere") {
        if (s.asec) L.push({ niveau: "erreur", texte: `DANGER : le brûleur ${s.br ? s.br.ref : ""} chauffe la chaudière ${s.ref} sans eau (niveau ${Math.round(s.niv * 100)} %). Les sécurités de niveau très bas doivent couper le brûleur.`, refs: [s.ref] });
        if (s.soupape) L.push({ niveau: "erreur", texte: `La soupape de sécurité de la chaudière ${s.ref} souffle : la pression a atteint sa pression d'ouverture. Le pressostat de sécurité doit couper le brûleur avant.`, refs: [s.ref] });
        if (s.noye) L.push({ niveau: "alerte", texte: `La chaudière ${s.ref} est trop pleine (${Math.round(s.niv * 100)} %) : la vapeur emporte de l'eau. La pompe alimentaire doit s'arrêter au niveau haut.`, refs: [s.ref] });
        if (s.envers) L.push({ niveau: "alerte", texte: `La pompe alimentaire ${s.mot.ref} tourne dans le sens 2 : elle ne pompe pas. Croise deux phases.`, refs: [s.ref] });
        if (s.purge) L.push({ niveau: "info", texte: `La vanne de purge de la chaudière ${s.ref} est ouverte : le niveau d'eau baisse.`, refs: [s.ref] });
        if (!s.br && String(M.parametres(s.principal).bruleur || "").trim() === "") L.push({ niveau: "info", texte: `La chaudière ${s.ref} n'a pas de brûleur (réglage « Brûleur ») : rien ne la chauffe.`, refs: [s.ref] });
      }
      for (const s of systemes) if (s.sorte === "silo") {
        if (s.force) L.push({ niveau: "alerte", texte: `La vis de ${s.ref} force contre la vanne fermée (bourrage) : ouvre la vanne d'abord (fin de course « vanne ouverte »), puis lance la vis.`, refs: [s.ref] });
        if (s.parTerre > 0.5) L.push({ niveau: "alerte", texte: `${Math.round(s.parTerre)} kg de drêche sont tombés par terre sous ${s.ref} : la vis ne doit tourner que si une remorque est là, et s'arrêter avant qu'elle déborde.`, refs: [s.ref] });
        if (s.niv <= 1e-9) L.push({ niveau: "info", texte: `Le silo ${s.ref} est vide (bouton « Remplir le silo » sur sa carte).`, refs: [s.ref] });
      }
      for (const s of systemes) if (s.sorte === "injection") {
        if (s.sec || s.bidon <= 1e-9) L.push({ niveau: "alerte", texte: `Le bidon de produit de ${s.ref} est vide : l'eau n'est plus traitée. Un interrupteur de niveau sur le bidon (monté sur ${s.ref}) doit le signaler, et arrêter la pompe doseuse.`, refs: [s.ref] });
        if (!s.cpt && String(M.parametres(s.principal).compteur || "").trim() === "") L.push({ niveau: "info", texte: `${s.ref} n'a pas de compteur d'eau (réglage « Compteur ») : rien ne compte l'eau qui passe.`, refs: [s.ref] });
      }
      for (const d of appareils) if (d.sorte === "teletrans" && d.principal && d.ko) L.push({ niveau: "erreur", texte: `Les entrées du télétransmetteur ${d.ref} sont détruites (une tension les a atteintes) : elles attendent des contacts secs. Corrige le schéma, puis « Tout remettre à zéro ».`, refs: [d.ref] });
      for (const d of appareils) if (d.sorte === "pompedos" && d.principal) {
        if (d.ko) L.push({ niveau: "erreur", texte: `L'entrée impulsions de la pompe doseuse ${d.ref} est détruite (une tension l'a atteinte) : elle attend un contact sec. Corrige le schéma, puis « Tout remettre à zéro ».`, refs: [d.ref] });
        else if (d.alim && !d.inj) L.push({ niveau: "info", texte: `La pompe doseuse ${d.ref} n'est nommée par aucune injection (réglage « Pompe doseuse » de la partie opérative) : elle ne pique dans aucun bidon.`, refs: [d.ref] });
      }
      for (const d of bruleurs) if (d.defaut) L.push({ niveau: "alerte", texte: `Le brûleur ${d.ref} est en sécurité (défaut de flamme) : réarme-le (son bouton, sur sa carte ou en cliquant dessus).`, refs: [d.ref] });
      for (const d of grandeurs) {
        if (d.verrou) L.push({ niveau: "alerte", texte: `${d.ref} (${NOM_SORTE[d.sorte]} de sécurité) est verrouillé : réarme-le quand ${d.grandeur === "niveau" ? "le niveau d'eau sera revenu" : d.grandeur === "pression" ? "la pression sera redescendue" : "la température sera redescendue"}.`, refs: [d.ref] });
        if (d.coince) L.push({ niveau: "alerte", texte: `Panne : ${d.ref} est bloqué ${d.actionne ? "actionné" : "au repos"}.`, refs: [d.ref] });
        if (!d.pilote && !String(M.parametres(d.principal).po || "").trim() && !systemes.some((x) => DONNE[d.grandeur].test(x.sorte))) L.push({ niveau: "info", texte: `${d.ref} n'est monté sur aucune partie opérative : clique dessus pour l'actionner à la main.`, refs: [d.ref] });
      }
      for (const d of afficheurs) if (d.alim && !d.grille && d.err) L.push({ niveau: "alerte", texte: M.parametres(d.principal).entree === "pt100" ? `${d.ref} affiche « Err » : pas de sonde PT100 sur T1 et T2.` : `${d.ref} affiche « Err » : son entrée ne reçoit pas de courant. Le transmetteur se branche + sur la sortie +24V de l'afficheur, − sur son entrée mA${d.err && transmetteurs.some((x) => x.envers) ? " (un transmetteur est branché à l'envers)" : ""}.`, refs: [d.ref] });
      for (const tr of transmetteurs) if (tr.envers) L.push({ niveau: "alerte", texte: `${tr.ref} est branché à l'envers : rien ne passe. Son + va au +24 V, son − sur l'entrée courant (AI3 du variateur, mA de l'afficheur).`, refs: [tr.ref] });
      for (const d of variateurs) {
        if (d.defaut === "LFF") L.push({ niveau: "erreur", texte: `${d.ref} affiche LFF : son entrée 4-20 mA (AI3) ne reçoit rien. Le transmetteur se branche + sur le +24V, − sur AI3, et sa partie opérative le nomme (réglage « Transmetteur »).`, refs: [d.ref] });
        if (d.grille) L.push({ niveau: "erreur", texte: `${d.ref} est détruit. Corrige le schéma, puis « Tout remettre à zéro ».`, refs: [d.ref] });
        else if (d.defaut === "PHF") L.push({ niveau: "alerte", texte: `${d.ref} affiche PHF : il manque une phase sur ses bornes L1, L2, L3.`, refs: [d.ref] });
        else if (d.alim) {
          if (d.deux) L.push({ niveau: "alerte", texte: `${d.ref} reçoit en même temps l'ordre avant (LI1) et l'ordre arrière (LI2) : il ne démarre pas.`, refs: [d.ref] });
          else if (d.ordre && d.fRef < 0.05) L.push({ niveau: "alerte", texte: d.origine === "AI1" ? `${d.ref} a l'ordre de marche, mais sa consigne est 0 Hz : AI1 reçoit 0 V. Branche un potentiomètre (+10V, AI1, COM), la sortie analogique d'un automate, ou une vitesse présélectionnée (LI3, LI4).` : `${d.ref} a l'ordre de marche, mais sa consigne est 0 Hz.`, refs: [d.ref] });
          if (d.aiTrop) L.push({ niveau: "alerte", texte: `L'entrée AI1 de ${d.ref} reçoit plus de 10 V : c'est une entrée 0-10 V (consigne).`, refs: [d.ref] });
        }
      }
      const soudes = appareils.filter((x) => x.sorte === "contacteur" && x.soude && x.ref).map((x) => x.ref);
      for (const r of soudes) L.push({ niveau: "alerte", texte: `Les pôles de ${r} sont soudés (panne) : ils restent fermés, même sans tension sur sa bobine.`, refs: [r] });
      for (const d of modules) {
        if (!d.alim || d.sorties) continue;
        if (d.discord) L.push({ niveau: "alerte", texte: `${d.ref} ne se réarme pas : un seul de ses deux canaux s'est ouvert. L'arrêt d'urgence doit ouvrir les deux canaux (un contact entre S11 et S12, un autre entre S21 et S22) ; appuie dessus pour les ouvrir ensemble.`, refs: [d.ref] });
        else if (!d.c1 || !d.c2) L.push({ niveau: "info", texte: `${d.ref} : ${!d.c1 && !d.c2 ? "ses deux canaux sont ouverts" : "un canal est ouvert"} (arrêt d'urgence actionné ?). Déverrouille l'arrêt d'urgence, puis réarme.`, refs: [d.ref] });
        else if (soudes.length) L.push({ niveau: "alerte", texte: `${d.ref} ne se réarme pas : ${soudes.join(", ")} ${soudes.length > 1 ? "ont leurs pôles soudés" : "a ses pôles soudés"}, et son contact NF de la boucle de retour (S33-S34) reste ouvert. C'est voulu : on ne redémarre pas une machine dont un contacteur est soudé.`, refs: [d.ref] });
        else L.push({ niveau: "info", texte: `${d.ref} est prêt : appuie sur le bouton de réarmement (sa boucle S33-S34).`, refs: [d.ref] });
      }
      for (const d of demarreurs) {
        if (d.grille) L.push({ niveau: "erreur", texte: `${d.ref} est détruit. Corrige le schéma, puis « Tout remettre à zéro ».`, refs: [d.ref] });
        else if (d.defaut === "PHF") L.push({ niveau: "alerte", texte: `${d.ref} affiche PHF : il manque une phase sur ses bornes 1/L1, 3/L2, 5/L3.`, refs: [d.ref] });
      }
      if (cale) L.push({ niveau: "erreur", texte: "Le groupe électrogène a calé : plus aucune tension. Limite la pointe de courant au démarrage (étoile-triangle, démarreur progressif, variateur), puis « Tout remettre à zéro ».", refs: [] });
      for (const d of appareils) {
        if (d.sorte === "thermique" && d.declenche) L.push({ niveau: "alerte", texte: `${d.ref || "Le relais thermique"} a déclenché : « Réarmer » quand le défaut est réglé.`, refs: [d.ref] });
        if ((d.sorte === "disjoncteur" || d.sorte === "disj_moteur") && d.declenche) L.push({ niveau: "alerte", texte: d.mn && !d.alim ? `${d.ref} a déclenché, et sa bobine à manque de tension (MN) n'est pas alimentée : il ne se refermera qu'une fois la chaîne de sécurité fermée (porte, arrêt d'urgence, thermostat…).` : `${d.ref} a déclenché : « Réarmer » quand le défaut est réglé.`, refs: [d.ref] });
        if (d.sorte === "fusible" && d.fondu) L.push({ niveau: "alerte", texte: `Le fusible ${d.ref} a fondu : « Remplacer » quand le défaut est réglé.`, refs: [d.ref] });
        if (d.sorte === "sectionneur" && d.fondus.some(Boolean)) L.push({ niveau: "alerte", texte: `Des fusibles de ${d.ref} ont fondu : « Remplacer » quand le défaut est réglé.`, refs: [d.ref] });
      }
      return L;
    }
    function etat() {
      const pieceEtat = {};
      const noeuds = new Array(NB).fill(null);
      if (dernier) {
        const { uf, m } = dernier;
        for (let i = 0; i < NB; i++) { const e = m.get(uf.find(i)); noeuds[i] = e ? potEns(e) || "!" : null; }
      }
      for (const c of condValides) {
        if (c.court || c.iso) continue;
        const o = pieceEtat[c.pc.id] || (pieceEtat[c.pc.id] = {});
        if (!o.fermes) o.fermes = [];
        o.fermes[c.i] = (c.meca || c.ferme)();
        o.ferme = o.fermes[0];
      }
      for (const pc of pieces) {
        const d = devDe.get(pc.id); if (!d) continue;
        const o = pieceEtat[pc.id] || (pieceEtat[pc.id] = {});
        o.actionne = actionne(d);
        if (A_BOBINE.has(d.sorte) && M.BOBINES.indexOf(pc.type) >= 0) { o.alim = d.alim; o.grille = d.grille; o.prog = progression(d); o.vibre = vibrentAvant.has(d.cle); o.tempo = d.sorte === "travail" || d.sorte === "repos"; o.soude = !!d.soude; if (d.sorte === "telerupteur") o.bascule = !!d.bascule; }
        if (RECEPTEURS_SIMPLES.has(d.sorte)) Object.assign(o, { alim: d.alim, grille: d.grille, secours: !!d.secours, charge: !!d.charge, terre: d.terre, lum: d.sorte === "luminaire" ? fracLum(d) : null },
          d.sorte === "baes" ? { repos: !!d.repos, force: !!d.force, tc: d.tc ? d.tc.ref : null } : {},
          d.sorte === "telecommande" ? { reserve: !!d.reserve, led: d.led && t < d.led.t0 + 5000 - 1e-6 ? d.led.sorte : null, baes: d.baes.map((b) => b.ref) } : {});
        else if (d.sorte === "module") Object.assign(o, { alim: d.alim, grille: d.grille, sorties: d.sorties, c1: d.c1, c2: d.c2, r: d.r, discord: d.discord });
        else if (d.sorte === "alim24") Object.assign(o, { alim: d.alim, grille: d.grille });
        else if (d.sorte === "rm4") Object.assign(o, { alim: d.alim, grille: d.grille, eau: d.eau, dans: d.dans, rel: actionne(d), inverse: !!d.inverse, sensib: d.sensib, lie: d.poRef, elec: d.elec });
        else if (d.sorte === "voyant" || d.sorte === "transfo" || d.sorte === "electrovanne" || d.sorte === "frein" || d.sorte === "ssr" || d.sorte === "chauffage") { o.alim = d.alim; o.grille = d.grille; }
        else if (d.sorte === "condensateurs") o.alim = d.alim;
        else if (d.sorte === "irve") { o.alim = d.alim; o.branche = d.branche; o.charge = d.alim && d.branche; }
        else if (d.sorte === "thermique") o.declenche = d.declenche;
        else if (d.sorte === "sectionneur") { o.ouvert = !d.ferme; o.fondus = d.fondus.slice(); }
        else if (d.sorte === "disjoncteur" || d.sorte === "disj_moteur" || d.sorte === "differentiel") { o.ouvert = !d.ferme; o.declenche = d.declenche; }
        else if (d.sorte === "cpi") o.alarme = d.alarme;
        else if (d.sorte === "fusible") o.fondu = d.fondu;
        else if (d.sorte === "moteur") Object.assign(o, { etatM: d.etatM, w: d.w, sens: d.sens, couplage: d.couplage, chauffe: d.chauffe / SEUIL_TH, grille: d.grille, terre: d.terre, defauts: [...(isoDef.get(d) || [])], pointe: d.pointe, dem: d.dem });
        if (d.sorte === "bouton") { o.appuye = d.appuye; o.maintenu = d.maintenu; }
        if (d.sorte === "automate") Object.assign(o, { alim: d.alim, actif: d.actif, run: d.run, grille: d.grille, entrees: d.entrees.slice(), sorties: d.sorties.slice(), aq: d.aq, ko: [...d.ko], X: d.actif ? d.api.etat().X : [] });
        if (d.sorte === "automate" && tsxDe(d)) Object.assign(o, { iw: d.iw, mA: d.mA });
        if (d.sorte === "variateur") Object.assign(o, { alim: d.alim, grille: d.grille, defaut: d.defaut, f: d.fs, cible: d.cible, LI: d.LI.slice(), ordre: d.ordre,
          pid: d.origine === "PID", pv: d.pv, u: d.pidU, ai3: d.ai3, sp: clamp(Number(M.parametres(d.principal).rpi) || 0, 0, 100) },
          M.parametres(d.principal).r2 === "frein" ? { r2frein: freinVar(d) } : {});
        if (d.sorte === "transmetteur") Object.assign(o, { alim: d.alim, mA: d.mA, envers: d.envers, x: d.x });
        if (d.sorte === "sonde") Object.assign(o, { temp: d.pilote && (d.pilote.sorte === "four" || d.pilote.sorte === "chaudiere") ? d.pilote.temp : null });
        if (GRANDEUR[d.sorte]) Object.assign(o, { val: d.pilote ? valeurGrandeur(d.pilote, d.grandeur) : null, unite: UNITE_G[d.grandeur], verrou: !!d.verrou, coince: !!d.coince, lie: d.pilote ? d.piloteRef : null });
        if (d.sorte === "bruleur") Object.assign(o, { alim: d.alim, grille: d.grille, flamme: flammeDe(d), defaut: !!d.defaut, prog: d.alim && !d.defaut && !d.jamais && !flammeDe(d) ? clamp((t - d.depuis) / Math.max(1, preventDe(d)), 0, 1) : 0 });
        if (d.sorte === "afficheur") Object.assign(o, { alim: d.alim, grille: d.grille, val: d.val, err: d.err, mA: d.mA, r1: d.r1, r2: d.r2, tr: d.tr ? d.tr.ref : null, sonde: d.sonde ? d.sonde.ref : null });
        if (d.sorte === "klaxon") Object.assign(o, { alim: d.alim, grille: d.grille });
        if (d.sorte === "demarreur") Object.assign(o, { alim: d.alim, grille: d.grille, defaut: d.defaut, f: d.fs, cible: d.cible, LI: d.LI.slice(), ordre: d.ordre, prog: clamp(d.fs / 50, 0, 1), fini: finDS(d), ilt: limiteDS(d) });
        if (d.sorte === "potentiometre") o.pos = d.pos;
        // partie opérative : sa position (ou son niveau), et l'état des capteurs qu'elle actionne (null : pas relié)
        const ac = (x) => (x ? !!x.actionne : null);
        if (d.sorte === "chariot") Object.assign(o, { po: 1, pos: d.pos, vit: d.vit, butee: d.butee, cg: ac(d.cG), cd: ac(d.cD), mot: d.mot ? d.mot.ref : null });
        if (d.sorte === "tapis" || d.sorte === "tri") Object.assign(o, { po: 1, pos: d.pos, vit: d.vit, vues: d.vues, bac: d.bac, reste: geoT(d).N ? geoT(d).N - d.entrees : -1, cc: ac(d.cC), mot: d.mot ? d.mot.ref : null });
        if (d.sorte === "tri") Object.assign(o, { r: d.r, bac1: d.bac1, bac2: d.bac2, cote: d.cote, cr: ac(d.cR), cs: ac(d.cS), ev: d.ev ? !!d.ev.alim : null, coince: !!d.coince });
        if (d.sorte === "four") Object.assign(o, { po: 1, temp: d.temp, tvue: d.tvue, porte: d.porte, chauffe: d.chauffe, tmax: clamp(Number(M.parametres(d.principal).tmax) || 300, 30, 1500), chauf: d.chauf ? d.chauf.ref : null, so: d.so ? d.so.ref : null });
        if (d.sorte === "regulateur") Object.assign(o, { alim: d.alim, grille: d.grille, sortie: d.sortie, pv: d.pv, u: d.u, sonde: d.sonde ? d.sonde.ref : null, sp: Number(M.parametres(d.principal).sp) || 0 });
        if (d.sorte === "silo") Object.assign(o, { po: 1, niv: d.niv, r: d.r, tour: d.tour, tours: Math.floor(d.tour + 1e-9), remorque: !!d.remorque, charge: d.charge, sol: d.parTerre > 0.5, force: !!d.force,
          vis: d.mot ? d.mot.ref : null, ev: d.ev ? d.ev.ref : null, tourne: !!(tourne(d.mot) && d.mot.sens === 1 && !d.mot.bloque), ouvre: !!(d.ev && d.ev.alim), refs: { o: d.cO && d.cO.ref, f: d.cF && d.cF.ref, r: d.cR && d.cR.ref, rm: d.cRm && d.cRm.ref, b: d.cB && d.cB.ref } });
        if (d.sorte === "injection") Object.assign(o, { po: 1, debit: d.debit, vol: d.vol, prod: d.prod, bidon: d.bidon, imp: d.imp, sec: !!d.sec, dosage: dosageDe(d), cible: Number(M.parametres(d.principal).cible) || 0,
          cpt: d.cpt ? d.cpt.ref : null, pd: d.pd ? d.pd.ref : null, cptOn: !!(d.cpt && d.cpt.actionne), pompeOn: !!(d.pd && d.pd.alim), coups: d.pd ? d.pd.coups : 0,
          marques: grandeurs.filter((x) => x.pilote === d).map((x) => { const Q = M.parametres(x.principal); return { ref: x.ref, seuil: Number(Q.seuil) || 0, on: !!x.actionne, verrou: !!x.verrou }; }) });
        if (d.sorte === "pompedos") Object.assign(o, { alim: d.alim, entree: !!d.entree, coups: d.coups, ko: !!d.ko });
        if (d.sorte === "teletrans") Object.assign(o, { alim: d.alim, entrees: d.entrees.slice(), alarmes: d.alarmes, ko: !!d.ko });
        if (d.sorte === "chaudiere") Object.assign(o, { po: 1, temp: d.temp, pres: d.pres, niv: d.niv, conso: d.conso, chauffe: d.chauffe, hf: d.hf, pompe: d.alimente, purge: d.purge, soupape: d.soupape, asec: d.asec, noye: d.noye, envers: d.envers,
          ps: clamp(Number(M.parametres(d.principal).soupape) || 10, 0.5, 40), br: d.br ? d.br.ref : null, mot: d.mot ? d.mot.ref : null, flamme: flammeDe(d.br), brDefaut: !!(d.br && d.br.defaut),
          prevent: !!(d.br && d.br.alim && !d.br.defaut && !flammeDe(d.br)),
          marques: grandeurs.filter((x) => x.pilote === d).map((x) => { const Q = M.parametres(x.principal); return { ref: x.ref, g: x.grandeur, seuil: Number(Q.seuil) || 0, on: !!x.actionne, verrou: !!x.verrou }; }) });
        if (d.sorte === "surpresseur") Object.assign(o, { po: 1, pres: d.pres, pm: clamp(Number(M.parametres(d.principal).pmax) || 6, 1, 16), conso: d.conso, vit: d.vitP, envers: d.envers, mot: d.mot ? d.mot.ref : null, tr: d.tr ? d.tr.ref : null });
        if (d.sorte === "cuve") Object.assign(o, { po: 1, niv: d.niv, deborde: d.deborde, vide: d.vide, pompe: debitCuve(d, false) > 0, conso: d.conso, cb: ac(d.cB), ch: ac(d.cH), mot: d.mot ? d.mot.ref : null });
        if (d.sorte === "spbe") Object.assign(o, { po: 1, puits: d.puits / SPBE.puits, bassin: d.bassin / SPBE.bassin, res: d.res / SPBE.res, v1: d.v1, v2: d.v2, v3: d.v3, fuite: d.fuite,
          sol: d.sol, deborde: d.deborde, envers: d.envers, aSec: d.aSec.slice(), pompes: d.mots.map((m, k) => debitSpbe(m, k) > 0), mots: d.mots.map((m) => (m ? m.ref : null)),
          rm4: rm4s.filter((x) => x.po === d).map((x) => ({ ref: x.ref, elec: x.elec, dans: x.dans, rel: actionne(x) })) });
        if (d.sorte === "station") Object.assign(o, { po: 1, niv: d.niv, deborde: d.deborde, vide: d.vide, conso: d.conso, pompes: d.mots.map((m) => pompeSt(m, false) > 0), cn: d.cN.map(ac), mots: d.mots.map((m) => (m ? m.ref : null)) });
        if (d.sorte === "barriere") Object.assign(o, { po: 1, pos: d.pos, vit: d.vit, butee: d.butee, ch: ac(d.cH), cb: ac(d.cB), ca: ac(d.cA), cv: ac(d.cV), voitures: d.voitures.map((v) => v.x), chocV: d.voitures.map((v) => !!v.choc),
          nv: d.voitures.length, passees: d.passees, chocs: d.chocs, surVoiture: d.surVoiture, mot: d.mot ? d.mot.ref : null });
        if (d.sorte === "montecharge") Object.assign(o, { po: 1, pos: d.pos, vit: d.vit, butee: d.butee, cb: ac(d.cB), ch: ac(d.cH), crb: ac(d.cRB), crh: ac(d.cRH), cp: ac(d.cP), porte: d.porte,
          frein: d.frein ? (freinSerre(d) ? "serre" : "desserre") : null, glisse: d.glisse, contreFrein: d.contreFrein,
          danger: d.danger, mot: d.mot ? d.mot.ref : null },
          d.labo ? { labo: true, porteOuverte: d.porteOuverte, machOuverte: !!d.machOuverte, cp1: ac(d.cP1), cp2: ac(d.cP2), cv1: ac(d.cV1), csb: ac(d.cSB), csh: ac(d.cSH), cm: ac(d.cM), surcourse: d.surcourse, surcourses: d.surcourses } : {});
        if (pc.type === "capteur3") Object.assign(o, { alim: d.alim, grille: d.grille });
        if (d.sorte === "commutateur") o.position = M.positions(d.principal)[d.pos] || "";
        if (d.sorte === "transfo3") Object.assign(o, { itPhase: d.itPhase, itDouble: d.itDouble }, d.dyn ? { alim: !!d.alim, grille: !!d.grille, dyn: true } : {});
        if (d.sorte === "gradateur") Object.assign(o, { on: d.on, pos: d.pos, grille: d.grille }, d.cde ? { cde: true, uc: d.uc, f: fracLum({ grad: d }) } : {});
        if (d.sorte === "mesure") o.cav = d.cav.slice();
        if (d.sorte === "disjoncteur" && d.mn) Object.assign(o, { mn: true, mnAlim: !!d.alim });
        if (d.sorte === "harmotris") Object.assign(o, { po: 1, temp: d.temp, tN: d.tN, iN: d.iN, porte: !!d.porte, chaleur: d.chaleur, ventiles: d.ventiles, cp: ac(d.cP), cpRef: d.cP ? d.cP.ref : null,
          th: grandeurs.filter((x) => x.pilote === d).map((x) => ({ ref: x.ref, seuil: Number(M.parametres(x.principal).seuil) || 0, on: !!x.actionne })),
          halos: (d.halos || []).map((x) => ({ ref: x.ref, on: !!x.alim, f: fracLum(x), w: Number(M.parametres(x.principal).watts) || 0 })), vents: (d.vents || []).map((x) => ({ ref: x.ref, on: !!x.alim })), mesN: d.mesN ? d.mesN.ref : null });
        if (d.sorte === "salle") Object.assign(o, { po: 1, temp: d.temp, tLue: d.tLue, vitesse: d.vitesse, souffle: d.souffle,
          chauffe: d.chauffe, public: d.public, ext: d.ext, consigne: d.consigne, ecart: d.ecart, hyst: d.hyst, lampes: d.lampes, sansAir: d.sansAir,
          lux: d.lux, lumN: (d.lumN || []).slice(), lumRefs: d.lum.map((x) => x.ref), mode: d.mode, message: d.message, baes: d.baes.map((b) => ({ ref: b.ref, secours: !!b.secours, alim: !!b.alim })),
          extr: d.extr ? d.extr.ref : null, souf: d.souf ? d.souf.ref : null, api: d.api ? d.api.ref : null, apiActif: !!(d.api && d.api.actif), mA: d.tr ? d.tr.mA : null, trAlim: !!(d.tr && d.tr.alim) });
        if (d.pilote) o.pilote = d.piloteRef;
        if (pc.type === "contact_tno" || pc.type === "contact_tnf") { o.prog = progression(d); o.enCours = o.prog > 0 && o.prog < 1; }
      }
      const appareilsEtat = {};
      for (const d of appareils) {
        if (!d.ref || appareilsEtat[d.ref]) continue;
        const o = { sorte: d.sorte, actionne: actionne(d) };
        for (const k of ["alim", "grille", "declenche", "ferme", "fondu", "fondus", "appuye", "maintenu", "actionne", "etatM", "sens", "couplage", "w", "terre", "delai",
          "run", "actif", "entrees", "sorties", "aq", "fs", "cible", "defaut", "LI", "ai1", "ordre", "fRef", "origine", "pos", "molette", "deux",
          "vit", "butee", "butees", "niv", "conso", "deborde", "debords", "vide", "envers", "piloteRef", "bloque", "vues", "bac", "entrees", "r", "bac1", "bac2", "cote", "coince",
          "passees", "chocs", "surVoiture", "porte", "dangers", "danger", "brusques", "main", "alarme", "pointe", "dem", "sorties", "discord", "soude", "c1", "c2", "glisse", "glissades", "contreFrein", "forcages", "chutes",
          "pres", "vitP", "pic", "creux", "ecart", "mA", "x", "ai3", "pv", "pidU", "pidE", "pidI", "temp", "tvue", "chauffe", "sortie", "u",
          "verrou", "val", "err", "r1", "r2", "purge", "soupape", "soupapes", "asec", "asecs", "noye", "nPic", "nCreux", "alimente", "bascule", "secours", "debit", "vol", "prod", "bidon", "imp", "coups", "entree", "sec",
          "on", "cav", "tN", "iN", "chaleur", "ventiles", "labo", "porteOuverte", "machOuverte", "surcourse", "surcourses"]) if (d[k] !== undefined) o[k] = Array.isArray(d[k]) ? d[k].slice() : d[k];
        if (d.sorte === "disjoncteur" && d.mn) o.mn = true;
        if (d.sorte === "variateur" && M.parametres(d.principal).r2 === "frein") o.r2frein = freinVar(d);   // R2 en logique de frein : fermé
        if (d.sorte === "barriere") o.voitures = d.voitures.length;
        if (d.sorte === "pompedos") o.ko = !!d.ko;
        if (d.sorte === "teletrans") { o.ko = !!d.ko; o.entrees = d.entrees.slice(); o.alarmes = d.alarmes; }
        if (d.sorte === "silo") Object.assign(o, { niv: d.niv, r: d.r, tours: Math.floor(d.tour + 1e-9), remorque: !!d.remorque, chargeKg: d.charge, parTerre: d.parTerre, bourrages: d.bourrages, force: !!d.force, charges: d.charges });
        if (d.sorte === "injection") { o.dosage = dosageDe(d); o.mesure = Math.max(0, d.vol - d.vol0); }   // l'eau passée depuis « Mesurer » (m³)
        if (d.sorte === "station") o.pompes = d.mots.map((m) => pompeSt(m, false) > 0);
        if (d.sorte === "spbe") Object.assign(o, { puits: (d.puits / SPBE.puits) * 100, bassin: (d.bassin / SPBE.bassin) * 100, reservoir: (d.res / SPBE.res) * 100, pompes: d.mots.map((m, k) => debitSpbe(m, k) > 0),
          v1: d.v1, v2: d.v2, v3: d.v3, fuite: d.fuite, sol: d.sol, aSec: d.aSec.slice() });
        if (d.sorte === "rm4") Object.assign(o, { eau: d.eau, dans: d.dans, inverse: !!d.inverse, sensib: d.sensib, rel: actionne(d) });
        if (d.sorte === "commutateur") o.position = M.positions(d.principal)[d.pos] || "";
        if (d.sorte === "salle") Object.assign(o, { temp: d.temp, tLue: d.tLue, vitesse: d.vitesse, souffle: d.souffle, chauffe: d.chauffe, public: d.public, ext: d.ext,
          consigne: d.consigne, ecart: d.ecart, hyst: d.hyst, lampes: d.lampes, sansAir: d.sansAir, lux: d.lux, mode: d.mode, message: d.message });
        if (d.sorte === "baes") Object.assign(o, { repos: !!d.repos, force: !!d.force, charge: !!d.charge });
        if (d.sorte === "telecommande") Object.assign(o, { reserve: !!d.reserve, led: d.led && t < d.led.t0 + 5000 - 1e-6 ? d.led.sorte : null });
        if (d.sorte === "gradateur" && d.cde) Object.assign(o, { cde: true, uc: d.uc, f: fracLum({ grad: d }) });
        if (d.sorte === "automate" && tsxDe(d)) Object.assign(o, { mA: d.mA, iw: d.iw });
        if (A_BOBINE.has(d.sorte)) o.prog = progression(d);
        if (d.sorte === "automate") { o.api = d.api.etat(); o.erreurs = d.api.erreurs.length; o.ko = [...d.ko]; }
        if (d.sorte === "moteur" && d.var) { if (d.var.sorte === "demarreur") o.demarreur = d.var.ref; else o.variateur = d.var.ref; }
        if (d.sorte === "demarreur") { o.fini = finDS(d); o.ilt = limiteDS(d); }
        if (d.sorte === "regulateur") o.sonde = d.sonde ? d.sonde.ref : null;
        if (d.sorte === "bruleur") o.flamme = flammeDe(d);
        if (d.sorte === "afficheur") { o.tr = d.tr ? d.tr.ref : null; o.sonde = d.sonde ? d.sonde.ref : null; }
        if (GRANDEUR[d.sorte]) { o.grandeur = d.grandeur; o.valeur = d.pilote ? valeurGrandeur(d.pilote, d.grandeur) : null; }
        if (d.sorte === "chaudiere") { o.flamme = flammeDe(d.br); o.br = d.br ? d.br.ref : null; }
        if (d.sorte === "four" || d.sorte === "surpresseur" || d.sorte === "cuve") o.perf = resumePerf(d);
        if (d.sorte === "moteur") o.defauts = [...(isoDef.get(d) || [])];
        if (d.sorte === "irve") { o.branche = d.branche; o.charge = d.alim && d.branche; }
        appareilsEtat[d.ref] = o;
      }
      const recents = new Set();
      for (const c of courts) if (t - c.t < 2500) for (const n of c.noeuds) recents.add(n);
      if (pcRes) pieceEtat[pcRes.id] = Object.assign(pieceEtat[pcRes.id] || {}, { cale, groupe: !!GROUPE });
      const phases = {};   // les sorties d'un démarreur portent les phases du réseau : la page les colore comme elles
      for (const d of demarreurs) if (d.k && sortieVar(d)) for (const b of ["U", "V", "W"]) phases[d.k + ":" + b] = INFO[d.k + ":" + b].ph;
      return { t, defaut: !!defaut, coupe, cale, phases, slt: SLT, itPhase, noeuds, court: [...recents], pieces: pieceEtat, appareils: appareilsEtat, messages: messages(), journal: journal.slice() };
    }
    /* ----- le voltmètre (haute impédance) : ce qu'il lit entre deux bornes ----- */
    const voit = [];   // il « voit à travers » les récepteurs, les enroulements des moteurs, les entrées des automates
    for (const ch of charges) if (!ch.coupee) voit.push([ch.n1, ch.n2]);
    for (const { pc } of moteurs) {
      const b = (id) => nd(pc, id);
      if (pc.type === "moteur") voit.push([b("U"), b("V")], [b("V"), b("W")], [b("W"), b("U")]);
      else if (pc.type === "moteur2v") voit.push([b("1U"), b("2U")], [b("2U"), b("1V")], [b("1V"), b("2V")], [b("2V"), b("1W")], [b("1W"), b("2W")], [b("2W"), b("1U")]);
      else voit.push([b("U1"), b("U2")], [b("V1"), b("V2")], [b("W1"), b("W2")]);
    }
    for (const pc of pieces) {
      if (pc.type === "automate") { const cm = M.parametres(pc).alim === "230" ? "m0" : "COM"; for (let k = 0; k < 8; k++) voit.push([nd(pc, "I" + k), nd(pc, cm)]); voit.push([nd(pc, "p24"), nd(pc, "m0")]); }
      else if (pc.type === "transfo") voit.push([nd(pc, "s1"), nd(pc, "s2")]);
      else if (pc.type === "variateur") for (const li of ["LI1", "LI2", "LI3", "LI4"]) voit.push([nd(pc, li), nd(pc, "COM")]);
      else if (pc.type === "demarreur") voit.push([nd(pc, "RUN"), nd(pc, "COM")]);
    }
    const voitOk = voit.filter(([x, y]) => x >= 0 && y >= 0);
    function vu(n) {   // le potentiel d'un point, vu par le voltmètre
      if (!dernier || n < 0) return { k: "air" };
      const { uf, m } = dernier, r0 = uf.find(n), e0 = m.get(r0);
      if (e0 && e0.size) { const p0 = potEns(e0); return p0 ? { k: "pot", p: p0 } : { k: "court" }; }
      const va = vNoeud(uf, m, n, null, 0);
      if (typeof va === "number" && !Number.isNaN(va)) return { k: "dc", v: va };
      const vus = new Set([r0]), file = [r0], pots = new Set();   // point en l'air : on regarde à travers les récepteurs
      while (file.length) {
        const r = file.shift();
        for (const [x, y] of voitOk) {
          const rx = uf.find(x), ry = uf.find(y), autre = rx === r ? ry : ry === r ? rx : -1;
          if (autre < 0 || vus.has(autre)) continue;
          vus.add(autre);
          const e = m.get(autre);
          if (e && e.size) { const p1 = potEns(e); if (p1) pots.add(p1); else for (const p of e) pots.add(p); continue; }
          file.push(autre);
        }
      }
      if (pots.size === 1) return { k: "pot", p: [...pots][0], via: true };
      return pots.size ? { k: "mix", pots: [...pots] } : { k: "air" };
    }
    const enDC = (X) => (X.k === "dc" ? X.v : X.k === "pot" && X.p === "+24" ? 24 : X.k === "pot" && X.p === "0V" ? 0 : null);
    // un point « entre deux potentiels » (à travers des récepteurs) : la moyenne des tensions complexes (récepteurs égaux)
    const ANG = { L1: 0, L2: -120, L3: 120 };
    function phasor(p) {
      const i = info(p); if (!i) return null;
      const pol = (m, a) => ({ re: m * Math.cos(a * Math.PI / 180), im: m * Math.sin(a * Math.PI / 180) });
      if (i.net === "R" || i.net === "PE") return Object.assign(i.chaud ? pol(230, ANG[p] || 0) : { re: 0, im: 0 }, { sys: "R" });
      if (i.net === "DC") return { re: p === "+24" ? 24 : 0, im: 0, sys: "DC" };
      if (i.net.indexOf("T:") === 0) return { re: i.chaud ? i.v : 0, im: 0, sys: i.net };
      if (i.net.indexOf("V:") === 0) return Object.assign(pol(230 * clamp(Math.abs((i.var && i.var.fs) || 0) / 50, 0, 1), [0, -120, 120][i.ph]), { sys: i.net });
      if (i.net.indexOf("Y:") === 0) return Object.assign(i.chaud ? pol(i.v / Math.sqrt(3), [0, -120, 120][i.ph] + 30) : { re: 0, im: 0 }, { sys: i.net });   // Dyn11 : en avance de 30°
      return null;
    }
    function phasorDe(X) {
      if (X.k === "dc") return { re: X.v, im: 0, sys: "DC" };
      if (X.k === "pot") return phasor(X.p);
      if (X.k !== "mix") return null;
      const L = X.pots.map(phasor);
      if (L.some((q) => !q || q.sys !== L[0].sys)) return null;
      return { re: L.reduce((a, q) => a + q.re, 0) / L.length, im: L.reduce((a, q) => a + q.im, 0) / L.length, sys: L[0].sys };
    }
    /* a, b : { piece, borne } (pointe rouge, pointe noire). Rend { v, ac, texte } ; v est signé en continu. */
    function mesurer(a, b) {
      const n1 = a ? nd({ id: a.piece }, a.borne) : -1, n2 = b ? nd({ id: b.piece }, b.borne) : -1;
      if (n1 < 0 || n2 < 0) return { v: null, texte: "—" };
      if (n1 === n2 && dernier && dernier.uf.find(n1) === dernier.uf.find(n2)) return { v: 0, ac: false, texte: "0 V" };
      const A = vu(n1), B = vu(n2);
      if (A.k === "court" || B.k === "court") return { v: null, texte: "court-circuit" };
      const zero = { v: 0, ac: false, texte: "0 V" };
      if (A.k === "air" || B.k === "air") return zero;
      if (A.k === "mix" || B.k === "mix") {   // une tension « partielle », à travers des récepteurs
        const pa = phasorDe(A), pb = phasorDe(B);
        if (!pa || !pb || pa.sys !== pb.sys) return zero;
        if (pa.sys === "DC") { const v = Math.round((pa.re - pb.re) * 10) / 10; return { v, ac: false, texte: v ? `${v < 0 ? "−" : ""}${nf1(Math.abs(v))} V continu` : "0 V" }; }
        const v = Math.round(Math.hypot(pa.re - pb.re, pa.im - pb.im));
        return v ? { v, ac: true, texte: `${v} V ~` } : zero;
      }
      const da = enDC(A), db = enDC(B);
      if (da != null && db != null) { const v = Math.round((da - db) * 10) / 10; return { v, ac: false, texte: v ? `${v < 0 ? "−" : ""}${nf1(Math.abs(v))} V continu` : "0 V" }; }
      if (da != null || db != null) return zero;   // continu d'un côté, alternatif de l'autre : deux circuits séparés
      const u = tension(A.p, B.p);
      if (u.inconnu || !u.v) return zero;
      let v = u.v;
      const iv = info(A.p) && info(A.p).var ? info(A.p).var : info(B.p) && info(B.p).var ? info(B.p).var : null;
      if (iv && iv.sorte === "demarreur") v = Math.round(v * (iv.fs >= 50 ? 1 : 0.3 + 0.7 * clamp(iv.fs / 50, 0, 1)));   // démarreur : la tension monte avec la rampe (de 30 à 100 %)
      else if (iv) v = Math.round(400 * clamp(Math.abs(iv.fs || 0) / 50, 0, 1));   // sortie d'un variateur : la tension suit la fréquence
      return { v, ac: true, texte: `${v} V ~` };
    }
    /* ----- consignation : couper l'alimentation générale (réseau et repères), et la remettre -----
       La vérification d'absence de tension (VAT) se fait au voltmètre : mesurerAvant(a, b) dit ce qu'on lisait juste avant la coupure. */
    function couper(v) {
      v = !!v; if (v === coupe) return false;
      if (v) avant = dernier; else { avant = null; for (const d of appareils) if (d.main) d.main = false; }
      coupe = v; log("info", v ? "Alimentation coupée (consignation)." : "Alimentation remise.");
      evaluer(); return true;
    }
    function mesurerAvant(a, b) {
      if (!avant) return { v: null, texte: "—" };
      const cur = dernier; dernier = avant;
      try { return mesurer(a, b); } finally { dernier = cur; }
    }
    /* ----- l'ohmmètre : la résistance entre deux bornes, avec les contacts dans leur état du moment -----
       Les contacts fermés, les fils et les fusibles bons : 0 Ω ; un contact ouvert ou coupé : OL (l'infini). Les récepteurs :
       bobine de contacteur 0,1·U²/8 VA en alternatif (661 Ω en 230 V), U²/8 en continu (72 Ω en 24 V) ; de relais, 3 VA ;
       voyant (filament froid) U²/1,5 W/8 ; électrovanne 0,2·U²/5 VA (U²/5 en continu) ; transformateur 0,04·U²/100 VA au
       primaire et au secondaire ; enroulement de moteur 6,6 Ω / P (kW) : 3 Ω pour 2,2 kW (6 Ω entre deux bornes, en étoile).
       Capteurs 3 fils, automates, variateurs (l'électronique) : OL. Deux bornes reliées au même repère (N, L1, +24 V…) sont
       sur le même conducteur. sousTension : une pointe touche un point relié à une source (ce qu'il ne faut jamais faire). */
    function rCharge(ch) {
      const c = ch.cote || { v: 230, ac: true }, U = c.v || 230;
      if (ch.sorte === "bobine") { const S = ch.d.sorte === "contacteur" ? 8 : 3; return (c.ac ? 0.1 : 1) * U * U / S; }
      if (ch.sorte === "voyant") return U * U / 1.5 / 8;
      if (ch.sorte === "klaxon") return U * U / 10;
      if (ch.sorte === "prise") { const w = Number(M.parametres(ch.pc).charge) || 0; return w > 0 ? U * U / w : Infinity; }   // l'appareil branché ; luminaire et BAES : de l'électronique (OL)
      if (ch.sorte === "ev") return (c.ac ? 0.2 : 1) * U * U / 5;
      if (ch.sorte === "transfo") return 0.04 * U * U / 100;
      if (ch.sorte === "mn") return 0.1 * U * U / 5;
      if (ch.sorte === "ventilateur") return 0.3 * U * U / Math.max(1, Number(M.parametres(ch.pc).watts) || 40);
      return Infinity;
    }
    function resistance(a, b) {
      const n1 = a ? nd({ id: a.piece }, a.borne) : -1, n2 = b ? nd({ id: b.piece }, b.borne) : -1;
      if (n1 < 0 || n2 < 0) return { r: null, texte: "—", sousTension: false };
      const sous = vu(n1).k !== "air" || vu(n2).k !== "air", u = sous ? mesurer(a, b) : { v: 0 };
      const uf = unir(null), rep = new Map();
      for (const src of sources) if (src.renvoi && src.n >= 0) { if (rep.has(src.pot)) uf.union(rep.get(src.pot), src.n); else rep.set(src.pot, src.n); }
      const ra = uf.find(n1), rb = uf.find(n2);
      let r = 0;
      if (ra !== rb) {
        const E = [];
        const ajoute = (x, y, R) => { if (x < 0 || y < 0 || !(R < Infinity)) return; const p = uf.find(x), q = uf.find(y); if (p !== q) E.push([p, q, Math.max(R, 1e-6)]); };
        for (const ch of charges) if (!ch.coupee && !ch.d.grille) ajoute(ch.n1, ch.n2, rCharge(ch));
        for (const [d, S] of isoDef) if (d.principal) for (const b of S) ajoute(nd(d.principal, b), nd(d.principal, "PE"), 0.5);   // défaut franc
        for (const pc of pieces) if (pc.type === "transfo" && devDe.get(pc.id)) { const sec = Number(M.parametres(pc).sec) || 24; ajoute(nd(pc, "s1"), nd(pc, "s2"), 0.04 * sec * sec / 100); }
        for (const { pc } of moteurs) {
          const Rw = 6.6 / (Number(M.parametres(pc).puissance) || 2.2);
          if (pc.type === "moteur") for (const [x, y] of [["U", "V"], ["V", "W"], ["W", "U"]]) ajoute(nd(pc, x), nd(pc, y), 3 * Rw);   // l'étoile, vue comme un triangle de 3 Rw
          else if (pc.type === "moteur2v") for (const [x, y] of [["1U", "2U"], ["2U", "1V"], ["1V", "2V"], ["2V", "1W"], ["1W", "2W"], ["2W", "1U"]]) ajoute(nd(pc, x), nd(pc, y), Rw / 2);   // six demi-enroulements en triangle
          else for (const k of ["U", "V", "W"]) ajoute(nd(pc, k + "1"), nd(pc, k + "2"), Rw);
        }
        r = resEquivalente(E, ra, rb);
      }
      return { r, texte: txtOhm(r), sousTension: sous, v: u.v || 0, texteV: u.texte || "0 V" };
    }
    function enChemin(refProt, refMoteur) {   // les pôles de refProt portent-ils le courant de refMoteur ?
      const mo = moteurs.find((x) => x.d.ref === refMoteur); if (!mo) return false;
      return condValides.some((c) => c.pc.ref === refProt && (c.prot || c.therm) && c.ferme() && cheminMoteur(mo, c));
    }

    /* ----- les courants (pince ampèremétrique), fil par fil, en phaseurs -----
       Chaque récepteur alimenté fait entrer un courant (un phaseur : intensité et décalage) par ses bornes ; on le fait
       remonter jusqu'à sa source par le plus court chemin de conducteurs fermés (morceaux de fils, contacts, pôles,
       fusibles…) et on l'ajoute à chaque morceau traversé. En phaseurs, les trois phases d'un moteur prises ensemble
       donnent 0, et le courant de ligne d'un moteur en triangle vaut √3 fois celui d'un enroulement.
       Valeurs : moteur In = P / (√3 · 400 V · 0,8 · 0,82) (P : puissance utile, 2,2 kW par défaut) ; 0,8 In en marche,
       jusqu'à 6 In au démarrage direct (le temps qu'il prenne sa vitesse) et 6 In bloqué ; en étoile, le tiers ; sur
       variateur, 0,4 à 0,8 In sans pointe ; bobine de contacteur 8 VA, de relais 3 VA ; voyant 1,5 W ; électrovanne 5 VA ;
       automate 0,15 A ; entrée d'automate ou de variateur 5 mA ; capteur 3 fils 15 mA. */
    const RAC3 = Math.sqrt(3);
    const pol = (r, deg) => ({ re: r * Math.cos((deg * Math.PI) / 180), im: r * Math.sin((deg * Math.PI) / 180) });
    const ANG_PH = [0, -120, 120];
    function vPh(p) {   // le phaseur de tension d'un potentiel (230 V pour une phase ; 0 pour N, PE, 0 V)
      const i = info(p); if (!i) return null;
      if (i.net === "R" || i.net.indexOf("V:") === 0) return i.chaud ? pol(230, ANG_PH[i.ph] || 0) : { re: 0, im: 0 };
      if (i.net.indexOf("T:") === 0) return i.chaud ? { re: i.v, im: 0 } : { re: 0, im: 0 };
      if (i.net.indexOf("Y:") === 0) return i.chaud ? pol(i.v / RAC3, (ANG_PH[i.ph] || 0) + 30) : { re: 0, im: 0 };
      if (i.net === "DC") return i.chaud ? { re: 24, im: 0 } : { re: 0, im: 0 };
      return { re: 0, im: 0 };
    }
    const argDiff = (a, b) => { const A = vPh(a), B = vPh(b); if (!A || !B) return null; const re = A.re - B.re, im = A.im - B.im; return Math.hypot(re, im) < 1e-9 ? null : { deg: (Math.atan2(im, re) * 180) / Math.PI, v: Math.hypot(re, im) }; };
    // le courant nominal ; moteur deux vitesses : celui de la vitesse où il tourne (petite vitesse : sa puissance pv)
    const In = (pc, d) => ((Number(pc.type === "moteur2v" && !(d && d.couplage === "gv") ? M.parametres(pc).pv : M.parametres(pc).puissance) || 2.2) * 1000) / (RAC3 * 400 * 0.8 * 0.82);
    /* le courant de ligne d'un moteur (A) et son déphasage (°), d'après son état ; null s'il ne consomme rien.
       Démarreur progressif : pendant la rampe, le courant reste à la limite réglée (ILt fois In), puis il retombe à 0,8 In. */
    function courantMoteur(pc, d) {
      const marche = d.etatM === "marche" || d.etatM === "surtension";
      if (!marche && d.etatM !== "2ph") return null;
      const iN = In(pc, d), cible = Math.abs(d.niveau || 1) * (d.var ? Math.abs(d.var.fs) / 50 : 1);
      let I, phi;
      if (d.etatM === "2ph" || d.bloque) { I = 6 * iN * (d.etatM === "2ph" ? 0.87 : 1); phi = 72; }
      else if (d.var && d.var.sorte === "demarreur") {
        const ds = d.var, r = clamp(Math.abs(ds.fs) / 50, 0, 1), k = limiteDS(ds);
        if (ds.cible > 0 && r < 1) { I = iN * Math.max(0.8, Math.min(k * Math.min(1, r / 0.05), 0.8 + (k - 0.8) * Math.min(1, (1 - r) / 0.08))); phi = 55; }
        else if (ds.cible > 0) { I = 0.8 * iN; phi = 37; }
        else { I = iN * (0.5 + 0.3 * r); phi = 45; }   // arrêt en douceur (rampe DEC)
        return { I, phi, iN };   // le démarreur limite le courant de ligne, quel que soit le couplage
      }
      else if (d.var) { I = iN * (0.4 + 0.4 * Math.abs(d.w)) + (Math.abs(cible - Math.abs(d.w)) > 0.05 ? 0.3 * iN : 0); phi = 37; }
      else { const lag = Math.max(0, 1 - Math.abs(d.w) / Math.max(0.05, cible)); I = iN * (0.8 + 5.2 * lag); phi = 37 + 35 * lag; }
      if (d.couplage === "etoile") I /= 3;
      return { I, phi, iN };
    }
    function courants() {
      if (!dernier) evaluer();
      const { uf, m } = dernier, pot = (n) => potDe(uf, m, n);
      const cle = (x, y) => x + "," + y, adj = new Map(), segs = [];
      const lien = (a, b, o) => { const e = Object.assign({ a, b, re: 0, im: 0 }, o); for (const k of [a, b]) (adj.get(k) || adj.set(k, []).get(k)).push(e); return e; };
      // les points de chaque pièce, et les points « où l'on se raccorde » : bouts de fils et bornes
      const pts = new Map();
      for (const pc of pieces) { const o = {}; for (const b of M.bornesAbs(pc)) o[b.id] = cle(b.x, b.y); pts.set(pc.id, o); }
      const fils = (s.fils || []).filter((f) => f.pts && f.pts.length >= 2 && !(panne && panne.fil === f.id));
      const raccords = new Set();
      for (const f of fils) { const a = f.pts[0], z = f.pts[f.pts.length - 1]; raccords.add(cle(a[0], a[1])); raccords.add(cle(z[0], z[1])); }
      for (const [, o] of pts) for (const k of Object.values(o)) raccords.add(k);
      for (const f of fils) for (let i = 1; i < f.pts.length; i++) {   // chaque segment, coupé aux raccords qui sont dessus
        const A = f.pts[i - 1], B = f.pts[i], dx = Math.sign(B[0] - A[0]), dy = Math.sign(B[1] - A[1]), n = Math.abs(B[0] - A[0]) + Math.abs(B[1] - A[1]);
        const L = [];
        if (dx && dy) L.push(A, B);
        else for (let k = 0; k <= n; k++) { const x = A[0] + dx * k, y = A[1] + dy * k; if (k === 0 || k === n || raccords.has(cle(x, y))) L.push([x, y]); }
        for (let j = 1; j < L.length; j++) segs.push(lien(cle(L[j - 1][0], L[j - 1][1]), cle(L[j][0], L[j][1]), { fil: f.id, x1: L[j - 1][0], y1: L[j - 1][1], x2: L[j][0], y2: L[j][1], n: net.fil[f.id] }));
      }
      const liensApp = [];   // les conducteurs fermés des appareils (pôles, contacts) : leur courant va de b1 vers b2
      for (const c of condValides) if (c.b1 != null && c.b2 != null && c.ferme()) { const o = pts.get(c.pc.id); if (o && o[c.b1] && o[c.b2]) liensApp.push(lien(o[c.b1], o[c.b2], { app: c.pc.id, b1: c.b1, b2: c.b2 })); }
      // les sources : quel potentiel, à quel point
      const srcPts = new Map(), ajSrc = (pc, b, p) => { const o = pts.get(pc.id); if (o && o[b]) (srcPts.get(o[b]) || srcPts.set(o[b], []).get(o[b])).push(p); };
      for (const pc of pieces) {
        const d = devDe.get(pc.id), P = M.parametres(pc);
        if (pc.type === "alim") ajSrc(pc, "a", POT_ALIM[P.pot] || "L1");
        else if (pc.type === "reseau") for (const id of ["L1", "L2", "L3", "N", "PE"]) ajSrc(pc, id, id);
        else if (pc.type === "transfo" && d && d.pots) { ajSrc(pc, "s2", d.pots[0]); ajSrc(pc, "s1", d.pots[1]); }
        else if ((pc.type === "variateur" || pc.type === "demarreur") && d && d.k) { ["U", "V", "W"].forEach((b) => ajSrc(pc, b, d.k + ":" + b)); ajSrc(pc, "P24", "+24"); ajSrc(pc, "COM", "0V"); }
        else if (pc.type === "transfo3" && d && d.dyn) { ["U", "V", "W"].forEach((b) => ajSrc(pc, "2" + b, d.k + ":" + b)); ajSrc(pc, "2N", d.k + ":N"); }
      }
      // ce que chaque borne fait entrer (phaseurs)
      const inj = [], bornes = {};
      const entre = (pc, b, I) => { const o = pts.get(pc.id); if (!o || !o[b] || !I) return; inj.push([o[b], I, pot(nd(pc, b))]); const x = (bornes[pc.id] = bornes[pc.id] || {}); const q = x[b] || { re: 0, im: 0 }; x[b] = { re: q.re + I.re, im: q.im + I.im }; };
      const neg = (I) => ({ re: -I.re, im: -I.im });
      const dipole = (pc, b1, b2, A, phi) => { const g = argDiff(pot(nd(pc, b1)), pot(nd(pc, b2))); if (!g) return; const I = pol(A, g.deg - phi); entre(pc, b1, I); entre(pc, b2, neg(I)); };
      const VA = { bobine: (pc) => (pc.type === "bobine" ? 8 : 3), voyant: () => 1.5, ev: () => 5, capteur3: () => 0.36, module: () => 3, frein: () => 40, ssr: () => 0.3, regulateur: () => 5, chauffage: (pc) => (Number(M.parametres(pc).puissance) || 2) * 1000,
        klaxon: () => 10, afficheur: () => 4, bruleur: (pc) => { const d = devDe.get(pc.id); return d && flammeDe(d) ? 250 : 180; },   // brûleur : son ventilateur, et l'allumage
        luminaire: (pc) => { const P = M.parametres(pc); return Math.max(1, Number(P.watts) || 36) * Math.max(1, Number(P.nb) || 1) / 0.95 * fracLum(devDe.get(pc.id)); }, prise: (pc) => Number(M.parametres(pc).charge) || 0, baes: () => 2, pompedos: () => 30, teletrans: () => 10,
        mn: () => 8, ventilateur: (pc) => Number(M.parametres(pc).watts) || 40 };
      const secondaire = new Map();   // transformateur : la puissance de ce qu'il alimente
      for (const ch of charges) {
        if (!ch.d.alim || ch.sorte === "transfo" || ch.sorte === "transfo3" || !VA[ch.sorte]) continue;
        const lumR = ch.sorte === "luminaire" && M.parametres(ch.pc).techno === "halogene";   // une lampe halogène : un courant en phase
        const va = VA[ch.sorte](ch.pc), phi = ch.sorte === "voyant" || ch.sorte === "chauffage" || ch.sorte === "prise" || ch.sorte === "baes" || ch.sorte === "teletrans" || lumR || !ch.cote.ac ? 0 : ch.sorte === "luminaire" ? 18 : ch.sorte === "pompedos" ? 30 : ch.sorte === "ventilateur" ? 40 : 60;   // luminaire LED : cos φ 0,95
        if (!(va > 0)) continue;
        dipole(ch.pc, ch.b1, ch.b2, va / ch.cote.v, phi);
        const p1 = pot(ch.n1) || "", p2 = pot(ch.n2) || "", k = [p1, p2].find((x) => x.indexOf("T:") === 0 || x.indexOf("Y:") === 0);
        if (k) { const kk = k.indexOf("Y:") === 0 ? k.replace(/:[UVWN]$/, "") : k.replace(/[+-]$/, ""); secondaire.set(kk, (secondaire.get(kk) || 0) + va); }
      }
      for (const ch of charges) if (ch.sorte === "transfo" && ch.d.alim) { const va = (secondaire.get("T:" + ch.d.cle) || 0) + 3; dipole(ch.pc, "p1", "p2", va / ch.cote.v, 30); }
      for (const ch of charges) if (ch.sorte === "transfo3" && ch.d.alim && ch.d.k) {   // le primaire d'un Dyn : ce que prend son secondaire, sur les trois phases
        const va = (secondaire.get(ch.d.k) || 0) + 20;
        ["1U", "1V", "1W"].forEach((b) => { const g = argDiff(pot(nd(ch.pc, b)), "N"); if (g) entre(ch.pc, b, pol(va / (RAC3 * 400), g.deg - 20)); });
      }
      // les moteurs
      const parVar = new Map(), parDS = new Map();
      for (const { pc, d } of moteurs) {
        const c = courantMoteur(pc, d); if (!c) continue;
        const I = c.I, phi = c.phi;
        if (d.var && d.var.sorte === "demarreur") { const q = parDS.get(d.var) || { I: 0, IP: 0 }; q.I += I; q.IP += I * phi; parDS.set(d.var, q); }   // le démarreur laisse passer le courant du moteur
        else if (d.var) parVar.set(d.var, (parVar.get(d.var) || 0) + I * Math.abs(d.w) * 0.9);
        if (pc.type === "moteur") {
          const B = ["U", "V", "W"], P = B.map((b) => pot(nd(pc, b)));
          if (d.etatM === "2ph") { const i = B.filter((b, k) => P[k] && vPh(P[k]) && Math.hypot(vPh(P[k]).re, vPh(P[k]).im) > 1); if (i.length === 2) dipole(pc, i[0], i[1], I, phi); }
          else B.forEach((b, k) => { const g = argDiff(P[k], "N"); if (g) entre(pc, b, pol(I, g.deg - phi)); });
        } else if (pc.type === "moteur2v") {
          // petite vitesse : comme un moteur, par 1U 1V 1W ; grande vitesse : par 2U 2V 2W, chaque courant se partage entre ses deux
          // demi-enroulements (2U au milieu de 1U-1V, 2V de 1V-1W, 2W de 1W-1U) et ressort par les coins reliés : par 1U, −J(2V)/2…
          const B1 = ["1U", "1V", "1W"], B2 = ["2U", "2V", "2W"];
          if (d.etatM === "2ph") { const i = []; for (const x of B1.concat(B2)) { const q = pot(nd(pc, x)); if (q && vPh(q) && Math.hypot(vPh(q).re, vPh(q).im) > 1 && !i.some((y) => pot(nd(pc, y)) === q)) i.push(x); } if (i.length >= 2) dipole(pc, i[0], i[1], I, phi); }
          else if (d.couplage === "pv") B1.forEach((x) => { const g = argDiff(pot(nd(pc, x)), "N"); if (g) entre(pc, x, pol(I, g.deg - phi)); });
          else if (d.couplage === "gv") {
            const J = B2.map((x) => { const g = argDiff(pot(nd(pc, x)), "N"); return g ? pol(I, g.deg - phi) : null; });
            if (J.every(Boolean)) { B2.forEach((x, k) => entre(pc, x, J[k])); [["1U", 1], ["1V", 2], ["1W", 0]].forEach(([x, k]) => entre(pc, x, { re: J[k].re / 2, im: J[k].im / 2 })); }
          }
        } else if (d.couplage === "etoile") ["U", "V", "W"].forEach((x) => { const g = argDiff(pot(nd(pc, x + "1")), "N"); if (g) { const J = pol(I, g.deg - phi); entre(pc, x + "1", J); entre(pc, x + "2", neg(J)); } });
        else if (d.couplage === "triangle") ["U", "V", "W"].forEach((x) => dipole(pc, x + "1", x + "2", I / RAC3, phi));
      }
      // les batteries de condensateurs : Q (kvar) sous 400 V, le courant en avance d'un quart de tour sur la tension
      for (const pc of pieces) if (pc.type === "condensateurs") {
        const d = devDe.get(pc.id); if (!d || !d.alim) continue;
        const I = (Math.max(0, Number(M.parametres(pc).q) || 0) * 1000) / (RAC3 * 400);
        ["L1", "L2", "L3"].forEach((b) => { const g = argDiff(pot(nd(pc, b)), "N"); if (g) entre(pc, b, pol(I, g.deg + 90)); });
      }
      // les bornes de recharge en charge : leur puissance sous 230 V (une phase) ou 400 V (trois phases), cos φ = 1
      for (const pc of pieces) if (pc.type === "irve") {
        const d = devDe.get(pc.id); if (!d || !d.alim || !d.branche) continue;
        if (irveMono(pc)) dipole(pc, "L", "N", irveI(pc), 0);
        else ["L1", "L2", "L3"].forEach((b) => { const g = argDiff(pot(nd(pc, b)), "N"); if (g) entre(pc, b, pol(irveI(pc), g.deg)); });
      }
      for (const [v, q] of parDS) { const pc = v.principal; if (pc) { const phi = q.IP / Math.max(1e-9, q.I); ["L1", "L2", "L3"].forEach((b) => { const g = argDiff(pot(nd(pc, b)), "N"); if (g) entre(pc, b, pol(q.I + 0.02, g.deg - phi)); }); } }
      for (const [v, I] of parVar) { const pc = v.principal; if (pc) ["L1", "L2", "L3"].forEach((b) => { const g = argDiff(pot(nd(pc, b)), "N"); if (g) entre(pc, b, pol(I + 0.05, g.deg - 10)); }); }
      // l'automate (son alimentation et ses entrées), les entrées du variateur
      for (const d of automates) {
        const pc = d.principal; if (!pc) continue;
        if (d.alim) dipole(pc, "p24", "m0", 0.15, 0);
        d.entrees.forEach((on, k) => { if (on) dipole(pc, "I" + k, "COM", 0.005, 0); });
      }
      for (const d of variateurs) { const pc = d.principal; if (pc && d.alim) d.LI.forEach((on, k) => { if (on) entre(pc, "LI" + (k + 1), { re: 0.005, im: 0 }); }); }   // le retour se fait dans le variateur
      if (SLT === "TT") for (const v of isoVivants) if (v.terre) { const g = argDiff(pot(nd(v.pc, v.b)), "N"); if (g) { const I = pol(ID_TT, g.deg); entre(v.pc, v.b, I); entre(v.pc, "PE", neg(I)); } }
      // chaque courant remonte jusqu'à sa source (le plus court chemin de conducteurs fermés)
      for (const [k0, I, p] of inj) {
        if (!p) continue;
        const venu = new Map([[k0, null]]), file = [k0]; let S = null;
        for (let i = 0; i < file.length && !S; i++) {
          const u = file[i];
          if ((srcPts.get(u) || []).includes(p)) { S = u; break; }
          for (const e of adj.get(u) || []) { const v = e.a === u ? e.b : e.a; if (!venu.has(v)) { venu.set(v, { u, e }); file.push(v); } }
        }
        for (let v = S; v != null && venu.get(v);) { const { u, e } = venu.get(v); const sg = e.a === v ? 1 : -1; e.re += sg * I.re; e.im += sg * I.im; v = u; }
      }
      const ac = (n) => { const p = n == null ? null : pot(n), i = p && info(p); return !(i && i.net === "DC"); };
      return {
        segments: segs.map((e) => ({ fil: e.fil, x1: e.x1, y1: e.y1, x2: e.x2, y2: e.y2, re: e.re, im: e.im, I: Math.hypot(e.re, e.im), ac: ac(e.n) })),
        bornes,   // pièce → borne → phaseur du courant qui entre par cette borne
        In: Object.fromEntries(moteurs.map(({ pc, d }) => [pc.id, In(pc, d)])),
        // pour l'analyseur de réseau : le courant de chaque pôle fermé (de b1 vers b2), et la tension (phaseur, par rapport au neutre) de chaque borne
        poles: liensApp.reduce((o, e) => { (o[e.app] = o[e.app] || []).push({ b1: e.b1, b2: e.b2, re: e.re, im: e.im }); return o; }, {}),
        tensions: pieces.reduce((o, pc) => { const q = {}; for (const b of M.bornesAbs(pc)) { const p = pot(nd(pc, b.id)), v = p ? vPh(p) : null; if (v) q[b.id] = v; } o[pc.id] = q; return o; }, {})
      };
    }
    /* ----- les harmoniques : ce que lit l'analyseur de réseau à chaque point de mesure (harmo.js) -----
       Le réseau de puissance est refait pour le calcul : les conducteurs fermés (fils, contacts, pôles) réunissent des nœuds ; les
       selfs, les condensateurs, les cavaliers des points de mesure (1 mΩ), les charges résistives sont des impédances ; un
       transformateur Dyn, trois enroulements couplés ; le réseau de la salle, trois f.é.m. derrière leur impédance (le neutre et la
       terre aussi) ; les lampes, les ventilateurs, l'entrée d'un variateur (pont de diodes) tirent leur courant (sources de courant).
       L'entrée d'un variateur : ses bosses de courant s'élargissent avec la réactance en amont (sa self de ligne, la self
       anti-harmonique), calculée sur le réseau lui-même ; sa puissance suit sa vitesse (moteur peu chargé). */
    const mesures = appareils.filter((d) => d.sorte === "mesure" && d.principal), gradateurs = appareils.filter((d) => d.sorte === "gradateur" && d.principal);
    const ANG_H = [0, -120, 120];
    let cacheH = null;
    function cleHarmo() {
      let x = coupe || cale || defaut ? "x" : "";
      for (const c of condValides) x += c.ferme() ? "1" : "0";
      x += "|"; for (const ch of charges) x += ch.d.alim ? "1" : "0";
      for (const d of gradateurs) x += "|" + (d.on ? 1 : 0) + ":" + Math.round(d.pos * 200);
      for (const d of variateurs) x += "|" + Math.round(Math.abs(d.fs)) + (d.alim ? "a" : "");
      return x;
    }
    function calculerHarmo() {
      if (!HA) return null;
      if (!dernier) evaluer();
      const cle = cleHarmo();
      if (cacheH && cacheH.cle === cle) return cacheH.r;
      const W = HA.W, uf = new UF(NB);
      for (const c of condValides) if (!c.imp && !c.mes && c.ferme()) uf.union(c.n1, c.n2);
      const rac = (n) => (n < 0 ? -1 : uf.find(n));
      const Z = [], SRC = [], TR = [], CH = [], VARS = [], brMes = new Map();
      if (!coupe && !cale && !defaut) for (const pc of pieces) {   // le réseau de la salle (et ses repères de potentiel)
        const P = M.parametres(pc);
        const src = (b, pot) => {
          const n = nd(pc, b); if (n < 0) return;
          const k = { L1: 0, L2: 1, L3: 2 }[pot];
          if (pot === "PE") SRC.push({ a: rac(n), e: () => [0, 0], z: () => [RES_H.terre, 0] });
          else SRC.push({ a: rac(n), e: (h) => (h === 1 && k != null ? HA.pol(230, (ANG_H[k] * Math.PI) / 180) : [0, 0]), z: (h) => [RES_H.r, RES_H.x * h] });
        };
        if (pc.type === "reseau") for (const id of ["L1", "L2", "L3", "N", "PE"]) src(id, id);
        else if (pc.type === "alim" && /^(L|N|L1|L2|L3|PE)$/.test(P.pot)) src("a", POT_ALIM[P.pot]);
      }
      for (const c of condValides) if (c.ferme()) {
        if (c.imp) { const L = c.imp.mH / 1000, R = Math.max(0.02, (W * L) / 25); Z.push({ a: rac(c.n1), b: rac(c.n2), z: (h) => [R, W * L * h] }); }
        else if (c.mes) { const e = { a: rac(c.n1), b: rac(c.n2), z: () => [1e-3, 0] }; Z.push(e); brMes.set(c, e); }
      }
      for (const pc of pieces) if (pc.type === "condensateur" && !(panne && panne.piece === pc.id && !panne.sorte)) {
        const C = Math.max(0.01, Number(M.parametres(pc).uF) || 1) * 1e-6;
        Z.push({ a: rac(nd(pc, "a")), b: rac(nd(pc, "b")), z: (h) => [0.05, -1 / (W * C * h)] });
      }
      for (const ch of charges) {
        if (ch.coupee || ch.d.grille || ch.n1 < 0 || ch.n2 < 0) continue;
        const P = M.parametres(ch.pc), a = rac(ch.n1), b = rac(ch.n2);
        if (ch.sorte === "prise") { const w = Number(P.charge) || 0; if (w > 0) Z.push({ a, b, z: () => [(230 * 230) / w, 0] }); }
        else if (ch.sorte === "chauffage") { const u = ch.cote.v || 230, w = Math.max(1, (Number(P.puissance) || 2) * 1000); Z.push({ a, b, z: () => [(u * u) / w, 0] }); }
        else if (!ch.d.alim) continue;
        else if (ch.sorte === "luminaire") {   // la forme de son courant suit sa technologie (et son gradateur)
          const d = ch.d, w = Math.max(0, Number(P.watts) || 0) * Math.max(1, Number(P.nb) || 1), t = P.techno || "led", gr = d.grad;
          const forme = t === "halogene" ? (gr ? "gradateur" : "resistif") : t === "electronique" || t === "magnetique" ? t : "led";
          CH.push({ a, b, S: HA.spectreRecepteur(forme, forme === "gradateur" ? w * fracGrad(gr.pos) : w, { pos: gr ? gr.pos : 1 }) });
        } else if (ch.sorte === "ventilateur") CH.push({ a, b, S: HA.spectreRecepteur("moteur1", Math.max(1, Number(P.watts) || 40)) });
      }
      for (const d of variateurs) {   // l'entrée d'un variateur : un pont de diodes (et son condensateur)
        if (!d.alim || d.grille || !d.principal) continue;
        const ns = ["L1", "L2", "L3"].map((b) => rac(nd(d.principal, b)));
        if (ns.some((x) => x < 0)) continue;
        const mo = moteurs.find((x) => x.d.var === d), v = Math.abs(d.fs) / 50;
        VARS.push({ d, ns, Pw: 40 + (mo && mo.d.etatM === "marche" ? 600 * v * v : 0) });
      }
      for (const pc of pieces) if (pc.type === "transfo3" && M.parametres(pc).couplage === "Dyn11") {   // Dyn11 : chaque enroulement du secondaire face à un enroulement du triangle
        const d = devDe.get(pc.id); if (!d || d.grille) continue;
        const P = M.parametres(pc), u2 = clamp(Number(P.u2) || 230, 24, 1000), S = Math.max(0.1, Number(P.kva) || 2) * 1000, ucc = clamp(Number(P.ucc) || 5, 1, 20) / 100;
        const Zb = (u2 * u2) / S, zr = 0.6 * ucc * Zb, zx = 0.8 * ucc * Zb, N = 400 / (u2 / Math.sqrt(3)), n0 = rac(nd(pc, "2N"));
        [["1U", "1V", "2U"], ["1V", "1W", "2V"], ["1W", "1U", "2W"]].forEach(([p1, p2, s1]) => TR.push({ p1: rac(nd(pc, p1)), p2: rac(nd(pc, p2)), s1: rac(nd(pc, s1)), s2: n0, N, z: (h) => [zr, zx * h] }));
      }
      // les nœuds utiles : ceux qu'on atteint depuis le réseau de la salle par des impédances ou un transformateur
      const adj = new Map(), lier = (x, y) => { if (x < 0 || y < 0 || x === y) return; (adj.get(x) || adj.set(x, []).get(x)).push(y); (adj.get(y) || adj.set(y, []).get(y)).push(x); };
      for (const e of Z) lier(e.a, e.b);
      for (const tr of TR) { lier(tr.p1, tr.p2); lier(tr.s1, tr.s2); lier(tr.p1, tr.s1); }
      const idx = new Map(), file = [];
      for (const q of SRC) if (q.a >= 0 && !idx.has(q.a)) { idx.set(q.a, idx.size); file.push(q.a); }
      for (let i = 0; i < file.length; i++) for (const y of adj.get(file[i]) || []) if (!idx.has(y)) { idx.set(y, idx.size); file.push(y); }
      const I = (x) => (x >= 0 && idx.has(x) ? idx.get(x) : null);   // null : hors du réseau
      const R = { n: idx.size, fuite: 1e-6, z: [], src: [], tr: [], ch: [] };
      for (const e of Z) { const a = I(e.a), b = I(e.b); if (a == null || b == null) continue; e.a = a; e.b = b; e.ok = true; R.z.push(e); }
      for (const q of SRC) { const a = I(q.a); if (a != null) R.src.push({ a, e: q.e, z: q.z }); }
      for (const tr of TR) { const q = [tr.p1, tr.p2, tr.s1, tr.s2].map(I); if (!q.some((x) => x == null)) R.tr.push({ p1: q[0], p2: q[1], s1: q[2], s2: q[3], N: tr.N, z: tr.z }); }
      for (const c of CH) { const a = I(c.a), b = I(c.b); if (a != null && b != null && a !== b) R.ch.push({ a, b, S: c.S, ref: [a, b] }); }
      if (VARS.length && R.n) {   // la réactance vue par chaque variateur (un ampère tiré de sa borne L1, les f.é.m. éteintes)
        const R0 = Object.assign({}, R, { src: R.src.map((q) => ({ a: q.a, e: () => [0, 0], z: q.z })) });
        for (const v of VARS) {
          const q = v.ns.map(I); if (q.some((x) => x == null)) continue;
          const V0 = HA.resoudreRang(R0, 1, [{ a: q[0], b: -1, i: [1, 0] }]), X = Math.abs(V0[q[0]][1]);
          const x = clamp((100 * X * v.Pw) / (3 * 230 * 230), 0.5, 12), S1 = HA.spectreRecepteur("pont6", v.Pw / 3, { x });
          v.x = x;
          q.forEach((a) => R.ch.push({ a, b: -1, S: S1, ref: [a, -1] }));
        }
      }
      const sol = R.n ? HA.resoudre(R) : null;
      // chaque point de mesure : par conducteur, la tension (par rapport à son neutre, ou à celui du réseau) et le courant (son cavalier)
      const zero = () => { const S = {}; for (const h of HA.RANGS) S[h] = [0, 0]; return S; };
      const vSpec = (i) => { const S = {}; for (const h of HA.RANGS) S[h] = sol && i != null ? sol.V[h][i] : [0, 0]; return S; };
      const moins = (A, B) => { const S = {}; for (const h of HA.RANGS) S[h] = HA.sub(A[h], B[h]); return S; };
      const nN = pcRes ? I(rac(nd(pcRes, "N"))) : null, points = {};
      for (const d of mesures) {
        const P = M.parametres(d.principal), L = condValides.filter((c) => c.mes && c.mes.d === d).sort((x, y) => x.i - y.i);
        // la tension : par rapport au neutre du point ; sans neutre, à deux conducteurs (un circuit d'éclairage), entre les deux (le
        // premier est le retour) ; sinon, par rapport au neutre du réseau
        const cN = L.find((c) => c.mes.neutre), deux = !cN && L.length === 2, refV = cN ? I(rac(cN.n1)) : deux ? I(rac(L[0].n1)) : nN, VN = refV != null ? vSpec(refV) : zero();
        const poles = L.map((c, k) => {
          const e = brMes.get(c), top = I(rac(c.n1)), retour = deux && k === 0;
          const Is = e && e.ok && sol ? (() => { const S = {}; for (const h of HA.RANGS) S[h] = HA.courantBranche(sol, e, h); return S; })() : zero();
          const Vs = c.mes.neutre || top == null ? zero() : retour ? moins(VN, vSpec(I(rac(L[1].n1)))) : moins(vSpec(top), VN);
          const pp = dernier ? potDe(dernier.uf, dernier.m, c.n1) : null;
          return { i: c.i, neutre: c.mes.neutre, retour, nom: c.mes.neutre ? "N" : pp ? nomPot(pp) : "—", ouvert: !c.ferme(), V: Vs, I: Is, g: HA.grandeurs(Vs, Is) };
        });
        const ph = poles.filter((q) => !q.neutre && !q.retour), pN = poles.find((q) => q.neutre);
        const tot = ph.reduce((a, q) => ({ P: a.P + q.g.P, Q: a.Q + q.g.Q1, S: a.S + q.g.S, D: a.D + q.g.D }), { P: 0, Q: 0, S: 0, D: 0 });
        tot.lambda = tot.S > 1e-6 ? tot.P / tot.S : null;
        const o = { ref: d.ref, nom: String(P.nom || "").trim(), poles, iN: pN ? HA.efficace(pN.I) : null, total: tot };
        const pv = L.length && dernier ? potDe(dernier.uf, dernier.m, L[0].n1) : null, iv = pv && info(pv);   // en sortie d'un variateur : sa fréquence, sa tension
        if (iv && iv.var) { const v = iv.var, mo = moteurs.find((x) => x.d.var === v), c0 = mo ? courantMoteur(mo.pc, mo.d) : null; o.variateur = { ref: v.ref, f: Math.abs(v.fs), U: 400 * clamp(Math.abs(v.fs) / 50, 0, 1), I: c0 ? c0.I : 0 }; }
        points[d.ref] = o;
      }
      const r = { points, rangs: HA.RANGS.slice(), noeuds: R.n, variateurs: VARS.map((v) => ({ ref: v.d.ref, P: v.Pw, x: v.x || null })) };
      cacheH = { cle, r };
      return r;
    }
    const api = {
      action, avancer, evaluer: () => { evaluer(); return api; }, etat, reinitialiser, rearmerAlimentation, enChemin, courants, harmoniques: calculerHarmo,
      puissances: (ref) => { const pc = pieces.find((q) => (q.ref || "") === ref && /^(sectionneur|disjoncteur|disj_moteur|differentiel|poles|thermique|moteur|moteur6|moteur2v|condensateurs|irve|variateur|demarreur|transfo)$/.test(q.type)) || (ref === "réseau" ? pieces.find((q) => q.type === "reseau") : null); return pc ? puissances(courants(), s, pc) : null; },
      couper, mesurerAvant, resistance, coupe: () => coupe, pousser: (r, v) => action(r, "pousser", v),
      appuyer: (r) => action(r, "appuyer"), relacher: (r) => action(r, "relacher"), basculer: (r) => action(r, "basculer"),
      surcharge: (r) => action(r, "surcharge"), rearmer: (r) => action(r, "rearmer"),
      temps: () => t, journal: () => journal.slice(), netlist: netR, mesurer, appareils: () => appareils.map((d) => ({ ref: d.ref, sorte: d.sorte })),
      enMarche: () => continu() || moteurs.some(({ d }) => Math.abs(d.w) > 0.002 || d.etatM !== "arret") || bobines.some((d) => (d.sorte === "travail" || d.sorte === "repos") && progression(d) > 0 && progression(d) < 1) || variateurs.some((d) => d.fs !== 0 || d.cible !== 0),
      regler: (r, v) => action(r, "regler", v),
      prochainEvenement: prochain, aDefaut: () => !!defaut
    };
    majTransmetteurs();   // la mesure de départ (le niveau de départ de la cuve)
    for (const s of systemes) if (s.sorte === "four") s.tvue = s.temp;
    evaluer();
    return api;
  }

  /* =====================================================================
     Les essais (défis) : on rejoue un scénario sur le schéma de l'élève, en temps fictif.
     étape : { texte, faire: [["appuyer", "S2"], …], attendre: ms, verifier: { KM1: true, H1: false, M1: "sens1", court: false }, si: "explication" }
     ===================================================================== */
  const ATTENDU_MOTEUR = { arret: "à l'arrêt", marche: "en marche", sens1: "en marche dans le sens 1", sens2: "en marche dans le sens 2", etoile: "en marche, couplé en étoile", triangle: "en marche, couplé en triangle",
    pv: "en marche en petite vitesse", gv: "en marche en grande vitesse" };
  function constat(sim, ref, attendu) {
    const E = sim.etat(), a = E.appareils[ref];
    if (ref === "court") {
      const c = E.journal.filter((e) => e.court);
      return { ok: attendu ? c.length > 0 : c.length === 0, dit: c.length ? c[c.length - 1].texte : "pas de court-circuit" };
    }
    const mw = /^(cos|q):(.+)$/.exec(ref);
    if (mw) {   // l'analyseur de réseau posé sur un appareil : « cos:Q1 » : cos φ au moins égal à… ; « q:Q1 » : puissance réactive restante entre [mini, maxi] kvar ; jamais en avance
      const r = sim.puissances(mw[2]);
      if (!r) return { ok: false, dit: `je ne trouve pas ${mw[2]} dans ton schéma` };
      const fr = (v, d) => v.toFixed(d).replace(".", ","), dit = `à ${mw[2]} : P = ${fr(r.P / 1000, 1)} kW, Q = ${fr(r.Q / 1000, 1)} kvar${r.Q < -50 ? " (en avance : la batterie est trop grosse)" : ""}, cos φ = ${r.cos == null ? "—" : fr(Math.min(1, r.cos), 2)}`;
      if (mw[1] === "cos") return { ok: r.cos != null && r.cos >= attendu && r.Q > -50, dit, attendu: `le cos φ à ${mw[2]} doit valoir au moins ${fr(attendu, 2)}, sans que le courant soit en avance` };
      return { ok: r.Q / 1000 >= attendu[0] && r.Q / 1000 <= attendu[1], dit, attendu: `il doit rester entre ${fr(attendu[0], 1)} et ${fr(attendu[1], 1)} kvar à ${mw[2]}` };
    }
    const mp = /^pointe:(.+)$/.exec(ref);
    if (mp) {   // « pointe:M1 » : la plus forte pointe de courant de M1 depuis sa mise en marche, en fois son courant nominal, au plus « attendu »
      const b = E.appareils[mp[1]];
      if (!b || b.sorte !== "moteur") return { ok: false, dit: `je ne trouve pas le moteur ${mp[1]} dans ton schéma` };
      const p = b.pointe || 0;
      return { ok: p > 0 && p <= attendu + 1e-6, dit: p > 0 ? `au démarrage, ${mp[1]} a demandé jusqu'à ${nf1(p)} fois son courant nominal` : `${mp[1]} n'a pas démarré`, attendu: `la pointe de courant de ${mp[1]} doit rester sous ${nf1(attendu)} fois son courant nominal` };
    }
    const mpr = /^(pic|creux|stable):(.+)$/.exec(ref);
    if (mpr) {   // surpresseur : « pic:PO1 » la pression la plus haute depuis « mesurer » (au plus) ; « creux:PO1 » la plus basse (au moins) ;
      // « stable:PO1 » : sur les 3 dernières secondes, la pression a bougé de moins de… (bar)
      const b = E.appareils[mpr[2]];
      if (!b || (b.sorte !== "surpresseur" && b.sorte !== "cuve" && b.sorte !== "four" && b.sorte !== "chaudiere")) return { ok: false, dit: `je ne trouve pas le surpresseur, la cuve, le four ou la chaudière ${mpr[2]} dans ton schéma` };
      const cu = b.sorte === "cuve", fo = b.sorte === "four", g = cu ? "le niveau" : fo ? "la température" : "la pression", u = cu ? " %" : fo ? " °C" : " bar";
      const fb = (v) => (cu || fo ? String(Math.round(v)) : String(Math.round(v * 100) / 100).replace(".", ",")) + u;
      if (mpr[1] === "pic" && Array.isArray(attendu)) return { ok: b.pic >= attendu[0] - 1e-6 && b.pic <= attendu[1] + 1e-6, dit: `${g} est ${cu ? "monté" : "montée"} jusqu'à ${fb(b.pic)}`, attendu: `${g} doit monter jusqu'à ${fb(attendu[0])} au moins, sans dépasser ${fb(attendu[1])}` };   // [au moins, au plus]
      if (mpr[1] === "pic") return { ok: b.pic <= attendu + 1e-6, dit: `${g} est ${cu ? "monté" : "montée"} jusqu'à ${fb(b.pic)}`, attendu: `${g} ne doit pas dépasser ${fb(attendu)}` };
      if (mpr[1] === "creux") return { ok: b.creux >= attendu - 1e-6, dit: `${g} est ${cu ? "descendu" : "descendue"} jusqu'à ${fb(b.creux)}`, attendu: `${g} ne doit pas descendre sous ${fb(attendu)}` };
      const sur = fo ? "10 s" : "3 s";
      return { ok: b.ecart <= attendu + 1e-6, dit: b.ecart > attendu ? `${g} oscille encore (${fb(b.ecart)} d'écart sur ${sur})` : `${g} est stable`, attendu: `${g} doit être stable (moins de ${fb(attendu)} d'écart sur ${sur})` };
    }
    const mrm = /^remorque:(.+)$/.exec(ref);
    if (mrm) {   // le silo : la charge de la remorque (kg), entre [mini, maxi]
      const b = E.appareils[mrm[1]];
      if (!b || b.sorte !== "silo") return { ok: false, dit: `je ne trouve pas le silo ${mrm[1]} dans ton schéma` };
      const v = b.chargeKg || 0;
      return { ok: v >= attendu[0] - 1e-6 && v <= attendu[1] + 1e-6, dit: b.remorque ? `la remorque contient ${Math.round(v)} kg de drêche` : "il n'y a pas de remorque", attendu: `la remorque doit contenir entre ${attendu[0]} et ${attendu[1]} kg` };
    }
    if (a && a.sorte === "silo" && attendu === "propre") return { ok: !a.bourrages && !(a.parTerre > 0.5), dit: `${a.bourrages ? "la vis a forcé contre la vanne fermée" : "pas de bourrage"} ; ${a.parTerre > 0.5 ? Math.round(a.parTerre) + " kg de drêche par terre" : "rien par terre"}`, attendu: "jamais de bourrage, jamais de drêche par terre" };
    const mdo = /^dose:(.+)$/.exec(ref);
    if (mdo) {   // l'injection : le dosage mesuré depuis « mesurer » (mL de produit par m³ d'eau), entre [mini, maxi]
      const b = E.appareils[mdo[1]];
      if (!b || b.sorte !== "injection") return { ok: false, dit: `je ne trouve pas l'injection ${mdo[1]} dans ton schéma` };
      const v = b.dosage, fd = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
      return { ok: v != null && v >= attendu[0] - 1e-9 && v <= attendu[1] + 1e-9, dit: v == null ? "l'eau n'a pas encore coulé" : `le dosage est de ${fd(v)} mL de produit par m³ d'eau`, attendu: `le dosage doit être entre ${fd(attendu[0])} et ${fd(attendu[1])} mL par m³` };
    }
    const mnv = /^(nmax|nmin):(.+)$/.exec(ref);
    if (mnv) {   // chaudière : le niveau d'eau le plus haut (« nmax:PO1 », au plus) ou le plus bas (« nmin:PO1 », au moins) depuis « mesurer », en %
      const b = E.appareils[mnv[2]];
      if (!b || b.sorte !== "chaudiere") return { ok: false, dit: `je ne trouve pas la chaudière ${mnv[2]} dans ton schéma` };
      const v = mnv[1] === "nmax" ? b.nPic : b.nCreux, dit = `le niveau d'eau est ${mnv[1] === "nmax" ? "monté" : "descendu"} jusqu'à ${Math.round(v)} %`;
      if (Array.isArray(attendu)) return { ok: v >= attendu[0] - 1e-6 && v <= attendu[1] + 1e-6, dit, attendu: `le niveau d'eau doit ${mnv[1] === "nmax" ? "monter" : "descendre"} jusqu'à un point entre ${attendu[0]} et ${attendu[1]} %` };   // [au moins, au plus]
      if (mnv[1] === "nmax") return { ok: v <= attendu + 1e-6, dit, attendu: `le niveau d'eau ne doit pas dépasser ${attendu} %` };
      return { ok: v >= attendu - 1e-6, dit, attendu: `le niveau d'eau ne doit pas descendre sous ${attendu} %` };
    }
    const mpf = /^(dep|tr5|erreur):(.+)$/.exec(ref);
    if (mpf) {   // les performances de la dernière réponse (une fois stable) : « dep:PO1 » dépassement au plus (%) ; « tr5:PO1 » temps de
      // réponse à 5 % (ou de retour, après une perturbation) au plus (s) ; « erreur:PO1 » erreur statique au plus (dans l'unité)
      const b = E.appareils[mpf[2]], p = b && b.perf;
      if (!b || (b.sorte !== "surpresseur" && b.sorte !== "cuve" && b.sorte !== "four")) return { ok: false, dit: `je ne trouve pas le surpresseur, la cuve ou le four ${mpf[2]} dans ton schéma` };
      const u = " " + (b.sorte === "four" ? "°C" : b.sorte === "cuve" ? "%" : "bar"), fv = (v) => String(Math.round(v * (b.sorte === "surpresseur" ? 100 : 10)) / (b.sorte === "surpresseur" ? 100 : 10)).replace(".", ",") + u;
      const fs = (ms) => String(Math.round(ms / (ms < 10000 ? 100 : 1000)) / (ms < 10000 ? 10 : 1)).replace(".", ",") + " s";
      const att = mpf[1] === "dep" ? `le dépassement doit rester sous ${String(attendu).replace(".", ",")} %` : mpf[1] === "tr5" ? `le temps de réponse à 5 % doit rester sous ${String(attendu).replace(".", ",")} s` : `l'erreur statique doit rester sous ${fv(attendu)}`;
      if (!p) return { ok: false, dit: "la régulation n'a pas démarré", attendu: att };
      if (p.sorte === "bo") return { ok: false, dit: `${p.reg || "la régulation"} est en manuel (boucle ouverte) : repasse-le en automatique`, attendu: att };
      if (!p.fini) return { ok: false, dit: p.arret != null ? "la régulation s'est arrêtée avant d'être stable" : "la mesure n'est pas encore stable", attendu: att };
      if (mpf[1] === "dep") return { ok: (p.dep || 0) <= attendu + 1e-6, dit: (p.dep || 0) < 0.5 ? "pas de dépassement" : `dépassement de ${String(Math.round(p.dep)).replace(".", ",")} %`, attendu: att };
      if (mpf[1] === "tr5") return { ok: p.tr <= attendu * 1000 + 1e-6, dit: `${p.sorte === "echelon" ? "temps de réponse à 5 %" : "temps de retour"} : ${fs(p.tr)}`, attendu: att };
      return { ok: Math.abs(p.eps) <= attendu + 1e-6, dit: `erreur statique : ${fv(Math.abs(p.eps))}`, attendu: att };
    }
    const mh = /^(thdi|thdu|ieff|in|lambda):([^:]+)(?::(\d))?$/.exec(ref);
    if (mh) {   // l'analyseur de réseau sur un point de mesure : « thdi:I1 » le THD du courant (%, le plus fort de ses conducteurs, ou celui du
      // conducteur n° 3e champ) ; « thdu:I1 » celui de la tension ; « ieff:I1 » le courant efficace (A) ; « in:I1 » le courant du neutre (A) ;
      // « lambda:I1 » le facteur de puissance de l'ensemble. attendu : [mini, maxi]
      const H = sim.harmoniques ? sim.harmoniques() : null, p = H && H.points[mh[2]];
      if (!p) return { ok: false, dit: `je ne trouve pas le point de mesure ${mh[2]} dans ton schéma` };
      const ph = p.poles.filter((q) => !q.neutre && (mh[3] == null || q.i === +mh[3] - 1)), fr = (v, k) => (v == null ? "—" : v.toFixed(k).replace(".", ","));
      let v = null, u = "", quoi = "";
      if (mh[1] === "in") { v = p.iN; u = " A"; quoi = `le courant du neutre à ${mh[2]}`; }
      else if (mh[1] === "lambda") { v = p.total.lambda; quoi = `le facteur de puissance à ${mh[2]}`; }
      else if (mh[1] === "ieff") { v = ph.length ? Math.max(...ph.map((q) => q.g.I)) : null; u = " A"; quoi = `le courant à ${mh[2]}`; }
      else { const L = ph.map((q) => (mh[1] === "thdi" ? q.g.thdI : q.g.thdV)).filter((x) => x != null); v = L.length ? Math.max(...L) : null; u = " %"; quoi = `le THD ${mh[1] === "thdi" ? "du courant" : "de la tension"} à ${mh[2]}`; }
      const k = u === " %" ? 0 : 2, ok = v != null && v >= attendu[0] - 1e-9 && v <= attendu[1] + 1e-9;
      return { ok, dit: v == null ? `${quoi} : rien à mesurer` : `${quoi} vaut ${fr(v, k)}${u}`, attendu: `${quoi} doit être entre ${fr(attendu[0], k)} et ${fr(attendu[1], k)}${u}` };
    }
    if (ref === "groupe") return { ok: !!E.cale === !!attendu, dit: E.cale ? "le groupe électrogène a calé" : "le groupe électrogène tient", attendu: attendu ? "le groupe électrogène doit caler" : "le groupe électrogène ne doit pas caler" };
    if (!a) return { ok: false, dit: `je ne trouve pas ${ref} dans ton schéma` };
    if (a.sorte === "moteur") {
      const marche = a.etatM === "marche" || a.etatM === "surtension";
      let ok;
      if (attendu === "arret") ok = !marche; else if (attendu === "marche") ok = marche;
      else if (attendu === "sens1") ok = marche && a.sens === 1; else if (attendu === "sens2") ok = marche && a.sens === -1;
      else if (attendu === "etoile") ok = marche && a.couplage === "etoile"; else if (attendu === "triangle") ok = marche && a.couplage === "triangle";
      else if (attendu === "pv") ok = marche && a.couplage === "pv"; else if (attendu === "gv") ok = marche && a.couplage === "gv";
      const dit = a.etatM === "2ph" ? `${ref} ne reçoit que deux phases` : a.etatM === "grille" ? `${ref} a grillé` : a.etatM === "couplage" ? `${ref} est mal couplé : il ne démarre pas et chauffe` : marche ? `${ref} tourne dans le sens ${a.sens === 1 ? 1 : 2}${a.couplage === "pv" ? ", en petite vitesse" : a.couplage === "gv" ? ", en grande vitesse" : a.couplage ? ", couplé en " + a.couplage : ""}` : `${ref} est à l'arrêt`;
      return { ok, dit, attendu: `${ref} doit être ${ATTENDU_MOTEUR[attendu] || attendu}` };
    }
    if (a.sorte === "thermique") { const ok = !!a.declenche === !!attendu; return { ok, dit: `${ref} ${a.declenche ? "a déclenché" : "n'a pas déclenché"}` }; }
    if (a.sorte === "differentiel") { const ok = !!a.declenche === !!attendu; return { ok, dit: `${ref} ${a.declenche ? "a déclenché" : "n'a pas déclenché"}`, attendu: `${ref} doit ${attendu ? "déclencher" : "rester fermé"}` }; }
    if (a.sorte === "cpi") { const ok = !!a.alarme === !!attendu; return { ok, dit: `${ref} ${a.alarme ? "signale un défaut" : "ne signale rien"}`, attendu: `${ref} doit ${attendu ? "signaler le défaut" : "ne rien signaler"}` }; }
    if (a.sorte === "module") return { ok: !!a.sorties === !!attendu, dit: `${ref} ${a.sorties ? "est armé (sorties 13-14 et 23-24 fermées)" : "n'est pas armé (sorties ouvertes)"}${a.discord ? " : il attend que ses deux canaux s'ouvrent" : ""}`, attendu: `${ref} doit ${attendu ? "être armé (sorties fermées)" : "avoir ses sorties ouvertes"}` };
    if (a.sorte === "demarreur") {
      const fs = a.fs || 0, dit = a.grille ? `${ref} est détruit` : !a.alim ? `${ref} n'est pas alimenté` : a.defaut ? `${ref} est en défaut ${a.defaut}` : a.fini ? `${ref} a fini de démarrer le moteur` : fs > 0.05 ? `${ref} démarre le moteur (${Math.round((fs / 50) * 100)} % de la rampe)` : `${ref} est prêt, à l'arrêt`;
      if (attendu === "arret" || attendu === false) return { ok: fs < 0.05, dit, attendu: `${ref} doit être à l'arrêt` };
      return { ok: !!a.fini, dit, attendu: `${ref} doit avoir fini de démarrer le moteur` };
    }
    if (a.sorte === "variateur") {
      const f = a.fs || 0, af = Math.abs(f), dit = a.grille ? `${ref} est détruit` : !a.alim ? `${ref} n'est pas alimenté` : af < 0.05 ? `${ref} est à l'arrêt (0 Hz)` : `${ref} tourne ${f > 0 ? "en avant" : "en arrière"} à ${String(Math.round(af * 10) / 10).replace(".", ",")} Hz`;
      if (attendu === "arret" || attendu === false) return { ok: af < 0.05, dit, attendu: `${ref} doit être à l'arrêt` };
      if (typeof attendu === "number") return { ok: Math.abs(af - attendu) <= Math.max(1, attendu * 0.03), dit, attendu: `${ref} doit tourner à ${attendu} Hz` };
      if (attendu === "avant" || attendu === "arriere") return { ok: attendu === "avant" ? f > 0.05 : f < -0.05, dit, attendu: `${ref} doit tourner ${attendu === "avant" ? "en avant" : "en arrière"}` };
      return { ok: af > 0.05, dit, attendu: `${ref} doit tourner` };
    }
    if (a.sorte === "chariot") {
      const pc = Math.round((a.pos || 0) * 100), ou = a.pos <= 0.05 ? "à gauche" : a.pos >= 0.95 ? "à droite" : `en route (${pc} % de la course)`;
      const dit = `le chariot ${ref} est ${ou}${a.butees ? `, il a forcé ${a.butees > 1 ? a.butees + " fois" : "une fois"} contre une butée` : ""}`;
      if (attendu === "gauche") return { ok: a.pos <= 0.05, dit, attendu: `le chariot ${ref} doit être à gauche` };
      if (attendu === "droite") return { ok: a.pos >= 0.95, dit, attendu: `le chariot ${ref} doit être à droite` };
      if (attendu === "en-route") return { ok: a.pos > 0.05 && a.pos < 0.95, dit, attendu: `le chariot ${ref} doit être en route` };
      return { ok: !a.butees, dit, attendu: `le chariot ${ref} ne doit jamais forcer contre une butée` };
    }
    if (a.sorte === "tri" && Array.isArray(attendu)) {
      const [b1, b2] = attendu, dit = `${a.bac1 || 0} caisse${(a.bac1 || 0) > 1 ? "s" : ""} dans le bac 1, ${a.bac2 || 0} dans le bac 2${a.cote ? `, ${a.cote} tombée${a.cote > 1 ? "s" : ""} à côté` : ""}`;
      return { ok: (a.bac1 || 0) === b1 && (a.bac2 || 0) === b2 && !a.cote, dit, attendu: `il faut ${b1} caisse${b1 > 1 ? "s" : ""} dans le bac 1 et ${b2} dans le bac 2, aucune à côté` };
    }
    if (a.sorte === "tapis" || a.sorte === "tri") {
      const roule = Math.abs(a.vit || 0) * 1000 > 0.02, n = a.vues || 0;
      const dit = `le tapis ${ref} ${roule ? "avance" : "est arrêté"}, ${n} caisse${n > 1 ? "s sont passées" : " est passée"} devant le capteur`;
      if (typeof attendu === "number") return { ok: n === attendu, dit, attendu: `il faut ${attendu} caisse${attendu > 1 ? "s" : ""} passée${attendu > 1 ? "s" : ""} devant le capteur` };
      if (attendu === "arret") return { ok: !roule, dit, attendu: `le tapis ${ref} doit être arrêté` };
      return { ok: roule, dit, attendu: `le tapis ${ref} doit avancer` };
    }
    if (a.sorte === "barriere") {
      const ou = a.pos >= 0.95 ? "levée" : a.pos <= 0.05 ? "baissée" : `à ${Math.round((a.pos || 0) * 100)} % de sa course`, n = a.passees || 0;
      const dit = `la barrière ${ref} est ${ou}, ${n} voiture${n > 1 ? "s sont passées" : " est passée"}${a.chocs ? `, la lisse a touché ${a.chocs > 1 ? a.chocs + " voitures" : "une voiture"}` : ""}${a.butees ? ", elle a forcé contre une butée" : ""}`;
      if (attendu === "levee") return { ok: a.pos >= 0.95, dit, attendu: `la barrière ${ref} doit être levée` };
      if (attendu === "baissee") return { ok: a.pos <= 0.05, dit, attendu: `la barrière ${ref} doit être baissée` };
      if (typeof attendu === "number") return { ok: n === attendu && !a.chocs, dit, attendu: `il faut ${attendu} voiture${attendu > 1 ? "s" : ""} passée${attendu > 1 ? "s" : ""}, sans toucher la lisse` };
      return { ok: !a.chocs && !a.butees, dit, attendu: `la lisse de ${ref} ne doit jamais toucher une voiture ni forcer contre une butée` };
    }
    if (a.sorte === "montecharge" && a.labo && (attendu === "etage1" || attendu === "etage2" || attendu === "sur")) {   // le monte-charge du labo
      const p = a.pos || 0, face = (k) => Math.abs(p - (k - 1)) <= 0.03 + 1e-9;
      const ou = face(1) ? "en face de l'étage 1" : face(2) ? "en face de l'étage 2" : p > 1 ? `${Math.round((p - 1) * 100)} % au-dessus de l'étage 2` : p < 0 ? `${Math.round(-p * 100)} % sous l'étage 1` : `à ${Math.round(p * 100)} % de la course`;
      const dit = `la cabine ${ref} est ${ou}${a.porteOuverte ? `, porte de l'étage ${a.porteOuverte} ouverte` : ""}${a.dangers ? ", elle a bougé porte ouverte" : ""}${a.surcourses ? `, surcourse ${a.surcourses > 1 ? a.surcourses + " fois" : "une fois"}` : ""}${a.butees ? ", elle a forcé contre une butée" : ""}`;
      if (attendu === "sur") return { ok: !a.dangers && !a.surcourses && !a.butees, dit, attendu: `la cabine ${ref} ne doit jamais bouger porte ouverte, ni dépasser un étage jusqu'à la surcourse` };
      const k = attendu === "etage1" ? 1 : 2;
      return { ok: face(k) && Math.abs(a.vit || 0) * 1000 < 1e-3, dit, attendu: `la cabine ${ref} doit être arrêtée en face de l'étage ${k}` };
    }
    if (a.sorte === "montecharge") {
      const ou = a.pos >= 0.95 ? "en haut" : a.pos <= 0.05 ? "en bas" : `entre les deux (${Math.round((a.pos || 0) * 100)} %)`;
      const dit = `la cabine ${ref} est ${ou}${a.dangers ? ", elle a bougé porte ouverte" : ""}${a.brusques ? `, elle est arrivée trop vite ${a.brusques > 1 ? a.brusques + " fois" : "une fois"}` : ""}${a.butees ? ", elle a forcé contre une butée" : ""}${a.glissades ? `, elle a glissé ${a.glissades > 1 ? a.glissades + " fois" : "une fois"} (frein desserré, moteur arrêté)` : ""}${a.forcages ? ", le moteur a forcé contre le frein serré" : ""}`;
      if (attendu === "haut") return { ok: a.pos >= 0.95, dit, attendu: `la cabine ${ref} doit être en haut` };
      if (attendu === "bas") return { ok: a.pos <= 0.05, dit, attendu: `la cabine ${ref} doit être en bas` };
      if (attendu === "en-route") return { ok: a.pos > 0.05 && a.pos < 0.95, dit, attendu: `la cabine ${ref} doit être en route` };
      if (attendu === "douce") return { ok: !a.brusques && !a.butees && !a.dangers, dit, attendu: `la cabine ${ref} doit arriver en petite vitesse, sans butée, et jamais bouger porte ouverte` };
      if (attendu === "frein") return { ok: !a.glissades && !a.forcages, dit, attendu: `la cabine ${ref} ne doit jamais glisser, et le moteur ne doit jamais forcer contre le frein serré` };
      return { ok: !a.dangers && !a.butees, dit, attendu: `la cabine ${ref} ne doit jamais bouger porte ouverte ni forcer contre une butée` };
    }
    if (a.sorte === "four") {
      const dit = `la température du four ${ref} est de ${Math.round(a.temp || 0)} °C`;
      return { ok: Math.abs((a.temp || 0) - attendu) <= 1, dit, attendu: `la température doit être de ${attendu} °C (à 1 °C près)` };
    }
    if (a.sorte === "regulateur") return { ok: !!a.sortie === !!attendu, dit: `la sortie de ${ref} est ${a.sortie ? "allumée" : "éteinte"}` };
    if (a.sorte === "chaudiere") {   // un nombre : la pression (à 0,4 bar près) ; « sure » : jamais chauffé sans eau, soupape jamais ouverte
      const fb = (v) => String(Math.round(v * 10) / 10).replace(".", ","), etat = `la chaudière ${ref} est à ${fb(a.pres || 0)} bar (${Math.round(a.temp || 0)} °C), niveau d'eau ${Math.round((a.niv || 0) * 100)} %`;
      if (attendu === "sure") return { ok: !a.asecs && !a.soupapes, dit: etat + (a.asecs ? ", le brûleur l'a chauffée sans eau" : "") + (a.soupapes ? ", sa soupape de sécurité s'est ouverte" : ""), attendu: `la chaudière ${ref} ne doit jamais chauffer sans eau, et sa soupape de sécurité ne doit jamais s'ouvrir` };
      return { ok: Math.abs((a.pres || 0) - attendu) <= 0.4, dit: etat, attendu: `la pression doit être de ${fb(attendu)} bar (à 0,4 bar près)` };
    }
    if (a.sorte === "bruleur") {   // vrai : la flamme brûle ; faux : éteint ; « defaut » : en sécurité
      const dit = `le brûleur ${ref} ${a.defaut ? "est en sécurité (défaut)" : a.flamme ? "brûle (flamme)" : a.alim ? "prébalaye (pas encore de flamme)" : "est éteint (pas alimenté)"}`;
      if (attendu === "defaut") return { ok: !!a.defaut, dit, attendu: `le brûleur ${ref} doit être en sécurité` };
      return { ok: !!a.flamme === !!attendu, dit, attendu: `le brûleur ${ref} doit ${attendu ? "brûler" : "être éteint"}` };
    }
    if (a.sorte === "afficheur") {   // un nombre : la valeur affichée (à 2 % de l'échelle près) ; « err » : il affiche Err
      const dit = !a.alim ? `${ref} n'est pas alimenté` : a.err ? `${ref} affiche « Err »` : `${ref} affiche ${String(Math.round((a.val || 0) * 10) / 10).replace(".", ",")}`;
      if (attendu === "err") return { ok: !!a.alim && !!a.err, dit, attendu: `${ref} doit afficher « Err »` };
      const tol = Math.max(0.3, Math.abs(attendu) * 0.03);
      return { ok: !!a.alim && !a.err && Math.abs((a.val || 0) - attendu) <= tol, dit, attendu: `${ref} doit afficher ${String(attendu).replace(".", ",")} (à ${String(Math.round(tol * 10) / 10).replace(".", ",")} près)` };
    }
    if (a.sorte === "klaxon") return { ok: !!a.alim === !!attendu, dit: `${ref} ${a.alim ? "sonne" : "se tait"}`, attendu: `${ref} doit ${attendu ? "sonner" : "se taire"}` };
    if (a.sorte === "telerupteur") return { ok: !!a.bascule === !!attendu, dit: `les contacts de ${ref} sont ${a.bascule ? "basculés (travail)" : "au repos"}`, attendu: `les contacts de ${ref} doivent être ${attendu ? "basculés (travail)" : "au repos"}` };
    if (a.sorte === "luminaire") return { ok: !!a.alim === !!attendu, dit: `${ref} ${a.alim ? "est allumé" : "est éteint"}`, attendu: `${ref} doit être ${attendu ? "allumé" : "éteint"}` };
    if (a.sorte === "ventilateur") return { ok: !!a.alim === !!attendu, dit: `${ref} ${a.alim ? "tourne" : "est arrêté"}`, attendu: `${ref} doit ${attendu ? "tourner" : "être arrêté"}` };
    if (a.sorte === "disjoncteur" && a.mn) return { ok: !!a.ferme === !!attendu, dit: `${ref} ${a.ferme ? "est fermé" : a.declenche ? "a déclenché" : "est ouvert"}${a.alim ? "" : " (sa bobine MN n'est pas alimentée)"}`, attendu: `${ref} doit être ${attendu ? "fermé" : "ouvert"}` };
    if (a.sorte === "harmotris") {   // { temp: [min, max] } : la température du coffret (°C)
      const dit = `il fait ${nf1(a.temp || 0)} °C dans le coffret ${ref}`;
      if (attendu && Array.isArray(attendu.temp)) return { ok: a.temp >= attendu.temp[0] - 1e-6 && a.temp <= attendu.temp[1] + 1e-6, dit, attendu: `il doit faire entre ${attendu.temp[0]} et ${attendu.temp[1]} °C dans le coffret` };
      return { ok: !a.porte, dit: dit + (a.porte ? ", porte ouverte" : ""), attendu: `la porte du coffret ${ref} doit être fermée` };
    }
    if (a.sorte === "baes") {   // true / false : ses lampes de sécurité allumées ; « repos » : mis au repos par la télécommande
      const dit = `${ref} ${a.secours ? (a.alim ? "a ses lampes de sécurité allumées par la télécommande" : "est allumé (secours, sur sa batterie)") : a.repos ? "est au repos (télécommande)" : a.alim ? "est en veille (le secteur est là)" : "est éteint"}`;
      if (attendu === "repos") return { ok: !!a.repos && !a.secours, dit, attendu: `${ref} doit être au repos (éteint par la télécommande, sans secteur)` };
      return { ok: !!a.secours === !!attendu, dit, attendu: `${ref} doit ${attendu ? "avoir ses lampes de sécurité allumées" : "avoir ses lampes de sécurité éteintes"}` };
    }
    if (a.sorte === "gradateur") {   // true / false : la lampe reçoit du courant ; { uc: [min, max] } : la tension de commande 0-10 V
      const dit = a.cde ? `${ref} reçoit ${nf1(a.uc || 0)} V sur sa commande, ${a.on ? `il laisse passer ${Math.round((a.f || 0) * 100)} % de la puissance` : "il est éteint"}` : `${ref} est ${a.on ? "allumé" : "éteint"}`;
      if (attendu && Array.isArray(attendu.uc)) return { ok: (a.uc || 0) >= attendu.uc[0] - 1e-6 && (a.uc || 0) <= attendu.uc[1] + 1e-6, dit, attendu: `${ref} doit recevoir entre ${nf1(attendu.uc[0])} et ${nf1(attendu.uc[1])} V` };
      return { ok: !!a.on === !!attendu, dit, attendu: `${ref} doit être ${attendu ? "allumé" : "éteint"}` };
    }
    if (a.sorte === "teletrans" && typeof attendu === "string") {   // « DI1 », « DI2 DI3 », « aucune » : exactement ces entrées fermées
      const voulu = [1, 2, 3, 4].map((k) => attendu.split(/\s+/).includes("DI" + k)), vu = [0, 1, 2, 3].map((k) => !!(a.entrees || [])[k]);
      const liste = (L) => { const f = L.map((v, k) => (v ? "DI" + (k + 1) : null)).filter(Boolean); return f.length ? f.join(" et ") + (f.length > 1 ? " fermées" : " fermée") : ""; };
      const lv = liste(vu), lw = liste(voulu);
      return { ok: voulu.every((v, k) => v === vu[k]), dit: lv ? `${ref} voit ${lv}` : `${ref} ne voit aucune entrée fermée`, attendu: lw ? `${ref} doit voir ${lw}, et seulement elle${lw.endsWith("s") ? "s" : ""}` : `${ref} ne doit voir aucune entrée fermée` };
    }
    if (a.sorte === "teletrans") return typeof attendu === "number" ? { ok: a.alarmes === attendu, dit: `${ref} a envoyé ${a.alarmes} alarme${a.alarmes > 1 ? "s" : ""}`, attendu: `${attendu} alarme${attendu > 1 ? "s" : ""} envoyée${attendu > 1 ? "s" : ""}` }
      : { ok: !!a.alim === !!attendu, dit: `le télétransmetteur ${ref} ${a.alim ? "est alimenté" : "n'est pas alimenté"}`, attendu: `le télétransmetteur ${ref} doit ${attendu ? "être" : "ne pas être"} alimenté` };
    if (a.sorte === "pompedos") return { ok: !!a.alim === !!attendu, dit: `la pompe doseuse ${ref} ${a.alim ? "est alimentée" : "n'est pas alimentée"}`, attendu: `la pompe doseuse ${ref} doit ${attendu ? "être" : "ne pas être"} alimentée` };
    if (a.sorte === "prise") return { ok: !!a.alim === !!attendu, dit: `${ref} ${a.alim ? "a du courant" : "n'a pas de courant"}`, attendu: `${ref} doit ${attendu ? "avoir" : "ne pas avoir"} du courant` };
    if (GRANDEUR[a.sorte]) return { ok: !!a.actionne === !!attendu, dit: `${ref} ${a.actionne ? "est actionné" : "est au repos"}${a.verrou ? " (verrouillé)" : ""}`, attendu: `${ref} doit être ${attendu ? "actionné" : "au repos"}` };
    if (a.sorte === "surpresseur") {
      const fb = (v) => String(Math.round(v * 100) / 100).replace(".", ","), dit = `la pression de ${ref} est de ${fb(a.pres || 0)} bar`;
      return { ok: Math.abs((a.pres || 0) - attendu) <= 0.15, dit, attendu: `la pression doit être de ${fb(attendu)} bar (à 0,15 bar près)` };
    }
    if (a.sorte === "rm4") return { ok: !!a.actionne === !!attendu, dit: `le relais de ${ref} ${a.actionne ? "est collé (15-18 fermé)" : "est au repos (15-18 ouvert)"}`, attendu: `le relais de ${ref} doit être ${attendu ? "collé" : "au repos"}` };
    if (a.sorte === "spbe") {
      const P = a.pompes || [], en = P.map((x, k) => (x ? "P" + (k + 1) : "")).filter(Boolean), NC = { puits: "le puits", bassin: "le bassin", reservoir: "le réservoir" };
      const dit = `le bassin est à ${Math.round(a.bassin || 0)} %, le réservoir à ${Math.round(a.reservoir || 0)} %, ${en.length ? (en.length > 1 ? "les pompes " + en.join(", ") + " pompent" : "la pompe " + en[0] + " pompe") : "aucune pompe ne pompe"}${a.debords ? ", le bassin a débordé" : ""}`;
      if (Array.isArray(attendu)) return { ok: attendu.every((x, k) => !!P[k] === !!x), dit, attendu: `il faut ${attendu.map((x, k) => (x ? "P" + (k + 1) : "")).filter(Boolean).join(", ") || "aucune pompe"} en marche${attendu.some((x) => !x) ? `, ${attendu.map((x, k) => (x ? "" : "P" + (k + 1))).filter(Boolean).join(", ")} à l'arrêt` : ""}` };
      if (attendu && typeof attendu === "object") {   // { bassin: [min, max], reservoir: [min, max], puits: [min, max] } en %
        const L = Object.entries(attendu).filter(([k, v]) => NC[k] && Array.isArray(v));
        return { ok: L.every(([k, [x0, x1]]) => (a[k] || 0) >= x0 - 1e-6 && (a[k] || 0) <= x1 + 1e-6), dit, attendu: L.map(([k, [x0, x1]]) => `${NC[k]} doit être entre ${x0} et ${x1} %`).join(", ") };
      }
      return { ok: !a.debords, dit, attendu: `le bassin de reprise ${ref} ne doit jamais déborder` };
    }
    if (a.sorte === "station") {
      const P = a.pompes || [], en = P.map((x, k) => (x ? "P" + (k + 1) : "")).filter(Boolean);
      const dit = `la bâche ${ref} est remplie à ${Math.round((a.niv || 0) * 100)} %, ${en.length ? (en.length > 1 ? "les pompes " + en.join(", ") + " pompent" : "la pompe " + en[0] + " pompe") : "aucune pompe ne pompe"}${a.debords ? ", elle a débordé" : ""}`;
      if (typeof attendu === "number") return { ok: Math.abs((a.niv || 0) * 100 - attendu) <= 4, dit, attendu: `la bâche ${ref} doit être remplie à ${attendu} %` };
      if (Array.isArray(attendu)) return { ok: attendu.every((x, k) => !!P[k] === !!x), dit, attendu: `il faut ${attendu.map((x, k) => (x ? "P" + (k + 1) : "")).filter(Boolean).join(", ") || "aucune pompe"} en marche${attendu.some((x) => !x) ? `, ${attendu.map((x, k) => (x ? "" : "P" + (k + 1))).filter(Boolean).join(", ")} à l'arrêt` : ""}` };
      return { ok: !a.debords, dit, attendu: `la bâche ${ref} ne doit jamais déborder` };
    }
    if (a.sorte === "salle") {
      // « pv », « gv », « arret » : la vitesse de l'extraction ; { temp: [min, max] } : la température de la salle (°C), { lue: [min, max] } :
      // celle que l'automate affiche au pupitre ; { chauffe: true/false }, { souffle: true/false } ; true : les résistances n'ont jamais chauffé sans soufflage
      const NV = { arret: "arrêtée", pv: "en petite vitesse", gv: "en grande vitesse" }, fT = (v) => (v == null ? "—" : nf1(v) + " °C");
      const dit = `dans la salle ${ref} il fait ${fT(a.temp)} (le pupitre affiche ${fT(a.tLue)}) ; l'extraction est ${NV[a.vitesse] || a.vitesse}, le soufflage ${a.souffle ? "tourne" : "est arrêté"}, le chauffage ${a.chauffe > 0 ? "chauffe" : "est coupé"}`;
      if (typeof attendu === "string") return { ok: a.vitesse === attendu, dit, attendu: `l'extraction doit être ${NV[attendu] || attendu}` };
      if (attendu && typeof attendu === "object") {
        const L = [];
        let ok = true;
        if (Array.isArray(attendu.temp)) { ok = ok && a.temp >= attendu.temp[0] - 1e-6 && a.temp <= attendu.temp[1] + 1e-6; L.push(`il doit faire entre ${attendu.temp[0]} et ${attendu.temp[1]} °C dans la salle`); }
        if (Array.isArray(attendu.lue)) { ok = ok && a.tLue != null && a.tLue >= attendu.lue[0] - 1e-6 && a.tLue <= attendu.lue[1] + 1e-6; L.push(`le pupitre doit afficher entre ${attendu.lue[0]} et ${attendu.lue[1]} °C`); }
        if (attendu.chauffe != null) { ok = ok && (a.chauffe > 0) === !!attendu.chauffe; L.push(`le chauffage doit ${attendu.chauffe ? "chauffer" : "être coupé"}`); }
        if (attendu.souffle != null) { ok = ok && !!a.souffle === !!attendu.souffle; L.push(`le soufflage doit ${attendu.souffle ? "tourner" : "être arrêté"}`); }
        if (Array.isArray(attendu.lux)) { ok = ok && a.lux >= attendu.lux[0] && a.lux <= attendu.lux[1]; L.push(`l'éclairement doit être entre ${attendu.lux[0]} et ${attendu.lux[1]} lux (il est de ${Math.round(a.lux || 0)} lux)`); }
        if (attendu.mode != null) { ok = ok && (a.mode === 1) === !!attendu.mode; L.push(`le pupitre doit être en ${attendu.mode ? "simulation du spectacle" : "mode manuel"}`); }
        if (attendu.message != null) { ok = ok && a.message === attendu.message; L.push(`le pupitre doit afficher le message ${attendu.message} (il affiche le ${a.message})`); }
        return { ok, dit, attendu: L.join(", ") };
      }
      return { ok: !a.sansAir, dit, attendu: `les résistances de ${ref} ne doivent pas chauffer sans soufflage` };
    }
    if (a.sorte === "commutateur") return { ok: a.position === String(attendu), dit: `${ref} est sur ${a.position}`, attendu: `${ref} doit être sur ${attendu}` };
    if (a.sorte === "cuve") {
      const dit = `la cuve ${ref} est remplie à ${Math.round((a.niv || 0) * 100)} %${a.debords ? ", elle a débordé" : ""}`;
      if (typeof attendu === "number") return { ok: Math.abs((a.niv || 0) * 100 - attendu) <= 4, dit, attendu: `la cuve ${ref} doit être remplie à ${attendu} %` };
      return { ok: !a.debords, dit, attendu: `la cuve ${ref} ne doit jamais déborder` };
    }
    if (a.sorte === "automate") {
      const m = /^X(\d+)$/.exec(String(attendu));
      if (m) { const X = (a.api && a.api.X) || [], ok = !!a.actif && X.indexOf(+m[1]) >= 0; return { ok, dit: a.actif ? `étapes actives de ${ref} : ${X.map((n) => "X" + n).join(", ") || "aucune"}` : `${ref} n'est pas en marche`, attendu: `l'étape ${m[1]} de ${ref} doit être active` }; }
      return { ok: !!a.actif === !!attendu, dit: a.actif ? `${ref} est en marche (RUN)` : `${ref} n'est pas en marche`, attendu: `${ref} doit être ${attendu ? "en marche" : "arrêté"}` };
    }
    if (a.sorte === "frein") return { ok: !!a.alim === !!attendu, dit: `${ref} ${a.alim ? "est alimenté (frein desserré)" : "n'est pas alimenté (frein serré)"}`, attendu: `${ref} doit ${attendu ? "être alimenté (frein desserré)" : "ne pas être alimenté (frein serré)"}` };
    if (a.sorte === "bouton" || a.sorte === "au" || a.sorte === "fdc") return { ok: !!a.actionne === !!attendu, dit: `${ref} ${a.actionne ? "est actionné" : "n'est pas actionné"}` };
    if (a.sorte === "capteur" && a.piloteRef) return { ok: !!a.actionne === !!attendu, dit: `${ref} ${a.actionne ? "détecte" : "ne détecte rien"}`, attendu: `${ref} doit ${attendu ? "détecter" : "ne rien détecter"}` };
    const quoi = a.sorte === "voyant" ? (a.alim ? "est allumé" : "est éteint") : (a.alim ? "est alimenté" : "n'est pas alimenté");
    return { ok: !!a.alim === !!attendu, dit: `${ref} ${quoi}`, attendu: `${ref} doit ${a.sorte === "voyant" ? (attendu ? "être allumé" : "être éteint") : (attendu ? "être alimenté" : "ne pas être alimenté")}` };
  }
  function scenario(schema, etapes, options) {
    const o = options || {};
    const sim = simulation(schema, { panne: o.panne });
    const sortes = {}; for (const a of sim.appareils()) sortes[a.ref] = a.sorte;
    for (const [ref, sorte] of Object.entries(o.exige || {})) {
      if (!sortes[ref]) return { ok: false, etapes: [{ texte: `Le schéma contient ${ref}`, ok: false, detail: `Je ne trouve pas ${ref}. Ne supprime pas et ne renomme pas les appareils du départ.` }], journal: [] };
      if (sorte && sortes[ref] !== sorte) return { ok: false, etapes: [{ texte: `${ref} est bien ${NOM_SORTE[sorte] || sorte}`, ok: false, detail: `${ref} n'est pas ${NOM_SORTE[sorte] || sorte} : remets le bon symbole.` }], journal: [] };
    }
    const out = []; let ok = true;
    for (const e of etapes) {
      for (const [quoi, ref, val] of e.faire || []) sim.action(ref, quoi, val);
      if (e.attendre) sim.avancer(e.attendre);
      const res = []; let bon = true;
      for (const [ref, att] of Object.entries(e.verifier || {})) { const c = constat(sim, ref, att); res.push(c); if (!c.ok) bon = false; }
      for (const [prot, mot] of e.protege || []) { const c = sim.enChemin(prot, mot); res.push({ ok: c, dit: c ? `${prot} protège ${mot}` : `le courant de ${mot} ne passe pas par ${prot}` }); if (!c) bon = false; }
      for (const mot of e.terre || []) { const a = sim.etat().appareils[mot]; const c = !!(a && a.terre); res.push({ ok: c, dit: c ? `la carcasse de ${mot} est à la terre` : `la borne PE de ${mot} n'est pas reliée au PE` }); if (!c) bon = false; }
      if (e.verifier || e.protege || e.terre) {
        const rate = res.filter((r) => !r.ok);
        out.push({ texte: e.texte || "", ok: bon, detail: bon ? "" : (e.si || [...new Set(rate.map((r) => r.attendu || r.dit))].join(" ; ")), constat: [...new Set(rate.map((r) => r.dit))].join(" ; ") });
        if (!bon) { ok = false; break; }
      }
    }
    if (ok && o.jamaisCourt !== false) {
      const c = sim.journal().filter((x) => x.court);
      if (c.length) { ok = false; out.push({ texte: "Aucun court-circuit pendant l'essai", ok: false, detail: c[0].texte, constat: c[0].texte }); }
    }
    return { ok, etapes: out, journal: sim.journal() };
  }

  /* ---------- schéma à compléter (professeur) : l'essai fait sur le corrigé ----------
     On rejoue, deux fois de suite, chaque commande du corrigé (bouton appuyé puis relâché ; sélecteur, interrupteur,
     fin de course, capteur, arrêt d'urgence basculés ; relais thermique en surcharge puis réarmé), en regardant après
     chaque geste (300 ms, et encore après le plus long des retards s'il y a des relais temporisés) ce que font les
     bobines, les moteurs (arrêt, sens 1, sens 2, étoile, triangle), les voyants, les électrovannes, les relais
     thermiques et les différentiels (déclenchés), les contrôleurs d'isolement. Le schéma de l'élève doit faire pareil
     à chaque étape (scenario(), avec exige : les mêmes appareils). */
  function essaiAuto(schema) {
    const sim = simulation(schema), A = sim.etat().appareils;
    const refs = Object.keys(A).filter((r) => r && r[0] !== "?").sort((a, b) => a.localeCompare(b, "fr", { numeric: true }));
    const OBS = new Set(["contacteur", "relais", "travail", "repos", "voyant", "electrovanne", "frein", "moteur", "thermique", "differentiel", "cpi", "klaxon", "bruleur", "telerupteur", "luminaire", "baes", "pompedos", "teletrans"]);
    const CMD = new Set(["bouton", "au", "selecteur", "interrupteur", "fdc", "capteur", "thermique", "pressostat", "flotteur", "thermostat"]);
    const observes = refs.filter((r) => OBS.has(A[r].sorte)), commandes = refs.filter((r) => CMD.has(A[r].sorte) && !A[r].piloteRef);
    let tmax = 0;
    for (const pc of schema.pieces || []) {
      if (pc.type === "tempo_travail" || pc.type === "tempo_repos") tmax = Math.max(tmax, Math.round((Number(M.parametres(pc).delai) || 3) * 1000));
      else if (pc.type === "variateur") tmax = Math.max(tmax, Math.round((Number(M.parametres(pc).acc) || 2) * 1000) + 500);   // une pompe ne démarre pas aux premiers hertz : on regarde aussi une fois la rampe finie
    }
    const lire = () => {
      const X = sim.etat().appareils, v = {};
      for (const r of observes) {
        const a = X[r]; if (!a) continue;
        if (a.sorte === "moteur") v[r] = a.etatM === "marche" || a.etatM === "surtension" ? a.couplage || (a.sens === -1 ? "sens2" : "sens1") : "arret";
        else if (a.sorte === "thermique" || a.sorte === "differentiel") v[r] = !!a.declenche;
        else if (a.sorte === "cpi") v[r] = !!a.alarme;
        // les mêmes états que ceux que constat() regarde (sinon le corrigé rate son propre essai)
        else if (a.sorte === "telerupteur") v[r] = !!a.bascule;
        else if (a.sorte === "bruleur") v[r] = a.defaut ? "defaut" : !!a.flamme;
        else if (a.sorte === "baes") v[r] = a.secours ? true : a.repos ? "repos" : false;
        else v[r] = !!a.alim;
      }
      return v;
    };
    const etapes = [{ texte: "Au repos", verifier: lire() }];
    const pas = (texte, faire, attendre) => { for (const [q, r, x] of faire) sim.action(r, q, x); sim.avancer(attendre); etapes.push({ texte, faire, attendre, verifier: lire() }); };
    const tard = (texte) => { if (tmax) pas(texte + ", " + String(Math.round(tmax / 100) / 10).replace(".", ",") + " s plus tard", [], tmax + 300); };
    for (let passe = 0; passe < 2; passe++) for (const r of commandes) {
      const so = A[r].sorte;
      if (so === "bouton") { pas(`${r} appuyé`, [["appuyer", r]], 300); tard(`${r} appuyé`); pas(`${r} relâché`, [["relacher", r]], 300); tard(`${r} relâché`); }
      else if (so === "thermique") { pas(`${r} : surcharge`, [["surcharge", r]], 300); pas(`${r} réarmé`, [["rearmer", r]], 300); }
      else { pas(`${r} actionné`, [["basculer", r]], 300); tard(`${r} actionné`); }
    }
    const exige = {}; for (const r of observes.concat(commandes)) exige[r] = A[r].sorte;
    return { etapes, exige, commandes, observes };
  }

  /* ---------- dépannage : les pannes qu'on peut cacher dans un schéma ---------- */
  function pannesPossibles(schema) {   // d'abord les pannes « simples » (coupé, ne conduit plus), puis les pannes réalistes
    const L = [];
    for (const f of schema.fils || []) L.push({ fil: f.id });
    for (const pc of schema.pieces || []) {
      const t = pc.type;
      if (M.nature(pc) || t === "fusible" || M.BOBINES.indexOf(t) >= 0 || t === "voyant" || t === "electrovanne" || t === "frein") L.push({ piece: pc.id });
      else if (t === "poles" || t === "sectionneur" || t === "thermique" || t === "disj_moteur" || t === "inter_sect" || (t === "transfo3" && M.parametres(pc).couplage !== "Dyn11")) {
        const n = (t === "poles" && +M.parametres(pc).n === 4) || (t === "inter_sect" && +M.parametres(pc).poles === 4) ? 4 : 3;
        for (let i = 0; i < n; i++) L.push({ piece: pc.id, i });
      }
      else if (t === "disjoncteur") { const n = clamp(M.parametres(pc).poles | 0, 1, 4); for (let i = 0; i < n; i++) L.push({ piece: pc.id, i }); }
      else if (t === "differentiel") { const n = clamp(M.parametres(pc).poles | 0, 2, 4); for (let i = 0; i < n; i++) L.push({ piece: pc.id, i }); }
      if (M.nature(pc)) L.push({ piece: pc.id, sorte: "soude" });
      else if (t === "poles") for (let i = 0; i < (+M.parametres(pc).n === 4 ? 4 : 3); i++) L.push({ piece: pc.id, i, sorte: "soude" });
      // l'Harmotris (2 décembre) : une lampe grillée, un ventilateur, une bobine MN, un condensateur, un gradateur hors service ;
      // une self coupée ; un cavalier de point de mesure absent
      if (t === "luminaire" || t === "ventilateur" || t === "mn" || t === "condensateur" || t === "gradateur" || t === "telecommande" || t === "baes") L.push({ piece: pc.id });
      if (t === "self" || t === "self3") for (let i = 0; i < (t === "self3" ? 3 : 1); i++) L.push({ piece: pc.id, i });
      if (t === "mesure") { const P = M.parametres(pc), n = clamp(P.poles | 0, 1, 4); if (P.courant !== "non") for (let i = P.neutre === "oui" ? 1 : 0; i < n; i++) L.push({ piece: pc.id, i }); }
      if (M.BOBINES.indexOf(t) >= 0 || t === "electrovanne" || t === "frein") L.push({ piece: pc.id, sorte: "court" });
      if (t === "thermique") L.push({ piece: pc.id, sorte: "reglage" });
      if (t === "moteur" || t === "moteur6" || t === "moteur2v") L.push({ piece: pc.id, sorte: "phases" });
      // relais de niveau : il ne colle plus (HS), son contact 15-18 ne se ferme plus, son sélecteur de fonction est sur la mauvaise
      // position, sa sensibilité est au maximum (il reste à 1) ; la station : le clapet C4 ne tient plus
      if (t === "rm4") L.push({ piece: pc.id }, { piece: pc.id, i: 0 }, { piece: pc.id, sorte: "fonction" }, { piece: pc.id, sorte: "sensib" });
      if (t === "alim24") L.push({ piece: pc.id });   // l'alimentation 24 V ne donne plus rien
      if (t === "spbe") L.push({ piece: pc.id, sorte: "clapet" });
      // la salle de spectacle : un réglage changé au pupitre opérateur (consigne trop haute, écart de ventilation énorme, hystérésis) ;
      // un moteur : un défaut d'isolement (un enroulement touche la carcasse)
      if (t === "salle") L.push({ piece: pc.id, sorte: "consigne", valeur: 30 }, { piece: pc.id, sorte: "ecart", valeur: 8 }, { piece: pc.id, sorte: "hyst", valeur: 6 });
      if (t === "moteur" || t === "moteur2v") L.push({ piece: pc.id, sorte: "isolement" });
      if (t === "inter_sect" && !(schema.pieces || []).some((q) => q.type === "inter_sect" && q.ref === pc.ref && schema.pieces.indexOf(q) < schema.pieces.indexOf(pc))) L.push({ piece: pc.id, sorte: "ouvert" });
    }
    return L;
  }
  /* une panne se voit si l'essai (sans les vérifications de câblage : protection, terre) ne passe plus */
  function panneVisible(schema, panne, essai) {
    const E = essai.map((e) => { const c = Object.assign({}, e); delete c.protege; delete c.terre; return c; });
    return !scenario(schema, E, { panne, jamaisCourt: false }).ok;
  }

  /* L'analyseur de réseau, posé sur un appareil. C : le résultat de sim.courants().
     - un appareil à pôles (sectionneur, disjoncteur, contacteur, relais thermique…) : la puissance qui le traverse ;
     - un récepteur (moteur, batterie de condensateurs, bobine…) : la puissance qu'il absorbe ;
     - le réseau : la puissance qu'il fournit (les fils qui partent de ses bornes).
     S = Σ V · I* (V : tension de la borne par rapport au neutre). Q > 0 : inductif (le courant est en retard) ; Q < 0 : capacitif.
     → { P (W), Q (var), S (VA), cos, I : [A par conducteur sous tension], U (V entre deux conducteurs), n : nombre de conducteurs } ou null */
  function puissances(C, schema, pc) {
    if (!C || !pc) return null;
    const V = (C.tensions || {})[pc.id] || {}, L = [];
    if ((C.poles || {})[pc.id]) { for (const p of C.poles[pc.id]) if (V[p.b1]) L.push([V[p.b1], p]); }
    else if ((C.bornes || {})[pc.id]) { for (const [b, I] of Object.entries(C.bornes[pc.id])) if (V[b]) L.push([V[b], I]); }
    else if (pc.type === "reseau") {
      for (const b of M.bornesAbs(pc)) {
        if (!V[b.id]) continue;
        const I = { re: 0, im: 0 };
        for (const g of C.segments) { if (g.x1 === b.x && g.y1 === b.y) { I.re += g.re; I.im += g.im; } else if (g.x2 === b.x && g.y2 === b.y) { I.re -= g.re; I.im -= g.im; } }
        L.push([V[b.id], I]);
      }
    } else if (!/^(sectionneur|disjoncteur|disj_moteur|differentiel|poles|thermique|moteur|moteur6|moteur2v|condensateurs|irve|variateur|demarreur|transfo)$/.test(pc.type)) return null;   // sinon : un appareil ouvert ou à l'arrêt, rien ne passe
    let P = 0, Q = 0; const I = [], T = [];
    for (const [v, i] of L) { P += v.re * i.re + v.im * i.im; Q += v.im * i.re - v.re * i.im; if (Math.hypot(v.re, v.im) > 1) { I.push(Math.hypot(i.re, i.im)); T.push(v); } }
    if (P < -1e-6) { P = -P; Q = -Q; }   // appareil câblé « tête en bas » : l'énergie le traverse dans l'autre sens
    const S = Math.hypot(P, Q), U = T.length >= 2 ? Math.hypot(T[0].re - T[1].re, T[0].im - T[1].im) : T.length ? Math.hypot(T[0].re, T[0].im) : 0;
    return { P, Q, S, cos: S > 0.5 ? P / S : null, I, U, n: I.length };
  }
  const API = { simulation, scenario, lireTension, POT_ALIM, PRINCIPAL, pannesPossibles, panneVisible, essaiAuto, puissances };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasMoteur = API;
})(typeof window !== "undefined" ? window : globalThis);
