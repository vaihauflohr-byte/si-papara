/* =====================================================================
   DS blancs sur papier (22 décembre 2026) : le sujet et le corrigé d'un tirage, en feuilles A4 à imprimer
   ou en document Word (.docx) modifiable. Chargé à la demande par ds-blanc.html (vues « papier »).
   - sujet(S, P, o) / corrige(S, P, o) : le HTML d'une feuille ; P = les valeurs du tirage, o.num = le numéro du sujet.
   - word(S, P, o, "sujet" | "corrige") : la même feuille en document Word (assets/word.js).
   Le même numéro redonne toujours les mêmes valeurs : le corrigé d'un sujet se retrouve avec son numéro.
   ===================================================================== */
window.DSB_PAPIER = (function () {
  "use strict";
  const { esc } = window.DSB_OUTILS, RACINE = "../";
  const fr = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
  const pts = (p) => `${fr(p)} point${p >= 2 ? "s" : ""}`;
  const somme = (L) => L.reduce((a, q) => a + q.pts, 0);
  const nomDoc = (o, quoi) => (quoi === "corrige" ? "Corrigé" : "Sujet") + (o.num ? ` n° ${o.num}` : "");

  /* les dessins sont faits pour l'écran : sur le papier, on les réduit tant que leur texte reste lisible (8 points au moins) */
  function reduire(html, k) {
    const d = document.createElement("div"); d.innerHTML = html || "";
    d.querySelectorAll("svg[viewBox]").forEach((s) => { const v = s.getAttribute("viewBox").split(/[ ,]+/).map(Number), w = v[2] || 400, haut = v[3] / w > 0.8, st = s.getAttribute("style") || "", m = /max-width:\s*([\d.]+)mm/.exec(st), l = Math.min(m ? +m[1] : 135, Math.max(60, Math.round(w * (haut ? Math.min(k, 0.25) : k))));          /* un dessin en hauteur (diagramme des exigences) : un peu plus petit, pour tenir sous le texte de la première page */ s.setAttribute("style", st.replace(/max-width:[^;]*;?/, "") + `max-width:${l}mm`); });
    return d.innerHTML;
  }
  const K_SUJET = 0.275, K_CORR = 0.25;          /* millimètres par unité du dessin */

  /* ---------- la feuille, en HTML ---------- */
  function cartouche(S, D, o, quoi) {
    const cell = (dt, dd) => `<div class="cell"><dt>${dt}</dt><dd>${dd}</dd></div>`;
    return `<header class="cart"><div class="logo"><img src="${RACINE}assets/logo-papara.svg" alt="Lycée Tuianu Le Gayic, Papara" width="76" height="76"></div>
      <div class="left"><div class="eyebrow">Lycée Tuianu Le Gayic, Papara · Terminale SI</div><h1>${esc(D.libelle || S.ds + " blanc")}<small>${esc(D.titre)}</small></h1><div class="eyebrow">${esc(D.theme || "")}</div></div>
      <dl class="right">${cell("Durée", esc(D.duree || S.duree_min + " min"))}${cell("Barème", "/20")}${o.essai ? cell("Essai", "n° " + o.essai) : cell(quoi === "corrige" ? "Corrigé" : "Sujet", o.num ? "n° " + o.num : "—")}${quoi === "corrige" ? cell("Pour", "le professeur") : cell("Note", "&nbsp;")}</dl></header>
      ${quoi === "corrige" ? "" : `<div class="pp-nom"><span>Nom</span><span>Prénom</span><span>Classe</span></div>`}`;
  }
  const titrePartie = (p) => `<h2 class="part">${p.titre}<span>${pts(somme(p.questions))}</span></h2>`;
  function sujet(S, P, o) {
    const D = S.make(P).DS;
    return `<article class="feuille pp">${cartouche(S, D, o, "sujet")}
      <p class="consignes">${D.consignes}</p>
      <h2 class="part">Présentation du système</h2><div class="pres">${reduire(D.presentation, K_SUJET)}</div>
      ${D.parties.map((p) => `${titrePartie(p)}${p.objectif ? `<p class="obj">${p.objectif}</p>` : ""}${p.intro ? `<div class="part-intro">${reduire(p.intro, K_SUJET)}</div>` : ""}
        ${p.questions.map((q) => `<section class="pp-q"><div class="pp-t"><b>Question ${esc(q.n)}</b>${q.dr ? `<i>${esc(q.dr)}</i>` : ""}<span>${pts(q.pts)}</span></div><div class="q-txt">${q.q}</div></section>`).join("")}`).join("")}
      ${(D.dr || []).map((x) => `<section class="pp-dr"><h2 class="part">Document réponse ${esc(x.id)}<span>à rendre avec la copie</span></h2><div class="pp-nom"><span>Nom</span><span>Prénom</span><span>Classe</span></div><p class="obj">${esc(x.titre)}</p>${x.html}</section>`).join("")}
    </article>`;
  }
  function corrige(S, P, o) {
    const D = S.make(P).DS;
    return `<article class="feuille pp corr">${cartouche(S, D, o, "corrige")}
      <p class="consignes">Les résultats sont arrondis à 3 chiffres significatifs, mais chaque calcul continue avec la valeur gardée par la calculatrice. Un résultat très proche est juste.</p>
      ${D.parties.map((p) => `${titrePartie(p)}
        ${p.questions.map((q) => `<section class="pp-q"><div class="pp-t"><b>Question ${esc(q.n)}</b><span>${pts(q.pts)}</span></div>${reduire(q.rep, K_CORR)}
          <table class="pp-b"><tbody>${(q.bareme || []).map(([t, n]) => `<tr><td>${t}</td><td>${fr(n)}</td></tr>`).join("")}</tbody></table>
          ${q.err ? `<p class="pp-err"><b>Erreurs fréquentes :</b> ${q.err}</p>` : ""}</section>`).join("")}`).join("")}
      ${(D.dr || []).filter((x) => x.corrige).map((x) => `<section class="pp-dr"><h2 class="part">Document réponse ${esc(x.id)} complété</h2>${x.corrige}</section>`).join("")}
    </article>`;
  }

  /* ---------- Word : le même sujet, avec assets/word.js (chargé à la demande) ---------- */
  let enRoute = null;
  const chargerWord = () => enRoute || (enRoute = new Promise((ok, ko) => { if (window.SIP_WORD) return ok(window.SIP_WORD); const s = document.createElement("script"); s.src = RACINE + "assets/word.js"; s.onload = () => ok(window.SIP_WORD); s.onerror = () => { enRoute = null; s.remove(); ko(new Error("réseau")); }; document.head.append(s); }));
  async function word(S, P, o, quoi) {
    const W = await chargerWord(), D = S.make(P).DS, A = W.atelier(), corr = quoi === "corrige", ds = D.libelle || S.ds + " blanc";
    const html = (s) => A.html(reduire(s, corr ? K_CORR : K_SUJET), {}, { classe: "pp" });
    let c = await W.cartouche(A, { sur: "Lycée Tuianu Le Gayic, Papara · Terminale SI", titre: ds, sous: D.titre, theme: D.theme, cases: [["Durée", D.duree || S.duree_min + " min"], ["Barème", "/20"], [corr ? "Corrigé" : "Sujet", o.num ? "n° " + o.num : "—"], corr ? ["Pour", "le professeur"] : ["Note", " "]] });
    const nom = W.par(W.run(W.NOM, {}), { esp: [160, 120] }), titre = (g, d, saut) => W.titre(W.enligne(g), d, saut);
    c += corr ? W.par("", { esp: [0, 60] }) : nom;
    c += W.par(W.enligne(corr ? "Les résultats sont arrondis à 3 chiffres significatifs, mais chaque calcul continue avec la valeur gardée par la calculatrice. Un résultat très proche est juste." : D.consignes, { i: true }), {});
    if (!corr) c += titre("Présentation du système") + await html(D.presentation);
    for (const p of D.parties) {
      c += titre(p.titre, pts(somme(p.questions)));
      if (!corr && p.objectif) c += W.par(W.enligne(p.objectif, { i: true }), {});
      if (!corr && p.intro) c += await html(p.intro);
      for (const q of p.questions) {
        c += W.par(W.run("Question " + q.n, { b: true }) + (q.dr && !corr ? W.run("  sur le document réponse " + q.dr, { i: true, coul: W.GRIS, sz: 20 }) : "") + W.TAB + W.run(pts(q.pts), { coul: W.GRIS, sz: 20 }), { style: "Titre2" });
        c += await html(corr ? q.rep : q.q);
        if (corr) {
          const b = document.createElement("table"); b.setAttribute("style", "width:100%"); b.innerHTML = `<tbody>${(q.bareme || []).map(([a, n]) => `<tr><td style="width:88%">${a}</td><td style="width:12%;text-align:center">${fr(n)}</td></tr>`).join("")}</tbody>`;
          c += A.tableau(b, { nu: true }) + W.par(q.err ? W.run("Erreurs fréquentes : ", { b: true, sz: 20 }) + W.enligne(q.err, { sz: 20 }) : "", { esp: [50, 60] });
        }
      }
    }
    for (const d of D.dr || []) { if (corr && !d.corrige) continue; c += titre(`Document réponse ${d.id}${corr ? " complété" : ""}`, corr ? "" : "à rendre avec la copie", true); if (!corr) c += nom + W.par(W.run(d.titre, { i: true }), {}); c += await html(corr ? d.corrige : d.html); }
    return W.fichier(A, { titre: `${ds} : ${D.titre}. ${nomDoc(o, quoi)}`, pied: `${ds} · ${nomDoc(o, quoi).toLowerCase()}`, corps: c });
  }
  return { sujet, corrige, word, nomDoc };
})();
