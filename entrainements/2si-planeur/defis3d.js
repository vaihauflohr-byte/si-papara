/* Projet planeur, Seconde SI : les cinq défis de l'atelier 3D, en images (29 novembre : « rends le défi plus addictif, plus
   instructif et pédagogique, en rajoutant des images et en améliorant l'atelier »).
   Ce fichier dessine : la piste des cinq défis (une vignette chacun), la carte du défi choisi (la pièce avant → après, en vue
   isométrique comme dans l'atelier ; les étapes, avec les icônes des boutons ; ce qu'on apprend ; le lien avec le planeur), le
   dessin « à obtenir » posé dans un coin de la vue 3D, et le message qui fête un défi réussi.
   Il ne sait rien de la pièce de l'élève : cao.js lui donne l'état (défi en cours, défis faits, étoiles, temps) et garde le
   guidage pas à pas (guide). Les étoiles : ★ réussi avec le guide, ★★ réussi sans aide, ★★★ sans aide et dans le temps (T3).
   Elles ne changent pas les points du projet. window.PlaneurDefis = { DEFIS, T3, temps, etoiles, rendre, mini, fete }. */
(function (g) {
  "use strict";
  const C30 = Math.cos(Math.PI / 6), n1 = (x) => Math.round(x * 10) / 10;
  const frn = (x, d) => Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const temps = (s) => { s = Math.max(0, Math.round(s)); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + String(s % 60).padStart(2, "0") + " s"; };
  const T3 = { 1: 90, 2: 75, 3: 75, 4: 40, 5: 150 };          // ★★★ : sans aide, en moins de T3 secondes
  const etoiles = (k) => `<span class="dj-et" role="img" aria-label="${k} étoile${k > 1 ? "s" : ""} sur 3">${[1, 2, 3].map((i) => `<i class="${i <= k ? "on" : ""}">★</i>`).join("")}</span>`;

  const DEFIS = {
    1: { nom: "La plaque", but: "Une plaque de 60 × 20 mm, épaisse de 5 mm.", vol: 6, appr: "Toute pièce commence pareil : une esquisse cotée, puis une extrusion.", planeur: "Le fuselage, l'aile et le stabilisateur de ton planeur sont faits comme ça.",
      pas: [["esq", "<b>Esquisse</b>, puis le plan « Face »"], ["rect", "<b>Rectangle</b>, en partant de l'origine"], ["cote", "<b>Cote</b> : 60 mm et 20 mm. Les traits passent du bleu au noir"], ["ok", "<b>Valider</b> l'esquisse"], ["ext", "<b>Extruder</b> : Nouveau, 5 mm"]] },
    2: { nom: "Le nez en biseau", but: "Un coin de la plaque coupé en biais : 12 mm d'un côté, 8 mm de l'autre.", vol: 5.76, appr: "On ne refait pas la pièce : on modifie son esquisse, et la pièce en 3D suit toute seule.", planeur: "Le nez de ton fuselage peut être coupé en biseau de la même façon.",
      pas: [["esq", "Rouvre <b>Esquisse 1</b>, dans l'arbre"], ["sel", "<b>Double-clique</b> le trait du haut : un point s'ajoute"], ["xy", "Ce point : <b>X = 12</b>, Y = 20"], ["xy", "Le coin d'à côté : X = 0, <b>Y = 12</b>"], ["ok", "<b>Valider</b> : la pièce est mise à jour"]] },
    3: { nom: "Le trou", but: "Un trou de 4 mm de diamètre, qui traverse la plaque.", vol: 5.7, appr: "Extruder peut aussi enlever de la matière : c'est comme ça qu'on perce un trou.", planeur: "Le trou du lest, dans ton fuselage, se perce ainsi.",
      pas: [["esq", "<b>Esquisse</b>, sur la face avant de la pièce"], ["cercle", "<b>Cercle</b>, au milieu de la plaque"], ["cote", "Son diamètre : <b>4 mm</b>"], ["ok", "<b>Valider</b>"], ["ext", "<b>Extruder</b> : Supprimer, « À travers tout »"]] },
    4: { nom: "Le coin arrondi", but: "Un coin de la plaque arrondi, avec un rayon de 5 mm.", vol: null, appr: "Un congé arrondit un coin : la pièce casse moins, et elle ne blesse pas.", planeur: "Arrondis les coins de ton aile : elle tiendra mieux aux atterrissages.",
      pas: [["esq", "Rouvre <b>Esquisse 1</b>, dans l'arbre"], ["conge", "<b>Congé</b>, puis le coin en haut à droite"], ["r", "Son rayon : <b>5 mm</b>"], ["ok", "<b>Valider</b> : le volume baisse un peu"]] },
    5: { nom: "Tout en noir", but: "Plus aucun trait bleu : tes deux esquisses sont entièrement définies.", vol: null, appr: "Un trait noir est fixé par ses cotes et ses contraintes : il ne bouge plus par accident. C'est ce qu'on te demandera dans Onshape.", planeur: "Une esquisse toute noire se modifie sans surprise, quand tu amélioreras ta version 2.",
      pas: [["esq", "Rouvre <b>Esquisse 1</b> : elle a encore du bleu"], ["h", "<b>Horizontal</b> sur le trait du haut (dans «&nbsp;Plus&nbsp;d'outils&nbsp;»)"], ["cote", "<b>Cote</b> : le trait du haut, puis le petit côté"], ["esq", "Rouvre <b>Esquisse 2</b>, celle du trou"], ["cote", "<b>Cote</b> : le centre du trou, puis l'origine. Deux fois : <b>30</b> en largeur, <b>10</b> en hauteur"], ["ok", "<b>Valider</b> : tout est noir"]] },
    6: { nom: "Bonus", titre: "Comme dans un vrai logiciel de CAO", but: "Des coins arrondis d'un seul coup, et trois trous au lieu d'un.", vol: null, appr: "Les fonctions 3D vont plus vite que l'esquisse : un congé sur plusieurs coins, un trou répété.", planeur: "Pas de points ici : c'est pour aller plus loin.",
      pas: [["conge3", "<b>Congé</b>, dans la barre de la pièce : des coins de la plaque (en pointillés bleus), 3 mm, ✓"], ["rep", "<b>Répétition</b> : coche l'extrusion du trou, 3 trous, écart 10 mm, ✓"]] },
  };
  const ALT = {
    1: "Avant : le plan de face, vide. Après : une plaque de 60 par 20 millimètres, épaisse de 5.",
    2: "Avant : la plaque. Après : la même plaque, un coin coupé en biais, 12 millimètres d'un côté et 8 de l'autre.",
    3: "Avant : la plaque au coin coupé. Après : la même, percée d'un trou de 4 millimètres.",
    4: "Avant : la plaque percée. Après : la même, avec un coin arrondi de rayon 5 millimètres.",
    5: "Avant : l'esquisse en bleu, avec deux cotes seulement. Après : l'esquisse toute noire, chaque trait fixé par une cote.",
    6: "Avant : la plaque des cinq défis. Après : la même, avec d'autres coins arrondis et trois trous alignés." };

  /* ---------- les pièces, défi après défi (millimètres ; plan de face : x vers la droite, y vers le haut) ---------- */
  const RECT = [[0, 0], [60, 0], [60, 20], [0, 20]], BIS = [[0, 0], [60, 0], [60, 20], [12, 20], [0, 12]];
  function arrondir(P, xy, r) {                // le coin posé en xy devient un arc de rayon r
    const n = P.length, i = P.findIndex((q) => Math.abs(q[0] - xy[0]) < 1e-6 && Math.abs(q[1] - xy[1]) < 1e-6); if (i < 0) return P;
    const p = P[i], a = P[(i - 1 + n) % n], b = P[(i + 1) % n], un = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
    const u = un([a[0] - p[0], a[1] - p[1]]), v = un([b[0] - p[0], b[1] - p[1]]), th = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))), t = r / Math.tan(th / 2), bis = un([u[0] + v[0], u[1] + v[1]]), h = r / Math.sin(th / 2);
    const O = [p[0] + bis[0] * h, p[1] + bis[1] * h], T1 = [p[0] + u[0] * t, p[1] + u[1] * t], T2 = [p[0] + v[0] * t, p[1] + v[1] * t], a1 = Math.atan2(T1[1] - O[1], T1[0] - O[0]); let da = Math.atan2(T2[1] - O[1], T2[0] - O[0]) - a1;
    while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const arc = []; for (let k = 0; k <= 8; k++) arc.push([O[0] + r * Math.cos(a1 + (da * k) / 8), O[1] + r * Math.sin(a1 + (da * k) / 8)]);
    return P.slice(0, i).concat(arc, P.slice(i + 1));
  }
  const R5 = arrondir(BIS, [60, 20], 5), BON = arrondir(arrondir(R5, [60, 0], 3), [0, 0], 3), TROU = [[30, 10, 2]];          // le coin arrondi du défi 4 : en haut à droite, celui qu'on voit le mieux
  const PIECE = { 1: [RECT, []], 2: [BIS, []], 3: [BIS, TROU], 4: [R5, TROU], 6: [BON, [[20, 10, 2], [30, 10, 2], [40, 10, 2]]] };

  /* ---------- le dessin : la vue isométrique de l'atelier (x vers la droite et le bas, y vers le haut, z vers nous) ---------- */
  const proj = (ox, oy, k) => (x, y, z) => [n1(ox + (x - z) * C30 * k), n1(oy + (-y + (x + z) * 0.5) * k)];
  const pts = (L) => L.map((q) => q.join(",")).join(" ");
  function solide(pr, P, T, d) {               // une plaque extrudée : les faces de côté qu'on voit, puis la face avant, puis les trous
    const n = P.length, F = []; let s = "";
    for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], nx = b[1] - a[1], ny = a[0] - b[0], L = Math.hypot(nx, ny); if (L < 1e-9 || (nx + ny) / L <= 0.01) continue; F.push({ a, b, nx: nx / L, ny: ny / L, z: a[0] + b[0] + a[1] + b[1] }); }
    F.sort((u, v) => u.z - v.z);
    F.forEach((f) => { const petit = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]) < 2.4, A = pr(f.a[0], f.a[1], 0), B = pr(f.b[0], f.b[1], 0);          // les petites facettes d'un arrondi : sans trait entre elles, seulement le bord du fond
      s += `<polygon class="${f.ny > 0.92 ? "dj-h" : f.nx > 0.92 ? "dj-d" : f.ny > f.nx ? "dj-b1" : "dj-b2"}${petit ? " dj-lisse" : ""}" points="${pts([A, B, pr(f.b[0], f.b[1], d), pr(f.a[0], f.a[1], d)])}"/>` + (petit ? `<path class="dj-bord" d="M${A.join(" ")}L${B.join(" ")}"/>` : ""); });
    s += `<polygon class="dj-f" points="${pts(P.map((q) => pr(q[0], q[1], d)))}"/>`;
    (T || []).forEach((t) => { s += `<polygon class="dj-t" points="${pts(rond(pr, t, d))}"/>`; });
    return s;
  }
  const rond = (pr, t, z) => { const E = []; for (let k = 0; k < 28; k++) { const a = (k / 28) * 2 * Math.PI; E.push(pr(t[0] + t[2] * Math.cos(a), t[1] + t[2] * Math.sin(a), z)); } return E; };
  const txt = (p, t, o) => { o = o || {}; return `<text x="${n1(p[0] + (o.dx || 0))}" y="${n1(p[1] + (o.dy || 0))}" class="dj-x${o.c ? " " + o.c : ""}" text-anchor="${o.a || "middle"}">${t}</text>`; };
  function cote(a, b, t, dx, dy, c) {          // une cote : deux traits d'attache, le trait de cote, sa valeur
    const a2 = [a[0] + dx, a[1] + dy], b2 = [b[0] + dx, b[1] + dy], L = Math.hypot(dx, dy) || 1, m = [(a2[0] + b2[0]) / 2 + (dx / L) * 9, (a2[1] + b2[1]) / 2 + (dy / L) * 9 + 4];
    const D = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) || 1, ux = (b2[0] - a2[0]) / D, uy = (b2[1] - a2[1]) / D, at = (p, k) => `M${n1(p[0] + dx * 0.3)} ${n1(p[1] + dy * 0.3)}L${n1(p[0] + dx * 1.25)} ${n1(p[1] + dy * 1.25)}`;
    const pointe = (p, s2) => `<path class="dj-cp${c ? " " + c : ""}" d="M${n1(p[0])} ${n1(p[1])}L${n1(p[0] + s2 * (ux * 6 - uy * 2.4))} ${n1(p[1] + s2 * (uy * 6 + ux * 2.4))}L${n1(p[0] + s2 * (ux * 6 + uy * 2.4))} ${n1(p[1] + s2 * (uy * 6 - ux * 2.4))}Z"/>`;
    return `<path class="dj-c${c ? " " + c : ""}" d="${at(a)}${at(b)}M${n1(a2[0])} ${n1(a2[1])}L${n1(b2[0])} ${n1(b2[1])}"/>` + (D > 22 ? pointe(a2, 1) + pointe(b2, -1) : "") + txt(m, t, { c });
  }
  function scene(n, pr, cotes) {               // la pièce du défi n (0 : rien encore), avec ou sans ses cotes
    if (!n) return `<polygon class="dj-plan" points="${pts([pr(0, 0, 0), pr(64, 0, 0), pr(64, 24, 0), pr(0, 24, 0)])}"/><circle class="dj-o" cx="${pr(0, 0, 0)[0]}" cy="${pr(0, 0, 0)[1]}" r="3.6"/>` + txt(pr(0, 0, 0), "origine", { dx: -2, dy: 17, a: "middle", c: "pt" }) + txt(pr(32, 13, 0), "plan « Face »", { dy: 4, c: "pt" });
    const P = PIECE[n][0], T = PIECE[n][1]; let s = solide(pr, P, T, 5); if (!cotes) return s;
    if (n === 1) s += cote(pr(0, 0, 5), pr(60, 0, 5), "60", -7, 12) + cote(pr(0, 0, 5), pr(0, 20, 5), "20", -13, -1) + cote(pr(60, 0, 0), pr(60, 0, 5), "5", 7, 12);
    if (n === 2) s += `<polygon class="dj-af" points="${pts([pr(12, 20, 0), pr(0, 12, 0), pr(0, 12, 5), pr(12, 20, 5)])}"/><path class="dj-fa" d="M${pr(12, 20, 5).join(" ")}L${pr(0, 20, 5).join(" ")}L${pr(0, 12, 5).join(" ")}"/>` + txt(pr(6, 20, 5), "12", { dx: -1, dy: -8, c: "ac" }) + txt(pr(0, 16, 5), "8", { dx: -11, dy: 3, c: "ac" });
    if (n === 3) { const c = pr(30, 10, 5), f = pr(30, -1, 5); s += `<polygon class="dj-ar" points="${pts(rond(pr, [30, 10, 3.1], 5))}"/><path class="dj-c ac" d="M${c[0]} ${n1(c[1] + 8)}L${f[0] - 9} ${f[1] + 21}"/>` + txt(f, "Ø 4", { dx: -14, dy: 35, c: "ac" }); }
    if (n === 4) { const A = P.filter((q) => q[0] > 54.99 && q[1] > 14.99); s += `<path class="dj-aa" d="M${A.map((q) => pr(q[0], q[1], 5).join(" ")).join("L")}"/>` + txt(pr(60, 20, 0), "R 5", { dx: 4, dy: -9, c: "ac" }); }
    if (n === 6) s += txt(pr(30, 0, 5), "3 trous", { dx: -22, dy: 24, c: "ac" }) + txt(pr(60, 0, 5), "R 3", { dx: 4, dy: 22, c: "ac" });
    return s;
  }
  const fleche = (x, y) => `<g class="dj-fl"><path d="M${x} ${y}h30"/><path class="p" d="M${x + 38} ${y}l-10 -6v12z"/></g>`;
  /* le défi 5 se joue dans l'esquisse : elle se dessine de face, en bleu (ça peut bouger) puis en noir (tout est fixé) */
  function esquisse5(ox, oy, k, noir) {
    const p = (x, y) => [n1(ox + x * k), n1(oy - y * k)], c = noir ? "n" : "b";
    const PT = BIS.filter((q) => !(q[0] === 60 && q[1] === 20)), nr = (q) => noir || (q[0] === 60 && q[1] === 0);          // l'origine et le coin coté sont déjà noirs
    let s = `<polygon class="dj-e ${c}" points="${pts(R5.map((q) => p(q[0], q[1])))}"/><circle class="dj-e ${c}" cx="${p(30, 10)[0]}" cy="${p(30, 10)[1]}" r="${n1(2 * k)}"/>` + PT.map((q) => `<circle class="dj-ep ${nr(q) ? "n" : "b"}" cx="${p(q[0], q[1])[0]}" cy="${p(q[0], q[1])[1]}" r="2.6"/>`).join("") + `<circle class="dj-o" cx="${p(0, 0)[0]}" cy="${p(0, 0)[1]}" r="3.6"/>`;
    s += cote(p(0, 0), p(60, 0), "60", 0, 14) + cote(p(60, 0), p(60, 20), "20", 14, 0);
    if (noir) s += cote(p(12, 20), p(60, 20), "48", 0, -12) + cote(p(0, 0), p(0, 12), "12", -13, 0) + `<path class="dj-c pt" d="M${p(0, 10).join(" ")}L${p(28, 10).join(" ")}M${p(30, 0).join(" ")}L${p(30, 8).join(" ")}"/>` + txt(p(14, 10), "30", { dy: -4, c: "pt" }) + txt(p(30, 4), "10", { dx: 11, dy: 4, c: "pt" }) + txt(p(30, 10), "Ø 4", { dx: 24, dy: -8, c: "pt" });
    return s;
  }
  function duo(n) {                            // avant → après
    if (n === 5) return `<svg class="dj-svg" viewBox="0 0 500 172" role="img" aria-label="${ALT[5]}">${esquisse5(22, 104, 2.5, false)}${fleche(214, 78)}${esquisse5(296, 104, 2.5, true)}${txt([97, 162], "bleu : ça peut encore bouger", { c: "lg bl" })}${txt([371, 162], "noir : tout est fixé", { c: "lg" })}</svg>`;
    const k = 3.05, av = n === 6 ? 4 : n - 1;
    return `<svg class="dj-svg" viewBox="0 0 500 212" role="img" aria-label="${ALT[n]}"><g class="dj-av">${scene(av, proj(46, 84, k), false)}</g>${fleche(226, 104)}${scene(n, proj(306, 84, k), true)}${txt([120, 207], "avant", { c: "lg" })}${txt([386, 207], "après", { c: "lg" })}</svg>`;
  }
  const apres = (n) => (n === 5 ? `<svg class="dj-svg" viewBox="0 0 230 134" role="img" aria-label="À obtenir : l'esquisse toute noire, chaque trait fixé par une cote">${esquisse5(36, 96, 2.6, true)}</svg>` : `<svg class="dj-svg" viewBox="-6 0 240 206" role="img" aria-label="À obtenir. ${DEFIS[n].but}">${scene(n, proj(40, 78, 3.05), true)}</svg>`);
  const vignette = (n) => (n === 5 ? `<svg class="dj-svg" viewBox="0 0 78 62" aria-hidden="true">${(() => { const p = (x, y) => [n1(7 + x * 1.06), n1(42 - y * 1.06)]; return `<polygon class="dj-e n" points="${pts(R5.map((q) => p(q[0], q[1])))}"/><circle class="dj-e n" cx="${p(30, 10)[0]}" cy="${p(30, 10)[1]}" r="2.3"/>` + BIS.filter((q) => !(q[0] === 60 && q[1] === 20)).map((q) => `<circle class="dj-ep n" cx="${p(q[0], q[1])[0]}" cy="${p(q[0], q[1])[1]}" r="2"/>`).join(""); })()}</svg>`
    : `<svg class="dj-svg" viewBox="0 0 78 62" aria-hidden="true">${scene(n, proj(13, 25, 1.1), false)}</svg>`);

  /* ---------- la piste, la carte, le coin de la vue, la fête ---------- */
  const icone = (IC, k) => (IC && IC[k] ? `<svg viewBox="0 0 20 20" aria-hidden="true">${IC[k]}</svg>` : `<span aria-hidden="true">${{ xy: "X·Y", r: "R" }[k] || "•"}</span>`);
  /* e : { n : le défi à faire (0 : les cinq sont faits), vu : la carte ouverte, faits [1..5] : faits dans la pièce, gagnes [1..5] : points acquis,
     bonus, J : { e : étoiles, t : meilleurs temps }, aide, actif : le guidage suit ce défi, pas : l'étape en cours, vol : volume de la pièce (cm³),
     vide : la pièce n'a encore rien, plaque : la plaque des défis est là, conf : « rejouer ? » attend sa réponse, confD : le défi dont « rejouer ce défi ? » attend la réponse,
     IC : les icônes de la barre, etroit } */
  function rendre(e) {
    const J = e.J || {}, st = (k) => Math.max((J.e || {})[k] || 0, e.gagnes[k] ? 1 : 0), N = [1, 2, 3, 4, 5], tot = N.reduce((s, k) => s + st(k), 0), nbG = N.filter((k) => e.gagnes[k]).length;
    const vu = e.vu || e.n || 5, d = DEFIS[vu], ici = vu === e.n, T = (J.t || {})[vu], arbre = (t) => (e.etroit ? t.replace(/dans l'arbre/g, "dans la liste en haut") : t);
    const piste = `<ol class="dj-piste">${N.concat(6).map((k) => { const f = k === 6 ? e.bonus : e.faits[k], cl = f ? "dj-ok" : k === e.n ? "dj-ici" : "dj-av";
      return `<li class="dj-p ${cl}${k === vu ? " dj-on" : ""}"><button type="button" data-o="dj-v-${k}" aria-pressed="${k === vu}" title="${k === 6 ? "Bonus" : "Défi " + k} : ${DEFIS[k].nom}">${vignette(k)}<b>${k === 6 ? "Bonus" : k + " · " + DEFIS[k].nom}</b><span class="dj-pe">${k === 6 ? (f ? "fait ✓" : "pour aller plus loin") : f ? etoiles(st(k)) : k === e.n ? "à toi !" : e.gagnes[k] ? etoiles(st(k)) : "à venir"}</span></button></li>`; }).join("")}</ol>`;
    const score = vu === 6 ? "" : e.gagnes[vu]
      ? `<p class="dj-score">${etoiles(st(vu))} <span>${T ? "Ton meilleur temps : <b>" + temps(T) + "</b>. " : ""}${st(vu) >= 3 ? "Trois étoiles : tu maîtrises ce geste." : st(vu) === 2 ? "Pour ★★★ : sans aide, en moins de " + temps(T3[vu]) + "." : "Pour ★★ : refais-le sans aide. Pour ★★★ : sans aide, en moins de " + temps(T3[vu]) + "."}</span></p>`
      : `<p class="dj-score"><span><b>+2 points</b> pour ton projet. ★ avec le guide · ★★ sans aide · ★★★ sans aide, en moins de ${temps(T3[vu])}.</span></p>`;
    const etat = vu === 6 ? (e.bonus ? `<span class="dj-pts ok">fait ✓</span>` : `<span class="dj-pts">sans points</span>`) : e.faits[vu] ? `<span class="dj-pts ok">réussi ✓</span>` : e.gagnes[vu] ? `<span class="dj-pts ok">points acquis ✓</span>` : `<span class="dj-pts">+2 points</span>`;
    const pas = ici && !e.aide ? `<p class="dj-sans"><b>Sans aide.</b> Pas d'étapes, pas de bouton qui clignote : regarde le dessin, et retrouve les gestes. Bloqué ? Repasse « Avec le guide » (ce défi ne vaudra alors qu'une étoile).</p>`
      : `<ol class="dj-pas">${d.pas.map((p, i) => `<li class="${ici && e.actif && e.pas != null ? (i < e.pas ? "f" : i === e.pas ? "c" : "") : ""}"><span class="dj-ic">${icone(e.IC, p[0])}</span><span>${arbre(p[1])}</span></li>`).join("")}</ol>`;
    const pasLa = vu !== 6 && !e.faits[vu] && !ici ? `<p class="dj-note">${vu > e.n && e.n ? "D'abord le défi " + e.n + " : les défis se font dans l'ordre, sur la même plaque." : ""}</p>` : "";
    const lancer = !(ici && !e.actif && e.aide) ? "" : e.vide || e.plaque ? `<p class="no-print"><button type="button" class="btn" data-o="dj-go">${e.vide ? "Commencer, avec le guide →" : "Reprendre ce défi, avec le guide →"}</button></p>`
      : `<p class="dj-note">Ta pièce d'essai n'est plus la plaque des défis : le guide s'est arrêté. « ↻ Rejouer », en haut, la vide et relance le guide.</p>`;          // une pièce libre : on ne la transforme pas sans le dire
    const peutRj = vu >= 1 && vu <= 5 && (e.gagnes[vu] || e.faits[vu] || vu === e.n) && !(vu === 1 && e.vide);          // revenir à un défi déjà fait (ou recommencer celui en cours) : la pièce repart de celle du début de ce défi
    const rjD = !peutRj ? "" : e.confD === vu ? `<p class="dj-conf no-print"><b>Rejouer le défi ${vu} ?</b> Ta pièce d'essai sera remplacée par celle du début de ce défi (Annuler ↶ la fait revenir). Tes points et tes étoiles restent. <button type="button" class="btn" data-o="dj-rjd-oui">Oui, je rejoue ce défi</button> <button type="button" class="btn sec" data-o="dj-rjd-non">Non</button></p>`
      : `<p class="no-print dj-rjd"><button type="button" class="btn sec" data-o="dj-rj-${vu}">↻ Rejouer ce défi</button> <span class="discret">${vu === 1 ? "Ta pièce d'essai repart de zéro." : "Ta pièce d'essai repart de celle du début du défi " + vu + ", et le guide reprend ici."}</span></p>`;
    const volume = d.vol != null ? `<p class="dj-vol">Volume attendu : <b>${frn(d.vol, 2)} cm³</b>${e.vol > 0 ? " · le tien : <b>" + frn(e.vol, 2) + " cm³</b>" : ""}</p>` : "";
    const carte = `<div class="dj-carte${ici ? " dj-ici" : ""}${vu !== 6 && e.faits[vu] ? " dj-ok" : ""}" data-defi="${vu}"><div class="dj-img">${duo(vu)}</div>
      <div class="dj-txt"><h4><span class="dj-num">${vu === 6 ? "Bonus" : "Défi " + vu}</span> ${d.titre || d.nom} ${etat}</h4><p class="dj-but">${d.but}</p>${pasLa}${pas}${lancer}${rjD}${volume}
        <p class="dj-appr"><b>Tu apprends</b> ${d.appr}</p><p class="dj-lien"><b>${vu === 6 ? "À savoir" : "Dans ton planeur"}</b> ${d.planeur}</p>${score}</div></div>`;
    const rejouer = e.conf ? `<span class="dj-conf"><b>Recommencer les cinq défis ?</b> Ta pièce d'essai sera vidée (Annuler ↶ la fait revenir). Tes points et tes étoiles restent. <button type="button" class="btn" data-o="dj-rejouer-oui">Oui, je rejoue</button> <button type="button" class="btn sec" data-o="dj-rejouer-non">Non</button></span>`
      : e.vide ? "" : `<button type="button" class="btn sec dj-rj" data-o="dj-rejouer" title="Vider la pièce d'essai et refaire les cinq défis, pour gagner des étoiles">↻ Rejouer</button>`;
    const fin = !e.n ? `<p class="dj-fin"><b>Les cinq défis sont réussis.</b> La suite : le bouton « Didacticiel noté », juste au-dessus.${tot < 15 ? " Ou rejoue-les sans aide, pour gagner tes étoiles." : " Quinze étoiles : bravo !"}</p>`
      : e.faits[1] && e.faits[2] && e.faits[3] && e.faits[4] ? `<p class="dj-fin"><b>Les quatre premiers défis sont réussis.</b> Le défi 5 peut attendre : tu peux déjà passer au « Didacticiel noté », juste au-dessus.</p>` : "";
    return `<div class="dj"><div class="dj-tete"><h3>Cinq défis pour apprendre</h3><span class="dj-tot" title="Trois étoiles par défi : ★ avec le guide, ★★ sans aide, ★★★ sans aide et dans le temps">★ ${tot} / 15</span><span class="dj-tot2">${nbG} / 5 réussis</span>
        <span class="dj-mode" role="group" aria-label="Avec ou sans le guide"><button type="button" data-o="dj-aide-1" class="${e.aide ? "on" : ""}" aria-pressed="${!!e.aide}">Avec le guide</button><button type="button" data-o="dj-aide-0" class="${e.aide ? "" : "on"}" aria-pressed="${!e.aide}">Sans aide</button></span>${rejouer}</div>
      ${piste}${carte}${fin}
      <p class="dj-regle"><b>Les étoiles.</b> ★ réussi avec le guide · ★★ réussi sans aide · ★★★ sans aide, et dans le temps. Elles ne changent pas tes points : elles servent à devenir rapide avant les évaluations, qui se font sans aide.</p></div>`;
  }
  // dans un coin de la vue 3D : ce qu'il faut obtenir, et le chrono
  const mini = (n, aide) => `<div class="dj-mini"><b>Défi ${n} · ${DEFIS[n].nom}</b><span class="dj-chr" id="dj-chrono"></span>${apres(n)}<small>${aide ? "À obtenir. Suis le bouton qui clignote." : "À obtenir, sans aide."}</small></div>`;
  // un défi vient d'être réussi : f = { k, e : étoiles, t : secondes (ou null : pas de chrono), rec : record battu, pts : les 2 points viennent d'être gagnés, suite : défi suivant }
  function fete(f) {
    const conf = Array.from({ length: 14 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 5) * 0.07}s;--c:${["#f6c445", "#1d6fd1", "#2e9e5b", "#f08c00", "#d14a6a"][i % 5]}"></i>`).join("");
    const quoi = [f.t != null ? temps(f.t) : "", f.rec ? "nouveau record !" : "", f.pts ? "+2 points" : ""].filter(Boolean).join(" · ");
    const plus = f.e >= 3 ? "Trois étoiles : geste maîtrisé." : f.e === 2 ? "Pour ★★★ : en moins de " + temps(T3[f.k]) + "." : f.e === 1 ? "Pour ★★ : rejoue-le sans aide." : "";
    return `<div class="dj-conf-z" aria-hidden="true">${conf}</div><div class="dj-fete-in"><span class="dj-fete-c" aria-hidden="true">✓</span><div><b>Défi ${f.k} réussi ! ${f.e ? etoiles(f.e) : ""}</b>${quoi ? `<span>${quoi}</span>` : ""}<small>${plus}${f.suite ? (plus ? " " : "") + "La suite : défi " + f.suite + ", « " + DEFIS[f.suite].nom + " »." : f.tous ? " Les cinq défis sont faits !" : ""}</small></div></div>`;
  }
  g.PlaneurDefis = { DEFIS, T3, temps, etoiles, rendre, mini, fete, duo, apres, vignette };
})(typeof window !== "undefined" ? window : globalThis);
