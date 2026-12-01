/* =====================================================================
   Atelier schémas — la MISE EN SERVICE guidée
   BTS Électrotechnique, compétence C16 (épreuve U62) : « appliquer un protocole pour mettre en service un ouvrage,
   une installation, un équipement électrique ». Les critères de la grille : conditions de la mise en service prises
   en compte (C16.1), contrôles normatifs réalisés (C16.2), fiches de contrôles complétées (C16.3), réglages validés
   (C16.5), performances mesurées (C16.6), fonctionnement vérifié par rapport aux prescriptions (C16.7).

   Un coffret neuf (un schéma juste de l'atelier), un moteur tiré au hasard (sa plaque est dessinée) et, une fois sur
   deux environ, UN défaut de premier démarrage caché : le conducteur de protection mal serré au moteur, un défaut
   d'isolement du moteur, deux phases croisées au bornier. L'élève suit la fiche de contrôles avec les vrais outils de
   l'atelier (consignation, ohmmètre, mégohmmètre, voltmètre, pince), lit sa mesure, dit « conforme » ou « non
   conforme », corrige (hors tension) et recontrôle. À la fin : la fiche remplie, à imprimer, et une note sur 20.

   Ce fichier ne touche pas à la page pour la logique (il marche dans Node) : l'éditeur lui passe les mesures et
   l'état de la simulation ; il rend la carte du panneau et la fiche en HTML.
   ===================================================================== */
(function (g) {
  "use strict";
  const enNode = typeof module === "object" && module.exports;
  const M = enNode ? require("./modele.js") : g.SchemasModele;
  const X = enNode ? require("./exemples.js") : g.SchemasExemples;
  const RAC3 = Math.sqrt(3);
  const nf = (v, d) => Number(v).toFixed(d == null ? 1 : d).replace(".", ",");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* Les moteurs : puissance utile, plage de réglage du relais thermique qui va avec, vitesse.
     In = P / (√3 · 400 · 0,8 · 0,82) : la même formule que la simulation (moteur.js). */
  const MOTEURS = [{ kW: 1.1, plage: [1.6, 2.5], n: 1420 }, { kW: 1.5, plage: [2.5, 4], n: 1430 }, { kW: 2.2, plage: [4, 6.3], n: 1440 }, { kW: 3, plage: [5.5, 8], n: 1440 }];
  const In = (kW) => (kW * 1000) / (RAC3 * 400 * 0.8 * 0.82);
  const moteurDe = (kW) => MOTEURS.find((m) => m.kW === kW) || MOTEURS[2];

  const CAS = [
    { id: "ms1-pompe", niveau: 1, titre: "Pompe de relevage : démarrage direct", base: "p1-marche-arret",
      resume: "Un coffret neuf : contrôles hors tension, réglage du relais thermique, essais, fiche de contrôles.",
      contexte: "Le coffret de la pompe de relevage d'un lotissement de Papara vient d'être câblé. Avant de le rendre au client, tu le mets en service : contrôler, régler, essayer, et remplir la fiche.",
      moteur: "M1", prot: "F1", arret: "S1", marche: [["S2", "KM1", 1]] },
    { id: "ms2-portail", niveau: 2, titre: "Portail coulissant : deux sens de marche", base: "p3-inversion",
      resume: "Deux contacteurs : en plus, les deux sens de rotation et le verrouillage électrique.",
      contexte: "Le coffret du portail coulissant d'un entrepôt de Taravao vient d'être câblé : S2 ouvre (sens 1), S3 ferme (sens 2). Avant de le rendre au client, tu le mets en service : contrôler, régler, essayer, et remplir la fiche.",
      moteur: "M1", prot: "F1", arret: "S1", marche: [["S2", "KM1", 1], ["S3", "KM2", -1]] }
  ];
  const casDe = (e) => CAS.find((c) => c.id === (e && e.cas ? e.cas : e)) || null;

  /* ---------- la fiche : ses lignes ---------- */
  const PHASES = ["", "Avant la mise sous tension", "Sous tension", "Essais"];
  function lignes(e) {
    const C = casDe(e), mot = C.moteur, [bp1, km1] = C.marche[0], deux = C.marche[1];
    const L = [
      { id: "consig", ph: 1, auto: true, outil: "consig", t: "Consigner l'installation", crit: "Coupée, cadenassée, absence de tension vérifiée",
        comment: "On ne contrôle rien sous tension. Coupe l'alimentation, pose le cadenas, puis vérifie l'absence de tension (VAT) au voltmètre, entre deux bornes du réseau." },
      { id: "pe", ph: 1, outil: "ohm", t: "Continuité du conducteur de protection (PE)", crit: "R ≤ 2 Ω",
        comment: `Ohmmètre : une pointe sur la borne PE du réseau, l'autre sur la borne PE du moteur ${mot}.` },
      { id: "iso", ph: 1, outil: "megohm", t: `Isolement du moteur ${mot}`, crit: "R ≥ 1 MΩ (sous 500 V)",
        comment: `Mégohmmètre : une pointe sur une borne du moteur (U, V ou W), l'autre sur sa borne PE.` },
      { id: "ir", ph: 1, auto: true, outil: "reglage", t: `Réglage du relais thermique ${C.prot}`, crit: "Ir = courant de la plaque du moteur",
        comment: "Lis le courant du moteur sur sa plaque (attention au couplage : le réseau fait 400 V entre phases), puis tourne la molette." },
      { id: "ures", ph: 2, outil: "volt", t: "Tension du réseau", crit: "400 V à 10 % près : de 360 à 440 V",
        comment: "Range d'abord l'ohmmètre (prends le voltmètre), puis remets le courant. Mesure entre deux phases du réseau (L1 et L2 par exemple)." },
      { id: "ucmd", ph: 2, outil: "volt", t: "Tension du circuit de commande", crit: "230 V à 10 % près : de 207 à 253 V",
        comment: "Voltmètre entre le repère L et le repère N du circuit de commande." },
      { id: "sens", ph: 3, outil: "essai", t: deux ? "Marche, sens 1" : "Marche et sens de rotation", crit: `${km1} colle, le moteur tourne dans le sens 1`,
        comment: `Appuie sur ${bp1} : ${km1} doit coller et le moteur tourner. Regarde la flèche dessinée sous le moteur.` }
    ];
    if (deux) L.push({ id: "sens2", ph: 3, outil: "essai", t: "Marche, sens 2", crit: `${deux[1]} colle, le moteur tourne dans le sens 2`,
      comment: `Arrête avec ${C.arret}, puis appuie sur ${deux[0]} : ${deux[1]} doit coller et le moteur tourner dans l'autre sens.` });
    L.push({ id: "courant", ph: 3, outil: "pince", t: "Courant absorbé par le moteur", crit: "I ≤ courant de la plaque",
      comment: "Moteur en marche (attends la fin du démarrage) : pose la pince sur un des trois fils du moteur." });
    if (deux) L.push({ id: "verrou", ph: 3, auto: true, outil: "essai", t: "Verrouillage électrique", crit: `${deux[1]} ne colle pas tant que ${km1} est collé`,
      comment: `Moteur en marche dans le sens 1, appuie sur ${deux[0]} : rien ne doit changer.` });
    L.push({ id: "arret", ph: 3, auto: true, outil: "essai", t: "Arrêt", crit: `${C.arret} fait retomber le contacteur, le moteur s'arrête`,
      comment: `Moteur en marche, appuie sur ${C.arret}.` });
    L.push({ id: "therm", ph: 3, auto: true, outil: "essai", t: "Protection thermique", crit: `${C.prot} déclenché : le contacteur retombe`,
      comment: `Moteur en marche, clique sur le relais thermique ${C.prot} (essai de déclenchement) : le moteur doit s'arrêter. Puis clique encore sur ${C.prot} pour le réarmer.` });
    return L;
  }

  /* ---------- une nouvelle mise en service ---------- */
  const DEFAUTS = ["aucun", "pe", "iso", "phases", "pe", "iso", "phases"];
  function nouveau(cas, alea) {
    const rnd = alea || Math.random, C = casDe(cas), mo = MOTEURS[Math.floor(rnd() * MOTEURS.length) % MOTEURS.length];
    const e = { v: 1, cas: C.id, kW: mo.kW, defaut: DEFAUTS[Math.floor(rnd() * DEFAUTS.length) % DEFAUTS.length], repare: false, corrections: [],
      ir: mo.plage[0], L: {}, fautes: [], debut: Date.now(), fin: null, note: null, demarre: false, envoi: "" };
    for (const l of lignes(e)) e.L[l.id] = { m: null, verdict: null, juge: false, essais: 0, pts: 0, fait: false, nc: false, msg: "" };
    return e;
  }
  // un état relu dans le navigateur : on ne garde que ce qui est sûr
  function relire(o) {
    try {
      if (!o || o.v !== 1 || !casDe(o.cas) || !MOTEURS.some((m) => m.kW === o.kW) || DEFAUTS.indexOf(o.defaut) < 0) return null;
      const e = nouveau(o.cas, () => 0), mo = moteurDe(o.kW);
      e.kW = o.kW; e.defaut = o.defaut; e.repare = !!o.repare; e.corrections = (o.corrections || []).slice(0, 4).map(String);
      e.ir = Math.min(mo.plage[1], Math.max(mo.plage[0], Number(o.ir) || mo.plage[0]));
      e.fautes = (o.fautes || []).slice(0, 30).map(String); e.debut = Number(o.debut) || Date.now(); e.fin = o.fin ? Number(o.fin) : null; e.note = o.note == null ? null : Number(o.note);
      e.demarre = !!o.demarre; e.envoi = String(o.envoi || "");
      for (const id of Object.keys(e.L)) { const a = (o.L || {})[id]; if (!a) continue; const b = e.L[id];
        b.m = a.m && typeof a.m.t === "string" ? { t: a.m.t.slice(0, 40), v: a.m.v == null ? null : Number(a.m.v), ol: !!a.m.ol } : null;
        b.verdict = a.verdict === "c" || a.verdict === "nc" ? a.verdict : null; b.juge = !!a.juge; b.essais = Math.max(0, Math.min(99, a.essais | 0)); b.pts = Math.max(0, Math.min(2, Number(a.pts) || 0));
        b.fait = !!a.fait; b.nc = !!a.nc; b.msg = ""; }
      return e;
    } catch (x) { return null; }
  }
  const garder = (e) => { const o = JSON.parse(JSON.stringify(e)); delete o.r; return o; };

  /* ---------- le schéma et la simulation de cette mise en service ---------- */
  function schema(e) {
    const C = casDe(e), D = X.DEPANNAGES.find((d) => d.id === C.base), s = D.base();
    for (const pc of s.pieces) {
      if (pc.ref === C.moteur && /^moteur/.test(pc.type)) pc.p = Object.assign({}, pc.p, { puissance: e.kW });
      if (pc.ref === C.prot && (pc.type === "thermique" || pc.type === "disj_moteur")) pc.p = Object.assign({}, pc.p, { cal: e.ir });
    }
    s.titre = C.titre;
    return s;
  }
  const pieceMoteur = (s, C) => s.pieces.find((p) => p.ref === C.moteur && /^moteur/.test(p.type)) || null;
  function filPE(s, C) {   // le fil qui arrive sur la borne PE du moteur
    const mot = pieceMoteur(s, C), b = mot && M.bornesAbs(mot).find((x) => x.id === "PE");
    return (b && s.fils.find((f) => f.pts.some((q) => q[0] === b.x && q[1] === b.y))) || null;
  }
  function options(e, s) {   // ce qu'on passe à MO.simulation
    if (e.repare) return {};
    const C = casDe(e), mot = pieceMoteur(s, C);
    if (e.defaut === "pe") { const f = filPE(s, C); return f ? { panne: { fil: f.id } } : {}; }
    if (e.defaut === "phases" && mot) return { panne: { piece: mot.id, sorte: "phases" } };
    return {};
  }
  function apres(e, sim) { if (e.defaut === "iso" && !e.repare) sim.action(casDe(e).moteur, "isolement", "U"); e.r = { km: false, auto: false, therm: false, t0: null }; }
  // ce que la simulation montrerait et qui trahirait le défaut caché : l'éclair du défaut d'isolement, le message de la terre
  function masquer(e, E) {
    if (!e || e.fin) return E;
    const C = casDe(e);
    for (const o of Object.values(E.pieces || {})) if (o && o.defauts && o.defauts.length) o.defauts = [];
    const a = (E.appareils || {})[C.moteur]; if (a && a.defauts) a.defauts = [];
    if (E.messages) E.messages = E.messages.filter((m) => !/pas reliée à la terre/.test(m.texte || ""));
    return E;
  }

  /* ---------- les mesures ---------- */
  function sonde(s, q) { const pc = s.pieces.find((p) => p.id === q.piece); if (!pc) return {}; return { type: pc.type, ref: pc.ref, borne: String(q.borne), pot: pc.type === "alim" ? M.parametres(pc).pot : null }; }
  const infini = (r) => r.r == null || !Number.isFinite(r.r);   // OL : rien ne relie les deux pointes
  const texteMeg = (r) => (infini(r) ? "> 999 MΩ" : nf(r.r / 1e6, 2) + " MΩ");
  function noter(e, id, m) {
    const L = e.L[id]; if (!L || L.fait || L.nc) return null;
    L.m = m; L.msg = "";
    return { ligne: id, msg: `Relevé sur la fiche : <b>${esc(m.t)}</b>. À toi de dire : conforme ou non conforme ?` };
  }
  function mesureOhm(e, a, b, r, megohm, ctx) {
    if (e.fin || r.sousTension || !ctx.consigne) return null;   // la faute de sécurité est comptée par l'éditeur
    const C = casDe(e), A = sonde(ctx.schema, a), B = sonde(ctx.schema, b);
    const terre = (q) => (q.type === "reseau" && q.borne === "PE") || (q.type === "alim" && q.pot === "PE");
    const motPE = (q) => q.ref === C.moteur && /^PE/.test(q.borne), motPh = (q) => q.ref === C.moteur && /^[UVW]/.test(q.borne);
    if ((terre(A) && motPE(B)) || (terre(B) && motPE(A))) {
      if (megohm) return { msg: "Pour une continuité, prends l'<b>ohmmètre</b> : le mégohmmètre sert à l'isolement." };
      return noter(e, "pe", { t: r.texte, v: infini(r) ? null : r.r, ol: infini(r) });
    }
    if ((motPh(A) && (motPE(B) || terre(B))) || (motPh(B) && (motPE(A) || terre(A)))) {
      if (!megohm) return { msg: "Un isolement se mesure au <b>mégohmmètre</b> (sous 500 V) : choisis-le dans la fiche." };
      return noter(e, "iso", { t: texteMeg(r), v: infini(r) ? null : r.r, ol: infini(r) });
    }
    return null;
  }
  function mesureVolt(e, a, b, r, ctx) {
    if (e.fin || ctx.coupe) return null;
    const A = sonde(ctx.schema, a), B = sonde(ctx.schema, b), ph = (q) => q.type === "reseau" && /^L[123]$/.test(q.borne);
    if (ph(A) && ph(B) && A.borne !== B.borne) return noter(e, "ures", { t: r.texte, v: Math.abs(r.v) });
    const cmd = (q, p) => q.type === "alim" && q.pot === p;
    if ((cmd(A, "L") && cmd(B, "N")) || (cmd(A, "N") && cmd(B, "L"))) return noter(e, "ucmd", { t: r.texte, v: Math.abs(r.v) });
    return null;
  }
  // la pince : sur le moteur, ou sur un fil du circuit de puissance qui l'alimente
  function mesurePince(e, cible, r, E, ctx) {
    if (e.fin || !r) return null;
    const C = casDe(e), s = ctx.schema, mot = pieceMoteur(s, C), a = (E.appareils || {})[C.moteur] || {};
    let bon = false;
    if (cible.piece) bon = !!mot && cible.piece === mot.id;
    else if (cible.fil && mot) {
      const n = M.netlist(s), nets = new Set();
      for (const pc of s.pieces) if (/^(moteur|moteur6|moteur2v|thermique|poles|sectionneur|disj_moteur|disj3)$/.test(pc.type)) for (const b of M.bornesAbs(pc)) if (!/^PE/.test(b.id)) nets.add(n.borne[pc.id + ":" + b.id]);
      bon = nets.has(n.fil[cible.fil]);
    }
    if (!bon) return null;
    if (a.etatM !== "marche") return e.L.courant.fait || e.L.courant.nc ? null : { msg: "Le courant se relève <b>moteur en marche</b> : démarre-le d'abord." };
    if (Math.abs(a.w || 0) < 0.95) return e.L.courant.fait || e.L.courant.nc ? null : { msg: "Attends la fin du démarrage : la pointe de démarrage n'est pas le courant de marche." };
    return noter(e, "courant", { t: nf(r.I, 1) + " A", v: Math.round(r.I * 100) / 100 });
  }

  /* ---------- conforme ou non ? ---------- */
  function conforme(e, id) {
    const m = e.L[id].m; if (!m) return null;
    if (id === "pe") return !m.ol && m.v <= 2;
    if (id === "iso") return m.ol || m.v >= 1e6;
    if (id === "ures") return m.v >= 360 && m.v <= 440;
    if (id === "ucmd") return m.v >= 207 && m.v <= 253;
    if (id === "sens") return m.v === 1;
    if (id === "sens2") return m.v === -1;
    if (id === "courant") return m.v <= In(e.kW) * 1.02;
    return true;
  }
  function pourquoi(e, id, ok) {
    const m = { t: esc(e.L[id].m.t), v: e.L[id].m.v }, I = nf(In(e.kW), 1);
    if (id === "pe") return ok ? `${m.t}, c'est bien moins que 2 Ω : le conducteur de protection relie la carcasse du moteur à la terre.` : `${m.t} : rien ne relie la carcasse du moteur à la borne PE. En cas de défaut, la carcasse resterait sous tension.`;
    if (id === "iso") return ok ? `${m.t}, c'est plus que 1 MΩ : les enroulements sont bien isolés de la carcasse.` : `${m.t}, c'est moins que 1 MΩ : un enroulement touche la carcasse. À la mise sous tension, la carcasse serait sous tension.`;
    if (id === "ures") return ok ? `${m.t} est entre 360 et 440 V.` : `${m.t} n'est pas entre 360 et 440 V.`;
    if (id === "ucmd") return ok ? `${m.t} est entre 207 et 253 V.` : `${m.t} n'est pas entre 207 et 253 V.`;
    if (id === "sens" || id === "sens2") return ok ? `La flèche sous le moteur montre le ${id === "sens" ? "sens 1" : "sens 2"} : c'est le sens demandé.` : `La flèche sous le moteur montre le ${m.v === 1 ? "sens 1" : "sens 2"}, alors qu'on demande le ${id === "sens" ? "sens 1" : "sens 2"} : le moteur tourne à l'envers.`;
    if (id === "courant") return ok ? `${m.t}, c'est moins que les ${I} A de la plaque : le moteur n'est pas en surcharge.` : `${m.t}, c'est plus que les ${I} A de la plaque : le moteur est en surcharge, ou une partie du courant part ailleurs.`;
    return "";
  }
  const REMEDE = { pe: "Resserrer le conducteur de protection sur la borne PE du moteur", iso: "Remplacer le moteur (un enroulement touche la carcasse)", phases: "Croiser deux phases au bornier du moteur" };
  const defautDe = (e, id) => (id === "pe" ? "pe" : id === "iso" || id === "courant" ? "iso" : id === "sens" || id === "sens2" ? "phases" : "");
  function juger(e, id, v) {
    const L = e.L[id]; if (!L || !L.m || L.fait || L.nc || e.fin) return null;
    const ok = conforme(e, id), bon = (v === "c") === ok;
    if (!L.juge) { L.juge = true; L.pts = 1 + (bon ? 1 : 0); }   // 1 point pour la mesure, 1 pour le bon verdict du premier coup
    if (!bon) { L.essais++; L.msg = `Pas d'accord. ${pourquoi(e, id, ok)} C'est donc <b>${ok ? "conforme" : "non conforme"}</b>.`; return { ok: false, msg: L.msg }; }
    L.verdict = v;
    if (ok) { L.fait = true; L.msg = pourquoi(e, id, true); return { ok: true, msg: "Ligne validée. " + L.msg }; }
    L.nc = true; L.msg = pourquoi(e, id, false);
    return { ok: true, nc: true, msg: "Oui : non conforme. " + L.msg + " Il faut corriger, puis recontrôler." };
  }
  function corriger(e, id, ctx) {
    const L = e.L[id]; if (!L || !L.nc || e.fin) return null;
    if (!ctx.consigne) return { ok: false, msg: "On ne touche pas au câblage sous tension : <b>consigne d'abord</b> (couper, cadenas, VAT), puis corrige." };
    const d = defautDe(e, id), txt = REMEDE[d] || "Corriger le défaut";
    if (d && d === e.defaut && !e.repare) { e.repare = true; e.corrections.push(txt); }
    for (const k of d === "phases" ? ["sens", "sens2"] : d === "iso" ? ["iso", "courant"] : [id]) { const Q = e.L[k]; if (Q && !Q.fait) { Q.nc = false; Q.m = null; Q.verdict = null; Q.msg = k === id ? `Corrigé : ${txt.charAt(0).toLowerCase() + txt.slice(1)}. Refais le contrôle.` : ""; } }
    return { ok: true, relancer: true, msg: `<b>Corrigé</b> : ${esc(txt.charAt(0).toLowerCase() + txt.slice(1))}. Refais maintenant le contrôle pour le vérifier.` };
  }

  /* ---------- le réglage du relais thermique ---------- */
  function regler(e, v) { const p = moteurDe(e.kW).plage; if (e.L.ir.fait || e.fin) return e.ir; e.ir = Math.round(Math.min(p[1], Math.max(p[0], Number(v) || p[0])) * 10) / 10; return e.ir; }
  const irBon = (e) => Math.abs(e.ir - In(e.kW)) <= In(e.kW) * 0.05 + 0.051;
  function validerReglage(e) {
    const L = e.L.ir; if (L.fait || e.fin) return null;
    L.essais++;
    if (irBon(e)) { L.fait = true; L.juge = true; L.pts = L.essais === 1 ? 2 : L.essais === 2 ? 1 : 0; L.m = { t: nf(e.ir, 1) + " A", v: e.ir }; L.verdict = "c"; L.msg = `Réglé à ${nf(e.ir, 1)} A : le courant du moteur couplé en étoile (Y) sur un réseau 400 V.`; return { ok: true, msg: "Réglage validé. " + L.msg }; }
    L.msg = L.essais === 1 ? "Pas encore. La plaque donne deux courants : prends celui du couplage qui va avec le réseau (400 V entre phases)."
      : `Non. Sur un réseau 400 V, ce moteur est couplé en <b>étoile (Y)</b> : sa plaque donne ${nf(In(e.kW), 1)} A. Trop bas, le relais déclenche sans raison ; trop haut, il ne protège plus le moteur.`;
    return { ok: false, msg: L.msg };
  }

  /* ---------- ce que la simulation fait voir : appelé à chaque rafraîchissement, avec l'état vrai ---------- */
  function fauteDe(e, txt) { e.fautes.push(txt); return txt; }
  function tic(e, E, ctx) {
    const out = { change: false, msgs: [], fautes: [], actions: [] };
    if (!e || e.fin || !E) return out;
    const C = casDe(e), A = E.appareils || {}, mot = A[C.moteur] || {}, R = e.r || (e.r = { km: false, auto: false, therm: false, t0: null });
    const fait = (id, m) => { const L = e.L[id]; if (L && !L.fait) { L.fait = true; L.juge = true; L.pts = 2; L.verdict = "c"; if (m) L.m = m; out.change = true; out.msgs.push(`Ligne « ${lignes(e).find((l) => l.id === id).t} » : validée.`); } };
    // la consignation
    if (ctx.consigne) fait("consig", { t: "consignée" });
    const kms = C.marche.map(([, km]) => !!(A[km] && A[km].alim)), km = kms.some(Boolean), tourne = mot.etatM === "marche" && Math.abs(mot.w || 0) > 0.9;
    // démarrer avant d'avoir fini les contrôles hors tension : une faute (une seule fois)
    if (km && !R.km && !e.demarre) {
      e.demarre = true; out.change = true;
      const reste = ["pe", "iso", "ir"].filter((id) => !e.L[id].fait);
      if (reste.length) out.fautes.push(fauteDe(e, "Moteur démarré avant la fin des contrôles hors tension (continuité du PE, isolement, réglage du relais thermique)."));
    }
    // marche et sens
    C.marche.forEach(([, k], i) => { const id = i ? "sens2" : "sens", L = e.L[id]; if (L && !L.fait && !L.nc && !L.m && tourne && A[k] && A[k].alim) { L.m = { t: "le moteur tourne", v: mot.sens }; L.msg = ""; out.change = true; out.msgs.push("Le moteur tourne : regarde la flèche sous le moteur. Conforme ou non conforme ?"); } });
    // verrouillage : le deuxième bouton appuyé pendant que le premier contacteur est collé
    if (C.marche[1] && kms[0] && A[C.marche[1][0]] && A[C.marche[1][0]].appuye && !kms[1] && tourne) fait("verrou", { t: `${C.marche[1][1]} ne colle pas` });
    // arrêt
    if (R.km && !km && A[C.arret] && A[C.arret].appuye) fait("arret", { t: "le moteur s'arrête" });
    // protection thermique : déclenchée à la main moteur en marche (pas par le réglage trop bas), puis réarmée
    const th = A[C.prot] || {};
    if (th.declenche && !R.auto && R.km && !km) R.therm = true;
    if (!th.declenche) { if (R.therm) fait("therm", { t: "déclenche et se réarme" }); R.therm = false; R.auto = false; }
    // relais réglé sous le courant du moteur : il déclenche au bout de 4 s de marche
    if (tourne && !th.declenche) {
      if (R.t0 == null) R.t0 = ctx.t;
      if (e.ir < 0.89 * In(e.kW) && ctx.t - R.t0 >= 4000) { R.auto = true; out.actions.push([C.prot, "surcharge"]); out.msgs.push(`<b>${esc(C.prot)} a déclenché</b> : il est réglé à ${nf(e.ir, 1)} A, sous le courant du moteur. Règle-le d'après la plaque, puis réarme-le (clic sur ${esc(C.prot)}).`); }
    } else R.t0 = null;
    R.km = km;
    return out;
  }
  // une faute de sécurité vue par l'éditeur (ohmmètre sans consigner…)
  function faute(e, txt) { if (e && !e.fin) fauteDe(e, txt); }

  /* ---------- la fin : note sur 20 ---------- */
  const toutFait = (e) => Object.values(e.L).every((L) => L.fait);
  function note(e) {
    const L = Object.values(e.L), pts = L.reduce((a, l) => a + (l.fait || l.juge ? l.pts : 0), 0);
    return Math.max(0, Math.round(((pts / (2 * L.length)) * 20 - 2 * e.fautes.length) * 4) / 4);
  }
  function conclure(e) { if (e.fin) return null; e.fin = Date.now(); e.note = note(e); return { note: e.note, complet: toutFait(e) }; }
  const courante = (e) => (e.fin ? null : lignes(e).find((l) => !e.L[l.id].fait) || null);

  /* ---------- où viser sur le schéma, pour la ligne en cours ---------- */
  function cibles(e, s) {
    const l = courante(e); if (!l) return [];
    const C = casDe(e), L = e.L[l.id], par = (ref, re) => s.pieces.find((p) => p.ref === ref && (!re || re.test(p.type))), mot = pieceMoteur(s, C);
    const borne = (pc, id) => { const b = pc && M.bornesAbs(pc).find((x) => x.id === id); return b ? [{ x: b.x, y: b.y }] : []; };
    const res = s.pieces.find((p) => p.type === "reseau"), al = (pot) => s.pieces.find((p) => p.type === "alim" && M.parametres(p).pot === pot);
    const boite = (pc) => (pc ? [{ boite: M.boiteAbs(pc) }] : []);
    if (L.m && !L.nc) return [];   // la mesure est faite : il reste à juger
    if (l.id === "consig") return [];
    if (l.id === "pe") return borne(res, "PE").concat(borne(mot, "PE"));
    if (l.id === "iso") return borne(mot, "U").concat(borne(mot, "PE"));
    if (l.id === "ir") return boite(par(C.prot, /thermique|disj_moteur/));
    if (l.id === "ures") return borne(res, "L1").concat(borne(res, "L2"));
    if (l.id === "ucmd") return borne(al("L"), "a").concat(borne(al("N"), "a"));
    if (l.id === "sens") return boite(par(C.marche[0][0], /^bp_/));
    if (l.id === "sens2" || l.id === "verrou") return boite(par(C.marche[1][0], /^bp_/));
    if (l.id === "courant") return borne(mot, "U");
    if (l.id === "arret") return boite(par(C.arret, /^bp_/));
    if (l.id === "therm") return boite(par(C.prot, /thermique|disj_moteur/));
    return [];
  }

  /* ---------- les dessins : la plaque du moteur, la molette du relais ---------- */
  function plaque(kW) {
    const mo = moteurDe(kW), iy = In(kW), id = iy * RAC3, T = (x, y, t, c, a) => `<text x="${x}" y="${y}" class="${c || "pl-v"}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
    return `<svg viewBox="0 0 280 132" class="ms-plaque" role="img" aria-label="Plaque signalétique du moteur">
      <rect x="2" y="2" width="276" height="128" rx="7" class="pl-fond"/>
      ${[[12, 12], [268, 12], [12, 120], [268, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" class="pl-vis"/>`).join("")}
      ${T(140, 22, "MOTEUR ASYNCHRONE 3 ~", "pl-t", "middle")}
      <path d="M22 30H258M22 58H258M22 84H258M22 108H258M100 30V58M180 30V58M100 58V108M180 58V108" class="pl-l"/>
      ${T(28, 41, "Puissance", "pl-e")}${T(28, 53, nf(kW, kW % 1 ? 1 : 0) + " kW")}${T(106, 41, "Fréquence", "pl-e")}${T(106, 53, "50 Hz")}${T(186, 41, "Vitesse", "pl-e")}${T(186, 53, mo.n + " tr/min")}
      ${T(28, 76, "Δ", "pl-c")}${T(106, 76, "230 V")}${T(186, 76, nf(id, 1) + " A")}
      ${T(28, 101, "Y", "pl-c")}${T(106, 101, "400 V")}${T(186, 101, nf(iy, 1) + " A")}
      ${T(28, 122, "cos φ 0,80", "pl-e")}${T(106, 122, "rendement 82 %", "pl-e")}${T(186, 122, "IP 55 · classe F", "pl-e")}
    </svg>`;
  }
  function molette(e) {
    const p = moteurDe(e.kW).plage, a = (v) => -120 + (240 * (v - p[0])) / (p[1] - p[0]), pt = (v, r) => { const t = ((a(v) - 90) * Math.PI) / 180; return [80 + r * Math.cos(t), 62 + r * Math.sin(t)]; };
    let g2 = "";
    const n = 6;
    for (let i = 0; i <= n; i++) { const v = p[0] + ((p[1] - p[0]) * i) / n, [x1, y1] = pt(v, 40), [x2, y2] = pt(v, 46), [x3, y3] = pt(v, 56); g2 += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" class="mo-g"/>` + (i % 2 === 0 ? `<text x="${x3.toFixed(1)}" y="${(y3 + 3.5).toFixed(1)}" class="mo-n" text-anchor="middle">${nf(v, 1)}</text>` : ""); }
    return `<svg viewBox="0 0 160 112" class="ms-molette" role="img" aria-label="Molette de réglage du relais thermique : ${nf(e.ir, 1)} ampères">
      <rect x="4" y="2" width="152" height="108" rx="8" class="mo-fond"/>${g2}
      <circle cx="80" cy="62" r="33" class="mo-roue"/><g transform="rotate(${a(e.ir).toFixed(1)} 80 62)"><path d="M80 62V31" class="mo-aig"/><path d="M80 27l-5 9h10z" class="mo-fleche"/></g><circle cx="80" cy="62" r="5" class="mo-axe"/>
      <text x="80" y="104" class="mo-t" text-anchor="middle">Ir (A)</text>
    </svg>`;
  }
  // la flèche du sens 1, la même que sous le moteur du schéma
  const FLECHE1 = `<svg viewBox="-34 14 68 24" class="ms-sens" aria-hidden="true"><path d="M20.5 28.5A30 30 0 0 1 -20.5 28.5M-20.5 28.5l1 -6.5M-20.5 28.5l6.3 1.6"/></svg>`;
  const FLECHE2 = `<svg viewBox="-34 14 68 24" class="ms-sens" aria-hidden="true"><path d="M-20.5 28.5A30 30 0 0 0 20.5 28.5M20.5 28.5l-1 -6.5M20.5 28.5l-6.3 1.6"/></svg>`;

  /* ---------- la carte du panneau ---------- */
  const OUTILS = { ohm: "Ohmmètre", megohm: "Mégohmmètre", volt: "Voltmètre", pince: "Pince" };
  function ligneHtml(e, l, n, cur, ctx) {
    const L = e.L[l.id], etat = L.fait ? "fait" : L.nc ? "nc" : cur ? "cur" : "";
    let h = `<li class="ms-li ${etat}" data-ms-l="${l.id}"><span class="ms-n">${L.fait ? "✓" : n}</span><div class="ms-c"><b>${esc(l.t)}</b><small>Critère : ${esc(l.crit)}</small>`;
    if (L.m) h += `<p class="ms-m">Relevé : <b>${esc(L.m.t)}</b>${L.fait && !l.auto ? ` · <em>conforme</em>` : ""}</p>`;
    if (L.fait) return h + "</div></li>";
    const fleche = l.id === "sens" ? `<p class="ms-fl">Sens 1 demandé : ${FLECHE1}</p>` : l.id === "sens2" ? `<p class="ms-fl">Sens 2 demandé : ${FLECHE2}</p>` : "";
    if (L.nc) return h + `<p class="ms-msg ko"><b>Non conforme.</b> ${L.msg}</p><div class="rang"><button class="btn" type="button" data-ms-corr="${l.id}">Corriger (hors tension)</button></div></div></li>`;
    if (l.id === "ir") {
      if (cur) {
        const p = moteurDe(e.kW).plage;
        h += `<p class="ms-comment">${esc(l.comment)}</p><figure class="ms-fig" id="ms-molette">${molette(e)}</figure>
          <label class="ch" for="ms-ir">Réglage : <output id="ms-ir-v">${nf(e.ir, 1)} A</output></label>
          <input type="range" id="ms-ir" min="${p[0]}" max="${p[1]}" step="0.1" value="${e.ir}">
          <div class="rang"><button class="btn" type="button" data-ms="regler">Valider le réglage</button></div>`;
      }
    } else if (L.m && !l.auto) {   // la mesure est faite : à l'élève de juger
      h += fleche + `<div class="rang ms-verdict"><button class="btn sec" type="button" data-ms-v="c" data-ms-id="${l.id}">Conforme</button><button class="btn sec" type="button" data-ms-v="nc" data-ms-id="${l.id}">Non conforme</button></div>`;
    } else {
      if (cur) h += `<p class="ms-comment">${esc(l.comment)}</p>` + fleche;
      if (cur && l.outil === "consig") h += `<div class="rang"><button class="btn sec" type="button" data-ms="consig">Voir la consignation</button></div>`;
      if (OUTILS[l.outil]) h += `<div class="rang"><button class="btn${cur ? "" : " sec"}" type="button" data-ms-outil="${l.outil}" aria-pressed="${ctx.outil === l.outil}">${OUTILS[l.outil]}</button></div>`;   // l'appareil de la ligne, même si ce n'est pas son tour
    }
    if (L.msg) h += `<p class="ms-msg${L.essais ? " ko" : ""}">${L.msg}</p>`;
    return h + "</div></li>";
  }
  function carte(e, ctx) {
    const C = casDe(e), k = CAS.indexOf(C), LL = lignes(e), cur = courante(e), nb = LL.filter((l) => e.L[l.id].fait).length;
    let h = `<div class="pn-carte pn-defi pn-ms"><div class="eyebrow">Mise en service ${k + 1} sur ${CAS.length} · ${"●".repeat(C.niveau)}${"○".repeat(3 - C.niveau)} · BTS : compétence C16</div>
      <h2>${esc(C.titre)}</h2><p>${esc(C.contexte)}</p>
      <figure class="ms-fig">${plaque(e.kW)}<figcaption>La plaque du moteur ${esc(C.moteur)}. Réseau : 3 × 400 V + N + PE.</figcaption></figure>
      <p class="ms-avance"><b>${nb} ligne${nb > 1 ? "s" : ""} sur ${LL.length}</b>${e.fautes.length ? ` · <span class="dp-faute">${e.fautes.length} faute${e.fautes.length > 1 ? "s" : ""} de sécurité</span>` : ""}</p>`;
    let ph = 0, n = 0;
    for (const l of LL) {
      if (l.ph !== ph) { if (ph) h += "</ol>"; ph = l.ph; h += `<h3 class="ms-ph">${ph} · ${PHASES[ph]}</h3><ol class="ms-l">`; }
      n++; h += ligneHtml(e, l, n, !!cur && cur.id === l.id, ctx);
    }
    h += "</ol>";
    if (e.fin) {
      h += `<div class="bravo${toutFait(e) ? "" : " ko"}">${toutFait(e) ? "Mise en service prononcée." : "Fiche rendue incomplète."} ${e.defaut === "aucun" ? "Il n'y avait aucun défaut : tout était conforme." : e.repare ? `Le défaut caché a été trouvé et corrigé (${esc(e.corrections.join(", ").toLowerCase())}).` : "Le défaut caché n'a pas été corrigé."} ${e.fautes.length ? `${e.fautes.length} faute${e.fautes.length > 1 ? "s" : ""} de sécurité. ` : ""}<b>Note : ${nf(e.note, e.note % 1 ? 2 : 0)} / 20</b>.</div>`;
      if (ctx.envoi) h += `<p class="discret">${esc(ctx.envoi)}</p>`;
      h += `<div class="rang"><button class="btn" type="button" data-ms="fiche">Voir la fiche remplie</button><button class="btn sec" type="button" data-ms="nouvelle">Une autre installation</button></div>`;
    } else {
      h += toutFait(e) ? `<div class="rang"><button class="btn" type="button" data-ms="conclure">Prononcer la mise en service</button></div>`
        : `<p class="discret ms-bareme">Note sur 20 : chaque ligne vaut 2 points (1 pour la mesure, 1 pour le bon verdict du premier coup), −2 par faute de sécurité.</p>`;
      h += `<div class="rang"><button class="btn sec" type="button" data-ms="fiche">Voir la fiche</button>${toutFait(e) ? "" : `<button class="btn sec${ctx.sur ? " ko" : ""}" type="button" data-ms="rendre">${ctx.sur ? "Sûr ? Les lignes non faites comptent 0" : "Rendre la fiche telle quelle"}</button>`}</div>`;
    }
    return h + `<div class="rang"><button class="btn sec" type="button" data-ms="quitter">Quitter la mise en service</button></div></div>`;
  }

  /* ---------- la fiche de contrôles, à lire ou à imprimer ---------- */
  function fiche(e, ctx) {
    const C = casDe(e), LL = lignes(e), d = new Date(e.fin || Date.now()), date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
    let ph = 0, n = 0, t = "";
    for (const l of LL) {
      const L = e.L[l.id];
      if (l.ph !== ph) { ph = l.ph; t += `<tr class="ms-tph"><th colspan="5">${ph} · ${PHASES[ph]}</th></tr>`; }
      n++;
      t += `<tr><td>${n}</td><td>${esc(l.t)}</td><td>${esc(l.crit)}</td><td>${L.m ? esc(L.m.t) : "—"}</td><td>${L.fait ? "Conforme" : L.nc ? "Non conforme" : "Non fait"}</td></tr>`;
    }
    return `<div class="ms-fiche"><h1>Fiche de contrôles : mise en service</h1>
      <table class="nomen ms-ent"><tbody><tr><th>Installation</th><td>${esc(C.titre)}</td><th>Date</th><td>${date}</td></tr>
      <tr><th>Intervenant</th><td>${esc((ctx && ctx.nom) || "")}</td><th>Moteur ${esc(C.moteur)}</th><td>${nf(e.kW, e.kW % 1 ? 1 : 0)} kW · Y 400 V · ${nf(In(e.kW), 1)} A</td></tr></tbody></table>
      <table class="nomen ms-tab"><thead><tr><th>N°</th><th>Contrôle</th><th>Critère</th><th>Relevé</th><th>Verdict</th></tr></thead><tbody>${t}</tbody></table>
      <p><b>Défauts corrigés pendant la mise en service :</b> ${e.corrections.length ? esc(e.corrections.join(" ; ")) + "." : "aucun."}</p>
      <p><b>Fautes de sécurité :</b> ${e.fautes.length ? esc(e.fautes.join(" ")) : "aucune."}</p>
      <p><b>Conclusion :</b> ${e.fin ? (toutFait(e) ? "tous les contrôles sont conformes, la mise en service est prononcée." : "la fiche est incomplète : la mise en service n'est pas prononcée.") : "mise en service en cours."}${e.fin ? ` <b>Note : ${nf(e.note, e.note % 1 ? 2 : 0)} / 20.</b>` : ""}</p>
      <p class="ms-sign">Signature de l'intervenant : ……………………………… &nbsp; Signature du client : ………………………………</p></div>`;
  }
  // pour le suivi du professeur : une ligne par contrôle
  function details(e) {
    return lignes(e).map((l) => { const L = e.L[l.id]; return { q: l.t, rep: (L.m ? L.m.t : "—") + (L.fait ? " · conforme" : L.nc ? " · non conforme" : ""), attendu: l.crit, pts: L.fait || L.juge ? L.pts : 0, bareme: 2, erreurs: L.essais, essais: L.essais + (L.fait ? 1 : 0) }; });
  }

  const API = { CAS, MOTEURS, In, casDe, lignes, nouveau, relire, garder, schema, options, apres, masquer, mesureOhm, mesureVolt, mesurePince, texteMeg, conforme, juger, corriger, regler, validerReglage, tic, faute, note, toutFait, conclure, courante, cibles, plaque, molette, carte, fiche, details };
  if (enNode) module.exports = API; else g.SchemasService = API;
})(typeof window !== "undefined" ? window : globalThis);
