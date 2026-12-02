// Essai de l'envoi au robot par le câble USB (assets/robots-arduino.js, fonction envoyer) contre le VRAI chargeur
// des cartes Arduino Uno / mBot (optiboot), exécuté instruction par instruction dans un ATmega328P simulé (avr8js),
// en temps réel : relance par DTR, clignotement de démarrage, tampon de réception de 2 octets de la puce (les
// octets en trop sont perdus), chien de garde, écriture de la mémoire flash (instruction SPM, ajoutée ici).
// Ensuite la carte redémarre sur notre programme de base, qui doit lancer le programme de l'élève.
// Lancer (depuis la racine du dépôt) :
//   OPTIBOOT=<chemin de optiboot_atmega328.hex> NODE_PATH=<avr8js>/node_modules:<typescript>/node_modules \
//     node outils/robots/arduino/tester-envoi.js
// optiboot_atmega328.hex : dossier bootloaders/optiboot du dépôt github.com/arduino/ArduinoCore-avr (licence GPL,
// donc pas copié ici).
const fs = require("fs"), path = require("path"), vm = require("vm");
const ts = require("typescript");
const A = require("avr8js");
const RACINE = path.join(__dirname, "..", "..", "..");

const fichierOptiboot = process.env.OPTIBOOT;
if (!fichierOptiboot || !fs.existsSync(fichierOptiboot)) {
  console.log("OPTIBOOT=<chemin de optiboot_atmega328.hex> manque : essai sauté.");
  process.exit(0);
}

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

const HZ = 16e6, PAR_MS = 16000;

function lireHex(texte) {
  const m = new Uint8Array(0x8000).fill(0xff);
  let haut = 0;
  for (const l of texte.split(/\r?\n/)) {
    if (!l.startsWith(":")) continue;
    const o = Buffer.from(l.slice(1), "hex");
    const n = o[0], adr = (o[1] << 8) | o[2], type = o[3];
    if (type === 0) m.set(o.subarray(4, 4 + n), haut + adr);
    else if (type === 2) haut = ((o[4] << 8) | o[5]) << 4;
  }
  return m;
}
const OPTIBOOT = lireHex(fs.readFileSync(fichierOptiboot, "utf8")).subarray(0x7e00);

// ---------- la carte : ATmega328P, optiboot à 0x7E00 (fusible BOOTRST : chaque relance démarre le chargeur) ----------
class Carte {
  constructor({ baud = 115200, ancien = null } = {}) {
    this.flash = new Uint8Array(0x8000).fill(0xff);
    this.flash.set(OPTIBOOT, 0x7e00);
    if (ancien) this.flash.set(ancien, 0);
    this.baud = baud;          // vitesse à laquelle le chargeur comprend l'ordinateur
    this.base = 0;
    this.fil = [];
    this.dernier = 0;
    this.sortie = [];
    this.perdus = 0;
    this.pagesEcrites = 0;
    this.relances = 0;
    this.port = null;
    this.demarrer(0x01);       // mise sous tension
  }
  get temps() { return this.base + this.cpu.cycles; }
  demarrer(mcusr) {
    if (this.cpu) this.base += this.cpu.cycles;
    const cpu = (this.cpu = new A.CPU(new Uint16Array(this.flash.buffer)));
    const horloge = new A.AVRClock(cpu, HZ, A.clockConfig);
    new A.AVRTimer(cpu, A.timer0Config);
    new A.AVRTimer(cpu, A.timer1Config);
    new A.AVRTimer(cpu, A.timer2Config);
    this.portB = new A.AVRIOPort(cpu, A.portBConfig);
    this.portC = new A.AVRIOPort(cpu, A.portCConfig);
    this.portD = new A.AVRIOPort(cpu, A.portDConfig);
    const adc = new A.AVRADC(cpu, A.adcConfig);
    adc.channelValues[6] = 2.5;
    adc.channelValues[7] = 5;
    this.usart = new A.AVRUSART(cpu, A.usart0Config, HZ);
    this.usart.onByteTransmit = (b) => { this.sortie.push(b); if (this.port) this.port.recu(b); };
    // chien de garde : avr8js ne recale pas son échéance quand on raccourcit le délai (16 ms après « quitter »)
    const garde = new A.AVRWatchdog(cpu, A.watchdogConfig, horloge);
    const ecrire = cpu.writeHooks[0x60];
    cpu.writeHooks[0x60] = (v, ancien, adr, masque) => {
      const r = ecrire(v, ancien, adr, masque);
      if (garde.scheduled) cpu.updateClockEvent(garde.checkWatchdog, Math.max(1, garde.watchdogTimeout - cpu.cycles));
      return r;
    };
    const reset = cpu.reset.bind(cpu);
    cpu.reset = () => { reset(); this.relance = 0x08; };      // le chien de garde relance la puce
    cpu.data[0x54] = mcusr;
    cpu.pc = 0x7e00 >> 1;
    this.relance = 0;
    this.attente = [];
    this.tampon = new Uint8Array(128).fill(0xff);
    this.relances++;
  }
  // relance par la broche RESET (DTR à travers le condensateur de la carte)
  relancer() { this.demarrer(0x02); }
  // octets envoyés par l'ordinateur ; ils arrivent à la vitesse de la liaison ; à la mauvaise vitesse : du bruit
  recevoir(octets, baud) {
    const parOctet = Math.round((HZ / baud) * 10);
    for (const b of octets) {
      this.dernier = Math.max(this.dernier, this.temps) + parOctet;
      this.fil.push({ quand: this.dernier, octet: baud === this.baud ? b : (b * 37 + 11) & 0xff });
    }
  }
  spm() {
    const d = this.cpu.data, z = d[30] | (d[31] << 8), op = d[0x57] & 0x3f, page = z & 0x7f80;
    if (op === 0x01) { this.tampon[z & 0x7e] = d[0]; this.tampon[(z & 0x7e) + 1] = d[1]; }
    else if (op === 0x03) this.flash.fill(0xff, page, page + 128);
    else if (op === 0x05) {
      for (let i = 0; i < 128; i++) this.flash[page + i] &= this.tampon[i];   // une écriture ne fait que des 0
      this.tampon.fill(0xff);
      this.pagesEcrites++;
    }
    d[0x57] &= ~0x1f;
  }
  pas() {
    const cpu = this.cpu;
    if (cpu.progMem[cpu.pc] === 0x95e8) { this.spm(); cpu.pc++; cpu.cycles += 4; }
    else A.avrInstruction(cpu);
    cpu.tick();
    // réception : 2 octets en attente dans la puce + 1 en cours ; au-delà, perdu (« overrun »)
    if (this.fil.length && this.fil[0].quand <= this.temps) {
      const o = this.fil.shift();
      if (this.attente.length + (cpu.data[0xc0] & 0x80 ? 1 : 0) < 3) this.attente.push(o.octet);
      else this.perdus++;
    }
    if (this.attente.length && !(cpu.data[0xc0] & 0x80) && cpu.data[0xc1] & 0x10) this.usart.writeByte(this.attente.shift(), true);
    if (this.relance) this.demarrer(this.relance);
  }
  tourner(ms) { const fin = this.temps + ms * PAR_MS; while (this.temps < fin) this.pas(); }
}

// ---------- un port série comme celui de Web Serial, branché sur la carte ----------
class PortSerie {
  constructor(carte, { refuse = false } = {}) {
    this.carte = carte; this.refuse = refuse; this.dtr = false; this.ouvert = false; this.readable = null; this.writable = null;
    this.ouvertures = [];
    if (carte) carte.port = this;
  }
  async open({ baudRate }) {
    if (this.refuse) throw new Error("Failed to open serial port.");
    if (this.ouvert) throw new Error("The port is already open.");
    this.baud = baudRate; this.ouvert = true;
    this.ouvertures.push(baudRate);
    this.readable = new ReadableStream({ start: (c) => { this.ctrl = c; }, cancel: () => { this.ctrl = null; } });
    this.writable = new WritableStream({ write: (chunk) => { if (this.carte) this.carte.recevoir(chunk, this.baud); } });
    await this.setSignals({ dataTerminalReady: true, requestToSend: true });     // l'ouverture active DTR
  }
  async setSignals({ dataTerminalReady }) {
    if (dataTerminalReady && !this.dtr && this.carte) this.carte.relancer();
    this.dtr = !!dataTerminalReady;
  }
  async close() {
    if (this.readable && this.readable.locked) throw new Error("locked");
    this.ouvert = false; this.dtr = false;
    try { if (this.ctrl) this.ctrl.close(); } catch (e) { /* rien */ }
    this.ctrl = null; this.readable = null; this.writable = null;
  }
  recu(b) {
    if (!this.ctrl || !this.ouvert) return;
    this.ctrl.enqueue(Uint8Array.of(this.baud === this.carte.baud ? b : (b * 13 + 7) & 0xff));
  }
}

// fait tourner la carte en temps réel pendant le travail (une promesse)
function enDirect(carte, travail) {
  return new Promise((reussi, rate) => {
    let fini = false, res, err;
    travail.then((r) => { fini = true; res = r; }, (e) => { fini = true; err = e; });
    const t0 = Date.now(), c0 = carte ? carte.temps : 0;
    const boucle = () => {
      if (carte) {
        const cible = c0 + (Date.now() - t0) * PAR_MS;
        let n = 0;
        while (carte.temps < cible && n < 300000) { carte.pas(); n++; }
      }
      if (fini) return err ? rate(err) : reussi(res);
      setImmediate(boucle);
    };
    boucle();
  });
}

const egal = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const preparer = (robot, code) => {
  const base = programmeDeBase(robot);
  const prog = SA.traduire(ts, code, robot).octets;
  return { base: new Uint8Array(base), prog, pages: SA.image(new Uint8Array(base), prog) };
};

(async () => {
  console.log("Envoi d'un programme à un mBot qui a encore un ancien programme");
  {
    const ancien = new Uint8Array(programmeDeBase("rover"));
    const carte = new Carte({ ancien });
    carte.tourner(50);
    const port = new PortSerie(carte);
    const { base, prog, pages } = preparer("mbot", "robot.avancer(50)\n");
    const etapes = [];
    const t0 = Date.now();
    const debutSortie = carte.sortie.length;
    let erreur = null;
    try { await enDirect(carte, SA.envoyer(port, pages, (f, e) => etapes.push([f, e]))); } catch (e) { erreur = e; }
    const duree = (Date.now() - t0) / 1000;
    verif("envoi réussi", !erreur, erreur ? erreur.message : duree.toFixed(1) + " s, " + pages.length + " pages, octets perdus à la réception : " + carte.perdus);
    verif("le programme de base est écrit tel quel", egal(Array.from(carte.flash.subarray(0, base.length)), Array.from(base)));
    verif("le code de l'élève est écrit à 0x5000", egal(Array.from(carte.flash.subarray(0x5000, 0x5000 + prog.length)), Array.from(prog)));
    verif("le chargeur n'est pas abîmé", egal(Array.from(carte.flash.subarray(0x7e00)), Array.from(OPTIBOOT)));
    verif("pages écrites par le chargeur = pages envoyées", carte.pagesEcrites === pages.length, carte.pagesEcrites + " / " + pages.length);
    verif("progression : contact, écriture, vérification, jusqu'à 100 %",
      etapes[0][1] === "contact" && etapes.some((x) => x[1] === "écriture") && etapes[etapes.length - 1][0] === 1 && etapes[etapes.length - 1][1] === "vérification",
      etapes.length + " étapes");
    carte.tourner(400);
    const texte = Buffer.from(carte.sortie.slice(debutSortie)).toString("latin1");
    const banniere = texte.lastIndexOf("SIP mBot 1");
    verif("ensuite la carte redémarre seule sur le programme de base (après la dernière réponse du chargeur)",
      banniere > texte.lastIndexOf("\u0014\u0010"), JSON.stringify(texte.slice(-24)));
    const d = carte.cpu.data;
    verif("et le programme de l'élève tourne : avancer 50 % (PWM 127 sur les broches 6 et 5)", d[0x47] === 127 && d[0x48] === 127, [d[0x47], d[0x48]]);
    verif("le port est refermé", !port.ouvert && port.ouvertures.length === 1, port.ouvertures);

    console.log("\nDeuxième envoi, sur le même robot (qui fait tourner notre programme)");
    const p2 = preparer("mbot", "robot.reculer(30)\nrobot.phares(CouleurPhares.Bleu)\n");
    erreur = null;
    const relances = carte.relances;
    try { await enDirect(carte, SA.envoyer(port, p2.pages, null)); } catch (e) { erreur = e; }
    verif("deuxième envoi réussi", !erreur, erreur ? erreur.message : undefined);
    carte.tourner(400);
    verif("le robot a bien été relancé par le câble (DTR)", carte.relances >= relances + 2, carte.relances - relances + " relances");
    verif("le nouveau programme tourne (reculer 30 %)", carte.cpu.data[0x47] === 76 && (carte.cpu.data[0x2b] & 0x80), [carte.cpu.data[0x47], carte.cpu.data[0x2b] >> 7]);
  }

  console.log("\nCarte à l'ancien chargeur (57 600 bauds)");
  {
    const carte = new Carte({ baud: 57600 });
    const port = new PortSerie(carte);
    const { prog, pages } = preparer("rover", "robot.avancer(40)\n");
    let erreur = null;
    const t0 = Date.now();
    try { await enDirect(carte, SA.envoyer(port, pages, null)); } catch (e) { erreur = e; }
    verif("essai à 115 200, puis réussite à 57 600", !erreur && JSON.stringify(port.ouvertures) === "[115200,57600]", erreur ? erreur.message : port.ouvertures + " — " + ((Date.now() - t0) / 1000).toFixed(1) + " s");
    verif("code de l'élève écrit", egal(Array.from(carte.flash.subarray(0x5000, 0x5000 + prog.length)), Array.from(prog)));
  }

  console.log("\nLes pannes");
  {
    let m = "";
    try { await SA.envoyer(new PortSerie(null, { refuse: true }), [], null); } catch (e) { m = e.message; }
    verif("port déjà pris (mBlock ouvert…) : message clair", /déjà pris/.test(m), m);
    const t0 = Date.now();
    m = "";
    try { await enDirect(null, SA.envoyer(new PortSerie(null), preparer("mbot", "robot.arreter()").pages, null)); } catch (e) { m = e.message; }
    verif("rien au bout du câble : « Le robot ne répond pas »", /ne répond pas/.test(m), m + " (" + ((Date.now() - t0) / 1000).toFixed(1) + " s)");
  }

  console.log(`\n${ok} vérifications réussies, ${ko} échec${ko > 1 ? "s" : ""}`);
  process.exit(ko ? 1 : 0);
})();
