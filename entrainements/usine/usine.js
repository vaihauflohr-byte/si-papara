/* =====================================================================
   SI Papara — Usine 3D : la page (27 décembre 2026)
   La boucle (temps, automate, image), l'œil, les boutons, les étiquettes, les entrées et sorties, le programme, la mémoire.
     U.E           l'état de la page : scène, ligne, machine (K), vue (V), habillage (H), œil (cam), essai en cours…
     U.ouvrir(o)   pose une ligne : { scene } ou { ligne, prog } ; U.programmer(), U.lancer(), U.arreter(), U.zero(), U.dire()
   Les missions et leur vérification : missions.js. La machine : monde.js. Son apparence : formes.js.
   ===================================================================== */
(function (SIP) {
"use strict";
const U = SIP.USINE, G3 = SIP.G3, SA = window.SchemasAutomate, PR = window.SchemasProgramme, $ = (q) => document.querySelector(q), $$ = (q, z) => [...(z || document).querySelectorAll(q)];
const esc = (U.esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]));
const E = (U.E = { scene: null, ligne: null, K: null, V: null, H: null, cam: new G3.Camera(), run: false, pause: false, vit: 1, etiq: true, ong: "mission", essai: null, sale: true, mode: "mission", libre: false });
const calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches, tel = () => window.innerWidth <= 900;

/* ---------- qui travaille, et sa mémoire dans ce navigateur ---------- */
const session = (U.session = () => (SIP.session && SIP.session.get ? SIP.session.get() : null));
U.apercu = () => !!(SIP.apercu && SIP.apercu.actif && SIP.apercu.actif());
const prof = () => { try { return !!sessionStorage.getItem("sip_prof"); } catch (e) { return false; } };
U.qui = () => { const s = session(); return prof() ? "prof" : s ? String(s.eleve_id || s.nom || "eleve") : "appareil"; };
const CLE = () => "sip-usine:" + U.qui();
// Quand le professeur regarde le programme d'un étudiant (E.regard, plus bas), la mémoire est à part : elle disparaît avec l'onglet.
U.memoire = () => { if (E.regard) return JSON.parse(JSON.stringify(E.regard.mem || {})); try { const d = JSON.parse(localStorage.getItem(CLE()) || "null"); return d && typeof d === "object" && !Array.isArray(d) ? d : {}; } catch (e) { return {}; } };
U.memoriser = (d) => { if (E.regard) { E.regard.mem = JSON.parse(JSON.stringify(d)); return true; } try { localStorage.setItem(CLE(), JSON.stringify(d)); return true; } catch (e) { return false; } };

/* ---------- un mot à l'élève, par-dessus la machine ---------- */
let tDit = 0;
U.dire = (h, sorte, ms) => { const z = $("#us-dit"); clearTimeout(tDit); z.className = "us-dit " + (sorte || ""); z.innerHTML = h || ""; z.hidden = !h; if (h) tDit = setTimeout(() => { z.hidden = true; }, ms || Math.max(3500, h.length * 65)); };
U.fenetre = (titre, html) => { const d = $("#us-fen"); $("#us-fen-t").textContent = titre; $("#us-fen-c").innerHTML = html; $("#us-fen-c").scrollTop = 0; if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute("open", ""); } return d; };
U.fermer = () => { for (const d of $$("dialog")) if (d.open) { if (d.close) d.close(); else d.removeAttribute("open"); } };

/* =====================================================================
   POSER UNE LIGNE
   ===================================================================== */
const PIECE = { id: "api", type: "api", ref: "API1", p: { modele: "usine" }, prog: null };
U.API = PIECE;
U.ouvrir = (o) => {
  const avant = E.regard; E.regard = o.regard || null; if (avant && !E.regard) U.finRegard();
  E.essai = null; E.scene = o.scene || null; E.v = o.v || U.commande(U.qui()); E.ligne = U.propre(o.ligne || o.scene.ligne(E.v)); E.pancartes = o.scene && o.scene.pancartes ? o.scene.pancartes(E.v) : []; E.oeil = (o.scene && o.scene.vue) || null; E.nomProg = o.cle || (o.scene ? o.scene.id : "");
  const m = U.memoire(), P = o.prog || (m.prog && m.prog[E.nomProg]); PIECE.prog = P ? SA.validerProg(P) : U.progVide(E.ligne); histo = [JSON.stringify(PIECE.prog)]; pos = 0; E.main = {}; E.graine = o.graine || 1 + (U.hacher(U.qui()) % 9973); E.flux = o.flux || {}; U.monter();
  cadrer(true); E.cam.bord = Math.max(4, Math.hypot(...E.H.boite.map((x) => x / 2)) + 2);
};
// refaire la machine, à neuf : les colis repartent du tunnel, l'automate garde son programme
U.monter = (flux, graine) => {
  E.flux = flux || E.flux; const K = (E.K = new U.Machine(E.ligne, PIECE.prog, { graine: graine || E.graine, flux: E.flux })); K.main = E.main || {}; if (E.pilote) { K.api = E.pilote(E.v, K.m); if (E.panne && !E.panne.fini) K.m.casser(E.panne.p); } E.H = U.habiller(E.V, K.m, { grille: E.mode === "construire" && !E.run }); if (E.run) K.demarrer(); K.m.suivi.push(evenement); etiquettes(); pupitre(); panneauES(); E.sale = true; barre(); if (E.ong === "prog") vueProg();
};
function evenement(d) { if (E.essai || E.panne) return; const K = d.c && U.COLIS[d.c.k], un = K && K.une ? "Une" : "Un", e = K && K.une ? "e" : ""; if (d.quoi === "parti" && !d.ok) U.dire(d.c.plein != null ? "Une caisse est partie sans être pleine." : `${un} ${K.nom} est parti${e} au mauvais endroit.`, "ko"); if (d.quoi === "tombe") U.dire(`${un} ${K.nom} est tombé${e} par terre.`, "ko");
  if (d.quoi === "renverse") U.dire(d.cause === "deborde" ? "La caisse déborde : la vanne est restée ouverte trop longtemps." : d.cause === "goutte" ? "Le bec goutte encore, et la caisse est déjà partie : du produit tombe sur le tapis." : "Du produit tombe sur le tapis : la vanne est ouverte et il n'y a pas de caisse dessous.", "ko"); }

/* ---------- lancer, arrêter, remettre à zéro ---------- */
U.vide = () => PR.resume(PIECE.prog, PIECE).vide;
U.erreurs = () => SA.analyser(SA.validerProg(PIECE.prog), U.NE, U.NS).erreurs;
U.pret = (sans) => { if (U.vide()) { U.dire("Le programme est vide. Touche « Programmer » pour l'écrire.", "ko"); if (!sans) U.onglet("mission"); return false; } const L = U.erreurs(); if (L.length) { U.dire(`Le programme a ${L.length > 1 ? L.length + " erreurs" : "une erreur"}, l'automate le refuse : ${esc(L[0].texte)}`, "ko", 9000); return false; } return true; };
U.lancer = () => { if (E.essai || (!E.pilote && !U.pret())) return false; E.pause = false; E.run = true; E.main = {}; if (E.mode === "construire") U.monter(); E.K.main = E.main; if (!E.pilote) E.K.charger(PIECE.prog); E.K.demarrer(); barre(); panneauES(); U.dire(U.aPupitre() ? "L'automate est en marche. Appuie sur <b>S1</b>, sur le pupitre." : "L'automate est en marche.", "ok"); return true; };
U.arreter = () => { if (E.essai) return U.finirEssai && U.finirEssai(null); E.run = false; E.K.arreter(); if (E.mode === "construire") U.monter(); barre(); panneauES(); if (U.surbrillance) U.surbrillance(); };
U.zero = () => { if (E.essai) return; E.K.m.zero(); if (E.run) E.K.demarrer(); E.sale = true; U.dire(""); };
U.aPupitre = () => E.ligne.pieces.some((q) => q.t === "pupitre");
function barre() {
  const r = $("#us-run"), run = E.run || !!E.essai; r.classList.toggle("marche", run); r.querySelector("span").textContent = E.essai ? "Arrêter l'essai" : E.run ? "Arrêter" : "Lancer"; r.querySelector("path").setAttribute("d", run ? "M6.500 6.500h11v11h-11z" : "M7 4.500v15l12-7.500z");
  if (U.surbrillance && E.mode === "construire") U.surbrillance(); const p = $('[data-o="pause"]'); p.setAttribute("aria-pressed", E.pause); p.querySelector("span").textContent = E.pause ? "Reprendre" : "Pause"; p.title = E.pause ? "Le temps est arrêté : reprendre (Espace)" : "Arrêter le temps (Espace)"; $$("[data-vit]").forEach((b) => { b.setAttribute("aria-pressed", !E.essai && +b.dataset.vit === E.vit); b.disabled = !!E.essai; }); $('[data-o="zero"]').disabled = !!E.essai; $('[data-o="etiquettes"]').setAttribute("aria-pressed", E.etiq);
  const z = $("#us-api"); z.className = "us-api" + (E.essai ? " essai" : E.run ? " run" : ""); z.innerHTML = E.essai ? E.essai.bandeau : E.pause ? `<span class="pt"></span><span><b>Le temps est arrêté.</b></span>` : E.run ? `<span class="pt"></span><span>Automate en <b>marche</b></span>` : `<span class="pt"></span><span>Automate à l'<b>arrêt</b></span>`;
}
U.barre = barre;

/* =====================================================================
   LA BOUCLE : le temps, l'automate, l'image
   ===================================================================== */
let der = 0, acc = 0, sig = "", tPan = 0;
function tour() { const T = E.essai; if (T) { const r = T.T.pas(); if (r) { U.finirEssai(r); return false; } } E.K.tour(); U.relacher(); return true; }
function boucle(ts) {
  requestAnimationFrame(boucle); const dt = Math.min(0.1, Math.max(0, (ts - der) / 1000)); der = ts; if (document.hidden || !E.K || !E.V.gl) return;
  if (!E.pause) { acc += dt * (E.essai ? E.essai.vit : E.vit); const t0 = performance.now(); while (acc >= U.DT) { acc -= U.DT; if (!tour()) { acc = 0; break; } if (performance.now() - t0 > 24) { acc = 0; break; } } }
  const m = E.K.m, s = empreinte(m), bouge = E.cam.avancer(dt); if (s !== sig || bouge || E.sale || E.eclat) {                // rien n'a bougé : on ne redessine pas (la batterie d'une tablette compte)
    sig = s; E.sale = false; if (E.eclat) { E.eclat -= dt; if (E.eclat <= 0) E.eclat = 0; const k = E.eclat ? 0.55 + 0.45 * Math.cos(E.eclat * 9) : 0; for (const n of E.V.N) if (n.q && n.q === E.eclatQ) n.x = k; }
    E.H.maj(dt || 0.016); E.V.dessiner(E.cam); placer(); E.V.rythme(ts - (E.avant || ts)); E.avant = ts;
  } else E.avant = 0;
  if (ts - tPan > 90) { tPan = ts; valeurs(); if (E.ong === "prog") { if (E.pilote) U.vuePilote(); else PR.live.maj(etatApi()); } if (U.suivreEssai) U.suivreEssai(); }
}
function empreinte(m) { let a = 0, b = ""; for (const c of m.colis) a += c.x * 1.7 + c.z * 2.3 + c.y * 3.1 + c.id; for (const q of m.Q) { a += (q.e.u || 0) + (q.e.s || 0) * 5; } for (const x of m.ES) b += m.valeur(x) ? "1" : "0"; return a.toFixed(4) + b + m.colis.length + (m.run ? "r" : ""); }
const etatApi = () => ({ appareils: { API1: { alim: true, run: E.K.marche, actif: E.K.marche && !!E.K.api, api: E.K.api ? E.K.api.etat() : null } } });

/* =====================================================================
   LES ÉTIQUETTES, posées sur l'image
   ===================================================================== */
let ET = [];
function etiquettes() {
  const z = $("#us-etq"); z.hidden = !E.etiq; z.innerHTML = ""; ET = []; const monde = (q, p) => { const [x, y] = U.tr(q, p[0], p[2]); return [x, p[1], y]; };
  for (const a of E.H.ancres) { const e = document.createElement("span"); e.className = "us-e" + (a.borne.s === "Q" ? " s" : ""); e.textContent = a.borne.nom; e.dataset.et = a.borne.nom; z.appendChild(e); ET.push({ e, b: a.borne, p: monde(a.q, a.p), l: a.borne.nom.length * (tel() ? 6.4 : 7.4) + 27 }); }
  const PC = E.scene ? E.pancartes : E.K.m.Q.filter((q) => q.t === "depart" || q.t === "toboggan").map((q) => ({ q: q.id, t: q.t === "depart" ? "Départ" : "Chariot", s: { tout: "tous les colis", petit: "les petits", grand: "les grands" }[q.p.attend] }));
  for (const c of PC) { const q = E.K.m.Q.find((x) => x.id === c.q); if (!q) continue; const e = document.createElement("span"); e.className = "us-pc"; e.innerHTML = `${esc(c.t)} <b>0</b><small>${esc(c.s)}</small>`; z.appendChild(e); ET.push({ e, pc: q, n: e.querySelector("b"), p: monde(q, q.t === "toboggan" ? [1.7, 1.15, 0] : [0, 1.62, 0]), l: 96 }); }
}
U.etiquettes = etiquettes;
// Posés sur l'image : l'état de l'automate, en haut à gauche (les pancartes et les étiquettes passent dessous) et, au téléphone,
// la colonne des vues, en bas à gauche (elles passent à sa droite).
let obsK = "", OBS = [];
function obstacles(W, H) {
  const api = $("#us-api"), oe = document.querySelector(".us-oeil"), k = `${W}x${H}:${api ? api.textContent.length : 0}`; if (k === obsK) return OBS; obsK = k; OBS = [];
  if (api && api.offsetWidth) OBS.push({ x: api.offsetLeft - 4, y: api.offsetTop - 4, l: api.offsetWidth + 8, h: api.offsetHeight + 7 });
  if (oe && oe.offsetWidth && oe.offsetWidth < 70) OBS.push({ x: oe.offsetLeft - 4, y: oe.offsetTop - 3, l: oe.offsetWidth + 7, h: oe.offsetHeight + 8, droite: 1 }); return OBS;
}
function placer() {
  if (U.placerPlus) U.placerPlus(); if (!E.etiq) return; const cv = E.V.cv, W = cv.clientWidth, H = cv.clientHeight, P = [];
  for (const t of ET) { const p = E.cam.ecran(t.p), vis = p && p[0] > -0.05 && p[0] < 1.05 && p[1] > -0.05 && p[1] < 1.05; t.e.style.visibility = vis ? "" : "hidden"; if (!vis) continue; t.x = p[0] * W - t.l / 2; t.y = p[1] * H - (t.pc ? 44 : 11); t.h = t.pc ? 42 : tel() ? 18 : 21; P.push(t); }
  P.sort((a, b) => (b.pc ? 1 : 0) - (a.pc ? 1 : 0) || a.y - b.y); const F = obstacles(W, H).slice();
  for (const t of P) { for (let k = 0; k < 7; k++) { const o = F.find((f) => t.x < f.x + f.l && t.x + t.l > f.x && t.y < f.y + f.h && t.y + t.h > f.y); if (!o) break; if (o.droite) t.x = o.x + o.l + 1; else t.y = o.y + o.h + 1; } F.push(t); t.e.style.transform = `translate(${Math.round(t.x)}px,${Math.round(t.y)}px)`; }
}

/* =====================================================================
   L'ŒIL ET LA MAIN : tourner, glisser, zoomer, toucher
   ===================================================================== */
// toute la ligne dans l'image, entre la barre d'état et les boutons du bas
const cadreDe = (az, el) => { const w = E.V.cv.clientWidth, h = Math.max(1, E.V.cv.clientHeight), bas = Math.min(0.2, 70 / h);
  if (!E.cam.voirTout || !U.boitesDe) { const b = E.H.boite, l = Math.hypot(b[1] - b[0], b[3] - b[2]), f = E.cam.angleV(w / h), g = Math.min(f, 2 * Math.atan(Math.tan(f / 2) * (w / h))); return { c: [(b[0] + b[1]) / 2, 0.45, (b[2] + b[3]) / 2], d: Math.max(4, ((l / 2 + 0.5) / Math.sin(g / 2)) * 0.8), az, el }; }   // image3d.js ou formes.js pas encore à jour sur cet appareil : le cadrage d'avant
  const r = E.cam.voirTout(U.boitesDe(E.K.m.Q), az, el, w / h, 0.03, 0.06, 0.03 + bas); r.d = Math.max(4, r.d); return r; };   // en haut : les pancartes ; en bas : les boutons
function cadrer(vite) { const o = E.oeil || { az: 0.42, el: 0.56 }; E.cam.aller(cadreDe(o.az, o.el), vite || calme); E.libre = false; E.sale = true; }   // E.libre : l'étudiant a tourné la vue lui-même
U.cadrer = cadrer;
function oeil(k) {
  E.sale = true; E.libre = true; if (k === "plus" || k === "moins") return E.cam.zoomer(k === "plus" ? 0.8 : 1.25);
  if (k === "3d") return cadrer(); E.cam.aller(k === "haut" ? cadreDe(0, 1.54) : cadreDe(0, 0.2), calme);
}
const point = (e) => { const r = E.V.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r.height]; };
U.point = point;
// la pièce sous le pointeur (chercher une panne, construire)
U.viserPiece = (x, y) => { const R = E.cam.rayon(x, y); let best = null; for (const q of E.K.m.Q) { const d = G3.toucher(G3.rayonLocal(R, q.x, 0, q.z, ((q.r & 3) * Math.PI) / 2), U.volume(q)); if (d != null && (!best || d < best.d)) best = { d, q }; } return best && best.q; };
U.viser = (x, y) => { const R = E.cam.rayon(x, y); let best = null; for (const z of E.H.zones) { const L = G3.rayonLocal(R, z.q.x, 0, z.q.z, ((z.q.r & 3) * Math.PI) / 2), d = G3.toucher(L, z.b); if (d != null && (!best || d < best.d)) best = { d, z }; } return best && best.z; };
const doigts = new Map(); let geste = null;
function brancherOeil() {
  const cv = E.V.cv; cv.addEventListener("contextmenu", (e) => e.preventDefault());
  cv.addEventListener("pointerdown", (e) => {
    const [x, y, h] = point(e); doigts.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x2) { void x2; } cv.focus({ preventScroll: true });
    if (doigts.size === 2) { if (geste && geste.z) lacher(geste); if (U.annulerGeste) U.annulerGeste(); const [a, b] = [...doigts.values()]; geste = { k: "deux", l: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h }; return; } if (doigts.size > 2) return;
    if (U.prendre && e.button === 0 && U.prendre(x, y, e)) { geste = { k: "piece" }; return; }
    const z = e.button === 0 && (E.mode !== "construire" || E.run) ? U.viser(x, y) : null; if (z && z.quoi === "bouton") { geste = { k: "bouton", z }; presser(z.c, true); return; }
    geste = { k: e.button === 2 || e.button === 1 || e.shiftKey ? "glisse" : "tourne", x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, h, armoire: z && z.quoi === "armoire" }; cv.classList.add("tourne");
  });
  cv.addEventListener("pointermove", (e) => {
    if (!doigts.has(e.pointerId)) { if (e.pointerType === "mouse") { const [x, y] = point(e); cv.classList.toggle("main", E.panne || (E.mode === "construire" && !E.run) ? !!U.viserPiece(x, y) : !!U.viser(x, y)); } return; } doigts.set(e.pointerId, [e.clientX, e.clientY]); if (!geste) return;
    if (geste.k === "piece") { const [x, y] = point(e); U.deplacer(x, y, e); E.sale = true; return; }
    if (geste.k === "deux" && doigts.size >= 2) { const [a, b] = [...doigts.values()], l = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (l > 10) E.cam.zoomer(geste.l / l); (E.libre = true, E.cam).glisser((m[0] - geste.m[0]) / geste.h, (m[1] - geste.m[1]) / geste.h); geste.l = l; geste.m = m; E.sale = true; return; }
    if (geste.k === "tourne") (E.libre = true, E.cam).tourner(((e.clientX - geste.x) / geste.h) * 3.4, ((e.clientY - geste.y) / geste.h) * 2.4); if (geste.k === "glisse") (E.libre = true, E.cam).glisser((e.clientX - geste.x) / geste.h, (e.clientY - geste.y) / geste.h); geste.x = e.clientX; geste.y = e.clientY; E.sale = true;
  });
  const lacher = (g) => { if (g.k === "bouton") presser(g.z.c, false); };
  const fin = (e) => { doigts.delete(e.pointerId); if (!geste) return; const g = geste; geste = null; cv.classList.remove("tourne"); if (g.k === "piece") { U.poser(e.type === "pointercancel"); return; } lacher(g); if (e.type === "pointerup" && Math.hypot(e.clientX - g.x0, e.clientY - g.y0) < 6) { const [x, y] = point(e); if (U.clic) U.clic(x, y); else if (E.mode === "construire" && !E.run) U.clicConstruire(x, y); else if (g.armoire) U.programmer(); } };
  cv.addEventListener("pointerup", fin); cv.addEventListener("pointercancel", fin); cv.addEventListener("wheel", (e) => { e.preventDefault(); E.cam.zoomer(Math.exp(Math.max(-60, Math.min(60, e.deltaY * (e.deltaMode ? 16 : 1))) * 0.0022)); E.sale = true; }, { passive: false });
  cv.addEventListener("keydown", (e) => { const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.09], ArrowDown: [0, -0.09] }[e.key]; if (U.touche && U.touche(e)) { e.preventDefault(); return; } if (k) (E.libre = true, E.cam).tourner(k[0], k[1]); else if (e.key === "+" || e.key === "=") E.cam.zoomer(0.88); else if (e.key === "-") E.cam.zoomer(1.14); else return; e.preventDefault(); E.sale = true; });
}

/* ---------- le pupitre : les mêmes boutons, sous le doigt ---------- */
// un appui très court (un doigt qui tapote) dure au moins 0,15 s de machine : l'automate a le temps de le voir
const tenus = {}, aLacher = {}; U.relacher = () => { for (const c of Object.keys(aLacher)) if (E.K.m.t >= tenus[c]) { E.K.m.bouton(c, 0); delete aLacher[c]; } };
const COUL = { vert: "#18843f", rouge: "#d3261b", bleu: "#2368c4", au: "#d3261b" };   // des teintes sur lesquelles le blanc se lit (contraste d'au moins 4,5)
function presser(c, v) { if (E.essai) { if (v) U.dire("Pendant la vérification, l'essai appuie lui-même sur les boutons."); return; } const q = E.K.m.Q.find((x) => x.t === "pupitre"); if (!q) return; if (c === "AU") { if (v) E.K.m.bouton("AU", !q.e.AU); } else if (v) { E.K.m.bouton(c, 1); tenus[c] = E.K.m.t + 0.15; delete aLacher[c]; } else if (E.K.m.t < tenus[c]) aLacher[c] = 1; else E.K.m.bouton(c, 0); if (v && !E.run && !E.dejaDit) { E.dejaDit = 1; U.dire("L'automate est à l'arrêt : rien ne répond. Écris ton programme, puis touche « Lancer »."); } E.sale = true; boutons(); }
function pupitre() {
  const z = $("#us-pup"); if (!U.aPupitre()) { z.innerHTML = ""; return; } z.innerHTML = U.PIECES.pupitre.boutons.map((b) => `<button type="button" class="us-bt${b.k === "au" ? " au" : ""}" data-c="${b.c}" style="--c:${COUL[b.coul]}"><i aria-hidden="true"></i><span>${esc(b.k === "au" ? "Urgence" : b.c === "S3" ? "Acquitter" : b.nom)}</span></button>`).join("");
  $$(".us-bt", z).forEach((b) => { const c = b.dataset.c, e = E.K.m.ES.find((x) => x.c === c && x.q.t === "pupitre"); b.querySelector("i").textContent = e ? (e.nom.length <= 4 ? e.nom : "") : ""; b.title = (e ? e.nom + " : " : "") + U.PIECES.pupitre.boutons.find((x) => x.c === c).nom; let tenu = false; const on = () => { if (!tenu) { tenu = true; presser(c, true); } }, off = () => { if (tenu) { tenu = false; presser(c, false); } };
    b.addEventListener("pointerdown", (ev) => { if (ev.button) return; try { b.setPointerCapture(ev.pointerId); } catch (x) { void x; } on(); }); for (const t of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(t, off); b.addEventListener("contextmenu", (ev) => ev.preventDefault());
    b.addEventListener("keydown", (ev) => { if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) { ev.preventDefault(); on(); } }); b.addEventListener("keyup", (ev) => { if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); off(); } }); b.addEventListener("blur", off); }); boutons();
}
function boutons() { const q = E.K.m.Q.find((x) => x.t === "pupitre"); if (q) $$("#us-pup .us-bt").forEach((b) => { const v = !!q.e[b.dataset.c]; b.classList.toggle("p", v); if (b.dataset.c === "AU") b.setAttribute("aria-pressed", v); }); }

/* =====================================================================
   LE PANNEAU : entrées et sorties, programme
   ===================================================================== */
U.onglet = (k) => { E.ong = k; for (const b of $$(".us-ongs button")) b.setAttribute("aria-selected", b.dataset.ong === k); for (const [id, n] of [["#us-mission", "mission"], ["#us-es", "es"], ["#us-prog", "prog"]]) $(id).hidden = n !== k; if (k === "prog") vueProg(); else PR.live.fermer(); if (k === "es") valeurs(); if (k === "mission" && U.vueMission && E.mode !== "mission") U.vueMission(); };
function panneauES() {
  const z = $("#us-es"), main = !E.K.marche && !E.essai, L = E.K.m.ES, lig = (b) => `<tr data-b="${esc(b.nom)}"><td class="l">${b.s === "Q" && main ? `<button type="button" class="es-l" data-main="${esc(b.nom)}" aria-label="Commander ${esc(b.nom)} à la main">0</button>` : `<span class="es-l">0</span>`}</td><td class="n">${esc(b.nom)}<small>${b.adr}</small></td><td class="d">${esc(U.maj(b.dit))}</td></tr>`;
  z.innerHTML = `<p class="es-m">${main ? "Automate à l'arrêt : touche une <b>sortie</b> pour la commander à la main et voir ce qu'elle fait." : E.panne ? "Ce que l'<b>automate</b> reçoit et commande. Compare avec les étiquettes posées sur la machine : elles disent ce qui se passe sur place." : "Les valeurs en ce moment. Touche une ligne : la pièce s'éclaire sur la machine."}</p><h3>Entrées : ce que la machine dit</h3><table class="es-t"><tbody>${L.filter((b) => b.s === "I").map(lig).join("")}</tbody></table><h3>Sorties : ce que l'automate commande</h3><table class="es-t"><tbody>${L.filter((b) => b.s === "Q").map(lig).join("")}</tbody></table>`; valeurs();
}
U.panneauES = panneauES;
function valeurs() {
  const m = E.K.m, V = {}; for (const b of m.ES) V[b.nom] = m.valeur(b); for (const t of ET) if (t.b) t.e.classList.toggle("on", V[t.b.nom]); else if (t.n) { const n = t.pc.e.bons == null ? t.pc.e.n : t.pc.e.bons + t.pc.e.faux + (t.pc.e.faux && !E.scene ? ` · ${t.pc.e.faux} faux` : ""); if (t.n.textContent !== n) t.n.textContent = n; } boutons(); if ($("#us-es").hidden) return;
  $$("#us-es tr").forEach((tr) => { const b = m.par[tr.dataset.b], k = +b.adr.split(".")[1], v = !!((b.s === "I" ? m.entreesVues : m.sortiesVues) || [])[k], l = tr.querySelector(".es-l"); if (l.classList.contains("on") !== v) { l.classList.toggle("on", v); l.textContent = v ? "1" : "0"; } if (l.dataset.main) l.setAttribute("aria-pressed", v); });
}
U.montrer = (nom) => { const b = E.K.m.par[nom]; if (!b) return; if (E.eclatQ) for (const n of E.V.N) if (n.q === E.eclatQ) n.x = 0; E.eclatQ = b.q; E.eclat = 1.6; for (const t of ET) t.e.classList.toggle("vu", t.b === b); setTimeout(() => ET.forEach((t) => t.e.classList.remove("vu")), 1700); };
function vueProg() {
  if (E.pilote) { PR.live.fermer(); U.vuePilote(true); return; }
  const r = PR.resume(PIECE.prog, PIECE); $("#us-prog-t").innerHTML = `<div class="pg-res"><p>${r.vide ? "Le programme est vide." : esc(r.texte) + (r.erreurs ? ` · <b style="color:var(--bad)">${r.erreurs} erreur${r.erreurs > 1 ? "s" : ""}</b>` : "")}</p><button type="button" class="btn" data-o="programmer">${r.vide ? "Écrire le programme" : "Modifier"}</button></div>`; if (r.vide) PR.live.fermer(); else PR.live.ouvrir(PIECE, etatApi());
}
U.vueProg = vueProg;

/* ---------- écrire le programme : l'éditeur de Schéma simu ---------- */
let histo = [], pos = 0, avantProg = "";
const branche = () => Object.fromEntries(E.K.m.ES.map((b) => [(b.s === "I" ? "I" : "Q") + b.adr.split(".")[1], [{ q: { ref: b.nom, type: "usine" }, t: { id: "a", n: "" }, dit: U.maj(b.dit) }]]));
U.programmer = () => {
  if (E.essai) return; if (E.pilote) { U.dire("Ici, l'automate a le programme du constructeur, et il est juste. La panne est dans la machine."); return; } avantProg = JSON.stringify(PIECE.prog); const aller = (d) => { pos = Math.max(0, Math.min(histo.length - 1, pos + d)); PIECE.prog = JSON.parse(histo[pos]); garder(); };
  PR.ouvrir(PIECE, { schema: () => ({ pieces: [PIECE], fils: [] }), cablage: branche, commit: () => { const j = JSON.stringify(PIECE.prog); if (j === histo[pos]) return; histo = histo.slice(Math.max(0, pos - 80), pos + 1).concat(j); pos = histo.length - 1; garder(); }, bulle: (t) => U.dire(t), annuler: () => aller(-1), refaire: () => aller(1), histo: () => [pos > 0, pos < histo.length - 1], consigne: () => (U.consigne ? U.consigne() : null) });
};
const garder = () => { if (E.nomProg) { const m = U.memoire(); m.prog = m.prog || {}; m.prog[E.nomProg] = PIECE.prog; U.memoriser(m); if (E.scene) { noter(E.nomProg, { sale: true }); pousser(E.nomProg); } } if (U.garderPlus) U.garderPlus(); };
/* ---------- le professeur regarde le programme d'un étudiant (29 décembre 2026) ----------
   Son espace (onglet « Schéma simu », tableau Usine 3D, colonne « Programme ») lit le programme gardé sur le compte de l'étudiant,
   le passe par le navigateur (clé sip-usine:a-voir) et ouvre usine.html#voir dans un onglet. Ici : la scène, la commande et le
   tirage de CET étudiant, et une mémoire à part (E.regard.mem). Rien n'est écrit chez l'étudiant ni dans le travail du professeur,
   rien n'est envoyé au suivi. L'onglet garde le programme (sessionStorage) pour supporter un rechargement. */
const TITRE = document.title;
U.finRegard = () => { try { sessionStorage.removeItem("sip-usine:voir"); } catch (e) { /* rien */ } if (location.hash === "#voir") history.replaceState(null, "", location.pathname); document.title = TITRE; };
U.voirEtudiant = () => {
  let o = null; try { o = JSON.parse(localStorage.getItem("sip-usine:a-voir") || "null"); localStorage.removeItem("sip-usine:a-voir"); } catch (e) { o = null; }
  try { if (o && o.prog && Date.now() - (o.t || 0) < 600000) sessionStorage.setItem("sip-usine:voir", JSON.stringify(o)); else o = JSON.parse(sessionStorage.getItem("sip-usine:voir") || "null"); } catch (e) { /* rien */ }
  const s = o && o.prog && o.qui ? U.scene(String(o.cle || "")) : null; if (!s || !U.choisirMission) return false;
  let prog = null; try { prog = SA.validerProg(o.prog); } catch (e) { prog = null; } if (!prog) return false;
  const m = s.missions.find((x) => x.id === o.mission) || s.missions[0], de = String(o.de || "").slice(0, 80);
  U.choisirMission(m.id, { regard: { de, qui: String(o.qui), cle: s.id, maj: o.maj || "", prog, mem: {} } }); document.title = (de ? de + " · " : "") + "Usine 3D";
  U.dire(`Programme de <b>${esc(de || "un étudiant")}</b>, avec sa commande. Rien n'est changé chez lui, rien n'est gardé.`, "ok", 8000); return true;
};
U.o_quitterRegard = () => { if (!E.regard) return; if (E.essai && U.finirEssai) U.finirEssai(null); E.regard = null; U.finRegard(); const d = U.memoire().derniere; U.choisirMission(d && U.mission(d) ? d : U.SCENES[0].missions[0].id, { neuf: true }); };
U.dateC = (t) => dateC(t);

/* ---------- le programme d'une scène suit le compte de l'étudiant (28 décembre 2026) ----------
   Il est gardé avec ses schémas, sous un nom réservé (« Usine 3D · tri ») : aucune table de plus dans la base. Schéma simu ne montre pas ces lignes-là.
   Sur l'appareil, sync[scène] = { id, srv : la date du compte à la dernière mise en commun, sale : changé ici depuis }. */
const PRE = "Usine 3D · ", CP = { t: 0, n: 0 }, dateC = (t) => { try { return new Date(t).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }); } catch (e) { return ""; } };
const apiC = () => { try { return !E.regard && !prof() && !U.apercu() && session() && SIP.api && SIP.api.schemaGarder && SIP.api.schemasListe && SIP.api.schemaLire ? SIP.api : null; } catch (e) { return null; } };
function noter(cle, o) { const m = U.memoire(); m.sync = m.sync || {}; m.sync[cle] = Object.assign({}, m.sync[cle], o); U.memoriser(m); }
function pousser(cle, vite) {
  const a = apiC(); if (!a || !cle) return; clearTimeout(CP.t);
  CP.t = setTimeout(async () => {
    const m = U.memoire(), prog = m.prog && m.prog[cle]; if (!prog) return; const j = JSON.stringify(prog);
    try { const r = await a.schemaGarder({ id: (m.sync && m.sync[cle] && m.sync[cle].id) || null, nom: PRE + cle, schema: { pieces: [], usine: { v: 1, cle, prog } }, envoyer: false }), n = U.memoire(); noter(cle, { id: r.id, srv: r.maj_le, sale: JSON.stringify(n.prog && n.prog[cle]) !== j }); }
    catch (e) { /* pas de réseau, ou compte plein : le programme reste sur cet appareil, il partira la prochaine fois */ }
  }, vite ? 60 : 2500);
}
U.reprendreCompte = async () => {
  const a = apiC(), cle = E.nomProg, tour = ++CP.n; if (!a || !E.scene || !cle) return "";
  try {
    const L = await a.schemasListe(), x = (L || []).find((y) => y.nom === PRE + cle), s = (U.memoire().sync || {})[cle] || {};
    if (!x) { if ((U.memoire().prog || {})[cle]) pousser(cle, true); return "absent"; }
    if (x.id === s.id && x.maj_le === s.srv) { if (s.sale) pousser(cle, true); return "pareil"; }   // le compte n'a pas bougé depuis cet appareil
    const r = await a.schemaLire(x.id), u = r && r.schema && r.schema.usine; if (!u || !u.prog) return "vide";
    if (tour !== CP.n || E.nomProg !== cle || E.essai || E.run || ($("#d-prog") && $("#d-prog").open)) return "occupé";   // l'étudiant est déjà au travail : rien ne change sous ses doigts
    const neuf = SA.validerProg(u.prog), jn = JSON.stringify(neuf), meme = jn === JSON.stringify(PIECE.prog); noter(cle, { id: x.id, srv: r.maj_le || x.maj_le, sale: false }); if (meme) return "pareil";
    const m = U.memoire(); m.prog = m.prog || {}; m.prog[cle] = neuf; U.memoriser(m); PIECE.prog = neuf; histo = histo.slice(0, pos + 1).concat(jn); pos = histo.length - 1; E.K.charger(PIECE.prog); vueProg();
    U.dire(`Ton programme vient de ton compte (modifié le ${dateC(r.maj_le || x.maj_le)}). Dans « Programmer », Annuler ramène celui de cet appareil.`, "ok", 9000); return "repris";
  } catch (e) { return "erreur"; }   // pas de réseau : on garde celui de l'appareil
};
U.garderProg = garder;
U.poserProg = (P) => { PIECE.prog = SA.validerProg(P); const j = JSON.stringify(PIECE.prog); histo = histo.slice(0, pos + 1).concat(j); pos = histo.length - 1; garder(); E.K.charger(PIECE.prog); if (E.run) { E.K.demarrer(); } vueProg(); };
function transferer() { const j = JSON.stringify(PIECE.prog); garder(); if (j === avantProg) return; avantProg = j; E.K.charger(PIECE.prog); if (E.run) { if (U.erreurs().length || U.vide()) { E.run = false; E.K.arreter(); U.pret(true); } else { E.K.demarrer(); U.dire("Nouveau programme dans l'automate : il repart de zéro.", "ok"); } } barre(); panneauES(); if (E.ong === "prog") vueProg(); if (U.progChange) U.progChange(); }

/* =====================================================================
   DÉMARRER LA PAGE
   ===================================================================== */
U.brancher = () => {
  E.V = new G3.Vue($("#us-cv"), { ratio: tel() ? 1.6 : 2, grain: tel() ? 1024 : 2048 }); if (!E.V.gl) { $("#us-vue").innerHTML = `<div class="us-dit ko" style="top:24px;bottom:auto">Ce navigateur ne peut pas afficher la 3D (WebGL est coupé). Essaie avec Chrome, Edge ou Firefox à jour, ou sur ton téléphone.</div>`; return false; }
  const nuit = () => { const t = document.documentElement.dataset.theme, n = t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; E.V.fond = G3.couleur(n ? "#55616e" : "#c9d3df"); E.V.jour = n ? 0.8 : 1; E.sale = true; }; nuit(); try { window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", nuit); } catch (e) { void e; } if (window.MutationObserver) new MutationObserver(nuit).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  brancherOeil(); const s = session(); if (s) $("#us-qui").textContent = s.nom || "";
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-o],[data-vit],[data-oeil],[data-ong],[data-main],[data-fermer],#us-es tr"); if (!b) { if (e.target.tagName === "DIALOG") U.fermer(); return; } const o = b.dataset;
    if (o.vit) { E.vit = +o.vit; E.pause = false; barre(); } else if (o.oeil) oeil(o.oeil); else if (o.ong) U.onglet(o.ong); else if ("fermer" in o) U.fermer();
    else if (o.main) { E.main[o.main] = !E.main[o.main]; E.K.main = E.main; E.pause = false; E.sale = true; barre(); U.montrer(o.main); } else if (o.b) U.montrer(o.b);
    else if (o.o === "programmer") U.programmer(); else if (o.o === "pause") { E.pause = !E.pause; barre(); } else if (o.o === "zero") U.zero(); else if (o.o === "etiquettes") { E.etiq = !E.etiq; $("#us-etq").hidden = !E.etiq; E.sale = true; barre(); } else if (o.o && U["o_" + o.o]) U["o_" + o.o](b);
  });
  $("#us-run").onclick = () => (E.run || E.essai ? U.arreter() : U.lancer()); $("#d-prog").addEventListener("close", transferer);
  document.addEventListener("keydown", (e) => { if (e.key !== " " || e.target.closest("input,textarea,select,button,a,dialog,summary,[contenteditable]")) return; e.preventDefault(); E.pause = !E.pause; barre(); });
  window.addEventListener("resize", () => { E.sale = true; }); if (window.ResizeObserver) new ResizeObserver(() => { E.sale = true; if (E.H && !E.libre) cadrer(true); }).observe($("#us-vue")); window.addEventListener("pagehide", () => { if ($("#d-prog").open) garder(); });
  requestAnimationFrame((t) => { der = t; requestAnimationFrame(boucle); }); return true;
};
})(window.SIP);
