/* =====================================================================
   SI Papara — banc d'essai : les questions (22 décembre 2026)
   Chargé après outils.js, avant les bancs. Une question = un objet que le moteur sait afficher, vérifier et corriger :
     { id, pts, q(c), html(c, v), brancher(el, c, api), rempli(c), juger(c) → 0…1, remarque(c), aide, sol(c), texte(c) }
     v   : 0 l'élève répond · 1 la réponse est rendue, sans correction (épreuve blanche) · 2 la correction
     c   : le contexte { E: l'essai, P: les valeurs tirées, rep(id), valeur(id), R: le hasard de l'essai }
     api : { repondre(valeur), garder(), verrou() }
     direct : notée telle quelle, sans deuxième chance (les mesures) · montre : rien à répondre (une courbe, un modèle)
   ===================================================================== */
(function (SIP) {
  "use strict";
  const BE = SIP.BE, { esc, nb, lire } = BE;
  const prepare = (x) => (typeof x === "function" ? x : () => x);

  // un nombre avec son unité. Tolérance relative (3 % : les arrondis passent) ou absolue (abs).
  // suite(c, r) : la valeur attendue si l'on part des réponses précédentes de l'élève (une erreur ne compte qu'une fois)
  BE.num = (id, pts, q, u, val, o = {}) => {
    const juste = (x, v) => isFinite(x) && isFinite(v) && Math.abs(x - v) <= (o.abs != null ? o.abs : Math.abs(v) * (o.tol || 0.03)) + 1e-9;
    const ch = {
      id, pts, q, u, val, k: "num", aide: o.aide || "", sol: o.sol || ((c) => `<b>${nb(val(c))} ${u}</b>`),
      html: (c, v) => `<div class="rep-num be-num"><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse, en ${esc(u)}" value="${esc(c.rep(id) == null ? "" : c.rep(id))}"${v ? " disabled" : ""}><span class="unite">${u}</span></div>`,
      brancher: (el, c, api) => { const i = el.querySelector("input"); if (i) i.oninput = () => api.repondre(i.value); },
      rempli: (c) => String(c.rep(id) == null ? "" : c.rep(id)).trim() !== "",
      suivie: (c) => { const x = lire(c.rep(id)); return !juste(x, val(c)) && !!o.suite && juste(x, o.suite(c, c.valeur)); },
      juger: (c) => { const x = lire(c.rep(id)); return juste(x, val(c)) || (o.suite && juste(x, o.suite(c, c.valeur))) ? 1 : 0; },
      remarque: (c) => {
        const x = lire(c.rep(id)), v = val(c); if (!isFinite(x)) return "Écris seulement un nombre, avec une virgule si besoin.";
        const r = x / v; if (juste(-x, v)) return "Vérifie le signe.";
        for (const p of [1000, 100, 10]) if (Math.abs(r / p - 1) < 0.03 || Math.abs(r * p - 1) < 0.03) return "Les bons chiffres, mais pas la bonne puissance de dix : vérifie tes unités.";
        return "";
      },
      texte: (c) => (ch.rempli(c) ? `${c.rep(id)} ${u}` : "—")
    };
    return ch;
  };

  // une réponse parmi plusieurs, mélangées à chaque essai (fixe : gardées dans l'ordre). La réponse gardée est le numéro d'origine.
  BE.choix = (id, pts, q, options, bonne, o = {}) => {
    const la = prepare(bonne), ordre = (c) => (o.fixe ? options.map((_, i) => i) : BE.alea((c.E.graine ^ [...id].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7)) >>> 0).melange(options.map((_, i) => i)));
    const ch = {
      id, pts, q, k: "choix", aide: o.aide || "", sol: o.sol || ((c) => `<b>${options[la(c)]}</b>`),
      html: (c, v) => `<div class="be-choix" role="group">${ordre(c).map((i) => `<button type="button" data-i="${i}" aria-pressed="${c.rep(id) === i}"${v ? " disabled" : ""}${v === 2 && i === la(c) ? ' class="bon"' : v === 2 && c.rep(id) === i ? ' class="faux"' : ""}>${options[i]}</button>`).join("")}</div>`,
      brancher: (el, c, api) => el.querySelectorAll(".be-choix button").forEach((b) => (b.onclick = () => { api.repondre(Number(b.dataset.i)); el.querySelectorAll(".be-choix button").forEach((x) => x.setAttribute("aria-pressed", x === b)); })),
      rempli: (c) => c.rep(id) != null, juger: (c) => (c.rep(id) === la(c) ? 1 : 0), remarque: () => "", texte: (c) => (ch.rempli(c) ? options[c.rep(id)] : "—")
    };
    return ch;
  };

  // des actions à remettre dans l'ordre : on les touche une par une, on retouche pour enlever
  BE.ordre = (id, pts, q, items, o = {}) => {
    const mel = (c) => { const R = BE.alea((c.E.graine ^ 0x5bd1e995) >>> 0); let L; do { L = R.melange(items.map((_, i) => i)); } while (L.every((x, i) => x === i)); return L; };
    const liste = (c, v) => { const r = c.rep(id) || []; return mel(c).map((i) => { const p = r.indexOf(i), bon = v && p === i; return `<button type="button" data-i="${i}" class="${p >= 0 ? "pris" : ""}${v === 2 ? (bon ? " bon" : " faux") : ""}"${v ? " disabled" : ""} aria-pressed="${p >= 0}"><b>${p >= 0 ? p + 1 : ""}</b><span>${items[i]}</span></button>`; }).join(""); };
    const ch = {
      id, pts, q, k: "ordre", aide: o.aide || "", sol: (c, plein) => plein ? "" : `<ol class="be-ol">${items.map((x) => `<li>${x}</li>`).join("")}</ol>`,
      html: (c, v) => `<div class="be-ordre">${liste(c, v)}</div>`,
      brancher: (el, c, api) => { const z = el.querySelector(".be-ordre"); z.onclick = (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const i = Number(b.dataset.i), r = (c.rep(id) || []).slice(), p = r.indexOf(i); if (p >= 0) r.splice(p, 1); else r.push(i); api.repondre(r); z.innerHTML = liste(c, 0); const n = z.querySelector(`[data-i="${i}"]`); if (n) n.focus(); }; },
      rempli: (c) => (c.rep(id) || []).length === items.length, manque: () => "Touche toutes les actions pour les numéroter.",
      juger: (c) => { const r = c.rep(id) || []; if (r.length !== items.length) return 0; let k = 0; for (let i = 0; i + 1 < r.length; i++) if (r[i + 1] === r[i] + 1) k++; const f = k / (items.length - 1); return f === 1 ? 1 : f >= 0.66 ? 0.5 : 0; },
      remarque: (c) => { const r = c.rep(id) || []; const i = r.findIndex((x, k) => x !== k); return i < 0 ? "" : i === 0 ? "La première action n'est pas la bonne." : `${i === 1 ? "La première est bien placée" : `Les ${i} premières sont bien placées`} ; regarde la ${i + 1}<sup>e</sup>.`; },
      texte: (c) => (c.rep(id) || []).map((x) => x + 1).join(" → ") || "—"
    };
    return ch;
  };
})(window.SIP);
