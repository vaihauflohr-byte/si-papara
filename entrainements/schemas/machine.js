/* Atelier schémas — la machine en grand et son armoire (30 novembre 2026)
   Sur la feuille, une partie opérative (chariot, cuve, tapis, barrière, monte-charge, station) est un petit symbole parmi
   les fils : pendant la simulation on ne voyait pas ce qu'elle faisait. Ce fichier pose, à côté de la feuille, une grande vue
   qui vit en même temps que le schéma :
   - LA MACHINE, redessinée en couleur et en relief (perspective cavalière) : la barrière (voie, boucles, lisse qui se lève,
     voitures, borne du badge sur laquelle on clique, feux), le chariot sur ses rails, la cuve et la station de pompage (l'eau
     monte, les pompes tournent), le tapis et le tapis de tri (les caisses avancent et tombent dans les bacs), le monte-charge
     (la cabine, sa porte, ses capteurs) ; depuis le 2 décembre aussi le four, le surpresseur, la chaudière vapeur, l'injection
     de produit, le silo à drêche, la station de pompage du labo (SPBE-C) et la salle de spectacle (3SA), avec ce qu'on
     manœuvre à la main cliquable (porte, robinets, vannes, purge, bidon, remorque, le public de la salle). Les capteurs s'allument en vert, une phrase dit ce qui se passe ;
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
   api = { action(ref, quoi, valeur), animer(racine), ajuster(), nommer(ref, nom) }.
   Depuis le 27 décembre, la barrière, le monte-charge, le silo et les stations de pompage se montrent en vraie 3D (machine3d.js, chargé
   seulement quand il sert). Le dessin reste derrière : il dit l'état, il reçoit les clics, et il reprend la place d'un bouton
   (« Dessin »), ou tout seul si le navigateur n'a pas la 3D. « En grand » : la machine et son armoire prennent toute la feuille. */
(function () {
  "use strict";
  const M = window.SchemasModele, SY = window.SchemasSymboles, SA = window.SchemasAutomate;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const r1 = (v) => Math.round(v * 10) / 10;
  const c01 = (v) => Math.min(1, Math.max(0, Number(v) || 0));
  const net = (v) => String(v == null ? "" : v).trim();
  const RE_PO = /^(chariot|cuve|tapis|tri|barriere|montecharge|station|four|surpresseur|chaudiere|injection|silo|spbe|salle|harmotris)$/, RE_BOUTON = /^(bp_no|bp_nf|arret_urgence|selecteur|interrupteur|commutateur)$/;
  const NOMS = { chariot: "Le chariot", cuve: "La cuve", tapis: "Le tapis", tri: "Le tapis de tri", barriere: "La barrière", montecharge: "Le monte-charge", station: "La station de pompage", four: "Le four", surpresseur: "Le surpresseur", chaudiere: "La chaudière vapeur", injection: "L'injection de produit", silo: "Le silo à drêche", spbe: "La station de pompage du labo", salle: "Le Ciné 3S", harmotris: "Le banc Harmotris" };
  const ACTIONS = { barriere: ["voiture", "Une voiture arrive"], montecharge: ["porte", "Ouvrir la porte"], tri: ["coincer", "Bloquer la tige"],
    four: ["porte", "Ouvrir la porte"], chaudiere: ["purge", "Ouvrir la purge"], silo: ["remorque", "Une remorque arrive"], injection: ["bidon", "Bidon plein"], harmotris: ["porte", "Ouvrir la porte"] };
  const NOM_BOUTON = { bp_no: "bouton poussoir", bp_nf: "bouton poussoir (arrêt)", arret_urgence: "arrêt d'urgence", selecteur: "sélecteur", interrupteur: "interrupteur", commutateur: "commutateur (chaque clic : la position suivante)" };

  let S = null;              // la vue ouverte : { schema, api, L : les machines, i : celle qu'on montre, el, E, sig, k, t, tenus, tard }
  let replie = false;        // l'élève a réduit la vue : on s'en souvient d'une simulation à l'autre
  let autoPlie = false;      // réduite toute seule, le temps d'une mesure (petit écran)

  /* ---------- la vraie 3D ---------- */
  const EN3D = /^(barriere|montecharge|silo|spbe|station)$/, ICI = (document.currentScript && document.currentScript.src) || "";
  const SRC3D = ["../usine/image3d.js", "machine3d.js"].map((f) => { try { return new URL(f, ICI).href; } catch (e) { return ""; } });
  let veut3d = true, etat3d = SRC3D[0] ? "" : "non";   // "" : pas encore demandée ; "charge" ; "oui" ; "non" : pas possible ici
  try { veut3d = localStorage.getItem("schemas:vue3d") !== "0"; } catch (e) { /* stockage indisponible */ }
  if (SRC3D[0] && location.protocol !== "file:") (window.SIP_A_GARDER = window.SIP_A_GARDER || []).push(...SRC3D);   // gardés pour la fois où il n'y aura pas de réseau (assets/appli.js)
  function charger3d() {
    if (etat3d) return; etat3d = "charge";
    const script = (u) => new Promise((ok, ko) => { const s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    (window.SIP && window.SIP.G3 ? Promise.resolve() : script(SRC3D[0])).then(() => script(SRC3D[1])).then(() => { etat3d = window.SchemasMachine3D ? "oui" : "non"; }, () => { etat3d = "non"; }).then(() => { if (S && S.L.length && EN3D.test(S.L[S.i].type)) remonter(); });
  }
  function remonter() { monter(); maj(S.E); const c = disposer(); mesurer(); if (c || !S.el.classList.contains("cote")) S.api.ajuster(); }
  function fermer3d() { if (S && S.trois) { S.trois.fermer(); S.trois = null; } }
  function ouvrir3d(pc) {
    const touche = (sel) => { const b = S && S.svg && S.svg.querySelector(sel); if (b) b.dispatchEvent(new MouseEvent("click", { bubbles: true })); };
    S.trois = window.SchemasMachine3D.ouvrir($("m3-z"), { pc, P: M.parametres(pc), schema: S.schema, titre: NOMS[pc.type] + ", en 3D, pendant la simulation", ref: refsDe({ po: pc.type }, S.schema.pieces), clic: touche, tenir, lacher,
      tropLent() {   // un ordinateur trop lent : le dessin revient tout seul, le bouton « Voir en 3D » reste
        veut3d = false; if (S.grand) agrandir(false); remonter(); const z = S.el.querySelector(".m3-bas"); if (!z) return; const n = document.createElement("span"); n.className = "m3-note"; n.textContent = "La 3D est trop lente sur cet appareil : voici le dessin."; z.insertBefore(n, z.firstChild); setTimeout(() => n.remove(), 9000);
      } });
    if (!S.trois) { etat3d = "non"; monter(); }
  }
  // en grand : la machine et son armoire sur toute la feuille ; Échap ou le même bouton pour revenir au schéma
  function agrandir(v) { if (!S || !!S.grand === !!v) return; S.grand = !!v; if (!v) S.el.classList.remove("grand"); document.body.classList.toggle("ma-grand", !!v); if (v) { S.el.classList.add("grand", "cote"); S.el.classList.remove("large"); } remonter(); const b = S.el.querySelector('[data-ma="grand"]'); if (b) b.focus({ preventScroll: true }); }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S && S.grand && !document.querySelector("dialog[open]") && !(e.target.closest && e.target.closest("input"))) { e.preventDefault(); e.stopPropagation(); agrandir(false); } }, true);

  /* =====================================================================
     LA BARRIÈRE, en perspective cavalière
     x : le long de la voie (m, la lisse en 0, les voitures vont vers la droite) ; y : en travers (0 : le bord de la voie côté
     lecteur) ; z : vers le haut. Dans le moteur de simulation, 1 de voie = 10 m : une voiture fait 4 m.
     ===================================================================== */
  const U = 22, DX = 12, DY = 9.4, OX = 344, OY = 140, LARG = 730, HAUT = 205;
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
    // les deux boucles de détection (mêmes places que dans le moteur de simulation) : au labo, deux tapis sombres posés sur le sol,
    // bordés d'un ruban jaune et noir ; le tapis devient vert quand il détecte la voiture
    const boucle = (k, x0, x1, ref, nom, xl) => { const L = [[x0, 0.45], [x1, 0.45], [x1, 2.95], [x0, 2.95]], sa = ref ? "" : " sans";
      return poly(L, "ma-boucle" + sa, ` data-b="${k}"`) + poly(L, "ma-bord" + sa) + poly(L, "ma-bord2" + sa)
        + (ref ? `<g data-bl="${k}" class="ma-lib">${lib(pt(xl, -1.3, 0), ref, nom)}</g>` : ""); };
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
    // côté lecteur : la lisse d'abord (son pied est derrière le fût), puis le fût, l'armoire DECMA PARK du labo, crème : sur le devant
    // le bandeau de commande (sous tension, marche, arrêt, POM, Q1, ticket) et la porte vitrée où l'on voit le moteur et la manivelle
    // qui lève la lisse ; sur le côté le clavier et la clé ; dessus la balise orange et l'arrêt d'urgence ; puis le fin de course
    // « levée » et la borne du ticket
    h += `<path data-l="0" class="ma-l0"/><path data-l="1" class="ma-l1"/><path data-l="2" class="ma-l2"/>`;
    const x0 = -0.38, x1 = 0.38, y0 = -0.95, y1 = -0.36, zb = 0.12, z1 = 1.62, F = (x, z) => pt(x, y0, z);
    const face = (xa, xb, za, zb2, cls) => poly([[xa, y0, za], [xb, y0, za], [xb, y0, zb2], [xa, y0, zb2]], cls);
    const flanc = (ya, yb, za, zb2, cls) => poly([[x1, ya, za], [x1, yb, za], [x1, yb, zb2], [x1, ya, zb2]], cls);
    const m = F(-0.09, 0.9), k = F(0.1, 1.24), ba = pt(-0.24, -0.78, z1), au = pt(0.03, -0.78, z1), tri = F(-0.17, 1.36), cl = F(0.27, 0.78);
    const vb = S.schema.pieces.find((x) => x.type === "voyant" && x.ref && /balise|flash|gyro/i.test(net(M.parametres(x).nom)));   // la balise, si un voyant porte ce nom
    const roue = (c) => `<circle cx="${c[0]}" cy="${c[1]}" r="2.4" class="ma-fut-roue"/>`;
    h += `<g data-fut class="ma-fut">` + roue(pt(x1 - 0.06, y1 - 0.04, 0.06)) + flanc(y0, y1, zb, z1, "ma-fut-d") + poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], "ma-fut-h") + face(x0, x1, zb, z1, "ma-fut-f")
      + roue(F(x0 + 0.08, 0.06)) + roue(F(x1 - 0.08, 0.06))
      // la porte vitrée : derrière, les modules sur leurs rails, le motoréducteur (vert, M) et la manivelle qui lève la lisse
      + face(-0.32, 0.32, 0.2, 1.42, "ma-fut-vitre")
      + [0.36, 0.56].map((z) => { const a = F(-0.27, z), b = F(0.27, z); return `<path d="M${a[0]} ${a[1]}H${b[0]}" class="ma-fut-rail"/>` + [-0.22, -0.11, 0, 0.11].map((x) => { const c = F(x, z); return `<rect x="${r1(c[0] - 1.2)}" y="${r1(c[1] - 2.6)}" width="2.4" height="5.2" class="ma-fut-mod"/>`; }).join(""); }).join("")
      + `<path d="M${m[0]} ${m[1]}L${k[0]} ${k[1]}" class="ma-fut-tr"/><circle cx="${m[0]}" cy="${m[1]}" r="6.2" class="ma-mot-t"/><circle cx="${m[0]}" cy="${m[1]}" r="4.5" class="ma-mot ma-mot-v"/>`
      + `<text x="${m[0]}" y="${m[1]}" class="ma-m ma-m-p">M</text><g data-man="${k[0]} ${k[1]}"><path d="M${k[0]} ${k[1]}h4.6" class="ma-man"/><circle cx="${r1(k[0] + 4.6)}" cy="${k[1]}" r="1.3" class="ma-man-p"/></g>`
      + `<circle cx="${k[0]}" cy="${k[1]}" r="1.8" class="ma-man-a"/>` + face(-0.32, 0.32, 0.2, 1.42, "ma-fut-cadre")
      + `<path d="M${tri[0]} ${r1(tri[1] - 2.6)}l2.4 4.2h-4.8z" class="ma-fut-danger"/><circle cx="${cl[0]}" cy="${cl[1]}" r="0.9" class="ma-fut-serrure"/>`
      // le bandeau, en haut de la face avant : sous tension (blanc), marche (vert), arrêt (rouge), POM (noir), Q1 (jaune et rouge), ticket (noir)
      + [["#f4f2ea", -0.28], ["#2fb344", -0.18], ["#e03131", -0.08], ["#1b1f24", 0.02], [null, 0.15], ["#1b1f24", 0.28]].map(([c, x]) => { const d = F(x, 1.52);
        return c ? `<circle cx="${d[0]}" cy="${d[1]}" r="1.05" style="fill:${c}" class="ma-fut-pt"/>` : `<rect x="${r1(d[0] - 1.7)}" y="${r1(d[1] - 1.7)}" width="3.4" height="3.4" class="ma-fut-q1"/><path d="M${r1(d[0] - 1.1)} ${r1(d[1] + 1.1)}L${r1(d[0] + 1.1)} ${r1(d[1] - 1.1)}" class="ma-fut-q1p"/>`; }).join("")
      // dessus : la balise orange (elle clignote si un voyant du schéma s'appelle balise, flash ou gyrophare), l'arrêt d'urgence
      + `<ellipse cx="${ba[0]}" cy="${ba[1]}" rx="3" ry="1.4" class="ma-bal-s"/><path d="M${r1(ba[0] - 2.3)} ${ba[1]}v-3.6a2.3 2.3 0 0 1 4.6 0v3.6z" class="ma-balise"${vb ? ` data-feu="${esc(vb.ref)}"` : ""}/>`
      + `<ellipse cx="${au[0]}" cy="${au[1]}" rx="3.2" ry="1.5" class="ma-au-j"/><ellipse cx="${au[0]}" cy="${r1(au[1] - 1.4)}" rx="2.2" ry="1.4" class="ma-au-r"/></g>`;
    const fs = F(x1, 0.5);
    h += `<g class="ma-lib">${lib(pt(0, -1.3, 0), net(p.moteur) || "?", "moteur")}</g><text data-sens class="ma-sens" x="${r1(fs[0] + 14)}" y="${r1(fs[1] + 4)}"></text>`;
    if (net(p.haut)) { const t = bout(1); h += `<g data-f="h" class="ma-fdc"><path d="M${t[0] - 10} ${t[1] + 21}h4" class="ma-trait"/><circle cx="${t[0] - 4.4}" cy="${t[1] + 21}" r="1.8" class="ma-galet"/><rect x="${t[0] - 24}" y="${t[1] + 16}" width="14" height="10" rx="2"/><text x="${t[0] - 28}" y="${t[1] + 21}" class="ma-e"><tspan class="ma-ref">${esc(net(p.haut))}</tspan><tspan class="ma-nom" dx="5">levée</tspan></text></g>`; }
    if (net(p.badge)) {
      const b0 = pt(-2.0, -0.75, 0), b1 = pt(-2.0, -0.75, 1.0), bl = pt(-2.0, -1.3, 0), r = esc(net(p.badge));
      h += `<g data-tenir="${r}" class="ma-badge" tabindex="0" role="button" aria-label="Passer le badge (${r})"><title>Passer le badge (${r}) : clique ici</title>`
        + `<rect x="${b1[0] - 24}" y="${b1[1] - 30}" width="48" height="${r1(bl[1] + 34 - (b1[1] - 30))}" class="ma-zone"/><circle cx="${b1[0]}" cy="${b1[1] - 10}" r="17" class="ma-halo"/>`
        + `<path d="M${b0[0]} ${b0[1]}V${b1[1]}" class="ma-poteau"/><rect x="${b1[0] - 8.5}" y="${b1[1] - 22}" width="17" height="23" rx="3" class="ma-borne"/>`
        + `<rect x="${b1[0] - 5}" y="${b1[1] - 11}" width="10" height="7" rx="1.2" class="ma-carte"/><circle cx="${b1[0]}" cy="${b1[1] - 17}" r="2.3" class="ma-led"/>${lib(bl, net(p.badge), esc(nomDe(net(p.badge)) || "ticket"))}</g>`;
    }
    return h + `<text data-compte class="ma-compte" y="${HAUT - 11}"></text>`;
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
    const man = g.querySelector("[data-man]"); if (man) man.setAttribute("transform", `rotate(${r1(-180 * pos)} ${man.getAttribute("data-man")})`);   // la manivelle : un demi-tour de baissée à levée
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
    cadre: [-196, -98, 404, 156],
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
          h += bacFond(118, 50, 150, 78, 4, 40) + bacFond(156, 50, 190, 78, 4, 40) + `<text data-n="b1" x="${r1(131 + PX * 22)}" y="${r1(66 + PY * 22)}" class="ma-tm ma-gros ma-lis">0</text><text data-n="b2" x="${r1(171 + PX * 22)}" y="${r1(66 + PY * 22)}" class="ma-tm ma-gros ma-lis">0</text>`
            + bacAvant(118, 50, 150, 78, 4, 40) + bacAvant(156, 50, 190, 78, 4, 40) + etq2(134, 90, "bac 1") + etq2(173, 90, "bac 2") + `<text data-n="cote" x="154" y="101" class="ma-tm ma-alerte"></text>`;
          h += `<g data-volet>${ligne([[114, 14, 6], [114, 60, 6]], "ma-volet")}${ligne([[114, 14, 38], [114, 60, 38]], "ma-volet f")}${ligne([[114, 60, 6], [114, 60, 38]], "ma-volet f")}</g><circle cx="${r1(114 + PX * 6)}" cy="${r1(14 + PY * 6)}" r="2.4" class="ma-axe"/>`;
        } else h += bacFond(130, 14, 160, 40, 4, 40) + `<text data-n="bac" x="${r1(145 + PX * 22)}" y="${r1(29 + PY * 22)}" class="ma-tm ma-gros ma-lis"></text>` + bacAvant(130, 14, 160, 40, 4, 40) + etq2(150, 52, "bac");
        // les caisses sur la bande (celle de droite se dessine par-dessus sa voisine)
        h += `<g data-caisses>`; for (let j = 0; j < places; j++) h += `<g data-c="${j}" style="display:none">${caisse(-19.2, -25, 0, -9, 8, 36)}</g>`; h += `</g>`;
        // la cellule : sa potence au fond, sa tête au-dessus de la bande, son faisceau
        if (net(p.capteur)) h += ligne([[xs, -9, 44], [xs, -72, 44], [xs, -72, 22], [xs, -52, 22]], "ma-poteau") + `<g data-f="c" class="ma-fdc"><rect x="${r1(xs - 8 + PX * 22)}" y="${r1(-52 + PY * 22)}" width="16" height="11" rx="2.5"/>${ligne([[xs, -41, 22], [xs, -10, 22]], "ma-faisceau")}${etq(r1(xs + 5 + PX * 44), r1(-47 + PY * 22), net(p.capteur), "cellule", "g")}</g>`;
        if (tri) {   // le vérin qui lève le volet, ses deux capteurs, son électrovanne
          h += teinte("#c3ccd6", pave(-96, 42, -46, 54, 10, 26)) + `<g data-tige><path d="M-46 48H-12" class="ma-tige" transform="translate(-30 0)"/><rect x="-45" y="44.5" width="4" height="7" class="ma-axe"/></g>`;
          const marque = (x, k, r) => (r ? `<g data-f="${k}" class="ma-fdc"><rect x="${x - 5}" y="32" width="10" height="8" rx="2"/>${etq2(x, 24, r)}</g>` : "");
          h += marque(-42, "r", net(p.rentre)) + marque(-12, "s", net(p.sorti)) + `<text x="-52" y="${r1(68 + PY * 10)}" class="ma-tm ma-nom">vérin</text>`;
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
          h += `<g data-pompe="0" class="ma-pompe">${teinte("#3aa6a0", `<circle cx="${r1(-84 + PX * 20)}" cy="${r1(40 + PY * 20)}" r="10.5" class="ma-s"/>`)}<path d="M${r1(-84 + PX * 20)} ${r1(30 + PY * 20)}l-5 8.7h10z" class="ma-axe"/></g>` + `<path d="M${r1(-73.5 + PX * 20)} ${r1(40 + PY * 20)}h5" class="ma-arbre"/>` + moteurM(r1(-61 + PX * 20), r1(40 + PY * 20), 8, "p0")
            + etq2(r1(-61 + PX * 20), 62, net(p.moteur) || "?", "moteur") + `<text x="${r1(-91 + PX * 20)}" y="62" class="ma-tm ma-nom">pompe</text>`;
        }
        h += `<path data-jet="r" class="ma-jet" style="display:none"/>` + ligne([[0, 58, 20], [0, 77, 20]], "ma-tuyau") + `<path d="M${q(-5, 62, 20).replace(",", " ")}h10l-10 10h10z" class="ma-vanne"/><path data-jet="s" class="ma-jet" style="display:none" d="M${q(0, 78, 20).replace(",", " ")}v12"/>`
          + `<text data-n="sortie" x="${r1(11 + PX * 20)}" y="${r1(77 + PY * 20)}" class="ma-tg ma-nom"></text>`;
        // les parois avant, les repères de niveau, les capteurs
        h += `<polygon points="${q(38, -60, 0)} ${q(38, -60, 40)} ${q(38, 58, 40)} ${q(38, 58, 0)}" class="ma-verre"/><polygon points="${q(-38, -60, 0)} ${q(38, -60, 0)} ${q(38, 58, 0)} ${q(-38, 58, 0)}" class="ma-verre"/>`;
        const N = station ? [["tbas", 0.1, "très bas"], ["bas", 0.3, "bas"], ["haut", 0.7, "haut"], ["thaut", 0.9, "très haut"]] : [["bas", 0.2, "niveau bas"], ["haut", 0.8, "niveau haut"]];
        N.forEach(([k, L, nom], j) => { const y = station ? r1(57 - 113 * L) : (k === "haut" ? -33.4 : 34.4), r = net(p[k]), xe = 12 + 7 * j;
          h += `<path d="M-36 ${y}H36" class="ma-repere"/>`; if (!r) return;
          h += `<g data-f="n${j}" class="ma-fdc">` + (station ? ligne([[xe, -64, 20], [xe, y, 20]], "ma-electrode") + `<circle cx="${r1(xe + PX * 20)}" cy="${r1(y + PY * 20)}" r="2" class="ma-axe"/>` : `<rect x="${r1(20 + PX * 20)}" y="${r1(y - 4 + PY * 20)}" width="13" height="8" rx="4" class="ma-flotteur"/>`)
            + `<path d="M${r1(38 + PX * 40)} ${r1(y + PY * 40)}H66" class="ma-trait"/><rect x="66" y="${r1(y + PY * 40 - 5)}" width="13" height="10" rx="2.5"/>${etq(83, r1(y + PY * 40), r, nom, "g")}</g>`; });
        return h + `<text data-n="niv" x="${station ? -10 : 0}" y="${station ? -33.4 : -45}" class="ma-tm ma-gros ma-lis"></text><text data-n="al" x="-15" y="46" class="ma-tm ma-alerte"></text><path data-jet="d" class="ma-jet" style="display:none" d="M-40 -58q-7 9 -6 30M${r1(40 + PX * 40)} ${r1(-58 + PY * 40)}q7 9 6 30"/>`;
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

  /* ---------- le monte-charge, comme celui du labo (3 décembre) : un bâti en profilés alu fermé de panneaux transparents ;
     dessus, le treuil (le moteur et son frein, le réducteur, le tambour jaune qui enroule le câble) ; une cabine blanche et, au
     fond, son contrepoids ; en bas (étage 1) une porte battante, en haut (étage 2) une porte guillotine, transparentes ; à chaque
     étage, la boîte d'appel (bouton blanc : étage 2, bouton vert : étage 1, voyant rouge : indisponible) ---------- */
  const cylindre = (cx, cy, r, p0, p1, cls) => {   // un cylindre couché dans la profondeur : le fond, le flanc, la face avant
    const a = q(cx, cy, p1).split(",").map(Number), b = q(cx, cy, p0).split(",").map(Number), L = Math.hypot(PX, PY), nx = -PY / L * r, ny = PX / L * r;
    return `<circle cx="${a[0]}" cy="${a[1]}" r="${r}" class="${cls}"/><polygon points="${r1(a[0] + nx)},${r1(a[1] + ny)} ${r1(b[0] + nx)},${r1(b[1] + ny)} ${r1(b[0] - nx)},${r1(b[1] - ny)} ${r1(a[0] - nx)},${r1(a[1] - ny)}" class="${cls}"/><circle cx="${b[0]}" cy="${b[1]}" r="${r}" class="${cls} av"/>`;
  };
  SCENES.montecharge = {
    cadre: [-128, -138, 278, 254],
    dessin(pc) {
      const p = M.parametres(pc);
      const vb = S.schema.pieces.find((x) => x.type === "voyant" && x.ref && /indisponible|porte ouverte/i.test(net(M.parametres(x).nom)));   // le voyant rouge, si un voyant porte ce nom
      let h = sol(-118, 62, 88, -10, 60);
      // le fond du bâti : son panneau transparent, ses montants, la traverse de l'étage 2 ; le palier de l'étage 2
      h += `<polygon points="${q(-30, -92, 46)} ${q(30, -92, 46)} ${q(30, 88, 46)} ${q(-30, 88, 46)}" class="ma-plexi"/>`
        + ligne([[-30, 88, 46], [-30, -92, 46]], "ma-alu f") + ligne([[30, 88, 46], [30, -92, 46]], "ma-alu f") + ligne([[-30, -12, 46], [30, -12, 46]], "ma-alu f");
      h += teinte("#c8ced6", pave(-112, -12, -30, -6, 0, 46)) + `<text x="-108" y="-39" class="ma-tg ma-nom">étage 2</text><text x="-108" y="79" class="ma-tg ma-nom">étage 1</text>`;
      // au fond, le contrepoids : il descend quand la cabine monte
      h += `<path data-cable2 class="ma-cable"/><g data-cp>${teinte("#e9edf1", pave(12, -86, 24, -62, 41, 45))}<polygon points="${q(14, -82, 41)} ${q(22, -82, 41)} ${q(22, -66, 41)} ${q(14, -66, 41)}" class="ma-cp-poids"/>${[-78, -74, -70].map((y) => ligne([[14, y, 41], [22, y, 41]], "ma-cp-trait")).join("")}</g><path data-cable class="ma-cable"/>`;
      // la cabine blanche (dessinée en bas, déplacée) : son fond, son plancher, la caisse qu'elle porte, son côté, son toit, son cadre avant
      h += `<g data-cabine>` + `<polygon points="${q(-26, 44, 40)} ${q(26, 44, 40)} ${q(26, 88, 40)} ${q(-26, 88, 40)}" class="ma-cab f"/><polygon points="${q(-26, 88, 4)} ${q(26, 88, 4)} ${q(26, 88, 40)} ${q(-26, 88, 40)}" class="ma-cab s"/>`
        + caisse(-8, 68, 12, 86, 12, 30) + `<polygon points="${q(26, 44, 4)} ${q(26, 44, 40)} ${q(26, 88, 40)} ${q(26, 88, 4)}" class="ma-cab d"/><polygon points="${q(-26, 44, 4)} ${q(26, 44, 4)} ${q(26, 44, 40)} ${q(-26, 44, 40)}" class="ma-cab t"/>`
        + `<rect x="${r1(-26 + PX * 4)}" y="${r1(44 + PY * 4)}" width="52" height="44" rx="2" class="ma-cab c"/><circle cx="${q(0, 44, 23).split(",")[0]}" cy="${q(0, 44, 23).split(",")[1]}" r="1.8" class="ma-crochet"/></g>`;
      // le devant du bâti : le panneau transparent de droite, les montants, les traverses du haut et de l'étage 2
      h += `<polygon points="${q(30, -92, 0)} ${q(30, -92, 46)} ${q(30, 88, 46)} ${q(30, 88, 0)}" class="ma-plexi"/>`
        + ligne([[-30, 88, 0], [-30, -92, 0]], "ma-alu") + ligne([[30, 88, 0], [30, -92, 0]], "ma-alu") + ligne([[-30, -92, 0], [30, -92, 0], [30, -92, 46]], "ma-alu")
        + ligne([[-30, -92, 0], [-30, -92, 46]], "ma-alu") + ligne([[-30, -12, 0], [30, -12, 0], [30, -12, 46]], "ma-alu") + ligne([[30, 88, 0], [30, 88, 46]], "ma-alu");
      // les portes (transparentes, cadre alu) : en bas la battante (charnière à gauche ; ouverte, elle vient vers nous), en haut la
      // guillotine (ouverte, elle monte) ; la porte ouverte est celle de l'étage où est la cabine ; sur chacune, le contact « porte fermée »
      const vitre = (x0, y0, x1, y1) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" class="ma-pt-vitre"/><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" class="ma-pt-cadre"/>`;
      const labo = !!(net(p.porte1) || net(p.porte2));   // le monte-charge du labo : un contact par porte palière, les vrais voyants et boutons des paliers
      const contact = (y, k) => `<g data-f="${labo ? "p" + k : "p"}" class="ma-fdc"><rect x="-38" y="${y}" width="8" height="7" rx="1.5"/></g>`;
      const ouv = [[-28, 46, 0], [-28, 88, 0], [-28, 88, -46], [-28, 46, -46]].map((a) => q(a[0], a[1], a[2])).join(" ");
      h += `<g data-porte="b" class="ma-pb"><g class="f">${vitre(-28, 46, 28, 88)}<path d="M21 63v8" class="ma-pt-poignee"/></g><g class="o"><polygon points="${ouv}" class="ma-pt-vitre"/><polygon points="${ouv}" class="ma-pt-cadre"/></g></g>` + contact(40, 1);
      h += `<g data-porte="h" class="ma-pg">${vitre(-28, -54, 28, -12)}<path d="M-28 -33H28" class="ma-pt-cadre"/></g>` + contact(-60, 2);
      // les boîtes d'appel : l'étage 2 sur son palier, l'étage 1 à droite de la porte
      const PS = S.schema.pieces, nomDe = (x) => net(M.parametres(x).nom);
      const bpNom = (re) => PS.find((x) => /^bp_n[of]$/.test(x.type) && x.ref && re.test(nomDe(x))) || null;
      const voyNom = (re, k) => PS.filter((x) => (x.type === "voyant" || x.type === "avertisseur") && x.ref && re.test(nomDe(x))).sort((a, b) => a.ref.localeCompare(b.ref, "fr", { numeric: true }))[k] || null;
      const bouton = (cx, cy, fill, b, v, titre) => { const c = `<circle cx="${cx}" cy="${cy}" r="2.1" class="ma-bt" style="fill:${fill}"${v ? ` data-feu="${esc(v.ref)}"` : ""}/>`;
        return b ? `<g data-tenir="${esc(b.ref)}" class="ma-clic" role="button" tabindex="0" aria-label="${esc(b.ref + " : " + titre)}"><title>${esc(b.ref + " : " + titre)}</title>${c}<rect x="${cx - 7}" y="${cy - 2.5}" width="14" height="5" rx="1.5" class="ma-zone-clic"/></g>` : c; };   // les deux boutons sont à 5 px : des zones qui ne se recouvrent pas
      // k : 1 (le palier du bas) ou 2 (en haut). Le bouton blanc envoie la cabine à l'étage 2 (appel en haut, renvoi en bas), le vert à l'étage 1
      const appel = (x, y, k) => { if (!labo) return `<g class="ma-appel"><rect x="${x}" y="${y}" width="10" height="17" rx="1.6" class="ma-boite"/><circle cx="${x + 5}" cy="${y + 4}" r="2.1" class="ma-bt" style="fill:#f4f2ea"/>`
        + `<circle cx="${x + 5}" cy="${y + 9}" r="2.1" class="ma-bt" style="fill:#2fb344"/><circle cx="${x + 5}" cy="${y + 14}" r="1.8" class="ma-indispo"${vb ? ` data-feu="${esc(vb.ref)}"` : ""}/></g>`;
        const blanc = bpNom(k === 2 ? /appel.*[ée]tage ?2/i : /renvoi.*[ée]tage ?2/i), vert = bpNom(k === 1 ? /appel.*[ée]tage ?1/i : /renvoi.*[ée]tage ?1/i);
        const rouge = voyNom(/indisponible/i, k - 1), buz = voyNom(/buzzer/i, k - 1);
        return `<g class="ma-appel"><rect x="${x}" y="${y}" width="10" height="17" rx="1.6" class="ma-boite"/>${bouton(x + 5, y + 4, "#f4f2ea", blanc, voyNom(/appel.*[ée]tage ?2/i, k - 1), "envoyer la cabine à l'étage 2")}`
          + `${bouton(x + 5, y + 9, "#2fb344", vert, voyNom(/appel.*[ée]tage ?1/i, k - 1), "envoyer la cabine à l'étage 1")}<circle cx="${x + 5}" cy="${y + 14}" r="1.8" class="ma-indispo"${rouge ? ` data-feu="${esc(rouge.ref)}"` : ""}/>`
          + `<circle cx="${x + 13}" cy="${y + 3}" r="1.6" class="ma-buz"${buz ? ` data-feu="${esc(buz.ref)}"` : ""}><title>${esc((buz ? buz.ref + " : " : "") + "le buzzer de l'étage " + k)}</title></circle></g>`; };
      h += appel(-46, -40, 2) + appel(34, 45, 1);
      if (labo) {   // à la main : le volant du moteur (frein desserré par sa manette) ; la porte de la machinerie
        const bt = (quoi, v, y, txt, titre) => clic(quoi, v, titre, `<rect x="-118" y="${y - 10}" width="70" height="13" rx="3" class="ma-bt-po"/><text x="-114" y="${y - 3.5}" class="ma-tg ma-nom">${txt}</text>`);
        h += bt("volant", 1, -94, "▲ volant", "Volant du moteur : monter la cabine à la main (un cran, 2 % de la course ; le frein desserré par sa manette)")
          + bt("volant", -1, -79, "▼ volant", "Volant du moteur : descendre la cabine à la main")
          + (net(p.machinerie) ? bt("machinerie", null, -64, "machinerie", "Ouvrir ou fermer la porte de la machinerie (son contact coupe la ligne de sécurité)") : "");
      }
      // dessus, le treuil : la platine, le tambour jaune (le câble part de son côté droit, au-dessus de la cabine), le réducteur,
      // le moteur et son frein
      h += teinte("#aeb6bf", pave(-34, -98, 34, -92, 0, 46)) + cylindre(-8, -106, 8, 14, 32, "ma-tambour") + teinte("#8492a0", pave(8, -111, 14, -99, 18, 28))
        + teinte("#8b2e2e", pave(31, -111, 36, -101, 19, 27)) + moteurM(r1(24 + PX * 23), r1(-106 + PY * 23), 7, "m") + etq(r1(53 + PX * 23), r1(-106 + PY * 23), net(p.moteur) || "?", "treuil", "g");
      // les capteurs, sur le montant de droite
      const capt = (y, k, r, nom) => (r ? `<g data-f="${k}" class="ma-fdc"><path d="M46 ${y}H61" class="ma-trait"/><rect x="34" y="${y - 4.5}" width="12" height="9" rx="2.5"/>${etq(64, y, r, nom, "g")}</g>` : "");
      h += labo ? capt(-24, "sh", net(p.surhaut), "surcourse") + capt(-8, "h", net(p.haut), "étage 2") + capt(84, "b", net(p.bas), "étage 1") + capt(100, "sb", net(p.surbas), "surcourse")
        : capt(-8, "h", net(p.haut), "en haut") + capt(5, "rh", net(p.ralhaut), "ralentir") + capt(71, "rb", net(p.ralbas), "ralentir") + capt(84, "b", net(p.bas), "en bas");
      return h + `<text data-n="porte" x="-108" y="103" class="ma-tg ma-nom ma-lis"></text>` + (net(p.frein) ? `<text data-n="frein" x="-108" y="-112" class="ma-tg ma-nom"></text>` : "") + fleche("m");
    },
    maj(g, pc, e, E) {
      const P = M.parametres(pc), c = SY.geoCabine(e.pos), mv = bouge(e), dy = +(/translate\(0 (-?[\d.]+)\)/.exec(c.t) || [0, 0])[1], ferme = !!e.porte, p = c01(e.pos);
      g.querySelector("[data-cabine]").setAttribute("transform", c.t);
      g.querySelector("[data-cable]").setAttribute("d", `M${q(0, -106, 23).replace(",", " ")}V${r1(44 + dy + PY * 23)}`);
      const cp = g.querySelector("[data-cp]"); if (cp) cp.setAttribute("transform", `translate(0 ${r1(-dy)})`);   // le contrepoids fait l'inverse de la cabine
      const c2 = g.querySelector("[data-cable2]"); if (c2) c2.setAttribute("d", `M${q(18, -92, 43).replace(",", " ")}V${r1(-86 - dy + PY * 43)}`);
      const labo = !!e.labo, po = e.porteOuverte || 0;
      pose(g, '[data-porte="b"]', labo ? po === 1 : !ferme && p < 0.5, "ouverte"); pose(g, '[data-porte="h"]', labo ? po === 2 : !ferme && p >= 0.5, "ouverte");
      pose(g, '[data-f="p"]', e.cp); pose(g, '[data-f="p1"]', e.cp1); pose(g, '[data-f="p2"]', e.cp2); pose(g, '[data-f="sh"]', e.csh); pose(g, '[data-f="sb"]', e.csb);
      pose(g, '[data-f="h"]', e.ch); pose(g, '[data-f="rh"]', e.crh); pose(g, '[data-f="rb"]', e.crb); pose(g, '[data-f="b"]', e.cb); pose(g, "[data-mot]", mv);
      for (const el of g.querySelectorAll("[data-feu]")) { const A = ((E || {}).appareils || {})[el.getAttribute("data-feu")]; el.classList.toggle("on", !!(A && A.alim)); }
      ecrire(g, '[data-n="porte"]', labo ? (po ? `porte de l'étage ${po} ouverte` : "portes fermées") : `porte ${net(P.porte) ? net(P.porte) + " " : ""}${ferme ? "fermée" : "ouverte"}`); pose(g, '[data-n="porte"]', labo ? !!po : !ferme, "ma-alerte");
      if (e.frein) { ecrire(g, '[data-n="frein"]', `frein ${net(P.frein)} ${e.frein === "serre" ? "serré" : "desserré"}`); pose(g, '[data-n="frein"]', !!(e.glisse || e.contreFrein), "ma-alerte"); }
      sens(g, "m", -44, mv > 0 ? -58 : -78, mv > 0 ? "h" : mv < 0 ? "b" : "");
      if (e.glisse) return { txt: "La cabine glisse vers le bas : le frein est desserré et le moteur ne la retient pas !", ko: true };
      if (e.contreFrein) return { txt: "Le treuil tourne contre le frein serré : il force et chauffe.", ko: true };
      if (labo && !e.danger) {   // le monte-charge du labo : en face d'un étage (à 3 % près), ou arrêtée à côté ; la surcourse ; la machinerie
        const x = Number(e.pos) || 0, face = Math.abs(x) <= 0.03 ? 1 : Math.abs(x - 1) <= 0.03 ? 2 : 0;
        if (e.surcourse) return { txt: `Surcourse ${e.surcourse > 0 ? "en haut" : "en bas"} : la ligne de sécurité est coupée. Ramène la cabine au volant.`, ko: true };
        if (e.butee) return { txt: `La cabine est en butée ${e.butee > 0 ? "en haut" : "en bas"} et le treuil force.`, ko: true };
        if (mv) return { txt: mv > 0 ? "La cabine monte." : "La cabine descend." };
        if (e.machOuverte) return { txt: "La porte de la machinerie est ouverte : la ligne de sécurité est coupée.", ko: true };
        if (face) return { txt: `La cabine est à l'étage ${face}${po ? `, sa porte est ouverte` : ""}.` };
        const k = x < 0.5 ? 1 : 2, ec = Math.round(Math.abs(x - (k - 1)) * 100);
        return x < 0.2 || x > 0.8 ? { txt: `La cabine s'est arrêtée ${ec} % ${x > k - 1 ? "au-dessus" : "au-dessous"} de l'étage ${k} : les portes restent verrouillées.`, ko: true } : { txt: "La cabine est arrêtée entre les deux étages." };
      }
      return e.danger ? { txt: "La cabine bouge avec la porte ouverte !", ko: true } : e.butee ? { txt: `La cabine est en butée ${e.butee > 0 ? "en haut" : "en bas"} et le treuil force.`, ko: true }
        : { txt: mv > 0 ? "La cabine monte." : mv < 0 ? "La cabine descend." : p <= 0.05 ? "La cabine est en bas, à l'étage 1." : p >= 0.95 ? "La cabine est en haut, à l'étage 2." : "La cabine est arrêtée entre les deux étages." };
    }
  };

  /* ---------- les machines du 2 décembre (« continue sur tous les systèmes ») : le four, le surpresseur, la chaudière vapeur,
     l'injection de produit, le silo à drêche, la station de pompage du labo (SPBE-C) et la salle de spectacle (3SA). Même
     dessin que les autres (des pièces en relief, vues un peu de côté ; les cuves et les silos coupés pour voir dedans), ce
     qui bouge suit la simulation, et on clique sur ce qu'on manœuvre à la main : la porte du four, les robinets, la vanne
     de vapeur et la purge, le bidon, la remorque, les vannes V1 à V3, le public de la salle. ---------- */
  const qq = (x, y, p) => q(x, y, p).replace(",", " ");
  const at = (p) => ` transform="translate(${r1(PX * p)} ${r1(PY * p)})"`;
  const clic = (quoi, v, titre, h) => `<g data-ma="po" data-quoi="${quoi}"${v != null ? ` data-v="${v}"` : ""} class="ma-clic" tabindex="0" role="button" aria-label="${esc(titre)}"><title>${esc(titre)}</title>${h}</g>`;
  // la zone qu'on touche (invisible ; cerclée au survol) : assez grande pour le doigt au téléphone
  const zone = (x, y, p, r) => `<circle cx="${r1(x + PX * p)}" cy="${r1(y + PY * p)}" r="${r || 16}" class="ma-zone-clic"/>`;
  // un manomètre : le cadran, ses graduations, l'aiguille (fr de 0 à 1, de 135° à 405°)
  const cadran = (x, y, r, k) => {
    let h = `<circle cx="${x}" cy="${y}" r="${r}" class="ma-cadran"/>`;
    for (let i = 0; i <= 8; i++) { const a = ((135 + (270 * i) / 8) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); h += `<path d="M${r1(x + (r - 3.5) * c)} ${r1(y + (r - 3.5) * s)}L${r1(x + (r - 1.2) * c)} ${r1(y + (r - 1.2) * s)}" class="ma-grad"/>`; }
    return h + `<path data-aig="${k}" class="ma-aig" d="M${x} ${y}"/><circle cx="${x}" cy="${y}" r="1.8" class="ma-axe"/>`;
  };
  const aiguille = (g, k, x, y, r, fr) => { const el = g.querySelector(`[data-aig="${k}"]`); if (!el) return; const a = ((135 + 270 * c01(fr)) * Math.PI) / 180; el.setAttribute("d", `M${x} ${y}L${r1(x + (r - 4) * Math.cos(a))} ${r1(y + (r - 4) * Math.sin(a))}`); };
  // une hauteur de liquide : le rectangle data-… monte du bas (y0 + h) jusqu'à fr × h
  const remplir = (g, sel, y0, h, fr) => { const el = g.querySelector(sel); if (!el) return; const hh = r1(h * c01(fr)); el.setAttribute("y", r1(y0 + h - hh)); el.setAttribute("height", hh); };
  const voir = (g, sel, on) => { for (const el of g.querySelectorAll(sel)) el.style.display = on ? "" : "none"; };
  // une vanne (deux triangles) vue de face, sur une conduite verticale (V) ou horizontale (H), à la profondeur p
  const vanneV = (x, y, p, k) => `<path${k ? ` data-vanne="${k}"` : ""} d="M${qq(x - 6, y - 5, p)}L${qq(x + 6, y + 5, p)}L${qq(x + 6, y - 5, p)}L${qq(x - 6, y + 5, p)}Z" class="ma-vanne"/>`;
  const vanneH = (x, y, p, k) => `<path${k ? ` data-vanne="${k}"` : ""} d="M${qq(x - 5, y - 6, p)}L${qq(x + 5, y + 6, p)}L${qq(x - 5, y + 6, p)}L${qq(x + 5, y - 6, p)}Z" class="ma-vanne"/>`;
  // une pompe (cercle vert ; le triangle montre le refoulement, vers le haut) et son moteur à droite
  const pompeM = (x, y, p, k, ref, r) => { const cx = r1(x + PX * p), cy = r1(y + PY * p), rr = r || 10;
    return `<g data-pompe="${k}" class="ma-pompe">${teinte("#3aa6a0", `<circle cx="${cx}" cy="${cy}" r="${rr}" class="ma-s"/>`)}<path d="M${cx} ${r1(cy - rr)}l-5.5 9.5h11z" class="ma-axe"/></g>`
      + `<path d="M${r1(cx + rr)} ${cy}H${r1(cx + 17)}" class="ma-arbre"/>` + moteurM(r1(cx + 25), cy, 7.5, k) + (ref ? `<text x="${r1(cx + 25)}" y="${r1(cy + 17)}" class="ma-tm ma-ref ma-lis">${esc(ref)}</text>` : ""); };
  const ref0 = (pc, k) => net(M.parametres(pc)[k]);
  const appareil = (ref) => ((S && S.E && S.E.appareils) || {})[ref] || {};
  const nbFr = (x, d) => (Number(x) || 0).toFixed(d).replace(".", ",");
  const etatPo = (pc) => (S && S.E && S.E.pieces && S.E.pieces[pc.id]) || {};
  // un dégradé pour les corps ronds (cylindres) : clair d'un côté, sombre de l'autre (h : de gauche à droite ; v : de haut en bas)
  const degrade = (id, sens) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${sens === "v" ? 0 : 1}" y2="${sens === "v" ? 1 : 0}"><stop offset="0" stop-color="#f1f3f5"/><stop offset=".45" stop-color="#d5dbe1"/><stop offset="1" stop-color="#7b8794"/></linearGradient></defs>`;
  // une cuve en verre, vue un peu de côté : son fond, son plancher, sa paroi de gauche, puis ce qu'elle contient (une boîte qui
  // monte et descend), puis ses deux parois de devant
  const verreFond = (x0, y0, x1, y1, p0, p1) => `<polygon points="${q(x0, y0, p1)} ${q(x1, y0, p1)} ${q(x1, y1, p1)} ${q(x0, y1, p1)}" class="ma-verre f"/><polygon points="${q(x0, y1, p0)} ${q(x1, y1, p0)} ${q(x1, y1, p1)} ${q(x0, y1, p1)}" class="ma-verre f"/><polygon points="${q(x0, y0, p0)} ${q(x0, y0, p1)} ${q(x0, y1, p1)} ${q(x0, y1, p0)}" class="ma-verre f"/>`;
  const verreAvant = (x0, y0, x1, y1, p0, p1) => `<polygon points="${q(x1, y0, p0)} ${q(x1, y0, p1)} ${q(x1, y1, p1)} ${q(x1, y1, p0)}" class="ma-verre"/><polygon points="${q(x0, y0, p0)} ${q(x1, y0, p0)} ${q(x1, y1, p0)} ${q(x0, y1, p0)}" class="ma-verre"/>`;
  const contenu = (x0, y, x1, y1, p0, p1, cls, c) => (y1 - y > 0.4 ? teinte(c, pave(x0 + 1, y, x1 - 1, y1 - 0.5, p0 + 1.5, p1 - 1.5, cls)) : "");
  const majContenu = (g, k, x0, y, x1, y1, p0, p1, cls, c) => { const z = g.querySelector(`[data-ct="${k}"]`); if (!z) return; const v = String(r1(y)); if (z.dataset.y === v) return; z.dataset.y = v; z.innerHTML = contenu(x0, +v, x1, y1, p0, p1, cls, c); };

  /* ---------- le four (étuve) ---------- */
  SCENES.four = {
    cadre: [-180, -128, 396, 228],
    dessin(pc) {
      const p = M.parametres(pc), id = esc(pc.id), tmax = Math.max(30, Number(p.tmax) || 300);
      let h = sol(-170, 158, 70) + teinte("#5b6773", pave(-112, 60, 92, 70, 6, 54)) + teinte("#d5dbe1", pave(-112, -66, 92, 60, 0, 60));
      // l'intérieur, qu'on voit par l'ouverture : le fond, les arêtes, la lueur de la chaleur, la résistance, la sonde
      let z = ""; for (let i = 0; i <= 22; i++) z += (i ? "L" : "M") + qq(-92 + 6 * i, i % 2 ? 36 : 44, 24);
      h += `<clipPath id="ma-cl-${id}"><rect x="-100" y="-54" width="154" height="102"/></clipPath><g clip-path="url(#ma-cl-${id})"><rect x="-100" y="-54" width="154" height="102" class="ma-four-c"/>`
        + `<polygon points="${q(-100, -54, 46)} ${q(54, -54, 46)} ${q(54, 48, 46)} ${q(-100, 48, 46)}" class="ma-four-f"/>`
        + `<path d="M${qq(-100, -54, 0)}L${qq(-100, -54, 46)}M${qq(54, -54, 0)}L${qq(54, -54, 46)}M${qq(54, 48, 0)}L${qq(54, 48, 46)}M${qq(-100, 48, 0)}L${qq(-100, 48, 46)}" class="ma-four-a"/>`
        + `<rect data-lueur x="-110" y="-70" width="190" height="130" class="ma-lueur"/><path data-resist d="${z}" class="ma-resist"/>` + ligne([[24, -70, 30], [24, -24, 30]], "ma-sonde") + `</g>`;
      h += `<g${at(30)}><rect x="19" y="-78" width="10" height="12" rx="2" class="ma-sonde-t"/></g>` + etq(r1(32 + PX * 30), r1(-70.5 + PY * 30), ref0(pc, "sonde") || "?", "sonde", "g");
      // la porte (on clique dessus) : fermée, avec son hublot ; ouverte vers la gauche
      const fermee = `<g data-porte="f"><path d="M-106 -60h166v114h-166zM-90 -44v80h134v-80z" fill-rule="evenodd" class="ma-four-p"/><rect x="-90" y="-44" width="134" height="80" rx="3" class="ma-hublot"/><rect x="48" y="-26" width="5" height="52" rx="2" class="ma-poignee"/></g>`;
      const ouverte = `<g data-porte="o" style="display:none"><path d="M-106 -60L-152 -78V72L-106 54Z" class="ma-four-p"/><path d="M-112 -46L-142 -58V48L-112 40Z" class="ma-hublot"/></g>`;
      h += clic("porte", null, "Ouvrir ou fermer la porte du four", fermee + ouverte);
      h += `<g data-chaleur style="display:none"><path d="M-112 -66q-6 -8 0 -16t0 -16M-126 -70q-6 -8 0 -16t0 -16M-140 -74q-6 -8 0 -16t0 -16" class="ma-chaleur"/></g>`;
      // le thermomètre, à droite : la température jusqu'au maximum du four
      h += `<rect x="150" y="-56" width="10" height="98" rx="5" class="ma-thermo"/><rect data-th x="153" y="38" width="4" height="0" class="ma-thermo-r"/><circle cx="155" cy="46" r="8" class="ma-thermo-b"/>`
        + `<text x="166" y="-50" class="ma-tg ma-nom">${Math.round(tmax)} °C</text><text x="166" y="-4" class="ma-tg ma-nom">${Math.round(tmax / 2)}</text><text x="166" y="36" class="ma-tg ma-nom">0</text>`
        + `<text data-n="temp" x="155" y="-74" class="ma-tm ma-gros"></text>`;
      h += `<text x="-112" y="86" class="ma-tg"><tspan class="ma-ref">${esc(ref0(pc, "chauffage") || "?")}</tspan><tspan data-n="resist" class="ma-nom" dx="4">résistance</tspan></text>`;
      return h + `<text data-n="al" x="-10" y="-104" class="ma-tm ma-alerte"></text>`;
    },
    maj(g, pc, e) {
      const t = Number(e.temp) || 20, tmax = Math.max(30, Number(e.tmax) || 300), ouvert = !!e.porte, ch = !!e.chauffe;
      const l = g.querySelector("[data-lueur]"); if (l) l.style.fillOpacity = String(r1(c01((t - 40) / 260) * 85) / 100);
      pose(g, "[data-resist]", ch); voir(g, '[data-porte="f"]', !ouvert); voir(g, '[data-porte="o"]', ouvert); voir(g, "[data-chaleur]", ouvert && t > 60);
      ecrire(g, '[data-n="temp"]', Math.round(t) + " °C"); ecrire(g, '[data-n="resist"]', ch ? "résistance : elle chauffe" : "résistance"); pose(g, '[data-n="resist"]', ch, "ma-chaud");
      remplir(g, "[data-th]", -52, 90, t / tmax);
      ecrire(g, '[data-n="al"]', t >= tmax ? "trop chaud !" : ouvert && t > 60 ? "porte ouverte : la chaleur s'en va" : "");
      if (t >= tmax) return { txt: `Trop chaud : ${Math.round(t)} °C ; ce four est fait pour ${Math.round(tmax)} °C au plus !`, ko: true };
      if (ouvert && t > 60) return { txt: `La porte est ouverte : le four perd sa chaleur (${Math.round(t)} °C).`, ko: true };
      const po = ouvert ? " (porte ouverte)" : "";
      return { txt: ch ? `La résistance chauffe${po} : ${Math.round(t)} °C.` : t > 35 ? `La résistance ne chauffe pas : le four refroidit${po} (${Math.round(t)} °C).` : `Le four est froid${po} : ${Math.round(t)} °C.` };
    }
  };

  /* ---------- le surpresseur ---------- */
  SCENES.surpresseur = {
    cadre: [-172, -122, 344, 200],
    dessin(pc) {
      const p = M.parametres(pc), id = esc(pc.id), B = { x: -64, y: -86, w: 32, h: 106 };
      let h = sol(-162, 168, 66);
      h += tuyau([[-162, 44, 20], [-110, 44, 20]], "a") + `<text x="-160" y="28" class="ma-tg ma-nom">eau</text>`;
      h += tuyau([[-98, 34, 20], [-98, -28, 20], [-64, -28, 20]], "r") + pompeM(-98, 44, 20, "p0") + `<text x="${r1(-83 + PX * 20)}" y="58" class="ma-td ma-nom">pompe</text>`
        + `<text x="${r1(-79 + PX * 20)}" y="58" class="ma-tg ma-ref">${esc(net(p.moteur) || "?")}</text>`;
      // le ballon (coupé) : l'eau y monte quand la pression monte, l'air du haut se comprime
      h += degrade(`ma-gr-${id}`, "h") + `<clipPath id="ma-cl-${id}"><rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="16"/></clipPath>`
        + `<g${at(20)}><rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="16" fill="url(#ma-gr-${id})" class="ma-cyl"/><g clip-path="url(#ma-cl-${id})"><rect data-ballon x="${B.x}" y="${B.y + B.h}" width="${B.w}" height="0" class="ma-eau-p"/></g>`
        + `<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${B.h}" rx="16" class="ma-cyl-c"/><text x="${B.x + B.w / 2}" y="${B.y + B.h + 12}" class="ma-tm ma-nom">ballon</text></g>`;
      // la conduite, le manomètre, le transmetteur de pression, trois robinets (on clique dessus)
      h += tuyau([[-32, -28, 20], [152, -28, 20]], "d") + ligne([[-8, -28, 20], [-8, -51, 20]], "ma-tuyau f") + `<g${at(20)}>${cadran(-8, -64, 13, "p")}<text data-n="bar" x="0" y="-88" class="ma-tm ma-gros"></text></g>`;
      const tr = net(p.transmetteur);
      if (tr) h += ligne([[28, -28, 20], [28, -50, 20]], "ma-tuyau f") + `<g data-pt class="ma-instr"${at(20)}><circle cx="28" cy="-60" r="10"/><text x="28" y="-59.6" class="ma-tm ma-pt">PT</text></g>` + etq(r1(42 + PX * 20), r1(-60 + PY * 20), tr, "4-20 mA", "g");
      [78, 106, 134].forEach((x, k) => {
        h += ligne([[x, -28, 20], [x, -10, 20]], "ma-tuyau") + clic("robinet", k, `Ouvrir ou fermer le robinet ${k + 1}`, `<g data-robinet="${k}">${vanneV(x, -4, 20)}${zone(x, -4, 20, 14)}</g>`)
          + ligne([[x, 1, 20], [x, 6, 20]], "ma-tuyau") + `<path data-jet="${k}" class="ma-jet" style="display:none" d="M${qq(x, 9, 20)}v16"/>`;
      });
      return h + `<text data-n="conso" x="${r1(106 + PX * 20)}" y="48" class="ma-tm ma-nom"></text>` + fleche("m");
    },
    maj(g, pc, e) {
      const pm = Math.max(1, Number(e.pm) || 6), pr = Math.max(0, Number(e.pres) || 0), fr = pr / pm, vit = Number(e.vit) || 0, tourne = vit > 0.001, n = Math.round(c01(e.conso) * 3), plein = pr > 0.05;
      remplir(g, "[data-ballon]", -86, 106, 0.08 + 0.84 * c01(fr)); aiguille(g, "p", -8, -64, 13, fr); ecrire(g, '[data-n="bar"]', nf1(pr) + " bar");
      pose(g, '[data-pompe="p0"]', tourne); pose(g, '[data-mot="p0"]', tourne); pose(g, '[data-flux="a"]', tourne); pose(g, '[data-flux="r"]', tourne); pose(g, '[data-flux="d"]', plein && n > 0);
      for (let k = 0; k < 3; k++) { pose(g, `[data-robinet="${k}"]`, k < n); voir(g, `[data-jet="${k}"]`, k < n && plein); }
      const tr = net(M.parametres(pc).transmetteur); if (tr) pose(g, "[data-pt]", !!appareil(tr).alim);
      ecrire(g, '[data-n="conso"]', n ? `${n} robinet${n > 1 ? "s" : ""} ouvert${n > 1 ? "s" : ""}` : "robinets fermés");
      sens(g, "m", r1(-98 + PX * 20) - 18, r1(30 + PY * 20), tourne ? "h" : "");
      if (e.envers) return { txt: "La pompe tourne à l'envers : la pression ne monte pas !", ko: true };
      const v = tourne ? `La pompe tourne${vit < 0.98 ? ` à ${Math.round(vit * 100)} %` : ""}` : "La pompe est à l'arrêt";
      return { txt: `${v} : ${nf1(pr)} bar${n ? (plein ? `, l'eau coule à ${n} robinet${n > 1 ? "s" : ""}` : ", les robinets n'ont plus d'eau") : ""}.`, ko: pr >= pm * 0.98 };
    }
  };

  /* ---------- la chaudière vapeur ---------- */
  SCENES.chaudiere = {
    cadre: [-182, -140, 384, 244],
    dessin(pc) {
      const p = M.parametres(pc), id = esc(pc.id), MQ = etatPo(pc).marques || [];
      let h = sol(-172, 188, 80) + teinte("#7b8794", pave(-66, 30, -46, 80, 10, 38)) + teinte("#7b8794", pave(36, 30, 56, 80, 10, 38));
      // le corps (coupé pour voir dedans) : l'eau, le foyer et sa flamme, les tubes de fumée
      const C = `x="-96" y="-42" width="180" height="76" rx="38"`;
      h += degrade(`ma-gr-${id}`, "v") + `<clipPath id="ma-cl-${id}"><rect ${C}/></clipPath><rect ${C} fill="url(#ma-gr-${id})" class="ma-cyl"/>`
        + `<g clip-path="url(#ma-cl-${id})"><rect x="-96" y="-42" width="180" height="76" class="ma-vap-f"/><rect data-eau-ch x="-96" y="34" width="180" height="0" class="ma-eau-p"/></g>`
        + `<rect x="-90" y="8" width="88" height="18" rx="9" class="ma-foyer"/><path data-flamme d="M-88 17c15 -12 38 -10 60 -1c-20 9 -44 12 -60 1z" class="ma-flamme"/>`
        + [30, 42, 54, 66].map((x) => `<circle cx="${x}" cy="12" r="3.2" class="ma-tube"/>`).join("") + `<rect ${C} class="ma-cyl-c"/>`;
      // le brûleur, devant le foyer
      h += teinte("#3d4652", pave(-144, 2, -102, 30, 4, 28)) + `<circle cx="${r1(-130 + PX * 4)}" cy="${r1(16 + PY * 4)}" r="7" class="ma-ventil"/>`
        + etq2(-120, -26, net(p.bruleur) || "?", "brûleur") + `<text data-n="br" x="-144" y="42" class="ma-tg ma-nom"></text>`;
      // le tube de niveau, ses repères, les électrodes des interrupteurs de niveau (deux au même niveau : l'un sous l'autre)
      h += `<path d="M78 -24H96M79 14H96" class="ma-tuyau f"/><rect x="96" y="-34" width="9" height="54" rx="2" class="ma-glace-n"/><rect data-eau-v x="97.5" y="20" width="6" height="0" class="ma-eau-p"/><text data-n="niv" x="109" y="-40" class="ma-tg ma-ref"></text>`;
      const pris = [];
      MQ.forEach((m, k) => { if (m.g !== "niveau") return; const y = r1(Math.max(-34, Math.min(20, 12 - 36 * c01(m.seuil / 100)))), dy = pris.filter((v) => Math.abs(v - y) < 9).length * 10; pris.push(y);
        h += `<g data-mq="${k}" class="ma-mq"><path d="M105 ${y}H114" class="ma-electrode"/><text x="116" y="${y + dy}" class="ma-tg ma-nom">${esc(m.ref)}</text></g>`; });
      // en haut : la soupape, le manomètre, les mesures (PT, TE) ; la sortie de vapeur ; les pressostats et thermostats sur leur rampe
      h += ligne([[-88, -28, 24], [-88, -50, 24]], "ma-tuyau f") + `<g${at(24)}>${vanneV(-88, -54, 0)}<path d="M-88 -60l-4 -2l8 -3l-8 -3l8 -3l-4 -2" class="ma-ressort"/><path data-jet="soup" class="ma-vapeur" style="display:none" d="M-88 -76v-24"/>`
        + `<text data-n="soup" x="-98" y="-56" class="ma-td ma-nom"></text></g>`;
      h += ligne([[-58, -31.5, 24], [-58, -53, 24]], "ma-tuyau f") + `<g${at(24)}>${cadran(-58, -64, 11, "p")}<text data-n="bar" x="-50" y="-101" class="ma-tm ma-gros"></text></g>`;
      const inst = (x, k, txt, ref) => (ref ? ligne([[x, -31.5, 24], [x, -52, 24]], "ma-tuyau f") + `<g class="ma-instr"${at(24)}><circle cx="${x}" cy="-60" r="8"/><text x="${x}" y="-59.6" class="ma-tm ma-pt">${txt}</text><text x="${x}" y="-75" class="ma-tm ma-ref">${esc(ref)}</text>${k ? `<text data-n="${k}" x="${x}" y="-87" class="ma-tm ma-nom"></text>` : ""}</g>` : "");
      h += inst(-32, "", "PT", net(p.tpression)) + inst(-8, "temp", "TE", net(p.sonde));
      h += tuyau([[18, -34.5, 20], [18, -108, 20], [168, -108, 20]], "v") + clic("vapeur", null, "La vanne de vapeur : en demander plus ou moins", vanneH(126, -108, 20) + zone(126, -108, 20))
        + `<path data-jet="v" class="ma-vapeur" style="display:none" d="M${qq(171, -108, 20)}h14"/><text data-n="vap" x="${r1(168 + PX * 20)}" y="${r1(-122 + PY * 20)}" class="ma-td ma-nom"></text>`;
      const R = MQ.map((m, k) => [m, k]).filter(([m]) => m.g !== "niveau");
      if (R.length) { const xn = 38.5 + 28 * (R.length - 1);
        h += ligne([[38.5, -31, 24], [38.5, -50, 24]], "ma-tuyau f") + (R.length > 1 ? ligne([[38.5, -50, 24], [xn, -50, 24]], "ma-tuyau f") : "");
        R.forEach(([m, k], i) => { const xs = 32 + 28 * i, u = m.g === "pression" ? "bar" : "°C";
          h += `<g data-mq="${k}" class="ma-mq"${at(24)}><rect x="${xs}" y="-60" width="13" height="10" rx="2"/><text x="${xs + 6.5}" y="-68" class="ma-tm ma-ref">${esc(m.ref)}</text><text x="${xs + 6.5}" y="-80" class="ma-tm ma-nom">${nf1(m.seuil)} ${u}</text></g>`; }); }
      // la bâche, la pompe alimentaire et son moteur ; la purge, en bas (on clique dessus)
      h += teinte("#9cc4e4", pave(150, 30, 178, 80, 6, 32)) + `<text x="${r1(164 + PX * 6)}" y="90" class="ma-tm ma-nom">bâche</text>`
        + tuyau([[150, 66, 20], [104, 66, 20], [104, 64, 20]], "as") + tuyau([[104, 46, 20], [104, 40, 20], [56, 40, 20], [56, 32, 20]], "al") + pompeM(104, 56, 20, "p0", "", 9)
        + `<text x="${r1(112 + PX * 20)}" y="80" class="ma-td ma-nom">pompe</text><text x="${r1(115 + PX * 20)}" y="80" class="ma-tg ma-ref">${esc(net(p.pompe) || "—")}</text>`;
      h += tuyau([[-30, 34, 20], [-30, 62, 20]], "pu") + clic("purge", null, "Ouvrir ou fermer la vanne de purge", vanneV(-30, 54, 20) + zone(-30, 54, 20))
        + `<path data-jet="purge" class="ma-jet" style="display:none" d="M${qq(-30, 64, 20)}v14"/><text x="${r1(-18 + PX * 20)}" y="${r1(54 + PY * 20)}" class="ma-tg ma-nom">purge</text><text data-n="purge" x="${r1(-18 + PX * 20)}" y="${r1(65 + PY * 20)}" class="ma-tg ma-nom"></text>`;
      return h + `<text data-n="al" x="-6" y="-10" class="ma-tm ma-alerte"></text>`;
    },
    maj(g, pc, e) {
      const P = M.parametres(pc), pr = Math.max(0, Number(e.pres) || 0), niv = Number(e.niv) || 0, ys = r1(Math.max(-44, Math.min(34, 12 - 36 * niv)));
      const fl = !!e.flamme, pompe = !!e.pompe, conso = c01(e.conso), coule = conso > 0 && pr > 0.05;
      const w = g.querySelector("[data-eau-ch]"); if (w) { w.setAttribute("y", ys); w.setAttribute("height", r1(34 - ys)); }
      const yv = Math.max(-34, Math.min(20, ys)), v = g.querySelector("[data-eau-v]"); if (v) { v.setAttribute("y", yv); v.setAttribute("height", r1(20 - yv)); }
      pose(g, "[data-flamme]", fl); aiguille(g, "p", -58, -64, 11, pr / 16);
      ecrire(g, '[data-n="bar"]', nf1(pr) + " bar"); ecrire(g, '[data-n="niv"]', Math.round(niv * 100) + " %"); ecrire(g, '[data-n="temp"]', Math.round(Number(e.temp) || 0) + " °C");
      ecrire(g, '[data-n="br"]', fl ? "flamme" : e.brDefaut ? "en sécurité !" : e.prevent ? "prébalayage" : "éteint"); pose(g, '[data-n="br"]', !!e.brDefaut, "ma-alerte");
      pose(g, '[data-pompe="p0"]', pompe); pose(g, '[data-mot="p0"]', pompe); pose(g, '[data-flux="al"]', pompe); pose(g, '[data-flux="as"]', pompe);
      pose(g, '[data-flux="v"]', coule); voir(g, '[data-jet="v"]', coule); voir(g, '[data-jet="soup"]', !!e.soupape); voir(g, '[data-jet="purge"]', !!e.purge); pose(g, '[data-flux="pu"]', !!e.purge);
      ecrire(g, '[data-n="vap"]', `vers l'usine : ${Math.round(conso * 100)} %`); ecrire(g, '[data-n="purge"]', e.purge ? "ouverte" : ""); pose(g, '[data-n="purge"]', !!e.purge, "ma-ref");
      ecrire(g, '[data-n="soup"]', e.soupape ? "elle souffle !" : `soupape ${nf1(Number(P.soupape) || Number(e.ps) || 10)} bar`); pose(g, '[data-n="soup"]', !!e.soupape, "ma-alerte");
      (e.marques || []).forEach((m, k) => { pose(g, `[data-mq="${k}"]`, !!m.on); pose(g, `[data-mq="${k}"]`, !!m.verrou, "ko"); });
      ecrire(g, '[data-n="al"]', e.asec ? "elle chauffe sans eau !" : e.noye ? "trop d'eau !" : "");
      const etat = `${nf1(pr)} bar, niveau ${Math.round(niv * 100)} %`;
      if (e.asec) return { txt: `Plus assez d'eau : la chaudière chauffe à sec (${etat}) !`, ko: true };
      if (e.noye) return { txt: `Trop d'eau : la vapeur emporte de l'eau vers l'usine (${etat}).`, ko: true };
      if (e.soupape) return { txt: `La soupape souffle : la pression est trop haute (${nf1(pr)} bar) !`, ko: true };
      if (e.brDefaut) return { txt: "Le brûleur est en sécurité : sa flamme s'est éteinte. Il faut le réarmer.", ko: true };
      if (e.envers) return { txt: "La pompe alimentaire tourne à l'envers : elle ne remplit pas !", ko: true };
      return { txt: (fl ? "Le brûleur chauffe" : e.prevent ? "Prébalayage avant l'allumage" : "Brûleur éteint") + ` : ${etat}${pompe ? " ; la pompe remplit" : ""}.` };
    }
  };

  /* ---------- l'injection de produit ---------- */
  SCENES.injection = {
    cadre: [-176, -122, 362, 214],
    dessin(pc) {
      const p = M.parametres(pc), MQ = etatPo(pc).marques || [];
      let h = sol(-166, 172, 80) + ligne([[-150, -30, 20], [-150, 80, 20]], "ma-pied") + ligne([[50, -30, 20], [50, 80, 20]], "ma-pied");
      h += tuyau([[-166, -34, 20], [68, -34, 20], [68, -80, 20], [104, -80, 20]], "e") + `<text x="-164" y="-50" class="ma-tg ma-nom">eau</text>`;
      // le compteur d'eau, sur la conduite : son cadran, sa lampe qui s'allume à chaque impulsion
      h += teinte("#d4a73b", pave(-126, -46, -94, -22, 10, 30)) + `<g${at(10)}><circle cx="-110" cy="-34" r="7" class="ma-cadran"/></g><circle data-imp cx="${r1(-104 + PX * 20)}" cy="${r1(-46 + PY * 20)}" r="3" class="ma-imp"/>`
        + `<text x="${r1(-110 + PX * 20)}" y="-86" class="ma-tm ma-ref">${esc(net(p.compteur) || "?")}</text><text data-n="vol" x="${r1(-110 + PX * 20)}" y="-75" class="ma-tm ma-nom"></text>`;
      // le point d'injection, la pompe doseuse sur son bidon (on clique sur le bidon pour en mettre un plein)
      h += ligne([[-16, -8, 20], [-16, -34, 20]], "ma-tuyau f") + ligne([[-16, -8, 20], [-16, -34, 20]], "ma-prod", " data-prod");
      h += teinte("#2b6cb0", pave(-34, -8, -2, 8, 10, 30)) + `<circle data-pd cx="${r1(-26 + PX * 10)}" cy="${r1(0 + PY * 10)}" r="3" class="ma-imp b"/>`
        + etq(-34, -2, net(p.pompe) || "?", "pompe doseuse", "d") + `<text data-n="coups" x="-42" y="10" class="ma-td ma-nom"></text>`;
      let bidon = verreFond(-40, 12, 4, 70, 6, 34) + `<g data-ct="b"></g>` + verreAvant(-40, 12, 4, 70, 6, 34);
      MQ.forEach((m, k) => { const y = r1(70 - 58 * c01(m.seuil / 100)); bidon += `<g data-mq="${k}" class="ma-mq"><path d="M${qq(-50, y, 6)}H${r1(-40 + PX * 6)}" class="ma-electrode"/><text x="${r1(-52 + PX * 6)}" y="${r1(y + PY * 6)}" class="ma-td ma-nom">${esc(m.ref)}</text></g>`; });
      bidon += `<text data-n="b" x="${r1(-18 + PX * 6)}" y="${r1(44 + PY * 6)}" class="ma-tm ma-ref"></text>` + `<polygon points="${q(-44, 8, 0)} ${q(8, 8, 0)} ${q(8, 74, 0)} ${q(-44, 74, 0)}" class="ma-zone-clic"/>`;
      h += clic("bidon", 100, "Mettre un bidon plein", bidon);
      // la tour de ruissellement et son bassin
      h += teinte("#c3ccd6", pave(84, -72, 136, 44, 4, 40)) + `<g data-pluie style="display:none">${[96, 108, 120].map((x) => `<path d="M${qq(x, -64, 4)}v104" class="ma-jet"/>`).join("")}</g>`
        + teinte("#4aa3e8", pave(78, 44, 142, 60, 4, 44, "ma-eau")) + `<text x="${r1(118 + PX * 4)}" y="74" class="ma-tm ma-nom">tour de ruissellement</text>`;
      return h + `<text data-n="q" x="184" y="-111" class="ma-td ma-ref"></text><text data-n="dos" x="184" y="-98" class="ma-td ma-nom"></text><text data-n="al" x="${r1(-18 + PX * 6)}" y="83" class="ma-tm ma-alerte"></text>`;
    },
    maj(g, pc, e) {
      const q0 = Number(e.debit) || 0, coule = q0 > 0.01, P = M.parametres(pc), cible = Number(e.cible) || Number(P.cible) || 0, b = c01((Number(e.bidon) || 0) / 100);
      pose(g, '[data-flux="e"]', coule); pose(g, "[data-imp]", !!e.cptOn); pose(g, "[data-pd]", !!e.pompeOn); pose(g, "[data-prod]", !!e.pompeOn); voir(g, "[data-pluie]", coule);
      majContenu(g, "b", -40, 70 - 58 * b, 4, 70, 6, 34, "ma-produit", "#fab005");
      (e.marques || []).forEach((m, k) => pose(g, `[data-mq="${k}"]`, !!m.on));
      ecrire(g, '[data-n="vol"]', `compteur : ${nbFr(e.vol, 3)} m³`); ecrire(g, '[data-n="coups"]', `${e.coups || 0} coup${(e.coups || 0) > 1 ? "s" : ""}`); ecrire(g, '[data-n="b"]', `${Math.round(b * 100)} %`);
      ecrire(g, '[data-n="q"]', `débit ${nbFr(q0, 1)} m³/h`); ecrire(g, '[data-n="dos"]', `dosage ${e.dosage == null ? "—" : nbFr(e.dosage, 1)} mL/m³ (cible ${nbFr(cible, 1)})`);
      const vide = !!e.sec || b <= 0.001;
      ecrire(g, '[data-n="al"]', vide ? "bidon vide !" : "");
      if (vide) return { txt: "Le bidon est vide : la pompe doseuse n'injecte plus de produit !", ko: true };
      if (!coule) return { txt: "Pas d'eau dans la conduite : le compteur ne compte pas, la pompe doseuse attend." };
      return { txt: `L'eau passe à ${nbFr(q0, 1)} m³/h ; ${e.pompeOn ? "la pompe doseuse injecte le produit" : "la pompe doseuse attend la prochaine impulsion du compteur"}.` };
    }
  };

  /* ---------- le silo à drêche ---------- */
  SCENES.silo = {
    cadre: [-194, -138, 368, 248],
    dessin(pc) {
      const p = M.parametres(pc), id = esc(pc.id), F = "-124,-122 -64,-122 -64,4 -88,30 -100,30 -124,4";
      let h = sol(-166, 166, 104) + [[-122, 8], [-66, 8]].map(([x, d]) => ligne([[x, 2, d], [x, 104, d]], "ma-pied")).join("");
      // le silo (coupé pour voir la drêche), le capteur de niveau bas sur le cône
      h += degrade(`ma-gr-${id}`, "h") + `<clipPath id="ma-cl-${id}"><polygon points="${F}"/></clipPath><polygon points="${F}" fill="url(#ma-gr-${id})" class="ma-cyl"/>`
        + `<g clip-path="url(#ma-cl-${id})"><rect data-dreche x="-124" y="30" width="60" height="0" class="ma-dreche"/></g><polygon points="${F}" class="ma-cyl-c"/><text data-n="niv" x="-94" y="-106" class="ma-tm ma-gros"></text>`;
      if (net(p.bas)) h += `<g data-f="bas" class="ma-fdc"><rect x="-70" y="10" width="9" height="8" rx="2"/>${etq(-57, 14, net(p.bas), "niveau bas", "g")}</g>`;
      // la vis d'extraction : son tube, son hélice qui avance, son moteur, le capteur de rotation
      let hel = ""; for (let x = -118; x <= 50; x += 12) hel += `M${x} 46L${x + 6} 34`;
      h += teinte("#9aa5b1", pave(-104, 34, 38, 46, 8, 32)) + `<clipPath id="ma-cv-${id}"><rect x="-104" y="34" width="142" height="12"/></clipPath><g${at(8)}><g clip-path="url(#ma-cv-${id})"><path data-helice d="${hel}" class="ma-helice"/></g></g>`
        + `<path d="M${qq(-104, 40, 20)}H${r1(-118 + PX * 20)}" class="ma-arbre"/>` + moteurM(r1(-126 + PX * 20), r1(40 + PY * 20), 8, "v") + etq(-128, 34, net(p.vis) || "?", "vis", "d");
      // le capteur de rotation donne une impulsion par tour : on compte les tours à côté de lui
      h += net(p.rotation) ? `<g data-f="rot" class="ma-fdc"><rect x="-118" y="44" width="9" height="7" rx="2"/><text x="-122" y="50" class="ma-td"><tspan class="ma-ref">${esc(net(p.rotation))}</tspan><tspan data-n="tours" class="ma-nom" dx="4"></tspan></text></g>`
        : `<text data-n="tours" x="-128" y="48" class="ma-td ma-nom"></text>`;
      // la goulotte, la vanne guillotine et son vérin, ses deux fins de course
      h += teinte("#b4bcc5", pave(24, 46, 40, 64, 10, 30)) + `<g${at(16)}><rect data-lame x="22" y="60" width="18" height="4" class="ma-lame"/></g>` + teinte("#c3ccd6", pave(46, 56, 72, 66, 14, 26))
        + ligne([[40, 61, 16], [46, 61, 16]], "ma-tige") + etq(r1(80 + PX * 20), 36, net(p.vanne) || "?", "vanne", "m");
      if (net(p.fermee)) h += `<g data-f="fe" class="ma-fdc"><rect x="8" y="50" width="8" height="7" rx="2"/>${etq(4, 54, net(p.fermee), "fermée", "d")}</g>`;
      if (net(p.ouverte)) h += `<g data-f="ou" class="ma-fdc"><rect x="90" y="42" width="8" height="7" rx="2"/>${etq(102, 49, net(p.ouverte), "ouverte", "g")}</g>`;
      // la remorque, sous la goulotte (on clique pour la faire venir ou partir), son détecteur ; la drêche tombée par terre
      const rem = `<g data-rem>${teinte("#2f9e44", pave(-6, 76, 76, 94, 6, 46))}<g${at(6)}><rect data-charge x="-5" y="94" width="80" height="0" class="ma-dreche"/><text data-n="kg" x="35" y="86" class="ma-tm ma-plaque"></text></g>`
        + [8, 60].map((x) => `<circle cx="${x}" cy="98" r="7" class="ma-roue"/><circle cx="${x}" cy="98" r="2.2" class="ma-moyeu"/>`).join("") + ligne([[-6, 90, 26], [-22, 94, 26]], "ma-tige") + `</g>`
        + `<g data-sans style="display:none"><polygon points="${q(-6, 76, 6)} ${q(76, 76, 6)} ${q(76, 94, 6)} ${q(-6, 94, 6)}" class="ma-absent"/><text x="${r1(35 + PX * 6)}" y="${r1(86 + PY * 6)}" class="ma-tm ma-nom" style="font-size:9.5px">pas de remorque</text></g>`;
      h += clic("remorque", null, "Une remorque arrive, ou repart avec sa charge", rem + `<polygon points="${q(-10, 66, 0)} ${q(80, 66, 0)} ${q(80, 108, 0)} ${q(-10, 108, 0)}" class="ma-zone-clic"/>`);
      if (net(p.remorque)) h += `<g data-f="rm" class="ma-fdc"><rect x="-24" y="96" width="9" height="8" rx="2"/>${etq(-28, 101, net(p.remorque), "", "d")}</g>`;
      h += `<path data-tas d="M${qq(16, 104, 4)}q16 -14 32 0z" class="ma-dreche" style="display:none"/><path data-chute d="M${qq(32, 66, 20)}V${r1(104 + PY * 20)}" class="ma-chute" style="display:none"/>`;
      return h + `<text data-n="al" x="${r1(30 + PX * 20)}" y="-50" class="ma-tm ma-alerte"></text>`;
    },
    maj(g, pc, e) {
      const niv = c01(e.niv), r = c01(e.r), tourne = !!e.tourne, ouvre = r > 0.04, rm = !!e.remorque, kg = Math.round(Number(e.charge) || 0), kgT = kg.toLocaleString("fr-FR");
      remplir(g, "[data-dreche]", -122, 152, niv); ecrire(g, '[data-n="niv"]', Math.round(niv * 100) + " %");
      const hel = g.querySelector("[data-helice]"); if (hel) hel.setAttribute("transform", `translate(${r1(((Number(e.tour) || 0) % 1) * 12)} 0)`);
      const lame = g.querySelector("[data-lame]"); if (lame) lame.setAttribute("transform", `translate(${r1(r * 20)} 0)`);
      pose(g, '[data-mot="v"]', tourne); pose(g, '[data-f="bas"]', niv >= 0.1); pose(g, '[data-f="rot"]', tourne && ((Number(e.tour) || 0) % 1) < 0.5);
      pose(g, '[data-f="fe"]', r <= 0.04); pose(g, '[data-f="ou"]', r >= 0.96); pose(g, '[data-f="rm"]', rm);
      voir(g, "[data-rem]", rm); voir(g, "[data-sans]", !rm); voir(g, "[data-chute]", tourne && ouvre && niv > 0.001); voir(g, "[data-tas]", !!e.sol);
      const ch = g.querySelector("[data-chute]"); if (ch) ch.setAttribute("d", `M${qq(32, 66, 20)}V${r1((rm ? 77 : 104) + PY * 20)}`);   // dans la remorque, ou par terre
      remplir(g, "[data-charge]", 80, 14, kg / 2000);
      ecrire(g, '[data-n="kg"]', `${kgT} kg`); ecrire(g, '[data-n="tours"]', `${e.tours || 0} tour${(e.tours || 0) > 1 ? "s" : ""}`);
      ecrire(g, '[data-n="al"]', e.sol ? "la drêche tombe par terre !" : e.force ? "la vis force !" : "");
      if (e.sol) return { txt: "La drêche tombe par terre : il n'y a pas de remorque sous la goulotte !", ko: true };
      if (e.force) return { txt: "La vis force : la drêche bourre (la vanne est-elle ouverte ?).", ko: true };
      if (tourne && ouvre) return { txt: `La vis tourne, la vanne est ouverte : la remorque se remplit (${kgT} kg).` };
      if (tourne) return { txt: "La vis tourne, mais la vanne est fermée." };
      if (ouvre) return { txt: "La vanne est ouverte, la vis est à l'arrêt." };
      return { txt: niv < 0.02 ? "Le silo est vide." : `Silo plein à ${Math.round(niv * 100)} % ; ${rm ? `remorque : ${kgT} kg` : "pas de remorque"}.` };
    }
  };

  /* ---------- la station de pompage du labo (SPBE-C), comme le vrai banc (sa photo, son synoptique) : le châssis jaune sur
     roulettes ; en haut, la cuve transparente en deux (le réservoir à gauche, le bassin de reprise à droite, chacun avec ses
     électrodes) ; dessous, les vannes V1, V2, V3, qui tombent dans le puits d'exhaure ; en bas, les trois pompes ; derrière,
     les tuyaux qui remontent (P1 vers le bassin, avec son clapet C1, son manomètre, l'élément démontable ; P2 et P3 vers le
     réservoir, par C2, C3, puis le clapet anti-siphon C4) ; à droite, le coffret de confinement ---------- */
  // les réserves : x0, y0, x1, y1, profondeur avant, arrière
  const SPBE_G = { puits: [-168, -40, -50, 10, 8, 28], res: [-168, -128, -78, -72, 8, 40], bassin: [-78, -128, 12, -72, 8, 40] };
  const SPBE_P = { p1: [-150, "P2"], p2: [-100, "P3"], p0: [-4, "P1"] };   // les pompes (x ; à la profondeur 22, l'axe à y = 76)
  const SPBE_V = [["v1", -160, "V1"], ["v2", -120, "V2"], ["v3", -60, "V3"]];   // les vannes (x ; à la profondeur 16, au milieu y = -53)
  const levierV = (x, y, p, ouv) => `M${qq(x, y, p)}L${ouv ? qq(x, y - 11, p) : qq(x + 11, y, p)}`;   // la poignée rouge : le long du tuyau = ouverte
  SCENES.spbe = {
    cadre: [-192, -175, 402, 295],
    dessin(pc) {
      const p = M.parametres(pc), J = "#f0b90b", B = "#ece4cf", tn = (L, k) => ligne(L, "ma-tuyau noir", k ? ` data-tuyau="${k}"` : "") + ligne(L, "ma-flux", k ? ` data-flux="${k}"` : "");
      const face = (x0, y0, x1, y1, pp, cls, st) => `<polygon points="${q(x0, y0, pp)} ${q(x1, y0, pp)} ${q(x1, y1, pp)} ${q(x0, y1, pp)}" class="${cls}"${st ? ` style="${st}"` : ""}/>`;
      const clapet = (x, y, pp, nom, a) => `<g${at(pp)}><circle cx="${x}" cy="${y}" r="5" class="ma-clapet"/><path d="M${x - 3.5} ${y - 3.5}L${x + 3.5} ${y + 3.5}" class="ma-tige"/><text x="${a === "g" ? x - 8 : x + 8}" y="${y}" class="ma-t${a === "g" ? "d" : "g"} ma-nom">${nom}</text></g>`;
      let h = sol(-188, 182, 108, -2, 52);
      // le châssis, derrière : les pieds du fond, la barre du bas au fond, le panneau beige derrière les vannes
      h += teinte(J, pave(-186, 16, -180, 104, 42, 48) + pave(172, 16, 178, 104, 42, 48) + pave(-186, 98, 178, 104, 42, 48));
      h += face(-172, -66, 16, 10, 46, "ma-s", `--c:${B}`);
      // derrière la cuve et le puits : ce qui remonte (P2-P3 vers le réservoir, P1 vers le bassin) et la sortie du bassin vers P2, P3
      h += tn([[-40, -72, 38], [-40, 94, 38], [-150, 94, 38]], "a23") + tn([[-100, 94, 38], [-100, 88, 22]], "a23") + tn([[-150, 94, 38], [-150, 88, 22]], "a23");
      // le plateau jaune (les tuyaux le traversent) ; la plaque sous les pompes
      h += teinte(J, pave(-186, 10, 178, 16, 4, 48)) + teinte("#adb5bd", pave(-170, 88, 34, 92, 12, 36));
      h += tn([[-100, 48, 22], [-100, 42, 34], [-100, -122, 34], [-114, -122, 18], [-114, -88, 18]], "p12")
        + tn([[-4, 66, 22], [-4, 46, 22], [-18, 40, 34], [-18, -122, 34], [-32, -122, 18], [-32, -88, 18]], "p0");
      h += face(-186, 10, 178, 16, 4, "ma-s", `--c:${J}`);   // le devant du plateau repasse devant les tuyaux
      // l'élément démontable (deux brides), le manomètre, le clapet C4 (anti-siphon) : sur ce qui remonte
      h += `<g${at(34)}>` + [-4, -26].map((y) => `<rect x="-24" y="${y - 2}" width="12" height="4" rx="1" class="ma-bride"/>`).join("")
        + `<path d="M-18 -50H-5" class="ma-tuyau noir"/>${cadran(3, -50, 7.5, "m1")}<text x="14" y="-50" class="ma-tg ma-nom ma-lis">manomètre</text>`
        + `<text x="-9" y="-20" class="ma-tg ma-nom ma-lis" style="font-size:8.5px">élément</text><text x="-9" y="-11" class="ma-tg ma-nom ma-lis" style="font-size:8.5px">démontable</text></g>`;
      h += clapet(-100, 30, 34, "C4", "d");
      // le support de la cuve, puis la cuve en deux : le réservoir, le bassin de reprise (on voit l'eau, les électrodes, les tuyaux)
      h += teinte(B, pave(-172, -72, 16, -66, 6, 42));
      for (const k of ["res", "bassin"]) { const [x0, y0, x1, y1, p0, p1] = SPBE_G[k]; h += verreFond(x0, y0, x1, y1, p0, p1) + `<g data-ct="${k}"></g>`; }
      h += tn([[-100, -72, 34], [-100, -122, 34], [-114, -122, 18], [-114, -88, 18]], "p12") + tn([[-18, -72, 34], [-18, -122, 34], [-32, -122, 18], [-32, -88, 18]], "p0")
        + `<path data-jet="r" class="ma-jet" style="display:none" d="M${qq(-114, -86, 18)}v9"/><path data-jet="p0" class="ma-jet" style="display:none" d="M${qq(-32, -86, 18)}v9"/>`;
      // les électrodes des relais de niveau, comme sur le synoptique : NRH, NRI, NRB à gauche du réservoir (leur nom dehors, à
      // gauche) ; NBH, NBB à droite du bassin (leur nom dehors, à droite) ; la plus longue du côté de la cuve, pour qu'aucun nom
      // ne croise une électrode
      let noms = "";
      [["rh", "NRH", -162, "res", 0.8, "g"], ["ri", "NRI", -156, "res", 0.5, "g"], ["rb", "NRB", -150, "res", 0.2, "g"], ["bb", "NBB", 0, "bassin", 0.2, "d"], ["bh", "NBH", 6, "bassin", 0.8, "d"]].forEach(([k, nom, x, c, L, cote]) => {
        const [x0, y0, x1, y1] = SPBE_G[c], ye = r1(y1 - L * (y1 - y0)), xt = cote === "g" ? x0 - 3 : x1 + 26;
        h += `<g data-el="${k}" class="ma-fdc">${ligne([[x, y0, 12], [x, ye, 12]], "ma-electrode")}<circle cx="${r1(x + PX * 12)}" cy="${r1(ye + PY * 12)}" r="2" class="ma-axe"/>`
          + `<path d="M${qq(x, ye, 12)}L${qq(xt, ye, 8)}" class="ma-fil" style="stroke-dasharray:1.5 2"/></g>`;
        noms += `<text data-el="${k}" x="${r1(xt + (cote === "g" ? -2 : 2) + PX * 8)}" y="${r1(ye + PY * 8)}" class="ma-fdc ma-t${cote === "g" ? "d" : "g"} ma-nom">${nom}</text>`;
      });
      for (const k of ["res", "bassin"]) { const [x0, y0, x1, y1, p0, p1] = SPBE_G[k]; h += verreAvant(x0, y0, x1, y1, p0, p1); }
      h += noms;
      h += `<path d="M${qq(-104, -128, 24)}v-5h16v5" class="ma-anse"/>`;
      // le nom et le niveau de chaque réserve, au-dessus de la cuve
      h += `<text x="-109" y="-166" class="ma-tm ma-nom">réservoir</text><text data-n="res" x="-109" y="-154" class="ma-tm ma-gros"></text>`
        + `<text x="-19" y="-166" class="ma-tm ma-nom">bassin de reprise</text><text data-n="bassin" x="-19" y="-154" class="ma-tm ma-gros"></text>`;
      // les vannes (on clique dessus) : V1, V2 sous le réservoir (les utilisateurs), V3 sous le bassin ; elles tombent dans le puits.
      // La poignée rouge : en travers du tuyau, fermée ; le long du tuyau, ouverte (comme les vraies)
      SPBE_V.forEach(([k, x, nom], i) => {
        h += tn([[x, -66, 16], [x, -53, 16]], k) + ligne([[x, -53, 16], [x, -40, 16]], "ma-tuyau noir") + ligne([[x, -53, 16], [x, -40, 16]], "ma-flux", ` data-flux="ret" data-r="${i + 1}"`);
        h += clic("vanne", k, `Ouvrir ou fermer ${nom}`, vanneV(x, -53, 16, k) + `<path data-levier="${k}" class="ma-lev-v" d="${levierV(x, -53, 16, false)}"/>` + zone(x, -53, 16, 19))
          + `<text x="${r1(x - 9 + PX * 16)}" y="${r1(-53 + PY * 16)}" class="ma-td ma-ref">${nom}</text>`;
      });
      // le puits d'exhaure (coupé pour voir l'eau), sa poignée ; V4 : la vidange (pas commandée ici)
      { const [x0, y0, x1, y1, p0, p1] = SPBE_G.puits; h += verreFond(x0, y0, x1, y1, p0, p1) + `<g data-ct="puits"></g>` + verreAvant(x0, y0, x1, y1, p0, p1)
          + `<path d="M${qq(-118, -40, 18)}v-5h16v5" class="ma-anse"/>` + `<text data-n="puits" x="${r1(-109 + PX * 8)}" y="${r1(-20 + PY * 8)}" class="ma-tm ma-gros ma-sur"></text><text x="${r1(-109 + PX * 8)}" y="${r1(-6 + PY * 8)}" class="ma-tm ma-nom ma-sur">puits d'exhaure</text>`; }
      h += `<g><title>V4 : la vidange du puits (elle reste fermée ici)</title>${ligne([[-160, 10, 18], [-160, 32, 18]], "ma-tuyau noir")}${vanneV(-160, 24, 18)}<text x="${r1(-151 + PX * 18)}" y="${r1(30 + PY * 18)}" class="ma-tg ma-ref">V4</text></g>`;
      // les pompes, en bas : P1 aspire dans le puits ; P2, P3 dans le bassin ; leurs clapets C1, C2, C3 ; P2 et P3 se rejoignent
      h += tn([[-56, 10, 22], [-56, 76, 22], [-14, 76, 22]], "p0a");
      h += tn([[-150, 66, 22], [-150, 48, 22], [-100, 48, 22]], "p1") + tn([[-100, 66, 22], [-100, 48, 22]], "p2");
      h += clapet(-150, 57, 22, "C2", "d") + clapet(-100, 57, 22, "C3", "d") + clapet(-4, 56, 22, "C1", "d");
      for (const [k, [x, nom]] of Object.entries(SPBE_P)) {
        const ref = net(p[{ p0: "pompe1", p1: "pompe2", p2: "pompe3" }[k]]);
        h += pompeM(x, 76, 22, k, ref) + `<text x="${r1(x + PX * 22)}" y="${r1(93 + PY * 22)}" class="ma-tm ma-ref ma-lis">${nom}</text>`;
      }
      h += `<text data-n="sec0" x="${r1(18 + PX * 22)}" y="${r1(36 + PY * 22)}" class="ma-tm ma-alerte ma-sur"></text><text data-n="sec1" x="${r1(-115 + PX * 22)}" y="${r1(35 + PY * 22)}" class="ma-tm ma-alerte ma-sur"></text>`;
      // le coffret de confinement, à droite (son armoire est dessinée à côté de la machine) ; le tapis noir devant
      h += face(80, 10, 174, 10, 4, "ma-tapis") + `<polygon points="${q(80, 10, 4)} ${q(174, 10, 4)} ${q(174, 10, 18)} ${q(80, 10, 18)}" class="ma-tapis"/>`;
      h += `<g><title>Le coffret de confinement : ses boutons et son automate sont dans l'armoire, à côté</title>` + teinte("#ece6d6", pave(80, -124, 174, 10, 18, 44))
        + teinte("#e03131", pave(174, -116, 179, -104, 26, 34)) + `<g${at(18)}>`
        + `<circle cx="91" cy="-112" r="5.5" fill="#fab005" stroke="#1f2d3d" stroke-width=".8"/><circle cx="91" cy="-112" r="3.4" fill="#e03131"/>`
        + `<rect x="104" y="-120" width="52" height="16" rx="1" fill="#fff" stroke="#868e96" stroke-width=".7"/>` + [114, 130, 146].map((x, i) => `<circle cx="${x}" cy="-110" r="2.2" fill="${["#e8590c", "#f8f9fa", "#2fb344"][i]}" stroke="#495057" stroke-width=".6"/>`).join("")
        + `<rect x="88" y="-96" width="78" height="62" rx="1.5" fill="#2b3a4d" stroke="#495057" stroke-width="1.5"/><rect x="91" y="-93" width="72" height="56" fill="#c3cad2" fill-opacity=".9"/>`
        + [-86, -70, -54, -42].map((y, r) => `<path d="M92 ${y}H162" stroke="#868e96" stroke-width="2"/>` + [0, 1, 2, 3, 4].slice(0, [4, 5, 3, 4][r]).map((i) => `<rect x="${96 + i * 13 + (r === 1 && i === 1 ? 0 : 0)}" y="${y - 5}" width="${r === 1 && i === 1 ? 24 : 9}" height="10" rx="1" fill="${r === 1 && i === 1 ? "#e9ecef" : "#f1f3f5"}" stroke="#6b7682" stroke-width=".6"/>`).join("")).join("")
        + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${92 + i * 14.2}" cy="-24" r="3.4" fill="#2f9e44" stroke="#1f2d3d" stroke-width=".7"/><circle cx="${92 + i * 14.2}" cy="-12" r="3.4" fill="#212529" stroke="#495057" stroke-width=".7"/>`).join("")
        + `<rect x="168" y="-82" width="3" height="10" rx="1" fill="#212529"/><rect x="168" y="-26" width="3" height="10" rx="1" fill="#212529"/></g></g>`;
      // devant : les roulettes du fond, les pieds, la barre du bas, le poteau du milieu, les roulettes de devant
      const roulette = (x, pp) => `<g${at(pp)} class="ma-roulette"><path d="M${x - 3} 104h6l-1 4h-4z" class="f"/><circle cx="${x}" cy="111" r="5"/><circle cx="${x}" cy="111" r="1.6" class="a"/></g>`;
      h += roulette(-183, 46) + roulette(175, 46);
      h += teinte(J, pave(54, 16, 60, 98, 4, 10) + pave(-186, 16, -180, 104, 4, 10) + pave(172, 16, 178, 104, 4, 10) + pave(-186, 98, 178, 104, 4, 10));
      h += roulette(-183, 6) + roulette(175, 6);
      return h + `<text data-n="al" x="${r1(-33 + PX * 8)}" y="${r1(-112 + PY * 8)}" class="ma-tm ma-alerte ma-sur"></text><text data-n="env" x="119" y="58" class="ma-tm ma-alerte"></text>`;
    },
    maj(g, pc, e) {
      const N = { puits: c01(e.puits), bassin: c01(e.bassin), res: c01(e.res) }, P = e.pompes || [], V = { v1: !!e.v1, v2: !!e.v2, v3: !!e.v3 }, sec = e.aSec || [];
      for (const [k, [x0, y0, x1, y1, p0, p1]] of Object.entries(SPBE_G)) { majContenu(g, k, x0, y1 - N[k] * (y1 - y0), x1, y1, p0, p1, "ma-eau", "#4aa3e8"); ecrire(g, `[data-n="${k}"]`, Math.round(N[k] * 100) + " %"); }
      [["bb", "bassin", 0.2], ["bh", "bassin", 0.8], ["rb", "res", 0.2], ["ri", "res", 0.5], ["rh", "res", 0.8]].forEach(([k, c, L]) => pose(g, `[data-el="${k}"]`, N[c] >= L));
      [0, 1, 2].forEach((k) => { const on = !!P[k]; pose(g, `[data-pompe="p${k}"]`, on); pose(g, `[data-mot="p${k}"]`, on); pose(g, `[data-flux="p${k}"]`, on); });
      pose(g, '[data-flux="p0a"]', !!P[0]); pose(g, '[data-flux="a23"]', !!(P[1] || P[2])); pose(g, '[data-flux="p12"]', !!(P[1] || P[2]));
      voir(g, '[data-jet="p0"]', !!P[0] && !sec[0]); voir(g, '[data-jet="r"]', !!(P[1] || P[2]) && !((sec[1] || !P[1]) && (sec[2] || !P[2])));
      SPBE_V.forEach(([k, x], i) => { const coule = V[k] && (k === "v3" ? N.bassin : N.res) > 0.002, lv = g.querySelector(`[data-levier="${k}"]`);
        pose(g, `[data-vanne="${k}"]`, V[k], "ouverte"); pose(g, `[data-flux="${k}"]`, coule); pose(g, `[data-flux="ret"][data-r="${i + 1}"]`, coule);
        if (lv && lv.dataset.o !== String(V[k])) { lv.dataset.o = String(V[k]); lv.setAttribute("d", levierV(x, -53, 16, V[k])); } });
      aiguille(g, "m1", 3, -50, 7.5, P[0] ? (sec[0] ? 0.08 : 0.62) : 0);   // le manomètre au refoulement de P1
      ecrire(g, '[data-n="sec0"]', sec[0] ? "à sec !" : ""); ecrire(g, '[data-n="sec1"]', sec[1] || sec[2] ? "à sec !" : "");
      ecrire(g, '[data-n="al"]', e.deborde ? "le bassin déborde !" : ""); ecrire(g, '[data-n="env"]', e.envers ? "pompe à l'envers !" : "");
      const qui = P.map((on, k) => (on ? "P" + (k + 1) : "")).filter(Boolean), niv = `bassin ${Math.round(N.bassin * 100)} %, réservoir ${Math.round(N.res * 100)} %`;
      if (e.deborde) return { txt: "Le bassin de reprise déborde : l'eau coule par terre !", ko: true };
      const s = sec.map((x, k) => (x ? "P" + (k + 1) : "")).filter(Boolean);
      if (s.length) return { txt: `${s.join(" et ")} tourne${s.length > 1 ? "nt" : ""} à sec : il faut l'arrêter !`, ko: true };
      if (e.envers) return { txt: "Une pompe tourne à l'envers : elle remonte très mal l'eau.", ko: true };
      return { txt: `${qui.length ? `${qui.join(" et ")} pompe${qui.length > 1 ? "nt" : ""}` : "Aucune pompe ne tourne"} : ${niv}.` };
    }
  };

  /* ---------- la salle de spectacle du labo (3SA), en coupe sur sa longueur : les gradins et le public à gauche, la scène à
     droite ; sur le toit, le caisson du soufflage (son moteur, les résistances du chauffage) et celui de l'extraction ---------- */
  const SAL = { X0: -122, X1: 112, Y0: -56, Y1: 50, P: 40 };   // l'intérieur de la salle (le mur du fond à la profondeur P)
  const listeRefs = (t, n) => String(t || "").split(/[,;\s]+/).filter(Boolean).slice(0, n);
  SCENES.salle = {
    cadre: [-190, -124, 380, 224],
    dessin(pc) {
      const p = M.parametres(pc), { X0, X1, Y0, Y1, P } = SAL, lum = listeRefs(p.eclairage, 4), chauf = listeRefs(p.chauffage, 4);
      let h = sol(-186, 186, Y1 + 8) + teinte("#c8a27a", pave(X0 - 8, Y1, X1 + 8, Y1 + 8, 0, P));   // le sol dehors, la dalle
      // le mur du fond, le mur de gauche (coupé : on voit sa face intérieure), la scène et le rideau du fond de scène
      h += `<polygon points="${q(X0, Y0, P)} ${q(X1, Y0, P)} ${q(X1, Y1, P)} ${q(X0, Y1, P)}" class="ma-mur f"/>` + teinte("#b8b0a4", pave(X0 - 8, Y0 - 8, X0, Y1 + 8, 0, P));
      h += `<polygon points="${q(34, -44, P - 1)} ${q(X1, -44, P - 1)} ${q(X1, 26, P - 1)} ${q(34, 26, P - 1)}" class="ma-rideau"/>`
        + teinte("#8d6e63", pave(28, 26, X1, Y1, 0, P)) + `<text x="70" y="42" class="ma-tm ma-blanc">scène</text>`;
      // le thermomètre de la salle (la sonde PT100 et son transmetteur), sur le mur du fond ; la température, en grand
      h += `<g${at(P)}><rect x="-70.5" y="-40" width="9" height="44" rx="4.5" class="ma-thermo"/><rect data-th x="-68" y="4" width="4" height="0" class="ma-thermo-r"/><circle cx="-66" cy="10" r="7" class="ma-thermo-b"/>`
        + `<text data-n="temp" x="-56" y="-20" class="ma-tg ma-gros ma-sur ma-fonce"></text><text x="-56" y="-7" class="ma-tg ma-sur"><tspan class="ma-ref ma-fonce">${esc(net(p.transmetteur) || "")}</tspan><tspan class="ma-nom ma-fonce" dx="4">dans la salle</tspan></text></g>`;   // entre deux lampes (sous l'une d'elles, son haut était caché) ; le repère loin des têtes du public ; ma-fonce : sur le mur clair, lisible aussi en sombre
      // les lampes, qui pendent du plafond
      const LX = [[-10], [-70, 60], [-80, -10, 60], [-90, -30, 30, 90]][Math.max(0, lum.length - 1)];
      lum.forEach((r, k) => { const x = LX[k]; h += ligne([[x, Y0, 20], [x, -50, 20]], "ma-fil") + `<g data-lum="${k}" class="ma-lum"${at(20)}><circle cx="${x}" cy="-44" r="16" class="h"/><circle cx="${x}" cy="-44" r="6" class="b"/></g>`; });
      // le BAES, au-dessus de la porte de la salle (sur le mur du fond, à gauche) : vert quand il éclaire
      // (plus bas que les lampes : à y = −50, le toit le cachait)
      if (net(p.baes)) h += `<g${at(P)}><rect data-baes x="-116" y="-24" width="20" height="9" rx="1.5" class="ma-baes"/><text x="-92" y="-16" class="ma-tg ma-nom ma-fonce">${esc(net(p.baes))}</text></g>`;
      // les gradins et le public : 5 rangs de 4 places (une personne = 10 spectateurs), tournés vers la scène ; le premier rang se
      // remplit d'abord. On clique dessus pour faire entrer ou sortir le public.
      let pub = "";
      for (let r = 0; r < 4; r++) pub += teinte("#c9c2b8", pave(-112 + 28 * r, Y1 - 6 * (4 - r), -84 + 28 * r, Y1, 0, P));
      for (let j = 3; j >= 0; j--) for (let r = 0; r < 5; r++) {
        const x = -112 + 28 * r, y = Y1 - 6 * (4 - r), pp = 5 + 9 * j, k = 4 * (4 - r) + j;
        pub += teinte("#a61e4d", pave(x + 6, y - 15, x + 9, y, pp, pp + 6))
          + `<g data-tete="${k}" style="display:none"${at(pp + 3)}><rect x="${x + 9}" y="${y - 18}" width="8" height="13" rx="3" class="ma-habit"/><circle cx="${x + 13.5}" cy="${y - 22.5}" r="4.8" class="ma-tete"/></g>`
          + teinte("#a61e4d", pave(x + 9, y - 6, x + 20, y - 3, pp, pp + 6));
      }
      h += clic("public", null, "Faire entrer ou sortir le public (vide, à moitié, pleine)", pub + `<rect x="-114" y="-10" width="160" height="62" class="ma-zone-clic"/>`);
      // l'air soufflé, qui sort du plafond (orange quand il est chauffé)
      h += [-100, -80].map((x) => `<path data-air="s" class="ma-air" style="display:none" d="M${qq(x, Y0 + 1, 20)}v32"/>`).join("");
      // le toit, le mur de droite (coupés)
      h += teinte("#c3ccd6", pave(X0 - 8, Y0 - 8, X1 + 8, Y0, 0, P)) + teinte("#b8b0a4", pave(X1, Y0, X1 + 8, Y1 + 8, 0, P));
      // sur le toit : le soufflage (son moteur, les résistances), l'extraction (son moteur deux vitesses, l'air qui sort : un jet en PV, trois en GV)
      h += teinte("#ced4da", pave(-110, -84, -40, -64, 8, 30)) + moteurM(r1(-96 + PX * 8), r1(-74 + PY * 8), 7, "s");
      chauf.forEach((r, k) => { const x = -78 + 11 * k; let z = ""; for (let i = 0; i <= 6; i++) z += (i ? "L" : "M") + qq(x + (i % 2 ? 3 : -3), -81 + 2.2 * i, 8); h += `<path data-r="${k}" d="${z}" class="ma-resist"/>`; });
      h += `<text x="${r1(-110 + PX * 8)}" y="${r1(-112 + PY * 8)}" class="ma-tg"><tspan class="ma-ref">${esc(net(p.soufflage) || "?")}</tspan><tspan class="ma-nom" dx="4">soufflage</tspan></text>`
        + (chauf.length ? `<text x="${r1(-110 + PX * 8)}" y="${r1(-101 + PY * 8)}" class="ma-tg ma-nom">chauffage ${chauf.map(esc).join(" ")}</text>` : "");
      h += teinte("#9aa5b1", pave(10, -80, 40, -64, 8, 30)) + moteurM(r1(52 + PX * 8), r1(-72 + PY * 8), 7, "x")
        + [[25, 1], [17, 2], [33, 2]].map(([x, k]) => `<path data-air="x${k}" class="ma-air" style="display:none" d="M${qq(x, -82, 19)}v-20"/>`).join("")
        + `<text x="${r1(64 + PX * 8)}" y="${r1(-97 + PY * 8)}" class="ma-tg"><tspan class="ma-ref">${esc(net(p.extraction) || "?")}</tspan><tspan class="ma-nom" dx="4">extraction</tspan></text>`
        + `<text data-n="vit" x="${r1(64 + PX * 8)}" y="${r1(-86 + PY * 8)}" class="ma-tg ma-nom"></text>`;
      h += `<text data-n="al" x="-26" y="91" class="ma-tg ma-alerte"></text><text data-n="ext" x="-186" y="-96" class="ma-tg ma-nom"></text>`;
      // en bas : le public ; le pupitre opérateur (ce que lit l'automate, la consigne)
      h += `<text data-n="pub" x="${X0 - 8}" y="78" class="ma-tg ma-nom"></text><text data-n="lux" x="${X0 - 8}" y="91" class="ma-tg ma-nom"></text>`   // l'éclairement sous le public : à droite, il touchait « pupitre »
        + `<text x="84" y="78" class="ma-td ma-nom">pupitre</text>` + clic("mode", null, "Le pupitre opérateur : sa touche Spectacle lance la simulation du spectacle (ou revient au mode manuel)",
          `<rect x="90" y="62" width="96" height="32" rx="3" class="ma-ecran"/><text data-n="lu" x="95" y="71.5" class="ma-ecran-t"></text><text data-n="cons" x="95" y="84.5" class="ma-ecran-t"></text>`);
      return h;
    },
    maj(g, pc, e) {
      const t = Number(e.temp), cons = Math.round(Number(e.consigne) || 0), pub = Math.max(0, Math.min(200, Math.round(Number(e.public) || 0))), v = e.vitesse || "arret";
      const souf = !!e.souffle, ch = c01(e.chauffe), fT = (x) => (Number.isFinite(x) ? nf1(x) + " °C" : "—");
      remplir(g, "[data-th]", -38, 42, (Number.isFinite(t) ? t : 0) / 40); ecrire(g, '[data-n="temp"]', fT(t));
      const n = Math.round(pub / 10); for (let k = 0; k < 20; k++) voir(g, `[data-tete="${k}"]`, k < n);
      ecrire(g, '[data-n="pub"]', pub ? `${pub} spectateur${pub > 1 ? "s" : ""}` : "salle vide");
      pose(g, '[data-mot="x"]', v !== "arret"); voir(g, '[data-air="x1"]', v !== "arret"); voir(g, '[data-air="x2"]', v === "gv");
      ecrire(g, '[data-n="vit"]', v === "gv" ? "grande vitesse" : v === "pv" ? "petite vitesse" : "arrêtée");
      pose(g, '[data-mot="s"]', souf); voir(g, '[data-air="s"]', souf); pose(g, '[data-air="s"]', souf && ch > 0, "chaud");
      const nr = g.querySelectorAll("[data-r]").length, on = Math.round(ch * nr); for (let k = 0; k < nr; k++) pose(g, `[data-r="${k}"]`, k < on);
      const nl = Number(e.lampes) || 0, LN = Array.isArray(e.lumN) ? e.lumN : null;
      for (const el of g.querySelectorAll("[data-lum]")) { const f = LN ? Number(LN[+el.dataset.lum]) || 0 : +el.dataset.lum < nl ? 1 : 0; el.classList.toggle("on", f > 0.02); el.style.setProperty("--f", f.toFixed(2)); }
      const baes = (e.baes || []).some((x) => x.secours); pose(g, "[data-baes]", baes);
      ecrire(g, '[data-n="lux"]', e.lux != null ? `éclairement ${Math.round(e.lux)} lux` : "");
      ecrire(g, '[data-n="al"]', e.sansAir ? "chauffe sans air !" : ""); ecrire(g, '[data-n="ext"]', "dehors " + fT(Number(e.ext)));
      const simu = !!e.apiActif && e.mode === 1, MSG = ["Préparation", "Allumage salle", "Bande-annonce", "Début", "Spectacle", "Entracte", "Fin", "Hors spectacle"];
      ecrire(g, '[data-n="lu"]', "θ " + (e.apiActif && e.tLue != null ? fT(Number(e.tLue)) : "—")); ecrire(g, '[data-n="cons"]', simu ? "▶ " + (MSG[e.message] || "spectacle") : `C  ${cons} °C`); g.querySelector('[data-n="cons"]').style.fontSize = simu ? "9px" : "";
      if (e.sansAir) return { txt: "Les résistances chauffent sans soufflage : la chaleur reste sur elles, elles risquent de griller !", ko: true };
      const vx = v === "gv" ? "l'extraction tourne en grande vitesse" : v === "pv" ? "l'extraction tourne en petite vitesse" : "l'extraction est arrêtée";
      const cx = ch > 0 ? "le chauffage chauffe" : souf ? "le soufflage tourne sans chauffer" : "";
      const MSGL = ["Préparation du spectacle", "Allumage de la salle", "Bande-annonce", "Début du spectacle", "Spectacle", "Entracte", "Fin du spectacle", "Hors spectacle"];
      if (baes && !(e.lux > 100)) return { txt: `Le BAES éclaire la salle : le secteur a disparu (désenfumage, arrêt d'urgence ou coupure). ${vx[0].toUpperCase() + vx.slice(1)}.`, ko: true };
      return { txt: (simu ? `Simulation du spectacle, « ${MSGL[e.message] || "…"} » : ` : "") + `${fT(t)} dans la salle (consigne ${cons} °C) : ${[vx, cx].filter(Boolean).join(", ")} ; ${pub ? pub + " spectateurs" : "la salle est vide"}${e.lux != null ? `, ${Math.round(e.lux)} lux` : ""}.` };
    }
  };

  /* ---------- le banc Harmotris (2 décembre) : le coffret coupé (on voit dedans) : les trois lampes halogènes (leur halo suit
     le gradateur, la chaleur monte au-dessus), les deux ventilateurs (l'air sort à droite), la sonde du thermostat ; dehors, le
     thermomètre du coffret (et le seuil du thermostat), l'afficheur du neutre (son courant, sa température). La porte vitrée,
     qu'on ouvre en cliquant dessus : son contact coupe la chaîne de sécurité (Q1 déclenche, sauf la clé sur HS). ---------- */
  const HAR = { X0: -168, X1: 60, Y0: -100, Y1: 56, P: 40, LX: [-138, -92, -46], VX: 17, VY: [-62, 2], TY: -86, TH: 104 };
  SCENES.harmotris = {
    cadre: [-198, -144, 388, 244],
    dessin(pc) {
      const p = M.parametres(pc), { X0, X1, Y0, Y1, P, LX, VX, VY, TY, TH } = HAR, hal = listeRefs(p.halogenes, 3), ven = listeRefs(p.ventilateurs, 2);
      let h = sol(-186, 186, Y1 + 8);
      // le fond du coffret, sa paroi de gauche et son plancher (coupé : on voit dedans)
      h += `<polygon points="${q(X0, Y0, P)} ${q(X1, Y0, P)} ${q(X1, Y1, P)} ${q(X0, Y1, P)}" class="ma-mur f"/>` + teinte("#aab4bf", pave(X0 - 8, Y0 - 8, X0, Y1 + 8, 0, P))
        + teinte("#aab4bf", pave(X0, Y1, X1, Y1 + 8, 0, P));
      // les lampes halogènes, sur le fond : le projecteur, la lampe, son halo ; la chaleur qui monte au-dessus
      hal.forEach((r, k) => {
        const x = LX[k];
        h += `<g data-hal="${k}" class="ma-lum"${at(30)}><circle cx="${x}" cy="-36" r="22" class="h"/>` + teinte("#5b6773", pave(x - 13, -46, x + 13, -26, 0, 6))
          + `<circle cx="${x}" cy="-36" r="6.5" class="b"/></g>`
          + `<g data-ch="${k}" style="display:none"${at(30)}><path d="M${x - 8} -60q-5 -6 0 -12t0 -12M${x} -62q-5 -6 0 -12t0 -12M${x + 8} -60q-5 -6 0 -12t0 -12" class="ma-chaleur"/></g>`
          + `<text x="${r1(x + PX * 30)}" y="${r1(-6 + PY * 30)}" class="ma-tm ma-ref ma-sur ma-fonce">${esc(r)}</text><text data-n="w${k}" x="${r1(x + PX * 30)}" y="${r1(6 + PY * 30)}" class="ma-tm ma-nom ma-sur ma-fonce"></text>`;
      });
      // les ventilateurs, à droite : le carter, les pales (elles tournent), l'air qui sort par la paroi de droite
      ven.forEach((r, k) => {
        const y = VY[k];
        h += `<g data-vent="${k}" class="ma-vent"${at(22)}><circle cx="${VX}" cy="${y}" r="16" class="c"/><g class="ma-pales"><circle cx="${VX}" cy="${y}" r="14" fill="none" stroke="none"/><path d="M${VX} ${y}l-3 -13q3 -3 6 0zM${VX} ${y}l12.6 4q0 4.2 -4.4 5.3zM${VX} ${y}l-9.6 9q-3.6 -2.2 -1.6 -6.3z"/></g><circle cx="${VX}" cy="${y}" r="2.6" class="ma-axe"/></g>`
          + `<text x="${r1(VX + PX * 22)}" y="${r1(y + 30 + PY * 22)}" class="ma-tm ma-ref ma-sur ma-fonce">${esc(r)}</text>`;
      });
      // le toit et la paroi de droite (coupés), devant le reste ; l'air des ventilateurs sort par le toit
      h += teinte("#c3ccd6", pave(X0 - 8, Y0 - 8, X1 + 8, Y0, 0, P)) + teinte("#c3ccd6", pave(X1, Y0, X1 + 8, Y1 + 8, 0, P))
        + ven.map((r, k) => `<path data-air="${k}" class="ma-air" style="display:none" d="M${qq(VX - 8 + 16 * k, Y0 - 9, 22)}v-20"/>`).join("");
      // la porte vitrée : fermée, devant l'ouverture ; ouverte, rabattue vers la gauche ; on clique dessus
      const fermee = `<g data-porte="f"><path d="M${X0 - 4} ${Y0 - 4}h${X1 - X0 + 8}v${Y1 - Y0 + 8}h-${X1 - X0 + 8}zM${X0 + 8} ${Y0 + 8}v${Y1 - Y0 - 16}h${X1 - X0 - 16}v-${Y1 - Y0 - 16}z" fill-rule="evenodd" class="ma-four-p"/>`
        + `<rect x="${X0 + 8}" y="${Y0 + 8}" width="${X1 - X0 - 16}" height="${Y1 - Y0 - 16}" rx="3" class="ma-hublot"/><rect x="${X1 - 11}" y="14" width="5" height="30" rx="2" class="ma-four-p"/></g>`;
      const ouverte = `<g data-porte="o" style="display:none"><path d="M${X0 - 4} ${Y0 - 4}L${X0 - 26} ${Y0 - 20}V${Y1 - 6}L${X0 - 4} ${Y1 + 4}Z" class="ma-four-p"/><path d="M${X0 - 9} ${Y0 + 8}L${X0 - 21} ${Y0 - 1}V${Y1 - 14}L${X0 - 9} ${Y1 - 6}Z" class="ma-hublot"/></g>`;
      h += clic("porte", null, "Ouvrir ou fermer la porte du coffret", fermee + ouverte + `<rect x="${X0 - 4}" y="${Y0 - 4}" width="${X1 - X0 + 8}" height="${Y1 - Y0 + 8}" class="ma-zone-clic"/>`);
      h += `<text x="${X0 - 6}" y="${Y1 + 22}" class="ma-tg"><tspan class="ma-ref">${esc(net(p.porte) || "?")}</tspan><tspan data-n="porte" class="ma-nom" dx="4">contact de porte</tspan></text>`;
      // dehors : le thermomètre du coffret (0 à 80 °C), le seuil du thermostat, la température ; l'afficheur du neutre
      h += `<rect x="${TH - 5}" y="${TY}" width="10" height="100" rx="5" class="ma-thermo"/><rect data-th x="${TH - 2}" y="${TY + 96}" width="4" height="0" class="ma-thermo-r"/><circle cx="${TH}" cy="${TY + 104}" r="8" class="ma-thermo-b"/>`
        + `<path data-seuil d="" class="ma-seuil"/><text data-n="seuil" x="${TH + 9}" y="0" class="ma-tg ma-nom"></text>`
        + `<text x="${TH + 9}" y="${TY + 4}" class="ma-tg ma-nom">80 °C</text><text x="${TH + 9}" y="${TY + 93}" class="ma-tg ma-nom">0</text>`
        + `<text data-n="temp" x="${TH + 12}" y="${TY + 68}" class="ma-tg ma-gros"></text><text x="${TH + 12}" y="${TY + 80}" class="ma-tg ma-nom">dans le coffret</text>`;
      h += `<rect x="98" y="38" width="88" height="34" rx="3" class="ma-ecran"/><text data-n="in" x="104" y="48.5" class="ma-ecran-t"></text><text data-n="tn" x="104" y="61.5" class="ma-ecran-t"></text>`
        + `<text x="142" y="84" class="ma-tm ma-nom">le neutre (${esc(net(p.neutre) || "?")})</text>`;
      return h + `<text data-n="al" x="${TH - 8}" y="${TY - 16}" class="ma-tg ma-alerte"></text>`;
    },
    maj(g, pc, e) {
      const { TY } = HAR, t = Number(e.temp), fT = (x) => (Number.isFinite(x) ? nf1(x) + " °C" : "—"), ouvert = !!e.porte;
      const H = e.halos || [], V = e.vents || [], th = (e.th || [])[0];
      H.forEach((x, k) => {
        const f = x.on ? c01(x.f) : 0, el = g.querySelector(`[data-hal="${k}"]`);
        if (el) { el.classList.toggle("on", f > 0.02); const hh = el.querySelector(".h"); if (hh) hh.style.opacity = f > 0.02 ? String(r1(15 + 55 * f) / 100) : ""; }
        voir(g, `[data-ch="${k}"]`, f > 0.3); ecrire(g, `[data-n="w${k}"]`, f > 0.02 ? `${Math.round(f * (Number(x.w) || 0))} W` : "éteinte");
      });
      V.forEach((x, k) => { pose(g, `[data-vent="${k}"]`, x.on); voir(g, `[data-air="${k}"]`, x.on); });
      voir(g, '[data-porte="f"]', !ouvert); voir(g, '[data-porte="o"]', ouvert); ecrire(g, '[data-n="porte"]', ouvert ? "porte ouverte : son contact est actionné" : "contact de porte");
      remplir(g, "[data-th]", TY, 96, (Number.isFinite(t) ? t : 0) / 80); ecrire(g, '[data-n="temp"]', fT(t));
      const sl = g.querySelector("[data-seuil]");
      if (sl && th) { const y = r1(TY + 96 - 96 * c01(th.seuil / 80)); sl.setAttribute("d", `M${HAR.TH - 8} ${y}h16`); const ts = g.querySelector('[data-n="seuil"]'); if (ts) { ts.setAttribute("y", y + 3.5); ecrire(g, '[data-n="seuil"]', `${th.ref} ${th.seuil} °C`); } }
      ecrire(g, '[data-n="in"]', "IN " + nbFr(e.iN, 2) + " A"); ecrire(g, '[data-n="tn"]', "θN " + fT(Number(e.tN)));
      const nv = V.filter((x) => x.on).length, ch = Math.round(Number(e.chaleur) || 0);
      ecrire(g, '[data-n="al"]', th && th.on ? `${th.ref} a coupé !` : t >= 55 ? "trop chaud !" : ouvert ? "porte ouverte !" : "");
      if (th && th.on) return { txt: `${th.ref} a coupé : ${fT(t)} dans le coffret (seuil ${th.seuil} °C). La chaîne de sécurité s'ouvre.`, ko: true };
      if (t >= 55) return { txt: `${fT(t)} dans le coffret : ${nv ? "la ventilation ne suffit plus" : "ses ventilateurs ne tournent pas"} !`, ko: true };
      if (ouvert) return { txt: `La porte du coffret est ouverte : son contact ${net(M.parametres(pc).porte) || ""} coupe la chaîne de sécurité (sauf la clé sur HS).`, ko: true };
      const lx = ch ? `les lampes chauffent le coffret (${ch} W)` : "les lampes sont éteintes";
      return { txt: `${fT(t)} dans le coffret : ${lx} ; ${nv} ventilateur${nv > 1 ? "s" : ""} sur ${V.length} ${nv > 1 ? "tournent" : "tourne"}. Neutre : ${nbFr(e.iN, 2)} A.` };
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
  /* LES VRAIES ARMOIRES DU LABO (2 décembre, Olivier : « est-ce que tu respectes le visuel réel des armoires ? ») : pour la
     station de pompage SPBE-C (Deltalab : son coffret de confinement) et la salle de spectacle 3SA (Ateliers de Villetaneuse :
     son armoire de gestion d'énergie), la porte est dessinée d'après leurs dossiers techniques, chaque bouton et chaque voyant
     à sa place, avec sa plaque gravée. Un poste prend l'appareil du schéma qui porte son repère (un voyant : son nom, sinon
     son repère ; la lampe d'un bouton lumineux : le voyant nommé d'après lui, « S1 : en énergie ») ; s'il n'y en a pas, il
     est dessiné quand même, grisé : il n'est pas câblé dans ce schéma. La vraie porte n'est prise que si le schéma a la
     partie opérative du système et au moins la moitié de ses boutons ; sinon, c'est l'armoire générique. */
  const PO_ = (lib, f, ref, nom) => ({ lib, f, ref: ref || "", nom: nom || null });
  // le synoptique imprimé sur la porte du banc Harmotris (simplifié) : l'arrivée et le bus de droite, le transformateur de séparation
  // T1 en haut à gauche, le bus des trois lampes, les filtres à droite, le variateur et son moteur, le filtre actif (pointillés)
  const TRACE_HARM = '<g class="tr"><path d="M296 12V400M302 12V400M308 12V400M296 44H28V99M302 50H34V99M308 56H40V99"/><circle cx="34" cy="108" r="9"/><circle cx="34" cy="122" r="9"/>'
    + '<path d="M28 131V170H146M40 131V176H152M146 170V632M152 176V632"/>'
    + [244, 394, 564].map((y) => `<path d="M146 ${y}H138M152 ${y + 8}H${y > 500 ? 190 : 200}"/>`).join("")
    + '<path d="M308 146H330M308 182H326V194M308 268H326V280"/><path d="M330 146a4 4 0 0 1 0 8a4 4 0 0 1 0 8a4 4 0 0 1 0 8"/>'
    + [194, 280].map((y) => `<path d="M326 ${y}a4 4 0 0 1 0 8a4 4 0 0 1 0 8M326 ${y + 16}V${y + 22}M318 ${y + 22}H334M318 ${y + 26}H334M326 ${y + 26}V${y + 34}"/>`).join("")
    + '<rect x="270" y="404" width="44" height="88" rx="1"/><rect x="280" y="440" width="24" height="18" class="p"/><path d="M286 492V546M292 492V546M298 492V546"/><circle cx="292" cy="558" r="12"/>'
    + '<rect x="58" y="156" width="54" height="58" class="p"/><path d="M152 540H232V552M226 556H238M226 560H238M152 610H272V614a4 4 0 0 1 0 8a4 4 0 0 1 0 8"/></g>'
    + '<text x="292" y="418" class="c">ATV</text><text x="292" y="467" class="c s">FILTRE CEM</text><text x="292" y="559" class="c">M</text><text x="84" y="205" class="c s">FILTRE ACTIF</text><text x="13" y="115" class="s">T1</text>'
    + '<text x="12" y="24" class="m">HARMOTRIS</text><text x="114" y="24" class="m2">MDG99190</text><text x="404" y="22" class="d">⚠ 400 V 3~+N+T</text>'
    + '<text x="404" y="638" class="d sch">Schneider</text><text x="404" y="646" class="d sch2">Electric</text>';
  // une commande posée sur le synoptique : x, y sur une porte de 415 × 650 ; f, le repère du schéma, le voyant (son nom, ou sa lampe
  // si c'est un commutateur lumineux), et si son nom est écrit au-dessus
  const BO_ = { lib: "", f: "bouchon", ref: "", nom: null };   // un bouchon : une place sans bouton
  const LUM_ = (lib, f, ref, lamp) => Object.assign(PO_(lib, f, ref), { lamp });   // un bouton lumineux et sa lampe (deux repères)
  const SP = (x, y, lib, f, ref, n, dessus) => Object.assign(PO_(lib, f, ref, n instanceof RegExp ? n : null), { x, y, lamp: typeof n === "string" ? n : null, dessus: !!dessus });
  const VRAIES = [
    { po: "spbe", cls: "spbe", marque: "Coffret de confinement",
      // la zone 3, en bas de la porte (folio 06 « implantation coffret » de la platine Zelio pour Papara) : en haut, des boutons
      // lumineux verts ; en bas, des têtes noires, un bouchon et le bouton tournant MANU / AUTO. Le bouton POMPE 3 MARCHE (vers IC,
      // sa lampe sur KM3) : S9 au folio 04, et pour sa lampe au folio 05 ; S8 pour son contact au folio 05 et au folio 06 (qui
      // écrit S9 sous POMPE 2 3 ARRÊT). On suit le folio 04, celui des entrées du module (3 décembre), et l'indice C du même
      // dossier (03ET04C : S5, S7, S9 les marches, S6, S8, S10 les arrêts) : POMPE 3 MARCHE est S9, l'arrêt (non câblé) S8
      z3: { titre: "Station de pompage SPBE", rangs: [
        [PO_("POMPE 1|MARCHE", "lum", "S5"), PO_("POMPE 2|MARCHE", "lum", "S7"), PO_("POMPE 3|MARCHE", "lum", "S9"), PO_("DÉFAUT|acquittement", "lum", "S3"), PO_("DCY|départ cycle", "lum", "S11"), PO_("MISE EN|ÉNERGIE", "lum", "S1")],
        [PO_("POMPE 1|ARRÊT", "noir", "S6"), PO_("", "bouchon"), PO_("POMPE 2 3|ARRÊT", "noir", "S8"), PO_("MODE DE MARCHE|MANU · AUTO", "tournant", "S4"), PO_("ACY|arrêt cycle", "noir", "S12"), PO_("MISE HORS|ÉNERGIE", "noir", "S2")]] },
      // par la vitre, la platine (Legrand 36019, 550 × 750 mm) : U1, F5, F2, F1 ; le module U7 et les relais de niveau U2 à U6 ;
      // KA1, Q1, Q2, F4 ; KM1, KM2, KM3, F3. Au-dessus, la zone de sécurité du coffret (dossier 03ET01H : son disjoncteur
      // différentiel Q11, son transformateur T10).
      platine: [["U1", "F5", "F2", "F1"], ["U7", "U2", "U3", "U4", "U5", "U6"], ["KA1", "Q1", "Q2", "F4"], ["KM1", "KM2", "KM3", "F3"]],
      securite: ["Q11", "T10"] },
    { po: "salle", cls: "sal", marque: "Armoire de gestion d'énergie",
      // la face avant (dossier technique : « Face avant de l'armoire de la salle », « Emplacement des commandes »)
      blocs: [
        ["mise en service", [[PO_("SOUS TENSION", "voy blanc", "H1", /sous tension/i), PO_("DÉFAUT|D'ISOLEMENT", "voy rouge", "H13", /isolement/i)],
          [PO_("TEST LAMPES", "bp blanc"), PO_("ARRÊT D'URGENCE|GÉNÉRAL", "au", "AU"), PO_("ARU|VERROUILLAGE", "voy jaune", "H5", /verrouill/i)],
          [PO_("MANU", "voy vert", "H20", /manu/i), PO_("MARCHE", "bp vert", "S4"), PO_("EN SERVICE", "voy vert", "H6", /en service/i), PO_("ARRÊT", "bp rouge", "S3"), PO_("SIMU", "voy vert", "H19", /simu/i)]]],
        ["désenfumage · pupitre", [[PO_("", "desenf", "DM", /d[ée]senfum|d[ée]clencheur/i), PO_("DÉSENFUMAGE", "voy rouge", "H3", /d[ée]senfum/i), PO_("", "uniop")]]],
        ["éclairage", [[PO_("MARCHE", "bp vert", "S5"), PO_("ÉCLAIRAGE", "voy vert", "H8", /^[ée]clairage/i), PO_("ARRÊT", "bp rouge", "S6")]]],
        ["chauffage", [[PO_("MARCHE", "bp vert", "S8"), PO_("ARRÊT", "bp rouge", "S9"), PO_("CHAUFFAGE", "voy vert", "H10", /^chauffage/i), PO_("CHAUFFAGE", "com", "S7"), PO_("SOUFFLAGE", "voy vert", "H9", /^soufflage/i), PO_("DÉFAUT|SOUFFLAGE", "voy rouge", "H17", /d[ée]faut soufflage/i)]]],
        ["extraction", [[PO_("MARCHE", "bp vert", "S11"), PO_("ARRÊT", "bp rouge", "S12"), PO_("PV", "voy vert", "H11", /\bPV\b/), PO_("EXTRACTION", "com", "S10"), PO_("MARCHE", "bp vert", "S13"), PO_("ARRÊT", "bp rouge", "S14"), PO_("GV", "voy vert", "H12", /\bGV\b/), PO_("DÉFAUT|EXTRACTION", "voy rouge", "H16", /d[ée]faut extraction/i)]]]],
      cote: PO_("IP|VERROUILLÉS", "voy jaune", "H15", /proximit/i),   // sur le côté gauche de l'armoire (repère 14 du dossier)
      balises: [["H0", "#f8f9fa", "blanche : armoire sous tension"], ["H7", "#2fb344", "verte : armoire en service"], ["H18", "#f08c00", "orange : porte ouverte"], ["H14", "#e03131", "rouge : défaut en IT"]] },
    // le banc Harmotris (notice MDG9AD191, « PC, face avant » page 44) : la porte blanche où le schéma de puissance est imprimé,
    // chaque commande à sa place sur ce synoptique ; la balise sur le toit ; sur le flanc gauche, la clé de la sécurité porte
    { po: "harmotris", cls: "harm", marque: "Harmotris", balise: PO_("", "voy orange", "H1", /balise/i),
      syn: { w: 415, h: 650, trace: TRACE_HARM, postes: [
        SP(262, 32, "SOUS TENSION", "voy blanc", "H0", /sous tension/i, 1), SP(88, 76, "SÉPARÉ", "voy vert", "H4", null, 1), SP(132, 76, "DIRECT", "voy vert", "H5", null, 1),
        SP(110, 130, "", "com", "S0"), SP(250, 146, "TEMPÉRATURE|DU NEUTRE °C", "neutre", "", null, 1),
        SP(322, 98, "", "sellum vert", "S7", "HS7"), SP(358, 146, "", "sellum bleu", "S8", "HS8"), SP(372, 196, "", "sellum bleu", "S9", "HS9"), SP(372, 280, "", "sellum bleu", "S10", "HS10"),
        SP(104, 272, "", "grad", "VAR1"), SP(178, 262, "ballast|électronique", "tournant", "S1"),
        SP(336, 352, "", "lum vert", "SM1", /^marche variat/i), SP(336, 402, "", "lum rouge", "SA1", /^arr[êe]t variat/i),
        SP(350, 462, "AR 0 AV", "com", "C6", null, 1), SP(378, 538, "CONSIGNE|VITESSE", "pot", "P1"), SP(240, 468, "", "sellum bleu", "S14", "HS14"),
        SP(104, 420, "", "grad", "VAR2"), SP(178, 430, "halogène", "tournant", "S2"),
        SP(23, 524, "EXTERNE", "voy vert", "H6", null, 1), SP(66, 524, "INTERNE", "voy vert", "H7", null, 1), SP(42, 580, "CHARGE", "tournant", "S4"),
        SP(104, 590, "", "grad", "VAR3"), SP(178, 590, "ballast|magnétique", "tournant", "S3"), SP(204, 540, "", "sellum bleu", "S5", "HS5"), SP(244, 596, "", "sellum bleu", "S6", "HS6"),
        SP(346, 610, "", "au", "S11")],
      cote: [PO_("SÉCURITÉ PORTE|HORS SERVICE", "voy orange", "H3", /s[ée]curit[ée] porte/i), PO_("SÉCURITÉ|PORTE", "cle", "SA0")] } },
    // la barrière électrique du grand atelier (DECMA PARK, version PROFELEEC : photo du dossier projet, dossier technique p. 19-20) :
    // l'armoire-barrière crème ; dessus, la balise flash et l'arrêt d'urgence à clé ; le bandeau de face avant (SOUS TENSION,
    // MARCHE, ARRÊT, POM, Q1, TICKET) ; la porte vitrée sur la grille de commande, le clavier à code ; sur le côté, le commutateur à
    // clé de la porte. L'exemple n'a que TICKET (le « badge » de la partie opérative) et Q1 : le reste est grisé. Les plaques du
    // bandeau sont des étiquettes : elles prennent le nom que l'élève écrit
    { po: "barriere", cls: "barr", marque: "DECMA PARK", seuil: 1, plaques: true,
      dessus: [PO_("BALISE FLASH", "voy orange", "", /balise|flash|gyro/i), PO_("ARRÊT D'URGENCE", "au", "")],
      bandeau: [PO_("SOUS|TENSION", "voy blanc", "", /sous tension/i), PO_("MARCHE", "bp vert", "", /^marche$/i), PO_("ARRÊT", "bp rouge", "", /^arr[êe]t$/i),
        PO_("POM", "noir", "", /\bPOM\b|origine/i), PO_("Q1", "q1"), PO_("TICKET", "noir", "@badge")],
      cote: [PO_("PORTE EN|FONCTIONNEMENT", "cle", "", /porte/i)] },
    // le monte-charge du labo dessiné avec ses vrais repères (DEC Industrie 019100, 4 décembre) : la porte de l'armoire (L1, S5, S7 ;
    // P1, S6) ; les boîtes d'étage : en haut S11 (blanc, sa lampe L9), S9 (vert, L7), L3 (rouge), le buzzer L5 ; en bas S10 (L8), S8 (L6), L2, L4 ;
    // à chaque étage, son arrêt d'urgence (folio 04 : AU « arrêt urgence étage 2 », S1 « étage 1 »)
    { po: "montecharge", si: (P) => P.some((x) => x.type === "montecharge" && net(M.parametres(x).porte1)), cls: "mc", marque: "Monte-charge", plaques: true, seuil: 1,
      grille: { rangs: [[BO_, BO_, PO_("Sous|Tension", "voy blanc", "L1"), PO_("ARRÊT|D'URGENCE", "au", "S5"), PO_("Marche", "bp vert", "S7"), BO_, BO_],
        [BO_, BO_, BO_, PO_("Vitesse|0-50 Hz", "pot", "P1"), PO_("Arrêt", "bp rouge", "S6"), BO_, BO_]],
        paliers: [["étage 2 · en haut", [LUM_("ÉTAGE 2", "lum blanc", "S11", "L9"), LUM_("ÉTAGE 1", "lum vert", "S9", "L7"), PO_("INDISPO-|NIBLE", "voy rouge", "L3"), PO_("", "buzzer", "L5"), PO_("ARRÊT|D'URGENCE", "au", "AU")]],
          ["étage 1 · en bas", [LUM_("ÉTAGE 2", "lum blanc", "S10", "L8"), LUM_("ÉTAGE 1", "lum vert", "S8", "L6"), PO_("INDISPO-|NIBLE", "voy rouge", "L2"), PO_("", "buzzer", "L4"), PO_("ARRÊT|D'URGENCE", "au", "S1")]]] } },
    // le monte-charge du labo (DEC Industrie, « Monte charge TWIDO-COM » : dossier technique p. 10-12) : la porte grise de l'armoire,
    // deux rangées de sept places (bouchons, SOUS TENSION, l'arrêt d'urgence à clé, MARCHE ; la vitesse 0-50 Hz, ARRÊT) ; les deux
    // boîtes d'étage, à côté des portes palières (appel ou renvoi à l'étage 2 en blanc, à l'étage 1 en vert, le voyant rouge
    // « indisponible », le buzzer) ; derrière la porte, l'automate TWIDO, l'ATV31, les protections
    { po: "montecharge", cls: "mc", marque: "Monte-charge", plaques: true,
      grille: { rangs: [[BO_, BO_, PO_("Sous|Tension", "voy blanc", "", /sous tension/i), PO_("ARRÊT|D'URGENCE", "au", ""), PO_("Marche", "bp vert", "", /^marche$/i), BO_, BO_],
        [BO_, BO_, BO_, PO_("Vitesse|0-50 Hz", "pot", "", /vitesse|consigne|fr[ée]quence/i), PO_("Arrêt", "bp rouge", "@arret"), BO_, BO_]],
        paliers: ["étage 2 · en haut", "étage 1 · en bas"].map((t) => [t, [PO_("ÉTAGE 2", "lum blanc", "@monter"), PO_("ÉTAGE 1", "lum vert", "@descendre"),
          PO_("INDISPO-|NIBLE", "voy rouge", "", /indisponible|porte ouverte/i), PO_("", "buzzer")]]) } }];
  const postesDe = (m) => (m.z3 ? m.z3.rangs : m.syn ? [m.syn.postes, m.syn.cote, m.balise ? [m.balise] : []] : m.bandeau ? [m.dessus, m.bandeau, m.cote]
    : m.grille ? [...m.grille.rangs, ...m.grille.paliers.map((x) => x[1])] : m.blocs.flatMap((b) => b[1])).flat();
  // « @… » : un repère qu'on lit sur le schéma. @badge : le bouton que la barrière appelle badge ; @arret, @monter, @descendre : les
  // boutons de l'automate du monte-charge (S1 à ouverture, puis les deux premiers boutons à fermeture), d'après leur entrée
  function refsDe(m, P) {
    const po = P.find((x) => x.type === m.po), Q = po ? M.parametres(po) : {}, api = P.find((x) => x.type === "automate"), noms = api && api.prog && api.prog.noms || {};
    const B = P.filter((x) => RE_BOUTON.test(x.type) && x.ref), E = Object.keys(noms).filter((k) => /^%I/.test(k)).sort().map((k) => noms[k]);
    const parEntree = (t) => E.map((r) => B.find((x) => x.ref === r && x.type === t)).filter(Boolean);
    const T = { badge: net(Q.badge), arret: (parEntree("bp_nf")[0] || {}).ref, monter: (parEntree("bp_no")[0] || {}).ref, descendre: (parEntree("bp_no")[1] || {}).ref };
    return (ref) => (ref && ref[0] === "@" ? T[ref.slice(1)] || "" : ref);
  }
  function vraieDe() {
    const P = S.schema.pieces;
    for (const m0 of VRAIES) {
      if (!P.some((x) => x.type === m0.po) || (m0.si && !m0.si(P))) continue;
      const R = refsDe(m0, P), fix = (p) => (p && p.ref && p.ref[0] === "@" ? Object.assign({}, p, { ref: R(p.ref) }) : p);
      const m = Object.assign({}, m0, m0.bandeau ? { bandeau: m0.bandeau.map(fix) } : {}, m0.grille ? { grille: { rangs: m0.grille.rangs.map((r) => r.map(fix)), paliers: m0.grille.paliers.map(([t, L]) => [t, L.map(fix)]) } } : {});
      const B = postesDe(m).filter((p) => p.ref && /^(lum|noir|tournant|bp|au|com|sellum|cle)/.test(p.f)), U = [...new Set(B.map((p) => p.ref))];
      const la = U.filter((r) => P.some((x) => x.ref === r && RE_BOUTON.test(x.type))).length;
      if (m.seuil != null ? la >= m.seuil : la * 2 >= U.length && U.length) return m;
    }
    return null;
  }
  function armoire() {
    const vus = new Set(), tri = (a, b) => a.ref.localeCompare(b.ref, "fr", { numeric: true }), hab = tableau();
    const ceux = (f, n) => { const L = []; for (const x of S.schema.pieces) if (x.ref && f(x) && !vus.has(x.ref)) { vus.add(x.ref); L.push(x); } return L.sort(tri).slice(0, n); };
    const type = (re) => (x) => re.test(x.type);
    const LA = hab ? ceux(type(/^luminaire$/), 8) : [], MUR = hab ? ceux((x) => RE_BOUTON.test(x.type), 10) : [], IR = hab ? ceux(type(/^irve$/), 3) : [];
    const AF = ceux(type(/^(afficheur|regulateur)$/), 4), V = ceux(type(/^voyant$/), 20), HA = ceux(type(/^avertisseur$/), 2);   // le banc Harmotris : 16 voyants, 17 boutons
    const B = ceux((x) => RE_BOUTON.test(x.type), 20), POT = ceux(type(/^(potentiometre|gradateur)$/), 6);
    const Q = ceux(type(RE_PROT), 16), SECT = Q.find((x) => x.type === "sectionneur"), T = ceux(type(/^(transfo|transfo3)$/), 2), CPI = ceux(type(/^cpi$/), 1), G = ceux(type(/^alim24$/), 2);
    const v24 = !G.length && S.schema.pieces.some((x) => x.type === "alim" && /^\+24/.test(String(M.parametres(x).pot || "")));   // un +24 V sans alimentation dessinée : on la montre quand même
    const K = ceux(type(/^bobine$/), 14), F = ceux(type(/^thermique$/), 8), KA = ceux(type(/^(relais|tempo_travail|tempo_repos|telerupteur|ssr|module|rm4)$/), 10);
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
    const pot = (x) => x.type === "gradateur"   // le gradateur : allumé à un quart, puis un quart de plus à chaque clic ; à fond, le clic l'éteint
      ? `<span class="ar-e"><button type="button" class="ar-pot grad" data-ma="grad" data-ref="${esc(x.ref)}" data-pot="${esc(x.ref)}" data-grad="${esc(x.ref)}" aria-label="${esc(x.ref)} : gradateur" title="${esc(x.ref)} : gradateur (éteint : le clic l'allume à un quart ; puis un quart de plus à chaque clic ; à fond, le clic l'éteint)"><u></u></button>${plaque(x.ref)}</span>`
      : `<span class="ar-e"><button type="button" class="ar-pot" data-ma="pot" data-ref="${esc(x.ref)}" data-pot="${esc(x.ref)}" aria-label="${esc(x.ref)} : potentiomètre" title="${esc(x.ref)} : potentiomètre (chaque clic le tourne d'un quart)"><u></u></button>${plaque(x.ref)}</span>`;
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
    const transfo = (x) => x.type === "transfo3" && M.parametres(x).couplage === "Dyn11"   // le T1 de l'Harmotris : triangle / étoile et neutre
      ? `<span class="ar-e"><span class="ar-mod tr" data-mod="${esc(x.ref)}" title="${esc(x.ref)} : transformateur triphasé Dyn11, 400 V / ${esc(M.parametres(x).u2 || 230)} V, ${esc(M.parametres(x).kva)} kVA (secondaire en étoile, son neutre 2N à la terre)"><b>Dyn11</b><i></i></span>${rf(x)}</span>`
      : x.type === "transfo3"   // le transformateur triphasé de séparation : l'îlot IT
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
    const api = (x) => { const P = SA ? SA.validerProg(x.prog) : {}, noms = P.noms || {};
      const md = x.p && x.p.modele, ne = md === "zelio" || md === "twido" ? 12 : md === "tsx" ? 16 : 8, ns = md === "tsx" ? 12 : 8;   // le module logique (Zelio) : 12 entrées ; le TSX 37 : 16 entrées, 12 sorties
      const leds = (t, a) => { let h = ""; for (let k = 0; k < (t === "i" ? ne : ns); k++) { const n = noms[a + k]; h += `<i class="ar-led ${t}" data-${t}="${k}" title="${a}${k}${n ? " : " + esc(n) : ""}"><u>${k}</u>${n ? `<small>${esc(String(n).slice(0, 5))}</small>` : ""}</i>`; } return h; };
      return `<div class="ar-api" data-api="${esc(x.ref)}"><div class="ar-api-t">${plaque(x.ref)}<span>${md === "zelio" ? "module logique" : md === "tsx" ? "automate TSX 37" : md === "twido" ? "automate Twido" : "automate"}</span><i class="ar-run"></i><em>RUN</em></div>${P.afficheur ? `<output class="ar-lcd" title="L'afficheur du module logique">·</output>` : ""}<div class="ar-es${ne > 8 ? " serre" : ""}"><span>entrées</span>${leds("i", "%I0.")}</div><div class="ar-es${ns > 8 ? " serre" : ""}"><span>sorties</span>${leds("q", "%Q0.")}</div></div>`; };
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
    // les vraies armoires du labo : la porte comme la vraie (voir VRAIES)
    const vm = !hab && vraieDe();
    if (vm) {
      const P = S.schema.pieces, deja = new Set();
      const piece = (ref, re, nom) => (ref ? P.find((x) => x.ref === ref && re.test(x.type)) || null
        : nom ? P.find((x) => x.ref && re.test(x.type) && nom.test(net(M.parametres(x).nom))) || null : null);
      const nomV = (x) => net(M.parametres(x).nom);
      const lampe = (p) => { const L = P.filter((x) => x.type === "voyant" && x.ref);
        if (p.lamp) return L.find((x) => x.ref === p.lamp) || null;
        if (p.nom) { const v = L.find((x) => p.nom.test(nomV(x))); if (v) return v; }
        return p.f === "lum" ? L.find((x) => new RegExp("^" + p.ref + "\\b").test(nomV(x))) || null : L.find((x) => x.ref === p.ref) || null; };
      const grave = (t) => `<span class="ar-gr">${t ? t.split("|").map(esc).join("<br>") : "&nbsp;"}</span>`;
      // une plaque-étiquette (barrière, monte-charge) : le nom que l'élève a écrit, sinon le texte de la vraie ; un clic l'écrit
      const plaqueV = (t, ref) => { const n = ref ? nomDe(ref) : ""; if (!ref || !nommable(ref)) return grave(t);
        return `<span class="ar-gr pl${n ? " nomme" : ""}" role="button" tabindex="0" data-nom="${esc(ref)}" title="Clique pour écrire le nom de ${esc(ref)}">${n ? esc(n) : t ? t.split("|").map(esc).join("<br>") : esc(ref)}</span>`; };
      const pasCable = (r, quoi) => `${r ? r + " : " : ""}${quoi} (pas câblé dans ce schéma)`;
      const COUL = { blanc: "#f8f9fa", rouge: "#e03131", vert: "#2fb344", jaune: "#fab005", orange: "#f08c00", bleu: "#1c7ed6" };
      const poste = (p, bas) => {
        const [genre, coul] = p.f.split(" "), refs = [];
        let c = "";
        if (genre === "bouchon") c = `<span class="ar-bouchon" title="Un bouchon : pas de bouton à cette place"></span>`;
        else if (genre === "lum") {   // un bouton poussoir lumineux : on appuie dessus ; sa lampe est un voyant du schéma
          const b = piece(p.ref, /^bp_/, p.nom), v = lampe(p), l = `<i class="ar-lum"${v ? ` data-voy="${esc(v.ref)}"` : ""}></i>`;
          c = b ? manoeuvre(b, "ar-bp lum" + (coul ? " " + coul : ""), l) : `<span class="ar-bp lum${coul ? " " + coul : ""}${v ? "" : " nc"}" title="${esc(v ? `${p.ref} : seule sa lampe (${v.ref}) est câblée` : pasCable(p.ref, "bouton lumineux"))}">${l}</span>`;
          refs.push(b ? b.ref : "", v ? v.ref : "");
        } else if (genre === "noir" || genre === "bp") {
          const b = piece(p.ref, /^bp_/, p.nom), cls = genre === "noir" ? "noir" : coul;
          c = b ? manoeuvre(b, "ar-bp " + cls, "<i></i>") : `<span class="ar-bp ${cls} nc" title="${esc(pasCable(p.ref, p.lib.replace("|", " ").toLowerCase() || "bouton"))}"><i></i></span>`;
          refs.push(b ? b.ref : "");
        } else if (genre === "tournant") {
          const b = piece(p.ref, /^(selecteur|interrupteur)$/);
          c = b ? manoeuvre(b, "ar-bp sel noir", "<i></i>") : `<span class="ar-bp sel noir nc" title="${esc(pasCable(p.ref, "bouton tournant"))}"><i></i></span>`;
          refs.push(b ? b.ref : "");
        } else if (genre === "sellum") {   // un commutateur lumineux (Harmotris) : on le tourne ; sa lampe (bleue, verte) s'allume dedans
          const b = piece(p.ref, /^(selecteur|interrupteur)$/), v = lampe(p), l = `<i class="ar-lum"${v ? ` data-voy="${esc(v.ref)}"` : ""}></i>`;
          c = b ? manoeuvre(b, `ar-bp sel lum ${coul}`, l) : `<span class="ar-bp sel lum ${coul} nc" title="${esc(pasCable(p.ref, "commutateur lumineux"))}">${l}</span>`;
          refs.push(b ? b.ref : "", v ? v.ref : "");
        } else if (genre === "grad" || genre === "pot") {   // les variateurs de lumière (la plaque blanche), le potentiomètre « consigne vitesse »
          const g = piece(p.ref, genre === "grad" ? /^gradateur$/ : /^potentiometre$/, p.nom), r = g ? esc(g.ref) : "";
          c = !g ? `<span class="ar-pot${genre === "grad" ? " grad plaque" : ""} nc" title="${esc(pasCable(p.ref, genre === "grad" ? "variateur de lumière" : "potentiomètre"))}"><u></u></span>`
            : genre === "grad" ? `<button type="button" class="ar-pot grad plaque" data-ma="grad" data-ref="${r}" data-pot="${r}" data-grad="${r}" aria-label="${r} : gradateur" title="${r} : variateur de lumière (éteint : le clic l'allume à un quart ; puis un quart de plus à chaque clic ; à fond, le clic l'éteint)"><u></u></button>`
            : `<button type="button" class="ar-pot blanc" data-ma="pot" data-ref="${r}" data-pot="${r}" aria-label="${r} : potentiomètre" title="${r} : potentiomètre (chaque clic le tourne d'un quart)"><u></u></button>`;
          refs.push(g ? g.ref : "");
        } else if (genre === "neutre") {   // l'afficheur de la température du neutre (il mesure en vrai le courant dans le neutre)
          const s = P.find((x) => x.type === "harmotris");
          c = `<span class="ar-neutre"${s ? ` data-neutre="${esc(s.id)}"` : ""} title="La température du conducteur de neutre : elle monte avec le courant du neutre (les harmoniques de rang 3 s'y ajoutent)"><i></i><output>- - -</output></span>`;
        } else if (genre === "cle") {   // le commutateur à clé (sécurité porte : en service, hors service)
          const b = piece(p.ref, /^(selecteur|interrupteur)$/, p.nom);
          c = b ? manoeuvre(b, "ar-cle", "<i></i>") : `<span class="ar-cle nc" title="${esc(pasCable(p.ref, "commutateur à clé"))}"><i></i></span>`;
          refs.push(b ? b.ref : "");
        } else if (genre === "com") {
          const b = piece(p.ref, /^commutateur$/);
          c = b ? manoeuvre(b, "ar-bp com", "<i></i>").replace('title="', `data-com="${esc(b.ref)}" title="${esc(M.positions(b).join(" / "))} · `) + `<output class="ar-pos" data-pos="${esc(b.ref)}">${esc(M.parametres(b).depart)}</output>`
            : `<span class="ar-bp com nc" title="${esc(pasCable(p.ref, "commutateur"))}"><i></i></span>`;
          refs.push(b ? b.ref : "");
        } else if (genre === "au") {
          const b = piece(p.ref, /^arret_urgence$/) || (!p.ref && P.find((x) => x.ref && x.type === "arret_urgence")) || null;
          c = b ? manoeuvre(b, "ar-bp au cle", "<i></i>") : `<span class="ar-bp au cle nc" title="${esc(pasCable(p.ref, "arrêt d'urgence"))}"><i></i></span>`;
          refs.push(b ? b.ref : "");
        } else if (genre === "voy") {
          const v = lampe(p);
          c = `<i class="ar-voy${v ? "" : " nc"}"${v ? ` data-voy="${esc(v.ref)}"` : ""} style="--v:${COUL[coul] || COUL.vert}" title="${esc(v ? `${v.ref} : ${nomV(v) || "voyant"}` : pasCable(p.ref, "voyant"))}"></i>`;
          refs.push(v ? v.ref : "");
        } else if (genre === "buzzer") { const z = p.ref ? P.find((x) => x.ref === p.ref && x.type === "avertisseur") : null;   // le buzzer de l'étage (au labo : L4, L5)
          c = z ? `<span class="ar-buzzer" data-voy="${esc(z.ref)}" title="${esc(z.ref)} : le buzzer ; il sonne quand la cabine arrive à l'étage"><i></i></span>` : `<span class="ar-buzzer" title="Le buzzer : il sonne quand la cabine arrive à l'étage (pas câblé dans ce schéma)"><i></i></span>`;
          refs.push(z ? z.ref : ""); }
        else if (genre === "q1") { c = poignee || `<span class="ar-poig nc" title="${esc(pasCable("Q1", "interrupteur principal"))}"><span class="ar-poignee"><i></i></span></span>`; if (SECT) deja.add(SECT.ref); }   // la poignée a déjà sa plaque
        else if (genre === "desenf") {   // le déclencheur manuel du désenfumage (un boîtier Legrand) : on le déclenche, sa clé le réarme
          const b = piece(p.ref, /^arret_urgence$/, p.nom);
          c = b ? manoeuvre(b, "ar-legrand", "<i></i><b>Legrand</b>").replace(/title="[^"]*"/, `title="${esc(b.ref)} : le déclencheur manuel du désenfumage (clic : le déclencher ; encore un clic : le réarmer avec sa clé)"`)
            : `<span class="ar-legrand" title="Le déclencheur manuel d'alarme incendie (désenfumage) : pas câblé dans ce schéma"><i></i><b>Legrand</b></span>`;
          refs.push(b ? b.ref : "");
        }
        else if (genre === "uniop") { const s = P.find((x) => x.type === "salle");
          c = `<span class="ar-uniop eteint"${s ? ` data-uniop="${esc(s.id)}"` : ""} title="Le pupitre opérateur (UniOP) : la température que lit l'automate, la consigne ; F1 : la simulation du spectacle"><output><span>θ - - -</span><span>C - - -</span></output><i class="f">${s ? `<b role="button" tabindex="0" data-ma="agir" data-quoi="mode" title="F1 : la simulation du spectacle (ou le retour au mode manuel)">F1</b>` : "<b>F1</b>"}<b>F2</b><b>F3</b><b>F4</b></i></span>`; }
        const R = refs.filter(Boolean); R.forEach((r) => deja.add(r));
        const sans = !p.lib || genre === "q1", gr = sans ? (genre === "bouchon" ? `<span class="ar-gr vide"></span>` : "") : vm.plaques && R[0] && genre !== "voy" ? plaqueV(p.lib, R[0]) : grave(p.lib);   // le bouchon garde la place de sa plaque (la rangée reste alignée)
        return `<span class="ar-p${genre === "uniop" ? " large" : ""}">${bas ? c + gr : gr + c}${R.length ? `<small class="ar-ref">${R.map(esc).join(" · ")}</small>` : p.ref ? `<small class="ar-ref nc">${esc(p.ref)}</small>` : ""}</span>`;
      };
      // ce que le schéma a de plus sur sa porte (un bouton ou un voyant ajouté) : une rangée à part, avec son étiquette
      const ajoutes = () => { const L = [], vu2 = new Set(); for (const x of P) if (x.ref && (x.type === "voyant" || RE_BOUTON.test(x.type)) && !deja.has(x.ref) && !vu2.has(x.ref)) { vu2.add(x.ref); L.push(x); }
        return L.length ? `<div class="ar-ajout"><span class="ar-ajout-t">ajoutés au schéma</span><div class="ar-rang">${L.sort(tri).slice(0, 12).map((x) => (x.type === "voyant" ? voyant(x) : bouton(x))).join("")}</div></div>` : ""; };
      const MODS = /^(sectionneur|disjoncteur|disj_moteur|differentiel|fusible|transfo|transfo3|alim24|cpi|bobine|thermique|relais|tempo_travail|tempo_repos|telerupteur|ssr|module|rm4|automate|variateur|demarreur|teletrans)$/;
      const mod = (ref) => { const x = P.find((y) => y.ref === ref && MODS.test(y.type)); if (!x || deja.has(ref)) return ""; deja.add(ref);
        return RE_PROT.test(x.type) ? protection(x) : /^transfo/.test(x.type) ? transfo(x) : x.type === "alim24" ? alim24(x) : x.type === "cpi" ? cpi(x) : x.type === "bobine" ? km(x)
          : x.type === "thermique" ? thermique(x) : SORTE_REL[x.type] ? relais(x) : x.type === "automate" ? api(x) : /^(variateur|demarreur)$/.test(x.type) ? vari(x) : x.type === "teletrans" ? tt(x) : ""; };
      const reste = () => { const L = []; for (const x of P) if (x.ref && MODS.test(x.type) && !deja.has(x.ref) && !L.some((y) => y.ref === x.ref)) L.push(x); return L.sort(tri).map((x) => mod(x.ref)).join(""); };
      let h;
      if (vm.z3) {   // la station SPBE-C : la zone de sécurité en haut, la vitre et sa platine, la zone 3 en bas
        const q0 = vm.securite.find((r) => P.some((x) => x.ref === r && RE_PROT.test(x.type)));
        // la zone de sécurité (zone 1) est au coffret, pas à la platine de l'élève : dessinée telle quelle, elle ne se manœuvre pas ici
        const z1 = `<div class="ar-entete ar-z1"><span class="ar-bp au deco" title="L'arrêt d'urgence du coffret : il coupe la platine (la chaîne de sécurité, bornes 7 et 8 de X1)"><i></i></span>`
          + `<div class="ar-plq"><b class="ar-plq-t">${esc(vm.marque)}</b><div class="ar-plq-g">`
          + `<span class="ar-p">${grave("MARCHE|PORTE OUVERTE")}<i class="ar-voy" style="--v:#e03131" title="Marche porte ouverte (clé n°421) : la platine sous tension, porte ouverte"></i></span><span></span>`
          + `<span class="ar-p">${grave("SOUS|TENSION")}<i class="ar-voy"${q0 ? ` data-sous="${esc(q0)}"` : ""} style="--v:#f8f9fa" title="Sous tension : le coffret est alimenté${q0 ? ` (${esc(q0)} fermé)` : ""}"></i></span>`
          + `<span class="ar-p">${grave("MARCHE PORTE|OUVERTE")}<span class="ar-cle deco" title="Bouton tournant à clé n°421 : marche porte ouverte (réservée au professeur)"><i></i></span><small class="ar-ref">n°421</small></span>`
          + `<span class="ar-p">${grave("MARCHE PORTE|FERMÉE")}<span class="ar-cle deco" title="Bouton tournant à clé n°455 : marche porte fermée (ouvrir la porte coupe le 400 V)"><i></i></span><small class="ar-ref">n°455</small></span>`
          + `<span class="ar-p">${grave("MISE EN|ÉNERGIE")}<span class="ar-bp vert deco" title="Mise en énergie du coffret : réarme son bloc logique de sécurité"><i></i></span></span>`
          + `</div></div><span class="ar-ip" title="L'interrupteur principal du banc (il sert aussi de sectionneur)"><i></i></span></div>`;
        const z3 = `<div class="ar-porte"><div class="ar-z3"><b class="ar-z3-t">${esc(vm.z3.titre)}</b><div class="ar-z3-g">${vm.z3.rangs.flat().map((p) => poste(p, false)).join("")}</div>${ajoutes()}</div></div>`;
        const secu = vm.securite.map(mod).join(""), rangs = vm.platine.map((L) => L.map(mod).join("")).map(rail).join(""), plus = reste();
        const vitre = `<div class="ar-vitre spbe"><div class="ar-x" title="Les connecteurs de la platine : X1 alimentation, X2 et X5 commande, X3 détecteurs, X4 pompes">${["X1", "X2", "X5", "X3", "X4"].map((x) => `<i>${x}</i>`).join("")}</div>`
          + `<div class="ar-plat">${secu ? `<div class="ar-secu"><span>zone de sécurité du coffret</span>${rail(secu)}</div>` : ""}${rangs}${plus ? rail(plus) : ""}</div></div>`;
        h = z1 + vitre + z3 + `<i class="ar-verrou a"></i><i class="ar-verrou b"></i>`;
      } else if (vm.bandeau) {   // la barrière : dessus, la balise et l'arrêt d'urgence ; le bandeau ; la porte vitrée (la grille de commande, le clavier) ; le côté
        // au téléphone et sous la machine (tablette), le dessus et le côté ne s'affichent que si le schéma y a quelque chose (un arrêt
        // d'urgence, une balise, la clé de porte) : sinon, que des postes grisés, et la place manque
        const utile = (L) => L.some((x) => !/class="[^"]*\bnc\b/.test(x)) ? " utile" : "";
        const PD = vm.dessus.map((p) => poste(p, true)), PC = vm.cote.map((p) => poste(p, true));
        const dessus = `<div class="ar-entete ar-haut barr${utile(PD)}"><b class="ar-dessus-t">sur le dessus</b>${PD.join("")}</div>`;
        const touches = "123456789*0#".split("").map((k) => `<i>${k}</i>`).join("");
        const clavier = `<span class="ar-clavier" title="Le clavier à code (en vrai : le code 1234 ouvre la barrière ; pas câblé dans ce schéma)"><b></b>${touches}</span>`;
        const porte = `<div class="ar-vitre barr"><b class="ar-dedans-t">la grille de commande, derrière la vitre</b><div class="ar-plat">${dedans}</div>${clavier}</div>`;
        const cote = `<div class="ar-flanc barr${utile(PC)}"><b class="ar-flanc-t">sur le côté</b>${PC.join("")}</div>`;
        h = dessus + `<div class="ar-porte"><div class="ar-bandeau">${vm.bandeau.map((p) => poste(p, false)).join("")}</div>${ajoutes()}</div>` + porte + cote;
      } else if (vm.grille) {   // le monte-charge : la porte grise (deux rangées de sept) ; les boîtes d'étage ; derrière la porte, l'intérieur
        const G = vm.grille;
        const porte = `<div class="ar-mc-porte">${G.rangs.map((r) => `<div class="ar-mc-r">${r.map((p) => poste(p, false)).join("")}</div>`).join("")}</div>`;
        const paliers = `<div class="ar-paliers"><b class="ar-paliers-t">les boîtes d'étage, à côté des portes palières</b>${G.paliers.map(([t, L]) => `<div class="ar-palier"><b class="ar-palier-t">${esc(t)}</b>${L.map((p) => poste(p, false)).join("")}</div>`).join("")}</div>`;
        const interieur = dedans ? `<div class="ar-vitre ar-dedans"><b class="ar-dedans-t">derrière la porte</b><div class="ar-plat">${dedans}</div></div>` : "";
        h = `<div class="ar-porte">${porte}${poignee}${ajoutes()}</div>` + paliers + interieur;
      } else if (vm.syn) {   // le banc Harmotris : la balise sur le toit ; la porte blanche, son synoptique et ses commandes ; le flanc gauche ; l'intérieur
        const Y = vm.syn, pc = (v, t) => (100 * v / t).toFixed(2) + "%";
        const haut = `<div class="ar-entete ar-haut harm">${vm.balise ? `<span class="ar-balise">${poste(vm.balise, true)}</span>` : ""}</div>`;
        const porte = `<div class="ar-syn" style="aspect-ratio:${Y.w} / ${Y.h}"><svg viewBox="0 0 ${Y.w} ${Y.h}" aria-hidden="true">${Y.trace}</svg>`
          + Y.postes.map((p) => `<span class="ar-sp${p.dessus ? " dessus" : ""}" style="left:${pc(p.x, Y.w)};top:${pc(p.y, Y.h)}">${poste(p, !p.dessus)}</span>`).join("") + `</div>`;
        const flanc = `<div class="ar-flanc"><b class="ar-flanc-t">flanc gauche</b>${Y.cote.map((p) => poste(p, true)).join("")}</div>`;
        const interieur = dedans ? `<div class="ar-vitre ar-dedans"><b class="ar-dedans-t">derrière la porte</b><div class="ar-plat">${dedans}</div></div>` : "";
        h = haut + `<div class="ar-porte">${flanc}<div class="ar-facade harm">${porte}${ajoutes()}</div>${poignee}</div>` + interieur;
      } else {   // la salle 3SA : les balises en haut ; la face avant, bloc par bloc ; derrière la porte, les rails
        const haut = `<div class="ar-entete ar-haut"><span class="ar-balises" title="Les balises (repère 15) : ${vm.balises.map((b) => esc(`${b[0]} ${b[2]}`)).join(" ; ")} (pas câblées dans ce schéma)">${vm.balises.map((b) => `<i style="--b:${b[1]}"></i>`).join("")}</span>`
          + `<span class="ar-marque">${esc(vm.marque)}</span>${(() => { const h4 = P.find((x) => x.ref === "H4" && x.type === "avertisseur");
            return h4 ? `<span class="ar-flash" data-voy="H4" title="H4 : le diffuseur sonore et la balise rouge du désenfumage"></span>` : `<span class="ar-flash" title="H4 : la balise rouge clignotante et l'avertisseur du désenfumage (pas câblés dans ce schéma)"></span>`; })()}</div>`;
        const blocs = vm.blocs.map(([t, rangs]) => `<div class="ar-bloc"><span class="ar-bloc-t">${esc(t)}</span>${rangs.map((r) => `<div class="ar-rang">${r.map((p) => poste(p, true)).join("")}</div>`).join("")}</div>`).join("");
        const cote = vm.cote ? `<span class="ar-cote">${poste(vm.cote, true)}</span>` : "";
        const interieur = dedans ? `<div class="ar-vitre ar-dedans"><b class="ar-dedans-t">derrière la porte</b><div class="ar-plat">${dedans}</div></div>` : "";
        h = haut + `<div class="ar-porte">${cote}<div class="ar-facade sal">${blocs}${ajoutes()}</div>${poignee}</div>` + interieur;
      }
      const aide2 = vm.z3 ? "<b>Le coffret de la station, comme le vrai.</b> En bas, la zone 3 : on appuie sur ses boutons ; par la vitre, la platine. Un poste grisé n'est pas câblé dans ce schéma."
        : vm.bandeau ? "<b>La barrière du grand atelier, comme la vraie.</b> Le bandeau de face avant, la balise et l'arrêt d'urgence dessus, la grille de commande derrière la vitre. Ce que le schéma n'a pas est grisé ; un clic sur une plaque y écrit un nom."
        : vm.grille ? "<b>L'armoire du monte-charge, comme la vraie.</b> Sa porte grise et ses bouchons ; à côté de chaque porte palière, la boîte d'étage (blanc : étage 2, vert : étage 1). Ce que le schéma n'a pas est grisé."
        : vm.syn ? "<b>La porte du banc Harmotris, comme la vraie.</b> Le schéma de puissance est imprimé sur la porte : chaque commande est à sa place. Les commutateurs bleus mettent les filtres en service (leur lampe s'allume) ; derrière la porte, les protections et les contacteurs."
        : "<b>L'armoire du Ciné 3S, comme la vraie.</b> Les boutons, l'arrêt d'urgence et les manettes se cliquent ; un poste grisé n'est pas câblé dans ce schéma ; derrière la porte, les protections et l'automate.";
      return `<div class="ma-armoire vraie" id="ma-armoire" role="group" aria-label="${esc(vm.marque)}"><p class="ar-aide">${aide2}</p><div class="ar-caisson ${vm.cls}"><i class="ar-ch a"></i><i class="ar-ch b"></i>${h}</div><div class="ar-socle"></div></div>`;
    }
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
    if (refApi) return `Clique sur les boutons de l'armoire ou du schéma ; clique sur <b>${esc(refApi)}</b> pour voir son programme en direct.`;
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
      el.classList.toggle("on", s === "fusible" ? !a.fondu : s === "thermique" ? !a.declenche : s === "transfo" || s === "alim24" || s === "transfo3" ? !!a.alim : s === "cpi" ? !a.alarme : !!a.ferme);
      el.classList.toggle("dec", !!a.declenche || !!a.fondu || fondus.some(Boolean) || !!a.alarme);
      if (s === "sectionneur") el.querySelectorAll("i").forEach((f, k) => f.classList.toggle("ko", !!fondus[k]));
      if (s === "fusible") el.disabled = !a.fondu;
    }
    for (const el of z.querySelectorAll("[data-sous]")) el.classList.toggle("on", !!de(el, "sous").ferme);
    for (const el of z.querySelectorAll("[data-neutre]")) {   // le banc Harmotris : la température du neutre (l'aiguille, la valeur)
      const e = (E.pieces || {})[el.dataset.neutre] || {}, t = Number(e.tN), ok = Number.isFinite(t), o = el.querySelector("output"), v = ok ? Math.round(t) + " °C" : "- - -";
      el.style.setProperty("--a", (ok ? Math.max(-48, Math.min(48, -48 + 96 * t / 100)) : -48).toFixed(1) + "deg"); if (o && o.textContent !== v) o.textContent = v;
    }
    for (const el of z.querySelectorAll("[data-uniop]")) {   // le pupitre UniOP de la 3SA : la température lue par l'automate, la consigne
      const e = (E.pieces || {})[el.dataset.uniop] || {}, o = el.querySelectorAll("output span"), lu = !!(e.apiActif && e.tLue != null);
      const MSG = ["PREPARATION", "ALLUMAGE SALLE", "BANDE-ANNONCE", "DEBUT", "SPECTACLE", "ENTRACTE", "FIN", "HORS SPECTACLE"];
      const t1 = "θ " + (lu ? nf1(Number(e.tLue)) + " °C" : "- - -"), t2 = lu && e.mode === 1 ? "▶ " + (MSG[e.message] || "SIMULATION") : "C " + (e.consigne != null ? Math.round(Number(e.consigne)) + " °C" : "- - -");
      if (o[0] && o[0].textContent !== t1) o[0].textContent = t1; if (o[1] && o[1].textContent !== t2) o[1].textContent = t2; el.classList.toggle("eteint", !lu);
    }
    for (const el of z.querySelectorAll("[data-pot]")) el.style.setProperty("--pos", Math.round(Math.max(0, Math.min(1, Number(de(el, "pot").pos) || 0)) * 100));
    for (const el of z.querySelectorAll("[data-grad]")) { const a = de(el, "grad"); el.classList.toggle("on", !!a.on); el.classList.toggle("ko", !!a.grille); el.setAttribute("aria-label", `${el.dataset.grad} : gradateur ${a.on ? `allumé, à ${Math.round((Number(a.pos) || 0) * 100)} %` : "éteint"}`); }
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
      const lcd = el.querySelector(".ar-lcd");   // l'afficheur du module logique (le Zelio de la station) : le texte de l'étape active
      if (lcd && SA) { const pc = S.schema.pieces.find((x) => x.ref === el.dataset.api && x.type === "automate"), t = !a.alim || a.grille ? "" : !a.actif ? "STOP" : SA.texteAfficheur(SA.validerProg(pc && pc.prog), (a.api || {}).X) || "·";
        if (lcd.textContent !== t) lcd.textContent = t; }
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
    fermer3d(); const peut3d = EN3D.test(pc.type) && etat3d !== "non"; if (peut3d && veut3d && !replie) charger3d(); const en3d = peut3d && veut3d && !replie && etat3d === "oui";
    if (S.grand && !en3d) { S.grand = false; S.el.classList.remove("grand"); document.body.classList.remove("ma-grand"); }
    const oeil = (k, t, n) => `<button type="button" data-ma="oeil" data-k="${k}" title="${n}" aria-label="${n}">${t}</button>`;
    const vues = !peut3d ? "" : `<div class="m3-bas">` + (en3d ? `<span class="m3-oeil">${oeil("3d", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.500h4.500"/></svg>', "Revenir à la vue du départ")}${S.grand ? oeil("face", "Face", "Vue de face") + oeil("haut", "Dessus", "Vue de dessus") : ""}${oeil("plus", "+", "S'approcher")}${oeil("moins", "−", "S'éloigner")}</span>` : "")
      + `<span class="m3-mode">${en3d ? `<button type="button" data-ma="grand" aria-pressed="${!!S.grand}" title="${S.grand ? "Revenir au schéma (Échap)" : "La machine et son armoire sur toute la feuille"}">${S.grand ? `<span class="m3-lg">Revenir au schéma</span><span class="m3-ct">Fermer</span>` : "En grand"}</button>` : ""}<button type="button" data-ma="vue3d" title="${en3d ? "Revenir au dessin" : "Voir la machine en 3D : on tourne autour, on s'approche"}">${en3d ? "Dessin" : "Voir en 3D"}</button></span></div>`;
    const onglets = S.L.length > 1 ? `<span class="ma-onglets" role="tablist" aria-label="Les machines du schéma">${S.L.map((x, k) => `<button type="button" role="tab" aria-selected="${k === S.i}" data-ma="onglet" data-k="${k}">${esc(x.ref)}</button>`).join("")}</span>` : "";
    S.el.innerHTML = `<div class="ma-tete"><b class="ma-titre">${S.L.length > 1 ? "" : `<span class="ma-rep">${esc(pc.ref)} · </span>`}${NOMS[pc.type]}</b>${onglets}<span class="ma-etat" id="ma-etat" role="status"></span>`
      + `<span class="ma-act">${act ? `<button type="button" class="btn ma-agir" data-ma="agir" data-quoi="${act[0]}">${act[1]}</button>` : ""}`
      + `<button type="button" class="ma-plier" data-ma="plier" aria-expanded="${!replie}" title="Réduire ou agrandir la vue de la machine"><span>${replie ? "Agrandir" : "Réduire"}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button></span></div>`
      + `<div class="ma-corps" id="ma-corps"${replie ? " hidden" : ""}><div class="ma-scene${en3d ? " m3" : ""}">${en3d ? `<div class="m3-z" id="m3-z"></div>` : ""}<svg id="ma-svg" class="ma-svg" role="img" aria-label="${NOMS[pc.type]}, pendant la simulation" preserveAspectRatio="xMidYMid meet">${ba ? sceneBarriere(pc) : sc.dessin(pc)}</svg>${vues}</div>${armoire()}</div>`;
    S.svg = S.el.querySelector("#ma-svg"); S.k = 0; S.t = 0; S.eauY = null;
    S.el.classList.toggle("replie", replie); S.el.classList.toggle("barriere", ba); document.body.classList.toggle("ma-replie", replie);
    if (ba) cadrerBarriere(); else S.svg.setAttribute("viewBox", sc.cadre.join(" "));
    if (en3d) ouvrir3d(pc);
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
    const dit = pc.type === "barriere" ? majBarriere(pc, e, E) : SCENES[pc.type].maj(S.svg, pc, e, E);
    if (S.trois) S.trois.maj(e, E);
    if (et) { if (et.textContent !== dit.txt) et.textContent = dit.txt; et.classList.toggle("ko", !!dit.ko); }
    const ag = S.el.querySelector('[data-ma="agir"]');
    if (ag) { const b = c && c.querySelector(`button[data-e="${ag.dataset.quoi}"]`); if (b) { if (pc.type !== "barriere" && ag.textContent !== b.textContent) ag.textContent = b.textContent; ag.disabled = b.disabled; } }
    if (!replie) majArmoire(E);
  }

  /* à droite de la feuille si le schéma y reste au moins aussi grand qu'avec la machine en bas (on compare les deux cadrages),
     sinon en bas ; et toujours en bas quand la vue est réduite */
  function disposer() {
    const vue = $("sc-vue"); if (!S || !vue || S.grand) return false;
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
  function plier(v) { if (S.grand) { S.grand = false; S.el.classList.remove("grand"); document.body.classList.remove("ma-grand"); } replie = v; disposer(); monter(); maj(S.E); mesurer(); S.api.ajuster(); }
  // un outil de mesure sur un petit écran : la machine cachait la feuille où poser les pointes ; elle se réduit, et revient avec « Choisir »
  function pourMesurer(oui) {
    const vue = $("sc-vue"); if (!S || !vue || S.el.classList.contains("cote")) return;
    if (oui && !replie && vue.clientHeight - S.el.offsetHeight < 380) { autoPlie = true; plier(true); }
    else if (!oui && autoPlie && replie) { autoPlie = false; plier(false); }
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
      if (q === "plier") { autoPlie = false; plier(!replie); const p = S.el.querySelector('[data-ma="plier"]'); if (p) p.focus(); }
      else if (q === "vue3d") { veut3d = !(veut3d && etat3d === "oui" && S.trois); try { localStorage.setItem("schemas:vue3d", veut3d ? "1" : "0"); } catch (e) { /* stockage indisponible */ } if (S.grand) agrandir(false); remonter(); const p = S.el.querySelector('[data-ma="vue3d"]'); if (p) p.focus({ preventScroll: true }); }
      else if (q === "grand") agrandir(!S.grand);
      else if (q === "oeil") { if (S.trois) S.trois.oeil(b.dataset.k); }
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
      else if (q === "grad") {   // le gradateur : éteint → un quart ; puis un quart de plus ; à fond → éteint
        const r = b.dataset.ref, a = (S.E.appareils || {})[r] || {}, x = Number(a.pos) || 0;
        if (!a.on) { S.api.action(r, "regler", 0.25); S.api.action(r, "basculer"); }
        else if (x >= 0.999) S.api.action(r, "basculer");
        else S.api.action(r, "regler", Math.min(1, Math.round(x * 4 + 1) / 4));
      }
      else if (q === "pot") { const a = (S.E.appareils || {})[b.dataset.ref] || {}, x = Number(a.pos) || 0; S.api.action(b.dataset.ref, "regler", x >= 0.999 ? 0 : Math.min(1, Math.round(x * 4 + 1) / 4)); }
      else if (q === "po" && pc) {   // dans la scène : un robinet, une vanne, la porte, la remorque, le bidon…
        const e = ((S.E && S.E.pieces) || {})[pc.id] || {}, quoi = b.dataset.quoi, v = b.dataset.v;
        if (quoi === "robinet") { const n = Math.round(c01(e.conso) * 3), k = +v || 0; S.api.action(pc.ref, "regler", (k < n ? k : k + 1) / 3); }
        else if (quoi === "public") { const n = Number(e.public) || 0, v2 = n < 50 ? 100 : n < 150 ? 200 : 0, c = carte(pc.ref), bb = c && c.querySelector(`button[data-e="public"][data-v="${v2}"]`); if (bb) bb.click(); else S.api.action(pc.ref, "public", v2); }
        else if (quoi === "vapeur") { const c = c01(e.conso); S.api.action(pc.ref, "regler", c < 0.25 ? 0.5 : c < 0.75 ? 1 : 0); }
        else {
          const c = carte(pc.ref), bb = c && [...c.querySelectorAll(`button[data-e="${quoi}"]`)].find((x) => v == null || x.dataset.v === v);
          if (bb) bb.click(); else S.api.action(pc.ref, quoi, v == null ? undefined : isNaN(+v) ? v : +v);
        }
      }
      else if (q === "agir" && pc) { const c = carte(pc.ref), bb = c && c.querySelector(`button[data-e="${b.dataset.quoi}"]`); if (bb) bb.click(); else S.api.action(pc.ref, b.dataset.quoi); }
    });
    // un bouton poussoir (ou le badge) reste appuyé tant qu'on appuie dessus
    el.addEventListener("pointerdown", (ev) => { const b = ev.target.closest("[data-tenir]"); if (!b) return; ev.preventDefault(); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* rien */ } tenir(b.getAttribute("data-tenir")); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(n, (ev) => { const b = ev.target.closest("[data-tenir]"); if (b) lacher(b.getAttribute("data-tenir")); });
    el.addEventListener("keydown", (ev) => { const pl = ev.target.closest("[data-nom]"); if (pl && ev.target === pl && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); editer(pl); return; }
      const po = ev.target.closest && ev.target.closest('[data-ma="po"]'); if (po && ev.target === po && (ev.key === "Enter" || ev.key === " ") && !ev.repeat) { ev.preventDefault(); po.dispatchEvent(new MouseEvent("click", { bubbles: true })); return; }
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
    fermer3d(); S.el.remove(); S = null; if (autoPlie) autoPlie = replie = false;
    document.body.classList.remove("machine", "ma-replie", "ma-cote", "ma-seule", "ma-grand");
    const vue = $("sc-vue"); if (vue) { vue.style.removeProperty("--ma-h"); vue.style.removeProperty("--ma-w"); }
  }

  window.SchemasMachine = { demarrer, maj, arreter, marges, aide, pourMesurer, ouverte: () => !!S, _test: { bout, pt, sceneBarriere, SCENES } };
})();
