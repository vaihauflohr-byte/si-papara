/* =====================================================================
   SI Papara — BTS, U52 : conduire un chantier (22 décembre 2026)
   Page entrainements/bts-chantier.html ; contenu dans contenu/chantiers-bts2.js ; images dans entrainements/u52/images.js.

   Diriger un chantier (#/chantier/<id>) : l'étudiant place chaque tâche chez quelqu'un, à une heure ; « Vérifier » dit ce qui ne va pas
   (ordre des tâches, habilitations, coupure chez le client, personnes manquantes). Puis la journée se déroule : quatre imprévus, et la
   réception. Note sur 20 : planning 10 (−1 par vérification ratée, 3 si le planning est montré), imprévus 4 × 2, réception 2 × 1.
   Elle part dans le suivi du professeur : module « u52-chantier-<id> », type « externe ».

   Les documents (#/doc/<id>) : à remplir à l'écran, à imprimer ou à ouvrir dans Word. Ils restent dans ce navigateur : on peut y écrire
   le nom d'un camarade, rien ne part sur le serveur.
   ===================================================================== */
(function () {
"use strict";
const X = window.CHANTIERS, app = document.getElementById("app");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d });
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };
const sess = () => { try { return window.SIP && SIP.session && SIP.session.get(); } catch (e) { return null; } };
const CLE = (k) => "u52:" + ((sess() || {}).nom || "local") + ":" + k;
const calme = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ic = (id, c) => U52.ic(id, c);
const COUL_A = { stop: "rouge", vat: "rouge", cable: "rouge", tubecasse: "rouge", terre: "vert", megohm: "vert", ddr: "vert", pluie: "eau", profondeur: "eau", inverseur: "elec" };              // la couleur d'un imprévu
const COUL = { secu: "rouge", prepa: "or", elec: "eau", controle: "vert", propre: "violet" }, TYPES = { secu: "sécurité", prepa: "préparation", elec: "électricité", controle: "contrôle", propre: "rangement" };
const duree = (d) => (d === 1 ? "30 min" : d % 2 ? `${Math.floor(d / 2)} h 30` : `${d / 2} h`);
const heure = (c, s) => { const m = c.h0 + s * 30; return `${Math.floor(m / 60)} h${m % 60 ? " " + m % 60 : ""}`; };
const melange = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* =================================================================== l'accueil */
function accueil(vers) {
  const best = lire(CLE("notes")) || {}, D = lire(CLE("docs")) || {};
  const temps = [["avant", "Préparer", "Le dossier du chantier : 6 à 10 h au CCF"], ["pendant", "Piloter", "Tu diriges l'équipe : 2 à 4 h"], ["apres", "Rendre compte", "La revue devant la commission : 20 min"]];
  app.innerHTML = `<header class="tete"><h1>Conduire un chantier</h1>
      <p>En U52, on ne note pas tes gestes d'électricien : on regarde comment tu prépares le travail, comment tu diriges l'équipe, et comment tu en rends compte.</p></header>
    <h2>Dirige un chantier <span class="discret">planning, quatre imprévus, réception : noté sur 20</span></h2>
    <div class="cas">${X.CAS.map((c) => `<a href="#/chantier/${c.id}">${U52.scene(c.scene)}<span class="t"><b>${esc(c.titre)}</b><span class="niv">${["", "Pour commencer", "Une coupure à tenir", "Le plus serré"][c.niveau]} · ${c.taches.length} tâches, ${c.equipe.length - 1} exécutants</span>
      <p>${esc(c.mission)}</p><span class="bas"><span>${best[c.id] == null ? "Diriger ce chantier" : "Recommencer"}</span>${best[c.id] == null ? "" : `<span class="note">${nf(best[c.id])} / 20</span>`}</span></span></a>`).join("")}</div>
    <h2 id="documents">Tes documents <span class="discret">à remplir, puis à imprimer ou à ouvrir dans Word</span></h2>
    <div class="temps">${temps.map(([q, t, s]) => `<section><h3>${t}</h3><p>${s}</p>${X.DOCS.filter((d) => d.quand === q).map((d) => `<a class="doc-l" href="#/doc/${d.id}">${ic(d.ic, { avant: "bleu", pendant: "elec", apres: "vert" }[q])}<span><b>${esc(d.titre)}</b><span>${D[d.id] ? `<span class="fait" style="display:inline">commencé</span>` : esc(d.court)}</span></span></a>`).join("")}</section>`).join("")}</div>
    <h2>Avant la revue</h2>
    <div class="deux"><div class="bloc">${X.REVUE.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join("")}</div>
      <div class="bloc"><table class="hab"><caption style="text-align:left;font:700 1.3rem/1.2 var(--f-disp);padding:10px 0 4px">Qui a le droit de faire quoi ?</caption><tbody>${X.TITRES.map(([t, q, r]) => `<tr><th scope="row">${esc(t)}</th><td>${esc(q)} <span style="color:var(--ink-3)">(${esc(r)})</span></td></tr>`).join("")}</tbody></table></div></div>`;
  if (vers) { const e = document.getElementById(vers); if (e) { e.style.scrollMarginTop = "90px"; e.scrollIntoView({ block: "start" }); } } else window.scrollTo(0, 0);
}
// les notes déjà obtenues sur un autre appareil : lues dans le compte
async function notesCompte() {
  try {
    const s = sess(); if (!s || s.apercu || !SIP.api || !SIP.api.etat) return;
    const e = await SIP.api.etat(), B = lire(CLE("notes")) || {}; let neuf = false;
    ((e && e.historique) || []).forEach((h) => { const m = /^u52-chantier-(.+)$/.exec(h.module || ""); if (!m) return; const x = Math.round(200 * Number(h.score) / (Number(h.score_max) || 20)) / 10; if (B[m[1]] == null || x > B[m[1]]) { B[m[1]] = x; neuf = true; } });
    if (neuf) { garder(CLE("notes"), B); if (!R && !document.querySelector(".feuille")) accueil(); }
  } catch (e) { /* hors ligne : les notes de ce navigateur suffisent */ }
}

/* =================================================================== diriger un chantier */
let R = null;
const tache = (id) => R.c.taches.find((t) => t.id === id), membre = (id) => R.c.equipe.find((p) => p.id === id);
const nbPers = (t) => (t.n === "tous" ? R.c.equipe.length : t.n || 1), fin = (t) => R.pose[t.id].s + t.d;
const surPause = (s, d) => !!R.c.pause && s < R.c.pause[0] + R.c.pause[1] && s + d > R.c.pause[0];
const occupe = (p, s, d, sauf) => R.c.taches.find((t) => t.id !== sauf && R.pose[t.id] && R.pose[t.id].q.includes(p) && R.pose[t.id].s < s + d && fin(t) > s);

function ouvrirCas(id) {
  const c = X.CAS.find((x) => x.id === id); if (!c) { location.hash = "#/"; return; }
  const av = lire(CLE("cours-" + id)) || {};
  R = { c, phase: "plan", pose: av.pose || {}, ratees: av.ratees || 0, montre: !!av.montre, choisi: null, fautes: null, t: -1, alea: -1, rep: [], finR: [], debut: Date.now(), ordre: c.aleas.map((a) => melange(a.choix.map((_, i) => i))), ordreF: c.fin.map((q) => melange(q.choix.map((_, i) => i))) };
  rendreCas(); window.scrollTo(0, 0);
}
const sauver = () => garder(CLE("cours-" + R.c.id), { pose: R.pose, ratees: R.ratees, montre: R.montre });

function rendreCas() {
  const c = R.c, k = ["plan", "jour", "fin"].indexOf(R.phase);
  app.innerHTML = `<a class="fil" href="#/">← Tous les chantiers</a>
    <section class="dir-tete"><div class="t"><h1>${esc(c.titre)}</h1><p>${esc(c.mission)}</p><ul class="regles">${c.regles.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>${U52.scene(c.scene)}</section>
    <ol class="etapes" aria-label="Étapes">${["Le planning", "La journée", "La réception"].map((t, i) => `<li class="${i < k ? "fait" : i === k ? "ici" : ""}"${i === k ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>
    <div class="gr-fixe${R.phase === "plan" ? " plan" : ""}"><div class="gr-boite"><div class="gr" id="gr"></div></div>${R.phase === "plan" ? `<p class="dit" id="dit" role="status" aria-live="polite"></p>` : ""}</div>
    <div id="suite"></div>`;
  grille(); suite();
}

/* ---------- la grille : une ligne par personne, une colonne par demi-heure ---------- */
function grille() {
  const c = R.c, G = document.getElementById("gr"); if (!G) return;
  const plan = R.phase === "plan", t = plan && R.choisi ? tache(R.choisi) : null, ko = new Set((R.fautes || []).flatMap((f) => f.t || []));
  G.style.gridTemplateColumns = `${window.innerWidth < 700 ? 92 : 112}px repeat(${c.n}, minmax(36px, 1fr))`;
  G.style.gridTemplateRows = `${c.coupure ? "20px " : ""}24px repeat(${c.equipe.length}, ${window.innerWidth < 700 ? 46 : 58}px)`;
  const r0 = c.coupure ? 2 : 1; let h = "";
  if (c.coupure) h += `<div class="gr-cp" style="grid-row:1;grid-column:${c.coupure[0] + 2}/span ${c.coupure[1]}">coupure possible</div>`;
  for (let s = 0; s < c.n; s++) if ((c.h0 + s * 30) % 60 === 0) h += `<div class="gr-h" style="grid-row:${r0};grid-column:${s + 2}/span 2">${heure(c, s)}</div>`; else if (!s) h += `<div class="gr-h" style="grid-row:${r0};grid-column:2">${heure(c, 0)}</div>`;
  c.equipe.forEach((p, i) => {
    const l = r0 + 1 + i;
    h += `<div class="gr-qui" style="grid-row:${l};grid-column:1">${U52.qui(p.chef, i)}<span><b>${esc(p.nom)}</b><small>${esc(p.hab)}</small></span></div>`;
    for (let s = 0; s < c.n; s++) { if (c.pause && s >= c.pause[0] && s < c.pause[0] + c.pause[1]) continue;
      const cp = c.coupure && s >= c.coupure[0] && s < c.coupure[0] + c.coupure[1], cl = `gr-c${(c.h0 + s * 30) % 60 === 0 ? " heure" : ""}${cp ? " cp" : ""}${t && c.niveau === 1 && convient(t, p, s) ? " bon" : ""}`;
      h += plan ? `<button type="button" class="${cl}" style="grid-row:${l};grid-column:${s + 2}" data-p="${p.id}" data-s="${s}" aria-label="${esc(p.nom)}, ${heure(c, s)}"></button>` : `<div class="${cl}" style="grid-row:${l};grid-column:${s + 2};cursor:default"></div>`; }
  });
  if (c.pause) h += `<div class="gr-pause" style="grid-row:${r0 + 1}/span ${c.equipe.length};grid-column:${c.pause[0] + 2}/span ${c.pause[1]}"><span>pause</span></div>`;
  c.taches.forEach((x) => { const q = R.pose[x.id]; if (!q) return;
    q.q.forEach((p) => { const i = c.equipe.findIndex((e) => e.id === p);
      h += `<button type="button" class="gr-b ty-${x.type}${x.d === 1 ? " un" : ""}${ko.has(x.id) ? " ko" : ""}${q.q.length < nbPers(x) ? " manque" : ""}" style="grid-row:${r0 + 1 + i};grid-column:${q.s + 2}/span ${x.d}" data-t="${x.id}" ${plan ? "" : "disabled"} title="${esc(x.nom)}" aria-label="${esc(x.nom)}, ${esc(membre(p).nom)}, ${heure(c, q.s)} à ${heure(c, q.s + x.d)}${plan ? ". Reprendre cette tâche" : ""}">${ic(x.ic, COUL[x.type])}<span>${esc(x.court)}</span></button>`; }); });
  if (R.t >= 0) h += `<div class="gr-t" id="gr-t" style="grid-column:${Math.min(R.t, c.n - 1) + 2};${R.t >= c.n ? "justify-self:end" : ""}"></div>`;
  G.innerHTML = h; G.classList.toggle("choix", !!t);
}
// peut-on commencer cette tâche ici ? (l'aide du premier chantier)
function convient(t, p, s) {
  if (s + t.d > R.c.n || surPause(s, t.d) || (t.tot && s < t.tot)) return false;
  if (t.coupure && (s < R.c.coupure[0] || s + t.d > R.c.coupure[0] + R.c.coupure[1])) return false;
  if (t.n !== "tous" && (occupe(p.id, s, t.d, t.id) || !droit(t, p))) return false;
  return t.apres.every((a) => R.pose[a] && fin(tache(a)) <= s);
}
const execute = (t) => t.n !== "tous" && !t.moi && t.hab !== "BC" && t.hab !== "BR";                    // un travail d'exécutant
const droit = (t, p) => (t.moi ? !!p.chef : (!t.hab || p.peut.includes(t.hab)) && !(p.chef && execute(t)));

/* ---------- sous la grille, selon l'étape ---------- */
const dit = (m, cl) => { const z = document.getElementById("dit"); if (z) { z.className = "dit" + (cl ? " " + cl : ""); z.innerHTML = m; } };
function suite() {
  const Z = document.getElementById("suite"); if (!Z) return;
  if (R.phase === "plan") { Z.innerHTML = `<div id="fautes"></div><div class="liste-t" id="ta"></div><div class="legende">${Object.keys(TYPES).filter((k) => R.c.taches.some((t) => t.type === k)).map((k) => `<span class="ty-${k}">${TYPES[k]}</span>`).join("")}</div><div class="barre" id="barre"></div>`; listeTaches(); consigneTexte(); }
}
function consigneTexte() {
  const t = R.choisi && tache(R.choisi), reste = R.c.taches.filter((x) => !R.pose[x.id]).length;
  if (t) dit(`<b>${esc(t.nom)}</b>, ${duree(t.d)}. ${t.n === "tous" ? "Touche une case : toute l'équipe y sera." : t.n === 2 ? "Elle se fait à deux : touche l'heure de départ chez deux personnes." : "Touche la case où elle commence, chez la bonne personne."}`);
  else dit(reste ? (reste === R.c.taches.length ? "Choisis une tâche dans la liste, puis touche la case où elle commence, chez celui ou celle qui la fera." : `Encore ${reste} tâche${reste > 1 ? "s" : ""} à placer. Pour déplacer une tâche, touche-la dans le planning.`) : "Toutes les tâches sont placées : vérifie ton planning.");
}
function listeTaches() {
  const L = R.c.taches.filter((t) => !R.pose[t.id]);
  document.getElementById("ta").innerHTML = L.map((t) => `<button type="button" class="ta ty-${t.type}" data-ta="${t.id}" aria-pressed="${t.id === R.choisi}">${ic(t.ic, COUL[t.type])}<span><b>${esc(t.nom)}</b><small><i>${duree(t.d)}</i>${t.n === "tous" ? ", <i>toute l'équipe</i>" : t.n === 2 ? ", <i>à deux</i>" : ""}${t.moi ? ", <i>par toi</i>" : t.hab ? `, titre <i>${t.hab}</i>` : ""}${t.coupure ? ", <i>coupure</i>" : ""}${t.tot ? `, <i>pas avant ${heure(R.c, t.tot)}</i>` : ""}${t.apres.length ? `<br>après ${t.apres.map((a) => `« ${esc(tache(a).court)} »`).join(" et ")}` : ""}</small></span></button>`).join("");
  document.getElementById("barre").innerHTML = `<button type="button" class="btn${L.length ? "" : " plein"}" id="b-verif">Vérifier mon planning</button>${Object.keys(R.pose).length ? `<button type="button" class="btn" id="b-vider">Tout enlever</button>` : ""}${R.ratees >= 3 && !R.montre ? `<button type="button" class="btn" id="b-montre">Voir un planning possible</button>` : ""}<span class="pts">${R.montre ? "Planning : 3 points sur 10" : `Planning : ${nf(ptsPlan())} points sur 10${R.ratees ? "" : ", −1 par vérification ratée"}`}</span>`;
}
const ptsPlan = () => (R.montre ? 3 : Math.max(4, 10 - R.ratees));
function majPlan() { grille(); listeTaches(); consigneTexte(); document.getElementById("fautes").innerHTML = ""; }

function choisir(id) { R.choisi = R.choisi === id ? null : id; grille(); listeTaches(); consigneTexte(); if (R.choisi && window.innerWidth < 900) { const g = document.querySelector(".gr-boite"), y = g.getBoundingClientRect(); if (y.top < 60 || y.bottom > window.innerHeight - 60) { g.style.scrollMarginTop = "72px"; g.scrollIntoView({ block: "start", behavior: calme() ? "auto" : "smooth" }); } } }
function reprendre(id) { delete R.pose[id]; R.fautes = null; R.choisi = id; sauver(); majPlan(); }
function poser(pid, s) {
  const c = R.c, t = R.choisi && tache(R.choisi); if (!t) { dit("Choisis d'abord une tâche dans la liste, sous le planning."); return; }
  if (s + t.d > c.n) { dit(`« ${esc(t.court)} » dure ${duree(t.d)} : elle finirait après la journée.`, "ko"); return; }
  if (surPause(s, t.d)) { dit(`« ${esc(t.court)} » dure ${duree(t.d)} : elle tomberait sur la pause.`, "ko"); return; }
  const q = t.n === "tous" ? c.equipe.map((p) => p.id) : [pid], prise = q.map((p) => [p, occupe(p, s, t.d, t.id)]).find((x) => x[1]);
  if (prise) { dit(`${esc(membre(prise[0]).nom)} ${membre(prise[0]).chef ? "es" : "est"} déjà pris${membre(prise[0]).chef ? "" : "(e)"} : « ${esc(prise[1].court)} ».`, "ko"); return; }
  const av = R.pose[t.id];
  if (t.n === 2 && av && av.s === s && av.q.length === 1 && av.q[0] !== pid) av.q.push(pid);
  else R.pose[t.id] = { s, q };
  R.fautes = null;
  if (R.pose[t.id].q.length >= nbPers(t)) R.choisi = null;
  sauver(); grille(); if (!R.choisi) listeTaches(); document.getElementById("fautes").innerHTML = "";
  if (R.choisi) dit(`<b>${esc(membre(pid).nom)}</b> commence à ${heure(c, s)}. Touche la même heure chez la deuxième personne.`); else consigneTexte();
}
/* ce qui ne va pas dans le planning : [{ t: [tâches en cause], m: "phrase" }] */
function fautes() {
  const c = R.c, F = [];
  c.taches.forEach((t) => { const q = R.pose[t.id]; if (!q) return; const dis = (m) => F.push({ t: [t.id], m });
    if (q.q.length < nbPers(t)) dis(`« ${t.nom} » se fait à deux : il manque quelqu'un, à la même heure.`);
    if (t.tot && q.s < t.tot) dis(`« ${t.nom} » : la livraison n'arrive qu'à ${heure(c, t.tot)}.`);
    if (t.coupure && (q.s < c.coupure[0] || fin(t) > c.coupure[0] + c.coupure[1])) dis(`« ${t.nom} » coupe le client : seulement entre ${heure(c, c.coupure[0])} et ${heure(c, c.coupure[0] + c.coupure[1])}.`);
    t.apres.forEach((a) => { if (R.pose[a] && fin(tache(a)) > q.s) F.push({ t: [t.id, a], m: `« ${t.nom} » commence avant la fin de « ${tache(a).nom} ».` }); });
    q.q.forEach((p) => { const m = membre(p); if (t.n === "tous") return;
      if (t.moi && !m.chef) dis(`« ${t.nom} » : c'est ton rôle de chargé de travaux, pas celui de ${m.nom}.`);
      else if (m.chef && execute(t)) dis(`Tu diriges : confie « ${t.nom} » à un exécutant. Pendant que tu travailles, personne ne surveille.`);
      else if (t.hab && !m.peut.includes(t.hab)) dis(`« ${t.nom} » demande un titre ${t.hab} : ${m.nom} (${m.hab}) ne peut pas la faire.`); }); });
  return F;
}
function verifier() {
  const reste = R.c.taches.filter((t) => !R.pose[t.id]).length;                                              // planning pas fini : rien n'est retiré
  if (reste) { dit(`Place d'abord ${reste > 1 ? `les ${reste} tâches qui restent` : "la tâche qui reste"} : une vérification ratée coûte un point.`, "ko"); return; }
  R.fautes = fautes(); R.choisi = null;
  if (R.fautes.length) { if (!R.montre) R.ratees++; sauver(); grille(); listeTaches();
    const n = R.fautes.length; dit(`${n > 1 ? n + " erreurs" : "Une erreur"} à corriger. Touche une tâche entourée de rouge pour la reprendre.`, "ko");
    document.getElementById("fautes").innerHTML = `<div class="fautes"><b>À corriger</b><ul>${R.fautes.slice(0, 6).map((f) => `<li>${esc(f.m)}</li>`).join("")}</ul>${n > 6 ? `<p style="margin:6px 0 0">Et ${n - 6} autre${n - 6 > 1 ? "s" : ""} : corrige déjà ceux-là.</p>` : ""}</div>`;
    return; }
  const dern = Math.max(...R.c.taches.map(fin)); grille(); document.querySelector(".gr-fixe").classList.remove("plan");
  dit(`<b>Ton planning tient.</b> Tu finis à ${heure(R.c, dern)}${dern < R.c.n ? `, avec ${duree(R.c.n - dern)} de marge.` : ", sans aucune marge : au premier imprévu, il faudra décider vite."}`, "ok");
  document.getElementById("suite").innerHTML = `<div class="barre"><button type="button" class="btn plein" id="b-jour">Lancer la journée</button><button type="button" class="btn" id="b-revoir">Revoir mon planning</button></div>`;
}
function montrer() { R.montre = true; R.pose = {}; Object.entries(R.c.modele).forEach(([k, [s, q]]) => { R.pose[k] = { s, q: q.slice() }; }); R.fautes = null; R.choisi = null; sauver(); majPlan(); dit("Voici un planning possible. Lis-le avant de continuer : qui attend qui, et pourquoi ?"); }

/* ---------- la journée : le temps avance, quatre imprévus ---------- */
function avancer(vers, apres) {
  const pas = () => { if (!R || R.phase !== "jour") return; if (R.t >= vers) return apres(); R.t++; const z = document.getElementById("gr-t"); if (z) { z.style.gridColumn = String(Math.min(R.t, R.c.n - 1) + 2); z.style.justifySelf = R.t >= R.c.n ? "end" : "start"; suivreTemps(z); } setTimeout(pas, calme() ? 0 : 150); };
  pas();
}
function suivreTemps(z) { const b = document.querySelector(".gr-boite"); if (b && b.scrollWidth > b.clientWidth + 4) b.scrollLeft = Math.max(0, z.offsetLeft - b.clientWidth * 0.55); }
function lancer() { R.phase = "jour"; R.t = 0; R.alea = -1; rendreCas(); const e = document.querySelector(".etapes"); e.style.scrollMarginTop = "84px"; e.scrollIntoView({ block: "start", behavior: calme() ? "auto" : "smooth" }); suivant(); }
function suivant() { R.alea++; const a = R.c.aleas[R.alea], Z = document.getElementById("suite"); Z.innerHTML = `<p class="dit">Le chantier avance…</p>`; if (!a) return avancer(R.c.n, reception); avancer(a.s, () => montrerAlea(a)); }
function montrerAlea(a) {
  const O = R.ordre[R.alea];
  document.getElementById("suite").innerHTML = `<section class="alea" aria-live="polite">${ic(a.ic, COUL_A[a.ic] || "or")}<div><span class="h">${heure(R.c, a.s)}, imprévu ${R.alea + 1} sur ${R.c.aleas.length}</span><h3>${esc(a.titre)}</h3></div><p>${esc(a.texte)}</p>
    <div class="rep">${O.map((i) => `<button type="button" data-al="${i}">${esc(a.choix[i].t)}</button>`).join("")}</div><div class="suite"></div></section>`;
}
function repondreAlea(i) {
  const a = R.c.aleas[R.alea], x = a.choix[i], b = a.choix.findIndex((y) => y.p === 2); if (R.rep[R.alea] != null) return;
  R.rep[R.alea] = i;
  document.querySelectorAll("[data-al]").forEach((e) => { const k = +e.dataset.al; e.disabled = true; if (k === i) e.classList.add("b" + x.p); else if (k === b && x.p < 2) e.classList.add("b2"); if (k === i || (k === b && x.p < 2)) e.insertAdjacentHTML("beforeend", `<small>${esc(a.choix[k].r)}</small>`); });
  document.querySelector(".alea .suite").innerHTML = `<div class="barre"><button type="button" class="btn plein" id="b-suiv">${R.alea + 1 < R.c.aleas.length ? "Continuer la journée" : "Finir la journée"}</button><span class="pts">${x.p === 2 ? "Bonne décision : 2 points" : x.p ? "Prudent, mais on pouvait mieux : 1 point" : "0 point"}</span></div>`;
  document.getElementById("b-suiv").focus({ preventScroll: true });
}

/* ---------- la réception, puis le bilan ---------- */
function reception() {
  R.phase = "fin"; rendreCas();
  document.getElementById("suite").innerHTML = R.c.fin.map((q, k) => `<section class="alea q">${ic(k ? "signature" : "coche", "vert")}<h3>${k ? "Et pour finir" : "Fin des travaux"}</h3><p>${esc(q.q)}</p><div class="rep" data-f="${k}">${R.ordreF[k].map((i) => `<button type="button" data-rf="${i}">${esc(q.choix[i])}</button>`).join("")}</div></section>`).join("") + `<div class="barre" id="f-fin"></div>`;
}
function repondreFin(k, i) {
  if (R.finR[k] != null) return; const q = R.c.fin[k]; R.finR[k] = i;
  document.querySelectorAll(`[data-f="${k}"] button`).forEach((e) => { const x = +e.dataset.rf; e.disabled = true; if (x === q.bonne) { e.classList.add("b2"); e.insertAdjacentHTML("beforeend", `<small>${esc(q.r)}</small>`); } else if (x === i) e.classList.add("b0"); });
  if (R.c.fin.every((_, j) => R.finR[j] != null)) { document.getElementById("f-fin").innerHTML = `<button type="button" class="btn plein" id="b-bilan">Voir mon bilan</button>`; document.getElementById("b-bilan").focus({ preventScroll: true }); }
}
async function bilan() {
  const c = R.c, pA = c.aleas.map((a, k) => a.choix[R.rep[k]].p), pF = c.fin.filter((q, k) => R.finR[k] === q.bonne).length, note = ptsPlan() + pA.reduce((a, b) => a + b, 0) + pF;
  const B = lire(CLE("notes")) || {}; if (B[c.id] == null || note > B[c.id]) { B[c.id] = note; garder(CLE("notes"), B); }
  const suiv = X.CAS[X.CAS.indexOf(c) + 1], doc = { classe: ["autocontrole", "reception"], dispensaire: ["consignation", "suivi"], bornes: ["risques", "autocontrole"] }[c.id].map((id) => X.DOCS.find((d) => d.id === id));
  const envoi = { module: "u52-chantier-" + c.id, titre: "U52 · Dirige un chantier : " + c.titre, type: "externe", score: note, score_max: 20, duree_s: Math.round((Date.now() - R.debut) / 1000),
    details: [{ q: "Le planning", rep: R.montre ? "montré après trois vérifications ratées" : R.ratees ? `juste après ${R.ratees} vérification${R.ratees > 1 ? "s" : ""} ratée${R.ratees > 1 ? "s" : ""}` : "juste du premier coup", attendu: "tâches dans l'ordre, titres d'habilitation, coupure", pts: ptsPlan(), bareme: 10, erreurs: R.ratees }]
      .concat(c.aleas.map((a, k) => ({ q: a.titre, rep: a.choix[R.rep[k]].t, attendu: a.choix.find((x) => x.p === 2).t, pts: pA[k], bareme: 2, erreurs: pA[k] === 2 ? 0 : 1 })), c.fin.map((q, k) => ({ q: q.q, rep: q.choix[R.finR[k]], attendu: q.choix[q.bonne], pts: R.finR[k] === q.bonne ? 1 : 0, bareme: 1, erreurs: R.finR[k] === q.bonne ? 0 : 1 }))) };
  app.innerHTML = `<a class="fil" href="#/">← Tous les chantiers</a><header class="tete"><h1>${esc(c.titre)}</h1></header>
    <section class="bilan"><div class="anneau" style="--v:${note * 5};--cn:var(--${note >= 16 ? "good" : note >= 10 ? "accent" : "warn"})"><div>${nf(note)}<small>sur 20</small></div></div>
      <div><ul class="lignes"><li><span>Planning${R.montre ? ", montré" : R.ratees ? `, ${R.ratees} vérification${R.ratees > 1 ? "s" : ""} ratée${R.ratees > 1 ? "s" : ""}` : ", juste du premier coup"}</span><b>${nf(ptsPlan())} / 10</b></li>${c.aleas.map((a, k) => `<li><span>${esc(a.titre)}</span><b>${pA[k]} / 2</b></li>`).join("")}<li><span>Réception</span><b>${pF} / 2</b></li></ul><p class="discret" id="envoi" style="margin:10px 0 0"></p></div></section>
    <div class="barre"><button type="button" class="btn plein" id="b-refaire">Recommencer ce chantier</button>${suiv ? `<a class="btn" href="#/chantier/${suiv.id}">Chantier suivant</a>` : ""}<a class="btn" href="#/">Tous les chantiers</a></div>
    <h2>Les documents de ce chantier</h2><div class="temps" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">${doc.map((d) => `<section><a class="doc-l" href="#/doc/${d.id}">${ic(d.ic, "bleu")}<span><b>${esc(d.titre)}</b><span>${esc(d.sert)}</span></span></a></section>`).join("")}</div>`;
  garder(CLE("cours-" + c.id), {}); window.scrollTo(0, 0);
  const z = document.getElementById("envoi");
  if (!(window.SIP && SIP.ecrire && sess())) { z.textContent = "Connecte-toi au site pour que ta note parte au professeur."; return; }
  try { const ok = await SIP.ecrire("enregistrer", envoi); z.textContent = ok ? "Ta note est dans le suivi du professeur." : "Note gardée : elle partira dès que le réseau revient."; } catch (e) { z.textContent = "La note n'a pas pu partir : reconnecte-toi au site."; }
}

/* =================================================================== les documents */
let D = null;   // { d (le document), v (ses valeurs), ex (l'exemple est affiché) }
const docsGardes = () => lire(CLE("docs")) || {};
const nombre = (s) => { const x = parseFloat(String(s == null ? "" : s).replace(/\s/g, "").replace(",", ".")); return isNaN(x) ? null : x; };
const minutes = (s) => { const m = /^\s*(\d{1,2})\s*(?:[:hH.]\s*(\d{1,2})?)?\s*$/.exec(String(s || "")); return m && +m[1] < 24 && +(m[2] || 0) < 60 ? +m[1] * 60 + +(m[2] || 0) : null; };
function ouvrirDoc(id) { const d = X.DOCS.find((x) => x.id === id); if (!d) { location.hash = "#/documents"; return; } D = { d, ex: false, v: docsGardes()[id] || {} }; rendreDoc(); window.scrollTo(0, 0); }
const val = () => (D.ex ? D.d.exemple : D.v);
function calcul(col, l) {
  if (col.calc === "crit") { const g = +l.g, p = +l.p; return !g || !p ? ["", ""] : [g * p, g * p >= 9 ? "c3" : g * p >= 4 ? "c2" : "c1"]; }
  const a = nombre(l.prevu), b = nombre(l.reel); if (a == null || b == null) return ["", ""]; const e = Math.round((b - a) * 100) / 100; return [(e > 0 ? "+ " : e < 0 ? "− " : "") + nf(Math.abs(e), 2), e > 0 ? "c3" : e < 0 ? "c1" : ""];
}
const champ = (cle, v, nom) => (D.ex ? `<div class="ed">${esc(v)}</div>` : `<div class="ed" contenteditable="true" role="textbox" aria-label="${esc(nom)}" data-v="${cle}">${esc(v)}</div>`);
function tableDoc(t) {
  const V = (val()[t.k] || []), n = t.lignes ? t.lignes.length : D.ex ? V.length : Math.max(t.n, V.length), W = t.cols.reduce((a, c) => a + c.w, 0);
  const cell = (c, i) => { const l = V[i] || {}, v = l[c.k] || "", cle = `${t.k}|${i}|${c.k}`;
    if (c.fixe) return `<td class="fx">${esc(t.lignes[i])}</td>`;
    if (c.type === "calc") { const [x, cl] = calcul(c, l); return `<td class="calc ${cl}" data-calc="${t.k}|${i}|${c.k}">${x}</td>`; }
    if (c.type === "oui" || c.type === "note4") { const O = c.type === "oui" ? ["", "oui", "non"] : ["", "1", "2", "3", "4"]; return `<td class="${c.type === "oui" ? v : ""}">${D.ex ? `<div class="ed" style="text-align:center;font-weight:600">${esc(v)}</div>` : `<select data-v="${cle}" aria-label="${esc(c.t)}, ligne ${i + 1}">${O.map((o) => `<option${o === v ? " selected" : ""}>${o}</option>`).join("")}</select>`}</td>`; }
    return `<td>${champ(cle, v, `${c.t}, ligne ${i + 1}`)}</td>`; };
  const total = t.total ? `<tr>${t.cols.map((c, j) => (j === 0 ? `<td class="fx">Total</td>` : c.type === "num" || c.calc === "ecart" ? `<td class="calc" data-total="${t.k}|${c.k}">${somme(t, c)}</td>` : `<td></td>`)).join("")}</tr>` : "";
  return `<h3>${esc(t.titre)}</h3><div class="f-tab"><table><colgroup>${t.cols.map((c) => `<col style="width:${(100 * c.w / W).toFixed(1)}%">`).join("")}</colgroup><thead><tr>${t.cols.map((c) => `<th scope="col">${esc(c.t)}</th>`).join("")}</tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr>${t.cols.map((c) => cell(c, i)).join("")}</tr>`).join("")}${total}</tbody></table></div>${D.ex || t.lignes ? "" : `<button type="button" class="btn no-print" style="margin-top:8px;padding:7px 13px;min-height:36px;font-size:.88rem" data-plus="${t.k}">Ajouter une ligne</button>`}`;
}
function somme(t, c) { const L = val()[t.k] || []; if (c.calc === "ecart") { const S = L.filter((l) => nombre(l.prevu) != null && nombre(l.reel) != null); if (!S.length) return ""; const e = Math.round(S.reduce((a, l) => a + nombre(l.reel) - nombre(l.prevu), 0) * 100) / 100; return (e > 0 ? "+ " : e < 0 ? "− " : "") + nf(Math.abs(e), 2); } const S = L.map((l) => nombre(l[c.k])).filter((x) => x != null); return S.length ? nf(S.reduce((a, b) => a + b, 0), 2) : ""; }
// les barres du planning de l'équipe, dessinées depuis les heures de début et de fin
function barres() {
  const L = (val().l || []).map((l) => ({ l, a: minutes(l.de), b: minutes(l.a) })).filter((x) => x.a != null && x.b != null && x.b > x.a); if (!L.length) return "";
  const h0 = Math.floor(Math.min(...L.map((x) => x.a)) / 60), h1 = Math.ceil(Math.max(...L.map((x) => x.b)) / 60), W = 720, g = 200, X_ = (m) => g + (m / 60 - h0) / Math.max(1, h1 - h0) * (W - g - 10), H = 26 + L.length * 27; let s = "";
  for (let h = h0; h <= h1; h++) s += `<line x1="${X_(h * 60)}" y1="20" x2="${X_(h * 60)}" y2="${H - 2}" stroke="var(--rule)"/><text x="${X_(h * 60)}" y="13" font-size="11" fill="var(--ink-2)" text-anchor="${h === h1 ? "end" : "middle"}">${h} h</text>`;
  L.forEach((x, i) => { const y = 24 + i * 27, w = Math.max(3, X_(x.b) - X_(x.a)), nom = String(x.l.quoi || ""), qui = String(x.l.qui || ""), dedans = w > qui.length * 6.6 + 12, aDroite = X_(x.b) + 5 + qui.length * 6.6 < W; s += `<text x="${g - 8}" y="${y + 15}" font-size="12.5" fill="var(--ink)" text-anchor="end">${esc(nom.length > 30 ? nom.slice(0, 29) + "…" : nom)}</text><rect x="${X_(x.a)}" y="${y}" width="${w}" height="21" rx="4" fill="color-mix(in srgb,var(--accent) 30%,var(--paper))" stroke="var(--accent)" stroke-width="1.5"/><text x="${dedans ? X_(x.a) + 7 : aDroite ? X_(x.b) + 5 : X_(x.a) - 5}" y="${y + 15}" font-size="11.5" font-weight="600" fill="var(--ink)" text-anchor="${dedans || aDroite ? "start" : "end"}">${esc(qui)}</text>`; });
  return `<h3>Les barres</h3><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Le planning en barres, de ${h0} h à ${h1} h" style="font-family:var(--f-body)">${s}</svg>`;
}
function rendreDoc() {
  const d = D.d, v = val(), qd = { avant: "avant le chantier", pendant: "pendant le chantier", apres: "après le chantier" }[d.quand];
  app.innerHTML = `<a class="fil" href="#/documents">← Tous les documents</a>
    <div class="fiche-p"><article class="feuille">${D.ex ? `<p class="exemple-dit">Un exemple rempli, sur un chantier inventé. Ta fiche t'attend, elle n'a pas changé.</p>` : ""}
      <div class="f-tete"><img src="../assets/logo-papara.svg" alt="Lycée Tuianu Le Gayic, Papara"><span><b>${esc(d.titre)}</b><small>BTS Électrotechnique, U52 : conduite de projet et de chantier</small></span></div>
      <div class="champs">${d.champs.map(([k, t, w]) => `<div class="champ${w > 3 ? " large" : ""}" style="grid-column:span ${w}"><label>${esc(t)}</label>${champ("champs||" + k, (v.champs || {})[k] || "", t)}</div>`).join("")}</div>
      ${d.tables.map(tableDoc).join("")}${d.barres ? `<div class="barres" id="barres">${barres()}</div>` : ""}
      ${d.signatures ? `<div class="sig">${d.signatures.map((s) => `<div>${esc(s)}, date et signature</div>`).join("")}</div>` : ""}</article>
    <aside class="cote"><div class="bloc"><h3>À quoi elle sert</h3><p style="margin:0 0 4px">${esc(d.sert)}</p><p class="discret" style="margin:0">Elle se remplit ${qd}.</p></div>
      <div class="bloc"><h3>Ce qu'on regarde</h3><ul>${d.regarde.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></div>
      <button type="button" class="btn" id="d-ex">${D.ex ? "Revenir à ma fiche" : "Voir un exemple rempli"}</button><button type="button" class="btn plein" id="d-impr">Imprimer ou garder en PDF</button><button type="button" class="btn" id="d-word">Ouvrir dans Word</button>${D.ex ? "" : `<button type="button" class="btn" id="d-vide">Vider la fiche</button>`}
      <p class="discret" style="margin:0">${D.ex ? "" : "Ce que tu écris reste sur cet appareil."}</p></aside></div>`;
}
let minut = 0;
function ecrit(e) {
  const [t, i, k] = e.dataset.v.split("|"), x = e.tagName === "SELECT" ? e.value : e.innerText.replace(/\u00a0/g, " ").replace(/\n+$/, "");
  if (t === "champs") (D.v.champs = D.v.champs || {})[k] = x; else { const L = (D.v[t] = D.v[t] || []); while (L.length <= +i) L.push({}); L[+i][k] = x; }
  const T = D.d.tables.find((y) => y.k === t);
  if (T) { T.cols.filter((c) => c.type === "calc").forEach((c) => { const z = app.querySelector(`[data-calc="${t}|${i}|${c.k}"]`), [a, cl] = calcul(c, D.v[t][+i]); z.textContent = a; z.className = "calc " + cl; });
    if (T.total) T.cols.forEach((c) => { const z = app.querySelector(`[data-total="${t}|${c.k}"]`); if (z) z.textContent = somme(T, c); });
    const col = T.cols.find((c) => c.k === k); if (col && col.type === "oui") e.closest("td").className = x; }
  clearTimeout(minut); minut = setTimeout(() => { const A = docsGardes(); A[D.d.id] = D.v; garder(CLE("docs"), A); const z = document.getElementById("barres"); if (z) z.innerHTML = barres(); }, 350);
}
// Word sait ouvrir une page HTML nommée .doc : mêmes tableaux, à finir sur l'ordinateur
function word() {
  const d = D.d, v = val(), td = "border:1px solid #888;padding:5px 7px;vertical-align:top", th = td + ";background:#e8edf4;font-weight:bold;text-align:left";
  let W = 0; const lignes = []; let cour = []; d.champs.forEach((c) => { if (W + c[2] > 6) { lignes.push(cour); cour = []; W = 0; } cour.push(c); W += c[2]; }); if (cour.length) lignes.push(cour);
  const champs = lignes.map((L) => `<table width="100%" style="border-collapse:collapse;margin-bottom:6pt"><tr>${L.map(([k, t, w]) => `<td width="${Math.round(100 * w / 6)}%" style="${td}"><b>${esc(t)} :</b> ${esc((v.champs || {})[k] || "")}</td>`).join("")}</tr></table>`).join("");
  const tabs = d.tables.map((t) => { const L = v[t.k] || [], n = t.lignes ? t.lignes.length : Math.max(t.n || 0, L.length), S = t.cols.reduce((a, c) => a + c.w, 0);
    return `<h2 style="font-family:Calibri,Arial,sans-serif;font-size:13pt;margin:12pt 0 4pt">${esc(t.titre)}</h2><table width="100%" style="border-collapse:collapse"><tr>${t.cols.map((c) => `<th width="${Math.round(100 * c.w / S)}%" style="${th}">${esc(c.t)}</th>`).join("")}</tr>${Array.from({ length: n }, (_, i) => `<tr>${t.cols.map((c) => `<td style="${td}">${c.fixe ? `<b>${esc(t.lignes[i])}</b>` : esc(c.type === "calc" ? calcul(c, L[i] || {})[0] : (L[i] || {})[c.k] || "") || "&nbsp;"}</td>`).join("")}</tr>`).join("")}</table>`; }).join("");
  const sig = d.signatures ? `<p>&nbsp;</p><table width="100%" style="border-collapse:collapse"><tr>${d.signatures.map((s) => `<td width="50%" height="80" style="${td}">${esc(s)}, date et signature</td>`).join("")}</tr></table>` : "";
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(d.titre)}</title><style>@page{size:A4;margin:1.8cm}body{font-family:Calibri,Arial,sans-serif;font-size:11pt}</style></head><body><h1 style="font-family:Calibri,Arial,sans-serif;font-size:20pt;margin:0">${esc(d.titre)}</h1><p style="margin:2pt 0 10pt;color:#555">BTS Électrotechnique, U52, Lycée Tuianu Le Gayic, Papara</p>${champs}${tabs}${sig}</body></html>`;
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff", html], { type: "application/msword" })); a.download = d.titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 ]/g, "") + (D.ex ? " - exemple" : "") + ".doc"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* =================================================================== les clics, les adresses */
app.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.ta) return choisir(b.dataset.ta);
  if (b.dataset.t) return reprendre(b.dataset.t);
  if (b.dataset.s != null) return poser(b.dataset.p, +b.dataset.s);
  if (b.dataset.al != null) return repondreAlea(+b.dataset.al);
  if (b.dataset.rf != null) return repondreFin(+b.parentElement.dataset.f, +b.dataset.rf);
  if (b.dataset.plus) { const L = (D.v[b.dataset.plus] = D.v[b.dataset.plus] || []), t = D.d.tables.find((x) => x.k === b.dataset.plus); while (L.length < t.n) L.push({}); L.push({}); const y = window.scrollY; rendreDoc(); window.scrollTo(0, y); return; }
  const A = { "b-verif": verifier, "b-montre": montrer, "b-vider": () => { R.pose = {}; R.choisi = null; R.fautes = null; sauver(); majPlan(); }, "b-jour": lancer, "b-revoir": () => { document.querySelector(".gr-fixe").classList.add("plan"); suite(); majPlan(); }, "b-suiv": suivant, "b-bilan": bilan, "b-refaire": () => ouvrirCas(R.c.id),
    "d-ex": () => { D.ex = !D.ex; rendreDoc(); window.scrollTo(0, 0); }, "d-impr": () => window.print(), "d-word": word, "d-vide": () => { if (!confirm("Vider cette fiche ?")) return; const G = docsGardes(); delete G[D.d.id]; garder(CLE("docs"), G); D.v = {}; rendreDoc(); } }[b.id];
  if (A) A();
});
app.addEventListener("input", (e) => { const z = e.target.closest("[data-v]"); if (z && D && !D.ex) ecrit(z); });
app.addEventListener("paste", (e) => { const z = e.target.closest(".ed[contenteditable]"); if (!z) return; e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); });
let larg = window.innerWidth; window.addEventListener("resize", () => { if (R && (larg < 700) !== (window.innerWidth < 700)) grille(); larg = window.innerWidth; });
function route() {
  const h = location.hash.replace(/^#\/?/, "").split("/"); R = null; D = null;
  if (h[0] === "chantier" && h[1]) ouvrirCas(h[1]); else if (h[0] === "doc" && h[1]) ouvrirDoc(h[1]); else accueil(h[0] === "documents" ? "documents" : "");
}
window.addEventListener("hashchange", route);
U52.etat = () => R; U52.modele = montrer;                                                                        // pour les vérifications automatiques
route(); notesCompte();
})();
