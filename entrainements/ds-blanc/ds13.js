/* =====================================================================
   DS n° 13 BLANC · « Séquences et états » : un portique qui rince les pirogues (22 décembre 2026)
   Même format que les autres DS blancs (1 h, /20, trois parties indépendantes, conclusions rédigées) :
   partie A, diagramme d'états (garde, événement ignoré, temporisation, journal à suivre, durée d'un cycle) ;
   partie B, diagramme de séquence (alt, loop, ordre des messages), volume d'eau, garde sur le niveau de la cuve ;
   partie C, programme Python qui traduit le diagramme (lignes à compléter, défaut à trouver, arrêt d'urgence).
   Le premier essai d'un élève prend les valeurs REF, les suivants des valeurs tirées par tirage(). Système et valeurs inventés.
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O || !O.exigences) return;
  const { F, FRAC, L, T, Th, multi, ground, svg, fig, n, ent, dec, val, ordre, nb, ch, unite: U, loin } = O;
  const PI = [[14, [0.28, 0.35, 0.4, 0.5, 0.56, 0.7]], [13.5, [0.27, 0.3, 0.45, 0.5, 0.54]], [13.2, [0.33, 0.4, 0.44, 0.55, 0.6, 0.66]]];          /* longueurs de pirogue et vitesses qui donnent des secondes entières */
  const REF = { L: 14, v1: 0.35, v2: 0.5, tp: 20, te: 45, S: 150, Tmax: 120, la: 26, lr: 17,
    b1: 21, b2: 14, Q: 24, Vmax: 12, Vc: 420, cr: 28, dv: 0.6, Te: 50, df: 25, dmax: 60 };

  function calc(P) {
    const ta = P.L / P.v1, tr = P.L / P.v2, tc = ta + P.tp + tr + P.te, j1 = P.la + P.tp, j2 = j1 + P.lr, j3 = j2 + P.te, tA = P.la + Math.round(P.tp / 2) + 2, tB = j2 + 10;
    const qs = P.Q / 60, tv = P.b1 + P.b2, V = qs * tv, V10 = P.Vc - 10 * V, rap = (P.Vc - P.S) / V, nr = Math.floor(rap) + 1, V1 = qs * P.b1;
    const ec = P.tp + P.cr, eg = Math.max(0, P.te - ec), dr = P.dv * P.Te, d = dr + P.df;
    return { ta, tr, tc, j1, j2, j3, tA, tB, qs, tv, V, V10, rap, nr, V1, ec, eg, dr, d, ok11: tc <= P.Tmax, ok12: V <= P.Vmax, ok13: d <= P.dmax };
  }
  function valide(P, c) {
    const f = c.rap - Math.floor(c.rap);
    return P.v2 > P.v1 && loin(c.tc, P.Tmax, 0.06) && c.tc / P.Tmax >= 0.7 && c.tc / P.Tmax <= 1.4 && loin(c.V, P.Vmax, 0.09) && c.V / P.Vmax >= 0.5 && c.V / P.Vmax <= 1.7 && c.V1 <= 0.95 * P.Vmax && f > 0.08 && f < 0.92 && c.nr >= 12 && c.nr <= 45 && c.V10 >= P.S
      && loin(c.d, P.dmax, 0.09) && c.d / P.dmax >= 0.5 && c.d / P.dmax <= 1.5 && Math.abs(c.ec - P.te) >= 3 && P.lr < P.la && P.b2 < P.b1;
  }
  function tirage(rand) {
    const pick = (a) => a[Math.floor(rand() * a.length)], e2 = (a, b) => a + Math.floor(rand() * (b - a + 1));
    for (let i = 0; i < 12000; i++) {
      const [lo, vs] = pick(PI);
      const P = { L: lo, v1: pick(vs.slice(0, 4)), v2: pick(vs.slice(2)), tp: pick([10, 15, 20, 30]), te: pick([30, 40, 45, 60]), S: pick([100, 120, 150]), Tmax: pick([90, 100, 120, 140, 150, 180]), la: e2(22, 32), lr: e2(12, 20),
        b1: e2(18, 28), b2: e2(10, 17), Q: pick([15, 18, 20, 24, 30]), Vmax: pick([8, 10, 12, 15, 18]), Vc: pick([300, 350, 380, 420, 500, 560]), cr: e2(18, 32), dv: pick([0.5, 0.6, 0.7, 0.8]), Te: pick([20, 40, 50, 80, 100]), df: pick([15, 20, 25, 30]), dmax: pick([40, 50, 60, 80, 100]) };
      if (valide(P, calc(P))) return P;
    }
    return Object.assign({}, REF);
  }

  /* ---------- figures ---------- */
  const vaa = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-116 -8C-60 4 60 4 116 -10L108 2C56 14 -56 14 -106 4Z" class="v-body"/><path d="M-100 -1C-50 7 50 7 102 -3" class="v-thin"/><path d="M-46 -8V24M34 -8V24" class="v-ink" style="stroke-width:1.8"/><path d="M-60 27H58Q66 25 70 20" class="v-ink" style="stroke-width:4;stroke-linecap:round"/></g>`;
  /* Figure 1 : le portique au-dessus d'une pirogue */
  function site() {
    let s = `<path d="M0 124L30 96L52 108L92 60L114 84L134 66L164 98L200 82L240 118L290 100L340 124L400 104V178H0Z" style="fill:var(--ink-3);fill-opacity:.10"/><path d="M0 124L30 96L52 108L92 60L114 84L134 66L164 98L200 82L240 118L290 100L340 124L400 104" class="v-thin" style="stroke:var(--ink-3)"/>`;
    s += L(56, 172, 316, 172, "v-ink") + `<path d="M56 172H316" class="v-ink" style="stroke-width:3"/>` + [[110, 0], [262, 0]].map(([x]) => `<path d="M${x - 14} 172L${x} 142L${x + 14} 172M${x - 9} 162H${x + 9}" class="v-ink" style="stroke-width:1.8"/>`).join("") + vaa(186, 134, 1);
    s += `<path d="M164 168V70H228V168" class="v-ink" style="stroke-width:4"/><path d="M160 66H232V76H160Z" class="v-box"/><circle cx="164" cy="170" r="5" class="v-wheel"/><circle cx="228" cy="170" r="5" class="v-wheel"/>` + [176, 190, 204, 218].map((x) => `<path d="M${x} 78l-5 12M${x} 78l0 13M${x} 78l5 12M${x - 5} 96l-3 8M${x} 97v9M${x + 5} 96l3 8" class="v-el" style="stroke-width:1.5"/>`).join("") + `<path d="M238 100H270" class="v-el" marker-end="url(#m-a)"/>`;
    s += `<rect x="340" y="120" width="22" height="52" rx="3" class="v-box"/><rect x="344" y="126" width="14" height="11" class="v-body"/><path d="M346 146h10M346 151h10" class="v-thin"/><circle cx="326" cy="124" r="6" class="v-box"/><path d="M326 130V152M326 136L340 134M326 152L320 172M326 152L332 172" class="v-ink"/>`;
    s += `<rect x="10" y="112" width="34" height="60" rx="4" class="v-body"/><path d="M12 132q8 -4 16 0t14 0" class="v-el" style="stroke-width:1.5"/><path d="M44 160H56V62H160" class="v-thin"/>` + ground(4, 396, 178);
    s += Th(27, 106, "cuve", "v-ster", "middle") + T(196, 60, "portique", "v-ster", "middle") + T(351, 114, "borne", "v-ster", "middle") + T(262, 122, "pirogue", "v-ster") + T(384, 146, "", "v-ster");
    return svg("0 44 400 146", s, "Près de la plage, une pirogue à balancier est posée sur deux chevalets ; un portique mobile passe au-dessus en l'arrosant d'eau douce ; à gauche, la cuve d'eau de pluie ; à droite, un rameur présente son badge à une borne");
  }
  /* Figure 3 : diagramme de blocs internes */
  function ibd() {
    const b = O.bloc;
    let s = `<rect x="4" y="4" width="364" height="190" class="v-thin"/><path d="M4 4 L190 4 L190 16 L182 24 L4 24" class="v-box"/>` + T(10, 18, "ibd [Bloc] Rinçage des pirogues", "v-smb");
    s += b(12, 44, "borne", ["Lecteur de", "badge, écran"]) + b(142, 44, "carte", ["Microcontrôleur", ""]) + b(272, 44, "portique", ["Moteur et", "fins de course"]);
    s += b(12, 128, "cuve", ["Eau de pluie et", "capteur de niveau"], 96) + b(142, 128, "urgence", ["Bouton d'arrêt", ""]) + b(272, 128, "arrosage", ["Pompe et", "électrovanne"]);
    s += L(100, 68, 140, 68, "v-thin", "k") + T(120, 62, "badge", "v-ster", "middle") + L(230, 68, 270, 68, "v-thin", "k") + T(250, 62, "ordre", "v-ster", "middle") + `<path d="M108 152H125V80H140" class="v-thin" marker-end="url(#m-k)"/>` + T(121, 122, "niveau", "v-ster", "end") + L(186, 128, 186, 94, "v-thin", "k") + T(192, 114, "arrêt", "v-ster") + `<path d="M230 82H251V152H270" class="v-thin" marker-end="url(#m-k)"/>` + T(257, 122, "ordre", "v-ster") + L(316, 92, 316, 126, "v-non") + `<path d="M60 176V186H316V178" class="v-thin" marker-end="url(#m-k)"/>` + T(186, 184, "eau", "v-ster", "middle");
    return svg("0 0 372 198", s.replace(L(316, 92, 316, 126, "v-non"), ""), "Diagramme de blocs internes : la borne lit le badge ; la carte connaît aussi le niveau de la cuve et l'état du bouton d'arrêt d'urgence ; elle commande le portique et l'arrosage ; l'eau vient de la cuve");
  }
  /* Figure 5 : le diagramme d'états */
  function etats(P) {
    const b = (x, y, w, nom, act, c = "v-body") => `<rect x="${x}" y="${y}" width="${w}" height="40" rx="11" class="${c}"/>` + T(x + w / 2, y + 17, nom, "v-smb", "middle") + L(x, y + 23, x + w, y + 23, "v-thin") + T(x + w / 2, y + 34, act, "v-sm", "middle");
    let s = `<circle cx="16" cy="42" r="6" class="v-pt"/>` + L(22, 42, 44, 42, "v-ink", "k") + b(46, 22, 104, "ATTENTE", "entry / tout arrêter") + b(272, 22, 116, "ALLER", "do / avancer, arroser") + b(272, 102, 116, "PAUSE", "entry / fermer l'eau") + b(272, 182, 116, "RETOUR", "do / reculer, arroser") + b(46, 182, 104, "ÉGOUTTAGE", "entry / tout arrêter") + b(158, 102, 78, "DÉFAUT", "tout arrêter", "v-box");
    s += L(150, 34, 270, 34, "v-ink", "k") + T(207, 25, `badge [cuve ≥ ${P.S} L]`, "v-smb", "middle") + L(330, 62, 330, 100, "v-ink", "k") + T(336, 85, "finAller", "v-smb") + L(330, 142, 330, 180, "v-ink", "k") + T(336, 165, `after(${P.tp} s)`, "v-smb") + L(272, 212, 152, 212, "v-ink", "k") + T(212, 226, "finRetour", "v-smb", "middle") + L(74, 182, 74, 64, "v-ink", "k") + T(68, 126, `after(${P.te} s)`, "v-smb", "end");
    s += L(276, 58, 232, 100, "v-ink", "k") + L(276, 188, 232, 144, "v-ink", "k") + T(258, 126, "", "v-smb") + multi(246, 72, ["arrêt", "Urgence"], "v-smb", "end", 12) + multi(236, 172, ["arrêt", "Urgence"], "v-smb", "end", 12) + L(168, 102, 132, 64, "v-ink", "k") + T(136, 90, "réarmer", "v-smb", "end");
    return svg("0 12 400 220", s, `Diagramme d'états : au départ, ATTENTE. L'événement badge, si la cuve contient au moins ${P.S} litres, mène à ALLER ; finAller mène à PAUSE ; après ${P.tp} secondes, RETOUR ; finRetour mène à ÉGOUTTAGE ; après ${P.te} secondes, retour en ATTENTE. Depuis ALLER ou RETOUR, l'arrêt d'urgence mène à DÉFAUT ; réarmer ramène en ATTENTE`);
  }
  /* Figure 6 : le journal d'un essai */
  const journal = (P, c) => `<figure><div class="table-defil"><table class="t" style="width:100%;max-width:120mm;margin:0 auto;font-size:9pt"><thead><tr><th>Instant</th><th>Événement reçu par la carte</th></tr></thead><tbody><tr><td style="text-align:center">0 s</td><td>badge d'un rameur, cuve à ${ent(P.Vc)} L</td></tr><tr><td style="text-align:center">${P.la} s</td><td>finAller</td></tr><tr><td style="text-align:center">${P.la + 4} s</td><td>badge d'un autre rameur</td></tr><tr><td style="text-align:center">${c.j2} s</td><td>finRetour</td></tr></tbody></table></div><figcaption>Figure 6 – Journal d'un essai, avec une pirogue V3</figcaption></figure>`;
  /* corrigé : les états dans le temps */
  function frise(P) {
    const c = calc(P), E = [["ALLER", 0, P.la, "v-body"], ["PAUSE", P.la, c.j1, "v-box"], ["RETOUR", c.j1, c.j2, "v-body"], ["ÉGOUTTAGE", c.j2, c.j3, "v-box"], ["ATTENTE", c.j3, c.j3 + 21, "v-body"]], X = (t) => 14 + t * 370 / (c.j3 + 21); let s = "";
    E.forEach(([nom, a, b, k]) => { const w = X(b) - X(a); s += `<rect x="${X(a).toFixed(1)}" y="40" width="${w.toFixed(1)}" height="48" class="${k}"/>` + (w > nom.length * 7.4 + 4 ? T((X(a) + X(b)) / 2, 68, nom, w > nom.length * 7.9 + 8 ? "v-smb" : "v-sm", "middle") : `<text transform="translate(${((X(a) + X(b)) / 2 + 4).toFixed(1)} 64) rotate(-90)" class="v-sm" text-anchor="middle">${nom}</text>`) + T(X(a), 104, `${a}`, "v-smb", "middle"); });   /* case étroite : le nom est écrit debout */
    s += `<path d="M14 110H392" class="v-thin" marker-end="url(#m-k)"/>` + T(388, 124, "t (s)", "v-cap", "end") + L(X(P.la + 4), 24, X(P.la + 4), 39, "v-t", "c") + T(X(P.la + 4) + 9, 28, "badge ignoré", "v-smb");
    return svg("0 14 400 114", s, `Les états dans le temps : ALLER de 0 à ${P.la} secondes, PAUSE jusqu'à ${c.j1}, RETOUR jusqu'à ${c.j2}, ÉGOUTTAGE jusqu'à ${c.j3}, puis ATTENTE`);
  }
  /* Figure 7 : le diagramme de séquence */
  function sequence(P) {
    const X = [44, 146, 250, 352], noms = ["rameur", "borne", "carte", "portique"]; let s = "";
    X.forEach((x, i) => { s += `<rect x="${x - 36}" y="6" width="72" height="22" class="v-box"/>` + T(x, 21, noms[i], "v-smb", "middle") + `<path d="M${x} 28V262" class="v-dash"/>`; });
    const m = (a, b, y, t, ret) => (ret ? `<path d="M${X[a]} ${y}H${X[b] + (b > a ? -2 : 2)}" class="v-thin" style="stroke-dasharray:4 3" marker-end="url(#m-k)"/>` : L(X[a], y, X[b] + (b > a ? -2 : 2), y, "v-ink", "k")) + T((X[a] + X[b]) / 2 - (b > a ? 3 : -3), y - 7, t, "v-smb", "middle");
    s += m(0, 1, 52, "passer(badge)") + m(1, 2, 74, "vérifier(numéro)") + `<rect x="86" y="86" width="308" height="170" class="v-thin"/><path d="M86 86H122V96L114 104H86Z" class="v-box"/>` + T(92, 99, "alt", "v-smb") + `<rect x="126" y="89" width="152" height="13" class="v-box" style="stroke:none"/>` + T(128, 99, `[badge connu et cuve ≥ ${P.S} L]`, "v-sm");
    s += m(2, 3, 122, "démarrer()") + `<rect x="296" y="130" width="92" height="44" class="v-thin"/><path d="M296 130H330V140L323 147H296Z" class="v-box"/>` + T(301, 142, "loop", "v-smb") + T(336, 142, "[2]", "v-sm") + `<path d="M352 150H374V164H354" class="v-ink" marker-end="url(#m-k)"/>` + T(347, 162, "passer()", "v-smb", "end") + m(3, 2, 194, "terminé", true) + m(2, 1, 213, "afficher(\"propre\")") + `<path d="M86 221H394" class="v-thin" style="stroke-dasharray:6 4"/>` + T(92, 233, "[sinon]", "v-sm") + m(2, 1, 249, "afficher(\"refusé\")");
    return svg("0 0 400 264", s, `Diagramme de séquence : le rameur passe son badge à la borne, qui demande à la carte de vérifier le numéro. Si le badge est connu et que la cuve contient au moins ${P.S} litres, la carte envoie démarrer au portique, qui passe deux fois, répond terminé, et la borne affiche propre. Sinon, la carte fait afficher refusé`);
  }
  /* Figure 8 : le programme ; o = "complet" : lignes remplies (C.1), "corrige" : avec la ligne qui manquait (C.3, pour ne pas donner sa réponse avant) */
  function programme(P, o) {
    const t = o ? ["cuve >= SEUIL", "\"ALLER\"", "t - t_entree"] : ["____________", "________", "____________"];
    const l = [`SEUIL = ${P.S}         # volume d'eau minimal, en L`, `T_PAUSE = ${P.tp}        # en s`, `T_EGOUT = ${P.te}        # en s`, "", `if etat == "ATTENTE" and badge and ${t[0]}:`, `    etat = ${t[1]}`, "    t_entree = t", "elif etat == \"ALLER\" and fin_aller:", "    etat = \"PAUSE\"", "    t_entree = t", `elif etat == "PAUSE" and ${t[2]} >= T_PAUSE:`, "    etat = \"RETOUR\"", "elif etat == \"RETOUR\" and fin_retour:", "    etat = \"EGOUTTAGE\"", "elif etat == \"EGOUTTAGE\" and t - t_entree >= T_EGOUT:", "    etat = \"ATTENTE\"", "", "vanne = etat in (\"ALLER\", \"RETOUR\")     # True : l'eau coule"];
    if (o === "corrige") l.splice(14, 0, "    t_entree = t                         # la ligne qui manquait");
    let k = 0; const h = l.map((x) => { k++; const e = x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); return `<span style="opacity:.55">${String(k).padStart(2, " ")}</span>  ${(o === "corrige" && k === 15) || (o === "complet" && /^(5|6|11)$/.test(k)) ? `<b>${e}</b>` : e}`; }).join("\n");
    return `<figure><pre class="code" style="margin:0 auto;max-width:146mm;font-size:8.6pt;line-height:1.45">${h}</pre><figcaption>${o ? (o === "corrige" ? "Le programme corrigé" : "Les trois lignes complétées") : "Figure 8 – Extrait du programme, exécuté en boucle (t : l'heure, en s ; t_entree : l'heure d'entrée dans l'état)"}</figcaption></figure>`;
  }

  /* ---------- questions ---------- */
  function make(P) {
    const c = calc(P), I = ent, graine = Math.round(P.L * 10 + P.tp + P.te + P.la + P.b1), Q = [], ET = ["ATTENTE", "ALLER", "PAUSE", "RETOUR", "ÉGOUTTAGE", "DÉFAUT"], et = (k) => ({ options: ET, bonne: k });
    const code = (id, lab, pre, post, acc) => ({ id, type: "code", lab, pre, post, acc });
    /* Partie A */
    const bas = P.S - 20 - 10 * ((P.la + P.b1) % 4);
    Q.push({ n: "A.1", pts: 1.5, notion: "ana-comportement", etape: 1, quoi: "garde d'une transition ; événement ignoré ; sortie d'un état par une temporisation",
      q: `<p>À l'aide de la figure 5, dire dans quel état se trouve le système juste après chacun de ces cas : un badge en ATTENTE avec ${bas} L dans la cuve ; un arrêt d'urgence pendant l'ALLER ; l'événement finAller reçu en ATTENTE.</p>`,
      rep: `<p>${bas} L, c'est moins que ${P.S} L : la garde est fausse, on reste en <b>ATTENTE</b>.</p><p>Une flèche arrêtUrgence part de ALLER : on passe en <b>DÉFAUT</b>.</p><p>Aucune flèche finAller ne part de ATTENTE : l'événement est ignoré, on reste en <b>ATTENTE</b>.</p>`,
      ind: [{ t: `Badge avec ${bas} L : garde fausse, ATTENTE`, p: 0.5, champs: ["e1"] }, { t: "Arrêt d'urgence pendant l'ALLER : DÉFAUT", p: 0.5, champs: ["e2"] }, { t: "finAller reçu en ATTENTE : ignoré, ATTENTE", p: 0.5, champs: ["e3"] }],
      champs: [ch("e1", `Badge en ATTENTE, cuve à ${bas} L`, et(0)), ch("e2", "Arrêt d'urgence pendant l'ALLER", et(5)), ch("e3", "finAller reçu en ATTENTE", et(0))],
      err: `oublier la garde entre crochets ; suivre une flèche qui ne part pas de l'état actif.` });
    Q.push({ n: "A.2", pts: 2, notion: "ana-comportement", etape: 2, quoi: "suivre un journal d'événements ; after compté depuis l'entrée dans l'état",
      q: `<p>La figure 6 donne le journal d'un essai. Dire quel état est actif à ${c.tA} s, puis à ${c.tB} s. Déterminer l'instant t<sub>f</sub> où le système revient en ATTENTE.</p>`,
      rep: `<p>À ${P.la} s, finAller : PAUSE, jusqu'à ${P.la} + ${P.tp} = ${c.j1} s. À ${c.tA} s, l'état est donc <b>PAUSE</b> ; le deuxième badge est ignoré.</p><p>À ${c.j2} s, finRetour : ÉGOUTTAGE. À ${c.tB} s, c'est toujours l'<b>ÉGOUTTAGE</b>.</p><p>after(${P.te} s) se compte depuis l'entrée dans l'état : ${F(`t<sub>f</sub> = ${c.j2} + ${P.te} = ${c.j3} s`)}.</p>`
        + `<figure>${frise(P).replace("<svg ", '<svg style="max-width:136mm" ')}<figcaption>Les états dans le temps</figcaption></figure>`,
      ind: [{ t: `À ${c.tA} s : PAUSE`, p: 0.5, champs: ["sA"] }, { t: `À ${c.tB} s : ÉGOUTTAGE`, p: 0.5, champs: ["sB"] }, { t: `Retour en ATTENTE à ${c.j3} s`, p: 1, champs: ["tf"] }],
      champs: [ch("sA", `État à ${c.tA} s`, et(2)), ch("sB", `État à ${c.tB} s`, et(4)), nb("tf", "t<sub>f</sub>", "s", c.j3, { abs: 0.5 })],
      err: `compter les ${P.te} s depuis le début de l'essai ; relancer un cycle avec le deuxième badge ; oublier la pause entre l'aller et le retour.` });
    Q.push({ n: "A.3", pts: 1.5, notion: "ana-comportement", etape: 2, quoi: "durée d'une phase : distance divisée par vitesse",
      q: `<p>Pour une pirogue V6, le portique parcourt ${val(P.L)} m : à ${val(P.v1)} m/s à l'aller, à ${val(P.v2)} m/s au retour. Déterminer les durées t<sub>a</sub> et t<sub>r</sub> de ces deux phases.</p>`,
      rep: `<p>${F(`t<sub>a</sub> = ${FRAC(val(P.L), val(P.v1))} = ${U(c.ta, "s")}`)} ; ${F(`t<sub>r</sub> = ${FRAC(val(P.L), val(P.v2))} = ${U(c.tr, "s")}`)}.</p>`,
      ind: [{ t: `t_a = ${n(c.ta)} s`, p: 0.75, champs: ["ta"] }, { t: `t_r = ${n(c.tr)} s`, p: 0.75, champs: ["tr"] }],
      champs: [nb("ta", "t<sub>a</sub>", "s", c.ta), nb("tr", "t<sub>r</sub>", "s", c.tr)],
      err: `multiplier la distance par la vitesse (${n(P.L * P.v1)}).` });
    const o11 = ordre(["satisfaite : le cycle est assez court", "non satisfaite : le cycle est trop long"], c.ok11 ? 0 : 1, graine);
    Q.push({ n: "A.4", pts: 2, notion: "ana-comportement", etape: 3, quoi: "durée d'un cycle complet ; conclusion rédigée",
      q: `<p>Déterminer la durée t<sub>c</sub> d'un cycle complet pour une pirogue V6, du badge au retour en ATTENTE. Conclure vis-à-vis de l'exigence 1.1 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`t<sub>c</sub> = ${n(c.ta)} + ${P.tp} + ${n(c.tr)} + ${P.te} = ${U(c.tc, "s")}`)} : aller, pause, retour, égouttage.</p><p>${U(c.tc, "s")}, c'est ${c.ok11 ? "moins" : "plus"} que les ${P.Tmax} s demandées : <b>l'exigence 1.1 ${c.ok11 ? "est" : "n'est pas"} satisfaite</b>.${c.ok11 ? "" : " On peut accélérer l'aller ou raccourcir l'égouttage."}</p>`,
      ind: [{ t: `Durée du cycle : ${n(c.tc)} s, avec la pause et l'égouttage`, p: 1, champs: ["tc"] }, { t: `Exigence 1.1 ${c.ok11 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c11"] }, { t: `Conclusion rédigée : la durée du cycle (environ ${n(c.tc)} s) comparée à la durée exigée (${P.Tmax} s)`, p: 0.5 }],
      champs: [nb("tc", "t<sub>c</sub>", "s", c.tc), ch("c11", "L'exigence 1.1 est…", o11)],
      texte: "Conclusion sur l'exigence 1.1 : cite la durée du cycle et la durée exigée, puis compare-les.",
      err: `oublier la pause ou l'égouttage (${n(c.ta + c.tr)} s seulement pour les deux passages).` });

    /* Partie B */
    Q.push({ n: "B.1", pts: 1.5, notion: "ana-comportement", etape: 1, quoi: "lire un diagramme de séquence : ordre des messages, alt, loop",
      q: `<p>À l'aide de la figure 7, dire quel message la carte envoie si le badge est inconnu, puis quel message elle envoie juste après la vérification si tout est bon. Combien de fois le portique passe-t-il au-dessus de la pirogue ?</p>`,
      rep: `<p>Le cadre alt a deux branches. Badge inconnu : branche [sinon], message <b>afficher("refusé")</b>. Si tout est bon : <b>démarrer()</b>, envoyé au portique.</p><p>Le cadre loop [2] répète son contenu : <b>2 passages</b>, l'aller et le retour.</p>`,
      ind: [{ t: "Badge inconnu : afficher(\"refusé\")", p: 0.5, champs: ["m1"] }, { t: "Tout est bon : démarrer()", p: 0.5, champs: ["m2"] }, { t: "loop [2] : 2 passages", p: 0.5, champs: ["np"] }],
      champs: [ch("m1", "Badge inconnu", ordre(["afficher(\"refusé\")", "afficher(\"propre\")", "démarrer()", "aucun message"], 0, graine + 1)), ch("m2", "Badge connu, cuve assez pleine", ordre(["démarrer()", "terminé", "passer()", "afficher(\"propre\")"], 0, graine + 2)), nb("np", "Nombre de passages", "", 2, { abs: 0 })],
      err: `croire que les deux branches d'un alt sont exécutées l'une après l'autre ; lire le diagramme de gauche à droite au lieu de haut en bas.` });
    Q.push({ n: "B.2", pts: 1.5, notion: "ana-comportement", etape: 2, quoi: "durée d'arrosage d'après les états ; volume : débit × durée",
      q: `<p>Pour une petite pirogue V1, l'aller dure ${P.b1} s et le retour ${P.b2} s. L'eau coule seulement pendant ces deux phases, avec un débit de ${P.Q} L/min. Déterminer la durée d'arrosage t<sub>e</sub>, puis le volume d'eau V utilisé.</p>`,
      rep: `<p>${F(`t<sub>e</sub> = ${P.b1} + ${P.b2} = ${c.tv} s`)} : pas d'eau pendant la pause ni l'égouttage.</p><p>${F(`V = ${FRAC(P.Q, "60")} × ${c.tv} = ${U(c.V, "L")}`)}.</p>`,
      ind: [{ t: `Durée d'arrosage : ${c.tv} s`, p: 0.5, champs: ["tv"] }, { t: `V = débit × durée = ${n(c.V)} L`, p: 1, champs: ["V"] }],
      champs: [nb("tv", "t<sub>e</sub>", "s", c.tv, { abs: 0.5 }), nb("V", "V", "L", c.V)],
      err: `oublier que le débit est en litres par minute (${n(P.Q * c.tv)} L) ; compter la pause dans l'arrosage.` });
    Q.push({ n: "B.3", pts: 2, notion: "ana-comportement", etape: 3, quoi: "évolution d'une grandeur, cycle après cycle ; dernier cycle permis par la garde",
      q: `<p>Un jour de course, la cuve contient ${I(P.Vc)} L et il ne pleut pas. Déterminer le volume V<sub>10</sub> qui reste après dix rinçages de pirogues V1. Déterminer ensuite le nombre N de rinçages que la carte accepte de lancer, avant que la garde de la figure 5 les refuse.</p>`,
      rep: `<p>${F(`V<sub>10</sub> = ${I(P.Vc)} − 10 × ${n(c.V)} = ${U(c.V10, "L")}`)}.</p><p>Un rinçage part s'il reste au moins ${P.S} L. On peut retirer ${I(P.Vc)} − ${P.S} = ${I(P.Vc - P.S)} L avant d'arriver à cette limite : ${F(`${FRAC(I(P.Vc - P.S), n(c.V))} = ${val(Math.floor(c.rap * 10) / 10)}`)}. Après ${Math.floor(c.rap)} rinçages, il reste encore plus de ${P.S} L : un dernier peut partir. ${F(`N = ${Math.floor(c.rap)} + 1 = ${c.nr}`)}.</p>`,
      ind: [{ t: `Après dix rinçages : ${n(c.V10)} L`, p: 0.75, champs: ["V10"] }, { t: `Nombre de rinçages acceptés : ${c.nr}`, p: 1.25, champs: ["N"] }],
      champs: [nb("V10", "V<sub>10</sub>", "L", c.V10), nb("N", "N", "", c.nr, { abs: 0 })],
      err: `vider toute la cuve (${Math.floor(P.Vc / c.V)} rinçages) sans regarder la garde ; oublier le dernier rinçage, qui part juste au-dessus de la limite (${Math.floor(c.rap)}).` });
    const o12 = ordre(["satisfaite : le rinçage utilise assez peu d'eau", "non satisfaite : le rinçage utilise trop d'eau"], c.ok12 ? 0 : 1, graine + 3);
    Q.push({ n: "B.4", pts: 1.5, notion: "ana-comportement", etape: 3, quoi: "conclure sur un volume ; modifier un état pour économiser l'eau",
      q: `<p>Conclure vis-à-vis de l'exigence 1.2 : rédiger la réponse en citant les deux valeurs comparées. Déterminer le volume V' utilisé si l'eau est coupée pendant le RETOUR.</p>`,
      rep: `<p>Un rinçage utilise ${U(c.V, "L")}, ${c.ok12 ? "moins" : "plus"} que les ${P.Vmax} L permis : <b>l'exigence 1.2 ${c.ok12 ? "est" : "n'est pas"} satisfaite</b>.</p><p>Avec l'eau coupée au retour : ${F(`V' = ${FRAC(P.Q, "60")} × ${P.b1} = ${U(c.V1, "L")}`)}.${c.ok12 ? "" : " Cette fois, l'exigence serait respectée."}</p>`,
      ind: [{ t: `Exigence 1.2 ${c.ok12 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c12"] }, { t: `Conclusion rédigée : le volume utilisé (environ ${n(c.V)} L) comparé au volume permis (${P.Vmax} L)`, p: 0.5 }, { t: `V' = ${n(c.V1)} L`, p: 0.5, champs: ["V1"] }],
      champs: [ch("c12", "L'exigence 1.2 est…", o12), nb("V1", "V' avec l'eau coupée au retour", "L", c.V1)],
      texte: "Conclusion sur l'exigence 1.2 : cite le volume d'eau utilisé et le volume permis, puis compare-les.",
      err: `diviser simplement le volume par deux (${n(c.V / 2)} L) : l'aller et le retour n'ont pas la même durée.` });

    /* Partie C */
    const g = (x) => [x, `(${x})`];
    Q.push({ n: "C.1", pts: 1.5, notion: "ana-comportement", etape: 1, quoi: "traduire une transition en Python : événement, garde, nouvel état, temporisation",
      q: `<p>Compléter les lignes 5, 6 et 11 du programme (figure 8), pour qu'elles traduisent le diagramme d'états de la figure 5. Utiliser les variables cuve, t et t_entree.</p>`,
      rep: `<p>Ligne 5, la garde : <b>cuve &gt;= SEUIL</b>. Ligne 6, le nouvel état : <b>"ALLER"</b>. Ligne 11, le temps passé dans l'état : <b>t - t_entree</b>.</p>` + programme(P, "complet"),
      ind: [{ t: "Ligne 5 : cuve >= SEUIL", p: 0.5, champs: ["l5"] }, { t: "Ligne 6 : \"ALLER\"", p: 0.5, champs: ["l6"] }, { t: "Ligne 11 : t - t_entree", h: "Ligne 11 : t - t_entree", p: 0.5, champs: ["l11"] }],
      champs: [code("l5", "Ligne 5", "if etat == \"ATTENTE\" and badge and ", ":", [].concat(g("cuve>=SEUIL"), g("SEUIL<=cuve"), g(`cuve>=${P.S}`), g(`${P.S}<=cuve`))), code("l6", "Ligne 6", "etat = ", "", ["\"ALLER\"", "'ALLER'"]), code("l11", "Ligne 11", "elif etat == \"PAUSE\" and ", " >= T_PAUSE:", g("t-t_entree"))],
      err: `écrire cuve &gt; SEUIL : à ${P.S} L pile, la garde du diagramme est vraie ; oublier les guillemets autour du nom d'un état ; comparer t tout seul : after se compte depuis l'entrée dans l'état.` });
    const tpz = 100 + P.la;
    Q.push({ n: "C.2", pts: 1.5, notion: "ana-comportement", etape: 2, quoi: "faire tourner un programme : état, temporisation, sortie",
      q: `<p>Le système entre dans l'état PAUSE à t = ${tpz} s. Donner la valeur de la variable vanne pendant la PAUSE (ligne 18), l'instant t<sub>s</sub> où le programme passe à l'état RETOUR, puis la valeur de vanne juste après.</p>`,
      rep: `<p>PAUSE n'est pas dans la liste de la ligne 18 : vanne vaut <b>False</b>, l'eau est coupée.</p><p>La ligne 11 devient vraie quand t − ${tpz} ≥ ${P.tp} : ${F(`t<sub>s</sub> = ${tpz + P.tp} s`)}. L'état est alors RETOUR et vanne vaut <b>True</b>.</p>`,
      ind: [{ t: "Pendant la PAUSE : False", p: 0.5, champs: ["v1"] }, { t: `Passage à RETOUR à ${tpz + P.tp} s`, p: 0.5, champs: ["ts"] }, { t: "Pendant le RETOUR : True", p: 0.5, champs: ["v2"] }],
      champs: [ch("v1", "vanne pendant la PAUSE", { options: ["True", "False"], bonne: 1 }), nb("ts", "t<sub>s</sub>", "s", tpz + P.tp, { abs: 0.5 }), ch("v2", "vanne après t<sub>s</sub>", { options: ["True", "False"], bonne: 0 })],
      err: `répondre ${P.tp} s : la durée de la pause n'est pas l'instant où elle finit.` });
    Q.push({ n: "C.3", pts: 2, notion: "ana-comportement", etape: 3, quoi: "trouver un défaut : une temporisation qui n'est pas remise à zéro",
      q: `<p>Aux essais, l'égouttage ne dure pas ${P.te} s. La pause dure ${P.tp} s et le retour ${P.cr} s. Déterminer la durée t<sub>g</sub> de l'égouttage avec ce programme, puis choisir la correction. Rédiger l'explication : pourquoi cette durée est-elle fausse ?</p>`,
      rep: `<p>En passant à l'état EGOUTTAGE (lignes 13 et 14), le programme ne change pas t_entree : c'est encore l'heure d'entrée dans la PAUSE. À l'arrivée, ${F(`t − t_entree = ${P.tp} + ${P.cr} = ${c.ec} s`)} sont déjà comptées.</p><p>${c.eg ? `Il n'en manque que ${F(`t<sub>g</sub> = ${P.te} − ${c.ec} = ${c.eg} s`)} pour arriver à ${P.te} s.` : `C'est déjà plus que ${P.te} s : la ligne 15 est vraie tout de suite, ${F("t<sub>g</sub> = 0 s")}, la pirogue ne s'égoutte pas.`}</p><p>Correction : ajouter <b>t_entree = t</b> après la ligne 14.</p>` + programme(P, "corrige"),
      ind: [{ t: `Durée réelle de l'égouttage : ${c.eg} s`, p: 0.75, champs: ["tg"] }, { t: "Correction : ajouter t_entree = t après la ligne 14", h: "Correction : ajouter t_entree = t après la ligne 14", p: 0.5, champs: ["fix"] }, { t: "Explication rédigée : t_entree garde l'heure d'entrée dans la PAUSE, le temps du retour est déjà compté", h: "Explication rédigée : t_entree garde l'heure d'entrée dans la PAUSE, le temps du retour est déjà compté", p: 0.75 }],
      champs: [nb("tg", "t<sub>g</sub>", "s", c.eg, { abs: 0.5 }), ch("fix", "Correction", ordre(["ajouter t_entree = t après la ligne 14", "ajouter t_entree = t après la ligne 16", "remplacer >= par > à la ligne 15", "augmenter T_EGOUT"], 0, graine + 4))],
      texte: "Explique le défaut : que vaut t_entree quand le système entre dans l'état EGOUTTAGE, et qu'est-ce que cela change ?",
      err: `augmenter T_EGOUT pour compenser : la durée dépendrait encore de la longueur de la pirogue.` });
    const o13 = ordre(["satisfaite : le portique s'arrête assez court", "non satisfaite : le portique s'arrête trop loin"], c.ok13 ? 0 : 1, graine + 5);
    Q.push({ n: "C.4", pts: 1.5, notion: "ana-comportement", etape: 3, quoi: "temps de réaction d'un programme en boucle ; distance d'arrêt ; conclusion",
      q: `<p>Le programme lit le bouton d'arrêt d'urgence toutes les ${P.Te} ms. Au pire, on appuie juste après une lecture : le portique, à ${val(P.dv)} m/s, avance encore pendant ${P.Te} ms, puis freine sur ${P.df} mm. Déterminer la distance d'arrêt d, en millimètres. Conclure vis-à-vis de l'exigence 1.3 : rédiger la réponse en citant les deux valeurs comparées.</p>`,
      rep: `<p>${F(`d = ${val(P.dv * 1000)} × ${val(P.Te / 1000)} + ${P.df} = ${val(c.dr)} + ${P.df} = ${U(c.d, "mm")}`)} (vitesse en mm/s).</p><p>${U(c.d, "mm")}, c'est ${c.ok13 ? "moins" : "plus"} que les ${P.dmax} mm permis : <b>l'exigence 1.3 ${c.ok13 ? "est" : "n'est pas"} satisfaite</b>.${c.ok13 ? "" : " Le programme doit lire le bouton plus souvent, ou le portique aller moins vite."}</p>`,
      ind: [{ t: `d = v × ${P.Te} ms + ${P.df} mm = ${n(c.d)} mm`, p: 0.5, champs: ["d"] }, { t: `Exigence 1.3 ${c.ok13 ? "satisfaite" : "non satisfaite"}`, p: 0.5, champs: ["c13"] }, { t: `Conclusion rédigée : la distance d'arrêt (environ ${n(c.d)} mm) comparée à la distance permise (${P.dmax} mm)`, p: 0.5 }],
      champs: [nb("d", "d", "mm", c.d), ch("c13", "L'exigence 1.3 est…", o13)],
      texte: "Conclusion sur l'exigence 1.3 : cite la distance d'arrêt et la distance permise, puis compare-les.",
      err: `oublier le temps de réaction du programme (${P.df} mm) ; mélanger des mètres et des millimètres.` });
    O.finir(Q);

    const DS = {
      n: 13, libelle: "DS 13 blanc", eyebrow: "Terminale SI · DS blanc · entraînement au DS 13", semaine: "Semaine 13", duree: "1 h",
      titre: "Portique qui rince les pirogues", theme: "Séquences et états",
      notions: ["ana-comportement"],
      consignes: "Calculatrice autorisée en mode examen. Les parties A, B et C sont indépendantes.",
      consignesEcran: "Calculatrice autorisée. Les parties A, B et C sont indépendantes. Tape tes résultats dans les cases, avec l'unité indiquée (virgule ou point). Dans les lignes de programme, écris seulement ce qui remplace les pointillés. Choisis tes réponses dans les listes. Rédige tes conclusions dans les zones de texte, comme sur ta copie : cite toujours les deux valeurs que tu compares.",
      presentation: fig(site(), "Figure 1 – Le portique de rinçage, au club de va'a", 145)
        + `<p>Après chaque sortie en mer, une pirogue doit être rincée à l'eau douce : le sel abîme la coque et les attaches. Un club de Papara a installé un portique automatique. Le rameur pose la pirogue sur deux chevalets et passe son badge à la borne : le portique avance le long de la coque en l'arrosant, fait une pause, revient, puis laisse la pirogue s'égoutter.</p>
<p>L'eau vient de la pluie, gardée dans une cuve. Les pirogues n'ont pas toutes la même taille : V1 pour un rameur, V3 pour trois, V6 pour six (figure 1). La figure 2 donne les exigences du portique, la figure 3 son architecture et la figure 4 ses caractéristiques.</p>`
        + fig(O.exigences({ nom: ["Rincer", "les pirogues"], txt: "Rincer chaque pirogue à l'eau douce, sans gaspiller et sans danger" }, [
          ["Durée", "1.1", `Terminer un cycle en ${P.Tmax}\u00a0s au plus pour une pirogue V6, égouttage compris`],
          ["Eau", "1.2", `Utiliser au plus ${P.Vmax}\u00a0L pour une pirogue V1`],
          ["Arrêt d'urgence", "1.3", `Arrêter le portique en ${P.dmax}\u00a0mm au plus`],
          ["Accès", "1.4", "Refuser un badge inconnu"],
          ["Réserve", "1.5", `Ne pas lancer de rinçage avec moins de ${P.S}\u00a0L dans la cuve`]], "Diagramme des exigences : l'exigence 1, rincer les pirogues, est décomposée en durée (1.1), eau (1.2), arrêt d'urgence (1.3), accès (1.4) et réserve (1.5)"), "Figure 2 – Diagramme des exigences du portique (extrait)", 150)
        + fig(ibd(), "Figure 3 – Diagramme de blocs internes du portique", 138)
        + O.caracteristiques([
          ["Portique", [["Vitesse à l'aller", `${val(P.v1)} m/s`], ["Vitesse au retour", `${val(P.v2)} m/s`], ["Longueur à parcourir pour une pirogue V6", `${val(P.L)} m`]]],
          ["Arrosage", [["Débit de la pompe", `${P.Q} L/min`]]],
          ["Programme", [["Temporisations", "figure 5"], ["Durée entre deux lectures du bouton d'arrêt", `${P.Te} ms`]]]], "Figure 4 – Caractéristiques du portique"),
      parties: [
        { titre: "Partie A · Le cycle de rinçage",
          objectif: "L'objectif de cette partie est de suivre le fonctionnement du portique, puis de vérifier la durée d'un cycle (exigence 1.1).",
          intro: `<p>Le diagramme d'états de la figure 5 décrit le fonctionnement du portique.</p>` + fig(etats(P), "Figure 5 – Diagramme d'états du portique", 148) + journal(P, c), questions: Q.slice(0, 4) },
        { titre: "Partie B · Un badge, un rinçage",
          objectif: "L'objectif de cette partie est de lire les échanges entre la borne, la carte et le portique, puis de vérifier la consommation d'eau (exigence 1.2).",
          intro: `<p>Le diagramme de séquence de la figure 7 montre les messages échangés quand un rameur passe son badge.</p>` + fig(sequence(P), "Figure 7 – Diagramme de séquence d'un passage de badge", 146), questions: Q.slice(4, 8) },
        { titre: "Partie C · Le programme de la carte",
          objectif: "L'objectif de cette partie est de compléter le programme, de trouver un défaut, puis de vérifier l'arrêt d'urgence (exigence 1.3).",
          intro: `<p>La figure 8 donne un extrait du programme. Au départ, etat vaut "ATTENTE". Les variables badge, fin_aller et fin_retour valent True quand l'événement vient d'arriver.</p>` + programme(P), questions: Q.slice(8) }
      ]
    };
    return { DS, c, P };
  }

  window.DSB_SUJETS = window.DSB_SUJETS || [];
  window.DSB_SUJETS.push({ id: "ds13", ds: "DS 13", module: "dsb-ds13", titre: "Portique qui rince les pirogues", duree_min: 60,
    notions: ["ana-comportement"], REF, make, tirage, prep: "ds13",
    /* figure jointe à un signalement */
    figure: (P, c, q) => (/^B/.test(q.n) ? sequence(P) : etats(P)) });
})();
