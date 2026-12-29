/* ===================== SECONDE SI ===================== */
(function () {
  // Écritures courtes. D("nom", …) rend le dessin de assets/dessins.js, ou "" s'il n'est pas chargé (vieille page gardée en mémoire).
  const N = SIP.nb, F = SIP.frac || ((n, d) => n + " / " + d), D = SIP.des || (() => "");
SIP.definirModule({
  id: "2si-chaines",
  sequence: "Chaînes fonctionnelles",
  niveaux: ["2SI"],
  titre: "Chaîne d'information et chaîne d'énergie",
  description: "Reconnaître les fonctions d'un système et les composants qui les réalisent.",
  nbQuestions: 8,
  questions: [
    { type: "qcm", fiche: "2si-ch-info", enonce: `${D("robot", { ici: "capteur" })}Dans ce robot, le <b>capteur à ultrasons</b> (en orange) réalise la fonction…`, choix: ["Acquérir", "Traiter", "Convertir", "Distribuer"], bonne: 0, explication: "Un capteur prélève une information sur le monde extérieur : il <b>acquiert</b>." },
    { type: "qcm", fiche: "2si-ch-info", enonce: `${D("robot", { ici: "carte" })}La carte <b>micro:bit</b> (en orange), qui décide d'avancer ou de reculer, réalise la fonction…`, choix: ["Traiter", "Acquérir", "Alimenter", "Transmettre"], bonne: 0, explication: "Le microcontrôleur exécute le programme : il <b>traite</b> l'information." },
    { type: "qcm", fiche: "2si-ch-info", enonce: `${D("robot", { ici: "ecran" })}L'<b>écran LCD</b> (en orange), qui affiche la vitesse, réalise la fonction…`, choix: ["Communiquer", "Acquérir", "Convertir", "Distribuer"], bonne: 0, explication: "Afficher, émettre un son, envoyer par Bluetooth : c'est <b>communiquer</b>." },
    { type: "qcm", fiche: "2si-ch-energie", enonce: `${D("robot", { ici: "moteur" })}Le <b>moteur électrique</b> du robot (en orange) réalise la fonction…`, choix: ["Convertir", "Alimenter", "Distribuer", "Transmettre"], bonne: 0, explication: "Il transforme l'énergie électrique en énergie mécanique : il <b>convertit</b>." },
    { type: "qcm", fiche: "2si-ch-energie", enonce: `${D("robot", { ici: "batterie" })}La <b>batterie</b> (en orange) réalise la fonction…`, choix: ["Alimenter", "Convertir", "Distribuer", "Traiter"], bonne: 0, explication: "Elle fournit l'énergie au système : elle <b>alimente</b>." },
    { type: "qcm", fiche: "2si-ch-composants", enonce: `${D("robot", { ici: "pont" })}Le <b>pont en H</b> (en orange ; ailleurs, ce peut être un relais ou un contacteur) réalise la fonction…`, choix: ["Distribuer", "Convertir", "Transmettre", "Acquérir"], bonne: 0, explication: "Le préactionneur laisse passer (ou non) l'énergie vers l'actionneur, sur ordre de la partie commande : il <b>distribue</b>." },
    { type: "qcm", fiche: "2si-ch-composants", enonce: `${D("robot", { ici: "reducteur" })}Le <b>réducteur à engrenages</b> (en orange), entre le moteur et la roue, réalise la fonction…`, choix: ["Transmettre", "Convertir", "Distribuer", "Communiquer"], bonne: 0, explication: "Il adapte vitesse et couple et amène l'énergie mécanique à l'effecteur : il <b>transmet</b>." },
    { type: "qcm", fiche: "2si-ch-composants", enonce: `${D("robot")}Dans ce robot, quel élément est appelé <b>préactionneur</b> ?`, choix: ["Le pont en H", "Le moteur", "Le capteur", "La roue"], bonne: 0, explication: "Le préactionneur <b>distribue</b> l'énergie à l'actionneur. Ici, c'est le <b>pont en H</b> : sur ordre de la carte, il laisse passer le courant de la batterie vers le moteur." },
    { type: "qcm", fiche: "2si-ch-energie", enonce: `${D("robot")}Suis les traits épais du dessin, de la batterie à la roue. Dans quel ordre l'énergie traverse-t-elle la chaîne d'énergie ?`, choix: ["Alimenter → Distribuer → Convertir → Transmettre", "Alimenter → Convertir → Distribuer → Transmettre", "Distribuer → Alimenter → Transmettre → Convertir", "Convertir → Alimenter → Distribuer → Transmettre"], bonne: 0, explication: "On retient : A-D-C-T, puis l'effecteur agit sur la matière d'œuvre." },
    { type: "qcm", fiche: "2si-ch-info", enonce: `${D("robot", { ordres: true })}Sur le dessin, la carte micro:bit envoie des ordres au pont en H. Quelle chaîne donne les ordres à la chaîne d'énergie ?`, choix: ["La chaîne d'information", "La chaîne d'énergie elle-même", "L'effecteur", "Le réducteur"], bonne: 0, explication: "La chaîne d'information envoie des ordres au préactionneur (fonction Distribuer)." }
  ],
  fiches: [
    {
      id: "2si-ch-info", titre: "La chaîne d'information",
      recto: "Quelles sont les 3 fonctions de la chaîne d'information, avec un composant pour chacune ?",
      verso: `${D("robot", { ordres: true })}<div class="formule">ACQUÉRIR → TRAITER → COMMUNIQUER</div>
        <ul><li><b>Acquérir</b> : capteur, bouton, codeur (ex. capteur ultrasons)</li>
        <li><b>Traiter</b> : microcontrôleur, automate (ex. micro:bit)</li>
        <li><b>Communiquer</b> : écran, LED, buzzer, Bluetooth, <i>ordres vers la chaîne d'énergie</i></li></ul>
        <p class="astuce">La chaîne d'information manipule des <b>informations</b>, pas de la puissance.</p>`,
      quiz: [
        { enonce: "Un bouton poussoir appartient à…", choix: ["La chaîne d'information (Acquérir)", "La chaîne d'énergie (Distribuer)", "La chaîne d'énergie (Convertir)"], bonne: 0 },
        { enonce: "« Traiter » est réalisé par…", choix: ["Un microcontrôleur", "Un moteur", "Une batterie"], bonne: 0 }
      ]
    },
    {
      id: "2si-ch-energie", titre: "La chaîne d'énergie",
      recto: "Quelles sont les 4 fonctions de la chaîne d'énergie, dans l'ordre ?",
      verso: `${D("robot")}<div class="formule">ALIMENTER → DISTRIBUER → CONVERTIR → TRANSMETTRE → effecteur</div>
        <p>Moyen mnémotechnique : <b>A-D-C-T</b>.</p>
        <ul><li><b>Alimenter</b> : batterie, réseau, panneau solaire</li>
        <li><b>Distribuer</b> : préactionneur (pont en H, relais, contacteur, variateur)</li>
        <li><b>Convertir</b> : actionneur (moteur, vérin)</li>
        <li><b>Transmettre</b> : réducteur, engrenages, courroie</li></ul>`,
      quiz: [
        { enonce: "Quelle fonction vient juste après « Distribuer » ?", choix: ["Convertir", "Transmettre", "Alimenter"], bonne: 0 },
        { enonce: "Le moteur réalise la fonction…", choix: ["Convertir", "Distribuer", "Transmettre"], bonne: 0 }
      ]
    },
    {
      id: "2si-ch-composants", titre: "Préactionneur, actionneur, effecteur",
      recto: "Quelle est la différence entre préactionneur, actionneur et effecteur ?",
      verso: `${D("robot", { ici: "pont" })}<ul><li><b>Préactionneur</b> = distribue l'énergie sur ordre (pont en H, relais)</li>
        <li><b>Actionneur</b> = convertit l'énergie (moteur électrique → énergie mécanique)</li>
        <li><b>Effecteur</b> = agit sur la matière d'œuvre (roue, pince, lame)</li></ul>
        <p class="astuce">Ordre physique : <b>préactionneur → actionneur → transmission → effecteur</b>.</p>`,
      quiz: [
        { enonce: "La roue du robot sumo est…", choix: ["L'effecteur", "L'actionneur", "Le préactionneur"], bonne: 0 },
        { enonce: "Le relais est…", choix: ["Un préactionneur", "Un actionneur", "Un capteur"], bonne: 0 }
      ]
    }
  ]
});

SIP.definirModule({
  id: "2si-energie",
  sequence: "Énergie",
  niveaux: ["2SI"],
  titre: "Puissance, énergie et rendement",
  description: "P = U·I, E = P·t, conversions Wh ↔ J, rendement et autonomie.",
  nbQuestions: 8,
  questions: [
    { fiche: "2si-en-puissance", gen: (r) => { const U = r.pick([3.3, 5, 6, 9, 12, 24]), I = r.pas(0.2, 3, 0.1); return { enonce: `${D("pileAppareil", { nom: "moteur", U: `U = ${N(U)} V`, I: `I = ${N(I)} A`, P: "P = ?" })}Un moteur alimenté sous <b>U = ${N(U)} V</b> absorbe <b>I = ${N(I)} A</b>. Calcule la puissance absorbée : P = U × I.`, reponse: U * I, unite: "W", explication: `P = U × I = ${N(U)} × ${N(I)} = <b>${N(U * I)} W</b>.` }; } },
    { fiche: "2si-en-puissance", gen: (r) => { const U = r.pick([5, 12, 24, 230]), P = r.pick([6, 12, 30, 60, 100, 460]); return { enonce: `${D("pileAppareil", { nom: "appareil", U: `U = ${U} V`, I: "I = ?", P: `P = ${P} W`, secteur: U > 50 })}Un appareil de <b>${P} W</b> est alimenté sous <b>${U} V</b>. Quel courant absorbe-t-il ? I = ${F("P", "U")}.`, reponse: P / U, unite: "A",
      aide: `Divise la puissance (${P} W) par la tension (${U} V).`, explication: `I = ${F("P", "U")} = ${F(P, U)} = <b>${N(P / U)} A</b>.` }; } },
    { fiche: "2si-en-energie", gen: (r) => { const P = r.pick([20, 40, 60, 100, 150, 200]), t = r.pas(0.5, 5, 0.5); return { enonce: `${D("conso", { nom: "appareil", P: `${P} W`, t: `${N(t)} h`, E: "? Wh" })}Un appareil de <b>${P} W</b> fonctionne pendant <b>${N(t)} h</b>. Calcule l'énergie consommée, en Wh : E = P × t.`, reponse: P * t, unite: "Wh", explication: `E = P × t = ${P} × ${N(t)} = <b>${N(P * t)} Wh</b>.` }; } },
    { fiche: "2si-en-energie", gen: (r) => { const P = r.pick([5, 10, 25, 50]), m = r.pick([2, 5, 10, 15, 30]); return { enonce: `${D("conso", { nom: "moteur", P: `${P} W`, t: `${m} min`, E: "? J" })}Un moteur de <b>${P} W</b> tourne pendant <b>${m} min</b>. Calcule l'énergie consommée, en <b>joules</b>.<br><b>1.</b> Mets la durée en secondes (1 min = 60 s).<br><b>2.</b> E = P × t.`, reponse: P * m * 60, unite: "J",
      aide: `Pour des joules, la durée doit être en secondes : ${m} min = ${m} × 60 s. Multiplie ensuite par la puissance (${P} W).`, explication: `t = ${m} × 60 = ${N(m * 60)} s ; E = P × t = ${P} × ${N(m * 60)} = <b>${N(P * m * 60)} J</b>.` }; } },
    { fiche: "2si-en-energie", gen: (r) => { const mAh = r.pick([1000, 2000, 2500, 3000, 5000]), U = r.pick([3.7, 7.4, 11.1]); return { enonce: `${D("etiquetteBatterie", { U: `${N(U)} V`, Q: `${N(mAh)} mAh`, E: "? Wh" })}Une batterie porte l'indication <b>${N(U)} V – ${N(mAh)} mAh</b>. Quelle énergie stocke-t-elle, en Wh ?<br><b>1.</b> Mets la capacité en Ah (1 000 mAh = 1 Ah).<br><b>2.</b> E = tension × capacité.`, reponse: U * mAh / 1000, unite: "Wh",
      aide: `${N(mAh)} mAh = ${N(mAh / 1000)} Ah. Multiplie par la tension (${N(U)} V).`, explication: `${N(mAh)} mAh = ${N(mAh / 1000)} Ah ; E = ${N(U)} V × ${N(mAh / 1000)} Ah = <b>${N(U * mAh / 1000)} Wh</b>.` }; } },
    { fiche: "2si-en-rendement", gen: (r) => { const Pa = r.pick([20, 40, 50, 80, 100, 200]), eta = r.pick([0.5, 0.6, 0.7, 0.75, 0.8, 0.85, 0.9]); const Pu = Pa * eta; return { enonce: `${D("rendement", { Pa: `${Pa} W`, Pu: `${N(Pu)} W`, eta: "rendement = ? %" })}Un moteur absorbe <b>${Pa} W</b> et fournit <b>${N(Pu)} W</b> utiles. Calcule son rendement, en % : ${F("puissance utile", "puissance absorbée")} × 100.`, reponse: eta * 100, unite: "%",
      aide: `Divise ce qui sort d'utile (${N(Pu)} W) par ce qui entre (${Pa} W), puis multiplie par 100.`, explication: `${F("utile", "absorbée")} × 100 = ${F(N(Pu), Pa)} × 100 = <b>${N(eta * 100)} %</b>.` }; } },
    { fiche: "2si-en-rendement", gen: (r) => { const Pu = r.pick([30, 45, 60, 90]), eta = r.pick([0.6, 0.75, 0.9]); return { enonce: `${D("rendement", { Pa: "? W", Pu: `${Pu} W`, eta: `rendement : ${N(eta * 100)} %` })}On veut <b>${Pu} W</b> utiles avec un moteur de rendement <b>${N(eta * 100)} %</b>. Quelle puissance doit-il absorber ?<br><b>1.</b> Écris le rendement en nombre : ${N(eta * 100)} % = ${N(eta)}.<br><b>2.</b> Puissance absorbée = ${F("puissance utile", "rendement")}.`, reponse: Pu / eta, unite: "W",
      aide: `Le moteur absorbe toujours plus qu'il ne rend : divise la puissance utile (${Pu} W) par ${N(eta)}.`, explication: `Absorbée = ${F("utile", "rendement")} = ${F(Pu, N(eta))} = <b>${N(Pu / eta)} W</b>.` }; } },
    { fiche: "2si-en-energie", gen: (r) => { const E = r.pick([7.4, 14.8, 22.2, 37]), P = r.pick([2, 4, 5, 8]); return { enonce: `${D("autonomie", { E: `${N(E)} Wh`, nom: "robot", P: `${P} W`, t: "? h" })}Une batterie de <b>${N(E)} Wh</b> alimente un robot qui consomme <b>${P} W</b>. Calcule son autonomie, en heures : ${F("énergie de la batterie", "puissance du robot")}.`, reponse: E / P, unite: "h",
      aide: `Divise l'énergie de la batterie (${N(E)} Wh) par la puissance du robot (${P} W).`, explication: `t = ${F("E", "P")} = ${F(N(E), P)} = <b>${N(E / P)} h</b>.` }; } },
    { type: "qcm", fiche: "2si-en-energie", enonce: `${D("conso", { nom: "lampe", P: "1 W", t: "1 h", E: "1 Wh = ? J", note: "1 h = 60 min · 1 min = 60 s · 1 J = 1 W pendant 1 s" })}Une lampe de 1 W allumée pendant 1 h consomme 1 Wh. En joules, 1 Wh vaut…`, choix: ["3 600 J", "60 J", "1 000 J", "360 J"], bonne: 0, explication: "1 h = 60 × 60 = 3 600 s. 1 Wh = 1 W pendant 3 600 s = <b>3 600 J</b>." },
    { type: "qcm", fiche: "2si-en-rendement", enonce: `${D("rendement", {})}Un rendement est toujours…`, choix: ["Inférieur à 1 (100 %)", "Supérieur à 1", "Égal à 1", "Exprimé en watts"], bonne: 0, explication: "Une partie de l'énergie est perdue (chaleur, frottements) : η < 1, sans unité." }
  ],
  fiches: [
    {
      id: "2si-en-puissance", titre: "Puissance électrique",
      recto: "Formule de la puissance électrique en continu, et unités ?",
      verso: `${D("pileAppareil", { nom: "moteur", U: "U = 12 V", I: "I = 2 A", P: "P = 24 W" })}<div class="formule">P = U × I</div><p>P en <b>watts (W)</b>, U en <b>volts (V)</b>, I en <b>ampères (A)</b>.</p><p>Formes utiles : I = ${F("P", "U")} &nbsp;·&nbsp; U = ${F("P", "I")}</p><p class="astuce">12 V × 2 A = 24 W</p>`,
      quiz: [{ enonce: "5 V et 2 A donnent…", choix: ["10 W", "2,5 W", "7 W"], bonne: 0 }, { enonce: "Pour trouver le courant I, on calcule…", choix: ["La puissance divisée par la tension", "La puissance multipliée par la tension", "La tension divisée par la puissance"], bonne: 0 }]
    },
    {
      id: "2si-en-energie", titre: "Énergie : E = P × t",
      recto: "Formule de l'énergie, et combien de joules dans 1 Wh ?",
      verso: `${D("conso", { nom: "appareil", P: "60 W", t: "2 h", E: "120 Wh" })}<div class="formule">E = P × t</div><ul><li>P en W et t en <b>s</b> → E en <b>joules (J)</b></li><li>P en W et t en <b>h</b> → E en <b>wattheures (Wh)</b></li></ul><div class="formule">1 Wh = 3 600 J &nbsp;·&nbsp; 1 kWh = 3,6 MJ</div><p>Batterie : E (Wh) = U (V) × Q (Ah) &nbsp;— 2 000 mAh = 2 Ah</p>`,
      quiz: [{ enonce: "1 kWh = …", choix: ["3,6 MJ", "1 000 J", "3 600 J"], bonne: 0 }, { enonce: "3,7 V – 2 Ah stocke…", choix: ["7,4 Wh", "5,7 Wh", "0,54 Wh"], bonne: 0 }]
    },
    {
      id: "2si-en-rendement", titre: "Rendement",
      recto: "Formule du rendement, et pourquoi est-il toujours < 1 ?",
      verso: `${D("rendement", { Pa: "100 W", Pu: "80 W", eta: "rendement : 80 %" })}<div class="formule">η = ${F("P<sub>utile</sub>", "P<sub>absorbée</sub>")}</div><p>Sans unité, souvent en %. <b>η &lt; 1</b> car il y a toujours des <b>pertes</b> (chaleur, frottements).</p><p>Pertes : P<sub>pertes</sub> = P<sub>a</sub> − P<sub>u</sub></p><p class="astuce">Rendements en série : η<sub>total</sub> = η<sub>1</sub> × η<sub>2</sub></p>`,
      quiz: [{ enonce: "Pa = 100 W, Pu = 80 W. η = …", choix: ["80 %", "125 %", "20 %"], bonne: 0 }, { enonce: "Deux éléments de 90 % et 50 % en série : η total = …", choix: ["45 %", "70 %", "140 %"], bonne: 0 }]
    }
  ]
});
})();

/* ===================== SECONDE SI · PROJET PLANEUR (nov. 2026) =====================
   Trois séries notées qui accompagnent le projet (page entrainements/2si-planeur.html).
   Les dessins sont faits ici, en SVG, pour que chaque question montre ce dont elle parle. */
(function () {
  const F = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  // Planeur vu de côté. cg = position du centre de gravité en % de la longueur (0 = nez), ou null.
  const planeur = (cg, extra = "") => `<svg viewBox="0 -6 320 116" style="max-width:340px;width:100%;display:block;margin:8px 0" role="img" aria-label="Planeur vu de côté">
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M20 62 q4 -12 22 -12 h118 l10 8 h110 v-34 l-18 0 -14 30" />
      <path d="M20 62 q2 6 12 6 h268 v-10" />
      <path d="M118 44 l66 6" stroke-width="5" stroke-linecap="round"/>
      <path d="M262 60 h34" stroke-width="4" stroke-linecap="round"/>
    </g>
    <text x="150" y="36" font-size="11" fill="currentColor" text-anchor="middle">aile</text>
    <text x="278" y="84" font-size="11" fill="currentColor" text-anchor="middle">stabilisateur</text>
    <text x="30" y="88" font-size="11" fill="currentColor" text-anchor="middle">nez</text>
    ${cg == null ? "" : `<g transform="translate(${20 + cg * 2.8} 60)"><circle r="7" fill="var(--d-w, #fff)" stroke="var(--d-r, #b42318)" stroke-width="2"/><path d="M0 -7 A7 7 0 0 1 7 0 H0 Z M0 7 A7 7 0 0 1 -7 0 H0 Z" fill="var(--d-r, #b42318)"/><text x="${cg > 74 ? -12 : cg > 62 ? 0 : 11}" y="${cg > 62 ? -10 : 4}" font-size="11" fill="var(--d-r, #b42318)" font-weight="600"${cg > 62 ? ' text-anchor="middle"' : ""}>G</text></g>`}
    ${extra}</svg>`;
  const fleche = (x, y, dx, dy, nom, coul) => `<g stroke="${coul}" fill="${coul}" stroke-width="2.5"><line x1="${x}" y1="${y}" x2="${x + dx}" y2="${y + dy}"/><path d="M${x + dx} ${y + dy} l${dy ? -4 : (dx > 0 ? -7 : 7)} ${dy ? (dy > 0 ? -7 : 7) : -4} l${dy ? 8 : 0} ${dy ? 0 : 8} z"/><text x="${x + dx + (dy ? 8 : (dx > 0 ? 6 : -6))}" y="${y + dy + (dy ? 0 : 4)}" font-size="12" stroke="none" text-anchor="${dy ? "start" : (dx > 0 ? "start" : "end")}">${nom}</text></g>`;
  const forces = planeur(42, fleche(112, 42, 0, -32, "①", "var(--d-v, #146c43)") + fleche(138, 68, 0, 32, "②", "var(--d-r, #b42318)") + fleche(200, 26, 44, 0, "③", "var(--d-a, #8a5a00)"));
  // Une aile vue de dessus, avec ses cotes
  const aile = (b, c, dedans) => `<svg viewBox="0 0 350 96" style="max-width:370px;width:100%;display:block;margin:8px 0" role="img" aria-label="Aile rectangulaire vue de dessus : envergure ${b} millimètres, corde ${c} millimètres">
    <rect x="20" y="20" width="210" height="36" fill="none" stroke="currentColor" stroke-width="2"/>
    <g stroke="currentColor" stroke-width="1"><line x1="20" y1="74" x2="230" y2="74"/><line x1="20" y1="68" x2="20" y2="80"/><line x1="230" y1="68" x2="230" y2="80"/><line x1="244" y1="20" x2="244" y2="56"/><line x1="238" y1="20" x2="250" y2="20"/><line x1="238" y1="56" x2="250" y2="56"/></g>
    <text x="125" y="91" font-size="12" fill="currentColor" text-anchor="middle">envergure = ${b} mm</text>
    <text x="255" y="42" font-size="12" fill="currentColor">corde = ${c} mm</text>${dedans ? `<text x="125" y="42" font-size="12" font-weight="700" fill="currentColor" text-anchor="middle">${dedans}</text>` : ""}</svg>`;
  // Petite trajectoire vue de côté : sol + chemin du planeur
  const traj = (d, alt) => `<svg viewBox="0 0 160 76" style="max-width:220px;width:100%;display:block;margin:8px 0" role="img" aria-label="${alt}"><line x1="4" y1="58" x2="156" y2="58" stroke="currentColor" stroke-width="1.5"/><path d="${d}" fill="none" stroke="var(--d-b, #1d3f7a)" stroke-width="2.5" stroke-dasharray="5 4"/><text x="80" y="72" font-size="9" fill="currentColor" text-anchor="middle">le vol, vu de côté</text></svg>`;
  /* ---- Dessins et outils pour des questions dont les données changent à chaque tirage ---- */
  const N = (x, s) => SIP.nb(x, s);
  const coche = (arr, bon) => ({ choix: [arr[bon]].concat(arr.filter((_, i) => i !== bon)), bonne: 0 });
  // Les trois forces, avec des numéros distribués au hasard
  const forcesP = (L) => planeur(42, fleche(112, 42, 0, -32, L.portance, "var(--d-v, #146c43)") + fleche(138, 68, 0, 32, L.poids, "var(--d-r, #b42318)") + fleche(194, 12, 36, 0, L.trainee, "var(--d-a, #8a5a00)"));
  const NOMS = { portance: "la portance", poids: "le poids", trainee: "la traînée" };
  const EXPL = { portance: "L'air qui passe sur l'aile la pousse vers le haut : c'est la <b>portance</b>.", poids: "Le <b>poids</b> tire toujours vers le bas, et il s'applique au centre de gravité G.", trainee: "La <b>traînée</b> est la force de l'air qui freine : elle est dirigée vers l'arrière." };
  const tirageForces = (r) => { const n = r.melange(["①", "②", "③"]); return { portance: n[0], poids: n[1], trainee: n[2] }; };
  // Planeur posé en équilibre sur un doigt : a = début de l'aile, c = corde, d = position du doigt (mm depuis le nez)
  // Planeur en équilibre sur un doigt (a : du nez au début de l'aile, c : la corde, d : du nez au doigt, en mm). En haut le planeur entier,
  // avec ses deux distances mesurées depuis le nez ; en dessous l'aile en plus grand, où la distance à trouver (du début de l'aile au doigt)
  // est marquée « ? » en rouge : sur le petit dessin, elle ne se voyait pas, et rien ne disait qu'il fallait la calculer (29 novembre, « ce n'est pas clair »).
  const equilibre = (a, c, d) => { const X = (x) => 44 + x * 1.5, Z0 = 118, Z = (x) => +(Z0 + (x - a) * 4.2).toFixed(1), Z1 = Z(a + c), Zd = Z(d), R = "var(--d-r, #b42318)";
    const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 12}" fill="${o.c || "currentColor"}" text-anchor="${o.a || "start"}"${o.g ? ' font-weight="700"' : ""}${o.o ? ` opacity="${o.o}"` : ""}>${s}</text>`;
    return `<svg viewBox="0 0 420 266" style="max-width:470px;width:100%;display:block;margin:8px 0" role="img" aria-label="Un planeur vu de côté, en équilibre sur un doigt. Du nez au début de l'aile : ${N(a)} millimètres. Du nez au doigt : ${N(d)} millimètres. La corde de l'aile : ${c} millimètres. En dessous, l'aile dessinée en plus grand : la distance entre le début de l'aile et le doigt est marquée d'un point d'interrogation, elle est à calculer.">
    ${t(4, 12, "Le planeur, vu de côté", { t: 11, o: 0.7 })}
    <g stroke="currentColor" stroke-width="1"><line x1="${X(0)}" y1="34" x2="${X(a)}" y2="34"/><line x1="${X(0)}" y1="29" x2="${X(0)}" y2="58"/><line x1="${X(a)}" y1="29" x2="${X(a)}" y2="49"/><line x1="${X(0)}" y1="104" x2="${X(d)}" y2="104"/><line x1="${X(0)}" y1="71" x2="${X(0)}" y2="109"/><line x1="${X(d)}" y1="91" x2="${X(d)}" y2="109"/></g>
    ${t(X(a / 2), 27, "du nez à l'aile : " + N(a) + " mm", { a: "middle" })}${t(X(d / 2), 120, "du nez au doigt : " + N(d) + " mm", { a: "middle" })}
    <rect x="${X(a)}" y="50" width="${c * 1.5}" height="8" fill="var(--d-o, #f08c00)" stroke="currentColor" stroke-width="1"/>${t(X(a + c) + 6, 56, "aile", { t: 11 })}
    <rect x="${X(0)}" y="60" width="315" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>${t(X(0) - 5, 69, "nez", { t: 11, a: "end" })}
    <path d="M${X(d)} 71 l-9 18 h18 z" fill="${R}"/>${t(X(d) + 13, 88, "doigt", { t: 11, c: R, g: 1 })}
    <rect x="4" y="134" width="412" height="128" rx="8" fill="none" stroke="currentColor" stroke-opacity=".3"/>
    <circle cx="17" cy="146" r="4.5" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".7"/><line x1="20.5" y1="149.5" x2="24.5" y2="153.5" stroke="currentColor" stroke-width="1.6" opacity=".7"/>${t(30, 150, "L'aile, en plus grand", { t: 11, o: 0.7 })}
    <g stroke="currentColor" stroke-width="1"><line x1="${Z0}" y1="170" x2="${Z1}" y2="170"/><line x1="${Z0}" y1="165" x2="${Z0}" y2="175"/><line x1="${Z1}" y1="165" x2="${Z1}" y2="175"/></g>${t((Z0 + Z1) / 2, 164, "corde : " + c + " mm", { a: "middle" })}
    ${t(Z0, 187, "0 %", { t: 11, a: "middle" })}${t(Z1, 187, "100 %", { t: 11, a: "middle" })}
    <rect x="${Z0}" y="192" width="${(Z1 - Z0).toFixed(1)}" height="14" fill="var(--d-o, #f08c00)" stroke="currentColor" stroke-width="1"/>${t(Z0 - 6, 203, "début de l'aile", { t: 11, a: "end" })}${t(Z1 + 6, 203, "fin de l'aile", { t: 11 })}
    <circle cx="${Zd}" cy="199" r="4.5" fill="var(--d-w, #fff)" stroke="${R}" stroke-width="2"/><path d="M${Zd} 208 l-9 18 h18 z" fill="${R}"/>${t(Zd + 13, 225, "doigt", { t: 11, c: R, g: 1 })}
    <g stroke="${R}" stroke-width="1.6"><line x1="${Z0}" y1="240" x2="${Zd}" y2="240"/><line x1="${Z0}" y1="208" x2="${Z0}" y2="245"/><line x1="${Zd}" y1="228" x2="${Zd}" y2="245"/></g>${t((Z0 + Zd) / 2, 258, "? mm", { t: 14, a: "middle", c: R, g: 1 })}</svg>`; };
  // Vol plané : hauteur de départ h, distance d (les nombres inconnus s'écrivent « ? »)
  const glisse = (h, d, f) => `<svg viewBox="0 0 320 110" style="max-width:340px;width:100%;display:block;margin:8px 0" role="img" aria-label="Planeur lâché d'une hauteur et qui se pose plus loin">
    <line x1="20" y1="90" x2="305" y2="90" stroke="currentColor" stroke-width="1.5"/><line x1="40" y1="22" x2="40" y2="90" stroke="currentColor" stroke-width="1"/>
    <path d="M40 22 L280 90" stroke="var(--d-b, #1d3f7a)" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/><circle cx="280" cy="90" r="4" fill="var(--d-r, #b42318)"/>
    <text x="34" y="60" font-size="12" fill="currentColor" text-anchor="end" font-weight="600">${h}</text><text x="160" y="106" font-size="12" fill="currentColor" text-anchor="middle" font-weight="600">${d}</text>
    <path d="M40 22 l14 -4 l-3 7 z" fill="var(--d-b, #1d3f7a)"/>${f ? `<text x="172" y="46" font-size="12" fill="var(--d-b, #1d3f7a)" font-weight="700">finesse ${f}</text>` : ""}</svg>`;
  // Points d'arrivée de plusieurs lancers sur une règle graduée en mètres
  const tirs = (L, L2) => { const max = Math.ceil(Math.max.apply(null, L.concat(L2 || [])) + 1), x0 = 56, X = (m) => +(x0 + m * ((300 - x0) / max)).toFixed(1), pas = 15, yA = 14 + (L.length + (L2 ? L2.length : 0)) * pas + (L2 ? 8 : 0); let g = "";
    for (let m = 0; m <= max; m++) g += `<line x1="${X(m)}" y1="${yA}" x2="${X(m)}" y2="${yA + 6}" stroke="currentColor" stroke-width="1"/>${T(X(m), yA + 17, m, { t: 9, a: "middle" })}`;
    // un lancer = un trait du départ jusqu'au point d'arrivée, et sa distance écrite juste après : deux lancers égaux ne se cachent plus
    const un = (v, y, c, nom) => `<line x1="${X(0)}" y1="${y}" x2="${X(v)}" y2="${y}" stroke="${c}" stroke-width="2" stroke-opacity=".4"/><circle cx="${X(v)}" cy="${y}" r="4.5" fill="${c}"/>${T(X(v) + 8, y + 4, N(v) + " m", { t: 10.5, c, g: 1 })}${nom ? T(2, y + 4, nom, { t: 9.5, c: L2 ? c : "currentColor", g: L2 ? 1 : 0 }) : ""}`;
    const serie = (A, y, c, nom) => A.map((v, i) => un(v, y + i * pas, c, nom ? (i === 1 ? nom : "") : "lancer " + (i + 1))).join("");
    return `<svg viewBox="0 0 350 ${yA + 32}" style="max-width:420px;width:100%;display:block;margin:8px 0" role="img" aria-label="${L2 ? "Lancers de la version 1 : " + L.map((x) => N(x)).join(" m, ") + " m. Lancers de la version 2 : " + L2.map((x) => N(x)).join(" m, ") + " m." : "Les lancers, un par ligne : " + L.map((x) => N(x)).join(" m, ") + " m."}"><line x1="${X(0)}" y1="${yA}" x2="${X(max)}" y2="${yA}" stroke="currentColor" stroke-width="1.5"/>${g}${serie(L, 14, "var(--d-b, #1d3f7a)", L2 ? "version 1" : "")}${L2 ? serie(L2, 14 + L.length * pas + 8, "var(--d-r, #b42318)", "version 2") : ""}${T((X(0) + X(max)) / 2, yA + 29, "distance, en mètres", { t: 9, a: "middle" })}</svg>`; };
  // Esquisse cotée (L × h) et pièce obtenue
  const esquisseP = (L, h, e) => `<svg viewBox="0 0 320 ${e ? 132 : 120}" style="max-width:340px;width:100%;display:block;margin:8px 0" role="img" aria-label="A : un rectangle avec ses dimensions. B : le volume obtenu">
    <rect x="20" y="40" width="110" height="44" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="75" y="104" font-size="12" fill="currentColor" text-anchor="middle">${L}</text><text x="8" y="66" font-size="12" fill="currentColor" text-anchor="middle">${h}</text>
    <text x="75" y="24" font-size="12" fill="currentColor" text-anchor="middle">A</text>
    <path d="M150 62 h30 m-8 -6 l8 6 -8 6" fill="none" stroke="currentColor" stroke-width="2"/>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M200 52 h90 v44 h-90 z M200 52 l16 -16 h90 l-16 16 M290 96 l16 -16 v-44"/></g>
    <text x="252" y="24" font-size="12" fill="currentColor" text-anchor="middle">B</text>${e ? `<text x="252" y="118" font-size="12" fill="currentColor" text-anchor="middle">épaisseur : ${e} mm</text>` : ""}</svg>`;
  /* ---- Des dessins pour les questions qui n'avaient que du texte (29 novembre, « ne fais pas d'erreurs de ce genre », après la question
     « en équilibre sur un doigt ») : chaque nombre à utiliser se lit sur un dessin, et une étape qui ne se devine pas est écrite. ---- */
  const surRegle = (L, d) => { const X = (x) => +(40 + x * 1.35).toFixed(1); return svgO(350, 96, `Un planeur de ${L} millimètres de long, en équilibre sur une règle placée à ${d} millimètres du nez`, 370) +
    `<rect x="${X(0)}" y="34" width="${(L * 1.35).toFixed(1)}" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/>${T(X(0) - 5, 43, "nez", { t: 10, a: "end" })}
    <path d="M${X(d)} 45 l-9 17 h18 z" fill="var(--d-r, #b42318)"/>${T(X(d) + 13, 61, "règle", { t: 10, c: "var(--d-r, #b42318)", g: 1 })}
    <g stroke="currentColor" stroke-width="1"><line x1="${X(0)}" y1="18" x2="${X(L)}" y2="18"/><line x1="${X(0)}" y1="13" x2="${X(0)}" y2="32"/><line x1="${X(L)}" y1="13" x2="${X(L)}" y2="32"/><line x1="${X(0)}" y1="76" x2="${X(d)}" y2="76"/><line x1="${X(0)}" y1="45" x2="${X(0)}" y2="81"/><line x1="${X(d)}" y1="64" x2="${X(d)}" y2="81"/></g>
    ${T(X(L / 2), 12, "longueur du planeur : " + L + " mm", { a: "middle" })}${T(X(d / 2), 92, "du nez à la règle : " + d + " mm", { a: "middle" })}</svg>`; };
  const surPlateau = (env, lon) => { const k = 0.5, cx = 120, cy = 88, P = 105, w = env * k, h = lon * k; return svgO(340, 166, `Le planeur vu de dessus, sur le plateau carré de l'imprimante, de 210 millimètres de côté. Envergure de l'aile : ${env} millimètres. Longueur du fuselage : ${lon} millimètres.`, 360) +
    `<rect x="${cx - P / 2}" y="${cy - P / 2}" width="${P}" height="${P}" fill="var(--d-o, #f08c00)" fill-opacity=".12" stroke="currentColor" stroke-dasharray="5 4"/>
    <rect x="${cx - 4}" y="${cy - h / 2}" width="8" height="${h}" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><rect x="${cx - w / 2}" y="${cy - 24}" width="${w}" height="13" rx="2" fill="var(--d-g, #c9d6e8)" stroke="currentColor" stroke-width="2"/>
    <g stroke="currentColor" stroke-width="1"><line x1="${cx - w / 2}" y1="20" x2="${cx + w / 2}" y2="20"/><line x1="${cx - w / 2}" y1="15" x2="${cx - w / 2}" y2="25"/><line x1="${cx + w / 2}" y1="15" x2="${cx + w / 2}" y2="25"/><line x1="192" y1="${cy - h / 2}" x2="192" y2="${cy + h / 2}"/><line x1="187" y1="${cy - h / 2}" x2="197" y2="${cy - h / 2}"/><line x1="187" y1="${cy + h / 2}" x2="197" y2="${cy + h / 2}"/></g>
    ${T(cx, 12, "envergure de l'aile : " + env + " mm", { a: "middle" })}${T(200, cy - 2, "longueur du", { t: 11 })}${T(200, cy + 12, "fuselage : " + lon + " mm", { t: 11 })}${T(cx, 160, "en pointillés : le plateau, 210 × 210 mm", { t: 10, a: "middle" })}</svg>`; };
  const cases = (L, bas, alt) => svgO(360, bas ? 74 : 52, alt, 380) + L.map((x, i) => { const w = 352 / L.length, x0 = 4 + i * w; return `<rect x="${(x0 + 5).toFixed(1)}" y="4" width="${(w - 16).toFixed(1)}" height="40" rx="7" fill="var(--d-g, #c9d6e8)" fill-opacity=".45" stroke="currentColor"/>${T((x0 + w / 2 - 3).toFixed(1), 20, x[0], { t: 10, a: "middle" })}${T((x0 + w / 2 - 3).toFixed(1), 37, x[1], { t: 13, a: "middle", g: 1 })}${i < L.length - 1 ? T((x0 + w - 5.5).toFixed(1), 30, "+", { t: 15, a: "middle", g: 1 }) : ""}`; }).join("") + (bas ? T(180, 66, bas, { a: "middle", c: "var(--d-r, #b42318)", g: 1 }) : "") + `</svg>`;
  const trajet = (d, t) => svgO(320, 84, `Un planeur parcourt ${N(d)} mètres en ${N(t)} secondes`, 340) +
    `<line x1="14" y1="54" x2="306" y2="54" stroke="currentColor" stroke-width="1.5"/><path d="M40 24 Q150 26 280 52" fill="none" stroke="var(--d-b, #1d3f7a)" stroke-width="1.8" stroke-dasharray="6 4"/><circle cx="40" cy="24" r="3.5" fill="currentColor"/><circle cx="280" cy="53" r="4" fill="var(--d-r, #b42318)"/>
    <g stroke="currentColor" stroke-width="1"><line x1="40" y1="66" x2="280" y2="66"/><line x1="40" y1="56" x2="40" y2="71"/><line x1="280" y1="59" x2="280" y2="71"/></g>${T(160, 81, "distance : " + N(d) + " m", { a: "middle" })}
    <g fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="196" cy="17" r="9"/><path d="M196 8 v-4 M192 3 h8 M196 17 v-5 M196 17 l4 3"/></g>${T(210, 21, "durée : " + N(t) + " s")}</svg>`;
  /* ---- Les mots à connaître (29 novembre, « il y a beaucoup de notions qui sont nouvelles : il faut plus d'explications et des
     dessins ») : le champ « notion » d'une question s'affiche dans un cadre au-dessus de l'énoncé (assets/moteur.js). Il dit ce
     que veut dire le mot, avec un dessin, sans donner la réponse ; l'explication, après la réponse, dit le pourquoi, avec un dessin. ---- */
  const motCle = (mot, corps) => `<div class="q-notion-t">Le mot à connaître : <b>${mot}</b></div>${corps}`;
  const svgO = (w, h, alt, max) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${max || w + 20}px;width:100%;display:block;margin:6px 0" role="img" aria-label="${alt}">`;
  const T = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.t || 11}" fill="${o.c || "currentColor"}" text-anchor="${o.a || "start"}"${o.g ? ' font-weight="700"' : ""}>${t}</text>`;
  // la finesse : deux planeurs lâchés de la même hauteur
  const dessinFinesse = svgO(340, 134, "Deux planeurs lâchés à 1 m de haut : celui de finesse 3 se pose à 3 m, celui de finesse 6 à 6 m", 400) +
    `<line x1="22" y1="100" x2="334" y2="100" stroke="currentColor" stroke-width="1.5"/>` +
    [1, 2, 3, 4, 5, 6].map((m) => `<line x1="${28 + m * 48}" y1="96" x2="${28 + m * 48}" y2="104" stroke="currentColor"/>${T(28 + m * 48, 116, m + " m", { t: 10, a: "middle" })}`).join("") +
    `<line x1="28" y1="40" x2="28" y2="100" stroke="currentColor" stroke-width="1"/><line x1="22" y1="40" x2="34" y2="40" stroke="currentColor"/>${T(20, 74, "1 m", { a: "end", g: 1 })}
    <path d="M28 40 L172 100" stroke="var(--d-r, #b42318)" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/><circle cx="172" cy="100" r="4.5" fill="var(--d-r, #b42318)"/>
    <path d="M28 40 L316 100" stroke="var(--d-v, #146c43)" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/><circle cx="316" cy="100" r="4.5" fill="var(--d-v, #146c43)"/>
    <circle cx="28" cy="40" r="4" fill="currentColor"/>${T(36, 34, "départ")}${T(180, 95, "finesse 3", { c: "var(--d-r, #b42318)", g: 1 })}${T(206, 64, "finesse 6", { c: "var(--d-v, #146c43)", g: 1 })}
    ${T(170, 131, "même hauteur de départ : le planeur de finesse 6 va 2 fois plus loin", { t: 10, a: "middle" })}</svg>`;
  const NOTION_FINESSE = motCle("la finesse", `${dessinFinesse}<p>La finesse dit <b>combien de mètres le planeur avance pendant qu'il descend d'un mètre</b>. Finesse 6 : 6 m en avant pour 1 m de descente. Plus elle est grande, plus il va loin.</p><div class="formule">finesse = ${F("distance parcourue", "hauteur perdue")}</div>`);
  // le centre de gravité G
  const NOTION_G = motCle("le centre de gravité G", `${planeur(40)}<p>C'est le point où tout le poids du planeur semble tirer. Posé sur un doigt juste sous ce point, le planeur <b>tient en équilibre</b>. On le déplace avec le lest du nez : plus de lest, G avance ; moins de lest, G recule.</p>`);
  // trois places de G, trois vols
  const troisCas = svgO(360, 124, "Trois planeurs : centre de gravité trop en avant, il pique ; bien placé, il vole loin ; trop en arrière, il cabre puis tombe", 420) +
    [[6, "trop en avant :", "il pique", "var(--d-r, #b42318)", "M12 26 Q44 26 62 76", 10], [126, "bien placé :", "il vole loin", "var(--d-v, #146c43)", "M132 26 Q186 32 232 64", 34], [246, "trop en arrière :", "il cabre, puis tombe", "var(--d-r, #b42318)", "M252 52 Q274 6 296 18 Q310 26 302 76", 66]]
      .map(([x, a, b, c, d, g]) => `<line x1="${x}" y1="78" x2="${x + 108}" y2="78" stroke="currentColor" stroke-width="1"/><path d="${d}" stroke="${c}" stroke-width="2.2" stroke-dasharray="5 4" fill="none"/>
        <line x1="${x + 14}" y1="92" x2="${x + 92}" y2="92" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="${x + 36}" y1="87" x2="${x + 58}" y2="87" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><line x1="${x + 92}" y1="92" x2="${x + 92}" y2="83" stroke="currentColor" stroke-width="2"/>
        <circle cx="${x + 14 + g * 0.78}" cy="92" r="5" fill="var(--d-w, #fff)" stroke="var(--d-r, #b42318)" stroke-width="2"/>${T(x + 54, 108, a, { t: 10, a: "middle", c })}${T(x + 54, 120, b, { t: 10, a: "middle", c, g: 1 })}`).join("") + `</svg>`;
  // G en % de la corde
  const cordeG = (p) => svgO(340, 96, "La corde de l'aile, de l'avant (0 %) à l'arrière (100 %), avec la zone visée pour le centre de gravité, entre 25 % et 40 %", 400) +
    `<rect x="40" y="34" width="260" height="16" rx="8" fill="none" stroke="currentColor" stroke-width="2"/><rect x="105" y="34" width="39" height="16" fill="var(--d-v, #146c43)" fill-opacity=".3"/>` +
    [0, 25, 40, 100].map((q) => `<line x1="${40 + q * 2.6}" y1="52" x2="${40 + q * 2.6}" y2="60" stroke="currentColor"/>${T(40 + q * 2.6, 72, q + " %", { t: 10, a: "middle" })}`).join("") +
    `${T(40, 12, "avant de l'aile")}${T(300, 12, "arrière de l'aile", { a: "end" })}${T(124.5, 90, "zone visée pour G", { t: 10, a: "middle", c: "var(--d-v, #146c43)", g: 1 })}
    <path d="M30 42 H8 M8 42 l7 -5 M8 42 l7 5" stroke="currentColor" stroke-width="1.6" fill="none"/>${T(8, 64, "vol", { t: 9 })}` +
    (p == null ? "" : `<circle cx="${40 + p * 2.6}" cy="42" r="6" fill="var(--d-w, #fff)" stroke="var(--d-r, #b42318)" stroke-width="2"/>${T(40 + p * 2.6, 30, "G", { c: "var(--d-r, #b42318)", g: 1, a: "middle" })}`) + `</svg>`;
  const NOTION_CORDE = motCle("la corde, et G en % de la corde", `${cordeG(null)}<p>La <b>corde</b>, c'est la largeur de l'aile, de son bord avant à son bord arrière. On repère G sur cette largeur, en partant de l'avant : <b>0 %</b> = le bord avant, <b>100 %</b> = le bord arrière, <b>50 %</b> = le milieu.</p>`);
  // les pièces, toutes nommées
  const planeurNoms = planeur(null, `${T(268, 15, "dérive", { a: "middle" })}${T(104, 84, "fuselage", { a: "middle" })}`);
  // les forces, nommées (pour l'explication)
  const forcesNoms = planeur(42, fleche(112, 42, 0, -32, "portance", "var(--d-v, #146c43)") + fleche(138, 68, 0, 32, "poids", "var(--d-r, #b42318)") + fleche(194, 12, 36, 0, "traînée", "var(--d-a, #8a5a00)"));
  // envergure, corde, surface
  const NOTION_SURFACE = motCle("l'envergure et la corde", `<p>L'<b>envergure</b> : la longueur de l'aile, d'un bout à l'autre. La <b>corde</b> : sa largeur, de l'avant à l'arrière. La surface d'une aile rectangulaire, c'est <b>envergure × corde</b>, comme pour un rectangle. Attention aux unités : <b>10 mm = 1 cm</b>, donc 200 mm = 20 cm.</p>`);
  // l'allongement : deux ailes de même surface, à la même échelle
  const deuxAiles = (A, B, nA, nB, cA = "var(--d-v, #146c43)", cB = "var(--d-r, #b42318)") => { const k = 1.2, x0 = 14, Y = [10, 10 + A[1] * k + 40];
    const une = (P, y, nom, c) => { const w = P[0] * k, h = P[1] * k;
      return `<rect x="${x0}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="2"/>${T(x0 + w / 2, y + h / 2 + 4, nom, { t: 12, a: "middle", c, g: 1 })}
        <g stroke="currentColor" stroke-width="1"><line x1="${x0}" y1="${y + h + 8}" x2="${x0 + w}" y2="${y + h + 8}"/><line x1="${x0}" y1="${y + h + 3}" x2="${x0}" y2="${y + h + 13}"/><line x1="${x0 + w}" y1="${y + h + 3}" x2="${x0 + w}" y2="${y + h + 13}"/>
        <line x1="${x0 + w + 8}" y1="${y}" x2="${x0 + w + 8}" y2="${y + h}"/><line x1="${x0 + w + 3}" y1="${y}" x2="${x0 + w + 13}" y2="${y}"/><line x1="${x0 + w + 3}" y1="${y + h}" x2="${x0 + w + 13}" y2="${y + h}"/></g>
        ${T(x0 + w / 2, y + h + 23, "envergure " + P[0] + " mm", { t: 10, a: "middle" })}${T(x0 + w + 16, y + h / 2 + 4, "corde " + P[1] + " mm", { t: 10 })}`; };
    return svgO(360, Y[1] + B[1] * k + 28, "Deux ailes de même surface vues de dessus, à la même échelle : une longue et étroite, une courte et large", 400) + une(A, Y[0], nA, cA) + une(B, Y[1], nB, cB) + `</svg>`; };
  const NOTION_ALLONGEMENT = (A, B, nA, nB, cA, cB) => motCle("l'allongement", `${deuxAiles(A, B, nA, nB, cA, cB)}<p>L'allongement dit <b>si l'aile est longue et étroite, ou courte et large</b>. Une aile longue et étroite a un <b>grand</b> allongement ; une aile courte et large, un <b>petit</b>. Ces deux ailes ont la même surface, mais pas la même forme.</p><div class="formule">allongement = ${F("envergure", "corde")}</div>`);
  // pourquoi une aile longue et étroite freine moins : les tourbillons des bouts d'aile
  const tourbillons = (() => { const k = 1.1, bout = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 3"/><path d="M${cx - 5} ${cy - r - 5} l9 5 l-9 5" fill="none" stroke="${c}" stroke-width="1.6"/>`;
    const aileT = (x, y, b, c, coul) => { const w = b * k, h = c * k, r = h / 2 + 2; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${coul}" fill-opacity=".16" stroke="${coul}" stroke-width="2"/>${bout(x - r + 3, y + h / 2, r, coul)}${bout(x + w + r - 3, y + h / 2, r, coul)}`; };
    return svgO(360, 196, "Au bout de chaque aile, l'air tourne en tourbillon : petits tourbillons pour l'aile longue et étroite, gros tourbillons pour l'aile courte et large", 420) +
      aileT(70, 18, 200, 30, "var(--d-v, #146c43)") + T(180, 76, "longue et étroite : petits bouts, petits tourbillons", { t: 10, a: "middle", c: "var(--d-v, #146c43)", g: 1 }) +
      aileT(103, 98, 140, 60, "var(--d-r, #b42318)") + T(180, 188, "courte et large : gros bouts, gros tourbillons", { t: 10, a: "middle", c: "var(--d-r, #b42318)", g: 1 }) + `</svg>`; })();
  const POURQUOI_ALLONGEMENT = `${tourbillons}<p class="discret">Sous l'aile, l'air pousse ; au-dessus, il aspire. Au bout de l'aile, l'air du dessous file vers le dessus en tournant : ce <b>tourbillon</b> freine le planeur. Une aile longue et étroite a de petits bouts : de petits tourbillons, donc <b>moins de traînée</b> et une meilleure finesse.</p>`;
  // la charge alaire : la même masse sur une petite et sur une grande aile
  const grille = (x, y, n, c) => Array.from({ length: n * 2 }, (_, i) => `<rect x="${x + (i % n) * 17}" y="${y + Math.floor(i / n) * 17}" width="17" height="17" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width="1.2"/>`).join("");
  const poids = (x, y, t = "20 g") => `<path d="M${x - 14} ${y + 16} l5 -16 h18 l5 16 z" fill="currentColor" fill-opacity=".8"/>${T(x, y + 12, t, { t: 9, a: "middle", c: "var(--d-w, #fff)", g: 1 })}<line x1="${x}" y1="${y + 16}" x2="${x}" y2="${y + 26}" stroke="currentColor" stroke-width="1.5"/>`;
  const dessinCharge = svgO(360, 150, "La même masse de 20 g portée par une petite aile de 8 carrés d'1 cm² ou par une grande aile de 16 carrés", 420) +
    `${poids(58, 6)}${grille(24, 36, 4, "var(--d-r, #b42318)")}${T(58, 90, "20 g sur 8 cm²", { t: 10, a: "middle" })}${T(58, 104, "= 2,5 g par cm²", { t: 11, a: "middle", c: "var(--d-r, #b42318)", g: 1 })}${T(58, 120, "il doit voler vite", { t: 10, a: "middle", c: "var(--d-r, #b42318)" })}
    ${poids(258, 6)}${grille(190, 36, 8, "var(--d-v, #146c43)")}${T(258, 90, "20 g sur 16 cm²", { t: 10, a: "middle" })}${T(258, 104, "= 1,25 g par cm²", { t: 11, a: "middle", c: "var(--d-v, #146c43)", g: 1 })}${T(258, 120, "il peut voler lentement", { t: 10, a: "middle", c: "var(--d-v, #146c43)" })}
    ${T(180, 144, "chaque carré = 1 cm² d'aile", { t: 9, a: "middle" })}</svg>`;
  const NOTION_CHARGE = motCle("la charge alaire", `${dessinCharge}<p>C'est la masse que doit porter <b>chaque cm² d'aile</b>. Petite charge alaire : chaque morceau d'aile porte peu, le planeur peut voler lentement sans tomber, comme une feuille. Grande charge alaire : il doit aller vite pour tenir en l'air.</p>`);
  // la stabilité : trois vues, trois pièces (avec ou sans leur rôle)
  const stabilite = (roles) => svgO(360, roles ? 140 : 118, "Trois vues d'un planeur : de dessus la dérive, de face l'aile en V, de côté le stabilisateur", 420) +
    `<g stroke="currentColor" fill="none" stroke-linecap="round">
      <line x1="55" y1="12" x2="55" y2="82" stroke-width="3"/><line x1="18" y1="36" x2="92" y2="36" stroke-width="5"/><line x1="40" y1="78" x2="70" y2="78" stroke-width="3"/><line x1="55" y1="66" x2="55" y2="84" stroke="var(--d-b, #1d3f7a)" stroke-width="6"/>
      <polyline points="130,38 180,52 230,38" stroke-width="5"/><circle cx="180" cy="54" r="5" stroke-width="2"/><line x1="180" y1="49" x2="180" y2="28" stroke-width="3"/>
      <line x1="256" y1="58" x2="350" y2="58" stroke-width="3"/><line x1="276" y1="53" x2="300" y2="55" stroke-width="5"/><line x1="326" y1="57" x2="350" y2="57" stroke="var(--d-b, #1d3f7a)" stroke-width="6"/><path d="M350 58 v-22 l-10 0 -8 20" stroke-width="2"/>
    </g>
    <path d="M55 6 l-5 8 h10 z" fill="currentColor"/>${T(55, 100, "vu de dessus", { t: 10, a: "middle" })}${T(55, 113, "la dérive", { t: 11, a: "middle", c: "var(--d-b, #1d3f7a)", g: 1 })}
    ${T(180, 100, "vu de face", { t: 10, a: "middle" })}${T(180, 113, "l'aile en V (le dièdre)", { t: 11, a: "middle", c: "var(--d-b, #1d3f7a)", g: 1 })}
    ${T(303, 100, "vu de côté", { t: 10, a: "middle" })}${T(303, 113, "le stabilisateur", { t: 11, a: "middle", c: "var(--d-b, #1d3f7a)", g: 1 })}` +
    (roles ? `${T(55, 128, "il reste dans l'axe", { t: 9, a: "middle" })}${T(55, 138, "(les plumes d'une flèche)", { t: 9, a: "middle" })}${T(180, 128, "il se remet à plat", { t: 9, a: "middle" })}${T(180, 138, "quand il penche", { t: 9, a: "middle" })}${T(303, 128, "le nez ne monte pas,", { t: 9, a: "middle" })}${T(303, 138, "ne descend pas tout seul", { t: 9, a: "middle" })}` : "") + `</svg>`;
  const NOTION_STABLE = motCle("la stabilité", `${stabilite(false)}<p>Un planeur <b>stable</b> se remet droit tout seul quand un coup d'air le dérange. Trois parties s'en chargent, chacune dans un sens : la <b>dérive</b>, l'<b>aile en V</b> (on dit le <b>dièdre</b>) et le <b>stabilisateur</b>.</p>`);
  // le calage : l'aile un peu relevée à l'avant
  const dessinCalage = svgO(340, 110, "Le calage : vue de côté, l'aile est un peu relevée à l'avant par rapport au stabilisateur, qui est à plat", 400) +
    `<line x1="20" y1="80" x2="322" y2="80" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
    <line x1="80" y1="34" x2="200" y2="56" stroke="var(--d-b, #1d3f7a)" stroke-width="5" stroke-linecap="round"/><line x1="70" y1="56" x2="206" y2="56" stroke="currentColor" stroke-dasharray="4 3"/>
    <path d="M130 56 A70 70 0 0 1 131.2 43.4" fill="none" stroke="var(--d-r, #b42318)" stroke-width="2.5"/>${T(126, 70, "calage", { c: "var(--d-r, #b42318)", g: 1, a: "end" })}
    <line x1="200" y1="56" x2="200" y2="80" stroke="currentColor" stroke-width="2"/>
    <line x1="270" y1="76" x2="312" y2="76" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M312 76 v-24 l-10 0 -8 22" fill="none" stroke="currentColor" stroke-width="2"/>
    ${T(80, 24, "l'aile, un peu relevée à l'avant", { t: 10 })}${T(291, 96, "stabilisateur à plat", { t: 10, a: "middle" })}
    <path d="M44 100 H16 M16 100 l7 -5 M16 100 l7 5" stroke="currentColor" stroke-width="1.6" fill="none"/>${T(50, 104, "sens du vol (l'angle est exagéré)", { t: 9 })}</svg>`;
  const NOTION_CALAGE = motCle("le calage", `${dessinCalage}<p>L'aile n'est pas posée tout à fait à plat : elle est <b>un peu relevée à l'avant</b> par rapport au stabilisateur (2 à 4°). Cette petite inclinaison s'appelle le calage. Sur ton planeur, c'est la fente du fuselage qui la donne.</p>`);
  const volsCalage = svgO(320, 70, "Trop de calage : le planeur monte en cloche ; pas assez : il plonge", 380) + `<line x1="6" y1="56" x2="150" y2="56" stroke="currentColor"/><path d="M10 40 Q60 0 100 26 Q120 40 116 56" fill="none" stroke="var(--d-r, #b42318)" stroke-width="2.2" stroke-dasharray="5 4"/>${T(78, 68, "trop : il monte en cloche", { t: 9, a: "middle", c: "var(--d-r, #b42318)" })}
    <line x1="170" y1="56" x2="314" y2="56" stroke="currentColor"/><path d="M174 22 Q212 24 236 56" fill="none" stroke="var(--d-r, #b42318)" stroke-width="2.2" stroke-dasharray="5 4"/>${T(242, 68, "pas assez : il plonge", { t: 9, a: "middle", c: "var(--d-r, #b42318)" })}</svg>`;
  // l'imprimante 3D : les couches
  const dessinCouches = svgO(320, 101, "Quatre couches de 0,2 mm empilées font une pièce de 0,8 mm", 380) +
    [0, 1, 2, 3].map((i) => `<rect x="30" y="${62 - i * 12}" width="170" height="11" rx="2" fill="var(--d-o, #f08c00)" fill-opacity="${0.25 + i * 0.12}" stroke="currentColor" stroke-width="1"/>`).join("") +
    `<line x1="14" y1="86" x2="216" y2="86" stroke="currentColor" stroke-width="2"/>${T(115, 96, "le plateau de l'imprimante", { t: 9, a: "middle" })}
    <g stroke="currentColor" stroke-width="1"><line x1="208" y1="62" x2="208" y2="73"/><line x1="204" y1="62" x2="212" y2="62"/><line x1="204" y1="73" x2="212" y2="73"/><line x1="236" y1="26" x2="236" y2="73"/><line x1="232" y1="26" x2="240" y2="26"/><line x1="232" y1="73" x2="240" y2="73"/></g>
    ${T(214, 81, "1 couche = 0,2 mm", { t: 9 })}${T(244, 46, "4 couches", { t: 10, g: 1 })}${T(244, 59, "= 0,8 mm", { t: 10, g: 1 })}</svg>`;
  const NOTION_COUCHES = motCle("les couches", `${dessinCouches}<p>L'imprimante 3D fabrique la pièce <b>couche par couche</b>, comme une pile de feuilles très fines. Chaque couche fait <b>0,2 mm</b>. L'épaisseur d'une pièce est donc un nombre entier de couches : 0,2 mm, 0,4 mm, 0,6 mm…</p>`);
  // le PLA : 1 cm³ pèse 1,24 g
  const dessinCube = svgO(346, 104, "Un petit cube de 1 cm de côté, en PLA, pèse 1,24 g", 400) +
    `<g fill="var(--d-o, #f08c00)" fill-opacity=".28" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M30 44 h44 v44 h-44 z"/><path d="M30 44 l16 -16 h44 l-16 16 z"/><path d="M74 44 l16 -16 v44 l-16 16 z"/></g>
    ${T(52, 102, "1 cm", { t: 10, a: "middle" })}${T(96, 64, "1 cm", { t: 10 })}${T(130, 40, "1 cm³ de PLA = 1,24 g", { t: 13, g: 1 })}${T(130, 62, "une pièce de 10 cm³, c'est 10 petits cubes :", { t: 10 })}${T(130, 78, "10 × 1,24 = 12,4 g", { t: 11, g: 1 })}</svg>`;
  const NOTION_PLA = motCle("la masse volumique du PLA", `${dessinCube}<p>Le PLA est le plastique de l'imprimante. Un petit cube de PLA de 1 cm de côté (1 cm³) pèse <b>1,24 g</b> : c'est sa <b>masse volumique</b>, 1,24 g/cm³. Pour trouver la masse d'une pièce, on multiplie son volume par 1,24.</p><div class="formule">masse = volume × 1,24</div>`);
  // l'écart relatif : le gain comparé à la version 1
  const barresEcart = svgO(330, 100, "Version 1 et version 2 : le gain de la version 2, comparé à la longueur de la version 1 (gain sur V1, fois 100)", 390) +
    `<rect x="40" y="10" width="200" height="18" fill="var(--d-b, #1d3f7a)" fill-opacity=".7"/><rect x="40" y="38" width="200" height="18" fill="var(--d-b, #1d3f7a)" fill-opacity=".7"/><rect x="240" y="38" width="50" height="18" fill="var(--d-v, #146c43)"/>
    ${T(34, 24, "V1", { a: "end", g: 1 })}${T(34, 52, "V2", { a: "end", g: 1 })}${T(265, 70, "le gain", { t: 10, a: "middle", c: "var(--d-v, #146c43)", g: 1 })}${T(118, 86, "comparé à V1 :", { t: 10, a: "end" })}${T(140, 79, "gain", { t: 10, a: "middle" })}<line x1="124" y1="83" x2="156" y2="83" stroke="currentColor"/>${T(140, 96, "V1", { t: 10, a: "middle" })}${T(162, 87, "× 100", { t: 10 })}</svg>`;
  const NOTION_ECART = motCle("l'écart relatif", `${barresEcart}<p>Il dit <b>de combien la version 2 a progressé, en % de la version 1</b>. Gagner 1 m quand on faisait 4 m, c'est 25 % de mieux ; gagner 1 m quand on faisait 10 m, seulement 10 %.</p>`);
  // une pièce posée sur le plateau : son épaisseur à droite, une seule couche coloriée en bas (le nombre de couches reste à trouver)
  const pieceCouches = (e) => { const h = +(e * 22).toFixed(1), y = 64 - h;
    return svgO(340, 92, `Une pièce de ${N(e)} millimètre d'épaisseur posée sur le plateau. Une couche de 0,2 millimètre est coloriée en bas. Le nombre de couches est à trouver.`, 380) +
      `<rect x="30" y="${y}" width="170" height="${h}" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="30" y="${64 - 4.4}" width="170" height="4.4" fill="var(--d-o, #f08c00)" fill-opacity=".75" stroke="currentColor" stroke-width="1"/>
      <line x1="14" y1="65" x2="216" y2="65" stroke="currentColor" stroke-width="2"/><g stroke="currentColor" stroke-width="1"><line x1="210" y1="${y}" x2="210" y2="64"/><line x1="206" y1="${y}" x2="214" y2="${y}"/><line x1="206" y1="64" x2="214" y2="64"/></g>
      ${T(218, (y + 64) / 2 + 4, "épaisseur : " + N(e) + " mm", { g: 1 })}${T(115, y - 6, "? couches", { a: "middle", c: "var(--d-r, #b42318)", g: 1, t: 12 })}${T(115, 79, "en orange : 1 couche = 0,2 mm", { t: 10, a: "middle" })}</svg>`; };
  // l'imprimante empile des couches de 0,2 mm : la buse, trois couches cotées, et l'épaisseur totale à trouver
  const empile = svgO(340, 104, "La buse de l'imprimante pose des couches de 0,2 millimètre, l'une sur l'autre. L'épaisseur totale est à trouver.", 380) +
    `<g stroke="currentColor" stroke-width="1"><rect x="40" y="74" width="150" height="14" rx="3" fill="var(--d-o, #f08c00)" fill-opacity=".75"/><rect x="40" y="60" width="150" height="14" rx="3" fill="var(--d-o, #f08c00)" fill-opacity=".55"/><rect x="40" y="46" width="92" height="14" rx="3" fill="var(--d-o, #f08c00)" fill-opacity=".35"/></g>
    <line x1="24" y1="89" x2="206" y2="89" stroke="currentColor" stroke-width="2"/><path d="M122 8h20v18l-6 9h-8l-6 -9Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M132 0v8M132 36v9" stroke="var(--d-o, #f08c00)" stroke-width="3"/><path d="M150 22h30M173 17l7 5l-7 5" fill="none" stroke="currentColor" stroke-width="1.4"/>
    <g stroke="currentColor" stroke-width="1"><line x1="200" y1="60" x2="200" y2="88"/><line x1="196" y1="60" x2="204" y2="60"/><line x1="196" y1="74" x2="204" y2="74"/><line x1="196" y1="88" x2="204" y2="88"/><line x1="26" y1="46" x2="26" y2="88"/><line x1="22" y1="46" x2="30" y2="46"/></g>
    ${T(210, 71, "1 couche : 0,2 mm", { t: 10.5 })}${T(210, 85, "1 couche : 0,2 mm", { t: 10.5 })}${T(18, 71, "?", { a: "end", c: "var(--d-r, #b42318)", g: 1, t: 14 })}${T(115, 101, "le plateau", { t: 9.5, a: "middle" })}</svg>`;
  // les deux versions en barres, à l'échelle, avec leur distance ; le gain en vert reste à calculer
  const barres2 = (v1, v2) => { const k = 215 / Math.max(v1, v2), w1 = +(v1 * k).toFixed(1), w2 = +(v2 * k).toFixed(1);
    return svgO(350, 78, `Version 1 : ${N(v1)} mètres. Version 2 : ${N(v2)} mètres. Le gain de la version 2 est à calculer.`, 400) +
      `<rect x="40" y="8" width="${w1}" height="18" fill="var(--d-b, #1d3f7a)" fill-opacity=".7"/><rect x="40" y="36" width="${w1}" height="18" fill="var(--d-b, #1d3f7a)" fill-opacity=".7"/><rect x="${40 + w1}" y="36" width="${(w2 - w1).toFixed(1)}" height="18" fill="var(--d-v, #146c43)"/>
      ${T(34, 22, "V1", { a: "end", g: 1 })}${T(34, 50, "V2", { a: "end", g: 1 })}${T(46 + w1, 22, N(v1) + " m", { g: 1 })}${T(46 + w2, 50, N(v2) + " m", { g: 1 })}${T(40 + (w1 + w2) / 2, 70, "le gain : ? m", { t: 11, a: "middle", c: "var(--d-v, #146c43)", g: 1 })}</svg>`; };
  // les deux moyennes sur une règle ; le gain (V2 − V1) et la variation d'un lancer à l'autre partent du même endroit, pour les comparer d'un coup d'œil
  const gainVariation = (m1, m2, et) => { const X = (m) => +(72 + (m - m1) * 40).toFixed(1), a = Math.ceil(m1 - 0.4), b = Math.floor(m1 + 3.3); let g = "";
    for (let m = a; m <= b; m++) g += `<line x1="${X(m)}" y1="44" x2="${X(m)}" y2="50" stroke="currentColor"/>${T(X(m), 61, m + " m", { t: 9, a: "middle" })}`;
    const fl = (x1, x2, y, c) => `<g stroke="${c}" stroke-width="2"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line x1="${x1}" y1="${y - 4}" x2="${x1}" y2="${y + 4}"/><line x1="${x2}" y1="${y - 4}" x2="${x2}" y2="${y + 4}"/></g>`;
    return svgO(312, 88, `Sur une règle : la moyenne de la version 1, ${N(m1)} mètres, et celle de la version 2, ${N(m2)} mètres. Dessous, la variation d'un lancer à l'autre : ${N(et)} mètre.`, 400) +
      `<line x1="${X(m1 - 0.5)}" y1="44" x2="${X(m1 + 3.4)}" y2="44" stroke="currentColor" stroke-width="1.5"/>${g}
      <line x1="${X(m1)}" y1="16" x2="${X(m1)}" y2="44" stroke="var(--d-b, #1d3f7a)" stroke-width="2.5"/><line x1="${X(m2)}" y1="16" x2="${X(m2)}" y2="44" stroke="var(--d-r, #b42318)" stroke-width="2.5"/>
      ${T(X(m1) - 5, 13, "V1 : " + N(m1) + " m", { a: "end", c: "var(--d-b, #1d3f7a)", g: 1 })}${T(X(m2) + 5, 13, "V2 : " + N(m2) + " m", { c: "var(--d-r, #b42318)", g: 1 })}
      ${fl(X(m1), X(m2), 30, "var(--d-v, #146c43)")}${T(X(m2) + 8, 34, "le gain : ? m", { c: "var(--d-v, #146c43)", g: 1 })}
      ${fl(X(m1), X(m1 + et), 76, "var(--d-a, #b45309)")}${T(X(m1 + et) + 8, 80, "d'un lancer à l'autre : " + N(et) + " m", { c: "var(--d-a, #b45309)", g: 1 })}</svg>`; };
  // deux planeurs à comparer : la masse dans le poids, la surface dans l'aile (les ailes sont à l'échelle)
  const deuxPlaneurs = (A, B) => { const un = (P, x, nom) => { const w = +(P[1] * 1.45).toFixed(1); return `${T(x, 11, nom, { a: "middle", g: 1 })}${poids(x, 17, P[0] + " g")}<rect x="${x - w / 2}" y="44" width="${w}" height="24" rx="3" fill="var(--d-g, #c9d6e8)" fill-opacity=".5" stroke="currentColor" stroke-width="1.5"/>${T(x, 60, "aile : " + P[1] + " cm²", { a: "middle", g: 1 })}`; };
    return svgO(360, 74, `Planeur 1 : ${A[0]} grammes, aile de ${A[1]} centimètres carrés. Planeur 2 : ${B[0]} grammes, aile de ${B[1]} centimètres carrés.`, 420) + un(A, 92, "planeur 1") + un(B, 268, "planeur 2") + `</svg>`; };
  // deux versions, et ce qui varie d'un lancer à l'autre : les zones se chevauchent-elles ?
  const nuages = (m1, m2, et) => { const max = Math.ceil(Math.max(m1, m2) + et + 1), X = (m) => 30 + m * (270 / max); let g = "";
    for (let m = 0; m <= max; m++) g += `<line x1="${X(m)}" y1="70" x2="${X(m)}" y2="76" stroke="currentColor"/>${T(X(m), 88, m, { t: 9, a: "middle" })}`;
    const zone = (m, y, c, nom) => `<rect x="${X(m - et / 2)}" y="${y}" width="${X(m + et / 2) - X(m - et / 2)}" height="14" rx="7" fill="${c}" fill-opacity=".25" stroke="${c}"/><line x1="${X(m)}" y1="${y - 3}" x2="${X(m)}" y2="${y + 17}" stroke="${c}" stroke-width="2.5"/>${T(4, y + 11, nom, { t: 10, c, g: 1 })}`;
    return svgO(330, 94, "Les zones où tombent les lancers de chaque version", 390) + `<line x1="30" y1="70" x2="${X(max)}" y2="70" stroke="currentColor" stroke-width="1.5"/>${g}${T(318, 88, "m", { t: 9, a: "end" })}${zone(m1, 14, "var(--d-b, #1d3f7a)", "V1")}${zone(m2, 40, "var(--d-r, #b42318)", "V2")}</svg>`; };
  /* ---- Un dessin pour les questions du projet planeur qui n'avaient encore que leur texte (22 décembre). Il montre la situation, jamais la réponse. ---- */
  const BLEU = "var(--d-b, #1d3f7a)", ROUGE = "var(--d-r, #b42318)", ORANGE = "var(--d-o, #f08c00)";
  // le planeur de côté, en petit : (x, y) son milieu, k sa taille, a son inclinaison (plus de 0 : le nez descend), sens −1 : il vole vers la droite
  const silh = (x, y, k, a = 0, plus = "", sens = -1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${sens * k} ${k}) translate(-150 -56)"><g fill="none" stroke="currentColor" stroke-width="${(1.6 / k).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round"><path d="M20 62 q4 -12 22 -12 h118 l10 8 h110 v-34 h-18 l-14 30"/><path d="M20 62 q2 6 12 6 h268 v-10"/><path d="M118 44 l66 6" stroke-width="${(3.6 / k).toFixed(1)}"/><path d="M262 60 h34" stroke-width="${(3 / k).toFixed(1)}"/></g>${plus}</g>`;
  const pointille = (d) => `<path d="${d}" fill="none" stroke="${BLEU}" stroke-width="2" stroke-dasharray="5 4"/>`;
  const fl = (x1, y1, x2, y2, c = "currentColor", w = 2) => { const L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L, p = (a, b) => `${(x2 - a * u - b * v).toFixed(1)},${(y2 - a * v + b * u).toFixed(1)}`; return `<line x1="${x1}" y1="${y1}" x2="${(x2 - 6 * u).toFixed(1)}" y2="${(y2 - 6 * v).toFixed(1)}" stroke="${c}" stroke-width="${w}"/><polygon points="${x2},${y2} ${p(9, 4.5)} ${p(9, -4.5)}" fill="${c}"/>`; };
  const dessinLacher = svgO(340, 96, "Le planeur vient de quitter la main du lanceur. Plus rien ne le touche, et il avance encore.", 390) +
    `<path d="M6 84 L34 58" stroke="currentColor" stroke-opacity=".35" stroke-width="12" stroke-linecap="round"/><g stroke="currentColor" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"><path d="M36 56 l12 -9 M38 59 l14 -4 M38 63 l13 1"/></g>
    <g fill="none" stroke="currentColor" stroke-width="1.4"><path d="M60 32 q6 12 0 24 M67 29 q8 15 0 30"/></g>${silh(124, 44, 0.34, -4)}${pointille("M176 38 Q262 34 326 78")}
    ${T(28, 24, "la main", { t: 10, a: "middle" })}${T(76, 88, "la main ne le touche plus : il avance grâce à quoi ?", { c: ROUGE, g: 1 })}</svg>`;
  // une esquisse à l'écran (fond toujours blanc : ses traits sont vraiment bleus, ou vraiment noirs)
  const esquisseCouleur = (noir) => { const c = noir ? "#111111" : "#1f6fd6"; let g = "";
    for (let x = 20; x < 210; x += 16) g += `M${x} 8 v84 `; for (let y = 16; y < 92; y += 16) g += `M8 ${y} h202 `;
    return svgO(340, 100, `L'esquisse d'un fuselage, à l'écran. Tous ses traits sont ${noir ? "noirs" : "bleus"}.`, 390) + `<rect x="8" y="8" width="202" height="84" rx="6" fill="#ffffff" stroke="currentColor" stroke-width="1.5"/><path d="${g}" stroke="#d5dde8" stroke-width=".8"/>
      <path d="M28 60 q5 -17 24 -17 h74 l10 9 h38 v-24 h16 v38 h-146 q-14 0 -16 -6 z" fill="${c}" fill-opacity=".08" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/>${[[28, 60], [52, 43], [126, 43], [136, 52], [174, 52], [174, 28], [190, 28], [190, 66], [44, 66]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="2.8" fill="${c}"/>`).join("")}
      ${T(222, 40, "ton esquisse,")}${T(222, 55, "à l'écran")}${T(222, 76, noir ? "traits noirs : ?" : "traits bleus : ?", { c: ROUGE, g: 1, t: 12 })}</svg>`; };
  const contours = svgO(350, 104, "Trois contours, A, B et C, et la pièce pleine que l'on veut obtenir en extrudant l'un d'eux", 400) +
    `<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 28 h56 v36 h-56 z"/><path d="M140 28 h-42 v36 h56 v-20"/><path d="M184 28 h56 v36 h-56 z" stroke-dasharray="5 4"/></g>
    ${T(40, 18, "A", { a: "middle", g: 1 })}${T(126, 18, "B", { a: "middle", g: 1 })}${T(212, 18, "C", { a: "middle", g: 1 })}${fl(250, 46, 276, 46)}
    <g fill="${ORANGE}" fill-opacity=".3" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M284 40 h44 v28 h-44 z"/><path d="M284 40 l12 -12 h44 l-12 12 z"/><path d="M328 40 l12 -12 v28 l-12 12 z"/></g>${T(312, 84, "pièce pleine", { t: 10, a: "middle" })}
    ${T(126, 94, "comment doit être le contour ?", { a: "middle", c: ROUGE, g: 1 })}</svg>`;
  const versImprimante = svgO(360, 104, "La pièce dessinée à l'écran devient un fichier, lu par le logiciel de l'imprimante, puis l'imprimante 3D fabrique la pièce", 410) +
    `<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="6" y="16" width="66" height="44" rx="4"/><path d="M28 68 h22 M39 60 v8"/><rect x="190" y="16" width="66" height="44" rx="4"/><path d="M212 68 h22 M223 60 v8"/><path d="M292 68 v-52 h58 v52 M286 68 h70 M292 28 h58"/><path d="M314 28 v8 h14 v-8 M318 36 l3 6 3 -6"/></g>
    <g fill="${ORANGE}" fill-opacity=".35" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M22 36 h26 v14 h-26 z M22 36 l7 -7 h26 l-7 7 z M48 36 l7 -7 v14 l-7 7 z"/>${[0, 1, 2, 3].map((i) => `<rect x="206" y="${47 - i * 6}" width="34" height="5"/>`).join("")}<rect x="308" y="62" width="26" height="6"/><rect x="308" y="56" width="26" height="6"/></g>
    ${fl(80, 38, 102, 38)}<path d="M108 14 h34 l12 12 v36 h-46 z" fill="none" stroke="${ROUGE}" stroke-width="2"/><path d="M142 14 v12 h12" fill="none" stroke="${ROUGE}" stroke-width="2"/>${T(131, 50, "?", { t: 20, a: "middle", c: ROUGE, g: 1 })}${fl(160, 38, 184, 38)}${fl(262, 38, 286, 38)}
    ${T(39, 84, "ta pièce", { t: 10, a: "middle" })}${T(131, 78, "le fichier", { a: "middle", c: ROUGE, g: 1 })}${T(131, 91, "de quel type ?", { a: "middle", c: ROUGE, g: 1 })}${T(223, 84, "le logiciel de", { t: 10, a: "middle" })}${T(223, 96, "l'imprimante", { t: 10, a: "middle" })}${T(321, 84, "l'imprimante 3D", { t: 10, a: "middle" })}</svg>`;
  const memeDepart = svgO(350, 116, "Deux planeurs lancés depuis la même ligne de départ. Le planeur 2 va plus loin que le planeur 1. Qu'a-t-on gardé identique ?", 400) +
    `<line x1="60" y1="10" x2="60" y2="92" stroke="currentColor" stroke-dasharray="4 3"/><g stroke="currentColor" stroke-width="1.4"><line x1="14" y1="46" x2="336" y2="46"/><line x1="14" y1="90" x2="336" y2="90"/></g>
    ${pointille("M60 20 Q140 18 208 44")}${pointille("M60 64 Q180 60 290 88")}<circle cx="208" cy="45" r="4" fill="${ROUGE}"/><circle cx="290" cy="89" r="4" fill="${ROUGE}"/>${silh(112, 19, 0.19, 2)}${silh(140, 62, 0.19, 2)}
    ${T(6, 34, "planeur 1", { t: 10, g: 1 })}${T(6, 78, "planeur 2", { t: 10, g: 1 })}${T(175, 108, "comparaison juste : que faut-il garder pareil ?", { a: "middle", c: ROUGE, g: 1 })}</svg>`;
  // deux versions côte à côte, ce qui a changé en orange
  const PARTIE = { "l'aile": `<path d="M112 43.5 l78 7" stroke-width="13"/>`, "le nez": `<path d="M20 62 q4 -12 22 -12 v18 h-10 q-10 0 -12 -6 z" stroke-width="8"/>`, "la dérive": `<path d="M280 57 v-33 h-18 l-14 30 z" stroke-width="7"/>`, "le stabilisateur": `<path d="M258 61 h42" stroke-width="13"/>`, "le lest": `<path d="M50 54 h20 v10 h-20 z" stroke-width="7"/>` };
  const deuxVersions = (L, mieux) => svgO(350, 104, `La version 1 et la version 2 du planeur. En orange, sur la version 2, ce qui a changé : ${L.join(", ")}. La version 2 vole ${mieux ? "mieux" : "moins bien"}.`, 400) +
    `<line x1="175" y1="8" x2="175" y2="74" stroke="currentColor" stroke-opacity=".35"/>${T(86, 16, "version 1", { a: "middle", g: 1 })}${T(264, 16, "version 2", { a: "middle", g: 1 })}${silh(86, 50, 0.52, 0, `<path d="M50 54 h20 v10 h-20 z" fill="currentColor" fill-opacity=".5"/>`, 1)}
    ${silh(264, 50, 0.52, 0, (L.includes("le lest") ? "" : `<path d="M50 54 h20 v10 h-20 z" fill="currentColor" fill-opacity=".5"/>`) + `<g fill="${ORANGE}" stroke="${ORANGE}" stroke-linecap="round" stroke-linejoin="round">${L.map((x) => PARTIE[x] || "").join("")}</g>`, 1)}
    ${T(264, 80, "elle vole " + (mieux ? "mieux" : "moins bien"), { a: "middle", g: 1 })}<rect x="60" y="90" width="12" height="9" rx="2" fill="${ORANGE}"/>${T(78, 98, "ce qui a changé : que peux-tu conclure ?")}</svg>`;
  // la boucle d'amélioration : l'étape i en orange, la suivante à trouver
  const boucle = (i) => { const E = ["concevoir", "fabriquer", "essayer", "analyser", "améliorer"], P = [[175, 20], [288, 62], [246, 122], [104, 122], [62, 62]];
    const A = [[222, 24, 272, 47], [282, 77, 262, 107], [198, 122, 152, 122], [88, 107, 68, 77], [78, 47, 128, 24]];
    return svgO(350, 142, `La boucle : concevoir, fabriquer, essayer, analyser, améliorer, puis on recommence. L'étape « ${E[i]} » est en orange, la suivante est à trouver.`, 400) + A.map((a) => fl(a[0], a[1], a[2], a[3])).join("") +
      P.map((p, k) => { const v = k === i + 1; return `<rect x="${p[0] - 46}" y="${p[1] - 14}" width="92" height="28" rx="8" fill="${k === i ? ORANGE : "var(--d-g, #c9d6e8)"}" fill-opacity="${v ? 0 : k === i ? 0.45 : 0.4}" stroke="${v ? ROUGE : "currentColor"}" stroke-width="${v || k === i ? 2 : 1.3}"${v ? ' stroke-dasharray="4 3"' : ""}/>${T(p[0], p[1] + 5, v ? "?" : E[k], { a: "middle", g: v || k === i ? 1 : 0, c: v ? ROUGE : "currentColor", t: v ? 15 : 12 })}`; }).join("") + `${T(175, 76, "la boucle", { a: "middle", t: 11 })}</svg>`; };
  const carnet = svgO(350, 112, "Le carnet d'essais. Version 1 : 5,2 mètres. Version 2 : 4,1 mètres, et la case à remplir.", 400) +
    `<rect x="14" y="6" width="322" height="100" rx="6" fill="var(--d-g, #c9d6e8)" fill-opacity=".22" stroke="currentColor" stroke-width="1.6"/><g fill="none" stroke="currentColor" stroke-width="1.6">${[0, 1, 2, 3, 4].map((k) => `<circle cx="14" cy="${20 + k * 18}" r="4"/>`).join("")}</g>
    ${T(180, 22, "mon carnet d'essais", { a: "middle", g: 1, t: 12 })}<g stroke="currentColor" stroke-width="1" stroke-opacity=".6"><path d="M30 30 H326 M30 48 H326 M30 74 H326 M106 30 V100 M182 30 V100" fill="none"/></g>
    ${T(68, 43, "version", { a: "middle", t: 10 })}${T(144, 43, "distance", { a: "middle", t: 10 })}${T(254, 43, "ce que j'écris", { a: "middle", t: 10 })}${T(68, 66, "V1", { a: "middle", g: 1 })}${T(144, 66, "5,2 m", { a: "middle", g: 1 })}${T(254, 66, "premier essai", { a: "middle" })}
    ${T(68, 92, "V2", { a: "middle", g: 1 })}${T(144, 92, "4,1 m", { a: "middle", g: 1 })}${T(254, 92, "moins loin : j'écris quoi ?", { a: "middle", c: ROUGE, g: 1 })}</svg>`;
  // un vol qui ne va pas : de travers (vu de dessus), penché (vu de face), en vagues (vu de côté)
  const dessus = (x, y, a, k = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" stroke="currentColor" stroke-linecap="round"><line x1="-22" y1="0" x2="22" y2="0" stroke-width="3"/><line x1="4" y1="-20" x2="4" y2="20" stroke-width="5"/><line x1="-19" y1="-8" x2="-19" y2="8" stroke-width="3.4"/></g>`;
  const volFaux = [
    svgO(330, 104, "Le vol vu de dessus : au lieu de suivre son axe, le planeur part sur le côté", 380) + `<line x1="16" y1="70" x2="306" y2="70" stroke="currentColor" stroke-dasharray="7 5"/>${T(308, 86, "l'axe du lancer", { t: 10, a: "end" })}${pointille("M20 70 Q150 72 268 24")}${dessus(60, 70, 0)}${dessus(224, 42, -23)}${T(20, 16, "vu de dessus", { t: 10 })}${T(284, 20, "?", { t: 18, c: ROUGE, g: 1 })}</svg>`,
    svgO(330, 104, "Le planeur vu de face : il penche sur le côté et y reste", 380) + `<line x1="60" y1="56" x2="230" y2="56" stroke="currentColor" stroke-dasharray="7 5"/><g transform="rotate(24 145 56)" stroke="currentColor" stroke-linecap="round"><line x1="68" y1="56" x2="222" y2="56" stroke-width="5"/><circle cx="145" cy="58" r="8" fill="var(--d-w, #fff)" stroke-width="2.4"/><line x1="145" y1="49" x2="145" y2="24" stroke-width="3"/></g><path d="M238 58 A94 94 0 0 1 231 92" fill="none" stroke="${ROUGE}" stroke-width="2"/>${T(246, 82, "il penche", { c: ROUGE, g: 1 })}${T(20, 16, "vu de face", { t: 10 })}</svg>`,
    svgO(330, 104, "Le vol vu de côté : le nez monte, descend, remonte, comme des vagues", 380) + `<line x1="10" y1="92" x2="320" y2="92" stroke="currentColor" stroke-width="1.5"/>${pointille("M14 56 Q44 14 76 42 T138 48 T202 56 T266 66 T312 84")}${silh(38, 38, 0.17, -30)}${silh(106, 54, 0.17, 22)}${silh(168, 38, 0.17, -20)}${silh(236, 70, 0.17, 24)}${T(320, 16, "vu de côté", { t: 10, a: "end" })}</svg>`];
  const volCalage = (trop) => svgO(330, 100, trop ? "Le vol vu de côté : le planeur monte en cloche, puis retombe" : "Le vol vu de côté : le planeur descend vite, le nez un peu bas", 380) + `<line x1="10" y1="86" x2="320" y2="86" stroke="currentColor" stroke-width="1.5"/>` +
    (trop ? `${pointille("M16 64 Q96 -18 172 28 Q214 54 214 84")}${silh(66, 30, 0.2, -30)}${silh(172, 30, 0.2, 24)}` : `${pointille("M16 26 Q90 32 170 84")}${silh(50, 28, 0.2, 10)}${silh(124, 56, 0.2, 24)}`) + `${T(320, 16, "vu de côté", { t: 10, a: "end" })}${T(320, 50, trop ? "il monte en cloche" : "il descend trop vite", { a: "end", g: 1 })}${T(320, 65, "que vérifies-tu ?", { a: "end", c: ROUGE, g: 1 })}</svg>`;
  const SEQ = "Projet planeur";

  /* ---------- Série 1 : pourquoi ça vole, pourquoi ça reste stable ---------- */
  SIP.definirModule({
    id: "2si-pl-vol", sequence: SEQ, niveaux: ["2SI"],
    titre: "Planeur 1 · Voler et rester stable",
    description: "Les forces sur le planeur, la finesse, le centre de gravité, le rôle de chaque pièce.",
    nbQuestions: 10,
    questions: [
      { fiche: "2si-pl-forces", gen: (r) => { const L = tirageForces(r), k = r.pick(["portance", "poids", "trainee"]); const autres = Object.keys(NOMS).filter((x) => x !== k);
        return Object.assign({ type: "qcm", enonce: `${forcesP(L)}Sur ce planeur en vol, que représente la flèche <b>${L[k]}</b> ?`, explication: EXPL[k] + forcesNoms }, coche([NOMS[k], NOMS[autres[0]], NOMS[autres[1]], "la force du lanceur"].map((x) => x[0].toUpperCase() + x.slice(1)), 0)); } },
      { fiche: "2si-pl-forces", gen: (r) => { const L = tirageForces(r), k = r.pick(["portance", "poids", "trainee"]); const autres = Object.keys(NOMS).filter((x) => x !== k);
        return Object.assign({ type: "qcm", enonce: `${forcesP(L)}Quelle flèche représente <b>${NOMS[k]}</b> ?`, explication: EXPL[k] + forcesNoms }, coche(["La flèche " + L[k], "La flèche " + L[autres[0]], "La flèche " + L[autres[1]], "Aucune des trois"], 0)); } },
      { type: "qcm", fiche: "2si-pl-forces", enonce: `${dessinLacher}Une fois le planeur lâché par la main, qu'est-ce qui le fait encore avancer ?`, choix: ["Sa vitesse de départ, qu'il perd peu à peu", "Un moteur", "La portance", "La main du lanceur, à distance"], bonne: 0, explication: "Après le lancer, plus rien ne pousse. Le planeur vit sur sa <b>vitesse de départ</b> et sur sa hauteur." },
      { fiche: "2si-pl-cg", gen: (r) => { const z = r.pick(["ar", "av", "ok"]); const cg = z === "ar" ? r.int(64, 84) : z === "av" ? r.int(8, 18) : r.int(38, 43);
        const rep = ["Lever le nez, ralentir, puis tomber", "Piquer du nez et toucher le sol très vite", "Voler à plat, et loin", "Faire demi-tour"]; const i = z === "ar" ? 0 : z === "av" ? 1 : 2;
        const ex = ["G est derrière l'aile : la queue est trop lourde, le nez se lève, le planeur ralentit puis <b>décroche</b>.", "G est tout à l'avant : le nez est trop lourd, le planeur <b>pique</b>.", "G est sous l'aile, vers son premier tiers : le planeur est <b>équilibré</b> et vole à plat."][i];
        return Object.assign({ type: "qcm", enonce: `${planeur(cg)}Le centre de gravité G de ce planeur est placé comme sur le dessin. Au lancer, il va…`, notion: NOTION_G, explication: ex + troisCas }, coche(rep, i)); } },
      { fiche: "2si-pl-cg", gen: (r) => { const cabre = r.pick([true, false]);
        const img = cabre ? traj("M8 44 Q46 4 82 14 Q98 20 94 34 L108 58", "Trajectoire qui monte, ralentit, puis retombe à pic") + planeur(r.int(66, 82)) : traj("M8 14 Q40 16 60 58", "Trajectoire qui plonge vers le sol") + planeur(r.int(9, 17));
        const rep = ["Ajouter un peu de masse dans le nez", "Enlever un peu de masse du nez", "Agrandir la dérive", "Le lancer plus fort"];
        return Object.assign({ type: "qcm", enonce: `${img}Ton planeur, lesté dans le nez, fait ce vol : ${cabre ? "il <b>lève le nez, ralentit, puis tombe</b>" : "il <b>pique</b> et touche le sol tout de suite"}. Quelle modification essaies-tu en premier ?`,
          notion: NOTION_G, explication: (cabre ? "Il cabre : G est trop en arrière. Un <b>peu</b> de lest en plus dans le nez (1 à 3 g) avance G. Trop de lest, et il piquerait : on ajoute par petites quantités." : "Il pique : G est trop en avant, il y a <b>trop</b> de lest dans le nez. On en enlève un peu, puis on relance.") + troisCas }, coche(rep, cabre ? 0 : 1)); } },
      { fiche: "2si-pl-cg", gen: (r) => { const a = r.pick([80, 85, 90, 95]), c = r.pick([40, 45, 50]), p = r.pick([20, 30, 40, 50, 60]); const d = a + c * p / 100;
        return { notion: NOTION_CORDE, enonce: `${equilibre(a, c, d)}Ce planeur tient en équilibre sur un doigt : son centre de gravité est juste au-dessus du doigt. <b>À quel pourcentage de la corde de l'aile se trouve-t-il ?</b><br><b>1.</b> Trouve le «&nbsp;?&nbsp;» du dessin : (du nez au doigt) − (du nez à l'aile).<br><b>2.</b> Puis calcule ${F("le «&nbsp;?&nbsp;», en mm", "la corde, en mm")} × 100.`, reponse: p, unite: "%", tolerance: 4,
          aide: `Le pourcentage se compte depuis le <b>début de l'aile</b>, pas depuis le nez. Commence par ${N(d)} − ${a}, puis divise par la corde (${c}).`,
          explication: `Du début de l'aile au doigt : ${N(d)} − ${a} = <b>${N(d - a)} mm</b> (le «&nbsp;?&nbsp;» du dessin). ${F(N(d - a), c)} × 100 = <b>${p} %</b> de la corde.${cordeG(p)}` }; } },
      { fiche: "2si-pl-cg", gen: (r) => { const a = r.pick([80, 85, 90, 95]), c = r.pick([40, 50]), p = r.pick([10, 30, 60, 70]); const d = a + c * p / 100; const i = p < 25 ? 1 : p > 40 ? 2 : 0;
        return Object.assign({ type: "qcm", notion: NOTION_CORDE, enonce: `${equilibre(a, c, d)}Ce planeur tient en équilibre sur un doigt : son centre de gravité est juste au-dessus du doigt. On le veut entre <b>25 % et 40 %</b> de la corde de l'aile.<br>Calcule d'abord le «&nbsp;?&nbsp;» du dessin, (du nez au doigt) − (du nez à l'aile), puis ${F("le «&nbsp;?&nbsp;», en mm", "la corde, en mm")} × 100. Ce planeur est…`,
          explication: `Du début de l'aile au doigt : ${N(d)} − ${a} = ${N(d - a)} mm. ${F(N(d - a), c)} × 100 = <b>${p} %</b> de la corde. ${["C'est dans la zone visée.", "C'est moins de 25 % : G est trop en avant, le planeur va piquer.", "C'est plus de 40 % : G est trop en arrière, le planeur va cabrer."][i]}${cordeG(p)}` }, coche(["Bien équilibré", "Trop lourd du nez : il va piquer", "Trop lourd de la queue : il va cabrer", "Impossible à dire"], i)); } },
      { fiche: "2si-pl-cg", gen: (r) => { const d = r.int(90, 118), L = r.pick([190, 200, 210]);
        return { type: "qcm", enonce: `${surRegle(L, d)}Ce planeur de <b>${L} mm</b> de long tient en équilibre sur une règle placée à <b>${d} mm</b> du nez. Où est son centre de gravité ?`, choix: [`À ${d} mm du nez, juste au-dessus de la règle`, `Au milieu du fuselage, à ${L / 2} mm du nez`, "Au bout du nez", "On ne peut pas le savoir sans le peser"], bonne: 0, explication: `Quand le planeur tient <b>en équilibre</b> sur un appui, son centre de gravité est juste au-dessus de cet appui : à <b>${d} mm</b> du nez. Ce n'est pas forcément le milieu.` }; } },
      { fiche: "2si-pl-pieces", gen: (r) => { const P = [["l'aile", "À créer la portance, qui tient le planeur en l'air"], ["le stabilisateur (la petite aile à l'arrière)", "À empêcher le nez de monter ou descendre tout seul"], ["la dérive (la partie verticale à l'arrière)", "À garder le planeur dans l'axe, sans partir à gauche ou à droite"], ["le fuselage", "À relier les pièces et à porter le lest du nez"]]; const i = r.int(0, 3);
        return Object.assign({ type: "qcm", enonce: `${planeurNoms}À quoi sert <b>${P[i][0]}</b> ?`, explication: `${P[i][0][0].toUpperCase() + P[i][0].slice(1)} sert ${P[i][1][0].toLowerCase() + P[i][1].slice(1)}.` }, coche(P.map((x) => x[1]), i)); } },
      { fiche: "2si-pl-pieces", gen: (r) => { const P = [["L'aile", "crée presque toute la portance"], ["Le stabilisateur", "empêche le nez de monter ou descendre tout seul"], ["La dérive", "garde le planeur dans l'axe gauche-droite"], ["Le fuselage", "relie les pièces et porte le lest"]]; const i = r.int(0, 3);
        return Object.assign({ type: "qcm", enonce: `${planeurNoms}Quelle pièce <b>${P[i][1]}</b> ?`, explication: `C'est <b>${P[i][0].toLowerCase()}</b>.` }, coche(P.map((x) => x[0]), i)); } },
      { fiche: "2si-pl-forces", gen: (r) => { const h = r.pick([1, 1.5, 2]), f = r.pick([4, 5, 6, 8]); const d = h * f;
        return { notion: NOTION_FINESSE, enonce: `${glisse(N(h) + " m", N(d) + " m")}Ce planeur est lâché à <b>${N(h)} m</b> de haut et se pose <b>${N(d)} m</b> plus loin. Calcule sa <b>finesse</b> : ${F("distance parcourue", "hauteur perdue")}.`, reponse: f, unite: "", absolu: 0.05, explication: `Finesse = ${F(N(d), N(h))} = <b>${f}</b>. Il avance de ${f} m pour 1 m de descente.` }; } },
      { fiche: "2si-pl-forces", gen: (r) => { const f = r.pick([4, 5, 6, 7]), h = r.pick([1, 1.2, 1.5, 2]);
        return { notion: NOTION_FINESSE, enonce: `${glisse(N(h) + " m", "?", f)}Ce planeur a une finesse de <b>${f}</b>. Lâché à <b>${N(h)} m</b> de haut, quelle distance parcourt-il avant de toucher le sol ? Distance = finesse × hauteur de départ.`, reponse: f * h, unite: "m", tolerance: 2,
          aide: `Finesse ${f} : il avance de ${f} m chaque fois qu'il descend de 1 m. Ici, il descend de ${N(h)} m : ${f} × ${N(h)}.`, explication: `Distance = finesse × hauteur = ${f} × ${N(h)} = <b>${N(f * h)} m</b>.` }; } },
      { fiche: "2si-pl-forces", gen: (r) => { const f = r.pick([4, 5, 6, 8]), h = r.pick([1, 1.5, 2]); const d = f * h;
        return { notion: NOTION_FINESSE, enonce: `${glisse("?", N(d) + " m", f)}Ce planeur a une finesse de <b>${f}</b>. Il s'est posé à <b>${N(d)} m</b>. De quelle hauteur a-t-il été lâché ? ${F("distance", "finesse")}`, reponse: h, unite: "m", tolerance: 2, explication: `Hauteur = ${F(N(d), f)} = <b>${N(h)} m</b>.` }; } },
      { fiche: "2si-pl-pieces", gen: (r) => { const b = r.pick([160, 180, 200, 210]), c = r.pick([40, 45, 50]); const S = b * c / 100;
        return { notion: NOTION_SURFACE, enonce: `${aile(b, c)}Calcule la <b>surface</b> de cette aile rectangulaire, en cm².<br><b>1.</b> Mets les deux longueurs en cm (10 mm = 1 cm).<br><b>2.</b> Surface = envergure × corde.`, reponse: S, unite: "cm²", tolerance: 2,
          aide: `La surface est demandée en cm² : mets d'abord les longueurs en cm. ${b} mm = ${N(b / 10)} cm et ${c} mm = ${N(c / 10)} cm.`, explication: `Surface = envergure × corde = ${N(b / 10)} cm × ${N(c / 10)} cm = <b>${N(S)} cm²</b>.` }; } }
    ],
    fiches: [
      { id: "2si-pl-forces", titre: "Les forces sur un planeur",
        recto: "Quelles sont les 3 forces sur un planeur en vol, et qu'est-ce que la finesse ?",
        verso: `${forces}<ul><li><b>① Portance</b> : l'air pousse l'aile vers le haut</li><li><b>② Poids</b> : vers le bas, appliqué au centre de gravité G</li><li><b>③ Traînée</b> : l'air freine, vers l'arrière</li></ul><div class="formule">finesse = ${F("distance parcourue", "hauteur perdue")}</div>${dessinFinesse}<p class="astuce">Pas de moteur : le planeur n'a que sa vitesse de départ et sa hauteur.</p>`,
        quiz: [{ enonce: "La force qui tient le planeur en l'air est…", choix: ["La portance", "La traînée", "Le poids"], bonne: 0 }, { enonce: "Un planeur avance de 10 m en descendant de 2 m. Sa finesse vaut…", choix: ["5", "20", "0,2"], bonne: 0 }] },
      { id: "2si-pl-cg", titre: "Le centre de gravité",
        recto: "Où doit être le centre de gravité G d'un planeur, et que se passe-t-il s'il est mal placé ?",
        verso: `${planeur(40)}<p>G doit être <b>sous l'aile, vers le premier tiers</b> de sa largeur (côté nez).</p><ul><li>G trop en <b>arrière</b> → le nez se lève, le planeur <b>décroche</b></li><li>G trop en <b>avant</b> → le planeur <b>pique</b></li></ul><p class="astuce">Pour trouver G : pose le planeur en équilibre sur un doigt. Le lest du nez se dose : pas assez, il cabre ; trop, il pique.</p>`,
        quiz: [{ enonce: "Le planeur pique du nez. Le centre de gravité est…", choix: ["Trop en avant", "Trop en arrière", "Bien placé"], bonne: 0 }, { enonce: "Pour avancer le centre de gravité, on…", choix: ["Alourdit le nez", "Alourdit la queue", "Agrandit l'aile"], bonne: 0 }] },
      { id: "2si-pl-pieces", titre: "À quoi sert chaque pièce",
        recto: "Aile, stabilisateur, dérive, fuselage : à quoi sert chacun ?",
        verso: `${planeurNoms}<ul><li><b>Aile</b> : crée la portance</li><li><b>Stabilisateur</b> : empêche le nez de monter ou descendre tout seul</li><li><b>Dérive</b> : garde le planeur dans l'axe</li><li><b>Fuselage</b> : relie tout, porte le lest du nez</li></ul><div class="formule">surface de l'aile = envergure × corde</div>`,
        quiz: [{ enonce: "La pièce qui garde le planeur dans l'axe gauche-droite est…", choix: ["La dérive", "L'aile", "Le nez"], bonne: 0 }, { enonce: "Surface d'une aile de 20 cm × 5 cm :", choix: ["100 cm²", "25 cm²", "50 cm²"], bonne: 0 }] }
    ]
  });

  /* ---------- Série 2 : dessiner dans Onshape, imprimer ---------- */
  const esquisse = `<svg viewBox="0 0 320 120" style="max-width:340px;width:100%;display:block;margin:8px 0" role="img" aria-label="A : un rectangle avec ses dimensions. B : le volume obtenu">
    <rect x="20" y="40" width="110" height="44" fill="none" stroke="currentColor" stroke-width="2"/>
    <text x="75" y="104" font-size="12" fill="currentColor" text-anchor="middle">50</text><text x="8" y="66" font-size="12" fill="currentColor" text-anchor="middle">20</text>
    <text x="75" y="24" font-size="12" fill="currentColor" text-anchor="middle">A</text>
    <path d="M150 62 h30 m-8 -6 l8 6 -8 6" fill="none" stroke="currentColor" stroke-width="2"/>
    <g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M200 52 h90 v44 h-90 z M200 52 l16 -16 h90 l-16 16 M290 96 l16 -16 v-44"/></g>
    <text x="252" y="24" font-size="12" fill="currentColor" text-anchor="middle">B</text></svg>`;
  const pose = `<svg viewBox="0 0 320 110" style="max-width:340px;width:100%;display:block;margin:8px 0" role="img" aria-label="Deux façons de poser une aile sur le plateau">
    <g stroke="currentColor" stroke-width="2" fill="none"><line x1="10" y1="92" x2="150" y2="92"/><line x1="170" y1="92" x2="310" y2="92"/><rect x="25" y="86" width="110" height="6"/><rect x="237" y="22" width="6" height="70"/></g>
    <text x="80" y="108" font-size="12" fill="currentColor" text-anchor="middle">A : à plat</text><text x="240" y="108" font-size="12" fill="currentColor" text-anchor="middle">B : debout</text></svg>`;
  SIP.definirModule({
    id: "2si-pl-onshape", sequence: SEQ, niveaux: ["2SI"],
    titre: "Planeur 2 · Dessiner et imprimer",
    description: "Esquisse, cote, extrusion dans l'atelier 3D ; préparer une pièce pour l'imprimante 3D.",
    nbQuestions: 10,
    questions: [
      { fiche: "2si-pl-esquisse", gen: (r) => { const L = r.pick([40, 50, 60, 70, 80]), h = r.pick([15, 20, 25, 30]); const m = r.int(0, 2);
        const Q = [[`Dans l'atelier 3D, le dessin plat <b>A</b> (un contour fermé avec ses dimensions) s'appelle…`, ["Une esquisse", "Une extrusion", "Un assemblage", "Un fichier STL"], "On commence toujours par une <b>esquisse</b> : un dessin plat, tracé sur un plan."],
          [`Quel outil transforme le dessin plat <b>A</b> en volume <b>B</b> ?`, ["Extruder", "Coter", "Esquisse", "Exporter"], "<b>Extruder</b> donne une épaisseur à l'esquisse : le contour plat devient un volume."],
          [`Les nombres <b>${L}</b> et <b>${h}</b> écrits sur l'esquisse A sont…`, ["Des dimensions en millimètres", "Des numéros de pièces", "Des épaisseurs d'impression", "Des masses en grammes"], "Ce sont des cotes. Une <b>cote</b> impose une dimension. Changer la cote change la pièce."]][m];
        return { type: "qcm", enonce: esquisseP(L, h) + Q[0], choix: Q[1], bonne: 0, explication: Q[2] }; } },
      { fiche: "2si-pl-esquisse", gen: (r) => { const L = r.pick([40, 50, 60, 70, 80]), h = r.pick([15, 20, 25, 30]);
        return { enonce: `${esquisseP(L, h)}Calcule la surface de l'esquisse <b>A</b>, en mm². Les cotes sont en mm.`, reponse: L * h, unite: "mm²", tolerance: 1, explication: `${L} × ${h} = <b>${L * h} mm²</b>.` }; } },
      { fiche: "2si-pl-esquisse", gen: (r) => { const L = r.pick([40, 50, 60, 80]), h = r.pick([15, 20, 25]), e = r.pick([2, 4, 5]); const V = L * h * e / 1000;
        return { enonce: `${esquisseP(L, h, e)}L'esquisse <b>A</b> est extrudée de <b>${e} mm</b> pour donner la pièce <b>B</b>. Calcule le volume de B, en cm³. Les cotes sont en mm.<br><b>1.</b> Volume en mm³ = longueur × largeur × épaisseur.<br><b>2.</b> Divise par 1 000 pour l'avoir en cm³ (1 cm³ = 1 000 mm³).`, reponse: V, unite: "cm³", tolerance: 2,
          aide: `Multiplie les trois cotes : ${L} × ${h} × ${e}, cela donne des mm³. Puis divise par 1 000 pour passer en cm³.`, explication: `${L} × ${h} × ${e} = ${L * h * e} mm³ = <b>${N(V, 3)} cm³</b>.` }; } },
      { fiche: "2si-pl-esquisse", gen: (r) => { const noir = r.pick([true, false]);
        return { type: "qcm", enonce: `${esquisseCouleur(noir)}Dans l'atelier 3D, comme dans les logiciels professionnels, tous les traits de ton esquisse sont <b>${noir ? "noirs" : "bleus"}</b>. Qu'est-ce que cela veut dire ?`, choix: noir ? ["Elle est entièrement cotée", "Il manque encore des cotes", "Elle contient une erreur", "Elle est déjà imprimée"] : ["Il manque encore des cotes", "Elle est entièrement cotée", "Elle contient une erreur", "Elle est déjà extrudée"], bonne: 0, explication: "Traits <b>bleus</b> = encore libres : il manque des cotes, l'esquisse peut se déformer. Traits <b>noirs</b> = l'esquisse est complètement définie." }; } },
      { type: "qcm", fiche: "2si-pl-esquisse", enonce: contours + "Pour obtenir une pièce pleine en extrudant une esquisse, son contour doit être…", choix: ["Fermé", "Ouvert", "En pointillés", "Plus grand que 100 mm"], bonne: 0, explication: "Un contour <b>fermé</b> délimite une surface ; un contour ouvert ne donne pas de volume." },
      { type: "qcm", fiche: "2si-pl-impression", enonce: versImprimante + "Quel type de fichier envoie-t-on vers le logiciel de l'imprimante 3D ?", choix: ["Un fichier STL", "Un fichier Word", "Une photo", "Une esquisse"], bonne: 0, explication: "On <b>exporte</b> la pièce en <b>STL</b> (unité : millimètre), puis le trancheur prépare les couches." },
      { fiche: "2si-pl-impression", gen: (r) => { const P = r.pick([["Une aile fine", "0,8"], ["Un stabilisateur", "0,6"], ["Une aile très fine", "0,6"], ["Une plaque", "1"]]);
        return { type: "qcm", enonce: `${pose.replace("</svg>", T(80, 74, "épaisseur : " + P[1] + " mm", { t: 10.5, a: "middle" }) + "</svg>")}${P[0]} de <b>${P[1]} mm</b> d'épaisseur. Quelle position sur le plateau ?`, choix: ["A, à plat : c'est le plus sûr et le plus rapide", "B, debout : pour qu'elle sèche plus vite", "Peu importe", "Aucune, c'est impossible à imprimer"], bonne: 0, explication: "<b>À plat</b>, toute la surface colle au plateau : rien ne peut bouger. Debout, la lame ne tient que par sa tranche et risque de se décoller en cours d'impression." }; } },
      { fiche: "2si-pl-impression", gen: (r) => { const bon = r.pick([0.4, 0.6, 0.8, 1, 1.2]); const faux = r.melange([0.3, 0.5, 0.7, 0.9, 1.1, 0.75, 0.45]).slice(0, 3);
        return { type: "qcm", notion: NOTION_COUCHES, enonce: empile + "L'imprimante dépose des couches de <b>0,2 mm</b>. Laquelle de ces épaisseurs peut-elle fabriquer exactement ?", choix: [N(bon) + " mm"].concat(faux.map((x) => N(x) + " mm")), bonne: 0, explication: `${N(bon)} mm = ${Math.round(bon / 0.2)} couches de 0,2 mm. Les autres valeurs ne tombent pas sur un nombre entier de couches.` }; } },
      { fiche: "2si-pl-impression", gen: (r) => { const env = r.pick([180, 190, 200, 210, 220, 230]), lon = r.pick([180, 190, 200, 210, 220, 230]); const i = env <= 210 && lon <= 210 ? 0 : env > 210 && lon > 210 ? 3 : env > 210 ? 1 : 2;
        return Object.assign({ type: "qcm", enonce: `${surPlateau(env, lon)}Cahier des charges : envergure et longueur de <b>210 mm maximum</b>, la taille du plateau. Ton planeur : aile de <b>${env} mm</b> d'envergure, fuselage de <b>${lon} mm</b> de long. Est-il conforme ?`, explication: `Envergure ${env} mm : ${env <= 210 ? "conforme" : "trop grande"}. Longueur ${lon} mm : ${lon <= 210 ? "conforme" : "trop grande"}. Une pièce plus grande que le plateau ne peut pas être imprimée d'un seul morceau.` }, coche(["Oui, les deux dimensions sont bonnes", "Non : l'aile est trop grande", "Non : le fuselage est trop long", "Non : l'aile et le fuselage sont trop grands"], i)); } },
      { fiche: "2si-pl-impression", gen: (r) => { const n = r.pick([3, 4, 5, 6, 8, 10]); const e = n * 0.2;
        return { notion: NOTION_COUCHES, enonce: `${pieceCouches(e)}Une pièce a une épaisseur de <b>${N(e)} mm</b>. L'imprimante dépose des couches de <b>0,2 mm</b>. Combien de couches faut-il ? ${F("épaisseur de la pièce", "épaisseur d'une couche")}`, reponse: n, unite: "couches", absolu: 0.01, explication: `${F(N(e) + " mm", "0,2 mm")} = <b>${n} couches</b>.` }; } },
      { fiche: "2si-pl-impression", gen: (r) => { const b = r.pick([180, 200, 210]), c = r.pick([40, 50]), e = r.pick([0.6, 0.8, 1]); const V = b * c * e / 1000; const m = V * 1.24;
        return { notion: NOTION_PLA, enonce: `${aile(b, c, "volume : " + N(V, 3) + " cm³")}L'atelier 3D donne le volume de cette aile : <b>${N(V, 3)} cm³</b>. Le PLA pèse <b>1,24 g par cm³</b>. Calcule la masse de l'aile : volume × 1,24.`, reponse: m, unite: "g", tolerance: 3,
          aide: `Multiplie le volume de l'aile (${N(V, 3)} cm³) par 1,24. L'envergure et la corde ne servent pas ici : le volume est déjà donné.`, explication: `Masse = volume × masse volumique = ${N(V, 3)} × 1,24 = <b>${N(m, 3)} g</b>.` }; } },
      { fiche: "2si-pl-impression", gen: (r) => { const vf = r.pas(9, 12, 0.5), va = r.pas(5, 8, 0.5), vs = r.pick([1, 1.5]); const m = (vf + va + vs) * 1.24;
        return { notion: NOTION_PLA, enonce: `${cases([["fuselage", N(vf) + " cm³"], ["aile", N(va) + " cm³"], ["stabilisateur", N(vs) + " cm³"]], "", `Les volumes donnés par l'atelier 3D : fuselage ${N(vf)} centimètres cubes, aile ${N(va)}, stabilisateur ${N(vs)}`)}L'atelier 3D donne le volume de chaque pièce. Le PLA pèse <b>1,24 g par cm³</b>. Calcule la masse du planeur, sans lest.<br><b>1.</b> Additionne les trois volumes.<br><b>2.</b> Multiplie par 1,24.`, reponse: m, unite: "g", tolerance: 2,
          aide: `Additionne d'abord les trois volumes : ${N(vf)} + ${N(va)} + ${N(vs)}. Puis multiplie le total par 1,24.`, explication: `Volume total : ${N(vf)} + ${N(va)} + ${N(vs)} = ${N(vf + va + vs)} cm³. Masse = ${N(vf + va + vs)} × 1,24 = <b>${N(m, 3)} g</b>.` }; } },
      { fiche: "2si-pl-impression", gen: (r) => { const max = 30, a = r.pick([7, 9, 10, 12]), f = r.pick([11, 13, 15, 17, 21]), s = r.pick([1, 2]), l = r.pick([0, 2, 3]); const t = a + f + s + l; const ok = t <= max;
        return { type: "qcm", enonce: `${cases([["aile", a + " g"], ["fuselage", f + " g"], ["stabilisateur", s + " g"], ["lest", l + " g"]], "à ne pas dépasser : " + max + " g, lest compris", `Les masses du planeur : aile ${a} grammes, fuselage ${f}, stabilisateur ${s}, lest ${l}. À ne pas dépasser : ${max} grammes`)}Cahier des charges : masse maximale <b>${max} g</b>, lest compris. Additionne les quatre masses de ton planeur. Est-il conforme ?`, choix: [ok ? `Oui : ${t} g, c'est sous la limite` : `Non : ${t} g, c'est trop lourd`, ok ? `Non : ${t} g, c'est trop lourd` : `Oui : ${t} g, c'est sous la limite`, `Oui : ${t - l - s} g`], bonne: 0, explication: `${a} + ${f} + ${s} + ${l} = <b>${t} g</b>, ${ok ? "inférieur ou égal" : "supérieur"} à ${max} g.` }; } }
    ],
    fiches: [
      { id: "2si-pl-esquisse", titre: "Atelier 3D : esquisse puis extrusion",
        recto: "Quelles sont les étapes pour créer une pièce dans l'atelier 3D ?",
        verso: `${esquisse}<ol><li>Choisir un <b>plan</b> et créer une <b>esquisse</b></li><li>Tracer un contour <b>fermé</b></li><li>Mettre les <b>cotes</b> : les traits passent du bleu au noir</li><li><b>Extruder</b> : donner l'épaisseur</li></ol><p class="astuce">Une pièce se modifie en changeant ses cotes, pas en la redessinant.</p>`,
        quiz: [{ enonce: "L'outil qui donne une épaisseur à une esquisse est…", choix: ["Extruder", "Coter", "Exporter"], bonne: 0 }, { enonce: "Une esquisse aux traits bleus est…", choix: ["Pas encore entièrement cotée", "Terminée", "Fausse"], bonne: 0 }] },
      { id: "2si-pl-impression", titre: "Préparer une pièce pour l'impression 3D",
        recto: "Que faut-il vérifier avant d'envoyer une pièce à l'imprimante 3D ?",
        verso: `${pose}<ul><li>Une <b>grande face plate</b> posée sur le plateau (position A)</li><li>Une épaisseur qui est un <b>multiple de 0,2 mm</b></li><li>Rien dans le vide : pas de <b>support</b> à ajouter</li><li>Export en <b>STL</b>, en millimètres</li></ul><div class="formule">masse = volume × 1,24 g/cm³ (PLA)</div>`,
        quiz: [{ enonce: "Une aile fine s'imprime…", choix: ["À plat sur le plateau", "Debout", "En biais"], bonne: 0 }, { enonce: "Avec des couches de 0,2 mm, 1 mm d'épaisseur = …", choix: ["5 couches", "2 couches", "10 couches"], bonne: 0 }] }
    ]
  });

  /* ---------- Série 3 : essayer, mesurer, comparer ---------- */
  SIP.definirModule({
    id: "2si-pl-essais", sequence: SEQ, niveaux: ["2SI"],
    titre: "Planeur 3 · Essayer, mesurer, améliorer",
    description: "Moyenne de plusieurs lancers, écart entre deux versions, une seule modification à la fois ; la forme de l'aile (allongement, charge alaire, calage) et la stabilité.",
    nbQuestions: 10,
    questions: [
      { type: "qcm", fiche: "2si-pl-mesure", enonce: `${tirs([4.4, 5.3, 4.8])}Pourquoi fait-on <b>3 lancers</b> avec le même planeur au lieu d'un seul ?`, choix: ["Parce que la moyenne de trois lancers est plus fiable", "Parce que le lanceur doit d'abord s'échauffer un peu", "Pour garder le meilleur et oublier les deux autres", "Parce que le règlement le demande, sans raison"], bonne: 0, explication: "Un seul lancer peut être un coup de chance (ou de malchance). La <b>moyenne</b> de 3 lancers représente mieux le planeur." },
      { type: "qcm", fiche: "2si-pl-mesure", enonce: memeDepart + "Pour comparer deux planeurs de façon juste, que faut-il garder identique ?", choix: ["Le lanceur et son geste", "La couleur du plastique", "Le nom de l'équipe", "L'heure du lancer"], bonne: 0, explication: "Même <b>lanceur</b>, même <b>geste</b>, même ligne de départ : la seule chose qui change, c'est le planeur." },
      { fiche: "2si-pl-demarche", gen: (r) => { const P = r.melange(["l'aile", "le nez", "la dérive", "le stabilisateur", "le lest"]); const seul = r.pick([true, false]); const mieux = r.pick([true, false]);
        return seul ? { type: "qcm", enonce: `${deuxVersions([P[0]], mieux)}Entre la version 1 et la version 2, tu changes <b>seulement ${P[0]}</b>. La version 2 vole ${mieux ? "mieux" : "moins bien"}. Que peux-tu conclure ?`, choix: [`C'est ${P[0]} qui a ${mieux ? "amélioré" : "dégradé"} le vol`, `C'est ${P[1]} qui a changé le vol`, "Rien : il aurait fallu tout changer", "C'est un hasard, on ne peut jamais rien conclure"], bonne: 0, explication: `Une seule chose a changé : la différence de vol vient donc de <b>${P[0]}</b>. C'est pour cela qu'on ne change qu'une chose à la fois.` }
          : { type: "qcm", enonce: `${deuxVersions(P.slice(0, 3), mieux)}Entre la version 1 et la version 2, tu changes ${P[0]}, ${P[1]} <b>et</b> ${P[2]}. La version 2 vole ${mieux ? "mieux" : "moins bien"}. Que peux-tu conclure ?`, choix: ["Rien : on ne sait pas laquelle a joué", `C'est ${P[0]} qui a ${mieux ? "amélioré" : "dégradé"} le vol`, `C'est ${P[2]} qui a ${mieux ? "amélioré" : "dégradé"} le vol`, `Les trois modifications étaient ${mieux ? "bonnes" : "mauvaises"}`], bonne: 0, explication: "Trois choses ont changé en même temps : on ne sait pas laquelle a amélioré ou dégradé le vol. On change <b>une seule chose à la fois</b>." }; } },
      { fiche: "2si-pl-demarche", gen: (r) => { const E = ["concevoir", "fabriquer", "essayer", "analyser", "améliorer"]; const i = r.int(0, 3); const autres = r.melange(E.filter((x, k) => k !== i + 1 && k !== i)).slice(0, 3);
        return { type: "qcm", enonce: `${boucle(i)}Un concepteur travaille en boucle : concevoir, fabriquer, essayer, analyser, améliorer. Quelle étape vient juste après « <b>${E[i]}</b> » ?`, choix: [E[i + 1]].concat(autres).map((x) => x[0].toUpperCase() + x.slice(1)), bonne: 0, explication: "CONCEVOIR → FABRIQUER → ESSAYER → ANALYSER → AMÉLIORER, puis on recommence : c'est une <b>boucle</b>." }; } },
      { type: "qcm", fiche: "2si-pl-demarche", enonce: carnet + "Ta version 2 vole <b>moins loin</b> que la version 1. Que fais-tu dans ton carnet d'essais ?", choix: ["Je note le résultat et j'explique pourquoi", "Je n'écris rien, puisque l'essai est raté", "J'efface la version 1 de mon carnet", "Je corrige les distances pour que ce soit mieux"], bonne: 0, explication: "Un essai qui échoue apprend autant qu'un essai réussi, à condition de <b>noter et expliquer</b>." },
      { fiche: "2si-pl-mesure", gen: (r) => { const a = r.pas(3, 8, 0.1), b = +(a + r.pas(-0.6, 0.6, 0.1)).toFixed(1), c = +(a + r.pas(-0.6, 0.6, 0.1)).toFixed(1); const m = (a + b + c) / 3;
        return { enonce: `${tirs([a, b, c])}Voici les trois lancers du même planeur : <b>${N(a)} m</b>, <b>${N(b)} m</b> et <b>${N(c)} m</b>. Calcule la distance moyenne : ${F("somme des trois distances", "3")}.`, reponse: m, unite: "m", tolerance: 1.5,
          aide: `Additionne les trois distances (${N(a)} + ${N(b)} + ${N(c)}), puis divise par 3.`, explication: `${F(`${N(a)} + ${N(b)} + ${N(c)}`, "3")} = <b>${N(m, 3)} m</b>.` }; } },
      { fiche: "2si-pl-mesure", gen: (r) => { const v1 = r.pas(3, 6, 0.5), g = r.pick([10, 20, 25, 30, 40, 50]); const v2 = +(v1 * (1 + g / 100)).toFixed(2);
        return { notion: NOTION_ECART, enonce: `${barres2(v1, v2)}Version 1 : <b>${N(v1)} m</b> en moyenne. Version 2 : <b>${N(v2)} m</b>. Calcule l'écart relatif entre les deux, en %.<br><b>1.</b> Le gain : V2 − V1.<br><b>2.</b> ${F("le gain", "V1")} × 100.`, reponse: g, unite: "%", tolerance: 3,
          aide: `Le gain : ${N(v2)} − ${N(v1)}. Divise-le par V1 (${N(v1)}), puis multiplie par 100.`, explication: `${F(`| ${N(v2)} − ${N(v1)} |`, N(v1))} × 100 = <b>${g} %</b>.` }; } },
      { fiche: "2si-pl-mesure", gen: (r) => { const d = r.pas(4, 9, 0.5), t = r.pick([1, 1.25, 1.5, 2]);
        return { enonce: `${trajet(d, t)}Ce planeur parcourt <b>${N(d)} m</b> en <b>${N(t)} s</b>. Calcule sa vitesse moyenne : ${F("distance", "durée")}.`, reponse: d / t, unite: "m/s", tolerance: 2, explication: `${F(N(d) + " m", N(t) + " s")} = <b>${N(d / t, 3)} m/s</b>.` }; } },
      { fiche: "2si-pl-mesure", gen: (r) => { const L = r.melange([r.pas(3, 4.5, 0.1), r.pas(4.6, 5.9, 0.1), r.pas(6, 7.5, 0.1)]); const e = Math.max(...L) - Math.min(...L);
        return { enonce: `${tirs(L)}Trois lancers : <b>${L.map((x) => N(x)).join(" m, ")} m</b>. Calcule l'étendue : plus grande distance − plus petite distance.`, reponse: e, unite: "m", tolerance: 2, explication: `${N(Math.max(...L))} − ${N(Math.min(...L))} = <b>${N(e, 3)} m</b>. Une grande étendue montre des lancers peu réguliers.` }; } },
      { fiche: "2si-pl-mesure", gen: (r) => { const tri = (b) => [0, 1, 2].map(() => +(b + r.pas(-0.5, 0.5, 0.1)).toFixed(1)); let A, B, ma, mb; do { A = tri(r.pas(3.5, 6.5, 0.5)); B = tri(r.pas(3.5, 6.5, 0.5)); ma = (A[0] + A[1] + A[2]) / 3; mb = (B[0] + B[1] + B[2]) / 3; } while (Math.abs(ma - mb) < 0.4);
        const g = ma > mb ? 1 : 2; const long = Math.max(...A) >= Math.max(...B) ? 1 : 2;
        return { type: "qcm", enonce: `${tirs(A, B)}Lancers de la version 1 : <b>${A.map((x) => N(x)).join(" m, ")} m</b>. Lancers de la version 2 : <b>${B.map((x) => N(x)).join(" m, ")} m</b>. Quelle version a la meilleure moyenne ?`, choix: [`La version ${g} : ${N(Math.max(ma, mb), 3)} m de moyenne`, `La version ${3 - g} : ${N(Math.min(ma, mb), 3)} m de moyenne`, "Elles sont à égalité", "On ne peut pas le savoir avec 3 lancers"], bonne: 0, explication: `Version 1 : ${F(A.map((x) => N(x)).join(" + "), "3")} = ${N(ma, 3)} m. Version 2 : ${F(B.map((x) => N(x)).join(" + "), "3")} = ${N(mb, 3)} m. La meilleure moyenne est celle de la <b>version ${g}</b>.` }; } },
      { fiche: "2si-pl-demarche", gen: (r) => { const m1 = r.pas(4, 6, 0.1), et = r.pick([0.8, 1, 1.2]), d = r.pick([0.2, 0.3, 2, 2.5]); const m2 = +(m1 + d).toFixed(1); const net = d > et;
        return { type: "qcm", enonce: `${gainVariation(m1, m2, et)}Version 1 : moyenne <b>${N(m1)} m</b>. Version 2 : moyenne <b>${N(m2)} m</b>. D'un lancer à l'autre, le même planeur varie d'environ <b>${N(et)} m</b>. La version 2 est-elle vraiment meilleure ? Compare le gain (V2 − V1) à cette variation.`, choix: [net ? "Oui : le gain est plus grand que la variation entre deux lancers" : "On ne peut pas l'affirmer : le gain est plus petit que la variation entre deux lancers", net ? "On ne peut pas l'affirmer : le gain est plus petit que la variation entre deux lancers" : "Oui : le gain est plus grand que la variation entre deux lancers", "Non, la version 1 est meilleure"], bonne: 0, explication: `Gain : ${N(d)} m. Variation normale : ${N(et)} m. ${net ? "Le gain dépasse la variation : l'amélioration est <b>réelle</b>." : "Le gain est noyé dans la variation : il faut <b>d'autres lancers</b> pour conclure."}${nuages(m1, m2, et)}<p class="discret">Chaque bande montre où tombent les lancers d'une version. ${net ? "Les bandes ne se chevauchent pas : la différence est sûre." : "Les bandes se chevauchent : un lancer de V1 peut aller plus loin qu'un lancer de V2."}</p>` }; } },
      { fiche: "2si-pl-aile", gen: (r) => { const m = r.pick([18, 20, 24, 27, 30]), b = r.pick([160, 200]), c = r.pick([40, 50]); const S = b * c / 100;
        return { notion: NOTION_CHARGE, enonce: `${aile(b, c, "le planeur pèse " + m + " g")}Le planeur qui porte cette aile pèse <b>${m} g</b>. Calcule sa <b>charge alaire</b>, en g/cm².<br><b>1.</b> La surface de l'aile, en cm² : envergure × corde, les deux en cm (10 mm = 1 cm).<br><b>2.</b> ${F("masse", "surface de l'aile")}.`, reponse: m / S, unite: "g/cm²", tolerance: 3,
          aide: `Calcule d'abord la surface de l'aile en cm² : ${N(b / 10)} cm × ${N(c / 10)} cm. Puis divise la masse (${m} g) par cette surface.`, explication: `Surface = ${N(b / 10)} × ${N(c / 10)} = ${N(S)} cm². ${F(m + " g", N(S) + " cm²")} = <b>${N(m / S, 2)} g/cm²</b>. Plus ce nombre est petit, plus le planeur peut voler lentement sans tomber.` }; } },
      { fiche: "2si-pl-aile", gen: (r) => { let X, Y; do { X = [r.pick([18, 20, 22, 24, 27, 30]), r.pick([80, 90, 100])]; Y = [r.pick([18, 20, 22, 24, 27, 30]), r.pick([80, 90, 100])]; } while (Math.abs(X[0] / X[1] - Y[0] / Y[1]) < 0.02);
        const g = X[0] / X[1] < Y[0] / Y[1] ? 1 : 2; const cg = Math.min(X[0] / X[1], Y[0] / Y[1]), cp = Math.max(X[0] / X[1], Y[0] / Y[1]);
        return { type: "qcm", notion: NOTION_CHARGE, enonce: `${deuxPlaneurs(X, Y)}Planeur 1 : <b>${X[0]} g</b>, aile de <b>${X[1]} cm²</b>. Planeur 2 : <b>${Y[0]} g</b>, aile de <b>${Y[1]} cm²</b>. Lequel a la plus petite charge alaire, donc peut voler le plus lentement ? Charge alaire : ${F("masse", "surface")}.`, choix: [`Le planeur ${g} : ${N(cg, 2)} g/cm²`, `Le planeur ${3 - g} : ${N(cp, 2)} g/cm²`, "Ils sont à égalité", "On ne peut pas comparer"], bonne: 0, explication: `Planeur 1 : ${F(X[0], X[1])} = ${N(X[0] / X[1], 2)} g/cm². Planeur 2 : ${F(Y[0], Y[1])} = ${N(Y[0] / Y[1], 2)} g/cm². Le plus petit nombre gagne : c'est le planeur ${g}.` }; } },
      { fiche: "2si-pl-aile", gen: (r) => { const b = r.pick([150, 160, 180, 200, 210]), c = r.pick([30, 40, 50, 60]);
        return { notion: NOTION_ALLONGEMENT([200, 45], [150, 60], "longue et étroite", "courte et large"), enonce: `${aile(b, c)}Calcule l'<b>allongement</b> de cette aile : ${F("envergure", "corde")}.`, reponse: b / c, unite: "", tolerance: 3, explication: `${F(b, c)} = <b>${N(b / c, 2)}</b>. Plus l'allongement est grand, moins l'aile freine.${POURQUOI_ALLONGEMENT}` }; } },
      { fiche: "2si-pl-aile", gen: (r) => { const P = r.pick([[[200, 45], [150, 60]], [[180, 40], [120, 60]], [[210, 40], [140, 60]], [[200, 30], [120, 50]]]); const inv = r.pick([true, false]); const A = inv ? P[1] : P[0], B = inv ? P[0] : P[1]; const g = inv ? 2 : 1;
        return { type: "qcm", notion: NOTION_ALLONGEMENT(A, B, "aile 1", "aile 2", "var(--d-b, #1d3f7a)", "var(--d-b, #1d3f7a)"), enonce: `${deuxAiles(A, B, "aile 1", "aile 2", "var(--d-b, #1d3f7a)", "var(--d-b, #1d3f7a)")}Deux ailes ont la même surface. Aile 1 : <b>${A[0]} × ${A[1]} mm</b>. Aile 2 : <b>${B[0]} × ${B[1]} mm</b>. Laquelle freine le moins, donc donne la meilleure finesse ?`, choix: [`L'aile ${g} : la plus longue et la plus étroite (allongement ${N(P[0][0] / P[0][1], 2)})`, `L'aile ${3 - g} : la plus courte et la plus large (allongement ${N(P[1][0] / P[1][1], 2)})`, "Aucune différence, la surface est la même", "La plus lourde des deux"], bonne: 0, explication: `À surface égale, l'aile <b>longue et étroite</b> freine moins. Allongements : ${N(A[0] / A[1], 2)} pour l'aile 1, ${N(B[0] / B[1], 2)} pour l'aile 2.${POURQUOI_ALLONGEMENT}` }; } },
      { fiche: "2si-pl-aile", gen: (r) => { const k = r.int(0, 2);
        const Q = [["Ton planeur part de travers, <b>à gauche ou à droite</b>, sans garder son axe. Quelle pièce est sans doute trop petite ?", ["La dérive", "L'aile", "Le nez", "Le lest"], "C'est la <b>dérive</b> qui garde le planeur dans l'axe gauche-droite, comme les plumes d'une flèche."],
          ["Ton planeur <b>penche sur le côté</b> et ne se remet pas à plat tout seul. Quelle forme d'aile l'aiderait ?", ["Une aile en V", "Une aile plus épaisse", "Une aile plus courte", "Une aile peinte"], "Une <b>aile en V</b> a les bouts plus hauts que le milieu. Elle redresse le planeur quand il penche : le côté qui descend porte davantage."],
          ["Le nez de ton planeur <b>monte et descend sans arrêt</b>, comme des vagues. Quelle pièce est sans doute trop petite ?", ["Le stabilisateur", "La dérive", "Le nez", "Le lest"], "C'est le <b>stabilisateur</b> qui empêche le nez de monter ou descendre tout seul."]][k];
        return { type: "qcm", notion: NOTION_STABLE, enonce: volFaux[k] + Q[0], choix: Q[1], bonne: 0, explication: Q[2] + stabilite(true) }; } },
      { fiche: "2si-pl-aile", gen: (r) => { const trop = r.pick([true, false]);
        return { type: "qcm", notion: NOTION_CALAGE, enonce: `${volCalage(trop)}Ton planeur est bien équilibré (centre de gravité au bon endroit), mais il ${trop ? "<b>monte en cloche</b> à chaque lancer" : "<b>descend trop vite</b>, le nez un peu bas"}. Que vérifies-tu ?`, choix: [trop ? "La fente de l'aile penche trop" : "La fente de l'aile ne penche pas assez", trop ? "La fente de l'aile ne penche pas assez" : "La fente de l'aile penche trop", "La couleur du plastique de l'aile", "La longueur de la dérive"], bonne: 0, explication: "L'inclinaison de l'aile par rapport au stabilisateur s'appelle le <b>calage</b>. Trop de calage : l'avant de l'aile est trop haut, le planeur monte en cloche. Pas assez : l'aile est presque à plat, il plonge." + volsCalage }; } }
    ],
    fiches: [
      { id: "2si-pl-mesure", titre: "Mesurer et comparer des lancers",
        recto: "Comment obtenir une mesure fiable de la distance d'un planeur, et comparer deux versions ?",
        verso: `<ul><li><b>3 lancers</b> par le même lanceur, avec le même geste</li><li>On garde la <b>moyenne</b></li></ul><div class="formule">moyenne = ${F("d₁ + d₂ + d₃", "3")}</div><div class="formule">écart relatif = ${F("| V2 − V1 |", "V1")} × 100</div><p class="astuce">Un gain plus petit que la variation entre deux lancers ne prouve rien.</p>`,
        quiz: [{ enonce: "Lancers de 4 m, 5 m et 6 m. Moyenne :", choix: ["5 m", "6 m", "15 m"], bonne: 0 }, { enonce: "V1 = 4 m, V2 = 5 m. Écart relatif :", choix: ["25 %", "20 %", "1 %"], bonne: 0 }] },
      { id: "2si-pl-demarche", titre: "La boucle d'amélioration",
        recto: "Quelle est la démarche pour améliorer un objet technique ?",
        verso: `<div class="formule">CONCEVOIR → FABRIQUER → ESSAYER → ANALYSER → AMÉLIORER ↺</div><ul><li><b>Une seule modification</b> à la fois</li><li>Tout noter dans le carnet d'essais, même ce qui rate</li><li>Justifier chaque modification par une observation</li></ul>`,
        quiz: [{ enonce: "Entre deux versions, on change…", choix: ["Une seule chose", "Le plus de choses possible", "Rien"], bonne: 0 }, { enonce: "Après « analyser », on passe à…", choix: ["Améliorer", "Fabriquer", "Essayer"], bonne: 0 }] },
      { id: "2si-pl-aile", titre: "La forme de l'aile et la stabilité",
        recto: "Allongement, charge alaire, calage, stabilité : que veulent dire ces mots, et que changent-ils au vol ?",
        verso: `${deuxAiles([200, 45], [150, 60], "longue et étroite", "courte et large")}<div class="formule">allongement = ${F("envergure", "corde")}</div><p>Grand allongement (aile longue et étroite) : <b>moins de traînée</b>, meilleure finesse.</p><div class="formule">charge alaire = ${F("masse", "surface de l'aile")}</div><p>Petite charge alaire : le planeur peut voler <b>lentement</b> sans tomber.</p>${dessinCalage}<p><b>Calage</b> : l'aile un peu relevée à l'avant. Trop, il monte en cloche ; pas assez, il plonge.</p>${stabilite(true)}`,
        quiz: [{ enonce: "À surface égale, l'aile qui freine le moins est…", choix: ["La plus longue et la plus étroite", "La plus courte et la plus large", "La plus épaisse"], bonne: 0 }, { enonce: "Un planeur de 20 g a une aile de 80 cm². Sa charge alaire vaut…", choix: ["0,25 g/cm²", "4 g/cm²", "100 g/cm²"], bonne: 0 }, { enonce: "Le planeur monte en cloche à chaque lancer : le calage est…", choix: ["Trop grand", "Trop petit", "Parfait"], bonne: 0 }] }
    ]
  });
})();
