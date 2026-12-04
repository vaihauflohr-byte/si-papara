/* Projet planeur, Seconde SI : l'immersion (4 décembre ; Olivier : « Peux-tu améliorer encore ? Si oui, où ? », puis
   « Oui, vas-y »). La classe ne voit le professeur qu'une fois tous les quinze jours : l'élève doit retrouver tout de suite
   où il en est, et le projet doit être le sien.
   1. Le retour. Après trois jours sans venir (ni ici, ni ailleurs : la date du dernier travail vient aussi du compte), la
      carte « Bon retour » dit ce qui a été fait la dernière fois et la mission du jour, avec « Continuer → » (ce que fait
      « J'y vais »). La tuile du tableau de bord ouvre la page avec #continuer : elle va droit à la mission.
   2. Ton planeur au centre. Dès que l'élève a nommé ou choisi son planeur (onglet « Créer »), il remplace l'image du haut
      de la page (vu de trois quarts, à ses couleurs, avec son nom : atelier.js, portrait), il est posé sur la barre de
      mission, et il vole à ses couleurs dans le simulateur (PLANEUR_TEINTES).
   3. La carte du vol. Les missions sur la trajectoire d'un planeur : lancé du haut de la montagne, il plane au-dessus du
      lagon jusqu'à la plage du concours. Les missions faites sont pleines, le planeur de l'élève est sur la mission du
      moment ; à côté, l'altimètre : le niveau (la note). Toucher une mission : son texte ; faite, « Y retourner → ».
      Ouverte par le bouton carte de la barre de mission ou par la carte « Bon retour » ; aussi en tête de « Les étapes ». */
(function (g) {
  "use strict";
  const D0 = document, $ = (id) => D0.getElementById(id);
  if (!$("pl-mon") && !$("cv-etapes")) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fr = (x, n) => (Math.round(x * 10 ** (n || 0)) / 10 ** (n || 0)).toLocaleString("fr-FR");
  const KV = "sip_2si_planeur_vu", KT = "sip_2si_planeur_t", K1 = "sip_2si_planeur", JOUR = 864e5, ABSENCE = 3 * JOUR;
  const PA = () => g.PlaneurAtelier || null, PM = () => g.PLANEUR_MISSIONS || null, PP = () => g.PLANEUR_POINTS || null;
  const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const mien = () => { try { return PA() && PA().mien ? PA().mien() : null; } catch (e) { return null; } };
  const texte = (h, n) => (PM() && PM().texte ? PM().texte(h, n) : String(h || ""));

  /* ---------- 2. Ton planeur au centre ---------- */
  function portrait(d, o) { try { return PA() && PA().portrait ? PA().portrait(d, o) : ""; } catch (e) { return ""; } }
  function icone() { const d = mien(); return d ? portrait(d, { nom: false, ombre: false, marge: 3, classe: "mm-avion-svg", titre: "Ton planeur" }) : ""; }
  // le simulateur : ses couleurs, assez contrastées pour le ciel (clair ou sombre)
  const lum = (c) => { const n = parseInt(String(c).slice(1), 16); if (!isFinite(n)) return 0.5; return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
  const nuit = () => { const t = D0.documentElement.getAttribute("data-theme"); return t === "dark" || (t !== "light" && !!g.matchMedia && g.matchMedia("(prefers-color-scheme: dark)").matches); };
  const visible = (c) => { const l = lum(c); return nuit() ? (l < 0.2 ? "#9aa5b1" : c) : (l > 0.78 ? "#7b8794" : c); };
  g.PLANEUR_TEINTES = () => { const d = mien(); return d ? { f: visible(d.cf), a: visible(d.ca), nom: d.nom || "" } : null; };
  let hautCle = null;
  function haut() {          // en haut de la page : son planeur à la place de l'image du planeur de démonstration
    const f = $("pl-mon"), img = D0.querySelector(".pl-hero > img"); if (!f) return;
    const d = mien(), cle = d ? JSON.stringify(d) : "";
    if (cle === hautCle) return; hautCle = cle;
    if (!d) { f.hidden = true; f.innerHTML = ""; if (img) img.hidden = false; return; }
    f.innerHTML = `<figcaption class="pl-mon-et">Ton planeur</figcaption>${portrait(d)}<button type="button" class="btn-lien pl-mon-mod" data-mon="creer">Le modifier dans « Créer » →</button>`;
    f.hidden = false; if (img) img.hidden = true;
  }
  D0.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-mon]"); if (!b) return;
    if (typeof g.ouvrir === "function") g.ouvrir(b.dataset.mon); history.replaceState(null, "", "#" + b.dataset.mon);
    const n = D0.querySelector(".pl-nav"); if (n) n.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  /* ---------- 3. La carte du vol ---------- */
  let nCarte = 0;
  const DEC = [[0.12, 34, 1], [0.46, 22, 0.8], [0.8, 40, 1.15]];          // les nuages : où (part de la largeur), hauteur, taille
  function carte(o) {
    o = o || {};
    const P = PM(), Pts = PP(); if (!P || !P.liste) return "";
    const L = P.liste(), N = L.length, cour = P.courante(), kc = cour ? cour.n - 1 : N, et = P.etapes ? P.etapes() : [], niv = Pts && Pts.niveau ? Pts.niveau() : null;
    const q = "cv" + (++nCarte) + "-", tel = (g.innerWidth || 1000) < 640;
    const cw = o.lw || Math.min((g.innerWidth || 1000) - 40, 960) - (tel ? 0 : 132), ml = 58, mr = 74;          // lw : la largeur du cadre qui défile, quand on la connaît
    const sp = tel ? 24 : Math.max(12, Math.min(30, (cw - ml - mr) / Math.max(1, N - 1))), W = Math.floor(ml + (N - 1) * sp + mr), H = 220, mer = H - 34;
    // la trajectoire : lancé du sommet (à gauche), il plane en descendant doucement, avec des ascendances, jusqu'à la plage
    const X = (k) => ml + k * sp, Y = (k) => { const p = N > 1 ? k / (N - 1) : 0; return 64 + (mer - 30 - 64) * Math.pow(p, 1.15) - 12 * Math.sin(p * Math.PI * 5) * (1 - p) * (p > 0.04 ? 1 : p / 0.04); };
    const pts = L.map((x, k) => [X(k), Y(k)]), lisse = (A) => A.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
    const vole = pts.slice(0, Math.min(N, kc + 1)), reste = pts.slice(Math.max(0, Math.min(N, kc + 1) - 1));
    const debuts = []; L.forEach((x, k) => { if (!k || L[k - 1].etape !== x.etape) debuts.push(k); });
    const nuages = DEC.map(([fx, y, s]) => { const x = 40 + fx * (W - 80); return `<g class="cv-nuage" transform="translate(${x.toFixed(0)} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="22" ry="9"/><ellipse cx="14" cy="-6" rx="14" ry="9"/><ellipse cx="-12" cy="-4" rx="11" ry="7"/></g>`; }).join("");
    const montagne = `<path class="cv-mont" d="M0 ${mer} L0 70 Q14 52 26 58 Q36 44 46 54 Q56 66 70 ${mer - 46} Q86 ${mer - 22} 104 ${mer} Z"/><path class="cv-mont2" d="M18 ${mer} Q40 ${mer - 34} 62 ${mer - 30} Q82 ${mer - 24} 96 ${mer} Z"/>`;
    const plage = `<path class="cv-sable" d="M${W - mr + 4} ${mer + 1} Q${W - mr + 30} ${mer - 9} ${W} ${mer - 10} L${W} ${H} L${W - mr - 10} ${H} Z"/>`;
    const fin = pts[N - 1] || [W - mr, mer - 30];
    const drapeau = `<g class="cv-drap" transform="translate(${(W - 26).toFixed(0)} ${(mer - 12).toFixed(0)})"><line x1="0" y1="0" x2="0" y2="-40"/><path d="M0 -40 L22 -33 L0 -26 Z"/></g><text class="cv-lbl" x="${W - 8}" y="${mer + 22}" text-anchor="end">Concours</text>`;
    const depart = `<text class="cv-lbl" x="6" y="${mer + 22}">Départ</text>`;
    const badges = debuts.map((k, i) => { const x = X(k), y = Y(k) + (i % 2 ? 26 : -24); return `<g class="cv-et${L[k].etape === (cour ? cour.etape : 0) ? " cv-et-ici" : ""}"><line x1="${x.toFixed(1)}" y1="${(Y(k) + (i % 2 ? 7 : -7)).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + (i % 2 ? -9 : 9)).toFixed(1)}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${L[k].etape}</text><title>Étape ${L[k].etape} : ${esc(et[L[k].etape - 1] || "")}</title></g>`; }).join("");
    const noeuds = L.map((x, k) => { const c = k === kc ? " cv-ici" : x.fait ? " cv-fait" : ""; return `<g class="cv-n${c}" data-k="${k}" tabindex="-1" role="button" aria-label="Mission ${k + 1}${x.fait ? ", faite" : k === kc ? ", celle du moment" : ""} : ${esc(texte(x.t, 90))}"><circle class="cv-cible" cx="${pts[k][0].toFixed(1)}" cy="${pts[k][1].toFixed(1)}" r="${Math.max(8, sp / 2)}"/><circle class="cv-pt" cx="${pts[k][0].toFixed(1)}" cy="${pts[k][1].toFixed(1)}" r="${k === kc ? 7 : 5}"/>${x.fait ? `<path class="cv-v" d="M${(pts[k][0] - 2.6).toFixed(1)} ${pts[k][1].toFixed(1)} l1.9 2 l3.4 -4"/>` : ""}</g>`; }).join("");
    let avion = "";
    if (cour) {          // le planeur de l'élève, au-dessus de sa mission, le nez un peu vers le bas (il plane)
      const d = mien(), [x, y] = pts[kc], ic = d ? portrait(d, { nom: false, ombre: false, marge: 2, classe: "cv-avion-svg", titre: "Ton planeur", w: 64, h: 40 }) : "";
      avion = ic ? `<g class="cv-avion" transform="translate(${(x - 31).toFixed(1)} ${(y - 47).toFixed(1)})">${ic}</g>`
        : `<g class="cv-avion cv-avion-std" transform="translate(${x.toFixed(1)} ${(y - 22).toFixed(1)}) rotate(8)"><path d="M14 0 H-13 L-13 -8 L-8 -8 L-4 0" fill="none" stroke-width="2.6" stroke-linejoin="round"/><path d="M-4 -2.5 h11" stroke-width="4" stroke-linecap="round"/></g>`;
    } else avion = `<g class="cv-avion cv-avion-std" transform="translate(${(fin[0] - 6).toFixed(1)} ${(fin[1] - 10).toFixed(1)})"><path d="M14 0 H-13 L-13 -8 L-8 -8 L-4 0" fill="none" stroke-width="2.6" stroke-linejoin="round"/><path d="M-4 -2.5 h11" stroke-width="4" stroke-linecap="round"/></g>`;
    const svg = `<svg class="cv-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="La carte du vol : ${L.filter((x) => x.fait).length} missions faites sur ${N}">
      <defs><linearGradient id="${q}ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="cv-c1"/><stop offset="1" class="cv-c2"/></linearGradient></defs>
      <rect width="${W}" height="${mer}" fill="url(#${q}ciel)"/><rect class="cv-mer" y="${mer}" width="${W}" height="${H - mer}"/><path class="cv-vague" d="M0 ${mer + 9} ${Array.from({ length: Math.ceil(W / 40) }, (_, i) => `q10 -4 20 0 t20 0`).join(" ")}"/>
      ${nuages}${montagne}${plage}${depart}${drapeau}
      <path class="cv-reste" d="${lisse(reste)}"/><path class="cv-vole" d="${lisse(vole)}"/>
      ${badges}${noeuds}${avion}
    </svg>`;
    // l'altimètre : le niveau, c'est la note (0-10, 10-15, 15-18, 18-20)
    let alti = "";
    if (niv) {
      const Hn = 150, yN = (n) => 8 + Hn * (1 - n / 20), z = niv.niveaux || [];
      alti = `<div class="cv-alti" role="img" aria-label="Ton altitude : niveau ${niv.n}, ${esc(niv.nom)}, ${fr(niv.note, 1)} sur 20"><svg viewBox="0 0 118 ${Hn + 30}" width="118" height="${Hn + 30}">
        ${z.map((b, i) => { const haut = i + 1 < z.length ? z[i + 1].de : 20; return `<rect class="cv-z cv-z${b.n}${b.n === niv.n ? " cv-z-ici" : ""}" x="8" y="${yN(haut).toFixed(1)}" width="16" height="${(yN(b.de) - yN(haut)).toFixed(1)}"/><text class="cv-zl${b.n === niv.n ? " cv-zl-ici" : ""}" x="32" y="${((yN(b.de) + yN(haut)) / 2 + 4).toFixed(1)}">${esc(b.nom)}</text>`; }).join("")}
        <path class="cv-alti-m" d="M4 ${yN(niv.note).toFixed(1)} l-4 -5 v10 z"/><line class="cv-alti-l" x1="4" y1="${yN(niv.note).toFixed(1)}" x2="28" y2="${yN(niv.note).toFixed(1)}"/>
        <text class="cv-alti-n" x="2" y="${Hn + 26}">${fr(niv.note, 1)} / 20</text></svg><span>Ton altitude : <b>niveau ${niv.n}</b>, c'est ta note</span></div>
        <div class="cv-alti-h"><span>Ton altitude</span><span class="cv-ah" aria-hidden="true"><i style="width:50%"></i><i style="width:25%"></i><i style="width:15%"></i><i style="width:10%"></i><b style="left:${Math.min(100, Math.max(0, niv.note * 5))}%"></b></span><strong>niveau ${niv.n}, ${esc(niv.nom)} · ${fr(niv.note, 1)} / 20</strong></div>`;
    }
    const titre = cour ? `Mission ${cour.n} sur ${cour.total} · Étape ${cour.etape} : ${esc(cour.titre)}` : "Toutes les missions sont faites";
    return `<div class="cv${o.inline ? " cv-inline" : ""}" data-cv="${q}"><div class="cv-tete"><b class="cv-t">La carte du vol</b><span class="cv-st">${titre}</span>${o.fermer ? `<button type="button" class="cv-x" data-cv-x aria-label="Fermer la carte">×</button>` : ""}</div>
      <div class="cv-corps"><div class="cv-defil" tabindex="0" aria-label="La trajectoire : fais-la défiler pour voir toutes les missions">${svg}</div>${alti}</div>
      <div class="cv-info" aria-live="polite"></div></div>`;
  }
  function info(box, k) {          // la mission touchée sur la carte : son texte, et y aller
    const P = PM(); if (!P) return; const L = P.liste(), x = L[k], cour = P.courante(), kc = cour ? cour.n - 1 : L.length; if (!x) return;
    const zone = box.querySelector(".cv-info"); box.querySelectorAll(".cv-n.cv-choisi").forEach((n) => n.classList.remove("cv-choisi"));
    const n = box.querySelector(`.cv-n[data-k="${k}"]`); if (n) n.classList.add("cv-choisi");
    const dest = x.module ? "module:" + x.module : x.va;
    const et = `<span class="cv-i-et">Mission ${x.n} · Étape ${x.etape} : ${esc(x.titre)}</span>`;
    let h;
    if (k === kc) h = `${et}<p>${esc(texte(x.t, 260))}</p><div class="cv-i-b">${dest ? `<button type="button" class="btn" data-cv-go="${k}">${x.module ? "Ouvrir la série →" : "J'y vais →"}</button>` : `<span class="etiquette">à faire en vrai, dans la salle</span>`}<span class="cv-i-q">C'est ta mission du moment.</span></div>`;
    else if (x.fait) h = `${et}<p>✓ ${esc(texte(x.t, 260))}</p><div class="cv-i-b">${dest ? `<button type="button" class="btn sec" data-cv-go="${k}">${x.module ? "Refaire la série →" : "Y retourner →"}</button>` : ""}<span class="cv-i-q">Faite${x.quand ? " le " + new Date(x.quand).toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : ""} : tes points restent acquis.</span></div>`;
    else h = `${et}<p class="cv-i-pas">${esc(texte(x.t, 260))}</p><div class="cv-i-b"><span class="cv-i-q">Pas encore : finis d'abord la mission ${kc + 1}.</span></div>`;
    zone.innerHTML = h;
  }
  function brancher(box) {
    const defil = box.querySelector(".cv-defil"), P = PM(); if (!defil || !P) return;
    const cour = P.courante(), kc = cour ? cour.n - 1 : P.liste().length - 1;
    info(box, Math.max(0, kc));
    requestAnimationFrame(() => { const n = box.querySelector(`.cv-n[data-k="${Math.max(0, kc)}"] .cv-pt`); if (n && defil.clientWidth) { const x = +n.getAttribute("cx"); defil.scrollLeft = Math.max(0, x - defil.clientWidth / 2); } });
  }
  function choisir(box, k) { info(box, k); }
  D0.addEventListener("click", (ev) => {
    const box = ev.target.closest(".cv"); if (!box) return;
    if (ev.target.closest("[data-cv-x]")) { fermerCarte(); return; }
    const go = ev.target.closest("[data-cv-go]");
    if (go) {
      const P = PM(), x = P && P.liste()[+go.dataset.cvGo]; if (!x) return; const cour = P.courante();
      fermerCarte();
      if (cour && cour.id === x.id && PP()) PP().continuer(); else if (PP() && PP().aller) PP().aller(x.module ? "module:" + x.module : x.va, x.id);
      return;
    }
    const n = ev.target.closest(".cv-n"); if (n) choisir(box, +n.dataset.k);
  });
  D0.addEventListener("keydown", (ev) => {
    const box = ev.target.closest && ev.target.closest(".cv-defil"); if (!box || (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft")) return;
    const c = box.closest(".cv"), s = c.querySelector(".cv-n.cv-choisi"), k = s ? +s.dataset.k : 0, L = c.querySelectorAll(".cv-n"), nk = Math.max(0, Math.min(L.length - 1, k + (ev.key === "ArrowRight" ? 1 : -1)));
    ev.preventDefault(); choisir(c, nk); const p = c.querySelector(`.cv-n[data-k="${nk}"] .cv-pt`); if (p) { const x = +p.getAttribute("cx"); if (x < box.scrollLeft + 30 || x > box.scrollLeft + box.clientWidth - 30) box.scrollLeft = x - box.clientWidth / 2; }
  });
  function poser(z, o) {          // dessine la carte dans z ; sur un écran large, à la largeur exacte du cadre (sans défiler), mesurée une fois posée
    z.innerHTML = carte(o); let box = z.querySelector(".cv"); if (!box) return;
    const dz = box.querySelector(".cv-defil"), sv = dz && dz.querySelector(".cv-svg"), lw = dz ? dz.clientWidth : 0;
    if ((g.innerWidth || 0) >= 640 && sv && lw > 300 && Math.abs(+sv.getAttribute("width") - lw) > 2) { z.innerHTML = carte(Object.assign({}, o, { lw })); box = z.querySelector(".cv"); }
    brancher(box);
  }
  let carteCle = null;
  function enLigne() {          // en tête de « Les étapes » (redessinée quand l'onglet s'ouvre : cachée, elle n'a pas de largeur)
    const z = $("cv-etapes"); if (!z || !PM() || !PM().liste) return;
    const P = PM(), cle = JSON.stringify([P.liste().map((x) => (x.fait ? 1 : 0)).join(""), PP() && PP().niveau() ? PP().niveau().note : 0, mien(), Math.round((g.innerWidth || 0) / 50), z.clientWidth > 0]);
    if (cle === carteCle) return; carteCle = cle;
    poser(z, { inline: true });
  }
  D0.addEventListener("click", (ev) => { if (ev.target.closest('.pl-nav [data-s="etapes"]')) setTimeout(enLigne, 30); });
  function ouvrirCarte() {          // par-dessus la barre de mission
    let p = $("cv-pan");
    if (!p) { p = D0.createElement("div"); p.id = "cv-pan"; p.className = "cv-pan no-print"; p.setAttribute("role", "dialog"); p.setAttribute("aria-label", "La carte du vol"); D0.body.appendChild(p); }
    if (g.PLANEUR_LUMIERE && g.PLANEUR_LUMIERE.active()) g.PLANEUR_LUMIERE.eteindre();
    p.hidden = false; D0.documentElement.classList.add("cv-ouvert"); poser(p, { fermer: true });
    const x = p.querySelector("[data-cv-x]"); if (x) x.focus();
  }
  function fermerCarte() { const p = $("cv-pan"); if (!p || p.hidden) return; p.hidden = true; p.innerHTML = ""; D0.documentElement.classList.remove("cv-ouvert"); }
  D0.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { if ($("br") && !$("br").hidden) fermerRetour(); else fermerCarte(); } });
  D0.addEventListener("pointerdown", (ev) => { const p = $("cv-pan"); if (p && !p.hidden && !p.contains(ev.target) && !ev.target.closest("#mm")) fermerCarte(); }, true);

  /* ---------- 1. Le retour ---------- */
  let vuAvant = 0; try { vuAvant = +localStorage.getItem(KV) || 0; } catch (e) { vuAvant = 0; }          // la visite d'avant (lue avant d'écrire celle d'aujourd'hui)
  const noterVisite = () => { try { localStorage.setItem(KV, String(Date.now())); } catch (e) { /* rien */ } };
  const dernierPassage = () => { let t = 0; try { t = +localStorage.getItem(KT) || 0; } catch (e) { t = 0; } return Math.max(vuAvant, t); };          // ici, ou son dernier travail (le compte le donne)
  // le compte a répondu (ou il n'y en a pas) : sync.js a pu reprendre un travail plus récent, et recharger la page. f(sur) : sur = le
  // compte a répondu ; sinon (3 s sans réponse), on n'attend plus, mais la visite n'est notée qu'à sa réponse (s'il recharge la page, elle décide à nouveau)
  const FIN = ["ok", "hors", "erreur", "prof", "apercu"];
  function quandPret(f, apres) {
    let fait = false, fini = false;
    const go = (sur) => { if (fait) return; fait = true; clearTimeout(t); f(sur); if (sur) fin(); };
    const fin = () => { if (fini) return; fini = true; D0.removeEventListener("planeur-sync", ec); clearTimeout(t2); apres(); };
    const ec = (ev) => { if (FIN.indexOf(ev.detail) >= 0) { if (!fait) setTimeout(() => go(true), 60); else fin(); } };
    D0.addEventListener("planeur-sync", ec);
    const deja = FIN.indexOf(g.PLANEUR_SYNC_ETAT) >= 0, t = setTimeout(() => go(deja), deja ? 60 : 3000), t2 = setTimeout(fin, 20000);
  }
  function bonRetour(abs, der) {
    const P = PM(), Pts = PP(); if (!P || !P.liste || !Pts) return false;
    const m = P.courante(), L = P.liste(), faits = L.filter((x) => x.fait); if (!m || !faits.length) return false;
    const N = Pts.niveau(), Dp = lire(K1) || {}, eq = String(((Dp.f || {}).eqNom) || "").trim(), jours = Math.max(1, Math.round(abs / JOUR)), d = mien();
    // la dernière fois : les missions faites dans les douze heures avant la plus récente de cette visite-là (pas celles que la page vient de cocher)
    const dates = faits.filter((x) => x.quand > 0 && (!der || x.quand <= der + 5000)).sort((a, b) => a.quand - b.quand);
    let derniers = [], quand = "";
    if (dates.length) { const tmax = dates[dates.length - 1].quand; derniers = dates.filter((x) => x.quand >= tmax - 12 * 3600e3).slice(-3); quand = new Date(tmax).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }); }
    else { const av = L[m.n - 2]; if (av && av.fait) derniers = [av]; }
    const pct = Math.round(100 * faits.length / L.length);
    let b = $("br");
    if (!b) { b = D0.createElement("div"); b.id = "br"; b.className = "br-fond no-print"; b.setAttribute("role", "dialog"); b.setAttribute("aria-modal", "true"); b.setAttribute("aria-labelledby", "br-t"); D0.body.appendChild(b); }
    b.innerHTML = `<div class="br-carte">
      <button type="button" class="br-x" data-br="x" aria-label="Fermer">×</button>
      <span class="br-et">Projet planeur · ta dernière visite, il y a ${jours} jour${jours > 1 ? "s" : ""}</span>
      <h2 id="br-t">Bon retour${eq ? `, équipe « ${esc(eq)} »` : ""} !</h2>
      ${d ? `<div class="br-avion">${portrait(d)}</div>` : ""}
      <div class="br-bloc"><b>${derniers.length ? `La dernière fois${quand ? ` (${esc(quand)})` : ""}, tu as fait :` : "Où tu en es :"}</b>${derniers.length ? `<ul>${derniers.map((x) => `<li><span aria-hidden="true">✓</span> ${esc(texte(x.t, 110))}</li>`).join("")}</ul>` : ""}</div>
      <div class="br-prog"><span>Mission ${m.n} sur ${m.total} · Étape ${m.etape} : ${esc(m.titre)}</span><div class="br-jauge" role="img" aria-label="${faits.length} missions faites sur ${L.length}"><i style="width:${pct}%"></i></div>
        <small>${faits.length} mission${faits.length > 1 ? "s" : ""} faite${faits.length > 1 ? "s" : ""} sur ${L.length}${N ? ` · niveau ${N.n}, ${esc(N.nom)} · ${fr(N.note, 1)} / 20` : ""}</small></div>
      <div class="br-mission"><b>Aujourd'hui, ta mission</b><p>${esc(texte(m.t, 240))}</p></div>
      <div class="br-b"><button type="button" class="btn" data-br="go">Continuer →</button><button type="button" class="btn sec" data-br="carte">La carte du vol</button></div></div>`;
    b.hidden = false; D0.documentElement.classList.add("br-ouvert");
    const go = b.querySelector('[data-br="go"]'); if (go) go.focus();
    return true;
  }
  function fermerRetour() { const b = $("br"); if (!b || b.hidden) return; b.hidden = true; D0.documentElement.classList.remove("br-ouvert"); }
  D0.addEventListener("click", (ev) => {
    const b = $("br"); if (!b || b.hidden || !b.contains(ev.target)) return;
    const a = ev.target.closest("[data-br]"); if (!a) { if (ev.target === b) fermerRetour(); return; }
    fermerRetour();
    if (a.dataset.br === "go" && PP()) PP().continuer(); else if (a.dataset.br === "carte") ouvrirCarte();
  });

  /* ---------- au départ ---------- */
  function rafraichir() { haut(); enLigne(); }
  D0.addEventListener("planeur-points", rafraichir);
  g.addEventListener("planeur-idee", () => { haut(); if (g.PLANEUR_SIM_REDESSINER) g.PLANEUR_SIM_REDESSINER(); });
  { let tR = 0; g.addEventListener("resize", () => { clearTimeout(tR); tR = setTimeout(enLigne, 300); }); }
  g.PLANEUR_IMMERSION = { icone, carte: ouvrirCarte, fermerCarte, bonRetour: (j) => bonRetour((j || 14) * JOUR), fermerRetour, portrait: () => { const d = mien(); return d ? portrait(d) : ""; } };
  rafraichir();
  if (g.PLANEUR_SIM_REDESSINER) g.PLANEUR_SIM_REDESSINER();
  if (PP() && PP().bientot) PP().bientot();          // la barre de mission, avec le planeur de l'élève
  const veut = location.hash === "#continuer";
  quandPret(() => {
    const der = dernierPassage(), montre = der > 0 && Date.now() - der >= ABSENCE ? bonRetour(Date.now() - der, der) : false;
    if (veut) { if (location.hash === "#continuer") history.replaceState(null, "", location.pathname + location.search); if (!montre && PP()) PP().continuer(); }
  }, () => {          // la visite d'aujourd'hui (puis toutes les minutes, et quand la page passe derrière)
    noterVisite(); setInterval(() => { if (!D0.hidden) noterVisite(); }, 60000);
    D0.addEventListener("visibilitychange", () => { if (D0.hidden) noterVisite(); });
  });
})(window);
