/* Atelier schémas — le chronogramme (27 novembre 2026)
   Pendant la simulation, une ligne par élément, qui trace son état au fil du temps de la simulation :
   - commandes : boutons, arrêt d'urgence, sélecteurs, interrupteurs, fins de course, capteurs (1 = actionné) ;
   - bobines : contacteurs, relais, relais temporisés (1 = alimentée), et le contact temporisé (1 = fermé) ;
   - protections : relais thermique, disjoncteurs, sectionneur, fusibles (la ligne apparaît quand elle change) ;
   - sorties : voyants, électrovannes (1 = alimenté) ; moteurs : vitesse avec son sens, couplage étoile ou triangle ;
   - automate : entrées et sorties qui ont servi, étapes actives du GRAFCET ;
   - grandeurs : fréquence du variateur, potentiomètre, position du chariot, niveau de la cuve, caisses du tapis, lisse de la
     barrière, cabine et porte du monte-charge, niveau de la station de pompage ; chaudière (2 décembre) : pression, niveau
     d'eau, température ; afficheurs à seuils (mesure, relais) ; brûleur (flamme, mise en sécurité), klaxon.
   L'éditeur appelle demarrer(schema, E) au lancement de la simulation, echantillon(E) quand l'état change,
   tic(t) sinon (pour faire défiler), arreter() à la fin. On ne garde que les changements ([t, v]).
   Un clic sur le tracé pose un repère : le bandeau donne alors l'écart de temps avec le curseur.
   Grandeur régulée (four, surpresseur, cuve en PID, 1er décembre) : sa ligne est plus haute, à l'échelle de ce qu'on voit ; la
   consigne y est tracée en pointillés, avec ses changements ; pour la dernière réponse (échelon ou perturbation), une fois
   stable : la bande des 5 % autour de la valeur finale, le dépassement, le temps de réponse (ou de retour) et l'erreur
   statique (calculés par le moteur), résumés sous la ligne. « Garder » garde la réponse en cours (3 au plus, avec les
   réglages de la régulation et ses mesures) : elle est redessinée en couleur sur la réponse suivante, calée sur son début
   (après « Tout remettre à zéro » ou un nouvel échelon), pour comparer deux réglages ; « Oublier » les efface. */
(function () {
  "use strict";
  const M = window.SchemasModele;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nf = (x, d) => { const k = 10 ** (d || 0); return String(Math.round(x * k) / k).replace(".", ","); };
  const GROUPES = [["cmd", "Commandes"], ["bob", "Bobines"], ["pro", "Protections"], ["sor", "Sorties"], ["api", "Automate"], ["ana", "Grandeurs"]];
  const SOUS = { bp_no: "bouton", bp_nf: "bouton", arret_urgence: "arrêt d'urgence", selecteur: "sélecteur", interrupteur: "interrupteur",
    fdc_no: "fin de course", fdc_nf: "fin de course", capteur: "capteur", capteur3: "capteur", pressostat: "pressostat", flotteur: "interrupteur de niveau", thermostat: "thermostat", compteur: "compteur d'eau (impulsions)" };
  const FENETRES = [[10000, "10 s"], [20000, "20 s"], [60000, "1 min"], [120000, "2 min"], [300000, "5 min"]];
  const GARDE = 10 * 60 * 1000;   // on garde 10 minutes d'historique

  let P = null;              // { L: les lignes, t: le temps courant de la simulation }
  let fantomes = [];         // les courbes gardées : { k, t0, pts: [[t − t0, v]], reglages, mesures, n }
  const RIEN_PERF = "La régulation n'a pas encore démarré.";
  const COUL_F = ["#e8590c", "#7048e8", "#0c8599"];
  let ouvert = false, souhait = false, fige = null, fen = 20000, repere = null, curseurT = null, dernierDessin = 0, hauteur = 0;

  /* ---------- les lignes, d'après le schéma ---------- */
  function construire(schema) {
    const L = [], pieces = (schema && schema.pieces) || [];
    const ajouter = (o) => { if (!L.some((x) => x.k === o.k)) L.push(Object.assign({ vals: [], consVals: [], vue: !o.auto, change: false, min: 0, max: 1 }, o)); };
    const perf = (r) => (E) => { const a = A(E, r); return a ? a.perf || null : null; };
    const A = (E, r) => (E.appareils && E.appareils[r]) || null;
    const contacts = new Set();
    for (const pc of pieces) {
      const r = (pc.ref || "").trim(), t = pc.type; if (!r && t !== "automate") continue;
      if (SOUS[t]) ajouter({ k: "a:" + r, lib: r, sous: SOUS[t], g: "cmd", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.actionne : null; } });
      else if (t === "bobine" || t === "relais") ajouter({ k: "a:" + r, lib: r, sous: t === "bobine" ? "bobine du contacteur" : "bobine du relais", g: "bob", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if (t === "telerupteur") ajouter({ k: "a:" + r, lib: r, sous: "télérupteur (1 = basculé)", g: "bob", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.bascule : null; } });
      else if (t === "teletrans") ajouter({ k: "a:" + r, lib: r, sous: "télétransmetteur (alarmes)", g: "sor", ty: "bus", lire: (E) => { const a = A(E, r); return a ? (a.alim ? String(a.alarmes || 0) : "arrêt") : null; } });
      else if (t === "pompedos") ajouter({ k: "a:" + r, lib: r, sous: "pompe doseuse (coups)", g: "sor", ty: "bus", lire: (E) => { const a = A(E, r); return a ? (a.alim ? String(a.coups || 0) : "arrêt") : null; } });
      else if (t === "luminaire") ajouter({ k: "a:" + r, lib: r, sous: "luminaire (1 = allumé)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if (t === "baes") ajouter({ k: "a:" + r, lib: r, sous: "BAES (1 = allumé, sur sa batterie)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.secours : null; } });
      else if (t === "tempo_travail" || t === "tempo_repos") ajouter({ k: "a:" + r, lib: r, sous: t === "tempo_travail" ? "bobine (retard à la mise sous tension)" : "bobine (retard à la coupure)", g: "bob", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if ((t === "contact_tno" || t === "contact_tnf") && !contacts.has(r)) {
        contacts.add(r);
        const id = pc.id, num = ((M && M.parametres(pc)) || {}).num || "";
        ajouter({ k: "c:" + r, lib: r, sous: `contact temporisé ${t === "contact_tno" ? "NO" : "NF"}${num ? " " + num : ""} (1 = fermé)`, g: "bob", ty: "bin", lire: (E) => { const o = E.pieces && E.pieces[id]; return o ? !!o.ferme : null; } });
      }
      else if (t === "thermique" || t === "disj_moteur") ajouter({ k: "p:" + r, lib: r, sous: "déclenché", g: "pro", ty: "bin", auto: true, lire: (E) => { const a = A(E, r); return a ? !!a.declenche : null; } });
      else if (t === "cpi") ajouter({ k: "p:" + r, lib: r, sous: "défaut d'isolement signalé", g: "pro", ty: "bin", auto: true, lire: (E) => { const a = A(E, r); return a ? !!a.alarme : null; } });
      else if (t === "disjoncteur" || t === "sectionneur" || t === "differentiel") ajouter({ k: "p:" + r, lib: r, sous: "ouvert", g: "pro", ty: "bin", auto: true, lire: (E) => { const a = A(E, r); return a ? a.ferme === false : null; } });
      else if (t === "fusible") ajouter({ k: "p:" + r, lib: r, sous: "fondu", g: "pro", ty: "bin", auto: true, lire: (E) => { const a = A(E, r); return a ? !!a.fondu : null; } });
      else if (t === "voyant") ajouter({ k: "a:" + r, lib: r, sous: "voyant (1 = allumé)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if (t === "frein") ajouter({ k: "a:" + r, lib: r, sous: "frein (1 = desserré)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if (t === "electrovanne") ajouter({ k: "a:" + r, lib: r, sous: "électrovanne", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if (t === "moteur" || t === "moteur6" || t === "moteur2v") {
        ajouter({ k: "m:" + r, lib: r, sous: "vitesse (sens avant en haut)", g: "sor", ty: "ana", min: 0, max: 1, haut: 1, fmt: (v) => (Math.abs(v) < 0.02 ? "arrêté" : `${nf(Math.abs(v) * 100)} % ${v > 0 ? "avant" : "arrière"}`),
          lire: (E) => { const a = A(E, r); return a ? (a.w || 0) : null; } });
        if (t === "moteur2v") ajouter({ k: "y:" + r, lib: r, sous: "vitesse", g: "sor", ty: "bus", lire: (E) => { const a = A(E, r); return a ? (a.couplage === "pv" ? "petite vitesse" : a.couplage === "gv" ? "grande vitesse" : "") : null; } });
        if (t === "moteur6") ajouter({ k: "y:" + r, lib: r, sous: "couplage", g: "sor", ty: "bus", lire: (E) => { const a = A(E, r); return a ? (a.couplage === "etoile" ? "étoile Y" : a.couplage === "triangle" ? "triangle Δ" : "") : null; } });
      }
      else if (t === "automate") {
        const id = pc.id, ra = r || "API", noms = (pc.prog && pc.prog.noms) || {}, ne = pc.p && (pc.p.modele === "zelio" || pc.p.modele === "twido") ? 12 : pc.p && pc.p.modele === "tsx" ? 16 : 8;   // le module logique et le Twido : 12 entrées ; le TSX 37 : 16
        for (let k = 0; k < ne; k++) {
          const ad = "%I0." + k, nm = noms[ad];
          ajouter({ k: "i:" + ra + k, lib: nm || ad, sous: (nm ? ad + " · " : "") + "entrée de " + ra, g: "api", ty: "bin", auto: true, lire: (E) => { const a = A(E, ra); return a && a.entrees ? !!a.entrees[k] : null; } });
        }
        for (let k = 0; k < 8; k++) {
          const ad = "%Q0." + k, nm = noms[ad];
          ajouter({ k: "q:" + ra + k, lib: nm || ad, sous: (nm ? ad + " · " : "") + "sortie de " + ra, g: "api", ty: "bin", auto: true, lire: (E) => { const a = A(E, ra); return a && a.sorties ? !!a.sorties[k] : null; } });
        }
        ajouter({ k: "x:" + ra, lib: "Étapes", sous: "étapes actives du GRAFCET de " + ra, g: "api", ty: "bus", auto: true,
          lire: (E) => { const o = E.pieces && E.pieces[id]; return o && Array.isArray(o.X) ? o.X.map((n) => "X" + n).join(" ") : null; } });
      }
      else if (t === "variateur") ajouter({ k: "f:" + r, lib: r, sous: "fréquence de sortie", g: "ana", ty: "ana", min: 0, max: 50, fmt: (v) => nf(v, 1) + " Hz", lire: (E) => { const a = A(E, r); return a ? (a.fs || 0) : null; } });
      else if (t === "module") ajouter({ k: "s:" + r, lib: r, sous: "module de sécurité (1 = armé, sorties fermées)", g: "ana", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.sorties : null; } });
      else if (t === "demarreur") ajouter({ k: "f:" + r, lib: r, sous: "rampe du démarreur (tension de sortie)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => (v >= 0.999 ? "démarrage fini" : nf(v * 100) + " % de la rampe"), lire: (E) => { const a = A(E, r); return a ? Math.min(1, (a.fs || 0) / 50) : null; } });
      else if (t === "potentiometre") ajouter({ k: "v:" + r, lib: r, sous: "potentiomètre", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => nf(v * 100) + " %", lire: (E) => { const a = A(E, r); return a && a.pos != null ? a.pos : null; } });
      else if (t === "chariot") ajouter({ k: "o:" + r, lib: r, sous: "position du chariot (droite en haut)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => (v < 0.01 ? "à gauche" : v > 0.99 ? "à droite" : nf(v * 100) + " % de la course"), lire: (E) => { const a = A(E, r); return a && a.pos != null ? a.pos : null; } });
      else if (t === "cuve") ajouter({ k: "o:" + r, lib: r, sous: "niveau de la cuve", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => nf(v * 100) + " %", lire: (E) => { const a = A(E, r); return a && a.niv != null ? a.niv : null; },
        cons: (E) => { const c = consignePID(E, pc, pieces); return c == null ? null : c / 100; }, perf: perf(r), ech: 0.01, unite: "%", reglages: (E) => reglagesPID(E, pc, pieces) });
      else if (t === "four") ajouter({ k: "o:" + r, lib: r, sous: "température (consigne en pointillés)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => nf(Math.round(v)) + " °C", lire: (E) => { const a = A(E, r); return a && a.temp != null ? a.temp : null; },
        cons: (E) => { const so = ((M && M.parametres(pc)) || {}).sonde, q = pieces.find((x) => x.type === "regulateur" && E.pieces && E.pieces[x.id] && E.pieces[x.id].sonde === so); return q ? Number(E.pieces[q.id].sp) || 0 : null; }, perf: perf(r), ech: 1, unite: "°C",
        reglages: (E) => { const so = ((M && M.parametres(pc)) || {}).sonde, q = pieces.find((x) => x.type === "regulateur" && E.pieces && E.pieces[x.id] && E.pieces[x.id].sonde === so); if (!q) return ""; const Q = M.parametres(q); return `Xp ${nf(Number(Q.xp) || 0, 1)} °C · Ti ${nf(Number(Q.ti) || 0, 1)} s · Td ${nf(Number(Q.td) || 0, 1)} s`; } });
      else if (t === "regulateur") ajouter({ k: "s:" + r, lib: r, sous: "sortie du régulateur (1 = chauffe)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!(a.alim && a.sortie) : null; } });
      else if (t === "surpresseur") ajouter({ k: "o:" + r, lib: r, sous: "pression (consigne en pointillés)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => nf(v, 2) + " bar", lire: (E) => { const a = A(E, r); return a && a.pres != null ? a.pres : null; },
        cons: (E) => { const c = consignePID(E, pc, pieces), tr = pieces.find((q) => q.type === "transmetteur" && q.ref === ((M && M.parametres(pc)) || {}).transmetteur); return c == null || !tr ? null : (c * (Number(M.parametres(tr).etendue) || 10)) / 100; }, perf: perf(r), ech: 1, unite: "bar", reglages: (E) => reglagesPID(E, pc, pieces) });
      else if (t === "tapis" || t === "tri") ajouter({ k: "o:" + r, lib: r, sous: "caisses vues par le capteur", g: "ana", ty: "bus", lire: (E) => { const a = A(E, r); return a && a.vues != null ? String(a.vues) : null; } });
      else if (t === "barriere") ajouter({ k: "o:" + r, lib: r, sous: "lisse (levée en haut)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => (v < 0.01 ? "baissée" : v > 0.99 ? "levée" : nf(v * 100) + " %"), lire: (E) => { const a = A(E, r); return a && a.pos != null ? a.pos : null; } });
      else if (t === "montecharge") {
        ajouter({ k: "o:" + r, lib: r, sous: "cabine (en haut en haut)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => (v < 0.01 ? "en bas" : v > 0.99 ? "en haut" : nf(v * 100) + " %"), lire: (E) => { const a = A(E, r); return a && a.pos != null ? a.pos : null; } });
        ajouter({ k: "p:" + r, lib: r, sous: "porte (1 = fermée)", g: "ana", ty: "bin", lire: (E) => { const a = A(E, r); return a && a.porte != null ? !!a.porte : null; } });
      } else if (t === "avertisseur") ajouter({ k: "a:" + r, lib: r, sous: "klaxon (1 = il sonne)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.alim : null; } });
      else if (t === "bruleur") {
        ajouter({ k: "a:" + r, lib: r, sous: "brûleur (1 = flamme)", g: "sor", ty: "bin", lire: (E) => { const a = A(E, r); return a ? !!a.flamme : null; } });
        ajouter({ k: "p:" + r, lib: r, sous: "brûleur en sécurité (défaut)", g: "pro", ty: "bin", auto: true, lire: (E) => { const a = A(E, r); return a ? !!a.defaut : null; } });
      } else if (t === "afficheur") {
        const Q = (M && M.parametres(pc)) || {}, pt = Q.entree === "pt100", u = pt ? "°C" : Q.unite || "", dc = Math.max(0, Math.min(3, Number(Q.dec) || 0));
        const a0 = pt ? 0 : Number(Q.min) || 0, a1 = pt ? 100 : Number(Q.max) || 1;
        ajouter({ k: "o:" + r, lib: r, sous: "mesure affichée", g: "ana", ty: "ana", min: Math.min(a0, a1), max: Math.max(a0, a1), fmt: (v) => nf(v, dc) + (u ? " " + u : ""), lire: (E) => { const a = A(E, r); return a && !a.err && a.val != null ? a.val : null; } });
        for (const [n, f] of [[1, Q.f1], [2, Q.f2]]) if (f === "haut" || f === "bas") ajouter({ k: "r:" + r + "-" + n, lib: r, sous: `relais R${n} (1 = fermé)`, g: "ana", ty: "bin", auto: true, lire: (E) => { const a = A(E, r); return a ? !!a["r" + n] : null; } });
      } else if (t === "chaudiere") {
        const Q = (M && M.parametres(pc)) || {};
        ajouter({ k: "o:" + r, lib: r, sous: "pression de la chaudière", g: "ana", ty: "ana", min: 0, max: Number(Q.soupape) || 10, fmt: (v) => nf(v, 2) + " bar", lire: (E) => { const a = A(E, r); return a && a.pres != null ? a.pres : null; } });
        ajouter({ k: "n:" + r, lib: r, sous: "niveau d'eau", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => nf(v * 100) + " %", lire: (E) => { const a = A(E, r); return a && a.niv != null ? a.niv : null; } });
        ajouter({ k: "t:" + r, lib: r, sous: "température de l'eau", g: "ana", ty: "ana", auto: true, min: 0, max: 200, fmt: (v) => nf(v) + " °C", lire: (E) => { const a = A(E, r); return a && a.temp != null ? a.temp : null; } });
      } else if (t === "silo") {
        ajouter({ k: "o:" + r, lib: r, sous: "vanne (ouverte en haut)", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => (v < 0.01 ? "fermée" : v > 0.99 ? "ouverte" : nf(v * 100) + " %"), lire: (E) => { const a = A(E, r); return a && a.r != null ? a.r : null; } });
        ajouter({ k: "n:" + r, lib: r, sous: "drêche dans la remorque", g: "ana", ty: "ana", min: 0, max: 2000, fmt: (v) => nf(v) + " kg", lire: (E) => { const a = A(E, r); return a ? (a.remorque ? a.chargeKg || 0 : 0) : null; } });
      } else if (t === "injection") {
        ajouter({ k: "o:" + r, lib: r, sous: "dosage (mL de produit par m³ d'eau)", g: "ana", ty: "ana", min: 0, max: Math.max(1, Number(((M && M.parametres(pc)) || {}).cible) || 20) * 1.5, fmt: (v) => nf(v, 1) + " mL/m³", lire: (E) => { const a = A(E, r); return a && a.dosage != null ? a.dosage : null; } });
        ajouter({ k: "n:" + r, lib: r, sous: "bidon de produit", g: "ana", ty: "ana", min: 0, max: 100, fmt: (v) => nf(v) + " %", lire: (E) => { const a = A(E, r); return a && a.bidon != null ? a.bidon : null; } });
      } else if (t === "station") ajouter({ k: "o:" + r, lib: r, sous: "niveau de la bâche", g: "ana", ty: "ana", min: 0, max: 1, fmt: (v) => nf(v * 100) + " %", lire: (E) => { const a = A(E, r); return a && a.niv != null ? a.niv : null; } });
      else if (t === "spbe") {   // la station du labo : le bassin et le réservoir (en %)
        ajouter({ k: "ob:" + r, lib: r + " bassin", sous: "niveau du bassin de reprise", g: "ana", ty: "ana", min: 0, max: 100, fmt: (v) => nf(v) + " %", lire: (E) => { const a = A(E, r); return a && a.bassin != null ? a.bassin : null; } });
        ajouter({ k: "or:" + r, lib: r + " réservoir", sous: "niveau du réservoir (château d'eau)", g: "ana", ty: "ana", min: 0, max: 100, fmt: (v) => nf(v) + " %", lire: (E) => { const a = A(E, r); return a && a.reservoir != null ? a.reservoir : null; } });
      }
    }
    // la pince ampèremétrique, si on la pose : le courant qu'elle mesure (jusqu'à 6 In du plus gros moteur)
    const In = (pc) => ((Number(((M && M.parametres(pc)) || {}).puissance) || 2.2) * 1000) / (Math.sqrt(3) * 400 * 0.8 * 0.82);
    const imax = Math.max(1, ...pieces.filter((pc) => /^moteur(6|2v)?$/.test(pc.type)).map((pc) => 6 * In(pc)));
    ajouter({ k: "pince", lib: "Pince", sous: "courant mesuré par la pince", g: "ana", ty: "ana", auto: true, min: 0, max: imax, fmt: (v) => (v < 0.0995 ? nf(v * 1000) + " mA" : nf(v, 2) + " A"), lire: (E) => (E.pinceI != null ? E.pinceI : null) });
    const rang = (g) => GROUPES.findIndex((x) => x[0] === g);
    const nat = (a, b) => String(a).localeCompare(String(b), "fr", { numeric: true });
    const sorteApi = (p) => "iqx".indexOf(p.k[0]);   // automate : entrées, sorties, puis étapes
    return L.sort((a, b) => rang(a.g) - rang(b.g) || (a.g === "api" ? sorteApi(a) - sorteApi(b) || nat(a.k, b.k) : nat(a.lib, b.lib) || nat(a.k, b.k)));
  }

  /* ---------- l'enregistrement ---------- */
  function demarrer(schema, E) {
    const anciens = P ? new Map(P.L.map((p) => [p.k, p])) : new Map(), cleAvant = P ? P.cle : "";
    P = { L: construire(schema), t: (E && E.t) || 0 };
    P.cle = P.L.map((p) => p.k).join("|");
    if (P.cle === cleAvant) for (const p of P.L) { const a = anciens.get(p.k); if (a && a.choix != null) { p.choix = a.choix; p.vue = a.choix; } }   // même schéma relancé : les lignes que l'élève a cochées ou décochées
    if (cleAvant && P.cle !== cleAvant) fantomes = [];   // un autre schéma : les courbes gardées ne lui vont plus
    fige = null; repere = null; curseurT = null;
    if (souhait) ouvert = true;
    if (E) echantillon(E);
    construireCadre(); dessiner(true);
  }
  function echantillon(E) {
    if (!P || !E) return;
    const t = E.t || 0;
    if (t + 1 < P.t) {   // la simulation est repartie de zéro (« Tout remettre à zéro ») : le tracé aussi (les courbes gardées restent)
      for (const p of P.L) { p.vals = []; p.consVals = []; p.perfV = null; }
      repere = null; curseurT = null; fige = null; const bf = $("ch-figer"); if (bf) { bf.setAttribute("aria-pressed", "false"); bf.textContent = "Figer"; }
    }
    P.t = t; P.E = E;
    for (const p of P.L) {
      let v; try { v = p.lire(E); } catch (e) { v = null; }
      if (p.cons) {
        let c = null; try { c = p.cons(E); } catch (e) { c = null; }
        if (c != null && Number.isFinite(c)) {
          p.consV = c; if (c > p.max) p.max = c; if (c < p.min) p.min = c;
          const dc = p.consVals[p.consVals.length - 1]; if (!dc || Math.abs(dc[1] - c) > 1e-9) p.consVals.push([t, c]);
        }
      }
      if (p.perf) { try { p.perfV = p.perf(E); } catch (e) { p.perfV = null; } }
      if (v == null) continue;
      if (p.ty === "bin") v = !!v;
      const d = p.vals[p.vals.length - 1];
      if (p.ty === "ana") {
        if (v < p.min) p.min = v; if (v > p.max) p.max = v;
        const pas = (p.max - p.min || 1) * 0.004;
        if (d && Math.abs(d[1] - v) < pas) continue;
      } else if (d && d[1] === v) continue;
      if (d && d[0] === t) d[1] = v; else p.vals.push([t, v]);
      if (p.vals.length > 1) p.change = true;
      if (p.auto && p.choix == null && !p.vue && (p.vals.length > 1 || (p.g === "api" && p.vals.some(([, x]) => x)))) { p.vue = true; P.nouvelles = true; }
    }
    const lim = t - GARDE;
    if (lim > 0) for (const p of P.L) for (const V of [p.vals, p.consVals]) { let k = 0; while (k < V.length - 1 && V[k + 1][0] < lim) k++; if (k) V.splice(0, k); }
    if (P.nouvelles && ouvert) { P.nouvelles = false; majLignes(); }
    dessiner(false);
  }
  function tic(t) { if (!P) return; P.t = t; dessiner(false); }
  function arreter() { souhait = ouvert; ouvert = false; majCadre(); }

  /* ---------- le cadre : bandeau, tracé, choix des lignes ---------- */
  function construireCadre() {
    const vue = $("sc-vue"); if (!vue) return;
    let z = $("sc-chrono");
    if (!z) {
      z = document.createElement("div"); z.className = "sc-chrono"; z.id = "sc-chrono"; z.hidden = true;
      z.innerHTML = `<div class="ch-poignee" id="ch-poignee" title="Glisser pour agrandir ou réduire"></div>
        <div class="ch-tete"><b>Chronogramme</b><span class="ch-mesure" id="ch-mesure" aria-live="polite"></span>
          <span class="ch-outils"><label class="ch-fen">Fenêtre <select id="ch-fen">${FENETRES.map(([v, l]) => `<option value="${v}"${v === fen ? " selected" : ""}>${l}</option>`).join("")}</select></label>
          <button type="button" class="ch-b" id="ch-figer" aria-pressed="false">Figer</button><button type="button" class="ch-b" id="ch-effacer">Effacer</button>
          <button type="button" class="ch-b" id="ch-garder" hidden title="Garder la courbe de la grandeur régulée, pour la comparer avec un autre réglage">Garder</button><button type="button" class="ch-b" id="ch-oublier" hidden title="Effacer les courbes gardées">Oublier</button>
          <button type="button" class="ch-b" id="ch-lignes" aria-expanded="false">Lignes</button><button type="button" class="ch-b" id="ch-image">Image</button>
          <button type="button" class="ch-b ch-x" id="ch-fermer" aria-label="Fermer le chronogramme">✕</button></span></div>
        <div class="ch-choix" id="ch-choix" hidden></div>
        <div class="ch-trace" id="ch-trace"></div>`;
      vue.appendChild(z);
      $("ch-fen").onchange = (e) => { fen = +e.target.value; dessiner(true); };
      $("ch-figer").onclick = () => { fige = fige == null ? P.t : null; $("ch-figer").setAttribute("aria-pressed", String(fige != null)); $("ch-figer").textContent = fige != null ? "Reprendre" : "Figer"; dessiner(true); };
      $("ch-effacer").onclick = () => { if (!P) return; for (const p of P.L) { const d = p.vals[p.vals.length - 1]; p.vals = d ? [[P.t, d[1]]] : []; const dc = p.consVals[p.consVals.length - 1]; p.consVals = dc ? [[P.t, dc[1]]] : []; } repere = null; curseurT = null; fige = null; $("ch-figer").setAttribute("aria-pressed", "false"); $("ch-figer").textContent = "Figer"; dessiner(true); };
      $("ch-lignes").onclick = () => { const c = $("ch-choix"); c.hidden = !c.hidden; $("ch-lignes").setAttribute("aria-expanded", String(!c.hidden)); if (!c.hidden) majLignes(); };
      $("ch-image").onclick = exporterImage;
      $("ch-garder").onclick = garder;
      $("ch-oublier").onclick = () => { fantomes = []; P && (P.msg = { t: performance.now() + 4000, txt: "Courbes gardées effacées." }); majCadre(); dessiner(true); };
      $("ch-fermer").onclick = () => basculer(false);
      const tr = $("ch-trace");
      tr.addEventListener("pointermove", (e) => { const t = tempsDe(e); curseurT = t; dessiner(true); });
      tr.addEventListener("pointerleave", () => { curseurT = null; dessiner(true); });
      tr.addEventListener("click", (e) => { const t = tempsDe(e); if (t == null) return; repere = repere != null && Math.abs(repere - t) < 60 ? null : t; dessiner(true); });
      const po = $("ch-poignee");
      po.addEventListener("pointerdown", (e) => {
        e.preventDefault(); po.setPointerCapture(e.pointerId);
        const h0 = z.getBoundingClientRect().height, y0 = e.clientY, haut = window.innerWidth <= 980;
        const bouge = (ev) => { const H = vue.getBoundingClientRect().height; hauteur = Math.max(130, Math.min(H * 0.8, h0 + (haut ? ev.clientY - y0 : y0 - ev.clientY))); majCadre(); dessiner(true); };
        const fin = () => { po.removeEventListener("pointermove", bouge); po.removeEventListener("pointerup", fin); };
        po.addEventListener("pointermove", bouge); po.addEventListener("pointerup", fin);
      });
    }
    majCadre();
  }
  function majCadre() {
    const z = $("sc-chrono"), vue = $("sc-vue");
    if (z) z.classList.toggle("ch-grand", !!(P && P.L.some((p) => p.perf && p.vue)));   // une grandeur régulée : un peu plus de place
    if (z) { z.hidden = !ouvert; if (hauteur) z.style.height = hauteur + "px"; }
    document.body.classList.toggle("chrono", ouvert);
    if (vue) vue.style.setProperty("--ch-h", ouvert && z ? Math.round(z.getBoundingClientRect().height) + "px" : "0px");
    const b = document.querySelector('#sc-barre [data-a="chrono"]'); if (b) b.setAttribute("aria-pressed", String(ouvert));
    const g = $("ch-garder"), o = $("ch-oublier");
    if (g) g.hidden = !(P && P.L.some((p) => p.perf));
    if (o) { o.hidden = !fantomes.length; o.textContent = fantomes.length > 1 ? `Oublier (${fantomes.length})` : "Oublier"; }
  }
  function basculer(v) {
    ouvert = v == null ? !ouvert : !!v; souhait = ouvert;
    if (ouvert) construireCadre();
    majCadre();
    if (ouvert) { majLignes(); dessiner(true); }
  }
  function majLignes() {
    const c = $("ch-choix"); if (!c || c.hidden || !P) return;
    c.innerHTML = GROUPES.map(([g, nom]) => {
      const L = P.L.filter((p) => p.g === g && (!p.auto || p.change || p.vue)); if (!L.length) return "";
      return `<div class="ch-gr"><b>${nom}</b>${L.map((p) => `<label><input type="checkbox" data-k="${esc(p.k)}"${p.vue ? " checked" : ""}> ${esc(p.lib)} <small>${esc(p.sous)}</small></label>`).join("")}</div>`;
    }).join("") || `<p class="discret">Rien à tracer : ce schéma n'a pas encore d'élément avec un repère.</p>`;
    for (const x of c.querySelectorAll("[data-k]")) x.onchange = () => { const p = P.L.find((q) => q.k === x.dataset.k); if (p) { p.vue = p.choix = x.checked; dessiner(true); } };
  }

  /* ---------- le tracé ---------- */
  let geo = null;   // la géométrie du dernier tracé, pour retrouver le temps sous le pointeur
  function tempsDe(e) {
    if (!geo) return null;
    const r = $("ch-trace").getBoundingClientRect(), x = e.clientX - r.left;
    if (x < geo.x0 || x > geo.x1) return null;
    return geo.t0 + ((x - geo.x0) / (geo.x1 - geo.x0)) * geo.fen;
  }
  function couleurs() {
    const s = getComputedStyle(document.body), v = (n, d) => (s.getPropertyValue(n) || "").trim() || d;
    const fond = v("--paper", "#ffffff"), sombre = clarte(fond) < 0.4;
    return { fond, encre: v("--ink", "#15202b"), encre2: v("--ink-2", "#44525f"), encre3: v("--ink-3", "#77838f"), trait: v("--rule", "#d5dce3"), trait2: v("--rule-2", "#e6ebef"),
      cmd: v("--accent", "#1d3f7a"), bob: v("--force", "#c2410c"), pro: v("--bad", "#b42318"), sor: v("--good", "#146c43"), api: sombre ? "#b49cff" : "#6d28d9", ana: v("--ink-2", "#44525f") };
  }
  function clarte(c) {   // de 0 (noir) à 1 (blanc), pour une couleur #rrggbb ou rgb(r, g, b)
    let r = 255, g = 255, b = 255; const h = /^#([0-9a-f]{6})$/i.exec(c), q = /rgba?\((\d+)[ ,]+(\d+)[ ,]+(\d+)/.exec(c);
    if (h) { r = parseInt(h[1].slice(0, 2), 16); g = parseInt(h[1].slice(2, 4), 16); b = parseInt(h[1].slice(4, 6), 16); } else if (q) { r = +q[1]; g = +q[2]; b = +q[3]; }
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }
  // la consigne (en %) du variateur en régulation PID qui fait tourner la pompe de cette partie opérative (null : pas de PID)
  function consignePID(E, pc, pieces) {
    const mo = ((M && M.parametres(pc)) || {}).moteur, m = mo && E.appareils ? E.appareils[mo] : null;
    if (!m || !m.variateur) return null;
    const pv = pieces.find((q) => q.type === "variateur" && q.ref === m.variateur), o = pv && E.pieces ? E.pieces[pv.id] : null;
    return o && o.pid && o.sp != null ? o.sp : null;
  }
  function reglagesPID(E, pc, pieces) {   // P, I, D du variateur en PID qui fait tourner la pompe
    const mo = ((M && M.parametres(pc)) || {}).moteur, m = mo && E.appareils ? E.appareils[mo] : null;
    const pv = m && m.variateur ? pieces.find((q) => q.type === "variateur" && q.ref === m.variateur) : null; if (!pv) return "";
    const Q = M.parametres(pv); return `P ${nf(Number(Q.rpg) || 0, 2)} · I ${nf(Number(Q.rig) || 0, 2)} · D ${nf(Number(Q.rdg) || 0, 2)}`;
  }
  function valeurA(p, t) {   // la valeur d'une ligne à l'instant t (la dernière connue avant)
    let v = null; for (const [ti, vi] of p.vals) { if (ti <= t) v = vi; else break; } return v;
  }
  function svgTrace(W, pourImage) {
    const C = couleurs(), L = P.L.filter((p) => p.vue && p.vals.length);
    const tFin = fige != null ? fige : P.t, t0 = Math.max(0, tFin - fen);
    const LAB = Math.round(Math.min(170, Math.max(104, W * 0.17))), x0 = LAB + 6, x1 = W - 12;
    const X = (t) => x0 + ((t - t0) / fen) * (x1 - x0);
    const HL = { bin: 24, bus: 24, ana: 44 }, GH = 16;
    let y = 6, h = "", lab = "";
    const lignes = [];
    for (const [g, nom] of GROUPES) {
      const G = L.filter((p) => p.g === g); if (!G.length) continue;
      lab += `<text x="8" y="${y + 11}" font-size="10" font-weight="700" letter-spacing=".08em" fill="${C.encre3}">${esc(nom.toUpperCase())}</text>`;
      y += GH;
      for (const p of G) {   // une grandeur régulée : plus haute, avec son résumé (une ou deux lignes) et la légende des courbes gardées
        const hl = p.perf ? 104 : HL[p.ty]; lignes.push({ p, y, hl });
        y += hl + 6 + (p.perf ? 4 + 12 * (deuxLignes(txtPerf(p) || RIEN_PERF, x1 - x0).length + fantomes.filter((f) => f.k === p.k).length) : 0);
      }
    }
    const H = y + 22;
    // la grille du temps
    // le pas de la grille du temps : le plus petit qui laisse au moins 44 px entre deux étiquettes (téléphone, fenêtre de 5 min)
    const pas = [1000, 2000, 5000, 10000, 20000, 30000, 60000, 120000].find((q) => (q * (x1 - x0)) / fen >= 44) || 120000;
    let grille = "";
    for (let t = Math.ceil(t0 / pas) * pas; t <= tFin + 1e-6; t += pas) {
      const x = X(t); if (x < x0 - 0.5) continue;
      grille += `<line x1="${x}" y1="4" x2="${x}" y2="${H - 20}" stroke="${C.trait2}" stroke-width="1"/><text x="${x}" y="${H - 6}" font-size="10" text-anchor="middle" fill="${C.encre3}">${nf(t / 1000)} s</text>`;
    }
    // chaque ligne
    for (const { p, y: yl, hl } of lignes) {
      const col = C[p.g] || C.encre2, vDeb = valeurA(p, t0);
      const pts = [[t0, vDeb]].concat(p.vals.filter(([t]) => t > t0 && t <= tFin)).filter(([, v]) => v != null);
      pts.push([tFin, pts.length ? pts[pts.length - 1][1] : null]);
      const yb = yl + hl - 3, yh = yl + 3;
      lab += `<text x="8" y="${yl + (p.ty === "ana" ? 14 : 12)}" font-size="12" font-weight="700" fill="${C.encre}">${esc(p.lib)}</text>`
        + `<text x="8" y="${yl + (p.ty === "ana" ? 27 : 22)}" font-size="9" fill="${C.encre3}">${esc(raccourcir(p.sous, LAB - 12))}</text>`;
      h += `<line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" stroke="${C.trait}" stroke-width="1"/>`;
      if (p.ty === "bin") {
        let d = "", fond = "";
        for (let k = 0; k < pts.length - 1; k++) {
          const [ta, va] = pts[k], tb = pts[k + 1][0], xa = Math.max(x0, X(ta)), xb = Math.min(x1, X(tb)), yy = va ? yh : yb;
          d += (k === 0 ? `M${xa} ${yy}` : `V${yy}`) + `H${xb}`;
          if (va && xb > xa) fond += `<rect x="${xa}" y="${yh}" width="${xb - xa}" height="${yb - yh}" fill="${col}" fill-opacity=".16"/>`;
        }
        h += fond + `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
      } else if (p.ty === "bus") {
        for (let k = 0; k < pts.length - 1; k++) {
          const [ta, va] = pts[k], tb = pts[k + 1][0], xa = Math.max(x0, X(ta)), xb = Math.min(x1, X(tb)); if (xb - xa < 0.5) continue;
          const ym = (yh + yb) / 2;
          if (!va) { h += `<line x1="${xa}" y1="${ym}" x2="${xb}" y2="${ym}" stroke="${C.encre3}" stroke-width="1.5"/>`; continue; }
          const c = Math.min(4, (xb - xa) / 2);
          h += `<path d="M${xa} ${ym}L${xa + c} ${yh}H${xb - c}L${xb} ${ym}L${xb - c} ${yb}H${xa + c}Z" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="1.5"/>`;
          if (xb - xa > 18) h += `<text x="${(xa + xb) / 2}" y="${ym + 4}" font-size="10.5" font-weight="700" text-anchor="middle" fill="${col}">${esc(raccourcir(String(va), xb - xa - 6))}</text>`;
        }
      } else if (p.perf) h += traceRegulee(p, pts, { C, col, X, x0, x1, t0, tFin, yh, yb });
      else {
        const mn = Math.min(p.min, 0), mx = Math.max(p.max, mn + 1e-9), Y = (v) => yb - ((v - mn) / (mx - mn)) * (yb - yh);
        if (mn < 0) h += `<line x1="${x0}" y1="${Y(0)}" x2="${x1}" y2="${Y(0)}" stroke="${C.trait}" stroke-dasharray="3 3"/>`;
        let d = "";
        for (let k = 0; k < pts.length; k++) { const [t, v] = pts[k]; const x = Math.min(x1, Math.max(x0, X(t))); d += (k ? "L" : "M") + x.toFixed(1) + " " + Y(v).toFixed(1); }
        h += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
        if (p.consV != null) h += `<line x1="${x0}" y1="${Y(p.consV).toFixed(1)}" x2="${x1}" y2="${Y(p.consV).toFixed(1)}" stroke="${col}" stroke-width="1.4" stroke-dasharray="6 4" opacity=".8"/>`;
      }
    }
    // le repère et le curseur
    const mesure = [];
    if (!pourImage) {
      if (repere != null && repere >= t0 && repere <= tFin) h += `<line x1="${X(repere)}" y1="4" x2="${X(repere)}" y2="${H - 20}" stroke="${C.encre}" stroke-width="1.2" stroke-dasharray="5 4"/>`;
      if (curseurT != null && curseurT >= t0 && curseurT <= tFin) {
        const xc = X(curseurT);
        h += `<line x1="${xc}" y1="4" x2="${xc}" y2="${H - 20}" stroke="${C.cmd}" stroke-width="1.2"/>`;
        for (const { p, y: yl, hl } of lignes) {
          const v = valeurA(p, curseurT); if (v == null) continue;
          const txt = p.ty === "bin" ? (v ? "1" : "0") : p.ty === "bus" ? (v || "—") : (p.fmt ? p.fmt(v) : nf(v, 2));
          const w = Math.min(160, 8 + txt.length * 6.2), xt = xc + 6 + w > x1 ? xc - 6 - w : xc + 6;
          h += `<rect x="${xt}" y="${yl + hl / 2 - 8}" width="${w}" height="16" rx="4" fill="${C.fond}" stroke="${C.trait}"/><text x="${xt + w / 2}" y="${yl + hl / 2 + 4}" font-size="10.5" text-anchor="middle" fill="${C.encre}">${esc(txt)}</text>`;
        }
        mesure.push(`t = ${nf(curseurT / 1000, 2)} s`);
      }
      if (repere != null) mesure.push(`repère à ${nf(repere / 1000, 2)} s` + (curseurT != null ? ` · écart ${nf(Math.abs(curseurT - repere) / 1000, 2)} s` : ""));
    }
    geo = { x0, x1, t0, fen };
    const vide = !lignes.length ? `<text x="${W / 2}" y="40" font-size="13" text-anchor="middle" fill="${C.encre3}">Appuie sur un bouton du schéma : son état s'affiche ici, au fil du temps.</text>` : "";
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.max(H, 60)}" viewBox="0 0 ${W} ${Math.max(H, 60)}" font-family="IBM Plex Sans, system-ui, sans-serif">`
      + (pourImage ? `<rect width="100%" height="100%" fill="${C.fond}"/>` : "")
      + `<line x1="${LAB}" y1="2" x2="${LAB}" y2="${H - 20}" stroke="${C.trait}"/>${grille}${lab}${h}${vide}</svg>`, mesure: mesure.join(" · "), H };
  }
  // une grandeur régulée : son échelle (ce qu'on voit, avec un écart minimal pour ne pas grossir le bruit), la consigne en
  // marches, puis les performances de la dernière réponse et leur résumé
  function txtVal(p, v, cons) { const u = p.unite || ""; if (v == null) return "—"; return (u === "bar" ? nf(v, 2) : cons ? nf(v) : nf(Math.round(v * 10) / 10, 1)) + " " + u; }
  function txtDuree(ms) { return ms < 10000 ? nf(ms / 1000, 1) + " s" : nf(Math.round(ms / 1000)) + " s"; }
  function txtPerf(p) {   // le résumé d'une réponse : « Échelon 20 → 150 °C : … »
    const f = p.perfV; if (!f) return "";
    if (f.sorte === "bo") {   // manuel : la réponse en boucle ouverte, et le modèle de Broïda
      const tete = `Boucle ouverte (manuel) : sortie ${nf(Math.round(f.u0))} → ${nf(Math.round(f.u1))} %`;
      if (!f.fini) return tete + " : mesures quand la courbe sera stable…";
      if (f.sans) return `Manuel : sortie ${nf(Math.round(f.u1))} % (change-la pour mesurer la réponse)`;
      const kk = Math.abs(f.K) >= 10 ? nf(Math.round(f.K)) : Math.abs(f.K) >= 1 ? nf(f.K, 2) : nf(f.K, 3);
      return `${tete} : de ${txtVal(p, f.y0)} à ${txtVal(p, f.yInf)} · K = ${kk} ${p.unite}/%` + (f.tau != null ? ` · Broïda : t28 = ${txtDuree(f.t28)}, t40 = ${txtDuree(f.t40)}, τ = ${txtDuree(f.tau)}, T = ${txtDuree(f.T)}` : "");
    }
    const ech = f.sorte === "echelon", tete = ech ? `Échelon ${txtVal(p, f.y0, true).replace(" " + (p.unite || ""), "")} → ${txtVal(p, f.c, true)}` : `Perturbation (consigne ${txtVal(p, f.c, true)})`;
    if (!f.fini) return tete + (f.arret != null ? " : régulation arrêtée avant d'être stable" : " : mesures quand la courbe sera stable…");
    if (f.sans) return tete + ` : pas de variation à mesurer · erreur statique ${txtVal(p, Math.abs(f.eps))}`;
    const dep = ech ? (f.dep < 0.5 ? "pas de dépassement" : `dépassement ${nf(f.dep, f.dep < 10 ? 1 : 0)} %`) : `écart maximal ${txtVal(p, Math.abs(f.ecart))}`;
    return `${tete} : ${dep} · ${ech ? "temps de réponse à 5 %" : "temps de retour"} ${txtDuree(f.tr)} · erreur statique ${txtVal(p, Math.abs(f.eps))}`;
  }
  function traceRegulee(p, pts, g) {
    const { C, col, X, x0, x1, t0, tFin, yh, yb } = g, k = p.ech || 1, f = p.perfV;
    const cDeb = valeurA({ vals: p.consVals }, t0);
    const cs = p.consVals.length ? [[t0, cDeb != null ? cDeb : p.consVals[0][1]]].concat(p.consVals.filter(([tc]) => tc > t0 && tc <= tFin)) : [];
    let a = Infinity, b = -Infinity;
    const prendre = (v) => { if (v == null || !Number.isFinite(v)) return; if (v < a) a = v; if (v > b) b = v; };
    for (const [, v] of pts) prendre(v);
    for (const [, c] of cs) prendre(c);
    if (f && f.fini && f.yExt != null && f.tExt >= t0) prendre(f.yExt * k);
    const G = f ? fantomes.filter((q) => q.k === p.k).map((q) => ({ q, vis: couper(q.pts, t0 - f.t0, tFin - f.t0) })) : [];
    for (const { vis } of G) for (const [, v] of vis) prendre(v);
    if (!(a <= b)) { a = 0; b = 1; }
    const mini = (p.unite === "°C" ? 10 : p.unite === "bar" ? 0.2 : 5) * k, mil = (a + b) / 2, dem = Math.max((b - a) / 2, mini / 2) * 1.18;
    const mn = mil - dem, mx = mil + dem, Y = (v) => yb - ((v - mn) / (mx - mn)) * (yb - yh);
    let h = "", d = "";
    for (let j = 0; j < pts.length; j++) { const [t, v] = pts[j]; const x = Math.min(x1, Math.max(x0, X(t))); d += (j ? "L" : "M") + x.toFixed(1) + " " + Y(v).toFixed(1); }
    h += `<text x="${x0 + 2}" y="${yh + 8}" font-size="9" fill="${C.encre3}">${esc(p.fmt ? p.fmt(mx) : nf(mx, 2))}</text><text x="${x0 + 2}" y="${yb - 3}" font-size="9" fill="${C.encre3}">${esc(p.fmt ? p.fmt(mn) : nf(mn, 2))}</text>`;
    if (cs.length) {
      let dc = "";
      for (let j = 0; j < cs.length; j++) { const xa = Math.max(x0, X(cs[j][0])).toFixed(1), yc = Y(cs[j][1]).toFixed(1); dc += j ? `L${xa} ${Y(cs[j - 1][1]).toFixed(1)}L${xa} ${yc}` : `M${xa} ${yc}`; }
      dc += `L${x1} ${Y(cs[cs.length - 1][1]).toFixed(1)}`;
      h += `<path d="${dc}" fill="none" stroke="${col}" stroke-width="1.4" stroke-dasharray="6 4" opacity=".8"/>`;
    }
    h += tracePerf(p, { C, col, X, Y: (v) => Y(v * k), x0, x1, t0, tFin, yh, yb });
    for (const { q, vis } of G) {   // les courbes gardées, calées sur le début de la réponse en cours
      if (vis.length < 2) continue;
      let dg = ""; vis.forEach(([dt, v], j) => { dg += (j ? "L" : "M") + Math.min(x1, Math.max(x0, X(f.t0 + dt))).toFixed(1) + " " + Y(v).toFixed(1); });
      const [dtz, vz] = vis[vis.length - 1], xz = Math.min(x1, X(f.t0 + dtz)), cf = COUL_F[(q.n - 1) % COUL_F.length];
      h += `<path d="${dg}" fill="none" stroke="${cf}" stroke-width="1.7" stroke-linejoin="round" opacity=".8" data-garde="${q.n}"/>`
        + `<circle cx="${xz.toFixed(1)}" cy="${Y(vz).toFixed(1)}" r="6" fill="${cf}"/><text x="${xz.toFixed(1)}" y="${(Y(vz) + 3.5).toFixed(1)}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">${q.n}</text>`;
    }
    h += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
    const L2 = deuxLignes(txtPerf(p) || RIEN_PERF, x1 - x0);
    L2.forEach((s, j) => { h += `<text x="${x0}" y="${yb + 13 + 12 * j}" font-size="10" fill="${C.encre2}">${esc(s)}</text>`; });
    fantomes.filter((q) => q.k === p.k).forEach((q, j) => {   // la légende des courbes gardées
      const cf = COUL_F[(q.n - 1) % COUL_F.length], yy = yb + 13 + 12 * (L2.length + j);
      h += `<circle cx="${x0 + 5}" cy="${yy - 3.5}" r="5" fill="${cf}"/><text x="${x0 + 5}" y="${yy}" font-size="8" font-weight="700" text-anchor="middle" fill="#fff">${q.n}</text>`
        + `<text x="${x0 + 14}" y="${yy}" font-size="10" fill="${cf}">${esc(raccourcir(`gardée${q.reglages ? " (" + q.reglages + ")" : ""} : ${q.mesures}`, x1 - x0 - 14))}</text>`;
    });
    return h;
  }
  function deuxLignes(s, px) {   // le résumé sur une ligne, ou deux (coupé après « : » ou « · »), pour les écrans étroits
    const n = Math.max(10, Math.floor(px / 5.4));
    if (s.length <= n) return [s];
    let k = -1; for (const sep of [" · ", " : "]) { let i = s.lastIndexOf(sep, n); while (i > 0 && i + (sep === " : " ? 2 : 0) > n) i = s.lastIndexOf(sep, i - 1); if (i > k) k = i; }
    if (k <= 0) return [raccourcir(s, px)];
    const a = s.slice(0, k + (s.slice(k, k + 3) === " : " ? 2 : 0)).trim(), b = s.slice(k + 3).trim();
    return [a, raccourcir(b, px)];
  }
  function tracePerf(p, g) {   // les valeurs du moteur (en % pour la cuve : g.Y les remet à l'échelle de la ligne)
    const f = p.perfV, { C, col, X, Y, x0, x1, t0, tFin, yh, yb } = g;
    if (!f || f.t0 > tFin) return "";
    const halo = `stroke="${C.fond}" stroke-width="3" paint-order="stroke"`, xd = Math.max(x0, X(f.t0));
    let h = f.t0 >= t0 ? `<line x1="${xd.toFixed(1)}" y1="${yh}" x2="${xd.toFixed(1)}" y2="${yb}" stroke="${C.encre3}" stroke-width="1" stroke-dasharray="2 3"/>` : "";
    if (!f.fini || f.sans) return h;
    if (f.sorte === "bo") {   // la valeur finale (pointillés), les points à 28 % et 40 % de la variation (Broïda)
      const yf = Y(f.yInf);
      h += `<line x1="${xd.toFixed(1)}" y1="${yf.toFixed(1)}" x2="${x1}" y2="${yf.toFixed(1)}" stroke="${col}" stroke-width="1" stroke-dasharray="2 3"/>`
        + `<text x="${x1 - 2}" y="${(yf - 6).toFixed(1)}" font-size="10" font-weight="700" text-anchor="end" fill="${col}" ${halo}>K = ${esc(Math.abs(f.K) >= 10 ? nf(Math.round(f.K)) : nf(f.K, 2))} ${esc(p.unite)}/%</text>`;
      for (const [tt, fr, lib] of [[f.t28, 0.28, "28 %"], [f.t40, 0.4, "40 %"]]) {
        if (tt == null || f.t0 + tt < t0 || f.t0 + tt > tFin) continue;
        const xp_ = X(f.t0 + tt), yp_ = Y(f.y0 + fr * (f.yInf - f.y0));
        h += `<line x1="${xp_.toFixed(1)}" y1="${yp_.toFixed(1)}" x2="${xp_.toFixed(1)}" y2="${yb}" stroke="${C.cmd}" stroke-width="1" stroke-dasharray="3 2"/><circle cx="${xp_.toFixed(1)}" cy="${yp_.toFixed(1)}" r="3" fill="${C.cmd}"/>`
          + `<text x="${(xp_ - 4).toFixed(1)}" y="${(yp_ - 5).toFixed(1)}" font-size="10" font-weight="700" text-anchor="end" fill="${C.cmd}" ${halo}>${lib}</text>`;
      }
      return h;
    }
    const ech = f.sorte === "echelon", amp = ech ? f.yInf - f.y0 : f.ecart, b = 0.05 * Math.abs(amp), ya = Y(f.yInf + b), yz = Y(f.yInf - b);
    h += `<rect x="${xd.toFixed(1)}" y="${Math.min(ya, yz).toFixed(1)}" width="${Math.max(0, x1 - xd).toFixed(1)}" height="${Math.max(1, Math.abs(yz - ya)).toFixed(1)}" fill="${col}" fill-opacity=".14"/>`;
    const tr = f.t0 + f.tr;
    if (tr >= t0 && tr <= tFin) {
      const xr = X(tr).toFixed(1);
      h += `<line x1="${xr}" y1="${yh}" x2="${xr}" y2="${yb}" stroke="${C.cmd}" stroke-width="1.3"/>`
        + `<text x="${(+xr + 4).toFixed(1)}" y="${yh + 10}" font-size="10" font-weight="700" fill="${C.cmd}" ${halo}>${ech ? "tr5%" : "retour"} = ${esc(txtDuree(f.tr))}</text>`;
    }
    if (f.tExt != null && f.tExt >= t0 && f.tExt <= tFin && (ech ? f.dep >= 0.5 : true)) {
      const xe = X(f.tExt), ye = Y(f.yExt), haut = ye < (yh + yb) / 2;
      h += `<circle cx="${xe.toFixed(1)}" cy="${ye.toFixed(1)}" r="3" fill="${col}"/>`
        + `<text x="${(xe + 5).toFixed(1)}" y="${(haut ? ye + 13 : ye - 6).toFixed(1)}" font-size="10" font-weight="700" fill="${col}" ${halo}>${ech ? "D = " + esc(nf(f.dep, f.dep < 10 ? 1 : 0)) + " %" : "écart " + esc(txtVal(p, Math.abs(f.ecart)))}</text>`;
    }
    const ye = Y(f.yInf);
    h += `<text x="${x1 - 2}" y="${(ye - 6).toFixed(1)}" font-size="10" font-weight="700" text-anchor="end" fill="${col}" ${halo}>ε = ${esc(txtVal(p, Math.abs(f.eps)))}</text>`;
    return h;
  }
  function raccourcir(s, px) { const n = Math.max(3, Math.floor(px / 5.6)); s = String(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function dessiner(force) {
    if (!ouvert || !P) return;
    const now = performance.now(); if (!force && now - dernierDessin < 100) return; dernierDessin = now;
    const z = $("ch-trace"); if (!z) return;
    const r = svgTrace(Math.max(320, z.clientWidth));
    z.innerHTML = r.svg;
    const msg = P.msg && P.msg.t > now ? P.msg.txt : "";
    const m = $("ch-mesure"); if (m) m.textContent = r.mesure || msg || (fige != null ? "figé à " + nf(fige / 1000, 1) + " s" : "1 = actionné, alimenté ou fermé · clique sur le tracé pour poser un repère");
  }
  function couper(pts, a, b) {   // les points d'une courbe entre a et b, avec les bouts interpolés
    const L = [], at = (k, t) => { const [ta, va] = pts[k], [tb, vb] = pts[k + 1]; return [t, tb > ta ? va + ((vb - va) * (t - ta)) / (tb - ta) : vb]; };
    for (let k = 0; k < pts.length; k++) {
      const [t] = pts[k];
      if (t >= a && t <= b) { if (!L.length && k > 0 && pts[k - 1][0] < a) L.push(at(k - 1, a)); L.push(pts[k]); }
      if (k + 1 < pts.length && t < b && pts[k + 1][0] > b) { if (!L.length && t < a) L.push(at(k, a)); L.push(at(k, b)); break; }
    }
    return L;
  }
  function garder() {   // la réponse en cours de chaque grandeur régulée, depuis son début
    if (!P) return;
    let n = 0;
    for (const p of P.L.filter((q) => q.perf)) {
      const f = p.perfV; if (!f) continue;
      const v0 = valeurA(p, f.t0), pts = (v0 != null ? [[0, v0]] : []).concat(p.vals.filter(([t]) => t > f.t0).map(([t, v]) => [t - f.t0, v]));
      const fin = p.vals.length ? p.vals[p.vals.length - 1][1] : null; if (fin != null) pts.push([P.t - f.t0, fin]);
      if (pts.length < 2) continue;
      let reglages = ""; try { reglages = p.reglages && P.E ? p.reglages(P.E) : ""; } catch (e) { reglages = ""; }
      const mes = !f.fini ? "pas encore stable" : f.sans ? "pas de variation" : (f.sorte === "echelon" ? (f.dep < 0.5 ? "pas de dépassement" : `D ${nf(f.dep, f.dep < 10 ? 1 : 0)} %`) + ` · tr5% ${txtDuree(f.tr)}` : `écart ${txtVal(p, Math.abs(f.ecart))} · retour ${txtDuree(f.tr)}`) + ` · ε ${txtVal(p, Math.abs(f.eps))}`;
      const meme = fantomes.filter((q) => q.k === p.k);
      if (meme.length >= 3) fantomes.splice(fantomes.indexOf(meme[0]), 1);
      const libres = [1, 2, 3].filter((x) => !fantomes.some((q) => q.k === p.k && q.n === x));
      fantomes.push({ k: p.k, lib: p.lib, t0: f.t0, pts, reglages, mesures: mes, n: libres[0] || 1 });
      n++;
    }
    P.msg = { t: performance.now() + 6000, txt: n ? "Courbe gardée : change les réglages, puis « Tout remettre à zéro » (ou change la consigne) pour comparer." : "Rien à garder : la régulation n'a pas encore démarré." };
    majCadre(); dessiner(true);
  }
  async function exporterImage() {
    if (!P) return;
    const r = svgTrace(1200, true);
    const img = new Image(), url = URL.createObjectURL(new Blob([r.svg], { type: "image/svg+xml" }));
    try {
      await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; });
      const c = document.createElement("canvas"); c.width = 2400; c.height = Math.round(r.H * 2) || 120;
      const x = c.getContext("2d"); x.drawImage(img, 0, 0, c.width, c.height);
      const bl = await new Promise((ok) => c.toBlob(ok, "image/png"));
      const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = "chronogramme.png"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    } finally { URL.revokeObjectURL(url); }
  }

  window.SchemasChrono = { demarrer, echantillon, tic, arreter, basculer, ouvert: () => ouvert,
    lignes: () => (P ? P.L.map((p) => ({ k: p.k, lib: p.lib, sous: p.sous, g: p.g, ty: p.ty, vue: p.vue, vals: p.vals.slice(), consVals: p.consVals.slice(), perf: p.perfV || null, resume: p.perf ? txtPerf(p) : "" })) : []),
    garder, fantomes: () => fantomes.map((q) => ({ k: q.k, n: q.n, t0: q.t0, nb: q.pts.length, fin: q.pts[q.pts.length - 1], reglages: q.reglages, mesures: q.mesures })), oublier: () => { fantomes = []; majCadre(); dessiner(true); },
    _test: { construire, valeurA } };
})();
