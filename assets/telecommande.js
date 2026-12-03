/* SI Papara — Télécommande des robots (entrainements/telecommande.html)
   Le téléphone (n'importe lequel : l'appli SI Papara sur iPhone, Android, un ordinateur) pilote un robot à micro:bit qui
   fait tourner le programme de l'activité « Télécommande » de la page Robots (blocs de la catégorie « Téléphone » :
   outils/robots/pilote-telecommande.ts). Pas de Bluetooth : les ordres partent par Internet (Supabase Realtime) vers la
   page Relais, ouverte sur l'ordinateur de la salle, dont la micro:bit « relais » les envoie aux robots par radio.
   Protocole : assets/telecommande-protocole.js.
   La télécommande se dessine (bouton « Modifier ») : boutons, joystick, curseurs, affichages, messages. Elle est gardée
   dans ce navigateur et dans l'adresse de la page (#t=…), que le code QR « Ouvrir sur mon téléphone » emporte. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const CFG = window.SIP_CONFIG || {};
  const CLE = "sip_telecommande_v1";
  const lireLS = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrireLS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* navigation privée */ } };

  // les boutons : leur code (celui des blocs « bouton … du téléphone ») et le nom qu'ils ont dans les blocs
  const CODES = [[1, "▲"], [2, "▼"], [3, "◀"], [4, "▶"], [5, "A"], [6, "B"], [7, "C"], [8, "D"],
    [9, "1"], [10, "2"], [11, "3"], [12, "4"], [13, "5"], [14, "6"], [15, "7"], [16, "8"]];
  const NOM_CODE = Object.fromEntries(CODES);
  const COULEURS = { gris: "Gris", bleu: "Bleu", vert: "Vert", rouge: "Rouge", jaune: "Jaune", violet: "Violet" };
  const TYPES = { bouton: "Bouton", joystick: "Joystick", curseur: "Curseur", affichage: "Affichage", messages: "Messages" };

  const BASE = {
    nom: "Ma télécommande",
    controles: [
      { t: "joystick", vitesse: 60 },
      { t: "bouton", code: 5, texte: "A", couleur: "vert" },
      { t: "bouton", code: 6, texte: "B", couleur: "rouge" },
      { t: "bouton", code: 7, texte: "C", couleur: "bleu" },
      { t: "bouton", code: 8, texte: "D", couleur: "jaune" },
      { t: "affichage", nom: "distance", texte: "Distance (cm)" },
      { t: "messages" }
    ]
  };

  // ---------- la télécommande : vérifiée, gardée, partagée par l'adresse ----------
  const borne = (v, a, b, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d; };
  const court = (t, n, d) => { const s = String(t == null ? "" : t).replace(/[\n\r,]/g, " ").trim().slice(0, n); return s || d; };
  function nettoyer(d) {
    const sortie = { nom: court(d && d.nom, 40, "Ma télécommande"), controles: [] };
    let joystick = false;
    for (const c of ((d && Array.isArray(d.controles)) ? d.controles : []).slice(0, 24)) {
      if (!c || !TYPES[c.t]) continue;
      if (c.t === "bouton") sortie.controles.push({ t: "bouton", code: borne(c.code, 1, 16, 5), texte: court(c.texte, 8, NOM_CODE[borne(c.code, 1, 16, 5)]), couleur: COULEURS[c.couleur] ? c.couleur : "gris" });
      else if (c.t === "joystick") { if (joystick) continue; joystick = true; sortie.controles.push({ t: "joystick", vitesse: borne(c.vitesse, 10, 100, 60) }); }
      else if (c.t === "curseur") {
        const min = borne(c.min, -1000, 1000, 0), max = Math.max(min + 1, borne(c.max, -1000, 1000, 100));
        sortie.controles.push({ t: "curseur", n: borne(c.n, 1, 4, 1), texte: court(c.texte, 20, "Curseur"), min, max, val: borne(c.val, min, max, min) });
      } else if (c.t === "affichage") sortie.controles.push({ t: "affichage", nom: court(c.nom, 9, "valeur").replace(/\s+/g, ""), texte: court(c.texte, 24, "") });
      else sortie.controles.push({ t: "messages" });
    }
    return sortie;
  }
  const versTexte = (d) => btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const depuisTexte = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));
  // la salle (le relais) donnée par l'adresse : …#salle=1234 (le code QR de la page Relais)
  const salleDeLAdresse = (() => { const m = /[#&]salle=(\d{4})/.exec(location.hash); return m ? m[1] : null; })();
  function lireDepart() {
    const m = /[#&]t=([A-Za-z0-9_-]+)/.exec(location.hash);
    if (m) { try { return nettoyer(depuisTexte(m[1])); } catch (e) { /* adresse abîmée */ } }
    try { const t = localStorage.getItem(CLE); if (t) return nettoyer(JSON.parse(t)); } catch (e) { /* rien */ }
    return nettoyer(BASE);
  }
  let tc = lireDepart();
  function garder() {
    tc = nettoyer(tc);
    try { localStorage.setItem(CLE, JSON.stringify(tc)); } catch (e) { /* navigation privée */ }
    const salle = (L && L.code) || salleDeLAdresse;
    try { history.replaceState(null, "", location.pathname + location.search + "#" + (salle ? "salle=" + salle + "&" : "") + "t=" + versTexte(tc)); } catch (e) { /* rien */ }
  }

  // ---------- la liaison : Internet → page Relais de la salle → radio → robot ----------
  const ID = (() => {
    let v = null;
    try { v = sessionStorage.getItem("sip_tc_id"); } catch (e) { /* rien */ }
    if (!/^[a-z0-9]{6,20}$/.test(v || "")) {
      v = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      try { sessionStorage.setItem("sip_tc_id", v); } catch (e) { /* rien */ }
    }
    return v;
  })();
  const ELEVE = (() => { try { const x = JSON.parse(lireLS("sip_session") || "null"); return x && x.nom ? String(x.nom).slice(0, 30) : ""; } catch (e) { return ""; } })();
  const L = {
    sb: null, annuaire: null, relais: [], salle: null, code: null, nomSalle: "", robots: [], recuListe: 0,
    canal: null, canaux: new Map(), robot: null, robotNom: "", attache: false, demande: 0, dernierEnvoi: 0, verrou: null, enLigne: false,
    garderMessage: 0, silence: false
  };
  const relie = () => !!(window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey);

  function etat(texte, sorte) {
    const e = $("tc-etat");
    e.textContent = texte;
    e.className = "tc-etat" + (sorte ? " " + sorte : "");
  }
  function boutonConnexion() {
    const b = $("tc-connecter");
    b.textContent = L.robot ? "Lâcher le robot" : "Choisir mon robot";
    b.classList.toggle("sec", !!L.robot);
    b.disabled = !relie();
    document.body.classList.toggle("tc-connecte", L.attache);
  }

  // les ordres au robot : { t: "J" | "P" | "R" | "C" | "K", a, b } (sur le canal du robot ; seul le téléphone qui l'a pris est écouté)
  function envoyerOrdre(t, a, b) {
    if (!L.attache || !L.canal) return;
    L.dernierEnvoi = Date.now();
    L.canal.send({ type: "broadcast", event: "c", payload: { q: ID, t, a: a || 0, b: b || 0 } }).catch(() => {});
  }
  // « je suis là », chaque seconde où rien d'autre n'est parti (le relais libère un robot dont le téléphone se tait 4 s)
  setInterval(() => {
    if (L.code && L.recuListe && !L.silence && Date.now() - L.recuListe > 12000) {
      L.silence = true;
      L.robots = [];
      const raison = "Le relais de la salle ne répond plus (page Relais fermée, ou réseau coupé). Attends qu'il revienne.";
      if (L.robot) lacherRobot(raison, true);
      else { etat(raison, "erreur"); L.garderMessage = Date.now() + 6000; }
      dessinerChoix();
    }
    if (!L.attache) return;
    if (joy.x || joy.y) envoyerJoystick(true);
    else if (Date.now() - L.dernierEnvoi > 900) envoyerOrdre("K");
  }, 1000);

  const valeurs = {};
  const messages = [];
  function duRobot(o) {
    if (o.t === "V") {
      const vals = o.vals && typeof o.vals === "object" ? o.vals : (o.n != null ? { [o.n]: o.v } : {});
      Object.keys(vals).forEach((n) => {
        const nom = String(n).toLowerCase(), val = String(vals[n]);
        valeurs[nom] = val;
        document.querySelectorAll(".tc-aff").forEach((e) => { if (e.dataset.nom.slice(0, 9) === nom.slice(0, 9)) e.querySelector(".tc-val").textContent = val; });
      });
    } else if (o.t === "T") {
      messages.unshift({ quand: new Date(), texte: String(o.x == null ? "" : o.x) });
      messages.length = Math.min(messages.length, 6);
      dessinerMessages();
    } else if (o.t === "F") {
      lacherRobot(o.x || "Le robot n'est plus à toi.", true);
    }
  }
  function dessinerMessages() {
    document.querySelectorAll(".tc-msg ul").forEach((u) => {
      u.innerHTML = messages.length ? messages.map((m) => `<li><span>${m.quand.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span> ${esc(m.texte)}</li>`).join("")
        : `<li class="discret">Les messages du robot (bloc « écrire sur le téléphone ») arrivent ici.</li>`;
    });
  }

  // le site : les relais ouverts (présence), puis la salle choisie
  function brancherSite() {
    if (!relie()) {
      etat("Cette page n'est pas reliée au site (mode démo) : elle ne peut pas joindre le relais de la salle. Tu peux quand même dessiner ta télécommande.", "erreur");
      return;
    }
    L.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 20 } }
    });
    L.annuaire = L.sb.channel("sip-relais");
    L.annuaire.on("presence", { event: "sync" }, () => {
      const st = L.annuaire.presenceState(), vus = [];
      Object.values(st).forEach((liste) => (liste || []).forEach((x) => { if (x && /^\d{4}$/.test(x.code) && !vus.some((y) => y.code === x.code)) vus.push({ code: x.code, nom: x.nom || "Salle " + x.code, robots: x.robots || 0 }); }));
      L.relais = vus;
      if (!L.code) {
        const voulu = salleDeLAdresse || lireLS("sip_tc_salle");
        const r = vus.find((x) => x.code === voulu) || (vus.length === 1 ? vus[0] : null);
        if (r) rejoindre(r.code);
      }
      dessinerChoix();
    });
    L.annuaire.subscribe();
    etat("Recherche du relais de la salle…");
    if (salleDeLAdresse) rejoindre(salleDeLAdresse);
    setTimeout(() => { if (!L.code) { dessinerChoix(); if (!L.relais.length) etat("Aucun relais ouvert : le professeur ouvre la page Relais sur l'ordinateur de la salle.", ""); } }, 4000);
  }
  function rejoindre(code) {
    if (L.code === code && L.salle) return;
    if (L.salle) {
      lacherRobot("", false);
      try { L.sb.removeChannel(L.salle); } catch (e) { /* rien */ }
      L.canaux.forEach((e) => { try { L.sb.removeChannel(e.ch); } catch (x) { /* rien */ } });
      L.canaux.clear();
    }
    L.code = code;
    L.robots = [];
    L.recuListe = 0;
    ecrireLS("sip_tc_salle", code);
    garder();
    L.salle = L.sb.channel("sip-relais-" + code, { config: { broadcast: { self: false } } });
    L.salle.on("broadcast", { event: "liste" }, ({ payload }) => recevoirListe(payload || {}));
    L.salle.subscribe((s) => {
      if (s === "SUBSCRIBED") { L.enLigne = true; L.salle.send({ type: "broadcast", event: "demande", payload: {} }).catch(() => {}); }
      else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") { L.enLigne = false; etat("Pas de réseau : la télécommande se reconnecte dès qu'il revient.", "erreur"); }
    });
    etat("Salle " + code + " : en attente du relais…");
    dessinerChoix();
  }
  function recevoirListe(p) {
    L.recuListe = Date.now();
    L.silence = false;
    L.robots = Array.isArray(p.robots) ? p.robots : [];
    L.nomSalle = String(p.nom || "Salle " + L.code);
    const moi = L.robot && L.robots.find((r) => r.id === L.robot);
    if (L.robot) {
      if (moi && moi.q === ID) {
        if (!L.attache) {
          L.attache = true;
          etat("Tu pilotes " + moi.nom + ".", "ok");
          if (navigator.vibrate) navigator.vibrate(30);
          tc.controles.forEach((c) => { if (c.t === "curseur") envoyerOrdre("C", c.n, c.val); });
          garderEcran();
          boutonConnexion();
          $("tc-choix").hidden = true;
        } else if (!moi.present) etat(moi.nom + " ne répond plus : il est éteint ou trop loin du relais.", "erreur");
        else etat("Tu pilotes " + moi.nom + ".", "ok");
      } else if (moi && moi.q && moi.q !== ID) {
        lacherRobot(L.attache ? "Un autre téléphone a pris " + moi.nom + "." : moi.nom + " est déjà piloté par " + (moi.eleve || "un autre téléphone") + ".", false);
      } else if (L.attache) {
        lacherRobot("Le relais t'a rendu le robot : choisis-le à nouveau.", false);
      } else if (Date.now() - L.demande > 5000) {
        lacherRobot("Le relais ne répond pas : réessaie.", false);
      }
    } else if (Date.now() > L.garderMessage) {          // (un message important reste quelques secondes)
      const n = L.robots.filter((r) => r.present).length;
      etat(L.nomSalle + " : " + (n ? n + " robot" + (n > 1 ? "s" : "") + " allumé" + (n > 1 ? "s" : "") + ". Choisis le tien." : "aucun robot allumé pour l'instant."), "");
    }
    dessinerChoix();
  }
  function canalDe(id) {
    let e = L.canaux.get(id);
    if (e) return e;
    e = { ch: L.sb.channel("sip-relais-" + L.code + "-" + id, { config: { broadcast: { self: false } } }), pret: false, ensuite: null };
    e.ch.on("broadcast", { event: "r" }, ({ payload }) => { if (L.robot === id) duRobot(payload || {}); });
    e.ch.subscribe((st) => {
      if (st === "SUBSCRIBED") { e.pret = true; const f = e.ensuite; e.ensuite = null; if (f) f(); }
    });
    L.canaux.set(id, e);
    return e;
  }
  function prendreRobot(r) {
    if (!L.salle || !r) return;
    lacherRobot("", false);
    L.robot = r.id;
    L.robotNom = r.nom;
    L.attache = false;
    L.demande = Date.now();
    const e = canalDe(r.id);
    L.canal = e.ch;
    const demander = () => { if (L.robot === r.id) L.salle.send({ type: "broadcast", event: "prendre", payload: { id: r.id, q: ID, eleve: ELEVE } }).catch(() => {}); };
    if (e.pret) demander(); else e.ensuite = demander;
    etat("Je demande " + r.nom + " au relais…");
    boutonConnexion();
    setTimeout(() => { if (L.robot === r.id && !L.attache) { lacherRobot("Le relais ne répond pas : vérifie que la page Relais est ouverte, puis réessaie.", false); } }, 6000);
  }
  function lacherRobot(raison, deLaPart) {
    const avant = L.robot;
    if (avant && !deLaPart) {
      if (L.attache) envoyerOrdre("J", 0, 0);
      // même pas encore donné : le relais pourrait le donner juste après
      if (L.salle) L.salle.send({ type: "broadcast", event: "lacher", payload: { id: avant, q: ID } }).catch(() => {});
    }
    L.canal = null;          // le canal du robot reste ouvert : il resservira si on le reprend
    L.robot = null;
    L.attache = false;
    joy.x = 0; joy.y = 0; joy.clavier.clear();
    document.querySelectorAll(".tc-bouton.appuye").forEach((x) => x.classList.remove("appuye"));
    lacherEcran();
    boutonConnexion();
    if (avant) { $("tc-choix").hidden = false; dessinerChoix(); }          // la liste des robots revient
    if (raison) { etat(raison, "erreur"); L.garderMessage = Date.now() + 6000; }
    else if (avant) { etat("Robot lâché.", ""); L.garderMessage = Date.now() + 1500; }
  }

  // le panneau « Choisir mon robot »
  function dessinerChoix() {
    const p = $("tc-choix");
    if (!p) return;
    const l = $("tc-choix-liste");
    if (!L.code) {
      $("tc-choix-titre").textContent = L.relais.length > 1 ? "Quelle salle ?" : "Le relais de la salle";
      l.innerHTML = L.relais.map((r) => `<button type="button" class="tc-robot" data-salle="${esc(r.code)}"><b>${esc(r.nom)}</b><span>code ${esc(r.code)} · ${r.robots} robot${r.robots > 1 ? "s" : ""}</span></button>`).join("")
        || `<p class="discret">Aucun relais ouvert pour l'instant : le professeur ouvre la page Relais sur l'ordinateur de la salle. Ou tape le code de la salle :</p>`;
    } else {
      $("tc-choix-titre").textContent = (L.nomSalle || "Salle " + L.code) + " : touche ton robot (son nom défile sur son écran)";
      const R = L.robots.filter((r) => r.present || r.id === L.robot);
      l.innerHTML = R.map((r) => {
        const pris = r.q && r.q !== ID;
        return `<button type="button" class="tc-robot${r.id === L.robot ? " moi" : ""}" data-robot="${esc(r.id)}" ${pris ? "disabled" : ""}>
          <b>${esc(r.nom)}</b><span>${r.q === ID ? "c'est le tien" : pris ? "piloté par " + esc(r.eleve || "un autre téléphone") : "libre"}</span></button>`;
      }).join("") || `<p class="discret">${L.recuListe ? "Aucun robot allumé : allume ton robot (avec le programme de l'activité Télécommande)." : "En attente du relais de la salle " + esc(L.code) + "…"}</p>`;
    }
    l.querySelectorAll("[data-salle]").forEach((b) => { b.onclick = () => rejoindre(b.dataset.salle); });
    l.querySelectorAll("[data-robot]").forEach((b) => { b.onclick = () => prendreRobot(L.robots.find((r) => r.id === b.dataset.robot)); });
    $("tc-code-ligne").hidden = !!(L.code && L.recuListe);
  }

  // l'écran reste allumé pendant qu'on pilote
  async function garderEcran() {
    try { if (navigator.wakeLock && !L.verrou) L.verrou = await navigator.wakeLock.request("screen"); } catch (e) { /* rien */ }
  }
  function lacherEcran() { try { if (L.verrou) L.verrou.release(); } catch (e) { /* rien */ } L.verrou = null; }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && L.attache) { L.verrou = null; garderEcran(); } });
  window.addEventListener("pagehide", () => { if (L.attache) lacherRobot("", false); });

  // ---------- dessin de la télécommande ----------
  let edition = false;
  function dessiner() {
    const z = $("tc-zone");
    z.innerHTML = tc.controles.map((c, i) => {
      if (c.t === "bouton") return `<button type="button" class="tc-ctl tc-bouton c-${c.couleur}" data-i="${i}" data-code="${c.code}" aria-label="Bouton ${esc(c.texte)}">${esc(c.texte)}</button>`;
      if (c.t === "joystick") return `<div class="tc-ctl tc-joy" data-i="${i}"><div class="tc-joy-fond" role="application" aria-label="Joystick : vers le haut, le robot avance">
          <div class="tc-joy-boule"></div></div><span class="tc-joy-v">vitesse max ${c.vitesse} %</span></div>`;
      if (c.t === "curseur") return `<label class="tc-ctl tc-cur" data-i="${i}"><span>${esc(c.texte)} <b>${c.val}</b></span>
          <input type="range" min="${c.min}" max="${c.max}" value="${c.val}" data-n="${c.n}"></label>`;
      if (c.t === "affichage") return `<div class="tc-ctl tc-aff" data-i="${i}" data-nom="${esc(c.nom.toLowerCase())}"><span>${esc(c.texte || c.nom)}</span>
          <b class="tc-val">${esc(valeurs[c.nom.toLowerCase()] != null ? valeurs[c.nom.toLowerCase()] : "—")}</b></div>`;
      return `<div class="tc-ctl tc-msg" data-i="${i}"><span>Messages du robot</span><ul></ul></div>`;
    }).join("") || `<p class="discret">Ta télécommande est vide : « Modifier » pour y mettre des boutons.</p>`;
    dessinerMessages();
    brancher();
    if (edition) dessinerEdition();
    $("tc-nom").textContent = tc.nom;
  }

  function brancher() {
    // les boutons : enfoncé tant que le doigt reste dessus
    document.querySelectorAll(".tc-bouton").forEach((b) => {
      const code = Number(b.dataset.code);
      const appuyer = (e) => {
        e.preventDefault();
        if (edition) return;
        try { b.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
        if (b.classList.contains("appuye")) return;
        b.classList.add("appuye");
        if (navigator.vibrate) navigator.vibrate(12);
        envoyerOrdre("P", code);
      };
      const lacher = () => {
        if (!b.classList.contains("appuye")) return;
        b.classList.remove("appuye");
        envoyerOrdre("R", code);
      };
      b.addEventListener("pointerdown", appuyer);
      b.addEventListener("pointerup", lacher);
      b.addEventListener("pointercancel", lacher);
      b.addEventListener("lostpointercapture", lacher);
      b.addEventListener("contextmenu", (e) => e.preventDefault());
    });
    // les curseurs
    document.querySelectorAll(".tc-cur input").forEach((r) => {
      let minuterie = null;
      r.addEventListener("input", () => {
        const c = tc.controles[Number(r.closest(".tc-ctl").dataset.i)];
        c.val = Number(r.value);
        r.previousElementSibling.querySelector("b").textContent = c.val;
        clearTimeout(minuterie);
        minuterie = setTimeout(() => envoyerOrdre("C", c.n, c.val), 150);
      });
      r.addEventListener("change", () => garder());
    });
    // le joystick
    const j = document.querySelector(".tc-joy-fond");
    if (j) brancherJoystick(j);
  }

  // joystick : x, y de -100 à 100, réduits à la vitesse max, par pas de 5 ; une position part au plus toutes les
  // 200 ms, et elle est redite chaque seconde tant qu'on le tient (le relais la redit au robot 4 fois par seconde)
  const joy = { x: 0, y: 0, tenu: false, dernier: "", quand: 0, minuterie: null, clavier: new Set() };
  function vitesseMax() { const c = tc.controles.find((x) => x.t === "joystick"); return c ? c.vitesse : 60; }
  const pas5 = (v) => Math.round(v / 5) * 5;
  function joystickVers(x, y) {
    const v = vitesseMax() / 100;
    joy.x = pas5(x * v);
    joy.y = pas5(y * v);
    envoyerJoystick(false);
  }
  function envoyerJoystick(force) {
    const ligne = joy.x + "," + joy.y;
    const t = Date.now();
    if (!force && ligne === joy.dernier) return;
    if (!force && t - joy.quand < 200) {
      clearTimeout(joy.minuterie);
      joy.minuterie = setTimeout(() => envoyerJoystick(false), 200 - (t - joy.quand));
      return;
    }
    clearTimeout(joy.minuterie);
    joy.dernier = ligne;
    joy.quand = t;
    envoyerOrdre("J", joy.x, joy.y);
  }
  function brancherJoystick(fond) {
    const boule = fond.querySelector(".tc-joy-boule");
    let actif = null;
    const placer = (e) => {
      const r = fond.getBoundingClientRect(), rayon = r.width / 2 - boule.offsetWidth / 4;
      let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > rayon) { dx = (dx * rayon) / d; dy = (dy * rayon) / d; }
      boule.style.transform = `translate(${dx}px, ${dy}px)`;
      let x = (dx / rayon) * 100, y = (-dy / rayon) * 100;
      if (Math.hypot(x, y) < 10) { x = 0; y = 0; }                // une petite zone morte au milieu
      joystickVers(x, y);
    };
    const finir = () => {
      actif = null;
      boule.style.transform = "";
      joy.x = 0; joy.y = 0;
      envoyerJoystick(true);
      setTimeout(() => { if (!actif && !joy.x && !joy.y) envoyerJoystick(true); }, 150);
    };
    fond.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      if (edition) return;
      actif = e.pointerId;
      try { fond.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
      placer(e);
    });
    fond.addEventListener("pointermove", (e) => { if (actif === e.pointerId) placer(e); });
    fond.addEventListener("pointerup", (e) => { if (actif === e.pointerId) finir(); });
    fond.addEventListener("pointercancel", (e) => { if (actif === e.pointerId) finir(); });
  }

  // au clavier (ordinateur) : les flèches pour le joystick (ou les boutons ▲▼◀▶ s'il n'y a pas de joystick), espace pour
  // arrêter, les lettres A B C D et les chiffres 1 à 8 pour les boutons du même nom
  const FLECHES = { ArrowUp: [0, 1, 1], ArrowDown: [0, -1, 2], ArrowLeft: [-1, 0, 3], ArrowRight: [1, 0, 4] };
  const TOUCHES = { a: 5, b: 6, c: 7, d: 8, 1: 9, 2: 10, 3: 11, 4: 12, 5: 13, 6: 14, 7: 15, 8: 16 };
  const aJoystick = () => tc.controles.some((c) => c.t === "joystick");
  function clavierJoystick() {
    let x = 0, y = 0;
    joy.clavier.forEach((k) => { x += FLECHES[k][0]; y += FLECHES[k][1]; });
    joystickVers(x * 100, y * 100);
    if (!joy.clavier.size) envoyerJoystick(true);
  }
  const boutonDeTouche = (k) => {
    const code = FLECHES[k] && !aJoystick() ? FLECHES[k][2] : TOUCHES[k];
    return code ? document.querySelector(`.tc-bouton[data-code="${code}"]`) : null;
  };
  document.addEventListener("keydown", (e) => {
    if (edition || (e.target.closest && e.target.closest("input, select, textarea")) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (FLECHES[k] && aJoystick()) {
      e.preventDefault();
      if (!joy.clavier.has(k)) { joy.clavier.add(k); clavierJoystick(); }
      return;
    }
    if (k === " " && aJoystick()) { e.preventDefault(); joy.clavier.clear(); clavierJoystick(); return; }
    const b = boutonDeTouche(k);
    if (b) {
      e.preventDefault();
      if (!e.repeat && !b.classList.contains("appuye")) { b.classList.add("appuye"); envoyerOrdre("P", +b.dataset.code); }
    }
  });
  document.addEventListener("keyup", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (joy.clavier.has(k)) { joy.clavier.delete(k); clavierJoystick(); return; }
    const b = boutonDeTouche(k);
    if (b && b.classList.contains("appuye")) { b.classList.remove("appuye"); envoyerOrdre("R", +b.dataset.code); }
  });
  window.addEventListener("blur", () => {
    if (joy.clavier.size) { joy.clavier.clear(); clavierJoystick(); }
    document.querySelectorAll(".tc-bouton.appuye").forEach((b) => { b.classList.remove("appuye"); envoyerOrdre("R", +b.dataset.code); });
  });

  // ---------- Modifier : dessiner sa télécommande ----------
  const optionsCodes = (v) => CODES.map(([c, n]) => `<option value="${c}"${c === v ? " selected" : ""}>${esc(n)}</option>`).join("");
  const optionsCouleurs = (v) => Object.entries(COULEURS).map(([c, n]) => `<option value="${c}"${c === v ? " selected" : ""}>${n}</option>`).join("");
  function champs(c, i) {
    if (c.t === "bouton") return `<label>Texte <input data-k="texte" value="${esc(c.texte)}" maxlength="8"></label>
      <label>Dans les blocs : bouton <select data-k="code">${optionsCodes(c.code)}</select></label>
      <label>Couleur <select data-k="couleur">${optionsCouleurs(c.couleur)}</select></label>`;
    if (c.t === "joystick") return `<label>Vitesse max <input data-k="vitesse" type="number" min="10" max="100" step="5" value="${c.vitesse}"> %</label>
      <span class="discret">Le bloc « piloter le robot avec le joystick du téléphone » le fait rouler.</span>`;
    if (c.t === "curseur") return `<label>Texte <input data-k="texte" value="${esc(c.texte)}" maxlength="20"></label>
      <label>Dans les blocs : curseur n° <select data-k="n">${[1, 2, 3, 4].map((n) => `<option${n === c.n ? " selected" : ""}>${n}</option>`).join("")}</select></label>
      <label>de <input data-k="min" type="number" value="${c.min}"></label> <label>à <input data-k="max" type="number" value="${c.max}"></label>`;
    if (c.t === "affichage") return `<label>Texte <input data-k="texte" value="${esc(c.texte)}" maxlength="24"></label>
      <label>Dans les blocs : nom <input data-k="nom" value="${esc(c.nom)}" maxlength="9"></label>
      <span class="discret">Le bloc « montrer sur le téléphone ${esc(c.nom)} = … » l'écrit ici.</span>`;
    return `<span class="discret">Les messages du bloc « écrire sur le téléphone ».</span>`;
  }
  function dessinerEdition() {
    const l = $("tc-liste");
    l.innerHTML = tc.controles.map((c, i) => `<li data-i="${i}"><div class="tc-l-titre"><b>${TYPES[c.t]}</b>
        <span class="tc-l-actions"><button type="button" class="btn-lien" data-f="haut" ${i ? "" : "disabled"} aria-label="Monter">↑</button>
        <button type="button" class="btn-lien" data-f="bas" ${i < tc.controles.length - 1 ? "" : "disabled"} aria-label="Descendre">↓</button>
        <button type="button" class="btn-lien" data-f="suppr" aria-label="Enlever">Enlever</button></span></div>
        <div class="tc-l-champs">${champs(c, i)}</div></li>`).join("");
    $("tc-nom-champ").value = tc.nom;
    $("tc-ajout-joystick").disabled = tc.controles.some((c) => c.t === "joystick");
    l.querySelectorAll("li").forEach((li) => {
      const i = Number(li.dataset.i), c = tc.controles[i];
      li.querySelectorAll("[data-k]").forEach((f) => {
        f.addEventListener("change", () => {
          const k = f.dataset.k;
          c[k] = ["code", "vitesse", "n", "min", "max"].includes(k) ? Number(f.value) : f.value;
          if (k === "code" && c.t === "bouton" && Object.values(NOM_CODE).includes(c.texte)) c.texte = NOM_CODE[c.code];
          garder();
          dessiner();
        });
      });
      li.querySelectorAll("[data-f]").forEach((b) => {
        b.onclick = () => {
          if (b.dataset.f === "suppr") tc.controles.splice(i, 1);
          else {
            const j = b.dataset.f === "haut" ? i - 1 : i + 1;
            [tc.controles[i], tc.controles[j]] = [tc.controles[j], tc.controles[i]];
          }
          garder();
          dessiner();
        };
      });
    });
  }
  function ajouter(t) {
    const pris = new Set(tc.controles.filter((c) => c.t === "bouton").map((c) => c.code));
    const libre = (CODES.find(([c]) => !pris.has(c)) || [5])[0];
    const nouveau = t === "bouton" ? { t, code: libre, texte: NOM_CODE[libre], couleur: "gris" }
      : t === "joystick" ? { t, vitesse: 60 }
      : t === "curseur" ? { t, n: Math.min(4, tc.controles.filter((c) => c.t === "curseur").length + 1), texte: "Curseur", min: 0, max: 100, val: 50 }
      : t === "affichage" ? { t, nom: "valeur", texte: "Valeur" } : { t };
    tc.controles.push(nouveau);
    garder();
    dessiner();
  }
  function basculerEdition(oui) {
    edition = oui;
    document.body.classList.toggle("tc-edition", oui);
    $("tc-modifier").textContent = oui ? "Fini" : "Modifier";
    $("tc-edition").hidden = !oui;
    if (oui) dessinerEdition();
  }

  // ---------- Ouvrir sur le téléphone : un code QR de l'adresse (avec la télécommande dedans) ----------
  function montrerQR() {
    garder();
    const adresse = location.href;
    const q = qrcode(0, adresse.length > 300 ? "L" : "M");
    q.addData(adresse);
    q.make();
    $("tc-qr-code").innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    $("tc-qr-lien").value = adresse;
    $("tc-qr").hidden = false;
  }

  // ---------- départ ----------
  function demarrer() {
    $("tc-connecter").onclick = () => {
      const p = $("tc-choix");
      if (L.robot) { lacherRobot("", false); p.hidden = false; }
      else p.hidden = !p.hidden;
      if (!p.hidden) { dessinerChoix(); if (L.salle) L.salle.send({ type: "broadcast", event: "demande", payload: {} }).catch(() => {}); }
    };
    $("tc-code-ligne").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = $("tc-code").value.trim();
      if (/^\d{4}$/.test(v) && L.sb) rejoindre(v);
      else if (!/^\d{4}$/.test(v)) etat("Le code de la salle a 4 chiffres (il est sur l'écran de la page Relais).", "erreur");
    });
    $("tc-modifier").onclick = () => basculerEdition(!edition);
    $("tc-nom-champ").addEventListener("change", (e) => { tc.nom = e.target.value; garder(); dessiner(); });
    document.querySelectorAll("[data-ajout]").forEach((b) => { b.onclick = () => ajouter(b.dataset.ajout); });
    $("tc-base").onclick = () => {
      if (!confirm("Revenir à la télécommande de base ? Ta télécommande sera remplacée.")) return;
      tc = nettoyer(BASE);
      garder();
      dessiner();
    };
    $("tc-partager").onclick = montrerQR;
    $("tc-qr-fermer").onclick = () => { $("tc-qr").hidden = true; };
    $("tc-qr-copier").onclick = async () => {
      try { await navigator.clipboard.writeText($("tc-qr-lien").value); $("tc-qr-copier").textContent = "Copié ✓"; }
      catch (e) { $("tc-qr-lien").select(); }
    };
    garder();
    dessiner();
    brancherSite();
    boutonConnexion();
    dessinerChoix();
  }
  window.SIP_TELECOMMANDE = { etat: () => ({ tc: JSON.parse(JSON.stringify(tc)), attache: L.attache, robot: L.robot, code: L.code, joy: { x: joy.x, y: joy.y }, valeurs: { ...valeurs } }) };   // pour les essais
  demarrer();
})();
