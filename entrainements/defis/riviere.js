/* SI Papara — Seconde, défi « information » : surveiller une rivière avec deux cartes micro:bit (22 décembre 2026). Moteur commun : commun.js.
   Une journée de 24 h : une branche passe devant le capteur, une petite averse, puis une grosse pluie. Consommation simplifiée :
   0,02 mAh par mesure envoyée à puissance moyenne, piles de 1 000 mAh. */
(function () {
"use strict";
const { nf, pick } = DEFIS, O = SIP.decor.outils, { P, g, palme, vagues } = O;
const PER = [[1 / 6, "10 s"], [1, "1 min"], [5, "5 min"], [15, "15 min"], [30, "30 min"]], PORTEE = [5, 10, 15, 25, 40, 55, 70], ROUTE = 100, AVANCE = 30, JOURS = 60;
const hh = (t) => { const m = Math.round(t); return `${Math.floor(m / 60) % 24} h ${String(m % 60).padStart(2, "0")}`; }, mn = (x) => (x < 1 ? "moins d'une minute" : nf(x, 0) + " min");
const lisse = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const eau = (m, t) => 20 + 2 * Math.sin(t / 130) + (t > m.t1 && t < m.t1 + 170 ? m.a1 * Math.pow(Math.sin((Math.PI * (t - m.t1)) / 170), 2) : 0) + 96 * lisse((t - m.t2) / 200) - 62 * lisse((t - m.t2 - 270) / 260);
const lu = (m, t) => (t >= m.tb && t < m.tb + 3 ? 88 : eau(m, t));          // ce que voit le capteur : la branche passe devant lui
const deborde = (m) => { for (let t = m.t2; t < 1440; t++) if (eau(m, t) >= ROUTE) return t; return 1440; };
const tirer = () => ({ tb: 15 * pick([10, 12, 14, 16]) - 1, t1: pick([330, 360, 390, 420]), a1: pick([29, 31, 33]), t2: pick([800, 830, 860, 890, 920]), dist: pick([35, 45, 60]), N: 8 * pick([38, 45, 53, 64, 74, 83, 96]) });
function simuler(c, m) {
  const per = PER[c.per][0], A = [], T = []; let n = 0, arme = true; const tD = deborde(m);
  for (let k = 0; k * per < 1440; k++) { const t = k * per, y = lu(m, t); if (per >= 5 || k % Math.round(5 / per) === 0) T.push([t, y]); if (y >= c.seuil) n++; else { n = 0; if (y < c.seuil - 8) arme = true; } if (n >= c.conf && arme) { arme = false; A.push(t); } }
  const portee = PORTEE[c.radio - 1], entendu = portee >= m.dist, vraies = A.filter((t) => t >= m.t2), fausses = A.filter((t) => t < m.t2), avance = vraies.length ? tD - vraies[0] : null, parJour = 1440 / per, mAh = parJour * 0.02 * (0.6 + 0.08 * c.radio) + 0.5;
  return { A, T, tD, portee, entendu, fausses, avance, parJour, jours: 1000 / mAh };
}
const exigences = (m) => [
  { t: `Prévenir ${AVANCE} minutes avant le débordement`, d: "Le temps de mettre la voiture et le chien à l'abri.", ok: (r) => r.entendu && r.avance !== null && r.avance >= AVANCE, v: (r) => (!r.entendu ? "rien entendu à la maison" : r.avance === null ? "aucune alerte" : r.avance <= 0 ? "trop tard" : nf(r.avance, 0) + " min d'avance"), piste: "Un seuil plus bas, ou des mesures plus rapprochées." },
  { t: "Aucune fausse alerte", d: "Une sirène qui sonne pour rien, on finit par la débrancher.", ok: (r) => !r.fausses.length, v: (r) => (r.fausses.length ? `${r.fausses.length} fausse${r.fausses.length > 1 ? "s" : ""}, à ${r.fausses.map(hh).join(" et ")}` : "aucune"), piste: "Une branche ne reste que trois minutes devant le capteur ; une petite averse ne monte pas haut." },
  { t: `Des piles qui tiennent ${JOURS} jours`, d: "Personne ne veut y aller chaque semaine.", ok: (r) => r.jours >= JOURS, v: (r) => (r.jours > 365 ? "plus d'un an" : nf(r.jours, 0) + " jours"), piste: "Chaque mesure envoyée use un peu les piles." },
  { t: `Une radio qui porte à ${m.dist} m`, d: "La maison est à cette distance de la rivière.", ok: (r) => r.entendu, v: (r) => nf(r.portee, 0) + " m de portée", piste: "Augmentez la puissance de la radio." }];

/* ---------- la scène : la rivière en coupe, la carte sur son poteau, la maison ---------- */
const Y0 = 252, YK = 1.12, yEau = (h) => Y0 - h * YK;          // le lit à y = 252 ; 1 cm d'eau = 1,12 unité
const FOND = `<rect width="760" height="300" class="dc-ciel"/>` + P("M0 118L60 84L112 104L190 38L236 78L300 52L372 104L450 66L520 108L620 74L700 110L760 92V200H0Z", "dc-mont1") + P("M0 150L90 126L170 142L262 118L360 144L470 122L590 146L760 128V220H0Z", "dc-mont2");
const microbit = (x, y, ecran) => g(`translate(${x} ${y})`, `<rect width="46" height="36" rx="5" class="dc-encre"/>${[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].map((j) => `<rect x="${12 + i * 5}" y="${6 + j * 5}" width="3" height="3" rx=".6" fill="${ecran && ecran[j][i] === "1" ? "#ff5a4a" : "#5b6f80"}"/>`).join("")).join("")}<path d="M4 33h38" stroke="#f6c453" stroke-width="3" stroke-dasharray="5 2.500"/>`);
const COEUR = ["00000", "00100", "00000", "00100", "00000"].map((x) => x), ALERTE = ["00100", "00100", "00100", "00000", "00100"], CALME = ["00000", "00000", "10001", "01110", "00000"];
function scene(z, me, c, m, r) {
  z.innerHTML = `<svg viewBox="0 0 760 300" class="dc" role="img" aria-label="La rivière en coupe : une carte mesure le niveau de l'eau, une autre reçoit l'alerte dans la maison" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="riv-l"><path d="M196 140H452L424 300H226Z"/></clipPath></defs>${FOND}<rect id="riv-nuit" width="760" height="300" fill="#0b1a2b" opacity="0"/><g id="riv-pl"></g>
    <g clip-path="url(#riv-l)"><rect x="190" y="120" width="270" height="180" fill="#000" opacity=".1"/><g id="riv-e"><rect x="180" y="0" width="290" height="260" class="dc-lagon"/>${P(vagues(5, 180, 470, 44, 4), "dc-vague")}${P(vagues(28, 196, 470, 58, 4), "dc-vague")}</g><g id="riv-b"></g></g>
    <path d="M0 140H196L226 256V300H0Z" class="dc-terre"/><path d="M760 140H452L424 256V300H760Z" class="dc-terre"/><path d="M226 254H424V300H226Z" class="dc-plage"/><path d="M0 140H196M452 140H760" class="dc-gros"/>
    <path d="M452 ${yEau(ROUTE)}H410" stroke="#d8432f" stroke-width="3" stroke-dasharray="7 5"/><path d="M452 140H560V151H456Z" fill="#3b4854"/><path d="M466 145.500H556" stroke="#fff" stroke-width="2" stroke-dasharray="12 9"/><g transform="translate(496 141)"><path d="M-22 -4v-9l8 -1l6 -9h16l8 9l8 2v8Z" class="dc-lagonf dc-tr"/><path d="M-6 -14l4 -6h9l5 6Z" class="dc-blanc"/><circle cx="-12" cy="-3" r="5" class="dc-encre"/><circle cx="13" cy="-3" r="5" class="dc-encre"/></g><path id="riv-d" d="" class="dc-lagon" opacity=".88"/>
    <g><rect x="300" y="${yEau(120)}" width="15" height="${120 * YK + 2}" class="dc-blanc dc-tr"/>${[0, 20, 40, 60, 80, 100, 120].map((h) => `<path d="M300 ${yEau(h)}h8" class="dc-fin"/><text x="296" y="${yEau(h) + 4.5}" text-anchor="end" class="dc-txt df-petit">${h}</text>`).join("")}<path d="M320 ${yEau(c.seuil)}H226" stroke="#ef8a1d" stroke-width="3"/><text x="324" y="${yEau(c.seuil) + 5}" class="dc-txt df-petit">seuil</text></g>
    <path d="M150 140V84H262V108" class="dc-gros"/><path d="M252 108h20v12h-20Z" class="dc-gris dc-tr"/><path d="M262 124v14M262 144v10" stroke="#1f8f9c" stroke-width="2" stroke-dasharray="4 5"/>${palme(56, 142, 66, 12, 1)}<g id="riv-m">${microbit(127, 58, CALME)}</g><g id="riv-o" opacity="0"><path d="M184 60a22 22 0 0 1 0 32M194 50a36 36 0 0 1 0 52M204 40a50 50 0 0 1 0 72" class="dc-onde"/></g>
    <g transform="translate(566 60)"><path d="M0 80V30H92V80Z" class="dc-blanc dc-tr"/><path d="M-12 33L46 -4L104 33Z" class="dc-toit dc-tr"/><rect x="12" y="44" width="20" height="36" class="dc-bois dc-tr"/><rect id="riv-f" x="50" y="42" width="28" height="22" class="dc-soleil dc-tr"/></g><g id="riv-s" opacity="0"><circle cx="612" cy="44" r="8" fill="#d8432f"/><path d="M592 32l-9 -7M632 32l9 -7M612 24v-12" stroke="#d8432f" stroke-width="3" stroke-linecap="round"/></g>${palme(728, 142, 54, -10, 0.95)}
    <path d="M150 168H560" class="dc-cote" opacity=".0"/></svg>`;
  me.innerHTML = `<div class="df-graphe" id="riv-g"></div><p class="df-h" id="riv-h"></p>`; const G = graphe(m, c, r), gz = me.querySelector("#riv-g"); gz.innerHTML = G.svg;
  const q = (s) => z.querySelector(s), nuit = q("#riv-nuit"), pl = q("#riv-pl"), e = q("#riv-e"), b = q("#riv-b"), o = q("#riv-o"), s = q("#riv-s"), f = q("#riv-f"), mb = q("#riv-m"), dbd = q("#riv-d"), h = me.querySelector("#riv-h"); let etat = "";
  const poser = (x) => { const t = Math.min(1439, x * 1440), n = eau(m, t); nuit.setAttribute("opacity", (0.62 * (1 - lisse((t - 300) / 90) + lisse((t - 1080) / 80))).toFixed(2)); e.setAttribute("transform", `translate(0 ${yEau(n).toFixed(1)})`); dbd.setAttribute("d", n > ROUTE ? `M438 140L446 ${yEau(n).toFixed(1)}H${(470 + (n - ROUTE) * 6).toFixed(0)}L${(488 + (n - ROUTE) * 6).toFixed(0)} 140Z` : "");
    const pluie = t > m.t1 && t < m.t1 + 150 ? 1 : t > m.t2 && t < m.t2 + 260 ? 2 : 0; pl.innerHTML = pluie ? P("M60 40a20 20 0 0 1 12 -30a30 30 0 0 1 54 -6a24 24 0 0 1 36 36ZM300 34a18 18 0 0 1 10 -28a28 28 0 0 1 52 -6a22 22 0 0 1 34 34ZM520 40a18 18 0 0 1 10 -28a28 28 0 0 1 50 -6a22 22 0 0 1 34 34Z", "dc-nuage") + `<path d="${Array.from({ length: pluie * 14 }, (_, i) => { const px = (i * 53 + t * 3) % 740, py = 50 + ((i * 37 + t * 9) % 70); return `M${px} ${py}l-5 13`; }).join("")}" class="dc-tuyau" style="stroke-width:2"/>` : "";
    const br = t >= m.tb - 40 && t <= m.tb + 45 ? (t - m.tb + 40) / 85 : null; b.innerHTML = br === null ? "" : g(`translate(${200 + br * 240} ${yEau(n)}) rotate(${-8 + br * 14})`, `<path d="M-26 0H26" stroke="#7a5a3c" stroke-width="8" stroke-linecap="round"/><path d="M4 -3L14 -${br > 0.4 && br < 0.6 ? 62 : 22}M-10 -3L-18 -16" stroke="#7a5a3c" stroke-width="4" stroke-linecap="round"/><path d="M14 -${br > 0.4 && br < 0.6 ? 62 : 22}q12 -4 14 6q-10 2 -14 -6Z" fill="#5b9f3f"/>`);
    if (!r) { h.innerHTML = "Vingt-quatre heures de rivière, avec tes réglages."; return; }
    const al = r.A.find((a) => t >= a && t < a + 90), et = al === undefined ? "calme" : r.entendu ? "alerte" : "muet"; if (et !== etat) { etat = et; mb.innerHTML = microbit(127, 58, et === "calme" ? CALME : ALERTE); o.setAttribute("opacity", et === "calme" ? 0 : 1); s.setAttribute("opacity", et === "alerte" ? 1 : 0); f.setAttribute("class", et === "alerte" ? "df-rouge dc-tr" : "dc-soleil dc-tr"); }
    G.poser(gz, t); h.innerHTML = x >= 1 ? bilan(r, m) : `<b>${hh(t)}</b> · eau à ${nf(n, 0)} cm${n >= ROUTE ? " · <b class=\"ko\">la route est coupée</b>" : et === "alerte" ? " · <b class=\"ko\">alerte</b>" : et === "muet" ? " · alerte envoyée, la maison n'entend rien" : br !== null && br > 0.4 && br < 0.6 ? " · une branche passe devant le capteur" : ""}`; };
  poser(r ? 0 : 0); return r ? poser : null;
}
// la courbe de la journée : le niveau, le seuil, la route, les mesures et les alertes
function graphe(m, c, r) {
  const tel = window.innerWidth < 720, L = tel ? 420 : 760, X = (t) => 40 + (t / 1440) * (L - 58), Y = (h) => 150 - h * 1.12, XF = X(1440); let s = ""; for (let t = 0; t <= 1440; t += 6) s += (t ? "L" : "M") + X(t).toFixed(1) + " " + Y(eau(m, t)).toFixed(1);
  const br = `M${X(m.tb)} ${Y(eau(m, m.tb))}V${Y(88)}h1.500V${Y(eau(m, m.tb))}`;
  const svg = `<svg class="df-fig" viewBox="0 0 ${L} 176" role="img" aria-label="Niveau de l'eau pendant 24 heures"><defs><clipPath id="riv-c"><rect id="riv-cr" x="40" y="0" width="${r ? 0 : L}" height="176"/></clipPath></defs>${[0, 20, 40, 60, 80, 100, 120].map((h) => `<path d="M40 ${Y(h)}H${XF}" class="gr"/>${h % 40 ? "" : `<text x="35" y="${Y(h) + 4.5}" text-anchor="end">${h}</text>`}`).join("")}${(tel ? [0, 6, 12, 18, 24] : [0, 4, 8, 12, 16, 20, 24]).map((k) => `<text x="${X(k * 60)}" y="170" text-anchor="middle">${k} h</text>`).join("")}
    <path d="M40 ${Y(ROUTE)}H${XF}" class="ro"/><text x="${XF - 4}" y="${Y(ROUTE) - 5}" text-anchor="end" class="ro-t">la route</text><path d="M40 ${Y(c.seuil)}H${XF}" class="se"/><text x="${XF - 4}" y="${Y(c.seuil) + 15}" text-anchor="end" class="se-t">seuil ${c.seuil} cm</text>
    <g clip-path="url(#riv-c)">${r ? `<path d="${s}L${XF} 150H40Z" class="ai"/><path d="${s}" class="co"/><path d="${br}" class="bra"/>` : ""}${r && PER[c.per][0] >= 5 ? r.T.map(([t, y]) => `<circle cx="${X(t).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${PER[c.per][0] >= 15 ? 2.6 : 1.5}" class="me"/>`).join("") : ""}${r ? r.A.map((t) => { const f = t < m.t2, x = X(t); return `<path d="M${x} ${Y(118)}V150" class="${f ? "al-f" : "al-v"}"/><circle cx="${x}" cy="${Y(118)}" r="6" class="${f ? "al-f" : "al-v"} pl"/>`; }).join("") : ""}</g></svg>`;
  return { svg, poser: (z, t) => { const k = z.querySelector("#riv-cr"); if (k) k.setAttribute("width", X(t) - 40); } };
}
function reglages(z, c, m) {
  const bt = (k, L) => `<div class="df-op df-txt" role="group">${L.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${c[k] === v}"><b>${t}</b></button>`).join("")}</div>`;
  z.innerHTML = `<h2>Réglez la carte de la rivière</h2><h3><label for="r-s">Le seuil d'alerte</label> <span class="discret">${c.seuil} cm</span></h3><input type="range" id="r-s" data-k="seuil" min="30" max="95" step="5" value="${c.seuil}">
    <h3>Une mesure toutes les…</h3>${bt("per", PER.map((x, i) => [i, x[1]]))}<h3>L'alerte part après…</h3>${bt("conf", [[1, "1 mesure"], [2, "2 mesures de suite"], [3, "3 mesures de suite"]])}
    <h3><label for="r-r">La puissance de la radio</label> <span class="discret">${c.radio} sur 7 : ${PORTEE[c.radio - 1]} m</span></h3><input type="range" id="r-r" data-k="radio" min="1" max="7" step="1" value="${c.radio}">
    <details class="df-prog"><summary>Le programme de la carte, avec vos réglages</summary>${blocs(c)}<p class="df-suite"><button type="button" class="btn sec" data-copie>Copier le programme</button><a href="https://makecode.microbit.org/" target="_blank" rel="noopener">Ouvrir MakeCode</a></p><p class="discret">Dans MakeCode : nouveau projet, puis « JavaScript » en haut, et colle.</p></details>`;
  const d = z.querySelector(".df-prog"); d.open = !!ouvert; d.addEventListener("toggle", () => { ouvert = d.open; });
  z.querySelector("[data-copie]").onclick = (ev) => { const b = ev.currentTarget; try { navigator.clipboard.writeText(code(c)).then(() => { b.textContent = "Programme copié"; }, () => { b.textContent = "Copie impossible ici"; }); } catch (e) { b.textContent = "Copie impossible ici"; } };
}
let ouvert = false;
const ms = (c) => Math.round(PER[c.per][0] * 60000);
const blocs = (c) => `<div class="mc"><div class="b ba">au démarrage<div class="in"><div class="b ra">radio définir groupe <i>7</i></div><div class="b ra">radio définir puissance <i>${c.radio}</i></div></div></div>
  <div class="b ba">toujours<div class="in"><div class="b va">définir <i>eau</i> à <i>capteur P0, en cm</i></div><div class="b lo">si <i>eau ≥ ${c.seuil}</i> alors<div class="in"><div class="b va">modifier <i>suite</i> de <i>1</i></div></div>sinon<div class="in"><div class="b va">définir <i>suite</i> à <i>0</i></div></div></div><div class="b lo">si <i>suite = ${c.conf}</i> alors<div class="in"><div class="b ra">envoyer le nombre <i>eau</i> par radio</div></div></div><div class="b ba">pause (ms) <i>${nf(ms(c), 0)}</i></div></div></div></div>`;
const code = (c) => `// Carte de la rivière : capteur de niveau sur P0 (0 à 1023 pour 0 à 120 cm)
let eau = 0
let suite = 0
radio.setGroup(7)
radio.setTransmitPower(${c.radio})
basic.forever(function () {
    eau = Math.round(Math.map(pins.analogReadPin(AnalogPin.P0), 0, 1023, 0, 120))
    if (eau >= ${c.seuil}) {
        suite += 1
    } else {
        suite = 0
    }
    if (suite == ${c.conf}) {
        radio.sendNumber(eau)
    }
    basic.pause(${ms(c)})
})
// Carte de la maison (dans un autre projet) :
// radio.setGroup(7)
// radio.onReceivedNumber(function (n) { basic.showIcon(IconNames.No); music.playTone(880, 2000) })
`;
const bilan = (r) => (!r.entendu ? "La maison n'a rien entendu : la radio ne porte pas assez loin." : r.avance === null ? "La route est coupée, et la sirène n'a jamais sonné." : r.avance <= 0 ? "La sirène a sonné quand la route était déjà coupée." : `La sirène a sonné ${nf(r.avance, 0)} minutes avant l'eau${r.fausses.length ? ", mais aussi pour rien" : ""}.`);
const resume = (c) => `Seuil à ${c.seuil} cm, une mesure toutes les ${PER[c.per][1]}, alerte après ${c.conf} mesure${c.conf > 1 ? "s de suite" : ""}, radio à ${c.radio} sur 7`;
/* ---------- une autre journée, à lire ---------- */
function autreJour() {
  const X = (h) => 46 + (h - 8) * 64, Y = (n) => 182 - n * 1.3, n = (h) => 22 + 92 * lisse((h - 10) / 3.2) - 40 * lisse((h - 13.2) / 2); let s = ""; for (let h = 8; h <= 14.01; h += 0.1) s += (h > 8 ? "L" : "M") + X(h).toFixed(1) + " " + Y(n(h)).toFixed(1);
  return `<svg class="df-fig" viewBox="0 0 446 218" role="img" aria-label="Niveau de l'eau de 8 h à 14 h : la courbe passe 70 cm vers 11 h 40">${[0, 20, 40, 60, 80, 100, 120].map((k) => `<path d="M46 ${Y(k)}H430" class="gr"/><text x="40" y="${Y(k) + 4.5}" text-anchor="end">${k}</text>`).join("")}${[8, 9, 10, 11, 12, 13, 14].map((h) => `<path d="M${X(h)} ${Y(0)}V${Y(120)}" class="gr"/><text x="${X(h)}" y="202" text-anchor="middle">${h} h</text>`).join("")}<path d="M46 ${Y(70)}H430" class="se"/><path d="${s}" class="co"/><text x="50" y="16">niveau, en cm</text></svg>`;
}
DEFIS.ajouter({
  id: "riviere", titre: "La rivière qui prévient", sujet: "Quand il pleut dans la vallée, l'eau monte vite. Réglez une alerte qui sonne à temps, et jamais pour rien.", decor: "riviere", duree: 10000,
  tirer, exigences, simuler, scene, reglages, resume, bilan, depart: { seuil: 45, per: 0, conf: 1, radio: 3 },
  histoire: (m) => `<p>Quand il pleut fort en haut de la vallée, la rivière peut couper la route en deux heures. La maison est à ${m.dist} m de l'eau : la nuit, personne ne voit rien.</p><p>Une carte <b>micro:bit</b> mesure le niveau au bord de l'eau. Une autre, dans la maison, fait sonner une sirène. <b>À vous de régler l'alerte.</b></p>`,
  comprendre: [
    { id: "ordre", type: "ordre", titre: "Le chemin de l'information", enonce: "Touche les étapes dans l'ordre, de l'eau jusqu'à la sirène.", aide: "Qui mesure, qui décide, qui transmet ?",
      items: [["Le capteur mesure", "acquérir"], ["La carte compare au seuil", "traiter"], ["La radio envoie", "communiquer"], ["La maison reçoit", "acquérir"], ["La sirène sonne", "prévenir"]], dit: "Acquérir, traiter, communiquer : c'est la chaîne d'information. La carte de la maison en a une aussi." },
    { id: "can", type: "nombre", titre: "Du nombre au niveau d'eau", q: (m) => ({ enonce: `Le capteur donne un nombre : <b>0</b> quand il n'y a pas d'eau, <b>1 023</b> pour 120 cm d'eau. La carte lit <b>${m.N}</b>. Quel est le niveau ?`, rep: (m.N * 120) / 1023, tol: 1, unite: "cm", aide: "C'est de la proportionnalité : 1 023 correspond à 120 cm.", aide2: `Calcule ${m.N} × 120, puis divise par 1 023.`, dit: `${m.N} × 120 = ${nf(m.N * 120, 0)}, et ${nf(m.N * 120, 0)} divisé par 1 023 donne ${nf((m.N * 120) / 1023, 1)} cm.` }) },
    { id: "courbe", type: "choix", titre: "Lire la montée des eaux", q: () => ({ fig: autreJour(), enonce: "Un autre jour, le seuil était à 70 cm (trait orange). Vers quelle heure l'eau l'a-t-elle atteint ?", choix: ["11 h 40", "10 h 30", "12 h 40", "13 h 10"], aide: "Cherche où la courbe croise le trait orange, puis descends jusqu'aux heures.", dit: "La courbe croise le seuil un peu avant midi. Elle passe 100 cm moins d'une heure plus tard : voilà le temps qu'on a." }) }],
  liste: (c) => [`Seuil d'alerte : ${c.seuil} cm`, `Une mesure toutes les ${PER[c.per][1]}`, `Alerte après ${c.conf} mesure${c.conf > 1 ? "s de suite" : ""}`, `Radio : puissance ${c.radio} sur 7`],
  phrases: (m, e) => { const r = e.r, a = r.avance === null ? 0 : Math.max(0, r.avance); return [
    { t: "Notre carte fait", u: "mesures par jour", rep: r.parJour, tol: r.parJour * 0.005, aide: "Une journée, c'est 24 × 60 = 1 440 minutes.", dit: `1 440 minutes, une mesure toutes les ${PER[e.c.per][1]} : ${nf(r.parJour, 0)} mesures.` },
    { t: "La sirène sonne", u: "minutes avant le débordement", rep: a, tol: 1.1, aide: "Relis le carnet d'essais. Si elle ne sonne pas à temps, écris 0.", dit: `Le carnet dit ${nf(a, 0)} min.` },
    { t: `On demandait ${AVANCE} minutes : cette exigence est`, choix: ["tenue", "non tenue"], rep: r.entendu && a >= AVANCE ? 0 : 1, aide: "Compare les deux durées. Et la maison a-t-elle entendu ?", dit: `${nf(a, 0)} min ${a >= AVANCE ? "≥" : "<"} ${AVANCE} min${r.entendu ? "" : ", mais la maison n'entend rien"}.` },
    { t: "Les piles tiennent", u: "jours", rep: r.jours, tol: Math.max(1.1, r.jours * 0.02), aide: r.jours > 365 ? "Chaque jour, elles perdent 1 000 divisé par la durée… Ici, plus d'un an : écris 365." : "Relis le carnet d'essais.", dit: `${nf(r.jours, 0)} jours.` }].map((f) => (f.u === "jours" && r.jours > 365 ? Object.assign(f, { t: "Les piles tiennent plus de", rep: 365, tol: 1, dit: "Plus d'un an : 365 jours." }) : f)); },
  cartes: (m, e, S0) => { const r = e.r, n = exigences(m).filter((x) => x.ok(r)).length; return [
    ["Le problème", `La rivière monte vite, et la maison est à ${m.dist} m. Il faut ${AVANCE} minutes pour tout mettre à l'abri.`], ["Notre solution", resume(e.c) + "."],
    ["La preuve", `${bilan(r)} ${r.jours > 365 ? "Les piles tiennent plus d'un an" : `Les piles tiennent ${nf(r.jours, 0)} jours`}. ${n} exigence${n > 1 ? "s" : ""} sur 4.`],
    ["Et ensuite", S0.plus ? S0.plus.replace(/[<>&]/g, "") : "Ce que nous changerions, et pourquoi."]]; }
});
DEFIS.riviere = { simuler, exigences, eau, PER, PORTEE, code };          // pour les vérifications automatiques
})();
