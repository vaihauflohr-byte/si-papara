/* Atelier schémas — la machine en grand (30 novembre 2026)
   Sur la feuille, une partie opérative (chariot, cuve, tapis, barrière, monte-charge, station) est un petit symbole parmi
   les fils : pendant la simulation on ne voyait pas ce qu'elle faisait. Ce fichier pose, au bas de la feuille, une grande vue
   de la machine qui vit en même temps que le schéma :
   - la barrière levante est redessinée en perspective cavalière : la voie, les deux boucles de détection, la lisse qui se lève
     vraiment, ses deux fins de course, les voitures, et (réglages facultatifs de la barrière) la borne du badge, sur laquelle
     on clique, et les deux feux ;
   - les autres machines reprennent leur dessin de la feuille, agrandi ;
   - sous le dessin, les boutons et les voyants du schéma, pour commander la machine sans chercher dans la feuille.
   Où : sur un grand écran, à droite de la feuille (le schéma à gauche, la machine à droite ; la palette des symboles, qui ne
   sert pas pendant la simulation, laisse sa place) ; sinon au bas de la feuille. L'élève peut la réduire.
   L'éditeur appelle demarrer(schema, E, api) au lancement de la simulation, maj(E) à chaque image, arreter() à la fin ;
   marges() lui dit la place prise sur la feuille (pour cadrer le schéma à côté).
   api = { action(ref, quoi, valeur), animer(racine), ajuster() }. */
(function () {
  "use strict";
  const M = window.SchemasModele, SY = window.SchemasSymboles;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const r1 = (v) => Math.round(v * 10) / 10;
  const c01 = (v) => Math.min(1, Math.max(0, Number(v) || 0));
  const net = (v) => String(v == null ? "" : v).trim();
  const RE_PO = /^(chariot|cuve|tapis|tri|barriere|montecharge|station)$/, RE_BOUTON = /^(bp_no|bp_nf|arret_urgence|selecteur|interrupteur)$/;
  const NOMS = { chariot: "Le chariot", cuve: "La cuve", tapis: "Le tapis", tri: "Le tapis de tri", barriere: "La barrière", montecharge: "Le monte-charge", station: "La station de pompage" };
  const ACTIONS = { barriere: ["voiture", "Une voiture arrive"], montecharge: ["porte", "Ouvrir la porte"], tri: ["coincer", "Bloquer la tige"] };
  const NOM_BOUTON = { bp_no: "bouton poussoir", bp_nf: "bouton poussoir (arrêt)", arret_urgence: "arrêt d'urgence", selecteur: "sélecteur", interrupteur: "interrupteur" };

  let S = null;              // la vue ouverte : { schema, api, L : les machines, i : celle qu'on montre, el, E, sig, k, t, tenus, tard }
  let replie = false;        // l'élève a réduit la vue : on s'en souvient d'une simulation à l'autre

  /* =====================================================================
     LA BARRIÈRE, en perspective cavalière
     x : le long de la voie (m, la lisse en 0, les voitures vont vers la droite) ; y : en travers (0 : le bord de la voie côté
     lecteur) ; z : vers le haut. Dans le moteur de simulation, 1 de voie = 10 m : une voiture fait 4 m.
     ===================================================================== */
  const U = 22, DX = 12, DY = 9.4, OX = 344, OY = 140, LARG = 730, HAUT = 200;
  const pt = (x, y, z) => [r1(OX + U * x + DX * y), r1(OY - U * (z || 0) - DY * y)];
  const rel = (x, y, z) => [r1(U * x + DX * y), r1(-U * (z || 0) - DY * y)];          // dans le repère d'une voiture (son avant en 0)
  const pts = (L, f) => L.map((p) => (f || pt)(p[0], p[1], p[2]).join(",")).join(" ");
  const poly = (L, cls, extra) => `<polygon points="${pts(L)}" class="${cls}"${extra || ""}/>`;
  const PIVOT = pt(0, -0.3, 1.05), LISSE = 3.95, GARDE = 0.6, TOIT = 0.21;            // TOIT : la lisse posée sur un toit, telle qu'on la dessine
  const bout = (pos) => { const t = c01(pos) * 85 * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [r1(PIVOT[0] + DX * LISSE * c), r1(PIVOT[1] - DY * LISSE * c - U * LISSE * s)]; };
  const COULEURS = ["#4c8ed9", "#3aa6a0", "#e2a33a", "#8b78d6", "#8792a3"];

  function voiture(j) {
    const y0 = 0.8, y1 = 2.6;
    const C = [[-4, 0.28], [-4, 0.78], [-3.4, 0.84], [-2.8, 1.42], [-1.5, 1.42], [-0.95, 0.86], [-0.1, 0.72], [0, 0.52], [0, 0.28]];   // le profil, de l'arrière à l'avant
    const pan = (a, b, cls) => `<polygon points="${pts([[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], rel)}" class="${cls}"/>`;
    const flanc = (L, cls) => `<polygon points="${pts(L.map((p) => [p[0], y0, p[1]]), rel)}" class="${cls}"/>`;
    const phare = (ya, yb) => `<polygon points="${pts([[0, ya, 0.5], [0, yb, 0.5], [-0.05, yb, 0.68], [-0.05, ya, 0.68]], rel)}" class="ma-phare"/>`;
    let h = `<g data-v="${j}" class="ma-voit" style="--c:${COULEURS[j % COULEURS.length]};display:none">`;
    h += `<polygon points="${pts([[-4.1, 0.68, 0], [0.12, 0.68, 0], [0.12, 2.72, 0], [-4.1, 2.72, 0]], rel)}" class="ma-ombre"/>`;
    h += pan(C[2], C[3], "ma-c") + pan(C[1], C[2], "ma-c ma-dessus") + pan(C[3], C[4], "ma-c ma-dessus") + pan(C[4], C[5], "ma-glace") + pan(C[5], C[6], "ma-c ma-dessus")
      + pan(C[6], C[7], "ma-c ma-avant") + pan(C[7], C[8], "ma-c ma-avant") + phare(0.95, 1.4) + phare(2.0, 2.45);
    h += flanc(C, "ma-c") + flanc([[-1.55, 1.34], [-1.1, 0.9], [-2.0, 0.9], [-2.0, 1.34]], "ma-glace") + flanc([[-2.12, 1.34], [-2.12, 0.9], [-3.25, 0.9], [-2.82, 1.34]], "ma-glace");
    for (const x of [-3.15, -0.85]) { const c = rel(x, y0, 0.33); h += `<circle cx="${c[0]}" cy="${c[1]}" r="7.2" class="ma-roue"/><circle cx="${c[0]}" cy="${c[1]}" r="2.6" class="ma-moyeu"/>`; }
    return h + `</g>`;
  }

  function sceneBarriere(pc) {
    const p = M.parametres(pc);
    const lib = (c, ref, nom) => `<text x="${c[0]}" y="${c[1] + 15}" class="ma-ref">${esc(ref)}</text><text x="${c[0]}" y="${c[1] + 28}" class="ma-nom">${nom}</text>`;
    let h = "";
    // le sol : les deux bas-côtés, la voie, ce qui est peint dessus
    h += poly([[-17, -1.3], [17.5, -1.3], [17.5, 4.5], [-17, 4.5]], "ma-herbe") + poly([[-17, 0], [17.5, 0], [17.5, 3.4], [-17, 3.4]], "ma-voie");
    const fleche = (x) => poly([[x - 1.5, 1.52], [x, 1.52], [x, 1.15], [x + 0.9, 1.7], [x, 2.25], [x, 1.88], [x - 1.5, 1.88]], "ma-peint");
    h += fleche(-10.4) + fleche(10.6) + poly([[-0.45, 0.15], [-0.2, 0.15], [-0.2, 3.25], [-0.45, 3.25]], "ma-peint");
    // les deux boucles de détection, noyées dans la voie (mêmes places que dans le moteur de simulation)
    const boucle = (k, x0, x1, ref, nom, xl) => poly([[x0, 0.45], [x1, 0.45], [x1, 2.95], [x0, 2.95]], "ma-boucle" + (ref ? "" : " sans"), ` data-b="${k}"`)
      + (ref ? `<g data-bl="${k}" class="ma-lib">${lib(pt(xl, -1.3, 0), ref, nom)}</g>` : "");
    h += boucle("am", -6, -1, net(p.amont), "boucle amont", -4.8) + boucle("av", 0.4, 5.4, net(p.aval), "boucle aval", 2.9);
    // de l'autre côté de la voie : l'appui où la lisse se pose (et son fin de course), les feux
    const a0 = pt(0, 3.7, 0), a1 = pt(0, 3.7, 1.0);
    h += `<path data-o class="ma-l-ombre"/><path d="M${a0[0]} ${a0[1]}V${a1[1]}M${a1[0] - 5} ${a1[1] - 7}v7h10v-7" class="ma-poteau"/>`;
    if (net(p.bas)) h += `<g data-f="b" class="ma-fdc"><path d="M${a1[0] + 3} ${a1[1] - 4}L${a1[0] + 11} ${a1[1] - 12}" class="ma-trait"/><rect x="${a1[0] + 9}" y="${a1[1] - 23}" width="14" height="10" rx="2"/>`
      + `<text x="${a1[0] + 27}" y="${a1[1] - 18}" class="ma-g"><tspan class="ma-ref">${esc(net(p.bas))}</tspan><tspan class="ma-nom" dx="5">baissée</tspan></text></g>`;
    if (net(p.vert) || net(p.rouge)) {
      const b0 = pt(4.7, 4.0, 0), b1 = pt(4.7, 4.0, 2.3);
      h += `<path d="M${b0[0]} ${b0[1]}V${b1[1]}" class="ma-poteau"/><rect x="${b1[0] - 7.5}" y="${b1[1] - 29}" width="15" height="29" rx="3.5" class="ma-feu-b"/>`;
      if (net(p.rouge)) h += `<circle cx="${b1[0]}" cy="${b1[1] - 21}" r="4.8" class="ma-feu" style="--v:#e03131" data-feu="${esc(net(p.rouge))}"/><text x="${b1[0] + 12}" y="${b1[1] - 21}" class="ma-nom ma-g">${esc(net(p.rouge))}</text>`;
      if (net(p.vert)) h += `<circle cx="${b1[0]}" cy="${b1[1] - 8}" r="4.8" class="ma-feu" style="--v:#2fb344" data-feu="${esc(net(p.vert))}"/><text x="${b1[0] + 12}" y="${b1[1] - 8}" class="ma-nom ma-g">${esc(net(p.vert))}</text>`;
    }
    // les voitures : celle de devant (la première arrivée) se dessine la dernière, par-dessus celles qui la suivent
    h += `<g data-voies>`; for (let j = 4; j >= 0; j--) h += voiture(j); h += `</g>`;
    // côté lecteur : le fût et son moteur, la lisse, le fin de course « levée », la borne du badge
    const x0 = -0.45, x1 = 0.45, y0 = -1.05, y1 = -0.3, z1 = 1.25, m = pt(0, y0, 0.64);
    h += `<g data-fut class="ma-fut">` + poly([[x1, y0, 0], [x1, y1, 0], [x1, y1, z1], [x1, y0, z1]], "ma-fut-d") + poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], "ma-fut-h")
      + poly([[x0, y0, 0], [x1, y0, 0], [x1, y0, z1], [x0, y0, z1]], "ma-fut-f") + `<circle cx="${m[0]}" cy="${m[1]}" r="9.4" class="ma-mot-t"/><circle cx="${m[0]}" cy="${m[1]}" r="6.8" class="ma-mot"/><text x="${m[0]}" y="${m[1]}" class="ma-m">M</text></g>`;
    h += `<g class="ma-lib">${lib(pt(0, -1.3, 0), net(p.moteur) || "?", "moteur")}</g><text data-sens class="ma-sens" x="${m[0] + 16}" y="${m[1] + 4}"></text>`;
    h += `<path data-l="0" class="ma-l0"/><path data-l="1" class="ma-l1"/><path data-l="2" class="ma-l2"/><circle cx="${PIVOT[0]}" cy="${PIVOT[1]}" r="4.2" class="ma-axe"/>`;
    if (net(p.haut)) { const t = bout(1); h += `<g data-f="h" class="ma-fdc"><path d="M${t[0] - 10} ${t[1] + 21}h4" class="ma-trait"/><circle cx="${t[0] - 4.4}" cy="${t[1] + 21}" r="1.8" class="ma-galet"/><rect x="${t[0] - 24}" y="${t[1] + 16}" width="14" height="10" rx="2"/><text x="${t[0] - 28}" y="${t[1] + 21}" class="ma-e"><tspan class="ma-ref">${esc(net(p.haut))}</tspan><tspan class="ma-nom" dx="5">levée</tspan></text></g>`; }
    if (net(p.badge)) {
      const b0 = pt(-2.0, -0.75, 0), b1 = pt(-2.0, -0.75, 1.0), bl = pt(-2.0, -1.3, 0), r = esc(net(p.badge));
      h += `<g data-tenir="${r}" class="ma-badge" tabindex="0" role="button" aria-label="Passer le badge (${r})"><title>Passer le badge (${r}) : clique ici</title>`
        + `<rect x="${b1[0] - 24}" y="${b1[1] - 30}" width="48" height="${r1(bl[1] + 34 - (b1[1] - 30))}" class="ma-zone"/><circle cx="${b1[0]}" cy="${b1[1] - 10}" r="17" class="ma-halo"/>`
        + `<path d="M${b0[0]} ${b0[1]}V${b1[1]}" class="ma-poteau"/><rect x="${b1[0] - 8.5}" y="${b1[1] - 22}" width="17" height="23" rx="3" class="ma-borne"/>`
        + `<rect x="${b1[0] - 5}" y="${b1[1] - 11}" width="10" height="7" rx="1.2" class="ma-carte"/><circle cx="${b1[0]}" cy="${b1[1] - 17}" r="2.3" class="ma-led"/>${lib(bl, net(p.badge), "badge")}</g>`;
    }
    return h + `<text data-compte class="ma-compte" y="${HAUT - 7}"></text>`;
  }

  function majBarriere(pc, e, E) {
    const g = S.svg, P = M.parametres(pc), V = e.voitures || [], K = e.chocV || [], pos = c01(e.pos);
    // la lisse posée sur une voiture : on la dessine sur le toit (dans le moteur de simulation, elle s'arrête à 60 % de sa course)
    const sous = V.some((x) => x > -0.02 && x - 0.4 < 0.02), t = performance.now(), dt = Math.min(250, t - (S.t || t)); S.t = t;
    S.k = c01((S.k || 0) + (sous ? 1 : -1) * dt / 280);
    const pose = pos >= 0.9 ? pos : pos >= GARDE ? TOIT + (pos - GARDE) * (0.9 - TOIT) / (0.9 - GARDE) : pos * TOIT / GARDE;
    const vu = pos + S.k * (pose - pos), b = bout(vu), d = `M${PIVOT[0]} ${PIVOT[1]}L${b[0]} ${b[1]}`;
    for (const el of g.querySelectorAll("[data-l]")) el.setAttribute("d", d);
    const om = g.querySelector("[data-o]");   // l'ombre de la lisse sur la voie : c'est elle qui montre que la lisse barre la voie
    if (om) { const c = Math.cos(c01(vu) * 85 * Math.PI / 180), o0 = pt(0, -0.3, 0), o1 = pt(0, -0.3 + LISSE * c, 0); om.setAttribute("d", `M${o0[0]} ${o0[1]}L${o1[0]} ${o1[1]}`); }
    for (const el of g.querySelectorAll("[data-v]")) {
      const j = +el.getAttribute("data-v"), x = V[j];
      if (x == null) el.style.display = "none"; else { el.style.display = ""; el.setAttribute("transform", `translate(${r1(OX + U * 10 * x)} ${OY})`); el.classList.toggle("ko", !!K[j]); }
    }
    const pose2 = (sel, on) => { const el = g.querySelector(sel); if (el) el.classList.toggle("on", !!on); };
    pose2('[data-b="am"]', e.ca); pose2('[data-bl="am"]', e.ca); pose2('[data-b="av"]', e.cv); pose2('[data-bl="av"]', e.cv);
    pose2('[data-f="h"]', e.ch); pose2('[data-f="b"]', e.cb);
    const mv = Math.abs(e.vit || 0) * 1000 > 0.02 ? Math.sign(e.vit) : 0;
    const fut = g.querySelector("[data-fut]"); if (fut) { fut.classList.toggle("monte", mv > 0); fut.classList.toggle("descend", mv < 0); }
    const sens = g.querySelector("[data-sens]"); if (sens) { const tx = mv > 0 ? "▲" : mv < 0 ? "▼" : ""; if (sens.textContent !== tx) sens.textContent = tx; }
    for (const el of g.querySelectorAll("[data-feu]")) { const A = (E.appareils || {})[el.getAttribute("data-feu")]; el.classList.toggle("on", !!(A && A.alim)); }
    const attend = V.some((x) => Math.abs(x + 0.06) < 0.004) && pos < 0.05 && !mv;
    const badge = g.querySelector("[data-tenir]");
    if (badge) { const A = (E.appareils || {})[badge.getAttribute("data-tenir")] || {}, on = !!(A.appuye || A.maintenu); badge.classList.toggle("on", on); badge.classList.toggle("appel", attend && !on); }
    const n = e.passees || 0, tc = `${n} voiture${n > 1 ? "s" : ""} passée${n > 1 ? "s" : ""}` + (e.chocs ? ` · ${e.chocs} choc${e.chocs > 1 ? "s" : ""}` : ""), co = g.querySelector("[data-compte]");
    if (co && co.textContent !== tc) co.textContent = tc;
    // ce qui se passe, en une phrase
    const roule = V.some((x) => x < -0.064), passe = V.some((x) => x > -0.05);
    let txt, ko = false;
    if (e.surVoiture) { txt = "La lisse touche la voiture !"; ko = true; }
    else if (e.butee) { txt = `La lisse est en butée ${e.butee > 0 ? "en haut" : "en bas"} et le moteur force.`; ko = true; }
    else if (mv > 0) txt = "La lisse se lève.";
    else if (mv < 0) txt = "La lisse se baisse.";
    else if (pos >= 0.95) txt = passe ? "Lisse levée : la voiture passe." : V.length ? "Lisse levée : la voiture peut passer." : "Lisse levée.";
    else if (attend) txt = "La voiture attend." + (net(P.badge) ? ` Passe le badge : clique sur la borne ${net(P.badge)}.` : "");
    else if (roule) txt = "Une voiture arrive.";
    else if (pos <= 0.05) txt = passe ? "Lisse baissée : la voiture s'éloigne." : "Lisse baissée. Envoie une voiture.";
    else txt = `Lisse arrêtée à ${Math.round(pos * 100)} %.`;
    return { txt, ko };
  }

  /* cadrage : sur un écran étroit on ne garde que le milieu de la voie, pour que les voitures restent grandes */
  function cadrerBarriere() {
    const etroit = S.el.clientWidth < 560, x = etroit ? 150 : 0, w = etroit ? 424 : LARG;
    S.svg.setAttribute("viewBox", `${x} 0 ${w} ${HAUT}`);
    const co = S.svg.querySelector("[data-compte]"); if (co) co.setAttribute("x", x + w - 10);
  }

  /* =====================================================================
     LES AUTRES MACHINES : leur dessin de la feuille, agrandi
     ===================================================================== */
  const texte = (t) => (t.t == null || t.t === "" ? "" : `<text x="${r1(t.x)}" y="${r1(t.y)}" class="sy-t ${t.cls}" text-anchor="${t.a}" dominant-baseline="central"${t.col ? ` style="fill:${t.col}"` : ""}>${esc(t.t)}</text>`);
  function majGenerique(pc, e) {
    const g = S.svg.querySelector("#ma-pc"); if (!g) return;
    const c = Object.assign({}, e); c.mv = Math.abs(c.vit || 0) * 1000 > 0.02 ? Math.sign(c.vit) : 0; delete c.pos; delete c.niv; delete c.vit; delete c.r; delete c.voitures; delete c.c;
    const sig = pc.id + JSON.stringify(c);
    if (sig !== S.sig) {   // un état a changé (un capteur, un compteur) : on redessine ; sinon on ne fait que déplacer
      S.sig = sig;
      const d = SY.dessiner(pc, Object.assign({}, e, { c: {} }), {});
      g.innerHTML = `<g class="sy">${d.corps}</g>` + d.textes.map(texte).join("");
      if (!S.cadre) {   // le cadre : la boîte du symbole, élargie à tout ce qui est dessiné (les textes dépassent)
        const b = M.boiteLocale(pc); let x0 = b[0] * 10, y0 = b[1] * 10, x1 = b[2] * 10, y1 = b[3] * 10;
        try { const r = g.getBBox(); if (r.width && r.height) { x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.width); y1 = Math.max(y1, r.y + r.height); } } catch (x) { /* pas encore affiché */ }
        S.cadre = true; S.svg.setAttribute("viewBox", `${r1(x0 - 10)} ${r1(y0 - 10)} ${r1(x1 - x0 + 20)} ${r1(y1 - y0 + 20)}`);
      }
    }
    S.api.animer(S.svg);
  }

  /* =====================================================================
     LE PANNEAU
     ===================================================================== */
  const carte = (ref) => { const z = $("sm-po"); return z ? [...z.querySelectorAll(".cmd[data-ref]")].find((c) => c.dataset.ref === ref) || null : null; };

  function monter() {
    const pc = S.L[S.i], P = M.parametres(pc), ba = pc.type === "barriere", act = ACTIONS[pc.type];
    const onglets = S.L.length > 1 ? `<span class="ma-onglets" role="tablist" aria-label="Les machines du schéma">${S.L.map((q, k) => `<button type="button" role="tab" aria-selected="${k === S.i}" data-ma="onglet" data-k="${k}">${esc(q.ref)}</button>`).join("")}</span>` : "";
    // les boutons et les voyants du schéma (sauf ceux que la scène de la barrière montre déjà)
    const pris = new Set(ba ? [P.badge, P.vert, P.rouge].map(net).filter(Boolean) : []), vus = new Set(), B = [], V = [];
    for (const q of S.schema.pieces) {
      if (!q.ref || vus.has(q.ref) || pris.has(q.ref)) continue;
      if (RE_BOUTON.test(q.type)) { vus.add(q.ref); B.push(q); } else if (q.type === "voyant") { vus.add(q.ref); V.push(q); }
    }
    const tri = (a, b) => a.ref.localeCompare(b.ref, "fr", { numeric: true }); B.sort(tri); V.sort(tri);
    let pup = "";
    if (B.length) pup += `<span class="ma-pt">Boutons</span>` + B.slice(0, 10).map((q) => { const r = esc(q.ref), tenu = /^bp_/.test(q.type);
      return `<button type="button" class="ma-bp${q.type === "arret_urgence" ? " au" : q.type === "bp_nf" ? " nf" : ""}" ${tenu ? `data-tenir="${r}"` : `data-ma="basculer" data-ref="${r}" aria-pressed="false"`} data-etat="${r}" title="${r} : ${NOM_BOUTON[q.type]}${tenu ? " (reste appuyé tant que tu appuies)" : ""}">${r}</button>`; }).join("");
    if (V.length) pup += `<span class="ma-pt">Voyants</span>` + V.slice(0, 10).map((q) => `<span class="ma-voy" data-voy="${esc(q.ref)}" style="--v:${SY.COUL_VOYANT[M.parametres(q).couleur] || SY.COUL_VOYANT.vert}"><i></i>${esc(q.ref)}</span>`).join("");
    S.el.innerHTML = `<div class="ma-tete"><b class="ma-titre">${S.L.length > 1 ? "" : `<span class="ma-rep">${esc(pc.ref)} · </span>`}${NOMS[pc.type]}</b>${onglets}<span class="ma-etat" id="ma-etat" role="status"></span>`
      + `<span class="ma-act">${act ? `<button type="button" class="btn ma-agir" data-ma="agir" data-quoi="${act[0]}">${act[1]}</button>` : ""}`
      + `<button type="button" class="ma-plier" data-ma="plier" aria-expanded="${!replie}" title="Réduire ou agrandir la vue de la machine"><span>${replie ? "Agrandir" : "Réduire"}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button></span></div>`
      + `<div class="ma-corps" id="ma-corps"${replie ? " hidden" : ""}><div class="ma-scene${ba ? " barriere" : ""}"><svg id="ma-svg" class="ma-svg" role="img" aria-label="${NOMS[pc.type]}, pendant la simulation" preserveAspectRatio="xMidYMid meet">${ba ? sceneBarriere(pc) : `<g class="pc" id="ma-pc"></g>`}</svg></div>`
      + (pup ? `<div class="ma-pupitre" id="ma-pupitre">${pup}</div>` : "") + `<ul class="ma-capteurs" id="ma-capteurs" aria-label="Les capteurs de la machine"></ul></div>`;
    S.svg = S.el.querySelector("#ma-svg"); S.sig = ""; S.cadre = false; S.k = 0; S.t = 0; S.io = null;
    S.el.classList.toggle("replie", replie); S.el.classList.toggle("barriere", ba); document.body.classList.toggle("ma-replie", replie);
    if (ba) cadrerBarriere(); else S.svg.setAttribute("viewBox", "-160 -100 320 200");
  }

  function maj(E) {
    if (!S || !E) return;
    S.E = E;
    const pc = S.L[S.i], e = (E.pieces || {})[pc.id] || {}, c = carte(pc.ref), et = $("ma-etat");
    let dit = null;
    if (pc.type === "barriere") dit = majBarriere(pc, e, E); else if (!replie) majGenerique(pc, e);
    if (!dit) { const x = c && c.querySelector(".etat"); dit = { txt: x ? x.textContent : "", ko: !!(x && /\bko\b/.test(x.className)) }; }
    if (et) { if (et.textContent !== dit.txt) et.textContent = dit.txt; et.classList.toggle("ko", !!dit.ko); }
    const ag = S.el.querySelector('[data-ma="agir"]');
    if (ag) { const b = c && c.querySelector(`button[data-e="${ag.dataset.quoi}"]`); if (b) { if (pc.type !== "barriere" && ag.textContent !== b.textContent) ag.textContent = b.textContent; ag.disabled = b.disabled; } }
    const A = E.appareils || {};
    for (const el of S.el.querySelectorAll("[data-etat]")) { const a = A[el.dataset.etat] || {}, on = !!(a.appuye || a.maintenu || a.actionne); el.classList.toggle("on", on); if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", String(on)); }
    for (const el of S.el.querySelectorAll("[data-voy]")) el.classList.toggle("on", !!(A[el.dataset.voy] || {}).alim);
    // les capteurs, en toutes lettres (le texte de la carte de la machine, dans le panneau de simulation)
    const io = c && c.querySelector(".io-x"), tx = io ? io.textContent : "", ul = $("ma-capteurs");
    if (ul && tx !== S.io) { S.io = tx; ul.innerHTML = tx.split(" · ").filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join(""); }
  }

  /* à droite de la feuille si l'écran est assez large pour que le schéma y gagne, sinon en bas (et toujours en bas, réduite) */
  function disposer() {
    const vue = $("sc-vue"); if (!S || !vue) return false;
    const W = vue.clientWidth, H = vue.clientHeight, w = Math.round(Math.min(600, Math.max(420, W * 0.34)));   // un tiers de la feuille, entre 420 et 600 px
    // à droite si le schéma y reste au moins aussi grand qu'avec la machine en bas (on compare les deux cadrages)
    const b = M.bornesDe(S.schema), ls = (b[2] - b[0]) * 10 + 110, hs = (b[3] - b[1]) * 10 + 80;
    const zc = Math.min((W - w - 20) / ls, (H - 36) / hs), zb = Math.min(W / ls, (H - 310) / (hs * 0.85));
    const cote = !replie && window.innerWidth > 980 && W >= 860 && zc >= 0.85 * zb;
    const change = S.el.classList.contains("cote") !== cote || (cote && S.w !== w);
    S.w = cote ? w : 0; vue.style.setProperty("--ma-w", S.w + "px");
    S.el.classList.toggle("cote", cote); document.body.classList.toggle("ma-cote", cote);
    return change;
  }
  function mesurer() {
    if (!S) return;
    const vue = $("sc-vue"); if (vue) vue.style.setProperty("--ma-h", S.el.offsetHeight + "px");
    if (S.L[S.i].type === "barriere" && S.svg) cadrerBarriere();
  }
  // la place prise sur la feuille : l'éditeur cadre le schéma dans ce qui reste
  function marges() {
    if (!S) return { bas: 0, droite: 0, haut: 0 };
    if (S.el.classList.contains("cote")) return { bas: 36, droite: S.w + 20, haut: 0 };
    return { bas: S.el.offsetHeight + 12, droite: 0, haut: window.innerWidth > 980 ? 34 : 0 };
  }

  /* ---------- les gestes ---------- */
  function tenir(ref) { if (!S) return; clearTimeout(S.tard[ref]); if (S.tenus.has(ref)) return; S.tenus.set(ref, performance.now()); S.api.action(ref, "appuyer"); }
  function lacher(ref) {   // un appui dure au moins un quart de seconde : un clic bref suffit à l'automate
    if (!S || !S.tenus.has(ref)) return;
    const fin = () => { if (S && S.tenus.has(ref)) { S.tenus.delete(ref); S.api.action(ref, "relacher"); } }, reste = 250 - (performance.now() - S.tenus.get(ref));
    clearTimeout(S.tard[ref]); if (reste > 0) S.tard[ref] = setTimeout(fin, reste); else fin();
  }
  function brancher(el) {
    el.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-ma]"); if (!b || !S) return;
      const q = b.dataset.ma, pc = S.L[S.i];
      if (q === "plier") { replie = !replie; disposer(); monter(); maj(S.E); mesurer(); S.api.ajuster(); const p = S.el.querySelector('[data-ma="plier"]'); if (p) p.focus(); }
      else if (q === "onglet") { S.i = Math.max(0, Math.min(S.L.length - 1, +b.dataset.k || 0)); monter(); maj(S.E); mesurer(); }
      else if (q === "basculer") S.api.action(b.dataset.ref, "basculer");
      else if (q === "agir") { const c = carte(pc.ref), bb = c && c.querySelector(`button[data-e="${b.dataset.quoi}"]`); if (bb) bb.click(); else S.api.action(pc.ref, b.dataset.quoi); }
    });
    // un bouton poussoir (ou le badge) reste appuyé tant qu'on appuie dessus
    el.addEventListener("pointerdown", (ev) => { const b = ev.target.closest("[data-tenir]"); if (!b) return; ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ } tenir(b.getAttribute("data-tenir")); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, (ev) => { const b = ev.target.closest("[data-tenir]"); if (b) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("keydown", (ev) => { const b = ev.target.closest("[data-tenir]"); if (b && (ev.key === " " || ev.key === "Enter") && !ev.repeat) { ev.preventDefault(); tenir(b.getAttribute("data-tenir")); } });
    el.addEventListener("keyup", (ev) => { const b = ev.target.closest("[data-tenir]"); if (b && (ev.key === " " || ev.key === "Enter")) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("focusout", (ev) => { const b = ev.target.closest && ev.target.closest("[data-tenir]"); if (b) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("contextmenu", (ev) => { if (ev.target.closest("[data-tenir]")) ev.preventDefault(); });
  }

  function demarrer(schema, E, api) {
    arreter();
    const vue = $("sc-vue"), L = ((schema && schema.pieces) || []).filter((pc) => RE_PO.test(pc.type) && pc.ref);
    if (!vue || !L.length || !M || !SY) return false;
    const el = document.createElement("section"); el.className = "sc-machine"; el.id = "sc-machine"; el.setAttribute("aria-label", "La machine, en grand");
    S = { schema, api, L, i: 0, el, E, sig: "", k: 0, t: 0, w: 0, tenus: new Map(), tard: {}, svg: null, cadre: false };
    vue.appendChild(el); document.body.classList.add("machine");
    brancher(el); disposer(); monter(); maj(E); mesurer();
    if (window.ResizeObserver) { S.ro = new ResizeObserver(() => { if (!S) return; const change = disposer(); mesurer(); if (change) S.api.ajuster(); }); S.ro.observe(el); S.ro.observe(vue); }
    return true;
  }
  function arreter() {
    if (!S) return;
    if (S.ro) S.ro.disconnect();
    for (const k of Object.keys(S.tard)) clearTimeout(S.tard[k]);
    S.el.remove(); S = null;
    document.body.classList.remove("machine", "ma-replie", "ma-cote");
    const vue = $("sc-vue"); if (vue) { vue.style.removeProperty("--ma-h"); vue.style.removeProperty("--ma-w"); }
  }

  window.SchemasMachine = { demarrer, maj, arreter, marges, ouverte: () => !!S, _test: { bout, pt, sceneBarriere } };
})();
