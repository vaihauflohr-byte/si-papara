/* =====================================================================
   projets-oral.js — trois outils de la page Projets BTS 2 (entrainements/bts-projets.html), chargés à l'ouverture
   de leur onglet, avec contenu/oral-bts2.js et assets/projets-oral.css :
     carnet   : carnet de bord, une entrée par semaine (heures, travail fait, difficulté, suite), résumé pour la revue
     oral     : soutenance blanche chronométrée (U61, U62), questions du jury, essais gardés
     anglais  : vocabulaire et phrases utiles au projet, en cartes, à l'oreille ou à écrire
   Tout est rangé dans l'état du projet (ETAT.carnet, ETAT.oral, ETAT.anglais) : gardé sur l'appareil, puis transmis
   au professeur comme les dossiers (supabase/projets.sql, rien à changer). Aucun enregistrement audio.
   X : contexte donné par la page (voir « outils de l'oral » dans bts-projets.html).
   ===================================================================== */
(function () {
  "use strict";
  const O = () => window.SIP_ORAL;
  const mmss = (s) => { const n = Math.max(0, Math.round(s)); return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"); };
  const duree = (s) => { const n = Math.round(s), m = Math.floor(n / 60), r = n % 60; return m ? `${m} min${r ? " " + String(r).padStart(2, "0") : ""}` : `${r} s`; };
  const jour = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
  const nb = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
  const s_ = (n) => (n > 1 ? "s" : "");
  const melange = (L) => { const A = L.slice(); for (let i = A.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [A[i], A[j]] = [A[j], A[i]]; } return A; };
  const lecture = (X, quoi) => (X.mien ? "" : `<div class="carte info no-print">${quoi} ${X.connecte ? "Ouvre ton projet pour garder ton travail." : "Connecte-toi et ouvre ton projet pour garder ton travail."}</div>`);

  /* =============================================================== CARNET DE BORD */
  const CHAMPS = [["fait", "Ce que j'ai fait", 3, "Un verbe, un objet, un résultat avec son unité."], ["diff", "Une difficulté, et comment je l'ai réglée", 2, "C'est ce que le jury demande le plus souvent."], ["suite", "La suite", 2, "Ce que tu fais la semaine prochaine."]];
  const PHASES = { prelim: "Étude préliminaire", u61: "Conception (U61)", u62: "Réalisation (U62)" };
  let ouvert = null;   // id de l'entrée en cours d'écriture
  function carnetEtat(X) { const E = X.etat(); if (!E.carnet || !Array.isArray(E.carnet.l)) E.carnet = { l: [] }; return E.carnet.l; }
  function carnet(c, X) {
    const esc = X.esc, L = X.mien ? carnetEtat(X) : [], W = X.semaines(), cur = X.lundi(X.auj());
    const phaseDe = (d) => { const f = X.ajJ(d, 4), p = X.per.find((x) => x.debut <= f && x.fin >= d); if (p && PHASES[p.id]) return p.id; const u2 = X.per.find((x) => x.id === "u62"), u1 = X.per.find((x) => x.id === "u61"); return u2 && d >= X.lundi(u2.debut) ? "u62" : u1 && d >= X.lundi(u1.debut) ? "u61" : "prelim"; };
    const sem = (d) => "Semaine du " + jour(d);
    const tri = L.slice().sort((a, b) => b.d.localeCompare(a.d)), H = { prelim: 0, u61: 0, u62: 0 }; L.forEach((e) => (H[e.u] = (H[e.u] || 0) + (Number(e.h) || 0)));
    const premier = L.reduce((m, e) => (!m || e.d < m ? e.d : m), "");   // on ne réclame rien avant la première semaine notée
    const manque = premier ? W.filter((w) => !w.vac && w.d > premier && w.d <= cur && !L.some((e) => e.d === w.d)).slice(-4) : [];
    const tuile = (t, v, sous, pc) => `<div class="carte cn-tuile"><span class="discret">${t}</span><b>${v}</b>${pc == null ? "" : `<div class="barre"><i class="p" style="width:${Math.min(100, pc)}%"></i></div>`}<span class="discret">${sous}</span></div>`;
    const deb = O().debuts, ex = O().exemple;
    const choixSem = (d) => { const S = W.filter((w) => !w.vac).map((w) => w.d); if (!S.includes(d)) S.push(d); return S.sort().map((x) => `<option value="${x}" ${x === d ? "selected" : ""}>${jour(x)}${x === cur ? " (cette semaine)" : ""}</option>`).join(""); };
    const crit = (e) => { const G = e.u === "u62" ? X.P.grilles.u62 : X.P.grilles.u61; return G.competences.map((k) => `<div class="cn-comp"><b>${k.id}</b> <span class="discret">${esc(k.lib)}</span><div class="liste-crit">${k.criteres.map((x) => `<button type="button" class="chip crit ${(e.c || []).includes(x.id) ? "accent" : ""}" data-crit="${x.id}" title="${esc(x.txt)}" aria-pressed="${(e.c || []).includes(x.id)}">${x.id}</button>`).join("")}</div></div>`).join(""); };
    const form = (e) => `<section class="carte cn-form" data-e="${e.id}">
      <div class="rang cn-tete"><label class="court">Semaine <select data-k="d">${choixSem(e.d)}</select></label>
        <label class="court">Heures <input type="number" data-k="h" min="0" max="40" step="0.5" inputmode="decimal" value="${e.h || ""}" placeholder="4"></label>
        <span class="seg" role="group" aria-label="Phase du projet">${Object.entries(PHASES).map(([k, t]) => `<button type="button" data-u="${k}" class="${e.u === k ? "on" : ""}" aria-pressed="${e.u === k}">${t}</button>`).join("")}</span></div>
      ${CHAMPS.map(([k, t, r, aide], i) => `<label class="court" for="cn-${k}"><b>${t}</b> ${aide}</label>
        ${i === 0 ? `<div class="cn-debuts">${(deb[e.u] || deb.u61).map((x) => `<button type="button" class="chip" data-debut="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}
        <textarea id="cn-${k}" data-k="${k}" rows="${r}" maxlength="1500">${esc(e[k] || "")}</textarea>`).join("")}
      <details class="cn-crit" ${(e.c || []).length ? "open" : ""}><summary>Ce que cela prouve sur la grille <span class="discret">(facultatif)</span></summary>${crit(e)}</details>
      <div class="rang"><button type="button" class="btn plein" data-act="fini">C'est noté</button><button type="button" class="btn lien" data-act="suppr">Supprimer cette entrée</button></div></section>`;
    const fiche = (e) => `<article class="carte cn-e"><div class="rang cn-et"><h3>${sem(e.d)}</h3><span class="chip accent">${PHASES[e.u] || ""}</span>${e.h ? `<span class="chip">${nb(e.h)} h</span>` : ""}${X.mien ? `<button type="button" class="btn petit no-print" data-ouvre="${e.id}">Modifier</button>` : ""}</div>
      ${CHAMPS.map(([k, t]) => (e[k] && e[k].trim() ? `<p><b class="cn-l">${t}</b><br>${esc(e[k]).replace(/\n/g, "<br>")}</p>` : "")).join("") || `<p class="discret">Entrée vide.</p>`}
      ${(e.c || []).length ? `<div class="liste-crit">${e.c.map((k) => `<span class="chip crit" title="${esc(X.critere(k))}">${k}</span>`).join("")}</div>` : ""}</article>`;
    const en = ouvert && L.find((e) => e.id === ouvert);
    c.innerHTML = `${lecture(X, "Le carnet de bord se remplit chaque semaine, en cinq minutes.")}
      <div class="ob-tete"><div><h2>Carnet de bord</h2><p>Cinq minutes à la fin de chaque séance. Tu notes ce que tu as fait, ce qui a coincé et la suite. À la revue, tout est déjà écrit.</p></div>
        <div class="rang no-print">${X.mien && !en ? `<button type="button" class="btn plein" data-act="nouveau">${L.some((e) => e.d === cur) ? "Compléter cette semaine" : "Noter ma semaine"}</button>` : ""}${L.length ? `<button type="button" class="btn" data-act="resume">Résumé pour la revue</button><button type="button" class="btn" data-act="print">Imprimer</button>` : ""}</div></div>
      ${en ? form(en) : ""}
      ${L.length ? `<div class="cn-tuiles">${tuile("Conception (U61)", nb(H.u61) + " h", "sur 60 h", (100 * H.u61) / 60)}${tuile("Réalisation (U62)", nb(H.u62) + " h", "sur 60 h", (100 * H.u62) / 60)}${tuile("Semaines notées", String(L.length), H.prelim ? `dont ${nb(H.prelim)} h d'étude préliminaire` : "une entrée par semaine")}</div>` : ""}
      ${manque.length ? `<p class="no-print cn-manque">Pas encore notée${s_(manque.length)} : ${manque.map((w) => `<button type="button" class="chip warn" data-sem="${w.d}">${jour(w.d)}</button>`).join(" ")}</p>` : ""}
      <div class="cn-liste">${tri.filter((e) => e !== en).map(fiche).join("")}</div>
      ${tri.length < 2 ? `<div class="carte cn-ex"><h3>Une bonne entrée, par exemple</h3>${CHAMPS.map(([k, t]) => `<p><b class="cn-l">${t}</b><br>${esc(ex[k])}</p>`).join("")}</div>` : ""}`;
    if (!X.mien) return;
    const refaire = () => carnet(c, X), ajoute = (d) => { let e = L.find((x) => x.d === d); if (!e) { e = { id: "c" + Date.now().toString(36), d, u: phaseDe(d), h: "", fait: "", diff: "", suite: "", c: [] }; L.push(e); } ouvert = e.id; refaire(); const t = c.querySelector("#cn-fait"); if (t) { c.querySelector(".cn-form").scrollIntoView({ block: "start", behavior: "smooth" }); t.focus({ preventScroll: true }); } };
    c.onclick = (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.sem) return ajoute(b.dataset.sem);
      if (b.dataset.ouvre) { ouvert = b.dataset.ouvre; refaire(); c.querySelector(".cn-form").scrollIntoView({ block: "start", behavior: "smooth" }); return; }
      const a = b.dataset.act, e = L.find((x) => x.id === ouvert);
      if (a === "nouveau") return ajoute(cur);
      if (a === "print") return window.print();
      if (a === "resume") return resume(c, X, tri);
      if (!e) return;
      if (b.dataset.u) { e.u = b.dataset.u; X.modif(refaire); return; }
      if (b.dataset.debut) { const t = c.querySelector("#cn-fait"), v = b.dataset.debut.replace("…", " "); t.value = (t.value.trim() ? t.value.replace(/\s*$/, "\n") : "") + v; e.fait = t.value; X.modif(); t.focus(); t.setSelectionRange(t.value.length, t.value.length); return; }
      if (b.dataset.crit) { e.c = e.c || []; const k = b.dataset.crit, i = e.c.indexOf(k); if (i >= 0) e.c.splice(i, 1); else e.c.push(k); b.classList.toggle("accent", i < 0); b.setAttribute("aria-pressed", i < 0); X.modif(); return; }
      if (a === "fini") { if (![e.fait, e.diff, e.suite].some((t) => t && t.trim()) && !e.h) L.splice(L.indexOf(e), 1); ouvert = null; X.modif(refaire); X.toast("Noté dans ton carnet."); }
      if (a === "suppr") { if (!confirm("Supprimer cette entrée du carnet ?")) return; L.splice(L.indexOf(e), 1); ouvert = null; X.modif(refaire); }
    };
    c.oninput = (ev) => { const el = ev.target, e = L.find((x) => x.id === ouvert); if (!e || !el.dataset.k || el.tagName === "SELECT") return; e[el.dataset.k] = el.dataset.k === "h" ? Math.max(0, Math.min(40, Number(el.value) || 0)) || "" : el.value.slice(0, 1500); X.modif(); };
    c.onchange = (ev) => { const el = ev.target, e = L.find((x) => x.id === ouvert); if (!e || el.dataset.k !== "d") return; if (L.some((x) => x !== e && x.d === el.value)) { X.toast("Cette semaine a déjà son entrée."); el.value = e.d; return; } e.d = el.value; e.u = phaseDe(e.d); X.modif(refaire); };
  }
  function resume(c, X, tri) {
    const J = X.jalons.filter((j) => j.date <= X.auj()).pop(), depuis = J ? X.lundi(J.date) : "0", L = tri.filter((e) => e.d >= depuis).reverse(), A = L.length ? L : tri.slice().reverse();
    const bloc = (t, k) => { const x = A.filter((e) => e[k] && e[k].trim()); return x.length ? `${t}\n${x.map((e) => `- semaine du ${jour(e.d)}${k === "fait" && e.h ? ` (${nb(e.h)} h)` : ""} : ${e[k].trim().replace(/\s*\n\s*/g, " ")}`).join("\n")}` : ""; };
    const der = A.slice().reverse().find((e) => e.suite && e.suite.trim());
    const txt = [`${X.titre}`, L.length && J ? `Avancement depuis la revue ${J.id} (${J.titre})` : "Avancement depuis le début", "", bloc("Travail réalisé", "fait"), "", bloc("Difficultés et solutions", "diff"), "", der ? "Suite prévue\n- " + der.suite.trim().replace(/\s*\n\s*/g, " ") : ""].join("\n").replace(/\n{3,}/g, "\n\n").trim();
    c.innerHTML = `<div class="ob-tete"><div><h2>Résumé pour la revue</h2><p>Le texte reprend ton carnet. Copie-le dans ton compte rendu ou ton diaporama, puis raccourcis.</p></div><div class="rang no-print"><button type="button" class="btn plein" data-act="copie">Copier le texte</button><button type="button" class="btn" data-act="retour">Retour au carnet</button></div></div><textarea class="cn-resume" rows="${Math.min(26, txt.split("\n").length + 6)}" aria-label="Résumé">${X.esc(txt)}</textarea>`;
    c.oninput = c.onchange = null;
    c.onclick = async (ev) => { const b = ev.target.closest("[data-act]"); if (!b) return; if (b.dataset.act === "retour") return carnet(c, X); const t = c.querySelector("textarea"); try { await navigator.clipboard.writeText(t.value); X.toast("Texte copié."); } catch (e) { t.select(); X.toast("Texte sélectionné : copie-le avec Ctrl + C."); } };
  }

  /* =============================================================== SOUTENANCE BLANCHE */
  let U = null, CH = null;   // unité affichée ; chronomètre en cours
  function oralEtat(X) { const E = X.etat(); E.oral = Object.assign({ plan: {}, essais: [], q: {} }, E.oral || {}); return E.oral; }
  const minutes = (R, u) => { const D = O().plans[u].parties.map((p) => p.m), P = R.plan[u]; return Array.isArray(P) && P.length === D.length ? P : D; };
  function stopChrono() { if (!CH) return; clearInterval(CH.int); try { if (CH.verrou) CH.verrou.release(); } catch (e) {} CH = null; }
  async function garderAllume() { try { if (CH && navigator.wakeLock) CH.verrou = await navigator.wakeLock.request("screen"); } catch (e) {} }
  const vibre = (m) => { try { if (navigator.vibrate) navigator.vibrate(m); } catch (e) {} };
  function banque(X, u) {
    const Q = O().questions.filter((q) => q.u === u && (!q.s || q.s.some((t) => X.domaines.includes(t))));
    (X.exigences || []).forEach((e) => Q.push({ id: "x" + u + e.id, u, c: u === "u61" ? "C9.1" : "C4.1", perso: true, q: u === "u61" ? `Ton exigence « ${e.titre} » : comment ta solution la respecte-t-elle ?` : `« ${e.titre} » : prouve-moi que c'est respecté.`,
      r: ["Ce qui était demandé : " + e.niveau, u === "u61" ? "Le calcul, la simulation ou la documentation qui le montre, avec la valeur" : "La valeur mesurée, l'appareil et la date de l'essai", "Le document de ton dossier où on le lit"] }));
    return Q;
  }
  function oral(c, X) {
    stopChrono();
    const esc = X.esc, R = oralEtat(X), mu = X.lundi(X.auj()), u62 = X.per.find((x) => x.id === "u62"); if (!U) U = u62 && mu >= X.lundi(u62.debut) ? "u62" : "u61";
    const D = O().plans[U], M = minutes(R, U), tot = M.reduce((a, b) => a + b, 0), Q = banque(X, U), su = Q.filter((q) => R.q[q.id] === 2).length, rev = Q.filter((q) => R.q[q.id] === 1).length;
    const ess = R.essais.filter((x) => x.u === U).slice(-6).reverse(), G = X.P.grilles[U];
    c.innerHTML = `${lecture(X, "La soutenance blanche marche même sans projet.")}
      <div class="ob-tete"><div><h2>Soutenance blanche</h2><p>${esc(D.chapo)}</p></div><span class="seg" role="group" aria-label="Épreuve">${[["u61", "U61 · conception"], ["u62", "U62 · réception client"]].map(([k, t]) => `<button type="button" data-unite="${k}" class="${U === k ? "on" : ""}" aria-pressed="${U === k}">${t}</button>`).join("")}</span></div>
      <div class="so-deux"><section class="carte so-lance"><h3>${esc(D.titre)}</h3><p>Debout, à voix haute, avec ton diaporama${U === "u62" ? " ou devant l'armoire" : ""}. Le chronomètre te guide partie par partie. À deux, c'est mieux : l'autre joue le jury et tient le téléphone.</p>
          <div class="rang"><button type="button" class="btn plein" data-act="lancer">Lancer le chronomètre</button><button type="button" class="btn" data-act="jury">20 minutes de questions</button></div></section>
        <section class="carte so-bq"><h3>Questions du jury</h3><div class="barre"><i class="v" style="width:${(100 * su) / Q.length}%"></i><i class="c" style="width:${(100 * rev) / Q.length}%"></i></div><p class="discret">${su || rev ? `Tu sais répondre à ${su} question${s_(su)} sur ${Q.length}${rev ? `, ${rev} à revoir` : ""}.` : `${Q.length} questions, à préparer à voix haute.`}</p><div class="rang"><button type="button" class="btn" data-act="cinq">Cinq questions au hasard</button><button type="button" class="btn lien" data-act="toutes">Toutes les lire</button></div></section></div>
      <h3>Mon plan, minute par minute <span class="discret">une proposition : change les durées selon ton projet</span></h3>
      <ol class="so-plan">${D.parties.map((p, i) => `<li><div class="so-pt"><b>${esc(p.t)}</b><span class="so-min">${X.mien ? `<button type="button" data-m="${i}" data-s="-1" aria-label="Une minute de moins pour : ${esc(p.t)}" ${M[i] <= 1 ? "disabled" : ""}>−</button>` : ""}<span>${M[i]} min</span>${X.mien ? `<button type="button" data-m="${i}" data-s="1" aria-label="Une minute de plus pour : ${esc(p.t)}">+</button>` : ""}</span></div><ul>${p.dire.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></li>`).join("")}</ol>
      <p class="so-total ${tot > D.duree ? "trop" : ""}">Total : <b>${tot} min</b> ${tot > D.duree ? `sur ${D.duree} au plus. Retire ${tot - D.duree} min.` : tot < D.duree ? `sur ${D.duree} au plus.` : ": pile dans le temps."}</p>
      ${ess.length ? `<h3>Mes essais</h3><div class="so-essais">${ess.map((x) => `<button type="button" class="carte" data-essai="${R.essais.indexOf(x)}"><b>${duree(x.tot)}</b><span class="discret">${jour(x.le.slice(0, 10))}</span>${bandes(x, D, X)}</button>`).join("")}</div>` : ""}
      <details class="carte"><summary><b>Ce que la commission évalue ce jour-là</b></summary><ul>${G.competences.map((k) => { const L = k.criteres.filter((x) => (x.par || k.evalue).includes("commission") && x.par !== "équipe enseignante"); return L.length && /commission/.test(k.evalue) ? `<li><b>${k.id}</b> ${esc(k.lib)} (${k.poids} %)<ul>${L.map((x) => `<li>${esc(x.txt)}</li>`).join("")}</ul></li>` : ""; }).join("")}</ul></details>`;
    c.oninput = c.onchange = null;
    c.onclick = (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.unite) { U = b.dataset.unite; return oral(c, X); }
      if (b.dataset.m) { const P = M.slice(); P[+b.dataset.m] = Math.max(1, P[+b.dataset.m] + +b.dataset.s); R.plan[U] = P; X.modif(() => { const y = scrollY; oral(c, X); scrollTo(0, y); }); return; }
      if (b.dataset.essai) return bilan(c, X, R.essais[+b.dataset.essai]);
      const a = b.dataset.act;
      if (a === "lancer") return expose(c, X); if (a === "jury") return jury(c, X, 10, true); if (a === "cinq") return jury(c, X, 5, false); if (a === "toutes") return toutes(c, X);
    };
  }
  const bandes = (x, D) => `<span class="so-b" aria-hidden="true">${x.parts.map((s, i) => `<i style="flex:${Math.max(1, s)}" class="${s > x.prevu[i] * 60 + 20 ? "trop" : ""}"></i>`).join("")}</span>`;
  function expose(c, X) {
    stopChrono();
    const D = O().plans[U], R = oralEtat(X), M = minutes(R, U).slice(), esc = X.esc; let i = 0;
    c.innerHTML = `<section class="so-ecran" aria-live="off"><div class="so-haut"><span class="so-num"></span><span class="rang"><button type="button" class="btn petit" data-act="pause">Pause</button><button type="button" class="btn petit" data-act="fin">Terminer</button></span></div>
      <h2 class="so-titre" tabindex="-1"></h2><ul class="so-dire"></ul><div class="so-horloge"><b class="so-gros"></b><span class="so-leg"></span></div>
      <div class="so-frise">${M.map((m) => `<span style="flex:${m}"><i></i></span>`).join("")}</div><p class="so-tot"></p><button type="button" class="btn plein so-suite" data-act="suite"></button></section>`;
    CH = { deb: performance.now(), pause: 0, cumul: 0, parts: M.map(() => 0), alerte: {} }; garderAllume();
    const $ = (q) => c.querySelector(q), tps = () => CH.cumul + (CH.pause ? 0 : performance.now() - CH.deb) / 1000;
    const debutPartie = () => CH.parts.slice(0, i).reduce((a, b) => a + b, 0);
    const poser = () => { $(".so-num").textContent = `Partie ${i + 1} sur ${M.length}`; $(".so-titre").textContent = D.parties[i].t; $(".so-dire").innerHTML = D.parties[i].dire.map((x) => `<li>${esc(x)}</li>`).join(""); $(".so-suite").textContent = i < M.length - 1 ? "Partie suivante : " + D.parties[i + 1].t : "J'ai fini"; tic(); };
    const tic = () => {
      if (!CH || !document.body.contains(c) || !$(".so-ecran")) { stopChrono(); return; }
      const t = tps(), ici = t - debutPartie(), reste = M[i] * 60 - ici, g = $(".so-gros"); CH.parts[i] = ici;
      g.textContent = reste >= 0 ? mmss(reste) : "+" + mmss(-reste); g.classList.toggle("trop", reste < 0); $(".so-leg").textContent = reste >= 0 ? "restent pour cette partie" : "de trop sur cette partie";
      $(".so-tot").innerHTML = `Depuis le début : <b>${mmss(t)}</b> sur ${mmss(D.duree * 60)}`; $(".so-tot").classList.toggle("trop", t > D.duree * 60);
      c.querySelectorAll(".so-frise span").forEach((s, k) => { const f = k < i ? 1 : k > i ? 0 : Math.min(1, ici / (M[i] * 60)); s.firstChild.style.width = 100 * f + "%"; s.classList.toggle("trop", CH.parts[k] > M[k] * 60 + 5); });
      const al = (k, cond, m) => { if (cond && !CH.alerte[k]) { CH.alerte[k] = 1; vibre(m); } }; al("p" + i, reste < 0, 200); al("fin2", t > (D.duree - 2) * 60, [120, 80, 120]); al("fin", t > D.duree * 60, [400, 120, 400]);
    };
    const finir = () => { const t = tps(); CH.parts[i] = t - debutPartie(); const x = { u: U, le: new Date().toISOString(), tot: Math.round(t), parts: CH.parts.map((s) => Math.round(s)), prevu: M }; stopChrono(); if (t < 20) { X.toast("Essai trop court, il n'est pas gardé."); return oral(c, X); } R.essais.push(x); if (R.essais.length > 12) R.essais = R.essais.slice(-12); X.etat().oral = R; if (X.mien) X.modif(); bilan(c, X, x); };
    c.onclick = (ev) => { const b = ev.target.closest("[data-act]"); if (!b || !CH) return; const a = b.dataset.act;
      if (a === "suite") { CH.parts[i] = tps() - debutPartie(); if (i === M.length - 1) return finir(); i++; poser(); $(".so-titre").focus({ preventScroll: true }); }
      if (a === "pause") { if (CH.pause) { CH.deb = performance.now(); CH.pause = 0; b.textContent = "Pause"; } else { CH.cumul = tps(); CH.pause = 1; b.textContent = "Reprendre"; } $(".so-ecran").classList.toggle("en-pause", !!CH.pause); }
      if (a === "fin") finir(); };
    poser(); CH.int = setInterval(tic, 250); c.scrollIntoView({ block: "start" });
  }
  function bilan(c, X, x) {
    const D = O().plans[x.u], max = Math.max(...x.parts, ...x.prevu.map((m) => m * 60)), ecart = (i) => x.parts[i] - x.prevu[i] * 60, T = D.duree * 60;
    const dit = x.tot > T ? `Trop long de ${duree(x.tot - T)} : le jour J, la commission t'arrête à ${D.duree} minutes.` : x.tot < T * 0.7 ? `Il te restait ${duree(T - x.tot)} : tu peux montrer plus de choses (un calcul, un schéma, un essai).` : "Tu es dans le temps.";
    const pire = x.parts.map((s, i) => [ecart(i), i]).sort((a, b) => b[0] - a[0])[0];
    c.innerHTML = `<div class="ob-tete"><div><h2>Tu as parlé ${duree(x.tot)}</h2><p>${dit}${pire && pire[0] > 45 ? ` La partie la plus longue par rapport à ton plan : « ${X.esc(D.parties[pire[1]].t)} ».` : ""}</p></div><div class="rang no-print"><button type="button" class="btn plein" data-act="jury">Passer aux questions</button><button type="button" class="btn" data-act="lancer">Refaire l'exposé</button><button type="button" class="btn lien" data-act="retour">Retour</button></div></div>
      <div class="carte so-res">${D.parties.map((p, i) => `<div class="so-r"><b>${X.esc(p.t)}</b><div class="so-rb"><i class="prevu" style="width:${(100 * x.prevu[i] * 60) / max}%"></i><i class="fait ${ecart(i) > 20 ? "trop" : ""}" style="width:${(100 * x.parts[i]) / max}%"></i></div><span>${duree(x.parts[i])}<br><span class="discret">prévu ${x.prevu[i]} min</span></span></div>`).join("")}</div>`;
    c.onclick = (ev) => { const b = ev.target.closest("[data-act]"); if (!b) return; U = x.u; if (b.dataset.act === "jury") return jury(c, X, 10, true); if (b.dataset.act === "lancer") return expose(c, X); oral(c, X); };
    c.scrollIntoView({ block: "start" });
  }
  function jury(c, X, n, chrono) {
    stopChrono(); const R = oralEtat(X), Q = banque(X, U), poids = (q) => (R.q[q.id] === 1 ? 0 : R.q[q.id] ? 2 : 1), mix = melange(Q).sort((a, b) => poids(a) - poids(b)), pris = [];
    // d'abord ce qui est à revoir, puis le jamais vu ; pas plus de trois questions sur la même compétence
    mix.forEach((q) => { const k = q.c.split(".")[0]; if (pris.length < n && pris.filter((x) => x.c.split(".")[0] === k).length < Math.ceil(n / 2)) pris.push(q); });
    const L = melange(pris); let i = 0, vu = false; const note = { ok: 0, rev: 0 }, D = O().plans[U];
    if (chrono) { CH = { deb: performance.now(), alerte: {} }; garderAllume(); CH.int = setInterval(() => { const h = c.querySelector(".jq-t"); if (!CH || !h || !document.body.contains(h)) { stopChrono(); return; } const t = (performance.now() - CH.deb) / 1000, r = D.entretien * 60 - t; h.textContent = r >= 0 ? mmss(r) : "Temps écoulé"; h.classList.toggle("trop", r < 0); if (r < 0 && !CH.alerte.f) { CH.alerte.f = 1; vibre([400, 120, 400]); } }, 250); }
    const poser = () => { const q = L[i];
      if (!q) { stopChrono(); c.innerHTML = `<div class="ob-tete"><div><h2>${note.ok} réponse${s_(note.ok)} sûre${s_(note.ok)} sur ${L.length}</h2><p>${note.rev ? `${note.rev} question${s_(note.rev)} à revoir : ${note.rev > 1 ? "elles reviendront" : "elle reviendra"} en premier la prochaine fois.` : "Rien à revoir cette fois-ci."}</p></div><div class="rang no-print"><button type="button" class="btn plein" data-act="encore">Cinq autres questions</button><button type="button" class="btn" data-act="retour">Retour</button></div></div>`; return; }
      c.innerHTML = `<section class="so-ecran jq"><div class="so-haut"><span class="so-num">Question ${i + 1} sur ${L.length}</span><span class="rang">${chrono ? `<b class="jq-t" aria-label="Temps restant"></b>` : ""}<button type="button" class="btn petit" data-act="retour">Arrêter</button></span></div>
        <p class="jq-q">${X.esc(q.q)}</p><p class="discret jq-c">${q.perso ? "Question sur ton cahier des charges · " : ""}<span class="mono">${q.c}</span> ${X.esc(X.critere(q.c))}</p>
        ${vu ? `<div class="jq-r"><b>Le jury veut entendre</b><ul>${q.r.map((x) => `<li>${X.esc(x)}</li>`).join("")}</ul></div><div class="rang"><button type="button" class="btn plein" data-act="ok">Je l'ai dit</button><button type="button" class="btn" data-act="rev">À revoir</button></div>` : `<p>Réponds à voix haute, en trois phrases, avec un exemple de ton projet.</p><button type="button" class="btn plein" data-act="voir">J'ai répondu, voir ce qui était attendu</button>`}</section>`; };
    c.onclick = (ev) => { const b = ev.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act;
      if (a === "voir") { vu = true; poser(); } if (a === "ok" || a === "rev") { R.q[L[i].id] = a === "ok" ? 2 : 1; note[a]++; X.etat().oral = R; if (X.mien) X.modif(); vu = false; i++; poser(); } if (a === "encore") return jury(c, X, 5, false); if (a === "retour") { stopChrono(); return oral(c, X); } };
    poser(); c.scrollIntoView({ block: "start" });
  }
  function toutes(c, X) {
    const R = oralEtat(X), Q = banque(X, U), K = [...new Set(Q.map((q) => q.c.split(".")[0]))], nom = (k) => (X.P.grilles[U].competences.find((x) => x.id === k) || {}).lib || "";
    c.innerHTML = `<div class="ob-tete"><div><h2>Questions du jury · ${U.toUpperCase()}</h2><p>Cache la réponse, réponds à voix haute, puis ouvre.</p></div><div class="rang no-print"><button type="button" class="btn" data-act="retour">Retour</button></div></div>
      ${K.map((k) => `<h3>${k} <span class="discret">${X.esc(nom(k))}</span></h3>${Q.filter((q) => q.c.split(".")[0] === k).map((q) => `<details class="doc jq-l ${R.q[q.id] === 2 ? "val" : R.q[q.id] === 1 ? "rep" : ""}"><summary><span class="doc-t">${X.esc(q.q)}</span>${R.q[q.id] === 2 ? `<span class="chip ok">su</span>` : R.q[q.id] === 1 ? `<span class="chip ko">à revoir</span>` : ""}</summary><div class="doc-corps"><ul>${q.r.map((x) => `<li>${X.esc(x)}</li>`).join("")}</ul></div></details>`).join("")}`).join("")}`;
    c.onclick = (ev) => { if (ev.target.closest('[data-act="retour"]')) oral(c, X); };
  }

  /* =============================================================== ANGLAIS */
  const SU = 2;   // une carte réussie deux fois de suite est sue
  let MODE = "cartes", VOIX = null;
  function choisirVoix() { try { const V = speechSynthesis.getVoices(); VOIX = V.find((v) => /^en[-_]GB/i.test(v.lang)) || V.find((v) => /^en/i.test(v.lang)) || null; } catch (e) { VOIX = null; } return VOIX; }
  const parle = () => "speechSynthesis" in window && (VOIX || choisirVoix());
  function dire(t) { if (!parle()) return; speechSynthesis.cancel(); const m = new SpeechSynthesisUtterance(t); m.voice = VOIX; m.lang = VOIX.lang; m.rate = 0.88; speechSynthesis.speak(m); }
  if ("speechSynthesis" in window) { choisirVoix(); try { speechSynthesis.addEventListener("voiceschanged", choisirVoix); } catch (e) {} }
  const norme = (t) => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/^(to|a|an|the) /, "");
  const HP = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>`;
  const img = (id, mini) => { const V = window.SIP && SIP.vignette; return V && V.a(id) ? V[mini ? "ligne" : "tete"](id) : ""; };   // une image par mot (contenu/illus-anglais.js)
  function anglaisEtat(X) { const E = X.etat(); if (!E.anglais || typeof E.anglais !== "object") E.anglais = {}; return E.anglais; }
  function anglais(c, X) {
    const esc = X.esc, A = anglaisEtat(X), V = O().vocab, sus = (t) => t.mots.filter((m) => (A[m[0]] || 0) >= SU).length, tot = V.reduce((s, t) => s + t.mots.length, 0), n = V.reduce((s, t) => s + sus(t), 0);
    const modes = [["cartes", "Cartes"], ...(parle() ? [["ecoute", "À l'oreille"]] : []), ["ecrire", "À écrire"]]; if (!modes.some((m) => m[0] === MODE)) MODE = "cartes";
    c.innerHTML = `${lecture(X, "Les cartes marchent même sans projet.")}
      <div class="ob-tete"><div><h2>L'anglais du projet</h2><p>La communication en anglais compte dans la compétence C4 (U62). Dix cartes par jour suffisent : les mots de l'armoire, puis les phrases à dire au client.</p></div><span class="seg" role="group" aria-label="Façon de travailler">${modes.map(([k, t]) => `<button type="button" data-mode="${k}" class="${MODE === k ? "on" : ""}" aria-pressed="${MODE === k}">${t}</button>`).join("")}</span></div>
      ${X.anglais ? `<div class="carte info"><h3>Dans ton projet</h3><p style="margin:0">${esc(X.anglais)}</p></div>` : ""}
      <div class="an-tout"><div class="barre"><i class="v" style="width:${(100 * n) / tot}%"></i></div><span class="discret">${n} carte${s_(n)} sue${s_(n)} sur ${tot}</span><button type="button" class="btn plein" data-theme="*">Dix cartes, tous thèmes</button></div>
      <div class="an-themes">${V.map((t) => `<button type="button" class="carte an-t" data-theme="${t.k}">${img(t.img)}<b>${esc(t.t)}</b><span class="discret">${t.phrases ? "phrases" : "mots"} · ${sus(t)} sur ${t.mots.length}</span><span class="barre"><i class="v" style="width:${(100 * sus(t)) / t.mots.length}%"></i></span></button>`).join("")}</div>
      <details class="carte"><summary><b>Toute la liste</b> <span class="discret">à lire ou à imprimer</span></summary>${V.map((t) => `<h3>${esc(t.t)}</h3><ul class="an-liste">${t.mots.map((m) => `<li class="${t.phrases ? "phrase" : ""}">${t.phrases ? "" : img("en:" + m[0], true)}<span lang="en">${esc(m[0])}</span>${parle() ? `<button type="button" class="an-hp" data-dire="${esc(m[0])}" aria-label="Écouter">${HP}</button>` : ""}<span>${esc(m[1])}</span></li>`).join("")}</ul>`).join("")}</details>`;
    c.oninput = c.onchange = null;
    c.onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return; if (b.dataset.dire) { ev.preventDefault(); return dire(b.dataset.dire); } if (b.dataset.mode) { MODE = b.dataset.mode; return anglais(c, X); } if (b.dataset.theme) seance(c, X, b.dataset.theme); };
  }
  function seance(c, X, theme) {
    const esc = X.esc, A = anglaisEtat(X), V = O().vocab, T = theme === "*" ? null : V.find((t) => t.k === theme), mode = MODE === "ecrire" && T && T.phrases ? "cartes" : MODE;
    const pool = (T ? [T] : V.filter((t) => mode !== "ecrire" || !t.phrases)).flatMap((t) => t.mots.map((m) => ({ m, t }))), rang = (x) => { const v = A[x.m[0]]; return v === 0 ? 0 : v === 1 ? 1 : v == null ? 2 : 3 + v; };
    const L = melange(pool).sort((a, b) => rang(a) - rang(b)).slice(0, 10); let i = 0, vu = false, choix = null, ok = 0;
    const noter = (x, bon) => { A[x.m[0]] = bon ? Math.min(3, (A[x.m[0]] || 0) + 1) : 0; if (bon) ok++; X.etat().anglais = A; if (X.mien) X.modif(); };
    const suite = () => { i++; vu = false; choix = null; poser(); };
    const poser = () => { const x = L[i];
      if (!x) { c.innerHTML = `<div class="ob-tete"><div><h2>${ok} sur ${L.length}</h2><p>${ok === L.length ? "Tout est juste." : "Les cartes ratées reviennent en premier la prochaine fois."}</p></div><div class="rang no-print"><button type="button" class="btn plein" data-act="encore">Dix autres cartes</button><button type="button" class="btn" data-act="retour">Retour</button></div></div>`; return; }
      const [en, fr] = x.m, tete = `<div class="so-haut"><span class="so-num">${esc(x.t.t)} · ${i + 1} sur ${L.length}</span><button type="button" class="btn petit" data-act="retour">Arrêter</button></div>`, hp = parle() ? `<button type="button" class="an-hp gros" data-act="dire" aria-label="Écouter">${HP}</button>` : "", dessin = img("en:" + en), grand = (t, l) => `<p class="an-mot ${t.length > 34 ? "long" : ""}" ${l ? `lang="${l}"` : ""}>${esc(t)}</p>`;
      if (mode === "cartes") c.innerHTML = `<section class="so-ecran an">${tete}<div class="an-corps ${dessin ? "" : "sans"}">${dessin}<div>${grand(fr)}${vu ? `<div class="an-rep">${grand(en, "en")}${hp}</div><div class="rang an-act"><button type="button" class="btn plein" data-act="oui">Je le savais</button><button type="button" class="btn" data-act="non">À revoir</button></div>` : `<p class="discret">Dis-le en anglais, à voix haute.</p><div class="rang an-act"><button type="button" class="btn plein" data-act="voir">Voir la réponse</button></div>`}</div></div></section>`;
      else if (mode === "ecoute") { if (!choix) choix = melange([fr, ...melange(x.t.mots.filter((m) => m !== x.m)).slice(0, 3).map((m) => m[1])]); c.innerHTML = `<section class="so-ecran an">${tete}<div class="an-rep">${vu ? grand(en, "en") : `<p class="discret">Écoute, puis choisis le sens.</p>`}${hp}</div><div class="an-choix">${choix.map((t) => `<button type="button" class="btn ${dessin ? "an-img" : ""} ${vu ? (t === fr ? "juste" : t === vu ? "faux" : "") : ""}" data-choix="${esc(t)}" ${vu ? "disabled" : ""}>${dessin ? img("en:" + (x.t.mots.find((m) => m[1] === t) || [])[0]) : ""}<span>${esc(t)}</span></button>`).join("")}</div>${vu ? `<div class="rang an-act"><button type="button" class="btn plein" data-act="suite">Continuer</button></div>` : ""}</section>`; if (!vu) dire(en); }
      else c.innerHTML = `<section class="so-ecran an">${tete}<div class="an-corps ${dessin ? "" : "sans"}">${dessin}<div>${grand(fr)}${vu ? `<div class="an-rep">${grand(en, "en")}${hp}</div><p class="${vu.bon ? "an-ok" : "an-ko"}">${vu.bon ? "Juste." : `Tu as écrit « ${esc(vu.t) || "rien"} ».`}${!vu.bon && vu.pres ? " Presque : regarde l'orthographe." : ""}</p><div class="rang an-act"><button type="button" class="btn plein" data-act="suite">Continuer</button></div>` : `<form class="rang an-act"><input type="text" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="En anglais" placeholder="En anglais…"><button class="btn plein">Vérifier</button></form>`}</div></div></section>`;
      const inp = c.querySelector("form input"); if (inp) inp.focus({ preventScroll: true }); const bs = c.querySelector('[data-act="suite"]'); if (bs) bs.focus({ preventScroll: true });
    };
    c.onsubmit = (ev) => { ev.preventDefault(); const x = L[i], t = c.querySelector("form input").value, n = norme(t), J = [x.m[0], ...x.m.slice(2)].map(norme), bon = J.includes(n); vu = { t: t.trim(), bon, pres: !bon && n.length > 3 && J.some((j) => dist(j, n) <= 2) }; noter(x, bon); poser(); if (bon) dire(x.m[0]); };
    c.onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return; const x = L[i], a = b.dataset.act;
      if (b.dataset.choix != null && !vu) { vu = b.dataset.choix; noter(x, vu === x.m[1]); return poser(); }
      if (a === "dire") dire(x.m[0]); if (a === "voir") { vu = true; poser(); dire(x.m[0]); } if (a === "oui" || a === "non") { noter(x, a === "oui"); suite(); } if (a === "suite") suite(); if (a === "encore") return seance(c, X, theme);
      if (a === "retour") { try { speechSynthesis.cancel(); } catch (e) {} c.onsubmit = null; return anglais(c, X); } };
    poser(); c.scrollIntoView({ block: "start" });
  }
  function dist(a, b) { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }

  window.SIP_ORAL_OUTILS = { carnet, oral, anglais, quitter: () => { stopChrono(); ouvert = null; try { speechSynthesis.cancel(); } catch (e) {} } };
})();
