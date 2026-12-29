/* =====================================================================
   SI Papara — application élève
   ===================================================================== */
(function (SIP) {
  const $app = document.getElementById("app");
  // une ancienne index.html gardée sur le téléphone charge tout elle-même : rien à attendre
  if (!SIP.charger) SIP.charger = Object.assign(() => Promise.resolve(true), { pret: () => true, derriere() {} });
  const esc = SIP.esc;
  let ETAT = null;          // état renvoyé par le serveur
  let ANIM_EN_COURS = null; // animation de la fiche affichée (arrêtée en quittant la page)
  let MISSIONS_EN_COURS = null; // missions à étoiles de cette animation (assets/missions.js)
  let VERIF_EN_COURS = null; // questions « Vérifie que tu as compris » de la fiche (assets/verif.js)
  let OBSERVE_EN_COURS = null; // série « Observe et réponds » posée sur l'animation (assets/observe.js)
  let serieEnCours = false;
  // Projet planeur (Seconde SI) : une série s'ouvre dans un cadre, par-dessus la page du projet (index.html?cadre=planeur,
  // entrainements/2si-planeur.html). Pas d'en-tête du site ; la page du projet est prévenue (postMessage « planeur-serie ») quand la
  // série commence, quand elle est finie (avec sa note) et quand l'élève veut revenir à sa mission.
  const CADRE = /[?&]cadre=planeur(&|$)/.test(location.search) && window.parent !== window;
  const CADRE_CIBLE = CADRE ? location.hash : "";
  const auProjet = (quoi, x) => { if (!CADRE) return; try { window.parent.postMessage(Object.assign({ sip: "planeur-serie", quoi }, x || {}), location.origin); } catch (e) { /* rien */ } };
  if (CADRE) { document.documentElement.classList.add("cadre"); document.addEventListener("keydown", (e) => { if (e.key === "Escape") auProjet("echap"); }); }          // Échap : la page du projet décide (« Sûr ? » en pleine série)

  // ---------------- Outils ----------------
  const pct = (s, m) => (m ? Math.round((100 * s) / m) : 0);
  const etiquettePct = (p) => `<span class="etiquette ${p >= 75 ? "ok" : p >= 50 ? "alerte" : "ko"}">${p} %</span>`;
  const pluriel = (n, s, p) => `${n} ${n > 1 ? p || s + "s" : s}`;
  const sur20 = (s, m) => (m ? (SIP.NOTE_MAX * s) / m : 0);
  const etiquetteNote = (s, m) => { const n = sur20(s, m), a = SIP.appreciation(n); return `<span class="etiquette ${a.cls}" title="${a.txt}">${SIP.nb(n, 3)}/20</span>`; };

  function banniere() {
    const b = document.getElementById("banniere");
    const att = SIP.enAttente(), s = SIP.session.get(), ap = !!(s && s.apercu);
    b.innerHTML = (ap ? `<div class="apercu-banniere"><span><b>Aperçu professeur</b> · tu vois le site comme un élève de</span>
        <select id="ap-niv" aria-label="Filière de l'aperçu">${SIP.NIVEAUX.map((n) => `<option value="${n.id}" ${n.id === s.niveau ? "selected" : ""}>${esc(n.nom)}</option>`).join("")}</select>
        <span class="discret">rien n'est transmis, les essais restent dans ce navigateur</span>
        <span class="ap-liens"><button class="btn-lien" type="button" id="ap-raz">Effacer mes essais</button> · <a href="prof.html">Espace prof</a> · <button class="btn-lien" type="button" id="ap-fin">Quitter l'aperçu</button></span></div>` : "") +
      (SIP.api.mode === "demo" && !ap ? `<div class="demo-banniere">Mode démo : les données restent dans ce navigateur. Identifiant <b>demo</b>, code <b>1234</b>.</div>` : "") +
      (att && !ap ? `<div class="demo-banniere">${pluriel(att, "résultat")} en attente d'envoi (pas de réseau). Envoi automatique au retour de la connexion.</div>` : "");
    if (!ap) return;
    document.getElementById("ap-niv").onchange = (e) => { SIP.apercu.demarrer(e.target.value); ETAT = null; aller("#/tableau"); };
    document.getElementById("ap-raz").onclick = () => { if (confirm("Effacer tous les essais faits en aperçu (séries, fiches, révisions, projet planeur) dans ce navigateur ?")) { SIP.apercu.effacer(); ETAT = null; aller("#/tableau"); } };
    document.getElementById("ap-fin").onclick = () => { SIP.apercu.quitter(); ETAT = null; aller(SIP.session.get() ? "#/tableau" : "#/"); };
  }
  // navigation qui recharge la vue même si l'adresse ne change pas
  function aller(h) { if (location.hash === h) router(); else location.hash = h; }
  const salut = (s) => (s.apercu ? `Aperçu · ${esc(SIP.niveau(s.niveau).nom)}` : `Bonjour ${esc(s.nom)}`);
  const boutonDeco = () => (SIP.apercu.actif() ? `<button class="btn-lien" id="deco">Quitter l'aperçu</button>` : `<button class="btn-lien" id="deco">Se déconnecter</button>`);
  // Le menu de la classe est dans assets/menu.js (le même sur toutes les pages)
  const ICI = { ds: "index.html#/ds", fiche: "index.html#/fiches-bac", cours: "index.html#/fiches-bac", "fiches-bac": "index.html#/fiches-bac", methode: "index.html#/fiches-bac", "mes-fiches": "index.html#/mes-fiches", fiches: "index.html#/mes-fiches", hebdo: "index.html#/mes-fiches", historique: "index.html#/historique", competences: "index.html#/historique", tableau: "index.html#/tableau", flash: "index.html#/tableau" };
  function entete() {
    const s = SIP.session.get(), q = document.getElementById("qui");
    if (window.SIP_THEME) SIP_THEME.poser(s ? s.niveau : /^#\/connexion\//.test(location.hash) ? decodeURIComponent(location.hash.split("/")[2] || "") : "");
    q.innerHTML = s ? `<b>${s.apercu ? "Aperçu prof" : esc(s.nom)}</b><br>${esc(SIP.niveau(s.niveau).nom)}` : `<a href="prof.html">Espace professeur</a>`;
    const page = location.hash.replace(/^#\/?/, "").split("/")[0];
    if (SIP.menu) SIP.menu.poser(s && !CADRE ? s.niveau : "", page === "cours" && s && /^(BTS|2SI)/.test(s.niveau) ? "index.html#/cours" : ICI[page] || "");
  }

  // État des fiches adoptées, enrichi du contenu
  function fichesSuivies() {
    const auj = ETAT.aujourdhui || SIP.aujourdhui();
    return (ETAT.fiches || []).map((f) => {
      const c = SIP.FICHES[f.fiche_id]; if (!c) return null;
      const jour = SIP.joursEntre(f.adoptee_le, auj) + 1;
      return Object.assign({}, f, { contenu: c, jour, active: jour <= SIP.CYCLE, ancree: jour > SIP.CYCLE });
    }).filter(Boolean);
  }
  function serie() { // jours consécutifs de lecture
    const jours = new Set(ETAT.jours_lecture || []); let d = SIP.aujourdhui(), n = 0;
    if (!jours.has(d)) d = SIP.ajouterJours(d, -1);
    while (jours.has(d)) { n++; d = SIP.ajouterJours(d, -1); }
    return n;
  }
  async function chargerEtat() {
    try { ETAT = await SIP.api.etat(); if (ETAT && Array.isArray(ETAT.historique)) ETAT.historique = ETAT.historique.filter((h) => h.type !== "devoir_debut"); }   // « devoir_debut » : simple témoin de départ d'un devoir noté
    catch (e) {
      if (e.message === "SESSION_EXPIREE") { SIP.session.clear(); location.hash = "#/"; throw e; }
      if (!ETAT) ETAT = { fiches: [], historique: [], jours_lecture: [], hebdo_fait: false, aujourdhui: SIP.aujourdhui(), horsLigne: true };
    }
    return ETAT;
  }
  async function ecrire(f, a) {
    try { const ok = await SIP.ecrire(f, a); banniere(); return ok; }
    catch (e) { if (e.message === "SESSION_EXPIREE") { alert("Ta session a expiré : reconnecte-toi."); SIP.session.clear(); location.hash = "#/"; } throw e; }
  }

  // ---------------- Vues ----------------
  // L'accueil : le paysage de Papara coté comme un dessin technique (assets/decor.js), puis une porte par classe
  const decor = (niv) => (SIP.decor ? SIP.decor.bandeau(niv) : "");
  // les images (assets/vignettes.js, chargées avec le contenu de la classe) : en tête d'une carte, ou petite, au début d'une ligne ;
  // une par notion du bac, par série, par outil. Sans elles, la carte garde son texte et son icône.
  const vue = (id) => (SIP.vignette ? SIP.vignette.tete(id) : ""), vueMini = (id) => (SIP.vignette ? SIP.vignette.ligne(id) : "");
  function vueAccueil() {
    const porte = (id, nom, txt) => `<a class="porte" data-classe="${id}" href="#/connexion/${id}"><span class="porte-img">${decor(id)}</span><span class="porte-t"><b>${nom}</b><span>${txt}</span></span></a>`;
    const bts = (an, txt) => `<div class="porte bts" data-classe="BTS${an}"><span class="porte-img">${decor("BTS" + an)}</span><div class="porte-t"><b>BTS Électrotechnique ${an}<sup>${an === 1 ? "re" : "e"}</sup> année</b><span>${txt}</span>
        <div class="porte-opt"><a href="#/connexion/BTS${an}-STI">Option STI<small>conception et réalisation</small></a><a href="#/connexion/BTS${an}-ADM">Option ADM<small>analyse et maintenance</small></a></div></div></div>`;
    $app.innerHTML = `<div class="accueil-une">${SIP.decor ? SIP.decor.panorama() : ""}</div>
      <div class="accueil-titre"><h1>Apprendre l'ingénierie à Papara</h1><p>Choisis ta classe pour retrouver tes cours, tes entraînements notés et tes projets.</p></div>
      <div class="portes">
        ${porte("2SI", "Seconde SI", "Conçois, imprime et fais voler ton planeur")}
        ${porte("1SI", "Première SI", "Comprends comment marche un système")}
        ${porte("TSI", "Terminale SI", "Prépare chaque DS, puis l'écrit du bac")}
        ${bts(1, "Les bases du métier : puissances, régimes de neutre, schémas à câbler et à simuler")}
        ${bts(2, "L'épreuve E4, les systèmes du labo et ton projet, étape par étape")}
      </div>
      <div id="accueil-prof"></div>`;
    SIP.statutProf().then(async (st) => { const z = () => document.getElementById("accueil-prof"); if (st !== "oui" || !z()) return; await SIP.charger("TSI"); if (z()) z().innerHTML = `<h2>Mode professeur</h2>` + (SIP.flash ? SIP.flash.carteProf() : "") + carteApercu(); }).catch(() => {});
  }
  // Les 7 filières, pour entrer en aperçu d'un clic
  function carteApercu(titre) {
    return `<section class="carte apercu-carte">
      <div class="eyebrow">Mode professeur</div><h2>${titre || "Voir le site comme un élève"}</h2>
      <p class="discret">Sans compte élève : choisis une filière. Tout fonctionne comme pour un élève (séries, fiches, révisions, bac SI, E4), mais rien n'est transmis : les essais restent dans ce navigateur et n'apparaissent pas dans ton suivi.</p>
      <div class="apercu-niveaux">${SIP.NIVEAUX.map((n) => `<a class="btn sec" href="#/apercu/${n.id}">${esc(n.nom)}</a>`).join("")}</div></section>`;
  }
  async function vueApercu(niveau) {
    $app.innerHTML = `<p class="discret">Vérification de l'accès professeur…</p>`;
    const st = await SIP.statutProf();
    if (st !== "oui") {
      $app.innerHTML = `<div class="carte" style="max-width:600px"><h1>Aperçu réservé au professeur</h1>
        <p>${st === "inconnu" ? "Impossible de vérifier ton accès professeur (pas de réseau ?). Réessaie dans un instant." : "L'aperçu permet au professeur de voir le site comme un élève de chaque filière, sans compte élève. Connecte-toi d'abord à l'espace professeur <b>dans ce navigateur</b> (une seule fois : la connexion est gardée), puis reviens ici."}</p>
        <div class="rang"><a class="btn" href="prof.html">Espace professeur</a><a class="btn sec" href="#/">Accueil</a>${st === "inconnu" ? `<button class="btn sec" type="button" id="re">Réessayer</button>` : ""}</div></div>`;
      const re = document.getElementById("re"); if (re) re.onclick = () => vueApercu(niveau);
      return;
    }
    if (niveau && SIP.niveau(niveau)) { SIP.apercu.demarrer(niveau); ETAT = null; aller("#/tableau"); return; }
    $app.innerHTML = carteApercu("Aperçu élève : choisis une filière") + `<p class="pied"><a href="prof.html">← Espace professeur</a></p>`;
  }

  function vueConnexion(niveau) {
    const n = SIP.niveau(niveau); if (!n) return (location.hash = "#/");
    $app.innerHTML = `<p><a href="#/">← Changer de classe</a></p>
      <div class="cx"><div class="cx-img">${decor(n.id)}</div><div class="cx-f">
        <h1>${esc(n.nom)}</h1><p class="discret">Entre l'identifiant et le code donnés par ton professeur.</p>
        <form id="f-cx" autocomplete="off">
          <label for="nom">Identifiant</label>
          <input id="nom" required autocapitalize="off" spellcheck="false" placeholder="donné par ton professeur">
          <label for="pin">Code secret</label>
          <input id="pin" required inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" type="password" placeholder="4 chiffres">
          <div style="margin-top:16px"><button class="btn">Se connecter</button></div>
          <div class="erreur" id="err"></div>
        </form></div>
      </div>`;
    document.getElementById("nom").focus();
    document.getElementById("f-cx").onsubmit = async (ev) => {
      ev.preventDefault();
      const err = document.getElementById("err"); err.textContent = "";
      const btn = ev.target.querySelector("button"); btn.disabled = true;
      try {
        const r = await SIP.api.connexion(niveau, document.getElementById("nom").value, document.getElementById("pin").value);
        if (!r.ok) { err.textContent = r.erreur === "BLOQUE" ? "Trop d'essais. Réessaie dans 10 minutes." : "Identifiant ou code incorrect."; return; }
        SIP.session.set({ jeton: r.jeton, eleve_id: r.eleve_id, nom: r.nom, niveau: r.niveau });
        ETAT = null; if (CADRE) aller(CADRE_CIBLE); else location.hash = "#/tableau";          // dans le projet : on reprend la série demandée
      } catch (e) { err.textContent = "Connexion impossible (réseau ?). " + e.message; }
      finally { btn.disabled = false; }
    };
  }

  // correction du flash du jour montrée ou non par le prof (assets/flash.js)
  const majFlash = (s) => (SIP.flash && s && SIP.flash.concerne(s.niveau) ? SIP.flash.majCorrigees() : null);
  async function vueTableau() {
    const s = SIP.session.get();
    $app.innerHTML = `<p class="discret">Chargement…</p>`;
    await Promise.all([chargerEtat(), majFlash(s)]);
    const fs = fichesSuivies();
    const aLire = fs.filter((f) => f.active && !f.lu_aujourdhui).length;
    const actives = fs.filter((f) => f.active).length, ancrees = fs.filter((f) => f.ancree).length;
    const sr = serie();
    const hist = ETAT.historique || [];
    const modules = SIP.modulesDu(s.niveau);

    const suivi = `<aside>${carteNotes(hist)}${carteRevisions(fs, aLire, actives, ancrees, sr, modules, hist)}${s.niveau === "TSI" ? dsPasses(hist) : ""}</aside>`;
    const debut = `${ETAT.horsLigne ? `<p class="erreur">Hors ligne : affichage partiel.</p>` : ""}<div id="appli-bandeau"></div><div id="sig-nouvelles"></div>${SIP.flash ? SIP.flash.tuile(s.niveau, hist) : ""}`;
    const pied = `<p class="pied">${boutonDeco()}</p>`;

    if (s.niveau === "TSI" && SIP.BAC) {
      // Terminale : une seule chose à voir, le prochain DS et sa préparation ; à côté, ses notes, ses révisions et le DS d'avant ; tout le reste est replié
      $app.innerHTML = `${uneTSI(s, hist)}${debut}
      ${friseDS(hist)}
      <div class="deux"><div>${prochainDS(hist)}</div>${suivi}</div>
      ${cartesRobots(hist)}
      <details class="sequence plus"><summary><span>Aller plus loin</span><span class="discret">révision du jour, parcours, sujet blanc, toutes les notions</span></summary>
        <div class="plus-in">
          ${outilsBac(hist)}
          ${notionsBac(hist)}
          <div id="mes-sig"></div>
          <h2>Questions de cours rapides <span class="discret">QCM des chapitres et mini-fiches</span></h2>
          <details class="sequence rapides"><summary><span>Ouvrir les questions de cours</span><span class="discret">${pluriel(modules.length, "module")}</span></summary>
            <div class="rapides-in">${blocsModules(modules, hist, true)}</div></details>
        </div></details>${pied}`;
    } else if (/^BTS/.test(s.niveau)) {
      $app.innerHTML = `${uneBTS(s, hist, modules)}${debut}
      ${tableauBTS(s, hist, modules)}
      <div class="moitie">${carteNotes(hist)}${carteRevisions(fs, aLire, actives, ancrees, sr, modules, hist)}</div>${pied}`;
    } else {
      $app.innerHTML = `${s.niveau === "2SI" ? unePlaneur(s, hist) : uneCours(s, hist, modules)}${debut}
      ${/^[12]SI$/.test(s.niveau) ? cartesRobots() : ""}${s.niveau === "2SI" ? cartesDefis(hist) : ""}
      <div class="deux"><div>${blocsModules(modules, hist)}</div>${suivi}</div>${pied}`;
    }
    document.getElementById("deco").onclick = () => {
      if (SIP.apercu.actif()) { SIP.apercu.quitter(); ETAT = null; aller(SIP.session.get() ? "#/tableau" : "#/"); return; }
      SIP.session.clear(); ETAT = null; location.hash = "#/";
    };
    if (SIP.appli) SIP.appli.bandeau(document.getElementById("appli-bandeau"));
    if (s.niveau === "TSI") afficherMesSignalements();
    if (/^[1T]SI$/.test(s.niveau) && SIP.charger.serie) SIP.charger.derriere(SIP.charger.serie(s.niveau), ...(s.niveau === "TSI" ? ["fiche", "cours"] : []));          // derrière : les dessins des séries, puis les fiches et les cours
    const L = $app.querySelector(".ds-frise-l"), pr = L && L.querySelector(".prochain");   // au téléphone, la ligne des DS s'ouvre sur le prochain
    if (pr && L.scrollWidth > L.clientWidth) L.scrollLeft = Math.max(0, pr.parentElement.offsetLeft - 60);
  }

  // ---------- le grand bandeau (22 décembre) : bonjour, la prochaine chose à faire, la semaine ----------
  const jourTahiti = (x) => new Date(x).toLocaleDateString("en-CA", { timeZone: "Pacific/Tahiti" });
  function semaine(hist) {          // un rond par jour, plein les jours où l'élève a travaillé
    const auj = SIP.aujourdhui(), rang = (new Date(auj + "T12:00:00Z").getUTCDay() + 6) % 7, lundi = SIP.ajouterJours(auj, -rang);
    const E = hist.filter((h) => jourTahiti(h.fait_le) >= lundi), faits = new Set([...(ETAT.jours_lecture || []), ...E.map((h) => jourTahiti(h.fait_le))]);
    const J = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
    return `<div class="semaine"><ol aria-label="Ma semaine">${J.map((j, k) => { const ok = faits.has(SIP.ajouterJours(lundi, k)); return `<li class="${ok ? "fait" : ""}${k === rang ? " auj" : ""}" title="${j}${ok ? " : tu as travaillé" : ""}">${j[0].toUpperCase()}</li>`; }).join("")}</ol>
      <span>${E.length ? `${pluriel(E.length, "entraînement")} cette semaine` : "Rien encore cette semaine"}</span></div>`;
  }
  const une = (s, quoi, act, hist, id) => `<section class="une"${id ? ` id="${id}"` : ""}><div class="une-txt"><h1>${salut(s)}</h1>${quoi}${act ? `<div class="une-act">${act}</div>` : ""}${semaine(hist)}</div><div class="une-img">${decor(s.niveau)}</div></section>`;
  function uneTSI(s, hist) {
    const x = listeDS().find((d) => d.prochain);
    if (!x) return une(s, `<p class="une-quoi">Tous les DS de l'année sont passés. Il reste l'écrit du bac : entraîne-toi sur les notions qui tombent le plus.</p>`, `<a class="btn" href="${PAGE_BAC}">S'entraîner pour le bac</a>`, hist);
    const E = etapesDS(x.ds, x.notions, hist), c = E.find((e) => e.open && !e.ok && !e.libre) || E.find((e) => e.open && !e.ok);
    const act = c ? `<a class="btn" href="${c.lien}">${c.defi ? "Relever le défi" : c.revanche ? "Prendre ma revanche" : `${c.best !== null ? "Reprendre" : "Commencer"} l'étape ${c.k} : ${esc(c.t.charAt(0).toLowerCase() + c.t.slice(1))}`}</a>` : `<a class="btn" href="${PAGE_BAC}">Continuer à m'entraîner</a>`;
    return une(s, `<p class="une-quoi">${esc(x.ds)} ${quandDS(x) === "aujourd'hui" || quandDS(x) === "demain" ? `<b>${quandDS(x)}</b>` : `<b>${esc(jourLong(x.date))}</b>, ${quandDS(x)}`} : ${esc(x.notions.map((n) => labCourt(n.lab).toLowerCase()).join(", "))}.</p>`, `${act}<a class="une-lien" href="#/ds/${x.id}">Tout sur ce DS</a>`, hist);
  }
  // le module à faire : celui où la meilleure note reste sous 12, sinon le premier jamais fait
  function moduleConseille(modules, hist) {
    const N = modules.map((m) => { const e = hist.filter((h) => h.module === m.id); return { m, n: e.length, best: e.reduce((b, h) => Math.max(b, sur20(h.score, h.score_max)), -1) }; });
    return N.filter((x) => x.n && x.best < 12).sort((a, b) => a.best - b.best)[0] || N.find((x) => !x.n) || null;
  }
  function uneCours(s, hist, modules) {
    const x = moduleConseille(modules, hist);
    if (!x) return une(s, `<p class="une-quoi">Tu as fait tous les entraînements de ta classe. Refais ceux où ta note est la plus basse : les valeurs changent à chaque essai.</p>`, `<a class="btn" href="#/historique">Voir mes notes</a>`, hist);
    return une(s, `<p class="une-quoi">${x.n ? `À reprendre : <b>${esc(x.m.titre)}</b>. Ta meilleure note est ${SIP.nb(x.best, 3)}/20.` : `À faire : <b>${esc(x.m.titre)}</b>, ${nbQ([x.m])} questions corrigées.`}</p>`, `<a class="btn" href="#/module/${x.m.id}">${x.n ? "Reprendre l'entraînement" : "Commencer l'entraînement"}</a>`, hist);
  }
  function uneBTS(s, hist, modules) {
    const d = /^BTS2/.test(s.niveau) ? devoirSuivant(hist) : null;
    if (d && d.suiv) return une(s, `<p class="une-quoi">Prochain devoir noté : <b>${esc(d.serie.titre)}</b>, niveau ${d.suiv.niveau}${d.suiv.nomNiveau ? ` (${esc(d.suiv.nomNiveau.toLowerCase())})` : ""}. ${d.nR ? `Tu as rendu ${d.nR} devoir${d.nR > 1 ? "s" : ""} sur ${d.nT}.` : "Tes valeurs ne sont pas celles du voisin."}</p>`,
      `<a class="btn" href="entrainements/bts-e4.html#/devoirs/${d.serie.id}">Ouvrir le devoir</a><a class="une-lien" href="entrainements/bts-projets.html">Mon projet</a>`, hist);
    return uneCours(s, hist, modules);
  }
  // les notes récentes : une barre par essai (la plus récente à droite), le trait à 16, puis les trois dernières
  function carteNotes(hist) {
    const N = hist.filter((h) => h.score !== null && h.score_max && !(SIP.flash && !SIP.flash.noteVisible(h.module)));
    const nom = (x) => x.titre || (SIP.module(x.module) || {}).titre || x.module;
    return `<div class="carte carte-notes"><h2>Mes notes</h2>${N.length ? `<div class="notes-g" role="img" aria-label="Mes ${Math.min(12, N.length)} dernières notes sur 20">${N.slice(0, 12).reverse().map((x) => { const n = sur20(x.score, x.score_max); return `<i class="${SIP.appreciation(n).cls}" style="height:${Math.max(4, n * 5)}%" title="${esc(nom(x))} : ${SIP.nb(n, 3)}/20, le ${SIP.fmtDate(x.fait_le)}"></i>`; }).join("")}</div>
      <ul class="notes-l">${N.slice(0, 3).map((x) => `<li><span>${esc(nom(x))}</span>${etiquetteNote(x.score, x.score_max)}</li>`).join("")}</ul><p style="margin:8px 0 0"><a href="#/historique">Toutes mes notes (${hist.length})</a></p>` : `<p class="vide">Tes notes s'afficheront ici après ton premier entraînement.</p>`}</div>`;
  }
  function carteRevisions(fs, aLire, actives, ancrees, sr, modules, hist) {
    const L = (href, t, d, e, c) => `<li><a href="${href}"><span><b>${t}</b><small>${d}</small></span>${e ? `<span class="etiquette ${c || ""}">${e}</span>` : ""}</a></li>`;
    return `<div class="carte"><h2>Mes révisions</h2><ul class="rev-l">
      ${L("#/fiches", "Fiches du jour", actives ? (sr > 1 ? `${sr} jours de suite` : "deux minutes, de tête") : "elles arrivent après un entraînement", actives ? (aLire ? `${aLire} à lire` : "lues") : "", aLire ? "alerte" : "ok")}
      ${L("#/hebdo", "Révision de la semaine", "un mélange de toutes tes fiches", ETAT.hebdo_fait ? "faite" : fs.length ? "à faire" : "", ETAT.hebdo_fait ? "ok" : "alerte")}
      ${L("#/mes-fiches", "Mes fiches", `${actives} en cours, ${ancrees} ancrée${ancrees > 1 ? "s" : ""}`, String(actives + ancrees))}
      ${aComp(SIP.session.get().niveau) ? ((n) => L("#/competences", "Mes compétences", "où j'en suis, et quoi refaire", n ? `${n} fragile${n > 1 ? "s" : ""}` : "", "alerte"))(Object.values(SIP.bilanComp(SIP.session.get().niveau, hist)).filter((c) => c.moy !== null && c.moy < 12).length) : ""}
    </ul></div>`;
  }

  // Seconde SI : le projet planeur (entrainements/2si-planeur.html) et l'avancement des trois séries notées qui vont avec.
  // La mission du moment et « Continuer → », qui ouvre la page droit sur elle (#continuer, 4 décembre) : ce que la page a noté
  // sur cet appareil (sip_2si_planeur_points), puis le compte s'il est plus récent (le travail fait sur un autre appareil).
  const couleurOk = (c) => (/^#[0-9a-f]{6}$/i.test(String(c || "")) ? c : null);
  function avionMini(pl) {          // un petit planeur à ses couleurs (le fuselage, l'aile)
    const f = couleurOk(pl && pl.cf) || "#1d4f9c", a = couleurOk(pl && pl.ca) || "#f08c00";
    return `<svg class="tp-avion" viewBox="0 0 48 24" width="42" height="21" aria-hidden="true"><path d="M3 15 L39 9 L43 2 L46 2 L45 10 L5 17 Z" fill="${f}"/><path d="M16 12.5 L29 4 L34 5 L24 13 Z" fill="${a}" opacity=".8"/><path d="M17 14 L34 20 L28.5 21.5 L15.5 15 Z" fill="${a}"/></svg>`;
  }
  function missionPlaneur(m, pl, faites, nb) {
    if (!m || !m.n) return `<p>Ton projet de l'année : un planeur imprimé en 3D, qui doit aller <b>le plus loin possible</b>. Tu le dessines, tu le testes au simulateur, tu le lances.</p>`;
    return `<p class="tp-m"><b>Mission ${m.n} sur ${m.total}</b>${m.etape ? `, étape ${m.etape}${m.titre ? " : " + esc(m.titre) : ""}` : ""}</p>${m.t ? `<p class="tp-t">${esc(m.t)}</p>` : ""}${pl && pl.nom ? `<p class="tp-pl">${avionMini(pl)}<span>Ton planeur « ${esc(pl.nom)} »</span></p>` : ""}`;
  }
  function unePlaneur(sx, hist) {
    const ids = ["2si-pl-vol", "2si-pl-onshape", "2si-pl-essais"];
    const faites = ids.filter((id) => hist.some((h) => h.module === id)).length;
    // la note du moment, calculée par la page du projet (entrainements/2si-planeur/points.js) la dernière fois qu'il l'a ouverte ici
    let P = null; try { P = JSON.parse(localStorage.getItem("sip_2si_planeur_points")); } catch (e) { P = null; }
    const s = SIP.session.get(), aMoi = !!P && (!P.qui || !s || P.qui === s.eleve_id);
    const note = aMoi && typeof P.note === "number" && isFinite(P.note) ? P.note : null, m = aMoi && P.m && P.m.n ? P.m : null, pl = aMoi && P.pl ? P.pl : null;
    if (s && !s.apercu) setTimeout(() => majTuilePlaneur(aMoi ? +P.t || 0 : 0, faites, ids.length), 0);
    return une(sx, `<div class="une-quoi" id="tuile-planeur-m">${missionPlaneur(m, pl, faites, ids.length)}</div>`,
      `<a class="btn" href="entrainements/2si-planeur.html#continuer">${m ? "Continuer ma mission" : "Ouvrir mon projet"}</a>${note != null ? `<span>Ma note du moment : <b>${note.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}/20</b></span>` : ""}`, hist, "tuile-planeur");
  }
  async function majTuilePlaneur(tLocal, faites, nb) {          // le travail fait sur un autre appareil : le compte le donne
    if (!SIP.api.projetEtat) return;
    let r; try { r = await SIP.api.projetEtat(); } catch (e) { return; }
    const p = r && r.etat && r.etat.planeur, R = p && p.r; if (!R || !R.m || !(+p.t > tLocal)) return;          // le compte n'est pas plus récent que cet appareil
    const el = document.getElementById("tuile-planeur-m"); if (!el) return;
    el.innerHTML = missionPlaneur(R.m, R.pl || (R.planeur ? { nom: R.planeur } : null), faites, nb);
    const b = document.querySelector("#tuile-planeur .btn"); if (b) b.textContent = "Continuer ma mission";
  }

  // Bancs d'essai (contenu/bancs.js) : la meilleure note, et celui qui prépare un DS, sous les notions de ce DS
  const meilleurBanc = (hist, b) => { const E = hist.filter((h) => h.type === "externe" && (b ? h.module === b.module : /^banc-/.test(h.module || ""))); return E.length ? Math.max(...E.map((h) => sur20(h.score, h.score_max))) : null; };
  function ligneBanc(ds, hist) {
    return (SIP.BANCS_ESSAI || []).concat(SIP.ACTIVITES || []).filter((x) => x.ds === ds).map((b) => {
      const m = meilleurBanc(hist, b), banc = /^banc-/.test(b.module);
      return `<a class="par-essai" href="${b.page}">${SIP.vignette ? SIP.vignette.tete(banc ? "banc" : b.image) : ""}<span class="pe-t"><b>${banc ? "Par l'expérience : " + esc(b.titre.replace(/^L/, "l")) : esc(b.titre)}</b><span class="discret">${esc(b.quoi)}</span></span><span class="btn sec${m !== null ? " fait" : ""}">${m !== null ? `✓ Refaire <small>${SIP.nb(m, 3)}/20</small>` : banc ? "Ouvrir le banc" : "Commencer"}</span></a>`;
    }).join("");
  }
  // Lycée SI (Terminale, Première, Seconde) : la page Robots (entrainements/robots.html), pour programmer le robot
  // Keyestudio, la Maqueen, le Mecanum, le mBot ou le Rover avec MakeCode sans quitter le site (blocs Robot en français, tutoriel sumo)
  // En Terminale (hist donné), le banc d'essai de l'épreuve pratique vient en premier.
  function cartesRobots(hist) {
    const d = (n) => (SIP.decor ? SIP.decor.scene(n) : ""), m = hist ? meilleurBanc(hist) : null;
    const banc = hist && (SIP.BANCS_ESSAI || []).length ? `<a class="image" href="entrainements/banc-essai.html"><span class="image-d">${d("banc")}</span><span class="image-t"><b>Épreuve pratique</b>
        <span class="discret">Un quart de ta note de SI : mesure sur un banc, compare à la simulation, conclus.${m !== null ? ` Meilleure note : ${SIP.nb(m, 3)}/20.` : ""}</span><span class="suite">Ouvrir le banc d'essai</span></span></a>` : "";
    // Terminale : « À toi de tracer » (entrainements/tracer.html), les flèches des documents réponses du bac
    const T = hist ? (SIP.ACTIVITES || []).filter((x) => /^tracer-/.test(x.module)).map((x) => [x.bouton.replace(/^Trace les /, ""), meilleurBanc(hist, x)]).filter((x) => x[1] !== null) : [];
    const tracer = hist ? `<a class="image" href="entrainements/tracer.html"><span class="image-d">${d("tracer-forces")}</span><span class="image-t"><b>À toi de tracer</b>
        <span class="discret">Forces, vitesses, accélérations : trace-les au doigt, le site vérifie chaque flèche.${T.length ? ` Meilleure note : ${T.map((x) => `${x[0]} ${SIP.nb(x[1], 3)}/20`).join(", ")}.` : ""}</span><span class="suite">Tracer</span></span></a>` : "";
    // le modèle multiphysique (entrainements/multiphysique.html) : Première et Terminale ; Schéma simu à côté, en Terminale
    const niv = (SIP.session.get() || {}).niveau, multi = niv === "2SI" ? "" : `<a class="image" href="entrainements/multiphysique.html"><span class="image-d">${d("multi")}</span><span class="image-t"><b>Modèle multiphysique</b>
        <span class="discret">Batterie, moteur, réducteur, roue : relie les blocs, simule, lis les courbes.${hist ? " Neuf missions notées." : ""}</span><span class="suite">Ouvrir l'atelier</span></span></a>`;
    const schema = hist ? `<a class="image" href="entrainements/schemas.html"><span class="image-d">${d("schema")}</span><span class="image-t"><b>Schéma simu</b>
        <span class="discret">Dessine un circuit avec les symboles normalisés, puis mets-le sous tension.</span><span class="suite">Ouvrir l'atelier</span></span></a>` : "";
    return `<div class="images images-r">${banc}${tracer}${multi}<a class="image" href="entrainements/robots.html"><span class="image-d">${d("robots")}</span><span class="image-t"><b>Programmer ton robot</b>
        <span class="discret">Les blocs en français pour ton robot, le tutoriel sumo en cinq missions, le simulateur.</span><span class="suite">Ouvrir l'atelier robots</span></span></a>
      <a class="image" href="entrainements/telecommande.html"><span class="image-d">${d("telecommande")}</span><span class="image-t"><b>Piloter avec ton téléphone</b>
        <span class="discret">Ton robot a le programme Télécommande : touche son nom et conduis.</span><span class="suite">Prendre la télécommande</span></span></a>${schema}</div>`;
  }

  // Seconde : les deux défis d'une séance (entrainements/2si-defis.html, 22 décembre) et les trois défis sans ordinateur (2si-defis-papier.html), un par champ du programme
  function cartesDefis(hist) {
    const t = (id, img, nom, x) => { const n = hist.filter((h) => h.module === "2si-defi-" + id && h.score_max).reduce((b, h) => Math.max(b, sur20(h.score, h.score_max)), -1);
      return `<a class="image" href="entrainements/2si-defis.html#/${id}"><span class="image-d">${SIP.decor ? SIP.decor.scene(img) : ""}</span><span class="image-t"><b>${nom}</b><span class="discret">${x}${n >= 0 ? ` Meilleure note : ${SIP.nb(n, 3)}/20.` : ""}</span><span class="suite">${n >= 0 ? "Refaire le défi" : "Relever le défi"}</span></span></a>`; };
    return `<h2>Les défis <span class="discret">une séance chacun, à deux</span></h2><div class="images images-r">${t("vaa", "pirogue", "La pirogue solaire", "Quel moteur, quelle batterie, quels panneaux pour livrer des fruits au motu ?")}${t("riviere", "riviere", "La rivière qui prévient", "Régler une alerte micro:bit qui sonne à temps, et jamais pour rien.")}<a class="image" href="entrainements/2si-defis-papier.html"><span class="image-d">${SIP.decor ? SIP.decor.scene("papier") : ""}</span><span class="image-t"><b>Trois défis sans ordinateur</b><span class="discret">Une tour en papier, un pont en spaghettis, un colis qui tombe lentement.</span><span class="suite">Voir les fiches</span></span></a></div>`;
  }

  // ---------- BTS : le tableau de bord rangé par année (27 nov. 2026) ----------
  // BTS 2, puis BTS 1 : dans chaque année, les possibilités du site en tuiles côte à côte, chacune avec son icône, puis
  // les questions de cours de l'année. Un étudiant de BTS 2 garde sa 1re année pour réviser : les questions de cours
  // de BTS 1 de son option (BTS2-STI → BTS1-STI) lui sont ouvertes (moduleOuvert). Icônes dessinées ici (SVG, trait).
  const IC = {
    devoir: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5v-1a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1"/><path d="M8.5 13l2.3 2.3 4.7-4.8"/>',
    projet: '<path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 11h18"/>',
    e4: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M12 2.5V6M18.3 6.7l1.6-1.6"/>',
    proba: '<path d="M3.5 20.5h17"/><rect x="5" y="12" width="3.4" height="8.5" rx="1"/><rect x="10.3" y="6.5" width="3.4" height="14" rx="1"/><rect x="15.6" y="9.5" width="3.4" height="11" rx="1"/><path d="M5.5 8.5l4.5-4 4 2.5 5-3.5"/>',
    panne: '<path d="M13.5 2.5L6 13h5.5l-1 8.5L18 11h-5.5z"/>',
    station: '<path d="M3.5 9.5v8.5a1.5 1.5 0 0 0 1.5 1.5h4.5a1.5 1.5 0 0 0 1.5-1.5V9.5M13.5 9.5v8.5a1.5 1.5 0 0 0 1.5 1.5h4.5a1.5 1.5 0 0 0 1.5-1.5V9.5"/><path d="M3.5 14h7M13.5 12.5h7"/><path d="M8 9.5V5.5h8.5v4"/><circle cx="12.2" cy="5.5" r="1.6"/>',   // deux cuves, la pompe entre les deux
    salle: '<path d="M6.5 14.3V5.2a2 2 0 0 1 4 0v9.1a3.4 3.4 0 1 1-4 0z"/><path d="M8.5 9.5v6.6"/><circle cx="17.3" cy="12" r="4.6"/><path d="M17.3 12V7.6M17.3 12l3.8 2.2M17.3 12l-3.8 2.2"/>',   // le thermomètre et le ventilateur
    harmo: '<path d="M2.5 9.5c1.3-4.6 3-4.6 4.2 0s2.9 4.6 4.2 0"/><path d="M3 20.5h18.5"/><path d="M14.5 20.5V5.5M17.5 20.5v-7M20.5 20.5v-4"/>',   // une sinusoïde et son spectre (Harmotris)
    monte: '<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M12 2.5v4"/><rect x="8" y="6.5" width="8" height="7" rx="1"/><path d="M9.5 17.5l2.5-2 2.5 2"/>',   // la gaine, le câble, la cabine, une flèche (monte-charge)
    planning: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M7 13.5h5M10 17h6"/>',
    docs: '<path d="M13.5 3h-7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4.5"/><path d="M13.5 3l5 5h-5z"/><path d="M8 10h3.5M8 13.5h2.5"/><circle cx="15.8" cy="15.8" r="3.2"/><path d="M18.2 18.2L21 21"/>',
    schema: '<path d="M12 2.2v5M12 12.4L7.2 7.6M12 12.4v1.3"/><rect x="6.5" y="13.7" width="11" height="5" rx=".7"/><path d="M12 18.7v3.1"/>',   // contact à fermeture, puis bobine
    qc: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/><path d="M9.9 7.9a2.1 2.1 0 1 1 2.9 1.9c-.5.2-.8.7-.8 1.2v.3M12 13.3h.01"/>',
    fiches: '<rect x="3.5" y="6.5" width="13" height="14" rx="2"/><path d="M7.5 6.5v-1a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2"/><path d="M7 11.5h6M7 15h4"/>',
    hebdo: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 14.8l2 2 4-4"/>',
    mesfiches: '<path d="M5 19.5v-15A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5zm0 0A1.5 1.5 0 0 0 6.5 21H19"/><path d="M9 7.5h6M9 11h4"/>'
  };
  // une tuile : o.titre, o.sous et o.info sont déjà en HTML sûr (échappés par l'appelant)
  // o.vg : son image (assets/vignettes.js) ; à défaut, son icône o.ic
  const tuileOutil = (o) => { const v = o.vg ? vue(o.vg) : ""; return `<a class="outil${v ? " a-img" : ""}${o.etat ? " " + o.etat : ""}" href="${o.href}"${o.id ? ` id="${o.id}"` : ""}>
      ${v || `<span class="outil-ic${o.t ? " " + o.t : ""}" aria-hidden="true"><svg viewBox="0 0 24 24">${IC[o.ic]}</svg></span>`}
      ${o.sur ? `<span class="outil-sur">${o.sur}</span>` : ""}<b>${o.titre}</b><span class="discret"${o.idTxt ? ` id="${o.idTxt}"` : ""}>${o.sous}</span>
      ${o.info ? `<span class="outil-etat">${o.info}</span>` : ""}</a>`; };
  const optionDe = (n) => (/-(STI|ADM)$/.exec(n || "") || [])[1] || "";
  const modulesRevision = (n) => (/^BTS2-/.test(n || "") ? SIP.modulesDu("BTS1-" + optionDe(n)).filter((m) => !m.niveaux.includes(n)) : []);
  const moduleOuvert = (m, n) => !!m && (m.niveaux.includes(n) || modulesRevision(n).some((x) => x.id === m.id));
  // les unités d'épreuve du BTS Électrotechnique (référentiel 2020) : chaque outil, et chaque module de questions de cours,
  // sous la sienne (2 décembre) ; une unité sans rien pour l'élève n'est pas affichée. Modules : option ADM et systèmes du labo
  // (le Ciné 3S, 4 décembre : les deux options) → U51, le reste → U4.
  const UNITES_BTS = [
    { id: "U4", nom: "Conception, étude préliminaire", sous: "Épreuve écrite E4, 4 h" },
    { id: "U51", nom: "Analyse, diagnostic, maintenance", sous: "CCF sur les systèmes du labo" },
    { id: "U52", nom: "Conduite de projet, de chantier", sous: "CCF" },
    { id: "U6", code: "U61 et U62", nom: "Projet", sous: "U61 : conception, étude détaillée. U62 : réalisation, mise en service" }
  ];
  const uniteModule = (m) => m.unite || (/option adm|systèmes du labo/i.test(m.sequence || "") ? "U51" : "U4");          // m.unite : l'épreuve écrite dans le module
  function tableauBTS(s, hist, modules) {
    const bts2 = /^BTS2/.test(s.niveau), opt = optionDe(s.niveau);
    const T = { U4: [], U51: [outilStation, outilSalle, outilHarmotris, outilMonteCharge, outilDepannages, outilDossier].map((f) => f(s, hist)), U52: [], U6: [] }, Q = { U4: [], U51: [], U52: [], U6: [] };
    if (bts2) { T.U4.push(outilPronostic(), outilE4(hist), outilDevoirs(hist), outilDocsU4()); T.U52.push(outilChantier(hist), outilDocsChantier(), outilPlanning()); T.U6.push(outilProjet()); }
    else { T.U4.push(outilBasesE4(hist), outilDocsU4()); T.U52.push(outilChantier(hist), outilDocsChantier()); }
    if (bts2) T.U6.push(...outilsOral(), outilSchemas(s, true, hist));   // le carnet, l'oral et l'anglais du projet, puis les défis des projets, sous U61 et U62
    modules.forEach((m) => Q[uniteModule(m)].push(m));
    let h = "";
    // l'atelier schémas tout en haut, au même niveau que les épreuves (3 décembre, demande d'Olivier) : il sert à toutes, en BTS 1
    // comme en BTS 2 ; c'est dans les épreuves qu'on voit la différence (U51 : les systèmes du labo et les dépannages ; U61 et U62 : les défis projets)
    const n = defisSchemas(s, hist), tot = +localStorage.getItem("schemas:nbdefis") || 48;
    h += `<div class="images images-r"><a class="image large" href="entrainements/schemas.html"><span class="image-d">${SIP.decor ? SIP.decor.scene("schema") : ""}</span><span class="image-t"><b>Schéma simu</b>
        <span class="discret">Dessine un schéma, câble l'automate, puis simule. Pour toutes tes épreuves : exemples, défis notés, dépannages.</span>
        <span class="suite${n ? " vu" : ""}">${n ? `${n} défi${n > 1 ? "s" : ""} réussi${n > 1 ? "s" : ""} sur ${tot} : continuer` : "Ouvrir l'atelier"}</span></span></a>
        ${tuileUsine(hist)}
        <a class="image large" href="entrainements/multiphysique.html"><span class="image-d">${SIP.decor ? SIP.decor.scene("multi") : ""}</span><span class="image-t"><b>Modèle multiphysique</b>
        <span class="discret">Du réseau à la pompe, du moteur à la charge : relie les blocs, simule, lis les courbes. Missions notées.</span>
        <span class="suite">Ouvrir l'atelier</span></span></a></div>
      <div class="h2-lien"><h2>Tes épreuves <span class="discret">${bts2 ? "BTS 2" : "BTS 1"}, option ${opt}</span></h2><span class="h2-liens"><a href="#/competences">Mes compétences</a>${idsCoursBTS().length ? `<a href="#/cours">Tous les cours</a>` : ""}</span></div>`;
    const reussies = (ms) => ms.filter((m) => hist.some((x) => x.module === m.id && sur20(x.score, x.score_max) >= 16)).length;
    let regle = true;                                      // la règle des séries se dit une fois, au premier bloc
    UNITES_BTS.forEach((U) => {
      const t = T[U.id].filter(Boolean), q = Q[U.id], nr = q.length ? reussies(q) : 0;
      if (!t.length && !q.length) return;
      h += `<section class="unite-bts"><div class="unite-tete"><h3 class="unite-titre"><span class="unite-code">${U.code || U.id}</span> ${U.nom} <span class="discret">${U.sous}</span></h3></div><div>
        ${t.length ? `<div class="outils">${t.join("")}</div>` : ""}
        ${q.length ? `<h4 class="outils-titre">${q.some((m) => coursModule(m.id)) ? "Cours et questions" : "Questions de cours"}${regle ? ` <span class="discret">${nbQ(q)} questions, −${SIP.PENALITE} points par erreur</span>` : ""}${nr ? `<span class="outils-n">${nr} sur ${q.length} à 16 ou plus</span>` : ""}</h4>${lignesCours(q, hist)}` : ""}</div></section>`;
      if (q.length) regle = false;
    });
    const rev = modulesRevision(s.niveau);
    if (bts2 && rev.length) h += `<section class="unite-bts"><div class="unite-tete"><h3 class="unite-titre">Revoir la première année <span class="discret">les bases qui retombent en BTS 2</span></h3></div>
      <details class="revoir"${rev.some((m) => hist.some((x) => x.module === m.id)) ? " open" : ""}><summary><b>${rev.length} séries de questions</b><span class="discret">${rev.map((m) => (m.court || m.titre).split(" : ")[0]).slice(0, 4).join(", ")}…</span></summary>${lignesCours(rev, hist)}</details></section>`;
    return h;
  }
  // le nombre de questions d'une série, en lettres ; « huit ou dix » quand les cours de la liste n'en ont pas tous autant
  const nbQ = (M) => [...new Set(M.map((m) => m.nbQuestions || 10))].sort((x, y) => x - y).map((n) => ({ 5: "cinq", 6: "six", 8: "huit", 10: "dix", 12: "douze" })[n] || n).join(" ou ");
  function lignesCours(ms, hist) {
    return `<div class="qc">${ms.map((m) => {
      const essais = hist.filter((x) => x.module === m.id), best = essais.reduce((b, x) => Math.max(b, sur20(x.score, x.score_max)), -1);
      const v = vueMini(m.id), rond = `<span class="mod-n ${essais.length ? SIP.appreciation(best).cls : ""}">${essais.length ? SIP.nb(best, 2) : ""}</span>`;          // l'image à gauche, le rond de la note à droite
      // avec un cours (contenu/cours-bts*.js) : deux liens sous le titre ; toute la case mène aux questions
      if (coursModule(m.id)) return `<div class="qc-l${v ? " a-img" : ""}">${v || rond}<span class="qc-t"><b><a class="qc-a" href="#/module/${m.id}">${esc(m.titre)}</a></b><span class="discret">${esc(m.description || "")}</span>
        <span class="qc-b"><a href="#/cours/${m.id}" aria-label="Cours : ${esc(m.titre)}">Cours</a><a href="#/module/${m.id}" aria-hidden="true" tabindex="-1">Questions</a></span></span>${v ? rond : ""}</div>`;
      return `<a class="qc-l${v ? " a-img" : ""}" href="#/module/${m.id}" title="${esc(m.description || "")}">${v || rond}<span class="qc-t"><b>${esc(m.titre)}</b><span class="discret">${esc(m.description || "")}</span></span>${v ? rond : ""}</a>`;
    }).join("")}</div>`;
  }
  // Schéma simu : ce que l'élève a réussi, lu dans son compte (donc sur tous ses appareils) et dans ce navigateur (clés écrites par
  // entrainements/schemas/editeur.js : un résultat pas encore envoyé compte aussi). quoi : "defi" ou "dep" ; rend { identifiant: 1 }
  function simuReussis(s, hist, quoi) {
    const P = {}, re = new RegExp("^schemas-" + quoi + "-(.+)$");
    try { Object.keys(JSON.parse(localStorage.getItem((quoi === "dep" ? "schemas:depannage:" : "schemas:progres:") + ((s && s.nom) || "local"))) || {}).forEach((k) => { P[k] = 1; }); } catch (e) { /* stockage indisponible */ }
    (hist || []).forEach((h) => { const m = h.type === "externe" && h.score > 0 && re.exec(h.module || ""); if (m) P[m[1]] = 1; });          // 0 : panne abandonnée
    return P;
  }
  // l'Usine 3D (27 décembre) : des machines en 3D à programmer ; ses réussites : modules usine-…
  function tuileUsine(hist) {
    const n = new Set((hist || []).filter((h) => h.type === "externe" && /^usine-/.test(h.module || "")).map((h) => h.module)).size;
    return `<a class="image large" href="entrainements/usine.html"><span class="image-d">${SIP.decor ? SIP.decor.scene("usine") : ""}</span><span class="image-t"><b>Usine 3D</b>
        <span class="discret">Trois machines : un tri de colis, une jonction, une trémie. Écris le programme de l'automate, regarde la machine obéir, puis cherche ses pannes.</span>
        <span class="suite${n ? " vu" : ""}">${n ? `${n} réussite${n > 1 ? "s" : ""} : continuer` : "Entrer dans l'usine"}</span></span></a>`;
  }
  const defisSchemas = (s, hist) => Object.keys(simuReussis(s, hist, "defi")).length;
  function outilSchemas(s, projets, hist) {
    const n = defisSchemas(s, hist), tot = +localStorage.getItem("schemas:nbdefis") || 48;   // l'atelier écrit le vrai nombre à sa première ouverture ; 48 défis le 4 décembre
    if (projets) {   // BTS 2, sous U61 et U62 : les défis du parcours « Projets BTS » (sa liste est gardée par l'atelier : schemas:parcours)
      let L = []; try { L = ((JSON.parse(localStorage.getItem("schemas:parcours")) || []).find((x) => x[0] === "projets") || [])[1] || []; } catch (e) { L = []; }
      const P = simuReussis(s, hist, "defi"), k = L.filter((id) => P[id]).length;
      return tuileOutil({ href: "entrainements/schemas.html#defis=projets", vg: "schemas-projets", ic: "schema", t: "t-elec", sur: "Schéma simu · défis projets", titre: "Schémas des projets",
        sous: "Télégestion, éclairage, injection, arrosage, silo : câbler, programmer, simuler.", info: L.length ? `${k} / ${L.length} défis projets réussis` : n ? `${n} / ${tot} défis réussis` : "", etat: L.length && k >= L.length ? "fait" : "" });
    }
    return tuileOutil({ href: "entrainements/schemas.html", ic: "schema", t: "t-elec", sur: "commande · puissance · automate", titre: "Schéma simu", sous: "dessiner un schéma, puis le simuler",
      info: n ? `${n} / ${tot} défis réussis` : "exemples, défis, dépannages", etat: n >= tot ? "fait" : "" });
  }
  // U51 : les dépannages de l'atelier schémas (une panne cachée dans un schéma qui marchait ; progression : schemas:depannage:<nom>)
  function outilDepannages(s, hist) {
    const n = Object.keys(simuReussis(s, hist, "dep")).length;
    const tot = +localStorage.getItem("schemas:nbdep") || 0;
    return tuileOutil({ href: "entrainements/schemas.html#depannages", vg: "panne", ic: "panne", t: "t-elec", sur: "Schéma simu · dépannages", titre: "Trouver la panne",
      sous: "Un schéma qui marchait, une panne cachée : essais, voltmètre, consignation.", info: n ? `${n}${tot ? " / " + tot : ""} dépannage${n > 1 ? "s" : ""} réussi${n > 1 ? "s" : ""}` : "", etat: tot && n >= tot ? "fait" : "" });
  }
  // U51 : la station de pompage du labo (SPBE-C, platine Zelio), redessinée dans l'atelier schémas : on la fait tourner, puis on
  // trouve la panne cachée, comme au CCF (dépannage p6-spbe ; réussi : clé schemas:depannage:<nom>)
  function outilStation(s, hist) {
    const ok = !!simuReussis(s, hist, "dep")["p6-spbe"];
    return tuileOutil({ href: "entrainements/schemas.html#depannage=p6-spbe", vg: "station", ic: "station", t: "t-elec", sur: "Schéma simu · système du labo", titre: "Station de pompage",
      sous: "La platine Zelio de la SPBE-C : fais-la tourner, puis trouve la panne.", info: ok ? "Panne trouvée" : "", etat: ok ? "fait" : "" });
  }
  // U51 : le Ciné 3S, la salle de spectacle du labo (Specta-Simul 3SA, automate TSX 37), redessinée de la même façon : l'éclairage
  // par gradateur, l'extraction deux vitesses dans un îlot IT, le chauffage, le désenfumage et le BAES, le pupitre ; puis la panne cachée (dépannage p7-3sa)
  function outilSalle(s, hist) {
    const ok = !!simuReussis(s, hist, "dep")["p7-3sa"];
    return tuileOutil({ href: "entrainements/schemas.html#depannage=p7-3sa", vg: "cine3s", ic: "salle", t: "t-elec", sur: "Schéma simu · système du labo", titre: "Ciné 3S",
      sous: "La salle de spectacle du labo : éclairage, chauffage, désenfumage, puis la panne.", info: ok ? "Panne trouvée" : "", etat: ok ? "fait" : "" });
  }
  // U51 : le banc Harmotris du labo (harmoniques, filtres), redessiné de la même façon : les éclairages et le variateur qui polluent,
  // la self, les filtres accordés, le transformateur Dyn11, l'analyseur de réseau sur les points de mesure ; puis la panne cachée (p8-harmotris)
  function outilHarmotris(s, hist) {
    const ok = !!simuReussis(s, hist, "dep")["p8-harmotris"];
    return tuileOutil({ href: "entrainements/schemas.html#depannage=p8-harmotris", vg: "harmotris", ic: "harmo", t: "t-elec", sur: "Schéma simu · système du labo", titre: "Banc Harmotris",
      sous: "Mesure les harmoniques à l'analyseur, filtre-les, puis trouve la panne.", info: ok ? "Panne trouvée" : "", etat: ok ? "fait" : "" });
  }
  // U51 : le monte-charge du labo (DEC Industrie, automate Twido, ATV31), redessiné de la même façon : la ligne de sécurité, les deux
  // portes palières, le frein piloté par le variateur, le réglage de la vitesse et de la rampe ; puis la panne cachée (p9-mc-labo)
  function outilMonteCharge(s, hist) {
    const ok = !!simuReussis(s, hist, "dep")["p9-mc-labo"];
    return tuileOutil({ href: "entrainements/schemas.html#depannage=p9-mc-labo", vg: "monte-charge", ic: "monte", t: "t-elec", sur: "Schéma simu · système du labo", titre: "Monte-charge",
      sous: "Automate Twido et variateur : fais-le monter, descendre, puis trouve la panne.", info: ok ? "Panne trouvée" : "", etat: ok ? "fait" : "" });
  }
  // U51 : le dossier sur table (demande, plaque, notice, schéma, carnet : sept questions), sur des systèmes qui ne sont pas au labo
  function outilDossier(s, hist) {
    const M = {}; hist.forEach((h) => { const m = h.type === "externe" && /^u51-dossier-([a-z-]+)$/.exec(h.module || ""); if (m) M[m[1]] = Math.max(M[m[1]] || 0, sur20(h.score, h.score_max)); });
    const L = Object.values(M);
    return tuileOutil({ href: "entrainements/bts-dossier.html", vg: "dossier-table", ic: "panne", sur: "analyse", titre: "Dossier sur table",
      sous: "La demande du client, la plaque, la notice : sept questions avant de toucher au système.", info: L.length ? `${L.length} / 3 dossier${L.length > 1 ? "s" : ""}, meilleure note ${SIP.nb(Math.max(...L), 3)}` : "", etat: L.length >= 3 && L.every((x) => x >= 16) ? "fait" : "" });
  }
  // U52 : diriger un chantier simulé (planning, imprévus, réception) et les documents à remplir (entrainements/bts-chantier.html)
  function outilChantier(hist) {
    const M = {}; hist.forEach((h) => { const m = h.type === "externe" && /^u52-chantier-([a-z-]+)$/.exec(h.module || ""); if (m) M[m[1]] = Math.max(M[m[1]] || 0, sur20(h.score, h.score_max)); });
    const L = Object.values(M);
    return tuileOutil({ href: "entrainements/bts-chantier.html", vg: "chantier-simu", ic: "planning", sur: "simulation", titre: "Dirige un chantier",
      sous: "Une équipe, un planning, quatre imprévus : trois chantiers notés sur 20.", info: L.length ? `${L.length} / 3 chantier${L.length > 1 ? "s" : ""}, meilleure note ${SIP.nb(Math.max(...L), 3)}` : "", etat: L.length >= 3 && L.every((x) => x >= 16) ? "fait" : "" });
  }
  const outilDocsChantier = () => tuileOutil({ href: "entrainements/bts-chantier.html#/documents", vg: "chantier-docs", ic: "planning", sur: "modèles", titre: "Documents de chantier",
    sous: "Fiche de travail, risques, consignation, réception : neuf modèles à remplir." });
  // U52 : la conduite de son projet (planning, commandes et délais, risques, revues) — l'onglet Planning de son projet
  function outilPlanning() {
    return tuileOutil({ href: "entrainements/bts-projets.html#/planning", vg: "planning", ic: "planning", sur: "conduite de projet", titre: "Planning et risques",
      sous: "Les semaines de ton projet, les commandes de matériel, les risques, les revues." });
  }
  // U61, U62 : le carnet de bord, la soutenance blanche et l'anglais du projet (assets/projets-oral.js)
  function outilsOral() {
    return [["carnet", "chaque semaine, cinq minutes", "Carnet de bord", "Ce que tu as fait, ce qui a coincé, la suite. À la revue, tout est déjà écrit."],
      ["oral", "20 minutes chrono", "Soutenance blanche", "Ton exposé partie par partie, puis les questions du jury."],
      ["anglais", "compétence C4", "Anglais du projet", "Les mots de l'armoire et les phrases à dire au client, à lire et à écouter."]]
      .map(([k, sur, titre, sous]) => tuileOutil({ href: "entrainements/bts-projets.html#/" + k, vg: k === "oral" ? "soutenance" : k, ic: "projet", sur, titre, sous }));
  }
  // BTS 1, U4 : les séries de base de l'épreuve (entrainements/bts-e4.html#/series, mode E4.BASES) ; les notions validées à 16 / 20
  function outilBasesE4(hist) {
    const M = {}; hist.forEach((h) => { const m = h.type === "externe" && /^e4-serie-([a-z-]+)$/.exec(h.module || ""); if (m) M[m[1]] = Math.max(M[m[1]] || 0, sur20(h.score, h.score_max)); });
    const n = Object.values(M).filter((x) => x >= 16).length, k = Object.keys(M).length;
    return tuileOutil({ href: "entrainements/bts-e4.html#/series", vg: "e4-series", ic: "e4", sur: "épreuve E4 · U4", titre: "Les bases de l'E4",
      sous: "Onze notions : trouver la donnée dans un document, appliquer une relation.", info: k ? `${n} notion${n > 1 ? "s" : ""} validée${n > 1 ? "s" : ""} sur 11` : "", etat: n >= 11 ? "fait" : "" });
  }
  // U4 : ce qui peut tomber (entrainements/bts-e4.html#/pronostic) : la probabilité de chaque notion, et l'entraînement ciblé
  function outilPronostic() {
    return tuileOutil({ href: "entrainements/bts-e4.html#/pronostic", vg: "pronostic", ic: "proba", t: "t-note", sur: "épreuve E4 · U4", titre: "Ce qui peut tomber",
      sous: "Les chances de chaque notion au prochain E4, et un entraînement sur tes points faibles." });
  }
  // BTS 2 : devoirs notés de l'entraînement E4, en études de quatre niveaux (listes SIP.DEVOIRS_E4 et SIP.SERIES_E4, contenu/bts2.js) ;
  // la tuile : l'étude et le niveau à faire (commencée, sinon la première pas commencée), les niveaux rendus, la dernière note
  function devoirSuivant(hist) {
    const L = SIP.DEVOIRS_E4 || []; if (!L.length) return null;
    const SE = (SIP.SERIES_E4 || []).filter((x) => L.some((d) => d.serie === x.id));
    const premier = (d) => { const T = hist.filter((h) => h.type === "externe" && h.module === "e4-devoir-" + d.id); return T.length ? T[T.length - 1] : null; };   // l'historique va du plus récent au plus ancien
    const E = SE.map((x) => { const N = L.filter((d) => d.serie === x.id).sort((a, b) => a.niveau - b.niveau).map((d) => ({ d, r: premier(d) })), k = N.findIndex((y) => !y.r);
      return { s: x, N, nR: N.filter((y) => y.r).length, suiv: k < 0 ? null : N[k].d }; });
    const nT = E.reduce((a, x) => a + x.N.length, 0), nR = E.reduce((a, x) => a + x.nR, 0), e = E.find((x) => x.nR && x.suiv) || E.find((x) => x.suiv) || null;
    return { nT, nR, serie: e && e.s, suiv: e && e.suiv, dernier: hist.find((h) => h.type === "externe" && /^e4-devoir-/.test(h.module || "")) || null };
  }
  function outilDevoirs(hist) {
    const D = devoirSuivant(hist); if (!D) return "";
    return tuileOutil({ href: `entrainements/bts-e4.html#/devoirs${D.serie ? "/" + D.serie.id : ""}`, vg: "devoirs", ic: "devoir", t: "t-note", sur: "travail noté", titre: "Devoirs notés",
      sous: D.suiv ? `${esc(D.serie.titre)}, niveau ${D.suiv.niveau}${D.suiv.nomNiveau ? " « " + esc(D.suiv.nomNiveau) + " »" : ""}` : "Tous les niveaux sont rendus.",
      info: `${D.nR} / ${D.nT} niveaux rendus${D.dernier ? `, dernière note ${SIP.nb(sur20(D.dernier.score, D.dernier.score_max), 3)}` : ""}`, etat: D.suiv ? "a-faire" : "fait" });
  }
  // BTS 2 : le projet U61/U62 (entrainements/bts-projets.html) — le titre du projet s'affiche quand il est attribué ou choisi
  function outilProjet() {
    setTimeout(majTuileProjet, 0);
    return tuileOutil({ href: "entrainements/bts-projets.html", id: "tuile-projet", vg: "projet", ic: "projet", sur: "épreuve E6 · U61, U62", titre: "Mon projet",
      sous: "Cahier des charges, dossiers 1, 2 et 3, dépôt de tes fichiers.", idTxt: "tuile-projet-txt" });
  }
  async function majTuileProjet() {
    if (!SIP.api.projetEtat) return;
    let r; try { r = await SIP.api.projetEtat(); } catch (e) { return; }   // base pas encore à jour (supabase/projets.sql) ou hors ligne : tuile générique
    const pid = (r && (r.projet || (r.etat && r.etat.projet))) || null; if (!pid) return;
    const charge = (src) => new Promise((ok) => { const sc = document.createElement("script"); sc.src = src; sc.onload = ok; sc.onerror = ok; document.head.appendChild(sc); });
    if (!window.SIP_PROJETS) { await charge("contenu/projets-bts2.js"); await charge("contenu/projets-entrainement.js"); }
    const p = window.SIP_PROJETS && window.SIP_PROJETS.projets.find((x) => x.id === pid);
    const el = document.getElementById("tuile-projet-txt"); if (!el || !p) return;
    const conf = r.projet ? "" : " (à confirmer par le professeur)";
    el.innerHTML = p.type === "entrainement" ? `<b>${esc(pid)} · ${esc(p.partie)}</b> — entraînement, cas ${esc(p.cas)}${conf}` : `<b>${esc(pid)}</b> · ${esc(p.court)}${conf}`;
  }
  function outilE4(hist) {
    const e4 = hist.filter((h) => h.type === "externe" && /^e4-/.test(h.module || "") && !/^e4-devoir-/.test(h.module || ""));
    const meilleur = e4.length ? Math.max(...e4.map((h) => sur20(h.score, h.score_max))) : null;
    return tuileOutil({ href: "entrainements/bts-e4.html", vg: "e4", ic: "e4", sur: "épreuve E4 · U4", titre: "Entraînement E4", sous: "Les sujets d'annales question par question, puis un sujet blanc chronométré.",
      info: e4.length ? `Meilleur résultat : ${SIP.nb(meilleur, 3)}/20` : "", etat: e4.length ? "fait" : "" });
  }
  function outilDocsU4() {
    return tuileOutil({ href: "entrainements/bts-u4-atelier.html", vg: "docs", ic: "docs", sur: "épreuve E4 · U4", titre: "Atelier documents", sous: "Trouve la donnée dans les vraies pages des annales, reporte-la dans le document réponse." });
  }
  // Questions signalées comme fausses par l'élève (assets/signaler.js) : la liste, et la réponse du professeur une fois traitées
  async function afficherMesSignalements() {
    if (!SIP.api.mesSignalements) return;
    let L; try { L = await SIP.api.mesSignalements(); } catch (e) { return; }   // base pas encore mise à jour, ou hors ligne : rien à montrer
    if (!Array.isArray(L) || !L.length) return;
    const LIB = { nouveau: ["alerte", "en attente"], corrige: ["ok", "retenu ✓"], rejete: ["", "pas d'erreur"] };
    const box = document.getElementById("mes-sig");
    if (box) box.innerHTML = `<h2>Mes signalements <span class="discret">les questions que tu as signalées comme fausses</span></h2>
      <ul class="mes-sig">${L.slice(0, 10).map((x) => { const l = LIB[x.statut] || ["", x.statut];
        return `<li><span class="etiquette ${l[0]}">${l[1]}</span> <span class="discret">${SIP.fmtDate(x.cree_le)}</span> ${esc(x.question || "")}${(x.question || "").length >= 140 ? "…" : ""}</li>`; }).join("")}</ul>`;
    let vus = {}; try { vus = JSON.parse(localStorage.getItem("sip_sig_vus")) || {}; } catch (e) { /* rien */ }
    const neufs = L.filter((x) => x.statut !== "nouveau" && vus[x.id] !== x.statut);
    const zone = document.getElementById("sig-nouvelles");
    if (zone && neufs.length) zone.innerHTML = neufs.slice(0, 3).map((x) => `<div class="carte sig-nouv ${x.statut}">${x.statut === "corrige"
      ? `<b>Ton signalement du ${SIP.fmtDate(x.cree_le)} est retenu :</b> la question va être corrigée${x.valide_serie ? ", et ta série t'est comptée comme validée" : ""}. Merci !`
      : `<b>Ton signalement du ${SIP.fmtDate(x.cree_le)} a été vérifié :</b> la question était juste. Relis la correction : la réponse attendue est la bonne.`}</div>`).join("");
    neufs.forEach((x) => (vus[x.id] = x.statut));
    try { localStorage.setItem("sip_sig_vus", JSON.stringify(vus)); } catch (e) { /* rien */ }
  }

  // Terminale SI : les séries du bac à valider (16/20) avant le prochain DS
  function tuileBac(hist) {
    const B = SIP.BAC; if (!B) return "";
    const now = Date.now(), prochaines = B.notions.filter((n) => n.echeance && Date.parse(n.echeance) > now).sort((a, b) => a.echeance.localeCompare(b.echeance));
    const lot = prochaines.length ? prochaines.filter((n) => n.ds_date === prochaines[0].ds_date) : [];
    const valide = (n) => hist.some((h) => h.type === "externe" && (h.module === "bac-" + n.id || h.module.startsWith("bac-" + n.id + "-s"))
      && Date.parse(h.recu_le || h.fait_le) <= Date.parse(n.echeance) && sur20(h.score, h.score_max) >= B.seuil);
    const faites = lot.filter(valide).length;
    const jour = (d) => new Date(d + "T12:00:00-10:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Pacific/Tahiti" });
    if (!lot.length) return `<a class="carte bac-hero" href="entrainements/bac-si.html">
        <div><div class="eyebrow">Terminale SI · épreuve de spécialité</div><div class="bac-titre">Bac SI <span>par notions</span></div>
        <p class="discret" style="margin:0">Séries, parcours et révision du jour.</p></div>
        <div class="bac-d"><span class="btn">S'entraîner →</span></div></a>`;
    return `<a class="carte bac-hero ${faites === lot.length ? "fait" : "a-faire"}" href="entrainements/bac-si.html">
        <div>
          <div class="eyebrow">Bac SI · séries notées</div>
          <div class="bac-titre">${esc(lot[0].ds || "DS")} <span>· ${esc(jour(lot[0].ds_date))}</span></div>
          <ul class="bac-lot">${lot.map((n) => `<li class="${valide(n) ? "ok" : ""}">${esc(n.lab)}</li>`).join("")}</ul>
          <p class="bac-regle">Chaque notion est validée à ${B.seuil}/20 sur une de ses séries, avant 6 h le jour du DS. Essais illimités.</p>
        </div>
        <div class="bac-d"><div><div class="grand">${faites}<small> / ${lot.length}</small></div><div class="discret">validée${faites > 1 ? "s" : ""}</div></div>
          <span class="btn">S'entraîner →</span></div>
      </a>`;
  }
  // La préparation d'un DS (contenu/prep-ds.js) : quand le DS a un DS blanc, d'abord « le défi » (le DS blanc question par
  // question : fait dès qu'une note est envoyée, quelle qu'elle soit), puis trois étapes verrouillées dans l'ordre (16/20),
  // puis « la revanche » (le DS blanc en conditions de DS, autres valeurs). Une étape déjà commencée reste ouverte.
  // L'état vient de l'historique transmis (modules prep-<ds>-<étape>, dsb-<ds>) : meilleure note, validée, ouverte.
  const PREP_SEUIL = 16, PREP_T = ["", "Les briques", "Les calculs", "Les chaînes"];
  const PREP_D = ["", "reconnaître, lire, nommer, calculer une grandeur simple", "appliquer une formule sur un mécanisme", "résoudre jusqu'au bout et conclure, comme au DS"];
  const dsKey = (ds) => String(ds || "").toLowerCase().replace(/\s+/g, "");
  const essaisPrep = (hist, id, k) => hist.filter((h) => h.type === "externe" && h.module === `prep-${id}-${k}`);
  const aTemps = (h, lim) => Date.parse(h.recu_le || h.fait_le) <= lim;
  function etapesDS(ds, lot, hist) {
    const id = dsKey(ds), def = (window.SIP_PREP || {})[id], lim = lot[0] && lot[0].echeance ? Date.parse(lot[0].echeance) : Infinity;
    const enLigne = lot.some((n) => n.enLigne) || !!(def && def.etapes && def.etapes.length);
    const meilleure = (a) => (a.length ? Math.max(...a.map((h) => sur20(h.score, h.score_max))) : null);
    const out = []; let prev = true;
    const b = dsBlanc(ds), EB = b ? essaisDSB(hist, b) : [];
    const revs = EB.filter(estRevanche), defis = EB.filter((h) => !estRevanche(h));
    if (b) {
      out.push({ k: 0, blanc: b, defi: true, libre: !!b.defi_libre, t: "Le défi", d: b.defi_libre ? `facultatif : le DS blanc, question par question (${b.titre}), pour voir ce qui t'attend. Les étapes sont ouvertes sans lui` : `obligatoire pour ouvrir les étapes : le DS blanc, question par question (${b.titre}). Ta note ne bloque rien : elle te montre ce qui t'attend`,
        best: meilleure(defis), ok: EB.length > 0, okT: EB.some((h) => aTemps(h, lim)), n: defis.length, open: true, lien: b.page + "/defi" });
      prev = !!b.defi_libre || EB.length > 0;
    }
    if (enLigne) [1, 2, 3].forEach((k) => {
      const e = (def && def.etapes && def.etapes[k - 1]) || {}, E = essaisPrep(hist, id, k);
      const best = meilleure(E), bestT = meilleure(E.filter((h) => aTemps(h, lim)));
      const ok = best !== null && best >= PREP_SEUIL, okT = bestT !== null && bestT >= PREP_SEUIL, open = prev || E.length > 0;
      out.push({ k, t: e.t || PREP_T[k], d: e.d || PREP_D[k], q: e.q || null, best, ok, okT, n: E.length, open, lien: `${PAGE_BAC}#prep=${id}:${k}${open ? ":ok" : ""}` });
      prev = ok;
    });
    if (b) out.push({ k: 4, blanc: b, revanche: true, t: "La revanche", d: `le DS blanc avec d'autres valeurs, en conditions de DS (${b.duree_min} min, chrono) : compare avec ton défi`,
      best: meilleure(revs), ok: revs.length > 0, okT: revs.some((h) => aTemps(h, lim)), n: revs.length, open: !!b.defi_libre || prev || revs.length > 0, lien: b.page + "/revanche" });
    return out;
  }
  // les étapes d'un DS (défi, étapes, revanche), l'une sous l'autre, avec ce qu'on y travaille
  function listeEtapes(E) {
    const cur = E.find((x) => x.open && !x.ok);
    const btn = (x) => {
      if (!x.open) return `<span class="btn sec off">${x.k === 1 && E[0].defi && !E[0].libre ? "fais d'abord le défi" : `après l'étape ${x.k - 1}`}</span>`;
      const note = x.best !== null ? ` <small>${SIP.nb(x.best, 3)}/20</small>` : "";
      const lab = x.ok ? (x.blanc ? `↺ Refaire${x.best !== null ? ` <small>meilleur ${SIP.nb(x.best, 3)}/20</small>` : ""}` : `✓ Validée${note}`) : x.best !== null ? `Reprendre${note}` : x.defi ? "Relever le défi" : x.revanche ? "Prendre ma revanche" : "Commencer";
      return `<a class="btn ${x.ok ? "sec fait" : cur && cur.k === x.k ? "" : "sec"}" href="${x.lien}">${lab}</a>`;
    };
    const lignes = E.map((x) => `<li class="prep-et ${x.ok ? "ok" : x.open ? (cur && cur.k === x.k ? "cur" : "") : "off"}${x.blanc ? " ds-blanc" : ""}">
        <span class="prep-n" aria-hidden="true">${x.ok ? "✓" : !x.open ? SVG_CADENAS : x.defi ? SVG_DRAPEAU : x.revanche ? SVG_ETOILE : x.k}</span>
        <span class="ds-nom"><b>${x.blanc ? "" : `<span class="sr">Étape ${x.k} : </span>`}${esc(x.t)}</b><span class="discret">${esc(x.d)}${x.q ? `, environ ${x.q} questions` : ""}${x.n ? `, ${pluriel(x.n, "essai")}` : ""}</span></span>
        <span class="ds-btns">${btn(x)}</span></li>`).join("");
    return `<ol class="ds-lot prep-liste">${lignes}</ol>`;
  }
  const labCourt = (lab) => lab.split(/,| \(|:/)[0];
  const SVG_CADENAS = '<svg viewBox="0 0 24 24"><rect x="5" y="10.500" width="14" height="10" rx="2"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg>', SVG_DRAPEAU = '<svg viewBox="0 0 24 24"><path d="M6 21V4M6 4.500h11l-2.500 4 2.500 4H6"/></svg>', SVG_ETOILE = '<svg viewBox="0 0 24 24"><path d="M12 3.500l2.500 5.300 5.800.7-4.300 4 1.100 5.700L12 16.300l-5.100 2.900L8 13.500l-4.300-4 5.800-.7z"/></svg>';
  // essai du DS blanc en conditions de DS (titre sans « (question par question) » ni « (sans chrono) »)
  const estRevanche = (h) => !/\((question par question|sans chrono)\)/.test(h.titre || "");
  // progrès entre le défi et la revanche
  function progres(E) {
    const d = E.find((x) => x.defi), r = E.find((x) => x.revanche);
    if (!d || d.best === null) return "";
    if (!r || r.best === null) return `<p class="prep-progres">Défi : <b>${SIP.nb(d.best, 3)}/20</b>. Entraîne-toi, puis viens battre ce score à la revanche.</p>`;
    const g = Math.round((r.best - d.best) * 100) / 100;
    return `<p class="prep-progres">Défi : <b>${SIP.nb(d.best, 3)}/20</b>, revanche : <b>${SIP.nb(r.best, 3)}/20</b>${g > 0 ? ` <span class="gain">+${SIP.nb(g, 3)}</span>` : ""}</p>`;
  }
  // Le prochain DS : ses étapes de préparation, dans l'ordre ; les fiches des notions à lire avant.
  function prochainDS(hist) {
    const B = SIP.BAC; if (!B) return "";
    const now = Date.now(), prochaines = B.notions.filter((n) => n.echeance && Date.parse(n.echeance) > now).sort((a, b) => a.echeance.localeCompare(b.echeance));
    const lot = prochaines.length ? prochaines.filter((n) => n.ds_date === prochaines[0].ds_date).sort((a, b) => a.rang - b.rang) : [];
    if (!lot.length) return tuileBac(hist);
    const jour = (d) => new Date(d + "T12:00:00-10:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Pacific/Tahiti" });
    const E = etapesDS(lot[0].ds, lot, hist);
    if (E.length) {
      const faites = E.filter((x) => x.ok).length;
      return `<section class="carte ds-hero ${faites === E.length ? "fait" : "a-faire"}">
        <div class="ds-tete"><div><div class="eyebrow">Prochain DS</div><div class="bac-titre">Préparer le ${esc(lot[0].ds || "DS")}</div><div class="discret">${esc(jour(lot[0].ds_date).replace(/^./, (c) => c.toUpperCase()))} : ${esc(lot.map((n) => n.lab.toLowerCase()).join(" ; "))}</div></div>
          <div class="ds-compte"><div class="grand">${faites}<small> / ${E.length}</small></div><div class="discret">étape${faites > 1 ? "s" : ""} validée${faites > 1 ? "s" : ""}</div></div></div>
        ${E[0].defi && !E[0].ok && !E[0].libre ? `<p class="prep-cle"><b>Pour ouvrir la préparation du ${esc(lot[0].ds || "DS")}, fais d'abord le défi.</b> L'étape 1 s'ouvre dès que tu l'as rendu, quelle que soit ta note.</p>` : ""}
        ${aLire(lot, hist, "À lire d'abord", true)}${ligneBanc(lot[0].ds, hist)}
        ${listeEtapes(E)}
        ${progres(E)}
        <p class="bac-regle">${E[0].defi ? (E[0].libre ? "Le défi est facultatif : le DS blanc question par question, pour voir le niveau du DS ; après chaque question ratée, le site te dit quelle étape la travaille. Les étapes, dans l'ordre : chacune" : "Commence par le défi, obligatoire pour ouvrir les étapes : le DS blanc question par question, pour voir le niveau du DS ; après chaque question ratée, le site te dit quelle étape la travaille. Puis les étapes dans l'ordre : chacune") : "Dans l'ordre : chaque étape"} validée à ${PREP_SEUIL}/20 ouvre la suivante (on part de 20, −2 par erreur ; les valeurs changent à chaque essai)${E[0].defi ? ". Enfin la revanche, en conditions de DS" : ""}. Essais illimités, avant 6 h le jour du DS.</p>
      </section>`;
    }
    const faites = lot.filter((n) => etatNotion(n, hist).valide).length;
    const lignes = lot.map((n) => {
      const e = etatNotion(n, hist), fn = noteFiche(hist, n.id), comprise = fn !== null && fn >= 16;
      const fiche = ficheBac(n.id) ? `<a class="btn ${comprise ? "sec fait" : (e.valide ? "sec" : "")}" href="#/fiche/${n.id}">${comprise ? "✓ Fiche" : "1. Fiche"}${fn !== null && !comprise ? ` <small>${SIP.nb(fn, 3)}/20</small>` : ""}</a>` : "";
      const serie = n.enLigne ? `<a class="btn ${e.valide ? "sec fait" : (comprise || !ficheBac(n.id) ? "" : "sec")}" href="${PAGE_BAC}#n=${n.id}">${e.valide ? "✓ Série" : "2. Série"}${!e.valide && e.txt.includes("/20") ? ` <small>${e.txt.replace(/^.*?(\d[\d,]*)\/20.*$/, "$1")}/20</small>` : ""}</a>` : `<span class="btn sec off">bientôt</span>`;
      return `<li class="${e.valide ? "ok" : ""}"><span class="ds-nom"><b>${esc(n.lab)}</b><span class="discret">${DOM_BAC[n.dom] || ""}</span></span><span class="ds-btns">${fiche}${serie}</span></li>`;
    }).join("");
    return `<section class="carte ds-hero ${faites === lot.length ? "fait" : "a-faire"}">
        <div class="ds-tete"><div><div class="eyebrow">Prochain DS</div><div class="bac-titre">${esc(lot[0].ds || "DS")} <span>· ${esc(jour(lot[0].ds_date))}</span></div></div>
          <div class="ds-compte"><div class="grand">${faites}<small> / ${lot.length}</small></div><div class="discret">validée${faites > 1 ? "s" : ""}</div></div></div>
        <ul class="ds-lot">${lignes}${ligneDSBlanc(lot[0].ds, hist)}</ul>
        <p class="bac-regle">Pour chaque notion : lis la fiche, puis fais la série jusqu'à ${B.seuil}/20. Avant 6 h le jour du DS, essais illimités.${dsBlanc(lot[0].ds) ? " Puis fais le DS blanc : question par question, puis en conditions de DS." : ""}</p>
      </section>`;
  }
  // Les DS passés : le plus récent en carte (pour revoir ses erreurs), les autres repliés dessous.
  // Pour chacun : le DS blanc (question par question), la préparation en étapes (elle ne compte plus pour la
  // validation des notions, mais reste ouverte), les fiches des notions.
  // une notion d'un DS, en image : son cours, sa fiche et, sur la page du DS, sa série
  function carteNotion(n, hist, avecSerie) {
    const e = etatNotion(n, hist), fn = noteFiche(hist, n.id), ok = fn !== null && fn >= 16;
    const serie = !avecSerie ? "" : n.enLigne ? `<a class="btn sec${e.valide ? " fait" : ""}" href="${PAGE_BAC}#n=${n.id}">${e.valide ? "✓ Série" : "Série"}${!e.valide && e.txt.includes("/20") ? ` <small>${e.txt.replace(/^.*?(\d[\d,]*)\/20.*$/, "$1")}/20</small>` : ""}</a>` : `<span class="btn sec off">série bientôt</span>`;
    return `<li class="nv-c${(avecSerie ? e.valide : ok) ? " fait" : ""}">${vue(n.id)}<div class="nv-t"><div><b>${esc(avecSerie ? n.lab : labCourt(n.lab))}</b>${avecSerie ? `<span class="discret">${DOM_BAC[n.dom] || ""}</span>` : ""}</div>
      <span class="nv-b">${coursBac(n.id) ? `<a class="btn sec" href="#/cours/${n.id}" aria-label="Cours : ${esc(n.lab)}">Cours</a>` : ""}${ficheBac(n.id) ? `<a class="btn sec${ok ? " fait" : ""}" href="#/fiche/${n.id}" aria-label="Fiche : ${esc(n.lab)}">${ok ? "✓ " : ""}Fiche${fn !== null && !ok ? ` <small>${SIP.nb(fn, 3)}/20</small>` : ""}</a>` : ""}${serie}</span></div></li>`;
  }
  // les notions d'un DS, avec leur cours et leur fiche : une pastille par notion ; en cartes illustrées pour le prochain DS (cartes)
  function aLire(notions, hist, titre, cartes) {
    const L = notions.filter((n) => ficheBac(n.id) || coursBac(n.id)); if (!L.length) return "";
    if (cartes && SIP.vignette) return `<div class="a-lire cartes"><h3>${titre}</h3><ul class="nv">${L.map((n) => carteNotion(n, hist)).join("")}</ul></div>`;
    return `<div class="a-lire"><span class="discret">${titre}</span>${L.map((n) => {
      const fn = noteFiche(hist, n.id), ok = fn !== null && fn >= 16;
      return `<span class="duo${ok ? " fait" : ""}">${vueMini(n.id)}<b title="${esc(n.lab)}">${esc(labCourt(n.lab))}</b>${coursBac(n.id) ? `<a href="#/cours/${n.id}" aria-label="Cours : ${esc(n.lab)}">cours</a>` : ""}${ficheBac(n.id) ? `<a href="#/fiche/${n.id}" aria-label="Fiche : ${esc(n.lab)}">${ok ? "✓ " : ""}fiche${fn !== null && !ok ? ` ${SIP.nb(fn, 3)}/20` : ""}</a>` : ""}</span>`; }).join("")}</div>`;
  }
  function dsPasses(hist) {
    const B = SIP.BAC; if (!B) return "";
    const now = Date.now(), parDS = {};
    B.notions.filter((n) => n.ds && n.ds_date && n.echeance && Date.parse(n.echeance) <= now).forEach((n) => {
      (parDS[n.ds] = parDS[n.ds] || { ds: n.ds, date: n.ds_date, notions: [] }).notions.push(n);
    });
    const jour = (d) => new Date(d + "T12:00:00-10:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Pacific/Tahiti" });
    const L = Object.values(parDS).map((x) => {
      const id = dsKey(x.ds), b = dsBlanc(x.ds), def = (window.SIP_PREP || {})[id];
      const prep = x.notions.some((n) => n.enLigne) || !!(def && def.etapes && def.etapes.length);
      const E = b ? essaisDSB(hist, b) : [], best = E.length ? Math.max(...E.map((h) => sur20(h.score, h.score_max))) : null;
      const fiches = x.notions.filter((n) => ficheBac(n.id)).sort((a, c) => a.rang - c.rang);
      return Object.assign(x, { id, b, prep, best, nb: E.length, fiches });
    }).filter((x) => x.b || x.prep || x.fiches.length).sort((a, c) => c.date.localeCompare(a.date));
    if (!L.length) return "";
    const liens = (x, grand) => [
      x.b ? `<a class="btn${grand ? "" : " sec"}" href="${x.b.page}">Refaire le DS blanc${x.best !== null ? ` <small>meilleur ${SIP.nb(x.best, 3)}/20</small>` : ""}</a>` : "",
      x.prep ? `<a class="btn sec" href="${PAGE_BAC}#prep=${x.id}">Reprendre les étapes</a>` : "",
    ].join("");
    const [d, ...avant] = L;
    return `<section class="carte ds-passe" aria-label="DS passés">
        <div class="bac-titre">Revoir le ${esc(d.ds)}</div>
        <p class="discret">${esc(jour(d.date).replace(/^./, (c) => c.toUpperCase()))}. ${d.b ? "Refais le DS blanc : la correction s'affiche après chaque réponse." : "Reprends les étapes de la préparation et les fiches."}</p>
        <div class="rang ds-passe-liens">${liens(d, true)}</div>
        ${aLire(d.fiches, hist, "À relire")}
        ${avant.length ? `<details class="ds-avant"><summary>Les DS d'avant <span class="discret">(${avant.length})</span></summary>
          <ul>${avant.map((x) => `<li><span class="ds-nom"><b>${esc(x.ds)}</b><span class="discret">${esc(jour(x.date))}</span></span><span class="ds-btns">${liens(x, false)}</span>${aLire(x.fiches, hist, "À relire")}</li>`).join("")}</ul></details>` : ""}
      </section>`;
  }
  // ---------------- Mes DS (Terminale SI) : tous les DS de l'année, le prochain mis en avant ----------------
  // Un DS = les notions du planning (SIP.BAC) qui portent son nom ; sa date est celle du planning, recalée par
  // contenu/calendrier.js. On y arrive par le bouton « Mes DS » de l'en-tête, la frise du tableau de bord,
  // #/ds (la liste) et #/ds/ds03 (tout pour un DS : le cours, les fiches, les séries, la préparation, le DS blanc).
  function listeDS() {
    const B = SIP.BAC; if (!B) return [];
    const par = {};
    B.notions.filter((n) => n.ds && n.ds_date).forEach((n) => {
      const id = dsKey(n.ds);
      (par[id] = par[id] || { id, ds: n.ds, date: n.ds_date, echeance: n.echeance || n.ds_date + "T06:00:00-10:00", notions: [] }).notions.push(n);
    });
    const now = Date.now(), L = Object.values(par).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
    let prochain = null;
    L.forEach((x) => {
      x.notions.sort((a, b) => a.rang - b.rang);
      const def = (window.SIP_PREP || {})[x.id];
      x.b = dsBlanc(x.ds);
      x.prep = x.notions.some((n) => n.enLigne) || !!(def && def.etapes && def.etapes.length);
      x.passe = Date.parse(x.echeance) <= now;
      if (!x.passe && !prochain) prochain = x;
    });
    L.forEach((x) => (x.prochain = x === prochain));
    return L;
  }
  const jourDS = (d) => new Date(d + "T12:00:00-10:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "Pacific/Tahiti" });
  function quandDS(x) {
    const j = SIP.joursEntre(SIP.aujourdhui(), x.date);
    return j === 0 ? "aujourd'hui" : j === 1 ? "demain" : j > 1 ? `dans ${j} jours` : "passé";
  }
  // la frise du tableau de bord : le dernier DS passé, le prochain, et ceux d'après
  // le défi du prochain DS n'est pas encore fait : les étapes de sa préparation restent fermées
  const defiAFaire = (x, hist) => { if (!x.prochain || !hist) return false; const E = etapesDS(x.ds, x.notions, hist); return !!(E[0] && E[0].defi && !E[0].ok && !E[0].libre); };
  function friseDS(hist) {
    const L = listeDS(); if (!L.length) return "";
    const i = L.findIndex((x) => x.prochain), k = i < 0 ? L.length : i;
    const vus = L.slice(Math.max(0, k - 1), k + 4);
    return `<section class="carte ds-frise" aria-label="Mes DS">
        <div class="ds-frise-tete"><div class="eyebrow">Mes DS</div><a href="#/ds">Les ${L.length} DS de l'année</a></div>
        <ol class="ds-frise-l">${vus.map((x) => `<li><a class="ds-puce${x.prochain ? " prochain" : x.passe ? " passe" : ""}" href="#/ds/${x.id}"${x.prochain ? ' aria-current="true"' : ""}>
          <span class="ds-puce-n">${esc(x.ds)}</span><span class="ds-puce-d">${esc(jourDS(x.date))}</span><span class="ds-puce-q">${quandDS(x)}</span>${defiAFaire(x, hist) ? `<span class="ds-puce-defi">Fais d'abord le défi</span>` : ""}</a></li>`).join("")}</ol>
      </section>`;
  }
  async function vueDS(id) {
    const s = SIP.session.get();
    if (!SIP.BAC || s.niveau !== "TSI") { location.hash = "#/tableau"; return; }
    $app.innerHTML = `<p class="discret">Chargement…</p>`;
    await chargerEtat();
    const hist = ETAT.historique || [], L = listeDS(), x = id ? L.find((d) => d.id === id) : null;
    if (x) return pageDS(x, L, hist);
    const ligne = (d) => `<li><a class="ds-ligne${d.prochain ? " prochain" : ""}" href="#/ds/${d.id}">
        <span class="ds-l-txt"><span class="ds-l-t">${esc(d.ds)}</span><span class="ds-l-d">${esc(jourLong(d.date))}</span>
          <span class="discret">${esc(d.notions.map((n) => n.lab).join(" ; "))}</span>${d.b ? `<span class="ds-l-blanc">DS blanc : ${esc(minuscule(d.b.titre))}${meilleurDSB(d.b, hist) !== null ? ` · ${SIP.nb(meilleurDSB(d.b, hist), 3)}/20` : ""}</span>` : ""}${defiAFaire(d, hist) ? `<span class="ds-puce-defi">Fais d'abord le défi : il ouvre la préparation</span>` : ""}</span>
        <span class="ds-l-im">${d.notions.slice(0, 3).map((n) => vueMini(n.id)).join("")}</span><span class="etiquette">${quandDS(d)}</span></a></li>`;
    const avenir = L.filter((d) => !d.passe), passes = L.filter((d) => d.passe).reverse();
    $app.innerHTML = `<p class="no-print"><a href="#/tableau">← Tableau de bord</a></p>
      <h1>Mes DS</h1>
      <p class="discret">Tous les DS de l'année, avec leur date. Touche un DS pour tout avoir : le cours, les fiches, les séries, la préparation et le DS blanc.</p>
      ${avenir.length ? `<h2>À venir</h2><ol class="ds-liste">${avenir.map(ligne).join("")}</ol>` : ""}
      ${passes.length ? `<h2>Passés <span class="discret">pour revoir tes erreurs</span></h2><ol class="ds-liste">${passes.map(ligne).join("")}</ol>` : ""}`;
  }
  function pageDS(x, L, hist) {
    const i = L.indexOf(x), av = L[i - 1], ap = L[i + 1];
    const nav = `<div class="ds-nav no-print">${av ? `<a class="btn sec" href="#/ds/${av.id}">← ${esc(av.ds)}</a>` : ""}<a class="btn sec" href="#/ds">Tous les DS</a>${ap ? `<a class="btn sec" href="#/ds/${ap.id}">${esc(ap.ds)} →</a>` : ""}</div>`;
    let prep = "";
    if (x.prochain) prep = `<h2>Préparer le DS</h2><div class="ds-page-prep">${prochainDS(hist)}</div>`;   // la carte du tableau de bord : le défi, les étapes, la revanche
    else {
      const best = x.b ? meilleurDSB(x.b, hist) : null;
      const liens = x.b ? `<a class="image large" href="${x.b.page}"><span class="image-d">${SIP.decor ? SIP.decor.scene(x.b.id) : ""}</span><span class="image-t"><b>${esc(x.b.ds)} blanc</b>
          <span class="discret">${esc(x.b.titre)}. Un sujet du même type que le DS, en ${x.b.duree_min} min, corrigé et noté.</span>
          <span class="suite vu">${best !== null ? `Meilleure note : ${SIP.nb(best, 3)}/20. Refaire` : "Commencer"}</span></span></a>` : "";
      const ET = x.prep ? etapesDS(x.ds, x.notions, hist).filter((e) => !e.blanc) : [];
      if (liens || ET.length) prep = `<h2>${x.passe ? "Revoir le DS" : "Prendre de l'avance"}</h2><section class="carte ds-passe"><p class="discret">${x.passe
        ? `${x.b ? "Refais le DS blanc question par question : la correction s'affiche après chaque réponse. " : ""}La préparation reste ouverte ; elle ne compte plus pour la validation.`
        : "Ce n'est pas encore le prochain DS, mais tu peux déjà t'entraîner : les étapes de la préparation sont ouvertes dans l'ordre."}</p>
        ${liens ? `<div class="images ds-passe-blanc">${liens}</div>` : ""}${ET.length ? listeEtapes(ET) : ""}</section>`;
    }
    $app.innerHTML = `<p class="no-print"><a href="#/ds">← Mes DS</a> · <a href="#/tableau">Tableau de bord</a></p>
      <div class="ds-page-tete"><div><h1>${esc(x.ds)}</h1>
        <p class="ds-page-d">${esc(jourLong(x.date).replace(/^./, (c) => c.toUpperCase()))}${x.passe ? "" : `, ${quandDS(x)}`}. ${pluriel(x.notions.length, "notion")} au programme.</p></div>${nav}</div>
      <h2>Ce qui tombe <span class="discret">le cours, la fiche et la série de chaque notion</span></h2>
      <ul class="nv page">${x.notions.map((n) => carteNotion(n, hist, true)).join("")}</ul>
      ${x.prochain ? "" : ligneBanc(x.ds, hist)}${prep}`;
  }

  // DS blancs de Terminale SI (entrainements/ds-blanc.html, liste dans contenu/ds-blancs.js)
  const dsBlanc = (ds) => (SIP.DS_BLANCS || []).find((b) => b.ds === ds) || null;
  const essaisDSB = (hist, b) => hist.filter((h) => h.type === "externe" && h.module === b.module);
  const meilleurDSB = (b, hist) => { const E = essaisDSB(hist, b); return E.length ? Math.max(...E.map((h) => sur20(h.score, h.score_max))) : null; };
  const minuscule = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  function ligneDSBlanc(ds, hist) {
    const b = dsBlanc(ds); if (!b) return "";
    const E = essaisDSB(hist, b), best = E.length ? Math.max(...E.map((h) => sur20(h.score, h.score_max))) : null;
    return `<li class="ds-blanc${E.length ? " ok" : ""}"><span class="ds-nom"><b>DS blanc</b><span class="discret">${esc(b.titre)} · question par question, puis en conditions de DS (${b.duree_min} min)</span></span>
      <span class="ds-btns"><a class="btn ${E.length ? "sec fait" : "sec"}" href="${b.page}">${E.length ? `✓ DS blanc <small>${SIP.nb(best, 3)}/20</small>` : "3. DS blanc"}</a></span></li>`;
  }
  function tuileDSBlancs(hist) {
    const L = SIP.DS_BLANCS || []; if (!L.length) return "";
    const E = hist.filter((h) => h.type === "externe" && /^dsb-/.test(h.module || "")), dernier = E[0];
    return `<a class="carte tuile" href="entrainements/ds-blanc.html">${vue("ds")}
        <div class="discret">DS blancs</div><div class="grand">${dernier ? `${SIP.nb(sur20(dernier.score, dernier.score_max), 3)}<small> / 20</small>` : `${L.length}<small> sujet${L.length > 1 ? "s" : ""}</small>`}</div>
        <div class="discret">${dernier ? `Dernier le ${SIP.fmtDate(dernier.fait_le)} · ${pluriel(E.length, "essai")}.` : "Un sujet du même type que le DS, en 1 h, corrigé et noté."}</div></a>`;
  }
  const PAGE_BAC = "entrainements/bac-si.html";
  const DOM_BAC = { ana: "Analyse", meca: "Mécanique", ener: "Énergie", info: "Information", auto: "Automatique", simu: "Modélisation", phy: "Physique" };
  const jourCourt = (d) => new Date(d + "T12:00:00-10:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Pacific/Tahiti" });
  const essaisBac = (hist, id) => hist.filter((h) => h.type === "externe" && (h.module === "bac-" + id || h.module.startsWith("bac-" + id + "-s")));
  // une notion est aussi validée quand les trois étapes de la préparation de son DS le sont, avant l'échéance
  function prepValide(n, hist) {
    if (!n.ds) return false; const id = dsKey(n.ds), lim = n.echeance ? Date.parse(n.echeance) : Infinity;
    return [1, 2, 3].every((k) => essaisPrep(hist, id, k).some((h) => aTemps(h, lim) && sur20(h.score, h.score_max) >= PREP_SEUIL));
  }
  function etatNotion(n, hist) {
    const B = SIP.BAC, E = essaisBac(hist, n.id), lim = n.echeance ? Date.parse(n.echeance) : Infinity;
    const meilleure = (a) => (a.length ? Math.max(...a.map((h) => sur20(h.score, h.score_max))) : null);
    const best = meilleure(E), bestT = meilleure(E.filter((h) => Date.parse(h.recu_le || h.fait_le) <= lim));
    const serieOK = bestT !== null && bestT >= B.seuil, valide = serieOK || prepValide(n, hist), passe = Date.now() > lim;
    if (!n.enLigne) return { cls: "off", txt: "bientôt en ligne", valide };
    if (valide) return { cls: "ok", txt: serieOK ? `✓ validée · ${SIP.nb(bestT, 3)}/20` : "✓ validée · préparation du DS", valide };
    if (passe) return { cls: "ko", txt: best !== null ? `hors délai · ${SIP.nb(best, 3)}/20` : "non validée", valide };
    if (best !== null) return { cls: "alerte", txt: `meilleure ${SIP.nb(best, 3)}/20`, valide };
    return { cls: "", txt: "à faire", valide };
  }
  function ligneNotion(n, hist) {
    const e = etatNotion(n, hist);
    const v = vueMini(n.id), img = v ? " a-img" : "";          // l'image à la place du rang, qui passe dans la ligne du dessous
    const inner = `${v || `<span class="nb-rk">${n.rang}</span>`}
      <span class="nb-nm"><b>${esc(n.lab)}</b><span class="discret">${v ? `n° ${n.rang} · ` : ""}${DOM_BAC[n.dom] || ""}${n.ds ? ` · ${esc(n.ds)} le ${jourCourt(n.ds_date)}` : ""}</span></span>
      <span class="nb-p" title="Probabilité d'apparition à l'écrit"><span class="nb-t"><i style="width:${n.p}%"></i></span><b>${n.p} %</b></span>
      <span class="etiquette ${e.cls}">${e.txt}</span>`;
    const ligne = n.enLigne ? `<a class="nb-row${img}" href="${PAGE_BAC}#n=${n.id}" title="S'entraîner sur cette notion">${inner}<span class="nb-go" aria-hidden="true">→</span></a>`
      : `<div class="nb-row off${img}">${inner}<span class="nb-go"></span></div>`;
    if (!nbFichesBac()) return ligne;
    const fn = noteFiche(hist, n.id), comprise = fn !== null && fn >= 16;
    return `<div class="nb-ligne">${ligne}${ficheBac(n.id) ? `<a class="nb-fiche${comprise ? " comprise" : ""}" href="#/fiche/${n.id}" title="Fiche de révision : ${esc(n.lab)}${fn !== null ? ` · vérification : ${SIP.nb(fn, 3)}/20` : ""}">Fiche${comprise ? " ✓" : ""}</a>` : `<span class="nb-fiche vide" aria-hidden="true"></span>`}</div>`;
  }
  // fiche ou cours complet s'il est chargé, sinon son titre (contenu/index-bac.js) : assez pour les listes et le tableau de bord
  const INDEX = (quoi) => (SIP.INDEX_BAC && SIP.INDEX_BAC[quoi]) || {};
  const ficheBac = (id) => (SIP.FICHES_BAC && SIP.FICHES_BAC[id]) || INDEX("fiches")[id] || null;
  // meilleure note /20 à la vérification de la fiche (« Vérifie que tu as compris »)
  const noteFiche = (hist, id) => { const t = (hist || []).filter((h) => h.type === "externe" && h.module === "fiche-" + id); return t.length ? Math.max(...t.map((h) => sur20(h.score, h.score_max))) : null; };
  const idsFiches = () => Object.keys(SIP.FICHES_BAC || INDEX("fiches")), idsCours = () => Object.keys(SIP.COURS_BAC || INDEX("cours"));
  const nbFichesBac = () => idsFiches().length;
  function notionsBac(hist) {
    const B = SIP.BAC, auj = SIP.aujourdhui(), dans7 = SIP.ajouterJours(auj, 7);
    const vues = B.notions.filter((n) => n.cours && n.cours <= dans7).sort((a, b) => a.rang - b.rang);
    const avenir = B.notions.filter((n) => !(n.cours && n.cours <= dans7)).sort((a, b) => (a.cours || "9").localeCompare(b.cours || "9") || a.rang - b.rang);
    const valides = B.notions.filter((n) => etatNotion(n, hist).valide).length, enLigne = B.notions.filter((n) => n.enLigne).length;
    return `<h2>Mes notions du bac <span class="discret">${valides} validée${valides > 1 ? "s" : ""} · ${vues.length} vue${vues.length > 1 ? "s" : ""} ou en cours · ${enLigne} sur ${B.notions.length} en ligne</span></h2>
      <p class="discret">Classées par fréquence à l'écrit. Clique sur une notion pour t'entraîner : 16/20 à une série avant le DS la valide, ou les trois étapes de la préparation de son DS.${nbFichesBac() ? ` Le bouton « Fiche » ouvre la fiche de révision de la notion (<a href="#/fiches-bac">toutes les fiches</a>).` : ""}</p>
      <div class="nb-liste">${vues.map((n) => ligneNotion(n, hist)).join("") || `<p class="discret">Les premières notions arrivent avec le premier cours.</p>`}</div>
      ${avenir.length ? `<details class="sequence nb-avenir"><summary><span>À venir</span><span class="discret">${pluriel(avenir.length, "notion")}, dans l'ordre du planning</span></summary>
        <div class="nb-liste">${avenir.map((n) => ligneNotion(n, hist)).join("")}</div></details>` : ""}`;
  }
  function outilsBac(hist) {
    const il7 = SIP.ajouterJours(SIP.aujourdhui(), -6);
    const jours = new Set(hist.filter((h) => h.type === "revision_jour" && SIP.jourTahiti(h.fait_le) >= il7).map((h) => SIP.jourTahiti(h.fait_le))).size;
    const blancs = hist.filter((h) => h.module === "bac-blanc"), dernier = blancs[0];
    const parc = hist.filter((h) => h.module === "bac-parcours" && SIP.jourTahiti(h.fait_le) >= il7).length;
    const nbFiches = SIP.METHODE ? SIP.METHODE.fiches.length : 0;
    return `<div class="grille outils${SIP.vignette ? " a-img" : ""}">
      <a class="carte tuile ${jours >= 5 ? "fait" : "a-faire"}" href="${PAGE_BAC}#revision">${vue("revision-jour")}
        <div class="discret">Révision du jour</div><div class="grand">${jours}<small> / 7 j</small></div>
        <div class="discret">5 à 10 minutes par jour pour ancrer les formules.</div></a>
      <a class="carte tuile" href="${PAGE_BAC}#parcours">${vue("parcours")}
        <div class="discret">Mon parcours</div><div class="grand">${parc ? `${parc}<small> cette sem.</small>` : "Faiblesses"}</div>
        <div class="discret">10 questions sur les notions que tu maîtrises le moins.</div></a>
      ${tuileDSBlancs(hist)}
      <a class="carte tuile" href="${PAGE_BAC}#blanc">${vue("sujet-blanc")}
        <div class="discret">Sujet blanc</div><div class="grand">${dernier ? `${SIP.nb(sur20(dernier.score, dernier.score_max), 3)}<small> / 20</small>` : "40 min"}</div>
        <div class="discret">${dernier ? `Dernier le ${SIP.fmtDate(dernier.fait_le)} · ${pluriel(blancs.length, "sujet")}.` : "20 questions chronométrées, en conditions d'examen."}</div></a>
      ${SIP.MISSIONS && SIP.MISSIONS.total().possibles ? (() => { const t = SIP.MISSIONS.total(); return `<a class="carte tuile" href="#/fiches-bac">${vue("missions")}
        <div class="discret">Missions des fiches</div><div class="grand">${t.gagnees}<small> / ${t.possibles} ★</small></div>
        <div class="discret">Manipule les animations et gagne tes étoiles.</div></a>`; })() : ""}
      ${idsCours().length ? `<a class="carte tuile" href="#/cours">${vue("cours")}
        <div class="discret">Les cours</div><div class="grand">${idsCours().length}<small> cours</small></div>
        <div class="discret">Ceux du prof, à relire écran par écran.</div></a>` : ""}
      ${nbFiches ? `<a class="carte tuile" href="#/methode">${vue("methode")}
        <div class="discret">Réussir l'écrit</div><div class="grand">${nbFiches}<small> fiches</small></div>
        <div class="discret">Calculer, conclure, gérer ton temps.</div></a>` : ""}
      ${(() => { const n = defisSchemas(SIP.session.get(), hist); return `<a class="carte tuile" href="entrainements/schemas.html">${vue("schema-simu")}
        <div class="discret">Schéma simu</div><div class="grand">${n ? `${n}<small> défi${n > 1 ? "s" : ""}</small>` : "Simuler"}</div>
        <div class="discret">Dessiner un schéma électrique et le simuler : contacteurs, relais, moteur.</div></a>`; })()}
    </div>`;
  }
  function vueMethode() {
    const M = SIP.METHODE; if (!M) { location.hash = "#/tableau"; return; }
    $app.innerHTML = `<p class="no-print"><a href="#/tableau">← Retour</a></p>
      <div class="print-tete"><img src="assets/logo-papara.svg" alt="" width="54" height="43"><div><div class="eyebrow">Lycée Tuianu Le Gayic · Papara · Terminale SI</div><b>${esc(M.titre)}</b></div></div>
      <div class="me-tete"><h1>${esc(M.titre)}</h1><p class="discret">${esc(M.intro)}</p></div>
      <nav class="sommaire no-print" aria-label="Fiches">${M.fiches.map((f, i) => `<button class="btn sec" type="button" data-go="${f.id}">${i + 1}. ${esc(f.titre)}</button>`).join("")}</nav>
      <div class="methodes">${M.fiches.map((f, i) => `<section class="fiche methode" id="m-${f.id}"><div class="fiche-tete"><div class="fiche-titre">${i + 1}. ${esc(f.titre)}</div></div>${f.img ? `<figure class="me-img">${f.img}</figure>` : ""}${f.html}</section>`).join("")}</div>
      <p class="pied no-print"><a href="#/tableau">← Tableau de bord</a> · <button class="btn-lien" type="button" id="imp">Imprimer les fiches</button></p>`;
    $app.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => document.getElementById("m-" + b.dataset.go).scrollIntoView({ behavior: "smooth", block: "start" })));
    document.getElementById("imp").onclick = () => window.print();
  }
  // Fiches de révision par notion (contenu/fiches-bac.js) : lisibles sans connexion, imprimables sur une page A4
  const jourLong = (d) => new Date(d + "T12:00:00-10:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Pacific/Tahiti" });
  function vueFicheBac(id) {
    const F = ficheBac(id), connecte = !!SIP.session.get();
    if (!F) { location.hash = connecte ? "#/fiches-bac" : "#/"; return; }
    const n = SIP.BAC ? SIP.BAC.notions.find((x) => x.id === id) : null;
    const ds = n && n.ds ? ` · ${esc(n.ds)} le ${jourLong(n.ds_date)}` : "", pour = n ? `${DOM_BAC[n.dom] || ""}${n.ds ? `, pour le ${esc(n.ds)} du ${jourLong(n.ds_date)}` : ""}` : "";
    const liens = (F.liens || []).filter((l) => ficheBac(l));
    const anim = SIP.ANIMS_BAC && SIP.ANIMS_BAC[id];
    $app.innerHTML = `<p class="no-print"><a href="${connecte ? "#/fiches-bac" : "#/"}">← ${connecte ? "Toutes les fiches" : "Accueil"}</a></p>
      <div class="print-tete"><img src="assets/logo-papara.svg" alt="" width="54" height="43"><div><div class="eyebrow">Lycée Tuianu Le Gayic · Papara · Terminale SI · fiche de révision${ds}</div><b>${esc(F.titre)}</b></div></div>
      <div class="fiche-bac-tete${vue(id) ? " a-img" : ""} no-print">
        <div><h1>${esc(F.titre)}</h1><p class="fiche-pour">${pour}</p>${F.sous ? `<p class="discret">${esc(F.sous)}</p>` : ""}</div>${vue(id)}
        <div class="fiche-bac-actions">${coursBac(id) ? `<a class="btn sec" href="#/cours/${id}">Le cours</a>` : ""}${n && n.enLigne ? `<a class="btn" href="${PAGE_BAC}#n=${id}">S'entraîner sur cette notion</a>` : ""}${anim && SIP.OBSERVE && SIP.OBSERVE.nb(id) ? `<button class="btn sec" type="button" id="go-obs">Observe et réponds <span class="discret">${SIP.OBSERVE.nb(id)} questions</span></button>` : anim ? `<button class="btn sec" type="button" id="go-obs">Comprendre en manipulant</button>` : ""}${(SIP.ACTIVITES || []).filter((x) => x.notions.includes(id)).map((x) => `<a class="btn sec" href="${x.page}">${esc(x.bouton)}</a>`).join("")}<button class="btn sec" type="button" id="imp">Imprimer</button></div>
      </div>
      <article class="fiche fiche-bac">${F.html}</article>
      ${anim ? `<details class="sequence anim-pli no-print" id="anim-pli"><summary><span>Comprendre en manipulant</span><span class="discret">${esc(anim.titre)}${SIP.OBSERVE && SIP.OBSERVE.nb(id) ? ` · observe et réponds (${SIP.OBSERVE.nb(id)} questions)` : ""}${SIP.MISSIONS && SIP.MISSIONS.nb(id) ? " · animation et missions à étoiles" : " · animation"}</span></summary>
        <section class="anim${SIP.OBSERVE && SIP.OBSERVE.nb(id) ? " obs-mode" : ""}" id="anim" aria-labelledby="anim-t">
          ${SIP.OBSERVE && SIP.OBSERVE.nb(id) ? `<div class="an-modes" role="tablist" aria-label="Mode"><button type="button" class="an-mode" role="tab" data-mode="observe" aria-selected="true">Observe et réponds <span class="discret">${SIP.OBSERVE.nb(id)} questions</span></button><button type="button" class="an-mode" role="tab" data-mode="manipuler" aria-selected="false">Manipuler <span class="discret">curseurs et missions</span></button></div>` : ""}
          <div class="anim-tete"><h2 id="anim-t">${esc(anim.titre)}</h2>${anim.consigne ? `<p class="an-consigne-manip">${anim.consigne}</p>` : ""}</div><div class="anim-zone"></div></section></details>` : ""}
      ${liens.length ? `<p class="no-print fiche-liens">Fiches liées : ${liens.map((l) => `<a href="#/fiche/${l}">${esc(ficheBac(l).titre)}</a>`).join(" · ")}</p>` : ""}
      <p class="pied no-print">${connecte ? `<a href="#/tableau">← Tableau de bord</a> · ` : ""}<a href="#/fiches-bac">Toutes les fiches</a></p>`;
    document.getElementById("imp").onclick = () => window.print();
    signesFiche($app.querySelector(".fiche-bac"), $app.querySelector(".fiche-bac-tete"));
    if (SIP.VERIF) {
      try { VERIF_EN_COURS = SIP.VERIF.monter($app.querySelector(".fiche-bac"), id, { titre: F.titre, connecte, apercu: SIP.apercu.actif(), lienEntrainement: n && n.enLigne ? `${PAGE_BAC}#n=${id}` : null }); }
      catch (e) { console.error(e); }
    }
    if (anim) {
      // l'animation ne se monte qu'à l'ouverture du volet (et une seule fois) : la fiche reste légère à lire
      const pli = $app.querySelector("#anim-pli"); let montee = false;
      const monter = () => {
        if (montee || !pli.open) return; montee = true;
        try { ANIM_EN_COURS = anim.monter($app.querySelector(".anim-zone"), SIP.ANIM) || null; }
        catch (e) { console.error(e); $app.querySelector("#anim").remove(); return; }
        if (SIP.MISSIONS) { try { MISSIONS_EN_COURS = SIP.MISSIONS.monter($app.querySelector(".anim-zone"), id); } catch (e) { console.error(e); } }
        const section = $app.querySelector("#anim"), opts = { titre: F.titre, lienEntrainement: n && n.enLigne ? `${PAGE_BAC}#n=${id}` : null };
        const mode = (m) => {
          section.classList.toggle("obs-mode", m === "observe");
          section.querySelectorAll(".an-mode").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.mode === m)));
          if (OBSERVE_EN_COURS) { try { OBSERVE_EN_COURS.arreter(); } catch (e) { /* rien */ } OBSERVE_EN_COURS = null; }
          if (m === "observe" && SIP.OBSERVE) { try { OBSERVE_EN_COURS = SIP.OBSERVE.monter($app.querySelector(".anim-zone"), id, opts); } catch (e) { console.error(e); } }
        };
        section.querySelectorAll(".an-mode").forEach((b) => (b.onclick = () => mode(b.dataset.mode)));
        if (SIP.OBSERVE && SIP.OBSERVE.nb(id)) mode("observe");
      };
      pli.addEventListener("toggle", monter);
      const go = $app.querySelector("#go-obs");
      if (go) go.onclick = () => { if (!pli.open) pli.open = true; monter(); pli.scrollIntoView({ behavior: "smooth", block: "start" }); };
      if (location.hash.endsWith("#anim") || sessionStorage.getItem("sip-anim-ouverte") === "1") { pli.open = true; monter(); }
      pli.addEventListener("toggle", () => { try { sessionStorage.setItem("sip-anim-ouverte", pli.open ? "1" : "0"); } catch (e) {} });
    }
  }
  // le plan de la fiche (un bouton par partie) et le signe de chaque partie : l'essentiel, les formules, la méthode, l'exemple, les pièges
  const SIGNES = [[/pi[èe]ge/i, "pieges", '<path d="M12 4L2.800 20h18.400z"/><path d="M12 10v4.500M12 17.300v.1"/>'], [/exemple/i, "exemple", '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/><path d="M13.500 7l3.500 3.500"/>'], [/m[ée]thode/i, "methode", '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5.500l1.300-1V8M3.800 12.500c.4-1.600 2.700-1.200 2.300.2L3.900 15H6.300M4 17h2l-1.200 1.400c1.800 0 1.600 2.300-.8 1.900"/>'],
    [/formule|relation/i, "formules", '<path d="M14.500 4.500c-2.500-.8-3.500.8-3.800 3L9 17c-.4 2.200-1.600 3.300-3.800 2.500"/><path d="M7 10.500h6M14 13l5 6M19 13l-5 6"/>'], [/./, "essentiel", '<path d="M9 17.500h6M10 20.500h4"/><path d="M12 3.500a6 6 0 0 0-3.600 10.800c.6.5.9 1.100.9 1.800v.4h5.400v-.4c0-.7.300-1.300.9-1.800A6 6 0 0 0 12 3.500z"/>']];
  function signesFiche(art, tete) {
    if (!art) return; const H = [...art.children].filter((x) => x.tagName === "H3"); if (H.length < 2) return;
    const plan = document.createElement("nav"); plan.className = "fiche-plan no-print"; plan.setAttribute("aria-label", "Plan de la fiche");
    H.forEach((h, i) => {
      const t = h.textContent.trim(), g = SIGNES.find((x) => x[0].test(t)); h.id = h.id || "partie-" + i; h.classList.add(g[1]);
      h.insertAdjacentHTML("afterbegin", `<span class="fic" aria-hidden="true"><svg viewBox="0 0 24 24">${g[2]}</svg></span>`);
      const a = document.createElement("a"); a.href = location.hash; a.textContent = t.split(/ : | \(/)[0]; a.onclick = (e) => { e.preventDefault(); h.scrollIntoView({ behavior: "smooth", block: "start" }); }; plan.appendChild(a);
    });
    if (tete) tete.after(plan);
  }
  // Le cours d'une notion (contenu/cours-bac.js) : des écrans courts, à projeter en classe par le professeur
  // (#/cours/<id>/projeter : un écran à la fois, en grand, flèches du clavier), puis à relire sur le téléphone.
  const coursBac = (id) => (SIP.COURS_BAC && SIP.COURS_BAC[id]) || INDEX("cours")[id] || null;
  // les cours de BTS et de Seconde : un cours par module de questions, avec le même identifiant
  const coursModule = (id) => (SIP.COURS_BTS || {})[id] || (SIP.COURS_2SI || {})[id] || (SIP.INDEX_BTS || {})[id] || (SIP.INDEX_2SI || {})[id] || null, idsCoursBTS = () => Object.keys(SIP.INDEX_BTS || {});          // un cours par module de questions
  let PROJ = null;                                 // écouteur clavier du mode projection, retiré en quittant
  function ecranHTML(C, e, i, proj) {
    const rep = e.r ? `<div class="cours-cherche"><button class="btn sec" type="button" data-rep="${i}">Voir la réponse</button><div class="cours-rep" hidden>${e.r}</div></div>` : "";
    return `<section class="cours-ecran${e.cls ? " " + e.cls : ""}" id="e-${i}" data-i="${i}">
      <div class="cours-num">${i + 1} / ${C.ecrans.length}</div>
      ${e.t ? `<h2>${e.t}</h2>` : ""}
      <div class="cours-corps">${e.html || ""}</div>
      ${e.q ? `<div class="cours-q"><span class="eyebrow">Cherche avec moi</span><div>${e.q}</div>${rep}</div>` : ""}
    </section>`;
  }
  function vueListeCours() {
    const B = SIP.BAC, ids = idsCours(), connecte = !!SIP.session.get();
    const notions = B ? B.notions.filter((n) => ids.includes(n.id)).sort((a, b) => (a.ds_date || "9").localeCompare(b.ds_date || "9") || a.rang - b.rang) : [];
    const groupes = [];
    notions.forEach((n) => { const g = groupes.find((x) => x.ds === n.ds); g ? g.l.push(n) : groupes.push({ ds: n.ds, date: n.ds_date, l: [n] }); });
    const groupe = (g) => `<h2>${esc(g.ds || "En autonomie")} <span class="discret">${g.date ? jourLong(g.date) : "sans DS : des notions plus rares à l'écrit, à lire seul"}</span></h2>
        <div class="nv cours">${g.l.map((n) => { const C = coursBac(n.id); return `<a class="nv-c" href="#/cours/${n.id}">${vue(n.id)}<span class="nv-t"><span><b>${esc(C.titre)}</b>
          <span class="discret">${esc(C.sous || n.lab)}</span></span><span class="suite">${C.n || C.ecrans.length} écrans</span></span></a>`; }).join("")}</div>`;
    const auj = SIP.aujourdhui(), passes = groupes.filter((g) => g.date && g.date < auj).reverse();
    $app.innerHTML = `<p class="no-print"><a href="${connecte ? "#/tableau" : "#/"}">← ${connecte ? "Tableau de bord" : "Accueil"}</a></p>
      <h1>Les cours</h1>
      <p class="discret">Les cours présentés en classe, écran par écran : relis-les avant la fiche et la série. Chaque cours commence par « pourquoi », avance une idée à la fois, et finit par les pièges qui coûtent des points au DS.</p>
      ${groupes.filter((g) => !g.date || g.date >= auj).map(groupe).join("")}
      ${passes.length ? `<h2 class="fb-avant">Déjà tombés en DS</h2>${passes.map(groupe).join("")}` : ""}`;
  }
  // les cours de BTS, rangés par épreuve comme le tableau de bord ; en deuxième année, ceux de la première à la fin
  function vueListeCoursBTS(an) {
    const s = SIP.session.get(), deux = an === 2, N = s && /^BTS/.test(s.niveau) ? [s.niveau] : [`BTS${an}-STI`, `BTS${an}-ADM`];
    const des = (niveaux) => niveaux.flatMap((n) => SIP.modulesDu(n)).filter((m, i, L) => coursModule(m.id) && L.findIndex((x) => x.id === m.id) === i);
    const rang = (m) => UNITES_BTS.findIndex((U) => U.id === uniteModule(m));          // une seule grille, dans l'ordre des épreuves : pas de rangée à moitié vide
    const carte = (m) => { const C = coursModule(m.id), U = UNITES_BTS[rang(m)]; return `<a class="nv-c" href="#/cours/${m.id}">${vue(m.id)}<span class="nv-t"><span><b>${esc(C.titre)}</b><span class="discret">${esc(C.sous || m.titre)}</span></span><span class="suite nv-pied"><span>${C.n || C.ecrans.length} écrans</span>${U ? `<span class="nv-u" title="${esc(U.nom)}">${U.id}</span>` : ""}</span></span></a>`; };
    const grille = (L) => `<div class="nv cours">${[...L].sort((x, y) => rang(x) - rang(y)).map(carte).join("")}</div>`;
    const M = des(N), avant = deux ? des(N.map((n) => n.replace("BTS2", "BTS1"))).filter((m) => !M.some((x) => x.id === m.id)) : [];
    $app.innerHTML = `<p class="no-print"><a href="${s ? "#/tableau" : "#/"}">← ${s ? "Tableau de bord" : "Accueil"}</a></p>
      <h1>Les cours de BTS ${an}</h1>
      <p class="discret">Les cours présentés en classe, écran par écran. Lis le cours, puis fais les questions : ce sont les mêmes images.</p>
      ${grille(M)}
      ${avant.length ? `<h2>Revoir la première année <span class="discret">les bases qui retombent en BTS 2</span></h2>${grille(avant)}` : ""}`;
  }
  // les cours de Seconde : ceux du projet, puis les autres, comme sur le tableau de bord
  function vueListeCours2SI() {
    const s = SIP.session.get(), M = SIP.modulesDu("2SI").filter((m) => coursModule(m.id)), projet = (m) => /^2si-pl/.test(m.id);
    const carte = (m) => { const C = coursModule(m.id); return `<a class="nv-c" href="#/cours/${m.id}">${vue(m.id)}<span class="nv-t"><span><b>${esc(C.titre)}</b><span class="discret">${esc(C.sous || m.titre)}</span></span><span class="suite">${C.n || C.ecrans.length} écrans</span></span></a>`; };
    const groupe = (t, sous, L) => (L.length ? `<h2>${t} <span class="discret">${sous}</span></h2><div class="nv cours">${L.map(carte).join("")}</div>` : "");
    $app.innerHTML = `<p class="no-print"><a href="${s ? "#/tableau" : "#/"}">← ${s ? "Tableau de bord" : "Accueil"}</a></p>
      <h1>Les cours de Seconde</h1>
      <p class="discret">Les cours présentés en classe, écran par écran. Lis le cours, cherche la question de chaque écran, puis fais l'entraînement.</p>
      ${groupe("Projet planeur", "un cours avant chaque entraînement du projet", M.filter(projet))}${groupe("Information et énergie", "dans toutes les machines, du robot à la bouilloire", M.filter((m) => !projet(m)))}`;
  }
  function vueCours(id, mode) {
    if (PROJ) { document.removeEventListener("keydown", PROJ); PROJ = null; window.onresize = null; }
    document.body.classList.remove("projection");
    const ses = SIP.session.get(), bts = /^bts[12]?/.test(id || "") ? (/^bts2/.test(id) ? 2 : 1) : 0, sec = /^2si/.test(id || ""), mod = bts || sec;          // mod : un cours lié à un module de questions
    if (id === "bts1" || id === "bts2" || (!id && ses && /^BTS/.test(ses.niveau))) return vueListeCoursBTS(bts || (/^BTS2/.test(ses.niveau) ? 2 : 1));
    if (id === "2si" || (!id && ses && ses.niveau === "2SI")) return vueListeCours2SI();
    if (!id) return vueListeCours();
    const C = mod ? coursModule(id) : coursBac(id), connecte = !!ses;
    if (!C || !C.ecrans) { location.hash = ficheBac(id) ? "#/fiche/" + id : connecte ? "#/tableau" : "#/"; return; }
    const n = SIP.BAC ? SIP.BAC.notions.find((x) => x.id === id) : null, F = ficheBac(id);
    const ds = n && n.ds ? ` · ${esc(n.ds)} le ${jourLong(n.ds_date)}` : "", pour = n ? `${DOM_BAC[n.dom] || ""}${n.ds ? `, pour le ${esc(n.ds)} du ${jourLong(n.ds_date)}` : ""}` : "";
    const proj = mode === "projeter";
    const ecrans = C.ecrans.map((e, i) => ecranHTML(C, e, i, proj)).join("");
    const liens = `${F ? `<a class="btn sec" href="#/fiche/${id}">La fiche</a>` : ""}${n && n.enLigne ? `<a class="btn" href="${PAGE_BAC}#n=${id}">S'entraîner</a>` : ""}${mod && connecte ? `<a class="btn" href="#/module/${id}">Les questions</a>` : ""}`;
    if (proj) {
      document.body.classList.add("projection");
      $app.innerHTML = `<div class="proj">
        <div class="proj-barre"><span class="proj-titre">${esc(C.titre)}</span><span class="proj-compte" id="proj-compte"></span>
          <button class="btn sec" type="button" id="proj-prev" aria-label="Écran précédent">←</button><button class="btn sec" type="button" id="proj-next" aria-label="Écran suivant">→</button>
          <a class="btn sec" href="#/cours/${id}" id="proj-quit">Quitter</a></div>
        <div class="proj-zone">${ecrans}</div></div>`;
      const S = [...$app.querySelectorAll(".cours-ecran")]; let k = 0;
      try { k = Math.min(S.length - 1, Math.max(0, Number(sessionStorage.getItem("sip-cours-" + id) || 0))); } catch (err) { /* rien */ }
      // un écran du cours remplit la hauteur du vidéoprojecteur, réponse comprise : on réduit ce qui dépasse (jamais sous 72 %), on agrandit
      // ce qui laisse de la place (jusqu'à 124 %, pour le fond de la classe), ou on met la question à côté du cours quand le texte reste alors plus grand
      const page = document.documentElement, trop = () => Math.max(page.scrollHeight - window.innerHeight, page.scrollWidth - window.innerWidth);
      const tenir = (sec, large) => {
        let z = 1; const regler = (v) => { z = v; sec.style.zoom = v === 1 ? "" : v.toFixed(2); sec.style.maxWidth = v === 1 ? "" : Math.round((large ? 1560 : 1200) / v) + "px"; };
        sec.classList.toggle("large", large); regler(1);
        if (trop() > 2) while (trop() > 2 && z > 0.72) regler(z - 0.03);
        else { while (z < 1.22 && trop() <= 2) regler(z + 0.04); if (trop() > 2) regler(z - 0.04); }
        return z - Math.max(0, trop()) / 2000;
      };
      const ajuster = () => {
        const sec = S[k], rep = sec.querySelector(".cours-rep"), cachee = rep && rep.hidden;
        if (window.innerWidth < 900) { sec.style.zoom = sec.style.maxWidth = ""; sec.classList.remove("large"); return; }
        if (cachee) rep.hidden = false;
        const seul = tenir(sec, false); if (seul < 0.93 && sec.querySelector(".cours-q") && tenir(sec, true) <= seul + 0.02) tenir(sec, false);
        if (cachee) rep.hidden = true;
      };
      const montrer = (j) => {
        k = Math.max(0, Math.min(S.length - 1, j));
        S.forEach((sec, i) => { sec.hidden = i !== k; });
        document.getElementById("proj-compte").textContent = `${k + 1} / ${S.length}`;
        document.getElementById("proj-prev").disabled = k === 0; document.getElementById("proj-next").disabled = k === S.length - 1;
        try { sessionStorage.setItem("sip-cours-" + id, String(k)); } catch (err) { /* rien */ }
        ajuster(); window.scrollTo(0, 0);
      };
      montrer(k); window.onresize = ajuster; if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (PROJ) ajuster(); });
      document.getElementById("proj-prev").onclick = () => montrer(k - 1);
      document.getElementById("proj-next").onclick = () => montrer(k + 1);
      PROJ = (ev) => {
        if (ev.target.closest("input,textarea,select")) return;
        if (ev.key === "ArrowRight" || ev.key === "PageDown" || ev.key === " ") { ev.preventDefault(); montrer(k + 1); }
        else if (ev.key === "ArrowLeft" || ev.key === "PageUp") { ev.preventDefault(); montrer(k - 1); }
        else if (ev.key === "Escape") location.hash = "#/cours/" + id;
        else if (ev.key === "Enter") { const b = S[k].querySelector("[data-rep]:not([hidden])"); if (b) b.click(); }
      };
      document.addEventListener("keydown", PROJ);
    } else {
      $app.innerHTML = `<p class="no-print"><a href="${connecte ? "#/tableau" : "#/"}">← ${connecte ? "Tableau de bord" : "Accueil"}</a></p>
        <div class="print-tete"><img src="assets/logo-papara.svg" alt="" width="54" height="43"><div><div class="eyebrow">Lycée Tuianu Le Gayic · Papara · ${bts ? `BTS Électrotechnique, année ${bts}` : sec ? "Seconde SI" : "Terminale SI"} · cours${ds}</div><b>${esc(C.titre)}</b></div></div>
        <div class="fiche-bac-tete${vue(id) ? " a-img" : ""} no-print">
          <div><h1>${esc(C.titre)}</h1><p class="fiche-pour">${pour}</p>${C.sous ? `<p class="discret">${esc(C.sous)}</p>` : ""}</div>${vue(id)}
          <div class="fiche-bac-actions"><a class="btn" href="#/cours/${id}/projeter">Projeter</a>${liens}<button class="btn sec" type="button" id="imp">Imprimer</button>${ses && ses.apercu ? `<button class="btn sec" type="button" id="imp-sans" title="Une feuille à compléter : la place des réponses reste vide">Imprimer sans les réponses</button>` : ""}</div>
        </div>
        ${C.objectifs ? `<div class="carte cours-obj"><h2>Ce que tu dois savoir faire${mod ? "" : " au DS"}</h2><ul>${C.objectifs.map((o) => `<li>${o}</li>`).join("")}</ul></div>` : ""}
        <article class="cours">${ecrans}</article>
        <div class="carte cours-fin"><b>Et maintenant ?</b> ${mod ? (connecte ? `Fais <a href="#/module/${id}">les questions de ce cours</a> : les valeurs changent à chaque essai.` : `Connecte-toi, puis fais les questions de ce cours.`) : (F ? `Relis <a href="#/fiche/${id}">la fiche</a> (une page, à garder), puis ` : "Puis ") + (n && n.enLigne ? `<a href="${PAGE_BAC}#n=${id}">entraîne-toi</a> : les valeurs changent à chaque essai.` : "entraîne-toi.")}${mod ? "" : (SIP.ACTIVITES || []).filter((x) => x.notions.includes(id)).map((x) => ` À faire aussi : <a href="${x.page}">${esc(x.titre)}</a>.`).join("")}</div>
        <p class="pied no-print">${connecte ? `<a href="#/tableau">← Tableau de bord</a> · ` : `<a href="#/">← Accueil</a> · `}<a href="#/cours${connecte ? "" : bts ? "/bts" + bts : sec ? "/2si" : ""}">Tous les cours</a></p>`;
      document.getElementById("imp").onclick = () => window.print();
      const sans = document.getElementById("imp-sans"); if (sans) sans.onclick = () => { const b = document.body, fin = () => { b.classList.remove("impr-sans"); window.removeEventListener("afterprint", fin); }; b.classList.add("impr-sans"); window.addEventListener("afterprint", fin); window.print(); };
    }
    $app.querySelectorAll("[data-rep]").forEach((b) => (b.onclick = () => { b.hidden = true; b.nextElementSibling.hidden = false; }));
  }
  // un dessin par matière, si l'image de la notion (assets/vignettes.js) n'est pas là
  const ICD = {
    ana: '<rect x="8.500" y="3.500" width="7" height="5" rx="1"/><rect x="3" y="15.500" width="7" height="5" rx="1"/><rect x="14" y="15.500" width="7" height="5" rx="1"/><path d="M12 8.500V12M6.500 15.500V12h11v3.500"/>',
    meca: '<circle cx="12" cy="12" r="3"/><path d="M12 3.500v2.700M12 17.800v2.700M3.500 12h2.700M17.800 12h2.700M6 6l1.900 1.900M16.100 16.100L18 18M18 6l-1.900 1.900M7.900 16.100L6 18"/><circle cx="12" cy="12" r="6"/>',
    ener: '<path d="M13.500 2.800L5.500 13.500h5.500l-1 7.700 8-10.700H13z"/>',
    info: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.500 6V3M14.500 6V3M9.500 21v-3M14.500 21v-3M6 9.500H3M6 14.500H3M21 9.500h-3M21 14.500h-3"/>',
    auto: '<rect x="9.500" y="5" width="8" height="5.500" rx="1"/><circle cx="4.800" cy="7.700" r="1.800"/><path d="M6.600 7.700h2.900M17.500 7.700H21M19.300 7.700V18H4.800V9.500"/>',
    simu: '<path d="M4 4v16h16"/><path d="M7 16c2.500 0 2.500-8 5.500-8s3 4 6.500 4"/>',
    phy: '<path d="M2.500 12c2-6 4.500-6 6.300 0s4.400 6 6.400 0 4.300-6 6.300 0"/>'
  };
  async function vueFichesBac() {
    const connecte = !!SIP.session.get(); if (connecte && !ETAT) await chargerEtat();
    const B = SIP.BAC, ids = idsFiches(), hist = (ETAT && ETAT.historique) || [], auj = SIP.aujourdhui();
    const notions = B ? B.notions.filter((n) => ids.includes(n.id)).sort((a, b) => (a.ds_date || "9").localeCompare(b.ds_date || "9") || a.rang - b.rang) : [];
    const groupes = [];
    notions.forEach((n) => { const g = groupes.find((x) => x.ds === n.ds); g ? g.l.push(n) : groupes.push({ ds: n.ds, date: n.ds_date, l: [n] }); });
    const reste = B ? B.notions.length - notions.length : 0;
    const ligne = (n) => {
      const fn = noteFiche(hist, n.id), plus = [DOM_BAC[n.dom] || "", SIP.ANIMS_BAC && SIP.ANIMS_BAC[n.id] ? "avec une animation" : ""].filter(Boolean).join(", ");
      return `<li class="fb-l"><a class="fb-a" href="#/fiche/${n.id}">${vueMini(n.id) || `<span class="fb-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${ICD[n.dom] || ICD.ana}</svg></span>`}
        <span class="fb-t"><b>${esc(ficheBac(n.id).titre)}</b><span class="discret">${plus}${SIP.MISSIONS ? SIP.MISSIONS.etoilesHTML(n.id) : ""}</span></span>${fn !== null ? etiquetteNote(fn, 20) : ""}</a>${coursBac(n.id) ? `<a class="btn sec" href="#/cours/${n.id}" aria-label="Cours : ${esc(ficheBac(n.id).titre)}">Cours</a>` : ""}</li>`;
    };
    const groupe = (g) => `<section class="fb-g"><h2>${esc(g.ds || "Pour l'écrit du bac")} <span class="discret">${g.date ? jourLong(g.date) : ""}</span></h2><ul class="fb">${g.l.map(ligne).join("")}</ul></section>`;
    const avenir = groupes.filter((g) => !g.date || g.date >= auj), passes = groupes.filter((g) => g.date && g.date < auj);
    $app.innerHTML = `<h1>Fiches de révision</h1>
      <p class="chapeau">Une page par notion : l'essentiel, les formules, la méthode, un exemple corrigé et les pièges. Lis-la avant de t'entraîner, relis-la la veille du DS.</p>
      <div class="fb-plus">${SIP.METHODE ? `<a class="btn sec" href="#/methode">Réussir l'écrit : la méthode</a>` : ""}${idsCours().length ? `<a class="btn sec" href="#/cours">Tous les cours</a>` : ""}</div>
      ${bilanEtoiles()}
      <div class="fb-gs">${avenir.map(groupe).join("")}</div>
      ${passes.length ? `<h2 class="fb-avant">Déjà tombées en DS</h2><div class="fb-gs">${passes.reverse().map(groupe).join("")}</div>` : ""}
      ${reste > 0 ? `<p class="discret" style="margin-top:18px">${pluriel(reste, "autre notion")} : leur fiche arrive au fil de l'année.</p>` : ""}`;
    if (!SIP.charger.pret("fiche")) SIP.charger("fiche").then(() => { if (/^#\/fiches-bac/.test(location.hash)) vueFichesBac(); }).catch(() => {});          // les animations et les étoiles des missions, dès qu'elles sont là
  }
  // étoiles des missions (gardées dans ce navigateur)
  function bilanEtoiles() {
    if (!SIP.MISSIONS) return "";
    const t = SIP.MISSIONS.total(); if (!t.possibles) return "";
    const pc = Math.round((100 * t.gagnees) / t.possibles);
    return `<div class="etoiles-bilan"><svg class="mq-etoile plein" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.85 6.03 6.62.78-4.9 4.53 1.3 6.54L12 17.2l-5.87 3.28 1.3-6.54-4.9-4.53 6.62-.78z"/></svg>
      <b>${t.gagnees}<small> / ${t.possibles}</small></b><span class="discret">étoiles gagnées dans les missions des animations</span><span class="nb-t" aria-hidden="true"><i style="width:${pc}%"></i></span></div>`;
  }
  function ligneModule(m, hist) {
    const essais = hist.filter((h) => h.module === m.id), n = essais.length;
    const best = essais.reduce((b, h) => Math.max(b, sur20(h.score, h.score_max)), -1);
    const v = vueMini(m.id), rond = `<span class="mod-n ${n ? SIP.appreciation(best).cls : ""}" title="${n ? "meilleure note sur 20" : "pas encore fait"}">${n ? SIP.nb(best, 2) : ""}</span>`;
    if (coursModule(m.id)) return `<div class="mod-l${v ? " a-img" : ""}">${v || rond}<span class="mod-t"><b><a class="qc-a" href="#/module/${m.id}">${esc(m.titre)}</a></b><span class="discret">${esc(m.description || "")}${n ? ` ${pluriel(n, "essai")}.` : ""}</span>
        <span class="qc-b"><a href="#/cours/${m.id}" aria-label="Cours : ${esc(m.titre)}">Cours</a><a href="#/module/${m.id}" aria-hidden="true" tabindex="-1">Questions</a></span></span>${v ? rond : ""}</div>`;
    return `<a class="mod-l${v ? " a-img" : ""}" href="#/module/${m.id}">${v || rond}
      <span class="mod-t"><b>${esc(m.titre)}</b><span class="discret">${esc(m.description || "")}${n ? ` ${pluriel(n, "essai")}.` : ""}</span></span>${v ? rond : ""}<span class="mod-a">${n ? "Refaire" : "Commencer"}</span></a>`;
  }
  function blocsModules(modules, hist, sansTitre) {
    if (!modules.length) return sansTitre ? "" : `<h2>Entraînements</h2><p class="discret">Aucun module pour l'instant.</p>`;
    const seqs = [];
    modules.forEach((m) => { const k = m.sequence || "Entraînements"; let g = seqs.find((x) => x.nom === k); if (!g) seqs.push((g = { nom: k, ms: [] })); g.ms.push(m); });
    const rang = (nom) => { if (/^projet/i.test(nom)) return -1; const m = /^S(\d+)/.exec(nom); return m ? +m[1] : 1000; };
    seqs.sort((a, b) => rang(a.nom) - rang(b.nom));
    const conseil = moduleConseille(modules, hist);
    return (sansTitre ? `<p class="discret">${nbQ(modules).replace(/^./, (c) => c.toUpperCase())} questions par module, tu pars de 20 points, −${SIP.PENALITE} par erreur.</p>` : `<div class="h2-lien"><h2>Entraînements <span class="discret">${nbQ(modules)} questions, ${SIP.PENALITE} points de moins par erreur</span></h2>${modules.some((m) => coursModule(m.id)) ? `<a href="#/cours">Tous les cours</a>` : ""}</div>`) + seqs.map((g) => {
      const h = hist.filter((x) => g.ms.some((m) => m.id === x.module));
      const moy = h.length ? h.reduce((a, x) => a + sur20(x.score, x.score_max), 0) / h.length : null;
      const faits = g.ms.filter((m) => hist.some((x) => x.module === m.id)).length;
      const open = modules.length <= 6 || (conseil && g.ms.includes(conseil.m));          // la suite conseillée est ouverte d'avance ; tout, s'il y en a peu
      return `<details class="sequence" ${open ? "open" : ""}><summary><span>${esc(g.nom.replace(" · ", " : "))}</span>
        <span class="discret">${faits ? `${faits} sur ${g.ms.length} faits` : pluriel(g.ms.length, "entraînement")}${moy !== null ? ` <span class="sr">moyenne</span> ${etiquetteNote(moy, SIP.NOTE_MAX)}` : ""}</span></summary>
        ${g.ms.map((m) => ligneModule(m, hist)).join("")}</details>`;
    }).join("");
  }

  const LIB_TYPE = { entrainement: "Questions de cours", revision_hebdo: "Révision de la semaine", externe: "Exercice", revision_jour: "Révision du jour" };
  const libelle = (x) => (/^fiche-/.test(x.module) ? "Fiche" : /^flash-/.test(x.module) ? "Flash" : /^e4-devoir-/.test(x.module) ? "Devoir noté" : /^(dsb?-|ds-?blanc)/.test(x.module) ? "DS blanc" : LIB_TYPE[x.type] || "Exercice");
  const quand = (iso) => new Date(iso).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "Pacific/Tahiti" });
  // une page encore vide : une image, ce qui viendra ici, et par où commencer
  const pageVide = (scene, titre, texte) => `<div class="images"><div class="image large"><span class="image-d">${SIP.decor ? SIP.decor.scene(scene) : ""}</span><span class="image-t"><b>${titre}</b><span>${texte}</span>
      <span class="rang"><a class="btn" href="#/tableau">Choisir un entraînement</a></span></span></div></div>`;
  function tableHistorique(h) {
    if (!h.length) return pageVide("notes", "Pas encore de note", "Ta première note s'affichera ici, avec la courbe de tes progrès. Chaque série se refait autant que tu veux, avec d'autres valeurs : c'est la meilleure note qui compte.");
    return `<div class="table-defil"><table class="notes-t"><thead><tr><th>Entraînement</th><th>Date</th><th class="num">Note</th></tr></thead><tbody>${h.map((x) =>
      `<tr><td><b>${esc(x.titre || (SIP.module(x.module) || {}).titre || x.module)}</b><span class="discret">${libelle(x)}</span></td><td>${quand(x.fait_le)}</td>
      <td class="num">${SIP.flash && !SIP.flash.noteVisible(x.module) ? `<span class="etiquette" title="La note s'affichera à la fin du chrono">rendu ✓</span>` : etiquetteNote(x.score, x.score_max)}</td></tr>`).join("")}</tbody></table></div>`;
  }

  async function vueHistorique() {
    await Promise.all([chargerEtat(), majFlash(SIP.session.get())]);
    const h = ETAT.historique || [], N = h.filter((x) => x.score !== null && x.score_max && !(SIP.flash && !SIP.flash.noteVisible(x.module))).map((x) => ({ x, n: sur20(x.score, x.score_max) }));
    const moy = (L) => (L.length ? L.reduce((a, y) => a + y.n, 0) / L.length : 0), der = N.slice(0, 10), av = N.slice(10, 20);
    const G = N.slice(0, 30).reverse(), bilan = N.length < 3 ? "" : (() => {
      const d = moy(der), e = av.length >= 5 ? d - moy(av) : null;
      return `<p class="chapeau">Tes ${der.length} dernières notes : <b>${SIP.nb(d, 3)}/20</b> en moyenne${e === null ? "" : Math.abs(e) < 0.5 ? ", comme les dix d'avant" : e > 0 ? `, ${SIP.nb(e, 2)} point${e >= 2 ? "s" : ""} de plus que les dix d'avant` : `, ${SIP.nb(-e, 2)} point${-e >= 2 ? "s" : ""} de moins que les dix d'avant`}.</p>`; })();
    $app.innerHTML = `<h1>Mes notes</h1>${bilan}
      ${G.length > 1 ? `<div class="carte"><div class="notes-g grand" role="img" aria-label="Mes ${G.length} dernières notes sur 20, de la plus ancienne à la plus récente">${G.map((y) => `<i class="${SIP.appreciation(y.n).cls}" style="height:${Math.max(3, y.n * 5)}%" title="${esc(y.x.titre || y.x.module)} : ${SIP.nb(y.n, 3)}/20, ${quand(y.x.fait_le)}"></i>`).join("")}</div>
        <div class="notes-axe"><span>${quand(G[0].x.fait_le)}</span><span>${quand(G[G.length - 1].x.fait_le)}</span></div></div>` : ""}
      ${tableHistorique(h)}`;
  }

  // ---------- Entraînement ----------
  function vueModule(id) {
    const m = SIP.module(id); const s = SIP.session.get();
    if (!m || !moduleOuvert(m, s.niveau)) return (location.hash = "#/tableau");
    serieEnCours = true; auProjet("debut", { module: m.id });
    SIP.lancerSerie($app, {
      titre: m.titre,
      questions: SIP.tirerQuestions(m.questions, m.nbQuestions || 10),
      surQuitter: () => { serieEnCours = false; if (CADRE) { auProjet("quitter"); return; } location.hash = "#/tableau"; },
      surFin: async (res) => {
        serieEnCours = false;
        const envoye = await ecrire("enregistrer", { module: m.id, titre: m.titre, type: "entrainement", score: res.score, score_max: res.score_max, duree_s: res.duree_s, details: res.details });
        await chargerEtat();
        vueResultat(m.titre, res, envoye, m.fiches.map((f) => f.id), false, () => vueModule(id), m.competences);
        auProjet("fin", { module: m.id, score: res.score, score_max: res.score_max, envoye: !!envoye });
      }
    });
  }

  function vueResultat(titre, res, envoye, proposees, hebdo, refaire, competences) {
    const note = sur20(res.score, res.score_max), app = SIP.appreciation(note);
    const erreurs = res.details.filter((d) => (d.erreurs !== undefined ? d.erreurs > 0 : d.pts < 1));
    const nbErr = res.erreurs !== undefined ? res.erreurs : erreurs.length;
    const fichesErreur = new Set(erreurs.map((d) => d.fiche).filter(Boolean));
    const dejaAdoptees = new Set((ETAT.fiches || []).map((f) => f.fiche_id));
    const aProposer = proposees.map((id) => SIP.FICHES[id]).filter(Boolean);
    const nouvelles = aProposer.filter((f) => !dejaAdoptees.has(f.id));

    const etat = (d) => (d.erreurs !== undefined ? (!d.erreurs ? "ok" : d.essais === 2 && d.erreurs === 1 ? "mi" : "ko") : d.pts < 1 ? "ko" : "ok"), tour = 2 * Math.PI * 62;
    $app.innerHTML = `<h1>${esc(titre)}</h1>
      <div class="carte bilan-note">
        <svg class="jauge ${app.cls}" viewBox="0 0 148 148" role="img" aria-label="${SIP.nb(note, 3)} sur 20"><circle class="f" cx="74" cy="74" r="62"/>${note > 0 ? `<circle class="v" cx="74" cy="74" r="62" stroke-dasharray="${(tour * note) / 20} ${tour}"/>` : ""}<text class="n" x="74" y="84">${SIP.nb(note, 3)}</text><text class="s" x="74" y="104">sur 20</text></svg>
        <div><h2>${app.txt}</h2>
          <div class="film" role="img" aria-label="${res.details.length - erreurs.length} questions justes du premier coup sur ${res.details.length}">${res.details.map((d) => `<i class="${etat(d)}"></i>`).join("")}</div>
          <div class="discret">${nbErr ? `${pluriel(nbErr, "erreur")}, ${nbErr * SIP.PENALITE} points de moins` : "Aucune erreur"}. Temps : ${Math.floor(res.duree_s / 60)} min ${res.duree_s % 60} s.</div>
        </div><div style="grid-column:1/-1">
        ${competences && competences.some((c) => SIP.COMPETENCES[c]) ? `<details class="comp-d"><summary>Compétences travaillées</summary><ul>${competences.map((c) => SIP.COMPETENCES[c] ? `<li><b>${c}</b> ${esc(SIP.COMPETENCES[c].txt)}</li>` : "").join("")}</ul></details>` : ""}
        <p class="discret">${SIP.apercu.actif() ? "Aperçu : résultat gardé dans ce navigateur, rien n'est transmis." : envoye ? "Résultat enregistré : ton professeur le voit." : "Pas de réseau : résultat gardé sur cet appareil, envoi automatique plus tard."}</p></div>
      </div>

      ${erreurs.length ? `<h2>À corriger</h2><div class="corrections">${erreurs.map((d) =>
        `<div class="correction"><div>${esc(d.q)}</div><div class="rang" style="gap:6px 16px"><span class="discret">Ta réponse : <s>${esc(d.rep)}</s></span><span>Attendu : <b>${esc(d.attendu)}</b></span>${d.erreurs ? `<span class="etiquette ko">−${SIP.PENALITE * d.erreurs}</span>` : ""}</div></div>`).join("")}</div>` : ""}

      ${hebdo ? blocRelireHebdo(fichesErreur) : blocFiches(aProposer, nouvelles, dejaAdoptees, fichesErreur)}

      <div class="rang" style="margin-top:24px">
        ${refaire ? `<button class="btn sec" id="refaire">Refaire un entraînement</button>` : ""}
        ${CADRE ? `<button class="btn" type="button" id="au-projet">Retour à ma mission</button>` : `<a class="btn sec" href="#/tableau">Retour à l'accueil</a>`}
      </div>`;
    const rf = document.getElementById("refaire"); if (rf && refaire) rf.onclick = refaire;
    const ap = document.getElementById("au-projet"); if (ap) ap.onclick = () => auProjet("quitter");
    const ad = document.getElementById("adopter");
    if (ad) ad.onclick = async () => {
      const ids = [...document.querySelectorAll(".choix-fiche input:checked")].map((i) => i.value);
      if (!ids.length) return;
      ad.disabled = true;
      await ecrire("adopter", ids); await chargerEtat();
      document.getElementById("bloc-fiches").innerHTML = `<div class="carte fait"><h3>${pluriel(ids.length, "fiche ajoutée", "fiches ajoutées")} à ton programme ✓</h3>
        <p>Lis-les <b>chaque jour pendant ${SIP.CYCLE} jours</b> (2 minutes suffisent). Première lecture : maintenant !</p>
        <a class="btn" href="#/fiches">Lire mes fiches du jour</a></div>`;
    };
  }

  function blocFiches(toutes, nouvelles, deja, erreurFiches) {
    if (!toutes.length) return "";
    const lignes = toutes.map((f) => {
      const d = deja.has(f.id);
      return `<label class="choix-fiche ${erreurFiches.has(f.id) ? "signale" : ""}">
        <input type="checkbox" value="${f.id}" ${d ? "disabled checked" : erreurFiches.has(f.id) ? "checked" : ""}>
        <span><b>${esc(f.titre)}</b> ${d ? `<span class="etiquette ok">déjà dans ton programme</span>` : ""} ${erreurFiches.has(f.id) ? `<span class="etiquette ko">erreur sur ce point</span>` : ""}
        <br><span class="discret">${esc(f.recto)}</span></span></label>`;
    }).join("");
    return `<h2>Mini-fiches à mémoriser</h2>
      <div id="bloc-fiches">
      <p class="discret">Les fiches des notions où tu t'es trompé(e) sont cochées ; coche aussi celles que tu veux consolider. Tu les reliras <b>chaque jour pendant ${SIP.CYCLE} jours</b>, puis elles seront ancrées. Chaque semaine, une révision les reprend toutes.</p>
      ${(ETAT.fiches || []).length >= 25 ? `<p class="astuce">Tu as déjà ${(ETAT.fiches || []).length} fiches en programme : n'ajoute que celles qui correspondent à tes erreurs pour garder une lecture quotidienne raisonnable.</p>` : ""}
      <div class="choix-fiches">${lignes}</div>
      ${nouvelles.length ? `<p><button class="btn" id="adopter">Ajouter à mon programme</button></p>` : `<p class="discret">Toutes ces fiches sont déjà dans ton programme.</p>`}
      </div>`;
  }
  function blocRelireHebdo(fichesErreur) {
    if (!fichesErreur.size) return `<div class="carte fait" style="margin-top:16px"><h3>Aucune erreur : tes fiches tiennent bon.</h3></div>`;
    return `<h2>Fiches à relire en priorité</h2>${[...fichesErreur].map((id) => SIP.FICHES[id]).filter(Boolean).map((f) => carteFiche(f, true)).join("")}`;
  }

  // ---------- Fiches ----------
  function carteFiche(f, ouverte, suivi) {
    return `<div class="fiche" style="margin-bottom:12px">
      <div class="fiche-tete"><span class="fiche-titre">${esc(f.titre)}</span><span class="discret">${esc(f.moduleTitre)}</span></div>
      ${ouverte ? f.verso : `<div class="fiche-recto">${esc(f.recto)}</div>`}
      ${suivi ? `<div class="cycle"><span style="width:${Math.min(100, (100 * suivi.jour) / SIP.CYCLE)}%"></span></div>
        <div class="discret">${suivi.ancree ? "Ancrée ✓" : `Jour ${suivi.jour} / ${SIP.CYCLE}`} · lue ${pluriel(suivi.nb_lectures, "fois", "fois")}</div>` : ""}
    </div>`;
  }

  async function vueFichesDuJour() {
    $app.innerHTML = `<p class="discret">Chargement…</p>`;
    await chargerEtat();
    const file = fichesSuivies().filter((f) => f.active && !f.lu_aujourdhui);
    const total = file.length; let i = 0;
    if (!fichesSuivies().some((f) => f.active)) {
      $app.innerHTML = `<p><a href="#/tableau">← Retour</a></p><h1>Fiches du jour</h1><div class="carte im-vide">${vue("fiches")}<p>Tu n'as pas encore de fiche en cours. Termine un entraînement : des mini-fiches te seront proposées à la fin.</p><a class="btn" href="#/tableau">Choisir un entraînement</a></div>`;
      return;
    }
    const suivante = () => {
      if (i >= total) {
        $app.innerHTML = `<h1>Fiches du jour ✓</h1><div class="carte fait"><h3>C'est fait pour aujourd'hui.</h3>
          <p>Série : <b>${pluriel(serie() || 1, "jour")}</b> d'affilée. Reviens demain : c'est la répétition quotidienne qui ancre les fiches.</p>
          <div class="rang"><a class="btn" href="#/tableau">Accueil</a><a class="btn sec" href="#/mes-fiches">Relire toutes mes fiches</a></div></div>`;
        return;
      }
      const f = file[i];
      $app.innerHTML = `<div class="serie-tete"><a href="#/tableau">← Accueil</a><div class="serie-titre">Fiches du jour</div><div class="serie-score">${i + 1} / ${total}</div></div>
        <div class="barre"><span style="width:${(i / total) * 100}%"></span></div>
        <div id="zf">${carteFiche(f.contenu, false, f)}</div>
        <p class="discret">Essaie de répondre de tête <b>avant</b> de retourner la fiche.</p>
        <div class="rang" id="actions"><button class="btn" id="retourner">Retourner la fiche</button></div>`;
      document.getElementById("retourner").onclick = () => {
        document.getElementById("zf").innerHTML = `<div class="fiche-recto" style="padding:0 0 8px">${esc(f.contenu.recto)}</div>` + carteFiche(f.contenu, true, f);
        document.getElementById("actions").innerHTML = `<button class="btn ok" data-su="1">Je savais ✓</button><button class="btn ko" data-su="0">À revoir ✗</button>`;
        document.querySelectorAll("[data-su]").forEach((b) => (b.onclick = async () => {
          document.querySelectorAll("[data-su]").forEach((x) => (x.disabled = true));
          await ecrire("lire", { fiche_id: f.fiche_id, su: b.dataset.su === "1" });
          i++; suivante();
        }));
      };
    };
    if (!total) {
      $app.innerHTML = `<p><a href="#/tableau">← Retour</a></p><h1>Fiches du jour ✓</h1><div class="carte fait"><p>Toutes tes fiches ont été lues aujourd'hui. Série : <b>${pluriel(serie(), "jour")}</b>.</p><a class="btn sec" href="#/mes-fiches">Relire quand même</a></div>`;
      return;
    }
    suivante();
  }

  async function vueMesFiches() {
    await chargerEtat();
    const fs = fichesSuivies().sort((a, b) => a.jour - b.jour);
    const jours = new Set(ETAT.jours_lecture || []);
    const cal = Array.from({ length: 60 }, (_, k) => { const d = SIP.ajouterJours(SIP.aujourdhui(), k - 59); return `<i class="${jours.has(d) ? "lu" : ""} ${k === 59 ? "auj" : ""}" title="${d}"></i>`; }).join("");
    const enCours = fs.filter((f) => f.active), anc = fs.filter((f) => f.ancree), sr = serie();
    $app.innerHTML = `<h1>Mes fiches</h1>
      ${fs.length ? "" : pageVide("fiches", "Aucune fiche pour l'instant", `À la fin d'un entraînement, le site te propose les fiches des questions ratées. Ajoute-les, puis relis-les deux minutes par jour pendant ${SIP.CYCLE} jours : c'est comme ça qu'on retient.`)}
      ${fs.length ? `<div class="carte cal-c"><div><h2>Mes 60 derniers jours</h2><p class="discret">${sr ? `${pluriel(sr, "jour")} de suite : continue.` : "Un carré plein, un jour où tu as relu tes fiches."}</p></div><div class="cal">${cal}</div></div>` : ""}
      ${enCours.length ? `<h2>En cours <span class="discret">${pluriel(enCours.length, "fiche")}</span></h2>${enCours.map((f) => carteFiche(f.contenu, true, f)).join("")}` : ""}
      ${anc.length ? `<h2>Ancrées <span class="discret">relues pendant ${SIP.CYCLE} jours</span></h2>${anc.map((f) => carteFiche(f.contenu, true, f)).join("")}` : ""}`;
  }

  // ---------- Mes compétences : où j'en suis, et quoi refaire ----------
  // Le calcul est dans contenu/competences.js (SIP.bilanComp) : la meilleure note de chaque activité, puis la moyenne.
  // Toucher une compétence ouvre ce qui la travaille, le plus fragile d'abord. En Terminale, une notion n'est proposée
  // qu'une fois vue en classe (ou si elle est au prochain DS).
  // les deux gardes servent quelques minutes, juste après une mise en ligne : le navigateur peut avoir gardé l'ancien contenu/competences.js
  const aComp = (n) => (SIP.aCompetences ? SIP.aCompetences(n) : SIP.modulesDu(n).some((m) => (m.competences || []).length));
  async function vueCompetences() {
    await chargerEtat();
    const s = SIP.session.get(), bts = /^BTS/.test(s.niveau); if (!aComp(s.niveau) || (bts && !SIP.dicoComp)) { location.replace("#/tableau"); return; }
    const dico = SIP.dicoComp ? SIP.dicoComp(s.niveau) : SIP.COMPETENCES, C = SIP.bilanComp(s.niveau, ETAT.historique || []), L = Object.values(C), tsi = s.niveau === "TSI" && SIP.BAC;
    const auj = SIP.aujourdhui(), pro = tsi ? listeDS().find((x) => x.prochain) : null, auProchain = (x) => !!pro && pro.notions.some((n) => n.id === x.cle);
    const ouverte = (x) => x.genre !== "notion" || (x.notion.enLigne && ((x.notion.cours && x.notion.cours <= auj) || auProchain(x)));
    const tag = (n) => { const r = SIP.appreciation(n); return `<span class="etiquette ${r.cls}">${SIP.nb(n, 3)}/20</span>`; };
    // l'ordre des remèdes : ce qui est raté, puis ce qui n'est pas encore fait (le prochain DS d'abord), puis ce qui est réussi, enfin les activités sans note
    const rang = (x) => (x.sans ? 200 : x.note !== null ? (x.note < 16 ? x.note : 100 + x.note) : 30 + (auProchain(x) ? 0 : x.genre === "notion" ? 1 : x.genre === "banc" ? 2 : 3));
    const remedes = (c) => c.act.filter((x) => x.note !== null || ouverte(x)).sort((x, y) => rang(x) - rang(y));
    const lien = (h, t) => `<a class="btn sec" href="${h}">${t}</a>`, vgDe = (x) => x.vg || (x.genre === "banc" ? (/^multi/.test(x.cle) ? "multi" : /^tracer/.test(x.cle) ? "tracer" : "banc") : x.cle), img = (id) => (SIP.vignette && SIP.vignette.a(id) ? SIP.vignette.ligne(id) : "");
    const boutons = (x) => (x.genre === "notion" ? `${ficheBac(x.cle) ? lien("#/fiche/" + x.cle, "Fiche") : ""}${lien(PAGE_BAC + "#n=" + x.cle, "Série")}`
      : x.page ? lien(x.page, x.note === null ? "Ouvrir" : "Refaire") : `${bts && coursModule(x.cle) ? lien("#/cours/" + x.cle, "Cours") : ""}${lien("#/module/" + x.cle, bts ? "Questions" : x.note === null ? "Commencer" : "Refaire")}`);
    const ligne = (x) => `<li><span class="cp-im">${img(vgDe(x))}</span><span class="cr-n">${esc(x.nom)}</span>${x.note !== null ? tag(x.note) : `<span class="discret">${x.sans ? "sans note" : "pas encore fait"}</span>`}<span class="cr-b">${boutons(x)}</span></li>`;
    // les groupes : les cinq unités de l'examen en BTS, les cinq domaines du programme en SI
    const G = (bts ? SIP.UNITES_COMP_BTS : ["Analyser", "Modéliser", "Expérimenter", "Communiquer", "Innover"].map((d) => ({ id: d, nom: d }))).map((g) => ({ g, codes: Object.keys(dico).filter((c) => dico[c].dom === g.id && (C[c] || dico[c].ailleurs)) })).filter((x) => x.codes.length);
    if (!bts) G.forEach((x) => x.codes.sort((u, v) => u.localeCompare(v, "fr", { numeric: true })));
    // une image par compétence : la sienne (BTS), sinon celle d'une activité qui la travaille, sans reprendre deux fois la même
    const prises = {}, imgDe = (c) => { const L2 = [dico[c].vg].concat(((C[c] || {}).act || []).map(vgDe)).filter((v) => v && img(v)), v = L2.find((y) => !prises[y]) || L2[0]; if (v) prises[v] = 1; return v ? img(v) : ""; };
    // par quoi commencer : trois activités, celles des compétences les plus fragiles ; sans aucune note, celles du prochain DS (SI) ou une par épreuve (BTS)
    const fragiles = L.filter((c) => c.moy !== null && c.moy < 16).sort((x, y) => x.moy - y.moy), notees = L.filter((c) => c.moy !== null).length, debut = [];
    const poser = (c, x) => { if (x && !x.sans && debut.length < 3 && !debut.some((d) => d.x === x)) debut.push({ c, x }); };
    fragiles.forEach((c) => poser(c, remedes(c)[0]));
    if (!notees && pro) L.forEach((c) => c.act.filter((x) => auProchain(x) || (x.genre === "banc" && (SIP.BANCS_ESSAI || []).some((y) => y.module === x.cle && y.ds === pro.ds))).forEach((x) => poser(c, x)));
    else if (!notees) (bts ? ["C6", "C2", "C3"].map((c) => C[c]).filter(Boolean) : L).forEach((c) => poser(c, remedes(c)[0]));
    const etat = (c) => (C[c] && C[c].moy !== null ? SIP.appreciation(C[c].moy).cls : ""), nom = (g) => (bts ? `<b>${esc(g.id)}</b> ${esc(g.nom)}` : `<b>${esc(g.nom)}</b>`), nC = G.reduce((a, x) => a + x.codes.length, 0);
    $app.innerHTML = `<h1>Mes compétences</h1>
      <p class="chapeau">${bts ? `Les ${nC} compétences du BTS Électrotechnique, rangées par épreuve. Touche une case pour voir ce qui la travaille. C'est un repère pour t'entraîner, pas ta note de CCF.` : "Ce que tu sais faire, d'après la meilleure note de chaque activité. Touche une compétence pour voir quoi refaire."}</p>
      <section class="carte cp-carte"><div class="cp-lignes">${G.map(({ g, codes }) => `<div class="cp-l"><span class="cp-g">${nom(g)}</span><span class="cp-cases">${codes.map((c) => `<button type="button" class="cp-case ${etat(c)}" data-cp="${c}" title="${esc(dico[c].txt)}" aria-label="${c} : ${esc(dico[c].txt)}">${c}</button>`).join("")}</span></div>`).join("")}</div>
        <p class="legende"><span class="etiquette ok">maîtrisé, 16 et plus</span> <span class="etiquette accent">en cours, 12 à 16</span> <span class="etiquette alerte">fragile, 8 à 12</span> <span class="etiquette ko">à retravailler, moins de 8</span> <span class="etiquette">pas encore travaillée</span></p></section>
      ${debut.length ? `<section class="carte comp-debut"><h2>Par quoi commencer${!notees && pro ? ` : le ${esc(pro.ds)}` : ""}</h2><ol>${debut.map(({ c, x }) => `<li><span class="cp-im">${img(vgDe(x))}</span><div><b>${esc(x.nom)}</b><span class="discret">${esc(dico[c.code].txt)}</span></div>${x.note !== null ? tag(x.note) : ""}<span class="cr-b">${boutons(x)}</span></li>`).join("")}</ol></section>` : notees ? `<section class="carte comp-debut"><h2>Rien de fragile pour l'instant</h2><p class="discret">Continue avec les activités pas encore faites, plus bas.</p></section>` : ""}
      ${G.map(({ g, codes }) => `<h2 class="cp-t">${bts ? `<span class="unite-code">${esc(g.id)}</span> ` : ""}${esc(g.nom)}${g.sous ? ` <span class="discret">${esc(g.sous)}</span>` : ""}</h2><div class="cp-grille">${codes.map((c) => {
        const x = C[c] || { act: [], moy: null }, faits = x.act.filter((a) => a.note !== null).length, R = C[c] ? remedes(x) : [];
        return `<details class="cp" id="cp-${c}"><summary><span class="cp-im">${imgDe(c)}</span><span class="cp-txt"><b>${esc(dico[c].txt)}</b><span class="discret">${c} · ${faits ? `${pluriel(faits, "activité")} sur ${x.act.length}` : dico[c].ailleurs || "pas encore travaillée"}</span><span class="comp-jauge"><span class="${etat(c)}" style="width:${x.moy !== null ? 5 * x.moy : 0}%"></span></span></span>${x.moy !== null ? tag(x.moy) : ""}</summary>
          ${dico[c].ailleurs && !R.length ? `<p class="discret cp-labo">Elle se travaille ${esc(dico[c].ailleurs)} : ton professeur l'observe là.</p>` : ""}${R.length ? `<ul class="cp-r">${R.slice(0, 6).map(ligne).join("")}</ul>${R.length > 6 ? `<p class="discret cp-plus">et ${pluriel(R.length - 6, "autre activité", "autres activités")}</p>` : ""}` : C[c] ? `<p class="discret cp-labo">Ce sera pour plus tard dans l'année : la notion n'a pas encore été vue en classe.</p>` : ""}</details>`;
      }).join("")}</div>`).join("")}`;
    $app.querySelectorAll("[data-cp]").forEach((k) => (k.onclick = () => { const d = document.getElementById("cp-" + k.dataset.cp); if (!d) return; d.open = true; d.scrollIntoView({ behavior: "smooth", block: "center" }); d.querySelector("summary").focus({ preventScroll: true }); }));
  }

  // ---------- Révision hebdomadaire ----------
  async function vueHebdo() {
    $app.innerHTML = `<p class="discret">Chargement…</p>`;
    await chargerEtat();
    const fs = fichesSuivies();
    if (!fs.length) {
      $app.innerHTML = `<p><a href="#/tableau">← Retour</a></p><h1>Révision de la semaine</h1><div class="carte im-vide">${vue("hebdo")}<p>La révision porte sur tes fiches. Ajoute d'abord des fiches à la fin d'un entraînement.</p></div>`;
      return;
    }
    const lancer = () => {
      // Priorité : fiches « à revoir », puis les plus récentes, puis les ancrées
      const ordre = SIP.R.melange(fs).sort((a, b) => (a.dernier_su === false ? -1 : 0) - (b.dernier_su === false ? -1 : 0));
      const qs = []; const n = SIP.CFG.questionsRevisionHebdo || 10; let tour = 0;
      while (qs.length < n && tour < 5) {
        ordre.forEach((f) => { const q = (f.contenu.quiz || [])[tour]; if (q && qs.length < n) qs.push({ type: "qcm", enonce: `<span class="etiquette accent">${esc(f.contenu.titre)}</span><br>${q.enonce}`, choix: q.choix, bonne: q.bonne, fiche: f.fiche_id, explication: `Relis la fiche « ${esc(f.contenu.titre)} ».` }); });
        tour++;
      }
      const questions = SIP.R.melange(qs).map((q) => { const o = SIP.R.melange(q.choix.map((_, k) => k)); return Object.assign({}, q, { choix: o.map((k) => q.choix[k]), bonne: o.indexOf(q.bonne) }); });
      serieEnCours = true;
      SIP.lancerSerie($app, {
        titre: "Révision de la semaine", questions,
        surQuitter: () => { serieEnCours = false; location.hash = "#/tableau"; },
        surFin: async (res) => {
          serieEnCours = false;
          const envoye = await ecrire("enregistrer", { module: "revision-hebdo", titre: "Révision de la semaine", type: "revision_hebdo", score: res.score, score_max: res.score_max, duree_s: res.duree_s, details: res.details });
          await chargerEtat();
          vueResultat("Révision de la semaine", res, envoye, [], true);
        }
      });
    };
    $app.innerHTML = `<p><a href="#/tableau">← Retour</a></p><h1>Révision de la semaine</h1>
      <div class="carte ${ETAT.hebdo_fait ? "fait" : "a-faire"}">
        <p>${ETAT.hebdo_fait ? "Tu as déjà fait ta révision cette semaine. Tu peux la refaire (elle sera aussi enregistrée)." : `${SIP.CFG.questionsRevisionHebdo || 10} questions tirées de tes ${pluriel(fs.length, "fiche")}, en priorité celles marquées « à revoir ».`}</p>
        <button class="btn" id="go">${ETAT.hebdo_fait ? "Refaire" : "Commencer"}</button></div>`;
    document.getElementById("go").onclick = lancer;
  }

  // ---------------- Flash du début de séance (assets/flash.js, contenu/flashs.js) ----------------
  async function vueFlash(date) {
    if (!SIP.flash) { location.hash = "#/tableau"; return; }
    $app.innerHTML = `<p class="discret">Chargement…</p>`;
    await Promise.all([chargerEtat(), majFlash(SIP.session.get())]);
    const s = SIP.session.get(), hist = ETAT.historique || [];
    if (!date) return SIP.flash.liste($app, s.niveau, hist);
    SIP.flash.eleve($app, date, { hist, ecrire });
  }
  const estProjFlash = (h) => h[0] === "flash" && (h[1] === "projeter" || h[2] === "projeter");

  // ---------------- Routeur ----------------
  async function router() {
    if (MISSIONS_EN_COURS) { try { MISSIONS_EN_COURS.arreter(); } catch (e) { /* rien */ } }
    MISSIONS_EN_COURS = null;
    if (OBSERVE_EN_COURS) { try { OBSERVE_EN_COURS.arreter(); } catch (e) { /* rien */ } }
    OBSERVE_EN_COURS = null;
    if (VERIF_EN_COURS) { try { VERIF_EN_COURS.arreter(); } catch (e) { /* rien */ } }
    VERIF_EN_COURS = null;
    if (ANIM_EN_COURS && ANIM_EN_COURS.arreter) { try { ANIM_EN_COURS.arreter(); } catch (e) { /* rien */ } }
    ANIM_EN_COURS = null;
    if (PROJ) { document.removeEventListener("keydown", PROJ); PROJ = null; window.onresize = null; }
    if (SIP.flash) SIP.flash.arreter();
    document.body.classList.remove("projection");
    entete(); banniere(); document.body.classList.toggle("en-serie", /^#\/(module|flash\/\d|hebdo)\b/.test(location.hash));
    document.body.classList.toggle("lecture", /^#\/(module|hebdo|fiche|fiches|mes-fiches|methode|historique|competences|cours\/[^/]+$)(\/|$)/.test(location.hash));
    const h = location.hash.replace(/^#\/?/, "").split("/");
    const s = SIP.session.get();
    window.scrollTo(0, 0); let paquet = null;
    try {
      if (CADRE && s && (h[0] === "tableau" || h[0] === "")) { auProjet("quitter"); $app.innerHTML = `<p class="discret">Retour au projet…</p>`; return; }
      if (h[0] === "apercu") return await vueApercu(h[1]);
      // le contenu de la classe (assets/charger.js) : chargé une fois, avant la première vue qui en a besoin
      paquet = estProjFlash(h) ? "TSI" : h[0] === "fiche" ? "fiche" : h[0] === "cours" ? (/^bts[12]$/.test(h[1] || "") ? h[1].toUpperCase() : /^bts/.test(h[1] || "") ? "cours BTS" : h[1] === "2si" ? "2SI" : /^2si/.test(h[1] || "") ? "cours 2SI" : h[1] ? "cours" : s && /^(BTS|2SI)/.test(s.niveau) ? s.niveau : "TSI") : s ? (/^(module|hebdo)$/.test(h[0]) && SIP.charger.serie ? SIP.charger.serie(s.niveau) : s.niveau) : null;
      if (paquet && !SIP.charger.pret(paquet)) {
        $app.innerHTML = ATTENTE;
        const ici = location.hash; await SIP.charger(paquet); if (location.hash !== ici) return;          // l'élève est déjà parti ailleurs : l'autre appel s'en occupe
      }
      if (estProjFlash(h) && SIP.flash) return SIP.flash.projeter($app, h[1] === "projeter" ? (h[2] || null) : h[1]);
      if (!s) { if (h[0] === "connexion") return vueConnexion(h[1]); if (CADRE) return vueConnexion("2SI"); /* dans le projet planeur : directement la connexion de Seconde SI */ if (h[0] === "fiche") return vueFicheBac(h[1]); if (h[0] === "cours") return vueCours(h[1], h[2]); return vueAccueil(); }
      switch (h[0]) {
        case "module": return vueModule(h[1]);
        case "fiches": return await vueFichesDuJour();
        case "mes-fiches": return await vueMesFiches();
        case "hebdo": return await vueHebdo();
        case "historique": return await vueHistorique();
        case "competences": return await vueCompetences();
        case "tableau": return await vueTableau();
        case "methode": return vueMethode();
        case "fiche": return vueFicheBac(h[1]);
        case "cours": return vueCours(h[1], h[2]);
        case "flash": return await vueFlash(h[1]);
        case "ds": return await vueDS(h[1]);
        case "fiches-bac": return await vueFichesBac();
        default: location.hash = "#/tableau";
      }
    } catch (e) {
      if (e.message === "SESSION_EXPIREE") return;
      console.error(e); if (e.reseau) return sansReseau(paquet);
      $app.innerHTML = `<p class="erreur">Erreur : ${esc(e.message)}</p><p><a href="#/tableau">Recharger</a></p>`;
    }
  }
  // pendant le chargement : la forme de la page qui arrive (invisible les deux premiers dixièmes de seconde)
  const ATTENTE = `<div class="squelette" role="status"><span class="sr">Chargement…</span><i class="sq-t"></i><i class="sq-l"></i><i class="sq-g"></i><i></i><i></i><i></i><i></i></div>`;
  // le contenu n'arrive pas (réseau coupé, ou qui rame) : une image, une phrase, et le site réessaie tout seul
  function sansReseau(p) {
    const ici = location.hash, la = () => location.hash === ici && document.getElementById("sans-reseau");
    $app.innerHTML = `<div class="images" id="sans-reseau"><div class="image large"><span class="image-d">${SIP.decor ? SIP.decor.scene("reseau") : ""}</span><span class="image-t"><b>Le réseau ne répond pas</b><span>Le contenu de ta classe n'est pas encore arrivé. Le site réessaie tout seul, tu peux laisser cette page ouverte.</span>
      <span class="rang"><button class="btn" type="button" id="reessayer">Réessayer maintenant</button></span></span></div></div>`;
    document.getElementById("reessayer").onclick = router;
    const encore = () => { if (la()) SIP.charger(p).then(() => { if (la()) router(); }, () => setTimeout(encore, 8000)); };
    setTimeout(encore, 5000);
  }
  window.addEventListener("online", () => { if (document.getElementById("sans-reseau")) router(); });
  window.addEventListener("hashchange", router);
  window.addEventListener("beforeunload", (e) => { if (serieEnCours && !CADRE) { e.preventDefault(); e.returnValue = ""; } });          // dans le projet, c'est la page du projet qui demande « Sûr ? »
  window.addEventListener("online", () => SIP.viderFile().then(banniere));
  SIP.viderFile().catch(() => {}).then(banniere);
  // Aperçu resté ouvert alors que le professeur s'est déconnecté de l'espace prof : on en sort
  if (SIP.apercu.actif()) SIP.statutProf().then((st) => { if (st === "non") { SIP.apercu.quitter(); ETAT = null; aller(SIP.session.get() ? "#/tableau" : "#/"); } }).catch(() => {});
  router();
})(window.SIP);
