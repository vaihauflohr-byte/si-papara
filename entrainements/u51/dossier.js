/* =====================================================================
   SI Papara — BTS, U51 : le dossier sur table (22 décembre 2026)
   Page entrainements/bts-dossier.html ; contenu dans contenu/dossiers-u51.js ; images dans entrainements/u52/images.js.
   Cinq documents à gauche, sept questions à droite, une seule réponse par question, corrigée tout de suite. Note sur 20,
   envoyée dans le suivi du professeur : module « u51-dossier-<id> », type « externe ».
   ===================================================================== */
(function () {
"use strict";
const X = window.DOSSIERS_U51, app = document.getElementById("app");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = (x, d = 1) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d });
const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };
const sess = () => { try { return window.SIP && SIP.session && SIP.session.get(); } catch (e) { return null; } };
const CLE = (k) => "u51:" + ((sess() || {}).nom || "local") + ":" + k;
const melange = (L) => { const a = L.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rangs = (n) => melange(Array.from({ length: n }, (_, i) => i));
const DOCS = [["message", "Le message"], ["plaque", "La plaque"], ["notice", "La notice"], ["schema", "Le schéma"], ["carnet", "Le carnet"]], NOMDOC = Object.fromEntries(DOCS);
const TITRES = ["B0", "B1", "B2", "BC", "BR"];
const QS = [["demande", "La demande", 1], ["valeurs", "Quatre valeurs", 4], ["regles", "La notice", 2], ["contraintes", "Les contraintes", 3], ["risques", "Les risques", 4], ["titres", "Les habilitations", 2], ["pistes", "Les hypothèses", 4]];

/* =================================================================== l'accueil */
function accueil() {
  const B = lire(CLE("notes")) || {};
  app.innerHTML = `<header class="tete"><h1>Dossier sur table</h1><p>Avant de toucher à un système, on lit. La demande du client, la plaque, la notice, le schéma, le carnet : sept questions pour préparer ton diagnostic, comme au début du CCF U51.</p></header>
    <h2>Choisis un dossier <span class="discret">une heure conseillée, noté sur 20</span></h2>
    <div class="cas">${X.map((d) => `<a href="#/${d.id}">${U52.scene(d.scene)}<span class="t"><b>${esc(d.titre)}</b><p>${esc(d.sujet)}</p><span class="bas"><span>${B[d.id] == null ? "Ouvrir le dossier" : "Recommencer"}</span>${B[d.id] == null ? "" : `<span class="note">${nf(B[d.id])} / 20</span>`}</span></span></a>`).join("")}</div>
    <h2>Comment lire un dossier</h2>
    <div class="cas">${[["loupe", "Le message d'abord", "Que veut le client, depuis quand, et qu'est-ce qu'il ne veut surtout pas ?"], ["mesure", "Puis les nombres", "Chaque valeur a un document et une unité. Note les deux : on te demandera d'où elle vient."], ["horloge", "Enfin le carnet", "Ce qui a changé juste avant la panne est la première piste."]].map(([i, t, x]) => `<div class="bloc" style="padding:16px 18px;display:grid;grid-template-columns:54px minmax(0,1fr);gap:0 14px;align-items:center">${(i === "loupe" ? U52.ic("signature", "bleu") : U52.ic(i, "bleu")).replace("<svg ", '<svg style="--c:var(--vg-bleu);width:54px;height:54px" ')}<span><b style="font:700 1.25rem/1.15 var(--f-disp)">${t}</b><br><span class="discret">${x}</span></span></div>`).join("")}</div>`;
  window.scrollTo(0, 0);
}
async function notesCompte() {   // les notes obtenues sur un autre appareil
  try { const s = sess(); if (!s || s.apercu || !SIP.api || !SIP.api.etat) return; const e = await SIP.api.etat(), B = lire(CLE("notes")) || {}; let neuf = false;
    ((e && e.historique) || []).forEach((h) => { const m = /^u51-dossier-(.+)$/.exec(h.module || ""); if (!m) return; const x = Math.round(200 * Number(h.score) / (Number(h.score_max) || 20)) / 10; if (B[m[1]] == null || x > B[m[1]]) { B[m[1]] = x; neuf = true; } });
    if (neuf) { garder(CLE("notes"), B); if (!R) accueil(); } } catch (e) { /* hors ligne */ }
}

/* =================================================================== un dossier */
let R = null;
function ouvrir(id) {
  const d = X.find((x) => x.id === id); if (!d) { location.hash = "#/"; return; }
  R = { d, k: 0, doc: "message", pts: [], rep: [], lignes: new Set(), vu: false, debut: Date.now(), o: { demande: rangs(3), contraintes: rangs(6), risques: rangs(4), prot: rangs(4), pistes: rangs(4), premier: rangs(3) } };
  rendre(); window.scrollTo(0, 0);
}
function rendre() {
  app.innerHTML = `<a class="fil" href="#/">← Tous les dossiers</a><div class="tete"><h1 style="font-size:clamp(1.6rem,3.6vw,2.3rem)">${esc(R.d.titre)}</h1></div>
    <div class="du" style="margin-top:12px"><section class="du-docs" aria-label="Le dossier"><div class="du-onglets" role="tablist" id="onglets"></div><div class="du-page" id="page" role="tabpanel" tabindex="0"></div></section><section class="du-q" id="q"></section></div>`;
  page(); question();
}
/* ---------- les documents ---------- */
function page() {
  const D = R.d.docs, z = document.getElementById("page");
  document.getElementById("onglets").innerHTML = DOCS.map(([k, t]) => `<button type="button" role="tab" data-doc="${k}" aria-selected="${k === R.doc}">${t.replace(/^(Le|La) (.)/, (m, a, b) => b.toUpperCase())}</button>`).join("");
  z.innerHTML = { message: () => `<h2>${esc(D.message.de)}</h2><div class="lettre">${esc(D.message.texte)}</div>`,
    plaque: () => `<h2>La plaque</h2><div class="plaque"><b>${esc(D.plaque.nom)}</b><dl>${D.plaque.L.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl></div>`,
    notice: () => { const choix = QS[R.k] && QS[R.k][0] === "regles", fait = R.rep[2]; return `<h2>La notice, extrait</h2><ol class="notice">${D.notice.map((l, i) => { const cl = fait ? (R.d.regles.includes(i) ? "oui" : fait.includes(i) ? "non" : "") : ""; return `<li>${choix && !R.vu ? `<button type="button" data-ligne="${i}" aria-pressed="${R.lignes.has(i)}">${esc(l)}</button>` : `<span class="${cl}">${esc(l)}</span>`}</li>`; }).join("")}</ol>`; },
    schema: () => `<h2>Le schéma de principe</h2><div style="overflow-x:auto">${schema(D.schema)}</div>`,
    carnet: () => `<h2>Le carnet de maintenance</h2><table class="carnet"><thead><tr><th>Date</th><th>Travail</th><th>Remarque</th></tr></thead><tbody>${D.carnet.map((l) => `<tr>${l.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` }[R.doc]();
  z.scrollTop = 0;
}
function schema(S) {
  const W = 520, haut = 34, L = S.B.length, H = haut + L * 62 + 84; let s = `<line x1="16" y1="${haut - 14}" x2="16" y2="${haut + L * 62 - 26}" stroke="currentColor" stroke-width="3"/><text x="26" y="${haut - 12}" font-size="12.5" fill="var(--ink-2)">réseau 3 × 400 V</text>`;
  S.B.forEach((b, i) => { const y = haut + 16 + i * 62, n = b.length, w0 = 62, g = 20, wf = W - 44 - (n - 1) * (w0 + g) - 0; let x = 36; s += `<line x1="16" y1="${y}" x2="${W - 20}" y2="${y}" stroke="currentColor" stroke-width="1.6"/>`;
    const larg = b.map((t) => Math.max(w0, t.length * 7.4 + 18)), tot = larg.reduce((a, c) => a + c, 0), esp = Math.max(8, (W - 52 - tot) / Math.max(1, n - 1)), k = Math.min(1, (W - 52 - 8 * (n - 1)) / tot);
    b.forEach((t, j) => { const w = larg[j] * k, der = j === n - 1; s += `<rect x="${x}" y="${y - 17}" width="${w}" height="34" rx="${der ? 17 : 4}" fill="${der ? "color-mix(in srgb,var(--accent) 16%,var(--paper))" : "var(--paper)"}" stroke="currentColor" stroke-width="1.8"/><text x="${x + w / 2}" y="${y + 4.5}" font-size="${Math.min(13, 13 * k)}" font-weight="600" text-anchor="middle" fill="currentColor">${esc(t)}</text>`; x += w + esp; }); });
  const y0 = haut + L * 62 + 22; s += `<text x="16" y="${y0 - 8}" font-size="12.5" fill="var(--ink-2)">la commande</text>`; const lc = (W - 32 - 16) / 3;
  S.C.forEach((t, i) => { const m = /^(.{8,}?)\s(.+)$/.exec(t), LL = t.length > 19 ? (() => { const M = t.split(" "); let a = ""; while (M.length && (a + " " + M[0]).length < 17) a = (a + " " + M.shift()).trim(); return [a, M.join(" ")]; })() : [t]; s += `<rect x="${16 + i * (lc + 8)}" y="${y0}" width="${lc}" height="42" rx="4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="5 4"/>` + LL.map((x, j) => `<text x="${16 + i * (lc + 8) + lc / 2}" y="${y0 + 25 + (j - (LL.length - 1) / 2) * 15}" font-size="12.5" text-anchor="middle" fill="currentColor">${esc(x)}</text>`).join(""); });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schéma de principe : ${esc(S.B.map((b) => b.join(", puis ")).join(" ; "))}. Commande : ${esc(S.C.join(", "))}." style="display:block;width:100%;min-width:440px;height:auto;font-family:var(--f-body)">${s}</svg>`;
}
/* ---------- les questions ---------- */
const pasHTML = () => `<div class="pas" aria-hidden="true">${QS.map((q, i) => `<i class="${R.pts[i] == null ? (i === R.k ? "ici" : "") : R.pts[i] === q[2] ? "v" : R.pts[i] > 0 ? "m" : "r"}"></i>`).join("")}</div>`;
const temps = () => { const m = Math.floor((Date.now() - R.debut) / 60000); return m < 1 ? "" : `${m} min`; };
function question() {
  const [k, t, p] = QS[R.k], d = R.d, o = R.o, z = document.getElementById("q"); R.vu = false;
  const corps = {
    demande: () => `<p>Quelle phrase résume le mieux ce que demande le client ?</p><div class="rep">${o.demande.map((i) => `<button type="button" data-dem="${i}">${esc(d.demande[i])}</button>`).join("")}</div>`,
    valeurs: () => `<p>Écris chaque valeur, et dis dans quel document tu l'as trouvée.</p><table class="va"><tbody>${d.valeurs.map((v, i) => `<tr><th scope="row"><label for="v${i}">${esc(v.q)}</label></th><td><input id="v${i}" data-va="${i}" autocomplete="off" placeholder="${esc(v.u)}"></td><td><select data-vd="${i}" aria-label="Document de la valeur ${i + 1}"><option value="">document…</option>${DOCS.map(([a, b]) => `<option value="${a}">${b}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table>`,
    regles: () => `<p>Dans la notice, touche les <b>deux règles</b> qui comptent le plus pour cette panne.</p><p class="discret" id="nb-l"></p>`,
    contraintes: () => `<p>Coche les <b>trois contraintes</b> à respecter pendant ton intervention.</p><div class="coches">${o.contraintes.map((i) => `<label data-co="${i}"><input type="checkbox" value="${i}"><span>${esc(d.contraintes[i][0])}</span></label>`).join("")}</div>`,
    risques: () => `<p>Pour chaque risque, choisis ce qui protège le mieux.</p><div class="lie">${o.risques.map((i) => `<div data-ri="${i}"><b>${esc(d.risques[i][0])}</b><select aria-label="${esc(d.risques[i][0])}"><option value="">choisir…</option>${o.prot.map((j) => `<option value="${j}">${esc(d.risques[j][1])}</option>`).join("")}</select></div>`).join("")}</div>`,
    titres: () => `<p>Quel titre d'habilitation faut-il pour chaque opération ?</p><div class="lie">${d.titres.map((x, i) => `<div data-ti="${i}"><b>${esc(x[0])}</b><select aria-label="${esc(x[0])}"><option value="">choisir…</option>${TITRES.map((a) => `<option>${a}</option>`).join("")}</select></div>`).join("")}</div>`,
    pistes: () => { const M = d.pistes.map((x) => x[1]).concat(d.leurre); return `<p>Trois hypothèses. Pour chacune, quelle mesure ou quel contrôle permet de trancher ?</p><div class="lie">${d.pistes.map((x, i) => `<div data-pi="${i}"><b>${esc(x[0])}</b><select aria-label="${esc(x[0])}"><option value="">choisir…</option>${o.pistes.map((j) => `<option value="${j}">${esc(M[j])}</option>`).join("")}</select></div>`).join("")}</div><p style="margin:16px 0 8px"><b>Laquelle vérifies-tu en premier ?</b></p><div class="coches">${o.premier.map((i) => `<label data-pr="${i}"><input type="radio" name="premier" value="${i}"><span>${esc(d.pistes[i][0])}</span></label>`).join("")}</div>`; }
  }[k]();
  z.innerHTML = `${pasHTML()}<div class="du-tete"><span>Question ${R.k + 1} sur ${QS.length}</span><span>${temps() ? temps() + ", " : ""}${p} point${p > 1 ? "s" : ""}</span></div><h2>${t}</h2>${corps}<div id="apres">${k === "demande" ? "" : `<div class="barre"><button type="button" class="btn plein" id="b-val">Valider</button><span class="pts" id="manque" style="color:var(--bad);font-weight:500"></span></div>`}</div>`;
  if (k === "regles") { R.doc = "notice"; page(); majLignes(); } else page();
}
const majLignes = () => { const z = document.getElementById("nb-l"); if (z) z.textContent = R.lignes.size === 2 ? "Deux règles choisies." : R.lignes.size > 2 ? "Garde seulement deux règles." : `${R.lignes.size} règle${R.lignes.size > 1 ? "s" : ""} choisie${R.lignes.size > 1 ? "s" : ""} sur 2.`; };
const norme = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\./g, ",").replace(/(ma|mω|mohm|a|mm|°c|h|ω)$/i, "").replace(/\s+/g, " ").trim();
function juste(v, r) { const a = norme(v), brut = String(v || "").toLowerCase().replace(/\s+/g, " ").trim(); if (!a && !brut) return false; return r.some((x) => norme(x) === a || x.toLowerCase() === brut || (/^\d+(,\d+)?$/.test(x) && parseFloat(a.replace(",", ".")) === parseFloat(x.replace(",", ".")) && /^\d+(,\d+)?$/.test(a))); }
function valider(choix) {
  const [k, , bareme] = QS[R.k], d = R.d, manque = (m) => { const z = document.getElementById("manque"); if (z) z.textContent = m; }; let p = 0, dit = "", rep, att;
  if (k === "demande") { p = choix === 0 ? 1 : 0; rep = d.demande[choix]; att = d.demande[0]; document.querySelectorAll("[data-dem]").forEach((b) => { b.disabled = true; const i = +b.dataset.dem; if (i === 0) b.classList.add("b2"); else if (i === choix) b.classList.add("b0"); }); dit = "On garde le problème, l'objectif et la contrainte du client. Une solution toute prête n'est pas une demande."; }
  if (k === "valeurs") { const V = d.valeurs.map((v, i) => [document.querySelector(`[data-va="${i}"]`), document.querySelector(`[data-vd="${i}"]`)]); if (V.some(([a, b]) => !a.value.trim() || !b.value)) return manque("Il manque une valeur ou un document.");
    rep = d.valeurs.map((v, i) => `${v.q} : ${V[i][0].value} (${NOMDOC[V[i][1].value]})`).join(" ; "); att = d.valeurs.map((v) => `${v.r[0]} ${v.u} (${NOMDOC[v.d]})`).join(" ; ");
    d.valeurs.forEach((v, i) => { const [a, b] = V[i], j = juste(a.value, v.r), s = b.value === v.d; p += (j ? 0.5 : 0) + (s ? 0.5 : 0); a.classList.add(j ? "oui" : "non"); b.classList.add(s ? "oui" : "non"); a.disabled = b.disabled = true; if (!j) a.insertAdjacentHTML("afterend", `<small>${esc(v.r[0])} ${esc(v.u.startsWith("(") ? "" : v.u)}</small>`); if (!s) b.insertAdjacentHTML("afterend", `<small>${NOMDOC[v.d]}</small>`); }); dit = "Une valeur sans sa source ne vaut rien devant un client : il doit pouvoir la vérifier."; }
  if (k === "regles") { if (R.lignes.size !== 2) return manque("Choisis deux règles dans la notice."); rep = [...R.lignes]; p = rep.filter((i) => d.regles.includes(i)).length; dit = d.pourquoiR; R.rep[2] = rep; }
  if (k === "contraintes") { const C = [...document.querySelectorAll(".coches input:checked")].map((x) => +x.value); if (C.length !== 3) return manque(`Coche trois contraintes (${C.length} pour l'instant).`); p = C.filter((i) => d.contraintes[i][1]).length; rep = C.map((i) => d.contraintes[i][0]).join(" ; "); att = d.contraintes.filter((x) => x[1]).map((x) => x[0]).join(" ; ");
    document.querySelectorAll("[data-co]").forEach((l) => { const i = +l.dataset.co, ok = d.contraintes[i][1], c = C.includes(i); l.querySelector("input").disabled = true; if (c) l.classList.add(ok ? "oui" : "non"); else if (ok) l.classList.add("oubli"); }); dit = "Une contrainte vient du client, de la notice ou de la sécurité. Les autres phrases n'étaient écrites nulle part."; }
  const listes = (sel, attr, bon) => { const L = [...document.querySelectorAll(sel)]; if (L.some((x) => !x.querySelector("select").value)) return null; return L.map((x) => { const i = +x.dataset[attr], s = x.querySelector("select"), ok = String(s.value) === String(bon(i)); s.disabled = true; s.classList.add(ok ? "oui" : "non"); return [i, s.value, ok, s, x]; }); };
  if (k === "risques") { const L = listes("[data-ri]", "ri", (i) => i); if (!L) return manque("Il reste un risque sans protection."); p = L.filter((x) => x[2]).length; L.filter((x) => !x[2]).forEach((x) => x[4].insertAdjacentHTML("beforeend", `<small>${esc(d.risques[x[0]][1])}</small>`)); rep = L.map((x) => `${d.risques[x[0]][0]} → ${d.risques[+x[1]][1]}`).join(" ; "); att = d.risques.map((x) => x.join(" → ")).join(" ; "); dit = "On cherche d'abord à supprimer le danger, puis à protéger tout le monde, et seulement après à équiper chacun."; }
  if (k === "titres") { const L = listes("[data-ti]", "ti", (i) => d.titres[i][1]); if (!L) return manque("Il reste une opération sans titre."); p = L.filter((x) => x[2]).length; L.forEach((x) => x[4].insertAdjacentHTML("beforeend", `<small style="color:var(--${x[2] ? "ink-2" : "good"});font-weight:${x[2] ? 400 : 600}">${x[2] ? "" : d.titres[x[0]][1] + ". "}${esc(d.titres[x[0]][2])}</small>`)); rep = L.map((x) => `${d.titres[x[0]][0]} : ${x[1]}`).join(" ; "); att = d.titres.map((x) => x[1]).join(" ; "); dit = ""; }
  if (k === "pistes") { const c = document.querySelector('[name="premier"]:checked'), vides = [...document.querySelectorAll("[data-pi] select")].some((s) => !s.value); if (vides || !c) return manque("Réponds aux trois hypothèses, et dis par laquelle tu commences."); const L = listes("[data-pi]", "pi", (i) => i), M = d.pistes.map((x) => x[1]).concat(d.leurre), pr = +c.value, ok = pr === d.premier[0]; p = L.filter((x) => x[2]).length + (ok ? 1 : 0);
    L.filter((x) => !x[2]).forEach((x) => x[4].insertAdjacentHTML("beforeend", `<small>${esc(d.pistes[x[0]][1])}</small>`)); document.querySelectorAll("[data-pr]").forEach((l) => { const i = +l.dataset.pr; l.querySelector("input").disabled = true; if (i === d.premier[0]) l.classList.add(i === pr ? "oui" : "oubli"); else if (i === pr) l.classList.add("non"); }); rep = L.map((x) => `${d.pistes[x[0]][0]} → ${M[+x[1]]}`).join(" ; ") + ` ; en premier : ${d.pistes[pr][0]}`; att = d.pistes.map((x) => x.join(" → ")).join(" ; ") + ` ; en premier : ${d.pistes[d.premier[0]][0]}`; dit = d.premier[1]; }
  R.pts[R.k] = p; if (k === "regles") { R.txt = R.txt || {}; R.txt[2] = [rep.map((i) => d.docs.notice[i]).join(" ; "), d.regles.map((i) => d.docs.notice[i]).join(" ; ")]; R.vu = true; page(); } else { R.txt = R.txt || {}; R.txt[R.k] = [rep, att]; }
  document.querySelector("#q .pas").outerHTML = pasHTML();
  document.getElementById("apres").innerHTML = `${dit ? `<p class="pourquoi">${esc(dit)}</p>` : ""}<div class="barre"><button type="button" class="btn plein" id="b-suite">${R.k + 1 < QS.length ? "Question suivante" : "Voir mon bilan"}</button><span class="pts" style="color:var(--${p === bareme ? "good" : p ? "warn" : "bad"})">${nf(p)} / ${bareme}</span></div>`;
  document.getElementById("b-suite").focus({ preventScroll: true });
}
async function bilan() {
  const d = R.d, note = R.pts.reduce((a, b) => a + b, 0), min = Math.max(1, Math.round((Date.now() - R.debut) / 60000)), B = lire(CLE("notes")) || {}; if (B[d.id] == null || note > B[d.id]) { B[d.id] = note; garder(CLE("notes"), B); }
  const suiv = X[X.indexOf(d) + 1], faible = QS.map((q, i) => [q, R.pts[i] / q[2]]).sort((a, b) => a[1] - b[1])[0];
  const envoi = { module: "u51-dossier-" + d.id, titre: "U51 · Dossier sur table : " + d.titre, type: "externe", score: note, score_max: 20, duree_s: Math.round((Date.now() - R.debut) / 1000), details: QS.map((q, i) => ({ q: q[1], rep: R.txt[i][0], attendu: R.txt[i][1], pts: R.pts[i], bareme: q[2], erreurs: R.pts[i] === q[2] ? 0 : 1 })) };
  app.innerHTML = `<a class="fil" href="#/">← Tous les dossiers</a><header class="tete"><h1>${esc(d.titre)}</h1></header>
    <section class="bilan" style="margin-top:12px"><div class="anneau" style="--v:${note * 5};--cn:var(--${note >= 16 ? "good" : note >= 10 ? "accent" : "warn"})"><div>${nf(note)}<small>sur 20</small></div></div><div><ul class="lignes">${QS.map((q, i) => `<li><span>${q[1]}</span><b>${nf(R.pts[i])} / ${q[2]}</b></li>`).join("")}</ul><p class="discret" style="margin:10px 0 0">${min} min${min <= 60 ? "" : ", l'heure est dépassée"}. <span id="envoi"></span></p></div></section>
    ${faible[1] < 1 ? `<p class="pourquoi"><b>À retravailler : ${faible[0][1].toLowerCase()}.</b> ${{ demande: "Relis le message en cherchant trois choses : le problème, l'objectif, ce qu'il ne faut pas gêner.", valeurs: "Demande-toi d'abord quel document parle de ça, puis cherche la ligne.", regles: "Une règle compte si elle change ton travail aujourd'hui.", contraintes: "Une contrainte se retrouve dans un document : montre la phrase.", risques: "Associe chaque danger à ce qui l'empêche d'arriver.", titres: "B0 : pas d'électricité. B1 : exécute. B2 : dirige. BC : consigne. BR : dépanne et mesure.", pistes: "Une bonne mesure dit oui ou non à une hypothèse, et à elle seule." }[faible[0][0]]}</p>` : ""}
    <div class="barre"><button type="button" class="btn plein" id="b-refaire">Recommencer ce dossier</button>${suiv ? `<a class="btn" href="#/${suiv.id}">Dossier suivant</a>` : ""}<a class="btn" href="schemas.html#depannages">Trouver une panne en vrai</a></div>`;
  R.fini = true; window.scrollTo(0, 0); const z = document.getElementById("envoi");
  if (!(window.SIP && SIP.ecrire && sess())) { z.textContent = "Connecte-toi au site pour que ta note parte au professeur."; return; }
  try { const ok = await SIP.ecrire("enregistrer", envoi); z.textContent = ok ? "Ta note est dans le suivi du professeur." : "Note gardée : elle partira dès que le réseau revient."; } catch (e) { z.textContent = "La note n'a pas pu partir : reconnecte-toi au site."; }
}
app.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || !R) return;
  if (b.dataset.doc) { R.doc = b.dataset.doc; page(); document.querySelector(`[data-doc="${R.doc}"]`).focus({ preventScroll: true }); return; }
  if (b.dataset.ligne != null) { const i = +b.dataset.ligne; R.lignes.has(i) ? R.lignes.delete(i) : R.lignes.add(i); b.setAttribute("aria-pressed", R.lignes.has(i)); majLignes(); return; }
  if (b.dataset.dem != null) return valider(+b.dataset.dem);
  if (b.id === "b-val") return valider();
  if (b.id === "b-suite") { R.k++; if (R.k >= QS.length) return bilan(); question(); const q = document.getElementById("q"); if (q.getBoundingClientRect().top < 0) { q.style.scrollMarginTop = window.innerWidth <= 980 ? "44vh" : "84px"; q.scrollIntoView({ block: "start" }); } return; }
  if (b.id === "b-refaire") return ouvrir(R.d.id);
});
app.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("[data-va]")) { e.preventDefault(); const L = [...document.querySelectorAll("[data-va],[data-vd]")], i = L.indexOf(e.target); if (L[i + 1]) L[i + 1].focus(); } });
function route() { const h = location.hash.replace(/^#\/?/, ""); R = null; if (h) ouvrir(h); else accueil(); }
window.addEventListener("hashchange", route);
window.U51 = { etat: () => R };                                                                             // pour les vérifications automatiques
route(); notesCompte();
})();
