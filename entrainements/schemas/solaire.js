/* =====================================================================
   Atelier schémas — SOLAIRE, BATTERIE ET BORNE DE RECHARGE (aucun accès à la page : marche aussi dans Node)
   BTS Électrotechnique : projets U61 / U62 (solaire avec batterie et recharge de voitures), efficacité énergétique.
   Une installation en autoconsommation : des panneaux, un onduleur hybride, une batterie, le bâtiment, une borne de
   recharge, le réseau. On simule UNE JOURNÉE, quart d'heure par quart d'heure :
     - production : une cloche entre 6 h et 18 h (Tahiti : le jour dure à peu près 12 h toute l'année),
       environ 5 kWh par kWc et par jour de beau temps, écrêtée à la puissance de l'onduleur ;
     - consommation : le profil du bâtiment (bureaux, atelier, maison) et la recharge des voitures ;
     - le solaire sert d'abord la consommation ; le surplus charge la batterie, puis part au réseau ;
       ce qui manque vient de la batterie (jusqu'à 10 % de charge), puis du réseau ;
     - batterie : 95 % de rendement à la charge et à la décharge, puissance limitée à la moitié de sa capacité par heure.
   Résultats : énergies du jour, taux d'autoconsommation (part de la production utilisée sur place) et taux
   d'autoproduction (part de la consommation couverte par le solaire). Dessins : le schéma unifilaire avec ses
   protections, les courbes de la journée, deux barres « où va la production », « d'où vient la consommation ».
   ===================================================================== */
(function (g) {
  "use strict";
  const R3 = Math.sqrt(3), PAS = 0.25, N = 96;
  const fr = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 1 : d });
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = (v, d, min, max) => { if (v == null || String(v).trim() === "") return d; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : d; };
  const parmi = (v, L, d) => (L.indexOf(v) >= 0 ? v : d);

  const WC = [375, 400, 425, 450, 500], BATTERIES = [0, 5, 10, 15, 20, 30, 40, 60], ONDULEURS = [3, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50], BORNES = [0, 3.7, 7.4, 11, 22];
  const CALIBRES = [10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125];
  const METEO = { soleil: { nom: "Beau temps", k: 1 }, voile: { nom: "Ciel voilé", k: 0.7 }, nuages: { nom: "Très nuageux", k: 0.35 } };
  // la part de la consommation du jour dans chaque heure (24 valeurs, leur somme fait 1)
  const norm = (L) => { const s = L.reduce((a, b) => a + b, 0); return L.map((x) => x / s); };
  const PROFILS = {
    bureaux: { nom: "Bureaux (journée)", h: norm([1, 1, 1, 1, 1, 1, 2, 5, 8, 9, 9, 9, 8, 9, 9, 8, 6, 3, 2, 1, 1, 1, 1, 1]) },
    atelier: { nom: "Atelier (6 h à 15 h)", h: norm([1, 1, 1, 1, 1, 2, 7, 9, 10, 10, 10, 8, 9, 10, 8, 4, 2, 1, 1, 1, 1, 1, 1, 1]) },
    maison: { nom: "Maison (matin et soir)", h: norm([2, 2, 2, 2, 2, 3, 6, 6, 4, 3, 3, 4, 5, 3, 3, 3, 4, 6, 9, 10, 9, 6, 3, 2]) }
  };

  function valider(o) {
    o = o || {};
    return { panneaux: Math.round(num(o.panneaux, 24, 0, 400)), wc: parmi(Number(o.wc), WC, 425), onduleur: parmi(Number(o.onduleur), ONDULEURS, 10), batterie: parmi(Number(o.batterie), BATTERIES, 10),
      profil: PROFILS[o.profil] ? o.profil : "bureaux", conso: num(o.conso, 60, 1, 2000), borne: parmi(Number(o.borne), BORNES, 7.4), recharge: num(o.recharge, 20, 0, 400), debut: Math.round(num(o.debut, 9, 0, 23)), meteo: METEO[o.meteo] ? o.meteo : "soleil" };
  }
  const kWc = (i) => (i.panneaux * i.wc) / 1000;
  // la puissance des panneaux à l'heure t (kW) : une cloche de 6 h à 18 h, environ 5 kWh par kWc un jour de beau temps
  const soleil = (t) => (t <= 6 || t >= 18 ? 0 : 0.716 * Math.pow(Math.sin((Math.PI * (t - 6)) / 12), 1.3));

  /* ---------- la journée ---------- */
  function simuler(inst) {
    const i = valider(inst), P = kWc(i), C = i.batterie, pBat = C / 2, mini = 0.1 * C, kM = METEO[i.meteo].k;
    const J = { t: [], prod: [], conso: [], base: [], irve: [], direct: [], dech: [], reseau: [], charge: [], inj: [], soc: [] };
    let soc = 0.5 * C, ecrete = 0;
    for (let jour = 0; jour < 3; jour++) {   // trois jours de suite : la batterie retrouve le même niveau chaque matin
      const duree = i.borne > 0 ? Math.min(24, i.recharge / i.borne) : 0; ecrete = 0;   // la recharge dure « duree » heures à partir de l'heure choisie, minuit passé s'il le faut
      for (const k of Object.keys(J)) J[k] = [];
      for (let n = 0; n < N; n++) {
        const t = n * PAS + PAS / 2, brut = P * kM * soleil(t), prod = Math.min(brut, i.onduleur); ecrete += (brut - prod) * PAS;
        const base = i.conso * PROFILS[i.profil].h[Math.floor(t)];
        const h0 = (n * PAS - i.debut + 24) % 24, irve = duree > 0 ? (i.borne * Math.max(0, Math.min(h0 + PAS, duree) - h0)) / PAS : 0;
        const conso = base + irve, direct = Math.min(prod, conso);
        let surplus = prod - direct, manque = conso - direct, charge = 0, dech = 0;
        if (C > 0 && surplus > 0) { charge = Math.min(surplus, pBat, (C - soc) / (0.95 * PAS)); soc += charge * 0.95 * PAS; surplus -= charge; }
        if (C > 0 && manque > 0) { dech = Math.min(manque, pBat, ((soc - mini) * 0.95) / PAS); dech = Math.max(0, dech); soc -= (dech / 0.95) * PAS; manque -= dech; }
        J.t.push(t); J.prod.push(prod); J.conso.push(conso); J.base.push(base); J.irve.push(irve); J.direct.push(direct); J.dech.push(dech); J.reseau.push(manque); J.charge.push(charge); J.inj.push(surplus); J.soc.push(C ? (100 * soc) / C : 0);
      }
    }
    const S = (L) => L.reduce((a, b) => a + b, 0) * PAS;
    const E = { prod: S(J.prod), conso: S(J.conso), base: S(J.base), irve: S(J.irve), direct: S(J.direct), dech: S(J.dech), reseau: S(J.reseau), charge: S(J.charge), inj: S(J.inj), ecrete };
    E.auto = E.direct + E.charge;          // la production utilisée sur place (tout de suite, ou mise en batterie)
    E.solaire = E.direct + E.dech;         // la consommation couverte par le solaire (tout de suite, ou rendue par la batterie)
    const r = { inst: i, kWc: P, J, E, tauxAuto: E.prod > 1e-9 ? E.auto / E.prod : 0, tauxProd: E.conso > 1e-9 ? E.solaire / E.conso : 0, pointe: Math.max(...J.reseau), socMin: C ? Math.min(...J.soc) : 0, socMax: C ? Math.max(...J.soc) : 0 };
    r.dim = dimensionner(i, r);
    return r;
  }

  /* ---------- le matériel : chaînes de panneaux, protections ---------- */
  function dimensionner(i, r) {
    const chaines = i.panneaux ? Math.ceil(i.panneaux / 20) : 0, parChaine = chaines ? Math.ceil(i.panneaux / chaines) : 0, uoc = parChaine * 37.5, icc = 13.5;
    const iAc = (i.onduleur * 1000) / (R3 * 400), calAc = CALIBRES.find((c) => c >= 1.25 * iAc) || 125;
    const mono = i.borne > 0 && i.borne <= 7.4, iB = i.borne ? (mono ? (i.borne * 1000) / 230 : (i.borne * 1000) / (R3 * 400)) : 0, calB = i.borne ? CALIBRES.find((c) => c >= 1.1 * iB) || 125 : 0;   // borne de 32 A : disjoncteur de 40 A
    const rapport = r.kWc ? i.onduleur / r.kWc : 0;
    const avis = [];
    if (r.kWc && rapport < 0.75) avis.push(`L'onduleur (${fr(i.onduleur)} kVA) est petit pour ${fr(r.kWc)} kWc : il écrête ${fr(r.E.ecrete)} kWh par jour de beau temps. Vise 0,8 à 1 fois la puissance crête.`);
    if (r.kWc && rapport > 1.3) avis.push(`L'onduleur (${fr(i.onduleur)} kVA) est trop gros pour ${fr(r.kWc)} kWc : il coûte plus cher et travaille loin de son meilleur rendement.`);
    if (uoc > 1000) avis.push(`Une chaîne de ${parChaine} panneaux monte à ${fr(uoc, 0)} V à vide : plus que les 1000 V de l'onduleur.`);
    if (i.batterie && r.socMax < 60) avis.push(`La batterie ne dépasse pas ${fr(r.socMax, 0)} % de charge : il n'y a pas assez de surplus solaire pour elle.`);
    if (i.batterie && r.socMin > 40) avis.push(`La batterie ne descend pas sous ${fr(r.socMin, 0)} % : elle est plus grosse que nécessaire.`);
    return { chaines, parChaine, uoc, icc, iAc, calAc, mono, iB, calB, rapport, avis };
  }

  /* ---------- dessins ---------- */
  const COUL = { soleil: "#f59f00", bat: "#2f9e44", reseau: "#868e96", inj: "#1c7ed6", conso: "#16202a", irve: "#ae3ec9" };
  function courbes(r) {
    const W = 600, H = 300, x0 = 44, y0 = 14, w = W - x0 - 46, h = H - y0 - 34, J = r.J, i = r.inst;
    const pm = Math.max(1, ...J.prod, ...J.conso), pas = pm > 40 ? 10 : pm > 16 ? 5 : pm > 8 ? 2 : 1, top = Math.ceil(pm / pas) * pas;
    const X = (t) => x0 + (w * t) / 24, Y = (p) => y0 + h - (h * p) / top, YS = (s) => y0 + h - (h * s) / 100;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="so-courbes" role="img" aria-label="La journée : production, consommation, batterie">`;
    for (let p = 0; p <= top + 1e-9; p += pas) s += `<path d="M${x0} ${Y(p).toFixed(1)}H${x0 + w}" class="so-gr"/><text x="${x0 - 5}" y="${(Y(p) + 3.5).toFixed(1)}" class="so-ax" text-anchor="end">${fr(p, 0)}</text>`;
    for (let t = 0; t <= 24; t += 3) s += `<path d="M${X(t).toFixed(1)} ${y0 + h}v4" class="so-gr"/><text x="${X(t).toFixed(1)}" y="${y0 + h + 15}" class="so-ax" text-anchor="middle">${t} h</text>`;
    s += `<text x="${x0 - 36}" y="${y0 + 4}" class="so-ax">kW</text>`;
    // la consommation, empilée par origine : solaire direct, batterie, réseau
    const aire = (bas, haut, col) => { let d = ""; for (let n = 0; n < J.t.length; n++) d += (n ? "L" : "M") + X(J.t[n]).toFixed(1) + " " + Y(haut[n]).toFixed(1); for (let n = J.t.length - 1; n >= 0; n--) d += "L" + X(J.t[n]).toFixed(1) + " " + Y(bas[n]).toFixed(1); return `<path d="${d}Z" fill="${col}" fill-opacity=".55"/>`; };
    const z = J.t.map(() => 0), a1 = J.direct, a2 = J.direct.map((v, n) => v + J.dech[n]), a3 = a2.map((v, n) => v + J.reseau[n]);
    s += aire(z, a1, COUL.soleil) + aire(a1, a2, COUL.bat) + aire(a2, a3, COUL.reseau);
    const ligne = (L, f, cls) => `<path d="${L.map((v, n) => (n ? "L" : "M") + X(J.t[n]).toFixed(1) + " " + f(v).toFixed(1)).join("")}" class="${cls}"/>`;
    s += ligne(J.prod, Y, "so-l-prod") + ligne(J.conso, Y, "so-l-conso");
    if (i.batterie) { s += ligne(J.soc, YS, "so-l-soc"); for (const v of [0, 50, 100]) s += `<text x="${x0 + w + 5}" y="${(YS(v) + 3.5).toFixed(1)}" class="so-ax so-vert">${v} %</text>`; }
    s += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="so-cadre"/>`;
    return s + "</svg>";
  }
  const legende = (r) => `<p class="so-leg"><span><i style="background:${COUL.soleil}"></i>consommé : solaire</span>${r.inst.batterie ? `<span><i style="background:${COUL.bat}"></i>consommé : batterie</span>` : ""}<span><i style="background:${COUL.reseau}"></i>consommé : réseau</span><span><i class="tr" style="border-color:#e67700"></i>production</span><span><i class="tr" style="border-color:${COUL.conso}"></i>consommation</span>${r.inst.batterie ? `<span><i class="tr pt" style="border-color:${COUL.bat}"></i>charge de la batterie (%)</span>` : ""}</p>`;
  function barres(r) {
    const E = r.E, W = 600, x0 = 150, w = W - x0 - 12;
    const barre = (y, titre, total, parts) => {
      let x = x0, s = `<text x="${x0 - 8}" y="${y + 15}" class="so-bt" text-anchor="end">${titre}</text><text x="${x0 - 8}" y="${y + 28}" class="so-ax" text-anchor="end">${fr(total)} kWh</text>`;
      for (const [v, col, nom] of parts) { const l = total > 1e-9 ? (w * v) / total : 0; if (l > 0.5) { s += `<rect x="${x.toFixed(1)}" y="${y}" width="${l.toFixed(1)}" height="30" fill="${col}" fill-opacity=".75"/>`; if (l > 104) s += `<text x="${(x + l / 2).toFixed(1)}" y="${y + 13}" class="so-bn" text-anchor="middle">${nom}</text><text x="${(x + l / 2).toFixed(1)}" y="${y + 25}" class="so-bv" text-anchor="middle">${fr(v)} kWh · ${fr((100 * v) / total, 0)} %</text>`; } x += l; }
      return s + `<rect x="${x0}" y="${y}" width="${w}" height="30" class="so-cadre"/>`;
    };
    return `<svg viewBox="0 0 ${W} 92" class="so-barres" role="img" aria-label="Où va la production, d'où vient la consommation">
      ${barre(6, "Où va la production", E.prod, [[E.direct, COUL.soleil, "consommée tout de suite"], [E.charge, COUL.bat, "mise en batterie"], [E.inj, COUL.inj, "envoyée au réseau"]])}
      ${barre(52, "D'où vient la consommation", E.conso, [[E.direct, COUL.soleil, "solaire"], [E.dech, COUL.bat, "batterie"], [E.reseau, COUL.reseau, "réseau"]])}
    </svg>`;
  }
  // le schéma unifilaire : panneaux, coffret continu, onduleur hybride, batterie, coffret alternatif, tableau, bâtiment, borne, réseau
  function unifilaire(r) {
    const i = r.inst, d = r.dim, T = (x, y, t, cls, a) => `<text x="${x}" y="${y}" class="${cls || "so-t"}"${a ? ` text-anchor="${a}"` : ""}>${t}</text>`;
    const boite = (x, y, w, h, nom) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="so-bo"/>` + T(x + w / 2, y - 4, nom, "so-tn", "middle");
    const sect = (x, y) => `<path d="M${x - 12} ${y}H${x - 5}M${x + 5} ${y}H${x + 12}M${x - 5} ${y}L${x + 4} ${y - 7}" class="so-f"/>`;
    const disj = (x, y) => sect(x, y) + `<path d="M${x - 8} ${y - 3}l5 5M${x - 3} ${y - 3}l-5 5" class="so-f"/>`;
    const paraf = (x, y) => `<path d="M${x} ${y}V${y + 9}" class="so-f"/><rect x="${x - 5}" y="${y + 9}" width="10" height="13" class="so-f"/><path d="M${x} ${y + 11}v5M${x - 2.5} ${y + 16}L${x} ${y + 20}L${x + 2.5} ${y + 16}" class="so-f"/><path d="M${x} ${y + 22}v5M${x - 6} ${y + 27}h12M${x - 4} ${y + 30}h8M${x - 2} ${y + 33}h4" class="so-terre"/>`;
    let s = `<svg viewBox="-36 -8 716 258" class="so-uni" role="img" aria-label="Schéma unifilaire de l'installation solaire">`;
    // panneaux
    s += `<g class="so-pv"><path d="M14 44l10 -26h52l10 26z"/><path d="M27 31h56M40 18l-8 26M56 18v26M72 18l8 26"/></g>` + T(50, 60, `${i.panneaux} panneaux de ${i.wc} Wc`, "so-t", "middle") + T(50, 72, `${fr(r.kWc)} kWc`, "so-tv", "middle") + T(50, 84, d.chaines ? `${d.chaines} chaîne${d.chaines > 1 ? "s" : ""} de ${d.parChaine} · ${fr(d.uoc, 0)} V à vide` : "", "so-d", "middle");
    s += `<path d="M86 34H128" class="so-cc"/>` + boite(128, 14, 70, 60, "Coffret continu") + sect(150, 34) + paraf(176, 34) + `<path d="M162 34H198M198 34H232" class="so-cc"/>`;
    // onduleur hybride et batterie
    s += boite(232, 10, 80, 50, "Onduleur hybride") + `<path d="M240 52L304 18" class="so-f"/><path d="M246 24h14M246 28h14" class="so-f"/><path d="M284 46q5 -8 10 0t10 0" class="so-f"/>` + T(272, 74, `${fr(i.onduleur)} kVA`, "so-tv", "middle");
    if (i.batterie) s += `<path d="M272 80V112" class="so-cc"/>` + boite(238, 124, 68, 34, "") + `<path d="M252 134v14M258 138v6M270 134v14M276 138v6M288 134v14M294 138v6" class="so-f"/>` + T(272, 172, `Batterie ${fr(i.batterie)} kWh`, "so-t", "middle") + T(272, 184, `de ${fr(r.socMin, 0)} à ${fr(r.socMax, 0)} % dans la journée`, "so-d", "middle");
    // coffret alternatif
    s += `<path d="M312 34H346" class="so-ca"/>` + boite(346, 14, 74, 60, "Coffret alternatif") + disj(370, 34) + paraf(398, 34) + `<path d="M382 34H420M420 34H452" class="so-ca"/>` + T(383, 88, `disjoncteur ${d.calAc} A`, "so-d", "middle") + T(383, 99, `(${fr(d.iAc)} A)`, "so-d", "middle");
    // tableau général
    s += `<path d="M452 14V226" class="so-barre"/>` + T(452, 240, "Tableau général", "so-tn", "middle");
    s += `<path d="M452 34H500" class="so-ca"/>` + disj(512, 34) + `<path d="M524 34H560" class="so-ca"/><circle cx="574" cy="34" r="14" class="so-f"/>` + T(574, 38, "kWh", "so-d", "middle") + `<path d="M588 34H606M606 22v24M612 26v16M618 30v8" class="so-f"/>` + T(574, 62, "compteur et réseau", "so-t", "middle") + T(574, 74, `pointe soutirée : ${fr(r.pointe)} kW`, "so-d", "middle");
    s += `<path d="M452 120H500" class="so-ca"/>` + disj(512, 120) + `<path d="M524 120H556" class="so-ca"/><path d="M556 132v-18l18 -12l18 12v18z" class="so-f"/><path d="M569 132v-10h10v10" class="so-f"/>` + T(574, 148, `Bâtiment : ${fr(i.conso, 0)} kWh par jour`, "so-t", "middle");
    if (i.borne) s += `<path d="M452 196H486" class="so-ca"/>` + disj(498, 196) + `<path d="M510 196H522" class="so-ca"/><path d="M522 196h5l5 -6M536 196h20" class="so-f"/><ellipse cx="531" cy="196" rx="9" ry="5" class="so-ddr"/>` + `<rect x="556" y="178" width="22" height="36" rx="4" class="so-f"/><path d="M562 186h10v8h-10zM578 190q10 2 8 14t-6 10" class="so-f"/>`
      + T(596, 190, `Borne ${fr(i.borne)} kW`, "so-t") + T(596, 202, `${fr(i.recharge, 0)} kWh par jour`, "so-d") + T(512, 216, `${d.calB} A + 30 mA`, "so-d", "middle") + T(512, 227, d.mono ? "monophasé" : "triphasé", "so-d", "middle");
    return s + "</svg>";
  }

  /* ---------- exercices : régler l'installation pour tenir des objectifs ---------- */
  const EXERCICES = [
    { id: "bureaux", niveau: 1, titre: "Les bureaux d'une société à Papeete", resume: "Assez de panneaux pour couvrir la moitié de la consommation, sans batterie.",
      consigne: "La société consomme 80 kWh par jour, surtout en journée. Sans batterie, choisis le nombre de panneaux et l'onduleur pour que le solaire couvre <b>au moins 50 %</b> de la consommation, en gardant <b>au moins 70 %</b> de la production sur place.",
      inst: { panneaux: 8, wc: 425, onduleur: 3, batterie: 0, profil: "bureaux", conso: 80, borne: 0, recharge: 0, debut: 9, meteo: "soleil" }, fixe: ["batterie", "profil", "conso", "borne", "recharge", "debut", "meteo", "wc"],
      objectifs: [["tauxProd", 0.5, "Le solaire couvre au moins 50 % de la consommation"], ["tauxAuto", 0.7, "Au moins 70 % de la production est utilisée sur place"], ["onduleur", 0, "L'onduleur est bien choisi (0,75 à 1,3 fois la puissance crête)"]] },
    { id: "recharge", niveau: 2, titre: "Deux voitures électriques à recharger", resume: "Quand lancer la recharge pour qu'elle se fasse au soleil ?",
      consigne: "Les deux voitures de la société demandent 30 kWh par jour sur une borne de 7,4 kW. Les panneaux sont posés (36 panneaux, 15,3 kWc). Choisis <b>l'heure de début de la recharge</b> (et l'onduleur) pour utiliser sur place <b>au moins 75 %</b> de la production et ne pas tirer plus de <b>6 kW</b> sur le réseau.",
      inst: { panneaux: 36, wc: 425, onduleur: 15, batterie: 0, profil: "bureaux", conso: 60, borne: 7.4, recharge: 30, debut: 17, meteo: "soleil" }, fixe: ["panneaux", "wc", "batterie", "profil", "conso", "borne", "recharge", "meteo"],
      objectifs: [["tauxAuto", 0.75, "Au moins 75 % de la production est utilisée sur place"], ["pointe", 6, "Pas plus de 6 kW tirés sur le réseau"], ["onduleur", 0, "L'onduleur est bien choisi (0,75 à 1,3 fois la puissance crête)"]] },
    { id: "batterie", niveau: 3, titre: "Une maison, le soir", resume: "La maison consomme surtout le soir : quelle batterie pour garder le soleil jusque-là ?",
      consigne: "La maison consomme 22 kWh par jour, surtout le matin et le soir. Choisis les panneaux, l'onduleur et <b>la batterie</b> pour que le solaire couvre <b>au moins 80 %</b> de la consommation, en gardant <b>au moins 60 %</b> de la production sur place, avec la batterie <b>la plus petite possible</b>.",
      inst: { panneaux: 8, wc: 425, onduleur: 3, batterie: 0, profil: "maison", conso: 22, borne: 0, recharge: 0, debut: 9, meteo: "soleil" }, fixe: ["profil", "conso", "borne", "recharge", "debut", "meteo", "wc"],
      objectifs: [["tauxProd", 0.8, "Le solaire couvre au moins 80 % de la consommation"], ["tauxAuto", 0.6, "Au moins 60 % de la production est utilisée sur place"], ["socMin", 20, "La batterie n'est pas plus grosse qu'il ne faut : elle descend à 20 % ou moins"], ["onduleur", 0, "L'onduleur est bien choisi (0,75 à 1,3 fois la puissance crête)"]] }
  ];
  function objectif(r, o) {
    const [k, seuil] = o;
    if (k === "tauxProd") return { ok: r.tauxProd >= seuil - 1e-9, dit: `${fr(100 * r.tauxProd, 0)} %` };
    if (k === "tauxAuto") return { ok: r.kWc > 0 && r.tauxAuto >= seuil - 1e-9, dit: `${fr(100 * r.tauxAuto, 0)} %` };
    if (k === "pointe") return { ok: r.pointe <= seuil + 1e-9, dit: `${fr(r.pointe)} kW` };
    if (k === "socMin") return { ok: r.inst.batterie > 0 && r.socMin <= seuil + 1e-9, dit: r.inst.batterie ? `mini ${fr(r.socMin, 0)} %` : "pas de batterie" };
    if (k === "onduleur") return { ok: r.kWc > 0 && r.dim.rapport >= 0.75 - 1e-9 && r.dim.rapport <= 1.3 + 1e-9, dit: r.kWc ? `${fr(r.dim.rapport, 2)} fois` : "pas de panneaux" };
    return { ok: false, dit: "" };
  }
  const reussi = (x, r) => x.objectifs.every((o) => objectif(r, o).ok);
  const note = (echecs) => Math.max(10, 20 - 2 * (echecs || 0));

  const API = { WC, BATTERIES, ONDULEURS, BORNES, METEO, PROFILS, valider, kWc, soleil, simuler, courbes, legende, barres, unifilaire, EXERCICES, objectif, reussi, note, fr };
  if (typeof module === "object" && module.exports) module.exports = API; else g.SchemasSolaire = API;
})(typeof window !== "undefined" ? window : globalThis);
