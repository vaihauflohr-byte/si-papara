/* =====================================================================
   Questions « type bac » pour les flashs : exécuté DANS la page entrainements/bac-si.html (par construire.py).
   Pour chaque DS de contenu/prep-ds.js, l'étape « Les calculs » (niveau 2) donne ses générateurs ; chacun est tiré
   K fois avec une graine fixe (Math.random remplacé le temps du tirage), puis converti au format des flashs :
     { enonce, fig, ia, corrige, elements: [{ t, p, aide }] }   (voir contenu/flashs-banque.js)
   Pour les DS autres que DS 02 à DS 05, on garde les 6 premiers générateurs de chaque bloc et 2 jeux de valeurs : le fichier
   reste léger (environ 2 Mo, dix fois moins une fois compressé) alors que les 14 DS y sont.
   Une question de flash garde au plus 3 parties liées (a, b, c) : calculs (num), choix (ch) et conclusion à rédiger
   (trous). Tout est affiché d'un coup : l'énoncé d'une partie ne redonne pas le résultat d'une partie précédente.
   ===================================================================== */
(K) => {
  const mulberry = (a) => () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const brut = (h) => String(h == null ? "" : h)
    .replace(/<span class="frac"><span class="nu">([\s\S]*?)<\/span><span class="sr"> sur <\/span><span class="de">([\s\S]*?)<\/span><\/span>/g, "$1 sur $2")
    .replace(/<sup>(.*?)<\/sup>/g, "^$1").replace(/<sub>(.*?)<\/sub>/g, "$1").replace(/<br\s*\/?>/g, " ").replace(/<\/(li|p|div|tr|th|td|text)>/g, " ").replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();
  // 3 chiffres significatifs, virgule décimale (règle de la page)
  const S3 = (x) => { const v = Number.isInteger(x) ? x : Math.abs(x) >= 100 ? Math.round(x) : Number(x.toPrecision(3)); return nf(v, 6).replace(/[  ]/g, " "); };
  const chiffres = (s) => String(s).replace(/[\s  ]/g, "");
  const LETTRE = ["a", "b", "c"];
  const sansZoom = (f) => garde(String(f || "").replace(/<button type="button" class="doc-zoom"[\s\S]*?<\/button>/g, ""));
  // un « < » de texte (« tan α < f ») ne doit pas être lu comme le début d'une balise
  function garde(h) { return String(h == null ? "" : h).replace(/<(?![A-Za-z\/!])/g, "&lt;"); }
  const majuscule = (t) => String(t).replace(/^(\s*(?:<[^>]+>)*\s*)([a-zà-ÿ])/, (m, a, b) => a + b.toUpperCase());
  // les textes d'une figure (étiquettes du dessin, cases d'un tableau), pour l'IA qui ne voit pas le dessin
  const textesFig = (f) => { const d = document.createElement("div"); d.innerHTML = sansZoom(f); const T = [];
    d.querySelectorAll("pre").forEach((p) => { if (!p.closest("figure")) T.push("Programme :\n" + p.textContent.replace(/\s+$/, "")); });
    d.querySelectorAll("figure").forEach((fg) => { const cap = fg.querySelector("figcaption"), c = fg.querySelector(".doc-c") || fg;
      if (cap) cap.querySelectorAll("b, span").forEach((x) => x.insertAdjacentText("afterend", " · "));
      const L = []; c.querySelectorAll("text, th, td, .d2-bt, .d2-bl, .d2-rh, .d2-rb, .d2-sat").forEach((x) => { if (!x.querySelector("text, th, td")) L.push(x.textContent.replace(/\s+/g, " ").trim()); });
      fg.querySelectorAll("pre").forEach((p) => L.push("programme :\n" + p.textContent.replace(/\s+$/, "")));
      T.push((cap ? cap.textContent.replace(/\s+/g, " ").replace(/\s*·\s*$/, "").trim() + " : " : "") + [...new Set(L.filter(Boolean))].join(" ; ")); });
    if (!d.querySelector("figure")) { const L = [...d.querySelectorAll("text, th, td")].map((x) => x.textContent.trim()).filter(Boolean); if (L.length) T.push("Figure : " + L.join(" ; ")); }
    return T; };
  const RANK_LAB = Object.fromEntries((typeof RANK !== "undefined" ? RANK : []).map((n) => [n.id, n.lab]));

  // une partie d'une question liée : on retire de son contexte ce qui redonne un résultat d'une partie précédente
  //   (et ce que le contexte de la 1re partie, affiché en tête, dit déjà)
  const morceauxDe = (ctx) => String(ctx || "").split(/\s*;\s*|(?<=\.)\s+/).filter(Boolean);
  const pareil = (m) => brut(m).toLowerCase().replace(/[^a-z0-9à-ÿα-ω‖]+/g, "");
  const nettoyer = (ctx, valeurs, deja) => { if (!ctx) return "";
    const D = new Set(morceauxDe(deja).map(pareil));
    const M = morceauxDe(ctx).filter((m) => !/[Qq]uestion précédente/.test(m) && !D.has(pareil(m)) && !valeurs.some((v) => chiffres(brut(m)).includes(v)));
    const t = M.reduce((a, m) => (a ? a + (/[.?!:]$/.test(a) ? " " : " ; ") : "") + m, "").trim(); return t && !/[.?!:]$/.test(t) ? t + "." : t; };

  function convertir(G) {
    const P = [];
    const vals = [];
    for (const q of G) { if (P.length >= 3 || !["num", "ch", "trous"].includes(q.type)) break; if (q.type === "num" && !(typeof q.ans === "number" && isFinite(q.ans))) break;
      if (q.type === "ch" && vals.some((v) => v.length >= 2 && chiffres(brut((q.ch || [])[q.ok])).includes(v))) break;   // sa bonne réponse redonnerait un résultat
      if (q.type === "num") vals.push(chiffres(S3(q.ans)));
      P.push(q); }
    if (!P.length) return null;
    const multi = P.length > 1, lab = (j) => (multi ? `<b>${LETTRE[j]})</b> ` : ""), labT = (j) => (multi ? LETTRE[j] + ") " : "");
    const fig = sansZoom(P[0].fig || "");
    const valeurs = [];   // résultats des parties précédentes (pour ne pas les redonner)
    const parts = P.map((q, j) => {
      const ctx = j === 0 ? (q.ctx || "") : nettoyer(q.ctx, valeurs, P[0].ctx);
      let txt = garde(q.q || ""), el, cor;
      if (q.type === "num") {
        const v = S3(q.ans), u = q.unit ? " " + q.unit : "", nom = brut(q.nom || "");
        const tol = q.tolA != null && !q.tolR ? (q.tolA > 0 ? `à ${nf(q.tolA, 4)} près` : "valeur exacte") : `à ${Math.max(2, Math.round((q.tolR || 0.02) * 100))} % près (arrondis)`;
        const faux = (q.diag || []).filter((d) => typeof d.v === "number" && isFinite(d.v)).map((d) => `${S3(d.v)}${u} (${brut(d.m)})`);
        el = { t: `${labT(j)}${nom ? nom + " = " : "Réponse : "}${v}${u}`, p: 1,
          aide: `Valeur attendue : ${nom ? nom + " = " : ""}${v}${u}, ${tol}. Calcul attendu : ${brut(q.expl)}`
            + (faux.length ? ` Réponses fausses fréquentes, à noter absent : ${faux.join(" ; ")}.` : "")
            + (j > 0 ? ` Si l'élève a une valeur fausse à la partie précédente, une réponse calculée juste à partir de SA valeur compte comme juste (erreur reportée).` : "") };
        cor = garde((q.met && q.met.length ? q.met.join(" ") : q.expl) || "");
        valeurs.push(chiffres(v));
      } else if (q.type === "ch") {
        // un choix qui redonne le résultat d'une partie précédente (« Elle vaut encore 750 N ») est retiré : tout est affiché d'un coup
        const redit = (c) => valeurs.some((v) => v.length >= 2 && chiffres(brut(c)).includes(v));
        const ch0 = (q.ch || []).map((c) => garde(String(c))), bon = ch0[q.ok], ch = ch0.filter((c, i) => i === q.ok || !redit(c));
        txt += `<ul class="fl-bac-choix">${ch.map((c) => `<li>${c}</li>`).join("")}</ul>`;
        el = { t: `${labT(j)}${brut(bon)}`, p: 1,
          aide: `La bonne réponse est « ${brut(bon)} ». ${ch.length > 1 ? `Les autres choix proposés : ${ch.filter((c) => c !== bon).map((c) => "« " + brut(c) + " »").join(" ; ")} : absent. ` : ""}Le bon choix, recopié ou dit avec ses mots, suffit.` };
        cor = garde(q.expl || bon);
      } else {   // trous : la conclusion, à rédiger
        const phrase = (q.phr || []).map((x) => (typeof x === "string" ? x : x.o[x.ok])).join("").replace(/\s+/g, " ").trim();
        txt = String(txt).replace(/Complète (la|ta) conclusion/i, "Rédige la conclusion").replace(/\.\s*$/, "") + " : la valeur trouvée, la valeur exigée, la comparaison et la réponse.";
        el = { t: `${labT(j)}${phrase}`, p: 1,
          aide: `Conclusion attendue : « ${phrase} ». Il faut la valeur trouvée, la valeur exigée, la comparaison et la réponse (exigence satisfaite ou non). Une conclusion cohérente avec une valeur fausse trouvée juste avant compte comme juste (erreur reportée). Sans comparaison chiffrée : partiel.` };
        cor = garde(phrase);
      }
      const enTete = j === 0 && multi;   // le contexte de la 1re partie d'une question liée va en tête, avant a)
      const c2 = garde(ctx);
      return { html: `<div class="fl-bac-q">${lab(j)}${!enTete && c2 ? majuscule(c2) + " " : ""}${txt}</div>`,
        ctx0: enTete ? c2 : "", texte: `${labT(j)}${!enTete && ctx ? majuscule(brut(ctx)) + " " : ""}${brut(txt.replace(/<\/li>/g, " ; </li>").replace(/<ul/, " Choix : <ul"))}`, el, cor: `<p>${lab(j)}${cor}</p>` };
    });
    const intro = parts[0].ctx0 ? `<div class="fl-bac-q">${parts[0].ctx0}</div>` : "";
    const don = P[0].don ? brut(P[0].don) : "", tf = textesFig(fig);
    return {
      enonce: `<div class="fl-bac">${intro}${parts.map((x) => x.html).join("")}</div>`,
      fig: fig ? `<div class="fl-bac">${fig}</div>` : "",
      ia: [don ? "Données (relevées sur les figures) : " + don : "", tf.length ? "Ce que montrent les figures : " + tf.join(" | ") : "", parts[0].ctx0 ? brut(parts[0].ctx0) : "", ...parts.map((x) => x.texte)].filter(Boolean).join("\n"),
      corrige: `<div class="fl-bac">${parts.map((x) => x.cor).join("")}</div>`,
      elements: parts.map((x) => x.el),
      parties: parts.length
    };
  }

  const PREP = window.SIP_PREP || {}, vus = {}, out = [], R0 = Math.random;
  for (const ds of Object.keys(PREP).sort()) {
    const e = (PREP[ds].etapes || [])[1]; if (!e) continue;
    const riche = /^ds0[2-5]$/.test(ds), nJeux = riche ? K : Math.min(K, 2);
    for (const b of e.blocs || []) for (const g of (b.g || []).slice(0, riche ? 99 : 6)) {
      const id = `${b.k.replace(/#/g, "_")}.${b.l}.${g}`;   // sans « # » : la référence passe dans l'adresse (#/flash/projeter/q:t~…)
      if (vus[id]) { if (!vus[id].ds.includes(ds)) vus[id].ds.push(ds); continue; }
      const notion = b.k.replace(/#\d+$/, ""), rec = vus[id] = { id, notion, ds: [ds], theme: RANK_LAB[notion] || notion, parties: 0, v: [] };
      const vusTxt = new Set();
      for (let v = 0; v < nJeux; v++) {
        Math.random = mulberry(hash(id + "|" + v));
        let G = null; try { G = genGroup(b.k, b.l, g); } catch (err) { G = null; } finally { Math.random = R0; }
        const Q = G && convertir(Array.isArray(G) ? G : [G]);
        if (!Q || vusTxt.has(Q.ia)) continue;
        vusTxt.add(Q.ia); rec.parties = Q.parties; rec.v.push(Q);
      }
      if (rec.v.length) out.push(rec); else delete vus[id];
    }
  }
  const defs = (document.querySelector('body > svg[aria-hidden="true"] defs') || {}).outerHTML || "";
  return { questions: out, defs };
}
