/* =====================================================================
   SI Papara — outils communs des DS blancs rangés dans ce dossier (ds01.js, ds06.js, ds07.js…).
   La page ../ds-blanc.html pose window.DSB_OUTILS (textes, fractions, traits, figures, écriture des nombres) ; ce fichier y ajoute les
   figures qui reviennent d'un sujet à l'autre : diagramme des exigences, tableau des caractéristiques, bloc SysML, axes d'un graphe.
   Écrire un DS blanc : le plus court est de copier ds06.js. Un sujet = REF (valeurs du premier essai), calc, valide, tirage, make, puis
   window.DSB_SUJETS.push({…}). Contrôle : python3 outils/essais/ds-blanc.py ds06 300 (300 jeux de valeurs).
   ===================================================================== */
(function () {
  "use strict";
  const O = window.DSB_OUTILS; if (!O) return;
  const { esc, L, T, multi, wrapTxt, svg } = O;

  const lie = (t) => t.replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0");          // « 1 800 N » ne se coupe pas en fin de ligne

  /* diagramme des exigences (SysML) : mere = { nom: ["Ligne 1", "Ligne 2"], id: "1", txt }, liste = [[nom, id, txt]…] ; liens facultatifs : [[id, "«satisfy»", "Batterie"]…] */
  O.exigences = function (mere, liste, label) {
    const box = (x, y, w, nom, id, txt, wrap) => {
      const noms = Array.isArray(nom) ? nom : [nom], dy = 13 * (noms.length - 1);
      const lignes = wrapTxt(`Text = "${lie(txt)}"`, wrap).map((l) => l.replace(/\u00a0/g, " ")), h = 50 + dy + 11.5 * lignes.length;
      const s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="v-box"/>` + T(x + w / 2, y + 11, "«requirement»", "v-ster", "middle")
        + multi(x + w / 2, y + 24, noms.map(String), "v-smb", "middle", 13) + L(x, y + 29 + dy, x + w, y + 29 + dy, "v-thin")
        + T(x + 6, y + 41 + dy, `Id = "${id}"`, "v-sm") + multi(x + 6, y + 53 + dy, lignes, "v-sm", "start", 11.5);
      return { s, h };
    };
    let s = "", y = 4; const mid = [];
    liste.forEach((r) => { const b = box(160, y, 236, r[0], r[1], r[2], 43); s += b.s; mid.push(y + 18); y += b.h + 8; });
    const H = y - 4, h0 = box(4, 0, 128, mere.nom, mere.id || "1", mere.txt, 21).h, py = Math.max(0, Math.round(H / 2 - h0 / 2));
    s += box(4, py, 128, mere.nom, mere.id || "1", mere.txt, 21).s;
    const oy = py + 18, ox = 141;
    s += L(132, oy, ox - 6, oy, "v-thin") + `<circle cx="${ox}" cy="${oy}" r="6" class="v-box"/>` + L(ox - 6, oy, ox + 6, oy, "v-thin") + L(ox, oy - 6, ox, oy + 6, "v-thin");
    s += L(ox + 6, oy, 151, oy, "v-thin") + L(151, Math.min(mid[0], oy), 151, Math.max(mid[mid.length - 1], oy), "v-thin");
    mid.forEach((m) => { s += L(151, m, 160, m, "v-thin"); });
    return svg(`0 0 400 ${H + 2}`, s, label);
  };

  /* tableau des caractéristiques : groupes = [[élément, [[caractéristique, valeur]…]]…] */
  O.caracteristiques = function (groupes, legende) {
    const rows = groupes.map(([nom, l]) => l.map((x, i) => `<tr>${i ? "" : `<th scope="row" rowspan="${l.length}" style="text-align:left;vertical-align:middle">${nom}</th>`}<td>${x[0]}</td><td style="text-align:center">${x[1].replace(/ (?=[^ ]+$)/, "&nbsp;")}</td></tr>`).join("")).join("");
    return `<figure><div class="table-defil"><table class="t" style="width:100%;font-size:9pt"><thead><tr><th style="width:28%">Élément</th><th>Caractéristique</th><th style="width:27%">Valeur</th></tr></thead><tbody>${rows}</tbody></table></div><figcaption>${legende}</figcaption></figure>`;
  };

  /* bloc d'un diagramme de blocs internes : nom en gras, une ou deux lignes dessous */
  O.bloc = (x, y, nom, lignes, w = 88, h = 48) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="v-box"/>` + T(x + w / 2, y + 15, esc(nom) + " :", "v-smb", "middle") + multi(x + w / 2, y + 28, lignes, "v-sm", "middle", 11.5);

  /* cadre d'un graphe : o = { x0, y0, w, h, xmax, ymax, pasx, pasy, petitx, petity, nomx, nomy, fx, fy } ; rend { s, X, Y } (traits et repères déjà dessinés) */
  O.axes = function (o) {
    const X = (x) => o.x0 + (x / o.xmax) * o.w, Y = (y) => o.y0 - (y / o.ymax) * o.h, fx = o.fx || String, fy = o.fy || String; let s = "";
    for (let y = o.petity || o.pasy; y <= o.ymax + 1e-9; y += o.petity || o.pasy) s += L(o.x0, Y(y), X(o.xmax), Y(y), "v-grid");
    for (let x = o.petitx || o.pasx; x <= o.xmax + 1e-9; x += o.petitx || o.pasx) s += L(X(x), o.y0, X(x), Y(o.ymax), "v-grid");
    s += L(o.x0, o.y0, X(o.xmax) + 14, o.y0, "v-ink", "k") + L(o.x0, o.y0, o.x0, Y(o.ymax) - 14, "v-ink", "k");
    for (let y = 0; y <= o.ymax + 1e-9; y += o.pasy) s += L(o.x0 - 4, Y(y), o.x0, Y(y), "v-ink") + T(o.x0 - 7, Y(y) + 4, fy(+y.toFixed(6)), "v-sm", "end");
    for (let x = 0; x <= o.xmax + 1e-9; x += o.pasx) s += L(X(x), o.y0, X(x), o.y0 + 4, "v-ink") + (x || !o.sansZero ? T(X(x), o.y0 + 15, fx(+x.toFixed(6)), "v-sm", "middle") : "");
    s += T(o.x0 + 6, Y(o.ymax) - 16, o.nomy, "v-cap") + T(X(o.xmax) + 14, o.y0 + 30, o.nomx, "v-cap", "end");
    return { s, X, Y };
  };

  /* moyenne : la lettre sous une barre (le caractère combiné se place mal selon la police) */
  O.moy = (x) => `<span style="display:inline-block;border-top:1.4px solid currentColor;line-height:1.05;padding-top:1px">${x}</span>`;

  /* diagramme des exigences avec ses relations : mere en haut, liste = [[nom, id, txt, sorte, bloc]…] ; sorte = "satisfy" | "verify", bloc = ["Ligne 1", "Ligne 2"] */
  O.exigencesLiees = function (mere, liste, label) {
    const boite = (x, y, w, nom, id, txt, wrap) => {
      const l = wrapTxt(`Text = "${lie(txt)}"`, wrap).map((z) => z.replace(/\u00a0/g, " ")), h = 50 + 11.5 * l.length;
      return { h, s: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="v-box"/>` + T(x + w / 2, y + 11, "«requirement»", "v-ster", "middle") + T(x + w / 2, y + 24, nom, "v-smb", "middle") + L(x, y + 29, x + w, y + 29, "v-thin") + T(x + 6, y + 41, `Id = "${id}"`, "v-sm") + multi(x + 6, y + 53, l, "v-sm", "start", 11.5) };
    };
    const m = boite(4, 4, 250, mere.nom, mere.id || "1", mere.txt, 46); let s = m.s, y = 4 + m.h + 26, dernier = y;
    s += `<circle cx="14" cy="${4 + m.h + 7}" r="6" class="v-box"/>` + L(8, 4 + m.h + 7, 20, 4 + m.h + 7, "v-thin") + L(14, 4 + m.h + 1, 14, 4 + m.h + 13, "v-thin");
    liste.forEach(([nom, id, txt, sorte, bloc]) => {
      const b = boite(30, y, 224, nom, id, txt, 41), my = y + b.h / 2; s += b.s + L(14, my, 30, my, "v-thin"); dernier = my;
      if (sorte) s += `<rect x="312" y="${my - 17}" width="86" height="34" class="v-body"/>` + multi(355, my - (bloc.length - 1) * 6 + 4, bloc, "v-smb", "middle", 12) + `<path d="M312 ${my}H257" class="v-thin" style="stroke-dasharray:5 3" marker-end="url(#m-k)"/>` + T(284, my - 6, `«${sorte}»`, "v-ster", "middle");
      y += b.h + 8;
    });
    s += L(14, 4 + m.h + 13, 14, dernier, "v-thin");
    return svg(`0 0 402 ${y - 4}`, s, label);
  };

  /* champs d'une question */
  O.nb = (id, lab, unite, val, extra) => Object.assign({ id, type: "nombre", lab, unite, val }, extra || {});
  O.ch = (id, lab, o) => ({ id, type: "choix", lab, options: o.options, bonne: o.bonne });
  O.unite = (x, u) => `${O.n(x)}&nbsp;${u}`;
  /* barème : « Q_1 » écrit avec un indice */
  O.finir = (Q) => { Q.forEach((q) => { q.ind.forEach((i) => { if (!i.h) i.h = esc(i.t).replace(/([A-Za-zΔΩΦαβδεηθλτφω])_([0-9A-Za-zéθ]+)/g, "$1<sub>$2</sub>"); }); q.bareme = q.ind.map((i) => [i.h, i.p]); }); return Q; };
  const loin = (x, ref, e) => Math.abs(x - ref) / Math.abs(ref) >= e;
  O.loin = loin;
})();
