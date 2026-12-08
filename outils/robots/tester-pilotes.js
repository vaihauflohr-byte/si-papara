// Banc d'essai sans robot : une micro:bit simulée qui note tout ce que NOS blocs Robot envoient au robot (I2C, broches).
// Les valeurs attendues sont celles des extensions officielles des fabricants, relevées à la main dans leur code
// (pxt-k-bit de Keyestudio, pxt-maqueen de DFRobot, mecanum_robot_v2 de Keyestudio) et dans la documentation Keyestudio
// du KS0426 et du KS4034 :
// seul notre code est exécuté ici.
// Lancer (depuis la racine du dépôt ; il faut le paquet npm « typescript », par exemple dans un dossier à part) :
//   NODE_PATH=<dossier>/node_modules node outils/robots/tester-pilotes.js
const ts = require("typescript");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const os = require("os");
const COUPE = new Error("un tour de la boucle de fond");
const PROTO = require(path.join(__dirname, "..", "..", "assets", "telecommande-protocole.js"));
// un tampon MakeCode (Buffer) : des octets, lus et écrits en entiers ou en nombres à virgule
const FORMATS = { 1: ["Int8", 1], 2: ["Uint8", 1], 3: ["Int16", 2], 4: ["Uint16", 2], 5: ["Int32", 4], 13: ["Float32", 4] };
class Tampon extends Uint8Array {
  setNumber(f, o, v) { const [t] = FORMATS[f]; new DataView(this.buffer, this.byteOffset)["set" + t](o, t.startsWith("Float") ? v : Math.trunc(v), true); }
  getNumber(f, o) { const [t] = FORMATS[f]; return new DataView(this.buffer, this.byteOffset)["get" + t](o, true); }
  toHex() { return Array.from(this, (x) => x.toString(16).padStart(2, "0")).join(""); }
  toString() { return new TextDecoder().decode(this); }
}

const BROCHES = {}; for (let i = 0; i <= 20; i++) BROCHES["P" + i] = 100 + i;
const nomBroche = (b) => Object.keys(BROCHES).find((k) => BROCHES[k] === b) || String(b);

// « shim=TD_NOOP » : sur le robot, ces fonctions n'existent pas (MakeCode enlève leurs appels) ; dans le simulateur, elles
// marchent. Mode « robot » : on vide leur corps, comme sur la vraie micro:bit.
function source(fichier, mode) {
  let src = fs.readFileSync(fichier, "utf8");
  if (mode === "robot") src = src.replace(/(\/\/% shim=TD_NOOP\n\s*function \w+\([^)]*\): void \{)[\s\S]*?\n    \}/g, "$1 }");
  return src;
}

function microbit(fichier, preparer, mode) {
  mode = mode || "robot";
  const M = { journal: [], pca: new Array(256).fill(0), pointeur: {}, maqueen: {}, stc: {}, ecran: true, servos: [], entrees: {}, sorties: {}, impulsion: 0, version: "2", attentePulse: null,
    envois: [], surReception: null, surImpulsion: {}, duree: 0, tirage: {}, evenements: [], ecoutes: [], barrette: null, temps: 0, tirages: {},
    fonds: [], couper: 0, micros: 0, lecturesMicros: 0, cartes: null, retard: {}, radio: { groupe: null, puissance: null, recu: null, envoyes: [] }, serie: [], surSerie: null, entreeSerie: "", toujours: [] };
  M.pca[0x00] = 0x11;   // PCA9685 au démarrage : en veille (SLEEP), comme le vrai circuit
  M.pca47 = new Array(256).fill(0); M.pca47[0x00] = 0x11;   // celui du Mecanum V1 (0x47)
  const g = {
    DigitalPin: BROCHES, AnalogPin: BROCHES,
    PulseValue: { High: 1, Low: 0 }, PinPullMode: { PullDown: 0, PullUp: 1, PullNone: 2 },
    NumberFormat: { Int8LE: 1, UInt8LE: 2, Int16LE: 3, UInt16LE: 4, Int32LE: 5, UInt8BE: 7, Float32LE: 13 },
    pins: {
      createBuffer: (n) => new Uint8Array(n),
      // la réponse de la carte : 0 (elle a répondu) ; -1010 (MICROBIT_I2C_ERROR : personne à cette adresse) si
      // M.cartes ne la contient pas, ou tant que M.retard[adr] > 0 (la carte s'allume encore) ; rien dans le simulateur de
      // MakeCode (sa fonction ne renvoie rien)
      i2cWriteBuffer: (adr, o) => {
        M.journal.push("i2c " + adr.toString(16) + " " + Array.from(o).join(","));
        if (mode === "robot" && M.retard[adr] > 0) { M.retard[adr]--; return -1010; }
        if (mode === "robot" && M.cartes && M.cartes.indexOf(adr) < 0) return -1010;
        if (adr === 0x43) for (let i = 1; i < o.length; i++) M.pca[(o[0] + i - 1) & 0xff] = o[i];
        if (adr === 0x47) for (let i = 1; i < o.length; i++) M.pca47[(o[0] + i - 1) & 0xff] = o[i];   // Mecanum V1
        if (adr === 0x10 && o.length === 3) M.maqueen[o[0]] = [o[1], o[2]];
        if (adr === 0x30 && o.length === 2) M.stc[o[0]] = o[1];          // Mecanum : le STC15, [registre, valeur]
        return mode === "robot" ? 0 : undefined;
      },
      i2cWriteNumber: (adr, v) => { M.pointeur[adr] = v & 0xff; },
      i2cReadNumber: (adr) => (adr === 0x43 ? M.pca[M.pointeur[adr] || 0] : adr === 0x47 ? M.pca47[M.pointeur[adr] || 0] : 0),
      digitalWritePin: (b, v) => {
        const u = M.ultrason || ["P14", "P15"];          // déclenchement, écho (Keyestudio ; Mecanum : P15, P16)
        if (M.echoApresImpulsion && nomBroche(b) === u[0] && v === 0 && M.sorties[u[0]] === 1) M.entrees[u[1]] = 1;
        M.sorties[nomBroche(b)] = v; M.journal.push("ecrit " + nomBroche(b) + "=" + v);
      },
      digitalReadPin: (b) => (M.entrees[nomBroche(b)] != null ? M.entrees[nomBroche(b)] : 1),
      analogReadPin: (b) => (M.entrees[nomBroche(b)] != null ? M.entrees[nomBroche(b)] : 512),
      pulseIn: (b, niveau, max) => { M.journal.push("pulseIn " + nomBroche(b) + " " + (niveau ? "haut" : "bas") + " max " + max); return M.impulsion; },
      setPull: (b, mode) => { M.tirages[nomBroche(b)] = ["bas", "haut", "aucun"][mode]; },
      onPulsed: (b, niveau, f) => { M.surImpulsion[nomBroche(b) + (niveau ? " haut" : " bas")] = f; },
      pulseDuration: () => M.duree,
      servoWritePin: (b, angle) => { M.servos.push([nomBroche(b), angle]); }
    },
    light: { sendWS2812Buffer: (buf, b) => { M.barrette = { broche: nomBroche(b), octets: Array.from(buf) }; } },
    EventBusValue: { MICROBIT_EVT_ANY: 0 },
    control: {
      waitMicros: (us) => M.journal.push("attend " + us + " µs"), hardwareVersion: () => M.version,
      deviceSerialNumber: () => 4242, deviceName: () => "zogev", inBackground: (f) => { M.fonds.push(f); },
      micros: () => { M.lecturesMicros++; return (M.micros = (M.micros + 100) & 0x3fffffff); },  // +100 µs par lecture ; repart de 0 après 2^30 µs, comme sur la micro:bit
      createBuffer: (n) => new Tampon(n),
      raiseEvent: (src, v) => { M.evenements.push([src, v]); for (const e of M.ecoutes) if (e[0] === src && (e[1] === 0 || e[1] === v)) e[2](); },
      onEvent: (src, v, f) => { M.ecoutes.push([src, v, f]); },
      simmessages: {
        send: (canal, buf) => M.envois.push({ canal, json: JSON.parse(buf.toString()) }),
        onReceived: (canal, f) => { if (canal === "robot") M.surReception = f; }
      }
    },
    Buffer: { fromUTF8: (t) => Tampon.from(new TextEncoder().encode(t)) },
    // hex`0a1b…` : un tampon lu en flash (tables du pilote)
    hex: (morceaux) => Tampon.from(morceaux.raw.join("").replace(/\s/g, "").match(/../g).map((h) => parseInt(h, 16))),
    basic: {
      // « tour » : la boucle de fond tourne jusqu'à sa n-ième pause
      pause: (ms) => { M.journal.push("pause " + ms + " ms"); if (M.couper && --M.couper === 0) throw COUPE; },
      showString: (t) => M.journal.push("défile " + t), showLeds: () => M.journal.push("écran"), forever: (f) => M.toujours.push(f),
      showIcon: (i) => M.journal.push("icône " + i)
    },
    IconNames: { No: "✘", Yes: "✔" },
    led: { toggle: () => {}, unplot: () => {}, enable: (v) => { M.ecran = v; M.journal.push("écran " + (v ? "allumé" : "éteint")); } },
    randint: (a) => a,
    radio: {
      setGroup: (g) => { M.radio.groupe = g; }, setTransmitPower: (p) => { M.radio.puissance = p; },
      onReceivedBuffer: (f) => { M.radio.recu = f; }, sendBuffer: (b) => { M.radio.envoyes.push(Uint8Array.from(b)); }
    },
    serial: {
      delimiters: (d) => d, redirectToUSB: () => {}, setBaudRate: () => {}, setRxBufferSize: () => {}, setTxBufferSize: () => {},
      writeLine: (t) => M.serie.push(t), onDataReceived: (d, f) => { M.surSerie = f; },
      readUntil: (d) => { const i = M.entreeSerie.indexOf(d); const l = M.entreeSerie.slice(0, i); M.entreeSerie = M.entreeSerie.slice(i + d.length); return l; }
    },
    BaudRate: { BaudRate115200: 115200 },
    Delimiters: { NewLine: "\n" },
    input: { lightLevel: () => 128, runningTime: () => M.temps },
    Math: Object.assign(Object.create(Math), {
      map: (v, a, b, c, d) => ((v - a) * (d - c)) / (b - a) + c,
      constrain: (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v),
      idiv: (a, b) => (a / b) | 0,
      randomRange: (a, b) => a + Math.floor(Math.random() * (b - a + 1))
    })
  };
  const ctx = vm.createContext(g);
  const js = ts.transpileModule(source(fichier, mode), { compilerOptions: { target: ts.ScriptTarget.ES2017, module: ts.ModuleKind.None } }).outputText;
  vm.runInContext(js, ctx, { filename: fichier });
  if (preparer) preparer(M);
  M.lancer = (code) => vm.runInContext(code, ctx);
  // télécommande : un paquet radio du relais ; un tour de la dernière boucle de fond (après sa pause de départ)
  M.ordre = (type, a, b, numero, serie) => M.radio.recu(Tampon.from(PROTO.ordre(serie == null ? 4242 : serie, type, a, b, numero)));
  M.tour = () => { M.couper = 2; try { M.fonds[M.fonds.length - 1](); } catch (e) { if (e !== COUPE) throw e; } finally { M.couper = 0; } };
  M.ligneSerie = (l) => { M.entreeSerie += l + "\n"; M.surSerie(); };
  M.voie = (n) => M.pca[0x08 + 4 * n] | ((M.pca[0x09 + 4 * n] & 0x0f) << 8);
  M.voies = (L) => L.map((n) => M.voie(n));
  M.voies47 = (L) => L.map((n) => M.pca47[0x08 + 4 * n] | ((M.pca47[0x09 + 4 * n] & 0x0f) << 8));
  M.ecrits = () => M.journal.filter((l) => /^(ecrit|attend|pause|pulseIn)/.test(l)).join(" ; ");
  M.dernier = () => (M.envois.length ? M.envois[M.envois.length - 1].json : null);
  // un signal de télécommande (NEC) sur P16 : chaque impulsion (0,56 ms) puis son silence, comme le récepteur les mesure
  M.signal = (paires) => { const r = M.recepteur || "P16"; for (const [a, b] of paires) { M.duree = a; M.surImpulsion[r + " bas"](); M.duree = b; M.surImpulsion[r + " haut"](); } };
  // Mecanum : les registres des quatre roues (0x01 à 0x08) et des deux phares (0x09, 0x0a) du STC15
  M.regs = (L) => L.map((r) => (M.stc[r] == null ? null : M.stc[r]));
  M.repondre = (sol, distance) => M.surReception({ toString: () => JSON.stringify({ type: "sensors", id: "x", deviceId: 4242, lineDetectors: sol, obstacleDistance: distance }) });
  return M;
}

let ok = 0, ko = 0;
function attendu(nom, obtenu, voulu, note) {
  const A = JSON.stringify(obtenu), B = JSON.stringify(voulu);
  if (A === B) { ok++; console.log("  OK   " + nom + "  " + A + (note ? "   — " + note : "")); }
  else { ko++; console.log("  ÉCART " + nom + "\n        nos blocs : " + A + "\n        attendu   : " + B + (note ? "\n        " + note : "")); }
}

// =====================================================================
const PK = path.join(__dirname, "pilote-keyestudio.ts");
console.log("\nROBOT KEYESTUDIO (KS0426) — attendu : extension officielle pxt-k-bit, documentation Keyestudio");
console.log("  voies du PCA9685 (0x43) : 0 sens gauche, 1 vitesse gauche, 2 sens droite, 3 vitesse droite (sens : 0 avant, 4095 arrière)");
const KS = (ordres, prep) => { const m = microbit(PK, prep); m.r = m.lancer(ordres); return m; };
// k_Bit.run / k_Bit.Motor : vitesse = Math.map(v, 0, 100, 0, 4095), écrite en entier (2047,5 → 2047)
attendu("avancer 50 %   (k_Bit.run(RunForward, 50))", KS("robot.avancer(50)").voies([0, 1, 2, 3]), [0, 2047, 0, 2047]);
attendu("avancer 100 %  (k_Bit.run(RunForward, 100))", KS("robot.avancer(100)").voies([0, 1, 2, 3]), [0, 4095, 0, 4095]);
attendu("reculer 60 %   (k_Bit.run(RunBack, 60))", KS("robot.reculer(60)").voies([0, 1, 2, 3]), [4095, 2457, 4095, 2457]);
attendu("roue gauche −30 %  (k_Bit.Motor(LeftSide, Back, 30))", KS("robot.moteur(CoteRobot.Gauche, -30)").voies([0, 1]), [4095, 1228]);
attendu("roue droite 70 %   (k_Bit.Motor(RightSide, Forward, 70))", KS("robot.moteur(CoteRobot.Droite, 70)").voies([2, 3]), [0, 2866]);
attendu("roues gauche 20 % droite −80 %", KS("robot.roues(20, -80)").voies([0, 1, 2, 3]), [0, 819, 4095, 3276]);
attendu("tourner à gauche 40 %  (k_Bit.run(TurnLeft, 40) : 4095, 1638, 500, 1638)", KS("robot.tourner(CoteRobot.Gauche, 40)").voies([0, 1, 2, 3]), [4095, 1638, 0, 1638],
  "k-bit met 500 sur le sens de la roue qui avance (marche avant hachée) ; nous, 0 : marche avant franche");
attendu("tourner à droite 40 % (k_Bit.run(TurnRight, 40) : 500, 1638, 4095, 1638)", KS("robot.tourner(CoteRobot.Droite, 40)").voies([0, 1, 2, 3]), [0, 1638, 4095, 1638]);
attendu("arrêter  (k_Bit.carStop : vitesses à 0)", KS("robot.avancer(50); robot.arreter()").voies([1, 3]), [0, 0]);
{ const m = KS("robot.avancer(10)");
  attendu("circuit réveillé (MODE1 = 0xA1) et 50 Hz (PRESCALE = 121), comme init_PCA9685 de k-bit", [m.pca[0x00], m.pca[0xfe]], [0xa1, 121]); }
console.log("  phares : voies 6 rouge, 5 vert, 4 bleu, allumés à 0 (k_Bit.Led avec LED_brightness(255))");
attendu("phares rouge", KS("robot.phares(CouleurPhares.Rouge)").voies([6, 5, 4]), [0, 4095, 4095]);
attendu("phares vert", KS("robot.phares(CouleurPhares.Vert)").voies([6, 5, 4]), [4095, 0, 4095]);
attendu("phares bleu", KS("robot.phares(CouleurPhares.Bleu)").voies([6, 5, 4]), [4095, 4095, 0]);
attendu("phares blanc", KS("robot.phares(CouleurPhares.Blanc)").voies([6, 5, 4]), [0, 0, 0]);
attendu("phares éteints (k_Bit.OFFLed)", KS("robot.phares(CouleurPhares.Rouge); robot.phares(CouleurPhares.Eteints)").voies([6, 5, 4]), [4095, 4095, 4095]);
attendu("phares rouge 255 vert 128 bleu 0 (k_Bit.SetLed : 0, 2039, 4095)", KS("robot.pharesRVB(255, 128, 0)").voies([6, 5, 4]).map((v) => Math.round(v / 8)), [0, 255, 512], "à 1/4096 près (2040 au lieu de 2039)");
attendu("phares éteints au démarrage", KS("robot.avancer(50)").voies([6, 5, 4]), [4095, 4095, 4095], "k-bit les laisse allumés en blanc au démarrage");
console.log("  capteurs (doc Keyestudio : obstacle P2 gauche / P11 droite, 0 = obstacle ; ligne P13 gauche / P12 droite, 1 = noir)");
attendu("obstacle à gauche quand P2 = 0", KS("robot.obstacle(CoteRobot.Gauche)", (m) => { m.entrees.P2 = 0; }).r, true);
attendu("pas d'obstacle à gauche quand P2 = 1", KS("robot.obstacle(CoteRobot.Gauche)", (m) => { m.entrees.P2 = 1; }).r, false);
attendu("obstacle à droite quand P11 = 0", KS("robot.obstacle(CoteRobot.Droite)", (m) => { m.entrees.P11 = 0; }).r, true);
attendu("sol noir à gauche quand P13 = 1", KS("robot.ligne(CoteRobot.Gauche)", (m) => { m.entrees.P13 = 1; m.entrees.P12 = 0; }).r, true);
attendu("sol noir à droite quand P12 = 1", KS("robot.ligne(CoteRobot.Droite)", (m) => { m.entrees.P12 = 1; m.entrees.P13 = 0; }).r, true);
attendu("sol blanc à gauche quand P13 = 0", KS("robot.solBlanc(CoteRobot.Gauche)", (m) => { m.entrees.P13 = 0; }).r, true);
attendu("luminosité = lecture de P1 (k_Bit.PH)", KS("robot.luminosite()", (m) => { m.entrees.P1 = 300; }).r, 300);
{ const m = KS("robot.distance()", (m) => { m.impulsion = 1160; });
  attendu("distance, micro:bit V2, écho de 1160 µs = 20 cm (58 µs par cm)", m.r, 20, "k-bit divise toujours par 40 (29 cm) : correction faite pour la micro:bit V1");
  attendu("distance : impulsion sur P14, écho lu sur P15 (k_Bit.ultra)", m.ecrits(), "ecrit P14=0 ; attend 2 µs ; ecrit P14=1 ; attend 10 µs ; ecrit P14=0 ; pulseIn P15 haut max 25000");
  attendu("distance, micro:bit V1, écho de 800 µs (k-bit : 800 / 40)", KS("robot.distance()", (m) => { m.impulsion = 800; m.version = "1"; }).r, 20);
  attendu("distance sans écho (rien devant)", KS("robot.distance()", (m) => { m.impulsion = 0; }).r, 400, "k-bit rend 0 ou la mesure d'avant : « distance < 20 » croirait l'adversaire tout près"); }
{ const m = KS("robot.capteurDistanceRepond()", (m) => { m.entrees.P15 = 0; m.echoApresImpulsion = true; });
  attendu("capteur de distance qui marche : l'écho (P15) monte après l'impulsion sur P14 → il répond", [m.r, m.ecrits()], [true, "ecrit P14=0 ; attend 2 µs ; ecrit P14=1 ; attend 10 µs ; ecrit P14=0"]);
  const m2 = KS("robot.capteurDistanceRepond()", (m) => { m.entrees.P15 = 0; });
  attendu("capteur pas alimenté ou débranché : l'écho ne monte jamais (5 ms) → il ne répond pas", [m2.r, m2.micros >= 5000 && m2.micros < 6000], [false, true]);
  const m3 = KS("robot.capteurDistanceRepond()", (m) => { m.entrees.P15 = 0; m.micros = 0x3fffffff - 1000; });
  attendu("… même quand l'horloge des µs repart de 0 pendant l'attente (toutes les 18 min) : pas de blocage", [m3.r, m3.lecturesMicros <= 52], [false, true], "sans « & 0x3fffffff », il resterait bloqué : après le passage à 0, « micros − début » ne dépasse plus 5000"); }
{ attendu("un écho déjà en cours (mesure d'avant) : il répond, sans nouvelle impulsion", [KS("robot.capteurDistanceRepond()", (m) => { m.entrees.P15 = 1; }).r, KS("robot.capteurDistanceRepond()", (m) => { m.entrees.P15 = 1; }).ecrits()], [true, ""]); }

// =====================================================================
const PM = path.join(__dirname, "pilote-maqueen.ts");
console.log("\nROBOT MAQUEEN — attendu : extension officielle pxt-maqueen (partie « maqueen »), I2C 0x10 : [registre, sens, vitesse 0-255]");
const MQ = (ordres, prep) => { const m = microbit(PM, prep); m.r = m.lancer(ordres); return m; };
const mot = (m) => [m.maqueen[0x00] || null, m.maqueen[0x02] || null];
attendu("avancer 50 %   (motorRun(All, CW, 127))", mot(MQ("robot.avancer(50)")), [[0, 127], [0, 127]]);
attendu("avancer 100 %  (motorRun(All, CW, 255))", mot(MQ("robot.avancer(100)")), [[0, 255], [0, 255]]);
attendu("reculer 60 %   (motorRun(All, CCW, 153))", mot(MQ("robot.reculer(60)")), [[1, 153], [1, 153]]);
attendu("tourner à gauche 40 % (M1 CCW 102, M2 CW 102)", mot(MQ("robot.tourner(CoteRobot.Gauche, 40)")), [[1, 102], [0, 102]]);
attendu("tourner à droite 40 % (M1 CW 102, M2 CCW 102)", mot(MQ("robot.tourner(CoteRobot.Droite, 40)")), [[0, 102], [1, 102]]);
attendu("roues gauche 20 % droite −80 %", mot(MQ("robot.roues(20, -80)")), [[0, 51], [1, 204]]);
attendu("arrêter  (motorStop(All))", mot(MQ("robot.avancer(50); robot.arreter()")), [[0, 0], [0, 0]]);
attendu("sol noir à gauche quand P13 = 0 (readPatrol(PatrolLeft))", MQ("robot.ligne(CoteRobot.Gauche)", (m) => { m.entrees.P13 = 0; }).r, true);
attendu("sol noir à droite quand P14 = 0 (readPatrol(PatrolRight))", MQ("robot.ligne(CoteRobot.Droite)", (m) => { m.entrees.P14 = 0; }).r, true);
attendu("sol blanc à gauche quand P13 = 1", MQ("robot.solBlanc(CoteRobot.Gauche)", (m) => { m.entrees.P13 = 1; }).r, true);
{ const m = MQ("robot.phares(CouleurPhares.Rouge)"); attendu("phares allumés : P8 et P12 à 1 (writeLED turnOn)", [m.sorties.P8, m.sorties.P12], [1, 1]); }
{ const m = MQ("robot.phares(CouleurPhares.Eteints)"); attendu("phares éteints : P8 et P12 à 0", [m.sorties.P8, m.sorties.P12], [0, 0]); }
{ const m = MQ("robot.distance()", (m) => { m.impulsion = 1180; m.entrees.P2 = 0; });
  attendu("distance, écho de 1180 µs = 20 cm (readUlt : d / 59)", m.r, 20);
  attendu("distance : mêmes impulsions que readUlt (écho bas au repos)", m.ecrits(), "ecrit P1=1 ; pause 1 ms ; ecrit P1=0 ; ecrit P1=0 ; ecrit P1=1 ; pause 20 ms ; ecrit P1=0 ; pulseIn P2 haut max 29000");
  const m2 = MQ("robot.distance()", (m) => { m.impulsion = 1180; m.entrees.P2 = 1; });
  attendu("distance : mêmes impulsions que readUlt (écho haut au repos)", m2.ecrits(), "ecrit P1=1 ; pause 1 ms ; ecrit P1=0 ; ecrit P1=1 ; ecrit P1=0 ; pause 20 ms ; ecrit P1=0 ; pulseIn P2 bas max 29000");
  attendu("distance sans écho (rien devant)", MQ("robot.distance()", (m) => { m.impulsion = 0; m.entrees.P2 = 0; }).r >= 400, true, "l'extension officielle rend 500 : loin dans les deux cas"); }
attendu("obstacle = ultrason à moins de 6 cm (écho 290 µs = 5 cm)", MQ("robot.obstacle(CoteRobot.Gauche)", (m) => { m.impulsion = 290; m.entrees.P2 = 0; }).r, true);
attendu("pas d'obstacle à 20 cm", MQ("robot.obstacle(CoteRobot.Gauche)", (m) => { m.impulsion = 1180; m.entrees.P2 = 0; }).r, false);

// =====================================================================
const PN = path.join(__dirname, "pilote-mecanum.ts");
console.log("\nROBOT MECANUM V2.0 (KS4034/KS4035) — attendu : extension officielle mecanum_robot_v2 de Keyestudio, STC8G en I2C 0x30 : [registre, valeur]");
console.log("  Motor(M, D, v) : v = Math.map(v, 0, 100, 0, 255) écrit dans un octet ; avant gauche 0x03/0x04, arrière gauche 0x07/0x08,");
console.log("  avant droite 0x01/0x02, arrière droite 0x05/0x06 ; Forward : le premier à 0, v dans le second ; Back : l'inverse");
const MC = (ordres, prep) => { const m = microbit(PN, (m) => { m.ultrason = ["P15", "P16"]; m.recepteur = "P9"; if (prep) prep(m); }); m.r = m.lancer(ordres); return m; };
// les quatre roues [avant gauche, arrière gauche, avant droite, arrière droite], chacune [premier registre, second]
const roues4 = (m) => [[0x03, 0x04], [0x07, 0x08], [0x01, 0x02], [0x05, 0x06]].map((r) => m.regs(r));
const AV = (v) => [0, v], AR = (v) => [v, 0], ST = [0, 0];
attendu("avancer 50 %   (Motor(les 4 roues, Forward, 50) : 127)", roues4(MC("robot.avancer(50)")), [AV(127), AV(127), AV(127), AV(127)]);
attendu("avancer 100 %  (255)", roues4(MC("robot.avancer(100)")), [AV(255), AV(255), AV(255), AV(255)]);
attendu("reculer 60 %   (Motor(les 4 roues, Back, 60) : 153)", roues4(MC("robot.reculer(60)")), [AR(153), AR(153), AR(153), AR(153)]);
attendu("tourner à gauche 40 % (roues de gauche en arrière, de droite en avant, comme car_left)", roues4(MC("robot.tourner(CoteRobot.Gauche, 40)")), [AR(102), AR(102), AV(102), AV(102)]);
attendu("tourner à droite 40 %", roues4(MC("robot.tourner(CoteRobot.Droite, 40)")), [AV(102), AV(102), AR(102), AR(102)]);
attendu("glisser à droite 60 % (Mecanum : avant gauche et arrière droite en avant, les deux autres en arrière)", roues4(MC("robot.glisser(CoteRobot.Droite, 60)")), [AV(153), AR(153), AR(153), AV(153)]);
attendu("glisser à gauche 60 %", roues4(MC("robot.glisser(CoteRobot.Gauche, 60)")), [AR(153), AV(153), AV(153), AR(153)]);
attendu("diagonale avant droite 50 % (avant gauche et arrière droite seules)", roues4(MC("robot.diagonale(DiagonaleRobot.AvantDroite, 50)")), [AV(127), ST, ST, AV(127)]);
attendu("diagonale avant gauche 50 % (arrière gauche et avant droite seules)", roues4(MC("robot.diagonale(DiagonaleRobot.AvantGauche, 50)")), [ST, AV(127), AV(127), ST]);
attendu("diagonale arrière gauche 50 %", roues4(MC("robot.diagonale(DiagonaleRobot.ArriereGauche, 50)")), [AR(127), ST, ST, AR(127)]);
attendu("diagonale arrière droite 50 %", roues4(MC("robot.diagonale(DiagonaleRobot.ArriereDroite, 50)")), [ST, AR(127), AR(127), ST]);
attendu("rouler avant 60 droite 0 rotation 20 → 80 % à gauche, 40 % à droite", roues4(MC("robot.rouler(60, 0, 20)")), [AV(204), AV(204), AV(102), AV(102)]);
attendu("rouler avant 100 droite 100 → 200 % ramené à 100 % : la diagonale garde sa direction", roues4(MC("robot.rouler(100, 100, 0)")), [AV(255), ST, ST, AV(255)]);
attendu("roues gauche 20 % droite −80 %", roues4(MC("robot.roues(20, -80)")), [AV(51), AV(51), AR(204), AR(204)]);
attendu("roues de gauche −30 % (celles de droite pas encore commandées : arrêtées)", roues4(MC("robot.moteur(CoteRobot.Gauche, -30)")), [AR(76), AR(76), ST, ST]);
attendu("avancer 50 %, puis roue arrière droite −30 % : les trois autres gardent leur vitesse", roues4(MC("robot.avancer(50); robot.roueMecanum(RoueMecanum.ArriereDroite, -30)")), [AV(127), AV(127), AV(127), AR(76)]);
attendu("arrêter (state : les 8 registres à 0)", roues4(MC("robot.avancer(50); robot.arreter()")), [ST, ST, ST, ST]);
attendu("en changeant de sens, le registre qui doit être à 0 est écrit d'abord (jamais les deux à la fois)",
  MC("robot.avancer(50); robot.reculer(60)").journal.filter((l) => /^i2c 30 [34],/.test(l)), ["i2c 30 3,0", "i2c 30 4,127", "i2c 30 4,0", "i2c 30 3,153"],
  "l'extension officielle écrit la vitesse d'abord (les deux registres actifs un instant : freinage)");
console.log("  phares : les deux lumières à sept couleurs, registres 0x09 (gauche) et 0x0a (droite) ; setLed(…, ON) écrit 4095 : 255 dans l'octet");
attendu("phares rouge → les deux allumés (255)", MC("robot.phares(CouleurPhares.Rouge)").regs([0x09, 0x0a]), [255, 255]);
attendu("phares éteints → 0", MC("robot.phares(CouleurPhares.Rouge); robot.phares(CouleurPhares.Eteints)").regs([0x09, 0x0a]), [0, 0]);
attendu("phare à droite vert → seul 0x0a", MC("robot.phare(CoteRobot.Droite, CouleurPhares.Vert)").regs([0x09, 0x0a]), [null, 255]);
attendu("phares rouge 0 vert 0 bleu 0 → éteints", MC("robot.pharesRVB(0, 0, 0)").regs([0x09, 0x0a]), [0, 0]);
console.log("  capteurs (extension officielle : ultrason P15 / P16 ; LineTracking : gauche P3, milieu P4, droite P10, 1 = noir)");
{ const m = MC("robot.distance()", (m) => { m.impulsion = 1160; });
  attendu("distance, écho de 1160 µs = 20 cm (ultra : / 58)", m.r, 20);
  attendu("distance : impulsion sur P15, écho lu sur P16", m.ecrits(), "ecrit P15=0 ; attend 2 µs ; ecrit P15=1 ; attend 10 µs ; ecrit P15=0 ; pulseIn P16 haut max 25000",
    "l'extension attend l'écho 35 000 µs (6 m) ; nous 25 000 µs (4,3 m), comme pour le Keyestudio");
  attendu("distance, micro:bit V1, écho de 800 µs (correction de k-bit : / 40)", MC("robot.distance()", (m) => { m.impulsion = 800; m.version = "1"; }).r, 20);
  attendu("distance sans écho (rien devant)", MC("robot.distance()", (m) => { m.impulsion = 0; }).r, 400, "l'extension rend la mesure d'avant"); }
{ const m = MC("robot.capteurDistanceRepond()", (m) => { m.entrees.P16 = 0; m.echoApresImpulsion = true; });
  attendu("capteur de distance qui marche : l'écho (P16) monte après l'impulsion sur P15 → il répond", m.r, true);
  attendu("capteur pas alimenté : l'écho ne monte jamais → il ne répond pas", MC("robot.capteurDistanceRepond()", (m) => { m.entrees.P16 = 0; }).r, false); }
attendu("obstacle = ultrason à moins de 6 cm (écho 290 µs = 5 cm)", MC("robot.obstacle(CoteRobot.Gauche)", (m) => { m.impulsion = 290; }).r, true);
attendu("pas d'obstacle à 20 cm", MC("robot.obstacle(CoteRobot.Droite)", (m) => { m.impulsion = 1160; }).r, false);
{ const m = MC("robot.ligne(CoteRobot.Gauche)", (m) => { m.entrees.P3 = 1; m.entrees.P10 = 0; });
  attendu("sol noir à gauche quand P3 = 1", m.r, true);
  attendu("… lu écran éteint (P3 est une colonne de l'écran), puis l'écran est rallumé", [m.journal.filter((l) => /^écran/.test(l)), m.ecran, m.tirages.P3], [["écran éteint", "écran allumé"], true, "aucun"]); }
attendu("sol noir à droite quand P10 = 1", MC("robot.ligne(CoteRobot.Droite)", (m) => { m.entrees.P10 = 1; m.entrees.P3 = 0; }).r, true);
attendu("sol noir au milieu quand P4 = 1", MC("robot.ligneMilieu()", (m) => { m.entrees.P4 = 1; }).r, true);
attendu("sol blanc à gauche quand P3 = 0", MC("robot.solBlanc(CoteRobot.Gauche)", (m) => { m.entrees.P3 = 0; }).r, true);
{ const m = MC("robot.lumieresCouleur(CouleurPhares.Vert); robot.ligne(CoteRobot.Gauche); robot.ligne(CoteRobot.Droite)");
  attendu("les 4 lumières (P7, une colonne de l'écran) éteignent l'écran pour de bon : les capteurs de sol ne le rallument plus",
    [m.journal.filter((l) => /^écran/.test(l)), m.ecran, m.barrette.broche], [["écran éteint"], false, "P7"]); }
{ const m = MC("robot.servo(90); robot.servo(200); robot.servo(-10)");
  attendu("servomoteur sur P14 (setServo : servoWritePin(P14, angle)), angle borné à 0-180°", m.servos, [["P14", 90], ["P14", 180], ["P14", 0]]); }
attendu("télécommande, micro:bit V2 : P9 n'est pas une broche de l'écran, l'écran reste allumé", MC("robot.codeTouche()").ecran, true);
attendu("télécommande, micro:bit V1 : P9 est une colonne de l'écran → écran éteint", MC("robot.codeTouche()", (m) => { m.version = "1"; }).ecran, false);

console.log("\nROBOT MECANUM V1 (KS4031/KS4032) — attendu : extension officielle mecanum_robot de Keyestudio, PCA9685 en I2C 0x47 (50 Hz) + TB6612FNG");
console.log("  Motor(M, D, v) : setPwm(voie vitesse, 0, Math.map(v, 0, 100, 0, 4095)) puis les deux entrées à 0 / 4095 ; avant droite 0 (1, 2),");
console.log("  avant gauche 5 (3, 4), arrière droite 6 (7, 8), arrière gauche 11 (9, 10) ; Forward : 4095 sur 1, 3, 7, 9 ; Back : sur 2, 4, 8, 10");
// la V1 : seule la carte 0x47 répond
const M1 = (ordres, prep) => MC(ordres, (m) => { m.cartes = [0x47]; if (prep) prep(m); });
// les quatre roues [avant gauche, arrière gauche, avant droite, arrière droite], chacune [vitesse, entrée avant, entrée arrière]
const roues1 = (m) => [[5, 3, 4], [11, 9, 10], [0, 1, 2], [6, 7, 8]].map((r) => m.voies47(r));
const A1 = (v) => [v, 4095, 0], R1 = (v) => [v, 0, 4095], S1 = [0, 0, 0];
{ const m = M1("robot.avancer(10)");
  attendu("V1 reconnue (0x30 ne répond pas, 0x47 oui) : circuit réveillé (MODE1 = 0xA1) et 50 Hz (PRESCALE = 121), comme init_PCA9685",
    [m.pca47[0x00], m.pca47[0xfe], m.journal.filter((l) => /^(icône|défile)/.test(l))], [0xa1, 121, []]);
  attendu("V1 : rien n'est écrit au STC8G de la V2.0 (0x30), à part la question « es-tu là ? »", m.journal.filter((l) => l.startsWith("i2c 30 ")), ["i2c 30 1,0"]); }
attendu("V1 avancer 50 %   (Motor(les 4 roues, Forward, 50) : 2047)", roues1(M1("robot.avancer(50)")), [A1(2047), A1(2047), A1(2047), A1(2047)]);
attendu("V1 avancer 100 %  (4095)", roues1(M1("robot.avancer(100)")), [A1(4095), A1(4095), A1(4095), A1(4095)]);
attendu("V1 reculer 60 %   (Motor(les 4 roues, Back, 60) : 2457)", roues1(M1("robot.reculer(60)")), [R1(2457), R1(2457), R1(2457), R1(2457)]);
attendu("V1 tourner à gauche 40 % (car_left)", roues1(M1("robot.tourner(CoteRobot.Gauche, 40)")), [R1(1638), R1(1638), A1(1638), A1(1638)]);
attendu("V1 glisser à droite 60 %", roues1(M1("robot.glisser(CoteRobot.Droite, 60)")), [A1(2457), R1(2457), R1(2457), A1(2457)]);
attendu("V1 diagonale avant droite 50 %", roues1(M1("robot.diagonale(DiagonaleRobot.AvantDroite, 50)")), [A1(2047), S1, S1, A1(2047)]);
attendu("V1 arrêter : vitesses et entrées à 0 (roue libre, comme car stop)", roues1(M1("robot.avancer(50); robot.arreter()")), [S1, S1, S1, S1]);
attendu("V1 en changeant de sens, l'entrée qui doit être à 0 est écrite d'abord, puis la vitesse (avant gauche : entrées 3 et 4, vitesse 5)",
  M1("robot.avancer(50); robot.reculer(60)").journal.filter((l) => /^i2c 47 (18|22|26),/.test(l)).slice(-6),
  ["i2c 47 22,0,0,0,0", "i2c 47 18,0,0,255,15", "i2c 47 26,0,0,255,7", "i2c 47 18,0,0,0,0", "i2c 47 22,0,0,255,15", "i2c 47 26,0,0,153,9"]);
attendu("V1 phares rouge → voies 12 et 13 à 4095 (setLed(Left/Right, ON))", M1("robot.phares(CouleurPhares.Rouge)").voies47([12, 13]), [4095, 4095]);
attendu("V1 phares éteints → 0", M1("robot.phares(CouleurPhares.Rouge); robot.phares(CouleurPhares.Eteints)").voies47([12, 13]), [0, 0]);
attendu("V1 phare à droite vert → seule la voie 13", M1("robot.phare(CoteRobot.Droite, CouleurPhares.Vert)").voies47([12, 13]), [0, 4095]);
console.log("  capteurs de sol V1 (LineTracking : gauche P1, droite P2, 1 = noir ; pas de capteur au milieu)");
{ const m = M1("robot.ligne(CoteRobot.Gauche)", (m) => { m.entrees.P1 = 1; m.entrees.P2 = 0; });
  attendu("V1 sol noir à gauche quand P1 = 1, sans toucher à l'écran", [m.r, m.journal.filter((l) => /^écran/.test(l)), m.tirages.P1], [true, [], "aucun"]); }
attendu("V1 sol noir à droite quand P2 = 1", M1("robot.ligne(CoteRobot.Droite)", (m) => { m.entrees.P2 = 1; m.entrees.P1 = 0; }).r, true);
attendu("V1 sol blanc à droite quand P2 = 0", M1("robot.solBlanc(CoteRobot.Droite)", (m) => { m.entrees.P2 = 0; }).r, true);
attendu("V1 pas de capteur au milieu : « sol noir au milieu » toujours faux", M1("robot.ligneMilieu()", (m) => { m.entrees.P4 = 1; }).r, false);
{ const m = M1("robot.lumieresCouleur(CouleurPhares.Vert)");
  attendu("V1 les 4 lumières sur P8 (doc KS4031) : l'écran reste allumé", [m.barrette.broche, m.ecran], ["P8", true]); }
attendu("V1 distance : comme la V2.0 (P15 / P16)", M1("robot.distance()", (m) => { m.impulsion = 1160; }).r, 20);
attendu("V1 servomoteur sur P14", M1("robot.servo(45)").servos, [["P14", 45]]);
{ const m = M1("robot.avancer(50)", (m) => { m.retard[0x47] = 2; });
  attendu("V1 qui s'allume encore (répond au 3e essai) : reconnue quand même, sans message", [roues1(m)[0], m.journal.filter((l) => /^(icône|défile)/.test(l))], [A1(2047), []]); }

// =====================================================================
// Le réglage des roues : la vitesse demandée × le réglage de la roue, sur le vrai robot seulement
console.log("\nRÉGLAGE DES ROUES (une roue plus rapide que l'autre)");
attendu("Keyestudio : roue gauche à 90 %, avancer 50 % → gauche 45 %, droite 50 %", KS("robot.reglerRoueGauche(90); robot.avancer(50)").voies([0, 1, 2, 3]), [0, 1842, 0, 2047]);
attendu("Keyestudio : roue droite à 80 %, reculer 60 % → droite 48 % en arrière", KS("robot.reglerRoueDroite(80); robot.reculer(60)").voies([0, 1, 2, 3]), [4095, 2457, 4095, 1965]);
attendu("Keyestudio : les deux réglées, tourner à gauche 40 %", KS("robot.reglerRoueGauche(90); robot.reglerRoueDroite(95); robot.tourner(CoteRobot.Gauche, 40)").voies([0, 1, 2, 3]), [4095, 1474, 0, 1556]);
attendu("Keyestudio : sans réglage, rien ne change", KS("robot.avancer(50)").voies([1, 3]), [2047, 2047]);
attendu("Maqueen : roue gauche à 90 %, avancer 50 % → gauche 45 % (114), droite 50 % (127)", mot(MQ("robot.reglerRoueGauche(90); robot.avancer(50)")), [[0, 114], [0, 127]]);
attendu("Maqueen : roue droite à 80 %, reculer 60 %", mot(MQ("robot.reglerRoueDroite(80); robot.reculer(60)")), [[1, 153], [1, 122]]);
attendu("Mecanum : roue gauche à 90 %, avancer 50 % → les deux roues de gauche à 45 % (114)", roues4(MC("robot.reglerRoueGauche(90); robot.avancer(50)")), [AV(114), AV(114), AV(127), AV(127)]);
attendu("Mecanum : roue droite à 80 %, glisser à droite 50 % → les roues de droite à 40 % (102)", roues4(MC("robot.reglerRoueDroite(80); robot.glisser(CoteRobot.Droite, 50)")), [AV(127), AR(127), AR(102), AV(102)]);
attendu("Mecanum V1 : roue gauche à 90 %, avancer 50 % → les deux roues de gauche à 45 % (1842)", roues1(M1("robot.reglerRoueGauche(90); robot.avancer(50)")), [A1(1842), A1(1842), A1(2047), A1(2047)]);
for (const [R, F] of [["Keyestudio", PK], ["Maqueen", PM], ["Mecanum", PN]]) {
  const m = microbit(F, null, "simulateur"); m.lancer("robot.reglerRoueGauche(70); robot.avancer(50)");
  attendu(R + " : dans le simulateur, le robot dessiné n'est pas réglé (roues pareilles)", [m.dernier().motorLeft, m.dernier().motorRight], [50, 50]);
}

// =====================================================================
// La télécommande (NEC) : début 9 ms + 4,5 ms ; 32 bits poids faible d'abord (0 : 0,56 + 0,565 ms ; 1 : 0,56 + 1,69 ms) ;
// répétition 9 + 2,25 ms
const NEC = (adresse, adresse2, code, abime) => {
  const bits = [];
  for (const octet of [adresse, adresse2, code, abime ? code : 0xff ^ code]) for (let i = 0; i < 8; i++) bits.push((octet >> i) & 1);
  return [[9000, 4500]].concat(bits.map((b) => [560, b ? 1690 : 565]));
};
const REPETITION = [[9000, 2250]];
const LUM = (m, n) => m.barrette && m.barrette.octets.slice(3 * (n - 1), 3 * n);   // [vert, rouge, bleu]
for (const [R, F, tirage, ext, rec, n, broche] of [["Keyestudio", PK, "haut", "mworkfun/pxt-ir-remote", "P16", 18, "P5"], ["Maqueen", PM, "aucun", "DFRobot/pxt-dfrobot_newir", "P16", 4, "P15"],
  ["Mecanum", PN, "haut", "mworkfun/pxt-ir-remote (même télécommande Keyestudio)", "P9", 4, "P7"]]) {
  console.log("\nTÉLÉCOMMANDE " + R.toUpperCase() + " (récepteur " + rec + ", signal NEC ; codes de l'extension " + ext + ")");
  const T = (ordres, prep) => { const m = microbit(F, (m) => { m.recepteur = rec; if (prep) prep(m); }); m.r = m.lancer(ordres); return m; };
  const touches = R !== "Maqueen"
    ? [["Haut", 70], ["Bas", 21], ["Gauche", 68], ["Droite", 67], ["OK", 64], ["Un", 22], ["Zero", 82], ["Neuf", 90], ["Etoile", 66], ["Diese", 74]]
    : [["Haut", 10], ["Bas", 8], ["Gauche", 4], ["Droite", 6], ["OK", 5], ["Un", 16], ["Zero", 12], ["Neuf", 26], ["Marche", 0], ["Repeter", 14]];
  attendu(R + " : codes des touches (▲ ▼ ◀ ▶ OK 1 0 9 …)", T("[" + touches.map((t) => "robot.valeurTouche(ToucheTelecommande." + t[0] + ")").join(",") + "]").r, touches.map((t) => t[1]));
  // l'adresse : Keyestudio 0x00 puis 0xFF (inverse) ; DFRobot 0x00 puis 0xBF (adresse longue, sans inverse)
  const adr2 = R !== "Maqueen" ? 0xff : 0xbf;
  { const m = T("let vu = 0; robot.surTouche(ToucheTelecommande.Haut, function () { vu++ }); robot.surToucheQuelconque(function () { vu += 10 }); robot.codeTouche()");
    attendu(R + " : rien reçu → code -1, broche " + rec + " tirée « " + tirage + " » comme l'extension officielle", [m.r, m.tirages[rec]], [-1, tirage]);
    m.temps = 1000; m.signal(NEC(0x00, adr2, touches[0][1]));
    attendu(R + " : touche ▲ reçue → code " + touches[0][1] + ", évènement envoyé", [m.lancer("robot.codeTouche()"), m.evenements], [touches[0][1], [[0x5250, touches[0][1] + 1]]]);
    attendu(R + " : « lorsque la touche ▲ » et « lorsqu'une touche » lancés une fois chacun", m.lancer("vu"), 11);
    attendu(R + " : ▲ enfoncée juste après le signal, ▼ non", m.lancer("[robot.toucheEnfoncee(ToucheTelecommande.Haut), robot.toucheEnfoncee(ToucheTelecommande.Bas)]"), [true, false]);
    m.temps = 1150; m.signal(REPETITION);
    m.temps = 1300;
    attendu(R + " : touche gardée (répétition à 150 ms) → toujours enfoncée 150 ms après", m.lancer("robot.toucheEnfoncee(ToucheTelecommande.Haut)"), true);
    m.temps = 1400;
    attendu(R + " : plus de répétition depuis 250 ms → relâchée", m.lancer("robot.toucheEnfoncee(ToucheTelecommande.Haut)"), false);
    m.signal(NEC(0x00, adr2, touches[1][1], true));
    attendu(R + " : signal abîmé (code inversé faux) → ignoré", [m.lancer("robot.codeTouche()"), m.evenements.length], [touches[0][1], 1]);
    m.signal(NEC(0x00, adr2, touches[2][1]).slice(0, 20)); m.signal(NEC(0x00, adr2, touches[3][1]));
    attendu(R + " : signal coupé puis signal entier → le second est lu", m.lancer("robot.codeTouche()"), touches[3][1]);
    attendu(R + " : « lorsque la touche ▲ » pas relancé par une autre touche (▲ 1 fois, « une touche » 2 fois)", m.lancer("vu"), 21); }

  console.log("LUMIÈRES " + R.toUpperCase() + " (" + n + " WS2812 sur " + broche + ", ordre vert-rouge-bleu, un tiers de la force)");
  { const m = T("robot.lumieresCouleur(CouleurPhares.Bleu)");
    attendu(R + " : lumières bleues → " + n + " lumières sur " + broche, [m.barrette.broche, m.barrette.octets.length], [broche, 3 * n]);
    attendu(R + " : première et dernière lumière bleues (vert 0, rouge 0, bleu 85)", [LUM(m, 1), LUM(m, n)], [[0, 0, 85], [0, 0, 85]]); }
  { const m = T("robot.lumiereCouleur(2, CouleurPhares.Rouge)");
    attendu(R + " : lumière n° 2 rouge, les autres éteintes", [LUM(m, 1), LUM(m, 2), LUM(m, n)], [[0, 0, 0], [0, 85, 0], [0, 0, 0]]); }
  attendu(R + " : lumière n° 1 rouge 255 vert 128 bleu 30", LUM(T("robot.lumiereRVB(1, 255, 128, 30)"), 1), [42, 85, 10]);
  attendu(R + " : lumière n° " + (n + 1) + " (n'existe pas) : rien ne change", LUM(T("robot.lumiereRVB(" + (n + 1) + ", 255, 0, 0)"), n), [0, 0, 0]);
  { const m = T("robot.arcEnCiel()");
    attendu(R + " : arc-en-ciel : première lumière rouge, dernière violette", [LUM(m, 1), LUM(m, n)], [[0, 85, 0], [0, 85, 85]]); }
  attendu(R + " : éteindre les lumières", T("robot.lumieresCouleur(CouleurPhares.Blanc); robot.eteindreLumieres()").barrette.octets.every((v) => v === 0), true);
  { const k = n / 2;                         // 18 → 9, 4 → 2
    const m = T("robot.lumieresJauge(20, 40, CouleurPhares.Vert)");
    attendu(R + " : jauge 20 jusqu'à 40 en vert → la moitié (" + k + " lumières) vertes, les autres éteintes", [m.barrette.broche, LUM(m, 1), LUM(m, k), LUM(m, k + 1), LUM(m, n)], [broche, [85, 0, 0], [85, 0, 0], [0, 0, 0], [0, 0, 0]]); }
  attendu(R + " : jauge 400 jusqu'à 40 (rien devant) → toutes allumées ; −5 → aucune", [LUM(T("robot.lumieresJauge(400, 40, CouleurPhares.Bleu)"), n), T("robot.lumieresJauge(-5, 40, CouleurPhares.Bleu)").barrette.octets.every((v) => v === 0)], [[0, 0, 85], true]);
  attendu(R + " : jauge pleine, puis 0 → tout s'éteint", T("robot.lumieresJauge(40, 40, CouleurPhares.Rouge); robot.lumieresJauge(0, 40, CouleurPhares.Rouge)").barrette.octets.every((v) => v === 0), true);
  attendu(R + " : « jusqu'à » 0 → pas de division par 0 : toutes allumées dès que la valeur dépasse 0", [LUM(T("robot.lumieresJauge(1, 0, CouleurPhares.Vert)"), n), T("robot.lumieresJauge(0, 0, CouleurPhares.Vert)").barrette.octets.every((v) => v === 0)], [[85, 0, 0], true]);
  { const m = microbit(F, null, "simulateur"); m.lancer("robot.lumieresCouleur(CouleurPhares.Vert)");
    attendu(R + " : dans le simulateur de MakeCode, rien n'est envoyé à la broche", m.barrette, null); }
}
console.log("SERVOMOTEURS MAQUEEN (extension officielle : servoRun, I2C 0x10, registre 0x14 pour S1, 0x15 pour S2, angle)");
{ const m = microbit(PM); m.lancer("robot.servo(ServoMaqueen.S1, 90); robot.servo(ServoMaqueen.S2, 0); robot.servo(ServoMaqueen.S1, 200)");
  attendu("servomoteur S1 90°, S2 0°, S1 200° (borné à 180°)", m.journal.filter((l) => /^i2c 10 /.test(l)), ["i2c 10 20,90", "i2c 10 21,0", "i2c 10 20,180"]); }

// =====================================================================
console.log("\nDANS LE SIMULATEUR DE MAKECODE (canal « robot », protocole de l'extension microbit-robot de Microsoft)");
for (const [R, F, produit, contact] of [["Keyestudio", PK, 0x3c767e02, 8], ["Maqueen", PM, 0x325e1e40, 6], ["Mecanum", PN, 0x3c767e02, 6]]) {
  const S = (ordres) => { const m = microbit(F, null, "simulateur"); m.r = m.lancer(ordres); return m; };
  const roues = (j) => j && [j.motorLeft, j.motorRight];
  { const m = S("robot.avancer(50)"); const j = m.dernier();
    attendu(R + " : avancer 50 % → message « state » au simulateur", j && [j.type, j.productId, j.motorLeft, j.motorRight, typeof j.id], ["state", produit, 50, 50, "string"]);
    attendu(R + " : rien sur les broches du robot n'est changé par le simulateur", R === "Keyestudio" ? m.voies([0, 1, 2, 3]) : R === "Maqueen" ? m.maqueen[0x00] : roues4(m),
      R === "Keyestudio" ? [0, 2047, 0, 2047] : R === "Maqueen" ? [0, 127] : [AV(127), AV(127), AV(127), AV(127)]); }
  attendu(R + " : reculer 60 %", roues(S("robot.reculer(60)").dernier()), [-60, -60]);
  attendu(R + " : tourner à gauche 40 %", roues(S("robot.tourner(CoteRobot.Gauche, 40)").dernier()), [-40, 40]);
  attendu(R + " : arrêter", roues(S("robot.avancer(50); robot.arreter()").dernier()), [0, 0]);
  attendu(R + " : phares rouges → couleur " + (R === "Mecanum" ? "0xFFFFFF (ses phares changent de couleur tout seuls : blancs)" : "0xFF0000"), S("robot.phares(CouleurPhares.Rouge)").dernier().color, R === "Mecanum" ? 0xffffff : 0xff0000);
  attendu(R + " : phares éteints → couleur 0", S("robot.phares(CouleurPhares.Rouge); robot.phares(CouleurPhares.Eteints)").dernier().color, 0);
  { const m = S("robot.avancer(30)");
    attendu(R + " : avant la 1re réponse du simulateur, sol noir (sur le tatami)", m.lancer("robot.ligne(CoteRobot.Gauche)"), true);
    attendu(R + " : les capteurs de sol sont annoncés au simulateur", m.dernier().sensors & 1, 1);
    m.repondre([-1, 1023, -1, 0, -1], 12.4);
    attendu(R + " : réponse « ligne noire sous le capteur gauche » → sol noir à gauche", m.lancer("robot.ligne(CoteRobot.Gauche)"), true);
    attendu(R + " : … tapis clair sous le capteur droit → sol blanc à droite", m.lancer("robot.solBlanc(CoteRobot.Droite)"), true);
    attendu(R + " : distance du simulateur (12,4 cm → 12)", m.lancer("robot.distance()"), 12);
    attendu(R + " : l'ultrason est annoncé au simulateur", m.dernier().sensors, 3);
    attendu(R + " : pas d'obstacle à 12 cm", m.lancer("robot.obstacle(CoteRobot.Gauche)"), false);
    m.repondre([-1, 0, -1, 0, -1], contact - 1);
    attendu(R + " : obstacle à " + (contact - 1) + " cm (contact)", m.lancer("robot.obstacle(CoteRobot.Droite)"), true);
    m.repondre([-1, 0, -1, 0, -1], -1);
    attendu(R + " : rien devant → 400", m.lancer("robot.distance()"), 400); }
}
{ const S = (ordres) => { const m = microbit(PN, null, "simulateur"); m.r = m.lancer(ordres); return m; };
  attendu("Mecanum : glisser à droite → le robot dessiné (deux roues) reste sur place", (({ motorLeft, motorRight }) => [motorLeft, motorRight])(S("robot.glisser(CoteRobot.Droite, 60)").dernier()), [0, 0]);
  attendu("Mecanum : roues gauche 20 % droite −80 % → le robot dessiné aussi", (({ motorLeft, motorRight }) => [motorLeft, motorRight])(S("robot.roues(20, -80)").dernier()), [20, -80]);
  const m = S("robot.avancer(30)"); m.repondre([-1, 0, 1023, 0, -1], 50);
  attendu("Mecanum : capteur de sol du milieu = le 3e du simulateur (ligne noire au milieu)", [m.lancer("robot.ligneMilieu()"), m.lancer("robot.ligne(CoteRobot.Gauche)")], [true, false]);
  attendu("Mecanum : dans le simulateur, l'écran dessiné reste allumé (lumières, capteurs de sol)", (m.lancer("robot.lumieresCouleur(CouleurPhares.Rouge); robot.ligne(CoteRobot.Droite)"), [m.ecran, m.barrette]), [true, null]); }
{ const m = microbit(PK, null, "robot"); m.lancer("robot.avancer(50); robot.ligne(CoteRobot.Gauche); robot.distance()");
  attendu("sur le robot : aucun message au simulateur", m.envois.length, 0); }

// =====================================================================
console.log("\nLA CARTE DES MOTEURS NE RÉPOND PAS (vrai robot) — la micro:bit affiche ✘ puis le robot qui est là, ou « ON ? »");
{ const ecran = (m) => m.journal.filter((l) => /^(icône|défile)/.test(l));
  const pauses = (m) => m.journal.filter((l) => l === "pause 50 ms").length;
  const essais = (m, adr) => m.journal.filter((l) => l.startsWith("i2c " + adr.toString(16) + " ")).length;
  const robots = [["KEYESTUDIO", PK, 0x43], ["MAQUEEN", PM, 0x10], ["MECANUM", PN, 0x30]];
  for (const [nom, F, adr] of robots) {
    const R = (cartes, ordres, prep) => { const m = microbit(F, (m) => { m.cartes = cartes; if (prep) prep(m); }); m.r = m.lancer(ordres || "robot.avancer(50)"); return m; };
    { const m = R([adr]);
      attendu(nom + " : sa carte répond → rien à l'écran, pas d'attente", [ecran(m), pauses(m)], [[], 0]); }
    { const m = R([adr], null, (m) => { m.retard[adr] = 3; });
      attendu(nom + " : sa carte répond au 4e essai (elle s'allumait) → rien à l'écran, 3 pauses de 50 ms", [ecran(m), pauses(m)], [[], 3]); }
    { const m = R([]);
      attendu(nom + " : aucune carte ne répond → 10 essais (½ s), puis ✘ « ON ? » ✘", [essais(m, adr) >= 10, pauses(m), ecran(m)], [true, 10, ["icône ✘", "défile ON ?", "icône ✘"]]); }
    for (const [autre, , adrAutre] of robots) {
      if (autre === nom) continue;
      const m = R([adrAutre]);
      attendu(nom + " : c'est un robot " + autre + " → ✘ « " + autre + " » ✘", ecran(m), ["icône ✘", "défile " + autre, "icône ✘"]);
    }
    { const m = R([], "robot.avancer(50); robot.reculer(50); robot.arreter()");
      attendu(nom + " : le message ne s'affiche qu'une fois", ecran(m).length, 3); }
    { const m = microbit(F, (m) => { m.cartes = []; }, "simulateur"); m.lancer("robot.avancer(50)");
      attendu(nom + " : dans le simulateur de MakeCode, pas de vérification (pas de carte)", [ecran(m), pauses(m)], [[], 0]); }
  }
  { const m = microbit(PN, (m) => { m.cartes = [0x30]; }); m.lancer("robot.avancer(50)");
    attendu("MECANUM : avec la vérification, les 4 roues reçoivent bien leur ordre (0x01 à 0x08)", m.regs([1, 2, 3, 4, 5, 6, 7, 8]), [0, 127, 0, 127, 0, 127, 0, 127]); }
  { const m = microbit(PN, (m) => { m.cartes = [0x43]; }); m.lancer("robot.lumieresCouleur(CouleurPhares.Vert); robot.avancer(50)");
    attendu("MECANUM : les 4 lumières en premier ordre → le message passe avant que l'écran s'éteigne pour de bon", [ecran(m), m.ecran], [["icône ✘", "défile KEYESTUDIO", "icône ✘"], false]); }
  for (const [nom, F] of [["KEYESTUDIO", PK], ["MAQUEEN", PM]]) {
    const m = microbit(F, (m) => { m.cartes = [0x47]; }); m.lancer("robot.avancer(50)");
    attendu(nom + " : c'est un robot MECANUM V1 (0x47) → ✘ « MECANUM » ✘", ecran(m), ["icône ✘", "défile MECANUM", "icône ✘"]);
  }
  { const m = microbit(PN, (m) => { m.cartes = []; }); m.lancer("robot.ligne(CoteRobot.Gauche)");
    attendu("MECANUM : un capteur de sol en premier bloc cherche aussi la version (aucune carte : ✘ « ON ? » ✘)", ecran(m), ["icône ✘", "défile ON ?", "icône ✘"]); }
  { const m = microbit(PK, (m) => { m.cartes = [0x43]; }); m.lancer("robot.avancer(50)");
    attendu("KEYESTUDIO : avec la vérification, le circuit est toujours réveillé (MODE1 = 0xA1, 50 Hz)", [m.pca[0x00], m.pca[0xfe], m.voies([1, 3])], [0xa1, 121, [2047, 2047]]); }
  { const m = microbit(PM, (m) => { m.cartes = [0x10]; }); m.lancer("robot.servo(ServoMaqueen.S1, 90)");
    attendu("MAQUEEN : un servomoteur en premier ordre vérifie aussi la carte (et l'ordre part)", [ecran(m), m.journal.filter((l) => l.startsWith("i2c 10 ")).slice(-1)], [[], ["i2c 10 20,90"]]); }
}

// =====================================================================
console.log("\nTÉLÉCOMMANDE (pilote-telecommande.ts, ajouté au pilote du robot) — ce que le relais envoie par radio (groupe 87)");
console.log("  ordres [0x53, type, série, a, b, n°] : 1 joystick, 2 / 3 bouton enfoncé / relâché, 4 curseur, 5 lien, 6 fin ;");
console.log("  le robot répond [0x52, type, série, …] : 0 « je suis là » + nom, 1 valeur, 2 / 3 message");
const PT = path.join(__dirname, "pilote-telecommande.ts");
const avecTelephone = (F) => {          // custom.ts du projet « Télécommande » : le pilote du robot, puis celui du téléphone
  const f = path.join(os.tmpdir(), "sip-tc-" + path.basename(F));
  fs.writeFileSync(f, fs.readFileSync(F, "utf8").replace(/\n*$/, "\n") + fs.readFileSync(PT, "utf8"));
  return f;
};
const EV = 0x5251, T = PROTO.TYPES;
for (const [R, F, voies] of [["Keyestudio", PK, (m) => m.voies([0, 1, 2, 3])], ["Maqueen", PM, (m) => [m.maqueen[0x00], m.maqueen[0x02]]], ["Mecanum", PN, (m) => roues4(m)]]) {
  const FT = avecTelephone(F);
  const TC = () => microbit(FT);
  const comme = (ordres) => { const m = microbit(F); m.lancer(ordres); return voies(m); };     // le même robot, piloté par ses blocs
  { const m = TC();
    attendu(R + " : la radio démarre avec le robot : groupe 87, puissance 7", [m.radio.groupe, m.radio.puissance, typeof m.radio.recu], [87, 7, "function"]);
    m.tour();
    const p = PROTO.lirePaquetRobot(m.radio.envoyes[0]);
    attendu(R + " : il dit « je suis là » avec son numéro de série et son nom", p && [p.type, p.serie, p.nom], ["ici", 4242, "zogev"]);
    m.ordre(T.J, 0, 60, 0, 999);
    attendu(R + " : un ordre pour un autre robot : rien", [m.evenements.length, m.lancer("telephone.joystickY()")], [0, 0]);
    m.ordre(T.LIEN, 0, 0, 0);
    attendu(R + " : le premier ordre pour lui → évènement « téléphone connecté »", [m.evenements.slice(-1), m.lancer("telephone.estConnecte()")], [[[EV, 200]], true]);
    m.ordre(T.J, 0, 60, 0);
    attendu(R + " : sans « piloter avec le joystick », le joystick ne fait pas rouler le robot", voies(m), comme(""));
    attendu(R + " : … mais le programme le lit (gauche-droite, arrière-avant)", [m.lancer("telephone.joystickX()"), m.lancer("telephone.joystickY()")], [0, 60]); }
  { const m = TC(); m.lancer("telephone.piloterAvecJoystick()");
    m.ordre(T.J, 0, 60, 0);
    attendu(R + " : joystick (0, 60) → avance à 60 % (comme « avancer à 60 % »)", voies(m), comme("robot.avancer(60)"));
    m.ordre(T.J, 60, 0, 0);
    attendu(R + " : joystick (60, 0) → tourne sur place vers la droite (roues 60 / -60)", voies(m), comme("robot.roues(60, -60)"));
    m.ordre(T.J, 50, 80, 0);
    attendu(R + " : joystick (50, 80) → virage : roue gauche 100 % (130 borné), droite 30 %", voies(m), comme("robot.roues(100, 30)"));
    m.ordre(T.J, -40, -60, 0);
    attendu(R + " : joystick (-40, -60) → recule en tournant (roues -100 / -20)", voies(m), comme("robot.roues(-100, -20)"));
    m.ordre(T.J, 0, 0, 0);
    attendu(R + " : joystick lâché (0, 0) → arrêt", voies(m), comme("robot.arreter()"));
    m.ordre(T.J, 300, -500, 0);
    attendu(R + " : joystick (300, -500) → lu borné à 100 / -100", [m.lancer("telephone.joystickX()"), m.lancer("telephone.joystickY()")], [100, -100]);
    m.temps = 0; m.ordre(T.J, 0, 60, 0); m.temps = 900; m.tour();
    attendu(R + " : le relais redit le joystick à temps (0,9 s) → le robot roule encore", voies(m), comme("robot.avancer(60)"));
    m.temps = 1100; m.tour();
    attendu(R + " : plus rien du joystick depuis plus d'1 s → le robot s'arrête tout seul", [voies(m), m.lancer("telephone.joystickY()")], [comme("robot.arreter()"), 0]);
    m.temps = 3000; m.ordre(T.J, 0, 60, 0); m.ordre(T.P, 5, 0, 7); m.temps = 5600; m.tour();
    attendu(R + " : plus rien du relais depuis 2,5 s → arrêt, boutons relâchés, « téléphone déconnecté »",
      [voies(m), m.lancer("telephone.boutonEnfonce(BoutonTelephone.A)"), m.evenements.slice(-1)[0], m.lancer("telephone.estConnecte()")], [comme("robot.arreter()"), false, [EV, 201], false]);
    m.ordre(T.J, 0, 60, 0); m.ordre(T.FIN, 0, 0, 9);
    attendu(R + " : ordre « fin » (le téléphone a lâché le robot) → arrêt tout de suite, « déconnecté »", [voies(m), m.evenements.slice(-1)[0]], [comme("robot.arreter()"), [EV, 201]]); }
  if (R === "Keyestudio") {
    const m = TC(); const vus = [];
    m.lancer("telephone.surBouton(BoutonTelephone.A, () => {}); telephone.surBoutonRelache(BoutonTelephone.A, () => {})");
    m.ecoutes.forEach((e) => { const f = e[2]; e[2] = () => { vus.push(e[1]); f(); }; });
    m.ordre(T.P, 5, 0, 1); m.ordre(T.P, 5, 0, 1); m.ordre(T.P, 5, 0, 1);
    attendu("bouton A enfoncé, envoyé 3 fois (n° 1) → « lorsque le bouton A est pressé » une seule fois", [vus.slice(), m.lancer("telephone.boutonEnfonce(BoutonTelephone.A)")], [[5], true]);
    m.ordre(T.R, 5, 0, 2); m.ordre(T.R, 5, 0, 2);
    attendu("relâché (n° 2) → « … est relâché », et « bouton A enfoncé » faux", [vus.slice(), m.lancer("telephone.boutonEnfonce(BoutonTelephone.A)")], [[5, 105], false]);
    m.ordre(T.P, 16, 0, 3); m.ordre(T.P, 0, 0, 4); m.ordre(T.P, 17, 0, 5);
    attendu("boutons 1 à 16 seulement (16 compte ; 0 et 17 ignorés)", [m.lancer("telephone.boutonEnfonce(BoutonTelephone.Huit)"), m.evenements.filter((e) => e[0] === EV).map((e) => e[1])], [true, [200, 5, 105, 16]]);
    { const m2 = TC(); const vus2 = [];
      m2.lancer("telephone.surBouton(BoutonTelephone.A, () => {})");
      m2.ecoutes.forEach((e) => { const f = e[2]; e[2] = () => { vus2.push(e[1]); f(); }; });
      m2.ordre(T.P, 5, 0, 1); m2.ordre(T.FIN, 0, 0, 0);          // bouton A n° 1, puis le téléphone part
      m2.ordre(T.LIEN, 0, 0, 0); m2.ordre(T.P, 5, 0, 1);          // un téléphone revient : le relais rechargé recommence à n° 1
      attendu("après une déconnexion (relais rechargé : ses numéros repartent), les mêmes numéros sont repris", vus2.filter((n) => n === 5).length, 2); }
    m.ordre(T.C, 2, 75, 6); m.ordre(T.C, 5, 9, 7); m.ordre(T.C, 0, 9, 8);
    attendu("curseur n° 2 réglé à 75 (curseurs 1 à 4 seulement)", [1, 2, 3, 4].map((n) => m.lancer("telephone.curseur(" + n + ")")), [0, 75, 0, 0]);
    m.radio.recu(Tampon.from([0x53, 1, 0x92])); m.radio.recu(Tampon.from([0x52, 0, 0x92, 0x10, 0, 0, 0x61, 0x62, 0x63, 0x64, 0x65]));
    attendu("paquets trop courts ou d'un autre robot : sans effet, sans erreur", [m.lancer("telephone.joystickX()"), m.lancer("telephone.joystickY()")], [0, 0]);
    m.radio.envoyes = [];
    m.temps = 10000; m.lancer('telephone.montrer("distance", 42.5)');
    let p = PROTO.lirePaquetRobot(m.radio.envoyes[0]);
    attendu("« montrer sur le téléphone distance = 42,5 » → un paquet valeur", p && [p.type, p.serie, p.nom, p.valeur], ["valeur", 4242, "distance", 42.5]);
    m.temps = 10100; m.lancer('telephone.montrer("distance", 43)');
    m.temps = 10250; m.lancer('telephone.montrer("distance", 44)');
    attendu("au plus 5 fois par seconde pour un même nom (100 ms après : rien ; 250 ms après : oui)", m.radio.envoyes.map((o) => PROTO.lirePaquetRobot(o).valeur), [42.5, 44]);
    m.lancer('telephone.montrer("temperature", 21)');
    attendu("un nom long : 9 octets gardés", PROTO.lirePaquetRobot(m.radio.envoyes.slice(-1)[0]).nom, "temperatu");
    m.radio.envoyes = []; m.temps = 11000;
    m.lancer('telephone.ecrire("Obstacle devant ! Je recule et je tourne à droite, puis je repars.")');
    const morceaux = m.radio.envoyes.map((o) => PROTO.lirePaquetRobot(o));
    const recolle = PROTO.texte(Uint8Array.from(morceaux.flatMap((x) => Array.from(x.octets))));
    attendu("un long message part en morceaux de 11 octets (le dernier marqué), 44 octets au plus (« à » en compte 2)",
      [morceaux.map((x) => x.fin), morceaux.map((x) => x.morceau), recolle], [[false, false, false, true], [0, 1, 2, 3], "Obstacle devant ! Je recule et je tourne à "]);
    m.temps = 11200; m.lancer('telephone.ecrire("encore")');
    attendu("au plus 2 messages par seconde", m.radio.envoyes.length, 4);
    m.ordre(T.FIN, 0, 0, 10); m.radio.envoyes = []; m.temps = 12000;
    m.lancer('telephone.montrer("distance", 1); telephone.ecrire("x")');
    attendu("sans téléphone connecté : rien n'est envoyé", m.radio.envoyes.length, 0);
    m.lancer("telephone.montrerNom()");
    attendu("« montrer le nom du robot » fait défiler le nom de la micro:bit", m.journal.slice(-1), ["défile zogev"]);
  }
}

// =====================================================================
console.log("\nLA MICRO:BIT RELAIS (relais.ts) — câble USB ↔ radio, sans rien changer aux paquets");
{ const m = microbit(path.join(__dirname, "relais.ts"));
  attendu("radio : groupe 87, puissance 7", [m.radio.groupe, m.radio.puissance], [87, 7]);
  m.ligneSerie("?");
  attendu("« ? » → « RELAIS SIP 1 » (la page sait que c'est le relais)", m.serie, ["RELAIS SIP 1"]);
  const o = PROTO.ordre(-123456789, 1, -40, 60, 0);
  m.ligneSerie("B" + PROTO.hex(o).toUpperCase());
  attendu("« B » + hexadécimal → le même paquet par radio", m.radio.envoyes.map((x) => PROTO.hex(x)), [PROTO.hex(o)]);
  m.ligneSerie("Bzz12"); m.ligneSerie("B123"); m.ligneSerie("B" + "00".repeat(20)); m.ligneSerie("bonjour");
  attendu("hexadécimal abîmé, longueur impaire, plus de 19 octets, autre chose : rien (et pas de plantage)", m.radio.envoyes.length, 1);
  m.radio.recu(Tampon.from(PROTO.paquetRobot({ type: "valeur", serie: 4242, nom: "distance", valeur: 17 })));
  const l = m.serie.slice(-1)[0], p = PROTO.lirePaquetRobot(PROTO.deHex(l.slice(1)));
  attendu("un paquet radio d'un robot → « B » + hexadécimal vers la page", [l[0], p.type, p.nom, p.valeur], ["B", "valeur", "distance", 17]);
}

console.log(`\n${ok} vérifications conformes, ${ko} écart${ko > 1 ? "s" : ""}`);
process.exit(ko ? 1 : 0);
