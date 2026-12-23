/* =====================================================================
   SI Papara — pont entre l'entraînement bac SI (entrainements/bac-si.html)
   et le suivi du professeur.
   La page d'entraînement appelle window.BACSI_HOOK à la fin de chaque
   série, parcours, sujet blanc ou révision du jour ; le résultat part dans la même
   base que les autres entraînements du site (file d'attente hors ligne).
   L'élève doit être connecté sur le site (même navigateur).
   ===================================================================== */
(function (SIP) {
  if (!SIP || !SIP.session) return;
  const RACINE = "../";
  const css = document.createElement("style");
  css.textContent = `
    .sip-bandeau{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:center;
      padding:7px 14px;font:14px/1.4 var(--f-body,system-ui,sans-serif);border-bottom:1px solid rgba(0,0,0,.08)}
    .sip-bandeau.ok{background:var(--good-soft,#E7F4EC);color:var(--good,#0D5A2C)}
    .sip-bandeau.ko{background:var(--bad-soft,#FDECEA);color:var(--bad,#8A1C1C)}
    .sip-bandeau.ap{background:var(--accent-soft,#E2E9F5);color:var(--accent,#1D3F7A)}
    .sip-bandeau a{color:inherit;font-weight:700}
    .sip-toast{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);max-width:92vw;z-index:70;
      background:#16181B;color:#fff;padding:10px 16px;border-radius:6px;font:14px/1.4 var(--f-body,system-ui,sans-serif);
      box-shadow:0 6px 18px rgba(0,0,0,.25)}
    @media print{.sip-bandeau,.sip-toast{display:none}}`;
  document.head.appendChild(css);

  const b = document.getElementById("sip-bandeau");
  const H = document.querySelector("header.haut");
  if (b) { if (H) H.after(b); else document.body.insertBefore(b, document.body.firstChild); }   // sous l'en-tête du site

  function bandeau() {
    if (!b) return;
    const s = SIP.session.get();
    // connecté (ou aperçu du professeur) : c'est écrit dans l'en-tête (assets/menu.js) ; ici, seulement l'alerte de l'élève qui n'est pas connecté
    if (s) { b.hidden = true; b.innerHTML = ""; return; }
    b.hidden = false;
    {
      b.className = "sip-bandeau ko";
      b.innerHTML = `<span><b>Tu n'es pas connecté(e)</b> : tes résultats restent sur cet appareil et ne comptent pas.</span>
        <a href="${RACINE}index.html#/connexion/TSI">Me connecter</a>`;
    }
  }
  let tmr = null;
  function toast(msg) {
    let t = document.querySelector(".sip-toast");
    if (!t) { t = document.createElement("div"); t.className = "sip-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.hidden = false;
    clearTimeout(tmr); tmr = setTimeout(() => (t.hidden = true), 5000);
  }

  // séries d'une notion : module « bac-<notion> » (ou « bac-<notion>-s2 » quand la notion a plusieurs séries)
  function versSite(ev) {
    if (ev.type === "serie")
      return { module: "bac-" + ev.notion + (ev.nbSeries > 1 ? "-s" + (ev.serie + 1) : ""), titre: "Bac SI · " + ev.titre, type: "externe",
               score: ev.note, score_max: 20, duree_s: ev.duree_s, details: ev.details };
    if (ev.type === "prep")   // étape de préparation d'un DS : module « prep-<ds>-<étape> » (ex. prep-ds02-1)
      return { module: "prep-" + ev.ds + "-" + ev.etape, titre: "Bac SI · " + ev.titre, type: "externe",
               score: ev.note, score_max: 20, duree_s: ev.duree_s, details: ev.details };
    if (ev.type === "parcours")
      return { module: "bac-parcours", titre: "Bac SI · " + ev.titre, type: "externe",
               score: ev.note, score_max: 20, duree_s: ev.duree_s, details: ev.details };
    if (ev.type === "blanc")
      return { module: "bac-blanc", titre: "Bac SI · " + ev.titre, type: "externe",
               score: ev.note, score_max: 20, duree_s: ev.duree_s, details: ev.details };
    if (ev.type === "revision")
      return { module: "bac-revision", titre: "Bac SI · Révision du jour", type: "revision_jour",
               score: ev.ok, score_max: ev.n, duree_s: ev.duree_s, details: null };
    return null;
  }

  window.BACSI_HOOK = async function (ev) {
    const t = versSite(ev); if (!t) return;
    if (!SIP.session.get()) { toast("Tu n'es pas connecté(e) : ce résultat n'est pas transmis au professeur."); return; }
    try {
      const ok = await SIP.ecrire("enregistrer", t);
      toast(SIP.apercu && SIP.apercu.actif() ? "Aperçu : résultat gardé dans ce navigateur (rien n'est transmis)." : ok ? "Résultat transmis au professeur ✓" : "Hors ligne : résultat gardé, il partira au retour du réseau.");
    } catch (e) {
      if (e.message === "SESSION_EXPIREE") {
        SIP.session.clear(); bandeau();
        toast("Ta connexion a expiré : reconnecte-toi, ce résultat n'a pas été transmis.");
      }
    }
  };

  // « Signaler une erreur » sous chaque question de l'entraînement (assets/signaler.js)
  if (SIP.signaler) {
    SIP.signaler.styles();
    window.BACSI_SIGNALER = (d, o) => SIP.signaler.ouvrir(d, Object.assign({ lienConnexion: RACINE + "index.html#/connexion/TSI" }, o || {}));
    document.dispatchEvent(new Event("bacsi-signaler"));   // la question déjà affichée reçoit son bouton
  }

  bandeau();
  // les notes de son compte rejoignent la progression de la page (faites sur un autre appareil, ou ce navigateur effacé)
  const moi = SIP.session.get();
  if (moi && !moi.apercu && typeof window.BACSI_COMPTE === "function" && SIP.api && SIP.api.etat)
    SIP.api.etat().then((e) => window.BACSI_COMPTE((e && e.historique) || [])).catch(() => {});
  // résultats restés en attente (hors ligne) : on les envoie dès l'ouverture
  if (SIP.session.get() && SIP.viderFile)
    SIP.viderFile().then((n) => { if (n) toast(`${n} résultat${n > 1 ? "s" : ""} en attente transmis ✓`); }).catch(() => {});
})(window.SIP);
