/* SI Papara — Seconde, défi « énergie » : équiper une pirogue solaire (22 décembre 2026). Moteur commun : commun.js.
   Modèle : la moitié de la puissance électrique pousse l'eau ; la résistance de l'eau grandit avec le carré de la vitesse, donc
   la puissance avec son cube. Prix et masses inventés, du bon ordre de grandeur. */
(function () {
"use strict";
const { nf, pick } = DEFIS, O = SIP.decor.outils, { P, g, palme, vagues } = O;
const MOT = [[250, 5, 60000], [500, 9, 90000], [1000, 14, 160000]], BAT = [[320, 4, 35000], [640, 7, 60000], [1280, 12, 95000], [2560, 23, 180000]];   // W ou Wh, kg, francs
const PAN = [100, 3, 15000], REGUL = 10000, VOILE = 0.4, SOLEIL = 0.8;
// trois familles de missions : tranquille, moyenne, pressée ; le bon moteur n'est pas le même. DEFIS.vaa sert à vérifier que chaque tirage a des solutions.
const FAM = [[6.2, 165000, [5, 5.5, 6, 6.5], [20, 30, 40]], [7, 200000, [5, 5.5, 6, 6.5], [20, 30, 40]], [8.3, 300000, [5, 5.5, 6], [20, 30]]];          // vitesse visée, budget, distances, fruits
const fr = (x) => nf(x, 0) + " F", hm = (h) => { const m = Math.round(h * 60); return m < 60 ? m + " min" : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`; };
const tr = (P0, kg) => Math.cbrt((0.5 * P0) / (22 * Math.pow(kg / 180, 0.6)));          // vitesse, en m/s
function simuler(c, m) {
  const [W, k1, f1] = MOT[c.mot], [Wh, k2, f2] = BAT[c.bat], kg = 130 + m.fruits + k1 + k2 + PAN[1] * c.pan, puis = (W * c.reg) / 100, v = tr(puis, kg), D0 = 2 * m.km, sol = PAN[0] * VOILE * c.pan;
  const h = D0 / (v * 3.6), net = puis - sol, kmVide = net > 0 ? (Wh / net) * v * 3.6 : Infinity, panne = kmVide < D0 ? kmVide : null, hm1 = panne ? panne / (v * 3.6) : h;
  const reste = panne ? 0 : Math.min(100, (100 * (Wh - net * h)) / Wh);
  return { W, Wh, puis, v: v * 3.6, sol, kg: k1 + k2 + PAN[1] * c.pan, prix: f1 + f2 + PAN[2] * c.pan + (c.pan ? REGUL : 0), panne, h: panne ? hm1 + (D0 - panne) / 3.5 : h, reste, pris: puis * hm1, recu: sol * hm1, recharge: c.pan ? (Wh * (100 - reste)) / 100 / (PAN[0] * SOLEIL * c.pan) : Infinity };
}
const tirer = () => { const [v0, budget, K, Q] = pick(FAM), km = pick(K); return { km, budget, tmax: Math.round((2 * km * 60) / v0 / 5) * 5, fruits: pick(Q), P: pick([200, 300, 400, 500]), h: pick([1.5, 2, 2.5]) }; };
const exigences = (m) => [
  { t: `Aller et retour en ${hm(m.tmax / 60)} au plus`, d: `Le motu est à ${nf(m.km)} km.`, ok: (r) => !r.panne && r.h * 60 <= m.tmax + 0.5, v: (r) => (r.panne ? "en panne" : hm(r.h)), piste: "Il faut aller plus vite : un moteur plus puissant, ou moins réduit." },
  { t: "Encore 20 % de batterie à l'arrivée", d: "Même si le ciel est voilé.", ok: (r) => r.reste >= 20, v: (r) => (r.panne ? `vide au km ${nf(r.panne)}` : nf(r.reste, 0) + " % restants"), piste: "Une batterie plus grosse, ou un peu moins vite : la puissance baisse beaucoup plus que la vitesse." },
  { t: "Recharge en 5 h de soleil au plus", d: "Pas de prise au bord de l'eau : seulement les panneaux.", ok: (r) => r.recharge <= 5, v: (r) => (r.recharge === Infinity || r.recharge === null ? "pas de recharge" : r.recharge < 0.1 ? "déjà pleine" : hm(r.recharge) + " de soleil"), piste: "Plus de panneaux, ou un trajet qui prend moins d'énergie." },
  { t: `Budget de ${fr(m.budget)}`, d: "Moteur, batterie, panneaux et régulateur.", ok: (r) => r.prix <= m.budget, v: (r) => fr(r.prix), piste: "Quelle pièce est plus grosse qu'il ne faut ?" }];

/* ---------- les dessins ---------- */
const S = (w, h, s, l) => `<svg viewBox="0 0 ${w} ${h}" class="dc" role="img" aria-label="${l}" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
const mini = (t) => `<svg viewBox="0 0 44 34" class="dc df-ic" aria-hidden="true">${t}</svg>`;
const icMot = (i) => mini(g(`translate(22 6) scale(${0.72 + 0.16 * i})`, `<path d="M-9 0h18a3 3 0 0 1 3 3v6h-24v-6a3 3 0 0 1 3 -3Z" class="dc-aile dc-tr"/><path d="M-3 9h6v13h-6Z" class="dc-gris dc-tr"/><path d="M-6 22h12l-3 5h-6Z" class="dc-encre"/><path d="M-6 24c-7 -6 -11 -2 -6 2M-6 25c-7 6 -10 3 -5 -1" class="dc-gros"/>`));
const icBat = (i) => mini(`<rect x="${16 - 3.4 * i}" y="9" width="${12 + 6.8 * i}" height="19" rx="2.500" class="dc-lagonf dc-tr"/><path d="M${19 - 3.4 * i} 9v-4h4v4M${21 + 3.4 * i} 9v-4h4v4" class="dc-gris dc-tr"/><path d="M23.500 13l-5 7h7l-5 6" class="dc-gros" style="stroke:#fff;stroke-width:1.8"/>`);
const pirogue = (c, caisses) => `<path d="M-6 17C20 25 74 25 104 15C80 34 18 34 -6 17Z" class="dc-bois2 dc-tr"/><path d="M22 0L30 18M62 0L66 19" class="dc-gros"/>` +
  `<path d="M-52 -20h12v7h-3v20h-5v-20h-4Z" class="dc-aile dc-tr"/><path d="M-50 9l8 0" class="dc-gros3"/>` +
  `<path d="M-46 -9C-30 1 60 7 108 -12C98 4 74 9 30 9C-6 9 -34 6 -46 -9Z" class="dc-bois dc-tr"/>` +
  `<path d="M-26 -4c0 -12 3 -17 9 -17s9 5 9 15Z" class="dc-soleil dc-tr"/><path d="M-22 -14L-38 -12" class="dc-gros"/><circle cx="-16" cy="-28" r="6.500" fill="#b97f52" class="dc-tr"/><path d="M-25 -30h18l-4 -5h-10Z" class="dc-papier dc-tr"/>` +
  `<rect x="-6" y="-9" width="12" height="7" rx="1.500" class="dc-encre"/>` + (caisses ? `<path d="M92 -9l-14 2.500v-9l14 -2.500Z" class="dc-soleil dc-tr"/><circle cx="82" cy="-18" r="3" fill="#d8432f"/><circle cx="88" cy="-19.500" r="3" fill="#5b9f3f"/>` : "") +
  Array.from({ length: c.pan }, (_, i) => g(`translate(${10 + i * 18} -5)`, `<path d="M0 0L5 -13H21L16 0Z" class="dc-pv"/><path d="M8 0L13 -13M2.500 -6.500H18.500" class="dc-pvl"/>`)).join("");
const FOND = `<rect width="760" height="300" class="dc-ciel"/><circle cx="560" cy="58" r="25" class="dc-astre"/><g opacity=".82"><path d="M470 74a20 20 0 0 1 12 -36a30 30 0 0 1 56 -8a24 24 0 0 1 40 16a16 16 0 0 1 10 28Z" class="dc-nuage"/><path d="M592 96a14 14 0 0 1 8 -26a22 22 0 0 1 42 -4a16 16 0 0 1 22 30Z" class="dc-nuage"/></g>` +
  P("M0 132L38 104L66 116L112 64L146 96L176 78L228 128L272 146L330 169V190H0Z", "dc-mont1") + P("M0 160L50 138L104 150L160 132L214 156L252 169V190H0Z", "dc-mont2") + `<rect y="168" width="760" height="132" class="dc-lagon"/><rect y="232" width="760" height="68" class="dc-large" opacity=".34"/>` +
  `<path d="M0 162C40 156 92 164 128 178C96 186 40 190 0 190Z" class="dc-plage"/>` + `<path d="M612 182C634 164 706 160 760 168V196C700 200 640 196 612 182Z" class="dc-plage"/>` + palme(664, 174, 62, 14, 1) + palme(706, 176, 50, -12, 1) + palme(26, 168, 46, 10, 0.9) +
  P(vagues(206, 150, 610, 62, 4) + vagues(250, 20, 750, 74, 5) + vagues(282, 60, 730, 84, 5), "dc-vague");
const XA = 118, XB = 566;
function scene(z, me, c, m, r) {
  const km = (x) => XA + ((XB - XA) * x) / m.km, W = MOT[c.mot][0], puis = (W * c.reg) / 100;
  z.innerHTML = S(760, 300, FOND + `<g class="df-ech"><path d="M${XA} 272H${XB}" class="dc-cote"/>${Array.from({ length: Math.floor(m.km) + 1 }, (_, i) => `<path d="M${km(i).toFixed(0)} 267v10" class="dc-cote"/><text x="${km(i).toFixed(0)}" y="292" class="dc-txt" text-anchor="middle">${i}${i === Math.floor(m.km) ? " km" : ""}</text>`).join("")}</g><g id="va-t"></g><g id="va"></g>`, "Une pirogue solaire sur le lagon, entre la plage et le motu");
  me.innerHTML = `<div class="df-m"><span>Batterie</span><i class="df-jauge"><b id="m-b"></b><u></u></i><strong id="m-bt"></strong></div><div class="df-m"><span>Moteur</span><i><b id="m-w" class="r" style="width:${puis / 10}%"></b></i><strong>${nf(puis, 0)} W</strong></div><div class="df-m"><span>Panneaux</span><i><b class="v" style="width:${(PAN[0] * VOILE * c.pan) / 10}%"></b></i><strong>${nf(PAN[0] * VOILE * c.pan, 0)} W</strong></div><p class="df-h" id="m-h"></p>`;
  const va = z.querySelector("#va"), tr0 = z.querySelector("#va-t"), jb = me.querySelector("#m-b"), jt = me.querySelector("#m-bt"), hh = me.querySelector("#m-h"), aller = pirogue(c, true), retour = pirogue(c, false); let sens = 0;
  const poser = (x) => { const D0 = 2 * m.km; let s = x * D0, vide = false, pct = 100;
    if (r) { const tp = r.panne ? r.panne / r.v : r.h, t = x * r.h; if (r.panne && t > tp) { s = Math.min(D0, r.panne + (t - tp) * 3.5); vide = true; } else s = Math.min(D0, t * r.v); pct = vide ? 0 : Math.max(0, Math.min(100, 100 - ((r.puis - r.sol) * Math.min(t, tp) * 100) / r.Wh)); hh.innerHTML = x >= 1 ? bilan(r) : `<b>${hm(t)}</b> · ${nf(s)} km${vide ? " · batterie vide, on pagaie" : s < m.km ? " · vers le motu" : " · retour, à vide"}`; } else hh.innerHTML = `Prête à partir : ${nf(D0)} km aller et retour, avec ${m.fruits} kg de fruits.`;
    const va1 = s < m.km ? 1 : -1, X = km(s < m.km ? s : D0 - s); if (va1 !== sens) { va.innerHTML = `<g>${va1 > 0 ? aller : retour}</g>`; sens = va1; } const ondul = r && x < 1 ? Math.sin(x * 60) * 1.6 : 0;
    va.setAttribute("transform", `translate(${X.toFixed(1)} ${(206 + ondul).toFixed(1)}) scale(${va1 * 0.92} .92)`); tr0.innerHTML = r && x > 0 && x < 1 && !vide ? `<path d="M${X - va1 * 48} 214q${-va1 * 16} -5 ${-va1 * 32} 0t${-va1 * 32} 0M${X - va1 * 50} 222q${-va1 * 12} -4 ${-va1 * 24} 0" class="dc-recif"/>` : "";
    jb.style.width = pct + "%"; jb.className = pct < 20 ? "r" : "v"; jt.textContent = nf(pct, 0) + " %"; };
  poser(r ? 0 : 0); return r ? poser : null;
}
function reglages(z, c, m) {
  const r = simuler(c, m), bt = (k, L, ic, u) => `<div class="df-op" role="group">${L.map((x, i) => `<button type="button" data-k="${k}" data-v="${i}" aria-pressed="${c[k] === i}">${ic(i)}<b>${nf(x[0], 0)} ${u}</b><small>${x[1]} kg<br>${fr(x[2])}</small></button>`).join("")}</div>`;
  z.innerHTML = `<h2>Équipez la pirogue</h2><h3>Le moteur</h3>${bt("mot", MOT, icMot, "W")}<h3>La batterie</h3>${bt("bat", BAT, icBat, "Wh")}
    <h3>Les panneaux <span class="discret">100 W, 3 kg, ${fr(PAN[2])} chacun</span></h3><div class="df-op df-pan" role="group">${[0, 1, 2, 3, 4].map((i) => `<button type="button" data-k="pan" data-v="${i}" aria-pressed="${c.pan === i}" aria-label="${i} panneau${i > 1 ? "x" : ""}"><b>${i}</b></button>`).join("")}</div>
    <h3><label for="r-reg">La poignée des gaz</label> <span class="discret">${c.reg} % : ${nf(r.puis, 0)} W</span></h3><input type="range" id="r-reg" data-k="reg" min="40" max="100" step="5" value="${c.reg}">
    <p class="df-prix ${r.prix > m.budget ? "ko" : ""}"><span>Prix</span><i><b style="width:${Math.min(100, (r.prix / m.budget) * 100)}%"></b></i><strong>${fr(r.prix)}</strong><small>sur ${fr(m.budget)}</small></p>`;
}
/* ---------- la courbe puissance / vitesse ---------- */
const PV = (v) => 2 * 22 * Math.pow(v / 3.6, 3);
function courbe() {
  const X = (v) => 52 + v * 36, Y = (p) => 196 - p * 0.17; let s = ""; for (let v = 0; v <= 10.1; v += 0.25) s += (v ? "L" : "M") + X(v).toFixed(1) + " " + Y(PV(v)).toFixed(1);
  return `<svg class="df-fig" viewBox="0 0 440 236" role="img" aria-label="Puissance demandée selon la vitesse : 200 W à 6 km/h, 480 W à 8 km/h, 940 W à 10 km/h">${[0, 200, 400, 600, 800, 1000].map((p) => `<path d="M52 ${Y(p)}H424" class="gr"/><text x="46" y="${Y(p) + 4.5}" text-anchor="end">${p}</text>`).join("")}${[0, 2, 4, 6, 8, 10].map((v) => `<path d="M${X(v)} 196v5" class="ax"/><text x="${X(v)}" y="215" text-anchor="middle">${v}</text>`).join("")}<path d="M52 20V196H430" class="ax"/><path d="${s}" class="co"/><text x="428" y="232" text-anchor="end">vitesse, en km/h</text><text x="58" y="16">puissance, en W</text></svg>`;
}
const bilan = (r) => (r.panne ? `<b>Batterie vide au bout de ${nf(r.panne)} km</b> : il a fallu pagayer.` : `<b>Rentrée en ${hm(r.h)}</b>, à ${nf(r.v)} km/h, avec ${nf(r.reste, 0)} % de batterie.`);
const resume = (c) => `Moteur de ${nf(MOT[c.mot][0], 0)} W à ${c.reg} %, batterie de ${nf(BAT[c.bat][0], 0)} Wh, ${c.pan ? c.pan + (c.pan > 1 ? " panneaux" : " panneau") : "aucun panneau"}`;

DEFIS.ajouter({
  id: "vaa", titre: "La pirogue solaire", sujet: "Un moteur, une batterie, des panneaux : lesquels, pour livrer des fruits au motu et revenir ?", decor: "pirogue", duree: 7000,
  tirer, exigences, simuler, scene, reglages, resume, depart: { mot: 2, bat: 0, pan: 1, reg: 100 },
  histoire: (m) => `<p>Chaque semaine, une famille livre ${m.fruits} kg de fruits sur le motu, à ${nf(m.km)} km de la plage. Elle ne veut plus acheter d'essence.</p><p>À vous d'équiper sa pirogue : <b>un moteur électrique, une batterie et des panneaux solaires</b>.</p>`,
  comprendre: [
    { id: "ordre", type: "ordre", titre: "Le chemin de l'énergie", enonce: "Touche les éléments dans l'ordre où passe l'énergie, du soleil jusqu'à l'eau.", aide: "Où l'énergie est-elle captée, stockée, puis distribuée ?",
      items: [["Panneau solaire", "capte la lumière"], ["Régulateur", "protège la batterie"], ["Batterie", "stocke l'énergie"], ["Variateur", "dose, avec la poignée"], ["Moteur", "fait tourner"], ["Hélice", "pousse l'eau"]], dit: "Capter, stocker, distribuer, convertir, transmettre : c'est la chaîne d'énergie." },
    { id: "energie", type: "nombre", titre: "Puissance et énergie", q: (m) => ({ enonce: `Un moteur prend <b>${m.P} W</b> pendant <b>${nf(m.h)} h</b>. Quelle énergie a-t-il prise à la batterie ?`, rep: m.P * m.h, tol: 0.5, unite: "Wh", aide: "L'énergie en Wh, c'est la puissance en W multipliée par la durée en h.", aide2: `Calcule ${m.P} × ${nf(m.h)}.`, dit: `E = P × t = ${m.P} × ${nf(m.h)} = ${nf(m.P * m.h, 0)} Wh.` }) },
    { id: "courbe", type: "choix", titre: "Aller vite coûte cher", q: () => ({ fig: courbe(), enonce: "Pour passer de 6 à 8 km/h, la puissance demandée…", choix: ["passe de 200 à 480 W", "passe de 200 à 270 W", "passe de 480 à 940 W", "reste à peu près la même"], aide: "Pars de 6 sur l'axe du bas, monte jusqu'à la courbe, puis lis à gauche. Recommence à 8.", dit: "Un tiers de vitesse en plus, et plus du double de puissance. Ralentir un peu économise beaucoup de batterie." }) }],
  liste: (c) => [`Moteur : ${nf(MOT[c.mot][0], 0)} W, réglé à ${c.reg} %`, `Batterie : ${nf(BAT[c.bat][0], 0)} Wh`, `Panneaux : ${c.pan} × 100 W`],
  phrases: (m, e) => { const r = e.r, h = r.panne ? r.panne / r.v : r.h; return [
    { t: "Avec ce réglage, le moteur prend", u: "W", rep: r.puis, tol: 1, aide: `C'est ${e.c.reg} % de ${nf(r.W, 0)} W.`, dit: `${nf(r.W, 0)} × ${nf(e.c.reg / 100, 2)} = ${nf(r.puis, 0)} W.` },
    { t: `Il tourne ${hm(h)}, soit ${nf(h, 2)} h : il prend`, u: "Wh", rep: r.puis * h, tol: Math.max(4, r.puis * h * 0.03), aide: "Puissance en W multipliée par durée en h.", dit: `${nf(r.puis, 0)} × ${nf(h, 2)} = ${nf(r.puis * h, 0)} Wh.` },
    { t: "À l'arrivée, il reste", u: "% de batterie", rep: r.reste, tol: 1.1, aide: "Relis le carnet d'essais.", dit: `Le carnet dit ${nf(r.reste, 0)} %.` },
    { t: "On demandait au moins 20 % : cette exigence est", choix: ["tenue", "non tenue"], rep: r.reste >= 20 ? 0 : 1, aide: "Compare les deux nombres.", dit: `${nf(r.reste, 0)} % ${r.reste >= 20 ? "≥" : "<"} 20 %.` }]; },
  cartes: (m, e, S0) => { const r = e.r, n = exigences(m).filter((x) => x.ok(r)).length; return [
    ["Le problème", `Livrer ${m.fruits} kg de fruits à ${nf(m.km)} km et revenir, sans essence, avec ${fr(m.budget)}.`], ["Notre solution", resume(e.c) + "."],
    ["La preuve", r.panne ? `Notre meilleur essai tombe en panne au bout de ${nf(r.panne)} km.` : `Aller et retour en ${hm(r.h)}, ${nf(r.reste, 0)} % de batterie à l'arrivée${r.recharge === Infinity ? "" : `, ${hm(r.recharge)} de soleil pour recharger`}. ${n} exigence${n > 1 ? "s" : ""} sur 4.`],
    ["Et ensuite", S0.plus ? S0.plus.replace(/[<>&]/g, "") : "Ce que nous changerions, et pourquoi."]]; }
});
DEFIS.vaa = { simuler, exigences, MOT, BAT, FAM };          // pour les vérifications automatiques
})();
