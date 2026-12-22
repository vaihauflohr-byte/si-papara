/* SI Papara — page Robots (entrainements/robots.html) : programmer les robots de la classe sans quitter le site.
   L'élève choisit son robot (Keyestudio, Maqueen, Mecanum, mBot ou Rover) puis ce qu'il fait (le tutoriel sumo, ou programmer librement) ;
   MakeCode s'ouvre dans la page (assets/makecode-embed.js, mode « controller »), avec les blocs Robot en français
   déjà là (contenu/robots.js, fait par outils/robots/construire.py).

   Où va le programme :
   - dans ce navigateur, à part pour chaque élève (clé sip_robots_v1:<qui>:<robot>:<activité>), une seconde après chaque
     changement : { quand, projet, sale (pas encore sur le compte), serveur (date du compte de la version envoyée) } ;
   - sur le compte de l'élève connecté (supabase/robots.sql : robots_eleves), 5 s après le dernier changement et en
     quittant l'éditeur ; sans réseau, il reste ici et part tout seul plus tard (10 s, 20 s, 40 s… 2 min au plus).
     En ouvrant une activité, la page lit le compte et garde la version la plus récente (celle d'un autre poste, ou celle
     d'ici si elle n'avait pas encore pu partir) ;
   - « En direct » (supabase/robots.sql : atelier « robots » de la table direct) : le programme (texte de main.ts) et
     l'étape du tutoriel, au plus toutes les 10 s, et un signe de vie toutes les 30 s tant que l'éditeur est à l'écran.
   Le professeur peut rouvrir le programme d'un élève depuis « En direct » : robots.html#copie (rien n'est gardé).

   Les robots à carte Arduino (le mBot, le Rover) n'ont pas de micro:bit : MakeCode s'ouvre avec controller=2 et confie son bouton
   Télécharger à la page, qui traduit le programme (main.ts) pour le programme de base du robot et l'écrit dans le
   robot par le câble USB (Web Serial : Chrome ou Edge sur ordinateur) : assets/robots-arduino.js.
   Adresses : robots.html (le choix), #<robot>/<activité> (robot : keyestudio, maqueen, mecanum, mbot, rover ; activité : sumo,
   libre, test ; le Rover, sans capteur pour l'instant, n'a pas le sumo), #copie. */
(function () {
  "use strict";
  const MK = window.SIP && SIP.ROBOTS_MK;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Les robots et les activités ----------
  const ROBOTS = {
    keyestudio: {
      nom: "Robot Keyestudio",
      court: "Keyestudio",
      desc: "Le robot du concours de sumo : une grosse batterie au milieu, deux phares à l'avant.",
      descTest: "Un programme tout prêt qui vérifie tout le robot : moteurs, phares, distance, capteurs de sol et d'obstacle, les 18 lumières, le buzzer, le capteur de lumière et la télécommande. Envoie-le au robot, puis appuie sur A pour passer d'un test à l'autre.",
      activites: ["sumo", "libre", "telecommande", "test"],
      savoir: [
        "Ne mets <b>jamais</b> le bloc « bouton B » dans ton programme : le bouton B est branché sur le capteur d'obstacle droit du robot.",
        "Sous l'avant du robot, les deux capteurs de sol ont chacun une petite lumière (D2 et D6) : elle s'allume sur le blanc, elle s'éteint sur le noir. Si ce n'est pas le cas, préviens ton professeur.",
        "Les deux capteurs d'obstacle à l'avant ont aussi leur lumière (SIG1 et SIG2) : elle s'allume quand ils voient quelque chose de près.",
        "Télécommande : tu pilotes le robot avec n'importe quel téléphone (l'appli SI Papara suffit, iPhone compris). Le professeur ouvre la page Relais sur l'ordinateur de la salle, avec la micro:bit relais branchée. Ne change pas le groupe radio dans ce programme : c'est par la radio que le relais parle au robot.",
        "La micro:bit affiche ✘ puis le nom d'un robot (KEYESTUDIO, MAQUEEN, MECANUM) : ton programme a été fait sur la page d'un autre robot, ses blocs ne parlent pas à cette carte. Ouvre la page du robot affiché. ✘ puis « ON ? » : la carte des moteurs ne répond pas (interrupteur sur ON, batterie chargée).",
        "Pour arrêter le robot : le bouton au dos de la micro:bit (le programme repart du début), ou l'interrupteur sur OFF."
      ]
    },
    maqueen: {
      nom: "Robot Maqueen",
      court: "Maqueen",
      desc: "Le petit robot de DFRobot, à piles, avec ses deux « yeux » à ultrasons.",
      descTest: "Un programme tout prêt qui vérifie tout le robot : moteurs, phares, distance, capteurs de sol, les 4 lumières du dessous, le buzzer, la télécommande et les servomoteurs. Envoie-le au robot, puis appuie sur A pour passer d'un test à l'autre.",
      activites: ["sumo", "libre", "telecommande", "test"],
      savoir: [
        "Mets des piles chargées et l'interrupteur sur ON : avec le câble USB seul, les moteurs ne tournent pas.",
        "La Maqueen n'a pas de capteur d'obstacle infrarouge : le bloc « obstacle à gauche / à droite » regarde avec l'ultrason, de tout près (moins de 6 cm).",
        "Ses phares sont deux lumières rouges : toutes les couleurs les allument, « éteints » les éteint.",
        "Télécommande : tu pilotes le robot avec n'importe quel téléphone (l'appli SI Papara suffit, iPhone compris). Le professeur ouvre la page Relais sur l'ordinateur de la salle, avec la micro:bit relais branchée. Ne change pas le groupe radio dans ce programme : c'est par la radio que le relais parle au robot.",
        "La micro:bit affiche ✘ puis le nom d'un robot (KEYESTUDIO, MAQUEEN, MECANUM) : ton programme a été fait sur la page d'un autre robot, ses blocs ne parlent pas à cette carte. Ouvre la page du robot affiché. ✘ puis « ON ? » : la carte des moteurs ne répond pas (interrupteur sur ON, piles chargées).",
        "Pour arrêter le robot : le bouton au dos de la micro:bit (le programme repart du début), ou l'interrupteur sur OFF."
      ]
    },
    mecanum: {
      nom: "Robot Mecanum",
      court: "Mecanum",
      desc: "Le robot Keyestudio à quatre roues Mecanum (V1 ou V2.0 : le site reconnaît la version) : il avance, tourne, et glisse aussi sur le côté.",
      descTest: "Un programme tout prêt qui vérifie tout le robot : moteurs (glisser compris), phares, distance, les capteurs de sol, le buzzer, la télécommande, le servomoteur et les 4 lumières du dessous. Envoie-le au robot, puis appuie sur A pour passer d'un test à l'autre.",
      activites: ["sumo", "libre", "telecommande", "test"],
      savoir: [
        "Ses <b>roues Mecanum</b> ont de petits galets en biais : avec les blocs « glisser à gauche / à droite » et « diagonale », le robot se déplace sur le côté sans tourner. Les blocs « roue avant gauche… » et « rouler avant… droite… rotation » sont dans <b>plus</b>, sous la catégorie Robot.",
        "Mets ses deux batteries chargées et l'interrupteur sur ON : avec le câble USB seul, les moteurs ne tournent pas.",
        "Il existe deux versions du Mecanum Keyestudio, qui se ressemblent : la V1 (KS4031, KS4032 : deux capteurs de sol) et la V2.0 (KS4034, KS4035 : trois capteurs de sol). Le programme reconnaît tout seul la version du robot : les blocs sont les mêmes.",
        "Sur la V2.0, les capteurs de sol et les 4 lumières du dessous utilisent des broches de l'écran de la micro:bit. Pour lire un capteur de sol, l'écran s'éteint un instant : il peut clignoter. Dès que tu allumes les 4 lumières, l'écran s'éteint pour de bon, jusqu'au prochain démarrage.",
        "Ses deux phares avant changent de couleur tout seuls : toutes les couleurs les allument, « éteints » les éteint.",
        "Il n'a pas de capteur d'obstacle infrarouge : le bloc « obstacle à gauche / à droite » regarde avec l'ultrason, de tout près (moins de 6 cm).",
        "Télécommande : tu pilotes le robot avec n'importe quel téléphone (l'appli SI Papara suffit, iPhone compris). Le professeur ouvre la page Relais sur l'ordinateur de la salle, avec la micro:bit relais branchée. Ne change pas le groupe radio dans ce programme : c'est par la radio que le relais parle au robot.",
        "La micro:bit affiche ✘ puis le nom d'un robot (KEYESTUDIO, MAQUEEN, MECANUM) : ton programme a été fait sur la page d'un autre robot, ses blocs ne parlent pas à cette carte. Ouvre la page du robot affiché. ✘ puis « ON ? » : la carte des moteurs ne répond pas (interrupteur sur ON, batteries chargées).",
        "Pour arrêter le robot : le bouton au dos de la micro:bit (le programme repart du début), ou l'interrupteur sur OFF."
      ]
    },
    mbot: {
      nom: "Robot mBot",
      court: "mBot",
      desc: "Le robot bleu de Makeblock, à carte Arduino : ultrason à l'avant, deux phares, un buzzer, une télécommande.",
      arduino: true,
      descTest: "Un programme tout prêt qui vérifie le mBot : moteurs, phares, distance, capteurs de sol, télécommande et capteur de lumière. Envoie-le au robot, puis appuie sur le bouton de la carte pour passer d'un test à l'autre (le mBot bipe le numéro du test).",
      activites: ["sumo", "libre", "test"],
      savoir: [
        "Pour envoyer ton programme au mBot, il faut <b>Chrome ou Edge sur un ordinateur</b> (pas une tablette), et le câble USB du mBot.",
        "Le mBot n'a pas d'écran : les blocs « afficher » ne montrent rien, ils attendent seulement le même temps que sur la micro:bit. Il te parle avec ses deux phares et son buzzer.",
        "Le bouton A est le petit bouton de la carte (pas le bouton « reset »). Il n'y a pas de bouton B.",
        "Le mBot n'a pas de capteur d'obstacle infrarouge : le bloc « obstacle à gauche / à droite » regarde avec l'ultrason, de tout près (moins de 8 cm).",
        "Le mBot calcule en nombres entiers : 7 ÷ 2 donne 3. Les blocs de texte, de radio, de l'écran (LED) ne marchent pas : en cliquant sur Télécharger, la page te dit lequel enlever.",
        "Mets des piles chargées et l'interrupteur sur ON : avec le câble USB seul, les moteurs tournent mal. Pour l'arrêter : l'interrupteur sur OFF."
      ]
    },
    rover: {
      nom: "Robot Rover",
      court: "Rover",
      desc: "Le robot à chenilles de DFRobot, à carte Arduino. Pour l'instant sans capteur : il roule et allume sa lumière.",
      arduino: true,
      activites: ["libre", "test"],          // pas de capteur : pas de tutoriel sumo
      tatami: false,
      port: "« Arduino Uno » (ou « USB Serial »)",
      sansBouton: true,                       // son programme démarre dès qu'on l'allume
      descTest: "Un programme tout prêt qui vérifie le Rover : dès qu'on l'allume, la lumière clignote 3 fois, puis il avance, recule et tourne à gauche et à droite.",
      savoir: [
        "Pour envoyer ton programme au Rover, il faut <b>Chrome ou Edge sur un ordinateur</b> (pas une tablette), et son câble USB.",
        "Le Rover n'a <b>pas de bouton</b> : ton programme démarre tout de suite, juste après l'envoi et chaque fois qu'on l'allume. Envoie-le avec l'interrupteur sur OFF, débranche le câble, pose le Rover par terre, puis allume-le.",
        "Pour l'instant, il n'a pas de capteur : pas de tutoriel sumo. Ses blocs Robot : les déplacements, et la petite lumière « L » de sa carte.",
        "Pas d'écran ni de buzzer : les blocs « afficher » attendent seulement le même temps que sur la micro:bit, et les blocs Musique ne marchent pas.",
        "Il calcule en nombres entiers : 7 ÷ 2 donne 3.",
        "Il tourne sur place quand il devrait avancer ? Un moteur est branché à l'envers : préviens ton professeur."
      ]
    }
  };
  const ACTIVITES = {
    sumo: { nom: "Tutoriel sumo", desc: "Cinq missions guidées, du départ au match. Ton programme grandit à chaque mission, et tu le testes sur le robot à la fin de chacune.", ouvrir: "Commencer" },
    libre: { nom: "Programmer librement", desc: "Tous les blocs Robot, rangés dans la catégorie orange « Robot ». Ton programme commence par « arrêter le robot ».", ouvrir: "Ouvrir" },
    telecommande: { nom: "Télécommande", desc: "Pilote ton robot avec ton téléphone, depuis l'appli SI Papara (iPhone compris), sans rien installer. Ton programme (catégorie bleue « Téléphone ») dit ce que font le joystick et les boutons.", ouvrir: "Ouvrir" },
    test: { nom: "Tester le robot", desc: "Un programme tout prêt qui vérifie le robot : moteurs, phares, distance, capteurs de sol (et d'obstacle). Envoie-le au robot, puis appuie sur A pour passer d'un test à l'autre.", ouvrir: "Ouvrir", fixe: true }
  };
  // le nom du projet dans MakeCode (programme libre, télécommande et test)
  const nomProjet = (robot, act) => (act === "test" ? "Test du robot " + ROBOTS[robot].court
    : act === "telecommande" ? ROBOTS[robot].nom + " Télécommande" : ROBOTS[robot].nom);
  // le projet de départ d'une activité (contenu/robots.js)
  const projetDepart = (robot, act) => { const M = MK[robot]; return act === "test" ? M.test : act === "telecommande" ? M.telecommande : M.projet; };
  // Le pilote du robot dans un programme gardé (custom.ts ; tutorial.custom.ts et l'en-tête dans le tutoriel) : toujours
  // celui du site, pour que les corrections arrivent aussi dans les programmes déjà commencés (comme la V1 du Mecanum,
  // reconnue depuis le 8 décembre). Seuls les fichiers qui commencent comme nos pilotes changent ; les blocs restent.
  const DEBUT_PILOTE = "/**\n * Blocs du robot ";
  function piloteAJour(p, robot, act) {
    const M = MK[robot], pilote = M && M.projet && M.projet["custom.ts"];
    if (!p || !p.text || !pilote) return p;
    const neuf = (f) => (f === "custom.ts" && act === "telecommande" && M.telecommande ? M.telecommande["custom.ts"] : pilote);
    const vieux = (t) => typeof t === "string" && t.startsWith(DEBUT_PILOTE);
    let text = p.text, header = p.header;
    for (const f of ["custom.ts", "tutorial.custom.ts"]) {
      if (vieux(text[f]) && text[f] !== neuf(f)) { text = text === p.text ? Object.assign({}, text) : text; text[f] = neuf(f); }
    }
    const tu = header && header.tutorial;
    if (tu) {
      const maj = {};
      if (vieux(tu.customTs) && tu.customTs.trim() !== pilote.trim()) {
        maj.customTs = pilote;
        if (typeof tu.tutorialMd === "string") maj.tutorialMd = tu.tutorialMd.replace(/```customts\n\/\*\*\n \* Blocs du robot [\s\S]*?\n```/, () => "```customts\n" + pilote.replace(/\n+$/, "") + "\n```");
      }
      // la boîte à outils d'un tutoriel ne montre que les blocs de son code (tutorialCode, calculé au début du tutoriel) :
      // les blocs « fantômes » (```ghost) ajoutés depuis au tutoriel du robot y sont ajoutés, comme MakeCode les écrit
      const md = M.tutos && M.tutos[act], code = typeof tu.tutorialCode === "string" ? [tu.tutorialCode] : tu.tutorialCode;
      if (typeof md === "string" && Array.isArray(code)) {
        const manquants = [...md.matchAll(/```ghost\n([\s\S]*?)\n```/g)].map((m) => "{\n" + m[1] + "\n}").filter((c) => code.indexOf(c) < 0);
        if (manquants.length) maj.tutorialCode = code.concat(manquants);
      }
      if (Object.keys(maj).length) header = Object.assign({}, header, { tutorial: Object.assign({}, tu, maj) });
    }
    return text === p.text && header === p.header ? p : Object.assign({}, p, { text, header });
  }

  // ---------- Dessins des robots (vus de dessus, l'avant à droite) ----------
  const DESSINS = {
    keyestudio: `<svg viewBox="0 0 220 150" role="img" aria-label="Le robot Keyestudio vu de dessus">
      <rect x="44" y="6" width="50" height="22" rx="7" fill="#222"/><ellipse cx="69" cy="17" rx="13" ry="7" fill="#f2c230"/>
      <rect x="44" y="122" width="50" height="22" rx="7" fill="#222"/><ellipse cx="69" cy="133" rx="13" ry="7" fill="#f2c230"/>
      <path d="M30 28 H128 A47 47 0 0 1 128 122 H30 a8 8 0 0 1 -8 -8 V36 a8 8 0 0 1 8 -8 Z" fill="#1f252c" stroke="#59636e" stroke-width="2"/>
      <rect x="62" y="60" width="66" height="30" rx="13" fill="#2f6fd6"/><rect x="62" y="60" width="18" height="30" rx="8" fill="#9ec3f5"/>
      <rect x="138" y="44" width="7" height="62" rx="2" fill="#444" stroke="#888" stroke-width="1"/>
      <circle cx="160" cy="48" r="9" fill="#eef6ff" stroke="#8fb0ee" stroke-width="2"/><circle cx="160" cy="102" r="9" fill="#eef6ff" stroke="#8fb0ee" stroke-width="2"/>
      <path d="M186 75 h22 m-7 -6 l7 6 l-7 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="197" y="96" font-size="12" text-anchor="middle" fill="currentColor">avant</text></svg>`,
    maqueen: `<svg viewBox="0 0 220 150" role="img" aria-label="Le robot Maqueen vu de dessus">
      <rect x="58" y="8" width="52" height="22" rx="7" fill="#222"/><ellipse cx="84" cy="19" rx="14" ry="7" fill="#c9ced6"/>
      <rect x="58" y="120" width="52" height="22" rx="7" fill="#222"/><ellipse cx="84" cy="131" rx="14" ry="7" fill="#c9ced6"/>
      <rect x="34" y="30" width="126" height="90" rx="34" fill="#2b3038" stroke="#59636e" stroke-width="2"/>
      <rect x="56" y="46" width="66" height="58" rx="5" fill="#111"/>
      ${[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].map((j) => `<circle cx="${70 + i * 10}" cy="${55 + j * 10}" r="2.2" fill="#e0453a"/>`).join("")).join("")}
      <circle cx="148" cy="58" r="12" fill="#d8dde3" stroke="#8a929b" stroke-width="2"/><circle cx="148" cy="58" r="6" fill="#8a929b"/>
      <circle cx="148" cy="92" r="12" fill="#d8dde3" stroke="#8a929b" stroke-width="2"/><circle cx="148" cy="92" r="6" fill="#8a929b"/>
      <path d="M186 75 h22 m-7 -6 l7 6 l-7 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="197" y="96" font-size="12" text-anchor="middle" fill="currentColor">avant</text></svg>`,
    mecanum: `<svg viewBox="0 0 220 150" role="img" aria-label="Le robot Mecanum vu de dessus">
      ${[[34, 6], [116, 6], [34, 120], [116, 120]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="48" height="24" rx="6" fill="#222"/>` +
        [0, 1, 2, 3, 4].map((k) => `<path d="M${x + 8 + k * 8} ${y + 4} l${i < 2 ? 6 : -6} 16" stroke="#6b7480" stroke-width="2.5" stroke-linecap="round"/>`).join("")).join("")}
      <rect x="26" y="30" width="146" height="90" rx="10" fill="#20262d" stroke="#59636e" stroke-width="2"/>
      <rect x="44" y="52" width="46" height="46" rx="5" fill="#111"/>
      ${[0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3, 4].map((j) => `<circle cx="${51 + i * 8}" cy="${59 + j * 8}" r="1.9" fill="#e0453a"/>`).join("")).join("")}
      <circle cx="152" cy="58" r="12" fill="#d8dde3" stroke="#8a929b" stroke-width="2"/><circle cx="152" cy="58" r="6" fill="#8a929b"/>
      <circle cx="152" cy="92" r="12" fill="#d8dde3" stroke="#8a929b" stroke-width="2"/><circle cx="152" cy="92" r="6" fill="#8a929b"/>
      <circle cx="163" cy="38" r="4" fill="#ff5a5f"/><circle cx="163" cy="112" r="4" fill="#4fd1c5"/>
      <path d="M186 75 h22 m-7 -6 l7 6 l-7 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="197" y="96" font-size="12" text-anchor="middle" fill="currentColor">avant</text></svg>`,
    mbot: `<svg viewBox="0 0 220 150" role="img" aria-label="Le robot mBot vu de dessus">
      <rect x="40" y="4" width="60" height="24" rx="9" fill="#222"/><rect x="48" y="9" width="44" height="14" rx="5" fill="#59636e"/>
      <rect x="40" y="122" width="60" height="24" rx="9" fill="#222"/><rect x="48" y="127" width="44" height="14" rx="5" fill="#59636e"/>
      <rect x="20" y="28" width="132" height="94" rx="10" fill="#1f6fd1" stroke="#0e4f9e" stroke-width="2"/>
      <rect x="36" y="44" width="78" height="62" rx="6" fill="#e9eef4" stroke="#9aa7b4" stroke-width="1.5"/>
      <rect x="46" y="62" width="26" height="26" rx="3" fill="#2b3038"/>
      <circle cx="100" cy="56" r="5" fill="#5ee07a"/><circle cx="100" cy="94" r="5" fill="#5ee07a"/>
      <rect x="146" y="42" width="14" height="66" rx="3" fill="#1d5fb8" stroke="#0e4f9e" stroke-width="1.5"/>
      <circle cx="160" cy="58" r="10" fill="#d8dde3" stroke="#8a929b" stroke-width="2"/><circle cx="160" cy="58" r="5" fill="#8a929b"/>
      <circle cx="160" cy="92" r="10" fill="#d8dde3" stroke="#8a929b" stroke-width="2"/><circle cx="160" cy="92" r="5" fill="#8a929b"/>
      <path d="M186 75 h22 m-7 -6 l7 6 l-7 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="197" y="96" font-size="12" text-anchor="middle" fill="currentColor">avant</text></svg>`,
    rover: `<svg viewBox="0 0 220 150" role="img" aria-label="Le robot Rover vu de dessus">
      <rect x="18" y="6" width="150" height="30" rx="15" fill="#2a2d31"/><path d="M33 9 v24 M45 9 v24 M57 9 v24 M69 9 v24 M81 9 v24 M93 9 v24 M105 9 v24 M117 9 v24 M129 9 v24 M141 9 v24 M153 9 v24" stroke="#4b5058" stroke-width="3"/>
      <rect x="18" y="114" width="150" height="30" rx="15" fill="#2a2d31"/><path d="M33 117 v24 M45 117 v24 M57 117 v24 M69 117 v24 M81 117 v24 M93 117 v24 M105 117 v24 M117 117 v24 M129 117 v24 M141 117 v24 M153 117 v24" stroke="#4b5058" stroke-width="3"/>
      <rect x="24" y="36" width="138" height="78" rx="6" fill="#c7ccd2" stroke="#8a929b" stroke-width="2"/>
      <rect x="40" y="44" width="106" height="62" rx="5" fill="#1d4f8f" stroke="#0e2f5a" stroke-width="1.5"/>
      <rect x="54" y="56" width="40" height="38" rx="3" fill="#2b3038"/>
      <circle cx="122" cy="62" r="5" fill="#5ee07a"/><text x="122" y="84" font-size="11" text-anchor="middle" fill="#e9eef4">L</text>
      <path d="M186 75 h22 m-7 -6 l7 6 l-7 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="197" y="96" font-size="12" text-anchor="middle" fill="currentColor">avant</text></svg>`
  };

  // ---------- Qui travaille ici ----------
  function session() {
    try { return window.SIP && SIP.session ? SIP.session.get() : JSON.parse(localStorage.getItem("sip_session")); } catch (e) { return null; }
  }
  function qui() {
    const s = session();
    return !s ? "invite" : s.apercu ? "apercu" : "e:" + String(s.eleve_id || s.nom || "?");
  }
  const api = () => (window.SIP && SIP.api && SIP.api.robotLire ? SIP.api : null);
  // le compte : un élève connecté (pas l'aperçu du professeur), le site relié à sa base, et la base prête (robots.sql)
  let baseAbsente = false;
  function compte() { const s = session(); return !!(s && !s.apercu && api() && !baseAbsente); }
  const avecDelai = (p, ms) => Promise.race([p, new Promise((ok, ko) => setTimeout(() => ko(new Error("DELAI")), ms))]);
  const msgErr = (e) => String((e && e.message) || e || "");
  const memeT = (a, b) => !!a && !!b && (a === b || Date.parse(a) === Date.parse(b));
  const sansBase = (e) => /robots_liste|robot_lire|robot_garder|robot_effacer|does not exist|schema cache|PGRST202|ROBOT_INCONNU|ROBOT_ACTIVITE/i.test(msgErr(e));

  // ---------- Gardé dans ce navigateur ----------
  const PREFIXE = "sip_robots_v1:";
  const cle = (robot, act) => PREFIXE + qui() + ":" + robot + ":" + act;
  function lireCle(k) {
    try {
      const d = JSON.parse(localStorage.getItem(k));
      if (!d || !d.projet || !d.projet.header || !d.projet.text) return null;
      if (d.sale === undefined) d.sale = true;          // gardé avant le compte (1re version de la page) : pas encore envoyé
      return d;
    } catch (e) { return null; }
  }
  const lireGarde = (robot, act) => lireCle(cle(robot, act));
  // garde ; si la place manque, enlève les programmes les plus anciens (des autres activités ou des autres élèves)
  function garder(k, valeur) {
    const v = JSON.stringify(valeur);
    for (let essai = 0; essai < 40; essai++) {
      try { localStorage.setItem(k, v); return true; } catch (e) { if (!enleverLePlusVieux(k)) return false; }
    }
    return false;
  }
  function enleverLePlusVieux(sauf) {
    let vieux = null, quand = Infinity;
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || k.indexOf(PREFIXE) !== 0 || k === sauf) continue;
      let q = 0; try { q = JSON.parse(localStorage.getItem(k)).quand || 0; } catch (e) { q = 0; }
      if (q < quand) { quand = q; vieux = k; }
    }
    if (!vieux) return false;
    localStorage.removeItem(vieux);
    return true;
  }
  const heure = (t) => new Date(t).toLocaleString("fr-FR", { weekday: "long", hour: "2-digit", minute: "2-digit" });

  // ---------- Sur le compte : la liste (pour le choix) ----------
  let distants = null;          // "robot:activité" → date du programme sur le compte ; null : pas lue
  async function lireListeCompte() {
    if (!compte()) return;
    const t0 = Date.now();
    try {
      const L = await avecDelai(api().robotsListe(), 8000);
      distants = {};
      (L || []).forEach((x) => { distants[x.robot + ":" + x.activite] = x.maj_le; });
      Object.keys(ROBOTS).forEach((r) => Object.keys(ACTIVITES).forEach((a) => {
        const g = lireGarde(r, a);
        // (pas un programme gardé il y a moins de 2 min : son envoi au compte a pu croiser la lecture de la liste)
        if (g && g.serveur && !g.sale && g.quand < t0 - 120000 && !distants[r + ":" + a]) try { localStorage.removeItem(cle(r, a)); } catch (e) { /* rien */ }
      }));
    } catch (e) { if (sansBase(e)) baseAbsente = true; }
    if (!ouvert && !ouverture) afficherChoix();
  }

  // ---------- Le choix ----------
  let robotChoisi = "keyestudio", avis = "";
  try { const r = localStorage.getItem("sip_robots_robot"); if (ROBOTS[r]) robotChoisi = r; } catch (e) { /* rien */ }

  function afficherChoix() {
    document.body.classList.remove("rb-plein");
    const s = session(), cpt = compte();
    const q = $("qui"); if (q) q.innerHTML = !s ? "Pas connecté" : s.apercu ? "Aperçu du professeur" : "Connecté : <b>" + esc(s.nom) + "</b>";          // assets/menu.js l'écrit dans l'en-tête
    $("robots").innerHTML = Object.keys(ROBOTS).map((r) => `<button type="button" class="rb-carte" data-r="${r}" aria-pressed="${r === robotChoisi}">
        ${DESSINS[r]}<b>${esc(ROBOTS[r].nom)}</b><span class="discret">${esc(ROBOTS[r].desc)}</span></button>`).join("");
    $("robots").querySelectorAll("[data-r]").forEach((b) => b.onclick = () => {
      robotChoisi = b.dataset.r;
      try { localStorage.setItem("sip_robots_robot", robotChoisi); } catch (e) { /* rien */ }
      afficherChoix();
    });
    const R = ROBOTS[robotChoisi];
    // l'image de chaque activité (assets/vignettes.js) ; sans la banque d'images, la carte reste en texte
    const vue = (a) => (SIP.vignette ? SIP.vignette.tete({ sumo: "tuto-sumo", libre: "robot-libre", telecommande: "telecommande", test: "robot-test" }[a]) : "");
    $("activites").classList.toggle("im", !!vue("sumo"));
    $("activites").innerHTML = (R.activites || Object.keys(ACTIVITES)).map((a) => {
      const A = ACTIVITES[a];
      if (A.fixe) return `<div class="carte">${vue(a)}<b>${esc(A.nom)}</b><span class="discret">${esc(R.descTest || A.desc)}</span>
        <span class="rb-btns"><a class="btn sec" href="#${robotChoisi}/${a}">${esc(A.ouvrir)}</a></span></div>`;
      const g = lireGarde(robotChoisi, a), d = distants && distants[robotChoisi + ":" + a];
      const inv = s && !s.apercu ? lireCle(PREFIXE + "invite:" + robotChoisi + ":" + a) : null;
      const garde = d ? `✓ Ton programme est sur ton compte (${esc(heure(d))}) : tu le retrouves sur n'importe quel poste.`
        : g ? `✓ Ton programme est gardé ici (${esc(heure(g.quand))})${cpt && g.sale ? ", il partira sur ton compte à l'ouverture" : ""}.` : "";
      return `<div class="carte">${vue(a)}<b>${esc(A.nom)}</b><span class="discret">${esc(A.desc)}</span>
        ${garde ? `<span class="rb-garde">${garde}</span>` : ""}
        ${inv ? `<span class="discret">Un programme a été fait sur cet appareil sans être connecté (${esc(heure(inv.quand))}). <button type="button" class="btn-lien" data-inv="${a}">C'est le mien : le reprendre</button></span>` : ""}
        <span class="rb-btns"><a class="btn" href="#${robotChoisi}/${a}">${g || d ? "Reprendre" : esc(A.ouvrir)}</a>
        ${g || d ? `<button type="button" class="btn-lien" data-zero="${a}">Recommencer à zéro</button>` : ""}</span></div>`;
    }).join("");
    $("activites").querySelectorAll("[data-zero]").forEach((b) => b.onclick = () => recommencer(robotChoisi, b.dataset.zero));
    $("activites").querySelectorAll("[data-inv]").forEach((b) => b.onclick = () => reprendreInvite(robotChoisi, b.dataset.inv));
    $("ou-garde").innerHTML = (avis ? `<span class="erreur">${esc(avis)}</span> ` : "") + (cpt
      ? "Tes programmes sont gardés sur ton compte : tu les retrouves sur n'importe quel poste du lycée, en te connectant au site."
      : s && s.apercu ? "Aperçu du professeur : les programmes restent dans ce navigateur, rien n'est envoyé."
      : s ? "Tes programmes sont gardés dans ce navigateur, à ton nom."
      : `Tu n'es pas connecté : tes programmes restent dans ce navigateur. <a href="../index.html">Me connecter</a> pour les retrouver sur n'importe quel poste.`);
    $("savoir").innerHTML = `<details><summary>Quel robot, quel câble ?</summary><p>Le Keyestudio, le Maqueen et le Mecanum portent une carte micro:bit : ils se programment avec MakeCode. Le mBot et le Rover se programment avec les mêmes blocs : la page traduit ton programme et l'envoie par leur câble USB. Pour piloter avec ton téléphone, choisis l'activité <b>Télécommande</b> ; le professeur ouvre la <a href="relais.html">page Relais</a> sur l'ordinateur de la salle.</p></details>
      <details><summary>Voir ton robot rouler sans le brancher</summary>${aideSimulateur(robotChoisi)}</details>
      <details><summary>Envoyer ton programme au robot</summary>${aideEnvoi(robotChoisi)}</details>
      <details><summary>À savoir sur le ${esc(R.nom)}</summary><ul>${R.savoir.map((t) => `<li>${t}</li>`).join("")}</ul></details>`;
  }

  async function recommencer(robot, act) {
    const A = ACTIVITES[act], R = ROBOTS[robot];
    if (!confirm("Recommencer à zéro ? Ton programme « " + A.nom + " » pour le " + R.nom + " sera effacé" + (compte() ? ", ici et sur ton compte." : " de cet appareil."))) return;
    try { localStorage.removeItem(cle(robot, act)); } catch (e) { /* rien */ }
    avis = "";
    if (compte()) {
      try { await avecDelai(api().robotEffacer(robot, act), 10000); if (distants) delete distants[robot + ":" + act]; }
      catch (e) { avis = "Pas de réseau : ton programme sur le compte n'a pas été effacé. Réessaie tout à l'heure."; }
    }
    afficherChoix();
  }

  // le programme fait ici sans être connecté devient celui de l'élève (ici, et sur son compte à l'ouverture)
  function reprendreInvite(robot, act) {
    const ki = PREFIXE + "invite:" + robot + ":" + act, inv = lireCle(ki);
    if (!inv) { afficherChoix(); return; }
    const g = lireGarde(robot, act), d = distants && distants[robot + ":" + act];
    if ((g || d) && !confirm("Reprendre ce programme ? Il remplace ton programme « " + ACTIVITES[act].nom + " » pour le " + ROBOTS[robot].nom + (d ? ", aussi sur ton compte." : "."))) return;
    if (!garder(cle(robot, act), { quand: Date.now(), robot, act, projet: inv.projet, sale: true, serveur: g ? g.serveur : null })) { alert("Plus de place sur cet appareil."); return; }
    try { localStorage.removeItem(ki); } catch (e) { /* rien */ }
    location.hash = "#" + robot + "/" + act;
  }

  function aideSimulateur(robot) {
    const R = ROBOTS[robot] || {};
    // le Rover : pas de bouton, pas de capteur, pas de tatami
    if (R.sansBouton) return `<p><b>Le simulateur</b> : dans MakeCode, à gauche, sous la micro:bit dessinée (elle remplace la carte du
      ${esc(R.court)}), un <b>robot dessiné</b> fait ce que dit ton programme : regarde s'il avance, recule, tourne. Comme le vrai
      ${esc(R.court)}, il démarre tout seul, sans bouton ; pour recommencer, clique sur ⟳ sous la micro:bit. Le bouton <b>⤢</b>
      agrandit le simulateur.</p>`;
    return `<p><b>Le simulateur</b> : dans MakeCode, à gauche, sous la micro:bit dessinée, un <b>robot dessiné</b> fait ce que dit ton
      programme. Clique sur les boutons de la micro:bit dessinée (A pour démarrer) et regarde si le robot avance, recule, tourne.
      ${R.arduino ? "Pour le " + R.court + ", la micro:bit dessinée remplace sa carte : son bouton A est le bouton de la carte." : ""}
      Le bouton <b>⤢</b> sous le simulateur l'agrandit. Le tapis est clair, avec une ligne noire et des caisses à pousser :
      pour les capteurs de sol, le tapis est du <b>blanc</b> (le vrai tatami, lui, est noir avec un bord blanc).${robot === "mecanum" ? `
      Le robot dessiné n'a que deux roues : il ne sait pas glisser sur le côté (il reste sur place). Sur le tatami, il glisse.` : ""}</p>
      <p><b>Le tatami</b> : le bouton <b>tatami</b>, en haut, fait combattre ton programme sur un tatami de sumo dessiné (77 cm,
      noir avec un bord blanc), contre un adversaire rouge à pousser dehors. Clique sur ▶, puis sur <b>A</b>. Tu peux déplacer
      les robots avec la souris et choisir comment bouge l'adversaire.</p>`;
  }

  function aideEnvoi(robot) {
    const R = ROBOTS[robot];
    if (R && R.arduino) return `<ol>
      <li>Ouvre cette page dans <b>Chrome</b> ou <b>Edge</b>, sur un ordinateur.</li>
      <li>Branche le ${R.court} à l'ordinateur avec son câble USB${R.sansBouton ? ", interrupteur sur OFF (son programme démarre tout de suite après l'envoi)" : ""}.</li>
      <li>Dans MakeCode, clique sur <b>Télécharger</b>, en bas à gauche (ou sur <b>Envoyer au ${R.court}</b>, en haut) : la page traduit ton programme pour le robot.</li>
      <li>La première fois : <b>Choisir le port du robot</b>, choisis ${R.port || "« USB-SERIAL CH340 » (ou « USB Serial »)"} dans la liste, puis <b>Connexion</b>. Les fois suivantes, Télécharger suffit.</li>
      <li>Attends « C'est dans le robot » (quelques secondes), débranche le câble, ${R.sansBouton ? "pose le robot par terre et allume-le : ton programme démarre" : "mets l'interrupteur sur ON"}.</li>
    </ol>
    <p class="discret">La liste est vide ? Change de câble ou de prise USB${R.sansBouton ? ", et ferme l'IDE Arduino s'il est ouvert" : ", et ferme mBlock s'il est ouvert. Toujours vide : il manque peut-être sur cet ordinateur le pilote « CH340 » du câble (il vient avec mBlock) : préviens ton professeur"}.
      Un bloc ne marche pas sur le ${R.court} ? La page te dit lequel : enlève-le ou remplace-le.</p>`;
    return `<ol>
      <li>Branche la micro:bit à l'ordinateur avec un câble USB qui <b>transfère les données</b> (un câble de chargeur de téléphone ne marche souvent pas).</li>
      <li>Dans MakeCode, clique sur <b>Télécharger</b>, en bas à gauche.</li>
      <li>La première fois : <b>Associer</b>, choisis « BBC micro:bit CMSIS-DAP » dans la liste, puis <b>Connexion</b>. Les fois suivantes, Télécharger suffit.</li>
      <li>Attends la fin du clignotement de la lumière au dos de la micro:bit, débranche le câble, mets l'interrupteur du robot sur ON.</li>
    </ol>
    <p class="discret">La liste est vide ? La carte n'est pas vue : change de câble ou de prise USB. Une fenêtre Google Drive propose d'« Ajouter MICROBIT » ? Clique sur « Pas maintenant ».</p>`;
  }

  // ---------- L'éditeur ----------
  let ouvert = null;          // l'activité ouverte : { robot, act, cle, iframe, pilote, id, copie, dernier, courant, envoi… }
  let ouverture = null;       // une ouverture en cours (lecture du compte) : annulée si l'élève repart ailleurs

  function dire(o, quoi, t) {
    if (ouvert !== o) return;
    const h = t ? " (" + heure(t) + ")" : "";
    $("etat").textContent = {
      ici: "Gardé sur cet appareil" + h,
      repris: "Repris" + h,
      compte: "✓ Gardé sur ton compte" + h,
      envoi: "Gardé sur cet appareil · envoi au compte…",
      hors: "Pas de réseau : gardé sur cet appareil, il partira tout seul",
      session: "Connexion expirée : gardé sur cet appareil (reconnecte-toi)",
      base: "Gardé sur cet appareil (le compte n'est pas prêt : préviens ton professeur)",
      gros: "Programme trop gros pour ton compte : gardé sur cet appareil",
      place: "Plus de place ici : utilise Télécharger pour garder ton programme",
      copie: "Copie : rien n'est gardé, ni envoyé à l'élève",
      test: "Programme de test : envoie-le au robot, il n'est pas gardé"
    }[quoi] || "";
  }

  // ce que la page garde d'un projet MakeCode : tout, sauf l'historique des modifications (_history), qui grossit à chaque
  // changement (11 ko après un seul bloc posé) ; sans lui, MakeCode repart simplement d'un historique vide
  function allege(p) {
    if (!p || !p.text || !Object.prototype.hasOwnProperty.call(p.text, "_history")) return p;
    const text = Object.assign({}, p.text);
    delete text._history;
    return Object.assign({}, p, { text });
  }

  // le dernier projet reçu de MakeCode, gardé tout de suite ici (en quittant l'éditeur ou la page)
  function garderMaintenant(o) {
    if (!o || !o.dernier || o.copie || o.fixe) return;
    clearTimeout(o.attente); o.attente = null;
    const avant = lireCle(o.cle);
    garder(o.cle, { quand: Date.now(), robot: o.robot, act: o.act, projet: allege(o.dernier), sale: true, serveur: avant ? avant.serveur : null });
    o.dernier = null;
  }

  // ---------- Envoi sur le compte ----------
  function planifierEnvoi(o, vite) {
    if (o.copie || o.fixe || !compte() || o.envoi.arret) return;
    clearTimeout(o.envoi.minut);
    o.envoi.minut = setTimeout(() => envoyer(o), vite ? 300 : 5000);
  }
  async function envoyer(o) {
    clearTimeout(o.envoi.minut); o.envoi.minut = 0;
    clearTimeout(o.envoi.relance); o.envoi.relance = 0;
    if (o.copie || o.fixe || !compte() || o.envoi.arret) return;
    if (o.envoi.enVol) { o.envoi.encore = true; return; }
    garderMaintenant(o);
    const g = lireCle(o.cle);
    if (!g || !g.sale) return;
    o.envoi.enVol = true;
    dire(o, "envoi");
    try {
      const t = await avecDelai(api().robotGarder(o.robot, o.act, allege(g.projet)), 25000);
      const g2 = lireCle(o.cle);
      if (g2) { g2.serveur = t; if (g2.quand === g.quand) g2.sale = false; garder(o.cle, g2); }
      if (distants) distants[o.robot + ":" + o.act] = t;
      o.envoi.essais = 0;
      dire(o, g2 && g2.sale ? "envoi" : "compte", Date.parse(t) || Date.now());
      if (g2 && g2.sale) o.envoi.encore = true;
    } catch (e) {
      const m = msgErr(e);
      if (/SESSION_EXPIREE/.test(m)) { o.envoi.arret = true; dire(o, "session"); }
      else if (/ROBOT_TROP_GROS/.test(m)) { o.envoi.arret = true; dire(o, "gros"); }
      else if (/ROBOT_INCONNU/.test(m)) { o.envoi.arret = true; dire(o, "base"); }          // ce robot seul (robots.sql pas à jour)
      else if (sansBase(e)) { o.envoi.arret = true; baseAbsente = true; dire(o, "base"); }
      else {          // pas de réseau : nouvel essai 10 s, 20 s, 40 s… puis toutes les 2 min
        dire(o, "hors");
        o.envoi.essais++;
        o.envoi.relance = setTimeout(() => envoyer(o), Math.min(120000, 10000 * 2 ** Math.min(4, o.envoi.essais - 1)));
      }
    } finally {
      o.envoi.enVol = false;
      if (o.envoi.encore) { o.envoi.encore = false; planifierEnvoi(o, true); }
    }
  }

  // ---------- En direct (le professeur voit le programme pendant la séance) ----------
  const DIRECT = { minut: 0, t: 0, enVol: false, encore: false, arret: false, dernier: "" };
  function etatDirect(o) {
    const p = o.courant, h = (p && p.header) || {}, tx = (p && p.text) || {}, tu = h.tutorial;
    let etape = null;
    if (tu && Array.isArray(tu.tutorialStepInfo)) {
      const n = Math.max(0, Math.min(tu.tutorialStepInfo.length - 1, +tu.tutorialStep || 0)), st = tu.tutorialStepInfo[n] || {};
      etape = { n, total: tu.tutorialStepInfo.length, titre: String(st.title || "").slice(0, 120) };
    } else if (h.tutorialCompleted) etape = { fini: true };
    return { robot: o.robot, act: o.act, nom: String(h.name || "").slice(0, 80), code: String(tx["main.ts"] || "").slice(0, 20000), etape };
  }
  function infoDirect(o) {
    const e = etatDirect(o).etape;
    const q = ROBOTS[o.robot].court + " · " + ACTIVITES[o.act].nom + (e ? (e.fini ? " · tutoriel terminé" : ` · étape ${e.n + 1}/${e.total}${e.titre ? " : " + e.titre : ""}`) : "");
    return { quoi: q.slice(0, 160), robot: o.robot, act: o.act };
  }
  function planifierDirect(o, vite) {
    if (o.copie || o.fixe || !compte() || DIRECT.arret || DIRECT.minut) return;
    DIRECT.minut = setTimeout(() => pousserDirect(o), vite ? 300 : Math.max(1500, 10000 - (Date.now() - DIRECT.t)));
  }
  async function pousserDirect(o) {
    clearTimeout(DIRECT.minut); DIRECT.minut = 0;
    if (!o || o.copie || o.fixe || ouvert !== o || !compte() || DIRECT.arret) return;
    if (DIRECT.enVol) { DIRECT.encore = true; return; }
    DIRECT.enVol = true; DIRECT.t = Date.now();
    const etat = etatDirect(o), j = JSON.stringify(etat), avec = !!o.courant && j !== DIRECT.dernier;
    try { await SIP.api.directPousser("robots", avec ? etat : null, infoDirect(o)); if (avec) DIRECT.dernier = j; }
    catch (e) { const m = msgErr(e); if (/DIRECT_TROP_GROS/.test(m)) DIRECT.dernier = j; else if (/SESSION_EXPIREE|direct_pousser|does not exist|schema cache|DIRECT_/i.test(m)) DIRECT.arret = true; }
    finally { DIRECT.enVol = false; if (DIRECT.encore) { DIRECT.encore = false; planifierDirect(o); } }
  }
  setInterval(() => { if (ouvert && !document.hidden) pousserDirect(ouvert); }, 30000);          // signe de vie
  document.addEventListener("visibilitychange", () => {
    if (!ouvert) return;
    if (document.hidden) { garderMaintenant(ouvert); if (compte()) envoyer(ouvert); }          // la page passe derrière : on envoie tout de suite
    else planifierDirect(ouvert, true);
  });

  function fermerEditeur() {
    ouverture = null;
    if (window.SIP_TATAMI) SIP_TATAMI.fermer();
    if (!ENVOI.enCours) fermerEnvoi();
    if (!ouvert) return;
    const o = ouvert; ouvert = null;
    garderMaintenant(o);
    if (!o.copie && !o.fixe && compte()) envoyer(o);          // le dernier état part sur le compte (la page reste ouverte : l'envoi se termine)
    clearTimeout(DIRECT.minut); DIRECT.minut = 0; DIRECT.dernier = "";
    try { o.pilote.dispose(); } catch (e) { /* rien */ }
    $("cadre").innerHTML = "";
    $("aide").hidden = true;
  }

  function nouvelleEntete(robot, act) {
    return { name: nomProjet(robot, act), meta: {}, editor: "blocksprj", target: "microbit", pubId: "", pubCurrent: false };
  }

  // « de Teva », « d'Aiata » (le nom de l'élève dont le professeur ouvre une copie)
  const deNom = (n) => (!n ? "de l'élève" : (/^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(n) ? "d'" : "de ") + n);

  // la copie qu'ouvre le professeur depuis « En direct » (robots:a-ouvrir, posée par assets/prof.js)
  function lireCopie() {
    try {
      const c = JSON.parse(localStorage.getItem("robots:a-ouvrir"));
      return c && ROBOTS[c.robot] && c.projet && c.projet.header && c.projet.text && Date.now() - c.t < 12 * 3600000 ? c : null;
    } catch (e) { return null; }
  }

  async function ouvrirEditeur(robot, act, copie) {
    fermerEditeur();
    if (!MK || !MK[robot]) { document.body.classList.add("rb-plein"); $("cadre").innerHTML = `<div class="rb-charge">Le contenu des robots n'est pas chargé (contenu/robots.js).</div>`; return; }
    document.body.classList.add("rb-plein");
    $("titre-ed").textContent = copie ? "Copie · programme " + deNom(copie.de) + " · " + ROBOTS[robot].court : ROBOTS[robot].court + " · " + ACTIVITES[act].nom;
    $("etat").textContent = "";
    const k = cle(robot, act), jeton = {};
    ouverture = jeton;
    const fixe = !copie && !!ACTIVITES[act].fixe;          // « Tester le robot » : toujours le programme tout prêt, jamais gardé
    let g = copie || fixe ? null : lireGarde(robot, act), source = g ? "ici" : "", aEnvoyer = false;

    // le compte : la version la plus récente (celle d'un autre poste, ou celle d'ici si elle n'avait pas pu partir)
    if (!copie && !fixe && compte()) {
      $("cadre").innerHTML = `<div class="rb-charge"><b>Lecture de ton compte…</b></div>`;
      let D;
      try { D = await avecDelai(api().robotLire(robot, act), 8000); } catch (e) { D = undefined; if (sansBase(e)) baseAbsente = true; }
      if (ouverture !== jeton) return;          // l'élève est reparti ailleurs pendant la lecture
      if (D && D.projet && D.projet.header && D.projet.text) {
        const tD = Date.parse(D.maj_le) || 0;
        const memeVersion = g && memeT(g.serveur, D.maj_le), iciPlusRecent = g && g.sale && g.quand > tD;
        if (!g || (!memeVersion && !iciPlusRecent)) {
          g = { quand: tD || Date.now(), robot, act, projet: D.projet, sale: false, serveur: D.maj_le };
          garder(k, g); source = "compte";
        }
        aEnvoyer = !!g.sale;
      } else if (D === null && g) {          // rien sur le compte : celui d'ici y part, sauf s'il y était déjà (effacé depuis : on repart de zéro)
        if (g.serveur && !g.sale) { try { localStorage.removeItem(k); } catch (e) { /* rien */ } g = null; source = ""; }
        else aEnvoyer = true;
      }
    }
    ouverture = null;

    const projetCopie = copie ? JSON.parse(JSON.stringify(copie.projet)) : null;
    if (projetCopie) { projetCopie.header.id = "copie-" + Date.now(); projetCopie.header.name = "Copie " + deNom(copie.de); }
    $("cadre").innerHTML = `<div class="rb-charge" id="charge"><b>MakeCode se charge…</b><span class="discret">Il faut Internet. La première fois, cela peut prendre une minute.</span></div>`;
    const iframe = document.createElement("iframe");
    iframe.title = "MakeCode";
    iframe.allow = "usb; autoplay; camera; microphone;";
    // robot à carte Arduino : MakeCode confie son bouton Télécharger à la page (controller=2)
    const arduino = !!ROBOTS[robot].arduino;
    iframe.src = SIP_MAKECODE.adresse("https://makecode.microbit.org", "fr", arduino ? 2 : 1, {});
    const depart = piloteAJour(projetCopie || (g && g.projet) || null, robot, act);
    const o = { robot, act, iframe, cle: k, copie: !!copie, fixe, id: depart ? depart.header.id : null, importe: !!depart, attente: null, dernier: null, courant: depart,
      envoi: { minut: 0, relance: 0, enVol: false, encore: false, essais: 0, arret: false } };
    const montrer = () => { const c = $("charge"); if (c) c.remove(); };

    // MakeCode envoie le projet à chaque changement : on suit celui de l'activité
    function aGarder(p) {
      const h = p && p.header;
      if (!h || h.isDeleted || !p.text) return false;
      if (o.id) return h.id === o.id;
      const bon = act === "sumo" ? !!(h.tutorial || h.tutorialCompleted) : (!h.tutorial && h.name === nomProjet(robot, act));
      if (bon) o.id = h.id;          // le premier projet de l'activité donne son identifiant : on suit celui-là (même renommé)
      return bon;
    }
    o.pilote = new SIP_MAKECODE.Pilote({
      initialProjects: async () => (depart ? [depart] : []),
      onWorkspaceSave: (e) => {
        if (ouvert !== o || !aGarder(e.project)) return;
        o.courant = e.project;
        planifierDirect(o);
        if (o.copie || o.fixe) return;
        clearTimeout(o.attente);
        o.dernier = e.project;
        o.attente = setTimeout(() => {
          const projet = allege(o.dernier); if (!projet) return;
          o.dernier = null; o.attente = null;
          const avant = lireCle(k);
          const ok = garder(k, { quand: Date.now(), robot, act, projet, sale: true, serveur: avant ? avant.serveur : null });
          if (!ok) dire(o, "place");
          else if (compte() && !o.envoi.arret) { dire(o, "envoi"); planifierEnvoi(o); }
          else if (!o.envoi.arret) dire(o, "ici", Date.now());
        }, 800);
      },
      onWorkspaceLoaded: () => {
        if (ouvert !== o) return;
        montrer();
        planifierDirect(o, true);
        if (o.importe) return;
        o.importe = true;
        const R = MK[robot];
        const p = act === "sumo"
          ? o.pilote.importTutorial({ markdown: R.tutos.sumo })
          : o.pilote.importProject({ project: { header: nouvelleEntete(robot, act), text: Object.assign({}, projetDepart(robot, act)) } });
        p.catch((err) => { $("etat").textContent = "MakeCode n'a pas pu ouvrir l'activité : recharge la page."; console.error(err); });
      },
      onEditorContentLoaded: () => { if (ouvert === o) montrer(); },
      onDownload: () => { if (ouvert === o && arduino) envoyerAuRobot(o); },
      onSave: () => { if (ouvert === o && arduino) $("etat").textContent = "Ton programme est gardé tout seul : pas besoin d'enregistrer."; },
      onBack: () => { if (ouvert === o && arduino && Date.now() - (o.retour || 0) > 1500) { o.retour = Date.now(); $("retour").click(); } }
    }, () => iframe);
    ouvert = o;
    const be = $("btn-envoyer");
    if (be) { be.hidden = !arduino; be.innerHTML = `<span class="rb-long">Envoyer au </span>${esc(ROBOTS[robot].court)}`; }
    if ($("btn-tatami")) $("btn-tatami").hidden = ROBOTS[robot].tatami === false;
    // à côté de « Envoyer au mBot », le bouton d'aide n'est que l'aide
    $("btn-aide").innerHTML = arduino ? `<span class="rb-long">Aide </span>?` : `<span class="rb-long">Envoyer au robot </span>?`;
    if (act === "telecommande" && !copie && !g) montrerAide(robot, false);       // la première fois : comment se connecter
    if (copie) dire(o, "copie");
    else if (fixe) { dire(o, "test"); montrerAide(robot, true); }
    else if (baseAbsente && session() && !session().apercu) dire(o, "base");
    else if (source === "compte") dire(o, "repris", g.quand);
    else if (source === "ici") dire(o, compte() && g.sale ? "envoi" : "repris", g.quand);
    o.pilote.initialize();
    $("cadre").appendChild(iframe);
    if (aEnvoyer) planifierEnvoi(o, true);
    // au bout de 40 s sans réponse : MakeCode n'arrive pas (pas d'Internet, adresse bloquée par le réseau)
    setTimeout(() => {
      const c = $("charge");
      if (ouvert === o && c) c.innerHTML = `<b>MakeCode ne répond pas.</b><span class="discret">Vérifie Internet, puis recharge la page. Si le réseau du lycée bloque makecode.microbit.org, préviens ton professeur.</span>`;
    }, 40000);
  }

  // ---------- Envoyer au robot à carte Arduino (mBot) : traduire le programme, l'écrire par le câble USB ----------
  const ENVOI = { enCours: false, port: null, attentePort: null };
  function montrerEnvoi(robot) {
    const R = ROBOTS[robot];
    $("envoi-titre").textContent = "Envoyer au " + R.court;
    $("envoi").hidden = false;
    $("envoi-port").hidden = true;
    $("envoi-jauge").hidden = true;
  }
  function etatEnvoi(html, sorte) {
    const e = $("envoi-etat");
    e.className = sorte || "";
    e.innerHTML = html;
  }
  function jauge(f) {
    $("envoi-jauge").hidden = false;
    $("envoi-jauge").firstElementChild.style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + "%";
  }
  function fermerEnvoi() {
    if (ENVOI.attentePort) { ENVOI.attentePort(null); ENVOI.attentePort = null; }
    if ($("envoi")) $("envoi").hidden = true;
  }
  // le port du robot : celui déjà autorisé dans ce navigateur (un seul branché, ou le dernier utilisé), sinon l'élève le
  // choisit (la fenêtre de Chrome ne s'ouvre que sur un clic : le bouton « Choisir le port du robot »)
  async function portDuRobot(R) {
    const ports = await navigator.serial.getPorts();
    if (ENVOI.port && ports.includes(ENVOI.port)) return ENVOI.port;
    if (ports.length === 1) return ports[0];
    etatEnvoi(ports.length ? "Plusieurs robots ont déjà été branchés ici : choisis le port de celui-ci." :
      `Choisis le port du ${esc(R.court)} : « USB-SERIAL CH340 » (ou « USB Serial »), puis <b>Connexion</b>.`);
    $("envoi-port").hidden = false;
    return new Promise((ok) => { ENVOI.attentePort = ok; });
  }
  if ($("envoi-port")) $("envoi-port").onclick = async () => {
    try {
      const p = await navigator.serial.requestPort();
      $("envoi-port").hidden = true;
      if (ENVOI.attentePort) { const ok = ENVOI.attentePort; ENVOI.attentePort = null; ok(p); }
    } catch (e) {
      etatEnvoi("Aucun port choisi. Branche le robot avec son câble USB, puis clique encore sur « Choisir le port du robot ».", "erreur");
    }
  };
  if ($("envoi-fermer")) $("envoi-fermer").onclick = () => { if (!ENVOI.enCours || ENVOI.attentePort) fermerEnvoi(); };

  async function envoyerAuRobot(o) {
    if (ENVOI.enCours || ouvert !== o) return;
    const R = ROBOTS[o.robot], A = window.SIP_ARDUINO, B = window.SIP_ARDUINO_BASE;
    $("aide").hidden = true;
    montrerEnvoi(o.robot);
    if (!A || !B || !B[o.robot]) { etatEnvoi("La page n'est pas complète : recharge-la.", "erreur"); return; }
    if (!("serial" in navigator)) {
      etatEnvoi(`Pour envoyer au ${esc(R.court)}, ouvre cette page dans <b>Chrome</b> ou <b>Edge</b>, sur un ordinateur (pas sur une tablette ni un téléphone).`, "erreur");
      return;
    }
    ENVOI.enCours = true;
    try {
      etatEnvoi("Je prépare ton programme pour le " + esc(R.court) + "…");
      // le programme tel qu'il est à l'écran (MakeCode le garde tout de suite ; sans réponse en 3 s : le dernier reçu)
      try { await avecDelai(o.pilote.saveProject(), 3000); } catch (e) { /* le dernier reçu */ }
      const M = MK[o.robot], p = o.courant && o.courant.text;
      const code = (p && p["main.ts"]) || (projetDepart(o.robot, o.act) || {})["main.ts"] || "";
      let ts;
      try { ts = await SIP_TATAMI.chargerTS(); } catch (e) { throw new A.ErreurArduino("Il faut Internet pour préparer le programme (le traducteur ne vient pas). Réessaie."); }
      const prog = A.traduire(ts, code, o.robot).octets;
      const pages = A.image(A.base64(B[o.robot]), prog);
      const port = await portDuRobot(R);
      if (!port) return;
      etatEnvoi("Envoi au " + esc(R.court) + "… Ne débranche pas le câble.");
      jauge(0);
      await A.envoyer(port, pages, (f, e) => {
        jauge(f);
        if (e === "écriture" || e === "vérification") etatEnvoi((e === "écriture" ? "Écriture dans le " : "Vérification du ") + esc(R.court) + "… Ne débranche pas le câble.");
      });
      ENVOI.port = port;
      etatEnvoi(R.sansBouton
        ? `<b>✓ C'est dans le robot !</b> Débranche le câble, pose le ${esc(R.court)} par terre, puis allume-le (interrupteur sur ON) : ton programme démarre.`
        : `<b>✓ C'est dans le robot !</b> Débranche le câble, pose le ${esc(R.court)} par terre, interrupteur sur ON${o.fixe ? "" : ", et appuie sur le bouton de la carte si ton programme l'attend"}.`, "ok");
    } catch (e) {
      $("envoi-jauge").hidden = true;
      if (A && e instanceof A.ErreurArduino) etatEnvoi(esc(e.message), "erreur");
      else { console.error(e); etatEnvoi("L'envoi n'a pas marché (" + esc(msgErr(e)) + "). Débranche et rebranche le câble, puis réessaie.", "erreur"); }
    } finally {
      ENVOI.enCours = false;
    }
  }
  if ($("btn-envoyer")) $("btn-envoyer").onclick = () => { if (ouvert && ROBOTS[ouvert.robot].arduino) envoyerAuRobot(ouvert); };

  // ---------- Aide dans l'éditeur ----------
  // l'écran de la micro:bit (5 × 5 lumières), dessiné : « #» allumée, « . » éteinte, lignes séparées par « | »
  function ecran(motif, titre) {
    const L = motif.split("|");
    let c = "";
    L.forEach((ligne, y) => ligne.split("").forEach((p, x) => { c += `<rect x="${x * 6 + 2}" y="${y * 6 + 2}" width="4" height="4" rx="1" fill="${p === "#" ? "#e0453a" : "#3a3f47"}"/>`; }));
    return `<svg class="rb-ecran" viewBox="0 0 32 32" width="38" height="38" role="img" aria-label="${esc(titre)}"><rect width="32" height="32" rx="4" fill="#15181d"/>${c}</svg>`;
  }
  const E = {
    sourire: ecran(".....|.#.#.|.....|#...#|.###.", "un visage qui sourit"),
    versG: ecran("..#..|.#...|#####|.#...|..#..", "une flèche vers la gauche"),
    versD: ecran("..#..|...#.|#####|...#.|..#..", "une flèche vers la droite"),
    haut: ecran("..#..|.###.|#.#.#|..#..|..#..", "une flèche vers le haut"),
    bas: ecran("..#..|..#..|#.#.#|.###.|..#..", "une flèche vers le bas"),
    g: ecran(".###.|#....|#.##.|#..#.|.###.", "la lettre G"),
    d: ecran("###..|#..#.|#..#.|#..#.|###..", "la lettre D"),
    oui: ecran(".....|....#|...#.|#.#..|.#...", "une coche"),
    non: ecran("#...#|.#.#.|..#..|.#.#.|#...#", "une croix"),
    loin: ecran("#####|#####|#####|#####|#####", "toutes les lumières"),
    pres: ecran(".....|.....|.....|.....|.###.", "presque rien")
  };
  function aideTestMbot() {
    return `<h3 style="margin-top:0">Tester le robot</h3>
      <ol class="rb-test">
        <li>Envoie ce programme au mBot (<b>Télécharger</b>), débranche le câble, interrupteur sur ON : les phares s'allument en vert avec un bip, le robot est prêt.</li>
        <li>Pose le robot <b>par terre</b>. Chaque appui sur le <b>bouton de la carte</b> passe au test suivant : le mBot bipe d'abord son numéro (1 bip pour le test 1, 2 bips pour le test 2…).</li>
      </ol>
      <table class="rb-legende"><tbody>
        <tr><th><span>1</span></th><td><b>Moteurs</b> : le robot avance (phares blancs), recule (phares rouges), tourne à gauche (phare gauche jaune), puis à droite (phare droit jaune).</td></tr>
        <tr><th><span>2</span></th><td><b>Phares</b> : rouge, vert, bleu, blanc, puis éteints.</td></tr>
        <tr><th><span>3</span></th><td><b>Distance</b> : rien devant, les phares sont verts ; approche ta main de l'ultrason : jaune à moins de 30 cm, rouge à moins de 10 cm.</td></tr>
        <tr><th><span>4</span></th><td><b>Capteurs de sol</b> : chaque phare montre le capteur de son côté : vert au-dessus du noir, rouge sur le blanc.</td></tr>
        <tr><th><span>5</span></th><td><b>Télécommande</b> : vise le robot et appuie sur une touche de la télécommande : un bip, et les phares en bleu.</td></tr>
        <tr><th><span>6</span></th><td><b>Capteur de lumière</b> : le mBot bipe sans arrêt ; cache la carte avec ta main : le son devient grave. Sous une lampe, il devient aigu.</td></tr>
      </tbody></table>
      <p class="discret">Après le test 6, le bouton revient au test 1. Gauche et droite : celles du robot quand tu es derrière lui, comme si tu le conduisais.
      Un test ne fait pas ce qui est écrit ? Note le robot et le numéro du test, et préviens ton professeur.</p>`;
  }
  function aideTestRover() {
    return `<h3 style="margin-top:0">Tester le robot</h3>
      <ol class="rb-test">
        <li>Envoie ce programme au Rover (<b>Télécharger</b>) avec l'interrupteur sur OFF, puis débranche le câble.</li>
        <li>Pose le robot <b>par terre</b>, avec de la place devant et derrière, et allume-le (interrupteur sur ON).</li>
      </ol>
      <table class="rb-legende"><tbody>
        <tr><th><span>1</span></th><td><b>La lumière « L »</b> de la carte clignote 3 fois (3 s, le temps de lâcher le robot).</td></tr>
        <tr><th><span>2</span></th><td><b>Moteurs</b> : il avance 1 s, recule 1 s, tourne sur place à gauche, puis à droite, et s'arrête. La lumière reste allumée : c'est fini.</td></tr>
      </tbody></table>
      <p class="discret">Pour recommencer : interrupteur sur OFF, puis ON.
      Il tourne au lieu d'avancer, ou part dans le mauvais sens ? Un moteur est branché à l'envers (ses deux fils sont à inverser sur la carte) : préviens ton professeur.
      Il avance en tournant un peu ? Règle les roues avec les blocs « régler la roue … » dans ton programme.</p>`;
  }
  function aideTestMecanum() {
    return `<h3 style="margin-top:0">Tester le robot</h3>
      <ol class="rb-test">
        <li>Envoie ce programme au robot (comme d'habitude : <b>Télécharger</b>), débranche le câble, interrupteur sur ON. ${E.sourire} la micro:bit sourit : le robot est prêt.</li>
        <li>Pose le robot <b>par terre</b>, avec de la place autour : le test 1 le fait rouler et glisser. Chaque appui sur <b>A</b> passe au test suivant ; son numéro s'affiche d'abord.</li>
      </ol>
      <table class="rb-legende"><tbody>
        <tr><th><span>1</span></th><td><b>Moteurs</b> : le robot avance ${E.haut}, recule ${E.bas}, tourne à gauche ${E.g}, à droite ${E.d}, puis glisse à gauche ${E.versG} et à droite ${E.versD}, sans tourner. Il doit faire ce que montre l'écran.
          ${E.non} puis « ON ? » : la carte des moteurs ne répond pas (interrupteur sur ON, batteries chargées).</td></tr>
        <tr><th><span>2</span></th><td><b>Phares</b> : les deux s'allument (ils changent de couleur tout seuls), puis celui de gauche seul ${E.g}, celui de droite seul ${E.d}, et ${E.oui}.</td></tr>
        <tr><th><span>3</span></th><td><b>Distance</b> : rien devant ${E.loin} ; approche ta main de l'ultrason : la barre de lumières baisse ${E.pres}.
          Une croix ${E.non} : le capteur ne répond pas. Le robot est-il allumé, ses batteries chargées ? Le câble du capteur est-il bien branché ?</td></tr>
        <tr><th><span>4</span></th><td><b>Sol à gauche</b> : ${E.oui} quand le capteur de sol de gauche est au-dessus du noir, ${E.non} sur le blanc.</td></tr>
        <tr><th><span>5</span></th><td><b>Sol au milieu</b> : pareil, avec le capteur du milieu. Le Mecanum V1 n'en a pas : ${E.non} tout le temps, c'est normal.</td></tr>
        <tr><th><span>6</span></th><td><b>Sol à droite</b> : pareil, avec le capteur de droite.</td></tr>
        <tr><th><span>7</span></th><td><b>Buzzer</b> : le robot joue 4 notes (do, mi, sol, do) ${E.oui}.</td></tr>
        <tr><th><span>8</span></th><td><b>Télécommande</b> : vise le robot et appuie sur une touche : son code s'affiche (▲ 70, ▼ 21, ◀ 68, ▶ 67, OK 64).</td></tr>
        <tr><th><span>9</span></th><td><b>Servomoteur</b> (sur la prise de la broche P14) : il tourne d'un côté, de l'autre, puis revient au milieu ${E.oui}.
          Sans servomoteur branché, rien ne bouge : c'est normal.</td></tr>
        <tr><th><span>10</span></th><td><b>Les 4 lumières</b> (sous le robot) : arc-en-ciel, puis rouges, vertes, bleues, et elles s'éteignent.
          Sur la V2.0, l'écran de la micro:bit s'éteint avec elles, pour de bon : c'est normal, elles utilisent une de ses broches. Pour refaire les tests avec l'écran, appuie sur le bouton au dos de la micro:bit.</td></tr>
      </tbody></table>
      <p class="discret">Tu peux d'abord l'essayer dans le simulateur : clique sur A sur la micro:bit dessinée, le robot dessiné roule (test 1 ; il ne sait pas glisser).
      Après le test 10, A revient au test 1. Gauche et droite : celles du robot quand tu es derrière lui, comme si tu le conduisais.
      Un test ne fait pas ce qui est écrit ? Note le robot et le numéro du test, et préviens ton professeur.
      Il glisse du mauvais côté, ou tourne au lieu de glisser ? Deux roues Mecanum sont sans doute montées à la place l'une de l'autre (voir la notice de montage) : préviens ton professeur.</p>`;
  }
  function aideTest(robot) {
    if (robot === "mbot") return aideTestMbot();
    if (robot === "mecanum") return aideTestMecanum();
    if (robot === "rover") return aideTestRover();
    const ks = robot === "keyestudio";
    return `<h3 style="margin-top:0">Tester le robot</h3>
      <ol class="rb-test">
        <li>Envoie ce programme au robot (comme d'habitude : <b>Télécharger</b>), débranche le câble, interrupteur sur ON. ${E.sourire} la micro:bit sourit : le robot est prêt.</li>
        <li>Pose le robot <b>par terre</b> : le test 1 fait rouler le robot. Chaque appui sur <b>A</b> passe au test suivant ; son numéro s'affiche d'abord.</li>
      </ol>
      <table class="rb-legende"><tbody>
        <tr><th><span>1</span></th><td><b>Moteurs</b> : le robot avance ${E.haut}, recule ${E.bas}, tourne à gauche ${E.g}, puis à droite ${E.d}. Il doit faire ce que montre l'écran.</td></tr>
        <tr><th><span>2</span></th><td><b>Phares</b> : ${ks ? "rouge, vert, bleu, blanc, puis éteints" : "les deux lumières rouges s'allument, puis s'éteignent"}.</td></tr>
        <tr><th><span>3</span></th><td><b>Distance</b> : rien devant ${E.loin} ; approche ta main de l'ultrason : la barre de lumières baisse ${E.pres}.${ks ? `
          Une croix ${E.non} : le capteur ne répond pas. Allume le robot (interrupteur à l'arrière, batterie chargée) : avec le seul
          câble USB de la micro:bit, il peut rester éteint ; vérifie aussi qu'il est bien enfoncé dans son connecteur, à l'avant.` : ""}</td></tr>
        <tr><th><span>4</span></th><td><b>Sol à gauche</b> : ${E.oui} quand le capteur de sol de gauche est au-dessus du noir, ${E.non} sur le blanc${ks ? " (sur la carte, sa petite lumière D2 s'allume sur le blanc)" : ""}.</td></tr>
        <tr><th><span>5</span></th><td><b>Sol à droite</b> : pareil, avec le capteur de droite${ks ? " (sa petite lumière : D6)" : ""}.</td></tr>
        ${ks ? `<tr><th><span>6</span></th><td><b>Obstacle à gauche</b> : ${E.oui} quand ta main est juste devant le capteur d'obstacle de gauche (sa petite lumière s'allume aussi), ${E.non} sinon.</td></tr>
        <tr><th><span>7</span></th><td><b>Obstacle à droite</b> : pareil, à droite.</td></tr>
        <tr><th><span>8</span></th><td><b>Les 18 lumières</b> (la barrette à l'avant) : arc-en-ciel, puis toutes rouges, vertes, bleues, et elles s'éteignent ${E.oui}.</td></tr>
        <tr><th><span>9</span></th><td><b>Buzzer</b> : le robot joue 4 notes (do, mi, sol, do) ${E.oui}.</td></tr>
        <tr><th><span>10</span></th><td><b>Capteur de lumière</b> : une barre montre la lumière qu'il reçoit ; cache le robot avec ta main : la barre change.</td></tr>
        <tr><th><span>11</span></th><td><b>Télécommande</b> : vise le robot et appuie sur une touche : son code s'affiche (▲ 70, ▼ 21, ◀ 68, ▶ 67, OK 64).</td></tr>` : `
        <tr><th><span>6</span></th><td><b>Les 4 lumières</b> (sous le robot) : arc-en-ciel, puis toutes rouges, vertes, bleues, et elles s'éteignent ${E.oui}.</td></tr>
        <tr><th><span>7</span></th><td><b>Buzzer</b> : le robot joue 4 notes (do, mi, sol, do) ${E.oui}.</td></tr>
        <tr><th><span>8</span></th><td><b>Télécommande</b> : vise le robot et appuie sur une touche : son code s'affiche (▲ 10, ▼ 8, |◀◀ 4, ▶▶| 6, ▶|| 5).</td></tr>
        <tr><th><span>9</span></th><td><b>Servomoteurs</b> (branchés sur les prises S1 et S2) : ils tournent d'un côté, de l'autre, puis reviennent au milieu ${E.oui}.
          Sans servomoteur branché, rien ne bouge : c'est normal.</td></tr>`}
      </tbody></table>
      <p class="discret">Tu peux d'abord l'essayer dans le simulateur : clique sur A sur la micro:bit dessinée, le robot dessiné roule (test 1).
      Après le test ${ks ? 11 : 9}, A revient au test 1. Gauche et droite : celles du robot quand tu es derrière lui, comme si tu le conduisais.
      Un test ne fait pas ce qui est écrit ? Note le robot et le numéro du test, et préviens ton professeur.${ks ? `
      Un capteur de sol ou d'obstacle se trompe : sur la carte, une petite vis de réglage change sa sensibilité (RP1 et RP2 pour
      les capteurs de sol, RP5 et RP9 pour les capteurs d'obstacle) ; le professeur la tourne doucement avec un petit tournevis,
      en regardant la petite lumière du capteur.` : ""}</p>`;
  }
  // l'adresse de la page Télécommande, et son code QR (pour l'ouvrir sur le téléphone)
  const ADRESSE_TELECOMMANDE = new URL("telecommande.html", location.href).href.replace(/[?#].*$/, "");
  function codeQR(texte) {
    if (!window.qrcode) return "";
    try { const q = qrcode(0, "M"); q.addData(texte); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ""; }
  }
  const ADRESSE_RELAIS = new URL("relais.html", location.href).href.replace(/[?#].*$/, "");
  function aideTelephone() {
    return `<h3 style="margin-top:0">Piloter avec ton téléphone</h3>
      <ol class="rb-test">
        <li>Envoie ce programme au robot (<b>Télécharger</b>), puis allume-le : il fait défiler son <b>nom</b> (5 lettres, par exemple « zogev »).</li>
        <li>Le professeur ouvre la page <a href="${esc(ADRESSE_RELAIS)}" target="_blank" rel="noopener"><b>Relais</b></a> sur l'ordinateur de la salle,
          avec la micro:bit relais branchée : ton robot y apparaît.</li>
        <li>Sur ton téléphone, dans l'appli SI Papara : la tuile <a href="${esc(ADRESSE_TELECOMMANDE)}" target="_blank" rel="noopener"><b>Télécommande</b></a>
          (ou scanne ce code), puis touche le nom de ton robot : ${E.oui} s'affiche sur le robot.
          <span class="rb-qr">${codeQR(ADRESSE_TELECOMMANDE)}</span></li>
        <li>Le joystick fait rouler le robot ; A allume les phares en vert, B les éteint ; la distance s'affiche sur le téléphone.</li>
      </ol>
      <p class="discret">N'importe quel téléphone (iPhone, Android) ou ordinateur : rien à installer. Ton programme décide de tout, avec les blocs
      de la catégorie bleue <b>Téléphone</b> : ce que fait chaque bouton, ce que le robot montre sur le téléphone. Dans la page Télécommande,
      <b>Modifier</b> te laisse faire ta propre télécommande (tes boutons, tes curseurs, tes affichages). Si ton téléphone se tait, le robot s'arrête de lui-même.</p>`;
  }
  function montrerAide(robot, test) {
    const a = $("aide"), R = ROBOTS[robot];
    const tel = !!(ouvert && ouvert.act === "telecommande");
    a.innerHTML = (test ? aideTest(robot) : "") + (tel ? aideTelephone() : "") + `<h3${test || tel ? "" : ' style="margin-top:0"'}>Voir ton robot rouler sans le brancher</h3>${aideSimulateur(robot)}
      <h3>Envoyer ton programme au robot</h3>${aideEnvoi(robot)}
      <h3>À savoir sur le ${esc(R.nom)}</h3><ul>${R.savoir.map((t) => `<li>${t}</li>`).join("")}</ul>
      <p><button type="button" class="btn${test ? "" : " sec"}" id="aide-ok">${test ? "J'ai compris" : "Fermer"}</button></p>`;
    a.hidden = false;
    a.scrollTop = 0;
    $("aide-ok").onclick = () => { a.hidden = true; };
  }
  $("btn-aide").onclick = () => {
    const a = $("aide");
    if (!a.hidden) { a.hidden = true; return; }
    montrerAide(ouvert ? ouvert.robot : robotChoisi, !!(ouvert && ouvert.fixe));
  };

  // ---------- Le tatami (assets/robots-tatami.js) : le programme ouvert dans MakeCode, sur un tatami de sumo dessiné ----------
  async function basculerTatami() {
    const T = window.SIP_TATAMI, b = $("btn-tatami");
    if (!T) return;
    if (T.ouvert()) { T.fermer(); return; }
    const o = ouvert;
    if (!o || b.disabled) return;
    $("aide").hidden = true;
    // MakeCode garde le projet tout de suite (le dernier changement arrive avec) ; sans réponse en 2 s : le dernier reçu
    b.disabled = true;
    try { await avecDelai(o.pilote.saveProject(), 2000); } catch (e) { /* le dernier reçu */ }
    b.disabled = false;
    if (ouvert !== o) return;
    const p = o.courant && o.courant.text;
    const code = (p && p["main.ts"]) || (projetDepart(o.robot, o.act) || {})["main.ts"] || "";
    T.ouvrir({ robot: o.robot, code, quand: () => b.classList.remove("actif") });
    b.classList.add("actif");
  }
  if ($("btn-tatami")) $("btn-tatami").onclick = basculerTatami;          // (absent d'une ancienne page encore en cache)

  // ---------- Navigation : robots.html#<robot>/<activité>, #copie ----------
  function route() {
    if (location.hash === "#copie") {
      if (ouvert && ouvert.copie) return;
      const c = lireCopie();
      if (c) { ouvrirEditeur(c.robot, ACTIVITES[c.act] ? c.act : "libre", c); return; }
      fermerEditeur(); avis = "La copie n'est plus disponible : rouvre-la depuis « En direct », dans ton espace professeur."; afficherChoix(); return;
    }
    const m = /^#([a-z]+)\/([a-z]+)$/.exec(location.hash);
    if (m && ROBOTS[m[1]] && ACTIVITES[m[2]] && (!ROBOTS[m[1]].activites || ROBOTS[m[1]].activites.includes(m[2]))) {
      if (ouvert && !ouvert.copie && ouvert.robot === m[1] && ouvert.act === m[2]) return;
      robotChoisi = m[1];
      try { localStorage.setItem("sip_robots_robot", robotChoisi); } catch (e) { /* rien */ }
      avis = "";
      ouvrirEditeur(m[1], m[2], null);
    } else {
      fermerEditeur();
      afficherChoix();
      lireListeCompte();
    }
  }
  $("retour").onclick = (e) => {
    e.preventDefault();
    history.pushState(null, "", location.pathname + location.search);
    route();
  };
  window.addEventListener("pagehide", () => garderMaintenant(ouvert));
  window.addEventListener("hashchange", route);
  window.addEventListener("popstate", route);
  window.SIP_ROBOTS = { etat: () => ({ ouvert: ouvert && { robot: ouvert.robot, act: ouvert.act, copie: ouvert.copie, id: ouvert.id }, distants, baseAbsente, direct: { arret: DIRECT.arret, envoye: !!DIRECT.dernier } }) };          // pour les essais
  route();
})();
