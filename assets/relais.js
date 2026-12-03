/* SI Papara — page Relais des télécommandes (entrainements/relais.html), ouverte sur l'ordinateur de la salle avec la
   micro:bit « relais » branchée en USB (Web Serial : Chrome ou Edge). Les téléphones (page Télécommande, n'importe quel
   navigateur, l'appli SI Papara sur iPhone comprise) envoient leurs ordres par Internet (Supabase Realtime) ; cette page
   les passe à la micro:bit, qui les envoie par radio aux robots. Protocole : assets/telecommande-protocole.js. */
(function () {
  "use strict";
  const P = window.SIP_TC_PROTO;
  const CFG = window.SIP_CONFIG || {};
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const lireLS = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const ecrireLS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* navigation privée */ } };
  const maintenant = () => Date.now();

  // ---------- la salle : son code (gardé sur cet ordinateur) et son nom ----------
  let code = lireLS("sip_relais_code");
  if (!/^\d{4}$/.test(code || "")) { code = String(1000 + Math.floor(Math.random() * 9000)); ecrireLS("sip_relais_code", code); }
  let nomSalle = (lireLS("sip_relais_nom") || "").slice(0, 40);
  const nomAffiche = () => nomSalle || "Salle " + code;
  const ADRESSE_TC = new URL("telecommande.html", location.href).href.replace(/[?#].*$/, "") + "#salle=" + code;

  const R = {
    port: null, lecteur: null, ecrivain: null, ok: false, fermeture: false,
    robots: new Map(),          // id (série en hexadécimal) → robot
    sb: null, annuaire: null, salle: null, enLigne: false, listeEnvoyee: 0, presenceVue: -1
  };

  // ---------- la micro:bit relais (câble USB) ----------
  const enc = new TextEncoder();
  function etatRelais(t, sorte) { const e = $("r-etat-relais"); e.textContent = t; e.className = "r-etat" + (sorte ? " " + sorte : ""); }
  function ligneVersRelais(t) {
    if (!R.ecrivain) return false;
    R.ecrivain.write(enc.encode(t + "\n")).catch(() => { /* débranchée : « disconnect » le dira */ });
    return true;
  }
  async function choisirPort() {
    if (!navigator.serial) return;
    let port;
    try { port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x0d28 }] }); }
    catch (e) { etatRelais("Aucune micro:bit choisie. Branche-la, puis « Brancher le relais » et choisis « BBC micro:bit » (ou « mbed Serial Port »).", ""); return; }
    await ouvrir(port);
  }
  async function ouvrir(port) {
    if (R.port === port) return;
    if (R.port) await fermer();
    try { await port.open({ baudRate: 115200 }); }
    catch (e) {
      etatRelais("Impossible d'ouvrir la micro:bit : un autre onglet s'en sert peut-être (MakeCode, une autre page Relais). Ferme-le, débranche et rebranche la micro:bit, puis réessaie.", "erreur");
      return;
    }
    Object.assign(R, { port, ok: false, fermeture: false });
    R.ecrivain = port.writable.getWriter();
    lireBoucle(port);
    etatRelais("Micro:bit branchée : je vérifie qu'elle a le programme du relais…");
    let essais = 0;
    const verifier = () => {
      if (R.port !== port || R.ok) return;
      if (essais++ < 3) { ligneVersRelais("?"); setTimeout(verifier, 1200); }
      else etatRelais("Cette micro:bit ne répond pas comme un relais : mets-lui le programme du relais (étape 1), puis rebranche-la.", "erreur");
    };
    setTimeout(verifier, 300);
    majBoutons();
  }
  async function lireBoucle(port) {
    const dec = new TextDecoder();
    let tampon = "";
    while (port.readable && R.port === port && !R.fermeture) {
      const lecteur = port.readable.getReader();
      R.lecteur = lecteur;
      try {
        for (;;) {
          const { value, done } = await lecteur.read();
          if (done) break;
          tampon += dec.decode(value, { stream: true });
          let i;
          while ((i = tampon.indexOf("\n")) >= 0) {
            const l = tampon.slice(0, i).replace(/\r$/, "");
            tampon = tampon.slice(i + 1);
            ligneDuRelais(l.trim());
          }
          if (tampon.length > 2000) tampon = "";
        }
      } catch (e) { /* erreur passagère (on reprend un lecteur) ou micro:bit débranchée (readable devient null) */ }
      finally { try { lecteur.releaseLock(); } catch (e) { /* rien */ } }
    }
    if (R.port === port && !R.fermeture) perduRelais();
  }
  async function fermer() {
    const port = R.port;
    if (!port) return;
    R.fermeture = true;
    try { if (R.lecteur) await R.lecteur.cancel(); } catch (e) { /* rien */ }
    try { if (R.ecrivain) R.ecrivain.releaseLock(); } catch (e) { /* rien */ }
    try { await port.close(); } catch (e) { /* rien */ }
    Object.assign(R, { port: null, lecteur: null, ecrivain: null, ok: false, fermeture: false });
    majBoutons();
  }
  function perduRelais() {
    Object.assign(R, { port: null, lecteur: null, ecrivain: null, ok: false });
    etatRelais("Micro:bit débranchée. Rebranche-la : elle se reconnecte toute seule.", "erreur");
    for (const r of R.robots.values()) if (r.qui) liberer(r, "La micro:bit du relais est débranchée : attends qu'elle soit rebranchée, puis reprends ton robot.");
    majBoutons();
  }
  function ligneDuRelais(l) {
    if (l === "RELAIS SIP 1") {
      if (!R.ok) { R.ok = true; etatRelais("Relais prêt : la micro:bit parle aux robots par radio.", "ok"); majBoutons(); }
      return;
    }
    if (l[0] !== "B" && l[0] !== "b") return;
    const p = P.lirePaquetRobot(P.deHex(l.slice(1)));
    if (!p) return;
    if (!R.ok) { R.ok = true; etatRelais("Relais prêt : la micro:bit parle aux robots par radio.", "ok"); majBoutons(); }
    duRobot(p);
  }

  // ---------- les robots ----------
  function robotDe(serie, nom) {
    const id = P.serieHex(serie);
    let r = R.robots.get(id);
    if (!r) {
      r = { id, serie, nom: nom || "?", vu: 0, present: true, qui: null, eleve: "", canal: null, canalPret: null, numero: 0,
            j: { x: 0, y: 0, quand: 0 }, jEnvoye: 0, lien: 0, dernierTel: 0, valeurs: new Map(), valeursEnvoyees: 0, textes: new Map(), dernierMessage: "" };
      R.robots.set(id, r);
      changement();
    }
    return r;
  }
  function duRobot(p) {
    const r = robotDe(p.serie, p.type === "ici" ? p.nom : "");
    const t = maintenant();
    if (p.type === "ici") {
      if (p.nom && r.nom !== p.nom) { r.nom = p.nom; changement(); }
      if (!r.present) { r.present = true; changement(); }
      r.vu = t;
    } else if (p.type === "valeur") {
      r.vu = t;
      const v = r.valeurs.get(p.nom) || { v: null, frais: false };
      v.v = p.valeur; v.frais = true;
      r.valeurs.set(p.nom, v);
    } else if (p.type === "texte") {
      r.vu = t;
      let m = r.textes.get(p.numero);
      if (!m) { m = { morceaux: [], quand: t }; r.textes.set(p.numero, m); }
      m.morceaux[p.morceau] = p.octets;
      if (p.fin) {
        r.textes.delete(p.numero);
        const tous = m.morceaux.filter(Boolean), n = tous.reduce((s, o) => s + o.length, 0), o = new Uint8Array(n);
        let k = 0; tous.forEach((x) => { o.set(x, k); k += x.length; });
        const x = P.texte(o);
        r.dernierMessage = x;
        if (r.qui) versTelephone(r, { t: "T", x });
      }
      for (const [num, mm] of r.textes) if (t - mm.quand > 3000) r.textes.delete(num);
    }
  }
  // un ordre au robot (boutons et curseurs : trois fois, la radio peut en perdre un ; le robot ne le prend qu'une fois)
  function ordreAuRobot(r, type, a, b, fois) {
    let numero = 0;
    if (fois > 1) { r.numero = (r.numero + 1) & 0xff; numero = r.numero; }
    const l = "B" + P.hex(P.ordre(r.serie, type, a, b, numero));
    ligneVersRelais(l);
    for (let i = 1; i < (fois || 1); i++) setTimeout(() => ligneVersRelais(l), 25 * i);
  }

  // ---------- Internet : les téléphones ----------
  function etatSite(t, sorte) { const e = $("r-etat-site"); e.textContent = t; e.className = "r-etat" + (sorte ? " " + sorte : ""); }
  function versTelephone(r, payload) {
    if (r.canal) r.canal.send({ type: "broadcast", event: "r", payload }).catch(() => {});
  }
  function listePublique() {
    return [...R.robots.values()].filter((r) => r.present || r.qui).sort((a, b) => a.nom.localeCompare(b.nom))
      .map((r) => ({ id: r.id, nom: r.nom, libre: !r.qui, q: r.qui || "", eleve: r.qui ? r.eleve || "un téléphone" : "", present: r.present }));
  }
  function envoyerListe() {
    R.listeEnvoyee = maintenant();
    if (R.salle && R.enLigne) R.salle.send({ type: "broadcast", event: "liste", payload: { nom: nomAffiche(), robots: listePublique() } }).catch(() => {});
    const n = listePublique().filter((r) => r.present).length;
    if (R.annuaire && R.enLigne && n !== R.presenceVue) {
      R.presenceVue = n;
      R.annuaire.track({ code, nom: nomAffiche(), robots: n }).catch(() => {});
    }
  }
  let changementPrevu = 0;
  function changement() {
    dessinerRobots();
    if (!changementPrevu) changementPrevu = setTimeout(() => { changementPrevu = 0; envoyerListe(); }, 150);
  }
  function canalRobot(r) {
    if (r.canalPret) return r.canalPret;
    const c = R.sb.channel("sip-relais-" + code + "-" + r.id, { config: { broadcast: { self: false } } });
    c.on("broadcast", { event: "c" }, ({ payload }) => duTelephone(r, payload || {}));
    r.canal = c;
    r.canalPret = new Promise((ok) => {
      let fini = false;
      const fin = () => { if (!fini) { fini = true; ok(c); } };
      c.subscribe((s) => { if (s === "SUBSCRIBED") fin(); });
      setTimeout(fin, 4000);
    });
    return r.canalPret;
  }
  async function prendre(p) {
    const r = R.robots.get(String(p.id || ""));
    if (!r || !r.present || !p.q) { envoyerListe(); return; }
    const t = maintenant();
    if (r.qui && r.qui !== p.q && t - r.dernierTel < 8000) { envoyerListe(); return; }          // déjà pris
    if (r.qui && r.qui !== p.q) liberer(r, "Un autre téléphone a pris ce robot.");
    const nouveau = r.qui !== p.q;
    Object.assign(r, { qui: p.q, eleve: String(p.eleve || "").slice(0, 30), dernierTel: t, j: { x: 0, y: 0, quand: t }, lien: 0 });
    await canalRobot(r);
    if (r.qui !== p.q) return;
    ordreAuRobot(r, P.TYPES.LIEN, 0, 0, 1);
    if (nouveau) r.valeurs.forEach((v) => { v.frais = v.v != null; });
    changement();
  }
  function liberer(r, raison) {
    if (!r.qui) return;
    ordreAuRobot(r, P.TYPES.J, 0, 0, 1);
    ordreAuRobot(r, P.TYPES.FIN, 0, 0, 3);
    if (raison) versTelephone(r, { t: "F", x: raison });
    Object.assign(r, { qui: null, eleve: "", j: { x: 0, y: 0, quand: 0 } });          // le canal du robot reste ouvert
    changement();
  }
  function duTelephone(r, o) {
    if (!r.qui || o.q !== r.qui) return;
    const t = maintenant();
    r.dernierTel = t;
    if (o.t === "J") {
      r.j = { x: Math.max(-100, Math.min(100, Math.round(+o.a || 0))), y: Math.max(-100, Math.min(100, Math.round(+o.b || 0))), quand: t };
      ordreAuRobot(r, P.TYPES.J, r.j.x, r.j.y, 1);
      r.jEnvoye = t;
    } else if (o.t === "P" || o.t === "R") {
      const n = Math.round(+o.a || 0);
      if (n >= 1 && n <= 16) ordreAuRobot(r, o.t === "P" ? P.TYPES.P : P.TYPES.R, n, 0, 3);
    } else if (o.t === "C") {
      const n = Math.round(+o.a || 0);
      if (n >= 1 && n <= 4) ordreAuRobot(r, P.TYPES.C, n, Math.round(+o.b || 0), 3);
    }
  }
  function brancherSite() {
    if (!(window.supabase && CFG.supabaseUrl && CFG.supabaseAnonKey)) {
      etatSite("Pas de liaison avec le site (config.js) : les téléphones ne peuvent pas joindre ce relais.", "erreur");
      return;
    }
    R.sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 50 } }
    });
    R.annuaire = R.sb.channel("sip-relais", { config: { presence: { key: "relais-" + code } } });
    R.annuaire.subscribe((s) => { if (s === "SUBSCRIBED") { R.presenceVue = -1; envoyerListe(); } });
    R.salle = R.sb.channel("sip-relais-" + code, { config: { broadcast: { self: false } } });
    R.salle.on("broadcast", { event: "prendre" }, ({ payload }) => prendre(payload || {}));
    R.salle.on("broadcast", { event: "lacher" }, ({ payload }) => {
      const r = R.robots.get(String((payload || {}).id || ""));
      if (r && r.qui && r.qui === payload.q) liberer(r, "");
    });
    R.salle.on("broadcast", { event: "demande" }, () => envoyerListe());
    etatSite("Connexion au site…");
    R.salle.subscribe((s) => {
      if (s === "SUBSCRIBED") { R.enLigne = true; etatSite("En ligne : les téléphones voient ce relais.", "ok"); envoyerListe(); }
      else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") { R.enLigne = false; etatSite("Liaison avec le site coupée : elle revient toute seule dès que le réseau revient.", "erreur"); }
    });
  }

  // ---------- l'horloge : un Worker (pas ralenti si la page passe derrière une autre fenêtre) ----------
  function tic() {
    const t = maintenant();
    for (const r of R.robots.values()) {
      if (r.qui) {
        if (t - r.dernierTel > 4000) { liberer(r, "Ton téléphone ne répondait plus : reprends le robot."); continue; }
        if ((r.j.x || r.j.y) && t - r.j.quand > 2500) { r.j = { x: 0, y: 0, quand: t }; ordreAuRobot(r, P.TYPES.J, 0, 0, 1); }
        if ((r.j.x || r.j.y) && t - r.jEnvoye >= 250) { ordreAuRobot(r, P.TYPES.J, r.j.x, r.j.y, 1); r.jEnvoye = t; r.lien = t; }
        else if (t - r.lien >= 600) { ordreAuRobot(r, P.TYPES.LIEN, 0, 0, 1); r.lien = t; }
        if (t - r.valeursEnvoyees >= 500) {
          const vals = {};
          let n = 0;
          for (const [nom, v] of r.valeurs) if (v.frais) { v.frais = false; vals[nom] = v.v; n++; }
          if (n) { r.valeursEnvoyees = t; versTelephone(r, { t: "V", vals }); }
        }
      }
      if (r.present && t - r.vu > 6000) { r.present = false; changement(); }
      if (!r.present && !r.qui && t - r.vu > 120000) {
        R.robots.delete(r.id);
        if (r.canal) { const c = r.canal; r.canal = null; r.canalPret = null; try { R.sb.removeChannel(c); } catch (e) { /* rien */ } }
        changement();
      }
    }
    if (t - R.listeEnvoyee > 5000) envoyerListe();
  }
  let horloge = null;
  try {
    const w = new Worker(URL.createObjectURL(new Blob(["setInterval(() => postMessage(0), 100)"], { type: "text/javascript" })));
    w.onmessage = tic;
    horloge = w;
  } catch (e) { horloge = setInterval(tic, 100); }
  setInterval(dessinerRobots, 1000);

  // ---------- l'écran de la page ----------
  function depuis(t) {
    if (!t) return "";
    const s = Math.round((maintenant() - t) / 1000);
    return s < 2 ? "à l'instant" : s < 60 ? "il y a " + s + " s" : "il y a " + Math.round(s / 60) + " min";
  }
  function dessinerRobots() {
    const L = [...R.robots.values()].sort((a, b) => a.nom.localeCompare(b.nom));
    $("r-nb").textContent = L.filter((r) => r.present).length;
    $("r-robots").innerHTML = L.length ? L.map((r) => {
      const valeurs = [...r.valeurs].map(([n, v]) => `${esc(n)} = ${esc(v.v)}`).join(" · ");
      return `<tr class="${r.present ? "" : "absent"}"><td><b class="r-nom">${esc(r.nom)}</b></td>
        <td>${r.qui ? `🎮 piloté par <b>${esc(r.eleve || "un téléphone")}</b>` : r.present ? "libre" : "ne répond plus (éteint ou trop loin)"}</td>
        <td class="discret">${r.present ? "vu " + depuis(r.vu) : "vu " + depuis(r.vu)}${valeurs ? "<br>" + valeurs : ""}${r.dernierMessage ? "<br>« " + esc(r.dernierMessage) + " »" : ""}</td>
        <td>${r.qui ? `<button type="button" class="btn sec" data-liberer="${esc(r.id)}">Libérer</button>` : ""}</td></tr>`;
    }).join("") : `<tr><td colspan="4" class="discret">Aucun robot entendu pour l'instant. Allume les robots qui ont le programme
      de l'activité « Télécommande » (page Robots) ; ils apparaissent ici en quelques secondes, avec le nom qui défile sur leur écran.</td></tr>`;
    document.querySelectorAll("[data-liberer]").forEach((b) => {
      b.onclick = () => { const r = R.robots.get(b.dataset.liberer); if (r) liberer(r, "Le professeur a libéré le robot."); };
    });
  }
  function majBoutons() {
    $("r-brancher").textContent = R.port ? "Débrancher le relais" : "Brancher le relais";
    $("r-brancher").classList.toggle("sec", !!R.port);
    document.body.classList.toggle("r-pret", !!(R.port && R.ok));
  }
  function codeQR(texte) {
    try { const q = qrcode(0, "M"); q.addData(texte); q.make(); return q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); }
    catch (e) { return ""; }
  }
  function dessinerSalle() {
    $("r-code").textContent = code;
    $("r-nom-salle").textContent = nomAffiche();
    $("r-qr").innerHTML = codeQR(ADRESSE_TC);
    $("r-lien").href = ADRESSE_TC;
    $("r-lien").textContent = ADRESSE_TC.replace(/^https?:\/\//, "");
    $("r-nom-champ").value = nomSalle;
  }

  // l'écran reste allumé
  let verrou = null;
  async function garderEcran() { try { if (navigator.wakeLock && !verrou) { verrou = await navigator.wakeLock.request("screen"); verrou.addEventListener("release", () => { verrou = null; }); } } catch (e) { /* rien */ } }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") garderEcran(); });

  // une autre page Relais déjà ouverte sur cet ordinateur ? (même code de salle : elles se disputeraient les robots)
  function seuleSurCetOrdinateur() {
    return new Promise((ok) => {
      if (typeof BroadcastChannel !== "function") { ok(true); return; }
      const bc = new BroadcastChannel("sip-relais-ordinateur");
      let seule = true;
      bc.onmessage = (e) => {
        if (e.data === "?" && R.actif) bc.postMessage("ici");          // seule la page qui relaie répond
        else if (e.data === "ici") seule = false;
      };
      bc.postMessage("?");
      setTimeout(() => { R.actif = seule; ok(seule); }, 400);
    });
  }

  async function demarrer() {
    dessinerSalle();
    dessinerRobots();
    if (!(await seuleSurCetOrdinateur())) {
      $("r-brancher").disabled = true;
      etatRelais("Une autre page Relais est déjà ouverte sur cet ordinateur : sers-toi de celle-là (ou ferme-la, puis recharge celle-ci).", "erreur");
      etatSite("Cette page ne fait rien tant que l'autre est ouverte.", "erreur");
      return;
    }
    if (!navigator.serial) {
      $("r-brancher").disabled = true;
      etatRelais("Ce navigateur ne sait pas parler à une micro:bit branchée : ouvre cette page dans Chrome ou Edge, sur un ordinateur.", "erreur");
    } else {
      etatRelais("Pas de micro:bit branchée.");
      navigator.serial.addEventListener("connect", (e) => { if (!R.port) ouvrir(e.target); });
      navigator.serial.addEventListener("disconnect", (e) => { if (R.port === e.target) perduRelais(); });
      // une micro:bit déjà autorisée sur cet ordinateur : on la reprend sans rien demander
      navigator.serial.getPorts().then((ports) => { if (!R.port && ports.length) ouvrir(ports[0]); }).catch(() => {});
    }
    $("r-brancher").onclick = () => (R.port ? fermer().then(() => etatRelais("Relais débranché.")) : choisirPort());
    $("r-stop").onclick = () => { for (const r of R.robots.values()) if (r.qui) liberer(r, "Le professeur a tout arrêté."); };
    $("r-nom-champ").addEventListener("change", (e) => { nomSalle = e.target.value.trim().slice(0, 40); ecrireLS("sip_relais_nom", nomSalle); dessinerSalle(); R.presenceVue = -1; envoyerListe(); });
    $("r-nouveau-code").onclick = () => {
      if (!confirm("Changer le code de la salle ? Les téléphones devront choisir à nouveau ce relais.")) return;
      for (const r of R.robots.values()) if (r.qui) liberer(r, "Le relais a changé de code.");
      ecrireLS("sip_relais_code", String(1000 + Math.floor(Math.random() * 9000)));
      location.reload();
    };
    window.addEventListener("pagehide", () => { for (const r of R.robots.values()) if (r.qui) { ordreAuRobot(r, P.TYPES.J, 0, 0, 1); ordreAuRobot(r, P.TYPES.FIN, 0, 0, 1); } });
    brancherSite();
    garderEcran();
  }
  // pour les essais : l'état, et une ligne comme si la micro:bit relais l'avait envoyée (« B » + paquet d'un robot)
  window.SIP_RELAIS = { etat: () => ({ code, ok: R.ok, branche: !!R.port, enLigne: R.enLigne, robots: listePublique() }), simuler: (l) => ligneDuRelais(String(l)) };
  demarrer();
})();
