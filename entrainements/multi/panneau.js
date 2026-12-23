/* =====================================================================
   SI Papara — modèle multiphysique : la palette, les réglages, les menus et les fichiers (22 décembre 2026)
   ===================================================================== */
(function (SIP) {
"use strict";
const MP = SIP.MP, LIB = MP.lib, DOM = MP.DOM, E = MP.E, BE = SIP.BE, esc = BE.esc, $ = (q) => document.querySelector(q), tel = () => window.innerWidth < 980;
const image = (t, c) => `<svg viewBox="-37 -25 74 50" class="mi c-${LIB[t].cat}${c ? " " + c : ""}" aria-hidden="true">${LIB[t].img}</svg>`;
MP.image = image;
const trait = (d) => `<svg viewBox="0 0 54 16" class="leg" aria-hidden="true"><path d="${MP.formePort(d)}" transform="translate(9 8)" class="mp ${d} br"/>${MP.traitLien(d, "M18 8H52")}</svg>`;

/* ---------- un mot à l'élève, au-dessus de la feuille ---------- */
let minuterie = 0;
MP.dire = function (t, c) { const z = $("#mp-dit"); clearTimeout(minuterie); if (!t) { z.hidden = true; return; } z.hidden = false; z.className = "mp-dit " + (c || ""); z.innerHTML = `<span>${t}</span><button type="button" aria-label="Fermer">×</button>`; z.querySelector("button").onclick = () => (z.hidden = true); minuterie = setTimeout(() => (z.hidden = true), Math.max(6000, t.length * 75)); };

/* ---------- la palette ---------- */
function palette() {
  const z = $("#mp-pal");
  z.innerHTML = `<p class="pal-aide">Choisis un composant : il se pose sur la feuille. S'il y en a un de sélectionné, il s'y relie tout seul.</p>` + MP.CATS.map(([k, nom]) => `<div class="pal-cat"><h3>${nom}</h3><div class="pal-g">${Object.keys(LIB).filter((t) => LIB[t].cat === k).map((t) => `<button type="button" class="pal-b" data-t="${t}" title="${esc(LIB[t].nom + " : " + LIB[t].quoi)}">${image(t)}<span>${esc(LIB[t].court || LIB[t].nom)}</span></button>`).join("")}</div></div>`).join("");
  z.querySelectorAll("[data-t]").forEach((b) => {
    let g = null, fant = null; const fin = () => { if (fant) fant.remove(); fant = null; g = null; };
    b.addEventListener("pointerdown", (e) => { g = { x: e.clientX, y: e.clientY, souris: e.pointerType === "mouse" }; if (g.souris) b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", (e) => { if (!g || !g.souris) return; if (!fant && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 6) { fant = document.createElement("div"); fant.className = "pal-fant"; fant.innerHTML = image(b.dataset.t); document.body.append(fant); } if (fant) { fant.style.left = e.clientX + "px"; fant.style.top = e.clientY + "px"; } });
    b.addEventListener("pointerup", (e) => { if (fant) { const r = $("#mp-svg").getBoundingClientRect(); if (e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom) { const v = E.vue; MP.ajouter(b.dataset.t, { x: (e.clientX - r.left - v.x) / v.z, y: (e.clientY - r.top - v.y) / v.z }); g.fait = 1; b.dataset.pose = "1"; } fin(); } else g = null; });
    b.addEventListener("pointercancel", fin); b.addEventListener("click", () => { if (b.dataset.pose) { delete b.dataset.pose; return; } poser(b.dataset.t); });
  });
}
// un clic dans la palette : à la suite du composant choisi, s'il lui reste un port qui convient ; sinon au milieu
function poser(t) {
  let port = null; if (E.sel && E.sel.t === "c") { const c = MP.comp(E.sel.id), P = Object.entries(LIB[c.type].ports), ok = (k) => MP.portsPour(t, c.id + "." + k).length; port = (P.find(([k, q]) => q.c === "d" && ok(k) && !MP.relies(c.id + "." + k).length) || P.find(([k]) => ok(k) && !MP.relies(c.id + "." + k).length) || P.find(([k, q]) => ok(k) && q.d !== "si") || [])[0]; if (port) port = c.id + "." + port; }
  MP.ajouter(t, { port }); if (tel()) feuilleTel(null);
}

/* ---------- le menu d'un « + » : ce qui peut se brancher là ---------- */
MP.fermerMenus = () => { document.querySelectorAll(".mp-menu").forEach((m) => m.remove()); };
MP.menuPlus = function (port, p) {
  MP.fermerMenus(); const q = MP.portDe(port), L = Object.keys(LIB).filter((t) => MP.portsPour(t, port).length), e = MP.placeDe(port) || MP.endroit(port), face = e.u ? (e.u > 0 ? "g" : "d") : "";
  // d'abord ce qui se branche naturellement de ce côté : à droite une charge, à gauche une source ; les capteurs à la fin
  const f = (t) => (LIB[t].cat === "mes" ? 50 : 0) + (face && !MP.portsPour(t, port).some((k) => LIB[t].ports[k].c === face) ? 20 : 0) - (face === "d" && LIB[t].cat === "alim" ? 5 : 0), O = L.slice().sort((a, b) => f(a) - f(b));
  const m = document.createElement("div"); m.className = "mp-menu"; m.innerHTML = `<div class="mm-t">${trait(q.d)}<b>${q.d === "si" ? "Un signal" : DOM[q.d].eff + " et " + DOM[q.d].flux.toLowerCase()}</b></div><div class="pal-g">${O.map((t) => `<button type="button" class="pal-b" data-t="${t}" title="${esc(LIB[t].quoi)}">${image(t)}<span>${esc(LIB[t].court || LIB[t].nom)}</span></button>`).join("")}</div>`;
  const v = $(".mp-vue"); v.append(m); const r = v.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight; const cote = p[0] + 24 + w < r.width; m.style.left = Math.max(8, cote ? p[0] + 24 : Math.min(r.width - w - 8, p[0] - w / 2)) + "px"; m.style.top = Math.max(8, Math.min(r.height - h - 8, cote ? p[1] - 60 : p[1] + 20)) + "px";
  m.addEventListener("pointerdown", (e) => e.stopPropagation()); m.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { MP.fermerMenus(); MP.ajouter(b.dataset.t, { port }); })); const un = m.querySelector("[data-t]"); if (un && !tel()) un.focus();
};

/* ---------- le panneau de droite ---------- */
const val = (y) => (E.R && y ? y[Math.min(E.R.n - 1, E.j == null ? E.R.n - 1 : E.j)] : null);
const suivi = (k) => E.traces.some((t) => t.k === k);
// une ligne de mesure : son nom, sa valeur à l'instant montré, et le bouton qui trace sa courbe
function mesure(k, nom, court) { const c = MP.courbe(k); if (!c) return ""; const v = val(c.y), im = (E.mission && MP.lectureCachee && MP.lectureCachee(k)); return `<button type="button" class="ms" data-k="${esc(k)}" aria-pressed="${suivi(k)}"><span class="ms-n">${esc(nom || c.nom)}</span><b>${im ? "?" : MP.nb(Math.abs(v) < 1e-9 ? 0 : v, 3)}</b><span class="ms-u">${c.u}</span><i aria-hidden="true"><svg viewBox="0 0 20 14"><path d="M1 12C6 12 6 3 11 3S15 6 19 5"/></svg></i></button>`; }
function enTr(k) { const c = MP.courbe(k); if (!c || c.u !== "rad/s") return ""; return `<p class="ms-tr">soit ${MP.nb((val(c.y) * 30) / Math.PI, 3)} tr/min</p>`; }
function brancherMesures(z) { z.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => { const k = b.dataset.k, i = E.traces.findIndex((t) => t.k === k); if (i >= 0) E.traces.splice(i, 1); else { E.traces.push({ k }); if (E.traces.length > 8) E.traces.shift(); } MP.garder(); MP.courbes(); MP.panneau(); if (tel() && i < 0) MP.dire("Courbe ajoutée.", "ok"); })); }
function champ(c, q, p) {
  const v = p[q.id], doute = q.doute && !MP.tait() ? q.doute(v, p) : "", verrou = E.mission && MP.verrou && MP.verrou(c, q.id);
  if (q.choix) return `<div class="ch"><label for="ch-${q.id}">${esc(q.nom)}</label><select id="ch-${q.id}" data-c="${q.id}"${verrou ? " disabled" : ""}>${q.choix.map(([a, t]) => `<option value="${a}"${a === v ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`;
  const curseur = !verrou && typeof v === "number" && v > 0 && !/^t\d?|^tm|^tp|^td|^c0$|^a$/.test(q.id);
  return `<div class="ch${doute ? " doute" : ""}"><label for="ch-${q.id}">${esc(q.nom)}</label><div class="ch-l"><input id="ch-${q.id}" data-p="${q.id}" type="text" inputmode="${/[\/e]/.test(String(v)) || q.frac || (v && Math.abs(v) < 1e-3) ? "text" : "decimal"}" autocomplete="off" value="${esc(q.frac ? MP.rapport(v) : MP.court(v))}"${verrou ? " readonly" : ""}><span>${q.u}</span></div>${curseur ? `<input type="range" data-r="${q.id}" min="-100" max="100" value="0" step="1" aria-label="${esc(q.nom)}, réglage au curseur" tabindex="-1">` : ""}${doute ? `<p class="ch-d">${doute}</p>` : q.aide ? `<p class="ch-a">${esc(q.aide)}</p>` : ""}</div>`;
}
MP.panneau = function () {
  const z = $("#mp-pan"), foc = document.activeElement && z.contains(document.activeElement) ? document.activeElement.id : null; if (!z) return; const s = E.sel; let h = "";
  if (s && s.t === "c" && MP.comp(s.id)) {
    const c = MP.comp(s.id), d = LIB[c.type], p = MP.valeurs(c), P = Object.entries(d.ports);
    h = `<div class="pn-t">${image(c.type)}<h2>${esc(d.nom)}</h2></div><p class="pn-q">${d.quoi}</p>${(d.par || []).map((q) => champ(c, q, p)).join("")}`;
    if (E.R) { const L = P.filter(([k]) => MP.relies(c.id + "." + k).length).map(([k, q]) => { const i = E.M.liens.findIndex((l) => l.includes(c.id + "." + k)); if (i < 0) return ""; const eff = MP.cleLien(i, "e"), flu = MP.cleLien(i, "f"); return q.d === "si" ? mesure("s:" + MP.cleLien(i, "x").slice(2), q.n) : `<h4>${trait(q.d)} ${esc(q.n)}</h4>` + mesure(eff, DOM[q.d].eff) + mesure(flu, DOM[q.d].flux) + (q.d === "ro" ? enTr(flu) : "") + (q.d === "th" ? "" : mesure(MP.cleLien(i, "p"), "Puissance")); }).join(""); const I = (d.mes || []).map((m, k) => mesure(`mes:${c.id}:${k}`, m.nom)).join(""), rd = rendement(c); h += `<div class="pn-m"><h3>Mesures <small>${E.j == null ? "à la fin" : "à " + MP.nb(E.R.t[Math.min(E.j, E.R.n - 1)], 3) + " s"}</small></h3>${L}${I ? `<h4>Dans le bloc</h4>${I}` : ""}${rd != null ? `<p class="ms-rd">Rendement : <b>${MP.nb(100 * rd, 3)} %</b></p>` : ""}</div>`; }
    h += `<details class="pn-l"><summary>Ce que calcule ce bloc</summary><p class="loi">${d.loi}</p></details><div class="pn-b"><button type="button" class="btn sec" data-a="double">Dupliquer</button><button type="button" class="btn sec" data-a="tourne">Retourner</button><button type="button" class="btn sec" data-a="suppr">Supprimer</button></div>`;
  } else if (s && s.t === "l" && E.M.liens[s.i]) {
    const l = E.M.liens[s.i], q = MP.portDe(l[0]), D = DOM[q.d], a = MP.comp(l[0].split(".")[0]), b = MP.comp(l[1].split(".")[0]);
    h = `<div class="pn-t">${trait(q.d)}<h2>${q.d === "si" ? "Lien d'information" : "Lien de puissance"}</h2></div><p class="pn-q">${esc(MP.nomDe(a))} → ${esc(MP.nomDe(b))}. ${q.d === "si" ? "Il transporte un nombre, pas de puissance." : `${D.nom.charAt(0).toUpperCase() + D.nom.slice(1)} : un effort (${D.eff.toLowerCase()}) et un flux (${D.flux.toLowerCase()}).${q.d === "th" ? "" : ` Leur produit est la puissance : P = ${D.e}·${D.f}.`}`}</p>`;
    h += E.R ? `<div class="pn-m">${q.d === "si" ? mesure("s:" + MP.cleLien(s.i, "x").slice(2), "Signal") : mesure(MP.cleLien(s.i, "e"), D.eff) + mesure(MP.cleLien(s.i, "f"), D.flux) + (q.d === "ro" ? enTr(MP.cleLien(s.i, "f")) : "") + (q.d === "th" ? "" : mesure(MP.cleLien(s.i, "p"), "Puissance"))}</div><p class="ch-a">Touche une ligne pour tracer sa courbe.</p>` : `<p class="ch-a">Lance la simulation pour lire ses valeurs.</p>`;
    h += `<div class="pn-b"><button type="button" class="btn sec" data-a="suppr">Supprimer le lien</button></div>`;
  } else {
    const dt = MP.doutes(), pb = E.M.comps.length ? MP.diagnostic() : [];
    h = `<div class="ch"><label for="pn-titre">Titre du modèle</label><input id="pn-titre" type="text" value="${esc(E.M.titre)}" maxlength="70"></div><div class="ch"><label for="pn-duree">Durée simulée</label><div class="ch-l"><input id="pn-duree" type="text" inputmode="decimal" autocomplete="off" placeholder="${E.D ? "auto : " + MP.court(E.D) : "automatique"}" value="${E.M.duree ? MP.court(E.M.duree) : ""}"><span>s</span></div><p class="ch-a">Vide : le site choisit la durée où tout se stabilise.${E.D >= 600 ? ` ${MP.nb(E.D / 3600, 3)} h.` : ""}</p></div>`;
    if (dt.length || pb.length) h += `<div class="pn-dt"><h3>À vérifier</h3><ul>${dt.map((x) => `<li><button type="button" data-va="${x.id}">${x.t}</button></li>`).join("")}${pb.map((x) => `<li>${x}</li>`).join("")}</ul></div>`;
    if (E.R) h += bilan();
    h += `<h3 class="pn-lg">Les liens</h3><ul class="legende-l">${["el", "ro", "tr", "th", "hy", "si"].map((d) => `<li>${trait(d)}<span><b>${{ el: "Électricité", ro: "Rotation", tr: "Translation", th: "Chaleur", hy: "Eau", si: "Information" }[d]}</b>${d === "si" ? "une mesure, une commande" : `${DOM[d].e} en ${DOM[d].ue} · ${DOM[d].f} en ${DOM[d].uf}`}</span></li>`).join("")}</ul>`;
  }
  z.innerHTML = h; brancherMesures(z);
  z.querySelectorAll("[data-p]").forEach((i) => { const c = MP.comp(E.sel.id), q = LIB[c.type].par.find((x) => x.id === i.dataset.p); i.onchange = () => { const v = MP.lireNb(i.value); if (!isFinite(v)) { i.classList.add("faux"); MP.dire(`Je n'arrive pas à lire « ${esc(i.value)} ». Écris un nombre : 0,75 ou 1/30 ou 3,4e-7.`, "ko"); return; } if (v === MP.valeurs(c)[q.id]) return; MP.noter(); c.p[q.id] = v; MP.change(); }; i.onfocus = () => { if (!i.readOnly) i.select(); }; i.onkeydown = (e) => { if (e.key === "Enter") { i.blur(); i.focus(); } }; });
  z.querySelectorAll("[data-r]").forEach((r) => { const c = MP.comp(E.sel.id), q = LIB[c.type].par.find((x) => x.id === r.dataset.r); let v0 = null; r.oninput = () => { if (v0 == null) { v0 = MP.valeurs(c)[q.id]; MP.noter(); } let v = Number((v0 * Math.pow(5, +r.value / 100)).toPrecision(3)); if (/^(eta|rd|al)$/.test(q.id)) v = Math.min(1, v); if (q.id === "r" && v0 < 1) v = 1 / Math.max(1, Math.round(1 / v)); c.p[q.id] = v; const i = z.querySelector(`[data-p="${q.id}"]`); if (i) i.value = q.frac ? MP.rapport(v) : MP.court(v); if (E.R) MP.lancer({ doux: 1 }); else MP.dessiner(); }; r.onchange = () => { v0 = null; MP.change(); }; });
  z.querySelectorAll("[data-c]").forEach((x) => (x.onchange = () => { MP.noter(); MP.comp(E.sel.id).p[x.dataset.c] = x.value; MP.change(); }));
  z.querySelectorAll("[data-va]").forEach((b) => (b.onclick = () => MP.choisir({ t: "c", id: b.dataset.va }))); const T = $("#pn-titre"); if (T) T.onchange = () => { E.M.titre = T.value.trim() || "Mon modèle"; MP.garder(); }; const U = $("#pn-duree"); if (U) U.onchange = () => { const v = MP.lireNb(U.value); MP.noter(); E.M.duree = isFinite(v) && v > 0 ? Math.min(v, 1e7) : 0; MP.change(); };
  z.querySelectorAll("[data-a]").forEach((b) => (b.onclick = () => { if (b.dataset.a === "suppr") MP.supprimer(); else if (b.dataset.a === "tourne") MP.retourner(); else { const c = MP.comp(E.sel.id), n = MP.ajouter(c.type, { x: c.x + 40, y: c.y + 120 }); n.p = JSON.parse(JSON.stringify(c.p)); MP.change(); } }));
  if (foc) { const f = document.getElementById(foc); if (f) f.focus({ preventScroll: true }); }
};
function rendement(c) { const d = LIB[c.type]; if (!d.rend || !E.R) return null; const P = d.rend.map((k) => { const y = MP.niveau(E.R, c.id + "." + k), q = E.R.q[c.id + "." + k]; return y && q ? val(y) * val(q) : 0; }); if (P[0] <= 1e-9 || P[1] >= 0) return null; const r = -P[1] / P[0]; return r > 0 && r <= 1.0001 ? r : null; }
MP.rendement = rendement;
// le bilan : ce qui est fourni, où cela part (à l'instant montré)
function bilan() {
  const R = E.R, F = [], U = []; const p = (c, k) => { const y = MP.niveau(R, c.id + "." + k), q = R.q[c.id + "." + k]; return !y || !q ? 0 : MP.portDe(c.id + "." + k).d === "th" ? val(q) : val(y) * val(q); };
  E.M.comps.forEach((c) => { const d = LIB[c.type], ks = Object.keys(d.ports).filter((k) => d.ports[k].d !== "si"); let s = 0; ks.forEach((k) => (s += p(c, k))); if (c.type === "masvar") { const y = MP.courbe(`mes:${c.id}:0`); if (y) F.push([MP.nomDe(c) + " (réseau)", val(y.y)]); const m = val(y.y) + s; if (m > 0) U.push([MP.nomDe(c) + " (pertes)", m]); return; } if (c.type === "chauffante" && !MP.relies(c.id + ".th").length) s = p(c, "el"); if (c.type === "moteur" && !MP.relies(c.id + ".th").length) { s = p(c, "el") + p(c, "ro"); } if (s < -1e-9) F.push([MP.nomDe(c), -s]); else if (s > 1e-9) U.push([MP.nomDe(c), s]); });
  if (R.pm == null) { R.pm = 0; Object.keys(R.q).forEach((k) => { const n = MP.niveau(R, k), q = R.q[k], th = MP.portDe(k) && MP.portDe(k).d === "th"; if (n) for (let j = 0; j < R.n; j += 4) R.pm = Math.max(R.pm, Math.abs(th ? q[j] : n[j] * q[j])); }); }
  const T = F.reduce((a, x) => a + x[1], 0); if (!(R.pm > 1e-9)) return ""; if (T < 1e-4 * R.pm) return `<div class="pn-bi"><h3>Où va la puissance</h3><p>À cet instant, presque aucune puissance ne circule. Déplace le curseur sous la feuille.</p></div>`; for (let i = F.length - 1; i >= 0; i--) if (F[i][1] < 2e-3 * T) F.splice(i, 1); const L = U.filter((x) => x[1] > T * 0.002).sort((a, b) => b[1] - a[1]).slice(0, 7);
  return `<div class="pn-bi"><h3>Où va la puissance <small>${E.j == null ? "à la fin" : "à " + MP.nb(R.t[Math.min(E.j, R.n - 1)], 3) + " s"}</small></h3><p>${F.map((x) => `Fourni par ${esc(x[0])} : <b>${MP.nb(x[1], 3)} W</b>`).join("<br>")}</p><ul>${L.map(([n, v]) => `<li><span>${esc(n)}</span><i><u style="width:${Math.min(100, (100 * v) / T).toFixed(1)}%"></u></i><b>${MP.nb(v, 3)} W</b></li>`).join("")}</ul></div>`;
}

/* ---------- la barre d'outils ---------- */
MP.barre = function () { const b = (k, v) => { const x = $(`[data-o="${k}"]`); if (x) x.disabled = v; }; b("annuler", !E.hist.length); b("refaire", !E.fut.length); b("suppr", !E.sel); document.querySelectorAll("#mp-simu, #mp-simu2").forEach((s) => { s.classList.toggle("on", !!E.R); s.querySelector("span").textContent = E.R ? "Arrêter" : "Simuler"; s.querySelector("svg").innerHTML = E.R ? '<rect x="6" y="6" width="12" height="12" rx="1.5"/>' : '<path d="M7 4.500v15l12-7.500z"/>'; }); document.body.classList.toggle("simule", !!E.R); const p = $('[data-o="puiss"]'); if (p) { p.disabled = !E.R; p.setAttribute("aria-pressed", E.puiss); } };

/* ---------- les fenêtres : modèles, fichiers, aide ---------- */
function fenetre(titre, html, large) { const d = $("#mp-fen"); d.className = large ? "large" : ""; d.innerHTML = `<div class="fen-t"><h2>${titre}</h2><button type="button" class="fen-x" aria-label="Fermer">×</button></div><div class="fen-c">${html}</div>`; d.querySelector(".fen-x").onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); }; if (!d.open) d.showModal(); d.scrollTop = 0; if (document.activeElement) document.activeElement.blur(); return d; }
MP.fenetre = fenetre;
const chaine = (M) => `<span class="chaine">${M.comps.filter((c) => !["si"].includes(LIB[c.type].cat)).slice(0, 7).map((c) => image(c.type)).join("<i></i>")}</span>`;
MP.chaine = chaine;
function fenModeles() {
  const G = {}; MP.MODELES.forEach((m) => (G[m.groupe] = G[m.groupe] || []).push(m));
  const d = fenetre("Des modèles tout prêts", `<p>Ouvre un modèle, lance la simulation, change une valeur et regarde ce qui bouge. Ton travail en cours passe dans « Fichier », « Mes modèles ».</p>${Object.entries(G).map(([g, L]) => `<h3>${g}</h3><div class="mod-g">${L.map((m) => `<button type="button" class="mod" data-m="${m.id}">${chaine(m.M)}<b>${esc(m.titre)}</b><span>${m.quoi}</span></button>`).join("")}</div>`).join("")}`, 1);
  d.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { const m = MP.MODELES.find((x) => x.id === b.dataset.m); d.close(); if (MP.quitterMission) MP.quitterMission(1); MP.poserModele(Object.assign({ titre: m.titre }, m.M), { traces: (m.traces || []).map((k) => ({ k })) }); if (m.note) MP.dire(m.note, ""); MP.lancer(); }));
}
function fenFichier() {
  const D = MP.memoire(), L = (D.modeles || []).map((m) => ({ t: m.t, traces: m.traces, M: Object.assign({ titre: "Modèle" }, MP.propre(m.M)) })), d = fenetre("Mes modèles", `<div class="rang"><button type="button" class="btn sec" data-f="neuf">Nouvelle feuille</button><button type="button" class="btn sec" data-f="dl">Télécharger ce modèle</button><label class="btn sec">Ouvrir un fichier<input type="file" accept=".json,application/json" hidden></label><button type="button" class="btn sec" data-f="imp">Imprimer</button></div>
    <form class="fic-n"><label for="fic-n">Enregistrer ce modèle sous le nom</label><div class="ch-l"><input id="fic-n" type="text" maxlength="70" value="${esc(E.M.titre)}"><button class="btn" type="submit">Enregistrer</button></div></form>
    ${L.length ? `<h3>Enregistrés sur cet appareil</h3><ul class="fic-l">${L.map((m, i) => `<li>${chaine(m.M)}<b>${esc(m.M.titre)}</b><span>${new Date(m.t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}</span><button type="button" class="btn sec" data-ouvre="${i}">Ouvrir</button><button type="button" class="fic-x" data-jette="${i}" aria-label="Effacer ${esc(m.M.titre)}">×</button></li>`).join("")}</ul>` : `<p class="discret">Aucun modèle enregistré pour l'instant. La feuille en cours, elle, est toujours gardée.</p>`}`);
  const F = { neuf: () => { d.close(); if (MP.quitterMission) MP.quitterMission(1); MP.poserModele({}); }, dl: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify({ siPaparaMulti: 1, M: E.M, traces: E.traces }, null, 1)], { type: "application/json" })); a.download = (E.M.titre.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "") || "modele") + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, imp: () => { d.close(); setTimeout(() => window.print(), 150); } };
  d.querySelectorAll("[data-f]").forEach((b) => (b.onclick = F[b.dataset.f])); d.querySelector("form").onsubmit = (e) => { e.preventDefault(); E.M.titre = $("#fic-n").value.trim() || "Mon modèle"; const X = MP.memoire(); X.modeles = (X.modeles || []).filter((m) => m.M.titre !== E.M.titre); X.modeles.unshift({ t: Date.now(), M: E.M, traces: E.traces }); let ok = MP.memoriser(X); while (!ok && X.modeles.some((m, i) => i && m.auto)) { X.modeles.splice(X.modeles.map((m, i) => !!(i && m.auto)).lastIndexOf(true), 1); ok = MP.memoriser(X); } d.close(); MP.panneau(); MP.dire(ok ? `« ${esc(E.M.titre)} » est enregistré sur cet appareil.` : "Plus de place dans ce navigateur : efface d'anciens modèles dans « Fichier », ou télécharge celui-ci.", ok ? "ok" : "ko"); };
  d.querySelectorAll("[data-ouvre]").forEach((b) => (b.onclick = () => { const m = L[+b.dataset.ouvre]; d.close(); if (MP.quitterMission) MP.quitterMission(1); MP.poserModele(m.M, { traces: m.traces }); })); d.querySelectorAll("[data-jette]").forEach((b) => (b.onclick = () => { const X = MP.memoire(); X.modeles.splice(+b.dataset.jette, 1); MP.memoriser(X); fenFichier(); }));
  d.querySelector('input[type="file"]').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const x = JSON.parse(await f.text()); if (!MP.propre(x.M).comps.length) throw 0; d.close(); if (MP.quitterMission) MP.quitterMission(1); MP.poserModele(x.M, { traces: x.traces }); } catch (err) { MP.dire("Ce fichier n'est pas un modèle de cet atelier.", "ko"); d.close(); } };
}
function fenAide() {
  fenetre("Comment ça marche", `<ol class="aide-l"><li><b>Pose et relie.</b> Choisis une batterie, puis touche le <b>+</b> à côté d'elle : le site te propose ce qui peut s'y brancher.</li><li><b>Règle.</b> Touche un composant : ses valeurs s'affichent. Elles viennent de la documentation technique. Attention aux unités.</li><li><b>Simule.</b> Les valeurs s'écrivent sur les liens et les courbes apparaissent. Touche un lien, puis une ligne, pour tracer sa courbe.</li><li><b>Compare.</b> « Garder » laisse la courbe d'avant en gris : change une valeur et regarde l'effet.</li></ol>
    <h3>Un lien, une puissance</h3><p>Chaque lien porte un effort et un flux. Leur produit est la puissance qui passe : U·I dans un câble, C·ω sur un arbre, F·v au bout d'un câble de treuil. Un nœud relie autant de composants que tu veux.</p><p>Un lien en pointillé porte une information : une mesure, une consigne, une commande. Il ne transporte pas de puissance.</p>
    <h3>Ce que le modèle ne dit pas</h3><p>C'est un modèle : il ne connaît que ce que tu lui donnes. Le jeu dans les engrenages, la roue qui glisse, la résistance d'un moteur qui augmente quand il chauffe n'y sont pas.</p><p>Il simplifie aussi : le hacheur donne directement sa tension moyenne, un rendement ne change jamais, et le secteur 230 V devient une tension continue de même valeur efficace. C'est pour ça qu'on compare toujours un modèle à des mesures.</p>
    <p class="discret">Raccourcis : Suppr efface, Ctrl+Z annule, la molette ou deux doigts zooment, les flèches déplacent le composant choisi.</p>`);
}

/* ---------- le téléphone : palette, réglages et mission montent du bas de l'écran ---------- */
function feuilleTel(q) { const av = document.body.dataset.feuille || ""; if (av !== (q || "") && tel()) requestAnimationFrame(() => MP.cadrer()); document.body.dataset.feuille = q || ""; document.querySelectorAll("[data-tel]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.tel === q)); }
MP.feuilleTel = feuilleTel; MP.basCache = () => (tel() && document.body.dataset.feuille ? $(".mp-vue").getBoundingClientRect().height * 0.55 : 0);

MP.brancherPanneau = function () {
  palette(); const A = { fichier: fenFichier, modeles: fenModeles, aide: fenAide, missions: () => MP.fenMissions && MP.fenMissions(), annuler: MP.annuler, refaire: MP.refaire, suppr: MP.supprimer, moins: () => MP.zoomer(1 / 1.25), plus: () => MP.zoomer(1.25), tout: () => MP.toutVoir(), puiss: () => { E.puiss = !E.puiss; MP.barre(); MP.dessiner(); } };
  document.querySelectorAll("[data-o]").forEach((b) => (b.onclick = () => { MP.fermerMenus(); A[b.dataset.o](); })); document.querySelectorAll("#mp-simu, #mp-simu2").forEach((b) => (b.onclick = () => { if (tel()) feuilleTel(null); if (E.R) MP.arreter(); else MP.lancer(); })); document.querySelectorAll("[data-tel]").forEach((b) => (b.onclick = () => feuilleTel(document.body.dataset.feuille === b.dataset.tel ? null : b.dataset.tel)));
  document.querySelectorAll("button[data-ong]").forEach((b) => (b.onclick = () => MP.onglet(b.dataset.ong)));
};
MP.onglet = (q) => { document.body.dataset.ong = q; document.querySelectorAll("button[data-ong]").forEach((b) => b.setAttribute("aria-selected", b.dataset.ong === q)); };
})(window.SIP);
