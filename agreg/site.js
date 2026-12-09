/* =====================================================================
   SI Papara — entraînement à l'agrégation (espace personnel du professeur)
   Branche la page agreg/index.html sur le site : accès réservé au professeur connecté (même session
   que prof.html), progression enregistrée dans Supabase (table agreg_progression, supabase/agreg.sql),
   correction des réponses rédigées par l'IA (fonction Supabase « agreg », supabase/functions/agreg).
   Prépa du mercredi (agreg/prepa.js) : documents de la préparation aux concours lus dans le compartiment privé
   « agreg-prepa » (supabase/agreg-prepa.sql).
   Sans ce fichier, la page fonctionne seule, avec la progression gardée dans le navigateur.
   Ma journée (Todolist d'Olivier) : la séance du jour (temps, questions, parties) envoyée dans le document perso « agreg ».
   Sans réseau (labo) : panne() le signale, et agreg/hors-ligne.js ouvre la page avec la progression de ce
   navigateur si le professeur s'y est déjà connecté ; l'IA et la prépa répondent « hors_ligne ».
   ===================================================================== */
(function () {
  const C = window.SIP_CONFIG || {};
  const ERR = (c) => ({ non_deployee: "La fonction de correction « agreg » n’est pas encore déployée dans Supabase.", cle_absente: "La clé de l’API Claude n’est pas configurée dans Supabase.", session_expired: "Session expirée : reconnecte-toi dans l’espace professeur.", hors_ligne: "Pas de réseau : l’IA reviendra avec la connexion. Le reste de l’entraînement marche hors ligne." }[c]);
  if (!C.supabaseUrl || !C.supabaseAnonKey || !window.supabase) {
    // site configuré mais bibliothèque Supabase pas chargée : pas de réseau
    if (C.supabaseUrl && C.supabaseAnonKey) {
      const ko = async () => { throw { code: "hors_ligne" }; };
      const sample = async () => ko(); sample.json = ko; sample.limits = async () => ({ maxPromptBytes: 40000, images: { maxCount: 1 } });
      window.AGREG_HOOK = { ready: Promise.resolve(false), panne: () => true, synced: () => false, sample, prepa: { programme: ko, textes: ko, liens: ko }, err: ERR };
    } else window.AGREG_HOOK = { ready: Promise.resolve(false) };
    return;
  }
  const sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey, { auth: { persistSession: true, storageKey: "sip_prof_auth" } });
  const URL_IA = String(C.supabaseUrl).replace(/\/+$/, "") + "/functions/v1/agreg";
  let uid = null, synchro = false, minuterie = null, dernier = null, panne = false;
  const reseau = (e) => !!e && (e.name === "AuthRetryableFetchError" || e.status === 0 || /failed to fetch|networkerror|load failed|network request failed/i.test(String(e.message || "")));

  const session = async () => { const { data, error } = await sb.auth.getSession(); if (error && reseau(error)) panne = true; return data && data.session ? data.session : null; };
  const ready = (async () => {
    try {
      const s = await session(); if (!s) { if (navigator.onLine === false) panne = true; return false; }
      const r = await sb.rpc("is_prof"); if (r.error && (!r.status || reseau(r.error))) { panne = true; return false; }
      if (!r.data) return false; uid = s.user.id; return true;
    }
    catch (e) { panne = true; return false; }
  })();
  const horsLigne = () => navigator.onLine === false || panne;

  // progression : une ligne par professeur ; si la table n'existe pas encore, on reste sur le navigateur
  async function pull() {
    const { data, error } = await sb.from("agreg_progression").select("donnees").eq("user_id", uid).maybeSingle();
    if (error) { synchro = false; return null; }
    synchro = true; return data ? data.donnees : null;
  }
  function push(st) {
    try { JOURNEE.etat(st); } catch (e) { /* journée pas encore prête */ }
    if (!uid || !synchro) return;
    dernier = st; clearTimeout(minuterie);
    minuterie = setTimeout(() => { sb.from("agreg_progression").upsert({ user_id: uid, donnees: dernier, maj: new Date().toISOString() }).then(() => {}, () => {}); }, 1500);
  }

  // photo de copie : réduite avant l'envoi (1 600 px au plus, JPEG)
  function image(fichier) {
    return new Promise((ok) => {
      if (!fichier) return ok(null);
      const img = new Image(), u = URL.createObjectURL(fichier);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        ok({ type: "image/jpeg", data: c.toDataURL("image/jpeg", 0.85).split(",")[1] });
      };
      img.onerror = () => { URL.revokeObjectURL(u); ok(null); };
      img.src = u;
    });
  }
  async function appel(mode, prompt, opts) {
    opts = opts || {};
    const s = await session(); if (!s) throw { code: horsLigne() ? "hors_ligne" : "session_expired" };
    const corps = { mode, prompt: String(prompt).slice(0, 40000), image: await image(opts.images && opts.images[0]) };
    let r;
    try {
      r = await fetch(URL_IA, { method: "POST", signal: opts.signal, headers: { "Content-Type": "application/json", apikey: C.supabaseAnonKey, Authorization: "Bearer " + s.access_token }, body: JSON.stringify(corps) });
    } catch (e) { throw { code: e && e.name === "AbortError" ? "cancelled" : horsLigne() ? "hors_ligne" : "upstream_error" }; }
    let d = null; try { d = await r.json(); } catch (e) { /* réponse vide */ }
    if (!r.ok) throw { code: r.status === 401 ? "session_expired" : r.status === 404 ? "non_deployee" : r.status === 429 ? "rate_limited" : d && d.erreur === "CLE_ABSENTE" ? "cle_absente" : d && d.erreur === "JSON" ? "invalid_json" : "upstream_error" };
    return d;
  }
  const sample = async (prompt, opts) => { const d = await appel("texte", prompt, opts); if (opts && opts.onText) opts.onText({ text: d.texte, delta: d.texte }); return { text: d.texte, truncated: false }; };
  sample.json = async (prompt, opts) => (await appel("json", prompt, opts)).objet;
  sample.limits = async () => ({ maxPromptBytes: 40000, images: { maxCount: 1, maxInputBytes: 2e7, mediaTypes: ["image/jpeg", "image/png", "image/webp"] } });

  // Prépa du mercredi : documents du formateur dans le compartiment PRIVÉ « agreg-prepa » (supabase/agreg-prepa.sql),
  // lisibles par le seul professeur connecté ; les PDF s'ouvrent par des liens signés.
  const BAC = "agreg-prepa";
  async function lireJSON(chemin) {
    const { data, error } = await sb.storage.from(BAC).download(chemin);
    if (error) throw { code: /not.?found|bucket/i.test(String(error.message || error.error || "")) || error.statusCode === "404" ? "prepa_absente" : "prepa_erreur" };
    return JSON.parse(await data.text());
  }
  // Un nouveau cycle peut arriver dans ses propres fichiers (programme-c3.json, textes-c3.json…), sans toucher aux
  // premiers : Supabase ne remplace pas un fichier du même nom. On les lit à la suite (c3, c4… jusqu'au premier absent).
  async function suites(base, fusion, o) {
    for (let n = 3; n < 30; n++) {
      let x; try { x = await lireJSON(`${base}-c${n}.json`); } catch (e) { break; }
      fusion(o, x);
    }
    return o;
  }
  const prepa = {
    programme: async () => suites("programme", (p, x) => {
      (x.cycles || []).forEach((c) => { p.cycles = (p.cycles || []).filter((y) => y.id !== c.id).concat([c]); });
      if (x.maj && (!p.maj || x.maj > p.maj)) p.maj = x.maj;
    }, await lireJSON("programme.json")),
    textes: async () => suites("textes", (t, x) => Object.assign(t, x), await lireJSON("textes.json")),
    async liens(chemins, duree) {
      if (!chemins.length) return {};
      const { data, error } = await sb.storage.from(BAC).createSignedUrls(chemins, duree || 3600);
      if (error) throw { code: "prepa_erreur" };
      const o = {};
      (data || []).forEach((x) => { if (x && x.signedUrl && !x.error) o[x.path] = x.signedUrl; });
      return o;
    },
  };

  // ---------- Ma journée : la séance du jour, pour la Todolist d'Olivier (mission.ka-ilei.com/?todo) ----------
  // Le temps passé (page ouverte et utilisée), les questions répondues et justes du premier coup, les parties
  // travaillées, jour par jour et par appareil, les révisions à venir (nombre de questions par jour, entrée v|revisions)
  // et les prochaines nuits de composition, de répétition et d'épreuve (entrée n|nuits), dans le document perso « agreg » (table perso et fonction
  // perso_fusionner : dépôt mission, supabase/journee.sql). Tant que la table n'existe pas, rien ne part ;
  // sans réseau, les trois derniers jours restent dans le navigateur et partent plus tard.
  const JOURNEE = (() => {
    const CLE = "agreg-journee";
    const lire = () => { try { const o = JSON.parse(localStorage.getItem(CLE) || "{}"); return o && typeof o === "object" && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
    const ecrire = (o) => { try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) { /* stockage plein */ } };
    const deux = (n) => String(n).padStart(2, "0");
    const jour = () => { const d = new Date(); return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`; };
    let appareil = "x";
    try {
      appareil = localStorage.getItem("agreg-appareil") || "";
      if (!appareil) { appareil = Math.random().toString(36).slice(2, 8); localStorage.setItem("agreg-appareil", appareil); }
    } catch (e) { appareil = "x"; }
    const PARTIES = [["prepa", "Prépa du mercredi"], ["admission", "Oral"], ["ecrits", "Écrits"], ["seance", "Séance du jour"], ["epreuve", "Épreuve blanche"],
      ["retro", "Rétroplanning"], ["semaine", "Défis de la semaine"], ["labo", "Labo"]];
    function partie() {
      const h = (location.hash || "#accueil").slice(1);
      if (h.startsWith("n-")) {
        const id = h.slice(2).split("-")[0];
        try { const N = typeof NOTIONS !== "undefined" && NOTIONS.find((n) => n.id == id); if (N && N.name) return String(N.name).slice(0, 40); } catch (e) { /* notions pas chargées */ }
        return id || "Notions";
      }
      const t = PARTIES.find(([p]) => h === p || h.startsWith(p + "-") || (p === "semaine" && h.startsWith("semaine")));
      return t ? t[1] : "Accueil";
    }
    const du = (o, j) => {
      const x = o[j] = o[j] && typeof o[j] === "object" ? o[j] : {};
      x.min = +x.min || 0; x.q = +x.q || 0; x.ok = +x.ok || 0; x.p = x.p && typeof x.p === "object" ? x.p : {};
      return x;
    };
    let actif = 0, change = false, jeton = "", etatRecu = null;
    // les révisions à venir (questions vues, date de la prochaine révision), comptées par jour, pour la Todolist
    const jourDe = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`; };
    function etat(s) { etatRecu = s; change = true; }
    // l'état de la page (let st de agreg/index.html), à défaut le dernier reçu par push()
    const etatPage = () => { try { return typeof st !== "undefined" && st ? st : etatRecu; } catch (e) { return etatRecu; } };
    function revisions() {
      let s = etatPage();
      if (!s) { try { s = JSON.parse(localStorage.getItem("agreg-ie-v2") || "null"); } catch (e) { s = null; } }
      if (!s || !s.q || typeof s.q !== "object") return null;
      const jours = {}, fin = Date.now() + 60 * 86400000;
      for (const q of Object.values(s.q)) {
        if (!q || !q.seen || !(q.due > 0) || q.due > fin) continue;
        const j = jourDe(q.due);
        jours[j] = (jours[j] || 0) + 1;
      }
      return { jours, t: Date.now() };
    }
    // les prochaines nuits de l'agrégation (composition de la semaine, répétitions, épreuves), d'après le programme
    // (agreg/ecrits-repetition.js) : la Todolist les affiche et, ces soirs-là, ses notifications arrivent avant 19 h 30
    function nuits() {
      const R = window.ECRITS_REPETITION;
      if (!R || typeof R.programme !== "function") return null;
      let W;
      try { W = R.programme(Date.now()).W; } catch (e) { return null; }
      if (!Array.isArray(W)) return null;
      const now = Date.now(), l = [];
      const g = etatPage();
      const faites = (g && g.ec && g.ec.rep && g.ec.rep.f) || {};
      const sujet = (s) => (s ? `${s.y} · ${s.th}`.slice(0, 120) : "");
      for (const w of W) {
        for (const p of w.vrais || []) if (p && p.e) l.push({ u: p.u, d: p.dur, k: "epreuve", c: p.c, n: p.e.nom });
        for (const p of w.reps || []) if (p && p.e && !faites[p.cle] && !p.comp) l.push({ u: p.u, d: p.dur, k: "repetition", c: p.c, n: p.e.nom, s: sujet(p.s), id: p.s ? p.s.id : "" });
        if (w.k === "compo" && !w.fait && w.e && w.u0) l.push({ u: w.u0, d: w.e.dur, k: "composition", c: w.c, n: w.e.nom, s: sujet(w.s), id: w.s ? w.s.id : "" });
      }
      return { l: l.filter((x) => Number.isFinite(x.u) && x.u + x.d * 60000 > now).sort((a, b) => a.u - b.u).slice(0, 40), t: now };
    }
    const bouge = () => { actif = Date.now(); };
    ["pointerdown", "keydown", "input", "scroll", "wheel", "touchstart"].forEach((t) => addEventListener(t, bouge, { passive: true, capture: true }));
    // toutes les 30 s : une demi-minute de plus si la page est devant soi et a servi dans les 3 dernières minutes
    setInterval(() => {
      if (document.visibilityState !== "visible" || !document.hasFocus() || Date.now() - actif > 180000) return;
      const o = lire(), x = du(o, jour()), p = partie();
      x.min = Math.round((x.min + 0.5) * 10) / 10;
      x.p[p] = Math.round(((+x.p[p] || 0) + 0.5) * 10) / 10;
      Object.keys(o).sort().slice(0, -3).forEach((k) => { delete o[k]; });
      ecrire(o); change = true;
    }, 30000);
    function question(first) { const o = lire(), x = du(o, jour()); x.q++; if (first) x.ok++; ecrire(o); change = true; bouge(); }
    async function envoyer(fin) {
      if (!uid || !change) return;
      if (!fin || !jeton) { const s = await session().catch(() => null); if (!s) return; jeton = s.access_token; }
      const o = lire(), m = Date.now(), e = {};
      Object.keys(o).forEach((j) => { if (/^\d{4}-\d{2}-\d{2}$/.test(j)) e[`a|${j}|${appareil}`] = { v: du(o, j), m }; });
      const rv = revisions();
      if (rv) e["v|revisions"] = { v: rv, m };
      const nt = nuits();
      if (nt) e["n|nuits"] = { v: nt, m };
      change = false;
      try {
        const r = await fetch(String(C.supabaseUrl).replace(/\/+$/, "") + "/rest/v1/rpc/perso_fusionner", {
          method: "POST", keepalive: !!fin,
          headers: { "Content-Type": "application/json", apikey: C.supabaseAnonKey, Authorization: "Bearer " + jeton },
          body: JSON.stringify({ p_cle: "agreg", p_donnees: { e } }),
        });
        if (!r.ok && r.status !== 404) change = true; // à renvoyer (404 : la table n'existe pas encore)
      } catch (x) { change = true; }
    }
    setInterval(() => { envoyer(false); }, 120000);
    addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") envoyer(true); });
    addEventListener("pagehide", () => { envoyer(true); });
    ready.then((ok) => { if (ok) { change = true; setTimeout(() => { envoyer(false); }, 5000); } }); // à chaque visite : programme et révisions à jour
    // chaque question corrigée passe par mark(k, first) dans agreg/index.html
    addEventListener("DOMContentLoaded", () => {
      const m = window.mark;
      if (typeof m !== "function" || m.journee) return;
      const f = function (k, first) { try { question(!!first); } catch (e) { /* rien */ } return m.apply(this, arguments); };
      f.journee = true;
      window.mark = f;
    });
    return { question, envoyer, lire, etat, revisions, nuits };
  })();

  window.AGREG_HOOK = { ready, pull, push, sample, prepa, synced: () => synchro, panne: () => panne, err: ERR, journee: JOURNEE };
})();
