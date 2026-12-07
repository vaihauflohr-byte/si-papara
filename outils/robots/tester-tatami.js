// Essais du simulateur du tatami (assets/robots-tatami.js) sans navigateur : le monde, la traduction du programme
// (TypeScript → JavaScript avec await) et l'exécution, avec de vrais programmes : le programme final du tutoriel
// sumo doit trouver l'adversaire et le pousser dehors ; « Tester le robot » doit faire rouler le robot.
// Lancer (depuis la racine du dépôt ; paquet npm « typescript ») :
//   NODE_PATH=<dossier>/node_modules node outils/robots/tester-tatami.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const ts = require("typescript");
const RACINE = path.join(__dirname, "..", "..");

const fenetre = {};
vm.runInNewContext(fs.readFileSync(path.join(RACINE, "assets/robots-tatami.js"), "utf8"),
  { window: fenetre, performance, setTimeout, clearTimeout, Promise, Math, console, globalThis: fenetre, Proxy, Object, Array, String, Symbol, Error, Set },
  { filename: "robots-tatami.js" });
const T = fenetre.SIP_TATAMI_COEUR;

let ok = 0, ko = 0;
const verif = (nom, c, detail) => { c ? ok++ : ko++; console.log((c ? "  OK   " : "  ÉCHEC ") + nom + (detail !== undefined ? "  — " + detail : "")); };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
// fait tourner le monde en temps réel (pas de 16 ms) jusqu'à la condition, au plus « max » ms ; x : le programme qui tourne
async function tourner(m, max, cond, x) {
  const t0 = Date.now();
  while (Date.now() - t0 < max) {
    T.pas(m, x || m.x, 0.016);
    if (cond && cond()) return true;
    await attendre(16);
  }
  return false;
}
function clic(x) { x.appuyer("A", true); setTimeout(() => x.appuyer("A", false), 120); }
// le programme final du tutoriel sumo d'un robot : le dernier bloc de code, une fois gardés les passages de ce robot
function finalDuTuto(robot) {
  const tuto = fs.readFileSync(path.join(__dirname, "tuto-sumo.md"), "utf8")
    .replace(/<!-- robots: ([a-z, ]+) -->\n([\s\S]*?)<!-- \/robots -->\n/g, (t, r, dedans) => (r.split(",").map((y) => y.trim()).includes(robot) ? dedans : ""));
  const blocs = [...tuto.matchAll(/```blocks\n([\s\S]*?)```/g)].map((b) => b[1]);
  return blocs[blocs.length - 1];
}
const ecranTexte = (l) => l.map((v) => (v ? 1 : 0)).join("");

(async () => {
  console.log("Le monde");
  {
    const m = T.nouveauMonde("keyestudio", "immobile");
    const c = T.capteurs(m);
    verif("au départ, les deux capteurs de sol voient le noir", c.sol.join() === "noir,noir", c.sol);
    verif("l'adversaire est vu droit devant (≈ 20 cm entre l'ultrason et sa face)", c.distance >= 19 && c.distance <= 21, c.distance + " cm");
    m.robot.angle = Math.PI / 2;
    verif("tourné vers le bas : plus d'adversaire devant (400)", T.capteurs(m).distance === 400, T.capteurs(m).distance);
    Object.assign(m.robot, { x: 32, y: 0, angle: 0 });
    verif("au bord, face dehors : sol blanc des deux côtés", T.capteurs(m).sol.join() === "blanc,blanc", T.capteurs(m).sol);
    Object.assign(m.robot, { x: 34.5, y: 0, angle: 0 });
    verif("plus loin : les capteurs sont au-dessus du vide (comme du blanc pour le programme)", T.capteurs(m).sol.every((c) => c !== "noir"), T.capteurs(m).sol);
    m.adv.mode = "aucun";
    Object.assign(m.robot, { x: 0, y: 0, angle: 0 });
    m.robot.vg = m.robot.vd = 15; T.avancer(m, 1);
    verif("15 cm/s pendant 1 s : avance de 15 cm, cap inchangé", Math.abs(m.robot.x - 15) < 0.3 && Math.abs(m.robot.angle) < 1e-9, m.robot.x.toFixed(2));
    m.robot.vg = 10; m.robot.vd = -10; T.avancer(m, 0.5);
    verif("roue gauche en avant, droite en arrière : tourne à droite (angle croît)", m.robot.angle > 0.5, m.robot.angle.toFixed(2));
    const m2 = T.nouveauMonde("keyestudio", "immobile");
    Object.assign(m2.adv, { x: -2, y: 0 }); Object.assign(m2.robot, { x: -16, y: 0, angle: 0 });
    m2.robot.vg = m2.robot.vd = 30;
    let t = 0; while (!m2.sorti && t < 10) { T.avancer(m2, 0.02); t += 0.02; }
    verif("le robot qui fonce pousse l'adversaire hors du tatami", m2.sorti === "adversaire", m2.sorti + " après " + t.toFixed(1) + " s");
    const m5 = T.nouveauMonde("keyestudio", "immobile");
    Object.assign(m5.robot, { x: -2, y: -6, angle: -0.25 }); Object.assign(m5.adv, { x: 10, y: 0, angle: Math.PI });
    m5.robot.vg = m5.robot.vd = 30;
    t = 0; while (!m5.sorti && t < 10) { T.avancer(m5, 0.02); t += 0.02; }
    verif("poussé de biais, il est entraîné (il ne glisse pas sur le côté du robot)", m5.sorti === "adversaire", (m5.sorti || "aucun") + " après " + t.toFixed(1) + " s");
    const m3 = T.nouveauMonde("maqueen", "aucun");
    m3.robot.vg = m3.robot.vd = 30; t = 0;
    while (!m3.sorti && t < 10) { T.avancer(m3, 0.02); t += 0.02; }
    verif("sans adversaire, tout droit : le robot finit dehors", m3.sorti === "robot", t.toFixed(1) + " s");
    const m4 = T.nouveauMonde("keyestudio", "immobile");
    Object.assign(m4.robot, { x: 7, y: 0, angle: 0 });
    verif("Keyestudio : obstacle droit devant à < 8 cm : les deux capteurs d'obstacle", T.capteurs(m4).obstacle.join() === "true,true", T.capteurs(m4).obstacle);
  }

  console.log("\nLa traduction du programme");
  {
    const js = T.traduire(ts, "let n: number = 0\nfunction f (x: number) { return x + 1 }\nbasic.forever(function () {\n    n = f(n)\n    while (n < 3) n++\n})\n");
    verif("types enlevés, fonctions async, appels await", /async function f/.test(js) && /\(await basic\.forever\(async function/.test(js) && /n = \(await f\(n\)\)/.test(js), js.replace(/\n/g, " ⏎ "));
    verif("chaque boucle cède la main", /while \(n < 3\)\s*\{ await __boucle\(\); n\+\+;? \}/.test(js), (js.match(/while[^\n]*/) || [""])[0]);
    const js2 = T.traduire(ts, "basic.showNumber(Math.randomRange(1, robot.distance()))");
    verif("appels imbriqués", js2.includes("(await basic.showNumber((await Math.randomRange(1, (await robot.distance())))))"), js2.trim());
    let erreur = "";
    try { T.traduire(ts, "basic.forever(function () {\n    if (\n})"); } catch (e) { erreur = e.message; }
    verif("programme mal écrit : message", /erreur d'écriture/.test(erreur), erreur);
  }

  console.log("\nLe programme final du tutoriel sumo (Keyestudio), adversaire immobile");
  {
    const code = finalDuTuto("keyestudio");
    const m = T.nouveauMonde("keyestudio", "immobile");
    m.robot.angle = Math.PI / 2;           // il ne regarde pas l'adversaire : il doit le chercher
    const ecrans = [];
    let erreur = null;
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await tourner(m, 600);
    verif("avant A : le robot attend, arrêté", m.robot.vg === 0 && m.robot.vd === 0 && Math.abs(m.robot.x + 15) < 0.01);
    clic(x);
    await tourner(m, 4500);
    verif("pendant le compte à rebours (5 s), le robot ne bouge pas", m.robot.vg === 0 && Math.abs(m.robot.x + 15) < 0.01);
    await tourner(m, 800);
    const vus = new Set(ecrans.filter((e) => e !== "0".repeat(25)));
    verif("le compte à rebours affiche 5 chiffres différents", vus.size === 5, vus.size + " images différentes");
    await tourner(m, 15000, () => m.sorti);
    verif("il cherche, trouve l'adversaire, le pousse dehors : gagné", m.sorti === "adversaire", (m.sorti || "personne dehors") + " à " + m.temps.toFixed(1) + " s");
    verif("pas d'erreur", !erreur, erreur && erreur.message);
    x.arreter();
    verif("arrêter : roues à zéro", m.robot.vg === 0 && m.robot.vd === 0);
  }

  console.log("\nLe programme final du tutoriel pour le mBot (compte à rebours aux phares), adversaire immobile");
  {
    const tuto = fs.readFileSync(path.join(__dirname, "tuto-sumo.md"), "utf8")
      .replace(/<!-- robots: ([a-z, ]+) -->\n([\s\S]*?)<!-- \/robots -->\n/g, (t, r, dedans) => (r.split(",").map((y) => y.trim()).includes("mbot") ? dedans : ""));
    const blocs = [...tuto.matchAll(/```blocks\n([\s\S]*?)```/g)].map((b) => b[1]);
    const code = blocs[blocs.length - 1];
    const m = T.nouveauMonde("mbot", "immobile");
    m.robot.angle = Math.PI / 2;
    let erreur = null;
    const phares = new Set();
    const x = T.lancer(m, T.traduire(ts, code), { erreur: (e) => { erreur = e; } });
    await tourner(m, 600);
    verif("mBot : le modèle du tatami est le sien (15 × 13 cm, carte mCore)", m.modele.nom === "mBot" && m.modele.carte === "mcore");
    clic(x);
    for (let i = 0; i < 36; i++) { await tourner(m, 100); phares.add(m.robot.phares.join()); }
    verif("pendant le compte à rebours, il ne bouge pas et ses phares clignotent en rouge", m.robot.vg === 0 && Math.abs(m.robot.x + 15) < 0.01 && phares.has("255,0,0") && phares.has("0,0,0"), [...phares].join(" | "));
    await tourner(m, 15000, () => m.sorti);
    verif("il trouve l'adversaire et le pousse dehors : gagné", m.sorti === "adversaire", (m.sorti || "personne dehors") + " à " + m.temps.toFixed(1) + " s");
    verif("pas d'erreur", !erreur, erreur && erreur.message);
    x.arreter();
  }

  console.log("\nLe même programme, adversaire qui attaque (Maqueen)");
  {
    const code = finalDuTuto("keyestudio").replace(/\n\s*\} else if \(robot\.obstacle[\s\S]*?avancer\(100\)/, "");
    const m = T.nouveauMonde("maqueen", "attaque");
    const x = T.lancer(m, T.traduire(ts, code), {});
    await tourner(m, 1500);
    verif("avant le départ (A), l'adversaire attend", Math.abs(m.adv.x - 15) < 0.01, m.adv.x.toFixed(1));
    clic(x);
    await tourner(m, 4000);
    verif("et pendant les 5 s du compte à rebours aussi", Math.abs(m.adv.x - 15) < 0.01, m.adv.x.toFixed(1));
    await tourner(m, 20000, () => m.sorti);
    verif("le combat se termine (un des deux sort)", !!m.sorti, (m.sorti || "aucun") + " à " + m.temps.toFixed(1) + " s");
    x.arreter();
  }

  console.log("\nLe Mecanum : le programme final de son tutoriel (compte à rebours sur l'écran), adversaire immobile");
  {
    const code = finalDuTuto("mecanum");
    const m = T.nouveauMonde("mecanum", "immobile");
    m.robot.angle = Math.PI / 2;
    const ecrans = [];
    let erreur = null;
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await tourner(m, 600);
    verif("Mecanum : le modèle du tatami est le sien (18,1 × 13,4 cm, quatre roues, trois capteurs de sol)", m.modele.nom === "Mecanum" && m.modele.roues4 && T.capteurs(m).sol.length === 3);
    clic(x);
    await tourner(m, 4500);
    verif("pendant le compte à rebours (5 s), il ne bouge pas", m.robot.vg === 0 && Math.abs(m.robot.x + 15) < 0.01);
    await tourner(m, 800);
    verif("le compte à rebours affiche 5 chiffres différents", new Set(ecrans.filter((e) => e !== "0".repeat(25))).size === 5);
    await tourner(m, 15000, () => m.sorti);
    verif("il cherche, trouve l'adversaire, le pousse dehors : gagné", m.sorti === "adversaire", (m.sorti || "personne dehors") + " à " + m.temps.toFixed(1) + " s");
    verif("pas d'erreur", !erreur, erreur && erreur.message);
    x.arreter();
    verif("arrêter : les quatre roues à zéro, plus de glissement", m.robot.vg === 0 && m.robot.vd === 0 && m.robot.vl === 0 && m.robot.r4.every((v) => v === 0));
  }

  console.log("\nLe Mecanum : glisser sur le côté, les diagonales, une roue");
  {
    const essai = async (code, ms) => {
      const m = T.nouveauMonde("mecanum", "aucun");
      let erreur = null;
      const x = T.lancer(m, T.traduire(ts, code), { erreur: (e) => { erreur = e; } });
      await tourner(m, ms);
      const r4 = m.robot.r4.slice();
      x.arreter();
      return { m, erreur, r4, dx: m.robot.x - T.DEPART.robot.x, dy: m.robot.y - T.DEPART.robot.y, da: m.robot.angle - T.DEPART.robot.angle };
    };
    let r = await essai("robot.glisser(CoteRobot.Droite, 60)", 800);
    verif("glisser à droite : il part vers sa droite (vers le bas du tatami), sans avancer ni tourner", r.dy > 5 && Math.abs(r.dx) < 0.2 && Math.abs(r.da) < 1e-6 && !r.erreur, `dx ${r.dx.toFixed(1)} dy ${r.dy.toFixed(1)} cm, ${r.erreur ? r.erreur.message : ""}`);
    r = await essai("robot.glisser(CoteRobot.Gauche, 60)", 800);
    verif("glisser à gauche : vers sa gauche", r.dy < -5 && Math.abs(r.dx) < 0.2 && Math.abs(r.da) < 1e-6, `dx ${r.dx.toFixed(1)} dy ${r.dy.toFixed(1)} cm`);
    r = await essai("robot.diagonale(DiagonaleRobot.AvantDroite, 80)", 800);
    verif("diagonale avant droite : il avance et glisse à droite en même temps", r.dx > 3 && r.dy > 2 && Math.abs(r.da) < 1e-6, `dx ${r.dx.toFixed(1)} dy ${r.dy.toFixed(1)} cm`);
    r = await essai("robot.diagonale(DiagonaleRobot.ArriereGauche, 80)", 800);
    verif("diagonale arrière gauche : il recule et glisse à gauche", r.dx < -3 && r.dy < -2, `dx ${r.dx.toFixed(1)} dy ${r.dy.toFixed(1)} cm`);
    r = await essai("robot.rouler(50, 0, 30)", 800);
    verif("rouler avant 50, rotation 30 : il avance en virant à droite", r.dx > 3 && r.da > 0.1, `dx ${r.dx.toFixed(1)} cm, angle ${r.da.toFixed(2)} rad`);
    r = await essai("robot.avancer(50)\nrobot.roueMecanum(RoueMecanum.ArriereDroite, -50)", 400);
    verif("une roue à part : les trois autres gardent leur vitesse", r.r4.join() === "50,50,50,-50" && !r.erreur, r.erreur ? r.erreur.message : "roues " + r.r4.join(" / "));
    r = await essai("robot.moteur(CoteRobot.Gauche, 60)", 500);
    verif("les roues de gauche seules : il tourne vers la droite", r.da > 0.2, `angle ${r.da.toFixed(2)} rad`);
    r = await essai("basic.forever(function () {\n    if (robot.ligneMilieu()) {\n        robot.avancer(30)\n    }\n})\n", 500);
    verif("le capteur de sol du milieu se lit (noir au départ : il avance)", r.dx > 1 && !r.erreur, r.erreur ? r.erreur.message : "dx " + r.dx.toFixed(1));
  }

  console.log("\n« Tester le robot » (Mecanum) : les 10 tests défilent");
  {
    const code = fs.readFileSync(path.join(__dirname, "test-mecanum.ts"), "utf8");
    const m = T.nouveauMonde("mecanum", "aucun");
    const ecrans = [];
    let erreur = null, ymax = -99, ymin = 99;
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await tourner(m, 800);
    // moteurs (6 mouvements et leurs flèches) ≈ 9 s, phares ≈ 6 s, distance, trois capteurs de sol, buzzer, télécommande,
    // servomoteur 2,5 s, lumières 3,6 s, plus le numéro du test (1 s)
    clic(x); await tourner(m, 11500, () => { ymax = Math.max(ymax, m.robot.y); ymin = Math.min(ymin, m.robot.y); return false; });
    verif("test 1 : il glisse à gauche, puis à droite jusqu'à son point de départ", ymin < -10 && Math.abs(m.robot.y) < 2 && ymax < 2, `y de ${ymin.toFixed(1)} à ${ymax.toFixed(1)} cm, puis ${m.robot.y.toFixed(1)} cm`);
    for (const ms of [7000, 2500, 2500, 2500, 2500, 4500, 2500, 5500, 6000]) { clic(x); await tourner(m, ms); }
    verif("aucune erreur jusqu'au test 10", !erreur, erreur && erreur.message);
    verif("coches après les moteurs, les phares, le buzzer et le servomoteur", ecrans.filter((e) => e === "0000000001000101010001000").length >= 4, ecrans.length + " écrans");
    x.arreter();
  }

  console.log("\nMission 2 : rester sur le tatami (sans adversaire)");
  {
    const code = "let enMarche = false\nrobot.arreter()\nbasic.forever(function () {\n    if (input.buttonIsPressed(Button.A)) {\n        enMarche = true\n    }\n    if (enMarche) {\n        if (robot.solBlanc(CoteRobot.Gauche) || robot.solBlanc(CoteRobot.Droite)) {\n            robot.reculer(80)\n            basic.pause(300)\n            robot.tourner(CoteRobot.Droite, 60)\n            basic.pause(400)\n        } else {\n            robot.avancer(40)\n        }\n    }\n})\n";
    const m = T.nouveauMonde("keyestudio", "aucun");
    const x = T.lancer(m, T.traduire(ts, code), {});
    await tourner(m, 200); clic(x);
    let bords = 0, avant = false;
    await tourner(m, 20000, () => { const b = T.capteurs(m).sol.includes("blanc"); if (b && !avant) bords++; avant = b; return m.sorti; });
    verif("20 s à rebondir sur le bord blanc sans sortir", !m.sorti && bords >= 3, bords + " bords touchés, " + (m.sorti ? "sorti" : "toujours dedans"));
    x.arreter();
  }

  console.log("\n« Tester le robot » (Keyestudio) : un clic sur A, test 1 moteurs");
  {
    const code = fs.readFileSync(path.join(__dirname, "test-keyestudio.ts"), "utf8");
    const m = T.nouveauMonde("keyestudio", "aucun");
    const ecrans = [];
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)) });
    await tourner(m, 800);
    clic(x);
    let xmax = -99;
    await tourner(m, 2200, () => { xmax = Math.max(xmax, m.robot.x); return false; });
    verif("le robot avance (flèche, puis 1 s à 50 %)", xmax > -11, "x max " + xmax.toFixed(1) + " (départ −15)");
    await tourner(m, 5500);
    verif("puis revient et s'arrête", Math.abs(m.robot.x + 15) < 3 && m.robot.vg === 0, "x " + m.robot.x.toFixed(1));
    verif("coche à la fin", ecrans[ecrans.length - 1] === "0000000001000101010001000", ecrans[ecrans.length - 1]);
    x.arreter();
  }

  console.log("\n« Tester le robot » (Keyestudio) : les 11 tests défilent (lumières, buzzer, lumière, télécommande compris)");
  {
    const code = fs.readFileSync(path.join(__dirname, "test-keyestudio.ts"), "utf8");
    const m = T.nouveauMonde("keyestudio", "aucun");
    const ecrans = [];
    let erreur = null;
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await tourner(m, 800);
    // durée de chaque test avant le clic suivant (moteurs 4 s, phares 3 s, lumières 4 s…)
    for (const ms of [6500, 4500, 1500, 1500, 1500, 1500, 1500, 5500, 3000, 1500, 1500]) { clic(x); await tourner(m, ms); }
    verif("aucune erreur jusqu'au test 11", !erreur, erreur && erreur.message);
    verif("coche après les lumières (test 8) et le buzzer (test 9)", ecrans.filter((e) => e === "0000000001000101010001000").length >= 4, ecrans.length + " écrans");
    x.arreter();
  }

  console.log("\n« Tester le robot » (Maqueen) : les 9 tests défilent (lumières, buzzer, télécommande, servomoteurs compris)");
  {
    const code = fs.readFileSync(path.join(__dirname, "test-maqueen.ts"), "utf8");
    const m = T.nouveauMonde("maqueen", "aucun");
    const ecrans = [];
    let erreur = null;
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await tourner(m, 800);
    // moteurs 4 s, phares 3 s, distance, sol, sol, lumières 4 s, buzzer 1 s, télécommande, servomoteurs 2,5 s,
    // plus le numéro du test (1 s) : de la marge, car un appui pendant le numéro du test d'avant est perdu (comme sur la micro:bit)
    for (const ms of [8000, 5500, 2500, 2500, 2500, 6500, 4500, 2500, 5000]) { clic(x); await tourner(m, ms); }
    verif("aucune erreur jusqu'au test 9", !erreur, erreur && erreur.message);
    verif("coche après les lumières (6), le buzzer (7) et les servomoteurs (9)", ecrans.filter((e) => e === "0000000001000101010001000").length >= 5, ecrans.length + " écrans");
    const n0 = ecrans.length;
    let xmax = -99;
    clic(x); await tourner(m, 8000, () => { xmax = Math.max(xmax, m.robot.x); return false; });
    verif("après le test 9, A revient au test 1 (le robot avance puis revient)", xmax > -11 && Math.abs(m.robot.x + 15) < 3, "x max " + xmax.toFixed(1) + ", x " + m.robot.x.toFixed(1) + ", écrans : " + ecrans.slice(n0).join(" "));
    x.arreter();
  }

  console.log("\nLe bloc « montrer … sur les lumières jusqu'à … » (jauge) : accepté sur le tatami, sans effet");
  for (const r of ["keyestudio", "maqueen"]) {
    const m = T.nouveauMonde(r, "aucun");
    let erreur = null;
    const x = T.lancer(m, T.traduire(ts, "basic.forever(function () {\n    robot.lumieresJauge(robot.distance(), 40, CouleurPhares.Vert)\n    robot.avancer(30)\n})\n"), { erreur: (e) => { erreur = e; } });
    await tourner(m, 1500);
    verif(r + " : le programme tourne (le robot avance), sans erreur", !erreur && m.robot.x > -14, (erreur ? erreur.message + " ; " : "") + "x " + m.robot.x.toFixed(1));
    x.arreter();
  }

  console.log("\nL'écran : la barre (plotBarGraph), comme sur la micro:bit");
  {
    const m = T.nouveauMonde("keyestudio", "aucun");
    const ecrans = [];
    T.lancer(m, T.traduire(ts, "led.plotBarGraph(20, 40)\nbasic.pause(50)\nled.plotBarGraph(0, 40)\nbasic.pause(50)\nled.plotBarGraph(40, 40)\n"), { ecran: (l) => ecrans.push(ecranTexte(l)) });
    await attendre(300);
    const e = ecrans.filter((t) => t !== "0".repeat(25));
    verif("20 sur 40 : les trois lignes du bas", e[0] === "0000000000111111111111111", e[0]);
    verif("0 : la lumière du milieu, en bas", e[1] === "0000000000000000000000100", e[1]);
    verif("40 sur 40 : tout l'écran", e[2] === "1".repeat(25), e[2]);
  }

  console.log("\nLes images (images.createImage, iconImage)");
  {
    const m = T.nouveauMonde("keyestudio", "aucun");
    const ecrans = [];
    let erreur = null;
    T.lancer(m, T.traduire(ts, "let img = images.createImage(`\n    # . . . #\n    . # . # .\n    . . # . .\n    . # . # .\n    # . . . #\n    `)\nimg.showImage(0)\nimages.iconImage(IconNames.Heart).showImage(0)\n"), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await attendre(1000);
    const e = ecrans.filter((t) => t !== "0".repeat(25));
    verif("une croix dessinée, puis le cœur", e[0] === "1000101010001000101010001" && e[1] === "0101011111111110111000100", e.slice(0, 2).join(" / ") + (erreur ? " " + erreur.message : ""));
  }

  console.log("\nKeyestudio : le capteur d'obstacle droit appuie sur B (broche P11)");
  {
    const m = T.nouveauMonde("keyestudio", "immobile");
    const ecrans = [];
    const code = "let n = 0\ninput.onButtonPressed(Button.B, function () {\n    n += 1\n    basic.showNumber(n)\n})\nbasic.forever(function () {\n    if (input.buttonIsPressed(Button.B)) {\n        robot.phares(CouleurPhares.Rouge)\n    } else {\n        robot.phares(CouleurPhares.Eteints)\n    }\n})\n";
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)) });
    m.x = x;
    await tourner(m, 200);
    verif("rien devant : B relâché, phares éteints", m.robot.phares.join() === "0,0,0", m.robot.phares.join());
    Object.assign(m.robot, { x: 7, y: 0, angle: 0 });
    await tourner(m, 300);
    verif("l'adversaire tout près : « bouton B pressé » est vrai", m.robot.phares.join() === "255,0,0", m.robot.phares.join());
    Object.assign(m.robot, { x: -15, y: 0, angle: Math.PI / 2 });
    await tourner(m, 1000);
    verif("il part (moins d'1 s) : « lorsque B est pressé » se déclenche une fois", ecrans.filter((t) => t !== "0".repeat(25)).length === 1 && m.robot.phares.join() === "0,0,0", ecrans.length + " image(s)");
    x.arreter();
  }

  console.log("\nUn bloc que le tatami ne connaît pas");
  {
    const m = T.nouveauMonde("keyestudio", "aucun");
    let erreur = null;
    const x = T.lancer(m, T.traduire(ts, "robot.avancer(50)\ngame.createSprite(2, 2).move(1)\n"), { erreur: (e) => { erreur = e; } });
    await tourner(m, 300);
    verif("message clair, programme arrêté", erreur && /game\.createSprite/.test(erreur.message) && x.fini, erreur && erreur.message);
    verif("roues arrêtées", m.robot.vg === 0);
  }

  console.log("\nTélécommande, lumières, servomoteurs : acceptés sur le tatami (sans effet)");
  {
    const m = T.nouveauMonde("maqueen", "aucun");
    let erreur = null;
    const code = "robot.surTouche(ToucheTelecommande.Haut, function () {\n    robot.avancer(50)\n})\nrobot.lumieresCouleur(CouleurPhares.Rouge)\nrobot.arcEnCiel()\n" +
      "robot.lumiereCouleur(2, CouleurPhares.Bleu)\nrobot.lumieresJauge(20, 40, CouleurPhares.Vert)\nrobot.eteindreLumieres()\nrobot.servo(ServoMaqueen.S1, 90)\nrobot.avancer(40)\n";
    T.lancer(m, T.traduire(ts, code), { erreur: (e) => { erreur = e; } });
    await tourner(m, 400);
    verif("programme avec tous les nouveaux blocs : il tourne, le robot avance", !erreur && m.robot.vg > 0, erreur ? erreur.message : "roues " + m.robot.vg.toFixed(0));
  }

  console.log("\nTélécommande : sur le tatami, le clavier joue le téléphone (le programme de départ de l'activité)");
  {
    const m = T.nouveauMonde("keyestudio", "aucun");
    let erreur = null; const ecrans = [];
    const code = fs.readFileSync(path.join(__dirname, "depart-telecommande.ts"), "utf8");
    const x = T.lancer(m, T.traduire(ts, code), { ecran: (l) => ecrans.push(ecranTexte(l)), erreur: (e) => { erreur = e; } });
    await tourner(m, 300, null, x);
    verif("le programme tourne ; le « téléphone » du tatami est connecté (coche sur l'écran)", !erreur && ecrans.includes("0000000001000101010001000"), erreur ? erreur.message : ecrans.slice(-1)[0]);
    verif("tant que personne ne touche au joystick, le robot ne bouge pas", m.robot.vg === 0 && m.robot.vd === 0);
    const x0 = m.robot.x, y0 = m.robot.y;
    x.telJoystick(0, 60);
    await tourner(m, 400, null, x);
    verif("flèche du haut (joystick vers l'avant, 60 %) : le robot avance", m.robot.vg > 0 && m.robot.vg === m.robot.vd && Math.hypot(m.robot.x - x0, m.robot.y - y0) > 2, "roues " + m.robot.vg.toFixed(0) + " / " + m.robot.vd.toFixed(0));
    x.telJoystick(60, 0);
    await tourner(m, 50, null, x);
    verif("flèche de droite : il tourne sur place vers la droite", m.robot.vg > 0 && m.robot.vd < 0);
    x.telJoystick(0, 0);
    await tourner(m, 50, null, x);
    verif("flèche lâchée : il s'arrête", m.robot.vg === 0 && m.robot.vd === 0);
    x.telBouton(5, true); await tourner(m, 100, null, x); x.telBouton(5, false);
    verif("touche A : le bouton A du téléphone allume les phares en vert", m.robot.phares.join() === "0,255,0", m.robot.phares.join());
    x.telBouton(6, true); await tourner(m, 100, null, x); x.telBouton(6, false);
    verif("touche B : il les éteint", m.robot.phares.join() === "0,0,0", m.robot.phares.join());
    x.arreter();
  }

  console.log("\nUne boucle sans pause ne bloque pas la page");
  {
    const m = T.nouveauMonde("keyestudio", "aucun");
    const x = T.lancer(m, T.traduire(ts, "let n = 0\nwhile (true) {\n    n += 1\n}\n"), {});
    const t0 = Date.now();
    await attendre(200);
    verif("la page respire (minuterie de 200 ms tenue à moins de 300 ms)", Date.now() - t0 < 300, (Date.now() - t0) + " ms");
    x.arreter();
    await attendre(50);
    verif("et le programme s'arrête", x.fini);
  }

  console.log(`\n${ok} vérifications réussies, ${ko} échec${ko > 1 ? "s" : ""}`);
  process.exit(ko ? 1 : 0);
})();
