/* =====================================================================
   SI Papara — lire le nombre tapé par un élève, et la touche ± des téléphones (23 décembre 2026)

     SIP_NOMBRE.lire("1 234,5")        → 1234.5   ; aussi « 1,2×10^3 », « 3,4·10⁻⁷ », « 1/20 », « −5 », « = 12 », « 12,5 V » si l'unité demandée est V
                                         (écrite comme l'élève l'écrit : « 3 Nm », « 5 ohms », « 1 200 F », « 2 W/(m.K) »)
     SIP_NOMBRE.lire(texte, unité)     → NaN dès qu'il y a un doute (« 12.5.6 », « 1,82 kN » quand on attend des N) : la page redemande, sans pénalité
     SIP_NOMBRE.dit(texte, unité)      → la phrase à afficher dans ce cas

   Avant, chaque page avait son lecteur, et certains comprenaient de travers sans le dire : « 1/20 » était lu 120, « 1,2×10^3 » était lu 1,2103.

   La touche ± : le clavier numérique d'un iPhone (et de plusieurs Android) n'a pas de signe moins. Sur un appareil tactile, un bouton « ± » se
   place donc devant chaque case de nombre (inputmode="decimal"), sur toutes les questions, pour ne rien souffler. Il n'y en a pas dans un
   tableau, ni dans un cadre « sans-pm », ni là où la page a déjà le sien (.pm, DS blancs).
   ===================================================================== */
(function () {
  "use strict";
  if (window.SIP_NOMBRE) return;
  const EXP = "⁰¹²³⁴⁵⁶⁷⁸⁹", N = "[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?";
  const SEUL = new RegExp("^" + N + "$", "i"), DEBUT = new RegExp("^" + N, "i"), FRACTION = new RegExp("^(" + N + ")/(" + N + ")$", "i");
  const UNITE = /^(?:[a-zA-ZÀ-ÿœµμΩΩ°%€'()]+(?:\^?-?\d)?(?:[·.*/]|$))+$/;          // « V », « m/s2 », « kg·m^2 », « tr/min », « V/(m/s) »

  const sansEspace = (t) => String(t == null ? "" : t).replace(/[\s\u00a0\u202f\u2009]/g, "").replace(/[−–—‑]/g, "-");
  const exposants = (s) => s.replace(/[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => (c === "⁻" ? "-" : c === "⁺" ? "+" : EXP.indexOf(c))).join(""));
  const texteUnite = (u) => String(u == null ? "" : u).replace(/<sup>([^<]*)<\/sup>/g, "^$1").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim();

  /* Deux écritures de la même unité ? « N.m », « Nm » et « N·m » ; « W/(m·K) » et « W·m⁻¹·K⁻¹ » ; « V/(m/s) » et « V·s/m » ; « ohms » et « Ω » ; « F » et « F CFP ».
     L'unité devient « haut/bas », sans majuscules, accents ni séparateurs. libre : « J/kg.K » se lit aussi J/(kg·K), comme les élèves l'écrivent. */
  const MOTS = { ohm: "ω", heure: "h", minute: "min", mn: "min", seconde: "s", sec: "s", jour: "j", volt: "v", ampere: "a", watt: "w", newton: "n", metre: "m", litre: "l", degre: "°", deg: "°", tour: "tr", euro: "€", pourcent: "%", ans: "an", cfp: "fcfp", xpf: "fcfp", franc: "fcfp", frs: "fcfp" };
  const uniteSimple = (x, libre) => {
    const s = exposants(sansEspace(x)).replace(/₂/g, "2").normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/μ/g, "µ").replace(/œ/g, "oe").replace(/co2|eq\.?(?![a-z])/g, "").replace(/^rpm$/, "tr/min")
      .replace(/\/\(([^()]*)\)/g, (m, a) => { const [h, ...b] = a.split("/"); return "/" + h.replace(/[·.*]/g, "/") + b.map((y) => "·" + y).join(""); }).replace(/[()]/g, "");
    const H = [], B = [];
    s.split("/").forEach((bout, i) => bout.split(/[·.*]/).filter(Boolean).forEach((t, j) => {
      const m = /^([^\d^-]+)\^?(-?\d+)?$/.exec(t), e = m && m[2] ? +m[2] : 1, bas = (i > 0 && (j === 0 || !!libre)) !== (e < 0);
      (bas ? B : H).push([m ? m[1] : t, Math.abs(e)]);
    }));
    const dire = (L) => L.map(([u, e]) => { let v = u.replace(/^u(?=[afhvsmwcgl]$)/, "µ"); if (L.length === 1 || u.length > 2) { if (v.length > 3) v = v.replace(/s$/, ""); if (MOTS[v] && (L.length === 1 || v !== "mn")) v = MOTS[v]; } return v + (e === 1 ? "" : e); }).join("");
    return dire(H) + (B.length ? "/" + dire(B) : "");
  };
  const memeUnite = (a, b) => { const u = uniteSimple(b), v = uniteSimple(a); return v === u || uniteSimple(a, true) === u || (u === "fcfp" && v === "f"); };

  function lire(t, unite) {
    let s = exposants(sansEspace(t)).replace(/,/g, ".").replace(/^[=≈]/, ""); if (!s) return NaN;
    s = s.replace(/^([-+]?)10\^\(?([-+]?\d+)\)?/, (m, a, e) => a + "1e" + e)          // « 10^-3 »
      .replace(/[×x*·]10\^\(?([-+]?\d+)\)?/i, "e$1").replace(/[×x*·]10([-+]\d+)/i, "e$1")          // « 1,2×10^3 », « 1,2x10-3 »
      .replace(/(\d)\.10\^\(?([-+]?\d+)\)?/, "$1e$2");          // « 1,2.10^3 »
    // l'unité affichée porte déjà la puissance de dix (« × 10⁻³⁴ J·s ») : « 6,63×10^-34 » et « 6,63 » disent la même chose
    const u = texteUnite(unite), p = /^[×x]10\^(-?\d+)/.exec(exposants(sansEspace(u))), val = (n) => { const v = Number(n), w = p && /e/i.test(n) ? Math.abs(v / Math.pow(10, +p[1])) : 0; return w >= 1e-3 && w <= 1e4 ? v / Math.pow(10, +p[1]) : v; };
    if (SEUL.test(s)) return val(s);
    const f = FRACTION.exec(s); if (f) return Number(f[2]) !== 0 ? Number(f[1]) / Number(f[2]) : NaN;
    const d = DEBUT.exec(s); if (!d) return NaN;
    const reste = s.slice(d[0].length); if (/^e$/i.test(reste)) return NaN;
    if (unite === undefined) return UNITE.test(reste) ? Number(d[0]) : NaN;          // la page ne connaît pas l'unité : on garde le nombre
    return memeUnite(reste, p ? exposants(sansEspace(u)).slice(p[0].length) : u) ? val(d[0]) : NaN;
  }
  function dit(t, unite) {
    const s = sansEspace(t), u = texteUnite(unite); if (!s) return "Écris ta réponse.";
    if (/^[-+]?[\d.,]+[a-zà-ÿœµμΩ°%€(]/i.test(s) && !/^[-+]?[\d.,]+(?:x|e)[-\d]/i.test(s)) return `Écris seulement le nombre${u && !/^[×x]/.test(u) ? `, en ${u}` : ", sans l'unité"}.`;
    return "Je ne comprends pas ce nombre. Écris par exemple 12,5 ou 1 200 ou 1,2×10^3.";
  }
  window.SIP_NOMBRE = { lire, dit };

  // ---------- la touche ± ----------
  if (!window.matchMedia || !matchMedia("(pointer: coarse)").matches) return;
  const st = document.createElement("style");
  st.textContent = `.nb-pm{flex:none;display:inline-flex;align-items:center;justify-content:center;align-self:stretch;min-width:44px;min-height:40px;margin:0;padding:0 .4rem;border:1px solid var(--rule,#c5ced8);border-radius:10px;background:var(--paper-2,#f3f6f9);color:var(--ink-2,#3d4f63);font:600 1.2rem system-ui,sans-serif;vertical-align:middle;cursor:pointer;touch-action:manipulation;-webkit-user-select:none;user-select:none}
label>.nb-pm{margin-right:6px}.nb-pm:active{background:var(--accent-soft,#dfe7f3)}.nb-pm:has(+ input:disabled),.nb-pm:has(+ input:read-only){display:none}@media print{.nb-pm{display:none}}
@media (max-width:480px){.rep-num:has(.nb-pm) input{flex-basis:84px;min-width:0}.num:has(.nb-pm) input{width:7.2rem}}`;          // téléphone : ±, la case, l'unité et « Valider » sur une ligne
  document.head.appendChild(st);
  const poser = (i) => {
    if (i.dataset.pmFait || i.type === "number" || i.disabled || i.readOnly || i.closest("td, th, dialog, .ch-in, .sans-pm")) return;
    i.dataset.pmFait = "1"; const b = document.createElement("button"); b.type = "button"; b.className = "nb-pm"; b.tabIndex = -1; b.setAttribute("aria-label", "Changer le signe"); b.title = "Changer le signe"; b.textContent = "±";
    b.addEventListener("pointerdown", (ev) => ev.preventDefault());          // le clavier reste ouvert
    b.addEventListener("click", (ev) => {
      ev.preventDefault(); if (i.disabled || i.readOnly) return;
      const v = i.value.trim(); i.value = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, "") : "-" + v.replace(/^\+/, "");
      i.dispatchEvent(new Event("input", { bubbles: true })); i.focus();
    });
    i.before(b);
  };
  const voir = (n) => { if (n.nodeType !== 1) return; if (n.matches('input[inputmode="decimal"]')) poser(n); else n.querySelectorAll('input[inputmode="decimal"]').forEach(poser); };
  const partir = () => { voir(document.body); new MutationObserver((L) => { for (const m of L) m.addedNodes.forEach(voir); }).observe(document.body, { childList: true, subtree: true }); };
  if (document.body) partir(); else document.addEventListener("DOMContentLoaded", partir);
})();
