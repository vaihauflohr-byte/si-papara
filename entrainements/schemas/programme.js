/* =====================================================================
   Atelier schémas — l'ÉDITEUR DE PROGRAMME de l'automate et la VUE EN DIRECT
   - Ladder : une grille par réseau (5 cases de contacts, 1 case de sortie), des liaisons verticales ;
     toucher une case pour y mettre un contact, un fil ou une sortie ;
   - GRAFCET : des étapes (actions) et des transitions (réceptivités), dessinés automatiquement ;
   - logigramme (FBD) : des blocs ET, OU, NON… en arbre, de gauche à droite ; texte structuré (ST) : une zone de texte ;
   - mnémoniques : un nom pour chaque adresse, proposé d'après le câblage du schéma ;
   - vue en direct (simulation) : réseaux sous tension en vert, étapes actives marquées d'un jeton.
   S'appuie sur SchemasModele (netlist) et SchemasAutomate (programme, compilation).
   ===================================================================== */
(function () {
  "use strict";
  const M = window.SchemasModele, SA = window.SchemasAutomate;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nf = (x, d) => Number(x).toLocaleString("fr-FR", { maximumFractionDigits: d == null ? 1 : d });
  const court = (s, n) => { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
  const COLS = SA.COLS;

  /* ---------- géométrie du Ladder (unités du dessin) ---------- */
  const W = 64, H = 60, RL = 10, XS = RL + COLS * W, WS = 112, XR = XS + WS, LARG = XR + 10;
  const yc = (l) => 4 + l * H + 41;
  const xb = (b) => RL + b * W;
  const touche = (R, l, b) => (l > 0 && (R.v[l - 1] || []).indexOf(b) >= 0) || ((R.v[l] || []).indexOf(b) >= 0);
  function depuisDe(R) {   // une ligne qui a une sortie est reliée à sa sortie après son dernier élément
    return R.l.map((li, l) => {
      if (!li.s) return COLS;
      let d = 0;
      li.c.forEach((cs, c) => { if (cs) d = Math.max(d, c + 1); });
      for (let b = 1; b <= COLS; b++) if (touche(R, l, b)) d = Math.max(d, b);
      return d;
    });
  }
  function libelle(P, inv, v) {
    if (!v) return { nom: "", adr: "?", ok: false };
    const a = SA.resoudre(v, inv);
    if (!a) return { nom: court(v, 10), adr: "?", ok: false };
    return { nom: P.noms[a] || "", adr: a, ok: true };
  }
  function etiquette(x, y0, e, err) {
    const cls = err || !e.ok ? " err" : "";
    if (!e.nom) return `<text class="ld-adr gros${cls}" x="${x}" y="${y0 + 16}">${esc(e.adr)}</text>`;
    return `<text class="ld-nom${cls}" x="${x}" y="${y0 + 9.5}">${esc(court(e.nom, 10))}</text><text class="ld-adr${cls}" x="${x}" y="${y0 + 21}">${esc(e.adr)}</text>`;
  }
  const TXT_SORTIE = (s) => (s.t === "ana" ? "→ " + nf(s.x) + " V" : s.t === "ctu" ? "CTU  " + s.p : s.t.toUpperCase() + "  " + nf(s.p) + " s");
  /* un réseau : F = son flux en simulation (puissance à chaque limite, état des contacts), o.edit pour l'éditeur */
  function svgReseau(P, R, ri, F, o) {
    o = o || {};
    const L = R.l.length, hT = L * H + 8, dep = depuisDe(R), inv = SA.tableInverse(P.noms), api = o.api;
    const B = F ? F.B : null, OK = F ? F.ok : null, on = (v) => (v ? " on" : "");
    const err = (l, c) => !!(o.errs && o.errs.has(ri + ":" + l + ":" + c));
    let h = `<svg class="ld${F ? " live" : ""}" viewBox="0 0 ${LARG} ${hT}" preserveAspectRatio="xMinYMin meet" role="img" aria-label="Réseau ${ri + 1}">`;
    h += `<line class="ld-rail" x1="${RL}" y1="2" x2="${RL}" y2="${hT - 2}"/><line class="ld-rail" x1="${XR}" y1="2" x2="${XR}" y2="${hT - 2}"/>`;
    for (let l = 0; l < L; l++) {
      const y = yc(l), y0 = 4 + l * H;
      for (let c = 0; c < COLS; c++) {
        const x = xb(c), cs0 = R.l[l].c[c], cs = cs0 || (c >= dep[l] ? { t: "f" } : null);
        const pin = B ? B[c][l] : false, ok = OK ? OK[c][l] : null, pout = pin && !!ok;
        if (!cs) { if (o.edit) h += `<line class="ld-vide" x1="${x + 8}" y1="${y}" x2="${x + W - 8}" y2="${y}"/>`; continue; }
        if (cs.t === "f") { h += `<line class="ld-fil${on(pin)}" x1="${x}" y1="${y}" x2="${x + W}" y2="${y}"/>`; continue; }
        const m = x + W / 2;
        h += `<line class="ld-fil${on(pin)}" x1="${x}" y1="${y}" x2="${m - 9}" y2="${y}"/><line class="ld-fil${on(pout)}" x1="${m + 9}" y1="${y}" x2="${x + W}" y2="${y}"/>`;
        if (F && ok) h += `<rect class="ld-ferme" x="${m - 9}" y="${y - 11}" width="18" height="22"/>`;
        h += `<line class="ld-c" x1="${m - 9}" y1="${y - 12}" x2="${m - 9}" y2="${y + 12}"/><line class="ld-c" x1="${m + 9}" y1="${y - 12}" x2="${m + 9}" y2="${y + 12}"/>`;
        if (cs.t === "nf") h += `<line class="ld-c" x1="${m - 9}" y1="${y + 12}" x2="${m + 9}" y2="${y - 12}"/>`;
        if (cs.t === "p" || cs.t === "n") h += `<text class="ld-pn" x="${m}" y="${y + 0.5}">${cs.t.toUpperCase()}</text>`;
        h += etiquette(m, y0, libelle(P, inv, cs.v), err(l, c));
      }
      const s = R.l[l].s, xc = XS + WS / 2;
      if (s) {
        const pw = F ? !!F.s[l] : false, bloc = !/^(bob|s|r)$/.test(s.t), dx = bloc ? 40 : 12;
        h += `<line class="ld-fil${on(pw)}" x1="${XS}" y1="${y}" x2="${xc - dx}" y2="${y}"/><line class="ld-fil${on(pw)}" x1="${xc + dx}" y1="${y}" x2="${XR}" y2="${y}"/>`;
        if (!bloc) {
          h += `<path class="ld-c${on(pw)}" d="M${xc - 5} ${y - 12}A14 14 0 0 0 ${xc - 5} ${y + 12}M${xc + 5} ${y - 12}A14 14 0 0 1 ${xc + 5} ${y + 12}"/>`;
          if (s.t !== "bob") h += `<text class="ld-pn" x="${xc}" y="${y + 0.5}">${s.t.toUpperCase()}</text>`;
        } else {
          h += `<rect class="ld-bloc${on(pw)}" x="${xc - 40}" y="${y - 13}" width="80" height="26" rx="3"/>`;
          const n = SA.numAdr(SA.resoudre(s.v, inv) || "");
          if (api && (s.t === "ton" || s.t === "tof") && api.TM[n] && api.TM[n].p > 0 && api.TM[n].et > 0) h += `<rect class="ld-prog" x="${xc - 38}" y="${y + 8}" width="${Math.round(76 * Math.min(1, api.TM[n].et / api.TM[n].p))}" height="3"/>`;
          const t2 = api && s.t === "ctu" && api.C[n] ? `CTU  ${api.C[n].v}/${s.p}` : TXT_SORTIE(s);
          h += `<text class="ld-bt" x="${xc}" y="${y + 0.5}">${esc(t2)}</text>`;
        }
        h += etiquette(xc, y0, s.t === "ana" ? { nom: P.noms["%QW0"] || "AQ0", adr: "%QW0", ok: true } : libelle(P, inv, s.v), err(l, COLS));
      } else if (o.edit) h += `<line class="ld-vide" x1="${XS + 8}" y1="${y}" x2="${XR - 8}" y2="${y}"/>`;
    }
    for (let l = 0; l + 1 < L; l++) for (const b of R.v[l] || []) h += `<line class="ld-fil v${on(B && B[b][l])}" x1="${xb(b)}" y1="${yc(l)}" x2="${xb(b)}" y2="${yc(l + 1)}"/>`;
    if (o.edit) {
      for (let l = 0; l < L; l++) for (let c = 0; c <= COLS; c++) {
        const x = c < COLS ? xb(c) : XS, w = c < COLS ? W : WS, choisi = o.sel && o.sel.l === l && o.sel.c === c;
        h += `<rect class="ld-hit${choisi ? " sel" : ""}" data-cell="${l},${c}" x="${x + 2}" y="${4 + l * H + 2}" width="${w - 4}" height="${H - 4}" rx="5"/>`;
      }
      for (let l = 0; l + 1 < L; l++) for (let b = 1; b <= COLS; b++) {
        const a = (R.v[l] || []).indexOf(b) >= 0;
        h += `<g class="ld-lien${a ? " on" : ""}" data-lien="${l},${b}"><circle cx="${xb(b)}" cy="${(yc(l) + yc(l + 1)) / 2}" r="8"/><text x="${xb(b)}" y="${(yc(l) + yc(l + 1)) / 2 + 0.5}">${a ? "−" : "+"}</text><title>${a ? "Enlever" : "Ajouter"} une liaison verticale</title></g>`;
      }
    }
    return h + "</svg>";
  }

  /* ---------- le dessin du GRAFCET (renvois pour les cas compliqués) ---------- */
  function texteAction(P, inv, ac) {
    const nm = (v) => { const a = SA.resoudre(v, inv); return a ? (P.noms[a] || a) : (v || "?"); };
    switch (ac.t) {
      case "s": return "↑ " + nm(ac.v) + " := 1";
      case "r": return "↑ " + nm(ac.v) + " := 0";
      case "inc": return "↑ " + nm(ac.v) + " := " + nm(ac.v) + " + 1";
      case "ana": return (P.noms["%QW0"] || "AQ0") + " = " + nf(ac.x) + " V" + (ac.si ? " si " + ac.si : "");
      default: return nm(ac.v) + (ac.si ? " si " + ac.si : "");
    }
  }
  /* une réceptivité écrite comme dans les livres : a · b, a + b, barre au-dessus pour NON.
     Une longue réceptivité passe à la ligne après un « + » ou un « · » (30 caractères par ligne). */
  function recept2(txt) {
    const brut = String(txt || "").trim(), une = (svg, n) => ({ lignes: [svg], n, t: brut });
    if (!brut) return une("?", 1);
    const coupe = () => { const c = court(brut, 28); return une(esc(c), c.length); };
    let T; try { T = SA.lexer(brut); } catch (e) { return coupe(); }
    if (T.length === 1 && T[0].k === "nb") return une("= " + esc(String(T[0].v)), 2 + String(T[0].v).length);
    const L = [{ svg: "", n: 0 }]; let mot = { svg: "", n: 0 };
    const met = (svg, n) => { mot.svg += svg; mot.n += n; };
    const pose = () => { let l = L[L.length - 1]; if (l.n && l.n + mot.n > 30) L.push(l = { svg: "", n: 0 }); l.svg += mot.svg; l.n += mot.n; mot = { svg: "", n: 0 }; };
    for (let i = 0; i < T.length; i++) {
      const t = T[i];
      if (t.k === "non") { const s = T[i + 1]; if (s && s.k === "mot" && !s.barre) { met(`<tspan class="barre">${esc(s.w)}</tspan>`, s.w.length); i++; continue; } met("/", 1); continue; }
      if (t.k === "mot") { met(t.barre ? `<tspan class="barre">${esc(t.w)}</tspan>` : esc(t.w), t.w.length); continue; }
      const x = t.k === "et" ? " · " : t.k === "ou" ? " + " : t.k === "fm" ? "↑" : t.k === "fd" ? "↓" : t.k === "tempo" ? `t/X${t.n}/${nf(t.d / 1000, 2)}s` : t.k === "nb" ? nf(t.v, 3) : t.k === "cmp" ? " " + ({ "<=": "≤", ">=": "≥", "<>": "≠" }[t.op] || t.op) + " " : t.k;
      met(esc(x), x.length);
      if (t.k === "et" || t.k === "ou") pose();
    }
    pose();
    return L.length > 3 ? coupe() : { lignes: L.map((l) => l.svg), n: Math.max(...L.map((l) => l.n)), t: brut };
  }

  /* ---------- GRAFCET rangé selon ses structures ----------
     On suit le graphe depuis l'étape initiale et on reconnaît : la séquence, la divergence et la convergence en ET
     (double trait), le choix en OU (trait simple) avec sa convergence, la reprise de séquence (trait qui remonte,
     avec une flèche) et les renvois (« vers X… » / « de (…) ») quand un trait croiserait le dessin.
     Une transition qu'on ne sait pas relier (pas encore d'étape d'arrivée, une structure qui en croise une autre)
     est « coupée » : elle devient un renvoi et on recommence. Tout GRAFCET a donc un dessin, même à moitié écrit.
     Les étapes sont repérées par leur place dans la liste (deux étapes peuvent porter le même numéro, par erreur). */
  function grafcetRange(P) {
    const E = P.grafcet.etapes, num = new Map();
    E.forEach((e, i) => { if (!num.has(e.n)) num.set(e.n, i); });
    const places = (L) => [...new Set(L.filter((n) => num.has(n)).map((n) => num.get(n)))];
    const T = P.grafcet.transitions.map((t) => ({ de: places(t.de), vers: places(t.vers), entier: t.vers.length > 0 && t.vers.every((n) => num.has(n)) }));
    const sorties = E.map(() => []), orphelines = [], coupees = new Set();
    T.forEach((t, k) => {
      if (!t.de.length) { orphelines.push(k); return; }
      t.de.forEach((i) => sorties[i].push(k));
      if (!t.entier) coupees.add(k);
    });
    // une étape de départ : l'étape initiale, ou une étape où l'on n'arrive que de sa propre suite (tant que tout n'est pas relié)
    const apres = E.map((e, i) => { const vu = new Set(), file = [i]; while (file.length) for (const k of sorties[file.pop()]) for (const x of T[k].vers) if (!vu.has(x)) { vu.add(x); file.push(x); } return vu; });
    const depart = E.map((e, i) => !!e.init || apres.every((A, j) => !A.has(i) || apres[i].has(j)));
    function ranger() {
      const placees = new Set(), chaineDe = new Map(); let chaine = 0;
      const coupe = (k) => { throw { coupe: k }; };
      const simple = (k) => T[k].vers.length === 1;
      const finie = (k) => coupees.has(k) || (simple(k) && placees.has(T[k].vers[0]));   // rien ne se dessine sous elle
      const boucle = (k, ch) => ({ k: "boucle", t: k, retour: !coupees.has(k) && chaineDe.get(T[k].vers[0]) === ch });
      const note = (k) => ({ k: "note", t: k });   // « vers (18) » : cette transition est dessinée sous une autre étape
      const atteignables = (dep) => {
        const vu = new Set(), L = [], file = dep.slice();
        while (file.length) { const n = file.shift(); if (vu.has(n) || placees.has(n)) continue; vu.add(n); L.push(n); for (const k of sorties[n]) if (!coupees.has(k) && T[k].de.every((d) => vu.has(d))) file.push(...T[k].vers); }
        return L;
      };
      // une étape et ce qui la suit ; ctx : { joins : étapes où s'arrêter (convergence d'un OU), dansET, ch : la chaîne (l'axe vertical) } ; par : la transition par où on arrive
      function seq(i, ctx, par) {
        if (ctx.joins.has(i)) return { items: [], fin: { k: "join", n: i, par } };
        if (placees.has(i)) coupe(par);
        placees.add(i); chaineDe.set(i, ctx.ch);
        const ici = (k) => !coupees.has(k) || T[k].de[0] === i, etape = { k: "etape", n: i };
        const S = sorties[i].filter(ici), N = sorties[i].filter((k) => !ici(k)), conv = S.filter((k) => !coupees.has(k) && T[k].de.length > 1);
        if (conv.length > 1 || (conv.length && !ctx.dansET)) coupe(conv[conv.length - 1]);
        if (!conv.length) { const r = chemin(S, N, ctx); return { items: [etape].concat(r.items), fin: r.fin }; }
        // convergence en ET : la branche s'arrête là ; si l'étape a aussi d'autres suites, le trait de la convergence passe à leur droite
        const kc = conv[0], autres = S.filter((k) => k !== kc), fin = { k: "et", t: kc };
        if (!autres.length && !N.length) return { items: [etape], fin };
        const r = chemin(autres, N, { joins: ctx.joins, dansET: false, ch: ctx.ch });
        if (r.fin.k === "join") coupe(r.fin.par);
        return { items: [etape, { k: "derive", items: r.items }], fin };
      }
      function chemin(S, N, ctx) {   // ce qui part sous une étape, jusqu'au bout de la branche
        if (!S.length && !N.length) return { items: [], fin: { k: "fin" } };
        const b = S.length + N.length > 1 ? blocOU(S, N, ctx) : N.length ? { items: [note(N[0])] } : finie(S[0]) ? { items: [boucle(S[0], ctx.ch)] }
          : simple(S[0]) ? { items: [{ k: "trans", t: S[0] }], suite: T[S[0]].vers[0], par: S[0] } : blocET(S[0], ctx);
        if (b.suite === undefined) return { items: b.items, fin: { k: "fin" } };
        const r = seq(b.suite, ctx, b.par);
        return { items: b.items.concat(r.items), fin: r.fin };
      }
      function blocET(k, ctx) {
        const br = T[k].vers.map((x, j) => { if (placees.has(x)) coupe(k); const ch = j ? ++chaine : ctx.ch; return Object.assign(seq(x, { joins: new Set(), dansET: true, ch }, k), { ch }); });
        const item = { k: "et", t1: k, br: br.map((b) => b.items), chs: br.map((b) => b.ch), t2: null, boucle: null }, fins = br.filter((b) => b.fin.k === "et");
        if (!fins.length) return { items: [item] };   // branches pas encore refermées
        const kc = fins[0].fin.t;
        if (fins.length < br.length || T[kc].de.length !== br.length || fins.some((b) => b.fin.t !== kc) || !simple(kc)) coupe(kc);
        item.t2 = kc;
        if (placees.has(T[kc].vers[0])) { item.boucle = boucle(kc, ctx.ch); return { items: [item] }; }
        return { items: [item], suite: T[kc].vers[0], par: kc };
      }
      function blocOU(S, N, ctx) {
        const dessous = S.filter((k) => !finie(k)), retours = S.filter(finie);
        if (dessous.length === 1 && simple(dessous[0])) return { items: [{ k: "choix", t: dessous[0], boucles: retours.map((k) => boucle(k, ctx.ch)).concat(N.map(note)) }], suite: T[dessous[0]].vers[0], par: dessous[0] };
        const R = dessous.map((k) => atteignables(T[k].vers)), join = dessous.length > 1 ? R[0].find((x) => R.every((r) => r.includes(x))) : undefined;
        const joins = new Set(ctx.joins); if (join !== undefined) joins.add(join);
        const br = [], neuve = () => (br.length ? ++chaine : ctx.ch);
        for (const k of dessous) { const ch = neuve(); br.push(Object.assign(chemin([k], [], { joins, dansET: ctx.dansET, ch }), { ch })); }
        for (const b of br) { if (b.fin.k === "et") coupe(b.fin.t); if (b.fin.k === "join" && b.fin.n !== join) coupe(b.fin.par); }
        for (const k of retours) { const ch = neuve(); br.push({ items: [boucle(k, ch)], fin: { k: "fin" }, ch }); }
        for (const k of N) br.push({ items: [note(k)], fin: { k: "fin" }, ch: neuve() });
        const item = { k: "ou", br, join: join !== undefined };
        if (join === undefined) return { items: [item] };
        if (!br.some((b) => b.fin.k === "join")) coupe(dessous[0]);
        return { items: [item], suite: join, par: dessous[0] };
      }
      const morceaux = [], tous = E.map((e, i) => i), premiere = E.findIndex((e) => e.init);
      for (const i of (premiere < 0 ? [] : [premiere]).concat(tous.filter((i) => depart[i]), tous)) if (!placees.has(i)) { const ch = ++chaine; morceaux.push({ ch, items: seq(i, { joins: new Set(), dansET: false, ch }).items }); }
      return morceaux;
    }
    for (;;) {
      try { return { T, orphelines, coupees, morceaux: ranger() }; }
      catch (x) {
        if (!x || x.coupe === undefined || coupees.size >= T.length) throw x;
        if (coupees.has(x.coupe)) T.forEach((t, k) => coupees.add(k)); else coupees.add(x.coupe);
      }
    }
  }
  // la largeur d'un texte du dessin (police du site, 11 px), sans demander au navigateur
  const LARG_C = (c) => (/[A-ZÀ-Ý%≥≤]/.test(c) ? 7.5 : /[mwœ@]/.test(c) ? 9.4 : /[ iljtf.,:;'’·()/|!]/.test(c) ? 3.7 : 6.5);
  const larg11 = (t) => [...String(t)].reduce((a, c) => a + LARG_C(c), 0);
  function svgGrafcet(P, api) {
    const G = P.grafcet, E = G.etapes, inv = SA.tableInverse(P.noms), { T, orphelines, coupees, morceaux } = grafcetRange(P);
    const actifs = new Set(api ? api.X : []), valides = api ? api.franchissables || [] : [];
    const errT = new Set(SA.analyser(P).erreurs.filter((e) => e.ou && e.ou.t != null).map((e) => e.ou.t));
    const S = 34, LT = 42, ECART = 20;
    const R = G.transitions.map((t) => recept2(t.r));
    const lR = (k) => 25 + 6.9 * R[k].n;
    const hE = (i) => Math.max(S, E[i].actions.length * 15 + 7);
    const versTxt = (k) => "vers " + (G.transitions[k].vers.map((n) => "X" + n).join(", ") || "?");
    const lV = (b) => (b.k === "note" ? 34 : 6.2 * versTxt(b.t).length) / 2 + 3;   // la moitié de la largeur du renvoi écrit sous la flèche
    const deTxt = (L) => `de (${L.map((k) => k + 1).join("), (")})`;
    // une action ; sa condition « si… » s'écrit comme une réceptivité (barre au-dessus pour NON)
    const actionSvg = (ac) => {
      const t = texteAction(P, inv, ac), si = String(ac.si || "").trim();
      if (!si || (ac.t !== "n" && ac.t !== "ana")) { const c = court(t, 34); return { svg: esc(c), l: larg11(c) }; }
      const base = court(t.slice(0, Math.max(0, t.length - (" si " + ac.si).length)), 16), r = recept2(si);
      if (r.lignes.length > 1) { const c = court(si, 34); return { svg: esc(base + " si " + c), l: larg11(base + " si " + c) }; }
      return { svg: esc(base) + " si " + r.lignes[0], l: larg11(base + " si " + si) };
    };
    const A = E.map((e) => e.actions.map(actionSvg));
    const lA = (i) => Math.round(Math.max(64, 18 + Math.max(0, ...A[i].map((t) => t.l))));
    const comTxt = (e) => court(e.com, 32);

    // forces : les reprises devenues des renvois parce que leur trait en croisait un autre ; arr : étape → les renvois qui y arrivent
    function dessiner(forces, arr) {
      const enRenvoi = (b) => b.k === "note" || !b.retour || forces.has(b.t);
      const synchro = (b) => b.k === "boucle" && coupees.has(b.t) && T[b.t].de.length > 1;   // une convergence en ET coupée : « avec X4, X8 »
      const yBar = (b) => (synchro(b) ? 46 : 33), yVers = (b) => (b.k === "note" ? 0 : yBar(b) + (T[b.t].vers.length > 1 ? 10 : 0));
      const hPied = (b) => yVers(b) + 39;
      const wrE = (i) => { const e = E[i], a = arr.get(i); return Math.max(e.actions.length ? S / 2 + 20 + lA(i) : e.com ? S / 2 + 12 + larg11(comTxt(e)) : S / 2, a ? 9 + 6.2 * deTxt(a).length : 0); };
      // 1. les tailles : à gauche de l'axe (wl), à droite (wr), hauteur (h) ; nb : traits de reprise qui passent à gauche
      const memo = new Map();
      const mesSeq = (items) => { let wl = 0, wr = 0, h = 0, nb = 0; for (const it of items) { const m = mes(it); wl = Math.max(wl, m.wl); wr = Math.max(wr, m.wr); h += m.h; nb += m.nb || 0; } return { wl: wl + 14 * nb, wr, h }; };
      function mes(it) {
        if (memo.has(it)) return memo.get(it);
        let m;
        if (it.k === "etape") { const hv = arr.has(it.n) ? 24 : 0; m = { wl: S / 2 + 2, wr: wrE(it.n), h: hv + hE(it.n), hv }; }
        else if (it.k === "trans") m = { wl: LT, wr: lR(it.t), h: 66 };
        else if (it.k === "note") m = { wl: lV(it), wr: lV(it), h: hPied(it) };
        else if (it.k === "boucle") m = { wl: Math.max(LT, lV(it)), wr: Math.max(lR(it.t), lV(it), synchro(it) ? 90 : 0), h: hPied(it), nb: enRenvoi(it) ? 0 : 1 };
        else if (it.k === "derive") { const q = mesSeq(it.items); m = { wl: q.wl, wr: q.wr + 22, h: q.h, dx: Math.round(q.wr + 18) }; }
        else if (it.k === "choix") {
          // les autres sorties de l'étape à gauche de l'axe : la réceptivité d'une reprise tient entre les deux traits
          let D = 0, bas = 0;
          const dx = it.boucles.map((b) => (D += b.k === "note" ? lV(b) + LT + 12 : Math.max(lR(b.t), lV(b), synchro(b) ? 90 : 0) + 43));
          const yR = [];   // le trait d'une reprise passe sous ce qui est plus à gauche
          for (let j = it.boucles.length - 1; j >= 0; j--) { const b = it.boucles[j]; if (enRenvoi(b)) bas = Math.max(bas, 5 + hPied(b)); else bas = yR[j] = Math.max(5 + yBar(b) + 18, bas + 8); }
          m = { wl: D + LT, wr: lR(it.t), h: Math.max(76, bas + 18), nb: it.boucles.filter((b) => !enRenvoi(b)).length, dx, yR };
        } else {
          const ms = (it.k === "ou" ? it.br.map((b) => b.items) : it.br).map(mesSeq), der = ms.length - 1, dx = [0];
          for (let i = 1; i < ms.length; i++) dx.push(dx[i - 1] + ms[i - 1].wr + ECART + ms[i].wl);
          const hm = Math.max(...ms.map((q) => q.h));
          if (it.k === "ou") m = { wl: ms[0].wl, wr: dx[der] + ms[der].wr, h: 10 + hm + (it.join ? 12 : 0) };
          else {
            let h = 33 + 17 + 4 + 22 + hm;
            if (it.t2 != null) h += 14 + 4 + 20 + (it.boucle ? 39 : 33);
            m = { wl: Math.max(LT, ms[0].wl), wr: Math.max(lR(it.t1), dx[der] + Math.max(14, ms[der].wr), it.t2 != null ? lR(it.t2) : 0), h, nb: it.boucle && !enRenvoi(it.boucle) ? 1 : 0 };
          }
          m.dx = dx; m.hm = hm;
        }
        memo.set(it, m); return m;
      }
      // 2. le dessin
      let h = "";
      const boites = [], pos = new Map(), reprises = [], renvois = [];
      const occ = (x1, x2, y1, y2, ch) => boites.push({ x1, x2, y1, y2, ch });
      const ligne = (x1, y1, x2, y2, ch) => { h += `<line class="gf-l" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; occ(Math.min(x1, x2) - 1, Math.max(x1, x2) + 1, Math.min(y1, y2), Math.max(y1, y2), ch); };
      const barre = (x, y, k, ch) => {
        const L = R[k].lignes, y0 = y - 6.5 * (L.length - 1);
        h += `<line class="gf-bar${errT.has(k) ? " err" : ""}${valides[k] ? " val" : ""}" data-gt="${k}" x1="${x - 13}" y1="${y}" x2="${x + 13}" y2="${y}"/>`
          + L.map((l, j) => `<text class="gf-rt${errT.has(k) ? " err" : ""}" x="${x + 19}" y="${y0 + 13 * j}">${l}</text>`).join("") + `<text class="gf-tn" x="${x - 17}" y="${y}">(${k + 1})</text>`;
        occ(x - LT, x + lR(k), y - 1.5 - 6.5 * L.length, y + 1.5 + 6.5 * L.length, ch);
      };
      const double = (x1, x2, y, ch) => { ligne(x1, y, x2, y, ch); ligne(x1, y + 4, x2, y + 4, ch); };
      const fleche = (x, y, b, ch) => {   // le renvoi : une flèche et ce qu'elle désigne ; y : le bas du trait déjà tracé
        ligne(x, b.k === "note" ? y + 6 : y, x, y + 15, ch);
        h += `<path class="gf-fl" d="M${x - 5} ${y + 12}L${x} ${y + 20}L${x + 5} ${y + 12}"/><text class="gf-renvoi" x="${x}" y="${y + 31}">${b.k === "note" ? `vers (${b.t + 1})` : esc(versTxt(b.t))}</text>`;
        occ(x - lV(b), x + lV(b), y + 20, y + 38, ch);
        if (b.k !== "note") for (const i of T[b.t].vers) renvois.push({ k: b.t, vers: i });
      };
      // la fin d'une branche, sous l'étape : la transition, puis la reprise (le trait remonte) ou le renvoi
      const pied = (b, x, y, ch, yD, yR) => {   // yD : le haut du trait (y par défaut) ; yR : le bas de la reprise
        if (yD === undefined) yD = y;
        if (b.k === "note") { ligne(x, yD, x, y + 6, ch); fleche(x, y, b, ch); return; }
        const yb = y + yBar(b);
        ligne(x, yD, x, yb, ch);
        if (synchro(b)) {
          const t = "avec " + T[b.t].de.slice(1).map((i) => "X" + E[i].n).join(", ");
          double(x - 13, x + 13, y + 14, ch); h += `<text class="gf-renvoi" style="text-anchor:start" x="${x + 19}" y="${y + 16.5}">${t}</text>`; occ(x, x + 19 + 6.2 * t.length, y + 10, y + 23, ch);
        }
        barre(x, yb, b.t, ch);
        if (!enRenvoi(b)) { const yB = yR === undefined ? yb + 18 : yR; ligne(x, yb, x, yB, ch); reprises.push({ x, yB, k: b.t, vers: T[b.t].vers[0], ch }); return; }
        if (T[b.t].vers.length > 1) { ligne(x, yb, x, yb + 10, ch); double(x - 13, x + 13, yb + 8, ch); }
        fleche(x, y + yVers(b), b, ch);
      };
      const finDe = (items, x) => { const q = items[items.length - 1]; return x + (q && q.k === "derive" ? mes(q).dx : 0); };   // d'où part le trait qui referme la branche
      function placerSeq(items, x, y, ch) { for (const it of items) { placer(it, x, y, ch); y += mes(it).h; } return y; }
      function placer(it, x, y, ch) {
        const m = mes(it);
        if (it.k === "etape") {
          const i = it.n, e = E[i], act = actifs.has(e.n), hh = hE(i), a = arr.get(i), y0 = y + m.hv;
          if (a) {
            ligne(x, y, x, y0, ch);
            h += `<path class="gf-fl" d="M${x - 5} ${y0 - 9}L${x} ${y0 - 1}L${x + 5} ${y0 - 9}"/><text class="gf-renvoi" style="text-anchor:start" x="${x + 9}" y="${y + 9}">${deTxt(a)}</text>`;
            occ(x, x + 9 + 6.2 * deTxt(a).length, y + 2, y + 16, ch);
          }
          pos.set(i, { x, y: y0 });
          h += `<g class="gf-st${act ? " on" : ""}" data-ge="${i}"><rect x="${x - S / 2}" y="${y0}" width="${S}" height="${S}"/>${e.init ? `<rect class="int" x="${x - S / 2 + 4}" y="${y0 + 4}" width="${S - 8}" height="${S - 8}"/>` : ""}<text x="${x}" y="${y0 + S / 2 + 0.5}">${e.n}</text>${act ? `<circle class="jeton" cx="${x}" cy="${y0 + S - 6}" r="3.4"/>` : ""}${e.com ? `<title>${esc(e.com)}</title>` : ""}</g>`;
          if (e.actions.length) {
            const ax = x + S / 2 + 20;
            h += `<line class="gf-l" x1="${x + S / 2}" y1="${y0 + S / 2}" x2="${ax}" y2="${y0 + S / 2}"/><rect class="gf-act${act ? " on" : ""}" x="${ax}" y="${y0}" width="${lA(i)}" height="${hh}"/>`;
            A[i].forEach((t, k) => { h += `<text class="gf-at" x="${ax + 8}" y="${y0 + hh / 2 + 0.5 + 15 * (k - (e.actions.length - 1) / 2)}">${t.svg}</text>`; });
          } else if (e.com) h += `<text class="gf-com" x="${x + S / 2 + 10}" y="${y0 + S / 2}">${esc(comTxt(e))}</text>`;
          if (hh > S) ligne(x, y0 + S, x, y0 + hh, ch);
          occ(x - S / 2 - 2, x + wrE(i), y0, y0 + hh, ch);
        } else if (it.k === "trans") { ligne(x, y, x, y + 66, ch); barre(x, y + 33, it.t, ch); }
        else if (it.k === "boucle" || it.k === "note") pied(it, x, y, ch);
        else if (it.k === "derive") { ligne(x, y + 10, x + m.dx, y + 10, ch); placerSeq(it.items, x, y, ch); ligne(x + m.dx, y + 10, x + m.dx, y + m.h, ch); }
        else if (it.k === "choix") {
          const xs = m.dx.map((d) => x - d);
          if (xs.length) ligne(xs[xs.length - 1], y + 10, x, y + 10, ch);
          ligne(x, y, x, y + m.h, ch); barre(x, y + 38, it.t, ch);
          it.boucles.forEach((b, j) => pied(b, xs[j], y + 5, ch, y + 10, y + m.yR[j]));
        } else if (it.k === "ou") {
          const xs = m.dx.map((d) => x + d), der = xs.length - 1, yJ = y + 10 + m.hm;
          ligne(x, y, x, y + 10, ch); if (der > 0) ligne(x, y + 10, xs[der], y + 10, ch);
          const xj = [];
          it.br.forEach((b, i) => {
            const chB = i ? ch.concat(b.ch) : ch, yf = placerSeq(b.items, xs[i], y + 10, chB);
            if (it.join && b.fin.k === "join") { if (yf < yJ) ligne(xs[i], yf, xs[i], yJ, chB); xj.push(xs[i]); }
          });
          if (it.join) { const a = Math.min(x, ...xj), z = Math.max(x, ...xj); if (z > a) ligne(a, yJ, z, yJ, ch); ligne(x, yJ, x, yJ + 12, ch); }
        } else {   // ET
          const xs = m.dx.map((d) => x + d), der = xs.length - 1, yD1 = y + 50, yb0 = yD1 + 4 + 22;
          ligne(x, y, x, yD1, ch); barre(x, y + 33, it.t1, ch);
          double(x - 12, xs[der] + 12, yD1, ch);
          const fins = it.br.map((b, i) => { const chB = i ? ch.concat(it.chs[i]) : ch; ligne(xs[i], yD1 + 4, xs[i], yb0, chB); return placerSeq(b, xs[i], yb0, chB); });
          if (it.t2 != null) {
            const yD2 = yb0 + m.hm + 14, yT = yD2 + 4 + 20, xf = it.br.map((b, i) => finDe(b, xs[i]));
            fins.forEach((yf, i) => ligne(xf[i], yf, xf[i], yD2, i ? ch.concat(it.chs[i]) : ch));
            double(x - 12, Math.max(...xf) + 12, yD2, ch);
            if (it.boucle) pied(it.boucle, x, yT - 33, ch, yD2 + 4); else { ligne(x, yD2 + 4, x, yT + 33, ch); barre(x, yT, it.t2, ch); }
          }
        }
      }
      // les morceaux les uns sous les autres ; un trait pointillé avant un autre GRAFCET (qui a sa propre étape initiale)
      let y = 0;
      const seps = [];
      morceaux.forEach((m, i) => {
        if (i && m.items[0] && m.items[0].k === "etape" && E[m.items[0].n].init) { seps.push(y - 4); y += 22; }
        y = placerSeq(m.items, 0, y, [m.ch]) + 40;
      });
      // 3. les reprises de séquence : le trait remonte à gauche de ce qu'il longe (les plus courtes d'abord)
      // si son trait en croisait un autre déjà tracé, elle devient un renvoi et on refait le dessin
      reprises.sort((a, b) => (a.yB - pos.get(a.vers).y) - (b.yB - pos.get(b.vers).y));
      const traits = [], neufs = new Set(forces);
      const entre = (v, a, b) => v > Math.min(a, b) + 0.5 && v < Math.max(a, b) - 0.5;
      for (const r of reprises) {
        const p = pos.get(r.vers), yH = p.y - 11, c = r.ch[r.ch.length - 1];
        let xm = Math.min(r.x, p.x) - LT;
        for (const q of boites) if (q.ch.includes(c) && q.y2 >= yH && q.y1 <= r.yB) xm = Math.min(xm, q.x1);
        const xL = xm - 12, ym = (r.yB + yH) / 2;
        const croise = traits.some((t) => (entre(t.xL, xL, p.x) && entre(yH, t.yH, t.yB)) || (entre(t.xL, xL, r.x) && entre(r.yB, t.yH, t.yB))
          || (entre(xL, t.xL, t.px) && entre(t.yH, yH, r.yB)) || (entre(xL, t.xL, t.x) && entre(t.yB, yH, r.yB)));
        if (croise) { neufs.add(r.k); continue; }
        traits.push({ xL, yH, yB: r.yB, x: r.x, px: p.x });
        h += `<path class="gf-l" d="M${r.x} ${r.yB}H${xL}V${yH}H${p.x}V${p.y}"/><path class="gf-fl" d="M${xL - 5} ${ym + 5}L${xL} ${ym - 3}L${xL + 5} ${ym + 5}"/>`;
        occ(xL - 1, xL + 1, yH, r.yB, r.ch); occ(xL, Math.max(r.x, p.x), yH - 1, yH + 1, r.ch);
      }
      // 4. à l'arrivée d'un renvoi, « de (k) » : l'étape descend un peu pour lui laisser sa place
      const de = new Map(); for (const r of renvois) { const L = de.get(r.vers) || []; if (!L.includes(r.k)) L.push(r.k); de.set(r.vers, L.sort((a, b) => a - b)); }
      return { h, boites, seps, forces: neufs, arr: de, bon: neufs.size === forces.size && String([...de].sort()) === String([...arr].sort()) };
    }
    let d = { forces: new Set(), arr: new Map() };
    for (let tour = 0; tour < T.length + 3; tour++) { d = dessiner(d.forces, d.arr); if (d.bon) break; }
    let x1 = Infinity, x2 = -Infinity, y1 = Infinity, y2 = -Infinity, h = d.h;
    for (const q of d.boites) { x1 = Math.min(x1, q.x1); x2 = Math.max(x2, q.x2); y1 = Math.min(y1, q.y1); y2 = Math.max(y2, q.y2); }
    if (x1 === Infinity) { x1 = y1 = 0; x2 = 60; y2 = 20; }
    for (const ys of d.seps) h += `<line class="gf-sep" x1="${Math.round(x1)}" y1="${ys}" x2="${Math.round(x2)}" y2="${ys}"/>`;
    if (orphelines.length) { const t = `Sans étape avant : ${orphelines.map((k) => `(${k + 1})`).join(" ")}`; h += `<text class="gf-rt err" x="${x1}" y="${y2 + 22}">${t}</text>`; y2 += 30; x2 = Math.max(x2, x1 + 6.9 * t.length); }
    const dx = Math.round(10 - x1), dy = Math.round(12 - y1), L = Math.ceil(x2 - x1 + 24), H = Math.ceil(y2 - y1 + 26);
    return `<svg class="gf${api ? " live" : ""}" viewBox="0 0 ${L} ${H}" width="${L}" height="${H}" style="min-width:${Math.round(L * 0.78)}px" preserveAspectRatio="xMinYMin meet" role="img" aria-label="GRAFCET"><g transform="translate(${dx} ${dy})">${h}</g></svg>`;
  }

  /* ---------- ce qui est câblé sur chaque borne de l'automate ---------- */
  function cablage(s, pc) {
    const net = M.netlist(s), R = {};
    const dans = (n, sauf) => { const L = []; for (const q of s.pieces) { if (q.id === sauf) continue; for (const t of M.bornesLocales(q)) if (net.borne[q.id + ":" + t.id] === n) L.push({ q, t }); } return L; };
    const charge = (q) => /^(bobine|relais|tempo_travail|tempo_repos|voyant|variateur)$/.test(q.type);
    for (const b of M.bornesLocales(pc)) {
      const n = net.borne[pc.id + ":" + b.id]; if (n == null) continue;
      let L = dans(n, pc.id).filter((x) => x.q.type !== "alim" && x.q.type !== "reseau");
      if (/^Q\d+$/.test(b.id)) {   // une sortie : suivre les contacts en série jusqu'à la charge
        let vus = new Set([pc.id]), front = L;
        for (let pas = 0; pas < 4 && front.length && !front.some((x) => charge(x.q)); pas++) {
          const suite = [];
          for (const x of front) {
            if (vus.has(x.q.id) || !M.nature(x.q)) continue; vus.add(x.q.id);
            const autre = M.bornesLocales(x.q).find((t) => t.id !== x.t.id); if (!autre) continue;
            const n2 = net.borne[x.q.id + ":" + autre.id]; if (n2 != null) suite.push(...dans(n2, x.q.id));
          }
          front = suite.filter((x) => x.q.type !== "alim" && x.q.type !== "reseau");
        }
        if (front.some((x) => charge(x.q))) L = front.filter((x) => charge(x.q));
      }
      R[b.id] = L;
    }
    return R;
  }
  const BORNE_ADR = (id) => (/^I\d+$/.test(id) ? "%I0." + id.slice(1) : /^Q\d+$/.test(id) ? "%Q0." + id.slice(1) : id === "AQ0" ? "%QW0" : id === "IW30" ? "%IW3.0" : null);
  const NOM_LI = { LI1: "AVANT", LI2: "ARRIERE", LI3: "VITESSE2", LI4: "VITESSE3", AI1: "CONSIGNE" };
  function texteCablage(L) { return L.map((x) => x.dit || (x.q.type === "variateur" ? `${x.q.ref} ${x.t.n}` : (x.q.ref || M.TYPES[x.q.type].court) + (x.t.n && !/^(a|b)$/.test(x.t.id) ? " " + x.t.n : ""))).filter((v, i, a) => a.indexOf(v) === i).join(", "); }
  function propositions(s, pc, P) {
    const cab = ctx && ctx.h.cablage ? ctx.h.cablage() : cablage(s, pc), pris = new Set(Object.values(P.noms).map((n) => n.toLowerCase())), R = {};
    for (const [id, L] of Object.entries(cab)) {
      const a = BORNE_ADR(id); if (!a || P.noms[a] || !L.length) continue;
      const x = L[0];
      let n = x.q.type === "variateur" ? NOM_LI[x.t.id] || (x.q.ref + "_" + x.t.id) : x.q.ref;
      n = SA.nomValide(n) || SA.nomValide("_" + n) || ""; if (!n) continue;
      let m = n, k = 2; while (pris.has(m.toLowerCase())) m = (n + "_" + k++).slice(0, 16);
      pris.add(m.toLowerCase()); R[a] = m;
    }
    return R;
  }

  /* =====================================================================
     LA FENÊTRE « Programmer API1 »
     ===================================================================== */
  let ctx = null;            // { id, h: { commit, schema, bulle } }
  let sel = null, nomsOuverts = false, dernierChamp = null, surSuppr = null, consOuverte = false;
  const pc = () => (ctx ? ctx.h.schema().pieces.find((q) => q.id === ctx.id) : null);
  const complet = (q) => q && q.ladder && Array.isArray(q.fbd) && typeof q.st === "string";
  const prog = () => { const p = pc(); if (!p) return SA.progDefaut(); if (!complet(p.prog)) p.prog = SA.validerProg(p.prog); return p.prog; };
  // le nombre d'entrées et de sorties, d'après le modèle de l'automate
  const tailleDe = (q) => { const m = q && q.p && q.p.modele; return m === "tsx" || m === "usine" ? [16, 12] : m === "zelio" || m === "twido" ? [12, 8] : [8, 8]; };
  // le module logique (Zelio) : 12 entrées, ses bornes s'appellent I1…I9, IA, IB, IC et Q1…Q8
  const zelio = () => { const q = pc(); return !!(q && q.p && q.p.modele === "zelio"); };
  // le TSX 37 de la salle 3SA : 16 entrées, 12 sorties, l'entrée analogique %IW3.0 ; ses mots %MW (le pupitre en écrit certains)
  const tsx = () => { const q = pc(); return !!(q && q.p && q.p.modele === "tsx"); };
  // l'Usine 3D (entrainements/usine) : 16 entrées, 12 sorties, pas de sortie analogique ; sa page dit elle-même ce qui est branché (h.cablage)
  const usine = () => { const q = pc(); return !!(q && q.p && q.p.modele === "usine"); };
  const adressesDe = (P) => {
    const t = tsx(), L = SA.adresses(...tailleDe(pc()));
    if (usine()) L.splice(L.indexOf("%QW0"), 1);
    if (t) { L.splice(L.indexOf("%QW0"), 1, "%IW3.0"); for (const a of Object.keys(P.noms).filter((x) => /^%MW/.test(x)).sort((x, y) => SA.numAdr(x) - SA.numAdr(y))) L.push(a); }
    return L;
  };
  const borneZelio = (a) => { const k = SA.numAdr(a); return /^%I/.test(a) ? M.NOMS_ZELIO[k] : /^%Q0/.test(a) ? "Q" + (k + 1) : ""; };
  let tMsg = 0;
  function refuser(html, ms) { rendre(); dire(html, ms); }   // la fenêtre se refait (l'ancienne valeur revient), puis le message : dans l'autre ordre, il s'effaçait aussitôt
  function dire(html, ms) {
    const z = $("pg-msg"); if (!z) return;
    clearTimeout(tMsg); z.innerHTML = html ? `<div>${html}</div>` : ""; z.hidden = !html;
    if (html && ms) tMsg = setTimeout(() => { z.hidden = true; z.innerHTML = ""; }, ms);
  }
  function changer(rendu) { ctx.h.commit(); if (rendu !== false) rendre(); else { majDiag(); majHisto(); if (prog().lang === "grafcet") majDessinG(); } }
  // annuler, rétablir : un réseau ou une étape supprimés par erreur se récupèrent sans fermer la fenêtre
  function majHisto() { const [a, b] = ctx && ctx.h.histo ? ctx.h.histo() : [false, false]; for (const [id, v] of [["pg-annuler", a], ["pg-refaire", b]]) { const z = $(id); if (z) z.disabled = !v; } }
  function revenir(quoi) { if (!ctx || !ctx.h[quoi]) return; ctx.h[quoi](); sel = null; selF = null; surSuppr = null; rendre(); }
  function ouvrir(piece, h) {
    ctx = { id: piece.id, h }; sel = null; selF = null; surSuppr = null;
    if (!complet(piece.prog)) piece.prog = SA.validerProg(piece.prog);
    nomsOuverts = !Object.keys(piece.prog.noms).length; consOuverte = resume(piece.prog, piece).vide;   // programme vide : la consigne du défi est sous les yeux
    const d = $("d-prog"); $("d-prog-t").textContent = "Programmer " + (piece.ref || "l'automate");
    rendre();
    if (d.showModal) d.showModal(); else d.setAttribute("open", "");
  }
  function fermer() { const d = $("d-prog"); if (d.open) { if (d.close) d.close(); else d.removeAttribute("open"); } ctx = null; }
  function resume(P0, piece) {
    const P = SA.validerProg(P0), d = SA.analyser(P, ...tailleDe(piece));
    const nL = P.st.split("\n").filter((l) => l.trim()).length;
    const quoi = P.lang === "ladder" ? `Ladder · ${P.ladder.length} réseau${P.ladder.length > 1 ? "x" : ""}` : P.lang === "fbd" ? `Logigramme · ${P.fbd.length} réseau${P.fbd.length > 1 ? "x" : ""}` : P.lang === "st" ? `Texte structuré · ${nL} ligne${nL > 1 ? "s" : ""}` : `GRAFCET · ${P.grafcet.etapes.length} étape${P.grafcet.etapes.length > 1 ? "s" : ""}, ${P.grafcet.transitions.length} transition${P.grafcet.transitions.length > 1 ? "s" : ""}`;
    const vide = P.lang === "ladder" ? !P.ladder.some((R) => R.l.some((li) => li.s || li.c.some(Boolean))) : P.lang === "fbd" ? !P.fbd.some((R) => R.e) : P.lang === "st" ? !P.st.trim() : !P.grafcet.transitions.length;
    return { texte: quoi, vide, erreurs: d.erreurs.length, alertes: d.alertes.length };
  }

  function rendre() {
    if (!ctx) return;
    const P = prog(), C = $("d-prog-c"), s = ctx.h.schema(), piece = pc(), cons = ctx.h.consigne ? ctx.h.consigne() : null;
    const cab = ctx.h.cablage ? ctx.h.cablage() : piece ? cablage(s, piece) : {};
    const sansNom = Object.entries(cab).filter(([id, L]) => BORNE_ADR(id) && L.length && !P.noms[BORNE_ADR(id)]).length;
    const dl = [];
    for (const a of adressesDe(P)) dl.push(`<option value="${esc(P.noms[a] || a)}">${esc(P.noms[a] ? a : "")}</option>`);
    for (let k = 0; k < 16; k++) if (!P.noms["%X" + k] && P.lang === "grafcet") dl.push(`<option value="X${k}">étape ${k}</option>`);
    C.innerHTML = `<div class="pg-msg" id="pg-msg" hidden></div><datalist id="pg-dl">${dl.join("")}</datalist>
      <div class="pg-haut">
        <div class="seg seg-lang" role="group" aria-label="Langage du programme">${[["ladder", "Ladder"], ["grafcet", "GRAFCET"], ["fbd", "Logigramme"], ["st", "Texte (ST)"]].map(([k, n]) => `<button type="button" data-lang="${k}" aria-pressed="${P.lang === k}">${n}</button>`).join("")}</div>
        <button class="btn sec" type="button" data-pg="noms" aria-expanded="${nomsOuverts}">Mnémoniques${sansNom ? ` <span class="pastille">${sansNom}</span>` : ""}</button>
        <span class="pg-espace"></span>
        ${cons ? `<button class="btn sec" type="button" data-pg="consigne" aria-expanded="${consOuverte}">La consigne</button>` : ""}<button class="btn sec" type="button" data-pg="aide" aria-expanded="false">Comment ça marche</button>
      </div>
      ${cons ? `<div class="pg-aide pg-consigne" id="pg-consigne"${consOuverte ? "" : " hidden"}><b>${esc(cons.titre)}</b>${cons.html}</div>` : ""}
      <div class="pg-aide" id="pg-aide" hidden>${({ ladder: AIDE_LADDER, fbd: AIDE_FBD, st: AIDE_ST })[P.lang] || AIDE_GRAFCET}</div>
      <div class="pg-noms" id="pg-noms"${nomsOuverts ? "" : " hidden"}>${tableNoms(P, cab, sansNom)}</div>
      <div class="pg-diag" id="pg-diag"></div>
      <div class="pg-zone" id="pg-zone">${P.lang === "ladder" ? htmlLadder(P) : P.lang === "fbd" ? htmlFbd(P) : P.lang === "st" ? htmlSt(P) : htmlGrafcet(P)}</div>`;
    majDiag(); majHisto();
    const st = $("st-txt"); if (st) st.addEventListener("scroll", () => { const g = $("st-num"); if (g) g.scrollTop = st.scrollTop; });
    if (selF && selF.focus) { const i = $("fb-v") || $("fb-adr"); if (i) i.focus(); selF.focus = false; }
    if (sel && sel.focus) { const i = $("ld-v"); if (i) i.focus(); sel.focus = false; }
  }
  function majDiag() {
    const z = $("pg-diag"); if (!z) return;
    const d = SA.analyser(prog(), ...tailleDe(pc()));
    const L = d.erreurs.map((e) => `<li class="erreur">${esc(e.texte)}</li>`).concat(d.alertes.map((e) => `<li class="alerte">${esc(e.texte)}</li>`));
    z.innerHTML = L.length ? `<ul class="msgs">${L.slice(0, 6).join("")}${L.length > 6 ? `<li class="info">… et ${L.length - 6} autre${L.length - 6 > 1 ? "s" : ""}.</li>` : ""}</ul>` : resume(prog(), pc()).vide ? `<p class="pg-vide">${VIDE[prog().lang] || VIDE.grafcet}</p>` : `<p class="pg-ok">Aucune erreur dans le programme.</p>`;
  }
  const VIDE = {   // un programme vide n'est pas « sans erreur » : par où commencer
    ladder: "Le programme est vide. Touche une case en pointillés pour y mettre un contact, et la case de droite pour la sortie.",
    fbd: "Le programme est vide. Touche l'entrée vide pour y mettre une variable ou un bloc, et la case de droite pour la sortie.",
    st: "Le programme est vide. Écris tes instructions, une par ligne, chacune finie par un point-virgule.",
    grafcet: "Le GRAFCET n'a pas encore de transition. Ajoute des étapes : chacune arrive avec sa transition."
  };

  /* ---------- mnémoniques ---------- */
  const QUOI = (a) => (/^%IW/.test(a) ? "entrée analogique 4-20 mA" : /^%I/.test(a) ? "entrée" : /^%QW/.test(a) ? "sortie 0-10 V" : /^%Q/.test(a) ? "sortie à relais" : /^%MW/.test(a) ? "mot (nombre)" : /^%M/.test(a) ? "bit interne" : /^%TM/.test(a) ? "temporisation" : /^%C/.test(a) ? "compteur" : "");
  function tableNoms(P, cab, sansNom) {
    const adrCab = {}; for (const [id, L] of Object.entries(cab)) { const a = BORNE_ADR(id); if (a) adrCab[a] = texteCablage(L); }
    const z = zelio(), L = adressesDe(P).filter((a) => !(z && a === "%QW0") && (!/^%(M|TM|C)\d+$/.test(a) || SA.numAdr(a) < 4 || P.noms[a]));
    let h = `<p class="discret">Un mnémonique remplace l'adresse dans le programme : <b>S1</b> au lieu de <b>%I0.0</b>. Lettres, chiffres et _, sans espace (S1, dcy, fc_haut, KM1).</p>`;
    h += `<div class="rang"><button class="btn${sansNom ? "" : " sec"}" type="button" data-pg="proposer">Proposer d'après le câblage${sansNom ? ` (${sansNom})` : ""}</button></div>`;
    h += `<table class="pg-t"><thead><tr><th>Adresse</th><th>Mnémonique</th><th>Câblé à</th></tr></thead><tbody>`;
    for (const a of L) h += `<tr><td><code>${a}</code><small>${QUOI(a)}${z && borneZelio(a) ? " · borne " + borneZelio(a) : ""}</small></td><td><input type="text" class="pg-nom" data-a="${a}" value="${esc(P.noms[a] || "")}" maxlength="16" spellcheck="false" autocomplete="off" aria-label="Mnémonique de ${a}"></td><td>${esc(adrCab[a] || "")}</td></tr>`;
    return h + `</tbody></table>`;
  }
  function renommerDansReceptivites(P, ancien, nouveau) {
    if (!ancien) return;
    const re = new RegExp(`(^|[^%A-Za-z0-9_À-ÿ.])${ancien.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9_À-ÿ])`, "gi");
    const f = (t) => String(t || "").replace(re, (m0, a) => a + nouveau);
    for (const tr of P.grafcet.transitions) tr.r = f(tr.r);
    for (const e of P.grafcet.etapes) for (const ac of e.actions) if (ac.si) ac.si = f(ac.si);
    if (P.st) P.st = f(P.st);
  }
  function changerNom(a, v) {
    const P = prog(), n = String(v || "").trim(), ancien = P.noms[a] || "";
    if (!n) { renommerDansReceptivites(P, ancien, a); delete P.noms[a]; changer(); return; }   // le nom effacé : l'adresse reprend sa place dans les textes
    const ok = SA.nomValide(n, true);
    if (!ok) { refuser(`« ${esc(n)} » ${SA.pourquoiPas(n)}`, 5000); return; }
    const autre = Object.keys(P.noms).find((k) => k !== a && P.noms[k].toLowerCase() === ok.toLowerCase());
    if (autre) { refuser(`« ${esc(ok)} » est déjà le nom de ${autre}.`, 5000); return; }
    P.noms[a] = ok;
    if (ancien && ancien !== ok) renommerDansReceptivites(P, ancien, ok);
    changer();
  }

  /* ---------- Ladder : la grille ---------- */
  function htmlLadder(P) {
    const d = SA.analyser(P, ...tailleDe(pc()));
    const errs = new Set(d.erreurs.filter((e) => e.ou && e.ou.r != null && e.ou.l != null).map((e) => e.ou.r + ":" + e.ou.l + ":" + e.ou.c));
    let h = "";
    P.ladder.forEach((R, ri) => {
      const sur = surSuppr === ri;
      h += `<section class="ld-res" data-r="${ri}"><div class="ld-tete"><b>Réseau ${ri + 1}</b><input type="text" class="ld-com" data-r="${ri}" value="${esc(R.com)}" maxlength="60" placeholder="À quoi sert ce réseau ? (facultatif)">
        <span class="ld-bts"><button type="button" data-rb="haut" data-r="${ri}" title="Monter le réseau"${ri ? "" : " disabled"}>↑</button><button type="button" data-rb="bas" data-r="${ri}" title="Descendre le réseau"${ri < P.ladder.length - 1 ? "" : " disabled"}>↓</button><button type="button" data-rb="ligne+" data-r="${ri}" title="Ajouter une ligne (une branche en parallèle)"${R.l.length < SA.LIGNES_MAX ? "" : " disabled"}>+ ligne</button><button type="button" data-rb="ligne-" data-r="${ri}" title="Enlever la dernière ligne (ou celle choisie)"${R.l.length > 1 ? "" : " disabled"}>− ligne</button><button type="button" data-rb="suppr" data-r="${ri}" class="${sur ? "ko" : ""}" title="Supprimer le réseau">${sur ? "Sûr ?" : "✕"}</button></span></div>
        <div class="ld-svg">${svgReseau(P, R, ri, null, { edit: true, sel: sel && sel.r === ri ? sel : null, errs })}</div>
        ${sel && sel.r === ri ? panneauCase(P, R) : ""}</section>`;
    });
    return h + `<div class="rang"><button class="btn" type="button" data-pg="reseau+">+ Ajouter un réseau</button></div>`;
  }
  const TYPES_CASE = [["no", "contact à fermeture", "passe quand la variable vaut 1"], ["nf", "contact à ouverture", "passe quand la variable vaut 0"], ["p", "front montant", "passe un seul cycle, quand la variable passe de 0 à 1"], ["n", "front descendant", "passe un seul cycle, quand la variable passe de 1 à 0"], ["f", "fil", "relie à droite et à gauche"]];
  const TYPES_SORTIE = [["bob", "bobine", "la variable vaut 1 tant que la ligne est alimentée"], ["s", "mise à 1 (S)", "la variable passe à 1 et y reste"], ["r", "mise à 0 (R)", "la variable repasse à 0 (remet aussi à zéro une tempo ou un compteur)"], ["ton", "tempo travail (TON)", "%TMx passe à 1 après le retard, tant que la ligne est alimentée"], ["tof", "tempo repos (TOF)", "%TMx reste à 1 pendant le retard après la coupure"], ["ctu", "compteur (CTU)", "compte les fronts montants ; %Cx vaut 1 quand il atteint la valeur"], ["ana", "consigne 0-10 V", "met une tension sur la sortie analogique AQ0 (%QW0)"]];
  function iconeType(t) {
    const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    const fil = L(2, 12, 14, 12) + L(26, 12, 38, 12), bars = L(14, 4, 14, 20) + L(26, 4, 26, 20);
    let s;
    switch (t) {
      case "no": s = fil + bars; break;
      case "nf": s = fil + bars + L(14, 20, 26, 4); break;
      case "p": case "n": s = fil + bars + `<text x="20" y="13">${t.toUpperCase()}</text>`; break;
      case "f": s = L(2, 12, 38, 12); break;
      case "bob": case "s": case "r": s = L(2, 12, 11, 12) + L(29, 12, 38, 12) + `<path d="M16 3A11 11 0 0 0 16 21M24 3A11 11 0 0 1 24 21"/>` + (t !== "bob" ? `<text x="20" y="13">${t.toUpperCase()}</text>` : ""); break;
      default: s = `<rect x="3" y="4" width="34" height="16" rx="2"/><text x="20" y="13">${t === "ana" ? "V" : t.toUpperCase()}</text>`;
    }
    return `<svg viewBox="0 0 40 24" aria-hidden="true">${s}</svg>`;
  }
  function affV(P, v) { const a = SA.resoudre(v, SA.tableInverse(P.noms)); return a && P.noms[a] ? P.noms[a] : v || ""; }
  function puces(P, sorte, cur) {
    const L = [];
    const ok = (a) => { const k = SA.sorteAdr(a); return sorte === "contact" ? /^(I|Q|M|TM|C|X|S)$/.test(k) : sorte === "bob" || sorte === "s" ? /^(Q|M)$/.test(k) : sorte === "r" ? /^(Q|M|TM|C)$/.test(k) : sorte === "ton" || sorte === "tof" ? k === "TM" : sorte === "ctu" ? k === "C" : false; };
    for (const a of Object.keys(P.noms)) if (ok(a)) L.push([a, P.noms[a]]);
    const plus = sorte === "ton" || sorte === "tof" ? ["%TM0", "%TM1", "%TM2", "%TM3"] : sorte === "ctu" ? ["%C0", "%C1", "%C2", "%C3"] : sorte === "contact" ? ["%M0", "%M1", "%TM0", "%C0", "%S6"] : ["%M0", "%M1", "%M2"];
    for (const a of plus) if (!L.some((x) => x[0] === a)) L.push([a, ""]);
    const ac = SA.resoudre(cur, SA.tableInverse(P.noms));
    return `<div class="ld-puces">${L.slice(0, 22).map(([a, n]) => `<button type="button" data-puce="${a}" class="${ac === a ? "on" : ""}"><b>${esc(n || a)}</b>${n ? `<small>${a}</small>` : ""}</button>`).join("")}</div>`;
  }
  function panneauCase(P, R) {
    const { l, c } = sel, sortie = c === COLS, cs = sortie ? R.l[l].s : R.l[l].c[c];
    const T = sortie ? TYPES_SORTIE : TYPES_CASE, t = cs && cs.t;
    let h = `<div class="ld-ed"><div class="ld-ed-t">${sortie ? `Sortie de la ligne ${l + 1}` : `Case ${c + 1} de la ligne ${l + 1}`}</div><div class="ld-types">`;
    for (const [k, nom] of T) h += `<button type="button" class="ld-ty${t === k ? " on" : ""}" data-ty="${k}" title="${esc(nom)}">${iconeType(k)}<span>${esc(nom)}</span></button>`;
    h += `<button type="button" class="ld-ty vider" data-ty="" title="Vider la case"><span>vider</span></button></div>`;
    if (cs && cs.t !== "f") {
      if (cs.t !== "ana") h += `<label class="ld-l">Variable <input type="text" id="ld-v" list="pg-dl" value="${esc(affV(P, cs.v))}" autocomplete="off" spellcheck="false" placeholder="${sortie ? "KM1, %Q0.0, %M0…" : "S1, %I0.0, KM1…"}"></label>` + puces(P, sortie ? cs.t : "contact", cs.v);
      if (cs.t === "ton" || cs.t === "tof") h += `<label class="ld-l">Retard (en secondes) <input type="number" id="ld-p" min="0.1" max="3600" step="0.1" value="${cs.p}" inputmode="decimal"></label>`;
      if (cs.t === "ctu") h += `<label class="ld-l">Compter jusqu'à <input type="number" id="ld-p" min="1" max="9999" step="1" value="${cs.p}" inputmode="numeric"></label>`;
      if (cs.t === "ana") h += `<label class="ld-l">Tension sur AQ0 (de 0 à 10 V) <input type="number" id="ld-x" min="0" max="10" step="0.1" value="${cs.x}" inputmode="decimal"></label>`;
    }
    const d = cs ? T.find((x) => x[0] === cs.t) : null;
    h += `<p class="ld-aide">${d ? `<b>${esc(d[1])}</b> : ${esc(d[2])}.` : sortie ? "Choisis ce que la ligne commande quand elle est alimentée." : "Choisis un contact ou un fil. Une case vide coupe la ligne."}</p></div>`;
    return h;
  }
  const auto = () => ({ t: "f", a: 1 });
  function placerCase(R, l, c) {   // relier le nouvel élément à gauche (élément, liaison ou rail) et à droite
    const row = R.l[l].c;
    let from = 0;
    for (let bb = c; bb >= 0; bb--) {
      if (bb === 0) { from = 0; break; }
      if (touche(R, l, bb)) { from = bb; break; }
      const q = row[bb - 1]; if (q && !q.a) { from = bb; break; }
    }
    for (let k = from; k < c; k++) if (!row[k]) row[k] = auto();
    for (let bb = c + 1; bb <= COLS; bb++) {
      if (touche(R, l, bb) || (bb < COLS && row[bb] && !row[bb].a)) { for (let k = c + 1; k < bb; k++) if (!row[k]) row[k] = auto(); break; }
    }
  }
  function apresLien(R, l, b) {   // une nouvelle liaison verticale à la limite b, entre les lignes l et l + 1
    for (const r of [l, l + 1]) {
      const row = R.l[r].c;
      let k = b - 1; while (k >= 0 && (!row[k] || row[k].a)) k--;
      let entre = false; for (let bb = Math.max(1, k + 1); bb < b; bb++) if (touche(R, r, bb)) entre = true;
      if (!entre) {
        if (k < 0) { for (let q = 0; q < b; q++) if (row[q] && row[q].a) row[q] = null; }   // la branche commence à la liaison
        else for (let q = k + 1; q < b; q++) if (!row[q]) row[q] = auto();
      }
      let j = b; while (j < COLS && (!row[j] || row[j].a)) j++;
      entre = false; for (let bb = b + 1; bb <= Math.min(j, COLS); bb++) if (touche(R, r, bb)) entre = true;
      if (j < COLS && !entre) for (let q = b; q < j; q++) if (!row[q]) row[q] = auto();
    }
  }
  function choisirType(t) {
    const P = prog(), R = P.ladder[sel.r];
    if (sel.c === COLS) {
      const old = R.l[sel.l].s;
      if (!t) R.l[sel.l].s = null;
      else {
        const garde = old && old.v && old.t !== "ana" && SA.sorteAdr(SA.resoudre(old.v, SA.tableInverse(P.noms)) || "");
        let v = "";
        if (t === "ton" || t === "tof") v = garde === "TM" ? old.v : libre(P, "%TM");
        else if (t === "ctu") v = garde === "C" ? old.v : libre(P, "%C");
        else if (t === "ana") v = "%QW0";
        else if (old && old.v && garde && (t === "r" ? /^(Q|M|TM|C)$/.test(garde) : /^(Q|M)$/.test(garde))) v = old.v;
        R.l[sel.l].s = { t, v, p: t === "ctu" ? (old && old.t === "ctu" ? old.p : 5) : old && (old.t === "ton" || old.t === "tof") ? old.p : 3, x: old && old.t === "ana" ? old.x : 5 };
        R.l[sel.l].s = SA.validerProg({ ladder: [{ l: [{ c: [], s: R.l[sel.l].s }] }] }).ladder[0].l[0].s;
        if (!v) sel.focus = true;
      }
    } else {
      const old = R.l[sel.l].c[sel.c];
      if (!t) R.l[sel.l].c[sel.c] = null;
      else if (t === "f") { R.l[sel.l].c[sel.c] = { t: "f" }; placerCase(R, sel.l, sel.c); }
      else { R.l[sel.l].c[sel.c] = { t, v: old && old.v ? old.v : "" }; placerCase(R, sel.l, sel.c); if (!(old && old.v)) sel.focus = true; }
    }
    changer();
  }
  function libre(P, pref) {
    const pris = new Set();
    for (const R of P.ladder) for (const li of R.l) if (li.s && li.s.v) { const a = SA.resoudre(li.s.v, SA.tableInverse(P.noms)); if (a) pris.add(a); }
    for (let k = 0; k < 16; k++) if (!pris.has(pref + k)) return pref + k;
    return pref + "0";
  }
  function poserVariable(txt) {
    const P = prog(), R = P.ladder[sel.r], cs = sel.c === COLS ? R.l[sel.l].s : R.l[sel.l].c[sel.c]; if (!cs) return;
    const s = String(txt || "").trim(), a = SA.resoudre(s, SA.tableInverse(P.noms));
    cs.v = a || s.slice(0, 16);
    changer();
  }

  /* ---------- GRAFCET : le dessin et les formulaires ---------- */
  function htmlGrafcet(P) {
    return `<div class="gf-zone"><div class="gf-dessin" id="gf-dessin">${svgGrafcet(P, null)}</div><div class="gf-forms">${formsGrafcet(P)}</div></div>`;
  }
  function majDessinG() { const z = $("gf-dessin"); if (z) z.innerHTML = svgGrafcet(prog(), null); }
  const TYPES_ACTION = [["n", "action continue"], ["s", "mise à 1 (S) à l'activation"], ["r", "mise à 0 (R) à l'activation"], ["inc", "compter +1 à l'activation"], ["ana", "consigne 0-10 V (AQ0)"]];
  function formsGrafcet(P) {
    const G = P.grafcet, entreesNom = Object.keys(P.noms).filter((a) => /^%I/.test(a)).map((a) => P.noms[a]);
    let h = `<h3>Étapes</h3>`;
    G.etapes.forEach((e, i) => {
      h += `<div class="gf-e" data-e="${i}" id="gf-e-${i}"><div class="gf-l1"><span class="gf-num">Étape</span><input type="number" class="gf-n" data-e="${i}" value="${e.n}" min="0" max="99" inputmode="numeric" aria-label="Numéro de l'étape"><label class="gf-ini"><input type="checkbox" class="gf-init" data-e="${i}"${e.init ? " checked" : ""}> initiale</label><input type="text" class="gf-com" data-e="${i}" value="${esc(e.com)}" maxlength="40" placeholder="ce qu'elle fait (facultatif)"><button class="gf-x" type="button" data-x-e="${i}" title="Supprimer l'étape" aria-label="Supprimer l'étape ${e.n}">✕</button></div>`;
      e.actions.forEach((a, k) => {
        h += `<div class="gf-a"><select class="gf-at" data-e="${i}" data-k="${k}" aria-label="Sorte d'action">${TYPES_ACTION.map(([t, n]) => `<option value="${t}"${a.t === t ? " selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
        h += a.t === "ana" ? `<label class="gf-v">tension <input type="number" class="gf-ax" data-e="${i}" data-k="${k}" min="0" max="10" step="0.1" value="${a.x}" inputmode="decimal"> V</label>` : `<input type="text" class="gf-av" data-e="${i}" data-k="${k}" list="pg-dl" value="${esc(affV(P, a.v))}" placeholder="${a.t === "inc" ? "%C0" : "KM1, %Q0.0"}" spellcheck="false" autocomplete="off" aria-label="Variable de l'action">`;
        if (a.t === "n" || a.t === "ana") h += `<input type="text" class="gf-asi" data-e="${i}" data-k="${k}" value="${esc(a.si || "")}" placeholder="si…" title="Condition (facultative) : l'action n'agit que si elle vaut 1" spellcheck="false" aria-label="Condition">`;
        h += `<button class="gf-x" type="button" data-x-a="${i},${k}" title="Supprimer l'action" aria-label="Supprimer l'action">✕</button></div>`;
      });
      h += `<button class="gf-plus" type="button" data-a-e="${i}">+ action</button></div>`;
    });
    h += `<div class="rang"><button class="btn" type="button" data-pg="etape+">+ Étape et sa transition</button></div>`;
    h += `<h3>Transitions</h3><div class="gf-sym" role="toolbar" aria-label="Écrire dans la réceptivité">${[["·", " · ", "ET"], ["+", " + ", "OU"], ["/", "/", "NON (barre)"], ["↑", "↑", "front montant"], ["↓", "↓", "front descendant"], ["( )", "()", "parenthèses"], ["t/X…/…s", "t/X1/2s", "temporisation"], ["1", "1", "toujours vraie"], ["%S6", "%S6", "horloge 1 s : 0,5 s à 1, 0,5 s à 0 (pour faire clignoter un voyant : H2 si %S6)"]].concat(entreesNom.map((n) => [n, n, "entrée " + n])).map(([l, v, t]) => `<button type="button" data-ins="${esc(v)}" title="${esc(t)}">${esc(l)}</button>`).join("")}</div>`;
    G.transitions.forEach((t, k) => {
      h += `<div class="gf-t" data-t="${k}" id="gf-t-${k}"><span class="gf-tn">(${k + 1})</span><label>de <input type="text" class="gf-de" data-t="${k}" value="${t.de.join(", ")}" inputmode="numeric" aria-label="Étape d'avant"></label><label>vers <input type="text" class="gf-vers" data-t="${k}" value="${t.vers.join(", ")}" inputmode="numeric" aria-label="Étape d'après"></label><input type="text" class="gf-r" data-t="${k}" value="${esc(t.r)}" placeholder="réceptivité : dcy · a" spellcheck="false" autocomplete="off" aria-label="Réceptivité"><button class="gf-x" type="button" data-x-t="${k}" title="Supprimer la transition" aria-label="Supprimer la transition ${k + 1}">✕</button></div>`;
    });
    h += `<div class="rang"><button class="btn sec" type="button" data-pg="trans+">+ Transition</button></div>`;
    return h;
  }
  function renumeroter(P, ancien, nouveau) {
    for (const t of P.grafcet.transitions) { t.de = t.de.map((n) => (n === ancien ? nouveau : n)); t.vers = t.vers.map((n) => (n === ancien ? nouveau : n)); }
    const re = new RegExp(`(^|[^0-9A-Za-z_])(%?X)${ancien}(?![0-9])`, "g"), re2 = new RegExp(`(t\\s*/\\s*)${ancien}(\\s*/)`, "g");
    const f = (s) => String(s || "").replace(re, (m, a, x) => a + x + nouveau).replace(re2, (m, a, b) => a + nouveau + b);
    for (const t of P.grafcet.transitions) t.r = f(t.r);
    for (const e of P.grafcet.etapes) for (const a of e.actions) if (a.si) a.si = f(a.si);
  }

  /* ---------- les événements de la fenêtre (posés une seule fois) ---------- */
  /* =====================================================================
     LOGIGRAMME (FBD) : chaque réseau est un arbre de blocs dessiné de gauche à droite ; les variables à gauche, la
     sortie à droite. Toucher un bloc, une entrée vide (+) ou la sortie pour la changer (panneau sous le dessin).
     Un chemin repère un bloc : "" la racine, "0" sa première entrée, "0.1" la deuxième entrée de celle-ci ; "s" la sortie.
     ===================================================================== */
  const FB = { LW: 84, CW: 86, BW: 50, RH: 42, X0: 6 };
  const NOM_BLOC = { et: "ET", ou: "OU", xor: "OU exclusif", non: "NON", fm: "front montant", fd: "front descendant", sr: "mémoire SR (marche prioritaire)", rs: "mémoire RS (arrêt prioritaire)", ton: "tempo travail (TON)", tof: "tempo repos (TOF)", ctu: "compteur (CTU)", cmp: "comparaison" };
  const SIGNE_BLOC = { et: "&", ou: "≥1", xor: "=1", non: "1", fm: "↑", fd: "↓", sr: "SR", rs: "RS", ton: "TON", tof: "TOF", ctu: "CTU" };
  const AIDE_BLOC = {
    et: "vaut 1 quand toutes ses entrées valent 1 (contacts en série)", ou: "vaut 1 quand au moins une entrée vaut 1 (contacts en parallèle)",
    xor: "vaut 1 quand une seule des deux entrées vaut 1", non: "inverse son entrée (le petit rond à la sortie)",
    fm: "vaut 1 pendant un seul cycle, quand son entrée passe de 0 à 1", fd: "vaut 1 pendant un seul cycle, quand son entrée passe de 1 à 0",
    sr: "S met la sortie à 1, R la remet à 0 ; si les deux valent 1, S gagne", rs: "S met la sortie à 1, R la remet à 0 ; si les deux valent 1, R gagne (le plus sûr pour un arrêt)",
    ton: "sa sortie passe à 1 quand l'entrée est à 1 depuis le retard ; elle retombe dès que l'entrée retombe", tof: "sa sortie suit l'entrée à 1 et y reste encore le retard après que l'entrée retombe",
    ctu: "compte les passages de 0 à 1 de CU ; sa sortie vaut 1 quand le compte atteint la valeur ; R le remet à zéro", cmp: "compare la valeur d'un compteur (%C0.V) ou de la consigne (%QW0) à un nombre"
  };
  const ENTREES_BLOC = { sr: ["S", "R"], rs: ["S", "R"], ctu: ["CU", "R"] };
  const TYPES_SORTIE_F = [["bob", "sortie (bobine)", "la variable vaut 1 tant que le réseau donne 1"], ["s", "mise à 1 (S)", "la variable passe à 1 et y reste"], ["r", "mise à 0 (R)", "la variable repasse à 0 (remet aussi à zéro une tempo ou un compteur)"], ["ana", "consigne 0-10 V (AQ0)", "AQ0 prend la tension choisie quand le réseau donne 1"]];
  let selF = null;   // { r, p } : le bloc touché dans le logigramme
  const cleF = (ri, p) => (p ? ri + "." + p : String(ri));
  function noeudF(R, p) { if (p === "") return R.e; let n = R.e; for (const i of p.split(".")) { if (!n || !n.a) return null; n = n.a[+i]; } return n; }
  function poserF(R, p, v) { if (p === "") { R.e = v; return; } const L = p.split("."), i = +L.pop(), par = noeudF(R, L.join(".")); if (par && par.a) par.a[i] = v; }
  function placerF(b, p, ctx) {   // { b, p, col, y, kids } ; les feuilles (variables, comparaisons, entrées vides) les unes sous les autres
    if (!b || b.t === "var" || b.t === "cmp") { const y = ctx.l++ * FB.RH + FB.RH / 2 + 4; return { b, p, col: 0, y, kids: [] }; }
    const kids = b.a.map((x, i) => placerF(x, p ? p + "." + i : String(i), ctx));
    return { b, p, col: 1 + Math.max(...kids.map((k) => k.col)), y: (kids[0].y + kids[kids.length - 1].y) / 2, kids };
  }
  function svgFbd(P, R, ri, vals, o) {
    o = o || {};
    const inv = SA.tableInverse(P.noms), ctx = { l: 0 }, T = placerF(R.e, "", ctx);
    const xb = (c) => FB.X0 + FB.LW + 16 + (c - 1) * FB.CW, xo = (n) => (n.col === 0 ? FB.X0 + FB.LW : xb(n.col) + FB.BW);
    const vaut = (p) => (vals ? !!vals[cleF(ri, p)] : false);
    const xs = xo(T) + 26, W = xs + 112, H = Math.max(ctx.l * FB.RH, FB.RH) + 8;
    const errs = o.errs || new Set(), avs = o.avs || new Set(), sel = o.sel;
    let h = "";
    const hit = (p, x, y, w, hh, titre) => o.edit ? `<rect class="ld-hit${sel === p ? " sel" : ""}" data-fp="${p}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="5"><title>${esc(titre)}</title></rect>` : "";
    function dessiner(n) {
      const b = n.b, err = errs.has(ri + ":" + n.p), av = !err && avs.has(ri + ":" + n.p) ? " av" : "";
      if (!b) {   // une entrée vide
        h += `<rect class="fb-vide${err ? " err" : ""}" x="${FB.X0}" y="${n.y - 13}" width="${FB.LW}" height="26" rx="5"/><text class="fb-plus" x="${FB.X0 + FB.LW / 2}" y="${n.y}">+</text>`;
        h += hit(n.p, FB.X0, n.y - 15, FB.LW, 30, "Entrée vide : touche-la pour y mettre une variable ou un bloc");
        return;
      }
      if (b.t === "var" || b.t === "cmp") {
        const on = vals && vaut(n.p);
        let nom, adr;
        if (b.t === "var") { const e = libelle(P, inv, b.v); nom = e.nom || e.adr; adr = e.nom ? e.adr : ""; if (!e.ok) { nom = b.v || "?"; adr = ""; } }
        else { const e = libelle(P, inv, b.v); nom = `${e.nom || (e.ok ? e.adr : b.v || "?")} ${({ ">=": "≥", "<=": "≤", "<>": "≠" })[b.op] || b.op} ${nf(b.x, 2)}`; adr = e.nom ? e.adr : ""; }
        h += `<rect class="fb-var${b.t === "cmp" ? " cmp" : ""}${on ? " on" : ""}${err ? " err" : av}" x="${FB.X0}" y="${n.y - 14}" width="${FB.LW}" height="28" rx="6"/>`;
        h += `<text class="ld-nom${err ? " err" : ""}" x="${FB.X0 + FB.LW / 2}" y="${n.y - (adr ? 5.2 : 0)}">${esc(court(nom, b.t === "cmp" ? 14 : 11))}</text>${adr ? `<text class="ld-adr" x="${FB.X0 + FB.LW / 2}" y="${n.y + 6.8}">${esc(adr)}</text>` : ""}`;
        h += hit(n.p, FB.X0 - 2, n.y - 16, FB.LW + 4, 32, b.t === "var" ? `Variable ${nom}` : "Comparaison");
        return;
      }
      for (const k of n.kids) dessiner(k);
      const x = xb(n.col), y1 = n.kids[0].y - 15, y2 = n.kids[n.kids.length - 1].y + 15, on = vals && vaut(n.p);
      n.kids.forEach((k, i) => {
        const x0 = xo(k), neg = k.b && k.b.t === "var" && k.b.n, onk = vals && (neg ? !vaut(k.p) : vaut(k.p));
        h += `<line class="ld-fil${onk ? " on" : ""}" x1="${x0}" y1="${k.y}" x2="${neg ? x - 8 : x}" y2="${k.y}"/>`;
        if (neg) h += `<circle class="fb-neg${onk ? " on" : ""}" cx="${x - 4}" cy="${k.y}" r="4"/>`;
        const lab = (ENTREES_BLOC[b.t] || [])[i];
        if (lab) h += `<text class="fb-port" x="${x + 9}" y="${k.y}">${lab}</text>`;
      });
      h += `<rect class="ld-bloc fb-bloc${on ? " on" : ""}${err ? " err" : av}" x="${x}" y="${y1}" width="${FB.BW}" height="${y2 - y1}" rx="3"/>`;
      h += `<text class="fb-signe${err ? " err" : ""}" x="${x + FB.BW / 2 + (ENTREES_BLOC[b.t] ? 5 : 0)}" y="${(y1 + y2) / 2}">${esc(SIGNE_BLOC[b.t])}</text>`;
      if (b.t === "non") h += `<circle class="fb-neg${on ? " on" : ""}" cx="${x + FB.BW + 4}" cy="${n.y}" r="4"/>`;
      if (b.t === "ton" || b.t === "tof" || b.t === "ctu") {
        const e = libelle(P, inv, b.v), quoi = b.t === "ctu" ? `= ${b.p}` : `${nf(b.p, 1)} s`;
        h += `<text class="ld-adr gros${e.ok ? "" : " err"}" x="${x + FB.BW / 2}" y="${y1 - 8}">${esc(e.nom || (e.ok ? e.adr : b.v || "?"))}</text><text class="ld-adr" x="${x + FB.BW / 2}" y="${y2 + 9}">${esc(quoi)}</text>`;
      }
      h += hit(n.p, x - 3, y1 - 3, FB.BW + 6, y2 - y1 + 6, `Bloc ${NOM_BLOC[b.t]}`);
    }
    dessiner(T);
    // la sortie
    const s = R.s, on = vals && !!vals.s, e = s.t === "ana" ? { nom: "AQ0", adr: "%QW0", ok: true } : libelle(P, inv, s.v), errS = errs.has(ri + ":s");
    const neg = T.b && T.b.t === "non" ? 8 : 0;
    h += `<line class="ld-fil${on ? " on" : ""}" x1="${xo(T) + neg}" y1="${T.y}" x2="${xs}" y2="${T.y}"/>`;
    const tag = { bob: "", s: "S", r: "R", ana: nf(s.x, 2) + " V" }[s.t];
    h += `<rect class="fb-sortie${on ? " on" : ""}${errS ? " err" : avs.has(ri + ":s") ? " av" : ""}" x="${xs}" y="${T.y - 16}" width="100" height="32" rx="4"/>`;
    h += `<text class="ld-nom${errS || !e.ok ? " err" : ""}" x="${xs + 50 - (tag ? 12 : 0)}" y="${T.y - (e.nom ? 5.2 : 0)}">${esc(court(e.nom || (e.ok ? e.adr : s.v || "sortie ?"), 10))}</text>${e.nom ? `<text class="ld-adr" x="${xs + 50 - (tag ? 12 : 0)}" y="${T.y + 7.4}">${esc(e.adr)}</text>` : ""}`;
    if (tag) h += `<text class="fb-tag" x="${xs + 86}" y="${T.y}">${esc(tag)}</text>`;
    h += hit("s", xs - 3, T.y - 19, 106, 38, "La sortie du réseau");
    return `<svg class="ld fb" viewBox="0 0 ${W} ${H}" style="width:${Math.round(W * 1.2)}px;max-width:100%;min-width:0" role="img" aria-label="Réseau ${ri + 1} en logigramme">${h}</svg>`;
  }
  function libreF(P, pref) {   // une tempo ou un compteur libre (pas encore pris dans le logigramme ni le Ladder)
    const pris = new Set(), inv = SA.tableInverse(P.noms);
    const voir = (b) => { if (!b) return; if ((b.t === "ton" || b.t === "tof" || b.t === "ctu") && b.v) { const a = SA.resoudre(b.v, inv); if (a) pris.add(a); } (b.a || []).forEach(voir); };
    for (const R of P.fbd) voir(R.e);
    for (const R of P.ladder) for (const li of R.l) if (li.s && li.s.v) { const a = SA.resoudre(li.s.v, inv); if (a) pris.add(a); }
    for (let k = 0; k < 16; k++) if (!pris.has(pref + k)) return pref + k;
    return pref + "0";
  }
  function htmlFbd(P) {
    const d = SA.analyser(P, ...tailleDe(pc())), lieux = (L) => new Set(L.filter((e) => e.ou && e.ou.r != null && e.ou.p != null).map((e) => e.ou.r + ":" + e.ou.p)), errs = lieux(d.erreurs), avs = lieux(d.alertes);
    let h = "";
    P.fbd.forEach((R, ri) => {
      const sur = surSuppr === ri;
      h += `<section class="ld-res" data-r="${ri}"><div class="ld-tete"><b>Réseau ${ri + 1}</b><input type="text" class="ld-com fb-com" data-r="${ri}" value="${esc(R.com)}" maxlength="60" placeholder="À quoi sert ce réseau ? (facultatif)">
        <span class="ld-bts"><button type="button" data-fr="haut" data-r="${ri}" title="Monter le réseau"${ri ? "" : " disabled"}>↑</button><button type="button" data-fr="bas" data-r="${ri}" title="Descendre le réseau"${ri < P.fbd.length - 1 ? "" : " disabled"}>↓</button><button type="button" data-fr="suppr" data-r="${ri}" class="${sur ? "ko" : ""}" title="Supprimer le réseau">${sur ? "Supprimer ?" : "✕"}</button></span></div>
        <div class="ld-svg">${svgFbd(P, R, ri, null, { edit: true, sel: selF && selF.r === ri ? selF.p : null, errs, avs })}</div>
        ${selF && selF.r === ri ? panneauF(P, R, ri) : `<p class="ld-aide fb-indic">Touche un bloc, une entrée <b>+</b> ou la sortie pour la changer.</p>`}</section>`;
    });
    return h + `<div class="rang"><button class="btn" type="button" data-pg="reseauF+">+ Ajouter un réseau</button></div>`;
  }
  function pucesF(P, sorte, cur) {   // les variables à toucher (comme en Ladder) : entrées, sorties, bits, tempos…
    const L = [], ok = (a) => { const k = SA.sorteAdr(a); return sorte === "var" ? /^(I|Q|M|TM|C|S)$/.test(k) : sorte === "TM" ? k === "TM" : sorte === "C" ? k === "C" : sorte === "cmp" ? /^(C|CV|QW)$/.test(k) : sorte === "r" ? /^(Q|M|TM|C)$/.test(k) : /^(Q|M)$/.test(k); };
    for (const a of Object.keys(P.noms)) if (ok(a)) L.push([a, P.noms[a]]);
    const plus = sorte === "TM" ? ["%TM0", "%TM1", "%TM2", "%TM3"] : sorte === "C" ? ["%C0", "%C1", "%C2"] : sorte === "cmp" ? ["%C0.V", "%C1.V", "%QW0"] : sorte === "var" ? ["%M0", "%M1", "%TM0", "%C0", "%S6"] : ["%M0", "%M1", "%M2"];
    for (const a of plus) if (!L.some((x) => x[0] === a)) L.push([a, ""]);
    const ac = SA.resoudre(cur, SA.tableInverse(P.noms));
    return `<div class="ld-puces">${L.slice(0, 22).map(([a, n]) => `<button type="button" data-fpuce="${a}" class="${ac === a ? "on" : ""}"><b>${esc(n || a)}</b>${n ? `<small>${a}</small>` : ""}</button>`).join("")}</div>`;
  }
  function panneauF(P, R, ri) {
    const p = selF.p;
    if (p === "s") {
      const s = R.s;
      let h = `<div class="ld-ed"><div class="ld-ed-t">La sortie du réseau ${ri + 1}</div><div class="ld-types">`;
      for (const [k, nom] of TYPES_SORTIE_F) h += `<button type="button" class="ld-ty${s.t === k ? " on" : ""}" data-fs="${k}">${iconeType(k)}<span>${esc(nom)}</span></button>`;
      h += `</div>`;
      if (s.t === "ana") h += `<label class="ld-l">Tension sur AQ0 (de 0 à 10 V) <input type="number" id="fb-x" min="0" max="10" step="0.1" value="${s.x}" inputmode="decimal"></label>`;
      else h += `<label class="ld-l">Variable commandée <input type="text" id="fb-v" list="pg-dl" value="${esc(affV(P, s.v))}" autocomplete="off" spellcheck="false" placeholder="KM1, %Q0.0, %M0…"></label>${pucesF(P, s.t === "r" ? "r" : "bob", s.v)}`;
      const d = TYPES_SORTIE_F.find((x) => x[0] === s.t);
      return h + `<p class="ld-aide"><b>${esc(d[1])}</b> : ${esc(d[2])}.</p></div>`;
    }
    const b = noeudF(R, p), quoi = !b ? "Entrée vide" : b.t === "var" ? "Variable" : `Bloc ${NOM_BLOC[b.t]}`;
    let h = `<div class="ld-ed"><div class="ld-ed-t">${esc(quoi)}</div>`;
    if (!b || b.t === "var") {
      h += `<label class="ld-l">Variable <input type="text" id="fb-v" list="pg-dl" value="${esc(b ? affV(P, b.v) : "")}" autocomplete="off" spellcheck="false" placeholder="S1, %I0.0, KM1…"></label>${pucesF(P, "var", b && b.v)}`;
      if (b) h += `<label class="ld-c"><input type="checkbox" id="fb-n"${b.n ? " checked" : ""}> entrée inversée (le petit rond : NON)</label>`;
      h += `<div class="ld-ed-t2">${b ? "Ou bien mettre un bloc ici (la variable devient sa première entrée) :" : "Ou bien mettre un bloc ici :"}</div>`;
    }
    const boutons = ["et", "ou", "xor", "non", "fm", "fd", "sr", "rs", "ton", "tof", "ctu", "cmp"];
    if (!b || b.t === "var") h += `<div class="ld-types">${boutons.map((t) => `<button type="button" class="ld-ty fb-ty" data-fb="${t}" title="${esc(AIDE_BLOC[t])}"><span class="fb-ic">${t === "cmp" ? "≥" : esc(SIGNE_BLOC[t])}</span><span>${esc(NOM_BLOC[t])}</span></button>`).join("")}${b ? `<button type="button" class="ld-ty vider" data-fb="" title="Vider cette entrée"><span>vider</span></button>` : ""}</div>`;
    else {
      if (b.t === "et" || b.t === "ou") h += `<div class="rang"><button type="button" class="btn sec" data-fe="+"${b.a.length >= 4 ? " disabled" : ""}>+ une entrée</button><button type="button" class="btn sec" data-fe="-"${b.a.length <= 2 ? " disabled" : ""}>− une entrée</button></div>`;
      if (b.t === "ton" || b.t === "tof") h += `<label class="ld-l">Temporisation <input type="text" id="fb-adr" list="pg-dl" value="${esc(affV(P, b.v))}" autocomplete="off" spellcheck="false" placeholder="%TM0"></label>${pucesF(P, "TM", b.v)}<label class="ld-l">Retard (en secondes) <input type="number" id="fb-p" min="0.1" max="3600" step="0.1" value="${b.p}" inputmode="decimal"></label>`;
      if (b.t === "ctu") h += `<label class="ld-l">Compteur <input type="text" id="fb-adr" list="pg-dl" value="${esc(affV(P, b.v))}" autocomplete="off" spellcheck="false" placeholder="%C0"></label>${pucesF(P, "C", b.v)}<label class="ld-l">Compter jusqu'à <input type="number" id="fb-p" min="1" max="9999" step="1" value="${b.p}" inputmode="numeric"></label>`;
      if (b.t === "cmp") h += `<label class="ld-l">Valeur comparée <input type="text" id="fb-adr" list="pg-dl" value="${esc(affV(P, b.v))}" autocomplete="off" spellcheck="false" placeholder="%C0.V"></label>${pucesF(P, "cmp", b.v)}
        <label class="ld-l">Comparaison <select id="fb-op">${[">=", ">", "=", "<>", "<", "<="].map((o) => `<option value="${esc(o)}"${b.op === o ? " selected" : ""}>${({ ">=": "≥ supérieur ou égal à", ">": "> supérieur à", "=": "= égal à", "<>": "≠ différent de", "<": "< inférieur à", "<=": "≤ inférieur ou égal à" })[o]}</option>`).join("")}</select></label>
        <label class="ld-l">Nombre <input type="number" id="fb-cx" step="1" value="${b.x}" inputmode="decimal"></label>`;
      const freres = /^(et|ou|xor)$/.test(b.t) ? ["et", "ou", "xor"] : /^(non|fm|fd)$/.test(b.t) ? ["non", "fm", "fd"] : /^(sr|rs)$/.test(b.t) ? ["sr", "rs"] : /^(ton|tof)$/.test(b.t) ? ["ton", "tof"] : [];
      if (freres.length) h += `<label class="ld-l">Changer en <select id="fb-chg">${freres.map((t) => `<option value="${t}"${t === b.t ? " selected" : ""}>${esc(NOM_BLOC[t])}</option>`).join("")}</select></label>`;
      h += `<div class="rang"><button type="button" class="btn sec" data-fb-x="1">Enlever le bloc</button></div>`;
    }
    h += `<p class="ld-aide">${b && b.t !== "var" ? `<b>${esc(NOM_BLOC[b.t])}</b> : ${esc(AIDE_BLOC[b.t])}.` : "Une variable : une entrée de l'automate (S1, %I0.0), une sortie (KM1), un bit %M, une tempo (%TM0) ou un compteur (%C0)."}</p></div>`;
    return h;
  }
  function poserBlocF(t) {
    const P = prog(), R = P.fbd[selF.r], p = selF.p, vieux = noeudF(R, p);
    if (!t) { poserF(R, p, null); changer(); return; }
    let n;
    if (t === "cmp") n = { t, v: "%C0.V", op: ">=", x: 3 };
    else {
      n = { t, a: new Array(SA.BLOCS[t].e[0]).fill(null) };
      if (vieux) n.a[0] = vieux;
      if (t === "ton" || t === "tof") { n.v = libreF(P, "%TM"); n.p = 3; }
      if (t === "ctu") { n.v = libreF(P, "%C"); n.p = 3; }
    }
    poserF(R, p, n);
    selF = { r: selF.r, p };
    changer();
  }
  function enleverBlocF() {
    const P = prog(), R = P.fbd[selF.r], b = noeudF(R, selF.p); if (!b) return;
    const garde = b.a ? b.a.find(Boolean) || null : null;
    poserF(R, selF.p, garde); changer();
  }

  function poserVariableF(txt) {
    const P = prog(), R = P.fbd[selF.r], s = String(txt || "").trim(); if (!s) return;
    const a = SA.resoudre(s, SA.tableInverse(P.noms)), v = a || s.slice(0, 16);
    if (selF.p === "s") { if (R.s.t !== "ana") R.s.v = v; changer(); return; }
    const b = noeudF(R, selF.p);
    if (b && /^(ton|tof|ctu|cmp)$/.test(b.t)) b.v = v;
    else if (b && b.t === "var") b.v = v;
    else if (!b) poserF(R, selF.p, { t: "var", v });
    changer();
  }
  function exempleST(P) {
    const n = (a) => P.noms[a] || a;
    return `(* Marche-arrêt avec auto-maintien : marche sur ${n("%I0.1")}, arrêt (bouton à ouverture) sur ${n("%I0.0")} *)\n${n("%Q0.0")} := (${n("%I0.1")} OR ${n("%Q0.0")}) AND ${n("%I0.0")};\n`;
  }

  /* =====================================================================
     TEXTE STRUCTURÉ (ST) : une zone de texte, ses numéros de ligne, les erreurs avec leur ligne
     ===================================================================== */
  const ST_EXEMPLE = "(* Marche-arrêt avec auto-maintien *)\nKM1 := (S2 OR KM1) AND S1 AND F1;\nH1 := KM1;   // voyant de marche";
  const ST_BOUTS = [["IF … THEN … END_IF;", "IF  THEN\n  \nEND_IF;"], ["ELSE", "ELSE\n  "], [":=", " := "], ["AND", " AND "], ["OR", " OR "], ["NOT", "NOT "], ["RE( )", "RE()"], ["TON( )", "TON(%TM0, , T#3S);"], ["CTU( )", "CTU(%C0, , FALSE, 5);"], ["(* commentaire *)", "(*  *)"]];
  function htmlSt(P) {
    const n = Math.max(1, P.st.split("\n").length);
    return `<div class="st-zone"><div class="st-bts" role="toolbar" aria-label="Insérer dans le texte">${ST_BOUTS.map(([l, v], k) => `<button type="button" data-st="${k}">${esc(l)}</button>`).join("")}${P.st.trim() ? "" : `<button type="button" data-st="ex" class="st-ex">Partir d'un exemple</button>`}</div>
      <div class="st-boite"><pre class="st-num" id="st-num" aria-hidden="true">${numerosST(n, P)}</pre><textarea id="st-txt" class="st-txt" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" rows="14" aria-label="Programme en texte structuré" placeholder="${esc(ST_EXEMPLE)}">${esc(P.st)}</textarea></div></div>`;
  }
  function numerosST(n, P) {
    const d = SA.analyser(P, ...tailleDe(pc())), errL = new Set(d.erreurs.filter((e) => e.ou && e.ou.ligne).map((e) => e.ou.ligne));
    let h = ""; for (let k = 1; k <= n; k++) h += errL.has(k) ? `<b>${k}</b>\n` : k + "\n";
    return h;
  }
  let tST = 0;
  function majST(el, commit) {
    const P = prog(); P.st = SA.validerProg({ lang: "st", st: el.value }).st;
    clearTimeout(tST);
    const ex = document.querySelector(".st-ex"); if (ex) ex.hidden = !!el.value.trim();
    const fin = () => { majDiag(); if (el.scrollLeft < 16) el.scrollLeft = 0;   // après une longue ligne, le début du texte restait collé au bord
      const g = $("st-num"); if (g) { g.innerHTML = numerosST(Math.max(1, P.st.split("\n").length), P); g.scrollTop = el.scrollTop; } };
    if (commit) { ctx.h.commit(); majHisto(); fin(); } else tST = setTimeout(fin, 350);
  }
  function insererST(v) {
    const el = $("st-txt"); if (!el) return;
    const a = el.selectionStart == null ? el.value.length : el.selectionStart, b = el.selectionEnd == null ? a : el.selectionEnd;
    el.value = el.value.slice(0, a) + v + el.value.slice(b);
    const vide = v.indexOf("  \n") >= 0 ? v.indexOf("  \n") : v.indexOf("()") >= 0 ? v.indexOf("()") + 1 : v.indexOf(", ,") >= 0 ? v.indexOf(", ,") + 2 : v.indexOf("(*  *)") >= 0 ? 3 : v.length;
    const pos = a + (v.startsWith("IF  THEN") ? 3 : vide);
    el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) { /* rien */ }
    majST(el, true);
  }
  const AIDE_FBD = `<p><b>Un logigramme se lit de gauche à droite.</b> Les variables entrent à gauche, passent par des blocs, et la sortie du réseau est à droite.</p>
    <ul><li><b>&amp;</b> (ET) vaut 1 quand toutes ses entrées valent 1 ; <b>≥1</b> (OU) quand au moins une vaut 1 ; <b>=1</b> (OU exclusif) quand une seule vaut 1 ; <b>1</b> avec un petit rond : NON.</li>
    <li>Le <b>petit rond</b> sur une entrée l'inverse : coche « entrée inversée » sur la variable.</li>
    <li><b>SR</b> et <b>RS</b> mémorisent : S met à 1, R remet à 0. Avec RS, l'arrêt gagne si les deux sont appuyés : c'est le choix sûr pour un moteur.</li>
    <li><b>TON</b>, <b>TOF</b> : des temporisations %TM ; <b>CTU</b> : un compteur %C (entrée CU : on compte ; R : remise à zéro). Le bloc de comparaison lit sa valeur (%C0.V ≥ 3).</li>
    <li>Pour un <b>auto-maintien</b> : la sortie KM1 se remet en entrée d'un OU avec la marche, le tout dans un ET avec l'arrêt.</li>
    <li>Un bouton d'arrêt à ouverture câblé sur une entrée met cette entrée à 1 au repos : dans le programme, il entre <b>sans</b> petit rond.</li></ul>`;
  const AIDE_ST = `<p><b>Le texte structuré se lit de haut en bas, à chaque cycle.</b> Chaque instruction finit par un point-virgule.</p>
    <ul><li>Écrire une sortie : <b>KM1 := S2 AND NOT S1;</b> (« := » écrit, « = » compare). Les mnémoniques (S1, KM1) ou les adresses (%I0.0, %Q0.0, %M0).</li>
    <li>Conditions : <b>IF</b> … <b>THEN</b> … <b>ELSIF</b> … <b>THEN</b> … <b>ELSE</b> … <b>END_IF;</b></li>
    <li>Opérateurs : AND (ou &amp;), OR, XOR, NOT ; comparaisons = &lt;&gt; &lt; &lt;= &gt; &gt;= ; calculs + − * /. <b>RE(x)</b> : front montant de x ; <b>FE(x)</b> : front descendant.</li>
    <li>Temporisation : <b>TON(%TM0, condition, T#3S);</b> puis on lit %TM0 (ou %TM0.Q). TOF de même. Compteur : <b>CTU(%C0, comptage, remise_a_zero, 5);</b> puis %C0 (atteint) ou %C0.V (la valeur).</li>
    <li>Consigne 0-10 V : <b>%QW0 := 7.5;</b> (un nombre à virgule s'écrit avec un point). Commentaires : (* … *) ou // jusqu'au bout de la ligne.</li>
    <li>Des nombres : les mots <b>%MW0</b> à <b>%MW511</b> (des entiers de −32768 à 32767 : <b>%MW10 := %MW11 * 10 + 5;</b> ; une division garde la partie entière), une entrée analogique <b>%IW3.0</b> (TSX 37 : de 0 à 10000 pour 4 à 20 mA). On les compare : <b>IF %MW10 &gt; 210 THEN</b> …</li>
    <li>Une variable qu'aucune ligne n'écrit garde sa valeur : pense au ELSE (ou à écrire la sortie à chaque cycle).</li></ul>`;

  function brancher() {
    const C = $("d-prog-c"); if (!C) return;
    C.addEventListener("click", (e) => {
      if (!ctx) return;
      const b = e.target.closest("button, [data-cell], [data-lien], [data-ge], [data-gt], [data-fp]"); if (!b || !C.contains(b)) return;
      const P = prog();
      if (b.dataset.lang) { if (P.lang !== b.dataset.lang) { P.lang = b.dataset.lang; sel = null; selF = null; surSuppr = null; changer(); } return; }
      if (b.dataset.pg === "noms") { nomsOuverts = !nomsOuverts; $("pg-noms").hidden = !nomsOuverts; b.setAttribute("aria-expanded", nomsOuverts); return; }
      if (b.dataset.pg === "consigne") { consOuverte = !consOuverte; $("pg-consigne").hidden = !consOuverte; b.setAttribute("aria-expanded", consOuverte); return; }
      if (b.dataset.pg === "aide") { const z = $("pg-aide"); z.hidden = !z.hidden; b.setAttribute("aria-expanded", !z.hidden); return; }
      if (b.dataset.pg === "proposer") {
        const R = propositions(ctx.h.schema(), pc(), P), n = Object.keys(R).length;
        Object.assign(P.noms, R); changer();
        dire(n ? `${n} mnémonique${n > 1 ? "s" : ""} d'après le câblage. Tu peux les changer.` : "Rien à proposer : les entrées et sorties câblées ont déjà un nom.", 3500);
        return;
      }
      // Logigramme
      if (b.dataset.fp !== undefined) { const r = +b.closest("[data-r]").dataset.r, p = b.dataset.fp; selF = { r, p, focus: !!(selF && selF.r === r && selF.p === p) }; surSuppr = null; rendre(); return; }
      if (b.dataset.fb !== undefined) { poserBlocF(b.dataset.fb); return; }
      if (b.dataset.fbX) { enleverBlocF(); return; }
      if (b.dataset.fs) { const R = P.fbd[selF.r], ancien = R.s.t; R.s.t = b.dataset.fs; if (R.s.t === "ana") { R.s.v = "%QW0"; if (R.s.x == null) R.s.x = 5; } else if (ancien === "ana") R.s.v = ""; changer(); return; }
      if (b.dataset.fe) { const bl = noeudF(P.fbd[selF.r], selF.p); if (bl && bl.a) { if (b.dataset.fe === "+" && bl.a.length < 4) bl.a.push(null); if (b.dataset.fe === "-" && bl.a.length > 2) bl.a.pop(); } changer(); return; }
      if (b.dataset.fpuce) { poserVariableF(b.dataset.fpuce); return; }
      if (b.dataset.fr) {
        const r = +b.dataset.r;
        switch (b.dataset.fr) {
          case "haut": if (r > 0) { P.fbd.splice(r - 1, 0, P.fbd.splice(r, 1)[0]); selF = null; } break;
          case "bas": if (r < P.fbd.length - 1) { P.fbd.splice(r + 1, 0, P.fbd.splice(r, 1)[0]); selF = null; } break;
          case "suppr": {
            const R = P.fbd[r], vide = !R.e && !(R.s && R.s.v && R.s.t !== "ana");
            if (!vide && surSuppr !== r) { surSuppr = r; rendre(); return; }
            P.fbd.splice(r, 1); if (!P.fbd.length) P.fbd.push(SA.reseauVideF()); selF = null; surSuppr = null; break;
          }
        }
        changer(); return;
      }
      if (b.dataset.pg === "reseauF+") { P.fbd.push(SA.reseauVideF()); selF = { r: P.fbd.length - 1, p: "" }; changer(); const z = C.querySelector(`[data-r="${P.fbd.length - 1}"]`); if (z) z.scrollIntoView({ block: "nearest" }); return; }
      // Texte structuré
      if (b.dataset.st !== undefined) {
        if (b.dataset.st === "ex") { const el = $("st-txt"); if (el && !el.value.trim()) { el.value = exempleST(P); majST(el, true); rendre(); } return; }
        insererST(ST_BOUTS[+b.dataset.st][1]); return;
      }
      // Ladder
      if (b.dataset.cell) { const [l, c] = b.dataset.cell.split(",").map(Number), r = +b.closest("[data-r]").dataset.r; sel = { r, l, c, focus: !!(sel && sel.r === r && sel.l === l && sel.c === c) }; surSuppr = null; rendre(); return; }   // déjà choisie : elle le reste (la refermer déroutait, juste après « + Ajouter un réseau »)
      if (b.dataset.lien) { const [l, bb] = b.dataset.lien.split(",").map(Number), r = +b.closest("[data-r]").dataset.r, R = P.ladder[r], A = R.v[l], i = A.indexOf(bb); if (i >= 0) A.splice(i, 1); else { A.push(bb); A.sort((x, y) => x - y); apresLien(R, l, bb); } changer(); return; }
      if (b.dataset.ty !== undefined) { choisirType(b.dataset.ty); return; }
      if (b.dataset.puce) { poserVariable(b.dataset.puce); return; }
      if (b.dataset.rb) {
        const r = +b.dataset.r, R = P.ladder[r];
        switch (b.dataset.rb) {
          case "haut": if (r > 0) { P.ladder.splice(r - 1, 0, P.ladder.splice(r, 1)[0]); sel = null; } break;
          case "bas": if (r < P.ladder.length - 1) { P.ladder.splice(r + 1, 0, P.ladder.splice(r, 1)[0]); sel = null; } break;
          case "ligne+": if (R.l.length < SA.LIGNES_MAX) { R.l.push(SA.ligneVide()); R.v.push([]); } break;
          case "ligne-": if (R.l.length > 1) { const l = sel && sel.r === r ? sel.l : R.l.length - 1; R.l.splice(l, 1); R.v.splice(Math.min(l, R.v.length - 1), 1); sel = null; } break;
          case "suppr": {
            const vide = !R.l.some((li) => li.s || li.c.some(Boolean));
            if (!vide && surSuppr !== r) { surSuppr = r; rendre(); return; }
            P.ladder.splice(r, 1); if (!P.ladder.length) P.ladder.push(SA.reseauVide()); sel = null; surSuppr = null; break;
          }
        }
        changer(); return;
      }
      if (b.dataset.pg === "reseau+") { P.ladder.push(SA.reseauVide()); sel = { r: P.ladder.length - 1, l: 0, c: 0 }; changer(); const z = C.querySelector(`[data-r="${P.ladder.length - 1}"]`); if (z) z.scrollIntoView({ block: "nearest" }); return; }
      // GRAFCET
      const G = P.grafcet;
      if (b.dataset.ge) { const z = $("gf-e-" + b.dataset.ge); if (z) { z.scrollIntoView({ block: "nearest", behavior: "smooth" }); z.classList.add("flash"); setTimeout(() => z.classList.remove("flash"), 900); } return; }
      if (b.dataset.gt) { const z = $("gf-t-" + b.dataset.gt); if (z) { z.scrollIntoView({ block: "nearest", behavior: "smooth" }); const i = z.querySelector(".gf-r"); if (i) i.focus(); } return; }
      if (b.dataset.pg === "etape+") {
        const n = G.etapes.reduce((m, e) => Math.max(m, e.n), -1) + 1, der = G.etapes[G.etapes.length - 1];
        if (n >= 100) return;
        G.etapes.push({ n, init: false, com: "", actions: [] });
        if (der) G.transitions.push({ de: [der.n], vers: [n], r: "" });
        changer();
        const i = C.querySelector(`#gf-t-${G.transitions.length - 1} .gf-r`); if (i) i.focus();
        return;
      }
      if (b.dataset.pg === "trans+") { G.transitions.push({ de: [], vers: [], r: "" }); changer(); const i = C.querySelector(`#gf-t-${G.transitions.length - 1} .gf-de`); if (i) i.focus(); return; }
      if (b.dataset.aE !== undefined) { const e = G.etapes[+b.dataset.aE]; if (e.actions.length < 8) e.actions.push({ t: "n", v: "" }); changer(); const i = C.querySelector(`#gf-e-${b.dataset.aE} .gf-a:last-of-type .gf-av`); if (i) i.focus(); return; }
      if (b.dataset.xE !== undefined) {
        const i = +b.dataset.xE, n = G.etapes[i].n; G.etapes.splice(i, 1);
        for (const t of G.transitions) { t.de = t.de.filter((x) => x !== n); t.vers = t.vers.filter((x) => x !== n); }
        G.transitions = G.transitions.filter((t) => t.de.length && t.vers.length);
        if (!G.etapes.length) G.etapes.push({ n: 0, init: true, com: "", actions: [] });
        changer(); return;
      }
      if (b.dataset.xA) { const [i, k] = b.dataset.xA.split(",").map(Number); G.etapes[i].actions.splice(k, 1); changer(); return; }
      if (b.dataset.xT !== undefined) { G.transitions.splice(+b.dataset.xT, 1); changer(); return; }
      if (b.dataset.ins !== undefined) { inserer(b.dataset.ins); return; }
    });
    C.addEventListener("change", (e) => {
      if (!ctx) return;
      const el = e.target, P = prog(), G = P.grafcet;
      if (el.classList.contains("pg-nom")) { changerNom(el.dataset.a, el.value); return; }
      if (el.id === "st-txt") { majST(el, true); return; }
      if (el.classList.contains("fb-com")) { P.fbd[+el.dataset.r].com = el.value.slice(0, 60); changer(false); return; }
      if (selF && /^fb-/.test(el.id)) {
        const R = P.fbd[selF.r], bl = selF.p === "s" ? null : noeudF(R, selF.p), num = (v) => Number(String(v).replace(",", "."));
        if (el.id === "fb-v") { poserVariableF(el.value); return; }
        if (el.id === "fb-n" && bl && bl.t === "var") { if (el.checked) bl.n = 1; else delete bl.n; changer(); return; }
        if (el.id === "fb-x" && selF.p === "s") { const x = num(el.value); if (Number.isFinite(x)) R.s.x = Math.max(0, Math.min(10, Math.round(x * 100) / 100)); changer(); return; }
        if (!bl) return;
        if (el.id === "fb-adr") { poserVariableF(el.value); return; }
        if (el.id === "fb-p") { const x = num(el.value); if (Number.isFinite(x)) bl.p = bl.t === "ctu" ? Math.max(1, Math.min(9999, Math.round(x))) : Math.max(0.1, Math.min(3600, Math.round(x * 10) / 10)); changer(); return; }
        if (el.id === "fb-cx") { const x = num(el.value); if (Number.isFinite(x)) bl.x = Math.max(-99999, Math.min(99999, x)); changer(); return; }
        if (el.id === "fb-op") { bl.op = el.value; changer(); return; }
        if (el.id === "fb-chg") { const t = el.value, [mn, mx] = SA.BLOCS[t].e; bl.t = t; while (bl.a.length < mn) bl.a.push(null); if (bl.a.length > mx) bl.a.length = mx; changer(); return; }
        return;
      }
      if (el.classList.contains("ld-com")) { P.ladder[+el.dataset.r].com = el.value.slice(0, 60); changer(false); return; }
      if (el.id === "ld-v") { poserVariable(el.value); return; }
      if (el.id === "ld-p" || el.id === "ld-x") {
        const R = P.ladder[sel.r], s = R.l[sel.l].s; if (!s) return;
        const x = Number(String(el.value).replace(",", "."));
        if (Number.isFinite(x)) { if (el.id === "ld-x") s.x = Math.max(0, Math.min(10, Math.round(x * 100) / 100)); else s.p = s.t === "ctu" ? Math.max(1, Math.min(9999, Math.round(x))) : Math.max(0.1, Math.min(3600, Math.round(x * 10) / 10)); }
        changer(); return;
      }
      const i = +el.dataset.e, k = +el.dataset.k, t = +el.dataset.t;
      if (el.classList.contains("gf-n")) {
        const n = Math.round(Number(el.value)), anc = G.etapes[i].n;
        if (!(n >= 0 && n < 100) || G.etapes.some((x, j) => j !== i && x.n === n)) { refuser(G.etapes.some((x, j) => j !== i && x.n === n) ? `Il y a déjà une étape ${n}.` : "Un numéro d'étape va de 0 à 99.", 5000); return; }
        G.etapes[i].n = n; renumeroter(P, anc, n); changer(); return;
      }
      if (el.classList.contains("gf-init")) { G.etapes[i].init = el.checked; changer(false); return; }
      if (el.classList.contains("gf-com")) { G.etapes[i].com = el.value.slice(0, 40); changer(false); return; }
      if (el.classList.contains("gf-at")) { const a = G.etapes[i].actions[k]; a.t = el.value; if (a.t === "ana") { a.v = "%QW0"; if (a.x == null) a.x = 5; } else if (a.v === "%QW0") a.v = ""; if (a.t !== "n" && a.t !== "ana") delete a.si; changer(); return; }
      if (el.classList.contains("gf-av")) { const s = el.value.trim(), a2 = SA.resoudre(s, SA.tableInverse(P.noms)); G.etapes[i].actions[k].v = a2 || s.slice(0, 16); changer(false); return; }
      if (el.classList.contains("gf-ax")) { const x = Number(String(el.value).replace(",", ".")); if (Number.isFinite(x)) G.etapes[i].actions[k].x = Math.max(0, Math.min(10, Math.round(x * 100) / 100)); changer(false); return; }
      if (el.classList.contains("gf-asi")) { const v = el.value.trim().slice(0, 60); if (v) G.etapes[i].actions[k].si = v; else delete G.etapes[i].actions[k].si; changer(false); return; }
      if (el.classList.contains("gf-de") || el.classList.contains("gf-vers")) { G.transitions[t][el.classList.contains("gf-de") ? "de" : "vers"] = SA.listeEtapes(el.value); changer(false); return; }
      if (el.classList.contains("gf-r")) { G.transitions[t].r = el.value.slice(0, 80); changer(false); return; }
    });
    C.addEventListener("input", (e) => { if (ctx && e.target.id === "st-txt") majST(e.target, false); });
    C.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches(".gf-r, .gf-asi")) dernierChamp = e.target; });
    C.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches && e.target.matches("input[type=text], input[type=number]")) { e.preventDefault(); e.target.blur(); } });
  }
  brancher();
  for (const [id, quoi] of [["pg-annuler", "annuler"], ["pg-refaire", "refaire"]]) { const b = $(id); if (b) b.addEventListener("click", () => revenir(quoi)); }
  document.addEventListener("keydown", (e) => {   // sur le document : quand un bouton se désactive, le clavier n'est plus dans la fenêtre
    const k = String(e.key).toLowerCase(), t = e.target; if (!ctx || !$("d-prog").open || !(e.ctrlKey || e.metaKey) || (k !== "z" && k !== "y")) return;
    if (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type !== "checkbox" && t.value !== t.defaultValue)) return;   // en train d'écrire : c'est le champ qui annule
    e.preventDefault(); revenir(k === "y" || e.shiftKey ? "refaire" : "annuler");
  });
  function inserer(v) {
    const el = dernierChamp && dernierChamp.isConnected ? dernierChamp : $("d-prog-c").querySelector("input.gf-r");
    if (!el) return;
    const a = el.selectionStart == null ? el.value.length : el.selectionStart, b = el.selectionEnd == null ? a : el.selectionEnd;
    el.value = el.value.slice(0, a) + v + el.value.slice(b);
    const pos = v === "()" ? a + 1 : a + v.length;
    el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) { /* rien */ }
    el.dispatchEvent(new Event("change", { bubbles: true }));
    setTimeout(() => { const i = el.isConnected ? el : null; if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { /* rien */ } } }, 0);
  }
  for (const d of [$("d-prog")]) if (d) d.addEventListener("close", () => { ctx = null; });

  const AIDE_LADDER = `<p><b>Un réseau se lit de gauche à droite.</b> Le rail de gauche est sous tension ; la sortie de la ligne (à droite) est commandée quand un chemin de contacts fermés la relie au rail.</p>
    <ul><li>Touche une case pour y mettre un <b>contact</b> : à fermeture —| |— (passe si la variable vaut 1), à ouverture —|/|— (passe si elle vaut 0), front montant P (un seul cycle).</li>
    <li>Des contacts sur la même ligne sont <b>en série</b> (ET). Pour un <b>OU</b>, ajoute une ligne, mets-y un contact, et relie les deux lignes avec les boutons <b>+</b> (liaisons verticales).</li>
    <li>La case de droite reçoit la <b>sortie</b> : bobine, mise à 1 (S) ou à 0 (R), temporisation, compteur, ou une consigne 0-10 V sur AQ0.</li>
    <li>Un bouton d'arrêt à ouverture câblé sur une entrée met cette entrée à 1 au repos : dans le programme, il se met avec un contact <b>à fermeture</b>.</li>
    <li><b>%S6</b> est une horloge (bit système) : 1 pendant une demi-seconde, 0 pendant la demi-seconde suivante. Un contact %S6 en série avec un défaut fait <b>clignoter</b> un voyant.</li></ul>`;
  const AIDE_GRAFCET = `<p><b>Le GRAFCET décrit un cycle, étape par étape.</b> Une étape active commande ses actions ; une transition est franchie quand l'étape d'avant est active et que sa réceptivité est vraie.</p>
    <ul><li>Réceptivité : <b>dcy · a</b> (ET), <b>a + b</b> (OU), <b>/a</b> (NON a), <b>↑dcy</b> (front montant), <b>t/X2/3s</b> (3 s après l'activation de l'étape 2), <b>1</b> (toujours vraie).</li>
    <li>Action continue : la sortie vaut 1 tant que l'étape est active (avec une condition « si… » si besoin). S et R : mise à 1 ou à 0 quand l'étape s'active, la valeur reste.</li>
    <li>Pour revenir au début, la dernière transition va <b>vers 0</b> : le dessin trace la boucle à gauche.</li>
    <li>Une étape vers deux étapes (« vers 2, 4 ») : elles s'activent ensemble (ET). Deux transitions sous une même étape : un choix (OU).</li>
    <li>Un deuxième GRAFCET (par exemple une <b>surveillance</b>) commence par sa propre étape initiale : les deux évoluent en même temps. <b>X21</b> vaut 1 quand l'étape 21 est active : « KM1 si /X51 » coupe KM1 pendant l'étape 51.</li>
    <li><b>%S6</b> est une horloge : 1 pendant une demi-seconde, 0 pendant la suivante. « H2 si %S6 » fait <b>clignoter</b> H2.</li></ul>`;

  /* =====================================================================
     LA VUE EN DIRECT (pendant la simulation), dans un cadre au-dessus de la feuille
     ===================================================================== */
  let livePc = null, liveReduit = false, liveE = null, liveX = "", liveMain = 0;   // liveX : les étapes actives déjà montrées ; liveMain : le dernier défilement fait à la main
  function liveOuvrir(piece, E) { const z = $("sc-live"); if (!z) return; livePc = piece; liveX = ""; liveMain = 0; z.hidden = false; z.innerHTML = ""; liveMaj(E); }
  function liveFermer() { livePc = null; const z = $("sc-live"); if (z) { z.hidden = true; z.innerHTML = ""; } }
  // le cadre ne se construit qu'une fois : ses boutons et son défilement restent en place quand le programme change d'état
  function liveCadre(z) {
    z.innerHTML = `<div class="lv-tete"><b></b><span class="lv-etat"></span><span class="lv-l"></span><button class="d-x lv-r" type="button" data-lv="r"></button><button class="d-x" type="button" data-lv="x" aria-label="Fermer la vue du programme">×</button></div><div class="lv-corps"></div>`;
    z.querySelector('[data-lv="x"]').onclick = liveFermer;
    z.querySelector('[data-lv="r"]').onclick = () => { liveReduit = !liveReduit; liveMaj(liveE); };
    for (const ev of ["wheel", "touchmove", "pointerdown"]) z.querySelector(".lv-corps").addEventListener(ev, () => { liveMain = Date.now(); }, { passive: true });
  }
  // un grand GRAFCET dépasse du cadre : on suit l'étape qui vient de s'activer, sauf si l'élève vient de faire défiler le dessin
  function liveSuivre(c, etapes, X) {
    const cle = X.join(","); if (cle === liveX) return;
    const avant = new Set(liveX.split(",")); liveX = cle;
    if (Date.now() - liveMain < 6000) return;
    const b = c.getBoundingClientRect(), L = [...c.querySelectorAll(".gf-st.on")].filter((g) => !avant.has(String((etapes[+g.dataset.ge] || {}).n))).map((g) => g.getBoundingClientRect());
    if (!L.length || L.some((q) => q.top >= b.top && q.bottom <= b.bottom && q.left >= b.left && q.right <= b.right)) return;
    const q = L[0], calme = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    c.scrollTo({ top: c.scrollTop + (q.top + q.bottom - b.top - b.bottom) / 2, left: c.scrollLeft + (q.left + q.right - b.left - b.right) / 2, behavior: calme ? "auto" : "smooth" });
  }
  function liveMaj(E) {
    const z = $("sc-live"); if (!livePc || !z || z.hidden) return;
    const A = E && E.appareils[livePc.ref], api = A && A.api, P = SA.validerProg(livePc.prog);
    const etat = !A ? "" : A.grille ? "détruit" : !A.alim ? "hors tension" : !A.run ? "STOP" : "RUN";
    const actif = !!(A && A.actif);
    let corps;
    if (P.lang === "ladder") corps = P.ladder.map((R, ri) => `<div class="lv-res"><div class="lv-t">Réseau ${ri + 1}${R.com ? ` · ${esc(R.com)}` : ""}</div>${svgReseau(P, R, ri, actif && api && api.flux && api.flux[ri] ? api.flux[ri] : null, { api: actif ? api : null })}</div>`).join("");
    else if (P.lang === "fbd") corps = P.fbd.map((R, ri) => `<div class="lv-res"><div class="lv-t">Réseau ${ri + 1}${R.com ? ` · ${esc(R.com)}` : ""}</div>${svgFbd(P, R, ri, actif && api && api.flux && api.flux[ri] ? api.flux[ri] : null, {})}</div>`).join("");
    else if (P.lang === "st") { const L = new Set(actif && api && Array.isArray(api.flux) ? api.flux : []); corps = `<pre class="lv-st">${P.st.split("\n").map((l, k) => `<span class="${L.has(k + 1) ? "on" : ""}"><i>${k + 1}</i>${esc(l) || " "}</span>`).join("")}</pre><p class="lv-x">En vert : les lignes exécutées à ce cycle.</p>`; }
    else corps = svgGrafcet(P, actif ? api : null);
    // la table d'animation : les mots du programme et l'entrée analogique, leur valeur en ce moment
    if (actif && api && (api.MW || api.IW)) {
      const L = Object.entries(api.IW || {}).concat((api.MW || []).map(([n, v]) => ["%MW" + n, v]));
      corps = `<table class="lv-mots"><caption>Table d'animation</caption><tbody>${L.map(([a, v]) => `<tr><td><code>${esc(a)}</code></td><td>${esc(P.noms[a] || "")}</td><td>${esc(String(v))}</td></tr>`).join("")}</tbody></table>` + corps;
    }
    liveE = E;
    if (!z.querySelector(".lv-corps")) liveCadre(z);
    const texte = (sel, t) => { const el = z.querySelector(sel); if (el.textContent !== t) el.textContent = t; };
    const X = P.lang === "grafcet" && actif && api ? api.X : null, br = z.querySelector('[data-lv="r"]'), et = z.querySelector(".lv-etat"), c = z.querySelector(".lv-corps");
    texte(".lv-tete b", livePc.ref); texte(".lv-etat", etat); et.className = "lv-etat " + (etat === "RUN" ? "ok" : "ko");
    texte(".lv-l", (({ ladder: "Ladder", fbd: "Logigramme", st: "Texte structuré" })[P.lang] || "GRAFCET") + " · " + (X ? "étapes actives : " + (X.map((n) => "X" + n).join(", ") || "aucune") : "en direct"));
    texte('[data-lv="r"]', liveReduit ? "▴" : "▾"); br.title = liveReduit ? "Agrandir" : "Réduire"; br.setAttribute("aria-label", br.title + " la vue du programme"); c.hidden = liveReduit;
    if (c.dataset.vu !== "1" || c._html !== corps) { const h = c.scrollTop, g = c.scrollLeft; c.innerHTML = corps; c._html = corps; c.dataset.vu = "1"; if (c.scrollTop !== h) c.scrollTop = h; if (c.scrollLeft !== g) c.scrollLeft = g; }
    if (X && !liveReduit) liveSuivre(c, P.grafcet.etapes, X);
  }

  window.SchemasProgramme = { ouvrir, fermer, resume, cablage, propositions, svgReseau, svgGrafcet, svgFbd,
    live: { ouvrir: liveOuvrir, fermer: liveFermer, maj: liveMaj, ref: () => (livePc ? livePc.ref : null) } };
})();
