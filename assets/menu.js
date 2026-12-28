/* =====================================================================
   SI Papara — le menu de la classe, le même sur toutes les pages (22 décembre 2026)
   En haut sur un ordinateur, sous le pouce au téléphone (assets/theme.css). Peu d'entrées, toujours les mêmes, dans le même
   ordre : l'élève retrouve son chemin sans chercher. index.html l'appelle elle-même (SIP.menu.poser(niveau, page)) ; les
   autres pages n'ont qu'à charger ce fichier après leur en-tête : il lit la classe de l'élève connecté dans la session.
     <script src="../assets/menu.js"></script>                  menu en haut, et barre du bas au téléphone
     <script src="../assets/menu.js" data-bas="non"></script>   pas de barre du bas (l'atelier de schémas, le projet planeur : la page a la sienne)
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const moi = document.currentScript, RACINE = new URL("../", (moi && moi.src) || location.href).href, BAS = !(moi && moi.dataset.bas === "non");
  const IC = {
    accueil: '<path d="M4 11.200L12 4.500l8 6.700"/><path d="M6.200 9.800V19a1 1 0 0 0 1 1h3.300v-5h3v5h3.300a1 1 0 0 0 1-1V9.800"/>',
    ds: '<rect x="4" y="5.500" width="16" height="14.500" rx="2"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M8.500 14.500l2.300 2.200 4.300-4.200"/>',
    fiches: '<path d="M5 19.500v-15A1.500 1.500 0 0 1 6.500 3H19v15H6.500A1.500 1.500 0 0 0 5 19.500zm0 0A1.500 1.500 0 0 0 6.500 21H19"/><path d="M9 7.500h6M9 11h4"/>',
    cible: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.300"/><circle cx="12" cy="12" r=".9"/>',
    robot: '<rect x="4.500" y="8" width="15" height="10" rx="2.500"/><circle cx="9.300" cy="13" r="1.500"/><circle cx="14.700" cy="13" r="1.500"/><path d="M12 8V4.500M10 4.500h4M4.500 13H2.800M21.200 13h-1.700M8 18v2M16 18v2"/>',
    planeur: '<path d="M3 13.500l18-6.500-6.500 4.500-2 7-2.500-4.500z"/><path d="M10 14l4.500-2.500"/>',
    schema: '<path d="M12 2.200v5M12 12.400L7.200 7.600M12 12.400v1.300"/><rect x="6.500" y="13.700" width="11" height="5" rx=".7"/><path d="M12 18.700v3.100"/>',
    e4: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 13.500V9.500M10 2.500h4M12 2.500V6M18.300 6.700l1.600-1.600"/>',
    projet: '<path d="M3 7.500a2 2 0 0 1 2-2h4l2 2.500h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 11h18"/>',
    cours: '<path d="M12 6.300C9.800 4.900 7 4.300 3.500 4.300v13.200c3.500 0 6.300.6 8.500 2 2.200-1.400 5-2 8.500-2V4.300c-3.500 0-6.300.6-8.500 2z"/><path d="M12 6.300v13.200"/>',
    notes: '<path d="M4 20h16"/><rect x="5.500" y="12" width="3" height="8" rx=".8"/><rect x="10.500" y="7" width="3" height="13" rx=".8"/><rect x="15.500" y="9.500" width="3" height="10.500" rx=".8"/>'
  };
  const E = "entrainements/", ACCUEIL = ["index.html#/tableau", "accueil", "Accueil"], ROBOTS = [E + "robots.html", "robot", "Robots"], NOTES = ["index.html#/historique", "notes", "Mes notes"], SIMU = [E + "schemas.html", "schema", "Schémas"], FICHES = ["index.html#/mes-fiches", "fiches", "Mes fiches"];
  const MENU = {
    TSI: [ACCUEIL, ["index.html#/ds", "ds", "Mes DS"], ["index.html#/fiches-bac", "fiches", "Fiches"], [E + "bac-si.html", "cible", "S'entraîner"], ROBOTS],
    "2SI": [ACCUEIL, [E + "2si-planeur.html#continuer", "planeur", "Planeur"], ["index.html#/cours", "cours", "Cours"], ROBOTS, NOTES],
    "1SI": [ACCUEIL, FICHES, ROBOTS, NOTES],
    BTS1: [ACCUEIL, ["index.html#/cours", "cours", "Cours"], SIMU, FICHES, NOTES],
    BTS2: [ACCUEIL, [E + "bts-e4.html#/", "e4", "Épreuve E4"], SIMU, [E + "bts-projets.html#/", "projet", "Mon projet"], NOTES]
  };
  // la page où l'on est → l'entrée allumée
  const PAGES = { "bac-si": E + "bac-si.html", "ds-blanc": "index.html#/ds", "banc-essai": E + "bac-si.html", tracer: E + "bac-si.html", robots: E + "robots.html", relais: E + "robots.html", telecommande: E + "robots.html", "2si-planeur": E + "2si-planeur.html#continuer", "bts-e4": E + "bts-e4.html#/", "bts-u4-atelier": E + "bts-e4.html#/", "bts-projets": E + "bts-projets.html#/", schemas: E + "schemas.html", multiphysique: E + "schemas.html", usine: E + "schemas.html" };
  const fichier = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, ""), INDEX = fichier === "index";
  const classe = (n) => (/^BTS1/.test(n || "") ? "BTS1" : /^BTS2/.test(n || "") ? "BTS2" : n || "");
  const html = (niveau, ici) => (MENU[classe(niveau)] || []).map(([h, ic, nom]) => `<a href="${INDEX && h.indexOf("index.html") === 0 ? h.slice(10) : RACINE + h}"${h === ici ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${IC[ic]}</svg><span>${nom}</span></a>`).join("");
  function poser(niveau, ici) {
    let nav = document.getElementById("nav");
    if (!nav) {
      const H = document.querySelector(".haut-in"); if (!H) return;
      nav = document.createElement("nav"); nav.id = "nav"; nav.className = "nav"; nav.setAttribute("aria-label", "Menu");
      const logo = H.querySelector(".logo"); if (logo) logo.after(nav); else H.prepend(nav);
    }
    const t = html(niveau, ici); nav.innerHTML = t; nav.hidden = !t;
    nav.classList.toggle("haut-seul", !BAS); document.body.classList.toggle("avec-nav", !!t && BAS);
  }
  // qui est connecté, à droite de l'en-tête : le nom et la classe, comme sur l'accueil
  const NOMS = { "2SI": "Seconde SI", "1SI": "Première SI", TSI: "Terminale SI", "BTS1-STI": "BTS 1 STI", "BTS1-ADM": "BTS 1 ADM", "BTS2-STI": "BTS 2 STI", "BTS2-ADM": "BTS 2 ADM" };
  const session = () => { try { return JSON.parse(localStorage.getItem("sip_session")); } catch (e) { return null; } };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const qui = () => { const s = session(); return s ? `<b>${s.apercu ? "Aperçu prof" : esc(s.nom)}</b><br>${NOMS[s.niveau] || esc(s.niveau)}` : `<a href="${RACINE}index.html">Me connecter</a>`; };
  SIP.menu = { poser, html, qui };
  if (!INDEX) {
    const s = session();
    const pose = () => { poser(s && s.niveau, PAGES[fichier] || ""); const q = document.querySelector(".haut .qui:not([data-garde]), .haut .haut-droite"); if (q) q.innerHTML = `<span class="qui-t">${qui()}</span>`; };
    if (document.querySelector(".haut-in")) pose(); else document.addEventListener("DOMContentLoaded", pose);
  }
})(window.SIP);
