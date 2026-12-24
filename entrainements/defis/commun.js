/* =====================================================================
   SI Papara — Seconde : deux défis à faire à deux, en une séance (22 décembre 2026)
   Page entrainements/2si-defis.html. Un défi = un fichier (vaa.js, riviere.js) qui appelle DEFIS.ajouter({…}).
   Quatre temps, les mêmes partout : la mission (cahier des charges), comprendre (trois exercices), concevoir (réglages,
   essais, carnet), raconter (quatre phrases chiffrées, l'oral d'une minute, la fiche à imprimer).
   Note sur 20 : comprendre 6, cahier des charges 8 (2 par exigence tenue dans le meilleur essai), démarche 2 (trois essais,
   dont un où une seule chose a changé), raconter 4. Module « 2si-defi-<id> », type « externe ».
   Le travail en cours et les prénoms restent dans le navigateur (localStorage) ; seule la note part au professeur.
   ===================================================================== */
(function () {
"use strict";
const app = document.getElementById("app");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d });
const nombre = (t) => { const x = window.SIP_NOMBRE ? SIP_NOMBRE.lire(t) : parseFloat(String(t).replace(/[\s\u202f\u00a0]/g, "").replace(",", ".")); return Number.isFinite(x) ? x : null; };
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };
const sess = () => { try { return window.SIP && SIP.session && SIP.session.get(); } catch (e) { return null; } };
const CLE = (k) => "defi2:" + ((sess() || {}).nom || "local") + ":" + k;
const melange = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (L) => L[Math.floor(Math.random() * L.length)];
const calme = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
const ETAPES = [["mission", "La mission"], ["comprendre", "Comprendre"], ["concevoir", "Concevoir"], ["raconter", "Raconter"]];
const D = (window.DEFIS = { L: [], esc, nf, pick, ajouter: (x) => D.L.push(x), demarrer });
let d = null, S = null, ET = "mission", vue = null, anim = null, oral = null;

/* =================================================================== les points */
const respect = (e) => d.exigences(S.m).map((x) => !!x.ok(e.r, e.c));
const tenues = (e) => respect(e).filter(Boolean).length;
const meilleur = () => S.essais.reduce((b, e) => (!b || tenues(e) >= tenues(b) ? e : b), null);
const ecart = (a, b) => Object.keys(b.c).filter((k) => a.c[k] !== b.c[k]).length;
const somme = (o) => Object.values(o).reduce((a, x) => a + (x.p || 0), 0);
function points() {
  const b = meilleur();
  return { comprendre: [somme(S.comp), 6], cahier: [b ? 2 * tenues(b) : 0, 8], demarche: [(S.essais.length >= 3 ? 1 : 0) + (S.essais.some((e, i) => i && ecart(S.essais[i - 1], e) === 1) ? 1 : 0), 2], raconter: [somme(S.rac), 4] };
}
const total = () => Object.values(points()).reduce((a, x) => a + x[0], 0);
const garde = () => { S.vu = Date.now(); garder(CLE(d.id), S); };
const neuf = (x) => ({ v: 1, m: x.tirer(), comp: {}, essais: [], c: Object.assign({}, x.depart), rac: {}, plus: "", noms: "", debut: Date.now() });

/* =================================================================== l'accueil */
function accueil() {
  arreter(); const B = lire(CLE("notes")) || {};
  app.innerHTML = `<h1>Deux défis</h1><p class="chapeau">Une séance chacun, à deux devant un écran ou un téléphone. Vous choisissez, vous essayez, vous corrigez, puis vous racontez votre solution en une minute.</p>
    <div class="df-choix">${D.L.map((x) => { const e = lire(CLE(x.id)); return `<a class="image" href="#/${x.id}"><span class="image-d">${SIP.decor.scene(x.decor)}</span><span class="image-t"><b>${esc(x.titre)}</b><span class="discret">${esc(x.sujet)}</span>
      <span class="df-bas"><span class="suite">${e && e.essais.length ? "Reprendre" : "Relever le défi"}</span>${B[x.id] == null ? "" : `<span class="df-note">${nf(B[x.id])} / 20</span>`}</span></span></a>`; }).join("")}</div>
    <p class="df-suite"><a href="2si-defis-papier.html">Pas d'écran libre ? Trois autres défis se font avec du papier, des spaghettis et du fil.</a></p>
    <h2>Comment ça se passe</h2>
    <ol class="df-temps">${[["La mission", "Vous lisez le cahier des charges : quatre exigences, avec des chiffres."], ["Comprendre", "Trois exercices courts, pour savoir de quoi vous parlez. 6 points."], ["Concevoir", "Vous réglez, vous essayez, le carnet garde tout. 8 points pour le cahier des charges, 2 pour la démarche."], ["Raconter", "Vos chiffres deviennent une histoire d'une minute. 4 points."]].map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join("")}</ol>`;
  window.scrollTo(0, 0);
}
async function notesCompte() {          // les notes obtenues sur un autre appareil
  try { const s = sess(); if (!s || s.apercu || !SIP.api || !SIP.api.etat) return; const e = await SIP.api.etat(), B = lire(CLE("notes")) || {}; let n = false;
    ((e && e.historique) || []).forEach((h) => { const m = /^2si-defi-(.+)$/.exec(h.module || ""); if (!m) return; const x = Math.round(200 * Number(h.score) / (Number(h.score_max) || 20)) / 10; if (B[m[1]] == null || x > B[m[1]]) { B[m[1]] = x; n = true; } });
    if (n) { garder(CLE("notes"), B); if (!d) accueil(); } } catch (e) { /* hors ligne */ }
}

/* =================================================================== le défi : l'en-tête et les quatre temps */
function ouvrir(id, et) {
  const x = D.L.find((y) => y.id === id); if (!x) { location.hash = "#/"; return; }
  arreter(); if (d !== x) { d = x; S = lire(CLE(id)) || neuf(x); if (!S.m || S.v !== 1) S = neuf(x); }
  ET = ETAPES.some((e) => e[0] === et) ? et : "mission";
  app.innerHTML = `<div class="df-tete no-print"><a class="df-fil" href="#/">← Les deux défis</a><h1>${esc(d.titre)}</h1></div><nav class="df-nav no-print" aria-label="Les temps du défi" id="df-nav"></nav><div id="df-c"></div>`;
  barre(); ({ mission, comprendre, concevoir, raconter }[ET])(document.getElementById("df-c")); window.scrollTo(0, 0);
}
function barre() {
  const p = points(), fin = { mission: "", comprendre: `${nf(p.comprendre[0])} / 6`, concevoir: `${nf(p.cahier[0] + p.demarche[0])} / 10`, raconter: `${nf(p.raconter[0])} / 4` };
  document.getElementById("df-nav").innerHTML = ETAPES.map(([k, t], i) => `<a href="#/${d.id}/${k}"${k === ET ? ' aria-current="step"' : ""}><i>${i + 1}</i><span>${t}<small>${fin[k]}</small></span></a>`).join("") + `<span class="df-total"><b>${nf(total())}</b> / 20</span>`;
}
const suite = (k, t) => `<p class="df-suite no-print"><a class="btn" href="#/${d.id}/${k}">${t}</a></p>`;

/* ---------- 1. la mission ---------- */
function mission(z) {
  z.innerHTML = `<div class="df-mis"><section class="carte"><div class="df-ban">${SIP.decor.scene(d.decor)}</div>${d.histoire(S.m)}</section>
    <section class="carte"><h2>Le cahier des charges</h2><ol class="df-cdc">${d.exigences(S.m).map((x) => `<li><b>${x.t}</b><span>${x.d}</span></li>`).join("")}</ol><p class="discret">Deux points par exigence tenue.</p></section></div>
    <div class="df-roles"><p><b>Vous êtes deux ?</b> L'un règle, l'autre lit le cahier des charges et tient le carnet. Vous échangez à chaque essai.</p><p><b>Tes valeurs ne sont pas celles du voisin.</b> Compare tes idées avec lui, pas tes réglages.</p></div>${suite("comprendre", "Comprendre d'abord")}`;
}

/* ---------- 2. comprendre : trois exercices ---------- */
const PTS = [2, 1, 0.5];
function comprendre(z) {
  z.innerHTML = d.comprendre.map((x, i) => `<section class="carte df-ex" id="ex-${i}"><h2>${esc(x.titre)}</h2><div class="df-ex-c"></div></section>`).join("") + `<div id="df-apres"></div>`;
  d.comprendre.forEach((x, i) => ({ ordre: exOrdre, nombre: exNombre, choix: exChoix }[x.type])(document.querySelector(`#ex-${i} .df-ex-c`), x)); apresComp();
}
const apresComp = () => { const z = document.getElementById("df-apres"); if (z) z.innerHTML = d.comprendre.every((x) => (S.comp[x.id] || {}).fini) ? suite("concevoir", "Passer à la conception") : ""; };
function noter(x, ok) {          // ok : juste ; sinon un essai de plus, et la solution après le troisième
  const e = S.comp[x.id] || (S.comp[x.id] = { n: 0, p: 0, fini: false }); if (ok) { e.p = PTS[e.n] || 0; e.fini = true; } else if (++e.n >= 3) { e.fini = true; e.p = 0; }
  garde(); barre(); apresComp(); return e;
}
const verdict = (e, dit) => `<p class="df-dit ${e.p ? "ok" : "ko"}"><b>${e.p === 2 ? "Juste." : e.p ? "Juste, cette fois." : "La réponse est donnée."}</b> ${dit}</p>`;
function exOrdre(z, x) {
  const e = S.comp[x.id], N = x.items.length; let pose = e && e.fini ? x.items.map((_, i) => i) : [], reste = melange(x.items.map((_, i) => i)), dit = "";
  const rendre = () => { const fini = (S.comp[x.id] || {}).fini;
    z.innerHTML = `<p>${x.enonce}</p><ol class="df-chaine">${x.items.map((_, k) => { const i = pose[k]; return `<li>${i === undefined ? `<span class="vide">${k + 1}</span>` : `<button type="button" data-ote="${k}"${fini ? " disabled" : ""}><b>${esc(x.items[i][0])}</b>${fini ? `<small>${esc(x.items[i][1])}</small>` : ""}</button>`}</li>`; }).join("")}</ol>
      ${fini ? verdict(S.comp[x.id], x.dit) : `<div class="df-piles">${reste.filter((i) => !pose.includes(i)).map((i) => `<button type="button" data-met="${i}">${esc(x.items[i][0])}</button>`).join("")}</div>${dit}${pose.length === N ? `<p class="df-suite"><button type="button" class="btn" data-ver>Vérifier</button></p>` : ""}`}`; };
  z.onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.met !== undefined) { pose.push(+b.dataset.met); dit = ""; } else if (b.dataset.ote !== undefined) { pose.splice(+b.dataset.ote, 1); dit = ""; }
    else if (b.dataset.ver !== undefined) { let n = 0; while (n < N && pose[n] === n) n++; const e2 = noter(x, n === N); if (e2.fini) pose = x.items.map((_, i) => i); else { dit = `<p class="df-dit ko"><b>Pas encore.</b> ${n ? `${n > 1 ? `Les ${n} premières étapes sont` : "La première étape est"} à leur place.` : "La première étape n'est pas la bonne."} ${x.aide}</p>`.replace("étape est à leur place", "étape est à sa place"); pose = pose.slice(0, n); } }
    rendre(); };
  rendre();
}
function exNombre(z, x) {
  const q = x.q(S.m), id = "n-" + x.id;
  const rendre = (dit = "") => { const e = S.comp[x.id] || {};
    z.innerHTML = `${q.fig || ""}<p>${q.enonce}</p>${e.fini ? verdict(e, q.dit) : `<form class="df-num"><label class="sr" for="${id}">Ta réponse, en ${esc(q.unite)}</label><input id="${id}" inputmode="decimal" autocomplete="off" placeholder="ta réponse"><span>${esc(q.unite)}</span><button class="btn">Vérifier</button></form>${dit}`}`; };
  z.onsubmit = (ev) => { ev.preventDefault(); const v = nombre(document.getElementById(id).value); if (v === null) return rendre(`<p class="df-dit ko">${window.SIP_NOMBRE ? SIP_NOMBRE.dit(document.getElementById(id).value) : "Écris un nombre."}</p>`); const e = noter(x, Math.abs(v - q.rep) <= q.tol); rendre(`<p class="df-dit ko"><b>Pas encore.</b> ${e.n === 1 ? q.aide : q.aide2 || q.aide}</p>`); if (!e.fini) document.getElementById(id).focus(); };
  rendre();
}
function exChoix(z, x) {
  const q = x.q(S.m), O = melange(q.choix.map((_, i) => i)), faux = new Set();
  const rendre = (dit = "") => { const e = S.comp[x.id] || {};
    z.innerHTML = `${q.fig || ""}<p>${q.enonce}</p><div class="df-rep">${O.map((i) => `<button type="button" data-r="${i}"${e.fini || faux.has(i) ? " disabled" : ""} class="${faux.has(i) ? "ko" : e.fini && i === 0 ? "ok" : ""}">${q.choix[i]}</button>`).join("")}</div>${e.fini ? verdict(e, q.dit) : dit}`; };
  z.onclick = (ev) => { const b = ev.target.closest("[data-r]"); if (!b) return; const i = +b.dataset.r; if (i) faux.add(i); noter(x, i === 0); rendre(`<p class="df-dit ko"><b>Non.</b> ${q.aide}</p>`); };
  rendre();
}

/* ---------- 3. concevoir : régler, essayer, noter ---------- */
function concevoir(z) {
  z.innerHTML = `<div class="df-lab"><section class="df-ecran"><div class="df-scene" id="df-sc"></div><div class="df-mes" id="df-me"></div><p class="df-lance"><button type="button" class="btn" id="df-go">Lancer l'essai</button></p></section>
    <section class="carte df-reg" id="df-re" aria-label="Les réglages"></section></div>
    <section class="df-ex-l" id="df-ex-l" aria-live="polite"></section><section id="df-ca"></section>`;
  const maj = () => { d.reglages(document.getElementById("df-re"), S.c, S.m); vue = d.scene(document.getElementById("df-sc"), document.getElementById("df-me"), S.c, S.m); garde(); };
  maj(); exigences(); carnet();
  document.getElementById("df-re").addEventListener("click", (ev) => { const b = ev.target.closest("[data-k]"); if (!b || b.tagName !== "BUTTON" || anim) return; S.c[b.dataset.k] = +b.dataset.v; maj(); const n = document.querySelector(`[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`); if (n) n.focus({ preventScroll: true }); });
  document.getElementById("df-re").addEventListener("input", (ev) => { const i = ev.target.closest("input[data-k]"); if (!i || anim) return; S.c[i.dataset.k] = +i.value; const k = i.dataset.k; maj(); const n = document.querySelector(`input[data-k="${k}"]`); if (n) n.focus({ preventScroll: true }); });
  document.getElementById("df-go").onclick = () => (anim ? anim.fin() : lancer());
}
function lancer() {
  const c = Object.assign({}, S.c), r = d.simuler(c, S.m), go = document.getElementById("df-go"), re = document.getElementById("df-re"); vue = d.scene(document.getElementById("df-sc"), document.getElementById("df-me"), c, S.m, r);
  go.textContent = "Aller au résultat"; re.classList.add("fige"); const debut = performance.now(), duree = calme() ? 1 : d.duree || 8000;
  const fin = () => { cancelAnimationFrame(anim.id); anim = null; if (vue) vue(1); S.essais.push({ n: S.essais.length + 1, c, r }); if (S.essais.length > 40) S.essais.splice(0, S.essais.length - 40); garde(); if (S.fini) envoyer(); go.textContent = "Lancer un autre essai"; re.classList.remove("fige"); exigences(); carnet(); barre(); };
  const pas = (t) => { const x = Math.min(1, Math.max(0, (t - debut) / duree)); vue(x); if (x < 1) anim.id = requestAnimationFrame(pas); else fin(); };
  anim = { fin, id: requestAnimationFrame(pas) };
}
function arreter() { if (anim) { cancelAnimationFrame(anim.id); anim = null; } if (oral) { clearInterval(oral.h); oral = null; } vue = null; }
function exigences() {
  const e = S.essais[S.essais.length - 1], R = e ? respect(e) : [];
  document.getElementById("df-ex-l").innerHTML = `<h2>${e ? `Essai ${e.n} : ${R.filter(Boolean).length} exigence${R.filter(Boolean).length > 1 ? "s" : ""} sur 4` : "Les quatre exigences"}</h2><ul class="df-ex4">${d.exigences(S.m).map((x, i) => `<li class="${e ? (R[i] ? "ok" : "ko") : ""}"><span>${x.t}</span><b>${e ? x.v(e.r, e.c) : "à essayer"}</b>${e && !R[i] ? `<small>${x.piste}</small>` : ""}</li>`).join("")}</ul>${e && R.every(Boolean) ? `<p class="df-dit ok"><b>Cahier des charges tenu.</b> Votre solution marche : il reste à la raconter.</p>${suite("raconter", "Préparer l'oral")}` : ""}`;
}
function carnet() {
  const z = document.getElementById("df-ca"); if (!S.essais.length) { z.innerHTML = `<h2>Le carnet d'essais</h2><p class="discret">Chaque essai s'y inscrit tout seul. Changez une seule chose à la fois : vous saurez ce qui a fait la différence.</p>`; return; }
  const p = points().demarche[0], b = meilleur();
  z.innerHTML = `<h2>Le carnet d'essais <span class="discret">${p === 2 ? "démarche : 2 points sur 2" : S.essais.length < 3 ? "au moins trois essais, en changeant une seule chose à la fois" : "un essai où une seule chose change vaut encore 1 point"}</span></h2><ol class="df-carnet">${S.essais.map((e, i) => { const n = i ? ecart(S.essais[i - 1], e) : null, R = respect(e); return `<li${e === b ? ' class="top"' : ""}><div><b>Essai ${e.n}</b><span class="df-ch${n === 1 ? " un" : ""}">${n === null ? "point de départ" : n === 0 ? "rien de changé" : n === 1 ? "une seule chose changée" : n + " choses changées"}</span></div><p>${d.resume(e.c)}</p><p class="df-pt">${d.exigences(S.m).map((x, k) => `<span class="${R[k] ? "ok" : "ko"}">${x.v(e.r, e.c)}</span>`).join("")}</p></li>`; }).reverse().slice(0, 12).join("")}</ol>`;
}

/* ---------- 4. raconter : les phrases, l'oral, la fiche ---------- */
function raconter(z) {
  const e = meilleur();
  if (!e) { z.innerHTML = `<section class="carte"><h2>Il manque un essai</h2><p>On raconte ce qu'on a fait. Commencez par essayer une solution.</p></section>${suite("concevoir", "Aller aux essais")}`; return; }
  const F = d.phrases(S.m, e), cle = JSON.stringify([e.n, e.c]); if (S.racDe !== cle) { S.rac = {}; S.racN = 0; S.racDe = cle; garde(); barre(); }
  const fini = Object.keys(S.rac).length === F.length;
  z.innerHTML = `<section class="carte"><h2>Vos quatre phrases <span class="discret">avec les chiffres de l'essai ${e.n}</span></h2><p class="df-rap">${d.resume(e.c)}</p><form class="df-phr">${F.map((f, i) => { const s = S.rac[i];
      return `<label class="${s ? (s.p ? "ok" : "ko") : ""}">${f.choix ? `${f.t} <select data-f="${i}"${s ? " disabled" : ""}><option value="">…</option>${f.choix.map((c, k) => `<option value="${k}"${s && s.v === k ? " selected" : ""}>${c}</option>`).join("")}</select>.` : `${f.t} <input data-f="${i}" inputmode="decimal" autocomplete="off" aria-label="${esc(f.u)}" value="${s ? esc(s.v) : ""}"${s ? " disabled" : ""}> ${f.u}.`}${s && s.p < 1 ? `<small>${s.p ? "Juste au deuxième essai. " : ""}${f.dit}</small>` : s ? "" : `<small class="aide" hidden></small>`}</label>`; }).join("")}
      ${fini ? "" : `<p class="df-suite"><button class="btn">Vérifier nos phrases</button></p>`}</form></section>
    ${fini ? `<section class="carte"><h2>Et si on recommençait ?</h2><p><label for="df-plus">Une chose que vous changeriez, et pourquoi.</label></p><textarea id="df-plus" rows="2" maxlength="220" placeholder="On garderait… mais on changerait… parce que…">${esc(S.plus)}</textarea></section>
      <section class="carte df-oral"><div><h2>Une minute pour convaincre</h2><p class="discret">Quatre cartes de quinze secondes. L'un parle, l'autre écoute et dit une chose réussie, une chose à améliorer. Puis vous échangez.</p><p class="df-suite"><button type="button" class="btn" id="or-go">Lancer la minute</button></p></div><div class="or-c" id="or-c"></div></section>
      <section class="df-fiche" id="df-fi"></section><p class="df-suite no-print"><button type="button" class="btn" id="df-imp">Imprimer la fiche</button><button type="button" class="btn sec" id="df-neuf">Recommencer avec d'autres valeurs</button><span class="discret" id="df-env"></span></p>` : ""}`;
  z.querySelector(".df-phr").onsubmit = (ev) => { ev.preventDefault(); const L = [...z.querySelectorAll("[data-f]")].filter((x) => !x.disabled); if (L.some((x) => x.value === "")) { L.find((x) => x.value === "").focus(); return; } S.racN = (S.racN || 0) + 1; let faux = false;
    L.forEach((x) => { const i = +x.dataset.f, f = F[i], v = f.choix ? +x.value : nombre(x.value), ok = f.choix ? v === f.rep : v !== null && Math.abs(v - f.rep) <= f.tol; if (ok) S.rac[i] = { v: f.choix ? v : x.value, p: S.racN === 1 ? 1 : 0.5 }; else if (S.racN >= 2) S.rac[i] = { v: f.choix ? f.rep : nf(f.rep, f.dec || 0), p: 0 }; else { faux = true; const a = x.closest("label").querySelector(".aide"); a.hidden = false; a.textContent = f.aide; x.closest("label").classList.add("ko"); } });
    garde(); barre(); if (!faux) { S.fini = true; garde(); raconter(z); envoyer(); } else { [...z.querySelectorAll("[data-f]")].forEach((x) => { if (S.rac[x.dataset.f]) { x.disabled = true; x.closest("label").classList.add("ok"); } }); const b = z.querySelector("label.ko [data-f]"); if (b) b.focus(); } };
  if (!fini) return;
  const cartes = () => d.cartes(S.m, e, S); carteOral(cartes(), 0, 60); fiche(e);
  document.getElementById("df-plus").oninput = (ev) => { S.plus = ev.target.value; garde(); fiche(e); if (!oral) carteOral(cartes(), 0, 60); };
  document.getElementById("or-go").onclick = (ev) => { const b = ev.currentTarget; if (oral) { clearInterval(oral.h); oral = null; b.textContent = "Lancer la minute"; carteOral(cartes(), 0, 60); return; } const t0 = Date.now(), C = cartes(); b.textContent = "Arrêter"; oral = { h: setInterval(() => { const s = (Date.now() - t0) / 1000; if (s >= 60) { clearInterval(oral.h); oral = null; b.textContent = "Recommencer la minute"; document.getElementById("or-c").innerHTML = `<div class="or-fin"><b>Une minute !</b><p>L'autre dit une chose réussie et une chose à améliorer. Puis vous échangez.</p></div>`; return; } carteOral(C, Math.floor(s / 15), 60 - s); }, 200) }; carteOral(C, 0, 60); };
  document.getElementById("df-imp").onclick = () => window.print();
  document.getElementById("df-neuf").onclick = (ev) => { const b = ev.currentTarget; if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = "Oui, effacer et recommencer"; return; } S = neuf(d); garde(); location.hash = "#/" + d.id; if (location.hash === "#/" + d.id) ouvrir(d.id); };
}
function carteOral(C, i, reste) {
  const z = document.getElementById("or-c"); if (!z) return; const [t, x] = C[i];
  z.innerHTML = `<div class="or-h"><span>Carte ${i + 1} sur 4</span><b>${Math.ceil(reste)} s</b></div><div class="or-b">${C.map((_, k) => `<i style="--p:${Math.max(0, Math.min(1, (60 - reste - 15 * k) / 15)) * 100}%"></i>`).join("")}</div><h3>${esc(t)}</h3><p>${x}</p>`;
}
function fiche(e) {
  const z = document.getElementById("df-fi"), R = respect(e);
  z.innerHTML = `<div class="fi-t"><img src="../assets/logo-papara.svg" alt="" width="62" height="50"><div><b>${esc(d.titre)}</b><span>Seconde SI · fiche de présentation</span></div><label>Prénoms <input id="fi-n" value="${esc(S.noms)}" maxlength="60" autocomplete="off"></label></div>
    <div class="fi-g"><div><h3>Notre solution</h3><ul>${d.liste(e.c).map((x) => `<li>${x}</li>`).join("")}</ul><h3>Nos essais</h3><p>${S.essais.length} essai${S.essais.length > 1 ? "s" : ""} au carnet. Le meilleur : l'essai ${e.n}.</p></div>
    <div><h3>Le cahier des charges</h3><table><tr><th>Exigence</th><th>Mesuré</th><th></th></tr>${d.exigences(S.m).map((x, i) => `<tr><td>${x.t}</td><td>${x.v(e.r, e.c)}</td><td class="${R[i] ? "ok" : "ko"}">${R[i] ? "tenue" : "non tenue"}</td></tr>`).join("")}</table></div></div>
    <ol class="fi-c">${d.cartes(S.m, e, S).map(([t, x]) => `<li><b>${esc(t)}</b><p>${x}</p></li>`).join("")}</ol>`;
  document.getElementById("fi-n").oninput = (ev) => { S.noms = ev.target.value; garde(); };
}
async function envoyer() {
  const p = points(), note = Math.round(total() * 2) / 2, B = lire(CLE("notes")) || {}, z = () => document.getElementById("df-env"), dire = (t) => { if (z()) z().textContent = t; };
  if (S.envoye != null && note <= S.envoye) return dire(`Note : ${nf(note)} / 20.`); S.envoye = note; garde(); if (B[d.id] == null || note > B[d.id]) { B[d.id] = note; garder(CLE("notes"), B); }
  if (!(window.SIP && SIP.ecrire && sess())) return dire(`Note : ${nf(note)} / 20. Connecte-toi au site pour qu'elle parte au professeur.`);
  const e = meilleur(), NOM = { comprendre: "Comprendre", cahier: "Cahier des charges", demarche: "Démarche d'essais", raconter: "Raconter" };
  try { const ok = await SIP.ecrire("enregistrer", { module: "2si-defi-" + d.id, titre: "Défi : " + d.titre, type: "externe", score: note, score_max: 20, duree_s: Math.min(14400, Math.round((Date.now() - S.debut) / 1000)), details: Object.entries(p).map(([k, x]) => ({ q: NOM[k], rep: k === "cahier" ? d.resume(e.c).replace(/<[^>]+>/g, "") : k === "demarche" ? S.essais.length + " essais" : "", attendu: "", pts: x[0], bareme: x[1], erreurs: x[0] === x[1] ? 0 : 1 })) });
    dire(`Note : ${nf(note)} / 20. ${ok ? "Elle est dans le suivi du professeur." : "Elle partira dès que le réseau revient."}`); } catch (x) { dire(`Note : ${nf(note)} / 20. Elle n'a pas pu partir : reconnecte-toi au site.`); }
}

/* =================================================================== la navigation */
function route() { const h = location.hash.replace(/^#\/?/, "").split("/"); if (!h[0]) { d = null; S = null; accueil(); } else ouvrir(h[0], h[1]); }
function demarrer() { window.addEventListener("hashchange", route); route(); notesCompte(); }
D.etat = () => S; D.points = () => (S ? points() : null);          // pour les vérifications automatiques
})();
