/* =====================================================================
   SI Papara — agrégation : prépa du mercredi, cycle 3 « Statique » (agreg/prepa.js)
   Tout le cycle 3 dans un seul fichier, chargé après les autres fichiers de la prépa :
     - les fiches des quatre chapitres (window.PREPA_FICHES) : liaisons et schéma cinématique, actions
       mécaniques et torseurs, principe fondamental de la statique, frottement et arc-boutement ;
     - les exercices des étapes (window.PREPA_ETAPES : N bases, B briques, CH chaînes ; window.PREPA_COURS :
       calculs) et les quatre étapes du cycle (CYCLES[3]) ;
     - les gestes de chacun des huit TD (window.PREPA_CIBLES) et le mercredi du cycle (9 décembre 2026).
   Les documents du formateur (cours, TD) sont dans le compartiment privé, avec programme-c3.json et
   textes-c3.json (agreg/site.js les lit à la suite de programme.json) : aucun texte du formateur ici.
   Exercices écrits pour le site, progressifs : niveau lycée, BTS, puis agrégation ; corrections pas à pas,
   « le pourquoi du comment », avec des dessins. Formats : ceux de agreg/prepa-fiches.js et prepa-etapes.js.
   Conventions du plan (x, y) : moments autour de z, positifs dans le sens trigonométrique ;
   transport du moment : M_B = M_A + BA ∧ R (« BABAR »), soit en plan M_B = M_A + (x_A − x_B)·Y − (y_A − y_B)·X.
   ===================================================================== */
(function () {
  'use strict';
  if (!window.PREPA_FICHES || !window.PREPA_ETAPES || !window.PREPA_CIBLES) return;
  const F = window.PREPA_FICHES, ET = window.PREPA_ETAPES, N = ET.N, B = ET.B, CH = ET.CH;
  const P = window.PREPA_COURS = window.PREPA_COURS || {};

  /* ---------- outils (les mêmes que dans les fiches et les étapes) ---------- */
  const melange = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; };
  const choix = (l, bonne, autres) => { const ch = melange([bonne].concat(autres)); return { l, ch, a: ch.indexOf(bonne) }; };
  const vf = (vrai) => ({ l: 'Vrai ou faux ?', ch: ['Vrai', 'Faux'], a: vrai ? 0 : 1 });
  const ouiNon = (l, oui) => ({ l, ch: ['Oui', 'Non'], a: oui ? 0 : 1 });
  const tab = (tete, lignes) => `<table class="pp-tab"><thead><tr>${tete.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${lignes.map((l) => `<tr>${l.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const ol = (L) => `<ol>${L.map((x) => `<li>${x}</li>`).join('')}</ol>`;
  const eq = (x) => `<div class="eq">${x}</div>`;
  const fig = (svg, leg) => `<div class="fig">${svg}</div><p class="pp-leg">${leg}</p>`;
  const form = (L) => `<div class="pp-form">${L.map((x) => `<div class="pp-fi"><span class="pp-fn">${x[0]}</span><span class="pp-ff">${x[1]}</span><span class="pp-fc">${x[2]}</span></div>`).join('')}</div>`;
  const pq = (L) => `<dl class="pp-pq">${L.map((x) => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`;
  const mots = (L) => `<dl class="pp-mots">${L.map((x) => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')}</dl>`;
  const pas = (L, ret) => `<ol class="pp-pas">${L.map((x) => `<li>${x}</li>`).join('')}</ol>${ret ? `<p class="pp-ret"><b>À retenir :</b> ${ret}</p>` : ''}`;
  const g = 9.81;
  const sq = (x) => x * x;
  const vec = (a, b) => `${a}<sub>${b}</sub>`;        // A_{1→2}
  const T = (x) => `{T<sub>${x}</sub>}`;               // torseur

  /* ---------- petits dessins (SVG) ---------- */
  const C = { t: '#183047', b: '#12566f', o: '#b0601f', r: '#c9483b', v: '#2f7d4f', f: '#eef5f8', g: '#9fb3c2' };
  const svgO = (w, h, alt) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${alt}">`;
  const fl = (x1, y1, x2, y2, c, l, lx, ly) => { const a = Math.atan2(y2 - y1, x2 - x1), u = 10; const p1 = [x2 - u * Math.cos(a - 0.4), y2 - u * Math.sin(a - 0.4)], p2 = [x2 - u * Math.cos(a + 0.4), y2 - u * Math.sin(a + 0.4)];
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c || C.r}" stroke-width="2.4"/><path d="M${x2} ${y2}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}Z" fill="${c || C.r}"/>${l ? `<text x="${lx != null ? lx : x2 + 6}" y="${ly != null ? ly : y2 - 6}" font-size="14" fill="${c || C.r}">${l}</text>` : ''}`; };
  const txt = (x, y, t, o) => `<text x="${x}" y="${y}" font-size="${(o && o.s) || 13}" fill="${(o && o.c) || C.t}" text-anchor="${(o && o.a) || 'start'}">${t}</text>`;
  const sol = (x1, x2, y) => { let s = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.t}" stroke-width="2"/>`; for (let x = x1; x < x2; x += 12) s += `<line x1="${x}" y1="${y}" x2="${x - 8}" y2="${y + 8}" stroke="${C.t}" stroke-width="1"/>`; return s; };
  // symbole plan d'une pivot (un cercle sur une chape) et d'un appui simple
  const pivot = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="${C.t}" stroke-width="2"/><path d="M${x - 14} ${y + 20}L${x} ${y + 8}L${x + 14} ${y + 20}" fill="none" stroke="${C.t}" stroke-width="2"/>${sol(x - 20, x + 22, y + 20)}`;
  const appui = (x, y) => `<path d="M${x} ${y}L${x - 12} ${y + 18}L${x + 12} ${y + 18}Z" fill="#fff" stroke="${C.t}" stroke-width="2"/>${sol(x - 18, x + 20, y + 18)}`;

  // la porte et ses gonds : une liaison laisse passer certains mouvements et en interdit d'autres
  const figPorte = svgO(520, 210, 'une porte et ses gonds : la seule rotation permise est autour de l’axe des gonds') +
    `<rect x="150" y="30" width="150" height="160" fill="${C.f}" stroke="${C.b}" stroke-width="2"/><line x1="150" y1="20" x2="150" y2="200" stroke="${C.o}" stroke-width="2" stroke-dasharray="7 5"/>` +
    `<rect x="142" y="48" width="16" height="22" fill="${C.t}"/><rect x="142" y="150" width="16" height="22" fill="${C.t}"/>` +
    `<path d="M120 40 A26 12 0 1 0 180 40" fill="none" stroke="${C.v}" stroke-width="2.4"/><path d="M180 40l-9 -6l1 11z" fill="${C.v}"/>` +
    txt(322, 60, '✔ tourner autour de l’axe des gonds', { c: C.v }) + txt(322, 90, '✘ monter, descendre', { c: C.r }) + txt(322, 114, '✘ avancer, reculer', { c: C.r }) + txt(322, 138, '✘ basculer', { c: C.r }) +
    txt(322, 170, '1 degré de liberté : une pivot', { s: 14 }) + txt(40, 110, 'axe', { c: C.o }) + '</svg>';

  // la clé et l'écrou : le même effort, un bras de levier plus long, un moment plus grand
  const figCle = svgO(540, 200, 'une clé sur un écrou : moment = force × bras de levier') +
    `<polygon points="80,90 95,64 125,64 140,90 125,116 95,116" fill="${C.f}" stroke="${C.t}" stroke-width="2"/><circle cx="110" cy="90" r="4" fill="${C.t}"/>` + txt(100, 140, 'A (écrou)') +
    `<rect x="110" y="82" width="300" height="16" rx="6" fill="#d5dde4" stroke="${C.t}" stroke-width="1.5"/>` +
    fl(400, 30, 400, 82, C.r, 'F', 408, 40) + `<line x1="110" y1="160" x2="400" y2="160" stroke="${C.o}" stroke-width="1.6"/><path d="M110 154v12M400 154v12" stroke="${C.o}" stroke-width="1.6"/>` + txt(255, 180, 'd : bras de levier', { c: C.o, a: 'middle' }) +
    txt(430, 100, 'M_A = F × d', { s: 15 }) + '</svg>';

  // la balançoire : deux enfants, un pivot, l'équilibre des moments
  const figBascule = (m1, d1, m2, d2) => svgO(560, 190, 'une balançoire en équilibre : les moments se compensent') +
    `<line x1="40" y1="100" x2="520" y2="100" stroke="${C.b}" stroke-width="6"/>${appui(280, 103)}` +
    `<circle cx="${280 - d1 * 80}" cy="72" r="14" fill="${C.f}" stroke="${C.t}" stroke-width="2"/>${txt(280 - d1 * 80, 50, m1 + ' kg', { a: 'middle' })}` +
    `<circle cx="${280 + d2 * 80}" cy="76" r="10" fill="${C.f}" stroke="${C.t}" stroke-width="2"/>${txt(280 + d2 * 80, 56, m2 + ' kg', { a: 'middle' })}` +
    `<line x1="280" y1="150" x2="${280 - d1 * 80}" y2="150" stroke="${C.o}" stroke-width="1.5"/>${txt(280 - d1 * 40, 168, fmt(d1) + ' m', { c: C.o, a: 'middle' })}` +
    `<line x1="280" y1="150" x2="${280 + d2 * 80}" y2="150" stroke="${C.o}" stroke-width="1.5"/>${txt(280 + d2 * 40, 168, fmt(d2) + ' m', { c: C.o, a: 'middle' })}` + '</svg>';

  // la caisse sur un plan incliné, et le cône de frottement
  const figPente = (a, o) => { o = o || {}; const r = a * Math.PI / 180, L = 360, x0 = 60, y0 = 170, x1 = x0 + L * Math.cos(r), y1 = y0 - L * Math.sin(r), cx = x0 + 0.55 * L * Math.cos(r), cy = y0 - 0.55 * L * Math.sin(r);
    const nx = -Math.sin(r), ny = -Math.cos(r), tx = Math.cos(r), ty = -Math.sin(r), bx = cx + 22 * nx, by = cy + 22 * ny;
    return svgO(520, 210, 'une caisse posée sur un plan incliné, ses actions et le cône de frottement') +
      `<path d="M${x0} ${y0}L${x1.toFixed(1)} ${y1.toFixed(1)}L${x1.toFixed(1)} ${y0}Z" fill="#f4f7fa" stroke="${C.t}" stroke-width="2"/>` +
      `<g transform="rotate(${-a} ${bx.toFixed(1)} ${by.toFixed(1)})"><rect x="${(bx - 30).toFixed(1)}" y="${(by - 22).toFixed(1)}" width="60" height="44" fill="${C.f}" stroke="${C.b}" stroke-width="2"/></g>` +
      fl(bx, by, bx, by + 70, C.t, 'P = mg', bx + 6, by + 64) +
      fl(cx, cy, cx + 62 * nx, cy + 62 * ny, C.b, 'N', cx + 62 * nx - 18, cy + 62 * ny - 4) +
      (o.pousse ? fl(bx - 100 * tx, by - 100 * ty, bx - 36 * tx, by - 36 * ty, C.r, 'F', bx - 100 * tx - 6, by - 100 * ty - 10) : fl(cx, cy, cx + 50 * tx, cy + 50 * ty, C.v, 'T', cx + 50 * tx + 4, cy + 50 * ty - 6)) +
      txt(x0 + 40, y0 - 6, 'α', { c: C.o, s: 15 }) + (o.pousse ? '' : txt(330, 196, 'tant que T ≤ f·N, la caisse ne glisse pas', { a: 'middle' })) + '</svg>'; };

  // charge répartie sur une poutre : la flèche résultante au centre de gravité de la charge (sansR : pour une question, sans la réponse)
  const figCharge = (tri, sansR) => svgO(540, 190, sansR ? 'une poutre chargée par une charge répartie' : 'une poutre chargée et la force résultante qui la remplace') +
    `<rect x="60" y="110" width="400" height="14" fill="${C.f}" stroke="${C.b}" stroke-width="2"/>` +
    (tri ? `<path d="M60 108L460 108L460 40Z" fill="#fde9dc" stroke="${C.o}" stroke-width="1.5"/>` : `<rect x="60" y="54" width="400" height="54" fill="#fde9dc" stroke="${C.o}" stroke-width="1.5"/>`) +
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => { const x = 60 + 50 * k, h = tri ? 68 * k / 8 : 54; return h > 6 ? fl(x, 108 - h, x, 108, C.o) : ''; }).join('') +
    (sansR ? '' : fl(tri ? 327 : 260, 10, tri ? 327 : 260, 104, C.r, 'R', (tri ? 327 : 260) + 8, 24)) + txt(60, 150, 'A') + txt(452, 150, 'B') +
    (sansR ? '' : txt(tri ? 327 : 260, 172, tri ? 'R au 2/3 de la longueur, côté où la charge est forte' : 'R au milieu', { a: 'middle', c: C.r })) + '</svg>';

  // ================================================================
  //                 LES FICHES DES QUATRE CHAPITRES
  // ================================================================

  /* =============== Cycle 3, chapitre 1 : modélisation des liaisons =============== */
  const LIAISONS = [
    ['encastrement', 0, '0 (tout est bloqué)', 'deux pièces soudées, vissées ensemble'],
    ['pivot', 1, '1 rotation (Rz)', 'une porte sur ses gonds, une roue sur son axe'],
    ['glissière', 1, '1 translation (Tx)', 'un tiroir, le chariot d’un tour'],
    ['hélicoïdale', 1, 'rotation et translation liées', 'une vis dans son écrou'],
    ['pivot glissant', 2, '1 rotation + 1 translation, même axe', 'un piston dans son cylindre, un arbre dans un long alésage'],
    ['rotule à doigt', 2, '2 rotations', 'le levier d’une manette, une rotule bloquée par un doigt'],
    ['rotule (sphérique)', 3, '3 rotations', 'l’épaule, la boule d’attelage'],
    ['appui-plan', 3, '2 translations + 1 rotation', 'un fer à repasser sur la planche'],
    ['linéaire annulaire', 4, '1 translation + 3 rotations', 'une bille dans un tube'],
    ['linéaire rectiligne', 4, '2 translations + 2 rotations', 'un rouleau posé sur une table'],
    ['ponctuelle (sphère-plan)', 5, '2 translations + 3 rotations', 'une bille posée sur une table'],
  ];
  F['c3-ch1'] = { titre: 'Modélisation des liaisons ; schéma cinématique', parties: [
    { k: 'idee', h: `<p>Une <b>liaison</b>, c’est ce qui relie deux pièces : elle <b>laisse faire certains mouvements</b> et <b>en interdit d’autres</b>. Une porte sur ses gonds peut tourner, mais elle ne peut ni monter, ni avancer, ni basculer.</p>` +
      fig(figPorte, 'Un solide libre peut faire 6 mouvements de base : 3 glissements (Tx, Ty, Tz) et 3 rotations (Rx, Ry, Rz). Les gonds n’en laissent qu’un : la porte a <b>1 degré de liberté</b>. On dit que c’est une liaison <b>pivot</b>.') +
      `<p>Pour étudier une machine, on la <b>simplifie</b> : chaque groupe de pièces qui bougent ensemble devient un seul « bloc » (une <b>classe d’équivalence</b>), et chaque contact entre deux blocs devient une liaison idéale, dessinée par un symbole normalisé. Le dessin obtenu, c’est le <b>schéma cinématique</b> : le plan de métro de la machine. Il ne montre pas la forme des pièces, seulement qui bouge par rapport à qui, et comment.</p>` },
    { k: 'pourquoi', h: pq([
      ['Pourquoi « 6 » mouvements ?', 'Parce que l’espace a 3 directions : dans chacune, on peut glisser ou tourner. 3 + 3 = 6. Un avion le montre bien : il avance, dérive, monte (3 translations) et roule, tangue, lace (3 rotations).'],
      ['Pourquoi modéliser une liaison « parfaite » ?', 'Pour pouvoir calculer. On suppose les surfaces géométriquement parfaites, sans jeu et sans frottement. C’est faux en vrai, mais c’est assez juste pour trouver les efforts ; le frottement, on l’ajoutera au chapitre 4 quand il compte.'],
      ['Pourquoi regrouper les pièces en classes d’équivalence ?', 'Parce que des pièces vissées ensemble bougent comme une seule. Les compter à part ne ferait qu’ajouter des inconnues inutiles. Une voiture a des milliers de pièces, mais pour étudier sa suspension, quelques blocs suffisent.'],
      ['Pourquoi le type de contact donne le type de liaison ?', 'Parce que c’est la forme des surfaces qui bloque les mouvements. Une bille sur une table ne peut pas s’enfoncer (1 mouvement bloqué) : 5 degrés de liberté. Un tiroir dans ses glissières ne peut que coulisser : 1 degré de liberté.'],
      ['À quoi sert le graphe des liaisons ?', 'À voir la machine d’un coup d’œil : un rond par bloc, un trait par liaison. C’est lui qui guidera, au chapitre 3, le choix de ce qu’on isole pour calculer les efforts.']]) },
    { k: 'essentiel', h: mots([
      ['Degré de liberté (ddl)', 'un mouvement de base encore possible entre deux pièces : Tx, Ty, Tz, Rx, Ry ou Rz. Une liaison en a entre 0 (encastrement) et 5 (ponctuelle).'],
      ['Liaison parfaite', 'contact idéal : formes parfaites, pas de jeu, pas de frottement.'],
      ['Classe d’équivalence', 'ensemble de pièces sans mouvement entre elles (une seule couleur sur le dessin).'],
      ['Graphe des liaisons', 'un rond par classe d’équivalence, un trait par liaison, avec son nom et son axe.'],
      ['Schéma cinématique', 'le plan simplifié de la machine : des traits pour les blocs, des symboles normalisés pour les liaisons, en respectant positions et orientations.'],
      ['Schéma minimal', 'deux liaisons en parallèle entre les mêmes blocs sont remplacées par leur liaison équivalente.']]) +
      tab(['Liaison', 'ddl', 'mouvements permis', 'exemple'], LIAISONS.map((l) => [l[0], l[1], l[2], l[3]])),
      q: [{ t: 'Degrés de liberté', gen() {
        const L = pick(LIAISONS.filter((x) => x[0] !== 'encastrement'));
        const autres = melange([0, 1, 2, 3, 4, 5].filter((n) => n !== L[1])).slice(0, 3);
        return { text: `Combien de degrés de liberté laisse une liaison <b>${L[0]}</b> (exemple : ${L[3]}) ?`, fig: figLiaison(L[0]), fields: [choix('Nombre de ddl', String(L[1]), autres.map(String))],
          corr: pas([`On imagine l’exemple : ${L[3]}. Que peut-on encore faire bouger ? ${L[2]}.`, `Cela fait <b>${L[1]}</b> mouvement${L[1] > 1 ? 's' : ''} de base sur les 6 possibles : ${L[1]} degré${L[1] > 1 ? 's' : ''} de liberté.`, `Elle bloque donc les ${6 - L[1]} autres : c’est le nombre d’efforts qu’elle peut transmettre (on s’en servira au chapitre 2).`],
            'ddl + mouvements bloqués = 6. Ce qui est bloqué, la liaison peut le « retenir » : c’est là qu’elle transmet un effort.') };
      } }] },
    { k: 'formules', h: form([
      ['Mouvements d’un solide libre', '6 = 3 translations + 3 rotations', 'Tx, Ty, Tz, Rx, Ry, Rz'],
      ['Efforts transmissibles', 'n<sub>s</sub> = 6 − ddl', 'chaque mouvement bloqué peut transmettre une composante d’effort'],
      ['Dans un problème plan (x, y)', '3 mouvements : Tx, Ty, Rz', 'donc au plus 3 inconnues par liaison : X, Y et N (moment autour de z)'],
      ['Graphe : nombre de boucles', 'γ = L − S + 1', 'L liaisons, S blocs (bâti compris) ; γ = 0 : chaîne ouverte']]) +
      `<p>Exemples dans le plan (x, y) : une <b>pivot d’axe z</b> transmet X et Y (2 inconnues) ; une <b>glissière de direction x</b> transmet Y et N (2 inconnues) ; un <b>appui ponctuel de normale y</b> transmet seulement Y (1 inconnue).</p>`,
      q: [{ t: 'Efforts transmissibles', gen() {
        const L = pick(LIAISONS.filter((x) => x[1] >= 1 && x[1] <= 5 && x[0] !== 'hélicoïdale'));
        return { text: `Combien de composantes d’effort (inconnues dans l’espace) peut transmettre une liaison ${L[0]} parfaite ?`, fig: figLiaison(L[0]), fields: [{ l: 'Nombre d’inconnues', u: '', a: 6 - L[1], abs: 0.01 }],
          corr: pas([`La liaison ${L[0]} laisse ${L[1]} degré${L[1] > 1 ? 's' : ''} de liberté.`, `Les ${6 - L[1]} autres mouvements sont bloqués. Pour bloquer un mouvement, il faut un effort qui s’y oppose : une composante de force (pour une translation) ou de moment (pour une rotation).`, `Inconnues : 6 − ${L[1]} = <b>${6 - L[1]}</b>.`],
            'une liaison parfaite ne transmet aucun effort dans la direction d’un mouvement qu’elle laisse libre.') };
      } }] },
    { k: 'methode', h: ol([
      '<b>Préciser la phase</b> étudiée (fonctionnement, réglage…) : une vis de réglage bouge pendant le réglage, pas pendant le fonctionnement.',
      '<b>Colorier les classes d’équivalence</b> : une couleur par groupe de pièces qui bougent ensemble. Les ressorts, courroies, roulements ne font partie d’aucune classe.',
      '<b>Tracer le graphe des liaisons</b> : un rond par classe, un trait par contact.',
      '<b>Pour chaque trait</b>, regarder seulement les deux blocs, oublier le reste, et nommer la liaison d’après la forme du contact.',
      '<b>Dessiner le schéma cinématique</b> : placer centres et axes à la bonne place, poser les symboles, relier, hachurer le bâti, puis vérifier que les mouvements réels sont bien possibles.']),
      q: [{ t: 'Le bon contact', gen() {
        const L = pick([['une sphère posée sur un plan', 'ponctuelle'], ['un cylindre posé sur un plan', 'linéaire rectiligne'], ['une sphère dans un cylindre', 'linéaire annulaire'], ['un plan sur un plan', 'appui-plan'], ['une sphère dans une sphère creuse', 'rotule'], ['un cylindre long dans un alésage', 'pivot glissant']]);
        const autres = ['ponctuelle', 'linéaire rectiligne', 'linéaire annulaire', 'appui-plan', 'rotule', 'pivot glissant'].filter((x) => x !== L[1]);
        return { text: `Quelle liaison modélise le contact entre <b>${L[0]}</b> ?`, fig: figContact(TYPE_CONTACT[L[0]]), fields: [choix('Liaison', L[1], melange(autres).slice(0, 3))],
          corr: pas([`On regarde la forme du contact : ${L[0]}.`, `Ce contact bloque certains mouvements et en laisse d’autres : c’est la définition de la liaison <b>${L[1]}</b>.`, 'Astuce : imaginer qu’on essaie de pousser, de faire glisser, de faire tourner, et noter ce qui est empêché.'],
            'la liaison se lit sur la géométrie du contact, pas sur la fonction de la pièce.') };
      } }] },
    { k: 'exemple', h: pas([
      'Une <b>pince</b> : deux branches 1 et 2, et un axe 3 emmanché en force dans la branche 1, qui traverse la branche 2. Qu’est-ce qui bouge ensemble ?',
      'L’axe 3 est serré dans la branche 1 : aucun mouvement entre eux, ils forment <b>une seule classe</b> {1, 3}. La branche 2 forme la classe {2}.',
      'Contact entre {1, 3} et {2} : l’axe tourne dans un alésage de la branche 2, et deux épaulements empêchent 2 de glisser le long de l’axe. Seule la rotation autour de l’axe reste : <b>pivot</b>.',
      'Graphe : deux ronds, {1, 3} et {2}, reliés par un trait « pivot d’axe (O, z) ». Schéma : deux traits (les branches) et le symbole de la pivot en O.',
      'Vérification : on peut ouvrir et fermer la pince, et rien d’autre. Le schéma est juste.'],
      'avant de nommer une liaison, toujours regrouper ce qui ne bouge pas ensemble.'),
      q: [{ t: 'Nombre de boucles', gen() {
        const S = pick([3, 4, 5, 6]), Lk = S - 1 + pick([0, 1, 1, 2]);
        return { text: `Le graphe des liaisons d’un mécanisme compte ${S} blocs (bâti compris) et ${Lk} liaisons. Combien de boucles indépendantes contient-il ?`, fig: figGraphe(S, Lk), fields: [{ l: 'γ', u: '', a: Lk - S + 1, abs: 0.01 }],
          corr: pas([`On compte les boucles avec γ = L − S + 1 : ${Lk} − ${S} + 1 = <b>${Lk - S + 1}</b>.`, Lk - S + 1 === 0 ? 'γ = 0 : le graphe est une chaîne ouverte, comme un bras de robot.' : `γ = ${Lk - S + 1} : il y a ${Lk - S + 1} boucle${Lk - S + 1 > 1 ? 's' : ''} fermée${Lk - S + 1 > 1 ? 's' : ''}, comme dans un système bielle-manivelle.`, 'Pourquoi cette formule : un arbre qui relie S blocs a exactement S − 1 traits ; chaque trait de plus ferme une boucle.'],
            'γ = L − S + 1 : le nombre de « traits en trop » par rapport à un arbre.') };
      } }] },
    { k: 'pieges', h: tab(['Le piège', 'Le bon réflexe'], [
      ['Compter chaque pièce comme un bloc.', 'D’abord regrouper les pièces qui ne bougent pas entre elles.'],
      ['Nommer la liaison d’après sa fonction (« c’est un axe, donc une pivot »).', 'La nommer d’après la forme du contact : un axe court dans un alésage long, c’est une pivot glissant tant qu’un épaulement ne l’arrête pas.'],
      ['Oublier qu’un ressort, une courroie, un roulement ne sont pas des blocs.', 'Ils ne font partie d’aucune classe : ce sont des liaisons ou des actions mécaniques.'],
      ['Confondre degrés de liberté et inconnues d’effort.', 'ddl + inconnues = 6 dans l’espace ; dans le plan, on ne garde que X, Y et N.'],
      ['Dessiner une pivot avec le mauvais axe.', 'Le symbole indique l’axe : il doit être perpendiculaire au plan du dessin pour une rotation dans ce plan.']]),
      q: [{ t: 'Vrai ou faux', gen() {
        const L = pick([
          ['Une liaison pivot parfaite peut transmettre un moment autour de son axe.', false, 'Non : autour de son axe, elle laisse tourner librement. Elle ne peut donc rien retenir dans ce sens-là : pas de moment transmis autour de l’axe.'],
          ['Une ponctuelle parfaite ne transmet qu’une force, portée par la normale au contact.', true, 'Oui : elle bloque un seul mouvement, l’enfoncement. La seule action possible est une force qui « pousse », le long de la normale.'],
          ['Deux pièces vissées ensemble forment deux classes d’équivalence.', false, 'Non : elles n’ont aucun mouvement l’une par rapport à l’autre. Elles forment une seule classe.'],
          ['Dans le plan, une glissière transmet une force perpendiculaire à son déplacement et un moment.', true, 'Oui : elle empêche de s’écarter perpendiculairement (force) et de tourner (moment). Seul le glissement est libre.']]);
        return { text: L[0], fig: /pivot/.test(L[0]) ? figContact('pivot') : /ponctuelle/.test(L[0]) ? figContact('ponctuelle') : /vissées/.test(L[0]) ? figContact('encastrement') : figPlan('glissiere'), fields: [vf(L[1])], corr: pas([L[2]], 'ce qu’une liaison laisse faire, elle ne peut pas l’empêcher : aucun effort dans cette direction.') };
      } }] },
  ] };

  /* =============== Cycle 3, chapitre 2 : actions mécaniques et torseurs =============== */
  F['c3-ch2'] = { titre: 'Modélisation des actions mécaniques ; torseurs', parties: [
    { k: 'idee', h: `<p>Une <b>action mécanique</b>, c’est tout ce qui peut tenir un objet immobile, le mettre en mouvement ou le déformer : une main qui pousse, le poids, la pression de l’huile dans un vérin.</p>` +
      fig(figCle, 'Pour desserrer un écrou, une même force agit plus si on tient la clé plus loin. Ce qui compte pour faire tourner, c’est la <b>force × le bras de levier</b> : le <b>moment</b>.') +
      `<p>Une action a donc <b>deux effets</b> : elle <b>pousse</b> (c’est sa <b>résultante</b>, une force en newtons) et elle <b>fait tourner</b> autour d’un point (c’est son <b>moment</b> en ce point, en N·m). On range les deux dans une même boîte à deux étages : le <b>torseur</b>. En haut ce qui pousse, en bas ce qui fait tourner, et l’adresse du point en indice.</p>` +
      eq(`${T('1→2')} = { R ; M<sub>A</sub> }<sub>A</sub> : résultante R et moment en A`) },
    { k: 'pourquoi', h: pq([
      ['Pourquoi le moment change-t-il avec le point ?', 'Parce que « faire tourner » dépend de l’endroit autour duquel on tourne. Une force qui passe par le point A ne fait pas tourner autour de A (bras de levier nul), mais elle fait tourner autour d’un point B situé à côté.'],
      ['Pourquoi la résultante, elle, ne change pas ?', 'Parce que « pousser » ne dépend pas du point de vue : la force est la même, où qu’on se place. Seul le moment se transporte.'],
      ['D’où vient la formule M_B = M_A + BA ∧ R ?', 'Le moment en B, c’est ce qui faisait déjà tourner en A, plus l’effet de levier de la force R quand on la regarde depuis B. Le produit vectoriel BA ∧ R, c’est exactement « bras de levier × force », avec le bon sens de rotation. Moyen mnémotechnique : « BABAR ».'],
      ['Pourquoi remplacer une charge répartie par une seule force ?', 'Pour calculer l’équilibre, seul compte l’effet global : combien ça pousse en tout, et autour de quel point ça s’équilibre. Comme le poids d’un sac de sable étalé, que l’on remplace par son poids total appliqué au centre du sac.'],
      ['Pourquoi un torseur à moment nul en un point s’appelle-t-il un glisseur ?', 'Parce qu’il se résume à une force seule, posée sur une droite : on peut la faire glisser le long de cette droite sans rien changer. Une action de liaison ponctuelle, ou le poids appliqué au centre de gravité, sont des glisseurs.'],
      ['Et un couple ?', 'C’est l’inverse : deux forces égales et opposées, décalées. Elles ne poussent pas (résultante nulle) mais font tourner, avec le même moment en tout point. Les deux mains sur un volant.']]) },
    { k: 'essentiel', h: mots([
      ['Action à distance', 'agit sur tout le volume, sans contact : le poids, une force magnétique.'],
      ['Action de contact', 'agit à travers une surface : une liaison, la pression d’un fluide.'],
      ['Résultante R', 'la somme de toutes les petites forces : ce qui pousse. En N.'],
      ['Moment en A', 'la somme des « force × bras de levier » autour de A : ce qui fait tourner. En N·m.'],
      ['Torseur', 'la boîte {R ; M<sub>A</sub>} au point A. Composantes : X, Y, Z (force) et L, M, N (moment).'],
      ['Glisseur', 'torseur dont le moment est nul en un point : une force seule sur une droite.'],
      ['Couple', 'torseur à résultante nulle : il fait tourner sans pousser ; son moment est le même partout.'],
      ['Centre de gravité G', 'le point où l’on peut appliquer tout le poids : le torseur du poids est un glisseur en G.']]),
      q: [{ t: 'Le moment d’une force', gen() {
        const Fv = pick([50, 80, 120, 200]), d = pick([0.15, 0.25, 0.3, 0.4]);
        return { text: `Une force de ${Fv} N est appliquée perpendiculairement au bout d’une clé, à ${fmt(d)} m de l’écrou A. Quel est le moment de cette force en A ?`, fig: figCle, fields: [{ l: 'M<sub>A</sub>', u: 'N·m', a: Fv * d, tol: .01 }],
          corr: pas([`Le moment mesure l’effet de rotation : force × bras de levier (la distance entre A et la droite qui porte la force).`, `La force est perpendiculaire à la clé : le bras de levier est la longueur ${fmt(d)} m.`, `M<sub>A</sub> = ${Fv} × ${fmt(d)} = <b>${fmt(Fv * d)} N·m</b>.`],
            'moment = force × distance du point à la droite d’action (le bras de levier), pas la distance au point d’application.') };
      } }] },
    { k: 'formules', h: form([
      ['Poids', 'P = m·g', 'g = 9,81 m/s² ; appliqué en G'],
      ['Moment plan d’une force (X, Y) en A, appliquée en M', 'M<sub>A</sub> = (x<sub>M</sub> − x<sub>A</sub>)·Y − (y<sub>M</sub> − y<sub>A</sub>)·X', 'sens trigonométrique positif'],
      ['Transport du moment', 'M<sub>B</sub> = M<sub>A</sub> + BA ∧ R', '« BABAR » ; R ne change pas'],
      ['Pression → force', 'F = p·S', 'p en Pa (1 bar = 10<sup>5</sup> Pa), S en m² ; perpendiculaire à la surface'],
      ['Charge uniforme f (N/m) sur L', 'R = f·L, au milieu', 'l’aire sous la charge'],
      ['Charge triangulaire, de 0 à f<sub>max</sub>', 'R = f<sub>max</sub>·L/2, au 2/3 côté f<sub>max</sub>', 'au centre du triangle'],
      ['Centre de gravité', 'x<sub>G</sub> = Σ m<sub>i</sub>·x<sub>i</sub> / Σ m<sub>i</sub>', 'une partie enlevée (un trou) compte avec une masse négative']]) + fig(figCharge(false), 'Une charge uniforme se remplace par une seule force R = f·L, au milieu.'),
      q: [{ t: 'Transport du moment', gen() {
        const Y = pick([100, 200, 300, 500]), d = pick([0.2, 0.4, 0.5, 0.8]), MA = pick([0, 20, 50]);
        return { text: `En A, une action a pour résultante R = (0 ; ${Y} N) (verticale, vers le haut) et pour moment M<sub>A</sub> = ${MA} N·m. Le point B est à ${fmt(d)} m à droite de A (x<sub>B</sub> − x<sub>A</sub> = ${fmt(d)} m, même hauteur). Quel est le moment en B ?`, fig: scene([[0, 0, 'A'], [d, 0, 'B']], [[0, 0, 0, 1, 'R']], 'l’action en A et le point B'), fields: [{ l: 'M<sub>B</sub>', u: 'N·m', a: MA - d * Y, tol: .01, abs: .01 }],
          corr: pas([`On transporte : M<sub>B</sub> = M<sub>A</sub> + BA ∧ R. En plan : M<sub>B</sub> = M<sub>A</sub> + (x<sub>A</sub> − x<sub>B</sub>)·Y − (y<sub>A</sub> − y<sub>B</sub>)·X.`, `Ici x<sub>A</sub> − x<sub>B</sub> = −${fmt(d)} m, y<sub>A</sub> − y<sub>B</sub> = 0 et X = 0.`, `M<sub>B</sub> = ${MA} + (−${fmt(d)}) × ${Y} = <b>${fmt(MA - d * Y)} N·m</b>.`, `Contrôle de bon sens : vue depuis B, une force vers le haut placée à gauche fait tourner dans le sens des aiguilles d’une montre : moment négatif.`],
            'la résultante ne bouge pas ; le moment, lui, gagne l’effet de levier de R vu du nouveau point.') };
      } }] },
    { k: 'methode', h: ol([
      '<b>Faire la liste</b> des actions : à distance (poids) et de contact (chaque liaison, chaque fluide, chaque ressort, chaque câble).',
      '<b>Pour chaque liaison parfaite</b>, écrire le torseur transmissible : une inconnue par mouvement bloqué, au centre de la liaison, dans la base où il est le plus simple.',
      '<b>Pour une charge répartie</b>, la remplacer par sa résultante, au centre de gravité de la zone chargée.',
      '<b>Avant d’additionner des torseurs</b>, les transporter tous au même point (« BABAR »), et les écrire dans la même base.',
      '<b>Vérifier les unités</b> : N pour les forces, N·m pour les moments.']),
      q: [{ t: 'Force d’un vérin', gen() {
        const D = pick([40, 50, 63, 80]), p = pick([20, 40, 60, 100]), S = Math.PI * sq(D / 1000) / 4, Fv = p * 1e5 * S;
        return { text: `Un vérin a un piston de diamètre ${D} mm, alimenté sous ${p} bar. Quelle force pousse le piston ?`, fig: figVerin(), fields: [{ l: 'F', u: 'N', a: Fv, tol: .02 }],
          corr: pas([`La pression est une force par unité de surface : F = p × S.`, `Surface du piston : S = π·D²/4 = π × ${fmt(D / 1000)}² / 4 = ${fmt(S, 4)} m².`, `Pression en pascals : ${p} bar = ${fmt(p * 1e5)} Pa.`, `F = ${fmt(p * 1e5)} × ${fmt(S, 4)} = <b>${fmt(Fv)} N</b>, soit le poids d’environ ${fmt(Fv / g)} kg.`],
            'toujours repasser en unités SI : bar → Pa, mm → m.') };
      } }] },
    { k: 'exemple', h: pas([
      'Un plateau carré de 1 m de côté (1 kg) dont on a retiré, par un perçage, un disque de 0,2 kg centré à x = 0,8 m. Où est le centre de gravité du plateau percé ?',
      'Le plateau plein a son centre au milieu : x<sub>1</sub> = 0,5 m, m<sub>1</sub> = 1 kg.',
      'Le trou est une masse « enlevée » : m<sub>2</sub> = −0,2 kg en x<sub>2</sub> = 0,8 m.',
      'x<sub>G</sub> = (1 × 0,5 + (−0,2) × 0,8) / (1 − 0,2) = (0,5 − 0,16) / 0,8 = <b>0,425 m</b>.',
      'Contrôle : le centre recule, loin du trou. C’est logique : il manque de la matière à droite.'],
      'une partie enlevée compte avec une masse négative ; le centre de gravité s’éloigne du trou.'),
      q: [{ t: 'Centre de gravité d’une pièce percée', gen() {
        const m1 = pick([2, 3, 4, 5]), L = pick([0.4, 0.6, 0.8]), x2 = L * pick([0.25, 0.7, 0.75, 0.8]), m2 = m1 * pick([0.1, 0.15, 0.2, 0.25]), xg = (m1 * L / 2 - m2 * x2) / (m1 - m2);
        return { text: `Un bloc plein de ${m1} kg, de longueur ${fmt(L)} m, a son centre au milieu. On y perce un trou qui enlève ${fmt(m2)} kg, centré à x = ${fmt(x2)} m (origine à l’extrémité gauche). Position x<sub>G</sub> du centre de gravité du bloc percé ?`, fig: figBloc(L, x2), fields: [{ l: 'x<sub>G</sub>', u: 'm', a: xg, tol: .01 }],
          corr: pas([`Bloc plein : ${m1} kg en x = ${fmt(L / 2)} m. Trou : masse négative −${fmt(m2)} kg en x = ${fmt(x2)} m.`, `x<sub>G</sub> = (${m1} × ${fmt(L / 2)} − ${fmt(m2)} × ${fmt(x2)}) / (${m1} − ${fmt(m2)}) = ${fmt(m1 * L / 2 - m2 * x2, 4)} / ${fmt(m1 - m2)} = <b>${fmt(xg)} m</b>.`, `Le trou est ${x2 > L / 2 ? 'à droite' : 'à gauche'} du milieu : G s’en éloigne, vers la ${x2 > L / 2 ? 'gauche' : 'droite'}.`],
            'Σ m·x / Σ m, avec les masses enlevées comptées négativement.') };
      } }] },
    { k: 'pieges', h: tab(['Le piège', 'Le bon réflexe'], [
      ['Additionner des moments calculés en des points différents.', 'Tout transporter au même point avant d’additionner (BABAR).'],
      ['Prendre la distance au point d’application comme bras de levier.', 'Le bras de levier est la distance du point à la <b>droite</b> d’action.'],
      ['Oublier le signe du moment.', 'Sens trigonométrique positif : se demander dans quel sens la force fait tourner.'],
      ['Mettre des bars ou des mm dans F = p·S.', 'Pa et m² : 1 bar = 10<sup>5</sup> Pa, 1 mm² = 10<sup>−6</sup> m².'],
      ['Placer la résultante d’une charge triangulaire au milieu.', 'Elle est au 2/3 de la longueur, du côté où la charge est la plus forte.']]) + fig(figCharge(true), 'La charge triangulaire se remplace par R = f<sub>max</sub>·L/2, placée au centre du triangle : au 2/3 côté charge forte.'),
      q: [{ t: 'Charge répartie', gen() {
        const tri = pick([0, 1]), f = pick([200, 500, 800, 1000]), L = pick([2, 3, 4, 5]), R = tri ? f * L / 2 : f * L, x = tri ? 2 * L / 3 : L / 2;
        return { text: `Une poutre de ${L} m (de A en x = 0 à B en x = ${L} m) porte une charge ${tri ? `qui croît régulièrement de 0 en A à ${f} N/m en B` : `uniforme de ${f} N/m`}. Remplacer cette charge par une seule force : son intensité R et sa position x depuis A.`, fig: figCharge(tri, true), fields: [{ l: 'R', u: 'N', a: R, tol: .01 }, { l: 'x', u: 'm', a: x, tol: .01 }],
          corr: pas([tri ? `La charge dessine un triangle : R = aire = ${f} × ${L} / 2 = <b>${fmt(R)} N</b>.` : `La charge dessine un rectangle : R = aire = ${f} × ${L} = <b>${fmt(R)} N</b>.`,
            tri ? `R passe par le centre du triangle, au 2/3 côté B : x = 2 × ${L} / 3 = <b>${fmt(x)} m</b>.` : `R passe au milieu : x = <b>${fmt(x)} m</b>.`, 'Pourquoi : la force unique doit pousser autant (même aire) et faire tourner autant autour de A (même moment) que toute la charge.'],
            'R = aire sous la charge ; position = centre de cette aire.') };
      } }] },
  ] };

  /* =============== Cycle 3, chapitre 3 : principe fondamental de la statique =============== */
  F['c3-ch3'] = { titre: 'Principe fondamental de la statique', parties: [
    { k: 'idee', h: `<p>Un objet immobile, c’est un objet où <b>tout se compense</b> : ce qui pousse dans un sens est annulé par ce qui pousse dans l’autre, et ce qui fait tourner dans un sens est annulé par ce qui fait tourner dans l’autre.</p>` +
      fig(figBascule(30, 1.6, 20, 2.4), 'Balançoire en équilibre : 30 kg à 1,6 m d’un côté, 20 kg à 2,4 m de l’autre. Les deux « font tourner » autant : 30 × 1,6 = 20 × 2,4 = 48. Le pivot, lui, porte tout le monde : il pousse vers le haut de 50 kg × g.') +
      `<p>Le <b>principe fondamental de la statique</b> (PFS) dit exactement cela, en deux équations vectorielles : la somme des forces extérieures est nulle, et la somme de leurs moments en un point est nulle. Le mot clé est <b>extérieures</b> : on <b>isole</b> d’abord une partie de la machine (on l’entoure d’une frontière imaginaire), et on ne compte que ce qui la touche de l’extérieur.</p>` },
    { k: 'pourquoi', h: pq([
      ['Pourquoi « isoler » ?', 'Parce que le PFS ne parle que de ce qui agit sur un objet de l’extérieur. Les efforts entre deux pièces de l’ensemble isolé s’annulent deux à deux (action et réaction) : ils disparaissent du bilan. Choisir ce qu’on isole, c’est choisir les efforts qu’on fait apparaître.'],
      ['Pourquoi seulement 3 équations dans le plan ?', 'Parce qu’un solide dans un plan ne peut faire que 3 mouvements : glisser selon x, glisser selon y, tourner autour de z. Une équation par mouvement empêché : somme des forces en x, en y, et somme des moments. On ne peut donc pas trouver plus de 3 inconnues par isolement.'],
      ['Pourquoi peut-on écrire les moments en n’importe quel point ?', 'Si tout est équilibré, rien ne tourne autour d’aucun point. On choisit donc le point qui arrange : celui où passent le plus d’inconnues, car leur bras de levier y est nul. Une équation, une seule inconnue : c’est la grande astuce.'],
      ['Pourquoi un solide soumis à deux forces les a-t-il directement opposées ?', 'Les deux forces doivent s’annuler (même intensité, sens opposés) et ne pas faire tourner l’objet : il faut donc qu’elles soient sur la même droite, celle qui joint leurs deux points d’application. C’est le cas d’une biellette articulée à ses deux bouts.'],
      ['Et à trois forces ?', 'Si elles ne sont pas parallèles, elles passent par un même point (elles sont concourantes) : sinon l’une ferait tourner l’objet autour du point de rencontre des deux autres.'],
      ['Que dit le théorème des actions réciproques ?', 'Si la pièce 1 pousse la pièce 2, la pièce 2 pousse la pièce 1 autant, en sens inverse : {T<sub>2→1</sub>} = −{T<sub>1→2</sub>}. On le voit quand on pousse un mur : le mur nous repousse.']]) },
    { k: 'essentiel', h: mots([
      ['Isoler', 'entourer un solide ou un groupe de solides, et ne compter que les actions qui viennent de l’extérieur de la frontière.'],
      ['Actions extérieures', 'celles exercées par ce qui n’est pas isolé : bâti, autres pièces, pesanteur, fluide, opérateur.'],
      ['Théorème de la résultante statique', 'Σ R<sub>ext</sub> = 0 : ce qui pousse s’annule (2 équations en plan).'],
      ['Théorème du moment statique', 'Σ M<sub>A,ext</sub> = 0 en un point A au choix : ce qui fait tourner s’annule (1 équation en plan).'],
      ['Actions réciproques', '{T<sub>2→1</sub>} = −{T<sub>1→2</sub>}.'],
      ['Solide à 2 forces', 'forces directement opposées, sur la droite qui joint leurs points d’application.'],
      ['Isostatique', 'autant d’inconnues que d’équations utiles : tout se calcule.'],
      ['Hyperstatique', 'plus d’inconnues que d’équations : la statique seule ne suffit pas.']]),
      q: [{ t: 'La balançoire', gen() {
        const m1 = pick([20, 25, 30, 40]), d1 = pick([1, 1.2, 1.5, 2]), m2 = pick([15, 20, 25, 35].filter((x) => x !== m1)), d2 = m1 * d1 / m2;
        return { text: `Sur une balançoire, un enfant de ${m1} kg est assis à ${fmt(d1)} m du pivot. À quelle distance du pivot, de l’autre côté, doit s’asseoir un enfant de ${m2} kg pour l’équilibre ?`, fig: figBalancoire(m1, d1, m2), fields: [{ l: 'd₂', u: 'm', a: d2, tol: .01 }],
          corr: pas([`On écrit l’équilibre des moments autour du pivot (la réaction du pivot y passe : bras de levier nul, elle disparaît de l’équation).`, `${m1}·g × ${fmt(d1)} = ${m2}·g × d<sub>2</sub> ; g se simplifie.`, `d<sub>2</sub> = ${m1} × ${fmt(d1)} / ${m2} = <b>${fmt(d2)} m</b>.`],
            'écrire les moments au point où passent les inconnues gênantes : elles disparaissent.') };
      } }] },
    { k: 'formules', h: form([
      ['PFS (solide ou ensemble isolé)', `Σ ${T('ext→S')} = {0}`, 'les deux étages du torseur sont nuls'],
      ['Résultante', 'Σ X = 0 ; Σ Y = 0', '2 équations dans le plan'],
      ['Moment en A', 'Σ M<sub>A</sub> = 0', '1 équation dans le plan, au point A de son choix'],
      ['Isostatisme (plan)', 'inconnues = 3 × nombre de solides isolés', 'sinon il manque des équations'],
      ['Poutre sur deux appuis A et B, charge P à la distance a de A', 'R<sub>B</sub> = P·a/L ; R<sub>A</sub> = P − R<sub>B</sub>', 'moments en A, puis résultante']]),
      q: [{ t: 'Poutre sur deux appuis', gen() {
        const L = pick([2, 3, 4, 5]), a = L * pick([0.25, 0.3, 0.4, 0.6, 0.75]), Pv = pick([500, 800, 1200, 2000]), RB = Pv * a / L, RA = Pv - RB;
        return { text: `Une poutre de ${L} m repose sur deux appuis, A (x = 0) et B (x = ${L} m). Elle porte une charge de ${Pv} N à ${fmt(a)} m de A (poids de la poutre négligé). Calculer les réactions verticales R<sub>A</sub> et R<sub>B</sub>.`, fig: figPoutre(), fields: [{ l: 'R<sub>A</sub>', u: 'N', a: RA, tol: .01 }, { l: 'R<sub>B</sub>', u: 'N', a: RB, tol: .01 }],
          corr: pas([`On isole la poutre. Trois forces verticales : R<sub>A</sub> (vers le haut), R<sub>B</sub> (vers le haut), la charge ${Pv} N (vers le bas).`, `Moments en A (R<sub>A</sub> y passe et disparaît) : R<sub>B</sub> × ${L} − ${Pv} × ${fmt(a)} = 0, donc R<sub>B</sub> = <b>${fmt(RB)} N</b>.`, `Résultante verticale : R<sub>A</sub> + R<sub>B</sub> = ${Pv}, donc R<sub>A</sub> = <b>${fmt(RA)} N</b>.`, `Bon sens : la charge est plus près de ${a < L / 2 ? 'A' : 'B'}, c’est donc ${a < L / 2 ? 'A' : 'B'} qui porte le plus.`],
            'une équation de moment bien placée donne une inconnue d’un coup ; la résultante donne la suivante.') };
      } }] },
    { k: 'methode', h: ol([
      '<b>Graphe des actions</b> : le graphe des liaisons, plus les actions extérieures connues (poids, effort de l’opérateur, pression).',
      '<b>Chercher les solides à deux forces</b> (biellettes, vérins sans poids) : leur action est connue en direction, la droite qui joint leurs deux liaisons. Une inconnue au lieu de deux.',
      '<b>Choisir l’isolement</b> qui contient l’inconnue cherchée et le moins possible d’autres inconnues ; partir de ce qui est connu.',
      '<b>Bilan des actions extérieures</b> sur l’isolé : un torseur par action, avec ses inconnues, au centre de chaque liaison.',
      '<b>Choisir les équations utiles</b> : le moment au point où passent les inconnues dont on ne veut pas ; projeter la résultante sur la direction qui élimine les autres.',
      '<b>Résoudre</b>, puis vérifier les signes et l’ordre de grandeur.']),
      q: [{ t: 'Isostatique ?', gen() {
        const ns = pick([1, 2, 3]), inc = 3 * ns + pick([-1, 0, 0, 1]);
        return { text: `Problème plan : on isole successivement ${ns} solide${ns > 1 ? 's' : ''}, et le bilan fait apparaître ${inc} inconnues (après avoir tenu compte des actions réciproques). Peut-on tout calculer par la statique ?`, fields: [ouiNon('Tout calculer ?', inc <= 3 * ns)],
          corr: pas([`Chaque solide isolé dans le plan donne 3 équations : ${ns} × 3 = ${3 * ns} équations.`, inc <= 3 * ns ? `${inc} inconnues pour ${3 * ns} équations : <b>oui</b>${inc < 3 * ns ? ' (il reste même une équation : un mouvement est possible, c’est un mécanisme)' : ', le problème est isostatique'}.` : `${inc} inconnues pour ${3 * ns} équations : <b>non</b>, le problème est hyperstatique. Il faudrait les déformations des pièces (résistance des matériaux).`],
            'dans le plan, 3 équations par solide isolé.') };
      } }] },
    { k: 'exemple', h: pas([
      'Une potence : un bras horizontal AB (articulé au mur en A) tient une charge P = 1 000 N au bout B, à 2 m de A. Une biellette CD le soutient : elle est accrochée au bras en C, à 1,2 m de A, et au mur en D, sous A. Elle fait 40° avec le bras.',
      'La biellette n’a que deux liaisons et pas de poids : elle est soumise à deux forces, donc son action est <b>portée par CD</b>. Une seule inconnue : son intensité F.',
      'On isole le bras. Actions : P en B (connue), F en C (direction connue), l’articulation A (deux inconnues X<sub>A</sub>, Y<sub>A</sub>). Trois inconnues, trois équations : c’est faisable.',
      'Moments en A (X<sub>A</sub> et Y<sub>A</sub> disparaissent) : la composante verticale de F a un bras de levier de 1,2 m. F × sin 40° × 1,2 = 1 000 × 2, donc F = 2 000 / (1,2 × 0,643) = <b>2 593 N</b>.',
      'Résultante (x de A vers B, y vers le haut) : X<sub>A</sub> + F cos 40° = 0, donc X<sub>A</sub> = −1 986 N : le mur retient le bras, que la biellette pousse vers l’extérieur. Y<sub>A</sub> + F sin 40° − 1 000 = 0, donc Y<sub>A</sub> = −667 N : l’articulation tire le bras vers le bas, car la biellette pousse plus haut que la charge ne pèse.'],
      'chercher d’abord les solides à deux forces ; puis écrire les moments au point de l’articulation inconnue.'),
      q: [{ t: 'Potence et biellette', gen() {
        const Pv = pick([500, 800, 1000, 1500]), Lb = pick([1.5, 2, 2.5]), c = Lb * pick([0.4, 0.5, 0.6]), a = pick([30, 35, 40, 45, 50]), r = a * Math.PI / 180, Fb = Pv * Lb / (c * Math.sin(r));
        return { text: `Bras AB horizontal, articulé en A ; charge ${Pv} N en B, à ${fmt(Lb)} m de A. Une biellette (deux articulations, sans poids) le soutient en C, à ${fmt(c)} m de A, et fait ${a}° avec le bras. Effort F dans la biellette ?`, fig: figPotence(a), fields: [{ l: 'F', u: 'N', a: Fb, tol: .02 }],
          corr: pas(['La biellette est soumise à deux forces : son action sur le bras est dirigée selon la biellette.', `On isole le bras et on écrit les moments en A, pour éliminer les deux inconnues de l’articulation.`, `Seule la composante perpendiculaire au bras, F·sin ${a}°, fait tourner autour de A, avec un bras de levier de ${fmt(c)} m.`, `F × sin ${a}° × ${fmt(c)} = ${Pv} × ${fmt(Lb)}, d’où F = <b>${fmt(Fb)} N</b>. C’est bien plus que la charge : la biellette est près de l’articulation et peu inclinée.`],
            'une biellette articulée à ses deux bouts transmet un effort suivant sa propre direction.') };
      } }] },
    { k: 'pieges', h: tab(['Le piège', 'Le bon réflexe'], [
      ['Compter dans le bilan une action intérieure à l’ensemble isolé.', 'Tracer la frontière et ne garder que ce qui la traverse.'],
      ['Écrire les moments en un point « au hasard ».', 'Choisir le point où passent les inconnues dont on ne veut pas.'],
      ['Oublier le poids, ou au contraire le compter quand l’énoncé le néglige.', 'Lire les hypothèses : « masse négligée » veut dire pas de poids.'],
      ['Donner deux inconnues à une biellette.', 'Une biellette à deux articulations et sans poids n’a qu’une inconnue : l’intensité, suivant sa direction.'],
      ['Se tromper de signe au transport du moment.', 'Faire un contrôle de bon sens : dans quel sens la force fait-elle tourner ?']]),
      q: [{ t: 'Deux forces', gen() {
        const L = pick([
          ['Une biellette sans poids, articulée à ses deux extrémités B et D, transmet un effort dirigé suivant BD.', true, 'Oui : soumise à deux forces seulement, elle ne peut être en équilibre que si ces forces sont opposées et portées par la droite BD.'],
          ['Une roue libre (non motrice, non freinée) en équilibre reçoit du sol une action qui passe par son axe.', true, 'Oui : elle n’a que deux actions, le sol et son axe ; elles sont donc opposées et alignées, sur la droite qui passe par le contact et le centre.'],
          ['Si trois forces non parallèles s’équilibrent, elles peuvent passer par trois points différents.', false, 'Non : elles sont concourantes. Sinon, la troisième ferait tourner le solide autour du point de rencontre des deux autres.'],
          ['Les actions entre deux pièces d’un ensemble isolé doivent figurer dans le PFS de cet ensemble.', false, 'Non : ce sont des actions intérieures. Elles s’annulent deux à deux et n’apparaissent pas.']]);
        return { text: L[0], fig: /biellette/.test(L[0]) ? figBiellette() : /roue libre/.test(L[0]) ? figRoue() : /trois forces/.test(L[0]) ? figTroisForces() : '', fields: [vf(L[1])], corr: pas([L[2]], 'deux forces : opposées et alignées ; trois forces : concourantes ou parallèles.') };
      } }] },
  ] };

  /* =============== Cycle 3, chapitre 4 : frottement, adhérence, arc-boutement =============== */
  F['c3-ch4'] = { titre: 'Frottement, adhérence et arc-boutement', parties: [
    { k: 'idee', h: `<p>Pose une gomme sur ton cahier et incline-le doucement. Au début, la gomme <b>tient</b> : c’est l’<b>adhérence</b>. À partir d’un certain angle, elle <b>part</b> : elle <b>glisse</b>, et le frottement la freine sans l’arrêter.</p>` +
      fig(figPente(24), 'Le support pousse la caisse de deux façons : N, perpendiculaire (il l’empêche de s’enfoncer) et T, le long de la surface (il l’empêche de glisser). T ne peut pas dépasser f × N : f est le coefficient de frottement.') +
      `<p>La loi de Coulomb se dit en une phrase : <b>tant que l’effort tangentiel reste sous f × N, rien ne glisse</b> ; au moment où ça glisse, T vaut exactement f × N, à l’opposé du glissement. Plus on appuie (N grand), plus on peut retenir : c’est pour cela qu’un embrayage serre ses disques fort.</p>` },
    { k: 'pourquoi', h: pq([
      ['Pourquoi T est-il limité par f·N ?', 'Les surfaces, vues au microscope, sont des montagnes qui s’emboîtent. Plus on les presse (N), plus elles s’emboîtent, et plus il faut de force pour les faire glisser. f résume la nature des surfaces : faible pour de l’acier graissé (0,05), fort pour du caoutchouc sur du bitume (0,8).'],
      ['Que représente l’angle de frottement φ ?', 'L’action du support, somme de N et T, est penchée par rapport à la normale. Tant que ça tient, elle reste dans un cône d’ouverture φ, avec tan φ = f. Si l’action voulait sortir du cône, ça glisserait.'],
      ['Pourquoi un objet tient-il sur une pente jusqu’à tan α = f ?', 'Sur la pente, le poids se partage : m·g·sin α tire vers le bas de la pente, m·g·cos α appuie. Ça tient tant que m·g·sin α ≤ f·m·g·cos α, soit tan α ≤ f. La masse s’élimine : une gomme lourde ou légère part au même angle.'],
      ['Qu’est-ce que l’arc-boutement ?', 'C’est quand le frottement bloque tout seul, quelle que soit la force appliquée. Plus on pousse, plus on serre, donc plus on retient. Le serre-joint, la cale qui bloque une porte, la mâchoire coulissante d’une pince-étau : la géométrie fait que l’effort reste toujours dans le cône de frottement.'],
      ['Pourquoi l’effort transmis par un embrayage dépend du rayon ?', 'Chaque petite surface frotte avec la force f·dN, mais elle fait tourner avec un bras de levier r. Plus le frottement a lieu loin de l’axe, plus il transmet de couple : d’où des disques de grand diamètre, et plusieurs faces qui frottent.']]) },
    { k: 'essentiel', h: mots([
      ['Adhérence', 'pas de glissement : T ≤ f·N (T n’est pas connu d’avance, il vaut ce qu’il faut).'],
      ['Glissement', 'les surfaces glissent : T = f·N, opposé à la vitesse de glissement.'],
      ['Coefficient de frottement f', 'sans unité ; dépend des matériaux et de la lubrification. On confond souvent adhérence et frottement (f identique).'],
      ['Angle de frottement φ', 'tan φ = f : demi-angle du cône dans lequel reste l’action du support.'],
      ['Vitesse de glissement', 'vitesse d’un solide par rapport à l’autre au point de contact : T s’oppose à elle.'],
      ['Arc-boutement', 'blocage par frottement indépendant de l’effort moteur : la géométrie garde l’action dans le cône.'],
      ['Couple transmissible', 'C = n·f·F·R<sub>eq</sub> pour un embrayage à n faces frottantes serrées par F.']]),
      q: [{ t: 'Ça glisse ?', gen() {
        const m = pick([10, 20, 50]), f = pick([0.2, 0.3, 0.4, 0.5]), Fp = m * g * f * pick([0.6, 0.8, 1.2, 1.5]), glisse = Fp > f * m * g;
        return { text: `Une caisse de ${m} kg est posée sur un sol horizontal (f = ${fmt(f)}). On la pousse horizontalement avec ${fmt(Fp)} N. Glisse-t-elle ?`, fig: figCaisse({ F: 1 }), fields: [ouiNon('Elle glisse ?', glisse)],
          corr: pas([`Le sol pousse vers le haut : N = m·g = ${m} × 9,81 = ${fmt(m * g)} N.`, `Le frottement peut retenir au plus f·N = ${fmt(f)} × ${fmt(m * g)} = ${fmt(f * m * g)} N.`, glisse ? `On pousse avec ${fmt(Fp)} N, plus que ${fmt(f * m * g)} N : <b>elle glisse</b>.` : `On pousse avec ${fmt(Fp)} N, moins que ${fmt(f * m * g)} N : <b>elle ne glisse pas</b> ; le sol retient exactement ${fmt(Fp)} N.`],
            'comparer l’effort tangentiel nécessaire à f·N, la limite que le frottement peut fournir.') };
      } }] },
    { k: 'formules', h: form([
      ['Adhérence', 'T ≤ f·N', 'T vaut ce qu’il faut pour l’équilibre'],
      ['Glissement', 'T = f·N', 'opposé à la vitesse de glissement'],
      ['Angle de frottement', 'tan φ = f', 'demi-angle du cône'],
      ['Pente limite', 'tan α<sub>lim</sub> = f', 'au-delà, ça glisse'],
      ['Embrayage, pression uniforme', 'C = n·f·F·R<sub>eq</sub>, R<sub>eq</sub> = (2/3)·(R³ − r³)/(R² − r²)', 'n faces frottantes, F l’effort presseur'],
      ['Embrayage, usure uniforme', 'R<sub>eq</sub> = (R + r)/2', 'garniture rodée'],
      ['Coulisseau arc-bouté (longueur de guidage h)', 'x ≥ h/(2f)', 'x : distance de l’effort à l’axe de guidage']]),
      q: [{ t: 'Angle de frottement', gen() {
        const f = pick([0.1, 0.15, 0.2, 0.3, 0.4, 0.6]), phi = Math.atan(f) * 180 / Math.PI;
        return { text: `Coefficient de frottement f = ${fmt(f)}. Quel est l’angle de frottement φ (demi-angle du cône), et donc la pente maximale sur laquelle un objet tient sans glisser ?`, fig: figCone(), fields: [{ l: 'φ', u: '°', a: phi, tol: .02 }],
          corr: pas([`tan φ = f, donc φ = arctan ${fmt(f)} = <b>${fmt(phi)}°</b>.`, `C’est aussi la pente limite : sur une pente α, ça tient tant que tan α ≤ f, soit α ≤ ${fmt(phi)}°.`, 'La masse n’intervient pas : elle appuie autant qu’elle tire, et s’élimine.'],
            'φ = arctan f : angle du cône de frottement et pente limite d’adhérence.') };
      } }] },
    { k: 'methode', h: ol([
      '<b>Repérer les contacts avec frottement</b> (l’énoncé le dit) ; les autres restent parfaits.',
      '<b>Trouver le sens du glissement</b> (ou de la tendance au glissement) : T s’y oppose. C’est souvent la vraie difficulté ; un tracé de vitesses aide.',
      '<b>Écrire T = f·N</b> à la limite du glissement (ou T ≤ f·N pour vérifier l’adhérence).',
      '<b>Appliquer le PFS</b> comme d’habitude, avec ces relations en plus : elles remplacent des inconnues.',
      '<b>Conclure</b> : l’effort obtenu est-il atteignable ? l’adhérence est-elle assurée ? y a-t-il arc-boutement ?']),
      q: [{ t: 'Pousser sur une pente', gen() {
        const m = pick([20, 40, 60]), a = pick([10, 15, 20]), f = pick([0.2, 0.3, 0.4]), r = a * Math.PI / 180, Fm = m * g * (Math.sin(r) + f * Math.cos(r));
        return { text: `Une caisse de ${m} kg est sur une pente de ${a}° (f = ${fmt(f)}). Quelle force minimale, parallèle à la pente et vers le haut, faut-il pour la faire monter (à vitesse constante) ?`, fig: figPente(a, { pousse: 1 }), fields: [{ l: 'F', u: 'N', a: Fm, tol: .02 }],
          corr: pas([`La caisse monte : elle glisse vers le haut, le frottement s’oppose donc vers le bas, avec T = f·N.`, `Perpendiculairement à la pente : N = m·g·cos ${a}° = ${fmt(m * g * Math.cos(r))} N.`, `Le long de la pente : F = m·g·sin ${a}° + f·N = ${fmt(m * g * Math.sin(r))} + ${fmt(f * m * g * Math.cos(r))} = <b>${fmt(Fm)} N</b>.`],
            'le sens du frottement se déduit du sens du glissement ; ensuite, PFS comme d’habitude.') };
      } }] },
    { k: 'exemple', h: pas([
      'Un <b>serre-joint</b> : la mâchoire mobile coulisse sur une barre ; elle est guidée sur une longueur h = 20 mm. On appuie sur la pièce à serrer à une distance x de la barre. Le frottement mâchoire-barre vaut f = 0,15.',
      'Quand on serre, la pièce repousse la mâchoire : celle-ci bascule légèrement et touche la barre en deux arêtes, une en haut, une en bas. Aux deux contacts, le frottement retient.',
      'Le calcul (PFS sur la mâchoire, frottement limite aux deux arêtes) donne la condition de blocage : x ≥ h/(2f) = 20 / (2 × 0,15) = <b>67 mm</b>.',
      'Si la pièce est serrée à plus de 67 mm de la barre, la mâchoire est <b>arc-boutée</b> : elle ne recule pas, quel que soit l’effort de serrage. C’est voulu.',
      'Plus le guidage h est court, ou plus f est grand, plus l’arc-boutement vient tôt. Un tiroir qui coince quand on le tire par un coin, c’est le même phénomène, mais non voulu.'],
      'l’arc-boutement ne dépend pas de la force, seulement de la géométrie et de f.'),
      q: [{ t: 'Arc-boutement', gen() {
        const h = pick([15, 20, 25, 30]), f = pick([0.1, 0.15, 0.2, 0.25]), x = h / (2 * f);
        return { text: `Une mâchoire coulisse sur une barre, guidée sur h = ${h} mm (f = ${fmt(f)}). À partir de quelle distance x de la barre l’effort de serrage arc-boute-t-il la mâchoire ?`, fig: figCoulisseau(), fields: [{ l: 'x<sub>min</sub>', u: 'mm', a: x, tol: .01 }],
          corr: pas([`Condition d’arc-boutement du coulisseau : x ≥ h/(2f).`, `x<sub>min</sub> = ${h} / (2 × ${fmt(f)}) = <b>${fmt(x)} mm</b>.`, 'Lecture : la force de serrage n’apparaît pas. Si l’effort est appliqué assez loin, plus on serre, plus la mâchoire est retenue.'],
            'x ≥ h/(2f) : plus le guidage est court, plus vite on arc-boute.') };
      } }] },
    { k: 'pieges', h: tab(['Le piège', 'Le bon réflexe'], [
      ['Écrire T = f·N alors que rien ne glisse.', 'En adhérence, T ≤ f·N : T vaut ce que demande l’équilibre. On n’écrit T = f·N qu’à la limite du glissement.'],
      ['Mettre le frottement dans le sens du mouvement.', 'Il s’oppose à la vitesse de glissement (ou à sa tendance).'],
      ['Croire qu’un objet plus lourd tient mieux sur une pente.', 'La masse s’élimine : seule compte tan α ≤ f.'],
      ['Oublier qu’un embrayage multidisques a plusieurs faces frottantes.', 'Compter les faces : n disques garnis des deux côtés donnent 2n faces.'],
      ['Confondre rayon extérieur et rayon équivalent.', 'Le frottement agit sur toute la couronne : prendre R<sub>eq</sub>.']]),
      q: [{ t: 'Embrayage', gen() {
        const R = pick([0.1, 0.12, 0.15]), r = R * pick([0.5, 0.6, 0.7]), Fv = pick([2000, 3000, 4000, 5000]), f = pick([0.25, 0.3, 0.35]), n = pick([2, 4, 6]), Req = 2 / 3 * (R ** 3 - r ** 3) / (R ** 2 - r ** 2), Cm = n * f * Fv * Req;
        return { text: `Un embrayage a ${n} faces frottantes, des garnitures de rayons ${fmt(r * 1000)} mm et ${fmt(R * 1000)} mm, serrées par F = ${Fv} N, f = ${fmt(f)}, pression uniforme. Couple maximal transmissible ?`, fig: figGarniture(), fields: [{ l: 'C', u: 'N·m', a: Cm, tol: .02 }],
          corr: pas([`Rayon équivalent (pression uniforme) : R<sub>eq</sub> = (2/3)·(R³ − r³)/(R² − r²) = ${fmt(Req * 1000)} mm.`, `Une face transmet f·F·R<sub>eq</sub> = ${fmt(f)} × ${Fv} × ${fmt(Req, 4)} = ${fmt(f * Fv * Req)} N·m.`, `${n} faces : C = ${n} × ${fmt(f * Fv * Req)} = <b>${fmt(Cm)} N·m</b>.`],
            'C = n·f·F·R<sub>eq</sub> : multiplier les faces est le moyen le plus simple d’augmenter le couple.') };
      } }] },
  ] };

  // ================================================================
  //        LES DESSINS DES EXERCICES (sans la réponse)
  // ================================================================
  const q1 = (v) => Math.round(v * 10) / 10;
  const art = (x, y, l) => `<circle cx="${q1(x)}" cy="${q1(y)}" r="6" fill="#fff" stroke="${C.t}" stroke-width="2"/>` + (l ? txt(q1(x + 9), q1(y - 9), l) : '');
  // scène plane : points [x, y, nom] en m, flèches [x, y, X, Y, nom] (direction de la force), segments o.seg [x1, y1, x2, y2]
  function scene(pts, fleches, alt, o) {
    o = o || {};
    const tous = pts.concat((o.seg || []).flatMap((s) => [[s[0], s[1]], [s[2], s[3]]]));
    const xs = tous.map((p) => p[0]).concat([0]), ys = tous.map((p) => p[1]).concat([0]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const W = 500, H = 300, m = 75, k = Math.min((W - 2 * m) / Math.max(x1 - x0, 1e-6), (H - 2 * m) / Math.max(y1 - y0, 1e-6), 600);
    const X = (x) => q1(m + (x - x0) * k), Y = (y) => q1(H - m - (y - y0) * k);
    let s = svgO(W, H, alt) + fl(X(x0) - 35, Y(0), X(x1) + 50, Y(0), C.g, 'x', X(x1) + 54, Y(0) + 5) + fl(X(0), Y(y0) + 35, X(0), Y(y1) - 50, C.g, 'y', X(0) + 8, Y(y1) - 52);
    (o.seg || []).forEach((g2) => { s += `<line x1="${X(g2[0])}" y1="${Y(g2[1])}" x2="${X(g2[2])}" y2="${Y(g2[3])}" stroke="${C.b}" stroke-width="5" stroke-linecap="round"/>`; });
    fleches.forEach((f) => { const n = Math.hypot(f[2], f[3]) || 1, ux = f[2] / n, uy = f[3] / n; s += fl(X(f[0]), Y(f[1]), q1(X(f[0]) + 62 * ux), q1(Y(f[1]) - 62 * uy), C.r, f[4], q1(X(f[0]) + 66 * ux + 4), q1(Y(f[1]) - 66 * uy - 4)); });
    pts.forEach((p) => { s += `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4" fill="${C.t}"/>` + txt(X(p[0]) - 18, Y(p[1]) + 18, p[2]); });
    return s + '</svg>';
  }
  // figure de changement de base : la base 1 tourne de θ autour de z0
  const figBase = (th) => { const r = rad(th), cx = 150, cy = 165, L = 115, ax = (a, c, l) => fl(cx, cy, q1(cx + L * Math.cos(a)), q1(cy - L * Math.sin(a)), c, l, q1(cx + (L + 12) * Math.cos(a) - 6), q1(cy - (L + 12) * Math.sin(a) + 5));
    const arc = (a0, a1, rr) => `<path d="M${q1(cx + rr * Math.cos(a0))} ${q1(cy - rr * Math.sin(a0))} A${rr} ${rr} 0 0 0 ${q1(cx + rr * Math.cos(a1))} ${q1(cy - rr * Math.sin(a1))}" fill="none" stroke="${C.o}" stroke-width="1.6"/>`;
    return svgO(330, 300, 'figure de changement de base : la base 1 tourne de θ autour de z0') + ax(0, C.t, 'x₀') + ax(Math.PI / 2, C.t, 'y₀') + ax(r, C.b, 'x₁') + ax(r + Math.PI / 2, C.b, 'y₁') + arc(0, r, 60) + arc(Math.PI / 2, r + Math.PI / 2, 48) +
      txt(q1(cx + 70 * Math.cos(r / 2)), q1(cy - 70 * Math.sin(r / 2) + 5), 'θ', { c: C.o, s: 15 }) + txt(q1(cx + 58 * Math.cos(Math.PI / 2 + r / 2) - 4), q1(cy - 58 * Math.sin(Math.PI / 2 + r / 2) + 5), 'θ', { c: C.o, s: 15 }) +
      `<circle cx="${cx}" cy="${cy}" r="6" fill="#fff" stroke="${C.t}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="1.8" fill="${C.t}"/>` + txt(cx - 20, cy + 26, 'z₀ = z₁') + '</svg>'; };
  const figVolant = () => svgO(360, 230, 'un volant tourné à deux mains : deux forces égales et opposées') + `<circle cx="180" cy="115" r="80" fill="none" stroke="${C.b}" stroke-width="7"/><circle cx="180" cy="115" r="10" fill="${C.f}" stroke="${C.t}" stroke-width="2"/><line x1="100" y1="115" x2="260" y2="115" stroke="${C.g}" stroke-width="3"/>` +
    fl(100, 115, 100, 45, C.r, 'F', 108, 55) + fl(260, 115, 260, 185, C.r, 'F', 268, 182) + txt(180, 145, 'O', { a: 'middle' }) + '</svg>';
  const figLevier = (a, b) => { const k = 260 / (a + b), xA = 62 + b * k, xF = 62 + (a + b) * k;
    return svgO(400, 190, 'un levier sur son point d’appui : la charge d’un côté, la main de l’autre') + `<line x1="40" y1="110" x2="${q1(xF + 16)}" y2="110" stroke="${C.b}" stroke-width="7" stroke-linecap="round"/>${appui(q1(xA), 114)}<rect x="40" y="70" width="44" height="36" fill="${C.f}" stroke="${C.t}" stroke-width="2"/>` +
      txt(62, 62, 'charge', { a: 'middle' }) + fl(q1(xF), 40, q1(xF), 104, C.r, 'F', q1(xF + 8), 50) + `<line x1="62" y1="160" x2="${q1(xA)}" y2="160" stroke="${C.o}" stroke-width="1.5"/><line x1="${q1(xA)}" y1="160" x2="${q1(xF)}" y2="160" stroke="${C.o}" stroke-width="1.5"/>` +
      txt(q1((62 + xA) / 2), 178, 'b', { c: C.o, a: 'middle' }) + txt(q1((xA + xF) / 2), 178, 'a', { c: C.o, a: 'middle' }) + '</svg>'; };
  const figPont = (L, a) => { const k = 400 / L, xa = 60, xb = 460, xc = q1(xa + a * k);
    return svgO(520, 200, 'un pont sur deux appuis et un camion arrêté dessus') + `<rect x="${xa - 10}" y="100" width="${xb - xa + 20}" height="12" fill="${C.f}" stroke="${C.b}" stroke-width="2"/>${appui(xa, 112)}${appui(xb, 112)}` +
      `<rect x="${xc - 34}" y="62" width="50" height="34" rx="3" fill="#fde9dc" stroke="${C.o}" stroke-width="2"/><rect x="${xc + 16}" y="72" width="20" height="24" rx="3" fill="#fde9dc" stroke="${C.o}" stroke-width="2"/><circle cx="${xc - 20}" cy="96" r="5" fill="${C.t}"/><circle cx="${xc + 24}" cy="96" r="5" fill="${C.t}"/>` +
      txt(xa, 160, 'A', { a: 'middle' }) + txt(xb, 160, 'B', { a: 'middle' }) + `<line x1="${xa}" y1="176" x2="${xc}" y2="176" stroke="${C.o}" stroke-width="1.5"/>` + txt(q1((xa + xc) / 2), 193, fmt(a) + ' m', { c: C.o, a: 'middle' }) + '</svg>'; };
  const figTrap = (p1, p2) => { const hm = 70 / Math.max(p1, p2), h1 = q1(p1 * hm), h2 = q1(p2 * hm);
    return svgO(540, 180, 'une poutre portant une charge qui varie régulièrement de p1 en A à p2 en B') + `<rect x="60" y="120" width="400" height="14" fill="${C.f}" stroke="${C.b}" stroke-width="2"/><path d="M60 118L60 ${118 - h1}L460 ${118 - h2}L460 118Z" fill="#fde9dc" stroke="${C.o}" stroke-width="1.5"/>` +
      [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => { const x = 60 + 50 * k, hh = h1 + (h2 - h1) * k / 8; return hh > 9 ? fl(x, q1(118 - hh), x, 116, C.o) : ''; }).join('') +
      txt(60, 160, 'A', { a: 'middle' }) + txt(460, 160, 'B', { a: 'middle' }) + txt(20, q1(122 - h1), 'p₁', { c: C.o }) + txt(470, q1(122 - h2), 'p₂', { c: C.o }) + '</svg>'; };
  const figPlaque = (a, b, D, xh, yh) => { const k = Math.min(360 / a, 190 / b), x0 = 80, y0 = 255, W = q1(a * k), H = q1(b * k);
    return svgO(500, 300, 'une plaque rectangulaire percée d’un trou') + `<rect x="${x0}" y="${y0 - H}" width="${W}" height="${H}" fill="${C.f}" stroke="${C.b}" stroke-width="2"/><circle cx="${q1(x0 + xh * k)}" cy="${q1(y0 - yh * k)}" r="${q1(D / 2 * k)}" fill="#fff" stroke="${C.b}" stroke-width="2"/>` +
      fl(x0, y0, x0 + W + 40, y0, C.g, 'x', x0 + W + 44, y0 + 5) + fl(x0, y0, x0, y0 - H - 40, C.g, 'y', x0 + 8, y0 - H - 40) + txt(x0 - 18, y0 + 16, 'O') +
      txt(q1(x0 + W / 2), y0 + 32, a + ' mm', { c: C.o, a: 'middle' }) + txt(x0 - 8, q1(y0 - H / 2), b + ' mm', { c: C.o, a: 'end' }) + txt(q1(x0 + xh * k), q1(y0 - yh * k + 4), 'Ø' + D, { a: 'middle', s: 11 }) + '</svg>'; };
  const figGarniture = () => svgO(300, 220, 'une garniture en couronne, de rayons r et R') + `<circle cx="150" cy="110" r="90" fill="#fde9dc" stroke="${C.o}" stroke-width="2"/><circle cx="150" cy="110" r="55" fill="#fff" stroke="${C.o}" stroke-width="2"/><circle cx="150" cy="110" r="3" fill="${C.t}"/>` +
    fl(150, 110, q1(150 + 90 * Math.cos(-0.6)), q1(110 + 90 * Math.sin(-0.6)), C.t, 'R', q1(150 + 66 * Math.cos(-0.6) + 6), q1(110 + 66 * Math.sin(-0.6) - 8)) + fl(150, 110, q1(150 + 55 * Math.cos(2.4)), q1(110 + 55 * Math.sin(2.4)), C.t, 'r', q1(150 + 30 * Math.cos(2.4) - 10), q1(110 + 30 * Math.sin(2.4) - 8)) + '</svg>';
  const figCoulisseau = () => svgO(420, 245, 'une mâchoire de serre-joint qui coulisse sur une barre') + `<rect x="80" y="10" width="16" height="220" fill="#d5dde4" stroke="${C.t}" stroke-width="1.5"/><path d="M70 80H106V160H70Z" fill="${C.f}" stroke="${C.b}" stroke-width="2"/><path d="M106 120H330V150H106" fill="${C.f}" stroke="${C.b}" stroke-width="2"/>` +
    fl(318, 215, 318, 153, C.r, 'F', 326, 205) + `<line x1="52" y1="80" x2="52" y2="160" stroke="${C.o}" stroke-width="1.5"/>` + txt(44, 125, 'h', { c: C.o, a: 'end' }) + `<line x1="88" y1="232" x2="318" y2="232" stroke="${C.o}" stroke-width="1.5"/>` + txt(203, 226, 'x', { c: C.o, a: 'middle' }) + '</svg>';
  const figPotence = (a) => { const xA = 60, y = 70, xB = 450, xC = xA + 170, yD = q1(y + 170 * Math.tan(rad(a)));
    return svgO(520, Math.max(230, yD + 30), 'une potence : bras articulé au mur en A, soutenu par une biellette DC') + `<rect x="30" y="20" width="18" height="${yD}" fill="#d5dde4" stroke="${C.t}" stroke-width="1.5"/><line x1="${xA}" y1="${y}" x2="${xB}" y2="${y}" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/><line x1="${xA}" y1="${yD}" x2="${xC}" y2="${y}" stroke="${C.o}" stroke-width="5" stroke-linecap="round"/>` +
      [[xA, y, 'A'], [xC, y, 'C'], [xB, y, 'B'], [xA, yD, 'D']].map((p) => art(p[0], p[1], p[2])).join('') + fl(xB, y + 8, xB, y + 80, C.r, 'charge', xB - 64, y + 76) + txt(xC - 52, y + 24, a + '°', { c: C.o }) + '</svg>'; };
  const figBarre = (th) => { const r = rad(th), xA = 70, yA = 250, L = 230, xB = q1(xA + L * Math.cos(r)), yB = q1(yA - L * Math.sin(r)), xW = q1(Math.max(xB + 90, 330));
    return svgO(xW + 40, 290, 'une barre articulée au sol en A, retenue en B par un câble horizontal') + sol(30, xW + 20, yA + 8) + `<rect x="${xW}" y="${yB - 40}" width="16" height="${q1(yA + 8 - yB + 40)}" fill="#d5dde4" stroke="${C.t}" stroke-width="1.5"/><line x1="${xA}" y1="${yA}" x2="${xB}" y2="${yB}" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/><line x1="${xB}" y1="${yB}" x2="${xW}" y2="${yB}" stroke="${C.t}" stroke-width="2" stroke-dasharray="6 4"/>` +
      art(xA, yA, 'A') + art(xB, yB, 'B') + fl(q1((xA + xB) / 2), q1((yA + yB) / 2), q1((xA + xB) / 2), q1((yA + yB) / 2 + 60), C.r, 'P', q1((xA + xB) / 2 + 6), q1((yA + yB) / 2 + 56)) + txt(xA + 50, yA - 8, th + '°', { c: C.o }) + txt(q1(xB + 20), q1(yB - 8), 'câble') + '</svg>'; };
  const figEchelle = (al) => { const r = rad(al), L = 240, xF = 60, yF = 260, xT = q1(xF + L * Math.cos(r)), yT = q1(yF - L * Math.sin(r));
    return svgO(q1(xT + 60), 300, 'une échelle posée au sol et appuyée contre un mur') + sol(20, q1(xT + 40), yF + 6) + `<rect x="${xT}" y="10" width="18" height="${yF - 4}" fill="#d5dde4" stroke="${C.t}" stroke-width="1.5"/><line x1="${xF}" y1="${yF}" x2="${xT}" y2="${yT}" stroke="${C.b}" stroke-width="7" stroke-linecap="round"/>` +
      fl(q1((xF + xT) / 2), q1((yF + yT) / 2), q1((xF + xT) / 2), q1((yF + yT) / 2 + 55), C.r, 'P', q1((xF + xT) / 2 + 6), q1((yF + yT) / 2 + 52)) + txt(xF + 40, yF - 8, 'α', { c: C.o, s: 15 }) + '</svg>'; };
  const figCoude = (a, b) => { const k = 400, xO = 120, yO = 190, ya = q1(yO - a * k), xb = q1(xO + b * k);
    return svgO(q1(xb + 80), 250, 'un levier coudé à angle droit sur son pivot O') + `<path d="M${xO} ${ya}L${xO} ${yO}L${xb} ${yO}" fill="none" stroke="${C.b}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>` + pivot(xO, yO) +
      fl(xO + 72, ya, xO + 8, ya, C.r, 'F₁', xO + 46, ya - 9) + fl(xb, yO - 72, xb, yO - 8, C.r, 'F₂', xb + 8, yO - 56) + txt(xO - 28, yO + 4, 'O') + '</svg>'; };
  const figTrottoir = (R, h) => { const k = 100 / R, cx = 170, gy = 240, cy = q1(gy - R * k), d = Math.sqrt(R * R - sq(R - h)) * k, xK = q1(cx + d), yK = q1(gy - h * k);
    return svgO(440, 270, 'une roue contre l’arête K d’un trottoir') + sol(20, 420, gy) + `<rect x="${xK}" y="${yK}" width="${q1(420 - xK)}" height="${q1(gy - yK)}" fill="#e4e9ee" stroke="${C.t}" stroke-width="1.5"/><circle cx="${cx}" cy="${cy}" r="100" fill="none" stroke="${C.b}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.t}"/>` +
      `<line x1="${cx}" y1="${cy}" x2="${xK}" y2="${yK}" stroke="${C.o}" stroke-width="1.6" stroke-dasharray="5 4"/><line x1="${xK}" y1="${yK}" x2="${xK}" y2="${q1(yK - 90)}" stroke="${C.g}" stroke-width="1.4" stroke-dasharray="4 4"/>` + txt(cx - 18, cy - 8, 'O') + txt(xK + 6, yK - 6, 'K') + txt(xK - 24, q1(yK - 40), 'β', { c: C.o, s: 15 }) + '</svg>'; };
  const figVehicule = () => { const gy = 230, R = 40, xr = 90, xf = 390, cy = gy - R, d = q1(Math.sqrt(R * R - sq(R - 18))), xK = xf + d, yK = gy - 18;
    return svgO(500, 300, 'un véhicule dont les roues avant arrivent contre un trottoir') + sol(20, 490, gy) + `<rect x="${xK}" y="${yK}" width="${q1(490 - xK)}" height="18" fill="#e4e9ee" stroke="${C.t}" stroke-width="1.5"/><rect x="60" y="${cy - 70}" width="370" height="62" rx="10" fill="${C.f}" stroke="${C.b}" stroke-width="2"/>` +
      `<circle cx="${xr}" cy="${cy}" r="${R}" fill="#fff" stroke="${C.t}" stroke-width="5"/><circle cx="${xf}" cy="${cy}" r="${R}" fill="#fff" stroke="${C.t}" stroke-width="5"/><circle cx="${xr}" cy="${cy}" r="3" fill="${C.t}"/><circle cx="${xf}" cy="${cy}" r="3" fill="${C.t}"/><circle cx="240" cy="${cy - 40}" r="6" fill="${C.r}"/>` +
      txt(250, cy - 44, 'G') + fl(240, cy - 34, 240, cy + 30, C.r, 'P', 246, cy + 26) + txt(xr, gy + 22, 'I', { a: 'middle' }) + txt(xK + 4, yK - 6, 'K') +
      `<line x1="${xr}" y1="${gy + 34}" x2="${xf}" y2="${gy + 34}" stroke="${C.o}" stroke-width="1.4"/><line x1="${xr}" y1="${gy + 58}" x2="240" y2="${gy + 58}" stroke="${C.o}" stroke-width="1.4"/>` + txt(q1((xr + xf) / 2), gy + 30, 'e', { c: C.o, a: 'middle' }) + txt(165, gy + 54, 'a', { c: C.o, a: 'middle' }) +
      txt(64, cy - 80, 'roues arrière motrices', { s: 12 }) + txt(300, cy - 80, 'roues avant libres', { s: 12 }) + '</svg>'; };
  const verin = (A2, B2) => { const dx = B2[0] - A2[0], dy = B2[1] - A2[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l;
    return `<line x1="${q1(A2[0])}" y1="${q1(A2[1])}" x2="${q1(A2[0] + ux * l * 0.58)}" y2="${q1(A2[1] + uy * l * 0.58)}" stroke="${C.o}" stroke-width="14" stroke-linecap="round"/><line x1="${q1(A2[0] + ux * l * 0.4)}" y1="${q1(A2[1] + uy * l * 0.4)}" x2="${q1(B2[0])}" y2="${q1(B2[1])}" stroke="${C.t}" stroke-width="5" stroke-linecap="round"/>`; };
  const figBrasVerin = (th, Lb, c, D) => { const r = rad(th), k = 120, xO = 70, yO = 200, P2 = (x, y) => [q1(xO + x * k), q1(yO - y * k)], B2 = P2(Lb * Math.cos(r), Lb * Math.sin(r)), C2 = P2(c * Math.cos(r), c * Math.sin(r)), D2 = P2(D[0], D[1]), gy = D2[1] + 8, W = Math.max(B2[0] + 90, 360);
    return svgO(W, gy + 20, 'un bras articulé en O sur le bâti, soulevé par un vérin articulé entre D et C') + sol(20, W - 10, gy) + `<rect x="${xO - 8}" y="${yO}" width="16" height="${q1(gy - yO)}" fill="#d5dde4" stroke="${C.t}" stroke-width="1.5"/><line x1="${xO}" y1="${yO}" x2="${B2[0]}" y2="${B2[1]}" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/>` +
      verin(D2, C2) + [[xO, yO, 'O'], [C2[0], C2[1], 'C'], [B2[0], B2[1], 'B'], [D2[0], D2[1], 'D']].map((p) => art(p[0], p[1], p[2])).join('') + fl(B2[0], B2[1] + 8, B2[0], B2[1] + 70, C.r, 'charge', B2[0] + 8, B2[1] + 64) + '</svg>'; };

  // ================================================================
  //   CROQUIS DES LIAISONS, DES MÉCANISMES ET DES CONTACTS (un dessin par question)
  // ================================================================
  const BATI = ['#eef3f7', '#d6e1ea', '#bfcfdc'], MOB = ['#fdeee2', '#f6d6bd', '#e9bb96'], NOIR = ['#8496a3', '#6b7f8d', '#566a78'];
  // perspective cavalière : x vers la droite, y en profondeur (fuyante à 30°), z vers le haut
  const PR = (ox, oy) => (x, y, z) => [q1(ox + x + 0.43 * y), q1(oy - z - 0.25 * y)];
  const chemin = (pts) => 'M' + pts.map((p) => p[0] + ' ' + p[1]).join('L') + 'Z';
  const poly = (pts, fill, op) => `<path d="${chemin(pts)}" fill="${fill}"${op != null ? ` fill-opacity="${op}"` : ''} stroke="${C.t}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const boite = (P, x, y, z, dx, dy, dz, c, op) => poly([P(x, y, z + dz), P(x + dx, y, z + dz), P(x + dx, y + dy, z + dz), P(x, y + dy, z + dz)], c[0], op) + poly([P(x + dx, y, z), P(x + dx, y + dy, z), P(x + dx, y + dy, z + dz), P(x + dx, y, z + dz)], c[2], op) + poly([P(x, y, z), P(x + dx, y, z), P(x + dx, y, z + dz), P(x, y, z + dz)], c[1], op);
  function enveloppe(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    p.forEach((q) => { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
    p.slice().reverse().forEach((q) => { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  const cercleYZ = (r, yc, zc) => Array.from({ length: 28 }, (_, i) => [yc + r * Math.cos(Math.PI * i / 14), zc + r * Math.sin(Math.PI * i / 14)]);
  const cylX = (P, x1, x2, yc, zc, r, c, op) => { const s = cercleYZ(r, yc, zc), b = s.map((p) => P(x2, p[0], p[1])); return poly(enveloppe(s.map((p) => P(x1, p[0], p[1])).concat(b)), c[1], op) + poly(b, c[0], op); };
  // prisme d’axe x, de section convexe (y, z) parcourue dans le sens trigonométrique
  const prismeX = (P, x1, x2, sec, c) => { let s = ''; sec.forEach((a, i) => { const b = sec[(i + 1) % sec.length], ny = b[1] - a[1], nz = a[0] - b[0]; if (ny < -1e-9 || nz > 1e-9) s += poly([P(x1, a[0], a[1]), P(x2, a[0], a[1]), P(x2, b[0], b[1]), P(x1, b[0], b[1])], nz > 0 ? c[0] : c[1]); }); return s + poly(sec.map((p) => P(x2, p[0], p[1])), c[2]); };
  const trou = (P, x, yc, zc, r) => `<path d="${chemin(cercleYZ(r, yc, zc).map((p) => P(x, p[0], p[1])))}" fill="none" stroke="${C.t}" stroke-width="1.1"/>`;
  const disqueXY = (P, xc, yc, z, r, fill) => `<path d="${chemin(Array.from({ length: 28 }, (_, i) => P(xc + r * Math.cos(Math.PI * i / 14), yc + r * Math.sin(Math.PI * i / 14), z)))}" fill="${fill}" stroke="${C.t}" stroke-width="1.2"/>`;
  const boule = (Q, r, c) => `<circle cx="${Q[0]}" cy="${Q[1]}" r="${r}" fill="${c[1]}" stroke="${C.t}" stroke-width="1.3"/><ellipse cx="${q1(Q[0] - r * .35)}" cy="${q1(Q[1] - r * .4)}" rx="${q1(r * .3)}" ry="${q1(r * .18)}" fill="#fff" opacity=".75"/>`;
  const tige = (Q1, Q2, c, w) => `<line x1="${Q1[0]}" y1="${Q1[1]}" x2="${Q2[0]}" y2="${Q2[1]}" stroke="${C.t}" stroke-width="${(w || 14) + 3}" stroke-linecap="round"/><line x1="${Q1[0]}" y1="${Q1[1]}" x2="${Q2[0]}" y2="${Q2[1]}" stroke="${c[1]}" stroke-width="${w || 14}" stroke-linecap="round"/>`;
  const triedre = (X, Y) => fl(X, Y, X + 42, Y, C.t, 'x', X + 46, Y + 5) + fl(X, Y, X, Y - 42, C.t, 'z', X - 13, Y - 34) + fl(X, Y, X + 28, Y - 16, C.t, 'y', X + 31, Y - 18);
  const ptA = (Q, l) => `<circle cx="${Q[0]}" cy="${Q[1]}" r="3.6" fill="${C.r}"/>` + txt(q1(Q[0] + 6), q1(Q[1] + 16), l || 'A', { c: C.r, s: 14 });
  const hachures = (x, y, w, h) => { let s = ''; for (let k = 10; k < h + w; k += 12) s += `<line x1="${q1(x + Math.max(0, k - h))}" y1="${q1(y + Math.min(h, k))}" x2="${q1(x + Math.min(w, k))}" y2="${q1(y + Math.max(0, k - w))}" stroke="${C.t}" stroke-width=".7"/>`; return s; };
  const barre2 = (a, b, c2) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c2 || C.b}" stroke-width="7" stroke-linecap="round"/>`;

  // le contact réel entre deux pièces (bâti en gris-bleu, pièce mobile en orange) ; o.axes : trièdre et point A
  function figContact(t, o) {
    o = o || {};
    const P = PR(40, 222), sol0 = () => boite(P, 0, 0, 0, 300, 150, 12, BATI);
    let s = '', A = null, B2 = null, alt = '', trois = true;
    const logement = (x, genre) => genre === 'rot' ? boule(P(x, 75, 85), 30, MOB) + boite(P, x - 36, 40, 50, 72, 70, 72, BATI, .35) : boite(P, x - 12, 5, 15, 24, 140, 140, BATI, .5) + trou(P, x + 12, 75, 85, 17);
    switch (t) {
      case 'ponctuelle': s = sol0() + boule(P(150, 75, 50), 38, MOB); A = P(150, 75, 12); alt = 'une sphère posée sur un plan'; break;
      case 'lin-rect': { const a = P(50, 75, 12), b = P(250, 75, 12); s = sol0() + cylX(P, 50, 250, 75, 42, 30, MOB) + (o.axes ? `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${C.r}" stroke-width="2" stroke-dasharray="6 4"/>` : ''); A = P(150, 75, 12); alt = 'un cylindre couché sur un plan'; break; }
      case 'appui-plan': s = sol0() + boite(P, 80, 35, 12, 150, 80, 48, MOB); A = P(155, 35, 12); alt = 'un bloc posé à plat sur un plan'; break;
      case 'rotule': s = boite(P, 70, 25, 0, 170, 100, 60, BATI) + disqueXY(P, 155, 75, 60, 36, '#9fb3c2') + tige(P(155, 75, 78), P(255, 75, 175), MOB) + (o.doigt ? tige(P(108, 75, 74), P(126, 75, 76), NOIR, 6) : '') + boule(P(155, 75, 78), 34, MOB); A = P(155, 75, 78); alt = o.doigt ? 'une boule dans une cuvette, avec un doigt qui l’empêche de tourner sur elle-même' : 'une boule tenue dans une cuvette sphérique'; break;
      case 'lin-ann': s = cylX(P, 165, 330, 75, 85, 9, MOB) + boule(P(165, 75, 85), 40, MOB) + cylX(P, 50, 280, 75, 85, 47, BATI, .35) + cylX(P, 280, 330, 75, 85, 9, MOB); A = P(165, 75, 85); alt = 'une sphère dans un tube cylindrique'; break;
      case 'court': s = cylX(P, 20, 330, 75, 85, 22, MOB) + boite(P, 150, 5, 15, 24, 140, 140, BATI, .5) + trou(P, 174, 75, 85, 23) + cylX(P, 174, 330, 75, 85, 22, MOB); A = P(162, 75, 85); alt = 'un arbre dans un alésage court'; break;
      case 'pivot-gl': case 'pivot': s = cylX(P, 15, 330, 75, 85, 22, MOB) + (t === 'pivot' ? cylX(P, 72, 95, 75, 85, 33, MOB) : '') + cylX(P, 95, 265, 75, 85, 50, BATI, .38) + trou(P, 265, 75, 85, 23) + cylX(P, 265, 330, 75, 85, 22, MOB) + (t === 'pivot' ? cylX(P, 268, 274, 75, 85, 28, NOIR) : ''); A = P(180, 75, 85); alt = t === 'pivot' ? 'un arbre dans un alésage long, avec un épaulement d’un côté et un anneau élastique de l’autre' : 'un arbre dans un alésage long'; break;
      case 'glissiere': s = boite(P, 0, 45, 0, 320, 60, 36, BATI) + boite(P, 110, 33, 8, 110, 12, 28, MOB) + boite(P, 110, 33, 36, 110, 84, 34, MOB); A = P(165, 33, 22); alt = 'un coulisseau à cheval sur un rail'; break;
      case 'helico': {
        const filets = (x1, x2) => { let f = ''; for (let x = x1 + 4; x < x2 - 8; x += 13) { const a = P(x, 72, 102), b = P(x + 7, 72, 68); f += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${C.t}" stroke-width="1"/>`; } return f; };
        const hex = Array.from({ length: 6 }, (_, i) => [75 + 44 * Math.cos(Math.PI / 6 + i * Math.PI / 3), 85 + 44 * Math.sin(Math.PI / 6 + i * Math.PI / 3)]);
        s = cylX(P, 15, 330, 75, 85, 18, MOB) + filets(15, 150) + prismeX(P, 150, 205, hex, BATI) + cylX(P, 205, 330, 75, 85, 18, MOB) + filets(205, 330); A = P(178, 75, 85); alt = 'une vis dans son écrou'; break;
      }
      case 'encastrement': s = boite(P, 0, 20, 0, 300, 110, 40, BATI) + boite(P, 60, 35, 40, 180, 80, 22, MOB) + disqueXY(P, 100, 75, 62, 11, NOIR[1]) + disqueXY(P, 200, 75, 62, 11, NOIR[1]); A = P(150, 35, 40); alt = 'une plaque vissée sur un bloc'; break;
      case 'rainure': trois = false;
        s = `<path d="M40 80H170V120H130V170H270V120H230V80H360V230H40Z" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.4"/><path d="M176 40H224V124H264V164H136V124H176Z" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.4"/>` +
          txt(200, 212, 'bâti, avec sa rainure en T', { a: 'middle', s: 12 }) + txt(232, 52, 'tenon', { s: 12 }) + txt(20, 258, 'Vue en coupe : la rainure se prolonge perpendiculairement au dessin.', { s: 12, c: '#587083' });
        alt = 'un tenon en T dans une rainure en T, vue en coupe'; break;
      case 'roulement': { trois = false; const L = !!o.libre;
        s = `<line x1="30" y1="205" x2="420" y2="205" stroke="${C.t}" stroke-width="1" stroke-dasharray="14 4 3 4"/><rect x="30" y="165" width="390" height="40" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.3"/><rect x="168" y="140" width="22" height="25" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.3"/><rect x="250" y="151" width="6" height="14" fill="${NOIR[1]}"/>` +
          `<path d="M120 50H330V${L ? 110 : 123}H${L ? 120 : 250}${L ? '' : 'V110H120'}Z" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.3"/>` + hachures(120, 50, 210, 60) + (L ? '' : `<rect x="184" y="110" width="6" height="11" fill="${NOIR[1]}"/>`) +
          `<rect x="190" y="110" width="60" height="14" fill="${NOIR[0]}" stroke="${C.t}" stroke-width="1.2"/><rect x="190" y="151" width="60" height="14" fill="${NOIR[0]}" stroke="${C.t}" stroke-width="1.2"/><circle cx="220" cy="137.5" r="12" fill="#fff" stroke="${C.t}" stroke-width="1.4"/>` +
          txt(340, 84, 'logement') + txt(342, 190, 'arbre') + txt(262, 140, 'roulement', { s: 12 }) + txt(20, 258, 'Demi-coupe : seule la moitié au-dessus de l’axe est dessinée.', { s: 12, c: '#587083' });
        alt = L ? 'un roulement à billes libre en translation dans son logement, en demi-coupe' : 'un roulement à billes arrêté sur l’arbre et dans son logement, en demi-coupe'; break; }
      // deux liaisons en parallèle entre l’arbre et le bâti
      case 'eq-rot-la': case 'eq-rot-rot': case 'eq-la-la': {
        const gA = t === 'eq-la-la' ? 'court' : 'rot', gB = t === 'eq-rot-rot' ? 'rot' : 'court';
        s = cylX(P, 15, 345, 75, 85, 16, MOB) + logement(90, gA) + logement(265, gB) + cylX(P, gB === 'rot' ? 301 : 277, 345, 75, 85, 16, MOB); A = P(90, 75, 85); B2 = P(265, 75, 85);
        alt = t === 'eq-rot-la' ? 'un arbre tenu par une rotule en A et une linéaire annulaire en B' : t === 'eq-rot-rot' ? 'un arbre tenu par deux rotules, en A et en B' : 'un arbre tenu par deux alésages courts, en A et en B'; break; }
      case 'eq-pg-ap': s = cylX(P, 15, 340, 75, 85, 18, MOB) + cylX(P, 98, 120, 75, 85, 32, MOB) + cylX(P, 120, 290, 75, 85, 48, BATI, .38) + trou(P, 290, 75, 85, 19) + cylX(P, 290, 340, 75, 85, 18, MOB); A = P(205, 75, 85); alt = 'un arbre dans un alésage long, son épaulement en appui contre le bâti'; break;
      case 'eq-la-ap': s = cylX(P, 15, 340, 75, 85, 18, MOB) + cylX(P, 120, 145, 75, 85, 34, MOB) + boite(P, 145, 5, 15, 24, 140, 140, BATI, .5) + trou(P, 169, 75, 85, 19) + cylX(P, 169, 340, 75, 85, 18, MOB); A = P(157, 75, 85); alt = 'un arbre dans un alésage court, son épaulement en appui contre le bâti'; break;
      case 'eq-ap-ap': s = boite(P, 40, 120, 0, 260, 14, 190, BATI) + boite(P, 26, 0, 0, 14, 134, 190, BATI) + boite(P, 40, 40, 50, 120, 80, 80, MOB); A = P(40, 80, 90); alt = 'un bloc en appui contre deux parois perpendiculaires'; break;
    }
    const axes = o.axes || /^eq-/.test(t);
    return svgO(470, 270, alt) + s + (trois && axes ? (t === 'eq-ap-ap' ? triedre(380, 262) : triedre(40, 75)) : '') + (A && axes ? ptA(A) : '') + (B2 && axes ? ptA(B2, 'B') : '') + '</svg>';
  }
  const TYPE_NOM = { 'encastrement': 'encastrement', 'pivot': 'pivot', 'glissière': 'glissiere', 'hélicoïdale': 'helico', 'pivot glissant': 'pivot-gl', 'rotule à doigt': 'rotule', 'rotule (sphérique)': 'rotule', 'rotule': 'rotule', 'appui-plan': 'appui-plan', 'linéaire annulaire': 'lin-ann', 'linéaire rectiligne': 'lin-rect', 'ponctuelle (sphère-plan)': 'ponctuelle', 'ponctuelle': 'ponctuelle' };
  const figLiaison = (nom) => figContact(TYPE_NOM[nom] || 'pivot', { doigt: nom === 'rotule à doigt' });
  const TYPE_CONTACT = { 'une sphère posée sur un plan': 'ponctuelle', 'un cylindre posé sur un plan': 'lin-rect', 'une sphère dans un cylindre': 'lin-ann', 'un plan sur un plan': 'appui-plan', 'une sphère dans une sphère creuse': 'rotule', 'un cylindre long dans un alésage': 'pivot-gl' };

  // les liaisons dessinées dans le plan (x, y)
  function figPlan(t) {
    let s = '', alt = 'une liaison dans le plan';
    if (t === 'pivot') { s = barre2([200, 110], [360, 50]) + pivot(200, 110); alt = 'une liaison pivot d’axe z, dans le plan'; }
    else if (t === 'glissiere') { s = sol(90, 390, 150) + `<rect x="90" y="126" width="300" height="8" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.2"/><rect x="190" y="114" width="80" height="32" rx="3" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.4"/>` + barre2([230, 114], [330, 40]); alt = 'une liaison glissière de direction x, dans le plan'; }
    else if (t === 'appui') { s = barre2([100, 97], [380, 97]) + appui(220, 104); alt = 'un appui ponctuel de normale y'; }
    else if (t === 'encastrement') { s = `<rect x="70" y="40" width="22" height="150" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.4"/>` + hachures(70, 40, 22, 150) + barre2([96, 115], [380, 115]); alt = 'une poutre encastrée dans un mur'; }
    else if (t === 'rotule') { s = `<path d="M184 106A18 18 0 0 0 220 106" fill="none" stroke="${C.t}" stroke-width="3"/><line x1="202" y1="124" x2="202" y2="140" stroke="${C.t}" stroke-width="3"/>` + sol(165, 245, 140) + barre2([202, 106], [350, 40]) + `<circle cx="202" cy="106" r="11" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.6"/>`; alt = 'une liaison rotule, vue dans le plan'; }
    else { s = sol(80, 390, 150) + `<rect x="80" y="142" width="310" height="8" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.2"/>` + barre2([220, 118], [320, 50]) + `<circle cx="220" cy="118" r="24" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.6"/><circle cx="220" cy="118" r="4" fill="${C.t}"/>`; alt = 'un galet qui roule sur un rail'; }
    return svgO(420, 230, alt) + s + fl(30, 205, 80, 205, C.t, 'x', 84, 210) + fl(30, 205, 30, 155, C.t, 'y', 16, 162) + '</svg>';
  }

  // mécanismes plans (schémas cinématiques simplifiés)
  function figMeca(t) {
    let s = '', alt = '';
    const num = (x, y, n, c) => txt(x, y, n, { c: c || C.t, s: 14 });
    if (t === 'bielle') {
      const O = [90, 160], A = [140, 100], B = [320, 160];
      s = `<line x1="285" y1="140" x2="410" y2="140" stroke="${C.t}" stroke-width="2"/><line x1="285" y1="180" x2="410" y2="180" stroke="${C.t}" stroke-width="2"/>` + sol(285, 410, 182) + barre2(O, A) + barre2(A, B, C.o) + `<rect x="298" y="143" width="46" height="34" rx="3" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/>` + pivot(O[0], O[1]) + art(A[0], A[1], 'A') + art(B[0], B[1], 'B') + txt(O[0] - 28, O[1] - 6, 'O') + num(100, 124, '1', C.b) + num(228, 122, '2', C.o) + num(350, 132, '3') + num(392, 132, '0');
      alt = 'un système bielle-manivelle : manivelle 1, bielle 2, piston 3, bâti 0';
    } else if (t === 'quadri') {
      const O1 = [90, 180], A = [130, 90], B = [300, 70], O2 = [340, 180];
      s = barre2(O1, A) + barre2(A, B, C.o) + barre2(B, O2, C.v) + pivot(O1[0], O1[1]) + pivot(O2[0], O2[1]) + art(A[0], A[1], 'A') + art(B[0], B[1], 'B') + num(92, 130, '1', C.b) + num(210, 66, '2', C.o) + num(332, 124, '3', C.v) + num(210, 214, '0');
      alt = 'un quadrilatère articulé : manivelle 1, bielle 2, balancier 3, bâti 0';
    } else if (t === 'pelle') {
      const O = [70, 202], K = [247, 66], T = [225, 35], L = [345, 205], D1 = [125, 202], E1 = [150, 140], E2 = [190, 110];
      s = sol(40, 420, 222) + barre2(O, K) + barre2(T, L, C.o) + verin(D1, E1) + verin(E2, T) + pivot(O[0], O[1]) + pivot(D1[0], D1[1]) + [K, E1, E2, T].map((p) => art(p[0], p[1], '')).join('') + num(150, 175, 'flèche', C.b) + num(300, 118, 'balancier', C.o);
      alt = 'un bras de pelle : flèche, balancier et deux vérins';
    } else if (t === 'genouillere') {
      const O = [90, 70], A = [200, 120], H = [340, 60], B = [200, 205];
      s = `<line x1="172" y1="168" x2="172" y2="236" stroke="${C.t}" stroke-width="2"/><line x1="228" y1="168" x2="228" y2="236" stroke="${C.t}" stroke-width="2"/>` + sol(140, 260, 238) + barre2(O, A) + barre2(A, H) + barre2(A, [B[0], B[1] - 12], C.o) + `<rect x="178" y="193" width="44" height="40" rx="3" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/>` + pivot(O[0], O[1]) + art(A[0], A[1], 'A') + art(B[0], B[1] - 12, '') + num(250, 132, 'levier 1', C.b) + num(206, 160, '2', C.o) + num(232, 220, '3');
      alt = 'une presse à genouillère : levier 1, biellette 2, coulisseau 3';
    } else if (t === 'porte') {
      s = `<rect x="80" y="30" width="20" height="210" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.3"/>` + hachures(80, 30, 20, 210) + `<rect x="104" y="40" width="200" height="190" fill="${MOB[0]}" stroke="${C.t}" stroke-width="1.6"/><rect x="96" y="60" width="12" height="26" rx="3" fill="${NOIR[1]}"/><rect x="96" y="184" width="12" height="26" rx="3" fill="${NOIR[1]}"/>` + txt(116, 78, 'gond') + txt(116, 202, 'gond');
      alt = 'une porte sur deux gonds';
    } else {
      // poutres et appuis
      s = barre2([70, 110], [390, 110]);
      if (t === 'enc-app') s = `<rect x="48" y="50" width="22" height="120" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.3"/>` + hachures(48, 50, 22, 120) + s + appui(370, 117) + txt(80, 150, 'A') + txt(364, 160, 'B');
      if (t === 'piv-app') s += pivot(90, 110) + appui(370, 117) + txt(84, 156, 'A') + txt(364, 160, 'B');
      if (t === 'piv-piv') s += pivot(90, 110) + pivot(370, 110) + txt(84, 156, 'A') + txt(364, 156, 'B');
      if (t === 'piv-app-app') s += pivot(90, 110) + appui(230, 117) + appui(370, 117) + txt(84, 156, 'A') + txt(224, 160, 'B') + txt(364, 160, 'C');
      alt = 'une poutre et ses appuis';
    }
    return svgO(440, 250, alt) + s + '</svg>';
  }
  function figGraphe(S, Lk) {
    const cx = 220, cy = 120, R = 82, pt = (i) => [q1(cx + R * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / S)), q1(cy + R * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / S))];
    const ar = []; for (let i = 0; i < S - 1; i++) ar.push([i, i + 1]);
    const cand = S > 2 ? [[S - 1, 0]] : []; for (let i = 0; i < S; i++) for (let j = i + 2; j < S; j++) if (!(i === 0 && j === S - 1)) cand.push([i, j]);
    let k = 0; while (ar.length < Lk) { ar.push(k < cand.length ? cand[k] : ar[(k - cand.length) % (S - 1)].concat(['double'])); k++; }
    let s = svgO(440, 240, 'un graphe des liaisons : un rond par classe, un trait par liaison');
    ar.forEach((e) => { const a = pt(e[0]), b = pt(e[1]); if (e[2]) { const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .3, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .3; s += `<path d="M${a[0]} ${a[1]}Q${q1(mx)} ${q1(my)} ${b[0]} ${b[1]}" fill="none" stroke="${C.b}" stroke-width="2.4"/>`; } else s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${C.b}" stroke-width="2.4"/>`; });
    for (let i = 0; i < S; i++) { const p = pt(i); s += `<circle cx="${p[0]}" cy="${p[1]}" r="17" fill="${i ? MOB[0] : BATI[1]}" stroke="${C.t}" stroke-width="1.6"/>` + txt(p[0], q1(p[1] + 5), String(i), { a: 'middle', s: 14 }); }
    return s + txt(20, 232, 'Le rond 0 est le bâti.', { s: 12, c: '#587083' }) + '</svg>';
  }

  // efforts, actionneurs et contacts
  const figPoids = () => svgO(360, 230, 'une pièce, son centre de gravité G et son poids') + `<rect x="110" y="40" width="140" height="90" rx="6" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/><circle cx="180" cy="85" r="4" fill="${C.t}"/>` + txt(188, 82, 'G') + fl(180, 85, 180, 200, C.r, 'P = m·g', 188, 190) + '</svg>';
  const figPorteDessus = (d) => { const x = q1(60 + d * 3.2); return svgO(440, 240, 'une porte vue de dessus, poussée à la distance d de l’axe des gonds') + `<rect x="60" y="132" width="340" height="14" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/><circle cx="60" cy="139" r="9" fill="#fff" stroke="${C.t}" stroke-width="2"/>` + fl(x, 215, x, 150, C.r, 'F', x + 8, 205) + `<line x1="60" y1="110" x2="${x}" y2="110" stroke="${C.o}" stroke-width="1.5"/><path d="M60 104v12M${x} 104v12" stroke="${C.o}" stroke-width="1.5"/>` + txt(q1((60 + x) / 2), 100, 'd', { c: C.o, a: 'middle' }) + txt(26, 176, 'gonds') + txt(250, 230, 'vue de dessus', { s: 12, c: '#587083' }) + '</svg>'; };
  const figVerin = (o) => { o = o || {}; const dbl = !!o.double;
    let s = svgO(480, 210, dbl ? 'un vérin double effet en coupe : piston et tige' : 'un vérin en coupe : l’huile sous pression pousse le piston') + `<rect x="60" y="60" width="300" height="100" fill="#fff" stroke="${C.t}" stroke-width="3"/><rect x="63" y="63" width="147" height="94" fill="#d8ecf7"/>` + (dbl ? `<rect x="230" y="63" width="127" height="94" fill="#d8ecf7"/>` : '') +
      `<rect x="210" y="63" width="20" height="94" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/><rect x="230" y="98" width="200" height="24" fill="${MOB[0]}" stroke="${C.t}" stroke-width="1.5"/>` + [80, 100, 120, 140].map((y) => fl(168, y, 206, y, C.b)).join('') + txt(120, 50, 'p', { c: C.b, s: 15 }) +
      `<line x1="44" y1="63" x2="44" y2="157" stroke="${C.o}" stroke-width="1.4"/>` + txt(36, 114, 'D', { c: C.o, a: 'end' }) + txt(250, 190, dbl ? 'piston et tige' : 'piston', { s: 12, c: '#587083' });
    if (dbl) s += `<line x1="446" y1="98" x2="446" y2="122" stroke="${C.o}" stroke-width="1.4"/>` + txt(452, 115, 'd', { c: C.o });
    return s + '</svg>'; };
  const figRessort = () => { const zz = (x1, x2, y, n) => { let d = `M${x1} ${y}`; const p = (x2 - x1) / n; for (let i = 0; i < n; i++) d += `L${q1(x1 + p * (i + 0.25))} ${y - 16}L${q1(x1 + p * (i + 0.75))} ${y + 16}`; return d + `L${x2} ${y}`; };
    return svgO(480, 220, 'un ressort : à sa longueur libre, puis comprimé') + `<rect x="40" y="30" width="16" height="170" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.2"/>` + `<path d="${zz(56, 400, 70, 9)}" fill="none" stroke="${C.g}" stroke-width="2.5" stroke-dasharray="6 4"/>` + txt(230, 38, 'longueur libre L₀', { a: 'middle', c: '#587083' }) +
      `<path d="${zz(56, 300, 160, 9)}" fill="none" stroke="${C.b}" stroke-width="2.5"/><rect x="300" y="135" width="14" height="50" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.2"/>` + fl(390, 160, 318, 160, C.r, 'F', 366, 150) + txt(180, 206, 'comprimé : longueur L', { a: 'middle' }) + '</svg>'; };
  const figAction = () => svgO(460, 200, 'deux pièces en contact : l’action de 1 sur 2 et celle de 2 sur 1') + `<rect x="60" y="60" width="160" height="90" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.5"/><rect x="220" y="40" width="160" height="90" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/>` + txt(130, 112, '1', { s: 18 }) + txt(300, 92, '2', { s: 18 }) + fl(220, 95, 282, 128, C.r, 'action de 1 sur 2', 250, 160) + fl(220, 95, 158, 62, C.b, 'action de 2 sur 1', 70, 46) + '</svg>';
  const figCaisse = (o) => { o = o || {}; let s = svgO(440, 210, o.livre ? 'un livre posé sur une table' : 'une caisse posée sur le sol') + sol(30, 410, 160);
    s += o.livre ? `<rect x="160" y="136" width="130" height="24" rx="3" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/><line x1="166" y1="142" x2="284" y2="142" stroke="${C.t}" stroke-width=".8"/>` : `<rect x="170" y="80" width="110" height="80" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/>`;
    if (o.F) s += fl(90, 120, 166, 120, C.r, 'F', 96, 110);
    if (o.v) s += fl(195, 58, 270, 58, C.t, 'glisse', 276, 62);
    return s + '</svg>'; };
  const figFrein = () => svgO(420, 250, 'une roue de vélo et ses patins, à la distance R de l’axe') + `<circle cx="200" cy="140" r="88" fill="none" stroke="${C.t}" stroke-width="8"/><circle cx="200" cy="140" r="5" fill="${C.t}"/><rect x="188" y="38" width="24" height="16" rx="3" fill="${C.r}"/><line x1="200" y1="140" x2="200" y2="58" stroke="${C.o}" stroke-width="1.5" stroke-dasharray="5 4"/>` + txt(208, 104, 'R', { c: C.o }) + txt(200, 28, 'patins (un de chaque côté de la jante)', { s: 12, a: 'middle' }) + '</svg>';
  const figPoutre = () => svgO(480, 190, 'une poutre posée sur deux appuis A et B, chargée en C') + `<rect x="50" y="96" width="380" height="12" fill="${C.f}" stroke="${C.b}" stroke-width="2"/>` + appui(70, 108) + appui(410, 108) + fl(250, 30, 250, 94, C.r, 'charge', 258, 44) + txt(64, 160, 'A') + txt(404, 160, 'B') + txt(244, 128, 'C') + '</svg>';
  const figLevierBiel = () => svgO(460, 240, 'un levier articulé en O, poussé en A par une biellette et chargé en B') + `<line x1="80" y1="90" x2="400" y2="90" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/><line x1="200" y1="90" x2="260" y2="190" stroke="${C.o}" stroke-width="5" stroke-linecap="round"/>` + pivot(80, 90) + pivot(260, 190) + art(200, 90, 'A') + fl(400, 98, 400, 160, C.r, 'F', 408, 150) + txt(54, 84, 'O') + txt(396, 78, 'B') + txt(240, 140, 'biellette', { s: 12, c: C.o }) + '</svg>';
  const figChariot = () => svgO(480, 220, 'un chariot guidé par une glissière de direction x, poussé par un vérin') + sol(40, 460, 170) + `<rect x="40" y="152" width="420" height="10" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.2"/><rect x="40" y="96" width="14" height="56" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.2"/><rect x="230" y="100" width="120" height="50" rx="4" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/>` + verin([54, 125], [230, 125]) + fl(330, 30, 300, 96, C.r, 'charge', 336, 44) + fl(380, 200, 440, 200, C.t, 'x', 444, 205) + '</svg>';
  const figConsole = () => svgO(440, 200, 'une poutre encastrée dans un mur, chargée à son extrémité') + `<rect x="40" y="30" width="24" height="150" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.4"/>` + hachures(40, 30, 24, 150) + `<rect x="64" y="92" width="320" height="14" fill="${C.f}" stroke="${C.b}" stroke-width="2"/>` + fl(380, 22, 380, 90, C.r, 'F', 388, 36) + '</svg>';
  const figRoue = (o) => { o = o || {}; let s = svgO(420, 230, 'une roue sur le sol') + sol(40, 380, 190) + `<circle cx="200" cy="130" r="58" fill="#fff" stroke="${C.t}" stroke-width="9"/><circle cx="200" cy="130" r="5" fill="${C.t}"/>` + txt(208, 126, 'O') + txt(196, 212, 'I');
    if (o.couple) s += `<path d="M228 88A48 48 0 0 1 246 140" fill="none" stroke="${C.r}" stroke-width="2.4"/><path d="M246 140l-9 -6l12 -4z" fill="${C.r}"/>` + txt(254, 112, 'couple moteur', { c: C.r, s: 12 });
    if (o.patine) s += fl(222, 180, 168, 180, C.r, '', 0, 0) + txt(118, 168, 'le pneu glisse vers l’arrière', { s: 12, c: C.r }) + fl(300, 50, 360, 50, C.t, 'avant', 300, 40);
    return s + '</svg>'; };
  const figPoulie = () => svgO(420, 240, 'une courroie qui glisse sur sa poulie') + `<circle cx="230" cy="125" r="62" fill="${BATI[0]}" stroke="${C.t}" stroke-width="2"/><circle cx="230" cy="125" r="6" fill="${C.t}"/><path d="M40 63H230A62 62 0 0 1 230 187H40" fill="none" stroke="${C.o}" stroke-width="7"/>` + fl(90, 42, 170, 42, C.o, 'courroie, plus rapide', 60, 28) + fl(205, 84, 245, 84, C.b, 'jante', 206, 104) + '</svg>';
  const figDisque = () => svgO(420, 250, 'un disque de frein qui tourne sous la plaquette') + `<circle cx="190" cy="125" r="85" fill="${MOB[0]}" stroke="${C.t}" stroke-width="2"/><circle cx="190" cy="125" r="22" fill="#fff" stroke="${C.t}" stroke-width="1.5"/><rect x="250" y="92" width="30" height="66" rx="5" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.5"/><path d="M240 211.6A100 100 0 0 0 240 38.4" fill="none" stroke="${C.r}" stroke-width="2.2"/>` + fl(252, 46, 240, 38.4, C.r) + txt(120, 130, 'disque') + txt(300, 86, 'plaquette (fixe)', { s: 12 }) + '</svg>';
  const figCone = () => { const X = 220, Y = 180, L = 130, ph = rad(22), be = rad(14);
    return svgO(440, 230, 'le cône de frottement autour de la normale au contact') + sol(60, 380, Y) + `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y - L - 10}" stroke="${C.g}" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M${X} ${Y}L${q1(X - L * Math.tan(ph))} ${Y - L}M${X} ${Y}L${q1(X + L * Math.tan(ph))} ${Y - L}" stroke="${C.o}" stroke-width="1.8" stroke-dasharray="7 4"/>` +
      fl(X, Y, q1(X + 110 * Math.sin(be)), q1(Y - 110 * Math.cos(be)), C.r, 'action', q1(X + 110 * Math.sin(be) + 6), q1(Y - 110 * Math.cos(be))) + txt(X - 96, Y - L + 6, 'cône', { c: C.o }) + txt(X + 6, Y - 40, 'β', { c: C.r }) + txt(q1(X - L * Math.tan(ph) - 4), Y - L + 26, 'φ', { c: C.o, a: 'end' }) + txt(X - 26, Y - L - 16, 'normale') + '</svg>'; };
  const figPedale = () => svgO(470, 240, 'une pédale de frein, son maître-cylindre et l’étrier') + `<rect x="180" y="14" width="40" height="14" fill="${BATI[2]}" stroke="${C.t}" stroke-width="1.2"/><line x1="200" y1="28" x2="200" y2="40" stroke="${C.t}" stroke-width="2"/><line x1="200" y1="40" x2="200" y2="200" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/><rect x="180" y="196" width="40" height="12" rx="3" fill="${C.b}"/>` + art(200, 40, 'O') +
    `<line x1="200" y1="80" x2="285" y2="80" stroke="${C.t}" stroke-width="4"/><rect x="285" y="62" width="70" height="36" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.5"/><path d="M355 80H405V150" fill="none" stroke="#3b8bc2" stroke-width="3"/><rect x="380" y="150" width="60" height="44" rx="4" fill="${BATI[1]}" stroke="${C.t}" stroke-width="1.5"/>` +
    fl(118, 202, 176, 202, C.r, 'pied', 116, 192) + `<line x1="166" y1="40" x2="166" y2="200" stroke="${C.o}" stroke-width="1.2"/>` + txt(156, 130, 'a', { c: C.o, a: 'end' }) + `<line x1="232" y1="40" x2="232" y2="80" stroke="${C.o}" stroke-width="1.2"/>` + txt(238, 64, 'b', { c: C.o }) + txt(280, 118, 'maître-cylindre', { s: 12 }) + txt(384, 214, 'étrier', { s: 12 }) + '</svg>';
  const figHelice = () => svgO(460, 240, 'un tour de filet déroulé : un plan incliné d’angle α') + `<path d="M60 190L390 190L390 120Z" fill="${MOB[0]}" stroke="${C.t}" stroke-width="2"/><path d="M120 190A60 60 0 0 0 118.7 177.5" fill="none" stroke="${C.o}" stroke-width="1.6"/>` + txt(128, 184, 'α', { c: C.o, s: 15 }) + txt(225, 212, 'π·d_m : la longueur d’un tour', { a: 'middle' }) + txt(398, 160, 'pas') + txt(20, 30, 'On déroule un tour de filet : la vis devient un plan incliné.', { s: 12, c: '#587083' }) + '</svg>';
  const figBloc = (L, x2) => { const xh = q1(50 + x2 * 360 / L); return svgO(460, 180, 'un bloc percé d’un trou') + `<rect x="50" y="60" width="360" height="60" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/><circle cx="${xh}" cy="90" r="18" fill="#fff" stroke="${C.t}" stroke-width="1.5"/>` + fl(50, 148, 424, 148, C.t, 'x', 428, 152) + txt(46, 168, '0') + `<line x1="${xh}" y1="120" x2="${xh}" y2="150" stroke="${C.o}" stroke-dasharray="3 3"/>` + txt(xh, 170, fmt(x2) + ' m', { c: C.o, a: 'middle' }) + '</svg>'; };
  const figBalancoire = (m1, d1, m2) => svgO(560, 190, 'une balançoire : un enfant de chaque côté du pivot') + `<line x1="40" y1="100" x2="520" y2="100" stroke="${C.b}" stroke-width="6"/>${appui(280, 103)}<circle cx="${280 - d1 * 80}" cy="72" r="14" fill="${C.f}" stroke="${C.t}" stroke-width="2"/>${txt(280 - d1 * 80, 50, m1 + ' kg', { a: 'middle' })}<circle cx="440" cy="76" r="10" fill="${C.f}" stroke="${C.t}" stroke-width="2"/>${txt(440, 56, m2 + ' kg', { a: 'middle' })}` +
    `<line x1="280" y1="150" x2="${280 - d1 * 80}" y2="150" stroke="${C.o}" stroke-width="1.5"/>${txt(280 - d1 * 40, 168, fmt(d1) + ' m', { c: C.o, a: 'middle' })}<line x1="280" y1="150" x2="440" y2="150" stroke="${C.o}" stroke-width="1.5"/>${txt(360, 168, 'd₂ = ?', { c: C.o, a: 'middle' })}</svg>`;
  const figTroisForces = () => svgO(440, 230, 'un solide soumis à trois forces dont les droites d’action se coupent en un point') + `<path d="M110 170L300 190L250 80Z" fill="${MOB[0]}" stroke="${C.t}" stroke-width="1.5"/>` +
    `<path d="M110 170L210 110M300 190L210 110M250 80L210 110" stroke="${C.g}" stroke-width="1.2" stroke-dasharray="5 4"/><circle cx="210" cy="110" r="3.5" fill="${C.t}"/>` + fl(110, 170, 55, 203, C.r, 'F₁', 36, 200) + fl(300, 190, 340, 226, C.r, 'F₂', 346, 224) + fl(250, 80, 298, 44, C.r, 'F₃', 304, 46) + txt(216, 106, 'I') + '</svg>';
  const figLevierPiece = () => svgO(460, 240, 'un levier articulé en O et en C ; en C, une pièce qui reçoit elle-même trois actions') + `<line x1="80" y1="80" x2="400" y2="80" stroke="${C.b}" stroke-width="8" stroke-linecap="round"/><path d="M240 80L300 190L200 190Z" fill="${MOB[1]}" stroke="${C.t}" stroke-width="1.5"/>` + pivot(80, 80) + art(240, 80, 'C') + art(300, 190, '') + art(200, 190, '') + fl(400, 88, 400, 150, C.r, 'force connue', 330, 168) + fl(140, 200, 194, 192, C.r, '', 0, 0) + txt(56, 74, 'O') + txt(396, 70, 'A') + '</svg>';
  const figBiellette = () => svgO(440, 200, 'une biellette articulée à ses deux extrémités B et D') + `<line x1="110" y1="150" x2="330" y2="60" stroke="${C.o}" stroke-width="8" stroke-linecap="round"/>` + art(110, 150, 'B') + art(330, 60, 'D') + '</svg>';

  // ================================================================
  //   LES ÉTAPES : bases (N), briques (B), calculs (PREPA_COURS), chaînes (CH)
  // ================================================================
  const NN = {}, BB = {}, PP = {};
  const maj = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  /* =================== Étape 1 · LES BASES (niveau lycée : une seule idée par question) =================== */
  NN['c3-ch1'] = [
    { t: 'Degrés de liberté d’une liaison', r: 'Un solide libre peut faire 6 mouvements de base : 3 translations (Tx, Ty, Tz) et 3 rotations (Rx, Ry, Rz). Le nombre de degrés de liberté (ddl) d’une liaison, c’est le nombre de ces mouvements qu’elle laisse possibles.', w: 'Une liaison se définit par ce qu’elle permet et ce qu’elle empêche. Tout ce qu’elle empêche, elle doit le retenir par un effort : c’est là qu’elle transmet des actions mécaniques.', gen() {
      const L = pick([['un tiroir et son meuble', 1, 'glissière', 'le tiroir ne peut que coulisser, dans une seule direction'], ['une roue de vélo et son axe', 1, 'pivot', 'la roue ne peut que tourner autour de son axe'], ['une bille et la table sur laquelle elle est posée', 5, 'ponctuelle', 'elle peut rouler dans tous les sens (3 rotations) et glisser dans 2 directions ; seul l’enfoncement dans la table est impossible'], ['un fer à repasser et la planche sur laquelle il est posé', 3, 'appui-plan', 'il glisse dans 2 directions et tourne autour de la verticale'], ['la boule d’attelage et la tête d’attelage de la remorque', 3, 'rotule', 'la remorque tourne dans tous les sens autour de la boule, sans pouvoir s’en écarter'], ['une vis et son écrou', 1, 'hélicoïdale', 'la vis avance en tournant : rotation et translation sont liées, cela ne fait qu’un seul mouvement'], ['le piston d’une seringue et son corps', 2, 'pivot glissant', 'le piston coulisse et peut tourner sur lui-même, autour du même axe']]);
      const noms = ['glissière', 'pivot', 'ponctuelle', 'appui-plan', 'rotule', 'hélicoïdale', 'pivot glissant'].filter((x) => x !== L[2]);
      return { text: `Combien de degrés de liberté laisse la liaison entre ${L[0]} ? Comment s’appelle cette liaison ?`, fig: figContact(TYPE_NOM[L[2]]),
        fields: [{ l: 'Nombre de ddl', u: '', a: L[1], abs: .01 }, choix('Nom de la liaison', L[2], melange(noms).slice(0, 3))],
        corr: pas([`On imagine ${L[0]} : ${L[3]}.`, `Cela fait <b>${L[1]}</b> mouvement${L[1] > 1 ? 's' : ''} de base possible${L[1] > 1 ? 's' : ''} sur 6 : ${L[1]} degré${L[1] > 1 ? 's' : ''} de liberté.`, `C’est la liaison <b>${L[2]}</b>. Elle bloque les ${6 - L[1]} autres mouvements.`], 'ddl = mouvements laissés libres ; 6 − ddl = mouvements bloqués, donc composantes d’effort que la liaison peut transmettre.') };
    } },
    { t: 'Inconnues d’une liaison dans le plan', r: 'Dans un problème plan (x, y), un solide n’a que 3 mouvements : Tx, Ty et Rz. Une liaison parfaite transmet un effort pour chaque mouvement qu’elle bloque : X (si Tx est bloqué), Y (si Ty est bloqué), un moment N autour de z (si Rz est bloqué).', w: 'Compter les inconnues avant d’écrire une équation, c’est savoir d’avance si le calcul aboutira : on n’a que 3 équations par solide isolé dans le plan.', gen() {
      const L = pick([['une liaison pivot d’axe (A, z)', 2, 'X et Y : elle empêche de glisser dans le plan mais laisse tourner autour de z'], ['une liaison glissière de direction x', 2, 'Y et N : elle empêche de s’écarter de la direction x et de tourner, mais laisse glisser selon x'], ['un appui ponctuel sans frottement, de normale y', 1, 'Y seulement : il empêche seulement de s’enfoncer selon y'], ['un encastrement', 3, 'X, Y et N : il bloque les trois mouvements du plan'], ['une liaison rotule de centre A', 2, 'X et Y : dans le plan, elle se comporte comme une pivot'], ['un galet qui roule sans frottement sur un rail de direction x', 1, 'Y seulement : le galet avance et tourne librement']]);
      return { text: `Problème plan (x, y), liaisons parfaites. Combien d’inconnues d’effort apporte ${L[0]} ?`, fig: figPlan(/pivot/.test(L[0]) ? 'pivot' : /glissière/.test(L[0]) ? 'glissiere' : /appui/.test(L[0]) ? 'appui' : /encastrement/.test(L[0]) ? 'encastrement' : /rotule/.test(L[0]) ? 'rotule' : 'galet'),
        fields: [{ l: 'Nombre d’inconnues', u: '', a: L[1], abs: .01 }],
        corr: pas(['Dans le plan, on passe en revue les trois mouvements : Tx, Ty, Rz.', `${maj(L[0])} transmet ${L[2]}.`, `Inconnues : <b>${L[1]}</b>.`], 'dans le plan : pivot 2, glissière 2, appui ponctuel 1, encastrement 3.') };
    } },
    { t: 'Les classes d’équivalence', r: 'Une classe d’équivalence regroupe les pièces qui n’ont aucun mouvement entre elles : vissées, soudées, collées, emmanchées en force, goupillées, clavetées. Les ressorts, joints et roulements n’appartiennent à aucune classe.', w: 'Chaque classe deviendra un seul bloc du schéma : moins de blocs, c’est moins d’inconnues.', gen() {
      const L = pick([
        ['Un vérin : corps 1, fond 2 vissé sur le corps, piston 3, tige 4 vissée dans le piston, écrou 5 qui bloque le piston sur la tige, joint 6 entre le piston et le corps.', 2, '{1, 2} (le corps et son fond) et {3, 4, 5} (le piston, la tige et l’écrou). Le joint 6 n’appartient à aucune classe'],
        ['Un renvoi d’angle : bâti 1, couvercle 2 vissé sur le bâti, arbre d’entrée 3, pignon 4 claveté sur l’arbre 3, clavette 5, arbre de sortie 6, roue 7 goupillée sur l’arbre 6, roulements 8 et 9.', 3, '{1, 2} (le carter), {3, 4, 5} (l’arbre d’entrée, son pignon et sa clavette) et {6, 7} (l’arbre de sortie et sa roue). Les roulements n’appartiennent à aucune classe'],
        ['Un étau : semelle 1, mors fixe 2 vissé sur la semelle, écrou 3 emmanché en force dans le mors fixe, vis 4, poignée 5 goupillée sur la vis, mors mobile 6 guidé sur la semelle et poussé par la vis, qui tourne dans le mors mobile.', 3, '{1, 2, 3} (semelle, mors fixe et écrou), {4, 5} (la vis et sa poignée) et {6} (le mors mobile)'],
        ['Un robinet : corps 1, chapeau 2 vissé sur le corps, tige 3, volant 4 fixé sur la tige par une vis 5, clapet 6 serti sur la tige, joint 7.', 2, '{1, 2} (le corps et son chapeau) et {3, 4, 5, 6} (la tige, le volant, sa vis et le clapet). Le joint 7 n’appartient à aucune classe']]);
      return { text: `${L[0]} Combien de classes d’équivalence compte ce mécanisme ?`, fig: '',
        fields: [{ l: 'Nombre de classes', u: '', a: L[1], abs: .01 }],
        corr: pas(['On regroupe les pièces qui ne peuvent pas bouger l’une par rapport à l’autre : vissées, clavetées, goupillées, serties, emmanchées en force.', `On obtient <b>${L[1]}</b> classes : ${L[2]}.`, 'Les pièces déformables (joints, ressorts) et les roulements sont à part : ils réalisent une liaison, ils ne forment pas un bloc.'], 'une couleur par classe : c’est le premier geste, avant tout schéma ou tout graphe.') };
    } },
  ];
  NN['c3-ch2'] = [
    { t: 'Le poids', r: 'Le poids d’un objet de masse m vaut P = m·g, avec g = 9,81 m/s² (ou N/kg). Il est vertical, vers le bas, appliqué au centre de gravité G.', w: 'Le poids est presque toujours là, et c’est souvent la seule action connue au départ d’une étude : il faut le calculer sans hésiter.', gen() {
      const m = pick([2.5, 12, 45, 80, 350, 1200]), P2 = pick([49, 196, 981, 2450]);
      return { text: `Calculer le poids d’une pièce de ${fmt(m)} kg. Une autre pièce pèse ${P2} N : quelle est sa masse ?`, fig: figPoids(),
        fields: [{ l: 'Poids', u: 'N', a: m * g, tol: .01 }, { l: 'Masse', u: 'kg', a: P2 / g, tol: .01 }],
        corr: pas([`P = m·g = ${fmt(m)} × 9,81 = <b>${fmt(m * g)} N</b>.`, `Dans l’autre sens : m = P/g = ${P2} / 9,81 = <b>${fmt(P2 / g)} kg</b>.`, 'Ordre de grandeur utile : 1 kg pèse environ 10 N ; 100 kg, environ 1 kN.'], 'P = m·g : des kilogrammes on passe aux newtons en multipliant par 9,81.') };
    } },
    { t: 'Le moment d’une force', r: 'Le moment d’une force autour d’un point A vaut M = F × d, où d est le bras de levier : la distance de A à la droite qui porte la force. Unité : N·m.', w: 'Pour faire tourner, la force ne suffit pas : l’endroit où on l’applique compte autant. C’est pourquoi une poignée de porte est loin des gonds.', gen() {
      const F = pick([20, 40, 60, 150]), d = pick([15, 25, 40, 80]), d2 = pick([10, 20, 50, 100].filter((x) => x !== d));
      return { text: `On pousse une porte avec ${F} N, perpendiculairement, à ${d} cm de l’axe des gonds. Quel est le moment de cette force autour de l’axe ? Quelle force faudrait-il, toujours perpendiculaire, pour obtenir le même moment à ${d2} cm de l’axe ?`, fig: figPorteDessus(d),
        fields: [{ l: 'Moment', u: 'N·m', a: F * d / 100, tol: .01 }, { l: `Force à ${d2} cm`, u: 'N', a: F * d / d2, tol: .01 }],
        corr: pas([`La force est perpendiculaire à la porte : le bras de levier vaut ${d} cm = ${fmt(d / 100)} m.`, `M = ${F} × ${fmt(d / 100)} = <b>${fmt(F * d / 100)} N·m</b>.`, `Même moment à ${fmt(d2 / 100)} m : F = ${fmt(F * d / 100)} / ${fmt(d2 / 100)} = <b>${fmt(F * d / d2)} N</b>. ${d2 < d ? 'Plus près de l’axe, il faut pousser plus fort.' : 'Plus loin de l’axe, il suffit de pousser moins fort.'}`], 'M = F × d : à moment égal, force et bras de levier varient en sens inverse.') };
    } },
    { t: 'La force de pression', r: 'Un fluide sous la pression p pousse une surface S avec la force F = p·S, perpendiculaire à la surface. Unités : p en pascals (1 bar = 10⁵ Pa), S en m², F en N.', w: 'C’est le principe des vérins, des presses et des freins hydrauliques : une pression modeste sur une grande surface donne une grande force.', gen() {
      const D = pick([25, 32, 40, 50, 63]), p = pick([6, 10, 50, 100]), S = Math.PI * sq(D / 1000) / 4;
      return { text: `Un vérin a un piston de ${D} mm de diamètre, alimenté sous ${p} bar. Quelle est la surface du piston, puis la force qui le pousse ?`, fig: figVerin(),
        fields: [{ l: 'Surface', u: 'cm²', a: S * 1e4, tol: .01 }, { l: 'Force', u: 'N', a: p * 1e5 * S, tol: .02 }],
        corr: pas([`S = π·D²/4 = π × ${fmt(D / 1000)}² / 4 = ${fmt(S, 4)} m² = <b>${fmt(S * 1e4)} cm²</b>.`, `p = ${p} bar = ${fmt(p * 1e5)} Pa.`, `F = p·S = ${fmt(p * 1e5)} × ${fmt(S, 4)} = <b>${fmt(p * 1e5 * S)} N</b>.`], 'repasser en pascals et en m² avant de multiplier.') };
    } },
    { t: 'L’effort d’un ressort', r: 'Un ressort de raideur k, comprimé (ou étiré) de x par rapport à sa longueur libre L₀, exerce F = k·x. La raideur se donne souvent en N/mm.', w: 'Les ressorts rappellent une pièce à sa place (clapets, embrayages, soupapes) : il faut savoir combien ils poussent selon leur longueur.', gen() {
      const k = pick([2, 5, 8, 12]), L0 = pick([60, 80, 100]), x1 = pick([10, 15, 20]), x2 = x1 + pick([5, 10]);
      return { text: `Un ressort de raideur ${k} N/mm a une longueur libre de ${L0} mm. Quelle force exerce-t-il quand il mesure ${L0 - x1} mm ? Et quand il mesure ${L0 - x2} mm ?`, fig: figRessort(),
        fields: [{ l: `À ${L0 - x1} mm`, u: 'N', a: k * x1, tol: .01 }, { l: `À ${L0 - x2} mm`, u: 'N', a: k * x2, tol: .01 }],
        corr: pas([`Écrasement : ${L0} − ${L0 - x1} = ${x1} mm, donc F = ${k} × ${x1} = <b>${k * x1} N</b>.`, `Écrasement : ${L0} − ${L0 - x2} = ${x2} mm, donc F = ${k} × ${x2} = <b>${k * x2} N</b>.`, `${x2 - x1} mm de plus donnent ${k * (x2 - x1)} N de plus : la force croît régulièrement avec l’écrasement.`], 'F = k·(L₀ − L) : toujours partir de la longueur libre.') };
    } },
  ];
  NN['c3-ch3'] = [
    { t: 'Le levier', r: 'Un levier est en équilibre quand les moments autour de son point d’appui se compensent : F × a = P × b. Le point d’appui, lui, porte la somme des forces.', w: 'Écrire les moments au point d’appui fait disparaître sa réaction, qu’on ne connaît pas : on trouve la force cherchée d’un coup.', gen() {
      const m = pick([40, 60, 100, 150]), b = pick([0.2, 0.25, 0.3]), a = pick([1, 1.2, 1.5]), P = m * g, F = P * b / a;
      return { text: `Avec un levier, on soulève une charge de ${m} kg posée sur son extrémité, à ${fmt(b)} m du point d’appui ; on pousse vers le bas à ${fmt(a)} m de l’autre côté. Quelle force faut-il (poids du levier négligé) ? Quelle force porte le point d’appui ?`, fig: figLevier(a, b),
        fields: [{ l: 'Force à exercer', u: 'N', a: F, tol: .02 }, { l: 'Force sur l’appui', u: 'N', a: P + F, tol: .02 }],
        corr: pas([`Poids de la charge : ${m} × 9,81 = ${fmt(P)} N.`, `Moments autour de l’appui : F × ${fmt(a)} = ${fmt(P)} × ${fmt(b)}, donc F = <b>${fmt(F)} N</b>, soit ${fmt(a / b)} fois moins que le poids.`, `L’appui reçoit les deux forces, toutes deux vers le bas : ${fmt(P)} + ${fmt(F)} = <b>${fmt(P + F)} N</b>.`], 'le levier divise la force à fournir par le rapport des bras de levier a/b.') };
    } },
    { t: 'Action et réaction', r: 'Théorème des actions réciproques : l’action de 2 sur 1 est l’opposée de l’action de 1 sur 2. Même droite, même intensité, sens opposés : chaque composante change de signe.', w: 'C’est ce qui permet de passer d’une pièce à l’autre dans une étude : ce qu’on a trouvé sur l’une, on le connaît aussitôt sur l’autre.', gen() {
      const X = pick([-300, 150, 420, -80]), Y = pick([-800, -250, 600, 1200]);
      return { text: `Dans un mécanisme, l’action de la pièce 1 sur la pièce 2 a pour composantes X<sub>1→2</sub> = ${fmt(X)} N et Y<sub>1→2</sub> = ${fmt(Y)} N. Donner les composantes de l’action de 2 sur 1.`, fig: figAction(),
        fields: [{ l: 'X<sub>2→1</sub>', u: 'N', a: -X, tol: .001, abs: .01 }, { l: 'Y<sub>2→1</sub>', u: 'N', a: -Y, tol: .001, abs: .01 }],
        corr: pas(['Actions réciproques : l’action de 2 sur 1 est l’opposée de celle de 1 sur 2.', `Chaque composante change de signe : X<sub>2→1</sub> = <b>${fmt(-X)} N</b>, Y<sub>2→1</sub> = <b>${fmt(-Y)} N</b>.`, 'Même intensité, même droite d’action, sens opposé : quand je pousse le mur, le mur me pousse.'], 'en changeant de pièce isolée, on change tous les signes.') };
    } },
    { t: 'Le pont sur deux appuis', r: 'Pour une poutre posée sur deux appuis A et B (distance L) portant une charge P à la distance a de A : moments en A, R_B·L = P·a ; puis résultante, R_A + R_B = P.', w: 'L’appui le plus proche de la charge porte le plus : c’est l’équation de moment qui le dit, sans rien deviner.', gen() {
      const L = pick([10, 12, 20]), a = L * pick([0.25, 0.3, 0.4, 0.6, 0.75]), m = pick([3, 12, 19, 38]), P = m * 1000 * g, RB = P * a / L, RA = P - RB;
      return { text: `Un pont de ${L} m repose sur deux appuis, A et B. Un camion de ${m} t est arrêté à ${fmt(a)} m de A (poids du pont négligé, camion assimilé à une charge ponctuelle). Calculer les réactions des appuis, en kN.`, fig: figPont(L, a),
        fields: [{ l: 'R<sub>A</sub>', u: 'kN', a: RA / 1000, tol: .02 }, { l: 'R<sub>B</sub>', u: 'kN', a: RB / 1000, tol: .02 }],
        corr: pas([`Poids du camion : ${m} 000 kg × 9,81 = ${fmt(P / 1000)} kN.`, `Moments en A (R<sub>A</sub> y passe, elle disparaît) : R<sub>B</sub> × ${L} = ${fmt(P / 1000)} × ${fmt(a)}, donc R<sub>B</sub> = <b>${fmt(RB / 1000)} kN</b>.`, `Résultante : R<sub>A</sub> = ${fmt(P / 1000)} − ${fmt(RB / 1000)} = <b>${fmt(RA / 1000)} kN</b>.`, `Contrôle : le camion est plus près de ${a < L / 2 ? 'A' : 'B'}, c’est bien ${a < L / 2 ? 'A' : 'B'} qui porte le plus.`], 'un moment au point d’un appui donne l’autre appui ; la résultante donne le reste.') };
    } },
  ];
  NN['c3-ch4'] = [
    { t: 'Pousser une caisse', r: 'Sur un sol horizontal, le sol porte N = m·g. Tant que la poussée reste sous f·N, rien ne bouge et le frottement vaut exactement la poussée ; pour faire glisser la caisse, il faut au moins F = f·N.', w: 'Le frottement s’adapte : il retient exactement ce qu’on pousse, jusqu’à sa limite f·N. C’est l’adhérence.', gen() {
      const m = pick([15, 30, 50, 120]), f = pick([0.2, 0.3, 0.45, 0.6]), Fl = f * m * g, F2 = Math.round(Fl / 2);
      return { text: `Une caisse de ${m} kg est posée sur un sol horizontal, coefficient de frottement f = ${fmt(f)}. Quelle force horizontale faut-il au minimum pour la faire glisser ? Si l’on pousse seulement avec ${F2} N, que vaut la force de frottement ?`, fig: figCaisse({ F: 1 }),
        fields: [{ l: 'Force pour glisser', u: 'N', a: Fl, tol: .02 }, { l: `Frottement sous ${F2} N`, u: 'N', a: F2, tol: .01 }],
        corr: pas([`Le sol porte la caisse : N = ${m} × 9,81 = ${fmt(m * g)} N.`, `Limite du frottement : f·N = ${fmt(f)} × ${fmt(m * g)} = <b>${fmt(Fl)} N</b>. En dessous, ça ne glisse pas.`, `Avec ${F2} N, la caisse reste immobile. L’équilibre impose que le frottement compense la poussée : T = <b>${F2} N</b>, et non f·N.`], 'en adhérence, T vaut ce qu’il faut pour l’équilibre ; f·N n’est que son maximum.') };
    } },
    { t: 'Mesurer f avec une pente', r: 'Sur une pente α, un objet posé tient tant que tan α ≤ f. Il se met à glisser quand tan α = f : en inclinant doucement une planche jusqu’au départ, on mesure f = tan α.', w: 'C’est la manière la plus simple de mesurer un coefficient de frottement : le poids s’élimine, il ne reste que l’angle.', gen() {
      const a = pick([11, 14, 17, 22, 27, 31]);
      return { text: `On incline doucement une planche sur laquelle est posé un bloc de bois. Il se met à glisser quand la planche fait ${a}° avec l’horizontale. Quel est le coefficient de frottement entre le bloc et la planche ?`, fig: figPente(a),
        fields: [{ l: 'f', u: '', a: Math.tan(rad(a)), tol: .02 }],
        corr: pas(['Sur la pente, le poids se partage : m·g·sin α tire le bloc vers le bas de la pente, m·g·cos α l’appuie sur la planche.', 'Au départ du glissement : m·g·sin α = f·m·g·cos α. La masse s’élimine : f = tan α.', `f = tan ${a}° = <b>${fmt(Math.tan(rad(a)))}</b>.`], 'f = tan α au moment où ça part : l’angle de la pente limite, c’est l’angle de frottement φ.') };
    } },
    { t: 'Un frein à patins', r: 'Un patin pressé avec la force N contre une pièce qui glisse sous lui la freine avec T = f·N, opposée au glissement.', w: 'Tout freinage par frottement repose sur ce produit : pour freiner plus, on serre plus fort ou on choisit un matériau qui accroche plus.', gen() {
      const N1 = pick([80, 120, 150, 200]), f = pick([0.4, 0.5, 0.6]), R = pick([0.3, 0.33, 0.35]);
      return { text: `Les deux patins d’un frein de vélo serrent la jante, chacun avec ${N1} N (f = ${fmt(f)}). La jante glisse sous les patins. Quelle force de freinage totale s’exerce sur la jante ? Quel couple de freinage, si les patins sont à ${fmt(R)} m de l’axe de la roue ?`, fig: figFrein(),
        fields: [{ l: 'Force de freinage', u: 'N', a: 2 * f * N1, tol: .01 }, { l: 'Couple de freinage', u: 'N·m', a: 2 * f * N1 * R, tol: .02 }],
        corr: pas([`La jante glisse : chaque patin la freine avec T = f·N = ${fmt(f)} × ${N1} = ${fmt(f * N1)} N.`, `Deux patins : <b>${fmt(2 * f * N1)} N</b>.`, `Ces forces agissent à ${fmt(R)} m de l’axe : couple = ${fmt(2 * f * N1)} × ${fmt(R)} = <b>${fmt(2 * f * N1 * R)} N·m</b>.`], 'en glissement, T = f·N, opposé au glissement ; le couple, c’est T multiplié par la distance à l’axe.') };
    } },
  ];

  /* =================== Étape 2 · LES BRIQUES (niveau BTS : reconnaître, lire, nommer) =================== */
  BB['c3-ch1'] = [
    { t: 'Reconnaître une liaison', r: 'Un centrage long (longueur > 1,5 D) bloque 4 mouvements : pivot glissant. Un centrage court (longueur < 0,8 D) n’en bloque que 2 : linéaire annulaire. Un épaulement d’un côté et un arrêt de l’autre (anneau élastique, écrou) bloquent en plus la translation le long de l’axe. Un roulement à billes seul se modélise par une rotule s’il est arrêté en translation, par une linéaire annulaire s’il est libre dans son logement.', w: 'Un arbre court peut basculer un peu dans son alésage, un arbre long non : la longueur de contact décide si les rotations « de travers » sont bloquées.', gen() {
      const L = pick([
        ['un arbre dans un alésage long (longueur égale à 2 fois le diamètre), sans épaulement ni arrêt', 'pivot glissant', 'Le centrage long empêche l’arbre de basculer et de s’écarter de l’axe ; rien n’empêche de coulisser ni de tourner autour de l’axe : 2 ddl.'],
        ['un arbre dans un alésage court (longueur égale à la moitié du diamètre), sans épaulement', 'linéaire annulaire', 'Le centrage court empêche seulement de s’écarter de l’axe ; l’arbre peut basculer un peu, coulisser et tourner : 4 ddl.'],
        ['un arbre dans un alésage long, avec un épaulement d’un côté et un anneau élastique de l’autre', 'pivot', 'Le centrage long laisse coulisser et tourner ; l’épaulement et l’anneau bloquent le coulissement : il ne reste que la rotation, 1 ddl.'],
        ['un roulement à billes à une rangée, arrêté en translation sur l’arbre et dans son logement', 'rotule', 'Un roulement à billes accepte un petit rotulage ; arrêté en translation, il ne laisse que les 3 rotations.'],
        ['un roulement à billes à une rangée, monté libre en translation dans son logement', 'linéaire annulaire', 'Il accepte le rotulage et laisse coulisser sa bague extérieure : 3 rotations et 1 translation, 4 ddl.'],
        ['un tenon qui coulisse dans une rainure en T', 'glissière', 'La rainure ne laisse qu’un glissement, dans sa direction : 1 ddl.'],
        ['une semelle plane posée sur un grand plan', 'appui-plan', 'Le contact plan sur plan laisse 2 glissements et la rotation autour de la normale : 3 ddl.']]);
      const noms = ['pivot', 'pivot glissant', 'linéaire annulaire', 'rotule', 'glissière', 'appui-plan'].filter((x) => x !== L[1]);
      return { text: `Quelle liaison modélise ${L[0]} ?`, fig: /roulement/.test(L[0]) ? figContact('roulement', { libre: /libre/.test(L[0]) }) : /rainure/.test(L[0]) ? figContact('rainure') : /semelle/.test(L[0]) ? figContact('appui-plan') : /court/.test(L[0]) ? figContact('court') : /épaulement d’un côté/.test(L[0]) ? figContact('pivot') : figContact('pivot-gl'), fields: [choix('Liaison', L[1], melange(noms).slice(0, 3))],
        corr: pas([L[2], `Modèle : <b>liaison ${L[1]}</b>.`], 'on lit la liaison sur la géométrie du contact : longueur du centrage, arrêts axiaux, type de roulement.') };
    } },
    { t: 'Ce qu’une liaison peut transmettre', r: 'Une liaison parfaite transmet une force selon chaque translation qu’elle bloque, et un moment (en son centre) autour de chaque rotation qu’elle bloque. Dans la direction d’un mouvement libre, elle ne transmet rien.', w: 'C’est ainsi qu’on écrit un torseur transmissible sans hésiter : une inconnue par mouvement bloqué, un zéro par mouvement libre. C’est aussi la clé des questions du type « quelle liaison reprend l’effort selon x ? ».', gen() {
      const L = pick([['une pivot d’axe (A, x)', 'XYZMN', 'Rx'], ['une glissière de direction x', 'YZLMN', 'Tx'], ['une pivot glissant d’axe (A, x)', 'YZMN', 'Tx et Rx'], ['une rotule de centre A', 'XYZ', 'Rx, Ry et Rz'], ['un appui-plan de normale z', 'ZLM', 'Tx, Ty et Rz'], ['une linéaire annulaire d’axe (A, x)', 'YZ', 'Tx, Rx, Ry et Rz'], ['une ponctuelle de normale (A, z)', 'Z', 'Tx, Ty, Rx, Ry et Rz'], ['une linéaire rectiligne de normale z et de ligne de contact (A, x)', 'ZM', 'Tx, Ty, Rx et Rz']]);
      const Q = melange([['une force selon x', 'X'], ['une force selon y', 'Y'], ['une force selon z', 'Z'], ['un moment autour de x', 'L'], ['un moment autour de y', 'M'], ['un moment autour de z', 'N']]).slice(0, 2);
      const nomC = { X: 'X', Y: 'Y', Z: 'Z', L: 'L (moment autour de x)', M: 'M (moment autour de y)', N: 'N (moment autour de z)' };
      return { text: `On considère ${L[0]}, supposée parfaite. Peut-elle transmettre ${Q[0][0]} ? Et ${Q[1][0]} (moments pris en A) ?`, fig: figContact(/pivot glissant/.test(L[0]) ? 'pivot-gl' : /pivot/.test(L[0]) ? 'pivot' : /glissière/.test(L[0]) ? 'glissiere' : /rotule/.test(L[0]) ? 'rotule' : /appui-plan/.test(L[0]) ? 'appui-plan' : /annulaire/.test(L[0]) ? 'lin-ann' : /rectiligne/.test(L[0]) ? 'lin-rect' : 'ponctuelle', { axes: true }),
        fields: Q.map((q) => ouiNon(`${maj(q[0])} ?`, L[1].indexOf(q[1]) >= 0)),
        corr: pas([`${maj(L[0])} laisse libres : ${L[2]}.`, `Elle transmet donc, en A : ${L[1].split('').map((c) => nomC[c]).join(', ')} ; toutes les autres composantes sont nulles.`].concat(Q.map((q) => `${maj(q[0])} : <b>${L[1].indexOf(q[1]) >= 0 ? 'oui' : 'non'}</b>.`)), 'mouvement libre ⇒ composante nulle dans le torseur transmissible ; mouvement bloqué ⇒ inconnue.') };
    } },
    { t: 'Graphe des liaisons', r: 'Graphe : un rond par classe d’équivalence (bâti compris), un trait par liaison. Nombre de boucles indépendantes : γ = L − S + 1 (L liaisons, S classes). Dans le plan : pivot 2 inconnues, glissière 2, appui ponctuel 1, encastrement 3.', w: 'Le graphe montre d’un coup d’œil la structure : les boucles, les pièces à deux liaisons (souvent à deux forces), le nombre d’inconnues à trouver.', gen() {
      const L = pick([
        ['Système bielle-manivelle : bâti 0, manivelle 1, bielle 2, piston 3. Pivots 0-1, 1-2 et 2-3 ; glissière 3-0.', 4, 4, 8],
        ['Bras de levage : bâti 0, bras 1, corps de vérin 2, tige 3. Pivot 0-1 (bras sur bâti), pivot 0-2 (vérin sur bâti), glissière 2-3 (dans le plan, le pivot glissant du vérin se comporte comme une glissière), pivot 3-1.', 4, 4, 8],
        ['Bras de pelle : bâti 0, flèche 1, balancier 2, premier vérin (corps 3, tige 4) entre 0 et 1, second vérin (corps 5, tige 6) entre 1 et 2. Pivots 0-1, 1-2, 0-3, 4-1, 1-5, 6-2 ; glissières 3-4 et 5-6.', 7, 8, 16],
        ['Quadrilatère articulé : bâti 0, manivelle 1, bielle 2, balancier 3. Quatre pivots : 0-1, 1-2, 2-3, 3-0.', 4, 4, 8],
        ['Presse à genouillère : bâti 0, levier 1, biellette 2, coulisseau 3. Pivots 0-1, 1-2, 2-3 ; glissière 3-0 ; en fin de course, le coulisseau appuie aussi sur la pièce posée sur le bâti (appui ponctuel 3-0).', 4, 5, 9]]);
      const gam = L[2] - L[1] + 1;
      return { text: `${L[0]} Problème plan. Combien de boucles indépendantes compte le graphe des liaisons ? Combien d’inconnues de liaison en tout ?`, fig: /bielle-manivelle/.test(L[0]) ? figMeca('bielle') : /levage/.test(L[0]) ? figBrasVerin(20, 2, 0.8, [0.3, -0.5]) : /pelle/.test(L[0]) ? figMeca('pelle') : /Quadrilatère/.test(L[0]) ? figMeca('quadri') : figMeca('genouillere'),
        fields: [{ l: 'γ', u: '', a: gam, abs: .01 }, { l: 'Inconnues de liaison', u: '', a: L[3], abs: .01 }],
        corr: pas([`On compte S = ${L[1]} classes (bâti compris) et L = ${L[2]} liaisons.`, `γ = L − S + 1 = ${L[2]} − ${L[1]} + 1 = <b>${gam}</b>.`, `Inconnues dans le plan : 2 par pivot, 2 par glissière, 1 par appui ponctuel. Total : <b>${L[3]}</b>.`, `Équations disponibles : 3 par classe mobile, soit 3 × ${L[1] - 1} = ${3 * (L[1] - 1)}.`], 'γ = L − S + 1 ; chaque boucle fermée ajoute des inconnues à partager entre les pièces.') };
    } },
  ];
  BB['c3-ch2'] = [
    { t: 'Figure de changement de base', r: 'La base 1 tourne de θ autour de z₀ = z₁. Alors x₁ = cos θ·x₀ + sin θ·y₀ et y₁ = −sin θ·x₀ + cos θ·y₀. Contrôle : pour θ petit, x₁ ≈ x₀ et y₁ ≈ y₀.', w: 'Pour projeter une équation sur x₀ ou y₀, toutes les forces doivent être écrites dans la même base : la figure de changement de base sert de dictionnaire entre les bases.', gen() {
      const th = pick([20, 30, 35, 50, 60]), F = pick([100, 250, 400, 1200]), d = pick([['x₁', 1, 0], ['y₁', 0, 1], ['−x₁', -1, 0], ['−y₁', 0, -1]]), c = Math.cos(rad(th)), s = Math.sin(rad(th));
      const X = F * (d[1] * c - d[2] * s), Y = F * (d[1] * s + d[2] * c);
      const ex = d[1] ? `X₀ = ${d[1] < 0 ? '−' : ''}${F} × cos ${th}°` : `X₀ = ${d[2] < 0 ? '' : '−'}${F} × sin ${th}°`, ey = d[1] ? `Y₀ = ${d[1] < 0 ? '−' : ''}${F} × sin ${th}°` : `Y₀ = ${d[2] < 0 ? '−' : ''}${F} × cos ${th}°`;
      return { text: `La base 1 est tournée de θ = ${th}° autour de z₀ par rapport à la base 0 (figure). Une force d’intensité ${F} N est portée par ${d[0]}. Donner ses composantes X₀ et Y₀ dans la base 0.`, fig: figBase(th),
        fields: [{ l: 'X₀', u: 'N', a: X, tol: .01, abs: .5 }, { l: 'Y₀', u: 'N', a: Y, tol: .01, abs: .5 }],
        corr: pas(['Figure de changement de base : x₁ = cos θ·x₀ + sin θ·y₀ ; y₁ = −sin θ·x₀ + cos θ·y₀.', `La force vaut ${F}·${d[0].replace('−', '(−')}${d[0].charAt(0) === '−' ? ')' : ''} : on remplace ${d[0].replace('−', '')} par son expression${d[1] < 0 || d[2] < 0 ? ', sans oublier le signe moins' : ''}.`, `${ex} = <b>${fmt(X)} N</b> ; ${ey} = <b>${fmt(Y)} N</b>.`, 'Contrôle sur la figure : le signe de chaque composante doit correspondre au sens de la flèche.'], 'cos avec l’axe « voisin » (x₁ avec x₀, y₁ avec y₀), sin avec l’autre, et un signe moins pour la composante de y₁ sur x₀.') };
    } },
    { t: 'Moment d’une force dans le plan', r: 'Dans le plan, le moment en A d’une force F = (X, Y) appliquée en M vaut M_A = (x_M − x_A)·Y − (y_M − y_A)·X : c’est la composante sur z de AM ∧ F. Positif si la force fait tourner dans le sens trigonométrique autour de A.', w: 'Avec cette formule, plus besoin de chercher le bras de levier sur le dessin : deux produits, une soustraction, et le signe sort tout seul.', gen() {
      const xM = pick([0.2, 0.4, 0.5, 0.8]), yM = pick([0, 0.1, 0.3, -0.2]), X = pick([0, 100, -200, 300]), Y = pick([-500, -300, 200, 400]), MA = xM * Y - yM * X;
      return { text: `Une force F = (${fmt(X)} ; ${fmt(Y)}) N est appliquée au point M (${fmt(xM)} ; ${fmt(yM)}) m. Calculer son moment au point A (0 ; 0).`, fig: scene([[0, 0, 'A'], [xM, yM, 'M']], [[xM, yM, X, Y, 'F']], 'une force F appliquée en M, et le point A'),
        fields: [{ l: 'M<sub>A</sub>', u: 'N·m', a: MA, tol: .01, abs: .05 }],
        corr: pas([`AM = (${fmt(xM)} ; ${fmt(yM)}) m.`, `M<sub>A</sub> = (x<sub>M</sub> − x<sub>A</sub>)·Y − (y<sub>M</sub> − y<sub>A</sub>)·X = ${fmt(xM)} × (${fmt(Y)}) − (${fmt(yM)}) × (${fmt(X)}) = <b>${fmt(MA)} N·m</b>.`, MA > 0 ? 'Positif : la force fait tourner dans le sens trigonométrique autour de A.' : MA < 0 ? 'Négatif : la force fait tourner dans le sens des aiguilles d’une montre autour de A.' : 'Nul : la droite d’action de la force passe par A.'], 'M_A = composante sur z de AM ∧ F = Δx·Y − Δy·X.') };
    } },
    { t: 'Le couple de deux forces', r: 'Deux forces de même intensité F, parallèles, de sens opposés, séparées de d : leur résultante est nulle et leur moment vaut F·d, le même en tout point. C’est un couple.', w: 'Un couple fait tourner sans pousser : c’est ainsi qu’on modélise l’action d’un moteur sur son arbre, ou d’un arbre sur un autre à travers un cardan.', gen() {
      const F = pick([15, 20, 30, 45]), D = pick([0.3, 0.36, 0.4]);
      return { text: `Un conducteur tourne un volant de ${fmt(D * 100)} cm de diamètre en exerçant de chaque main ${F} N, tangentiellement, aux deux extrémités d’un même diamètre (les deux forces sont opposées). Résultante des deux forces ? Moment au centre O du volant ? Moment en un point du tableau de bord situé à 0,5 m de O ?`, fig: figVolant(),
        fields: [{ l: 'Résultante', u: 'N', a: 0, abs: .01 }, { l: 'Moment en O', u: 'N·m', a: F * D, tol: .01 }, { l: 'Moment à 0,5 m', u: 'N·m', a: F * D, tol: .01 }],
        corr: pas(['Les deux forces sont égales et opposées : résultante <b>0 N</b>.', `En O, chacune a un bras de levier de ${fmt(D / 2)} m et elles font tourner dans le même sens : 2 × ${F} × ${fmt(D / 2)} = <b>${fmt(F * D)} N·m</b>, soit F × d avec d = ${fmt(D)} m entre les deux droites d’action.`, `Ailleurs, rien ne change : M<sub>B</sub> = M<sub>O</sub> + BO ∧ R, et R = 0. Moment à 0,5 m : <b>${fmt(F * D)} N·m</b>.`], 'un couple : résultante nulle, moment F·d identique en tout point.') };
    } },
    { t: 'Charge répartie : torseur en A', r: 'Une charge répartie se remplace par sa résultante : intensité = aire sous la courbe de charge, appliquée au centre de cette aire (au milieu pour un rectangle, aux 2/3 côté fort pour un triangle). Pour une charge vers le bas à la distance x de A : M_A = −R·x.', w: 'Pour l’équilibre, seuls comptent « combien ça pousse » et « autour de quel point ça s’équilibre » : mille petites flèches se remplacent par une seule.', gen() {
      const tri = pick([0, 1]), f = pick([200, 500, 800, 1000]), L = pick([2, 3, 4, 5]), R = tri ? f * L / 2 : f * L, x = tri ? 2 * L / 3 : L / 2;
      return { text: `Une poutre AB de ${L} m (A en x = 0) porte une charge vers le bas ${tri ? `qui croît régulièrement de 0 en A à ${f} N/m en B` : `uniforme de ${f} N/m`}. Donner l’intensité R de la résultante, sa position x depuis A, et le moment de cette charge en A.`, fig: figCharge(tri, true),
        fields: [{ l: 'R', u: 'N', a: R, tol: .01 }, { l: 'x', u: 'm', a: x, tol: .01 }, { l: 'M<sub>A</sub>', u: 'N·m', a: -R * x, tol: .01 }],
        corr: pas([tri ? `Triangle : R = ${f} × ${L} / 2 = <b>${fmt(R)} N</b>, au centre du triangle, aux 2/3 côté B : x = <b>${fmt(x)} m</b>.` : `Rectangle : R = ${f} × ${L} = <b>${fmt(R)} N</b>, au milieu : x = <b>${fmt(x)} m</b>.`, `La charge est vers le bas, à droite de A : elle fait tourner dans le sens des aiguilles d’une montre. M<sub>A</sub> = −R × x = <b>${fmt(-R * x)} N·m</b>.`, 'Torseur en A : résultante (0 ; −R), moment −R·x.'], 'R = aire ; position = centre de l’aire ; M_A = −R·x pour une charge vers le bas.') };
    } },
    { t: 'Centre de gravité d’une plaque percée', r: 'Pour une plaque d’épaisseur constante, x_G = Σ A_i·x_i / Σ A_i (les aires remplacent les masses). Un trou compte avec une aire négative. Même calcul pour y_G.', w: 'G est le point où l’on applique tout le poids : il faut le connaître pour écrire le torseur de la pesanteur.', gen() {
      const a = pick([200, 240, 300]), b = pick([100, 120, 150]), D = pick([40, 50, 60]), xh = a * pick([0.25, 0.7, 0.75]), yh = b * pick([0.5, 0.6]);
      const A1 = a * b, A2 = Math.PI * D * D / 4, xG = (A1 * a / 2 - A2 * xh) / (A1 - A2), yG = (A1 * b / 2 - A2 * yh) / (A1 - A2);
      return { text: `Une plaque rectangulaire de ${a} × ${b} mm (coin inférieur gauche en O, x selon la longueur) est percée d’un trou de diamètre ${D} mm centré en (${fmt(xh)} ; ${fmt(yh)}) mm. Coordonnées de son centre de gravité ?`, fig: figPlaque(a, b, D, xh, yh),
        fields: [{ l: 'x<sub>G</sub>', u: 'mm', a: xG, tol: .005 }, { l: 'y<sub>G</sub>', u: 'mm', a: yG, tol: .005 }],
        corr: pas([`Plaque pleine : A₁ = ${a} × ${b} = ${fmt(A1)} mm², centre (${fmt(a / 2)} ; ${fmt(b / 2)}).`, `Trou : A₂ = π × ${D}² / 4 = ${fmt(A2)} mm², compté négativement, centre (${fmt(xh)} ; ${fmt(yh)}).`, `x<sub>G</sub> = (${fmt(A1)} × ${fmt(a / 2)} − ${fmt(A2)} × ${fmt(xh)}) / (${fmt(A1)} − ${fmt(A2)}) = <b>${fmt(xG, 4)} mm</b>.`, `y<sub>G</sub> = (${fmt(A1)} × ${fmt(b / 2)} − ${fmt(A2)} × ${fmt(yh)}) / (${fmt(A1)} − ${fmt(A2)}) = <b>${fmt(yG, 4)} mm</b>.`, `Contrôle : G s’éloigne du trou, ${xh > a / 2 ? 'vers la gauche' : 'vers la droite'}${yh > b / 2 ? ' et vers le bas' : ''}.`], 'un trou = une aire (ou une masse) négative dans la moyenne pondérée.') };
    } },
  ];
  BB['c3-ch3'] = [
    { t: 'Quelle équation écrire ?', r: 'Une équation de moment écrite en un point où passent des inconnues les élimine (bras de levier nul). Une équation de résultante projetée sur une direction perpendiculaire à des inconnues les élimine aussi.', w: 'Le bon choix donne une inconnue par équation : pas de système à résoudre. C’est ce qu’on attend dans une copie : annoncer l’équation utile avant de calculer.', gen() {
      const L = pick([
        ['On isole une barre AB articulée en A sur le bâti (pivot), retenue en B par un câble de tension inconnue T, et chargée en C par un poids connu. On veut T en une seule équation.', 'le moment en A', ['le moment en B', 'la résultante selon x', 'le moment en C'], 'Les deux inconnues de la pivot A (X_A et Y_A) passent par A : le moment en A les élimine, il ne reste que T.'],
        ['On isole une poutre posée sur deux appuis simples verticaux, en A et en B, chargée en C. On veut la réaction en A seule.', 'le moment en B', ['le moment en A', 'la résultante selon y', 'le moment en C'], 'La réaction en B passe par B : le moment en B l’élimine et ne laisse que R_A.'],
        ['On isole un levier articulé en O, poussé en A par une biellette (direction connue) et chargé en B par une force connue. On veut l’effort de la biellette.', 'le moment en O', ['le moment en A', 'le moment en B', 'la résultante selon x'], 'Les deux inconnues de la pivot O passent par O : le moment en O ne contient plus que l’effort de la biellette.'],
        ['On isole un chariot guidé par une glissière de direction x, poussé selon x par un vérin d’effort inconnu F, et chargé par une force connue de composantes (X ; Y). On veut F sans s’occuper de la glissière.', 'la résultante selon x', ['la résultante selon y', 'le moment au centre de la glissière', 'le moment au point d’attache du vérin'], 'Une glissière de direction x ne transmet rien selon x : la résultante projetée sur x ne contient que F et X.']]);
      return { text: L[0] + ' Quelle équation du PFS écrire ?', fig: /barre AB/.test(L[0]) ? figBarre(40) : /poutre/.test(L[0]) ? figPoutre() : /levier/.test(L[0]) ? figLevierBiel() : figChariot(), fields: [choix('Équation', L[1], L[2])],
        corr: pas([L[3], `On écrit donc <b>${L[1]}</b>.`], 'on écrit les moments là où passent les inconnues gênantes, et on projette perpendiculairement à elles.') };
    } },
    { t: 'Combien d’inconnues pour cet isolement ?', r: 'Dans le plan, un isolement donne 3 équations. On compte les inconnues des actions extérieures : pivot 2, glissière 2, appui ponctuel 1, encastrement 3, contact avec frottement 2 ; un solide à deux forces (biellette, vérin dont on néglige le poids) n’en apporte qu’une, son intensité.', w: 'Choisir un isolement, c’est chercher celui qui a au plus 3 inconnues, dont celle qu’on veut.', gen() {
      const L = pick([
        ['On isole le bras d’une grue : pivot en O avec le bâti, vérin (sans poids, articulé à ses deux bouts) attaché en C, charge connue en B.', 3, 'pivot O : 2 ; vérin à deux forces : 1 (son intensité)'],
        ['On isole une barre : pivot en A avec le sol, câble en B (une inconnue : la tension), poids connu.', 3, 'pivot A : 2 ; câble : 1'],
        ['On isole une poutre encastrée dans un mur et chargée à son extrémité par une force connue.', 3, 'encastrement : 3'],
        ['On isole un levier : pivot en O avec le bâti, pivot en C avec une pièce soumise à trois actions, force connue en A.', 4, 'pivot O : 2 ; pivot C : 2, car la pièce voisine n’est pas à deux forces'],
        ['On isole le piston d’un moteur : glissière avec le cylindre, bielle (sans poids, deux articulations) en B, effort de pression connu.', 3, 'glissière : 2 ; bielle à deux forces : 1'],
        ['On isole une roue motrice : pivot en O avec le châssis, contact en I avec le sol, avec frottement et sans glissement (une composante normale et une tangentielle), couple moteur connu.', 4, 'pivot O : 2 ; contact I : 2 (N et T). Le moment en O donne T, la résultante selon x donne X_O, mais Y_O et N restent mêlés dans une seule équation']]);
      return { text: L[0] + ' Combien d’inconnues fait apparaître cet isolement (problème plan) ? Peut-on tout calculer avec lui seul ?', fig: /grue/.test(L[0]) ? figBrasVerin(15, 2, 0.8, [0.3, -0.5]) : /une barre/.test(L[0]) ? figBarre(45) : /encastrée/.test(L[0]) ? figConsole() : /piston/.test(L[0]) ? figMeca('bielle') : /roue motrice/.test(L[0]) ? figRoue({ couple: 1 }) : figLevierPiece(),
        fields: [{ l: 'Inconnues', u: '', a: L[1], abs: .01 }, ouiNon('Tout calculer avec cet isolement seul ?', L[1] <= 3)],
        corr: pas([`On compte : ${L[2]}. Total : <b>${L[1]}</b> inconnues.`, `Le PFS plan donne 3 équations : ${L[1] <= 3 ? '<b>oui</b>, l’isolement suffit.' : '<b>non</b>, il manque une équation : il faut un autre isolement (souvent celui d’un solide à deux forces, pour connaître une direction), ou une autre hypothèse.'}`], 'repérer les solides à deux forces avant d’isoler : chacun économise une inconnue.') };
    } },
    { t: 'Solide soumis à deux forces', r: 'Un solide soumis à deux forces seulement (biellette sans poids articulée à ses deux bouts, vérin dont on néglige le poids) est en équilibre si ces deux forces sont opposées et portées par la droite qui joint leurs points d’application.', w: 'On gagne une inconnue sur deux : la direction est connue, il ne reste que l’intensité. Comprimée, la biellette repousse ses deux attaches ; tendue, elle les tire.', gen() {
      const dx = pick([300, 400, 500]), dy = pick([200, 300, 400]), F = pick([800, 1000, 2500]), comp = pick([true, false]), Lb = Math.hypot(dx, dy), ang = deg(Math.atan2(dy, dx));
      const sg = comp ? -1 : 1, X = sg * F * dx / Lb, Y = sg * F * dy / Lb;
      return { text: `Une biellette 2 sans poids relie le point B (0 ; 0) d’une pièce 1 au point D (${dx} ; ${dy}) mm du bâti. Elle est ${comp ? 'comprimée' : 'tendue'}, avec un effort de ${F} N. Quel angle fait la droite (BD) avec x ? Donner les composantes de l’action de la biellette sur la pièce 1, en B.`, fig: scene([[0, 0, 'B'], [dx / 1000, dy / 1000, 'D']], [], 'la biellette BD', { seg: [[0, 0, dx / 1000, dy / 1000]] }),
        fields: [{ l: 'Angle de (BD)', u: '°', a: ang, abs: .5 }, { l: 'X', u: 'N', a: X, tol: .01 }, { l: 'Y', u: 'N', a: Y, tol: .01 }],
        corr: pas([`Deux forces seulement sur la biellette : elles sont portées par (BD). Angle avec x : arctan(${dy}/${dx}) = <b>${fmt(ang)}°</b>.`, comp ? 'Comprimée, la biellette repousse la pièce 1 : en B, l’action est dirigée de D vers B.' : 'Tendue, la biellette tire la pièce 1 vers D : en B, l’action est dirigée de B vers D.', `Composantes : X = ${comp ? '−' : ''}${F} × cos ${fmt(ang)}° = <b>${fmt(X)} N</b> ; Y = ${comp ? '−' : ''}${F} × sin ${fmt(ang)}° = <b>${fmt(Y)} N</b>.`], 'direction connue (la droite des deux articulations), sens donné par la compression ou la traction.') };
    } },
    { t: 'Trois forces concourantes', r: 'Un solide soumis à trois forces non parallèles est en équilibre si elles passent par un même point (elles sont concourantes) et si leur somme est nulle : le triangle des forces se ferme.', w: 'Quand on connaît deux directions, la troisième s’en déduit sans calcul : c’est la base de la résolution graphique.', gen() {
      const th = pick([30, 40, 50, 60]), L = pick([2, 3, 4]), t = Math.tan(rad(th)), ang = deg(Math.atan(2 * t)), hI = L * Math.sin(rad(th));
      return { text: `Une barre AB de ${L} m, de poids P (appliqué en son milieu G), est articulée au sol en A et fait ${th}° avec le sol. En B, un câble horizontal la retient. Les trois forces (poids, câble, articulation) sont concourantes. À quelle hauteur au-dessus du sol se coupent les droites d’action du poids et du câble ? Quel angle fait l’action de l’articulation A avec le sol ?`, fig: figBarre(th),
        fields: [{ l: 'Hauteur du point de concours', u: 'm', a: hI, tol: .01 }, { l: 'Angle de l’action en A', u: '°', a: ang, abs: .5 }],
        corr: pas([`Le câble est horizontal, à la hauteur de B : ${L} × sin ${th}° = ${fmt(hI)} m. Le poids est vertical, passant par G, à ${fmt(L / 2 * Math.cos(rad(th)))} m de A horizontalement. Ils se coupent en I, à <b>${fmt(hI)} m</b> du sol.`, `L’action en A passe aussi par I : tan β = ${fmt(hI)} / ${fmt(L / 2 * Math.cos(rad(th)))} = 2 tan ${th}° = ${fmt(2 * t)}.`, `β = <b>${fmt(ang)}°</b> avec le sol : plus redressée que la barre, car le poids est au milieu.`], 'trois forces : concourantes ; on trace les deux directions connues, la troisième passe par leur intersection.') };
    } },
  ];
  BB['c3-ch4'] = [
    { t: 'Dans quel sens frotte-t-on ?', r: 'La composante tangentielle de l’action de 1 sur 2 s’oppose à la vitesse de glissement de 2 par rapport à 1. On regarde donc qui glisse sur qui, et dans quel sens.', w: 'Le sens du frottement fixe le signe de f·N dans toutes les équations : s’il est faux, tout le reste l’est.', gen() {
      const L = pick([
        ['Une caisse glisse vers la droite sur le sol. Sens de l’action tangentielle du sol sur la caisse ?', 'vers la gauche', ['vers la droite', 'vers le haut', 'aucun : elle est nulle'], 'La caisse glisse vers la droite par rapport au sol : le sol la freine, vers la gauche.'],
        ['Au démarrage, une roue motrice patine : au contact, le pneu glisse vers l’arrière par rapport au sol. Sens de l’action tangentielle du sol sur le pneu ?', 'vers l’avant', ['vers l’arrière', 'vers le haut', 'aucun : elle est nulle'], 'Le pneu glisse vers l’arrière sur le sol : le sol s’y oppose en le poussant vers l’avant. C’est cette force qui fait avancer la voiture.'],
        ['Une courroie glisse sur sa poulie : au contact, la courroie va plus vite que la jante, vers la droite. Sens de l’action tangentielle de la courroie sur la poulie ?', 'vers la droite', ['vers la gauche', 'vers le bas', 'aucun : elle est nulle'], 'Par rapport à la courroie, la jante recule (vers la gauche) : la courroie s’y oppose en l’entraînant vers la droite.'],
        ['Le disque d’un frein tourne et passe vers le haut sous la plaquette, immobile. Sens de l’action tangentielle de la plaquette sur le disque ?', 'vers le bas', ['vers le haut', 'vers la droite', 'aucun : elle est nulle'], 'Le disque glisse vers le haut par rapport à la plaquette : elle le freine, vers le bas.'],
        ['Un livre est posé, immobile, sur une table horizontale. Personne ne le pousse. Sens de l’action tangentielle de la table sur le livre ?', 'aucun : elle est nulle', ['vers la gauche', 'vers la droite', 'vers le bas'], 'Rien ne tend à le faire glisser : l’équilibre impose une composante tangentielle nulle. En adhérence, T vaut ce qu’il faut, ici 0.']]);
      return { text: L[0], fig: /caisse/.test(L[0]) ? figCaisse({ v: 1 }) : /roue motrice/.test(L[0]) ? figRoue({ patine: 1 }) : /courroie/.test(L[0]) ? figPoulie() : /disque/.test(L[0]) ? figDisque() : figCaisse({ livre: 1 }), fields: [choix('Sens', L[1], L[2])], corr: pas([L[3]], 'T(1→2) est opposée à la vitesse de glissement de 2 par rapport à 1 ; sans tendance au glissement, T = 0.') };
    } },
    { t: 'Tient-il sur la pente ?', r: 'Sur une pente α, un objet posé tient tant que tan α ≤ f, donc tant que α ≤ φ, avec φ = arctan f. La masse n’intervient pas.', w: 'Le poids appuie (m·g·cos α) et tire (m·g·sin α) en même temps : les deux sont proportionnels à m, qui s’élimine.', gen() {
      const f = pick([0.2, 0.3, 0.4, 0.5, 0.7]), phi = deg(Math.atan(f)), a = Math.round(phi + pick([-6, -3, 3, 6]));
      return { text: `Un colis est posé sur un tapis incliné de ${a}° (coefficient de frottement f = ${fmt(f)}). Quelle est la pente limite ? Le colis glisse-t-il ?`, fig: figPente(a),
        fields: [{ l: 'Pente limite', u: '°', a: phi, abs: .5 }, ouiNon('Il glisse ?', a > phi)],
        corr: pas([`Pente limite : φ = arctan ${fmt(f)} = <b>${fmt(phi)}°</b>.`, `La pente vaut ${a}°, ${a > phi ? 'plus' : 'moins'} que ${fmt(phi)}° : le colis <b>${a > phi ? 'glisse' : 'tient'}</b>.`, `Vérification : tan ${a}° = ${fmt(Math.tan(rad(a)))}, ${a > phi ? 'plus grand' : 'plus petit'} que f = ${fmt(f)}.`], 'ça tient tant que α ≤ φ = arctan f, quelle que soit la masse.') };
    } },
    { t: 'L’action est-elle dans le cône ?', r: 'Tant qu’il n’y a pas de glissement, l’action d’un contact avec frottement reste dans le cône de frottement : son angle β avec la normale vérifie tan β = T/N ≤ f, c’est-à-dire β ≤ φ.', w: 'C’est la version graphique de T ≤ f·N : il suffit de comparer deux angles.', gen() {
      const N1 = pick([400, 600, 1000]), T1 = N1 * pick([0.15, 0.25, 0.35, 0.5]), f = pick([0.2, 0.3, 0.4]), b = deg(Math.atan(T1 / N1)), phi = deg(Math.atan(f));
      return { text: `L’équilibre d’une pièce demande, au contact, une composante normale de ${N1} N et une composante tangentielle de ${fmt(T1)} N. Le coefficient de frottement vaut f = ${fmt(f)}. Angle β de l’action avec la normale ? Angle de frottement φ ? L’adhérence est-elle assurée ?`, fig: figCone(),
        fields: [{ l: 'β', u: '°', a: b, abs: .5 }, { l: 'φ', u: '°', a: phi, abs: .5 }, ouiNon('Adhérence assurée ?', b <= phi)],
        corr: pas([`β = arctan(T/N) = arctan(${fmt(T1)} / ${N1}) = <b>${fmt(b)}°</b>.`, `φ = arctan f = arctan ${fmt(f)} = <b>${fmt(phi)}°</b>.`, b <= phi ? 'β ≤ φ : l’action est dans le cône, l’adhérence est <b>assurée</b>.' : 'β > φ : l’action devrait sortir du cône. L’adhérence <b>n’est pas assurée</b> : la pièce glisse.'], 'adhérence ⇔ action dans le cône ⇔ β ≤ φ ⇔ T ≤ f·N.') };
    } },
    { t: 'Rayon équivalent d’une garniture', r: 'Garniture en couronne, rayons r et R. Pression uniforme : R_eq = (2/3)·(R³ − r³)/(R² − r²). Usure uniforme (garniture rodée) : R_eq = (R + r)/2. Une face frottante transmet C = f·F·R_eq.', w: 'Le frottement n’a pas lieu à un seul rayon : R_eq est le rayon unique où l’on pourrait mettre tout l’effort presseur pour obtenir le même couple. L’usure uniforme donne le plus petit : c’est l’hypothèse prudente.', gen() {
      const R = pick([80, 100, 120, 150]), r = R * pick([0.5, 0.6, 0.7]), Rp = 2 / 3 * (R ** 3 - r ** 3) / (R ** 2 - r ** 2), Ru = (R + r) / 2;
      return { text: `Une garniture d’embrayage a pour rayons r = ${fmt(r)} mm et R = ${R} mm. Calculer son rayon équivalent à pression uniforme, puis à usure uniforme.`, fig: figGarniture(),
        fields: [{ l: 'R<sub>eq</sub>, pression uniforme', u: 'mm', a: Rp, tol: .004 }, { l: 'R<sub>eq</sub>, usure uniforme', u: 'mm', a: Ru, tol: .004 }],
        corr: pas([`Pression uniforme : R<sub>eq</sub> = (2/3) × (${R}³ − ${fmt(r)}³) / (${R}² − ${fmt(r)}²) = <b>${fmt(Rp, 4)} mm</b>.`, `Usure uniforme : R<sub>eq</sub> = (${R} + ${fmt(r)}) / 2 = <b>${fmt(Ru, 4)} mm</b>.`, `Les deux sont proches (écart de ${fmt(100 * (Rp - Ru) / Ru, 2)} %) ; l’usure uniforme donne le plus petit, donc le couple le plus faible : on dimensionne avec elle.`], 'R_eq est entre r et R ; à pression uniforme, il est un peu au-delà du rayon moyen.') };
    } },
  ];

  /* =================== Étape 3 · LES CALCULS (du BTS à l’agrégation, avec indice) =================== */
  PP['c3-ch1'] = [
    { t: 'Liaison équivalente et hyperstatisme', gen() {
      const L = pick([
        ['une rotule de centre A et une linéaire annulaire de centre B, d’axe (A, x), B sur cet axe', 'pivot d’axe (A, x)', 'Rx, Ry, Rz', 'Tx, Rx, Ry, Rz', 'Rx', 3, 2],
        ['deux linéaires annulaires de même axe (A, x), en A et en B', 'pivot glissant d’axe (A, x)', 'Tx, Rx, Ry, Rz', 'Tx, Rx, Ry, Rz', 'Tx, Rx', 2, 2],
        ['une pivot glissant d’axe (A, x) et un appui-plan de normale x (un épaulement)', 'pivot d’axe (A, x)', 'Tx, Rx', 'Ty, Tz, Rx', 'Rx', 4, 3],
        ['une linéaire annulaire d’axe (A, x) et un appui-plan de normale x', 'pivot d’axe (A, x)', 'Tx, Rx, Ry, Rz', 'Ty, Tz, Rx', 'Rx', 2, 3],
        ['un appui-plan de normale x et un appui-plan de normale y', 'glissière de direction z', 'Ty, Tz, Rx', 'Tx, Tz, Ry', 'Tz', 3, 3]]);
      const m = L[4].split(',').length, Is = L[5] + L[6], h = Is - 6 + m;
      const noms = ['pivot d’axe (A, x)', 'pivot glissant d’axe (A, x)', 'glissière de direction z', 'rotule de centre A', 'encastrement'].filter((x) => x !== L[1]);
      return { text: `Deux pièces 1 et 2 sont reliées en parallèle par ${L[0]}. Quelle est la liaison équivalente ? Quel est le degré d’hyperstatisme h de cette association ?`, fig: figContact(/rotule de centre A et une linéaire/.test(L[0]) ? 'eq-rot-la' : /deux linéaires/.test(L[0]) ? 'eq-la-la' : /pivot glissant/.test(L[0]) ? 'eq-pg-ap' : /linéaire annulaire d’axe/.test(L[0]) ? 'eq-la-ap' : 'eq-ap-ap'),
        fields: [choix('Liaison équivalente', L[1], melange(noms).slice(0, 3)), { l: 'h', u: '', a: h, abs: .01 }],
        hint: 'En parallèle, un mouvement n’est possible que si chacune des deux liaisons le permet : on garde les mouvements communs. Puis h = I<sub>s</sub> − E<sub>s</sub> + m, avec I<sub>s</sub> la somme des inconnues statiques, E<sub>s</sub> = 6 équations pour la pièce isolée, m le nombre de mobilités.',
        corr: pas([`Mouvements permis par la première liaison : ${L[2]} ; par la seconde : ${L[3]}.`, `Mouvements communs : ${L[4]}. La liaison équivalente est une <b>${L[1]}</b> (${m} ddl).`, `Inconnues statiques : ${L[5]} + ${L[6]} = ${Is}. On isole la pièce 2 : 6 équations, dont ${m} se réduisent à « 0 = 0 » (une par mobilité).`, `h = I<sub>s</sub> − E<sub>s</sub> + m = ${Is} − 6 + ${m} = <b>${h}</b>${h ? ` : ${h} inconnue${h > 1 ? 's' : ''} ne ${h > 1 ? 'peuvent' : 'peut'} pas être calculée${h > 1 ? 's' : ''} par la statique ; il faut des tolérances de fabrication serrées pour que le montage soit possible` : ' : association isostatique, chaque inconnue se calcule'}.`],
          'liaison équivalente en parallèle = mouvements communs ; h = I_s − 6 + m.') };
    } },
    { t: 'Degré d’hyperstatisme d’un mécanisme', gen() {
      const L = pick([
        ['un arbre guidé par deux roulements à billes, modélisés par deux rotules de centres A et B', 2, 2, 6, 1, 'la rotation de l’arbre autour de (AB)'],
        ['un arbre guidé par une rotule en A et une linéaire annulaire en B, d’axe (AB)', 2, 2, 7, 1, 'la rotation de l’arbre'],
        ['un système bielle-manivelle dans l’espace : trois pivots d’axes parallèles et une glissière pour le piston', 4, 4, 4, 1, 'la rotation de la manivelle'],
        ['un système bielle-manivelle dans l’espace : trois pivots d’axes parallèles et une pivot glissant pour le piston', 4, 4, 5, 1, 'la rotation de la manivelle ; le piston ne peut pas tourner sur lui-même, la bielle l’en empêche'],
        ['un système bielle-manivelle dans l’espace : pivot pour la manivelle, deux rotules aux bouts de la bielle, pivot glissant pour le piston', 4, 4, 9, 3, 'la rotation de la manivelle, plus deux mobilités internes : la bielle tourne sur elle-même entre ses rotules, le piston tourne sur lui-même'],
        ['une porte sur deux gonds, modélisés par deux pivots de même axe', 2, 2, 2, 1, 'la rotation de la porte']]);
      const S = L[1], Lk = L[2], Ic = L[3], m = L[4], gam = Lk - S + 1, h = m - Ic + 6 * gam;
      return { text: `On étudie ${L[0]}. Calculer le nombre de boucles γ, puis le degré d’hyperstatisme h (modèle dans l’espace).`, fig: /deux roulements/.test(L[0]) ? figContact('eq-rot-rot') : /rotule en A/.test(L[0]) ? figContact('eq-rot-la') : /bielle-manivelle/.test(L[0]) ? figMeca('bielle') : figMeca('porte'),
        fields: [{ l: 'γ', u: '', a: gam, abs: .01 }, { l: 'h', u: '', a: h, abs: .01 }],
        hint: 'Approche cinématique : h = m − I<sub>c</sub> + 6γ, avec I<sub>c</sub> la somme des degrés de liberté des liaisons, γ = L − S + 1 (S pièces, bâti compris) et m le nombre de mobilités, utiles et internes.',
        corr: pas([`S = ${S} pièces (bâti compris), L = ${Lk} liaisons : γ = ${Lk} − ${S} + 1 = <b>${gam}</b>.`, `Somme des degrés de liberté des liaisons : I<sub>c</sub> = ${Ic}.`, `Mobilités : m = ${m} (${L[5]}).`, `h = m − I<sub>c</sub> + 6γ = ${m} − ${Ic} + 6 × ${gam} = <b>${h}</b>${h ? ' : le montage est hyperstatique ; il faudra des tolérances de position (ou un peu d’élasticité) pour pouvoir l’assembler' : ' : le montage est isostatique'}.`],
          'h = m − I_c + 6γ (ou h = I_s − 6(S − 1) + m) : des liaisons plus « libres » (rotules, linéaires annulaires) rendent un montage isostatique.') };
    } },
    { t: 'Hyperstatisme dans le plan', gen() {
      const L = pick([
        ['une poutre encastrée en A et posée sur un appui simple en B', 2, 4, 0, 'encastrement 3 + appui 1'],
        ['une poutre articulée en A (pivot) et posée sur un appui simple en B', 2, 3, 0, 'pivot 2 + appui 1'],
        ['une poutre articulée en A et en B (deux pivots)', 2, 4, 0, 'pivot 2 + pivot 2'],
        ['une poutre articulée en A et posée sur deux appuis simples, en B et en C', 2, 4, 0, 'pivot 2 + appui 1 + appui 1'],
        ['un système bielle-manivelle plan : trois pivots et une glissière', 4, 8, 1, '3 pivots × 2 + glissière 2'],
        ['un quadrilatère articulé plan : quatre pivots', 4, 8, 1, '4 pivots × 2']]);
      const S = L[1], Is = L[2], m = L[3], Es = 3 * (S - 1), h = Is - Es + m;
      return { text: `Problème plan : ${L[0]}. Calculer le degré d’hyperstatisme h.`, fig: /encastrée/.test(L[0]) ? figMeca('enc-app') : /\(pivot\) et posée/.test(L[0]) ? figMeca('piv-app') : /deux pivots/.test(L[0]) ? figMeca('piv-piv') : /deux appuis simples/.test(L[0]) ? figMeca('piv-app-app') : /bielle-manivelle/.test(L[0]) ? figMeca('bielle') : figMeca('quadri'),
        fields: [{ l: 'h', u: '', a: h, abs: .01 }],
        hint: 'Dans le plan : h = I<sub>s</sub> − 3(S − 1) + m, avec I<sub>s</sub> les inconnues de liaison (pivot 2, appui 1, glissière 2, encastrement 3), S le nombre de pièces bâti compris, m les mobilités.',
        corr: pas([`Inconnues : ${L[4]} = ${Is}.`, `Équations : 3 par pièce mobile, 3 × ${S - 1} = ${Es}.`, `Mobilités : m = ${m}.`, `h = ${Is} − ${Es} + ${m} = <b>${h}</b>${h ? ' : hyperstatique, une réaction de trop pour la statique seule' : ' : isostatique'}.`], 'plus d’appuis que nécessaire : plus de rigidité, mais des réactions que la statique ne sait plus calculer seule.') };
    } },
  ];
  PP['c3-ch2'] = [
    { t: 'Deux forces : torseur en A, puis le point où il devient un glisseur', gen() {
      let X1, Y1, X2, Y2;
      do { X1 = pick([0, 100, -150]); Y1 = pick([-400, -300, 200]); X2 = pick([0, 200, -100]); Y2 = pick([-600, -500, 300, 450]); } while (Math.abs(Y1 + Y2) < 150);
      const b = [pick([0.2, 0.4, 0.5]), pick([0, 0.3])], c = [pick([1, 1.2, 1.5]), pick([0, 0.2, -0.2])];
      const Rx = X1 + X2, Ry = Y1 + Y2, M1 = b[0] * Y1 - b[1] * X1, M2 = c[0] * Y2 - c[1] * X2, MA = M1 + M2, xM = MA / Ry;
      return { text: `Deux forces agissent sur une pièce : F₁ = (${fmt(X1)} ; ${fmt(Y1)}) N appliquée en B (${fmt(b[0])} ; ${fmt(b[1])}) m, et F₂ = (${fmt(X2)} ; ${fmt(Y2)}) N appliquée en C (${fmt(c[0])} ; ${fmt(c[1])}) m. Écrire le torseur équivalent en A (0 ; 0) : composantes de la résultante et moment. Puis trouver l’abscisse x<sub>M</sub> du point M de l’axe (A, x) où ce torseur est un glisseur (moment nul).`, fig: scene([[0, 0, 'A'], [b[0], b[1], 'B'], [c[0], c[1], 'C']], [[b[0], b[1], X1, Y1, 'F₁'], [c[0], c[1], X2, Y2, 'F₂']], 'deux forces, F1 en B et F2 en C'),
        fields: [{ l: 'R<sub>x</sub>', u: 'N', a: Rx, tol: .01, abs: .5 }, { l: 'R<sub>y</sub>', u: 'N', a: Ry, tol: .01 }, { l: 'M<sub>A</sub>', u: 'N·m', a: MA, tol: .01, abs: .05 }, { l: 'x<sub>M</sub>', u: 'm', a: xM, tol: .01, abs: .005 }],
        hint: 'Résultante : somme des composantes. Moment en A : somme des x·Y − y·X de chaque force. Puis M<sub>M</sub> = M<sub>A</sub> + MA ∧ R ; pour M (x<sub>M</sub> ; 0), cela donne M<sub>M</sub> = M<sub>A</sub> − x<sub>M</sub>·R<sub>y</sub>.',
        corr: pas([`Résultante : R<sub>x</sub> = ${fmt(X1)} + ${fmt(X2)} = <b>${fmt(Rx)} N</b> ; R<sub>y</sub> = ${fmt(Y1)} + ${fmt(Y2)} = <b>${fmt(Ry)} N</b>.`,
          `Moment en A de F₁ : ${fmt(b[0])} × (${fmt(Y1)}) − ${fmt(b[1])} × (${fmt(X1)}) = ${fmt(M1)} N·m. De F₂ : ${fmt(c[0])} × (${fmt(Y2)}) − (${fmt(c[1])}) × (${fmt(X2)}) = ${fmt(M2)} N·m. Total : M<sub>A</sub> = <b>${fmt(MA)} N·m</b>.`,
          'En M (x<sub>M</sub> ; 0) : M<sub>M</sub> = M<sub>A</sub> + MA ∧ R, et MA = (−x<sub>M</sub> ; 0), d’où M<sub>M</sub> = M<sub>A</sub> − x<sub>M</sub>·R<sub>y</sub>.',
          `Glisseur : M<sub>M</sub> = 0, donc x<sub>M</sub> = M<sub>A</sub> / R<sub>y</sub> = ${fmt(MA)} / (${fmt(Ry)}) = <b>${fmt(xM)} m</b>. Les deux forces équivalent à une seule, R, dont la droite d’action passe par ce point.`],
          'deux forces non opposées équivalent toujours à une force unique (un glisseur) : il suffit de trouver un point de sa droite d’action.') };
    } },
    { t: 'Charge trapézoïdale sur une poutre', gen() {
      const L = pick([2, 3, 4, 6]); let p1, p2; do { p1 = pick([200, 400, 600]); p2 = pick([300, 800, 1000, 1200]); } while (p1 === p2);
      const R = (p1 + p2) * L / 2, x = L * (p1 + 2 * p2) / (3 * (p1 + p2)), MA = -R * x;
      return { text: `Une poutre AB de ${L} m (A en x = 0) porte une charge vers le bas qui varie régulièrement de ${p1} N/m en A à ${p2} N/m en B. Calculer la résultante R, sa position x depuis A, et le moment de la charge en A.`, fig: figTrap(p1, p2),
        fields: [{ l: 'R', u: 'N', a: R, tol: .01 }, { l: 'x', u: 'm', a: x, tol: .01 }, { l: 'M<sub>A</sub>', u: 'N·m', a: MA, tol: .01 }],
        hint: 'Découper le trapèze en un rectangle (hauteur p₁ sur toute la longueur) et un triangle (de 0 en A à p₂ − p₁ en B). Chacun a sa résultante, placée au centre de sa surface ; on additionne les moments en A, puis x = −M<sub>A</sub>/R.',
        corr: pas([`Rectangle : R₁ = ${p1} × ${L} = ${fmt(p1 * L)} N, au milieu (${fmt(L / 2)} m). Triangle : R₂ = (${p2} − ${p1}) × ${L} / 2 = ${fmt((p2 - p1) * L / 2)} N, aux 2/3 côté B (${fmt(2 * L / 3)} m)${p2 < p1 ? ' ; il est négatif, car la charge décroît : il se retranche' : ''}.`,
          `R = ${fmt(p1 * L)} + (${fmt((p2 - p1) * L / 2)}) = <b>${fmt(R)} N</b> : c’est l’aire du trapèze, (p₁ + p₂)·L/2.`,
          `Moment en A : M<sub>A</sub> = −(${fmt(p1 * L)} × ${fmt(L / 2)} + (${fmt((p2 - p1) * L / 2)}) × ${fmt(2 * L / 3)}) = <b>${fmt(MA)} N·m</b>.`,
          `Position : x = −M<sub>A</sub>/R = <b>${fmt(x)} m</b>, ${p2 > p1 ? 'au-delà du milieu, du côté où la charge est la plus forte' : 'avant le milieu, du côté de A, où la charge est la plus forte'}. Formule directe : x = L·(p₁ + 2p₂)/(3(p₁ + p₂)).`],
          'charge répartie quelconque : R = aire sous la courbe, position = centre de cette aire ; découper en formes simples.') };
    } },
    { t: 'Plaque percée : torseur de la pesanteur', gen() {
      const a = pick([300, 400, 500]), b = pick([200, 250]), e = pick([10, 15, 20]), D = pick([80, 100, 120]), xh = a * pick([0.25, 0.7]), yh = b / 2;
      const V1 = a * b * e * 1e-9, V2 = Math.PI * D * D / 4 * e * 1e-9, m = 7850 * (V1 - V2), xG = (V1 * a / 2 - V2 * xh) / (V1 - V2), MO = -m * g * xG / 1000;
      return { text: `Une plaque d’acier (masse volumique 7 850 kg/m³) de ${a} × ${b} mm et de ${e} mm d’épaisseur est tenue dans un plan vertical : x horizontal le long de la grande dimension, y vertical vers le haut, O au coin inférieur gauche. Elle est percée d’un trou de diamètre ${D} mm centré en (${fmt(xh)} ; ${fmt(yh)}) mm. Calculer sa masse, l’abscisse x<sub>G</sub> de son centre de gravité, puis le moment en O du torseur de la pesanteur.`, fig: figPlaque(a, b, D, xh, yh),
        fields: [{ l: 'Masse', u: 'kg', a: m, tol: .01 }, { l: 'x<sub>G</sub>', u: 'mm', a: xG, tol: .005 }, { l: 'M<sub>O</sub>', u: 'N·m', a: MO, tol: .015 }],
        hint: 'Masse = masse volumique × (volume plein − volume du trou). x_G : moyenne pondérée, le trou avec une masse négative. Le poids, vertical vers le bas, est appliqué en G : M_O = −m·g·x_G (x_G en mètres).',
        corr: pas([`Volume plein : ${a} × ${b} × ${e} mm³ = ${fmt(V1 * 1e3, 4)} dm³ ; trou : π × ${D}²/4 × ${e} = ${fmt(V2 * 1e3, 4)} dm³.`, `Masse : 7 850 × (${fmt(V1, 4)} − ${fmt(V2, 4)}) m³ = <b>${fmt(m)} kg</b>.`, `x<sub>G</sub> = (V₁ × ${fmt(a / 2)} − V₂ × ${fmt(xh)}) / (V₁ − V₂) = <b>${fmt(xG, 4)} mm</b> (G s’éloigne du trou, ${xh > a / 2 ? 'vers la gauche' : 'vers la droite'}).`, `Torseur de la pesanteur en O : résultante (0 ; −${fmt(m * g)} N), moment M<sub>O</sub> = x<sub>G</sub> × (−m·g) = ${fmt(xG / 1000, 4)} × (−${fmt(m * g)}) = <b>${fmt(MO)} N·m</b>.`],
          'torseur de la pesanteur : un glisseur passant par G ; son moment en O vaut OG ∧ (−m·g·y).') };
    } },
    { t: 'Vérin double effet : sortie, rentrée, pression utile', gen() {
      const D = pick([40, 50, 63, 80, 100]), d = Math.round(D * pick([0.4, 0.5])), p = pick([60, 100, 160]), S = Math.PI * sq(D / 1000) / 4, s = Math.PI * (sq(D / 1000) - sq(d / 1000)) / 4, Fc = Math.round(p * 1e5 * S * pick([0.4, 0.6]) / 100) * 100;
      return { text: `Un vérin double effet a un piston de ${D} mm et une tige de ${d} mm, alimenté sous ${p} bar. Force en sortie ? Force en rentrée ? Pour pousser une charge de ${fmt(Fc, 4)} N en sortie, quelle pression suffit ?`, fig: figVerin({ double: 1 }),
        fields: [{ l: 'F sortie', u: 'N', a: p * 1e5 * S, tol: .02 }, { l: 'F rentrée', u: 'N', a: p * 1e5 * s, tol: .02 }, { l: 'Pression utile', u: 'bar', a: Fc / S / 1e5, tol: .02 }],
        hint: 'En sortie, l’huile pousse sur tout le piston, S = πD²/4 ; en rentrée, sur la couronne autour de la tige, S’ = π(D² − d²)/4. Pression = force / surface.',
        corr: pas([`Sortie : S = π × ${fmt(D / 1000)}²/4 = ${fmt(S, 4)} m² ; F = ${p} × 10⁵ × ${fmt(S, 4)} = <b>${fmt(p * 1e5 * S)} N</b>.`, `Rentrée : S’ = π × (${fmt(D / 1000)}² − ${fmt(d / 1000)}²)/4 = ${fmt(s, 4)} m² ; F = <b>${fmt(p * 1e5 * s)} N</b>, plus faible : la tige prend de la place.`, `Pression pour ${fmt(Fc, 4)} N : p = F/S = ${fmt(Fc, 4)} / ${fmt(S, 4)} = ${fmt(Fc / S)} Pa = <b>${fmt(Fc / S / 1e5)} bar</b>.`],
          'un vérin double effet pousse plus fort qu’il ne tire, dans le rapport D²/(D² − d²).') };
    } },
  ];
  PP['c3-ch3'] = [
    { t: 'Potence et biellette : les trois inconnues', gen() {
      const Pv = pick([500, 800, 1000, 1500]), Lb = pick([1.5, 2, 2.5]), c = Lb * pick([0.4, 0.5, 0.6]), a = pick([30, 35, 40, 45, 50]), r = rad(a), F = Pv * Lb / (c * Math.sin(r)), XA = -F * Math.cos(r), YA = Pv - F * Math.sin(r);
      return { text: `Un bras AB horizontal, articulé au mur en A, porte une charge de ${Pv} N en B, à ${fmt(Lb)} m de A (poids du bras négligé). Une biellette, articulée sur le bras en C (à ${fmt(c)} m de A) et sur le mur en D, sous A, le soutient ; elle fait ${a}° avec le bras. Axe x horizontal, de A vers B ; y vertical vers le haut. Calculer l’effort F dans la biellette, puis les composantes X<sub>A</sub> et Y<sub>A</sub> de l’action du mur sur le bras en A.`, fig: figPotence(a),
        fields: [{ l: 'F', u: 'N', a: F, tol: .02 }, { l: 'X<sub>A</sub>', u: 'N', a: XA, tol: .02 }, { l: 'Y<sub>A</sub>', u: 'N', a: YA, tol: .02 }],
        hint: 'La biellette est à deux forces : son action sur le bras est portée par (DC) ; elle est comprimée et pousse le bras vers le haut et vers l’extérieur. Moments en A pour F, puis résultante selon x et selon y.',
        corr: pas([`Biellette : deux articulations, pas de poids, donc deux forces : action portée par (DC). Comprimée, elle pousse le bras en C selon (cos ${a}° ; sin ${a}°).`,
          `Moments en A (X<sub>A</sub> et Y<sub>A</sub> disparaissent) : ${fmt(c)} × F·sin ${a}° − ${fmt(Lb)} × ${Pv} = 0, donc F = <b>${fmt(F)} N</b>.`,
          `Résultante selon x : X<sub>A</sub> + F·cos ${a}° = 0, donc X<sub>A</sub> = <b>${fmt(XA)} N</b> : le mur retient le bras, que la biellette pousse vers l’extérieur.`,
          `Résultante selon y : Y<sub>A</sub> + F·sin ${a}° − ${Pv} = 0, donc Y<sub>A</sub> = <b>${fmt(YA)} N</b> : le mur tire le bras vers le bas, car la biellette, attachée près de A, pousse plus fort que la charge ne pèse.`],
          'deux forces d’abord, moments à l’articulation ensuite, résultante enfin : trois équations, trois inconnues.') };
    } },
    { t: 'Levier coudé', gen() {
      const a = pick([0.12, 0.15, 0.2]), b = pick([0.25, 0.3, 0.4]), F1 = pick([300, 500, 800]), F2 = F1 * a / b, R = Math.hypot(F1, F2);
      return { text: `Un levier coudé à angle droit tourne autour d’un pivot O. Au bout de son bras vertical (longueur ${fmt(a)} m), une force horizontale F₁ = ${F1} N le pousse ; au bout de son bras horizontal (longueur ${fmt(b)} m), il soulève une charge, qui exerce sur lui une force verticale F₂. À l’équilibre (poids du levier négligé), que vaut F₂ ? Quelle est l’intensité de l’action du pivot sur le levier ?`, fig: figCoude(a, b),
        fields: [{ l: 'F₂', u: 'N', a: F2, tol: .02 }, { l: 'Action du pivot', u: 'N', a: R, tol: .02 }],
        hint: 'Moments en O : chaque force est perpendiculaire à son bras, le bras de levier est la longueur du bras. Puis la résultante : le pivot équilibre les deux forces.',
        corr: pas([`Moments en O : F₁ × ${fmt(a)} = F₂ × ${fmt(b)}, donc F₂ = ${F1} × ${fmt(a)} / ${fmt(b)} = <b>${fmt(F2)} N</b>.`, `Le pivot compense F₁ (horizontale) et F₂ (verticale) : ses composantes valent ${F1} N et ${fmt(F2)} N, en sens opposés.`, `Intensité : √(${F1}² + ${fmt(F2)}²) = <b>${fmt(R)} N</b>.`], 'un levier transforme une force en une autre, de direction et d’intensité différentes ; le pivot encaisse la somme vectorielle.') };
    } },
    { t: 'Barre, poids et câble', gen() {
      const m = pick([20, 40, 60]), L = pick([2, 3, 4]), th = pick([30, 40, 50, 60]), Pv = m * g, t = Math.tan(rad(th)), T = Pv / (2 * t), RA = Math.hypot(T, Pv), ang = deg(Math.atan2(Pv, T));
      return { text: `Une barre AB de ${L} m et de ${m} kg (G au milieu) est articulée au sol en A et fait ${th}° avec le sol. En B, un câble horizontal la retient. Calculer la tension T du câble, l’intensité de l’action de l’articulation en A et l’angle de cette action avec le sol.`, fig: figBarre(th),
        fields: [{ l: 'T', u: 'N', a: T, tol: .02 }, { l: 'R<sub>A</sub>', u: 'N', a: RA, tol: .02 }, { l: 'Angle de R<sub>A</sub>', u: '°', a: ang, abs: .5 }],
        hint: 'Moments en A : le poids a pour bras de levier (L/2)·cos θ, le câble (horizontal) L·sin θ. Puis résultante : R_A compense T et P.',
        corr: pas([`Poids : ${m} × 9,81 = ${fmt(Pv)} N.`, `Moments en A : T × ${L} sin ${th}° = ${fmt(Pv)} × (${L}/2) cos ${th}°, donc T = ${fmt(Pv)} / (2 tan ${th}°) = <b>${fmt(T)} N</b>.`, `Résultante : R<sub>A</sub> a pour composantes ${fmt(T)} N (horizontale, opposée au câble) et ${fmt(Pv)} N (verticale, vers le haut). R<sub>A</sub> = √(${fmt(T)}² + ${fmt(Pv)}²) = <b>${fmt(RA)} N</b>.`, `Angle avec le sol : arctan(${fmt(Pv)} / ${fmt(T)}) = <b>${fmt(ang)}°</b>. Contrôle : tan = 2 tan ${th}°, R<sub>A</sub> passe bien par le point de concours du poids et du câble.`], 'barre à trois forces : moments à l’articulation pour la force inconnue, résultante pour l’articulation, et le point de concours pour vérifier.') };
    } },
    { t: 'Pédale de frein et circuit hydraulique', gen() {
      const F = pick([150, 200, 300]), a = pick([0.25, 0.3]), b = pick([0.05, 0.06, 0.075]), d1 = pick([19, 22, 25]), d2 = pick([42, 48, 54]);
      const Ft = F * a / b, S1 = Math.PI * sq(d1 / 1000) / 4, p = Ft / S1, S2 = Math.PI * sq(d2 / 1000) / 4, Fe = p * S2;
      return { text: `Le pied appuie avec ${F} N, perpendiculairement à la pédale, à ${fmt(a)} m de son pivot. La tige du maître-cylindre est attachée à ${fmt(b * 1000)} mm du pivot et pousse perpendiculairement à la pédale. Le maître-cylindre a un piston de ${d1} mm ; l’étrier, un piston de ${d2} mm. Calculer l’effort dans la tige, la pression du liquide de frein, puis la force sur le piston de l’étrier.`, fig: figPedale(),
        fields: [{ l: 'Effort dans la tige', u: 'N', a: Ft, tol: .02 }, { l: 'Pression', u: 'bar', a: p / 1e5, tol: .02 }, { l: 'Force sur l’étrier', u: 'N', a: Fe, tol: .02 }],
        hint: 'Moments au pivot de la pédale ; puis p = F/S au maître-cylindre ; la même pression agit sur le piston de l’étrier.',
        corr: pas([`Pédale : moments au pivot, ${F} × ${fmt(a)} = F<sub>t</sub> × ${fmt(b)}, donc F<sub>t</sub> = <b>${fmt(Ft)} N</b>.`, `Pression : p = F<sub>t</sub> / (π × ${fmt(d1 / 1000)}²/4) = ${fmt(Ft)} / ${fmt(S1, 4)} = ${fmt(p)} Pa = <b>${fmt(p / 1e5)} bar</b>.`, `Étrier : F = p × π × ${fmt(d2 / 1000)}²/4 = <b>${fmt(Fe)} N</b>.`, `Gain total : ${fmt(Fe / F)}, soit ${fmt(a / b)} par le levier et ${fmt(S2 / S1)} par le rapport des surfaces.`], 'chaîne d’efforts : levier (rapport des bras), puis hydraulique (rapport des surfaces) ; les gains se multiplient.') };
    } },
  ];
  PP['c3-ch4'] = [
    { t: 'Échelle contre un mur lisse', gen() {
      const m = pick([8, 12, 15]), f = pick([0.3, 0.4, 0.5]), al = pick([55, 60, 65, 70]), Pv = m * g, amin = deg(Math.atan(1 / (2 * f))), T = Pv / (2 * Math.tan(rad(al)));
      return { text: `Une échelle de ${m} kg (G au milieu) est posée sur un sol avec frottement (f = ${fmt(f)}) et appuyée contre un mur lisse (sans frottement). Elle fait α = ${al}° avec le sol. Quelle force de frottement le sol doit-il fournir ? Quel est l’angle α minimal pour qu’elle tienne ? Tient-elle à ${al}° ?`, fig: figEchelle(al),
        fields: [{ l: 'Frottement nécessaire', u: 'N', a: T, tol: .02 }, { l: 'α minimal', u: '°', a: amin, abs: .5 }, ouiNon(`Tient-elle à ${al}° ?`, al >= amin)],
        hint: 'Trois actions : le poids, le mur (horizontal, car lisse), le sol (N vertical et T horizontal). Le sol porte tout le poids : N = P. Moments au pied : N<sub>mur</sub>·L·sin α = P·(L/2)·cos α. Puis T = N<sub>mur</sub> ≤ f·N.',
        corr: pas([`Le mur, lisse, pousse horizontalement. Le sol porte tout le poids : N = ${fmt(Pv)} N.`, `Moments au pied : N<sub>mur</sub> × L sin ${al}° = P × (L/2) cos ${al}°, donc N<sub>mur</sub> = P/(2 tan ${al}°) = ${fmt(T)} N.`, `Résultante horizontale : le frottement du sol équilibre le mur, T = <b>${fmt(T)} N</b>.`, `Il faut T ≤ f·N : P/(2 tan α) ≤ f·P, soit tan α ≥ 1/(2f). α<sub>min</sub> = arctan(1/(2 × ${fmt(f)})) = <b>${fmt(amin)}°</b>.`, `À ${al}° : <b>${al >= amin ? 'oui' : 'non'}</b>, ${al >= amin ? 'elle tient' : 'elle glisse'} (${al}° ${al >= amin ? '≥' : '<'} ${fmt(amin)}°). La masse ne change rien à cette limite.`], 'une échelle glisse si elle est trop inclinée : avec un mur lisse, il faut tan α ≥ 1/(2f).') };
    } },
    { t: 'Embrayage multidisque', gen() {
      const k = pick([2, 3, 4]), n = 2 * k, R = pick([80, 100, 120]), r = R * pick([0.6, 0.7]), F = pick([1500, 2500, 4000]), f = pick([0.1, 0.12, 0.3, 0.35]), Ru = (R + r) / 2, Cm = n * f * F * Ru / 1000;
      return { text: `Un embrayage multidisque comporte ${k} disques menés garnis sur leurs deux faces, intercalés entre ${k + 1} plateaux. Garnitures : r = ${fmt(r)} mm, R = ${R} mm ; coefficient de frottement f = ${fmt(f)}${f < 0.2 ? ' (embrayage à bain d’huile)' : ''} ; effort presseur F = ${F} N. Hypothèse d’usure uniforme. Nombre de faces frottantes ? Rayon équivalent ? Couple transmissible ?`, fig: figGarniture(),
        fields: [{ l: 'Faces frottantes', u: '', a: n, abs: .01 }, { l: 'R<sub>eq</sub>', u: 'mm', a: Ru, tol: .005 }, { l: 'C', u: 'N·m', a: Cm, tol: .02 }],
        hint: 'Chaque disque mené garni des deux côtés frotte sur deux faces. Le même effort presseur F traverse tout l’empilage. Usure uniforme : R_eq = (R + r)/2 ; C = n·f·F·R_eq.',
        corr: pas([`${k} disques garnis des deux côtés : n = 2 × ${k} = <b>${n}</b> faces frottantes.`, `R<sub>eq</sub> = (${R} + ${fmt(r)})/2 = <b>${fmt(Ru)} mm</b>.`, `L’effort presseur traverse tout l’empilage : chaque face reçoit les ${F} N. C = n·f·F·R<sub>eq</sub> = ${n} × ${fmt(f)} × ${F} × ${fmt(Ru / 1000, 4)} = <b>${fmt(Cm)} N·m</b>.`], 'C = n·f·F·R_eq : multiplier les faces multiplie le couple sans augmenter l’effort presseur.') };
    } },
    { t: 'Coulisseau arc-bouté ?', gen() {
      const h = pick([15, 20, 25, 30]), f = pick([0.1, 0.15, 0.2]), xm = h / (2 * f), x = Math.round(xm * pick([0.7, 0.85, 1.2, 1.5])), fmin = h / (2 * x);
      return { text: `Une mâchoire de serre-joint coulisse sur une barre ; son alésage la guide sur h = ${h} mm (f = ${fmt(f)}, diamètre de la barre négligé). L’effort de serrage est parallèle à la barre, à x = ${x} mm de son axe. Distance minimale pour l’arc-boutement ? La mâchoire est-elle arc-boutée ? Quel coefficient de frottement minimal faudrait-il pour qu’elle le soit à ${x} mm ?`, fig: figCoulisseau(),
        fields: [{ l: 'x<sub>min</sub>', u: 'mm', a: xm, tol: .01 }, ouiNon('Arc-boutée ?', x >= xm), { l: 'f<sub>min</sub>', u: '', a: fmin, tol: .02 }],
        hint: 'La mâchoire bascule et touche la barre en deux arêtes, distantes de h, de part et d’autre de la barre. Moments : F·x = N·h. Blocage si F ≤ 2·f·N.',
        corr: pas(['La mâchoire bascule : deux contacts, avec des normales opposées N, et au plus f·N de frottement à chacun.', 'Moments : F·x = N·h. Le frottement total peut retenir 2f·N = 2f·F·x/h.', `Arc-boutement si F ≤ 2f·F·x/h, soit x ≥ h/(2f) = ${h}/(2 × ${fmt(f)}) = <b>${fmt(xm)} mm</b>. La force F s’élimine.`, `Ici x = ${x} mm : ${x >= xm ? '<b>oui</b>, arc-boutée : elle tient quel que soit l’effort' : '<b>non</b> : elle recule sous l’effort'}.`, `Pour arc-bouter à ${x} mm : f ≥ h/(2x) = <b>${fmt(fmin)}</b>.`], 'condition d’arc-boutement indépendante de l’effort : x ≥ h/(2f).') };
    } },
    { t: 'Vis et écrou : couple de manœuvre, irréversibilité', gen() {
      const m = pick([500, 1000, 1500]), dm = pick([16, 20, 24]), p = pick([3, 4, 5]), f = pick([0.08, 0.1, 0.15]), F = m * g, al = Math.atan(p / (Math.PI * dm)), ph = Math.atan(f), Cpl = F * dm / 2000 * Math.tan(al + ph);
      return { text: `Un cric à vis (filet carré) soulève ${m} kg. Vis de diamètre moyen ${dm} mm et de pas ${p} mm, f = ${fmt(f)}. Calculer l’angle d’hélice α, le couple à exercer pour monter la charge (frottement de la tête de vis négligé), et dire si le système est irréversible (la charge ne peut pas faire tourner la vis toute seule).`, fig: figHelice(),
        fields: [{ l: 'α', u: '°', a: deg(al), abs: .05 }, { l: 'C montée', u: 'N·m', a: Cpl, tol: .02 }, ouiNon('Irréversible ?', al <= ph)],
        hint: 'tan α = pas / (π·d_m). En déroulant le filet, la vis devient un plan incliné d’angle α : monter la charge revient à pousser un bloc sur cette pente, avec frottement. C = F·(d_m/2)·tan(α + φ). Irréversible si α ≤ φ.',
        corr: pas([`tan α = ${p} / (π × ${dm}) = ${fmt(Math.tan(al))}, donc α = <b>${fmt(deg(al))}°</b>. Et φ = arctan ${fmt(f)} = ${fmt(deg(ph))}°.`, `On déroule un tour de filet : une pente d’angle α. Pour y faire monter la charge de ${fmt(F)} N, il faut un effort tangentiel F·tan(α + φ) au rayon moyen.`, `C = ${fmt(F)} × ${fmt(dm / 2000)} × tan(${fmt(deg(al))}° + ${fmt(deg(ph))}°) = <b>${fmt(Cpl)} N·m</b>.`, al <= ph ? 'α ≤ φ : <b>oui</b>, irréversible. Laissée seule, la charge ne fait pas tourner la vis : c’est l’arc-boutement d’une liaison hélicoïdale, voulu pour un cric.' : 'α > φ : <b>non</b>, réversible. Laissée seule, la charge ferait redescendre la vis : il faut un frein.'], 'une liaison hélicoïdale avec frottement est irréversible si α ≤ φ ; son rendement est alors inférieur à 50 %.') };
    } },
    { t: 'Roue motrice contre un trottoir', gen() {
      const R = pick([250, 300, 350]), h = pick([20, 40, 60, 80]), f = pick([0.5, 0.7, 0.9]), Pr = pick([1000, 1500, 2000]);
      const cb = (R - h) / R, be = Math.acos(cb), d = Math.sqrt(R * R - sq(R - h)), Cpl = Pr * d / 1000, ph = Math.atan(f), hl = R * (1 - Math.cos(ph));
      return { text: `Une roue motrice de rayon ${R} mm arrive contre un trottoir de ${h} mm. Elle vient de quitter le sol et ne touche plus que l’arête K du trottoir. Le châssis n’exerce sur son axe O qu’une charge verticale de ${Pr} N, plus le couple moteur. Calculer l’angle β entre la verticale et la droite (KO), le couple moteur nécessaire, puis la hauteur maximale de trottoir franchissable sans patiner (f = ${fmt(f)}).`, fig: figTrottoir(R, h),
        fields: [{ l: 'β', u: '°', a: deg(be), abs: .5 }, { l: 'Couple moteur', u: 'N·m', a: Cpl, tol: .02 }, { l: 'h<sub>lim</sub>', u: 'mm', a: hl, tol: .02 }],
        hint: 'cos β = (R − h)/R. Somme des forces : l’action du trottoir en K équilibre seule la charge, elle est donc verticale. Moments en O : couple = charge × distance horizontale de K à O. Pas de glissement tant que l’action reste dans le cône : β ≤ φ.',
        corr: pas([`cos β = (${R} − ${h})/${R} = ${fmt(cb)}, donc β = <b>${fmt(deg(be))}°</b>.`, `Somme des forces sur la roue : le trottoir doit équilibrer seul la charge verticale. Son action en K est donc verticale, de ${Pr} N.`, `Moments en O : K est à d = √(R² − (R − h)²) = ${fmt(d)} mm de O horizontalement. Couple moteur : ${Pr} × ${fmt(d / 1000)} = <b>${fmt(Cpl)} N·m</b>.`, `La normale en K est la droite (KO), inclinée de β sur la verticale : l’action verticale fait donc l’angle β avec la normale. Pas de glissement tant que β ≤ φ = arctan ${fmt(f)} = ${fmt(deg(ph))}°.`, `À la limite, cos β = cos φ : h<sub>lim</sub> = R(1 − cos φ) = ${R} × (1 − ${fmt(Math.cos(ph))}) = <b>${fmt(hl)} mm</b>. ${h <= hl ? `Ici ${h} mm ≤ ${fmt(hl)} mm : la roue monte.` : `Ici ${h} mm > ${fmt(hl)} mm : la roue patine.`}`], 'une roue motrice seule franchit au plus h = R(1 − cos φ) : l’action du trottoir doit rester dans le cône de frottement.') };
    } },
  ];

  /* =================== Étape 4 · LES CHAÎNES (niveau agrégation : une étude complète, sans aide) =================== */
  CH.c3 = [
    { t: 'Bras de levage et vérin : du schéma à la pression', gen() {
      let th, Lb, c, D, m, Dp, pd, u, den, n = 0;
      do {
        th = pick([0, 15, 30]); Lb = pick([1.5, 2, 2.5]); c = Lb * pick([0.3, 0.4]); D = [pick([0.2, 0.3]), -pick([0.4, 0.5, 0.6])]; m = pick([150, 250, 400]); Dp = pick([50, 63, 80]); pd = pick([100, 160]);
        const r0 = rad(th), cx0 = c * Math.cos(r0), cy0 = c * Math.sin(r0), dx = cx0 - D[0], dy = cy0 - D[1], l = Math.hypot(dx, dy);
        u = [dx / l, dy / l]; den = cx0 * u[1] - cy0 * u[0]; n++;
      } while (den < 0.1 && n < 50);
      const r = rad(th), Pv = m * g, Cx = c * Math.cos(r), Cy = c * Math.sin(r), F = Pv * Lb * Math.cos(r) / den;
      const XO = -F * u[0], YO = Pv - F * u[1], RO = Math.hypot(XO, YO), S = Math.PI * sq(Dp / 1000) / 4, p = F / S / 1e5, delta = deg(Math.atan2(u[1], u[0])), mmax = m * pd / p;
      return { text: `Un bras OB de ${fmt(Lb)} m, articulé en O sur le bâti, fait ${th}° avec l’horizontale et porte une charge de ${m} kg en B (poids du bras négligé). Un vérin, articulé sur le bâti en D (${fmt(D[0])} ; ${fmt(D[1])}) m et sur le bras en C, à ${fmt(c)} m de O, le soutient. Repère : O origine, x horizontal, y vertical vers le haut. Piston du vérin : ${Dp} mm ; pression disponible : ${pd} bar.<br>Q1. Angle de la droite (DC) avec l’horizontale. Q2. Effort du vérin. Q3. Intensité de l’action du bâti sur le bras en O. Q4. Pression nécessaire. Q5. La pression disponible suffit-elle ? Q6. Masse maximale soulevable dans cette position avec la pression disponible.`, fig: figBrasVerin(th, Lb, c, D),
        fields: [{ l: 'Q1 · angle de (DC)', u: '°', a: delta, abs: .5 }, { l: 'Q2 · F vérin', u: 'N', a: F, tol: .02 }, { l: 'Q3 · R<sub>O</sub>', u: 'N', a: RO, tol: .03 }, { l: 'Q4 · p', u: 'bar', a: p, tol: .03 }, ouiNon('Q5 · Pression suffisante ?', p <= pd), { l: 'Q6 · m<sub>max</sub>', u: 'kg', a: mmax, tol: .03 }],
        corr: pas([
          `<b>Q1 · le vérin est à deux forces.</b> Articulé à ses deux bouts, poids négligé : son action est portée par (DC). C = (${fmt(Cx)} ; ${fmt(Cy)}) m, donc DC = (${fmt(Cx - D[0])} ; ${fmt(Cy - D[1])}) m : angle arctan(${fmt(Cy - D[1])} / ${fmt(Cx - D[0])}) = <b>${fmt(delta)}°</b>.`,
          `<b>Q2 · moments en O</b>, où passent les deux inconnues de l’articulation. Le vérin pousse en C selon u = (${fmt(u[0])} ; ${fmt(u[1])}) : son moment vaut F·(x<sub>C</sub>·u<sub>y</sub> − y<sub>C</sub>·u<sub>x</sub>) = F × ${fmt(den)} m. La charge : −${fmt(Pv)} × ${fmt(Lb * Math.cos(r))} m. D’où F = ${fmt(Pv * Lb * Math.cos(r))} / ${fmt(den)} = <b>${fmt(F)} N</b>, ${fmt(F / Pv)} fois la charge : le vérin travaille près de l’articulation.`,
          `<b>Q3 · résultante.</b> X<sub>O</sub> = −F·u<sub>x</sub> = ${fmt(XO)} N ; Y<sub>O</sub> = P − F·u<sub>y</sub> = ${fmt(YO)} N. R<sub>O</sub> = <b>${fmt(RO)} N</b>.`,
          `<b>Q4 · pression.</b> S = π × ${fmt(Dp / 1000)}²/4 = ${fmt(S, 4)} m² ; p = F/S = <b>${fmt(p)} bar</b>.`,
          `<b>Q5 · verdict.</b> <b>${p <= pd ? 'Oui' : 'Non'}</b> : ${fmt(p)} bar ${p <= pd ? '≤' : '>'} ${pd} bar.`,
          `<b>Q6 · masse maximale.</b> Tout est proportionnel à la charge : m<sub>max</sub> = ${m} × ${pd} / ${fmt(p)} = <b>${fmt(mmax)} kg</b>, dans cette position seulement : quand le bras change d’angle, le calcul est à refaire.`],
          'étude statique type concours : repérer les solides à deux forces, écrire les moments à l’articulation inconnue, conclure par la résultante, puis passer à l’actionneur.') };
    } },
    { t: 'Véhicule à propulsion face à un trottoir', gen() {
      const m = pick([300, 500, 800]), R = pick([0.25, 0.3]), e = pick([1.6, 1.8, 2]), a = e * pick([0.4, 0.5, 0.6]), f = pick([0.5, 0.6, 0.7, 0.8]), h = pick([0.03, 0.05, 0.08, 0.1]), Pv = m * g;
      const be = Math.acos((R - h) / R), yJ = R + (e - a) / Math.tan(be), ga = Math.atan(a / yJ), Ff = Pv * Math.sin(ga) / Math.sin(be + ga), tbl = (e - a) / (a / f - R), hl = R * (1 - 1 / Math.sqrt(1 + tbl * tbl));
      return { text: `Un véhicule de ${m} kg a des roues arrière motrices et des roues avant libres (sans couple, pivots parfaits). Empattement ${fmt(e)} m ; centre de gravité G à ${fmt(a)} m en avant de l’axe arrière ; rayon des roues ${fmt(R * 1000)} mm ; adhérence des roues arrière f = ${fmt(f)}. Les roues avant arrivent contre un trottoir de ${fmt(h * 1000)} mm et viennent de quitter le sol : elles ne touchent plus que l’arête K. Étude plane et quasi statique ; origine au contact I des roues arrière avec le sol, x vers l’avant, y vers le haut.<br>Q1. Isoler une roue avant : angle β entre la verticale et la droite d’action de l’action du trottoir. Q2. Isoler le véhicule : hauteur y<sub>J</sub> du point J où se coupent les droites d’action du poids et de l’action du trottoir. Q3. Angle γ entre la verticale et l’action du sol sur les roues arrière. Q4. Les roues arrière patinent-elles ? Q5. Intensité de l’action du trottoir. Q6. Hauteur maximale de trottoir franchissable.`, fig: figVehicule(),
        fields: [{ l: 'Q1 · β', u: '°', a: deg(be), abs: .5 }, { l: 'Q2 · y<sub>J</sub>', u: 'm', a: yJ, tol: .02 }, { l: 'Q3 · γ', u: '°', a: deg(ga), abs: .5 }, ouiNon('Q4 · Patinage ?', Math.tan(ga) > f), { l: 'Q5 · Action du trottoir', u: 'N', a: Ff, tol: .03 }, { l: 'Q6 · h<sub>lim</sub>', u: 'mm', a: hl * 1000, tol: .03 }],
        corr: pas([
          `<b>Q1 · la roue avant est à deux forces</b> : l’action du trottoir en K et celle de son pivot en O. Elles sont opposées, portées par (KO). cos β = (R − h)/R = ${fmt((R - h) / R)}, β = <b>${fmt(deg(be))}°</b>. L’action pousse la roue vers l’arrière et vers le haut.`,
          `<b>Q2 · trois forces sur le véhicule</b> : le poids (vertical, en x = ${fmt(a)} m), l’action du trottoir (droite passant par le centre de la roue avant, (${fmt(e)} ; ${fmt(R)}), inclinée de β sur la verticale), l’action du sol en I. Le poids et le trottoir se coupent en J : y<sub>J</sub> = R + (e − a)/tan β = ${fmt(R)} + ${fmt(e - a)}/${fmt(Math.tan(be))} = <b>${fmt(yJ)} m</b>.`,
          `<b>Q3 · concours.</b> L’action en I passe par J : tan γ = ${fmt(a)}/${fmt(yJ)} = ${fmt(a / yJ)}, γ = <b>${fmt(deg(ga))}°</b>.`,
          `<b>Q4 · adhérence.</b> Pas de patinage si tan γ ≤ f : ${fmt(a / yJ)} ${a / yJ > f ? '>' : '≤'} ${fmt(f)}. <b>${a / yJ > f ? 'Oui, elles patinent' : 'Non, elles ne patinent pas'}</b>.`,
          `<b>Q5 · triangle des forces.</b> Le poids (${fmt(Pv)} N) se partage entre les deux autres actions : F<sub>K</sub> = P·sin γ / sin(β + γ) = <b>${fmt(Ff)} N</b>.`,
          `<b>Q6 · limite.</b> À la limite, tan γ = f, donc y<sub>J</sub> = a/f, et tan β = (e − a)/(a/f − R) = ${fmt(tbl)}. Puis h = R(1 − cos β) = <b>${fmt(hl * 1000)} mm</b>. Pour franchir plus haut : reculer le centre de gravité (a plus petit, plus de poids sur les roues motrices), augmenter f, ou motoriser les roues avant.`],
          'solide à trois forces : deux directions connues donnent la troisième par leur point de concours ; le cône de frottement tranche ensuite.') };
    } },
    { t: 'Embrayage multidisque : de l’effort presseur aux ressorts', gen() {
      const Cm = pick([150, 250, 400]), s = pick([1.2, 1.5]), k = pick([2, 3, 4]), n = 2 * k, R = pick([90, 110, 130]), r = Math.round(R * pick([0.6, 0.7])), f = pick([0.3, 0.35, 0.4]), z = pick([6, 9, 12]), kr = pick([40, 60, 80]), pa = pick([0.15, 0.2, 0.3]);
      const Ru = (R + r) / 2, F = s * Cm / (n * f * Ru / 1000), pm = F / (2 * Math.PI * r * (R - r)), x = F / (z * kr);
      return { text: `On dimensionne un embrayage multidisque à sec pour un moteur de ${Cm} N·m, avec un coefficient de sécurité de ${fmt(s)}. Il a ${k} disques menés garnis sur leurs deux faces ; garnitures r = ${r} mm, R = ${R} mm, f = ${fmt(f)} ; usure uniforme ; pression admissible ${fmt(pa)} MPa. L’effort presseur est donné par ${z} ressorts identiques de raideur ${kr} N/mm.<br>Q1. Nombre de faces frottantes. Q2. Rayon équivalent. Q3. Effort presseur nécessaire. Q4. Pression maximale sur les garnitures (en usure uniforme, elle est au rayon r). Q5. Est-elle admissible ? Q6. Écrasement de chaque ressort.`, fig: figGarniture(),
        fields: [{ l: 'Q1 · n', u: '', a: n, abs: .01 }, { l: 'Q2 · R<sub>eq</sub>', u: 'mm', a: Ru, tol: .005 }, { l: 'Q3 · F', u: 'N', a: F, tol: .02 }, { l: 'Q4 · p<sub>max</sub>', u: 'MPa', a: pm, tol: .03 }, ouiNon('Q5 · Admissible ?', pm <= pa), { l: 'Q6 · Écrasement', u: 'mm', a: x, tol: .03 }],
        corr: pas([
          `<b>Q1.</b> ${k} disques garnis des deux côtés : n = <b>${n}</b> faces.`,
          `<b>Q2.</b> Usure uniforme : R<sub>eq</sub> = (R + r)/2 = <b>${fmt(Ru)} mm</b>.`,
          `<b>Q3.</b> Couple à transmettre : ${fmt(s)} × ${Cm} = ${fmt(s * Cm)} N·m. C = n·f·F·R<sub>eq</sub>, donc F = ${fmt(s * Cm)} / (${n} × ${fmt(f)} × ${fmt(Ru / 1000, 4)}) = <b>${fmt(F)} N</b>.`,
          `<b>Q4.</b> Usure uniforme : p·ρ = constante, p = K/ρ. F = ∫ p·2πρ dρ = 2πK(R − r), donc K = F/(2π(R − r)) et p<sub>max</sub> = K/r = F/(2π·r·(R − r)) = ${fmt(F)} / (2π × ${r} × ${R - r}) = <b>${fmt(pm)} MPa</b> (N/mm²).`,
          `<b>Q5.</b> <b>${pm <= pa ? 'Oui' : 'Non'}</b> : ${fmt(pm)} MPa ${pm <= pa ? '≤' : '>'} ${fmt(pa)} MPa${pm <= pa ? '' : ' : il faut des garnitures plus larges, ou plus de disques pour baisser l’effort presseur'}.`,
          `<b>Q6.</b> Chaque ressort fournit ${fmt(F)}/${z} = ${fmt(F / z)} N : écrasement ${fmt(F / z)}/${kr} = <b>${fmt(x)} mm</b>.`],
          'dimensionner un embrayage : couple de calcul → effort presseur (C = n·f·F·R_eq) → pression maximale à vérifier → ressorts.') };
    } },
    { t: 'Cric à vis : couple, rendement, sécurité', gen() {
      const m = pick([500, 1000, 1500]), dm = pick([16, 20, 24]), p = pick([3, 4, 5]), f = pick([0.08, 0.1, 0.15]), l = pick([0.25, 0.3, 0.4]), F = m * g;
      const al = Math.atan(p / (Math.PI * dm)), ph = Math.atan(f), Cpl = F * dm / 2000 * Math.tan(al + ph), eta = Math.tan(al) / Math.tan(al + ph), Fm = Cpl / l;
      return { text: `Un cric à vis à filet carré soulève une charge de ${m} kg. Vis : diamètre moyen ${dm} mm, pas ${p} mm, f = ${fmt(f)} (frottement de la tête négligé). La manivelle a un bras de ${fmt(l)} m.<br>Q1. Angle d’hélice α. Q2. Angle de frottement φ. Q3. Le cric est-il irréversible ? Q4. Couple de montée. Q5. Rendement. Q6. Effort à la manivelle.`, fig: figHelice(),
        fields: [{ l: 'Q1 · α', u: '°', a: deg(al), abs: .05 }, { l: 'Q2 · φ', u: '°', a: deg(ph), abs: .05 }, ouiNon('Q3 · Irréversible ?', al <= ph), { l: 'Q4 · C', u: 'N·m', a: Cpl, tol: .02 }, { l: 'Q5 · η', u: '%', a: 100 * eta, tol: .02 }, { l: 'Q6 · Effort', u: 'N', a: Fm, tol: .02 }],
        corr: pas([
          `<b>Q1.</b> tan α = pas/(π·d<sub>m</sub>) = ${p}/(π × ${dm}) = ${fmt(Math.tan(al))} : α = <b>${fmt(deg(al))}°</b>.`,
          `<b>Q2.</b> φ = arctan f = <b>${fmt(deg(ph))}°</b>.`,
          `<b>Q3.</b> ${al <= ph ? 'α ≤ φ : <b>oui</b>, irréversible : la charge ne peut pas faire tourner la vis, le cric tient tout seul.' : 'α > φ : <b>non</b>, réversible : la charge ferait redescendre la vis ; il faudrait un cliquet ou un frein.'}`,
          `<b>Q4.</b> Un tour de filet déroulé est une pente d’angle α ; la charge y monte avec frottement : effort tangentiel F·tan(α + φ) au rayon d<sub>m</sub>/2. C = ${fmt(F)} × ${fmt(dm / 2000)} × tan ${fmt(deg(al + ph))}° = <b>${fmt(Cpl)} N·m</b>.`,
          `<b>Q5.</b> Sans frottement, il suffirait de F·(d<sub>m</sub>/2)·tan α. η = tan α / tan(α + φ) = <b>${fmt(100 * eta)} %</b>${al <= ph ? ', moins de 50 % : c’est le prix de l’irréversibilité' : ''}.`,
          `<b>Q6.</b> Effort = C / bras = ${fmt(Cpl)} / ${fmt(l)} = <b>${fmt(Fm)} N</b>.`],
          'liaison hélicoïdale avec frottement : un plan incliné enroulé ; irréversible si α ≤ φ, et alors η < 50 %.') };
    } },
  ];

  /* =================== Les quatre étapes du cycle 3 =================== */
  // id : clé des notes dans st.prepa.e (ne pas la changer) ; blocs : [réservoir, niveau, nombre de générateurs tirés]
  ET.CYCLES[3] = [
    { id: 'bases', t: 'Les bases', niv: 'niveau lycée', aide: 'Rappel', d: 'une seule idée par question, le rappel du cours sous la main : degrés de liberté, classes d’équivalence, poids, moment d’une force, pression, ressort, levier, actions réciproques, frottement', blocs: [['c3-ch1', 0, 2], ['c3-ch2', 0, 2], ['c3-ch3', 0, 2], ['c3-ch4', 0, 2]] },
    { id: 'briques', t: 'Les briques', niv: 'niveau BTS', aide: 'Rappel', d: 'reconnaître, lire, nommer : liaisons et torseurs transmissibles, graphe, changement de base, moment dans le plan, couple, centre de gravité, choix des équations, deux et trois forces, cône de frottement', blocs: [['c3-ch1', 1, 2], ['c3-ch2', 1, 2], ['c3-ch3', 1, 2], ['c3-ch4', 1, 2]] },
    { id: 'calculs', t: 'Les calculs', niv: 'du BTS à l’agrégation', aide: 'Indice', d: 'appliquer le cours : liaisons équivalentes et hyperstatisme, torseurs et charges réparties, PFS complet, échelle, embrayage, arc-boutement, vis irréversible, trottoir', blocs: [['c3-ch1', 2, 1], ['c3-ch2', 2, 2], ['c3-ch3', 2, 2], ['c3-ch4', 2, 2]] },
    { id: 'chaines', t: 'Les chaînes', niv: 'niveau agrégation', d: 'deux études complètes, comme au concours, sans aide : isoler, résoudre, puis conclure sur l’actionneur ou sur l’adhérence', blocs: [['c3', 3, 2]] },
  ];
  Object.assign(N, NN); Object.assign(B, BB); Object.assign(P, PP);

  /* =================== Les gestes des huit TD (agreg/prepa-cibles.js) =================== */
  // [réservoir, niveau (0 bases, 1 briques, 2 calculs, 3 chaîne), rang, [questions du TD préparées]]
  const CI = window.PREPA_CIBLES;
  CI.seances = Object.assign({}, CI.seances, { 3: '2026-12-09' });
  Object.assign(CI, {
    'c3-td1': { apres: 'c3-ch2', min: 60, but: 'modéliser une action mécanique : couple de forces, torseur équivalent à deux forces et point où il devient un glisseur, charge répartie sur une poutre, centre de gravité d’une pièce percée, torseur de la pesanteur',
      g: [['c3-ch2', 0, 1, ['Q1']], ['c3-ch2', 1, 2, ['Q1']], ['c3-ch2', 1, 1, ['Q2']], ['c3-ch2', 2, 0, ['Q2', 'Q3']], ['c3-ch2', 1, 3, ['Q4', 'Q5']], ['c3-ch2', 2, 1, ['Q4', 'Q5', 'Q6']], ['c3-ch2', 1, 4, ['Q7']], ['c3-ch2', 2, 2, ['Q7', 'Q8']]] },
    'c3-td2': { apres: 'c3-ch3', min: 60, but: 'graphe des liaisons et inconnues, choix de l’isolement et des équations, efforts dans un mécanisme plan, actions réciproques, torseur transmissible d’une liaison',
      g: [['c3-ch1', 0, 1, ['Q1']], ['c3-ch1', 1, 2, ['Q1']], ['c3-ch3', 1, 1, ['Q2', 'Q5']], ['c3-ch3', 1, 0, ['Q3', 'Q4']], ['c3-ch3', 1, 2, ['Q3', 'Q6']], ['c3-ch3', 2, 0, ['Q6']], ['c3-ch3', 0, 1, ['Q7']], ['c3-ch1', 1, 1, ['Q7']]] },
    'c3-td3': { apres: 'c3-ch3', min: 90, but: 'figures de changement de base, graphe des actions, solide à deux forces, isolement d’un ensemble, torseurs écrits dans la bonne base, PFS en un point, pression dans un vérin',
      g: [['c3-ch2', 1, 0, ['Q1']], ['c3-ch1', 1, 2, ['Q2']], ['c3-ch3', 1, 2, ['Q3', 'Q4']], ['c3-ch3', 0, 1, ['Q4']], ['c3-ch3', 1, 1, ['Q5']], ['c3-ch2', 1, 1, ['Q6', 'Q7']], ['c3-ch3', 2, 0, ['Q7']], ['c3-ch2', 2, 3, ['Q7', 'Q8']], ['c3', 3, 0, ['Q7', 'Q8']]] },
    'c3-td4': { apres: 'c3-ch3', min: 90, but: 'effort d’un ressort, figures de changement de base, graphe de structure et inconnues dans le plan, stratégie d’isolement, PFS et choix des équations, effort d’actionnement selon la position',
      g: [['c3-ch2', 0, 3, ['Q1']], ['c3-ch2', 1, 0, ['Q2']], ['c3-ch1', 1, 2, ['Q3']], ['c3-ch1', 0, 1, ['Q4']], ['c3-ch3', 1, 1, ['Q5']], ['c3-ch3', 1, 2, ['Q6']], ['c3-ch3', 1, 0, ['Q7', 'Q8']], ['c3-ch3', 2, 1, ['Q7', 'Q8']], ['c3-ch3', 2, 0, ['Q9', 'Q10']]] },
    'c3-td5': { apres: 'c3-ch3', min: 60, but: 'graphe des liaisons, figures de changement de base, torseurs de toutes les actions, stratégie d’isolement et de projection, couple moteur, liaison qui reprend un effort donné',
      g: [['c3-ch1', 1, 2, ['Q1']], ['c3-ch2', 1, 0, ['Q2']], ['c3-ch1', 1, 1, ['Q3', 'Q6']], ['c3-ch2', 1, 1, ['Q3']], ['c3-ch3', 1, 0, ['Q4']], ['c3-ch2', 0, 1, ['Q5']], ['c3-ch3', 2, 1, ['Q5']], ['c3-ch1', 2, 0, ['Q6']]] },
    'c3-td6': { apres: 'c3-ch4', min: 90, but: 'roue libre à deux forces, véhicule à trois forces et point de concours, limite d’adhérence des roues motrices, hauteur de trottoir franchissable selon les roues motrices',
      g: [['c3-ch3', 1, 2, ['Q1']], ['c3-ch3', 1, 3, ['Q2']], ['c3-ch3', 2, 2, ['Q2']], ['c3-ch4', 0, 1, ['Q3']], ['c3-ch4', 1, 2, ['Q3']], ['c3', 3, 1, ['Q2', 'Q3', 'Q4']], ['c3-ch4', 2, 4, ['Q5', 'Q6', 'Q7', 'Q8']]] },
    'c3-td7': { apres: 'c3-ch4', min: 45, but: 'couple transmissible par frottement sur une couronne : rayon équivalent, nombre de faces frottantes, couple de l’embrayage',
      g: [['c3-ch4', 0, 2, ['Q1']], ['c3-ch4', 1, 3, ['Q1']], ['c3-ch4', 2, 1, ['Q1', 'Q2']], ['c3', 3, 2, ['Q2']]] },
    'c3-td8': { apres: 'c3-ch4', min: 60, but: 'bilan des actions extérieures, résolution analytique, sens de la vitesse de glissement, frottement dans le PFS, condition géométrique d’engagement',
      g: [['c3-ch3', 1, 1, ['Q1']], ['c3-ch3', 1, 0, ['Q2']], ['c3-ch4', 1, 0, ['Q3']], ['c3-ch4', 1, 2, ['Q4']], ['c3-ch4', 2, 3, ['Q4', 'Q5']], ['c3-ch4', 2, 2, ['Q5']]] },
  });
})();
