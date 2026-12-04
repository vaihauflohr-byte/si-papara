/* Projet planeur, Seconde SI : l'avancement de l'élève est gardé sur son compte (et plus seulement sur l'appareil).
   Réutilise projet_mon_etat / projet_enregistrer (supabase/projets.sql) : le travail est rangé dans etat.planeur.
   Sans connexion, ou si la base ne répond pas, tout continue à marcher sur l'appareil, et l'envoi est retenté
   tout seul : au retour du réseau, quand la page revient au premier plan, puis toutes les 10 s, 20 s, 40 s… (2 min au plus). */
(function () {
  "use strict";
  const K1 = "sip_2si_planeur", K2 = "sip_2si_planeur_atelier", KT = "sip_2si_planeur_t";
  const KE = "sip_2si_planeur_envoye";          // le travail de cet appareil est sur le compte jusqu'à cette date (qui.js s'en sert quand un autre élève se connecte ici)
  const envoye = (t) => { try { localStorage.setItem(KE, String(t)); } catch (e) { /* rien */ } };
  const lire = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const el = document.getElementById("sync-etat");
  const MSG = { hors: `Tu n'es pas connecté : ton avancement reste sur cet appareil. <a href="../index.html">Me connecter</a> pour le retrouver partout.`,
    ok: (n) => `✓ Avancement enregistré sur ton compte${n ? " (" + n + ")" : ""} : tu le retrouves sur n'importe quel poste.`,
    prof: "Tu es connecté en professeur : ce travail reste sur cet appareil. Pour vérifier l'enregistrement, connecte-toi avec un compte d'élève de Seconde SI.", apercu: "Aperçu professeur : le travail reste dans ce navigateur, rien n'est transmis.",
    attente: "Enregistrement…", erreur: "Pas de connexion avec ton compte pour le moment : ton avancement reste sur cet appareil, et il partira tout seul dès que le réseau revient." };
  let nom = "", pret = false, minuterie = 0, distant = {}, sale = false, enVol = false, encore = false, demarrage = false, arret = false, nEssais = 0, relance = 0;
  const dire = (k) => { if (el) el.innerHTML = typeof MSG[k] === "function" ? MSG[k](nom) : MSG[k] || ""; window.PLANEUR_SYNC_ETAT = k; try { document.dispatchEvent(new CustomEvent("planeur-sync", { detail: k })); } catch (e) { /* rien */ } };          // l'atelier 3D affiche le même état dans son bandeau
  const s = window.SIP && SIP.session && SIP.session.get();
  window.PLANEUR_SYNC = () => { try { localStorage.setItem(KT, String(Date.now())); } catch (e) { /* rien */ } sale = true; if (!pret || arret) return; clearTimeout(minuterie); dire("attente"); minuterie = setTimeout(pousser, 1500); };
  if (!s || s.apercu || !SIP.api || !SIP.api.projetEtat) {
    dire(s && s.apercu ? "apercu" : "hors");
    if (!s && window.SIP && SIP.api && SIP.api.profSession) Promise.resolve().then(() => SIP.api.profSession()).then((p) => { if (p) dire("prof"); }, () => {});          // le professeur, connecté en professeur, n'est pas « non connecté »
    return; }
  if (s.niveau !== "2SI") return;                     // un autre niveau a son propre projet dans la même table : on n'y touche pas
  nom = String(s.nom || "").replace(/[&<>"]/g, "");
  const expiree = (e) => /SESSION_EXPIREE/.test(String((e && e.message) || e));
  const plusTard = (f) => { clearTimeout(relance); nEssais++; relance = setTimeout(() => { relance = 0; f(); }, Math.min(120000, 10000 * 2 ** Math.min(4, nEssais - 1))); };          // 10 s, 20 s, 40 s, 80 s, puis toutes les 2 min
  async function pousser() {
    clearTimeout(minuterie); minuterie = 0; clearTimeout(relance); relance = 0;
    if (enVol) { encore = true; return; }                // un envoi à la fois : le suivant part juste après, avec le travail le plus récent
    enVol = true; sale = false; const a = lire(K2), r = window.PLANEUR_RESUME ? window.PLANEUR_RESUME() : {}, t = +localStorage.getItem(KT) || Date.now();
    if (a && a.idees) { const c = a.idees[a.choisi == null ? a.n || 0 : a.choisi]; r.planeur = c && c.nom ? c.nom : ""; r.choisi = a.choisi != null; if (c && (c.nom || a.choisi != null)) r.pl = { nom: c.nom || "", cf: c.cf, ca: c.ca }; }
    try { await SIP.api.projetEnregistrer(Object.assign({}, distant, { planeur: { d: lire(K1) || {}, a, t, r } })); nEssais = 0; envoye(t); if (!sale) dire("ok"); }
    catch (e) { sale = true; if (expiree(e)) { arret = true; dire("hors"); } else { dire("erreur"); plusTard(pousser); } }
    finally { enVol = false; if (encore) { encore = false; if (!arret) pousser(); } }
  }
  async function demarrer() {
    if (demarrage || pret || arret) return; demarrage = true; clearTimeout(relance); relance = 0;
    try {
      const r = await SIP.api.projetEtat(); distant = (r && r.etat) || {}; const p = distant.planeur, tl = +localStorage.getItem(KT) || 0;
      retours(r);
      if (p && p.t > tl) {                              // le compte est plus récent que cet appareil : on reprend le compte
        localStorage.setItem(K1, JSON.stringify(p.d || {})); if (p.a) localStorage.setItem(K2, JSON.stringify(p.a)); else localStorage.removeItem(K2);
        localStorage.setItem(KT, String(p.t)); envoye(p.t); location.reload(); return;
      }
      pret = true; nEssais = 0;
      if (tl > (p ? p.t : 0) || (!p && (lire(K1) || lire(K2)))) { if (!tl) localStorage.setItem(KT, String(Date.now())); pousser(); } else { if (p) envoye(p.t); dire("ok"); }
    } catch (e) { if (expiree(e)) { arret = true; dire("hors"); } else { dire("erreur"); plusTard(demarrer); } }
    finally { demarrage = false; }
  }
  // ce que le professeur a validé (défis de « Mes points ») : projets_eleves.retours.planeur.v, relu quand l'élève revient sur la page
  let tRetours = 0;
  function retours(r) { tRetours = Date.now(); window.PLANEUR_RETOURS = (r && r.retours && typeof r.retours === "object") ? r.retours : {}; try { document.dispatchEvent(new CustomEvent("planeur-retours")); } catch (e) { /* rien */ } }
  async function relireRetours() { if (arret || !pret || Date.now() - tRetours < 60000) return; tRetours = Date.now(); try { retours(await SIP.api.projetEtat()); } catch (e) { /* plus tard */ } }
  const reprendre = () => { if (arret || navigator.onLine === false) return; if (!pret) demarrer(); else { relireRetours(); if (sale) pousser(); } };          // le réseau revient, ou la page revient au premier plan
  window.addEventListener("online", reprendre);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) return reprendre(); if (minuterie || (pret && sale && !arret)) pousser(); });          // la page passe derrière (autre appli, écran éteint) : on envoie tout de suite
  /* En direct (supabase/direct.sql) : pendant la séance, le professeur voit le planeur de l'élève (page « En direct » de sa
     supervision) : l'atelier (ses idées dessinées, l'atelier 3D) quand il change, au plus toutes les 10 s, avec l'étape où il
     en est ; un signe de vie toutes les 30 s tant que la page est visible. S'arrête sans connexion ou si la base n'a pas la table. */
  const DIR = { dernier: "", t: 0, minut: 0, enVol: false, encore: false, arret: !SIP.api.directPousser };
  function infoDirect() {
    const r = window.PLANEUR_RESUME ? window.PLANEUR_RESUME() : {}, a = lire(K2) || {}, i = a.choisi != null ? a.choisi : a.n || 0, d = (Array.isArray(a.idees) && a.idees[i]) || {};
    const q = (r.titre ? (r.titre === "Terminé" ? "Projet terminé" : `Étape ${r.etape} : ${r.titre}`) : "Projet planeur") + (d.nom ? ` · ${d.nom}` : "") + (r.total ? ` · ${r.faits || 0}/${r.total} cases` : "");
    const P = window.PLANEUR_POINTS && window.PLANEUR_POINTS.dernier && window.PLANEUR_POINTS.dernier();
    return { quoi: q.slice(0, 160), equipe: String(r.equipe || "").slice(0, 60), idee: "ABC"[i] || "", note: P ? P.note : null, pts: P ? P.pts : null };
  }
  const planifierDirect = (vite) => { if (DIR.arret || DIR.minut) return; DIR.minut = setTimeout(pousserDirect, vite ? 300 : Math.max(1500, 10000 - (Date.now() - DIR.t))); };
  async function pousserDirect() {
    clearTimeout(DIR.minut); DIR.minut = 0;
    if (DIR.arret) return;
    if (DIR.enVol) { DIR.encore = true; return; }
    DIR.enVol = true; DIR.t = Date.now();
    const a = lire(K2), d = lire(K1), j = JSON.stringify([a || {}, d || {}]), avec = j !== DIR.dernier;          // l'atelier et l'avancement : le professeur en tire l'avion et les points
    try { await SIP.api.directPousser("planeur", avec ? { a: a || {}, d: d || {} } : null, infoDirect()); if (avec) DIR.dernier = j; }
    catch (e) { const m = String((e && e.message) || e || ""); if (/DIRECT_TROP_GROS/.test(m)) DIR.dernier = j; else if (/SESSION_EXPIREE|direct_pousser|does not exist|schema cache|DIRECT_/i.test(m)) DIR.arret = true; }
    finally { DIR.enVol = false; if (DIR.encore) { DIR.encore = false; planifierDirect(); } }
  }
  if (!DIR.arret) {
    const avant = window.PLANEUR_SYNC;
    window.PLANEUR_SYNC = () => { avant(); planifierDirect(); };
    setInterval(() => { if (!document.hidden) pousserDirect(); }, 30000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) planifierDirect(true); });
    setTimeout(() => planifierDirect(true), 1200);
    window.PLANEUR_DIRECT = { maintenant: () => pousserDirect(), etat: () => ({ arret: DIR.arret, envoye: !!DIR.dernier }) };   // pour les essais
  }
  demarrer();
})();
