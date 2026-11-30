/* Projet planeur, Seconde SI : « Vérifie que tu as compris » (29 novembre, « des questions pour vérifier s'il a compris les
   lectures »). Les missions de lecture ne se cochent plus d'un simple « C'est fait » : la règle du jeu et le cahier des charges
   (0a), les notions 1 à 3 (1d), le vocabulaire de l'ingénieur (2d), les notions 4 à 7 (5n). « J'ai lu : je vérifie → » ouvre
   quelques questions tirées au hasard, chacune avec son dessin quand il aide. Une mauvaise réponse ne fait rien perdre :
   « Relis ce passage » met en lumière, dans la page, la phrase qui donne la réponse ; l'élève répond de nouveau. Toutes justes :
   la mission est faite (et ses erreurs sont gardées dans son projet, D.lu, pour le professeur). Fermer, c'est « plus tard » :
   d'autres questions la prochaine fois. La page fournit window.PLANEUR_MISSIONS (cocher, lu, relire) ; la barre de mission
   (points.js) affiche le bouton. */
(function (g) {
  "use strict";
  const hasard = (n) => Math.floor(Math.random() * n), pick = (a) => a[hasard(a.length)];
  const melange = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = hasard(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const fr = (x) => String(x).replace(".", ",");
  const svg = (w, h, alt, corps, max) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${max || w + 40}px;width:100%;display:block;margin:2px 0 8px" role="img" aria-label="${alt}">${corps}</svg>`;
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 11}" fill="${o.c || "currentColor"}" text-anchor="${o.a || "start"}"${o.g ? ' font-weight="700"' : ""}${o.h ? ' style="stroke:var(--paper,#fff);stroke-width:3.5px;paint-order:stroke;stroke-linejoin:round"' : ""}>${t}</text>`;
  // une fraction écrite en entier, numérateur au-dessus du trait (jamais de signe ÷)
  const frac = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  const pointe = (x, y, a, c) => { const r = a * Math.PI / 180, p = (d, k) => `${(x - 9 * Math.cos(r + k)).toFixed(1)} ${(y - 9 * Math.sin(r + k)).toFixed(1)}`; return `<path d="M${x} ${y} L${p(0, 0.45)} L${p(0, -0.45)} Z" fill="${c}"/>`; };
  const fleche = (x1, y1, x2, y2, c, w = 2.2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>${pointe(x2, y2, Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, c)}`;
  // un planeur vu de côté, le nez à gauche (x0 : le nez, k : l'échelle)
  const profil = (x0, y0, k = 1, c = "currentColor") => `<g fill="none" stroke="${c}" stroke-width="${2 / k}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${x0} ${y0}) scale(${k})">
    <path d="M0 12 q3 -9 16 -9 h196 v-22 l-12 0 -10 22"/><path d="M0 12 q2 5 10 5 h202 v-8"/><path d="M70 0 l52 4" stroke-width="${5 / k}"/><path d="M190 10 h26" stroke-width="${4 / k}"/></g>`;
  const lieu = (onglet, carte, el) => ({ onglet, carte, el });

  /* ---------- 0a : la règle du jeu et le cahier des charges ---------- */
  const troisLancers = (L) => { const max = Math.max(...L) + 1, X = (m) => 26 + m * (290 / max);
    let s = `<line x1="26" y1="62" x2="${X(max)}" y2="62" stroke="currentColor" stroke-width="1.5"/><line x1="26" y1="18" x2="26" y2="70" stroke="currentColor" stroke-width="3"/>${T(30, 14, "ligne de départ", { t: 10 })}`;
    for (let m = 1; m <= max; m++) s += `<line x1="${X(m)}" y1="59" x2="${X(m)}" y2="65" stroke="currentColor"/>${T(X(m), 78, m + " m", { t: 9, a: "middle" })}`;
    const yL = {}; let px = -99, haut = false;
    L.map((d, i) => [d, i]).sort((a, b) => a[0] - b[0]).forEach(([d, i]) => { haut = X(d) - px < 46 ? !haut : false; yL[i] = haut ? 38 : 52; px = X(d); });
    L.forEach((d, i) => { s += `<path d="M26 40 Q${((26 + X(d)) / 2).toFixed(0)} ${10 + i * 5} ${X(d)} 62" fill="none" stroke="#1d3f7a" stroke-width="1.5" stroke-dasharray="5 4"/><circle cx="${X(d)}" cy="62" r="4.5" fill="#b42318"/>`; });
    L.forEach((d, i) => { s += T(X(d), yL[i], "lancer " + (i + 1), { t: 9, a: "middle", c: "#b42318", g: 1, h: 1 }); });
    return svg(330, 84, "Trois lancers du même planeur, et l'endroit où chacun touche le sol", s); };
  const mesureAB = svg(330, 88, "Le planeur touche le sol au point A, puis glisse jusqu'au point B", `<line x1="10" y1="64" x2="320" y2="64" stroke="currentColor" stroke-width="1.5"/><line x1="26" y1="20" x2="26" y2="72" stroke="currentColor" stroke-width="3"/>${T(30, 14, "ligne de départ", { t: 10 })}
    <path d="M26 40 Q120 12 210 64" fill="none" stroke="#1d3f7a" stroke-width="2" stroke-dasharray="5 4"/><path d="M210 64 H288" stroke="#1d3f7a" stroke-width="3"/>${T(249, 56, "il glisse…", { t: 9, a: "middle" })}
    <circle cx="210" cy="64" r="5.5" fill="#b42318"/>${T(210, 84, "A", { a: "middle", g: 1, c: "#b42318", t: 13 })}<circle cx="288" cy="64" r="5.5" fill="#8a5a00"/>${T(288, 84, "B", { a: "middle", g: 1, c: "#8a5a00", t: 13 })}`);
  const facons = svg(330, 104, "Trois façons de lancer depuis la ligne : vers le haut, à plat, vers le bas", `<line x1="10" y1="98" x2="320" y2="98" stroke="currentColor"/><line x1="26" y1="18" x2="26" y2="102" stroke="currentColor" stroke-width="3"/>${T(30, 12, "ligne de départ", { t: 10 })}
    ${[[-24, "vers le haut ?"], [0, "à plat ?"], [16, "vers le bas ?"]].map(([a, t]) => { const r = a * Math.PI / 180, x2 = 40 + 120 * Math.cos(r), y2 = 56 + 120 * Math.sin(r); return fleche(40, 56, +x2.toFixed(1), +y2.toFixed(1), "#1d3f7a") + T(+x2.toFixed(1) + 8, +y2.toFixed(1) + 4, t, { t: 10 }); }).join("")}`);
  const vueDessus = (x) => svg(330, 122, `Planeur vu de dessus : son aile mesure ${x} mm d'un bout à l'autre`, `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="158" y="26" width="14" height="90" rx="6"/><rect x="40" y="44" width="250" height="22" rx="4"/><rect x="130" y="102" width="70" height="10" rx="3"/></g>
    <g stroke="#b42318" stroke-width="1.5"><line x1="40" y1="34" x2="290" y2="34"/><line x1="40" y1="28" x2="40" y2="40"/><line x1="290" y1="28" x2="290" y2="40"/></g>${T(100, 24, "envergure : " + x + " mm", { a: "middle", c: "#b42318", g: 1 })}`);
  const balance = (m) => svg(280, 112, `Le planeur, avec son lest, posé sur une balance qui affiche ${m}`, `<rect x="50" y="60" width="180" height="42" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="104" y="70" width="72" height="24" rx="3" fill="#14213d"/>${T(140, 87, m, { a: "middle", c: "#9be3b5", g: 1, t: 14 })}<rect x="60" y="52" width="160" height="8" rx="3" fill="none" stroke="currentColor" stroke-width="2"/>
    ${profil(74, 34, 0.6, "#1d3f7a")}${T(140, 14, "le planeur, lest compris", { t: 10, a: "middle" })}`);
  const poses = svg(330, 104, "Deux façons de poser une pièce sur le plateau de l'imprimante : A à plat, B debout", `<g stroke="currentColor" stroke-width="2" fill="none"><line x1="10" y1="84" x2="150" y2="84"/><line x1="180" y1="84" x2="320" y2="84"/><rect x="25" y="78" width="110" height="6"/><rect x="246" y="14" width="6" height="70"/></g>
    ${T(80, 100, "A : à plat", { a: "middle", g: 1 })}${T(249, 100, "B : debout", { a: "middle", g: 1 })}${T(80, 66, "la pièce", { t: 9, a: "middle" })}`);
  const couches = svg(330, 96, "Des couches de 0,2 mm empilées les unes sur les autres", [0, 1, 2, 3].map((i) => `<rect x="40" y="${62 - i * 12}" width="180" height="11" rx="2" fill="#f08c00" fill-opacity="${0.25 + i * 0.12}" stroke="currentColor" stroke-width="1"/>`).join("") +
    `<line x1="20" y1="86" x2="240" y2="86" stroke="currentColor" stroke-width="2"/>${T(130, 96, "le plateau de l'imprimante", { t: 9, a: "middle" })}<g stroke="currentColor"><line x1="230" y1="62" x2="230" y2="73"/><line x1="226" y1="62" x2="234" y2="62"/><line x1="226" y1="73" x2="234" y2="73"/></g>${T(238, 71, "1 couche = 0,2 mm", { t: 10, g: 1 })}`);
  const troisPieces = svg(330, 92, "Les trois pièces du planeur : le fuselage, l'aile et le stabilisateur", `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${profil(16, 30, 0.62).replace(/<path d="M70 0 l52 4"[^>]*\/>|<path d="M190 10 h26"[^>]*\/>/g, "")}<rect x="190" y="20" width="120" height="14" rx="4"/><rect x="220" y="56" width="60" height="9" rx="3"/></g>
    ${T(84, 70, "le fuselage", { t: 10, a: "middle" })}${T(250, 50, "l'aile", { t: 10, a: "middle" })}${T(250, 82, "le stabilisateur", { t: 10, a: "middle" })}`);
  const REGLE = [
    () => { const L = melange(pick([[4, 5, 6], [3, 5, 7], [5, 6, 7], [4, 6, 8]])), m = (L[0] + L[1] + L[2]) / 3;
      return { img: troisLancers(L), q: `Ton planeur fait ces trois lancers : <b>${L[0]} m</b>, <b>${L[1]} m</b> et <b>${L[2]} m</b>. Quelle distance compte pour ton équipe ?`,
        bonne: `La moyenne des trois : ${fr(m)} m`, autres: [`La plus longue : ${Math.max(...L)} m`, `La plus courte : ${Math.min(...L)} m`, `La somme des trois : ${L[0] + L[1] + L[2]} m`],
        pourquoi: `On garde la <b>moyenne</b> des trois distances : ${frac(L.join(" + "), "3")} = ${fr(m)} m. Un seul beau lancer ne suffit pas.`, relis: lieu("defi", "#regle", "#regle li:nth-child(2)") }; },
    () => ({ img: mesureAB, q: "Le planeur touche le sol en <b>A</b>, puis glisse jusqu'en <b>B</b>. Jusqu'où mesure-t-on la distance ?",
      bonne: "Jusqu'au point A, le premier endroit où il touche le sol", autres: ["Jusqu'au point B, là où il s'arrête", "Jusqu'au point le plus haut du vol", "Jusqu'à l'endroit où se tient le lanceur"],
      pourquoi: "La distance va de la ligne de départ jusqu'au <b>premier point où le planeur touche le sol</b> : ce qu'il glisse ensuite ne compte pas.", relis: lieu("defi", "#regle", "#regle li:nth-child(5)") }),
    () => ({ img: facons, q: "Comment as-tu le droit de lancer ton planeur ?",
      bonne: "Comme je veux : vers le haut, à plat ou vers le bas. Seule la distance compte", autres: ["Seulement à plat, sinon le lancer ne compte pas", "Seulement vers le haut", "Le plus fort possible, sinon le lancer ne compte pas"],
      pourquoi: "<b>Lance comme tu veux</b>, les pieds derrière la ligne : à ton équipe de trouver le lancer qui va le plus loin.", relis: lieu("defi", "#regle", "#regle li:nth-child(3)") }),
    () => ({ img: "", q: "Pour les trois lancers d'un planeur, qui lance ?",
      bonne: "Le même élève de l'équipe, les trois fois", autres: ["Un élève différent à chaque lancer", "Le professeur", "N'importe qui de la classe"],
      pourquoi: "Le <b>même élève</b> lance les trois fois, avec le même geste : comme ça, on compare vraiment les planeurs, pas les lanceurs.", relis: lieu("defi", "#regle", "#regle li:nth-child(2)") }),
    () => ({ img: "", q: "Combien de versions de ton planeur as-tu le droit de faire ?",
      bonne: "Deux : la version 1, puis une version 2 améliorée après les essais", autres: ["Une seule", "Autant que je veux", "Trois, une par élève"],
      pourquoi: "Deux versions : la <b>version 1</b>, puis la <b>version 2</b>, améliorée grâce à tes essais.", relis: lieu("defi", "#regle", "#regle li:nth-child(6)") }),
    () => ({ img: "", q: "Si le professeur décide que le concours se fait <b>à la catapulte</b>, qu'est-ce que ça change ?",
      bonne: "Tous les planeurs partent dans les mêmes conditions : seul le planeur fait la différence", autres: ["On lance encore plus fort", "La distance ne compte plus", "Chaque équipe fabrique sa catapulte"],
      pourquoi: "À la catapulte, même hauteur, même vitesse, même direction pour tous : c'est le <b>planeur</b> qui fait la différence, pas le lanceur.", relis: lieu("defi", "#regle", "#regle li:nth-child(4)") })];
  const CDC = [
    () => { const x = pick([180, 200, 210, 220, 230]), ok = x <= 210;
      return { img: vueDessus(x), q: `L'aile de ce planeur mesure <b>${x} mm</b> d'un bout à l'autre. Respecte-t-il le cahier des charges ?`,
        bonne: ok ? "Oui : l'envergure ne doit pas dépasser 210 mm" : "Non : l'envergure ne doit pas dépasser 210 mm", autres: [ok ? "Non : l'envergure ne doit pas dépasser 210 mm" : "Oui : l'envergure ne doit pas dépasser 210 mm", "Oui : il n'y a pas de limite pour l'aile", "Non : l'aile doit faire exactement 100 mm"],
        pourquoi: `Ligne C1 : envergure de <b>210 mm maximum</b>, la taille du plateau de l'imprimante. ${x} mm ${ok ? "≤" : ">"} 210 mm.`, relis: lieu("defi", "#cdc", "#cdc tr:nth-child(2)") }; },
    () => { const m = pick([26, 28, 29, 31, 32, 34]), ok = m <= 30;
      return { img: balance(m + " g"), q: `Avec son lest dans le nez, ton planeur pèse <b>${m} g</b>. Respecte-t-il le cahier des charges ?`,
        bonne: ok ? "Oui : 30 g maximum, lest compris" : "Non : 30 g maximum, lest compris", autres: [ok ? "Non : 30 g maximum, lest compris" : "Oui : 30 g maximum, lest compris", "Oui : le lest ne compte pas dans la masse", "Non : il doit peser exactement 20 g"],
        pourquoi: `Ligne C3 : masse totale de <b>30 g maximum, lest compris</b>. ${m} g ${ok ? "≤" : ">"} 30 g.`, relis: lieu("defi", "#cdc", "#cdc tr:nth-child(4)") }; },
    () => ({ img: poses, q: "Comment chaque pièce doit-elle être posée sur le plateau de l'imprimante ?",
      bonne: "À plat (A), sans support", autres: ["Debout (B)", "En biais, avec des supports", "Peu importe"],
      pourquoi: "Ligne C7 : chaque pièce <b>à plat, sans support</b> : c'est rapide, et ça ne rate pas.", relis: lieu("defi", "#cdc", "#cdc tr:nth-child(8)") }),
    () => { const bon = pick([0.4, 0.6, 0.8, 1]), faux = melange([0.3, 0.5, 0.7, 0.9]).slice(0, 3);
      return { img: couches, q: "Quelle épaisseur peut-on donner à une pièce ?", bonne: fr(bon) + " mm", autres: faux.map((x) => fr(x) + " mm"),
        pourquoi: `Ligne C6 : l'épaisseur est un <b>multiple de 0,2 mm</b>, parce que l'imprimante dépose des couches de 0,2 mm. ${fr(bon)} mm = ${Math.round(bon / 0.2)} couches.`, relis: lieu("defi", "#cdc", "#cdc tr:nth-child(7)") }; },
    () => ({ img: troisPieces, q: "De combien de pièces est fait le planeur, et comment tiennent-elles ensemble ?",
      bonne: "Trois pièces (fuselage, aile, stabilisateur), emboîtées par des fentes, sans colle", autres: ["Deux pièces collées", "Quatre pièces vissées", "Une seule pièce, imprimée d'un coup"],
      pourquoi: "Ligne C4 : <b>3 pièces</b>, fuselage, aile et stabilisateur, montées <b>sans colle</b>, par les fentes.", relis: lieu("defi", "#cdc", "#cdc tr:nth-child(5)") }),
    () => ({ img: "", q: "Pourquoi l'envergure et la longueur sont-elles limitées à <b>210 mm</b> ?",
      bonne: "C'est la taille du plateau de l'imprimante", autres: ["Pour que le planeur aille moins loin", "Pour qu'il coûte moins cher", "Pour qu'il rentre dans un sac"],
      pourquoi: "Lignes C1 et C2 : une pièce plus grande que le <b>plateau de l'imprimante</b> ne peut pas être imprimée d'un seul morceau.", relis: lieu("defi", "#cdc", "#cdc tr:nth-child(2)") })];

  /* ---------- 1d : notions 1 à 3 (les forces, la finesse, le centre de gravité) ---------- */
  const forces = (n) => svg(330, 120, "Un planeur en vol avec trois flèches numérotées", profil(40, 54, 1.1) +
    fleche(132, 54, 132, 16, "#146c43") + T(140, 22, n.portance, { c: "#146c43", g: 1, t: 13 }) + fleche(150, 76, 150, 112, "#b42318") + T(158, 110, n.poids, { c: "#b42318", g: 1, t: 13 }) +
    fleche(262, 40, 312, 40, "#8a5a00") + T(300, 30, n.trainee, { c: "#8a5a00", g: 1, t: 13 }) + fleche(30, 96, 4, 96, "currentColor", 1.5) + T(36, 100, "sens du vol", { t: 9 }));
  const glisse = (f) => { const X = (m) => 30 + m * 35, px = +X(f * 0.3).toFixed(1), py = 45;
    let s = `<line x1="20" y1="80" x2="320" y2="80" stroke="currentColor" stroke-width="1.5"/><line x1="30" y1="30" x2="30" y2="80" stroke="currentColor"/>${T(24, 59, "1 m", { a: "end", g: 1 })}`;
    for (let m = 1; m <= 8; m++) s += `<line x1="${X(m)}" y1="77" x2="${X(m)}" y2="83" stroke="currentColor"/>${T(X(m), 95, m + " m", { t: 9, a: "middle" })}`;
    return svg(330, 100, `Un planeur lâché à 1 mètre de haut, avec une finesse de ${f} : il commence à descendre en planant. Où touchera-t-il le sol ?`, s + fleche(30, 30, px, py, "#1d3f7a") + `<circle cx="30" cy="30" r="4" fill="currentColor"/>${T(px + 10, py - 2, "il plane… où se pose-t-il ?", { t: 10, c: "#b42318", g: 1 })}`); };
  const posG = svg(330, 104, "Un planeur avec trois positions possibles du centre de gravité : A près du nez, B sous l'avant de l'aile, C vers la queue", profil(30, 44, 1.2) +
    [["A", 44], ["B", 134], ["C", 238]].map(([l, x]) => `<circle cx="${x}" cy="62" r="7" fill="#fff" stroke="#b42318" stroke-width="2"/>${T(x, 92, l, { a: "middle", g: 1, c: "#b42318", t: 14 })}`).join("") + T(150, 18, "l'aile", { t: 10, a: "middle" }));
  const cabre = svg(330, 92, "Le planeur lève le nez, ralentit, puis tombe", `<line x1="10" y1="80" x2="320" y2="80" stroke="currentColor" stroke-width="1.5"/><path d="M20 62 Q90 0 150 22 Q178 32 170 80" fill="none" stroke="#b42318" stroke-width="2.4" stroke-dasharray="6 4"/>${T(92, 12, "il monte…", { t: 10, a: "middle", c: "#b42318" })}${T(200, 40, "ralentit…", { t: 10, c: "#b42318" })}${T(186, 74, "et tombe", { t: 10, c: "#b42318" })}`);
  const NOMS = { portance: "la portance", poids: "le poids", trainee: "la traînée" };
  const N13 = [
    () => { const num = melange(["①", "②", "③"]), n = { portance: num[0], poids: num[1], trainee: num[2] }, k = pick(["portance", "poids", "trainee"]), li = { portance: 1, poids: 2, trainee: 3 }[k];
      return { img: forces(n), q: `Sur ce planeur en vol, quelle flèche représente <b>${NOMS[k]}</b> ?`, bonne: "La flèche " + n[k], autres: Object.keys(n).filter((x) => x !== k).map((x) => "La flèche " + n[x]).concat(["Aucune des trois"]),
        pourquoi: { portance: "La <b>portance</b> pousse vers le haut : elle vient de l'aile.", poids: "Le <b>poids</b> tire vers le bas.", trainee: "La <b>traînée</b> freine : elle est dirigée vers l'arrière, à l'opposé du sens du vol." }[k], relis: lieu("comprendre", "#n1", `#n1 li:nth-child(${li})`) }; },
    () => ({ img: "", q: "La portance, qui tient le planeur en l'air, n'existe que si…",
      bonne: "le planeur avance", autres: ["le planeur est lourd", "le planeur est posé sur la table", "il y a beaucoup de lest dans le nez"],
      pourquoi: "La portance vient de l'aile, et <b>seulement quand le planeur avance</b> : l'air doit passer sur l'aile.", relis: lieu("comprendre", "#n1", "#n1 li:nth-child(1)") }),
    () => { const f = pick([4, 5, 6]);
      return { img: glisse(f), q: `Ce planeur a une finesse de <b>${f}</b>. Lâché à <b>1 m</b> de haut, où se pose-t-il ?`, bonne: `À ${f} m`, autres: ["À 1 m", `À ${f + 1} m`, `À ${fr(1 / f === 0.25 ? 0.25 : Math.round(100 / f) / 100)} m`],
        pourquoi: `Une finesse de ${f} veut dire : <b>${f} m en avant pour 1 m de descente</b>.`, relis: lieu("comprendre", "#n2", "#n2 .formule + p") }; },
    () => ({ img: "", q: "Qu'est-ce qui améliore la finesse de ton planeur ?",
      bonne: "Moins de traînée, et une aile longue et étroite", autres: ["Plus de lest dans le nez", "Un planeur plus lourd", "Une aile courte et large"],
      pourquoi: "Ce qui améliore la finesse : <b>moins de traînée</b> (fuselage fin, pièces propres) et une <b>aile longue et étroite</b>.", relis: lieu("comprendre", "#n2", "#n2 .astuce") }),
    () => ({ img: posG, q: "Où doit se trouver le centre de gravité G de ce planeur ?",
      bonne: "En B : sous l'aile, vers son avant", autres: ["En A : tout près du nez", "En C : vers la queue", "N'importe où, ça ne change rien"],
      pourquoi: "G doit être <b>sous l'aile, vers son premier tiers</b>. Trop en avant (A), il pique ; trop en arrière (C), il cabre.", relis: lieu("comprendre", "#n3", "#n3 .pl-trio") }),
    () => ({ img: cabre, q: "Ton planeur fait ce vol : il <b>lève le nez, ralentit, puis tombe</b>. Que fais-tu ?",
      bonne: "J'ajoute un peu de lest dans le nez (1 à 3 g)", autres: ["J'enlève du lest du nez", "Je le lance plus fort", "Je ne change rien"],
      pourquoi: "Il cabre : G est trop en arrière. Un peu de <b>lest dans le nez</b> avance G. Pas assez, il cabre ; trop, il pique.", relis: lieu("comprendre", "#n3", "#n3 .astuce") }),
    () => ({ img: "", q: "Comment trouves-tu le centre de gravité G de ton planeur ?",
      bonne: "Je le pose en équilibre sur un doigt : G est juste au-dessus", autres: ["Je le pèse sur la balance", "Je mesure le milieu du fuselage", "Je regarde où est l'aile"],
      pourquoi: "G est le point où le planeur <b>tient en équilibre</b> : posé sur un doigt, G est juste au-dessus.", relis: lieu("comprendre", "#n3", "#n3 .pl-img + p") })];

  /* ---------- 2d : le vocabulaire de l'ingénieur ---------- */
  const plateau = svg(260, 120, "Le plateau carré de l'imprimante, de 210 mm de côté", `<rect x="70" y="8" width="86" height="86" fill="#f08c00" fill-opacity=".15" stroke="currentColor" stroke-width="2"/>${T(113, 56, "plateau", { t: 10, a: "middle" })}<g stroke="currentColor"><line x1="70" y1="102" x2="156" y2="102"/><line x1="164" y1="8" x2="164" y2="94"/></g>${T(113, 116, "210 mm", { t: 10, a: "middle" })}${T(170, 56, "210 mm", { t: 10 })}`);
  const MOTS = [["Le besoin", "Ce à quoi le produit doit servir", 2], ["Une fonction", "Ce que le produit doit faire", 3], ["Une exigence", "Une fonction avec un chiffre qu'on peut vérifier", 4], ["Une contrainte", "Une limite imposée, qu'on ne choisit pas", 5],
    ["Le coût", "Ce qu'il faut dépenser pour le faire", 6], ["La valeur", "Ce qu'il apporte à celui qui s'en sert", 7], ["Une amélioration", "On rend meilleur ce qui existe déjà", 8], ["Une innovation de rupture", "Une idée qui change la façon de faire", 9], ["Une maquette", "Elle sert à montrer une idée et à en discuter", 10], ["Un prototype", "Le premier objet réel, qu'on teste", 11]];
  const mot = (i, q, img, sauf = []) => () => { const M = MOTS[i], autres = melange(MOTS.filter((_, j) => j !== i && sauf.indexOf(j) < 0)).slice(0, 3).map((x) => x[0]);          // sauf : des mots trop proches, qui prêteraient à confusion
    return { img: img || "", q, bonne: M[0], autres, pourquoi: `<b>${M[0]}</b> : ${M[1].charAt(0).toLowerCase() + M[1].slice(1)}.`, relis: lieu("defi", "#vocab", `#vocab tr:nth-child(${M[2]})`) }; };
  const VOC = [[mot(0, "« Un planeur lancé à la main, qui va le plus loin possible. » Pour notre projet, c'est…", "", [5])],
    [mot(1, "« Planer », « rester stable », « résister au lancer » : chacune de ces trois choses est…", "", [2])],
    [mot(2, "« Une masse de 30 g maximum. » C'est…", balance("30 g max"), [3]), mot(3, "« La taille du plateau de l'imprimante, qu'on ne choisit pas. » C'est…", plateau, [2])],
    [mot(9, "Ta version 1, le premier planeur réel que tu vas tester, c'est…", "", [6]), mot(8, "Ton dessin de l'onglet « Créer », pour montrer ton idée à l'équipe, c'est…", "", [9]), mot(6, "Ta version 2, meilleure que la version 1, c'est…", "", [9]), mot(7, "L'impression 3D, qui fabrique une pièce sans moule ni outil, c'est…", "", [6]), mot(4, "Le fil, l'électricité et le temps pour fabriquer ton planeur, c'est…", "", [5])]];

  /* ---------- 5n : notions 4 à 7 (charge alaire, stabilité, calage, forme de l'aile) ---------- */
  const charge = svg(330, 114, "Deux planeurs de même masse vus de dessus : l'un avec une petite aile, l'autre avec une grande aile", `<g fill="none" stroke-width="2" stroke-linejoin="round"><g stroke="currentColor"><rect x="66" y="24" width="10" height="70" rx="4"/><rect x="236" y="24" width="10" height="70" rx="4"/></g>
    <rect x="31" y="42" width="80" height="18" rx="3" stroke="#1d3f7a"/><rect x="171" y="38" width="140" height="26" rx="3" stroke="#1d3f7a"/></g>${T(71, 110, "planeur 1 : 25 g", { t: 10, a: "middle", g: 1 })}${T(241, 110, "planeur 2 : 25 g", { t: 10, a: "middle", g: 1 })}${T(71, 16, "petite aile", { t: 10, a: "middle" })}${T(241, 16, "grande aile", { t: 10, a: "middle" })}`);
  const stab3 = svg(330, 104, "Trois parties du planeur repérées A, B et C : vu de côté, A la partie verticale à l'arrière et C la petite aile arrière ; vu de face, B l'aile en V", `<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <line x1="20" y1="58" x2="160" y2="58" stroke-width="3"/><line x1="50" y1="53" x2="86" y2="55" stroke-width="5"/><line x1="130" y1="57" x2="160" y2="57" stroke="#b42318" stroke-width="5"/><path d="M160 58 v-28 l-12 0 -10 26" stroke="#b42318" stroke-width="3"/>
      <polyline points="196,46 250,62 304,46" stroke="#b42318" stroke-width="5"/><circle cx="250" cy="64" r="5" stroke-width="2"/><line x1="250" y1="59" x2="250" y2="40" stroke-width="2"/></g>
    ${T(152, 22, "A", { g: 1, c: "#b42318", t: 14, a: "middle" })}${T(145, 80, "C", { g: 1, c: "#b42318", t: 14, a: "middle" })}${T(196, 36, "B", { g: 1, c: "#b42318", t: 14, a: "middle" })}${T(90, 98, "vu de côté", { t: 10, a: "middle" })}${T(250, 98, "vu de face", { t: 10, a: "middle" })}`);
  const cloche = svg(330, 90, "Le planeur bien équilibré monte en cloche", `<line x1="10" y1="80" x2="320" y2="80" stroke="currentColor" stroke-width="1.5"/><path d="M20 66 Q110 -10 190 40 Q214 56 212 80" fill="none" stroke="#b42318" stroke-width="2.4" stroke-dasharray="6 4"/>${T(110, 14, "il monte en cloche…", { t: 10, a: "middle", c: "#b42318" })}`);
  const deuxAiles = svg(340, 126, "Deux ailes de même surface vues de dessus, à la même échelle : A longue et étroite (210 par 32 mm), B courte et large (140 par 48 mm)", `<rect x="20" y="12" width="231" height="35" rx="3" fill="#1d3f7a" fill-opacity=".15" stroke="#1d3f7a" stroke-width="2"/>${T(135, 34, "aile A", { a: "middle", g: 1, c: "#1d3f7a" })}${T(260, 34, "210 × 32 mm", { t: 10 })}
    <rect x="20" y="62" width="154" height="53" rx="3" fill="#1d3f7a" fill-opacity=".15" stroke="#1d3f7a" stroke-width="2"/>${T(97, 92, "aile B", { a: "middle", g: 1, c: "#1d3f7a" })}${T(184, 92, "140 × 48 mm", { t: 10 })}`);
  const N47 = [
    [() => ({ img: charge, q: "Ces deux planeurs ont la même masse. Lequel a la plus petite charge alaire ?",
        bonne: "Le planeur 2, à la grande aile : chaque cm² d'aile porte moins", autres: ["Le planeur 1, à la petite aile", "Ils ont la même, puisqu'ils ont la même masse", "On ne peut pas savoir"],
        pourquoi: `Charge alaire = ${frac("masse", "surface de l'aile")}. Même masse, plus grande aile : <b>chaque cm² porte moins</b>.`, relis: lieu("comprendre", "#n4", "#n4 .formule") }),
     () => ({ img: "", q: "Une petite charge alaire permet au planeur de…",
        bonne: "voler lentement sans tomber", autres: ["aller plus vite", "piquer du nez", "porter plus de lest"],
        pourquoi: "Plus la charge alaire est <b>petite</b>, plus le planeur peut voler <b>lentement sans tomber</b>.", relis: lieu("comprendre", "#n4", "#n4 .formule + p") })],
    [() => ({ img: stab3, q: "Quelle partie garde le planeur dans l'axe, sans partir à gauche ou à droite ?",
        bonne: "A, la dérive", autres: ["B, l'aile en V", "C, le stabilisateur", "Aucune des trois"],
        pourquoi: "La <b>dérive</b>, la partie verticale à l'arrière, garde le planeur dans l'axe gauche-droite.", relis: lieu("comprendre", "#n5", "#n5 li:nth-child(2)") }),
     () => ({ img: stab3, q: "Quelle partie remet le planeur à plat quand il penche sur le côté ?",
        bonne: "B, l'aile en V", autres: ["A, la dérive", "C, le stabilisateur", "Aucune des trois"],
        pourquoi: "Une <b>aile en V</b> (les bouts plus hauts que le milieu) le remet à plat quand il penche.", relis: lieu("comprendre", "#n5", "#n5 li:nth-child(3)") }),
     () => ({ img: stab3, q: "Quelle partie ramène le nez à plat quand il monte ou descend tout seul ?",
        bonne: "C, le stabilisateur", autres: ["A, la dérive", "B, l'aile en V", "Aucune des trois"],
        pourquoi: "Le <b>stabilisateur</b>, la petite aile arrière, agit comme les plumes d'une flèche : il ramène le nez à plat.", relis: lieu("comprendre", "#n5", "#n5 li:nth-child(1)") })],
    [() => ({ img: cloche, q: "Ton planeur est bien équilibré, mais il <b>monte en cloche</b> à chaque lancer. Que vérifies-tu ?",
        bonne: "La fente de l'aile : elle penche trop", autres: ["La fente de l'aile : elle ne penche pas assez", "La couleur du planeur", "La longueur de la dérive"],
        pourquoi: "C'est le <b>calage</b> : l'aile un peu relevée à l'avant. Trop, il monte en cloche ; pas assez, il descend trop vite.", relis: lieu("comprendre", "#n6", "#n6 .astuce") }),
     () => ({ img: "", q: "Le calage, c'est…",
        bonne: "La petite inclinaison de l'aile, un peu relevée à l'avant par rapport au stabilisateur", autres: ["Le lest dans le nez", "La colle qui tient l'aile", "La longueur du fuselage"],
        pourquoi: "L'aile est un peu relevée à l'avant : c'est le <b>calage</b>. Sans lui, l'aile ne porte pas assez et le planeur plonge.", relis: lieu("comprendre", "#n6", '#n6 [data-lab="calage"] + p') })],
    [() => ({ img: deuxAiles, q: "Ces deux ailes ont la même surface. Laquelle freine le moins ?",
        bonne: "L'aile A, longue et étroite", autres: ["L'aile B, courte et large", "Elles freinent pareil : elles ont la même surface", "La plus lourde"],
        pourquoi: "À surface égale, une aile <b>longue et étroite</b> freine moins : l'air s'échappe moins par les bouts.", relis: lieu("comprendre", "#n7", "#n7 .formule + p") }),
     () => ({ img: "", q: "Ton aile fait déjà 210 mm d'envergure, le maximum. Pour augmenter son allongement, tu peux…",
        bonne: "réduire la corde : une aile plus étroite", autres: ["l'allonger encore", "élargir la corde", "ajouter du lest"],
        pourquoi: `Allongement = ${frac("envergure", "corde")}. L'envergure est au maximum : il reste à <b>réduire la corde</b> (ou à effiler les bouts).`, relis: lieu("comprendre", "#n7", "#n7 .astuce") })]];

  // les lectures vérifiées : le nom, et comment tirer les questions (une liste de tas : on prend n questions dans chaque tas)
  const LECTURES = {
    "0a": { nom: "la règle du jeu et le cahier des charges", tas: [[REGLE, 2], [CDC, 2]] },
    "1d": { nom: "les forces, la finesse et le centre de gravité", tas: [[N13.slice(0, 2), 1], [N13.slice(2, 4), 1], [N13.slice(4), 1]] },
    "2d": { nom: "le vocabulaire de l'ingénieur", tas: VOC.map((t) => [t, 1]) },
    "5n": { nom: "la charge alaire, la stabilité, le calage et la forme de l'aile", tas: N47.map((t) => [t, 1]) }
  };
  const tirer = (L) => [].concat(...L.tas.map(([t, n]) => melange(t).slice(0, n))).map((f) => { const q = f(); const choix = melange([q.bonne].concat(q.autres.slice(0, 3))); return Object.assign(q, { choix, bonne: choix.indexOf(q.bonne) }); });

  /* ---------- le panneau des questions, posé sur la barre de mission ---------- */
  let P = null, E = null;
  const M = () => g.PLANEUR_MISSIONS || null;
  function panneau() {
    if (P) return P;
    P = document.createElement("div"); P.id = "mm-quiz"; P.className = "mm-quiz no-print"; P.hidden = true; P.setAttribute("role", "dialog"); P.setAttribute("aria-label", "Vérifie que tu as compris");
    document.body.appendChild(P);
    P.addEventListener("click", (ev) => {
      const c = ev.target.closest("[data-mq-c]"); if (c && !c.disabled) return repondre(+c.dataset.mqC);
      const a = ev.target.closest("[data-mq]"); if (!a) return;
      ({ fermer, suivante, relis, reprendre }[a.dataset.mq] || (() => {}))();
    });
    return P;
  }
  function ouvrir(id) {
    const L = LECTURES[id]; if (!L) return;
    E = { id, L, Q: tirer(L), k: 0, erreurs: 0, faux: new Set(), fini: false };
    panneau().hidden = false; document.documentElement.classList.add("mq-ouvert"); rendre();
  }
  function fermer() { if (!P) return; P.hidden = true; P.classList.remove("mq-replie"); document.documentElement.classList.remove("mq-ouvert"); E = null; }
  function rendre() {
    const q = E.Q[E.k];
    P.classList.remove("mq-replie");
    P.innerHTML = `<div class="mq-tete"><b>Vérifie que tu as compris</b><span class="mq-n">Question ${E.k + 1} sur ${E.Q.length}</span>
        <span class="mq-points" aria-hidden="true">${E.Q.map((_, i) => `<i class="${i < E.k ? "ok" : i === E.k ? "la" : ""}"></i>`).join("")}</span><button type="button" class="mq-x" data-mq="fermer" aria-label="Fermer : je répondrai plus tard" title="Plus tard">×</button></div>
      <div class="mq-corps">${q.img || ""}<p class="mq-q">${q.q}</p>
      <div class="mq-choix">${q.choix.map((c, i) => `<button type="button" data-mq-c="${i}"${E.faux.has(i) ? ' class="faux" disabled' : ""}>${c}</button>`).join("")}</div>
      <div class="mq-retour" hidden></div></div>
      <div class="mq-bande"><span>Relis le passage en jaune dans la page, puis réponds.</span><button type="button" class="btn" data-mq="reprendre">Je réponds →</button></div>`;
    P.scrollTop = 0;
  }
  function repondre(i) {
    const q = E.Q[E.k], r = P.querySelector(".mq-retour"), b = P.querySelector(`[data-mq-c="${i}"]`);
    if (i === q.bonne) {
      P.querySelectorAll("[data-mq-c]").forEach((x) => { x.disabled = true; }); b.classList.add("bon");
      const der = E.k === E.Q.length - 1;
      r.className = "mq-retour ok"; r.hidden = false;
      r.innerHTML = `<b>✓ Oui !</b> ${q.pourquoi}<div class="mq-b"><button type="button" class="btn" data-mq="suivante">${der ? "J'ai compris ✓" : "Question suivante →"}</button></div>`;
      r.querySelector("button").focus();
    } else {
      E.faux.add(i); E.erreurs++; b.classList.add("faux"); b.disabled = true;
      r.className = "mq-retour ko"; r.hidden = false;
      r.innerHTML = `<b>Pas tout à fait.</b> La réponse est dans ta lecture : relis le passage, puis choisis une autre réponse.<div class="mq-b"><button type="button" class="btn" data-mq="relis">Relis ce passage →</button></div>`;
    }
  }
  function suivante() {
    if (E.k < E.Q.length - 1) { E.k++; E.faux = new Set(); rendre(); return; }
    const { id, L, erreurs } = E;
    P.innerHTML = `<div class="mq-fin"><b>Bravo, tu as compris ✓</b><span>${L.nom.charAt(0).toUpperCase() + L.nom.slice(1)} : la mission est faite.</span></div>`;
    if (g.PLANEUR_LUMIERE && g.PLANEUR_LUMIERE.active()) g.PLANEUR_LUMIERE.eteindre();
    setTimeout(() => { fermer(); const m = M(); if (m) { if (m.lu) m.lu(id, { e: erreurs, t: Date.now() }); m.cocher(id); } }, 1300);
  }
  function relis() { const m = M(), q = E.Q[E.k]; if (m && m.relire) m.relire(q.relis, E.id); P.classList.add("mq-replie"); }
  function reprendre() { P.classList.remove("mq-replie"); }
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && P && !P.hidden) { ev.stopPropagation(); fermer(); } }, true);
  g.PLANEUR_LECTURES = { a: (id) => !!LECTURES[id], ouvrir, fermer, ouvert: () => !!P && !P.hidden, _tirer: (id) => (LECTURES[id] ? tirer(LECTURES[id]) : []) };          // _tirer : pour les essais
})(window);
