/* Atelier schémas — la machine en grand et son armoire (30 novembre 2026)
   Sur la feuille, une partie opérative (chariot, cuve, tapis, barrière, monte-charge, station) est un petit symbole parmi
   les fils : pendant la simulation on ne voyait pas ce qu'elle faisait. Ce fichier pose, à côté de la feuille, une grande vue
   qui vit en même temps que le schéma :
   - LA MACHINE, redessinée en couleur et en relief (perspective cavalière) : la barrière (voie, boucles, lisse qui se lève,
     voitures, borne du badge sur laquelle on clique, feux), le chariot sur ses rails, la cuve et la station de pompage (l'eau
     monte, les pompes tournent), le tapis et le tapis de tri (les caisses avancent et tombent dans les bacs), le monte-charge
     (la cabine, sa porte, ses capteurs). Les capteurs s'allument en vert, une phrase dit ce qui se passe ;
   - L'ARMOIRE, sous la machine (ou à côté), dessinée comme une vraie et remplie avec ce que le schéma contient : sur sa
     porte, la poignée du sectionneur, les afficheurs, les voyants, les boutons avec leur vraie couleur (on clique dessus) ;
     par sa vitre, les rails : protections, contacteurs et relais thermiques, relais, automate (ses entrées et ses sorties
     s'allument), variateur, bornier. Sans machine, l'armoire est seule (dans l'habitat : le tableau électrique, avec les
     interrupteurs et les lampes des pièces). On clique sur une étiquette pour écrire le nom d'un élément (api.nommer le
     range dans le schéma).
   Les positions viennent des mêmes fonctions que les symboles de la feuille (SY.geoChariot, geoCuve, geoTapis, geoTri,
   geoCabine) : la grande vue et la feuille montrent toujours la même chose.
   Où : sur un grand écran, à droite de la feuille (le schéma à gauche ; la palette des symboles, qui ne sert pas pendant la
   simulation, laisse sa place) ; sinon au bas de la feuille. L'élève peut la réduire.
   L'éditeur appelle demarrer(schema, E, api) au lancement de la simulation, maj(E) à chaque image, arreter() à la fin ;
   marges() lui dit la place prise sur la feuille (pour cadrer le schéma à côté).
   api = { action(ref, quoi, valeur), animer(racine), ajuster(), nommer(ref, nom) }. */
(function () {
  "use strict";
  const M = window.SchemasModele, SY = window.SchemasSymboles, SA = window.SchemasAutomate;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const r1 = (v) => Math.round(v * 10) / 10;
  const c01 = (v) => Math.min(1, Math.max(0, Number(v) || 0));
  const net = (v) => String(v == null ? "" : v).trim();
  const RE_PO = /^(chariot|cuve|tapis|tri|barriere|montecharge|station)$/, RE_BOUTON = /^(bp_no|bp_nf|arret_urgence|selecteur|interrupteur|commutateur)$/;
  const NOMS = { chariot: "Le chariot", cuve: "La cuve", tapis: "Le tapis", tri: "Le tapis de tri", barriere: "La barrière", montecharge: "Le monte-charge", station: "La station de pompage" };
  const ACTIONS = { barriere: ["voiture", "Une voiture arrive"], montecharge: ["porte", "Ouvrir la porte"], tri: ["coincer", "Bloquer la tige"] };
  const NOM_BOUTON = { bp_no: "bouton poussoir", bp_nf: "bouton poussoir (arrêt)", arret_urgence: "arrêt d'urgence", selecteur: "sélecteur", interrupteur: "interrupteur", commutateur: "commutateur (chaque clic : la position suivante)" };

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
        + `<rect x="${b1[0] - 5}" y="${b1[1] - 11}" width="10" height="7" rx="1.2" class="ma-carte"/><circle cx="${b1[0]}" cy="${b1[1] - 17}" r="2.3" class="ma-led"/>${lib(bl, net(p.badge), esc(nomDe(net(p.badge)) || "badge"))}</g>`;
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
    const etroit = (S.svg.parentNode.clientWidth || S.el.clientWidth) < 560, x = etroit ? 150 : 0, w = etroit ? 424 : LARG;   // la largeur du dessin, pas du panneau (l'armoire peut être à côté)
    S.svg.setAttribute("viewBox", `${x} 0 ${w} ${HAUT}`);
    const co = S.svg.querySelector("[data-compte]"); if (co) co.setAttribute("x", x + w - 10);
  }

  /* =====================================================================
     LES AUTRES MACHINES
     Mêmes coordonnées que leur symbole de la feuille (vue de face, en pixels, y vers le bas), avec en plus une profondeur :
     chaque pièce est une face avant « tirée » vers le fond (un pas de profondeur = 0,6 px à droite et 0,42 px vers le haut).
     ===================================================================== */
  const PX = 0.6, PY = -0.42;
  const q = (x, y, p) => `${r1(x + PX * (p || 0))},${r1(y + PY * (p || 0))}`;
  function solide(L, p0, p1, cls, extra) {   // L : la face avant, dans le sens des aiguilles d'une montre ; on voit le dessus et le côté droit
    let h = "";
    for (let i = 0; i < L.length; i++) {
      const a = L[i], b = L[(i + 1) % L.length], dx = b[0] - a[0], dy = b[1] - a[1];
      if (dy * PX - dx * PY > 1e-6) h += `<polygon points="${q(a[0], a[1], p0)} ${q(b[0], b[1], p0)} ${q(b[0], b[1], p1)} ${q(a[0], a[1], p1)}" class="${cls} ${Math.abs(dx) > Math.abs(dy) ? "ma-dessus" : "ma-avant"}"/>`;
    }
    return h + `<polygon points="${L.map((a) => q(a[0], a[1], p0)).join(" ")}" class="${cls}"${extra || ""}/>`;
  }
  const pave = (x0, y0, x1, y1, p0, p1, cls, extra) => solide([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], p0, p1, cls || "ma-s", extra);
  const teinte = (c, h) => `<g style="--c:${c}">${h}</g>`;
  const sol = (x0, x1, y, p0, p1) => `<polygon points="${q(x0, y, p0 == null ? -16 : p0)} ${q(x1, y, p0 == null ? -16 : p0)} ${q(x1, y, p1 || 74)} ${q(x0, y, p1 || 74)}" class="ma-sol"/>`;
  const ligne = (L, cls, extra) => `<path d="M${L.map((a) => q(a[0], a[1], a[2]).replace(",", " ")).join("L")}" class="${cls}"${extra || ""}/>`;
  // une étiquette : le repère en gras, ce que c'est en petit (a : "m" centré, "g" à gauche du point, "d" à droite)
  const etq = (x, y, ref, nom, a) => (ref ? `<text x="${x}" y="${y}" class="ma-t${a || "m"}"><tspan class="ma-ref">${esc(ref)}</tspan>${nom ? `<tspan class="ma-nom" dx="4">${nom}</tspan>` : ""}</text>` : "");
  const etq2 = (x, y, ref, nom) => (ref ? `<text x="${x}" y="${y}" class="ma-tm ma-ref">${esc(ref)}</text>` + (nom ? `<text x="${x}" y="${y + 11}" class="ma-tm ma-nom">${nom}</text>` : "") : "");
  const moteurM = (x, y, r, k) => `<g data-mot="${k || ""}" class="ma-mo"><circle cx="${x}" cy="${y}" r="${r + 2.6}" class="ma-mot-t"/><circle cx="${x}" cy="${y}" r="${r}" class="ma-mot"/><text x="${x}" y="${y + 0.4}" class="ma-m">M</text></g>`;
  const fleche = (k) => `<path data-sens="${k || ""}" class="ma-fl" style="display:none"/>`;
  const FL = { d: "h22m0 0l-6 -4.5m6 4.5l-6 4.5", g: "h-22m0 0l6 -4.5m-6 4.5l6 4.5", h: "v-20m0 0l-4.5 6m4.5 -6l4.5 6", b: "v20m0 0l-4.5 -6m4.5 6l4.5 -6" };
  const caisse = (x0, y0, x1, y1, p0, p1) => teinte("#d9a55b", pave(x0, y0, x1, y1, p0, p1)) + `<path d="M${q((x0 + x1) / 2, y0, p0).replace(",", " ")}V${r1(y1 + PY * p0)}" class="ma-ruban"/>`;
  // un bac ouvert : le fond et les parois du fond d'abord, la paroi avant (qui laisse voir dedans) après ce qu'il contient
  const bacFond = (x0, y0, x1, y1, p0, p1) => `<polygon points="${q(x0, y0, p1)} ${q(x1, y0, p1)} ${q(x1, y1, p1)} ${q(x0, y1, p1)}" class="ma-bac f"/><polygon points="${q(x0, y0, p0)} ${q(x0, y0, p1)} ${q(x0, y1, p1)} ${q(x0, y1, p0)}" class="ma-bac f"/>`;
  const bacAvant = (x0, y0, x1, y1, p0, p1) => `<polygon points="${q(x1, y0, p0)} ${q(x1, y0, p1)} ${q(x1, y1, p1)} ${q(x1, y1, p0)}" class="ma-bac"/><polygon points="${q(x0, y0, p0)} ${q(x1, y0, p0)} ${q(x1, y1, p0)} ${q(x0, y1, p0)}" class="ma-bac"/>`;
  const pose = (g, sel, on, cls) => { for (const el of g.querySelectorAll(sel)) el.classList.toggle(cls || "on", !!on); };
  const ecrire = (g, sel, t) => { const el = g.querySelector(sel); if (el && el.textContent !== t) el.textContent = t; };
  const sens = (g, k, x, y, d) => { const el = g.querySelector(`[data-sens="${k}"]`); if (!el) return; if (!d) el.style.display = "none"; else { el.style.display = ""; el.setAttribute("d", `M${x} ${y}${FL[d]}`); } };
  const bouge = (e) => (Math.abs(e.vit || 0) * 1000 > 0.02 ? Math.sign(e.vit) : 0);

  /* ---------- le chariot ---------- */
  const SCENES = {};
  SCENES.chariot = {
    cadre: [-196, -98, 392, 156],
    dessin(pc) {
      const p = M.parametres(pc);
      let h = sol(-186, 186, 30) + teinte("#aab4bf", pave(-160, 24, 160, 30, 2, 50)) + ligne([[-156, 24, 10], [156, 24, 10]], "ma-rail") + ligne([[-156, 24, 42], [156, 24, 42]], "ma-rail");
      h += `<g data-butee="-1">${teinte("#d9534f", pave(-162, -10, -152, 24, 8, 44))}</g><g data-butee="1">${teinte("#d9534f", pave(152, -10, 162, 24, 8, 44))}</g>`;
      // le portique qui porte les deux fins de course
      h += ligne([[-176, 30, 26], [-176, -50, 26]], "ma-poteau") + ligne([[176, 30, 26], [176, -50, 26]], "ma-poteau") + teinte("#8492a0", pave(-178, -50, 178, -45, 22, 30));
      // le chariot (dessiné en 0, déplacé) : ses roues du fond, sa caisse bleue, la came qui soulève les galets, son moteur
      h += `<g data-ch>` + [-15, 15].map((x) => `<circle cx="${r1(x + PX * 36)}" cy="${r1(19 + PY * 36)}" r="5.5" class="ma-roue"/>`).join("")
        + teinte("#4c8ed9", pave(-26, -6, 26, 14, 6, 40)) + teinte("#c3ccd6", solide([[-22, -6], [-19, -12], [19, -12], [22, -6]], 16, 30, "ma-s"))
        + moteurM(-8, 4, 6.2, "m") + `<text x="3" y="4.4" class="ma-tg ma-blanc">${esc(net(p.moteur) || "?")}</text>`
        + [-15, 15].map((x) => `<g data-roue="${x}"><circle cx="${x}" cy="19" r="6" class="ma-roue"/><path d="M${x - 6} 19H${x + 6}M${x} 13V25" class="ma-rayon"/><circle cx="${x}" cy="19" r="1.6" class="ma-moyeu"/></g>`).join("") + `</g>`;
      // les fins de course : boîtier sous le portique, levier et galet (la came du chariot le soulève)
      const fdc = (sx, k, r, nom) => { if (!r) return ""; const bx = sx < 0 ? -154 : 134, px = 140 * sx, rx = 133 * sx;
        return `<g data-f="${k}" class="ma-fdc"><rect x="${bx}" y="-45" width="20" height="17" rx="2.5"/><g data-levier="${k}" data-sx="${sx}"><path d="M${px} -28L${rx} -14" class="ma-levier"/><circle cx="${rx}" cy="-14" r="3.2" class="ma-galet"/></g><circle cx="${px}" cy="-28" r="1.6" class="ma-axe"/>${etq2(144 * sx, -85, r, nom)}</g>`; };
      return h + fdc(-1, "g", net(p.gauche), "à gauche") + fdc(1, "d", net(p.droite), "à droite") + fleche("m");
    },
    maj(g, pc, e) {
      const c = SY.geoChariot(e.pos), mv = bouge(e), xc = c.xc;
      g.querySelector("[data-ch]").setAttribute("transform", `translate(${xc} 0)`);
      for (const r of g.querySelectorAll("[data-roue]")) r.setAttribute("transform", `rotate(${c.a} ${r.getAttribute("data-roue")} 19)`);
      for (const k of ["g", "d"]) { const on = k === "g" ? e.cg : e.cd; pose(g, `[data-f="${k}"]`, on); const l = g.querySelector(`[data-levier="${k}"]`); if (l) { const sx = +l.getAttribute("data-sx"); l.setAttribute("transform", on ? `rotate(${16 * sx} ${140 * sx} -28)` : ""); } }
      pose(g, '[data-butee="-1"]', e.butee === -1, "ko"); pose(g, '[data-butee="1"]', e.butee === 1, "ko"); pose(g, "[data-mot]", mv);
      sens(g, "m", mv > 0 ? xc - 11 : xc + 11, 40, mv > 0 ? "d" : mv < 0 ? "g" : "");
      const p = c01(e.pos);
      return e.butee ? { txt: `Le chariot force contre la butée de ${e.butee < 0 ? "gauche" : "droite"} !`, ko: true }
        : { txt: mv > 0 ? "Le chariot roule vers la droite." : mv < 0 ? "Le chariot roule vers la gauche." : p <= 0.05 ? "Le chariot est à gauche." : p >= 0.95 ? "Le chariot est à droite." : "Le chariot est arrêté en chemin." };
    }
  };

  /* ---------- le tapis, et le tapis de tri ---------- */
  function tapis(tri) {
    const YS = tri ? 84 : 40;   // le sol
    return {
      cadre: tri ? [-182, -96, 398, 212] : [-182, -96, 378, 162],
      dessin(pc) {
        const p = M.parametres(pc), xs = tri ? 120 : 24, places = SY.geoTapis(0, p.ecart, p.caisses).places;
        let h = sol(-172, tri ? 206 : 186, YS) + ligne([[-110, 7, 40], [-102, YS, 40]], "ma-pied") + ligne([[110, 7, 40], [102, YS, 40]], "ma-pied");
        // le magasin : ses deux parois, les caisses qui attendent
        h += teinte("#b9c4cf", pave(-145, -74, -142, -28, 6, 38)) + `<g data-mag="1">${caisse(-139.6, -60, -120.4, -45, 10, 34)}</g><g data-mag="0">${caisse(-139.6, -44, -120.4, -29, 10, 34)}</g>`;
        // la bande : son dessus (qui défile), ses deux rouleaux (celui de droite est le tambour moteur)
        h += teinte("#3d4854", pave(-126, -9, 126, 9, 0, 44)) + ligne([[-118, -9, 22], [118, -9, 22]], "ma-bande-m", " data-bande");
        h += `<g data-roul><circle cx="-120" cy="0" r="6.5" class="ma-roue c"/><path d="M-126.5 0H-113.5M-120 -6.5V6.5" class="ma-rayon"/></g>` + moteurM(120, 0, 6.5, "m") + etq(96, 22, net(p.moteur) || "?", "", "d");
        h += ligne([[-110, 7, 4], [-102, YS, 4]], "ma-pied") + ligne([[110, 7, 4], [102, YS, 4]], "ma-pied");
        if (tri) {   // les deux bacs, sous le bout de la bande, et le volet qui choisit
          h += bacFond(118, 50, 150, 78, 4, 40) + bacFond(156, 50, 190, 78, 4, 40) + `<text data-n="b1" x="${r1(134 + PX * 22)}" y="${r1(66 + PY * 22)}" class="ma-tm ma-gros">0</text><text data-n="b2" x="${r1(173 + PX * 22)}" y="${r1(66 + PY * 22)}" class="ma-tm ma-gros">0</text>`
            + bacAvant(118, 50, 150, 78, 4, 40) + bacAvant(156, 50, 190, 78, 4, 40) + etq2(134, 90, "bac 1") + etq2(173, 90, "bac 2") + `<text data-n="cote" x="154" y="101" class="ma-tm ma-alerte"></text>`;
          h += `<g data-volet>${ligne([[114, 14, 6], [114, 60, 6]], "ma-volet")}${ligne([[114, 14, 38], [114, 60, 38]], "ma-volet f")}${ligne([[114, 60, 6], [114, 60, 38]], "ma-volet f")}</g><circle cx="${r1(114 + PX * 6)}" cy="${r1(14 + PY * 6)}" r="2.4" class="ma-axe"/>`;
        } else h += bacFond(130, 14, 160, 40, 4, 40) + `<text data-n="bac" x="${r1(145 + PX * 22)}" y="${r1(29 + PY * 22)}" class="ma-tm ma-gros"></text>` + bacAvant(130, 14, 160, 40, 4, 40) + etq2(150, 52, "bac");
        // les caisses sur la bande (celle de droite se dessine par-dessus sa voisine)
        h += `<g data-caisses>`; for (let j = 0; j < places; j++) h += `<g data-c="${j}" style="display:none">${caisse(-19.2, -25, 0, -9, 8, 36)}</g>`; h += `</g>`;
        // la cellule : sa potence au fond, sa tête au-dessus de la bande, son faisceau
        if (net(p.capteur)) h += ligne([[xs, -9, 44], [xs, -72, 44], [xs, -72, 22], [xs, -52, 22]], "ma-poteau") + `<g data-f="c" class="ma-fdc"><rect x="${r1(xs - 8 + PX * 22)}" y="${r1(-52 + PY * 22)}" width="16" height="11" rx="2.5"/>${ligne([[xs, -41, 22], [xs, -10, 22]], "ma-faisceau")}${etq(r1(xs + 12 + PX * 22), r1(-47 + PY * 22), net(p.capteur), "cellule", "g")}</g>`;
        if (tri) {   // le vérin qui lève le volet, ses deux capteurs, son électrovanne
          h += teinte("#c3ccd6", pave(-96, 42, -46, 54, 10, 26)) + `<g data-tige><path d="M-46 48H-12" class="ma-tige" transform="translate(-30 0)"/><rect x="-45" y="44.5" width="4" height="7" class="ma-axe"/></g>`;
          const marque = (x, k, r) => (r ? `<g data-f="${k}" class="ma-fdc"><rect x="${x - 5}" y="32" width="10" height="8" rx="2"/>${etq2(x, 24, r)}</g>` : "");
          h += marque(-42, "r", net(p.rentre)) + marque(-12, "s", net(p.sorti)) + `<text x="-71" y="${r1(48 + PY * 10)}" class="ma-tm ma-nom">vérin</text>`;
          h += ligne([[-90, 54, 18], [-90, 70, 18], [-118, 70, 18]], "ma-tuyau f") + `<g data-ev class="ma-ev">${teinte("#5d6b7a", pave(-140, 62, -118, 78, 10, 26))}<circle cx="-129" cy="70" r="3.4" class="ma-led"/></g>` + etq2(-128, 92, net(p.verin) || "?", "électrovanne");
        }
        return h + `<text data-n="vues" x="${tri ? 20 : -20}" y="${tri ? 101 : 33}" class="ma-tm ma-nom"></text>` + fleche("m");
      },
      maj(g, pc, e) {
        const p = M.parametres(pc), c = SY.geoTapis(e.pos, p.ecart, p.caisses), mv = bouge(e);
        g.querySelectorAll("[data-c]").forEach((el, j) => { const x = c.cx[j]; if (x == null) el.style.display = "none"; else { el.style.display = ""; el.setAttribute("transform", `translate(${x} 0)`); } });
        const b = g.querySelector("[data-bande]"); if (b) b.style.strokeDashoffset = c.off;
        const rl = g.querySelector("[data-roul]"); if (rl) rl.setAttribute("transform", `rotate(${c.a} -120 0)`);
        pose(g, '[data-f="c"]', e.cc); pose(g, "[data-mot]", mv);
        const reste = e.reste; g.querySelectorAll("[data-mag]").forEach((el) => { el.style.display = reste === 0 || (reste === 1 && el.getAttribute("data-mag") === "1") ? "none" : ""; });
        const n = e.vues || 0; ecrire(g, '[data-n="vues"]', `${n} caisse${n > 1 ? "s" : ""} vue${n > 1 ? "s" : ""} par la cellule`);
        sens(g, "m", (tri ? 62 : 0) + (mv > 0 ? -11 : 11), tri ? 26 : 22, mv > 0 ? "d" : mv < 0 ? "g" : "");
        if (!tri) { ecrire(g, '[data-n="bac"]', e.bac ? String(e.bac) : ""); return { txt: mv > 0 ? "Le tapis avance : les caisses vont vers le bac." : mv < 0 ? "Le tapis recule." : "Le tapis est arrêté." }; }
        const t = SY.geoTri(e.r); g.querySelector("[data-volet]").setAttribute("transform", t.volet); g.querySelector("[data-tige]").setAttribute("transform", t.tige);
        pose(g, '[data-f="r"]', e.cr); pose(g, '[data-f="s"]', e.cs); pose(g, "[data-ev]", e.ev);
        ecrire(g, '[data-n="b1"]', String(e.bac1 || 0)); ecrire(g, '[data-n="b2"]', String(e.bac2 || 0)); ecrire(g, '[data-n="cote"]', e.cote ? `tombées à côté : ${e.cote}` : "");
        return e.coince ? { txt: "La tige du vérin est bloquée !", ko: true } : { txt: (mv ? "Le tapis avance" : "Le tapis est arrêté") + (c01(e.r) > 0.5 ? " ; le volet envoie vers le bac 2." : " ; le volet laisse tomber dans le bac 1.") };
      }
    };
  }
  SCENES.tapis = tapis(false); SCENES.tri = tapis(true);

  /* ---------- la cuve, et la station de pompage ---------- */
  const tuyau = (L, k) => ligne(L, "ma-tuyau", k ? ` data-tuyau="${k}"` : "") + ligne(L, "ma-flux", k ? ` data-flux="${k}"` : "");
  const eau3 = (y) => teinte("#4aa3e8", pave(-36, y, 36, 57.5, 3, 37, "ma-eau"));
  function bache(station) {
    return {
      cadre: station ? [-152, -104, 322, 206] : [-124, -100, 300, 202],
      dessin(pc) {
        const p = M.parametres(pc);
        let h = sol(station ? -140 : -114, 62, 92);
        // la cuve : sa paroi du fond, l'eau, puis ses parois avant (en verre)
        h += `<polygon points="${q(-38, -60, 40)} ${q(38, -60, 40)} ${q(38, 58, 40)} ${q(-38, 58, 40)}" class="ma-verre f"/><g data-eau3></g>`;
        // les tuyaux et les pompes
        if (station) {
          h += tuyau([[-120, 70, 20], [-120, -28, 20]]) + tuyau([[-60, 56, 20], [-60, -74, 20], [-30, -74, 20], [-30, -58, 20]], "r") + `<text x="-120" y="82" class="ma-tm ma-nom">aspiration</text>`;
          [56, 14, -28].forEach((y, k) => { const mr = net(p["pompe" + (k + 1)]); if (!mr) return;
            h += tuyau([[-120, y, 20], [-93, y, 20]], "p" + k) + tuyau([[-75, y, 20], [-60, y, 20]], "p" + k) + `<g data-pompe="${k}" class="ma-pompe">${teinte("#3aa6a0", `<circle cx="${r1(-84 + PX * 20)}" cy="${r1(y + PY * 20)}" r="9.5" class="ma-s"/>`)}<path d="M${r1(-75 + PX * 20)} ${r1(y + PY * 20)}l-7.8 -4.5v9z" class="ma-axe"/></g>`
              + moteurM(r1(-84 + PX * 20), r1(y - 18 + PY * 20), 6.6, "p" + k) + etq(r1(-95 + PX * 20), r1(y - 18 + PY * 20), mr, "", "d") + `<text x="${r1(-97 + PX * 20)}" y="${r1(y + 11 + PY * 20)}" class="ma-td ma-nom">P${k + 1}</text>`; });
        } else {
          h += tuyau([[-104, 40, 20], [-94, 40, 20]], "r") + tuyau([[-84, 30, 20], [-84, -72, 20], [-22, -72, 20], [-22, -58, 20]], "r");
          h += `<g data-pompe="0" class="ma-pompe">${teinte("#3aa6a0", `<circle cx="${r1(-84 + PX * 20)}" cy="${r1(40 + PY * 20)}" r="10.5" class="ma-s"/>`)}<path d="M${r1(-84 + PX * 20)} ${r1(30 + PY * 20)}l-5 8.7h10z" class="ma-axe"/></g>` + moteurM(r1(-58 + PX * 20), r1(40 + PY * 20), 8, "p0")
            + etq2(r1(-58 + PX * 20), 62, net(p.moteur) || "?", "moteur") + `<text x="${r1(-88 + PX * 20)}" y="62" class="ma-tm ma-nom">pompe</text>`;
        }
        h += `<path data-jet="r" class="ma-jet" style="display:none"/>` + ligne([[0, 58, 20], [0, 77, 20]], "ma-tuyau") + `<path d="M${q(-5, 62, 20).replace(",", " ")}h10l-10 10h10z" class="ma-vanne"/><path data-jet="s" class="ma-jet" style="display:none" d="M${q(0, 78, 20).replace(",", " ")}v12"/>`
          + `<text data-n="sortie" x="${r1(11 + PX * 20)}" y="${r1(68 + PY * 20)}" class="ma-tg ma-nom"></text>`;
        // les parois avant, les repères de niveau, les capteurs
        h += `<polygon points="${q(38, -60, 0)} ${q(38, -60, 40)} ${q(38, 58, 40)} ${q(38, 58, 0)}" class="ma-verre"/><polygon points="${q(-38, -60, 0)} ${q(38, -60, 0)} ${q(38, 58, 0)} ${q(-38, 58, 0)}" class="ma-verre"/>`;
        const N = station ? [["tbas", 0.1, "très bas"], ["bas", 0.3, "bas"], ["haut", 0.7, "haut"], ["thaut", 0.9, "très haut"]] : [["bas", 0.2, "niveau bas"], ["haut", 0.8, "niveau haut"]];
        N.forEach(([k, L, nom], j) => { const y = station ? r1(57 - 113 * L) : (k === "haut" ? -33.4 : 34.4), r = net(p[k]), xe = 12 + 7 * j;
          h += `<path d="M-36 ${y}H36" class="ma-repere"/>`; if (!r) return;
          h += `<g data-f="n${j}" class="ma-fdc">` + (station ? ligne([[xe, -64, 20], [xe, y, 20]], "ma-electrode") + `<circle cx="${r1(xe + PX * 20)}" cy="${r1(y + PY * 20)}" r="2" class="ma-axe"/>` : `<rect x="${r1(20 + PX * 20)}" y="${r1(y - 4 + PY * 20)}" width="13" height="8" rx="4" class="ma-flotteur"/>`)
            + `<path d="M${r1(38 + PX * 40)} ${r1(y + PY * 40)}H66" class="ma-trait"/><rect x="66" y="${r1(y + PY * 40 - 5)}" width="13" height="10" rx="2.5"/>${etq(83, r1(y + PY * 40), r, nom, "g")}</g>`; });
        return h + `<text data-n="niv" x="${station ? -10 : 0}" y="-44" class="ma-tm ma-gros"></text><text data-n="al" x="0" y="46" class="ma-tm ma-alerte"></text><path data-jet="d" class="ma-jet" style="display:none" d="M-40 -58q-7 9 -6 30M${r1(40 + PX * 40)} ${r1(-58 + PY * 40)}q7 9 6 30"/>`;
      },
      maj(g, pc, e) {
        const niv = c01(e.niv), c = SY.geoCuve(niv), y = r1(c.y), z = g.querySelector("[data-eau3]");
        if (z && S.eauY !== y) { S.eauY = y; z.innerHTML = c.h > 0.3 ? eau3(y) : ""; }
        ecrire(g, '[data-n="niv"]', Math.round(niv * 100) + " %"); ecrire(g, '[data-n="sortie"]', "sortie " + Math.round((e.conso || 0) * 100) + " %");
        const P = station ? e.pompes || [] : [!!e.pompe], marche = P.some(Boolean), sort = (e.conso || 0) > 0 && niv > 0.001;
        P.forEach((on, k) => { pose(g, `[data-pompe="${k}"]`, on); pose(g, `[data-mot="p${k}"]`, on); pose(g, `[data-flux="p${k}"]`, on); });
        pose(g, '[data-flux="r"]', marche);
        const jr = g.querySelector('[data-jet="r"]'); if (jr) { if (marche) { const x = station ? -30 : -22; jr.style.display = ""; jr.setAttribute("d", `M${q(x, -56, 20).replace(",", " ")}V${r1(Math.max(-50, y) + PY * 20)}`); } else jr.style.display = "none"; }
        g.querySelector('[data-jet="s"]').style.display = sort ? "" : "none"; g.querySelector('[data-jet="d"]').style.display = e.deborde ? "" : "none";
        (station ? e.cn || [] : [e.cb, e.ch]).forEach((on, j) => pose(g, `[data-f="n${j}"]`, on));
        ecrire(g, '[data-n="al"]', e.vide ? "vide" : "");
        const nom = station ? "La bâche" : "La cuve", qui = P.map((on, k) => (on ? "P" + (k + 1) : "")).filter(Boolean);
        return e.deborde ? { txt: nom + " déborde !", ko: true } : e.vide ? { txt: nom + " est vide.", ko: true }
          : { txt: station ? (qui.length ? `${qui.join(" et ")} pompe${qui.length > 1 ? "nt" : ""} : l'eau ${sort && !marche ? "baisse" : "arrive"}.` : "Aucune pompe ne tourne.") + ` Niveau : ${Math.round(niv * 100)} %.` : (marche ? "La pompe remplit la cuve." : "La pompe est à l'arrêt.") + ` Niveau : ${Math.round(niv * 100)} %.` };
      }
    };
  }
  SCENES.cuve = bache(false); SCENES.station = bache(true);

  /* ---------- le monte-charge ---------- */
  SCENES.montecharge = {
    cadre: [-128, -138, 262, 248],
    dessin(pc) {
      const p = M.parametres(pc);
      let h = sol(-118, 62, 88, -10, 60);
      // la gaine : ses deux montants du fond, le palier du niveau 1, le treuil en haut
      h += ligne([[-30, 88, 46], [-30, -92, 46]], "ma-montant f") + ligne([[30, 88, 46], [30, -92, 46]], "ma-montant f") + ligne([[-30, -92, 46], [30, -92, 46]], "ma-montant f");
      h += teinte("#c8ced6", pave(-112, -12, -30, -6, 0, 46)) + `<text x="-108" y="-39" class="ma-tg ma-nom">niveau 1</text><text x="-108" y="79" class="ma-tg ma-nom">niveau 0</text>`;
      h += `<path data-cable class="ma-cable"/>`;
      // la cabine (dessinée en bas, déplacée) : son fond, son plancher, la caisse qu'elle porte, son toit, puis son cadre avant
      h += `<g data-cabine>` + `<polygon points="${q(-26, 44, 40)} ${q(26, 44, 40)} ${q(26, 88, 40)} ${q(-26, 88, 40)}" class="ma-cab f"/><polygon points="${q(-26, 88, 4)} ${q(26, 88, 4)} ${q(26, 88, 40)} ${q(-26, 88, 40)}" class="ma-cab s"/>`
        + caisse(-8, 68, 12, 86, 12, 30) + `<polygon points="${q(26, 44, 4)} ${q(26, 44, 40)} ${q(26, 88, 40)} ${q(26, 88, 4)}" class="ma-cab d"/><polygon points="${q(-26, 44, 4)} ${q(26, 44, 4)} ${q(26, 44, 40)} ${q(-26, 44, 40)}" class="ma-cab t"/>`
        + `<rect x="${r1(-26 + PX * 4)}" y="${r1(44 + PY * 4)}" width="52" height="44" rx="2" class="ma-cab c"/><path data-porte class="ma-porte"/><g data-f="p" class="ma-fdc"><rect x="${r1(-33 + PX * 4)}" y="${r1(42 + PY * 4)}" width="8" height="7" rx="1.5"/></g></g>`;
      h += ligne([[-30, 88, 0], [-30, -92, 0]], "ma-montant") + ligne([[30, 88, 0], [30, -92, 0]], "ma-montant") + ligne([[-30, -92, 0], [30, -92, 0], [30, -92, 46]], "ma-montant") + ligne([[-30, -92, 0], [-30, -92, 46]], "ma-montant");
      h += teinte("#8492a0", pave(-20, -98, 20, -92, 12, 34)) + moteurM(r1(0 + PX * 23), r1(-106 + PY * 23), 8, "m") + etq(r1(13 + PX * 23), r1(-106 + PY * 23), net(p.moteur) || "?", "treuil", "g");
      // les capteurs, sur le montant de droite
      const capt = (y, k, r, nom) => (r ? `<g data-f="${k}" class="ma-fdc"><rect x="34" y="${y - 4.5}" width="12" height="9" rx="2.5"/>${etq(50, y, r, nom, "g")}</g>` : "");
      h += capt(-8, "h", net(p.haut), "en haut") + capt(5, "rh", net(p.ralhaut), "ralentir") + capt(71, "rb", net(p.ralbas), "ralentir") + capt(84, "b", net(p.bas), "en bas");
      return h + `<text data-n="porte" x="-108" y="34" class="ma-tg ma-nom"></text>` + (net(p.frein) ? `<text data-n="frein" x="-108" y="-112" class="ma-tg ma-nom"></text>` : "") + fleche("m");
    },
    maj(g, pc, e) {
      const P = M.parametres(pc), c = SY.geoCabine(e.pos), mv = bouge(e), dy = +(/translate\(0 (-?[\d.]+)\)/.exec(c.t) || [0, 0])[1], ferme = !!e.porte;
      g.querySelector("[data-cabine]").setAttribute("transform", c.t);
      g.querySelector("[data-cable]").setAttribute("d", `M${q(0, -92, 23).replace(",", " ")}V${r1(44 + dy + PY * 23)}`);
      g.querySelector("[data-porte]").setAttribute("d", ferme ? `M${q(-26, 46, 4).replace(",", " ")}V${r1(86 + PY * 4)}` : `M${q(-26, 46, 4).replace(",", " ")}l-16 -6`);
      pose(g, "[data-porte]", !ferme, "ouverte"); pose(g, '[data-f="p"]', e.cp); pose(g, '[data-f="h"]', e.ch); pose(g, '[data-f="rh"]', e.crh); pose(g, '[data-f="rb"]', e.crb); pose(g, '[data-f="b"]', e.cb); pose(g, "[data-mot]", mv);
      ecrire(g, '[data-n="porte"]', `porte ${net(P.porte) ? net(P.porte) + " " : ""}${ferme ? "fermée" : "ouverte"}`); pose(g, '[data-n="porte"]', !ferme, "ma-alerte");
      if (e.frein) { ecrire(g, '[data-n="frein"]', `frein ${net(P.frein)} ${e.frein === "serre" ? "serré" : "desserré"}`); pose(g, '[data-n="frein"]', !!(e.glisse || e.contreFrein), "ma-alerte"); }
      sens(g, "m", -44, mv > 0 ? -58 : -78, mv > 0 ? "h" : mv < 0 ? "b" : "");
      const p = c01(e.pos);
      if (e.glisse) return { txt: "La cabine glisse vers le bas : le frein est desserré et le moteur ne la retient pas !", ko: true };
      if (e.contreFrein) return { txt: "Le treuil tourne contre le frein serré : il force et chauffe.", ko: true };
      return e.danger ? { txt: "La cabine bouge avec la porte ouverte !", ko: true } : e.butee ? { txt: `La cabine est en butée ${e.butee > 0 ? "en haut" : "en bas"} et le treuil force.`, ko: true }
        : { txt: mv > 0 ? "La cabine monte." : mv < 0 ? "La cabine descend." : p <= 0.05 ? "La cabine est en bas, au niveau 0." : p >= 0.95 ? "La cabine est en haut, au niveau 1." : "La cabine est arrêtée entre les deux niveaux." };
    }
  };

  /* =====================================================================
     LE PANNEAU
     ===================================================================== */
  const carte = (ref) => { const z = $("sm-po"); return z ? [...z.querySelectorAll(".cmd[data-ref]")].find((c) => c.dataset.ref === ref) || null : null; };

  /* L'ARMOIRE (« les boutons, l'armoire en fonction de ce que l'on met ») : elle se remplit avec ce que le schéma contient.
     - Sur la porte, ce que l'opérateur voit et touche : la poignée du sectionneur (0 / I), les afficheurs et le régulateur,
       les voyants et l'avertisseur, les boutons avec leur vraie couleur (marche verte « I », arrêt rouge « O », réarmement
       bleu, coup de poing rouge sur fond jaune, sélecteur, interrupteur) et les potentiomètres.
     - Par la vitre, les rails entre les goulottes : les protections (sectionneur porte-fusibles, disjoncteurs, différentiels,
       fusibles, transformateur, alimentation 24 V, CPI), les contacteurs et leurs relais thermiques, les relais, les
       temporisations, les télérupteurs, le module de sécurité ; l'automate ; le variateur, le démarreur, le transmetteur
       d'alarmes ; enfin le bornier X1, d'où partent les fils vers le terrain.
     - Dans l'habitat (des lampes, des prises, sans moteur ni automate) c'est un tableau électrique : les interrupteurs et
       les boutons poussoirs sont dans les pièces, dessinés sous le tableau avec les lampes.
     Tout se manœuvre comme en vrai : la poignée, le levier des disjoncteurs (réarmer après un déclenchement), le bouton test
     du différentiel, le relais thermique (test, puis réarmement), les fusibles fondus (on les remplace).
     On clique sur une étiquette pour écrire le nom d'un élément (« Marche », « Feu vert »…) : il est rangé dans le schéma. */
  const nomDe = (ref) => { for (const x of S.schema.pieces) if (x.ref === ref) { const n = net(M.parametres(x).nom); if (n) return n; } return ""; };
  const nommable = (ref) => S.schema.pieces.some((x) => x.ref === ref && M.TYPES[x.type] && M.TYPES[x.type].p.nom !== undefined);
  const plaque = (ref) => { const n = nomDe(ref), r = esc(ref);
    if (!nommable(ref)) return `<span class="ar-pl fixe">${r}</span>`;
    return `<span class="ar-pl" role="button" tabindex="0" data-nom="${r}" title="Clique pour écrire le nom de ${r}">${esc(n || ref)}</span><small class="ar-rf">${n ? r : ""}</small>`; };
  const DANGER = `<svg class="ar-danger" viewBox="0 0 24 22" role="img" aria-label="Danger électrique"><path d="M12 1.5L23 20.5H1Z" fill="#ffd43b" stroke="#1f2d3d" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.2 6.5l-4 6.2h3l-1.4 5 4.4-6.6h-3z" fill="#1f2d3d"/></svg>`;
  const RE_PROT = /^(sectionneur|disjoncteur|disj_moteur|differentiel|fusible)$/, RE_HABITAT = /^(luminaire|prise|baes|irve)$/;
  const RE_INDUS = /^(automate|variateur|demarreur|arret_urgence|moteur|moteur6|moteur2v|thermique|disj_moteur|module|regulateur|chariot|cuve|tapis|tri|barriere|montecharge|station|four|chaudiere|surpresseur|silo|injection|spbe|rm4|salle|transfo3|commutateur|inter_sect)$/;
  // un tableau électrique (l'habitat) ou une armoire de commande (l'industrie)
  const tableau = () => S.schema.pieces.some((x) => RE_HABITAT.test(x.type)) && !S.schema.pieces.some((x) => RE_INDUS.test(x.type));
  const couleurBouton = (x) => {   // vert marche, rouge arrêt, bleu réarmement (NF EN 60204-1) ; le nom écrit sur l'étiquette compte
    const n = net(M.parametres(x).nom).toLowerCase();
    if (x.type === "arret_urgence") return "au";
    if (x.type === "selecteur" || x.type === "interrupteur") return "sel";
    if (x.type === "commutateur") return "com";   // la manette à positions (MANU / 0 / AUTO)
    if (/r[ée]arm|acquit|reset/.test(n)) return "bleu";
    if (/arr[eê]t|stop|extinct/.test(n)) return "rouge";
    if (/marche|d[ée]part|dcy|start/.test(n)) return "vert";
    return x.type === "bp_nf" ? "rouge" : "vert";
  };
  function armoire() {
    const vus = new Set(), tri = (a, b) => a.ref.localeCompare(b.ref, "fr", { numeric: true }), hab = tableau();
    const ceux = (f, n) => { const L = []; for (const x of S.schema.pieces) if (x.ref && f(x) && !vus.has(x.ref)) { vus.add(x.ref); L.push(x); } return L.sort(tri).slice(0, n); };
    const type = (re) => (x) => re.test(x.type);
    const LA = hab ? ceux(type(/^luminaire$/), 8) : [], MUR = hab ? ceux((x) => RE_BOUTON.test(x.type), 10) : [], IR = hab ? ceux(type(/^irve$/), 3) : [];
    const AF = ceux(type(/^(afficheur|regulateur)$/), 4), V = ceux(type(/^voyant$/), 16), HA = ceux(type(/^avertisseur$/), 2);
    const B = ceux((x) => RE_BOUTON.test(x.type), 16), POT = ceux(type(/^potentiometre$/), 3);
    const Q = ceux(type(RE_PROT), 16), SECT = Q.find((x) => x.type === "sectionneur"), T = ceux(type(/^(transfo|transfo3)$/), 2), CPI = ceux(type(/^cpi$/), 1), G = ceux(type(/^alim24$/), 2);
    const v24 = !G.length && S.schema.pieces.some((x) => x.type === "alim" && /^\+24/.test(String(M.parametres(x).pot || "")));   // un +24 V sans alimentation dessinée : on la montre quand même
    const K = ceux(type(/^bobine$/), 8), F = ceux(type(/^thermique$/), 8), KA = ceux(type(/^(relais|tempo_travail|tempo_repos|telerupteur|ssr|module|rm4)$/), 10);
    const A = ceux(type(/^automate$/), 2), U = ceux(type(/^(variateur|demarreur)$/), 3), TT = ceux(type(/^teletrans$/), 1);
    let bornier = [];
    if (!hab) try { if (window.SchemasFolio) bornier = window.SchemasFolio.analyser(S.schema).bornier || []; } catch (x) { bornier = []; }
    if (![LA, MUR, IR, AF, V, HA, B, POT, Q, T, CPI, G, K, F, KA, A, U, TT].some((L) => L.length)) return "";
    // la porte
    const voyant = (x) => `<span class="ar-e"><i class="ar-voy" data-voy="${esc(x.ref)}" style="--v:${SY.COUL_VOYANT[M.parametres(x).couleur] || SY.COUL_VOYANT.vert}"></i>${plaque(x.ref)}</span>`;
    const sirene = (x) => `<span class="ar-e"><i class="ar-sir" data-voy="${esc(x.ref)}" title="${esc(x.ref)} : avertisseur sonore"></i>${plaque(x.ref)}</span>`;
    const manoeuvre = (x, cls, dedans) => { const r = esc(x.ref), t = x.type, tenu = /^bp_/.test(t);
      return `<button type="button" class="${cls}" ${tenu ? `data-tenir="${r}"` : `data-ma="basculer" data-ref="${r}" aria-pressed="false"`} data-etat="${r}" aria-label="${r} : ${NOM_BOUTON[t]}" title="${r} : ${NOM_BOUTON[t]}${tenu ? " (appuie et garde le doigt dessus)" : ""}">${dedans}</button>`; };
    const bouton = (x) => { const c = couleurBouton(x), s = c === "vert" ? "I" : c === "rouge" ? "O" : c === "bleu" ? "R" : "";
      if (c === "com") return `<span class="ar-e">${manoeuvre(x, "ar-bp com", "<i></i>").replace('title="', `data-com="${esc(x.ref)}" title="${esc(M.positions(x).join(" / "))} · `)}<output class="ar-pos" data-pos="${esc(x.ref)}">${esc(M.parametres(x).depart)}</output>${plaque(x.ref)}</span>`;
      return `<span class="ar-e">${manoeuvre(x, "ar-bp " + c, `<i>${s ? `<b>${s}</b>` : ""}</i>`)}${plaque(x.ref)}</span>`; };
    const pot = (x) => `<span class="ar-e"><button type="button" class="ar-pot" data-ma="pot" data-ref="${esc(x.ref)}" data-pot="${esc(x.ref)}" aria-label="${esc(x.ref)} : potentiomètre" title="${esc(x.ref)} : potentiomètre (chaque clic le tourne d'un quart)"><u></u></button>${plaque(x.ref)}</span>`;
    const ecran = (x) => `<span class="ar-e"><span class="ar-ecran" data-ecran="${esc(x.ref)}" title="${esc(x.ref)} : ${x.type === "regulateur" ? "régulateur de température" : "afficheur"}"><output>- - -</output><small>${x.type === "regulateur" ? "régulateur" : "afficheur"}</small></span>${plaque(x.ref)}</span>`;
    const poignee = SECT ? `<span class="ar-e ar-poig"><button type="button" class="ar-poignee" data-ma="poignee" data-ref="${esc(SECT.ref)}" data-poignee="${esc(SECT.ref)}" aria-pressed="false" aria-label="${esc(SECT.ref)} : poignée du sectionneur" title="${esc(SECT.ref)} : la poignée du sectionneur (0 : ouvert, I : fermé)"><span class="o">0</span><span class="i">I</span><i></i></button><span class="ar-pl fixe">${esc(SECT.ref)}</span></span>` : "";
    const facade = (AF.length ? `<div class="ar-rang">${AF.map(ecran).join("")}</div>` : "") + (V.length || HA.length ? `<div class="ar-rang">${V.map(voyant).join("")}${HA.map(sirene).join("")}</div>` : "")
      + (B.length || POT.length ? `<div class="ar-rang">${B.map(bouton).join("")}${POT.map(pot).join("")}</div>` : "");
    // l'intérieur
    const rf = (x) => `<small class="ar-ref">${esc(x.ref)}</small>`;
    const protection = (x) => {
      const r = esc(x.ref), t = x.type, p = M.parametres(x);
      if (t === "fusible") return `<span class="ar-e"><button type="button" class="ar-mod fus" data-ma="fusible" data-ref="${r}" data-mod="${r}" aria-label="${r} : fusible" title="${r} : fusible ${esc(p.cal)} A (fondu : clique pour le remplacer)"><i></i></button>${rf(x)}</span>`;
      if (t === "sectionneur") return `<span class="ar-e"><button type="button" class="ar-mod sect" data-ma="fusible" data-ref="${r}" data-mod="${r}" aria-label="${r} : sectionneur porte-fusibles" title="${r} : sectionneur porte-fusibles ${esc(p.cal)} A (clique : l'ouvrir ou le fermer ; un fusible fondu : le remplacer)"><i></i><i></i><i></i></button>${rf(x)}</span>`;
      const n = t === "disj_moteur" ? 3 : Math.max(1, Math.min(4, Number(p.poles) || 2)), cl = t === "disj_moteur" ? "gv" : t === "differentiel" ? "diff" : "disj";
      const quoi = t === "disj_moteur" ? `disjoncteur moteur ${esc(p.cal)} A` : t === "differentiel" ? `interrupteur différentiel ${esc(p.idn)} mA` : `disjoncteur ${esc(p.cal)} A`;
      return `<span class="ar-e"><span class="ar-mod ${cl}" style="--n:${n}" data-mod="${r}"><button type="button" class="ar-lev" data-ma="levier" data-ref="${r}" aria-label="${r} : ${quoi}" title="${r} : ${quoi} (clique sur le levier : ouvrir, fermer, réarmer)"><i></i></button>`
        + `${t === "differentiel" ? `<button type="button" class="ar-test" data-ma="tester" data-ref="${r}" title="${r} : le bouton test (il fait passer une petite fuite : le différentiel doit déclencher)">T</button>` : ""}</span>${rf(x)}</span>`;
    };
    const transfo = (x) => x.type === "transfo3"   // le transformateur triphasé de séparation : l'îlot IT
      ? `<span class="ar-e"><span class="ar-mod tr" title="${esc(x.ref)} : transformateur triphasé de séparation 400 V / 400 V, ${esc(M.parametres(x).kva)} kVA (son secondaire est l'îlot IT)"><b>400/400 V IT</b><i></i></span>${rf(x)}</span>`
      : `<span class="ar-e"><span class="ar-mod tr" data-mod="${esc(x.ref)}" title="${esc(x.ref)} : transformateur ${esc(M.parametres(x).prim)} V / ${esc(M.parametres(x).sec)} V"><b>${esc(M.parametres(x).prim)}/${esc(M.parametres(x).sec)} V</b><i></i></span>${rf(x)}</span>`;
    const psu = v24 ? `<span class="ar-e"><span class="ar-mod psu on" title="L'alimentation 24 V continu : elle donne le +24 V et le 0 V du schéma"><b>24 V</b><i></i></span><small class="ar-ref">+24 V</small></span>` : "";
    const alim24 = (x) => `<span class="ar-e"><span class="ar-mod psu" data-mod="${esc(x.ref)}" title="${esc(x.ref)} : alimentation 24 V continu (230 V ~ → 24 V =)"><b>24 V</b><i></i></span>${rf(x)}</span>`;
    const cpi = (x) => `<span class="ar-e"><span class="ar-mod cpi" data-mod="${esc(x.ref)}" title="${esc(x.ref)} : contrôleur permanent d'isolement"><b>CPI</b><i></i></span>${rf(x)}</span>`;
    const km = (x) => `<span class="ar-e"><span class="ar-km" data-km="${esc(x.ref)}" title="${esc(x.ref)} : contacteur"><i></i></span>${plaque(x.ref)}</span>`;
    const thermique = (x) => `<span class="ar-e"><button type="button" class="ar-mod th" data-ma="thermique" data-ref="${esc(x.ref)}" data-mod="${esc(x.ref)}" aria-label="${esc(x.ref)} : relais thermique" title="${esc(x.ref)} : relais thermique ${esc(M.parametres(x).cal)} A (clique : test, il déclenche ; déclenché : clique pour le réarmer)"><i></i><u></u></button>${rf(x)}</span>`;
    const SORTE_REL = { relais: ["ka", "relais"], tempo_travail: ["kt", "relais temporisé (travail)"], tempo_repos: ["kt", "relais temporisé (repos)"], telerupteur: ["tl", "télérupteur"], ssr: ["ssr", "relais statique"], module: ["sec", "module de sécurité"], rm4: ["niv", "relais de contrôle de niveau (électrodes)"] };
    const relais = (x) => { const [c, nom] = SORTE_REL[x.type];
      return `<span class="ar-e"><span class="ar-mod ${c}" data-rel="${esc(x.ref)}" title="${esc(x.ref)} : ${nom}">${c === "kt" ? "<u></u>" : ""}<i></i>${c === "sec" || c === "niv" ? '<i class="k"></i>' : ""}</span>${plaque(x.ref)}</span>`; };
    const api = (x) => { const noms = SA ? SA.validerProg(x.prog).noms || {} : {};
      const md = x.p && x.p.modele, ne = md === "zelio" ? 12 : md === "tsx" ? 16 : 8, ns = md === "tsx" ? 12 : 8;   // le module logique (Zelio) : 12 entrées ; le TSX 37 : 16 entrées, 12 sorties
      const leds = (t, a) => { let h = ""; for (let k = 0; k < (t === "i" ? ne : ns); k++) { const n = noms[a + k]; h += `<i class="ar-led ${t}" data-${t}="${k}" title="${a}${k}${n ? " : " + esc(n) : ""}"><u>${k}</u>${n ? `<small>${esc(String(n).slice(0, 5))}</small>` : ""}</i>`; } return h; };
      return `<div class="ar-api" data-api="${esc(x.ref)}"><div class="ar-api-t">${plaque(x.ref)}<span>${md === "zelio" ? "module logique" : md === "tsx" ? "automate TSX 37" : "automate"}</span><i class="ar-run"></i><em>RUN</em></div><div class="ar-es"><span>entrées</span>${leds("i", "%I0.")}</div><div class="ar-es"><span>sorties</span>${leds("q", "%Q0.")}</div></div>`; };
    const vari = (x) => `<span class="ar-e"><span class="ar-var" data-var="${esc(x.ref)}" title="${esc(x.ref)} : ${x.type === "demarreur" ? "démarreur progressif" : "variateur de vitesse"}"><output>- - -</output><i></i></span>${plaque(x.ref)}</span>`;
    const tt = (x) => `<span class="ar-e"><span class="ar-mod tt" data-rel="${esc(x.ref)}" title="${esc(x.ref)} : transmetteur d'alarmes"><b>GSM</b><i></i></span>${plaque(x.ref)}</span>`;
    const rail = (h) => (h ? `<div class="ar-rail">${h}</div>` : "");
    const dedans = rail(Q.map(protection).join("") + T.map(transfo).join("") + G.map(alim24).join("") + psu + CPI.map(cpi).join(""))
      + rail(K.map(km).join("") + F.map(thermique).join("") + KA.map(relais).join("")) + A.map(api).join("") + rail(U.map(vari).join("") + TT.map(tt).join(""))
      + (bornier.length ? `<div class="ar-bornier" title="Le bornier X1 : les fils qui partent vers le terrain (moteurs, capteurs…)"><b>X1</b>${bornier.slice(0, 30).map((r) => `<i title="X1:${r.borne} · fil ${esc(r.fil)} : ${esc(r.armoire)} → ${esc(r.terrain)}">${r.borne}</i>`).join("")}${bornier.length > 30 ? "<i>…</i>" : ""}</div>` : "");
    const pieces = LA.length || MUR.length || IR.length ? `<div class="ar-pieces"><span class="ar-pieces-t">Dans les pièces</span><div class="ar-rang">${MUR.map((x) => `<span class="ar-e">${manoeuvre(x, "ar-mur " + (/^bp_/.test(x.type) ? "bp" : "inter"), "<i></i>")}${plaque(x.ref)}</span>`).join("")}`
      + `${LA.map((x) => `<span class="ar-e"><i class="ar-lampe" data-voy="${esc(x.ref)}" title="${esc(x.ref)} : lampe"></i>${rf(x)}</span>`).join("")}`
      + `${IR.map((x) => `<span class="ar-e"><button type="button" class="ar-irve" data-ma="basculer" data-ref="${esc(x.ref)}" data-irve="${esc(x.ref)}" aria-pressed="false" aria-label="${esc(x.ref)} : borne de recharge" title="${esc(x.ref)} : borne de recharge (clique : brancher ou débrancher la voiture)"><i></i><u></u></button>${rf(x)}</span>`).join("")}</div></div>` : "";
    const aide = hab ? `<b>Le tableau.</b> Les disjoncteurs se manœuvrent par leur levier${MUR.length || IR.length ? ` ; dessous, ${MUR.length ? "les interrupteurs des pièces" : "la borne de recharge"} se ${MUR.length + IR.length > 1 ? "cliquent" : "clique"}` : ""}.`
      : "<b>L'armoire.</b> Les boutons de la porte, la poignée et les appareils des rails se cliquent ; clique sur une étiquette pour écrire le nom de l'élément.";
    return `<div class="ma-armoire${hab ? " tab" : ""}" id="ma-armoire" role="group" aria-label="${hab ? "Le tableau électrique" : "L'armoire électrique"}"><p class="ar-aide">${aide}</p><div class="ar-caisson"><i class="ar-ch a"></i><i class="ar-ch b"></i>`
      + `<div class="ar-entete">${DANGER}<span class="ar-marque">${hab ? "Tableau électrique" : "Armoire de commande"}</span><i class="ar-serrure"></i></div>`
      + (facade || poignee ? `<div class="ar-porte">${facade ? `<div class="ar-facade">${facade}</div>` : ""}${poignee}</div>` : "") + (dedans ? `<div class="ar-vitre"><div class="ar-goul"></div><div class="ar-plat">${dedans}</div><div class="ar-goul"></div></div>` : "")
      + `</div><div class="ar-socle"></div>${pieces}</div>`;
  }
  // l'armoire seule (pas de machine) : une ligne d'état, comme pour une machine
  function etatArmoire(E) {
    const A = E.appareils || {}, L = S.schema.pieces.filter((x) => x.ref && A[x.ref]), vus = new Set(), une = (L2) => L2.filter((x) => !vus.has(x.ref) && vus.add(x.ref));
    const dec = une(L.filter((x) => { const a = A[x.ref]; return (RE_PROT.test(x.type) || x.type === "thermique") && (a.declenche || a.fondu || (a.fondus || []).some(Boolean)); }));
    if (dec.length) { const a = A[dec[0].ref], f = a.fondu || (a.fondus || []).some(Boolean);
      return { txt: `${dec[0].ref} ${f ? "a fondu" : "a déclenché"}${dec.length > 1 ? ` (et ${dec.length - 1} autre${dec.length > 2 ? "s" : ""})` : ""} : trouve pourquoi, puis ${f ? "remplace-le" : "réarme-le"}.`, ko: true }; }
    const sect = L.find((x) => x.type === "sectionneur" && !A[x.ref].ferme);
    if (sect) return { txt: `Hors tension : le sectionneur ${sect.ref} est ouvert (poignée sur 0).`, ko: false };
    const ouv = L.filter((x) => /^(disjoncteur|disj_moteur|differentiel)$/.test(x.type) && !A[x.ref].ferme).map((x) => x.ref);
    if (ouv.length) return { txt: `${ouv.length > 1 ? `${ouv.slice(0, -1).join(", ")} et ${ouv[ouv.length - 1]} sont ouverts : leurs départs` : `${ouv[0]} est ouvert : son départ`} ne ${ouv.length > 1 ? "sont" : "est"} plus alimenté${ouv.length > 1 ? "s" : ""}.`, ko: false };
    const vari = L.filter((x) => /^(variateur|demarreur)$/.test(x.type)), def = vari.find((x) => A[x.ref].defaut);
    if (def) return { txt: `${def.ref} est en défaut : regarde son afficheur, puis remets à zéro.`, ko: true };
    const on = une(L.filter((x) => { const a = A[x.ref]; return x.type === "bobine" || /^(relais|tempo_travail|tempo_repos|ssr)$/.test(x.type) ? !!a.alim : x.type === "telerupteur" ? !!a.bascule : false; })).map((x) => x.ref);
    const tourne = vari.filter((x) => A[x.ref].alim && Math.abs(Number(A[x.ref].fs) || 0) > 0.05).map((x) => `${x.ref} à ${nf1(Math.abs(Number(A[x.ref].fs)))} Hz`);
    if (on.length || tourne.length) return { txt: [on.length ? `Enclenché : ${on.slice(0, 6).join(", ")}${on.length > 6 ? "…" : ""}` : "", tourne.join(", ")].filter(Boolean).join(" ; ") + ".", ko: false };
    if (!tableau()) return { txt: L.some((x) => x.type === "bobine" || /^(relais|tempo_travail|tempo_repos|telerupteur|ssr)$/.test(x.type)) ? "Au repos : aucun contacteur n'est enclenché." : "Au repos.", ko: false };
    return { txt: S.schema.pieces.some((x) => RE_BOUTON.test(x.type)) ? "Le tableau est prêt : clique sur les interrupteurs des pièces." : "Tout est fermé : le tableau alimente l'installation.", ko: false };
  }
  // la bulle de l'éditeur au lancement (l'armoire ou le tableau seuls) : courte, elle dit ce qu'on peut toucher
  function aide(refApi) {
    if (!S || S.L.length) return "";
    const P = S.schema.pieces, mur = P.some((x) => RE_BOUTON.test(x.type)), ir = P.some((x) => x.type === "irve");
    if (tableau()) return mur ? "Clique sur les interrupteurs des pièces, sous le tableau, ou sur ceux du schéma." : ir ? "Clique sur la borne pour brancher la voiture, ou sur le levier d'un disjoncteur du tableau." : "Clique sur le levier d'un disjoncteur du tableau pour l'ouvrir ou le fermer.";
    if (refApi) return `Clique sur les boutons de l'armoire ou du schéma ; sur <b>${esc(refApi)}</b> pour voir son programme en direct.`;
    return P.some((x) => RE_BOUTON.test(x.type)) ? "Clique sur les boutons de l'armoire (sa poignée, ses disjoncteurs…) ou sur ceux du schéma." : "Clique sur la poignée ou sur le levier des disjoncteurs de l'armoire, ou sur le schéma.";
  }
  // écrire un nom sur une étiquette : Entrée (ou un clic ailleurs) le garde, Échap l'annule
  function editer(pl) {
    if (!S || pl.querySelector("input")) return;
    const ref = pl.getAttribute("data-nom"), anc = nomDe(ref);
    pl.classList.add("edite"); pl.innerHTML = `<input type="text" maxlength="16" value="${esc(anc)}" placeholder="${esc(ref)}" aria-label="Nom de ${esc(ref)}" spellcheck="false" autocomplete="off" enterkeyhint="done">`;
    const i = pl.querySelector("input"); let fini = false;
    const finir = (garder) => { if (fini || !S) return; fini = true; if (garder && i.value !== anc && S.api.nommer) S.api.nommer(ref, i.value); monter(); maj(S.E); mesurer(); };
    i.addEventListener("keydown", (ev) => { ev.stopPropagation(); if (ev.key === "Enter") { ev.preventDefault(); finir(true); } else if (ev.key === "Escape") { ev.preventDefault(); finir(false); } });
    for (const n of ["keyup", "keypress", "pointerdown", "click"]) i.addEventListener(n, (ev) => ev.stopPropagation());
    i.addEventListener("blur", () => finir(true));
    i.focus(); i.select();
  }
  const nf1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
  function majArmoire(E) {
    const A = E.appareils || {}, z = S.el.querySelector("#ma-armoire"); if (!z) return;
    const de = (el, k) => A[el.dataset[k]] || {};
    for (const el of z.querySelectorAll("[data-etat]")) { const a = de(el, "etat"), on = !!(a.appuye || a.maintenu || a.actionne); el.classList.toggle("on", on); if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", String(on)); }
    for (const el of z.querySelectorAll("[data-voy]")) el.classList.toggle("on", !!de(el, "voy").alim);
    for (const el of z.querySelectorAll("[data-pos]")) {   // un commutateur : sa position écrite, la manette tournée
      const a = de(el, "pos"), pc = S.schema.pieces.find((x) => x.ref === el.dataset.pos && x.type === "commutateur"); if (!pc || a.position == null) continue;
      const L = M.positions(pc), k = Math.max(0, L.indexOf(a.position)), b = el.parentNode.querySelector("[data-com]");
      if (el.textContent !== a.position) el.textContent = a.position;
      if (b) { b.style.setProperty("--rot", (L.length > 1 ? -45 + (90 * k) / (L.length - 1) : 0) + "deg"); b.setAttribute("aria-label", `${pc.ref} : commutateur sur ${a.position} (chaque clic : la position suivante)`); }
    }
    for (const el of z.querySelectorAll("[data-km]")) { const a = de(el, "km"); el.classList.toggle("on", !!a.alim || !!a.soude); el.classList.toggle("ko", !!a.soude || !!a.grille); }
    for (const el of z.querySelectorAll("[data-rel]")) {
      const a = de(el, "rel"), s = a.sorte;
      el.classList.toggle("on", s === "telerupteur" ? !!a.bascule : !!a.alim);
      el.classList.toggle("arme", (s === "module" && !!a.sorties) || (s === "rm4" && !!a.actionne));
      el.classList.toggle("alarme", s === "teletrans" && (a.entrees || []).some(Boolean));
      el.classList.toggle("ko", !!a.grille || !!a.discord || !!a.ko);
    }
    for (const el of z.querySelectorAll("[data-irve]")) { const a = de(el, "irve"); el.classList.toggle("on", !!a.charge); el.classList.toggle("branche", !!a.branche); el.setAttribute("aria-pressed", String(!!a.branche)); }
    for (const el of z.querySelectorAll("[data-poignee]")) { const a = de(el, "poignee"); el.classList.toggle("on", !!a.ferme); el.setAttribute("aria-pressed", String(!!a.ferme)); }
    for (const el of z.querySelectorAll("[data-mod]")) {
      const a = de(el, "mod"), s = a.sorte, fondus = a.fondus || [];
      el.classList.toggle("on", s === "fusible" ? !a.fondu : s === "thermique" ? !a.declenche : s === "transfo" || s === "alim24" ? !!a.alim : s === "cpi" ? !a.alarme : !!a.ferme);
      el.classList.toggle("dec", !!a.declenche || !!a.fondu || fondus.some(Boolean) || !!a.alarme);
      if (s === "sectionneur") el.querySelectorAll("i").forEach((f, k) => f.classList.toggle("ko", !!fondus[k]));
      if (s === "fusible") el.disabled = !a.fondu;
    }
    for (const el of z.querySelectorAll("[data-pot]")) el.style.setProperty("--pos", Math.round(Math.max(0, Math.min(1, Number(de(el, "pot").pos) || 0)) * 100));
    for (const el of z.querySelectorAll("[data-ecran]")) {
      const a = de(el, "ecran"), o = el.querySelector("output"), pc = S.schema.pieces.find((x) => x.ref === el.dataset.ecran), p = pc ? M.parametres(pc) : {};
      const v = a.sorte === "regulateur" ? a.pv : a.val, u = a.sorte === "regulateur" ? " °C" : p.unite ? " " + p.unite : "";
      const t = !a.alim ? "- - -" : a.err ? "Err" : v == null || !Number.isFinite(Number(v)) ? "- - -" : nf1(Number(v)) + u;
      if (o.textContent !== t) o.textContent = t; el.classList.toggle("eteint", !a.alim);
    }
    for (const el of z.querySelectorAll("[data-api]")) {
      const a = de(el, "api"), I = a.entrees || [], Q = a.sorties || [];
      el.classList.toggle("run", !!(a.alim && a.run)); el.classList.toggle("eteint", !a.alim);
      el.querySelectorAll("[data-i]").forEach((l, k) => l.classList.toggle("on", !!I[k])); el.querySelectorAll("[data-q]").forEach((l, k) => l.classList.toggle("on", !!Q[k]));
    }
    for (const el of z.querySelectorAll("[data-var]")) {
      const a = de(el, "var"), f = Math.abs(a.fs != null ? a.fs : a.f || 0), o = el.querySelector("output");
      const t = !a.alim ? "- - -" : a.defaut ? "déf." : a.sorte === "demarreur" ? (a.fini ? "en ligne" : f > 0.05 ? Math.round(Math.min(1, f / 50) * 100) + " %" : "prêt") : nf1(f) + " Hz";
      if (o.textContent !== t) o.textContent = t; el.classList.toggle("on", !!a.alim && f > 0.05); el.classList.toggle("eteint", !a.alim);
    }
  }

  function monter() {
    if (!S.L.length) {   // pas de machine : l'armoire seule
      S.el.innerHTML = `<div class="ma-tete"><b class="ma-titre">${tableau() ? "Le tableau électrique" : "L'armoire électrique"}</b><span class="ma-etat" id="ma-etat" role="status"></span><span class="ma-act"><button type="button" class="ma-plier" data-ma="plier" aria-expanded="${!replie}" title="Réduire ou agrandir l'armoire"><span>${replie ? "Agrandir" : "Réduire"}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button></span></div>`
        + `<div class="ma-corps" id="ma-corps"${replie ? " hidden" : ""}>${armoire()}</div>`;
      S.svg = null; S.el.classList.toggle("replie", replie); S.el.classList.add("seule"); document.body.classList.toggle("ma-replie", replie);
      return;
    }
    const pc = S.L[S.i], ba = pc.type === "barriere", act = ACTIONS[pc.type], sc = SCENES[pc.type];
    const onglets = S.L.length > 1 ? `<span class="ma-onglets" role="tablist" aria-label="Les machines du schéma">${S.L.map((x, k) => `<button type="button" role="tab" aria-selected="${k === S.i}" data-ma="onglet" data-k="${k}">${esc(x.ref)}</button>`).join("")}</span>` : "";
    S.el.innerHTML = `<div class="ma-tete"><b class="ma-titre">${S.L.length > 1 ? "" : `<span class="ma-rep">${esc(pc.ref)} · </span>`}${NOMS[pc.type]}</b>${onglets}<span class="ma-etat" id="ma-etat" role="status"></span>`
      + `<span class="ma-act">${act ? `<button type="button" class="btn ma-agir" data-ma="agir" data-quoi="${act[0]}">${act[1]}</button>` : ""}`
      + `<button type="button" class="ma-plier" data-ma="plier" aria-expanded="${!replie}" title="Réduire ou agrandir la vue de la machine"><span>${replie ? "Agrandir" : "Réduire"}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button></span></div>`
      + `<div class="ma-corps" id="ma-corps"${replie ? " hidden" : ""}><div class="ma-scene"><svg id="ma-svg" class="ma-svg" role="img" aria-label="${NOMS[pc.type]}, pendant la simulation" preserveAspectRatio="xMidYMid meet">${ba ? sceneBarriere(pc) : sc.dessin(pc)}</svg></div>${armoire()}</div>`;
    S.svg = S.el.querySelector("#ma-svg"); S.k = 0; S.t = 0; S.eauY = null;
    S.el.classList.toggle("replie", replie); S.el.classList.toggle("barriere", ba); document.body.classList.toggle("ma-replie", replie);
    if (ba) cadrerBarriere(); else S.svg.setAttribute("viewBox", sc.cadre.join(" "));
  }

  function maj(E) {
    if (!S || !E) return;
    S.E = E;
    if (!S.L.length) {
      const et = $("ma-etat"), dit = etatArmoire(E);
      if (et) { if (et.textContent !== dit.txt) et.textContent = dit.txt; et.classList.toggle("ko", !!dit.ko); }
      if (!replie) majArmoire(E);
      return;
    }
    const pc = S.L[S.i], e = (E.pieces || {})[pc.id] || {}, c = carte(pc.ref), et = $("ma-etat");
    const dit = pc.type === "barriere" ? majBarriere(pc, e, E) : SCENES[pc.type].maj(S.svg, pc, e);
    if (et) { if (et.textContent !== dit.txt) et.textContent = dit.txt; et.classList.toggle("ko", !!dit.ko); }
    const ag = S.el.querySelector('[data-ma="agir"]');
    if (ag) { const b = c && c.querySelector(`button[data-e="${ag.dataset.quoi}"]`); if (b) { if (pc.type !== "barriere" && ag.textContent !== b.textContent) ag.textContent = b.textContent; ag.disabled = b.disabled; } }
    if (!replie) majArmoire(E);
  }

  /* à droite de la feuille si le schéma y reste au moins aussi grand qu'avec la machine en bas (on compare les deux cadrages),
     sinon en bas ; et toujours en bas quand la vue est réduite */
  function disposer() {
    const vue = $("sc-vue"); if (!S || !vue) return false;
    const W = vue.clientWidth, H = vue.clientHeight, w = S.L.length ? Math.round(Math.min(600, Math.max(420, W * 0.34))) : Math.round(Math.min(460, Math.max(340, W * 0.3)));   // un tiers de la feuille (l'armoire seule : un peu moins)
    const b = M.bornesDe(S.schema), ls = (b[2] - b[0]) * 10 + 110, hs = (b[3] - b[1]) * 10 + 80;
    const zc = Math.min((W - w - 20) / ls, (H - 36) / hs), zb = Math.min(W / ls, (H - 310) / (hs * 0.85));
    const cote = !replie && window.innerWidth > 980 && W >= 860 && (!S.L.length || zc >= 0.85 * zb);   // l'armoire seule, étroite et haute : toujours à côté
    const change = S.el.classList.contains("cote") !== cote || (cote && S.w !== w);
    S.w = cote ? w : 0; vue.style.setProperty("--ma-w", S.w + "px");
    S.el.classList.toggle("cote", cote); document.body.classList.toggle("ma-cote", cote);
    S.el.classList.toggle("large", !cote && S.el.clientWidth >= 640);   // en bas, sur une tablette : la machine et l'armoire côte à côte
    return change;
  }
  function mesurer() {
    if (!S) return;
    const vue = $("sc-vue"); if (vue) vue.style.setProperty("--ma-h", S.el.offsetHeight + "px");
    if (S.L.length && S.L[S.i].type === "barriere" && S.svg) cadrerBarriere();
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
      const pl = ev.target.closest("[data-nom]"); if (pl && S) { editer(pl); return; }
      const b = ev.target.closest("[data-ma]"); if (!b || !S) return;
      const q = b.dataset.ma, pc = S.L[S.i] || null;
      if (q === "plier") { replie = !replie; disposer(); monter(); maj(S.E); mesurer(); S.api.ajuster(); const p = S.el.querySelector('[data-ma="plier"]'); if (p) p.focus(); }
      else if (q === "onglet") { S.i = Math.max(0, Math.min(S.L.length - 1, +b.dataset.k || 0)); monter(); maj(S.E); mesurer(); }
      else if (q === "basculer") S.api.action(b.dataset.ref, "basculer");
      else if (q === "poignee") { const a = (S.E.appareils || {})[b.dataset.ref] || {}; S.api.action(b.dataset.ref, a.ferme ? "ouvrir" : "fermer"); }
      else if (q === "levier") { const a = (S.E.appareils || {})[b.dataset.ref] || {}; S.api.action(b.dataset.ref, a.declenche ? "rearmer" : a.ferme ? "ouvrir" : "fermer"); }
      else if (q === "tester") S.api.action(b.dataset.ref, "tester");
      else if (q === "thermique") { const a = (S.E.appareils || {})[b.dataset.ref] || {}; S.api.action(b.dataset.ref, a.declenche ? "rearmer" : "surcharge"); }
      else if (q === "fusible") {   // un fusible fondu : on le remplace ; le sectionneur porte-fusibles garde la position de sa poignée
        const r = b.dataset.ref, a = (S.E.appareils || {})[r] || {};
        if (a.sorte === "fusible") { if (a.fondu) S.api.action(r, "rearmer"); }
        else if ((a.fondus || []).some(Boolean)) { const ouvert = !a.ferme; S.api.action(r, "rearmer"); if (ouvert) S.api.action(r, "ouvrir"); }
        else S.api.action(r, "basculer");
      }
      else if (q === "pot") { const a = (S.E.appareils || {})[b.dataset.ref] || {}, x = Number(a.pos) || 0; S.api.action(b.dataset.ref, "regler", x >= 0.999 ? 0 : Math.min(1, Math.round(x * 4 + 1) / 4)); }
      else if (q === "agir" && pc) { const c = carte(pc.ref), bb = c && c.querySelector(`button[data-e="${b.dataset.quoi}"]`); if (bb) bb.click(); else S.api.action(pc.ref, b.dataset.quoi); }
    });
    // un bouton poussoir (ou le badge) reste appuyé tant qu'on appuie dessus
    el.addEventListener("pointerdown", (ev) => { const b = ev.target.closest("[data-tenir]"); if (!b) return; ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ } tenir(b.getAttribute("data-tenir")); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, (ev) => { const b = ev.target.closest("[data-tenir]"); if (b) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("keydown", (ev) => { const pl = ev.target.closest("[data-nom]"); if (pl && ev.target === pl && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); editer(pl); return; }
      const b = ev.target.closest("[data-tenir]"); if (b && (ev.key === " " || ev.key === "Enter") && !ev.repeat) { ev.preventDefault(); tenir(b.getAttribute("data-tenir")); } });
    el.addEventListener("keyup", (ev) => { const b = ev.target.closest("[data-tenir]"); if (b && (ev.key === " " || ev.key === "Enter")) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("focusout", (ev) => { const b = ev.target.closest && ev.target.closest("[data-tenir]"); if (b) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("contextmenu", (ev) => { if (ev.target.closest("[data-tenir]")) ev.preventDefault(); });
  }

  function demarrer(schema, E, api) {
    arreter();
    const vue = $("sc-vue"), L = ((schema && schema.pieces) || []).filter((pc) => RE_PO.test(pc.type) && pc.ref);
    if (!vue || !M || !SY) return false;
    const el = document.createElement("section"); el.className = "sc-machine"; el.id = "sc-machine"; el.setAttribute("aria-label", L.length ? "La machine, en grand" : "L'armoire électrique");
    S = { schema, api, L, i: 0, el, E, sig: "", k: 0, t: 0, w: 0, tenus: new Map(), tard: {}, svg: null, cadre: false };
    if (!L.length && (api.seule === false || !armoire())) { S = null; return false; }   // rien à mettre dans une armoire (un schéma vide), ou la mise en service (sa fiche prend la place)
    vue.appendChild(el); document.body.classList.add("machine"); document.body.classList.toggle("ma-seule", !L.length);
    brancher(el); disposer(); monter(); maj(E); mesurer();
    if (window.ResizeObserver) { S.ro = new ResizeObserver(() => { if (!S) return; const change = disposer(); mesurer(); if (change) S.api.ajuster(); }); S.ro.observe(el); S.ro.observe(vue); }
    return L.length ? true : tableau() ? "tableau" : "armoire";   // l'armoire (ou le tableau) seule : l'éditeur le dit dans sa bulle
  }
  function arreter() {
    if (!S) return;
    if (S.ro) S.ro.disconnect();
    for (const k of Object.keys(S.tard)) clearTimeout(S.tard[k]);
    S.el.remove(); S = null;
    document.body.classList.remove("machine", "ma-replie", "ma-cote", "ma-seule");
    const vue = $("sc-vue"); if (vue) { vue.style.removeProperty("--ma-h"); vue.style.removeProperty("--ma-w"); }
  }

  window.SchemasMachine = { demarrer, maj, arreter, marges, aide, ouverte: () => !!S, _test: { bout, pt, sceneBarriere } };
})();
