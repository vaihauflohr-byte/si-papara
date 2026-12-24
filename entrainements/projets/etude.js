/* =====================================================================
   Projets BTS 2 — étape 2 « Simuler et choisir les constituants » : l'étude de la partie de l'étudiant
   (données : contenu/projets-etudes.js ; méthode commune : P.parcours.etape2). Cinq volets : Données, Calculs, Simulation, Choix,
   Nomenclature et devis. Chaque résultat est vérifié tout de suite, avec la raison quand il est faux ; la bonne réponse n'est
   jamais affichée. À la fin : la note de calcul, la nomenclature et le devis s'imprime (PDF) ou part dans un tableur (CSV).

     SIP_ETUDE.monter(boite, { id, etat, modif, mien, nom, partie })   etat : ETAT.etudes[id], modifié sur place ; modif() l'enregistre
     SIP_ETUDE.resume(id, etat)                                        pour l'espace du professeur

   etat : r {question: texte tapé}, j {question: calcul posé, ou source d'un réglage}, n {question: vérifications fausses},
          k {choix: {r: référence, q: quantité, p: pourquoi, f: vraie référence, v: 1 si vérifié}}, e {numéro d'essai: {o: observé, c: "ok" | "ko"}},
          p [{r: référence, q: quantité}], h {travail: heures}, t {tf, tm, ttc}
   ===================================================================== */
(function (g) {
  "use strict";
  const P = g.SIP_PROJETS; if (!P || !P.etudes) return;
  const PARC = () => (P.parcours && P.parcours.etape2) || {};
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nf = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 0 : d });
  const lire = (t, u) => (g.SIP_NOMBRE ? g.SIP_NOMBRE.lire(t, u) : Number(String(t).replace(/\s/g, "").replace(",", ".")));
  const objet = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});

  // les contrôles, brouillés par build.py (« brouiller ») : relus ici
  const CTL = {};
  function lireCtl(id) {
    if (CTL[id]) return CTL[id];
    try {
      const b = atob(P.controles[id]), k = new TextEncoder().encode(id + "étape 2"), o = new Uint8Array(b.length);
      for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i) ^ k[i % k.length];
      CTL[id] = JSON.parse(new TextDecoder().decode(o));
    } catch (e) { CTL[id] = {}; }
    return CTL[id];
  }
  function normal(e) {
    e = objet(e);
    for (const c of ["r", "j", "n", "k", "e", "h", "t"]) e[c] = objet(e[c]);
    e.p = Array.isArray(e.p) ? e.p.filter((x) => x && P.catalogue[x.r]) : [];
    return e;
  }

  /* ---------- vérifier ---------- */
  // un nombre → { ok : true, false ou null (vide), msg }
  function verifier(id, q, texte, unite) {
    if (!String(texte == null ? "" : texte).trim()) return { ok: null, msg: "" };
    const v = lire(texte, unite || undefined), c = lireCtl(id)[q];
    if (!Number.isFinite(v)) return { ok: false, lisible: false, msg: g.SIP_NOMBRE ? g.SIP_NOMBRE.dit(texte, unite) : "Écris un nombre." };
    if (!c) return { ok: null, msg: "" };
    const pres = (a, t) => Math.abs(v - a) <= Math.max(1e-9, Math.abs(a) * t);
    if (pres(c.v, c.t + 1e-9)) return { ok: true, msg: "" };
    const E = (c.p || []).map(([a, m]) => [Math.abs(v - a) / Math.abs(a || 1), m]).filter((x) => x[0] <= 0.012).sort((x, y) => x[0] - y[0]);   // l'erreur connue la plus proche
    if (E.length) return { ok: false, lisible: true, msg: E[0][1] };
    const e = Math.abs(v - c.v) / Math.abs(c.v);
    return { ok: false, lisible: true, msg: e < 0.08 ? "Tu y es presque : garde plus de chiffres pendant le calcul, et n'arrondis qu'à la fin." : v > c.v * 5 || v < c.v / 5 ? "Pas le bon ordre de grandeur : regarde les unités, puis la formule." : "Ce n'est pas ça. Relis tes données, puis ouvre l'aide." };
  }
  const plage = (q) => (Array.isArray(q) ? q : [1, 1]);
  function verifierChoix(id, c, x) {
    const k = lireCtl(id)[c[0]] || {}, L = [];
    if (!x || !x.r) return { ok: null, L };
    const bon = (k.ok || []).indexOf(x.r) >= 0;
    if (!bon) L.push((k.non || {})[x.r] || "Ce matériel ne convient pas.");
    const q = lire(x.q == null ? "1" : x.q), [a, b] = plage(k.q);
    let quantite = true;
    if (!Number.isFinite(q) || q <= 0) { quantite = false; L.push("Écris la quantité."); }
    else if (bon && (q < a || q > b)) { quantite = false; L.push(q < a ? "La quantité est trop petite : compte encore." : "La quantité est trop grande : compte encore."); }
    return { ok: bon && quantite, bon, quantite, L };
  }

  /* ---------- la nomenclature et le devis ---------- */
  const DELAI = { S: "en stock", F: "par bateau, 8 semaines" };
  function lignes(id, e) {
    const E = P.etudes[id], L = [];
    for (const c of E.choix) { const x = e.k[c[0]]; if (x && x.r && P.catalogue[x.r]) L.push({ r: x.r, q: Math.max(0, lire(x.q == null ? "1" : x.q) || 0), pour: c[1], k: c[0], f: x.f || "", p: x.p || "" }); }
    e.p.forEach((x, i) => L.push({ r: x.r, q: Math.max(0, lire(x.q) || 0), pour: "", i }));
    for (const l of L) { const a = P.catalogue[l.r]; l.d = a[0]; l.pu = a[1]; l.s = a[2]; l.m = a[3]; l.fam = a[4]; l.tot = l.pu * l.q; }
    return L;
  }
  function devis(id, e) {
    const L = lignes(id, e), M = PARC(), taux = (M.bareme || {}).taux || 6000, T = M.taches_mo || [], tva = M.tva || { fournitures: 16, main_oeuvre: 13 };
    const heures = T.reduce((s, [k]) => s + Math.max(0, lire(e.h[k] || "") || 0), 0), hRemplies = T.filter(([k]) => (lire(e.h[k] || "") || 0) > 0).length;
    const F = L.reduce((s, l) => s + l.tot, 0), MO = heures * taux;
    const env = L.find((l) => l.fam === "enveloppe"), modules = L.filter((l) => l.fam !== "enveloppe").reduce((s, l) => s + l.m * l.q, 0);
    return { L, F, MO, heures, hRemplies, taux, HT: F + MO, tf: (F * tva.fournitures) / 100, tm: (MO * tva.main_oeuvre) / 100, ttc: F * (1 + tva.fournitures / 100) + MO * (1 + tva.main_oeuvre / 100), tva, modules, reserve: Math.ceil(modules * 1.2 - 1e-9), capacite: env ? env.m : 0, enveloppe: env || null };
  }
  function oublis(id, e) {
    const R = new Set(lignes(id, e).filter((l) => l.q > 0).map((l) => l.r));
    return P.etudes[id].attendu.filter((a) => !a[1].some((r) => R.has(r)));
  }
  const questionsDe = (E) => ({ calculs: E.calculs, reglages: E.simu.reglages || [], resultats: E.simu.resultats || [] });
  function compter(id, e) {
    const E = P.etudes[id], Q = questionsDe(E), juste = (q, u) => verifier(id, q, e.r[q], u).ok === true;
    const n = (L, u) => L.filter((q) => juste(q[0], q[u])).length;
    const essais = E.simu.essais || [], D = devis(id, e), c = {
      calculs: [n(Q.calculs, 3), Q.calculs.length],
      simu: [n(Q.reglages, 2) + n(Q.resultats, 3) + essais.filter((x, i) => e.e[i] && e.e[i].c && String(e.e[i].o || "").trim()).length, Q.reglages.length + Q.resultats.length + essais.length],
      choix: [E.choix.filter((x) => e.k[x[0]] && e.k[x[0]].v && verifierChoix(id, x, e.k[x[0]]).ok).length, E.choix.length],
      devis: [(oublis(id, e).length ? 0 : 1) + (D.hRemplies === (PARC().taches_mo || []).length && D.hRemplies ? 1 : 0) + (tvaJuste(e, D) ? 1 : 0), 3],
    };
    c.total = ["calculs", "simu", "choix", "devis"].reduce((s, k) => [s[0] + c[k][0], s[1] + c[k][1]], [0, 0]);
    return c;
  }
  const proche = (a, b) => Number.isFinite(a) && b > 0 && Math.abs(a - b) <= Math.max(2, b * 0.002);
  const tvaJuste = (e, D) => proche(lire(e.t.tf || ""), D.tf) && proche(lire(e.t.tm || ""), D.tm) && proche(lire(e.t.ttc || ""), D.ttc);

  /* ---------- l'affichage ---------- */
  const VOLETS = [["donnees", "Données"], ["calculs", "Calculs"], ["simu", "Simulation"], ["choix", "Choix"], ["devis", "Nomenclature et devis"]];
  const etatPuce = (v) => (v.ok === true ? `<span class="chip ok">Juste ✓</span>` : v.ok === false ? `<span class="chip ko">À revoir</span>` : "");
  const tableau = (t) => `<div class="table-defil"><table><thead><tr>${t.cols.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${t.lignes.map((l) => `<tr>${l.map((x, i) => `<td>${i ? esc(x) : `<b>${esc(x)}</b>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

  function monter(boite, o) {
    const id = o.id, E = P.etudes[id], M = PARC(); if (!E) { boite.innerHTML = ""; return; }
    const e = normal(o.etat), mien = !!o.mien, modif = () => { o.modif(); compteurs(); };
    const cleVolet = "sip_etude_volet:" + id; let volet = "donnees";
    try { volet = sessionStorage.getItem(cleVolet) || "donnees"; } catch (x) { }
    if (!VOLETS.some((v) => v[0] === volet)) volet = "donnees";
    const montre = {};   // les messages affichés : question → vérification (rien n'est jugé avant que l'étudiant ait fini de taper)
    for (const L of Object.values(questionsDe(E))) for (const q of L) { const v = verifier(id, q[0], e.r[q[0]], q[3] !== undefined ? q[3] : q[2]); if (v.ok !== null) montre[q[0]] = v; }

    const question = (q) => {
      const [k, t, txt, u, aide, apres] = q, v = montre[k] || { ok: null, msg: "" };
      return `<div class="et-q ${v.ok === true ? "ok" : v.ok === false ? "ko" : ""}" data-q="${k}" data-u="${esc(u)}"><div class="et-t"><b>${esc(t)}</b><span class="et-puce">${etatPuce(v)}</span></div><p>${esc(txt)}</p>
        <div class="et-cr"><div class="et-l"><label class="court" for="et-j-${k}">${k[0] === "s" ? "Où tu l'as lu" : "Ton calcul : formule et valeurs"}</label><input type="text" id="et-j-${k}" data-j="${k}" maxlength="300" autocomplete="off" value="${esc(e.j[k] || "")}"></div>
        <div class="et-r"><label class="court" for="et-r-${k}">Résultat${u ? ` (${esc(u)})` : ""}</label><input type="text" inputmode="decimal" id="et-r-${k}" data-r="${k}" autocomplete="off" maxlength="30" value="${esc(e.r[k] || "")}"><button class="btn petit" type="button" data-ver="${k}">Vérifier</button></div></div>
        <p class="et-m" role="status">${message(v, apres)}</p>
        <details class="et-a"><summary>Aide</summary><p>${esc(aide)}</p></details></div>`;
    };
    const message = (v, apres) => (v.ok === true ? (apres ? `<span class="discret">${esc(apres)}</span>` : "") : v.ok === false ? `<span class="et-ko">${esc(v.msg)}</span>` : "");
    const trouver = (k) => { for (const L of Object.values(questionsDe(E))) for (const q of L) if (q[0] === k) return q; return null; };

    // le schéma et les données, sous la main dans chaque volet
    const rappel = `<details class="et-rappel no-print"><summary>Mon schéma et mes données</summary><figure class="synoptique large">${E.figure.svg}</figure>${tableau(E.donnees)}${(E.notes || []).map((x) => `<p class="discret">${esc(x)}</p>`).join("")}</details>`;
    const corps = {
      donnees: () => `<p>${esc(E.but)}</p>
        <figure class="synoptique large">${E.figure.svg}<figcaption>${esc(E.figure.titre)}</figcaption></figure>
        <h3>Les réponses à tes questions de l'étape 1</h3>
        <dl class="et-rep">${E.reponses.map(([q, r]) => `<dt>${esc(q)}</dt><dd${/anglais/.test(q) ? ' lang="en"' : ""}>${esc(r)}</dd>`).join("")}</dl>
        <h3>${esc(E.donnees.titre)}</h3>${tableau(E.donnees)}
        ${(E.notes || []).map((x) => `<p class="discret">${esc(x)}</p>`).join("")}
        <p class="discret">Le reste est dans l'onglet « Le cas » : c'est le relevé de ta visite. Le catalogue et les prix sont ceux d'un fournisseur fictif.</p>
        ${suite("calculs", "Faire les calculs")}`,
      calculs: () => `<p>À la main, avec ta calculatrice. Pose le calcul, puis écris le résultat : le site te dit tout de suite s'il est juste.</p>${rappel}
        ${E.calculs.map(question).join("")}${suite("simu", "Passer à la simulation")}`,
      simu: () => {
        const S = E.simu, essais = S.essais || [];
        const ouvrir = (nom, lien, txt) => `<div class="carte et-outil"><div><b>${esc(nom)}</b><br><span class="discret">${esc(txt)}</span></div><a class="btn plein" href="${esc(lien)}" target="_blank" rel="noopener">Ouvrir l'outil ↗</a></div>`;
        return `<p>${esc(S.intro)}</p>${rappel}
        ${ouvrir(S.outil, S.lien, `Il s'ouvre dans un autre onglet du navigateur.${/#cables/.test(S.lien) ? " Tu peux aussi le faire dans Elec Calc ou Caneco : les résultats sont très proches." : ""}`)}
        ${(S.reglages || []).length ? `<h3>1. Mes réglages <span class="discret">chaque valeur, et d'où elle vient</span></h3>
        <div class="table-defil"><table class="et-reg et-fiche"><thead><tr><th>Réglage</th><th>Valeur</th><th>D'où elle vient</th></tr></thead><tbody>${S.reglages.map(([k, t, u]) => { const v = montre[k] || { ok: null };
          return `<tr data-q="${k}" data-u="${esc(u)}" class="${v.ok === true ? "ok" : v.ok === false ? "ko" : ""}"><td><b>${esc(t)}</b><span class="et-m" role="status">${message(v, "")}</span></td><td data-l="Valeur"><span class="et-u"><input type="text" inputmode="decimal" data-r="${k}" autocomplete="off" maxlength="20" value="${esc(e.r[k] || "")}" aria-label="${esc(t)}">${u ? `<span>${esc(u)}</span>` : ""}</span><span class="et-puce">${etatPuce(v)}</span></td><td data-l="D’où elle vient"><input type="text" data-j="${k}" maxlength="120" autocomplete="off" value="${esc(e.j[k] || "")}" aria-label="D'où vient : ${esc(t)}" placeholder="EDT, rapport, visite…"></td></tr>`; }).join("")}</tbody></table></div>` : ""}
        ${(S.resultats || []).length ? `<h3>${(S.reglages || []).length ? "2" : "1"}. Ce que je lis dans la simulation</h3>${S.resultats.map(question).join("")}` : ""}
        ${essais.length ? `<h3>${1 + ((S.reglages || []).length ? 1 : 0) + ((S.resultats || []).length ? 1 : 0)}. Mes essais <span class="discret">ce que tu attends, ce que tu vois</span></h3>
        ${S.suite ? ouvrir(...S.suite) : ""}
        <div class="table-defil"><table class="et-ess et-fiche"><thead><tr><th>Essai</th><th>Ce que le client attend</th><th>Ce que j'observe</th><th>Conforme ?</th></tr></thead><tbody>${essais.map(([a, b], i) => { const x = objet(e.e[i]);
          return `<tr data-e="${i}"><td><b>${esc(a)}</b></td><td data-l="Ce que le client attend">${esc(b)}</td><td data-l="Ce que j’observe"><textarea rows="2" data-eo="${i}" maxlength="300" aria-label="Ce que j'observe : ${esc(a)}">${esc(x.o || "")}</textarea></td><td data-l="Conforme ?"><div class="seg" role="group" aria-label="Conforme : ${esc(a)}"><button type="button" data-ec="ok" class="${x.c === "ok" ? "on" : ""}" aria-pressed="${x.c === "ok"}">Oui</button><button type="button" data-ec="ko" class="${x.c === "ko" ? "on" : ""}" aria-pressed="${x.c === "ko"}">Non</button></div></td></tr>`; }).join("")}</tbody></table></div>
        <p class="discret">Un essai non conforme n'est pas une faute : corrige ton montage ou ton programme, puis refais-le. Garde une capture d'écran pour ta note.</p>` : ""}
        <div class="carte info"><b>Pour viser N4.</b> ${esc(E.loin)}</div>${suite("choix", "Choisir le matériel")}`;
      },
      choix: () => `<p>Pour chaque besoin : compare, choisis, compte, et écris pourquoi en une phrase. Plusieurs matériels peuvent convenir. Prix fictifs, en XPF hors taxes.</p>${rappel}${E.choix.map(carteChoix).join("")}${suite("devis", "Finir la nomenclature et le devis")}`,
      devis: () => voletDevis(),
    };
    const suite = (v, t) => `<p class="et-suite no-print"><button class="btn plein" type="button" data-volet="${v}">${esc(t)} →</button></p>`;
    function carteChoix(c) {
      const [k, t, regarder, refs, unite] = c, x = objet(e.k[k]), v = x.v ? verifierChoix(id, c, x) : { ok: null, L: [] };
      return `<section class="et-c ${v.ok === true ? "ok" : v.ok === false ? "ko" : ""}" data-k="${k}"><div class="et-t"><h3>${esc(t)}</h3><span class="et-puce">${etatPuce(v)}</span></div>
        <p class="discret"><b>À regarder :</b> ${esc(regarder)}</p>
        <div class="et-opt" role="radiogroup" aria-label="${esc(t)}">${refs.map((r) => { const a = P.catalogue[r];
          return `<label class="${x.r === r ? "on" : ""}"><input type="radio" name="et-${id}-${k}" value="${esc(r)}" ${x.r === r ? "checked" : ""}><span class="et-d">${esc(a[0])}</span><span class="et-f"><span class="mono">${esc(r)}</span><span>${nf(a[1])} XPF</span><span class="${a[2] === "F" ? "et-bateau" : ""}">${DELAI[a[2]]}</span></span></label>`; }).join("")}</div>
        <div class="et-l2"><div><label class="court" for="et-q-${k}">Quantité${unite ? ` (${esc(unite)})` : ""}</label><input type="text" inputmode="decimal" id="et-q-${k}" data-kq="${k}" maxlength="6" autocomplete="off" value="${esc(x.q == null ? "" : x.q)}"></div>
        <div><label class="court" for="et-p-${k}">Pourquoi ce choix ? Un nombre, une règle ou une demande du client</label><textarea rows="2" id="et-p-${k}" data-kp="${k}" maxlength="400">${esc(x.p || "")}</textarea></div></div>
        <div class="rang"><button class="btn petit" type="button" data-kv="${k}">Vérifier ce choix</button></div>
        <div class="et-m" role="status">${messageChoix(v)}</div></section>`;
    }
    const messageChoix = (v) => (v.ok === true ? "" : v.L.map((m) => `<p class="et-ko">${esc(m)}</p>`).join(""));

    // ce qui suit la frappe dans le volet « Nomenclature et devis » : mis à jour sur place, sans redessiner les cases (un clic ou le curseur ne se perd pas)
    const T_MO = M.taches_mo || [];
    const dit = {
      heures: (D) => { const h = lireCtl(id).h || [0, 999]; return !(D.heures && D.hRemplies === T_MO.length) ? "" : D.heures < h[0] ? `<span class="et-ko">${nf(D.heures, 1)} h en tout : c'est peu pour ce chantier. Relis le barème.</span>` : D.heures > h[1] ? `<span class="et-ko">${nf(D.heures, 1)} h en tout : c'est beaucoup pour ce chantier. Relis le barème.</span>` : `<span class="discret">${nf(D.heures, 1)} h en tout.</span>`; },
      place: (D) => (!D.capacite ? "" : `<span class="${D.reserve > D.capacite ? "et-ko" : "discret"}"><b>Place dans le coffret :</b> ${nf(D.modules)} modules occupés, ${nf(D.reserve)} avec 20 % de réserve, pour un coffret de ${nf(D.capacite)}${D.reserve > D.capacite ? " : ça ne tient pas." : "."}</span>`),
      budget: (D) => `<span class="${D.HT > E.budget[0] ? "et-ko" : "discret"}"><b>Budget :</b> ${nf(E.budget[0])} XPF hors taxes (${esc(E.budget[1])}). ${D.HT > E.budget[0] ? `Ton devis dépasse de ${nf(D.HT - E.budget[0])} XPF : que peux-tu garder, ou proposer en option ?` : D.HT ? `Il reste ${nf(E.budget[0] - D.HT)} XPF.` : ""}</span>`,
      F: (D) => nf(D.F), MO: (D) => nf(D.MO), HT: (D) => nf(D.HT),
    };
    const jugeT = (k, D) => { const t = String(e.t[k] || "").trim(); return t ? proche(lire(t), D[k]) : null; };
    const puceT = (ok) => (ok === true ? `<span class="chip ok">Juste ✓</span>` : ok === false ? `<span class="chip ko">À revoir</span>` : "");
    function majDevis() {
      const D = devis(id, e);
      for (const n of boite.querySelectorAll("[data-d]")) n.innerHTML = dit[n.dataset.d](D);
      for (const l of D.L) if (l.i != null) { const n = B(`[data-tot="${l.i}"]`); if (n) n.textContent = nf(l.tot); }
      for (const k of ["tf", "tm", "ttc"]) { const tr = B(`[data-tl="${k}"]`); if (!tr) continue; const ok = tr.dataset.vu ? jugeT(k, D) : null; tr.className = ok === true ? "ok" : ok === false ? "ko" : ""; tr.querySelector(".et-puce").innerHTML = puceT(ok); }
    }
    function voletDevis() {
      const D = devis(id, e), aux = [...new Set(E.attendu.flatMap((a) => a[1]).concat(E.choix.flatMap((c) => c[3])))].sort((a, b) => P.catalogue[a][0].localeCompare(P.catalogue[b][0], "fr"));
      const manque = oublis(id, e), faux = E.choix.filter((c) => { const x = e.k[c[0]]; return x && x.r && x.v && verifierChoix(id, c, x).ok === false; }), sans = E.choix.filter((c) => !(e.k[c[0]] && e.k[c[0]].r));
      return `<p>Tes choix sont déjà dans la liste. Ajoute le petit matériel et les câbles, puis les heures de travail.</p>
        <h3>Nomenclature</h3>
        ${D.L.length ? `<div class="table-defil"><table class="et-nom et-fiche"><thead><tr><th>Référence</th><th>Désignation</th><th class="num">Quantité</th><th class="num">Prix unitaire</th><th class="num">Total</th><th>Délai</th><th>Vraie référence <span class="discret">(chez un fabricant)</span></th><th class="no-print"></th></tr></thead><tbody>${D.L.map((l) => `<tr${l.k && faux.some((c) => c[0] === l.k) ? ' class="ko"' : ""}><td class="mono">${esc(l.r)}</td><td>${esc(l.d)}${l.pour ? `<br><span class="discret">${esc(l.pour)}</span>` : ""}</td>
          <td class="num" data-l="Quantité">${l.k ? nf(l.q, 1) : `<input type="text" inputmode="decimal" class="et-n" data-pq="${l.i}" maxlength="6" value="${esc(e.p[l.i].q)}" aria-label="Quantité : ${esc(l.d)}">`}</td><td class="num" data-l="Prix unitaire">${nf(l.pu)}</td><td class="num" data-l="Total"><b${l.k ? "" : ` data-tot="${l.i}"`}>${nf(l.tot)}</b></td><td data-l="Délai">${DELAI[l.s]}</td>
          <td${l.k ? ` data-l="Vraie référence, chez un fabricant"` : ` class="et-rien"`}>${l.k ? `<input type="text" data-kf="${l.k}" maxlength="80" value="${esc(l.f)}" aria-label="Vraie référence : ${esc(l.d)}">` : ""}</td><td class="no-print">${l.k ? "" : `<button class="suppr" type="button" data-px="${l.i}" aria-label="Retirer ${esc(l.d)}">×</button>`}</td></tr>`).join("")}</tbody></table></div>` : `<p class="discret">La liste est vide : fais d'abord tes choix.</p>`}
        <div class="et-ajout no-print"><label class="court" for="et-aj">Ajouter un matériel du catalogue à ta liste</label><div class="rang"><select id="et-aj"><option value="">Choisir…</option>${aux.map((r) => `<option value="${esc(r)}">${esc(P.catalogue[r][0])} · ${nf(P.catalogue[r][1])} XPF</option>`).join("")}</select><button class="btn petit" type="button" data-paj>Ajouter</button></div></div>
        <div class="rang"><button class="btn petit" type="button" data-pver>Vérifier ma nomenclature</button></div><div class="et-m" id="et-pm" role="status">${verNom ? bilanNom(manque, faux, sans, D) : ""}</div>
        <h3>Main-d'œuvre <span class="discret">${nf(D.taux)} XPF de l'heure, hors taxes</span></h3>
        ${tableau({ cols: M.bareme.cols, lignes: M.bareme.lignes })}
        <div class="et-heures">${T_MO.map(([k, t]) => `<div><label class="court" for="et-h-${k}">${esc(t)}</label><span class="et-u"><input type="text" inputmode="decimal" id="et-h-${k}" data-h="${k}" maxlength="6" autocomplete="off" value="${esc(e.h[k] || "")}"><span>h</span></span></div>`).join("")}</div>
        <p class="et-m" data-d="heures">${dit.heures(D)}</p>
        <h3>Devis</h3>
        <div class="table-defil et-dev-c"><table class="et-dev"><tbody>
          <tr><th>Fournitures, hors taxes</th><td class="num"><b data-d="F">${nf(D.F)}</b> XPF</td></tr>
          <tr><th>Main-d'œuvre, hors taxes</th><td class="num"><b data-d="MO">${nf(D.MO)}</b> XPF</td></tr>
          <tr class="et-tot"><th>Total hors taxes</th><td class="num"><b data-d="HT">${nf(D.HT)}</b> XPF</td></tr>
          ${[["tf", `TVA sur les fournitures, ${D.tva.fournitures} %`], ["tm", `TVA sur la main-d'œuvre, ${D.tva.main_oeuvre} %`], ["ttc", "Total toutes taxes comprises"]].map(([k, t]) => { const ok = jugeT(k, D);
            return `<tr class="${ok === true ? "ok" : ok === false ? "ko" : ""}" data-tl="${k}"${ok === null ? "" : ` data-vu="1"`}><th><label for="et-t-${k}">${esc(t)}</label></th><td class="num"><span class="et-u"><input type="text" inputmode="decimal" id="et-t-${k}" data-t="${k}" maxlength="14" autocomplete="off" value="${esc(e.t[k] || "")}"><span>XPF</span></span><span class="et-puce">${puceT(ok)}</span></td></tr>`; }).join("")}</tbody></table></div>
        <p class="discret">Les trois dernières lignes sont à toi : en Polynésie, la TVA est de ${D.tva.fournitures} % sur le matériel et de ${D.tva.main_oeuvre} % sur le travail.</p>
        <p data-d="place">${dit.place(D)}</p>
        <p data-d="budget">${dit.budget(D)}</p>
        <h3>Mon dossier</h3>
        <p class="discret">Relis, imprime en PDF, puis dépose le fichier dans tes livrables, un peu plus bas.</p>
        <div class="rang no-print"><button class="btn plein" type="button" data-imp>Imprimer ma note et mon devis</button><button class="btn" type="button" data-csv>Nomenclature pour tableur (CSV)</button></div>`;
    }
    let verNom = false;
    function bilanNom(manque, faux, sans, D) {
      const L = [];
      if (sans.length) L.push(`Il reste ${sans.length} besoin${sans.length > 1 ? "s" : ""} sans matériel choisi : ${sans.map((c) => c[1]).join(", ")}.`);
      if (faux.length) L.push(`À revoir dans le volet « Choix » : ${faux.map((c) => c[1]).join(", ")}.`);
      if (manque.length) L.push(`Il manque encore, pour pouvoir monter : ${manque.map((a) => a[0].charAt(0).toLowerCase() + a[0].slice(1)).join(" ; ")}.`);
      if (D.capacite && D.reserve > D.capacite) L.push("Le coffret est trop petit pour ce que tu y mets.");
      if (D.L.some((l) => !(l.q > 0))) L.push("Une quantité est vide ou nulle.");
      return L.length ? L.map((x) => `<p class="et-ko">${esc(x)}</p>`).join("") : `<p><span class="chip ok">Complète ✓</span> <span class="discret">On pourrait passer la commande. Commande d'abord ce qui vient par bateau.</span></p>`;
    }

    boite.innerHTML = `<div class="et sans-pm"><div class="et-tete no-print"><div class="et-av"><div class="barre" aria-hidden="true"><i></i></div><span class="discret" id="et-tot"></span></div>
      ${mien ? "" : `<p class="discret">Essai libre : rien n'est enregistré. Pour garder ton travail, ouvre ta partie.</p>`}</div>
      <div class="et-onglets no-print" role="tablist" aria-label="Ton étude">${VOLETS.map(([k, t]) => `<button type="button" role="tab" id="et-o-${k}" data-volet="${k}" aria-controls="et-v-${k}" aria-selected="${k === volet}">${esc(t)} <span class="et-nb" data-nb="${k}"></span></button>`).join("")}</div>
      ${VOLETS.map(([k]) => `<div class="et-volet" id="et-v-${k}" data-v="${k}" role="tabpanel" aria-labelledby="et-o-${k}" ${k === volet ? "" : "hidden"}></div>`).join("")}</div>`;
    const B = (s) => boite.querySelector(s), dessiner = (k) => { B(`#et-v-${k}`).innerHTML = corps[k](); };
    VOLETS.forEach(([k]) => dessiner(k));
    function compteurs() {
      const c = compter(id, e), T = c.total;
      for (const k of ["calculs", "simu", "choix", "devis"]) { const s = B(`[data-nb="${k}"]`); s.textContent = `${c[k][0]}/${c[k][1]}`; s.classList.toggle("fini", c[k][0] === c[k][1]); }
      B("#et-tot").textContent = `${T[0]} point${T[0] > 1 ? "s" : ""} vérifié${T[0] > 1 ? "s" : ""} sur ${T[1]}`; B(".et-av .barre i").style.width = (100 * T[0]) / T[1] + "%";
    }
    compteurs();
    const haut = () => [".haut", ".onglets"].reduce((h, q) => { const n = document.querySelector(q); return h + (n && getComputedStyle(n).position === "sticky" ? n.offsetHeight : 0); }, 0);
    const caler = () => { if (boite.isConnected) boite.style.setProperty("--et-haut", haut() + "px"); else g.removeEventListener("resize", caler); };
    caler(); g.addEventListener("resize", caler);
    function aller(k, monter) {
      volet = k; try { sessionStorage.setItem(cleVolet, k); } catch (x) { }
      if (k === "devis") { dessiner("devis"); }
      VOLETS.forEach(([v]) => { B(`#et-v-${v}`).hidden = v !== k; B(`#et-o-${v}`).setAttribute("aria-selected", String(v === k)); });
      B(`#et-o-${k}`).scrollIntoView({ block: "nearest", inline: "center" });
      if (monter) { const y = B(".et-onglets").getBoundingClientRect().top + g.scrollY - haut(); g.scrollTo({ top: Math.max(0, y) }); }
    }
    // vérifier une question : au bouton, à la touche Entrée, ou en quittant la case
    function juger(k) {
      const q = trouver(k), z = boite.querySelector(`[data-q="${k}"]`), v = verifier(id, k, e.r[k], z.dataset.u), avant = montre[k];
      montre[k] = v;
      if (v.ok === false && v.lisible && !(avant && avant.t === e.r[k])) e.n[k] = (e.n[k] || 0) + 1;
      v.t = e.r[k];
      z.classList.toggle("ok", v.ok === true); z.classList.toggle("ko", v.ok === false);
      z.querySelector(".et-puce").innerHTML = etatPuce(v); z.querySelector(".et-m").innerHTML = message(v, q[5]);
      modif();
    }
    const redessinerDevis = (id2) => { dessiner("devis"); const n = id2 && B(id2); if (n) { n.focus(); if (n.setSelectionRange) try { n.setSelectionRange(n.value.length, n.value.length); } catch (x) { } } };
    boite.onclick = (ev) => {
      const t = ev.target.closest("button"); if (!t) return;
      if (t.dataset.volet) { aller(t.dataset.volet, !t.closest(".et-onglets")); return; }
      if (t.dataset.ver) { const i = B(`[data-r="${t.dataset.ver}"]`); e.r[t.dataset.ver] = i.value; if (!i.value.trim()) { i.focus(); return; } juger(t.dataset.ver); return; }
      if (t.dataset.ec) { const tr = t.closest("[data-e]"), i = tr.dataset.e, x = (e.e[i] = objet(e.e[i])); x.c = x.c === t.dataset.ec ? "" : t.dataset.ec; tr.querySelectorAll("[data-ec]").forEach((b) => { const on = b.dataset.ec === x.c; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); modif(); return; }
      if (t.dataset.kv) {
        const k = t.dataset.kv, c = E.choix.find((x) => x[0] === k), x = (e.k[k] = objet(e.k[k])), z = B(`[data-k="${k}"]`), m = z.querySelector(".et-m");
        const dire = (txt, champ) => { m.innerHTML = `<p class="et-ko">${txt}</p>`; if (champ) champ.focus(); };
        if (!x.r) { dire("Choisis d'abord un matériel."); return; }
        if (!String(x.q || "").trim()) { dire("Écris la quantité.", B(`[data-kq="${k}"]`)); return; }
        if (String(x.p || "").trim().length < 8) { dire("Écris d'abord pourquoi : c'est ta justification devant le client.", B(`[data-kp="${k}"]`)); return; }
        x.v = 1; const v = verifierChoix(id, c, x); if (!v.ok) e.n[k] = (e.n[k] || 0) + 1;
        z.className = "et-c " + (v.ok ? "ok" : "ko"); z.querySelector(".et-puce").innerHTML = etatPuce(v); m.innerHTML = messageChoix(v); modif(); return;
      }
      if (t.dataset.paj !== undefined) { const s = B("#et-aj"); if (!s.value) { s.focus(); return; } const deja = e.p.findIndex((x) => x.r === s.value); if (deja < 0) e.p.push({ r: s.value, q: "1" }); verNom = false; modif(); redessinerDevis(`[data-pq="${deja < 0 ? e.p.length - 1 : deja}"]`); return; }
      if (t.dataset.px) { e.p.splice(Number(t.dataset.px), 1); verNom = false; modif(); redessinerDevis("#et-aj"); return; }
      if (t.dataset.pver !== undefined) { verNom = true; dessiner("devis"); const m = B("#et-pm"); m.scrollIntoView({ block: "nearest" }); return; }
      if (t.dataset.imp !== undefined) { imprimer(); return; }
      if (t.dataset.csv !== undefined) { csv(); }
    };
    boite.oninput = (ev) => {
      const t = ev.target, d = t.dataset;
      if (d.r) { e.r[d.r] = t.value.slice(0, 30); const z = t.closest("[data-q]"); if (montre[d.r]) { delete montre[d.r]; z.classList.remove("ok", "ko"); z.querySelector(".et-puce").innerHTML = ""; z.querySelector(".et-m").innerHTML = ""; } }
      else if (d.j) e.j[d.j] = t.value.slice(0, 300);
      else if (d.eo) { const x = (e.e[d.eo] = objet(e.e[d.eo])); x.o = t.value.slice(0, 300); }
      else if (d.kq || d.kp) { const k = d.kq || d.kp, x = (e.k[k] = objet(e.k[k])); if (d.kq) { x.q = t.value.slice(0, 6); effacerVerif(k, x); } else x.p = t.value.slice(0, 400); }
      else if (d.kf) { const x = (e.k[d.kf] = objet(e.k[d.kf])); x.f = t.value.slice(0, 80); }
      else if (d.pq) e.p[Number(d.pq)].q = t.value.slice(0, 6);
      else if (d.h) e.h[d.h] = t.value.slice(0, 6);
      else if (d.t) { e.t[d.t] = t.value.slice(0, 14); delete t.closest("[data-tl]").dataset.vu; }
      else return;
      if (d.pq || d.h || d.t) majDevis();
      modif();
    };
    const effacerVerif = (k, x) => { x.v = 0; const z = B(`[data-k="${k}"]`); z.className = "et-c"; z.querySelector(".et-puce").innerHTML = ""; z.querySelector(".et-m").innerHTML = ""; };
    boite.onchange = (ev) => {
      const t = ev.target, d = t.dataset;
      if (t.type === "radio") { const k = t.closest("[data-k]").dataset.k, x = (e.k[k] = objet(e.k[k])); x.r = t.value; if (x.q == null || x.q === "") { const c = E.choix.find((y) => y[0] === k); if (plage((lireCtl(id)[k] || {}).q)[1] === 1 && !c[4]) { x.q = "1"; B(`[data-kq="${k}"]`).value = "1"; } } t.closest(".et-opt").querySelectorAll("label").forEach((l) => l.classList.toggle("on", l.contains(t))); effacerVerif(k, x); modif(); return; }
      if (d.r) { if (t.value.trim()) juger(d.r); return; }
      if (d.t) { t.closest("[data-tl]").dataset.vu = "1"; majDevis(); }
    };
    boite.onkeydown = (ev) => { if (ev.key === "Enter" && ev.target.dataset && ev.target.dataset.r) { ev.preventDefault(); if (ev.target.value.trim()) juger(ev.target.dataset.r); } };

    /* ---------- la note de calcul et le devis, à imprimer ou pour un tableur ---------- */
    function document_() {
      const D = devis(id, e), S = E.simu, jour = new Date().toLocaleDateString("fr-FR", { timeZone: "Pacific/Tahiti" });
      const vide = `<span class="et-vide">à compléter</span>`, xpf = (t) => { const v = lire(String(t || "")); return !String(t || "").trim() ? vide : Number.isFinite(v) ? nf(v) : esc(t); }, val = (k, u) => (String(e.r[k] || "").trim() ? `<b>${esc(e.r[k])}${u ? " " + esc(u) : ""}</b>` : vide);
      const lq = (L) => `<table><thead><tr><th>Question</th><th>Calcul ou lecture</th><th>Résultat</th></tr></thead><tbody>${L.map((q) => `<tr><td><b>${esc(q[1])}</b><br>${esc(q[2])}</td><td>${esc(e.j[q[0]] || "")}</td><td>${val(q[0], q[3])}</td></tr>`).join("")}</tbody></table>`;
      const logo = document.querySelector(".haut img");
      return `<div class="et-entete">${logo ? `<img src="${esc(logo.getAttribute("src"))}" alt="">` : ""}<div><h1>Note de calcul, nomenclature et devis</h1><p><b>${esc(o.partie)}</b> (${esc(id)}) · ${esc(o.nom || "Nom :")} · ${esc(jour)}</p></div></div><p>${esc(E.but)}</p>
        <figure>${E.figure.svg}<figcaption>${esc(E.figure.titre)}</figcaption></figure>
        <h2>1. Données d'entrée</h2>${(S.reglages || []).length ? `<table><thead><tr><th>Donnée</th><th>Valeur</th><th>Source</th></tr></thead><tbody>${S.reglages.map(([k, t, u]) => `<tr><td>${esc(t)}</td><td>${val(k, u)}</td><td>${esc(e.j[k] || "")}</td></tr>`).join("")}</tbody></table>` : ""}
        <p><b>${esc(E.donnees.titre)}</b></p><table><thead><tr>${E.donnees.cols.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${E.donnees.lignes.map((l) => `<tr>${l.map((x) => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>
        <h2>2. Calculs</h2>${lq(E.calculs)}
        <h2>3. Simulation : ${esc(S.outil)}${S.suite ? ", puis " + esc(S.suite[0]) : ""}</h2>${(S.resultats || []).length ? lq(S.resultats) : ""}
        ${(S.essais || []).length ? `<table><thead><tr><th>Essai</th><th>Attendu</th><th>Observé</th><th>Conforme</th></tr></thead><tbody>${S.essais.map(([a, b], i) => { const x = objet(e.e[i]); return `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${x.o ? esc(x.o) : vide}</td><td>${x.c === "ok" ? "oui" : x.c === "ko" ? "non" : vide}</td></tr>`; }).join("")}</tbody></table>` : ""}
        <h2>4. Choix du matériel</h2><table><thead><tr><th>Besoin</th><th>Matériel choisi</th><th>Justification</th></tr></thead><tbody>${E.choix.map((c) => { const x = objet(e.k[c[0]]), a = P.catalogue[x.r]; return `<tr><td><b>${esc(c[1])}</b></td><td>${a ? `${esc(a[0])}<br><span class="mono">${esc(x.r)}</span>` : vide}</td><td>${x.p ? esc(x.p) : vide}</td></tr>`; }).join("")}</tbody></table>
        <h2>5. Nomenclature</h2><table><thead><tr><th>Référence</th><th>Désignation</th><th>Vraie référence</th><th class="num">Qté</th><th class="num">Prix unitaire</th><th class="num">Total HT</th><th>Délai</th></tr></thead><tbody>${D.L.map((l) => `<tr><td class="mono">${esc(l.r)}</td><td>${esc(l.d)}</td><td>${esc(l.f || "")}</td><td class="num">${nf(l.q, 1)}</td><td class="num">${nf(l.pu)}</td><td class="num">${nf(l.tot)}</td><td>${l.s === "F" ? "bateau" : "stock"}</td></tr>`).join("") || `<tr><td colspan="7">${vide}</td></tr>`}</tbody></table>
        <div class="et-bloc"><h2>6. Devis <small>en XPF</small></h2><table class="et-dev"><tbody><tr><td>Fournitures, hors taxes</td><td class="num">${nf(D.F)}</td></tr><tr><td>Main-d'œuvre : ${nf(D.heures, 1)} h à ${nf(D.taux)} XPF</td><td class="num">${nf(D.MO)}</td></tr><tr><td><b>Total hors taxes</b></td><td class="num"><b>${nf(D.HT)}</b></td></tr>
          <tr><td>TVA sur les fournitures (${D.tva.fournitures} %)</td><td class="num">${xpf(e.t.tf)}</td></tr><tr><td>TVA sur la main-d'œuvre (${D.tva.main_oeuvre} %)</td><td class="num">${xpf(e.t.tm)}</td></tr><tr><td><b>Total toutes taxes comprises</b></td><td class="num"><b>${xpf(e.t.ttc)}</b></td></tr><tr><td>Budget du client, hors taxes</td><td class="num">${nf(E.budget[0])}</td></tr></tbody></table></div>
        <p class="et-pied">Exercice du parcours d'entraînement : client, fournisseur, références et prix fictifs.</p>`;
    }
    function imprimer() {
      let z = document.getElementById("etude-impression"); if (!z) { z = document.createElement("div"); z.id = "etude-impression"; document.body.appendChild(z); }
      z.innerHTML = document_(); document.body.classList.add("imp-etude");
      const fin = () => { document.body.classList.remove("imp-etude"); g.removeEventListener("afterprint", fin); };
      g.addEventListener("afterprint", fin); g.print(); setTimeout(fin, 60000);
    }
    function csv() {
      const D = devis(id, e), q = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`, n = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
      const L = [["Référence", "Désignation", "Vraie référence", "Quantité", "Prix unitaire HT (XPF)", "Total HT (XPF)", "Délai"]].concat(D.L.map((l) => [l.r, l.d, l.f || "", n(l.q), n(l.pu), n(l.tot), l.s === "F" ? "bateau, 8 semaines" : "stock"]), [["", "Main-d'œuvre", "", n(D.heures), n(D.taux), n(D.MO), ""], ["", "Total HT", "", "", "", n(D.HT), ""]]);
      const b = new Blob(["\ufeff" + L.map((l) => l.map(q).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }), u = URL.createObjectURL(b), a = document.createElement("a");
      a.href = u; a.download = `nomenclature-${id}.csv`; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 500);
    }
  }

  /* ---------- pour le professeur : où en est l'étudiant ---------- */
  function resume(id, etat) {
    const E = P.etudes[id]; if (!E || !etat) return null;
    const e = normal(JSON.parse(JSON.stringify(etat))), Q = questionsDe(E), c = compter(id, e), D = devis(id, e);
    const L = (q, u) => q.map((x) => ({ t: x[1], u: x[u] || "", rep: e.r[x[0]] || "", j: e.j[x[0]] || "", n: e.n[x[0]] || 0, ok: verifier(id, x[0], e.r[x[0]], x[u]).ok, v: (lireCtl(id)[x[0]] || {}).v }));
    return { c, D, budget: E.budget, calculs: L(Q.calculs, 3), reglages: L(Q.reglages, 2), resultats: L(Q.resultats, 3), manque: oublis(id, e).map((a) => a[0]),
      essais: (E.simu.essais || []).map(([a, b], i) => ({ t: a, attendu: b, o: objet(e.e[i]).o || "", c: objet(e.e[i]).c || "" })),
      choix: E.choix.map((x) => { const k = objet(e.k[x[0]]), a = P.catalogue[k.r]; return { t: x[1], r: k.r || "", d: a ? a[0] : "", q: k.q || "", p: k.p || "", f: k.f || "", n: e.n[x[0]] || 0, ok: k.r ? verifierChoix(id, x, k).ok : null }; }) };
  }

  g.SIP_ETUDE = { monter, resume, a: (id) => !!P.etudes[id], _: { verifier, verifierChoix, devis, oublis, compter, lireCtl, normal } };
})(window);
