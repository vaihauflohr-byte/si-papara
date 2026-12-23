/* =====================================================================
   SI Papara — banc d'essai : s'entraîner à l'épreuve pratique du bac SI (22 décembre 2026)
   Page entrainements/banc-essai.html. Le moteur affiche les étapes d'un banc (entrainements/banc/treuil.js), vérifie, note sur 20,
   garde les essais dans le navigateur et envoie la note au professeur (résultat « externe », module banc-<id>).
     #                      les bancs, mes essais
     #treuil/3/5            essai n° 3, étape 5
     #treuil/3/bilan        la note, la correction, le compte rendu à imprimer
     #treuil/libre          le banc seul, sans question (au tableau)
     #feuille               une feuille réponse vierge, pour un vrai système
   Deux façons de travailler :
     « libre »  : correction à chaque étape. Juste du premier coup : tous les points ; après un coup de pouce : la moitié.
     « examen » : une heure, chaque étape rendue ne se modifie plus, la correction arrive à la fin.
   La conclusion rédigée est vérifiée par l'IA (SIP.ia, comme les DS blancs) si l'élève est connecté ; sinon il se corrige avec le barème.
   ===================================================================== */
(function (SIP) {
  "use strict";
  const BE = SIP.BE, { esc, nb, dec } = BE, BANCS = SIP.BANCS, $app = document.getElementById("app"), RACINE = "../", DUREE = 60 * 60000, VUES = 8;
  const session = () => (SIP.session && SIP.session.get ? SIP.session.get() : null);
  const apercu = () => !!(SIP.apercu && SIP.apercu.actif && SIP.apercu.actif());
  const pts = (x) => dec(Math.round(x * 100) / 100, 2).replace(/,?0+$/, "");      // « 0,5 », « 1 », « 1,25 »
  const n20 = (x) => pts(Math.round(x * 4) / 4);                                   // la note, au quart de point
  const heure = (ms) => new Date(ms).toLocaleString("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Pacific/Tahiti" });

  /* ---------- les essais, gardés dans le navigateur, un dossier par élève ---------- */
  const CLE = () => { const s = session(); return "sip-banc:" + (apercu() ? "apercu" : s ? s.eleve_id || s.nom || "eleve" : "appareil"); };
  let secours = {};
  const lireTout = () => { try { return JSON.parse(localStorage.getItem(CLE()) || "null") || secours[CLE()] || {}; } catch (e) { return secours[CLE()] || {}; } };
  const garderTout = (d) => { secours[CLE()] = d; try { localStorage.setItem(CLE(), JSON.stringify(d)); } catch (e) { /* stockage plein ou bloqué : gardé pour la visite */ } };
  const dossier = (id) => { const d = lireTout()[id]; return d && d.essais ? d : { n: 0, essais: [] }; };
  const garder = (id, E) => { const T = lireTout(), d = T[id] && T[id].essais ? T[id] : { n: 0, essais: [] }, i = d.essais.findIndex((x) => x.n === E.n); if (i >= 0) d.essais[i] = E; else { d.essais.push(E); d.n = Math.max(d.n, E.n); } d.essais = d.essais.slice(-VUES); T[id] = d; garderTout(T); };
  function nouvel(id, mode) { const E = { n: dossier(id).n + 1, mode, graine: BE.graine(), debut: Date.now(), loin: 1, val: {}, rep: {}, fx: {}, fr: {}, mes: [] }; garder(id, E); return E; }

  /* ---------- le contexte d'un essai : ses valeurs, ses questions, ses réponses ---------- */
  function contexte(B, E) {
    const c = { B, E, P: B.tirer(E.graine) };
    c.rep = (id) => (E.rep || {})[id];
    c.etapes = B.etapes.map((e) => Object.assign({}, e, { liste: e.champs(c) }));
    c.valeur = (id) => { for (const e of c.etapes) { const ch = e.liste.find((x) => x.id === id); if (ch) { const x = BE.lire(c.rep(id)); return isFinite(x) ? x : ch.val(c); } } return NaN; };
    c.garder = () => garder(B.id, E);
    return c;
  }
  const faisable = (c, e) => !e.mes || (c.E.mes || []).some((x) => x.m === c.P.M);
  const pasFait = (c) => `<p class="discret">Sans essai à ${c.P.M} kg, cette étape n'a pas pu être faite.</p>`;
  const verdictTexte = (E, id, i) => { const ia = (E.ia || {})[id]; if (ia && ia.etat === "ok" && ia.el[i]) return { present: 1, partiel: 0.5, absent: 0 }[ia.el[i].v]; return (E.coches || {})[id + ":" + i] ? 1 : 0; };
  const redige = (c, ch) => String(c.rep(ch.id) || "").trim().length >= 40 && (c.E.mes || []).some((x) => x.m === c.P.M);
  const fraction = (c, ch) => { if (ch.k !== "texte") return c.E.fr[ch.id] || 0; if (!redige(c, ch)) return 0; const L = ch.elements(c), S = L.reduce((a, x) => a + x.p, 0); return L.reduce((a, x, i) => a + x.p * verdictTexte(c.E, ch.id, i), 0) / S; };
  const noteEtape = (c, e) => ({ p: e.liste.reduce((a, ch) => a + ch.pts * fraction(c, ch), 0), max: e.liste.reduce((a, ch) => a + ch.pts, 0) });
  const note = (c) => c.etapes.reduce((a, e) => a + noteEtape(c, e).p, 0);
  const jugerTout = (c) => c.etapes.forEach((e) => e.liste.forEach((ch) => { if (ch.k !== "texte" && ch.pts && c.E.fr[ch.id] == null) c.E.fr[ch.id] = faisable(c, e) && (ch.rempli(c) || ch.direct) ? ch.juger(c) : 0; }));

  /* ---------- une question à l'écran ---------- */
  const vuDe = (c, e, k) => (c.E.mode === "examen" ? (c.E.fin ? 2 : c.E.val[k] ? 1 : 0) : c.E.fin ? 2 : null);
  function etatQ(c, ch, vue) { if (vue != null) return vue; if (ch.k === "texte") return c.E.val.texte ? 2 : 0; if (ch.direct || ch.montre) return 0; return c.E.fr[ch.id] != null ? 2 : 0; }
  const retour = (c, ch, v) => {
    if (ch.k === "texte" || ch.montre || !ch.pts) return "";
    const E = c.E, fr = E.fr[ch.id];
    if (v === 2) {
      const plein = fr >= 1, suivi = ch.suivie && ch.suivie(c);
      return `<div class="be-fb ${plein ? "ok" : fr > 0 ? "mi" : "ko"}"><b>${plein ? "Juste." : fr > 0 ? (E.mode === "libre" && ch.juger(c) === 1 ? "Juste au deuxième essai." : "En partie.") : "À revoir."}</b>${suivi && fr > 0 ? " Ton calcul est cohérent avec ta réponse d'avant : l'erreur ne compte qu'une fois." : ""}${((x) => (x ? `<div class="be-sol">${x}</div>` : ""))(ch.sol(c, plein))}</div>`;
    }
    if (v === 0 && E.fx[ch.id]) return `<div class="be-fb att"><b>Pas encore.</b> ${ch.remarque ? ch.remarque(c) : ""} ${ch.aide ? `<div class="be-aide"><b>Coup de pouce</b> ${ch.aide}</div>` : ""}</div>`;
    return "";
  };
  function questionHTML(c, ch, num, vue) {
    const v = etatQ(c, ch, vue), q = ch.q(c);
    return `<section class="be-q${ch.montre ? " montre" : ""}${ch.k === "num" ? " nombre" : ""}" data-q="${ch.id}">${q ? `<div class="be-q-t"><span class="be-q-n">${num}</span><div>${q}</div><span class="be-q-p">${ch.pts ? pts(ch.pts) + (ch.pts >= 2 ? " pts" : " pt") : ""}</span></div>` : ""}<div class="be-q-r">${ch.k === "texte" ? texteHTML(c, ch, v) : ch.html(c, v)}</div><div class="be-q-f" aria-live="polite">${retour(c, ch, v)}</div></section>`;
  }

  /* ---------- la conclusion rédigée : barème coché par l'élève, ou lu par l'IA ---------- */
  const iaPossible = () => !!(SIP.ia && SIP.ia.actif && SIP.ia.actif() && session());
  const nu = (h) => { const d = document.createElement("div"); d.innerHTML = String(h).replace(/<(div|p|br|li|h\d)/g, " <$1"); d.querySelectorAll(".sr").forEach((x) => (x.textContent = " / ")); return d.textContent.replace(/\s+/g, " ").trim(); };
  function texteHTML(c, ch, v) {
    const t = String(c.rep(ch.id) || "").trim(), zone = `<textarea rows="${ch.lignes || 6}" aria-label="Ta conclusion" placeholder="Écris ici…">${esc(t)}</textarea>`;
    if (v === 1) return `<div class="be-lu">${esc(t) || "Rien de rédigé."}</div>`; if (v !== 2) return zone;
    const L = ch.elements(c), ia = (c.E.ia || {})[ch.id], lit = ia && ia.etat === "encours", ok = ia && ia.etat === "ok", vide = !redige(c, ch);
    return `<div class="be-lu">${esc(t) || "Rien de rédigé."}</div><div class="be-corr"><h3 class="be-h3">Une conclusion possible</h3><div class="be-modl">${ch.modele(c)}</div>
      <h3 class="be-h3">Ce qu'elle doit contenir</h3>${vide ? `<p class="discret">Ta conclusion est vide ou trop courte : pas de point pour cette fois.</p>` : lit ? `<p class="discret">L'IA lit ta conclusion…</p>` : ok ? "" : `<p class="discret">Compare avec ton texte, puis coche ce qui y est vraiment : ce sont tes points.</p>`}
      <ul class="be-bar">${L.map((x, i) => { const w = verdictTexte(c.E, ch.id, i), r = ok && ia.el[i] && ia.el[i].r; return `<li class="${w === 1 ? "ok" : w ? "mi" : ""}">${ok || lit || vide ? `<span class="be-v" aria-hidden="true">${ok ? (w === 1 ? "✓" : w ? "½" : "✗") : "·"}</span><div>${x.t}${r ? `<small>${esc(r)}</small>` : ""}</div>` : `<label><input type="checkbox" data-coche="${ch.id}:${i}"${w ? " checked" : ""}><div>${x.t}</div></label>`}<b>${pts(x.p)}</b></li>`; }).join("")}</ul>
      ${ok && ia.conseil ? `<p class="be-conseil">${esc(ia.conseil)}</p>` : ""}${ia && ia.etat === "erreur" ? `<p class="discret">L'IA n'a pas pu lire ta conclusion (${ia.code === "QUOTA" ? "plus de vérification disponible aujourd'hui" : "réseau"}) : corrige-toi avec la liste.</p>` : ""}</div>`;
  }
  async function lireIA(c, ch, apres) {
    const E = c.E; if (!iaPossible() || !redige(c, ch) || ((E.ia || {})[ch.id] || {}).etat === "ok") return;
    E.ia = E.ia || {}; E.ia[ch.id] = { etat: "encours" }; apres();
    try {
      const L = ch.elements(c), d = await SIP.ia.corriger({ sujet: c.B.module, question: ("Conclusion d'essais. " + nu(c.B.exigences(c.P)) + " L'élève rédige sa conclusion : chaque exigence avec la mesure, son unité et la décision, l'écart entre mesure et simulation avec sa cause, une amélioration.").slice(0, 3800), corrige: nu(ch.modele(c)).slice(0, 5800), elements: L.map((x, i) => ({ i, t: nu(x.t).slice(0, 380), p: x.p })), reponse: String(c.rep(ch.id)).slice(0, 2000) });
      const el = {}; d.elements.forEach((x) => { const v = String((x && x.verdict) || "").toLowerCase(); if (["present", "partiel", "absent"].includes(v)) el[x.i] = { v, r: String(x.raison || "").slice(0, 300) }; });
      E.ia[ch.id] = { etat: "ok", el, conseil: String(d.conseil || "").slice(0, 400) };
    } catch (e) { E.ia[ch.id] = { etat: "erreur", code: (e && (e.code || e.message)) || "IA" }; }
    c.garder(); apres();
  }

  /* ---------- l'en-tête d'un essai : où j'en suis ---------- */
  const fil = (t) => `<p class="be-fil"><a href="#">← Banc d'essai</a>${t || ""}</p>`;
  function marches(c, k) {
    const E = c.E;
    return `<ol class="be-marches" aria-label="Les étapes">${c.etapes.map((e, i) => { const j = i + 1, ouvert = j <= E.loin || E.fin, fait = !!(E.val[j] || E.fin); return `<li class="${j === k ? "be-ici" : ""}${fait ? " be-vu" : ""}">${ouvert && j !== k ? `<a href="#${c.B.id}/${E.n}/${j}">` : `<span${j === k ? ' aria-current="step"' : ""}>`}<b>${fait && j !== k ? "✓" : j}</b><em>${e.court}</em>${ouvert && j !== k ? "</a>" : "</span>"}</li>`; }).join("")}</ol>`;
  }
  let minuteur = null;
  const finEpreuve = (E) => E.debut + DUREE;
  function chronometrer(c) {
    clearInterval(minuteur); if (c.E.mode !== "examen" || c.E.fin) return;
    const tic = () => { const r = finEpreuve(c.E) - Date.now(), z = document.getElementById("be-reste"); if (r <= 0) { clearInterval(minuteur); rendre(c, true); return; } if (z) { z.textContent = `${Math.floor(r / 60000)} min ${String(Math.floor((r % 60000) / 1000)).padStart(2, "0")}`; z.parentNode.classList.toggle("urgent", r < 300000); } };
    minuteur = setInterval(tic, 1000); tic();
  }
  function rendre(c, ecoule) { const E = c.E; if (E.fin) return; jugerTout(c); E.fin = Date.now(); if (ecoule) E.ecoule = 1; c.etapes.forEach((_, i) => (E.val[i + 1] = 1)); c.garder(); aller(`${c.B.id}/${E.n}/bilan`); }

  /* ---------- une étape ---------- */
  function vueEtape(B, E, k) {
    const c = contexte(B, E); if (!E.fin && k > E.loin) return aller(`${B.id}/${E.n}/${E.loin}`, true);
    const et = c.etapes[k - 1], examen = E.mode === "examen", vue = vuDe(c, et, k), der = k === c.etapes.length;
    let num = 0; const no = (ch) => (ch.montre || !ch.q(c) ? "" : ++num);
    $app.innerHTML = `${fil()}<div class="be-tete"><div><div class="eyebrow">${B.titre} · essai n° ${E.n}</div><h1>${et.titre}</h1></div>${examen && !E.fin ? `<div class="be-reste"><small>Temps restant</small><b id="be-reste"></b></div>` : ""}</div>
      ${marches(c, k)}
      <div class="carte be-etape${et.large ? " large" : ""}">${examen && k === 4 && !E.fin ? `<p class="be-info">Avant la mise sous tension, l'examinateur a vérifié le montage : ampèremètre en série sur le calibre 10 A, voltmètre aux bornes du treuil.</p>` : ""}${faisable(c, et) ? `<div class="be-intro">${et.intro(c)}</div>${et.liste.map((ch) => questionHTML(c, ch, no(ch), vue)).join("")}` : pasFait(c)}<div class="be-bas" id="be-bas"></div></div>`;
    brancherEtape(c, et, k, vue); chronometrer(c); window.scrollTo(0, 0);
  }
  function brancherEtape(c, et, k, vue) {
    const E = c.E, B = c.B, examen = E.mode === "examen", der = k === c.etapes.length, notees = et.liste.filter((ch) => ch.pts);
    const verrou = (ch) => etatQ(c, ch, vue);
    const sec = (ch) => $app.querySelector(`.be-q[data-q="${ch.id}"]`);
    const brancherQ = (ch) => { const el = sec(ch), z = el && el.querySelector(".be-q-r"); if (!z) return; const api = { repondre: (v) => { E.rep[ch.id] = v; c.garder(); el.classList.remove("vide"); }, garder: c.garder, verrou: () => verrou(ch) };
      if (ch.k === "texte") { const t = z.querySelector("textarea"); if (t && !t.readOnly) t.oninput = () => api.repondre(t.value); z.onchange = (e) => { const b = e.target.closest("[data-coche]"); if (!b) return; E.coches = E.coches || {}; E.coches[b.dataset.coche] = b.checked; c.garder(); b.closest("li").classList.toggle("ok", b.checked); pied(); }; }
      else if (ch.brancher) ch.brancher(z, c, api); };
    const refaire = (ch) => { const el = sec(ch); if (!el) return; const v = verrou(ch); el.querySelector(".be-q-r").innerHTML = ch.k === "texte" ? texteHTML(c, ch, v) : ch.html(c, v); el.querySelector(".be-q-f").innerHTML = retour(c, ch, v); brancherQ(ch); };
    et.liste.forEach(brancherQ);
    const fini = () => (vue ? true : !examen && notees.every((ch) => (ch.k === "texte" ? E.val.texte : E.fr[ch.id] != null)));
    const bas = document.getElementById("be-bas");
    const suivant = () => (der ? `<a class="btn" href="#${B.id}/${E.n}/bilan">Voir mon bilan</a>` : `<a class="btn" href="#${B.id}/${E.n}/${k + 1}">Étape ${k + 1} : ${c.etapes[k].court.toLowerCase()} →</a>`);
    const dire = (t, cl) => { const p = document.getElementById("be-dit"); if (p) { p.innerHTML = t || ""; p.className = "be-dit" + (cl ? " " + cl : ""); } };
    function pied() {
      if (E.fin || (examen && E.val[k])) { bas.innerHTML = `<p class="be-dit">${E.fin ? "" : "Étape rendue : elle ne se modifie plus."}</p>${suivant()}`; return; }
      if (fini()) { const r = noteEtape(c, et), txt = et.liste.some((ch) => ch.k === "texte"), lit = lisant(c), aCocher = txt && !lit && !et.liste.some((ch) => ((E.ia || {})[ch.id] || {}).etat === "ok") && !Object.values(E.coches || {}).some(Boolean); bas.innerHTML = `<p class="be-dit ok">${lit ? "L'IA lit ta conclusion…" : aCocher ? "Coche ce que ta conclusion contient, puis ouvre ton bilan." : `Étape terminée : <b>${pts(r.p)} sur ${pts(r.max)}</b>`}</p>${suivant()}`; return; }
      bas.innerHTML = `<p class="be-dit" id="be-dit">${examen ? "" : notees.some((ch) => E.fx[ch.id] && E.fr[ch.id] == null) ? "Corrige ce qui reste : ce deuxième essai rapporte la moitié des points." : ""}</p><button class="btn" type="button" id="be-ok">${examen ? (der ? "Rendre ma copie" : "Rendre cette étape") : et.liste.some((ch) => ch.k === "texte") ? "Valider ma conclusion" : et.liste.some((ch) => ch.direct) ? "Garder ces mesures" : "Vérifier"}</button>`;
      document.getElementById("be-ok").onclick = valider;
    }
    function valider() {
      const reste = notees.filter((ch) => ch.k === "texte" || E.fr[ch.id] == null), vides = reste.filter((ch) => (ch.k === "texte" ? !redige(c, ch) : !ch.rempli(c)));
      const impossible = et.liste.map((ch) => ch.direct && !(E.mes || []).some((e) => e.m === c.P.M) && `Sans essai à ${c.P.M} kg, tu ne pourras rien conclure : fais-en au moins un.`).find(Boolean);
      if (impossible) return dire(impossible, "ko");
      if (vides.length && (!examen || !document.getElementById("be-ok").dataset.sur)) {
        vides.forEach((ch) => { const el = sec(ch); if (el) el.classList.add("vide"); });
        const v0 = vides[0], t = v0.k === "texte" ? "Ta conclusion est trop courte : quelques phrases, avec tes valeurs." : v0.manque ? v0.manque(c) : vides.length > 1 ? "Il reste des questions sans réponse." : "Il reste une question sans réponse.";
        if (examen) { document.getElementById("be-ok").dataset.sur = 1; document.getElementById("be-ok").textContent = "Rendre quand même"; }
        dire(t, "ko"); const el = sec(v0); if (el && !v0.direct) el.scrollIntoView({ block: "center", behavior: "smooth" }); return;
      }
      if (examen) { E.val[k] = 1; E.loin = Math.max(E.loin, k + 1); c.garder(); if (der) return rendre(c); return aller(`${B.id}/${E.n}/${k + 1}`); }
      reste.forEach((ch) => {
        if (ch.k === "texte") { E.val.texte = 1; return; }
        const f = ch.juger(c); if (ch.direct) { E.fr[ch.id] = f; return; }
        const faux = E.fx[ch.id] || 0; if (f === 1) E.fr[ch.id] = faux ? 0.5 : 1; else { E.fx[ch.id] = faux + 1; if (faux >= 1) E.fr[ch.id] = f / 2; }
      });
      if (fini()) { E.val[k] = 1; E.loin = Math.max(E.loin, Math.min(c.etapes.length, k + 1)); if (der) E.fini = 1; }
      c.garder(); et.liste.forEach((ch) => { if (ch.pts || (ch.montre && fini())) refaire(ch); }); pied(); const m = $app.querySelector(".be-marches"); if (m) m.outerHTML = marches(c, k);
      et.liste.filter((ch) => ch.k === "texte").forEach((ch) => lireIA(c, ch, () => { if (sec(ch)) { refaire(ch); pied(); } }));
      const faux = notees.map(sec).find((el) => el && el.querySelector(".be-fb.att, .be-fb.ko")); if (faux) faux.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    pied();
  }

  /* ---------- le bilan : la note, la correction, le compte rendu ---------- */
  function vueBilan(B, E) {
    const c = contexte(B, E); clearInterval(minuteur);
    if (!E.fin) { if (E.mode === "examen" || !E.fini) return aller(`${B.id}/${E.n}/${E.loin}`, true); jugerTout(c); E.fin = Date.now(); c.garder(); }
    const min = Math.max(1, Math.round((E.fin - E.debut) / 60000));
    let num = 0;
    $app.innerHTML = `${fil()}<div class="eyebrow">${B.titre} · essai n° ${E.n} · ${E.mode === "examen" ? "épreuve blanche" : "entraînement"}${E.mode === "examen" ? ` · ${min} min${E.ecoule ? ", temps écoulé" : ""}` : ""}</div><h1>Mon bilan</h1>
      <div class="be-bilan"><div class="carte be-note"><div class="be-n20"><b id="be-note"></b><span>sur 20</span></div><p id="be-envoi" class="discret"></p><div class="rang"><button class="btn" type="button" id="be-envoyer">Envoyer ma note</button><button class="btn sec" type="button" id="be-imp">Imprimer mon compte rendu</button></div></div>
        <div class="carte"><h2 class="be-h2">Étape par étape</h2><ul class="be-barres" id="be-barres"></ul></div></div>
      <h2>La correction</h2>
      ${c.etapes.map((e, i) => { num = 0; return `<details class="carte be-det"${e.liste.some((ch) => ch.k === "texte") ? " open" : ""}><summary><b>${i + 1}. ${e.titre}</b><span data-ne="${e.id}"></span></summary><div class="be-etape${e.large ? " large" : ""}">${faisable(c, e) ? e.liste.map((ch) => questionHTML(c, ch, ch.montre || !ch.q(c) ? "" : ++num, 2)).join("") : pasFait(c)}</div></details>`; }).join("")}
      <p class="rang be-fin"><button class="btn" type="button" id="be-re">Recommencer avec d'autres valeurs</button><a class="btn sec" href="${RACINE}index.html#/tableau">Tableau de bord</a></p>${compteRendu(c)}`;
    const maj = () => {
      const n = note(c); E.note = Math.round(n * 4) / 4; document.getElementById("be-note").textContent = n20(n);
      document.getElementById("be-barres").innerHTML = c.etapes.map((e) => { const r = noteEtape(c, e), f = r.max ? r.p / r.max : 0, fi = B.fiches[e.id]; return `<li class="${f >= 0.8 ? "ok" : f >= 0.5 ? "mi" : "ko"}"><span>${e.court}</span><i aria-hidden="true"><u style="width:${Math.round(f * 100)}%"></u></i><b>${pts(r.p)} / ${pts(r.max)}</b>${f < 0.8 && fi ? `<a href="${RACINE}index.html#/fiche/${fi[0]}">Revoir : ${fi[1]}</a>` : ""}</li>`; }).join("");
      c.etapes.forEach((e) => { const z = $app.querySelector(`[data-ne="${e.id}"]`), r = noteEtape(c, e); if (z) z.textContent = `${pts(r.p)} / ${pts(r.max)}`; });
      const cr = $app.querySelector(".be-cr"); if (cr) cr.outerHTML = compteRendu(c); envoiEtat(c);
    };
    c.etapes.forEach((e) => e.liste.forEach((ch) => { const z = $app.querySelector(`.be-q[data-q="${ch.id}"]`); if (!z) return;
      if (ch.k === "texte") { const poser = () => { const y = $app.querySelector(`.be-q[data-q="${ch.id}"] .be-q-r`); if (!y) return; y.innerHTML = texteHTML(c, ch, 2); y.onchange = (ev) => { const b = ev.target.closest("[data-coche]"); if (!b) return; E.coches = E.coches || {}; E.coches[b.dataset.coche] = b.checked; b.closest("li").classList.toggle("ok", b.checked); E.note = Math.round(note(c) * 4) / 4; c.garder(); maj(); }; maj(); c.garder(); }; poser(); lireIA(c, ch, poser); }
      else if (ch.montre && ch.brancher) ch.brancher(z.querySelector(".be-q-r"), c, { repondre() {}, garder() {}, verrou: () => 2 }); }));
    maj(); c.garder();
    document.getElementById("be-envoyer").onclick = () => envoyer(c, maj); document.getElementById("be-imp").onclick = () => window.print();
    document.getElementById("be-re").onclick = () => { const N = nouvel(B.id, E.mode); aller(`${B.id}/${N.n}/1`); };
    window.scrollTo(0, 0);
  }
  const lisant = (c) => Object.values(c.E.ia || {}).some((x) => x.etat === "encours");
  const enAttente = (B, n) => { try { return (SIP.enAttenteOps ? SIP.enAttenteOps() : []).some((o) => o.module === B.module && new RegExp(`essai n° ${n}( |$)`).test(o.titre || "")); } catch (e) { return false; } };
  function envoiEtat(c) {
    const E = c.E, z = document.getElementById("be-envoi"), b = document.getElementById("be-envoyer"); if (!z || !b) return;
    b.disabled = lisant(c); const change = E.envoye && E.noteEnvoyee !== E.note;
    if (lisant(c)) z.textContent = "L'IA lit ta conclusion, un instant…";
    else if (apercu()) z.textContent = "Aperçu professeur : rien n'est envoyé.";
    else if (E.envoye && enAttente(c.B, E.n)) z.innerHTML = "<b>En attente d'envoi</b> : ta note partira dès que la connexion revient.";
    else if (E.envoye && !change) { z.innerHTML = `Note reçue par ton professeur : <b>${n20(E.noteEnvoyee)} / 20</b>.`; b.textContent = "Renvoyer ma note"; b.classList.add("sec"); }
    else if (!session()) z.innerHTML = `<a href="${RACINE}index.html#/connexion/TSI">Connecte-toi</a> pour envoyer ta note.`;
    else z.textContent = change ? "Ta note a changé : renvoie-la." : "Pas encore envoyée à ton professeur.";
    b.hidden = !session() && !apercu();
  }
  async function envoyer(c, apres) {
    const { E, B } = c; if (!session() || lisant(c)) return; const n = Math.round(note(c) * 4) / 4;
    const details = c.etapes.map((e, i) => { const r = noteEtape(c, e); return { q: `${i + 1} · ${e.titre}`, rep: !faisable(c, e) ? "étape non faite" : e.liste.filter((ch) => ch.pts).map((ch) => (ch.k === "texte" ? `« ${String(c.rep(ch.id) || "rien").trim().slice(0, 420)} »` : `${ch.texte(c)}${fraction(c, ch) >= 1 ? " ✓" : fraction(c, ch) > 0 ? " ½" : " ✗"}`)).join(" · ").slice(0, 700), attendu: e.comp, pts: Math.round(r.p * 100) / 100, bareme: r.max, erreurs: r.p < r.max - 1e-9 ? 1 : 0, notion: (B.fiches[e.id] || [])[0] }; });
    const b = document.getElementById("be-envoyer"); if (b) { b.disabled = true; b.textContent = "Envoi…"; }
    try {
      await SIP.ecrire("enregistrer", { module: B.module, titre: `Banc d'essai · ${B.titre} · essai n° ${E.n} ${E.mode === "examen" ? "(épreuve blanche)" : "(entraînement)"}`, type: "externe", score: n, score_max: 20, duree_s: Math.round((E.fin - E.debut) / 1000), details });
      E.envoye = 1; E.noteEnvoyee = n; c.garder(); if (b) b.textContent = "Envoyer ma note"; apres();
    } catch (e) { apres(); const z = document.getElementById("be-envoi"); if (z) z.textContent = e.message === "SESSION_EXPIREE" ? "Ta connexion a expiré : reconnecte-toi, puis renvoie ta note." : "Envoi impossible : " + e.message; if (b) { b.disabled = false; b.textContent = "Envoyer ma note"; } }
  }

  /* ---------- le compte rendu imprimé, et la feuille réponse vierge ---------- */
  const cartouche = (titre, d, g) => `<div class="be-cart"><img src="${RACINE}assets/logo-papara.svg" alt="" width="60" height="48"><div><small>Lycée Tuianu Le Gayic · Papara · Sciences de l'ingénieur</small><b>${titre}</b></div><div class="be-cart-d">${d}${g || ""}</div></div>`;
  function compteRendu(c) {
    const { E, B, P } = c, M = B.test.mesures(c), s = session(), v = (id, u) => { const ch = c.etapes.flatMap((e) => e.liste).find((x) => x.id === id); return `<b>${ch.rempli(c) ? esc(c.rep(id)) + " " + u : "—"}</b>`; };
    if (!M.M.length) return `<section class="be-cr"></section>`;
    return `<section class="be-cr" aria-hidden="true">${cartouche("Compte rendu d'essais", `<span>Nom : <b>${s && !apercu() ? esc(s.nom) : "……………………………"}</b></span><span>Date : <b>${new Date(E.debut).toLocaleDateString("fr-FR", { timeZone: "Pacific/Tahiti" })}</b></span>`, `<span>Note : <b>${n20(note(c))} / 20</b></span>`)}
      <h2>${B.titre}</h2><h3>1. Performances attendues</h3>${B.exigences(P)}
      <div class="be-cr-2"><div><h3>2. Mesures</h3>${B.tableau(c, false)}<p>Montage : ampèremètre en série, voltmètre aux bornes du treuil. Durée mesurée entre deux repères distants de ${dec(B.test.AB, 2)} m.</p></div>
        <div><h3>3. Calculs</h3><p>Durée moyenne : ${v("t", "s")} · vitesse : ${v("v", "m/s")}<br>Durée pour ${dec(P.H, 2)} m : ${v("T", "s")}<br>Puissance utile : ${v("Pu", "W")} · absorbée : ${v("Pa", "W")}<br>Rendement : ${v("eta", "%")}</p><div class="be-cr-g">${B.courbe(c)}</div></div></div>
      <h3>4. Attendu, mesuré, simulé</h3>${B.comparer(c, { m: P.M, H: P.H, U: 12, ep: 1 })}
      <h3>5. Conclusion</h3><p class="be-cr-t">${esc(c.rep("concl") || "").replace(/\n/g, "<br>") || "…"}</p></section>`;
  }
  const lignes = (n) => `<div class="be-lig">${"<i></i>".repeat(n)}</div>`;
  const millimetre = (l, h) => { let t = ""; for (let x = 0; x <= l; x += 5) t += `M${x} 0V${h}`; for (let y = 0; y <= h; y += 5) t += `M0 ${y}H${l}`; return `<svg class="be-mm" viewBox="-.3 -.3 ${l + 0.6} ${h + 0.6}" aria-hidden="true"><path d="${t}"/></svg>`; };
  function vueFeuille() {
    clearInterval(minuteur);
    const table = (tete, n) => `<table class="be-tab vierge"><thead><tr>${tete.map((x) => `<th>${x}</th>`).join("")}</tr></thead><tbody>${`<tr>${"<td></td>".repeat(tete.length)}</tr>`.repeat(n)}</tbody></table>`;
    $app.innerHTML = `${fil()}<h1>Une feuille réponse pour un vrai système</h1><p class="chapeau be-ecran">Les mêmes étapes que sur le banc, à remplir à la main devant n'importe quel système du laboratoire. Une feuille recto verso.</p><p class="rang be-ecran"><button class="btn" type="button" onclick="window.print()">Imprimer la feuille</button></p>
      <section class="be-feuille"><div class="be-page">${cartouche("Feuille réponse : valider une performance", "<span>Nom : ……………………………</span><span>Date : …………………</span>")}
      <h3>1. Ce qu'il faut valider</h3><p>Le système, et la performance attendue par le cahier des charges :</p>${lignes(2)}
      <h3>2. Ce que je prévois</h3><p>Le calcul d'un ordre de grandeur, l'appareil et le calibre choisis :</p>${lignes(4)}
      <h3>3. Mon protocole</h3><div class="be-cr-2"><div class="be-cadre"><span>Schéma du montage</span></div><div><p>Les étapes, dans l'ordre (la sécurité d'abord) :</p>${lignes(7)}</div></div>
      <h3>4. Mes mesures</h3>${table(["Grandeur, unité", "Essai 1", "Essai 2", "Essai 3", "Essai 4", "Essai 5", "Moyenne", "Dispersion"], 5)}</div>
      <div class="be-page"><h3>5. Mes calculs</h3>${lignes(4)}
      <h3>6. Ma courbe</h3><p>Le nom des axes, les unités, l'échelle :</p>${millimetre(180, 60)}
      <h3>7. Attendu, mesuré, simulé</h3>${table(["Performance", "Attendue", "Mesurée", "Simulée", "Écart mesure / simulation"], 2)}<p>L'écart dépasse-t-il la dispersion des essais ? D'où vient-il ?</p>${lignes(3)}
      <h3>8. Ma conclusion</h3><p>Chaque performance : la mesure, l'attendu, ma décision. Puis une amélioration.</p>${lignes(6)}</div></section>`;
    window.scrollTo(0, 0);
  }

  /* ---------- le banc seul, pour montrer au tableau ---------- */
  function vueLibre(B) {
    clearInterval(minuteur); const P = B.tirer(20261222);
    $app.innerHTML = `${fil()}<h1>${B.titre}</h1><p class="chapeau">Le banc seul, sans question : change la charge, lance la montée, regarde la tension et le courant.</p><div class="carte be-etape large"><div class="be-poste seul"><div class="be-place"></div></div></div>`;
    B.banc($app.querySelector(".be-place"), P, { surEssai: (e) => `${dec(e.t, 2)} s · ${dec(e.U, 2)} V · ${dec(e.I, 2)} A` }); window.scrollTo(0, 0);
  }

  /* ---------- l'accueil ---------- */
  function vueListe() {
    clearInterval(minuteur); const s = session();
    const carte = (B) => {
      const L = dossier(B.id).essais, enc = L.filter((e) => !e.fin).pop(), fin = L.filter((e) => e.fin), best = fin.length ? Math.max(...fin.map((e) => e.note || 0)) : null;
      return `<article class="carte be-carte"><div class="be-carte-i">${B.image()}</div><div class="be-carte-t"><h2 class="be-h2">${B.titre}</h2><p>${B.accroche}</p><p class="discret">${B.notions} · utile pour le ${B.ds}</p>
        ${enc ? `<p class="be-encours"><b>Essai n° ${enc.n} en cours</b> : étape ${enc.loin} sur ${B.etapes.length}. <a class="btn" href="#${B.id}/${enc.n}/${enc.loin}">Reprendre</a></p>` : ""}
        <div class="be-modes"><button type="button" class="btn${enc ? " sec" : ""}" data-neuf="${B.id}" data-mode="libre">M'entraîner</button><span>La correction à chaque étape, sans chronomètre.</span><button type="button" class="btn sec" data-neuf="${B.id}" data-mode="examen">Épreuve blanche</button><span>Une heure, la correction à la fin.</span></div>
        ${best != null ? `<p class="discret">Ta meilleure note : <b>${n20(best)} / 20</b></p>` : ""}<p class="be-liens"><a href="#${B.id}/libre">Essayer le banc sans question</a></p></div></article>
        ${fin.length ? `<details class="carte be-det"><summary><b>Mes essais</b><span>${fin.length}</span></summary><ul class="be-essais">${fin.slice().reverse().map((e) => `<li><a href="#${B.id}/${e.n}/bilan">Essai n° ${e.n}</a><span>${e.mode === "examen" ? "épreuve blanche" : "entraînement"} · ${heure(e.debut)}</span><b>${n20(e.note || 0)} / 20</b></li>`).join("")}</ul></details>` : ""}`;
    };
    $app.innerHTML = `<section class="une be-une"><div class="une-txt"><h1>Banc d'essai</h1><p class="une-quoi">L'épreuve pratique dure une heure et compte pour un quart de ta note de SI. Tu y valides les performances d'un système, par l'expérience et par la simulation. Entraîne-toi ici avant de le faire sur un vrai banc.</p></div><div class="une-img">${SIP.decor.scene("banc").replace("<svg ", `<svg preserveAspectRatio="xMidYMid slice" `)}</div></section>
      ${!s ? `<p class="be-info">Tu n'es pas connecté : tu peux t'entraîner, mais ta note restera sur cet appareil. <a href="${RACINE}index.html#/connexion/TSI">Me connecter</a></p>` : ""}
      ${Object.values(BANCS).map(carte).join("")}
      <h2>Comment ça se passe le jour du bac</h2>
      <div class="be-jour"><div class="carte"><b>Tu tires au sort</b><p>une situation, sur un système du laboratoire, avec son cahier des charges et ses documents.</p></div><div class="carte"><b>Tu mesures et tu simules</b><p>pour comparer trois performances : attendue, mesurée, simulée.</p></div><div class="carte"><b>Tu rends tes feuilles réponses</b><p>L'examinateur note sur 20 la façon dont tu valides, pas seulement le résultat.</p></div></div>
      <p class="discret">Les situations du bac viennent d'une banque nationale, que les lycées reçoivent au plus tard le 31 janvier. Les bancs de cette page sont inventés : ils entraînent à la même démarche. <a href="#feuille">Imprimer une feuille réponse vierge</a> pour un vrai système.</p>`;
    $app.querySelectorAll("[data-neuf]").forEach((b) => (b.onclick = () => { const E = nouvel(b.dataset.neuf, b.dataset.mode); aller(`${b.dataset.neuf}/${E.n}/1`); }));
    window.scrollTo(0, 0);
  }

  /* ---------- les pages ---------- */
  const aller = (h, sans) => { if (sans) { history.replaceState(null, "", "#" + h); afficher(); } else location.hash = h; };
  function afficher() {
    const [id, n, k] = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/"), B = BANCS[id];
    document.body.classList.toggle("be-essai", !!(B && n && n !== "libre"));
    if (id === "feuille") return vueFeuille(); if (!B) return vueListe(); if (n === "libre") return vueLibre(B);
    const E = dossier(id).essais.find((e) => e.n === Number(n)); if (!E) return vueListe();
    if (E.mode === "examen" && !E.fin && Date.now() > finEpreuve(E)) return rendre(contexte(B, E), true);
    return k === "bilan" ? vueBilan(B, E) : vueEtape(B, E, Math.max(1, Math.min(B.etapes.length, Number(k) || E.loin)));
  }
  window.addEventListener("hashchange", afficher);
  window.addEventListener("online", () => { if (SIP.viderFile) SIP.viderFile().catch(() => 0); });
  SIP.BE.moteur = { contexte, note, noteEtape, dossier, nouvel, afficher, garder };
  afficher();
})(window.SIP);
