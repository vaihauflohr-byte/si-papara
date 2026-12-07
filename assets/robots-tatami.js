/* SI Papara — page Robots : « Simuler sur le tatami ».
   Le programme de l'élève (main.ts, tel que MakeCode le garde à chaque changement) tourne ici, dans la page, sur un
   tatami de mini-sumo dessiné, avec un adversaire à pousser dehors.

   Comment le programme tourne : TypeScript (chargé à la demande depuis jsDelivr, gardé ensuite par le navigateur) le
   traduit en JavaScript ; chaque fonction devient « async » et chaque appel « await », et chaque boucle cède la main un
   instant : « pause », « toujours », « lorsque le bouton A est pressé » marchent comme sur la micro:bit, sans bloquer la
   page. Les blocs (basic, input, led, music…) sont refaits ici ; ceux qui n'ont pas de sens sans robot (radio, broches,
   série) ne font rien ; un bloc inconnu arrête le programme avec un message.

   Le monde, en cm : origine au centre du tatami, x vers la droite, y vers le bas ; un robot regarde dans la direction
   « angle » (0 : vers la droite ; l'angle croît dans le sens des aiguilles d'une montre). Repère du robot : x vers
   l'avant, y vers sa droite. Deux roues : v = (vg + vd) / 2, rotation = (vg − vd) / voie. Le Mecanum (quatre roues Mecanum)
   glisse aussi vers sa droite à la vitesse vl : (avant gauche − arrière gauche − avant droite + arrière droite) / 4, un peu
   moins vite (× 0,8 : les galets des roues glissent).
   Tatami : 77 cm de diamètre, bord blanc de 2,5 cm (règlement mini-sumo). Capteurs de sol : noir dans le tatami, blanc
   sur le bord et dehors. Ultrason : 5 rayons dans un cône de ± 12°, 400 cm si rien. Capteurs d'obstacle (Keyestudio) :
   8 cm devant chaque capteur. Chocs : deux rectangles (axes séparateurs), écartés à parts égales (même poids : celui qui
   roule pousse l'autre à mi-vitesse), avec du frottement (poussé de biais, l'adversaire suit au lieu de glisser).
   Un robot est sorti quand son centre quitte le tatami : le combat s'arrête. L'adversaire part comme au sumo : 5 s après
   le premier appui sur A (ou dès que ton robot roule).

   window.SIP_TATAMI = { ouvrir({ robot, code, quand }), fermer(), ouvert(), etat(), chargerTS() } ; window.SIP_TATAMI_COEUR (le monde
   et l'exécution sans la page, pour les essais : outils/robots/tester-tatami.js). */
(function () {
  "use strict";
  // TypeScript (traduit le programme) : la version réduite d'abord, l'entière si elle ne vient pas
  const URLS_TS = ["https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.min.js", "https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js"];

  // ---------- L'écran de la micro:bit : icônes, flèches, police (tirées de pxt-microbit : 25 bits, ligne par ligne) ----------
  const MB = {"icones":{"Heart":11533764,"SmallHeart":342144,"Happy":328238,"Sad":328145,"Confused":328021,"Angry":18154485,"Asleep":885184,"Surprised":10490180,"Silly":17857635,"Fabulous":33390926,"Meh":28313736,"Yes":35464,"No":18157905,"Triangle":142304,"LeftTriangle":17584735,"Chessboard":11184810,"Diamond":4539716,"SmallDiamond":141440,"Square":33080895,"SmallSquare":469440,"Scissors":27071321,"TShirt":29342158,"Rollerskate":3276778,"Duck":13516224,"House":4685258,"Tortoise":490816,"Butterfly":29332475,"StickFigure":5214545,"Ghost":15400949,"Sword":4329924,"Giraffe":25436618,"Skull":15400398,"Umbrella":15700636,"Snake":26061248,"Rabbit":21658462,"Cow":18415044,"QuarterNote":4330396,"EighthNote":4396956,"EigthNote":4396956,"Pitchfork":22740100,"Target":4681156},"fleches":{"North":4674692,"NorthEast":7443728,"East":4291652,"SouthEast":17044583,"South":4347332,"SouthWest":1135388,"West":4488452,"NorthWest":30167105},"police":[0,8658952,10813440,11512810,15514222,26808627,13185613,8650752,4464900,8523912,332096,145536,136,14336,256,1118480,13191756,4591758,29438494,31527500,6638562,33060926,2243118,32575760,15252014,15251592,262400,131208,2236546,459200,8521864,15243268,15259244,13204050,29979228,15221262,29968988,32010782,32010768,15224366,19495506,29630748,32574028,19554962,17318430,18732593,18667121,13191756,29979152,13191558,29979217,15216732,32641156,19483212,18400580,18405233,19477074,18157700,31597086,14950670,17043521,14747726,4521984,31,8519680,477775,17330780,475662,2177614,13201934,6582536,15284300,17330770,8397064,2099276,17457810,8659206,906801,936530,412236,936848,477634,475664,204952,8665351,608847,574788,575163,602514,567448,987422,6434950,8659208,25440536,12384]};
  const ORDRE_FLECHES = ["North", "NorthEast", "East", "SouthEast", "South", "SouthWest", "West", "NorthWest"];
  // un motif (25 bits) → tableau de 25 cases (255 allumée, 0 éteinte)
  const motif = (n) => Array.from({ length: 25 }, (_, i) => ((n >> (24 - i)) & 1 ? 255 : 0));

  // ---------- Le monde ----------
  const TATAMI = { R: 38.5, bord: 2.5 };
  const MODELES = {
    keyestudio: {
      nom: "Keyestudio", long: 11, larg: 9.4, voie: 8.4, vmax: 30, rayon: 5.6,
      sol: [[4.6, -1.0], [4.6, 1.0]],            // capteurs de sol gauche, droite : [vers l'avant, vers la droite]
      us: [5.4, 0],                               // ultrason
      ir: [[5.2, -3.2], [5.2, 3.2]],              // capteurs d'obstacle gauche (P2), droite (P11)
      phares: [[5.0, -3.9], [5.0, 3.9]],
      corps: "#1f252c", dessus: "#2f6fd6"
    },
    maqueen: {
      nom: "Maqueen", long: 9.2, larg: 8.2, voie: 7.2, vmax: 30, rayon: 4.9,
      sol: [[3.7, -0.9], [3.7, 0.9]], us: [4.6, 0], ir: null,
      phares: [[4.0, -2.7], [4.0, 2.7]],
      corps: "#2b3038", dessus: "#3a3f47"
    },
    // le mBot : plus grand, et sa carte mCore à la place de la micro:bit (ses deux lumières sont les phares)
    mbot: {
      nom: "mBot", long: 15, larg: 13, voie: 11.4, vmax: 40, rayon: 8,
      sol: [[6.2, -0.8], [6.2, 0.8]], us: [7.3, 0], ir: null,
      phares: [[2.6, -2.2], [2.6, 2.2]],
      corps: "#1f6fd1", dessus: "#1d5fb8", carte: "mcore"
    },
    // le Mecanum (KS4034, 18,1 × 13,4 cm) : quatre roues Mecanum (il glisse aussi sur le côté), trois capteurs de sol
    // (gauche, droite, milieu), ses deux phares changent de couleur tout seuls
    mecanum: {
      nom: "Mecanum", long: 18.1, larg: 13.4, voie: 10.8, vmax: 45, rayon: 9.5,
      sol: [[6.9, -1.6], [6.9, 1.6], [6.9, 0]], us: [8.4, 0], ir: null,
      phares: [[8.0, -3.3], [8.0, 3.3]],
      corps: "#20262d", dessus: "#2b2f36", roues4: true, septCouleurs: true
    }
  };
  const ADV = { long: 10, larg: 10, rayon: 5.6, vmax: 16 };
  const DEPART = { robot: { x: -15, y: 0, angle: 0 }, adversaire: { x: 15, y: 0, angle: Math.PI } };
  const COULEURS = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [255, 255, 255], [0, 0, 0]];   // CouleurPhares (comme les pilotes)

  function nouveauMonde(type, adversaire) {
    const m = {
      type, modele: MODELES[type] || MODELES.keyestudio,
      robot: Object.assign({ vg: 0, vd: 0, vl: 0, r4: [0, 0, 0, 0], phares: [0, 0, 0] }, DEPART.robot),
      adv: Object.assign({ vg: 0, vd: 0, mode: adversaire || "immobile", t: 0, recul: 0, depart: null }, DEPART.adversaire),
      leds: new Array(25).fill(0),
      sorti: null,          // "robot" | "adversaire" : le combat est fini
      temps: 0
    };
    return m;
  }
  function replacer(m) {
    Object.assign(m.robot, DEPART.robot, { vg: 0, vd: 0, vl: 0, r4: [0, 0, 0, 0] });
    Object.assign(m.adv, DEPART.adversaire, { vg: 0, vd: 0, t: 0, recul: 0, depart: null });
    m.sorti = null;
  }

  // un point du robot (repère du robot) → le monde
  function point(r, p) {
    const c = Math.cos(r.angle), s = Math.sin(r.angle);
    return { x: r.x + p[0] * c - p[1] * s, y: r.y + p[0] * s + p[1] * c };
  }
  function couleurSol(p) {
    const d = Math.hypot(p.x, p.y);
    return d <= TATAMI.R - TATAMI.bord ? "noir" : d <= TATAMI.R ? "blanc" : "dehors";
  }
  // distance le long d'un rayon (départ o, direction a) jusqu'au rectangle de l'adversaire ; Infinity si rien
  function rayonRectangle(o, a, b, long, larg) {
    const c = Math.cos(-b.angle), s = Math.sin(-b.angle);
    const ox = (o.x - b.x) * c - (o.y - b.y) * s, oy = (o.x - b.x) * s + (o.y - b.y) * c;
    const dx = Math.cos(a - b.angle), dy = Math.sin(a - b.angle);
    let t0 = -Infinity, t1 = Infinity;
    for (const [p, d, h] of [[ox, dx, long / 2], [oy, dy, larg / 2]]) {
      if (Math.abs(d) < 1e-9) { if (p < -h || p > h) return Infinity; continue; }
      let ta = (-h - p) / d, tb = (h - p) / d;
      if (ta > tb) [ta, tb] = [tb, ta];
      t0 = Math.max(t0, ta); t1 = Math.min(t1, tb);
      if (t0 > t1) return Infinity;
    }
    return t1 < 0 ? Infinity : Math.max(0, t0);
  }
  function capteurs(m) {
    const r = m.robot, M = m.modele, adv = m.adv.mode !== "aucun" ? m.adv : null;
    const sol = M.sol.map((p) => couleurSol(point(r, p)));
    let distance = 400, vise = null;
    if (adv) {
      const o = point(r, M.us);
      for (const k of [-12, -6, 0, 6, 12]) {
        const t = rayonRectangle(o, r.angle + (k * Math.PI) / 180, adv, ADV.long, ADV.larg);
        if (t < distance) { distance = t; vise = k; }
      }
    }
    const obstacle = M.ir ? M.ir.map((p) => {
      if (!adv) return false;
      const o = point(r, p);
      return [-8, 0, 8].some((k) => rayonRectangle(o, r.angle + (k * Math.PI) / 180, adv, ADV.long, ADV.larg) <= 8);
    }) : [distance < 6, distance < 6];
    return { sol, distance: distance >= 400 ? 400 : Math.round(distance), distanceExacte: distance, vise, obstacle };
  }

  // l'adversaire : il évite le bord blanc ; « tourne » sur place, « promene » (avance au hasard), « attaque » (vise le robot)
  // il part comme au sumo : 5 s après le signal (ton premier appui sur A), ou dès que ton robot roule
  function piloterAdversaire(m, dt) {
    const a = m.adv, v = ADV.vmax;
    if (a.depart == null && (m.robot.vg || m.robot.vd)) a.depart = m.temps;
    if (a.mode === "immobile" || a.mode === "aucun" || m.sorti || a.depart == null || m.temps < a.depart) { a.vg = a.vd = 0; return; }
    a.t += dt;
    if (a.mode === "tourne") { a.vg = 0.5 * v; a.vd = -0.5 * v; return; }
    if (a.recul > 0) { a.recul -= dt; return; }
    const devant = couleurSol(point(a, [ADV.long / 2 + 1, 0]));
    if (devant !== "noir") {          // au bord : il recule et tourne
      a.recul = 0.6 + Math.random() * 0.5;
      const sens = Math.random() < 0.5 ? 1 : -1;
      a.vg = -v * 0.6 + sens * v * 0.5; a.vd = -v * 0.6 - sens * v * 0.5;
      return;
    }
    if (a.mode === "attaque") {
      const cible = Math.atan2(m.robot.y - a.y, m.robot.x - a.x);
      let e = cible - a.angle;
      while (e > Math.PI) e -= 2 * Math.PI;
      while (e < -Math.PI) e += 2 * Math.PI;
      const tourne = Math.max(-1, Math.min(1, e * 2));
      a.vg = v * (0.8 + 0.4 * tourne); a.vd = v * (0.8 - 0.4 * tourne);
    } else {                          // promène : tout droit, et de temps en temps un virage
      const vire = Math.sin(a.t * 0.9) > 0.7 ? 0.6 : 0;
      a.vg = v * (0.7 + vire * 0.5); a.vd = v * (0.7 - vire * 0.5);
    }
  }

  // le contact entre deux rectangles orientés (théorème des axes séparateurs) : la direction n (de a vers b) et
  // l'enfoncement p, ou null s'ils ne se touchent pas
  function rectangle(b, long, larg) {
    const c = Math.cos(b.angle), s = Math.sin(b.angle);
    return { u: [c, s], v: [-s, c], hx: long / 2, hy: larg / 2 };
  }
  function contact(a, A, b, B) {
    const dx = b.x - a.x, dy = b.y - a.y;
    let mieux = null;
    for (const n of [A.u, A.v, B.u, B.v]) {
      const ra = A.hx * Math.abs(A.u[0] * n[0] + A.u[1] * n[1]) + A.hy * Math.abs(A.v[0] * n[0] + A.v[1] * n[1]);
      const rb = B.hx * Math.abs(B.u[0] * n[0] + B.u[1] * n[1]) + B.hy * Math.abs(B.v[0] * n[0] + B.v[1] * n[1]);
      const dn = dx * n[0] + dy * n[1], p = ra + rb - Math.abs(dn);
      if (p <= 0) return null;
      if (!mieux || p < mieux.p) mieux = { n: dn >= 0 ? n : [-n[0], -n[1]], p };
    }
    return mieux;
  }

  function bouger(r, voie, dt) {
    const v = (r.vg + r.vd) / 2, w = (r.vg - r.vd) / voie, l = r.vl || 0;
    r.angle += w * dt;
    r.x += (v * Math.cos(r.angle) - l * Math.sin(r.angle)) * dt;
    r.y += (v * Math.sin(r.angle) + l * Math.cos(r.angle)) * dt;
  }
  // un pas de temps (dt en s, coupé en petits pas)
  function avancer(m, dt) {
    const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) {
      m.temps += h;
      piloterAdversaire(m, h);
      const r = m.robot, a = m.adv, rx = r.x, ry = r.y, ax = a.x, ay = a.y;
      bouger(r, m.modele.voie, h);
      if (a.mode !== "aucun") {
        bouger(a, 8.5, h);
        // choc : les deux robots sont écartés à parts égales (même poids) ; le frottement les fait glisser ensemble
        // le long du contact : celui qui pousse de biais entraîne l'autre au lieu de lui tourner autour
        const c = contact(r, rectangle(r, m.modele.long, m.modele.larg), a, rectangle(a, ADV.long, ADV.larg));
        if (c) {
          const [nx, ny] = c.n, e = c.p / 2;
          a.x += nx * e; a.y += ny * e; r.x -= nx * e; r.y -= ny * e;
          const tx = -ny, ty = nx;
          const glisse = ((r.x - rx) - (a.x - ax)) * tx + ((r.y - ry) - (a.y - ay)) * ty, k = 0.45 * glisse;
          a.x += tx * k; a.y += ty * k; r.x -= tx * k; r.y -= ty * k;
        }
      }
      if (!m.sorti) {
        if (Math.hypot(r.x, r.y) > TATAMI.R) m.sorti = "robot";
        else if (a.mode !== "aucun" && Math.hypot(a.x, a.y) > TATAMI.R) m.sorti = "adversaire";
      }
    }
  }

  // ---------- Exécuter le programme ----------
  const ARRET = { arret: true };
  class ErreurProgramme extends Error {}

  // main.ts → JavaScript où tout appel est attendu (await) et toute fonction asynchrone (async)
  function traduire(ts, code) {
    const sortie = ts.transpileModule(code, {
      reportDiagnostics: true, fileName: "main.ts",
      compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.None, removeComments: true, alwaysStrict: false }
    });
    const err = (sortie.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error);
    if (err.length) throw new ErreurProgramme("Le programme a une erreur d'écriture : " + ts.flattenDiagnosticMessageText(err[0].messageText, " "));
    const js = sortie.outputText.replace(/^\s*"use strict";\s*/, "");
    const sf = ts.createSourceFile("main.js", js, ts.ScriptTarget.ES2017, true, ts.ScriptKind.JS);
    const ins = [];
    const K = ts.SyntaxKind;
    const estAsync = (n) => !!(n.modifiers && n.modifiers.some((x) => x.kind === K.AsyncKeyword));
    const boucles = new Set([K.WhileStatement, K.DoStatement, K.ForStatement, K.ForOfStatement, K.ForInStatement]);
    (function visite(n) {
      if ((n.kind === K.FunctionDeclaration || n.kind === K.FunctionExpression) && !estAsync(n)) {
        const mot = n.getChildren(sf).find((c) => c.kind === K.FunctionKeyword);
        if (mot) ins.push({ pos: mot.getStart(sf), texte: "async ", rang: 0 });
      } else if (n.kind === K.ArrowFunction && !estAsync(n)) {
        ins.push({ pos: n.getStart(sf), texte: "async ", rang: 0 });
      }
      if (n.kind === K.CallExpression) {
        const d = n.getStart(sf);
        ins.push({ pos: d, texte: "(await ", rang: -(n.end - d) });     // à la même place : l'appel intérieur d'abord
        ins.push({ pos: n.end, texte: ")", rang: 0 });
      }
      if (boucles.has(n.kind) && n.statement) {
        const c = n.statement;
        if (c.kind === K.Block) ins.push({ pos: c.getStart(sf) + 1, texte: " await __boucle();", rang: 0 });
        else {
          ins.push({ pos: c.getStart(sf), texte: "{ await __boucle(); ", rang: -Infinity });
          ins.push({ pos: c.end, texte: " }", rang: Infinity });
        }
      }
      ts.forEachChild(n, visite);
    })(sf);
    ins.sort((a, b) => b.pos - a.pos || b.rang - a.rang);
    let t = js;
    for (const x of ins) t = t.slice(0, x.pos) + x.texte + t.slice(x.pos);
    return t;
  }

  // une exécution du programme : les tâches (le début, « toujours », les évènements), l'écran, les boutons
  class Execution {
    constructor(monde, js, rappels) {
      this.m = monde; this.js = js; this.r = rappels || {};
      this.fini = false; this.minuteurs = new Set(); this.debut = 0; this.cedeLe = 0;
      this.boutons = { A: false, B: false }; this.depuis = {}; this.bIR = false; this.evenements = {}; this.enCours = {};
      this.erreur = null;
      // la télécommande du téléphone (activité « Télécommande ») : sur le tatami, le clavier la joue
      this.tel = { jx: 0, jy: 0, pilote: false, enfonces: {}, presse: {}, relache: {}, curseurs: {}, roues: null };
    }
    telJoystick(jx, jy) {
      const t = this.tel;
      t.jx = jx; t.jy = jy;
      if (!t.pilote || this.fini || !t.roues) return;
      const c = (v) => Math.max(-100, Math.min(100, v));
      try { Promise.resolve(!jx && !jy ? t.roues(0, 0) : t.roues(c(jy + jx), c(jy - jx))).catch(() => {}); } catch (e) { /* programme arrêté */ }
    }
    telBouton(n, bas) {
      const t = this.tel;
      if (!!t.enfonces[n] === bas || this.fini) return;
      t.enfonces[n] = bas;
      const f = (bas ? t.presse : t.relache)[n];
      if (f) this.tache(f);
    }
    // ---- le temps ----
    dormir(ms) {
      if (this.fini) return Promise.reject(ARRET);
      ms = Math.max(0, +ms || 0);
      return new Promise((ok, ko) => {
        const x = { ko, t: setTimeout(() => { this.minuteurs.delete(x); this.fini ? ko(ARRET) : ok(); }, ms) };
        this.minuteurs.add(x);
      });
    }
    // laisse respirer la page de temps en temps (toutes les 12 ms de calcul)
    cede(v) {
      if (this.fini) throw ARRET;
      const t = performance.now();
      if (t - this.cedeLe < 12) return v;
      this.cedeLe = t;
      return this.dormir(0).then(() => v);
    }
    tache(f) {
      Promise.resolve().then(f).catch((e) => this.planter(e));
    }
    planter(e) {
      if (e === ARRET || this.fini) return;
      this.erreur = e;
      this.arreter();
      if (this.r.erreur) this.r.erreur(e);
    }
    arreter() {
      if (this.fini) return;
      this.fini = true;
      for (const x of this.minuteurs) { clearTimeout(x.t); x.ko(ARRET); }
      this.minuteurs.clear();
      this.m.robot.vg = this.m.robot.vd = this.m.robot.vl = 0;
      this.m.robot.r4 = [0, 0, 0, 0];
      if (this.r.fin) this.r.fin();
    }
    // ---- les boutons ----
    // un « clic » (ce qu'attend « lorsque le bouton est pressé ») : appuyé puis relâché en moins d'une seconde, comme sur la micro:bit
    appuyer(b, bas) {
      const avant = this.boutons[b];
      this.boutons[b] = bas;
      if (bas && !avant) this.depuis[b] = performance.now();
      if (bas && b === "A" && this.m.adv.depart == null) this.m.adv.depart = this.m.temps + 5;          // le signal du départ
      if (avant && !bas && !this.fini && performance.now() - this.depuis[b] < 1000) this.declencher(b);
    }
    // Keyestudio : le capteur d'obstacle droit est branché sur la broche du bouton B (P11) : il « appuie » sur B
    suivreB(voit) {
      if (voit === this.bIR) return;
      if (voit) this.depuis.IR = performance.now();
      else if (!this.boutons.B && !this.fini && performance.now() - this.depuis.IR < 1000) this.declencher("B");
      this.bIR = voit;
    }
    declencher(b) {
      const f = this.evenements[b];
      if (!f) return;
      if (this.enCours[b]) { this.enCours[b] = "encore"; return; }
      this.enCours[b] = true;
      this.tache(async () => {
        do {
          if (this.enCours[b] === "encore") this.enCours[b] = true;
          await f();
        } while (this.enCours[b] === "encore");
        this.enCours[b] = false;
      });
    }
    estAppuye(b) {
      if (b === "AB") return this.estAppuye("A") && this.estAppuye("B");
      // Keyestudio : le bouton B est sur le capteur d'obstacle droit (P11) : il « s'appuie » tout seul devant un obstacle
      if (b === "B" && this.m.type === "keyestudio" && capteurs(this.m).obstacle[1]) return true;
      return !!this.boutons[b];
    }
    // ---- l'écran 5 × 5 ----
    afficher(leds) { this.m.leds = leds.slice(); if (this.r.ecran) this.r.ecran(this.m.leds); }
    async texte(s, intervalle) {
      s = String(s);
      intervalle = intervalle == null ? 150 : +intervalle;
      if (s.length === 0) { this.afficher(new Array(25).fill(0)); return this.dormir(intervalle * 5); }
      const glyphe = (ch) => { const c = ch.charCodeAt(0); return motif(MB.police[c >= 32 && c <= 126 ? c - 32 : 31]); };
      if (s.length === 1) { this.afficher(glyphe(s)); return this.dormir(intervalle * 5); }
      // le texte défile : 5 colonnes par caractère et une colonne vide entre deux
      const cols = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
      for (const ch of s) {
        const g = glyphe(ch);
        for (let x = 0; x < 5; x++) cols.push([0, 1, 2, 3, 4].map((y) => g[y * 5 + x]));
        cols.push([0, 0, 0, 0, 0]);
      }
      for (let i = 0; i < 4; i++) cols.push([0, 0, 0, 0, 0]);
      for (let d = 0; d + 5 <= cols.length; d++) {
        const l = new Array(25).fill(0);
        for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) l[y * 5 + x] = cols[d + x][y];
        this.afficher(l);
        await this.dormir(intervalle);
      }
    }
  }

  // les blocs de MakeCode, refaits pour le tatami
  function fabriquerApi(x) {
    const m = x.m;
    const ok = () => { if (x.fini) throw ARRET; };
    const borne = (v) => Math.max(-100, Math.min(100, +v || 0));
    // le Mecanum : ses quatre roues (avant gauche, arrière gauche, avant droite, arrière droite, en %) ; chaque côté du robot
    // dessiné va à la moyenne de ses deux roues, et le robot glisse sur le côté (vl)
    const quatre = (ag, arg, ad, ard) => {
      ok();
      const w = [ag, arg, ad, ard].map(borne), k = m.modele.vmax / 100;
      m.robot.r4 = w;
      m.robot.vg = ((w[0] + w[1]) / 2) * k; m.robot.vd = ((w[2] + w[3]) / 2) * k;
      m.robot.vl = ((w[0] - w[1] - w[2] + w[3]) / 4) * k * 0.8;
      return x.cede();
    };
    const roues = (g, d) => {
      if (m.modele.roues4) return quatre(g, g, d, d);
      ok(); m.robot.vg = (borne(g) / 100) * m.modele.vmax; m.robot.vd = (borne(d) / 100) * m.modele.vmax; return x.cede();
    };
    const cote = (c) => (c === 1 ? 1 : 0);
    const r4 = () => (m.robot.r4 || [0, 0, 0, 0]).slice();
    const robot = {
      moteur: (c, v) => (m.modele.roues4 ? (cote(c) ? quatre(r4()[0], r4()[1], v, v) : quatre(v, v, r4()[2], r4()[3]))
        : cote(c) ? roues(m.robot.vg / m.modele.vmax * 100, v) : roues(v, m.robot.vd / m.modele.vmax * 100)),
      roues, avancer: (v) => roues(v, v), reculer: (v) => roues(-v, -v),
      tourner: (c, v) => (cote(c) ? roues(v, -v) : roues(-v, v)),
      arreter: () => roues(0, 0),
      // le Mecanum : glisser, diagonales, une roue, les trois mouvements mélangés (comme pilote-mecanum.ts)
      rouler: (a, d, rot) => {
        a = +a || 0; d = +d || 0; rot = +rot || 0;
        let w = [a + d + rot, a - d + rot, a - d - rot, a + d - rot];
        const p = Math.max(...w.map(Math.abs));
        if (p > 100) w = w.map((z) => (z * 100) / p);
        return quatre(...w);
      },
      glisser: (c, v) => robot.rouler(0, cote(c) ? +v || 0 : -(+v || 0), 0),
      diagonale: (dir, v) => {
        v = Math.max(0, Math.min(100, +v || 0));
        return dir === 0 ? quatre(0, v, v, 0) : dir === 1 ? quatre(v, 0, 0, v) : dir === 2 ? quatre(-v, 0, 0, -v) : quatre(0, -v, -v, 0);
      },
      roueMecanum: (n, v) => { const w = r4(); w[Math.max(0, Math.min(3, +n || 0))] = v; return quatre(...w); },
      ligneMilieu: () => { ok(); return x.cede((capteurs(m).sol[2] || capteurs(m).sol[0]) === "noir"); },
      distance: () => { ok(); return x.cede(capteurs(m).distance); },
      capteurDistanceRepond: () => { ok(); return x.cede(true); },          // le robot dessiné a toujours son capteur
      obstacle: (c) => { ok(); return x.cede(capteurs(m).obstacle[cote(c)]); },
      ligne: (c) => { ok(); return x.cede(capteurs(m).sol[cote(c)] === "noir"); },
      solBlanc: (c) => { ok(); return x.cede(capteurs(m).sol[cote(c)] !== "noir"); },
      luminosite: () => { ok(); return x.cede(m.type === "maqueen" || m.type === "mecanum" ? 128 : 600); },
      pharesRVB: (r, v, b) => { ok(); m.robot.phares = [r, v, b].map((n) => Math.max(0, Math.min(255, +n || 0))); if (m.type === "maqueen") m.robot.phares = m.robot.phares.some((n) => n) ? [255, 0, 0] : [0, 0, 0]; return x.cede(); },
      phares: (c) => robot.pharesRVB(...(COULEURS[c] || COULEURS[6])),
      // mBot : un seul phare ; le robot dessiné n'a qu'une couleur de phares, comme dans le simulateur de MakeCode
      phare: (cote_, c) => robot.phares(c), phareRVB: (cote_, r, v, b) => robot.pharesRVB(r, v, b),
      // réglage des roues : pour le vrai robot ; le robot dessiné a deux roues pareilles, il va déjà tout droit
      reglerRoueGauche: () => {}, reglerRoueDroite: () => {},
      // télécommande, lumières, servomoteurs : rien sur le tatami (pas de télécommande, lumières non dessinées)
      surTouche: () => {}, surToucheQuelconque: () => {}, toucheEnfoncee: () => false, codeTouche: () => -1, valeurTouche: (t) => t,
      lumieresCouleur: () => x.cede(), lumiereCouleur: () => x.cede(), lumiereRVB: () => x.cede(), arcEnCiel: () => x.cede(),
      eteindreLumieres: () => x.cede(), lumieresJauge: () => x.cede(), servo: () => x.cede()
    };
    const ecranVide = () => new Array(25).fill(0);
    const basic = {
      pause: (ms) => x.dormir(ms),
      forever: (f) => { x.tache(async () => { for (;;) { await f(); await x.dormir(20); } }); },
      showIcon: (i, intervalle) => { ok(); x.afficher(motif(MB.icones[i] != null ? MB.icones[i] : MB.icones.Confused)); return x.dormir(intervalle == null ? 600 : intervalle); },
      showArrow: (d, intervalle) => { ok(); const n = typeof d === "number" ? ORDRE_FLECHES[((d % 8) + 8) % 8] : d; x.afficher(motif(MB.fleches[n] != null ? MB.fleches[n] : MB.fleches.North)); return x.dormir(intervalle == null ? 600 : intervalle); },
      showLeds: (t, intervalle) => {
        ok();
        const p = String(t).replace(/[^#.]/g, "").split("").slice(0, 25);
        x.afficher(Array.from({ length: 25 }, (_, i) => (p[i] === "#" ? 255 : 0)));
        return x.dormir(intervalle == null ? 400 : intervalle);
      },
      showString: (s, intervalle) => { ok(); return x.texte(s, intervalle); },
      showNumber: (n, intervalle) => { ok(); return x.texte(Math.abs(n - Math.round(n)) < 1e-9 ? String(Math.round(n)) : String(Math.round(n * 100) / 100), intervalle); },
      clearScreen: () => { ok(); x.afficher(ecranVide()); return x.cede(); },
      showValue: () => {}
    };
    const lireLed = (px, py) => m.leds[py * 5 + px] || 0;
    const ecrireLed = (px, py, v) => { px = Math.round(px); py = Math.round(py); if (px < 0 || px > 4 || py < 0 || py > 4) return; const l = m.leds.slice(); l[py * 5 + px] = v; x.afficher(l); };
    const led = {
      plot: (px, py) => { ok(); ecrireLed(px, py, 255); return x.cede(); },
      unplot: (px, py) => { ok(); ecrireLed(px, py, 0); return x.cede(); },
      toggle: (px, py) => { ok(); ecrireLed(px, py, lireLed(px, py) ? 0 : 255); return x.cede(); },
      point: (px, py) => lireLed(Math.round(px), Math.round(py)) > 0,
      plotBrightness: (px, py, b) => { ok(); ecrireLed(px, py, Math.max(0, Math.min(255, b))); return x.cede(); },
      pointBrightness: (px, py) => lireLed(Math.round(px), Math.round(py)),
      plotBarGraph: (v, haut) => {
        // comme pxt-microbit : 15 marches, du bas vers le haut, du centre vers les bords ; sans maximum, il suit les valeurs
        ok();
        v = Math.abs(+v || 0); haut = +haut || 0;
        const t = performance.now();
        if (haut > 0) x.barre = haut;
        else if (!x.barre || v > x.barre || t - (x.barreT || 0) > 10000) { x.barre = v; x.barreT = t; }
        const max = x.barre < 1e-9 ? 1 : x.barre, n = v / max, l = m.leds.slice();
        let k = 0;
        for (let y = 4; y >= 0; y--) for (let i = 0; i < 3; i++) { const on = k > n ? 0 : 255; l[y * 5 + 2 - i] = on; l[y * 5 + 2 + i] = on; k += 1 / 16; }
        x.afficher(l);
        return x.cede();
      },
      brightness: () => 255, setBrightness: () => {}, enable: () => {}, stopAnimation: () => {}, setDisplayMode: () => {}, displayMode: () => 0
    };
    const input = {
      buttonIsPressed: (b) => { ok(); return x.cede(x.estAppuye(b)); },
      onButtonPressed: (b, f) => { x.evenements[b] = f; },
      runningTime: () => Math.round(performance.now() - x.debut),
      runningTimeMicros: () => Math.round((performance.now() - x.debut) * 1000),
      lightLevel: () => 128, temperature: () => 26, soundLevel: () => 0,
      compassHeading: () => Math.round((((m.robot.angle * 180) / Math.PI + 90) % 360 + 360) % 360),
      acceleration: (d) => (d === "Z" || d === 2 ? -1023 : 0), rotation: () => 0, magneticForce: () => 0,
      logoIsPressed: () => false, pinIsPressed: () => false, isGesture: () => false,
      onGesture: () => {}, onLogoEvent: () => {}, onPinPressed: () => {}, onPinReleased: () => {}, onSound: () => {}, onLoudSound: () => {},
      calibrateCompass: () => {}, setAccelerometerRange: () => {}, setSoundThreshold: () => {}
    };
    // la musique ne s'entend pas sur le tatami, mais elle prend son temps (« jusqu'à la fin »)
    const DUREES = { 1: 1, 2: 1 / 2, 4: 1 / 4, 8: 1 / 8, 16: 1 / 16, 32: 2, 64: 4 };
    const music = new Proxy({
      playTone: (f, ms) => x.dormir(ms), rest: (ms) => x.dormir(ms), tempo: () => 120,
      beat: (fr) => Math.floor(500 * (DUREES[fr == null ? 1 : fr] || 1)),
      PlaybackMode: { UntilDone: 0, InBackground: 1, LoopingInBackground: 2 },
      tonePlayable: (f, ms) => ({ duree: +ms || 0 }),
      stringPlayable: (mel, bpm) => ({ duree: String(mel).trim().split(/\s+/).filter(Boolean).length * (60000 / (+bpm || 120)) }),
      builtInPlayableMelody: () => ({ duree: 0 }),
      play: (p, mode) => (mode === 0 && p && p.duree ? x.dormir(p.duree) : x.cede()),
      _playDefaultBackground: () => x.cede(),
      playMelody: (mel, bpm) => x.dormir(String(mel).trim().split(/\s+/).filter(Boolean).length * (60000 / (+bpm || 120)))
    }, { get: (t, k) => (k in t ? t[k] : () => {}) });
    const control = {
      inBackground: (f) => x.tache(f), runInParallel: (f) => x.tache(f), waitMicros: () => x.cede(), waitForEvent: () => x.dormir(10),
      reset: () => { x.arreter(); if (x.r.relancer) x.r.relancer(); throw ARRET; },
      deviceSerialNumber: () => 4242, deviceName: () => "tatami", millis: () => input.runningTime(), raiseEvent: () => {}, onEvent: () => {}
    };
    const loops = {
      everyInterval: (ms, f) => { x.tache(async () => { for (;;) { await f(); await x.dormir(ms); } }); },
      pause: (ms) => x.dormir(ms)
    };
    // les images (images.createImage, iconImage…) : leds[y * largeur + x]
    const afficherImage = (img, dx) => {
      const l = new Array(25).fill(0);
      for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 5; xx++) {
        const c = xx + dx;
        if (c >= 0 && c < img.largeur) l[yy * 5 + xx] = img.leds[yy * img.largeur + c] ? 255 : 0;
      }
      x.afficher(l);
    };
    const image = (leds, largeur) => {
      const img = {
        largeur, leds,
        showImage: (dx, intervalle) => { ok(); afficherImage(img, Math.round(dx) || 0); return x.dormir(intervalle == null ? 400 : intervalle); },
        plotImage: (dx) => { ok(); afficherImage(img, Math.round(dx) || 0); return x.cede(); },
        plotFrame: (n) => img.plotImage(n * 5),
        showFrame: (n, intervalle) => img.showImage(n * 5, intervalle),
        scrollImage: async (pas, intervalle) => {
          ok();
          pas = Math.max(1, Math.round(pas) || 1);
          for (let p = 5; p >= -largeur; p -= pas) { afficherImage(img, -p); await x.dormir(intervalle == null ? 200 : intervalle); }
        },
        clear: () => { img.leds.fill(0); },
        setPixel: (px, py, v) => { if (px >= 0 && px < largeur && py >= 0 && py < 5) img.leds[py * largeur + px] = v ? 255 : 0; },
        pixel: (px, py) => !!img.leds[py * largeur + px],
        width: () => largeur, height: () => 5
      };
      return img;
    };
    const lireImage = (t, largeur) => {
      const lignes = String(t).split("\n").map((ln) => ln.replace(/[^#.]/g, "")).filter((ln) => ln.length);
      const leds = new Array(5 * largeur).fill(0);
      lignes.slice(0, 5).forEach((ln, yy) => ln.split("").slice(0, largeur).forEach((ch, xx) => { if (ch === "#") leds[yy * largeur + xx] = 255; }));
      return image(leds, largeur);
    };
    const images = {
      createImage: (t) => lireImage(t, 5), createBigImage: (t) => lireImage(t, 10),
      iconImage: (i) => image(motif(MB.icones[i] != null ? MB.icones[i] : MB.icones.Confused), 5),
      arrowImage: (d) => image(motif(MB.fleches[typeof d === "number" ? ORDRE_FLECHES[((d % 8) + 8) % 8] : d] || MB.fleches.North), 5),
      arrowNumber: (d) => ORDRE_FLECHES.indexOf(d)
    };
    const rien = new Proxy({}, { get: () => () => 0 });           // radio, série, broches : rien sur le tatami
    const M = Object.create(Math);
    Object.assign(M, {
      randomRange: (a, b) => { const lo = Math.min(a, b), hi = Math.max(a, b); return Math.floor(lo + Math.random() * (hi - lo + 1)); },
      randomBoolean: () => Math.random() < 0.5,
      constrain: (v, a, b) => (v < a ? a : v > b ? b : v),
      map: (v, a, b, c, d) => ((v - a) * (d - c)) / (b - a) + c,
      idiv: (a, b) => (a / b) | 0, imul: Math.imul,
      roundWithPrecision: (v, n) => { const k = Math.pow(10, n || 0); return Math.round(v * k) / k; }
    });
    const enumNoms = (L) => Object.fromEntries(L.map((n) => [n, n]));
    // la télécommande du téléphone : jouée au clavier (voir construire()), toujours « connectée » sur le tatami
    const tel = x.tel;
    tel.roues = roues;
    const telephone = {
      piloterAvecJoystick: () => { tel.pilote = true; },
      joystickX: () => x.cede(tel.jx), joystickY: () => x.cede(tel.jy),
      curseur: (n) => tel.curseurs[n] || 0,
      surBouton: (b, f) => { tel.presse[b] = f; }, surBoutonRelache: (b, f) => { tel.relache[b] = f; },
      boutonEnfonce: (b) => x.cede(!!tel.enfonces[b]),
      montrer: () => x.cede(), ecrire: () => x.cede(), montrerNom: () => x.cede(),
      surConnexion: (f) => x.tache(f), surDeconnexion: () => {}, estConnecte: () => true
    };
    return {
      telephone,
      BoutonTelephone: { Haut: 1, Bas: 2, Gauche: 3, Droite: 4, A: 5, B: 6, C: 7, D: 8, Un: 9, Deux: 10, Trois: 11, Quatre: 12, Cinq: 13, Six: 14, Sept: 15, Huit: 16 },
      basic, input, led, music, control, loops, robot, images, radio: rien, serial: rien, pins: rien, bluetooth: rien,
      Math: M, randint: (a, b) => M.randomRange(a, b),
      Button: { A: "A", B: "B", AB: "AB" },
      IconNames: enumNoms(Object.keys(MB.icones)), ArrowNames: enumNoms(ORDRE_FLECHES),
      CoteRobot: { Gauche: 0, Droite: 1 },
      CouleurPhares: { Rouge: 0, Vert: 1, Bleu: 2, Jaune: 3, Violet: 4, Blanc: 5, Eteints: 6 },
      ToucheTelecommande: new Proxy({}, { get: (t, k) => (typeof k === "string" ? k : undefined) }), ServoMaqueen: { S1: 0, S2: 1 },
      RoueMecanum: { AvantGauche: 0, ArriereGauche: 1, AvantDroite: 2, ArriereDroite: 3 },
      DiagonaleRobot: { AvantGauche: 0, AvantDroite: 1, ArriereGauche: 2, ArriereDroite: 3 },
      Dimension: { X: "X", Y: "Y", Z: "Z", Strength: "Strength" },
      BeatFraction: { Whole: 1, Half: 2, Quarter: 4, Eighth: 8, Sixteenth: 16, Double: 32, Breve: 64 },
      __boucle: () => x.cede()
    };
  }

  // un nom que le simulateur ne connaît pas : un bloc qu'il ne sait pas faire
  function inconnu(nom) {
    const lance = (quoi) => function () { throw new ErreurProgramme("Le bloc « " + quoi + " » ne marche pas sur le tatami : essaie-le sur le vrai robot (ou enlève-le pour simuler)."); };
    const f = lance(nom);
    return new Proxy(f, {
      get: (t, k) => {
        if (typeof k !== "string") return undefined;
        const g = lance(nom + "." + k);
        g.toString = () => nom + "." + k;
        return g;
      }
    });
  }

  // prépare le programme : une fonction qui, appelée, le lance dans l'exécution x
  function preparer(js, x) {
    const api = fabriquerApi(x);
    const portee = new Proxy(api, {
      has: (t, k) => typeof k === "string" && (k in t || !(k in globalThis)),
      get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : inconnu(String(k))),
      set: (t, k, v) => { t[k] = v; return true; }
    });
    // eslint-disable-next-line no-new-func
    const f = new Function("__portee", "with (__portee) { return (async () => {\n" + js + "\n})(); }");
    return () => f(portee);
  }

  function lancer(monde, js, rappels) {
    const x = new Execution(monde, js, rappels);
    x.debut = performance.now();
    x.afficher(new Array(25).fill(0));
    monde.robot.vg = monde.robot.vd = monde.robot.vl = 0;
    monde.robot.r4 = [0, 0, 0, 0];
    monde.robot.phares = [0, 0, 0];
    monde.adv.depart = null;
    let f;
    try { f = preparer(js, x); } catch (e) { x.planter(e); return x; }
    x.tache(f);
    return x;
  }

  // un pas du monde pendant que le programme tourne (Keyestudio : B suit le capteur d'obstacle droit)
  function pas(m, x, dt) {
    avancer(m, dt);
    if (x && !x.fini && m.type === "keyestudio") x.suivreB(capteurs(m).obstacle[1]);
  }

  window.SIP_TATAMI_COEUR = { pas, TATAMI, MODELES, ADV, DEPART, nouveauMonde, replacer, capteurs, avancer, traduire, lancer, point, couleurSol, contact, rectangle, ARRET };

  // ---------- La page ----------
  if (typeof document === "undefined") return;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let tsCharge = null;
  function chargerTS() {
    if (window.ts && window.ts.transpileModule) return Promise.resolve(window.ts);
    if (tsCharge) return tsCharge;
    const essai = (i) => new Promise((ok, ko) => {
      if (i >= URLS_TS.length) { ko(new Error("TypeScript")); return; }
      const s = document.createElement("script");
      s.src = URLS_TS[i];
      s.onload = () => (window.ts && window.ts.transpileModule ? ok(window.ts) : essai(i + 1).then(ok, ko));
      s.onerror = () => { s.remove(); essai(i + 1).then(ok, ko); };
      document.head.appendChild(s);
    });
    tsCharge = essai(0).catch((e) => { tsCharge = null; throw e; });
    return tsCharge;
  }

  let P = null;           // le panneau ouvert : { monde, x (exécution), code, js, ... }
  let image = 0, horloge = 0, dernier = 0;          // le dessin (à chaque image) ; le monde (toutes les 16 ms, à part)

  function construire() {
    if ($("tatami")) return;
    const d = document.createElement("div");
    d.id = "tatami";
    d.className = "tt";
    d.hidden = true;
    d.innerHTML = `
      <div class="tt-corps">
        <div class="tt-terrain">
          <canvas id="tt-canvas" aria-label="Le tatami vu de dessus : ton robot et l'adversaire"></canvas>
          <div class="tt-msg" id="tt-msg" hidden></div>
        </div>
        <div class="tt-cote">
          <div class="tt-haut"><b class="tt-titre">Simulateur du tatami</b>
            <button type="button" class="btn sec" id="tt-fermer">✕<span class="rb-long"> Fermer</span></button></div>
          <div class="tt-etat" id="tt-etat" aria-live="polite"></div>
          <div class="tt-microbit" aria-label="La micro:bit du robot">
            <button type="button" class="tt-bouton" id="tt-a" aria-label="Bouton A">A</button>
            <div class="tt-leds" id="tt-leds">${"<i></i>".repeat(25)}</div>
            <button type="button" class="tt-bouton" id="tt-b" aria-label="Bouton B">B</button>
          </div>
          <div class="tt-btns">
            <button type="button" class="btn" id="tt-lancer">▶ Lancer le programme</button>
            <button type="button" class="btn sec" id="tt-arreter">■ Arrêter</button>
            <button type="button" class="btn sec" id="tt-replacer">↺ Replacer</button>
          </div>
          <div class="tt-ligne">
            <label>Adversaire
              <select id="tt-adv">
                <option value="immobile">immobile</option>
                <option value="tourne">tourne sur place</option>
                <option value="promene">se promène</option>
                <option value="attaque">t'attaque</option>
                <option value="aucun">pas d'adversaire</option>
              </select></label>
            <span class="tt-tourner">Tourner ton robot <button type="button" class="btn sec" id="tt-g" aria-label="Tourner ton robot à gauche">⟲</button><button type="button" class="btn sec" id="tt-d" aria-label="Tourner ton robot à droite">⟳</button></span>
          </div>
          <div class="tt-capteurs" id="tt-capteurs" aria-live="off"></div>
          <p class="discret tt-aide">Lance le programme, puis clique sur <b>A</b> comme sur le vrai robot. Comme au sumo,
            l'adversaire part 5 s après. Fais glisser les robots pour les placer (la molette les tourne). Le tatami fait 77 cm,
            avec un bord blanc de 2,5 cm : pousse l'adversaire dehors sans sortir. Le programme est celui de MakeCode :
            ferme le tatami pour le changer, puis relance.</p>
        </div>
      </div>`;
    document.body.appendChild(d);
    const cv = $("tt-canvas");
    // boutons de la micro:bit : appuyé tant que la souris (ou le doigt) est dessus
    for (const b of ["A", "B"]) {
      const el = $("tt-" + b.toLowerCase());
      const bas = (e) => {
        e.preventDefault();
        if (P && P.x && !P.x.fini) { P.x.appuyer(b, true); if (b === "A") etat("Programme lancé."); }
        el.classList.add("tt-appui");
      };
      const haut = () => { if (P && P.x) P.x.appuyer(b, false); el.classList.remove("tt-appui"); };
      el.addEventListener("pointerdown", bas);
      el.addEventListener("pointerup", haut);
      el.addEventListener("pointerleave", () => { if (el.classList.contains("tt-appui")) haut(); });
      el.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) bas(e); });
      el.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") haut(); });
    }
    // la télécommande du téléphone, au clavier : flèches = joystick (à 60 %, comme la télécommande de base),
    // A B C D et 1 à 8 = boutons du même nom
    const FLECHES = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const TOUCHES = { a: 5, b: 6, c: 7, d: 8, 1: 9, 2: 10, 3: 11, 4: 12, 5: 13, 6: 14, 7: 15, 8: 16 };
    const tenues = new Set();
    const avecTelephone = () => P && P.x && !P.x.fini && !$("tatami").hidden && /\btelephone\./.test(P.code || "");
    const joystick = () => {
      let jx = 0, jy = 0;
      tenues.forEach((k) => { jx += FLECHES[k][0]; jy += FLECHES[k][1]; });
      P.x.telJoystick(jx * 60, jy * 60);
    };
    document.addEventListener("keydown", (e) => {
      if (!avecTelephone() || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest("input, select, textarea"))) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (FLECHES[k]) { e.preventDefault(); if (!tenues.has(k)) { tenues.add(k); joystick(); } }
      else if (TOUCHES[k]) { e.preventDefault(); if (!e.repeat) P.x.telBouton(TOUCHES[k], true); }
    });
    document.addEventListener("keyup", (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (tenues.delete(k)) { if (P && P.x && !P.x.fini) joystick(); }
      else if (TOUCHES[k] && P && P.x) P.x.telBouton(TOUCHES[k], false);
    });
    window.addEventListener("blur", () => { tenues.clear(); if (P && P.x && !P.x.fini) { joystick(); Object.keys(P.x.tel.enfonces).forEach((n) => P.x.telBouton(+n, false)); } });
    $("tt-lancer").onclick = () => demarrer();
    $("tt-fermer").onclick = () => window.SIP_TATAMI.fermer();
    $("tt-arreter").onclick = () => stopper("Programme arrêté.");
    $("tt-replacer").onclick = () => { stopper(""); replacer(P.monde); message(""); etat("Robots replacés. Clique sur « Lancer le programme »."); };
    $("tt-adv").onchange = (e) => {
      P.monde.adv.mode = e.target.value;
      try { localStorage.setItem("sip_tatami_adv", e.target.value); } catch (er) { /* rien */ }
    };
    $("tt-g").onclick = () => { P.monde.robot.angle -= Math.PI / 12; };
    $("tt-d").onclick = () => { P.monde.robot.angle += Math.PI / 12; };
    // faire glisser un robot (souris ou doigt) ; la molette tourne le robot visé
    let prise = null;
    const versMonde = (e) => {
      const r = cv.getBoundingClientRect(), k = (2 * (TATAMI.R + 6)) / r.width;
      return { x: (e.clientX - r.left) * k - (TATAMI.R + 6), y: (e.clientY - r.top) * k - (TATAMI.R + 6) };
    };
    const vise = (p) => {
      const m = P.monde;
      if (Math.hypot(p.x - m.robot.x, p.y - m.robot.y) < m.modele.rayon + 1) return m.robot;
      if (m.adv.mode !== "aucun" && Math.hypot(p.x - m.adv.x, p.y - m.adv.y) < ADV.rayon + 1) return m.adv;
      return null;
    };
    cv.addEventListener("pointerdown", (e) => {
      if (!P) return;
      const p = versMonde(e), c = vise(p);
      if (!c) return;
      prise = { c, dx: c.x - p.x, dy: c.y - p.y };
      cv.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    cv.addEventListener("pointermove", (e) => {
      if (!prise) { if (P) cv.style.cursor = vise(versMonde(e)) ? "grab" : "default"; return; }
      const p = versMonde(e);
      prise.c.x = p.x + prise.dx; prise.c.y = p.y + prise.dy;
      if (P.monde.sorti && Math.hypot(P.monde.robot.x, P.monde.robot.y) <= TATAMI.R && Math.hypot(P.monde.adv.x, P.monde.adv.y) <= TATAMI.R) { P.monde.sorti = null; message(""); }
    });
    const lacher = () => { prise = null; };
    cv.addEventListener("pointerup", lacher);
    cv.addEventListener("pointercancel", lacher);
    cv.addEventListener("wheel", (e) => {
      if (!P) return;
      const c = vise(versMonde(e));
      if (!c) return;
      e.preventDefault();
      c.angle += (e.deltaY > 0 ? 1 : -1) * Math.PI / 24;
    }, { passive: false });
  }

  function message(t, genre) {
    const el = $("tt-msg");
    if (!el) return;
    el.hidden = !t;
    el.className = "tt-msg" + (genre ? " tt-" + genre : "");
    el.innerHTML = t || "";
  }
  function etat(t) { const el = $("tt-etat"); if (el) el.textContent = t || ""; }

  function ecran(leds) {
    const L = $("tt-leds");
    if (!L) return;
    const ii = L.children;
    for (let i = 0; i < 25; i++) ii[i].className = leds[i] ? "on" : "";
  }

  function stopper(t) {
    if (P && P.x && !P.x.fini) P.x.arreter();
    if (t != null && t !== "") etat(t);
  }

  async function demarrer() {
    if (!P) return;
    stopper("");
    message("");
    if (P.monde.sorti) replacer(P.monde);
    if (!P.js) {
      etat("Préparation du simulateur…");
      let ts;
      try { ts = await chargerTS(); }
      catch (e) { etat(""); message("Le simulateur n'a pas pu se charger (il faut Internet). Réessaie dans un moment.", "erreur"); return; }
      try { P.js = traduire(ts, P.code); }
      catch (e) { etat(""); message(esc(e.message), "erreur"); return; }
    }
    const moi = P;
    moi.x = lancer(moi.monde, moi.js, {
      ecran,
      erreur: (e) => { if (P !== moi) return; etat(""); message(esc(e instanceof ErreurProgramme ? e.message : "Le programme s'est arrêté sur une erreur : " + (e && e.message ? e.message : e)), "erreur"); },
      fin: () => { if (P === moi) majBoutons(); },
      relancer: () => { if (P === moi) setTimeout(demarrer, 50); }
    });
    etat(/\btelephone\./.test(P.code || "") ? "Programme lancé. Le téléphone, c'est ton clavier : les flèches pour le joystick, A B C D et 1 à 8 pour les boutons."
      : "Programme lancé : clique sur A si ton programme l'attend.");
    majBoutons();
  }
  function majBoutons() {
    const marche = !!(P && P.x && !P.x.fini);
    $("tt-lancer").textContent = marche ? "↻ Relancer" : "▶ Lancer le programme";
    $("tt-arreter").disabled = !marche;
  }

  // ---------- Dessin ----------
  function dessiner() {
    const cv = $("tt-canvas");
    if (!cv || !P) return;
    const css = cv.getBoundingClientRect().width || 400, dpr = window.devicePixelRatio || 1;
    if (cv.width !== Math.round(css * dpr)) { cv.width = Math.round(css * dpr); cv.height = Math.round(css * dpr); }
    const W = cv.width, ctx = cv.getContext("2d"), e = W / (2 * (TATAMI.R + 6)), m = P.monde;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#c9d2dc"; ctx.fillRect(0, 0, W, W);
    ctx.setTransform(e, 0, 0, e, W / 2, W / 2);
    // le tatami : bord blanc, intérieur noir, lignes de départ marron
    ctx.beginPath(); ctx.arc(0, 0, TATAMI.R, 0, 2 * Math.PI); ctx.fillStyle = "#f7f7f2"; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, TATAMI.R - TATAMI.bord, 0, 2 * Math.PI); ctx.fillStyle = "#121315"; ctx.fill();
    ctx.fillStyle = "#6b4a2f"; ctx.fillRect(-6, -5, 1, 10); ctx.fillRect(5, -5, 1, 10);
    if (m.adv.mode !== "aucun") dessinerAdversaire(ctx, m.adv);
    dessinerRobot(ctx, m);
    dessinerCapteurs(ctx, m, e);
  }
  function rect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function dessinerRobot(ctx, m) {
    const r = m.robot, M = m.modele, L = M.long / 2, l2 = M.larg / 2;
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.angle);
    // roues (dans l'encombrement du robot, comme pour les chocs)
    if (M.roues4) {
      // le Mecanum : quatre roues aux coins, avec les galets en biais (en X, vus de dessus)
      const rl = 5.6, re = 2.6, xs = [L - rl - 0.2, -L + 0.2];
      for (const [i, x0] of xs.entries()) for (const [j, y0] of [-l2, l2 - re].entries()) {
        ctx.fillStyle = "#0b0b0b"; rect(ctx, x0, y0, rl, re, 0.7); ctx.fill();
        ctx.strokeStyle = "#6b7480"; ctx.lineWidth = 0.35;
        const sens = (i + j) % 2 ? 1 : -1;
        for (let k = 0.9; k < rl - 0.4; k += 1.1) { ctx.beginPath(); ctx.moveTo(x0 + k, y0 + 0.3); ctx.lineTo(x0 + k + sens * 0.9, y0 + re - 0.3); ctx.stroke(); }
      }
    } else {
      ctx.fillStyle = "#0b0b0b";
      rect(ctx, -2.7, -l2, 5.4, 1.8, 0.6); ctx.fill();
      rect(ctx, -2.7, l2 - 1.8, 5.4, 1.8, 0.6); ctx.fill();
      ctx.fillStyle = "#f2c230";
      rect(ctx, -1.5, -l2 + 0.25, 3, 1.3, 0.4); ctx.fill();
      rect(ctx, -1.5, l2 - 1.55, 3, 1.3, 0.4); ctx.fill();
    }
    // châssis
    const bord = M.roues4 ? 2.7 : 1.9;
    rect(ctx, -L, -l2 + bord, M.long, M.larg - 2 * bord, 1.2); ctx.fillStyle = M.corps; ctx.fill();
    ctx.lineWidth = 0.25; ctx.strokeStyle = "#8a97a5"; ctx.stroke();
    // l'ultrason à l'avant : sa plaquette et ses deux « yeux »
    rect(ctx, L - 1.7, -2.7, 1.5, 5.4, 0.3); ctx.fillStyle = M.dessus; ctx.fill();
    ctx.fillStyle = "#d5dbe1";
    for (const y of [-1.35, 1.35]) { ctx.beginPath(); ctx.arc(L - 0.95, y, 0.85, 0, 2 * Math.PI); ctx.fill(); }
    if (M.carte === "mcore") {
      // la carte mCore du mBot (pas d'écran) : ses deux lumières sont dessinées comme phares, plus bas
      rect(ctx, -L + 1.5, -4.2, 9, 8.4, 0.6); ctx.fillStyle = "#e9eef4"; ctx.fill();
      ctx.lineWidth = 0.2; ctx.strokeStyle = "#9aa7b4"; ctx.stroke();
      ctx.fillStyle = "#2b3038"; ctx.fillRect(-L + 2.6, -1.4, 3.2, 2.8);
    } else {
      // la micro:bit : son connecteur doré à l'arrière et son écran (le haut de l'écran vers l'avant du robot)
      const mx = -L + 0.7;
      rect(ctx, mx, -2.2, 4.2, 4.4, 0.35); ctx.fillStyle = "#101214"; ctx.fill();
      ctx.fillStyle = "#c9a227"; ctx.fillRect(mx, -2.2, 0.5, 4.4);
      for (let i = 0; i < 25; i++) {
        const c = i % 5, ln = Math.floor(i / 5);
        ctx.fillStyle = m.leds[i] ? "#ff3b2f" : "#30353b";
        ctx.fillRect(mx + 1.0 + (4 - ln) * 0.62, -1.45 + c * 0.62, 0.38, 0.38);
      }
    }
    // phares (le Mecanum : ses phares changent de couleur tout seuls, sept couleurs)
    const allume = r.phares.some((n) => n);
    const [pr, pv, pb] = M.septCouleurs && allume ? [[255, 0, 0], [255, 160, 0], [255, 255, 0], [0, 255, 0], [0, 255, 255], [0, 80, 255], [200, 0, 255]][Math.floor(performance.now() / 400) % 7] : r.phares;
    for (const p of M.phares) {
      if (allume) { ctx.beginPath(); ctx.arc(p[0], p[1], 1.7, 0, 2 * Math.PI); ctx.fillStyle = `rgba(${pr},${pv},${pb},0.35)`; ctx.fill(); }
      ctx.beginPath(); ctx.arc(p[0], p[1], 0.7, 0, 2 * Math.PI);
      ctx.fillStyle = allume ? `rgb(${pr},${pv},${pb})` : "#55606b"; ctx.fill();
    }
    ctx.restore();
  }
  function dessinerAdversaire(ctx, a) {
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle);
    ctx.fillStyle = "#0b0b0b";
    rect(ctx, -2.5, -ADV.larg / 2, 5, 1.8, 0.6); ctx.fill();
    rect(ctx, -2.5, ADV.larg / 2 - 1.8, 5, 1.8, 0.6); ctx.fill();
    rect(ctx, -ADV.long / 2, -ADV.larg / 2 + 1.9, ADV.long, ADV.larg - 3.8, 1.2); ctx.fillStyle = "#c62828"; ctx.fill();
    ctx.lineWidth = 0.3; ctx.strokeStyle = "#ffb4a8"; ctx.stroke();
    ctx.fillStyle = "#ffe0db"; ctx.fillRect(ADV.long / 2 - 1.4, -2.6, 0.8, 5.2);    // l'avant
    ctx.restore();
  }
  function dessinerCapteurs(ctx, m, e) {
    const c = capteurs(m), r = m.robot, M = m.modele;
    // ultrason : le rayon jusqu'à ce qu'il touche
    const o = point(r, M.us);
    ctx.lineWidth = 2 / e;
    if (c.distance < 400 && c.vise != null) {
      const a = r.angle + (c.vise * Math.PI) / 180, d = c.distanceExacte;
      ctx.strokeStyle = "rgba(255,170,40,0.95)";
      ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + d * Math.cos(a), o.y + d * Math.sin(a)); ctx.stroke();
      if (d >= 6) {
        ctx.font = `${13 / e}px system-ui, sans-serif`; ctx.fillStyle = "#ffcc66";
        ctx.fillText(c.distance + " cm", o.x + (d / 2) * Math.cos(a) + 1.2, o.y + (d / 2) * Math.sin(a) - 1.2);
      }
    } else {
      ctx.strokeStyle = "rgba(255,170,40,0.35)"; ctx.setLineDash([1.2, 1.2]);
      for (const k of [-12, 12]) { const a = r.angle + (k * Math.PI) / 180; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x + 25 * Math.cos(a), o.y + 25 * Math.sin(a)); ctx.stroke(); }
      ctx.setLineDash([]);
    }
    // capteurs de sol : ce qu'ils voient
    M.sol.forEach((p, i) => {
      const q = point(r, p);
      ctx.beginPath(); ctx.arc(q.x, q.y, 0.6, 0, 2 * Math.PI);
      ctx.fillStyle = c.sol[i] === "noir" ? "#000" : "#fff"; ctx.fill();
      ctx.lineWidth = 0.3; ctx.strokeStyle = "#00b7ff"; ctx.stroke();
    });
    // capteurs d'obstacle (Keyestudio) : un faisceau rouge devant celui qui voit quelque chose
    if (M.ir) M.ir.forEach((p, i) => {
      if (!c.obstacle[i]) return;
      const q = point(r, p), q2 = point(r, [p[0] + 3, p[1]]);
      ctx.strokeStyle = "rgba(255,70,60,0.95)"; ctx.lineWidth = 0.7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q2.x, q2.y); ctx.stroke();
      ctx.lineCap = "butt";
    });
  }

  function attenteAdversaire(m) {
    const a = m.adv;
    if (a.mode === "immobile" || a.mode === "aucun" || m.sorti) return "";
    if (a.depart == null) return "<br>L'adversaire attend le départ : ton appui sur <b>A</b>, puis 5 s.";
    const n = Math.ceil(a.depart - m.temps);
    return n > 0 ? `<br>L'adversaire part dans <b>${n} s</b>.` : "";
  }
  function majCapteurs() {
    const el = $("tt-capteurs");
    if (!el || !P) return;
    const c = capteurs(P.monde), r = P.monde.robot, v = (x) => Math.round((x / P.monde.modele.vmax) * 100);
    const sol = (s) => (s === "noir" ? "noir" : "blanc");
    const t = `<b>Ce que voit ton robot</b><br>Sol : gauche <b>${sol(c.sol[0])}</b>, droite <b>${sol(c.sol[1])}</b>` +
      (c.sol.length > 2 ? `, milieu <b>${sol(c.sol[2])}</b>` : "") + ` · Distance devant : <b>${c.distance} cm</b>` +
      (P.monde.modele.ir ? ` · Obstacle : gauche <b>${c.obstacle[0] ? "oui" : "non"}</b>, droite <b>${c.obstacle[1] ? "oui" : "non"}</b>` : "") +
      (P.monde.modele.roues4 ? `<br>Roues : avant gauche <b>${Math.round(r.r4[0])} %</b>, arrière gauche <b>${Math.round(r.r4[1])} %</b>, avant droite <b>${Math.round(r.r4[2])} %</b>, arrière droite <b>${Math.round(r.r4[3])} %</b>`
        : `<br>Roues : gauche <b>${v(r.vg)} %</b>, droite <b>${v(r.vd)} %</b>`) + attenteAdversaire(P.monde);
    if (t !== P.capteursTexte) { el.innerHTML = t; P.capteursTexte = t; }
    // Keyestudio : B « appuyé » par le capteur d'obstacle droit
    const b = $("tt-b");
    if (b) b.classList.toggle("tt-b-force", P.monde.type === "keyestudio" && c.obstacle[1]);
  }

  // le monde avance au rythme de l'horloge, comme le programme (ses pauses) : même si l'ordinateur dessine peu d'images
  // par seconde, une seconde du programme reste une seconde sur le tatami
  function tic() {
    if (!P) return;
    const t = performance.now(), dt = Math.min(0.1, (t - (dernier || t)) / 1000);
    dernier = t;
    const m = P.monde;
    if (!m.sorti) {
      const combat = !!(P.x && !P.x.fini);
      pas(m, P.x, dt);
      if (m.sorti && combat) {          // (sans programme lancé, un robot glissé dehors ne compte pas)
        stopper("");
        message(m.sorti === "adversaire" ? "🏆 L'adversaire est sorti du tatami : <b>gagné !</b>" : "Ton robot est sorti du tatami.", m.sorti === "adversaire" ? "gagne" : "perdu");
        etat("");
      }
    }
  }
  function boucleImage() {
    if (!P) { image = 0; return; }
    dessiner();
    majCapteurs();
    image = requestAnimationFrame(boucleImage);
  }

  window.SIP_TATAMI = {
    // robot : "keyestudio" | "maqueen" | "mecanum" | "mbot" ; code : main.ts ; quand : appelé à la fermeture
    ouvrir(o) {
      construire();
      const memeCode = P && P.code === o.code && P.robot === o.robot;
      if (P && !memeCode) stopper("");
      let adv = "immobile";
      try { adv = localStorage.getItem("sip_tatami_adv") || "immobile"; } catch (e) { /* rien */ }
      if (!P || P.robot !== o.robot) P = { robot: o.robot, monde: nouveauMonde(o.robot, adv) };
      P.quand = o.quand;
      if (!memeCode) {          // un programme changé : nouveau combat
        P.code = o.code; P.js = null;
        message("");
        if (P.monde.sorti) replacer(P.monde);
      }
      $("tt-adv").value = P.monde.adv.mode;
      $("tatami").hidden = false;
      document.body.classList.add("tt-ouvert");
      majBoutons();
      ecran(P.monde.leds);
      if (!image) image = requestAnimationFrame(boucleImage);
      if (!horloge) { dernier = 0; horloge = setInterval(tic, 16); }
      etat(memeCode && P.x && !P.x.fini ? "Programme lancé." : "Clique sur « Lancer le programme ».");
      // TypeScript se charge pendant que l'élève regarde
      chargerTS().catch(() => {});
    },
    fermer() {
      if (!P) return;
      stopper("");
      $("tatami").hidden = true;
      document.body.classList.remove("tt-ouvert");
      cancelAnimationFrame(image); image = 0;
      clearInterval(horloge); horloge = 0;
      if (P.quand) P.quand();
    },
    ouvert: () => !!($("tatami") && !$("tatami").hidden),
    chargerTS,          // TypeScript (aussi pour traduire le programme des robots à carte Arduino : assets/robots.js)
    etat: () => P && { monde: P.monde, enMarche: !!(P.x && !P.x.fini), erreur: P.x && P.x.erreur ? String(P.x.erreur.message || P.x.erreur) : null, js: P.js }
  };
})();
