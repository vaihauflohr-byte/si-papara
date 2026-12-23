/* =====================================================================
   DS blancs sur papier (22 décembre 2026) : le sujet et le corrigé d'un tirage, en feuilles A4 à imprimer
   ou en document Word (.docx) modifiable. Chargé à la demande par ds-blanc.html (vues « papier »).
   - sujet(S, P, o) / corrige(S, P, o) : le HTML d'une feuille ; P = les valeurs du tirage, o.num = le numéro du sujet.
   - word(S, P, o, "sujet" | "corrige") : un Blob .docx fait dans le navigateur, sans aucun serveur ni bibliothèque :
     les formules avec fraction ou racine deviennent de vraies équations Word, les dessins des images.
   Le même numéro redonne toujours les mêmes valeurs : le corrigé d'un sujet se retrouve avec son numéro.
   ===================================================================== */
window.DSB_PAPIER = (function () {
  "use strict";
  const { esc } = window.DSB_OUTILS, RACINE = "../";
  const fr = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
  const pts = (p) => `${fr(p)} point${p >= 2 ? "s" : ""}`;
  const somme = (L) => L.reduce((a, q) => a + q.pts, 0);
  const nomDoc = (o, quoi) => (quoi === "corrige" ? "Corrigé" : "Sujet") + (o.num ? ` n° ${o.num}` : "");

  /* les dessins sont faits pour l'écran : sur le papier, on les réduit tant que leur texte reste lisible (8 points au moins) */
  function reduire(html, k) {
    const d = document.createElement("div"); d.innerHTML = html || "";
    d.querySelectorAll("svg[viewBox]").forEach((s) => { const v = s.getAttribute("viewBox").split(/[ ,]+/).map(Number), w = v[2] || 400, haut = v[3] / w > 0.8, st = s.getAttribute("style") || "", m = /max-width:\s*([\d.]+)mm/.exec(st), l = Math.min(m ? +m[1] : 135, Math.max(60, Math.round(w * (haut ? Math.min(k, 0.25) : k))));          /* un dessin en hauteur (diagramme des exigences) : un peu plus petit, pour tenir sous le texte de la première page */ s.setAttribute("style", st.replace(/max-width:[^;]*;?/, "") + `max-width:${l}mm`); });
    return d.innerHTML;
  }
  const K_SUJET = 0.275, K_CORR = 0.25;          /* millimètres par unité du dessin */

  /* ---------- la feuille, en HTML ---------- */
  function cartouche(S, D, o, quoi) {
    const cell = (dt, dd) => `<div class="cell"><dt>${dt}</dt><dd>${dd}</dd></div>`;
    return `<header class="cart"><div class="logo"><img src="${RACINE}assets/logo-papara.svg" alt="Lycée Tuianu Le Gayic, Papara" width="76" height="76"></div>
      <div class="left"><div class="eyebrow">Lycée Tuianu Le Gayic, Papara · Terminale SI</div><h1>${esc(D.libelle || S.ds + " blanc")}<small>${esc(D.titre)}</small></h1><div class="eyebrow">${esc(D.theme || "")}</div></div>
      <dl class="right">${cell("Durée", esc(D.duree || S.duree_min + " min"))}${cell("Barème", "/20")}${o.essai ? cell("Essai", "n° " + o.essai) : cell(quoi === "corrige" ? "Corrigé" : "Sujet", o.num ? "n° " + o.num : "—")}${quoi === "corrige" ? cell("Pour", "le professeur") : cell("Note", "&nbsp;")}</dl></header>
      ${quoi === "corrige" ? "" : `<div class="pp-nom"><span>Nom</span><span>Prénom</span><span>Classe</span></div>`}`;
  }
  const titrePartie = (p) => `<h2 class="part">${p.titre}<span>${pts(somme(p.questions))}</span></h2>`;
  function sujet(S, P, o) {
    const D = S.make(P).DS;
    return `<article class="feuille pp">${cartouche(S, D, o, "sujet")}
      <p class="consignes">${D.consignes}</p>
      <h2 class="part">Présentation du système</h2><div class="pres">${reduire(D.presentation, K_SUJET)}</div>
      ${D.parties.map((p) => `${titrePartie(p)}${p.objectif ? `<p class="obj">${p.objectif}</p>` : ""}${p.intro ? `<div class="part-intro">${reduire(p.intro, K_SUJET)}</div>` : ""}
        ${p.questions.map((q) => `<section class="pp-q"><div class="pp-t"><b>Question ${esc(q.n)}</b>${q.dr ? `<i>${esc(q.dr)}</i>` : ""}<span>${pts(q.pts)}</span></div><div class="q-txt">${q.q}</div></section>`).join("")}`).join("")}
      ${(D.dr || []).map((x) => `<section class="pp-dr"><h2 class="part">Document réponse ${esc(x.id)}<span>à rendre avec la copie</span></h2><div class="pp-nom"><span>Nom</span><span>Prénom</span><span>Classe</span></div><p class="obj">${esc(x.titre)}</p>${x.html}</section>`).join("")}
    </article>`;
  }
  function corrige(S, P, o) {
    const D = S.make(P).DS;
    return `<article class="feuille pp corr">${cartouche(S, D, o, "corrige")}
      <p class="consignes">Les résultats sont arrondis à 3 chiffres significatifs, mais chaque calcul continue avec la valeur gardée par la calculatrice. Un résultat très proche est juste.</p>
      ${D.parties.map((p) => `${titrePartie(p)}
        ${p.questions.map((q) => `<section class="pp-q"><div class="pp-t"><b>Question ${esc(q.n)}</b><span>${pts(q.pts)}</span></div>${reduire(q.rep, K_CORR)}
          <table class="pp-b"><tbody>${(q.bareme || []).map(([t, n]) => `<tr><td>${t}</td><td>${fr(n)}</td></tr>`).join("")}</tbody></table>
          ${q.err ? `<p class="pp-err"><b>Erreurs fréquentes :</b> ${q.err}</p>` : ""}</section>`).join("")}`).join("")}
      ${(D.dr || []).filter((x) => x.corrige).map((x) => `<section class="pp-dr"><h2 class="part">Document réponse ${esc(x.id)} complété</h2>${x.corrige}</section>`).join("")}
    </article>`;
  }

  /* ---------- un dessin en image PNG : les couleurs et les polices de la page sont recopiées dans le dessin ---------- */
  const PROPS = ["fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "stroke-opacity", "opacity", "font-family", "font-size", "font-weight", "font-style", "text-anchor", "dominant-baseline", "letter-spacing", "paint-order", "visibility", "display", "marker-start", "marker-mid", "marker-end", "color"];
  const POLICES = [["Barlow Condensed", 600, "barlow-condensed-600"], ["Barlow Condensed", 700, "barlow-condensed-700"], ["IBM Plex Sans", 400, "ibm-plex-sans-400"], ["IBM Plex Sans", 500, "ibm-plex-sans-500"], ["IBM Plex Sans", 600, "ibm-plex-sans-600"], ["IBM Plex Mono", 500, "ibm-plex-mono-500"], ["IBM Plex Mono", 600, "ibm-plex-mono-600"]];
  let polices = null;
  function chargerPolices() {
    if (!polices) polices = Promise.all(POLICES.map(async ([f, w, n]) => {
      try {
        const r = await fetch(`${RACINE}assets/fonts/${n}.woff2`), u = new Uint8Array(await r.arrayBuffer()); let s = "";
        for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
        return [f, `@font-face{font-family:"${f}";font-weight:${w};src:url(data:font/woff2;base64,${btoa(s)}) format("woff2")}`];
      } catch (e) { return [f, ""]; }          /* hors ligne : le dessin prend la police du système */
    }));
    return polices;
  }
  async function enPNG(svg, mm) {
    const vb = svg.viewBox && svg.viewBox.baseVal, lv = vb && vb.width ? vb.width : 400, hv = vb && vb.height ? vb.height : 200;
    const c = svg.cloneNode(true), A = [svg, ...svg.querySelectorAll("*")], B = [c, ...c.querySelectorAll("*")]; let familles = "";
    A.forEach((e, i) => {
      const st = getComputedStyle(e); let s = "";
      PROPS.forEach((p) => { const v = st.getPropertyValue(p); if (v && v !== "none" || p === "fill" || p === "stroke") s += `${p}:${v.replace(/url\("?[^"#)]*#([\w-]+)"?\)/g, "url(#$1)").replace(/"/g, "'")};`; });
      if (/^text$/i.test(e.tagName)) familles += st.fontFamily;
      B[i].setAttribute("style", s); B[i].removeAttribute("class");
    });
    /* les pointes de flèches sont définies une fois dans la page : elles sont recopiées dans le dessin, avec leur couleur */
    const ids = new Set(); B.forEach((e) => { for (const m of ((e.getAttribute("style") || "") + ["marker-start", "marker-mid", "marker-end", "fill", "clip-path", "mask"].map((k) => e.getAttribute(k) || "").join(" ")).matchAll(/url\(["']?[^#"')]*#([\w-]+)["']?\)/g)) ids.add(m[1]); });
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    ids.forEach((id) => { if (c.querySelector("#" + CSS.escape(id))) return; const m = document.getElementById(id); if (!m) return; const k = m.cloneNode(true), u = [...m.querySelectorAll("*")]; [...k.querySelectorAll("*")].forEach((e, i) => { e.setAttribute("style", `fill:${getComputedStyle(u[i]).fill}`); e.removeAttribute("class"); }); defs.append(k); });
    if (defs.children.length) c.insertBefore(defs, c.firstChild);
    c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", lv); c.setAttribute("height", hv); c.style.maxWidth = "none";
    const css = (await chargerPolices()).filter(([f]) => familles.includes(f)).map((x) => x[1]).join("");
    if (css) { const st = document.createElementNS("http://www.w3.org/2000/svg", "style"); st.textContent = css; c.insertBefore(st, c.firstChild); }
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c)); await img.decode();
    const L = Math.round(mm / 25.4 * 230), H = Math.round(L * hv / lv), k = document.createElement("canvas"); k.width = L; k.height = H;
    const x = k.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, L, H); x.drawImage(img, 0, 0, L, H);
    if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) { await new Promise((r) => setTimeout(r, 60)); x.fillRect(0, 0, L, H); x.drawImage(img, 0, 0, L, H); }          /* Safari n'a les polices qu'au deuxième dessin */
    const blob = await new Promise((r) => k.toBlob(r, "image/png"));
    return { octets: new Uint8Array(await blob.arrayBuffer()), mm, hmm: mm * hv / lv };
  }

  /* ---------- Word : le texte et les équations ---------- */
  const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const BLEU = "1D3F7A", GRIS = "5B6875";
  const run = (t, c) => (t === "" ? "" : `<w:r><w:rPr>${c.math ? `<w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math" w:cs="Cambria Math"/>` : c.mono ? `<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/>` : ""}${c.b ? "<w:b/>" : ""}${c.i ? "<w:i/>" : ""}${c.coul ? `<w:color w:val="${c.coul}"/>` : ""}${c.sz ? `<w:sz w:val="${c.sz}"/><w:szCs w:val="${c.sz}"/>` : ""}${c.v ? `<w:vertAlign w:val="${c.v}"/>` : ""}</w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`);
  const mr = (t, c) => (t === "" ? "" : `<m:r><m:rPr><m:sty m:val="${c.b ? "b" : "p"}"/></m:rPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>${c.b ? "<w:b/>" : ""}${c.sz ? `<w:sz w:val="${c.sz}"/>` : ""}</w:rPr><m:t xml:space="preserve">${x(t)}</m:t></m:r>`);
  const plat = (s) => s.replace(/[ \t\r\n]+/g, " ");
  const barre = (e) => e.nodeName === "SPAN" && /border-top/.test(e.getAttribute("style") || "");          /* trait au-dessus : racine carrée ou moyenne */
  const maths = (e) => e.nodeName === "SPAN" && (e.classList.contains("frac") || barre(e) || !!e.querySelector(".frac,span[style*='border-top']"));
  const GRAND = '<m:argPr><m:argSz m:val="1"/></m:argPr>';          /* dans une ligne de texte, Word réduit les fractions : on leur rend la taille du texte */
  /* le contenu d'une formule en équation Word : une liste de morceaux, pour poser les indices et les racines sur ce qui précède */
  function omml(n, c) {
    const L = [];
    const voir = (e) => {
      if (e.nodeType === 3) { const t = plat(e.nodeValue).replace(/[ \u00a0]*([=×+−<>≤≥≈])[ \u00a0]*/g, "$1"); if (t) L.push({ t }); return; }          /* Word espace lui-même les signes */
      if (e.nodeType !== 1 || e.classList.contains("sr")) return;
      if (e.classList.contains("frac")) { const nu = e.querySelector(":scope > .nu"), de = e.querySelector(":scope > .de"); L.push({ m: `<m:f><m:num>${GRAND}${omml(nu, c)}</m:num><m:den>${GRAND}${omml(de, c)}</m:den></m:f>` }); return; }
      if (/^(SUB|SUP)$/.test(e.nodeName)) {
        const k = e.nodeName === "SUB" ? "sSub" : "sSup", z = k === "sSub" ? "sub" : "sup"; let base = L.pop();
        if (base && base.t != null) { const g = /^([\s\S]*?)([^\s=×·+−()\/]+|\))$/.exec(base.t); if (g) { if (g[1]) L.push({ t: g[1] }); base = { t: g[2] }; } else { L.push(base); base = { t: "" }; } }
        /* R avec un indice puis une puissance : la puissance se pose sur l'ensemble */
        L.push({ m: `<m:${k}><m:e>${!base ? mr("\u200b", c) : base.m || mr(base.t || "\u200b", c)}</m:e><m:${z}>${omml(e, c)}</m:${z}></m:${k}>` }); return;
      }
      if (barre(e)) {
        const p = L[L.length - 1], q = p && p.t != null && /√\s*$/.test(p.t);
        if (q) { p.t = p.t.replace(/√\s*$/, ""); L.push({ m: `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${omml(e, c)}</m:e></m:rad>` }); }
        else L.push({ m: `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${omml(e, c)}</m:e></m:bar>` });
        return;
      }
      if (e.nodeName === "B" || e.nodeName === "STRONG") { L.push({ m: omml(e, Object.assign({}, c, { b: true })) }); return; }
      e.childNodes.forEach(voir);
    };
    n.childNodes.forEach(voir);
    return L.map((p) => p.m != null ? p.m : mr(p.t, c)).join("");
  }
  /* le texte d'un élément : des suites de caractères Word, et des équations là où il y a une fraction ou une racine */
  function texte(n, c) {
    let s = "";
    n.childNodes.forEach((e, i) => {
      if (e.nodeType === 3) {
        let t = c.pre ? e.nodeValue : plat(e.nodeValue); const suiv = e.nextSibling;
        if (suiv && suiv.nodeType === 1 && barre(suiv) && /√\s*$/.test(t)) t = t.replace(/√\s*$/, "");          /* la racine est écrite par l'équation */
        s += run(t, c); return;
      }
      if (e.nodeType !== 1 || e.classList.contains("sr")) return;
      const T = e.nodeName, st = e.getAttribute("style") || "", k = Object.assign({}, c);
      if (T === "BR") { s += "<w:r><w:br/></w:r>"; return; }
      if (T === "SPAN" && maths(e)) {
        const p = e.previousSibling, rac = barre(e) && p && p.nodeType === 3 && /√\s*$/.test(p.nodeValue);
        const h = document.createElement("span"); if (rac) h.append("√"); if (e.classList.contains("f")) h.append(...[...e.cloneNode(true).childNodes]); else h.append(e.cloneNode(true));
        s += `<m:oMath>${omml(h, c)}</m:oMath>`; return;
      }
      if (T === "B" || T === "STRONG") k.b = true;
      else if (T === "I" || T === "EM") k.i = true;
      else if (T === "SUB") k.v = "subscript"; else if (T === "SUP") k.v = "superscript";
      else if (T === "CODE") k.mono = true;
      if (e.classList.contains("f")) k.math = !c.mono;
      if (e.classList.contains("kw")) { k.b = true; k.coul = BLEU; } if (e.classList.contains("cm")) { k.i = true; k.coul = GRIS; } if (e.classList.contains("bl")) k.b = true;
      if (/opacity|--ink-3/.test(st)) k.coul = "8A95A1";
      s += texte(e, k);
    });
    return s;
  }
  const par = (r, o) => { o = o || {}; return `<w:p><w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ""}${o.suivre ? "<w:keepNext/>" : ""}${o.bloc ? "<w:keepLines/>" : ""}${o.saut ? "<w:pageBreakBefore/>" : ""}${o.puce ? `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${o.puce}"/></w:numPr>` : ""}${o.tab ? `<w:tabs><w:tab w:val="right" w:pos="${o.tab}"/></w:tabs>` : ""}${o.esp ? `<w:spacing w:before="${o.esp[0]}" w:after="${o.esp[1]}"${o.esp[2] ? ` w:line="${o.esp[2]}" w:lineRule="auto"` : ""}/>` : ""}${o.jc ? `<w:jc w:val="${o.jc}"/>` : ""}</w:pPr>${r}</w:p>`; };
  const TAB = "<w:r><w:tab/></w:r>", LARGE = 9866;          /* largeur utile d'une page A4, marges de 1,8 cm, en vingtièmes de point */

  /* ---------- Word : paragraphes, tableaux, dessins ---------- */
  function atelier() {
    const images = [];
    const dessin = async (svg, max) => {
      const m = /max-width:\s*([\d.]+)mm/.exec(svg.getAttribute("style") || ""), mm = Math.min(m ? +m[1] : 135, max || 150), im = await enPNG(svg, mm); images.push(im); const i = images.length;
      const alt = x(svg.getAttribute("aria-label") || "Figure"), cx = Math.round(im.mm * 36000), cy = Math.round(im.hmm * 36000);
      return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${i}" name="Figure ${i}" descr="${alt}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${i}" name="image${i}.png" descr="${alt}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIm${i}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    };
    const bord = (v) => ["top", "left", "bottom", "right", "insideH", "insideV"].map((k) => `<w:${k} w:val="${v ? "single" : "nil"}"${v ? ` w:sz="4" w:space="0" w:color="${v}"` : ""}/>`).join("");
    const tableau = (t, o) => {
      o = o || {}; const T = [...t.rows], G = []; let nc = 0;
      T.forEach((r, i) => { G[i] = G[i] || []; let j = 0; [...r.cells].forEach((d) => { while (G[i][j]) j++; for (let a = 0; a < d.rowSpan; a++) for (let b = 0; b < d.colSpan; b++) { G[i + a] = G[i + a] || []; G[i + a][j + b] = { d, tete: a === 0 && b === 0, suite: a > 0 && b === 0, cache: b > 0 }; } j += d.colSpan; }); nc = Math.max(nc, G[i].length); });
      /* largeurs : celles du sujet si elles sont données, sinon d'après la longueur des textes */
      let w = Array.from({ length: nc }, (_, j) => { const h = G[0][j] && G[0][j].tete && /width:\s*([\d.]+)%/.exec(G[0][j].d.getAttribute("style") || ""); return h ? +h[1] : 0; });
      if (!w.every((v) => v)) { w = w.map((_, j) => { let m = 4; G.forEach((r) => { if (r[j] && r[j].tete && r[j].d.colSpan === 1) m = Math.max(m, Math.min(46, r[j].d.textContent.trim().length)); }); return m + 3; }); }
      const s = w.reduce((a, b) => a + b, 0), mm = /max-width:\s*([\d.]+)mm/.exec(t.getAttribute("style") || ""), tot = Math.min(LARGE, mm ? +mm[1] * 56.7 : /width:\s*100%/.test(t.getAttribute("style") || "") || s > 60 ? LARGE : Math.round(s * 125)), W = w.map((v) => Math.round(v / s * tot));
      const rangs = G.map((r, i) => { const h = /height:\s*([\d.]+)em/.exec(T[i] ? T[i].getAttribute("style") || "" : ""), tete = T[i] && T[i].parentNode.nodeName === "THEAD";
        return `<w:tr><w:trPr><w:cantSplit/>${h ? `<w:trHeight w:val="${Math.round(+h[1] * 230)}"/>` : ""}${tete ? "<w:tblHeader/>" : ""}</w:trPr>${r.map((g, j) => { if (g.cache) return ""; const d = g.d, lg = W.slice(j, j + d.colSpan).reduce((a, b) => a + b, 0), st = d.getAttribute("style") || "", th = d.nodeName === "TH";
          const jc = /text-align:\s*center/.test(st) || (/text-align:\s*center/.test(t.getAttribute("style") || "") && !/text-align:\s*left/.test(st)) ? "center" : d.classList.contains("n") ? "right" : "";
          return `<w:tc><w:tcPr><w:tcW w:w="${lg}" w:type="dxa"/>${d.colSpan > 1 ? `<w:gridSpan w:val="${d.colSpan}"/>` : ""}${d.rowSpan > 1 ? `<w:vMerge${g.suite ? "" : ' w:val="restart"'}/>` : ""}${th && !o.nu ? '<w:shd w:val="clear" w:color="auto" w:fill="EEF2F6"/>' : ""}<w:vAlign w:val="center"/></w:tcPr>${par(g.suite ? "" : texte(d, { b: th && !o.nu, sz: 20, mono: /font-family:\s*var\(--f-mono\)/.test(st) }), { esp: [30, 30], jc, suivre: i < G.length - 1 })}</w:tc>`; }).join("")}</w:tr>`; }).join("");
      return `<w:tbl><w:tblPr><w:tblW w:w="${tot}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${bord("9AA5B1")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="85" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${W.map((v) => `<w:gridCol w:w="${v}"/>`).join("")}</w:tblGrid>${rangs}</w:tbl>`;
    };
    /* un programme : un cadre gris, une ligne par ligne */
    const code = (p) => {
      const lignes = []; let h = document.createElement("span");
      const verser = (n, vers) => n.childNodes.forEach((e) => { if (e.nodeType === 3) e.nodeValue.split("\n").forEach((t, i) => { if (i) { lignes.push(h); h = document.createElement("span"); vers = h; } vers.append(t); }); else { const c = e.cloneNode(false); if (e.textContent.includes("\n")) { verser(e, vers); } else { c.innerHTML = e.innerHTML; vers.append(c); } } vers = h; });
      verser(p, h); lignes.push(h); while (lignes.length && !lignes[lignes.length - 1].textContent.trim()) lignes.pop();
      return `<w:tbl><w:tblPr><w:tblW w:w="${LARGE - 900}" w:type="dxa"/><w:jc w:val="center"/><w:tblBorders>${bord("C5CDD6")}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid><w:gridCol w:w="${LARGE - 900}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${LARGE - 900}" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="F6F8FA"/></w:tcPr>${lignes.map((l) => par(texte(l, { mono: true, pre: true, sz: 18 }), { esp: [0, 0], suivre: true })).join("")}</w:tc></w:tr></w:tbl>`;
    };
    const suite = async (n, c) => { let s = "", ligne = null; const poser = () => { if (ligne && ligne.textContent.trim()) s += par(texte(ligne, c), {}); ligne = null; };
      for (const e of [...n.childNodes]) { if (e.nodeType === 1 && /^(P|UL|OL|DIV|FIGURE|TABLE|PRE|SVG|SECTION)$/i.test(e.nodeName)) { poser(); s += await bloc(e, c); } else if (e.nodeType === 1 || (e.nodeType === 3 && e.nodeValue.trim()) || ligne) { ligne = ligne || document.createElement("span"); ligne.append(e.cloneNode(true)); } }
      poser(); return s; };
    const bloc = async (e, c) => {
      const T = e.nodeName.toUpperCase();
      if (T === "P") return par(texte(e, e.classList.contains("discret") ? Object.assign({}, c, { coul: GRIS, sz: 20 }) : c), {});
      if (T === "UL" || T === "OL") return [...e.children].map((li) => par(texte(li, c), { puce: T === "UL" ? 1 : 2, esp: [0, 40] })).join("");
      if (T === "SVG") return par(await dessin(e), { jc: "center", suivre: true, esp: [80, 40] });
      if (T === "TABLE") return tableau(e) + par("", { esp: [0, 40, 120] });
      if (T === "PRE") return code(e) + par("", { esp: [0, 40, 120] });
      if (T === "FIGURE") { let s = ""; const leg = e.querySelector(":scope > figcaption"); for (const k of [...e.children]) if (k !== leg) s += k.nodeName.toUpperCase() === "TABLE" ? tableau(k) : k.nodeName.toUpperCase() === "PRE" ? code(k) : k.querySelector(":scope > table") && k.children.length === 1 ? tableau(k.children[0]) : await bloc(k, c); return s + (leg ? par(texte(leg, { i: true, coul: GRIS, sz: 19 }), { style: "Legende" }) : par("", { esp: [0, 40, 120] })); }
      return suite(e, c);
    };
    return { images, dessin, tableau, suite };
  }

  /* ---------- Word : le document entier ---------- */
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  const TETE = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const STYLES = `${TETE}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="80" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
    <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
    <w:style w:type="paragraph" w:styleId="Titre1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="2" w:color="${BLEU}"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="${LARGE}"/></w:tabs><w:spacing w:before="260" w:after="100"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="${BLEU}"/><w:sz w:val="27"/><w:szCs w:val="27"/></w:rPr></w:style>
    <w:style w:type="paragraph" w:styleId="Titre2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:tabs><w:tab w:val="right" w:pos="${LARGE}"/></w:tabs><w:spacing w:before="160" w:after="40"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/></w:rPr></w:style>
    <w:style w:type="paragraph" w:styleId="Legende"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="40" w:after="140"/><w:jc w:val="center"/></w:pPr><w:rPr><w:i/><w:color w:val="${GRIS}"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr></w:style></w:styles>`;
  const NUM = `${TETE}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="454" w:hanging="284"/></w:pPr></w:lvl></w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="454" w:hanging="284"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`;
  const cadre = "1D2B3A";
  async function word(S, P, o, quoi) {
    const D = S.make(P).DS, A = atelier(), h = document.createElement("div"), corr = quoi === "corrige"; h.className = "pp pp-hors"; h.setAttribute("aria-hidden", "true"); document.body.append(h);          /* hors de l'écran : les dessins prennent les couleurs du papier */
    const html = async (s, c) => { h.innerHTML = reduire(s, corr ? K_CORR : K_SUJET); return A.suite(h, c || {}); };
    const t = (s, c) => { const d = document.createElement("div"); d.innerHTML = s || ""; return texte(d, c || {}); };
    const titre = (g, d, saut) => par(t(g) + (d ? TAB + run(d, { coul: GRIS, sz: 20 }) : ""), { style: "Titre1", saut });
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      /* le cartouche : logo, titre, durée, barème, numéro */
      const logoSVG = await fetch(RACINE + "assets/logo-papara.svg").then((r) => (r.ok ? r.text() : "")).catch(() => ""); h.innerHTML = logoSVG.replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g, ""); const lsvg = h.querySelector("svg");
      const logo = lsvg ? await A.dessin(lsvg, 21) : "", W = [1500, 5166, 1500, 1700];
      const tc = (w, r, k) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${(k && k.fus) || ""}<w:vAlign w:val="center"/></w:tcPr>${r}</w:tc>`, cel = (a, b) => par(run(a, { coul: GRIS, sz: 17 }), { esp: [20, 0] }) + par(run(b, { b: true }), { esp: [0, 20] });
      const g = par(run("Lycée Tuianu Le Gayic, Papara · Terminale SI", { coul: GRIS, sz: 18 }), { esp: [20, 0] }) + par(run(D.libelle || S.ds + " blanc", { b: true, sz: 34, coul: BLEU }), { esp: [0, 0] }) + par(run(D.titre, { b: true, sz: 24 }), { esp: [0, 0] }) + par(run(D.theme || "", { coul: GRIS, sz: 18 }), { esp: [0, 20] });
      let c = `<w:tbl><w:tblPr><w:tblW w:w="${LARGE}" w:type="dxa"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map((k) => `<w:${k} w:val="single" w:sz="8" w:space="0" w:color="${cadre}"/>`).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${W.map((v) => `<w:gridCol w:w="${v}"/>`).join("")}</w:tblGrid>
        <w:tr>${tc(W[0], par(logo, { jc: "center", esp: [40, 40] }), { fus: '<w:vMerge w:val="restart"/>' })}${tc(W[1], g, { fus: '<w:vMerge w:val="restart"/>' })}${tc(W[2], cel("Durée", D.duree || S.duree_min + " min"))}${tc(W[3], cel("Barème", "/20"))}</w:tr>
        <w:tr>${tc(W[0], par(""), { fus: "<w:vMerge/>" })}${tc(W[1], par(""), { fus: "<w:vMerge/>" })}${tc(W[2], cel(corr ? "Corrigé" : "Sujet", o.num ? "n° " + o.num : "—"))}${tc(W[3], corr ? cel("Pour", "le professeur") : cel("Note", " "))}</w:tr></w:tbl>`;
      const nom = par(run("Nom : ………………………………………   Prénom : …………………………………   Classe : ……………", {}), { esp: [160, 120] });
      c += corr ? par("", { esp: [0, 60] }) : nom;
      c += par(t(corr ? "Les résultats sont arrondis à 3 chiffres significatifs, mais chaque calcul continue avec la valeur gardée par la calculatrice. Un résultat très proche est juste." : D.consignes, { i: true }), {});
      if (!corr) c += titre("Présentation du système") + await html(D.presentation);
      for (const p of D.parties) {
        c += titre(p.titre, pts(somme(p.questions)));
        if (!corr && p.objectif) c += par(t(p.objectif, { i: true }), {});
        if (!corr && p.intro) c += await html(p.intro);
        for (const q of p.questions) {
          c += par(run("Question " + q.n, { b: true }) + (q.dr && !corr ? run("  sur le document réponse " + q.dr, { i: true, coul: GRIS, sz: 20 }) : "") + TAB + run(pts(q.pts), { coul: GRIS, sz: 20 }), { style: "Titre2" });
          c += await html(corr ? q.rep : q.q);
          if (corr) {
            const b = document.createElement("table"); b.setAttribute("style", "width:100%"); b.innerHTML = `<tbody>${(q.bareme || []).map(([a, n]) => `<tr><td style="width:88%">${a}</td><td style="width:12%;text-align:center">${fr(n)}</td></tr>`).join("")}</tbody>`;
            c += A.tableau(b, { nu: true }) + par(q.err ? run("Erreurs fréquentes : ", { b: true, sz: 20 }) + t(q.err, { sz: 20 }) : "", { esp: [50, 60] });
          }
        }
      }
      for (const d of D.dr || []) { if (corr && !d.corrige) continue; c += titre(`Document réponse ${d.id}${corr ? " complété" : ""}`, corr ? "" : "à rendre avec la copie", true); if (!corr) c += nom + par(run(d.titre, { i: true }), {}); c += await html(corr ? d.corrige : d.html); }
      const champ = (k) => `<w:r><w:rPr><w:color w:val="${GRIS}"/><w:sz w:val="18"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="${GRIS}"/><w:sz w:val="18"/></w:rPr><w:instrText xml:space="preserve"> ${k} </w:instrText></w:r><w:r><w:rPr><w:color w:val="${GRIS}"/><w:sz w:val="18"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>`, pg = { coul: GRIS, sz: 18 };
      const F = [["[Content_Types].xml", `${TETE}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
        ["_rels/.rels", `${TETE}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
        ["docProps/core.xml", `${TETE}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${x(`${D.libelle} : ${D.titre}. ${nomDoc(o, quoi)}`)}</dc:title><dc:creator>SI Papara</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`],
        ["word/document.xml", `${TETE}<w:document ${NS}><w:body>${c}<w:sectPr><w:footerReference w:type="default" r:id="rIdPied"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="964" w:right="1020" w:bottom="964" w:left="1020" w:header="500" w:footer="480" w:gutter="0"/></w:sectPr></w:body></w:document>`],
        ["word/styles.xml", STYLES], ["word/numbering.xml", NUM], ["word/settings.xml", `${TETE}<w:settings ${NS}><w:defaultTabStop w:val="708"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><m:mathPr><m:mathFont m:val="Cambria Math"/></m:mathPr></w:settings>`],
        ["word/footer1.xml", `${TETE}<w:ftr ${NS}>${par(run(`${D.libelle || S.ds + " blanc"} · ${nomDoc(o, quoi).toLowerCase()}`, pg) + TAB + run("page ", pg) + champ("PAGE") + run(" / ", pg) + champ("NUMPAGES"), { tab: LARGE, esp: [0, 0] })}</w:ftr>`],
        ["word/_rels/document.xml.rels", `${TETE}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdNum" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/><Relationship Id="rIdReg" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdPied" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>${A.images.map((_, i) => `<Relationship Id="rIm${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image${i + 1}.png"/>`).join("")}</Relationships>`],
        ...A.images.map((im, i) => [`word/media/image${i + 1}.png`, im.octets])];
      return zip(F);
    } finally { h.remove(); }
  }

  /* ---------- l'archive .docx (un ZIP sans compression) ---------- */
  let CRC = null;
  function crc(u) { if (!CRC) CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }); let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(F) {
    const E = new TextEncoder(), D = new Date(), h = (D.getHours() << 11) | (D.getMinutes() << 5) | (D.getSeconds() >> 1), j = ((D.getFullYear() - 1980) << 9) | ((D.getMonth() + 1) << 5) | D.getDate(), L = [], C = []; let pos = 0;
    const tete = (sig, n, u, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const u16 = (v) => { b.setUint16(p, v, true); p += 2; }, u32 = (v) => { b.setUint32(p, v >>> 0, true); p += 4; };
      u32(sig); if (extra) u16(20); u16(20); u16(0x0800); u16(0); u16(h); u16(j); u32(u.crc); u32(u.length); u32(u.length); u16(n.length); u16(0); if (extra) { u16(0); u16(0); u16(0); u32(0); u32(extra.pos); } return new Uint8Array(b.buffer); };
    F.forEach(([nom, cont]) => { const n = E.encode(nom), u = typeof cont === "string" ? E.encode(cont) : cont; const i = { crc: crc(u), length: u.length }; const t = tete(0x04034b50, n, i); C.push(tete(0x02014b50, n, i, { pos }), n); L.push(t, n, u); pos += t.length + n.length + u.length; });
    const tc = C.reduce((a, b) => a + b.length, 0), f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, F.length, true); f.setUint16(10, F.length, true); f.setUint32(12, tc, true); f.setUint32(16, pos, true);
    return new Blob([...L, ...C, new Uint8Array(f.buffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  return { sujet, corrige, word, nomDoc };
})();
