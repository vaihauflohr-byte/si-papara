/* =====================================================================
   SI Papara — Usine 3D : les pannes à trouver (27 décembre 2026)
   L'automate a le programme du constructeur (scenes.js, « pilote »), et il est juste : la panne est dans la machine.
   L'étudiant lit ce que dit l'opérateur, fait marcher la machine, compare les deux bouts de chaque fil (le voyant de l'étiquette :
   ce qui se passe sur la machine ; le tableau « Entrées, sorties » : ce que l'automate reçoit et commande), puis répare.
   Note : 20, −4 par réparation inutile, −3 si l'aide est ouverte, jamais moins de 8. Module envoyé : usine-panne-<scène>-<élément>-<nature>.
   Le professeur cache une panne pour la classe : un lien (#panne=…), la même pour tous ; module usine-panne-prof-<empreinte>.
   ===================================================================== */
(function (SIP) {
"use strict";
const U = SIP.USINE, E = U.E, esc = U.esc, $ = (q) => document.querySelector(q), f = (x, ...a) => (typeof x === "function" ? x(...a) : x);
const NAT = {
  capteur: [["fil", "Le fil vers l'automate est coupé"], ["mort", "Le capteur ne réagit plus"], ["colle", "Le capteur reste toujours à 1"]],
  bouton: [["fil", "Le fil vers l'automate est coupé"], ["colle", "Le bouton est coincé : il reste à 1"]],
  moteur: [["fil", "Le fil de commande est coupé"], ["bloque", "Le contacteur colle, mais le tapis ne tourne pas"], ["lent", "Le tapis tourne trop lentement"]],
  vanne: [["fil", "Le fil de l'électrovanne est coupé"], ["bloque", "L'électrovanne est commandée, mais le vérin ne bouge pas"], ["lent", "Le vérin est trop lent"]],
  tremie: [["fil", "Le fil de l'électrovanne est coupé"], ["bloque", "L'électrovanne est commandée, mais rien ne coule"]],
  lampe: [["fil", "Le fil est coupé, ou la lampe est grillée"]]
};
const sorte = (b) => (b.s === "I" ? (b.q.t === "pupitre" ? "bouton" : "capteur") : b.q.t === "colonne" ? "lampe" : b.q.t === "poussoir" ? "vanne" : b.q.t === "doseur" ? "tremie" : "moteur");
const nomK = (b, k) => ((NAT[sorte(b)] || []).find((x) => x[0] === k) || ["", k])[1];
// pourquoi c'était elle : la phrase dit comment on pouvait le voir
function preuve(b, k) {
  const n = `<b>${esc(b.nom)}</b>`, S = sorte(b);
  if (k === "fil") return b.s === "I" ? `Sur la machine, ${n} marche : le voyant de son étiquette s'allume. Mais dans « Entrées, sorties », l'automate reçoit toujours 0. Entre les deux, il n'y a que le fil.` : `L'automate commande ${n} (la sortie est à 1), mais sur la machine son étiquette reste éteinte : le courant n'arrive pas.`;
  if (k === "mort") return `${n} ne réagit plus : son étiquette reste éteinte sur la machine, même quand elle devrait s'allumer. Le fil n'y est pour rien : c'est le capteur.`;
  if (k === "colle" && b.q.t === "doseur") return `${n} reste à 1 tout le temps, ${b.c === "pos" ? "même sans caisse sous la trémie" : "même quand la caisse est vide"} : le détecteur est déréglé.`;
  if (k === "bloque" && S === "tremie") return `L'électrovanne ${n} est bien commandée (son étiquette s'allume), mais rien ne coule : la vanne est coincée, ou la trémie est bouchée.`;
  if (k === "colle") return S === "bouton" ? `${n} reste à 1 tout le temps, qu'on appuie ou non : il est coincé.` : `${n} reste à 1 tout le temps, même sans colis devant : le capteur est déréglé, ou son réflecteur est sale.`;
  if (k === "bloque") return S === "vanne" ? `L'électrovanne ${n} est bien commandée (son étiquette s'allume), mais le vérin ne bouge pas : plus d'air, ou tige coincée.` : `Le contacteur ${n} colle (son étiquette s'allume), mais la bande ne bouge pas : le moteur ou la courroie.`;
  return S === "vanne" ? `Le vérin sort et rentre cinq fois trop lentement : son réducteur de débit est trop fermé.` : `Le tapis de ${n} tourne au tiers de sa vitesse : la bande patine.`;
}
const AIDE = `<p>Cherche dans cet ordre :</p><ol><li><b>Fais marcher la machine</b> et regarde l'étape affichée dans l'onglet « Programme » : à quelle étape l'automate est-il bloqué ? Qu'est-ce qu'il attend ?</li><li><b>Compare les deux bouts du fil.</b> L'étiquette sur la machine montre ce qui se passe sur place. L'onglet « Entrées, sorties » montre ce que l'automate reçoit ou commande. Si les deux ne disent pas la même chose, le fil est coupé.</li><li><b>Commande à la main</b> : automate à l'arrêt, touche une sortie dans « Entrées, sorties ». Le tapis, le vérin ou la vanne répond-il, et à la bonne vitesse ?</li></ol>`;
const note = (P) => Math.max(8, 20 - 4 * P.ess - (P.ind ? 3 : 0));
const cache = { lire: () => U.memoire().pannes || {}, ranger: (o) => { const d = U.memoire(); d.pannes = Object.assign({}, d.pannes, o); U.memoriser(d); } };
// un code qu'on ne lit pas du premier coup d'œil (dans le lien et dans la mémoire du navigateur)
const CLE = "papara"; const coder = (o) => { const t = unescape(encodeURIComponent(JSON.stringify(o))); let s = ""; for (let i = 0; i < t.length; i++) s += String.fromCharCode(t.charCodeAt(i) ^ CLE.charCodeAt(i % 6)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const decoder = (c) => { try { const s = atob(String(c).replace(/-/g, "+").replace(/_/g, "/")); let t = ""; for (let i = 0; i < s.length; i++) t += String.fromCharCode(s.charCodeAt(i) ^ CLE.charCodeAt(i % 6)); return JSON.parse(decodeURIComponent(escape(t))); } catch (e) { return null; } };
U.coderPanne = coder;

/* ---------- ouvrir une panne ---------- */
const liste = (s, v) => s.pannes[v.cote].split("|").map((x) => { const [n, k, y] = x.split(" "); return { n, k, y }; });
function poser(s, v, p, o) {
  if (E.essai) U.finirEssai(null); E.run = false; E.pause = false; E.verdict = null; E.mode = "panne"; E.pilote = s.pilote; E.panne = Object.assign({ s, p, ess: 0, ind: 0, debut: Date.now(), choix: { n: "", k: "" }, fini: null }, o || {});
  U.ouvrir({ scene: s, v, flux: s.fluxPannes, graine: E.panne.graine || 5 }); U.clic = clic; $("#us-etq").classList.add("actif"); garder(); U.onglet("mission"); U.barre();
}
U.nouvellePanne = (id) => { const s = U.scene(id || "tri"), v = U.commande(U.qui()), T = cache.lire(), vues = T[s.id + ":vues"] || [], L = liste(s, v); let R = L.filter((p) => !vues.includes(p.n + p.k)); if (!R.length) { R = L; cache.ranger({ [s.id + ":vues"]: [] }); } poser(s, v, R[Math.floor(Math.random() * R.length)], { graine: [5, 9, 13][Math.floor(Math.random() * 3)] }); };
// Une panne en cours PAR machine (clé « cours:<scène> ») : changer de machine ne fait pas oublier une panne commencée, ni ses réparations ratées.
// L'ancienne clé « cours » (une seule panne, avant le 29 décembre) est encore lue pour sa machine.
const cleC = (id) => "cours:" + id;
function enCours(id) {
  const T = cache.lire(); if (id) { const c = decoder(T[cleC(id)] || ""); if (c && c.s === id) return c; const a = decoder(T.cours || ""); return a && a.s === id ? a : null; }
  let b = null; for (const s of U.SCENES) { const c = s.pannes ? enCours(s.id) : null; if (c && (!b || (c.d || 0) > (b.d || 0))) b = c; } return b;   // sans machine : la plus récente
}
U.reprendrePanne = (id) => { const c = enCours(id); if (!c) return false; const s = U.scene(c.s); if (!s || !s.pannes) return false; const v = Object.assign(U.commande(U.qui()), c.c ? { cote: c.c, autre: c.c === "grand" ? "petit" : "grand" } : {}); poser(s, v, c.p, { ess: c.e, ind: c.i, graine: c.g, debut: c.d, prof: c.t }); return true; };
const garder = () => { const P = E.panne; if (!P) return; const o = { [cleC(P.s.id)]: P.fini ? null : coder({ s: P.s.id, c: E.v.cote, p: P.p, e: P.ess, i: P.ind, g: P.graine, d: P.debut, t: P.prof || null }) }, a = decoder(cache.lire().cours || ""); if (a && a.s === P.s.id) o.cours = null; cache.ranger(o); };
const quitter = U.quitterMode; U.quitterMode = () => { if (quitter) quitter(); E.pilote = null; E.panne = null; U.clic = null; $("#us-etq").classList.remove("actif"); };

/* ---------- le panneau ---------- */
U.vuePanne = () => {
  const P = E.panne; if (!P || E.mode !== "panne") return; const z = $("#us-mission"), ES = E.K.m.ES, b = E.K.m.par[P.choix.n], S = b ? sorte(b) : null, sy = P.prof && P.prof.t ? P.prof.t : f(P.s.symptomes[P.p.y], E.v), vraie = E.K.m.par[P.p.n];
  let h = `<h2>Trouve la panne</h2><p class="mi-niv">${esc(P.s.titre)}${P.prof ? " · la même pour toute la classe" : ""}</p><p class="mi-cde"><b>L'opérateur :</b> « ${esc(sy)} »</p>`;
  if (P.fini) h += `<div class="mi-v ok"><b class="t">Panne trouvée : ${P.fini.note} / 20</b>${esc(P.p.n)} : ${esc(nomK(vraie, P.p.k).toLowerCase())}. ${preuve(vraie, P.p.k)} ${P.envoi || ""}<div class="mi-act"><button type="button" class="btn large" data-o="autrepanne">Une autre panne</button></div></div><p>La machine est réparée : lance-la et vérifie que tout marche.</p>`;
  else {
    if (P.dit) h += `<div class="mi-v ko" role="alert">${P.dit}</div>`;
    h += `<p>L'automate a le programme du constructeur, et il est juste. La panne est <b>dans la machine</b>, ou dans un fil. Lance la machine et observe.</p><h3>1. Quel élément est en panne ?</h3><p class="mi-note">Touche son étiquette ou la pièce sur la machine, ou choisis-le ici.</p><label class="pa-s"><span class="cache-lu">Élément en panne</span><select id="pa-n"><option value="">Choisis…</option>${[["I", "Entrées"], ["Q", "Sorties"]].map(([s, t]) => `<optgroup label="${t}">${ES.filter((x) => x.s === s).map((x) => `<option value="${esc(x.nom)}"${x.nom === P.choix.n ? " selected" : ""}>${esc(x.nom)} : ${esc(x.dit)}</option>`).join("")}</optgroup>`).join("")}</select></label>`;
    h += `<h3>2. Qu'est-ce qu'il a ?</h3>${S ? `<div class="pa-k" role="radiogroup" aria-label="La panne">${NAT[S].map(([k, t]) => `<label><input type="radio" name="pa-k" value="${k}"${k === P.choix.k ? " checked" : ""}><span>${t}</span></label>`).join("")}</div>` : `<p class="mi-note">Choisis d'abord un élément.</p>`}<div class="mi-act"><button type="button" class="btn large" data-o="reparer"${S && P.choix.k ? "" : " disabled"}>Réparer</button></div><p class="mi-note">Si tu répares juste maintenant : <b>${note(P)} / 20</b>. Chaque réparation inutile enlève 4 points, l'aide 3 points ; jamais moins de 8.</p>`;
    h += P.ind ? `<details class="mi-ind" open><summary>Comment chercher</summary>${AIDE}</details>` : `<p><button type="button" class="btn-lien" data-o="aidepanne">Comment chercher ? (−3 points)</button></p>`;
  }
  z.innerHTML = h; const s = $("#pa-n"); if (s) s.onchange = () => choisir(s.value); document.querySelectorAll('[name="pa-k"]').forEach((r) => (r.onchange = () => { P.choix.k = r.value; U.vuePanne(); const x = document.querySelector(`[name="pa-k"][value="${r.value}"]`); if (x) x.focus(); }));
};
const vueM = U.vueMission; U.vueMission = () => (E.mode === "panne" ? U.vuePanne() : vueM());
function choisir(n) { const P = E.panne; if (!P || P.fini) return; if (n !== P.choix.n) P.choix = { n, k: "" }; P.dit = ""; if (n) U.montrer(n); U.onglet("mission"); U.vuePanne(); }
// toucher une pièce : si elle a plusieurs bornes (le poussoir, le pupitre), chaque toucher passe à la suivante
function clic(x, y) { const P = E.panne; if (!P || P.fini) return; const q = U.viserPiece(x, y); if (!q) return; const L = E.K.m.ES.filter((b) => b.q === q); if (!L.length) return; const i = L.findIndex((b) => b.nom === P.choix.n); choisir(L[(i + 1) % L.length].nom); if (L.length > 1) U.dire(`${L.map((b) => (b.nom === P.choix.n ? `<b>${esc(b.nom)}</b>` : esc(b.nom))).join(" · ")} : touche encore pour passer au suivant.`); }
document.addEventListener("click", (e) => { const t = e.target.closest(".us-etq.actif .us-e"); if (t) choisir(t.dataset.et); });

/* ---------- réparer ---------- */
U.o_reparer = () => {
  const P = E.panne, b = E.K.m.par[P.choix.n]; if (!b || !P.choix.k || P.fini) return;
  if (P.choix.n === P.p.n && P.choix.k === P.p.k) {
    P.fini = { note: note(P) }; E.run = false; E.pause = false; U.monter(); const T = cache.lire(), c = P.s.id + ":vues"; if (!P.prof) cache.ranger({ [c]: [...new Set([...(T[c] || []), P.p.n + P.p.k])], n: (T.n || 0) + 1 }); garder(); envoyer(P); U.dire("Panne trouvée. Bravo !", "ok");
  } else { P.ess++; garder(); const memeN = P.choix.n === P.p.n; P.dit = `<b class="t">Ce n'est pas ça.</b>Tu as réparé ${esc(P.choix.n)} (${esc(nomK(b, P.choix.k).toLowerCase())}), et la machine fait toujours pareil.${memeN ? " Tu es pourtant au bon endroit : regarde mieux ce qu'il a." : ""}`; P.choix.k = ""; }
  U.vuePanne(); $("#us-mission").scrollTop = 0;
};
U.o_aidepanne = () => { E.panne.ind = 1; garder(); U.vuePanne(); };
const avecPannes = () => U.SCENES.filter((s) => s.pannes && s.pilote && s.pannes.grand);
U.o_autrepanne = () => U.nouvellePanne(E.panne ? E.panne.s.id : "tri");
U.o_pannes = (b) => { const x = b && b.dataset && b.dataset.sc, id = avecPannes().some((s) => s.id === x) ? x : ""; U.fermer(); if (location.hash) history.replaceState(null, "", location.pathname); if (!U.reprendrePanne(id || undefined)) U.nouvellePanne(id || "tri"); };
async function envoyer(P) {
  const b = E.K.m.par[P.p.n], dire = (t) => { P.envoi = t; U.vuePanne(); }; if (U.apercu()) return dire("Aperçu professeur : rien n'est envoyé."); if (!U.session() || !SIP.ecrire) return dire("Tu n'es pas connecté : ta note reste sur cet appareil.");
  const quoi = `${P.p.n} : ${nomK(b, P.p.k).toLowerCase()}`, details = [{ q: `L'opérateur : « ${P.prof && P.prof.t ? P.prof.t : f(P.s.symptomes[P.p.y], E.v)} »`, rep: quoi, attendu: quoi, ok: true, essais: P.ess, indice: !!P.ind, mauvaises: P.ess }];
  try { await SIP.ecrire("enregistrer", { module: P.prof ? "usine-panne-prof-" + P.prof.id : `usine-panne-${P.s.id}-${P.p.n}-${P.p.k}`, titre: `Usine 3D · ${P.s.court} · panne trouvée${P.prof ? " (classe)" : ""} : ${quoi}`, type: "externe", score: P.fini.note, score_max: 20, duree_s: Math.min(7200, Math.round((Date.now() - P.debut) / 1000)), details }); dire("Ton professeur la voit."); }
  catch (e) { dire(e && e.message === "SESSION_EXPIREE" ? "Ta connexion a expiré : reconnecte-toi au site pour envoyer tes prochaines notes." : "L'envoi n'est pas passé : pas de réseau."); }
}

/* ---------- l'afficheur de la machine : l'étape en cours (onglet « Programme ») ---------- */
let vuP = "";
U.vuePilote = (tout) => { const K = E.K, z = $("#us-prog-t"); if (!E.scene || !K.api || !K.api.etape) return; const e = K.api.etape(), c = `${e}|${K.api.memo()}|${K.marche}`; if (!tout && c === vuP) return; vuP = c; const L = E.scene.etapes(E.v); z.innerHTML = `<p class="es-m">Le programme du constructeur est protégé, et il est juste. Son afficheur dit à quelle étape il en est.</p><ol class="pi-l" start="0">${L.map((t, i) => `<li class="${K.marche && i === e ? "ici" : ""}"${K.marche && i === e ? ' aria-current="step"' : ""}><span>${i}</span><p>${t}</p></li>`).join("")}</ol><p class="pi-m${K.marche && K.api.memo() ? " on" : ""}"><i></i>${E.scene.memo(E.v)}</p>${K.marche ? "" : `<p class="mi-note">L'automate est à l'arrêt : touche « Lancer ».</p>`}`; };

/* ---------- cacher une panne pour la classe (professeur) ---------- */
U.autresModes = () => { const n = cache.lire().n || 0, v = U.commande(U.qui()); return `<h3>Pannes à trouver</h3><p>La machine marchait, elle ne marche plus. Le programme est juste : cherche ce qui a lâché.${n ? ` <b>${n} panne${n > 1 ? "s" : ""} trouvée${n > 1 ? "s" : ""}.</b>` : ""}</p><div class="fe-l">${avecPannes().map((s) => `<button type="button" class="fe-m" data-o="pannes" data-sc="${s.id}"><span class="no">?</span><span><b>${enCours(s.id) ? "Reprendre la panne en cours" : "Chercher une panne"}</b><small>${esc(s.court)} · ${liste(s, v).length} pannes possibles, tirées au sort</small></span><span></span></button>`).join("")}${U.estProf() ? `<button type="button" class="fe-m" data-o="cacher"><span class="no">+</span><span><b>Cacher une panne pour la classe (professeur)</b><small>Un lien et un code à scanner : la même panne pour tous</small></span><span></span></button>` : ""}</div>`; };
U.estProf = () => U.apercu() || U.qui() === "prof";
U.o_cacher = () => {
  let s = U.scene("tri"), v = U.commande("prof"), n = "B2", k = "fil", t = ""; const d = U.fenetre("Cacher une panne pour la classe", `<p>Choisis la panne. Chaque étudiant ouvre le lien et trouve la même. Sa note arrive dans ton espace, onglet « Schéma simu », sous « Usine 3D ».</p><div class="pa-f">${avecPannes().length > 1 ? `<label>La machine<select id="ca-s">${avecPannes().map((x) => `<option value="${x.id}">${esc(x.titre)}</option>`).join("")}</select></label>` : ""}<label id="ca-cl">Le poussoir envoie<select id="ca-c"><option value="grand">les grands colis (bateau)</option><option value="petit">les petits colis (avion)</option></select></label><label>La panne<select id="ca-p"></select></label><label>Ce que dit l'opérateur (facultatif)<input id="ca-t" type="text" maxlength="160" autocomplete="off"></label></div><div id="ca-r"></div>`);
  const lien = () => { const p = { v: 1, s: s.id, c: v.cote, p: { n, k, y: (liste(s, v).find((x) => x.n === n && x.k === k) || {}).y }, t: t || undefined }; return location.origin === "null" || location.protocol === "file:" ? "https://si.ka-ilei.com/entrainements/usine.html#panne=" + coder(p) : location.origin + location.pathname + "#panne=" + coder(p); };
  const maj = () => { const m = new U.Monde(U.propre(s.ligne(v)), {}), L = liste(s, v); if (!L.some((x) => x.n === n && x.k === k)) ({ n, k } = L[0]); $("#ca-p").innerHTML = L.map((x) => `<option value="${x.n} ${x.k}"${x.n === n && x.k === k ? " selected" : ""}>${esc(x.n)} : ${esc(nomK(m.par[x.n], x.k).toLowerCase())}</option>`).join(""); const y = L.find((x) => x.n === n && x.k === k).y; $("#ca-t").placeholder = f(s.symptomes[y], v); const l = lien(); $("#ca-r").innerHTML = `<div class="pa-q" id="ca-q"></div><p class="pa-l"><input type="text" readonly value="${esc(l)}" aria-label="Le lien à donner"></p><div class="rang"><button type="button" class="btn" id="ca-cop">Copier le lien</button> <a class="btn sec" href="${esc(l)}" target="_blank" rel="noopener">Essayer</a></div>`; $("#ca-cop").onclick = async (e) => { try { await navigator.clipboard.writeText(l); e.target.textContent = "Lien copié"; } catch (x) { const i = d.querySelector(".pa-l input"); i.select(); document.execCommand("copy"); e.target.textContent = "Lien copié"; } }; qr(l); };
  const qr = (l) => { const faire = () => { try { const q = window.qrcode(0, "L"); q.addData(l); q.make(); $("#ca-q").innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); } catch (e) { $("#ca-q").textContent = ""; } }; if (window.qrcode) return faire(); const sc = document.createElement("script"); sc.src = "../assets/qrcode.js"; sc.onload = faire; document.head.appendChild(sc); };
  if ($("#ca-s")) $("#ca-s").onchange = (e) => { s = U.scene(e.target.value) || s; $("#ca-cl").style.display = s.id === "tri" ? "" : "none"; n = ""; t = ""; $("#ca-t").value = ""; maj(); };
  $("#ca-c").value = v.cote; $("#ca-c").onchange = (e) => { v = Object.assign({}, v, { cote: e.target.value, autre: e.target.value === "grand" ? "petit" : "grand" }); maj(); }; $("#ca-p").onchange = (e) => { [n, k] = e.target.value.split(" "); maj(); }; $("#ca-t").onchange = (e) => { t = e.target.value.trim(); maj(); }; maj();
};
const avantLien = U.ouvrirLien; U.ouvrirLien = (k, x, h) => {
  if (k === "pannes") { const id = avecPannes().some((s) => s.id === x) ? x : ""; if (!U.reprendrePanne(id || undefined)) U.nouvellePanne(id || "tri"); return true; }
  if (k === "panne") {
    const c = decoder(x), s = c && U.scene(c.s); if (!s || !s.pannes || !c.p || !/^(grand|petit)$/.test(c.c)) { setTimeout(() => U.dire("Ce lien de panne est abîmé. Demande-le de nouveau à ton professeur.", "ko", 9000), 400); return false; }
    const v = Object.assign(U.commande(U.qui()), { cote: c.c, autre: c.c === "grand" ? "petit" : "grand" }), p = liste(s, v).find((q) => q.n === c.p.n && q.k === c.p.k); if (!p) { setTimeout(() => U.dire("Cette panne n'existe plus. Demande un nouveau lien à ton professeur.", "ko", 9000), 400); return false; }
    const id = U.hacher(x).toString(36), avant = enCours(s.id); if (avant && avant.t && avant.t.id === id && U.reprendrePanne(s.id)) return true; poser(s, v, p, { graine: 5, prof: { id, t: String(c.t || "").slice(0, 160) } }); return true;
  }
  return avantLien ? avantLien(k, x, h) : false;
};
U.aidePlus = `<h3>Chercher une panne</h3>${AIDE}`;
})(window.SIP);
