/* =====================================================================
   SI Papara — Usine 3D : les missions (27 décembre 2026)
   Le panneau « Mission », la vérification en direct sur la machine, la note et l'envoi au professeur.
   « Vérifier » remet la machine à zéro, joue l'essai de la mission (scenes.js) six fois plus vite, coche ce qui marche et s'arrête
   à l'instant de l'erreur. « Revoir au ralenti » rejoue le même essai (même suite de colis) et ralentit juste avant l'erreur.
   Note de la première réussite : 20, −2 par vérification ratée, −3 si l'indice est ouvert, jamais moins de 10 (comme les défis de Schéma simu).
   Module envoyé au suivi : usine-<mission>, type « externe ».
   ===================================================================== */
(function (SIP) {
"use strict";
const U = SIP.USINE, E = U.E, esc = U.esc, $ = (q) => document.querySelector(q), PTS = (n) => "●".repeat(n) + "○".repeat(3 - n), fr = (x) => String(x).replace(".", ",");
const NIV = ["", "pour commencer", "pour progresser", "pour aller loin"];

/* ---------- la mémoire d'une mission : { ess: vérifications ratées, ind: indice ouvert, note, quand, envoye } ---------- */
const lire = (U.suiviM = (id) => ((U.memoire().missions || {})[id] || {})), ranger = (id, o) => { const d = U.memoire(); d.missions = d.missions || {}; d.missions[id] = Object.assign({}, d.missions[id], o); U.memoriser(d); };
const enJeu = (S) => Math.max(10, 20 - 2 * (S.ess || 0) - (S.ind ? 3 : 0));

U.choisirMission = (id, o) => {
  const R = U.mission(id); if (!R) return false; if (E.essai) U.finirEssai(null); const meme = E.scene === R.s && E.mode === "mission"; E.mi = R; E.verdict = null; if (U.quitterMode) U.quitterMode(); E.mode = "mission"; E.run = false; E.pause = false;
  const rg = o && o.regard;   // le professeur regarde le programme d'un étudiant : sa commande, son tirage, son programme
  if (rg) { const v = U.commande(rg.qui); U.ouvrir({ scene: R.s, v, flux: R.m.flux(v), prog: rg.prog, graine: 1 + (U.hacher(rg.qui) % 9973), regard: rg }); }
  else if (!meme || (o && o.neuf)) { U.ouvrir({ scene: R.s, flux: R.m.flux(U.commande(U.qui())) }); if (U.reprendreCompte) U.reprendreCompte(); } else U.monter(R.m.flux(E.v)); const d = U.memoire(); d.derniere = id; U.memoriser(d); U.onglet("mission"); vue(); U.barre(); return true;
};

/* ---------- le panneau ---------- */
function vue() {
  const z = $("#us-mission"); if (E.mode !== "mission" || !E.mi) return; const { s, m, i } = E.mi, S = lire(m.id), v = E.v, T = E.essai, L = m.etapes(v), V = E.verdict;
  const rg = E.regard, bandeau = rg ? `<div class="mi-regard" role="note"><b>Programme de ${esc(rg.de || "un étudiant")}</b>${rg.maj && U.dateC ? ` · gardé le ${esc(U.dateC(rg.maj))}` : ""}<br>Avec sa commande. Rien ne change chez lui, rien n'est gardé ni envoyé. <button type="button" class="btn sec" data-o="quitterRegard" title="Fermer ce programme et retrouver le tien">Revenir à mon travail</button></div>` : "";
  const suite = bandeau + `<ol class="mi-suite" aria-label="Les missions de la scène">${s.missions.map((x, k) => { const f = lire(x.id).note != null; return `<li><button type="button" data-mi="${x.id}" class="${k === i ? "ici" : ""}${f ? " fait" : ""}"${k === i ? ' aria-current="step"' : ""} title="${esc(x.titre)}${f ? " · réussie" : ""}">${k + 1}${f && k !== i ? "✓" : ""}</button></li>`; }).join("")}</ol>`;
  const etapes = (faites, ko) => `<ol class="mi-et">${L.map((t, k) => `<li class="${faites[k] ? "ok" : k === ko ? "ko" : T && k === faites.length ? "en" : ""}"><i aria-hidden="true">${faites[k] ? "✓" : k === ko ? "×" : ""}</i><span>${t}</span></li>`).join("")}</ol>`;
  if (T) { z.innerHTML = `${suite}<h2>${m.titre}</h2><p class="mi-niv">Vérification en cours : l'essai appuie lui-même sur les boutons.</p>${etapes(T.T.faites)}<div class="mi-act"><button type="button" class="btn sec" data-o="vite">Résultat tout de suite</button><button type="button" class="btn sec" data-o="stop">Arrêter l'essai</button></div>`; return; }
  let h = `${suite}<h2>${m.titre}</h2><p class="mi-niv"><b>${PTS(m.niveau)}</b> ${NIV[m.niveau]} · mission ${i + 1} sur ${s.missions.length}${S.note != null ? ` · réussie, <strong>${S.note} / 20</strong>` : ""}</p>`;
  if (V && V.ok) h += `<div class="mi-v ok"><b class="t">Mission réussie${V.neuve ? ` : ${S.note} / 20` : ""}</b>${V.neuve ? pourquoi(S) : S.note != null ? `Ta note reste ${S.note} / 20.` : ""} ${V.envoi || ""}<div class="mi-act">${s.missions[i + 1] ? `<button type="button" class="btn large" data-mi="${s.missions[i + 1].id}">Mission suivante : ${esc(s.missions[i + 1].titre)}</button>` : (() => { const n = U.SCENES[U.SCENES.indexOf(s) + 1]; return n ? `<button type="button" class="btn large" data-mi="${n.missions[0].id}">Scène suivante : ${esc(n.titre)}</button>` : `<span class="large">Tu as fini toutes les missions.</span>`; })()}</div></div>${etapes(L.map(() => 1))}`;
  else if (V) h += `<div class="mi-v ko" role="alert"><b class="t">Pas encore.</b>${esc(V.dit)}<div class="mi-act"><button type="button" class="btn" data-o="programmer">Corriger</button><button type="button" class="btn sec" data-o="revoir">Revoir au ralenti</button></div></div>${etapes(V.faites, V.i)}`;
  h += `<p class="mi-cde">${s.dit ? esc(s.dit) + " " : ""}${s.commande ? s.commande(v, i) : ""}</p><ul class="mi-dem">${m.demande(v).map((t) => `<li>${t}</li>`).join("")}</ul><p class="mi-rap">${m.rappel}</p>`;
  h += `<div class="mi-act"><button type="button" class="btn${U.vide() ? "" : " sec"}" data-o="programmer">Programmer</button><button type="button" class="btn${U.vide() ? " sec" : ""}" data-o="verifier">Vérifier</button></div><p class="mi-note">${S.note != null ? "Tu peux recommencer : ta note ne baisse pas." : `Si tu réussis maintenant : <b>${enJeu(S)} / 20</b>. Chaque vérification ratée enlève 2 points, l'indice 3 points ; jamais moins de 10.`}</p>`;
  h += S.ind || S.note != null ? `<details class="mi-ind"${S.ind ? " open" : ""}><summary>L'indice</summary><p>${m.indice(v)}</p></details>` : `<p><button type="button" class="btn-lien" data-o="indice">Voir l'indice (−3 points)</button></p>`; z.innerHTML = h;
}
U.vueMission = vue;
const pourquoi = (S) => { const L = []; if (S.ess) L.push(`${S.ess} vérification${S.ess > 1 ? "s" : ""} ratée${S.ess > 1 ? "s" : ""}`); if (S.ind) L.push("indice ouvert"); return L.length ? `(${L.join(", ")}).` : "Du premier coup."; };
U.consigne = () => (E.mode === "mission" && E.mi ? { titre: E.mi.m.titre, html: `<ul>${E.mi.m.demande(E.v).map((t) => `<li>${t}</li>`).join("")}</ul><p>${E.mi.m.rappel}</p>` } : null);

/* =====================================================================
   VÉRIFIER
   ===================================================================== */
const bandeau = (t) => `<span class="pt"></span><span>${t}</span>`;
function poserEssai(graine, vit, texte) { const m = E.mi.m; E.verdict = null; E.pause = false; E.main = {}; E.run = false; E.essai = null; U.monter(m.flux(E.v), graine); const K = E.K; K.main = {}; K.demarrer(); E.essai = { T: new U.Essai(K, m, E.v), vit, graine, bandeau: bandeau(texte) }; U.barre(); U.panneauES(); U.dire(""); }
U.verifier = () => {
  if (E.essai || !E.mi) return; if (!U.pret(true)) return; const m = E.mi.m, S = lire(m.id); E.debut = E.debut || Date.now(); E.rejoue = false;
  poserEssai(U.hacher(`${U.qui()}:${m.id}:${(S.ess || 0) + (S.fois || 0) * 31}:${Date.now() >> 14}`), 6, "<b>Vérification</b> · six fois plus vite"); U.onglet("mission"); vue(); if (window.innerWidth <= 900) $("#us-mission").scrollTop = 0;
};
U.suivreEssai = () => { const T = E.essai; if (!T || T.vu === T.T.faites.length) return; T.vu = T.T.faites.length; if (E.ong === "mission") vue(); };
// aller droit au résultat, sans attendre l'image
U.finirVite = () => { const T = E.essai; if (!T) return; let r = null, n = 0; while (!r && n++ < 60 * 900) { r = T.T.pas(); if (!r) E.K.tour(); } U.finirEssai(r || { ok: false, dit: "L'essai est trop long : la machine n'avance plus.", i: T.T.faites.length }); };
U.finirEssai = (r) => {
  const T = E.essai; if (!T) return; E.essai = null; const m = E.mi.m; E.sale = true; if (T.T && T.T.ranger) T.T.ranger();   // une panne posée par l'essai ne reste pas
  if (!r) { E.verdict = null; E.run = false; U.monter(m.flux(E.v)); vue(); U.barre(); return; }                              // arrêté par l'élève : ça ne compte pas
  E.verdict = { ok: r.ok, dit: r.dit, i: r.i, faites: T.T.faites.slice(), t: E.K.m.t, graine: T.graine }; E.pause = true; const S = lire(m.id);
  if (!E.rejoue) {
    if (r.ok) { if (S.note == null) { const n = enJeu(S); ranger(m.id, { note: n, quand: Date.now(), duree: Math.min(7200, Math.round((Date.now() - (E.debut || Date.now())) / 1000)), lang: U.API.prog.lang }); E.verdict.neuve = true; E.debut = 0; envoyer(m.id); } else ranger(m.id, { fois: (S.fois || 0) + 1 }); }
    else if (S.note == null) ranger(m.id, { ess: (S.ess || 0) + 1 }); else ranger(m.id, { fois: (S.fois || 0) + 1 });
  }
  if (r.ou && !r.ok) { E.eclatQ = r.ou.K ? r.ou : null; if (E.eclatQ) E.eclat = 3; else for (const n of E.V.N) if (n.colis === r.ou) { n.q = r.ou; E.eclatQ = r.ou; E.eclat = 3; } }
  E.run = false; E.K.arreter(); U.barre(); U.panneauES(); U.onglet("mission"); vue(); const z = $("#us-mission"); z.scrollTop = 0; if (r.ok) U.dire("Mission réussie. Bravo !", "ok"); else U.dire(esc(r.dit), "ko", 7000);
};
// le même essai : vite jusqu'à cinq secondes avant l'erreur, puis au ralenti
U.revoir = () => { const V = E.verdict; if (!V || V.ok) return; E.rejoue = true; poserEssai(V.graine, 0.5, "<b>Au ralenti</b> · les cinq dernières secondes"); const T = E.essai, fin = V.t - 5; let r = null; while (E.K.m.t < fin && !r) { r = T.T.pas(); if (!r) E.K.tour(); } E.sale = true; if (r) U.finirEssai(r); else vue(); };

/* ---------- l'envoi au professeur ---------- */
const envoyables = () => U.session() && !U.apercu() && SIP.ecrire;
async function envoyer(id) {
  const R = U.mission(id), S = lire(id); if (!R || S.note == null || S.envoye) return; const dire = (t) => { if (E.verdict && E.mi && E.mi.m.id === id) { E.verdict.envoi = t; vue(); } };
  if (E.regard) return dire("Programme d'un étudiant : rien n'est gardé ni envoyé."); if (U.apercu()) return dire("Aperçu professeur : rien n'est envoyé."); if (!envoyables()) return dire("Tu n'es pas connecté : ta note reste sur cet appareil. Connecte-toi au site pour que ton professeur la voie.");
  const details = [{ q: `Mission ${R.i + 1} sur ${R.s.missions.length} · ${R.m.titre}`, rep: "réussie", attendu: "réussie", ok: true, essais: S.ess || 0, indice: !!S.ind, niveau: R.m.niveau, langage: { ladder: "Ladder", grafcet: "GRAFCET", fbd: "logigramme", st: "texte structuré" }[S.lang] || "" }];
  try { await SIP.ecrire("enregistrer", { module: "usine-" + id, titre: `Usine 3D · ${R.s.court} : ${R.m.titre}`, type: "externe", score: S.note, score_max: 20, duree_s: S.duree || 0, details }); ranger(id, { envoye: 1 }); dire("Ton professeur la voit."); }
  catch (e) { dire(e && e.message === "SESSION_EXPIREE" ? "Ta connexion a expiré : reconnecte-toi, elle partira toute seule." : "L'envoi attend le réseau : elle partira toute seule."); }
}
U.envoyerReste = () => { if (envoyables()) for (const s of U.SCENES) for (const m of s.missions) { const S = lire(m.id); if (S.note != null && !S.envoye) envoyer(m.id); } };

/* ---------- les fenêtres ---------- */
// Une scène par volet : celle où l'on est reste ouverte, les autres se déplient ; les pannes et « Construire » restent ainsi à portée de vue.
U.o_scenes = () => { const ici = E.scene && E.mode !== "construire" ? E.scene.id : "", faites = (s) => s.missions.filter((m) => lire(m.id).note != null).length, ouverte = U.SCENES.some((s) => s.id === ici) ? ici : (U.SCENES.find((s) => faites(s) < s.missions.length) || U.SCENES[0]).id;
  const d = U.fenetre("Les missions", U.SCENES.map((s) => `<details class="fe-sc"${s.id === ouverte ? " open" : ""}><summary><b>${esc(s.titre)}</b><span${faites(s) === s.missions.length ? ' class="ok"' : ""}>${faites(s) === s.missions.length ? "✓ " : ""}${faites(s)} / ${s.missions.length}</span></summary><p>${esc(s.dit)}</p><div class="fe-l">${s.missions.map((m, i) => { const S = lire(m.id); return `<button type="button" class="fe-m${S.note != null ? " fait" : ""}" data-mi="${m.id}"><span class="no">${S.note != null ? "✓" : i + 1}</span><span><b>${esc(m.titre)}</b><small>${PTS(m.niveau)} ${NIV[m.niveau]}</small></span><span class="nt">${S.note != null ? S.note + " / 20" : ""}</span></button>`; }).join("")}</div></details>`).join("") + (U.autresModes ? U.autresModes() : "")); void d; };
U.o_verifier = () => U.verifier(); U.o_revoir = () => U.revoir(); U.o_vite = () => U.finirVite(); U.o_stop = () => U.finirEssai(null); U.o_indice = () => { ranger(E.mi.m.id, { ind: 1 }); vue(); };
U.o_aide = () => U.fenetre("Comment ça marche", `<ol class="fe-a"><li><b>Lis la mission</b>, à droite. Les capteurs et les moteurs sont déjà reliés à l'automate : tu écris seulement le programme.</li><li><b>Découvre la machine</b> : dans « Entrées, sorties », automate à l'arrêt, touche une sortie. Le tapis tourne, le poussoir sort. Touche une ligne : la pièce s'éclaire.</li><li><b>Programme</b> en Ladder, en GRAFCET, en logigramme ou en texte structuré. Les noms (S1, B1, KM1…) sont déjà donnés.</li><li><b>Lance</b>, puis appuie sur S1 : sur le pupitre de la machine ou sur les boutons du bas.</li><li><b>Vérifie</b> : la machine refait l'essai toute seule. Si quelque chose ne va pas, elle s'arrête à cet instant et te dit pourquoi.</li></ol><h3>Tourner autour de la machine</h3><p>À la souris : glisse pour tourner, bouton droit (ou Maj) pour déplacer, molette pour zoomer. Au doigt : un doigt tourne, deux doigts déplacent et zooment. Au clavier : les flèches, + et −. Espace arrête le temps.</p><h3>Ce que tu dois savoir</h3><p>Une cellule vaut 1 quand un colis coupe son rayon. S2 et AU valent 1 au repos et 0 quand on appuie. Une électrovanne à 1 fait sortir le poussoir ; à 0, il rentre tout seul. Sur la trémie, B1 vaut 1 quand une caisse est sous le bec, B2 quand elle est pleine ; la vanne à 1 laisse couler le produit, à 0 elle se ferme.</p><p>Sur une vraie machine, l'arrêt d'urgence ne passe jamais par le seul programme : un relais ou un automate de sécurité coupe aussi la puissance des moteurs (NF EN ISO 13850, NF EN 60204-1).</p><h3>Ton travail</h3><p>Ton programme est gardé sur cet appareil. Si tu es connecté au site, il est aussi gardé sur ton compte : tu le retrouves sur un autre ordinateur, une tablette ou ton téléphone.</p>${U.aidePlus || ""}`);
document.addEventListener("click", (e) => { const b = e.target.closest("[data-mi]"); if (!b) return; U.fermer(); U.choisirMission(b.dataset.mi); });
void fr;
})(window.SIP);
