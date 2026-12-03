/* SI Papara — Télécommande Bluetooth (entrainements/telecommande.html)
   Le téléphone (ou l'ordinateur) pilote un robot à micro:bit qui fait tourner le programme de l'activité
   « Télécommande Bluetooth » de la page Robots (blocs de la catégorie « Téléphone » : outils/robots/pilote-bluetooth.ts).
   Liaison : Web Bluetooth (Chrome ou Edge ; Android, Windows, Mac, Chromebook ; iPhone : application Bluefy), service
   UART de la micro:bit, en lignes de texte :
     page → robot : J,x,y (joystick, -100 à 100) ; P,n / R,n (bouton n enfoncé / relâché, n de 1 à 16) ;
                    C,n,v (curseur n réglé à v)
     robot → page : V,nom,valeur (valeur à montrer dans l'affichage « nom ») ; T,texte (un message)
   La télécommande se dessine (bouton « Modifier ») : boutons, joystick, curseurs, affichages, messages. Elle est gardée
   dans ce navigateur et dans l'adresse de la page (#t=…), que le code QR « Ouvrir sur mon téléphone » emporte. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const UART = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
  const TX = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";        // la micro:bit envoie (indications)
  const RX = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";        // la micro:bit reçoit (écriture)
  const CLE = "sip_telecommande_v1";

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
      } else if (c.t === "affichage") sortie.controles.push({ t: "affichage", nom: court(c.nom, 16, "valeur").replace(/\s+/g, ""), texte: court(c.texte, 24, "") });
      else sortie.controles.push({ t: "messages" });
    }
    return sortie;
  }
  const versTexte = (d) => btoa(unescape(encodeURIComponent(JSON.stringify(d)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const depuisTexte = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));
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
    try { history.replaceState(null, "", location.pathname + location.search + "#t=" + versTexte(tc)); } catch (e) { /* rien */ }
  }

  // ---------- Bluetooth ----------
  const bt = { appareil: null, rx: null, tx: null, connecte: false, file: [], j: null, enCours: false, recu: "", verrou: null };
  const encodeur = new TextEncoder(), decodeur = new TextDecoder();
  const aBluetooth = !!(navigator.bluetooth && navigator.bluetooth.requestDevice);

  function etat(texte, sorte) {
    const e = $("tc-etat");
    e.textContent = texte;
    e.className = "tc-etat" + (sorte ? " " + sorte : "");
  }
  function boutonConnexion() {
    const b = $("tc-connecter");
    b.textContent = bt.connecte ? "Se déconnecter" : "Se connecter au robot";
    b.classList.toggle("sec", bt.connecte);
    document.body.classList.toggle("tc-connecte", bt.connecte);
  }

  // envoi : une écriture à la fois ; les boutons et curseurs dans l'ordre, le joystick seulement sa dernière position
  function envoyer(ligne, joystick) {
    if (!bt.connecte) return;
    if (joystick) bt.j = ligne; else bt.file.push(ligne);
    pomper();
  }
  async function pomper() {
    if (bt.enCours || !bt.rx) return;
    let ligne = null;
    if (bt.file.length) ligne = bt.file.shift();
    else if (bt.j) { ligne = bt.j; bt.j = null; }
    if (!ligne) return;
    bt.enCours = true;
    try {
      const d = encodeur.encode(ligne + "\n");
      if (bt.rx.writeValueWithResponse) await bt.rx.writeValueWithResponse(d);
      else await bt.rx.writeValue(d);
    } catch (e) { /* la connexion se perd : « gattserverdisconnected » le dira */ }
    bt.enCours = false;
    pomper();
  }

  function recevoir(ev) {
    const v = ev.target.value;
    bt.recu += decodeur.decode(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
    let i;
    while ((i = bt.recu.indexOf("\n")) >= 0) {
      const ligne = bt.recu.slice(0, i).replace(/\r$/, "");
      bt.recu = bt.recu.slice(i + 1);
      traiter(ligne);
    }
    if (bt.recu.length > 500) bt.recu = "";
  }
  const valeurs = {};
  const messages = [];
  function traiter(ligne) {
    const p = ligne.split(",");
    if (p[0] === "V" && p.length >= 3) {
      const nom = p[1].trim().toLowerCase(), val = p.slice(2).join(",").trim();
      valeurs[nom] = val;
      document.querySelectorAll(`.tc-aff[data-nom="${CSS.escape(nom)}"] .tc-val`).forEach((e) => { e.textContent = val; });
    } else if (p[0] === "T" && p.length >= 2) {
      messages.unshift({ quand: new Date(), texte: p.slice(1).join(",") });
      messages.length = Math.min(messages.length, 6);
      dessinerMessages();
    }
  }
  function dessinerMessages() {
    document.querySelectorAll(".tc-msg ul").forEach((u) => {
      u.innerHTML = messages.length ? messages.map((m) => `<li><span>${m.quand.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span> ${esc(m.texte)}</li>`).join("")
        : `<li class="discret">Les messages du robot (bloc « écrire sur le téléphone ») arrivent ici.</li>`;
    });
  }

  async function connecter() {
    if (bt.connecte) { deconnecter(); return; }
    if (!aBluetooth) return;
    let appareil;
    try {
      appareil = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: "BBC micro:bit" }], optionalServices: [UART] });
    } catch (e) {
      if (e && e.name === "NotFoundError") etat("Aucun robot choisi. Allume le robot (avec le programme « Télécommande Bluetooth »), puis réessaie.");
      else etat("Le Bluetooth ne répond pas : vérifie qu'il est allumé sur ce téléphone ou cet ordinateur. (" + (e && e.message || e) + ")", "erreur");
      return;
    }
    etat("Connexion à " + appareil.name + "…");
    try {
      appareil.addEventListener("gattserverdisconnected", perdu);
      const serveur = await appareil.gatt.connect();
      let service;
      try { service = await serveur.getPrimaryService(UART); }
      catch (e) { throw new Error("PAS_DE_TELECOMMANDE"); }
      let tx = await service.getCharacteristic(TX);
      let rx = await service.getCharacteristic(RX);
      const ecrit = (c) => c.properties.write || c.properties.writeWithoutResponse;
      if (!ecrit(rx) && ecrit(tx)) [tx, rx] = [rx, tx];
      tx.addEventListener("characteristicvaluechanged", recevoir);
      await tx.startNotifications();
      Object.assign(bt, { appareil, rx, tx, connecte: true, file: [], j: null, recu: "" });
      etat("Connecté à " + appareil.name + ".", "ok");
      boutonConnexion();
      // les curseurs disent leur valeur au robot
      tc.controles.forEach((c) => { if (c.t === "curseur") envoyer("C," + c.n + "," + c.val); });
      garderEcran();
    } catch (e) {
      try { appareil.gatt.disconnect(); } catch (x) { /* rien */ }
      if (e && e.message === "PAS_DE_TELECOMMANDE") etat("Ce robot n'a pas le programme « Télécommande Bluetooth » : envoie-le depuis la page Robots, puis réessaie.", "erreur");
      else etat("La connexion a échoué. Rapproche-toi du robot, éteins-le et rallume-le, puis réessaie. (" + (e && e.message || e) + ")", "erreur");
    }
  }
  function deconnecter() {
    const a = bt.appareil;
    if (bt.connecte) { envoyer("J,0,0", true); }
    setTimeout(() => { try { if (a && a.gatt.connected) a.gatt.disconnect(); } catch (e) { /* rien */ } }, 150);
  }
  function perdu() {
    const nom = bt.appareil ? bt.appareil.name : "le robot";
    Object.assign(bt, { appareil: null, rx: null, tx: null, connecte: false, file: [], j: null, enCours: false });
    etat("Déconnecté de " + nom + ".");
    boutonConnexion();
    lacherEcran();
    document.querySelectorAll(".tc-bouton.appuye").forEach((b) => b.classList.remove("appuye"));
  }

  // l'écran reste allumé pendant qu'on pilote
  async function garderEcran() {
    try { if (navigator.wakeLock && !bt.verrou) bt.verrou = await navigator.wakeLock.request("screen"); } catch (e) { /* rien */ }
  }
  function lacherEcran() { try { if (bt.verrou) bt.verrou.release(); } catch (e) { /* rien */ } bt.verrou = null; }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && bt.connecte) { bt.verrou = null; garderEcran(); } });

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
        envoyer("P," + code);
      };
      const lacher = () => {
        if (!b.classList.contains("appuye")) return;
        b.classList.remove("appuye");
        envoyer("R," + code);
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
        minuterie = setTimeout(() => envoyer("C," + c.n + "," + c.val), 60);
      });
      r.addEventListener("change", () => garder());
    });
    // le joystick
    const j = document.querySelector(".tc-joy-fond");
    if (j) brancherJoystick(j);
  }

  // joystick : x, y de -100 à 100, réduits à la vitesse max ; envoyé au plus toutes les 60 ms, et redit toutes les
  // 300 ms tant qu'on le tient (le robot s'arrête de lui-même s'il n'entend plus rien depuis 1 s)
  const joy = { x: 0, y: 0, tenu: false, dernier: "", quand: 0, minuterie: null, clavier: new Set() };
  function vitesseMax() { const c = tc.controles.find((x) => x.t === "joystick"); return c ? c.vitesse : 60; }
  function joystickVers(x, y) {
    const v = vitesseMax() / 100;
    joy.x = Math.round(x * v);
    joy.y = Math.round(y * v);
    envoyerJoystick(false);
  }
  function envoyerJoystick(force) {
    const ligne = "J," + joy.x + "," + joy.y;
    const t = Date.now();
    if (!force && ligne === joy.dernier && t - joy.quand < 300) return;
    if (!force && t - joy.quand < 60) {
      clearTimeout(joy.minuterie);
      joy.minuterie = setTimeout(() => envoyerJoystick(false), 60 - (t - joy.quand));
      return;
    }
    clearTimeout(joy.minuterie);
    joy.dernier = ligne;
    joy.quand = t;
    envoyer(ligne, true);
  }
  setInterval(() => { if ((joy.x || joy.y) && bt.connecte) envoyerJoystick(true); }, 300);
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
      if (!e.repeat && !b.classList.contains("appuye")) { b.classList.add("appuye"); envoyer("P," + b.dataset.code); }
    }
  });
  document.addEventListener("keyup", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (joy.clavier.has(k)) { joy.clavier.delete(k); clavierJoystick(); return; }
    const b = boutonDeTouche(k);
    if (b && b.classList.contains("appuye")) { b.classList.remove("appuye"); envoyer("R," + b.dataset.code); }
  });
  window.addEventListener("blur", () => {
    if (joy.clavier.size) { joy.clavier.clear(); clavierJoystick(); }
    document.querySelectorAll(".tc-bouton.appuye").forEach((b) => { b.classList.remove("appuye"); envoyer("R," + b.dataset.code); });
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
      <label>Dans les blocs : nom <input data-k="nom" value="${esc(c.nom)}" maxlength="16"></label>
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
    if (!aBluetooth) {
      $("tc-connecter").disabled = true;
      etat("Ce navigateur ne sait pas parler en Bluetooth à une page. Prends Chrome sur un téléphone Android, ou Chrome ou Edge sur un ordinateur qui a le Bluetooth. Sur iPhone : l'application gratuite Bluefy. (Tu peux quand même dessiner ta télécommande.)", "erreur");
    } else if (!window.isSecureContext) {
      $("tc-connecter").disabled = true;
      etat("Le Bluetooth ne marche que sur une adresse https://.", "erreur");
    } else etat("Pas connecté.");
    $("tc-connecter").onclick = connecter;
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
    boutonConnexion();
    garder();
    dessiner();
  }
  window.SIP_TELECOMMANDE = { etat: () => ({ tc: JSON.parse(JSON.stringify(tc)), connecte: bt.connecte, joy: { x: joy.x, y: joy.y }, valeurs: { ...valeurs } }), traiter };   // pour les essais
  demarrer();
})();
