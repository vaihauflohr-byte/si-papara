/* SI Papara — page Robots (entrainements/robots.html) : programmer les robots de la classe sans quitter le site.
   L'élève choisit son robot (Keyestudio ou Maqueen) puis ce qu'il fait (le tutoriel sumo, ou programmer librement) ;
   MakeCode s'ouvre dans la page (assets/makecode-embed.js, mode « controller »), avec les blocs Robot en français
   déjà là (contenu/robots.js, fait par outils/robots/construire.py).
   Le programme est gardé dans ce navigateur, à part pour chaque élève connecté (clé sip_robots_v1:<qui>:<robot>:<activité>) :
   MakeCode le renvoie à chaque changement, la page le garde, et le redonne à MakeCode quand l'élève revient.
   Adresses : robots.html (le choix), robots.html#keyestudio/sumo, #keyestudio/libre, #maqueen/sumo, #maqueen/libre. */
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
      savoir: [
        "Ne mets <b>jamais</b> le bloc « bouton B » dans ton programme : le bouton B est branché sur le capteur d'obstacle droit du robot.",
        "Sous l'avant du robot, les deux capteurs de sol ont chacun une petite lumière (D2 et D6) : elle s'allume sur le blanc, elle s'éteint sur le noir. Si ce n'est pas le cas, préviens ton professeur.",
        "Les deux capteurs d'obstacle à l'avant ont aussi leur lumière (SIG1 et SIG2) : elle s'allume quand ils voient quelque chose de près.",
        "Pour arrêter le robot : le bouton au dos de la micro:bit (le programme repart du début), ou l'interrupteur sur OFF."
      ]
    },
    maqueen: {
      nom: "Robot Maqueen",
      court: "Maqueen",
      desc: "Le petit robot de DFRobot, à piles, avec ses deux « yeux » à ultrasons.",
      savoir: [
        "Mets des piles chargées et l'interrupteur sur ON : avec le câble USB seul, les moteurs ne tournent pas.",
        "La Maqueen n'a pas de capteur d'obstacle infrarouge : le bloc « obstacle à gauche / à droite » regarde avec l'ultrason, de tout près (moins de 6 cm).",
        "Ses phares sont deux lumières rouges : toutes les couleurs les allument, « éteints » les éteint.",
        "Pour arrêter le robot : le bouton au dos de la micro:bit (le programme repart du début), ou l'interrupteur sur OFF."
      ]
    }
  };
  const ACTIVITES = {
    sumo: { nom: "Tutoriel sumo", desc: "Cinq missions guidées, du départ au match. Ton programme grandit à chaque mission, et tu le testes sur le robot à la fin de chacune.", ouvrir: "Commencer" },
    libre: { nom: "Programmer librement", desc: "Tous les blocs Robot, rangés dans la catégorie orange « Robot ». Ton programme commence par « arrêter le robot ».", ouvrir: "Ouvrir" }
  };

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
      <text x="197" y="96" font-size="12" text-anchor="middle" fill="currentColor">avant</text></svg>`
  };

  // ---------- À qui est le travail gardé ici ----------
  function session() { try { return JSON.parse(localStorage.getItem("sip_session")); } catch (e) { return null; } }
  function qui() {
    const s = session();
    return !s ? "invite" : s.apercu ? "apercu" : "e:" + String(s.eleve_id || s.nom || "?");
  }
  const PREFIXE = "sip_robots_v1:";
  const cle = (robot, act) => PREFIXE + qui() + ":" + robot + ":" + act;
  function lireGarde(robot, act) {
    try { const d = JSON.parse(localStorage.getItem(cle(robot, act))); return d && d.projet && d.projet.header ? d : null; } catch (e) { return null; }
  }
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

  // ---------- Le choix ----------
  let robotChoisi = "keyestudio";
  try { const r = localStorage.getItem("sip_robots_robot"); if (ROBOTS[r]) robotChoisi = r; } catch (e) { /* rien */ }

  function afficherChoix() {
    document.body.classList.remove("rb-plein");
    const s = session();
    $("qui").innerHTML = !s ? "Pas connecté" : s.apercu ? "Aperçu du professeur" : "Connecté : <b>" + esc(s.nom) + "</b>";
    $("robots").innerHTML = Object.keys(ROBOTS).map((r) => `<button type="button" class="rb-carte" data-r="${r}" aria-pressed="${r === robotChoisi}">
        ${DESSINS[r]}<b>${esc(ROBOTS[r].nom)}</b><span class="discret">${esc(ROBOTS[r].desc)}</span></button>`).join("");
    $("robots").querySelectorAll("[data-r]").forEach((b) => b.onclick = () => {
      robotChoisi = b.dataset.r;
      try { localStorage.setItem("sip_robots_robot", robotChoisi); } catch (e) { /* rien */ }
      afficherChoix();
    });
    const R = ROBOTS[robotChoisi];
    $("activites").innerHTML = Object.keys(ACTIVITES).map((a) => {
      const A = ACTIVITES[a], g = lireGarde(robotChoisi, a);
      return `<div class="carte"><b>${esc(A.nom)}</b><span class="discret">${esc(A.desc)}</span>
        ${g ? `<span class="rb-garde">✓ Ton programme est gardé ici (${esc(heure(g.quand))}).</span>` : ""}
        <span class="rb-btns"><a class="btn" href="#${robotChoisi}/${a}">${g ? "Reprendre" : esc(A.ouvrir)} →</a>
        ${g ? `<button type="button" class="btn-lien" data-zero="${a}">Recommencer à zéro</button>` : ""}</span></div>`;
    }).join("");
    $("activites").querySelectorAll("[data-zero]").forEach((b) => b.onclick = () => {
      if (!confirm("Recommencer à zéro ? Ton programme « " + ACTIVITES[b.dataset.zero].nom + " » pour le " + R.nom + " sera effacé de cet appareil.")) return;
      try { localStorage.removeItem(cle(robotChoisi, b.dataset.zero)); } catch (e) { /* rien */ }
      afficherChoix();
    });
    $("ou-garde").innerHTML = (s && !s.apercu ? "Tes programmes sont gardés dans ce navigateur, à ton nom." : "Tes programmes sont gardés dans ce navigateur.")
      + " Sur un autre ordinateur, tu ne les retrouves pas : pour emporter ton programme, clique sur <b>Télécharger</b> dans MakeCode (le fichier .hex garde aussi tes blocs).";
    $("savoir").innerHTML = `<details><summary>Envoyer ton programme au robot</summary>${aideEnvoi()}</details>
      <details><summary>À savoir sur le ${esc(R.nom)}</summary><ul>${R.savoir.map((t) => `<li>${t}</li>`).join("")}</ul></details>`;
  }

  function aideEnvoi() {
    return `<ol>
      <li>Branche la micro:bit à l'ordinateur avec un câble USB qui <b>transfère les données</b> (un câble de chargeur de téléphone ne marche souvent pas).</li>
      <li>Dans MakeCode, clique sur <b>Télécharger</b>, en bas à gauche.</li>
      <li>La première fois : <b>Associer</b>, choisis « BBC micro:bit CMSIS-DAP » dans la liste, puis <b>Connexion</b>. Les fois suivantes, Télécharger suffit.</li>
      <li>Attends la fin du clignotement de la lumière au dos de la micro:bit, débranche le câble, mets l'interrupteur du robot sur ON.</li>
    </ol>
    <p class="discret">La liste est vide ? La carte n'est pas vue : change de câble ou de prise USB. Une fenêtre Google Drive propose d'« Ajouter MICROBIT » ? Clique sur « Pas maintenant ».</p>`;
  }

  // ---------- L'éditeur ----------
  let ouvert = null;          // { robot, act, pilote, iframe, id }

  // le dernier projet reçu de MakeCode, gardé tout de suite (en quittant l'éditeur ou la page)
  function garderMaintenant(o) {
    if (!o || !o.dernier) return;
    clearTimeout(o.attente); o.attente = null;
    garder(o.cle, { quand: Date.now(), robot: o.robot, act: o.act, projet: o.dernier });
    o.dernier = null;
  }

  function fermerEditeur() {
    if (!ouvert) return;
    const o = ouvert; ouvert = null;
    garderMaintenant(o);
    try { o.pilote.dispose(); } catch (e) { /* rien */ }
    $("cadre").innerHTML = "";
    $("aide").hidden = true;
  }

  function nouvelleEntete(robot) {
    return { name: ROBOTS[robot].nom, meta: {}, editor: "blocksprj", target: "microbit", pubId: "", pubCurrent: false };
  }

  function ouvrirEditeur(robot, act) {
    fermerEditeur();
    if (!MK || !MK[robot]) { $("cadre").innerHTML = `<div class="rb-charge">Le contenu des robots n'est pas chargé (contenu/robots.js).</div>`; return; }
    document.body.classList.add("rb-plein");
    $("titre-ed").textContent = ROBOTS[robot].court + " · " + ACTIVITES[act].nom;
    const garde = lireGarde(robot, act);
    const k = cle(robot, act);
    $("etat").textContent = garde ? "Repris (" + heure(garde.quand) + ")" : "";
    $("cadre").innerHTML = `<div class="rb-charge" id="charge"><b>MakeCode se charge…</b><span class="discret">Il faut Internet. La première fois, cela peut prendre une minute.</span></div>`;

    const iframe = document.createElement("iframe");
    iframe.title = "MakeCode";
    iframe.allow = "usb; autoplay; camera; microphone;";
    iframe.src = SIP_MAKECODE.adresse("https://makecode.microbit.org", "fr", 1, {});
    const o = { robot, act, iframe, cle: k, id: garde ? garde.projet.header.id : null, importe: !!garde, attente: null, dernier: null };
    const montrer = () => { const c = $("charge"); if (c) c.remove(); };

    // MakeCode envoie le projet à chaque changement : on garde celui de l'activité (une seconde après le dernier changement)
    function aGarder(p) {
      const h = p && p.header;
      if (!h || h.isDeleted || !p.text) return false;
      if (o.id) return h.id === o.id;
      const bon = act === "sumo" ? !!(h.tutorial || h.tutorialCompleted) : (!h.tutorial && h.name === ROBOTS[robot].nom);
      if (bon) o.id = h.id;          // le premier projet de l'activité donne son identifiant : on suit celui-là (même renommé)
      return bon;
    }
    o.pilote = new SIP_MAKECODE.Pilote({
      initialProjects: async () => (garde ? [garde.projet] : []),
      onWorkspaceSave: (e) => {
        if (ouvert !== o || !aGarder(e.project)) return;
        clearTimeout(o.attente);
        o.dernier = e.project;
        o.attente = setTimeout(() => {
          const projet = o.dernier; if (!projet) return;
          o.dernier = null; o.attente = null;
          const ok = garder(k, { quand: Date.now(), robot, act, projet });
          if (ouvert === o) $("etat").textContent = ok ? "Gardé sur cet appareil (" + heure(Date.now()) + ")" : "Pas de place pour garder ton programme ici : utilise Télécharger.";
        }, 800);
      },
      onWorkspaceLoaded: () => {
        if (ouvert !== o) return;
        montrer();
        if (o.importe) return;
        o.importe = true;
        const R = MK[robot];
        const p = act === "sumo"
          ? o.pilote.importTutorial({ markdown: R.tutos.sumo })
          : o.pilote.importProject({ project: { header: nouvelleEntete(robot), text: Object.assign({}, R.projet) } });
        p.catch((err) => { $("etat").textContent = "MakeCode n'a pas pu ouvrir l'activité : recharge la page."; console.error(err); });
      },
      onEditorContentLoaded: () => { if (ouvert === o) montrer(); }
    }, () => iframe);
    ouvert = o;
    o.pilote.initialize();
    $("cadre").appendChild(iframe);
    // au bout de 40 s sans réponse : MakeCode n'arrive pas (pas d'Internet, adresse bloquée par le réseau)
    setTimeout(() => {
      const c = $("charge");
      if (ouvert === o && c) c.innerHTML = `<b>MakeCode ne répond pas.</b><span class="discret">Vérifie Internet, puis recharge la page. Si le réseau du lycée bloque makecode.microbit.org, préviens ton professeur.</span>`;
    }, 40000);
  }

  // ---------- Aide dans l'éditeur ----------
  $("btn-aide").onclick = () => {
    const a = $("aide");
    if (!a.hidden) { a.hidden = true; return; }
    const R = ouvert ? ROBOTS[ouvert.robot] : ROBOTS[robotChoisi];
    a.innerHTML = `<h3 style="margin-top:0">Envoyer ton programme au robot</h3>${aideEnvoi()}
      <h3>À savoir sur le ${esc(R.nom)}</h3><ul>${R.savoir.map((t) => `<li>${t}</li>`).join("")}</ul>
      <p><button type="button" class="btn sec" id="aide-ok">Fermer</button></p>`;
    a.hidden = false;
    $("aide-ok").onclick = () => { a.hidden = true; };
  };

  // ---------- Navigation : robots.html#<robot>/<activité> ----------
  function route() {
    const m = /^#([a-z]+)\/([a-z]+)$/.exec(location.hash);
    if (m && ROBOTS[m[1]] && ACTIVITES[m[2]]) {
      if (ouvert && ouvert.robot === m[1] && ouvert.act === m[2]) return;
      robotChoisi = m[1];
      try { localStorage.setItem("sip_robots_robot", robotChoisi); } catch (e) { /* rien */ }
      ouvrirEditeur(m[1], m[2]);
    } else {
      fermerEditeur();
      afficherChoix();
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
  route();
})();
