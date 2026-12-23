/* =====================================================================
   Atelier schémas — le REPÉRAGE DU FOLIO et la NOMENCLATURE (aucun accès à la page : marche aussi dans Node)
   analyser(schéma) → { colonnes, numéros de fils, renvois, nomenclature, bornier } ; svg(schéma, analyse) → le dessin
   - colonnes de 10 pas, numérotées en haut de la feuille, de gauche à droite ;
   - numéros de fils : une équipotentielle reliée à un repère de potentiel (L, N, +24 V, 0 V, PE) ou à une borne du
     réseau (L1, L2, L3, N, PE) porte son nom ; les autres sont numérotées 1, 2, 3… colonne par colonne, de haut en bas ;
   - renvois : sous chaque bobine (et chaque relais thermique), ses contacts et la colonne où ils sont ; près de chaque
     contact, la colonne de sa bobine ;
   - nomenclature : un appareil par repère (désignation, caractéristiques, colonnes) ;
   - bornier X1 : les bornes des appareils du terrain (moteurs, capteurs, fins de course, électrovannes), reliées à
     l'armoire par un fil numéroté.
   ===================================================================== */
(function (g) {
  "use strict";
  const M = (typeof module === "object" && module.exports) ? require("./modele.js") : g.SchemasModele;
  const W = 10;   // largeur d'une colonne, en pas
  const BOB = new Set(["bobine", "relais", "tempo_travail", "tempo_repos", "telerupteur"]);
  const LIES = { contact_no: "no", contact_nf: "nf", contact_tno: "no", contact_tnf: "nf", contact_th_nf: "nf", contact_th_no: "no", poles: "poles" };
  const TERRAIN = new Set(["moteur", "moteur6", "moteur2v", "fdc_no", "fdc_nf", "capteur", "capteur3", "transmetteur", "sonde", "electrovanne", "frein", "chauffage", "panneaux", "irve", "pressostat", "flotteur", "thermostat", "bruleur", "luminaire", "prise", "baes", "compteur", "pompedos"]);
  const PO = { has: (t) => (M.TYPES[t] || {}).cat === "po" };   // les machines : ni dans la nomenclature, ni dans les renvois
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nb = (x) => String(x).replace(".", ",");
  const tens = (id) => { const t = (M.TENSIONS || []).find((q) => q.id === id); return t ? t.nom : id || ""; };
  const naturel = (a, b) => String(a).localeCompare(String(b), "fr", { numeric: true, sensitivity: "base" });

  // ce que chaque capteur ou moteur fait pour une partie opérative (pour la nomenclature)
  const ROLES = {
    chariot: { moteur: "moteur du chariot", gauche: "fin de course gauche", droite: "fin de course droite" },
    cuve: { moteur: "moteur de la pompe", bas: "niveau bas de la cuve", haut: "niveau haut de la cuve", transmetteur: "niveau de la cuve (4-20 mA)" },
    surpresseur: { moteur: "moteur de la pompe du surpresseur", transmetteur: "pression du surpresseur (4-20 mA)" },
    four: { chauffage: "résistance du four", sonde: "température du four" },
    injection: { compteur: "compteur de l'eau traitée", pompe: "pompe doseuse du produit" },
    silo: { vis: "moteur de la vis d'extraction", vanne: "électrovanne de la vanne guillotine", ouverte: "vanne ouverte", fermee: "vanne fermée", rotation: "rotation de la vis (un tour)", remorque: "remorque présente", bas: "drêche en bas du silo" },
    chaudiere: { bruleur: "brûleur de la chaudière", pompe: "moteur de la pompe alimentaire", tpression: "pression de la chaudière (4-20 mA)", tniveau: "niveau d'eau de la chaudière (4-20 mA)", sonde: "température de la chaudière" },
    tapis: { moteur: "moteur du tapis", capteur: "cellule : voit passer les caisses" },
    tri: { moteur: "moteur du tapis", capteur: "cellule au bout du tapis", verin: "électrovanne du vérin", rentre: "vérin rentré", sorti: "vérin sorti" },
    barriere: { moteur: "moteur de la lisse", haut: "barrière levée", bas: "barrière baissée", amont: "boucle de détection amont", aval: "boucle de détection aval", badge: "badge", vert: "feu vert", rouge: "feu rouge" },
    montecharge: { moteur: "moteur du treuil", bas: "cabine à l'étage 1", haut: "cabine à l'étage 2", ralbas: "ralentissement avant l'étage 1", ralhaut: "ralentissement avant l'étage 2", porte: "porte fermée", frein: "frein du treuil",
      porte1: "porte de l'étage 1 fermée", porte2: "porte de l'étage 2 fermée", verrou1: "cabine en face de la porte de l'étage 1", surbas: "surcourse en bas", surhaut: "surcourse en haut", machinerie: "porte de la machinerie ouverte" },
    spbe: { pompe1: "pompe P1 : du puits au bassin de reprise", pompe2: "pompe P2 : du bassin au réservoir", pompe3: "pompe P3 : du bassin au réservoir (renfort)" },
    station: { pompe1: "pompe P1 (0,75 kW)", pompe2: "pompe P2 (0,37 kW)", pompe3: "pompe P3 (0,37 kW)", tbas: "électrode très bas (10 %)", bas: "électrode bas (30 %)", haut: "électrode haut (70 %)", thaut: "électrode très haut (90 %)" }
  };

  function analyser(s, net) {
    net = net || M.netlist(s);
    const b = M.bornesDe(s), vide = !b.every(Number.isFinite);   // feuille vide : pas de colonnes
    const x0 = vide ? 0 : Math.floor(b[0]) - 2, n = vide ? 0 : Math.max(1, Math.ceil((b[2] + 2 - x0) / W));
    const col = (x) => Math.min(n, Math.max(1, Math.floor((x - x0) / W) + 1));
    const parId = new Map(s.pieces.map((pc) => [pc.id, pc]));

    // ---------- les équipotentielles : leur nom, et qui y est relié
    const nom = new Map(), sur = new Map();
    for (const [k, i] of Object.entries(net.borne)) { const c = k.indexOf(":"), pc = parId.get(k.slice(0, c)); if (pc) (sur.get(i) || sur.set(i, []).get(i)).push([pc, k.slice(c + 1)]); }
    for (const pc of s.pieces) {
      if (pc.type === "alim") { const k = net.borne[pc.id + ":a"]; if (k != null && !nom.has(k)) nom.set(k, String(M.parametres(pc).pot || "")); }
      if (pc.type === "reseau") for (const id of ["L1", "L2", "L3", "N", "PE"]) { const k = net.borne[pc.id + ":" + id]; if (k != null && !nom.has(k)) nom.set(k, id); }
    }
    // les autres : 1, 2, 3… colonne par colonne, de haut en bas (le point de leurs fils le plus à gauche, puis le plus haut)
    const premier = new Map();
    for (const f of s.fils) {
      const k = net.fil[f.id]; if (k == null) continue;
      for (const p of f.pts) { const c = [col(p[0]), p[1], p[0]], a = premier.get(k); if (!a || c[0] < a[0] || (c[0] === a[0] && (c[1] < a[1] || (c[1] === a[1] && c[2] < a[2])))) premier.set(k, c); }
    }
    [...premier.keys()].filter((k) => !nom.has(k)).sort((a, z) => { const A = premier.get(a), Z = premier.get(z); return A[0] - Z[0] || A[1] - Z[1] || A[2] - Z[2]; })
      .forEach((k, i) => nom.set(k, String(i + 1)));

    // ---------- une étiquette par fil d'au moins 2 pas (sur son plus long segment) ; une équipotentielle sans fil assez long : son plus long fil
    const fils = [];
    for (const f of s.fils) {
      const k = net.fil[f.id]; if (k == null || !nom.has(k)) continue;
      let m = null;
      for (let i = 1; i < f.pts.length; i++) { const a = f.pts[i - 1], c = f.pts[i], L = Math.abs(c[0] - a[0]) + Math.abs(c[1] - a[1]); if (!m || L > m.L) m = { a, c, L }; }
      if (m) fils.push({ fil: f.id, k, nom: nom.get(k), L: m.L, x: (m.a[0] + m.c[0]) / 2, y: (m.a[1] + m.c[1]) / 2, h: m.a[1] === m.c[1], pts: f.pts });
    }
    const etiquettes = fils.filter((e) => e.L >= 2);
    for (const k of new Set(fils.map((e) => e.k))) if (!etiquettes.some((e) => e.k === k)) etiquettes.push(fils.filter((e) => e.k === k).sort((a, z) => z.L - a.L)[0]);

    // ---------- renvois : la tête (bobine, ou relais thermique) et ses contacts
    const parRef = new Map();
    for (const pc of s.pieces) if (pc.ref && !PO.has(pc.type)) (parRef.get(pc.ref) || parRef.set(pc.ref, []).get(pc.ref)).push(pc);
    const renvois = {}, retours = {}, retoursId = {};   // retoursId : la tête de chaque contact (pour le dossier : son folio)
    for (const [, L] of parRef) {
      const bob = L.find((pc) => BOB.has(pc.type)), th = L.find((pc) => pc.type === "thermique");
      for (const tete of [bob, th]) {
        if (!tete) continue;
        const lignes = [];
        for (const pc of L) {
          const nat = LIES[pc.type]; if (!nat || /^contact_th/.test(pc.type) !== (tete === th)) continue;
          lignes.push({ nat, num: nat === "poles" ? "1-2 3-4 5-6" : M.parametres(pc).num || "", col: col(pc.x), id: pc.id });
          retours[pc.id] = col(tete.x); retoursId[pc.id] = tete.id;
        }
        const ordre = { poles: 0, no: 1, nf: 2 };
        lignes.sort((a, z) => ordre[a.nat] - ordre[z.nat] || naturel(a.num, z.num));
        if (lignes.length) renvois[tete.id] = lignes;
      }
    }

    // ---------- nomenclature
    const roles = {};
    for (const pc of s.pieces) if (ROLES[pc.type]) { const P = M.parametres(pc); for (const [k, t] of Object.entries(ROLES[pc.type])) { const r = String(P[k] || "").trim(); if (r) (roles[r] = roles[r] || []).push(t + " de " + pc.ref); } }
    const nomenclature = [];
    for (const [ref, L] of [...parRef].sort((a, z) => naturel(a[0], z[0]))) {
      const tete = L.find((pc) => BOB.has(pc.type)) || L.find((pc) => !LIES[pc.type]) || L[0];
      const P = M.parametres(tete), num = (pc) => M.parametres(pc).num || "";
      const contacts = L.filter((pc) => LIES[pc.type] && LIES[pc.type] !== "poles").map((pc) => `${num(pc)} (${LIES[pc.type] === "no" ? "NO" : "NF"})`);
      const poles = L.some((pc) => pc.type === "poles");
      let d = M.TYPES[tete.type] ? M.TYPES[tete.type].nom : tete.type, c = [];
      switch (tete.type) {
        case "bobine": d = "Contacteur"; c = [`bobine ${tens(P.tension)}`, poles ? "3 pôles de puissance" : ""]; break;
        case "relais": d = "Relais auxiliaire"; c = [`bobine ${tens(P.tension)}`]; break;
        case "telerupteur": d = "Télérupteur"; c = [`bobine ${tens(P.tension)}`]; break;
        case "luminaire": d = "Luminaire"; c = [`${Math.max(1, Number(P.nb) || 1) > 1 ? Math.round(Number(P.nb)) + " × " : ""}${nb(P.watts)} W`, tens(P.tension)]; break;
        case "prise": d = "Prise de courant 2P+T"; c = ["16 A", Number(P.charge) > 0 ? `appareil branché : ${nb(P.charge)} W` : ""]; break;
        case "baes": d = "Bloc autonome d'éclairage de sécurité (BAES)"; c = [`autonomie ${nb(P.autonomie)} h`, "230 V"]; break;
        case "tempo_travail": case "tempo_repos": d = `Relais temporisé ${tete.type === "tempo_travail" ? "travail" : "repos"}`; c = [`${nb(P.delai)} s`, `bobine ${tens(P.tension)}`]; break;
        case "thermique": d = "Relais thermique"; c = [`Ir ${nb(P.cal)} A`]; break;
        case "sectionneur": d = "Sectionneur porte-fusibles"; c = [`fusibles ${nb(P.cal)} A`]; break;
        case "disjoncteur": d = "Disjoncteur"; c = [`${P.poles} pôles`, `${nb(P.cal)} A`]; break;
        case "disj_moteur": d = "Disjoncteur-moteur"; c = [`Ir ${nb(P.cal)} A`]; break;
        case "differentiel": d = "Interrupteur différentiel"; c = [`${P.poles} pôles`, `IΔn ${nb(P.idn)} mA`]; break;
        case "cpi": d = "Contrôleur permanent d'isolement"; c = ["schéma IT"]; break;
        case "fusible": d = "Fusible"; c = [`${nb(P.cal)} A`]; break;
        case "transfo": d = "Transformateur de commande"; c = [`${P.prim} V / ${P.sec} V`]; break;
        case "voyant": d = "Voyant"; c = [P.couleur, tens(P.tension)]; break;
        case "electrovanne": d = "Électrovanne (bobine de distributeur)"; c = [tens(P.tension)]; break;
        case "sonde": d = "Sonde de température PT100"; c = ["2 fils"]; break;
        case "ssr": d = "Relais statique"; c = ["entrée 3-32 V continu", "sortie une phase, 230 V"]; break;
        case "chauffage": d = "Résistance chauffante"; c = [`${nb(P.puissance)} kW`, tens(P.tension)]; break;
        case "regulateur": d = "Régulateur de température PID"; c = [`consigne ${nb(P.sp)} °C`, `Xp ${nb(P.xp)} °C, Ti ${nb(P.ti)} s, Td ${nb(P.td)} s`, "230 V"]; break;
        case "transmetteur": d = "Transmetteur de " + ({ niveau: "niveau", temperature: "température" }[P.mesure] || "pression") + " 4-20 mA"; c = [P.mesure === "niveau" ? "0-100 %" : P.mesure === "temperature" ? "−50 à +50 °C" : `0-${nb(P.etendue)} bar`, "2 fils, 24 V continu"]; break;
        case "frein": d = "Frein à manque de courant (moteur de levage)"; c = [tens(P.tension)]; break;
        case "moteur": d = "Moteur asynchrone triphasé"; c = [`${nb(P.puissance)} kW`]; break;
        case "condensateurs": d = "Batterie de condensateurs"; c = [`${nb(P.q)} kvar`, "400 V"]; break;
        case "moteur6": d = "Moteur asynchrone triphasé (6 bornes)"; c = [`plaque ${P.plaque} V`, `${nb(P.puissance)} kW`]; break;
        case "moteur2v": d = "Moteur deux vitesses (Dahlander)"; c = ["petite vitesse : 1U 1V 1W", "grande vitesse : 2U 2V 2W, 1U 1V 1W reliées", `${nb(P.pv)} / ${nb(P.puissance)} kW`]; break;
        case "capteur": d = "Détecteur (contact)"; break;
        case "capteur3": d = `Détecteur ${P.detection} 3 fils`; c = [`${P.type}, sortie ${P.sortie}`]; break;
        case "automate": d = P.modele === "zelio" ? "Module logique (Zelio)" : P.modele === "twido" ? "Automate Twido" : "Automate programmable"; c = [P.modele === "zelio" ? "12 entrées 24 V" : P.modele === "twido" ? "12 entrées 24 V" : P.modele === "tsx" ? "16 entrées 24 V" : P.alim === "230" ? "alimentation et 8 entrées 230 V ~" : "8 entrées 24 V", P.modele === "twido" ? "2 sorties à transistors, 6 à relais" : P.modele === "tsx" ? "12 sorties à relais" : "8 sorties à relais", tete.prog && tete.prog.lang === "grafcet" ? "GRAFCET" : tete.prog && tete.prog.lang === "ladder" ? "Ladder" : ""]; break;
        case "variateur": d = "Variateur de vitesse"; c = [`HSP ${nb(P.hsp)} Hz`, `ACC ${nb(P.acc)} s`, `DEC ${nb(P.dec)} s`]; break;
        case "rm4": d = "Relais de contrôle de niveau"; c = [{ bb: "électrode bassin bas", bh: "électrode bassin haut", rb: "électrode réservoir bas", ri: "électrode réservoir intermédiaire", rh: "électrode réservoir haut" }[P.electrode] || "", P.fonction === "remplissage" ? "fonction remplissage" : "fonction vidange", `sensibilité ${nb(P.sensib)} kΩ`, tens(P.tension)]; break;
        case "alim24": d = "Alimentation 24 V continu"; c = ["230 V ~ → 24 V ="]; break;
        case "module": d = "Module de sécurité (arrêt d'urgence)"; c = ["deux canaux", "réarmement manuel, boucle de retour", tens(P.tension)]; break;
        case "demarreur": d = "Démarreur progressif"; c = [`ACC ${nb(P.acc)} s`, `ILt ${nb(P.ilt)} In`, Number(P.dec) > 0 ? `DEC ${nb(P.dec)} s` : "arrêt en roue libre"]; break;
        case "potentiometre": d = "Potentiomètre de consigne"; break;
        case "panneaux": d = "Panneaux photovoltaïques (une chaîne)"; c = [`${P.nb} panneaux de ${P.wc} Wc`, `${nb(Math.round(P.nb * P.wc) / 1000)} kWc`]; break;
        case "sect_cc": d = "Interrupteur-sectionneur (côté continu)"; c = ["2 pôles", `${nb(P.cal)} A`]; break;
        case "parafoudre": d = "Parafoudre"; c = [`${P.poles} pôle${P.poles > 1 ? "s" : ""}`]; break;
        case "onduleur": d = P.hybride !== "non" ? "Onduleur solaire hybride" : "Onduleur solaire"; c = [`${nb(P.kva)} kVA`, Number(P.phases) === 1 ? "monophasé 230 V" : "triphasé 400 V"]; break;
        case "batterie": d = "Batterie de stockage"; c = [`${nb(P.kwh)} kWh`, `${P.u} V`]; break;
        case "pressostat": case "flotteur": case "thermostat": {
          const u = tete.type === "pressostat" ? " bar" : tete.type === "flotteur" ? " %" : " °C";
          d = tete.type === "pressostat" ? "Pressostat" : tete.type === "flotteur" ? "Interrupteur de niveau (électrode ou flotteur)" : "Thermostat";
          c = [`seuil ${nb(P.seuil)}${u}`, Number(P.ecart) > 0 ? `différentiel ${nb(P.ecart)}${u}` : "", P.rearm === "manuel" ? "réarmement manuel (sécurité)" : "", P.po ? "monté sur " + P.po : ""]; break;
        }
        case "compteur": d = "Compteur d'eau à émetteur d'impulsions"; c = [`${nb(P.litres)} L par impulsion`, "contact sec (ILS)"]; break;
        case "teletrans": d = "Télétransmetteur d'alarmes"; c = ["4 entrées sur contacts secs", "alarmes par SMS", "230 V"]; break;
        case "pompedos": d = "Pompe doseuse"; c = [`${nb(P.dose)} mL par coup`, `${nb(P.cadence)} coups/min au plus`, "entrée impulsions (contact sec)", "230 V"]; break;
        case "bruleur": d = "Brûleur (coffret de contrôle de flamme)"; c = [`prébalayage ${nb(P.prevent)} s`, "230 V", "reports SERV (en service), DEF (en sécurité)"]; break;
        case "afficheur": d = "Afficheur à seuils"; c = [P.entree === "pt100" ? "entrée PT100, en °C" : `entrée 4-20 mA, ${nb(P.min)} à ${nb(P.max)} ${P.unite}`,
          ...[["R1", P.f1, P.s1], ["R2", P.f2, P.s2]].filter(([, f]) => f === "haut" || f === "bas").map(([r, f, sv]) => `${r} ${f === "haut" ? "≥" : "≤"} ${nb(sv)} ${P.entree === "pt100" ? "°C" : P.unite}`), "230 V"]; break;
        case "avertisseur": d = "Avertisseur sonore (klaxon)"; c = [tens(P.tension)]; break;
        case "irve": d = "Borne de recharge (IRVE)"; c = [`${nb(P.kw)} kW`, Number(P.kw) <= 7.4 ? "monophasée 230 V" : "triphasée 400 V"]; break;
        default:
      }
      if (tete.type === "compteur") contacts.unshift(`${num(tete)} (NO)`);
      else if (/^(pressostat|flotteur|thermostat)$/.test(tete.type)) contacts.unshift(...L.filter((pc) => pc.type === tete.type).map((pc) => `${num(pc)} (${M.nature(pc) === "nf" ? "NF" : "NO"})`));
      else if (/^(bp_no|bp_nf|arret_urgence|selecteur|interrupteur|fdc_no|fdc_nf|capteur)$/.test(tete.type)) contacts.unshift(`${num(tete)} (${M.nature(tete) === "nf" ? "NF" : "NO"})`);
      if (contacts.length) c.push("contacts " + contacts.join(", "));
      const nomDe = String(P.nom || "").trim(); if (nomDe && nomDe.toLowerCase() !== d.toLowerCase() && !/^mesure$/.test(tete.type)) c.unshift("« " + nomDe + " »");   // la fonction écrite par le dessinateur : « marche », « réarmement »…
      if (roles[ref]) c.push(roles[ref].join(", "));
      nomenclature.push({ ref, designation: d, caracteristiques: c.filter(Boolean).join(" · "), colonnes: [...new Set(L.map((pc) => col(pc.x)))].sort((a, z) => a - z) });
    }

    // ---------- bornier X1 : les bornes du terrain reliées à l'armoire
    const bornier = [];
    const terrain = s.pieces.filter((pc) => TERRAIN.has(pc.type) && pc.ref).sort((a, z) => col(a.x) - col(z.x) || a.y - z.y || a.x - z.x);
    for (const pc of terrain) for (const bo of M.bornesAbs(pc)) {
      const k = net.borne[pc.id + ":" + bo.id]; if (k == null) continue;
      const autres = (sur.get(k) || []).filter(([q]) => q !== pc && !TERRAIN.has(q.type) && q.type !== "alim" && q.type !== "reseau");
      const pot = (sur.get(k) || []).some(([q]) => q.type === "alim" || q.type === "reseau");
      if (!autres.length && !pot) continue;   // borne libre, ou reliée seulement au terrain
      const a = autres[0], bn = (q, id) => { const x = M.bornesAbs(q).find((z) => z.id === id); return x && x.n ? x.n : id; };
      bornier.push({ borne: bornier.length + 1, fil: nom.get(k) || "?", armoire: a ? `${a[0].ref || M.TYPES[a[0].type].court}:${bn(a[0], a[1])}` : nom.get(k), terrain: `${pc.ref}:${bo.n || bo.id}`, pid: pc.id });
    }
    return { x0, n, W, y0: vide ? 0 : b[1], col, nom, etiquettes, renvois, retours, retoursId, nomenclature, bornier };
  }

  /* ---------- la place des étiquettes (23 décembre 2026) : à leur place habituelle si elle est libre, sinon juste à côté ----------
     numéro de fil : au-dessus d'un fil horizontal, à gauche d'un fil vertical (les numéros de bornes sont à droite), en glissant le long
     du fil ; s'il ne tient nulle part et que son équipotentielle est déjà numérotée ailleurs, il est omis ;
     renvois : sous une bobine, à droite du fil qui en descend, sinon à côté de la bobine ; à droite d'un relais thermique, sinon sous
     son réglage ; près de chaque contact, en haut à gauche, la colonne de sa bobine */
  const memoPl = new WeakMap(), r1 = (x) => Math.round(x * 10) / 10;
  function placer(s, A, G, rv, net) {
    const SY = (typeof module === "object" && module.exports) ? require("./symboles.js") : g.SchemasSymboles;
    const cle = rv === undefined ? "" : String(rv), memo = memoPl.get(A) || new Map(); memoPl.set(A, memo);
    if (memo.has(cle)) return memo.get(cle);
    const P = SY && SY.ranger ? SY.ranger(s, net || M.netlist(s)) : null, mis = [], T = [];
    const gene = (b) => (P && P.gene ? P.gene(b) : 0) + mis.reduce((n, z) => n + (z[0] < b[2] + 0.8 && z[2] > b[0] - 0.8 && z[1] < b[3] + 0.8 && z[3] > b[1] - 0.8 ? 12 : 0), 0);
    // L : [{ b: boîte, cout, poser }] ; la première place libre, de la plus proche à la plus lointaine ; sinon la moins mauvaise (ou rien)
    A.boites = mis;   // pour couper le dossier entre deux étiquettes
    const choisir = (L, facultatif) => {
      L.sort((a, z) => a.cout - z.cout); let m = null;
      for (const q of L) { const n = gene(q.b); if (!n) { m = { q, n }; break; } if (!m || n < m.n) m = { q, n }; }
      if (!m || (m.n && facultatif)) return false;
      mis.push(m.q.b); m.q.poser(); return true;
    };
    const texte = (cls, x, y, a, t) => T.push({ cls, x: r1(x), y: r1(y), a, t });
    // 1. les renvois (les plus grands blocs), sous les bobines et à côté des relais thermiques
    for (const pc of s.pieces) {
      const L = A.renvois[pc.id]; if (!L) continue;
      const bx = M.boiteAbs(pc), th = pc.type === "thermique", X = pc.x * G, Y = pc.y * G, H = L.length * 9;
      const li = L.map((l) => `${l.num}${l.nat === "poles" ? "" : " " + (l.nat === "no" ? "NO" : "NF")} ${rv(l.col, l.id)}`), w = Math.max(...li.map((t) => t.length)) * 4.55;
      const C = [], essai = (x, y, a, cout) => C.push({ b: [a === "end" ? x - w : x, y - 6.2, a === "end" ? x : x + w, y - 6.2 + H - 2], cout, poser: () => li.forEach((t, i) => texte("fo-r", x, y + i * 9, a, t)) });
      if (th) {
        const yc = ((bx[1] + bx[3]) / 2) * G - (L.length - 1) * 4.5 + 3;
        for (const dy of [0, -8, 8, -16, 16]) for (const dx of [0, 4]) essai(bx[2] * G + 4 + dx, yc + dy, "start", Math.abs(dy) + dx);
        for (const dy of [0, 4, 8, 12]) essai(bx[0] * G - 4, Y + 25 + dy, "end", 30 + dy);
        for (const dy of [0, -4, -8]) essai(bx[0] * G - 4, Y - 11 - (L.length - 1) * 9 + dy, "end", 40 - dy);
      } else {
        const yb = bx[3] * G + 9;
        for (const dy of [0, 3, 6, 10, 14, 18, 24, 30, 36, 44, 52]) { essai(X + 5, yb + dy, "start", dy); essai(X - 5, yb + dy, "end", dy + 9); }
        for (const dx of [0, 4, 8]) for (const dy of [0, -5, 5, -9, 9]) essai(X + 16 + dx, Y - (L.length - 1) * 4.5 + 3 + dy, "start", 14 + dx + Math.abs(dy));
      }
      choisir(C);
    }
    // 2. la colonne de sa bobine, près de chaque contact
    for (const pc of s.pieces) {
      if (A.retours[pc.id] == null) continue;
      const bx = M.boiteAbs(pc), t = rv(A.retours[pc.id], (A.retoursId || {})[pc.id]), w = t.length * 4.55, x0 = bx[0] * G - 2, y0 = (bx[1] + 0.9) * G, C = [];
      for (let dy = -14; dy <= 26; dy += 2) for (let dx = -14; dx <= 14; dx += 2) C.push({ b: [x0 + dx - w, y0 + dy - 6.2, x0 + dx, y0 + dy + 1], cout: Math.abs(dx) + Math.abs(dy), poser: () => texte("fo-k", x0 + dx, y0 + dy, "end", t) });
      choisir(C);
    }
    // 3. les numéros de fils : d'abord un par équipotentielle, sur son plus long fil, puis les autres s'ils tiennent
    const vus = new Set(), longs = A.etiquettes.slice().sort((a, z) => z.L - a.L);
    for (const e of longs) {
      const t = e.nom, w = t.length * 5.15, C = [], pts = e.pts || [[e.x, e.y], [e.x, e.y]];
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1], [cx, cy] = pts[i], L = (Math.abs(cx - ax) + Math.abs(cy - ay)) * G, h = ay === cy, mx = ((ax + cx) / 2) * G, my = ((ay + cy) / 2) * G; if (L < 12 && pts.length > 2) continue;
        const base = Math.hypot(mx - e.x * G, my - e.y * G) > 1 ? 12 : 0;
        for (let k = 0; k <= Math.max(0, L / 2 - 6); k += 5) for (const u of k ? [k, -k] : [0]) {
          if (h) { const x = mx + u; C.push({ b: [x - w / 2, my - 10.4, x + w / 2, my - 3.8], cout: base + k * 0.5, poser: () => texte("fo-f", x, my - 4, "middle", t) }, { b: [x - w / 2, my + 3.4, x + w / 2, my + 10], cout: base + 8 + k * 0.5, poser: () => texte("fo-f", x, my + 10, "middle", t) }); }
          else { const y = my + u; C.push({ b: [mx - 3.5 - w, y - 3.4, mx - 3.5, y + 3.2], cout: base + k * 0.5, poser: () => texte("fo-f", mx - 3.5, y + 3, "end", t) }, { b: [mx + 3.5, y - 3.4, mx + 3.5 + w, y + 3.2], cout: base + 8 + k * 0.5, poser: () => texte("fo-f", mx + 3.5, y + 3, "start", t) }); }
        }
      }
      if (choisir(C, vus.has(e.k))) vus.add(e.k);
    }
    memo.set(cle, T); return T;
  }

  /* ---------- le dessin, par-dessus le schéma (pixels : G par pas) ----------
     o.bande : la bande des colonnes en haut (oui par défaut ; le dossier dessine la sienne, folio par folio) ;
     o.renvoi(colonne, id de la pièce) : le texte d'un renvoi (par défaut « /colonne » ; le dossier : « folio.colonne ») */
  function svg(s, A, G, o) {
    G = G || M.G; o = o || {};
    if (!A.n) return "";
    const yb = (Math.floor(A.y0) - 4) * G, h = [], rv = o.renvoi || ((c) => "/" + c);
    // la bande des colonnes, en haut
    h.push(`<g class="fo">`);
    if (o.bande !== false) for (let i = 0; i < A.n; i++) {
      const x = (A.x0 + i * A.W) * G;
      h.push(`<rect class="fo-c" x="${x}" y="${yb}" width="${A.W * G}" height="${1.8 * G}"/><text class="fo-n" x="${x + (A.W * G) / 2}" y="${yb + 0.9 * G}">${i + 1}</text>`);
    }
    const T = placer(s, A, G, rv, o.net);
    for (const t of T) h.push(`<text class="${t.cls}" x="${t.x}" y="${t.y}"${t.a ? ` text-anchor="${t.a}"` : ""}>${esc(t.t)}</text>`);
    h.push(`</g>`);
    return h.join("");
  }
  // le CSS du repérage (feuille et images exportées)
  const CSS = `.fo-c{fill:none;stroke:#868e96;stroke-width:.8}.fo-n{font:600 10px var(--f-mono,monospace);fill:#495057;text-anchor:middle;dominant-baseline:central}
.fo-f{font:600 8.5px var(--f-mono,monospace);fill:#0b7285;stroke:var(--sc-feuille,#fff);stroke-width:3px;paint-order:stroke;stroke-linejoin:round}
.fo-r,.fo-k{font:500 7.5px var(--f-mono,monospace);fill:#5f3dc4;stroke:var(--sc-feuille,#fff);stroke-width:2.6px;paint-order:stroke;stroke-linejoin:round}`;

  /* ---------- tableaux (texte) : nomenclature et bornier, séparés par des tabulations ou des points-virgules ---------- */
  function tableaux(A, sep) {
    sep = sep || "\t";
    const q = (x) => (sep === ";" && /[;"\n]/.test(String(x)) ? `"${String(x).replace(/"/g, '""')}"` : String(x));
    const L = [["Repère", "Désignation", "Caractéristiques", "Colonnes"].join(sep)];
    for (const r of A.nomenclature) L.push([r.ref, r.designation, r.caracteristiques, r.colonnes.join(", ")].map(q).join(sep));
    L.push("", ["Bornier X1", "Fil", "Côté armoire", "Côté terrain"].join(sep));
    for (const r of A.bornier) L.push([`X1:${r.borne}`, r.fil, r.armoire, r.terrain].map(q).join(sep));
    return L.join("\n");
  }

  // la place que prennent les étiquettes du repérage, en pixels (dossier.js : pour ne pas les couper au bord d'un folio)
  function etiquettes(s, A, net, G) { placer(s, A, G || M.G, (c) => "00." + c, net); return (A.boites || []).slice(); }

  const API = { analyser, svg, tableaux, etiquettes, CSS, W };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasFolio = API;
})(typeof window !== "undefined" ? window : globalThis);
