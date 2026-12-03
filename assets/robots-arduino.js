/* SI Papara — page Robots : les robots à carte Arduino (mBot, Rover).
   L'élève programme dans MakeCode, avec les mêmes blocs Robot que les robots micro:bit. Au moment d'envoyer, cette page
   traduit le programme (main.ts) en un code compact que lit le programme de base du robot
   (outils/robots/arduino/sipvm.c, binaires dans assets/robots-arduino-base.js), puis écrit les deux dans le robot par
   le câble USB (Web Serial, Chrome ou Edge sur ordinateur), avec le protocole du chargeur Arduino (STK500, comme l'IDE
   Arduino et mBlock).

   window.SIP_ARDUINO = {
     traduire(ts, code, robot) → { octets: Uint8Array } (le code compact, avec son entête) ; lance une ErreurArduino
       avec un message pour l'élève si un bloc ne marche pas sur ce robot ;
     image(robot, base, prog) → les pages de 128 octets à écrire ;
     envoyer(port, pages, progres) → écrit dans le robot ;
     ...
   } */
(function () {
  "use strict";

  const PROG = 0x5000;            // adresse du code de l'élève dans la mémoire flash (sipvm.c)
  const PAGE = 128;               // une page de flash de l'ATmega328P
  const ROBOT_ID = { mbot: 1, rover: 2 };
  const NOMS = { mbot: "mBot", rover: "Rover" };

  // ---------- le code (voir sipvm.c) ----------
  const OP = {
    FIN: 0x00, I8: 0x01, I16: 0x02, I32: 0x03, LG: 0x04, SG: 0x05, LL: 0x06, SL: 0x07, POP: 0x08, DUP: 0x09,
    ADD: 0x10, SUB: 0x11, MUL: 0x12, DIV: 0x13, MOD: 0x14, NEG: 0x15, NOT: 0x16,
    EQ: 0x17, NE: 0x18, LT: 0x19, LE: 0x1a, GT: 0x1b, GE: 0x1c,
    JMP: 0x20, JZ: 0x21, JNZ: 0x22, CALL: 0x23, RET: 0x24, RETV: 0x25, YIELD: 0x26, SPAWN: 0x27, ONBTN: 0x28, ONIR: 0x29,
    SYS: 0x30
  };
  const SYS = {
    PAUSE: 1, MILLIS: 2, ROUE: 3, ROUES: 4, AVANCER: 5, RECULER: 6, TOURNER: 7, ARRETER: 8, DISTANCE: 9, OBSTACLE: 10,
    LIGNE: 11, SOLBLANC: 12, LUMINOSITE: 13, PHARES_RVB: 14, PHARES: 15, BOUTON_A: 16, SON: 17, SON_CONTINU: 18,
    HASARD: 19, ABS: 20, MIN: 21, MAX: 22, BORNER: 23, REGLER_G: 24, REGLER_D: 25, ECRIRE: 26, LUMIERE: 27,
    SON_FOND: 28, IR_CODE: 29, IR_ENFONCEE: 30
  };
  const NB_GLOBALES = 64;

  // les valeurs des énumérations des blocs (celles des pilotes outils/robots/pilote-*.ts et de MakeCode)
  const ENUMS = {
    CoteRobot: { Gauche: 0, Droite: 1 },
    CouleurPhares: { Rouge: 0, Vert: 1, Bleu: 2, Jaune: 3, Violet: 4, Blanc: 5, Eteints: 6 },
    BeatFraction: { Whole: 1, Half: 2, Quarter: 4, Eighth: 8, Sixteenth: 16, Double: 32, Breve: 64 },
    Note: {
      C3: 131, CSharp3: 139, D3: 147, Eb3: 156, E3: 165, F3: 175, FSharp3: 185, G3: 196, GSharp3: 208, A3: 220, Bb3: 233, B3: 247,
      C: 262, CSharp: 277, D: 294, Eb: 311, E: 330, F: 349, FSharp: 370, G: 392, GSharp: 415, A: 440, Bb: 466, B: 494,
      C4: 262, CSharp4: 277, D4: 294, Eb4: 311, E4: 330, F4: 349, FSharp4: 370, G4: 392, GSharp4: 415, A4: 440, Bb4: 466, B4: 494,
      C5: 523, CSharp5: 555, D5: 587, Eb5: 622, E5: 659, F5: 698, FSharp5: 740, G5: 784, GSharp5: 831, A5: 880, Bb5: 932, B5: 988
    }
  };
  // propres à un robot : les touches de la télécommande Makeblock du mBot (codes du signal NEC, bibliothèque Makeblock)
  const ENUMS_ROBOT = {
    mbot: {
      ToucheTelecommande: {
        A: 69, B: 70, C: 71, D: 68, E: 67, F: 13, Haut: 64, Bas: 25, Gauche: 7, Droite: 9, Reglage: 21,
        Zero: 22, Un: 12, Deux: 24, Trois: 94, Quatre: 8, Cinq: 28, Six: 90, Sept: 66, Huit: 82, Neuf: 74
      }
    },
    rover: {}
  };
  // les couleurs des phares (comme les pilotes) : rouge, vert, bleu
  const COULEURS = [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255], [255, 255, 255], [0, 0, 0]];
  // les catégories de MakeCode, pour dire à l'élève où est le bloc qui ne marche pas
  const CATEGORIES = {
    basic: "Base", input: "Entrées", music: "Musique", led: "LED", radio: "Radio", loops: "Boucles", Math: "Maths",
    game: "Jeu", images: "Images", pins: "Broches", serial: "Communication série", control: "Contrôle", datalogger: "Enregistreur de données",
    power: "Énergie", robot: "Robot", text: "Texte", Array: "Tableaux", String: "Texte", console: "Console", bluetooth: "Bluetooth"
  };
  // les fréquences des notes des mélodies (la table de MakeCode, pxt-microbit music.ts) : index = note (1 = Do) + 12 × (octave − 1)
  const FREQS = [31, 33, 35, 37, 39, 41, 44, 46, 49, 52, 55, 58, 62, 65, 69, 73, 78, 82, 87, 92, 98, 104, 110, 117, 123, 131, 139,
    147, 156, 165, 175, 185, 196, 208, 220, 233, 247, 262, 277, 294, 311, 330, 349, 370, 392, 415, 440, 466, 494, 523, 554, 587, 622,
    659, 698, 740, 784, 831, 880, 932, 988, 1047, 1109, 1175, 1245, 1319, 1397, 1480, 1568, 1661, 1760, 1865, 1976, 2093, 2217, 2349,
    2489, 2637, 2794, 2960, 3136, 3322, 3520, 3729, 3951, 4186, 4435, 4699, 4978, 5274, 5588, 5920, 6272, 6645, 7040, 7459, 7902];
  const frequenceNote = (octave, note) => {
    const i = note + 12 * (octave - 1);
    return i >= 0 && i < FREQS.length ? FREQS[i] : Math.round(440 * Math.pow(2, ((octave + 1) * 12 + note - 70) / 12));
  };
  // une mélodie de MakeCode (« C D E F G A B C5 », « E:2 R:4 »…) → [[fréquence (0 : silence), durée en quarts de temps]]
  function lireMelodie(m) {
    const LETTRES = [9, 11, 0, 2, 4, 5, 7];          // A … G
    const notes = [];
    let i = 0, duree = 4;
    const nombreIci = () => { let n = 0; while (i < m.length && m.charCodeAt(i) >= 48 && m.charCodeAt(i) <= 57) n = n * 10 + m.charCodeAt(i++) - 48; return n; };
    while (i < m.length) {
      while (i < m.length && m[i] === " ") i++;
      if (i >= m.length) break;
      let octave = 4, note, mod = 0;
      while (i < m.length) {
        const c = m[i++];
        if (c === " ") break;
        if (c === "#") mod++;
        else if (c === "-" || c === "r" || c === "R") { if (note !== undefined) { i--; break; } note = -1; }
        else if (c === "b") { if (note === undefined) note = 11; else mod--; }
        else if (c >= "0" && c <= "9") { if (note === undefined) continue; i--; octave = nombreIci(); }
        else if (/[A-Ga-g]/.test(c)) { if (note !== undefined) { i--; break; } note = LETTRES[c.toUpperCase().charCodeAt(0) - 65]; }
        else if (c === ":") { duree = Math.max(1, nombreIci()); break; }
      }
      notes.push([note === undefined || note < 0 ? 0 : frequenceNote(octave, note + mod + 1), duree]);
    }
    return notes;
  }

  class ErreurArduino extends Error {}

  // ---------- la traduction ----------
  function traduire(ts, code, robot) {
    const nomRobot = NOMS[robot] || robot;
    const K = ts.SyntaxKind;
    const sf = ts.createSourceFile("main.ts", code, ts.ScriptTarget.ES2017, true, ts.ScriptKind.TS);
    const diag = sf.parseDiagnostics || [];
    if (diag.length) throw new ErreurArduino("Le programme a une erreur d'écriture : " + ts.flattenDiagnosticMessageText(diag[0].messageText, " "));
    const ligne = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
    const texte = (n) => n.getText(sf).replace(/\s+/g, " ").slice(0, 60);
    const ou = (n) => " (ligne " + ligne(n) + " en JavaScript)";
    const pasIci = (n, quoi) => new ErreurArduino((quoi || "« " + texte(n) + " »") + " ne marche pas sur le " + nomRobot + ou(n) + ".");
    const blocPasIci = (c, nom) => {
      const cat = CATEGORIES[String(nom).split(".")[0]];
      return new ErreurArduino("Le bloc « " + nom + " »" + (cat ? " (catégorie " + cat + ")" : "") + " ne marche pas sur le " + nomRobot
        + " : enlève-le" + ou(c) + ".");
    };
    const enumsRobot = ENUMS_ROBOT[robot] || {};

    const octets = [];
    const emettre = (...b) => { for (const x of b) octets.push(x & 0xff); };
    const ici = () => octets.length;
    const trou16 = () => { const p = ici(); emettre(0, 0); return p; };
    const boucher = (p, v) => { octets[p] = v & 0xff; octets[p + 1] = (v >> 8) & 0xff; };
    const nombre = (v) => {
      v = Math.trunc(v) | 0;
      if (v >= -128 && v <= 127) emettre(OP.I8, v);
      else if (v >= -32768 && v <= 32767) emettre(OP.I16, v, v >> 8);
      else emettre(OP.I32, v, v >> 8, v >> 16, v >> 24);
    };
    const sys = (n) => emettre(OP.SYS, n);

    // les variables globales (toutes celles des blocs) et les fonctions de l'élève
    const globales = new Map();
    const globale = (nom, n) => {
      if (!globales.has(nom)) {
        if (globales.size >= NB_GLOBALES) throw pasIci(n, "plus de " + NB_GLOBALES + " variables");
        globales.set(nom, globales.size);
      }
      return globales.get(nom);
    };
    const fonctions = new Map();          // nom → { decl, appels: [positions à boucher], entree }
    for (const st of sf.statements) {
      if (st.kind === K.FunctionDeclaration && st.name) fonctions.set(st.name.text, { decl: st, appels: [], entree: -1 });
    }
    const aFaire = [];                    // les tâches à écrire après « au démarrage » : { corps, sorte, trou }

    // contexte : la fonction de l'élève en cours (ses variables locales) et les boucles (break / continue)
    let locales = null;                   // Map nom → numéro (paramètres puis variables)
    let boucles = [];                     // { sorties: [], suites: [], debut }
    let sortieTache = null;               // pour « return » dans un « toujours » : { trous: [] }

    const variable = (nom, n) => {
      if (locales && locales.has(nom)) return { locale: true, i: locales.get(nom) };
      return { locale: false, i: globale(nom, n) };
    };
    const lire = (v) => emettre(v.locale ? OP.LL : OP.LG, v.i);
    const ecrire = (v) => emettre(v.locale ? OP.SL : OP.SG, v.i);

    // la valeur d'une énumération (CoteRobot.Gauche…), ou undefined
    const valeurEnum = (e) => {
      if (!e || e.kind !== K.PropertyAccessExpression || e.expression.kind !== K.Identifier) return undefined;
      const t = enumsRobot[e.expression.text] || ENUMS[e.expression.text];
      return t && Object.prototype.hasOwnProperty.call(t, e.name.text) ? t[e.name.text] : undefined;
    };
    // une valeur connue avant de lancer le programme : un nombre écrit, ou une énumération
    const constante = (e) => {
      if (!e) return undefined;
      if (e.kind === K.NumericLiteral) return Math.round(Number(e.text));
      if (e.kind === K.PrefixUnaryExpression && e.operator === K.MinusToken && e.operand.kind === K.NumericLiteral) return -Math.round(Number(e.operand.text));
      if (e.kind === K.ParenthesizedExpression) return constante(e.expression);
      return valeurEnum(e);
    };
    const nomAppel = (c) => {
      const e = c.expression;
      if (e.kind === K.Identifier) return e.text;
      if (e.kind === K.PropertyAccessExpression && e.expression.kind === K.Identifier) return e.expression.text + "." + e.name.text;
      return null;
    };
    const fonctionArgument = (a, c) => {
      if (a && (a.kind === K.FunctionExpression || a.kind === K.ArrowFunction)) {
        if (a.parameters.length) throw pasIci(c);
        return a.body;
      }
      throw pasIci(c);
    };
    const bouton = (a, c) => {
      const t = a && a.kind === K.PropertyAccessExpression && a.expression.kind === K.Identifier && a.expression.text === "Button" ? a.name.text : null;
      if (t === "A" && robot === "mbot") return;
      if (robot === "mbot") throw new ErreurArduino("Le mBot n'a qu'un bouton, sur sa carte : c'est le bouton A. Remplace le bouton " + (t || "") + " par le bouton A" + ou(c) + ".");
      throw new ErreurArduino("Le " + nomRobot + " n'a pas de bouton (son programme démarre quand on l'allume) : enlève le bloc du bouton " + (t || "") + ou(c) + ".");
    };
    const telecommande = (c) => { if (robot !== "mbot") throw new ErreurArduino("Le " + nomRobot + " n'a pas de récepteur de télécommande : enlève ce bloc" + ou(c) + "."); };
    const texteLitteral = (a) => (a && (a.kind === K.StringLiteral || a.kind === K.NoSubstitutionTemplateLiteral) ? a.text : null);
    // la durée d'affichage de la micro:bit (le mBot n'a pas d'écran : on attend pareil, pour garder les temps)
    const dureeTexte = (n) => (n <= 1 ? 750 : (6 * n + 5) * 150);

    // ---- la musique : le tempo (variable cachée « $tempo » si le programme le change), les mélodies ----
    const tempoVariable = /\bmusic\s*\.\s*(setTempo|changeTempoBy|stringPlayable|playMelody)\b/.test(code);
    const melodiesFond = /\b(InBackground|LoopingInBackground)\b/.test(code);
    if (tempoVariable) globale("$tempo");
    if (melodiesFond) globale("$melodie");
    if (tempoVariable) globale("$quart");
    const gl = (nom) => ({ locale: false, i: globale(nom) });
    // la durée d'un temps (fraction : BeatFraction, 1 = un temps entier)
    function temps(fraction, c) {
      const DEC = { 1: 0, 2: -1, 4: -2, 8: -3, 16: -4, 32: 1, 64: 2 };
      if (!(fraction in DEC)) throw pasIci(c);
      const d = DEC[fraction];
      if (!tempoVariable) { nombre(d >= 0 ? 500 << d : 500 >> -d); return; }
      nombre(60000); lire(gl("$tempo")); emettre(OP.DIV);
      if (d < 0) { nombre(1 << -d); emettre(OP.DIV); } else if (d > 0) { nombre(1 << d); emettre(OP.MUL); }
    }
    // nouveau tempo (si > 0), la valeur est sur la pile
    function changerTempo() {
      emettre(OP.DUP); nombre(0); emettre(OP.GT);
      emettre(OP.JZ); const t1 = trou16();
      ecrire(gl("$tempo"));
      emettre(OP.JMP); const t2 = trou16();
      boucher(t1, ici()); emettre(OP.POP);
      boucher(t2, ici());
    }
    // une mélodie : chaque note dure « quarts » quarts de temps ; garde : vérifie avant chaque note que la mélodie n'a pas
    // été arrêtée (« $melodie » a changé depuis son départ, gardé dans la variable cachée garde)
    function notes(liste, garde, sortie) {
      nombre(60000); lire(gl("$tempo")); emettre(OP.DIV); nombre(4); emettre(OP.DIV); ecrire(gl("$quart"));
      for (const [f, quarts] of liste) {
        if (garde) { lire(gl(garde)); lire(gl("$melodie")); emettre(OP.NE); emettre(OP.JNZ); sortie.push(trou16()); }
        nombre(f); nombre(quarts); lire(gl("$quart")); emettre(OP.MUL); sys(SYS.SON);
      }
    }
    // music.play(…) : le morceau (une note, une mélodie) et la façon de le jouer
    let nMelodies = 0;
    function jouer(morceau, mode, c) {
      const m = /(UntilDone|InBackground|LoopingInBackground)$/.exec(mode ? texte(mode) : "UntilDone");
      if (!m) throw pasIci(c);
      const facon = m[1];
      const nomM = morceau && morceau.kind === K.CallExpression ? nomAppel(morceau) : null;
      const am = nomM ? morceau.arguments : [];
      if (nomM === "music.tonePlayable") {
        if (am.length < 2) throw pasIci(c);
        if (facon === "LoopingInBackground") { expr(am[0]); sys(SYS.SON_CONTINU); return; }
        expr(am[0]); expr(am[1]); sys(facon === "UntilDone" ? SYS.SON : SYS.SON_FOND);
        return;
      }
      if (nomM === "music.stringPlayable") {
        const mel = texteLitteral(am[0]);
        if (mel === null) throw pasIci(c);
        const liste = lireMelodie(mel);
        if (am[1]) { expr(am[1]); changerTempo(); }
        if (facon === "UntilDone") { notes(liste, null, null); return; }
        // en fond : une tâche à part ; une nouvelle mélodie en fond arrête la précédente, comme sur la micro:bit
        const garde = "$melodie" + nMelodies++;
        lire(gl("$melodie")); nombre(1); emettre(OP.ADD); emettre(OP.DUP); ecrire(gl("$melodie")); ecrire(gl(garde));
        emettre(OP.SPAWN);
        aFaire.push({
          trou: trou16(), sorte: "fond",
          ecrireCorps: () => {
            const sorties = [], debut = ici();
            notes(liste, garde, sorties);
            if (facon === "LoopingInBackground") { emettre(OP.YIELD, OP.JMP); boucher(trou16(), debut); }
            const fin = ici();
            sorties.forEach((p) => boucher(p, fin));
          }
        });
        return;
      }
      throw blocPasIci(c, nomM || "music.play");
    }
    function arreterSons() {
      if (melodiesFond) { lire(gl("$melodie")); nombre(1); emettre(OP.ADD); ecrire(gl("$melodie")); }
      nombre(0); sys(SYS.SON_CONTINU);
    }

    // ---- les expressions : laissent une valeur sur la pile ----
    function expr(e) {
      switch (e.kind) {
        case K.NumericLiteral: nombre(Math.round(Number(e.text))); return;
        case K.TrueKeyword: nombre(1); return;
        case K.FalseKeyword: nombre(0); return;
        case K.ParenthesizedExpression: expr(e.expression); return;
        case K.Identifier: lire(variable(e.text, e)); return;
        case K.PropertyAccessExpression: {
          const v = valeurEnum(e);
          if (v === undefined) throw pasIci(e);
          nombre(v);
          return;
        }
        case K.PrefixUnaryExpression:
          if (e.operator === K.MinusToken) {
            if (e.operand.kind === K.NumericLiteral) { nombre(-Math.round(Number(e.operand.text))); return; }
            expr(e.operand); emettre(OP.NEG); return;
          }
          if (e.operator === K.PlusToken) { expr(e.operand); return; }
          if (e.operator === K.ExclamationToken) { expr(e.operand); emettre(OP.NOT); return; }
          if (e.operator === K.PlusPlusToken || e.operator === K.MinusMinusToken) {
            const v = cible(e.operand);
            lire(v); nombre(1); emettre(e.operator === K.PlusPlusToken ? OP.ADD : OP.SUB); emettre(OP.DUP); ecrire(v);
            return;
          }
          throw pasIci(e);
        case K.PostfixUnaryExpression: {
          const v = cible(e.operand);
          lire(v); emettre(OP.DUP); nombre(1); emettre(e.operator === K.PlusPlusToken ? OP.ADD : OP.SUB); ecrire(v);
          return;
        }
        case K.BinaryExpression: binaire(e, true); return;
        case K.ConditionalExpression: {
          expr(e.condition);
          emettre(OP.JZ); const t1 = trou16();
          expr(e.whenTrue);
          emettre(OP.JMP); const t2 = trou16();
          boucher(t1, ici());
          expr(e.whenFalse);
          boucher(t2, ici());
          return;
        }
        case K.CallExpression: if (!appel(e, true)) throw pasIci(e, "« " + texte(e) + " » (ne donne pas de valeur)"); return;
      }
      throw pasIci(e);
    }

    function cible(e) {
      if (e.kind === K.Identifier) return variable(e.text, e);
      throw pasIci(e);
    }

    const OPS = {
      [K.PlusToken]: OP.ADD, [K.MinusToken]: OP.SUB, [K.AsteriskToken]: OP.MUL, [K.SlashToken]: OP.DIV, [K.PercentToken]: OP.MOD,
      [K.EqualsEqualsToken]: OP.EQ, [K.EqualsEqualsEqualsToken]: OP.EQ, [K.ExclamationEqualsToken]: OP.NE,
      [K.ExclamationEqualsEqualsToken]: OP.NE, [K.LessThanToken]: OP.LT, [K.LessThanEqualsToken]: OP.LE,
      [K.GreaterThanToken]: OP.GT, [K.GreaterThanEqualsToken]: OP.GE
    };
    const AFFECT = {
      [K.PlusEqualsToken]: OP.ADD, [K.MinusEqualsToken]: OP.SUB, [K.AsteriskEqualsToken]: OP.MUL, [K.SlashEqualsToken]: OP.DIV,
      [K.PercentEqualsToken]: OP.MOD
    };
    // valeur : laisser le résultat sur la pile (sinon : instruction)
    function binaire(e, valeur) {
      const o = e.operatorToken.kind;
      if (o === K.EqualsToken || AFFECT[o] !== undefined) {
        const v = cible(e.left);
        if (o === K.EqualsToken) expr(e.right);
        else { lire(v); expr(e.right); emettre(AFFECT[o]); }
        if (valeur) emettre(OP.DUP);
        ecrire(v);
        return;
      }
      if (o === K.AmpersandAmpersandToken || o === K.BarBarToken) {
        // court-circuit : a && b → si a faux, 0 ; a || b → si a vrai, 1
        expr(e.left);
        emettre(OP.NOT, OP.NOT);
        emettre(OP.DUP);
        emettre(o === K.AmpersandAmpersandToken ? OP.JZ : OP.JNZ); const t = trou16();
        emettre(OP.POP);
        expr(e.right);
        emettre(OP.NOT, OP.NOT);
        boucher(t, ici());
        if (!valeur) emettre(OP.POP);
        return;
      }
      if (OPS[o] === undefined) throw pasIci(e);
      if (o === K.PlusToken && (texteLitteral(e.left) !== null || texteLitteral(e.right) !== null)) throw pasIci(e, "Le texte « " + texte(e) + " »");
      expr(e.left);
      expr(e.right);
      emettre(OPS[o]);
      if (!valeur) emettre(OP.POP);
    }

    // ---- les appels : rend vrai s'il laisse une valeur (valeur demandée) ----
    function args(c, n) {
      if (c.arguments.length < n) throw pasIci(c);
      for (let i = 0; i < n; i++) expr(c.arguments[i]);
    }
    function appel(c, valeur) {
      const nom = nomAppel(c);
      const a = c.arguments;
      const donne = (fait) => { if (!valeur) emettre(OP.POP); return fait; };
      const rien = () => { if (valeur) throw pasIci(c, "« " + texte(c) + " » (ne donne pas de valeur)"); return false; };
      // les fonctions de l'élève
      if (nom && fonctions.has(nom)) {
        const f = fonctions.get(nom);
        const d = f.decl;
        if (a.length !== d.parameters.length) throw pasIci(c);
        for (const x of a) expr(x);
        emettre(OP.CALL); f.appels.push({ pos: ici() }); emettre(0, 0, d.parameters.length, 0);
        if (valeur) return true;
        // une fonction qui rend une valeur, appelée comme une instruction : on jette la valeur
        if (renvoieValeur(d)) emettre(OP.POP);
        return false;
      }
      // le Rover (pour l'instant) : ses chenilles et sa lumière ; pas de capteur, de buzzer, de bouton, de télécommande
      if (robot === "rover" && nom) {
        if (/^(robot\.(distance|obstacle|ligne|solBlanc|luminosite)|input\.lightLevel)$/.test(nom))
          throw new ErreurArduino("Le Rover n'a pas encore de capteur : enlève le bloc « " + nom + " »" + ou(c) + ".");
        if (/^music\./.test(nom)) throw new ErreurArduino("Le Rover n'a pas de buzzer : enlève le bloc « " + nom + " » (catégorie Musique)" + ou(c) + ".");
      }
      switch (nom) {
        // ---- base ----
        case "basic.pause": args(c, 1); sys(SYS.PAUSE); return rien();
        case "basic.forever": aFaire.push({ corps: fonctionArgument(a[0], c), sorte: "toujours", pause: 20, trou: (emettre(OP.SPAWN), trou16()) }); return rien();
        case "loops.everyInterval": {
          const p = a[0] && a[0].kind === K.NumericLiteral ? Number(a[0].text) : null;
          if (p === null) throw pasIci(c);
          aFaire.push({ corps: fonctionArgument(a[1], c), sorte: "toujours", pause: p, trou: (emettre(OP.SPAWN), trou16()) });
          return rien();
        }
        case "control.inBackground": case "control.runInParallel":
          aFaire.push({ corps: fonctionArgument(a[0], c), sorte: "fond", trou: (emettre(OP.SPAWN), trou16()) });
          return rien();
        case "basic.showNumber": args(c, 1); sys(SYS.ECRIRE); nombre(750); sys(SYS.PAUSE); return rien();
        case "basic.showString": {
          const t = texteLitteral(a[0]);
          if (t === null) throw pasIci(c);
          nombre(dureeTexte(t.length)); sys(SYS.PAUSE); return rien();
        }
        case "basic.showIcon": case "basic.showArrow": nombre(600); sys(SYS.PAUSE); return rien();
        case "basic.showLeds": nombre(400); sys(SYS.PAUSE); return rien();
        case "basic.clearScreen": return rien();
        // ---- entrées ----
        case "input.buttonIsPressed": bouton(a[0], c); sys(SYS.BOUTON_A); return donne(true);
        case "input.onButtonPressed": {
          bouton(a[0], c);
          aFaire.push({ corps: fonctionArgument(a[1], c), sorte: "bouton", trou: (emettre(OP.ONBTN), trou16()) });
          return rien();
        }
        case "input.runningTime": sys(SYS.MILLIS); return donne(true);
        case "input.lightLevel": sys(SYS.LUMINOSITE); nombre(4); emettre(OP.DIV); return donne(true);
        // ---- musique (le buzzer) ----
        case "music.play": case "music._playDefaultBackground": jouer(a[0], a[1], c); return rien();
        case "music.playTone": args(c, 2); sys(SYS.SON); return rien();
        case "music.playMelody": {
          const mel = texteLitteral(a[0]);
          if (mel === null) throw pasIci(c);
          if (a[1]) { expr(a[1]); changerTempo(); }
          notes(lireMelodie(mel), null, null);
          return rien();
        }
        case "music.rest": nombre(0); args(c, 1); sys(SYS.SON); return rien();
        case "music.ringTone": args(c, 1); sys(SYS.SON_CONTINU); return rien();
        case "music.stopAllSounds": case "music.stopMelody": arreterSons(); return rien();
        case "music.beat": temps(a.length ? constante(a[0]) : 1, c); return donne(true);
        case "music.tempo": if (tempoVariable) lire(gl("$tempo")); else nombre(120); return donne(true);
        case "music.setTempo": args(c, 1); changerTempo(); return rien();
        case "music.changeTempoBy": lire(gl("$tempo")); args(c, 1); emettre(OP.ADD); changerTempo(); return rien();
        case "music.setVolume": case "music.setBuiltInSpeakerEnabled": case "music.setSilenceLevel": return rien();
        // ---- maths ----
        case "Math.randomRange": case "randint": args(c, 2); sys(SYS.HASARD); return donne(true);
        case "Math.randomBoolean": nombre(0); nombre(1); sys(SYS.HASARD); return donne(true);
        case "Math.abs": args(c, 1); sys(SYS.ABS); return donne(true);
        case "Math.min": args(c, 2); sys(SYS.MIN); return donne(true);
        case "Math.max": args(c, 2); sys(SYS.MAX); return donne(true);
        case "Math.constrain": args(c, 3); sys(SYS.BORNER); return donne(true);
        case "Math.idiv": args(c, 2); emettre(OP.DIV); return donne(true);
        case "Math.round": case "Math.floor": case "Math.ceil": case "Math.trunc": args(c, 1); return donne(true);
        case "control.waitMicros": return rien();
        // ---- série : les nombres partent vers l'ordinateur ----
        case "serial.writeNumber": args(c, 1); sys(SYS.ECRIRE); return rien();
        case "serial.writeValue": if (a.length < 2) throw pasIci(c); expr(a[1]); sys(SYS.ECRIRE); return rien();
        case "serial.writeLine": case "serial.writeString": return rien();
        // ---- les blocs Robot ----
        case "robot.moteur": case "robot.roue": args(c, 2); sys(SYS.ROUE); return rien();
        case "robot.roues": args(c, 2); sys(SYS.ROUES); return rien();
        case "robot.avancer": args(c, 1); sys(SYS.AVANCER); return rien();
        case "robot.reculer": args(c, 1); sys(SYS.RECULER); return rien();
        case "robot.tourner": args(c, 2); sys(SYS.TOURNER); return rien();
        case "robot.arreter": sys(SYS.ARRETER); return rien();
        case "robot.distance": sys(SYS.DISTANCE); return donne(true);
        case "robot.obstacle": args(c, 1); sys(SYS.OBSTACLE); return donne(true);
        case "robot.ligne": args(c, 1); sys(SYS.LIGNE); return donne(true);
        case "robot.solBlanc": args(c, 1); sys(SYS.SOLBLANC); return donne(true);
        case "robot.luminosite": sys(SYS.LUMINOSITE); return donne(true);
        case "robot.pharesRVB": args(c, 3); sys(SYS.PHARES_RVB); return rien();
        case "robot.phares": args(c, 1); sys(SYS.PHARES); return rien();
        case "robot.reglerRoueGauche": args(c, 1); sys(SYS.REGLER_G); return rien();
        case "robot.reglerRoueDroite": args(c, 1); sys(SYS.REGLER_D); return rien();
        // la lumière (Rover : la lumière « L » de la carte ; mBot : les deux phares en blanc)
        case "robot.allumerLumiere": nombre(5); sys(SYS.PHARES); return rien();
        case "robot.eteindreLumiere": nombre(6); sys(SYS.PHARES); return rien();
        // un seul phare (mBot : la lumière 1 est à droite, la 2 à gauche)
        case "robot.phareRVB": nombre(2); args(c, 1); emettre(OP.SUB); for (let i = 1; i < 4; i++) { if (!a[i]) throw pasIci(c); expr(a[i]); } sys(SYS.LUMIERE); return rien();
        case "robot.phare": {
          const k = constante(a[1]);
          if (k === undefined || !COULEURS[k]) throw pasIci(c);
          nombre(2); args(c, 1); emettre(OP.SUB); COULEURS[k].forEach(nombre); sys(SYS.LUMIERE);
          return rien();
        }
        // la télécommande (mBot)
        case "robot.surTouche": {
          telecommande(c);
          const k = constante(a[0]);
          if (k === undefined) throw pasIci(c);
          emettre(OP.ONIR, 0, k);
          aFaire.push({ corps: fonctionArgument(a[1], c), sorte: "telecommande", trou: trou16() });
          return rien();
        }
        case "robot.surToucheQuelconque":
          telecommande(c);
          emettre(OP.ONIR, 1, 0);
          aFaire.push({ corps: fonctionArgument(a[0], c), sorte: "telecommande", trou: trou16() });
          return rien();
        case "robot.toucheEnfoncee": telecommande(c); args(c, 1); sys(SYS.IR_ENFONCEE); return donne(true);
        case "robot.codeTouche": telecommande(c); sys(SYS.IR_CODE); return donne(true);
        case "robot.valeurTouche": args(c, 1); return donne(true);
      }
      if (nom && /^led\./.test(nom)) throw new ErreurArduino("Le " + nomRobot + " n'a pas d'écran : enlève le bloc « " + nom + " » (catégorie LED)" + ou(c) + ".");
      throw blocPasIci(c, nom || texte(c));
    }

    function renvoieValeur(d) {
      let oui = false;
      (function voir(n) {
        if (n.kind === K.ReturnStatement && n.expression) oui = true;
        if (n.kind === K.FunctionExpression || n.kind === K.ArrowFunction) return;
        ts.forEachChild(n, voir);
      })(d.body);
      return oui;
    }

    // ---- les instructions ----
    function instr(s) {
      switch (s.kind) {
        case K.Block: s.statements.forEach(instr); return;
        case K.EmptyStatement: return;
        case K.FunctionDeclaration: return;              // écrites à part
        case K.VariableStatement:
          for (const d of s.declarationList.declarations) {
            if (d.name.kind !== K.Identifier) throw pasIci(d);
            if (locales && !locales.has(d.name.text)) locales.set(d.name.text, locales.size);
            const v = variable(d.name.text, d);
            if (d.initializer) expr(d.initializer); else nombre(0);
            ecrire(v);
          }
          return;
        case K.ExpressionStatement: {
          const e = s.expression;
          if (e.kind === K.CallExpression) { appel(e, false); return; }
          if (e.kind === K.BinaryExpression) { binaire(e, false); return; }
          if (e.kind === K.PrefixUnaryExpression || e.kind === K.PostfixUnaryExpression) {
            if (e.operator !== K.PlusPlusToken && e.operator !== K.MinusMinusToken) throw pasIci(e);
            const v = cible(e.operand);
            lire(v); nombre(1); emettre(e.operator === K.PlusPlusToken ? OP.ADD : OP.SUB); ecrire(v);
            return;
          }
          throw pasIci(e);
        }
        case K.IfStatement: {
          expr(s.expression);
          emettre(OP.JZ); const t1 = trou16();
          instr(s.thenStatement);
          if (s.elseStatement) {
            emettre(OP.JMP); const t2 = trou16();
            boucher(t1, ici());
            instr(s.elseStatement);
            boucher(t2, ici());
          } else boucher(t1, ici());
          return;
        }
        case K.WhileStatement: {
          const b = { sorties: [], suites: [] };
          const debut = ici();
          expr(s.expression);
          emettre(OP.JZ); b.sorties.push(trou16());
          boucles.push(b);
          instr(s.statement);
          boucles.pop();
          b.suites.forEach((p) => boucher(p, debut));
          emettre(OP.YIELD, OP.JMP); boucher(trou16(), debut);
          b.sorties.forEach((p) => boucher(p, ici()));
          return;
        }
        case K.DoStatement: {
          const b = { sorties: [], suites: [] };
          const debut = ici();
          boucles.push(b);
          instr(s.statement);
          boucles.pop();
          const test = ici();
          b.suites.forEach((p) => boucher(p, test));
          emettre(OP.YIELD);
          expr(s.expression);
          emettre(OP.JNZ); boucher(trou16(), debut);
          b.sorties.forEach((p) => boucher(p, ici()));
          return;
        }
        case K.ForStatement: {
          if (s.initializer) {
            if (s.initializer.kind === K.VariableDeclarationList) instr({ kind: K.VariableStatement, declarationList: s.initializer });
            else if (s.initializer.kind === K.BinaryExpression) binaire(s.initializer, false);
            else throw pasIci(s);
          }
          const b = { sorties: [], suites: [] };
          const debut = ici();
          if (s.condition) { expr(s.condition); emettre(OP.JZ); b.sorties.push(trou16()); }
          boucles.push(b);
          instr(s.statement);
          boucles.pop();
          const suite = ici();
          b.suites.forEach((p) => boucher(p, suite));
          if (s.incrementor) instr({ kind: K.ExpressionStatement, expression: s.incrementor });
          emettre(OP.YIELD, OP.JMP); boucher(trou16(), debut);
          b.sorties.forEach((p) => boucher(p, ici()));
          return;
        }
        case K.BreakStatement:
          if (!boucles.length || s.label) throw pasIci(s);
          emettre(OP.JMP); boucles[boucles.length - 1].sorties.push(trou16());
          return;
        case K.ContinueStatement:
          if (!boucles.length || s.label) throw pasIci(s);
          emettre(OP.JMP); boucles[boucles.length - 1].suites.push(trou16());
          return;
        case K.ReturnStatement:
          if (locales) {
            if (s.expression) { expr(s.expression); emettre(OP.RETV); } else emettre(OP.RET);
            return;
          }
          if (sortieTache) { emettre(OP.JMP); sortieTache.trous.push(trou16()); return; }
          throw pasIci(s);
      }
      throw pasIci(s);
    }

    // ---- le programme : « au démarrage », puis les tâches, puis les fonctions ----
    if (tempoVariable) { nombre(120); ecrire(gl("$tempo")); }
    for (const st of sf.statements) instr(st);
    emettre(OP.FIN);
    // (les tâches peuvent en lancer d'autres : la liste grandit pendant qu'on la parcourt)
    for (let i = 0; i < aFaire.length; i++) {
      const t = aFaire[i];
      const garde = { boucles, sortieTache };
      boucles = [];
      sortieTache = { trous: [] };
      const debut = ici();
      boucher(t.trou, debut);
      if (t.ecrireCorps) t.ecrireCorps(); else instr(t.corps);
      const fin = ici();
      sortieTache.trous.forEach((p) => boucher(p, fin));
      if (t.sorte === "toujours") { nombre(t.pause); sys(SYS.PAUSE); emettre(OP.JMP); boucher(trou16(), debut); }
      else emettre(OP.FIN);
      boucles = garde.boucles;
      sortieTache = garde.sortieTache;
    }
    for (const [, f] of fonctions) {
      const d = f.decl;
      locales = new Map();
      d.parameters.forEach((p) => {
        if (p.name.kind !== K.Identifier) throw pasIci(p);
        locales.set(p.name.text, locales.size);
      });
      const nParams = locales.size;
      // les variables locales, comptées d'avance : l'appel leur réserve une place
      (function compter(n) {
        if (n.kind === K.VariableDeclaration && n.name.kind === K.Identifier && !locales.has(n.name.text)) locales.set(n.name.text, locales.size);
        if (n.kind === K.FunctionExpression || n.kind === K.ArrowFunction) return;
        ts.forEachChild(n, compter);
      })(d.body);
      f.nLocales = locales.size - nParams;
      boucles = [];
      sortieTache = null;
      f.entree = ici();
      if (d.body) instr(d.body);
      if (renvoieValeur(d)) { nombre(0); emettre(OP.RETV); } else emettre(OP.RET);
      locales = null;
    }
    for (const [, f] of fonctions) {
      for (const ap of f.appels) {
        boucher(ap.pos, f.entree);
        octets[ap.pos + 3] = f.nLocales;
      }
    }

    // ---- l'entête ----
    if (octets.length > 0x27f0) throw new ErreurArduino("Le programme est trop long pour le " + nomRobot + ".");
    let somme = 0;
    for (const b of octets) somme = (somme + b) & 0xffff;
    const entete = [0x53, 0x49, 0x50, 0x31, ROBOT_ID[robot] || 0, globales.size, octets.length & 0xff, octets.length >> 8,
      somme & 0xff, somme >> 8, 0, 0, 0, 0, 0, 0];
    return { octets: Uint8Array.from(entete.concat(octets)), globales: [...globales.keys()] };
  }

  // ---------- l'image à écrire : le programme de base, puis le code de l'élève à 0x5000 ----------
  function image(base, prog) {
    if (base.length > PROG) throw new Error("programme de base trop long");
    const pages = [];
    const ajouter = (adresse, octets) => {
      for (let i = 0; i < octets.length; i += PAGE) {
        const p = new Uint8Array(PAGE).fill(0xff);
        p.set(octets.subarray(i, i + PAGE));
        pages.push({ adresse: adresse + i, octets: p });
      }
    };
    ajouter(0, base);
    ajouter(PROG, prog);
    return pages;
  }

  const base64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));

  // ---------- l'écriture dans le robot : le chargeur Arduino (optiboot, STK500 version 1), par Web Serial ----------
  const STK = { OK: 0x10, INSYNC: 0x14, SYNC: 0x30, EOP: 0x20, ENTER: 0x50, LEAVE: 0x51, ADDR: 0x55, PROG_PAGE: 0x64, READ_PAGE: 0x74, SIGN: 0x75 };
  const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

  class Liaison {
    constructor(port, baud) { this.port = port; this.baud = baud; this.recus = []; this.attente = null; }
    async ouvrir() {
      await this.port.open({ baudRate: this.baud, bufferSize: 4096 });
      this.lecteur = this.port.readable.getReader();
      this.ecrivain = this.port.writable.getWriter();
      (async () => {
        try {
          for (;;) {
            const { value, done } = await this.lecteur.read();
            if (done) break;
            for (const b of value) this.recus.push(b);
            if (this.attente) this.attente();
          }
        } catch (e) { /* port fermé */ }
      })();
    }
    async fermer() {
      try { await this.lecteur.cancel(); } catch (e) { /* rien */ }
      try { this.lecteur.releaseLock(); } catch (e) { /* rien */ }
      try { this.ecrivain.releaseLock(); } catch (e) { /* rien */ }
      try { await this.port.close(); } catch (e) { /* rien */ }
    }
    vider() { this.recus.length = 0; }
    async envoyer(octets) { await this.ecrivain.write(Uint8Array.from(octets)); }
    // attend n octets (au plus ms millisecondes) ; null si rien
    async lire(n, ms) {
      const fin = Date.now() + ms;
      while (this.recus.length < n) {
        const reste = fin - Date.now();
        if (reste <= 0) return null;
        await new Promise((r) => { this.attente = r; setTimeout(r, Math.min(reste, 50)); });
        this.attente = null;
      }
      return this.recus.splice(0, n);
    }
    async commande(octets, nReponse, ms) {
      await this.envoyer(octets);
      const r = await this.lire(nReponse + 2, ms || 500);
      if (!r || r[0] !== STK.INSYNC || r[r.length - 1] !== STK.OK) throw new Error("STK");
      return r.slice(1, -1);
    }
  }

  // Relance la carte (DTR, comme l'IDE Arduino) et prend contact avec son chargeur. Après la relance, le chargeur
  // fait clignoter sa lumière (jusqu'à 0,4 s) sans lire la liaison, puis attend une commande pendant 1 s : on
  // n'envoie donc qu'une demande à la fois (la puce ne garde que 2 octets en attente) et on confirme par une seconde
  // réponse nette, sinon un reste de commande lui ferait quitter le chargeur.
  async function synchroniser(l) {
    const SYNC = [STK.SYNC, STK.EOP];
    for (let essai = 0; essai < 3; essai++) {
      await l.port.setSignals({ dataTerminalReady: false, requestToSend: false });
      await attendre(250);
      await l.port.setSignals({ dataTerminalReady: true, requestToSend: true });
      await attendre(50);
      l.vider();
      const fin = Date.now() + 1300;
      let delai = 600;
      while (Date.now() < fin) {
        await l.envoyer(SYNC);
        const r = await l.lire(2, delai);
        delai = 200;
        if (!r) continue;
        if (r[0] === STK.INSYNC && r[1] === STK.OK) {
          await attendre(20);
          l.vider();
          await l.envoyer(SYNC);
          const r2 = await l.lire(2, 300);
          await attendre(20);
          if (r2 && r2[0] === STK.INSYNC && r2[1] === STK.OK && !l.recus.length) return true;
          break;
        }
        await attendre(20);
        l.vider();
      }
    }
    return false;
  }

  const VITESSES = [115200, 57600];   // chargeur optiboot (Uno, mBot) ; ancien chargeur (Duemilanove)

  // pages : [{ adresse, octets (128) }] ; progres(fraction, étape) avec étape « contact », « écriture », « vérification »
  async function envoyer(port, pages, progres) {
    const dire = (f, e) => { if (progres) progres(f, e); };
    let l = null;
    dire(0, "contact");
    for (const baud of VITESSES) {
      const essai = new Liaison(port, baud);
      try { await essai.ouvrir(); }
      catch (e) { throw new ErreurArduino("Le port USB est déjà pris (mBlock, l'IDE Arduino ou un autre onglet est-il ouvert ?). Ferme-le, débranche et rebranche le câble, puis réessaie."); }
      if (await synchroniser(essai)) { l = essai; break; }
      await essai.fermer();
    }
    if (!l) throw new ErreurArduino("Le robot ne répond pas. Vérifie le câble USB et que tu as choisi le bon port, ferme mBlock s'il est ouvert, puis réessaie.");
    try {
      const sig = await l.commande([STK.SIGN, STK.EOP], 3);
      if (sig[0] !== 0x1e || sig[1] !== 0x95 || sig[2] !== 0x0f) throw new ErreurArduino("Ce n'est pas la carte d'un mBot ou d'un Rover (puce inconnue).");
      await l.commande([STK.ENTER, STK.EOP], 0);
      const aVerifier = pages.filter((x) => x.adresse >= PROG);
      const total = pages.length + aVerifier.length;
      for (let i = 0; i < pages.length; i++) {
        const p = pages[i], mot = p.adresse >> 1;
        await l.commande([STK.ADDR, mot & 0xff, mot >> 8, STK.EOP], 0);
        await l.commande([STK.PROG_PAGE, 0, PAGE, 0x46, ...p.octets, STK.EOP], 0, 1000);
        dire((i + 1) / total, "écriture");
      }
      // vérification : on relit les pages du programme de l'élève
      for (let i = 0; i < aVerifier.length; i++) {
        const p = aVerifier[i], mot = p.adresse >> 1;
        await l.commande([STK.ADDR, mot & 0xff, mot >> 8, STK.EOP], 0);
        const lu = await l.commande([STK.READ_PAGE, 0, PAGE, 0x46, STK.EOP], PAGE, 1000);
        for (let k = 0; k < PAGE; k++) if (lu[k] !== p.octets[k]) throw new ErreurArduino("L'écriture dans le robot a échoué (vérification). Réessaie.");
        dire((pages.length + i + 1) / total, "vérification");
      }
      await l.commande([STK.LEAVE, STK.EOP], 0);
    } catch (e) {
      if (e instanceof ErreurArduino) throw e;
      throw new ErreurArduino("La liaison avec le robot a été coupée. Réessaie (sans débrancher le câble pendant l'envoi).");
    } finally {
      await l.fermer();
    }
  }

  window.SIP_ARDUINO = { traduire, image, envoyer, base64, ErreurArduino, OP, SYS, PROG, PAGE, NOMS, ENUMS };
})();
