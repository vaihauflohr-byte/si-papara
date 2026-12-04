// Essais du programme de base des robots Arduino (sipvm.c, construit par construire.sh) dans un simulateur
// d'ATmega328P (avr8js, cycle par cycle), avec de vrais programmes MakeCode traduits par assets/robots-arduino.js :
// les broches des moteurs, les lumières WS2812 décodées bit par bit, le buzzer, l'ultrason (écho simulé), le
// suiveur de ligne, le bouton (convertisseur analogique), les pauses, les tâches, les erreurs.
// Lancer (depuis la racine du dépôt ; paquets npm « avr8js » et « typescript ») :
//   NODE_PATH=<dossier avr8js>/node_modules:<dossier typescript>/node_modules node outils/robots/arduino/tester-vm.js
const fs = require("fs"), path = require("path"), vm = require("vm");
const ts = require("typescript");
const A = require("avr8js");
const RACINE = path.join(__dirname, "..", "..", "..");

const fen = {};
vm.runInNewContext(fs.readFileSync(path.join(RACINE, "assets/robots-arduino.js"), "utf8"),
  { window: fen, atob: (t) => Buffer.from(t, "base64").toString("binary"), Uint8Array, Math, Map, Error, Object, Number, Date, Promise, setTimeout },
  { filename: "robots-arduino.js" });
const SA = fen.SIP_ARDUINO;
// le programme de base tel que la page l'envoie (assets/robots-arduino-base.js, écrit par construire.sh)
vm.runInNewContext(fs.readFileSync(path.join(RACINE, "assets/robots-arduino-base.js"), "utf8"), { window: fen });
const programmeDeBase = (robot) => Buffer.from(fen.SIP_ARDUINO_BASE[robot], "base64");

let ok = 0, ko = 0;
const verif = (nom, c, detail) => { c ? ok++ : ko++; console.log((c ? "  OK   " : "  ÉCHEC ") + nom + (detail !== undefined ? "  — " + (typeof detail === "string" ? detail : JSON.stringify(detail)) : "")); };

const MHZ = 16;
const ADR = { PINB: 0x23, DDRB: 0x24, PORTB: 0x25, PINC: 0x26, DDRC: 0x27, PORTC: 0x28, PIND: 0x29, DDRD: 0x2a, PORTD: 0x2b, TCCR0A: 0x44, OCR0A: 0x47, OCR0B: 0x48 };

class Robot {
  constructor(robot, code) {
    this.robot = robot;
    const base = programmeDeBase(robot);
    this.prog = SA.traduire(ts, code, robot).octets;
    const cpu = (this.cpu = new A.CPU(new Uint16Array(0x4000)));
    for (const p of SA.image(base, this.prog)) cpu.progBytes.set(p.octets, p.adresse);
    new A.AVRTimer(cpu, A.timer0Config);
    new A.AVRTimer(cpu, A.timer1Config);
    new A.AVRTimer(cpu, A.timer2Config);
    this.portB = new A.AVRIOPort(cpu, A.portBConfig);
    this.portC = new A.AVRIOPort(cpu, A.portCConfig);
    this.portD = new A.AVRIOPort(cpu, A.portDConfig);
    this.adc = new A.AVRADC(cpu, A.adcConfig);
    this.adc.channelValues[6] = 2.5;          // lumière
    this.adc.channelValues[7] = 5;            // bouton relâché
    this.serie = "";
    const usart = new A.AVRUSART(cpu, A.usart0Config, MHZ * 1e6);
    usart.onByteTransmit = (b) => { this.serie += String.fromCharCode(b); };
    // suiveur de ligne : haut = blanc ; au départ, du noir sous les deux capteurs (le tatami)
    this.portB.setPin(1, false);
    this.portB.setPin(2, false);
    // récepteur de la télécommande (broche 2) : au repos, haut
    this.portD.setPin(2, true);
    // ultrason (mBot, A3) : après l'impulsion de 10 µs, la broche passe en entrée ; l'écho arrive 100 µs plus tard
    this.distanceCm = 400;
    let ddrC = 0;
    this.portC.addListener(() => {
      const d = cpu.data[ADR.DDRC] & 8;
      if (ddrC && !d) {
        const cm = this.distanceCm;
        if (cm < 400) {
          cpu.addClockEvent(() => {
            this.portC.setPin(3, true);
            cpu.addClockEvent(() => this.portC.setPin(3, false), cm * 58 * MHZ);
          }, 100 * MHZ);
        }
      }
      ddrC = d;
    });
    // lumières WS2812 (PB5) : la durée de chaque impulsion haute dit le bit ; buzzer (PB0) : on compte les fronts
    this.bits = [];
    this.trames = [];
    this.hauts = [];
    let pb5 = 0, montee = 0, pb0 = 0;
    this.fronts = [];
    this.portB.addListener(() => {
      const v = cpu.data[ADR.PORTB];
      const b5 = (v >> 5) & 1, b0 = v & 1;
      if (b5 && !pb5) montee = cpu.cycles;
      if (!b5 && pb5) {
        const h = cpu.cycles - montee;
        this.hauts.push(h);
        this.bits.push(h > 9 ? 1 : 0);
        this.dernierBit = cpu.cycles;
      }
      pb5 = b5;
      if (b0 !== pb0) this.fronts.push(cpu.cycles);
      pb0 = b0;
    });
  }
  // fait tourner la carte ms millisecondes
  tourner(ms) {
    const fin = this.cpu.cycles + ms * 1000 * MHZ;
    const cpu = this.cpu;
    while (cpu.cycles < fin) {
      A.avrInstruction(cpu);
      cpu.tick();
      // une trame de lumières finie (plus de bits depuis 50 µs) : on la range
      if (this.bits.length && cpu.cycles - this.dernierBit > 50 * MHZ) { this.trames.push(this.bits); this.bits = []; }
    }
  }
  // vitesse de chaque roue en %, signée (positif : en avant)
  roues() {
    const d = this.cpu.data;
    const tccr = d[ADR.TCCR0A];
    const g = tccr & 0x80 ? d[ADR.OCR0A] : 0, dr = tccr & 0x20 ? d[ADR.OCR0B] : 0;
    const pct = (x) => Math.round((x * 100) / 255);
    if (this.robot === "mbot") {
      const sensG = (d[ADR.PORTD] >> 7) & 1, sensD = (d[ADR.PORTD] >> 4) & 1;
      return [pct(g) * (sensG ? -1 : 1), pct(dr) * (sensD ? 1 : -1)];
    }
    const sensG = d[ADR.PORTB] & 1, sensD = (d[ADR.PORTD] >> 7) & 1;
    return [pct(g) * (sensG ? -1 : 1), pct(dr) * (sensD ? -1 : 1)];
  }
  // dernière couleur envoyée aux deux lumières : [[r, v, b], [r, v, b]] (ordre WS2812 : vert, rouge, bleu)
  lumieres() {
    const t = this.trames[this.trames.length - 1];
    if (!t) return null;
    const oct = [];
    for (let i = 0; i + 8 <= t.length; i += 8) oct.push(t.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    return [[oct[1], oct[0], oct[2]], [oct[4], oct[3], oct[5]]];
  }
  appuyer(ms) { this.adc.channelValues[7] = 0; this.tourner(ms); this.adc.channelValues[7] = 5; }
  // une touche de la télécommande : signal NEC sur la broche 2 (le récepteur passe à 0 pendant les impulsions), suivi de
  // « repetitions » signaux de répétition (touche gardée enfoncée) ; rend la durée en ms
  telecommande(code, repetitions) {
    const fronts = [];
    let t = 0;
    const bas = (d) => { fronts.push([t, false]); t += d; };
    const haut = (d) => { fronts.push([t, true]); t += d; };
    bas(9000); haut(4500);
    for (const o of [0x00, 0xff, code, ~code & 0xff]) for (let b = 0; b < 8; b++) { bas(562); haut((o >> b) & 1 ? 1687 : 562); }
    bas(562); haut(40000);
    for (let r = 0; r < (repetitions || 0); r++) { bas(9000); haut(2250); bas(562); haut(96000); }
    for (const [quand, niveau] of fronts) this.cpu.addClockEvent(() => this.portD.setPin(2, niveau), Math.round(quand * MHZ) + 1);
    return t / 1000;
  }
  frequence(depuis) {
    const f = this.fronts.filter((c) => c >= depuis);
    if (f.length < 3) return 0;
    return Math.round(((f.length - 1) / 2) / ((f[f.length - 1] - f[0]) / (MHZ * 1e6)));
  }
}

const essai = (titre) => console.log("\n" + titre);

essai("Démarrage");
{
  const r = new Robot("mbot", "robot.arreter()\n");
  r.tourner(30);
  verif("le programme de base se présente sur le port série", r.serie.startsWith("SIP mBot 1"), r.serie.trim());
  verif("moteurs arrêtés", JSON.stringify(r.roues()) === "[0,0]", r.roues());
  const l = r.lumieres();
  verif("lumières éteintes au démarrage (WS2812 décodé)", l && JSON.stringify(l) === "[[0,0,0],[0,0,0]]", l);
  const h = r.hauts.slice(0, 48);
  verif("impulsions WS2812 : 0 → 6 cycles (0,375 µs) haut", h.every((x) => x === 6), [...new Set(h)]);
}

essai("Les déplacements (mBot : M1 gauche monté à l'envers, M2 droite)");
for (const [code, attendu, nom] of [
  ["robot.avancer(50)", [50, 50], "avancer 50 %"],
  ["robot.reculer(60)", [-60, -60], "reculer 60 %"],
  ["robot.tourner(CoteRobot.Gauche, 40)", [-40, 40], "tourner à gauche 40 %"],
  ["robot.tourner(CoteRobot.Droite, 40)", [40, -40], "tourner à droite 40 %"],
  ["robot.roues(30, -70)", [30, -70], "roues gauche 30 % droite -70 %"],
  ["robot.moteur(CoteRobot.Droite, 100)", [0, 100], "roue droite 100 %"],
  ["robot.avancer(50)\nrobot.arreter()", [0, 0], "arrêter"],
  ["robot.reglerRoueGauche(80)\nrobot.avancer(50)", [40, 50], "roue gauche réglée à 80 %, avancer 50 %"],
  ["robot.avancer(150)", [100, 100], "vitesse bornée à 100 %"]
]) {
  const r = new Robot("mbot", code);
  r.tourner(20);
  verif(nom, JSON.stringify(r.roues()) === JSON.stringify(attendu), r.roues());
}
{
  const r = new Robot("mbot", "robot.avancer(50)");
  r.tourner(20);
  const d = r.cpu.data;
  verif("avancer : PWM broche 6 = 127, sens broche 7 bas ; PWM broche 5 = 127, sens broche 4 haut (comme le programme d'usine)",
    d[ADR.OCR0A] === 127 && !(d[ADR.PORTD] & 0x80) && d[ADR.OCR0B] === 127 && !!(d[ADR.PORTD] & 0x10),
    [d[ADR.OCR0A], (d[ADR.PORTD] >> 7) & 1, d[ADR.OCR0B], (d[ADR.PORTD] >> 4) & 1]);
}

essai("Les pauses et les tâches");
{
  const r = new Robot("mbot", "robot.avancer(50)\nbasic.pause(1000)\nrobot.arreter()\n");
  r.tourner(500);
  const a = r.roues();
  r.tourner(600);
  verif("avancer, pause 1000 ms, arrêter : roule à 500 ms, arrêté à 1100 ms", a[0] === 50 && r.roues()[0] === 0, [a, r.roues()]);
}
{
  const code = "let n = 0\nbasic.forever(function () {\n    n += 1\n    serial.writeNumber(n)\n    basic.pause(100)\n})\nbasic.forever(function () {\n    robot.avancer(20)\n})\n";
  const r = new Robot("mbot", code);
  r.tourner(1050);
  const nombres = r.serie.split("\n").filter((x) => /^\d+$/.test(x)).map(Number);
  verif("deux « toujours » en même temps : le compteur avance (≈ 1 toutes les 120 ms) et le robot roule", nombres.length >= 7 && nombres.length <= 10 && r.roues()[0] === 20, nombres.length + " valeurs, roues " + r.roues());
}
{
  const code = "function double (x: number) {\n    return x * 2\n}\nfunction regler (v: number) {\n    let w = v + 5\n    robot.roues(w, double(v))\n}\nregler(20)\n";
  const r = new Robot("mbot", code);
  r.tourner(20);
  verif("fonctions avec paramètres, variable locale et valeur rendue", JSON.stringify(r.roues()) === "[25,40]", r.roues());
}
{
  const code = "let i = 0\nlet s = 0\nfor (let index = 0; index <= 4; index++) {\n    s += index\n}\nwhile (i < 3) {\n    i++\n    if (i == 2) {\n        continue\n    }\n    s += 10\n}\nserial.writeNumber(s)\nserial.writeNumber(17 / 5)\nserial.writeNumber(-17 % 5)\nserial.writeNumber(true && 3 > 2 ? 1 : 0)\n";
  const r = new Robot("mbot", code);
  r.tourner(20);
  const v = r.serie.split("\n").slice(1, 5).join(",");
  verif("boucles pour / tant que / continuer, calculs entiers, conditions", v === "30,3,-2,1", v);
}

essai("Les capteurs");
{
  const code = "basic.forever(function () {\n    if (robot.distance() < 20) {\n        robot.avancer(50)\n    } else {\n        robot.arreter()\n    }\n})\n";
  const r = new Robot("mbot", code);
  r.distanceCm = 12;
  r.tourner(120);
  const a = r.roues()[0];
  r.distanceCm = 60;
  r.tourner(120);
  verif("ultrason (une broche, A3) : 12 cm → avance ; 60 cm → arrêt", a === 50 && r.roues()[0] === 0, [a, r.roues()[0]]);
}
{
  const r = new Robot("mbot", "basic.forever(function () {\n    serial.writeNumber(robot.distance())\n    basic.pause(50)\n})\n");
  r.distanceCm = 37;
  r.tourner(200);
  const v = r.serie.split("\n").filter((x) => /^\d+$/.test(x));
  r.distanceCm = 400;
  r.tourner(200);
  const v2 = r.serie.split("\n").filter((x) => /^\d+$/.test(x));
  verif("distance mesurée 37 cm ; sans écho → 400", v[v.length - 1] === "37" && v2[v2.length - 1] === "400", [v[v.length - 1], v2[v2.length - 1]]);
}
{
  const code = "basic.forever(function () {\n    if (robot.solBlanc(CoteRobot.Gauche)) {\n        robot.roues(-30, 0)\n    } else if (robot.solBlanc(CoteRobot.Droite)) {\n        robot.roues(0, -30)\n    } else if (robot.ligne(CoteRobot.Gauche) && robot.ligne(CoteRobot.Droite)) {\n        robot.avancer(40)\n    }\n})\n";
  const r = new Robot("mbot", code);
  r.tourner(60);
  const a = r.roues();
  r.portB.setPin(1, true);
  r.tourner(60);
  const b = r.roues();
  r.portB.setPin(1, false);
  r.portB.setPin(2, true);
  r.tourner(60);
  verif("suiveur de ligne (port 2) : noir-noir → avance ; blanc à gauche (broche 9) ; blanc à droite (broche 10)",
    JSON.stringify([a, b, r.roues()]) === "[[40,40],[-30,0],[0,-30]]", [a, b, r.roues()]);
}
{
  const r = new Robot("mbot", "basic.forever(function () {\n    serial.writeNumber(robot.luminosite())\n    serial.writeNumber(input.lightLevel())\n    basic.pause(100)\n})\n");
  r.adc.channelValues[6] = 1.25;
  r.tourner(150);
  const v = r.serie.split("\n").filter((x) => /^\d+$/.test(x)).slice(-2).map(Number);
  verif("luminosité (A6) : 1,25 V → 256 (et 64 pour « niveau d'intensité lumineuse »)", Math.abs(v[0] - 256) <= 1 && Math.abs(v[1] - 64) <= 1, v);
}

essai("Le bouton du mBot (A7) = bouton A");
{
  const code = "robot.arreter()\nbasic.forever(function () {\n    if (input.buttonIsPressed(Button.A)) {\n        robot.avancer(50)\n        basic.pause(1000)\n        robot.arreter()\n    }\n})\n";
  const r = new Robot("mbot", code);
  r.tourner(300);
  const avant = r.roues()[0];
  r.appuyer(150);
  r.tourner(300);
  const pendant = r.roues()[0];
  r.tourner(1000);
  verif("tutoriel, mission 1 : attend A, avance 1 s, s'arrête", avant === 0 && pendant === 50 && r.roues()[0] === 0, [avant, pendant, r.roues()[0]]);
}
{
  const r = new Robot("mbot", "let n = 0\ninput.onButtonPressed(Button.A, function () {\n    n += 1\n    robot.avancer(10 * n)\n})\n");
  r.tourner(100);
  r.appuyer(120); r.tourner(100);
  const a = r.roues()[0];
  r.appuyer(120); r.tourner(100);
  const b = r.roues()[0];
  r.appuyer(1300); r.tourner(100);
  verif("« lorsque le bouton A est pressé » : un clic → lancé ; appui long (plus d'1 s) → rien, comme la micro:bit", a === 10 && b === 20 && r.roues()[0] === 20, [a, b, r.roues()[0]]);
}

essai("Lumières et buzzer");
{
  const r = new Robot("mbot", "robot.phares(CouleurPhares.Vert)\n");
  r.tourner(20);
  verif("phares verts : les deux lumières WS2812 (broche 13) en (0, 255, 0)", JSON.stringify(r.lumieres()) === "[[0,255,0],[0,255,0]]", r.lumieres());
  const h = [...new Set(r.hauts)];
  verif("impulsions : 6 cycles pour un 0, 12 cycles (0,75 µs) pour un 1", h.length === 2 && h.includes(6) && h.includes(12), h);
}
{
  const r = new Robot("mbot", "robot.pharesRVB(10, 200, 77)\n");
  r.tourner(20);
  verif("phares rouge 10 vert 200 bleu 77", JSON.stringify(r.lumieres()) === "[[10,200,77],[10,200,77]]", r.lumieres());
}
{
  const r = new Robot("mbot", "music.playTone(440, 500)\nrobot.avancer(30)\n");
  r.tourner(20);
  const t0 = r.cpu.cycles;
  r.tourner(300);
  const f = r.frequence(t0);
  const roule = r.roues()[0];
  r.tourner(300);
  const apres = r.fronts.filter((c) => c > r.cpu.cycles - 100 * 1000 * MHZ).length;
  verif("buzzer (broche 8) : 440 Hz pendant 500 ms, puis silence, puis le robot avance", Math.abs(f - 440) <= 3 && roule === 0 && apres === 0 && r.roues()[0] === 30, f + " Hz, roues pendant le son " + roule);
}
{
  const r = new Robot("mbot", "music.playTone(Note.C5, music.beat(BeatFraction.Half))\n");
  const t0 = r.cpu.cycles;
  r.tourner(200);
  verif("note Do5 (523 Hz), un demi-temps", Math.abs(r.frequence(t0) - 523) <= 3, r.frequence(t0) + " Hz");
}

essai("Musique de MakeCode 9 (blocs « jouer »), tempo, mélodies");
{
  const r = new Robot("mbot", "music.play(music.tonePlayable(Note.A, music.beat(BeatFraction.Whole)), music.PlaybackMode.UntilDone)\nrobot.avancer(30)\n");
  const t0 = r.cpu.cycles;
  r.tourner(450);
  const pendant = r.roues()[0], f = r.frequence(t0);
  r.tourner(150);
  verif("jouer tonalité La pendant 1 temps (jusqu'à la fin) : 440 Hz 500 ms, puis le robot avance", Math.abs(f - 440) <= 3 && pendant === 0 && r.roues()[0] === 30, f + " Hz");
}
{
  const r = new Robot("mbot", "music.play(music.tonePlayable(262, 500), music.PlaybackMode.InBackground)\nrobot.avancer(30)\n");
  const t0 = r.cpu.cycles;
  r.tourner(100);
  const roule = r.roues()[0];
  r.tourner(300);
  const f = r.frequence(t0);
  r.tourner(300);
  const apres = r.fronts.filter((c) => c > r.cpu.cycles - 150 * 1000 * MHZ).length;
  verif("… en fond : le robot avance pendant le son, qui s'arrête au bout de 500 ms", roule === 30 && Math.abs(f - 262) <= 3 && apres === 0, [roule, f, apres]);
}
{
  const r = new Robot("mbot", "music.play(music.stringPlayable(\"C D E F - C5 \", 240), music.PlaybackMode.UntilDone)\nrobot.avancer(30)\n");
  const t0 = r.cpu.cycles, q = 250 * 1000 * MHZ;
  r.tourner(1600);
  const dans = (i) => { const f = r.fronts.filter((c) => c >= t0 + i * q + 320000 && c < t0 + (i + 1) * q - 320000); return f.length < 3 ? 0 : Math.round(((f.length - 1) / 2) / ((f[f.length - 1] - f[0]) / (MHZ * 1e6))); };
  const freqs = [0, 1, 2, 3, 4, 5].map(dans);
  verif("mélodie « C D E F - C5 » à 240 bpm : 262, 294, 330, 349, silence, 523 Hz, 250 ms chacune",
    [262, 294, 330, 349, 0, 523].every((x, i) => Math.abs(freqs[i] - x) <= 4) && r.roues()[0] === 30, freqs);
}
{
  const r = new Robot("mbot", "music.setTempo(60)\nserial.writeNumber(music.beat(BeatFraction.Half))\nmusic.changeTempoBy(60)\nserial.writeNumber(music.tempo())\nserial.writeNumber(music.beat(BeatFraction.Double))\n");
  r.tourner(30);
  const v = r.serie.split("\n").slice(1, 4).join(",");
  verif("tempo 60 : un demi-temps = 500 ms ; + 60 → 120 bpm, 2 temps = 1000 ms", v === "500,120,1000", v);
}
{
  const r = new Robot("mbot", "music.play(music.stringPlayable(\"C G \", 600), music.PlaybackMode.LoopingInBackground)\nbasic.pause(1000)\nmusic.stopAllSounds()\n");
  const t0 = r.cpu.cycles;
  r.tourner(900);
  const joue = r.frequence(t0) > 0;
  r.tourner(400);
  const apres = r.fronts.filter((c) => c > r.cpu.cycles - 250 * 1000 * MHZ).length;
  verif("mélodie en boucle, puis « arrêter tous les sons » : elle s'arrête", joue && apres === 0, [joue, apres]);
}

essai("Les phares un par un, la télécommande");
{
  const r = new Robot("mbot", "robot.phare(CoteRobot.Gauche, CouleurPhares.Bleu)\n");
  r.tourner(20);
  verif("phare à gauche bleu : la lumière 2 (gauche) seule", JSON.stringify(r.lumieres()) === "[[0,0,0],[0,0,255]]", r.lumieres());
  const r2 = new Robot("mbot", "robot.phareRVB(CoteRobot.Droite, 1, 2, 3)\n");
  r2.tourner(20);
  verif("phare à droite rouge 1 vert 2 bleu 3 : la lumière 1 (droite) seule", JSON.stringify(r2.lumieres()) === "[[1,2,3],[0,0,0]]", r2.lumieres());
}
{
  const code = "robot.surTouche(ToucheTelecommande.Haut, function () {\n    robot.avancer(50)\n})\nrobot.surTouche(ToucheTelecommande.Bas, function () {\n    robot.reculer(50)\n})\nrobot.surToucheQuelconque(function () {\n    serial.writeNumber(robot.codeTouche())\n})\n";
  const r = new Robot("mbot", code);
  r.tourner(50);
  r.tourner(r.telecommande(64) + 20);
  const a = r.roues();
  r.tourner(r.telecommande(25) + 20);
  const b = r.roues();
  r.tourner(r.telecommande(13) + 20);
  const n = r.serie.split("\n").filter((x) => /^\d+$/.test(x)).join(",");
  verif("télécommande Makeblock : ▲ → avance, ▼ → recule (signal NEC sur la broche 2)", JSON.stringify([a, b]) === "[[50,50],[-50,-50]]", [a, b]);
  verif("« lorsqu'une touche est pressée » + « code de la touche » : 64, 25, 13", n === "64,25,13", n);
}
{
  const code = "basic.forever(function () {\n    if (robot.toucheEnfoncee(ToucheTelecommande.A)) {\n        robot.avancer(30)\n    } else {\n        robot.arreter()\n    }\n})\n";
  const r = new Robot("mbot", code);
  r.tourner(50);
  const d = r.telecommande(69, 5);
  r.tourner(300);
  const pendant = r.roues()[0];
  r.tourner(d - 300 + 300);
  verif("touche A gardée enfoncée (5 répétitions) : roule ; relâchée : s'arrête", pendant === 30 && r.roues()[0] === 0, [pendant, r.roues()[0]]);
}

essai("Le programme final du tutoriel sumo");
{
  // le tutoriel tel que le mBot le reçoit (comme outils/robots/construire.py : les passages des autres robots enlevés)
  const tuto = fs.readFileSync(path.join(RACINE, "outils/robots/tuto-sumo.md"), "utf8")
    .replace(/<!-- robots: ([a-z, ]+) -->\n([\s\S]*?)<!-- \/robots -->\n/g, (t, r, dedans) => (r.split(",").map((x) => x.trim()).includes("mbot") ? dedans : ""));
  const blocs = [...tuto.matchAll(/```blocks\n([\s\S]*?)```/g)].map((m) => m[1]);
  const final = blocs[blocs.length - 1];
  const r = new Robot("mbot", final);
  r.distanceCm = 30;
  r.tourner(300);
  const attend = r.roues()[0];
  r.appuyer(150);
  r.tourner(4000);
  const pendant = r.roues()[0];
  r.tourner(1500);
  const charge = r.roues();
  const vert = r.lumieres();
  r.portB.setPin(1, true);
  r.tourner(150);
  const bord = r.roues();
  verif("le programme final est celui du mBot (compte à rebours avec les phares)", /CouleurPhares\.Eteints/.test(final) && !/showNumber|obstacle/.test(final));
  verif("attend A, compte à rebours de 5 s sans bouger", attend === 0 && pendant === 0, [attend, pendant]);
  verif("adversaire à 30 cm : il charge à 100 %, phares verts", JSON.stringify(charge) === "[100,100]" && JSON.stringify(vert[0]) === "[0,255,0]", [charge, vert && vert[0]]);
  verif("bord blanc à gauche : il recule, phares rouges", JSON.stringify(bord) === "[-80,-80]" && JSON.stringify(r.lumieres()[0]) === "[255,0,0]", [bord, r.lumieres() && r.lumieres()[0]]);
  verif("taille du code de l'élève", r.prog.length < 600, r.prog.length + " octets");
}

essai("Les programmes tout prêts du mBot : départ de « Programmer librement », « Tester le robot »");
{
  const r = new Robot("mbot", fs.readFileSync(path.join(RACINE, "outils/robots/depart.ts"), "utf8"));
  r.tourner(100);
  verif("programme de départ : traduit, robot arrêté", r.roues()[0] === 0 && !/ERREUR/.test(r.serie));
}
{
  const r = new Robot("mbot", fs.readFileSync(path.join(RACINE, "outils/robots/test-mbot.ts"), "utf8"));
  const t0 = r.cpu.cycles;
  r.tourner(60);
  const vert = r.lumieres();
  r.tourner(200);
  const f0 = r.frequence(t0);
  r.appuyer(150);
  const t1 = r.cpu.cycles;
  r.tourner(200);
  const f1 = r.frequence(t1);
  r.tourner(700);
  const roule = r.roues(), blanc = r.lumieres();
  verif("au démarrage : phares verts et un bip (Do 523 Hz)", JSON.stringify(vert) === "[[0,255,0],[0,255,0]]" && Math.abs(f0 - 523) <= 4, [vert, f0]);
  verif("un appui sur le bouton : 1 bip (880 Hz), puis le test 1 : il avance, phares blancs", Math.abs(f1 - 880) <= 6 && JSON.stringify(roule) === "[50,50]" && JSON.stringify(blanc[0]) === "[255,255,255]", [f1, roule, blanc]);
  r.tourner(3800);                           // fin du test 1
  r.appuyer(150); r.tourner(4000);           // test 2 : 2 bips, puis les couleurs (3,5 s)
  r.appuyer(150); r.tourner(1500);           // test 3 : 3 bips, puis la distance
  r.appuyer(150); r.tourner(1700);           // test 4 : 4 bips, puis les capteurs de sol
  r.portB.setPin(1, true);
  r.tourner(200);
  verif("test 4 : chaque phare montre son capteur de sol (blanc à gauche → rouge, noir à droite → vert)", JSON.stringify(r.lumieres()) === "[[0,255,0],[255,0,0]]", r.lumieres());
  r.appuyer(150); r.tourner(2700);           // test 5 : 5 bips, puis la télécommande (rien sans touche)
  r.appuyer(150); r.tourner(3300);           // test 6 : 6 bips, puis le capteur de lumière
  // un bip court, puis un silence : la note se lit sur la demi-période la plus fréquente (pas sur toute la fenêtre)
  const note = (depuis) => {
    const f = r.fronts.filter((c) => c >= depuis), d = [];
    for (let i = 1; i < f.length; i++) d.push(f[i] - f[i - 1]);
    d.sort((x, y) => x - y);
    return d.length > 10 ? Math.round(MHZ * 1e6 / (2 * d[Math.floor(d.length / 2)])) : 0;
  };
  r.adc.channelValues[6] = 1.25;             // 256
  r.tourner(400);
  let t = r.cpu.cycles; r.tourner(1000); const clair = note(t);
  r.adc.channelValues[6] = 0.1;              // 20 : le capteur caché
  r.tourner(400);
  t = r.cpu.cycles; r.tourner(1000); const sombre = note(t);
  verif("test 6 : le bip suit la lumière (A6 à 1,25 V → 200 + 256 = 456 Hz ; caché, 0,1 V → 220 Hz)", Math.abs(clair - 456) <= 6 && Math.abs(sombre - 220) <= 4, [clair, sombre]);
}

essai("Les erreurs");
{
  let m = "";
  try { SA.traduire(ts, "robot.avancer(50)\nradio.sendNumber(4)\n", "mbot"); } catch (e) { m = e.message; }
  verif("bloc inconnu : message pour l'élève, avec la catégorie", /radio\.sendNumber » \(catégorie Radio\) ne marche pas sur le mBot : enlève-le \(ligne 2/.test(m), m);
  try { SA.traduire(ts, "led.plot(1, 1)\n", "mbot"); m = ""; } catch (e) { m = e.message; }
  verif("bloc LED : le mBot n'a pas d'écran", /n'a pas d'écran/.test(m), m);
  try { SA.traduire(ts, "robot.surTouche(ToucheTelecommande.A, function () {\n})\n", "rover"); m = ""; } catch (e) { m = e.message; }
  verif("télécommande sur le Rover : pas de récepteur", /pas de récepteur/.test(m), m);
  try { SA.traduire(ts, "music.play(music.builtInPlayableMelody(Melodies.Dadadadum), music.PlaybackMode.UntilDone)\n", "mbot"); m = ""; } catch (e) { m = e.message; }
  verif("mélodie toute faite : pas sur le mBot", /builtInPlayableMelody.*catégorie Musique/.test(m), m);
  try { SA.traduire(ts, "basic.forever(function () {\n    if (input.buttonIsPressed(Button.B)) {\n    }\n})\n", "mbot"); m = ""; } catch (e) { m = e.message; }
  verif("bouton B : le mBot n'a qu'un bouton", /n'a qu'un bouton/.test(m), m);
  try { SA.traduire(ts, "basic.showString(\"a\" + \"b\")\n", "mbot"); m = ""; } catch (e) { m = e.message; }
  verif("texte calculé : refusé", /ne marche pas/.test(m), m);
}
{
  const r = new Robot("mbot", "function f (n: number): number {\n    return f(n + 1)\n}\nrobot.avancer(50)\nbasic.pause(100)\nf(0)\n");
  r.tourner(400);
  verif("trop d'appels imbriqués : arrêt propre (moteurs coupés, message ERREUR 3)", /ERREUR 3/.test(r.serie) && JSON.stringify(r.roues()) === "[0,0]", r.serie.trim().split("\n").pop());
}
{
  const r = new Robot("mbot", "robot.avancer(50)\n");
  r.cpu.progBytes[SA.PROG + 16] ^= 0xff;
  r.tourner(30);
  verif("code abîmé (somme de contrôle fausse) : il ne l'exécute pas", /PAS DE PROGRAMME/.test(r.serie) && r.roues()[0] === 0, r.serie.trim());
}

essai("Le Rover (DFRobotShop Rover V2 : chenilles et lumière, pas encore de capteur)");
{
  const r = new Robot("rover", "robot.tourner(CoteRobot.Gauche, 60)\n");
  r.tourner(20);
  const d = r.cpu.data;
  verif("se présente : « SIP Rover 1 »", r.serie.startsWith("SIP Rover 1"), r.serie.trim());
  verif("tourner à gauche → gauche en arrière (broche 8 haute), droite en avant (broche 7 basse), PWM 6 et 5",
    JSON.stringify(r.roues()) === "[-60,60]" && (d[ADR.PORTB] & 1) === 1 && !(d[ADR.PORTD] & 0x80), r.roues());
}
for (const [code, attendu, nom] of [
  ["robot.avancer(60)", [60, 60], "avancer 60 % : les deux sens à 0 (comme les exemples de DFRobot)"],
  ["robot.reculer(60)", [-60, -60], "reculer 60 %"],
  ["robot.tourner(CoteRobot.Droite, 50)", [50, -50], "tourner à droite"],
  ["robot.reglerRoueDroite(90)\nrobot.avancer(50)", [50, 45], "roue droite réglée à 90 %"]
]) {
  const r = new Robot("rover", code);
  r.tourner(20);
  verif(nom, JSON.stringify(r.roues()) === JSON.stringify(attendu), r.roues());
}
{
  const r = new Robot("rover", "robot.avancer(60)\n");
  r.tourner(20);
  const d = r.cpu.data;
  verif("avancer : PWM 153 sur les broches 6 et 5, broches de sens 8 et 7 basses", d[ADR.OCR0A] === 153 && d[ADR.OCR0B] === 153 && !(d[ADR.PORTB] & 1) && !(d[ADR.PORTD] & 0x80));
  const l = new Robot("rover", "robot.allumerLumiere()\nbasic.pause(200)\nrobot.eteindreLumiere()\n");
  l.tourner(100);
  const allumee = !!(l.cpu.data[ADR.PORTB] & 0x20);
  l.tourner(200);
  verif("allumer puis éteindre la lumière « L » (broche 13)", allumee && !(l.cpu.data[ADR.PORTB] & 0x20));
}
{
  const r = new Robot("rover", fs.readFileSync(path.join(RACINE, "outils/robots/test-rover.ts"), "utf8"));
  const etats = [];
  for (let i = 0; i < 38; i++) { r.tourner(250); etats.push([r.roues().join(","), r.cpu.data[ADR.PORTB] & 0x20 ? 1 : 0]); }
  const pendant = etats.slice(0, 11), lumiere = new Set(pendant.map((e) => e[1]));
  verif("« Tester le robot » : 3 s de clignotement sans bouger (le temps de le poser)", pendant.every((e) => e[0] === "0,0") && lumiere.has(0) && lumiere.has(1));
  const suite = etats.map((e) => e[0]).filter((e, i, t) => e !== t[i - 1]);
  verif("puis avance, recule, tourne à gauche, tourne à droite, s'arrête, lumière allumée",
    suite.join(" ") === "0,0 60,60 0,0 -60,-60 0,0 -60,60 0,0 60,-60 0,0" && etats[etats.length - 1][1] === 1, suite.join(" "));
}
{
  const r = new Robot("rover", fs.readFileSync(path.join(RACINE, "outils/robots/depart.ts"), "utf8"));
  r.tourner(100);
  verif("programme de départ de « Programmer librement » : traduit, arrêté", r.roues()[0] === 0 && !/ERREUR/.test(r.serie));
}
{
  let m = "";
  try { SA.traduire(ts, "music.play(music.tonePlayable(262, 500), music.PlaybackMode.UntilDone)\n", "rover"); } catch (e) { m = e.message; }
  verif("musique sur le Rover : pas de buzzer", /pas de buzzer.*Musique/.test(m), m);
  try { SA.traduire(ts, "basic.forever(function () {\n    if (robot.distance() < 20) {\n        robot.arreter()\n    }\n})\n", "rover"); m = ""; } catch (e) { m = e.message; }
  verif("capteur sur le Rover : « pas encore de capteur »", /pas encore de capteur.*robot\.distance/.test(m), m);
  try { SA.traduire(ts, "input.onButtonPressed(Button.A, function () {\n    robot.avancer(50)\n})\n", "rover"); m = ""; } catch (e) { m = e.message; }
  verif("bouton sur le Rover : il démarre quand on l'allume", /pas de bouton \(son programme démarre quand on l'allume\)/.test(m), m);
}

console.log(`\n${ok} vérifications réussies, ${ko} échec${ko > 1 ? "s" : ""}`);
process.exit(ko ? 1 : 0);
