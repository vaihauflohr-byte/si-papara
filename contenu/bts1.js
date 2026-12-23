/* ===================== BTS 1 — tronc commun (STI + ADM) =====================
   Modules d'électrotechnique communs aux deux options.
   Les modules propres à chaque option sont dans bts-sti.js et bts-adm.js. */
(function () {
  // Écritures courtes. D("nom", …) rend le dessin de assets/dessins.js, ou "" s'il n'est pas chargé (vieille page gardée en mémoire).
  const N = SIP.nb, F = SIP.frac || ((n, d) => n + " / " + d), D = SIP.des || (() => "");
SIP.definirModule({
  id: "bts1-mono",
  sequence: "Tronc commun · Électrotechnique",
  niveaux: ["BTS1-STI", "BTS1-ADM"],
  titre: "Puissances en régime sinusoïdal monophasé",
  description: "P, Q, S, facteur de puissance, relèvement par condensateur.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts1-mo-pqs", gen: (r) => { const U = 230, I = r.pas(2, 20, 0.5), c = r.pick([0.6, 0.7, 0.75, 0.8, 0.85, 0.9]); return { enonce: `${D("mono", { U: `U = ${U} V`, I: `I = ${N(I)} A`, charge: ["récepteur", `cos φ = ${N(c)}`], sous: "P = ?" })}Récepteur monophasé : <b>U = ${U} V</b>, <b>I = ${N(I)} A</b>, <b>cos φ = ${N(c)}</b>. Puissance active ?`, reponse: U * I * c, unite: "W",
      aide: "La puissance active : P = U × I × cos φ.", explication: `P = U × I × cos φ = ${U} × ${N(I)} × ${N(c)} = <b>${N(U * I * c)} W</b>.` }; } },
    { fiche: "bts1-mo-pqs", gen: (r) => { const U = 230, I = r.pas(2, 20, 0.5), c = r.pick([0.6, 0.8]); const s = Math.sqrt(1 - c * c); return { enonce: `${D("mono", { U: `U = ${U} V`, I: `I = ${N(I)} A`, charge: ["récepteur inductif", `cos φ = ${N(c)}`], sous: "Q = ?" })}Récepteur monophasé inductif : <b>U = ${U} V</b>, <b>I = ${N(I)} A</b>, <b>cos φ = ${N(c)}</b>. Puissance réactive ?`, reponse: U * I * s, unite: "var",
      aide: "Deux étapes : sin φ = √(1 − cos² φ), puis Q = U × I × sin φ.", explication: `sin φ = √(1 − cos² φ) = ${N(s)} ; Q = U × I × sin φ = ${U} × ${N(I)} × ${N(s)} = <b>${N(U * I * s)} var</b>.` }; } },
    { fiche: "bts1-mo-pqs", gen: (r) => { const P = r.pick([1200, 1600, 2400, 3000]), Q = r.pick([900, 1200, 1800, 2250]); return { enonce: `${D("triangle", { P: `P = ${N(P)} W`, Q: `Q = ${N(Q)} var`, S: "S = ?" })}Une installation consomme <b>P = ${N(P)} W</b> et <b>Q = ${N(Q)} var</b>. Puissance apparente ?`, reponse: Math.hypot(P, Q), unite: "VA",
      aide: "Dans le triangle des puissances, S est l'hypoténuse : S = √(P² + Q²).", explication: `S = √(P² + Q²) = √(${P}² + ${Q}²) = <b>${N(Math.hypot(P, Q))} VA</b>.` }; } },
    { fiche: "bts1-mo-fp", gen: (r) => { const U = 230, I = r.pas(4, 16, 1), P = Math.round(U * I * r.pick([0.7, 0.75, 0.8, 0.85, 0.9]) / 10) * 10; return { enonce: `${D("mono", { app: { W: `${N(P)} W`, A: `${N(I)} A`, V: `${U} V` }, charge: ["récepteur", "cos φ = ?"] })}Le wattmètre indique <b>${N(P)} W</b>, l'ampèremètre <b>${N(I)} A</b>, le voltmètre <b>${U} V</b>. Facteur de puissance ?`, reponse: P / (U * I), unite: "",
      aide: `Deux étapes : la puissance apparente S = U × I, puis cos φ = ${F("P", "S")}.`, explication: `S = U × I = ${U} × ${N(I)} = ${N(U * I)} VA ; cos φ = ${F("P", "S")} = ${F(N(P), N(U * I))} = <b>${N(P / (U * I), 3)}</b>.` }; } },
    { fiche: "bts1-mo-fp", gen: (r) => { const U = 230, P = r.pick([1000, 1500, 2000, 3000]), c = r.pick([0.7, 0.8, 0.9]); return { enonce: `${D("mono", { U: `U = ${U} V`, I: "I = ?", charge: ["moteur", `cos φ = ${N(c)}`], sous: `P absorbée = ${N(P)} W` })}Moteur monophasé : <b>${N(P)} W</b> absorbés, <b>cos φ = ${N(c)}</b>, sous <b>${U} V</b>. Courant en ligne ?`, reponse: P / (U * c), unite: "A",
      aide: `P = U × I × cos φ, donc I = ${F("P", "U × cos φ")}.`, explication: `I = ${F("P", "U × cos φ")} = ${F(N(P), `${U} × ${N(c)}`)} = <b>${N(P / (U * c))} A</b>.` }; } },
    { fiche: "bts1-mo-releve", gen: (r) => { const U = 230, f = r.pick([50, 60]), P = r.pick([2000, 3000, 4000, 5000]), c1 = r.pick([0.6, 0.7, 0.75]), c2 = r.pick([0.9, 0.93, 0.95]); const t1 = Math.tan(Math.acos(c1)), t2 = Math.tan(Math.acos(c2)); const C = P * (t1 - t2) / (U * U * 2 * Math.PI * f) * 1e6; return { enonce: `${D("releve", { P: `P = ${N(P)} W`, c1, c2, reseau: `${U} V – ${f} Hz` })}On relève le facteur de puissance d'une charge <b>P = ${N(P)} W</b> de <b>cos φ = ${N(c1)}</b> à <b>cos φ = ${N(c2)}</b>, sous <b>${U} V – ${f} Hz</b>. Capacité du condensateur, en <b>µF</b> ?`, reponse: C, unite: "µF", tolerance: 3,
      aide: `Trois étapes : <b>1.</b> tan φ avant et après, à partir des deux cos φ. <b>2.</b> Q<sub>C</sub> = P × (tan φ<sub>1</sub> − tan φ<sub>2</sub>). <b>3.</b> C = ${F("Q<sub>C</sub>", "U² × ω")} avec ω = 2π × f ; × 1 000 000 pour l'avoir en µF.`,
      explication: `tan φ<sub>1</sub> = ${N(t1, 3)} ; tan φ<sub>2</sub> = ${N(t2, 3)} ; Q<sub>C</sub> = ${N(P)} × (${N(t1, 3)} − ${N(t2, 3)}) = ${N(P * (t1 - t2))} var. C = ${F("Q<sub>C</sub>", "U² × ω")} = ${F(N(P * (t1 - t2)), `${U}² × ${N(2 * Math.PI * f)}`)} = <b>${N(C)} µF</b>.` }; } },
    { type: "qcm", fiche: "bts1-mo-fp", enonce: `${D("cosPhi", { P: "10 kW", a: "cos φ = 0,95", b: "cos φ = 0,6" })}Deux clients consomment la même puissance. Pourquoi le distributeur d'énergie pénalise-t-il celui qui a un mauvais cos φ ?`, choix: ["Son courant est plus fort : les pertes en ligne augmentent", "Sa puissance active est plus forte que celle de l'autre", "La tension du réseau augmente et abîme les appareils", "La fréquence du réseau varie avec sa consommation"], bonne: 0, explication: `I = ${F("P", "U × cos φ")} : cos φ faible ⇒ I fort ⇒ pertes R × I² dans le réseau.` },
    { type: "qcm", fiche: "bts1-mo-pqs", enonce: `${D("triangle", { P: "P", Q: "Q", S: "S" })}Unités de P, Q et S :`, choix: ["W, var, VA", "W, W, W", "VA, W, var", "W, VA, var"], bonne: 0, explication: "Active en watts, réactive en voltampères réactifs, apparente en voltampères." },
    { type: "qcm", fiche: "bts1-mo-releve", enonce: `${D("mono", { U: "U", I: "I", charge: ["charge inductive"], C: "C" })}Un condensateur ajouté en parallèle sur une charge inductive…`, choix: ["Fournit du réactif : le courant en ligne baisse", "Consomme de l'actif : le courant en ligne monte", "Absorbe du réactif : le courant en ligne monte", "Ne change rien au courant en ligne"], bonne: 0, explication: "Q<sub>C</sub> < 0 compense Q<sub>L</sub> : S diminue, donc I aussi, P est inchangée." }
  ],
  fiches: [
    {
      id: "bts1-mo-pqs", titre: "P, Q, S en monophasé",
      recto: "Formules de P, Q, S en monophasé et relation entre elles ?",
      verso: `<div class="formule">P = U·I·cos φ (W) &nbsp;·&nbsp; Q = U·I·sin φ (var) &nbsp;·&nbsp; S = U·I (VA)</div><div class="formule">S² = P² + Q²</div><p>Triangle des puissances : P horizontal, Q vertical, S hypoténuse, angle φ.</p><p class="astuce">Théorème de Boucherot : on additionne les P et les Q, <b>jamais les S</b>.</p>`,
      quiz: [{ enonce: "P = 3 kW, Q = 4 kvar : S = …", choix: ["5 kVA", "7 kVA", "1 kVA"], bonne: 0 }, { enonce: "Boucherot : on additionne…", choix: ["Les P et les Q", "Les S", "Les cos φ"], bonne: 0 }]
    },
    {
      id: "bts1-mo-fp", titre: "Facteur de puissance",
      recto: "Définition du facteur de puissance et conséquence d'un cos φ faible ?",
      verso: `<div class="formule">k = P / S (= cos φ en sinusoïdal)</div><p>I = P / (U·cos φ) : à puissance utile égale, un cos φ faible ⇒ <b>courant plus fort</b> ⇒ pertes en ligne, chutes de tension, câbles et protections plus gros.</p><p class="astuce">Mesure : wattmètre (P) + voltmètre et ampèremètre (S = U·I).</p>`,
      quiz: [{ enonce: "P = 1 840 W, U = 230 V, I = 10 A : k = …", choix: ["0,8", "1,25", "0,08"], bonne: 0 }, { enonce: "cos φ faible ⇒ …", choix: ["Courant plus fort", "Tension plus forte", "Puissance active plus forte"], bonne: 0 }]
    },
    {
      id: "bts1-mo-releve", titre: "Relèvement du cos φ",
      recto: "Formule du condensateur de relèvement en monophasé ?",
      verso: `<div class="formule">Q<sub>C</sub> = P·(tan φ<sub>1</sub> − tan φ<sub>2</sub>)</div><div class="formule">C = Q<sub>C</sub> / (U²·ω) &nbsp; avec ω = 2πf</div><p>P ne change pas ; Q et S diminuent ; I diminue.</p><p class="astuce">Réseau EDT à Tahiti : attention à la fréquence indiquée dans l'énoncé (50 ou 60 Hz).</p>`,
      quiz: [{ enonce: "Après relèvement, P…", choix: ["Ne change pas", "Diminue", "Augmente"], bonne: 0 }, { enonce: "ω = …", choix: ["2πf", "πf", "f/2π"], bonne: 0 }]
    }
  ]
});

SIP.definirModule({
  id: "bts1-slt",
  sequence: "Tronc commun · Électrotechnique",
  niveaux: ["BTS1-STI", "BTS1-ADM"],
  titre: "Schémas de liaison à la terre",
  description: "TT, TN, IT : principe, protection, calculs de défaut.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts1-sl-tt", gen: (r) => { const U0 = 230, RA = r.pick([10, 20, 30, 50, 80]), RB = r.pick([5, 10, 15, 20]); const Id = U0 / (RA + RB); return { enonce: `${D("slt", { type: "TT", U0: `U_0 = ${U0} V`, RA: `R_A = ${RA} Ω`, RB: `R_B = ${RB} Ω`, Id: "I_d = ?", defaut: true })}Schéma <b>TT</b>, défaut franc entre une phase et la masse. <b>U<sub>0</sub> = ${U0} V</b>, prise de terre des masses <b>R<sub>A</sub> = ${RA} Ω</b>, prise de terre du neutre <b>R<sub>B</sub> = ${RB} Ω</b>. Courant de défaut ?`, reponse: Id, unite: "A",
      aide: `Le courant de défaut revient par la terre : il traverse R<sub>A</sub> et R<sub>B</sub> en série. I<sub>d</sub> = ${F("U<sub>0</sub>", "R<sub>A</sub> + R<sub>B</sub>")}.`, explication: `I<sub>d</sub> = ${F("U<sub>0</sub>", "R<sub>A</sub> + R<sub>B</sub>")} = ${F(U0, RA + RB)} = <b>${N(Id)} A</b>.` }; } },
    { fiche: "bts1-sl-tt", gen: (r) => { const U0 = 230, RA = r.pick([10, 20, 30, 50, 80]), RB = r.pick([5, 10, 15, 20]); const Uc = U0 * RA / (RA + RB); return { enonce: `${D("slt", { type: "TT", U0: `U_0 = ${U0} V`, RA: `R_A = ${RA} Ω`, RB: `R_B = ${RB} Ω`, Uc: "U_c = ?", defaut: true })}Schéma <b>TT</b>, défaut franc entre une phase et la masse. <b>U<sub>0</sub> = ${U0} V</b>, <b>R<sub>A</sub> = ${RA} Ω</b>, <b>R<sub>B</sub> = ${RB} Ω</b>. Tension de contact U<sub>c</sub> entre la masse en défaut et la terre ?`, reponse: Uc, unite: "V",
      aide: `Deux étapes : <b>1.</b> le courant de défaut I<sub>d</sub> = ${F("U<sub>0</sub>", "R<sub>A</sub> + R<sub>B</sub>")}. <b>2.</b> La tension de contact est celle aux bornes de la prise de terre des masses : U<sub>c</sub> = R<sub>A</sub> × I<sub>d</sub>.`,
      explication: `I<sub>d</sub> = ${F(U0, RA + RB)} = ${N(U0 / (RA + RB))} A ; U<sub>c</sub> = R<sub>A</sub> × I<sub>d</sub> = ${RA} × ${N(U0 / (RA + RB))} = <b>${N(Uc)} V</b> : dangereuse si elle dépasse U<sub>L</sub> = 50 V → le DDR doit couper.` }; } },
    { fiche: "bts1-sl-tt", gen: (r) => { const In = r.pick([0.03, 0.1, 0.3, 0.5, 1]); return { enonce: `${D("slt", { type: "TT", RA: "R_A max = ?", ddr: `I_Δn = ${N(In * 1000)} mA`, Uc: "U_L = 50 V" })}Schéma <b>TT</b>, tension limite <b>U<sub>L</sub> = 50 V</b>. Les masses sont protégées par un DDR de <b>${N(In * 1000)} mA</b>. Valeur <b>maximale</b> de leur prise de terre R<sub>A</sub> ?`, reponse: 50 / In, unite: "Ω",
      aide: `La masse ne doit pas dépasser U<sub>L</sub> avant que le DDR coupe : R<sub>A</sub> ≤ ${F("U<sub>L</sub>", "I<sub>Δn</sub>")}, avec I<sub>Δn</sub> en ampères (${N(In * 1000)} mA = ${N(In)} A).`, explication: `R<sub>A</sub> ≤ ${F("U<sub>L</sub>", "I<sub>Δn</sub>")} = ${F(50, N(In))} = <b>${N(50 / In)} Ω</b>.` }; } },
    { type: "qcm", fiche: "bts1-sl-tt", enonce: `${D("slt", { type: "TT", defaut: true })}En schéma TT, la coupure au premier défaut est assurée par…`, choix: ["Un dispositif différentiel (DDR)", "Le fusible seul", "Le contrôleur permanent d'isolement", "Personne : on ne coupe pas"], bonne: 0, explication: "Le courant de défaut revient par les prises de terre : il est trop faible pour les protections de surintensité, il faut un DDR." },
    { type: "qcm", fiche: "bts1-sl-tn", enonce: `${D("slt", { type: "TN", defaut: true })}En schéma TN, le défaut d'isolement se transforme en…`, choix: ["Un court-circuit, coupé par les disjoncteurs", "Un faible courant de fuite, sans danger", "Une surtension sur les deux autres phases", "Un défaut signalé, mais pas coupé"], bonne: 0, explication: "Les masses sont reliées au neutre par le PE : le courant de défaut revient par un conducteur, c'est un court-circuit entre phase et neutre. Les protections contre les surintensités le coupent." },
    { type: "qcm", fiche: "bts1-sl-it", enonce: `${D("slt", { type: "IT", defaut: true })}En schéma IT, au premier défaut…`, choix: ["On ne coupe pas ; le CPI signale le défaut", "Le DDR coupe immédiatement", "Le disjoncteur coupe par court-circuit", "Le transformateur saute"], bonne: 0, explication: "Neutre isolé ou impédant : le courant de 1er défaut est très faible. Continuité de service ; il faut rechercher le défaut avant le 2e." },
    { type: "qcm", fiche: "bts1-sl-it", enonce: `${D("blocOp", { L: ["jamais de", "coupure", "quel schéma ?"] })}Au bloc opératoire, un premier défaut d'isolement ne doit rien couper. Quel schéma de liaison à la terre choisir ?`, choix: ["IT", "TT", "TN-C", "TN-S"], bonne: 0, explication: "C'est la raison d'être de l'IT : au premier défaut, le courant est très faible, on signale et on cherche. La ventilation du Ciné 3S est faite ainsi." },
    { type: "qcm", fiche: "bts1-sl-tn", enonce: `${D("lettres", { L: ["T", "N"] })}Que signifient les deux lettres d'un schéma de liaison à la terre, par exemple « TN » ?`, choix: ["La 1re : la liaison du neutre ; la 2e : la liaison des masses", "La 1re : la liaison des masses ; la 2e : la liaison du neutre", "Les initiales de la tension nominale de l'installation", "Les initiales du type de disjoncteur à installer"], bonne: 0, explication: "T = terre, N = neutre, I = isolé. Première lettre : point neutre du transformateur ; deuxième : masses de l'installation." },
    { type: "qcm", fiche: "bts1-sl-tn", enonce: `${D("slt", { type: "TN-C" })}En TN-C, le conducteur PEN…`, choix: ["Ne doit jamais être coupé", "Doit être coupé en premier", "Est protégé par un DDR", "Est de couleur rouge"], bonne: 0, explication: "Couper le PEN, c'est couper la protection des personnes. Pas de DDR possible en TN-C." }
  ],
  fiches: [
    {
      id: "bts1-sl-tt", titre: "Schéma TT",
      recto: "Schéma TT : liaisons, protection, condition sur R_A ?",
      verso: `<p>Neutre <b>à la Terre</b>, masses <b>à la Terre</b> (prises distinctes).</p><div class="formule">I<sub>d</sub> = U<sub>0</sub> / (R<sub>A</sub> + R<sub>B</sub>) &nbsp;·&nbsp; U<sub>c</sub> = R<sub>A</sub>·I<sub>d</sub></div><p>Coupure au <b>1er défaut</b> par <b>DDR</b>.</p><div class="formule">R<sub>A</sub> ≤ U<sub>L</sub> / I<sub>Δn</sub> &nbsp;(U<sub>L</sub> = 50 V)</div><p class="astuce">Schéma des installations domestiques en France.</p>`,
      quiz: [{ enonce: "TT : protection au 1er défaut par…", choix: ["DDR", "CPI", "Fusible seul"], bonne: 0 }, { enonce: "DDR 500 mA : R<sub>A</sub> max = …", choix: ["100 Ω", "25 Ω", "500 Ω"], bonne: 0 }]
    },
    {
      id: "bts1-sl-tn", titre: "Schéma TN (TN-C / TN-S)",
      recto: "Schéma TN : liaisons, nature du défaut, différence TN-C / TN-S ?",
      verso: `<p>Neutre <b>à la Terre</b>, masses <b>au Neutre</b>.</p><p>Défaut = <b>court-circuit</b> → coupure au 1er défaut par disjoncteur / fusible (vérifier les longueurs max de câble).</p><ul><li><b>TN-C</b> : PE et N confondus (PEN), jamais coupé, pas de DDR</li><li><b>TN-S</b> : PE et N séparés, DDR possible</li></ul>`,
      quiz: [{ enonce: "TN : le défaut est…", choix: ["Un court-circuit", "Un faible courant de fuite", "Sans conséquence"], bonne: 0 }, { enonce: "En TN-C, on…", choix: ["Ne coupe jamais le PEN", "Coupe le PEN", "Met un DDR"], bonne: 0 }]
    },
    {
      id: "bts1-sl-it", titre: "Schéma IT",
      recto: "Schéma IT : liaisons, comportement au 1er et au 2e défaut ?",
      verso: `<p>Neutre <b>Isolé</b> (ou impédant), masses <b>à la Terre</b>.</p><ul><li><b>1er défaut</b> : pas de coupure, <b>CPI</b> (contrôleur permanent d'isolement) signale → rechercher le défaut</li><li><b>2e défaut</b> : court-circuit entre phases → coupure par protections</li></ul><p class="astuce">Choisi pour la <b>continuité de service</b>.</p>`,
      quiz: [{ enonce: "IT : au 1er défaut…", choix: ["On signale sans couper", "On coupe", "On inverse les phases"], bonne: 0 }, { enonce: "L'appareil qui surveille l'isolement est…", choix: ["Le CPI", "Le DDR", "Le sectionneur"], bonne: 0 }]
    }
  ]
});
})();
