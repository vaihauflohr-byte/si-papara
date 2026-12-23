/* ===================== BTS — option STI =====================
   Conception : étude préliminaire → étude détaillée → réalisation */

// ---------- BTS 1 STI ----------
(function () {
  // Écritures courtes. D("nom", …) rend le dessin de assets/dessins.js, ou "" s'il n'est pas chargé (vieille page gardée en mémoire).
  const N = SIP.nb, F = SIP.frac || ((n, d) => n + " / " + d), D = SIP.des || (() => "");
SIP.definirModule({
  id: "bts1-sti-dimens",
  sequence: "Option STI · Conception",
  niveaux: ["BTS1-STI"],
  titre: "Conception : dimensionner une installation",
  description: "Étapes d'un projet, bilan de puissance, courant d'emploi, protection, chute de tension.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts1-sti-bilan", gen: (r) => { const n = r.pick([2, 3, 4, 5, 6, 8]), Pn = r.pick([2.2, 4, 5.5, 7.5]), Ku = r.pick([0.75, 0.8]); const Ks = n <= 3 ? 0.9 : n <= 5 ? 0.8 : 0.7; const P = n * Pn * Ku * Ks; return { enonce: `${D("departs", { n, P: `${N(Pn)} kW`, Ku: `K_u = ${N(Ku)}`, Ks: `K_s = ${N(Ks)}`, total: "P à prévoir = ?" })}Un atelier comporte <b>${n} moteurs de ${N(Pn)} kW</b>, coefficient d'utilisation <b>K<sub>u</sub> = ${N(Ku)}</b>. Pour ${n} circuits, on prend <b>K<sub>s</sub> = ${N(Ks)}</b>. Puissance d'utilisation à prévoir, en kW ?`, reponse: P, unite: "kW",
      aide: "On part de la puissance installée (n × P<sub>n</sub>), puis on applique les deux coefficients : P = n × P<sub>n</sub> × K<sub>u</sub> × K<sub>s</sub>.", explication: `P = n × P<sub>n</sub> × K<sub>u</sub> × K<sub>s</sub> = ${n} × ${N(Pn)} × ${N(Ku)} × ${N(Ks)} = <b>${N(P)} kW</b>.` }; } },
    { fiche: "bts1-sti-bilan", gen: (r) => { const P = r.pick([12, 18, 24, 36, 48]), c = r.pick([0.8, 0.85, 0.9]); return { enonce: `${D("triangle", { P: `P = ${P} kW`, Q: "Q", S: "S = ? kVA", phi: `cos φ = ${N(c)}` })}Le bilan de puissance donne <b>P = ${P} kW</b> avec un <b>cos φ global = ${N(c)}</b>. Puissance apparente à souscrire, en kVA ?`, reponse: P / c, unite: "kVA",
      aide: `Dans le triangle des puissances, cos φ = ${F("P", "S")}, donc S = ${F("P", "cos φ")}.`, explication: `S = ${F("P", "cos φ")} = ${F(P, N(c))} = <b>${N(P / c)} kVA</b> → on retient la valeur normalisée immédiatement supérieure.` }; } },
    { fiche: "bts1-sti-protection", gen: (r) => { const P = r.pick([2000, 2500, 3000, 3500, 4500, 6000]), c = r.pick([0.8, 0.9, 1]); return { enonce: `${D("mono", { U: "U = 230 V", I: "I_b = ?", charge: ["récepteur", `cos φ = ${N(c)}`], sous: `P = ${N(P)} W` })}Circuit monophasé <b>230 V</b> alimentant <b>${N(P)} W</b>, <b>cos φ = ${N(c)}</b>. Courant d'emploi I<sub>b</sub> ?`, reponse: P / (230 * c), unite: "A",
      aide: `P = U × I × cos φ, donc I<sub>b</sub> = ${F("P", "U × cos φ")}.`, explication: `I<sub>b</sub> = ${F("P", "U × cos φ")} = ${F(N(P), `230 × ${N(c)}`)} = <b>${N(P / (230 * c))} A</b>.` }; } },
    { fiche: "bts1-sti-chute", gen: (r) => { const L = r.pas(20, 60, 5), S = r.pick([1.5, 2.5, 4, 6]), I = r.pick([10, 13, 16, 20, 25]); const dU = 2 * 0.0225 * L * I / S; return { enonce: `${D("ligne", { source: ["tableau", "230 V"], cable: `cuivre · S = ${N(S)} mm²`, L: `L = ${L} m`, Ib: `I_b = ${I} A`, charge: ["chauffe-eau", "cos φ = 1"], notes: ["ρ = 0,0225 Ω·mm²/m", "chute de tension = ? %"] })}Un chauffe-eau (cos φ = 1) absorbe <b>I<sub>b</sub> = ${I} A</b> au bout d'un câble cuivre de <b>${N(S)} mm²</b>, long de <b>${L} m</b>, sur le réseau <b>230 V</b> (ρ = <b>0,0225 Ω·mm²/m</b>). Chute de tension, en <b>%</b> ?`, reponse: 100 * dU / 230, unite: "%",
      aide: `Deux étapes : <b>1.</b> la chute en volts ΔU = ${F("2 × ρ × L × I<sub>b</sub>", "S")} (le 2 : l'aller et le retour). <b>2.</b> En % de la tension : ${F("ΔU", "230")} × 100.`,
      explication: `ΔU = ${F("2 × ρ × L × I<sub>b</sub>", "S")} = ${F(`2 × 0,0225 × ${L} × ${I}`, N(S))} = ${N(dU)} V, soit ${F(N(dU), 230)} × 100 = <b>${N(100 * dU / 230)} %</b> de 230 V (limite : 5 % hors éclairage).` }; } },
    { fiche: "bts1-sti-chute", gen: (r) => { const L = r.pas(25, 80, 5), I = r.pick([16, 20, 25, 32]); const S = 2 * 0.0225 * L * I / 6.9; return { enonce: `${D("ligne", { source: ["tableau", "230 V"], cable: "cuivre · S = ?", L: `L = ${L} m`, Ib: `I_b = ${I} A`, charge: ["récepteur", "cos φ = 1"], notes: ["ρ = 0,0225 Ω·mm²/m", "chute de tension : 3 % au plus"] })}Ligne monophasée <b>230 V</b> de <b>${L} m</b>, <b>I<sub>b</sub> = ${I} A</b>, cos φ = 1, en cuivre (ρ = <b>0,0225 Ω·mm²/m</b>). Section <b>minimale calculée</b> pour ne pas dépasser <b>3 %</b> de chute de tension ?`, reponse: S, unite: "mm²",
      aide: `Deux étapes : <b>1.</b> la chute admise en volts, 3 % de 230 V. <b>2.</b> S = ${F("2 × ρ × L × I<sub>b</sub>", "ΔU")} (le 2 : l'aller et le retour).`,
      explication: `ΔU<sub>max</sub> = 3 % × 230 = 6,9 V ; S = ${F("2 × ρ × L × I<sub>b</sub>", "ΔU<sub>max</sub>")} = ${F(`2 × 0,0225 × ${L} × ${I}`, "6,9")} = <b>${N(S)} mm²</b> → on choisit la section normalisée supérieure.` }; } },
    { type: "qcm", fiche: "bts1-sti-protection", enonce: `${D("ligne", { source: ["tableau", "230 V"], disj: "I_n = ?", cable: "le câble admet I_z = 32 A", charge: ["récepteur", "I_b = 21 A"] })}Courant d'emploi <b>I<sub>b</sub> = 21 A</b> ; le câble admet <b>I<sub>z</sub> = 32 A</b>. Quel calibre I<sub>n</sub> pour le disjoncteur ?`, choix: ["25 A", "20 A", "40 A", "16 A"], bonne: 0, explication: "Il faut I<sub>b</sub> ≤ I<sub>n</sub> ≤ I<sub>z</sub> : 21 ≤ 25 ≤ 32. 20 A ne laisse pas passer le courant d'emploi, 40 A ne protège plus le câble." },
    { type: "qcm", fiche: "bts1-sti-projet", enonce: `${D("temps", {})}Ces quatre temps d'un projet sont dans le désordre. Quel est le bon ordre ?`, choix: ["Étude préliminaire → étude détaillée → réalisation → mise en service", "Étude détaillée → étude préliminaire → réalisation → mise en service", "Réalisation → étude préliminaire → étude détaillée → mise en service", "Étude préliminaire → réalisation → étude détaillée → mise en service"], bonne: 0, explication: "On part du besoin (préliminaire), on dimensionne et on choisit (détaillée), puis on réalise et on met en service." },
    { type: "qcm", fiche: "bts1-sti-projet", enonce: `${D("docu", { t: "quelle étape du projet ?", L: ["bilan de puissance", "choix de la source d'énergie", "choix du schéma de liaison", "à la terre"] })}À quelle étape du projet fait-on ce travail ?`, choix: ["L'étude préliminaire", "L'étude détaillée", "La réalisation", "La mise en service"], bonne: 0, explication: "Ce sont des choix structurants faits en amont, sur le schéma de principe." },
    { type: "qcm", fiche: "bts1-sti-projet", enonce: `${D("docu", { t: "quelle étape du projet ?", L: ["calibres, sections, réglages", "schémas développés", "nomenclature, références"] })}À quelle étape du projet fait-on ce travail ?`, choix: ["L'étude détaillée", "L'étude préliminaire", "La mise en service", "L'analyse du besoin"], bonne: 0, explication: "L'étude détaillée produit le dossier qui permet de commander et de câbler." },
    { type: "qcm", fiche: "bts1-sti-bilan", enonce: `${D("departs", { n: 5, Ks: "K_s", Ku: "K_u" })}Le coefficient de simultanéité K<sub>s</sub> traduit…`, choix: ["Que les récepteurs ne marchent pas tous en même temps", "Qu'un récepteur ne marche pas toujours à pleine charge", "Que les moteurs perdent une partie de la puissance", "Que les câbles perdent une partie de la puissance"], bonne: 0, explication: "K<sub>u</sub> = pas à pleine charge ; K<sub>s</sub> = pas tous en même temps." },
    { type: "qcm", fiche: "bts1-sti-chute", enonce: `${D("ligne", { source: ["réseau", "BT public"], cable: "le câble du circuit", charge: ["éclairage"], notes: ["chute de tension maximale admise = ? %"] })}Installation alimentée par le réseau BT public : chute de tension maximale admise sur un circuit d'<b>éclairage</b> ?`, choix: ["3 %", "5 %", "8 %", "10 %"], bonne: 0, explication: "NF C 15-100 : 3 % pour l'éclairage, 5 % pour les autres usages (réseau public BT)." }
  ],
  fiches: [
    {
      id: "bts1-sti-projet", titre: "Les étapes d'un projet",
      recto: "Quelles sont les étapes d'un projet d'installation, et que produit chacune ?",
      verso: `<ol><li><b>Étude préliminaire</b> : analyse du besoin, cahier des charges, bilan de puissance, choix énergie / SLT, schéma de principe</li>
        <li><b>Étude détaillée</b> : calculs (I<sub>b</sub>, sections, ΔU, I<sub>cc</sub>), choix des matériels, schémas développés, nomenclature, devis</li>
        <li><b>Réalisation</b> : approvisionnement, câblage, essais</li>
        <li><b>Mise en service</b> : contrôles, réception, PV, dossier technique remis au client</li></ol>`,
      quiz: [{ enonce: "Le schéma de principe est produit pendant…", choix: ["L'étude préliminaire", "La réalisation", "La mise en service"], bonne: 0 }, { enonce: "La nomenclature du matériel appartient à…", choix: ["L'étude détaillée", "L'étude préliminaire", "La réception"], bonne: 0 }]
    },
    {
      id: "bts1-sti-bilan", titre: "Bilan de puissance (K<sub>u</sub>, K<sub>s</sub>)",
      recto: "Comment calcule-t-on la puissance d'utilisation d'une installation ?",
      verso: `<div class="formule">P<sub>u</sub> = Σ(P<sub>n</sub> × K<sub>u</sub>) × K<sub>s</sub> &nbsp;·&nbsp; S = P<sub>u</sub> / cos φ</div>
        <ul><li><b>K<sub>u</sub></b> (utilisation) : un récepteur ne fonctionne pas à pleine charge (moteurs ≈ 0,75)</li>
        <li><b>K<sub>s</sub></b> (simultanéité) : ils ne fonctionnent pas tous ensemble — 2 à 3 circuits : 0,9 ; 4 à 5 : 0,8 ; 6 à 9 : 0,7 ; 10 et plus : 0,6</li></ul>
        <p class="astuce">S sert à choisir le transformateur ou la puissance souscrite.</p>`,
      quiz: [{ enonce: "K<sub>s</sub> traduit…", choix: ["La non-simultanéité", "La charge partielle", "Le rendement"], bonne: 0 }, { enonce: "Pour 5 circuits, K<sub>s</sub> ≈ …", choix: ["0,8", "0,9", "0,6"], bonne: 0 }]
    },
    {
      id: "bts1-sti-protection", titre: "Protection des canalisations",
      recto: "Quelle relation lie courant d'emploi, calibre de la protection et courant admissible du câble ?",
      verso: `<div class="formule">I<sub>b</sub> ≤ I<sub>n</sub> ≤ I<sub>z</sub></div>
        <p>I<sub>b</sub> : courant d'emploi (charge) · I<sub>n</sub> : calibre · I<sub>z</sub> : courant admissible du câble (section, mode de pose, température).</p>
        <p>Démarche : I<sub>b</sub> → I<sub>n</sub> → I<sub>z</sub> → section → vérifier ΔU → vérifier I<sub>cc</sub> et protection des personnes.</p>`,
      quiz: [{ enonce: "I<sub>b</sub> = 14 A, I<sub>z</sub> = 20 A : calibre ?", choix: ["16 A", "10 A", "25 A"], bonne: 0 }, { enonce: "I<sub>z</sub> dépend…", choix: ["De la section et du mode de pose", "Du disjoncteur", "Du cos φ"], bonne: 0 }]
    },
    {
      id: "bts1-sti-chute", titre: "Chute de tension",
      recto: "Formule simplifiée de la chute de tension en monophasé et limites réglementaires ?",
      verso: `<div class="formule">Mono : ΔU = 2·ρ·L·I<sub>b</sub>·cos φ / S</div><div class="formule">Tri (entre phases) : ΔU = √3·ρ·L·I<sub>b</sub>·cos φ / S</div>
        <p>ρ<sub>cuivre</sub> ≈ 0,0225 Ω·mm²/m (réactance négligée pour les petites sections). L en m, S en mm².</p>
        <p class="astuce">Réseau public BT : <b>3 %</b> éclairage, <b>5 %</b> autres usages.</p>`,
      quiz: [{ enonce: "En monophasé, le facteur 2 vient…", choix: ["De l'aller et du retour", "Du cos φ", "De la température"], bonne: 0 }, { enonce: "Limite pour un circuit de prises (réseau public) :", choix: ["5 %", "3 %", "10 %"], bonne: 0 }]
    }
  ]
});

// ---------- BTS 2 STI ----------
SIP.definirModule({
  id: "bts2-sti-levage",
  sequence: "Option STI · Conception",
  niveaux: ["BTS2-STI"],
  titre: "Conception : motoriser un monte-charge",
  description: "Puissance de levage, tambour et réducteur, choix et protection du moteur, freinage.",
  nbQuestions: 8,
  questions: [
    { fiche: "bts2-sti-levage", gen: (r) => { const m = r.pas(150, 600, 50), v = r.pick([0.2, 0.25, 0.3, 0.4, 0.5]), eta = r.pick([0.7, 0.75, 0.8]); const P = m * 9.81 * v / eta; return { enonce: `${D("monteCharge", { m: `m = ${m} kg`, v: `v = ${N(v)} m/s`, notes: ["rendement de la", `transmission : ${N(eta * 100)} %`, "g = 9,81 m/s²", "P sur l'arbre moteur = ?"] })}Monte-charge : masse levée (cabine + charge) <b>${m} kg</b>, vitesse <b>${N(v)} m/s</b>, rendement de la transmission <b>${N(eta * 100)} %</b> (g = <b>9,81 m/s²</b>). Puissance utile nécessaire sur l'arbre moteur, en kW ?`, reponse: P / 1000, unite: "kW",
      aide: `Trois étapes : <b>1.</b> la puissance pour lever la charge, m × g × v. <b>2.</b> Divise par le rendement, en nombre (${N(eta * 100)} % = ${N(eta)}) : le moteur doit fournir plus. <b>3.</b> Divise par 1 000 pour l'avoir en kW.`,
      explication: `P = ${F("m × g × v", "η")} = ${F(`${m} × 9,81 × ${N(v)}`, N(eta))} = ${N(P)} W = <b>${N(P / 1000)} kW</b>.` }; } },
    { fiche: "bts2-sti-reducteur", gen: (r) => { const v = r.pick([0.2, 0.3, 0.4, 0.5]), Dm = r.pick([0.15, 0.2, 0.25, 0.3]); const n = 60 * v / (Math.PI * Dm); return { enonce: `${D("monteCharge", { tambour: `Ø ${N(Dm * 1000)} mm`, nt: "? tr/min", v: `v = ${N(v)} m/s` })}Le câble s'enroule sur un tambour de <b>${N(Dm * 1000)} mm</b> de diamètre ; la cabine monte à <b>${N(v)} m/s</b>. Vitesse de rotation du tambour, en tr/min ?`, reponse: n, unite: "tr/min",
      aide: `À chaque tour, le câble s'enroule d'un périmètre π × D, avec D en mètres (${N(Dm * 1000)} mm = ${N(Dm)} m). Tours par seconde : ${F("v", "π × D")} ; × 60 pour des tr/min.`,
      explication: `n = ${F("60 × v", "π × D")} = ${F(`60 × ${N(v)}`, `π × ${N(Dm)}`)} = <b>${N(n)} tr/min</b>.` }; } },
    { fiche: "bts2-sti-reducteur", gen: (r) => { const nm = r.pick([1440, 1455, 1740]), nt = r.pick([24, 30, 32, 38, 48]); return { enonce: `${D("monteCharge", { moteur: `${N(nm)} tr/min`, red: "k = ?", nt: `${nt} tr/min` })}Le moteur tourne à <b>${N(nm)} tr/min</b>, le tambour doit tourner à <b>${nt} tr/min</b>. Rapport de réduction k à prévoir ?`, reponse: nm / nt, unite: "",
      aide: `Le réducteur divise la vitesse par k : k = ${F("n<sub>moteur</sub>", "n<sub>tambour</sub>")}.`, explication: `k = ${F("n<sub>moteur</sub>", "n<sub>tambour</sub>")} = ${F(N(nm), nt)} = <b>${N(nm / nt, 3)}</b>.` }; } },
    { fiche: "bts2-sti-levage", gen: (r) => { const m = r.pas(150, 600, 50), Dm = r.pick([0.15, 0.2, 0.25, 0.3]); const C = m * 9.81 * Dm / 2; return { enonce: `${D("monteCharge", { m: `m = ${m} kg`, tambour: `Ø ${N(Dm * 1000)} mm`, notes: ["g = 9,81 m/s²", "couple sur l'arbre", "du tambour = ?"] })}Masse levée <b>${m} kg</b>, tambour de <b>${N(Dm * 1000)} mm</b> de diamètre (g = <b>9,81 m/s²</b>). Couple à fournir sur l'arbre du tambour, en régime établi ?`, reponse: C, unite: "N·m",
      aide: `Deux étapes : <b>1.</b> la force dans le câble, m × g. <b>2.</b> Couple = force × rayon du tambour : la moitié du diamètre, en mètres (${N(Dm * 1000)} mm de diamètre = ${N(Dm / 2)} m de rayon).`,
      explication: `C = m × g × r = ${m} × 9,81 × ${N(Dm / 2)} = <b>${N(C)} N·m</b>.` }; } },
    { fiche: "bts2-sti-levage", gen: (r) => { const m = r.pas(200, 600, 50), h = r.pick([3, 4, 6, 8, 10, 12]); const E = m * 9.81 * h; return { enonce: `${D("monteCharge", { m: `m = ${m} kg`, h: `h = ${h} m`, notes: ["g = 9,81 m/s²", "énergie gagnée = ?"] })}Énergie potentielle gagnée par une masse de <b>${m} kg</b> montée de <b>${h} m</b> (g = <b>9,81 m/s²</b>), en kJ ?`, reponse: E / 1000, unite: "kJ",
      aide: "E = m × g × h donne des joules : divise par 1 000 pour l'avoir en kJ.", explication: `E = m × g × h = ${m} × 9,81 × ${h} = ${N(E)} J = <b>${N(E / 1000)} kJ</b>.` }; } },
    { type: "qcm", fiche: "bts2-sti-levage", enonce: `${D("normalisees", { valeurs: [1.5, 2.2, 3, 4, 5.5, 7.5], calcul: 2.6, unite: "kW" })}Le calcul donne <b>2,6 kW</b> sur l'arbre moteur. Quelle puissance normalisée retenir ?`, choix: ["3 kW", "2,2 kW", "2,6 kW (moteur sur mesure)", "7,5 kW"], bonne: 0, explication: "On retient la puissance normalisée immédiatement supérieure : … 2,2 – 3 – 4 kW …" },
    { type: "qcm", fiche: "bts2-sti-depart", enonce: `${D("plaque", { cases: [["kW", "3"], ["V", "400"], ["A", "6,2"], ["Hz", "50"], ["min⁻¹", "1 430"], ["cos φ", "0,85"]] })}Plaque moteur : <b>I<sub>n</sub> = 6,2 A</b> sous <b>400 V</b>. Réglage de la protection thermique du disjoncteur-moteur ?`, choix: ["6,2 A", "7,4 A (I<sub>n</sub> + 20 %)", "12,4 A", "3,6 A"], bonne: 0, explication: "Le thermique se règle sur le courant nominal de la plaque (courant réel du moteur couplé)." },
    { type: "qcm", fiche: "bts2-sti-depart", enonce: `${D("titre", { alt: "Choisir un contacteur pour un moteur à cage", L: ["contacteur pour", "un moteur à cage", "quelle catégorie ?"] })}Un contacteur commande un moteur asynchrone à cage : il le démarre, et le coupe moteur lancé. Catégorie d'emploi ?`, choix: ["AC-3", "AC-1", "DC-1", "AC-15"], bonne: 0, explication: "AC-1 : charges peu inductives ; AC-3 : moteurs à cage ; AC-4 : marche par à-coups ou inversion." },
    { type: "qcm", fiche: "bts2-sti-depart", enonce: `${D("monteCharge", { v: "descente", descente: true, notes: ["la charge entraîne", "le moteur"] })}À la descente, la charge entraîne le moteur (fonctionnement en génératrice). Le variateur doit être équipé…`, choix: ["D'une résistance de freinage", "D'un filtre CEM plus puissant", "D'un condensateur de relèvement", "D'un relais thermique réglé plus haut"], bonne: 0, explication: "Sinon l'énergie renvoyée fait monter la tension du bus continu et le variateur se met en défaut. L'autre solution : un module qui la renvoie au réseau." }
  ],
  fiches: [
    {
      id: "bts2-sti-levage", titre: "Puissance et couple d'un levage",
      recto: "Puissance à fournir pour lever une masse m à la vitesse v ? Couple au tambour ?",
      verso: `<div class="formule">P = m·g·v / η &nbsp;·&nbsp; C<sub>tambour</sub> = m·g·r &nbsp;·&nbsp; E = m·g·h</div>
        <p>On retient la puissance <b>normalisée immédiatement supérieure</b> : 0,75 · 1,1 · 1,5 · 2,2 · 3 · 4 · 5,5 · 7,5 kW…</p>
        <p class="astuce">Vérifier aussi le couple au démarrage (accélération) et la classe de service.</p>`,
      quiz: [{ enonce: "100 kg levés à 1 m/s, η = 1 : P ≈ …", choix: ["981 W", "100 W", "9,81 W"], bonne: 0 }, { enonce: "Calcul : 4,3 kW → on choisit…", choix: ["5,5 kW", "4 kW", "4,3 kW"], bonne: 0 }]
    },
    {
      id: "bts2-sti-reducteur", titre: "Tambour et réducteur",
      recto: "Vitesse de rotation d'un tambour et rapport de réduction à prévoir ?",
      verso: `<div class="formule">n<sub>tambour</sub> = 60·v / (π·D)</div><div class="formule">k = n<sub>moteur</sub> / n<sub>tambour</sub> &nbsp;·&nbsp; C<sub>moteur</sub> = C<sub>tambour</sub> / (k·η<sub>réd</sub>)</div>
        <p>v en m/s, D en m, n en tr/min.</p>`,
      quiz: [{ enonce: "k = …", choix: ["n<sub>moteur</sub> / n<sub>tambour</sub>", "n<sub>tambour</sub> / n<sub>moteur</sub>", "C<sub>moteur</sub> / C<sub>tambour</sub>"], bonne: 0 }, { enonce: "Un réducteur de rapport 30 multiplie le couple par…", choix: ["30 × η", "30 / η", "1/30"], bonne: 0 }]
    },
    {
      id: "bts2-sti-depart", titre: "Départ moteur d'un levage",
      recto: "Quels sont les éléments d'un départ moteur et comment régler la protection ?",
      verso: `<ul><li><b>Sectionnement</b> (coupure pleinement apparente, cadenassable)</li>
        <li><b>Protection court-circuit</b> (magnétique) + <b>surcharge</b> (thermique réglé à <b>I<sub>n</sub> plaque</b>)</li>
        <li><b>Commutation</b> : contacteur <b>AC-3</b> ou variateur</li></ul>
        <p class="astuce">Levage : charge entraînante → <b>résistance de freinage</b> sur le variateur + frein à manque de courant.</p>`,
      quiz: [{ enonce: "Le relais thermique se règle sur…", choix: ["I<sub>n</sub> de la plaque", "2 × I<sub>n</sub>", "Le calibre du fusible"], bonne: 0 }, { enonce: "Contacteur pour moteur à cage :", choix: ["AC-3", "AC-1", "DC-1"], bonne: 0 }]
    }
  ]
});
})();
